// Run against the local tutor with Chrome and playwright-core.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium} = createRequire(import.meta.url)("playwright-core");
const base = process.env.TUTOR_URL || "http://127.0.0.1:8787/";
const browser = await chromium.launch({channel:"chrome",headless:true});
try {
  const page = await browser.newPage({
    viewport:{width:320,height:660}, isMobile:true, hasTouch:true, reducedMotion:"reduce"
  });
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  async function resize(width,height) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(w=>innerWidth===w,width);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  async function fits() {
    const overflow = await page.evaluate(()=>[...document.querySelectorAll(
      "body,.topbar-inner,.chat,#thread,.composer,.composer-bar,.composer-box,.composer-tools,.modal,.palette,.viewer-actions,.flow-card"
    )].filter(el=>el.clientWidth && el.scrollWidth > el.clientWidth+1).map(el=>el.id||el.className));
    assert.deepEqual(overflow,[],page.url());
  }
  await page.goto(base);
  await page.waitForSelector("#composer-home");
  await page.evaluate(()=>document.fonts.ready);
  for (const width of [320,390,768,821,920,960,961,1024]) {
    await resize(width,760);
    await fits();
    assert.equal(await page.isVisible(".menu-toggle"),width<=960);
    assert.equal(await page.isVisible("#sidebar"),width>960);
  }
  await resize(844,390);
  await page.fill("#input","Java");
  await page.waitForSelector("#matches button");
  assert.ok(await page.locator("#matches").evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await fits();
  await page.goto(base+"?view=library");
  await page.waitForSelector(".catalog-category");
  assert.equal(await page.locator(".catalog-category[open]").count(),0);
  await page.fill("#topic-query","spring");
  assert.ok(await page.isVisible(".catalog-grid [data-page=spring]"));
  assert.equal(await page.isVisible(".catalog-grid [data-page=ai]"),false);
  await page.fill("#topic-query","");
  await page.tap(".catalog-category:first-child summary");
  await page.tap(".catalog-grid [data-page=angular]");
  await page.waitForSelector(".guide-notes");
  await page.tap("#back");
  await page.waitForSelector(".catalog-category[open]");
  await fits();
  await page.goto(base+"?q=Java%20study%20path");
  await resize(320,660);
  await page.waitForSelector(".src-btn");
  await fits();
  assert.ok(await page.locator("#input").evaluate(el=>el.clientHeight<=30));
  await page.tap("#more-actions");
  assert.ok(await page.isVisible("#extra-actions [data-action=export]"));
  await page.keyboard.press("Escape");
  assert.equal(await page.isVisible("#extra-actions"),false);
  await page.tap(".src-btn");
  await page.waitForSelector(".viewer-actions");
  await fits();
  assert.ok(await page.locator(".viewer-actions > *").evaluateAll(buttons=>buttons.length>=2 &&
    buttons.every(el=>{
      const r=el.getBoundingClientRect();
      return r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight && r.height>=40 && el.scrollHeight<=el.clientHeight+1;
    })));
  await page.tap("#viewer [data-action=close-overlay]");
  await page.tap(".topbar [data-action=palette]");
  await resize(375,360);
  await page.fill("#palette-input","Spring");
  await page.waitForSelector(".palette-item");
  await fits();
  await page.tap('[aria-label="Close search"]');
  await page.fill("#input","Mock interview on Java");
  await page.tap("#send");
  await page.tap("#practice-notes [data-ask]");
  await page.waitForSelector(".round-prompt blockquote");
  await page.fill("#input","A class receives its dependencies in the constructor. A test can then supply a mock client.");
  await fits();
  assert.ok(await page.evaluate(()=>{
    const question = document.querySelector(".round-prompt blockquote").getBoundingClientRect();
    const thread = document.querySelector("#thread").getBoundingClientRect();
    return question.top>=thread.top-1 && question.top<thread.bottom-30 &&
      document.querySelector("#send").getBoundingClientRect().bottom<=innerHeight;
  }));
  assert.deepEqual(errors,[]);
  console.log("Passed touch navigation, responsive drawer, source reader, search and interview layout.");
} finally {
  await browser.close();
}
