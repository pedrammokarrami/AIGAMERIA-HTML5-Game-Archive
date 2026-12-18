import test from 'node:test';
import assert from 'node:assert/strict';
import { detectBrowserEnvironment, detectNodeEnvironment, normalizeEnvironmentForResolver } from '../core/platform-detector.mjs';
import { systemMatches } from '../core/compatibility-resolver.mjs';

test('browser platform detection identifies Windows Chrome without inventing native execution', () => {
  const result = detectBrowserEnvironment({
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    platform: 'Win32',
    features: { webgl: true, webgl2: true, cross_origin_isolated: false, shared_array_buffer: true, gamepad: true },
  });
  assert.equal(result.os.family, 'windows');
  assert.equal(result.browser.name, 'chrome');
  assert.equal(result.runtime_environment.browser, true);
  assert.equal(result.runtime_environment.native_binary_execution, false);
  assert.equal(result.runtime_environment.wasm, true);
  assert.equal(result.runtime_environment.shared_array_buffer, true);
  assert.ok(result.limitations.some((line) => /cross-origin-isolated/i.test(line)));
});

test('browser platform detection identifies Linux, macOS, Android and iOS with honest limitations', () => {
  const linux = detectBrowserEnvironment({
    user_agent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    platform: 'Linux x86_64',
    features: { webgl: true },
  });
  assert.equal(linux.os.family, 'linux');
  assert.equal(linux.architecture.family, 'x86_64');

  const mac = detectBrowserEnvironment({
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
    platform: 'MacIntel',
  });
  assert.equal(mac.os.family, 'macos');
  assert.equal(mac.browser.name, 'safari');
  assert.equal(mac.architecture.family, 'unknown');
  assert.ok(mac.limitations.some((line) => /architecture/i.test(line)));

  const android = detectBrowserEnvironment({
    user_agent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    platform: 'Linux armv8l',
    features: { webgl: true, touch: true },
  });
  assert.equal(android.os.family, 'android');
  assert.equal(android.architecture.family, 'arm64');

  const ios = detectBrowserEnvironment({
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    platform: 'iPhone',
    features: { webgl: true },
  });
  assert.equal(ios.os.family, 'ios');
  assert.equal(ios.browser.name, 'safari');
  assert.equal(ios.execution_capabilities.jit.status, 'RESTRICTED_AND_UNVERIFIED');
  assert.ok(ios.limitations.some((line) => /JIT/i.test(line)));
});

test('unknown and iOS browser environments do not overclaim architecture or JIT', () => {
  const unknown = detectBrowserEnvironment({ user_agent: 'SomeNewBrowser/1.0', platform: 'UnknownOS' });
  assert.equal(unknown.os.family, 'unknown');
  assert.equal(unknown.architecture.family, 'unknown');
  assert.equal(unknown.execution_capabilities.browser_console_emulation_verified, false);
});

test('node environment detection reports the server platform, not the user device', () => {
  const result = detectNodeEnvironment();
  assert.equal(result.detection_source, 'node-runtime');
  assert.equal(result.runtime_environment.node, true);
  assert.equal(result.runtime_environment.browser, false);
  assert.ok(['windows', 'linux', 'macos', 'unknown'].includes(result.os.family));
  assert.ok(['x86_64', 'x86', 'arm64', 'arm32', 'unknown'].includes(result.architecture.family));
  assert.ok(result.limitations.some((line) => /server runtime environment/i.test(line)));
});

test('environment normalization and system aliases are strict', () => {
  const normalized = normalizeEnvironmentForResolver(detectNodeEnvironment());
  assert.equal(normalized.os, process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'macos' : 'linux');
  assert.ok(['x86_64', 'x86', 'arm64', 'arm32', 'unknown'].includes(normalized.arch));
  assert.equal(normalizeEnvironmentForResolver({}), null);
  assert.equal(systemMatches('NES', ['NES', 'Famicom']), true);
  assert.equal(systemMatches('Famicom', ['NES', 'Famicom']), true);
  assert.equal(systemMatches('PlayStation', ['PlayStation 1']), true);
  assert.equal(systemMatches('Game Boy', ['Game Boy Advance']), false);
  assert.equal(systemMatches('Nintendo Switch', ['GameCube', 'Wii']), false);
});
