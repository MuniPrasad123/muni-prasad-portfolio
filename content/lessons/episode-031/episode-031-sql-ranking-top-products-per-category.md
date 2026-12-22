---
title: "SQL Ranking: Top Products per Category"
description: "A merchandiser wants the three leading products in each category."
slug: "episode-031-sql-ranking-top-products-per-category"
date: "2026-12-18"
tags: ["Commerce", "SQL"]
folder: "SQL & data engineering"
cover: "/blog/thumbnails/episode-031.svg"
coverAlt: "Products are ranked within each category with stable tie breaking."
draft: true
sample: false
level: "Architecture in Motion · Episode 031"
lab: "/blog/episodes/031/lab.html"
overview: {"problem": "A merchandiser wants the three leading products in each category.", "solution": "Use ROW_NUMBER partitioned by category with stable tie-breaking; choose RANK for tied places.", "note": "Local review draft · illustrative simulator"}
---

## The customer problem
A merchandiser wants the three leading products in each category.

This is a synthetic teaching scenario, not a disclosed customer incident. The customer needs a correct, understandable outcome, not just a technical success log.

## Why it happens
Global LIMIT returns top products across all categories and may omit smaller categories.

Follow the flow: **Analyst → Partition + rank → Top products**. First reproduce the symptom with a controlled input and verify the suspected cause before modifying production.

## The targeted solution
Use ROW_NUMBER partitioned by category with stable tie-breaking; choose RANK for tied places.

### Implementation starting point
The following is an illustrative implementation fragment or command, not a complete deployable application. Adapt the schema, parameters, configuration and permissions to your stack.

```text
SELECT category, product_id, sales FROM (
 SELECT category,product_id,sales,ROW_NUMBER() OVER(PARTITION BY category ORDER BY sales DESC,product_id) rn
 FROM product_sales
) r WHERE rn<=3;
```

## Before versus after
- Before: Global LIMIT returns top products across all categories and may omit smaller categories.
- After: Use ROW_NUMBER partitioned by category with stable tie-breaking; choose RANK for tied places.
- Customer outcome: Each category has a predictable top list.

## Interactive simulation
Open [the interactive simulation](#interactive-lab), change **Requested products per category**, and compare the two designs using **Returned rows**. The values are computed from a simple teaching model; they are not production measurements.

## Verification and trade-offs
The review fixture ran the window query in SQLite against a synthetic dataset. It verified that four tied products in one category return a stable top three, a smaller category keeps both of its products, and empty input returns no rows. The SQL Server execution check remains pending.

Toy dataset has 3 categories of 5 rows each. ROW_NUMBER breaks ties; RANK can return more than N records.

Test the failure path, fix path, boundary case and repeated execution. Record actual metrics separately, confirm data correctness, and monitor regressions before rollout.

## Takeaway
Each category has a predictable top list.

[View the supplied infographic](/blog/episodes/031/highlights.gif).

## References and further reading
- https://www.postgresql.org/docs/current/functions-window.html
