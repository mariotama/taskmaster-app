# 004. Wallet and shop

**Status:** approved

**Goal:** spend coins on equipment that improves rewards, with a balance that always adds up.

## Acceptance criteria

| ID | Criterion | Today |
| --- | --- | --- |
| AC-SHOP-01 | A new user starts with 0 coins | Pass |
| AC-SHOP-02 | The shop only shows items for my level that I do not own yet | Pass |
| AC-SHOP-03 | Buying an item deducts its price and adds it to my inventory, unequipped | Pass |
| AC-SHOP-04 | Buying without enough coins returns 400 and changes nothing | Pass |
| AC-SHOP-05 | Buying an item above my level returns 403 | Pass |
| AC-SHOP-06 | Buying an item I already own returns 400 | Pass |
| AC-SHOP-07 | Buying the same item several times at once results in one purchase and one charge | **Fail** |
| AC-SHOP-08 | Equipping an item unequips any other of the same type | Not tested |
| AC-SHOP-09 | Equipping someone else's item returns 404 | Pass |
| AC-SHOP-10 | The balance always equals income minus expenses in the history | **Fail** with simultaneous operations |
| AC-SHOP-11 | The wallet summary adds up every transaction | **Fail (code)**: only the last 5 |
| AC-SHOP-12 | Filtering the catalog by a rarity that does not exist returns 400 | **Fail** (500) |

When testing AC-SHOP-07, seven of eight simultaneous purchases were accepted, and only one was charged.

## Proposed decisions

- **The starting balance is 0.** There is code to give 100 coins, but it never runs.
- **Purchases and rewards run in a database transaction,** with a unique constraint on user and item.

## Out of scope

Selling items and transferring coins.
