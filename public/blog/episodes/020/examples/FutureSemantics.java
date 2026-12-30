import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** Latch-controlled local tasks. No real payment provider is contacted. */
public class FutureSemantics {
    static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
    static void verify(String mode) throws Exception {
        CountDownLatch entered = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        CountDownLatch finished = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        ThreadFactory names = Thread.ofPlatform().name("payment-worker-", 0).factory();
        try (ThreadPoolExecutor pool = new ThreadPoolExecutor(
                1, 1, 30, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1),
                names, new ThreadPoolExecutor.AbortPolicy())) {
            CompletableFuture<String> future = CompletableFuture.supplyAsync(() -> {
                entered.countDown();
                try {
                    release.await();
                    return "VERIFIED_SUCCESS";
                } catch (InterruptedException exception) {
                    interrupted.set(true);
                    throw new CompletionException(exception);
                } finally {
                    finished.countDown();
                }
            }, pool);
            try {
                check(entered.await(3, TimeUnit.SECONDS), "Supplier must start");
                switch (mode) {
                    case "cancel" -> {
                        check(future.cancel(true), "Cancellation must win");
                        check(future.isCancelled(), "Future cancelled");
                    }
                    case "orTimeout" -> {
                        check(future.orTimeout(20, TimeUnit.MILLISECONDS) == future, "Same future");
                        try {
                            future.get(3, TimeUnit.SECONDS);
                            throw new AssertionError("Expected timeout completion");
                        } catch (ExecutionException expected) {
                            check(expected.getCause() instanceof TimeoutException, "Timeout cause");
                        }
                    }
                    case "getTimeout" -> {
                        try {
                            future.get(20, TimeUnit.MILLISECONDS);
                            throw new AssertionError("Expected caller wait timeout");
                        } catch (TimeoutException expected) {
                            check(!future.isDone(), "Original future remains incomplete");
                        }
                    }
                    default -> throw new IllegalArgumentException(mode);
                }
                check(finished.getCount() == 1, "Supplier still running");
                check(!interrupted.get(), "No supplier interruption");
            } finally {
                release.countDown();
            }
            check(finished.await(3, TimeUnit.SECONDS), "Supplier finishes after release");
            if (mode.equals("getTimeout")) {
                check(future.get(3, TimeUnit.SECONDS).equals("VERIFIED_SUCCESS"), "Later result available");
            }
            pool.shutdown();
            check(pool.awaitTermination(3, TimeUnit.SECONDS), "Graceful executor termination");
            System.out.println("PASS " + mode + ": supplier continued, interrupted=" + interrupted.get());
        }
    }
    public static void main(String[] args) throws Exception {
        for (String mode : new String[]{"cancel", "orTimeout", "getTimeout"}) verify(mode);
        ThreadPoolExecutor full = new ThreadPoolExecutor(
            1,1,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(1),
            Thread.ofPlatform().name("bounded-worker").factory(),new ThreadPoolExecutor.AbortPolicy());
        CountDownLatch release = new CountDownLatch(1);
        CountDownLatch started = new CountDownLatch(1);
        try {
            full.execute(() -> {
                started.countDown();
                try { release.await(); } catch (InterruptedException ex) { Thread.currentThread().interrupt(); }
            });
            check(started.await(3, TimeUnit.SECONDS), "Worker started");
            full.execute(() -> {});
            try {
                CompletableFuture.runAsync(() -> {}, full);
                throw new AssertionError("Expected rejection");
            } catch (RejectedExecutionException expected) {
                System.out.println("PASS saturation: rejected before supplier submission");
            }
        } finally {
            release.countDown();
            full.shutdown();
            check(full.awaitTermination(3, TimeUnit.SECONDS), "Executor drained");
        }
    }
}
