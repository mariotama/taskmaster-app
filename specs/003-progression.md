# 003. Progression and achievements

**Status:** approved

**Goal:** completing tasks raises the user's level and unlocks achievements in a predictable way.

## Rules

- Users start at level 1. Going from level N to the next costs 100 × N XP.
- Leftover XP is kept when levelling up.
- Equipment bonuses are added together, and the result is rounded down.

## Acceptance criteria

| ID | Criterion | Today |
| --- | --- | --- |
| AC-PROG-01 | Given a level 1 user with 10 XP, earning 100 takes them to level 2 with 10 XP, needing 200 | Pass |
| AC-PROG-02 | If a reward is enough for several levels, they are all gained at once | Not tested |
| AC-PROG-03 | With a +5% XP item equipped, a 100 XP task gives 105 | Pass |
| AC-PROG-04 | When I complete my tenth task, the response includes the "Productive" achievement and it is unlocked | **Fail** |
| AC-PROG-05 | Each unlocked achievement gives 50 coins once and appears in the wallet history | Not tested |
| AC-PROG-06 | Completing several tasks at the same time adds all their XP and coins | **Fail** |
| AC-PROG-07 | A new user has 10 locked achievements | Pass |

When testing AC-PROG-06, six 1-coin tasks completed in parallel gave 3 coins instead of 6.

## Proposed decisions

- **A single list of achievements.** Today there are two with different names, which is why they do not unlock on their own. The one the user sees is kept.
- **AC-PROG-02 is covered by unit tests.** With a limit of 100 XP per task, it is hard to trigger through the API.
