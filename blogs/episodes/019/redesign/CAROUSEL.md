1. Checkout spinner: Asha and Ravi wait; CPU may stay low.
2. Two keys: inventory and payment monitors; explain thread and lock.
3. Circular wait: A owns inventory, B owns payment, both wait.
4. Evidence: real ThreadMXBean detector output; compare normal contention.
5. Fix: both workers acquire inventory then payment; two complete.
6. Production: short DB reservation, payment outside locks, reconciliation, outbox.
7. Takeaway: protect state without preventing progress. Link to article and lab.
