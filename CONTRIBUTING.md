# Contributing to Tech Mastery Hub

Start with the [local setup](README.md#run-locally). Keep the API running for browser tests and use a second terminal at the repository root.

## Find the source before editing

Search for the topic ID and heading first. Keep a single explanation for each concept and link to it from related material. The reader assembles pages from several sources.

| Change | Where to work |
| --- | --- |
| Reference concept or study route | [Concepts](knowledge/concepts/) and [roadmaps](roadmap/) |
| Explanations shared by the reader and tutor | [Cheat sheets](knowledge/cheat-sheets/) and [guide notes](knowledge/guide-notes/). Check [guide-library.ts](ai/runtime/src/guide-library.ts) to see which file supplies the topic. |
| Fundamentals, tools and checkout | [Fundamentals](knowledge/guide-notes/fundamentals.md), [checkout stack](knowledge/comparisons/checkout-stack.md) and [chapter mappings](ai/web/notebook-sources.js) |
| Sequence, topic links and difficulty | [Reader](ai/web/notebooks.js), [catalog](ai/web/coach.js) and [workplace cases](ai/web/notebook-cases.js) |
| Examples and interactive questions | [Stories](ai/web/guide-stories.js), [insights](ai/web/notebook-insights.js), [labs](ai/web/notebook-labs.js) and [page enhancements](ai/web/notebook-page.js) |
| Cheat sheets and connections | [Revision components](ai/web/revision.js) and [revision styles](ai/web/revision.css) |
| Paper, controls and animation | [Notebook styles](ai/web/notebooks.css), [reader styles](ai/web/reader.css) and [page curl](ai/web/page-curl.js) |
| Mock interviews | [Question bank](ai/runtime/src/interview-bank.ts), [employer sources](ai/runtime/src/employer-questions.ts) and [round selection](ai/runtime/src/interview-skills.ts) |

## Write a connected lesson

1. Start with a practical problem and explain the concept in plain language. Carry the same names, inputs and business rules through related examples.
2. Use a `##` heading for each guide concept. Show a short implementation where useful, explain the result and include a concrete example. Use `> **Example**` for examples the reader should recognize.
3. When adding or reordering headings, update the corresponding difficulty digits in `notebook-cases.js`. Each digit maps to one source heading in order. Check heading-based aliases and visual examples after renaming a concept.
4. Invite a prediction before revealing a surprising result. Explain the mechanism, a realistic failure and how to verify the fix. Label simulations and check their output against actual code where possible.
5. Connect the lesson to related chapters. Use the same notebook for the explanation, practical walkthrough, interview material and visual summary. Keep the cheat sheet concise enough to scan.
6. Cite original sources for version changes, technical claims and interview reports. Distinguish employer-published material, candidate accounts and original practice. Paraphrase third-party material and respect licenses.

For a worked example, compare the [Java model](ai/web/food-model.js) with the [order simulator](ai/web/order-lab.js). The default meal contains one regular pizza with one topping and two drinks. A 25% discount applies only to drinks. The total is 1,350 cents. A UPI request starts payment and still needs confirmation.

## Preserve the reader experience

- Keep page width and height stable at each viewport size. Let long lessons, expanded answers and visual summaries scroll inside the paper. Check that a new page starts at the top and the outgoing curl preserves the visible portion.
- Keep both arrows centered. Test Previous, Next, keyboard arrows, swipe, page-number entry, bookmarks and reduced motion. Check that sliders and text fields retain their keyboard controls.
- Use meaningful labels, visible focus and readable contrast in both themes. Verify that code, tables and diagrams remain usable on narrow screens.
- Keep existing links working when moving content. Prefer named sections such as [Java revision](http://127.0.0.1:8787/?view=library&book=java&section=sheet) for shared links. Test the shortcut back to the original page.

## Validate changes

Run the checks relevant to your change from the repository root. Rebuild after TypeScript edits and restart the API after changing runtime code or notes loaded at startup.

```sh
npm --prefix ai/runtime run check
npm --prefix ai/runtime run build
npm --prefix ai/runtime run chat-check
```

For reader or UI changes, use Chrome and make `playwright-core` resolvable from the repository's `scripts/` directory. With the local API running, execute both browser checks.

```sh
node scripts/reader-smoke.mjs
node scripts/hub-notebooks-smoke.mjs
```

The reader check visits all subjects and checks geometry, interactions, navigation and reduced motion. The hub check covers the catalog, interview review, résumé import and Atlas. For a quick manual comparison, open [Web foundations page 5](http://127.0.0.1:8787/?view=library&book=web-basics&page=5), turn to page 6 and expand the example. The paper and arrows should stay in place.

For Atlas calculations, run `npm --prefix ai/runtime run atlas-check`. Use synthetic résumés and sample data for tests. Keep credentials, recordings and personal documents out of commits.

## Submit a change

Describe the learner's problem, the files changed and the checks you ran. Include desktop and mobile screenshots for visual changes and call out any untested behavior. Review AI-assisted suggestions for accuracy, attribution and consistency before merging them into the shared knowledge base.
