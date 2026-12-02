---
title: "Java Memory Leaks in Spring Boot: Why Cart Updates Slow Down Over Time"
description: "Asha has two products, but the service retains abandoned cart copies all day. Follow the reference chain, bound cache retention and recover the saved cart safely."
slug: "java-memory-leak-bounded-cart-cache"
folder: "Java & JVM reliability"
date: "2026-11-14"
tags: ["Java 21","Spring Boot","JVM","Caching"]
cover: "/blog/thumbnails/episode-018.svg"
coverAlt: "Heap evidence reveals retained cart sessions and guides bounded cache retention."
draft: false
sample: false
level: "Architecture in Motion · Episode 018"
lab: "/blog/episodes/018/lab.html"
overview: {"problem": "Cart updates work in the morning but may slow down as abandoned copies accumulate in a long-lived map.", "solution": "Prove unwanted retention, bound disposable copies and recover the original cart from authoritative storage.", "note": "Illustrative entry counts, not a real JVM or production benchmark."}
updated: "2026-12-02"
video: "/blog/episodes/018/redesign/lesson.mp4"
videoPoster: "/blog/episodes/018/redesign/poster.png"
videoCaptions: "/blog/episodes/018/redesign/captions.vtt"
videoCaption: "Indian male English neural narration · synchronized visible captions · illustrative model"
videoSummary: "Asha has two products, but the service keeps many abandoned cart copies reachable. Follow the reference chain, bound retention and recover her saved cart on a cache miss. Eviction is not cart deletion."
videoChapters: [{"time": 0.0, "label": "Customer problem"}, {"time": 10.966666666666667, "label": "Retained copies"}, {"time": 24.0, "label": "Why GC keeps them"}, {"time": 35.7, "label": "Find the owner"}, {"time": 46.86666666666667, "label": "Bound the cache"}, {"time": 60.36666666666667, "label": "Reload the real cart"}, {"time": 72.16666666666667, "label": "Validate the change"}]
---


Asha adds two products to her cart. In the morning, the page responds normally. By evening, the same action shows a spinner and occasionally fails. Restarting the application temporarily helps. Why does the service deteriorate even when her cart has only two products?

This is an illustrative teaching scenario, not a claim about an actual production incident. Watch the video first, then reproduce the problem in the incident simulator. The counts in the animation are modeled; the Java lab checks entry counts, not latency or heap size.

## What you will learn
Understand heap memory, references, garbage collection, unwanted retention, diagnosis with JFR and heap dumps, bounded caching, expiration, durable cart recovery, and production validation.

## Which feature helps here?

This is an application lifecycle fix, not a new Java 21 collector feature. Java 21 supports the GC and JFR tools used in the diagnosis, but changing collector cannot break a live map reference. The runnable lab uses standard Java 17+ collections; the Spring integration uses Caffeine size and expiry policies.

## 1. Start with a simple mental model
Imagine a shop with a shelf of photocopies of customer carts. The original carts are in a secure store. Keeping recent copies nearby is useful; keeping every copy forever eventually consumes the entire shelf. The Java heap is memory for objects. A cache is a collection of references to reusable objects. Garbage collection frees unreachable objects, not objects that the business has stopped needing.

## 2. Reproduce the problem
A shopper calls the cart API. It loads a snapshot and saves it in a singleton map. Another shopper arrives and gets a new key. The first shopper leaves, but the singleton still references the old snapshot. Over hours of unique cart IDs, the map keeps growing. Repeated updates to the same key alone do not necessarily increase map cardinality.

```java
private final Map<String, CartSnapshot> snapshots = new ConcurrentHashMap<>();
void remember(String cartId, CartSnapshot snapshot) {
    snapshots.put(cartId, snapshot);
}
```

`ConcurrentHashMap` coordinates concurrent access; it has no automatic size cap or TTL. A live singleton holds the map, the map holds entries, and entries hold snapshots. GC sees a reachable chain and preserves it. The root may be a static field, a live thread or another long-lived reference. More retained data can increase GC work and reduce allocation headroom; a timeout or OOM is possible, not inevitable. A rising heap graph by itself is not proof of a leak.

## 3. Architecture before and after
Before: shopper → gateway → cart API → ever-growing map → heap pressure → possible latency or restart. After: shopper → authorized API → bounded cache → hit or reload from authoritative store → return snapshot. Writes commit to the store first and then invalidate cached copies. Checkout independently validates stock, price and payment state. The simulator shows the same reference chain and recovery path. The [architecture source](/blog/episodes/018/redesign/architecture.mmd) describes the responsibilities.

## 4. Diagnose with evidence
Compare post-GC live-set trends during comparable workload phases; collect allocation rate, GC pause and CPU metrics, RSS, restart reason and endpoint p95/p99. Check for alternative causes such as slow dependencies, direct buffers, native allocations and thread stacks. Run `jcmd <pid> GC.class_histogram` in an approved environment; histogram counts identify candidates, not reference owners. Record JFR using `jcmd <pid> JFR.start name=cart settings=profile duration=60s filename=/secure/cart.jfr`. For suspected retention, capture controlled heap dumps using `jcmd <pid> GC.heap_dump /secure/cart.hprof`; check disk capacity and operational impact first. Inspect dominator tree and paths to GC roots in Eclipse MAT. Compare retained sizes, not merely shallow object size. Dumps can contain sensitive customer data: restrict access, encrypt and delete according to policy. Never publish production dumps.

## 5. Implement the fix
Use Caffeine maximumSize and expireAfterAccess. The [Spring/Caffeine fragment](/blog/episodes/018/examples/SpringCartCache.java.txt) shows a 10,000-entry cap and 20-minute idle expiry as illustrative starting values, not recommended universal defaults. Add the Caffeine dependency using your Spring Boot dependency management. Authorize before fetching cache entries; keys include tenant and cart identity. Cache only small immutable DTOs, never entire session graphs, payment secrets or mutable entities. Size is a count, not a byte limit; consider maximumWeight and a defensible weight estimator when values vary widely. Expiry and eviction maintenance may be asynchronous in Caffeine, so do not treat the configured count as a strict instantaneous physical heap bound. TTL alone allows large bursts, and repeatedly accessed entries can remain live. A size cap complements expiry.

Cache eviction is not cart deletion. On a miss, reload from persistent storage. If storage fails, return a controlled retryable error rather than inventing an empty cart. Updates must invalidate after commit; a concurrent stale load can race invalidation. For strong consistency, use version checks or bypass cache for critical reads; across pods use durable invalidation/versioning and define acceptable staleness. Do not rely on local cache for distributed session truth. Payment retries require durable idempotency separately.

## 6. Runnable lab
Download [RetentionLab.java](/blog/episodes/018/examples/RetentionLab.java), run `javac --release 17 -d out RetentionLab.java`, then `java -cp out RetentionLab`. This demonstration uses a synchronized LRU map and explicit fake time, not Caffeine. The mock authoritative store is deliberately in memory; it is not a production storage implementation or an isolated heap benchmark. It inserts 20,000 unique cart IDs, checks the unbounded map retains 20,000 entries while the teaching cache retains 100, advances time, reloads an evicted cart and validates update invalidation. The integration reruns this Java lab locally; see the verification note below for its scope. For production tests use separate JVMs, realistic bounded payloads, persistent storage and the same load profile before/after.

### Why the examples use different capacities

| Example | Capacity | Purpose |
| --- | --- | --- |
| Visual story and simulator | 8 cached copies | Show thirty reachable copies becoming a bounded population |
| Runnable Java teaching map | 100 cached copies | Check 20,000 distinct keys, expiry and reload without a framework |
| Spring/Caffeine fragment | 10,000 entries, 20-minute idle expiry | Illustrate configuration to size and validate for a real workload |

These are distinct teaching scales, not interchangeable heap or performance measurements. The mock authoritative store in the Java lab also retains records; it deliberately prevents this exercise from being an isolated heap-memory benchmark. The Java checks include exact-TTL reload, repeated writes to one key and missing-cart handling. The Caffeine integration fragment is not compiled or integration-tested here.

## 7. Validate and roll out
Use JMeter in staging to exercise unique cart IDs, repeat visits, writes and cache misses. Ramp traffic, hold steady, stop arrivals and observe recovery; compare post-GC live set, GC overhead, p95/p99, success rate, hit ratio, eviction count, DB load and RSS. Verify logout/revisit, two pods, store failure, tenant isolation and stale-load races. Avoid cart-ID metric labels. Choose heap/container limits with native headroom. Canary rollout; monitor miss storms and revert safely if backend load rises. Larger heaps or a different collector may buy time but do not repair a retention root. Restart is mitigation, not resolution.

## 8. Trade-offs
Local cache avoids network round trips but duplicates entries per pod. A shared Redis cache supports cross-pod access but introduces network and availability dependencies and still needs memory/TTL policies. No cache is preferable for low reuse or strict freshness when store capacity permits. Bounded caches can increase misses; protect storage with bounded concurrency and request coalescing where appropriate. Do not promise latency improvements until measured.

## 9. Exercises
1. Run the lab with 200 unique IDs and capacity 10. Predict retained entries.
2. Add an expiry test at exactly TTL and verify reload from the store.
3. Design a multi-pod stale-load race test and a version-aware invalidation strategy.

Solutions: 1: 200 versus 10. 2: advance fake time to last access + TTL, assert expiry and reload. 3: pause a load of version 1, commit version 2, invalidate, release old load; reject or bypass stale version using authoritative version semantics. Test missed invalidation and recovery.

## 10. Interview Q&A
Why can Java leak memory with GC? Reachable but obsolete objects remain live. Is a thread-safe map a cache? Not necessarily; concurrency safety is separate from lifecycle. Does TTL bound peak memory? No. Does eviction delete a cart? Not if cache and authoritative storage are separated. Is retained size the same as shallow size? No; retained size includes exclusively dominated objects. Can increasing heap fix this leak? It can delay failure but leaves retention unchanged. How do you distinguish heap and native leaks? Compare heap live set with RSS and native-memory evidence.

**Takeaway:** A cache should remember useful data, not every customer forever. Bound retention, preserve durable cart state, and validate the customer outcome.


## Additional pitfalls and primary references

Do not call every rising heap a leak, use `System.gc()` as a production repair, or assume a thread-safe collection manages business expiry. Larger heaps and restarts can temporarily mitigate symptoms without releasing the retaining root.

- [Oracle JDK 21: troubleshooting memory leaks](https://docs.oracle.com/en/java/javase/21/troubleshoot/troubleshooting-memory-leaks.html)
- [Caffeine eviction and expiration policies](https://github.com/ben-manes/caffeine/wiki/Eviction)
