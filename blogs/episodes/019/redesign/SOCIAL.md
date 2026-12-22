Java Deadlocks Explained: Two Checkout Threads, Two Locks, Zero Progress

Asha clicks Place Order. Checkout spins, yet CPU looks normal. One Java worker holds the inventory lock and waits for payment. Another holds payment and waits for inventory. Neither can continue. This is a deadlock, not ordinary contention.

Diagnose with thread dumps and lock ownership, then remove nested locks or enforce a consistent lock order. Keep remote payment calls outside locks and database transactions. A timeout does not prove a payment failed: reconcile the original operation.

Architecture in Motion — Episode 019: runnable Java lab, interactive lock simulator and animated explanation.
https://www.muniprasad.in/blog/java-deadlocks-thread-dump-checkout
#Java #SpringBoot #Concurrency #Deadlock #SystemDesign #BackendEngineering

DEV teaser: Reproduce a two-monitor JVM deadlock, read the actual detector output, then compare a consistent lock order and design a safer distributed checkout.
