import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {films} from "../ai/web/seminar-data.js";
import {folders,notes,sourceFor} from "../ai/web/chapter-notes.js";
import {timings} from "../ai/web/seminar-timings.js";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL || "http://127.0.0.1:8787/";
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1366,height:820}});
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const play=async()=>{
    await page.waitForSelector(".sv-stage video");
    if(await page.locator(".sv-stage video").evaluate(v=>v.paused))await page.locator(".sv-stage .fn-film-toggle").click();
    await page.waitForFunction(()=>{
      const v=document.querySelector(".sv-stage video");
      return v && v.currentTime>.1 && !v.paused && v.videoWidth===1280;
    });
  };
  const fit=async()=>assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll(".seminars,.sv-stage,.sv-controls,.sv-layout,aside ol")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className)),[]);
  await page.goto(base+"?view=seminars");
  await page.waitForSelector(".sv-stage video");
  assert.ok(await page.evaluate(()=>{
    const stage=document.querySelector(".sv-stage").getBoundingClientRect();
    const outline=document.querySelector(".sv-outline");
    const panel=outline.getBoundingClientRect();
    return panel.width>0 && stage.right<=panel.left && getComputedStyle(outline).backgroundColor!=="rgba(0, 0, 0, 0)";
  }),"desktop course outline must be opaque and separate from the video");
  assert.ok(await page.locator(".sv-stage video").evaluate(v=>v.paused));
  assert.equal(await page.locator(".sv-explore,.sv-next,.sv-continue,.sv-replay-term").count(),0);
  assert.equal(await page.locator(".sv-stage").getByText(/Key terms with timestamps|Transcript|Technical sources|REST, SOAP, JSON and XML compared|Explore the messages|What changed and why|Dependencies and versions|What can go wrong\?/).count(),0);
  await play();
  const video=page.locator(".sv-stage video");
  assert.ok((await video.getAttribute("src")).endsWith("checkout.mp4"));
  assert.equal(await page.locator(".sv-predict,.sv-challenge").count(),0);
  await page.click('.wb summary');
  await page.click('[data-step="1"]');
  assert.deepEqual(JSON.parse(await page.innerText(".cart-json code")),{productId:"NB-7",quantity:2});
  await page.click(".cart-order");
  assert.match(await page.innerText(".cart-outcome"),/COMMIT/);
  assert.equal(JSON.parse(await page.innerText(".cart-outcome code")).totalCents,4000);
  await page.check(".cart-fail");
  await page.click(".cart-order");
  assert.match(await page.innerText(".cart-outcome"),/ROLLBACK/);
  assert.match(await page.innerText(".cart-outcome"),/409 Conflict/);
  await page.click('[data-film-id="rest"]');
  await play();
  assert.match(await page.innerText(".sv-heading h3"),/REST, SOAP, JSON and XML/);
  assert.equal(await page.locator('[data-film-id="soap"]').count(),0);
  const controlsInside=()=>video.evaluate(v=>{
    const player=v.closest(".lesson-video");
    const bounds=player.getBoundingClientRect();
    return !v.controls && [".fn-film-toggle",".media-seek",".sv-sound",".media-download",".fn-film-expand"].every(selector=>{
      const r=player.querySelector(selector).getBoundingClientRect();
      return r.width>0 && r.left>=bounds.left-1 && r.right<=bounds.right+1 && r.top>=bounds.top-1 && r.bottom<=bounds.bottom+1;
    });
  });
  assert.ok(await controlsInside());
  assert.equal(await page.locator(".sv-caption,.sv-cc").count(),0);
  assert.ok(await video.evaluate(v=>{
    const bar=v.closest(".lesson-video").querySelector(".media-bar");
    const download=bar.querySelector(".media-download"), maximize=bar.querySelector(".fn-film-expand");
    return download.href.endsWith("rest.mp4") && download.compareDocumentPosition(maximize)&Node.DOCUMENT_POSITION_FOLLOWING;
  }));
  if(await video.evaluate(v=>v.muted)){
    await page.click(".sv-sound");
  }
  assert.equal(await video.evaluate(v=>v.muted),false);
  await page.click(".sv-sound");
  assert.equal(await video.evaluate(v=>v.muted),true);
  await page.click(".sv-sound");
  await page.click(".fn-film-expand");
  await page.waitForFunction(()=>document.fullscreenElement?.classList.contains("lesson-video"));
  assert.ok(await controlsInside());
  await page.click(".fn-film-expand");
  await page.waitForFunction(()=>!document.fullscreenElement);
  assert.equal(await page.locator(".sv-predict,.sv-challenge").count(),0);
  await play();
  await fit();
  const order=folders.flatMap(([, ,ids])=>ids);
  assert.deepEqual([...order].sort((a,b)=>a.localeCompare(b)),films.map(f=>f.id).sort((a,b)=>a.localeCompare(b)));
  assert.ok((await video.getAttribute("src")).endsWith("rest.mp4"));
  await page.check(".sv-meta input");
  await video.scrollIntoViewIfNeeded();
  await video.evaluate(async v=>{ v.currentTime=v.duration-.4; await v.play(); });
  await page.waitForSelector('[data-film-id="angular-http"][aria-current="true"]');
  await play();
  assert.equal(await video.evaluate(v=>v.muted),false);
  await page.setViewportSize({width:320,height:680});
  for(const id of order){
    const film=films.find(f=>f.id===id);
    assert.ok(film.scenes.length>0,id+" has chapters");
    assert.ok(film.scenes.every(scene=>scene.at(-1)),id+" has narrated scenes");
    assert.ok(notes[id].deps.every(sourceFor));
    await page.click(".sv-browse");
    const folder=page.locator(".sv-outline details").filter({has:page.locator('[data-film-id="'+id+'"]')});
    if(!await folder.evaluate(el=>el.open))await folder.locator("summary").click();
    await page.click('[data-film-id="'+id+'"]');
    assert.ok(await video.evaluate(v=>v.paused),id+" must wait for user play");
    await play();
    const stats=await video.evaluate(v=>[v.duration,v.muted]);
    assert.ok(stats[0]>=30 && stats[0]<=600 && Math.abs(stats[0]-timings[id].frames/timings[id].fps)<.15,id);
    assert.equal(stats[1],false);
    // Chrome does not consistently surface MP4 mov_text via video.textTracks.
    if(process.env.FFMPEG){
      const subtitles=execFileSync(process.env.FFMPEG,["-loglevel","error","-i","ai/web/seminars/"+id+".mp4","-map","0:s:0","-f","srt","-"],{encoding:"utf8"});
      assert.match(subtitles,/00:00:00,000 -->/);
      assert.ok(subtitles.split("-->").length-1>=timings[id].cues.flat().length,id);
    }
    assert.ok(await controlsInside(),id+" mobile player layout");
    assert.equal(await page.locator(".sv-caption,.sv-cc").count(),0);
    assert.equal(await page.locator(".sv-predict,.sv-challenge").count(),0);
    assert.equal(await page.locator(".wb-book").count(),1);
    assert.equal(await page.locator(".wb").evaluate(el=>el.open),false);
    await page.click(".wb summary");
    if(id!=="checkout"){
      const results=page.locator(".wb-result");
      for(const button of await page.locator("[data-case]").all()){
        await button.click();
        assert.equal(await button.getAttribute("aria-pressed"),"true");
        assert.ok((await results.textContent()).trim());
        await fit();
      }
    }
    assert.equal(await page.locator(".sv-stage").getByText(/Next chapter|Jump to|Tap a highlighted term to replay it|Key terms with timestamps|Transcript|Technical sources/).count(),0);
    assert.ok(page.url().includes("film="+id));
    await fit();
  }
  await page.click('[data-series="references"]');
  const links=await page.locator(".sv-watch a").evaluateAll(els=>els.map(a=>new URL(a.href).searchParams.get("v")));
  assert.equal(links.length,17);
  assert.ok(links.includes("dZh68SpsgoI"));
  assert.equal(new Set(links).size,links.length);
  for(const id of ["UzHl2VzyZS4","u7ii_Lvm9rM","ZkL10eoG1PY"])assert.ok(!links.includes(id));
  for(const id of ["mTGdtC9f4EU","jDchAEHIht0","pomxJOFVcQs","SmE4OwHztCc"])assert.ok(links.includes(id));
  for(const group of await page.locator(".sv-watch details").all()){
    if(!await group.evaluate(d=>d.open))await group.locator("summary").click();
    assert.ok(await group.locator("a").first().isVisible());
    await fit();
  }
  assert.equal(await page.locator('.sv-watch a[href*="aZjYr87r1b8"]').count(),1);
  assert.ok((await page.locator(".sv-watch a").first().getAttribute("href")).includes("8aGhZQkoFbQ"));
  await page.reload();
  await page.waitForSelector(".sv-watch");
  await fit();
  await page.click('[data-series="videos"]');
  await play();
  assert.ok((await video.getAttribute("src")).endsWith("choices.mp4"));
  await page.goto(base+"?view=seminars&film=soap");
  await play();
  assert.ok((await video.getAttribute("src")).endsWith("rest.mp4"));
  assert.ok(await video.evaluate(v=>v.currentTime>100));
  await page.goto(base+"?view=library");
  await page.fill("#topic-query","WSDL");
  await page.click('[data-course="rest"]');
  assert.ok(await video.evaluate(v=>v.paused));
  await play();
  assert.ok((await video.getAttribute("src")).endsWith("rest.mp4"));
  await page.click('.sv-browse');
  const angularFolder=page.locator('.sv-outline details:has([data-film-id="angular-http"])');
  if(!await angularFolder.evaluate(el=>el.open))await angularFolder.locator("summary").click();
  await page.click('[data-film-id="angular-http"]');
  assert.ok(await video.evaluate(v=>v.paused));
  await play();
  assert.ok((await video.getAttribute("src")).endsWith("angular-http.mp4"));
  for(const [id,seconds] of [["sql",39],["rest",65]]){
    await page.goto(base+"?view=seminars&film="+id+"&t="+seconds);
    await play();
    await page.waitForFunction(s=>document.querySelector("video").currentTime>=s && !document.querySelector("video").seeking,seconds);
    assert.ok(await video.evaluate((v,s)=>v.currentTime<s+4,seconds));
  }
  await page.goto(base+"?view=fundamentals");
  await page.waitForFunction(()=>document.querySelector(".fn-request .fn-run")?.textContent.includes("Pause"));
  await page.waitForFunction(()=>document.querySelector(".fn-request small")?.textContent==="2 / 11",undefined,{timeout:4000});
  await page.click(".fn-request .fn-run");
  await page.waitForSelector(".fn-category[data-category='Web & APIs']");
  const categories=await page.locator(".fn-category").evaluateAll(nodes=>nodes.map(node=>node.dataset.category));
  assert.deepEqual(categories,["Web & APIs","Spring Boot","Java","SQL & Databases","Developer tools","JavaScript & the DOM","Networks, APIs & security","Backend & system design","AI & language models"]);
  assert.equal(await page.getByText("Collections and streams",{exact:true}).count(),0);
  assert.equal(await page.getByText("Why Java works this way",{exact:true}).count(),0);
  const web=page.locator('.fn-category[data-category="Web & APIs"]');
  await web.locator(":scope > summary").click();
  const java=page.locator('.fn-category[data-category="Java"]');
  await java.locator(":scope > summary").click();
  const javaTopics=await java.locator(":scope > .fn-note > summary").allInnerTexts();
  assert.deepEqual(javaTopics.slice(0,5),[
    "How does Java code become a running program?",
    "How does a Java program start?",
    "How do List, Set, Map and Queue store data?",
    "When does a Java stream actually run?",
    "How does HashMap find a key?"
  ]);
  const localhost=web.locator('.fn-note[data-id="localhost"]');
  await localhost.locator("summary").click();
  await localhost.locator('.md p').first().waitFor();
  const localhostText=await localhost.innerText();
  assert.match(localhostText,/this device/);
  assert.match(localhostText,/phone/);
  assert.doesNotMatch(localhostText,/RFC 6761|Try predicting this/);
  await page.click('.fundamentals [data-page="seminars"]');
  await play();
  assert.deepEqual(errors,[]);
  console.log("Verified",films.length,"videos, manual playback, captions, download control, chapter navigation, references, mobile and desktop.");
}finally{await browser.close();}
