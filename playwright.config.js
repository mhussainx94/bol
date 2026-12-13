import { defineConfig, devices } from '@playwright/test';

// Runs the smoke tests against a local static server.
// To use an installed Chrome instead of Playwright's browser, set CHROME_PATH.
export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:5173',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}
  },
  webServer: {
    command: 'npx http-server . -p 5173 -c-1 -s',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30_000
  }
});
