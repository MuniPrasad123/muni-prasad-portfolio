# LinkedIn
🚨 Java Memory Leaks: Why does checkout get slower every hour?
Asha adds two products to her cart. Hours later the same action times out. An unbounded map keeps abandoned cart snapshots reachable, so garbage collection cannot remove them. ConcurrentHashMap is thread-safe, not memory-bounded. Diagnose with post-GC trends, JFR and heap reference paths; use bounded expiry, immutable snapshots and durable cart recovery. Evicting a cache entry must never delete a real cart. Try the interactive incident lab: https://www.muniprasad.in/blog/java-memory-leak-bounded-cart-cache
#Java #SpringBoot #JVM #Caching #SystemDesign

# DEV
Follow an abandoned shopping cart through the JVM, reproduce retention with runnable Java, and design a bounded cache with safe reload and invalidation.

# Carousel (6 slides)
1. Morning fast, evening slow: customer spinner.
2. Heap shelf: useful copies versus abandoned snapshots.
3. Reference chain: singleton → map → snapshot.
4. Diagnose: post-GC live set, JFR, heap roots.
5. Fix: max size + idle expiry + persistent store.
6. Validate: same workload, actual metrics, no invented numbers.
