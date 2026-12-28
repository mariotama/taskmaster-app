import { defineConfig } from 'cypress';

export default defineConfig({
  // Public values the tests can read with Cypress.expose()
  expose: { apiUrl: process.env.API_URL ?? 'http://localhost:3000' },
  e2e: {
    baseUrl: process.env.WEB_URL ?? 'http://localhost:4200',
    specPattern: 'e2e/**/*.cy.ts',
    supportFile: 'support/e2e.ts',
    screenshotsFolder: 'screenshots',
  },
});
