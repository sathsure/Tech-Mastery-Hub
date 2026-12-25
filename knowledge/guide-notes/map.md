## Frontend, backend and database

The browser presents the interface. The server checks the request and applies business rules. The database keeps records after the browser closes.

> **Example** A passenger selects seat A7. The server checks availability. A database constraint prevents two confirmed reservations for that seat on the same trip.

## HTML, CSS and JavaScript

HTML gives a control its meaning. CSS sets the layout. JavaScript handles an action and updates the screen.

> **Example** A real button is keyboard accessible. Its click handler reads the selected seats and submits a reservation.

## HTTP requests and API responses

The API defines what a caller sends and receives. The server maps a method and path to code, validates the input and checks access.

> **Example** `POST /orders` with `{"productId":7,"quantity":2}` asks for two units. The server checks the current price and returns `201 Created` with the order ID.

## Database transactions

A transaction groups changes that must succeed together. Commit saves them. Rollback cancels the changes made in that transaction.

> **Example** Save a reservation and reduce the available seats in one transaction. If no seats remain, roll back the reservation.

## Retries and idempotency

The server may finish even if the reply gets lost. A client can send the same key for each attempt at one operation. The server associates that key with the caller, request and saved result.

> **Example** If the payment times out, a retry with the original key can return the first receipt. A different purchase needs a new key.

## Background work and event delivery

Move work that can finish later to a worker. Save an event alongside the order, publish it after commit and let the consumer recognize duplicates.

> **Example** The customer sees the booking reference immediately. When the email provider recovers, a worker retries the confirmation without creating another booking.
