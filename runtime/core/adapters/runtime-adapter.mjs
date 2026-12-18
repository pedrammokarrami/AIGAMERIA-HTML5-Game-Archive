export class RuntimeAdapterError extends Error {
  constructor(code, message, details = null, statusCode = 500) {
    super(message);
    this.name = 'RuntimeAdapterError';
    this.code = code;
    this.details = details;
    this.statusCode = statusCode;
  }
}

export const COMMON_ADAPTER_OPERATIONS = Object.freeze([
  'initialize', 'configure', 'loadGame', 'start', 'pause', 'resume', 'stop', 'reset',
  'saveState', 'loadState', 'getStatus', 'getCapabilities', 'shutdown',
]);

export class RuntimeAdapter {
  constructor({ runtime, hostPath, gameFile = null, logPath = null } = {}) {
    if (new.target === RuntimeAdapter) throw new Error('RuntimeAdapter is abstract.');
    this.runtime = runtime;
    this.hostPath = hostPath;
    this.gameFile = gameFile;
    this.logPath = logPath;
    this.state = 'NEW';
    this.operations = new Set();
  }

  async initialize() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'initialize is not implemented for this adapter.'); }
  async configure() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'configure is not implemented for this adapter.'); }
  async loadGame() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'loadGame is not implemented for this adapter.'); }
  async start() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'start is not implemented for this adapter.'); }
  async pause() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'pause is not implemented for this adapter.'); }
  async resume() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'resume is not implemented for this adapter.'); }
  async stop() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'stop is not implemented for this adapter.'); }
  async reset() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'reset is not implemented for this adapter.'); }
  async saveState() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'saveState is not implemented for this adapter.'); }
  async loadState() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'loadState is not implemented for this adapter.'); }
  async getStatus() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'getStatus is not implemented for this adapter.'); }
  async getCapabilities() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'getCapabilities is not implemented for this adapter.'); }
  async shutdown() { throw new RuntimeAdapterError('NOT_IMPLEMENTED', 'shutdown is not implemented for this adapter.'); }
}

export function describeAdapter(adapter) {
  return {
    id: adapter.id,
    kind: adapter.kind,
    runtime_id: adapter.runtime?.runtime_id || null,
    state: adapter.state,
    operations: [...adapter.operations],
    platform: adapter.platform || 'linux-x64',
  };
}
