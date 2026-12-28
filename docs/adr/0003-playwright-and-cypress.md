# ADR 0003. Playwright as the main tool, with a small Cypress suite

**Date:** 28 December 2026 · **Status:** accepted

## Context

Playwright already covers the API and the web. A product team would normally keep one E2E tool, because two mean duplicated tests and upkeep. This is a portfolio project, and many QA job offers ask for Cypress.

## Decision

Playwright stays as the main tool, and new criteria are tested there. Cypress covers only four main flows: registering, logging in, completing a task, and buying and equipping an item. It lives in its own folder with its own dependencies, so either tool can be removed without touching the other.

## How they differ

| | Playwright | Cypress |
| --- | --- | --- |
| Where the test runs | In Node.js, controlling the browser from outside | Inside the browser, next to the app |
| How a test reads | `async`/`await`, like other TypeScript | A queue of chained commands, without `await` |
| Tabs and users | Several tabs and sessions in one test | One browser at a time; other tabs need a plugin |
| Input | Native browser events | Most actions simulate events with JavaScript |
| Safari's engine | WebKit supported | WebKit support is experimental |
| Debugging | Trace viewer, after the run | Interactive app that shows each command while you write the test |

The Cypress limits come from its documentation on [trade-offs](https://docs.cypress.io/app/references/trade-offs) and [browsers](https://docs.cypress.io/app/references/launching-browsers).

## When to choose each one

- **Playwright:** a new project, tests with several users or tabs, Safari coverage, or API and E2E tests in one tool.
- **Cypress:** a team that already has a Cypress suite, or front-end developers who write tests while watching the app.

## Alternatives

- **Only Playwright.** It would be the right choice for a product, but it would not show any Cypress experience.
- **All the E2E tests in both tools.** It doubles the upkeep and finds no more defects.

## Consequences

- The four flows are tested twice, so a change in those screens can require updating both suites.
- CI has one more job, which runs in parallel with the others.
