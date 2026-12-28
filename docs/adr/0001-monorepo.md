# ADR 0001. One repository for the API, web and tests

**Date:** 28 December 2026 · **Status:** accepted

## Context

The frontend and backend lived in two repositories. E2E tests need both at once, and the goal is for every pull request to run the whole suite.

## Decision

A monorepo with `apps/api` and `apps/web`, imported with `git subtree` to keep both histories. Specs and tests live in the same repository.

## Alternatives

- **Keep two repositories.** It is closer to how independent teams work, but each CI would have to download the other repository and decide which version to use.
- **A third repository only for tests.** It separates responsibilities, but a fix and its test would end up in different pull requests.

## Consequences

- Spec, code and test are reviewed together, and a change that affects both the API and the web is merged in one go.
- CI runs more than it needs to on small changes. It can be filtered by folder if it becomes slow.
- Pact adds less when everything is deployed together. It is still useful if the API and web are released separately.
