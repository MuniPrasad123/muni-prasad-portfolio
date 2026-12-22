---
title: "Backpressure and Load Shedding: Protect Checkout"
description: "Shoppers see long spinning screens during a sale."
slug: "episode-028-backpressure-and-load-shedding-protect-checkout"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-028.svg"
coverAlt: "A bounded queue and load shedding protect checkout as demand rises."
draft: true
sample: false
level: "Architecture in Motion · Episode 028"
lab: "/blog/episodes/028/lab.html"
overview: {"problem": "Shoppers see long spinning screens during a sale.", "solution": "Bound active work and queues; reject excess safely with retry guidance and monitor saturation.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Shoppers see long spinning screens during a sale.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Arrival rate exceeds processing capacity and an unbounded queue grows.

Follow the flow: **Requests → Capacity gate → Checkout workers**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Bound active work and queues; reject excess safely with retry guidance and monitor saturation.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
// Example: Semaphore(40) limits concurrent work.
if (!permits.tryAcquire()) return busyResponse();
try { return process(); } finally { permits.release(); }
```

## Before versus after
- Before: Arrival rate exceeds processing capacity and an unbounded queue grows.
- After: Bound active work and queues; reject excess safely with retry guidance and monitor saturation.
- Customer outcome: Accepted requests remain bounded; overloaded users receive explicit feedback.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Arrivals per interval**, and compare the two designs using **Queued requests**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model reports queued work; fixed policy caps queue at 10, rejecting remaining excess. Semaphore example is zero-wait admission, not a ten-slot queue. Use 429/503 according to policy and safe retries.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Accepted requests remain bounded; overloaded users receive explicit feedback.

[View the supplied infographic](/blog/episodes/028/highlights.gif).

## References and further reading
- https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/
