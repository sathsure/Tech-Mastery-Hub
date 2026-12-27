import { providers, services } from "./cloud-catalog.js";
// Each row names one technology, its job, useful parts, outgoing links and search aliases.
// Read every directed link as "source + verb + target". The UI also shows the reverse view.
export const regions = [
  ["web","Browser & UI","panel","angular","Build a page, handle a click and make the screen accessible."],
  ["wire","Web & APIs","globe","rest-api","Carry a request from a browser to the right service."],
  ["auth","Identity & access","lock","security","Prove identity, check permissions and protect information."],
  ["code","App code","braces","spring","Write business rules and expose them through an application."],
  ["server","Java web stack","server","java","Run Java web code, render pages and manage application services."],
  ["data","Data & storage","database","sql","Keep records, look them up, change schemas and produce reports."],
  ["events","Messaging","message","messaging","Move events between systems without requiring an immediate reply."],
  ["plan","Design & team","users","system-design","Plan the architecture, agree on changes and write code."],
  ["ship","Build & release","branch","devops","Version source, build packages, verify changes and release them."],
  ["test","Testing","flask","testing","Check a small function, a user journey or an entire service under load."],
  ["cloud","Cloud & infra","cloud","devops","Choose a cloud provider or explore tools that work across providers."],
  ["ops","Operations","gauge","observability","Measure health and investigate a slow or broken request."],
  ["ai","AI & vision","sparkles","ai","Find related documents, generate an answer or recognize what is in an image."],
  ["flow","Workflows","route","microservices","Coordinate steps, business decisions, data movement and scheduled work."]
];

const source = `
#web
html|HTML|Defines the content and meaning of a web page.|Elements, attributes, forms, headings|dom:is parsed into the;css:links to style rules in;js:loads behavior written in|markup
css|CSS|Controls layout, colors and responsive behavior.|Selectors, cascade, grid, flexbox|dom:matches elements in the;wcag:can meet the contrast rules in
sass|Sass|Generates CSS from reusable style rules.|Variables, mixins, modules, indented syntax|css:compiles to;scss:supports the syntax
scss|SCSS|The CSS-like syntax of Sass, with braces and semicolons.|.scss files, nesting, mixins|css:compiles to
js|JavaScript|Runs interactions in a browser or logic on a server.|Functions, promises, events, modules|dom:updates page elements through;bom:uses browser features through;node:runs on servers with|JS,ECMAScript
ts|TypeScript|Checks the types in JavaScript-style code before it runs.|Types, interfaces, compiler, generics|js:usually compiles to|TS
dom|DOM|The browser’s live tree of the document.|Document, elements, text nodes, event listeners|html:represents a page in|Document Object Model
bom|Browser BOM|A common name for browser features around the page.|Window, location, history, navigator|dom:provides access to the;http:can navigate to a URL over|Browser Object Model,BOM
angularjs|AngularJS|The original Angular 1.x framework used in legacy apps.|Scopes, controllers, directives|angular:requires migration to move to;js:uses
angular|Angular|Builds a web application from components and services.|Templates, components, router, dependency injection|ts:is usually written in;rxjs:uses streams from;http:can send requests over;dom:renders components into
rxjs|RxJS|Combines changing values such as search text and responses.|Observables, operators, subscriptions|js:is a library for
react|React|Builds a screen from reusable pieces that update with state.|Components, props, hooks, JSX|js:uses;dom:uses React DOM to update the;http:can request data over
vue|Vue|Combines templates with reactive state to update the page.|Components, directives, refs, computed values|js:uses;dom:renders into;http:can request data over|Vue.js
storybook|Storybook|Shows a component separately in states such as loading or failed.|Stories, controls, previews|angular:previews components in;react:previews components in;vue:previews components in
wcag|WCAG AA|An accessibility conformance level covering applicable A and AA criteria for a particular WCAG version.|Keyboard access, contrast, focus, accessible names|html:guides accessible markup in;playwright:has checks you can run in|WCAG 2.2,accessibility
bitv|BITV 2.0|German accessibility regulation for covered federal public bodies. Compliance also involves specific legal requirements.|Accessible content, declarations, feedback mechanisms|wcag:shares criteria with|BITV
#wire
httpd|Apache HTTP Server|Serves web files and can forward requests to application servers.|Virtual hosts, modules, reverse proxy|http:serves;tomcat:can forward API requests to;html:can serve|httpd,Apache httpd
localhost|localhost|Refers to the current network environment through a loopback address.|127.0.0.1, ::1, service ports|http:can be used to test services over;angular:can use a development server for|loopback
dns|DNS|Looks up the address for a host name.|Resolvers, records, caches|udp:often queries over;tcp:also supports queries over|Domain Name System
tcp|TCP|Delivers an ordered stream of bytes and retries lost data.|Connections, acknowledgments, flow control|ip:runs over|Transmission Control Protocol
udp|UDP|Sends separate messages with no built-in guarantee of delivery or order.|Datagrams, ports, checksums|ip:runs over|User Datagram Protocol
ip|IP|Routes packets between networks.|Addresses, packets, routers|ec2:addresses machines on|Internet Protocol
tls|TLS|Protects traffic and helps verify the server’s identity.|Handshake, certificates, encrypted records|tcp:often runs over;aes:can use approved modes of|Transport Layer Security,HTTPS
http|HTTP|Defines requests and responses for the web.|Methods, paths, headers, status codes, body|tls:becomes HTTPS with;dns:often starts by using;nginx:requests can arrive at;json:can carry|HTTPS,HTTP/3
json|JSON|Represents values as text for exchanging data.|Objects, arrays, strings and numbers|js:can be read by|JavaScript Object Notation
rest|REST API|Exposes resources such as orders using a consistent interface.|Resource URLs, HTTP methods, status codes|http:commonly uses;json:often returns;mvc:can be implemented in|REST,API
odata|OData|Defines standard ways to filter, select and explore resources.|Entity sets, metadata, $filter, $select|rest:adds conventions to a;http:uses|Open Data Protocol
graphql|GraphQL|Lets a client ask for exactly the fields it needs.|Schema, queries, mutations, resolvers|http:often uses;json:usually returns
nginx|NGINX|Serves static files or forwards a request to an upstream service.|Listeners, location rules, upstream pools|kong:can proxy requests to;boot:can balance requests across;html:can serve|reverse proxy,load balancer
gateway|API gateway|A common entry point for routing API calls and applying policies.|Routing, rate limits, identity checks|rest:routes requests to a;authn:can perform
kong|Kong|Runs a gateway with plugins for routing, access and traffic control.|Services, routes, plugins, consumers|gateway:implements an;nginx:uses an OpenResty runtime based on;jwt:can validate|Kong Gateway
apigee|Apigee|Manages and publishes APIs with reusable policies and analytics.|API proxies, products, developer portal|gateway:includes an;oauth:can enforce|APIGee,Google Apigee
awsgw|AWS API Gateway|AWS service that publishes HTTP, REST and WebSocket APIs.|Routes, stages, authorizers, integrations|gateway:is a managed;lambda:can invoke;aws:is part of|Amazon API Gateway
cdn|CDN|Caches public assets near the people who request them.|Edge locations, origin, cache rules|s3:can fetch files from;html:can deliver|Content Delivery Network
#auth
mfa|Multi-factor sign-in|Asks for proof from more than one category, such as a password and a device.|Knowledge, possession, biometric factors|authn:strengthens;iam:can secure sign-in for|MFA,multifactor authentication,2FA
csrf|CSRF protection|Checks that a state-changing request came from the expected site.|Anti-CSRF tokens, origin checks, SameSite cookie policy|cookie:helps with requests using;springsec:is supported by|Cross-site request forgery
authn|Authentication|Checks who is making a request.|Credentials, identity provider, proof of identity|session:can establish;oidc:can use;authz:usually comes before|login,AuthN
authz|Authorization|Decides what a caller may do with a resource.|Principal, action, resource, policy|rbac:may use;rest:protects operations on a|AuthZ,permissions
rbac|RBAC|Groups permissions into roles assigned to users or services.|Roles, role assignments, permissions|iam:can be modeled with|role based access control
cookie|Cookies|Small values a browser stores and sends on matching requests.|Name, value, expiry, Secure, HttpOnly, SameSite|session:can carry IDs for;jwt:can also store a;http:travel in headers over|cookie
session|Sessions|Remember a signed-in user between requests using a server-managed record in this pattern.|Session ID, user state, expiry|redis:can store server state in;authn:preserve the result of|session
jwt|JWT|A set of claims packaged as a token. A signed token is normally readable.|Header, claims, signature for a signed JWT|json:encodes claims as;authz:can carry claims used for|JSON Web Token
oauth|OAuth 2.0|Allows a client to access a resource with delegated permissions.|Client, authorization server, scopes, access token|authz:is a framework for;jwt:can use access tokens formatted as|OAuth2
oidc|OpenID Connect|Adds sign-in to OAuth 2.0.|Identity provider, ID token, user info|oauth:builds on;jwt:returns an ID token formatted as|OIDC
springsec|Spring Security|Protects a Spring app by applying authentication and access rules.|Filter chain, authentication providers, authorization manager|spring:integrates with;authn:handles;authz:enforces;jwt:can validate|SecurityFilterChain
aes|AES encryption|A standard symmetric cipher used by established libraries and managed services to protect data.|Secret key, block cipher, authenticated modes such as GCM|s3:can protect stored objects in|AES,Advanced Encryption Standard
iam|AWS IAM|Controls access to AWS resources.|Users, roles, policies, temporary credentials|aws:controls access inside;lambda:grants permissions to|IAM
cors|CORS|Browser rules for when a page can read a response from another origin.|Allowed origins, response headers, preflight|http:uses headers in;springsec:integrates with|Cross Origin Resource Sharing
#code
concurrency|Concurrency|Lets multiple tasks make progress during overlapping periods.|Task scheduling, synchronization, shared state|js:can use the event loop in;webflux:can be managed with|concurrent programming
threads|Multithreading|Uses multiple threads inside a process to run tasks.|Thread stacks, scheduling, locks, worker pools|concurrency:is one way to achieve;tomcat:is used by;jvm:is supported by the|Java threads,thread pool
virtualthreads|Virtual threads|Let the Java runtime schedule many tasks that spend time waiting for I/O.|Carrier threads, scheduling, blocking operations|threads:are a form of;jvm:are scheduled by the|Project Loom
collections|Java Collections Framework|Provides interfaces and implementations for groups of objects and key-value mappings.|List, Set, Queue, Map|java:is part of;streams:can supply data to|ArrayList,HashMap,HashSet
streams|Java Streams|Describe a pipeline that processes values when a terminal operation runs.|Source, filter, map, terminal operation|java:are part of;threads:can run in parallel using|Stream API
micro|Microservices|Split an application into services that can change and deploy independently.|Service boundaries, APIs, data ownership|boot:can be built with;rest:can communicate through a;eda:can use;k8s:can run on|Microservice,Microservices architecture
python|Python|A programming language used for services, data processing and AI.|Functions, modules, packages, interpreter|pytorch:can train models with;opencv:has bindings for;lambda:can run on|Py
java|Java|A language used to implement business rules and services.|Classes, interfaces, collections, exceptions|jvm:compiles to bytecode for the;spring:can build services with;jdbc:can access data through
kotlin|Kotlin|A language with concise syntax and built-in nullability checks.|Data classes, nullable types, coroutines|jvm:can target;java:can use libraries in;boot:can build applications with;quarkus:can also use
jvm|JVM|Executes Java bytecode and manages memory.|Class loading, heap, garbage collector, JIT compiler|jfr:can record events with|Java Virtual Machine
php|PHP|A server language that can generate pages and APIs.|Interpreter, functions, objects, extensions|html:can produce;mariadb:can query
laravel|Laravel|A web framework for PHP applications.|Routes, controllers, Eloquent ORM, middleware|php:is written in;rest:can expose a;redis:can use
spring|Spring Framework|Creates and connects application objects called beans.|Container, bean lifecycle, dependency injection|di:implements;aop:includes|Spring
di|Dependency injection|A class receives its collaborators rather than creating them itself.|Constructor, dependencies, configuration|angular:is also used by;mockito:helps inject mocks from|DI,IoC
boot|Spring Boot|Starts a Spring app with starter libraries and conditional defaults.|Starters, auto-configuration, embedded server support|spring:configures;mvc:can run;webflux:can also run;tomcat:can embed;springsec:can add|SpringBoot
mvc|Spring MVC|Maps HTTP calls to controllers on the servlet stack.|DispatcherServlet, controller, message converter|servlet:runs on;rest:can expose a;jpa:can call services that use
webflux|Spring WebFlux|Handles web requests with reactive streams and nonblocking I/O.|Router or controller, Mono, Flux|spring:is part of;reactor:uses;netty:often runs on|WebFlux
reactor|Project Reactor|Provides asynchronous streams for Java.|Mono for up to one result, Flux for many|jvm:runs on|Mono,Flux
netty|Netty|Handles network connections using event loops.|Channels, handlers, pipelines|tcp:can carry messages over;http:can implement
aop|Spring AOP|Applies a shared behavior around matched method calls.|Proxy, pointcut, advice|spring:wraps beans in;tx:can manage boundaries for|Aspect Oriented Programming
quarkus|Quarkus|Builds Java services with much of the setup handled at build time.|Extensions, dependency injection, native executable support|jvm:can run on;hibernate:can integrate;k8s:can deploy to|Quarkusrbs-mm,Quarkus rbs-mm
node|Node.js|Runs JavaScript outside the browser, including on servers.|V8 engine, event loop, standard modules|rest:can implement a;npm:uses packages installed with|NodeJS
#server
jdk|JDK|A toolkit for compiling, running and debugging Java applications.|javac compiler, java launcher, debugger, runtime|java:compiles source written in;jvm:includes a;maven:can supply the compiler for|Java Development Kit
jre|JRE|The runtime needed to execute compiled Java applications.|Virtual machine, core libraries and runtime files|jvm:includes a;jdk:covers runtime features of the|Java Runtime Environment
javaee|Java EE|Earlier name for the enterprise Java specifications.|Servlets, persistence, messaging APIs|jakarta:continued under the name|J2EE,javax
jakarta|Jakarta EE|A family of standard APIs for enterprise Java.|Servlet, Persistence, Messaging, CDI|servlet:defines;jpa:defines;jms:includes|jakarta
servlet|Servlets|Java components that handle web requests in a container.|Request, response, filters, lifecycle|http:handle;tomcat:can run in;jetty:can run in|Servlet,Jakarta Servlet
jsp|JSP|A page template rendered on a Java server.|Markup, expression language, tag libraries|servlet:is translated into;jstl:can use;html:usually generates|JavaServer Pages,Jakarta Pages
jstl|JSTL|Standard tags for loops, conditions and formatting in JSP.|Core tags, formatting tags, functions|jsp:is used inside|Jakarta Tags
jasperengine|Tomcat Jasper|Tomcat’s implementation of the JSP engine.|Page compiler, generated servlet classes|jsp:compiles;tomcat:ships with|Jasper
struts|Struts|An action-based MVC framework for Java web apps.|Actions, interceptors, results|servlet:runs on;jsp:can render views with|Apache Struts,Struts 2
tomcat|Apache Tomcat|An HTTP server and servlet container that runs Java web applications.|Connectors, servlet engine, JSP engine|jvm:runs on|Tomcat
jetty|Jetty|An HTTP server and embeddable servlet container.|Connectors, handlers, servlet support|jvm:runs on;boot:can be embedded in|Eclipse Jetty
jboss|JBoss EAP|Red Hat’s enterprise Java application server.|Web container, transactions, messaging, management|jakarta:implements APIs from;wildfly:is based on|JBoss
wildfly|WildFly|Community application server in the JBoss lineage.|Undertow, deployment services, management model|jakarta:implements APIs from|JBoss AS
weblogic|WebLogic|Oracle’s application server for enterprise Java workloads.|Domains, managed servers, data sources|jdbc:manages connection pools for;servlet:hosts|Oracle WebLogic
websphere|WebSphere|IBM’s family of Java application runtimes.|Application hosting, administration, data sources|servlet:hosts;ibmmq:can integrate with|IBM WebSphere
#data
btree|B-tree index|Narrows a database lookup by following sorted keys through a balanced tree of pages.|Root, separators, leaf pages, page splits|postgres:is supported by;mysql:is supported by;sql:can speed up queries written in|B+ tree,B-tree,B+tree,B tree,indexing
sql|SQL|A language for defining and querying related data.|Tables, joins, indexes, transactions|mariadb:runs on;postgres:runs on;mysql:runs on|Structured Query Language
tx|Transactions|Group related writes so they succeed or fail together.|Begin, commit, rollback, isolation|jdbc:can be controlled through;jpa:can wrap work done with
jdbc|JDBC|Java’s API for sending database commands through a driver.|DataSource, Connection, PreparedStatement, ResultSet|sql:executes;dbdriver:uses|Java Database Connectivity
dbdriver|JDBC driver|Translates Java database calls into a specific database protocol.|Connection handling, protocol, type mapping|mariadb:can target;postgres:can target|database driver
jpa|JPA|The Java persistence specification for mapping objects to tables.|Entity, EntityManager, persistence context|hibernate:can be implemented by|Jakarta Persistence,Java Persistence API
springdata|Spring Data JPA|Generates typical repository operations from Java interfaces.|Repository interfaces, derived queries, paging|jpa:uses;boot:is often configured by|JpaRepository
hibernate|Hibernate|Maps Java objects to rows and tracks their changes.|Entity mapping, session, dirty checking, lazy loading|jdbc:typically uses;sql:generates|ORM
mariadb|MariaDB|A relational database from the MySQL family.|Tables, indexes, storage engines|tx:supports;mysql:shares a common origin with
mysql|MySQL|A relational database often used for web applications.|InnoDB, tables, indexes, replication|tx:supports
postgres|PostgreSQL|A relational database with extensible types and queries.|Tables, indexes, JSON support, extensions|tx:supports|Postgres
liquibase|Liquibase|Applies and tracks database changes across environments.|Changelogs, changesets, checksums|jdbc:can apply migrations over;jenkins:can run inside
flyway|Flyway|Runs versioned database migrations in order.|Migration scripts, history table|sql:applies scripts written in;boot:integrates with
dbeaver|DBeaver|A graphical client for exploring databases and running queries.|Connection manager, SQL editor, result grid|jdbc:connects through;sql:helps write
redis|Redis|A fast data store often used for cached values and session records.|Keys, values, data structures, expiry|mariadb:can cache results from
snowflake|Snowflake|An analytics platform for querying data from many systems.|Storage, virtual warehouses, cloud services|sql:accepts;s3:can load data from
jasper|JasperReports|Turns application data into formatted documents such as invoices.|JRXML template, data source, report exporter|jdbc:can fetch rows with;java:can run in apps using|Jasper,Jaspersoft
#events
webhook|Webhook|Tells another system that something happened by calling its URL.|Event, callback URL, payload, delivery status|http:sends an event over;jenkins:can start a build in;n8n:can trigger a workflow in
eda|Event-driven architecture|One service announces a change. Other services decide how to react.|Producer, event, channel, consumers|webhook:can use a|EDA,event driven architecture
jms|JMS|Java Message Service defines how Java code sends and receives messages. Its current name is Jakarta Messaging.|Connection factory, destination, message, consumer|java:is a messaging API for|Java Message Service,Jakarta Messaging,javax.jms,jakarta.jms
ibmclient|IBM MQ JMS client|IBM’s Java library turns JMS calls into operations on IBM MQ queues and topics.|IBM MQ classes, connection factory, producer, consumer|jms:implements;ibmmq:connects to|IBM MQ classes for JMS,IBM MQ classes for Jakarta Messaging
rabbitclient|RabbitMQ JMS client|RabbitMQ’s Java library lets an application use JMS calls to send and receive messages through RabbitMQ.|JMS interfaces, RabbitMQ Java client, connection factory|jms:implements;rabbit:connects to|RabbitMQ JMS Client library
solaceclient|Solace JMS client|Solace’s Java library lets a JMS application use a Solace event broker.|Connection factory, session, destinations|jms:implements;solace:connects to|Solace Jakarta Messaging API,Solace JMS API
ibmmq|IBM MQ|A broker that holds messages in queues and delivers them to receiving applications.|Queue managers, queues, channels|eda:can carry events for;camunda:can supply messages to|MQSeries
solace|Solace|The Solace event broker routes messages from publishers to matching subscriptions and queues.|Topics, queues, subscriptions, message routing|eda:can carry events for|PubSub+,Solace Event Broker
kafka|Kafka|An event streaming platform that keeps events for consumers to read again. Order is preserved within a partition.|Topics, partitions, offsets, consumer groups|eda:can carry events for;snowflake:can supply data to|Apache Kafka
rabbit|RabbitMQ|A broker that routes messages through exchanges into queues for workers to process.|Exchanges, bindings, queues, acknowledgments|eda:can carry events for|Rabbit MQ
aeron|Aeron|Low-latency messaging over a network or shared memory.|Media driver, publications, subscriptions|udp:can transport data over;java:offers a client for|Aeron Transport
outbox|Transactional outbox|Saves an event alongside a business change before publishing it.|Event table, relay, retry handling|tx:stores records inside;kafka:can publish to|outbox
#plan
hld|High-level design|Shows the big pieces and how systems communicate.|System boundaries, services, data flow, scaling decisions|lld:guides;eda:can describe;rest:can outline a|HLD
lld|Low-level design|Describes how a specific part will work.|Classes, interfaces, algorithms, error paths|java:can be implemented in;sql:can include queries in|LLD
jira|Jira|Tracks changes from a request through delivery.|Issues, boards, sprints, workflows|confluence:can link specifications in;github:can link pull requests on|JIRA
confluence|Confluence|Keeps shared team notes and decision records.|Spaces, pages, templates|hld:can document;lld:can document
rally|Rally|Plans work and tracks delivery across agile teams.|Backlogs, iterations, releases|git:can link tasks to commits in|CA Agile Central
servicenow|ServiceNow|Coordinates support incidents and controlled changes.|Tickets, approvals, service catalog|jira:can send engineering tasks to;dynatrace:can receive alerts from|ServiceNOW,ITSM
cursor|Cursor|A code editor with AI help for understanding and editing code.|Editor, project context, assisted edits|git:tracks files using;ts:can edit|Cursor tool
rad|IBM RAD|An IDE for Java and enterprise web applications.|Eclipse workbench, project tools, server adapters|websphere:can deploy to;java:helps develop code in|Rational Application Developer
winscp|WinSCP|Transfers files between a workstation and remote hosts.|Saved sites, transfer queue, scripting|ec2:can upload to a host on;ssh:uses SFTP over
ssh|SSH|Provides protected remote access to a server.|Host verification, authentication, channels|tcp:runs over;ec2:can connect to a host on|Secure Shell,SFTP
#ship
ci|Continuous integration|Builds and checks small changes frequently so failures surface early.|Trigger, build job, tests, status check|git:can start with a commit in;jenkins:can run on;cd:provides tested changes for|CI,CI/CD
cd|Continuous delivery|Keeps a tested release ready to deploy. Continuous deployment also automates the final production step.|Artifact, environment, checks, rollout|spinnaker:can use;udeploy:can also use;k8s:can target|CD,CI/CD,Continuous deployment
git|Git|Records and combines changes to source code.|Commits, branches, merges, remotes|github:can push a repository to;gitlab:can push a repository to;codecommit:can push a repository to|version control
github|GitHub|Hosts Git projects and pull requests.|Repositories, reviews, issues, Actions|jenkins:can trigger;actions:includes
gitlab|GitLab|Hosts source, reviews and automated delivery jobs.|Projects, merge requests, pipelines, runners|docker:CI runners can build images with;k8s:CI jobs can deploy to|GitLab CI
codecommit|AWS CodeCommit|AWS-hosted private Git repositories.|Repositories, branches, pull requests|iam:uses permissions from;aws:is part of|CodeCommit
actions|GitHub Actions|Runs automated jobs on repository events.|Workflows, jobs, steps, runners|maven:can run;docker:can build images with
maven|Maven|Builds Java projects using a standard lifecycle.|pom.xml, dependencies, plugins, goals|mbom:can import a;junit:can run;java:compiles|Apache Maven
mbom|Maven BOM|Aligns dependency versions across Java modules.|POM with dependencyManagement entries|boot:can align libraries for|BOM,Bill of materials
gradle|Gradle|Runs build tasks and resolves dependencies.|Build scripts, tasks, plugins, wrapper|kotlin:can use scripts in;java:compiles;junit:can run
ant|Ant|Runs build tasks defined in an XML file.|build.xml, targets, tasks|java:can compile|Apache Ant
npm|npm|Installs JavaScript packages and runs project scripts.|Registry, package.json, lockfile|ts:can install tooling for;angular:can install;react:can install
jenkins|Jenkins|Runs automated build, test and deployment jobs.|Jenkinsfile, controller, agents, stages|maven:can run;docker:can build images with;spinnaker:can start a release in|CI/CD
teamcity|TeamCity|Builds and tests projects on agents.|Build configurations, agents, build chains|gradle:can run;udeploy:can hand artifacts to
spinnaker|Spinnaker|Coordinates releases to cloud environments.|Applications, pipelines, deployment stages|k8s:can deploy to;ec2:can deploy to
udeploy|IBM DevOps Deploy|Promotes component versions between environments.|Components, processes, environments, agents|websphere:can deploy to;tomcat:can deploy to|uDeploy,IBM UrbanCode Deploy,UrbanCode Deploy,UCD
#test
jasmine|Jasmine|Describes expected JavaScript behavior with readable tests.|Suites, specs, matchers, spies|js:tests;karma:specs can run under
karma|Karma|Legacy test runner that launches browsers to execute tests.|Browser launchers, framework adapters, reporters|angular:runs tests in older setups for;vitest:can sometimes give way to
jest|Jest|Runs JavaScript tests with assertions and mocks.|Runner, matchers, snapshots, mocks|js:tests;react:often tests components in
vitest|Vitest|Runs JavaScript tests using the Vite toolchain.|Runner, assertions, mocks, browser mode|ts:can test;vue:is often used with
junit|JUnit|Defines and runs repeatable tests for JVM code.|Test methods, assertions, setup and cleanup|java:tests;mockito:can use test doubles from|Junit
mockito|Mockito|Replaces collaborators with controllable test doubles.|Mocks, stubs, spies, verification|java:helps isolate classes in
jmock|jMock|Tests object interactions against declared expectations.|Mock context, expectations, verification|junit:works with|Jmock
power|PowerMockito|An API from PowerMock used in older suites for difficult-to-mock code.|PowerMock runner, bytecode changes, Mockito integration|mockito:extends capabilities of older versions of;junit:is often used with version 4 of|PowerMock
jmeter|JMeter|Simulates many requests to measure service performance.|Thread groups, samplers, assertions, listeners|http:can load test over;tuning:provides load for|Apache JMeter,load testing
selenium|Selenium|Controls browsers through WebDriver.|Drivers, locators, waits, Grid|dom:finds elements in the;junit:can be driven from
playwright|Playwright|Automates browser journeys across browser engines.|Browser contexts, locators, auto-waiting, traces|dom:interacts with the;ts:can run tests written in
cypress|Cypress|Tests web pages and components with a browser-based runner.|Command queue, assertions, network interception|dom:interacts with the;js:runs tests written in
shift|Shift left|Check quality and security earlier in delivery so defects are caught before release.|Early tests, code review, automated checks|jenkins:can be practiced in;fortify:can include early scans with|ShiftLeft
shifttool|ShiftLeft tooling|Application security tools associated with the ShiftLeft and Qwiet AI names.|Code scanning, findings, triage|shift:can support;gitlab:can scan code in|ShiftLeft,Qwiet AI
fortify|Fortify|Application security testing tools for source and running apps.|Static analysis, dynamic analysis, finding reports|jenkins:can integrate with;shift:can support|OpenText Fortify
policy|HashiCorp Sentinel|Evaluates rules before a proposed infrastructure change is allowed.|Policy language, imports, enforcement levels|terraform:can check a plan in managed deployments of|Sentinel,Sentinel tools,policy as code
#cloud
iac|Infrastructure as code|Defines environments in files that a team can review and apply again.|Resource definitions, parameters, execution plan|terraform:can be implemented with;cfn:can also use;git:can be versioned in|IaC
aws|AWS|Cloud services for compute, storage, identity and managed applications.|Regions, availability zones, accounts|ec2:offers compute via;lambda:offers functions through;s3:offers object storage through;iam:controls permissions with|Amazon Web Services
ec2|AWS EC2|Rents virtual machines for running applications.|Instance types, machine images, disks, networking|docker:can host containers built with;boot:can host|EC2,Amazon EC2
lambda|AWS Lambda|Executes functions when events arrive.|Handler, triggers, memory and timeout settings|s3:can process uploads from;node:can run code with|Lambda
s3|Amazon S3|Stores files as objects under keys in buckets.|Buckets, objects, keys, versioning|aws:is part of|AWS S3,S3
terraform|Terraform|Describes infrastructure and plans changes before applying them.|HCL configuration, providers, state, plan|aws:can provision resources on;k8s:can manage resources in|IaC,infrastructure as code
cfn|CloudFormation|Creates AWS resources as a managed stack.|Templates, change sets, stack events|aws:provisions resources on;ec2:can create instances in|AWS CloudFormation
ansible|Ansible|Automates server setup and configuration.|Inventory, playbooks, modules, roles|ssh:commonly connects over;ec2:can configure hosts on
docker|Docker|Builds images and runs containers on a host.|Dockerfile, image layers, engine, containers|oci:builds a;k8s:builds images usable by;boot:can package
oci|Container image|A packaged filesystem and metadata used to start a container.|Layers, manifest, configuration|registry:can be published to an|OCI image
registry|Image registry|Stores versioned container images for deployment.|Repositories, tags, digests|k8s:provides images to|Docker Hub
k8s|Kubernetes|Schedules containers and keeps the desired number running.|Pods, deployments, services, control plane|oci:starts containers from a;kubelet:uses a node agent called;pod:schedules;prom:can expose metrics to|K8s
openshift|OpenShift|Red Hat’s application platform built around Kubernetes.|Cluster operators, routes, web console, build services|k8s:includes and extends;registry:can include an|Red Hat OpenShift
helm|Helm|A package manager for Kubernetes. It installs and updates groups of resources from a chart.|Charts, templates, values, releases|k8s:installs resources in
kubelet|Kubelet|The node agent makes sure the containers described in a pod are running.|Pod specification, image policy, health checks|cri:talks to runtimes through;pod:manages
cri|Container Runtime Interface|The API a kubelet uses to ask a runtime to pull images and start containers.|Image service, runtime service|containerd:can be implemented by|CRI
containerd|containerd|A runtime that can fetch images and manage containers on a Kubernetes node.|Image store, snapshots, tasks|oci:can pull a;registry:can fetch images from an
pod|Pods|A pod groups one or more containers that Kubernetes schedules together.|Containers, networking, volumes|oci:start containers from a|Kubernetes pod
#ops
prom|Prometheus|Collects measurements such as request rate over time.|Scrape targets, time series, PromQL, alert rules|otel:can collect metrics via|metrics
grafana|Grafana|Visualizes measurements and logs from data sources.|Dashboards, panels, queries, alerts|prom:can query;elastic:can query
splunk|Splunk|Searches operational events and logs to investigate problems.|Inputs, indexes, SPL queries, dashboards|otel:can ingest telemetry from
elastic|Elasticsearch|Indexes documents for search and analysis.|Indexes, mappings, shards|json:indexes documents encoded in
kibana|Kibana|Explores indexed events and shows dashboards in the Elastic Stack.|Discover, visualizations, dashboards|elastic:queries
opensearch|OpenSearch|Indexes text and vectors for searching and filtering.|Indexes, shards, search APIs, dashboards|elastic:began as a fork of;rag:can retrieve documents for|AWS OpenSearch
awssearch|Amazon OpenSearch Service|Managed AWS service for deploying search workloads.|Domains, indexes, endpoints, access policies|opensearch:can run;aws:is part of|AWS OpenSearch Service
otel|OpenTelemetry|Collects and exports telemetry in a common format.|Instrumentation, traces, metrics, logs, collector|boot:can instrument;dynatrace:can export data to|OTel
appd|AppDynamics|Traces application transactions and finds slow components.|Agents, business transactions, diagnostics|jvm:can instrument the;tuning:can guide|Cisco AppDynamics
dynatrace|Dynatrace|Monitors services, infrastructure and dependencies.|Agents, service maps, traces, alerts|k8s:can monitor;tuning:can guide
jfr|JFR|Captures timestamped events from a running JVM.|Event types, recordings, stack traces|tuning:provides evidence for|Java Flight Recorder,JDK Flight Recorder
jprofiler|JProfiler|Inspects JVM performance interactively.|CPU samples, memory analysis, thread views|jvm:profiles the;tuning:guides
tuning|JVM performance tuning|Measure a bottleneck, change one thing, then compare under the same load.|Latency, CPU, memory, garbage collection, threads|jvm:targets the|JVM tuning,Performance tuning Java JVM,Java JVM performance tuning
ms|Microsoft Sentinel|Collects security events and helps teams investigate incidents.|Connectors, analytics rules, incidents, playbooks|servicenow:can open incidents in|Azure Sentinel,Sentinel tools
sentinel|Alibaba Sentinel|Protects services from overload and cascading failures.|Flow limits, circuit breakers, runtime metrics|boot:can protect services built with|Sentinel tools
#ai
llm|Language model|Generates text from a prompt and its context.|Tokens, trained weights, context window|bedrock:can be accessed through|LLM,generative AI
rag|RAG|Retrieves relevant evidence and supplies it to a model before it answers.|Retrieval, prompt context, generation, citations|embedding:can search with;llm:provides retrieved text to a|Retrieval augmented generation
chain|LangChain|Connects models and tools into an application workflow.|Model adapters, retrievers, tools, agents|rag:can implement;bedrock:can call;chroma:can retrieve from|Langchain
embedding|Embeddings|Represent text or images as vectors so similar items can be found.|Encoder, numerical vector, similarity score|vector:can be indexed in a|vector embedding
vector|Vector database|Stores vectors with metadata to find similar items.|Similarity index, distance metric, filters|rag:supplies passages to|vector DB
chroma|ChromaDB|Stores embeddings and documents in searchable collections.|Collections, IDs, embeddings, metadata|vector:is a;rag:can support|Chroma
weaviate|Weaviate|Combines vector similarity and keyword search.|Collections, vectors, filters, hybrid retrieval|vector:is a
milvus|Milvus|Indexes and searches large collections of vectors.|Collections, partitions, indexes, queries|vector:is a
bedrock|Amazon Bedrock|AWS service for using managed foundation models.|Model APIs, knowledge bases, guardrails|aws:is part of;rag:can support|AWS Bedrock
sagemaker|SageMaker AI|Trains and hosts machine learning models on AWS.|Training jobs, model artifacts, endpoints|s3:can read training data from;aws:is part of|AWS SageMaker,SageMaker
opencv|OpenCV|Reads, crops and transforms images or video frames.|Pixel arrays, filters, transforms, image codecs|yolo:can prepare images for;retina:can prepare images for;ocr:can crop text for
yolo|YOLO|A family of detectors that find and label objects in an image.|Feature extraction, bounding boxes, class scores|ocr:can find labels for;pytorch:can be implemented in
retina|RetinaNet|A one-stage object detector that uses focal loss during training.|Feature pyramid, box head, class head|pytorch:can be implemented in;ocr:can find text for
ocr|EasyOCR|Recognizes text in an image, such as a parcel label.|Text detector, recognition model, confidence score|pytorch:uses;s3:can read images downloaded from|OCR
pytorch|PyTorch|A framework for training and running neural networks.|Tensors, automatic differentiation, modules|sagemaker:can be used in
tensorflow|TensorFlow|Builds, trains and serves machine learning models.|Tensors, operations, Keras integration|sagemaker:can be used in
#flow
bpmn|BPMN 2.0|A standard diagram language for describing a business process.|Events, tasks, gateways, sequence flows|camunda:executable models can run on|BPMN,Business Process Model and Notation
camunda|Camunda|Coordinates multi-step processes such as payment and fulfillment.|Process model, execution engine, workers, user tasks|drools:can delegate decisions to;rest:workers can call a
cam7|Camunda BPM 7.x|The Camunda 7 generation with a Java process engine.|Engine, Java delegates, external tasks, relational database|camunda:is a generation of;java:can run inside apps using;cam8:requires migration to move to|Camunda 7,Camunda 7.x
cam8|Camunda 8|The Camunda generation built around the Zeebe orchestration engine.|Zeebe, job workers, operations and task interfaces|camunda:is a generation of;bpmn:executes supported elements of|Zeebe
drools|Drools|Evaluates business rules such as discount eligibility.|Facts, rules, working memory, agenda|java:integrates with
n8n|n8n|Connects services with visual automation workflows.|Triggers, nodes, credentials, executions|rest:can call a;slack:can post a notification to
slack|Slack|A team messaging app that can receive automated updates.|Channels, messages, integrations|jira:can link to issues in
snap|SnapLogic|Connects business applications and data systems with integration pipelines.|Connectors called Snaps, pipelines, runtime nodes|snowflake:can load data into;rest:can connect to a
informatica|Informatica|Tools for integrating, transforming and governing data.|Sources, mappings, transformations, targets|snowflake:can load data into;mariadb:can extract records from
autosys|AutoSys|Schedules dependent batch jobs across distributed systems.|Jobs, dependencies, calendars, agents|informatica:can schedule data jobs in|CA AutoSys
esp|CA WA ESP|Coordinates enterprise workloads including mainframe schedules.|Events, applications, job dependencies|autosys:can share job duties with|CAWA ESP,ESP Workload Automation
`;

export const groups = new Map(regions.map(([id,name,icon,guide,description],index) =>
  [id,{id,name,icon,guide,description,index,items:[]}]));
export const tools = new Map();
export const links = [];
let group;
for (const line of source.trim().split("\n")) {
  if (line.startsWith("#")) { group = groups.get(line.slice(1)); continue; }
  const [id, name, job, inside, relations, aliases=""] = line.split("|");
  if (tools.has(id) || !group || !relations) throw new Error("Invalid technology entry " + id);
  const entry = {id,name,job,inside,aliases:aliases.split(",").filter(Boolean),group:services.has(id)?"cloud":group.id,peers:[],connections:[]};
  tools.set(id, entry);
  groups.get(entry.group).items.push(entry);
  for (const pair of relations.split(";")) {
    const [to,verb] = pair.split(":");
    links.push({from:id,to,verb});
  }
}
// Cloud service IDs stay stable across the map, résumé, comparison and poster.
function addCloudTopic(id,name,job,inside,aliases) {
  if (tools.has(id)) throw new Error("Duplicate cloud topic "+id);
  const entry={id,name,job,inside,aliases,group:"cloud",peers:[],connections:[]};
  tools.set(id,entry);
  groups.get("cloud").items.push(entry);
}
for (const [id,[name,aliases]] of providers) {
  if (!tools.has(id)) addCloudTopic(id,name,name+" provides managed services for building and running applications.","Compute, storage, networks, identity",aliases.split(","));
  if (id!=="aws") links.push({from:id,to:"terraform",verb:"can be configured with"});
}
const connectionsByJob={
  "Managed Kubernetes":["k8s","manages clusters running"],
  "Image registry":["registry","is a managed"],
  "Object storage":["cdn","can supply files to a"],
  "Access control":["authz","enforces"],
  "API gateway":["gateway","is a managed"],
  "Relational database":["sql","supports"],
  "Publish and subscribe":["eda","can carry events for"],
  "Infrastructure as code":["iac","supports"],
  "Content delivery":["cdn","is a"],
  "Task queue":["micro","can distribute work between"],
  "Monitoring":["k8s","can monitor"],
  "Machine learning":["llm","can train a"],
  "Foundation models":["llm","can provide access to a"]
};
for (const [id,service] of services) {
  const {name,example,parts,aliases,role,provider}=service;
  if (name) addCloudTopic(id,name,example,parts,aliases);
  if (!tools.has(id)) throw new Error("Unknown service "+id);
  const adjacent=to=>links.some(e=>(e.from===id && e.to===to)||(e.to===id && e.from===to));
  if (!adjacent(provider)) links.push({from:id,to:provider,verb:"is part of"});
  const task=connectionsByJob[role];
  if (task && !adjacent(task[0])) links.push({from:id,to:task[0],verb:task[1]});
}
for (const link of links) {
  tools.get(link.from).connections.push(link);
  tools.get(link.to).connections.push(link);
}
