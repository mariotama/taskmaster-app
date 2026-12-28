import type { APIRequestContext } from '@playwright/test';
import { expect, type RegisteredUser } from './fixtures';

export interface TaskData {
  title: string;
  type: 'daily' | 'mission';
  xpReward: number;
  coinReward: number;
}

/** Valid task data, with any field changed as the test needs. */
export function taskData(changes: Partial<TaskData> = {}): TaskData {
  return {
    title: 'Test task',
    type: 'mission',
    xpReward: 10,
    coinReward: 5,
    ...changes,
  };
}

/** Creates a task through the API and returns its ID. */
export async function createTask(
  request: APIRequestContext,
  user: RegisteredUser,
  changes: Partial<TaskData> = {},
): Promise<number> {
  const response = await request.post('tasks', {
    headers: user.headers,
    data: taskData(changes),
  });
  expect(response.status(), 'create the test task').toBe(201);
  return (await response.json()).data.id;
}

/** The XP and coins the user has now. */
export async function getProgress(
  request: APIRequestContext,
  user: RegisteredUser,
): Promise<{ xp: number; coins: number }> {
  const [profile, wallet] = await Promise.all([
    request.get('users/profile', { headers: user.headers }),
    request.get('wallet', { headers: user.headers }),
  ]);
  expect(profile.status(), 'read the profile').toBe(200);
  expect(wallet.status(), 'read the wallet').toBe(200);
  return {
    xp: (await profile.json()).data.currentXp,
    coins: (await wallet.json()).data.coins,
  };
}

/** Creates a task, completes it and returns the progression result. */
export async function earn(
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
