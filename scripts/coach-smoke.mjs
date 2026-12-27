// Start the local tutor first. Requires Chrome and playwright-core.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = "http://127.0.0.1:8787/";
const browser = await chromium.launch({ channel:"chrome", headless:true });
try {
  const page = await browser.newPage({ viewport:{width:1366, height:768} });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(7500);
  const click = selector => page.locator(selector).click();
  const wait = selector => page.waitForSelector(selector);
  const open = async name => {
    const link=page.locator("#hub-nav [data-page="+name+"]");
    await link.waitFor({state:"attached"});
    if(!await link.isVisible())await link.locator("..").locator("summary").click();
    await link.click();
  };
  const expand = text => page.locator("summary").filter({hasText:text}).click();
  const bodies = [];
  page.on("request",r => { if (r.postData()) bodies.push(r.postData()); });
  await page.goto(base);
  await wait("#composer-home #input");
  await click("[data-fresh]");
  assert.match(await page.innerText(".prompts"), /DNS/);
  await open("library");
  await wait("#topic-query");
  const catalog = await page.evaluate(async()=>(await (await fetch("/catalog")).json()).data);
  const buttons = await page.locator(".catalog-grid button").evaluateAll(nodes=>nodes.map(n=>n.dataset.overview));
  assert.deepEqual(buttons.sort(),catalog.topics.map(t=>t.id).sort());
  await page.fill("#topic-query","docker");
  await wait('#topic-results [data-ask="Docker"]');
  await open("map");
  await wait("[data-section=core] summary");
  assert.equal(await page.locator(".guide-section").count(),1);
  assert.equal(await page.locator(".guide-jumps, [data-section=tools], .guide-actions, .guide-related").count(),0);
  await expand("How does the confirmation");
  await wait(".guide-notes [open] code");
  assert.match(await page.innerText(".guide-notes [open]"),/201 Created/);
  await open("library");
  await click(".topic-guides [data-page=tools]");
  await wait("[data-section=tools]");
  assert.ok(await page.locator("[data-section=tools] [data-note]").count() >= 60);
  assert.equal(await page.locator(".tool-group[open]").count(),0);
  await click(".new-chat");
  await page.fill("#input","JPA");
  await page.keyboard.press("Enter");
  await click(".decision summary");
  await click(".src-btn");
  await wait("#viewer-body p");
  assert.match(await page.innerText("#viewer-title"), /JPA/);
  await page.keyboard.press("Escape");
  await click("#back");
  await wait("#composer-home");
  await click("#back");
  await wait("[data-section=tools]");
  console.log("Passed focused request flow, tool directory, source and Back.");

  await click('[data-section="shortcuts"] summary');
  for (const name of ["java","spring","angular"]) {
    await click("#topic-list [data-page=" + name + "]");
    await wait(".guide-notes");
    await wait("[data-section=dependencies]");
    await wait("[data-section=changes]");
    await wait("[data-section=tricky]");
    await wait("[data-section=code]");
    assert.equal(await page.locator(".reader,.course-outline,[data-step]").count(),0);
    await click(".read-all");
    await page.waitForFunction(()=>!document.querySelector("[data-note]:not([open])"));
    await page.waitForFunction(()=>document.querySelector(".read-all").innerText.includes("Collapse"));
    await click(".read-all");
    await page.waitForFunction(()=>!document.querySelector("[data-note][open]"));
    await click(".quick-checks summary");
    await click('[data-example="0"] [data-choice="0"]');
    await wait('[data-example="0"] p:not(:empty)');
    await click("[data-jump=compare]");
    await page.locator("[data-section=compare] summary").first().click();
    await wait("[data-section=compare] [open] .md > *");
    await page.fill(".guide-meta input","___no_match___");
    await wait(".guide-results");
    await page.fill(".guide-meta input","");
    if(name==="spring") {
      await page.fill(".guide-meta input","transaction");
      await wait("[data-section=tricky] [data-note]:visible");
      await page.reload();
      await page.waitForFunction(()=>document.querySelector(".guide-meta input")?.value === "transaction");
    }
  }
  await open("library");
  await expand("Architecture & fundamentals");
  await click(".catalog-grid [data-page=under-the-hood]");
  await click(".flow-tip summary");
  await page.locator("[data-animation]").scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector("#memory img")?.naturalWidth>0);
  await click("[data-animation]");
  assert.ok(await page.locator("#memory").isHidden());
  await open("library");
  await click(".topic-guides [data-action=workshop]");
  assert.equal(await page.locator("[data-lab=build]").count(),0);
  await click(".lab-list [data-lab=trace]");
  await click("[data-lab=pick-1]");
  assert.match(await page.innerText("#lab-progress"), /1 of 6/);
  await click("[data-lab=close]");
  console.log("Passed Java, Spring Boot, Angular, animation and practice exercises.");

  await page.click(".new-chat");
  await page.fill("#input","Java");
  await page.keyboard.press("Enter");
  await wait(".guide-slot button");
  await wait(".topic-index");
  assert.equal(await page.locator(".topic-choice[open]").count(),0);
  await page.locator(".topic-choice summary").first().click();
  await wait(".topic-content .card-list");
  await open("interview");
  await wait("#resume-panel");
  const secret = "PRIVATE-TEST-APPLICANT";
  const cv = secret+" Jane@example.org JavaScript, Angular, Docker, SQL";
  const temp = await browser.newPage();
  await temp.setContent("<p>"+secret+" Python, React, AWS, SQL</p>");
  const pdf = await temp.pdf();
  await temp.close();
  const {zipSync,strToU8} = createRequire(new URL("../ai/runtime/package.json",import.meta.url))("fflate");
  const docx=Buffer.from(zipSync({"word/document.xml":strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:t>'+cv+'</w:t></w:p></w:document>')}));
  for (const [ext,buffer] of [["pdf",pdf],["docx",docx],["txt",Buffer.from(cv)]]) {
    await page.setInputFiles("#resume-file",{name:"example."+ext,mimeType:"application/octet-stream",buffer});
    await page.waitForFunction(()=>document.querySelector("#resume-message").textContent.startsWith("Found") && !document.querySelector("#choose-resume").disabled);
    const found=await page.locator("[data-skill][aria-pressed=true]").allTextContents();
    assert.deepEqual(found,ext==="pdf"?["Python","React","AWS","SQL"]:["JavaScript","Angular","Docker","SQL"]);
  }
  await click("#paste-toggle");
  await page.fill("#resume-text",secret+" Java, Angular, Spring Boot, SQL, JavaScript, AWS");
  await click("#read-skills");
  assert.equal(await page.locator("[data-skill][aria-pressed=true]").count(),6);
  await click('[data-skill="SQL"]');
  await page.selectOption("#skill-picker",{label:"Docker"});
  await page.check('[name=source][value=reported]');
  await page.uncheck('#include-coding');
  assert.equal(await page.inputValue("#resume-text"),"");
  await page.fill("#profile-input","Helm");
  await click("#begin-interview");
  await wait(".interview-answer progress");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("tmh.skills.v1")));
  for(const name of ["Java","Angular","Spring Boot","SQL","JavaScript","AWS","Helm"]) assert.ok(saved.includes(name),name);
  await wait("#topic-list [data-page=java] .skill-dot[data-level=known]");
  await wait('.interview-answer a[href*="geeksforgeeks.org/interview-experiences/"]');
  assert.ok(!bodies.some(body=>body.includes(secret)));
  assert.ok(!await page.evaluate(s=>JSON.stringify(localStorage).includes(s) || JSON.stringify(sessionStorage).includes(s),secret));
  console.log("Passed PDF, DOCX, text, skill review, privacy and candidate sources.");
  assert.equal(await page.locator(".answer-help,.scored-answer").count(),0);
  await wait("#round-clock time");
  assert.equal(await page.locator(".interview-answer progress").getAttribute("value"),"0");
  const interview = page.url();
  await page.keyboard.press("Control+k");
  await page.fill("#palette-input","docker");
  await wait(".palette-item");
  await page.keyboard.press("Enter");
  await wait(".src-btn,.followup");
  assert.notEqual(page.url(),interview);
  assert.equal(await page.locator(".interview-answer").count(),0);
  await click("#back");
  await wait(".interview-answer progress");
  assert.equal(page.url(),interview);
  assert.match(await page.getAttribute("#input","placeholder"), /1 of \d+/);

  await click(".new-chat");
  await wait(".prompts");
  assert.match(await page.innerText(".prompts"),/Explain Java/);
  await click('.prompts [data-ask="Practice my skills"]');
  await wait("#resume-panel");
  assert.equal(await page.locator("[data-skill][aria-pressed=true]").count(),6);
  await click("#clear-skills");
  assert.equal(await page.locator("[data-skill][aria-pressed=true]").count(),0);

  await open("market");
  await expand("Compare job descriptions");
  await page.fill("#jobs","Java Java and SQL\n---\nJava and JavaScript");
  await click("[data-jobs=count]");
  const counts = await page.innerText("#skill-counts");
  assert.match(counts,/Java · 2\/2/);
  assert.match(counts,/JavaScript · 1\/2/);
  await click("[data-atlas=roles]");
  await page.frameLocator("#atlas-view iframe").locator("#backToChat").click();
  await wait("#shell:not([inert]) #jobs");
  console.log("Passed chat overview, mock interview, search, jobs and Atlas.");

  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.setViewportSize({width:390,height:844});
  await click(".menu-toggle");
  await click("#hub-nav [data-page=library]");
  await click(".topic-guides a");
  assert.equal(await page.getAttribute("header a:first-child", "href"), "/?view=library");
  assert.equal(await page.locator("main > section:visible").count(),24);
  assert.equal(await page.locator("#next,#prev,progress").count(),0);
  for (let i=1;i<=24;i++) {
    await page.selectOption("select",String(i));
    await page.waitForFunction(n=>location.hash === "#"+n,i);
    assert.equal(await page.locator("main > section:visible").count(),24);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await click("a[href*=Quiz]");
  await wait(".interview-answer");
  await page.goto(base+"?view=film");
  await wait("[data-guide=map] [data-section=core]");
  assert.equal(await page.locator("video").count(),0);
  for (const width of [320,375,390,420,640,768,821,1024,1366,1440]) {
    await page.setViewportSize({width,height:800});
    for (const view of ["home","spring","map","tools","library","interview","market"]) {
      await page.goto(base+"?view="+view);
      await wait(view==="home" ? "#composer-home" : ".coach");
      assert.ok(await page.evaluate(()=>["#thread",".topbar-inner"].every(selector=>{
        const el=document.querySelector(selector);
        return el.scrollWidth<=el.clientWidth+1;
      })),view+" overflow at "+width);
      if (view==="spring") {
        await wait(".guide-jumps");
        assert.ok(await page.evaluate(() => document.querySelector(".guide-jumps").scrollWidth <= document.querySelector(".guide-jumps").clientWidth+1),view+" navigation overflow at "+width);
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log("Passed mobile menu, SQL, legacy link and responsive layouts.");
} finally {
  await browser.close();
}
