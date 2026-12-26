import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests', testMatch: '*.spec.ts', fullyParallel: true, timeout: 20_000, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4321', channel: process.env.CI ? undefined : 'chrome' },
  webServer: { command: 'npx astro preview --host 127.0.0.1 --port 4321', url: 'http://127.0.0.1:4321', reuseExistingServer: !process.env.CI }
})
