# Tech Mastery Hub

## Start a conversation

[Ask the tutor](http://127.0.0.1:8787/) a one-word topic or a full question. Pick a suggestion or use **New ideas** to see different examples. With the keyboard, use ↑ and ↓ to choose a suggested question, Enter to ask it, or Escape to dismiss the list.

- [All topics](http://127.0.0.1:8787/?view=library) lists every subject in the catalog. Filter by subject, tool or technology.
- [Interview prep](http://127.0.0.1:8787/?view=interview) reads a résumé or accepts manually selected skills.
- [How apps connect](http://127.0.0.1:8787/?view=map) traces a single order from the browser to the database, confirmation and email receipt.
- [Tool examples](http://127.0.0.1:8787/?view=tools) groups visual examples by use case. Open it from All topics or Tech Brain.
- Open [Java](http://127.0.0.1:8787/?view=java), [Spring Boot](http://127.0.0.1:8787/?view=spring), [Angular](http://127.0.0.1:8787/?view=angular) or [SQL](http://127.0.0.1:8787/?view=sql) for one continuous guide. Jump to a section, search within the guide or choose **Expand all** to read straight through.
- [Careers](http://127.0.0.1:8787/?view=market) compares roles, shows a dated hiring snapshot for India and checks up to five job descriptions locally.

## Video seminars

[Inside a checkout](http://127.0.0.1:8787/?view=seminars) follows one order through 14 narrated chapters in five folders. Begin with the trip from click to receipt. Compare REST, SOAP, JSON and XML in [Web APIs](http://127.0.0.1:8787/?view=seminars&film=rest), then follow the request from Angular to Java. Continue through identity and access, server internals and reliable checkout. Select a term or transcript timestamp to see it in context. Each chapter explains an advantage and a trade-off and includes a worked example, a comparison with an earlier approach, version references, troubleshooting, a self-check and a download. The first lesson has a local practice cart. Change the quantity, inspect POST /orders, and try both commit and rollback without placing a real order. The REST and SOAP examples use simulated requests and sample responses. [Recommended talks](http://127.0.0.1:8787/?view=seminars&tab=references) links to six external presentations.

Videos start in view and pause offscreen. If the browser blocks sound, select the speaker beside **CC** on the timeline. English captions are on by default. Use **CC** to hide them in the app, including in the app’s fullscreen player. Each 30 fps MP4 includes a permanent caption band for downloads and native fullscreen, plus an optional English subtitle track. Inline playback replaces the band with responsive text synchronized to the same cues. **Jump to** moves to the welcome, main lesson, mid-lesson fact, trade-offs, takeaways or verdict. Select the highlighted term in a video or use **Jump to → Replay a term** to hear the example and its name again. Each “Did you know?” question leaves 1.5 seconds to think before the answer appears. **Quick check** pauses playback for a prediction and lets you resume or jump to the explanation. Select **Play next automatically** to watch consecutive chapters.

The MP4s and timing data are included. Playback needs no renderer, voice service or model downloads. The presenter is an original Three.js model. The films use synthesized narration from [Piper’s US English LJSpeech medium model](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models) trained on the [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/).

For maintainers, edit the core scenes in `ai/web/checkout-story.js`, `ai/web/seminar-data.js` and `ai/web/api-chapters.js`. The checkout code and network shots live in `scripts/seminar-shots.mjs`. Related examples for the other chapters live in `scripts/seminar-examples.mjs`. The teaching order and spoken decision examples live in `syllabus.js`. Use `[[term]]` to mark the word the narrator names. Separate the example and the naming phrase with `\n` to time the label separately within a single shot. The renderer and player use the same phrase timestamps. Chapter openings, questions, recaps and verdicts live in `presentations.js`. Its origin map preserves the original zero-based scene numbers used by `chapter-terms.js`. Edit the animation in `scripts/seminar-scenes.mjs` and the poses in `scripts/seminar-robot.mjs`.

To regenerate media locally, use Node 22, Chrome, `playwright-core`, `three@0.188.0`, `@napi-rs/canvas@1.2.1`, `sherpa-onnx-node@1.13.8` and FFmpeg with libx264, AAC and mov_text. Set `FFMPEG` if the executable is outside PATH. Extract `vits-piper-en_US-ljspeech-medium.tar.bz2` under `HUB_MEDIA` (by default the system temporary directory’s `hub-motion` folder). Run `node scripts/seminar-video.mjs checkout rest` from the repository root to synthesize, animate, encode and install those chapters. Omit IDs for a full rebuild. With the local server running, `node scripts/seminar-smoke.mjs` verifies captions, playback, chapter controls and mobile layout.

## Developer fundamentals

[Fundamentals](http://127.0.0.1:8787/?view=fundamentals) follows an Angular request through Spring MVC and SQL, then back to the screen. Select a stage, play the sequence or use the arrow buttons to move one step. Search the questions below it for a focused explanation. Open [Spring Boot startup](http://127.0.0.1:8787/?view=fundamentals&topic=boot-start) or [search a B+ tree](http://127.0.0.1:8787/?view=fundamentals&topic=btree).

The tutor and this page share `knowledge/guide-notes/fundamentals.md`. Each question has a stable link ID, chat aliases, an answer and source links. Restart the local server after editing the notes. With the server running, Chrome and `playwright-core` available, run `node scripts/fundamentals-smoke.mjs` to test the visuals. Rebuild the silent videos with `node scripts/guide-clips.mjs spring-start cpu-time image-layers array-growth index-pages git-snapshots`.

Use the download icon on the request player to [save the workflow GIF](http://127.0.0.1:8787/app/angular-to-sql.gif). Rebuild it with `node scripts/fundamentals-gif.mjs` while the server is running. This export also needs FFmpeg on PATH or the executable path in `FFMPEG`.

## Learn with examples

The guide starts tracing a request when the diagram comes into view. Select a stage to pause and read its caption. The arrow keys move between stages. Open the question or tip under the diagram for a common mistake, decision or shortcut. For example, [Spring Boot](http://127.0.0.1:8787/?view=spring) shows how to keep a retry from creating a second order.

Three tips contain optional silent videos. See the [JavaScript event loop](http://127.0.0.1:8787/?view=javascript), [binary search](http://127.0.0.1:8787/?view=dsa) and [SQL left join](http://127.0.0.1:8787/?view=sql). The diagrams and captions also cover each example without video.

In a mock interview, open **How to approach this** and select a part of the answer outline for a coaching question. The sample answer stays hidden until scoring.

Ask **Docker vs Kubernetes** and choose **Simulate a pod loss** to see how the service gets back to three copies. Ask **Redis** and choose **Request again** to see a cache hit. Ask **SQL joins** to switch between two results for the same customers. These examples run locally with sample data.

A flow uses arrows to show the order of events. Side-by-side items show alternatives or different responsibilities. Find a specific example under **All topics → Tool examples** or expand a concept in a topic guide. Copying a tutor answer preserves the example as text.

The diagram data in `visual-examples.js` uses the headings in the guides and `knowledge/comparisons/checkout-stack.md`. Short glossary and interview answers use `practical-notes.js`. With the local tutor running, Chrome installed and `playwright-core` available, run `node scripts/visual-smoke.mjs` from the repository root.

Guide examples live in `guide-stories.js`. With Chrome and `playwright-core`, run `node scripts/flows-smoke.mjs` against the local tutor to check playback, search, keyboard navigation and phone layouts. To regenerate the three MP4 files after editing the drawings, run `node scripts/guide-clips.mjs` from the repository root.

## Tech brain

[Explore the visual map](http://127.0.0.1:8787/?view=brain) or [follow an order](http://127.0.0.1:8787/?view=brain&path=0) from the Buy button to a database row. Choose a branch, search for an abbreviation or select **All names** to see the whole directory. Each tool opens a short explanation, its main parts and its links to other tools.

- [JMS](http://127.0.0.1:8787/?view=brain&tool=jms) shows how an API, a library and a broker fit together. In **Send a receipt**, switch brokers to see which library the Java code needs.
- [Docker and Kubernetes](http://127.0.0.1:8787/?view=brain&mode=compare&from=docker&to=k8s) shows two ways to get an image onto a worker. Switch between **Via registry** and **Preloaded** to follow each path.
- [Cloud providers](http://127.0.0.1:8787/?view=brain&group=cloud) groups services by job. Compare providers to find services for the same task, then open a service to see how it connects to the rest of the stack.
- **Add my skills** opens Interview prep. Review the matches under **My Tech Brain skills** and choose **Submit**. Select a color on the résumé screen or the map to see matching topics. Green marks saved skills, blue marks related skills, purple suggests next steps, orange shows alternatives, and gray means the map has no close match. These suggestions come from rules and connections and can miss relevant skills.
- Read each arrow as a sentence. Purple marks definitions or parts, blue marks implementation or support, teal marks use or a connection, and amber marks history. Every relationship has a written label. When several names share an arrow, read the label once for each name.
- **Compare** explains shared jobs and switching costs. A dashed panel separates alternatives or partial overlap from actual connections. A path can be explored in either direction. Its arrows keep their original meaning.
- **Show dates** puts the earliest and most recent recorded milestones beside each topic that has them. Open **Milestones** to see the sources in chronological order. Dates can describe launches, specifications and later releases.
- **Timeline** filters dated events by branch and sorts them in either direction. Select a source to check what happened in that year. Dates can describe standards, research, releases and changes in support. Some topics have no dated event.
- **Poster** downloads a self-contained [SVG reference](http://127.0.0.1:8787/app/tech-brain.svg) with one example link per topic. Zoom in to read it. Hover over a row in a desktop browser to see the other links.

The map uses `brain-data.js` for topics and named links, `brain-types.js` for role labels and arrow colors, `brain-links.js` for comparisons and walkthroughs, and `brain-history.js` for dated events with sources. After editing them, run `node scripts/build-tech-brain.mjs` from the repository root. With the local tutor running and Chrome and `playwright-core` available, run `node scripts/brain-smoke.mjs` to check navigation, arrow directions and the download.

Provider services are listed in `cloud-catalog.js`. The profile rules live in `skill-profile.js`. Run `node scripts/skills-smoke.mjs` with the same browser setup to check the profile, provider comparisons and container diagrams.

## Interview prep

Add extra names in **Other skills**, separated by commas. **Submit** saves the recognized names in this browser and shows the five color counts immediately. **Start interview** also saves the list. To clear the list, choose **Remove all skills** and then **Submit**.

Choose **Use résumé** in the new chat box. Import a text-based PDF (first 15 pages), DOCX, TXT or Markdown file up to 8 MB. Alternatively, paste your technical skills. Scanned documents may need the paste option.

The résumé form reads the file in the browser. Check the detected names and select as many interview skills as you like. The tutor receives the selected names, company and round settings. Your answers follow normal chat handling, including browser history and any configured model. Keep personal information out of the chat.

Search for a company such as **TCS** to preview its numbered study list. Matching skills come first. The rest of that company's questions can fill out the round. The list is curated and makes no claim about frequency. Follow the links to check the sources. Published examples are adapted from employer materials. Guide-based practice is written for the hub using the topics employers describe.

- **Mix both** combines reported questions when available with practice from the hub.
- **Candidate reports** uses only paraphrased questions from public accounts. The company link opens the report. These accounts are self-reported. The hub supplies its own answer points.
- **Mock questions** includes published examples, guide-based exercises, original scenarios and interview notes.

Choose 30, 45, 60 or 90 minutes. Each round samples and shuffles eligible questions, budgeting about three minutes per discussion and ten per coding task. The timer applies to the whole round and keeps running when you leave the chat. A small question pool can finish early. You can speak, type, skip or finish early. In a coding question, Enter adds a line and Ctrl+Enter or Cmd+Enter sends the answer. Submitted code is reviewed as text and never executed.

After each score, **View answer** opens the explanation and improvement tip. Worked examples include diagrams or reference code where available. Scores are practice feedback. Keyword matching can miss valid answers.

Manrope includes its [font license](Manrope-LICENSE.txt).

Tool explanations come from [the checkout guide](../../knowledge/comparisons/checkout-stack.md). Restart the API after editing the table. Suggested questions come from the question index and respect the selected topic.

## Spoken interview answers

1. Start a mock interview. Select the microphone (**Speak**) and allow access. You can type a few words first.
2. Answer in English. Select **Stop** to review the transcript and play back the recording. If live dictation pauses, keep speaking. The browser can transcribe the clip locally after you stop.
3. Correct any technical terms and press **Send** for feedback. **Cancel** during recording or **Discard** during review restores the text you had before speaking.

The coach scores the submitted text. Recordings stay in memory for the current chat view and disappear when you switch chats or refresh. Your browser's [speech recognition service](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) may process audio online. Use localhost or HTTPS in a supported browser. If the microphone button is unavailable, you can still use keyboard dictation or type.

If live dictation fails, the local fallback uses [Transformers.js](https://huggingface.co/docs/transformers.js/en/custom_usage) with [Whisper Tiny English](https://huggingface.co/Xenova/whisper-tiny.en). The browser loads about 65 MB from the tutor on first use. It processes the clip in a worker on your device. Give it time to finish before editing or sending. You can retry a failed transcription without recording again. A recording stops after three minutes or when live text reaches the message limit of 2,000 characters.

## Checkout workshop

Choose **Topics → Practice exercises** or type `workshop` in chat. All six activities run in the browser.

| Type in chat | Practice |
|---|---|
| `under the hood` | Trace the request and the receipt |
| `what if we remove it` | Toggle the database key, event and worker |
| `technology timeline` | Follow Java, Spring and Angular changes |
| `dependency explorer` | Compare library paths and change runtime versions |
| `production debugging` | Resolve three incidents |
| `teach back` | Compare your answer with local keyword hints and a worked explanation |

The dashboard saves progress locally. Your written explanation stays in memory only while the page is open.

## Run it

```bash
cd ai/runtime
npm install
npm run build
npm run setup-voice  # downloads and verifies the English model and browser runtime once
npm run api          # then open http://127.0.0.1:8787
```

Set `ANTHROPIC_API_KEY` to have Claude write the answers from your notes. Without a key the chat
answers straight from the notes (no model, no cost). See `ai/runtime/src/answer-model.ts` for
`TUTOR_ANSWER_MODE`, `TUTOR_CLAUDE_MODEL` and `TUTOR_CLAUDE_EFFORT`.

## Put it online for free (Render)

The repository includes a [`render.yaml`](../../render.yaml) Blueprint for Render's free plan.

1. Sign in at [render.com](https://render.com) with GitHub.
2. **New → Blueprint**, choose `sathsure/Tech-Mastery-Hub` and the branch to deploy, then **Apply**.
3. When the build finishes, open the `https://tech-mastery-hub-tutor.onrender.com` link Render shows
   (the exact name may differ if it's taken).

Free-plan behaviour: the service sleeps after 15 minutes without visitors, and the next visit takes
about a minute to wake it. It runs in notes-only mode, so it costs nothing. To use Claude, set
`TUTOR_ANSWER_MODE=claude` and add `ANTHROPIC_API_KEY` as a secret in the Render dashboard; every
answer is then billed to that key, and anyone with the link can use it (20 chats per minute each).

Public deployments set `TUTOR_PUBLIC=1` (turns off the older `/tutor` endpoint) and
`TUTOR_CLIENT_IP_HEADER=true-client-ip,cf-connecting-ip` with `TUTOR_TRUST_PROXY=1` (rate limits per visitor;
the visitor address comes from headers the proxy sets itself, never from a value the visitor can forge). See `render.yaml`.

## What's in it

- Streaming answers with a local source viewer and links to the repository.
- Topic overviews show a topic's sections first; open one to see its questions (progressive disclosure)
- Roadmap checklists are selectable: tick topics, then **Build my learning plan** for a prerequisite-ordered sequence
- **Interview prep** for a role: tick its stacks, then get the key questions to practise for each
- **Interviewer question sets**: "Prepare a question set to interview a Java developer with 10+ years" first shows a setup
  checklist (experience, role, stack, duration, categories, difficulty, company, focus) with what the request already said
  ticked; then a timed, prioritised set with expected answers, what to look for and follow-ups
- **Mock interview** starts a 45-minute practice round from a topic command such as `/quiz java`. Use Interview prep to customize the duration, company, skills and question source. The coach scores each answer from 1 to 4 and summarizes the round.
- **Live scoring sheet** on every question set: score each answer 1–4, add notes, see a running scorecard and
  recommendation, then copy or print it (scores are saved with the chat)
- When the notes don't cover a question, the tutor says so and links to YouTube, Udemy and official docs
- **Back** (button, `Alt+←` or the browser's back) returns to the previous screen and scroll position
- "Beyond your notes" callout for anything the notes don't support, plus a grounding badge per answer
- Code highlighting with copy, tables, Mermaid diagrams,
  and your own diagrams from `knowledge/visual-notes`
- Source viewer for the full note, with follow-ups
- `Ctrl K` search across all questions, roles and terms; `/` commands (`/interview`, `/quiz`, `/code`,
  `/diagram`, `/compare`, `/debug`, `/roadmap`, `/role`); topic filter
- Chats are saved in this browser (localStorage); download any chat as Markdown
- Links like `/?q=closures` ask a question directly
- **The Atlas is served too**, at `/atlas/` (open http://127.0.0.1:8787/atlas). Role cards in the chat offer
  **Take the readiness test** for the 15 roles that have one, and the test's "Study next" cards open the study path or
  start a mock interview in the tutor. The Atlas page gets its own security policy so its live job feeds still load

## Check the experience

With the local tutor running in repository mode, run `node scripts/coach-smoke.mjs` from the project root. This optional browser check needs Chrome and a locally resolvable `playwright-core`. It uses a fresh browser profile and exercises guide navigation, search, comparisons, animations, sources, interviews, the job comparison, the Atlas, the workshop and all 24 SQL lessons.

Run `node scripts/voice-smoke.mjs` to check spoken interview answers with a simulated Chrome microphone and scripted transcripts. The test uses the browser's recorder without accessing a physical microphone or speech service. To verify actual local transcription, run `node scripts/transcription-smoke.mjs clip.wav expected-word` with a speech recording containing the expected word in its first ten seconds.

## Files

| File | Purpose |
|---|---|
| `index.html` | Layout and icon set |
| `voice.js`, `transcribe.js`, `transcribe-worker.js` | Mock answer dictation, recording, playback and microphone cleanup |
| `styles.css` | Theme and responsive layout |
| `app.js` | App logic: chat, sidebar, back navigation, learning plans, search, commands |
| `coach.js`, `coach.css`, `tutor.css` | Chat, navigation, topic catalog and guide links |
| `resume.js` | Browser-only document reading and skill confirmation |
| `interview-round.js`, `interview.css` | Company search, question preview, duration and coding controls |
| [Interview bank](../runtime/src/interview-bank.ts), [skill matching](../runtime/src/interview-skills.ts) | Report links, question selection and coaching points |
| `course.js`, `courses.js`, `connections.js`, `guides.css`, `decisions.js` | Single-page guides, diagrams, examples, self-checks and workplace decisions |
| `market.js` | Dated hiring snapshot and browser-only job description comparison |
| `workshop.js`, `workshop-lessons.js`, `workshop.css` | Interactive exercises and progress |
| `render.js` | Markdown rendering and enhancements |
| `api.js` | Calls to `/chat`, `/search`, `/catalog`, `/entry` |
| `store.js` | Saved chats |
| `scoring.js` | Interview scoring sheet for question sets |

Libraries (`marked`, `DOMPurify`, `highlight.js`, `mermaid`) are served from `ai/runtime/node_modules`
under `/vendor/`, so the app works offline and loads no third-party scripts.
