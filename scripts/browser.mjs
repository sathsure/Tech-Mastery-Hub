import assert from "node:assert/strict";
import { once } from "node:events";
import { chromium } from "playwright-core";

process.env.TUTOR_ANSWER_MODE = "repository";
process.env.TUTOR_PUBLIC = "1";
const { createTutorApiServer } = await import("../ai/runtime/dist/api-server.js");
const server = createTutorApiServer().listen(0,"127.0.0.1");
await once(server,"listening");
const base = process.env.TUTOR_URL = "http://127.0.0.1:"+server.address().port+"/";
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({viewport:{width:1280,height:860}, reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  const issues = [];
  page.on("pageerror", error => issues.push(error.message));
  page.on("response", r => { if (r.status()>=400) issues.push(r.url()); });
  const requests=[];
  page.on("request", req=>requests.push(req.postData() ?? ""));
  assert.equal((await page.request.get(base+"health")).status(),200);
  const film=base+"app/seminars/checkout.mp4";
  for(const [range,length] of [["bytes=0-15",16],["bytes=-13",13]]){
    const result=await page.request.get(film,{headers:{range}});
    assert.equal(result.status(),206);
    assert.equal((await result.body()).length,length);
    assert.ok(result.headers()["content-range"].startsWith("bytes "));
  }
  assert.equal((await page.request.get(film,{headers:{range:"bytes=999999999-"}})).status(),416);
  for (const width of [360,1280]) {
    await page.setViewportSize({width,height:820});
    await page.goto(base+"?view=seminars&tab=references");
    await page.reload();
    await page.waitForSelector(".sv-watch");
    assert.equal(await page.locator(".sv-watch details").count(),7);
    assert.equal(await page.locator('.sv-watch a[href^="https://www.youtube.com/watch?v="]').count(),17);
    const summary=page.locator(".sv-watch summary").last();
    await summary.press("Enter");
    assert.ok(await page.locator(".sv-watch a").last().isVisible());
    await page.goto(base+"?view=interview");
    await page.waitForSelector("#begin-interview");
    await page.goBack();
    await page.waitForSelector(".sv-watch");
    await page.goForward();
    await page.waitForSelector("#begin-interview");
  }
  await page.evaluate(()=>{
    window.spoken=0;
    speechSynthesis.speak=u=>{ window.spoken++; u.onend?.(); };
  });
  await page.check("#read-questions");
  await page.click("#paste-toggle");
  await page.fill("#resume-text","SYNTHETIC_PRIVATE_MARKER Java, SQL, Spring Boot");
  await page.click("#read-skills");
  await page.click("#begin-interview");
  await page.waitForSelector(".round-prompt");
  await page.fill("#input","During an outage I investigated database latency and chose an index because of the cost. I verified that latency dropped by 50%.");
  await page.click("#send");
  await page.locator(".round-prompt").nth(1).waitFor();
  assert.equal(await page.evaluate(()=>window.spoken),2);
  assert.equal(await page.locator(".scored-answer").count(),0);
  await page.locator('[data-ask="End the mock interview"]').last().click();
  await page.waitForSelector(".scored-answer");
  assert.match(await page.innerText("#thread"),/Behavioral review/);
  assert.doesNotMatch(await page.innerText("#thread"),/over 0 scored questions/);
  assert.ok(!requests.join("").includes("SYNTHETIC_PRIVATE_MARKER"));
  await page.reload();
  await page.waitForSelector(".scored-answer");
  await page.goto(base+"?view=library&book=java&page=3");
  await page.waitForSelector(".nb-paper");
  assert.equal(await page.inputValue(".nb-turn input"),"3");
  assert.deepEqual(issues,[]);
  console.log("Preserved interviews, references, history, local résumé and reader passed");
  if (!process.argv.includes("--baseline")) {
    const { exercise } = await import("./workspace-browser.mjs");
    await exercise(page,base);
    assert.deepEqual(issues,[]);
  }
  const { verifyStudio } = await import("./studio-browser.mjs");
  if(!process.argv.includes("--baseline"))await verifyStudio(page,base);
  assert.deepEqual(issues,[]);
  await import("./round-smoke.mjs");
  await import("./audit-smoke.mjs");
  if(process.argv.includes("--voice"))await import("./voice-smoke.mjs");
  if(process.argv.includes("--readers")){
    await import("./hub-notebooks-smoke.mjs");
    await import("./reader-smoke.mjs");
    await import("./seminar-smoke.mjs");
  }
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
