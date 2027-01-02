# Tech Mastery Hub

Trace a request through a system, change its design, then test your understanding in a local experiment or mock interview. The hub serves its UI and learning material from one Node application.

## Run locally

Install Git, Node.js 26.x and npm. Use a current Chromium browser. In a new terminal replace REPOSITORY_URL with the URL of a checkout you have permission to read. If you already have the repository, start at `npm ci` in its root.

```sh
git clone REPOSITORY_URL Tech-Mastery-Hub
cd Tech-Mastery-Hub
npm ci
npm run setup
npm run dev
```

Open [Tech Mastery Hub](http://127.0.0.1:8787/). Expect **Architecture Playground**, Stage 1 of 12. Stop the server with Ctrl+C. Setup installs the locked runtime dependencies and compiles TypeScript to `ai/runtime/dist`. The same server serves the built application and the browser modules. No separate frontend build or preview server is required.

No account, model key, database, Docker service or global project CLI is required. Use synthetic examples. Browser storage remembers your progress per origin. Changing host or port opens a different storage area. External videos need a network connection. [Optional model and speech setup](ai/web/README.md#spoken-interview-answers) explains the downloads, privacy trade-offs and text fallback. Never put secrets in source files.

## Try a learning path

1. In [Stage 1](http://127.0.0.1:8787/?stage=1) click Spring Boot, inspect **Inside** and inject a fault. Follow the error to the client. Clear faults. Swap Angular to React and inspect the client library.
2. Open [Stage 3](http://127.0.0.1:8787/?stage=3) and change Kafka to RabbitMQ. Use Space, step controls and protocol labels to compare polling and delivery. In [Stage 5](http://127.0.0.1:8787/?stage=5) compare cache hits with a miss. [Stage 11](http://127.0.0.1:8787/?stage=11) shows how a committed change gets indexed. Times and telemetry are simulated.
3. Choose **Tools > Observability components** to compare signals, storage and compatible destinations. Select a persona to change the brief and the insight on a selected component.
4. In [Concept Playground](http://127.0.0.1:8787/?view=concepts), seek a key or compare cache eviction and Bloom membership. In [View Orders](http://127.0.0.1:8787/?view=concepts&scenario=orders), open Library, switch the access path and compare work. Explore dependencies in [Technology Explorer](http://127.0.0.1:8787/?view=explorer).
5. Select [Interview Preparations](http://127.0.0.1:8787/?view=interview) for a timed round or [Interview Notes](http://127.0.0.1:8787/?view=library) for the 40 notebooks. [References](http://127.0.0.1:8787/?view=seminars&tab=references) includes external talks and locally hosted course chapters. [Tutor and saved chats](http://127.0.0.1:8787/?view=home) remain available.

## Verify the installation

From the root after setup, run these commands. Browser tests start and stop an isolated loopback server and use temporary browser profiles. They can run with the development server stopped.

```sh
npm run build
npm run check
npm run regression
npm run browser:install
npm run browser -- --voice --readers
```

- Build compiles the runtime. Check runs TypeScript, protected content fingerprints, catalog integrity and engine tests. There is no standalone lint command.
- Regression checks local documentation links, question index, search, roadmaps, repository chat, Atlas and full acceptance. Use a Git checkout with metadata. An exported source archive lacks the repository information required by the Git boundary tests.
- Browser installation downloads Playwright Chromium. On Linux hosts missing browser libraries use `npm run browser:install -- --with-deps` with the appropriate system permissions. The browser checks cover all five views, responsive layouts, simulated voice and readers. Use `npm run browser` for the shorter suite.
- For a migration rehearsal, first set up a trusted pre-change checkout with Node 26 and build its runtime. Run `node scripts/rollback.mjs PATH_TO_BUILT_BASELINE` from this checkout. This uses synthetic storage.

### Troubleshooting

Windows PowerShell users can run `npm.cmd` if script execution is restricted. Check `node --version` and `npm --version` in the same terminal. Ensure Node and npm resolve to the same installation if a nested build reports an engine mismatch. If dependencies are missing after switching branches, repeat both install steps. For a busy port, use `$env:TUTOR_PORT="8788"` in PowerShell or `TUTOR_PORT=8788 npm run dev` on macOS/Linux and adjust the URL. Set `TUTOR_ANSWER_MODE` to `repository` to force local answers when optional credentials are present. Windows is the locally exercised platform. macOS and Linux remain unverified locally.

## Repository map

| Directory | Purpose |
| --- | --- |
| [Studio](ai/web/studio/) and [experiments](ai/web/lab/) | Shared navigation, visualizations, scenarios and catalog |
| [Web](ai/web/) and [runtime](ai/runtime/) | Interviews, References, reader, tutor and API |
| [Scripts](scripts/) | Preservation, rollback and browser checks |
| [Specifications](docs/prompts/) and [project state](docs/project/PROJECT_STATE.md) | Requirements, evidence and outstanding work |
| [Architecture](docs/architecture/ARCHITECTURE.md) | Execution, dependencies and extension guide |

## Read, experiment and revise

Each subject has **one notebook**. Concepts, worked examples, common mistakes and interview questions share a reading sequence. Select **Cheat sheet** to jump to the visual summary, then use the numbered page button to return.

- **Turn pages** with the edge arrows, keyboard arrows or a horizontal swipe. Enter a page number to jump directly. The browser remembers your place in each notebook.
- **Read longer pages** by scrolling inside the paper. At a given screen size, short notes, expanded answers and cheat sheets keep the same dimensions. The arrows stay centered. Reduced motion skips the page curl.
- **Try a browser experiment** in [Web foundations](http://127.0.0.1:8787/?view=library&book=web-basics&page=1) or change the download order in the [script loading simulator](http://127.0.0.1:8787/?view=library&note=loading).
- **Follow one Java order** from [runtime polymorphism](http://127.0.0.1:8787/?view=library&book=java&section=dispatch) to the [food order simulator](http://127.0.0.1:8787/?view=library&book=java&section=order). Change toppings, drink quantity or payment method and trace the result. The simulator models execution locally. The page also includes a complete Java example to compile separately.
- **Connect the layers** in [Spring Boot](http://127.0.0.1:8787/?view=library&book=spring&section=connect), then review the [Java cheat sheet](http://127.0.0.1:8787/?view=library&book=java&section=sheet).

## Mock interviews

Choose 30, 45, 60 or 90 minutes. You can filter by company, include coding and answer by voice or text. The question source distinguishes candidate reports, employer material and original practice. Finish the round to see answer suggestions and feedback. Scores are practice estimates. Behavioral feedback looks for evidence in the answer, such as personal actions and outcomes.

The résumé reader extracts skills in your browser. Review the selected skills before starting. See [interview setup and privacy](ai/web/README.md#interview-prep) for details on transcripts, browser speech services and optional model use.

## Learning resources

These resources are also available directly from the repository.

| Area | Materials |
| --- | --- |
| Study routes | [Foundations](roadmap/foundations/), [topic roadmaps](roadmap/topics/), [role roadmaps](roadmap/roles/) and [the checkout journey](roadmap/big-picture/checkout.md) |
| Technical knowledge | [Concepts](knowledge/concepts/), [cheat sheets](knowledge/cheat-sheets/), [masterclasses](knowledge/masterclasses/), [visual notes](knowledge/visual-notes/) and [resources](knowledge/resources/) |
| Comparisons | [Tools by job](knowledge/comparisons/checkout-stack.md) and [Java, Spring and Angular migrations](knowledge/comparisons/before-after.md) |
| Interview and practice | [Interview notes](interview/), [coding](practice/coding/), [quizzes](practice/quizzes/), [scenarios](practice/scenarios/), [mock interviews](practice/mock-interviews/) and [projects](projects/) |
| Career Atlas | [Role data](IT_Roles_Terminology_Atlas/it-atlas-data.js) and [pay calculations](IT_Roles_Terminology_Atlas/pay-tax.js) |

## Contribute

Start with [CONTRIBUTING.md](CONTRIBUTING.md) for the content sources, notebook design rules and validation commands. The [web README](ai/web/README.md) covers tutor configuration, media and deployment.
