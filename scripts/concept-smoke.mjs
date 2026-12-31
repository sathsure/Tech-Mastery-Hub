import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {conceptPractice} from "../ai/runtime/dist/concept-practice.js";
import {answerGuide} from "../ai/runtime/dist/interview-coach.js";
import {interviewSkills} from "../ai/runtime/dist/interview-skills.js";
import {guides} from "../ai/runtime/dist/guide-library.js";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL||"http://127.0.0.1:8787/";
assert.equal(conceptPractice.length,26);
for(const item of conceptPractice){
  assert(item.skills.every(skill=>interviewSkills.some(s=>s.name===skill)),item.id);
  const guide=answerGuide(item);
  assert(guide.points.length===2 && guide.sample===item.explanation,item.id);
}
const technical=[...guides.values()].filter(g=>g.technical);
assert(technical.every(g=>g.concepts.every(c=>c.answer.includes("> **Example**"))));
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("response",r=>{if(r.status()>=400)errors.push(r.url()+" "+r.status())});
 page.setDefaultTimeout(7000);
 for(const [width,id] of [[390,"loading"],[720,"inheritance"],[1280,"delegate"],[360,"matching"],[320,"credentials"]]){
  await page.setViewportSize({width,height:800});
  await page.goto(base+"?view=fundamentals&topic="+id);
  const note=page.locator('.fn-note[data-id="'+id+'"][open]');
  await note.waitFor();
  if(id!=="credentials"){
    await page.waitForFunction(()=>document.querySelector(".concept-film video")?.textTracks[0]?.cues?.length>1);
    const film=note.locator("video");
    await page.waitForFunction(()=>document.querySelector(".concept-film video").duration>=30);
    assert.equal(await film.evaluate(v=>v.textTracks[0].mode),"showing",id);
    await film.evaluate(v=>{v.pause();v.currentTime=5});
    await page.waitForFunction(()=>document.querySelector(".concept-film video").readyState>=2);
  }
  if(id==="loading")assert.equal(await note.locator(".script-line").count(),3);
  assert(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+2),id+" overflow");
 }
 const coverage=await page.evaluate(async concepts=>{
   const {renderMarkdown}=await import("/app/render.js");
   const {illustrateConcept}=await import("/app/answer-visuals.js");
   const {teachByExample}=await import("/app/concept-view.js");
   const target=document.createElement("div");
   const missing=[];
   for(const [name,answer] of concepts){
     target.replaceChildren();
     renderMarkdown(target,answer);
     illustrateConcept(target,name);
     teachByExample(target);
     if(!target.querySelector(".lv-practical"))missing.push(name);
   }
   return missing;
 },technical.flatMap(g=>g.concepts.map(c=>[c.question,c.answer])));
 assert.deepEqual(coverage,[]);
 await page.goto(base+"?view=seminars&tab=references");
 await page.locator('a[href*="dZh68SpsgoI"]').waitFor({state:"attached"});
 assert.deepEqual(errors,[]);
 console.log("Verified technical examples, 26 linked answers, captions, mobile layouts and OOP reference.");
}finally{await browser.close()}
