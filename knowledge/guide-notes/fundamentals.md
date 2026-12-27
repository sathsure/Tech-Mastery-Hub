# Developer fundamentals

## Browser, network and servers

### What does localhost mean?
<!-- localhost | localhost, loopback, localhost ports, 127.0.0.1, what is localhost, local host -->
`localhost` points back to the machine or network environment running the client. A port picks a listening service there.

1. **Name** — The browser resolves localhost to a loopback address such as `127.0.0.1` or `::1`.
2. **Port** — In `http://localhost:4200` the browser asks for port 4200.
3. **Process** — The operating system delivers the connection to the program listening at that address and port.

> **Try predicting this** — Open that URL on your phone. It looks for a server on the phone. A container also normally has its own loopback interface.

[Loopback names · RFC 6761](https://datatracker.ietf.org/doc/html/rfc6761#section-6.3)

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

### Apache HTTP Server vs Apache Tomcat vs Jetty
<!-- servers | apache, apache http server, apache httpd, httpd, apache tomcat, tomcat, jetty, tomcat vs apache, tomcat vs apache http server, apache http server vs tomcat, apache tomcat vs apache http server, tomcat vs jetty, apache vs tomcat -->
Apache is the foundation behind several projects. **HTTP Server** (httpd) is a web server and reverse proxy. **Tomcat** and **Jetty** can serve HTTP and run Java servlets.

1. **Static file** — httpd can return `index.html` or a JavaScript bundle directly.
2. **API call** — httpd can forward `/api/orders/42` to a Java server. This front layer is optional.
3. **Java handler** — Tomcat or Jetty passes the request through the servlet chain to Spring MVC.

> **Which can replace which?** — A compatible Jetty setup can replace embedded Tomcat. HTTP Server alone cannot run a Java servlet. Tomcat can accept HTTP directly.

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

## Spring Boot and REST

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

## Threads and concurrency

### Who uses multithreading internally?
<!-- concurrency | multithreading, multi threading, concurrency, parallelism, concurrency vs parallelism, multithreading vs concurrency, who uses multithreading, who uses multithreading internally, spring boot multithreading, java concurrency -->
**Concurrency** means tasks make progress over overlapping periods. **Parallelism** means work runs at the same instant. **Multithreading** uses several threads within a process.

- **Browser** — A page’s main JavaScript thread can respond to clicks while browser networking works separately. Web Workers can run JavaScript on other threads.
- **Server** — Tomcat can handle two shoppers on two request threads. A background executor can send receipts separately.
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

## JVM, memory and performance

### How do JDK, JRE and JVM fit together?
<!-- jvm | jdk, jre, jvm, jdk jre jvm, jvm jre jdk, jdk vs jre, jre vs jvm, jdk vs jre vs jvm, java compilation, jit, bytecode -->
The **JDK** supplies developer tools and a runtime. **JRE** describes the runtime libraries and JVM needed to run Java. Modern distributions can provide a JDK or a custom runtime image instead of a separate JRE download.

1. **Compile** — The JDK’s `javac` converts `Order.java` into bytecode in `Order.class`.
2. **Load** — The JVM loads and verifies classes, links references and initializes classes as needed.
3. **Run** — HotSpot can interpret bytecode and compile frequently used code to machine instructions with its just-in-time compiler.

> **Why ship bytecode?** — The same compatible class file can run on different operating systems with suitable JVMs. The JVM and native libraries must fit the machine.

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

## Collections and streams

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

## SQL and storage

### In what order does SQL run?
<!-- sql-order | sql execution order, sql order of execution, order of sql clauses, sql clause order, sql clauses, sql logical order, where vs having, query execution order -->
Write `SELECT` first. Reason about the rows in this logical order for a typical grouped query.

```sql
SELECT customer_id, SUM(total) AS spent
FROM orders
WHERE status = 'PAID'
GROUP BY customer_id
HAVING SUM(total) >= 100
ORDER BY spent DESC
LIMIT 3;
```

1. **FROM and JOIN** — Form the input rows. Join conditions match rows from other tables if present.
2. **WHERE** — Keep paid orders. Individual rows are still visible.
3. **GROUP BY** — Form one group per customer and calculate sums.
4. **HAVING** — Keep groups whose total is at least 100.
5. **SELECT** — Choose output values and name the sum `spent`. If used, DISTINCT removes duplicate output rows.
6. **ORDER BY** — Sort the customers by spend.
7. **LIMIT** — Keep the first three, or fewer if fewer qualify.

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

## Why Java works this way

### Why public static void main(String[] args)?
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

### Why did Java 8 add default and static interface methods?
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

### Why can Java extend only one class?
<!-- inheritance | multiple inheritance, diamond problem, why java does not support multiple inheritance, why java does not follow multiple inheritance, java multiple inheritance, multiple inheritance in java -->
One superclass gives a Java object one chain of inherited instance state and constructors. With two parent classes, the language would need rules for duplicate state and conflicting implementations.

1. **Two contracts** — A class can implement both Printable and Exportable.
2. **One conflict** — Suppose both unrelated interfaces provide the same default `format()` method.
3. **One decision** — The class must resolve the conflict by overriding the method. It can delegate to `Printable.super.format()`.

> **Did you know?** — Java supports multiple inheritance of type through interfaces. Composition is another option when you need two independent objects with their own state.

[Java inheritance](https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html)

## Why these tools exist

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
