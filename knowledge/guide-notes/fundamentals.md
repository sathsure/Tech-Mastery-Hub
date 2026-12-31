# Developer fundamentals

## Web & APIs

### What does localhost mean?
<!-- localhost | localhost, loopback, localhost ports, 127.0.0.1, what is localhost, local host -->
`localhost` means “this device.” Think of a building address and room number: `localhost` is this computer, and port `4200` is the app’s room.

1. **Address** — `localhost` resolves to a private loopback address.
2. **Port** — `:4200` directs the request to the app listening on port 4200.
3. **Different device, different localhost** — On your phone, `localhost` means the phone, not your computer.

### Why does Angular need a development server?
<!-- angular-server | ng serve, angular server, angular dev server, port 4200, angular localhost, angular development server -->
The Angular CLI runs a development tool on your computer. It serves the files that the browser needs to run Angular and rebuilds them when you edit code.

1. **Start** — `ng serve` starts the development server, usually on port 4200.
2. **Load** — The browser downloads HTML, JavaScript and styles. Angular starts the root component and renders its template.
3. **Ask for data** — A configured development proxy can forward `/api/orders/42` to Spring Boot on port 8080.

> **In production** — A static host or CDN can serve a client-rendered build. Server-side rendering adds a separate job to generate HTML on a server.

[Angular CLI](https://angular.dev/cli/serve) · [Development proxy](https://angular.dev/tools/cli/serve)

### What happens after an Angular click?
<!-- angular-click | angular execution order, angular httpclient, angular request flow, observable subscription, angular lifecycle, angular to spring boot -->
Imagine a button bound to `(click)="load()"`. The browser delivers the click, Angular calls the handler and the component asks a service for data.

```typescript
load() {
  this.http.get<Order>('/api/orders/42')
    .subscribe(order => this.order.set(order));
}
```

1. **Subscribe** — Angular HttpClient starts the request when you subscribe. The handler can return while the network is busy.
2. **Receive** — The HTTP observable supplies the parsed response to the callback. Here `order` on the component is a writable signal.
3. **Render** — Angular updates the template that reads that signal. The browser paints the change.

> **Common surprise** — Two subscriptions to the same unshared HTTP observable can send two requests. Also handle the loading and error states.

[Angular HTTP requests](https://angular.dev/guide/http/making-requests) · [Signals](https://angular.dev/guide/signals)

### Which web server handles a Java request?
<!-- servers | apache, apache http server, apache httpd, httpd, apache tomcat, tomcat, jetty, tomcat vs apache, tomcat vs apache http server, apache http server vs tomcat, apache tomcat vs apache http server, tomcat vs jetty, apache vs tomcat -->
A web server accepts browser requests. Apache HTTP Server (httpd) can serve files or forward requests. A Java web server such as Apache Tomcat or Jetty can run Java servlets.

1. **Static file** — Apache HTTP Server can return `index.html` or a JavaScript file.
2. **API request** — It can forward `/api/orders/42` to a Java web server. This front layer is optional.
3. **Java handler** — Tomcat or Jetty passes the request through filters to Spring MVC.

> **In short** — Tomcat and Jetty are Java web servers. Apache HTTP Server can sit in front of them, but does not run Java servlets itself.

[Apache reverse proxy](https://httpd.apache.org/docs/2.4/howto/reverse_proxy.html) · [Tomcat connectors](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html) · [Jetty architecture](https://jetty.org/docs/jetty/12/programming-guide/arch/threads.html)

### How does a server turn a socket into a request?
<!-- socket | server connector, socket, tomcat internals, how tomcat works, jetty internals, servlet container, tomcat thread pool -->
A socket is an endpoint for network communication. An HTTP server understands the bytes arriving on that connection and turns them into a request the application can handle.

1. **Accept** — A connector listens for connections. A browser may reuse a connection for many requests.
2. **Read** — Network code watches for available data and parses the HTTP method, path, headers and body.
3. **Dispatch** — The container selects a web app and servlet. Filters run around it. A typical synchronous servlet request occupies a worker while its handler runs.
4. **Write** — The server sends the status, headers and body. The worker can serve another request even if the connection stays open.

> **Connection ≠ thread** — A server can watch many idle sockets with a few I/O threads. Tomcat and Jetty use different scheduling strategies.

[Tomcat HTTP](https://tomcat.apache.org/tomcat-10.1-doc/config/http.html) · [Jetty threads](https://jetty.org/docs/jetty/12/programming-guide/arch/threads.html)

## Spring Boot

### How does a Spring Boot application start?
<!-- boot-start | spring boot startup, spring boot application startup, spring boot lifecycle, spring boot startup order, how spring boot starts, how spring boot application starts, how does spring boot start, springapplication.run, spring boot execution order -->
The JVM starts Java. Spring Boot then prepares the application context, the container that manages your application objects. Here is the usual order for an executable web JAR.

```java
@SpringBootApplication
public class Shop {
    public static void main(String[] args) {
        SpringApplication.run(Shop.class, args);
    }
}
```

1. **Launch** — `java -jar shop.jar` launches the JVM. Boot’s launcher loads the app and calls its main method.
2. **Configure** — `run` prepares properties, profiles and the application context.
3. **Discover** — During context refresh, Spring processes configuration, scans components and applies matching auto-configuration. These steps register recipes called bean definitions.
4. **Create** — Spring builds eager singletons and resolves their dependencies. A web context also creates the embedded server during refresh.
5. **Start** — The server starts as refresh finishes. Boot publishes the started event, then runs ApplicationRunner and CommandLineRunner callbacks.
6. **Ready** — Boot publishes ApplicationReadyEvent after those callbacks finish. A readiness check can now allow traffic.

> **Why this matters** — A listening port can appear before startup work finishes. A missing dependency can stop startup before any request reaches a controller.

[Spring Boot startup events](https://docs.spring.io/spring-boot/reference/features/spring-application.html) · [Auto-configuration](https://docs.spring.io/spring-boot/reference/using/auto-configuration.html)

### In what order does Spring create objects?
<!-- beans | bean creation order, bean lifecycle, spring object creation, spring bean lifecycle, spring bean creation order, constructor injection order, spring bean order -->
A **bean** is an object Spring manages. With constructor injection, Spring needs the constructor arguments before it can call the constructor.

```java
@Service
class OrderService {
    private final OrderRepository orders;
    OrderService(OrderRepository orders) {
        this.orders = orders;
    }
}
```

1. **Repository** — Resolve or create the repository bean. A Spring Data repository can be a generated proxy.
2. **Service** — Pass that repository to `new OrderService(orders)`. This shows the effect of Spring calling the constructor.
3. **Initialize** — Spring applies injection and initialization callbacks such as `@PostConstruct`. Post-processors can wrap the service in a proxy for transactions.
4. **Controller** — Inject the ready service into the controller. A typical singleton is reused across requests.

> **Remember** — Dependencies determine the order. Unrelated beans have no universal creation order. Lazy beans can wait until first use. Request data belongs in local variables or request-scoped objects.

[Dependency resolution](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html) · [Bean lifecycle](https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html)

### Which code runs first in a REST API?
<!-- mvc | rest api execution order, rest api flow, spring mvc request flow, dispatcherservlet, spring boot request lifecycle, filter vs interceptor, request lifecycle -->
In a typical Spring MVC app, the web container hands the request to filters before the controller sees it.

1. **Filters** — A configured Spring Security chain can check the caller and stop an unauthorized request here.
2. **DispatcherServlet** — Spring finds the matching handler. Interceptors can run before it. Spring resolves arguments such as `@PathVariable`.
3. **Controller and service** — The controller asks the service for order 42. The service checks that this caller may view that order.
4. **Repository** — A Spring Data repository can delegate to Hibernate, which uses JDBC to send parameterized SQL over a database connection.
5. **Return** — Results become Java objects. A message converter writes the response object as JSON. Control returns through the filters to the server.

> **Where to look** — For a request that never reaches a breakpoint, check the URL, HTTP method, filters and argument conversion first.

[Spring MVC dispatch](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/sequence.html) · [Security filters](https://docs.spring.io/spring-security/reference/servlet/architecture.html)

### Why use a connection pool and a transaction?
<!-- pool | database connection pool, connection pooling, hikari, hikaricp, transaction order, transaction proxy, jdbc connection pool -->
A pool lends the app an existing database connection. A transaction defines which changes should succeed or fail together.

1. **Enter** — A call through a Spring transaction proxy starts or joins a transaction. A connection can be borrowed when needed.
2. **Write** — The service saves an order and reduces stock in the same transaction.
3. **Finish** — On success the transaction commits. On a failure that triggers rollback, both changes are undone. The pool can reuse the connection.

> **When it slows down** — With ten connections, an eleventh caller can wait even if the server has spare threads. Check how long each transaction holds its connection.

[Spring transactions](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-decl-explained.html) · [Data sources](https://docs.spring.io/spring-boot/reference/data/sql.html)

## Java

### Who uses multithreading internally?
<!-- concurrency | multithreading, multi threading, concurrency, parallelism, concurrency vs parallelism, multithreading vs concurrency, who uses multithreading, who uses multithreading internally, spring boot multithreading, java concurrency -->
**Concurrency** means tasks make progress over overlapping periods. **Parallelism** means work runs at the same instant. **Multithreading** uses several threads within a process.

- **Browser** — A page’s main JavaScript thread can respond to clicks while browser networking works separately. Web Workers can run JavaScript on other threads.
- **Server** — A Java web server such as Tomcat can handle shoppers on separate request threads. A background executor can send receipts separately.
- **JVM** — HotSpot can compile frequently used methods and collect garbage using internal threads.

> **One CPU core** — Two threads can take turns on one core. Two cores can execute them at the same time. One event loop can also coordinate many waiting tasks.

[Java threads](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html) · [JavaScript execution](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)

### JavaScript vs Java — who waits for I/O?
<!-- event-loop | javascript vs java threads, javascript vs java, javascript threading, javascript single thread, java vs javascript threading, event loop vs threads, async callbacks, spring boot threads, spring mvc vs webflux, blocking vs nonblocking -->
Imagine a database lookup takes 200 ms. The important question is which thread can do other work during that wait.

- **Browser JavaScript** — `fetch` returns a promise. The current handler finishes. A promise callback runs as a microtask after the result arrives and the current stack clears.
- **Spring MVC with JDBC** — A normal synchronous handler waits on its request thread. With platform threads, that worker stays occupied. Other workers can accept requests.
- **Spring WebFlux** — With a nonblocking database driver, an event-loop thread can process other events until data arrives. Blocking JDBC on that thread delays other users.

> **Why async can still freeze a screen** — `await` pauses that async function. Heavy computation after it resumes still occupies the same JavaScript thread unless you move it elsewhere.

[MDN execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model) · [Spring concurrency models](https://docs.spring.io/spring-framework/reference/web/webflux/new-framework.html)

### How is a Java thread created and scheduled?
<!-- thread | thread creation, thread allocation, java thread, java threads, how threads are created, how thread is created under the hood, thread lifecycle, start vs run, platform thread -->
A process owns memory and resources. A thread is an independent path through the code in that process.

```java
Thread worker = new Thread(() ->
    System.out.println("Sending receipt"));
worker.start();
worker.join(); // caller handles InterruptedException
```

1. **Construct** — `new Thread(...)` creates a Java object describing a platform thread. The task has not started yet.
2. **Start** — `start()` asks the JVM to start it. A platform thread normally maps to an OS thread with its own stack and execution state.
3. **Schedule** — The OS gives runnable threads CPU time. A blocked thread can wait while another runs.
4. **Finish** — Returning from `run` ends the thread. `join` waits for that completion. The Java object can remain reachable afterward.

> **Interview trap** — Calling `worker.run()` directly runs this task on the caller. A thread can be started only once.

[Thread API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html)

### Platform threads, virtual threads or a pool?
<!-- virtual | virtual threads, virtual thread, thread pool, executorservice, platform vs virtual threads, thread pool vs virtual threads, java 21 virtual threads, executor, @async -->
A **task** is the work. A **thread** runs the work. A pool reuses workers so the application can limit how many tasks run simultaneously.

- **Platform pool** — With four busy workers, the next task can wait in a queue. A full bounded queue needs a rejection or backpressure policy.
- **Virtual thread** — In Java 21+, a virtual thread can run on a platform thread called a carrier. Many blocking I/O operations let it unmount and release the carrier. The JVM schedules it again later.
- **Spring** — With async support enabled, calling an `@Async` method through its Spring proxy hands the task to an executor. An ordinary method call stays on its caller.

```java
Thread receipt = Thread.startVirtualThread(
    () -> sendReceipt(42));
```

> **Rule of thumb** — Virtual threads help large numbers of waiting tasks. CPU-heavy work still needs CPU cores. Limit access to scarce resources like database connections separately.

[Virtual threads](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html) · [Thread pools](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html) · [Spring scheduling](https://docs.spring.io/spring-framework/reference/integration/scheduling.html)

### How can two requests lose an update?
<!-- race | race condition, thread safety, synchronized, volatile, atomicinteger, deadlock, shared state, spring singleton thread safety -->
Two requests can use the same Spring singleton at once. A shared `count++` has three parts. It reads, adds and writes.

1. **Read** — Requests A and B both read 7.
2. **Add** — Each computes 8.
3. **Write** — Both store 8. You expected 9.

> **Fix the right boundary** — For one in-process counter use `AtomicInteger.incrementAndGet()`. For a shared database counter use an atomic SQL update. A Java lock in one process cannot protect the other replicas.

`volatile` helps visibility but cannot make that whole increment atomic. A deadlock is a different failure where workers wait for each other’s locks. Acquire locks in a consistent order.

[AtomicInteger](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html) · [Thread interference](https://docs.oracle.com/javase/tutorial/essential/concurrency/interfere.html)

## Java

### How does Java code become a running program?
<!-- jvm | jdk, jre, jvm, jdk jre jvm, jvm jre jdk, jdk vs jre, jre vs jvm, jdk vs jre vs jvm, java compilation, jit, bytecode -->
Think of Java like a workshop and a player: the **JDK** is the workshop used to build the program; the **JVM** is the engine that runs it. A **runtime** bundles the JVM with the libraries the program needs. Older downloads called that bundle a JRE; today you may ship a JDK or a smaller custom runtime instead.

1. **Build** — `javac` (in the JDK) turns `Order.java` into portable bytecode in `Order.class`.
2. **Start** — The JVM loads and checks the classes, then begins running the bytecode.
3. **Speed up** — HotSpot can compile frequently used code into native machine instructions while the app runs.
4. **Ship** — Include the app and a compatible runtime. A custom runtime can omit developer tools the server does not need.

> **Why Java uses bytecode** — One compiled program can run on different systems that provide a compatible JVM. The JVM itself is still built for its operating system and processor.

[JVM specification](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html) · [Runtime images](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jlink.html)

### Where do objects, variables and files live?
<!-- memory | stack vs heap, heap vs stack, java memory, jvm memory, metaspace, where is data stored, where everything is stored, stack memory, heap memory -->
For `Order order = new Order(42)`, separate the local variable from the object it refers to.

- **Thread stack** — Each active method has a frame with local variables and temporary values. The local variable can hold a reference to an order.
- **Shared heap** — Objects and arrays live here in the JVM model. Multiple threads can refer to the same object.
- **Outside the heap** — HotSpot uses native memory for class metadata in Metaspace, compiled code and other buffers.
- **Persistent storage** — Committed order data can survive a process restart in a database. An in-memory Java object disappears with its process.

> **Across the network** — A Java object is serialized into bytes such as JSON. Angular builds a separate JavaScript value. Changing the screen alone never updates the database.

[JVM memory areas](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5) · [Native memory](https://docs.oracle.com/en/java/javase/21/vm/native-memory-tracking.html)

### Why does memory keep growing after garbage collection?
<!-- gc | java garbage collection, gc roots, memory leak, jvm gc, heap dump, garbage collector -->
A garbage collector can reclaim objects that are no longer reachable from live roots. It cannot tell whether your code still needs a reachable object.

1. **Allocate** — A request creates an order and adds it to a long-lived map.
2. **Return** — The method finishes. The stack frame goes away, but the map still holds a reference.
3. **Inspect** — If the map grows forever, compare heap snapshots and follow the references keeping old orders alive.

> **Fix** — Bound the cache or expire entries. A larger heap only delays the next failure if retained data keeps growing.

[Java troubleshooting](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html)

### How do I tune a slow JVM?
<!-- tuning | jvm tuning, jvm performance tuning, java performance tuning, java jvm tuning, jfr tuning, gc tuning, heap size, thread dump, xmx -->
Measure the delay before changing JVM flags. A slow request might spend most of its time waiting for SQL.

1. **Baseline** — Use the same workload and record throughput, errors and p95 latency. A p95 of 800 ms means about 95% of requests finish within 800 ms.
2. **Locate** — Use Java Flight Recorder for CPU samples, allocations, pauses and waits. Thread dumps show where threads are stuck. Check pool waits and database timings too.
3. **Change one thing** — If requests wait for connections, inspect slow queries and long transactions. If allocation dominates, reduce temporary objects.
4. **Repeat** — Run the same test. Compare latency, memory and errors before keeping the change.

> **Heap limits** — `-Xms` sets the initial heap size and `-Xmx` the maximum. Leave memory for stacks, metadata and native buffers inside a container. There is no universal best size.

[JFR troubleshooting](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html) · [Java launcher options](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html)

## Java

### How do List, Set, Map and Queue store data?
<!-- collections | collections framework, java collections framework, java collections, list set map, collections internals, arraylist, linkedlist, hashset, queue -->
Choose the behavior you need first. The interface describes the operations. Its implementation determines what happens in memory.

- **List** — An ArrayList keeps references in a resizable array. Reading by index is direct. Inserting near the front shifts later entries. A LinkedList follows links between nodes.
- **Set** — A HashSet uses a backing hash map to keep one entry per distinct key. Useful for unique customer IDs.
- **Map** — A HashMap associates keys with values. A TreeMap keeps keys sorted. Map belongs to the framework but does not extend Collection.
- **Queue** — An ArrayDeque can add at one end and remove at the other. Use it for a local first-in, first-out work list.

> **Growth** — When an ArrayList runs out of space, it allocates a larger backing array and copies references. Most appends are cheap, with an occasional expensive copy.

[Collections overview](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html) · [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)

### How does HashMap find a key?
<!-- hashmap | hashmap internals, hash collision, hashcode and equals, hashmap working, hashmap collisions, hashmap resizing -->
A hash helps narrow the search to a bucket. Equality identifies the matching key inside that bucket.

1. **Hash** — `orders.get("A42")` uses the key’s hash code to choose a bucket.
2. **Compare** — Different keys can land in one bucket. The map checks candidate keys for equality. Large collision groups can become trees in modern JDKs.
3. **Grow** — When the entry count passes a threshold, the table usually expands and redistributes entries.

> **Why a lookup can fail** — Changing a field used by a stored key’s hash can send the next lookup to the wrong bucket. Prefer stable keys. Good hash distribution gives average constant-time lookups.

[HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)

### When does a Java stream actually run?
<!-- streams | stream, streams, java stream, java streams, stream api, streams internals, lazy evaluation, parallel streams, filter map reduce -->
A stream describes a pipeline. Intermediate operations build it. A terminal operation asks for a result and starts the needed work.

```java
var first = List.of(3, 12, 18).stream()
    .filter(n -> n > 10)
    .map(n -> n * 2)
    .findFirst();
```

1. **3** — The filter rejects it. The mapper never sees 3.
2. **12** — It passes and becomes 24.
3. **Stop** — `findFirst` returns an Optional holding 24. This sequential pipeline never needs 18.

> **Why this helps** — Stages can work on one element at a time. Sorting may need to buffer all input. Parallel streams split work and combine results, so small jobs can get slower and shared mutations can race.

[Stream execution](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html)

## SQL & Databases

### In what order does SQL run?
<!-- sql-order | sql execution order, sql order of execution, order of sql clauses, sql clause order, sql clauses, sql logical order, where vs having, query execution order -->
You write `SELECT` first, but the database reasons about the data in a different logical order. Imagine orders A ($60), A ($50), B ($40), and C ($120), with one unpaid order.

```sql
SELECT customer_id, SUM(total) AS spent
FROM orders
WHERE status = 'PAID'
GROUP BY customer_id
HAVING SUM(total) >= 100
ORDER BY spent DESC
LIMIT 3;
```

1. **FROM / JOIN** — Gather the order rows.
2. **WHERE** — Remove unpaid orders. Each row is still separate.
3. **GROUP BY** — Add paid amounts per customer: A = $110, B = $40, C = $120.
4. **HAVING** — Keep groups totaling at least $100: A and C.
5. **SELECT** — Choose the customer and total to show.
6. **ORDER BY** — Sort totals high to low: C, then A.
7. **LIMIT** — Return only the first three (here, only two qualify).

> **Logical vs physical** — An optimizer can reorder joins or use an index to skip a sort. Use EXPLAIN to inspect the actual strategy. Add a second sort key to make ties deterministic.

[PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html) · [Reading a plan](https://www.postgresql.org/docs/current/using-explain.html)

### How is a B-tree different from a B+ tree?
<!-- btree | b tree, b-tree, btree, b+ tree, b+tree, b plus tree, b-tree vs b+ tree, b tree vs b+ tree, btree vs b+tree, b+tree index, database indexing, indexing, database index, sql index, sql indexing -->
Both keep keys sorted in a balanced tree with many children per node. A database can fit many keys on one page, so each page visit rules out a large part of the search.

- **Classic B-tree** — A matching key and its record or record pointer can be in an internal node or a leaf.
- **B+ tree** — Internal pages use separator keys to route lookups. Record entries live at the leaves. Linked leaves support ordered range scans.

> **Naming trap** — A database may call its index a B-tree even when it uses B+ style leaves. For a range, find the first key and continue across neighboring leaves.

[Tree indexes · Carnegie Mellon](https://15445.courses.cs.cmu.edu/spring2023/notes/08-trees.pdf) · [PostgreSQL B-tree](https://www.postgresql.org/docs/current/btree.html)

### How is an index built and stored on disk?
<!-- pages | index creation, index storage, page split, b+ tree insertion, clustered index, secondary index, index on disk, how indexing works internally, how b tree is created -->
An index is a separate search structure or, for a clustered index, the structure holding the rows themselves. Think of each node as a page in a database file.

1. **Build** — For an existing table, a database can read the keys, sort them, fill leaf pages and build parent levels above them.
2. **Insert** — Later writes follow the separators to a leaf and insert the entry in key order.
3. **Split** — If a page cannot fit the new entry, the engine can split it and add a separator to its parent. Splits can reach the root and add a level.
4. **Cache** — The database works with pages in memory. Frequently read pages can stay cached. Dirty pages are written back to storage under the engine’s recovery rules.

> **Where is the row?** — PostgreSQL indexes commonly point to rows in a separate table heap. InnoDB clustered leaves contain row data. InnoDB secondary entries usually lead to the primary key for another lookup.

[PostgreSQL page splits](https://www.postgresql.org/docs/current/btree.html) · [InnoDB index storage](https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html)

### Why can a database ignore an index?
<!-- query-plan | explain plan, explain analyze, query optimizer, table scan, index scan, why index is faster, composite index, query plan, sql performance -->
An index helps when it lets the engine skip enough work. A query that needs nearly every row may be cheaper to run as a sequential scan.

```sql
CREATE INDEX orders_by_customer ON orders (customer_id);
EXPLAIN SELECT total FROM orders WHERE customer_id = 42;
```

1. **Estimate** — The optimizer uses statistics to estimate how many rows match.
2. **Compare** — It weighs scanning the table against reading index pages and fetching matching rows.
3. **Choose** — A selective lookup may use the index. A tiny table or a very common value may favor a scan.

> **Trade-off** — Indexes consume storage and add work to inserts, deletes and some updates. Plain EXPLAIN shows estimates. EXPLAIN ANALYZE executes the statement.

[PostgreSQL plans](https://www.postgresql.org/docs/current/using-explain.html)

## Java

### How does a Java program start?
<!-- main | main method, public static void main, public static void main(string[] args), public static void main(string args[]), why main is static, java main, main method in java -->
This is the traditional Java entry point. It gives a launcher a predictable method to call.

```java
public class Hello {
    public static void main(String[] args) {
        System.out.println(args.length);
    }
}
```

- **public** — The method is accessible from outside the class.
- **static** — The launcher can call it without constructing a Hello object.
- **void main** — The method returns no value. The launcher recognizes the name `main`.
- **String[] args** — The array contains command-line arguments. `java Hello red blue` prints 2. `String args[]` also works. The parameter name can change.

> **Did you know?** — Java 25 expanded launchable main methods to include eligible instance methods and zero-argument forms. The classic signature remains useful across versions.

[Java 25 launch rules](https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html#jls-12.1.4)

### Why can an interface have default and static methods?
<!-- defaults | default methods, static methods, java 8 default methods, java 8 interface methods, default and static methods, static and default methods, why default methods, static vs default, java 1.8 -->
`static` already existed on classes. Java 8 let interfaces provide default implementations and declare their own static helpers.

```java
interface Receipt {
    default String format() { return "PDF"; }
    static String label() { return "Receipt"; }
}
```

- **Default** — Add behavior that existing implementations can inherit or override. For example, Collection gained `stream()` without every collection author having to implement it.
- **Static** — Keep a related helper on the interface. Call `Receipt.label()` directly. Implementing classes do not inherit that static method.

> **Why both?** — Use a default for behavior on an instance. Use a static method when no instance is needed.

[Default and static methods](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)

### Why can a Java class extend only one class?
<!-- inheritance | multiple inheritance, diamond problem, why java does not support multiple inheritance, why java does not follow multiple inheritance, java multiple inheritance, multiple inheritance in java -->
One superclass gives a Java object one chain of inherited instance state and constructors. With two parent classes, the language would need rules for duplicate state and conflicting implementations.

1. **Two contracts** — A class can implement both Printable and Exportable.
2. **One conflict** — Suppose both unrelated interfaces provide the same default `format()` method.
3. **One decision** — The class must resolve the conflict by overriding the method. It can delegate to `Printable.super.format()`.

> **Did you know?** — Java supports multiple inheritance of type through interfaces. Composition is another option when you need two independent objects with their own state.

[Java inheritance](https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html)

## Developer tools

### What problem did Docker solve?
<!-- docker | why docker, why docker is needed, before docker, docker image, docker image layers, how docker builds images, dockerfile, docker image vs container, how docker creates an image -->
Teams often built a JAR with Maven or Gradle, then installed a compatible Java runtime on each server or prepared a VM image. Different runtime versions and setup scripts could make the same JAR behave differently.

1. **Build** — Produce `shop.jar` with a JDK. A multi-stage Dockerfile can do this in a separate build stage.
2. **Package** — Docker’s builder reads the Dockerfile. A base image supplies the runtime. COPY adds the JAR to a filesystem layer. ENTRYPOINT records what to run.
3. **Run** — A container adds its own writable layer and starts the JVM. Linux containers share the host’s Linux kernel, sometimes through a VM.

```dockerfile
FROM eclipse-temurin:21-jre
COPY shop.jar /app/shop.jar
ENTRYPOINT ["java", "-jar", "/app/shop.jar"]
```

> **Why keep the image?** — Test and deploy the same packaged runtime and application. Put lasting data in a volume or database. Removing a container discards its writable layer.

[Docker layers](https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/) · [Dockerfile](https://docs.docker.com/reference/dockerfile/)

### Why was Git created when version control already existed?
<!-- git | why git, why git was introduced, before git, git internals, git history, git vs svn, how git works, git snapshots -->
Before Git, teams used patches, versioned files or systems such as CVS and Subversion. The Linux kernel project used BitKeeper until its free-use arrangement ended in 2005. The project needed fast, distributed collaboration.

1. **Edit** — Change files in the working tree.
2. **Stage** — `git add` selects the content to include in the next snapshot.
3. **Commit** — Git records a snapshot and parent links locally. A branch is a movable name pointing to a commit.
4. **Share** — Push commits to a remote. Other developers fetch and can merge their work with yours.

> **Why it helps** — A full clone has local history. You can commit offline and share later. GitHub and GitLab provide hosting and collaboration around Git.

[History of Git](https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git) · [Git snapshots](https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F)

## JavaScript & the DOM

### How do async and defer change script loading?
<!-- loading | async vs defer, script loading, async and defer together -->
Both let the browser fetch an external classic script while it reads HTML. The difference is **when the script runs**.

**Independent analytics** can run as soon as the file arrives. If the browser is still parsing HTML, execution pauses it.

```html
<script async src="analytics.js"></script>
```

**A checkout button** must exist before you attach a click handler. With async, a fast download can make the lookup return null and the next line throw a TypeError. This timing bug is a **race condition**.

```html
<head>
  <script defer src="utils.js"></script>
  <script defer src="app.js"></script>
</head>
<body><button id="pay">Pay</button></body>
```

```javascript
// utils.js
function total(price, count) { return price * count; }
// app.js
document.getElementById("pay").addEventListener("click", () => {
  console.log(total(20, 2)); // 40
});
```

**Why defer both files?** They run after parsing, in document order, before DOMContentLoaded. With async, app.js might run first. Calling a missing helper then would throw a ReferenceError.

**Both attributes?** In modern browsers `<script async defer src="app.js"></script>` behaves like async. Modules defer by default unless marked async.

[MDN · Script loading](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)

### How do Object.freeze() and Object.seal() differ?
<!-- freeze | freeze vs seal, object.freeze, object.seal -->
Both prevent adding or deleting properties. Seal lets you update writable fields. Freeze also makes existing data fields read-only.

```javascript
const cart = Object.seal({ count: 1 });
cart.count = 2; // allowed
const order = Object.freeze({ count: 1, item: { name: "Pen" } });
order.item.name = "Book"; // nested object is still mutable
```

**Watch for shallow protection.** Assigning order.count throws in strict mode. A nested object needs its own protection.

[MDN · Frozen objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze)

### How would you flatten nested arrays without flat()?
<!-- flatten | flatten array, nested arrays, arr.flat -->
Walk from left to right. When an item is another array, visit its contents before moving on. This is **depth-first traversal**.

```javascript
function flatten(items) {
  const result = [];
  function visit(list) {
    for (const item of list) {
      if (Array.isArray(item)) visit(item);
      else result.push(item);
    }
  }
  visit(items);
  return result;
}
flatten([1, 2, [3, 4], 5]);    // [1, 2, 3, 4, 5]
flatten([1, [2, [3, 4]], 5]); // [1, 2, 3, 4, 5]
```

**Boundary case** An empty array returns an empty list. For extremely deep input, use an explicit stack to avoid exhausting the call stack.

[MDN · Flattening arrays](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat)

### How do preventDefault() and stopPropagation() differ?
<!-- events | preventDefault vs stopPropagation, bubbling -->
A click can trigger a browser action and also travel to other elements. You control those separately.

- **preventDefault()** cancels a cancelable action. A form can stay on screen while you validate it.
- **stopPropagation()** stops the event travelling further. A delete button inside a clickable card can avoid triggering the card’s parent handler.

**Common surprise** Stopping a link click from bubbling still lets the browser follow the link. Other listeners on the same element can also run.

[MDN · Event propagation](https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation)

### How can one listener handle thousands of Add to Cart buttons?
<!-- delegate | event delegation, add to cart, event target -->
**Event delegation** lets a stable parent handle clicks that bubble up from children. New product cards work without adding listeners.

```html
<div id="grid">
  <button data-id="NB-7"><span>Add to cart</span></button>
</div>
```

```javascript
const grid = document.getElementById("grid");
grid.addEventListener("click", event => {
  const button = event.target.closest("button[data-id]");
  if (!button || !grid.contains(button)) return;
  console.log(button.dataset.id); // NB-7
});
```

**Why closest()?** Clicking the text can target the span. The matching button holds the product ID. A click between cards is ignored.

[MDN · Event bubbling and delegation](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling)

### Is window always available in JavaScript?
<!-- window-global | window object, globalThis, web workers -->
A browser page exposes window. A worker or a Node.js process has a different global environment.

```javascript
if (typeof window !== "undefined") {
  console.log(window.location.href);
}
```

**Server rendering** Keep browser-only code inside a client lifecycle hook. Use globalThis for the current global object. It does not create a DOM on a server.

[MDN · Global environments](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis)

### When should you use map() or forEach()?
<!-- mapping | map vs forEach, array map -->
Use **map** to produce a new array. Use **forEach** for an action whose return value you ignore.

```javascript
const prices = [10, 20];
const cents = prices.map(p => p * 100); // [1000, 2000]
prices.forEach(p => console.log(p)); // logs 10 then 20
```

**Mistake** Assigning the result of forEach gives undefined. Neither method automatically waits for async callbacks.

[MDN · Array mapping](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)

### What do some() and every() tell you about a cart?
<!-- quantifiers | some vs every, empty arrays -->
**some** stops at the first match. **every** stops at the first failure.

```javascript
const stock = [3, 0, 2];
stock.some(n => n === 0); // true, one item is unavailable
stock.every(n => n > 0);  // false
```

**Empty cart** On an empty array, some returns false and every returns true. Check length too before allowing checkout.

[MDN · Testing array elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every)

### Why do 1 < 2 < 3 and 3 > 2 > 1 give different results?
<!-- coercion | chained comparisons, boolean coercion -->
JavaScript evaluates these comparisons from the left. The first result is a boolean. Comparing it to a number converts true to 1.

```javascript
1 < 2 < 3; // true < 3 becomes 1 < 3 → true
3 > 2 > 1; // true > 1 becomes 1 > 1 → false
3 > 2 && 2 > 1; // true
```

**Rule** Write each comparison separately and join the results with &&.

[MDN · Operator precedence](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence)

## Networks, APIs & security

### What does a browser’s padlock actually tell you?
<!-- padlock | browser padlock, certificate, secure connection -->
A secure connection indicator means the browser established HTTPS for the displayed host. Some browsers now show site controls instead of a lock.

**Example** A fake shop can have a valid certificate for its own domain. Check the address before entering details. A secure connection alone says nothing about the seller’s honesty.

[Chrome · What the lock means](https://blog.chromium.org/2023/05/an-update-on-lock-icon.html)

### What changes when HTTP uses HTTPS?
<!-- https-basics | http vs https, tls encryption -->
HTTPS carries HTTP through TLS. It encrypts traffic, detects changes in transit and normally authenticates the server using a certificate.

**Example** On public Wi-Fi, plain HTTP can expose a form submission. With HTTPS, the connection protects the path, headers and body in transit. The destination server can still read them.

[MDN · Transport security](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security)

### How do API keys, cookies, sessions, JWTs and OAuth tokens fit together?
<!-- credentials | api key vs jwt, oauth tokens, cookie vs session, token storage -->
Start with a shopping app. Signing in, remembering a browser and granting a delivery app limited access are separate jobs.

| Name | Job | Example location |
| --- | --- | --- |
| API key | Identifies a calling application or project | Secret manager on a server for private keys |
| Session ID | Points to login state held by a server | Opaque ID in a Secure, HttpOnly cookie |
| Cookie | Browser storage sent automatically on matching requests | Browser cookie jar |
| OAuth 2.0 | Delegates limited access | Authorization flow between services |
| Access token | Authorizes calls to a particular API | Short-lived token in server memory |
| Refresh token | Requests a replacement access token | Protected server-side storage |
| JWT | A token format that can carry signed claims | An access token can be a JWT or opaque |

**One design** The browser sends a session cookie to its backend. The backend holds the tokens and calls the orders API. A browser-only client can hold a short-lived token in memory, which is lost on reload.

**Pitfalls** HttpOnly blocks JavaScript from reading a cookie. Cookie-based actions still need CSRF protection. Verify token signatures, issuer, audience and expiry. Signed JWT payloads can be readable. OAuth alone does not establish user identity. OpenID Connect adds that layer.

[OWASP · Managing sessions](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

### When would you choose a WebSocket or a webhook?
<!-- socket-hook | websocket vs webhook, server push -->
A **WebSocket** keeps a two-way connection open. A **webhook** sends an HTTP request to a registered endpoint when something happens.

**Example** A payment provider sends your backend a signed webhook. Verify it and deduplicate the event. Your backend can then push the status to an open browser over a WebSocket.

**Offline user** Store the result so a reconnecting browser can fetch it.

[Stripe · Receiving webhooks](https://docs.stripe.com/webhooks)

### How do encryption, hashing and key pairs solve different problems?
<!-- keys-hashes | encryption vs hashing, public key vs private key -->
**Encryption** hides data until an authorized party decrypts it. **Hashing** produces a digest for comparison. Password storage needs a salted password hash such as Argon2id.

**Key pairs** In a suitable public-key encryption scheme a sender encrypts for the recipient’s public key. The recipient decrypts with the private key. For signatures, the signer uses a private key and others verify with the public key.

**Example** A software publisher signs a release. A matching hash alone cannot prove who published it if someone can replace both the file and the hash.

[OWASP · Password hashing](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

### How would you choose between REST and GraphQL?
<!-- graphql-rest | rest vs graphql, overfetching -->
REST commonly exposes resources at URLs. GraphQL lets clients request fields from a typed schema.

```text
GET /orders/42
→ {"id":42,"total":40,"status":"PAID"}

query { order(id: 42) { status } }
→ {"data":{"order":{"status":"PAID"}}}
```

**Choose by need** A stable public resource can use ordinary HTTP caching. GraphQL helps screens with different data needs, but resolvers must enforce access checks and limit expensive queries.

[GraphQL · Selecting fields](https://graphql.org/learn/queries/)

### How do GET, POST and QUERY differ?
<!-- http-query | GET POST QUERY, HTTP QUERY method, RFC 10008 -->
**GET** retrieves a representation. **POST** asks a resource to process input and can change state. **QUERY** is a safe, idempotent HTTP method for queries with a body, standardized in RFC 10008.

```text
GET /orders?status=paid
POST /orders       {"item":"NB-7","quantity":2}
QUERY /orders      {"status":["paid","shipped"]}
```

**Compatibility** Confirm support across clients, gateways and servers. Accept-Query can advertise supported formats. A question mark in a URL introduces a query string, regardless of the HTTP method.

[IETF · The QUERY method](https://www.rfc-editor.org/rfc/rfc10008.html)

### Can a GET request carry a body?
<!-- get-body | GET request body, GET payload -->
HTTP framing can carry content, but GET content has no generally defined meaning. Browser fetch rejects GET requests with a body. Other clients or proxies may ignore or reject one.

```javascript
const params = new URLSearchParams({ status: "paid" });
fetch("/orders?" + params);
```

**Complex filters** Use QUERY when supported or a documented POST search endpoint. Keep secrets out of URLs.

[MDN · Sending data with fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

### Why is an API fast in Postman but slow in a browser?
<!-- browser-latency | browser slow postman fast, cors preflight, waterfall -->
First compare the same URL, headers, payload and network. Then separate waiting for the server from displaying the response.

1. In DevTools Network, look for a CORS preflight, redirects and connection setup.
2. Compare time to first byte and download time against server traces.
3. If the response arrived early, record JavaScript work and rendering in Performance.

**Example** A 90 ms response followed by 800 ms of table rendering points to the page. Try rendering only visible rows before changing the API.

[Chrome DevTools · Network timings](https://developer.chrome.com/docs/devtools/network/reference/)

## Backend & system design

### Why not keep every record in Redis?
<!-- redis-primary | redis vs database, cache eviction -->
Redis can be a primary database when its data model, memory costs and durability settings fit. Fast key lookups alone do not settle those decisions.

**Shop example** Keep orders and payment constraints in a relational database. Cache popular catalog entries in Redis. On a miss, read the database and refill the cache.

**Failure to plan for** An eviction policy can remove a key. Replication and persistence settings determine how much recent data a failure can lose.

[Redis · Persistence options](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)

### How do daily emails go out at 9 AM without a click?
<!-- schedule-mail | cron jobs, scheduled emails, scheduling -->
A **scheduler** creates work when the clock reaches a rule. A worker sends each message.

```text
0 9 * * *   # standard five-field cron, daily at 09:00
```

**Production example** Set the business time zone explicitly. Use a managed scheduler such as EventBridge Scheduler or a Kubernetes CronJob to put work on a queue. A single service can use Spring @Scheduled with its six-field expression.

**Avoid duplicate sends** Track each recipient and business date with a unique key. Retry temporary failures and use provider idempotency where supported.

[Kubernetes · Scheduling and duplicate jobs](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)

### How does a distributed system keep a shop running?
<!-- distributed | distributed systems, cap theorem, sharding, fault tolerance -->
Several computers coordinate over a network. A shop can scale its catalog separately from checkout and keep serving product pages while email is down. Each network call adds delay and a chance of partial failure.

- **Load balancing** spreads requests across healthy servers. **Rate limiting** bounds how many requests one client can make.
- **Caching** reuses popular responses. Prices can go stale, so confirm at checkout.
- **Replication** copies data for recovery or reads. Replicas may lag. **Sharding** divides records among owners, for example by customer ID.
- **Message queues** let workers process receipts later. A retried message should have the same effect as one delivery.

**CAP during a network split** To preserve a single up-to-date view of the last item, an isolated replica may have to reject a sale. A catalog can instead serve an older description and stay available. Choose per operation.

**Fault tolerance** Bound waits with timeouts. Retry safe operations with backoff. Test what happens when a dependency disappears.

[AWS · Timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

### How can a large app find usernames as you type?
<!-- usernames | username search, bloom filter, autocomplete -->
For prefix suggestions, normalize names and keep a sorted index or trie. The prefix “sam” narrows the search to names such as “samir” and “samantha”. Rank a few matches and cache popular prefixes.

**Where a Bloom filter helps** For an exact lookup, it checks a compact set of bits. A missing bit rules out membership in the indexed set. All bits present mean “maybe”, so verify with the database.

**Trap** A filter cannot list matching names. A stale filter may miss a recent signup. Enforce uniqueness at the database when registering a name.

[Redis · Bloom filters](https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/)

### How does a chat app show “typing…” in real time?
<!-- typing | typing indicator, real time chat -->
The sender emits a small typing event over an open connection. The chat service checks membership and forwards it to other participants. The text stays on the sender’s device.

**Example** Send a start event, refresh it occasionally and send stop on submission. Clear the indicator locally after a short timeout in case the sender disconnects.

**At scale** Route events by conversation through publish/subscribe. Avoid sending an event for every keystroke.

[MDN · WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)

### How can an exchange process thousands of orders without selling the same share twice?
<!-- matching | stock exchange, matching engine, order book, double selling -->
One possible design assigns each order book to one matching engine. It sequences incoming commands and updates remaining quantities before processing the next command.

**One share at the same price** With price-time priority, buyer A arrives first and consumes the remaining share. Buyer B sees zero and waits or cancels according to the order instructions.

**Scale safely** Process independent books in parallel. Keep a durable ordered log, deduplicate order IDs and prevent two owners from writing to the same book during failover. Replay the log to recover state.

[Coinbase Exchange · Matching orders](https://docs.cdp.coinbase.com/exchange/concepts/matching-engine)

## AI & language models

### How do machine learning, generative AI, RAG and agents fit together?
<!-- model-basics | how llms work, machine learning vs deep learning, agents, fine tuning -->
**Machine learning** learns patterns from examples. **Deep learning** uses neural networks with many layers. **Generative AI** creates content such as text or images.

**Inside a language model** Training adjusts weights to reduce prediction errors. At runtime, the model splits text into tokens, uses attention to relate them in context and scores possible next tokens. It selects one and repeats.

**Example assistant** A customer asks about returns.

- **RAG** retrieves the current policy and includes it with the question. Show the relevant passage.
- **Fine-tuning** changes model weights using examples, for instance to follow a consistent reply format.
- **Agent** software can use the model to choose a tool, check an order and decide what to do next. Require approval for consequential actions.

**Check** A fluent prediction can be wrong. Test against known cases and allow an “unknown” answer when evidence is missing.

[Google · Introduction to language models](https://developers.google.com/machine-learning/crash-course/llm/)

### When would you use LangChain or LangGraph around an LLM?
<!-- graph-chain | langchain vs langgraph, llm limitations -->
A language model generates a response. It can invent facts, lose context and produce different answers to the same request.

**LangChain** supplies model and tool integrations and a high-level agent interface. Use it for a support assistant that retrieves a policy and drafts a reply.

**LangGraph** lets you explicitly control state, branches, checkpoints and pauses. Use it when a refund must wait for a person, then resume after approval. LangChain agents also use LangGraph underneath.

**Start small** A single model call may be enough for summarization. Add orchestration when the workflow requires it. Validate tool arguments and limit retries.

[LangChain · Agents and LangGraph](https://docs.langchain.com/oss/python/langchain/overview)
