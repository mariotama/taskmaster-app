import type { Page } from '@playwright/test';

export class ShopPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/shop');
  }

  balance(coins: number) {
    return this.page.getByText(`${coins} coins`, { exact: true });
  }

  itemHeading(name: string) {
    return this.page.getByRole('heading', { name, exact: true });
  }

  purchaseButton(name: string) {
    return this.page
      .locator('.equipment-card')
      .filter({ has: this.itemHeading(name) })
      .getByRole('button', { name: 'Purchase' });
  }

  async openInventory() {
    await this.page.getByRole('link', { name: 'My Inventory' }).click();
  }
}
