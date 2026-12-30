---
title: "SARGability: Diagnose a Slow Order History Query"
description: "Pooja waits for recent orders to load from a large table."
slug: "episode-038-sargability-diagnose-a-slow-order-history-query"
date: "2026-12-18"
tags: ["Commerce", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-038.svg"
coverAlt: "An index-friendly date range helps the database locate matching order history rows."
draft: true
sample: false
level: "Architecture in Motion · Episode 038"
lab: "/blog/episodes/038/lab.html"
overview: {"problem": "Pooja waits for recent orders to load from a large table.", "solution": "Use half-open timestamp bounds, a matching composite index and inspect actual execution plans.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Pooja waits for recent orders to load from a large table.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Applying a function to the indexed timestamp may prevent an ordinary index range search.

Follow the flow: **Order history → Range predicate → Index**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use half-open timestamp bounds, a matching composite index and inspect actual execution plans.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
CREATE INDEX orders_customer_created ON orders(customer_id, created_at DESC, id DESC);
EXPLAIN (ANALYZE, BUFFERS) SELECT id,created_at FROM orders WHERE customer_id=42 AND created_at>=TIMESTAMP '2026-01-01' AND created_at<TIMESTAMP '2026-02-01' ORDER BY created_at DESC,id DESC;
```

## Before versus after
- Before: Applying a function to the indexed timestamp may prevent an ordinary index range search.
- After: Use half-open timestamp bounds, a matching composite index and inspect actual execution plans.
- Customer outcome: The database can narrow candidate rows without scanning unrelated history.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Matching rows (hundreds)**, and compare the two designs using **Candidate rows (estimate)**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Examined-row estimate is an idealized comparison, not measured. PostgreSQL may choose a scan; SQL Server Query Store and DMVs provide historical evidence. ANALYZE executes the query.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
The database can narrow candidate rows without scanning unrelated history.

[View the supplied infographic](/blog/episodes/038/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/using-explain.html
