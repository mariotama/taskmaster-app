import type { APIRequestContext } from '@playwright/test';
import { expect, type RegisteredUser } from './fixtures';

export interface ShopItem {
  id: number;
  name: string;
  price: number;
  requiredLevel: number;
}

export interface OwnedItem {
  id: number;
  isEquipped: boolean;
  equipment: { id: number; name: string };
}

/** Finds an item in the whole catalog, whatever its level. */
export async function findItem(
  request: APIRequestContext,
  user: RegisteredUser,
  name: string,
): Promise<ShopItem> {
  const response = await request.get('shop/catalog', { headers: user.headers });
  const items: ShopItem[] = (await response.json()).data;
  const item = items.find((candidate) => candidate.name === name);
  if (!item) throw new Error(`The catalog has no item called ${name}`);
  return item;
}

/** Buys an item and returns the ID it has in the inventory. */
export async function buy(
  request: APIRequestContext,
  user: RegisteredUser,
  name: string,
): Promise<number> {
  const { id } = await findItem(request, user, name);
  const response = await request.post(`shop/purchase/${id}`, {
    headers: user.headers,
  });
  expect(response.status(), `buy ${name}`).toBe(201);
  return (await response.json()).data.id;
}

export async function getInventory(
  request: APIRequestContext,
  user: RegisteredUser,
): Promise<OwnedItem[]> {
  const response = await request.get('shop/inventory', {
    headers: user.headers,
  });
  return (await response.json()).data;
}
