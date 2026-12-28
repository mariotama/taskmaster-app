import type { APIRequestContext } from '@playwright/test';
import { expect, test, type RegisteredUser } from '../support/fixtures';
import { createTask, getProgress, type TaskData } from '../support/tasks';

interface Achievement {
  name: string;
  isUnlocked: boolean;
}

interface Transaction {
  amount: number;
  description: string;
}

/** Creates a task, completes it and returns the progression result. */
async function earn(
  request: APIRequestContext,
  user: RegisteredUser,
  reward: Pick<TaskData, 'xpReward' | 'coinReward'>,
) {
  const id = await createTask(request, user, reward);
  const response = await request.post(`tasks/${id}/complete`, {
    headers: user.headers,
  });
  expect(response.status(), 'complete the test task').toBe(201);
  return (await response.json()).data;
}

/** The coins received for unlocking achievements, from the wallet history. */
async function achievementPayments(
  request: APIRequestContext,
  user: RegisteredUser,
) {
  const response = await request.get('wallet/transactions?limit=50', {
    headers: user.headers,
  });
  const transactions: Transaction[] = (await response.json()).data.transactions;
  return transactions
    .filter(({ description }) => description.startsWith('Achievement'))
    .map(({ amount, description }) => ({ amount, description }));
}

test('AC-PROG-01: levelling up keeps the leftover XP', async ({
  request,
  user,
}) => {
  const small = { xpReward: 10, coinReward: 0 };
  expect(await earn(request, user, small)).toMatchObject({
    currentLevel: 1,
    currentXp: 10,
    xpToNextLevel: 100,
    leveledUp: false,
  });

  const large = { xpReward: 100, coinReward: 0 };
  expect(await earn(request, user, large)).toMatchObject({
    currentLevel: 2,
    currentXp: 10,
    xpToNextLevel: 200,
    leveledUp: true,
  });
});

test('AC-PROG-03: a +5% XP item turns 100 XP into 105', async ({
  request,
  user,
}) => {
  const { headers } = user;
  // Two rewards of 50 coins pay for the item
  await earn(request, user, { xpReward: 1, coinReward: 50 });
  await earn(request, user, { xpReward: 1, coinReward: 50 });

  const shop = await request.get('shop', { headers });
  const items: { id: number; name: string }[] = (await shop.json()).data;
  const cap = items.find(({ name }) => name === 'Basic Cap');
  const purchase = await request.post(`shop/purchase/${cap?.id}`, { headers });
  expect(purchase.status()).toBe(201);
  const owned = (await purchase.json()).data;
  const equip = await request.post(`shop/equip/${owned.id}`, { headers });
  expect(equip.status()).toBe(201);

  const result = await earn(request, user, { xpReward: 100, coinReward: 0 });
  expect(result.xpGained).toBe(105);
});

test('AC-PROG-04: my tenth task unlocks the "Productive" achievement', async ({
  request,
  user,
}) => {
  const reward = { xpReward: 1, coinReward: 0 };
  for (let task = 1; task <= 9; task++) {
    const { unlockedAchievements } = await earn(request, user, reward);
    expect(unlockedAchievements, `task ${task}`).toEqual([]);
  }

  const tenth = await earn(request, user, reward);
  expect(tenth.unlockedAchievements).toEqual([
    expect.objectContaining({ name: 'Productive' }),
  ]);

  const response = await request.get('achievement', { headers: user.headers });
  const achievements: Achievement[] = (await response.json()).data;
  const unlocked = achievements.filter(({ isUnlocked }) => isUnlocked);
  expect(unlocked).toEqual([expect.objectContaining({ name: 'Productive' })]);
});

test('AC-PROG-05: an unlocked achievement pays 50 coins only once', async ({
  request,
  user,
}) => {
  const reward = { xpReward: 1, coinReward: 0 };
  const payment = {
    amount: 50,
    description: 'Achievement unlocked: Productive',
  };
  for (let task = 1; task <= 10; task++) {
    await earn(request, user, reward);
  }
  expect(await achievementPayments(request, user)).toEqual([payment]);

  // Neither another task nor checking again pays a second time
  await earn(request, user, reward);
  await Promise.all(
    Array.from({ length: 5 }, () =>
      request.post('achievement/check', { headers: user.headers }),
    ),
  );
  expect(await achievementPayments(request, user)).toEqual([payment]);
  expect((await getProgress(request, user)).coins).toBe(50);
});

test('AC-PROG-06: completing several tasks at once adds all their XP and coins', async ({
  request,
  user,
}) => {
  const ids = await Promise.all(
    Array.from({ length: 6 }, () =>
      createTask(request, user, { xpReward: 1, coinReward: 1 }),
    ),
  );
  const before = await getProgress(request, user);

  await Promise.all(
    ids.map((id) =>
      request.post(`tasks/${id}/complete`, { headers: user.headers }),
    ),
  );

  expect(await getProgress(request, user)).toEqual({
    xp: before.xp + 6,
    coins: before.coins + 6,
  });
});

test('AC-PROG-07: a new user has 10 locked achievements', async ({
  request,
  user,
}) => {
  const response = await request.get('achievement', { headers: user.headers });
  const achievements: Achievement[] = (await response.json()).data;

  expect(achievements).toHaveLength(10);
  expect(achievements.filter(({ isUnlocked }) => isUnlocked)).toEqual([]);
});
