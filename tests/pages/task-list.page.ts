import type { Locator, Page } from '@playwright/test';

export class TaskListPage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'My Tasks' });
  }

  async open() {
    await this.page.goto('/tasks');
  }

  /** The row of a task, found by its title. */
  task(title: string) {
    return this.page.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { name: title, exact: true }),
    });
  }

  completeLink(title: string) {
    return this.task(title).getByRole('link', { name: 'Complete' });
  }

  async edit(title: string) {
    await this.task(title).getByRole('link', { name: 'Edit' }).click();
  }

  /** Deletes a task and accepts the browser's confirmation. */
  async delete(title: string) {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.task(title).getByRole('button', { name: 'Delete' }).click();
  }
}
