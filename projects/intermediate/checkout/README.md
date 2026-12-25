# Build a checkout from click to receipt

Open the AI Tutor and type **workshop**. Choose **Build the checkout app** to track these steps in your browser. This is a local learning project. It uses credits and simulated receipts. No money changes hands.

## Run the app

Use Node 22.12 or a compatible later 22.x release, Java 21 or 25 and Maven 3.9. From the repository root run each command in order.

```sh
cd projects/intermediate/checkout
npm ci
npm run build
mvn package
java -jar target/checkout-1.0.jar
```

Visit [local checkout](http://127.0.0.1:8788/). Spring serves the compiled Angular page and the API on one port. Repeat both build commands after editing the UI. Stop the previous app before restarting the JAR. H2 keeps your practice orders in the ignored `data/` directory.

In a second terminal in the same project directory run `node check.mjs`. The check creates one practice order and tests invalid input, two concurrent requests with one key, the server total, conflicting quantities and eventual receipt delivery.

## Build it in five small steps

1. **Screen.** Open [ui/main.ts](ui/main.ts). Change the notebook title, build again and order two. The Angular signal holds the selected quantity. The browser sends the quantity and a random UUID, a unique identifier for this attempt.
2. **API.** Find `place` in [Checkout.java](src/main/java/hub/Checkout.java). Keep the price calculation on the server. Predict what quantity six will do. Find the HTTP 400 assertion in [check.mjs](check.mjs).
3. **Database.** Read [schema.sql](src/main/resources/schema.sql). The primary key accepts a purchase only once. Press **Retry same order**. A duplicate with the same quantity returns the original row. A changed quantity with that key returns HTTP 409. **New order** creates a fresh key. Reloading the page also creates a fresh key, so use Retry in the same tab.
4. **Messaging.** The order and its OrderPlaced message commit together. This local outbox is a table of pending work. A single scheduled worker creates a receipt and removes the message in a second transaction. Change the delay from 3000 to 15000 milliseconds and watch the order wait. Restore it before running the checks, which wait up to ten seconds.
5. **Release.** Use the container exercise below. Draw what happens when an app instance disappears after an order commits but before the receipt is ready. The pending event must survive.

### Trace one order

```text
Angular → POST /orders → Spring validates → H2 saves order + event
Angular ← JSON with price and ID ← transaction commits
Worker → reads event → saves receipt + removes event
Angular → GET /orders/{id} → Spring reads the order and receipt
```

**Practice change.** Raise the maximum quantity to eight. Find the dropdown, API validation and SQL check. Edit the test so it accepts eight and rejects nine. Existing tables keep their original constraints because the schema uses CREATE TABLE IF NOT EXISTS. Use a separate test database or a migration for an existing installation.

## Docker exercise

Run from this folder with Docker Desktop using Linux containers.

```sh
docker build -t hub-checkout:local .
docker run --rm -p 127.0.0.1:8790:8788 -v hub-checkout-data:/shop/data hub-checkout:local
```

Run `node check.mjs 8790` in a second terminal to verify the container API. Open [the container app](http://127.0.0.1:8790/), save the order ID, then stop and run the container again with the same volume. Visit `http://127.0.0.1:8790/orders/YOUR-ID` with the saved ID. The database files live in the named volume. Only one instance should open this H2 file.

## AWS design exercise

Draw this production variant without creating any cloud resources.

- Put the built image in [Amazon ECR](https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html). Run the service on [Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html) behind an HTTPS entry point.
- Move the database to shared managed storage such as RDS. Adapt the schema and retry logic to that database. In PostgreSQL a duplicate-key exception aborts a transaction, so use an appropriate conflict-handling statement.
- Replace the single local worker with an outbox publisher and a queue consumer. Claim events safely across instances. [Standard SQS queues can deliver duplicates](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html). Use the event ID to recognize work already completed before acknowledging a message.
- Track failures, queue age and processing time. Alert if receipts stop appearing while orders continue.

**Local limits.** This demo has no login or access checks. Keep it on loopback. Before any shared deployment add authentication, order ownership, per-shopper keys, access policies, secret management and a tested backup plan. A real client would also preserve the retry key through reloads and reconcile unfinished purchases.

[Explore the technology choices](../../../knowledge/comparisons/checkout-stack.md) · [Review the retry lesson](../../../roadmap/big-picture/checkout.md)
