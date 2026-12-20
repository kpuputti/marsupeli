import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'test/e2e',
  timeout: 120_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    ...devices['iPhone SE'],
    browserName: 'webkit',
    baseURL: 'http://localhost:4173/marsupeli/',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --strictPort',
    url: 'http://localhost:4173/marsupeli/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
