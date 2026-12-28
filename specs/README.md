# Specs

Each spec describes what TaskMaster must do, not how it is coded. No change in behaviour starts without an approved spec.

| Spec | Flow | Status |
| --- | --- | --- |
| [001](001-auth.md) | Authentication and permissions | Implemented |
| [002](002-tasks.md) | Tasks | Implemented |
| [003](003-progression.md) | Progression and achievements | Implemented |
| [004](004-shop.md) | Wallet and shop | Implemented |
| [005](005-performance.md) | Performance | Implemented |
| [006](006-contract.md) | Contract between the web and the API | Implemented |

## Rules

- Every criterion has a permanent ID (`AC-TASK-04`). If one is removed, its number is not reused.
- Every test title starts with the ID of the criterion it checks.
- A criterion that fails today is resolved with a failing test and its fix in the same pull request.
- A spec is a draft, approved or implemented.

## The "Today" column

It shows how the code behaves now. The first results come from running the imported code against a local API with PostgreSQL 16 on 28 December 2026; each fix updates its own row.

- **Pass** and **Fail:** checked by running it.
- **Fail (code):** seen by reading the code, not run.
- **Not tested:** to be checked when the test is written.
