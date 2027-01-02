# 06 · Master UI/UX Unification, 12-Stage What-If Evolution & Canvas-First Interactivity

Apply this specification directly to `sathsure/Tech-Mastery-Hub` together with `01-architecture.md` through `05-existing-repository-migration.md`.

For visual design, application shell, layout density, typography, motion, packet semantics, and user interaction ergonomics, **this specification overrides `01`–`05`**. Retain all underlying simulation engines, catalog schemas, deterministic state rules, and **100% of preservation and regression safeguards from `05`**.

## Visual & Behavioral Blueprint

Before writing UI code, inspect `docs/ui-reference/minimal-workspace-preview.html` (if present in the repository). Treat it as the authoritative blueprint for surface contrast, spacing, floating glass cards, 12-stage What-If stepper, fault-halting, bidirectional swap families, packet shapes, and multi-tier OpenTelemetry observability.

Implement all changes directly in the repository and verify visually in a real browser across desktop viewports. Do not stop at plans or mockups.

---

## 1. Anti-Clutter & Unified Shell Laws (Mandatory)

Fix every legacy UI defect (split emerald top-bar vs. purple left-sidebar shells, 11+ stacked native `<select>` dropdowns, flat visual hierarchy, clipped right-edge panels, over-zoomed 2-node cards, and irrelevant toolbar buttons on non-simulation views):

1. **90% Open Canvas on Load:** Never render permanently docked left configuration panels or permanently open multi-tab right inspectors in Playgrounds. Open directly onto an airy, pannable, zoomable interactive canvas.
2. **One Unified Shell Across All 5 Views:** Wrap `Architecture Playground`, `Concept Playground`, `Technology Explorer`, `Interview Preparations`, and `References` in ONE shared collapsible Left Rail (`60px` collapsed default / `224px` expanded) and ONE quiet Top Bar (`52px`).
   * *Preservation Rule (`05`):* Keep 100% of `Interview Preparations` and `References` routes, deep links, question banks, answers, résumé/skill flows, voice/text modes, saved progress, bookmarks, storage keys, and regression tests intact. Only unify their visual chrome and design tokens. Keep Interview Notes and Career Atlas as clean internal sub-tabs—remove orphaned legacy sidebar links and unrelated `+ New chat` chrome.
3. **Quiet 3-Element Top Bar:**
   * **Left:** Active view title + compact Stage Badge pill (Playgrounds only).
   * **Right (Slot 1):** **Persona Lens Switcher** (`Beginner` | `Developer` | `Tech Lead` | `Manager`).
   * **Right (Slot 2):** Single **`⋯ Tools`** popover menu (Playgrounds only) containing `Design Cheat-Sheet`, `Clear All Faults`, `Telemetry Wires ON/OFF`, `Reset Layout`, and secondary modes (`Sequence`, `Data Diff`, `Validate`, `Compare`). Never show simulation buttons (`Undo`, `Redo`, `Validate`, `View Orders`) on Explorer, Interviews, or References.
4. **Zero Native OS Form Leaks:** Replace every native browser `<select>` dropdown and thick default scrollbar with custom, theme-matched, keyboard-accessible controls and slim `5px` translucent scrollbars.
5. **Overlays Allowed, Zero Overlap:** Floating glass panels are encouraged, but accidental overlap or right-edge clipping is a build-blocking bug:
   * Opening a chip's **Floating Focus Card** MUST auto-collapse the top-right **Architecture Brief** card (and hide Stage 6's Virtual Scroll mini-widget) so zero floating panels ever collide.
   * All popovers (`Stage Menu`, `Persona Menu`, `⋯ Tools`, `Wiretap`) must clamp strictly within viewport margins (`12px` inset).

---

## 2. Calm Slate Design Tokens & 3-Tier Typography

Create a single authoritative token file (`tokens.css` or framework equivalent) consumed by all 5 views, supporting Dark default (`data-theme="dark"`) and crisp Light mode (`data-theme="light"`):

* **Dark Surfaces:**
  * `--bg-canvas`: `#0B0F17` (subtle `24px` dot grid `rgba(148, 163, 184, 0.11)`)
  * `--bg-panel`: `#111827` | `--bg-surface`: `#161F30` | `--bg-elevated`: `rgba(30, 41, 59, 0.94)` with `backdrop-filter: blur(14px)`
  * `--border-subtle`: `rgba(148, 163, 184, 0.14)` | `--border-strong`: `rgba(148, 163, 184, 0.28)`
* **Semantic Signal Palette (One Brand Identity Across All Views):**
  * Brand / Selection: `--accent: #6366F1` (`#818CF8` text)
  * Sync Request: `--sig-sync: #10B981` (Emerald)
  * Response Return: `--sig-res: #38BDF8` (Sky Blue)
  * Producer Publish: `--sig-pub: #F59E0B` (Amber)
  * RabbitMQ Broker PUSH: `--sig-push: #A855F7` (Violet)
  * Kafka Consumer PULL: `--sig-pull: #22D3EE` (Cyan)
  * Bi-Directional WebSocket: `--sig-ws: #14B8A6` (Teal)
  * Fault / Error Halt: `--sig-err: #F43F5E` (Rose)
  * Telemetry / Observability: `--sig-obs: #64748B` (Slate, illuminates to `#818CF8` on hover)
* **Strict 3-Tier Typography:**
  * **Display / Titles:** `Plus Jakarta Sans` (`letter-spacing: -0.02em`)
  * **UI & Body:** `Inter` (`13px`, line-height `1.45`; uppercase `10px` kickers at `0.07em` tracking)
  * **Code, Payloads, Latencies & Hop Counters:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` so numbers never jitter during animation.

---

## 3. Chained 12-Stage What-If Evolution & Strict Latency Invariant

Replace flat sidebar dropdowns with a single compact floating **Chained What-If Stepper** at the top-left of the canvas: `[‹] [Stage X/12 · Title ▾] [›]`.

* Clicking the stepper opens a categorized 4-group menu (`Scale & Traffic`, `Speed & Data`, `Comms & Security`, `Resilience & AI`) showing each stage's Happy Path latency pill.
* **Two Paths Only (No "Unhappy Path" Button):**
  * Render ONLY `✓ Happy Path · {happyMs}ms` and `⇄ Alternate Path · {altMs}ms`.
  * **Always Default to Happy Path** when switching stages.
  * **Strict Latency Invariant:** In EVERY stage, `Happy Path` MUST represent the fastest recommended architecture (`happy.ms < alternate.ms`), while `Alternate Path` demonstrates the slower trade-off architecture.
  * Failure scenarios are triggered organically via **per-chip Fault Injection** (Section 4), making a separate "Unhappy Path" toggle obsolete.

### Mandatory 12 Chained What-If Stages

| # | Category | Stage Title | Happy Path (Fastest Default) | Alternate Path (Trade-off) | Special Interactive Behavior |
|---|---|---|---|---|---|
| 1 | Scale & Traffic | Basic App (100 Users) | Modular 3-Tier Monolith (**28ms**) | Serverless Lambda + RDS Proxy (**64ms**) | Full end-to-end chain (`Angular → HttpClient → NGINX → Spring Boot → Hibernate → HikariCP → MariaDB`) |
| 2 | Scale & Traffic | Load Balancers & Scaling (10K) | NGINX Least-Conn LB + Pod A/B + Read Replica (**24ms**) | Sticky Sessions + Vertical Box + ProxySQL (**46ms**) | **Live Failover:** Faulting 1 pod fails over cleanly (`200 OK`); faulting both halts at LB (`HTTP 503 No Healthy Upstream Pods`). Async Binlog shown as dormant edge. |
| 3 | Scale & Traffic | Dynamic Spikes (1K ↔ 1M) | CloudFront + Kong + HPA + Kafka (**19ms** Ack) | CloudFront + Kong + HPA + RabbitMQ (**34ms** Ack) | Distinct Producer `■ PUBLISH` vs. Kafka `◀ CONSUMER PULL` vs. RabbitMQ `⚡ BROKER PUSH`. |
| 4 | Comms & Security | Microservices Communication | Decoupled Kafka Event Bus (**22ms**) | Synchronous REST Chain (**68ms**) | Order Service publishes once while Payment & Inventory pull independently. |
| 5 | Speed & Data | Fast Loading (<50ms) | CloudFront + Redis Cache-Aside (**4ms** HIT / **28ms** MISS) | Direct MariaDB Indexed Query (**32ms**) | **Cache HIT / MISS Toggle:** On `HIT`, packets stop at Redis and return immediately; `MariaDB` stays `IDLE / BYPASSED` on a faint dashed fallback wire. On `MISS`, queries MariaDB and populates Redis. |
| 6 | Speed & Data | 1M UI Records | Cursor Pagination + Angular Virtual Scroll (**18ms**) | Offset Pagination (`OFFSET 500000`) + Full DOM (**145ms**) | Floating interactive **1M-Row Virtual Scroll Slider** showing 15 recycled DOM rows out of 1,000,000. |
| 7 | Resilience & AI | FinTech Faults & Resilience | Idempotency + Resilience4j + Kafka Outbox (**26ms**) | Synchronous Two-Phase Commit 2PC Lock (**84ms**) | Clearly distinguishes Producer `■ PUBLISH` (Outbox) from Settlement `◀ CONSUMER PULL`. |
| 8 | Resilience & AI | Global Users (Multi-Region) | Route 53 Geo-DNS + Nearest Regional Cluster (**22ms**) | Single-Region Primary + Cross-Ocean WAN (**142ms**) | Primary region DB shown as bypassed with dormant cross-region async replication wire. |
| 9 | Comms & Security | Zero-Trust Auth & BFF | BFF (HttpOnly Cookie) + Redis Session (**14ms**) | Browser JWT + Remote Keycloak Introspection (**38ms**) | Demonstrates XSS-safe cookie boundary + fast local session check vs. remote IdP hop. |
| 10 | Comms & Security | Real-Time Live Updates (50K) | Persistent WebSocket + Redis Pub/Sub + WebFlux (**6ms**) | Short HTTP Polling Every 2s → MariaDB (**195ms**) | **Bi-Directional Teal `⇄` Packets** flowing simultaneously in both directions over persistent sockets. |
| 11 | Speed & Data | Heavy Search & Analytics (10M) | OpenSearch Inverted Index + Debezium CDC (**16ms**) | MariaDB `LIKE '%query%'` Full Table Scan (**290ms**) | `MariaDB` & `Kafka` stay off the read path (bypassed) with dormant async CDC sync wires. |
| 12 | Resilience & AI | Enterprise AI / RAG Assistant | Spring AI + Redis Semantic Cache + Qdrant HNSW + SSE (**140ms** TTFB) | Uncached Brute-Force Scan + Cold LLM (**480ms** TTFB) | Vector DB swap family (`Qdrant` ↔ `Milvus` ↔ `Pinecone`). |

---

## 4. Organic Fault Injection, Bidirectional Swaps & Visual Flow Semantics

### A. Live Fault-Halting & HTTP Error Returns
* Every runtime chip (except client origin `Angular` and Observability chips) exposes a compact `⚡` fault toggle button on hover/select and a `⚡ Fault (Down)` / `✓ Restore` button inside its Focus Card.
* When a chip is marked **DOWN**:
  1. Chip turns Rose with a subtle pulse ring (`● DOWN`).
  2. Forward execution **halts immediately** at the caller attempting to reach the failed node.
  3. All downstream nodes become dimmed (`opacity: 0.36`, status `UNREACHED`) with zero packets passing beyond the fault.
  4. A pulsing **Rose Error Triangle (`▲`)** travels backward to `Angular` carrying the exact realistic status code (e.g., `HTTP 503 Service Unavailable`, `HTTP 502 Bad Gateway`, `HTTP 500 Internal Server Error · SQLSTATE 08S01`, `HTTP 504 Gateway Timeout`, `HTTP 401 Unauthorized`).
  5. `Angular` displays an inline Rose status badge and a top-left **`⚠ Fault Active · Clear Faults`** pill appears.

### B. Bidirectional Swap Families & Dynamic PULL/PUSH Re-Typing
* Define canonical swap families (`frontend`, `gateway`, `backend`, `orm`, `broker`, `cache`, `db`, `vector`).
* Swapping a chip (e.g., `Apache Kafka` → `RabbitMQ`) MUST **always** keep the original technology selectable inside the swap list AND expose a one-click **`↺ Restore Original`** button so users can swap back effortlessly.
* Swapping between `PULL` brokers (`Kafka`, `AWS SQS`, `Pulsar`) and `PUSH` brokers (`RabbitMQ`) MUST dynamically re-type the outgoing consumer edge, badge text, wiretap explanation, and packet animation immediately (`◀ CONSUMER PULL` ↔ `⚡ BROKER PUSH`).

### C. Distinct Packet Shapes, Wire Styles & Collapsible Flow Legend
Never let Producer Publish, Broker PUSH, and Consumer PULL look identical. Implement distinct visual primitives plus a collapsible bottom-left **Flow Legend**:
1. **Sync Request:** Solid Emerald wire + moving Emerald circle.
2. **Response Return:** Dashed Sky-Blue lower return arc + moving Sky-Blue circle.
3. **Producer Publish (Service → Broker):** Solid Amber wire + moving **Amber Square (`■`)** envelope.
4. **RabbitMQ Broker PUSH (Broker → Worker):** Thick Violet wire with translucent outer aura + moving **Violet core with expanding ripple ring (`⚡`)**.
5. **Kafka Consumer PULL (Broker ↔ Consumer):** Dashed Cyan double-headed wire + **two-beat animation**: hollow Cyan poll ring moves backward (Consumer → Broker), then filled Cyan batch dot moves forward (Broker → Consumer).
6. **WebSocket / PubSub Stream:** Solid Teal double-headed wire + **simultaneous opposing Teal packets (`⇄`)**.
7. **Fault Error Return:** Solid Rose return arc + moving **Rose Triangle (`▲`)**.
8. **Dormant / Bypassed Wire:** Faint dashed Slate wire (`opacity: 0.40`) with **zero animated packets** (used for bypassed MariaDB on Cache HIT, async binlog replication, and Debezium CDC).

---

## 5. System-Wide Multi-Tier Observability Lane

Never imply monitoring applies only to one backend service:
* Render a dedicated bottom dashed lane containing `OpenTelemetry Collector (OTLP)` fanning out to `Jaeger` (Traces), `Prometheus + Grafana` (Metrics), and `Splunk / ELK` (Logs).
* Connect **every active runtime tier** (`Angular`, `HttpClient`, `Gateway/LB`, `Services`, `Brokers`, `Cache/DB`) via subtle dashed OTLP wires into `OpenTelemetry Collector` with calm background telemetry pulses.
* **Hover Illumination:** Hovering any Observability node highlights **all** monitored runtime tiers and brightens every OTLP telemetry wire so users immediately see end-to-end observability across the entire stack.

---

## 6. Accurate Technical Taxonomy & Crispy Cards (Zero Procrastination)

Every technology record in the catalog MUST accurately distinguish tools, libraries, frameworks, languages, brokers, and databases with crisp fields:
* `name`, `kind` (e.g., `HTTP Client Library (@angular/common/http)`, `ORM Framework`, `Relational SQL DBMS`), `writtenIn`, `underHood` (e.g., `Hibernate` → `Implements JPA Spec, delegates SQL execution via JDBC`), `ds` (exact Data Structure), `mon` (exact telemetry source), `xray` (internal pipeline), and `faultHttp`.

Display this data cleanly with zero truncation or long paragraphs:
1. **Collapsible Architecture Brief (Top-Right):** Full word-wrap (never clipped mid-word). Shows Path Pill + KPI, Pattern Name, 1-sentence `Problem → Solution`, bulleted `Key Data Structures (Where Used)`, and 3 explicit `System-Wide Monitoring (All Tiers)` rows (`Traces`, `Metrics`, `Logs`).
2. **On-Demand Floating Focus Card (Right):** Opens on chip click (auto-collapsing Brief Card). Displays `Written In` badge, `Kind`, `Under the Hood`, `Data Structure`, `Monitored By`, 3 instant action buttons (`⇄ Swap`, `⚡ Fault`, `🔬 Inside`), and 1 Persona-Tailored Insight block.
3. **Interactive Wiretap Popover:** Clicking any edge protocol pill opens a viewport-clamped popover displaying transfer mode, source → target, and exact payload/SQL/headers.
4. **Design Cheat-Sheet Modal (`⋯ Tools`):** Displays the active stage's complete component table (`Component | Kind | Written In | Under the Hood | Data Structure | Monitored By`) with one-click **Copy Markdown**.

---

## 7. Interactive Canvas Controls & Other 4 Views

* **Infinite Canvas Controls:** Background drag to pan, mouse-wheel zoom (`0.40`–`1.45`), chip dragging with real-time SVG path and packet recomputation, Safe-Zone Auto-Fit (reserving padding for top stepper, bottom capsule, and right card), Zoom HUD (`− | Fit | + | 100%`), and Bottom-Center Floating Playback Capsule (`Play/Pause` + `Space` shortcut, `Step Back/Fwd`, `0.5x/1x/2x` Speed, live Hop Ticker).
* **Concept Playground:** Compact, balanced interactive micro-labs (`B+ Tree Index Seek`, `Redis LRU Cache Hit/Miss`, `Bloom Filter Bit Array`) styled with the same tokens.
* **Technology Explorer:** Clean toggle between `Visual Map` (clickable ego-graph) and `Relationships` cards + live search; zero simulation chrome.
* **Interview Preparations:** Unified 2-Column Studio layout preserving 100% of existing `05` flows, résumé import, skill selection, durations, voice/text modes, and saved storage keys.
* **References:** Unified Track Cards with synced `Video Library | Course Chapters` header preserving 100% of existing `05` content and bookmarks.

---

## 8. Mandatory Codex Verification & Playwright QA Gate

Run all existing repository checks (`check`, `build`, `question-index-check`, `search-check`, and `05` preservation suites) PLUS automated Playwright verification across `1280×720`, `1440×900`, and `1920×1080`:

- [ ] **Zero Horizontal Overflow & Clipping:** `document.documentElement.scrollWidth <= window.innerWidth` on all 5 routes; zero clipped cards, buttons, or popovers.
- [ ] **Canvas Openness & Anti-Overlap:** Playgrounds open with `>= 85%` uncluttered canvas and zero permanently docked sidebars; clicking a chip auto-collapses the Architecture Brief card so Focus Card and Brief Card never overlap.
- [ ] **Zero Native `<select>` Leaks:** All menus and selectors use custom theme-matched accessible components.
- [ ] **Strict Latency Invariant:** Automated test verifies `happy.ms < alternate.ms` across all 12 stages and that switching any stage defaults to `happy`.
- [ ] **Fault-Halting & Failover Verified:** Faulting a node halts downstream hops and displays the rose HTTP status code on Angular; Stage 2 single-pod fault fails over cleanly while dual-pod fault returns `HTTP 503`.
- [ ] **Stage 5 Cache HIT/MISS Verified:** On Cache `HIT`, `MariaDB` is bypassed with zero active DB edges; on `MISS`, packets route through `MariaDB` and populate `Redis`.
- [ ] **Bidirectional Swap & PULL/PUSH Re-Typing Verified:** Swapping `Apache Kafka` → `RabbitMQ` switches the outgoing wire to Violet `BROKER PUSH`, and swapping back or clicking `Restore Original` restores Cyan `CONSUMER PULL`.
- [ ] **Preserved Features Intact:** `05` regression tests confirm zero lost Interview questions, References items, deep links, or local storage records.

Record verified commands, test outputs, and viewport checks in `docs/project/IMPLEMENTATION_PROGRESS.md`.