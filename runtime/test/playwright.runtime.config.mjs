import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'browser-platform.spec.mjs',
  timeout: 60000,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { headless: true, actionTimeout: 15000, navigationTimeout: 30000 },
});
