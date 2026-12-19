import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const probePath = path.join(process.cwd(), 'validation', 'probes.json');
const probes = JSON.parse(fs.readFileSync(probePath, 'utf8')).probes;
const loadingPattern = 'loading|initializing';
const reportDir = path.join(process.cwd(), 'validation', 'reports', 'screenshots');
const mobileEvidenceDir = path.join(process.cwd(), 'validation', 'reports', 'mobile-evidence');

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeKey(key) {
  if (typeof key === 'string' && /^Key[A-Z]$/.test(key)) return key.slice(3).toLowerCase();
  return key;
}

function fatalPageErrors(probe, errors) {
  const allowed = (probe.allowed_page_errors || []).map((pattern) => new RegExp(pattern, 'i'));
  return errors.filter((error) => !allowed.some((regex) => regex.test(error)));
}

async function detectSurface(page, probe, timeoutMs = 75_000) {
  const minWidth = probe.surface_min?.width ?? 100;
  const minHeight = probe.surface_min?.height ?? 80;
  const deadline = Date.now() + timeoutMs;
  let best = null;

  while (Date.now() < deadline) {
    best = null;
    for (const frame of page.frames()) {
      if (frame.isDetached()) continue;
      for (const selector of probe.surface_selectors) {
        let locator;
        try {
          locator = frame.locator(selector);
        } catch {
          continue;
        }
        let count = 0;
        try {
          count = await locator.count();
        } catch {
          continue;
        }
        const limit = Math.min(count, 8);
        for (let index = 0; index < limit; index += 1) {
          const candidate = locator.nth(index);
          let box = null;
          try {
            box = await candidate.boundingBox();
          } catch {
            box = null;
          }
          if (!box || box.width < minWidth || box.height < minHeight) continue;
          const area = box.width * box.height;
          if (!best || area > best.area) best = { frame, locator: candidate, selector, box, area };
        }
      }
    }
    if (best) return best;
    await page.waitForTimeout(500);
  }
  return null;
}

async function countVisibleLoading(page, pattern) {
  let total = 0;
  for (const frame of page.frames()) {
    if (frame.isDetached()) continue;
    try {
      const count = await frame.evaluate((regexSource) => {
        const regex = new RegExp(regexSource, 'i');
        let matches = 0;
        const elements = document.querySelectorAll('body *');
        for (const element of elements) {
          if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(element.tagName)) continue;
          const style = getComputedStyle(element);
          if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse' || Number(style.opacity) === 0) continue;
          const rect = element.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) continue;
          if (rect.bottom < 0 || rect.right < 0 || rect.top > window.innerHeight || rect.left > window.innerWidth) continue;
          let ownText = '';
          for (const node of element.childNodes) {
            if (node.nodeType === Node.TEXT_NODE) ownText += `${node.textContent || ''} `;
          }
          ownText = ownText.trim();
          let candidate = ownText;
          if (!candidate && element.children.length === 0) candidate = (element.textContent || '').trim();
          if (!candidate) candidate = element.getAttribute('aria-label') || element.getAttribute('placeholder') || '';
          if (candidate && regex.test(candidate)) matches += 1;
        }
        return matches;
      }, pattern);
      total += count;
    } catch {
      // A frame can navigate or detach while loading. Ignore that frame for this poll.
    }
  }
  return total;
}

async function waitForLoadingToClear(page, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const count = await countVisibleLoading(page, loadingPattern);
    if (count === 0) return { cleared: true, remaining: 0 };
    await page.waitForTimeout(500);
  }
  return { cleared: false, remaining: await countVisibleLoading(page, loadingPattern) };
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

async function surfaceVisual(surface) {
  const info = await surface.locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      tag_name: element.tagName,
      id: element.id || null,
      class_name: typeof element.className === 'string' ? element.className.slice(0, 200) : null,
      canvas_width: element.tagName === 'CANVAS' ? element.width : null,
      canvas_height: element.tagName === 'CANVAS' ? element.height : null,
      text_length: ((element.innerText || element.textContent || '').trim().length),
      child_count: element.querySelectorAll('*').length,
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  }).catch(() => null);

  if (!info) return { info: null, non_blank: false, mode: 'unavailable' };

  if (info.tag_name === 'CANVAS') {
    let pixelStats = null;
    let screenshot = null;
    try {
      screenshot = await surface.locator.screenshot({ timeout: 20_000 });
      pixelStats = analyzePng(screenshot);
    } catch {
      pixelStats = null;
    }
    const nonBlank = Boolean(pixelStats && (
      (pixelStats.unique_colors >= 3 && pixelStats.non_dominant_fraction >= 0.0005) ||
      pixelStats.unique_colors >= 15 ||
      pixelStats.non_dominant_fraction >= 0.02
    ));
    return { info, non_blank: nonBlank, mode: 'canvas', pixel_stats: pixelStats, screenshot };
  }

  const nonBlank = info.text_length >= 20 || info.child_count >= 5;
  return { info, non_blank: nonBlank, mode: 'dom', pixel_stats: null, screenshot: null };
}

async function captureState(page, surface, input) {
  let shot = null;
  try {
    shot = await surface.locator.screenshot({ timeout: 15_000 });
  } catch {
    shot = null;
  }
  let bodyText = '';
  try {
    bodyText = await page.locator('body').innerText({ timeout: 10_000 });
  } catch {
    bodyText = '';
  }
  let domCount = null;
  if (input?.dom_effect?.selector) {
    try {
      domCount = await surface.frame.locator(input.dom_effect.selector).count();
    } catch {
      domCount = 0;
    }
  }
  return { shot, bodyText, domCount };
}

async function findClickableByText(frame, text) {
  const regex = new RegExp(escapeRegExp(text), 'i');
  const clickable = frame.locator('button, [role="button"], a, input[type="button"], input[type="submit"]').filter({ hasText: regex });
  if ((await clickable.count()) > 0) return clickable.first();
  return frame.getByText(regex).first();
}

async function findClickableInPage(page, text) {
  for (const frame of page.frames()) {
    if (frame.isDetached()) continue;
    try {
      const locator = await findClickableByText(frame, text);
      if ((await locator.count()) > 0) return locator;
    } catch {
      // A frame can navigate while searching.
    }
  }
  return null;
}

async function performPreSurfaceClicks(page, probe) {
  for (const text of probe.pre_surface_click_texts || []) {
    const target = await findClickableInPage(page, text);
    if (!target) throw new Error(`Pre-surface clickable text "${text}" not found`);
    await target.waitFor({ state: 'visible', timeout: 25_000 });
    try {
      await target.click({ timeout: 6_000 });
    } catch {
      const box = await target.boundingBox();
      if (!box) throw new Error(`Pre-surface text "${text}" has no bounding box`);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
    await page.waitForTimeout(probe.pre_surface_click_wait_ms ?? 1_200);
  }
}

async function collectMobileEvidence(browser, probe) {
  const evidence = {
    game_id: probe.game_id,
    port_index: probe.port_index,
    url: probe.url,
    mode: 'mobile_emulation',
    viewport: { width: 390, height: 844 },
    has_touch: true,
    collected_at: new Date().toISOString(),
    http_status: null,
    final_url: null,
    surface_selector: null,
    surface_mode: null,
    non_blank: false,
    input_performed: false,
    input_effect_observed: false,
    screenshot_changed: false,
    text_changed: false,
    page_errors: [],
    console_error_count: 0,
    failed_requests: [],
    bad_responses: [],
    error: null,
    duration_ms: null
  };
  const startedAt = Date.now();
  let context = null;
  try {
    context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'en-US',
      ignoreHTTPSErrors: true
    });
    const page = await context.newPage();
    page.setDefaultTimeout(30_000);
    page.on('pageerror', (error) => {
      evidence.page_errors.push(String(error.message || error).slice(0, 300));
    });
    page.on('console', (message) => {
      if (message.type() === 'error') evidence.console_error_count += 1;
    });
    page.on('requestfailed', (request) => {
      evidence.failed_requests.push({
        url: request.url().slice(0, 500),
        error: String(request.failure()?.errorText || 'request failed').slice(0, 200)
      });
    });
    page.on('response', (response) => {
      if (response.status() >= 400) evidence.bad_responses.push({ url: response.url().slice(0, 500), status: response.status() });
    });
    const waitUntil = probe.wait_until || 'domcontentloaded';
    const response = await page.goto(probe.url, { waitUntil, timeout: 60_000 });
    evidence.http_status = response?.status() ?? null;
    if (evidence.http_status !== null && evidence.http_status >= 400) {
      throw new Error(`Mobile HTTP ${evidence.http_status} from ${probe.url}`);
    }
    await page.waitForTimeout(1_500);
    await performPreSurfaceClicks(page, probe);
    const surface = await detectSurface(page, probe, 30_000);
    if (!surface) throw new Error(`No mobile game surface matched ${JSON.stringify(probe.surface_selectors)}`);
    evidence.surface_selector = surface.selector;
    let visual = await surfaceVisual(surface);
    for (let attempt = 0; attempt < 8 && !visual.non_blank; attempt += 1) {
      await page.waitForTimeout(800);
      visual = await surfaceVisual(surface);
    }
    evidence.surface_mode = visual.mode;
    evidence.non_blank = visual.non_blank;
    const before = await captureState(page, surface, {});
    const centerX = surface.box.x + surface.box.width / 2;
    const centerY = surface.box.y + surface.box.height / 2;
    await page.touchscreen.tap(centerX, centerY);
    evidence.input_performed = true;
    await page.waitForTimeout(1_500);
    const after = await captureState(page, surface, {});
    evidence.screenshot_changed = Boolean(before.shot && after.shot && !before.shot.equals(after.shot));
    evidence.text_changed = before.bodyText !== after.bodyText;
    evidence.input_effect_observed = evidence.screenshot_changed || evidence.text_changed;
    evidence.final_url = page.url();
  } catch (error) {
    evidence.error = String(error.message || error).split('\n')[0].slice(0, 500);
  } finally {
    evidence.duration_ms = Date.now() - startedAt;
    if (context) await context.close().catch(() => {});
    try {
      fs.mkdirSync(mobileEvidenceDir, { recursive: true });
      fs.writeFileSync(path.join(mobileEvidenceDir, `${evidence.game_id}__${evidence.port_index}.json`), `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
    } catch {
      // Mobile evidence is supplemental; the desktop probe result remains authoritative for verification status.
    }
  }
  return evidence;
}

for (const probe of probes) {
  test(`${probe.game_id}::${probe.port_index}`, async ({ page, browser }, testInfo) => {
    test.setTimeout(Number.isInteger(probe.test_timeout_ms) ? probe.test_timeout_ms : 180_000);
    const title = `${probe.game_id}::${probe.port_index}`;
    const pageErrors = [];
    const consoleErrors = [];
    const waitUntil = probe.wait_until || 'domcontentloaded';
    const startedAt = Date.now();

    page.on('pageerror', (error) => {
      pageErrors.push(String(error.message || error).slice(0, 500));
    });
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 500));
    });
    const failedRequests = [];
    const badResponses = [];
    page.on('requestfailed', (request) => {
      failedRequests.push({
        url: request.url().slice(0, 500),
        method: request.method(),
        resource_type: request.resourceType(),
        error: String(request.failure()?.errorText || 'request failed').slice(0, 200)
      });
    });
    page.on('response', (response) => {
      const status = response.status();
      if (status >= 400) {
        badResponses.push({
          url: response.url().slice(0, 500),
          status,
          resource_type: response.request()?.resourceType?.() || null
        });
      }
    });

    try {
      let response;
      try {
        response = await page.goto(probe.url, { waitUntil, timeout: 90_000 });
      } catch (error) {
        throw new Error(`Navigation failed for ${probe.url}: ${String(error.message || error).split('\n')[0]}`);
      }
      const httpStatus = response?.status() ?? null;
      if (httpStatus !== null && httpStatus >= 400) {
        throw new Error(`HTTP ${httpStatus} from ${probe.url}`);
      }

      await page.waitForTimeout(1_200);
      await performPreSurfaceClicks(page, probe);
      let surface = await detectSurface(page, probe);
      expect(surface, `No visible game surface matched ${JSON.stringify(probe.surface_selectors)} at ${probe.url}`).toBeTruthy();
      expect(fatalPageErrors(probe, pageErrors), `Fatal page errors while loading ${probe.url}: ${fatalPageErrors(probe, pageErrors).join(' | ')}`).toEqual([]);

      let loading = { cleared: true, remaining: 0, allowed: false };
      if (!probe.allow_loading_overlay) {
        const wait = await waitForLoadingToClear(page, 25_000);
        loading = { ...wait, allowed: false };
        expect(loading.cleared, `Loading overlay still visible (${loading.remaining}) at ${probe.url}`).toBe(true);
      } else {
        loading = { cleared: true, remaining: null, allowed: true };
      }

      const visualLimit = Number.isInteger(probe.visual_retries) ? probe.visual_retries : 12;
      let visual = await surfaceVisual(surface);
      for (let attempt = 0; attempt < visualLimit && !visual.non_blank; attempt += 1) {
        await page.waitForTimeout(1_000);
        visual = await surfaceVisual(surface);
      }
      let blankReloadPerformed = false;
      let blankReloadRecovered = false;
      if (!visual.non_blank && probe.reload_on_blank) {
        blankReloadPerformed = true;
        try {
          await page.reload({ waitUntil, timeout: 90_000 });
        } catch (error) {
          throw new Error(`Blank-surface reload failed for ${probe.url}: ${String(error.message || error).split('\n')[0]}`);
        }
        await page.waitForTimeout(1_200);
        await performPreSurfaceClicks(page, probe);
        surface = await detectSurface(page, probe);
        expect(surface, `No visible game surface after blank-surface reload matched ${JSON.stringify(probe.surface_selectors)} at ${probe.url}`).toBeTruthy();
        expect(fatalPageErrors(probe, pageErrors), `Fatal page errors after blank-surface reload at ${probe.url}: ${fatalPageErrors(probe, pageErrors).join(' | ')}`).toEqual([]);
        if (!probe.allow_loading_overlay) {
          const reloadWait = await waitForLoadingToClear(page, 25_000);
          loading = { ...reloadWait, allowed: false };
          expect(loading.cleared, `Loading overlay still visible after blank-surface reload (${loading.remaining}) at ${probe.url}`).toBe(true);
        }
        visual = await surfaceVisual(surface);
        for (let attempt = 0; attempt < visualLimit && !visual.non_blank; attempt += 1) {
          await page.waitForTimeout(1_000);
          visual = await surfaceVisual(surface);
        }
        blankReloadRecovered = visual.non_blank;
      }
      expect(visual.non_blank, `Game surface looks blank at ${probe.url}`).toBe(true);

      const input = probe.input || {};
      const hasInput = Boolean((input.keys && input.keys.length > 0) || input.click_text || input.click_surface_first);
      let before = await captureState(page, surface, input);

      if (input.dom_effect?.min_initial) {
        const deadline = Date.now() + 20_000;
        while ((before.domCount ?? 0) < input.dom_effect.min_initial && Date.now() < deadline) {
          await page.waitForTimeout(500);
          before = await captureState(page, surface, input);
        }
        expect(before.domCount ?? 0, `DOM effect selector ${input.dom_effect.selector} did not reach ${input.dom_effect.min_initial} items`).toBeGreaterThanOrEqual(input.dom_effect.min_initial);
      }

      let clickTextPerformed = false;
      let after = before;
      let screenshotChanged = false;
      let textChanged = false;
      let domEffectPassed = null;
      let effectObserved = !input.expect_effect;
      const maxAttempts = hasInput && input.expect_effect ? 4 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        if (hasInput) {
          if (input.click_text && attempt === 1) {
            const target = await findClickableByText(surface.frame, input.click_text);
            await target.waitFor({ state: 'visible', timeout: 25_000 });
            try {
              await target.click({ timeout: 6_000 });
            } catch {
              const targetBox = await target.boundingBox();
              if (!targetBox) throw new Error(`Clickable text "${input.click_text}" has no bounding box`);
              await page.mouse.click(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2);
            }
            clickTextPerformed = true;
          } else if (input.click_surface_first) {
            try {
              await surface.locator.click({ force: true, timeout: 10_000 });
            } catch {
              await page.mouse.click(surface.box.x + surface.box.width / 2, surface.box.y + surface.box.height / 2);
            }
            await page.waitForTimeout(input.post_click_wait_ms ?? 900);
          }

          for (const key of input.keys || []) {
            const normalized = normalizeKey(key);
            await page.keyboard.down(normalized);
            await page.waitForTimeout(input.key_hold_ms ?? 90);
            await page.keyboard.up(normalized);
            await page.waitForTimeout(input.post_key_wait_ms ?? 120);
          }
          await page.waitForTimeout(input.post_input_wait_ms ?? 1_200);
        }

        after = await captureState(page, surface, input);
        screenshotChanged = Boolean(before.shot && after.shot && !before.shot.equals(after.shot));
        textChanged = before.bodyText !== after.bodyText;
        domEffectPassed = null;

        if (input.dom_effect) {
          if (input.dom_effect.mode === 'count_increase') {
            domEffectPassed = (after.domCount ?? 0) > (before.domCount ?? 0);
          } else if (input.dom_effect.mode === 'changed') {
            domEffectPassed = (after.domCount ?? 0) !== (before.domCount ?? 0) || textChanged;
          }
        }

        effectObserved = Boolean(domEffectPassed) || screenshotChanged || textChanged;
        if (!input.expect_effect || effectObserved || attempt === maxAttempts) break;
        await page.waitForTimeout(800);
      }

      if (input.dom_effect) {
        expect(domEffectPassed, `DOM input effect failed for ${input.dom_effect.selector}: ${before.domCount} -> ${after.domCount}`).toBe(true);
      }

      if (input.expect_effect) {
        expect(effectObserved, `Input was dispatched but no visible effect was detected at ${probe.url}`).toBe(true);
      }

      expect(fatalPageErrors(probe, pageErrors), `Fatal page errors after input at ${probe.url}: ${fatalPageErrors(probe, pageErrors).join(' | ')}`).toEqual([]);
      const stillVisible = await surface.locator.isVisible().catch(() => false);
      expect(stillVisible, `Game surface disappeared after input at ${probe.url}`).toBe(true);

      const result = {
        game_id: probe.game_id,
        port_index: probe.port_index,
        url: probe.url,
        final_url: page.url(),
        http_status: httpStatus,
        surface_selector: surface.selector,
        surface_info: visual.info,
        surface_mode: visual.mode,
        pixel_stats: visual.pixel_stats ?? null,
        non_blank: visual.non_blank,
        loading_cleared: loading.cleared,
        loading_overlay_allowed: loading.allowed,
        wait_until: waitUntil,
        blank_reload_performed: blankReloadPerformed,
        blank_reload_recovered: blankReloadRecovered,
        failed_requests: failedRequests,
        bad_responses: badResponses,
        input_performed: hasInput,
        input_click_text_performed: clickTextPerformed,
        input_keys: input.keys || [],
        screenshot_changed: screenshotChanged,
        text_changed: textChanged,
        dom_effect: input.dom_effect ?? null,
        dom_effect_passed: domEffectPassed,
        effect_observed: effectObserved,
        page_errors: pageErrors,
        fatal_page_errors: fatalPageErrors(probe, pageErrors),
        allowed_page_error_patterns: probe.allowed_page_errors || [],
        console_error_count: consoleErrors.length,
        console_error_samples: consoleErrors.slice(0, 5),
        classification_on_pass: probe.classification_on_pass,
        duration_ms: Date.now() - startedAt
      };

      testInfo.annotations.push({ type: 'probe-result', description: JSON.stringify(result) });
      console.log(`PROBE_RESULT ${JSON.stringify(result)}`);

      if (probe.mobile_check !== false) {
        const mobile = await collectMobileEvidence(browser, probe);
        testInfo.annotations.push({
          type: 'mobile-evidence',
          description: JSON.stringify({
            game_id: mobile.game_id,
            port_index: mobile.port_index,
            non_blank: mobile.non_blank,
            input_effect_observed: mobile.input_effect_observed,
            http_status: mobile.http_status,
            error: mobile.error
          })
        });
        console.log(`MOBILE_EVIDENCE ${JSON.stringify({ game_id: mobile.game_id, port_index: mobile.port_index, non_blank: mobile.non_blank, input_effect_observed: mobile.input_effect_observed, error: mobile.error })}`);
      }
    } catch (error) {
      const message = String(error.message || error).split('\n')[0].slice(0, 700);
      console.error(`PROBE_FAIL ${title}: ${message}`);
      fs.mkdirSync(reportDir, { recursive: true });
      await page.screenshot({ path: testInfo.outputPath('failure.png'), fullPage: true, timeout: 15_000 }).catch(() => {});
      testInfo.annotations.push({ type: 'probe-failure', description: message });
      throw new Error(message);
    }
  });
}
