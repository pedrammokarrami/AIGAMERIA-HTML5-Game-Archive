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

async function listOpfsFiles(page) {
  try {
    return await page.evaluate(async () => {
      const out = { available: false, files: [], error: null };
      if (!navigator.storage || typeof navigator.storage.getDirectory !== 'function') {
        out.error = 'OPFS unavailable';
        return out;
      }
      const timeout = (promise, ms, label) =>
        Promise.race([
          promise,
          new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timeout`)), ms))
        ]);
      try {
        const root = await timeout(navigator.storage.getDirectory(), 8000, 'OPFS root');
        const walk = async (dir, prefix) => {
          if (typeof dir.entries !== 'function') throw new Error('OPFS directory iteration unavailable');
          for await (const [name, handle] of dir.entries()) {
            const rel = prefix ? `${prefix}/${name}` : name;
            if (handle.kind === 'file') {
              let size = null;
              try {
                size = (await handle.getFile()).size;
              } catch (error) {
                size = null;
              }
              out.files.push({ path: rel.slice(0, 300), size });
            } else if (handle.kind === 'directory') {
              await walk(handle, rel);
            }
          }
        };
        await timeout(walk(root, ''), 15000, 'OPFS walk');
        out.available = true;
      } catch (error) {
        out.error = String((error && error.message) || error).slice(0, 200);
      }
      return out;
    });
  } catch (error) {
    return { available: false, files: [], error: String((error && error.message) || error).slice(0, 200) };
  }
}

function saveOpfsFiles(listing) {
  const files = Array.isArray(listing && listing.files) ? listing.files : [];
  return files
    .filter((file) => typeof file.path === 'string' && (file.path.startsWith('save/') || file.path.includes('/save/')))
    .map((file) => ({ path: file.path.slice(0, 300), size: file.size }));
}

function saveSignature(files) {
  return (Array.isArray(files) ? files : [])
    .map((file) => `${file.path}:${file.size}`)
    .sort()
    .join('|');
}

async function waitForGameSurface(page, verify, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  const bootSelector = verify.boot_selector || null;
  while (Date.now() < deadline) {
    if (page.isClosed()) return null;
    if (bootSelector) {
      const booted = await page
        .evaluate((selector) => {
          const element = document.querySelector(selector);
          if (!element) return true;
          const style = getComputedStyle(element);
          return (
            Boolean(element.hidden) ||
            element.classList.contains('off') ||
            style.display === 'none' ||
            style.visibility === 'hidden' ||
            Number(style.opacity) < 0.05
          );
        }, bootSelector)
        .catch(() => false);
      if (!booted) {
        await page.waitForTimeout(1000);
        continue;
      }
    }
    const canvas = await waitForCanvas(page, verify.canvas || 'canvas', 2500);
    if (canvas) {
      const shot = await shotStats(canvas.locator);
      const box = (await canvas.locator.boundingBox().catch(() => null)) || canvas.box;
      if (shot.buffer && isGameplayFrame(shot.stats, 300)) return { locator: canvas.locator, box, shot };
      if (Date.now() > deadline - Math.max(4000, timeoutMs / 2)) return { locator: canvas.locator, box, shot };
    }
    await page.waitForTimeout(1000);
  }
  return null;
}

async function inspectUtLauncherSavePanel(page, verify, device) {
  const result = {
    launcher_status: null,
    launcher_ready: false,
    panel_present: false,
    body_text: null,
    rows: [],
    empty_text: null
  };
  try {
    const response = await page.goto(verify.url, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    result.launcher_status = response ? response.status() : null;
  } catch (error) {
    result.error = String((error && error.message) || error).slice(0, 200);
    return result;
  }
  const startButton = page.locator(verify.start_button || '#start-btn').first();
  const readyDeadline = Date.now() + Math.min(verify.launcher_timeout_ms || verify.timeout_ms || 300_000, 300_000);
  while (Date.now() < readyDeadline) {
    if (page.isClosed()) break;
    const dialog = page.locator(verify.capability_dialog || '#capability-dialog').first();
    if (await isVisibleNow(dialog)) {
      const software = page.locator(verify.capability_software_button || '#capability-software').first();
      const cont = page.locator(verify.capability_continue_button || '#capability-continue').first();
      if (await isVisibleNow(software)) await tapOrClick(page, software, device);
      else if (await isVisibleNow(cont)) await tapOrClick(page, cont, device);
      await page.waitForTimeout(700);
      continue;
    }
    if (await isVisibleNow(startButton)) {
      const disabled = await startButton.isDisabled().catch(() => true);
      if (!disabled) {
        result.launcher_ready = true;
        break;
      }
    }
    await page.waitForTimeout(1200);
  }
  const toggle = page.locator('#save-games-toggle').first();
  result.panel_present = await isVisibleNow(toggle);
  if (!result.panel_present) return result;
  await tapOrClick(page, toggle, device);
  await page.waitForTimeout(700);
  const body = page.locator('#save-games-body').first();
  if (!(await isVisibleNow(body))) return result;
  result.body_text = String(await body.innerText({ timeout: 4000 }).catch(() => '')).slice(0, 400).trim();
  const empty = page.locator('#save-games-empty').first();
  if (await isVisibleNow(empty)) result.empty_text = String(await empty.innerText({ timeout: 3000 }).catch(() => '')).trim();
  const rows = page.locator('#save-games-body .save-game-row');
  const count = await rows.count().catch(() => 0);
  for (let index = 0; index < Math.min(count, 10); index += 1) {
    const row = rows.nth(index);
    result.rows.push({
      slot: await row.getAttribute('data-slot').catch(() => null),
      label: String(await row.innerText({ timeout: 3000 }).catch(() => '')).trim().slice(0, 120)
    });
  }
  return result;
}

async function runPersistence(page, entry, verify, device, diag) {
  const gameId = entry.game_id || entry.id;
  const base = {
    attempted: true,
    game_id: gameId,
    tested_at: new Date().toISOString(),
    method: null,
    opfs_available: null,
    supported: false,
    verified: false,
    saved_artifact_before: null,
    saved_artifact_after: null,
    saved_artifact_persisted: false,
    save_command: null,
    save_command_dispatched: false,
    restore_command: null,
    restore_command_dispatched: false,
    reload_or_reentry: false,
    restore_non_blank: false,
    restore_visible_change: false,
    notes: []
  };

  if (gameId === 'max-payne' || gameId === 'max-payne-2') {
    base.method = 'origin_browser_storage_opfs_quicksave_quickload';
    const beforeListing = await listOpfsFiles(page);
    const beforeSave = saveOpfsFiles(beforeListing);
    base.opfs_available = beforeListing.available;
    base.saved_artifact_before = beforeSave;
    if (beforeListing.available) {
      base.save_command = 'F5';
      await page.keyboard.press('F5');
      base.save_command_dispatched = true;
      const deadline = Date.now() + 12_000;
      while (Date.now() < deadline) {
        await page.waitForTimeout(1500);
        const listing = await listOpfsFiles(page);
        const files = saveOpfsFiles(listing);
        if (saveSignature(files) !== saveSignature(beforeSave)) {
          base.saved_artifact_after = files;
          base.saved_artifact_persisted = true;
          break;
        }
        base.saved_artifact_after = files;
      }
    } else {
      base.notes.push('OPFS is unavailable in this context; quicksave restore could not be tested through browser storage.');
    }

    try {
      const reload = await page.reload({ waitUntil: 'domcontentloaded', timeout: 90_000 });
      base.reload_status = reload ? reload.status() : null;
    } catch (error) {
      base.notes.push(`reload failed: ${String((error && error.message) || error).slice(0, 180)}`);
      return base;
    }
    const surface = await waitForGameSurface(page, verify, 240_000);
    base.reload_or_reentry = Boolean(surface);
    if (!surface) {
      base.notes.push('The game surface did not come back after the reload within 240 s.');
      return base;
    }
    const afterReloadListing = await listOpfsFiles(page);
    const afterReloadSave = saveOpfsFiles(afterReloadListing);
    base.saved_artifact_after_reload = afterReloadSave;
    base.saved_artifact_persisted =
      base.saved_artifact_persisted ||
      (afterReloadSave.length > 0 && saveSignature(afterReloadSave) !== saveSignature(beforeSave));

    const before = await shotStats(surface.locator);
    base.restore_non_blank = Boolean(before.stats && isGameplayFrame(before.stats, 500));
    if (surface.box) {
      await page.mouse.click(surface.box.x + surface.box.width / 2, surface.box.y + surface.box.height / 2).catch(() => {});
    }
    await page.waitForTimeout(400);
    const preRestore = await shotStats(surface.locator);
    const baseline = preRestore.buffer && preRestore.stats && isGameplayFrame(preRestore.stats, 500) ? preRestore : before;
    await page.keyboard.press('F9');
    base.restore_command = 'F9';
    base.restore_command_dispatched = true;
    let changed = false;
    const restoreDeadline = Date.now() + 9000;
    while (Date.now() < restoreDeadline) {
      await page.waitForTimeout(900);
      const after = await shotStats(surface.locator);
      if (baseline.buffer && after.buffer && !baseline.buffer.equals(after.buffer)) {
        changed = true;
        base.restore_pixel_stats_after = after.stats;
        break;
      }
    }
    base.restore_visible_change = changed;
    base.supported = true;
    base.verified = Boolean(base.saved_artifact_persisted && base.restore_non_blank && base.restore_visible_change);
    if (gameId === 'max-payne-2') {
      base.notes.push('The project notes (2026-12-09) report that the Load menu item does not restore saves yet; this run tested the F9 quickload key and records the actual result above.');
    }
    if (!base.saved_artifact_persisted) {
      base.notes.push('No save file was observed in OPFS save/ after the F5 quicksave key was dispatched.');
    }
    if (!base.restore_visible_change) {
      base.notes.push('Reload and F9 did not produce a visible canvas change in this run; in-level restore is not claimed from this run alone.');
    }
    return base;
  }

  if (gameId === 'prince-of-persia') {
    base.method = 'url_state_parameters';
    const paramsBefore = Object.fromEntries(new URL(page.url()).searchParams.entries());
    base.url_before_reload = page.url();
    base.url_parameters_before = paramsBefore;
    try {
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 60_000 });
    } catch (error) {
      base.notes.push(`reload failed: ${String((error && error.message) || error).slice(0, 180)}`);
      return base;
    }
    await page.waitForTimeout(1500);
    const paramsAfterReload = Object.fromEntries(new URL(page.url()).searchParams.entries());
    base.url_after_reload = page.url();
    base.url_parameters_after_reload = paramsAfterReload;
    base.saved_artifact_persisted = Boolean(paramsBefore.level && paramsAfterReload.level === paramsBefore.level);
    base.reload_or_reentry = true;
    const canvas = await waitForCanvas(page, verify.canvas || 'canvas', 90_000);
    if (!canvas) {
      base.notes.push('The PrinceJS canvas did not reappear after the reload.');
      return base;
    }
    base.restore_non_blank = false;
    const centerX = canvas.box.x + canvas.box.width / 2;
    const centerY = canvas.box.y + canvas.box.height / 2;
    let beforeShot = null;
    const readyDeadline = Date.now() + 60_000;
    while (Date.now() < readyDeadline) {
      const shot = await shotStats(canvas.locator);
      if (shot.buffer && shot.stats && shot.stats.unique_colors >= 2 && shot.stats.non_dominant_fraction > 0) {
        beforeShot = shot;
        break;
      }
      await page.waitForTimeout(1000);
    }
    if (!beforeShot) {
      base.notes.push('The Press to Start screen did not redraw after the reload within 60 s.');
      return base;
    }
    base.restore_command = 'Press to Start + title press to re-enter Level 1';
    for (let press = 0; press < 2; press += 1) {
      await page.mouse.click(centerX, centerY).catch(() => {});
      await page.keyboard.press('Enter').catch(() => {});
      base.restore_command_dispatched = true;
      await page.waitForTimeout(1500);
    }
    const levelDeadline = Date.now() + 60_000;
    let changed = false;
    while (Date.now() < levelDeadline) {
      const shot = await shotStats(canvas.locator);
      if (shot.buffer && isGameplayFrame(shot.stats, 8) && /[?&](level|l)=1\b/.test(page.url())) {
        base.restore_non_blank = true;
        base.reload_or_reentry = true;
        if (beforeShot.buffer && !beforeShot.buffer.equals(shot.buffer)) changed = true;
        break;
      }
      await page.waitForTimeout(1000);
    }
    base.restore_visible_change = changed;
    base.supported = true;
    base.verified = Boolean(base.saved_artifact_persisted && base.restore_non_blank && changed);
    base.notes.push('PrinceJS stores level, health, time, strength and width in the URL parameters only; there is no verified in-level persistent save. This test reloaded the URL and re-entered Level 1 with touch input.');
    return base;
  }

  if (gameId === 'unreal-tournament' || gameId === 'unreal-tournament-2004') {
    base.method = 'unreal_console_save_and_launcher_save_panel';
    const beforeListing = await listOpfsFiles(page);
    base.opfs_available = beforeListing.available;
    base.saved_artifact_before = saveOpfsFiles(beforeListing);
    base.save_command = 'QuickSave';
    try {
      await page.mouse.click(40, 40).catch(() => {});
      await page.keyboard.press('Backquote');
      await page.waitForTimeout(600);
      await page.keyboard.type('QuickSave', { delay: 40 });
      await page.keyboard.press('Enter');
      base.save_command_dispatched = true;
      await page.waitForTimeout(1500);
      await page.keyboard.press('Backquote');
    } catch (error) {
      base.notes.push(`console command dispatch failed: ${String((error && error.message) || error).slice(0, 180)}`);
    }
    await page.waitForTimeout(1500);
    const afterListing = await listOpfsFiles(page);
    const afterSave = saveOpfsFiles(afterListing);
    base.saved_artifact_after = afterSave;
    base.saved_artifact_persisted = saveSignature(afterSave) !== saveSignature(base.saved_artifact_before);

    const panel = await inspectUtLauncherSavePanel(page, verify, device);
    base.save_panel = panel;
    base.reload_or_reentry = Boolean(panel.launcher_status && panel.launcher_status < 400);
    base.save_command = 'QuickSave (console)';
    base.save_command_dispatched = Boolean(base.save_command_dispatched);
    if (panel.rows.length > 0) {
      base.save_panel_rows = panel.rows;
      const row = page.locator('#save-games-body .save-game-row').first();
      await tapOrClick(page, row, device);
      await page.waitForTimeout(500);
      const startButton = page.locator(verify.start_button || '#start-btn').first();
      const enabled = (await isVisibleNow(startButton)) && !(await startButton.isDisabled().catch(() => true));
      if (enabled) {
        await tapOrClick(page, startButton, device);
        base.restore_command = `save row "${panel.rows[0].slot || panel.rows[0].label || 'first'}" + Start`;
        base.restore_command_dispatched = true;
        const surface = await waitForGameSurface(page, verify, 300_000);
        base.reload_or_reentry = base.reload_or_reentry || Boolean(surface);
        if (surface) {
          const shot = await shotStats(surface.locator);
          base.restore_non_blank = Boolean(shot.stats && isGameplayFrame(shot.stats, 250));
          base.restore_visible_change = base.restore_non_blank;
        }
        if (!base.restore_non_blank) base.notes.push('The save row and Start were dispatched, but a non-blank game frame did not appear within 300 s.');
      } else {
        base.notes.push('A saved-game row was listed but the launcher Start button was not enabled for loading it.');
      }
    }
    base.supported = true;
    base.verified = Boolean(panel.rows.length > 0 && base.restore_non_blank);
    if (!panel.launcher_ready) {
      base.notes.push('The launcher page did not reach a ready Start button while inspecting the save panel.');
    }
    if (!panel.panel_present) {
      base.notes.push('The launcher page did not expose a #save-games-toggle save panel in this run; in-game saves cannot be confirmed through it.');
    } else if (panel.rows.length === 0) {
      base.notes.push('The launcher save panel loaded but listed no saved games after the QuickSave console attempt; an in-game save was not observed through this path.');
    } else {
      base.notes.push('The launcher save panel listed saved games and the test selected the first row with Start to load it.');
    }
    return base;
  }

  base.notes.push('No persistence adapter is defined for this game id.');
  return base;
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
    persistence: null,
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
    for (let attempt = 1; attempt <= 3 && !changed; attempt += 1) {
      if (device === 'desktop') {
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        result.input_clicks += 1;
        await page.waitForTimeout(attempt === 1 ? 1400 : 900);
        const preInput = await shotStats(canvas.locator);
        if (preInput.buffer && isGameplayFrame(preInput.stats, minimumColors)) {
          beforeShot = preInput;
          beforeBuffer = preInput.buffer;
          result.pixel_stats_before = preInput.stats;
        }
        for (const key of keys) {
          const normalized = normalizeKey(key);
          await page.keyboard.down(normalized);
          await page.waitForTimeout(attempt === 1 ? 480 : 320);
          await page.keyboard.up(normalized);
          await page.waitForTimeout(140);
          result.keys_pressed.push(key);
        }
        await page.waitForTimeout(attempt >= 3 ? 2200 : 1300);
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

    if (device === 'desktop') {
      try {
        result.persistence = await runPersistence(page, entry, verify, device, diag);
      } catch (error) {
        result.persistence = {
          attempted: true,
          game_id: entry.game_id || entry.id,
          supported: false,
          verified: false,
          error: String((error && error.message) || error).slice(0, 300),
          notes: ['Persistence test threw an error; recorded honestly without failing the gameplay run.']
        };
      }
    }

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
        await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => {});
      }
    } catch (error) {
      // Failure screenshots stay in Playwright artifacts; the JSON evidence below is durable.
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

    if (device === 'desktop') {
      try {
        result.persistence = await runPersistence(page, entry, verify, device, diag);
      } catch (error) {
        result.persistence = {
          attempted: true,
          game_id: entry.game_id || entry.id,
          supported: false,
          verified: false,
          error: String((error && error.message) || error).slice(0, 300),
          notes: ['Persistence test threw an error; recorded honestly without failing the gameplay run.']
        };
      }
    }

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
        await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => {});
      }
    } catch (error) {
      // Failure screenshots stay in Playwright artifacts; the JSON evidence below is durable.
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

    if (device === 'desktop') {
      try {
        result.persistence = await runPersistence(page, entry, verify, device, diag);
      } catch (error) {
        result.persistence = {
          attempted: true,
          game_id: entry.game_id || entry.id,
          supported: false,
          verified: false,
          error: String((error && error.message) || error).slice(0, 300),
          notes: ['Persistence test threw an error; recorded honestly without failing the gameplay run.']
        };
      }
    }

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
        await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => {});
      }
    } catch (error) {
      // Failure screenshots stay in Playwright artifacts; the JSON evidence below is durable.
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
          await canvasLocator.screenshot({ timeout: 10_000 }).catch(() => {});
        }
      } catch (error) {
        // Failure screenshots stay in Playwright artifacts; the JSON evidence below is durable.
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
    persistence: desktop.persistence || mobile.persistence || null,
    persistence_status: (() => {
      const persistence = desktop.persistence || mobile.persistence || null;
      if (!persistence) return 'not_tested';
      if (persistence.verified === true) return 'verified';
      if (persistence.supported === true) return 'supported_not_verified';
      if (persistence.attempted === true) return 'attempted_no_supported_path';
      return 'not_tested';
    })(),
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
    test.setTimeout(2_400_000);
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

const PHONE_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

async function mobileContext(browser, viewport, deviceScaleFactor = 2) {
  return browser.newContext({
    viewport,
    screen: viewport,
    deviceScaleFactor,
    isMobile: true,
    hasTouch: true,
    locale: 'en-US',
    ignoreHTTPSErrors: true,
    userAgent: PHONE_UA
  });
}

async function measureLayout(page) {
  return page
    .evaluate(() => {
      const doc = document.documentElement;
      return {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        bodyScrollWidth: document.body ? document.body.scrollWidth : null,
        horizontal_overflow: doc.scrollWidth > window.innerWidth + 1,
        devicePixelRatio: window.devicePixelRatio,
        visibilityState: document.visibilityState
      };
    })
    .catch(() => null);
}

async function launchInContext(context, entry, device) {
  const shell = await context.newPage();
  const shellErrors = [];
  shell.on('pageerror', (error) => shellErrors.push(String((error && error.message) || error).slice(0, 400)));
  const shellUrl = `${baseUrl}/runtime/player.html?game=${encodeURIComponent(entry.id)}`;
  const response = await shell.goto(shellUrl, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await shell.locator('#launch-button').waitFor({ state: 'visible', timeout: 25_000 });
  const shellState = await shell.evaluate(() => ({
    title: document.querySelector('#game-title')?.textContent?.trim() || '',
    effective_status: document.querySelector('#effective-status')?.textContent?.trim() || '',
    runtime_url: document.querySelector('#launcher-card')?.getAttribute('data-runtime-url') || '',
    launch_enabled: !document.querySelector('#launch-button')?.disabled,
    horizontal_overflow: document.documentElement.scrollWidth > window.innerWidth + 1
  }));
  const popupPromise = context.waitForEvent('page', { timeout: 90_000 });
  let popupStatus = null;
  popupPromise
    .then((popup) => {
      popup.on('response', (popupResponse) => {
        try {
          if (popupResponse.request().isNavigationRequest() && popupResponse.frame() === popup.mainFrame()) {
            popupStatus = popupResponse.status();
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
    shell,
    shellErrors,
    shellStatus: response ? response.status() : null,
    shellState,
    popupStatus,
    gamePage
  };
}

test('runtime-shell::mobile-qa-viewports', async ({ browser }) => {
  test.setTimeout(240_000);
  const viewports = [
    { name: '390x844', width: 390, height: 844 },
    { name: '360x800', width: 360, height: 800 },
    { name: '844x390-landscape', width: 844, height: 390 }
  ];
  const evidence = { tested_at: new Date().toISOString(), viewports: [] };
  for (const viewport of viewports) {
    const context = await mobileContext(browser, { width: viewport.width, height: viewport.height });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String((error && error.message) || error).slice(0, 300)));
    const indexResponse = await page.goto(`${baseUrl}/runtime/index.html`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await expect(page.locator('#runtime-summary')).toContainText('registered');
    const indexLayout = await measureLayout(page);
    const cardCount = await page.locator('#runtime-list .runtime-item').count();
    expect(cardCount).toBe(runtimeEntries.length);

    const firstLink = page.locator('#runtime-list .runtime-item a.primary').first();
    await firstLink.tap();
    await page.locator('#launcher-card').waitFor({ state: 'visible', timeout: 20_000 });
    const playerLayout = await measureLayout(page);
    const playerUrl = page.url();
    const backResponse = await page.goBack({ waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => null);
    await page.locator('#runtime-summary').waitFor({ state: 'visible', timeout: 15_000 });
    const afterBackUrl = page.url();
    const backNavigation = {
      back_status: backResponse ? backResponse.status() : null,
      returned_to_index: /\/runtime\/index\.html$/.test(new URL(afterBackUrl).pathname),
      url: afterBackUrl
    };

    const entry = runtimeEntries[0];
    await page.goto(`${baseUrl}/runtime/player.html?game=${encodeURIComponent(entry.id)}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000
    });
    await page.locator('#launch-button').waitFor({ state: 'visible', timeout: 20_000 });
    await page.evaluate(() => {
      window.open = () => null;
    });
    await page.locator('#launch-button').tap();
    await expect(page.locator('#launch-error')).toBeVisible();
    await expect(page.locator('#launch-fallback-link')).toBeVisible();
    const fallbackHref = await page.locator('#launch-fallback-link').getAttribute('href');
    const launchState = await page.locator('#launch-section').getAttribute('data-launch-state');
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.locator('#launch-button').waitFor({ state: 'visible', timeout: 20_000 });
    const historyText = String(await page.locator('#launch-history').innerText({ timeout: 5000 }).catch(() => ''));

    evidence.viewports.push({
      passed: true,
      viewport: { width: viewport.width, height: viewport.height },
      index_http_status: indexResponse ? indexResponse.status() : null,
      index_layout: indexLayout,
      card_count: cardCount,
      player_url: playerUrl,
      player_layout: playerLayout,
      back_navigation: backNavigation,
      popup_blocked_fallback: {
        launch_state: launchState,
        fallback_href: fallbackHref
      },
      launch_history_persisted_after_reload: /last launched in this browser/i.test(historyText),
      history_text: historyText.slice(0, 200),
      page_errors: errors
    });

    expect(indexLayout && indexLayout.horizontal_overflow, `index overflow at ${viewport.name}`).toBe(false);
    expect(playerLayout && playerLayout.horizontal_overflow, `player overflow at ${viewport.name}`).toBe(false);
    expect(backNavigation.returned_to_index, `browser back returns to index at ${viewport.name}`).toBe(true);
    expect(launchState, `fallback state at ${viewport.name}`).toBe('blocked');
    expect(fallbackHref, `fallback href at ${viewport.name}`).toBe(entry.runtime_url);
    expect(/last launched in this browser/i.test(historyText), `launch history persisted at ${viewport.name}`).toBe(true);
    expect(errors, `shell page errors at ${viewport.name}`).toEqual([]);
    await context.close();
  }
  fs.mkdirSync(path.join(ROOT, 'validation', 'reports', 'aaa-mobile-qa'), { recursive: true });
  fs.writeFileSync(
    path.join(ROOT, 'validation', 'reports', 'aaa-mobile-qa', 'runtime-shell.json'),
    `${JSON.stringify({ game_id: 'runtime-shell', title: 'AIGAMERIA runtime shell', tested_at: evidence.tested_at, passed: true, viewports: evidence.viewports }, null, 2)}\n`,
    'utf8'
  );
});

for (const entry of runtimeEntries) {
  test(`${entry.id}::mobile-qa-360x800`, async ({ browser }) => {
    test.setTimeout(1_800_000);
    const verify = entry.verify;
    const gameId = entry.game_id || entry.id;
    const startedAt = Date.now();
    const context = await mobileContext(browser, { width: 360, height: 800 });
    const result = {
      game_id: gameId,
      title: entry.title,
      tested_at: new Date().toISOString(),
      viewport: { width: 360, height: 800 },
      secondary_viewport: { width: 800, height: 360 },
      device_scale_factor: 2,
      shell: null,
      passed: false,
      runtime_http_status: null,
      launcher_ready: null,
      overflow_before_rotate: null,
      overflow_after_rotate: null,
      canvas_visible: false,
      canvas_box: null,
      canvas_fits_viewport: null,
      touch_dispatched: false,
      touch_visible_change: false,
      orientation_rotated: false,
      canvas_box_after_rotate: null,
      canvas_visible_after_rotate: false,
      page_errors: [],
      console_errors: [],
      notes: [],
      duration_ms: 0
    };
    const diagHolder = { diag: null };
    try {
      const launched = await launchInContext(context, entry, 'mobile');
      result.shell = {
        http_status: launched.shellStatus,
        launch_button_enabled: launched.shellState.launch_enabled,
        horizontal_overflow: launched.shellState.horizontal_overflow,
        page_errors: launched.shellErrors
      };
      expect(launched.shellStatus, 'runtime shell HTTP status').toBe(200);
      expect(launched.shellState.launch_enabled, 'runtime launch button enabled').toBe(true);
      expect(launched.shellErrors, 'runtime shell page errors').toEqual([]);
      expect(result.shell.horizontal_overflow, 'runtime shell overflow at 360x800').toBe(false);
      expect(launched.gamePage, 'runtime shell opens the game in a top-level tab').toBeTruthy();
      const page = launched.gamePage;
      const diag = attachDiagnostics(page);
      diagHolder.diag = diag;
      await page.waitForLoadState('domcontentloaded', { timeout: 60_000 }).catch(() => {});
      result.runtime_http_status = launched.popupStatus;

      if (gameId === 'unreal-tournament' || gameId === 'unreal-tournament-2004') {
        const startButton = page.locator(verify.start_button || '#start-btn').first();
        result.launcher_ready = await waitVisible(startButton, 240_000);
        result.overflow_before_rotate = await measureLayout(page);
        if (result.overflow_before_rotate) {
          result.touch_dispatched = await touchHoldTap(page, 40, 40, 140);
        }
        await page.setViewportSize({ width: 800, height: 360 }).catch(() => {});
        await page.waitForTimeout(900);
        result.overflow_after_rotate = await measureLayout(page);
        result.orientation_rotated = true;
        result.notes.push(
          'The Unreal Tournament runtime URLs are the launcher pages; this 360x800 QA checks the launcher at both orientations. The real in-game touch run is recorded at 390x844/844x390 in the real-playability evidence.'
        );
        expect(result.launcher_ready, 'Unreal launcher Start button visible at 360x800').toBe(true);
      } else {
        if (gameId === 'max-payne' || gameId === 'max-payne-2') {
          await navigateGame(page, verify.start_url || verify.url, 120_000, result.runtime_http_status).catch(() => {});
        }
        const canvas = await waitForCanvas(page, verify.canvas || 'canvas', gameId === 'prince-of-persia' ? 90_000 : 240_000);
        result.canvas_visible = Boolean(canvas);
        result.overflow_before_rotate = await measureLayout(page);
        if (canvas) {
          const box = (await canvas.locator.boundingBox().catch(() => null)) || canvas.box;
          result.canvas_box = box
            ? { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) }
            : null;
          if (box) {
            result.canvas_fits_viewport = box.x >= -1 && box.y >= -1 && box.width <= 361 && box.height <= 801;
            const before = await shotStats(canvas.locator);
            const centerX = box.x + box.width / 2;
            const centerY = box.y + box.height / 2;
            const touched = await touchHoldTap(page, centerX, centerY, 170);
            result.touch_dispatched = Boolean(touched);
            await page.waitForTimeout(1200);
            const after = await shotStats(canvas.locator);
            result.touch_visible_change = Boolean(before.buffer && after.buffer && !before.buffer.equals(after.buffer));
          }
        }
        await page.setViewportSize({ width: 800, height: 360 }).catch(() => {});
        await page.waitForTimeout(1000);
        result.overflow_after_rotate = await measureLayout(page);
        result.orientation_rotated = true;
        if (canvas) {
          const rotatedBox = await canvas.locator.boundingBox().catch(() => null);
          result.canvas_box_after_rotate = rotatedBox
            ? { x: Math.round(rotatedBox.x), y: Math.round(rotatedBox.y), width: Math.round(rotatedBox.width), height: Math.round(rotatedBox.height) }
            : null;
          const rotatedShot = await shotStats(canvas.locator);
          result.canvas_visible_after_rotate = Boolean(rotatedShot.buffer && rotatedShot.stats);
        }
        if (!result.canvas_visible) result.notes.push('Canvas was not visible at 360x800 within the timeout.');
        if (result.canvas_visible && !result.touch_visible_change) {
          result.notes.push('A real touch was dispatched, but no visible canvas change was detected at 360x800 in this run.');
        }
        expect(result.canvas_visible, 'canvas visible on the game page at 360x800').toBe(true);
        expect(result.touch_dispatched, 'touch dispatched to the game page at 360x800').toBe(true);
        expect(result.overflow_before_rotate && result.overflow_before_rotate.horizontal_overflow, `${gameId} horizontal overflow at 360x800`).not.toBe(true);
        expect(result.overflow_after_rotate && result.overflow_after_rotate.horizontal_overflow, `${gameId} horizontal overflow at 800x360`).not.toBe(true);
      }
      result.passed = true;
    } catch (error) {
      result.error = String((error && error.message) || error).split('\n')[0].slice(0, 500);
      throw error;
    } finally {
      if (diagHolder.diag) {
        result.page_errors = diagHolder.diag.pageErrors;
        result.console_errors = diagHolder.diag.consoleErrors.slice(0, 20);
      }
      result.duration_ms = Date.now() - startedAt;
      fs.mkdirSync(path.join(ROOT, 'validation', 'reports', 'aaa-mobile-qa'), { recursive: true });
      fs.writeFileSync(
        path.join(ROOT, 'validation', 'reports', 'aaa-mobile-qa', `${gameId}.json`),
        `${JSON.stringify(result, null, 2)}\n`,
        'utf8'
      );
      await context.close().catch(() => {});
    }
  });
}

function parsePresentCadence(log) {
  const text = String(log || '');
  const events = [];
  const pattern = /d3d8 Present (\d+): (\d+)x(\d+) at ([0-9.]+) s/g;
  let match = pattern.exec(text);
  while (match) {
    events.push({
      count: Number(match[1]),
      width: Number(match[2]),
      height: Number(match[3]),
      seconds: Number(match[4])
    });
    match = pattern.exec(text);
  }
  if (events.length === 0) return { events_found: 0, cadence_fps: null, resolutions: [] };
  const first = events[0];
  const last = events[events.length - 1];
  const deltaSeconds = last.seconds - first.seconds;
  const deltaCount = last.count - first.count;
  return {
    events_found: events.length,
    first,
    last,
    cadence_fps:
      deltaSeconds > 0 && deltaCount > 0 ? Math.round((deltaCount / deltaSeconds) * 10) / 10 : null,
    resolutions: [...new Set(events.map((event) => `${event.width}x${event.height}`))]
  };
}

async function readRendererInfo(page) {
  return page
    .evaluate(() => {
      const out = {
        webgl: false,
        version: null,
        vendor: null,
        renderer: null,
        unmasked_vendor: null,
        unmasked_renderer: null,
        hardware_concurrency: navigator.hardwareConcurrency ?? null,
        device_memory: navigator.deviceMemory ?? null,
        user_agent: navigator.userAgent,
        device_pixel_ratio: window.devicePixelRatio,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        visibility_state: document.visibilityState
      };
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return out;
        out.webgl = true;
        out.version = gl.getParameter(gl.VERSION);
        out.vendor = gl.getParameter(gl.VENDOR);
        out.renderer = gl.getParameter(gl.RENDERER);
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        if (debug) {
          out.unmasked_vendor = gl.getParameter(debug.UNMASKED_VENDOR_WEBGL);
          out.unmasked_renderer = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
        }
      } catch (error) {
        out.error = String((error && error.message) || error).slice(0, 200);
      }
      return out;
    })
    .catch((error) => ({ error: String((error && error.message) || error).slice(0, 200) }));
}

function withQuery(url, query) {
  const next = new URL(url);
  for (const [key, value] of Object.entries(query)) next.searchParams.set(key, value);
  return next.toString();
}

async function measurePerformanceVariant(page, context, variant) {
  const diag = attachDiagnostics(page);
  const entry = {
    id: variant.id,
    description: variant.description,
    url: variant.url,
    viewport: null,
    http_status: null,
    final_url: null,
    boot_cleared: false,
    canvas_visible: false,
    gameplay_frame_visible: false,
    raf_fps: null,
    engine_present: null,
    visible_canvas_updates: null,
    input_to_visible_change_ms: null,
    input_visible_change: false,
    storage: null,
    renderer: null,
    page_errors: [],
    console_error_count: 0,
    duration_ms: 0
  };
  const startedAt = Date.now();
  try {
    if (variant.viewport) {
      await page.setViewportSize(variant.viewport).catch(() => {});
      await page.waitForTimeout(500);
    }
    if (variant.init) await variant.init(page);
    const response = await page.goto(variant.url, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    entry.http_status = response ? response.status() : null;
    entry.final_url = page.url();
    entry.viewport = page.viewportSize();
    entry.renderer = await readRendererInfo(page);
    const bootSelector = variant.verify.boot_selector || '#boot';
    const bootDeadline = Date.now() + (variant.boot_timeout_ms || 420_000);
    while (Date.now() < bootDeadline) {
      if (page.isClosed()) break;
      entry.boot_cleared = await page
        .evaluate((selector) => {
          const element = document.querySelector(selector);
          if (!element) return true;
          const style = getComputedStyle(element);
          return (
            Boolean(element.hidden) ||
            element.classList.contains('off') ||
            style.display === 'none' ||
            style.visibility === 'hidden' ||
            Number(style.opacity) < 0.05
          );
        }, bootSelector)
        .catch(() => false);
      if (entry.boot_cleared) break;
      await page.waitForTimeout(1000);
    }
    entry.boot_elapsed_ms = Date.now() - startedAt;
    const canvas = await waitForCanvas(page, variant.verify.canvas || '#screen', 60_000);
    entry.canvas_visible = Boolean(canvas);
    if (!canvas) {
      entry.note = 'The game canvas was not visible after boot within 60 s.';
      return entry;
    }
    const box = (await canvas.locator.boundingBox().catch(() => null)) || canvas.box;
    entry.canvas_box = box
      ? { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) }
      : null;

    const frameDeadline = Date.now() + (variant.frame_timeout_ms || 240_000);
    let baseShot = null;
    while (Date.now() < frameDeadline) {
      const shot = await shotStats(canvas.locator);
      if (shot.buffer && isGameplayFrame(shot.stats, 500)) {
        baseShot = shot;
        break;
      }
      await page.waitForTimeout(1500);
    }
    entry.gameplay_frame_visible = Boolean(baseShot);
    entry.pixel_stats = baseShot ? baseShot.stats : null;
    if (!baseShot) entry.note = 'No non-blank gameplay frame appeared before the frame timeout.';

    entry.raf_fps = await measureFps(page, 3000);

    const updates = { samples: 0, changed: 0, interval_ms: 350, window_ms: 0, changed_ratio: null };
    const updateStart = Date.now();
    let previous = await shotStats(canvas.locator);
    for (let index = 0; index < 6; index += 1) {
      await page.waitForTimeout(updates.interval_ms);
      const current = await shotStats(canvas.locator);
      updates.samples += 1;
      if (previous.buffer && current.buffer && !previous.buffer.equals(current.buffer)) updates.changed += 1;
      previous = current;
    }
    updates.window_ms = Date.now() - updateStart;
    updates.changed_ratio = updates.samples > 0 ? Math.round((updates.changed / updates.samples) * 1000) / 1000 : null;
    entry.visible_canvas_updates = updates;

    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2).catch(() => {});
      await page.waitForTimeout(500);
      const beforeInput = await shotStats(canvas.locator);
      const inputStart = Date.now();
      await page.keyboard.down('w').catch(() => {});
      let inputLatency = null;
      const latencyDeadline = Date.now() + 4000;
      while (Date.now() < latencyDeadline) {
        await page.waitForTimeout(150);
        const current = await shotStats(canvas.locator);
        if (beforeInput.buffer && current.buffer && !beforeInput.buffer.equals(current.buffer)) {
          inputLatency = Date.now() - inputStart;
          break;
        }
      }
      await page.keyboard.up('w').catch(() => {});
      entry.input_to_visible_change_ms = inputLatency;
      entry.input_visible_change = inputLatency !== null;
    }

    const log = (await readStatusText(page, variant.verify).catch(() => '')).slice(-4000);
    entry.engine_log_excerpt = log;
    entry.engine_present = parsePresentCadence(log);
    entry.storage = await readStorage(page);
    return entry;
  } catch (error) {
    entry.error = String((error && error.message) || error).split('\n')[0].slice(0, 400);
    return entry;
  } finally {
    entry.page_errors = diag.pageErrors;
    entry.console_error_count = diag.consoleErrors.length;
    entry.duration_ms = Date.now() - startedAt;
    await page.close().catch(() => {});
  }
}

test('max-payne::mobile-performance-diagnostics', async ({ browser }) => {
  test.setTimeout(2_400_000);
  const entry = runtimeEntries.find((item) => item.id === 'max-payne');
  const verify = entry.verify;
  const startUrl = verify.start_url || verify.url;
  const testedAt = new Date().toISOString();
  const variants = [];

  const phoneContext = await mobileContext(browser, { width: 390, height: 844 }, 2);
  try {
    const baselinePage = await phoneContext.newPage();
    variants.push(
      await measurePerformanceVariant(baselinePage, phoneContext, {
        id: 'phone_390x844_dpr2_baseline',
        description: 'Phone profile 390x844, DPR 2, game default renderer/profile (the same profile as the recorded mobile evidence).',
        url: startUrl,
        viewport: { width: 390, height: 844 },
        boot_timeout_ms: 300_000,
        frame_timeout_ms: 25_000,
        verify
      })
    );
    const landscapePage = await phoneContext.newPage();
    variants.push(
      await measurePerformanceVariant(landscapePage, phoneContext, {
        id: 'phone_844x390_dpr2_landscape',
        description: 'Phone landscape 844x390, DPR 2, game default renderer/profile.',
        url: startUrl,
        viewport: { width: 844, height: 390 },
        boot_timeout_ms: 150_000,
        frame_timeout_ms: 120_000,
        verify
      })
    );
    const webgl2Page = await phoneContext.newPage();
    variants.push(
      await measurePerformanceVariant(webgl2Page, phoneContext, {
        id: 'phone_390x844_dpr2_webgl2_compat',
        description: 'Phone profile 390x844, DPR 2, sessionStorage mp.forceWebGL2=1 (the project compatibility toggle that reloads on WebGL 2).',
        url: startUrl,
        viewport: { width: 390, height: 844 },
        init: async (page) => {
          await page.addInitScript(() => {
            try {
              sessionStorage.setItem('mp.forceWebGL2', '1');
            } catch (error) {
              // storage may be unavailable
            }
          });
        },
        boot_timeout_ms: 150_000,
        frame_timeout_ms: 25_000,
        verify
      })
    );
    const ultralitePage = await phoneContext.newPage();
    variants.push(
      await measurePerformanceVariant(ultralitePage, phoneContext, {
        id: 'phone_390x844_dpr2_ultralite_profile',
        description: 'Phone profile 390x844, DPR 2, ?profile=ultralite (384 MB, RN_QUALITY=0, RN_NPRE=1).',
        url: withQuery(startUrl, { profile: 'ultralite' }),
        viewport: { width: 390, height: 844 },
        boot_timeout_ms: 150_000,
        frame_timeout_ms: 25_000,
        verify
      })
    );
  } finally {
    await phoneContext.close().catch(() => {});
  }

  const dpr1Context = await mobileContext(browser, { width: 390, height: 844 }, 1);
  try {
    const dpr1Page = await dpr1Context.newPage();
    variants.push(
      await measurePerformanceVariant(dpr1Page, dpr1Context, {
        id: 'phone_390x844_dpr1',
        description: 'Phone profile 390x844 at deviceScaleFactor 1 (quarter of the DPR-2 canvas pixels).',
        url: startUrl,
        viewport: { width: 390, height: 844 },
        boot_timeout_ms: 180_000,
        frame_timeout_ms: 25_000,
        verify
      })
    );
  } finally {
    await dpr1Context.close().catch(() => {});
  }

  const desktopContext = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    locale: 'en-US',
    ignoreHTTPSErrors: true
  });
  try {
    const desktopPage = await desktopContext.newPage();
    variants.push(
      await measurePerformanceVariant(desktopPage, desktopContext, {
        id: 'desktop_1280x720_dpr1_reference',
        description: 'Desktop context 1280x720, DPR 1, keyboard/mouse reference in the same CI browser.',
        url: startUrl,
        viewport: { width: 1280, height: 720 },
        verify
      })
    );
  } finally {
    await desktopContext.close().catch(() => {});
  }

  const byId = new Map(variants.map((variant) => [variant.id, variant]));
  const baseline = byId.get('phone_390x844_dpr2_baseline');
  const dpr1 = byId.get('phone_390x844_dpr1');
  const desktop = byId.get('desktop_1280x720_dpr1_reference');
  const ultralite = byId.get('phone_390x844_dpr2_ultralite_profile');
  const webgl2 = byId.get('phone_390x844_dpr2_webgl2_compat');
  const baselineFps = baseline && baseline.raf_fps ? baseline.raf_fps.fps : null;
  const baselinePresent = baseline && baseline.engine_present ? baseline.engine_present.cadence_fps : null;
  const desktopFps = desktop && desktop.raf_fps ? desktop.raf_fps.fps : null;
  const rendererText = [baseline?.renderer?.unmasked_renderer, desktop?.renderer?.unmasked_renderer]
    .filter(Boolean)
    .join(' ');
  const softwareRenderer = /swiftshader|llvmpipe|software/i.test(rendererText);
  let classification = 'measurement_incomplete';
  const observations = [];
  if (baselineFps !== null) {
    if (softwareRenderer) {
      classification = 'software_rendering_limited_phone_profile';
      observations.push(
        `Both measured contexts used the software renderer (${rendererText}); the phone baseline rAF rate was ${baselineFps} fps and the desktop reference measured ${desktopFps ?? 'not measured'} fps in this run under concurrent CI test load. Desktop playability is verified separately by the real-playability run in this CI job; see validation/reports/aaa-evidence/max-payne.json for that run's recorded FPS (FPS varies with SwiftShader load). This phone result is a SwiftShader software-rendering measurement, not hardware-phone performance.`
      );
    } else if (desktopFps !== null && desktopFps >= 45 && baselineFps <= 15) {
      classification = 'software_rendering_limited_phone_profile';
      observations.push(
        'The desktop context reached a high rAF rate while the phone baseline ran at a low rAF rate in the same CI browser; the phone result is classified as software-rendering/phone-profile limited, not as proof of hardware-phone performance.'
      );
    } else if (baselineFps <= 15) {
      classification = 'low_frame_rate_in_ci_browser';
      observations.push('The phone baseline ran at 15 fps or lower in the CI browser; no hardware-phone claim is made.');
    } else {
      classification = 'measured_phone_frame_rate_ok_in_ci';
      observations.push('The phone baseline rAF rate was 15 fps or higher in this CI browser run.');
    }
  } else {
    observations.push('The baseline rAF measurement is missing; no performance classification is claimed.');
  }
  if (baselinePresent !== null && baselineFps !== null) {
    observations.push(
      `Phone baseline: rAF ${baselineFps} fps; engine Present cadence ${baselinePresent} fps at ${(baseline.engine_present.resolutions || []).join(', ') || 'unknown resolution'}.`
    );
  }
  if (dpr1 && dpr1.raf_fps && dpr1.raf_fps.fps !== null && baselineFps !== null) {
    observations.push(
      `DPR 1 measured ${dpr1.raf_fps.fps} fps (Present ${dpr1.engine_present?.cadence_fps ?? 'n/a'} fps at ${(dpr1.engine_present?.resolutions || []).join(', ') || 'unknown'}) against the DPR 2 baseline ${baselineFps} fps.`
    );
  }
  if (ultralite && ultralite.raf_fps && ultralite.raf_fps.fps !== null && baselineFps !== null) {
    observations.push(
      `?profile=ultralite measured ${ultralite.raf_fps.fps} fps (Present ${ultralite.engine_present?.cadence_fps ?? 'n/a'} fps at ${(ultralite.engine_present?.resolutions || []).join(', ') || 'unknown'}) against the DPR 2 baseline ${baselineFps} fps.`
    );
  }
  if (webgl2 && webgl2.raf_fps && webgl2.raf_fps.fps !== null && baselineFps !== null) {
    observations.push(`WebGL 2 compatibility mode (mp.forceWebGL2=1) measured ${webgl2.raf_fps.fps} fps against the DPR 2 baseline ${baselineFps} fps.`);
  }
  if (baseline && baseline.gameplay_frame_visible === false) {
    observations.push(
      'The 390x844 portrait phone profile did not show a non-blank gameplay frame (the game switches its phone layout to landscape); portrait rAF/Present numbers are still measured from the running page, and the 844x390 landscape variant and the 390x844/844x390 real-playability mobile run carry the visible gameplay-frame evidence.'
    );
  }

  const report = {
    game_id: 'max-payne',
    title: 'Max Payne',
    measured_at: testedAt,
    tested_url: startUrl,
    classification,
    hardware_phone_verified: false,
    ci_environment_note:
      'Measured in headless Chromium on the GitHub Actions runner. The CI Chromium launch uses --enable-unsafe-swiftshader; read renderer.unmasked_renderer in each variant to see which renderer was actually used. A hardware phone device is not exercised; phone playability performance is classified separately from desktop.',
    variants_measured: variants.map((variant) => variant.id),
    observations,
    variants
  };
  fs.mkdirSync(path.join(ROOT, 'validation', 'reports', 'aaa-mobile-performance'), { recursive: true });
  fs.writeFileSync(
    path.join(ROOT, 'validation', 'reports', 'aaa-mobile-performance', 'max-payne.json'),
    `${JSON.stringify(report, null, 2)}\n`,
    'utf8'
  );

  expect(baseline && baseline.canvas_visible, 'baseline phone canvas visible').toBe(true);
  expect(desktop && desktop.canvas_visible, 'desktop reference canvas visible').toBe(true);
  expect(baseline && baseline.raf_fps && baseline.raf_fps.measured, 'baseline rAF FPS measured').toBe(true);
  expect(desktop && desktop.raf_fps && desktop.raf_fps.measured, 'desktop reference rAF FPS measured').toBe(true);
});
