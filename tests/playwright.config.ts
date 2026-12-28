import { defineConfig } from '@playwright/test';

const apiUrl = process.env.API_URL ?? 'http://localhost:3000';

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
      use: { baseURL: `${apiUrl}/api/v1/` },
    },
  ],
});
