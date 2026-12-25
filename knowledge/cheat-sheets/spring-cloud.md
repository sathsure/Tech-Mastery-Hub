# Spring Cloud — Cheat Sheet

> **In one line:** ready-made Spring tools for microservices: shared config, finding services, one front door, and surviving failures.

## Spring Cloud components

| Need | Spring Cloud tool |
|---|---|
| Config for all services in one place | **Config Server** |
| Find services by name | **Eureka** (service discovery) |
| One entry point for all APIs | **Spring Cloud Gateway** |
| Spread calls over instances | **Spring Cloud LoadBalancer** |
| Call other services easily | **OpenFeign** |
| Survive failures | **Resilience4j** |
| Follow one request across services | **Micrometer Tracing** + Zipkin/OpenTelemetry |
| Kafka/RabbitMQ with less code | **Spring Cloud Stream** |

Old names (now replaced): Hystrix → Resilience4j, Ribbon → LoadBalancer, Zuul → Gateway, Sleuth → Micrometer Tracing.

> **Example** A gateway receives an order request. Discovery helps locate inventory. Shared configuration supplies the timeout.

## External configuration

- Serves each service's settings from Git (or Vault).
- Change settings without redeploying: `@RefreshScope` + `/actuator/refresh`.

> **Example** A test environment uses a sandbox payment address. Production points at the approved live service using the same application build.

## Service discovery

- Each service **registers** itself and sends a **heartbeat** every 30 s.
- Callers use the name, not an IP: `http://order-service/orders`.
- On Kubernetes you usually don't need Eureka — K8s Services do this.

> **Example** A new inventory instance appears during scaling. The caller can locate it by service name instead of a fixed address.

## Gateway routing and filters

The single front door: routing, auth checks, rate limiting, CORS, logging.
```yaml
spring.cloud.gateway.routes:
  - id: orders
    uri: lb://order-service          # lb = load-balanced by name
    predicates: [ Path=/api/orders/** ]
```
- **Route** — where to send. **Predicate** — when it matches. **Filter** — change the request/response.

> **Example** Route `/api/orders/**` to the order service. A filter can attach a request ID before forwarding.

## Declarative HTTP clients

Call another service like a Java interface:
```java
@FeignClient(name = "inventory-service")
interface InventoryClient {
  @GetMapping("/stock/{sku}") Stock get(@PathVariable String sku);
}
```

> **Example** An order service calls a Java method on the inventory client. The client sends an HTTP request and maps the response.

## Retries, timeouts and circuit breakers

- **Circuit breaker** — stop calling a failing service for a while. States: **Closed** (normal) → **Open** (fail fast) → **Half-open** (try a few).
- **Retry** — try again, with a growing wait (only for safe-to-repeat calls).
- **Timeout** — don't wait forever.
- **Bulkhead** — limit how many calls can run at once, so one slow service can't use every thread.
- **Rate limiter** — limit calls per second.
- **Fallback** — a default answer when the call fails.

```java
@CircuitBreaker(name = "inventory", fallbackMethod = "defaultStock")
public Stock check(String sku) { return client.get(sku); }
```

> **Example** When a delivery estimate service fails repeatedly, a circuit breaker can temporarily skip calls and display “Estimate unavailable”.

## Distributed tracing

- Each request gets a **trace id**; each step is a **span**.
- Put the trace id in logs → find one request across all services.

> **Example** A slow checkout trace shows that most time was spent in a remote inventory call. Investigate that service first.
