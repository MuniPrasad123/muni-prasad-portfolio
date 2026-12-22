---
title: "SQL Joins and NULL Traps: Prevent Incorrect Reports"
description: "A dispatcher loses shipments with no assigned carrier."
slug: "episode-035-sql-joins-and-null-traps-prevent-incorrect-reports"
date: "2026-12-18"
tags: ["Logistics", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-035.svg"
coverAlt: "Join and filter placement determine whether unmatched rows survive in a report."
draft: true
sample: false
level: "Architecture in Motion · Episode 035"
lab: "/blog/episodes/035/lab.html"
overview: {"problem": "A dispatcher loses shipments with no assigned carrier.", "solution": "Move the optional right-side filter into ON; validate unmatched rows and deduplicate deliberate keys.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
A dispatcher loses shipments with no assigned carrier.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A right-table filter in WHERE eliminates NULL-extended rows from a LEFT JOIN.

Follow the flow: **Shipments → LEFT JOIN → Dispatch report**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Move the optional right-side filter into ON; validate unmatched rows and deduplicate deliberate keys.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
SELECT s.id,c.name FROM shipment s
LEFT JOIN carrier c ON c.id=s.carrier_id AND c.active=true;
-- Avoid WHERE c.active=true if unmatched shipments must remain.
```

## Before versus after
- Before: A right-table filter in WHERE eliminates NULL-extended rows from a LEFT JOIN.
- After: Move the optional right-side filter into ON; validate unmatched rows and deduplicate deliberate keys.
- Customer outcome: Unassigned shipments remain visible for action.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Unassigned shipments**, and compare the two designs using **Report rows**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model assumes 100 shipments and active matched carriers. NULL is unknown, not equal to NULL; use IS NULL. For gaps-and-islands inspect row-number grouping on a deterministic sequence.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Unassigned shipments remain visible for action.

[View the supplied infographic](/blog/episodes/035/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/queries-table-expressions.html
