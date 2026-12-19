import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';
import { ROOT, writeJson, todayUTC, nowISO } from './lib.mjs';

// Independent repeated Chromium audit for the three probes that showed
// instability in PR #7:
//   - javascript-pong: blank Canvas sample in one run
//   - js13k-2026-unifrost: 180 s timeout in one run
//   - js13k-2026-suupaa-yunikoon: 180 s timeout in one run
//
// This script is evidence collection only. It never changes catalog statuses.
// It records page errors, browser console errors, failed network requests,
// HTTP error responses, non-blank rendering, real click/key input effects and
// per-run durations with explicit per-run timeouts.

const OUT = 'validation/reports/pc-stability-audit.json';
const TIMEOUTS = [];
const GENERIC_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter', 'KeyW', 'KeyA', 'KeyS', 'KeyD', '1', 'KeyZ', 'KeyX'];

const TARGETS = [
  {
    game_id: 'javascript-pong',
    port_index: 0,
    url: 'https://jakesgordon.com/games/pong',
    runs: 5,
    wait_until: 'load',
    click_texts: [],
    keys: ['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS', '1', 'KeyZ', 'KeyX'],
    timeout_ms: 120_000,
    note: 'Pong starts its render loop after press1.png, press2.png and winner.png load; the audit waits for load and records failed requests.'
  },
  {
    game_id: 'js13k-2026-unifrost',
    port_index: 0,
    url: 'https://play.js13kgames.com/unifrost/',
    runs: 2,
    wait_until: 'domcontentloaded',
    click_texts: ['CLICK TO PLAY'],
    keys: GENERIC_KEYS,
    timeout_ms: 240_000,
    note: '3D WebGL js13k entry; the audit allows up to 240 s and records the full failure mode.'
  },
  {
    game_id: 'js13k-2026-suupaa-yunikoon',
    port_index: 0,
    url: 'https://play.js13kgames.com/suupaa-yunikoon/',
    runs: 2,
    wait_until: 'domcontentloaded',
    click_texts: ['click to begin'],
    keys: GENERIC_KEYS,
    timeout_ms: 240_000,
    note: 'Full-window js13k entry; the audit allows up to 240 s and records the full failure mode.'
  }
];

function plain(value) {
  return String(value == null ? '' : value).replace(/\u001b\[[0-9;]*m/g, '').slice(0, 700);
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
    unique_colors: samples.size,
    non_dominant_fraction: Math.round((1 - dominantFraction) * 10_000) / 10_000
  };
}

function nonBlank(stats) {
  if (!stats) return false;
  return (stats.unique_colors >= 3 && stats.non_dominant_fraction >= 0.0005)
    || stats.unique_colors >= 15
    || stats.non_dominant_fraction >= 0.02;
}

async function findSurface(page) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      if (frame.isDetached()) continue;
      let count = 0;
      try {
        count = await frame.locator('canvas').count();
      } catch {
        continue;
      }
      let best = null;
      for (let index = 0; index < Math.min(count, 8); index += 1) {
        const locator = frame.locator('canvas').nth(index);
        let box = null;
        try {
          box = await locator.boundingBox();
        } catch {
          box = null;
        }
        if (!box || box.width < 90 || box.height < 80) continue;
        const area = box.width * box.height;
        if (!best || area > best.area) best = { locator, box, area };
      }
      if (best) return best;
    }
    await page.waitForTimeout(500);
  }
  return null;
}

async function clickText(page, text) {
  const regex = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  for (const frame of page.frames()) {
    if (frame.isDetached()) continue;
    try {
      const target = frame.locator('button, [role="button"], a, input[type="button"], input[type="submit"]').filter({ hasText: regex });
      if ((await target.count()) > 0) {
        await target.first().click({ timeout: 5_000 });
        return true;
      }
    } catch {
      // A frame can navigate while searching.
    }
  }
  return false;
}

async function runOnce(browser, target, runIndex) {
  const startedAt = Date.now();
  const record = {
    game_id: target.game_id,
    port_index: target.port_index,
    run_index: runIndex,
    url: target.url,
    wait_until: target.wait_until,
    note: target.note,
    timeout_ms: target.timeout_ms,
    status: 'running',
    http_status: null,
    final_url: null,
    surface: null,
    non_blank: false,
    pixel_stats: null,
    loading_clear_text_seen: null,
    click_text_performed: false,
    input_performed: false,
    effect_observed: false,
    screenshot_changed: false,
    text_changed: false,
    page_errors: [],
    console_errors: [],
    failed_requests: [],
    bad_responses: [],
    error: null,
    duration_ms: null
  };
  let context = null;
  let timer = null;
  let timeoutReject = null;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutReject = reject;
    timer = setTimeout(() => reject(new Error(`audit_timeout_${target.timeout_ms}ms`)), target.timeout_ms);
  });
  const work = (async () => {
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      locale: 'en-US',
      ignoreHTTPSErrors: true
    });
    const page = await context.newPage();
    page.setDefaultTimeout(30_000);
    page.on('pageerror', (error) => record.page_errors.push(plain(error.message || error)));
    page.on('console', (message) => {
      if (message.type() === 'error') record.console_errors.push(plain(message.text()));
    });
    page.on('requestfailed', (request) => {
      record.failed_requests.push({
        url: request.url().slice(0, 500),
        method: request.method(),
        resource_type: request.resourceType(),
        error: plain(request.failure()?.errorText || 'request failed')
      });
    });
    page.on('response', (response) => {
      if (response.status() >= 400) {
        record.bad_responses.push({ url: response.url().slice(0, 500), status: response.status() });
      }
    });
    const response = await page.goto(target.url, { waitUntil: target.wait_until, timeout: 90_000 });
    record.http_status = response?.status() ?? null;
    record.final_url = page.url();
    await page.waitForTimeout(1_200);
    for (const text of target.click_texts) {
      if (await clickText(page, text)) record.click_text_performed = true;
      await page.waitForTimeout(600);
    }
    const surface = await findSurface(page);
    if (!surface) throw new Error('No visible Canvas surface at least 90x80 matched');
    record.surface = { width: Math.round(surface.box.width), height: Math.round(surface.box.height) };
    let shot = null;
    let stats = null;
    for (let attempt = 0; attempt < 15; attempt += 1) {
      try {
        shot = await surface.locator.screenshot({ timeout: 20_000 });
        stats = analyzePng(shot);
      } catch (error) {
        record.error = `screenshot: ${plain(error.message || error)}`;
        stats = null;
        shot = null;
      }
      if (nonBlank(stats)) break;
      await page.waitForTimeout(1_000);
    }
    record.pixel_stats = stats;
    record.non_blank = nonBlank(stats);
    if (!record.non_blank) {
      record.status = 'blank';
      return record;
    }
    const beforeShot = shot;
    let beforeText = '';
    try {
      beforeText = await page.locator('body').innerText({ timeout: 10_000 });
    } catch {
      beforeText = '';
    }
    const centerX = surface.box.x + surface.box.width / 2;
    const centerY = surface.box.y + surface.box.height / 2;
    await page.mouse.click(centerX, centerY);
    await page.waitForTimeout(1_200);
    record.input_performed = true;
    for (const key of target.keys) {
      const normalized = key.startsWith('Key') ? key.slice(3).toLowerCase() : key;
      await page.keyboard.down(normalized);
      await page.waitForTimeout(90);
      await page.keyboard.up(normalized);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(2_000);
    let afterShot = null;
    try {
      afterShot = await surface.locator.screenshot({ timeout: 20_000 });
    } catch (error) {
      record.error = `after_input_screenshot: ${plain(error.message || error)}`;
    }
    let afterText = '';
    try {
      afterText = await page.locator('body').innerText({ timeout: 10_000 });
    } catch {
      afterText = '';
    }
    record.screenshot_changed = Boolean(beforeShot && afterShot && !beforeShot.equals(afterShot));
    record.text_changed = beforeText !== afterText;
    record.effect_observed = record.screenshot_changed || record.text_changed;
    record.status = record.effect_observed ? 'passed' : 'no_input_effect';
    record.updated_at = nowISO();
    return record;
  })();

  work.catch((error) => {
    record.error = plain(error.message || error);
  });
  try {
    await Promise.race([work, timeoutPromise]);
  } catch (error) {
    record.error = plain(error.message || error);
  } finally {
    clearTimeout(timer);
    record.duration_ms = Date.now() - startedAt;
    if (!record.status || record.status === 'running') record.status = 'error';
    if (!record.non_blank && record.status === 'error' && record.surface) record.status = record.error?.includes('timeout') ? 'timeout' : 'error';
    if (context) await context.close().catch(() => {});
  }
  return record;
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--no-sandbox',
      '--disable-dev-shm-usage'
    ]
  });
  const startedAt = nowISO();
  const results = [];
  try {
    for (const target of TARGETS) {
      for (let runIndex = 1; runIndex <= target.runs; runIndex += 1) {
        const record = await runOnce(browser, target, runIndex);
        results.push(record);
        console.log(`STABILITY_AUDIT ${JSON.stringify({
          game_id: record.game_id,
          run_index: record.run_index,
          status: record.status,
          non_blank: record.non_blank,
          effect_observed: record.effect_observed,
          duration_ms: record.duration_ms,
          page_errors: record.page_errors.length,
          console_errors: record.console_errors.length,
          failed_requests: record.failed_requests.length,
          bad_responses: record.bad_responses.length,
          error: record.error
        })}`);
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
  const groups = TARGETS.map((target) => {
    const rows = results.filter((row) => row.game_id === target.game_id);
    return {
      game_id: target.game_id,
      url: target.url,
      runs: rows.length,
      passed: rows.filter((row) => row.status === 'passed').length,
      blank: rows.filter((row) => row.status === 'blank').length,
      timeout: rows.filter((row) => row.status === 'timeout').length,
      errors: rows.filter((row) => row.status === 'error' || row.status === 'no_input_effect').length,
      page_error_runs: rows.filter((row) => row.page_errors.length > 0).length,
      console_error_runs: rows.filter((row) => row.console_errors.length > 0).length,
      failed_request_runs: rows.filter((row) => row.failed_requests.length > 0).length,
      bad_response_runs: rows.filter((row) => row.bad_responses.length > 0).length
    };
  });
  const report = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    date: todayUTC(),
    started_at: startedAt,
    script: 'scripts/audit-probe-stability.mjs',
    policy: 'Independent repeated Chromium audit. This file is evidence only and never changes catalog verification statuses.',
    targets: TARGETS.map(({ game_id, port_index, url, runs, wait_until, timeout_ms, note }) => ({ game_id, port_index, url, runs, wait_until, timeout_ms, note })),
    groups,
    results
  };
  await writeJson(OUT, report);
  console.log(JSON.stringify({ output: OUT, groups }, null, 2));
}

main().catch(async (error) => {
  const fallback = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    date: todayUTC(),
    script: 'scripts/audit-probe-stability.mjs',
    error: plain(error.message || error)
  };
  try {
    await fs.mkdir(path.join(ROOT, 'validation/reports'), { recursive: true });
    await writeJson(OUT, fallback);
  } catch {
    // best effort
  }
  console.error('[pc-stability-audit] failed:', error);
  process.exit(1);
});
