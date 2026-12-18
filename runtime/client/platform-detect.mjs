import { detectBrowserEnvironment } from '../core/platform-detector.mjs';

function safeWebGLProbe() {
  try {
    if (typeof document === 'undefined') return { webgl: false, webgl2: false };
    const canvas = document.createElement('canvas');
    const webgl = Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    const webgl2 = Boolean(canvas.getContext('webgl2'));
    return { webgl, webgl2 };
  } catch {
    return { webgl: false, webgl2: false };
  }
}

export function detectDeviceEnvironment(overrides = {}) {
  const nav = overrides.navigator || globalThis.navigator || {};
  const gl = overrides.features?.webgl !== undefined
    ? { webgl: Boolean(overrides.features.webgl), webgl2: Boolean(overrides.features.webgl2) }
    : safeWebGLProbe();
  const features = {
    wasm: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
    shared_array_buffer: typeof SharedArrayBuffer === 'function',
    cross_origin_isolated: Boolean(globalThis.crossOriginIsolated),
    webgl: gl.webgl,
    webgl2: gl.webgl2,
    webgpu: Boolean(nav.gpu),
    gamepad: typeof nav.getGamepads === 'function',
    touch: Number(nav.maxTouchPoints || 0) > 0 || 'ontouchstart' in globalThis,
    web_audio: typeof globalThis.AudioContext === 'function' || typeof globalThis.webkitAudioContext === 'function',
    pwa: typeof globalThis.matchMedia === 'function'
      ? globalThis.matchMedia('(display-mode: standalone)').matches
      : false,
    ...(overrides.features || {}),
  };
  return detectBrowserEnvironment({
    navigator: nav,
    user_agent: overrides.user_agent || nav.userAgent || '',
    platform: overrides.platform || nav.platform || '',
    architecture: overrides.architecture || nav.userAgentData?.architecture || null,
    cross_origin_isolated: Boolean(globalThis.crossOriginIsolated),
    display_mode: features.pwa ? 'standalone' : undefined,
    features,
  });
}
