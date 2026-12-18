import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRuntimeServer } from '../core/server/http-server.mjs';
import { RuntimeLifecycleManager } from '../core/lifecycle-manager.mjs';
import { createRuntimeAuth } from '../core/security/auth.mjs';
import { makeHomebrewNesRom } from './helpers/make-nes-rom.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CATALOG_PATH = process.env.AIGAMERIA_RUNTIME_CATALOG_PATH || path.join(ROOT, 'runtime/catalog/runtime-catalog.json');
const PLATFORM_PATH = path.join(ROOT, 'runtime/config/platform-strategies.json');
const HOST_PATH = process.env.AIGAMERIA_RUNTIME_HOST_PATH || path.join(ROOT, 'runtime/.build/libretro-host');
const CORE_PATH = process.env.AIGAMERIA_RUNTIME_CORE_PATH || path.join(ROOT, 'runtime/.build/cores/fceumm_libretro.so');
const EVIDENCE_PATH = path.join(ROOT, 'runtime/evidence/api-test-results.json');
const ADMIN_TOKEN = 'runtime-api-admin-token-1234567890';
const READ_TOKEN = 'runtime-api-read-token-1234567890';

test('runtime API enforces auth, resolves, installs, launches and controls a real FCEUmm session with audit logs', async () => {
  const evidence = {
    schema_version: '1.0.0',
    started_at: new Date().toISOString(),
    test_command: 'node --test runtime/test/api.test.mjs',
    result: 'FAIL',
    requests: [],
    checks: [],
    endpoints_exercised: [],
  };
  let server = null;
  let manager = null;
  let tempRoot = null;
  let baseUrl = null;
  try {
    const catalog = JSON.parse(await fs.readFile(CATALOG_PATH, 'utf8'));
    const platformStrategies = JSON.parse(await fs.readFile(PLATFORM_PATH, 'utf8'));
    const fceumm = catalog.runtimes.find((runtime) => runtime.runtime_id === 'libretro-libretro-fceumm');
    assert.ok(fceumm);
    assert.equal(fceumm.verification.runtime_verified, true, 'adapter lifecycle verification must be merged before API tests');
    assert.equal(fceumm.verification.functionally_verified, true);

    tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'aigameria-runtime-api-test-'));
    const dataDir = path.join(tempRoot, 'state');
    const gamesDir = path.join(tempRoot, 'games');
    await fs.mkdir(path.join(gamesDir, 'test-user'), { recursive: true });
    const romFile = 'test-user/homebrew.nes';
    await fs.writeFile(path.join(gamesDir, romFile), makeHomebrewNesRom());
    await fs.writeFile(path.join(gamesDir, 'test-user', 'bad.txt'), 'not a rom');

    manager = new RuntimeLifecycleManager({
      catalog,
      dataDir,
      gamesDir,
      hostPath: HOST_PATH,
      coreArtifactPath: CORE_PATH,
      maxSessions: 2,
      timeoutMs: 20000,
    });
    await manager.init();
    const auth = createRuntimeAuth({ adminToken: ADMIN_TOKEN, readToken: READ_TOKEN });
    const created = createRuntimeServer({ catalog, manager, auth, platformStrategies, rateLimiter: null });
    server = created.server;
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;

    const request = async (method, route, { token = null, body = null, contentType = 'application/json' } = {}) => {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== null) headers['Content-Type'] = contentType;
      const response = await fetch(`${baseUrl}${route}`, {
        method,
        headers,
        body: body === null ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)),
      });
      const text = await response.text();
      let json = null;
      try { json = JSON.parse(text); } catch { /* leave null */ }
      evidence.requests.push({
        method,
        route,
        status: response.status,
        ok: Boolean(json?.ok),
        error_code: json?.error?.code || null,
      });
      return { status: response.status, json, headers: response.headers };
    };
    const check = (name, condition) => {
      assert.ok(condition, name);
      evidence.checks.push({ check: name, ok: true, timestamp: new Date().toISOString() });
    };
    const endpoint = (route) => { if (!evidence.endpoints_exercised.includes(route)) evidence.endpoints_exercised.push(route); };

    endpoint('/api/v1/runtime/health');
    const health = await request('GET', '/api/v1/runtime/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.ok, true);
    assert.equal(health.json.service, 'aigameria-universal-runtime');
    check('health is reachable without auth and does not expose secrets', !JSON.stringify(health.json).includes(ADMIN_TOKEN));

    endpoint('/api/v1/runtime/catalog');
    const noAuth = await request('GET', '/api/v1/runtime/catalog');
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.json.error.code, 'MISSING_AUTHORIZATION');
    check('catalog rejects unauthenticated access', noAuth.status === 401);

    const catalogResponse = await request('GET', '/api/v1/runtime/catalog', { token: READ_TOKEN });
    assert.equal(catalogResponse.status, 200);
    assert.equal(catalogResponse.json.runtimes.length, 101);
    assert.equal(catalogResponse.json.counts.returned, 101);
    check('catalog returns the 101 generated source-vault runtimes', catalogResponse.json.runtimes.length === 101);

    endpoint('/api/v1/runtime/platforms');
    const platforms = await request('GET', '/api/v1/runtime/platforms', { token: READ_TOKEN });
    assert.equal(platforms.status, 200);
    assert.equal(platforms.json.platform_strategies.platforms.length, 6);
    const browserPlatform = platforms.json.platform_strategies.platforms.find((platform) => platform.platform_id === 'browser');
    assert.equal(browserPlatform.runtime_verified, false);
    check('platform strategies honestly report no verified browser adapter', browserPlatform.runtime_verified === false);

    endpoint('/api/v1/runtime/compatibility');
    const compatibility = await request('GET', '/api/v1/runtime/compatibility', { token: READ_TOKEN });
    assert.equal(compatibility.status, 200);
    assert.equal(compatibility.json.runtimes.length, 101);
    check('compatibility matrix is generated from catalog metadata', compatibility.json.runtimes.length === 101);

    endpoint('/api/v1/runtime/resolve');
    const resolve = await request('POST', '/api/v1/runtime/resolve', {
      token: READ_TOKEN,
      body: {
        system: 'NES',
        environment: { os: 'linux', arch: 'x86_64', browser: false },
        requirements: { require_runtime_verified: true, require_keyboard: true },
      },
    });
    assert.equal(resolve.status, 200);
    assert.equal(resolve.json.selected_runtime_id, 'libretro-libretro-fceumm');
    assert.equal(resolve.json.selected_status, 'RECOMMENDED_RUNTIME_VERIFIED');
    assert.equal(resolve.json.launchable, true);
    check('resolver recommends FCEUmm with runtime verification evidence on Linux x64', resolve.json.selected_runtime_id === 'libretro-libretro-fceumm');

    const resolveBrowser = await request('POST', '/api/v1/runtime/resolve', {
      token: READ_TOKEN,
      body: {
        system: 'NES',
        environment: { os: 'linux', arch: 'x86_64', browser: true, wasm: true, webgl: true },
        requirements: { require_runtime_verified: true },
      },
    });
    assert.equal(resolveBrowser.status, 200);
    assert.equal(resolveBrowser.json.selected_status, 'NO_BROWSER_ADAPTER');
    assert.equal(resolveBrowser.json.launchable, false);
    assert.ok(resolveBrowser.json.environment_support.includes('NO_VERIFIED_BROWSER_ADAPTER'));
    check('resolver refuses to invent browser execution', resolveBrowser.json.launchable === false);

    const resolveSwitch = await request('POST', '/api/v1/runtime/resolve', {
      token: READ_TOKEN,
      body: {
        system: 'Nintendo Switch',
        environment: { os: 'linux', arch: 'x86_64', browser: false },
        requirements: { require_runtime_verified: true },
      },
    });
    assert.equal(resolveSwitch.status, 200);
    assert.ok(resolveSwitch.json.selected_runtime_id);
    assert.equal(resolveSwitch.json.selected_status, 'ADAPTER_NOT_IMPLEMENTED');
    assert.equal(resolveSwitch.json.launchable, false);
    assert.ok(resolveSwitch.json.candidates.some((candidate) => candidate.runtime_id === 'diasurgical-devilutionx'));
    check('resolver reports Switch source entries but no launchable adapter', resolveSwitch.json.launchable === false);

    const invalidResolve = await request('POST', '/api/v1/runtime/resolve', {
      token: READ_TOKEN,
      body: { system: 'NES', environment: { os: 'plan9', arch: 'x86_64' } },
    });
    assert.equal(invalidResolve.status, 400);
    assert.equal(invalidResolve.json.error.code, 'INVALID_ENVIRONMENT_OS');
    check('resolve validates environment input', invalidResolve.status === 400);

    endpoint('/api/v1/runtime/install');
    const installRead = await request('POST', '/api/v1/runtime/install', { token: READ_TOKEN, body: { runtime_id: 'libretro-libretro-fceumm' } });
    assert.equal(installRead.status, 403);
    assert.equal(installRead.json.error.code, 'INSUFFICIENT_SCOPE');
    check('install requires write scope', installRead.status === 403);

    const install = await request('POST', '/api/v1/runtime/install', { token: ADMIN_TOKEN, body: { runtime_id: 'libretro-libretro-fceumm' } });
    assert.equal(install.status, 200);
    assert.equal(install.json.install.runtime_id, 'libretro-libretro-fceumm');
    assert.ok(install.json.install.core_sha256);
    assert.equal(install.json.install.license.classification, 'APPROVED_WITH_RESTRICTIONS');
    assert.equal(install.json.install.license.install_policy, 'ALLOWED');
    check('install copies a real compiled core artifact and enforces license policy', install.json.install.core_sha256.length === 64);

    endpoint('/api/v1/runtime/launch');
    const unknownField = await request('POST', '/api/v1/runtime/launch', {
      token: ADMIN_TOKEN,
      body: {
        runtime_id: 'libretro-libretro-fceumm', user_id: 'test-user', game_id: 'homebrew-nes', game_file: romFile, unexpected: true,
      },
    });
    assert.equal(unknownField.status, 400);
    assert.equal(unknownField.json.error.code, 'UNKNOWN_FIELD');
    check('launch rejects unknown fields', unknownField.status === 400);

    const traversal = await request('POST', '/api/v1/runtime/launch', {
      token: ADMIN_TOKEN,
      body: {
        runtime_id: 'libretro-libretro-fceumm', user_id: 'test-user', game_id: 'homebrew-nes', game_file: '../etc/passwd',
      },
    });
    assert.equal(traversal.status, 400);
    assert.equal(traversal.json.error.code, 'UNSAFE_PATH');
    check('launch rejects path traversal game files', traversal.status === 400);

    const shellInjection = await request('POST', '/api/v1/runtime/launch', {
      token: ADMIN_TOKEN,
      body: {
        runtime_id: 'libretro-libretro-fceumm', user_id: 'test-user', game_id: 'shell-test', game_file: 'test-user/homebrew.nes;touch pwned',
      },
    });
    assert.equal(shellInjection.status, 400);
    check('launch rejects shell metacharacters in game_file', shellInjection.status === 400);

    const launch = await request('POST', '/api/v1/runtime/launch', {
      token: ADMIN_TOKEN,
      body: {
        runtime_id: 'libretro-libretro-fceumm',
        user_id: 'test-user',
        game_id: 'homebrew-nes',
        game_file: romFile,
        input_profile: { name: 'api-test-profile' },
      },
    });
    assert.equal(launch.status, 201);
    const sessionId = launch.json.session.session_id;
    assert.ok(sessionId);
    assert.equal(launch.json.session.runtime_id, 'libretro-libretro-fceumm');
    assert.equal(launch.json.session.state, 'RUNNING');
    check('launch starts a real isolated FCEUmm session', launch.json.session.state === 'RUNNING');

    endpoint('/api/v1/runtime/status');
    const status1 = await request('GET', `/api/v1/runtime/status?session_id=${sessionId}`, { token: READ_TOKEN });
    assert.equal(status1.status, 200);
    assert.equal(status1.json.loaded, true);
    assert.equal(status1.json.state, 'running');
    assert.ok(status1.json.frames_executed >= 1);
    check('status reports live emulator state and frame count', status1.json.loaded === true && status1.json.frames_executed >= 1);

    endpoint('/api/v1/runtime/pause');
    const pause = await request('POST', '/api/v1/runtime/pause', { token: ADMIN_TOKEN, body: { session_id: sessionId } });
    assert.equal(pause.status, 200);
    assert.equal(pause.json.state, 'paused');
    check('pause transitions a live session to paused', pause.json.state === 'paused');

    endpoint('/api/v1/runtime/resume');
    const resume = await request('POST', '/api/v1/runtime/resume', { token: ADMIN_TOKEN, body: { session_id: sessionId } });
    assert.equal(resume.status, 200);
    assert.equal(resume.json.state, 'running');
    check('resume transitions a paused session to running', resume.json.state === 'running');

    endpoint('/api/v1/runtime/reset');
    const reset = await request('POST', '/api/v1/runtime/reset', { token: ADMIN_TOKEN, body: { session_id: sessionId } });
    assert.equal(reset.status, 200);
    assert.equal(reset.json.resets, 1);
    check('reset invokes the emulator reset operation', reset.json.op === 'reset');

    endpoint('/api/v1/runtime/save-state');
    const save = await request('POST', '/api/v1/runtime/save-state', { token: ADMIN_TOKEN, body: { session_id: sessionId, slot: 'api-slot' } });
    assert.equal(save.status, 201);
    assert.ok(save.json.bytes > 0);
    assert.equal(save.json.save_slot, 'api-slot');
    assert.ok(save.json.path.includes('/saves/test-user/homebrew-nes/libretro-libretro-fceumm/'));
    check('save-state writes an isolated per-user/game/runtime state', save.json.bytes > 0);

    endpoint('/api/v1/runtime/load-state');
    const load = await request('POST', '/api/v1/runtime/load-state', { token: ADMIN_TOKEN, body: { session_id: sessionId, slot: 'api-slot' } });
    assert.equal(load.status, 200);
    assert.equal(load.json.restored, true);
    check('load-state restores the saved state', load.json.restored === true);

    endpoint('/api/v1/runtime/stop');
    const stop = await request('POST', '/api/v1/runtime/stop', { token: ADMIN_TOKEN, body: { session_id: sessionId } });
    assert.equal(stop.status, 200);
    assert.equal(stop.json.state, 'stopped');
    check('stop halts the running emulator session', stop.json.state === 'stopped');

    const status2 = await request('GET', `/api/v1/runtime/status?session_id=${sessionId}`, { token: READ_TOKEN });
    assert.equal(status2.status, 200);
    assert.equal(status2.json.state, 'stopped');
    check('status reflects stopped state', status2.json.state === 'stopped');

    const notFound = await request('GET', '/api/v1/runtime/nope', { token: READ_TOKEN });
    assert.equal(notFound.status, 404);
    const wrongMethod = await request('POST', '/api/v1/runtime/catalog', { token: ADMIN_TOKEN, body: {} });
    assert.equal(wrongMethod.status, 405);
    check('unknown routes and wrong methods return structured errors', notFound.status === 404 && wrongMethod.status === 405);

    const shutdown = await manager.shutdownAll('api-test');
    assert.equal(shutdown.stopped_sessions, 1);
    check('lifecycle manager shuts down and cleans up the session', shutdown.stopped_sessions === 1);

    const auditText = await fs.readFile(path.join(dataDir, 'audit.log.jsonl'), 'utf8');
    const auditLines = auditText.split('\n').filter(Boolean);
    assert.ok(auditLines.length >= 20);
    assert.ok(auditText.includes('launch'));
    assert.ok(!auditText.includes(ADMIN_TOKEN));
    assert.ok(!auditText.includes(READ_TOKEN));
    check('audit log records lifecycle actions without bearer tokens', auditLines.length >= 20 && !auditText.includes(ADMIN_TOKEN));

    const healthAfter = await request('GET', '/api/v1/runtime/health');
    assert.equal(healthAfter.status, 200);
    assert.equal(healthAfter.json.active_sessions, 0);
    check('health reports zero active sessions after cleanup', healthAfter.json.active_sessions === 0);

    Object.assign(evidence, {
      result: 'PASS',
      status: 200,
      session_id: sessionId,
      install_sha256: install.json.install.core_sha256,
      audit_log: 'runtime/evidence/logs/api-audit.log.jsonl',
      audit_lines: auditLines.length,
      request_count: evidence.requests.length,
      request_statuses: evidence.requests.reduce((counts, item) => {
        const key = String(item.status);
        counts[key] = (counts[key] || 0) + 1;
        return counts;
      }, {}),
      final_health: {
        ok: healthAfter.json.ok,
        active_sessions: healthAfter.json.active_sessions,
        implemented_adapter_count: healthAfter.json.implemented_adapter_count,
        installed_runtimes: healthAfter.json.installed_runtimes.length,
      },
      limitations: [
        'API tests use the compiled FCEUmm core and generated homebrew NES fixture; they are not commercial game tests.',
        'Only the Linux x64 native adapter path is exercised.',
        'Browser, Android, iOS, Windows and macOS runtime execution remain unverified by this API test.',
      ],
    });
    await fs.mkdir(path.join(ROOT, 'runtime/evidence/logs'), { recursive: true });
    await fs.writeFile(path.join(ROOT, 'runtime/evidence/logs/api-audit.log.jsonl'), auditText, 'utf8');
  } catch (error) {
    evidence.result = 'FAIL';
    evidence.error = { name: error.name, message: error.message, stack: String(error.stack || '').split('\n').slice(0, 6).join('\n') };
    throw error;
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (manager && manager.sessions?.size > 0) {
      try { await manager.shutdownAll('api-test-cleanup'); } catch { /* best effort */ }
    }
    if (tempRoot) {
      try { await fs.cp(tempRoot, path.join(ROOT, 'runtime/evidence/tmp-api-test'), { recursive: true }); } catch { /* best effort */ }
      await fs.rm(tempRoot, { recursive: true, force: true }).catch(() => {});
    }
    const finishedAt = new Date().toISOString();
    evidence.finished_at = finishedAt;
    await fs.mkdir(path.dirname(EVIDENCE_PATH), { recursive: true });
    await fs.writeFile(EVIDENCE_PATH, `${JSON.stringify({
      schema_version: '1.0.0',
      generated_at: finishedAt,
      test_result: evidence.result === 'PASS' ? 'PASS' : 'FAIL',
      ...evidence,
    }, null, 2)}\n`, 'utf8');
  }
});
