# Tech Mastery Hub redesign

Apply this section to redesign work only. A question, review or unrelated fix does not authorize a redesign.

When asked to start or continue the redesign, read these specifications in order from the repository root. Read in chunks if needed.

1. docs/prompts/01-architecture.md
2. docs/prompts/02-concept-playground.md
3. docs/prompts/03-engineering-mastery.md
4. docs/prompts/04-repository-cleanup.md
5. docs/prompts/05-existing-repository-migration.md
6. docs/prompts/06-ui-ux-interactivity-overhaul.md

If `docs/ui-reference/minimal-workspace-preview.html` is present in the repository, inspect it before writing UI code and treat it as the authoritative visual, layout, animation, and interactivity reference for `06`.

If a path is missing, locate the matching document by title and confirm its contents. If ambiguous, report the missing input before destructive work. Never silently skip a specification.

## Precedence & Conflict Resolution

Treat these files as one backlog. Merge overlapping requirements once. For direct conflicts within these specifications:

1. **`05` (Preservation & Migration Safety):** Governs preservation, migration order, rollback, storage privacy, and regression evidence. These safeguards ALWAYS take precedence over deletion or restyling instructions.
2. **`04` (Repository Structure & Onboarding):** Governs repository layout, documentation placement (`docs/prompts/` covering `01`–`06`, `docs/project/`, `docs/architecture/`, `docs/ui-reference/`), README/CONTRIBUTING, and clean-checkout verification.
3. **`06` (UI/UX, Visual System & Canvas Interactivity):** Governs the unified 5-view shell, calm slate design tokens, 3-tier typography, 90%-open canvas anti-clutter rules, 12-stage chained What-If evolution (strict `Happy < Alternate` latency invariant), organic fault-halting, bidirectional swap families with dynamic PULL/PUSH re-typing, distinct packet animations, and system-wide multi-tier observability—overriding conflicting UI/layout instructions in `01`–`05` while keeping all `05` preservation safeguards intact.
4. **`03` → `02` → `01` (Engines & Domain Behavior):** For underlying simulation engines, deterministic state rules, knowledge graph schemas, and learning mechanics, `03` overrides `02`, then `01`.

Always preserve Interview Preparations, all interview questions and answers, References, related routes, assets, saved progress and user work. Keep the five-section navigation (`Architecture Playground`, `Concept Playground`, `Technology Explorer`, `Interview Preparations`, `References`) unified inside the single application shell defined in `06`. Respect existing repository conventions and higher-priority instructions.

## Progress Tracking & Session Continuity

On first implementation, record the resolved paths, material conflicts, requirements, acceptance tests and current status in `docs/project/IMPLEMENTATION_PROGRESS.md` or the existing equivalent. Link to the sources instead of copying their contents. On resume, check the actual code, changed specs and previous test evidence. Re-read changed documents and the sections relevant to the next task. Keep the other project records requested in `01` aligned without duplicating the backlog.

## Execution Workflow (Codex / Coding Agents)

For implementation requests, proceed directly from planning into working code and automated tests:

1. Read all six specifications and inspect `docs/ui-reference/minimal-workspace-preview.html`.
2. Execute the baseline and preservation checks in `05` first.
3. Plan repository layout with `04`.
4. Implement `01`–`03` using the minimalist canvas-first UI, 12-stage What-If engine, fault-halting, bidirectional swaps, and multi-tier observability from `06` in tested slices.
5. Run all existing checks plus the Playwright visual and behavioral QA gate in `06` across `1280×720`, `1440×900`, and `1920×1080`.
6. Finish migration cleanup and repeat the `04`, `05`, and `06` verification checks, including a clean-checkout test using the README.

Record verified results, gaps and next work at each checkpoint. Never equate a catalog entry with a working simulation. When asked only for repository cleanup, apply `04` with the preservation and regression checks from `05`, preserve existing features and avoid starting the product redesign.

An audit-only request permits inspection and reporting only. For implementation, verify current paths and scripts before relying on prior reports. If a protected dependency is uncertain, retain it and continue unrelated work. Never deploy, push, erase user data or rewrite history as part of this migration.