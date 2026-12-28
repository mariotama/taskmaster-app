import { defineConfig } from 'vitest/config';

// Only the contract tests use Vitest
export default defineConfig({
  test: {
    include: ['contract/**/*.contract.ts'],
    environment: 'jsdom',
    setupFiles: ['contract/setup.ts'],
    globalSetup: ['contract/global-setup.ts'],
  },
});
