// Real Chromium recovery probe for the INXANITY titles whose Archive ports are
// not PLAYABLE. It opens each candidate's real game URL directly in Chromium
// (not in an iframe of another site), clicks an obvious Play/Start control when
// the URL is a launcher page, and measures the game surface it actually finds.
//
// Every test records its measured result and does not fail the run: the result
// files are the measurement, and scripts/inxanity-recovery-apply.mjs only
// upgrades a port whose own candidate passed. A game is never called playable
// from an HTTP response, a blank iframe, a video trailer or page text alone.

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

const SURFACES = [
  { selector: 'canvas', minWidth: 200, minHeight: 150 },
  { selector: 'iframe', minWidth: 400, minHeight: 300 },
  { selector: '#game', minWidth: 200, minHeight: 150 },
  { selector: '#canvas', minWidth: 200, minHeight: 150 },
  { selector: '.game', minWidth: 200, minHeight: 150 },
  { selector: 'video', minWidth: 400, minHeight: 225 }
];
const LOADING = 'loading|initializing|starting|загрузка|chargement|cargando|caricamento|geladen|wird geladen|lädt|加载|読み込み|로드';
const PRIMARY_START = /^\s*(play(\s|$)|start(\s|$)|launch(\s|$)|run(\s|$)|tap to play|click to play)/i;
const FOLLOW_UP = /^\s*(play anyway|continue(?!\s+with\s+(google|email|apple|discord))|got it|ok|okay|accept|close|dismiss|no thanks|not now|maybe later)\b/i;

const text = (value) => (value === null || value === undefined ? '' : String(value));
const normalize = (value) => text(value).replace(/\s+/g, ' ').trim();
const escapeRegExp = (value) => text(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function titlePattern(candidate) {
  const words = text(candidate.game_id)
    .split(/[-_]+/)
    .filter((word) => word.length > 2 && !['the', 'and', 'for', 'with', 'from', 'game'].includes(word));
  if (!words.length) return null;
  return new RegExp(words.map(escapeRegExp).join('\\s+'), 'i');
}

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

async function scanSurface(page, selectors) {
  for (const selector of selectors) {
    const config = SURFACES.find((surface) => surface.selector === selector);
    if (!config) continue;
    let best = null;
    for (const frame of page.frames()) {
      if (frame.isDetached()) continue;
      let count = 0;
      try {
        count = await frame.locator(selector).count();
      } catch {
        continue;
      }
      for (let index = 0; index < Math.min(count, 8); index += 1) {
        const locator = frame.locator(selector).nth(index);
        let visible = false;
        try {
          visible = await locator.isVisible();
        } catch {
          visible = false;
        }
        if (!visible) continue;
        let box = null;
        try {
          box = await locator.boundingBox();
        } catch {
          box = null;
        }
        if (!box || box.width < config.minWidth || box.height < config.minHeight) continue;
        const area = box.width * box.height;
        if (!best || area > best.area) best = { frame, locator, box, selector, area };
      }
    }
    if (best) return best;
  }
  return null;
}

async function findStrongSurface(page, timeoutMs) {
  const started = Date.now();
  let fallback = null;
  while (Date.now() - started < timeoutMs) {
    const canvas = await scanSurface(page, ['canvas']);
    if (canvas) return canvas;
    if (!fallback) fallback = await scanSurface(page, ['iframe', '#game', '#canvas', '.game', 'video']);
    if (fallback && ['#game', '#canvas', '.game'].includes(fallback.selector)) return fallback;
    // Give a slow game canvas a short head start over a background video or ad frame.
    if (fallback && Date.now() - started >= 3000) return fallback;
    await page.waitForTimeout(500);
  }
  return fallback;
}

async function findControl(page, regex, minArea) {
  const mainFrame = page.mainFrame();
  const frames = [mainFrame, ...page.frames().filter((frame) => frame !== mainFrame)];
  for (const frame of frames) {
    if (frame.isDetached()) continue;
    let matches = null;
    try {
      matches = frame.locator('button, [role="button"], a, input[type="button"], input[type="submit"]').filter({ hasText: regex });
    } catch {
      continue;
    }
    let count = 0;
    try {
      count = await matches.count();
    } catch {
      continue;
    }
    let best = null;
    for (let index = 0; index < Math.min(count, 16); index += 1) {
      const locator = matches.nth(index);
      let visible = false;
      try {
        visible = await locator.isVisible();
      } catch {
        visible = false;
      }
      if (!visible) continue;
      let box = null;
      try {
        box = await locator.boundingBox();
      } catch {
        box = null;
      }
      if (!box || box.width < 60 || box.height < 28 || box.width * box.height < minArea) continue;
      let label = '';
      try {
        label = normalize(await locator.innerText({ timeout: 1500 }));
      } catch {
        label = '';
      }
      if (!label) {
        try {
          label = normalize(await locator.getAttribute('value'));
        } catch {
          label = '';
        }
      }
      if (!label || label.length > 160) continue;
      const area = box.width * box.height;
      if (!best || area > best.area) best = { frame, locator, box, text: label, area };
    }
    if (best) return best;
  }
  return null;
}

async function clickControl(page, target) {
  try {
    await target.locator.click({ force: true, timeout: 8000 });
  } catch {
    try {
      await page.mouse.click(target.box.x + target.box.width / 2, target.box.y + target.box.height / 2);
    } catch {
      // A click that cannot be delivered is not a reason to stop the probe.
    }
  }
}

async function clickStartFlow(page, candidate) {
  const startTexts = [];
  // If a real canvas is already on screen, the game is already running and a
  // header "Play" link should not be clicked.
  const initialCanvas = await scanSurface(page, ['canvas']);
  const canvasReady = Boolean(initialCanvas && initialCanvas.box.width >= 300 && initialCanvas.box.height >= 200);
  if (canvasReady) return { startTexts, startClicks: 0 };
  // A large iframe already on the page is normally the game embed itself; an
  // ad frame is smaller than the 400x300 minimum.
  const initialFrame = await scanSurface(page, ['iframe']);
  if (initialFrame && initialFrame.box.width >= 400 && initialFrame.box.height >= 300) {
    return { startTexts, startClicks: 0 };
  }
  for (let round = 0; round < 4; round += 1) {
    let target = null;
    if (round === 0) {
      target = await findControl(page, PRIMARY_START, 1200);
      if (!target) {
        const pattern = titlePattern(candidate);
        if (pattern) target = await findControl(page, pattern, 2500);
      }
    } else {
      target = await findControl(page, FOLLOW_UP, 800);
    }
    if (!target) break;
    const label = target.text;
    await clickControl(page, target);
    startTexts.push(label);
    await page.waitForTimeout(1800);
  }
  return { startTexts, startClicks: startTexts.length };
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
          if (element.checkVisibility && !element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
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
      start_texts: [],
      start_clicks: 0,
      surface: null,
      pixel_stats: null,
      non_blank: false,
      loading_cleared: false,
      loading_allowed: false,
      input_effect: false,
      shot_changed: false,
      text_changed: false,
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
      const start = await clickStartFlow(page, candidate);
      result.start_texts = start.startTexts;
      result.start_clicks = start.startClicks;
      result.final_url = page.url();
      try {
        const first = new URL(candidate.url);
        const last = new URL(page.url());
        result.redirect = first.hostname !== last.hostname || first.pathname !== last.pathname;
      } catch {
        result.redirect = false;
      }
      const surface = await findStrongSurface(page, 20000);
      if (!surface) {
        result.reason = 'no canvas, video or game iframe matched the minimum game-surface size at the recorded URL';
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
      await page.waitForTimeout(surface.selector === 'iframe' ? 8000 : 2000);
      const before = await capture(page, surface);
      if (before.shot) {
        try {
          result.pixel_stats = analyzePng(before.shot);
          result.non_blank = Boolean(result.pixel_stats.non_blank);
        } catch {
          result.non_blank = false;
        }
      }
      if (!result.non_blank) {
        result.reason = `the ${surface.selector} game surface rendered a blank or flat picture`;
        writeResult(result);
        return;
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
      result.shot_changed = shotChanged;
      result.text_changed = textChanged;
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
      if (!result.input_effect) {
        result.status = 'PARTIALLY_PLAYABLE';
        result.reason = `the ${surface.selector} game surface rendered, but real input did not change the picture or the page text in the probe`;
      } else if (pageErrors.length > 0 || !result.loading_cleared || !result.still_visible) {
        result.status = 'PARTIALLY_PLAYABLE';
        const notes = [];
        if (pageErrors.length) notes.push(`${pageErrors.length} page error(s): ${pageErrors[0]}`);
        if (!result.loading_cleared) notes.push('a loading marker stayed visible');
        if (!result.still_visible) notes.push('the surface was not visible after input');
        result.reason = notes.join('; ');
      } else if (surface.selector === 'video') {
        result.status = 'PARTIALLY_PLAYABLE';
        result.reason = 'a video game surface rendered, but keyboard and pointer input could not be distinguished from video playback in the probe';
      } else if (['#game', '#canvas', '.game'].includes(surface.selector)) {
        result.status = 'PARTIALLY_PLAYABLE';
        result.reason = 'a DOM game container rendered, but no canvas, video or iframe game surface was found; only the container changed in the probe';
      } else {
        result.status = 'PLAYABLE';
        result.reason = 'the real Chromium probe opened the recorded game URL, found a rendered canvas or game iframe, real pointer and keyboard input changed it, the loading marker cleared and no page error was thrown';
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
