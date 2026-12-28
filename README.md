# TaskMaster

[![CI](https://github.com/mariotama/taskmaster-app/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mariotama/taskmaster-app/actions/workflows/ci.yml)

A QA automation portfolio project by Mario Tamarit. I took the full-stack app from my web development degree, wrote down how it should behave, and tested it with Playwright, Cypress, k6 and Pact. That exposed real defects, which are now fixed.

TaskMaster is a gamified to-do app: completing tasks earns XP and coins to level up, unlock achievements and buy equipment.

**[Try the demo](https://taskmaster-app-bkdu.onrender.com)**: register with any made-up email. It runs on a free plan, so the first visit can take about a minute to load.

| | |
| --- | --- |
| ![Dashboard with level, coins and pending tasks](docs/images/dashboard.png) | ![Task list with daily tasks and missions](docs/images/tasks.png) |

## What is tested

| Level | Tool | Tests | What they check |
| --- | --- | --- | --- |
| E2E | Playwright | 17 | Registration, login, tasks and shop in the browser |
| E2E | Cypress | 4 | The main flows, on the same image as the demo |
| API | Playwright | 68 | Business rules, permissions, validation and simultaneous requests |
| Contract | Pact | 15 | That the API still gives the web the fields and errors it uses |
| Load | k6 | 1 | Response times with a year of data and 50 people a second |
| Integration | Jest and PostgreSQL | 3 | What only a real database can show, such as locks |
| Unit | Jest | 7 | Calculations, such as level-ups |

GitHub Actions runs all of them on every pull request.

## Defects found and fixed

Each one now has tests that fail if it comes back.

| Defect | Fix |
| --- | --- |
| Registering and logging in returned the password hash | [49b4722](https://github.com/mariotama/taskmaster-app/commit/49b4722) |
| Any user could list and delete other users | [07d6f3b](https://github.com/mariotama/taskmaster-app/commit/07d6f3b) |
| Achievements never unlocked: the API looked for names that did not exist | [ce9d421](https://github.com/mariotama/taskmaster-app/commit/ce9d421) |
| Of eight simultaneous purchases of one item, seven were accepted and one was charged | [d73a73c](https://github.com/mariotama/taskmaster-app/commit/d73a73c) |
| Daily tasks changed day at midnight UTC, not in the user's time zone | [f15685f](https://github.com/mariotama/taskmaster-app/commit/f15685f) |
| With a year of data, the API could not keep up with 50 people a second: the tables had no indexes on their foreign keys | [#4](https://github.com/mariotama/taskmaster-app/pull/4) |

## How I work

1. **Spec first.** Each rule is a criterion with a permanent ID, such as `AC-SHOP-03`, in [`specs`](specs).
2. **A test that fails.** Its title starts with that ID, so a red test points to the broken rule.
3. **The fix,** in the same pull request, once CI has shown the failure.

Technical decisions and their alternatives are in [`docs/adr`](docs/adr), including [why there are two E2E tools](docs/adr/0003-playwright-and-cypress.md) and [why the contract is in this repository](docs/adr/0005-contract-in-the-repository.md).

## Run it

You need Docker with Compose.

```bash
docker compose up --build --wait
```

- Web: http://localhost:4200
- API docs: http://localhost:3000/api/docs

Register any user to start, or log in as the local admin: `admin@example.com` / `local-admin-password`. To stop it, run `docker compose down`; add `-v` to delete the data too.

Ports and credentials have local defaults. To change them, copy `.env.example` to `.env`.

## Run the tests

With the app running, for Playwright:

```bash
cd tests
npm ci
npx playwright install chromium
npm test
```

Add `-- --project=api` or `-- --project=e2e` to run only one kind. `npm run report` opens the last report.

For Cypress, which uses your installed Chrome:

```bash
cd cypress
npm ci
npm test
```

`npm run open` opens the Cypress app instead.

For the k6 load test, run this in the root folder. It needs only Docker:

```bash
docker compose run --build --rm k6
```

It adds 1,000 made-up users to your local database. `docker compose down -v` deletes all the local data, including them.

To generate the contract between the web and the API again:

```bash
cd apps/web
npm ci
npm run test:contract
```

CI then checks the API against it, with a PostgreSQL database.

## Structure

- [`apps/api`](apps/api): NestJS and PostgreSQL, with its unit and integration tests
- [`apps/web`](apps/web): Angular
- [`tests`](tests): API and E2E tests with Playwright
- [`cypress`](cypress): the main flows with Cypress
- [`contracts`](contracts): what the web needs from the API, written by its Pact tests
- [`performance`](performance): load test with k6
- [`specs`](specs): what the app must do, with acceptance criteria
- [`docs/adr`](docs/adr): technical decisions
