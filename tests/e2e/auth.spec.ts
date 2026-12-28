import { LoginPage } from '../pages/login.page';
import { RegisterPage } from '../pages/register.page';
import { TaskListPage } from '../pages/task-list.page';
import { expect, test } from '../support/e2e';
import { createTask } from '../support/tasks';
import { newCredentials } from '../support/users';

test('AC-AUTH-01: registering takes me to my dashboard', async ({ page }) => {
  const credentials = newCredentials();
  const registerPage = new RegisterPage(page);

  await registerPage.open();
  await registerPage.register(credentials);

  await expect(page).toHaveURL('/dashboard');
  await expect(
    page.getByRole('heading', {
      name: `Welcome back, ${credentials.username}!`,
    }),
  ).toBeVisible();
});

test('AC-AUTH-06: I log in with my email and password, and log out', async ({
  page,
  user,
}) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(user);
  await expect(page).toHaveURL('/dashboard');

  await page.getByRole('button', { name: 'Logout' }).click();
  await expect(loginPage.heading).toBeVisible();
});

test('AC-AUTH-07: a wrong password shows an error and stays on the login page', async ({
  page,
  user,
}) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login({ email: user.email, password: 'not-the-password' });

  await expect(loginPage.error).toBeVisible();
  await expect(page).toHaveURL('/auth/login');
});

for (const path of ['/dashboard', '/tasks', '/shop', '/achievements']) {
  test(`AC-AUTH-12: without a session, ${path} leads to the login page`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(new LoginPage(page).heading).toBeVisible();
  });
}

test('AC-AUTH-13: after logging in I return to the page I asked for, with its filters', async ({
  page,
  request,
  user,
}) => {
  await createTask(request, user, { title: 'Read', type: 'daily' });
  await createTask(request, user, { title: 'Travel', type: 'mission' });

  await page.goto('/tasks?filter=daily');
  await new LoginPage(page).login(user);

  await expect(page).toHaveURL('/tasks?filter=daily');
  const taskList = new TaskListPage(page);
  await expect(taskList.task('Read')).toBeVisible();
  await expect(taskList.task('Travel')).toBeHidden();

  // The filter also survives a reload
  await page.reload();
  await expect(taskList.task('Read')).toBeVisible();
  await expect(taskList.task('Travel')).toBeHidden();
});
