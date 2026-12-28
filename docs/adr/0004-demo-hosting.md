# ADR 0004. One free service for the demo, with the database on Neon

**Date:** 28 December 2026 · **Status:** accepted

## Context

The first demo stopped working when its database on Railway went down. The new one has to be free, keep its data and need little care.

## Decision

- **Render** runs one Docker image where the API also serves the web. `render.yaml` describes the service, and Render deploys `main` only when CI has passed.
- **Neon** hosts PostgreSQL. The API receives its address in `DATABASE_URL`, with `sslmode=verify-full`, so it refuses a server whose certificate it can't verify.
- The Cypress job in CI runs against this same image, so a broken demo image is caught before it is deployed.

## Alternatives

- **Two Render services, web and API, as in local development.** Both would sleep, so a first visit could wait for two starts. The API address would also have to be known when configuring the web.
- **The web as a Render static site.** It would never sleep, but the page would open while the API was still starting and look broken for a minute.
- **Render's free PostgreSQL.** It [expires 30 days after it is created](https://render.com/articles/platforms-with-a-real-free-tier-for-developers-in-2026).
- **A paid service.** It would not sleep, but a portfolio demo does not justify a monthly cost.

## Consequences

- After 15 minutes without visits the demo sleeps, and the next visit waits about a minute.
- Neon's free plan has [1 GB of storage per project](https://neon.com/faqs/free-plan-limits-and-quotas), far more than the demo needs.
- The demo and local development run the web differently: Express serves it in the demo, nginx locally. CI covers both.
