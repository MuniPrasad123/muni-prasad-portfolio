---
title: "Distributed Transactions: Saga Orchestration"
description: "Ravi sees a debit but the transfer workflow cannot finish."
slug: "episode-024-distributed-transactions-saga-orchestration"
date: "2026-12-18"
tags: ["Banking", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-024.svg"
coverAlt: "A saga coordinates a verified reversal after a confirmed debit and a rejected credit."
draft: false
sample: false
level: "Architecture in Motion · Episode 024"
lab: "/blog/episodes/024/lab.html"
overview: {"problem": "Ravi sees a debit but the transfer workflow cannot finish.", "solution": "Persist saga state, use idempotent steps and compensate only confirmed effects when business rules permit.", "note": "Illustrative simulator · synthetic teaching scenario"}
updated: "2026-12-18"
video: "/blog/episodes/024/redesign/lesson.mp4"
videoPoster: "/blog/episodes/024/redesign/poster.png"
videoCaptions: "/blog/episodes/024/redesign/captions.vtt"
videoCaption: "Character animation with synthetic Indian male English narration."
videoSummary: "Follow a confirmed debit, a rejected credit and a tracked compensation."
videoChapters: [{"time": 0.0, "label": "The transfer stalls"}, {"time": 14.367, "label": "Keep a record of each step"}, {"time": 30.733, "label": "A local commit stays committed"}, {"time": 46.7, "label": "Reverse only confirmed effects"}, {"time": 64.9, "label": "Show the real outcome"}]
---

## The customer problem
Ravi sees a debit but the transfer workflow cannot finish.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Independent services commit locally; a failed downstream step leaves earlier side effects.

Follow the flow: **Customer → Saga coordinator → Ledger service**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Persist saga state, use idempotent steps and compensate only confirmed effects when business rules permit.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
// Durable states (illustrative)
PENDING -> DEBIT_CONFIRMED -> CREDIT_CONFIRMED
DEBIT_CONFIRMED + CREDIT_REJECTED -> COMPENSATION_PENDING
// Deduplicate every command; mark compensated only after a confirmed result.
```

## Before versus after
- Before: Independent services commit locally; a failed downstream step leaves earlier side effects.
- After: Persist saga state, use idempotent steps and compensate only confirmed effects when business rules permit.
- Customer outcome: A failed transfer is tracked and reconciled instead of left ambiguous.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Failed downstream steps**, and compare the two designs using **Unresolved workflows**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs

A synthetic transfer fixture covered duplicate events, out-of-order events, rejected credit, a timed-out reversal, and a confirmed reversal. It did not connect to a bank ledger.

A zero unresolved count assumes every compensation succeeds; real compensations can fail and require reconciliation. Never assume a timed-out debit failed.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
A failed transfer is tracked and reconciled instead of left ambiguous.

[View the supplied infographic](/blog/episodes/024/highlights.gif).

## References and further reading
- https://microservices.io/patterns/data/saga.html
