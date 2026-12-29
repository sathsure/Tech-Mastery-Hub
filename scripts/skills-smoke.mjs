// Run with the local tutor up and playwright-core on NODE_PATH.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { tools } from "../ai/web/brain-data.js";
import { providers, services, servicesFor, sharedJobs } from "../ai/web/cloud-catalog.js";
import { classifySkills, profileKey, skillId } from "../ai/web/skill-profile.js";

const colors={known:"#16A34A",related:"#2563EB",recommended:"#9333EA",alternative:"#EA580C",unrelated:"#9CA3AF"};
for(const t of tools.values()) assert.equal(skillId(t.name),t.id);
const stack=classifySkills(["Java","Spring Boot","Angular"]);
for(const id of ["ts","js","html","css"]) assert.equal(stack.get(id).key,"related");
for(const id of ["micro","docker","k8s"]) assert.equal(stack.get(id).key,"recommended");
for(const id of ["react","vue"]) assert.equal(stack.get(id).key,"alternative");
assert.equal(classifySkills(["Angular","React"]).get("react").key,"known");
assert.equal(classifySkills(["AWS"]).get("eks").key,"related");
assert.equal(classifySkills(["Amazon S3"]).get("azblob").key,"alternative");
assert.equal(classifySkills(["Kubernetes"]).get("helm").key,"recommended");
assert.equal(classifySkills(["AWS EC2"]).get("aws").key,"related");

const base=process.env.TUTOR_URL || "http://127.0.0.1:8787/";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1366,height:825}});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  const click=selector=>page.locator(selector).click();
  const wait=selector=>page.waitForSelector(selector);
  const stored=()=>page.evaluate(key=>localStorage.getItem(key),profileKey);
  const open=async params=>{
    await page.goto(base+"?view=brain&"+params);
    await wait(".tb-stage");
  };
  const fits=async()=>{
    const issues=await page.evaluate(()=>[...document.querySelectorAll("body,#thread,.tb-stage,.tech-brain,.tb-catalog,.tb-cloud-matrix,#resume-panel,.tb-receipt")]
      .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.id));
    assert.deepEqual(issues,[],page.url());
  };
  await open("tool=jms");
  assert.doesNotMatch(await page.innerText(".tb-receipt"),/Try it/);
  assert.equal(await page.locator(".skill-dot").count(),0);
  await click(".tb-edit");
  await wait("#resume-panel");
  const detected=await page.evaluate(async()=>{
    const {detectSkills}=await import("/app/resume.js");
    const {profileCatalog}=await import("/app/skill-profile.js");
    const {fetchCatalog}=await import("/app/api.js");
    return detectSkills("Spring Boot, EC2, S3, AngularJS, Node.js",profileCatalog((await fetchCatalog()).interviewSkills),true);
  });
  assert.deepEqual(detected,["Spring Boot","AWS EC2","Amazon S3","AngularJS","Node.js"]);
  await page.setInputFiles("#resume-file",{name:"example.txt",mimeType:"text/plain",
    buffer:Buffer.from("PrivateExample@email.invalid Java, Spring Boot, Angular, SQL, JUnit, Git, React")});
  await wait("#profile-tags [data-remove-known=React]");
  await click("#profile-tags [data-remove-known=React]");
  await page.fill("#profile-input","Helm");
  await click("#profile-add");
  await page.fill("#profile-input","Jenkins, Redis");
  assert.equal(await stored(),null);
  await page.getByRole("button",{name:"Submit",exact:true}).click();
  assert.deepEqual(JSON.parse(await stored()).sort((a,b)=>a.localeCompare(b)),["Java","Spring Boot","Angular","SQL","JUnit","Git","Helm","Jenkins","Redis"].sort((a,b)=>a.localeCompare(b)));
  assert.equal(await page.locator("#profile-result .skill-dot:visible").count(),5);
  for(const [level,hex] of Object.entries(colors)){
    const dot=page.locator("#profile-result [data-level="+level+"]");
    assert.equal(await dot.evaluate(el=>el.style.getPropertyValue("--dot")),hex);
  }
  await wait("#resume-tags [data-skill=Angular] .skill-dot[data-level=known]");
  assert.equal(await page.locator("#resume-tags [aria-pressed=true]").count(),7);
  await click('[data-section="shortcuts"] summary');
  await wait("#topic-list [data-page=java] [data-level=known]");
  await click("#profile-link");
  await wait(".tb-stage");
  await page.reload();
  await wait(".brain-dot");
  assert.equal(await page.getAttribute(".brain-dot[data-tool=java] circle:last-child","fill"),colors.known);
  await click(".tb-tools [data-mode=all]");
  const dots=await page.locator(".tb-index .tb-chip > .skill-dot").evaluateAll(nodes=>Object.fromEntries(nodes.map(el=>[el.parentElement.dataset.tool,[el.dataset.level,el.style.getPropertyValue("--dot")]])));
  assert.equal(Object.keys(dots).length,tools.size);
  for(const [level,ids] of Object.entries({known:["java","boot","angular","helm"],related:["js","ts","html","css"],recommended:["micro","docker","k8s"],alternative:["react","vue"],unrelated:["ocr"]})) {
    for(const id of ids) assert.deepEqual(dots[id],[level,colors[level]],id);
  }
  await click("[data-filter-skill=recommended]");
  assert.match(await page.innerText(".tb-directory [data-tool=k8s]"),/Java.*Angular/);
  await click(".tb-directory [data-tool=k8s]");
  await wait(".tb-graph [data-tool=docker]");
  await click(".tb-overline [data-pair]");
  assert.match(await page.innerText(".tb-steps"),/builds images usable by/);
  await click("[data-delivery=preload]");
  await wait(".tb-demo-body [data-tool=containerd]");
  assert.match(await page.innerText(".tb-demo-body"),/Never/);
  await click("[data-delivery=registry]");
  await wait(".tb-demo-body [data-tool=registry]");
  await fits();
  await click("#hub-nav [data-page=library]");
  await click(".catalog-category summary:has-text('Frontend')");
  await wait(".catalog-grid [data-overview=angular] [data-level=known]");
  await wait(".catalog-grid [data-overview=typescript] [data-level=related]");
  await open("group=cloud");
  assert.equal(await page.locator(".tb-providers button").count(),providers.size);
  assert.equal(await page.locator(".tb-catalog [data-tool=ec2]").count(),0);
  await click(".tb-catalog [data-tool=helm]");
  assert.match(await page.innerText(".tb-graph .tb-selected"),/Package manager/);
  for (const key of providers.keys()) {
    await open("tool="+key);
    const cards=await page.locator(".tb-catalog button").evaluateAll(nodes=>nodes.map(n=>n.dataset.tool));
    assert.deepEqual(cards.sort((a,b)=>a.localeCompare(b)),servicesFor(key).sort((a,b)=>a.localeCompare(b)));
    assert.ok(cards.every(id=>services.get(id).provider===key));
    await fits();
  }
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(()=>document.documentElement.setAttribute("data-theme","dark"));
  await click(".tb-providers [data-tool=aws]");
  await fits();
  await click(".tb-catalog [data-tool=s3]");
  await wait(".tb-crumbs [data-tool=aws]");
  await fits();
  await click(".tb-crumbs [data-tool=aws]");
  await click(".tb-overline [data-pair]");
  await page.selectOption("[data-select=to]","gcp");
  await wait(".tb-cloud-matrix [data-tool=gcs]");
  assert.equal(await page.locator(".tb-cloud-row").count(),sharedJobs("aws","gcp").length);
  await fits();
  await open("mode=compare&from=k8s&to=docker");
  await click("[data-delivery=preload]");
  await fits();
  await click(".tb-edit");
  await wait("#reset-profile");
  await fits();
  await click("#reset-profile");
  await click("#save-profile");
  assert.equal(await stored(),null);
  await page.setInputFiles("#resume-file",{name:"stack.txt",mimeType:"text/plain",buffer:Buffer.from("Angular, Java, Spring Boot")});
  await wait("#profile-tags [data-remove-known=Angular]");
  await page.selectOption("#skill-picker",{label:"Jenkins"});
  await page.fill("#profile-input","Helm");
  await page.getByRole("button",{name:"Submit",exact:true}).click();
  assert.equal(await page.locator("#profile-result .skill-dot:visible").count(),5);
  assert.deepEqual(JSON.parse(await stored()).sort((a,b)=>a.localeCompare(b)),["Angular","Java","Spring Boot","Helm","Jenkins"].sort((a,b)=>a.localeCompare(b)));
  await fits();
  await click("#profile-result a:has([data-level=recommended])");
  await wait(".tb-directory [data-tool=docker] [data-level=recommended]");
  await click(".tb-edit");
  await wait("#reset-profile");
  await click("#reset-profile");
  await click("#save-profile");
  assert.equal(await stored(),null);
  await open("tool=java");
  assert.equal(await page.locator(".skill-dot").count(),0);
  assert.deepEqual(errors,[]);
  console.log("Passed résumé review, saved skills, colors, navigation, service catalogs, image delivery, clear and phone layouts.");
} finally {await browser.close();}
