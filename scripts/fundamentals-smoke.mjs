// Run against the local tutor with Chrome and playwright-core.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {fundamentalNotes, fundamentalLookup, subject} from "../ai/runtime/dist/lesson-search.js";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL || "http://127.0.0.1:8787/";
assert.equal(new Set(fundamentalNotes.map(n=>n.id)).size,fundamentalNotes.length);
for (const note of fundamentalNotes) {
  assert.equal(fundamentalLookup.get(subject(note.question))?.answer,note.answer);
  if(note.id==="localhost") assert.match(note.answer,/4200/);
  else assert.match(note.answer,/\]\(https:\/\//);
}
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1280,height:820},reducedMotion:"reduce"});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  await page.goto(base);
  await page.click("#hub-nav [data-page=brain]");
  await page.click(".brain-shelf [data-page=fundamentals]");
  await page.waitForSelector(".fn-category");
  const rail=page.locator(".fn-request");
  const [download]=await Promise.all([page.waitForEvent("download"),rail.locator("a[download]").click()]);
  assert.equal(download.suggestedFilename(),"angular-to-sql.gif");
  assert.equal(await download.failure(),null);
  await rail.locator(".fn-run").click();
  await page.waitForSelector('.fn-rail button[data-frame="1"][aria-pressed=true]');
  await rail.locator(".fn-run").click();
  await rail.locator('[data-frame="5"]').click();
  assert.match(await rail.locator(".fn-payload").innerText(),/PAID/);
  await rail.locator("input").press("End");
  assert.match(await rail.locator(".fn-payload").innerText(),/\$40/);
  await page.setViewportSize({width:320,height:740});
  const field=page.locator(".fn-browse input");
  await field.fill("B+ tree");
  await page.click(".fn-note[data-id=btree] > summary");
  await page.click('[data-query="split"]');
  const slider=page.locator(".fn-tree").locator("../..").locator("input");
  await slider.press("End");
  assert.equal(await page.locator(".fn-leaves > div").count(),4);
  assert.match(await page.innerText(".fn-root"),/45/);
  await page.click('[data-query="12"]');
  await slider.press("End");
  assert.equal(await page.innerText(".fn-leaves .hit"),"12");
  await field.fill("");
  const notes=page.locator(".fn-note");
  assert.equal(await notes.count(),fundamentalNotes.length);
  let narrated=0, films=0, diagrams=0;
  for (const note of fundamentalNotes) {
    const panel=page.locator('.fn-note[data-id="'+note.id+'"]');
    await panel.evaluate(e=>{e.parentElement.open=true; e.open=true;});
    await panel.locator(".md > p").first().waitFor();
    const movie=panel.locator(".fn-film video"), animation=panel.locator(".fn-player");
    const clip=panel.locator(".concept-film video");
    if(await clip.count()){
      narrated++;
      await clip.scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector(".fn-note[open] .concept-film video")?.currentTime>.1);
      assert.ok(await clip.evaluate(v=>v.duration>=30 && v.textTracks[0].mode==="showing"));
    }
    if(!await movie.count() && !await animation.count() && !await clip.count()){
      assert.ok(await panel.locator(".concept-intro").count(),note.id);
      if(note.id==="localhost")assert.match(await panel.innerText(),/4200/);
      else assert.ok(await panel.locator(".md a[href^='https']").count(),note.id);
    }
    if (await movie.count()) {
      films++;
      const control=panel.locator(".fn-film-toggle");
      await movie.scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector(".fn-note[open] video")?.currentTime>.1);
      await control.click();
      assert.ok(await movie.evaluate(v=>v.paused && v.duration>11.6 && v.duration<13 && v.videoWidth===1080 && v.seekable.length));
      await panel.locator(".fn-film input").press("ArrowRight");
    }
    if (await animation.count()) {
      diagrams++;
      await animation.locator("input").press("Home");
      const start=await animation.locator(".fn-explain").innerText();
      await animation.locator("input").press("End");
      assert.notEqual(await animation.locator(".fn-explain").innerText(),start,note.id);
      assert.match(await animation.locator(".fn-run").innerText(),/Replay/);
    }
    const bad=await page.evaluate(()=>[...document.querySelectorAll("body,#thread,.fn-note[open],.fn-player,.fn-stage,.fn-stage button,.fn-film,.fn-film footer,.fn-player footer,.fn-cells div,.fn-note[open] .md,.fn-note[open] .md p")]
      .filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2).map(el=>el.className || el.tagName));
    assert.deepEqual(bad,[],note.id);
  }
  assert.equal(films,6);
  assert.equal(narrated,4);
  await page.goto(base+"?q=JVM%20tuning");
  await page.click('.md [data-fundamental="tuning"]');
  await page.waitForSelector(".fn-note[data-id=tuning][open] .fn-player");
  await page.reload();
  await page.waitForSelector(".fn-note[data-id=tuning][open] .fn-player");
  await page.goto(base+"?view=brain&tool=httpd");
  await page.click("[data-fundamental=servers]");
  await page.waitForSelector(".fn-note[data-id=servers][open] .fn-player");
  assert.deepEqual(errors,[]);
  console.log("Verified",fundamentalNotes.length,"notes,",diagrams,"step diagrams,",films,"videos, the full request animation, B+ tree search and split, chat and Tech Brain links.");
} finally {await browser.close();}
