# Revision pages

Hand-written revision pages per technical topic, shown in the tutor chat exactly as written (no AI model involved).
Typing the command alone opens a topic list; adding a topic opens that page.

| Command | Folder | Ask in chat | Topics |
|---|---|---|---|
| `/cheat-sheet` | `knowledge/cheat-sheets/` | "Java cheat sheet" | 34 |
| `/quick-traps` | `knowledge/quick-traps/` | "Java quick traps" | 34 |
| `/one-liners` | `knowledge/one-liners/` | "Java one-liners" | 34 |
| `/vs` | `knowledge/comparisons/` | "Java comparisons" (or `/vs let vs var` for any pair) | 34 |
| `/explain-like-5` | `knowledge/explain-like-5/` | "Explain Java like I'm 5" | 34 |
| `/predict-output` | `knowledge/predict-output/` | "Java predict the output" | 10 code topics |
| `/code-snippets` | `knowledge/code-snippets/` | "Java code snippets" | 21 code topics |
| `/revise` | (built from one-liners + quick traps) | "Revise Java", "Revise Java, React", "Revise all topics" | all |

- **File name = topic id** from `ai/runtime/src/topic-labels.ts` (`/` becomes `-`): `java.md`, `database-sql.md`.
- A topic shows in a list as soon as its file exists. Logic lives in `ai/runtime/src/chat-revision.ts`.
- The cheat sheets also supply **Core concepts** in the topic guides. The tutor reads the same sections for topic menus and matching concept answers. The broader interview question index stays separate.

## Editing a guide

Use a level-two heading for each reusable concept. Follow it with a plain explanation, a short language-tagged code block where useful, and a concrete outcome in a final paragraph beginning with `> **Example**`. Keep one-off scenarios in the answer. Give each heading a distinct name that works in a collapsed accordion and in search.

The runtime reads the sheets and the seven additional guides in `knowledge/guide-notes` at startup. Restart the tutor to pick up changes. Run `node scripts/guide-smoke.mjs` from the repository root with the compiled runtime, Chrome and `playwright-core` available. It checks every concept against the corresponding chat answer and browser accordion.

## How topics were selected

Favor concepts that recur across interview resources, explain an important dependency or help diagnose a real failure. Public collections provide an editorial cross-check. They do not measure global question frequency. Examples and interview coaching notes are written for this hub.

- The Java and Spring guides draw on subjects covered by [Baeldung's Java question collection](https://www.baeldung.com/java-interview-questions), [Java collections questions](https://www.baeldung.com/java-collections-interview-questions) and [Spring interview topics](https://www.baeldung.com/spring-interview-questions). For behavior, check the Spring references on [bean scopes](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html) and [transactional proxies](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html).
- The Angular guide uses [Built In's Angular interview topics](https://builtin.com/articles/angular-interview-questions) alongside Angular's [component lifecycle](https://angular.dev/guide/components/lifecycle) and [HTTP requests](https://angular.dev/guide/http/making-requests) guides.
- The database and algorithm guides prioritize patterns represented in [SQL 50](https://leetcode.com/studyplan/top-sql-50/) and [Top Interview 150](https://leetcode.com/studyplan/top-interview-150/).
- The security examples follow the [OWASP authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [REST security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) and [Spring CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html) guidance.
- For terminology in the India salary guide, see [Axis Bank's explanation of CTC and take-home pay](https://www.axis.bank.in/blogs/salary-account/what-is-ctc-in-salary).

## Formats (keep them — the code parses some of them)
- **One-liners:** `1. **Question?** — one-sentence answer.` (`/revise` reads these lines.)
- **Quick traps:** `### Title`, then a `- ❌ …` line and a `- ✅ …` line. (`/revise` reads these.)
- **Predict the output:** code block, then `<details class="reveal"><summary>Show answer</summary>` … `</details>` with blank lines inside.
- **ELI5:** `## Concept`, an everyday picture, then `**Really:**` one line.
- Plain words first, tiny examples, small tables only for comparisons.
