import type { Page } from '@playwright/test';
import { test as base, expect } from './fixtures';

/**
 * Adds `signedInPage`: a page where `user` already has a session. Only the
 * login tests go through the form, so the others are faster and do not fail
 * when the login does.
 */
export const test = base.extend<{ signedInPage: Page }>({
  signedInPage: async ({ page, user }, use) => {
    await page.addInitScript(
      (token) => localStorage.setItem('auth_token', token),
      user.token,
    );
    await use(page);
  },
});

export { expect };
