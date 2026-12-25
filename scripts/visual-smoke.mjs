// Build ai/runtime first, start the tutor and make Chrome and playwright-core available.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { guides } from "../ai/runtime/dist/guide-library.js";
import { lessons, subject } from "../ai/runtime/dist/lesson-search.js";
import { buildOverview } from "../ai/runtime/dist/chat-guidance.js";
import { examples } from "../ai/web/visual-examples.js";
import { practicalNotes } from "../ai/web/practical-notes.js";
import { loadQuestionIndex } from "../ai/runtime/dist/question-index.js";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const base="http://127.0.0.1:8787/";
const questions=new Map((await loadQuestionIndex()).entries.map(entry=>[entry.question,entry]));
for(const [question,note] of practicalNotes) {
  assert.ok(questions.has(question),question);
  assert.ok(note.example || examples.has(note.diagram),question);
}
const directory=[...new Set(lessons.values())].filter(note=>note.path.endsWith("/checkout-stack.md"));
const headings=new Set([...guides.values()].flatMap(guide=>guide.concepts.map(note=>note.question)));
for (const {question} of directory) {
  assert.ok(examples.has(question),question);
  headings.add(question);
}
for (const [name,example] of examples) {
  assert.ok(headings.has(name),name+" has no matching lesson");
  assert.ok(example.title && example.takeaway && example.steps.length>=2,name);
  assert.ok(example.steps.every(step=>step.length===3 && step.every(Boolean)),name);
}
for (const [input,key] of [
  ["how does an API work?","api"],["Docker with a flow chart","docker"],
  ["What is the difference between Docker and Kubernetes?","docker vs kubernetes"],
  ["How do Docker and Kubernetes work together?","docker, kubernetes, openshift"],
  ["How does Kubernetes work?","kubernetes"],["diagram of JPA","jpa"]
]) assert.equal(subject(input),key,input);
const overviews=[];
for(const [id,guide] of guides) {
  if(id==="map") continue;
  overviews.push([(await buildOverview(id)).markdown,guide.concepts[0].question]);
}
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(10000);
  await page.emulateMedia({reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto(base);
  await page.waitForSelector(".welcome");
  await page.click("[data-fresh]");
  const ask=async message=>{
    const count=await page.locator(".msg-foot:not([hidden])").count();
    await page.fill("#input",message);
    const reply=page.waitForResponse(response=>new URL(response.url()).pathname==="/chat");
    await page.press("#input","Enter");
    const response=await reply;
    assert.ok(response.ok(),message+" returned "+response.status()+" "+response.statusText());
    await page.waitForFunction(n=>document.querySelectorAll(".msg-foot:not([hidden])").length>n,count);
    return page.locator(".msg.assistant").last();
  };
  const docker=await ask("Docker vs Kubernetes");
  const demo=docker.locator(".lesson-visual");
  assert.equal(await demo.count(),1);
  assert.equal(await demo.locator(".lv-pod").count(),3);
  assert.equal(await docker.locator(".cite").count(),1);
  await demo.locator("button").press("Enter");
  assert.match(await demo.innerText(),/2 of 3 ready/);
  await demo.locator("button").press("Space");
  assert.match(await demo.innerText(),/Pod D/);
  await demo.locator("button").click();
  assert.equal(await demo.getAttribute("data-frame"),"0");
  await page.context().grantPermissions(["clipboard-read","clipboard-write"],{origin:base});
  await docker.locator("[data-copy-answer]").click();
  assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Image registry/);
  await page.reload();
  await page.waitForSelector(".lesson-visual .lv-pod");
  assert.equal(await page.locator(".lesson-visual").count(),1);
  await page.click("[data-action=theme]");
  const cache=await ask("Redis");
  await cache.locator(".lv-demo").click();
  assert.match(await cache.innerText(),/Redis hit/);
  const sql=await ask("SQL joins");
  const rows=sql.locator(".lv-table:last-child tbody tr");
  assert.equal(await rows.count(),2);
  await sql.locator(".lv-demo").click();
  assert.equal(await rows.count(),1);
  await sql.locator(".lv-demo").click();
  assert.equal(await rows.count(),2);
  const pair=await ask("JPA vs JDBC");
  assert.equal(await pair.locator(".lesson-visual").count(),2);
  await page.setViewportSize({width:390,height:844});
  const jwt=await ask("JWT");
  assert.equal(await jwt.locator(".lv-parts .lv-step").count(),2);
  const java=await ask("Java with an example");
  assert.match(await java.locator(".lesson-visual").innerText(),/Report.java/);
  assert.equal(await java.locator(".topic-choice[open]").count(),0);
  const swift=await ask("Swift");
  assert.match(await swift.locator(".lv-practical").innerText(),/boarding pass/);
  const glossary=await ask("What is Kubernetes / OpenShift used for?");
  assert.equal(await glossary.locator(".lv-pod").count(),3);
  const token=await ask("What is a token?");
  assert.match(await token.locator(".lv-practical").innerText(),/tokenizer/);
  if (await page.isVisible("#jump")) {
    assert.ok(await page.evaluate(()=>document.querySelector("#jump").getBoundingClientRect().bottom<=document.querySelector("#thread").getBoundingClientRect().top));
  }
  const failures=await page.evaluate(async entries=>{
    const { illustrateAnswer, answerWithExamples }=await import("/app/answer-visuals.js");
    const { renderMarkdown }=await import("/app/render.js");
    const failed=[];
    for (const [content,name] of entries) {
      const box=document.createElement("div");
      const message={content,done:{view:"overview"}};
      renderMarkdown(box,content,{final:true});
      illustrateAnswer(box,message);
      if (box.querySelector(".lesson-visual")?.dataset.exampleFor!==name || !answerWithExamples(message).includes("**Example")) failed.push(name);
    }
    return failed;
  },overviews);
  assert.deepEqual(failures,[]);
  const samples=[...practicalNotes.keys()].map(name=>{
    const {question,answer,kind}=questions.get(name);
    return {question,answer,kind};
  });
  const missing=await page.evaluate(async samples=>{
    const {illustrateAnswer,answerWithExamples}=await import("/app/answer-visuals.js");
    return samples.filter(note=>{
      const body=document.createElement("div");
      const message={content:note.answer,meta:{evidence:[note]},done:{view:"answer",answerMode:"repository"}};
      illustrateAnswer(body,message);
      if(!body.querySelector(".lv-practical,.lesson-visual") || !answerWithExamples(message).includes("**Example")) return true;
      body.replaceChildren();
      message.done.view="mock";
      illustrateAnswer(body,message);
      return body.childElementCount || answerWithExamples(message)!==note.answer;
    }).map(note=>note.question);
  },samples);
  assert.deepEqual(missing,[]);

  await page.goto(base+"?view=map");
  const tools="[data-section=tools] ";
  await page.waitForSelector(tools+"[data-note]");
  await page.fill(".guide-meta input","deploying a checkout service");
  assert.equal(await page.locator(tools+"[data-note]:visible").count(),1);
  await page.fill(".guide-meta input","");
  await page.locator(tools+"[data-note]").evaluateAll(nodes=>nodes.forEach(node=>node.open=true));
  await page.waitForFunction(n=>document.querySelectorAll("[data-section=tools] .lesson-visual").length===n,directory.length);
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:900});
    const bad=await page.evaluate(()=>{
      const figures=[...document.querySelectorAll("[data-section=tools] .lesson-visual")];
      return figures.filter(figure=>{
        const overflow=[figure,...figure.querySelectorAll(".lv-stage,.lv-step,.lv-caption,.lv-cluster,.lv-join")].some(el=>el.scrollWidth>el.clientWidth+1);
        const broken=[...figure.querySelectorAll("use")].some(use=>!document.getElementById(use.getAttribute("href").slice(1)));
        return overflow || broken || !figure.querySelector("figcaption")?.innerText || !figure.querySelector(".lv-caption")?.innerText;
      }).map(figure=>figure.dataset.exampleFor);
    });
    assert.deepEqual(bad,[],"Check diagram width and icons at "+width+"px: "+bad.join(", "));
  }
  assert.deepEqual(errors,[]);
  console.log("Verified",directory.length,"tool examples,",overviews.length,"topic overviews,",samples.length,"short answers and all three interactive demos. Checked four widths, search, history and copy.");
} finally { await browser.close(); }
