# 05 · Existing repository migration and regression checks

Apply this specification to sathsure/Tech-Mastery-Hub. It governs the transition from the existing application to the design in 01–03 and the repository layout in 04. Start here after reading all five specifications. The goal is to replace the old learning interface while keeping Interview Preparations and References usable throughout the migration.

## 1. Establish the actual baseline before cleanup

The preliminary review covered selected files at 0171494. Treat every path below as a lead. Inspect the current branch, commit, working tree, scoped instructions, manifests, lockfiles, routes, storage, build scripts and deployment configuration. Record drift. Avoid resetting, staging or stashing unrelated work. Establish a recoverable baseline for the affected files, including relevant uncommitted changes.

Use the existing progress tracker under docs/project/ or its equivalent. Add a migration table with these fields.

| Existing path or behavior | Consumers | Keep, adapt, replace or retire | Destination | Baseline evidence | Verification | Rollback | Status |
|---|---|---|---|---|---|---|---|

Trace static imports, dynamically constructed paths, fetches, generated indexes, Markdown links, API routes, browser storage, CLI scripts and deployment commands. Inventory large files, duplicates, generator inputs, generated artifacts, and publicly served assets. Distinguish identical bytes from similar material with different attribution or consumers.

Inspect scripts for side effects before running them. Use an isolated checkout and synthetic data. If still applicable, start with the documented Node 26.x environment and these commands from the repository root.

```sh
npm ci --prefix ai/runtime
npm --prefix ai/runtime run check
npm --prefix ai/runtime run build
npm --prefix ai/runtime run question-index-check
npm --prefix ai/runtime run search-check
npm --prefix ai/runtime run api
```

Run browser checks in a second terminal. Inspect full-regression, full-acceptance, chat-check, atlas-check, roadmap, contribution and provider checks. Run applicable local checks without sending external requests that mutate remote state or incur charges. Record existing failures, skipped checks, exit codes and prerequisites separately from new regressions. Never assume a named script passed.

## 2. Protect the two retained experiences

Create baseline fixtures and regression tests before changing shared code. Capture stable IDs, routes, source associations, normalized content hashes and counts by category using non-sensitive test data. Compare sets by ID and content after migration. Equal totals alone cannot detect lost or substituted questions.

| Protected area | Trace and verify |
|---|---|
| Interviews | interview/, practice/, ai/runtime/src/interview-bank.ts, concept-practice.ts, employer-questions.ts, interview-skills.ts, web handlers, runtime contracts, indexes and referenced assets |
| Interview flow | Manual skills and synthetic résumé import, employer and skill filters, all supported durations, coding questions, text and optional voice, timer, finish, feedback, answer reveal and source labels |
| References | Locate the actual navigation entry, route, renderer, source files, metadata, links, filters, categories, bookmarks and any shared question or topic IDs |
| Shared services | Identify dependencies on tutor, model, speech, parser, indexing, storage and vendor assets before retiring their old interfaces |

Do not infer that knowledge/resources/ is the complete References feature. If the entry point cannot be established, retain candidate sources and document the unresolved mapping. Complete independent work and leave affected deletion pending.

Verify direct URLs, refresh, back/forward navigation and keyboard access on desktop and mobile. Preserve existing interview and reference URLs. For retired screens, use explicit old-to-new deep link mappings where meaningful. Test known historical query parameters including view, book, section, note and page. Give a clear fallback for retired content without a successor.

## 3. Migrate content before removing presentation

- Trace guide-library.ts and question-indexer.ts into knowledge/cheat-sheets/, knowledge/guide-notes/, knowledge/concepts/, knowledge/comparisons/, roadmap/ and all other actual sources. Determine which files are read at startup, build time or per request.
- Inspect brain-data.js, brain-types.js, brain-links.js, brain-history.js, cloud-catalog.js, skill-profile.js and existing interactive examples. Reuse validated facts, identifiers, citations, simulation behavior and tests where useful. Retire the Tech Brain and notebook interfaces under the redesign.
- Review IT_Roles_Terminology_Atlas/, projects/, practice/ and _migration/ for unique role mappings, exercises, question sources and references. Remove legacy presentation after extraction. Keep required provenance and attribution.
- Define versioned schemas for technologies, relationships, scenarios, questions and references. Keep a stable ID mapping for renamed or merged records. Report duplicate IDs, dangling links, unknown classifications and conflicts. Regenerate derived indexes from one authoritative source. Check representative search results and interview selection before and after.
- Provide a dry run for bulk changes. Repeating a migration with the same inputs must produce no extra records. Keep a reversible change set per slice. Remove old files only after consumers are switched and relevant checks pass.

## 4. Protect saved state and privacy

Inventory actual localStorage, sessionStorage, IndexedDB and server-side state keys. Preserve bookmarks, progress, preferences and interview history according to the existing retention settings. Test a returning user, a new user, malformed legacy data, interrupted migration, repeated startup and rollback. Use versioned reads and validated writes. Do not clear a whole origin or resurrect deleted entries from backups.

Use synthetic résumés, answers and recordings. Verify which data leaves the browser in each mode. Confirm raw résumé contents remain local where promised. Keep optional paid model and voice services isolated from core local use. Confirm text interviews work without credentials or microphone permission. Never include personal data, tokens, recordings or real transcripts in fixtures, CI logs or reports.

Reconcile TECH_MASTERY_AUDIT.md against the current revision. In particular, test deletion while a reply is pending, delayed completion and reload if that flow exists. Check shared interview storage even if the tutor UI is retired. Track each historical finding as resolved, open, partial, obsolete, superseded or unverified with evidence. Retain historical context under docs/audits/ if relocated.

## 5. Migrate tooling and deployment together

Choose the smallest layout that supports independent development. A workspace split is optional. Check existing relative paths, vendor serving, repository-root resolution and content access before moving ai/web or ai/runtime.

- Classify each test as preserve, adapt, replace or retire. Keep shared interview assertions from scripts/hub-notebooks-smoke.mjs even if the notebook suite is retired. Check reader, map, voice, résumé, search and accessibility coverage. Document equivalent tests or the verified feature retirement for removed checks.
- Resolve playwright-core from the actual scripts/ directory with declared, locked dependencies. Document browser installation and selection. Verify without globally installed test packages. Provide a simple root command for setup, dev, checks and verification when practical. Retain existing commands or document the migration.
- Add or update repeatable CI checks for pull requests. Include type checks, production build, catalog integrity, protected flows and browser smoke tests. Use synthetic data, least permissions and no production credentials. Check Linux path casing and Windows setup where available.
- Inspect render.yaml and reproduce the build and start sequence locally where possible. Verify working directory, runtime versions, port binding, public mode, static files, knowledge paths, interview APIs and voice assets. If atlas-check or setup-voice changes, update its consumers in the same slice. Preserve deployment safeguards. Do not deploy or change live settings.
- Rehearse rollback in isolation using the previous build and compatible data. Document what can be rolled back, which state migrations are irreversible, and any remaining blockers before switching over.

## 6. Acceptance and handoff

Deliver the View Orders reference slice from 03 first after establishing the baseline. Continue with remaining scenarios and replace the old screens incrementally. For each slice verify preserved behavior, migration integrity, playback and rollback before removing obsolete dependencies. A failed preservation check blocks removal of the affected files only.

Repeat the fresh-checkout test from 04 using the final README. Verify protected routes, old links, no-key startup, a full interview, References, representative search results and a complete simulator interaction. Check tracked output drift after installation and build.

Report baseline and candidate revisions, actual before/after counts, unexplained differences, path decisions, test results, unresolved historical findings, rollback evidence and untested platforms. Require zero unexplained losses in protected data and no unresolved regressions in retained workflows before declaring migration complete. Keep the backlog open for missing evidence. Never claim a live deployment or successful clean clone without performing it.
