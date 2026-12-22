---
title: "Safe SQL Releases: Procedures, Triggers and CI/CD"
description: "A deployment breaks a customer report because a column disappears."
slug: "episode-040-safe-sql-releases-procedures-triggers-and-ci-cd"
date: "2026-12-18"
tags: ["SaaS", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-040.svg"
coverAlt: "Versioned SQL changes run through migration and compatibility checks before deployment."
draft: true
sample: false
level: "Architecture in Motion · Episode 040"
lab: "/blog/episodes/040/lab.html"
overview: {"problem": "A deployment breaks a customer report because a column disappears.", "solution": "Use expand-migrate-contract, versioned migrations and automated staging smoke tests.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
A deployment breaks a customer report because a column disappears.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Schema and application releases are coupled without compatibility checks.

Follow the flow: **Migration → Compatible schema → Application**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use expand-migrate-contract, versioned migrations and automated staging smoke tests.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
ALTER TABLE orders ADD COLUMN new_status varchar(32);
-- Deploy dual-compatible application; backfill in bounded batches.
-- Validate readers before a later contract migration.
-- SQL Server: use TRY/CATCH with transaction handling for your specific procedure.
```

## Before versus after
- Before: Schema and application releases are coupled without compatibility checks.
- After: Use expand-migrate-contract, versioned migrations and automated staging smoke tests.
- Customer outcome: Old and new application versions can coexist during a controlled release.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Old-version requests during rollout**, and compare the two designs using **Failed requests**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model assumes compatible application versions. Validate lock duration, rollback and data integrity in staging. DACPAC deployment plan and SQL Server trigger behavior require separate review.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Old and new application versions can coexist during a controlled release.

[View the supplied infographic](/blog/episodes/040/highlights.gif).

## References and further reading
- https://learn.microsoft.com/en-us/sql/tools/sqlpackage/sqlpackage-publish
