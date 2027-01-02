import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  reporter: 'list',
  workers: 2,
  timeout: 30000,
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4189 --strictPort --mode test',
    url: 'http://127.0.0.1:4189',
    reuseExistingServer: false,
  },
  use: { baseURL: 'http://127.0.0.1:4189', reducedMotion: 'reduce' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true } },
  ],
})
