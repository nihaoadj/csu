import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4187'
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  use: {
    baseURL,
    channel: process.env.BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'chrome' : undefined),
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
  },
  webServer: { command: 'npm run preview -- --port 4187 --strictPort --bypass-lock', url: baseURL },
})
