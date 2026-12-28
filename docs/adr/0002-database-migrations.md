# ADR 0002. Versioned migrations for the database schema

**Date:** 28 December 2026 · **Status:** accepted

## Context

The API created its tables with TypeORM's `synchronize: true`, which compares the entities with the database on every start and changes the tables to match. Renaming a column can drop the old one and its data, and no record of the change is left.

## Decision

The schema is defined by migrations in `apps/api/src/database/migrations`, and `synchronize` is off. The API runs any pending migrations when it starts.

## Alternatives

- **Keep `synchronize`.** It is convenient while prototyping, but risky as soon as there is data to keep.
- **Run migrations as a separate deployment step.** It is safer with several API instances starting at once. This project runs only one, so it would add a step without a benefit.

## Consequences

- Every schema change is reviewed in a pull request and can be reverted.
- Tests run against the same schema as the demo.
- Changing an entity now requires generating a migration.
