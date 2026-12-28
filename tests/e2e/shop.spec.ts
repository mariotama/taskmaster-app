import { InventoryPage } from '../pages/inventory.page';
import { ShopPage } from '../pages/shop.page';
import { expect, test } from '../support/e2e';
import { earn } from '../support/tasks';

test('AC-SHOP-03: I buy an item with my coins and equip it', async ({
  signedInPage: page,
  request,
  user,
}) => {
  await earn(request, user, { xpReward: 1, coinReward: 50 });
  const shop = new ShopPage(page);
  await shop.open();
  await expect(shop.balance(50)).toBeVisible();

  await shop.purchaseButton('Focus Stone').click();
  await expect(shop.balance(0)).toBeVisible();
  await expect(shop.itemHeading('Focus Stone')).toBeHidden();

  await shop.openInventory();
  const inventory = new InventoryPage(page);
  await inventory.equip('Focus Stone');
  await expect(
    inventory.item('Focus Stone').getByRole('button', { name: 'Unequip' }),
  ).toBeVisible();
});

test('AC-SHOP-04: I cannot buy an item I cannot afford', async ({
  signedInPage: page,
}) => {
  const shop = new ShopPage(page);
  await shop.open();

  await expect(shop.balance(0)).toBeVisible();
  await expect(shop.purchaseButton('Focus Stone')).toBeDisabled();
});
