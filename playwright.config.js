import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  timeout: 75_000,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  webServer: {
    command:
      'npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4173',
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
    reuseExistingServer: false,
  },
})
