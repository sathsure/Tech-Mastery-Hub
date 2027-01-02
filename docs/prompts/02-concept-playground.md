# MASTER PROMPT ADDENDUM
# UNIVERSAL INTERACTIVE TECHNOLOGY AND CONCEPT SIMULATION ENGINE

Read this entire addendum together with the previously supplied
Tech Mastery Hub master prompt.

Merge these requirements into the existing implementation plan,
architecture, data models, visualization engine, simulation engine,
user interface and acceptance criteria.

Do not implement this addendum as an isolated application,
independent prototype or disconnected collection of demonstrations.

Where requirements overlap, consolidate them.

Where requirements conflict, the more specific requirements in
this addendum take precedence.

Every example mentioned in this addendum is illustrative.

Apply the underlying behaviour universally across all applicable
technologies, concepts, architectures, algorithms, data structures,
professional roles and application scenarios.

Never restrict implementation to the examples provided.

============================================================
1. REVISED PRODUCT VISION
============================================================

Transform Tech Mastery Hub into an interactive environment where
users learn how technology actually works by visually operating,
modifying and experimenting with software systems.

The platform must answer:

- What is this?
- Why does it exist?
- What problem does it solve?
- Where is it used?
- What exists inside it?
- What exists underneath it?
- What does it depend on?
- What happens before it?
- What happens inside it?
- What happens after it?
- How does information reach it?
- How does information return?
- What happens when it is replaced?
- What happens when it is removed?
- What happens when it fails?
- What other solutions exist?
- Why would someone choose one solution over another?
- How is this implemented in real applications?

The primary learning experience must be visual, interactive,
stateful and driven by user actions.

Avoid creating conventional static flowcharts, technology cards,
long articles, passive animations or documentation-heavy pages.

Users must be able to experiment directly with the concepts.

============================================================
2. COMPLETE REDESIGN AND PRESERVATION OVERRIDE
============================================================

Preserve the following existing product sections:

1. Interview Preparations.
2. References.

Preserve all content, functionality, routes, supporting assets,
question banks, answers, interview questions, saved progress,
bookmarks and dependencies belonging to these sections.

This includes interview-related content currently maintained
under different section names.

Verify both preserved sections before and after restructuring.

Retain essential repository infrastructure, security controls,
build configuration and deployment functionality.

Create a recoverable checkpoint before destructive changes.

Remove and completely redesign all other existing product
experiences, including:

- Tech Brain.
- Existing technology visualization.
- Legacy learning dashboards.
- Existing article-oriented technology pages.
- Existing navigation structures outside preserved sections.
- Redundant layouts.
- Static technology relationship diagrams.
- Obsolete learning modules.
- Unnecessary design systems and components.

Reuse accurate underlying technical information where beneficial.

Do not preserve obsolete user interfaces merely because they
already exist.

The redesigned platform should have a consistent visual identity.

============================================================
3. VIDEO-INSPIRED INTERACTIVE VISUALIZATION
============================================================

Use the supplied Stock_Market.mp4 as a visual communication
reference where available.

Identify and apply its useful visual principles:

- Dark, minimal background.
- Compact outlined components.
- Logical grouping through nested containers.
- Small recognizable icons.
- Directional connectors.
- Moving transaction indicators.
- Individual requests travelling through the system.
- Progressive introduction of new components.
- Selective highlighting of active components.
- Animated queue insertion and removal.
- Multiple users triggering concurrent operations.
- Visible server selection.
- Internal component expansion.
- Live state changes.
- Synchronized execution.
- Minimal explanatory text.

Produce an original interactive implementation.

Do not embed the reference video as the learning experience.

Do not generate a prerecorded video.

Do not display a sequence of static images.

Do not use voiceovers.

Do not require narration.

Do not use decorative animation unrelated to execution.

Build a live, interactive, programmable simulation using actual
rendered components, connectors and state transitions.

Every animation must represent a meaningful operation.

Users must be able to:

- Pause execution.
- Inspect any component.
- Replace components.
- Modify configuration.
- Change inputs.
- Introduce failures.
- Replay the scenario.
- Execute one operation at a time.
- Compare previous and current outcomes.

The visual experience should explain the concept even when
the user reads very little text.

============================================================
4. CONTEXT-SENSITIVE DRAG-AND-DROP ENGINE
============================================================

Make drag and drop context-sensitive throughout the platform.

When users select a component, dynamically determine:

- Its primary responsibility.
- Its current architectural role.
- Its input and output contracts.
- Its upstream dependencies.
- Its downstream dependencies.
- Its supported alternatives.
- Its optional extensions.
- Its required adapters.
- Its supported configuration changes.

Display only relevant options in the contextual replacement tray.

Do not present the entire technology inventory during replacement.

Organize available actions into:

GREEN
Directly compatible options.

YELLOW
Compatible with limitations or configuration changes.

ORANGE
Migration or architectural redesign required.

BLUE
Related components that can be added.

PURPLE
Alternative architectural approaches.

RED
Invalid combinations when explicitly inspected.

GREY
Unverified or insufficiently understood combinations.

Unrelated components must be excluded from replacement suggestions.

Examples:

Selecting REST should expose relevant API approaches such as:

- SOAP.
- GraphQL.
- gRPC.
- Appropriate RPC approaches.

It may separately expose configurable representation formats:

- JSON.
- XML.
- Other supported media types.

It must not offer Hibernate, Jenkins or MariaDB as REST replacements.

Selecting Hibernate should expose relevant persistence alternatives.

Selecting MariaDB should expose applicable database alternatives.

Selecting Angular should expose applicable UI framework and
frontend architecture alternatives.

Selecting a message broker should expose messaging alternatives
appropriate to the selected messaging requirements.

These examples must be generated through shared compatibility
rules and metadata.

Do not implement individual hardcoded dropdowns for every technology.

Support an optional Explore All mode where users can deliberately
inspect invalid combinations and understand why they are invalid.

An invalid replacement must explain the correct architectural
position of the proposed technology where applicable.

============================================================
5. DISTINGUISH REPLACE, ADD, CONFIGURE AND RESTRUCTURE
============================================================

Dragging one technology onto another must identify the intended
operation.

Supported operations:

- Replace.
- Add alongside.
- Insert between.
- Wrap.
- Configure.
- Extend.
- Change implementation.
- Change protocol.
- Change data format.
- Change runtime.
- Change infrastructure.
- Remove.
- Restructure architecture.

Example:

Dragging Redis between a service and a database may introduce
a caching layer.

Dragging XML onto a REST endpoint may change its representation
format.

Dragging Kotlin onto a Java-based Spring Boot application may
change its implementation language.

Dragging a BFF between a frontend and backend services may
introduce an architectural layer.

Dragging a load balancer before multiple servers may introduce
traffic distribution.

Dragging Grafana onto Prometheus may configure visualization
of collected metrics.

The system must automatically determine plausible operations
and present their effects before applying changes.

============================================================
6. NESTED TECHNOLOGY AND INTERNAL STRUCTURE ENGINE
============================================================

Represent what exists inside, underneath and around every
applicable technology.

Support expandable nested containers.

Distinguish between:

- Physical containment.
- Logical containment.
- Runtime containment.
- Deployment containment.
- Library dependency.
- Framework integration.
- Implementation relationship.
- Interface and implementation.
- Protocol layering.
- Abstraction and underlying mechanism.
- External service dependency.
- Configuration relationship.

Do not misrepresent a dependency as a physically contained
component.

Example:

When expanding a typical Spring Boot persistence architecture,
allow users to discover:

- Spring Data JPA repository.
- Jakarta Persistence API.
- Hibernate ORM implementation.
- Persistence context.
- Entity manager.
- SQL generation.
- JDBC API.
- Connection pool.
- Database driver.
- Database connection.
- MariaDB server.
- Database storage engine.
- Tables.
- Indexes.
- Data pages.

Make clear that these components have different responsibilities
and are not necessarily physically embedded inside one another.

When expanding a backend application, show applicable internals:

- Embedded web server.
- Filters.
- Security filter chain.
- Request dispatcher.
- Controller.
- Service.
- Business logic.
- Transaction management.
- Repository.
- Persistence layer.
- Runtime.
- Memory.
- Threads.

When expanding a Kubernetes environment, show applicable:

- Cluster.
- Control plane.
- Worker nodes.
- Namespaces.
- Deployments.
- ReplicaSets.
- Pods.
- Containers.
- Running processes.

Represent logical ownership separately from physical placement.

Apply this capability to every relevant technology.

Provide actions:

- Expand inside.
- Collapse.
- Reveal dependencies.
- Show underlying implementation.
- Show runtime environment.
- Show deployment location.
- Show external connections.
- Return to parent.

Users must be able to move from a high-level architecture
into detailed implementation without losing their position.

============================================================
7. UNIVERSAL TECHNOLOGY CLASSIFICATION SYSTEM
============================================================

Every technology chip must visibly identify what it is.

Use compact badges, shapes, icons and consistent visual styling.

Support primary and secondary classifications.

Examples:

MariaDB
Database → Relational → SQL database management system.

MongoDB
Database → NoSQL → Document database.

Redis
Data store → In-memory → Key-value and data structures.

Hibernate
Framework → ORM → Persistence implementation.

JPA
Specification/API → Persistence.

Java
Programming language.

JVM
Runtime environment.

Angular
Frontend application framework.

TypeScript
Programming language.

RxJS
Reactive programming library.

Kafka
Distributed event-streaming platform.

IBM MQ
Enterprise messaging middleware.

REST
Architectural style.

SOAP
Messaging protocol.

XML
Data representation format.

Docker
Container tooling and platform.

Kubernetes
Container orchestration platform.

AWS
Cloud provider.

Terraform
Infrastructure as Code tool.

Jenkins
Automation server and CI/CD tooling.

Bloom filter
Probabilistic data structure.

B-tree
Balanced tree data structure.

BFF
Architectural pattern.

Distinguish a product's identity from the role it performs
in a particular architecture.

Do not force technologies with multiple responsibilities
into a single exclusive classification.

Provide universal filtering by:

- Category.
- Subcategory.
- Architectural layer.
- Responsibility.
- Execution environment.
- Development lifecycle.
- Professional role.
- Deployment environment.
- Data model.
- Technology maturity.
- Relationship type.

============================================================
8. COMPLETE END-TO-END EXECUTION ENGINE
============================================================

Simple navigation between technology chips is insufficient.

For every executable scenario, show how the operation actually
travels through the architecture.

Example starting point:

A user clicks View Orders in an Angular application.

The platform must support expanding this action into its
applicable execution stages.

FRONTEND

- User action.
- DOM event.
- Angular event binding.
- Component method.
- Angular service.
- HttpClient.
- Request interceptor.
- Request construction.
- URL resolution.
- Headers.
- Credentials.
- Request serialization.

BROWSER AND NETWORK

- Browser networking.
- Relevant browser security checks.
- DNS lookup when required.
- Connection establishment or reuse.
- TCP or QUIC as appropriate.
- TLS establishment or reuse.
- HTTP request.
- Network routing.
- Optional proxy.
- Optional CDN.
- Optional firewall.
- Optional WAF.
- Optional load balancer.
- Optional API gateway.

SECURITY

- Applicable CORS processing.
- Preflight request where required.
- Session or token extraction.
- Credential validation.
- Authentication.
- Authorization.
- CSRF protection where applicable.
- Rate limiting.
- Request forwarding.

BACKEND

- Application server.
- Request parsing.
- Servlet filters or reactive filters.
- Spring Security processing.
- DispatcherServlet or reactive equivalent.
- Handler mapping.
- Controller.
- Input validation.
- Service method.
- Business rules.
- Transaction handling.
- Repository.

DATABASE ACCESS

- Repository query execution.
- Persistence context.
- ORM processing.
- SQL generation.
- Connection acquisition.
- JDBC execution.
- Database driver.
- Database connection.
- SQL parsing.
- Query planning.
- Index selection.
- Index traversal.
- Data page access.
- Row retrieval.
- Result production.

RESPONSE

- Database result transmission.
- Result set processing.
- Entity mapping.
- DTO mapping.
- Transaction completion.
- Connection release.
- Response serialization.
- HTTP status and headers.
- Response transmission.
- Gateway and proxy processing where applicable.
- Browser response handling.
- Angular interceptor.
- Observable emissions.
- Component state update.
- Change detection.
- DOM update.
- Browser rendering.
- User-visible result.

These stages represent possible operations.

Do not force every stage into every architecture.

Select the correct sequence based on the actual technology,
configuration, protocol, environment and execution path.

Provide separate execution paths for:

- Successful operations.
- Validation failures.
- Authentication failures.
- Authorization failures.
- Database failures.
- Empty results.
- Cache hits.
- Cache misses.
- Timeouts.
- Retries.
- Asynchronous processing.
- Parallel execution.
- Partial failures.
- Recovery.

The same execution engine must work across the entire platform.

============================================================
9. LIVE DATA AND PAYLOAD TRANSFORMATION
============================================================

Represent information travelling through the application.

A moving signal must contain meaningful simulated data.

For example:

User selects order 123.

Show its transformation through:

- UI selection.
- Component variable.
- Service parameter.
- GET /orders/123.
- HTTP request.
- Controller parameter.
- Business object.
- Repository parameter.
- Parameterized SQL query.
- Database row.
- Entity.
- DTO.
- JSON response.
- Angular model.
- Rendered order details.

Allow users to inspect:

- Input.
- Output.
- Payload.
- Headers.
- Data type.
- Transformation.
- Processing responsibility.
- Execution order.
- Current state.

Highlight exactly which fields change.

Support request and response correlation identifiers.

Use synthetic sample data.

Mask credentials, tokens and confidential information.

Support multiple simultaneous users and transactions.

Each transaction must be visually traceable.

============================================================
10. DEDICATED CONCEPT PLAYGROUND
============================================================

Create a separate primary learning experience named:

Concept Playground

This must coexist with Architecture Playground.

ARCHITECTURE PLAYGROUND

Allows users to construct, connect and modify entire systems.

CONCEPT PLAYGROUND

Allows users to understand one engineering concept through
a complete, interactive real-world scenario.

Both experiences must use the same technology catalog,
compatibility rules, simulation engine and visual components.

Every concept should include:

1. Real-world problem.
2. Simplest working solution.
3. Animated execution.
4. Limitation of the initial solution.
5. Introduction of an improved approach.
6. Reason for introducing it.
7. Interactive component replacement.
8. Before-and-after outcome.
9. Failure scenarios.
10. Trade-offs.
11. Real-world applications.
12. Related concepts.

Provide a Start Experiment action.

Avoid requiring users to read a complete chapter before
interacting with a concept.

============================================================
11. AUTHENTICATION AND AUTHORIZATION PLAYGROUND
============================================================

Create a complete interactive application scenario covering:

User Registration → Login → Dashboard → Protected API →
Data Retrieval → Logout.

Use a realistic demonstration application.

Provide interactive screens for:

- Signup.
- Email verification.
- Login.
- Multi-factor authentication.
- Password reset.
- Dashboard.
- Profile.
- Protected orders.
- Logout.

Connect the visible application to the underlying circuit board.

When a user clicks Login, animate the complete authentication flow.

Support applicable authentication architectures:

- Server-side session authentication.
- Opaque session identifiers.
- JWT-based authentication.
- Cookie-based credential transport.
- Authorization header transport.
- OAuth 2.0.
- OpenID Connect.
- Authorization Code with PKCE.
- Backend for Frontend.
- Single sign-on.
- Multi-factor authentication.
- Passkeys.

Separate these independent decisions:

- Authentication mechanism.
- Identity provider.
- Credential format.
- Token transport.
- Credential storage.
- Session state.
- Token validation.
- Authorization model.
- Expiration.
- Renewal.
- Revocation.
- Logout.

Do not imply that JWT is automatically the most secure option.

Do not imply that JWT and cookies are mutually exclusive.

Allow users to change an individual decision and observe
the resulting architecture.

Example experiment:

Replace a JWT-based browser authentication design with an
opaque session cookie and server-side session storage.

Visually recalculate:

- Browser credential handling.
- Login response.
- Cookie creation.
- Server-side session creation.
- Session lookup.
- Validation process.
- Downstream requests.
- Storage requirements.
- Load-balancing implications.
- Session expiration.
- Revocation.
- Logout.
- Security considerations.

Provide contextual security recommendations covering:

- HTTPS.
- Secure cookies.
- HttpOnly.
- SameSite.
- CSRF protection.
- XSS prevention.
- Session rotation.
- Appropriate password hashing.
- Credential expiration.
- Secure logout.
- Least privilege.
- Access control.
- Token validation.
- Secret management.

Represent secure and insecure configurations through visual
indicators and defensive explanations.

Use isolated synthetic examples.

Never use real credentials or live production systems.

============================================================
12. BACKEND FOR FRONTEND AND ARCHITECTURE EVOLUTION
============================================================

Introduce modern architectural concepts by demonstrating
the problem that causes them to become useful.

Example:

Begin with:

Frontend → Multiple backend services.

Simulate:

- Multiple frontend requests.
- Different response structures.
- Data aggregation.
- Authentication handling.
- Mobile and desktop requirements.
- Backend contract changes.

Allow the user to drag a BFF between the frontend and services.

Animate the resulting architecture.

Show:

- Frontend-specific endpoints.
- Backend aggregation.
- Request orchestration.
- Response transformation.
- Credential handling where applicable.
- Reduced browser-side complexity.
- Additional network hop.
- Additional operational responsibility.
- Potential bottlenecks.
- Failure implications.

Allow users to remove the BFF and compare outcomes.

Distinguish:

- BFF.
- API Gateway.
- Reverse proxy.
- Load balancer.
- Backend service.
- GraphQL aggregation layer.
- Service mesh.

Apply the same problem-first introduction to all applicable
architectural concepts.

Include:

- Microservices.
- Modular monolith.
- Event-driven architecture.
- CQRS.
- Saga.
- Outbox pattern.
- Circuit breaker.
- Bulkhead.
- Retry.
- Idempotency.
- Rate limiting.
- Caching.
- Service discovery.
- Distributed tracing.
- API composition.
- Serverless architecture.
- Event sourcing.
- Message queues.
- Stream processing.
- Database replication.
- Database partitioning.
- Sharding.
- Connection pooling.
- Feature flags.

============================================================
13. DATA STRUCTURES VISUALIZATION ENGINE
============================================================

Create a dedicated interactive data structures experience
inside Concept Playground.

Cover foundational and advanced data structures.

LINEAR STRUCTURES

- Arrays.
- Dynamic arrays.
- Linked lists.
- Doubly linked lists.
- Stacks.
- Queues.
- Circular queues.
- Deques.
- Ring buffers.

HASH-BASED STRUCTURES

- Hash tables.
- Hash maps.
- Hash sets.
- Collision resolution.
- Chaining.
- Open addressing.
- Resizing.
- Consistent hashing.

TREE STRUCTURES

- Binary trees.
- Binary search trees.
- AVL trees.
- Red-black trees.
- B-trees.
- B+ trees.
- Tries.
- Radix trees.
- Heaps.
- Segment trees.
- Fenwick trees.
- Merkle trees as integrity structures.
- R-trees.

GRAPH STRUCTURES

- Directed graphs.
- Undirected graphs.
- Weighted graphs.
- Adjacency lists.
- Adjacency matrices.
- Directed acyclic graphs.

PROBABILISTIC STRUCTURES

- Bloom filters.
- Counting Bloom filters.
- Cuckoo filters.
- HyperLogLog.
- Count-Min Sketch.

SPECIALIZED STRUCTURES

- Skip lists.
- LSM trees.
- Inverted indexes.
- Bitmaps.
- Sparse structures.
- Priority queues.
- LRU cache structures.
- LFU cache structures.
- Write-ahead logs.
- Vector indexes.
- HNSW graphs.

For every applicable structure provide:

- Create.
- Insert.
- Search.
- Update.
- Delete.
- Traverse.
- Resize.
- Rebalance.
- Reset.
- Change input.
- Step through execution.
- Display internal state.
- Show memory implications.
- Show operation complexity.
- Show real application usage.

Only enable operations supported by the selected structure.

Demonstrate practical limitations and invalid operations.

============================================================
14. BLOOM FILTER INTERACTIVE EXAMPLE
============================================================

Create a real-world visualization explaining Bloom filters.

Provide an example application with a large dataset.

Allow users to:

- Insert sample values.
- Observe calculated bit positions.
- Observe the bit array changing.
- Search for existing values.
- Search for absent values.
- Observe definite absence.
- Observe possible presence.
- Observe false positives.
- Change bit array size.
- Change the number of hash functions.
- Change the number of inserted values.
- Observe the effects on estimated false-positive probability.

Show the difference between:

Without Bloom filter:

Application → Storage lookup.

With Bloom filter:

Application → Bloom filter → Conditional storage lookup.

Demonstrate:

- Avoided unnecessary lookups.
- Additional memory overhead.
- False-positive handling.
- Why a positive result may require verification.
- Why a standard Bloom filter cannot safely support
  arbitrary deletion.
- The assumptions required for no false negatives.

Provide verified real-world usage examples.

Allow the user to add or remove the Bloom filter from
an architecture and replay the same workload.

============================================================
15. B-TREE AND DATABASE INDEX INTERACTIVE EXAMPLE
============================================================

Create an interactive database indexing experience.

Begin with a table containing realistic sample records.

Execute a query without an index.

Animate:

- Table scan.
- Row inspection.
- Matching record.
- Rows examined.

Allow the user to add an appropriate database index.

Animate:

- Index creation.
- Root node.
- Internal nodes.
- Leaf nodes.
- Key comparisons.
- Relevant page traversal.
- Record retrieval.

Support:

- Insert.
- Search.
- Update.
- Delete.
- Node splitting.
- Node merging.
- Tree rebalancing.
- Range queries.
- Composite indexes.
- Index selectivity.
- Covering indexes.
- Storage overhead.
- Write overhead.

Distinguish B-tree and B+ tree implementations.

Use database-engine-specific behaviour where verified.

Demonstrate why an optimizer may still choose a table scan.

Allow the user to switch between:

- No index.
- B-tree family index.
- Hash index where supported.
- Other appropriate index types.

Display simulated operation counts separately from measured
database performance.

Link this simulation directly to relevant database chips
in Architecture Playground.

============================================================
16. ALGORITHMS AND INTERNAL EXECUTION
============================================================

Create interactive visualizations for algorithms used in
real applications.

Include applicable examples from:

SEARCHING

- Linear search.
- Binary search.
- Depth-first search.
- Breadth-first search.

SORTING

- Bubble sort.
- Insertion sort.
- Selection sort.
- Merge sort.
- Quick sort.
- Heap sort.

GRAPH ALGORITHMS

- Shortest path.
- Dijkstra's algorithm.
- Topological sorting.
- Minimum spanning trees.
- Cycle detection.

LOAD BALANCING

- Round robin.
- Weighted round robin.
- Least connections.
- Weighted least connections.
- Consistent hashing.
- Session affinity.

CACHING

- LRU.
- LFU.
- FIFO.
- TTL.
- Cache-aside.
- Read-through.
- Write-through.
- Write-behind.

RATE LIMITING

- Token bucket.
- Leaky bucket.
- Fixed window.
- Sliding window.

SCHEDULING AND CONCURRENCY

- FIFO scheduling.
- Priority scheduling.
- Round-robin scheduling.
- Thread pools.
- Producer-consumer.
- Locks.
- Semaphores.
- Deadlocks.
- Optimistic locking.
- Pessimistic locking.

For every algorithm:

- Show the initial state.
- Accept user-defined inputs.
- Animate each operation.
- Show the current decision.
- Show changing internal state.
- Show execution completion.
- Show time and space complexity.
- Demonstrate relevant real-world usage.
- Allow comparison with applicable alternatives.

Connect algorithms to the technologies implementing or
using them where supported by evidence.

============================================================
17. CONNECT CONCEPTS TO REAL APPLICATIONS
============================================================

Every concept must have a discoverable connection to
real application scenarios.

Examples:

HashMap
Application data lookup.

Queue
Background job processing.

Priority queue
Task scheduling.

Tree index
Database record retrieval.

Bloom filter
Avoiding unnecessary storage lookups.

Inverted index
Search engines.

Trie
Prefix search and autocomplete.

Consistent hashing
Distributed data placement.

Ring buffer
High-throughput event processing.

Directed acyclic graph
Workflow scheduling.

Circuit breaker
Downstream service failure handling.

Idempotency
Payment and order processing.

Distributed locking
Coordinating access to shared resources.

Vector index
Semantic search and RAG.

For every technology provide an Explore Underlying Concepts
action.

For every concept provide a Where Is This Used action.

This relationship must work in both directions.

============================================================
18. REAL-WORLD SCENARIO LIBRARY
============================================================

Develop an extensible library of practical scenarios.

USER MANAGEMENT

- Signup.
- Login.
- Logout.
- Password reset.
- OTP verification.
- Session expiration.
- Role-based access.
- Single sign-on.

E-COMMERCE

- Product search.
- Product listing.
- Shopping cart.
- Inventory reservation.
- Checkout.
- Payment.
- Order confirmation.
- Refund.
- Order tracking.

BANKING AND FINANCIAL SYSTEMS

- Account balance retrieval.
- Money transfer.
- Transaction validation.
- Duplicate transaction prevention.
- Ledger posting.
- Payment processing.
- Settlement.
- Reconciliation.
- Scheduled batch processing.
- High-volume transaction processing.
- Stock order placement.
- Order matching.
- Order sequencing.

SOCIAL AND COMMUNICATION

- Sending a message.
- Push notification.
- Email delivery.
- News feed.
- Real-time chat.
- File upload.
- Video streaming.

ENTERPRISE

- Approval workflow.
- Business rule execution.
- Enterprise service integration.
- Scheduled job execution.
- File ingestion.
- Report generation.
- Production incident investigation.
- Audit logging.

CLOUD AND INFRASTRUCTURE

- Application deployment.
- Horizontal scaling.
- Load balancing.
- Container startup.
- Pod replacement.
- Failover.
- Rolling deployment.
- Configuration updates.

AI AND DATA

- Document upload.
- Text extraction.
- Chunking.
- Embedding generation.
- Vector storage.
- Semantic search.
- RAG response.
- AI agent tool execution.
- Image recognition.
- OCR processing.
- Data transformation.

Each scenario must contain representative inputs,
observable state transitions and meaningful outcomes.

Support independent modification of applicable technologies
within each scenario.

============================================================
19. WHY DO WE NEED THIS COMPONENT?
============================================================

Introduce an interactive Why Is This Needed mode.

Allow users to select any component and activate:

- Remove this component.
- Disable this component.
- Replace this component.
- Simplify architecture.
- Introduce an alternative.
- Increase workload.
- Introduce failure.

Example:

Start with one backend server.

Increase incoming requests.

Display the effect under the configured simulation assumptions.

Add a second server.

Demonstrate the need for request distribution.

Introduce a load balancer.

Animate request distribution.

Disable one server.

Demonstrate configured health checks and failover.

Change the load-balancing algorithm.

Display the resulting distribution.

Apply this problem-first approach to every applicable component.

Users should visually discover the reason for a technology
before reading its definition.

============================================================
20. BEFORE-AND-AFTER VISUAL COMPARISON
============================================================

Whenever users replace, remove or introduce a component,
provide an optional synchronized comparison.

LEFT SIDE

Original architecture.

RIGHT SIDE

Modified architecture.

Execute identical inputs under equivalent assumptions.

Highlight:

- Added components.
- Removed components.
- Changed connections.
- Changed data transformations.
- Changed execution steps.
- Changed security controls.
- Additional network calls.
- Reduced network calls.
- New dependencies.
- Removed dependencies.
- New failure points.
- Remaining functionality.
- Required code changes.
- Operational trade-offs.

Provide comparison metrics where meaningful:

- Request count.
- Database operation count.
- Queue length.
- Cache hits.
- Cache misses.
- Number of services involved.
- Number of network hops.
- Estimated memory consumption.
- Simulated latency.
- Simulated throughput.
- Error count.

Clearly identify synthetic and estimated values.

Never present fabricated benchmark results as measured facts.

============================================================
21. PROGRESSIVE DISCLOSURE FOR BEGINNERS
============================================================

Design the learning experience so a beginner can understand
the initial concept without prior architectural knowledge.

Provide four detail modes:

BEGINNER

- Essential components.
- Plain-language labels.
- One operation at a time.
- Minimal technical terminology.

INTERMEDIATE

- Actual technology names.
- Request and response details.
- Dependencies.
- Common configuration.

ADVANCED

- Framework internals.
- Runtime execution.
- Protocol details.
- Data structures.
- Performance implications.

ARCHITECT

- Architectural trade-offs.
- Distributed systems.
- Scalability.
- Reliability.
- Security boundaries.
- Deployment topology.
- Failure recovery.
- Migration impact.

Changing detail level must preserve the current architecture,
transaction and simulation state wherever possible.

Use semantic zoom.

Expanding a component must reveal additional information
in the current context.

Avoid forcing navigation to a different page for every detail.

============================================================
22. ANIMATION AND VISUAL COMMUNICATION RULES
============================================================

Use a consistent visual language.

Moving dot
Request or response.

Directional pulse
Active communication.

Moving packet
Data transfer.

Glowing border
Component currently processing.

Numbered sequence
Execution order.

Filling container
Queue accumulation.

Decreasing container
Queue consumption.

Branching signals
Parallel execution.

Merging signals
Aggregation.

Dashed connector
Optional or logical dependency.

Solid connector
Active direct relationship.

Interrupted connector
Broken communication.

Dimmed component
Inactive or unaffected component.

Flashing warning
Failure or degraded behaviour.

Expanding container
Internal implementation.

Ghost component
Replacement preview.

Animated rewiring
Dependency recalculation.

Use distinct treatments for:

- Requests.
- Responses.
- Events.
- Database calls.
- Asynchronous operations.
- Security decisions.
- Deployment operations.
- Observability signals.

Keep movement synchronized with simulation state.

Do not use random continuously moving particles.

Do not overload the screen with simultaneous animation.

Dim unrelated components during focused execution.

Provide reduced-motion and keyboard-accessible alternatives.

============================================================
23. UNIVERSAL SIMULATION ENGINE REQUIREMENTS
============================================================

Build reusable simulation primitives.

The system must support:

- Entities.
- Components.
- Actors.
- Transactions.
- Input datasets.
- Messages.
- Events.
- Queues.
- State machines.
- Conditions.
- Decisions.
- Branches.
- Loops.
- Parallel execution.
- Timers.
- Delays.
- Resource constraints.
- Failure conditions.
- Retries.
- Timeouts.
- Recovery.
- State snapshots.
- Deterministic replay.

Separate:

1. Domain simulation.
2. Architecture configuration.
3. Compatibility evaluation.
4. State transition logic.
5. Animation rendering.
6. User interaction.
7. Educational explanations.

Do not use animation timers as the source of business logic.

The simulation state must determine the animation.

Changing the architecture must recalculate relevant behaviour.

Use a shared event-driven simulation engine where appropriate.

Allow new concepts and scenarios to be added through structured
definitions and reusable simulation behaviour.

Avoid creating a completely separate custom application
for every concept.

============================================================
24. UNIVERSAL COVERAGE AND NON-HARDCODING RULE
============================================================

Every requirement in this addendum must be applied generically.

The examples are demonstrations of expected capability.

Do not implement a feature exclusively for:

- Angular.
- Java.
- Spring Boot.
- Hibernate.
- REST.
- Authentication.
- Bloom filters.
- B-trees.
- Banking.
- Stock markets.

Apply relevant functionality across the complete catalog.

Every applicable technology should support:

- Classification.
- Purpose.
- Relationships.
- Internal structure.
- Alternatives.
- Compatibility.
- Replacement.
- Failure impact.
- Execution behaviour.
- Real-world usage.
- Related concepts.

Every applicable concept should support:

- Visual demonstration.
- Interactive inputs.
- Stepwise execution.
- Alternative approaches.
- Practical applications.
- Limitations.
- Failure cases.
- Comparison.
- Underlying technologies.

When a capability is genuinely inapplicable, explicitly mark
it as not applicable.

When information has not been verified, mark it as unverified.

Never populate meaningless relationships merely to satisfy
a coverage metric.

============================================================
25. REVISED PRIMARY NAVIGATION
============================================================

Consolidate the application into a clean navigation structure.

1. Architecture Playground
2. Concept Playground
3. Technology Explorer
4. Interview Preparations
5. References

Integrate the following capabilities into the relevant
playgrounds as contextual modes:

- Compare and Replace.
- Flow Simulator.
- Architecture Templates.
- Failure Simulator.
- Data Structures.
- Algorithms.
- Security Experiments.
- Role-based Visualization.
- Internal Implementation Explorer.

Avoid unnecessary top-level pages.

The canvas should occupy the majority of available space.

Use collapsible toolbars, contextual controls and compact
inspectors.

============================================================
26. ADDITIONAL ACCEPTANCE TESTS
============================================================

The implementation must demonstrate all of the following:

TEST 1

Select REST.

Only relevant replacement approaches and configurable
representations appear.

Hibernate does not appear as a replacement.

TEST 2

Expand Hibernate.

Reveal the relevant JPA relationship, JDBC usage,
database driver and database connection.

TEST 3

Select MariaDB.

Immediately identify it as a relational SQL database
management system.

TEST 4

Click View Orders.

Observe the request travelling from the frontend through
the applicable network, security, application and database
layers and returning to the rendered user interface.

TEST 5

Replace authentication architecture.

Observe credential handling, server state, validation,
expiration and logout behaviour change.

TEST 6

Insert a BFF into an existing application.

Observe changed request routing, aggregation and responsibility.

TEST 7

Add or remove a database index.

Observe changes to the simulated query execution strategy.

TEST 8

Add a Bloom filter.

Observe definite absence, possible presence and conditional
storage lookup.

TEST 9

Replace a load-balancing algorithm.

Observe changed request distribution using the same workload.

TEST 10

Disable a backend server.

Observe the configured failure and recovery behaviour.

TEST 11

Pause an active transaction.

Inspect its current payload, execution history and upcoming
operation.

TEST 12

Switch from beginner to advanced mode.

Preserve the active scenario while revealing additional detail.

TEST 13

Add a new technology through the shared knowledge model.

Confirm that applicable classification, search, relationship,
replacement and visualization features work without creating
a dedicated custom page.

TEST 14

Verify that Interview Preparations and References retain
their original content and functionality.

TEST 15

Verify the entire application contains no obsolete Tech Brain
experience or redundant legacy learning interface.

============================================================
27. FINAL IMPLEMENTATION DIRECTIVE
============================================================

Prioritize the following in this order:

1. Accurate technical relationships.
2. Meaningful interactive behaviour.
3. Complete execution visibility.
4. Context-sensitive experimentation.
5. Beginner-friendly visual clarity.
6. Real-world relevance.
7. Reusable simulation architecture.
8. Expandable technology coverage.
9. Visual polish.
10. Performance and accessibility throughout implementation.

Do not sacrifice accuracy for attractive animation.

Do not sacrifice interactivity for catalog size.

Do not treat a static flowchart as a completed simulation.

Do not treat changing an LED color as a completed replacement.

A replacement must change the underlying architecture,
dependencies, execution behaviour or configuration wherever
applicable.

The final application should help users understand technology
by seeing it operate, changing it and observing the consequences.

Merge this addendum into the previous master prompt.

Update the implementation plan and repository-level progress
records accordingly.

Proceed with implementation.