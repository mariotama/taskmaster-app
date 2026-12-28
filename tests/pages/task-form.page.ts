import type { Locator, Page } from '@playwright/test';
import type { TaskData } from '../support/tasks';

export class TaskFormPage {
  readonly title: Locator;
  readonly xpReward: Locator;
  readonly coinReward: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByLabel('Title');
    this.xpReward = page.getByLabel('XP Reward');
    this.coinReward = page.getByLabel('Coin Reward');
  }

  async openNew() {
    await this.page.goto('/tasks/new');
  }

  async fill({ title, type, xpReward, coinReward }: TaskData) {
    await this.title.fill(title);
    // The radio button itself is hidden: users click its label
    const label = type === 'daily' ? 'Daily' : 'Mission';
    await this.page.getByText(label, { exact: true }).click();
    await this.xpReward.fill(String(xpReward));
    await this.coinReward.fill(String(coinReward));
  }

  async create() {
    await this.page.getByRole('button', { name: 'Create Task' }).click();
  }

  async cancel() {
    await this.page.getByText('Cancel', { exact: true }).click();
  }
}
