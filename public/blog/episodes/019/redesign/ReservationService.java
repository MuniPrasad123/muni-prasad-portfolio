// Integration example: Spring JDBC + Spring transaction management; not compiled here.
package example.checkout;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
public class ReservationService {
 private final JdbcTemplate jdbc;
 public ReservationService(JdbcTemplate jdbc) { this.jdbc=jdbc; }
 @Transactional
 public boolean reserve(long tenant, String requestId, String sku, int qty) {
  if(qty<=0 || tenant<=0 || requestId==null || requestId.isBlank()) throw new IllegalArgumentException();
  // tenant derived from authenticated server-side authorization, never raw request input.
  // Unique request identity: duplicate insert rolls back; caller reads committed outcome in a new transaction.
  jdbc.update("INSERT INTO reservation(tenant_id,request_id,sku,qty,status) VALUES(?,?,?,?,?)",tenant,requestId,sku,qty,"PENDING");
  int n=jdbc.update("UPDATE inventory SET available=available-? WHERE tenant_id=? AND sku=? AND available>=?",qty,tenant,sku,qty);
  jdbc.update("UPDATE reservation SET status=? WHERE tenant_id=? AND request_id=?",n==1?"RESERVED":"UNAVAILABLE",tenant,requestId);
  return n==1;
 }
}
