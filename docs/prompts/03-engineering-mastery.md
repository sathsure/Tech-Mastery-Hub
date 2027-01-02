# 03 · Engineering mastery and learning quality

Act as the engineer responsible for implementing the learning experience in Tech Mastery Hub. Apply this addendum across the full catalog and both playgrounds. Retain the scope of 01 and 02. Examples below establish observable standards for all applicable scenarios. Implement shared behavior once.

## Product outcome

A learner should be able to explain a problem, trace a solution, inspect its implementation, predict the effect of a change, repair a failure and justify a choice under different constraints. Demonstrate these abilities separately. A learner who watched a successful animation has observed the concept.

Keep Architecture Playground, Concept Playground, Technology Explorer, Interview Preparations and References as the five primary destinations. Integrate everything below as contextual actions or views. Preserve interview and reference content, links, assets, progress and behavior. Establish a recoverable baseline and regression tests before removing old screens. Preserve unrelated edits. Replace legacy routes only after validating their replacements and checking shared dependencies.

## 1. Use one learning model

For every applicable topic, connect twelve questions to actions. Use short labels and progressive disclosure. Avoid displaying twelve panels at once.

| Question | What the learner can do |
|---|---|
| What is it? | Inspect a chip with type, role and a plain-language definition |
| Why does it exist? | Trigger a concrete problem |
| What came before? | Run a simpler baseline |
| Where does it fit? | Locate the component and its boundaries |
| What is inside? | Expand internals and dependencies |
| How does it work? | Step through decisions and state changes |
| How do I implement it? | Inspect code, configuration and test inputs |
| What can replace it? | Preview compatible changes and migrations |
| What happens on failure? | Inject a fault and follow its effects |
| When should I use it? | Change requirements and justify a choice |
| When should I avoid it? | Run a counterexample where the simpler design wins |
| Can I apply it? | Solve an unfamiliar variant without hints |

Track Discover, Understand, Implement, Engineer and Architect as learning goals. Keep these separate from visual detail levels. Let experienced users skip introductions. Show prerequisites and link unfamiliar terms to short working examples without leaving the current run.

## 2. Start with a problem and evolve the application

Start with a useful working baseline, an input and an observable constraint. Ask for a prediction. Run it, reveal the limiting step, then offer the smallest justified changes. Replay identical inputs and compare the result. Include keeping or simplifying the current design as a valid answer.

Build an evolving orders application. Begin with a page, add interaction, API, persistence and identity as requirements arise. Branch into caching, scaling, messaging, modularization, containers, orchestration, delivery automation, monitoring, recovery and intelligent search. Introduce each through a requirement. Let users decline, reverse or substitute it. Preserve earlier snapshots. Treat microservices, Kubernetes and AI as optional design choices.

For caching, compare no cache, a process-local map and shared Redis. Change instance count, read repetition, expiry, eviction, write rate and acceptable staleness. Show hits, misses, database reads, invalidation, memory cost and disagreement between instances. Include a workload where caching adds overhead.

## 3. Choose the view that explains the question

Use one workspace with a collapsible search and component tray, central canvas, contextual inspector and bottom playback controls. Default to a focused, working example. Keep the active path readable, dim unrelated edges and label boundaries. Animate only meaningful events. Use silent motion, readable contrast, reduced motion, keyboard equivalents for dragging and a textual event list.

| Learner question | Default visual |
|---|---|
| What connects? | Circuit board with typed ports |
| What contains or implements it? | Nested X-Ray view and labeled dependency edges |
| What happens next? | Sequence view with request and return paths |
| What overlaps or waits? | Timeline with lanes and queue depth |
| What does the code do? | Source and state inspector |
| What changes in the data? | Field diff, rows or transformation table |
| How does an index work? | Tree and page traversal |
| Where do resources go? | Memory, pool and resource gauges |
| How does work move? | Queue or batch processing stages |
| Who may do what? | State machine and trust boundaries |
| Where is it deployed? | Network and deployment topology |
| What breaks? | Dependency graph and bottleneck heatmap |
| Which option fits? | Requirements matrix and synchronized comparison |

Recommend a view automatically and allow manual switching. Show one primary view and an optional synchronized companion. Stack panels on narrow screens. Preserve selection, run, event, input and zoom context across view changes. Provide breadcrumbs and a return action for nested exploration.

## 4. Drive every view from the same execution state

Define typed scenario inputs, initial state, versioned rules, seed, clock, workload and expected outcomes. Record events with run ID, transaction ID, parent event, logical time, component, operation, source reference, input, output, state delta, resource delta and reason. Allow fields to be inapplicable. Redact sensitive values.

Make replay deterministic for simulated runs. Use snapshots and event history for step backward. Branch architecture edits into a new run from a valid checkpoint. Invalidate stale events and results. Reuse the original input and seed for comparisons. Label actual recorded executions separately. Scrubbing must never repeat external side effects.

At a pause, the graph, code, payload, timeline, memory and metrics must agree on the active event. Test this invariant. Preserve causal order when operations run concurrently. Distinguish waiting, running, blocked and completed work.

## 5. Reveal code and hidden mechanisms

For View Orders, synchronize Angular click, service, interceptor, HTTP request, configured network and security checks, Spring controller, service, repository, ORM, JDBC, database, DTO, response and UI update. Show a denied path that never queries orders. Show connection reuse and optional infrastructure accurately.

Highlight the relevant source line, parameters, local variables, call stack, return value, generated SQL and configuration when available. Explain annotations by revealing the behavior they trigger. Link source ranges to versioned fixtures. Label illustrative code and simulated stacks clearly. Only call a line executed when actual instrumentation supports it.

Support Java/Kotlin, Angular/React, Spring Boot/Quarkus, JDBC/Hibernate and REST/SOAP comparison fixtures. Update code, build files, contracts and tests together. Validate runnable examples with the appropriate toolchain. Identify missing runtimes explicitly.

Provide recursive X-Ray views for dependency injection, bean lifecycle, proxies, transaction boundaries, dirty checking, browser rendering, JVM class loading and GC, broker partitions and offsets, storage pages, container isolation, scheduling, retrieval and model inference. Distinguish physical containment, deployment, abstraction, implementation, dependency and ownership. End at meaningful foundations and prevent recursive cycles.

## 6. Teach engineering decisions

Let learners set hard constraints and preferences for latency, volume, consistency, delivery, replay, availability, security, cost, team skills and operating effort. Eliminate options that violate hard constraints. Explain surviving options, unknowns, trade-offs and which changed requirement would reverse a recommendation. Allow multiple valid answers. Avoid invented rankings.

Show a primary labeled fit indicator. Expand it into compatibility, replacement equivalence, migration effort, operational health, suitability and evidence confidence. Keep these independent. Never imply that native compatibility guarantees an effortless migration. Filter drops by role. For invalid drops, preserve the original graph and show a valid insertion point if known.

Compare synchronous order lookup with asynchronous order events. Change immediate-response, replay and consumer requirements. Show when both mechanisms belong in the same system. Include a BFF experiment that demonstrates aggregation, changed credential boundaries, added latency and a new failure point.

## 7. Make faults diagnosable

For each fault provide symptoms, synthetic logs, traces, metrics, a hidden cause, candidate fixes and a controlled replay. Let the learner investigate before revealing the answer. Require evidence that the fix restores the intended behavior without obscuring a regression.

Cover N+1 queries, missing indexes, unbounded result sets, stale caches, cache stampedes, retry storms, thread starvation, blocking event loops, memory retention, connection exhaustion, unbounded queues, duplicate processing, circular dependencies, distributed monoliths and over-engineering.

Provide adjustable worker count, pool size, queue capacity, arrival rate, service duration, network delay, retry policy, isolation and failure timing. Visualize races, locks, contention, backpressure, scheduling, asynchronous responses and recovery. Distinguish CPU, heap, stack, retained objects, GC, sockets, disk, buffers and container limits. Explain simplifications and runtime optimizations.

## 8. Make evidence visible

Label each result as conceptual, simulated, executed, estimated or unverified. Show assumptions, units, formulas, versions and sources beside the relevant claim. Keep measured and simulated values distinct in exports. Track official source URL, applicable version, verification date and review status. Flag conflicting or stale claims. Link evidence into References without replacing existing material.

Use isolated, resource-limited execution for supported code and SQL fixtures. Disable external access by default. Keep secrets and production systems out. If isolation is unavailable, provide a clearly labeled trace or simulation. Never run arbitrary learner code in the application process.

## 9. Teach retention through practice

Offer Learn, Experiment, Predict and Solve for each applicable topic. Ask for an outcome before revealing it. Explain the first point where the prediction diverged. Give optional graduated hints. Evaluate constraints and outcomes instead of matching one exact diagram.

Track unexplored, observed, practiced, guided success, independent success and delayed recall separately. Award delayed recall only after a later successful variant. Save progress separately from existing interview data. Support reset and export. Use new datasets and faults so memorized clicks cannot establish mastery.

## 10. Close foundation gaps

Map prerequisites and applied examples across CPU and memory, OS processes and scheduling, sockets and networking, browser internals, JVM and Spring internals, transactions and database planning, distributed consistency, concurrency, performance percentiles, resilience, SLOs and recovery, financial ledgers and reconciliation, software design, cost, release engineering, incident response, AI evaluation, accessibility, migration, business constraints and build-versus-buy decisions.

Connect each concept to real applications and each technology back to its underlying concepts. Track missing, partial, verified and inapplicable capabilities separately. Explain exclusions. Continue expanding across the entire catalog after validating the reference scenarios.

## 11. Prove the design with working scenarios

First deliver a complete View Orders slice with success, denial, code mapping, data transformation, replay and a database index experiment. Then implement the remaining reference cases. Each row requires an automated behavioral assertion and browser verification of the learner interaction.

| Scenario | Minimum observable proof |
|---|---|
| Signup, login, dashboard | Compare opaque sessions and JWT designs, show expiry, logout and denied access |
| Angular to MariaDB | Trace one order ID to a returned row and rendered UI. Denial stops before data access |
| Java to Kotlin | Keep the API fixture stable and expose source and build changes |
| REST to SOAP | Change contract and payload. Reject XML as a direct REST substitute |
| Redis | Repeat reads, invalidate after writes and compare a no-cache run |
| Database index | Contrast visited pages or rows under explicit planner assumptions |
| Bloom filter | Demonstrate definite absence and a reproducible false positive requiring lookup |
| Load balancing | Use identical arrivals across strategies and remove an unhealthy instance |
| Kafka | Trace partition, offset, consumer interruption and duplicate handling |
| Money transfer | Retry one synthetic transfer without double posting. Verify balanced entries |
| JVM memory | Contrast reachable and releasable objects without promising immediate collection |
| Production incident | Diagnose pool exhaustion from evidence and verify recovery |
| RAG | Trace retrieved passages to an answer and expose insufficient evidence |

Use the same engines across cases. Add a new catalog item and scenario through the shared schema as a regression test. Reject placeholder interactions, hardcoded LED changes and animation without state changes.

## 12. Delivery and acceptance

Audit existing code before choosing libraries. Map all three specs to unique requirements, dependencies, test evidence and remaining gaps. Resolve overlap once. Prioritize correctness, accessible interaction and the first complete scenario before broad expansion. Continue through the remaining scope without waiting for routine approval.

Run available build, lint, type, unit, integration, accessibility and browser checks. Test narrow and wide layouts, reduced motion, keyboard actions, pause, replay, undo, persistence, invalid drops and preserved routes. Record actual catalog size, rendering workload, environment and measured performance. Report missing tools or unrun checks accurately.

At each checkpoint record completed behavior, reproduction steps, tests, unresolved assumptions and the next actionable task. Report catalog coverage separately from fully playable and verified scenarios. Keep the remaining backlog visible. Do not declare the redesign complete on the strength of a demo or a populated catalog.
