---
title: "JSON and Fuzzy Matching: Find Products Despite Spelling Variations"
description: "Riya types a slightly misspelled product name and finds nothing."
slug: "episode-036-json-and-fuzzy-matching-find-products-despite-spelling-variations"
date: "2026-12-18"
tags: ["Commerce", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-036.svg"
coverAlt: "Product search extracts structured fields and ranks text matches despite spelling variations."
draft: true
sample: false
level: "Architecture in Motion · Episode 036"
lab: "/blog/episodes/036/lab.html"
overview: {"problem": "Riya types a slightly misspelled product name and finds nothing.", "solution": "Extract searchable fields, normalize input and use indexed trigram similarity with a calibrated threshold.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
Riya types a slightly misspelled product name and finds nothing.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Exact string comparison misses near matches and unindexed JSON filtering can be expensive.

Follow the flow: **Search box → JSON + similarity → Catalog**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Extract searchable fields, normalize input and use indexed trigram similarity with a calibrated threshold.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX product_name_trgm ON product USING gin ((details->>'name') gin_trgm_ops);
SELECT id FROM product WHERE (details->>'name') % :query ORDER BY similarity(details->>'name',:query) DESC;
```

## Before versus after
- Before: Exact string comparison misses near matches and unindexed JSON filtering can be expensive.
- After: Extract searchable fields, normalize input and use indexed trigram similarity with a calibrated threshold.
- Customer outcome: Close matches can be retrieved while exact matches remain prioritized.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Typo cases out of 100**, and compare the two designs using **Relevant results (hypothetical)**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
Hypothetical recovery rate for teaching, not a benchmark. Validate precision and recall. PostgreSQL regex (~) and SQL Server JSON_VALUE have different syntax.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Close matches can be retrieved while exact matches remain prioritized.

[View the supplied infographic](/blog/episodes/036/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/pgtrgm.html
