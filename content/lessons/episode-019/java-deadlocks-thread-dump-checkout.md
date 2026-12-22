---
title: "Java Deadlocks Explained: Two Checkout Workers, Two Locks, Zero Progress"
description: "The checkout spinner never finishes while CPU stays low; two workers may hold locks that each other needs."
slug: "java-deadlocks-thread-dump-checkout"
folder: "Java & JVM reliability"
date: "2026-11-14"
tags: ["Java 21","Spring Boot","JVM","Concurrency"]
cover: "/blog/thumbnails/episode-019.svg"
coverAlt: "Two Java threads wait for locks held by each other, forming a deadlock cycle."
draft: false
sample: false
level: "Architecture in Motion · Episode 019"
lab: "/blog/episodes/019/lab.html"
overview: {"problem": "Asha submits her order and cannot confirm payment. Two Java workers may each be holding a lock the other needs.", "solution": "Identify the ownership cycle, use a consistent lock order, and reconcile uncertain payments using the original operation identity.", "note": "Fictional customer story. The Java examples run locally. The browser simulator models lock ownership."}
updated: "2026-12-18"
video: "/blog/episodes/019/redesign/lesson.mp4"
videoPoster: "/blog/episodes/019/redesign/poster.png"
videoCaptions: "/blog/episodes/019/redesign/captions.vtt"
videoCaption: "67.8-second character animation with synthetic Indian male English narration"
videoSummary: "Follow Asha’s pending checkout, the two workers holding opposite keys, and the lock order that lets both finish."
videoChapters: [{"time": 0.0, "label": "Waiting for confirmation"}, {"time": 12.566666666666666, "label": "Two workers, two keys"}, {"time": 25.6, "label": "Find the circular wait"}, {"time": 37.96666666666667, "label": "Acquire locks in one order"}, {"time": 51.5, "label": "Verify the payment outcome"}]
---

## 1. The customer problem
Asha clicks **Place Order** and expects a confirmation. The spinner keeps turning, and she cannot tell whether she has been charged. In the example below, her checkout request and a payment-status callback stop making progress while trying to update shared records. A support agent sees a timeout, but CPU usage may look normal. The customers do not know whether payment succeeded. A timeout is not proof of a failed payment: preserve the original operation identity and verify the provider outcome before retrying.

## 2. What is a thread? What is a lock?
A thread is a worker executing Java code. A lock is like a key to a room: only one worker can own that key at a time. Java's synchronized keyword acquires an object's monitor before entering the protected block and releases it when leaving. It protects shared mutable state within one JVM, not across servers. Ordinary contention is like a queue: the current holder eventually leaves. A deadlock is different: each worker holds a key the other needs, so neither can leave.

## 3. Reproduce the incident
Imagine two code paths in the same checkout JVM. The checkout request acquires the inventory monitor, then needs the payment monitor. A payment-status callback acquires the payment monitor, then needs inventory. Both locks are Java monitors protecting in-memory state inside one JVM. The names describe the records they guard.

| Step | Checkout A | Callback B | Result |
|---|---|---|---|
| 1 | Holds inventory | Not started | A can progress |
| 2 | Holds inventory | Holds payment | Both hold one lock |
| 3 | Waits for payment | Holds payment | A blocked |
| 4 | Waits for payment | Waits for inventory | Circular wait |

```java
synchronized (inventoryLock) {
    synchronized (paymentLock) { /* local state */ }
}
// Another path reverses the order:
synchronized (paymentLock) {
    synchronized (inventoryLock) { /* local state */ }
}
```
Both locks are mutually exclusive; each thread holds one while waiting for another; monitors cannot be forcibly taken from a live owner; a circular wait exists. These four conditions explain why neither thread progresses. More workers or virtual threads cannot break the cycle. Unrelated requests may still work; the entire service need not freeze.

## 4. Diagnose rather than guess
Download [DeadlockDemo.java](/blog/episodes/019/redesign/DeadlockDemo.java) and [OrderedDemo.java](/blog/episodes/019/redesign/OrderedDemo.java). Run `javac DeadlockDemo.java OrderedDemo.java` then `java DeadlockDemo`. It intentionally creates a reproducible cycle using two daemon platform threads and a latch. The detector uses ThreadMXBean.findDeadlockedThreads, which detects platform-thread monitor and ownable synchronizer deadlocks, not every distributed wait or virtual-thread deadlock. The process exits after detection because the workers are daemon threads. Never run this deliberate failure inside a live service.

The [local detector output](/blog/episodes/019/redesign/deadlock-test.txt) contains actual thread names and lock owner IDs. The checkout worker waits for a monitor owned by the payment worker, which waits for the monitor owned by checkout. This is evidence of a cycle, not just a slow response.

For a real JVM incident, identify the process using `jcmd -l`, then collect three distinct dumps 5–10 seconds apart with `jcmd <pid> Thread.print -l` (use authorized access and unique filenames). For Java 21 virtual-thread visibility also consider `jcmd <pid> Thread.dump_to_file -format=json /secure/path/threads.json`; this format has different lock information. Use JFR monitor-blocked events, request traces, CPU, downstream response times and Hikari pending-connection metrics. A BLOCKED state means monitor entry wait; WAITING or TIMED_WAITING can be normal parking, queueing or coordination. A thread dump is a snapshot, not a latency benchmark. Protect dumps, avoid public diagnostic endpoints, and restrict retention.

## 5. Fix the local code

| Opposite lock order | Consistent lock order |
| --- | --- |
| Checkout A owns inventory → waits for payment owned by B | A takes inventory → takes payment → finishes and releases both |
| Callback B owns payment → waits for inventory owned by A | B waits for inventory while holding neither lock → takes inventory, then payment |
| The wait graph forms a cycle | The first worker can finish, so the second has a path forward |

[Open the full infographic with sequential highlights](/blog/episodes/019/redesign/highlights.gif).

```java
synchronized (inventoryLock) {
    synchronized (paymentLock) { /* short local update only */ }
}
```
Both paths must use the same global lock order, inventory then payment. B waits for inventory without holding payment; A finishes, releases both monitors, then B proceeds. `OrderedDemo.java` exercises both paths and asserts completion. [Local ordered-run output](/blog/episodes/019/redesign/ordered-test.txt). This finite test is not proof of absence of every deadlock in a larger service. Prefer eliminating nested monitors where practical. ReentrantLock.tryLock with bounded waits and finally-based release can be useful, but retries need jitter and a deadline; never unlock an unacquired lock. A synchronized monitor cannot be timed out by interrupting a blocked thread.

## 6. Production checkout architecture
Customer → gateway → checkout service → short inventory transaction → durable reservation → payment call outside all local locks and database transactions → reconciliation → version-checked order update + transactional outbox → fulfillment. See the [architecture diagram source](/blog/episodes/019/redesign/architecture.mmd). The [Spring JDBC example](/blog/episodes/019/redesign/ReservationService.java) and [PostgreSQL schema](/blog/episodes/019/redesign/schema.sql) illustrate the reservation transaction. They require framework and database integration and were not executed as part of the standalone Java lab.

Use the authoritative database for shared inventory. Example PostgreSQL conditional update (bind named parameters via Spring JDBC):
```sql
UPDATE inventory SET available = available - :qty
WHERE tenant_id = :tenant AND sku = :sku AND available >= :qty;
```
Validate qty > 0 and require one affected row. Record a unique tenant-scoped reservation/request identity and reservation outcome in the same transaction; on duplicate keys, roll back and retrieve the recorded outcome. Never repeat deductions blindly. Reserve before payment, expire/release safely with guarded state transitions, and reconcile uncertain external payments before release or fulfillment. SQL row locks can also deadlock; consistent SKU order, short transactions and bounded whole-transaction retries are essential. A JVM monitor cannot coordinate other replicas.

A Spring Boot service should call a separate transactional reservation bean (proxy boundary), return after its transaction commits, then call the payment client with a stable provider-supported idempotency key and real network deadlines. A separate transactional bean finalizes verified payment and outbox. Do not annotate the entire remote-call orchestration with @Transactional. On unknown payment status persist UNKNOWN and reconcile. Limit concurrent outbound calls and queue length. Authenticate customer and tenant, bind parameters, never log credentials or card data.

## 7. Validate and monitor
Track checkout p95/p99, monitor-blocked duration, deadlock detector alerts, pool pending connections, payment timeouts, reconciliation age and inventory invariants. Test with slow provider stubs, retries, duplicate keys, process crashes and competing customers. Compare representative load tests before/after; report actual measurements only. Restarting an affected instance may restore availability after evidence collection, but cannot fix the defect or establish payment outcome. Drain safely and reconcile in-flight operations.

## 8. Practice and interviews
1. Identify who owns inventory and payment in the failing trace. (Answer: A and B respectively.)
2. Explain why a thread waiting on a monitor is not necessarily deadlocked. (Answer: a cycle is required; the owner can otherwise release.)
3. Design a multi-instance fix. (Answer: short authoritative DB transactions, request uniqueness, payment idempotency, reconciliation and outbox; no local locks around remote I/O.)

Q: Does low CPU prove deadlock? No; slow network calls or pool exhaustion may look similar.
Q: Can virtual threads fix a cycle? No; cheaper waiting is not progress.
Q: Is JVM deadlock the same as SQL deadlock? No; they occur in different lock managers. A DB engine may abort a victim; JVM monitors do not automatically recover.
Q: Does a timeout prove payment failed? No; reconcile using the original operation identity.

## Takeaway
A lock protects shared state. Consistent lock ordering prevents this circular wait. Durable state transitions protect checkout correctness across servers.


## References

- [Java 21 ThreadMXBean](https://docs.oracle.com/en/java/javase/21/docs/api/java.management/java/lang/management/ThreadMXBean.html)
- [Java 21 jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
