---
title: "EXISTS and APPLY: Find Customers with Qualifying Orders"
description: "A marketing team sees the same customer repeated in an audience list."
slug: "episode-034-exists-and-apply-find-customers-with-qualifying-orders"
date: "2026-12-18"
tags: ["Commerce", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-034.svg"
coverAlt: "A correlated SQL query checks which customers have qualifying orders."
draft: true
sample: false
level: "Architecture in Motion · Episode 034"
lab: "/blog/episodes/034/lab.html"
overview: {"problem": "A marketing team sees the same customer repeated in an audience list.", "solution": "Use EXISTS for existence and lateral joins or APPLY when selecting a specific related row.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
A marketing team sees the same customer repeated in an audience list.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
An ordinary join returns a row per matching order instead of a row per customer.

Follow the flow: **Customers → EXISTS filter → Audience**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use EXISTS for existence and lateral joins or APPLY when selecting a specific related row.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
SELECT c.id FROM customer c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id AND o.state='PAID');
-- PostgreSQL: LEFT JOIN LATERAL (...) ON true
-- SQL Server: OUTER APPLY (...)
```

## Before versus after
- Before: An ordinary join returns a row per matching order instead of a row per customer.
- After: Use EXISTS for existence and lateral joins or APPLY when selecting a specific related row.
- Customer outcome: One qualifying customer appears once.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Orders per customer**, and compare the two designs using **Audience rows**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model uses ten qualifying customers and at least one order each. EXISTS is a semantic choice; verify actual query plan and indexes.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
One qualifying customer appears once.

[View the supplied infographic](/blog/episodes/034/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/functions-subquery.html
