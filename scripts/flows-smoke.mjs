// Run against the local tutor with Chrome and playwright-core.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { stories } from "../ai/web/guide-stories.js";
import { guides } from "../ai/runtime/dist/guide-library.js";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL || "http://127.0.0.1:8787/";
assert.deepEqual(new Set(Object.keys(stories)),new Set(guides.keys()));
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1300,height:840},reducedMotion:"no-preference"});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.setDefaultTimeout(9500);
  const visit=async slug=>{
    await page.goto(base+"?view="+slug);
    await page.waitForSelector(".guide-jumps");
  };
  const fits=async()=>{
    const bad=await page.evaluate(()=>[...document.querySelectorAll("body,#thread,.flow-card,.flow-heading,.flow-tip,.flow-caption,.flow-point,.request-flow,.film-input,.flow-decision,.answer-pattern,.lesson-visual")]
      .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className));
    assert.deepEqual(bad,[],page.url());
  };
  await visit("spring");
  const play=page.locator(".flow-play");
  const point=page.locator(".flow-point");
  const tip=page.locator(".flow-tip summary");
  await page.waitForSelector(".flow-card.is-playing");
  await page.waitForSelector('.flow-point[data-frame="1"][aria-pressed=true]');
  await play.click();
  assert.match(await play.innerText(),/Resume/);
  await point.nth(1).press("ArrowRight");
  assert.match(await page.innerText(".flow-line"),/total/);
  await play.click();
  await tip.click();
  await page.waitForSelector(".flow-decision");
  await page.waitForFunction(()=>!document.querySelector(".flow-card").classList.contains("is-playing"));
  assert.match(await page.innerText(".flow-decision"),/Return order #42/);
  await page.fill(".guide-meta input","quantity = 2");
  assert.equal(await point.nth(1).getAttribute("aria-pressed"),"true");
  await page.fill(".guide-meta input","");
  assert.equal(await point.nth(2).getAttribute("aria-pressed"),"true");
  await page.click('[aria-label="Next step"]');
  assert.match(await play.innerText(),/Replay/);
  await play.click();
  assert.equal(await point.first().getAttribute("aria-pressed"),"true");
  await play.click();
  await page.setViewportSize({width:320,height:730});
  await page.emulateMedia({reducedMotion:"reduce"});
  for (const slug of ["javascript","sql","dsa"]) {
    await visit(slug);
    const clip=page.locator(".flow-tip video");
    assert.equal(await clip.getAttribute("src"),null);
    await tip.click();
    await clip.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelector(".flow-tip video").currentTime>.1);
    assert.ok(await clip.evaluate(v=>v.duration>11.8 && v.duration<13 && v.videoWidth===1080 && v.seekable.length));
    await clip.evaluate(v=>{v.currentTime=9;});
    await page.waitForFunction(()=>document.querySelector("video").currentTime>=9 && !document.querySelector("video").seeking);
    await fits();
    await tip.click();
    await page.waitForFunction(()=>document.querySelector(".flow-tip video").paused);
    assert.ok(await page.evaluate(()=>!document.querySelector(".flow-card").getAnimations({subtree:true}).length));
  }
  const failures=await page.evaluate(async ids=>{
    const {guideFlow}=await import("/app/guide-flow.js");
    const head=document.querySelector(".guide-head");
    const errors=[];
    for (const id of ids) {
      head.innerHTML=guideFlow(id);
      const tip=head.querySelector("details");
      tip.open=true;
      const points=head.querySelectorAll(".flow-point");
      if (points.length<3 || [...points].some(button=>!button.querySelector(".flow-art") || !button.textContent.trim())) errors.push(id);
      if ([...head.querySelectorAll("use")].some(node=>!document.getElementById(node.getAttribute("href").slice(1)))) errors.push(id+" icon");
      if ([...head.querySelectorAll(".flow-card,.flow-heading,.flow-point,summary,.flow-caption,.flow-decision")].some(el=>el.scrollWidth>el.clientWidth+1)) errors.push(id+" overflow");
    }
    return errors;
  },Object.keys(stories));
  assert.deepEqual(failures,[]);
  await page.goto(base+"?q=RabbitMQ");
  const replay=page.locator(".trace-replay");
  await replay.click();
  assert.match(await replay.innerText(),/Next step/);
  await replay.click();
  assert.match(await page.innerText(".lv-step.tracing"),/Exchange/);
  await fits();
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.waitForFunction(()=>!matchMedia("(prefers-reduced-motion: reduce)").matches);
  await replay.click();
  await page.waitForFunction(()=>document.querySelector(".trace-replay").textContent.includes("Replay"),null,{timeout:20000});
  await page.goto(base+"?view=interview&q=Quiz%20me%20on%20AI");
  await page.click(".prompt-hint summary");
  const cue=page.locator(".pattern-cue");
  const before=await cue.innerText();
  await page.locator(".answer-pattern button").last().click();
  assert.notEqual(await cue.innerText(),before);
  assert.equal(await page.locator(".answer-pattern [aria-pressed=true]").count(),1);
  assert.equal(await page.locator(".scored-answer").count(),0);
  await fits();
  assert.deepEqual(errors,[]);
  console.log("Verified all guide diagrams at 320px, keyboard, playback, tips, search, reduced motion, all MP4s, tutor traces and interview hints.");
} finally {await browser.close();}
