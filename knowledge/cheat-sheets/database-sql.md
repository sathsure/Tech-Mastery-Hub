# SQL & Databases — Cheat Sheet

SQL reads and changes rows in related tables. Start with the result you need and work back to the tables that supply it.

## Tables, primary keys and foreign keys

A primary key identifies one row. A foreign key links a row to an allowed value in another table.

```sql
CREATE TABLE customers (id INT PRIMARY KEY, name VARCHAR(80));
CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(id),
  total DECIMAL(10, 2) NOT NULL
);
```

> **Example** Customer 7 can place orders 101 and 102. Both rows store `customer_id = 7`. With the foreign key enforced, an order for missing customer 99 is rejected.

## INNER JOIN and LEFT JOIN

SQL joins connect rows across tables. An inner join returns matches. A left join also keeps rows from the left table when there is no match.

```sql
SELECT c.id, COUNT(o.id) AS orders_placed
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;
```

- `COUNT(o.id)` ignores the missing order ID. `COUNT(*)` would count the customer's row even without an order.

> **Example** Mira has two orders and Ravi has none. This query returns 2 and 0. An inner join would omit Ravi.

## WHERE, GROUP BY and HAVING

Filter rows with `WHERE`. Combine them using `GROUP BY`. Filter the resulting groups with `HAVING`.

```sql
SELECT customer_id, SUM(total) AS spent
FROM orders
WHERE total > 0
GROUP BY customer_id
HAVING SUM(total) >= 100
ORDER BY spent DESC;
```

> **Example** Two orders worth 60 and 50 qualify a customer with 110. Filtering each row for 100 first would lose both purchases.

## Window functions and ranking

A window function calculates across related rows while keeping each row visible.

```sql
SELECT customer_id, id, total,
  ROW_NUMBER() OVER (
    PARTITION BY customer_id ORDER BY total DESC, id
  ) AS position
FROM orders;
```

- `ROW_NUMBER` gives every row a position. The extra ID breaks ties.
- When ordered by total alone, `RANK` leaves gaps after ties and `DENSE_RANK` skips no numbers.

> **Example** For totals 90, 90 and 50, rank produces 1, 1, 3. Dense rank produces 1, 1, 2. Use dense rank to include everyone tied for the second highest total.

## Subqueries and common table expressions

A subquery puts one query inside another. A common table expression (CTE) names a result for use in the same statement.

```sql
WITH spend AS (
  SELECT customer_id, SUM(total) AS amount
  FROM orders GROUP BY customer_id
)
SELECT customer_id, amount
FROM spend
WHERE amount > (SELECT AVG(amount) FROM spend);
```

> **Example** Three buyers spent 20, 40 and 90. The average is 50. Only the buyer who spent 90 appears in the result.

## Indexes and query plans

An index helps the database locate rows. Each index also uses space and adds work when the table changes.

```sql
CREATE INDEX orders_customer_total ON orders(customer_id, total);
EXPLAIN SELECT id, total FROM orders
WHERE customer_id = 7 ORDER BY total;
```

- The first column helps locate customer 7. The second can supply totals in order for that customer.
- `EXPLAIN` shows the chosen plan. A scan may be cheaper for a small table or a query returning most rows.

> **Example** A customer history page is slow on a million orders. Compare the plan and measured latency before and after indexing the lookup.

## Transactions and ACID

A transaction treats related changes as one unit. Commit to save them together or roll back to cancel them.

```sql
BEGIN;
INSERT INTO orders (id, customer_id, total) VALUES (101, 7, 45);
INSERT INTO receipts (order_id) VALUES (101);
COMMIT;
```

- **Atomicity** keeps both writes together. **Consistency** preserves defined rules.
- **Isolation** controls what overlapping transactions can observe. **Durability** keeps committed changes after a crash.

> **Example** The application needs both an order and a receipt record. If writing the receipt fails, roll back the transaction so a partial purchase is never committed.

## Concurrent updates and locking

Two requests can read the same stock level. Use an atomic conditional update to stop them selling the same last item.

```sql
UPDATE products
SET stock = stock - 1
WHERE id = 7 AND stock > 0;
```

- Check the affected row count. A zero means that this request did not reserve a unit.
- Optimistic locking checks a version when saving. Pessimistic locking acquires a lock before making the decision.

> **Example** Two shoppers try to reserve the final ticket. Complete the purchase only for a successful update and handle any transaction conflict before retrying.

## Normalization and denormalization

Normalization separates facts so each has a clear home. Denormalization copies selected data to simplify reads and adds a responsibility to keep copies up to date.

> **Example** Keep a customer's current email in one table. For a frequently viewed dashboard, maintain a separate daily sales summary. Decide how fresh that summary must be.

## Replication, partitioning and sharding

Replication keeps copies. Partitioning splits a table into smaller pieces. Sharding distributes different pieces across database servers.

> **Example** A reporting screen can read from a replica that lags slightly. A user looking for an order they just placed may need a read from the primary. Orders can also be partitioned by month to narrow date-range scans.
