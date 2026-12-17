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
      const type = filePath.endsWith('.html') ? 'text/html; charset=utf-8' : filePath.endsWith('.mjs') ? 'text/javascript; charset=utf-8' : 'application/octet-stream';
      response.writeHead(200, { 'content-type': type });
      response.end(content);
    } catch {
      response.writeHead(404);
      response.end('not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

test('BYO local file import detects synthetic fixtures without uploading', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(`${baseUrl}/demo/byo-import.html`);
  const fixtureDir = path.join(root, 'byo-fixtures');
  const names = ['sample.nes', 'sample.sfc', 'sample.gb', 'sample.gba', 'sample.nds', 'sample.z64', 'sample.md', 'sample.cue', 'sample.bin', 'sample.chd', 'sample.pbp', 'sample.iso', 'sample.zip'];
  await page.setInputFiles('#fileInput', names.map((name) => path.join(fixtureDir, name)));
  await expect(page.locator('#status')).toContainText('No network request was made');
  await expect(page.locator('#results')).toBeVisible();
  const text = await page.locator('#resultBody').innerText();
  expect(text).toContain('sample.nes');
  expect(text).toContain('nes');
  expect(text).toContain('nintendo-64');
  expect(text).toContain('playstation');
  expect(text).toContain('zip');
  expect(text).toContain('sample.iso');
  expect(requests.every((url) => url.startsWith(baseUrl))).toBe(true);
  expect(requests.some((url) => /upload|api\.|github|raw\./i.test(url))).toBe(false);
});
