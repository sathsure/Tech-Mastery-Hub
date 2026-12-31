import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const base=process.env.TUTOR_URL||"http://127.0.0.1:8787/";
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1366,height:850},serviceWorkers:"block",reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  await page.addInitScript(()=>localStorage.setItem("tmh.skills.v1",JSON.stringify(["Java","SQL"])));
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const job=(title,tags)=>({company:"Example",title,tags,location:"Bengaluru, India",updated:"2026-01-01",url:"https://example.com/"+tags.length});
  const sample={sources:[{company:"Okta",time:Date.now()},{company:"Rubrik",failed:true,time:null}],
    vocabulary:[["Java"],["SQL"],["Python"],["JavaScript"]],
    jobs:[job("Web developer",["JavaScript"]),job("Backend developer",["Java","Python"]),job("Software engineer",["SQL","Java"])]};
  let offline=false;
  await page.route("**/career-jobs",route=>offline?route.fulfill({status:503}):route.fulfill({json:sample}));
  await page.goto(base+"#atlas/jobs");
  const atlas=page.frameLocator("#atlas-view iframe");
  const el=selector=>atlas.locator(selector);
  const fits=async()=>assert.ok(await el("html").evaluate(doc=>doc.scrollWidth<=doc.clientWidth+1));
  const scores=()=>el(".coverage").evaluateAll(nodes=>nodes.map(n=>+n.dataset.pct));
  await el(".ca-job").first().waitFor();
  assert.deepEqual(await scores(),[100,50,0]);
  await el("#jobQuery").fill("Java");
  assert.deepEqual(await scores(),[100,50]);
  await el("#jobQuery").fill("");
  await el("#jobFile").setInputFiles({name:"resume.txt",mimeType:"text/plain",buffer:Buffer.from("Python SQL")});
  await el("#jobOnly:checked").waitFor();
  assert.deepEqual(await scores(),[50,50]);
  await el("#jobCity").fill("Chennai");
  await el(".ca-empty").waitFor();
  await el("#jobCity").fill("");
  await el(".ca-boards summary").click();
  assert.equal(await el("#boardLinks a").count(),4);
  await el("#jobMeta summary").click();
  assert.match(await el("#jobMeta").innerText(),/Rubrik/);
  for(const width of [320,390,768,1366]){
    await page.setViewportSize({width,height:820});
    await fits();
  }
  await el('#jobs [data-tab="market"]').click();
  await el("#market.active").waitFor();
  await el("#marketTrack").selectOption("Artificial intelligence");
  assert.match(await el("#payBands").innerText(),/13.76/);
  await el("details:has(#myRates) summary").click();
  const inputs=el(".ca-inputs input");
  for(const [i,n] of ["20","5","1"].entries())await inputs.nth(i).fill(n);
  assert.match(await el("#myRates").innerText(),/25.0%.*20.0%/);
  await inputs.nth(1).fill("21");
  assert.match(await el("#myRates").innerText(),/fewest/);
  await el('#sectionLinks [data-tab="roles"]').click();
  await el("#moreRoles").click();
  assert.equal(await el("#roleGrid .role").count(),16);
  await el("#familyChips").selectOption("dev");
  await el("#roleGrid .role").first().click();
  const find=el("[data-find-jobs]").first();
  const term=await find.getAttribute("data-find-jobs");
  await find.click();
  assert.equal(await el("#jobQuery").inputValue(),term);
  offline=true;
  await page.reload();
  await el("#jobMeta").filter({hasText:"Could not load"}).waitFor();
  await el(".ca-boards summary").click();
  assert.equal(await el("#boardLinks a").count(),4);
  assert.deepEqual(errors,[]);
  console.log("Career Atlas passed profile import, ordering, filters, partial and offline feeds, pay and conversion charts, navigation and responsive layout.");
}finally{await browser.close()}
