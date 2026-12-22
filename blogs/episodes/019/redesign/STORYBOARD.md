# Timed storyboard
Moving dots show lock relationships; red marks waiting, green ownership. No music.

0.0–9.7s | Checkout is stuck | Asha clicks place order. The screen keeps loading. CPU may look normal, because two Java workers are waiting, not computing.

9.7–17.2s | Threads and locks | A thread is a worker. A lock is like a key. Only one worker can hold the key to a shared resource at a time.

17.2–27.9s | A circular wait | Checkout holds inventory and needs payment. The callback holds payment and needs inventory. Neither can release its first lock. This is a deadlock.

27.9–37.7s | Read the evidence | A thread dump shows who owns each lock and who is waiting. In our Java experiment, the detector identifies both workers in a circular wait.

37.7–50.1s | One consistent order | Make both paths acquire inventory first, then payment. The second worker waits without holding payment. The first completes, releases both locks, and the second proceeds.

50.1–64.9s | Safer production design | Keep database transactions short and remote payment calls outside locks. Verify uncertain payment outcomes before retrying. Consistent lock ordering protects progress; durable state protects the customer.