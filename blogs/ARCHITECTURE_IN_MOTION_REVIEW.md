# Architecture in Motion review

Local review, 18 December 2026. The inventory covers the 21 numbered episodes and the separate Navicat research article in the repository. Episode 009 was the reference for presentation and lab integration.

Episode 019 was rebuilt around Asha's uncertain checkout result, a two-key analogy, the circular wait from an actual Java thread dump, consistent lock ordering, and payment reconciliation. The new lab models monitor ownership and completion counts. The prior comparison lab remains available from it. Java 21 compiled and ran both standalone demonstrations. The unsafe run detected both workers blocked; the ordered run completed both workers. Spring and PostgreSQL integration were not executed.

The Episode 019 MP4 is 67.8 seconds at 1080 × 1920 with H.264 video, decoded AAC audio and 23 captions derived from speech word timings. It uses a synthetic Indian English male voice and includes burned-in captions, WebVTT, and a full-canvas GIF with sequential highlights. The frames show character motion, a customer checkout screen, moving requests, lock ownership, counters, and the resolution. Synthesized speech and its decoded signal were checked programmatically. Human listening and review of pronunciation remain open. The render uses an upscaled 540 × 960 source. It does not yet include animated code highlights or camera motion.

The newer Episode 015–018 implementations remain the source of truth. The supplied drafts are supporting material. Existing live-state reasoning in 015, the carrier and provider comparison in 016, the slow Search story in 017, and the cart quantity-change story in 018 take precedence over older archive versions. Episode 018 uses the owner-selected title. Episode 020 and 021 add an analogy or clearer architecture contrast and record the actual local Java run.

## Per-article inventory

Audio stream availability is based on file probes. For existing media, that alone does not establish speech, caption synchronization or the new animation standard. A listed simulator indicates a configured lab or native simulation. Older exercises, implementation examples, teasers and independent lab controls still need editorial or interaction review unless explicitly checked below.

| Episode and article | MP4 | Audio | Captions | Simulator | Code | Follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| 001 [rate-limiting-shopping-apis](/blog/rate-limiting-shopping-apis) | 720 × 1280, 14s | Silent | — | Configured | java | Explain burst vs. sustained limits with a shopper analogy; replace 14-second silent clip. |
| 002 [transactional-outbox-kafka-spring-boot](/blog/transactional-outbox-kafka-spring-boot) | 540 × 960, 74s | Stream | WebVTT | Configured | java, sql, json | Add a shopper-friendly event and relay analogy; replace legacy animation. |
| 003 [spring-boot-payment-idempotency-timeouts](/blog/spring-boot-payment-idempotency-timeouts) | 540 × 960, 65s | Stream | WebVTT | Configured | java, sql | Add a pending-payment recovery analogy; replace legacy animation. |
| 004 [pessimistic-vs-optimistic-locking-inventory](/blog/pessimistic-vs-optimistic-locking-inventory) | 540 × 960, 84s | Stream | WebVTT | Configured | java, sql | Explain the difference between waiting and a version conflict; replace legacy animation. |
| 005 [circuit-breaker-bulkhead-shipping-checkout](/blog/circuit-breaker-bulkhead-shipping-checkout) | 540 × 960, 88s | Stream | WebVTT | Configured | java, yaml | Use a shipping quote customer story throughout; replace legacy animation. |
| 006 [redis-cache-stampede-spring-boot](/blog/redis-cache-stampede-spring-boot) | 720 × 1280, 85s | Stream | WebVTT | Configured | java, sql, yaml | Show cache expiry and database contention on a common visual timeline; replace legacy animation. |
| 007 [kafka-retry-topics-dlq-poison-messages](/blog/kafka-retry-topics-dlq-poison-messages) | 720 × 1280, 81s | Stream | — | Configured | java, sql | Add separate caption track; demonstrate the customer impact of a quarantined event. |
| 008 [saga-pattern-checkout-compensation](/blog/saga-pattern-checkout-compensation) | 720 × 1280, 85s | Stream | WebVTT | Configured | sql, java | Show the customer's refund and order status separately; replace legacy animation. |
| 009 [postgresql-indexing-order-history](/blog/postgresql-indexing-order-history) | 720 × 1280, 89s | Stream | — | Configured | sql, java | Use as presentation reference; add a separate caption track and replace legacy animation. |
| 010 [jwt-object-authorization-spring-boot](/blog/jwt-object-authorization-spring-boot) | 720 × 1280, 80s | Stream | WebVTT | Configured | sql, java | Keep ownership checks and authorization boundaries central to the story; replace legacy animation. |
| 011 [kafka-ordering-version-gates](/blog/kafka-ordering-version-gates) | 540 × 960, 62s | Stream | — | Configured | java, sql | Add separate caption track; make stale events visible in the customer order view. |
| 012 [redis-distributed-locks-inventory](/blog/redis-distributed-locks-inventory) | 480 × 854, 70s | Stream | WebVTT | Configured | sql | Use a timed reservation analogy and show fencing at the resource; replace legacy animation. |
| 013 [api-gateway-readiness-graceful-shutdown](/blog/api-gateway-readiness-graceful-shutdown) | 1280 × 720, 79s | Stream | WebVTT | Configured | java, sql | Replace landscape render with vertical character animation. |
| 014 [cqrs-eventual-consistency-order-status](/blog/cqrs-eventual-consistency-order-status) | 1080 × 1920, 68.0s | Decoded narration | WebVTT and burned-in | Configured | java, sql | Local character animation and matching lab verified; listening review remains. |
| 015 [payment-webhook-idempotency-inbox-outbox](/blog/payment-webhook-idempotency-inbox-outbox) | 1080 × 1920, 105s | Stream | WebVTT | Configured | java, sql | 105-second media exceeds the limit; plan a shorter character-driven replacement. |
| 016 [java21-virtual-threads-checkout-bulkheads](/blog/java21-virtual-threads-checkout-bulkheads) | 1080 × 1920, 88s | Stream | WebVTT | Configured | java, yaml | Keep carrier benefit and provider-capacity controls aligned; retrospective animation review. |
| 017 [java21-gc-checkout-latency-diagnosis](/blog/java21-gc-checkout-latency-diagnosis) | 1080 × 1920, 89s | Stream | WebVTT | Configured | bash, java | Keep Search scenario aligned across article, video and simulator; retrospective animation review. |
| 018 [java-memory-leak-bounded-cart-cache](/blog/java-memory-leak-bounded-cart-cache) | 1080 × 1920, 83s | Stream | WebVTT | Configured | java, bash | Owner-selected title applied; retrospective animation review. |
| 019 [java-deadlocks-thread-dump-checkout](/blog/java-deadlocks-thread-dump-checkout) | 1080 × 1920, 68s | Stream | WebVTT | Configured | java, sql | Character-driven draft and controls available; listening review and production polish remain. |
| 020 [completablefuture-timeouts-payment-reconciliation](/blog/completablefuture-timeouts-payment-reconciliation) | 1080 × 1920, 71.9s | Decoded narration | WebVTT and burned-in | Configured | java, sql | Local character animation and matching lab verified; listening review remains. |
| 021 [java21-sealed-events-safe-order-transitions](/blog/java21-sealed-events-safe-order-transitions) | 1080 × 1920, 71.7s | Decoded narration | WebVTT and burned-in | Configured | Linked Java and SQL | Local character animation and matching lab verified; listening review remains. |
| Research [navicat-postgresql-performance-one-million-orders](/blog/navicat-postgresql-performance-one-million-orders) | 1920 × 1080, 257s | Stream | WebVTT | — | sql | Separate research case study, with SQL examples and a longer landscape review. No numbered-episode incident simulator. |

## Local validation

- Production build and TypeScript passed. The build used a local cache of the original Plus Jakarta Sans font files after the network font loader failed. Lint passed with two existing image warnings.
- Chromium checked all 22 article headings and page widths at 1440 px and 390 px. All 44 views passed those checks. This pass does not certify all individual lab and media interactions on older posts.
- The Episode 019 lab showed 0/2 completed workers for opposite ordering and 2/2 for consistent ordering. Previous, Next, Play, Pause and Reset worked, with six event-log entries on the completed ordered path.
- Chromium played the Episode 019 MP4, sought to 20 seconds, and loaded all 23 caption cues. The browser smoke test used muted playback. FFmpeg separately decoded non-silent narration in all five scenes.
- Automated Node tests returned 40 passes and one failure. The existing RSS test assumes there is at least one draft in the repository. No draft is present.
- The local production-mode feedback API returned HTTP 503. The preview validates article, media and lab delivery. Production comments and likes were not exercised.
- The local previews and repository changes are ready for review. Deployment approval is pending.

## Follow-up review

Episodes 014, 020 and 021 now have narrated local previews with device playback, caption-track and matching simulator checks at 1440 px and 390 px. The draft RSS test now uses a temporary draft fixture. The Node suite passed 41 of 41 tests.
