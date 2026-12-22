import java.lang.management.ManagementFactory;
import java.util.concurrent.atomic.AtomicInteger;
public class OrderedDemo {
 static final Object inventory = new Object(), payment = new Object();
 static final AtomicInteger completed = new AtomicInteger();
 static void run() { synchronized(inventory) { synchronized(payment) { completed.incrementAndGet(); } } }
 public static void main(String[] args) throws Exception {
  Thread a=new Thread(OrderedDemo::run,"checkout-A"), b=new Thread(OrderedDemo::run,"checkout-B");
  a.setDaemon(true); b.setDaemon(true); a.start(); b.start(); a.join(2000); b.join(2000);
  if(completed.get()!=2 || ManagementFactory.getThreadMXBean().findDeadlockedThreads()!=null) throw new AssertionError();
  System.out.println("PASS: 2 completed; no detected deadlock");
 }
}
