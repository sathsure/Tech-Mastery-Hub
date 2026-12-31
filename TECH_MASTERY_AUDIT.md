# Tech Mastery Hub  |  Approval report
28 December 2026 · Local revision `2e0716e` · [Open the hub](http://127.0.0.1:8787/)

**Decision requested** — Approve A first, then B–D in order or separately. The report is the only new workspace document. No application changes, media publication, Sonar dispositions or deployments were made in this review.

| Priority | Approval group | Result to verify |
|---|---|---|
| P0 | A · Privacy and security review | Deleted chats stay deleted. Security reports are checked against the release revision. |
| P1 | B · Course and interview structure | Chapter playback matches narration. Each topic has one teaching location. Practice lives in Interview Preparations. |
| P1 | C · Career Atlas | Find a role, compare it accurately and share the same view on a phone. |
| P1–P2 | D · Navigation, accessibility and performance | Keyboard, small-screen and voice users can complete the same tasks. |

P0 means investigate before release. P1 affects learning or trust. P2 improves usability or maintainability. **Run** means observed in a test, **Review** means found by inspecting the code or content, and **Proposal** identifies a design choice. Reviewer numbers connect to the coverage register below.

## A · Protect saved work and verify scan results

**A1 · P0 · Run + review 17 · Tech tutor / Recents**  
Start a synthetic conversation, hold the second reply pending, confirm deletion twice on the same chat and reload. Chrome showed one conversation again in an initially empty profile. The stream cleanup saves a conversation after deletion (`app.js` lines 1149, 1214 and 1364). This can restore private text on a shared device. Mark the pending save discarded before aborting. Test delete during streaming, ordinary cancellation, switching chats and reload independently.

**A2 · P0 · Scanner · Hub, Atlas, knowledge index and checkout example**  
Open the [Sonar project](https://sonarcloud.io/project/issues?id=sathsure_Tech-Mastery-Hub) and filter main to open issues. The 27 December scan lists **147 open** across 25 rules, comprising 15 blocker, 8 critical, 111 major and 13 minor. The gate returned `NONE` with no conditions and zero hotspots awaiting review. This gives no passing gate evidence. Only main was available. The working branch `ai-tutor-initial-implementation` needs its own analysis before attributing those counts to the local release.

- Six DOM injection reports involve Tutor rendering, Tech Brain and Atlas. Review data origins and escaping at each render point. Prefer text nodes for untrusted values and allowlisted markup where needed.
- Seven password detections are in the generated knowledge index. Determine whether each is an example or live credential without printing values. Replace at source, regenerate and rotate any real exposure.
- Three request-forgery reports affect checkout tooling. Trace input ownership and constrain destinations and arguments. These are scanner leads, with no exploit testing or confirmed compromise.
- Two of the 15 blocker flags report empty Atlas test files. The role and tax suites ran 14 passing checks. Verify runner recognition before adding duplicate tests.

**A3 · P1–P2 · Scanner · Cross-application**  
Filter by rule in the appendix. Address 47 costly regular expressions and 46 unhandled promise reports first. These can freeze long searches or hide failures. Bound input, simplify matchers and add recovery UI. Review four strict comparisons against the interactive B+ tree test, which passed. Check intent before accepting automated suggestions such as rewriting the video fullscreen boolean assignment. Require a branch rescan and regression tests for each resolved family.

## B · Teach once and practise in one place

| ID and evidence | Page and reproduction | Why it matters | Suggested change and acceptance check |
|---|---|---|---|
| B1 P1 · Run, 18 | Course chapters → checkout → Replay a term. Run seminar-smoke, line 29. | Term lookup returns undefined. All 14 published timing records lack phrase data. Five chapters also differ in beat counts, putting captions at risk. | Validate staged video, captions and timing together, then publish as one version after approval. Verify seeking, CC, code highlights, sound and replay on all 14. |
| B2 P1 · Review, 05 | How apps connect → Browser, then checkout film. Both walk through Angular submitting two notebooks to POST /orders. | Repeat explanations obscure the next step. | Keep the map to component, input, output and next hop. Clicking a step opens the matching chapter moment. Return to the selected step. |
| B3 P1 · Review, 06 + 18 | Open All topics → Practice exercises, a topic’s interview section, a video Quick check, Atlas readiness, Tutor suggestions and /quiz Java. Ask a different question during the mock. | Practice appears in multiple places. An unrelated message can be graded as an answer. Scroll-triggered playback can dismiss a video question. | Move graded prompts, Q&A banks, readiness tests, SQL challenges and answer reviews to Interview Preparations. Redirect old commands there with confirmation and skill preselection. Keep normal Tutor questions conversational. Require an explicit active interview and a visible Exit. |
| B4 P1 · Review, 11 | Compare a reordered long model answer with a short correct code answer in chat-mock.ts lines 157–173. | Word overlap can earn 4/4 while concise code is capped at 2/4. | Separate concept coverage from correctness. Use safe isolated coding tests and edge cases. Label unverified solutions ungraded. Show a hint before submission and explanation, diagram and retry after scoring. |
| B5 P1 · Review, 11 + 13 | Pick a company, one narrow skill and 90 minutes. Inspect question origins and repeat the round. | The pool can silently fill with other subjects. A company label can imply a verified question. | Preview exact matches and duration. Offer strict or mixed scope, ask before broadening and avoid recently seen prompts. Show source type and date per prompt. |
| B6 P1 · Run | Run guide-smoke line 89. Inspect “Retries and rate limits” and “REST vs GraphQL vs gRPC”. | Both fail the expected emphasized example markup. That assertion alone cannot establish that explanations are missing. | Check rendered examples and use a semantic example block. Test visible content independent of a specific bold tag. |
| B7 P2 · Review, 01 + 02 | Start with empty skills and cycle New ideas, then follow Browser to Java → Spring MVC. | Acronyms appear immediately and commit is assumed six chapters before SQL. | Offer Start here → open a website → follow one order. At first save, show pending → commit or rollback with a return link from SQL. |
| B8 P2 · Review, 03 + 19 | Open the Java memory visual and the second-highest salary example in practice/coding/sql/02-MySQL-coding.md lines 79–99. | The stack disappears from the explanation. With salaries [100,100], MAX gives one NULL row while OFFSET gives no row. | Animate a local reference leaving the stack and contrast a retained cache with eligibility for collection. Specify the SQL result contract and use a scalar subquery for a single NULL row. |

### Suggested learning route

**Start here → How apps connect → Course chapters → Interview Preparations**. Keep Fundamentals as the lookup for internal mechanisms, All topics as the index and Tech Brain as the relationship map. Each page links to the same canonical explanation. Move static Q&A out of guides, retain worked examples, and keep free-form tutor help. A “Did you know?” moment can be a short narrated fact with a pause, without a scored interaction.

The previous session staged topic-first introductions, explicit names such as *idempotency key* and *@Transactional*, 74 named cues and roughly 1.5 seconds of thinking time. The running app still needs the matching media bundle. The affected beat counts are in identity, scale, choices, Angular HTTP and MVC.

### Interview Preparations · Proposed design

Choose role and experience → confirm résumé skills → optionally filter company → preview rounds → practise → review. Keep the existing skill dots. Show why a skill is suggested and let the learner correct it. Separate **employer-published example**, **original based on an employer guide**, **candidate report** and **original practice**. Store the source URL, date checked, interview date when known, skill and level. Rank by relevance and substantiated recency. Never infer a frequency ranking from a small pool.

The two local bank files contain 74 prompt definitions. Of these, 37 cite 19 candidate reports across 14 companies, 20 point to five employer guides and 17 have no external attribution. TCS accounts for 15 reported prompts. None records a verified interview date. Review Jane Street labels task by task. A guide supports the format of a round without establishing that an employer asked the exact question.

| Suggested round | Original prompt for the same order system | Evaluate |
|---|---|---|
| Experience and ownership | Tell me about a production issue you helped resolve. What did you change afterward? | Actions, evidence and reflection |
| Coding and tests | Given order events, return the first repeated ID. What happens with empty input? | Correctness, tests and complexity |
| Technical debugging | A duplicate order appears after a timeout. Where would you look first? | Trace, retries and idempotency |
| Design and trade-offs | Reserve stock and take payment when either service can fail. How would you recover? | Consistency, compensation and observability |

Offer 30 minutes for a focused round, 45 for coding and tests, 60 for a mixed interview and 90 for a longer simulation with design. Adapt the number of prompts to time. Start juniors with concrete examples and ask senior candidates about failure modes and trade-offs. Show an answer after scoring with a small flow such as **timeout → retry with same key → retrieve first result** and one actionable improvement.

These are proposed simulations. [Microsoft’s technical interview guidance](https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing) emphasizes problem solving and testing. [Amazon’s preparation material](https://www.amazon.jobs/content/en-gb/how-we-hire/interview-prep/software-development-topics) includes coding and system design examples. [TCS All India NQT](https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring) describes an advanced coding assessment for the specified cohorts. Keep that test separate from candidate-reported interview rounds.

## C · Career Atlas

[Open Atlas](http://127.0.0.1:8787/#atlas/overview) · All 11 sections opened at 390px without document-level overflow. Finding the later destinations still requires sideways discovery.

| ID and evidence | Reproduce | Impact and proposal |
|---|---|---|
| C1 P1 · Run + review, 07 | On mobile, locate Take-home & tax from Overview. It is ninth in a scrolling rail. The overview also promotes different next steps. | Give the first screen one **Explore roles** action, role search and an always-visible **All sections** menu. Move salary, tax and country details behind a secondary group. Redirect readiness to Interview Preparations. |
| C2 P1 · Review, 08 | Compare Game Developer and Embedded / Firmware Engineer. Inspect shared C++ skills. | Short names C, C++ and R disappear during matching. Preserve canonical skill names and test exact-token matches without treating C as C#. |
| C3 P1 · Review, 08 | Select Data Analyst and check international demand. Compare with a salary-mapped role. | Only 25 of 74 roles map to salary tracks. The other 49 can lose demand information too. Use independent demand mappings, source dates and explicit unavailable states. |
| C4 P2 · Review, 08 | Change years of experience, copy a comparison and open in a fresh browser. | The link omits experience, so estimates can differ. Include non-sensitive comparison settings and test a round trip. |

**Proposed visual order** — Search by interest → shortlist two roles → compare daily tasks, shared skills and gaps → see next steps. Show a small role ladder and labeled skill bars with counts. Reveal sourced pay ranges on demand. Keep labels alongside colors, stack comparison rows on mobile and animate only the changed values when motion is enabled. Avoid fit percentages until the matching defects are resolved.

## D · Access, navigation and performance

| ID and evidence | Page and reproduction | Impact and fix |
|---|---|---|
| D1 P1 · Review, 09 | Ctrl+K → search → ArrowDown. Focus stays in the input. | Highlight changes may be silent. Link the combobox to the list, identify its active option and announce selection. Move nested source controls outside options. |
| D2 P1 · Review, 10 | At 320px open a 1600px diagram, tap Fit and try to pinch. | The 25% floor exceeds the required 17% scale. The single-pointer handler also interrupts pinch. Allow true fit and native zoom or two-pointer scaling. |
| D3 P1 · Review, 14 | Without a usable audio clip, end recognition after interim words. Use Stop or Retry by keyboard. | Incomplete text can appear ready and focus can disappear. Announce incomplete capture, keep drafts editable and move focus to the active review control. |
| D4 P1 · Review, 15 | Try List in Java and GET in HTTP. Inspect question-search.ts stopwords. | The only subject token can be removed. Preserve standalone technical terms and test List, GET, let and while in their scopes. |
| D5 P1 · Review, 20 | Find an answer citing only [2]. Compare Read source with that numbered chip. | The reader opens evidence 1 and a chip can lack a target. Route every chip to its local evidence entry, then offer the external link. |
| D6 P2 · Run, 04 | Retain the desktop Tech Brain map element, switch to All names and inspect the detached tree. | ResizeObserver redraws 1,194 elements after removal. Disconnect it on unmount and verify repeated switches cause no detached redraws. No sustained leak was established. |
| D7 P2 · Review, 16 | Change reduced motion while a guide GIF loops. Switch the app theme independently from the phone. | Autoplay can persist until visibility changes and the toolbar can retain the OS color. Observe preference changes immediately and synchronize theme-color. |

## Test record and limits

One orchestrator consolidated 20 distinct reviewer assignments. The orchestrator also ran a seeded Chrome navigation sample, checked media metadata, reproduced A1, checked employer guidance and retrieved Sonar findings.

- **13 browser smoke suites** — Eight passed initially (brain, mobile, skills, round, fundamentals, flows, visual, study-path). Coach, voice and transcription passed on retry. Seminar and guide remained failing at B1 and B6. Atlas role tests passed 5/5 and tax tests passed 9/9. Those results verify the existing test expectations only.
- **D8 P2 · Run** — Start coach-smoke after a fresh Java query, voice-smoke after the first answer and transcription-smoke from a random Java quiz. Initial waits expired respectively on the guide button, question-two placeholder and hidden microphone. Retries succeeded, including offline simulated audio with a common-word check. That is weak evidence for transcript accuracy. Pin a spoken question, wait for readiness, assert the question position independently of placeholder text and check a distinctive full phrase. No real microphone was used.
- **Navigation** — Seed 42 sampled 17 entry URLs including aliases, SQL and the Atlas shell. Across initial views 534 visible controls were counted with repeats. 82 randomized clicks completed with no captured page exceptions. This GET-only sample blocked external requests and submissions. Separately all 11 embedded Atlas sections opened at 390px. The crawler also targeted 27 hidden glossary selectors from Work abroad, which timed out. They require a dedicated in-glossary pass.
- **Breadth** — Tech Brain covered 292 topics and 560 connections. Visual checks covered 75 tool examples, 40 overviews, 229 short answers and three interactive demos. Fundamentals checks covered 30 notes, 26 diagrams and six videos. Synthetic résumé tests verified five skill colors, persistence, clearing and mobile layout. Keep those behaviors through the redesign.
- **Limits** — Sampling did not exercise every control, branch or external link. No physical phones, screen reader session, full spoken accuracy benchmark, complete candidate-source verification, exhaustive video viewing or scan of the active branch. Source findings are proposed regression cases. No real résumé or existing chat was used.

### Reviewer register

| Reviewer | Perspective and result | Reviewer | Perspective and result |
|---|---|---|---|
| 01 | Nontechnical first visit · B7 | 11 | Interview scoring and scope · B4–5 |
| 02 | Early-career sequencing · B7 | 12 | Résumé and skill dots · pass |
| 03 | Senior JVM depth · B8 | 13 | Company provenance · B5 |
| 04 | Tech Brain interactions · D6 | 14 | Voice recovery · D3 |
| 05 | Map and course overlap · B2 | 15 | Short tutor prompts · D4 |
| 06 | Practice placement · B3 | 16 | Motion and theme · D7 |
| 07 | Career discovery · C1 | 17 | History and persistence · A1 |
| 08 | Role data and comparisons · C2–4 | 18 | Video interaction and terms · B1, B3 |
| 09 | Keyboard and screen reader · D1 | 19 | SQL edge cases · B8 |
| 10 | Mobile zoom · D2 | 20 | Citation navigation · D5 |

## Sonar appendix · All open findings grouped by rule

Locations refer to the scanned main branch. Numbers following file names are reported lines. Repeated locations can carry separate findings. Verify applicability on the release branch before editing.

| Rule | Count | Review action | Affected paths and lines |
|---|---:|---|---|
| javascript:S8786 | 13 | Bound and simplify regex matching | `ai/web/course.js` 109, 63 · `ai/web/presentations.js` 103, 104 · `scripts/build-tech-brain.mjs` 100 · `scripts/guide-smoke.mjs` 75 · `ai/web/market.js` 75 · `ai/web/resume.js` 47 · `ai/web/workshop.js` 186 · `IT_Roles_Terminology_Atlas/glossary-cards.js` 89 · `ai/web/scoring.js` 25, 29, 92 |
| javascript:S3403 | 4 | Verify runtime types and branches | `ai/web/fundamental-flows.js` 113, 128 · `ai/web/app.js` 738, 749 |
| javascript:S2757 | 1 | Clarify boolean assignment spacing | `ai/web/video-player.js` 70 |
| javascript:S5332 | 2 | Verify loopback scope or use HTTPS | `scripts/seminar-robot.mjs` 14, 19 |
| javascript:S2871 | 5 | Declare the intended comparator | `scripts/seminar-smoke.mjs` 99 · `scripts/brain-smoke.mjs` 136, 160 · `scripts/skills-smoke.mjs` 61, 138 |
| typescript:S8786 | 34 | Bound and simplify regex matching | `ai/runtime/src/chat-mock.ts` 146 · `ai/runtime/src/chat-service.ts` 477, 493, 263 · `ai/runtime/src/interview-coach.ts` 36, 60, 128 · `ai/runtime/src/interview-prompts.ts` 272, 273 · `ai/runtime/src/lesson-search.ts` 29, 38, 74 · `ai/runtime/src/question-indexer.ts` 176, 95, 102, 133 · `ai/runtime/src/chat-revision.ts` 193, 285, 287, 288, 289, 304, 321 · `ai/runtime/src/role-test-link.ts` 14 · `ai/runtime/src/chat-question-set.ts` 65, 153, 154, 504 · `ai/runtime/src/chat-interview.ts` 50, 51, 53, 57 · `ai/runtime/src/chat-guidance.ts` 329 · `ai/runtime/src/contribution-validation.ts` 89 |
| typescript:S5850 | 1 | Group alternation explicitly | `ai/runtime/src/interview-prompts.ts` 272 |
| jssecurity:S5696 | 6 | Review escaping at DOM insertion | `ai/web/app.js` 858, 531 · `ai/web/brain.js` 426 · `IT_Roles_Terminology_Atlas/pay-tax-ui.js` 344, 198 · `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.js` 119 |
| javascript:S9383 | 46 | Await or handle rejections | `ai/web/app.js` 1177, 1308, 1385, 1402, 1493, 1649, 1670, 1748, 1372, 1779, 1441, 1752 · `ai/web/voice.js` 195, 198, 210, 255, 262, 267, 272 · `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.js` 465, 1674, 1688, 1814, 1826, 1848, 1782, 1792, 190, 217, 227, 245, 669, 681, 1027, 1037, 1284, 1305, 1313, 1314, 1817, 1824, 1832, 1852, 1962 · `IT_Roles_Terminology_Atlas/sw.js` 19 · `ai/web/render.js` 421 |
| javascript:S7727 | 1 | Wrap callback with explicit arguments | `ai/web/resume.js` 300 |
| docker:S6505 | 1 | Restrict install scripts | `projects/intermediate/checkout/Dockerfile` 4 |
| docker:S6471 | 1 | Set a non-root runtime user | `projects/intermediate/checkout/Dockerfile` 16 |
| jssecurity:S8703 | 3 | Check destination validation | `projects/intermediate/checkout/check.mjs` 7, 15, 27 |
| javascript:S6671 | 1 | Reject with Error objects | `scripts/guide-clips.mjs` 310 |
| Web:S6845 | 2 | Check focus semantics | `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.html` 214, 295 |
| javascript:S6324 | 1 | Remove unintended control character | `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.js` 1653 |
| javascript:S930 | 2 | Match function signatures | `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.js` 1815, 1816 |
| javascript:S2187 | 2 | Check test discovery | `IT_Roles_Terminology_Atlas/role-test.test.js` file · `IT_Roles_Terminology_Atlas/pay-tax.test.js` file |
| typescript:S6959 | 1 | Provide an initial accumulator | `ai/runtime/src/chat-question-set.ts` 203 |
| secrets:S6703 | 7 | Review examples and regenerate index | `ai/knowledge-index/question-index.json` 33862, 22161, 22165, 22846, 22851, 23556, 23561 |
| css:S4657 | 1 | Resolve conflicting spacing | `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.css` 476 |
| Web:S5256 | 1 | Add semantic table headers | `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.html` 130 |
| javascript:S7773 | 6 | Use Number.parseFloat | `IT_Roles_Terminology_Atlas/IT_Roles_Terminology_Atlas.js` 694, 1032, 1135 · `IT_Roles_Terminology_Atlas/welcome.js` 119, 131, 134 |
| Web:S6850 | 1 | Ensure an accessible heading | `ai/web/index.html` 208 |
| Web:S5725 | 4 | Pin integrity for remote assets | `_migration/Study-Materials/SQL_MasterClass.html` 8, 9, 10, 610 |
