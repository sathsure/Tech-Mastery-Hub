// Regression cases from the hub review. Uses only a fresh browser profile.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL || "http://127.0.0.1:8787/";
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base);
  await page.fill("#input","Explain Java");
  await page.press("#input","Enter");
  await page.waitForSelector(".recent-del",{state:"attached"});
  await page.waitForSelector("body:not(.is-streaming)");
  await page.route("**/chat",()=>{});
  await page.fill("#input","Explain JPA");
  await page.press("#input","Enter");
  await page.waitForSelector("body.is-streaming");
  await page.evaluate(()=>{
    const button=document.querySelector(".recent-del");
    button.click();
    button.click();
  });
  await page.waitForSelector("body:not(.is-streaming)");
  await page.reload();
  await page.waitForSelector("#composer-home #input");
  assert.equal(await page.locator(".recent-del").count(),0);
  await page.unroute("**/chat");
  await page.keyboard.press("Control+k");
  await page.fill("#palette-input","Java");
  await page.waitForSelector("#result-1");
  await page.keyboard.press("ArrowDown");
  assert.equal(await page.getAttribute("#palette-input","aria-activedescendant"),"result-1");
  assert.equal(await page.getAttribute("#result-1","aria-selected"),"true");
  await page.click("#result-source");
  await page.waitForSelector("#viewer-body .md, #viewer-body p");
  await page.keyboard.press("Escape");

  await page.goto(base+"?q="+encodeURIComponent("/quiz Java"));
  await page.waitForSelector("#practice-notes [data-ask]");
  assert.equal(await page.inputValue("#practice-topic"),"java");
  assert.equal(await page.locator(".round-prompt").count(),0);
  await page.click('a[href*="practice=1"]');
  await page.waitForSelector("#rtRoot button");
  assert.ok(await page.isHidden("#sectionMenu"));
  await page.goto(base+"#atlas/overview");
  const atlas=page.frameLocator("#atlas-view iframe");
  for(const id of ["roles","ladder","lifecycle","stack","glossary","mypath","pay","salary","abroad","overview"]){
    await atlas.locator("#sectionMenu").click();
    await atlas.locator("#sectionLinks [data-tab="+id+"]").click();
    await atlas.locator("#"+id+".active").waitFor();
    assert.ok(await atlas.locator("html").evaluate(el=>el.scrollWidth<=el.clientWidth+1),id);
  }
  await atlas.locator("#overviewFilter").fill("C++");
  await atlas.locator("#roleSearch button").click();
  await atlas.locator("#roles.active").waitFor();
  assert.equal(await atlas.locator("#roleFilter").inputValue(),"C++");
  await page.goto(base+"#atlas/compare/game-developer,embedded-firmware-engineer/7");
  await atlas.locator(".cmp-table").waitFor();
  assert.match(await atlas.locator(".cmp-table").innerText(),/Pay at 7 yrs/i);
  assert.ok(await atlas.locator(".cmp-table .pill-common").filter({hasText:"C++"}).count()>=2);
  assert.deepEqual(errors,[]);
  console.log("Passed deletion during streaming, accessible search, practice routing, Atlas phone navigation, skill comparison and shared experience.");
} finally {
  await browser.close();
}
