import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { LibretroCoreAdapter } from '../core/adapters/libretro-core-adapter.mjs';
import { makeHomebrewNesRom } from './helpers/make-nes-rom.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HOST_PATH = process.env.AIGAMERIA_RUNTIME_HOST_PATH || path.join(ROOT, 'runtime/.build/libretro-host');
const CORE_PATH = process.env.AIGAMERIA_RUNTIME_CORE_PATH || path.join(ROOT, 'runtime/.build/cores/fceumm_libretro.so');
const CATALOG_PATH = path.join(ROOT, 'runtime/catalog/runtime-catalog.json');
const EVIDENCE_PATH = path.join(ROOT, 'runtime/evidence/verification-results.json');
const EVIDENCE_LOG_PATH = path.join(ROOT, 'runtime/evidence/logs/adapter-fceumm.log.jsonl');

function sha256(buffer) { return createHash('sha256').update(buffer).digest('hex'); }

async function fileFacts(target) {
  const stat = await fs.stat(target);
  const bytes = await fs.readFile(target);
  return { path: target, bytes: bytes.length, sha256: sha256(bytes), file: stat.isFile() };
}

test('FCEUmm libretro core executes a full lifecycle through the adapter in an isolated child process', async () => {
  const evidence = {
    schema_version: '1.0.0',
    started_at: new Date().toISOString(),
    test_command: 'node --test runtime/test/adapter-lifecycle.test.mjs',
    adapter: 'libretro-native-host',
    result: 'FAIL',
    steps: [],
    limitations: [],
  };
  let adapter = null;
  let tempRoot = null;
  try {
    const hostFacts = await fileFacts(HOST_PATH);
    const coreFacts = await fileFacts(CORE_PATH);
    assert.equal(hostFacts.file, true, 'compiled libretro host must exist');
    assert.equal(coreFacts.file, true, 'compiled FCEUmm core must exist');
    const catalog = JSON.parse(await fs.readFile(CATALOG_PATH, 'utf8'));
    const runtime = catalog.runtimes.find((entry) => entry.runtime_id === 'libretro-libretro-fceumm');
    assert.ok(runtime, 'FCEUmm runtime entry must be generated from the source vault');
    assert.equal(runtime.source_repository, 'libretro/libretro-fceumm');
    assert.equal(runtime.adapter.implemented, true);
    assert.equal(runtime.adapter.id, 'libretro-native-host');
    assert.notEqual(runtime.license.classification, 'NOT_APPROVED');

    tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'aigameria-fceumm-adapter-'));
    const gamesDir = path.join(tempRoot, 'games');
    const systemDir = path.join(tempRoot, 'system');
    const saveDir = path.join(tempRoot, 'saves');
    const workspaceDir = path.join(tempRoot, 'workspace');
    const logPath = path.join(workspaceDir, 'adapter.log.jsonl');
    await fs.mkdir(gamesDir, { recursive: true });
    await fs.mkdir(systemDir, { recursive: true });
    await fs.mkdir(saveDir, { recursive: true });
    await fs.mkdir(workspaceDir, { recursive: true });
    const romPath = path.join(gamesDir, 'homebrew.nes');
    const rom = makeHomebrewNesRom();
    await fs.writeFile(romPath, rom);
    assert.equal(rom.length, 16 + 16 * 1024 + 8 * 1024);

    const step = (op, ok, summary) => {
      evidence.steps.push({ op, ok, timestamp: new Date().toISOString(), summary });
    };

    adapter = new LibretroCoreAdapter({
      runtime,
      hostPath: HOST_PATH,
      corePath: CORE_PATH,
      gameFile: romPath,
      systemDir,
      saveDir,
      workspaceDir,
      logPath,
      timeoutMs: 20000,
    });
    const initialized = await adapter.initialize();
    assert.equal(initialized.state, 'INITIALIZED');
    assert.ok(initialized.system_info.library_name);
    step('initialize', true, {
      library_name: initialized.system_info.library_name,
      library_version: initialized.system_info.library_version,
      valid_extensions: initialized.system_info.valid_extensions,
      input_supported: initialized.input_supported,
      video_callback: initialized.video_callback,
      audio_callback: initialized.audio_callback,
    });

    const capabilities = await adapter.getCapabilities();
    assert.equal(capabilities.ok, true);
    assert.equal(capabilities.operations.initialize, true);
    assert.equal(capabilities.operations.loadGame, true);
    assert.equal(capabilities.operations.start, true);
    assert.equal(capabilities.operations.pause, true);
    assert.equal(capabilities.operations.resume, true);
    assert.equal(capabilities.operations.stop, true);
    assert.equal(capabilities.operations.getStatus, true);
    assert.equal(capabilities.operations.getCapabilities, true);
    assert.equal(capabilities.operations.shutdown, true);
    step('getCapabilities', true, {
      operations: capabilities.operations,
      save_state_supported: capabilities.save_state_supported,
      reset_supported: capabilities.reset_supported,
      memory_access_supported: capabilities.memory_access_supported,
    });

    const configured = await adapter.configure({ input_profile: { name: 'fceumm-test-profile' } });
    assert.equal(configured.configured, true);
    step('configure', true, configured);

    const loaded = await adapter.loadGame(romPath);
    assert.equal(loaded.loaded, true);
    assert.equal(loaded.rom_bytes, rom.length);
    assert.ok(loaded.serialize_size > 0, 'FCEUmm must expose save states');
    assert.ok(loaded.width > 0 && loaded.height > 0);
    step('loadGame', true, {
      rom_bytes: loaded.rom_bytes,
      width: loaded.width,
      height: loaded.height,
      fps: loaded.fps,
      sample_rate: loaded.sample_rate,
      serialize_size: loaded.serialize_size,
    });

    const started = await adapter.start();
    assert.equal(started.started, true);
    assert.equal(started.state, 'RUNNING');
    step('start', true, { first_frame: started.first_frame });

    const stepped = await adapter.step(5);
    assert.equal(stepped.op, 'run');
    assert.equal(stepped.frames_this_run, 5);
    step('step(5)', true, {
      frames_executed: stepped.frames_executed,
      video_frames: stepped.video_frames,
      audio_frames: stepped.audio_frames,
      duration_ms: stepped.duration_ms,
      measured_fps: stepped.measured_fps,
    });

    const input = await adapter.setInput(0, 1, 0, 8, 1);
    assert.equal(input.ok, true);
    const steppedWithInput = await adapter.step(1);
    assert.equal(steppedWithInput.frames_this_run, 1);
    step('input + step(1)', true, {
      input_command: input,
      frames_executed: steppedWithInput.frames_executed,
    });

    const paused = await adapter.pause();
    assert.equal(paused.state, 'paused');
    const pausedStatus = await adapter.getStatus();
    assert.equal(pausedStatus.state, 'paused');
    step('pause', true, { state: pausedStatus.state, frames_executed: pausedStatus.frames_executed });

    const resumed = await adapter.resume();
    assert.equal(resumed.state, 'running');
    const steppedAfterResume = await adapter.step(2);
    assert.equal(steppedAfterResume.frames_this_run, 2);
    step('resume + step(2)', true, {
      frames_executed: steppedAfterResume.frames_executed,
      video_frames: steppedAfterResume.video_frames,
    });

    const reset = await adapter.reset();
    assert.equal(reset.ok, true);
    assert.equal(reset.resets, 1);
    step('reset', true, reset);

    const statePath = path.join(saveDir, 'slot-test.state');
    const saved = await adapter.saveState(statePath);
    assert.ok(saved.bytes > 0);
    const stateBytes = await fs.readFile(statePath);
    assert.equal(stateBytes.length, saved.bytes);
    const stateSha = sha256(stateBytes);
    step('saveState', true, { bytes: saved.bytes, sha256: stateSha, path: 'slot-test.state' });

    const restored = await adapter.loadState(statePath);
    assert.equal(restored.ok, true);
    assert.equal(restored.bytes, saved.bytes);
    step('loadState', true, restored);

    const stopped = await adapter.stop();
    assert.equal(stopped.state, 'stopped');
    const stoppedStatus = await adapter.getStatus();
    assert.equal(stoppedStatus.state, 'stopped');
    step('stop', true, { state: stoppedStatus.state, frames_executed: stoppedStatus.frames_executed });

    const liveCapabilities = await adapter.getCapabilities();
    assert.equal(liveCapabilities.loaded, true);
    step('getCapabilities(after load)', true, {
      save_state_supported: liveCapabilities.save_state_supported,
      reset_supported: liveCapabilities.reset_supported,
      serialized_size: liveCapabilities.serialized_size,
      operations: liveCapabilities.operations,
    });

    const shutdown = await adapter.shutdown();
    assert.equal(shutdown.state, 'shutdown');
    const finalStatus = await adapter.getStatus();
    assert.equal(finalStatus.state, 'SHUTDOWN');
    assert.equal(finalStatus.process_running, false);
    step('shutdown', true, { state: finalStatus.state, process_running: false });

    const framesExecuted = stoppedStatus.frames_executed;
    const videoFrames = stoppedStatus.video_frames;
    const audioFrames = stoppedStatus.audio_frames;
    assert.ok(framesExecuted >= 9, 'adapter must execute real emulator frames');
    assert.ok(videoFrames > 0, 'core must invoke the video refresh callback');
    assert.equal(stoppedStatus.resets, 1);
    assert.equal(stoppedStatus.save_states_written, 1);
    assert.equal(stoppedStatus.save_states_loaded, 1);

    const functionallyVerified = (
      framesExecuted >= 9 &&
      videoFrames > 0 &&
      saved.bytes > 0 &&
      restored.ok === true &&
      reset.ok === true &&
      liveCapabilities.loaded === true
    );
    assert.equal(functionallyVerified, true);

    const osKey = process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'macos' : process.platform;
    const archKey = process.arch === 'x64' ? 'x64' : process.arch === 'arm64' ? 'arm64' : process.arch === 'ia32' ? 'x86' : process.arch === 'arm' ? 'arm32' : process.arch;
    const platform = `${osKey}-${archKey}`;

    Object.assign(evidence, {
      result: 'PASS',
      runtime_id: runtime.runtime_id,
      display_name: runtime.display_name,
      source_repository: runtime.source_repository,
      source_commit_sha: runtime.source.upstream_commit_sha,
      adapter_id: runtime.adapter.id,
      platform,
      process: {
        isolation: 'separate child process',
        cwd: 'per-session temporary workspace',
        environment: 'minimal PATH/HOME/LANG/LC_ALL/AIGAMERIA_RUNTIME_CHILD',
        prlimit_applied: Boolean(adapter?.prlimitPath),
        prlimit_path: adapter?.prlimitPath || null,
      },
      host: { path: 'runtime/.build/libretro-host', bytes: hostFacts.bytes, sha256: hostFacts.sha256 },
      core: { path: 'runtime/.build/cores/fceumm_libretro.so', bytes: coreFacts.bytes, sha256: coreFacts.sha256 },
      test_rom: {
        description: 'AIGAMERIA-generated iNES header + 16 KiB PRG + 8 KiB CHR homebrew test fixture (SEI/CLD/JMP loop); no commercial ROM.',
        bytes: rom.length,
        sha256: sha256(rom),
      },
      library_name: initialized.system_info.library_name,
      library_version: initialized.system_info.library_version,
      valid_extensions: initialized.system_info.valid_extensions,
      frames_executed: framesExecuted,
      video_frames: videoFrames,
      audio_frames: audioFrames,
      state_bytes: saved.bytes,
      state_sha256: stateSha,
      save_load_round_trip: true,
      reset_performed: true,
      input_command_accepted: true,
      input_supported: Boolean(initialized.input_supported),
      video_callback: Boolean(initialized.video_callback),
      audio_callback: Boolean(initialized.audio_callback),
      runtime_verified: true,
      functionally_verified: functionallyVerified,
      operations: capabilities.operations,
      verification_levels: {
        SOURCE_VERIFIED: Boolean(runtime.verification.source_verified),
        BUILD_VERIFIED: Boolean(runtime.verification.build_verified),
        RUNTIME_VERIFIED: true,
        FUNCTIONALLY_VERIFIED: functionallyVerified,
      },
      performance: {
        status: 'MEASURED_LOCAL_HEADLESS_TEST',
        frames_executed: framesExecuted,
        duration_ms: stepped.duration_ms + steppedWithInput.duration_ms + steppedAfterResume.duration_ms,
        measured_fps_from_last_step: steppedAfterResume.measured_fps,
        scope: 'Generated homebrew NES test fixture in an isolated native libretro host; not a game benchmark or mobile performance claim.',
      },
      logs: {
        adapter_log: 'runtime/evidence/logs/adapter-fceumm.log.jsonl',
        core_build_log: 'runtime/evidence/logs/build-fceumm-core.log',
        host_build_log: 'runtime/evidence/logs/build-libretro-host.log',
      },
      limitations: [
        'Runtime and functional verification apply only to FCEUmm on this tested Linux x64 environment.',
        'The ROM is a generated homebrew test fixture, not a commercial game.',
        'The host counts video callbacks and discards pixels in headless mode; no visual/audio correctness or performance on a desktop is claimed.',
        'Browser, Windows, macOS, Android and iOS execution through this adapter are not verified by this test.',
      ],
    });
  } catch (error) {
    evidence.result = 'FAIL';
    evidence.error = { name: error.name, message: error.message, stack: String(error.stack || '').split('\n').slice(0, 6).join('\n') };
    throw error;
  } finally {
    if (adapter && adapter.state !== 'SHUTDOWN') {
      try { await adapter.shutdown(); } catch (error) {
        evidence.cleanup_error = error.message;
      }
    }
    const finishedAt = new Date().toISOString();
    evidence.finished_at = finishedAt;
    await fs.mkdir(path.dirname(EVIDENCE_PATH), { recursive: true });
    await fs.mkdir(path.dirname(EVIDENCE_LOG_PATH), { recursive: true });
    try {
      const logFile = path.join(tempRoot, 'workspace', 'adapter.log.jsonl');
      const logText = await fs.readFile(logFile, 'utf8');
      await fs.writeFile(EVIDENCE_LOG_PATH, logText, 'utf8');
      evidence.logs = { ...(evidence.logs || {}), adapter_log: 'runtime/evidence/logs/adapter-fceumm.log.jsonl', adapter_log_lines: logText.split('\n').filter(Boolean).length };
    } catch (error) {
      evidence.adapter_log_copy_error = error.message;
    }
    const output = {
      schema_version: '1.0.0',
      generated_at: finishedAt,
      runtime_verification: evidence,
      test_result: evidence.result === 'PASS' ? 'PASS' : 'FAIL',
    };
    await fs.writeFile(EVIDENCE_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
    if (tempRoot) {
      const keep = path.join(ROOT, 'runtime/evidence/tmp-adapter-test');
      try {
        await fs.rm(keep, { recursive: true, force: true });
        await fs.cp(tempRoot, keep, { recursive: true });
      } catch { /* best effort; not required */ }
      await fs.rm(tempRoot, { recursive: true, force: true });
    }
  }
});
