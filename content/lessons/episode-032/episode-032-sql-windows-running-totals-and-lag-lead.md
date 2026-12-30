---
title: "SQL Windows: Running Totals and LAG/LEAD"
description: "Sanjay cannot reconcile the daily movement in his account."
slug: "episode-032-sql-windows-running-totals-and-lag-lead"
date: "2026-12-18"
tags: ["Banking", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-032.svg"
coverAlt: "A SQL window computes running totals and compares adjacent rows while keeping individual records."
draft: true
sample: false
level: "Architecture in Motion · Episode 032"
lab: "/blog/episodes/032/lab.html"
overview: {"problem": "Sanjay cannot reconcile the daily movement in his account.", "solution": "Use SUM with an explicit ROWS frame and deterministic sequence; LAG compares previous rows.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Sanjay cannot reconcile the daily movement in his account.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Grouping by account collapses individual transactions; previous balance is lost.

Follow the flow: **Account → Window calculation → Audit view**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use SUM with an explicit ROWS frame and deterministic sequence; LAG compares previous rows.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
SELECT txn_id, amount, SUM(amount) OVER(PARTITION BY account_id ORDER BY booked_at,txn_id ROWS UNBOUNDED PRECEDING) running_total,
 LAG(amount) OVER(PARTITION BY account_id ORDER BY booked_at,txn_id) previous_amount
FROM account_txn;
```

## Before versus after
- Before: Grouping by account collapses individual transactions; previous balance is lost.
- After: Use SUM with an explicit ROWS frame and deterministic sequence; LAG compares previous rows.
- Customer outcome: Transaction-level audit retains both amounts and the running balance.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Transactions to inspect**, and compare the two designs using **Detail rows retained**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model compares visible detail row count for one account. Opening balance, currency, reversals and posting order need explicit handling.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Transaction-level audit retains both amounts and the running balance.

[View the supplied infographic](/blog/episodes/032/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/functions-window.html
