---
title: "CompletableFuture Timeouts: Why Cancelling a Future Does Not Cancel a Payment"
description: "Checkout stops waiting for a payment reply, reports failure, and invites a retry even though the provider may still complete the original request."
slug: "completablefuture-timeouts-payment-reconciliation"
folder: "Payments & inventory correctness"
date: "2026-11-14"
tags: ["Java 21","Spring Boot","Concurrency","Payments"]
cover: "/blog/thumbnails/episode-020.svg"
coverAlt: "A local future times out while remote payment processing can continue and needs reconciliation."
draft: false
sample: false
level: "Architecture in Motion · Episode 020"
lab: "/blog/episodes/020/lab.html"
overview: {"problem":"Checkout stops waiting for a payment reply, reports failure, and invites a retry even though the provider may still complete the original request.","solution":"Separate read-only fan-out from payment effects, persist the attempt, reuse provider idempotency, and reconcile unknown outcomes.","note":"Illustrative system · animated browser lesson"}
updated: "2026-12-18"
video: "/blog/episodes/020/enhanced/lesson.mp4"
videoPoster: "/blog/episodes/020/enhanced/poster.png"
videoCaptions: "/blog/episodes/020/enhanced/captions.vtt"
videoCaption: "Character animation with synthetic Indian male English narration."
videoSummary: "Neha follows the calling thread, executor worker, response future, gateway and database through a two-second Java timeout and a six-second provider result."
videoChapters: [{"time": 0.0, "label": "Neha’s payment is still running"}, {"time": 14.733, "label": "Five independent actors"}, {"time": 32.333, "label": "Two seconds: Java times out"}, {"time": 48.7, "label": "Retry the original operation"}, {"time": 65.7, "label": "Verify before confirming"}]
---

## Start with the customer

Checkout says Payment failed after a timeout. The shopper retries, but the original request may still authorize at the provider. Stopping the wait does not stop the payment.

Think of ordering at a counter where the receipt printer runs out of paper. The cashier has lost the receipt they were waiting for, but the card terminal may already have approved the charge. The checkout API has the same problem when its deadline expires before the provider's response. The customer needs an honest **Payment pending** status and a way to check the original attempt.

**Normal behavior:** Checkout records a logical payment attempt, sends its stable identity to the provider, and confirms only after a known successful result.

**What protects the customer:** Separate read-only fan-out from payment effects, persist the attempt, reuse provider idempotency, and reconcile unknown outcomes.

This is an illustrative engineering incident, not an employer case study or a performance benchmark. The article, comparison lab, and any supplied video explain the same core failure.

## Follow the incident yourself

[Open the interactive lab](#interactive-lab). Set **Gateway duration = 6 seconds** and **Java deadline = 2 seconds**, then predict the outcome before each step. The unsafe and protected paths receive the same situation.

1. **Payment attempt is persisted before the call.** The provider receives a stable idempotency key. A future represents local completion, not the remote transaction. Protected outcome: Stores the logical attempt.
2. **The checkout future reaches its deadline.** The provider response is not known. cancel(true) or orTimeout does not undo a remote authorization. Protected outcome: Persists UNKNOWN; returns pending.
3. **The shopper retries before reconciliation.** The unsafe path can create a second payment operation. The protected path retrieves the original attempt instead. Protected outcome: Reuses operation A.
4. **A verified late success arrives.** Resolve the saved attempt and commit a fulfillment intent with guarded state. Do not infer a second charge merely from repeated messages. Protected outcome: One confirmed attempt and outbox.
5. **The success event is delivered again.** Deduplicate the event and external fulfillment work; an outbox record is not itself a delivered shipment. Protected outcome: No duplicate fulfillment intent.

Choose **Explicit decline** or **Success, response lost** to change the gateway result. Toggle retry, idempotency and reconciliation independently. Previous revisits teaching state; Reset replays it. The original event and duplicate-message comparison remains available from the lab.

## Watch the animated walkthrough

[Watch the walkthrough](#lesson-video), then [open the lab](#interactive-lab) and use the six-second gateway and two-second deadline to replay the same incident. You can also [open the full animated infographic](/blog/episodes/020/redesign/highlights.gif).

**CompletableFuture on Java 21 · Java 8 concurrency and Java 9 timeout APIs**

*Architecture in Motion · Java/JVM phase · Original educational scenario · Not a real customer incident*

## The customer-facing failure
A shopper presses **Place Order**. In this illustrative incident the payment gateway takes six seconds. The checkout API gives up after two seconds and displays “Payment failed—try again.” The shopper retries. Meanwhile the first payment request may still be executing, creating an ambiguous outcome and possible duplicate authorization if idempotency is missing. A timeout is not a rollback.

## The underlying failure
A common implementation uses `CompletableFuture.supplyAsync()` for inventory, pricing and payment, then `allOf(...).join()`. There are three traps: (1) the default common pool is a shared resource; blocking HTTP calls can starve unrelated work, (2) `orTimeout()` completes the *future* exceptionally but does not reliably interrupt or cancel the underlying network call, and (3) sibling work can continue after one branch fails. `CompletableFuture.cancel(true)` likewise does not guarantee interruption of its running computation. A client disconnect does not reverse a payment.

**Before:** Customer → checkout future → payment provider. A local deadline turns an unknown outcome into a failure message, and the retry can open a second attempt.

**After:** Customer → saved payment attempt → payment provider. A deadline returns pending, and the retry reopens the saved attempt. A verified provider result then lets checkout confirm or decline it.

## Java 21 code: safe read-only fan-out
The following JDK-only example runs on Java 21. It illustrates deadline handling, not payment authorization. Java 21's `StructuredTaskScope` is a preview API; this lesson uses standard `CompletableFuture` instead. Spring Boot should manage a dedicated bounded executor, rather than relying on `ForkJoinPool.commonPool()` for blocking I/O.

The downloadable example compiled with `javac --release 21` and printed `Quote[stock=4, shippingCents=799]` locally. That run covers the successful quote path. It does not exercise an HTTP timeout, a payment provider or PostgreSQL.

```java
import java.util.concurrent.*;

public class CheckoutReadFanout {
  record Quote(int stock, int shippingCents) {}
  static Quote quote(Executor executor) throws Exception {
    CompletableFuture<Integer> stock = CompletableFuture.supplyAsync(() -> 4, executor);
    CompletableFuture<Integer> shipping = CompletableFuture.supplyAsync(() -> 799, executor);
    try {
      return stock.thenCombine(shipping, Quote::new).get(500, TimeUnit.MILLISECONDS);
    } catch (TimeoutException ex) {
      stock.cancel(true); shipping.cancel(true); // best effort, NOT guaranteed interruption
      throw ex;
    }
  }
  public static void main(String[] args) throws Exception {
    ExecutorService pool = new ThreadPoolExecutor(4, 4, 30, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(8), Thread.ofPlatform().name("quote-worker-", 0).factory(),
        new ThreadPoolExecutor.AbortPolicy());
    try { System.out.println(quote(pool)); } finally { pool.shutdownNow(); }
  }
}
```

**Spring Boot design sketch:** Configure `ThreadPoolTaskExecutor` with explicit core/max sizes, queue capacity, rejection policy and shutdown behavior. Inject the executor into the quote service. Use a payment client with HTTP deadlines, a durable `checkout_attempt` table, and a provider-specific idempotency key. Map uncertain outcomes to 202, not a misleading failure. Do not send raw card details to application logs or tracing.

## Database schema (PostgreSQL)

This teaching schema and transition statement require PostgreSQL integration validation. Bind parameters in the application transaction.

```sql
CREATE TABLE checkout_attempt (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 tenant_id BIGINT NOT NULL,
 customer_id BIGINT NOT NULL,
 order_id TEXT NOT NULL,
 idempotency_key TEXT NOT NULL,
 request_fingerprint TEXT NOT NULL,
 amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
 currency CHAR(3) NOT NULL,
 provider_reference TEXT,
 state TEXT NOT NULL CHECK (state IN ('PENDING','NOT_SUBMITTED','UNKNOWN','SUCCEEDED','DECLINED')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 version BIGINT NOT NULL DEFAULT 0,
 next_check_at TIMESTAMPTZ,
 reconciliation_attempts INT NOT NULL DEFAULT 0,
 claim_until TIMESTAMPTZ,
 claim_token UUID,
 UNIQUE (tenant_id,customer_id,idempotency_key)
);
CREATE TABLE checkout_outbox (
 event_id UUID PRIMARY KEY,
 attempt_id BIGINT NOT NULL REFERENCES checkout_attempt(id),
 event_type TEXT NOT NULL,
 payload JSONB NOT NULL,
 published_at TIMESTAMPTZ,
 UNIQUE (attempt_id,event_type)
);

-- Bind verified provider evidence, tenant, expected version and attempt ID.
-- Only unresolved states can transition here. A duplicate does not insert an event.
-- DECLINED uses a separate corresponding transition/event type.
WITH changed AS (
 UPDATE checkout_attempt
 SET state = 'SUCCEEDED', version = version + 1, updated_at = now()
 WHERE id = :attempt_id AND tenant_id = :tenant_id
   AND version = :expected_version AND state IN ('PENDING','UNKNOWN')
 RETURNING id
)
INSERT INTO checkout_outbox(event_id,attempt_id,event_type,payload)
SELECT :event_id,id,'PAYMENT_SUCCEEDED',:payload::jsonb FROM changed;

```

## Failure-mode and trade-off review
**Deadline vs cancellation:** A future timeout is an observation; it does not cancel the external side effect. Configure transport timeouts and provider-side idempotency. **Thread pools vs virtual threads:** Virtual threads can improve blocking-I/O concurrency, but do not expand database or provider capacity; bound downstream concurrency. **Fast fail vs reconciliation:** Returning `202` is less immediately satisfying but avoids telling the customer an unknown payment definitely failed. **Retries:** Retry only when safe, with stable keys, exponential backoff and jitter; cap attempts. **Security:** Verify signed webhooks against raw request bytes, use least-privilege credentials, avoid logging PII and card data. **Scaling:** Partition reconciliation jobs and index `state,created_at`; observe age of UNKNOWN attempts, payment reconciliation time, queue saturation and p95/p99 checkout latency.

## Validation plan (not executed against a real provider)
Use a fake payment server to simulate success, 6-second delay, connection reset and duplicate webhook. Assert one payment intent per logical operation; an uncertain timeout yields 202; verified evidence permits SUCCEEDED or DECLINED; unresolved evidence stays UNKNOWN; fulfillment intents are deduplicated; logs exclude sensitive payment fields. Repeat under load and collect actual latency and error rates before claiming performance improvements.

## Three exercises
1. **Beginner:** Explain why `orTimeout` cannot guarantee that a charge was canceled.
2. **Intermediate:** Add a bounded executor and a 500 ms quote deadline; distinguish rejected work from timeout.
3. **Senior:** Implement a durable state machine and reconciliation worker with a provider idempotency key and an outbox. Prove duplicate webhook delivery does not duplicate fulfillment.

### Exercise solutions


1. It completes the future exceptionally; the HTTP request may still be in flight. 2. Use a dedicated bounded executor, catch `RejectedExecutionException` and `TimeoutException` separately, and apply transport deadlines. 3. Use a unique `(customer_id,idempotency_key)`, conditional state transitions, an outbox committed with the state change, and a deduplicating fulfillment consumer.


## Interview questions
**Q: Does `CompletableFuture.cancel(true)` interrupt an active supplier?** CompletableFuture cancellation does not use interruption to control the supplier. The external payment has an independent lifecycle. **Q: Should payment be inside `allOf` with stock and shipping?** Usually no: isolate irreversible payment actions behind durable state and idempotency. **Q: Why return 202?** Because an ambiguous remote timeout cannot be represented truthfully as payment failure. **Q: What changes with Java 21 virtual threads?** Blocking waits become cheaper, but downstream capacity and business semantics remain unchanged.

## Architecture decision
Use concurrency for independent read-only work; use durable orchestration for money-moving side effects. The goal is not the shortest checkout code. It is a checkout that tells the truth when networks fail.

*Illustrations and lab are conceptual; no real performance benchmarks were conducted.*


## CompletableFuture versions and execution

A future holds a result that may arrive later. The calling thread submits work. An executor chooses a worker to run the supplier. The future records a value or exception. The gateway processes payments outside that Java process.

| First available | APIs used in this lesson |
| --- | --- |
| Java 8 | CompletableFuture, supplyAsync, runAsync, thenApply, thenCompose, allOf, exceptionally, cancel |
| Java 9 | orTimeout, completeOnTimeout, delayedExecutor, copy |
| Java 21 | Optional virtual thread per task executor |

Running an example on Java 21 does not change when CompletableFuture was introduced. Compare the [Java 8 API](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/CompletableFuture.html) and [Java 9 API](https://docs.oracle.com/javase/9/docs/api/java/util/concurrent/CompletableFuture.html) for the version boundaries.

### Calling thread → executor → future

![Calling thread submits to an executor, whose worker calls the gateway and supplies a future result.](/blog/episodes/020/execution.svg)

<pre>Calling thread ─ submit supplier ─→ bounded executor
       │                                  │
       │ continue / return pending        └ worker ─ HTTP request ─→ gateway
       └ observe future ← completion ← supplier returns ← response ───┘</pre>

Submission can throw RejectedExecutionException before it returns a future. A non-async continuation can run on the completing thread, or the attaching caller if completion has already happened. Use an explicitly configured executor for blocking completion work.

~~~java
CompletableFuture<String> reference =
    CompletableFuture.supplyAsync(() -> lookupReference(), paymentExecutor);
CompletableFuture<Integer> length = reference.thenApply(String::length);
CompletableFuture<Details> details = reference.thenCompose(
    id -> CompletableFuture.supplyAsync(() -> lookupDetails(id), lookupExecutor));
~~~

These fragments require application-specific lookup functions. thenApply transforms a value. thenCompose flattens another asynchronous result. runAsync has no result value. allOf completes after all inputs finish; it neither collects their values nor cancels remaining work when one fails.

Async operations without an executor normally use ForkJoinPool.commonPool(). If its parallelism is less than two, CompletableFuture uses a new thread per async task. Blocking payment calls can occupy workers shared with unrelated work. See the [CompletableFuture API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html).

| API | Caller behavior | Original future |
| --- | --- | --- |
| get() | Waits, supports interruption | Reads result; wraps failure in ExecutionException |
| get(2, SECONDS) | Waits up to two seconds | A caller timeout leaves the future unchanged |
| join() | Waits, throws unchecked CompletionException | Reads result; no timeout parameter |
| orTimeout(2, SECONDS) | Returns the same future | Completes exceptionally if deadline wins |
| completeOnTimeout(value, 2, SECONDS) | Returns the same future | Completes normally with the fallback if deadline wins |
| cancel(true) | Does not wait for supplier | CancellationException; flag does not control supplier interruption |

Success continuations skip their transformation when their input fails. exceptionally can recover with a fallback value. A fallback that says payment succeeded would hide uncertainty. whenComplete observes a result; a throwing observer can affect its dependent stage. Unwrap CompletionException or ExecutionException to classify the underlying cause.

### Four independent states at the deadline

![A Java timeout can produce a misleading failure response and a second payment operation.](/blog/episodes/020/traditional.svg)

<pre>Illustrative time             t=0                t=2                  t=6
Calling thread                submits            pending response      status lookup
Executor worker               calls HTTP          may still be blocked supplier can return
CompletableFuture             incomplete          TimeoutException     stays exceptional
HTTP exchange                 request sent        independent          response or lost reply
Gateway transaction           processing          processing           success or decline
Application database          PENDING             UNKNOWN              verified transition</pre>

The worker, HTTP connection, future and external transaction have independent lifecycles. Closing a socket cannot establish that the provider reversed a transaction.

~~~java
CompletableFuture<GatewayResult> task =
    CompletableFuture.supplyAsync(() -> gateway.authorize(attempt), paymentExecutor);
task.orTimeout(2, TimeUnit.SECONDS); // mutates this future
~~~

Calling cancel(true) completes this future as cancelled. CompletableFuture does not use interruption to stop its supplier. Calling cancel after a timeout has already completed the future can return false. Even successful cancellation of an underlying HTTP call cannot prove an external payment was reversed.

[FutureSemantics.java](/blog/episodes/020/examples/FutureSemantics.java) is executable with Java 21. It uses latches to check cancel(true), orTimeout, get(timeout), and bounded executor rejection. The local supplier continues after the future stops waiting, then finishes when the latch is released. It contacts no payment gateway.

## Progressive implementation

### 1. Commit a durable payment attempt

![The application saves attempt A before calling the provider, returns pending, then records verified evidence.](/blog/episodes/020/recovery.svg)

Before submitting payment work, commit the authenticated tenant and customer, order ID, attempt ID, stable idempotency key, amount in minor units, currency, immutable request fingerprint, status, timestamps and provider reference when available. Never store card data in this record.

A unique tenant and logical-operation identity makes concurrent retries retrieve one attempt. Reusing a key with a changed amount or currency is a conflict. Generate the key when creating the operation, then retrieve it on eligible retries. Generating a new key for each HTTP retry defeats this protection.

The claim transaction commits before provider I/O. Other callers read the saved attempt rather than all submitting external calls. The existing PostgreSQL teaching schema below needs an actual database integration test.

### 2. Bound executor admission

~~~java
ThreadPoolExecutor paymentExecutor = new ThreadPoolExecutor(
    configuredCore, configuredMaximum, 30, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(configuredQueueCapacity),
    Thread.ofPlatform().name("payment-worker-", 0).factory(),
    new ThreadPoolExecutor.AbortPolicy());
~~~

Validate positive sizes and maximum >= core. The pool starts core workers, queues work up to capacity, then can grow toward maximum when the queue is full. It rejects beyond these bounds. Executors.newFixedThreadPool uses an unbounded queue; sustained traffic can accumulate waiting tasks and memory use. Choose sizes from measured workloads and downstream capacity. See the [ThreadPoolExecutor API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html).

Catch RejectedExecutionException around submission. Only rejection before the supplier runs supports a NOT_SUBMITTED result. A network timeout after execution starts remains uncertain. Shutdown stops admission, drains within a budget and leaves unresolved durable attempts for recovery. shutdownNow offers best-effort interruption; it cannot reverse payment.

### 3. Separate response timeout from supplier observation

~~~java
// Design sketch: store and gateway are application-specific interfaces.
CompletableFuture<GatewayResult> supplier;
try {
    supplier = CompletableFuture.supplyAsync(
        () -> gateway.authorize(attempt), paymentExecutor);
} catch (RejectedExecutionException rejected) {
    store.markNotSubmittedIfClaimOwned(attempt.id(), claimToken);
    throw rejected; // busy response; supplier never ran
}
supplier.whenCompleteAsync((result, failure) -> {
    persistVerifiedResultOrUnknown(attempt.id(), result, failure);
}, observerExecutor);

CompletableFuture<GatewayResult> response =
    supplier.copy().orTimeout(2, TimeUnit.SECONDS);

response.whenCompleteAsync((result, failure) -> {
    Throwable cause = failure;
    while ((cause instanceof CompletionException ||
            cause instanceof ExecutionException) && cause.getCause() != null) {
        cause = cause.getCause();
    }
    if (cause instanceof TimeoutException || cause instanceof CancellationException) {
        store.markUnknownUnlessTerminal(attempt.id());
        reconciliation.signal(attempt.id()); // durable sweep is the fallback
    }
}, observerExecutor);
~~~

Timing out the response copy preserves the supplier observer's ability to see a later verified result. The timeout still changes the copy itself. Map TimeoutException on the response to pending, usually HTTP 202 with a status resource. Persist UNKNOWN conditionally so it cannot overwrite a terminal result. Keep database work off the timeout scheduler.

Use a separate bounded executor for blocking observer work and monitor rejected observations. An observer can fail or the process can restart. Sweep stale PENDING and UNKNOWN records durably; an in-memory callback alone cannot guarantee recovery.

Configure HTTP connection and request deadlines independently. A three-second HTTP deadline and a six-second gateway outcome still require lookup or a verified callback. completeOnTimeout can provide a PENDING response fallback, but the durable UNKNOWN transition and reconciliation must still happen. Never fabricate success as a fallback.

### 4. Respect the provider's idempotency contract

[Stripe's idempotency documentation](https://docs.stripe.com/api/idempotent_requests) is one concrete example of stored results, parameter matching and key expiry. These guarantees differ across providers, endpoints and API versions. A provider might not support idempotency at all.

Local uniqueness and provider idempotency protect different races. Persist the provider identity across restart. If its retention period has expired, resolve the original transaction before deciding whether a fresh operation is safe.

### 5. Reconcile using verified evidence

![A local deadline moves the attempt to UNKNOWN. Verified evidence permits success or decline.](/blog/episodes/020/states.svg)

[PaymentReconciliation.java](/blog/episodes/020/examples/PaymentReconciliation.java) implements the retry and transition policy behind repository and gateway interfaces. Its executable fixtures use test doubles. The production repository must enforce claim ownership, version checks and state plus outbox atomicity in a real database.


Claim a batch of unresolved attempts using a lease or optimistic version, then perform provider I/O outside the claiming transaction. Prefer a saved provider reference and a supported lookup. Some providers cannot search by idempotency key. Use their transaction reference, verified webhook, reports or manual investigation. A missing search result does not automatically establish failure.

~~~text
claim attempt with expected version and expiring lease
query provider outside the database transaction
verified success/decline:
    conditionally transition unresolved state at expected version
    create terminal event intent only if a transition occurred
provider pending or unavailable:
    release claim and schedule capped exponential backoff with jitter
reconciliation budget exhausted:
    retain UNKNOWN and escalate for investigation
~~~

Authenticate webhooks using the provider's signature, merchant context and replay checks. Deduplicate event IDs and correlate the attempt. A late webhook after reconciliation cannot regress terminal state. Conflicting verified results require investigation.

For a concrete provider adapter, Stripe documents [retrieving a PaymentIntent by its saved ID](https://docs.stripe.com/api/payment_intents/retrieve) and [receiving and validating webhook events](https://docs.stripe.com/webhooks). Map its statuses to your domain deliberately; an actionable or processing state is not a confirmed success.

<pre>PENDING ─ verified success ─→ SUCCEEDED
   ├ verified decline ─────→ DECLINED
   └ local deadline ─→ UNKNOWN ─ verified evidence ─→ terminal state
                           └ unresolved ─→ bounded retry / investigation</pre>

### 6. Commit payment state and outbox together

![A guarded state change and outbox intent commit together, followed by a retrying publisher and deduplicating consumer.](/blog/episodes/020/outbox.svg)

<pre>Verified provider evidence → database transaction
                              ├ guarded attempt update
                              └ unique outbox intent
                            → relay with retry → Kafka → consumer inbox</pre>

Create the outbox intent only when the guarded transition actually changes a row. Use a unique attempt-and-transition identity. If a relay crashes after sending, delivery can repeat; consumers must deduplicate. A publishing failure leaves an intent to retry. The external payment API and local database remain separate transactions.

## Optional Java 21 virtual threads

~~~java
try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
    // Run blocking I/O tasks with explicitly bounded provider concurrency.
}
~~~

Virtual threads can let more I/O-heavy work stay in progress with fewer occupied OS threads. They do not resolve UNKNOWN status, cancel external transactions, deduplicate charges or expand provider capacity. Bound active provider calls and waiting work. See [OpenJDK JEP 444](https://openjdk.org/jeps/444).

## Failure cases and evidence

| Scenario | Expected outcome | Evidence scope |
| --- | --- | --- |
| Success before deadline | Verified SUCCEEDED | Browser model |
| Decline before/after deadline | Verified DECLINED | Browser model |
| Timeout then success | UNKNOWN → verified SUCCEEDED | Browser model |
| Lost response | UNKNOWN until provider lookup verifies result | Browser model |
| Unresolved provider | Retain UNKNOWN; bounded retry and investigation | Browser model |
| Same-key retry | Reuse provider operation | Browser model |
| Retry without idempotency | Duplicate charge possible | Browser model |
| cancel(true), orTimeout | Supplier can continue | Local Java fixture |
| get(timeout) | Original future remains incomplete | Local Java fixture |
| Executor saturation | Rejection before supplier execution | Local Java fixture |
| Concurrent duplicate HTTP requests | One durable claim | Database integration test required |
| Restart during processing | Sweep saved PENDING/UNKNOWN attempts | Integration test required |
| Reconciliation outage | Retry within budget, then investigate | Integration test required |
| Duplicate/late webhook | Preserve terminal state, deduplicate | Integration test required |
| Outbox publish failure | Retry intent; deduplicate downstream | Integration test required |

These models and local tasks provide no real payment-provider benchmark or infrastructure result. Validate a full implementation with the actual database, HTTP client and a synthetic gateway before relying on its failure recovery.


## Teaching source files

- [CheckoutReadFanout.java](/blog/episodes/020/examples/CheckoutReadFanout.java)
- [schema_postgresql.sql](/blog/episodes/020/examples/schema_postgresql.sql)

These teaching files cover separate parts of checkout. The Java quote example ran locally. The PostgreSQL schema still needs a database integration run.

## Primary references used for this lesson

- [Reference 1](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
- [Reference 2](https://docs.stripe.com/api/idempotent_requests)
