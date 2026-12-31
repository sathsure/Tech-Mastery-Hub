## Spring Core & Fundamentals

### ❓ What is Spring, Why it was introduced?

**Level:** 🟡 Intermediate

### 📝 Answer

Spring is a **lightweight, modular, inversion-of-control (IoC) based framework** that helps build loosely coupled, testable, enterprise Java applications.

**Core Principles**

- Inversion of Control (IoC)
  - Dependency Injection (DI)
  - Spring IoC Container
- Aspect-Oriented Programming (AOP)
- Declarative Transactions
- Modular Design

---

### ❓ What are the different bean configuration approaches used to implement IoC in Spring?

**Level:** 🟡 Intermediate

### 📝 Answer

Spring provides multiple ways to define **what objects the container manages**.

🔹 **XML-Based Configuration (Legacy)**

```xml
<bean id="paymentService" class="com.app.PaymentService"/>
```

❌ Verbose, hard to maintain

🔹 **Annotation-Based Configuration (Most Common)**

Annotation-Based Configuration → Spring creates beans automatically by scanning classes

```java
@Component
@Service
@Repository
@Controller
```

```java
@Autowired
private PaymentService paymentService;
```

✅ Cleaner
✅ Modern standard

🔹 **Java-Based Configuration (Best Practice)**

Java-Based Configuration → Explicitly tell Spring how to create beans inside a configuration class.

```java
@Configuration
public class AppConfig {

    @Bean
    public PaymentService paymentService() {
        return new PaymentService();
    }
}
```

✅ Type-safe
✅ Refactoring-friendly
✅ Preferred in enterprise apps

---

### ❓ Common Spring Dependency Injection Errors – Why Do They Happen?

**Level:** 🟡 Intermediate

### 📝 Answer

Almost every injection error means Spring **can't find exactly one bean** of the type you asked for, or you're using an object **Spring didn't create**:

| Error | Usual cause | Fix |
|---|---|---|
| `NoSuchBeanDefinitionException` | Class isn't a bean (no `@Component`/`@Service`), or outside the scanned packages | Add a stereotype annotation; keep it under the `@SpringBootApplication` package |
| `NullPointerException` on a dependency | Object created with `new`, or field injection not done | Let Spring create it; use constructor injection |
| `NoUniqueBeanDefinitionException` | Two beans of the same type | `@Primary` or `@Qualifier("name")` |
| `BeanCurrentlyInCreationException` | Circular dependency A → B → A | Redesign; extract a third class |

Details for each case follow.

#### ↳ Follow-up: My class is not getting injected. Spring says `NoSuchBeanDefinitionException`. Why?

❌ Spring does not know the class. Spring only creates objects for classes it knows about
✅ Mark the class with a stereotype annotation.

```java
@Component
public class EmailService {}
// using @Service is better practice.
```

#### ↳ Follow-up: I am getting `NullPointerException` when using a dependency. Why?

❌ Dependency is not injected.
✅ Use `@Autowired` (prefer **constructor injection**).

#### ↳ Follow-up: Spring throws `NoUniqueBeanDefinitionException`. Why?

❌ More than one implementation exists.

```java
public interface PaymentService {
    void pay();
}
@Service
public class CreditCardPaymentService implements PaymentService {
public void pay() {
System.out.println("Paid using Credit Card");
}
}
@Service
public class UpiPaymentService implements PaymentService {
public void pay() {
System.out.println("Paid using UPI");
}
}
@Service
public class CheckoutService {
    @Autowired
    private PaymentService paymentService; // ❌ Ambiguous. Spring does not know which implementation to inject.
}
```

✅ Use `@Qualifier` or `@Primary`.

```java
/* Qualifier on injection point */
@Component
public class CheckoutService {
    @Autowired
    @Qualifier("creditCardPaymentService") // ✅ Spring injects CreditCardPaymentService (defaults to class name with first letter lowercase)
    private PaymentService paymentService;
}
/* Custom qualifier name */
@Component("creditPayment")
public class CreditCardPaymentService implements PaymentService {
    public void pay() {}
}
@Autowired
@Qualifier("creditPayment")
private PaymentService paymentService;
/* using @Primary */
@Primary  // Spring will inject UpiPaymentService unless overridden by @Qualifier.
@Component
public class UpiPaymentService implements PaymentService {
    public void pay() {}
}
```

#### ↳ Follow-up: What happens if both `@Primary` and `@Qualifier` are used?

✅ `@Qualifier` overrides `@Primary`

#### ↳ Follow-up: Does `@Autowired` inject by type or name?

✅ By type first, then by name if needed

```
1. By Type
2. @Qualifier (if present)
3. @Primary
4. By Name
5. Exception
```

#### ↳ Follow-up: @Component vs @Bean

🔹 @Component

- Class-level
- Auto-scanned
- Used for your own classes

```java
@Component
public class MyService {}
```

🔹 @Bean

- Method-level
- Inside `@Configuration` class
- Used when you want manual object creation

```java
@Bean
public DataSource dataSource() {
   return new HikariDataSource();
}
```

#### ↳ Follow-up: What is the Return type of `@Bean`?

Return type = Object you want Spring to manage.

#### ↳ Follow-up: Can we have Multiple `@Bean`?

Use:

- Method name as bean name
- OR `@Bean(name="customName")`
- OR `@Qualifier`

#### ↳ Follow-up: I cannot add `@Component` to a library class. Third-party classes cannot be annotated.. How to create object?

✅ Define the bean using `@Bean` in the `@Configuration` class.

#### ↳ Follow-up: My application startup is slow because a specific bean is being initialized at launch. How to fix it?

✅Use `@Lazy`

```java
@Lazy
@Component
public class ReportService {
}
```

> Bean will be created only when needed. (Or set `spring.main.lazy-initialization=true` to make all beans lazy — faster startup, but errors show up later.)

#### ↳ Follow-up: I need to run some logic right after a bean is created. How can I do it?

✅ Use `@PostConstruct`

```java
@PostConstruct
public void init() {
    System.out.println("Bean initialized");
}
```

```
Constructor
↓
@Autowired
↓
@PostConstruct
```

> Runs after dependencies are injected.

#### ↳ Follow-up: DB connections and threads aren't closing on shutdown. How can I fix it?

✅ Use `@PreDestroy`

```java
@PreDestroy
public void cleanup() {
    System.out.println("Releasing resources");
}
```

> Runs just before bean destruction (on a normal shutdown — not for `prototype` beans, which Spring doesn't track).

#### ↳ Follow-up: My DB changes aren't rolling back on exceptions. How can I fix this?

✅ Use `@Transactional` (on a public method called from another bean, and throw an unchecked exception or set `rollbackFor`)

```java
@Transactional
public void saveOrder() {
    orderRepository.save(order);
    throw new RuntimeException("Error");
}
```

> Spring manages commit & rollback automatically

---

### ❓ Can you explain the different bean scopes in Spring?

**Level:** 🟡 Intermediate

### 📝 Answer

Spring controls **how many instances** of a bean exist.

| Scope         | Description                          |
| ------------- | ------------------------------------ |
| `singleton`   | One instance per container (default) |
| `prototype`   | New instance every request           |
| `request`     | One per HTTP request                 |
| `session`     | One per HTTP session                 |
| `application` | One per ServletContext               |

```java
@Scope("prototype")
@Component
public class ReportGenerator {}
```

---

### ❓ Explain the lifecycle of a Spring bean and how you can intervene at different stages of its initialization and destruction.

**Level:** 🟡 Intermediate

### 📝 Answer

**Bean lifecycle at a glance** (where you can step in is in brackets):

```mermaid
flowchart TD
  A[1. Create object: constructor] --> B["2. Inject dependencies<br/>(@Autowired fields / setters)"]
  B --> C["3. Aware callbacks<br/>(BeanNameAware, ApplicationContextAware)"]
  C --> D["4. BeanPostProcessor: before init"]
  D --> E["5. Init<br/>(@PostConstruct, afterPropertiesSet, initMethod)"]
  E --> F["6. BeanPostProcessor: after init<br/>(proxies for @Transactional, AOP)"]
  F --> G[7. Bean ready to use]
  G --> H["8. Context closes: destroy<br/>(@PreDestroy, destroy, destroyMethod)"]
```

The rest of this answer shows how Spring Boot gets to step 1: what happens from `main()` until beans are created.


🔹 JVM STARTS → `main()` METHOD

```java
@SpringBootApplication // Combines @Configuration, @EnableAutoConfiguration, @ComponentScan
public class MyApplication {
    public static void main(String[] args) {
        SpringApplication.run(MyApplication.class, args);
    }
}
```

- JVM loads `MyApplication`
- JVM calls `main()`
- Control enters Spring Boot

🔹 `SpringApplication.run()` runs and create `SpringApplication` object

```java
public static ConfigurableApplicationContext run(
        Class<?> primarySource, String... args)
```

```java
public static ConfigurableApplicationContext run(Class<?> primarySource, String... args) {
    return new SpringApplication(primarySource).run(args);
}
```

- `run()` is static, only as an **entry point**
- Inside:
  - `new SpringApplication(primarySource)` → **object is created**
  - That object’s **non-static `run()` method** is called

✔ Static method → creates instance → instance drives everything

🔹 Application Type Detection (Servlet vs Reactive)

Inside the **SpringApplication constructor**, Spring checks the **classpath**, NOT annotations.

| Found on classpath                                   | Application Type             |
| ---------------------------------------------------- | ---------------------------- |
| `jakarta.servlet.Servlet` (`javax.servlet` before Boot 3) | SERVLET (Spring MVC, Tomcat) |
| `org.springframework.web.reactive.DispatcherHandler` | REACTIVE (WebFlux)           |
| None                                                 | NONE (CLI / Batch app)       |

This can be found in `pom.xml`
**pom.xml**

```xml
<dependency>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
```

Classpath contains:

- jakarta.servlet.Servlet
- Tomcat (default; Jetty can be swapped in)

> ➡ Spring Boot chooses SERVLET

🔹 `run()` METHOD – High Level Flow

Once the `SpringApplication` object exists, its **instance `run()`** method executes:

1. Prepare environment
2. Create ApplicationContext
3. Load configuration classes
4. Refresh context
5. Create beans
6. Start web server

🔹 Environment Preparation (ONLY properties loading)

Spring loads configuration properties **before** creating the container.

**Properties are loaded from many sources. Highest priority first — a higher one overrides a lower one:**

1. Command-line arguments (`--server.port=9090`)
2. JVM system properties (`-Dserver.port=9090`)
3. OS environment variables (`SERVER_PORT=9090`)
4. Profile-specific files: `application-{profile}.properties` / `.yml`
5. `application.properties` / `application.yml`
6. Defaults in code (`@PropertySource`, `SpringApplication.setDefaultProperties`)

(Files **outside** the JAR, e.g. `./config/application.yml`, beat the same files packaged **inside** it.)

> 💡 That's why the same JAR can run anywhere: production overrides a value with an environment variable instead of rebuilding.

✔ These values are stored
✔ Used later during bean creation
✔ No beans created here

🔹 ApplicationContext Creation

After environment is ready, Spring creates the container.

```java
// 1. Create a new ApplicationContext instance
AnnotationConfigApplicationContext context = new AnnotationConfigApplicationContext();

// 2. Register configuration classes or individual beans
context.register(AppConfig.class) // Optional in Spring Boot
```

It creates an empty Spring ApplicationContext object that is capable of:

- Accepting Java-based configuration (`@Configuration`, `@Component`)
- Creating and managing a `BeanFactory` later
- Starting the Spring lifecycle when `refresh()` is called

> At this point, Spring has NOT started yet

🔹 `refresh()` is called (the real work starts)

Spring now calls:

```java
context.refresh();
```

This is where **everything meaningful happens**.

- Create the REAL Container

```java
DefaultListableBeanFactory beanFactory = new DefaultListableBeanFactory();
```

> ✅ THIS is the IoC container

- Load Bean Definitions
  - `@SpringBootConfiguration`
  - `@ComponentScan`
  - `@EnableAutoConfiguration`

🔹 `@SpringBootConfiguration` or `@Configuration`?

```java
@SpringBootConfiguration
public class MyApplication {}

// Is internally equivalent to:
@Configuration
public class MyApplication {}
```

- Parses the class
- Finds `@Bean` methods
- Registers **bean definitions**

> ⚠️ No beans created yet

🔹 `@ComponentScan`

**Find components in packages**

- Scans packages
- Registers bean definitions for:
  - `@Component`
  - `@Service`
  - `@Repository`
  - `@Controller`

> ⚠️ Still no objects created

🔹 `@EnableAutoConfiguration`

- Reads a list of auto-configuration classes from:

  ```
  META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports   (Boot 2.7+)
  META-INF/spring.factories                                                       (Boot 2.x only — no longer read for auto-config in Boot 3)
  ```

- Loads **configuration classes**
- Applies conditions:
  - Class present?
  - Property enabled?
  - Bean already exists?

✔ Registers **conditional bean definitions**

Example:

- If `DataSource` class exists → register datasource beans
- If `spring.datasource.*` exists → enable DB auto config

> ⚠️ Still no objects created

🔹 **Beans are created ONLY after all configuration and scanning is complete**

**Trigger point**

```java
preInstantiateSingletons()
```

- Create object (constructor)
- Inject dependencies
- Call `@PostConstruct`
- Bean is ready

#### ↳ Follow-up: Is `@PostConstruct` called once or after all beans?

✅ Once per bean
❌ Not after all beans are created

#### ↳ Follow-up: What about @Lazy beans?

- Skipped in preInstantiateSingletons()
- Created later when first requested

#### ↳ Follow-up: What about prototype beans?

- NOT created in preInstantiateSingletons()
- Created every time they are requested

---

### ❓ What is Spring Profile?

**Level:** 🟢 Beginner

### 📝 Answer

A Spring Profile is a way to activate different configurations for different environments (like `dev`, `test`, `qa`, `prod`) without changing code.

1. **Using Profiles with `application.properties`**

**application-dev.properties**

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/devdb
spring.datasource.username=devuser
spring.datasource.password=${DB_PASSWORD}
```

**application-prod.properties**

```properties
spring.datasource.url=jdbc:mysql://prod-server:3306/proddb
spring.datasource.username=produser
spring.datasource.password=${DB_PASSWORD}
```

**Activate Profile**

```properties
spring.profiles.active=dev

# Multiple Active Profiles
spring.profiles.active=prod,cloud
```

If **no profile is active**, Spring uses:

```text
default
```

You can define:

```properties
spring.profiles.default=dev
```

> 📌 **Only `dev` configuration loads**

2. **Using `@Profile` Annotation (Beans Level)**

**Dev Configuration**

```java
@Configuration
@Profile("dev")
public class DevConfig {

    @Bean
    public DataSource dataSource() {
        return new HikariDataSource();
    }
}
```

**Prod Configuration**

```java
@Configuration
@Profile("prod")
public class ProdConfig {

    @Bean
    public DataSource dataSource() {
        return new HikariDataSource();
    }
}
```

> 📌 Only **one DataSource bean** is created based on active profile.

3. **Profile-Specific Beans (Same Interface)**

```java
public interface NotificationService {
    void send(String message);
}
```

**Dev Implementation**

```java
@Service
@Profile("dev")
public class ConsoleNotificationService implements NotificationService {
    public void send(String message) {
        System.out.println("DEV: " + message);
    }
}
```

**Prod Implementation**

```java
@Service
@Profile("prod")
public class EmailNotificationService implements NotificationService {
    public void send(String message) {
        // Send real email
    }
}
```

> 📌 Spring injects the **correct implementation automatically**

#### ↳ Follow-up: Can multiple profiles be active at the same time?

✔️ Yes. Spring loads beans from **all active profiles**.

#### ↳ Follow-up: What happens if two profiles define the same bean?

⚠️ It depends on the bean **names**:

- **Same name** (e.g. both `@Bean dataSource()`): Spring Boot fails at startup with a bean-definition-override error, because overriding is disabled by default.
- **Different names, same type**: both are created, and injecting by type throws `NoUniqueBeanDefinitionException` unless you use `@Primary` or `@Qualifier`.

Best practice: make the profiles mutually exclusive (`@Profile("dev")` vs `@Profile("!dev")`).

#### ↳ Follow-up: Difference between `@Profile` and `@Conditional`?

| `@Profile`        | `@Conditional`     |
| ----------------- | ------------------ |
| Environment-based | Custom logic-based |
| Simple            | More powerful      |

#### ↳ Follow-up: Are profiles evaluated at runtime?

❌ No.
✔️ Profiles are resolved **at application startup**.

#### ↳ Follow-up: Why `@Conditional` Is Used?

- When `@Profile` is not flexible enough
- When bean creation depends on:
  - Environment variables
  - Classpath availability
  - Configuration values
  - Custom runtime checks

```java
// Create a Condition
public class ProdCondition implements Condition {

    @Override
    public boolean matches(
        ConditionContext context,
        AnnotatedTypeMetadata metadata) {

        // works with several active profiles ("prod,cloud"), unlike comparing the property string
        return context.getEnvironment().acceptsProfiles(Profiles.of("prod"));
    }
}

// Use @Conditional
@Configuration
public class AppConfig {

    @Bean
    @Conditional(ProdCondition.class)
    public DataSource prodDataSource() {
        return new HikariDataSource();
    }
}
```

> 📌 Bean is created only if condition returns true

---

### ❓ What is Spring Boot Actuator?

**Level:** 🟢 Beginner

### 📝 Answer

**Spring Boot Actuator** is a production-ready feature of Spring Boot that helps you **monitor, manage, and inspect your application** while it is running.

> Actuator answers How is my application behaving right now?

| Endpoint             | Purpose                      |
| -------------------- | ---------------------------- |
| `/actuator/health`   | Application health           |
| `/actuator/info`     | App metadata                 |
| `/actuator/metrics`  | JVM & custom metrics         |
| `/actuator/env`      | Environment properties       |
| `/actuator/beans`    | Spring beans                 |
| `/actuator/mappings` | Request mappings             |
| `/actuator/loggers`  | Change log levels at runtime |
| `/actuator/shutdown` | Graceful shutdown (optional) |

🔹 Step 1: Add Dependency

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

🔹 Step 2: Enable Endpoints

By default, only `/actuator/health` is exposed over HTTP (`/info` too before Spring Boot 2.5). Expose others explicitly — and protect sensitive ones like `env`, `beans` and `heapdump` with Spring Security.

```properties
# application.properties
management.endpoints.web.exposure.include=health,info,metrics
```

#### ↳ Follow-up: Is Spring Boot Actuator enabled by default in a Spring Boot application?

❌ **No.**

Spring Boot Actuator is **not enabled by default**.

You must add the dependency:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

#### ↳ Follow-up: Difference between Actuator and Logging?

- **Logging** shows what happened.
- **Actuator** shows current system state.

#### ↳ Follow-up: Difference between Actuator and Swagger?

- **Actuator** is for operations & monitoring,
- **Swagger** is for API documentation & testing.

#### ↳ Follow-up: How do you enable only /health and /info endpoints in Spring Boot Actuator?

Configure it in `application.properties`:

```properties
management.endpoints.web.exposure.include=health,info
```

> ⚠️ Don't add `management.endpoints.web.exposure.exclude=*` — **exclude wins over include**, so that would hide every endpoint, including `health`.

![SpringActuator Image](/src/assets/backend/spring-actuator.png)

---

### ❓ What is Spring AOP, Why it was introduced?

**Level:** 🟡 Intermediate

### 📝 Answer

Spring AOP (Aspect-Oriented Programming) is a module of the Spring Framework that helps you **separate cross-cutting concerns** (like logging, security, transactions, monitoring) from your business logic.

> Spring AOP = Clean code + Reusable behavior + Less duplication

| Concept        | Simple Meaning                                       |
| -------------- | ---------------------------------------------------- |
| **Aspect**     | Class containing cross-cutting logic                 |
| **Advice**     | When the logic runs (`@Before`, `@After`, `@Around`) |
| **Join Point** | Method execution point                               |
| **Pointcut**   | Expression to match methods                          |
| **Weaving**    | Applying aspect to target                            |
| **Proxy**      | Wrapper object created by Spring                     |

**Types of Advice**

| Advice Type       | Runs When                      |
| ----------------- | ------------------------------ |
| `@Before`         | Before method execution        |
| `@After`          | After method (finally)         |
| `@AfterReturning` | After successful return        |
| `@AfterThrowing`  | On exception                   |
| `@Around`         | Before & after (most powerful) |

❌ **Without AOP (Logging mixed with business logic)**

```java
@Service
public class OrderService {

    private static final Logger logger = LoggerFactory.getLogger(OrderService.class);

    public void placeOrder() {
        logger.info("placeOrder() started");

        System.out.println("Placing order..."); // Business logic

        logger.info("placeOrder() finished");
    }
}
```

❗ Problems

- Logging code repeated in every method
- Business logic is polluted
- Hard to maintain if logging changes

✅ **With AOP (Clean & Maintainable)**

1. Business Logic (NO logging code)

```java
@Service
public class OrderService {

    public void placeOrder() {
        System.out.println("Placing order...");
    }
}
```

2. Logging Aspect

```java
@Aspect
@Component
public class LoggingAspect {

    private static final Logger logger = LoggerFactory.getLogger(LoggingAspect.class);

    @Around("execution(* com.example.service.*.*(..))")
    public Object logMethod(ProceedingJoinPoint joinPoint) throws Throwable {

        logger.info(joinPoint.getSignature() + " started");

        Object result = joinPoint.proceed(); // calls actual method

        logger.info(joinPoint.getSignature() + " finished");

        return result;
    }
}
```

#### ↳ Follow-up: Can Spring AOP intercept private methods?

No. Spring AOP works through **proxies**, so it only sees calls that go **through the proxy** to a public method (CGLIB proxies can also catch protected/package-visible ones).

Same trap as `@Transactional`: when one method calls another **in the same class** (`this.other()`), the call skips the proxy and no advice runs. Use AspectJ weaving if you really need private methods or self-calls.

#### ↳ Follow-up: Spring AOP vs AspectJ

| Spring AOP          | AspectJ                          |
| ------------------- | -------------------------------- |
| Runtime proxy       | Compile-time / load-time weaving |
| Method-level only   | Fields, constructors, methods    |
| Easy & lightweight  | Powerful but complex             |
| Used in Spring apps | Used for deep instrumentation    |

---

### ❓ What is Spring Modular Design?

**Level:** 🟡 Intermediate

### 📝 Answer

![ModularDesign Image](/src/assets/backend/spring-modular-design.png)

**Spring Modular Design** means the Spring Framework is built as a collection of independent, loosely coupled modules, where each module solves a specific concern (core container, web, data access, security, etc.).

> 👉 You only include what you need, keeping applications lightweight, maintainable, and scalable.

| Types                                | Responsibilities                                                        |
| ------------------------------------ | ----------------------------------------------------------------------- |
| **Spring Core Container**            | IoC Container, Bean lifecycle, Dependency Injection, Configuration Mgmt |
| **Spring Data Access / Integration** | JDBC, ORM (Hibernate, JPA), Transactions, Spring Data JPA               |
| **Spring Web Layer**                 | Spring MVC, Spring WebFlux (Reactive)                                   |
| **Spring Security**                  | Authentication, Authorization, CSRF protection, OAuth2, JWT             |
| **Spring AOP**                       | Logging, Security, Transactions, Auditing                               |

---

## Other Spring Concepts

### ❓ Spring HATEOAS

**Level:** 🟡 Intermediate

### 📝 Answer

**Problem before:**

- REST APIs returned **only data**
- Client didn’t know **next actions / URLs**

✅ What it Solves

- Adds **hypermedia links**
- Makes API **self-discoverable**

🔁 What was used before

- Plain REST + hardcoded URLs

💡 Example

```java
EntityModel<User> model = EntityModel.of(user);
model.add(linkTo(methodOn(UserController.class).getAll()).withRel("all-users"));
```

🧠 In Short

> HATEOAS adds links to REST responses so clients know what to do next.

---

### ❓ Thymeleaf

**Level:** 🟡 Intermediate

### 📝 Answer

**Problem before:**

- JSP had poor Spring integration
- Not HTML-friendly

✅ What it Solves

- **Server-side HTML rendering**
- Works naturally with Spring MVC

🔁 What was used before

- JSP, Velocity, FreeMarker

💡 Example

```html
<p th:text="${user.name}"></p>
```

```java
model.addAttribute("user", user);
```

🧠 In Short

> Thymeleaf is a server-side template engine used to render dynamic HTML in Spring Boot.

---

### ❓ application.properties vs application.yml?

**Level:** 🟡 Intermediate

### 📝 Answer

Both are used to **configure Spring Boot applications** (DB config, server port, logging, etc.).

| application.properties      | application.yml          |
| --------------------------- | ------------------------ |
| Key = value format          | YAML (indentation-based) |
| Easy for small configs      | Best for complex configs |
| Less readable for hierarchy | Very readable & clean    |
| No indentation              | Indentation is mandatory |

Spring Boot supports **both**, but **YAML is preferred** for large projects.

**Example**

application.properties

```properties
server.port=8081
spring.datasource.url=jdbc:mysql://localhost:3306/testdb
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}
```

application.yml

```yaml
server:
  port: 8081

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/testdb
    username: root
    password: ${DB_PASSWORD}
```

> prefer `application.yml` for readability when configs grow.

---

### ❓ What Unit Testing technique you used in Java and Spring?

**Level:** 🟡 Intermediate

### 📝 Answer

**Tools Used**

- **JUnit 5** → Testing framework
- **Mockito** → Mock dependencies
- **Spring Boot Test** → Integration testing

**Unit Testing (Service Layer Example)**

Service Class

```java
@Service
public class UserService {

    public String getUserName() {
        return "Dev";
    }
}
```

Unit Test

```java
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @InjectMocks
    private UserService userService;

    @Test
    void testGetUserName() {
        assertEquals("Dev", userService.getUserName());
    }
}
```

**Mocking Dependencies (Real-world Example)**

```java
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void testCreateOrder() {
        when(orderRepository.save(any()))
            .thenReturn(new Order(1L));

        Order order = orderService.createOrder(new Order());

        assertNotNull(order);
    }
}
```

**Spring Boot Integration Test**

```java
@SpringBootTest
class UserControllerTest {

    @Autowired
    private UserController controller;

    @Test
    void contextLoads() {
        assertNotNull(controller);
    }
}
```

> Write unit tests with Mockito and integration tests using `@SpringBootTest`.

---


## Spring Boot Essentials (Intermediate)

### ❓ How does Spring Boot auto-configuration work?

### 📝 Answer

**Auto-configuration** creates sensible beans for you, based on **what's on the classpath** and **what you've already defined**.

Add `spring-boot-starter-data-jpa` + a PostgreSQL driver → you get a `DataSource`, an `EntityManagerFactory` and a `TransactionManager` without writing any config.

**How:**
1. `@EnableAutoConfiguration` (inside `@SpringBootApplication`) loads the list of auto-configuration classes from
   `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` in each starter JAR.
2. Each class is guarded by **conditions**, so it only applies when it makes sense:

| Condition | Applies when |
|---|---|
| `@ConditionalOnClass(DataSource.class)` | the class is on the classpath |
| `@ConditionalOnMissingBean` | **you haven't** defined your own bean |
| `@ConditionalOnProperty("app.cache.enabled")` | a property is set |
| `@ConditionalOnWebApplication` | it's a web app |

```java
@AutoConfiguration
@ConditionalOnClass(ObjectMapper.class)
class JacksonAutoConfiguration {
  @Bean
  @ConditionalOnMissingBean          // your own ObjectMapper bean wins
  ObjectMapper objectMapper() { return new ObjectMapper(); }
}
```

**Your bean always wins** — define it and the auto-configured one backs off.

#### ↳ Follow-up: How do you see what was auto-configured?

↪ Run with `--debug` (prints the conditions report) or open `/actuator/conditions`.

#### ↳ Follow-up: How do you turn one off?

↪ `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)` or `spring.autoconfigure.exclude` in properties.

---

### ❓ What does `@SpringBootApplication` do?

### 📝 Answer

It's three annotations in one:

| Part | Does |
|---|---|
| `@SpringBootConfiguration` | marks the class as a configuration class (a special `@Configuration`) |
| `@EnableAutoConfiguration` | turns on auto-configuration |
| `@ComponentScan` | finds `@Component`, `@Service`, `@Repository`, `@Controller` in **this package and below** |

```java
@SpringBootApplication
public class ShopApplication {
  public static void main(String[] args) {
    SpringApplication.run(ShopApplication.class, args);   // start the context + embedded server
  }
}
```

`SpringApplication.run` creates the `ApplicationContext`, loads properties, runs auto-configuration, creates beans, and starts the embedded Tomcat.

#### ↳ Follow-up: Why put the main class in the root package?

↪ Component scanning starts from its package. Classes in a sibling package (e.g. `com.other`) won't be found.

---

### ❓ Explain the Spring MVC request flow (DispatcherServlet).

### 📝 Answer

Every HTTP request goes through one **front controller**, the `DispatcherServlet`.

```mermaid
sequenceDiagram
  participant C as Client
  participant F as Filters (security, CORS)
  participant D as DispatcherServlet
  participant HM as HandlerMapping
  participant I as Interceptors
  participant Ctl as @RestController
  participant MC as HttpMessageConverter (Jackson)
  C->>F: GET /api/users/7
  F->>D: request
  D->>HM: which method handles this?
  HM-->>D: UserController.get(Long)
  D->>I: preHandle()
  D->>Ctl: get(7) — args resolved (@PathVariable, @RequestBody…)
  Ctl-->>D: UserDto
  D->>MC: convert to JSON
  D->>I: postHandle / afterCompletion
  D-->>C: 200 OK + JSON
```

1. **Filters** run first (servlet level — Spring Security lives here).
2. `DispatcherServlet` asks **HandlerMapping** which controller method matches the URL and HTTP method.
3. **Interceptors** `preHandle` run.
4. **Argument resolvers** build the parameters (`@PathVariable`, `@RequestParam`, `@RequestBody` + validation).
5. The controller runs.
6. **Message converters** (Jackson) turn the return value into JSON.
7. Exceptions go to `@ExceptionHandler` / `@RestControllerAdvice`.

#### ↳ Follow-up: Filter vs interceptor?

↪ Filters are servlet-level and see every request (even non-Spring ones). Interceptors are Spring MVC-level and know which controller method will run.

---

### ❓ Constructor injection vs field injection — which is better?

### 📝 Answer

```java
// ❌ Field injection
@Service
class OrderService {
  @Autowired private PaymentClient payments;
}

// ✅ Constructor injection
@Service
class OrderService {
  private final PaymentClient payments;
  OrderService(PaymentClient payments) { this.payments = payments; }   // @Autowired optional with one constructor
}
```

| | Constructor | Field |
|---|---|---|
| Fields can be `final` (immutable) | ✅ | ❌ |
| Easy unit test (`new OrderService(mock)`) | ✅ | ❌ needs reflection / Spring |
| Missing dependency | fails at startup | `NullPointerException` later |
| Hidden dependencies | ❌ visible in the constructor | ✅ hidden |
| Too many dependencies | obvious (long constructor = class does too much) | hidden |

**Setter injection** is for **optional** dependencies only.

#### ↳ Follow-up: How does constructor injection reveal circular dependencies?

↪ A needs B in its constructor and B needs A → Spring can't create either and fails at startup, forcing you to fix the design.

---

### ❓ `@Component` vs `@Bean` — what's the difference?

### 📝 Answer

| | `@Component` (and `@Service`, …) | `@Bean` |
|---|---|---|
| Placed on | **your class** | a **method** in a `@Configuration` class |
| Found by | component scanning | Spring calling the method |
| Use for | classes you wrote | **third-party classes** you can't annotate, or beans needing custom setup |
| Control over creation | Spring calls the constructor | you write the creation code |

```java
@Service                                   // your own class
class InvoiceService { … }

@Configuration
class HttpConfig {
  @Bean                                    // third-party class
  RestClient paymentClient(@Value("${payment.url}") String url) {
    return RestClient.builder().baseUrl(url).build();
  }
}
```

#### ↳ Follow-up: Why must `@Bean` methods be in a `@Configuration` class?

↪ In a `@Configuration` class Spring proxies the methods, so calling one `@Bean` method from another returns the **same singleton** instead of creating a new object.

---

### ❓ `@Primary` vs `@Qualifier` — what's the difference?

**Level:** 🟡 Intermediate

### 📝 Answer

Both solve "two beans of the same type — which one do I inject?"

- **`@Primary`** — set on a **bean**: "use me by default".
- **`@Qualifier("name")`** — set at the **injection point**: "I want exactly this one". It wins over `@Primary`.

```java
@Bean @Primary PaymentProvider cardProvider() { ... }
@Bean PaymentProvider upiProvider() { ... }

OrderService(PaymentProvider p) { ... }                                  // gets cardProvider
RefundService(@Qualifier("upiProvider") PaymentProvider p) { ... }       // gets upiProvider
```

| | `@Primary` | `@Qualifier` |
|---|---|---|
| Placed on | the bean | the injection point (also on the bean as a label) |
| Decides | the default | a specific choice |
| Priority | lower | higher |

**Rule of thumb:** one obvious default → `@Primary`; specific consumers → `@Qualifier`; need all of them → inject `List<PaymentProvider>`.

#### ↳ Follow-up: What if neither is used and two beans match?

↪ Spring tries to match the parameter name to a bean name; if that fails, startup stops with `NoUniqueBeanDefinitionException`.

---

### ❓ `@Async` vs `CompletableFuture` — what's the difference?

**Level:** 🟡 Intermediate

### 📝 Answer

- **`@Async`** — a **Spring annotation**: the proxy runs the method on a Spring-managed `TaskExecutor`. Declarative, needs `@EnableAsync`, works only through the proxy.
- **`CompletableFuture`** — a **Java class** for async results: you start tasks (`supplyAsync`) and chain/combine them (`thenApply`, `thenCombine`, `allOf`).

They work together: an `@Async` method usually **returns** a `CompletableFuture`.

```java
@Async
public CompletableFuture<Price> price(long id) { return CompletableFuture.completedFuture(client.price(id)); }

CompletableFuture.allOf(priceF, stockF).join();      // combine results
```

| | `@Async` | `CompletableFuture` |
|---|---|---|
| What | annotation (AOP) | Java API |
| Thread pool | Spring `TaskExecutor` (configurable bean) | `ForkJoinPool.commonPool()` unless you pass an executor |
| Composition | none by itself | rich chaining, combining, error handling |
| Pitfalls | self-invocation, `void` exceptions lost | blocking `join()` on request threads, common pool misuse |

**Rule of thumb:** "run this service method in the background" → `@Async`; "run several things in parallel and combine results" → `CompletableFuture` (with your own executor).

#### ↳ Follow-up: Does the security context or transaction carry over to an `@Async` thread?

↪ No. The transaction never does; the security context only if you configure `DelegatingSecurityContextAsyncTaskExecutor` or a task decorator.

---

### ❓ Spring MVC vs Spring WebFlux — what's the difference?

**Level:** 🔴 Advanced

### 📝 Answer

- **Spring MVC** — servlet stack (Tomcat). **One thread per request**; the thread blocks while waiting for the database or HTTP calls.
- **WebFlux** — reactive stack (Netty). A **few event-loop threads** serve many requests; nothing may block; code returns `Mono`/`Flux`.

| | Spring MVC | Spring WebFlux |
|---|---|---|
| Model | blocking, imperative | non-blocking, reactive |
| Server | Tomcat/Jetty (servlet) | Netty (or servlet in async mode) |
| Return types | objects, `ResponseEntity` | `Mono<T>`, `Flux<T>` |
| Data access | JDBC, JPA | R2DBC, reactive Mongo/Redis drivers |
| Debugging | simple stack traces | harder (async chains) |
| Best for | most CRUD apps, JPA | streaming, many slow I/O calls, gateways |

**Java 21 note:** Spring MVC with **virtual threads** (`spring.threads.virtual.enabled=true`) gives much of WebFlux's scalability with ordinary blocking code.

**Rule of thumb:** default to MVC (+ virtual threads); choose WebFlux for streaming/back-pressure needs or an all-reactive stack. Never mix JPA (blocking) into WebFlux event loops.

#### ↳ Follow-up: Can you use WebClient in a Spring MVC app?

↪ Yes — it's a common choice for calling other services, though `RestClient` is simpler when you just block for the result.

---
