import { test as base, expect } from '@playwright/test';
import { newCredentials, type Credentials } from './users';

export interface RegisteredUser extends Credentials {
  /** Authorization header with this user's token */
  headers: { Authorization: string };
}

/** Adds `user`: a new account, registered through the API for each test. */
export const test = base.extend<{ user: RegisteredUser }>({
  user: async ({ request }, use) => {
    const credentials = newCredentials();
    const response = await request.post('auth/register', { data: credentials });
    expect(response.status(), 'register the test user').toBe(201);
    const { data } = await response.json();
    await use({
      ...credentials,
      headers: { Authorization: `Bearer ${data.token}` },
    });
  },
});

export { expect };
