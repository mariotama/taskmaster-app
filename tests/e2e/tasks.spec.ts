import { TaskFormPage } from '../pages/task-form.page';
import { TaskListPage } from '../pages/task-list.page';
import { expect, test } from '../support/e2e';
import { createTask, taskData } from '../support/tasks';

test('AC-TASK-01: a task I create appears in my list', async ({
  signedInPage: page,
}) => {
  const form = new TaskFormPage(page);
  await form.openNew();
  await form.fill(taskData({ title: 'Read a book', xpReward: 15 }));
  await form.create();

  await expect(page).toHaveURL('/tasks');
  const task = new TaskListPage(page).task('Read a book');
  await expect(task).toContainText('Mission');
  await expect(task).toContainText('15 XP');
  await expect(task).toContainText('5 coins');
});

test('AC-TASK-04: completing a mission shows its reward and closes it', async ({
  signedInPage: page,
  request,
  user,
}) => {
  await createTask(request, user, {
    title: 'Travel',
    xpReward: 10,
    coinReward: 0,
  });
  const taskList = new TaskListPage(page);
  await taskList.open();
  await taskList.completeLink('Travel').click();
  await page.getByRole('button', { name: 'Complete Task' }).click();

  await expect(
    page.getByRole('heading', { name: 'Task Completed!' }),
  ).toBeVisible();
  await expect(page.getByText('+10', { exact: true })).toBeVisible();
  await expect(page.getByText('+0', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(taskList.task('Travel')).toBeVisible();
  await expect(taskList.completeLink('Travel')).toBeHidden();
});

test.describe('AC-TASK-09: on the web, a daily task', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

  test('is available again after midnight in my time zone', async ({
    signedInPage: page,
    request,
    user,
  }) => {
    const id = await createTask(request, user, {
      title: 'Exercise',
      type: 'daily',
    });
    await request.post(`tasks/${id}/complete`, { headers: user.headers });

    const taskList = new TaskListPage(page);
    await taskList.open();
    await expect(taskList.task('Exercise')).toBeVisible();
    await expect(taskList.completeLink('Exercise')).toBeHidden();

    // Half past midnight in Madrid is still the day before in UTC
    await page.clock.setFixedTime(nextMadridMidnight(30));
    await page.reload();
    await expect(taskList.completeLink('Exercise')).toBeVisible();
  });
});

test('AC-TASK-14: Cancel returns to the list without saving', async ({
  signedInPage: page,
}) => {
  const form = new TaskFormPage(page);
  await form.openNew();
  await form.fill(taskData({ title: 'Not saved' }));
  await form.cancel();

  await expect(page).toHaveURL('/tasks');
  await expect(page.getByText('No tasks found')).toBeVisible();
});

test('AC-TASK-15: editing a task worth 0 coins shows 0', async ({
  signedInPage: page,
  request,
  user,
}) => {
  await createTask(request, user, { title: 'Volunteer', coinReward: 0 });
  const taskList = new TaskListPage(page);
  await taskList.open();
  await taskList.edit('Volunteer');

  const form = new TaskFormPage(page);
  await expect(form.title).toHaveValue('Volunteer');
  await expect(form.coinReward).toHaveValue('0');
});

test('AC-TASK-17: deleting a task removes it from my list', async ({
  signedInPage: page,
  request,
  user,
}) => {
  await createTask(request, user, { title: 'Keep' });
  await createTask(request, user, { title: 'Remove' });
  const taskList = new TaskListPage(page);
  await taskList.open();

  await taskList.delete('Remove');
  await expect(taskList.task('Remove')).toBeHidden();

  await page.reload();
  await expect(taskList.task('Keep')).toBeVisible();
  await expect(taskList.task('Remove')).toBeHidden();
});

/** The next midnight in Madrid, plus some minutes. */
function nextMadridMidnight(minutes: number): Date {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
  }).format();
  const [hour, minute] = time.split(':').map(Number);
  const minutesLeft = 24 * 60 - (hour * 60 + minute);
  return new Date(Date.now() + (minutesLeft + minutes) * 60_000);
}

test('AC-TASK-18: the task form only shows errors next to invalid fields', async ({
  signedInPage: page,
}) => {
  const titleError = page.getByText('Title is required');
  const xpError = page.getByText('XP reward must be between 1 and 100');
  const coinError = page.getByText('Coin reward must be between 0 and 50');
  const form = new TaskFormPage(page);
  await form.openNew();

  await expect(form.title).toBeVisible();
  await expect(titleError).toBeHidden();
  await expect(xpError).toBeHidden();
  await expect(coinError).toBeHidden();

  await form.xpReward.fill('101');
  await form.xpReward.blur();

  await expect(xpError).toBeVisible();
  await expect(coinError).toBeHidden();
});
