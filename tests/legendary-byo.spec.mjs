import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let server;
let baseUrl;

test.beforeAll(async () => {
  server = http.createServer(async (request, response) => {
    try {
      const urlPath = new URL(request.url, 'http://127.0.0.1').pathname;
      const filePath = path.join(root, urlPath.replace(/^\/+/, ''));
      if (!filePath.startsWith(root)) {
        response.writeHead(403);
        response.end('forbidden');
        return;
      }
      const content = await fs.readFile(filePath);
      const type = filePath.endsWith('.html') ? 'text/html; charset=utf-8' : filePath.endsWith('.mjs') ? 'text/javascript; charset=utf-8' : filePath.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/octet-stream';
      response.writeHead(200, { 'content-type': type });
      response.end(content);
    } catch {
      response.writeHead(404);
      response.end('not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.afterAll(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

function withMagic(text, length = 1024) {
  const buffer = Buffer.alloc(length, 0);
  Buffer.from(text, 'ascii').copy(buffer, 0);
  return buffer;
}

function wadWithLumps(lumps, magic = 'IWAD') {
  const directoryOffset = 12;
  const directoryLength = lumps.length * 16;
  const buffer = Buffer.alloc(directoryOffset + directoryLength, 0);
  Buffer.from(magic, 'ascii').copy(buffer, 0);
  buffer.writeUInt32LE(lumps.length, 4);
  buffer.writeUInt32LE(directoryOffset, 8);
  lumps.forEach((name, index) => buffer.write(name, directoryOffset + index * 16 + 8, 8, 'ascii'));
  return buffer;
}

function pakWithNames(names) {
  if (names.length === 0) return withMagic('PACK', 16);
  const directoryOffset = 12;
  const directoryLength = names.length * 64;
  const buffer = Buffer.alloc(directoryOffset + directoryLength, 0);
  Buffer.from('PACK', 'ascii').copy(buffer, 0);
  buffer.writeUInt32LE(directoryOffset, 4);
  buffer.writeUInt32LE(directoryLength, 8);
  names.forEach((name, index) => buffer.write(name, directoryOffset + index * 64, 56, 'ascii'));
  return buffer;
}

function zipWithEntryName(name) {
  const nameBytes = Buffer.from(name, 'ascii');
  const buffer = Buffer.alloc(30 + nameBytes.length, 0);
  buffer[0] = 0x50;
  buffer[1] = 0x4b;
  buffer[2] = 0x03;
  buffer[3] = 0x04;
  buffer.writeUInt16LE(nameBytes.length, 26);
  nameBytes.copy(buffer, 30);
  return buffer;
}

async function writeCases(testInfo, files) {
  const directory = path.join(testInfo.outputDir, 'byo-acceptance');
  await fs.mkdir(directory, { recursive: true });
  const written = [];
  for (const [name, bytes] of Object.entries(files)) {
    const target = path.join(directory, name);
    await fs.writeFile(target, bytes);
    written.push(target);
  }
  return { directory, written };
}

function addLocalRequestGuard(page) {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  return requests;
}

function expectLocalOnly(requests) {
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every((url) => url.startsWith(baseUrl))).toBe(true);
  expect(requests.some((url) => /upload|api\.|github\.com|raw\.github/i.test(url))).toBe(false);
  expect(requests.some((url) => !url.startsWith('http://127.0.0.1'))).toBe(false);
}

async function waitForResults(page, expectedFiles) {
  await expect(page.locator('#results')).toBeVisible();
  await page.waitForFunction((expected) => Boolean(window.__legendaryByoResults) && window.__legendaryByoResults.files === expected, expectedFiles);
}

test('Legendary BYOG page reads the generated manifest and validates local classic PC game files without uploading', async ({ page }) => {
  const requests = addLocalRequestGuard(page);
  await page.goto(`${baseUrl}/demo/legendary-byo.html`);
  await expect(page.locator('#manifestStatus')).toContainText('curated legendary games loaded');
  const manifest = await page.evaluate(() => window.__legendaryByoManifest);
  expect(manifest.games).toBeGreaterThanOrEqual(100);
  expect(manifest.byog).toBeGreaterThanOrEqual(10);

  const fixtureDir = path.join(root, 'byo-fixtures');
  const names = ['doom.wad', 'doom-3.pk4', 'quake.pak', 'quake-iii-arena.pk3', 'diablo.mpq', 'wolfenstein-3d.wl6'];
  await page.setInputFiles('#fileInput', names.map((name) => path.join(fixtureDir, name)));
  await waitForResults(page, 6);
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('Doom');
  expect(text).toContain('Doom 3');
  expect(text).toContain('Quake');
  expect(text).toContain('Quake III Arena');
  expect(text).toContain('Diablo');
  expect(text).toContain('Wolfenstein 3D');
  expect(text).toContain('IDENTITY_CONFIRMED');
  expect(text).toContain('Not executed in this page');
  await expect(page.locator('#status')).toContainText('No file was uploaded');
  await expect(page.locator('#status')).toContainText('does not start or execute any game runtime');
  const results = await page.evaluate(() => window.__legendaryByoResults);
  expect(results.files).toBe(6);
  expect(results.valid).toBe(6);
  expect(results.matched.length).toBe(6);
  expect(results.rows.every((row) => row.status === 'IDENTITY_CONFIRMED')).toBe(true);
  expect(results.rows.every((row) => row.identity_confirmed === true)).toBe(true);
  expect(results.runtime.executed).toBe(0);
  expect(results.rows.every((row) => row.runtime_status === 'RUNTIME_NOT_STARTED')).toBe(true);
  const links = await page.locator('#resultBody a').evaluateAll((items) => items.map((item) => ({ href: item.getAttribute('href'), rel: item.getAttribute('rel'), target: item.getAttribute('target') })));
  expect(links.length).toBeGreaterThanOrEqual(6);
  for (const link of links) {
    expect(link.href).toMatch(/^https:\/\//);
    expect(link.rel).toContain('noopener');
    expect(link.target).toBe('_blank');
  }
  expectLocalOnly(requests);
});

test('BYOG valid formats without identity evidence are FORMAT_DETECTED_IDENTITY_UNCONFIRMED and never fall back to the first candidate', async ({ page }, testInfo) => {
  const requests = addLocalRequestGuard(page);
  const { written } = await writeCases(testInfo, {
    'mystery-level.wad': wadWithLumps(['MAP01', 'THINGS']),
    'wrong-name.wad': wadWithLumps(['E1M1'], 'PWAD'),
    'unknown-shooter.pak': pakWithNames([]),
    'doom.pak': withMagic('PACK', 16),
  });
  await page.goto(`${baseUrl}/demo/legendary-byo.html`);
  await expect(page.locator('#manifestStatus')).toContainText('curated legendary games loaded');
  await page.setInputFiles('#fileInput', written);
  await waitForResults(page, 4);
  const results = await page.evaluate(() => window.__legendaryByoResults);
  expect(results.files).toBe(4);
  expect(results.valid).toBe(4);
  expect(results.matched.length).toBe(0);
  for (const row of results.rows) {
    expect(row.status).toBe('FORMAT_DETECTED_IDENTITY_UNCONFIRMED');
    expect(row.identity_confirmed).toBe(false);
    expect(row.game_id).toBeNull();
    expect(row.game_title).toBeNull();
    expect(row.runtime_status).toBe('NOT_APPLICABLE');
  }
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('FORMAT_DETECTED_IDENTITY_UNCONFIRMED');
  expect(text).toContain('no game is claimed');
  expect(text).not.toContain('Identity confirmed');
  expect(await page.locator('#resultBody tr').evaluateAll((rows) => rows.every((row) => row.dataset.gameId === ''))).toBe(true);
  expectLocalOnly(requests);
});

test('BYOG internal structure identifiers confirm a game even when the filename is wrong', async ({ page }, testInfo) => {
  const requests = addLocalRequestGuard(page);
  const { written } = await writeCases(testInfo, {
    'unlabeled-pack.pk4': zipWithEntryName('doom-3/base/readme.txt'),
    'unlabeled-archive.pak': pakWithNames(['quake-ii/readme.txt']),
  });
  await page.goto(`${baseUrl}/demo/legendary-byo.html`);
  await expect(page.locator('#manifestStatus')).toContainText('curated legendary games loaded');
  await page.setInputFiles('#fileInput', written);
  await waitForResults(page, 2);
  const results = await page.evaluate(() => window.__legendaryByoResults);
  expect(results.files).toBe(2);
  expect(results.valid).toBe(2);
  expect(results.matched.length).toBe(2);
  expect(results.rows.map((row) => row.game_id)).toEqual(['doom-3', 'quake-ii']);
  for (const row of results.rows) {
    expect(row.status).toBe('IDENTITY_CONFIRMED');
    expect(row.identity_confirmed).toBe(true);
    expect(row.identity_evidence.length).toBe(1);
    expect(row.identity_evidence[0].source).toBe('internal_structure');
  }
  expect(results.rows[0].runtime_status).toBe('RUNTIME_NOT_STARTED');
  expect(results.rows[1].runtime_status).toBe('RUNTIME_URL_MISSING');
  expect(results.runtime.executed).toBe(0);
  expect(results.runtime.errors).toContain('unlabeled-archive.pak');
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('Doom 3');
  expect(text).toContain('Quake II');
  expect(text).toContain('internal_structure');
  expectLocalOnly(requests);
});

test('BYOG corrupt files with valid extensions and unknown formats are reported honestly', async ({ page }, testInfo) => {
  const requests = addLocalRequestGuard(page);
  const { written } = await writeCases(testInfo, {
    'broken.wad': Buffer.from('not a wad file'),
    'broken.pk4': Buffer.from('not a zip file'),
    'empty.pak': Buffer.alloc(0),
    'mystery.xyz': Buffer.from('unknown format bytes'),
  });
  await page.goto(`${baseUrl}/demo/legendary-byo.html`);
  await expect(page.locator('#manifestStatus')).toContainText('curated legendary games loaded');
  await page.setInputFiles('#fileInput', written);
  await waitForResults(page, 4);
  const results = await page.evaluate(() => window.__legendaryByoResults);
  expect(results.files).toBe(4);
  expect(results.valid).toBe(0);
  expect(results.matched.length).toBe(0);
  const byName = Object.fromEntries(results.rows.map((row) => [row.file_name, row]));
  expect(byName['broken.wad'].status).toBe('INVALID_FORMAT');
  expect(byName['broken.pk4'].status).toBe('INVALID_FORMAT');
  expect(byName['empty.pak'].status).toBe('INVALID_FORMAT');
  expect(byName['mystery.xyz'].status).toBe('UNSUPPORTED_FORMAT');
  expect(results.rows.every((row) => row.identity_confirmed === false && row.game_id === null)).toBe(true);
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('INVALID_FORMAT');
  expect(text).toContain('UNSUPPORTED_FORMAT');
  expectLocalOnly(requests);
});

test('BYOG runtime errors are shown honestly and the page never claims a runtime executed', async ({ page }, testInfo) => {
  const requests = addLocalRequestGuard(page);
  const { written } = await writeCases(testInfo, {
    'quake-ii.pak': pakWithNames(['baseq2/readme.txt']),
  });
  const fixtureDir = path.join(root, 'byo-fixtures');
  await page.goto(`${baseUrl}/demo/legendary-byo.html`);
  await expect(page.locator('#manifestStatus')).toContainText('curated legendary games loaded');
  await page.setInputFiles('#fileInput', [...written, path.join(fixtureDir, 'doom.wad')]);
  await waitForResults(page, 2);
  const results = await page.evaluate(() => window.__legendaryByoResults);
  expect(results.files).toBe(2);
  expect(results.matched.length).toBe(2);
  const byName = Object.fromEntries(results.rows.map((row) => [row.file_name, row]));
  expect(byName['quake-ii.pak'].game_id).toBe('quake-ii');
  expect(byName['quake-ii.pak'].status).toBe('IDENTITY_CONFIRMED');
  expect(byName['quake-ii.pak'].runtime_status).toBe('RUNTIME_URL_MISSING');
  expect(byName['doom.wad'].game_id).toBe('doom');
  expect(byName['doom.wad'].runtime_status).toBe('RUNTIME_NOT_STARTED');
  expect(results.runtime.executed).toBe(0);
  expect(results.runtime.errors).toEqual(['quake-ii.pak']);
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('Runtime URL unavailable — not executed');
  expect(text).toContain('Not executed in this page — validation only');
  expect(text).not.toContain('Launch succeeded');
  expect(text).not.toContain('PLAYABLE');
  await expect(page.locator('#status')).toContainText('This page does not start or execute any game runtime');
  await expect(page.locator('#status')).toContainText('No file was uploaded');
  expect(requests.length).toBeGreaterThan(0);
  expectLocalOnly(requests);
});
