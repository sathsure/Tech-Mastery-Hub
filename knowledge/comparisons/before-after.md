# Before and after in a checkout app

Follow order 42 through three layers. Angular displays the receipt, Spring handles the request, and Java code saves the order. Change one layer at a time. Keep the same test order so you can tell whether the behavior changed.

## Java before and after

### javax to jakarta

**Before** a Java EE application used `import javax.persistence.Entity;` to mark a class for database storage.

**After** Jakarta EE 9 moved this API to `import jakarta.persistence.Entity;`. The annotation still tells the persistence provider which class represents stored data.

| Before | After | Where you use it |
|---|---|---|
| `javax.persistence.Id` | `jakarta.persistence.Id` | Mark the order's primary key |
| `javax.validation.constraints.NotNull` | `jakarta.validation.constraints.NotNull` | Reject a missing value during validation |
| `javax.servlet.http.HttpServletRequest` | `jakarta.servlet.http.HttpServletRequest` | Read a web request |
| `javax.jms.Message` | `jakarta.jms.Message` | Carry an event to a worker |
| `javax.sql.DataSource` | `javax.sql.DataSource` | Get a database connection through Java SE |

**Why keep some javax imports?** Java SE still owns packages such as [javax.sql](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html). A global replacement would break them. Match the affected imports, dependencies and server versions together. See the [Spring Boot migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide).

**Check yourself.** Which imports change when an order repository uses both Entity and DataSource? Change Entity. Leave DataSource alone. Save and reload order 42 to check the mapping.

### Java records

**Before** a small response class needed fields, a constructor and getters. For example, callers read `receipt.getId()`.

**After** a [Java record](https://docs.oracle.com/en/java/javase/17/language/records.html) can describe the response in one line on Java 16 or later.

```java
record Receipt(long id, String status) {}
```

Read the number with `receipt.id()`. The compiler supplies the constructor, accessors and value comparisons. This is an optional choice for carrying data. Keep a regular class for a mutable JPA entity.

**Try it.** Create `new Receipt(42, "PAID")`. What does `status()` return on that receipt? It returns `"PAID"`.

## Spring before and after

### Spring Boot 2 to 3

**Before** a Boot 2.7 checkout service could use Java 8 and `javax.validation.Valid` on an incoming order.

**After** Boot 3.0 requires Java 17 or higher and Spring Framework 6. Change the validation import to `jakarta.validation.Valid`. The controller still uses `@Valid` to trigger validation.

1. Start from a working Boot 2.7 build. Run its tests on Java 17.
2. Upgrade the Boot parent or dependency management and check third-party libraries for Jakarta support.
3. Migrate affected imports. Keep `javax.sql.DataSource`.
4. With validation configured and a required field marked `@NotNull`, send an order missing that field. Expect HTTP 400 and no saved row. Then send a valid order and check the saved row.

Read the [Boot 3.0 migration checklist](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide) for this specific version transition.

### Spring Security configuration

**Before** extend `WebSecurityConfigurerAdapter` and override `configure(HttpSecurity http)` to set access rules.

**After** publish a `SecurityFilterChain` bean. Spring Security uses it to check requests before they reach the controller. Here is a Spring Security 6 example inside a configuration class with login already configured.

```java
@Bean
SecurityFilterChain accessRules(HttpSecurity http) throws Exception {
    http.authorizeHttpRequests(rules -> rules
        .requestMatchers("/refunds/**").hasRole("ADMIN")
        .anyRequest().authenticated());
    return http.build();
}
```

**Test it.** An authenticated shopper should receive HTTP 403 for a protected refund page. A signed-in administrator with `ROLE_ADMIN` should pass the role check. See [Spring's configuration examples](https://spring.io/blog/2022/02/21/spring-security-without-the-websecurityconfigureradapter/).

## Angular before and after

### Angular control flow

**Before** show a confirmation with `<p *ngIf="paid">Paid</p>`.

**After** Angular 17 introduced built-in blocks. You can write `@if (paid) { <p>Paid</p> }`. Both versions show the message when paid is true.

For a list, use a stable ID so Angular can recognize a row after sorting.

```html
<!-- Before -->
<li *ngFor="let item of items">{{ item.name }}</li>

<!-- After -->
@for (item of items; track item.id) {
  <li>{{ item.name }}</li>
}
```

**Try it.** Sort two items with different IDs but the same name. Why track the ID? A name can repeat. See [Angular control flow migration](https://angular.dev/reference/migrations/control-flow).

### Angular standalone components

**Before** an NgModule declares the receipt component and imports the features its template needs.

**After** a standalone component imports its own dependencies. For example, put `imports: [CurrencyPipe]` in a standalone component's metadata to format the total with `{{ total | currency }}`. Import CurrencyPipe from `@angular/common` in TypeScript too.

You can migrate one feature at a time. Check that the receipt route opens and the currency still renders. Follow the [standalone migration steps](https://angular.dev/reference/migrations/standalone).

### Angular signal inputs

**Before** declare `@Input() total = 0;` and show `{{ total }}`.

**After** import `input` from `@angular/core`, declare `readonly total = input(0);` and show `{{ total() }}`. The parentheses read the signal's current value. The parent still binds `[total]="cartTotal"`.

This is an optional change for a supported Angular version. Change the parent total from 20 to 30 and check the receipt updates. See [Angular signal inputs](https://angular.dev/reference/migrations/signal-inputs).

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
