# From first click to production

Start with one question. **I clicked Buy and got no reply. Should I click again?** By the end you can explain why the answer depends on how the server saves orders.

[Open the offline lab](../../practice/scenarios/checkout.html) · [Compare tools by job](../../knowledge/comparisons/checkout-stack.md) · [See the whole ecosystem](README.md)

If you are reading on GitHub, download the HTML file and open it in a browser. No installation is needed.

## Beginner — follow one book

Read the arrows aloud. The browser is the frontend. Everything the shop runs behind the web address is the backend.

```text
Shopper presses Buy
  ↓
Browser sends POST /orders with a book ID and quantity
  ↓
Gateway checks the request and forwards it
  ↓
Order service checks the shopper, stock and price
  ↓
MariaDB saves order 42 and a pending OrderPlaced event
  ↑
Service returns 201 Created and order number 42 through the gateway
  ↑
Browser displays “Order 42 confirmed”

Separately, after the save
  Pending event → publisher → message broker → email worker → receipt
                                            → warehouse worker → packing
```

A service is a program with a job. A broker holds and routes messages. A worker is a program that picks up a job. The server can reply before the receipt arrives. A real shop also needs payment and inventory handling. This exercise focuses on saving an order.

**Try it.** In the lab choose “Receipt worker paused.” Place the order. Before you resume the worker, explain why you already have an order number.

## Builder — read the same order in three forms

The browser sends the shopper's choice. The server looks up the price so a shopper cannot set it by editing the page.

```http
POST /orders HTTP/1.1
Host: shop.example
Content-Type: application/json
Idempotency-Key: A
Content-Length: 25

{"bookId":7,"quantity":1}
```

An idempotency key identifies one purchase attempt. Reuse it for retries. A new purchase gets a fresh key.

The service sends a small reply after the save.

```json
{"orderId":42,"status":"confirmed"}
```

A support engineer with database access can check the saved row.

```sql
SELECT id, status FROM orders WHERE id = 42;
```

**Try it.** Change the quantity to two on paper. Which fields should the browser send? Where would you check if two copies are available? The server checks stock against shared data because two shoppers may buy the last copy at once.

**Build next.** Make a button and show the sample reply. Replace the sample with a real route, then save to a table. Refresh the page and fetch order 42 again. Study [HTML](../topics/html.md), [REST APIs](../topics/rest-api.md) and [SQL](../topics/database-sql.md) in that order.

## Practitioner — release a change

Suppose the shop now allows up to five books per order.

1. Write the rule in Jira. Agree on examples for 0, 1, 5 and 6 books.
2. Show errors next to the quantity box. Enforce the same rule on the server. A caller can skip the screen.
3. Push the code to GitHub. Have Jenkins run the tests using Gradle. Check that rejected requests create zero rows.
4. Package the app with Docker. Deploy to a test environment on Kubernetes. Use Playwright to buy five books and try six.
5. Release to a small group. Compare failed orders and response times with the previous version. Keep the previous image available for rollback.

**Check yourself.** If Jenkins stops after a successful release, can shoppers still order? Yes, provided the running app and its dependencies are healthy. The build service is outside the request path.

## Advanced — recover from a timeout

Run “Database unavailable” and “Response lost after save.” Both shoppers lack confirmation. Only the second order exists.

| Lab scenario after two clicks | Orders | Waiting events | Receipts |
|---|---:|---:|---:|
| Normal | 1 | 0 | 1 |
| Database unavailable | 0 | 0 | 0 |
| Response lost after save | 1 | 0 | 1 |
| Worker paused, before resume | 1 | 1 | 0 |

**Why does a retry work?** The lab remembers a single key in memory. A real service stores the key with the shopper ID and order in a database. A unique constraint on the shopper and key prevents simultaneous retries from creating two rows. If the same key arrives with different contents, reject it. If the original is still processing, wait or ask the client to check back.

**What if the server crashes before publishing?** Save the event in an outbox table in the same transaction as the order. Both writes succeed or both fail. A publisher can find unsent events after restart. A crash after publishing can cause a second delivery, so carry an event ID and use it to prevent repeated side effects, including at the email provider if supported.

## Expert challenge — defend a design

Checkout takes three seconds. A trace shows 2.7 seconds waiting for one database query. Would you add servers, tune the JVM or inspect SQL first?

Start with the query. Check its execution plan and whether it waits behind another transaction. Repeat the same load test after one change. Compare errors and the 95th percentile response time, the time within which 95 out of 100 requests finish.

**Graduation exercise.** Draw the request and release paths from memory. Mark where a crash can lose work, where duplicates can happen and what measurement would reveal each failure. Explain which pieces you would leave out for a shop with ten customers. Then defend one change for a shop with ten thousand simultaneous shoppers.

Continue with [messaging](../topics/messaging.md), [observability](../topics/observability.md) and [system design](../topics/system-design.md).
