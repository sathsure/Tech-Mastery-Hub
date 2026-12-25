# Microservices — Cheat Sheet

> **In one line:** split one big app into small services that each do one business job, own their data, and can be deployed on their own.

## Monolith vs microservices

| | Monolith | Microservices |
|---|---|---|
| Deploy | everything together | each service alone |
| Scale | the whole app | only the busy part |
| Data | one database | one database per service |
| Hard part | big codebase | network, ops, consistency |
| Best for | small teams, new products | many teams, big systems |
- A **modular monolith** is often the best first step.

> **Example** A small shop can release one application. A busy retailer might deploy inventory separately when it needs its own scaling and release schedule.

## Service boundaries and data ownership

- By **business capability** (orders, payments, inventory), not by layer (UI, DB).
- **Bounded context** (from DDD) — each service owns its own model and words.
- **Database per service** — no shared tables.
- **Strangler pattern** — move a monolith piece by piece.

> **Example** Inventory owns stock levels. Checkout asks inventory to reserve a unit instead of updating its tables directly.

## Synchronous calls and events

- **Sync** — REST or gRPC. Simple, but a chain of calls is slow and fragile.
- **Async** — events via Kafka/RabbitMQ. Loosely coupled, more resilient.
- **API Gateway** — one front door: routing, auth, rate limits.
- **BFF** — a small backend shaped for one frontend (web, mobile).
- **Service discovery** — find services by name (Eureka, Kubernetes DNS).

> **Example** A cashier waits for a payment decision. Receipt delivery can start later when a consumer receives the payment event.

## Sagas and eventual consistency

No single transaction across services, so:
- **Saga** — a chain of local steps; if one fails, run **compensating** steps (refund, cancel).
  - *Choreography* — services react to each other's events.
  - *Orchestration* — one coordinator tells each service what to do.
- **Outbox pattern** — save the event in the same DB transaction, publish it after. No lost events.
- **Idempotent consumers** — handle the same message twice safely.
- **CQRS** — separate models for writing and reading.
- **Event sourcing** — store every change as an event; rebuild state from them.

```
Order → Pay ✅ → Reserve stock ❌ → Refund payment → Cancel order
```

> **Example** A travel booking reserves a seat and then requests payment. If payment fails, the workflow releases the seat.

## Timeouts and circuit breakers

Circuit breaker · retries with backoff · timeouts · bulkheads · rate limits · fallbacks · health checks.

> **Example** If recommendations stop responding, stop waiting after a short timeout and show the product page without them.

## Tracing across services

- Central **logs** with a trace id, **metrics** (rate, errors, latency), **distributed tracing** (OpenTelemetry).

> **Example** A single request ID lets the team follow an order through the gateway, payment service and database.

## Independent deployment

- Docker + Kubernetes, a CI/CD pipeline per service.
- **Rolling**, **blue-green**, **canary** releases; feature flags.
- **Service mesh** (Istio) — retries, mTLS and traffic control outside your code.

> **Example** Roll out a new inventory version to a small share of traffic. Compare errors before continuing.

## Contract and integration testing

Unit → integration → **contract tests** (Pact) → a few end-to-end tests.

> **Example** A contract test catches a missing `orderId` field before the updated service reaches existing mobile clients.
