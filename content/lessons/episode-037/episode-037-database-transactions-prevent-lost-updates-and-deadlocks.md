---
title: "Database Transactions: Prevent Lost Updates and Deadlocks"
description: "Nikhil and another operation update the same account balance simultaneously."
slug: "episode-037-database-transactions-prevent-lost-updates-and-deadlocks"
date: "2026-12-18"
tags: ["Banking", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-037.svg"
coverAlt: "Transaction controls protect shared data from lost updates and handle conflicting writes."
draft: true
sample: false
level: "Architecture in Motion · Episode 037"
lab: "/blog/episodes/037/lab.html"
overview: {"problem": "Nikhil and another operation update the same account balance simultaneously.", "solution": "Use atomic updates or version checks, consistent lock order and bounded retries for retryable conflicts.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Nikhil and another operation update the same account balance simultaneously.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Read-modify-write without concurrency control overwrites a committed change.

Follow the flow: **Two requests → Transaction lock → Account DB**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use atomic updates or version checks, consistent lock order and bounded retries for retryable conflicts.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
UPDATE account SET balance=balance+:delta,version=version+1
WHERE id=:id AND version=:expected_version;
-- Zero updated rows: reload then retry if business conditions still hold.
```

## Before versus after
- Before: Read-modify-write without concurrency control overwrites a committed change.
- After: Use atomic updates or version checks, consistent lock order and bounded retries for retryable conflicts.
- Customer outcome: Both valid updates are accounted for or a conflict is safely retried.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Concurrent update pairs**, and compare the two designs using **Lost updates**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model assumes one lost update per conflicting pair in the unsafe case. Retrying financial operations requires a durable operation ID; do not blindly retry ambiguous commits.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Both valid updates are accounted for or a conflict is safely retried.

[View the supplied infographic](/blog/episodes/037/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/transaction-iso.html
