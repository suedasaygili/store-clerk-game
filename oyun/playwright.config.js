import { defineConfig } from '@playwright/test';

const chromium = process.env.PW_CHROMIUM;

export default defineConfig({
  testDir: './testler/e2e',
  webServer: { command: 'npm run dev -- --port 5180 --strictPort', url: 'http://localhost:5180', reuseExistingServer: true },
  use: {
    baseURL: 'http://localhost:5180',
    deviceScaleFactor: 1,
    launchOptions: chromium ? { executablePath: chromium } : {},
  },
});
