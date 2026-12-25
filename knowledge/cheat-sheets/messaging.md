# Kafka & RabbitMQ — Cheat Sheet

> **In one line:** message systems let one service send work or events to others without waiting for them.

## Queues and publish/subscribe

- Services don't depend on each other being up.
- Absorbs traffic spikes (messages wait in line).
- One event can reach many services.
- **Queue** — each message goes to one worker. **Pub/Sub** — each message goes to every subscriber.

> **Example** A checkout event can notify both the receipt service and the warehouse. Inside the warehouse, several workers share one queue of packing jobs.

## Kafka and RabbitMQ

- **Kafka** keeps records in partitioned logs according to a retention policy. Readers track their own positions.
- **RabbitMQ** can route work through exchanges into queues. In a typical work queue, acknowledged messages are removed. RabbitMQ also supports streams.

> **Example** Replay yesterday's sale events from a retained Kafka topic. Route each invoice generation task to one worker through a RabbitMQ queue.

## Kafka partitions and consumer groups

- **Topic** — a named stream (e.g. `orders`).
- **Partition** — a topic is split into partitions; order is kept *inside* each one.
- **Key** — a consistent partitioner and stable partition count keep events with the same key together.
- **Broker** — a Kafka server. Partitions are copied to several brokers.
- **Consumer group** — consumers sharing the work; each partition goes to one consumer in the group.
- **Offset** — a consumer's position in a partition.
- **Retention** — how long messages are kept.

```
Topic "orders" (3 partitions)  →  group "billing": C1 reads P0+P1, C2 reads P2
```

> **Example** A topic with three partitions can distribute work among three active consumers in one standard group. A fourth waits for an assignment.

## Delivery guarantees

- **At most once** — may lose messages.
- **At least once** (common) — may get duplicates → make consumers **idempotent**.
- **Exactly once** — Kafka transactions + idempotent producer (inside Kafka only).
- Producer `acks=all` — wait until copies are saved (safest).

> **Example** A handler saves a receipt then stops before acknowledging the message. Delivery can repeat. Record the event ID and the receipt together to avoid duplicates.

## RabbitMQ exchanges and queues

- Producer → **Exchange** → (routing key + binding) → **Queue** → Consumer.
- Exchange types: **direct** (exact key), **topic** (pattern like `order.*`), **fanout** (everyone), **headers**.
- **Ack** — consumer confirms it's done; unacked messages are redelivered.
- **Prefetch** — how many unacked messages a consumer may hold.

> **Example** An exchange routes `order.paid` to the billing queue. A worker acknowledges the message after saving the invoice.

## Retries, dead letters and the outbox

- **Dead letter queue (DLQ)** — where failing messages go after N tries.
- **Retry with backoff** — try again later, not instantly.
- **Outbox pattern** — publish reliably together with a DB write.
- **Consumer lag** — how far behind consumers are (watch it in Kafka).
- **Schema registry** — keep message formats compatible (Avro/Protobuf).

> **Example** Save both an order and a pending event in one database transaction. A relay publishes the event later if the broker is temporarily unavailable.

## Spring listeners

```java
kafkaTemplate.send("orders", order.id(), order);
@KafkaListener(topics = "orders", groupId = "billing") void on(Order o) { … }

rabbitTemplate.convertAndSend("emails", "welcome", msg);
@RabbitListener(queues = "emails") void on(Email e) { … }
```

> **Example** A listener receives an order event and calls the notification service. Configure retry limits for transient failures.
