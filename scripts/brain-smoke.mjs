import { services } from "../ai/web/cloud-catalog.js";
// With the tutor running, use Chrome and playwright-core to test the map.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { tools, groups, links } from "../ai/web/brain-data.js";
import { changes, choices, distinctions, exampleBetween, journeys, route, relation } from "../ai/web/brain-links.js";
import { roleOf } from "../ai/web/brain-types.js";
import { historyItems } from "../ai/web/brain-history.js";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.TUTOR_URL || "http://127.0.0.1:8787/";
assert.deepEqual(exampleBetween("jdbc","jpa").ids,["jpa","hibernate","jdbc"]);
assert.deepEqual(exampleBetween("docker","k8s").ids,["docker","oci","registry","k8s"]);
for (const t of tools.values()) {
  assert.ok(t.job && t.inside && t.name && groups.has(t.group),t.id);
  assert.ok(roleOf(t.id)?.role && roleOf(t.id)?.symbol,t.id);
  const path = route("java",t.id);
  assert.equal(path.at(-1), t.id, "Disconnected topic "+t.id);
  path.slice(1).forEach((id,i)=>assert.ok(relation(path[i],id)));
}
for(const link of links) assert.ok(link.verb && link.from!==link.to);
for(const choice of choices) assert.ok(choice.ids.every(id=>tools.get(id).peers.includes(choice)));
for(const id of Object.keys(distinctions)) assert.ok(tools.has(id),id);
for(const [from,to,,url] of changes) assert.ok(tools.has(from)&&tools.has(to)&&url.startsWith("https://"));
for(const [label,ids,notes] of journeys) {
  assert.ok(ids.every(id=>tools.has(id)),label);
  assert.equal(ids.length,notes.length+1,label);
}
for (const [index,event] of historyItems.entries()) {
  assert.ok(tools.has(event.id)&&event.source.startsWith("https://")&&event.label);
  if(index) assert.ok(historyItems[index-1].year<=event.year);
}
console.log(`Connected ${tools.size} topics, ${links.length} links, ${choices.length} comparisons and ${historyItems.length} dated events.`);

const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  page.setDefaultTimeout(7500);
  page.on("pageerror",error=>errors.push(error.message));
  const click=selector=>page.locator(selector).click();
  const find=selector=>page.waitForSelector(selector);
  const noOverflow=async()=>{
    const overflow=await page.evaluate(()=>["body","#thread",".tech-brain",".tb-stage"].filter(s=>{
      const el=document.querySelector(s);
      return el && el.scrollWidth>el.clientWidth+1;
    }));
    assert.deepEqual(overflow,[],page.url());
  };
  await page.goto(base);
  await click("#hub-nav .hub-group:nth-child(2) summary");
  await click("#hub-nav [data-page=brain]");
  await find(".brain-dot");
  assert.equal(await page.locator(".brain-hub").count(),groups.size);
  assert.equal(await page.locator(".brain-dot").count(),tools.size-services.size);
  const pulses=page.locator(".brain-signal");
  assert.equal(await pulses.count(),groups.size);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.reload();
  await find('.tb-motion[aria-label="Play animation"]');
  assert.equal(await page.locator(".tb-brain.is-live").count(),0);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.reload();
  await find(".tb-brain.is-live");
  const offset=()=>pulses.first().locator("path").first().evaluate(el=>getComputedStyle(el).strokeDashoffset);
  const start=await offset();
  await page.waitForFunction(value=>getComputedStyle(document.querySelector(".brain-signal path")).strokeDashoffset!==value,start);
  await click(".tb-motion");
  await page.reload();
  await find('.tb-motion[aria-label="Play animation"]');
  assert.equal(await page.locator(".tb-brain.is-live").count(),0);
  await click(".tb-motion");
  await find(".tb-brain.is-live");
  const guideIds=await page.evaluate(async()=> (await (await fetch("/catalog")).json()).data.topics.map(t=>t.id==="database/sql"?"sql":t.id));
  for(const g of groups.values())assert.ok(guideIds.includes(g.guide),g.id);
  await noOverflow();
  await page.locator(".brain-hub[data-group=data]").press("Enter");
  await click(".tb-focus [data-tool=jpa]");
  assert.match(await page.innerText(".tb-info"),/Hibernate implements it/);
  await click(".tb-overline [data-pair]");
  assert.match(await page.innerText(".tb-verdict"),/Direct connection/);
  await page.goBack();
  await find(".tb-overline [data-pair]");
  assert.match(page.url(),/tool=jpa/);
  await page.reload();
  await find(".tb-focus [data-tool=hibernate]");
  const search=page.locator(".tb-find input");
  await search.fill("BOM");
  assert.equal(await page.locator("#tb-matches [data-tool=bom],#tb-matches [data-tool=mbom]").count(),2);
  for(const [q,id] of [["Quarkusrbs-mm","quarkus"],["Camunda 7.x","cam7"],["uDeploy","udeploy"],["HLD","hld"],["Hibernate","hibernate"]]){
    await search.fill(q);
    await search.press("ArrowDown");
    await search.press("Enter");
    assert.equal(new URL(page.url()).searchParams.get("tool"),id,q);
  }
  await click("[data-mode=all]");
  assert.equal(await page.locator(".tb-index .tb-chip").count(),tools.size);
  await page.selectOption("[data-select=filter]","cloud");
  assert.equal(await page.locator(".tb-index .tb-chip").count(),groups.get("cloud").items.length);
  await click(".tb-tools [data-mode=map]");
  for(const [i,[label,ids]] of journeys.entries()) {
    const step = ".tb-stories [data-path='"+i+"']";
    if (!await page.locator(step).isVisible()) await click(".tb-examples summary:has-text('Follow a request')");
    await click(step);
    assert.equal(await page.locator(".tb-steps li").count(),ids.length,label);
  }
  await click("[data-mode=compare]");
  await page.selectOption("[data-select=from]","angular");
  await page.selectOption("[data-select=to]","vue");
  assert.match(await page.innerText(".tb-verdict"),/Similar job/);
  await click(".tb-compare .tb-changes summary");
  await find(".tb-trace .tb-statement");
  await page.selectOption("[data-select=to]","mariadb");
  assert.match(await page.innerText(".tb-verdict"),/Place an order/);
  await find(".tb-steps [data-tool=hibernate]");
  await page.selectOption("[data-select=to]","java");
  assert.match(await page.innerText(".tb-verdict"),/through other tools/);
  await click("[data-mode=history]");
  assert.equal(await page.locator(".tb-events > div").count(),historyItems.length);
  await click("[data-sort=new]");
  assert.equal(await page.locator(".tb-events b").first().innerText(),String(historyItems.at(-1).year));
  await page.selectOption("[data-select=filter]","server");
  await click(".tb-changes summary");
  assert.match(await page.innerText(".tb-changes"),/javax/);
  const download = page.waitForEvent("download");
  await click(".tb-download");
  assert.equal((await download).suggestedFilename(),"tech-brain.svg");
  const svg=await readFile(await (await download).path(),"utf8");
  assert.equal(svg,await readFile(new URL("../ai/web/tech-brain.svg",import.meta.url),"utf8"));
  const entries=await page.evaluate(xml=>{
    const doc = new DOMParser().parseFromString(xml,"image/svg+xml");
    if (doc.querySelector("parsererror")) throw Error("Invalid poster XML");
    return Array.from(doc.querySelectorAll("[data-entry]"),el=>el.dataset.entry);
  },svg);
  assert.deepEqual(entries.sort((a,b)=>a.localeCompare(b)),[...tools.keys()].sort((a,b)=>a.localeCompare(b)));
  console.log("Passed map navigation, deep links, Back, keyboard search, examples, comparisons, timeline and SVG download.");

  // Verify each statement against the stored direction, including grouped
  // sources. A click on the destination must never reverse the relationship.
  const diagramErrors=await page.evaluate(async()=>{
    const {mountBrain}=await import("/app/brain.js");
    const {tools}=await import("/app/brain-data.js");
    const root=document.createElement("div");
    const url=location.href, problems=[];
    try {
      for (const t of tools.values()) {
        history.replaceState(history.state,"","?view=brain&tool="+t.id);
        mountBrain(root,()=>{});
        const expected=t.connections.map(e=>[e.from,e.verb,e.to].join("/")).sort((a,b)=>a.localeCompare(b));
        const shown=[];
        for (const row of root.querySelectorAll(".tb-graph .tb-statement")) {
          const verb=row.querySelector(".tb-verb span").textContent.replace(/^each /,"");
          const nodes=[...row.querySelectorAll(".tb-node")];
          const key=n=>n.dataset.tool || n.dataset.current;
          const to=key(nodes.pop());
          for (const n of nodes) shown.push([key(n),verb,to].join("/"));
          if (!row.getAttribute("aria-label") || !row.querySelector(".tb-verb i")) problems.push(t.id+" arrow");
        }
        if (JSON.stringify(shown.sort((a,b)=>a.localeCompare(b)))!==JSON.stringify(expected)) problems.push(t.id+" edge");
        if (root.querySelector(".tb-node:not(:has(.tb-role))")) problems.push(t.id+" role");
      }
    } finally { history.replaceState(history.state,"",url); }
    return problems;
  });
  assert.deepEqual(diagramErrors,[]);
  await page.goto(base+"?view=brain&tool=jms");
  await find(".tb-sources");
  assert.equal(await page.locator(".tb-sources button").count(),3);
  assert.match(await page.innerText(".tb-overline"),/Standard/);
  assert.match(await page.innerText(".tb-sources"),/Library/);
  assert.equal(await page.locator(".tb-graph .tb-when:visible").count(),0);
  await click("[data-dates]");
  assert.match(await page.innerText(".tb-graph"),/1998/);
  for (const [broker,client] of [["rabbit","rabbitclient"],["solace","solaceclient"],["ibmmq","ibmclient"]]) {
    await page.locator("[data-broker="+broker+"]").press("Enter");
    assert.deepEqual(await page.locator(".tb-demo-body [data-tool]").evaluateAll(nodes=>nodes.map(n=>n.dataset.tool)),["jms",client,broker]);
    assert.equal(await page.locator(".tb-switch [aria-pressed=true]").count(),1);
  }
  await click(".tb-demo-body [data-tool=ibmmq]");
  await click(".tb-job [data-pair='ibmmq rabbit']");
  assert.match(await page.innerText(".tb-verdict"),/Similar job/);
  assert.match(await page.innerText(".tb-versus"),/1993/);
  assert.match(await page.innerText(".tb-versus"),/2007/);
  await page.selectOption("[data-select=from]","kafka");
  assert.match(await page.innerText(".tb-verdict"),/Partial overlap/);
  await page.goto(base+"?view=brain&mode=compare&from=ibmmq&to=jms");
  await find(".tb-trace");
  for(const edge of ["[data-from=ibmclient][data-to=ibmmq]","[data-from=ibmclient][data-to=jms]"]) {
    assert.equal(await page.locator(edge).count(),1);
  }
  console.log("Verified all edge directions, role labels, dates, broker switching and overlap comparisons.");
  for(const width of [390,320]){
    await page.goto(base+"?view=brain&tool=eda");
    await find(".tb-graph");
    await page.setViewportSize({width,height:844});
    await click("[data-dates]");
    await noOverflow();
    assert.equal(await page.locator(".tb-sources [data-tool=rabbit]:visible").count(),1);
    assert.match(await page.innerText(".tb-graph"),/Architecture concept/);
    const arrow=await page.locator(".tb-verb i").first().boundingBox();
    assert.ok(arrow.height>arrow.width);
    await click(".tb-era summary");
    await noOverflow();
    await click(".tb-tools [data-mode=map]");
    await noOverflow();
    await click(".brain-hub[data-group=web]");
    assert.equal(await page.locator(".tb-mobile-list .tb-chip:visible").count(),groups.get("web").items.length);
    await click(".tb-mobile-list [data-tool=angular]");
    await noOverflow();
    await click(".tb-overline [data-pair]");
    await noOverflow();
    await click("[data-mode=history]");
    await noOverflow();
    await click("[data-mode=all]");
    await noOverflow();
  }
  assert.deepEqual(errors,[]);
  console.log("Passed responsive map layouts.");
} finally { await browser.close(); }
