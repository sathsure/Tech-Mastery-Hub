# Spring Boot — Cheat Sheet

Spring connects Java objects. Spring Boot chooses defaults and starts the application.

## Spring vs Spring Boot

Spring manages objects and connects their dependencies. Boot adds starter libraries, auto-configuration and a way to launch the app.

```java
@SpringBootApplication
public class OrdersApp {
    public static void main(String[] args) {
        SpringApplication.run(OrdersApp.class, args);
    }
}
```

- A **starter** brings in related libraries. The web starter supports a REST API.
- **Auto-configuration** checks available libraries, properties and existing beans before adding defaults.
- `@SpringBootApplication` enables configuration, component scanning and auto-configuration.

> **Example** A Spring MVC app with the web starter can start an embedded Tomcat server. Run the packaged app with `java -jar orders.jar`.

## IoC and dependency injection

Inversion of control (IoC) means Spring manages the objects. Dependency injection (DI) means it supplies the objects a class needs.

```java
@Service
class ReceiptService {
    private final Mailer mailer;

    ReceiptService(Mailer mailer) {
        this.mailer = mailer;
    }

    void send(String email) {
        mailer.send(email, "Payment received");
    }
}
```

- `Mailer` is the application's email interface. Spring provides its registered implementation through the constructor.
- With one constructor, `@Autowired` is optional. A missing required dependency fails early.

> **Example** In a unit test, pass a fake mailer to `new ReceiptService(fakeMailer)`. Verify the message without sending an email.

## Beans and common annotations

A bean is an object that Spring creates or receives and manages.

- `@Component` registers a class through scanning. `@Service` and `@Repository` also describe its job.
- `@Configuration` groups setup code. A `@Bean` method returns an object for Spring to manage.
- If several beans match one parameter, `@Primary` sets a preference and `@Qualifier` narrows the candidates.

```java
@Configuration
class TimeConfig {
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
```

> **Example** Inject this `Clock` into a subscription service. A test can supply a fixed clock to check what happens on the exact expiry date.

## Bean scopes

Scope determines which requests for a bean share the same instance.

- **Singleton** is the default. One bean definition produces one shared instance per container.
- **Prototype** produces a new instance on each lookup. A singleton that receives it once keeps that instance.
- **Request** creates one per HTTP request. **Session** shares one across requests in the same HTTP session.

> **Example** Two customers can use the same stateless checkout service. Keep each customer's cart in their session or database. A field on the shared service could mix their orders.

## Controller, service and repository

A controller handles HTTP. A service coordinates business rules. A repository reads and writes records.

```java
@Service
class OrderService {
    private final OrderRepository orders;

    OrderService(OrderRepository orders) {
        this.orders = orders;
    }

    Order cancel(long id) {
        Order order = orders.findById(id).orElseThrow();
        order.cancel();
        return orders.save(order);
    }
}
```

- The controller passes the order ID to `cancel`. The service uses the application's `OrderRepository`.
- `Order.cancel()` enforces the rule that a shipped order cannot be cancelled.

> **Example** Both the website and a support agent can cancel an order. Calling the same service keeps the cancellation rule consistent.

## REST controller

A REST controller maps a request to a Java method. Spring converts the returned data into a response body, usually JSON.

```java
@RestController
@RequestMapping("/api/users")
class UserController {
    record User(long id, String name) {}

    @GetMapping("/{id}")
    User get(@PathVariable("id") long id) {
        return new User(id, "Mira");
    }
}
```

- `@PathVariable` reads the ID in the path. `@RequestParam` reads values such as `?page=2`.
- For a POST, `@RequestBody` reads the submitted JSON. Use `@Valid` with constraints such as `@NotBlank` and `@Email`.

> **Example** `GET /api/users/7` returns `{"id":7,"name":"Mira"}`. This example uses fixed data. A real endpoint would ask a service for user 7.

## Request flow and error handling

Spring MVC sends a request through filters to the `DispatcherServlet`. It finds the controller method. A message converter writes the response.

```java
@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(OrderNotFound.class)
    ResponseEntity<String> missing() {
        return ResponseEntity.notFound().build();
    }
}
```

- A filter can assign a request ID before routing. An interceptor can inspect the selected handler.
- `OrderNotFound` is an application exception. The advice handles it across controllers.

> **Example** A customer opens an old link to a missing order. The service raises `OrderNotFound` and the API returns `404`. A malformed request would normally return `400`.

## Spring Data JPA and N+1 queries

JPA defines how objects map to tables. Hibernate implements JPA. Spring Data JPA supplies repositories that reduce repetitive database code.

```java
interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = "items")
    List<Order> findByCustomerId(Long customerId);
}
```

- Spring derives a query from the method name. Here `Order` has a `customerId` and a collection named `items`.
- Lazy loading can issue a new query each time code reads a different order's items. This is the **N+1 problem**.
- Request the needed relationships with an entity graph or fetch join. Check the generated SQL.

> **Example** Reading 20 orders and then their items could trigger 21 queries. Load the items as part of the order lookup when the screen needs both.

## Transactions and rollback

`@Transactional` groups database changes into one unit of work. Put it on the service operation that needs to succeed or fail together.

```java
@Transactional
public void reserve(Order order) {
    orders.save(order);
    stock.reserve(order);
}
```

- Both writes must participate in the same transaction. An escaping `RuntimeException` normally rolls it back. Use `rollbackFor` to include a checked exception.
- `REQUIRED` joins an existing transaction or starts one. `REQUIRES_NEW` starts a separate one.

> **Example** If the last seat is gone, `stock.reserve` throws an unchecked exception. The new order is rolled back. A database rollback cannot undo an email already sent.

## Spring AOP and proxies

Aspect-oriented programming (AOP) applies the same behavior to several methods. A Spring proxy wraps the real object and runs that behavior around a call.

- A **pointcut** selects methods. **Advice** is the extra work to perform, such as timing a call.
- In proxy mode, calling another method on `this` skips the proxy. That method's own `@Transactional` settings will be skipped too.

> **Example** A controller calls a service through its proxy. The proxy starts a transaction, calls the service, then commits or rolls back. Calling `this.reserve()` inside the same service bypasses that extra step.

## Configuration and profiles

Properties let the same application run with different settings. A profile activates configuration for an environment.

```yaml
# application-dev.yml
delivery:
  timeout: 3s
```

- Activate the `dev` profile to load this file. Bind related settings with `@ConfigurationProperties`.
- `@Profile("dev")` can limit a test implementation to development.

> **Example** The local app uses a fake courier. Production uses a real courier with its own timeout. The order code stays the same.

## Spring Boot tests and health checks

Choose the smallest test that can catch the problem.

- Use JUnit and a fake dependency to test a calculation.
- `@WebMvcTest` focuses on the web layer. `@DataJpaTest` checks database mappings and queries.
- `@SpringBootTest` loads the application context to test how components work together.

> **Example** Check that a bad email returns `400` in a web test. After deployment, a restricted Actuator `/actuator/health` endpoint can help the platform check the running service.
