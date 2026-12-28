import type { APIResponse } from '@playwright/test';
import { expect, test } from '../support/fixtures';
import { newCredentials } from '../support/users';

test('AC-AUTH-01: registering returns my data and a token that works', async ({
  request,
}) => {
  const credentials = newCredentials();

  const response = await request.post('auth/register', { data: credentials });

  expect(response.status()).toBe(201);
  const { data } = await response.json();
  expect(data.user).toMatchObject({
    email: credentials.email,
    username: credentials.username,
    level: 1,
    currentXp: 0,
  });

  const me = await request.get('auth/me', {
    headers: { Authorization: `Bearer ${data.token}` },
  });
  expect(me.status()).toBe(200);
  expect((await me.json()).data.email).toBe(credentials.email);
});

test.describe('AC-AUTH-02: no response includes the password or its hash', () => {
  async function expectNoPassword(response: APIResponse) {
    expect(response.ok()).toBe(true);
    const body = await response.text();
    expect(body).not.toContain('"password"');
    // bcrypt hashes start with $2a$, $2b$ or $2y$
    expect(body).not.toMatch(/\$2[aby]\$/);
  }

  test('on registration', async ({ request }) => {
    await expectNoPassword(
      await request.post('auth/register', { data: newCredentials() }),
    );
  });

  test('on login', async ({ request, user }) => {
    const { email, password } = user;
    await expectNoPassword(
      await request.post('auth/login', { data: { email, password } }),
    );
  });

  test('when viewing the profile', async ({ request, user }) => {
    await expectNoPassword(
      await request.get('users/profile', { headers: user.headers }),
    );
  });

  test('when changing the password', async ({ request, user }) => {
    await expectNoPassword(
      await request.patch('users/profile', {
        headers: user.headers,
        data: { password: 'a-new-password' },
      }),
    );
  });
});

test('AC-AUTH-03: registering with an email already in use returns 409', async ({
  request,
  user,
}) => {
  const response = await request.post('auth/register', {
    data: { ...newCredentials(), email: user.email },
  });

  expect(response.status()).toBe(409);
});

test('AC-AUTH-04: a password shorter than 6 characters returns 400 and explains why', async ({
  request,
}) => {
  const response = await request.post('auth/register', {
    data: { ...newCredentials(), password: '12345' },
  });

  expect(response.status()).toBe(400);
  expect((await response.json()).message).toContain(
    'Password must be at least 6 characters long',
  );
});

test('AC-AUTH-05: a field that is not allowed on registration returns 400', async ({
  request,
}) => {
  const response = await request.post('auth/register', {
    data: { ...newCredentials(), level: 99 },
  });

  expect(response.status()).toBe(400);
  expect((await response.json()).message).toContain(
    'property level should not exist',
  );
});

test('AC-AUTH-07: an unknown email and a wrong password return the same 401', async ({
  request,
  user,
}) => {
  const wrongPassword = await request.post('auth/login', {
    data: {
      email: user.email,
      password: 'not-the-password',
    },
  });
  const unknown = newCredentials();
  const unknownEmail = await request.post('auth/login', {
    data: { email: unknown.email, password: unknown.password },
  });

  expect(wrongPassword.status()).toBe(401);
  expect(unknownEmail.status()).toBe(401);
  expect((await unknownEmail.json()).message).toBe(
    (await wrongPassword.json()).message,
  );
});

test.describe('AC-AUTH-08: a private route returns 401', () => {
  test('with no token', async ({ request }) => {
    const response = await request.get('tasks');
    expect(response.status()).toBe(401);
  });

  test('with an invalid token', async ({ request }) => {
    const response = await request.get('tasks', {
      headers: { Authorization: 'Bearer not-a-token' },
    });
    expect(response.status()).toBe(401);
  });
});

test('AC-AUTH-06: I log in with only my email and password', async ({
  request,
  user,
}) => {
  const response = await request.post('auth/login', {
    data: { email: user.email, password: user.password },
  });

  expect(response.status()).toBe(200);
  expect((await response.json()).data.user.email).toBe(user.email);
});

test('AC-AUTH-10: changing my email to one already in use returns 409', async ({
  request,
  user,
}) => {
  const other = newCredentials();
  await request.post('auth/register', { data: other });

  const response = await request.patch('users/profile', {
    headers: user.headers,
    data: { email: other.email },
  });

  expect(response.status()).toBe(409);
});

test.describe('AC-AUTH-11: emails are not case-sensitive', () => {
  test('on login', async ({ request, user }) => {
    const response = await request.post('auth/login', {
      data: { email: user.email.toUpperCase(), password: user.password },
    });
    expect(response.status()).toBe(200);
  });

  test('when checking if an email is in use', async ({ request, user }) => {
    const response = await request.post('auth/register', {
      data: { ...newCredentials(), email: user.email.toUpperCase() },
    });
    expect(response.status()).toBe(409);
  });
});
