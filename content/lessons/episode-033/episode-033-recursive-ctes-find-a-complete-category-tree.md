---
title: "Recursive CTEs: Find a Complete Category Tree"
description: "Asha opens a parent category but nested products are missing."
slug: "episode-033-recursive-ctes-find-a-complete-category-tree"
date: "2026-12-18"
tags: ["Commerce", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-033.svg"
coverAlt: "A recursive query starts at a root category and finds its descendants."
draft: true
sample: false
level: "Architecture in Motion · Episode 033"
lab: "/blog/episodes/033/lab.html"
overview: {"problem": "Asha opens a parent category but nested products are missing.", "solution": "Traverse parent-child links using a recursive CTE; prevent cycles and enforce a depth limit.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Asha opens a parent category but nested products are missing.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
A fixed two-level query cannot discover arbitrary hierarchy depth.

Follow the flow: **Category → Recursive query → Descendants**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Traverse parent-child links using a recursive CTE; prevent cycles and enforce a depth limit.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
WITH RECURSIVE tree AS (
 SELECT id,parent_id,ARRAY[id] path,1 depth FROM category WHERE id=1
 UNION ALL SELECT c.id,c.parent_id,t.path||c.id,t.depth+1 FROM category c JOIN tree t ON c.parent_id=t.id WHERE NOT c.id=ANY(t.path) AND t.depth<20
) SELECT * FROM tree;
```

## Before versus after
- Before: A fixed two-level query cannot discover arbitrary hierarchy depth.
- After: Traverse parent-child links using a recursive CTE; prevent cycles and enforce a depth limit.
- Customer outcome: All valid levels within the limit can be explored.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Hierarchy depth**, and compare the two designs using **Levels discovered**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Model is a single chain; production branching may be large. PostgreSQL array path is not portable SQL Server syntax.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
All valid levels within the limit can be explored.

[View the supplied infographic](/blog/episodes/033/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/queries-with.html
