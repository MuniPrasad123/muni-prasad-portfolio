---
title: "API Gateway Security: Stop Broken Object-Level Authorization"
description: "Meera changes a record ID and can view another patient's appointment."
slug: "episode-026-api-gateway-security-stop-broken-object-level-authorization"
date: "2026-12-18"
tags: ["Healthcare", "Backend engineering"]
folder: "Systems engineering"
cover: "/blog/thumbnails/episode-026.svg"
coverAlt: "A record service checks the tenant and patient before returning an appointment."
draft: false
sample: false
level: "Architecture in Motion · Episode 026"
lab: "/blog/episodes/026/lab.html"
overview: {"problem": "Meera changes a record ID and can view another patient's appointment.", "solution": "Validate token claims and enforce tenant, object and action permissions in the data access path.", "note": "Illustrative simulator · synthetic teaching scenario"}
updated: "2026-12-18"
video: "/blog/episodes/026/redesign/lesson.mp4"
videoPoster: "/blog/episodes/026/redesign/poster.png"
videoCaptions: "/blog/episodes/026/redesign/captions.vtt"
videoCaption: "Character animation with synthetic Indian male English narration."
videoSummary: "Follow a patient record request and see how the service checks ownership before returning data."
videoChapters: [{"time": 0.0, "label": "Protect Meera’s appointment"}, {"time": 13.7, "label": "Check both identity and access"}, {"time": 28.867, "label": "The gateway knows the caller"}, {"time": 43.033, "label": "Enforce the record boundary"}, {"time": 58.6, "label": "Show only authorized records"}]
---

## The customer problem
Meera changes a record ID and can view another patient's appointment.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A valid token proves identity but the service never checks ownership.

Follow the flow: **Patient → API gateway → Record service**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Validate token claims and enforce tenant, object and action permissions in the data access path.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
SELECT id, appointment_at FROM appointment
WHERE id = :requested_id AND tenant_id = :tenant_from_principal
AND patient_id = :subject_from_principal;
```

## Before versus after
- Before: A valid token proves identity but the service never checks ownership.
- After: Validate token claims and enforce tenant, object and action permissions in the data access path.
- Customer outcome: Only authorized records are returned.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Cross-owner requests**, and compare the two designs using **Unauthorized disclosures**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs

The owner-scoped query ran in SQLite using synthetic records. It returned authorized records, rejected mismatched owners and missing IDs, and correctly scoped record IDs that occur in more than one tenant.

Illustrative owner-only endpoint; delegated clinicians need explicit role and relationship policies. Gateway authentication alone is insufficient.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Only authorized records are returned.

[View the supplied infographic](/blog/episodes/026/highlights.gif).

## References and further reading
- https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/
