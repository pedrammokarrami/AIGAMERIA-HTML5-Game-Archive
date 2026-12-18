import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EVIDENCE_PATH = path.join(ROOT, 'runtime/evidence/browser-platform-detection.json');

function contentType(filePath) {
  if (filePath.endsWith('.mjs') || filePath.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (filePath.endsWith('.json')) return 'application/json; charset=utf-8';
  return 'text/plain; charset=utf-8';
}

test('browser platform detection works in the real Chromium test environment and does not overclaim emulation', async ({ browser }) => {
  const evidence = {
    schema_version: '1.0.0',
    started_at: new Date().toISOString(),
    test_command: 'npx playwright test runtime/test/browser-platform.spec.mjs --config=runtime/test/playwright.runtime.config.mjs',
    result: 'FAIL',
    limitations: [
      'This test proves platform detection in headless Chromium on the CI Linux runner only.',
      'It does not prove browser console emulation, iOS JIT behavior, WebGPU availability or mobile performance.',
      'WebGL/WebGPU/SharedArrayBuffer capability fields are measured feature flags, not playability claims.',
    ],
  };
  let server = null;
  let context = null;
  try {
    server = http.createServer(async (request, response) => {
      try {
        const url = new URL(request.url || '/', 'http://127.0.0.1');
        if (url.pathname === '/' || url.pathname === '/index.html') {
          response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          response.end('<!doctype html><html><head><title>AIGAMERIA runtime detection</title></head><body><main>runtime platform detection test</main></body></html>');
          return;
        }
        if (url.pathname.startsWith('/runtime/')) {
          const normalized = path.posix.normalize(url.pathname);
          if (normalized.includes('..') || !normalized.startsWith('/runtime/')) {
            response.writeHead(400, { 'Content-Type': 'text/plain' });
            response.end('bad path');
            return;
          }
          const filePath = path.join(ROOT, normalized);
          const body = await fs.readFile(filePath);
          response.writeHead(200, { 'Content-Type': contentType(filePath), 'Cache-Control': 'no-store' });
          response.end(body);
          return;
        }
        response.writeHead(404, { 'Content-Type': 'text/plain' });
        response.end('not found');
      } catch {
        response.writeHead(404, { 'Content-Type': 'text/plain' });
        response.end('not found');
      }
    });
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const port = server.address().port;
    context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    const detected = await page.evaluate(async () => {
      const module = await import('/runtime/client/platform-detect.mjs');
      return module.detectDeviceEnvironment();
    });
    const userAgent = await page.evaluate(() => navigator.userAgent);
    const browserVersion = browser.version();

    expect(detected.schema_version).toBe('1.0.0');
    expect(detected.runtime_environment.browser).toBe(true);
    expect(detected.runtime_environment.kind).toBe('browser');
    expect(detected.runtime_environment.native_binary_execution).toBe(false);
    expect(detected.execution_capabilities.browser_console_emulation_verified).toBe(false);
    expect(detected.os.family).toBe('linux');
    expect(['chrome', 'chromium']).toContain(detected.browser.name);
    expect(typeof detected.runtime_environment.webgl).toBe('boolean');
    expect(typeof detected.runtime_environment.webgpu).toBe('boolean');
    expect(typeof detected.runtime_environment.shared_array_buffer).toBe('boolean');

    Object.assign(evidence, {
      result: 'PASS',
      browser_version: browserVersion,
      user_agent: userAgent,
      detected,
      assertions: {
        os_linux: detected.os.family === 'linux',
        browser_detected: ['chrome', 'chromium'].includes(detected.browser.name),
        wasm_detected: detected.runtime_environment.wasm,
        native_binary_execution_not_claimed: detected.runtime_environment.native_binary_execution === false,
        browser_console_emulation_not_claimed: detected.execution_capabilities.browser_console_emulation_verified === false,
        architecture_detected: detected.architecture.family,
        webgl_detected: detected.runtime_environment.webgl,
        webgpu_detected: detected.runtime_environment.webgpu,
        shared_array_buffer_detected: detected.runtime_environment.shared_array_buffer,
      },
    });
  } catch (error) {
    evidence.result = 'FAIL';
    evidence.error = { name: error.name, message: error.message, stack: String(error.stack || '').split('\n').slice(0, 6).join('\n') };
    throw error;
  } finally {
    if (context) await context.close().catch(() => {});
    if (server) await new Promise((resolve) => server.close(resolve));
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
