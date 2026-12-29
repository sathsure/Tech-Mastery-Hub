# Before and after in a checkout app

Follow order 42 through three layers. Angular displays the receipt, Spring handles the request, and Java code saves the order. Change one layer at a time. Keep the same test order so you can tell whether the behavior changed.

## Java before and after

### javax to jakarta

**Why the name changed** Java EE moved from Oracle to the Eclipse Foundation and became Jakarta EE. The [agreement with Oracle](https://blogs.eclipse.org/post/mike-milinkovich/update-jakarta-ee-rights-java-trademarks) did not allow Eclipse to evolve the existing `javax` packages. Jakarta EE 8 kept the old names. Jakarta EE 9 switched the enterprise APIs to `jakarta` so they could evolve. Upgrading your JDK alone does not trigger this change.

**Before** Java EE 8 and Jakarta EE 8

```java
import javax.persistence.Entity;
```

**After** Jakarta EE 9+

```java
import jakarta.persistence.Entity;
```

**Same purpose** `@Entity` still marks a class for database storage. Change the import and the persistence library together.

| Before | After | Where you use it |
|---|---|---|
| `javax.persistence.Id` | `jakarta.persistence.Id` | Mark the order's primary key |
| `javax.validation.constraints.NotNull` | `jakarta.validation.constraints.NotNull` | Reject a missing value during validation |
| `javax.servlet.http.HttpServletRequest` | `jakarta.servlet.http.HttpServletRequest` | Read a web request |
| `javax.jms.Message` | `jakarta.jms.Message` | Carry an event to a worker |
| `javax.sql.DataSource` | `javax.sql.DataSource` | Get a database connection through Java SE |

**Why keep some javax imports?** Java SE still owns packages such as [javax.sql](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html). A global replacement would break them. Match the affected imports, dependencies and server versions together. See the [Spring Boot migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide).

### Java records

**Before** Java 8 class with getters

```java
class Receipt {
    private final long id;
    private final String status;

    Receipt(long id, String status) {
        this.id = id;
        this.status = status;
    }

    long getId() { return id; }
    String getStatus() { return status; }
}
// receipt.getId()
```

**After** Java 16+ record

```java
record Receipt(long id, String status) {}
// receipt.id()
```

**Why** A receipt carries data. A [record](https://openjdk.org/jeps/395) generates the constructor, accessors, `equals`, `hashCode` and `toString`. The class above only defines the constructor and getters. Its default equality compares object identity.

**Example** For `new Receipt(42, "PAID")`, `status()` returns `"PAID"`. Keep a class if fields must be reassigned. A record does not freeze objects stored in its fields.

### Imperative loops to functional streams

**Before** Java 7 loop

```java
int total = 0;
for (Order order : orders) {
    if (order.isPaid()) {
        total += order.getCents();
    }
}
```

**After** Java 8+ streams

```java
int total = orders.stream()
    .filter(Order::isPaid)
    .mapToInt(Order::getCents)
    .sum();
```

**Why** The loop tells Java how to update a running total. The [stream](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html) names three steps. Keep paid orders, take their prices in cents, then add them.

**Example** Paid orders of 200 and 300 cents plus an unpaid order of 100 give **500 cents** either way. A loop is still handy when you need an early `break`.

### Collecting a stream into a list

**Before** Java 8 collector

```java
List<String> names = users.stream()
    .map(User::getName)
    .collect(Collectors.toList());
```

**After** Java 16+ shortcut

```java
List<String> names = users.stream()
    .map(User::getName)
    .toList();
```

**Why** [Stream.toList()](https://docs.oracle.com/en/java/javase/16/docs/api/java.base/java/util/stream/Stream.html#toList()) removes the collector call when you just want a list.

**Example** The new list is unmodifiable. The old collector makes no mutability guarantee. For a list you can edit, use `collect(Collectors.toCollection(ArrayList::new))`.

### Switch statements to expressions

**Before** Java 8 switch

```java
String label;
switch (status) {
    case "PAID":
        label = "Ship";
        break;
    default:
        label = "Wait";
}
```

**After** Java 14+ switch expression

```java
String label = switch (status) {
    case "PAID" -> "Ship";
    default -> "Wait";
};
```

**Why** A [switch expression](https://openjdk.org/jeps/361) produces a value. Each arrow selects one branch without a separate `break`.

**Example** For `"PAID"` both versions produce `"Ship"`. The compiler checks that the expression covers every possible case.

### Type checks without a manual cast

**Before** Java 8 cast

```java
if (value instanceof String) {
    String text = (String) value;
    System.out.println(text.length());
}
```

**After** Java 16+ pattern matching

```java
if (value instanceof String text) {
    System.out.println(text.length());
}
```

**Why** [Pattern matching](https://openjdk.org/jeps/394) gives the checked value a name. Java knows it is a string inside the successful branch.

**Example** `"PAID"` prints `4`. A number or `null` skips the branch.

### Anonymous classes to lambdas

**Before** Java 7 anonymous class

```java
Runnable job = new Runnable() {
    @Override public void run() {
        sendReceipt();
    }
};
```

**After** Java 8+ lambda

```java
Runnable job = () -> sendReceipt();
```

**Why** `Runnable` has one abstract method. Java can infer which method the lambda implements, so the class wrapper disappears.

**Example** Both snippets define work. Calling `job.run()` runs it on the current thread. Neither snippet starts a new thread.

### Reading a record with a pattern

**Before** Java 17 accessors

```java
if (value instanceof Receipt receipt) {
    long id = receipt.id();
    String status = receipt.status();
    System.out.println(id + " " + status);
}
```

**After** Java 21+ record pattern

```java
if (value instanceof Receipt(long id, String status)) {
    System.out.println(id + " " + status);
}
```

**Why** A [record pattern](https://docs.oracle.com/en/java/javase/21/language/record-patterns.html) checks the type and names the components in one step.

**Example** With `record Receipt(long id, String status) {}`, both versions print `42 PAID` for `new Receipt(42, "PAID")`.

### Reading the last list item

**Before** Java 17 index calculation

```java
String latest = events.get(events.size() - 1);
```

**After** Java 21+ list method

```java
String latest = events.getLast();
```

**Why** [List.getLast()](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#getLast()) says which item you want without calculating its position.

**Example** For `List.of("CREATED", "PAID")` both return `"PAID"`. Check `isEmpty()` first if the list can be empty. The old call throws `IndexOutOfBoundsException` on an empty list and the new one throws `NoSuchElementException`.

### A smaller main method for a simple program

**Before** Java 17 class

```java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Order 42");
    }
}
```

**After** Java 25+ compact source file

```java
void main() {
    IO.println("Order 42");
}
```

**Why** For small programs, a [compact source file](https://docs.oracle.com/en/java/javase/25/language/compact-source-files-instance-main-methods.html) lets Java supply the surrounding class. You can omit unused arguments.

**Example** Save either version as `Hello.java` and run `java Hello.java` on JDK 25. Both print `Order 42`. The traditional entry point still works for packaged applications.

## Spring before and after

### Spring Boot 2 to 3

**Before** Spring Boot 2.7 on Java 8

```java
import javax.validation.Valid;
```

**After** Spring Boot 3.0 on Java 17+

```java
import jakarta.validation.Valid;
```

**Why** Boot 3 uses Spring Framework 6 and Jakarta APIs. The controller still uses `@Valid` to trigger validation.

1. Start from a working Boot 2.7 build. Run its tests on Java 17.
2. Upgrade the Boot parent or dependency management and check third-party libraries for Jakarta support.
3. Migrate affected imports. Keep `javax.sql.DataSource`.
4. With validation configured and a required field marked `@NotNull`, send an order missing that field. Expect HTTP 400 and no saved row. Then send a valid order and check the saved row.

Read the [Boot 3.0 migration checklist](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide) for this specific version transition.

### Spring Security configuration

**Before** Spring Security 5.6 adapter

```java
// In a WebSecurityConfigurerAdapter
@Override
protected void configure(HttpSecurity http)
        throws Exception {
    http.authorizeRequests()
        .antMatchers("/refunds/**")
        .hasRole("ADMIN")
        .anyRequest().authenticated();
}
```

**After** Spring Security 6 bean

```java
@Bean
SecurityFilterChain rules(HttpSecurity http)
        throws Exception {
    http.authorizeHttpRequests(auth -> auth
        .requestMatchers("/refunds/**")
        .hasRole("ADMIN")
        .anyRequest().authenticated());
    return http.build();
}
```

**Why** A bean lets you configure the chain without extending a framework class. These examples show the access rules only. Configure authentication separately.

**Example** An authenticated shopper should receive HTTP 403 for a protected refund page. A signed-in administrator with `ROLE_ADMIN` should pass the role check. See [Spring's configuration examples](https://spring.io/blog/2022/02/21/spring-security-without-the-websecurityconfigureradapter/).

### Constructor injection with one constructor

**Before** Spring Framework 4.2

```java
@Service
class Checkout {
    private final Orders orders;
    @Autowired
    Checkout(Orders orders) {
        this.orders = orders;
    }
}
```

**After** Spring Framework 4.3+

```java
@Service
class Checkout {
    private final Orders orders;
    Checkout(Orders orders) {
        this.orders = orders;
    }
}
```

**Why** With only one constructor, Spring can select it without `@Autowired`. The dependency is still required.

**Example** Register one `Orders` bean. If there are several candidates, specify which one to inject.

## Angular before and after

### Angular standalone components

**Before** Angular 13 module

```typescript
@Component({
  template: '{{ total | currency }}'
})
class Receipt { total = 40; }

@NgModule({
  declarations: [Receipt],
  imports: [CommonModule]
})
class ReceiptModule {}
```

**After** Angular 15 standalone component

```typescript
@Component({
  standalone: true,
  imports: [CurrencyPipe],
  template: '{{ total | currency }}'
})
class Receipt { total = 40; }
```

**Why** The receipt lists its own template dependencies. Import `CurrencyPipe` from `@angular/common`. No separate module is needed for this component.

You can migrate one feature at a time. Check that the receipt route opens and the currency still renders. Follow the [standalone migration steps](https://angular.dev/reference/migrations/standalone).

### Angular control flow

**Before** Angular 16 template

```html
<p *ngIf="paid">Paid</p>
<li *ngFor="let item of items">{{ item.name }}</li>
```

**After** Angular 17+ template

```html
@if (paid) { <p>Paid</p> }
@for (item of items; track item.id) {
  <li>{{ item.name }}</li>
}
```

**Why** [Built-in blocks](https://angular.dev/reference/migrations/control-flow) remove the need to import directives for these conditions and loops.

**Example** Two notebooks can share a name. Tracking a unique ID lets Angular keep the right row when the order changes.

### Angular signal inputs

**Before** Angular 16 input

```typescript
@Input() total = 0;
// Template: {{ total }}
```

**After** Angular 19+ stable signal input

```typescript
readonly total = input(0);
// Template: {{ total() }}
```

**Why** A [signal input](https://angular.dev/reference/migrations/signal-inputs) lets Angular track reads of the current value. Import `input` from `@angular/core`.

**Example** The parent still uses `[total]="cartTotal"`. A change from 20 to 30 updates the displayed total. `@Input` remains a valid choice.

## Upgrade tools

### Dependency convergence

**Before** two libraries indirectly bring in different versions of the same dependency. The app builds but may fail when a method is missing at runtime.

**After** inspect `mvn dependency:tree` and configure [Maven Enforcer's dependency convergence rule](https://maven.apache.org/enforcer/enforcer-rules/dependencyConvergence.html) to flag version conflicts during the build. Check compatibility before aligning versions with dependency management.

### japicmp

**Before** you publish an updated shared Java library and another team's checkout app breaks.

**After** compare the old and new JAR files with [japicmp](https://github.com/siom79/japicmp) before release. A removed public method is a clue to test existing callers.

### angular-eslint

**Before** every reviewer checks Angular template conventions by hand.

**After** [angular-eslint](https://github.com/angular-eslint/angular-eslint) can run agreed checks on templates and TypeScript. Use the [Angular update guide](https://angular.dev/update-guide) to plan version changes, then run lint, build and browser tests.

### CycloneDX

**Before** support has to guess which library versions shipped in a release.

**After** generate a software bill of materials (SBOM) in [CycloneDX](https://cyclonedx.org/) format and archive it with that release. It lists components so you can identify which builds contain a given version.


## JavaScript before and after

### Checking nested properties

**Before** ES2015 guard

```javascript
const city = user && user.address
    ? user.address.city : undefined;
```

**After** ES2020 optional chaining

```javascript
const city = user?.address?.city;
```

**Why** Optional chaining stops at a missing user or address without repeating every property.

**Example** For an object with no address, both return `undefined`. Use `city ?? "Unknown"` for a display fallback.



## TypeScript before and after

### Reading optional data

**Before** TypeScript 3.6

```typescript
const count = cart && cart.items
    ? cart.items.length : 0;
```

**After** TypeScript 3.7+

```typescript
const count = cart?.items?.length ?? 0;
```

**Why** The optional chain safely reads the length. `??` supplies a default only for `null` or `undefined`.

**Example** A missing cart and an empty cart both display `0`.



## Python before and after

### Building a filtered list

**Before** Explicit loop

```python
paid = []
for order in orders:
    if order.paid:
        paid.append(order.id)
```

**After** List comprehension

```python
paid = [o.id for o in orders if o.paid]
```

**Why** A comprehension keeps the output and filter together. Both forms are current Python.

**Example** Paid order 42 and unpaid order 43 give `[42]`. Use a loop if each step also needs logging or error handling.



## React before and after

### Updating state from its previous value

**Before** Class component

```jsx
this.setState(prev => ({
  count: prev.count + 1
}));
```

**After** React 16.8+ function component

```jsx
const [count, setCount] = useState(0);
// Inside the click handler:
setCount(prev => prev + 1);
```

**Why** The hook keeps a single value in a function component. Import `useState` from React and call it at the component top level.

**Example** Two queued increments starting at 0 give 2. Each updater receives the pending value.



## database/sql before and after

### Filtering groups in SQL

**Before** Nested query

```sql
SELECT * FROM (
  SELECT customer_id, COUNT(*) AS orders
  FROM orders GROUP BY customer_id
) AS totals WHERE orders > 1;
```

**After** Direct group filter

```sql
SELECT customer_id, COUNT(*) AS orders
FROM orders GROUP BY customer_id
HAVING COUNT(*) > 1;
```

**Why** `HAVING` filters groups after counting. Both queries are valid today.

**Example** If Ana placed two orders and Leo placed one, only Ana appears. Use `WHERE` before grouping to count only paid orders.



## Git before and after

### Creating a branch

**Before** Git 2.22

```bash
git checkout -b fix-cart
```

**After** Git 2.23+

```bash
git switch -c fix-cart
```

**Why** The new command is dedicated to changing branches. The older checkout command also restores files.

**Example** Both create and select `fix-cart` from the current commit. Neither publishes the branch.



## CSS before and after

### Centering a single child

**Before** Flex layout

```css
.panel {
  display: flex;
  align-items: center;
  justify-content: center;
}
```

**After** Grid layout

```css
.panel {
  display: grid;
  place-items: center;
}
```

**Why** For a single child, `place-items` centers it along both grid axes. Both layouts are current.

**Example** Give the panel a height to see vertical centering. For multiple children the layouts behave differently.



## HTML before and after

### Native expandable details

**Before** Hand-built toggle

```html
<button aria-expanded="false"
  aria-controls="cost">Shipping</button>
<p hidden id="cost">Free</p>
<!-- Script must toggle hidden and aria-expanded -->
```

**After** Native disclosure

```html
<details>
  <summary>Shipping</summary>
  Free
</details>
```

**Why** The browser handles the toggle, keyboard interaction and expanded state for you.

**Example** Open Shipping with Enter to reveal the delivery price.



## RxJS before and after

### Combining consecutive transformations

**Before** Two map operators

```typescript
prices$.pipe(
  map(cents => cents / 100),
  map(amount => amount.toFixed(2))
);
```

**After** One transformation

```typescript
prices$.pipe(
  map(cents => (cents / 100).toFixed(2))
);
```

**Why** Combine adjacent pure transformations if the intermediate value is never reused.

**Example** An emission of 250 becomes the string `"2.50"`. Keep separate steps if that makes the conversion clearer.



## Nodejs before and after

### Reading a file with promises

**Before** Callback style

```javascript
const fs = require("node:fs");
fs.readFile("order.txt", "utf8", (err, text) => {
  if (err) return console.error(err);
  console.log(text);
});
```

**After** Async function

```javascript
const fs = require("node:fs/promises");
async function show() {
  console.log(await fs.readFile("order.txt", "utf8"));
}
show().catch(console.error);
```

**Why** `await` makes a sequence of dependent reads easier to follow. Both forms let other requests run during the read.

**Example** If the file is missing, the callback receives an error and the promise rejects.



## Testing before and after

### Grouping similar test cases

**Before** JUnit 4

```java
@Test public void zero() {
    assertFalse(valid(0));
}
@Test public void negative() {
    assertFalse(valid(-1));
}
```

**After** JUnit Jupiter

```java
@ParameterizedTest
@ValueSource(ints = {0, -1})
void rejectsInvalidQuantity(int quantity) {
    assertFalse(valid(quantity));
}
```

**Why** A parameterized test runs one assertion separately for each input. Include `junit-jupiter-params`.

**Example** If -1 is accepted by mistake, its invocation fails separately from zero.



## DevOps before and after

### Starting a Compose stack

**Before** Compose v1

```bash
docker-compose up -d
```

**After** Compose v2

```bash
docker compose up -d
```

**Why** Compose v2 runs as a Docker CLI plugin. The space matters in shell scripts.

**Example** Run `docker compose ps` in the project directory to check the services.



## Linux before and after

### Finding matching lines

**Before** Extra process

```bash
cat app.log | grep -F "order 42"
```

**After** Read the file directly

```bash
grep -F "order 42" app.log
```

**Why** `grep` accepts a filename. The pipe and extra process add no value here.

**Example** Both print lines containing the literal text `order 42`.



## Spring-security before and after

### Enabling method security

**Before** Spring Security 5.5

```java
@EnableGlobalMethodSecurity(prePostEnabled = true)
class MethodConfig {}
```

**After** Spring Security 5.6+

```java
@EnableMethodSecurity
class MethodConfig {}
```

**Why** The newer annotation enables pre and post annotations by default. Register this configuration with Spring.

**Example** A proxied method using `@PreAuthorize` still needs its access rule. Check any separate `@Secured` settings during migration.
