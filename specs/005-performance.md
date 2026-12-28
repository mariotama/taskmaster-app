# 005. Performance

**Status:** implemented

**Goal:** the API stays fast with a year of data and more traffic than the demo expects.

## Conditions

- **Data:** 1,000 users with 200 completed tasks each.
- **Traffic:** 50 people a second for 30 seconds. Each one opens their tasks, adds one, completes it, and checks their coins and statistics. That is about 250 requests a second.
- **Warm-up:** 15 seconds of growing traffic come first and don't count. An API that has just started is slow for a few seconds, whatever its queries do.
- **Where:** the API and PostgreSQL in Docker, on a GitHub Actions runner or a developer's machine. Never the public demo: its free plan would be measuring the host, not the code.

## Acceptance criteria

| ID | Criterion | Today |
| --- | --- | --- |
| AC-PERF-01 | 95% of the reads answer in under 100 ms | Pass |
| AC-PERF-02 | 95% of the writes answer in under 200 ms | Pass |
| AC-PERF-03 | At least 99% of the requests succeed, and the API keeps up with everyone who arrives | Pass |

## Out of scope

- Login and registration. bcrypt makes them slow on purpose, so that stolen passwords are expensive to guess.
- How fast the API answers right after it starts.
- The web, which only downloads static files.
