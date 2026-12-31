import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {schedule} from "../ai/web/script-schedule.js";
import {owner,noteBook} from "../ai/web/notebook-sources.js";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL||"http://127.0.0.1:8787/";
for(const mode of ["async","async defer","defer","module","normal"]){
 for(const a of [1,6,12])for(const b of [1,2,12])for(const cost of [1,5]){
  const ticks=schedule(mode,a,b,cost);
  assert.equal(ticks.filter(t=>t.cells[5]).length,1);
  assert.equal(ticks.filter(t=>t.cells[4]).length,cost*2);
  assert.equal(ticks.filter(t=>t.cells[1]).length,7);
  assert(ticks.every(t=>!t.cells[0]||!t.cells[4]));
  if(mode==="normal")assert.match(ticks.at(-1).error,/button/);
  if(mode==="module"||mode==="defer")assert.equal(ticks.at(-1).error,"");
  if(mode.includes("async")&&a>b+1)assert.match(ticks.at(-1).error,/Library/);
 }
}
const browser=await chromium.launch({channel:"chrome"});
try{
 const page=await browser.newPage({serviceWorkers:"block",reducedMotion:"reduce",viewport:{width:360,height:800}});
 const errors=[];
 page.on("pageerror",e=>{errors.push(e.message);console.log(e.message)});
 page.setDefaultTimeout(6000);
 await page.goto(base+"?view=library");
 await page.waitForSelector(".catalog-category [data-book]",{state:"attached",timeout:20000});
 const ids=await page.locator(".catalog-category [data-book]").evaluateAll(bs=>bs.map(b=>b.dataset.book));
 assert.equal(new Set(ids).size,40);
 const [notes,tools]=await page.evaluate(()=>Promise.all(["fundamentals","guide?topic=tools"].map(async path=>(await(await fetch("/"+path)).json()).data)));
 for(const n of notes)assert(ids.includes(noteBook.get(n.id)),n.id);
 for(const t of tools.tools)assert(ids.includes(owner(t.name)),t.name);
 let pages=0;
 for(const id of ids){
  await page.locator('.catalog-category [data-book="'+id+'"]').evaluate(b=>b.click());
  await page.waitForSelector(".nb-paper .nb-curious");
  const results=await page.evaluate(async()=>{
   let count=0,overflow=[];
   {
    if(document.querySelector(".nb-types,.nb-edition"))throw Error("Unexpected edition picker");
    const list=[...document.querySelectorAll(".nb-index button")];
    const sheet=document.querySelector(".nb-paper");
    const size=[sheet.offsetWidth,sheet.offsetHeight];
    if(list.length<5)throw Error("Empty notebook");
    for(const btn of list){
      document.querySelector('.nb-index [data-leaf="'+btn.dataset.leaf+'"]').click();
      const paper=document.querySelector(".nb-paper");
      if(paper.querySelector("video,.lab,.fundamentals"))await new Promise(r=>setTimeout(r,15));
      if(paper.offsetWidth!==size[0]||paper.offsetHeight!==size[1])throw Error("Page changed size "+location.href);
      if(!paper.innerText.trim()||paper.innerText.includes("[object Object]"))throw Error(location.href);
      if(document.querySelector("#thread").scrollWidth>document.querySelector("#thread").clientWidth+2)overflow.push(location.href);
      count++;
    }
   }
   if(!document.querySelector(".revision-paper .rs-panel"))throw Error("Missing cheat sheet");
   return {count,overflow};
  });
  pages+=results.count;
  assert.deepEqual(results.overflow,[]);
  await page.click("[data-close-book]");
 }
 console.log("Rendered",pages,"pages in",ids.length,"subjects.",notes.length,"notes.",tools.tools.length,"tools.");
 await page.goto(base+"?view=library&book=java&section=order");
 await page.waitForSelector(".bill");
 const total=async expected=>assert.match(await page.innerText(".bill"),new RegExp("= "+expected+" cents$"));
 await total(1350);
 await page.selectOption('[name="size"]',"Large");
 await page.selectOption('[name="toppings"]',"2");
 await total(1800);
 await page.selectOption('[name="item"]',"Coke");
 await total(300);
 await page.selectOption('[name="payment"]',"Cash");
 await page.locator(".run-order input").press("End");
 assert.match(await page.innerText(".run-order [role=status]"),/Due on delivery/);
 await page.click('[data-class="Combo"]');
 assert.match(await page.innerText(".class-tree p"),/HAS-A/);
 await page.click(".nb-revise");
 assert.equal(await page.locator(".rs-panel").count(),4);
 await page.click(".nb-revise");
 await page.waitForSelector(".bill");
 await page.goto(base+"?view=library&book=java&section=dispatch");
 await page.check('input[name=prediction][value="1"]');
 await page.click("section.nb-curious > button");
 assert.match(await page.innerText("section.nb-curious [role=status]"),/Correct/);
 await page.getByRole("button",{name:"Next step",exact:true}).click();
 assert.match(await page.innerText(".memory"),/new Pizza/);
 await page.goto(base+"?view=library&book=java&edition=2&page=1");
 await page.waitForSelector(".revision-paper");
 assert(!page.url().includes("edition"));
 await page.goto(base+"?view=library&book=spring&section=connect");
 await page.click('.order-route [data-book=java]');
 await page.waitForSelector('.order-route [data-book=spring]');
 console.log("Price, payment, class tree, dispatch, revision and cross-topic navigation passed.");
 await page.goto(base+"?view=fundamentals&topic=loading");
 await page.waitForSelector(".lab-grid");
 for(const mode of ["Normal","async","defer","async defer","module"]){
   await page.locator(".lab > label select").selectOption({label:mode});
   await page.locator(".lab-controls button").first().click();
   assert.equal(await page.locator(".lab-controls button").first().innerText(),"Pause");
   await page.locator(".lab-controls button").first().click();
   await page.locator(".lab-controls input").press("End");
   assert.match(await page.locator(".lab-time").innerText(),mode==="Normal"?/returned null/:mode.includes("async")?/ran before Library/:/Success/);
   await page.locator(".lab-controls button").last().click();
 }
 for(const width of [320,768,1366]){
   await page.setViewportSize({width,height:820});
   await page.goto(base+"?view=library&book=web-basics&page=1");
   await page.waitForSelector(".nb-paper");
   const dimensions=()=>page.locator(".nb-paper").evaluate(el=>[el.offsetWidth,el.offsetHeight]);
   const original=await dimensions();
   await page.keyboard.press("ArrowRight");
   assert.equal(await page.locator(".nb-paper h2").innerText(),"CSS");
   assert.equal(await page.locator(".curl-stage").count(),0);
   await page.reload();
   await page.waitForSelector(".nb-paper");
   assert.equal(await page.inputValue(".nb-turn input"),"2");
   for(const number of [5,6]){
     await page.locator(".nb-turn input").fill(String(number));
     await page.locator(".nb-turn input").press("Enter");
     await page.waitForFunction(n=>new URL(location.href).searchParams.get("page")===String(n),number);
     assert.deepEqual(await dimensions(),original);
     await page.locator(".nb-paper details summary").first().click();
     assert.deepEqual(await dimensions(),original);
     assert(await page.locator(".nb-spread").evaluate(el=>{
       const rect=el.getBoundingClientRect(),arrow=el.querySelector(".nb-edges button").getBoundingClientRect();
       return Math.abs(arrow.top+arrow.height/2-rect.top-rect.height/2)<1;
     }));
   }
   await page.goto(base+"?view=library&book=java&section=sheet");
   await page.waitForSelector(".revision-paper");
   assert.deepEqual(await dimensions(),original);
   assert(await page.locator(".nb-paper").evaluate(el=>{el.scrollTop=el.scrollHeight;return el.scrollTop>0}));
   await page.click('[data-step="-1"]');
   assert.equal(await page.locator(".nb-paper").evaluate(el=>el.scrollTop),0);
   await page.goto(base+"?view=library&book=web-basics&page=2");
   await page.waitForSelector(".nb-paper");
   assert(await page.locator("#thread").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 }
 await page.setViewportSize({width:390,height:844});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send("Emulation.setTouchEmulationEnabled",{enabled:true});
 for(const [start,end,expected] of [[72,303,"HTML"],[303,72,"CSS"]]){
   const y=Math.floor((await page.locator(".nb-paper h2").boundingBox()).y+10);
   for(const [type,x] of [["touchStart",start],["touchMove",end],["touchEnd",null]])
     await cdp.send("Input.dispatchTouchEvent",{type,touchPoints:x?[{x,y}]:[]});
   await page.waitForFunction(title=>document.querySelector(".nb-paper h2")?.innerText===title,expected);
 }
 await cdp.send("Emulation.setTouchEmulationEnabled",{enabled:false});
 await page.setViewportSize({width:1366,height:850});
 await page.emulateMedia({reducedMotion:"no-preference"});
 for(const d of ["-1","1"]){
  await page.locator('[data-step="'+d+'"]').click();
  await page.waitForSelector(".curl-stage[inert]");
  assert.match(await page.innerText(".turn-label"),d==="1"?/1 → 2 \/ 23/:/1 ← 2 \/ 23/);
  await page.waitForSelector(".curl-stage",{state:"detached"});
 }
 await page.goto(base+"?view=brain");
 await page.waitForSelector(".tb-brain");
 assert.equal(await page.locator(".tb-tools [data-mode]").count(),2);
 await page.click('[data-mode="history"]');
 await page.waitForSelector(".tb-history");
 assert.deepEqual(errors,[]);
 console.log("Script timing, reduced motion, keyboard, 3D turns and map passed.");
}finally{await browser.close()}
