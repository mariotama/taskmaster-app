import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  fullyParallel: true,
  // Fails in CI if a test.only is committed by mistake
  forbidOnly: !!process.env.CI,
  // No retries: a test that only passes sometimes is a defect to investigate
  retries: 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  projects: [
    {
      name: 'api',
      testDir: './api',
    },
    {
      name: 'e2e',
      testDir: './e2e',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.WEB_URL ?? 'http://localhost:4200',
        // Only a failure needs its trace and screenshot
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
      },
    },
  ],
});
