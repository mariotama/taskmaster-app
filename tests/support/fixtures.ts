import { test as base, expect } from '@playwright/test';
import { newCredentials, type Credentials } from './users';

export interface RegisteredUser extends Credentials {
  /** Authorization header with this user's token */
  headers: { Authorization: string };
  token: string;
}

const apiUrl = process.env.API_URL ?? 'http://localhost:3000';

/**
 * - `request` calls the API, also in the E2E tests, whose pages use the web URL.
 * - `user` is a new account, registered through the API for each test.
 */
export const test = base.extend<{ user: RegisteredUser }>({
  request: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: `${apiUrl}/api/v1/`,
    });
    await use(context);
    await context.dispose();
  },
  user: async ({ request }, use) => {
    const credentials = newCredentials();
    const response = await request.post('auth/register', { data: credentials });
    expect(response.status(), 'register the test user').toBe(201);
    const { data } = await response.json();
    await use({
      ...credentials,
      token: data.token,
      headers: { Authorization: `Bearer ${data.token}` },
    });
  },
});

export { expect };
