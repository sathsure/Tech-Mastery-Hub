# Contributing to Tech Mastery Hub

Start with the [local setup](README.md#run-locally). Browser checks start a temporary server.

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

## Add a relationship and test it

Start with an isolated extension to [buildCatalog](ai/web/lab/catalog.js). The following example belongs in [playground.test.mjs](scripts/playground.test.mjs). It uses the same tuple contract as the shipped additions.

```js
test("a decoder reads JSON", () => {
  const demo = ["decoder", "Decoder", "Adapter", "Decode input", "Reader and mapper", "json", "reads"];
  const data = buildCatalog([demo]);
  assert.equal(data.get("decoder").connections[0].to, "json");
  assert.throws(() => buildCatalog([demo, demo]), /Duplicate/);
});
```

For a real addition, check aliases and provide a primary technical source and a counterexample in the change description. Add the tuple once to the registry, adjust the test to read the permanent record, and check that both endpoints appear in Relationships. A record alone provides exploration. A simulation also needs inputs, transitions and observable results. See the [architecture guide](docs/architecture/ARCHITECTURE.md) for the distinction.

## Validate changes

Follow [verification](README.md#verify-the-installation) from a clean checkout. Test keyboard focus, reduced motion, dark and light themes, small screens, overflow, and the three desktop sizes. Use synthetic data. Check reading positions, history and skills before and after refresh. Never recapture [protected content](scripts/protected-v1.json) just to silence a failure. Investigate changes by stable ID and review any intentional fixture revision separately.

Update the [delivery ledger](docs/project/IMPLEMENTATION_PROGRESS.md) and linked records with commands, actual results and pending evidence. Follow the local module's formatting. Use focused branches and pull requests for review. No branch naming rule is enforced here. The verification workflow covers automated checks. Review design and technical claims separately. Report vulnerabilities privately to the maintainers through an available private channel. Omit secrets, sensitive samples and exploit details from public issues.

## Submit a change

Describe the learner's problem, the files changed and the checks you ran. Include desktop and mobile screenshots for visual changes and call out any untested behavior. Review AI-assisted suggestions for accuracy, attribution and consistency before merging them into the shared knowledge base.
