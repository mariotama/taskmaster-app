# ADR 0006. A visual design where colour has a meaning

**Date:** 28 December 2026 · **Status:** proposed

## Context

The web looked like a Bootstrap template: a purple bar on every card, and a different bright colour for each button and badge. The level and the XP, which are what make TaskMaster different from any other to-do app, were a small card among others. On a phone, the menu was behind a button.

## Decision

- **Each colour means one thing.** Green is XP and progress, gold is coins, and grey, blue and purple are the rarity of an item. The main button is green because completing tasks is what gives XP. Purple is no longer the main colour because it is the one for epic items.
- **The level comes first.** The dashboard opens with the level in a hexagon and the XP in cells, like the experience bar of a game. The same two pieces appear when a task is completed, on the achievements page and on the login page.
- **Lists look like lists.** A task has a circle to complete it, and its edit and delete buttons are discreet, because completing is what people do most.
- **On a phone, the menu is at the bottom,** always visible.
- **Bootstrap stays, with our values.** `_tokens.scss` holds the colours and `_bootstrap.scss` loads only the parts the app uses. Before, its CSS was loaded twice.
- **The font, Rubik, is served by the app.** The browser no longer asks Google for it, and neither does the build.

## Alternatives

- **Only changing the colours.** It is quicker, but the page would still have the layout of a template.
- **Angular Material or another component library.** It brings its own recognisable look, and every screen would have to be written again.
- **Tailwind.** It works well for a design like this one, but it would replace Bootstrap in every template without changing what a visitor sees.

## Consequences

- No rule in the specs changes, and the Playwright and Cypress tests pass without editing them. They look for roles, labels and text, and for a few class names that the new templates keep: `equipment-card`, `wallet-display`, `reward-modal` and `reward-item`.
- The first load is about a third smaller: from 981 kB to 665 kB before compression.
- Text contrast and other accessibility rules were checked once with axe on every page. No test checks them yet.
- The pictures of the items are still on Cloudinary. If one does not load, an icon of its type takes its place.
