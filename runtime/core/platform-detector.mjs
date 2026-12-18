const OS_NAMES = ['windows', 'linux', 'macos', 'android', 'ios', 'chromeos', 'unknown'];

function normalizeArchitecture(raw) {
  const value = String(raw || '').toLowerCase();
  if (!value) return { family: 'unknown', source: 'not_exposed' };
  if (/aarch64|arm64|armv8|armv9/.test(value)) return { family: 'arm64', source: 'reported' };
  if (/armv7|armv6|arm(?:32)?\b/.test(value)) return { family: 'arm32', source: 'reported' };
  if (/x86_64|amd64|x64|win64|wow64/.test(value)) return { family: 'x86_64', source: 'reported' };
  if (/i386|i686|x86\b|win32|ia32/.test(value)) return { family: 'x86', source: 'reported' };
  return { family: 'unknown', source: 'unrecognized' };
}

function browserFromUserAgent(ua, input = {}) {
  if (input.browser_name) return { name: String(input.browser_name).toLowerCase(), source: 'explicit' };
  if (/Edg\//.test(ua)) return { name: 'edge', source: 'user_agent' };
  if (/OPR\//.test(ua)) return { name: 'opera', source: 'user_agent' };
  if (/SamsungBrowser\//.test(ua)) return { name: 'samsung_internet', source: 'user_agent' };
  if (/CriOS\//.test(ua)) return { name: 'chrome_ios', source: 'user_agent' };
  if (/FxiOS\//.test(ua)) return { name: 'firefox_ios', source: 'user_agent' };
  if (/Chrome\//.test(ua)) return { name: 'chrome', source: 'user_agent' };
  if (/Firefox\//.test(ua)) return { name: 'firefox', source: 'user_agent' };
  if (/Version\/[\d.]+.*Safari\//.test(ua)) return { name: 'safari', source: 'user_agent' };
  return { name: 'unknown', source: 'user_agent' };
}

export function detectBrowserEnvironment(input = {}) {
  const navigatorLike = input.navigator || {};
  const ua = String(input.user_agent || navigatorLike.userAgent || '');
  const platform = String(input.platform || navigatorLike.platform || '');
  const features = input.features || {};
  const combined = `${ua} ${platform}`;
  let osFamily = 'unknown';
  let osSource = 'unknown';
  if (/iPhone|iPad|iPod/i.test(combined)) { osFamily = 'ios'; osSource = 'user_agent'; }
  else if (/Android/i.test(combined)) { osFamily = 'android'; osSource = 'user_agent'; }
  else if (/CrOS/i.test(combined)) { osFamily = 'chromeos'; osSource = 'user_agent'; }
  else if (/Windows NT/i.test(combined)) { osFamily = 'windows'; osSource = 'user_agent'; }
  else if (/Mac OS X|Macintosh/i.test(combined)) { osFamily = 'macos'; osSource = 'user_agent'; }
  else if (/Linux|X11/i.test(combined)) { osFamily = 'linux'; osSource = 'user_agent'; }
  else if (features.is_node) { osFamily = 'unknown'; osSource = 'node_has_no_browser_os_identity'; }

  if (!OS_NAMES.includes(osFamily)) osFamily = 'unknown';
  const browser = browserFromUserAgent(ua, input);
  const userAgentData = navigatorLike.userAgentData || null;
  const architectureHint = input.architecture || userAgentData?.architecture || null;
  let architecture = normalizeArchitecture(architectureHint || platform);
  if (architecture.family === 'unknown' && /Macintosh/i.test(platform)) {
    architecture = { family: 'unknown', source: 'apple_silicon_vs_intel_not_reliably_exposed_by_ua' };
  }

  const wasm = Boolean(features.wasm ?? (typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function'));
  const crossOriginIsolated = Boolean(features.cross_origin_isolated ?? input.cross_origin_isolated);
  const sharedArrayBuffer = Boolean(features.shared_array_buffer ?? (typeof SharedArrayBuffer === 'function'));
  const webgl = Boolean(features.webgl);
  const webgl2 = Boolean(features.webgl2);
  const webgpu = Boolean(features.webgpu ?? ('gpu' in navigatorLike));
  const gamepad = Boolean(features.gamepad ?? (typeof navigatorLike.getGamepads === 'function'));
  const touch = Boolean(features.touch ?? (Number(navigatorLike.maxTouchPoints || 0) > 0 || 'ontouchstart' in globalThis));
  const webAudio = Boolean(features.web_audio ?? (typeof globalThis.AudioContext === 'function' || typeof globalThis.webkitAudioContext === 'function'));
  const pwa = Boolean(features.pwa ?? input.display_mode === 'standalone');

  const mobileOs = osFamily === 'ios' || osFamily === 'android';
  const jit = osFamily === 'ios'
    ? {
        status: 'RESTRICTED_AND_UNVERIFIED',
        note: 'iOS browser JIT availability depends on browser/OS policy and must be tested per target; no unrestricted JIT is assumed.',
      }
    : {
        status: 'BROWSER_ENGINE_DEPENDENT_UNVERIFIED',
        note: 'Browser Wasm/JIT behavior is not equivalent to native process execution and is not assumed for console emulation.',
      };

  const limitations = [];
  if (architecture.family === 'unknown') limitations.push('CPU architecture is not reliably exposed by the browser user agent; do not infer Apple Silicon or mobile ABI from it.');
  if (!crossOriginIsolated) limitations.push('SharedArrayBuffer requires a cross-origin-isolated context; COOP/COEP must be verified by the serving site.');
  if (osFamily === 'ios') limitations.push('iOS App Store/browser restrictions apply; JIT and native execution are not assumed.');
  if (osFamily === 'android') limitations.push('Android browser performance and storage access vary by device/OEM; not runtime-verified here.');
  if (!webgpu) limitations.push('WebGPU is not reported as available; do not claim WebGPU execution.');
  if (!webgl) limitations.push('WebGL was not reported as available; browser GPU paths are unverified.');

  return {
    schema_version: '1.0.0',
    detection_source: 'browser-or-injected-synthetic-environment',
    os: { family: osFamily, source: osSource },
    architecture: { family: architecture.family, source: architecture.source },
    browser: { name: browser.name, source: browser.source },
    runtime_environment: {
      kind: 'browser',
      browser: true,
      node: Boolean(features.is_node),
      wasm,
      shared_array_buffer: sharedArrayBuffer,
      cross_origin_isolated: crossOriginIsolated,
      webgl,
      webgl2,
      webgpu,
      gamepad,
      touch,
      web_audio: webAudio,
      pwa,
      native_binary_execution: false,
    },
    execution_capabilities: {
      native_process: false,
      native_wasm: wasm,
      shared_memory: sharedArrayBuffer && crossOriginIsolated,
      browser_console_emulation_verified: false,
      jit,
    },
    limitations,
    evidence: {
      user_agent_present: ua.length > 0,
      platform_present: platform.length > 0,
      user_agent_data_present: Boolean(userAgentData),
      feature_flags_supplied: Object.keys(features).length,
    },
  };
}

export function detectNodeEnvironment(input = {}) {
  const platform = String(input.platform || process.platform || 'unknown');
  const arch = String(input.arch || process.arch || 'unknown');
  let osFamily = 'unknown';
  if (platform === 'win32') osFamily = 'windows';
  else if (platform === 'linux') osFamily = 'linux';
  else if (platform === 'darwin') osFamily = 'macos';
  else if (platform === 'android') osFamily = 'android';
  else if (platform === 'ios') osFamily = 'ios';
  const normalized = normalizeArchitecture(arch);
  return {
    schema_version: '1.0.0',
    detection_source: 'node-runtime',
    os: { family: osFamily, source: 'process.platform', raw_platform: platform },
    architecture: { family: normalized.family, source: 'process.arch', raw_arch: arch },
    browser: { name: 'unknown', source: 'not_a_browser_runtime' },
    runtime_environment: {
      kind: 'node',
      browser: false,
      node: true,
      node_version: process.version,
      wasm: Boolean(typeof WebAssembly === 'object'),
      native_binary_execution: true,
      native_binary_execution_verified: false,
    },
    execution_capabilities: {
      native_process: true,
      native_binary_execution_tested: false,
      browser_wasm_execution_tested: false,
    },
    limitations: [
      'This is the server runtime environment, not the end user device. Browser endpoints must supply client_environment from the client detector.',
      'Process execution capability is reported by the host runtime; adapter/platform verification is tracked separately in the runtime catalog.',
    ],
    evidence: {
      platform_present: platform !== 'unknown',
      arch_present: arch !== 'unknown',
      node_version_present: true,
    },
  };
}

export function detectEnvironmentForNode(input = {}) {
  return detectNodeEnvironment(input);
}

export function normalizeEnvironmentForResolver(environment) {
  if (!environment || typeof environment !== 'object') return null;
  const osFamily = String(environment.os?.family || environment.os || '').toLowerCase();
  const archFamily = String(environment.architecture?.family || environment.arch || environment.architecture || '').toLowerCase();
  if (!osFamily || !archFamily) return null;
  const browser = Boolean(environment.runtime_environment?.browser ?? environment.browser ?? environment.kind === 'browser');
  return {
    os: osFamily,
    arch: archFamily,
    browser,
    wasm: Boolean(environment.runtime_environment?.wasm),
    shared_array_buffer: Boolean(environment.runtime_environment?.shared_array_buffer),
    webgl: Boolean(environment.runtime_environment?.webgl),
    webgpu: Boolean(environment.runtime_environment?.webgpu),
    touch: Boolean(environment.runtime_environment?.touch),
    gamepad: Boolean(environment.runtime_environment?.gamepad),
    source: environment.detection_source || 'explicit_request',
  };
}
