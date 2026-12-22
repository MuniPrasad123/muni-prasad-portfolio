---
title: "Database Security: Enforce Tenant Isolation"
description: "Meera opens a report and accidentally receives another tenant's patient rows."
slug: "episode-041-database-security-enforce-tenant-isolation"
date: "2026-12-18"
tags: ["Healthcare", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-041.svg"
coverAlt: "A data access policy restricts results to the authorized tenant."
draft: true
sample: false
level: "Architecture in Motion · Episode 041"
lab: "/blog/episodes/041/lab.html"
overview: {"problem": "Meera opens a report and accidentally receives another tenant's patient rows.", "solution": "Enforce row-level security using trusted identity; minimize grants and audit access.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Meera opens a report and accidentally receives another tenant's patient rows.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A shared query forgets to filter tenant ownership.

Follow the flow: **Tenant user → Security policy → Patient rows**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Enforce row-level security using trusted identity; minimize grants and audit access.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
ALTER TABLE appointment ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_only ON appointment USING (tenant_id=current_setting('app.tenant_id',true)::int);
-- Set tenant context transaction-locally from a trusted authorization layer.
```

## Before versus after
- Before: A shared query forgets to filter tenant ownership.
- After: Enforce row-level security using trusted identity; minimize grants and audit access.
- Customer outcome: Cross-tenant rows are filtered even when the application query omits a predicate.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Foreign-tenant rows**, and compare the two designs using **Cross-tenant rows exposed**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model assumes trusted context and non-bypass role. Custom GUC is not an independent security boundary for arbitrary SQL users. SQL Server SESSION_CONTEXT/RLS, DDM, TDE and Always Encrypted address different risks; masking is not authorization.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Cross-tenant rows are filtered even when the application query omits a predicate.

[View the supplied infographic](/blog/episodes/041/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/ddl-rowsecurity.html
