import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { LibretroCoreAdapter } from './adapters/libretro-core-adapter.mjs';
import { RuntimeAdapterError } from './adapters/runtime-adapter.mjs';
import { enforceLicensePolicy } from './license-policy.mjs';
import { RuntimeSecurityError, assertSafeId, assertSafeRelativePath, resolveInside, optionalString } from './security/safe-paths.mjs';
import { saveFileFor, saveMetadataFor, relativeSavePath, normalizeSaveSlot } from './save-manager.mjs';
import { normalizeEnvironmentForResolver, detectNodeEnvironment } from './platform-detector.mjs';

const MAX_CORE_BYTES = 64 * 1024 * 1024;
const MAX_GAME_BYTES = 64 * 1024 * 1024;
const MAX_SAVE_BYTES = 64 * 1024 * 1024;
const EPOCH = '1970-01-01T00:00:00.000Z';

function nowISO() { return new Date().toISOString(); }
function safeFileComponent(value) { return String(value || 'unknown').replace(/[^A-Za-z0-9._-]+/g, '_'); }
function sha256(buffer) { return createHash('sha256').update(buffer).digest('hex'); }

export class RuntimeLifecycleManager {
  constructor(options = {}) {
    if (!options.catalog || !Array.isArray(options.catalog.runtimes)) {
      throw new Error('RuntimeLifecycleManager requires the generated runtime catalog.');
    }
    if (!options.dataDir) throw new Error('RuntimeLifecycleManager requires dataDir.');
    if (!options.gamesDir) throw new Error('RuntimeLifecycleManager requires gamesDir.');
    this.catalog = options.catalog;
    this.dataDir = path.resolve(options.dataDir);
    this.gamesDir = path.resolve(options.gamesDir);
    this.hostPath = options.hostPath ? path.resolve(options.hostPath) : null;
    this.coreArtifactPath = options.coreArtifactPath ? path.resolve(options.coreArtifactPath) : null;
    this.maxSessions = Math.max(1, Number(options.maxSessions || 2));
    this.maxGameBytes = Math.max(1024, Number(options.maxGameBytes || MAX_GAME_BYTES));
    this.maxCoreBytes = Math.max(1024, Number(options.maxCoreBytes || MAX_CORE_BYTES));
    this.timeoutMs = Math.max(1000, Number(options.timeoutMs || 15000));
    this.usePrlimit = options.usePrlimit !== false;
    this.prlimitPath = null;
    this.sessions = new Map();
    this.installCache = new Map();
    this.auditChain = Promise.resolve();
    this.auditPath = path.join(this.dataDir, 'audit.log.jsonl');
    this.savesRoot = path.join(this.dataDir, 'saves');
    this.runtimesRoot = path.join(this.dataDir, 'runtimes');
    this.sessionsRoot = path.join(this.dataDir, 'sessions');
  }

  async init() {
    await fs.mkdir(this.dataDir, { recursive: true });
    await fs.mkdir(this.gamesDir, { recursive: true });
    await fs.mkdir(this.savesRoot, { recursive: true });
    await fs.mkdir(this.runtimesRoot, { recursive: true });
    await fs.mkdir(this.sessionsRoot, { recursive: true });
    if (this.usePrlimit) {
      try {
        await fs.access('/usr/bin/prlimit');
        this.prlimitPath = '/usr/bin/prlimit';
      } catch {
        this.prlimitPath = null;
      }
    }
    await this.initAudit();
    await this.recordAudit({ action: 'manager.init', actor: 'system', result: 'ok', detail: { prlimit: Boolean(this.prlimitPath), host_configured: Boolean(this.hostPath), core_artifact_configured: Boolean(this.coreArtifactPath) } });
  }

  async initAudit() {
    await fs.mkdir(this.dataDir, { recursive: true });
    try { await fs.access(this.auditPath); } catch { await fs.appendFile(this.auditPath, '', 'utf8'); }
  }

  async recordAudit(event) {
    const entry = { timestamp: nowISO(), ...event };
    this.auditChain = this.auditChain
      .then(() => fs.appendFile(this.auditPath, `${JSON.stringify(entry)}\n`, 'utf8'))
      .catch(() => {});
    return this.auditChain;
  }

  async audit(action, actor, result, detail = {}) {
    await this.recordAudit({ action, actor, result, detail });
  }

  runtimeById(runtimeId) {
    assertSafeId(runtimeId, 'runtime_id');
    const runtime = this.catalog.runtimes.find((entry) => entry.runtime_id === runtimeId);
    if (!runtime) throw new RuntimeSecurityError('RUNTIME_NOT_FOUND', `Runtime "${runtimeId}" is not in the generated catalog.`, 404);
    return runtime;
  }

  async _ensureHost() {
    if (!this.hostPath) throw new RuntimeSecurityError('HOST_NOT_CONFIGURED', 'AIGAMERIA_RUNTIME_HOST_PATH is not configured.', 409);
    await fs.access(this.hostPath).catch(() => { throw new RuntimeSecurityError('HOST_NOT_FOUND', 'Compiled libretro host binary was not found.', 409); });
    return this.hostPath;
  }

  async install(runtimeId, actor = 'system') {
    const runtime = this.runtimeById(runtimeId);
    const licenseEnforcement = enforceLicensePolicy(runtime.license?.classification || 'REVIEW_REQUIRED');
    if (!licenseEnforcement.install_allowed) {
      const error = new RuntimeSecurityError('LICENSE_NOT_APPROVED', `Runtime ${runtimeId} license class ${licenseEnforcement.classification} is blocked for installation.`, 403);
      await this.audit('install', actor, 'rejected', { runtime_id: runtimeId, code: error.code });
      throw error;
    }
    if (!runtime.adapter?.implemented || runtime.adapter.id !== 'libretro-native-host') {
      const error = new RuntimeSecurityError('ADAPTER_NOT_IMPLEMENTED', `Runtime ${runtimeId} has no implemented adapter in this vertical slice.`, 409);
      await this.audit('install', actor, 'rejected', { runtime_id: runtimeId, code: error.code });
      throw error;
    }
    await this._ensureHost();
    if (!this.coreArtifactPath) {
      const error = new RuntimeSecurityError('CORE_ARTIFACT_NOT_CONFIGURED', 'AIGAMERIA_RUNTIME_CORE_PATH is not configured; build the core before install.', 409);
      await this.audit('install', actor, 'rejected', { runtime_id: runtimeId, code: error.code });
      throw error;
    }
    const coreStat = await fs.stat(this.coreArtifactPath).catch(() => null);
    if (!coreStat || !coreStat.isFile()) {
      const error = new RuntimeSecurityError('CORE_ARTIFACT_NOT_FOUND', 'Compiled libretro core artifact was not found.', 409);
      await this.audit('install', actor, 'rejected', { runtime_id: runtimeId, code: error.code });
      throw error;
    }
    if (coreStat.size > this.maxCoreBytes) {
      const error = new RuntimeSecurityError('CORE_ARTIFACT_TOO_LARGE', 'Compiled core exceeds the adapter core size limit.', 413);
      await this.audit('install', actor, 'rejected', { runtime_id: runtimeId, code: error.code });
      throw error;
    }
    const expectedFilename = runtime.adapter.artifact_filename;
    const actualFilename = path.basename(this.coreArtifactPath);
    if (expectedFilename && actualFilename !== expectedFilename) {
      const error = new RuntimeSecurityError('CORE_ARTIFACT_MISMATCH', `Expected core artifact ${expectedFilename}, got ${actualFilename}.`, 409);
      await this.audit('install', actor, 'rejected', { runtime_id: runtimeId, code: error.code });
      throw error;
    }
    const bytes = await fs.readFile(this.coreArtifactPath);
    const digest = sha256(bytes);
    const commitShort = String(runtime.source?.upstream_commit_sha || 'unknown').slice(0, 12);
    const versionDir = path.join(this.runtimesRoot, runtimeId, safeFileComponent(commitShort));
    const installedCore = path.join(versionDir, safeFileComponent(actualFilename));
    const manifestPath = path.join(this.runtimesRoot, runtimeId, 'install.json');
    const existing = await this.readInstall(runtimeId);
    if (existing && existing.core_sha256 === digest && existing.core_path === installedCore) {
      const verifyStat = await fs.stat(installedCore).catch(() => null);
      if (verifyStat && verifyStat.isFile() && verifyStat.size === bytes.length) {
        await this.audit('install', actor, 'reused', { runtime_id: runtimeId, core_sha256: digest });
        return { ...existing, reused: true };
      }
    }
    await fs.mkdir(versionDir, { recursive: true });
    await fs.writeFile(installedCore, bytes);
    const manifest = {
      runtime_id: runtimeId,
      display_name: runtime.display_name,
      source_commit_sha: runtime.source.upstream_commit_sha,
      installed_at: nowISO(),
      installed_by: actor,
      core_path: installedCore,
      core_file_name: actualFilename,
      core_bytes: bytes.length,
      core_sha256: digest,
      artifact_origin: 'AIGAMERIA build-fceumm-core CI step',
      adapter: runtime.adapter.id,
      license: {
        identifier: runtime.license.identifier,
        classification: runtime.license.classification,
        install_policy: licenseEnforcement.restrictions.install_policy,
        redistribution_policy: licenseEnforcement.restrictions.redistribution_policy,
        obligations: licenseEnforcement.restrictions.obligations,
      },
      source_directory: runtime.source.local_directory,
      upstream_url: runtime.source.upstream_url,
      build_verification: runtime.verification.build_status,
    };
    await fs.mkdir(path.dirname(manifestPath), { recursive: true });
    await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    await this.audit('install', actor, 'ok', { runtime_id: runtimeId, core_sha256: digest, core_bytes: bytes.length });
    return manifest;
  }

  async readInstall(runtimeId) {
    const manifestPath = path.join(this.runtimesRoot, assertSafeId(runtimeId, 'runtime_id'), 'install.json');
    try { return JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { return null; }
  }

  async createSession({ runtimeId, userId, gameId, gameFile, inputProfile = null, clientEnvironment = null, actor = 'system' } = {}) {
    assertSafeId(runtimeId, 'runtime_id');
    assertSafeId(userId, 'user_id');
    assertSafeId(gameId, 'game_id');
    assertSafeRelativePath(gameFile, 'game_file');
    if (this.sessions.size >= this.maxSessions) {
      throw new RuntimeSecurityError('MAX_SESSIONS_REACHED', `Maximum concurrent runtime sessions (${this.maxSessions}) reached.`, 429);
    }
    const install = await this.install(runtimeId, actor);
    const runtime = this.runtimeById(runtimeId);
    const gameAbs = resolveInside(this.gamesDir, gameFile);
    const gameStat = await fs.stat(gameAbs).catch(() => null);
    if (!gameStat || !gameStat.isFile()) throw new RuntimeSecurityError('GAME_FILE_NOT_FOUND', `Game file "${gameFile}" was not found in the user game files directory.`, 404);
    if (gameStat.size > this.maxGameBytes) throw new RuntimeSecurityError('GAME_FILE_TOO_LARGE', 'Game file exceeds the configured 64 MiB limit.', 413);
    const verifiedExtensions = runtime.adapter?.verified_game_file_extensions || [];
    const extension = path.extname(gameFile).toLowerCase();
    if (verifiedExtensions.length > 0 && !verifiedExtensions.includes(extension)) {
      throw new RuntimeSecurityError('UNSUPPORTED_GAME_EXTENSION', `Extension ${extension} is not verified for this runtime; accepted: ${verifiedExtensions.join(', ')}`, 400);
    }

    const sessionId = randomUUID();
    const workspaceDir = path.join(this.sessionsRoot, sessionId);
    const systemDir = path.join(workspaceDir, 'system');
    const saveDir = path.join(this.savesRoot, userId, gameId, runtimeId);
    await fs.mkdir(systemDir, { recursive: true });
    await fs.mkdir(saveDir, { recursive: true });
    const logPath = path.join(workspaceDir, 'adapter.log.jsonl');
    const hostPath = await this._ensureHost();
    const adapter = new LibretroCoreAdapter({
      runtime,
      hostPath,
      corePath: install.core_path,
      gameFile: gameAbs,
      systemDir,
      saveDir,
      workspaceDir,
      logPath,
      timeoutMs: this.timeoutMs,
      prlimitPath: this.prlimitPath,
    });
    const session = {
      session_id: sessionId,
      runtime_id: runtimeId,
      runtime_title: runtime.display_name,
      user_id: userId,
      game_id: gameId,
      game_file: gameFile,
      game_bytes: gameStat.size,
      created_at: nowISO(),
      actor,
      adapter,
      workspace_dir: workspaceDir,
      system_dir: systemDir,
      save_dir: saveDir,
      log_path: logPath,
      save_dir_relative: relativeSavePath({ dataRoot: this.dataDir, absolutePath: saveDir }),
      input_profile: inputProfile?.name || 'default-gamepad',
      input_sources: ['keyboard', 'touch', 'gamepad', 'bluetooth_gamepad', 'virtual_controls'],
      client_environment: clientEnvironment ? normalizeEnvironmentForResolver(clientEnvironment) : normalizeEnvironmentForResolver(detectNodeEnvironment()),
      resource_limits: {
        prlimit_enabled: Boolean(this.prlimitPath),
        cpu_seconds: 60,
        address_space_bytes: 1024 * 1024 * 1024,
        max_frames_per_run: 600,
        max_game_bytes: this.maxGameBytes,
      },
      state: 'CREATING',
      last_error: null,
    };
    this.sessions.set(sessionId, session);
    try {
      await adapter.initialize();
      await adapter.configure({ input_profile: inputProfile || undefined });
      const load = await adapter.loadGame(gameAbs);
      const started = await adapter.start();
      session.state = 'RUNNING';
      session.load_info = load;
      session.first_frame = started.first_frame;
      await this.audit('launch', actor, 'ok', {
        session_id: sessionId,
        runtime_id: runtimeId,
        user_id: userId,
        game_id: gameId,
        frames_executed: started.first_frame?.frames_executed || 0,
        video_frames: started.first_frame?.video_frames || 0,
      });
      return this.publicSession(session);
    } catch (error) {
      session.state = 'FAILED';
      session.last_error = { code: error.code || 'LAUNCH_FAILED', message: error.message };
      try { await adapter.shutdown(); } catch { /* best effort */ }
      await this.audit('launch', actor, 'failed', { session_id: sessionId, runtime_id: runtimeId, code: session.last_error.code, message: session.last_error.message });
      await this._cleanupWorkspace(session);
      this.sessions.delete(sessionId);
      throw error;
    }
  }

  publicSession(session) {
    return {
      session_id: session.session_id,
      runtime_id: session.runtime_id,
      runtime_title: session.runtime_title,
      user_id: session.user_id,
      game_id: session.game_id,
      game_file: session.game_file,
      state: session.state,
      created_at: session.created_at,
      adapter: session.adapter.id,
      save_namespace: session.save_dir_relative,
      input_profile: session.input_profile,
      input_sources: session.input_sources,
      resource_limits: session.resource_limits,
      client_environment: session.client_environment,
      process_pid: session.adapter.child?.pid || null,
    };
  }

  getSession(sessionId) {
    assertSafeId(sessionId, 'session_id');
    const session = this.sessions.get(sessionId);
    if (!session) throw new RuntimeSecurityError('SESSION_NOT_FOUND', `Runtime session "${sessionId}" was not found.`, 404);
    return session;
  }

  async _cleanupWorkspace(session) {
    if (!session?.workspace_dir) return;
    try {
      await fs.rm(session.workspace_dir, { recursive: true, force: true, maxRetries: 2 });
    } catch { /* temp cleanup is best effort; save files are outside it */ }
  }

  async pause(sessionId, actor = 'system') {
    const session = this.getSession(sessionId);
    try {
      const result = await session.adapter.pause();
      session.state = 'PAUSED';
      await this.audit('pause', actor, 'ok', { session_id: sessionId, runtime_id: session.runtime_id });
      return { ...result, session_id: sessionId, state: 'paused' };
    } catch (error) {
      await this.audit('pause', actor, 'failed', { session_id: sessionId, code: error.code || 'PAUSE_FAILED' });
      throw error;
    }
  }

  async resume(sessionId, actor = 'system') {
    const session = this.getSession(sessionId);
    try {
      const result = await session.adapter.resume();
      session.state = 'RUNNING';
      await this.audit('resume', actor, 'ok', { session_id: sessionId, runtime_id: session.runtime_id });
      return { ...result, session_id: sessionId, state: 'running' };
    } catch (error) {
      await this.audit('resume', actor, 'failed', { session_id: sessionId, code: error.code || 'RESUME_FAILED' });
      throw error;
    }
  }

  async stop(sessionId, actor = 'system') {
    const session = this.getSession(sessionId);
    try {
      const result = await session.adapter.stop();
      session.state = 'STOPPED';
      await this.audit('stop', actor, 'ok', { session_id: sessionId, runtime_id: session.runtime_id });
      return { ...result, session_id: sessionId, state: 'stopped' };
    } catch (error) {
      await this.audit('stop', actor, 'failed', { session_id: sessionId, code: error.code || 'STOP_FAILED' });
      throw error;
    }
  }

  async reset(sessionId, actor = 'system') {
    const session = this.getSession(sessionId);
    try {
      const result = await session.adapter.reset();
      await this.audit('reset', actor, 'ok', { session_id: sessionId, runtime_id: session.runtime_id });
      return { ...result, session_id: sessionId };
    } catch (error) {
      await this.audit('reset', actor, 'failed', { session_id: sessionId, code: error.code || 'RESET_FAILED' });
      throw error;
    }
  }

  async step(sessionId, frames, actor = 'system') {
    const session = this.getSession(sessionId);
    try {
      const result = await session.adapter.step(frames);
      await this.audit('step', actor, 'ok', { session_id: sessionId, runtime_id: session.runtime_id, frames, duration_ms: result.duration_ms });
      return { ...result, session_id: sessionId };
    } catch (error) {
      await this.audit('step', actor, 'failed', { session_id: sessionId, code: error.code || 'STEP_FAILED' });
      throw error;
    }
  }

  async saveState(sessionId, { slot = 'slot-1', actor = 'system' } = {}) {
    const session = this.getSession(sessionId);
    const saveSlot = normalizeSaveSlot(slot);
    const absolutePath = saveFileFor({
      savesRoot: this.savesRoot,
      userId: session.user_id,
      gameId: session.game_id,
      runtimeId: session.runtime_id,
      slot: saveSlot,
    });
    try {
      await fs.mkdir(path.dirname(absolutePath), { recursive: true });
      const result = await session.adapter.saveState(absolutePath);
      const stat = await fs.stat(absolutePath);
      if (stat.size > MAX_SAVE_BYTES) throw new RuntimeAdapterError('STATE_TOO_LARGE', 'Save state exceeds 64 MiB limit.');
      const digest = sha256(await fs.readFile(absolutePath));
      const metadata = {
        save_slot: saveSlot,
        user_id: session.user_id,
        game_id: session.game_id,
        runtime_id: session.runtime_id,
        bytes: stat.size,
        sha256: digest,
        runtime_source_commit: session.adapter.runtime.source?.upstream_commit_sha || null,
        saved_at: nowISO(),
      };
      await fs.writeFile(saveMetadataFor({
        savesRoot: this.savesRoot,
        userId: session.user_id,
        gameId: session.game_id,
        runtimeId: session.runtime_id,
        slot: saveSlot,
      }), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');
      await this.audit('saveState', actor, 'ok', {
        session_id: sessionId,
        runtime_id: session.runtime_id,
        save_slot: saveSlot,
        bytes: stat.size,
        sha256: digest,
        path: relativeSavePath({ dataRoot: this.dataDir, absolutePath }),
      });
      return {
        session_id: sessionId,
        save_slot: saveSlot,
        bytes: stat.size,
        sha256: digest,
        path: relativeSavePath({ dataRoot: this.dataDir, absolutePath }),
        isolated_by: ['user_id', 'game_id', 'runtime_id'],
      };
    } catch (error) {
      await this.audit('saveState', actor, 'failed', { session_id: sessionId, code: error.code || 'SAVE_STATE_FAILED', message: error.message });
      throw error;
    }
  }

  async loadState(sessionId, { slot = 'slot-1', actor = 'system' } = {}) {
    const session = this.getSession(sessionId);
    const saveSlot = normalizeSaveSlot(slot);
    const absolutePath = saveFileFor({
      savesRoot: this.savesRoot,
      userId: session.user_id,
      gameId: session.game_id,
      runtimeId: session.runtime_id,
      slot: saveSlot,
    });
    const stat = await fs.stat(absolutePath).catch(() => null);
    if (!stat || !stat.isFile()) throw new RuntimeSecurityError('SAVE_STATE_NOT_FOUND', `Save slot "${saveSlot}" was not found for this user/game/runtime.`, 404);
    if (stat.size > MAX_SAVE_BYTES) throw new RuntimeSecurityError('SAVE_STATE_TOO_LARGE', 'Save state exceeds the configured size limit.', 413);
    try {
      const result = await session.adapter.loadState(absolutePath);
      await this.audit('loadState', actor, 'ok', { session_id: sessionId, runtime_id: session.runtime_id, save_slot: saveSlot, bytes: stat.size });
      return {
        session_id: sessionId,
        save_slot: saveSlot,
        bytes: stat.size,
        path: relativeSavePath({ dataRoot: this.dataDir, absolutePath }),
        restored: Boolean(result.ok),
      };
    } catch (error) {
      await this.audit('loadState', actor, 'failed', { session_id: sessionId, code: error.code || 'LOAD_STATE_FAILED', message: error.message });
      throw error;
    }
  }

  async status(sessionId = null) {
    if (!sessionId) {
      return {
        manager: 'runtime-lifecycle',
        active_sessions: this.sessions.size,
        max_sessions: this.maxSessions,
        sessions: [...this.sessions.values()].map((session) => ({
          session_id: session.session_id,
          runtime_id: session.runtime_id,
          user_id: session.user_id,
          game_id: session.game_id,
          state: session.state,
          adapter_state: session.adapter.state,
        })),
      };
    }
    const session = this.getSession(sessionId);
    const status = await session.adapter.getStatus();
    return { ...status, session_id: session.session_id, public_session: this.publicSession(session) };
  }

  async health() {
    let hostAvailable = false;
    let coreArtifactAvailable = false;
    if (this.hostPath) hostAvailable = await fs.access(this.hostPath).then(() => true).catch(() => false);
    if (this.coreArtifactPath) coreArtifactAvailable = await fs.access(this.coreArtifactPath).then(() => true).catch(() => false);
    const installed = [];
    for (const runtime of this.catalog.runtimes) {
      if (!runtime.adapter?.implemented) continue;
      const install = await this.readInstall(runtime.runtime_id);
      if (install) installed.push({ runtime_id: runtime.runtime_id, installed_at: install.installed_at, core_sha256: install.core_sha256 });
    }
    return {
      ok: true,
      service: 'aigameria-universal-runtime',
      manager: 'runtime-lifecycle',
      source_runtime_count: this.catalog.runtimes.length,
      implemented_adapter_count: this.catalog.runtimes.filter((runtime) => runtime.adapter?.implemented).length,
      host_configured: Boolean(this.hostPath),
      host_available: hostAvailable,
      core_artifact_configured: Boolean(this.coreArtifactPath),
      core_artifact_available: coreArtifactAvailable,
      installed_runtimes: installed,
      active_sessions: this.sessions.size,
      max_sessions: this.maxSessions,
      prlimit_available: Boolean(this.prlimitPath),
      data_directory_configured: true,
      games_directory_configured: true,
      timestamp: nowISO(),
    };
  }

  async shutdownAll(actor = 'system') {
    const ids = [...this.sessions.keys()];
    const results = [];
    for (const sessionId of ids) {
      const session = this.sessions.get(sessionId);
      try {
        const result = await session.adapter.shutdown();
        results.push({ session_id: sessionId, ok: true, result });
      } catch (error) {
        results.push({ session_id: sessionId, ok: false, error: error.message });
      }
      await this._cleanupWorkspace(session);
      this.sessions.delete(sessionId);
    }
    await this.audit('manager.shutdown', actor, 'ok', { sessions: results.length });
    await this.auditChain;
    return { stopped_sessions: results.length, results };
  }
}
