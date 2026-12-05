---
title: "How Navicat Premium 18 Helped Me Diagnose Three PostgreSQL Performance Problems on One Million Orders"
description: "Three order-history queries on one million synthetic PostgreSQL orders, with actual Navicat plans, SQL and measured trade-offs."
slug: "navicat-postgresql-performance-one-million-orders"
date: "2026-12-05"
tags: ["PostgreSQL", "SQL", "Database performance", "Navicat"]
cover: "/research/navicat/research-completion.webp"
coverAlt: "Navicat and PostgreSQL research infographic with the three measured comparisons"
draft: false
sample: false
level: "Engineering evaluation"
video: "/research/navicat/performance-review.mp4"
videoCaptions: "/research/navicat/performance-review.vtt"
videoCaption: "4:17 narrated walkthrough with on-screen subtitles"
videoSummary: "Follow the three order-history queries from the SQL and actual execution plans to the measured results."
---

A shopper returns to an e-commerce site to check whether an order has shipped. The screen needs only the latest 20 orders. But even a small page can make the database do a surprising amount of work. It might apply a date calculation to many candidate rows, sort a large result before keeping the first 20, or walk past thousands of entries just to reach the requested page.

This builds on my [order-history indexing and keyset pagination walkthrough](https://www.muniprasad.in/blog/postgresql-indexing-order-history). I built a PostgreSQL lab to investigate those three problems and to see which parts of the diagnosis Navicat could make easier. I ran Navicat Premium 18.0.8 Enterprise against PostgreSQL 18.7 in Docker. The table held **1,000,000 synthetic orders**. A single customer and a three-day UTC window matched **200,411 orders**. In each comparison, I checked that both alternatives returned the same ordered records.




## 1. Give the index a timestamp range

### Before · Apply a date expression

The first query applies a date expression to the stored timestamp. It expresses the right business rule, but PostgreSQL evaluates the date as a separate filter after finding entries for the customer.

```sql
SELECT order_id, created_at, status, total_amount
FROM navicat_phase1a.orders
WHERE customer_id = 42
  AND DATE(created_at AT TIME ZONE 'UTC') >= DATE '2026-10-30'
  AND DATE(created_at AT TIME ZONE 'UTC') < DATE '2026-11-02'
ORDER BY created_at DESC, order_id DESC
LIMIT 20;
```

### After · Use direct timestamp bounds

I kept the UTC boundaries and compared the column directly with timestamp constants.

```sql
SELECT order_id, created_at, status, total_amount
FROM navicat_phase1a.orders
WHERE customer_id = 42
  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'
  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'
ORDER BY created_at DESC, order_id DESC
LIMIT 20;
```

![Before · Actual Navicat plan with a customer Index Cond and a separate date Filter](/research/navicat/date-filter.png)

![After · Actual Navicat plan with the timestamp range in Index Cond](/research/navicat/date-index-condition.png)

Both plans used an Index Only Scan. Navicat made the important distinction visible in the node details. In the first plan, the date appears under `Filter`. In the second, the timestamp bounds move into `Index Cond`. That makes the predicate *SARGable*: PostgreSQL can use the condition to narrow the index scan. The captured node viewer truncates the long condition, while the SQL above shows both boundaries.

Five alternating measured pairs gave medians of **0.083 ms and 0.074 ms**. The ranges overlapped (**0.072–0.136 ms** and **0.058–0.088 ms**). The plan changed, but the measurements do not establish a reliable speedup for this workload.

## 2. Match the index to the order-history query

### Query and covering index

The second experiment used the timestamp-range query above **unchanged**. I compared the plan without the covering index with the plan using this definition.

```sql
CREATE INDEX idx_orders_customer_created_id
ON navicat_phase1a.orders (customer_id, created_at DESC, order_id DESC)
INCLUDE (status, total_amount);
```

The leading customer key narrows the search. The next two keys match the requested order, with the order ID breaking timestamp ties. The included columns supply the remaining output fields. PostgreSQL can use an index-only scan when the required data is available from the index and heap visibility permits it.

![Before and after · Actual analyzed plans showing Parallel Sequential Scan versus Index Only Scan, execution time and shared buffer hits](/research/navicat/covering-index-plans.png)

Without the index, PostgreSQL used a parallel sequential scan, a top-N sort, and Gather Merge before Limit. With it, an Index Only Scan fed Limit directly, and the analyzed run reported zero heap fetches. Both plans returned the same 20 complete records in the same order.

The fresh single-run measurements were **278.733 ms → 0.464 ms** (about 99.83% lower execution time), and **9,019 → 4 shared buffer hits**. Those buffer hits count accesses to blocks already in PostgreSQL shared buffers. They are not disk reads, and the timings are not production latency guarantees. Visual Explain helped me see where the sort disappeared. PostgreSQL’s analyzed Text Explain supplied the numbers.

## 3. Start deep pages from a cursor

### Before · Skip 100,000 rows

With OFFSET pagination, the database still has to produce and discard the earlier entries even when it uses an index.

```sql
SELECT order_id, created_at, status, total_amount
FROM navicat_phase1a.orders
WHERE customer_id = 42
  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'
  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'
ORDER BY created_at DESC, order_id DESC
LIMIT 20 OFFSET 100000;
```

### After · Start from the previous page cursor

Keyset pagination passes the final timestamp and order ID from the previous page. With descending order, the next query asks for tuples smaller than that boundary.

```sql
SELECT order_id, created_at, status, total_amount
FROM navicat_phase1a.orders
WHERE customer_id = 42
  AND created_at >= TIMESTAMPTZ '2026-10-30 00:00+00'
  AND created_at <  TIMESTAMPTZ '2026-11-02 00:00+00'
  AND (created_at, order_id) <
      (TIMESTAMPTZ '2026-10-31 06:25:00+00', 10365188)
ORDER BY created_at DESC, order_id DESC
LIMIT 20;
```

![Before · Actual Navicat Text Explain showing the deep OFFSET plan and scan output](/research/navicat/offset-plan.png)

![After · Actual Navicat estimated plan showing the keyset cursor in Index Cond](/research/navicat/keyset-plan.png)

Both approaches used an Index Only Scan in the measured comparison. The scan produced **100,020 rows with OFFSET and 20 with keyset**, and both queries returned the same 20 full records in order. Native PostgreSQL execution measured **977.196 ms → 15.566 ms** in single runs (about 98.41% lower execution time). Finding the boundary separately took **110.917 ms**. A client following a next-page link can reuse the cursor it already has. A client jumping to an arbitrary page needs some way to obtain that boundary.

## What I would carry into a Spring Boot order service

I would bind the UTC boundaries as typed parameters and use a half-open interval so adjacent windows do not count midnight twice. For sequential navigation, I would return an opaque cursor containing both the timestamp and order ID, and bind it to the same customer scope and filters. In repository tests backed by PostgreSQL, I would compare whole ordered records, including ties at the cursor boundary.

I would also measure the trade-off of a wider index on write-heavy commerce tables. This experiment measured database execution on synthetic data. It did not measure JDBC, Spring Boot, HTTP, or end-to-end application performance.

## What Navicat contributed to the workflow

**Explain and Visual Explain.** I selected the SQL in the editor and inspected the diagram and node properties. Visual made plan shape easy to follow. Text and JSON exposed more detail, Statistics summarized operators, and Info helped confirm the statement context. Estimated plans describe the optimizer’s expectations. Actual rows, buffer hits, and execution time came from analyzed execution. I used native PostgreSQL output to cross-check interpretations.

**Real-Time Error Detection.** The editor visibly flagged two of seven invalid statements before execution. PostgreSQL rejected all seven, and the four valid controls succeeded. Editor feedback caught a syntax typo and a missing-column example early. Database-backed tests remain useful for errors the editor does not flag.

**Code Insight.** I saw keyword and table suggestions, JOIN-condition column completion, CTE assistance, hover metadata, and object navigation. Coverage varied with cursor position and query context, which matters when relying on suggestions inside joins and CTEs.

**Fill with AI.** Local Ollama produced a selectable preview. A corrected ten-row batch passed storage validation. In a larger trial, PostgreSQL rejected a duplicate order ID, and subsequent SQL found that 30 new rows had persisted, for 42 sandbox rows in total. The persisted subset repeated values heavily. The preview and small-batch workflow are useful for supervised fixture creation. For performance testing, I would generate repeatable distributions and validate them explicitly. AI timing was unmeasured, and the 100-row trial was skipped. The million-order dataset was generated independently of Fill with AI.

## Research limitations and engineering takeaways

The most useful parts of this investigation were the differences I could explain and verify. The date condition moved into the index scan. The covering index removed a sort. The cursor removed the need to traverse earlier results. PostgreSQL produced those changes in execution. Navicat helped me inspect the plans, compare the SQL, and capture the evidence.

For an order-history endpoint, I would start with the query and its plan, verify that the results match after the change, and then repeat the measurement on data and traffic that resemble the system I intend to ship.



## Try Navicat Premium Lite

I evaluated Navicat Premium 18.0.8 Enterprise. [Explore Navicat Premium Lite](https://www.navicat.com/en/download/navicat-premium-lite) at no cost. The test results above refer to the Enterprise build.

## Explore the Research

- [Explore Interactive Research Dashboard](/portfolio/navicat-postgresql-engineering-evaluation/dashboard)
- [View Engineering Case Study](/portfolio/navicat-postgresql-engineering-evaluation)

![Full research infographic showing the three PostgreSQL comparisons and their measurement limits](/research/navicat/research-completion.webp)

> **Disclosure.** Navicat provided complimentary evaluation access and offered an annual subscription in connection with publication. The measurements and conclusions below come from my research lab.
