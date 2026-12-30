---
title: "OpenTelemetry: Trace a Slow Checkout"
description: "Kiran waits seconds after pressing Place Order."
slug: "episode-027-opentelemetry-trace-a-slow-checkout"
date: "2026-12-18"
tags: ["Commerce", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-027.svg"
coverAlt: "A distributed trace follows checkout across services to locate the slow dependency."
draft: true
sample: false
level: "Architecture in Motion · Episode 027"
lab: "/blog/episodes/027/lab.html"
overview: {"problem": "Kiran waits seconds after pressing Place Order.", "solution": "Propagate trace context and create spans for checkout, database and payment; inspect critical path and errors.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Kiran waits seconds after pressing Place Order.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A single total duration hides which downstream dependency consumed time.

Follow the flow: **Shopper → Checkout span → Payment span**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Propagate trace context and create spans for checkout, database and payment; inspect critical path and errors.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
java -javaagent:opentelemetry-javaagent.jar -jar app.jar
# Configure OTEL_EXPORTER_OTLP_ENDPOINT for the collector.
# Observe span duration and status; avoid payment data in attributes.
```

## Before versus after
- Before: A single total duration hides which downstream dependency consumed time.
- After: Propagate trace context and create spans for checkout, database and payment; inspect critical path and errors.
- Customer outcome: Engineers target the slow dependency rather than guessing.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Payment wait (ms x 10)**, and compare the two designs using **Illustrative total ms**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
The improved duration assumes a hypothetical payment fix reducing wait to one third. Tracing itself does not make requests faster; parallel spans cannot simply be summed.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Engineers target the slow dependency rather than guessing.

[View the supplied infographic](/blog/episodes/027/highlights.gif).

## References and further reading
- https://opentelemetry.io/docs/concepts/signals/traces/
