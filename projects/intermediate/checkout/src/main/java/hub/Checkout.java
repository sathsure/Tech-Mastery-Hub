package hub;

import java.util.UUID;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
@EnableScheduling
@RestController
public class Checkout {
    public static void main(String[] args) {
        SpringApplication.run(Checkout.class, args);
    }

    private final JdbcTemplate db;

    public Checkout(JdbcTemplate db) {
        this.db = db;
    }

    record Cart(int quantity) {}
    record Order(UUID id, int quantity, int total, boolean receiptReady) {}

    @PostMapping("/orders")
    @Transactional
    public Order place(@RequestHeader("Idempotency-Key") UUID id, @RequestBody Cart cart) {
        int quantity = cart.quantity();
        if (quantity < 1 || quantity > 5) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);

        // The primary key also protects against two simultaneous retries.
        try {
            db.update("INSERT INTO orders VALUES (?, ?)", id, quantity);
        } catch (org.springframework.dao.DuplicateKeyException duplicate) {
            Order existing = read(id);
            if (existing.quantity() != quantity) throw new ResponseStatusException(HttpStatus.CONFLICT);
            return existing;
        }
        db.update("INSERT INTO outbox VALUES (?, 'OrderPlaced')", id);
        return read(id);
    }

    @GetMapping("/orders/{id}")
    public Order read(@PathVariable UUID id) {
        return db.query("""
                SELECT quantity, r.order_id IS NOT NULL AS ready
                FROM orders o LEFT JOIN receipts r ON o.id = r.order_id
                WHERE o.id = ?
                """, (row, index) -> {
                    int quantity = row.getInt("quantity");
                    return new Order(id, quantity, 20 * quantity, row.getBoolean("ready"));
                }, id).stream().findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // One local worker. Commit the receipt and event removal together.
    @Scheduled(fixedDelay = 3000)
    @Transactional
    public void issueReceipts() {
        var ids = db.queryForList("SELECT order_id FROM outbox WHERE event_type = 'OrderPlaced' LIMIT 50", UUID.class);
        for (UUID id : ids) {
            db.update("INSERT INTO receipts (order_id) VALUES (?)", id);
            db.update("DELETE FROM outbox WHERE order_id = ?", id);
        }
    }
}
