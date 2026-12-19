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

test('Legendary BYOG page reads the generated manifest and validates local classic PC game files without uploading', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(`${baseUrl}/demo/legendary-byo.html`);
  await expect(page.locator('#manifestStatus')).toContainText('curated legendary games loaded');
  const manifest = await page.evaluate(() => window.__legendaryByoManifest);
  expect(manifest.games).toBeGreaterThanOrEqual(100);
  expect(manifest.byog).toBeGreaterThanOrEqual(10);

  const fixtureDir = path.join(root, 'byo-fixtures');
  const names = ['doom.wad', 'doom-3.pk4', 'quake.pak', 'quake-iii-arena.pk3', 'diablo.mpq', 'wolfenstein-3d.wl6'];
  await page.setInputFiles('#fileInput', names.map((name) => path.join(fixtureDir, name)));
  await expect(page.locator('#results')).toBeVisible();
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('Doom');
  expect(text).toContain('Doom 3');
  expect(text).toContain('Quake');
  expect(text).toContain('Quake III Arena');
  expect(text).toContain('Diablo');
  expect(text).toContain('Wolfenstein 3D');
  await expect(page.locator('#status')).toContainText('No file was uploaded');
  const results = await page.evaluate(() => window.__legendaryByoResults);
  expect(results.files).toBe(6);
  expect(results.valid).toBe(6);
  expect(results.matched.length).toBe(6);
  const links = await page.locator('#resultBody a').evaluateAll((items) => items.map((item) => ({ href: item.getAttribute('href'), rel: item.getAttribute('rel'), target: item.getAttribute('target') })));
  expect(links.length).toBeGreaterThanOrEqual(6);
  for (const link of links) {
    expect(link.href).toMatch(/^https:\/\//);
    expect(link.rel).toContain('noopener');
    expect(link.target).toBe('_blank');
  }
  expect(requests.every((url) => url.startsWith(baseUrl))).toBe(true);
  expect(requests.some((url) => /upload|api\.|github\.com|raw\.github/i.test(url))).toBe(false);
});
