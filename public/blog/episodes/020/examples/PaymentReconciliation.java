import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Executable reconciliation policy with test doubles.
 * Production Store implementations must atomically verify the claim/version,
 * update state and create a unique outbox intent in one database transaction.
 */
public class PaymentReconciliation {
    enum Outcome { SUCCEEDED, DECLINED, PENDING, UNSUPPORTED }
    record Attempt(long id, long version, String providerReference, String idempotencyKey,
                   Instant createdAt, int checks) {}
    record Claim(Attempt attempt, String token) {}
    interface Store {
        Optional<Claim> claim(long id, Instant now, Duration lease);
        boolean commitVerified(Claim claim, Outcome terminal);
        void deferIfOwned(Claim claim, Instant nextCheck, String reason);
        void investigateIfOwned(Claim claim, String reason);
    }
    interface Gateway {
        Outcome lookup(String reference, String idempotencyKey) throws Exception;
    }
    static class Reconciler {
        private final Store store;
        private final Gateway gateway;
        Reconciler(Store store, Gateway gateway) {
            this.store = store;
            this.gateway = gateway;
        }
        void run(long id, Instant now) {
            Optional<Claim> acquired = store.claim(id, now, Duration.ofSeconds(30));
            if (acquired.isEmpty()) return;
            Claim claim = acquired.get();
            Attempt attempt = claim.attempt();
            if (attempt.checks() >= 8 || now.isAfter(attempt.createdAt().plus(Duration.ofHours(2)))) {
                store.investigateIfOwned(claim, "Reconciliation budget exhausted; retain UNKNOWN");
                return;
            }
            Outcome result;
            try {
                // Adapter must honor provider capabilities and configure real transport deadlines.
                result = gateway.lookup(attempt.providerReference(), attempt.idempotencyKey());
            } catch (Exception unavailable) {
                defer(claim, now, "Provider unavailable");
                return;
            }
            switch (result) {
                case SUCCEEDED, DECLINED -> store.commitVerified(claim, result);
                case PENDING -> defer(claim, now, "Provider still pending");
                case UNSUPPORTED -> store.investigateIfOwned(
                    claim, "No supported lookup; use verified callbacks or manual investigation");
            }
        }
        private void defer(Claim claim, Instant now, String reason) {
            int exponent = Math.min(claim.attempt().checks(), 6);
            long cap = Math.min(300, 5L << exponent);
            long delay = java.util.concurrent.ThreadLocalRandom.current().nextLong(
                Math.max(1, cap / 2), cap + 1);
            store.deferIfOwned(claim, now.plusSeconds(delay), reason);
        }
    }
    static class FakeStore implements Store {
        final Attempt attempt;
        final AtomicReference<String> owner = new AtomicReference<>();
        String state = "UNKNOWN";
        int outbox;
        Instant next;
        FakeStore(Attempt attempt) { this.attempt = attempt; }
        public Optional<Claim> claim(long id, Instant now, Duration lease) {
            if (id != attempt.id() || !state.equals("UNKNOWN") || !owner.compareAndSet(null, "test-claim")) {
                return Optional.empty();
            }
            return Optional.of(new Claim(attempt, "test-claim"));
        }
        public synchronized boolean commitVerified(Claim claim, Outcome terminal) {
            if (!state.equals("UNKNOWN") || !owner.compareAndSet(claim.token(), null)) return false;
            state = terminal.name();
            outbox++;
            return true;
        }
        public void deferIfOwned(Claim claim, Instant nextCheck, String reason) {
            if (owner.compareAndSet(claim.token(), null)) next = nextCheck;
        }
        public void investigateIfOwned(Claim claim, String reason) {
            owner.compareAndSet(claim.token(), null);
            // State intentionally remains UNKNOWN.
        }
    }
    static void check(boolean value) {
        if (!value) throw new AssertionError("Unexpected reconciliation result");
    }
    public static void main(String[] args) {
        Instant now = Instant.now();
        for (Outcome outcome : Outcome.values()) {
            FakeStore store = new FakeStore(new Attempt(1, 0, "ref-1", "key-1", now, 0));
            Reconciler worker = new Reconciler(store, (reference, key) -> outcome);
            worker.run(1, now);
            worker.run(1, now);
            boolean terminal = outcome == Outcome.SUCCEEDED || outcome == Outcome.DECLINED;
            check(store.outbox == (terminal ? 1 : 0));
            check(terminal ? store.state.equals(outcome.name()) : store.state.equals("UNKNOWN"));
            if (outcome == Outcome.PENDING) check(store.next.isAfter(now));
            System.out.println("PASS reconciliation " + outcome);
        }
        FakeStore unavailable = new FakeStore(new Attempt(1, 0, "ref-1", "key-1", now, 0));
        new Reconciler(unavailable, (reference, key) -> { throw new Exception("offline"); }).run(1, now);
        check(unavailable.state.equals("UNKNOWN") && unavailable.next.isAfter(now));
        FakeStore exhausted = new FakeStore(new Attempt(1, 0, null, "key-1", now, 8));
        new Reconciler(exhausted, (reference, key) -> { throw new AssertionError("No lookup allowed"); })
            .run(1, now);
        check(exhausted.state.equals("UNKNOWN") && exhausted.outbox == 0);
        System.out.println("PASS outage and exhausted budget");
    }
}
