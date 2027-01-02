# Consolidated delivery ledger

Baseline 98add45014ec54fe4ca3dbd979cc84edf4624066 on ai-tutor-initial-implementation. Read [01](../prompts/01-architecture.md), [02](../prompts/02-concept-playground.md), [03](../prompts/03-engineering-mastery.md), [04](../prompts/04-repository-cleanup.md), [05](../prompts/05-existing-repository-migration.md) and [06](../prompts/06-ui-ux-interactivity-overhaul.md) in order. The only matching [UI preview](../ui-reference/index.html) is named index.html. Numbers below refer to their sections. Apply [AGENTS](../../AGENTS.md). Use 05 for reversibility and retention ahead of removal, 04 for repository layout, 06 for shell and interaction, 03 for behavior over 02 and 01. Keep the five destinations in 02 §25. Use focused orders before the expanded Java stack. Keep visual detail independent of learning achievement.

Pending means no delivery yet. In progress includes partial slices. Implemented awaits tests. Tested has automated evidence. Verified also has the stated observable acceptance evidence. Blocked needs a named dependency. Not applicable requires a reason. Status applies only to the named scope. Each row retains all subrequirements in the linked sections. See [checks and unresolved evidence](PENDING_VERIFICATION.md).

| ID and sources | Scope and acceptance | Depends on | Status |
|---|---|---|---|
| M 01.2,28–31 02.2,26.14 03.12 04.1 05.1–4 | Recovery, inventory and stable ID, answer, asset, route and retention comparison | baseline | In progress |
| O 01.12,26 02.8–9,26.4,11–12 03.2–5,11 | View Orders through UI, server and storage. Deny before SQL. Replay, inspect, compare scans and pages | M | Tested |
| G 01.6–11,18,20–23 02.4–7,24,26.1–3,13 03.4–6,8 | Typed model, validation, X-Ray, scoped alternatives, migration preview and independent fit dimensions. Validate extension and invalid drops | O | In progress |
| W 01.3–5,19,24–25 02.3,20–22,25 03.3 | Five sections, keyboard, motion, editable circuit, layouts, persistence and synchronized views. Test browser controls, sizes and rendering costs | O | In progress |
| E 01.12–14 02.10–12,14–15,19,23,26.5–10 03.2,5–7,11 | Reference scenarios. Require unit and browser proof for each named outcome. See [coverage](TECHNOLOGY_COVERAGE.md) | O | In progress |
| L 01.17 02.10,17,21 03.1,6,8–10 | Goals, roles, constraints, prediction feedback, transfer, retrieval and delayed recall with separate progress and evidence | E | In progress |
| X 01.10,13–17,26 02.12–19,24 03.2,5–7,10 | Remaining inventory, evolving templates, data structures, algorithms, decision, failure, resource and foundation scenarios. Require input-driven state transitions and counterexamples | E | In progress |
| R 01.2,30 02.2,26.15 04.2–3 05.2–5 | Retire obsolete interfaces only after equivalent paths, tests and extraction. No duplicated learning UI at closure | M,G,W | In progress |
| Q 01.24,27–31 02.26–27 03.12 04.4–6 05.5–6 | README-only clean installation, CI, public mode, preservation rerun, rollback and handoff | all slices | In progress |
| V 02.3 | Stock_Market.mp4 review | no such file in inventory | Not applicable, original visual principles still apply |

## Migration

### Interaction and signal follow-up

| Source | Acceptance | Status |
|---|---|---|
| 06.1–2,7–8 | One 60/224 px rail, 52 px bar, themes, no native select on the five entry routes, no document overflow. Open area at least 85% on load. | Verified at the three desktop sizes |
| 06.3–5 | Both paths of every stage, strict timing order, default happy, causal halt, live failover, monitor wires, push and two-beat pull, cache row and refill | Verified in engine and Chromium cases |
| 06.6 | Focus, full metadata, persona insights, wiretap, Markdown and current destinations | Tested in part. Clipboard and taxonomy reviews remain open |
| User follow-up, 01.9–11, 02.4–7, 03.6–7 | 18 component descriptions, integrations and storage. Change Jaeger to Tempo, separate a UI from a backend, detect a file receiver mismatch, update React networking, block JVM mismatch and show Stage 11 change capture | Tested. Technical claims beyond the case fixtures remain under review |
| 05.3–6 | Verify current survey against a fresh, isolated delivery snapshot. Check the reader, voice, public mode and references after retiring unused map presentation | In progress |

### Evidence

The baseline archive lacked Git metadata. Retested the full gate in a separate real checkout. At HEAD, the prior Atlas assertion matched stale wording and a browser test expected obsolete coding feedback. The adapted Atlas gate subsequently passed both suites (9 and 8 cases). The full pre-studio acceptance run passed, including question-index, 42 search, 111 roadmap and 50 chat checks. The six input hashes match the last studio checkpoint. No original files outside the requested migration were staged or reset.

Before and after, the protected v1 comparison found 2,904 indexed records (1,707 questions, 448 follow-ups and other indexed content), 248 practice entries, 313 guide sources, 484 source and asset files and 17 reference links. Seven reference groups and 14 local chapters are distinct collections. Normalized fingerprints and metadata match, with zero unexplained protected differences. These figures do not count every indexed item as a question.

Chromium verified 1280×720, 1440×900 and 1920×1080. Measured initial free workspace area was 89.7%, 92.8% and 90.7% after subtracting visible floating control rectangles. Tests check all 24 stage/path layouts, the 15 reused DOM rows at one million, chip focus exclusion, status and packet direction, signal paths, keyboard skill choice and deep links. This is a geometry and behavior check with manual screenshot review, not a pixel identity claim.

The Windows run of `node scripts/rollback.mjs PATH_TO_BUILT_BASELINE` passed baseline → candidate → baseline with synthetic skill, reader and conversation markers on one origin. `node scripts/browser.mjs --voice --readers` passed round, voice, audit, all 40 notebooks, 1,690 pages, 56 notes and 75 tools before adding chapter playback to the same command. See [outstanding evidence](PENDING_VERIFICATION.md) for limits.

### Disposition

| Existing path or behavior | Consumers | Keep, adapt, replace or retire | Destination | Baseline evidence | Verification | Rollback | Status |
|---|---|---|---|---|---|---|---|
| interview, practice, knowledge, roadmap, ai/knowledge-index | guide library, search, chat, rounds, visuals | keep | same | protected-v1 | preservation, question-index, search | original paths | Tested |
| ai/web seminars and chapters | references tab and local player | keep | ?view=seminars&tab=references | 17 links, 7 groups | browser | same URL | Tested |
| ai/runtime and ai/web interview, store, resume, voice and vendor files | text and speech rounds, history, skills | keep | ?view=interview and ?c | 248 practice prompts | round, audit and browser | unchanged keys | Tested |
| brain-data/types/links/history, cloud-catalog, skill-profile | skills, role matching, navigation | adapt | shared catalog | 292 tools and 560 edges | schema, resume checks | no ID change | Tested |
| brain renderer, poster, home | navigation, smoke scripts | replace | workspace and explorer | ?view=brain | browser | serve baseline HTML and routes | Tested |
| notebooks, topic guides | interview answers, bookmarks and deep links | adapt | retain reader until equivalents tested | 40 subjects | reader and protected tests | existing reader keys | Tested |
| IT_Roles_Terminology_Atlas, projects, _migration | readiness, generated indexes, checkout example and provenance | keep | same | 74 roles, 19 duplicate image pairs | atlas, index | same files | Tested |
| scripts, render.yaml, .gitignore, README, CONTRIBUTING, .github | local commands and Render | adapt | root setup, CI | no tracked workflow, undeclared browser library | isolated snapshot | previous runtime commands | In progress |
| AGENTS, docs, TECH_MASTERY_AUDIT.md | contributors, historical leads | keep | records under docs/project, design under docs/architecture | untracked instructions and prompts backed up | links | baseline copy | In progress |
| .git, .claude, .vscode, personal notes, local state and nested outputs | developer | keep untouched | outside snapshot | ignored or private | status | no migration | Not applicable to delivery |
