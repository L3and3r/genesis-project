import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests tegen de productie-build (vite preview).
 * Eerste keer lokaal: `npx playwright install chromium`.
 * Eigen Chrome gebruiken kan met PW_CHROME_PATH=/pad/naar/chrome.
 */
const executablePath = process.env.PW_CHROME_PATH

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: 'http://localhost:4174',
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4174 --strictPort',
    url: 'http://localhost:4174',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, grepInvert: /@mobile/ },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true }, grep: /@mobile/ },
  ],
})
