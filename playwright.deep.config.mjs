import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './recovery',
  testMatch: 'deep.spec.mjs',
  timeout: 420_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: [['list']],
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: false,
    locale: 'en-US',
    launchOptions: {
      args: [
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader',
        '--no-sandbox',
        '--disable-dev-shm-usage'
      ]
    }
  }
});
