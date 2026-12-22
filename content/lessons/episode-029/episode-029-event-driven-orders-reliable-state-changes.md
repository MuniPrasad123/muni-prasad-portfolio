---
title: "Event-Driven Orders: Reliable State Changes"
description: "Asha pays but her order history never updates."
slug: "episode-029-event-driven-orders-reliable-state-changes"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-029.svg"
coverAlt: "An order event is checked against allowed transitions before updating order state."
draft: true
sample: false
level: "Architecture in Motion · Episode 029"
lab: "/blog/episodes/029/lab.html"
overview: {"problem": "Asha pays but her order history never updates.", "solution": "Write order and outbox in one transaction; publish asynchronously and deduplicate consumers.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Asha pays but her order history never updates.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Order data and event publication are separate writes; a crash between them loses the event.

Follow the flow: **Checkout → Order + outbox → Kafka projection**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Write order and outbox in one transaction; publish asynchronously and deduplicate consumers.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
BEGIN;
UPDATE orders SET state='PAID' WHERE id=:id AND state='PENDING';
-- After exactly one updated row, insert unique event into outbox.
COMMIT;
-- Relay retries unpublished events; consumer deduplicates.
```

## Before versus after
- Before: Order data and event publication are separate writes; a crash between them loses the event.
- After: Write order and outbox in one transaction; publish asynchronously and deduplicate consumers.
- Customer outcome: Committed orders are recoverable and downstream projections converge.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Crashes after order commit**, and compare the two designs using **Lost events**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Zero lost events assumes durable storage and an eventually recovering relay. Monitor lag, poison records and retention. Outbox is not synchronous delivery.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Committed orders are recoverable and downstream projections converge.

[View the supplied infographic](/blog/episodes/029/highlights.gif).

## References and further reading
- https://microservices.io/patterns/data/transactional-outbox.html
