// Slow direct-page recovery probe for the still-unresolved INXANITY titles.
// It handles launcher pages and INXANITY Player pages whose game archive can
// take minutes to download and unpack, waits for a real non-blank game surface,
// then records whether real pointer/keyboard input changed it.

import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const candidatesFile = path.join(process.cwd(), 'validation', 'deep-recovery-candidates.json');
const candidates = JSON.parse(fs.readFileSync(candidatesFile, 'utf8')).candidates || [];
const partsDir = path.join(process.cwd(), 'validation', 'deep-recovery-results', 'parts');
const shotsDir = path.join(process.cwd(), 'validation', 'deep-recovery-results', 'screenshots');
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
const LOADING = 'loading|initializing|starting|downloading|unpacking|extracting|preparing|загрузка|chargement|cargando|caricamento|geladen|wird geladen|lädt|加载|読み込み|로드';
const PRIMARY_START = /^\s*(play(\s|$)|start(\s|$)|launch(\s|$)|run(\s|$)|tap to play|click to play)/i;
const MODE_START = /^\s*(multijugador|multiplayer|zombies|solo|single player|jugar(\s|$)|spielen|jouer|gioca)\b/i;
const FOLLOW_UP = /^\s*(play anyway|continue(?!\s+with\s+(google|email|apple|discord))|solo|single player|un jugador|got it|ok|okay|accept|allow|agree|close|dismiss|no thanks|not now|maybe later|i understand)\b/i;

const text = (value) => (value === null || value === undefined ? '' : String(value));
const normalize = (value) => text(value).replace(/\s+/g, ' ').trim();
const escapeRegExp = (value) => text(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function titlePattern(candidate) {
  const full = normalize(candidate.title);
  if (full.length > 2) {
    return new RegExp(full.split(/\s+/).map(escapeRegExp).join('\\s+'), 'i');
  }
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

function pagesOf(primary) {
  return [primary, ...primary.context().pages().filter((one) => one !== primary)];
}

async function scanSurface(pages, selectors) {
  for (const selector of selectors) {
    const config = SURFACES.find((surface) => surface.selector === selector);
    if (!config) continue;
    let best = null;
    for (const ownerPage of pages) {
      if (ownerPage.isClosed()) continue;
      for (const frame of ownerPage.frames()) {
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
          if (!best || area > best.area) best = { page: ownerPage, frame, locator, box, selector, area };
        }
      }
    }
    if (best) return best;
  }
  return null;
}

async function findStrongSurface(pages, timeoutMs) {
  const started = Date.now();
  let fallback = null;
  while (Date.now() - started < timeoutMs) {
    const canvas = await scanSurface(pages, ['canvas']);
    if (canvas) return canvas;
    if (!fallback) fallback = await scanSurface(pages, ['iframe', '#game', '#canvas', '.game', 'video']);
    if (fallback && ['#game', '#canvas', '.game'].includes(fallback.selector)) return fallback;
    if (fallback && Date.now() - started >= 5000) return fallback;
    await pages[0].waitForTimeout(1000);
  }
  return fallback;
}

async function findControl(pages, regex, minArea, maxLabelLength = 180) {
  for (const ownerPage of pages) {
    if (ownerPage.isClosed()) continue;
    const viewport = ownerPage.viewportSize() || { width: 1280, height: 720 };
    const mainFrame = ownerPage.mainFrame();
    const frames = [mainFrame, ...ownerPage.frames().filter((frame) => frame !== mainFrame)];
    for (const frame of frames) {
      if (frame.isDetached()) continue;
      let matches = null;
      try {
        matches = frame.locator('button, [role="button"], a, input[type="button"], input[type="submit"], .game-card, .game-title, [onclick]').filter({ hasText: regex });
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
      for (let index = 0; index < Math.min(count, 20); index += 1) {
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
          label = normalize(await locator.innerText({ timeout: 2000 }));
        } catch {
          label = '';
        }
        if (!label || label.length > maxLabelLength) label = '';
        if (!label) {
          for (const attribute of ['aria-label', 'title', 'value']) {
            try {
              label = normalize(await locator.getAttribute(attribute));
            } catch {
              label = '';
            }
            if (label && label.length <= maxLabelLength) break;
            label = '';
          }
        }
        if (!label) continue;
        const area = box.width * box.height;
        const inView = box.y < viewport.height && box.y + box.height > 0 && box.x < viewport.width && box.x + box.width > 0;
        if (!best || (inView && !best.inView) || (inView === best.inView && area > best.area)) {
          best = { page: ownerPage, frame, locator, box, text: label, area, inView };
        }
      }
      if (best) return best;
    }
  }
  return null;
}

async function clickControl(target) {
  try {
    await target.locator.click({ force: true, timeout: 10000 });
  } catch {
    try {
      await target.page.mouse.click(target.box.x + target.box.width / 2, target.box.y + target.box.height / 2);
    } catch {
      // A click that cannot be delivered is not a reason to stop the probe.
    }
  }
}

async function fillPlayerName(pages) {
  for (const ownerPage of pages) {
    if (ownerPage.isClosed()) continue;
    for (const frame of ownerPage.frames()) {
      if (frame.isDetached()) continue;
      let inputs = null;
      try {
        inputs = frame.locator('input[type="text"], input[type="search"], input:not([type])');
      } catch {
        continue;
      }
      const count = await inputs.count().catch(() => 0);
      for (let index = 0; index < Math.min(count, 8); index += 1) {
        const input = inputs.nth(index);
        if (!(await input.isVisible().catch(() => false))) continue;
        let value = '';
        let meta = '';
        try {
          value = await input.inputValue();
          meta = [
            await input.getAttribute('placeholder'),
            await input.getAttribute('aria-label'),
            await input.getAttribute('name'),
            await input.getAttribute('id')
          ].filter(Boolean).join(' ');
        } catch {
          continue;
        }
        if (value || !/name|player|user|nick/i.test(meta)) continue;
        try {
          await input.fill('ArchiveProbe');
        } catch {
          // Filling a name is optional; the launcher may not need one.
        }
      }
    }
  }
}

async function clickStartFlow(primary, candidate) {
  const startTexts = [];
  const pages = pagesOf(primary);
  const initialCanvas = await scanSurface(pages, ['canvas']);
  const initialBody = await primary.locator('body').innerText({ timeout: 3000 }).catch(() => '');
  const needsLauncherClick = /loading the map|loading detail|loading\.\.\.|play as a guest|pick a name|press play/i.test(initialBody);
  if (initialCanvas && initialCanvas.box.width >= 300 && initialCanvas.box.height >= 200 && !needsLauncherClick) {
    return { startTexts, startClicks: 0 };
  }
  await fillPlayerName(pages);
  for (let round = 0; round < 5; round += 1) {
    const currentPages = pagesOf(primary);
    let target = null;
    if (round === 0) {
      const pattern = titlePattern(candidate);
      const deadline = Date.now() + 25000;
      while (Date.now() < deadline) {
        if (pattern) target = await findControl(currentPages, pattern, 1200, 180);
        if (!target) target = await findControl(currentPages, PRIMARY_START, 1200, 80);
        if (!target) target = await findControl(currentPages, MODE_START, 1200, 80);
        if (target) break;
        await primary.waitForTimeout(500);
      }
    } else {
      target = await findControl(currentPages, FOLLOW_UP, 800, 80);
    }
    if (!target) break;
    const label = target.text;
    await clickControl(target);
    startTexts.push(label);
    await primary.waitForTimeout(1800);
  }
  return { startTexts, startClicks: startTexts.length };
}

async function countLoading(pages) {
  let total = 0;
  for (const ownerPage of pages) {
    if (ownerPage.isClosed()) continue;
    for (const frame of ownerPage.frames()) {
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
            if (rect.bottom < 0 || rect.right < 0 || rect.top > window.innerHeight || rect.left > window.innerWidth) continue;
            const content = (element.textContent || '').trim().slice(0, 120);
            if (content && regex.test(content)) matches += 1;
          }
          return matches;
        }, LOADING);
        total += count;
      } catch {
        // A frame may navigate while polling.
      }
    }
  }
  return total;
}

async function capture(surface) {
  let shot = null;
  try {
    shot = await surface.locator.screenshot({ timeout: 20000 });
  } catch {
    shot = null;
  }
  let bodyText = '';
  try {
    bodyText = await surface.page.locator('body').innerText({ timeout: 8000 });
  } catch {
    bodyText = '';
  }
  return { shot, bodyText };
}

function measureShot(shot) {
  if (!shot) return { pixel_stats: null, non_blank: false };
  try {
    const pixel = analyzePng(shot);
    return { pixel_stats: pixel, non_blank: Boolean(pixel.non_blank) };
  } catch {
    return { pixel_stats: null, non_blank: false };
  }
}

test.describe.configure({ mode: 'parallel' });

for (const candidate of candidates) {
  test(`${candidate.key}`, async ({ page }) => {
    test.setTimeout(Math.max(480_000, Number(candidate.timeout_ms || 0) + 120_000));
    const result = {
      key: candidate.key,
      game_id: candidate.game_id,
      title: candidate.title || null,
      port_name: candidate.port_name || null,
      recorded_url: candidate.recorded_url || null,
      port_index: candidate.port_index,
      url: candidate.url,
      url_source: candidate.url_source,
      candidate_source: candidate.candidate_source || null,
      category: candidate.category,
      http_status: null,
      final_url: null,
      scheme: candidate.url.startsWith('https://') ? 'https' : 'http',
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
    const attach = (ownerPage) => {
      ownerPage.on('pageerror', (error) => pageErrors.push(String(error.message || error).slice(0, 300)));
      ownerPage.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 300));
      });
      ownerPage.on('requestfailed', (request) => {
        failedRequests.push(
          `${request.url().slice(0, 180)} — ${String((request.failure() && request.failure().errorText) || 'failed').slice(0, 120)}`
        );
      });
    };
    attach(page);
    page.context().on('page', (newPage) => {
      if (newPage !== page) attach(newPage);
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
      await page.waitForTimeout(1500);
      const start = await clickStartFlow(page, candidate);
      result.start_texts = start.startTexts;
      result.start_clicks = start.startClicks;
      const surfaceTimeout = Number(candidate.timeout_ms) || 300_000;
      const surface = await waitForPlayableSurface(page, surfaceTimeout);
      if (!surface) {
        result.reason = `no canvas, video or game iframe with a non-blank picture appeared within ${Math.round(surfaceTimeout / 1000)} seconds`;
        writeResult(result);
        return;
      }
      result.final_url = surface.page.url();
      try {
        const first = new URL(candidate.url);
        const last = new URL(surface.page.url());
        result.redirect = first.hostname !== last.hostname || first.pathname !== last.pathname;
      } catch {
        result.redirect = false;
      }
      result.surface = {
        selector: surface.selector,
        width: Math.round(surface.box.width),
        height: Math.round(surface.box.height),
        frame_url: surface.frame.url() || null,
        page_url: surface.page.url() || null
      };
      const deadline = Date.now() + 90000;
      let remaining = await countLoading(pagesOf(page));
      while (remaining > 0 && Date.now() < deadline) {
        await page.waitForTimeout(1500);
        remaining = await countLoading(pagesOf(page));
      }
      result.loading_cleared = remaining === 0;
      let before = await capture(surface);
      let measured = measureShot(before.shot);
      result.pixel_stats = measured.pixel_stats;
      result.non_blank = measured.non_blank;
      if (!result.non_blank) {
        // Some games show a black canvas until the first pointer click enters
        // the game or pointer lock. Give that one real click before judging.
        try {
          await surface.locator.click({ force: true, timeout: 10000 });
          await surface.page.waitForTimeout(2500);
          before = await capture(surface);
          measured = measureShot(before.shot);
          result.pixel_stats = measured.pixel_stats;
          result.non_blank = measured.non_blank;
          result.wake_clicks = 1;
        } catch {
          // A click that cannot be delivered is not a failure; measure again below.
        }
      }
      if (!result.non_blank) {
        // Some Unity/WebGL builds only start drawing after the first Space/Enter.
        for (const key of ['Space', 'Enter']) {
          try {
            await surface.page.keyboard.press(key);
            await surface.page.waitForTimeout(1800);
            before = await capture(surface);
            measured = measureShot(before.shot);
            result.pixel_stats = measured.pixel_stats;
            result.non_blank = measured.non_blank;
            result.wake_key = key;
            if (result.non_blank) break;
          } catch {
            // Continue with the next wake key.
          }
        }
      }
      if (!result.non_blank) {
        result.reason = `the ${surface.selector} game surface stayed blank after 90 seconds`;
        writeResult(result);
        return;
      }
      try {
        await surface.locator.click({ force: true, timeout: 10000 });
      } catch {
        try {
          await surface.page.mouse.click(surface.box.x + surface.box.width / 2, surface.box.y + surface.box.height / 2);
        } catch {
          // A click may not be possible; the keys still run.
        }
      }
      await surface.page.waitForTimeout(900);
      for (const key of ['Space', 'Enter', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) {
        try {
          await surface.page.keyboard.down(key);
          await surface.page.waitForTimeout(250);
          await surface.page.keyboard.up(key);
          await surface.page.waitForTimeout(180);
        } catch {
          // A key that cannot be sent is not a reason to stop the probe.
        }
      }
      await surface.page.waitForTimeout(1500);
      const after = await capture(surface);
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
        result.reason = `the ${surface.selector} game surface rendered a non-blank picture, but real input did not change it in the probe`;
      } else if (pageErrors.length > 0 || !result.loading_cleared || !result.still_visible) {
        result.status = 'PARTIALLY_PLAYABLE';
        const notes = [];
        if (pageErrors.length) notes.push(`${pageErrors.length} page error(s): ${pageErrors[0]}`);
        if (!result.loading_cleared) notes.push('a loading marker stayed visible');
        if (!result.still_visible) notes.push('the surface was not visible after input');
        result.reason = notes.join('; ');
      } else if (surface.selector === 'video') {
        result.status = 'PARTIALLY_PLAYABLE';
        result.reason = 'a video game surface rendered a non-blank picture, but input could not be distinguished from video playback';
      } else if (['#game', '#canvas', '.game'].includes(surface.selector)) {
        result.status = 'PARTIALLY_PLAYABLE';
        result.reason = 'a DOM game container rendered, but no canvas, iframe or video game surface was found';
      } else {
        result.status = 'PLAYABLE';
        result.reason = 'the real Chromium probe found a non-blank canvas or game iframe after the launcher/loading screens, real input changed it, the loading marker cleared and no page error was thrown';
      }
      if (after.shot) {
        fs.writeFileSync(path.join(shotsDir, `${candidate.game_id}--${candidate.port_index}.png`), after.shot);
      }
    } catch (error) {
      result.status = 'NOT_RECOVERED';
      result.reason = `probe error: ${String((error && error.message) || error).split('\n')[0].slice(0, 300)}`;
    }
    writeResult(result);
  });
}

async function waitForPlayableSurface(primary, timeoutMs) {
  const started = Date.now();
  let surface = null;
  while (Date.now() - started < timeoutMs) {
    const pages = pagesOf(primary);
    if (!surface) {
      surface = await findStrongSurface(pages, 1500);
      if (surface) {
        const startedSurfaceAt = Date.now();
        // Wait for the game's own download/unpack screen to finish before judging.
        let remaining = await countLoading(pagesOf(primary));
        while (remaining > 0 && Date.now() - startedSurfaceAt < 90000) {
          await primary.waitForTimeout(1500);
          remaining = await countLoading(pagesOf(primary));
        }
        const first = await capture(surface);
        if (first.shot) {
          try {
            const stats = analyzePng(first.shot);
            if (stats.non_blank) return surface;
          } catch {
            // Retry the picture below.
          }
        }
        const waitUntil = Date.now() + 90000;
        while (Date.now() < waitUntil) {
          await primary.waitForTimeout(3000);
          const later = await capture(surface);
          if (later.shot) {
            try {
              const stats = analyzePng(later.shot);
              if (stats.non_blank) return surface;
            } catch {
              // Retry the picture below.
            }
          }
          // The game may replace its loading canvas with a fresh game surface.
          const replacement = await findStrongSurface(pagesOf(primary), 1000);
          if (replacement && replacement.selector === surface.selector) surface = replacement;
        }
        return null;
      }
    }
    await primary.waitForTimeout(1000);
  }
  return null;
}

function writeResult(result) {
  const safe = result.key.replace(/[^a-z0-9_.-]+/gi, '_');
  fs.writeFileSync(path.join(partsDir, `${safe}.json`), `${JSON.stringify(result, null, 2)}\n`);
  console.log(`DEEP_RESULT ${JSON.stringify({ key: result.key, status: result.status, reason: result.reason, start: result.start_texts, surface: result.surface, pixel: result.pixel_stats, input_effect: result.input_effect })}`);
}
