// Versions are a dated reference, independent of the learner's installed packages.
export {folders} from "./syllabus.js";
const versions = {
  boot:["Spring Boot 4.2.1","https://spring.io/projects/spring-boot/"],
  servlet:["Tomcat 11.0.30 · Servlet 6.1","https://tomcat.apache.org/whichversion.html"],
  java:["JDK 25 LTS","https://www.oracle.com/java/technologies/java-se-support-roadmap.html"],
  ng:["Angular 22.3.4","https://www.npmjs.com/package/@angular/core"],
  ngDeps:["TypeScript 6.0 · RxJS 7.4+ (7.x)","https://angular.dev/reference/versions"],
  http:["HTTP semantics · RFC 9110","https://www.rfc-editor.org/rfc/rfc9110.html"],
  soap:["SOAP 1.2","https://www.w3.org/TR/soap12-part1/"],
  security:["Spring Security 7.2.1","https://spring.io/projects/spring-security/"],
  oauth:["OAuth 2.0 · RFC 9700 guidance","https://www.rfc-editor.org/rfc/rfc9700.html"],
  hikari:["HikariCP 7.1.0","https://github.com/brettwooldridge/HikariCP"],
  jdbc:["pgJDBC 42.7.15","https://jdbc.postgresql.org/"],
  nginx:["NGINX 1.30.9 stable","https://nginx.org/en/download.html"],
  stripe:["Stripe Java 35.0.0","https://github.com/stripe/stripe-java"],
  kafka:["Spring for Apache Kafka 4.2.1","https://spring.io/projects/spring-kafka/"]
};
export const sourceFor=key=>versions[key];
export const notes = {
 rest:{
  idea:"An API is an agreement between programs. The shop gives each order a web address. The warehouse asks for a named action, CheckStock. Both can use the same product code, NB-7.",
  change:["A server rendered a complete HTML page for each action.","The API can return just the order data. A phone and a browser can render it differently. HTML still works well for simple forms."],
  deps:["http","boot"], packages:"HTTP and JSON are standards. In Spring Boot use org.springframework.boot:spring-boot-starter-webmvc. The starter brings a JSON converter.",
  watch:"Why does the server ignore the price shown in the browser?",
  answer:"Anyone can change browser data. The server uses productId to load the trusted price and multiplies it by the validated quantity. In this example, 2 × 2,000 cents = 4,000 cents.",
  trap:"A timed-out POST might have succeeded. Reuse the same idempotency key for the same attempt when the server supports it. A fresh key can create another order."
 },
 soap:{
  idea:"XML describes data with tags. SOAP defines a message envelope, headers, a body and faults. REST can also carry XML. Choose SOAP when a partner requires its binding or message policies.",
  change:["Two partners exchanging handwritten XML had to agree on every tag separately.","XSD defines valid fields and types. WSDL describes operations and how to call them. SOAP 1.1 commonly uses text/xml. SOAP 1.2 uses application/soap+xml. Match the partner’s version."],
  deps:["soap","boot"],packages:"Use org.springframework.boot:spring-boot-starter-webservices for Spring Web Services. In Boot 4 it replaces the deprecated spring-boot-starter-web-services name. @Endpoint groups handlers and @PayloadRoot selects a namespace and operation.",
  watch:"Would an XML stock report require SOAP?",
  answer:"Only if the receiver requires a SOAP binding. A file transfer or a REST response can carry ordinary XML. A SOAP Fault belongs inside the response body and describes a processing error.",
  trap:"If Spring cannot find an endpoint, compare the namespace URI and operation name with the published schema. Changing only the prefix from w to x does not change the namespace."
 },
 "angular-http":{
  idea:"Register HttpClient once. The component handles the click, a service creates an Observable, and a subscription starts the HTTP request. The UI can still respond while the network is busy.",
  change:["Older Angular apps registered HttpClientModule in an NgModule.","Standalone applications register provideHttpClient() in application providers. When migrating, check any class-based interceptors and configure withInterceptorsFromDi() if needed."],
  deps:["ng","ngDeps"],packages:"Use matching @angular/core and @angular/common versions. Import from @angular/common/http. It is an entry point in @angular/common. Angular 22 requires TypeScript 6.0.x and supports RxJS ^6.5.3 or ^7.4.0.",
  sample:["Angular · service excerpt",`import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

type Order = { id: number; totalCents: number; status: string };

@Injectable({ providedIn: 'root' })
export class Orders {
  private http = inject(HttpClient);

  create() {
    return this.http.post<Order>('/orders', {
      productId: 'NB-7', quantity: 2
    });
  }
}

// In the component with an injected Orders service
// this.orders.create().subscribe(order => this.id = order.id);`,"Register provideHttpClient() in app.config.ts. Subscribe once in the component. In DevTools, Network should show one POST and a 201 response."],
  watch:"Why might a single button send two requests?",
  answer:"HttpClient observables normally start a new request per subscription. An async pipe and a manual subscription to the same create call can both send it.",
  trap:"A NullInjectorError for HttpClient often means the application provider is missing. A failed OPTIONS request instead points to the server’s cross-origin policy."
 },
 mvc:{
  idea:"Tomcat handles the connection. Filters check access. DispatcherServlet selects a controller. A message converter maps JSON to NewOrder. Validation runs before the service calculates the price.",
  change:["Earlier applications often wired servlets and converters by hand, or deployed WAR files to an external container.","Boot supplies defaults and an embedded server. Boot 4 favors spring-boot-starter-webmvc over spring-boot-starter-web. A WAR deployment is still possible."],
  deps:["boot","servlet","java"],packages:"Use org.springframework.boot:spring-boot-starter-webmvc and spring-boot-starter-validation. Boot manages spring-webmvc, tomcat-embed-core and Jackson. Boot 4 defaults to Jackson 3. Let its dependency management choose compatible versions.",
  sample:["Java · controller excerpt",`record NewOrder(@NotBlank String productId,
                @Min(1) int quantity) {}

@RestController
class OrdersController {
  private final OrderService orders;

  OrdersController(OrderService orders) {
    this.orders = orders;
  }

  @PostMapping("/orders")
  ResponseEntity<OrderView> create(
      @Valid @RequestBody NewOrder input,
      Principal customer) {
    OrderView order = orders.create(input, customer.getName());
    URI url = URI.create("/orders/" + order.id());
    return ResponseEntity.created(url).body(order);
  }
}`,"Assumes an authenticated request and an application-defined OrderService and OrderView. @RequestBody reads the JSON, @Valid checks its fields, and created(url) sets 201 and Location."],
  watch:"When quantity is zero, which method should never run?",
  answer:"OrderService.create should not run. Spring validates the mapped request before invoking the controller method. A failed @Min constraint normally produces 400.",
  trap:"404 often means the path is wrong or the controller was never scanned. For 405 check the HTTP method. For 415 compare Content-Type with the supported body format."
 },
 jakarta:{
  idea:"The compiler and JVM use the full package name as part of a type’s identity. A filter compiled for javax.servlet.Filter does not implement jakarta.servlet.Filter.",
  change:["Boot 2.7 with Tomcat 9 used Servlet 4 and javax.servlet. This is a legacy migration baseline.","Jakarta EE 9 changed the namespace. Boot 3 requires Java 17+ and moved to Jakarta EE 10 APIs. Boot 4 with Tomcat 11 uses Servlet 6.1. Upgrade major lines separately."],
  deps:["boot","servlet","java"],packages:"javax.servlet:javax.servlet-api → jakarta.servlet:jakarta.servlet-api. javax.validation:validation-api → jakarta.validation:jakarta.validation-api. Prefer Boot starters when they already provide these dependencies.",
  sample:["Java · imports after migration",`import jakarta.servlet.Filter;
import jakarta.validation.Valid;
import jakarta.persistence.Entity;

// Java SE packages stay unchanged
import javax.sql.DataSource;
import java.sql.Connection;`,"Check mvn dependency:tree for older servlet libraries. Update incompatible filters, run mvn clean verify, then test both a valid POST and an invalid quantity."],
  watch:"Should javax.sql.DataSource change to jakarta.sql.DataSource?",
  answer:"No. DataSource is part of Java SE. The rename covers affected enterprise APIs, including Servlet, Persistence and Validation.",
  trap:"NoClassDefFoundError for javax/servlet/Filter often means a library still targets the old API. Upgrade that library instead of loading both APIs to silence the error."
 },
 identity:{
  idea:"Authentication checks identity. Authorization checks permissions. OpenID Connect adds sign-in to OAuth 2.0, which lets a client request limited access. Two factors can combine a password with a registered security key.",
  change:["Some applications collected a user’s identity-provider password through the OAuth password grant.","Current OAuth guidance rules out that grant. Redirect to the provider and use the authorization code flow with PKCE so an intercepted code alone cannot be redeemed."],
  deps:["security","oauth"],packages:"For a Boot 4 login client use spring-boot-starter-security-oauth2-client. Configure a trusted issuer and registered callback URI. The identity provider enforces the second factor.",
  sample:["Selected authorization request fields",`response_type=code
client_id=shop
redirect_uri=https://shop.example/login/callback
scope=openid%20orders.read
state=<random-per-login>
nonce=<random-per-login>
code_challenge=<derived-from-verifier>
code_challenge_method=S256`,"Illustrative decoded fields. The backend keeps the verifier and checks state on return. Validate the ID token, including the expected nonce. orders.read is an example permission defined by this API."],
  watch:"Can a password and a PIN satisfy two-factor authentication?",
  answer:"Both prove knowledge. A second factor must use a different category, such as possession of a registered key.",
  trap:"A redirect URI mismatch often comes from a different scheme, port or trailing slash. Compare the complete callback address with the provider registration."
 },
 tokens:{
  idea:"A session cookie can identify a browser session. The backend can hold the actual access token. A signed JWT contains claims the API must verify. Anyone holding an ordinary signed JWT can read its payload.",
  change:["A server session usually needs a lookup in the session store.","A JWT can be verified locally with trusted keys. Immediate revocation is harder. A session or an opaque token can still be the better choice."],
  deps:["security","oauth"],packages:"Boot 4 uses spring-boot-starter-security-oauth2-resource-server for a protected API. JWT support uses spring-security-oauth2-jose. Configure the trusted issuer, audience and authorization rules.",
  sample:["Illustrative decoded access-token claims",`{
  "iss": "https://login.example",
  "aud": "orders-api",
  "sub": "maya",
  "scope": "orders.read",
  "iat": 1800000000,
  "exp": 1800000900
}`,"exp minus iat is 900 seconds, or 15 minutes. This payload alone proves nothing. Verify the signature, algorithm, issuer, audience and lifetime, then check scope and ownership."],
  watch:"Can Maya fetch Ravi’s receipt with a valid orders.read token?",
  answer:"The service must still verify ownership or an explicit elevated permission. With valid credentials but insufficient access, expect 403 or a deliberate 404 to hide resource existence.",
  trap:"An expired bearer token usually produces 401. Renew through the issuer when allowed. Repeatedly refreshing a valid token will not grant a missing permission."
 },
 scale:{
  idea:"A load balancer chooses a healthy replica. An autoscaler changes the number of replicas. They solve different problems and need reliable readiness checks.",
  change:["Vertical scaling gives one machine more CPU or RAM.","Horizontal scaling adds replicas and can improve availability. Move durable carts out of local memory first. Keep the simpler setup when it already meets demand."],
  deps:["nginx"],packages:"NGINX uses ngx_http_upstream_module and ngx_http_proxy_module. Kubernetes can add replicas with a HorizontalPodAutoscaler using autoscaling/v2.",
  sample:["NGINX · inside the http block",`upstream orders {
  server app1:8080;
  server app2:8080;
}
server {
  listen 8080;
  location /orders {
    proxy_pass http://orders;
  }
}`,"Illustrative internal routing behind TLS termination. With 120 similar requests per second and two healthy replicas, each receives roughly 60. This snippet uses default round robin."],
  watch:"If one replica handles 80 requests a second, are two enough during a failure?",
  answer:"At 120 requests per second, one surviving replica falls short by 40 every second. Three healthy replicas would leave two after one failure.",
  trap:"A 502 can mean an unreachable upstream. Compare the configured host and port with the listening application. If latency rises across healthy replicas, measure database wait times."
 },
 threads:{
  idea:"A thread executes work. A connection is a reusable database session. A hundred simultaneous tasks can share ten connections because most tasks need the database for only part of their lifetime.",
  change:["Platform threads that wait for I/O can tie up operating system threads. Pools limit how many run at once.","Virtual threads became final in Java 21. They make many waits cheaper. Database connections, CPU and remote rate limits remain finite."],
  deps:["java","hikari","boot"],packages:"spring-boot-starter-jdbc includes com.zaxxer:HikariCP. Use the database driver separately. The following numbers illustrate a capacity exercise, not production defaults.",
  sample:["Boot application.properties",`spring.threads.virtual.enabled=true
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.connection-timeout=2000`,"Use a compatible Spring Boot release and Java 21+. A borrower can wait up to about two seconds for a connection. This timeout does not bound the query itself."],
  watch:"Three replicas each permit ten connections. How many of forty remain?",
  answer:"At full use they borrow thirty in total, leaving ten for maintenance and other workloads. Recalculate when the replica count changes.",
  trap:"If callers time out waiting for a connection, inspect slow queries, unclosed handles and transactions that wait on remote calls. Return connections promptly before increasing the pool."
 },
 sql:{
  idea:"An index stores searchable keys with references to rows. The planner weighs index access against reading the whole table. A cached page can save a disk read in either plan.",
  change:["A sequential scan reads pages across the table. This can win for small tables or broad filters.","A B-tree can narrow a selective lookup quickly, at the cost of storage and extra work on writes. PostgreSQL normally creates an index for a primary key already."],
  deps:["jdbc","boot"],packages:"org.postgresql:postgresql is the driver. spring-boot-starter-jdbc gives direct SQL access. spring-boot-starter-data-jpa adds repository abstractions and Hibernate. JPA defines the API, Hibernate implements it, JDBC carries SQL.",
  sample:["PostgreSQL · inspect the estimated plan",`EXPLAIN
SELECT total_cents, status
FROM orders
WHERE id = 42 AND owner_id = 7;`,"Try this against a table with the listed columns. Look for Index Scan or Seq Scan. In an application use bound parameters and derive owner_id from the authenticated account."],
  watch:"Why might a valid index be ignored?",
  answer:"If most rows match, a single sequential pass may cost less than many separate lookups. The planner also relies on statistics and the expression used in the filter.",
  trap:"A slow query can be waiting on a lock. Check waits alongside the plan. EXPLAIN ANALYZE actually runs the statement."
 },
 memory:{
  idea:"A thread stack contains active call frames. Java objects conceptually live on the shared heap. Both use process memory. Database logging and persistent storage let committed changes survive a process restart.",
  change:["Fixed heap assumptions based on the whole host can leave too little room in a container.","Modern JVMs can account for container limits. Budget for stacks, direct buffers, metadata and native code in addition to the heap."],
  deps:["java"],packages:"JDK tools jcmd and Java Flight Recorder help measure memory and CPU. A GPU can help parallel workloads like image search. Ordinary checkout arithmetic runs on the CPU.",
  sample:["JDK · inspect your own local JVM",`jcmd -l
jcmd 1234 GC.heap_info
jcmd 1234 Thread.print`,"Replace 1234 with your Java process ID. Heap information describes object memory. A thread dump shows active stacks and waiting threads. Neither measures the entire process."],
  watch:"Will the garbage collector delete order 42 from the database?",
  answer:"It can reclaim an unreachable in-memory object. The committed row remains until the database changes or deletes it.",
  trap:"An out-of-memory failure can come from heap pressure or native memory. A container may also be terminated by the operating system. Check the actual error and memory limit first."
 },
 payment:{
  idea:"The backend creates a checkout session with a trusted amount. The provider collects card details. A verified server-side event and authoritative payment status determine fulfillment.",
  change:["A browser redirect alone can be missed if a shopper closes the tab.","A webhook can notify the backend independently. Verify the raw payload signature and check the payment against the expected order, amount and currency."],
  deps:["stripe"],packages:"com.stripe:stripe-java is one provider SDK. Its release and the payment API version are separate. Verify the pinned API version, signature handling and event schema before upgrading.",
  sample:["Illustrative internal payment record",`{
  "orderId": 42,
  "amountMinor": 4000,
  "currency": "usd",
  "attempt": "42-A",
  "status": "pending"
}`,"Store only what is needed to reconcile the attempt. This is shop data, not a provider webhook or a card number. Match the trusted provider result before recording payment."],
  watch:"The same success notification arrived twice. Should the warehouse ship twice?",
  answer:"No. Deduplicate the event and make fulfillment conditional on the order still needing fulfillment. Record the state transition and outgoing work atomically.",
  trap:"A timeout leaves the outcome unknown. Check provider status and reuse the same idempotency key for an identical supported retry. Cancel an uncaptured hold or refund a captured charge as appropriate."
 },
 sagas:{
  idea:"A saga coordinates local commits across services. The orchestrator gives commands. With choreography each service reacts to facts published by another service.",
  change:["With one database, a local transaction can roll back the whole operation.","Independent databases need coordination. Use compensating actions for completed steps and monitor failed compensations. A modular monolith is simpler when one boundary works."],
  deps:["kafka"],packages:"org.springframework.kafka:spring-kafka is one messaging option. A saga is a pattern and can also use other brokers. An outbox writes an event in the same transaction as the local change.",
  sample:["Choreography · sample application event",`{
  "eventId": "evt-83",
  "orderId": 42,
  "type": "PaymentDeclined",
  "reservationId": "res-17"
}`,"Inventory correlates the event with reservation res-17, releases two items once and records evt-83 as processed. The orchestrated alternative sends an explicit ReleaseStock command."],
  watch:"Why can the payment service not simply roll back the reservation?",
  answer:"Inventory has already committed its own transaction. Releasing stock is another local transaction and must be safe to retry.",
  trap:"A timeout is not a confirmed decline. Reconcile the payment before releasing inventory. Log a correlation ID and queue repeated failures for review."
 },
 checkout:{
  idea:"Follow NB-7 from the Angular cart to the database. Watch what happens after save() when two shoppers compete for the last notebook.",
  change:["One application could render the page and process the form together.","A separate API allows clients to share business rules. Additional services help only when there is a reason to split ownership or capacity."],
  deps:["ng","boot","jdbc"],packages:"Angular HttpClient → Spring MVC → Spring Data JPA → Hibernate → JDBC → PostgreSQL. The browser depends on the HTTP contract. It does not need a database driver.",
  watch:"Can I see an INSERT in the log and still lose the order?",
  answer:"Yes. A flush sends SQL to the database. In this example, the repository joins the service transaction, which can still roll back. Even saveAndFlush() does not force that transaction to commit.",
  trap:"Check where the transaction starts. Without an existing transaction, a Spring Data JPA repository can start and commit its own transaction around save(). In that case, an error later in the service cannot undo that commit."
 },
 choices:{
  idea:"Start with the responsibility that needs replacing. A framework can change without changing a public contract. A platform may cover several responsibilities while introducing its own operating costs.",
  change:["A team might use GitHub for hosting, Jenkins for pipelines and Docker Hub for images.","GitLab can combine these jobs. Test runner access, plugins, permissions and image retention before migrating. A compatible alternative is not necessarily a drop-in replacement."],
  deps:["ng","servlet","nginx"],packages:"spring-boot-starter-tomcat and spring-boot-starter-jetty are servlet server alternatives. AngularJS 1.x ended official support in 2022. Modern Angular requires migration work.",
  sample:["Separate the jobs before choosing tools",`Build image     → Docker Build or Buildah
Store image     → GitLab registry or Docker Hub
Schedule pods   → Kubernetes
Run containers  → containerd or CRI-O`,"Docker and Kubernetes can share a workflow. Replacing the image builder does not replace the scheduler."],
  watch:"Which three jobs can one NGINX deployment perform?",
  answer:"It can serve a frontend build, proxy requests to the API and distribute traffic across replicas. Identity and business authorization still need their own controls.",
  trap:"Swapping Tomcat for Jetty without removing the original starter can pull in both servers. Check dependency resolution and test startup, filters and actual API calls."
 }
};
