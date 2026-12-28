import { adminHeaders } from '../support/admin';
import { expect, test } from '../support/fixtures';
import { newCredentials } from '../support/users';

const item = {
  name: 'Test item',
  description: 'Should never be created',
  icon: 'icon',
  type: 'head',
  rarity: 'common',
  price: 1,
  stats: { xpBonus: 1 },
  requiredLevel: 1,
};

test.describe('AC-AUTH-09: a user without the admin role gets 403', () => {
  test('when listing users', async ({ request, user }) => {
    const response = await request.get('users', { headers: user.headers });
    expect(response.status()).toBe(403);
  });

  test('when viewing another user', async ({ request, user }) => {
    const other = await request.post('auth/register', {
      data: newCredentials(),
    });
    const { id } = (await other.json()).data.user;

    const response = await request.get(`users/${id}`, {
      headers: user.headers,
    });
    expect(response.status()).toBe(403);
  });

  test('when deleting a user', async ({ request, user }) => {
    // An ID that does not exist, so a failure never deletes real data
    const response = await request.delete('users/999999999', {
      headers: user.headers,
    });
    expect(response.status()).toBe(403);
  });

  test('when creating an item', async ({ request, user }) => {
    const response = await request.post('shop/catalog', {
      headers: user.headers,
      // An invalid price, so a failure never adds the item to the shop
      data: { ...item, price: -1 },
    });
    expect(response.status()).toBe(403);
  });

  test('when forcing the daily reset', async ({ request, user }) => {
    const response = await request.post('tasks/reset-daily', {
      headers: user.headers,
    });
    expect(response.status()).toBe(403);
  });
});

test('AC-AUTH-09: an admin can list users', async ({ request }) => {
  const response = await request.get('users', {
    headers: await adminHeaders(request),
  });

  expect(response.status()).toBe(200);
  expect((await response.json()).data.total).toBeGreaterThan(0);
});

test.describe('AC-AUTH-09: a user cannot make themselves an admin', () => {
  test('when registering', async ({ request }) => {
    const response = await request.post('auth/register', {
      data: { ...newCredentials(), role: 'admin' },
    });
    expect(response.status()).toBe(400);
  });

  test('by editing their profile', async ({ request, user }) => {
    const response = await request.patch('users/profile', {
      headers: user.headers,
      data: { role: 'admin' },
    });
    expect(response.status()).toBe(400);
  });
});
