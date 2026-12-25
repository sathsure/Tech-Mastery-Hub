# Where does each technology fit in an online shop?

[Follow one order](../../roadmap/big-picture/checkout.md) · [Try the checkout lab](../../practice/scenarios/checkout.html)

Read just one section at a time. Cover the right column and explain what each tool would do for order 42. Some tools compete for the same job. Others pass work to each other. You can build the first version with a web page, one server and one database.

## 1. Screen and accessibility

| Technology | What happens on the screen? |
|---|---|
| HTML, CSS, JavaScript | HTML gives the button a name and purpose. CSS makes it visible. JavaScript sends the order when you press it. |
| Angular, React | Both let you build a cart from reusable pieces called components. Angular includes tools for common jobs like forms and routing. React focuses on the screen and lets your team choose other tools for those jobs. |
| Storybook | Show the button in isolation. Preview ready, saving and failed states without placing orders. |
| WCAG AA | A target for web accessibility covering Level A and AA criteria. Try buying with the keyboard alone. Can you see where focus is and hear errors with a screen reader? That checks only part of the target. |
| BITV 2.0 | German accessibility regulation for covered federal public bodies. Check applicable requirements separately from a WCAG review. |

Read the [WCAG conformance levels](https://www.w3.org/TR/WCAG22/#cc1) and [BITV 2.0 scope](https://www.gesetze-im-internet.de/bitv_2_0/__1.html).

## 2. Network and API

An API is an agreement about what you can ask a program to do and what it will send back.

| Technology | Where it helps |
|---|---|
| API | An API is a set of rules for how two programs talk. Imagine you tap **Track order**. Your browser asks the shop for order 42, the shop replies **Shipped**, and the page displays it. The API defines the request and the possible replies. |
| DNS | The Domain Name System helps a browser find a server by name. Before asking the shop for an order, the browser needs an address for the shop. DNS can supply that address, and the browser can reuse it for a while. |
| TCP | TCP delivers a stream of bytes in order, retrying lost data until it succeeds or the connection fails. The shop still needs to confirm it saved your order. |
| HTTP | The browser sends a request with a method and a path. The server replies with a status code and often data. For example, GET /orders/42 asks for one order. HTTPS encrypts the exchange in transit. |
| NGINX | Serve the shop's static files or act as a reverse proxy, forwarding requests to an available server. |
| Kong, Apigee | Both can guard APIs and limit requests. Kong Gateway uses plugins for checks. Apigee groups APIs into products and tracks their use by client apps. |
| AWS API Gateway | Let AWS operate the entry point. A route such as POST /orders can invoke a Lambda function. Choose one gateway to start. |
| API Gateway | A shared entry point that routes each request to the right service. A gateway can also check identity or limit traffic. Kong, Apigee and AWS API Gateway are examples. |
| OData | A standard way to query and update data over HTTP. On a supporting API, `/Orders?$select=Id,Status&$top=5` asks for two fields from up to five orders. The server still checks access. |
| UDP | Sends packets without guaranteeing arrival or order. A live warehouse display might tolerate missing a position update. A purchase needs confirmation. |
| Aeron | A messaging library for fast streams over UDP or between programs on one machine. It can recover lost packets in a reliable stream. A separate business check confirms the order was saved. |

## 3. Server code

| Technology | Which part handles the request? |
|---|---|
| PHP / Laravel | PHP is the language. Laravel matches the URL to a function, helps validate the cart and saves data through its database tools. |
| Kotlin, Java, Quarkus | Kotlin and Java can run on the Java Virtual Machine (JVM). Quarkus is a framework for building services in either language. Pick one language first. |
| Servlets, Struts | A servlet handles a web request in Java. Struts builds on the servlet stack and routes requests to actions such as CreateOrder. |
| JSP, JSTL | A JavaServer Pages template produces HTML on the server. The JSP Standard Tag Library supplies tags such as `<c:forEach>` to list items. |
| Tomcat, Jetty | Both run servlets. A team might deploy a packaged web app to Tomcat or embed Jetty in its own program. Both support embedded use. |
| JBoss EAP, WebLogic, WebSphere | Enterprise application servers with services such as transactions and messaging. Check which Java enterprise APIs the existing application needs before moving it. |
| Spring WebFlux | Handles many requests while they wait for other services. Blocking calls such as plain JDBC on the same event loop can stall other requests. |
| Spring AOP | Apply one action around many method calls, such as timing every checkout service method reached through a Spring proxy. |
| RBAC, AES encryption | Role-based access control decides who can issue refunds. AES is a cipher used to protect data such as stored exports. Use managed encryption and restrict access to keys. |

## 4. Save, find and report

| Technology | What happens to order 42? |
|---|---|
| SQL joins | A join combines matching rows from two tables. An order has a customer ID. Match that ID to the customer table to show the name next to the order. An inner join needs a match. A left join can keep an order even when its customer record is missing. |
| MariaDB | A relational database. Store orders and their items in linked tables. Commit both changes together so a failed save leaves no half-order. |
| JDBC | Java's database interface. Send SQL through a driver and read rows. |
| JPA, Hibernate | JPA defines how Java objects map to tables. Hibernate implements that contract and typically uses JDBC underneath. Saving an Order object can produce an SQL INSERT. |
| Liquibase, DBeaver | Liquibase applies recorded database changes such as adding a status column. DBeaver lets a person inspect the table and run queries. |
| Redis | Keep a fast copy of frequently read data. After a refund, update or remove the cached status so the next reader sees the change. |
| AWS S3, OpenSearch | S3 stores objects such as receipt PDFs. OpenSearch indexes searchable fields so support can find orders by product name. Both can hold data derived from the original order. |
| Snowflake, JasperReports (Jasper) | Snowflake can summarize years of orders for analysts. JasperReports turns query results into formatted documents such as invoices. |

## 5. Work after checkout

| Technology | What starts the work? |
|---|---|
| EDA (event-driven architecture) | A design approach where one service announces a change and other services react independently. A broker such as RabbitMQ can carry the event. |
| JMS, IBM MQ, Solace | JMS is a Java messaging API. A client library implements its calls. A broker such as IBM MQ or Solace holds and routes the messages. |
| BPMN 2.0, Camunda BPM 7.x | BPMN supplies symbols for steps, choices and waits. Camunda 7 can run an executable process, pause for a manager's approval and resume later. |
| Drools | Evaluate business rules such as “refunds above 500 require approval.” Camunda can then route the case to a person. |
| n8n, SnapLogic, Informatica | All connect systems. Try n8n for a webhook that opens a support ticket, SnapLogic for a pipeline between business apps, or Informatica for cleaning customer records before loading a warehouse. |
| AutoSys, CA WA ESP (CAWA ESP) | Schedule dependent jobs. AutoSys can start a nightly export after settlement. ESP Workload Automation can coordinate mainframe jobs with distributed work. |
| WinSCP | Transfer a partner's settlement file over SFTP. A scheduler can trigger the transfer and start reconciliation after it succeeds. |

## 6. Optional AI features

| Technology | What goes in and what comes out? |
|---|---|
| OpenCV, YOLO, RetinaNet, EasyOCR | OpenCV straightens a parcel photo. Choose a detector such as YOLO or RetinaNet to locate labels after appropriate training. EasyOCR reads text inside each crop. Test both detectors on the same photos for speed and missed labels. |
| RAG, LangChain | Retrieval-augmented generation finds relevant return-policy passages and gives them to a model with the question. LangChain can connect the search and model calls. Check that the answer cites an actual passage. |
| ChromaDB, Weaviate, Milvus | Each can search vectors, lists of numbers representing meaning. Try Chroma locally, explore combined keyword and vector search in Weaviate, or benchmark a distributed Milvus setup. Compare results using the same questions and documents. |
| AWS Bedrock, SageMaker | Bedrock gives access to foundation models for tasks like drafting replies. SageMaker supports building, training and hosting models, for example a custom damaged-parcel detector. |

## 7. From a team idea to running software

These tools can finish their work before a customer opens the shop.

| Technology | Job in a release |
|---|---|
| Jira (JIRA), Rally, Confluence, ServiceNow | Track the checkout story in Jira or Rally. Document the design in Confluence. Track an operational incident or production change in ServiceNow. |
| HLD, LLD | High-level design draws the browser, server and database. Low-level design specifies the fields, validation and duplicate-order rule inside the server. |
| Cursor, IBM RAD | Cursor is an editor with AI assistance. IBM Rational Application Developer supports enterprise Java development such as WebSphere projects. Review suggested code and run tests. |
| GitHub, GitLab, AWS CodeCommit | Host Git repositories so teammates can review changes. GitHub Actions and GitLab CI/CD can also run build jobs. |
| Maven, Gradle, Ant | All can build Java projects. Maven uses a standard sequence of phases. Gradle connects programmable tasks. Ant runs explicitly defined targets, often found in older builds. |
| Jenkins, TeamCity | Both automate builds and tests on changes. A Jenkins pipeline or TeamCity build configuration can call the project's existing Maven or Gradle command. |
| Docker, Kubernetes, OpenShift | Docker builds an image containing the app. Kubernetes manages running copies and replaces failed ones. OpenShift packages Kubernetes with additional platform tools such as routes and a developer console. |
| Spinnaker, uDeploy | Both automate releases. Spinnaker can gradually direct traffic to a cloud release. IBM UrbanCode Deploy (uDeploy) promotes component versions through environments. |
| Terraform, AWS CloudFormation, Ansible | Terraform describes resources across providers. CloudFormation manages AWS resources as a stack. Ansible can configure software on the resulting machines. Give each resource a clear owner. |
| AWS EC2, Lambda | On EC2 you manage a virtual machine and its running server. With Lambda you supply a function that AWS invokes for an event. Both can run checkout logic. |
| ShiftLeft, Fortify, Sentinel | Shift left means running checks earlier. ShiftLeft can also mean application security tooling. Fortify can scan source for security issues. HashiCorp Sentinel checks policies such as “storage must be private.” Microsoft Sentinel instead analyzes security events during operations. |

## 8. Test before releasing

| Technology | A small test to try |
|---|---|
| Jasmine, Karma, Jest | Jasmine describes JavaScript tests and expected results. Karma launches tests in browsers and can run Jasmine suites. Jest bundles a runner, assertions and tools for replacing dependencies. Check that an empty cart totals zero. |
| JUnit, Mockito, jMock, PowerMockito | Run a Java test with JUnit. Use Mockito or jMock to stand in for a payment service and simulate a refusal. PowerMockito appears in older suites that replace hard-to-isolate calls such as constructors. |
| Playwright, Cypress, Selenium | All can test a purchase in a browser. Playwright can isolate two shoppers in separate browser contexts. Cypress offers an interactive command log. Selenium WebDriver can drive browsers from several languages. |
| JMeter | Send many requests to a test environment. Compare response times and failure counts as the number of shoppers grows. |

[Practice answering testing questions](../../interview/testing/01-Testing.md)

## 9. Find a production problem

| Technology | Question it helps answer |
|---|---|
| Prometheus, Grafana | How often does checkout fail? Prometheus collects measurements over time. Grafana charts them and can show other sources alongside them. |
| Splunk, Kibana | What happened to order 42? Search indexed logs in Splunk or use Kibana to explore logs in Elasticsearch. Use an order reference instead of logging payment details. |
| AppDynamics, Dynatrace | Which call took most of the time? Both can follow a request across services and show time spent waiting for a database. |
| JFR, JProfiler | What is the JVM doing? Java Flight Recorder records events such as pauses and allocations. JProfiler lets you inspect CPU use and objects in memory interactively. |
| Java JVM performance tuning | Repeat one workload, record a baseline, change one thing and measure again. If a trace shows most time in SQL, inspect that query first. |

[Practice investigating a slow request](../../interview/devops/03-Observability-SRE.md)

**Name assumptions.** This guide reads “Quarkusrbs-mm” as Quarkus. The suffix may be a project name. “Jasper” means JasperReports here. Check which Sentinel product your team uses.

## 10. Browser code and styling

| Technology | What does it do? |
|---|---|
| Vue | Vue builds interactive screens from components. A template reads reactive data, so changing that data can update the displayed value. |
| TypeScript | TypeScript adds type checking to JavaScript. It helps catch mistakes while developing an app and normally compiles to JavaScript for the browser. |
| Sass, SCSS | Sass turns reusable style rules into CSS. SCSS is the CSS-like syntax for writing Sass. The browser receives CSS. |
| DOM, Browser BOM | The DOM represents the document and its elements. The Browser Object Model is a common name for features around the page, such as navigation history and location. |

## 11. Identity and access

| Technology | What does it do? |
|---|---|
| Authentication, Authorization | Authentication establishes who the caller is. Authorization decides whether that caller may perform a particular action on a resource. |
| JWT, Sessions, Cookies | A server session keeps state on the server. A JWT carries claims in a token. A cookie is a browser mechanism for storing and sending a value, such as a session ID. |
| OAuth 2.0, OpenID Connect | OAuth 2.0 supports delegated access to an API. OpenID Connect adds user sign-in and identity information. |
| Spring Security | Spring Security protects Java applications. Its web filters check identity and access rules before protected requests reach a controller. |

## 12. Delivery and background work

| Technology | What does it do? |
|---|---|
| CI/CD | Continuous integration builds and tests changes. Continuous delivery keeps a tested version ready for release. Continuous deployment also automates the production release. |
| Kafka | Kafka stores events in partitioned logs. Independent consumer groups can read the same events and keep track of their own progress. |
| RabbitMQ | A message broker that routes messages to queues. An exchange checks routing rules to find the right queues. A worker takes a message and confirms when it has finished. |
