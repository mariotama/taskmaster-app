import type { Page } from '@playwright/test';

export class InventoryPage {
  constructor(private readonly page: Page) {}

  item(name: string) {
    return this.page.locator('.equipment-card').filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  async equip(name: string) {
    await this.item(name).getByRole('button', { name: 'Equip' }).click();
  }
}
