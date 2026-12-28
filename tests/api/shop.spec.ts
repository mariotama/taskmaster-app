import { expect, test } from '../support/fixtures';
import { buy, findItem, getInventory, type ShopItem } from '../support/shop';
import { createTask, earn, getProgress } from '../support/tasks';
import { newCredentials } from '../support/users';

const fiftyCoins = { xpReward: 1, coinReward: 50 };

test('AC-SHOP-01: a new user starts with 0 coins', async ({
  request,
  user,
}) => {
  expect((await getProgress(request, user)).coins).toBe(0);
});

test('AC-SHOP-02: the shop only shows items for my level that I do not own', async ({
  request,
  user,
}) => {
  const listShop = async () => {
    const response = await request.get('shop', { headers: user.headers });
    const items: ShopItem[] = (await response.json()).data;
    expect(items.filter(({ requiredLevel }) => requiredLevel > 1)).toEqual([]);
    return items.map(({ name }) => name);
  };
  expect(await listShop()).toContain('Focus Stone');

  await earn(request, user, fiftyCoins);
  await buy(request, user, 'Focus Stone');

  const afterBuying = await listShop();
  expect(afterBuying).not.toContain('Focus Stone');
  expect(afterBuying).toContain('Basic Cap');
});

test('AC-SHOP-03: buying deducts the price and adds the item unequipped', async ({
  request,
  user,
}) => {
  await earn(request, user, fiftyCoins);
  await buy(request, user, 'Focus Stone');

  expect((await getProgress(request, user)).coins).toBe(0);
  expect(await getInventory(request, user)).toEqual([
    expect.objectContaining({
      isEquipped: false,
      equipment: expect.objectContaining({ name: 'Focus Stone' }),
    }),
  ]);
});

test('AC-SHOP-04: buying without enough coins returns 400 and changes nothing', async ({
  request,
  user,
}) => {
  await earn(request, user, fiftyCoins);
  const { id } = await findItem(request, user, 'Basic Cap');

  const response = await request.post(`shop/purchase/${id}`, {
    headers: user.headers,
  });

  expect(response.status()).toBe(400);
  expect((await getProgress(request, user)).coins).toBe(50);
  expect(await getInventory(request, user)).toEqual([]);
});

test('AC-SHOP-05: buying an item above my level returns 403', async ({
  request,
  user,
}) => {
  const { id } = await findItem(request, user, 'Focus Helmet');
  const response = await request.post(`shop/purchase/${id}`, {
    headers: user.headers,
  });
  expect(response.status()).toBe(403);
});

test('AC-SHOP-06: buying an item I already own returns 400', async ({
  request,
  user,
}) => {
  await earn(request, user, fiftyCoins);
  await earn(request, user, fiftyCoins);
  await buy(request, user, 'Focus Stone');
  const { id } = await findItem(request, user, 'Focus Stone');

  const response = await request.post(`shop/purchase/${id}`, {
    headers: user.headers,
  });

  expect(response.status()).toBe(400);
  expect((await getProgress(request, user)).coins).toBe(50);
});

test('AC-SHOP-07: buying the same item several times at once charges it once', async ({
  request,
  user,
}) => {
  await earn(request, user, fiftyCoins);
  await earn(request, user, fiftyCoins);
  const { id } = await findItem(request, user, 'Focus Stone');

  const responses = await Promise.all(
    Array.from({ length: 6 }, () =>
      request.post(`shop/purchase/${id}`, { headers: user.headers }),
    ),
  );

  const statuses = responses.map((response) => response.status()).sort();
  expect(statuses).toEqual([201, 400, 400, 400, 400, 400]);
  expect(await getInventory(request, user)).toHaveLength(1);
  expect((await getProgress(request, user)).coins).toBe(50);
});

test.describe('AC-SHOP-08: only one item of each type is equipped', () => {
  let capId: number;
  let helmetId: number;

  test.beforeEach(async ({ request, user }) => {
    // Level 5 unlocks a second item for the head, and pays for both
    for (let task = 1; task <= 10; task++) {
      await earn(request, user, { xpReward: 100, coinReward: 50 });
    }
    capId = await buy(request, user, 'Basic Cap');
    helmetId = await buy(request, user, 'Focus Helmet');
  });

  test('when equipping one after another', async ({ request, user }) => {
    for (const id of [capId, helmetId]) {
      const response = await request.post(`shop/equip/${id}`, {
        headers: user.headers,
      });
      expect(response.status()).toBe(201);
    }

    const inventory = await getInventory(request, user);
    const equipped = inventory.filter(({ isEquipped }) => isEquipped);
    expect(equipped.map(({ id }) => id)).toEqual([helmetId]);
  });

  test('when equipping both at once', async ({ request, user }) => {
    await Promise.all(
      [capId, helmetId].map((id) =>
        request.post(`shop/equip/${id}`, { headers: user.headers }),
      ),
    );

    const inventory = await getInventory(request, user);
    expect(inventory.filter(({ isEquipped }) => isEquipped)).toHaveLength(1);
  });
});

test("AC-SHOP-09: equipping someone else's item returns 404", async ({
  request,
  user,
}) => {
  await earn(request, user, fiftyCoins);
  const id = await buy(request, user, 'Focus Stone');
  const other = await request.post('auth/register', { data: newCredentials() });
  const { token } = (await other.json()).data;

  const response = await request.post(`shop/equip/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(response.status()).toBe(404);
});

test('AC-SHOP-10: the balance matches the history after simultaneous operations', async ({
  request,
  user,
}) => {
  const { headers } = user;
  await earn(request, user, fiftyCoins);
  await earn(request, user, fiftyCoins);
  await earn(request, user, fiftyCoins);
  const items = await Promise.all(
    ['Focus Stone', 'Basic Cap'].map((name) => findItem(request, user, name)),
  );
  const tasks = await Promise.all(
    Array.from({ length: 4 }, () =>
      createTask(request, user, { xpReward: 1, coinReward: 10 }),
    ),
  );

  const responses = await Promise.all([
    ...items.map(({ id }) => request.post(`shop/purchase/${id}`, { headers })),
    ...tasks.map((id) => request.post(`tasks/${id}/complete`, { headers })),
  ]);
  for (const response of responses) expect(response.status()).toBe(201);

  const response = await request.get('wallet/transactions?limit=50', {
    headers,
  });
  const transactions: { type: string; amount: number }[] = (
    await response.json()
  ).data.transactions;
  const total = transactions.reduce(
    (sum, { type, amount }) => sum + (type === 'income' ? amount : -amount),
    0,
  );
  // 150 earned before, 150 spent and 40 earned at the same time
  expect(total).toBe(40);
  expect((await getProgress(request, user)).coins).toBe(40);
});

test('AC-SHOP-11: the wallet summary adds up every transaction', async ({
  request,
  user,
}) => {
  for (let task = 1; task <= 7; task++) {
    await earn(request, user, { xpReward: 1, coinReward: 10 });
  }
  await buy(request, user, 'Focus Stone');

  const response = await request.get('wallet/summary', {
    headers: user.headers,
  });
  expect((await response.json()).data).toMatchObject({
    currentBalance: 20,
    summary: { totalIncome: 70, totalExpense: 50, net: 20 },
  });
});

test('AC-SHOP-12: filtering by a rarity that does not exist returns 400', async ({
  request,
  user,
}) => {
  const response = await request.get('shop/catalog?rarity=mythic', {
    headers: user.headers,
  });
  expect(response.status()).toBe(400);
});
