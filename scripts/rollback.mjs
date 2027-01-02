// Use only with a trusted, built local checkout. No storage from a real profile.
import {chromium} from "playwright-core";
import {once} from "node:events";
import assert from "node:assert/strict";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

if(!process.argv[2])throw Error("Pass the built baseline directory");
process.env.TUTOR_ANSWER_MODE="repository";
process.env.TUTOR_PUBLIC="1";
const old=await import(pathToFileURL(resolve(process.argv[2],"ai/runtime/dist/api-server.js")));
const candidate=await import("../ai/runtime/dist/api-server.js");
const browser=await chromium.launch();
const page=await browser.newPage();
page.setDefaultTimeout(12000);
let port=0;
try{
  for(const app of [old,candidate,old]){
    const server=app.createTutorApiServer().listen(port,"127.0.0.1");
    await once(server,"listening");
    port=server.address().port;
    const base="http://127.0.0.1:"+port+"/";
    try{
      await page.goto(base+"?view=interview");
      await page.waitForSelector("#resume-panel");
      if(!await page.evaluate(()=>localStorage.getItem("tmh.skills.v1"))){
        await page.evaluate(()=>{
          localStorage.setItem("tmh.skills.v1",JSON.stringify(["Java"]));
          localStorage.setItem("tmh.reader.v3.java","3");
          localStorage.setItem("tmh.conversations.v1","[]");
        });
      }
      await page.goto(base+"?view=seminars&tab=references");
      await page.waitForSelector(".sv-watch");
      await page.goto(app===candidate?base+"?view=concepts&scenario=orders":base);
      if(app===candidate){
        await page.click("#files summary");
        await page.click("#save");
        assert.ok(await page.evaluate(()=>localStorage.getItem("tmh.lab.snapshot.v1")));
      }else await page.waitForSelector("#composer-home");
      assert.deepEqual(await page.evaluate(()=>["tmh.skills.v1","tmh.reader.v3.java","tmh.conversations.v1"].map(k=>localStorage.getItem(k))),['["Java"]',"3","[]"]);
      await page.goto("about:blank");
    }finally{
      server.closeAllConnections();
      await new Promise(done=>server.close(done));
    }
  }
  console.log("Baseline → candidate → baseline passed on the same origin.");
}finally{await browser.close();}
