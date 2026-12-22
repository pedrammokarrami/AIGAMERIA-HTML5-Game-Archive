import { defineConfig } from '@playwright/test';

// Configuration for the recovery probe only: it runs recovery/*.spec.mjs, not
// the canonical tests/ probes. The recovery spec records measured outcomes and
// does not fail on an unrecovered game; scripts/inxanity-recovery-apply.mjs
// upgrades only the ports whose own probe passed.
export default defineConfig({
  testDir: './recovery',
  timeout: 180_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  retries: 0,
  reporter: [
    ['list'],
    ['json', { outputFile: 'validation/recovery-results/playwright-results.json' }]
  ],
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
