---
title: "Kafka Idempotent Consumers: Prevent Duplicate Refunds"
description: "Asha receives two refund notifications for one return."
slug: "episode-025-kafka-idempotent-consumers-prevent-duplicate-refunds"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-025.svg"
coverAlt: "A durable inbox prevents a replayed Kafka event from creating another refund intent."
draft: false
sample: false
level: "Architecture in Motion · Episode 025"
lab: "/blog/episodes/025/lab.html"
overview: {"problem": "Asha receives two refund notifications for one return.", "solution": "Use a unique event ID in an inbox and update the local ledger transactionally; acknowledge after commit.", "note": "Illustrative simulator · synthetic teaching scenario"}
updated: "2026-12-18"
video: "/blog/episodes/025/redesign/lesson.mp4"
videoPoster: "/blog/episodes/025/redesign/poster.png"
videoCaptions: "/blog/episodes/025/redesign/captions.vtt"
videoCaption: "Character animation with synthetic Indian male English narration."
videoSummary: "Follow a refund event through the commit and acknowledgment gap, then see how an inbox prevents duplicate intents."
videoChapters: [{"time": 0.0, "label": "Two messages for one return"}, {"time": 15.1, "label": "The stamped receipt"}, {"time": 29.2, "label": "The crash comes after commit"}, {"time": 46.3, "label": "Save the event and intent together"}, {"time": 62.433, "label": "Verify the refund separately"}]
---

## The customer problem
Asha receives two refund notifications for one return.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A consumer commits its effect but crashes before acknowledging the Kafka offset.

Follow the flow: **Refund event → Kafka consumer → Ledger inbox**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use a unique event ID in an inbox and update the local ledger transactionally; acknowledge after commit.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
BEGIN;
INSERT INTO refund_inbox(event_id) VALUES (:event_id) ON CONFLICT DO NOTHING RETURNING event_id;
-- Only if a row was returned, insert a refund intent with a unique operation ID.
COMMIT;
-- Acknowledge Kafka only after commit.
```

## Before versus after
- Before: A consumer commits its effect but crashes before acknowledging the Kafka offset.
- After: Use a unique event ID in an inbox and update the local ledger transactionally; acknowledge after commit.
- Customer outcome: Redelivery is safe and the ledger records one refund intent.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Duplicate deliveries**, and compare the two designs using **Ledger refund intents**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs

A synthetic SQLite transaction verified rollback, safe redelivery after commit, and one intent when distinct event IDs refer to the same operation. The fixture ran without Kafka and a payment provider.

Illustrates local intent deduplication, not exactly-once external refunds. Pass a durable idempotency key to provider and reconcile uncertain outcomes.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Redelivery is safe and the ledger records one refund intent.

[View the supplied infographic](/blog/episodes/025/highlights.gif).

## References and further reading
- https://kafka.apache.org/documentation/
