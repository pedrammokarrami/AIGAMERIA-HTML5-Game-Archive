// AIGAMERIA universal runtime layer — real browser run.
//
// Opens runtimes/index.html in real browsers, loads the downloaded runtime
// libraries, mounts and boots the six archive-verified games through the
// adapter contract (mount / boot / sendInput / setFullscreen / saveSlot /
// loadSlot / destroy), and records what actually happened. A browser that
// cannot start, or a runtime that cannot boot, is recorded BLOCKED or FAIL —
// never PASS.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices, webkit } from 'playwright';

const BASE = String(process.env.RUNTIME_BASE_URL || 'http://127.0.0.1:4180').replace(/\/+$/, '');
const PAGE = BASE + '/runtimes/index.html';
const project = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(project, 'runtimes/evidence');
mkdirSync(OUT, { recursive: true });

const PROFILES = [
  { name: 'desktop-chromium', engine: 'chromium', channel: 'chrome', label: 'Google Chrome, desktop', realDevice: true },
  { name: 'android-chrome-pixel7', engine: 'chromium', devices: 'Pixel 7', label: 'Android Chrome, Pixel 7 profile', realDevice: false },
  { name: 'iphone-safari-13', engine: 'webkit', devices: 'iPhone 13', label: 'iPhone Safari, iPhone 13 profile (WebKit)', realDevice: false },
];
const wanted = String(process.env.RUNTIME_PROFILES || '').trim();
const profiles = wanted ? PROFILES.filter((one) => wanted.split(',').includes(one.name)) : PROFILES;
const GAMES = ['a-dark-room', 'hextris', 'astray', 'chrome-dino', 'battle-city', 'river-raid'];
const BOOT_TIMEOUT = Number(process.env.RUNTIME_BOOT_TIMEOUT_MS || 30000);

const evidence = { at: new Date().toISOString(), page: PAGE, profiles: [], libraries: {}, errors: [] };

async function runProfile(profile) {
  const record = { profile: profile.name, label: profile.label, engine: profile.engine, realDevice: profile.realDevice, status: 'NOT_RUN', checks: {}, games: [], consoleErrors: [], pageErrors: [], reasons: [] };
  let browser = null;
  try {
    const type = profile.engine === 'webkit' ? webkit : chromium;
    const options = profile.engine === 'webkit' ? {} : { args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'] };
    if (profile.channel) options.channel = profile.channel;
    browser = await type.launch(options);
    record.browserVersion = browser.version();
    const context = await browser.newContext(profile.devices ? devices[profile.devices] : { viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    page.on('pageerror', (error) => record.pageErrors.push(String(error && error.message || error).slice(0, 240)));
    page.on('console', (message) => { if (message.type() === 'error') record.consoleErrors.push(message.text().slice(0, 240)); });

    await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => Boolean(window.__runtimeLayer), null, { timeout: 30000 });
    record.checks.layerBoot = await page.evaluate(() => ({ status: window.__runtimeLayer.status, games: document.querySelectorAll('.card').length }));
    if (!record.checks.layerBoot.games) { record.status = 'FAIL'; record.reasons.push('the six verified games are not listed on the page'); return record; }

    // 1. The official runtime libraries, loaded from this repository.
    record.checks.libraries = await page.evaluate(async () => {
      const out = {};
      for (const id of ['nostalgist', 'ruffle', 'emulatorjs', 'js-dos']) {
        const record = await window.__runtimeLayer.loadLibrary(id);
        out[id] = { ready: record.ready, global: record.global, globals: record.globals || [], license: record.license, version: record.version, error: record.error };
      }
      return out;
    });
    evidence.libraries[profile.name] = record.checks.libraries;

    // 2. The six archive-verified games through the adapter.
    for (const id of GAMES) {
      const one = { id, status: 'NOT_RUN', booted: false, bootMs: 0, frameUrl: '', screenshots: [], inputChanged: null, fullscreen: null, slot: {}, reasons: [] };
      try {
        await page.evaluate((gameId) => {
          const card = document.querySelector(`.card[data-game="${gameId}"]`);
          if (card) card.click();
        }, id);
        const boot = await page.evaluate(async (timeout) => window.__runtimeLayer.boot({ timeout }), BOOT_TIMEOUT);
        one.booted = boot.booted;
        one.bootMs = boot.bootMs;
        one.reasons.push(...(boot.booted ? [] : [boot.error]));
        const frame = page.frames().find((f) => f !== page.mainFrame() && f.url() && !f.url().startsWith('about:'));
        one.frameUrl = frame ? frame.url() : '';
        if (!boot.booted) { one.status = 'BLOCKED'; record.games.push(one); continue; }
        const before = await page.screenshot({ path: join(OUT, `runtime-${profile.name}-${id}-1.png`) });
        one.screenshots.push(`runtime-${profile.name}-${id}-1.png`);
        // Input: the page's real keyboard goes to the focused runtime frame.
        const box = await page.locator('#host').boundingBox();
        if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await page.keyboard.press('Space');
        await page.keyboard.press('ArrowRight');
        await page.evaluate(() => window.__runtimeLayer.sendInput({ type: 'keydown', key: 'Space' }));
        await page.waitForTimeout(1200);
        const after = await page.screenshot({ path: join(OUT, `runtime-${profile.name}-${id}-2.png`) });
        one.screenshots.push(`runtime-${profile.name}-${id}-2.png`);
        one.inputChanged = Buffer.compare(before, after) !== 0;
        one.inputCount = await page.evaluate(() => window.__runtimeLayer.stats.inputs);
        // Fullscreen from a real click (a user gesture).
        await page.click('#btn-fullscreen');
        await page.waitForTimeout(400);
        one.fullscreen = await page.evaluate(() => Boolean(document.fullscreenElement || document.webkitFullscreenElement));
        if (one.fullscreen) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
        // Adapter slot: save, destroy, load and boot the same game again.
        await page.click('#btn-save');
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('aigameria-runtime-slots:1') || 'null'));
        await page.click('#btn-destroy');
        const gone = await page.evaluate(() => !document.querySelector('.runtime-frame'));
        await page.click('#btn-load');
        await page.waitForFunction(() => Boolean(window.__runtimeLayer.frame), null, { timeout: 15000 }).catch(() => {});
        const loaded = await page.evaluate(async (timeout) => window.__runtimeLayer.boot({ timeout }), BOOT_TIMEOUT);
        one.slot = { saved: Boolean(saved), savedGame: saved && saved.game, destroyed: gone, loaded: Boolean(loaded.booted), current: await page.evaluate(() => window.__runtimeLayer.game && window.__runtimeLayer.game.id) };
        one.status = one.booted && one.fullscreen && one.slot.destroyed && one.slot.loaded && one.slot.savedGame === id ? 'PASS' : 'PARTIAL';
        if (one.status !== 'PASS') one.reasons.push('adapter contract did not finish: ' + JSON.stringify({ booted: one.booted, fullscreen: one.fullscreen, slot: one.slot }));
      } catch (error) {
        one.status = 'FAIL';
        one.reasons.push(String(error && error.message || error).split('\n')[0].slice(0, 200));
      }
      record.games.push(one);
      console.log(`${profile.name}\t${id}\t${one.status}\tboot ${one.bootMs} ms`);
    }

    // 3. Error recovery: a missing runtime host must report an error and
    //    the next mount must still boot.
    record.checks.recovery = await page.evaluate(async () => {
      const layer = window.__runtimeLayer;
      layer.mount({ game: { id: 'missing-host', title: 'Missing host', url: '', runtime: 'test' } });
      const failed = await layer.boot({ timeout: 6000 });
      const card = document.querySelector('.card[data-game="a-dark-room"]');
      if (card) card.click();
      const recovered = await layer.boot({ timeout: 30000 });
      return { missingBooted: failed.booted, missingError: failed.error, recovered: recovered.booted, stats: layer.stats };
    });
    record.checks.memory = await page.evaluate(() => window.__runtimeLayer.memory());
    record.checks.stats = await page.evaluate(() => window.__runtimeLayer.stats);

    const passed = record.games.filter((one) => one.status === 'PASS').length;
    const failed = record.games.filter((one) => one.status === 'FAIL').length;
    const blocked = record.games.filter((one) => one.status === 'BLOCKED').length;
    record.status = failed ? 'FAIL' : (passed === GAMES.length && record.checks.recovery.recovered ? 'VERIFIED' : (passed ? 'PARTIAL' : 'BLOCKED'));
    if (record.pageErrors.length) { record.status = 'FAIL'; record.reasons.push('page errors: ' + record.pageErrors.slice(0, 2).join('; ')); }
    record.reasons.push(`games PASS ${passed}, PARTIAL ${record.games.filter((one) => one.status === 'PARTIAL').length}, BLOCKED ${blocked}, FAIL ${failed}`);
  } catch (error) {
    record.status = 'BLOCKED';
    record.reasons.push('the browser could not run the layer: ' + String(error && error.message || error).split('\n')[0].slice(0, 200));
  } finally {
    if (browser) await browser.close().catch(() => {});
    console.log(`${record.status}\t${profile.name}\t${record.reasons[0] || ''}`);
  }
  return record;
}

for (const profile of profiles) evidence.profiles.push(await runProfile(profile));
writeFileSync(join(OUT, 'universal-runtime-evidence.json'), JSON.stringify(evidence, null, 2));
const failed = evidence.profiles.some((one) => one.status === 'FAIL');
console.log('UNIVERSAL RUNTIME ' + JSON.stringify(evidence.profiles.map((one) => ({ profile: one.profile, status: one.status, pass: one.games.filter((g) => g.status === 'PASS').length }))));
if (failed) process.exitCode = 1;
