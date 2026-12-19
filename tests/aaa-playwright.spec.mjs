import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const ROOT = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog', 'aaa-discovery.json'), 'utf8'));
const verifyEntries = (manifest.games || []).filter((game) => game.verify && game.verify.url);
const evidenceDirRel = 'validation/reports/aaa-evidence';
const evidenceDir = path.join(ROOT, evidenceDirRel);

function normalizeKey(key) {
  if (typeof key === 'string' && /^Key[A-Z]$/.test(key)) return key.slice(3).toLowerCase();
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
  return Boolean(pixelStats && (
    (pixelStats.unique_colors >= 3 && pixelStats.non_dominant_fraction >= 0.0005) ||
    pixelStats.unique_colors >= 15 ||
    pixelStats.non_dominant_fraction >= 0.02
  ));
}

async function waitForCanvas(page, selector, timeoutMs) {
  const locator = page.locator(selector).first();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if (await locator.isVisible()) {
        const box = await locator.boundingBox();
        if (box && box.width >= 64 && box.height >= 64) return { locator, box };
      }
    } catch {
      // The page can still be replacing the canvas while the engine boots.
    }
    await page.waitForTimeout(500);
  }
  return null;
}

async function screenshotCanvas(locator) {
  try {
    return await locator.screenshot({ timeout: 20_000 });
  } catch {
    return null;
  }
}

async function readOutputText(page) {
  const output = page.locator('#output');
  try {
    if ((await output.count()) > 0) {
      const value = await output.first().inputValue({ timeout: 2_000 });
      if (value) return value;
    }
  } catch {
    // Fall back to text content below.
  }
  try {
    return await output.first().innerText({ timeout: 2_000 });
  } catch {
    return '';
  }
}

for (const entry of verifyEntries) {
  test(`${entry.id}::aaa`, async ({ page }, testInfo) => {
    test.setTimeout(360_000);
    const verify = entry.verify;
    const evidencePath = path.join(evidenceDir, `${entry.id}.json`);
    const startedAt = Date.now();
    const pageErrors = [];
    const consoleErrors = [];
    const failedRequests = [];
    const evidence = {
      game_id: entry.id,
      title: entry.title,
      manifest_status: entry.status,
      url: verify.url,
      final_url: null,
      viewport: page.viewportSize(),
      tested_at: null,
      age_checkbox_checked: false,
      start_button_enabled: false,
      start_clicked: false,
      canvas_selector: verify.canvas,
      canvas_visible: false,
      canvas_visible_after: false,
      canvas_box: null,
      non_blank: false,
      pixel_stats_before: null,
      pixel_stats_after: null,
      screenshot_changed: false,
      input_performed: false,
      input_clicks: 0,
      keys_pressed: [],
      engine_log_excerpt: '',
      http_status: null,
      page_errors: pageErrors,
      console_errors: [],
      console_error_count: 0,
      failed_requests: [],
      failed_request_count: 0,
      passed: false,
      failure_reason: null,
      duration_ms: 0
    };

    page.on('pageerror', (error) => {
      pageErrors.push(String(error.message || error).slice(0, 700));
    });
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 500));
    });
    page.on('requestfailed', (request) => {
      const failure = request.failure();
      failedRequests.push({
        url: request.url().slice(0, 500),
        error: failure?.errorText || 'request failed'
      });
    });

    let failureReason = null;
    let beforeShot = null;
    let afterShot = null;

    try {
      let response;
      try {
        response = await page.goto(verify.url, { waitUntil: 'domcontentloaded', timeout: 90_000 });
      } catch (error) {
        throw new Error(`Navigation failed for ${verify.url}: ${String(error.message || error).split('\n')[0]}`);
      }
      evidence.http_status = response?.status() ?? null;
      if (evidence.http_status !== null && evidence.http_status >= 400) {
        throw new Error(`HTTP ${evidence.http_status} from ${verify.url}`);
      }

      // The pages default to touch-only controls on touch devices. This test uses a desktop
      // mouse and keyboard so a changing canvas is attributable to real keyboard/mouse input.
      const touch = page.locator('#touchCheckBox');
      if ((await touch.count()) > 0) {
        try {
          if (await touch.isChecked()) await touch.uncheck({ timeout: 5_000 });
        } catch {
          try {
            await touch.click({ force: true, timeout: 5_000 });
          } catch {
            // The setting is optional; the keyboard probe still runs.
          }
        }
      }

      const age = page.locator(verify.age).first();
      await age.waitFor({ state: 'visible', timeout: 30_000 });
      try {
        await age.check({ timeout: 10_000 });
      } catch {
        await age.click({ force: true, timeout: 10_000 });
      }
      evidence.age_checkbox_checked = await age.isChecked().catch(() => false);
      if (!evidence.age_checkbox_checked && /^#[A-Za-z0-9_-]+$/.test(verify.age)) {
        try {
          await page.locator(`label[for="${verify.age.slice(1)}"]`).first().click({ timeout: 5_000 });
        } catch {
          // Keep the failed checkbox state for the evidence record.
        }
        evidence.age_checkbox_checked = await age.isChecked().catch(() => false);
      }
      if (!evidence.age_checkbox_checked) {
        throw new Error('The age checkbox could not be checked with a real pointer click.');
      }

      const start = page.locator(verify.start).first();
      await expect(start).toBeEnabled({ timeout: 20_000 });
      evidence.start_button_enabled = true;
      await start.click({ timeout: 10_000 });
      evidence.start_clicked = true;

      const canvas = await waitForCanvas(page, verify.canvas, 150_000);
      if (!canvas) {
        evidence.engine_log_excerpt = (await readOutputText(page)).slice(-1500);
        throw new Error(`Canvas ${verify.canvas} did not become visible within 150s after starting ${verify.url}`);
      }
      evidence.canvas_visible = true;
      evidence.canvas_box = {
        x: Math.round(canvas.box.x),
        y: Math.round(canvas.box.y),
        width: Math.round(canvas.box.width),
        height: Math.round(canvas.box.height)
      };

      let beforeStats = null;
      let nonBlank = false;
      const blankDeadline = Date.now() + 90_000;
      while (Date.now() < blankDeadline) {
        beforeShot = await screenshotCanvas(canvas.locator);
        if (beforeShot) {
          try {
            beforeStats = analyzePng(beforeShot);
          } catch {
            beforeStats = null;
          }
          if (isNonBlank(beforeStats)) {
            nonBlank = true;
            break;
          }
        }
        await page.waitForTimeout(1_500);
      }
      evidence.pixel_stats_before = beforeStats;
      evidence.non_blank = nonBlank;
      if (!nonBlank) {
        await testInfo.attach('canvas-blank', {
          body: beforeShot || Buffer.alloc(0),
          contentType: 'image/png'
        }).catch(() => {});
        throw new Error(`Canvas became visible but stayed blank at ${verify.url}`);
      }

      const box = (await canvas.locator.boundingBox()) || canvas.box;
      evidence.canvas_box = {
        x: Math.round(box.x),
        y: Math.round(box.y),
        width: Math.round(box.width),
        height: Math.round(box.height)
      };

      const keys = Array.isArray(verify.keys) ? verify.keys : [];
      let afterStats = null;
      let screenshotChanged = false;

      for (let attempt = 1; attempt <= 2; attempt += 1) {
        if (attempt === 1) {
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          evidence.input_clicks += 1;
          await page.waitForTimeout(500);
          for (const key of keys) {
            const normalized = normalizeKey(key);
            await page.keyboard.down(normalized);
            await page.waitForTimeout(700);
            await page.keyboard.up(normalized);
            await page.waitForTimeout(150);
            evidence.keys_pressed.push(key);
          }
        } else {
          // A second real click plus Space gives the engine another chance to react if the first
          // interaction closed a menu or lost focus.
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          evidence.input_clicks += 1;
          await page.keyboard.down('Space');
          await page.waitForTimeout(700);
          await page.keyboard.up('Space');
          evidence.keys_pressed.push('Space');
        }
        evidence.input_performed = evidence.input_clicks > 0 && evidence.keys_pressed.length > 0;
        await page.waitForTimeout(attempt === 1 ? 1_200 : 800);
        afterShot = await screenshotCanvas(canvas.locator);
        if (afterShot) {
          try {
            afterStats = analyzePng(afterShot);
          } catch {
            afterStats = null;
          }
        }
        screenshotChanged = Boolean(beforeShot && afterShot && !beforeShot.equals(afterShot));
        if (screenshotChanged) break;
      }

      evidence.pixel_stats_after = afterStats;
      evidence.screenshot_changed = screenshotChanged;
      evidence.engine_log_excerpt = (await readOutputText(page)).slice(-1500);
      evidence.canvas_visible_after = await canvas.locator.isVisible().catch(() => false);

      if (beforeShot) {
        await testInfo.attach('canvas-before', { body: beforeShot, contentType: 'image/png' }).catch(() => {});
      }
      if (afterShot) {
        await testInfo.attach('canvas-after', { body: afterShot, contentType: 'image/png' }).catch(() => {});
      }

      if (!evidence.input_performed) throw new Error('No real mouse/keyboard input was dispatched.');
      if (!evidence.canvas_visible_after) throw new Error('The game canvas disappeared after input.');
      if (!screenshotChanged) throw new Error('No visible canvas change was detected after real mouse/keyboard input.');
      if (pageErrors.length > 0) throw new Error(`Fatal page errors: ${pageErrors.join(' | ').slice(0, 300)}`);

      evidence.passed = true;
    } catch (error) {
      failureReason = String(error.message || error).split('\n')[0].slice(0, 700);
      evidence.passed = false;
      evidence.failure_reason = failureReason;
      if (!evidence.engine_log_excerpt) {
        evidence.engine_log_excerpt = (await readOutputText(page).catch(() => '')).slice(-1500);
      }
      try {
        const canvasLocator = page.locator(verify.canvas).first();
        if (await canvasLocator.isVisible()) {
          const failureShot = await canvasLocator.screenshot({ timeout: 10_000 });
          await testInfo.attach('canvas-failure', { body: failureShot, contentType: 'image/png' }).catch(() => {});
        }
      } catch {
        // Failure evidence is best-effort; the JSON record below is the durable evidence.
      }
      try {
        await page.screenshot({ path: testInfo.outputPath('failure-page.png'), fullPage: true, timeout: 15_000 });
      } catch {
        // The page may already be closed.
      }
    }

    evidence.final_url = page.url();
    evidence.canvas_visible_after = evidence.canvas_visible_after ?? false;
    evidence.page_errors = pageErrors;
    evidence.console_errors = consoleErrors.slice(0, 20);
    evidence.console_error_count = consoleErrors.length;
    evidence.failed_requests = failedRequests.slice(0, 20);
    evidence.failed_request_count = failedRequests.length;
    evidence.tested_at = new Date().toISOString();
    evidence.duration_ms = Date.now() - startedAt;

    fs.mkdirSync(evidenceDir, { recursive: true });
    fs.writeFileSync(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');

    if (!evidence.passed) {
      throw new Error(`AAA verification failed for ${entry.id}: ${failureReason || 'unknown failure'}`);
    }
  });
}
