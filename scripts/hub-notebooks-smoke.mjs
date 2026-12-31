import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {cases} from "../ai/web/notebook-cases.js";
import {guides} from "../ai/runtime/dist/guide-library.js";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL||"http://127.0.0.1:8787/";
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:860},serviceWorkers:"block"});
 const errors=[];
 page.on("pageerror",e=>{errors.push(e.message);console.log(e.message)});
 page.setDefaultTimeout(9000);
 await page.goto(base);
 await page.waitForSelector("#composer-home");
 assert.equal(await page.locator(".prompt-head,.beginner-route,.resume-shortcut").count(),0);
 await page.click("#hub-nav [data-page=brain]");
 await page.click(".brain-shelf [data-page=library]");
 await page.waitForSelector(".catalog-category");
 const ids=await page.locator(".catalog-category [data-book]").evaluateAll(a=>a.map(b=>b.dataset.book));
 assert.equal(new Set(ids).size,40);
 for(const id of ids){
   assert(cases[id],id);
   assert.equal(cases[id][0].length,guides.get(id).concepts.length,id);
   await page.locator('[data-book="'+id+'"]').last().evaluate(b=>b.click());
   await page.waitForFunction(id=>new URL(location.href).searchParams.get("book")===id,id);
   await page.evaluate(()=>{
    const root=document.querySelector("#book-reader");
    {
      if(root.querySelector(".nb-types,.nb-edition"))throw Error("Edition picker still visible");
      const count=root.querySelector(".nb-turn input").max;
      if(Number(count)<5)throw Error("Empty notebook "+location.href);
      for(const index of [1,Number(count)-1]){
        root.querySelector('[data-leaf="'+index+'"]').click();
        if(!root.querySelector(".nb-paper .md").textContent.trim()||root.querySelector(".nb-paper .md").innerText.includes("[object Object]"))throw Error("Missing page "+location.href);
      }
    }
   });
   await page.click("[data-close-book]");
 }
 console.log("Verified all 40 unified notebooks.");
 for(const width of [360,1280]){
   await page.setViewportSize({width,height:840});
   await page.goto(base+"?view=library&book=java&page=3");
   await page.waitForSelector(".nb-paper");
   await page.waitForTimeout(350);
   await page.screenshot({path:process.env.TEMP+"/reader"+width+".png"});
   assert(await page.locator("#thread").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await page.click(".nb-turn [data-step='1']");
   await page.reload();await page.waitForSelector(".nb-paper");
   assert.equal(await page.inputValue(".nb-turn input"),"4");
 }
 await page.goto(base+"?view=interview");
 await page.evaluate(()=>{
    window.testPrompts=[];
    speechSynthesis.speak=utterance=>{window.testPrompts.push(utterance.text);utterance.onend?.()};
 });
 await page.check("#read-questions");
 await page.click("#paste-toggle");
 await page.fill("#resume-text","Java, SQL, Spring Boot");
 await page.click("#read-skills");
 await page.click("#begin-interview");
 await page.waitForSelector(".round-prompt");
 assert.equal(await page.evaluate(()=>window.testPrompts.length),1);
 await page.fill("#input","During an outage I investigated database latency and chose an index because of the cost. I verified that latency dropped by 50%.");
 await page.click("#send");
 await page.locator(".round-prompt").nth(1).waitFor();
 assert.equal(await page.evaluate(()=>window.testPrompts.length),2);
 assert.equal(await page.locator(".scored-answer").count(),0);
 await page.locator('[data-ask="End the mock interview"]').last().click();
 await page.waitForSelector(".scored-answer");
 assert.match(await page.innerText("#thread"),/Behavioral review/);
 assert.doesNotMatch(await page.innerText("#thread"),/over 0 scored questions/);
 console.log("Verified interview review.");
 await page.goto(base+"atlas/welcome.html");
 await page.setInputFiles("#profileFile",{name:"test.txt",mimeType:"text/plain",buffer:Buffer.from("Asha Rao\nBackend Developer\n6 years of experience\nJava, SQL, Spring Boot")});
 await page.waitForFunction(()=>document.querySelector("#readStatus").textContent.includes("found"));
 assert.equal(await page.inputValue("#wName"),"Asha Rao");
 assert.equal(await page.inputValue("#wExp"),"6");
 assert.match(await page.innerText("#wSkills"),/Java/);
 if(!await page.inputValue("#wRole"))await page.selectOption("#wRole",{index:2});
 await page.click("#wNext");
 await page.waitForURL(/mypath/);
 await page.goto(base+"#atlas/overview");
 const atlas=page.frameLocator("#atlas-view iframe");
 await atlas.locator("#overview.active").waitFor();
 await atlas.locator("#sectionLinks [data-tab=pay]").evaluate(e=>e.click());
 await atlas.locator('[data-pt="world"]').click();
 assert.equal(await atlas.locator('[data-pt="offers"]').count(),0);
 assert.deepEqual(errors,[]);
 console.log("Verified résumé import, Atlas and pay pages.");
}finally{await browser.close()}
