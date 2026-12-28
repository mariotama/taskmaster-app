import { expect, test } from '../support/fixtures';
import { createTask, getProgress, taskData } from '../support/tasks';
import { newCredentials } from '../support/users';

/** Values a task must never accept, whether it is created or edited. */
const outOfRange = [
  { field: 'xpReward', value: 0 },
  { field: 'xpReward', value: 101 },
  { field: 'coinReward', value: -1 },
  { field: 'coinReward', value: 51 },
];

test('AC-TASK-01: creating a task returns 201 and its data', async ({
  request,
  user,
}) => {
  const data = taskData();
  const response = await request.post('tasks', { headers: user.headers, data });

  expect(response.status()).toBe(201);
  expect((await response.json()).data).toMatchObject({
    ...data,
    isCompleted: false,
  });
});

for (const { field, value } of outOfRange) {
  test(`AC-TASK-02: creating a task with ${field} ${value} returns 400`, async ({
    request,
    user,
  }) => {
    const response = await request.post('tasks', {
      headers: user.headers,
      data: { ...taskData(), [field]: value },
    });
    expect(response.status()).toBe(400);
  });

  test(`AC-TASK-03: editing a task to ${field} ${value} returns 400`, async ({
    request,
    user,
  }) => {
    const id = await createTask(request, user);
    const response = await request.patch(`tasks/${id}`, {
      headers: user.headers,
      data: { [field]: value },
    });
    expect(response.status()).toBe(400);
  });
}

test('AC-TASK-04: a mission worth 0 coins gives its XP and leaves my balance unchanged', async ({
  request,
  user,
}) => {
  const id = await createTask(request, user, { xpReward: 10, coinReward: 0 });
  const before = await getProgress(request, user);

  const response = await request.post(`tasks/${id}/complete`, {
    headers: user.headers,
  });

  expect(response.status()).toBe(201);
  expect(await getProgress(request, user)).toEqual({
    xp: before.xp + 10,
    coins: before.coins,
  });
});

test.describe('AC-TASK-06: a completed mission gives its reward only once', () => {
  test('when completed again', async ({ request, user }) => {
    const id = await createTask(request, user);
    const complete = () =>
      request.post(`tasks/${id}/complete`, { headers: user.headers });

    expect((await complete()).status()).toBe(201);
    const afterFirst = await getProgress(request, user);

    expect((await complete()).status()).toBe(400);
    expect(await getProgress(request, user)).toEqual(afterFirst);
  });

  test('when completed several times at once', async ({ request, user }) => {
    const id = await createTask(request, user, { xpReward: 10, coinReward: 5 });
    const before = await getProgress(request, user);

    const responses = await Promise.all(
      Array.from({ length: 6 }, () =>
        request.post(`tasks/${id}/complete`, { headers: user.headers }),
      ),
    );

    const statuses = responses.map((response) => response.status()).sort();
    expect(statuses).toEqual([201, 400, 400, 400, 400, 400]);
    expect(await getProgress(request, user)).toEqual({
      xp: before.xp + 10,
      coins: before.coins + 5,
    });
  });
});

test('AC-TASK-07: sending isCompleted when editing returns 400', async ({
  request,
  user,
}) => {
  const id = await createTask(request, user);
  await request.post(`tasks/${id}/complete`, { headers: user.headers });

  const response = await request.patch(`tasks/${id}`, {
    headers: user.headers,
    data: { isCompleted: false },
  });
  expect(response.status()).toBe(400);

  const task = await request.get(`tasks/${id}`, { headers: user.headers });
  expect((await task.json()).data.isCompleted).toBe(true);
});

test('AC-TASK-08: completing a daily task twice on the same day returns 400', async ({
  request,
  user,
}) => {
  const id = await createTask(request, user, { type: 'daily' });
  const complete = () =>
    request.post(`tasks/${id}/complete`, { headers: user.headers });

  expect((await complete()).status()).toBe(201);
  expect((await complete()).status()).toBe(400);
});

test.describe("AC-TASK-09: a user's time zone", () => {
  test('is saved on registration', async ({ request }) => {
    const response = await request.post('auth/register', {
      data: { ...newCredentials(), timezone: 'Europe/Madrid' },
    });
    expect(response.status()).toBe(201);
    const { token } = (await response.json()).data;

    const profile = await request.get('users/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect((await profile.json()).data.settings.timezone).toBe('Europe/Madrid');
  });

  test('is saved when changed on the profile', async ({ request, user }) => {
    const response = await request.patch('users/profile', {
      headers: user.headers,
      data: { timezone: 'Asia/Tokyo' },
    });
    expect(response.status()).toBe(200);

    const profile = await request.get('users/profile', {
      headers: user.headers,
    });
    expect((await profile.json()).data.settings.timezone).toBe('Asia/Tokyo');
  });

  test('must exist, or the API returns 400', async ({ request, user }) => {
    const response = await request.patch('users/profile', {
      headers: user.headers,
      data: { timezone: 'Mars/Olympus' },
    });
    expect(response.status()).toBe(400);
  });
});

test("AC-TASK-10: someone else's task returns 404", async ({
  request,
  user,
}) => {
  const id = await createTask(request, user);
  const other = await request.post('auth/register', { data: newCredentials() });
  const headers = {
    Authorization: `Bearer ${(await other.json()).data.token}`,
  };

  const responses = {
    view: await request.get(`tasks/${id}`, { headers }),
    edit: await request.patch(`tasks/${id}`, {
      headers,
      data: { title: 'Changed' },
    }),
    complete: await request.post(`tasks/${id}/complete`, { headers }),
    delete: await request.delete(`tasks/${id}`, { headers }),
  };

  for (const [action, response] of Object.entries(responses)) {
    expect(response.status(), action).toBe(404);
  }
});

test.describe('AC-TASK-11: a blank title returns 400', () => {
  for (const [name, title] of [
    ['empty', ''],
    ['only spaces', '   '],
  ]) {
    test(`when creating a task (${name})`, async ({ request, user }) => {
      const response = await request.post('tasks', {
        headers: user.headers,
        data: taskData({ title }),
      });
      expect(response.status()).toBe(400);
    });

    test(`when editing a task (${name})`, async ({ request, user }) => {
      const id = await createTask(request, user);
      const response = await request.patch(`tasks/${id}`, {
        headers: user.headers,
        data: { title },
      });
      expect(response.status()).toBe(400);
    });
  }
});

for (const field of ['xpReward', 'coinReward']) {
  test(`AC-TASK-12: a decimal ${field} returns 400`, async ({
    request,
    user,
  }) => {
    const response = await request.post('tasks', {
      headers: user.headers,
      data: { ...taskData(), [field]: 1.5 },
    });
    expect(response.status()).toBe(400);
  });
}

test('AC-TASK-13: asking for page 0 of the history returns 400', async ({
  request,
  user,
}) => {
  const response = await request.get('tasks/history/completions?page=0', {
    headers: user.headers,
  });
  expect(response.status()).toBe(400);
});

test('AC-TASK-16: changing the type of a completed task returns 400', async ({
  request,
  user,
}) => {
  const id = await createTask(request, user, { type: 'daily' });
  const edit = (data: object) =>
    request.patch(`tasks/${id}`, { headers: user.headers, data });

  // Before completing it, the type can change
  expect((await edit({ type: 'mission' })).status()).toBe(200);
  expect((await edit({ type: 'daily' })).status()).toBe(200);
  await request.post(`tasks/${id}/complete`, { headers: user.headers });

  expect((await edit({ type: 'mission' })).status()).toBe(400);
  // Sending the same type, as the web form does, is still valid
  const sameType = await edit({ type: 'daily', title: 'New title' });
  expect(sameType.status()).toBe(200);
});
