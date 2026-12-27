// Each spoken sentence drives one diagram highlight and one caption cue.
import {apiChapters} from "./api-chapters.js";
import {checkout} from "./checkout-story.js";
export const films = [
checkout,
{
  id: "identity", title: "Sign-in, OAuth and two factors", icon: "user",
  question: "Who signed in, and what did they allow?",
  links: [
    ["OpenID Connect · Code flow","https://openid.net/specs/openid-connect-core-1_0.html#CodeFlowAuth"],
    ["OAuth · Security best practices","https://www.rfc-editor.org/rfc/rfc9700.html"],
    ["OWASP · Multiple factors","https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html"]
  ],
  scenes: [
    ["Two questions at the door", "rows", "user|Authentication|Who are you?", "lock|Authorization|May you view order #42?",
      "Maya signs in to prove who she is.\nChecking her identity is called [[authentication]]. The shop checks whether Maya may read this particular order.\nChecking what she may do is called [[authorization]]."],
    ["Two steps can still be one factor", "rows", "braces|Password + PIN|Both are things you know", "lock|Password + security key|Knowledge + possession",
      "A password followed by a PIN tests the same kind of proof twice. Maya enters a password and also proves she has a registered security key.\nCombining these two different kinds of proof is called [[two-factor authentication]]."],
    ["Why redirect to a provider?", "flow", "panel|Shop|Start sign-in", "user|Provider|Verify Maya", "send|Callback|One-time code",
      "Our shop starts an OpenID Connect sign-in and saves a random value called state. The identity provider checks Maya’s sign-in details and asks for consent if needed. The browser brings back a short-lived code, and our shop checks that state matches the original sign-in."],
    ["Bind the code to its original client", "flow", "lock|Start|PKCE challenge", "file|Exchange|Code + verifier", "check|Provider|Check match",
      "At the start, the shop sends a challenge derived from a random secret called the verifier. At the token endpoint the backend authenticates and supplies both the code and the original verifier. The provider checks that the verifier matches the original challenge.\nThis protection for the authorization code is called [[PKCE]]."],
    ["Which token goes where?", "rows", "user|ID token → shop|Verify who signed in", "plug|Access token → API|Check delegated permissions",
      "OpenID Connect gives the shop an ID token to validate, including its issuer, audience, signature, expiry and expected nonce. OAuth lets the shop call the orders API with an access token whose permissions the API enforces."]
  ]
},
{
  id: "tokens", title: "JWTs, sessions and expiry", icon: "lock",
  question: "What happens when a token expires during checkout?",
  links: [
    ["IETF · JWT access token validation","https://www.rfc-editor.org/rfc/rfc9068.html#section-4"],
    ["OAuth · Refresh token protection","https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14"],
    ["OWASP · Sessions","https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"]
  ],
  scenes: [
    ["Keep the browser session small", "flow", "panel|Browser|Session cookie", "lock|Shop backend|Token store", "server|Orders API|Bearer token",
      "The browser sends a small piece of data that identifies Maya’s session.\nHere it’s called a [[session cookie]]. The shop uses that ID to find the access token on the server. The backend sends the access token to the orders API over HTTPS."],
    ["Can you trust what you read?", "rows", "file|Opaque token|Ask the issuer if active", "braces|Signed JWT|Verify signature and claims",
      "An opaque token can be checked with the issuer using introspection. This token carries claims the API can verify locally using a trusted key.\nThe format is called a JSON Web Token, or [[JWT]]."],
    ["Check the token, then the order", "flow", "lock|Verify|Issuer + key", "target|Validate|Audience + time", "user|Authorize|Scope + owner",
      "The API checks the expected issuer, allowed algorithm, token type and signature. It checks that this token is for this API and still valid. Even with permission to read orders, Maya must own order forty two or have a specific right to access it."],
    ["The clock reaches 10:15", "flow", "history|10:00|Issued", "check|10:14|Still valid", "stop|10:15|Expired · 401",
      "Imagine a fifteen minute access token issued at ten. At ten fourteen it still passes the time check, though missing permissions can produce a forbidden response. At expiry the API rejects it as invalid with a four oh one in this example."],
    ["Renew without asking for a password", "flow", "server|Backend|Refresh token", "refresh|Issuer|Rotate token", "check|Retry read|New access token",
      "The backend sends its protected refresh token only to the token endpoint. The issuer gives the backend a new refresh token and invalidates the one it just used.\nThis is called [[refresh token rotation]]. The backend retries the read with fresh credentials, or asks Maya to sign in again if renewal fails."]
  ]
},
{
  id: "scale", title: "Load balancing and scaling", icon: "network",
  question: "Can a second server make checkout twice as fast?",
  links: [
    ["NGINX · HTTP load balancing","https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"],
    ["Kubernetes · Horizontal scaling","https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/"]
  ],
  scenes: [
    ["A sale brings 120 requests a second", "flow", "users|Arrivals|120 per second", "server|One replica|80 per second", "history|Backlog|+40 per second",
      "Imagine shoppers sending a hundred and twenty requests per second. Our measured limit for one copy of the app is eighty per second. Without shedding load, forty more requests queue up every second until we hit a limit."],
    ["Two ways to add capacity", "rows", "trend|Vertical scaling|Give one machine more CPU", "boxes|Horizontal scaling|Add another app replica",
      "We could give one server more processing power.\nThat’s called [[vertical scaling]]. Or we could start another copy of the app to share the requests.\nThis is called [[horizontal scaling]]."],
    ["Route traffic to healthy copies", "fan", "network|Balancer|120 per second", "server|Replica A|60 per second", "server|Replica B|60 per second",
      "We have two healthy servers and a hundred and twenty requests each second.\nDistributing those requests across servers is called [[load balancing]]. The first request goes to A, the next to B, and the sequence repeats.\nThis strategy is called [[round robin]]. Each gets about sixty calls a second, within its limit of eighty."],
    ["What if the next call lands on B?", "flow", "server|Replica A|Save cart", "database|Shared store|Cart 42", "server|Replica B|Read cart",
      "Suppose the first copy keeps Maya's cart only in its own memory. Putting the cart in a shared store gives every healthy copy access to it. Now another replica can serve the next request without losing the cart."],
    ["Follow the queue before adding servers", "flow", "gauge|Measure|Wait time", "boxes|Autoscale|Ready replicas", "database|Check again|Database load",
      "Measure where requests wait and how long slow requests take. The platform can start more copies when measured demand rises.\nThis is called [[autoscaling]]. If the database is already saturated, extra copies can make the wait worse."]
  ]
},
{
  id: "threads", title: "Threads and connection pools", icon: "waves",
  question: "Why might 100 threads wait for just 10 connections?",
  links: [
    ["Java · Virtual threads","https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html"],
    ["HikariCP · Pool configuration","https://github.com/brettwooldridge/HikariCP#configuration-knobs-baby"],
    ["Tomcat · HTTP connector","https://tomcat.apache.org/tomcat-10.1-doc/config/http.html"]
  ],
  scenes: [
    ["Who waits for the network?", "rows", "panel|Browser event loop|Run the callback later", "coffee|Blocking Spring MVC|A worker waits for I/O",
      "While the browser waits for an order, you can still click another button. On the server, one Spring MVC worker can wait for the database while another handles your next click."],
    ["Concurrency is bigger than parallelism", "rows", "refresh|One available core|Interleave A and B", "zap|Two available cores|Run A and B together",
      "One core switches between two tasks, so both make progress over time.\nThis is called [[concurrency]]. With two cores, two tasks can actually run at the same instant.\nThat’s called [[parallelism]]."],
    ["A database connection is borrowed", "flow", "coffee|Worker|Ask HikariCP", "database|Pool|Borrow 1 of 10", "refresh|Close handle|Return to pool",
      "A worker borrows a database connection that’s already open.\nKeeping connections ready to reuse is called [[connection pooling]]. It runs a short transaction and finishes with a commit or rollback. Closing the borrowed handle usually returns that connection to the pool, avoiding a new login each time."],
    ["Count every replica", "flow", "boxes|3 replicas|10 slots each", "database|Up to 30|App connections", "gauge|40 allowed|10 left over",
      "Suppose three replicas each allow ten connections and the database permits forty. Together the replicas can use thirty, even with hundreds of waiting threads. That leaves ten for other users, so adding a fourth copy could exhaust the budget."],
    ["What do virtual threads change?", "rows", "coffee|Virtual threads|Cheaper waits for many calls", "history|Pool exhausted|Bound the wait or time out",
      "Java can park a virtual thread during many blocking operations and reuse its underlying worker. Database capacity stays the same, so limit concurrent work, set a pool timeout and measure how long borrowers wait."]
  ]
},
{
  id: "sql", title: "How SQL finds one order", icon: "database",
  question: "How does the database find order 42 among a million rows?",
  links: [
    ["PostgreSQL · B-tree internals","https://www.postgresql.org/docs/current/btree.html"],
    ["PostgreSQL · Reading EXPLAIN","https://www.postgresql.org/docs/current/using-explain.html"],
    ["Java · Prepared statements","https://docs.oracle.com/javase/tutorial/jdbc/basics/prepared.html"]
  ],
  scenes: [
    ["Ask for only the fields you need", "stack", "braces|SELECT total, status|FROM orders", "filter|WHERE id = ?|AND owner_id = ?", "lock|Bind values|42 and Maya’s ID",
      "The receipt needs two fields from the orders table. We filter by order number and by the signed in customer's identity. We bind order forty two and Maya’s account ID to the placeholders as data.\nWe’re using a [[prepared statement]]."],
    ["Choose a way to find the row", "rows", "list|Sequential scan|Read pages in sequence", "network|Index scan|Follow a path to a match",
      "For a tiny table, the cheapest option may be to read every page in sequence.\nThat’s called a [[sequential scan]]. For one order among a million, the database might use a sorted lookup structure.\nThat structure is called an [[index]]."],
    ["Trace key 42 through a B-tree", "flow", "branch|Root|42 is below 50", "layers|Leaf page|40 · 41 · 42 · 43", "database|Row location|Page 8 · slot 3",
      "This index organizes sorted keys into branching pages.\nIt’s called a [[B-tree]], and here the root splits at fifty. Forty two is smaller, so follow the left branch and find it in the sorted list. That entry points to page eight, slot three, so we can go straight to the row."],
    ["What if the page is already in memory?", "rows", "zap|Buffer hit|Read cached page 8", "database|Buffer miss|Request page 8 from the OS",
      "If page eight is already in the database buffer cache, we can read it from memory.\nThat’s called a [[cache hit]]. Otherwise it asks the operating system for the page, which may still be cached or require a storage read."],
    ["Check, return and measure", "flow", "eye|Check row|Visible + owned", "file|Result|Paid · $40", "gauge|EXPLAIN|Plan + estimates",
      "The engine checks which version this transaction can see and whether the owner matches. The driver returns the selected fields to the service for the receipt. Inspect the plan with explain, and remember that extra indexes also take space and slow writes."]
  ]
},
{
  id: "memory", title: "CPU, memory and durable storage", icon: "layers",
  question: "If the server loses power, what survives?",
  links: [
    ["JVM specification · Runtime memory","https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5"],
    ["PostgreSQL · Write-ahead logging","https://www.postgresql.org/docs/current/wal-intro.html"],
    ["NVIDIA · GPU computing","https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html"]
  ],
  scenes: [
    ["Where does the calculation run?", "flow", "coffee|JVM process|Address space", "waves|Worker thread|Ready to run", "zap|CPU core|2 × $20",
      "Our shop runs in a Java virtual machine inside a process with its own address space. The operating system schedules a runnable platform thread. A processor core executes instructions to calculate the forty dollar total."],
    ["Two views of the same order", "stack", "layers|Thread stack|price() call frame", "arrow|Local reference|Points to order #42", "boxes|Shared heap|Order object · $40",
      "Each method call gets its own space on the thread’s stack.\nThis space is called a [[stack frame]]. A local variable in the frame can hold a reference to the order. The order object lives in an area that Java threads can share.\nThis area is called the [[heap]]."],
    ["Where do the bytes come from?", "flow", "zap|CPU cache|Hot data", "layers|RAM|Working memory", "database|SSD or HDD|Persistent files",
      "The processor can reuse recently accessed data from its tiny fast caches. Much of our active process memory resides in RAM, which loses data without power. Persistent storage holds database files on flash chips in a solid state drive or spinning magnetic disks in a hard drive."],
    ["What survives a crash?", "flow", "file|Log record|Change to #42", "database|Durable commit|Flush the log", "refresh|Restart|Replay changes",
      "The database records a change in a log before writing the changed data page to storage.\nThis technique is called [[write-ahead logging]]. With a synchronous commit, it saves that log to durable storage before reporting success. If power fails before the data page is saved, the database can replay the log."],
    ["When would a GPU help?", "rows", "coffee|Normal checkout|CPU + memory + storage", "image|Image search|GPU processes many pixels",
      "Java can reclaim memory when an object is no longer reachable.\nThis is called [[garbage collection]]. A separate product image search might benefit from a GPU running many similar calculations in parallel."]
  ]
},
{
  id: "payment", title: "Payment gateways and retries", icon: "wallet",
  question: "What if Maya pays, then closes the browser?",
  links: [
    ["Stripe · Checkout fulfillment","https://docs.stripe.com/checkout/fulfillment"],
    ["Stripe · Webhook signatures and delivery","https://docs.stripe.com/webhooks"],
    ["Stripe · Safe retries","https://docs.stripe.com/api/idempotent_requests"],
    ["Stripe · Authorization and capture","https://docs.stripe.com/payments/place-a-hold-on-a-payment-method"],
    ["Stripe · Refunds","https://docs.stripe.com/refunds"]
  ],
  scenes: [
    ["Keep card entry with the provider", "flow", "server|Shop backend|#42 · USD 40", "lock|Hosted page|Card details", "wallet|Gateway|Payment request",
      "The backend creates a hosted checkout session for the trusted order amount and currency. Maya enters her card on the provider's page, keeping raw card data away from the shop server. A service passes the payment request into the payment network.\nThat service is called a [[payment gateway]]."],
    ["Approval and collection are separate", "flow", "network|Card network|Request approval", "lock|Issuing bank|Hold $40", "wallet|Capture|Collect $40",
      "The processor asks Maya’s bank to approve the payment through the card network.\nThat approval step is called [[authorization]]. Maya's bank may require extra verification before placing a temporary hold. The shop can ask to collect the approved amount before the hold expires.\nThat step is called [[capture]]."],
    ["A timeout leaves the result unknown", "flow", "send|First attempt|Key 42-A", "history|No response|Outcome unknown", "refresh|Same retry|Key 42-A",
      "The shop gives this payment attempt a unique label, forty two A.\nThis label is called an [[idempotency key]]. A network timeout might mean the operation succeeded but the reply was lost. When the provider supports it, retry the same payment with the same key.\nThe provider can recognize the retry and return the earlier result without a second charge."],
    ["The receipt page never opens", "flow", "message|Webhook|Verify signature", "search|Fetch status|#42 · USD 40", "check|Fulfill once|Paid → ready",
      "The provider can notify the shop directly even after Maya closes the page.\nThis notification is called a [[webhook]], and the shop checks its signature. The shop checks the provider’s current record for order forty two, forty dollars, and the right currency. It records payment and queues shipment in one transaction, once, even if the message arrives twice."],
    ["What if stock runs out?", "rows", "stop|Uncaptured hold|Request cancellation", "refresh|Captured charge|Request a refund",
      "If an authorized payment has not been captured, request cancellation and allow time for the hold to clear. If collection already happened, request a refund and follow its status before promising the money is back."]
  ]
},
{
  id: "sagas", title: "Microservices and sagas", icon: "branch",
  question: "What releases the reserved stock if payment fails?",
  links: [
    ["AWS · Saga coordination","https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga.html"],
    ["AWS · Transactional outbox","https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html"]
  ],
  scenes: [
    ["Three services own three decisions", "flow", "file|Orders|Pending #42", "boxes|Inventory|Reserve 2", "wallet|Payments|Declined",
      "Our checkout links several local transactions across services, each with its own database.\nThis pattern is called a [[saga]]. Inventory commits a reservation for two notebooks. When payment is declined, rolling back the payment transaction cannot undo inventory's earlier commit."],
    ["Orchestration gives one service the plan", "fan", "route|Coordinator|Track #42", "boxes|Inventory|1 · Reserve", "wallet|Payments|2 · Charge",
      "One coordinator records the steps for order forty two and tells each service what to do.\nThis approach is called [[orchestration]]. It commands inventory to reserve stock and waits for confirmation. It then asks payments to charge, giving us one place to inspect progress and decide what happens next."],
    ["Choreography lets events drive the plan", "flow", "file|Orders|Order created", "boxes|Inventory|Stock reserved", "wallet|Payments|Charge declined",
      "Instead, each service can react to events, starting when the order service announces a new order.\nThis is called [[choreography]]. Inventory reacts and publishes a reservation event. Payments reacts to that event and reports the decline, so tracking the full flow requires following events across services."],
    ["Compensate with a new action", "flow", "stop|Declined|Confirmed failure", "refresh|Release 2|8 → 10 available", "file|Order #42|Cancelled",
      "First distinguish a definite decline from a timeout that still needs investigation. After a confirmed decline, inventory releases the two reserved notebooks in a new transaction.\nThat recovery action is called a [[compensating transaction]]. The order becomes cancelled, and any failed compensation needs a retry or human review."],
    ["What if a service stops mid-message?", "flow", "database|One commit|Order + outbox", "send|Relay|Publish event", "check|Receiver|Apply once",
      "Save the order and its outgoing message in the same database transaction.\nThis pattern is called the [[transactional outbox]]. A separate process can send the saved message even after a restart. Inventory records the message ID and the stock change together, so a duplicate cannot release the same two notebooks again."]
  ]
},
{
  id: "choices", title: "What can replace what?", icon: "swap",
  question: "Which tools overlap, which work together, and what should you retire?",
  links: [
    ["AngularJS · End of support","https://angularjs.org/"],
    ["OAuth · Retiring the password grant","https://www.rfc-editor.org/rfc/rfc9700.html#section-2.4"],
    ["NGINX · Serving files and proxying","https://nginx.org/en/docs/beginners_guide.html"],
    ["GitLab · Container registry and CI","https://docs.gitlab.com/user/packages/container_registry/"],
    ["Kubernetes · Containers","https://kubernetes.io/docs/concepts/containers/"]
  ],
  scenes: [
    ["Replace a role, keep the contract", "rows", "panel|Angular or React|Build the checkout UI", "server|Tomcat or Jetty|Serve a servlet application",
      "React could replace Angular for the checkout screen if we rewrite components and preserve the API contract. A Spring servlet application can switch from Tomcat to Jetty with compatible dependencies, configuration and regression tests."],
    ["One edge server can do three jobs", "stack", "file|Serve files|Deliver the Angular build", "route|Reverse proxy|Forward API requests", "network|Load balancer|Choose an app replica",
      "One NGINX deployment can serve the compiled shop files. NGINX can receive an API request and forward it to a private application server.\nIn this role it’s called a [[reverse proxy]]. It can distribute those calls across replicas, though a managed gateway may still help with quotas or developer access."],
    ["Can one platform replace three tools?", "stack", "branch|GitLab repositories|Source hosting like GitHub", "refresh|GitLab CI/CD|Build jobs like Jenkins", "boxes|GitLab registry|Store images like Docker Hub",
      "GitLab can host the shop's Git repository. Its pipelines and runners can take over build and test jobs previously run by Jenkins. Its registry can store container images too, but check plugin needs, access controls and migration costs first."],
    ["Docker and Kubernetes work together", "flow", "braces|Docker build|Create image", "cloud|Registry|Store version 7", "boxes|Kubernetes|Run replicas",
      "Docker packages the application and its runtime dependencies into a versioned artifact.\nThis package is called a [[container image]]. We publish version seven so other machines can pull it.\nThe service that stores these images is called a [[container registry]]. Kubernetes schedules the copies of our app and replaces failed ones.\nCoordinating containers this way is called [[container orchestration]]."],
    ["Two practices worth retiring", "rows", "history|AngularJS 1.x|Support ended in 2022", "lock|OAuth password grant|Use code + PKCE for sign-in",
      "Angular JS reached end of official support in January twenty twenty two, and moving to modern Angular is a migration. Retire the OAuth password grant for user login, and use OpenID Connect with authorization code and a proof key."],
    ["When is a simpler system enough?", "rows", "layers|One shop team|Modules in one deployment", "network|Independent teams|Split only where needed",
      "A small team can keep checkout modules in one deployable application and use a single database transaction for local changes. Split out services when independent delivery or scaling justifies the extra monitoring, retries and recovery logic."]
  ]
},
...apiChapters
];
