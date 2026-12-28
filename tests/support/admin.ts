import type { APIRequestContext } from '@playwright/test';

/** Logs in as the admin that docker compose creates and returns its headers. */
export async function adminHeaders(request: APIRequestContext) {
  const response = await request.post('auth/login', {
    data: {
      email: process.env.ADMIN_EMAIL ?? 'admin@example.com',
      password: process.env.ADMIN_PASSWORD ?? 'local-admin-password',
    },
  });
  const { data } = await response.json();
  return { Authorization: `Bearer ${data?.token}` };
}
