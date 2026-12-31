// Build ai/runtime first. Start the tutor on port 8787 and make playwright-core available.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { guides, conceptPrompt, guideAnswer } from "../ai/runtime/dist/guide-library.js";
import { runChat } from "../ai/runtime/dist/chat-service.js";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL || "http://127.0.0.1:8787/";
let total=0;
for (const [id,guide] of guides) {
  const names = new Set();
  for (const note of guide.concepts) {
    assert.ok(!names.has(note.question),id+" duplicate "+note.question);
    names.add(note.question);
    assert.match(note.answer,/^> \*\*Example\*\* .+/m,note.question);
    const message=conceptPrompt(note);
    assert.equal(guideAnswer(message)?.id,note.id,message);
    let source,answer="";
    for await (const event of runChat({message},{model:null})) {
      if (event.type==="meta") source=event.evidence[0]?.id;
      if (event.type==="delta") answer+=event.text;
    }
    assert.equal(source,note.id,message);
    assert.ok(answer.includes(note.answer),message);
    total++;
  }
  assert.ok(names.size>=4,id);
}
console.log("Verified",total,"concept answers and sources in chat.");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1366,height:800}});
  page.setDefaultTimeout(10000);
  await page.emulateMedia({reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto(base+"?view=java");
  await page.waitForSelector(".guide-jumps");
  // The last two sections may share the same scroll position.
  for(const key of ["core","dependencies","compare","tricky","changes","code","changes"]){
    await page.click('[data-jump="'+key+'"]');
    await page.waitForSelector('[data-jump="'+key+'"][aria-current="location"]');
  }
  await page.click('[data-jump="top"]');
  await page.waitForSelector('[data-jump="core"][aria-current="location"]');
  const records=page.locator("[data-section=changes] details").filter({hasText:"Java records"}).first();
  await records.locator("summary").click();
  await records.locator(".change-pair").waitFor();
  assert.equal(await records.locator(".copy-code").count(),2);
  assert.match(await records.innerText(),/private final long id/);
  assert.match(await records.innerText(),/record Receipt/);
  assert.equal(await page.locator(".guide-insight").count(),0);
  await page.goto(base+"?view=spring");
  const topics=await page.evaluate(async()=> (await (await fetch("/catalog")).json()).data.topics);
  assert.deepEqual(new Set([...topics.filter(t=>t.guide).map(t=>t.id),"map"]),new Set(guides.keys()));
  const core="[data-section=core]";
  const rest=page.locator(core+" summary").filter({hasText:"REST controller"});
  await page.waitForSelector(core+" .show-notes");
  assert.equal(await page.locator(core+" [data-note]:visible").count(),4);
  await page.click(core+" .show-notes");
  await rest.click();
  await page.waitForSelector(core+" [open] .copy-code");
  const text=await page.innerText(core+" [open]");
  assert.match(text,/GET \/api\/users\/7/);
  assert.match(text,/Mira/);
  assert.match(text,/@RequestBody/);
  await page.context().grantPermissions(["clipboard-read","clipboard-write"],{origin:base});
  await page.click(core+" [open] .copy-code");
  assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/@RestController/);
  await page.fill(".guide-meta input","last seat");
  assert.equal(await page.locator(core+" [data-note]:visible").count(),1);
  assert.match(await page.innerText(core+" [data-note]:visible summary"),/Transactions/);
  await page.fill(".guide-meta input","");
  await page.reload();
  await page.waitForSelector(core+" [open] .code-block");
  assert.equal(await page.locator("[data-section=interview]").count(),0);
  await page.goto(base+"?view=library&book=spring&edition=2");
  await page.waitForSelector(".nb-index");
  const cited=await page.evaluate(async()=>{
    const payload=await (await fetch("/guide?topic=spring")).json();
    return payload.data.practice.find(p=>p.report);
  });
  await page.locator(".nb-index button").filter({hasText:cited.name}).first().click();
  assert.equal(await page.locator(".nb-paper .guide-source").getAttribute("href"),cited.report.url);
  await page.setViewportSize({width:360,height:820});
  let rendered=0;
  for (const [id,guide] of guides) {
    if(id==="map") { rendered+=guide.concepts.length; continue; }
    const slug=id==="database/sql" ? "sql" : id;
    await page.goto(base+"?view="+slug);
    await page.waitForSelector(core+" [data-note]");
    const checks=await page.evaluate(async()=>{
      const nodes=Array.from(document.querySelectorAll("[data-section=core] [data-note]"));
      const collapsed=nodes.every(node=>!node.open);
      const changes=[...document.querySelectorAll("[data-section=changes] [data-note]")];
      const first=document.querySelector("[data-section=tricky] [data-note]");
      const comparison=document.querySelector("[data-section=compare] [data-note]");
      const opened=[...nodes,...changes,first,comparison].filter(Boolean);
      opened.forEach(node=>{node.open=true;});
      for(let i=0;i<100 && opened.some(n=>!n.querySelector(".md > *"));i++) await new Promise(resolve=>setTimeout(resolve,25));
      return {
        collapsed,
        missingPairs:changes.filter(n=>n.querySelectorAll(".change-pair .code-block").length!==2).map(n=>n.querySelector("summary").textContent),
        mistakeSteps:first?.querySelectorAll(".mistake-step").length,
        headings:[...document.querySelectorAll(".guide-section [data-note] > summary")].map(node=>node.textContent.toLowerCase().trim().replace(/[?!.]+$/,"")),
        labels:nodes.map(node=>node.querySelector("summary").textContent.trim()),
        missing:nodes.filter(node=>!node.querySelector(".md blockquote strong")).map(node=>node.querySelector("summary").textContent),
        overflow:["#thread",".guide-jumps",".topic-guide"].filter(selector=>document.querySelector(selector)).filter(selector=>{
          const el=document.querySelector(selector);
          return el.scrollWidth>el.clientWidth+1;
        }),
        diagram:document.querySelectorAll(".request-flow li").length,
        questions:document.querySelectorAll("[data-section=interview] [data-note]").length
      };
    });
    assert.deepEqual(checks.missingPairs,[],id+" before and after");
    if(checks.mistakeSteps!=null)assert.ok(checks.mistakeSteps>=3,id+" needs a worked mistake");
    assert.ok(checks.collapsed && checks.diagram>=3,id);
    assert.equal(new Set(checks.headings).size,checks.headings.length,id+" has duplicate headings");
    assert.deepEqual(checks.labels,guide.concepts.map(note=>note.question),id);
    assert.deepEqual(checks.missing,[],id);
    assert.deepEqual(checks.overflow,[],id);
    assert.equal(checks.questions,0,id);
    rendered+=checks.labels.length;
  }
  assert.equal(rendered,total);
  assert.deepEqual(errors,[]);
  console.log("Verified",guides.size,"guides in Chrome, including examples, copy, search, history and layout.");
} finally { await browser.close(); }
