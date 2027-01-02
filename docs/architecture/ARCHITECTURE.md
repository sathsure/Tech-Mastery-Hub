# Application architecture

The [runtime router](../../ai/runtime/src/web-routes.ts) serves the same origin for all views. The browser uses ES modules and local assets. The Angular and Spring projects in [projects](../../projects/) are examples. Running them is unnecessary for the hub.

| Entry | Implementation |
| --- | --- |
| `/`, `?view=architecture`, `?stage=1…12` | [Studio](../../ai/web/studio/main.js) loads architecture on demand. Only the active view initializes. |
| `?view=concepts` and `?view=concepts&scenario=orders` | Micro-labs and [advanced experiments](../../ai/web/lab/workspace.js) share navigation and the same origin. |
| `?view=explorer`, `?view=brain` | [Explorer](../../ai/web/studio/explorer.js) accepts tool, group, filter and saved skill level. |
| `?view=interview`, `?view=library`, `?view=seminars` | [Existing application](../../ai/web/app.js) owns rounds, notebooks, chapters, references and browser history. The [shell](../../ai/web/studio/shell.js) wraps these routes without moving their data. |
| `?view=home`, `?q`, `?c`, `#atlas/…`, `/sql/` | Tutor, conversation, embedded career and SQL compatibility paths remain available. |

## Data and execution

The [catalog adapter](../../ai/web/studio/graph.js) merges teaching records, roles and directed relationships with the [experiment catalog](../../ai/web/lab/catalog.js). A stage slot is stable during substitution. Spring Boot maps to `boot`, RabbitMQ to `rabbit` and CloudFront to `cloudfront`. The stage slot `angular` names the origin even when React is active. `data-technology` exposes the actual implementation. The Vector agent uses `vector-agent` to keep the existing vector database concept distinct.

[Scenario inputs](../../ai/web/studio/stages.js) define ordered calls, optional bypasses and illustrative timings. [Flow resolution](../../ai/web/studio/flow.js) computes active, dormant and error edges. [Compatibility](../../ai/web/studio/fit.js) checks a candidate before mutation. [Wires](../../ai/web/studio/wires.js) bind routes to coordinates. [Playback](../../ai/web/studio/packets.js) caches SVG lengths and reuses packet elements. Playback time is visual. Stepping and replay never send production requests. Telemetry paths describe configured examples, including exporters and application instrumentation. The browser sends no telemetry to those products.

Advanced experiments use [version 1 logical events](../../ai/web/lab/engine.js). A scenario declares fields, allowed values, assumptions, active components and an execute function. Emit events with a transaction ID, logical duration, resources, state changes and reason. Validate all field alternatives, causality and node references. Rendering reads a frame with no side effects. JSON imports validate schema, inputs and positions before replacing the working session. Examples and source lines are illustrative.

## Add or change a component

1. Reuse a stable ID or add a linked catalog record. Check role, ownership, aliases and sources. Follow the [contribution example](../../CONTRIBUTING.md#add-a-relationship-and-test-it).
2. For a runtime role define metadata in [technologies](../../ai/web/studio/technologies.js) or [telemetry](../../ai/web/studio/telemetry.js). Model its neighbors, required changes and fault behavior. Keep a route back to the original implementation.
3. Add a deterministic transition and a failure example. Use [stage tests](../../scripts/studio.test.mjs) or [experiment tests](../../scripts/playground.test.mjs), and exercise the visible outcome in the corresponding browser script.
4. Keep [tokens](../../ai/web/studio/tokens.css) shared. The local scoped utility stylesheet contains the utility subset used by the supplied [reference](../ui-reference/index.html). It was generated once with Tailwind CSS 3.4.17, utilities only, scoped to `.studio`. No browser CDN or CSS compiler is required at startup. Latin variable fonts and their licenses live in [fonts](../../ai/web/studio/fonts/). Add new component rules directly to the appropriate stylesheet.

## Content boundaries

The runtime guide library reads cheat sheets, comparisons, concepts and guide notes. The question indexer also consumes interview material, roadmaps and Atlas data. Search, source cards, skill selection, interview scoring and notebook navigation share these dependencies. Preserve the checked-in index and validate it against the sources. The [v1 fixture](../../scripts/protected-v1.json) fingerprints sorted IDs and normalized records including answers, sources, employer groups and the references table. The public router serves the browser modules, a vendor allowlist and range requests for local films. See [migration decisions](../project/DECISIONS.md) before changing paths or storage.
