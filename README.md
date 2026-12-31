# Tech Mastery Hub

Ask the tutor a question, follow a request through a real application, or rehearse a technical interview. The hub brings together 40 subjects in six categories, from frontend development to working in tech.

## Run locally

Use Node.js 26.x and npm, as specified in the [runtime package](ai/runtime/package.json). From the repository root, run the following commands.

```sh
npm ci --prefix ai/runtime
npm --prefix ai/runtime run build
npm --prefix ai/runtime run api
```

Open [Tech Mastery Hub](http://127.0.0.1:8787/). Keep the server running while using the local links below. The tutor can answer from repository notes without an API key. See the [web app guide](ai/web/README.md#run-it) for optional model and voice setup.

## Where to start

| Goal | Open | Try this |
| --- | --- | --- |
| Learn a topic | [Tech Brain · Notebooks](http://127.0.0.1:8787/?view=library) | Search for a subject, open **Contents** and filter by difficulty. |
| Understand a connection | [Tech Brain · Map](http://127.0.0.1:8787/?view=brain) | Search for JMS, follow a labeled arrow and check **Timeline** for milestones. |
| Watch a walkthrough | [Course chapters](http://127.0.0.1:8787/?view=seminars) | Follow checkout from the first click to a receipt. |
| Prepare for interviews | [Interview Preparations](http://127.0.0.1:8787/?view=interview) | Confirm skills from a résumé or choose skills manually, then start a timed round. |
| Explore jobs and pay | [Career Atlas](http://127.0.0.1:8787/#atlas/overview) | Review your profile, explore roles and find matching job searches. |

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

## Browse the repository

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
