import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests', testMatch: '*.spec.ts', fullyParallel: true, timeout: 20_000, reporter: 'list',
  use: { channel: process.env.CI ? undefined : 'chrome' },
  webServer: [
    // Astro moves its server to the background when an agent starts it. --ignore-lock keeps it in the foreground, where Playwright can watch it.
    { command: 'npx astro preview --host 127.0.0.1 --port 4321 --ignore-lock', url: 'http://127.0.0.1:4321', reuseExistingServer: !process.env.CI },
    { command: 'node tests/stand-in.mjs', url: 'http://127.0.0.1:4322', reuseExistingServer: false }
  ]
})
