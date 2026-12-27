## What does the browser send?

A request names the action, the destination and the data the server needs. The server looks up the price.

> **Example** `POST /orders` with `{"productId":7,"quantity":2}` asks for two notebooks.

## What does the server save together?

One database transaction saves the order and the instruction to email a receipt. If either write fails, the database rolls back both.

> **Example** Order #42 and its pending receipt appear together, or neither appears.

## How does the confirmation reach the screen?

The API sends an HTTP response back through the gateway. The browser reads the order number and total from the response.

> **Example** `201 Created` with `{"orderId":42,"total":40}` lets the page show “Order #42 confirmed · $40”.

## What if the reply gets lost?

The browser retries with the same purchase key. The server checks whether it already processed that request for this shopper. This makes the retry safe, a property called idempotency.

> **Example** After a timeout, a second request with the same key returns order #42 without creating order #43.
