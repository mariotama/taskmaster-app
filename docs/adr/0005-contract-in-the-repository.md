# ADR 0005. Contract tests with Pact, and the contract in the repository

**Date:** 28 December 2026 · **Status:** accepted

## Context

The web and the API agree on the shape of about 20 calls, but nothing checked that agreement directly. TypeScript doesn't help: each app declares its own types, and the web trusts whatever arrives. The E2E tests would notice a break, but they are slow and show a broken screen, not the field that changed.

## Decision

- **Pact, driven by the consumer.** The web's tests write the contract, so it only has what the web really uses.
- **The real services on both sides.** The web's tests use its Angular services and HTTP interceptors. The API is checked with its real modules, validation and PostgreSQL.
- **The contract is a file in this repository**, in `contracts`. CI generates it again and fails if it is different, so every change to it shows in the pull request.
- **Vitest runs the web's contract tests.** It needs little configuration and no browser. It is version 4 because version 5 is not compatible with the Vite that Angular 19 uses.

## Alternatives

- **A Pact Broker.** It stores contracts and says which versions can be deployed together. It is the right choice when each team has its own repository and deploys on its own. Here both apps change in the same pull request and are deployed together, so it would be one more service to maintain.
- **Types generated from the API's OpenAPI document.** They catch renamed fields at compile time, but not an API that doesn't do what its document says, and they don't show which fields the web uses.
- **Only E2E tests.** They stay, because they check the whole flow, but they find this kind of problem later and explain it worse.

## Consequences

- When the web needs a new field, its contract test has to ask for it.
- If either app moves to its own repository, the contract will need a Pact Broker.
- Pact sends usage statistics by default. The tests turn that off.
