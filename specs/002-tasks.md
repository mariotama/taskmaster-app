# 002. Tasks

**Status:** implemented

**Goal:** create and complete daily tasks and missions, and collect each reward only once.

A **mission** is completed once. A **daily** task can be completed once a day.

## Acceptance criteria

| ID | Criterion | Today |
| --- | --- | --- |
| AC-TASK-01 | Creating a task with a title, type, XP and coins returns 201 | Pass |
| AC-TASK-02 | Creating a task outside 1-100 XP or 0-50 coins returns 400 | Pass |
| AC-TASK-03 | Editing applies the same limits as creating | Pass |
| AC-TASK-04 | Given a mission worth 10 XP and 0 coins, completing it returns 201, adds 10 XP and leaves my balance unchanged | Pass |
| AC-TASK-05 | If completing a task fails, nothing changes: not the task, the XP or the coins | Pass |
| AC-TASK-06 | Completing a mission that is already completed returns 400 and gives no reward | Pass |
| AC-TASK-07 | I cannot reopen a mission by editing it: sending `isCompleted` returns 400 | Pass |
| AC-TASK-08 | Completing a daily task twice on the same day returns 400 | Pass |
| AC-TASK-09 | The user's time zone decides when a daily task's day starts | Pass |
| AC-TASK-10 | Viewing, editing, completing or deleting someone else's task returns 404 | Pass |
| AC-TASK-11 | An empty title, or one with only spaces, returns 400 | Pass |
| AC-TASK-12 | A decimal value for XP or coins returns 400 | Pass |
| AC-TASK-13 | Asking for page 0 of the history returns 400 | Pass |
| AC-TASK-14 | On the web, Cancel returns to the list without saving | Pass |
| AC-TASK-15 | On the web, editing a task worth 0 coins shows 0 | Pass |
| AC-TASK-16 | Changing the type of a task that has been completed returns 400 | Pass |
| AC-TASK-17 | Deleting a task removes it from my list | Pass |
| AC-TASK-18 | On the web, the task form shows an error only next to a field I have left with an invalid value | **Fail** |

## Proposed decisions

- **`isCompleted` can no longer be edited.** It only changes when the task is completed.
- **The scheduled daily reset is removed.** Today it only writes to the log. Comparing the date of the last completion is enough, and works even if the server sleeps.

## Out of scope

Shared tasks, reminders and subtasks.
