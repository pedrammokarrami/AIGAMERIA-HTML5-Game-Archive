// Real Chromium recovery probe for the INXANITY titles whose Archive ports are
// not PLAYABLE. It opens each candidate's real game URL directly in Chromium
// (not in an iframe of another site), records the measured outcome and writes
// one result file per candidate under validation/recovery-results/parts/.
//
// Every test records its measured result and does not fail the run: the
// result files are the measurement, and scripts/inxanity-recovery-apply.mjs
// only upgrades a port whose own candidate passed. A game is never called
// playable from an HTTP response alone.

import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const candidatesFile = path.join(process.cwd(), 'validation', 'recovery-candidates.json');
const candidates = JSON.parse(fs.readFileSync(candidatesFile, 'utf8')).candidates || [];
const partsDir = path.join(process.cwd(), 'validation', 'recovery-results', 'parts');
const shotsDir = path.join(process.cwd(), 'validation', 'recovery-results', 'screenshots');
fs.mkdirSync(partsDir, { recursive: true });
fs.mkdirSync(shotsDir, { recursive: true });

const SELECTORS = ['canvas', 'video', 'iframe', '#game', '#canvas', 'main', '.game', 'body'];
const LOADING = 'loading|initializing|starting';

function analyzePng(buffer) {
  const png = PNG.sync.read(buffer);
  const seen = new Map();
  const step = Math.max(1, Math.floor(Math.sqrt((png.width * png.height) / 12000)));
  let total = 0;
  for (let y = 0; y < png.height; y += step) {
    for (let x = 0; x < png.width; x += step) {
      const i = (png.width * y + x) << 2;
      const key = `${png.data[i]},${png.data[i + 1]},${png.data[i + 2]}`;
      seen.set(key, (seen.get(key) || 0) + 1);
      total += 1;
    }
  }
  let dominant = 0;
  for (const count of seen.values()) dominant = Math.max(dominant, count);
  const dominantFraction = total ? dominant / total : 1;
  return {
    width: png.width,
    height: png.height,
    unique_colors: seen.size,
    dominant_fraction: Math.round(dominantFraction * 10000) / 10000,
    non_blank: seen.size >= 3 && (1 - dominantFraction) >= 0.0005
  };
}

async function findSurface(page) {
  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    let best = null;
    for (const frame of page.frames()) {
      if (frame.isDetached()) continue;
      for (const selector of SELECTORS) {
        const locator = frame.locator(selector);
        let count = 0;
        try {
          count = await locator.count();
        } catch {
          continue;
        }
        for (let index = 0; index < Math.min(count, 4); index += 1) {
          const element = locator.nth(index);
          let box = null;
          try {
            box = await element.boundingBox();
          } catch {
            box = null;
          }
          if (!box) continue;
          const minWidth = selector === 'body' ? 240 : 120;
          const minHeight = selector === 'body' ? 180 : 90;
          if (box.width < minWidth || box.height < minHeight) continue;
          const area = box.width * box.height;
          if (!best || area > best.area) best = { frame, locator: element, box, selector, area };
        }
        if (best) return best;
      }
    }
    await page.waitForTimeout(600);
  }
  return null;
}

async function countLoading(page) {
  let total = 0;
  for (const frame of page.frames()) {
    if (frame.isDetached()) continue;
    try {
      const count = await frame.evaluate((source) => {
        const regex = new RegExp(source, 'i');
        let matches = 0;
        for (const element of document.querySelectorAll('body *')) {
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(element.tagName)) continue;
          const style = getComputedStyle(element);
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
          const rect = element.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) continue;
          const text = (element.textContent || '').trim().slice(0, 120);
          if (text && regex.test(text)) matches += 1;
        }
        return matches;
      }, LOADING);
      total += count;
    } catch {
      // A frame may navigate while polling.
    }
  }
  return total;
}

async function capture(page, surface) {
  let shot = null;
  try {
    shot = await surface.locator.screenshot({ timeout: 15000 });
  } catch {
    shot = null;
  }
  let bodyText = '';
  try {
    bodyText = await page.locator('body').innerText({ timeout: 8000 });
  } catch {
    bodyText = '';
  }
  return { shot, bodyText };
}

test.describe.configure({ mode: 'parallel' });

for (const candidate of candidates) {
  test(`${candidate.key}`, async ({ page }) => {
    test.setTimeout(180_000);
    const result = {
      key: candidate.key,
      game_id: candidate.game_id,
      port_index: candidate.port_index,
      url: candidate.url,
      url_source: candidate.url_source,
      category: candidate.category,
      inxanity_verdict: candidate.inxanity_verdict,
      current_status: candidate.current_status,
      http_status: null,
      final_url: null,
      scheme: candidate.scheme,
      redirect: false,
      surface: null,
      pixel_stats: null,
      non_blank: false,
      loading_cleared: false,
      loading_allowed: false,
      input_effect: false,
      page_errors: [],
      console_errors: [],
      failed_requests: [],
      mixed_content: false,
      tls_error: null,
      status: 'NOT_RECOVERED',
      reason: ''
    };
    const pageErrors = [];
    const consoleErrors = [];
    const failedRequests = [];
    page.on('pageerror', (error) => pageErrors.push(String(error.message || error).slice(0, 300)));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 300));
    });
    page.on('requestfailed', (request) => {
      failedRequests.push(
        `${request.url().slice(0, 180)} — ${String((request.failure() && request.failure().errorText) || 'failed').slice(0, 120)}`
      );
    });
    try {
      let response = null;
      try {
        response = await page.goto(candidate.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      } catch (error) {
        const message = String(error.message || error).split('\n')[0].slice(0, 300);
        result.reason = `navigation failed: ${message}`;
        if (/ERR_CERT|SSL|TLS/i.test(message)) result.tls_error = message;
        writeResult(result);
        return;
      }
      result.http_status = response ? response.status() : null;
      result.final_url = page.url();
      try {
        const first = new URL(candidate.url);
        const last = new URL(page.url());
        result.redirect = first.hostname !== last.hostname || first.pathname !== last.pathname;
      } catch {
        result.redirect = false;
      }
      if (result.http_status !== null && result.http_status >= 400) {
        result.reason = `HTTP ${result.http_status} from ${candidate.url}`;
        writeResult(result);
        return;
      }
      await page.waitForTimeout(1200);
      const surface = await findSurface(page);
      if (!surface) {
        result.reason = `no game surface matched ${JSON.stringify(SELECTORS)} at ${candidate.url}`;
        writeResult(result);
        return;
      }
      result.surface = {
        selector: surface.selector,
        width: Math.round(surface.box.width),
        height: Math.round(surface.box.height),
        frame_url: surface.frame.url() || null
      };
      const deadline = Date.now() + 20000;
      let remaining = await countLoading(page);
      while (remaining > 0 && Date.now() < deadline) {
        await page.waitForTimeout(800);
        remaining = await countLoading(page);
      }
      result.loading_cleared = remaining === 0;
      const before = await capture(page, surface);
      if (before.shot) {
        try {
          result.pixel_stats = analyzePng(before.shot);
          result.non_blank = result.pixel_stats.non_blank || before.bodyText.trim().length >= 20;
        } catch {
          result.non_blank = before.bodyText.trim().length >= 20;
        }
      } else {
        result.non_blank = before.bodyText.trim().length >= 20;
      }
      try {
        await surface.locator.click({ force: true, timeout: 10000 });
      } catch {
        try {
          await page.mouse.click(surface.box.x + surface.box.width / 2, surface.box.y + surface.box.height / 2);
        } catch {
          // A click may not be possible; the keys still run.
        }
      }
      await page.waitForTimeout(700);
      for (const key of ['Space', 'Enter', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) {
        try {
          await page.keyboard.press(key);
          await page.waitForTimeout(140);
        } catch {
          // A key that cannot be sent is not a reason to stop the probe.
        }
      }
      await page.waitForTimeout(900);
      const after = await capture(page, surface);
      const shotChanged = Boolean(before.shot && after.shot && !before.shot.equals(after.shot));
      const textChanged = before.bodyText.trim() !== after.bodyText.trim();
      result.input_effect = shotChanged || textChanged;
      result.shot_after = Boolean(after.shot);
      result.text_length_before = before.bodyText.trim().length;
      result.text_length_after = after.bodyText.trim().length;
      result.page_errors = pageErrors.slice(0, 5);
      result.console_errors = consoleErrors.slice(0, 5);
      result.failed_requests = failedRequests.slice(0, 5);
      result.mixed_content = consoleErrors.some((one) => /mixed content/i.test(one)) || failedRequests.some((one) => /mixed content/i.test(one));
      result.tls_error = failedRequests.find((one) => /ERR_CERT|SSL|TLS/i.test(one)) || null;
      result.still_visible = await surface.locator.isVisible().catch(() => false);
      if (!result.non_blank) {
        result.status = 'NOT_RECOVERED';
        result.reason = 'the game surface rendered a blank or flat picture';
      } else if (!result.input_effect) {
        result.status = 'PARTIALLY_PLAYABLE';
        result.reason = 'the game surface rendered, but real input did not change the picture or the page text in the probe';
      } else if (pageErrors.length > 0 || !result.loading_cleared || !result.still_visible) {
        result.status = 'PARTIALLY_PLAYABLE';
        const notes = [];
        if (pageErrors.length) notes.push(`${pageErrors.length} page error(s): ${pageErrors[0]}`);
        if (!result.loading_cleared) notes.push('a loading marker stayed visible');
        if (!result.still_visible) notes.push('the surface was not visible after input');
        result.reason = notes.join('; ');
      } else {
        result.status = 'PLAYABLE';
        result.reason = 'the real Chromium probe opened the recorded game URL, found a rendered game surface, real pointer and keyboard input changed it, the loading marker cleared and no page error was thrown';
      }
      if (result.status !== 'NOT_RECOVERED' && after.shot) {
        fs.writeFileSync(path.join(shotsDir, `${candidate.game_id}--${candidate.port_index}.png`), after.shot);
      }
    } catch (error) {
      result.status = 'NOT_RECOVERED';
      result.reason = `probe error: ${String((error && error.message) || error).split('\n')[0].slice(0, 300)}`;
    }
    writeResult(result);
  });
}

function writeResult(result) {
  const safe = result.key.replace(/[^a-z0-9_.-]+/gi, '_');
  fs.writeFileSync(path.join(partsDir, `${safe}.json`), `${JSON.stringify(result, null, 2)}\n`);
  console.log(`RECOVERY_RESULT ${JSON.stringify({ key: result.key, status: result.status, reason: result.reason })}`);
}
