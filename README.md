# TaskMaster

A gamified to-do app: completing tasks earns XP and coins to level up, unlock achievements and buy equipment. It is being rebuilt as a QA automation portfolio project.

## Run it

You need Docker with Compose.

```bash
docker compose up --build --wait
```

- Web: http://localhost:4200
- API docs: http://localhost:3000/api/docs

Register any user to start, or log in as the local admin: `admin@example.com` / `local-admin-password`. To stop it, run `docker compose down`; add `-v` to delete the data too.

Ports and credentials have local defaults. To change them, copy `.env.example` to `.env`.

## Tests

With the app running:

```bash
cd tests
npm ci
npx playwright install chromium
npm test
```

To run only one kind of test, use `npm test -- --project=api` or `--project=e2e`. `npm run report` opens the last report. GitHub Actions runs the same tests on every pull request.

The four main flows also run with Cypress:

```bash
cd cypress
npm ci
npm test
```

It uses your installed Chrome. `npm run open` opens the Cypress app instead. [ADR 0003](docs/adr/0003-playwright-and-cypress.md) explains why there are two tools.

Each test title starts with the ID of the criterion it checks, such as `AC-AUTH-02`. The criteria are in [`specs`](specs).

## Structure

- [`apps/api`](apps/api): NestJS and PostgreSQL
- [`apps/web`](apps/web): Angular
- [`tests`](tests): API and E2E tests with Playwright
- [`cypress`](cypress): the main flows with Cypress
- [`specs`](specs): what the app must do, with acceptance criteria
- [`docs/adr`](docs/adr): technical decisions and their alternatives
