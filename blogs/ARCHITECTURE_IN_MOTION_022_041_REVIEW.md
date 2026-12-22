# Architecture in Motion 022–041 review

The twenty imports are drafts. Run the portfolio in development mode and open the links below. The production listing retains episodes 001–021 and the independent Navicat evaluation. Episode 042 is outside the package.

The package supplies one narrated Episode 023 reference cut and silent motion previews for the other episodes. No supplied silent preview is attached to a lesson. A model-test pass verifies deterministic teaching calculations. It does not verify an application, database engine or benchmark.

Episode 022 has a Java Flight Recorder smoke fixture that wrote and read one synthetic event on the local JDK. Episode 031 has an executable SQLite fixture for the portable ranking query, including deterministic ties and empty input. SQL Server execution and dialect-specific release examples are pending.

| Batch | Draft | Lab model | Media release status |
| --- | --- | --- | --- |
| 022–030 | [022 · Java Flight Recorder: Find the Real Cause of Slow Requests](http://localhost:3004/blog/episode-022-java-flight-recorder-find-the-real-cause-of-slow-requests) | Pass | Narrated local preview; listening review pending |
| 022–030 | [023 · Service Discovery and Graceful Routing](http://localhost:3004/blog/episode-023-service-discovery-and-graceful-routing) | Pass | Narrated local preview; listening review pending |
| 022–030 | [024 · Distributed Transactions: Saga Orchestration](http://localhost:3004/blog/episode-024-distributed-transactions-saga-orchestration) | Pass | Narrated local preview; listening review pending |
| 022–030 | [025 · Kafka Idempotent Consumers: Prevent Duplicate Refunds](http://localhost:3004/blog/episode-025-kafka-idempotent-consumers-prevent-duplicate-refunds) | Pass | Narrated local preview; listening review pending |
| 022–030 | [026 · API Gateway Security: Stop Broken Object-Level Authorization](http://localhost:3004/blog/episode-026-api-gateway-security-stop-broken-object-level-authorization) | Pass | Narrated local preview; listening review pending |
| 022–030 | [027 · OpenTelemetry: Trace a Slow Checkout](http://localhost:3004/blog/episode-027-opentelemetry-trace-a-slow-checkout) | Pass | Final narration and animation pending |
| 022–030 | [028 · Backpressure and Load Shedding: Protect Checkout](http://localhost:3004/blog/episode-028-backpressure-and-load-shedding-protect-checkout) | Pass | Final narration and animation pending |
| 022–030 | [029 · Event-Driven Orders: Reliable State Changes](http://localhost:3004/blog/episode-029-event-driven-orders-reliable-state-changes) | Pass | Final narration and animation pending |
| 022–030 | [030 · Flash Sale Capacity Planning and Inventory Protection](http://localhost:3004/blog/episode-030-flash-sale-capacity-planning-and-inventory-protection) | Pass | Final narration and animation pending |
| 031–041 | [031 · SQL Ranking: Top Products per Category](http://localhost:3004/blog/episode-031-sql-ranking-top-products-per-category) | Pass | Final narration and animation pending |
| 031–041 | [032 · SQL Windows: Running Totals and LAG/LEAD](http://localhost:3004/blog/episode-032-sql-windows-running-totals-and-lag-lead) | Pass | Final narration and animation pending |
| 031–041 | [033 · Recursive CTEs: Find a Complete Category Tree](http://localhost:3004/blog/episode-033-recursive-ctes-find-a-complete-category-tree) | Pass | Final narration and animation pending |
| 031–041 | [034 · EXISTS and APPLY: Find Customers with Qualifying Orders](http://localhost:3004/blog/episode-034-exists-and-apply-find-customers-with-qualifying-orders) | Pass | Final narration and animation pending |
| 031–041 | [035 · SQL Joins and NULL Traps: Prevent Incorrect Reports](http://localhost:3004/blog/episode-035-sql-joins-and-null-traps-prevent-incorrect-reports) | Pass | Final narration and animation pending |
| 031–041 | [036 · JSON and Fuzzy Matching: Find Products Despite Spelling Variations](http://localhost:3004/blog/episode-036-json-and-fuzzy-matching-find-products-despite-spelling-variations) | Pass | Final narration and animation pending |
| 031–041 | [037 · Database Transactions: Prevent Lost Updates and Deadlocks](http://localhost:3004/blog/episode-037-database-transactions-prevent-lost-updates-and-deadlocks) | Pass | Final narration and animation pending |
| 031–041 | [038 · SARGability: Diagnose a Slow Order History Query](http://localhost:3004/blog/episode-038-sargability-diagnose-a-slow-order-history-query) | Pass | Final narration and animation pending |
| 031–041 | [039 · Partitioning and Columnstore: Scale Historical Analytics](http://localhost:3004/blog/episode-039-partitioning-and-columnstore-scale-historical-analytics) | Pass | Final narration and animation pending |
| 031–041 | [040 · Safe SQL Releases: Procedures, Triggers and CI/CD](http://localhost:3004/blog/episode-040-safe-sql-releases-procedures-triggers-and-ci-cd) | Pass | Final narration and animation pending |
| 031–041 | [041 · Database Security: Enforce Tenant Isolation](http://localhost:3004/blog/episode-041-database-security-enforce-tenant-isolation) | Pass | Final narration and animation pending |


## Validation

- 20 model tests and 41 portfolio tests passed. Desktop and mobile browser checks passed for all 20 draft articles and labs, including the slider and Reset.
- Lint reported two existing warnings. Standalone typecheck passed. The production build passed after excluding stale Next.js development types from project-wide discovery.
- The supplied Episode 023 sample matches the archive, is 38.75 seconds at 960 × 540, and contains decoded non-silent audio. It is a narration reference.
- Episodes 014, 019, 020 and 021 also have narrated previews in this review branch. A production deployment and listening review are still pending.

## Episode 022–026 narrated review batch

Each draft includes a 1080 × 1920 H.264/AAC video, synthetic Prabhat Neural Indian male English narration, visible subtitles and a separate WebVTT track. Desktop and mobile checks covered playback, decoded audio, caption loading, seek, slider behavior and reset. The examples below ran against local synthetic data. They provide no real infrastructure, bank, healthcare or payment-provider test result.

| Episode | Duration | Caption cues | Executed fixture |
| --- | --- | --- | --- |
| 022 | 86.5 s | 25 | JFR fixture recorded and read a synthetic event. |
| 023 | 83.1 s | 25 | Routing fixture checked ready, starting, draining and empty candidate sets. |
| 024 | 82.0 s | 24 | Transfer fixture checked duplicate and out-of-order events, credit failure and confirmed reversal. |
| 025 | 80.0 s | 26 | SQLite fixture checked rollback and intent deduplication on redelivery. |
| 026 | 76.1 s | 22 | SQLite fixture checked ownership, tenant-scoped IDs and missing records. |

Owner listening review and production approval are pending. Episodes 027–041 remain drafts.
