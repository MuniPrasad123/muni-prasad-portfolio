---
title: "Flash Sale Capacity Planning and Inventory Protection"
description: "Thousands of shoppers chase a limited stock item."
slug: "episode-030-flash-sale-capacity-planning-and-inventory-protection"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-030.svg"
coverAlt: "Traffic admission and guarded reservations protect a fixed amount of sale inventory."
draft: true
sample: false
level: "Architecture in Motion · Episode 030"
lab: "/blog/episodes/030/lab.html"
overview: {"problem": "Thousands of shoppers chase a limited stock item.", "solution": "Limit admission and atomically decrement available inventory only if stock is positive.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Thousands of shoppers chase a limited stock item.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Uncontrolled arrivals overwhelm checkout and concurrent reads oversell stock.

Follow the flow: **Shoppers → Admission gate → Inventory DB**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Limit admission and atomically decrement available inventory only if stock is positive.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
UPDATE inventory SET available=available-1
WHERE sku=:sku AND available>0 RETURNING available;
-- One returned row = reservation; zero = sold out. Use durable reservation expiry.
```

## Before versus after
- Before: Uncontrolled arrivals overwhelm checkout and concurrent reads oversell stock.
- After: Limit admission and atomically decrement available inventory only if stock is positive.
- Customer outcome: Orders never exceed available stock; rejected shoppers get clear availability.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Purchase attempts**, and compare the two designs using **Accepted reservations**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model assumes 40 available units and one item per attempt. Real load tests measure capacity and fairness; use expiration and idempotency for failed checkouts.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Orders never exceed available stock; rejected shoppers get clear availability.

[View the supplied infographic](/blog/episodes/030/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/sql-update.html
