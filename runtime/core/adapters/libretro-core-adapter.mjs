import fs from 'node:fs/promises';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import { RuntimeAdapter, RuntimeAdapterError } from './runtime-adapter.mjs';
import { createInputProfile } from '../input-abstraction.mjs';
import { isInside } from '../security/safe-paths.mjs';

export class LibretroCoreAdapter extends RuntimeAdapter {
  constructor(options) {
    super(options);
    this.id = 'libretro-native-host';
    this.kind = 'libretro_core';
    this.hostPath = options.hostPath;
    this.corePath = options.corePath;
    this.gameFile = options.gameFile;
    this.systemDir = options.systemDir;
    this.saveDir = options.saveDir;
    this.workspaceDir = options.workspaceDir;
    this.logPath = options.logPath;
    this.timeoutMs = options.timeoutMs || 15000;
    this.prlimitPath = options.prlimitPath || null;
    this.child = null;
    this.readyInfo = null;
    this.inputProfile = createInputProfile();
    this.pending = null;
    this.sequence = 0;
    this.logChain = Promise.resolve();
    this.operations = new Set([
      'initialize', 'configure', 'loadGame', 'start', 'pause', 'resume', 'stop', 'reset',
      'saveState', 'loadState', 'getStatus', 'getCapabilities', 'shutdown',
    ]);
  }

  logEvent(event) {
    if (!this.logPath) return;
    const line = `${JSON.stringify({ timestamp: new Date().toISOString(), adapter: this.id, ...event })}\n`;
    this.logChain = this.logChain.then(() => fs.appendFile(this.logPath, line, 'utf8')).catch(() => {});
  }

  async _spawnHost() {
    await fs.mkdir(this.workspaceDir, { recursive: true });
    const hostArgs = [
      '--core', this.corePath,
      '--system-dir', this.systemDir,
      '--save-dir', this.saveDir,
      '--core-assets-dir', pathJoin(this.systemDir, 'assets'),
    ];
    let command = this.hostPath;
    let args = hostArgs;
    if (this.prlimitPath) {
      command = this.prlimitPath;
      args = ['--cpu=60', '--as=1073741824', '--core=0', '--', this.hostPath, ...hostArgs];
    }
    this.logEvent({ event: 'spawn', host_path: this.hostPath, prlimit: Boolean(this.prlimitPath), args: ['--core', '<core>', '--system-dir', '<system>', '--save-dir', '<save>'] });
    const childEnv = {
      PATH: process.env.PATH || '/usr/bin:/bin',
      HOME: this.workspaceDir,
      LANG: 'C',
      LC_ALL: 'C',
      AIGAMERIA_RUNTIME_CHILD: '1',
      AIGAMERIA_RUNTIME_SESSION_WORKSPACE: this.workspaceDir,
    };
    this.child = spawn(command, args, {
      cwd: this.workspaceDir,
      env: childEnv,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: false,
    });
    this.child.stderr.on('data', (chunk) => {
      this.logEvent({ event: 'child_stderr', text: chunk.toString('utf8').slice(-4096) });
    });
    this.child.on('exit', (code, signal) => {
      this.logEvent({ event: 'child_exit', code, signal });
      if (this.pending) {
        const pending = this.pending;
        this.pending = null;
        clearTimeout(pending.timer);
        pending.reject(new RuntimeAdapterError('HOST_EXITED', `libretro host exited unexpectedly (code=${code}, signal=${signal}).`));
      }
    });
    this.child.on('error', (error) => {
      this.logEvent({ event: 'child_error', message: error.message });
      if (this.pending) {
        const pending = this.pending;
        this.pending = null;
        clearTimeout(pending.timer);
        pending.reject(new RuntimeAdapterError('HOST_SPAWN_FAILED', `Failed to start libretro host: ${error.message}`));
      }
    });
    this.child.stdin.on('error', () => {});

    const reader = readline.createInterface({ input: this.child.stdout, crlfDelay: Infinity });
    this.reader = reader;
    this.readyPromise = new Promise((resolve, reject) => {
      this._resolveReady = resolve;
      this._rejectReady = reject;
    });
    const startupTimer = setTimeout(() => {
      this._rejectReady?.(new RuntimeAdapterError('HOST_READY_TIMEOUT', 'Timed out waiting for libretro host ready message.', null, 504));
    }, this.timeoutMs);
    reader.on('line', (line) => {
      let message;
      try { message = JSON.parse(line); } catch {
        this.logEvent({ event: 'protocol_parse_error', line: line.slice(0, 500) });
        return;
      }
      if (!this.pending) {
        if (message.op === 'ready' && message.ok) {
          clearTimeout(startupTimer);
          this.readyInfo = message;
          this._resolveReady?.(message);
          return;
        }
        if (message.ok === false && this.state === 'INITIALIZING') {
          clearTimeout(startupTimer);
          this._rejectReady?.(new RuntimeAdapterError(message.error?.code || 'HOST_START_FAILED', message.error?.message || 'Host failed to start.'));
          return;
        }
        this.logEvent({ event: 'unsolicited_message', message });
        return;
      }
      const pending = this.pending;
      this.pending = null;
      clearTimeout(pending.timer);
      if (message.ok === false) {
        pending.reject(new RuntimeAdapterError(message.error?.code || 'ADAPTER_OPERATION_FAILED', message.error?.message || 'Host operation failed.', message.error || null, 400));
      } else {
        pending.resolve(message);
      }
    });
  }

  async initialize() {
    if (this.state !== 'NEW') throw new RuntimeAdapterError('INVALID_STATE', `initialize requires NEW state, current=${this.state}`, null, 409);
    if (!this.hostPath || !this.corePath) throw new RuntimeAdapterError('CONFIGURATION_ERROR', 'hostPath and corePath are required.');
    await fs.access(this.hostPath).catch(() => { throw new RuntimeAdapterError('HOST_NOT_FOUND', 'Compiled libretro host binary was not found.', { hostPath: this.hostPath }, 409); });
    await fs.access(this.corePath).catch(() => { throw new RuntimeAdapterError('CORE_NOT_FOUND', 'Compiled libretro core was not found.', { corePath: this.corePath }, 409); });
    this.state = 'INITIALIZING';
    await this._spawnHost();
    try {
      const ready = await this.readyPromise;
      this.state = 'INITIALIZED';
      this.logEvent({ event: 'initialized', ready });
      return {
        state: this.state,
        adapter: this.id,
        system_info: {
          library_name: ready.library_name,
          library_version: ready.library_version,
          valid_extensions: ready.valid_extensions,
          need_fullpath: Boolean(ready.need_fullpath),
          block_extract: Boolean(ready.block_extract),
        },
        input_supported: Boolean(ready.input_supported),
        video_callback: Boolean(ready.video_callback),
        audio_callback: Boolean(ready.audio_callback),
      };
    } catch (error) {
      this.state = 'FAILED';
      await this._terminateChild();
      throw error;
    }
  }

  async _send(line, timeoutMs = this.timeoutMs) {
    if (!this.child || this.child.exitCode !== null) {
      throw new RuntimeAdapterError('HOST_NOT_RUNNING', 'libretro host process is not running.', null, 409);
    }
    if (this.pending) {
      await this.pending.promise;
    }
    return new Promise((resolve, reject) => {
      const commandId = `cmd-${++this.sequence}`;
      this.logEvent({ event: 'command', command_id: commandId, line: line.replace(/\s+/g, ' ').slice(0, 300) });
      const timer = setTimeout(() => {
        if (this.pending && this.pending.commandId === commandId) {
          this.pending = null;
          reject(new RuntimeAdapterError('HOST_COMMAND_TIMEOUT', `Host command timed out after ${timeoutMs} ms.`, { command: line.split(' ')[0] }, 504));
        }
      }, timeoutMs);
      this.pending = {
        commandId,
        timer,
        resolve: (value) => {
          this.logEvent({ event: 'response', command_id: commandId, op: value.op, ok: value.ok });
          resolve(value);
        },
        reject: (error) => {
          this.logEvent({ event: 'response_error', command_id: commandId, code: error.code, message: error.message });
          reject(error);
        },
        promise: null,
      };
      this.pending.promise = new Promise((resolvePromise, rejectPromise) => {
        const originalResolve = this.pending.resolve;
        const originalReject = this.pending.reject;
        this.pending.resolve = (value) => { originalResolve(value); resolvePromise(value); };
        this.pending.reject = (error) => { originalReject(error); rejectPromise(error); };
      });
      this.pending.promise.catch(() => {});
      this.child.stdin.write(`${line}\n`);
    });
  }

  async configure(config = {}) {
    if (this.state !== 'INITIALIZED') throw new RuntimeAdapterError('INVALID_STATE', `configure requires INITIALIZED state, current=${this.state}`, null, 409);
    if (config.input_profile) this.inputProfile = createInputProfile(config.input_profile);
    this.state = 'CONFIGURED';
    this.logEvent({ event: 'configured', input_profile: this.inputProfile.name });
    return { configured: true, input_profile: this.inputProfile.name };
  }

  async loadGame(gameFile = this.gameFile) {
    if (!['INITIALIZED', 'CONFIGURED'].includes(this.state)) {
      throw new RuntimeAdapterError('INVALID_STATE', `loadGame requires INITIALIZED/CONFIGURED state, current=${this.state}`, null, 409);
    }
    if (typeof gameFile !== 'string' || !gameFile) throw new RuntimeAdapterError('INVALID_GAME_FILE', 'loadGame requires a game file path.', null, 400);
    this.gameFile = gameFile;
    const result = await this._send(`load-game ${gameFile}`, Math.max(this.timeoutMs, 20000));
    this.loadInfo = result;
    this.state = 'GAME_LOADED';
    this.logEvent({ event: 'game_loaded', rom_bytes: result.rom_bytes, serialize_size: result.serialize_size });
    return result;
  }

  async start() {
    if (!['GAME_LOADED', 'STOPPED'].includes(this.state)) {
      throw new RuntimeAdapterError('INVALID_STATE', `start requires GAME_LOADED/STOPPED state, current=${this.state}`, null, 409);
    }
    if (this.state === 'STOPPED') await this._send('resume');
    const result = await this._send('run 1');
    this.state = 'RUNNING';
    return { started: true, state: this.state, first_frame: result };
  }

  async pause() {
    if (this.state !== 'RUNNING') throw new RuntimeAdapterError('INVALID_STATE', `pause requires RUNNING state, current=${this.state}`, null, 409);
    const result = await this._send('pause');
    this.state = 'PAUSED';
    return result;
  }

  async resume() {
    if (this.state !== 'PAUSED') throw new RuntimeAdapterError('INVALID_STATE', `resume requires PAUSED state, current=${this.state}`, null, 409);
    const result = await this._send('resume');
    this.state = 'RUNNING';
    return result;
  }

  async stop() {
    if (!['RUNNING', 'PAUSED'].includes(this.state)) throw new RuntimeAdapterError('INVALID_STATE', `stop requires RUNNING/PAUSED state, current=${this.state}`, null, 409);
    const result = await this._send('stop');
    this.state = 'STOPPED';
    return result;
  }

  async reset() {
    if (!['GAME_LOADED', 'RUNNING', 'PAUSED', 'STOPPED'].includes(this.state)) {
      throw new RuntimeAdapterError('INVALID_STATE', `reset requires a loaded game, current=${this.state}`, null, 409);
    }
    const result = await this._send('reset');
    return result;
  }

  async step(frames = 1) {
    if (this.state !== 'RUNNING') throw new RuntimeAdapterError('INVALID_STATE', `step requires RUNNING state, current=${this.state}`, null, 409);
    if (!Number.isInteger(frames) || frames < 1 || frames > 600) throw new RuntimeAdapterError('INVALID_FRAMES', 'frames must be an integer from 1 to 600.', null, 400);
    const result = await this._send(`run ${frames}`, Math.max(this.timeoutMs, 60000));
    this.logEvent({ event: 'stepped', frames, duration_ms: result.duration_ms, measured_fps: result.measured_fps });
    return result;
  }

  async saveState(savePath) {
    if (!['GAME_LOADED', 'RUNNING', 'PAUSED', 'STOPPED'].includes(this.state)) {
      throw new RuntimeAdapterError('INVALID_STATE', `saveState requires a loaded game, current=${this.state}`, null, 409);
    }
    if (typeof savePath !== 'string' || !isInside(this.saveDir, savePath)) {
      throw new RuntimeAdapterError('INVALID_SAVE_PATH', 'Save path must be inside the runtime save directory.', null, 400);
    }
    const result = await this._send(`save-state ${savePath}`, Math.max(this.timeoutMs, 20000));
    this.logEvent({ event: 'save_state', bytes: result.bytes });
    return result;
  }

  async loadState(savePath) {
    if (!['GAME_LOADED', 'RUNNING', 'PAUSED', 'STOPPED'].includes(this.state)) {
      throw new RuntimeAdapterError('INVALID_STATE', `loadState requires a loaded game, current=${this.state}`, null, 409);
    }
    if (typeof savePath !== 'string' || !isInside(this.saveDir, savePath)) {
      throw new RuntimeAdapterError('INVALID_SAVE_PATH', 'State path must be inside the runtime save directory.', null, 400);
    }
    const result = await this._send(`load-state ${savePath}`, Math.max(this.timeoutMs, 20000));
    this.logEvent({ event: 'load_state', bytes: result.bytes });
    return result;
  }

  async getStatus() {
    if (this.state === 'NEW') return { adapter: this.id, state: this.state, process_running: false };
    if (this.state === 'SHUTDOWN' || this.state === 'FAILED') {
      return { adapter: this.id, state: this.state, process_running: false };
    }
    const result = await this._send('status');
    return { ...result, adapter: this.id, adapter_state: this.state, process_pid: this.child?.pid || null };
  }

  async getCapabilities() {
    if (this.state === 'NEW' || this.state === 'SHUTDOWN' || this.state === 'FAILED') {
      return {
        adapter: this.id,
        implementable: false,
        state: this.state,
        operations: [...this.operations],
        note: 'Initialize the adapter to query live libretro capabilities.',
      };
    }
    const result = await this._send('capabilities');
    return { ...result, adapter: this.id, adapter_state: this.state };
  }

  async setInput(port, device, index, id, value = 1) {
    if (this.state !== 'RUNNING' && this.state !== 'PAUSED') {
      throw new RuntimeAdapterError('INVALID_STATE', `setInput requires RUNNING/PAUSED state, current=${this.state}`, null, 409);
    }
    const values = [port, device, index, id, value].map((item) => Number(item));
    if (!values.every((item) => Number.isInteger(item) && item >= 0) || values[0] > 1 || values[2] > 7 || values[3] > 15 || values[4] > 32767) {
      throw new RuntimeAdapterError('INVALID_INPUT', 'Input coordinates are out of range.', null, 400);
    }
    return this._send(`input ${values.join(' ')}`);
  }

  async _terminateChild() {
    if (!this.child) return;
    if (this.child.exitCode === null) {
      try { this.child.kill('SIGKILL'); } catch { /* ignore */ }
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 1000);
        this.child.once('exit', () => { clearTimeout(timer); resolve(); });
      });
    }
    this.child = null;
  }

  async shutdown() {
    if (['NEW', 'SHUTDOWN'].includes(this.state)) {
      this.state = 'SHUTDOWN';
      return { state: 'shutdown', already_stopped: true };
    }
    if (this.state === 'FAILED') {
      await this._terminateChild();
      this.state = 'SHUTDOWN';
      return { state: 'shutdown', recovered_from_failed: true };
    }
    let result;
    try {
      result = await this._send('shutdown', Math.max(this.timeoutMs, 20000));
    } catch (error) {
      this.logEvent({ event: 'shutdown_send_error', message: error.message });
      await this._terminateChild();
      this.state = 'SHUTDOWN';
      throw error;
    }
    if (this.child) {
      await new Promise((resolve) => {
        if (this.child.exitCode !== null) { resolve(); return; }
        const timer = setTimeout(() => {
          try { this.child.kill('SIGKILL'); } catch { /* ignore */ }
          resolve();
        }, 5000);
        this.child.once('exit', () => { clearTimeout(timer); resolve(); });
      });
    }
    try { this.reader?.close(); } catch { /* ignore */ }
    this.child = null;
    this.state = 'SHUTDOWN';
    this.logEvent({ event: 'shutdown_complete', result });
    await this.logChain;
    return { ...result, state: 'shutdown' };
  }
}

function pathJoin(base, leaf) {
  return `${String(base).replace(/\/+$/, '')}/${leaf}`;
}
