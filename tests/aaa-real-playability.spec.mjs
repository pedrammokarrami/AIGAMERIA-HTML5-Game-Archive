import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { PNG } from 'pngjs';

const ROOT = process.cwd();
const runtimeCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog', 'aaa-runtime.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog', 'aaa-discovery.json'), 'utf8'));
const manifestById = new Map((manifest.games || []).map((entry) => [entry.id, entry]));
const evidenceDirectoryRel = 'validation/reports/aaa-evidence';
const evidenceDirectory = path.join(ROOT, evidenceDirectoryRel);
const runtimeEntries = (runtimeCatalog.runtimes || []).filter(
  (entry) => entry && entry.verify && entry.verify.adapter && entry.runtime_url
);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

let server = null;
let baseUrl = '';

test.beforeAll(async () => {
  server = http.createServer(async (request, response) => {
    try {
      const parsed = new URL(request.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(parsed.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const filePath = path.resolve(ROOT, `.${pathname}`);
      if (filePath !== ROOT && !filePath.startsWith(`${ROOT}${path.sep}`)) {
        response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
        response.end('Forbidden');
        return;
      }
      const stat = await fs.promises.stat(filePath).catch(() => null);
      if (!stat || !stat.isFile()) {
        response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        response.end('Not found');
        return;
      }
      response.writeHead(200, {
        'content-type': MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store'
      });
      fs.createReadStream(filePath).pipe(response);
    } catch (error) {
      response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Static server error');
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.afterAll(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

const KEY_ALIASES = {
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  ControlLeft: 'Control',
  ControlRight: 'Control',
  AltLeft: 'Alt',
  AltRight: 'Alt'
};

function normalizeKey(key) {
  if (KEY_ALIASES[key]) return KEY_ALIASES[key];
  if (typeof key === 'string' && /^Key[A-Z]$/.test(key)) return key.slice(3).toLowerCase();
  if (typeof key === 'string' && /^Digit[0-9]$/.test(key)) return key.slice(5);
  return key;
}

function analyzePng(buffer) {
  const png = PNG.sync.read(buffer);
  const samples = new Map();
  const pixelCount = png.width * png.height;
  const step = Math.max(1, Math.floor(Math.sqrt(pixelCount / 20_000)));
  let total = 0;
  for (let y = 0; y < png.height; y += step) {
    for (let x = 0; x < png.width; x += step) {
      const offset = (png.width * y + x) << 2;
      const key = `${png.data[offset]},${png.data[offset + 1]},${png.data[offset + 2]}`;
      samples.set(key, (samples.get(key) || 0) + 1);
      total += 1;
    }
  }
  let dominant = 0;
  for (const value of samples.values()) dominant = Math.max(dominant, value);
  const dominantFraction = total ? dominant / total : 1;
  return {
    width: png.width,
    height: png.height,
    sampled_pixels: total,
    unique_colors: samples.size,
    dominant_fraction: Math.round(dominantFraction * 10_000) / 10_000,
    non_dominant_fraction: Math.round((1 - dominantFraction) * 10_000) / 10_000
  };
}

function isNonBlank(pixelStats) {
  return Boolean(
    pixelStats &&
      ((pixelStats.unique_colors >= 3 && pixelStats.non_dominant_fraction >= 0.0005) ||
        pixelStats.unique_colors >= 15 ||
        pixelStats.non_dominant_fraction >= 0.02)
  );
}

function isGameplayFrame(pixelStats, minUniqueColors) {
  if (!pixelStats) return false;
  const minimum = Math.max(3, Number(minUniqueColors) || 15);
  return pixelStats.unique_colors >= minimum && isNonBlank(pixelStats);
}

function isVisibleNow(locator) {
  return locator.isVisible().catch(() => false);
}

function waitVisible(locator, timeout) {
  return locator
    .waitFor({ state: 'visible', timeout })
    .then(() => true)
    .catch(() => false);
}

async function shotStats(locator) {
  let buffer = null;
  try {
    buffer = await locator.screenshot({ timeout: 20_000 });
  } catch (error) {
    buffer = null;
  }
  let stats = null;
  if (buffer) {
    try {
      stats = analyzePng(buffer);
    } catch (error) {
      stats = null;
    }
  }
  return { buffer, stats };
}

async function waitForCanvas(page, selector, timeoutMs) {
  const locator = page.locator(selector).first();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (page.isClosed()) return null;
    try {
      if (await locator.isVisible()) {
        const box = await locator.boundingBox();
        if (box && box.width >= 64 && box.height >= 64) return { locator, box };
      }
    } catch (error) {
      // The page can still be replacing the canvas while the engine boots.
    }
    await page.waitForTimeout(500);
  }
  return null;
}

function attachDiagnostics(page) {
  const state = { pageErrors: [], consoleErrors: [], failedRequests: [] };
  page.on('pageerror', (error) => {
    state.pageErrors.push(String(error.message || error).slice(0, 700));
  });
  page.on('console', (message) => {
    if (message.type() === 'error') state.consoleErrors.push(message.text().slice(0, 500));
  });
  page.on('requestfailed', (request) => {
    state.failedRequests.push({
      url: request.url().slice(0, 500),
      error: request.failure()?.errorText || 'request failed'
    });
  });
  return state;
}

async function readLog(page, verify) {
  if (!verify.log_selector) return '';
  try {
    const text = await page.locator(verify.log_selector).first().innerText({ timeout: 3000 });
    return String(text || '');
  } catch (error) {
    return '';
  }
}

async function readStatusText(page, verify) {
  const parts = [];
  if (verify.status_selector) {
    try {
      const text = await page.locator(verify.status_selector).first().innerText({ timeout: 2500 });
      if (text) parts.push(String(text));
    } catch (error) {
      // Optional status text.
    }
  }
  const log = await readLog(page, verify);
  if (log) parts.push(log);
  if (parts.length === 0) {
    try {
      const body = await page.locator('body').innerText({ timeout: 2500 });
      if (body) parts.push(String(body).slice(0, 1000));
    } catch (error) {
      // Optional fallback.
    }
  }
  return parts.join('\n');
}

async function measureFps(page, durationMs = 3000) {
  try {
    const result = await Promise.race([
      page.evaluate(
        (duration) =>
          new Promise((resolve) => {
            const times = [];
            let last = performance.now();
            const start = last;
            let finished = false;
            function finish() {
              if (finished) return;
              finished = true;
              resolve(times);
            }
            function tick(now) {
              if (finished) return;
              times.push(now - last);
              last = now;
              if (now - start >= duration) {
                finish();
                return;
              }
              requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            setTimeout(finish, duration + 2000);
          }),
        durationMs
      ),
      new Promise((resolve) => setTimeout(() => resolve(null), durationMs + 9000))
    ]);
    if (!Array.isArray(result) || result.length === 0) {
      return { measured: false, frames: 0, fps: null, note: 'requestAnimationFrame returned no frames' };
    }
    const sorted = result.slice().sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const total = result.reduce((sum, value) => sum + value, 0);
    return {
      measured: true,
      frames: result.length,
      measured_ms: Math.round(total),
      median_frame_ms: Math.round(median * 100) / 100,
      fps: median > 0 ? Math.round((1000 / median) * 10) / 10 : null
    };
  } catch (error) {
    return { measured: false, frames: 0, fps: null, note: String(error.message || error).slice(0, 200) };
  }
}

async function readStorage(page) {
  try {
    return await page.evaluate(async () => {
      const result = {
        localStorage: false,
        sessionStorage: false,
        indexedDB: false,
        cacheStorage: false,
        opfs: false,
        sharedArrayBuffer: typeof SharedArrayBuffer !== 'undefined',
        localStorageKeys: 0,
        storage_estimate: null,
        persistent_storage: false
      };
      try {
        localStorage.setItem('__aigameria_probe__', '1');
        result.localStorage = localStorage.getItem('__aigameria_probe__') === '1';
        localStorage.removeItem('__aigameria_probe__');
        result.localStorageKeys = localStorage.length;
      } catch (error) {
        result.localStorage = false;
      }
      try {
        sessionStorage.setItem('__aigameria_probe__', '1');
        result.sessionStorage = sessionStorage.getItem('__aigameria_probe__') === '1';
        sessionStorage.removeItem('__aigameria_probe__');
      } catch (error) {
        result.sessionStorage = false;
      }
      result.indexedDB = Boolean(window.indexedDB);
      result.cacheStorage = Boolean(window.caches);
      result.opfs = Boolean(navigator.storage && navigator.storage.getDirectory);
      try {
        result.storage_estimate = await navigator.storage.estimate();
      } catch (error) {
        result.storage_estimate = null;
      }
      try {
        result.persistent_storage = Boolean(
          navigator.storage && navigator.storage.persisted && (await navigator.storage.persisted())
        );
      } catch (error) {
        result.persistent_storage = false;
      }
      return result;
    });
  } catch (error) {
    return null;
  }
}

async function touchGesture(page, points, stepMs = 90) {
  let client = null;
  try {
    client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: points[0].x, y: points[0].y }]
    });
    for (let index = 1; index < points.length; index += 1) {
      await page.waitForTimeout(stepMs);
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: points[index].x, y: points[index].y }]
      });
    }
    await page.waitForTimeout(stepMs);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return true;
  } catch (error) {
    return false;
  } finally {
    if (client) await client.detach().catch(() => {});
  }
}

async function touchHoldTap(page, x, y, holdMs = 160) {
  let client = null;
  try {
    client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await page.waitForTimeout(holdMs);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return true;
  } catch (error) {
    return false;
  } finally {
    if (client) await client.detach().catch(() => {});
  }
}

async function navigateGame(page, url, timeout, fallbackStatus) {
  const current = page.url();
  const normalize = (value) => String(value || '').replace(/\/+$/, '');
  if (current && normalize(current) === normalize(url)) {
    await page.waitForLoadState('domcontentloaded', { timeout }).catch(() => {});
    return { status: fallbackStatus ?? null, reused: true };
  }
  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
    return { status: response?.status() ?? fallbackStatus ?? null, reused: false };
  } catch (error) {
    throw new Error(`Navigation failed for ${url}: ${String(error.message || error).split('\n')[0]}`);
  }
}

async function tapOrClick(page, locator, device) {
  if (device === 'mobile') {
    try {
      await locator.tap({ timeout: 10_000 });
      return 'tap';
    } catch (error) {
      // Fall back to a pointer click below.
    }
  }
  try {
    await locator.click({ timeout: 10_000 });
    return 'click';
  } catch (error) {
    // Fall back to a raw pointer click on the bounding box.
  }
  const box = await locator.boundingBox().catch(() => null);
  if (!box) return null;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (device === 'mobile') {
    await page.touchscreen.tap(x, y).catch(() => {});
    return 'touchscreen_tap';
  }
  await page.mouse.click(x, y).catch(() => {});
  return 'mouse_click';
}

async function createDeviceContext(browser, device) {
  const common = { locale: 'en-US', ignoreHTTPSErrors: true };
  if (device === 'desktop') {
    return browser.newContext({
      ...common,
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      isMobile: false,
      hasTouch: false
    });
  }
  return browser.newContext({
    ...common,
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
  });
}

function baseResult(entry, verify, device) {
  return {
    device,
    passed: false,
    failure_reason: null,
    duration_ms: 0,
    http_status: null,
    url: verify.start_url || verify.url,
    runtime_url: entry.runtime_url,
    final_url: null,
    viewport: null,
    landscape_viewport: null,
    canvas_selector: verify.canvas || 'canvas',
    canvas_visible: false,
    canvas_visible_after: false,
    canvas_box: null,
    non_blank: false,
    pixel_stats_before: null,
    pixel_stats_after: null,
    screenshot_changed: false,
    input_performed: false,
    input_method: device === 'mobile' ? 'touch' : 'keyboard_mouse',
    input_clicks: 0,
    keys_pressed: [],
    engine_log_excerpt: '',
    page_errors: [],
    console_errors: [],
    console_error_count: 0,
    failed_requests: [],
    failed_request_count: 0,
    fps: null,
    storage: null,
    stage: null,
    save: null,
    notes: []
  };
}

async function launchShell(browser, device, entry) {
  const context = await createDeviceContext(browser, device);
  const shell = await context.newPage();
  const shellErrors = [];
  shell.on('pageerror', (error) => shellErrors.push(String(error.message || error).slice(0, 500)));
  const shellUrl = `${baseUrl}/runtime/player.html?game=${encodeURIComponent(entry.id)}`;
  const response = await shell.goto(shellUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await shell.locator('#launch-button').waitFor({ state: 'visible', timeout: 25_000 });
  const shellState = await shell.evaluate(() => ({
    title: document.querySelector('#game-title')?.textContent?.trim() || '',
    effective_status: document.querySelector('#effective-status')?.textContent?.trim() || '',
    runtime_url: document.querySelector('#launcher-card')?.getAttribute('data-runtime-url') || '',
    launch_enabled: !document.querySelector('#launch-button')?.disabled
  }));
  const popupPromise = context.waitForEvent('page', { timeout: 90_000 });
  let popupStatus = null;
  popupPromise
    .then((page) => {
      page.on('response', (response) => {
        try {
          if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) {
            popupStatus = response.status();
          }
        } catch (error) {
          // Optional status capture.
        }
      });
    })
    .catch(() => {});
  if (device === 'mobile') {
    await shell.locator('#launch-button').tap({ timeout: 15_000 }).catch(() => shell.locator('#launch-button').click({ timeout: 15_000 }));
  } else {
    await shell.locator('#launch-button').click({ timeout: 15_000 });
  }
  let gamePage = null;
  try {
    gamePage = await popupPromise;
  } catch (error) {
    gamePage = null;
  }
  if (!gamePage) {
    const fallback = shell.locator('#launch-fallback-link');
    if (await isVisibleNow(fallback)) {
      const retry = context.waitForEvent('page', { timeout: 90_000 });
      if (device === 'mobile') {
        await fallback.tap({ timeout: 15_000 }).catch(() => fallback.click({ timeout: 15_000 }));
      } else {
        await fallback.click({ timeout: 15_000 });
      }
      try {
        gamePage = await retry;
      } catch (error) {
        gamePage = null;
      }
    }
  }
  return {
    context,
    shell,
    shellUrl,
    shellResponseStatus: response?.status() ?? null,
    popupStatus,
    shellState,
    shellErrors,
    gamePage
  };
}

async function dismissFullscreenGuide(page, device, verify) {
  const selector = verify.fullscreen_guide_selector || '#fsguide';
  const guide = page.locator(selector).first();
  if (!(await isVisibleNow(guide))) return false;
  const pattern = new RegExp(verify.fullscreen_guide_dismiss_text || 'keep playing here', 'i');
  const button = guide.locator('button, a, [role="button"]').filter({ hasText: pattern }).first();
  if (await isVisibleNow(button)) {
    await tapOrClick(page, button, device);
    return true;
  }
  const text = guide.getByText(pattern).first();
  if (await isVisibleNow(text)) {
    await tapOrClick(page, text, device);
    return true;
  }
  const box = await guide.boundingBox().catch(() => null);
  if (box) {
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (device === 'mobile') await page.touchscreen.tap(x, y).catch(() => {});
    else await page.mouse.click(x, y).catch(() => {});
    return true;
  }
  return false;
}

async function handleCapabilityDialog(page, device, verify, result) {
  const dialog = page.locator(verify.capability_dialog || '#capability-dialog').first();
  const continueButton = page.locator(verify.capability_continue_button || '#capability-continue').first();
  const softwareButton = page.locator(verify.capability_software_button || '#capability-software').first();
  const dialogVisible = await isVisibleNow(dialog);
  const continueVisible = await isVisibleNow(continueButton);
  if (!dialogVisible && !continueVisible) return false;
  let action = null;
  let pointer = null;
  if (await isVisibleNow(softwareButton)) {
    pointer = await tapOrClick(page, softwareButton, device);
    action = 'software_renderer';
  } else if (continueVisible) {
    pointer = await tapOrClick(page, continueButton, device);
    action = 'continue_anyway';
  } else {
    const close = dialog.getByRole('button', { name: /close/i }).first();
    if (await isVisibleNow(close)) {
      pointer = await tapOrClick(page, close, device);
      action = 'close';
    }
  }
  if (!action) return false;
  result.capability_dialog = { shown: true, action, pointer };
  await page.waitForTimeout(700);
  return true;
}

async function dismissTouchHint(page, device, verify, result) {
  if (device !== 'mobile') return false;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let dismiss = page.locator('button:not(.notice-dismiss)').filter({ hasText: /^Dismiss$/ }).first();
    if (!(await isVisibleNow(dismiss))) {
      dismiss = page.getByRole('button', { name: verify.touch_hint_dismiss_text || 'Dismiss', exact: true }).first();
    }
    if (!(await isVisibleNow(dismiss))) return result.touch_hint_dismissed === true;
    const pointer = await tapOrClick(page, dismiss, device);
    result.touch_hint_dismissed = Boolean(pointer);
    await page.waitForTimeout(350);
  }
  return result.touch_hint_dismissed === true;
}

async function runMaxPayne({ page, device, entry, verify, testInfo, shell }) {
  const startedAt = Date.now();
  const diag = attachDiagnostics(page);
  const result = baseResult(entry, verify, device);
  let beforeBuffer = null;
  let afterBuffer = null;
  const minimumColors = verify.gameplay_min_unique_colors || 500;
  const startUrl = verify.start_url || verify.url;

  try {
    const navigation = await navigateGame(page, startUrl, 90_000, shell?.popupStatus ?? null);
    result.http_status = navigation.status;
    if (result.http_status !== null && result.http_status >= 400) {
      throw new Error(`HTTP ${result.http_status} from ${startUrl}`);
    }
    result.viewport = page.viewportSize();
    if (device === 'mobile') {
      await page.setViewportSize({ width: 844, height: 390 });
      result.landscape_viewport = page.viewportSize();
      await page.waitForTimeout(400);
    }

    const bootSelector = verify.boot_selector || '#boot';
    const bootTimeout = verify.boot_timeout_ms || verify.timeout_ms || 420_000;
    const bootDeadline = Date.now() + bootTimeout;
    let bootCleared = false;
    while (Date.now() < bootDeadline) {
      if (page.isClosed()) break;
      bootCleared = await page
        .evaluate((selector) => {
          const element = document.querySelector(selector);
          if (!element) return true;
          const style = getComputedStyle(element);
          return Boolean(element.hidden) || element.classList.contains('off') || style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < 0.05;
        }, bootSelector)
        .catch(() => false);
      if (bootCleared) break;
      await page.waitForTimeout(1000);
    }
    if (!bootCleared) {
      const log = await readLog(page, verify);
      throw new Error(`The boot overlay ${bootSelector} did not clear within ${Math.round(bootTimeout / 1000)}s at ${startUrl}. Last log: ${log.slice(-240)}`);
    }
    result.boot_cleared = true;

    const guideDismissed = await dismissFullscreenGuide(page, device, verify);
    if (guideDismissed) result.fullscreen_guide_dismissed = true;

    const canvas = await waitForCanvas(page, verify.canvas || '#screen', 40_000);
    if (!canvas) throw new Error(`Canvas ${verify.canvas} was not visible after the boot overlay cleared at ${startUrl}`);
    result.canvas_visible = true;

    const frameDeadline = Date.now() + (verify.gameplay_timeout_ms || 240_000);
    let beforeShot = null;
    while (Date.now() < frameDeadline) {
      if (await dismissFullscreenGuide(page, device, verify)) result.fullscreen_guide_dismissed = true;
      const shot = await shotStats(canvas.locator);
      if (shot.buffer && isGameplayFrame(shot.stats, minimumColors)) {
        beforeShot = shot;
        break;
      }
      await page.waitForTimeout(1500);
    }
    if (!beforeShot) {
      throw new Error(`No non-blank gameplay frame (at least ${minimumColors} unique colours) appeared at ${startUrl}`);
    }
    await page.waitForTimeout(500);
    if (await dismissFullscreenGuide(page, device, verify)) result.fullscreen_guide_dismissed = true;
    const settledShot = await shotStats(canvas.locator);
    if (settledShot.buffer && isGameplayFrame(settledShot.stats, minimumColors)) beforeShot = settledShot;
    beforeBuffer = beforeShot.buffer;
    result.non_blank = true;
    result.pixel_stats_before = beforeShot.stats;
    const box = (await canvas.locator.boundingBox()) || canvas.box;
    if (!box) throw new Error('The game canvas has no bounding box.');
    result.canvas_box = {
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.round(box.width),
      height: Math.round(box.height)
    };

    const keys = Array.isArray(verify.gameplay_keys) ? verify.gameplay_keys : [];
    let afterShot = null;
    let changed = false;
    for (let attempt = 1; attempt <= 2 && !changed; attempt += 1) {
      if (device === 'desktop') {
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        result.input_clicks += 1;
        await page.waitForTimeout(attempt === 1 ? 1100 : 600);
        const preInput = await shotStats(canvas.locator);
        if (preInput.buffer && isGameplayFrame(preInput.stats, minimumColors)) {
          beforeShot = preInput;
          beforeBuffer = preInput.buffer;
          result.pixel_stats_before = preInput.stats;
        }
        for (const key of keys) {
          const normalized = normalizeKey(key);
          await page.keyboard.down(normalized);
          await page.waitForTimeout(attempt === 1 ? 380 : 240);
          await page.keyboard.up(normalized);
          await page.waitForTimeout(120);
          result.keys_pressed.push(key);
        }
        await page.waitForTimeout(700);
      } else {
        const fireSelector = verify.mobile_input_selector || 'button[aria-label="Fire"]';
        const fire = page.locator(fireSelector).first();
        for (let tap = 0; tap < 2; tap += 1) {
          if (await isVisibleNow(fire)) {
            await tapOrClick(page, fire, device);
            result.input_clicks += 1;
            result.keys_pressed.push(`touch:${fireSelector}`);
            await page.waitForTimeout(380);
          }
        }
        const rightX = box.x + box.width * 0.78;
        const rightY = box.y + box.height * 0.48;
        const moved = await touchGesture(
          page,
          [
            { x: rightX, y: rightY },
            { x: rightX + 24, y: rightY + 6 },
            { x: rightX + 48, y: rightY + 12 },
            { x: rightX + 68, y: rightY + 18 }
          ],
          90
        );
        if (moved) {
          result.input_clicks += 1;
          result.keys_pressed.push('touch:drag-look-right-half');
        }
        await page.waitForTimeout(600);
      }
      afterShot = await shotStats(canvas.locator);
      changed = Boolean(beforeBuffer && afterShot.buffer && !beforeBuffer.equals(afterShot.buffer));
    }
    result.keys_pressed = [...new Set(result.keys_pressed)];
    result.input_performed = device === 'desktop'
      ? result.input_clicks > 0 && result.keys_pressed.length > 0
      : result.keys_pressed.length > 0;
    result.pixel_stats_after = afterShot ? afterShot.stats : null;
    result.screenshot_changed = changed;
    afterBuffer = afterShot ? afterShot.buffer : null;
    result.canvas_visible_after = await canvas.locator.isVisible().catch(() => false);

    result.stage = {
      kind: (verify.stage && verify.stage.kind) || 'game_level',
      identifier: (verify.stage && verify.stage.identifier) || null,
      source: 'url_parameter_level',
      start_url: startUrl,
      final_url: page.url(),
      note: (verify.stage && verify.stage.note) || null
    };

    result.fps = await measureFps(page, 3000);
    result.storage = await readStorage(page);
    result.save = {
      strategy: 'origin_browser_storage',
      browser_storage_available: Boolean(result.storage && result.storage.localStorage),
      opfs_available: Boolean(result.storage && result.storage.opfs),
      localStorage_keys: result.storage ? result.storage.localStorageKeys : null,
      note: (entry.save && entry.save.description) || 'The game page owns its save files in this browser; the runtime test records storage capability only.'
    };

    if (!result.input_performed) throw new Error('No real mouse/keyboard or touch input was dispatched.');
    if (!result.canvas_visible_after) throw new Error('The game canvas disappeared after input.');
    if (!result.screenshot_changed) throw new Error('No visible canvas change was detected after real input.');
    if (diag.pageErrors.length > 0) throw new Error(`Fatal page errors: ${diag.pageErrors.join(' | ').slice(0, 300)}`);
    result.passed = true;
  } catch (error) {
    result.failure_reason = String(error.message || error).split('\n')[0].slice(0, 700);
    try {
      const canvasLocator = page.locator(verify.canvas || '#screen').first();
      if (await isVisibleNow(canvasLocator)) {
        const failureBuffer = await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => null);
        if (failureBuffer) {
          await testInfo.attach(`${device}-failure-canvas`, { body: failureBuffer, contentType: 'image/png' }).catch(() => {});
        }
      }
    } catch (error) {
      // Failure evidence is best-effort; the JSON record below is durable.
    }
    try {
      await page.screenshot({ path: testInfo.outputPath(`${device}-failure-page.png`), fullPage: true, timeout: 15_000 });
    } catch (error) {
      // The page may already be closed.
    }
  } finally {
    if (!result.engine_log_excerpt) {
      result.engine_log_excerpt = (await readLog(page, verify).catch(() => '')).slice(-1500);
    }
    result.final_url = page.url();
    result.page_errors = diag.pageErrors;
    result.console_errors = diag.consoleErrors.slice(0, 20);
    result.console_error_count = diag.consoleErrors.length;
    result.failed_requests = diag.failedRequests.slice(0, 20);
    result.failed_request_count = diag.failedRequests.length;
    result.canvas_visible_after = result.canvas_visible_after ?? false;
    if (beforeBuffer) {
      await testInfo.attach(`${device}-canvas-before`, { body: beforeBuffer, contentType: 'image/png' }).catch(() => {});
    }
    if (afterBuffer) {
      await testInfo.attach(`${device}-canvas-after`, { body: afterBuffer, contentType: 'image/png' }).catch(() => {});
    }
    result.duration_ms = Date.now() - startedAt;
  }
  return result;
}

async function runUnrealCollection({ page, device, entry, verify, testInfo, shell }) {
  const startedAt = Date.now();
  const diag = attachDiagnostics(page);
  const result = baseResult(entry, verify, device);
  let beforeBuffer = null;
  let afterBuffer = null;
  const minimumColors = verify.gameplay_min_unique_colors || 250;
  const startButton = page.locator(verify.start_button || '#start-btn').first();
  const mapInput = page.locator(verify.map_input || '#map-input').first();
  const configToggle = page.locator(verify.config_toggle || '#config-form-toggle').first();

  try {
    const navigation = await navigateGame(page, verify.url, 120_000, shell?.popupStatus ?? null);
    result.http_status = navigation.status;
    if (result.http_status !== null && result.http_status >= 400) {
      throw new Error(`HTTP ${result.http_status} from ${verify.url}`);
    }
    result.viewport = page.viewportSize();

    const launcherTimeout = verify.launcher_timeout_ms || verify.timeout_ms || 900_000;
    const readyDeadline = Date.now() + launcherTimeout;
    let launcherReady = false;
    while (Date.now() < readyDeadline) {
      if (page.isClosed()) break;
      await handleCapabilityDialog(page, device, verify, result);
      await dismissTouchHint(page, device, verify, result);
      if (await isVisibleNow(startButton)) {
        const disabled = await startButton.isDisabled().catch(() => true);
        if (!disabled) {
          launcherReady = true;
          break;
        }
      }
      await page.waitForTimeout(1200);
    }
    if (!launcherReady) {
      const statusText = await readStatusText(page, verify);
      throw new Error(`The Unreal launcher did not reach a ready Start button within ${Math.round(launcherTimeout / 1000)}s at ${verify.url}. Status: ${statusText.slice(0, 240)}`);
    }
    result.launcher_ready = true;
    result.launcher_status_text = (await readStatusText(page, verify)).slice(-400);

    let mapVisible = await isVisibleNow(mapInput);
    if (!mapVisible) {
      if (await isVisibleNow(configToggle)) {
        await tapOrClick(page, configToggle, device);
        await page.waitForTimeout(600);
      }
      mapVisible = await waitVisible(mapInput, 10_000);
    }
    let mapSelected = null;
    let mapQueryUsed = null;
    let optionAttempted = null;
    if (mapVisible) {
      const queries = [verify.map_query, 'DM']
        .filter(Boolean)
        .filter((value, index, array) => array.indexOf(value) === index);
      for (const query of queries) {
        optionAttempted = query;
        await mapInput.click({ timeout: 6000 }).catch(() => {});
        await mapInput.fill(query, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(800);
        const option = page.locator(verify.option_selector || '[role="option"]').first();
        let optionVisible = await isVisibleNow(option);
        if (!optionVisible) {
          const dropdown = page.locator('.p-autocomplete-dropdown').first();
          if (await isVisibleNow(dropdown)) await tapOrClick(page, dropdown, device);
          optionVisible = await waitVisible(option, 6000);
        }
        if (optionVisible) {
          mapSelected = String(await option.innerText({ timeout: 4000 }).catch(() => '')).trim();
          await tapOrClick(page, option, device);
          mapQueryUsed = query;
          await page.waitForTimeout(800);
          break;
        }
      }
    }
    result.map_selection = { query: mapQueryUsed, attempted: optionAttempted, selected: mapSelected };
    const listbox = page.locator('[role="listbox"]').first();
    if (await isVisibleNow(listbox)) {
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(300);
    }

    let startText = String(await startButton.innerText({ timeout: 4000 }).catch(() => '')).trim();
    const textDeadline = Date.now() + 8000;
    while (Date.now() < textDeadline && !/^Start in /i.test(startText)) {
      await page.waitForTimeout(500);
      startText = String(await startButton.innerText({ timeout: 4000 }).catch(() => '')).trim();
    }
    result.start_button_text = startText;
    const enableDeadline = Date.now() + 30_000;
    while (Date.now() < enableDeadline && (await startButton.isDisabled().catch(() => true))) {
      await page.waitForTimeout(500);
    }
    const pointer = await tapOrClick(page, startButton, device);
    result.start_clicked = Boolean(pointer);
    result.start_pointer = pointer;
    result.stage = {
      kind: /^Start in /i.test(startText) ? 'game_map' : 'game_menu',
      identifier: mapSelected ? mapSelected.replace(/\.(unr|ut2)$/i, '') : null,
      requested_query: mapQueryUsed,
      selected_map: mapSelected,
      start_button_text: startText,
      source: 'launcher_custom_map_selection',
      launched_into_map: /^Start in /i.test(startText),
      final_url: null,
      note: (verify.stage && verify.stage.note) || null
    };
    if (!/^Start in /i.test(startText)) {
      throw new Error(`The launcher did not select a playable map (Start button text: "${startText}", selected: "${mapSelected || 'none'}").`);
    }

    const bootTimeout = verify.timeout_ms || 900_000;
    const gameplayDeadline = Date.now() + bootTimeout;
    let canvas = null;
    let gameplay = null;
    while (Date.now() < gameplayDeadline) {
      if (page.isClosed()) break;
      await handleCapabilityDialog(page, device, verify, result);
      await dismissTouchHint(page, device, verify, result);
      if (!canvas) {
        const candidate = page.locator(verify.canvas || '#canvas').first();
        if (await isVisibleNow(candidate)) {
          const box = await candidate.boundingBox().catch(() => null);
          if (box && box.width >= 64 && box.height >= 64) canvas = { locator: candidate, box };
        }
      }
      if (canvas) {
        const shot = await shotStats(canvas.locator);
        if (shot.buffer && isGameplayFrame(shot.stats, minimumColors)) {
          await page.waitForTimeout(1600);
          await dismissTouchHint(page, device, verify, result);
          const confirmShot = await shotStats(canvas.locator);
          if (confirmShot.buffer && isGameplayFrame(confirmShot.stats, minimumColors)) {
            gameplay = confirmShot;
            break;
          }
        }
      }
      await page.waitForTimeout(1500);
    }
    if (!canvas) throw new Error(`Canvas ${verify.canvas} did not become visible after Start at ${verify.url}.`);
    if (!gameplay) throw new Error(`No non-blank gameplay frame (at least ${minimumColors} unique colours) appeared at ${verify.url}.`);
    result.canvas_visible = true;
    result.non_blank = true;
    result.pixel_stats_before = gameplay.stats;
    beforeBuffer = gameplay.buffer;
    const box = (await canvas.locator.boundingBox()) || canvas.box;
    if (!box) throw new Error('The game canvas has no bounding box.');
    result.canvas_box = {
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.round(box.width),
      height: Math.round(box.height)
    };
    const screenshotBuffer = await canvas.locator.screenshot({ timeout: 15_000 }).catch(() => null);
    result.stage.final_url = page.url();
    result.stage.canvas_capture_bytes = screenshotBuffer ? screenshotBuffer.length : null;

    let afterShot = null;
    let changed = false;
    for (let attempt = 1; attempt <= 2 && !changed; attempt += 1) {
      if (device === 'desktop') {
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        result.input_clicks += 1;
        await page.waitForTimeout(attempt === 1 ? 900 : 500);
        const preInput = await shotStats(canvas.locator);
        if (preInput.buffer && isGameplayFrame(preInput.stats, minimumColors)) {
          beforeBuffer = preInput.buffer;
          result.pixel_stats_before = preInput.stats;
        }
        for (const key of Array.isArray(verify.gameplay_keys) ? verify.gameplay_keys : []) {
          const normalized = normalizeKey(key);
          await page.keyboard.down(normalized);
          await page.waitForTimeout(attempt === 1 ? 420 : 260);
          await page.keyboard.up(normalized);
          await page.waitForTimeout(140);
          result.keys_pressed.push(key);
        }
        await page.waitForTimeout(700);
      } else {
        const controlNames = Array.isArray(verify.touch_controls) ? verify.touch_controls : ['dpad-up', 'a', 'rt'];
        for (const control of controlNames) {
          const element = page.locator(`[data-control="${control}"]`).first();
          const controlBox = await element.boundingBox().catch(() => null);
          if (!controlBox) continue;
          await page.touchscreen
            .tap(controlBox.x + controlBox.width / 2, controlBox.y + controlBox.height / 2)
            .catch(() => {});
          result.input_clicks += 1;
          result.keys_pressed.push(`touch:data-control=${control}`);
          await page.waitForTimeout(360);
        }
        const zone = page.locator('[data-zone="move"]').first();
        const zoneBox = await zone.boundingBox().catch(() => null);
        if (zoneBox) {
          const startX = zoneBox.x + zoneBox.width / 2;
          const startY = zoneBox.y + zoneBox.height / 2;
          const moved = await touchGesture(
            page,
            [
              { x: startX, y: startY },
              { x: startX + 12, y: startY + 2 },
              { x: startX + 34, y: startY + 6 },
              { x: startX + 50, y: startY + 10 }
            ],
            110
          );
          if (moved) {
            result.input_clicks += 1;
            result.keys_pressed.push('touch:data-zone=move');
          }
        }
        const lookZone = page.locator('[data-zone="look"]').first();
        const lookBox = await lookZone.boundingBox().catch(() => null);
        if (lookBox) {
          const lookX = lookBox.x + lookBox.width / 2;
          const lookY = lookBox.y + lookBox.height / 2;
          const moved = await touchGesture(
            page,
            [
              { x: lookX, y: lookY },
              { x: lookX + 20, y: lookY },
              { x: lookX + 40, y: lookY - 8 }
            ],
            90
          );
          if (moved) {
            result.input_clicks += 1;
            result.keys_pressed.push('touch:data-zone=look');
          }
        }
        await page.waitForTimeout(600);
      }
      afterShot = await shotStats(canvas.locator);
      changed = Boolean(beforeBuffer && afterShot.buffer && !beforeBuffer.equals(afterShot.buffer));
    }
    result.keys_pressed = [...new Set(result.keys_pressed)];
    result.input_performed = result.keys_pressed.length > 0;
    result.pixel_stats_after = afterShot ? afterShot.stats : null;
    result.screenshot_changed = changed;
    afterBuffer = afterShot ? afterShot.buffer : null;
    result.canvas_visible_after = await canvas.locator.isVisible().catch(() => false);

    result.fps = await measureFps(page, 3000);
    result.storage = await readStorage(page);
    result.save = {
      strategy: 'origin_browser_storage',
      browser_storage_available: Boolean(result.storage && result.storage.localStorage),
      opfs_available: Boolean(result.storage && result.storage.opfs),
      indexed_db_available: Boolean(result.storage && result.storage.indexedDB),
      storage_estimate: result.storage ? result.storage.storage_estimate : null,
      localStorage_keys: result.storage ? result.storage.localStorageKeys : null,
      note: 'The launcher stores downloaded game data, settings and saves in browser storage; this test records the browser storage estimate and capability, not a save-file round trip.'
    };
    result.engine_log_excerpt = (await readStatusText(page, verify)).slice(-1500);

    if (!result.input_performed) throw new Error('No real mouse/keyboard or touch input was dispatched.');
    if (!result.canvas_visible_after) throw new Error('The game canvas disappeared after input.');
    if (!result.screenshot_changed) throw new Error('No visible canvas change was detected after real input.');
    if (diag.pageErrors.length > 0) throw new Error(`Fatal page errors: ${diag.pageErrors.join(' | ').slice(0, 300)}`);
    result.passed = true;
  } catch (error) {
    result.failure_reason = String(error.message || error).split('\n')[0].slice(0, 700);
    try {
      const canvasLocator = page.locator(verify.canvas || '#canvas').first();
      if (await isVisibleNow(canvasLocator)) {
        const failureBuffer = await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => null);
        if (failureBuffer) {
          await testInfo.attach(`${device}-failure-canvas`, { body: failureBuffer, contentType: 'image/png' }).catch(() => {});
        }
      }
    } catch (error) {
      // Failure evidence is best-effort.
    }
    try {
      await page.screenshot({ path: testInfo.outputPath(`${device}-failure-page.png`), fullPage: true, timeout: 15_000 });
    } catch (error) {
      // The page may already be closed.
    }
  } finally {
    if (!result.engine_log_excerpt) {
      result.engine_log_excerpt = (await readStatusText(page, verify).catch(() => '')).slice(-1500);
    }
    result.final_url = page.url();
    result.page_errors = diag.pageErrors;
    result.console_errors = diag.consoleErrors.slice(0, 20);
    result.console_error_count = diag.consoleErrors.length;
    result.failed_requests = diag.failedRequests.slice(0, 20);
    result.failed_request_count = diag.failedRequests.length;
    result.canvas_visible_after = result.canvas_visible_after ?? false;
    if (beforeBuffer) {
      await testInfo.attach(`${device}-canvas-before`, { body: beforeBuffer, contentType: 'image/png' }).catch(() => {});
    }
    if (afterBuffer) {
      await testInfo.attach(`${device}-canvas-after`, { body: afterBuffer, contentType: 'image/png' }).catch(() => {});
    }
    result.duration_ms = Date.now() - startedAt;
  }
  return result;
}

async function runPrinceJS({ page, device, entry, verify, testInfo, shell }) {
  const startedAt = Date.now();
  const diag = attachDiagnostics(page);
  const result = baseResult(entry, verify, device);
  let beforeBuffer = null;
  let afterBuffer = null;
  const minimumColors = verify.gameplay_min_unique_colors || 8;

  try {
    const navigation = await navigateGame(page, verify.url, 90_000, shell?.popupStatus ?? null);
    result.http_status = navigation.status;
    if (result.http_status !== null && result.http_status >= 400) {
      throw new Error(`HTTP ${result.http_status} from ${verify.url}`);
    }
    result.viewport = page.viewportSize();
    if (device === 'mobile') {
      await page.setViewportSize({ width: 844, height: 390 });
      result.landscape_viewport = page.viewportSize();
      await page.waitForTimeout(400);
    }

    const canvas = await waitForCanvas(page, verify.canvas || 'canvas', 90_000);
    if (!canvas) throw new Error(`PrinceJS canvas was not visible at ${verify.url}`);
    result.canvas_visible = true;

    // Wait for the Phaser Preloader to finish loading its assets and draw the
    // Press to Start screen; a pure black canvas is only the loading canvas.
    const initialDeadline = Date.now() + 90_000;
    let readyShot = null;
    while (Date.now() < initialDeadline) {
      if (page.isClosed()) break;
      const shot = await shotStats(canvas.locator);
      if (shot.buffer && shot.stats && shot.stats.unique_colors >= 2 && shot.stats.non_dominant_fraction > 0) {
        readyShot = shot;
        break;
      }
      await page.waitForTimeout(1000);
    }
    result.initial_screen = readyShot ? readyShot.stats : null;
    if (!readyShot) throw new Error('The Press to Start screen never drew on the canvas at princejs.com');
    const box = (await canvas.locator.boundingBox()) || canvas.box;
    if (!box) throw new Error('The PrinceJS canvas has no bounding box.');
    result.canvas_box = {
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.round(box.width),
      height: Math.round(box.height)
    };
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;

    // Preloader: Press to Start -> Title; Title: second press -> Game (Level 1).
    for (let press = 0; press < 2; press += 1) {
      if (device === 'mobile') {
        const tapped = await touchHoldTap(page, centerX, centerY, 170);
        if (!tapped) await page.touchscreen.tap(centerX, centerY).catch(() => {});
      } else {
        await page.mouse.click(centerX, centerY).catch(() => {});
        await page.keyboard.press('Enter').catch(() => {});
      }
      result.input_clicks += 1;
      await page.waitForTimeout(1500);
    }

    const stageDeadline = Date.now() + (verify.stage_timeout_ms || 120_000);
    let beforeShot = null;
    let entered = false;
    let lastRetryAt = Date.now();
    while (Date.now() < stageDeadline) {
      const shot = await shotStats(canvas.locator);
      const frameOk = shot.buffer && isGameplayFrame(shot.stats, minimumColors);
      const urlHasLevel = /[?&](level|l)=1\b/.test(page.url());
      if (frameOk && urlHasLevel) {
        beforeShot = shot;
        entered = true;
        break;
      }
      if (Date.now() - lastRetryAt > 8000) {
        lastRetryAt = Date.now();
        if (device === 'mobile') {
          await touchHoldTap(page, centerX, centerY, 170);
        } else {
          await page.keyboard.press('Enter').catch(() => {});
        }
        result.input_clicks += 1;
      }
      await page.waitForTimeout(1000);
    }
    if (!entered || !beforeShot) throw new Error('PrinceJS did not enter Level 1 after the Press to Start and title screens.');
    beforeBuffer = beforeShot.buffer;
    result.non_blank = true;
    result.pixel_stats_before = beforeShot.stats;
    result.stage = {
      kind: 'game_level',
      identifier: 'level 1',
      source: 'url_state',
      final_url: page.url(),
      url_state_verified: /[?&](level|l)=1\b/.test(page.url()),
      note: (verify.stage && verify.stage.note) || null
    };
    result.save = {
      strategy: 'url_parameters',
      url_state: page.url(),
      url_parameters: ['level', 'health', 'time', 'strength', 'width'],
      note: (entry.save && entry.save.description) || 'PrinceJS keeps level/health/time/strength/width in URL parameters.'
    };

    let afterShot = null;
    let changed = false;
    for (let attempt = 1; attempt <= 2 && !changed; attempt += 1) {
      beforeShot = await shotStats(canvas.locator);
      if (beforeShot.buffer && isGameplayFrame(beforeShot.stats, minimumColors)) {
        beforeBuffer = beforeShot.buffer;
        result.pixel_stats_before = beforeShot.stats;
      }
      if (device === 'desktop') {
        for (const key of Array.isArray(verify.gameplay_keys) ? verify.gameplay_keys : []) {
          const normalized = normalizeKey(key);
          await page.keyboard.down(normalized);
          await page.waitForTimeout(attempt === 1 ? 420 : 260);
          await page.keyboard.up(normalized);
          await page.waitForTimeout(120);
          result.keys_pressed.push(key);
        }
        await page.waitForTimeout(600);
      } else {
        const moved = await touchGesture(
          page,
          [
            { x: centerX, y: centerY },
            { x: centerX + 20, y: centerY },
            { x: centerX + 45, y: centerY },
            { x: centerX + 70, y: centerY }
          ],
          100
        );
        if (moved) {
          result.input_clicks += 1;
          result.keys_pressed.push('touch:drag-right');
        }
        await page.touchscreen.tap(centerX, centerY).catch(() => {});
        result.input_clicks += 1;
        result.keys_pressed.push('touch:tap');
        await page.waitForTimeout(500);
      }
      afterShot = await shotStats(canvas.locator);
      changed = Boolean(beforeBuffer && afterShot.buffer && !beforeBuffer.equals(afterShot.buffer));
    }
    result.keys_pressed = [...new Set(result.keys_pressed)];
    result.input_performed = result.keys_pressed.length > 0;
    result.screenshot_changed = changed;
    result.pixel_stats_after = afterShot ? afterShot.stats : null;
    afterBuffer = afterShot ? afterShot.buffer : null;
    result.canvas_visible_after = await canvas.locator.isVisible().catch(() => false);
    result.fps = await measureFps(page, 3000);
    result.storage = await readStorage(page);

    if (!result.input_performed) throw new Error('No real mouse/keyboard or touch input was dispatched.');
    if (!result.canvas_visible_after) throw new Error('The game canvas disappeared after input.');
    if (!result.screenshot_changed) throw new Error('No visible canvas change was detected after real input.');
    if (diag.pageErrors.length > 0) throw new Error(`Fatal page errors: ${diag.pageErrors.join(' | ').slice(0, 300)}`);
    result.passed = true;
  } catch (error) {
    result.failure_reason = String(error.message || error).split('\n')[0].slice(0, 700);
    try {
      const canvasLocator = page.locator(verify.canvas || 'canvas').first();
      if (await isVisibleNow(canvasLocator)) {
        const failureBuffer = await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => null);
        if (failureBuffer) {
          await testInfo.attach(`${device}-failure-canvas`, { body: failureBuffer, contentType: 'image/png' }).catch(() => {});
        }
      }
    } catch (error) {
      // Failure evidence is best-effort.
    }
    try {
      await page.screenshot({ path: testInfo.outputPath(`${device}-failure-page.png`), fullPage: true, timeout: 15_000 });
    } catch (error) {
      // The page may already be closed.
    }
  } finally {
    result.final_url = page.url();
    result.page_errors = diag.pageErrors;
    result.console_errors = diag.consoleErrors.slice(0, 20);
    result.console_error_count = diag.consoleErrors.length;
    result.failed_requests = diag.failedRequests.slice(0, 20);
    result.failed_request_count = diag.failedRequests.length;
    result.canvas_visible_after = result.canvas_visible_after ?? false;
    if (beforeBuffer) {
      await testInfo.attach(`${device}-canvas-before`, { body: beforeBuffer, contentType: 'image/png' }).catch(() => {});
    }
    if (afterBuffer) {
      await testInfo.attach(`${device}-canvas-after`, { body: afterBuffer, contentType: 'image/png' }).catch(() => {});
    }
    result.duration_ms = Date.now() - startedAt;
  }
  return result;
}

async function runAdapter(adapter, env) {
  if (adapter === 'maxpayne') return runMaxPayne(env);
  if (adapter === 'unreal-collection') return runUnrealCollection(env);
  if (adapter === 'princejs') return runPrinceJS(env);
  throw new Error(`Unknown runtime adapter: ${adapter}`);
}

async function runDevice(browser, entry, device, testInfo) {
  const verify = entry.verify;
  const startedAt = Date.now();
  let session = null;
  let result = null;
  try {
    session = await launchShell(browser, device, entry);
    if (!session.gamePage) {
      throw new Error('The runtime shell could not open the game in a new top-level tab (pop-up blocked or no page event).');
    }
    const gamePage = session.gamePage;
    await gamePage.waitForLoadState('domcontentloaded', { timeout: 60_000 }).catch(() => {});
    result = await runAdapter(verify.adapter, { page: gamePage, context: session.context, device, entry, verify, testInfo, shell: session });
    result.shell = {
      url: session.shellUrl,
      http_status: session.shellResponseStatus,
      title: session.shellState.title,
      effective_status: session.shellState.effective_status,
      runtime_url: session.shellState.runtime_url,
      launch_button_enabled: session.shellState.launch_enabled,
      page_errors: session.shellErrors
    };
    if (session.shellErrors.length > 0) {
      result.passed = false;
      result.failure_reason = result.failure_reason || `Runtime shell page error: ${session.shellErrors.join(' | ').slice(0, 300)}`;
    }
  } catch (error) {
    if (!result) result = baseResult(entry, verify, device);
    result.passed = false;
    result.failure_reason = result.failure_reason || String(error.message || error).split('\n')[0].slice(0, 700);
    if (session) {
      result.shell = {
        url: session.shellUrl,
        http_status: session.shellResponseStatus,
        title: session.shellState?.title || '',
        effective_status: session.shellState?.effective_status || '',
        runtime_url: session.shellState?.runtime_url || '',
        launch_button_enabled: Boolean(session.shellState?.launch_enabled),
        page_errors: session.shellErrors || []
      };
    }
    if (session && session.gamePage) {
      try {
        const canvasLocator = session.gamePage.locator(verify.canvas || 'canvas').first();
        if (await isVisibleNow(canvasLocator)) {
          const failureBuffer = await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => null);
          if (failureBuffer) {
            await testInfo.attach(`${device}-failure-canvas`, { body: failureBuffer, contentType: 'image/png' }).catch(() => {});
          }
        }
      } catch (error) {
        // Failure evidence is best-effort.
      }
      try {
        await session.gamePage.screenshot({ path: testInfo.outputPath(`${device}-failure-page.png`), fullPage: true, timeout: 15_000 });
      } catch (error) {
        // The page may already be closed.
      }
    }
  } finally {
    if (session) {
      try {
        if (session.gamePage && !session.gamePage.isClosed()) await session.gamePage.close();
      } catch (error) {
        // Ignore close errors.
      }
      try {
        if (session.shell && !session.shell.isClosed()) await session.shell.close();
      } catch (error) {
        // Ignore close errors.
      }
      try {
        await session.context.close();
      } catch (error) {
        // Ignore close errors.
      }
    }
  }
  result.duration_ms = Date.now() - startedAt;
  return result;
}

function combineEvidence(entry, desktop, mobile) {
  const manifestEntry = manifestById.get(entry.id) || null;
  const pageErrors = [...(desktop.page_errors || []), ...(mobile.page_errors || [])];
  const desktopPassed = desktop.passed === true;
  const mobilePassed = mobile.passed === true;
  const combinedPassed = Boolean(desktopPassed && mobilePassed && pageErrors.length === 0);
  let failureReason = null;
  if (!combinedPassed) {
    if (!desktopPassed) failureReason = `desktop: ${desktop.failure_reason || 'run failed'}`;
    else if (!mobilePassed) failureReason = `mobile: ${mobile.failure_reason || 'run failed'}`;
    else failureReason = `page errors: ${pageErrors.join(' | ').slice(0, 300)}`;
  }
  return {
    game_id: entry.id,
    title: entry.title,
    manifest_status: manifestEntry?.status || null,
    runtime_kind: entry.runtime_kind,
    runtime_url: entry.runtime_url,
    url: entry.verify.start_url || entry.verify.url,
    final_url: desktop.final_url || null,
    viewport: desktop.viewport,
    tested_at: new Date().toISOString(),
    canvas_selector: entry.verify.canvas || 'canvas',
    canvas_visible: Boolean(desktop.canvas_visible && mobile.canvas_visible),
    canvas_visible_after: Boolean(desktop.canvas_visible_after && mobile.canvas_visible_after),
    canvas_box: desktop.canvas_box || null,
    non_blank: Boolean(desktop.non_blank && mobile.non_blank),
    pixel_stats_before: desktop.pixel_stats_before || null,
    pixel_stats_after: desktop.pixel_stats_after || null,
    screenshot_changed: Boolean(desktop.screenshot_changed && mobile.screenshot_changed),
    input_performed: Boolean(desktop.input_performed && mobile.input_performed),
    input_clicks: (desktop.input_clicks || 0) + (mobile.input_clicks || 0),
    keys_pressed: [...new Set([...(desktop.keys_pressed || []), ...(mobile.keys_pressed || [])])],
    engine_log_excerpt: String(desktop.engine_log_excerpt || '').slice(-1500),
    http_status: desktop.http_status,
    page_errors: pageErrors,
    console_errors: [...(desktop.console_errors || []), ...(mobile.console_errors || [])].slice(0, 20),
    console_error_count: (desktop.console_error_count || 0) + (mobile.console_error_count || 0),
    failed_requests: [...(desktop.failed_requests || []), ...(mobile.failed_requests || [])].slice(0, 20),
    failed_request_count: (desktop.failed_request_count || 0) + (mobile.failed_request_count || 0),
    fps: desktop.fps,
    storage: desktop.storage,
    stage: desktop.stage || mobile.stage || null,
    save: desktop.save || mobile.save || null,
    passed: combinedPassed,
    failure_reason: failureReason,
    duration_ms: (desktop.duration_ms || 0) + (mobile.duration_ms || 0),
    verified_at: new Date().toISOString(),
    verified_with: 'tests/aaa-real-playability.spec.mjs',
    runtime_shell: {
      mode: 'top_level_new_tab',
      page: `runtime/player.html?game=${encodeURIComponent(entry.id)}`,
      desktop_launch_button_enabled: Boolean(desktop.shell?.launch_button_enabled),
      mobile_launch_button_enabled: Boolean(mobile.shell?.launch_button_enabled),
      shell_page_errors: [...(desktop.shell?.page_errors || []), ...(mobile.shell?.page_errors || [])]
    },
    device_policy: runtimeCatalog.device_policy || null,
    desktop,
    mobile
  };
}

for (const entry of runtimeEntries) {
  test(`${entry.id}::real-playability`, async ({ browser }, testInfo) => {
    test.setTimeout(1_800_000);
    const startedAt = Date.now();
    const desktop = await runDevice(browser, entry, 'desktop', testInfo);
    const mobile = await runDevice(browser, entry, 'mobile', testInfo);
    const evidence = combineEvidence(entry, desktop, mobile);

    fs.mkdirSync(evidenceDirectory, { recursive: true });
    fs.writeFileSync(path.join(evidenceDirectory, `${entry.id}.json`), `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
    testInfo.annotations.push({
      type: 'runtime-result',
      description: JSON.stringify({
        game_id: entry.id,
        passed: evidence.passed,
        desktop: desktop.passed,
        mobile: mobile.passed,
        desktop_fps: desktop.fps ? desktop.fps.fps : null,
        mobile_fps: mobile.fps ? mobile.fps.fps : null,
        duration_ms: Date.now() - startedAt,
        evidence: `${evidenceDirectoryRel}/${entry.id}.json`
      })
    });
    console.log(
      `RUNTIME_RESULT ${JSON.stringify({
        game_id: entry.id,
        passed: evidence.passed,
        desktop: desktop.passed,
        mobile: mobile.passed,
        desktop_fps: desktop.fps ? desktop.fps.fps : null,
        mobile_fps: mobile.fps ? mobile.fps.fps : null,
        failure: evidence.failure_reason
      })}`
    );

    if (!evidence.passed) {
      throw new Error(`AAA real-playability verification failed for ${entry.id}: ${evidence.failure_reason || 'unknown failure'}`);
    }
  });
}

test('runtime-shell::index-lists-runtimes', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 900, height: 800 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error.message || error)));
  const response = await page.goto(`${baseUrl}/runtime/index.html`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  expect(response?.status()).toBe(200);
  await expect(page.locator('#runtime-summary')).toContainText('registered');
  const cards = page.locator('#runtime-list .runtime-item');
  await expect(cards).toHaveCount(runtimeEntries.length);
  for (const entry of runtimeEntries) {
    const card = page.locator(`#runtime-list .runtime-item[data-game-id="${entry.id}"]`);
    await expect(card).toBeVisible();
    await expect(card.locator(`a[href="player.html?game=${entry.id}"]`).first()).toBeVisible();
  }
  expect(errors).toEqual([]);
  await context.close();
});

test('runtime-shell::unknown-runtime', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error.message || error)));
  const response = await page.goto(`${baseUrl}/runtime/player.html?game=not-a-real-runtime`, {
    waitUntil: 'domcontentloaded',
    timeout: 30_000
  });
  expect(response?.status()).toBe(200);
  await expect(page.locator('#player-error')).toBeVisible();
  await expect(page.locator('#player-error-title')).toHaveText('Unknown runtime');
  await expect(page.locator('#player-error-message')).toContainText('not-a-real-runtime');
  await expect(page.locator('#player-error-list a')).toHaveCount(runtimeEntries.length);
  expect(errors).toEqual([]);
  await context.close();
});

test('runtime-shell::blocked-popup-and-launch-history', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 900, height: 800 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error.message || error)));
  await page.addInitScript(() => {
    window.open = () => null;
  });
  const target = runtimeEntries[0];
  const response = await page.goto(`${baseUrl}/runtime/player.html?game=${encodeURIComponent(target.id)}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30_000
  });
  expect(response?.status()).toBe(200);
  await page.locator('#launch-button').waitFor({ state: 'visible', timeout: 20_000 });
  await expect(page.locator('#game-title')).toHaveText(target.title);
  await expect(page.locator('#launcher-card')).toHaveAttribute('data-runtime-url', target.runtime_url);
  await page.locator('#launch-button').click();
  await expect(page.locator('#launch-error')).toBeVisible();
  await expect(page.locator('#launch-section')).toHaveAttribute('data-launch-state', 'blocked');
  const fallback = page.locator('#launch-fallback-link');
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveAttribute('href', target.runtime_url);
  await expect(fallback).toHaveAttribute('target', '_blank');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#launch-button').waitFor({ state: 'visible', timeout: 20_000 });
  await expect(page.locator('#launch-history')).toContainText('Last launched in this browser');
  await expect(page.locator('#launch-history')).toContainText(target.title);
  expect(errors).toEqual([]);
  await context.close();
});
