// Each key points to the zero-based scene where the learner can see it in action.
import {checkoutTerms} from "./checkout-story.js";
export const terms={
  rest:{
    7:"400 means check the input. For 415, check the format sent. For 406, check the format requested in the reply.",
    8:"A contract spells out the request, response and errors. One shop can use a REST API for customers and a SOAP service for a warehouse.",
    0:"API means application programming interface. It describes what another program can ask the shop to do.",
    1:"REST means representational state transfer. Clients use resource addresses and standard operations. Each request carries the context needed to process it.",
    2:"HTTP means Hypertext Transfer Protocol. Content-Type describes the body sent. Accept lists response formats the client can read.",
    3:"JSON means JavaScript Object Notation. Keys use double quotes. The number 2 and the text “2” are different types.",
    4:"Location gives the new resource address. 201 means created, while 200 usually reports a successful operation on an existing resource.",
    5:"GET reads. POST submits. PUT replaces a resource at a known address. PATCH changes selected parts. DELETE requests removal.",
    6:"Idempotent means repeating an identical request has the same intended effect as doing it once. POST needs extra server support for safe retries."
  },
  soap:{
    5:"A binding says how to send the message. SOAP 1.1 and 1.2 use different envelope namespaces and HTTP media types.",
    6:"Spring Web Services can use @PayloadRoot to match the first element inside the SOAP body to a method.",
    8:"A nightly XML file needs an agreed structure and delivery method. Add a SOAP envelope only when the receiving service expects it.",
    0:"An adapter converts one interface into another so the browser and warehouse can use different contracts.",
    1:"XSD means XML Schema Definition. WSDL means Web Services Description Language. One describes the data, the other describes the service.",
    2:"XML means Extensible Markup Language. A tag names an element. An attribute adds information inside its opening tag.",
    3:"SOAP is a messaging protocol, originally called Simple Object Access Protocol. The Envelope is the outer element. Body holds the message.",
    4:"A namespace identifies which vocabulary the element belongs to. Two partners can use the same local name without ambiguity.",
    7:"A Fault carries structured failure details, including a code and human-readable reason."
  },
  "angular-http":{
    0:"A component controls one part of a page. It can update a cart total while the rest of the screen stays in place.",
    4:"An HttpClient Observable describes a request. Two subscriptions can send it twice. Check the Network panel for repeated POSTs.",
    6:"A TypeScript type tells the compiler what you expect. Check data arriving over the network before relying on fields such as order.id.",
    1:"Event binding connects a browser action to a component method. Parentheses in an Angular template mark the event.",
    2:"Dependency injection lets Angular supply an existing client to a component or service. A provider tells Angular how to create it.",
    3:"An Observable represents values that may arrive later. Subscribing starts this HTTP operation.",
    5:"The event loop lets the browser run ready tasks when the main thread is available.",
    7:"CORS means cross-origin resource sharing. A preflight is a browser check asking whether the intended cross-origin request is allowed."
  },
  mvc:{
    8:"Start with the first failing step. Check the path and HTTP method, then the body and headers, then the server log.",
    0:"MVC means Model, View, Controller. A REST controller writes response data instead of choosing a page template.",
    1:"A starter is a group of dependencies for a common task. Tomcat is the embedded servlet container.",
    2:"A bean is an object managed by Spring. The application context creates and connects those objects.",
    3:"DispatcherServlet is Spring MVC’s central entry point for routing incoming requests.",
    4:"An annotation adds instructions to Java code. @PostMapping selects a method and @RequestBody reads its input.",
    5:"DTO means data transfer object. It defines what crosses the API boundary and can exclude private database fields.",
    6:"A transaction groups changes so they can commit together or roll back together.",
    7:"Serialization converts an object into a format another system can read. Deserialization reverses that step."
  },
  jakarta:{
    2:"A Java import tells the compiler which type you mean. Only the affected enterprise APIs changed package names.",
    4:"A compatibility matrix lists versions that can work together. Match the Spring Boot line, servlet API and server before upgrading.",
    5:"A dependency tree shows libraries your app uses directly and the libraries they bring in.",
    7:"A regression is a behavior that used to work and now fails. Test both successful orders and rejected quantities after an upgrade.",
    0:"EE stands for Enterprise Edition. The namespace is the part of an import that identifies the package.",
    1:"A fully qualified name includes both the package and type. A matching short name is insufficient.",
    3:"SE stands for Standard Edition. Standard Java packages such as javax.sql remain in place.",
    6:"A transitive dependency is a library your application gets through another library."
  },
  identity:{
    0:"Authentication establishes identity. Authorization decides whether the requested operation is allowed.",
    1:"MFA means multifactor authentication. Two-factor authentication requires two different kinds of proof.",
    2:"OIDC means OpenID Connect. It adds identity information to OAuth 2.0. A redirect URI is the registered return address.",
    3:"PKCE means Proof Key for Code Exchange. A challenge sent at the start is checked against a verifier sent later.",
    4:"A scope describes requested or granted permissions. An ID token is for the client, an access token is for the protected API."
  },
  tokens:{
    0:"HttpOnly blocks JavaScript from reading a cookie. Secure restricts its transmission to secure connections. Protect cookie-based actions against forged requests too.",
    1:"JWT means JSON Web Token. A signed payload can be readable even when changes to it are detectable.",
    2:"iss names the issuer, aud names the audience and sub identifies the subject.",
    3:"exp gives the expiration time in seconds since the Unix epoch.",
    4:"Rotation replaces a refresh token after use so the old one can no longer be reused normally."
  },
  scale:{
    3:"A replica is another running copy of the app. If both copies use the same cart store, either can pick up the next request.",
    0:"Throughput is work completed per unit of time. Backlog is work still waiting.",
    1:"A replica is a running copy of the application.",
    2:"Round robin takes turns across eligible servers. A readiness check indicates whether a replica should receive traffic.",
    4:"Latency measures how long a request takes. High latency can expose a queue even when CPU use looks low."
  },
  threads:{
    3:"Each running copy has its own pool. Three pools of ten can use thirty database connections in total.",
    0:"I/O means input and output, including network calls and disk reads.",
    1:"Concurrency allows tasks to make progress over overlapping intervals. Parallelism runs work at the same instant.",
    2:"A pool keeps reusable connections. A borrowed handle gives one caller temporary access.",
    4:"A virtual thread is scheduled by the JVM and can release its carrier thread during many waits."
  },
  sql:{
    1:"A scan reads through the rows. An index is like a book’s index. It tells the database where to look for a particular key.",
    0:"SQL means Structured Query Language. A prepared statement separates the SQL instructions from their input values.",
    2:"A B-tree is a balanced search tree. An internal page directs the search. A leaf page holds matching index entries.",
    3:"A buffer is a page held in memory so the database can reuse it without another storage request.",
    4:"A query plan is the sequence of operations the database chooses to answer the query."
  },
  memory:{
    0:"CPU means central processing unit. The JVM is the Java virtual machine that runs Java bytecode.",
    1:"A frame records one active call. A reference identifies an object, which can outlive the call that created it.",
    2:"RAM is volatile working memory. SSDs store data on flash chips. HDDs use spinning magnetic disks.",
    3:"WAL means write-ahead log. Durable log records allow the database to redo changes after a crash.",
    4:"A GPU is a graphics processing unit that can perform many similar calculations at once."
  },
  payment:{
    2:"An idempotency key identifies one payment attempt. With a provider that supports it, send the same key and parameters when retrying that attempt.",
    0:"A payment gateway passes payment details to the processing network. A hosted checkout lets the provider collect card information.",
    1:"Authorization reserves funds. Capture requests collection. Settlement moves funds between participating institutions.",
    3:"A webhook is a server-to-server notification. Verify it before changing the order.",
    4:"Cancellation releases an uncaptured authorization. A refund returns money after capture."
  },
  sagas:{
    0:"A saga is a sequence of local transactions with recovery actions for partial failure.",
    1:"Orchestration uses a coordinator to decide what happens next.",
    2:"Choreography lets services react to published events.",
    3:"Compensation is a new business action that offsets an earlier committed change.",
    4:"A transactional outbox saves the event alongside a business change so a relay can publish it later."
  },
  checkout:checkoutTerms,
  choices:{
    0:"Angular and React both build screens. Tomcat and Jetty both run servlet apps. Replacing a product still takes integration work.",
    4:"A system can still run after official support ends. Plan upgrades around security fixes, dependencies and regression tests.",
    1:"A reverse proxy fronts backend servers. A load balancer decides which healthy server receives a request.",
    2:"CI means continuous integration. CD can mean continuous delivery or deployment. A runner executes pipeline jobs.",
    3:"An image packages files and runtime dependencies. A container is a running instance. A registry stores images.",
    5:"A modular monolith keeps clear feature boundaries inside a single deployable application."
  }
};
