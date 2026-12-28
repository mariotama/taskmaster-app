# 006. Contract between the web and the API

**Status:** implemented

**Goal:** a change in the API can't break the web without CI noticing, and the failure says which field or status is wrong.

## How it works

1. The web's own services call a fake API that Pact starts. What they send and what they need back is saved in [`contracts`](../contracts).
2. The real API, with a real database, receives each of those requests. Its answers must have what the contract asks for.

The contract covers 14 calls: registration, login, session, listing, creating and completing tasks, coins, shop and inventory, including the errors that the web handles.

## Acceptance criteria

| ID | Criterion | Today |
| --- | --- | --- |
| AC-CONTRACT-01 | The web sends the requests in the contract and understands the answers | Pass |
| AC-CONTRACT-02 | The API accepts every request in the contract and answers with the status, fields and types that the web uses | Pass |
| AC-CONTRACT-03 | CI fails if the contract in the repository is not the one that the web generates | Pass |

## Out of scope

- Fields that the web doesn't use. The API can add, change or remove them freely.
- Business rules, such as how many coins a task pays. The API tests check those.
- Achievements, history, statistics, and editing, deleting or unequipping. They can be added in the same way.
