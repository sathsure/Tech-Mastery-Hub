import {films} from "./guide-flow.js";
import {insights,reveal} from "./notebook-insights.js";
import {renderMarkdown,escapeHtml as esc} from "./render.js";
import {exampleFigure} from "./answer-visuals.js";
import {examples} from "./visual-examples.js";


export function gestures(thread,reader,paper,move){
 thread.onkeydown=e=>{
   if(reader.hidden||!reader.isConnected||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest("input,select,textarea,[contenteditable],pre,video,.lab")||!["ArrowLeft","ArrowRight"].includes(e.key))return;
   e.preventDefault();move(e.key==="ArrowRight"?1:-1);
 };
 let start,last;
 paper.addEventListener("touchstart",e=>{
   last=null;
   start=e.touches.length===1&&!e.target.closest("button,a,summary,input,select,pre,video,table,.lab")?e.touches[0]:null;
 },{passive:true});
 paper.addEventListener("touchcancel",()=>{start=last=null});
 paper.addEventListener("touchmove",e=>{
   if(!start||e.touches.length!==1)return;
   last=e.touches[0];
   if(e.cancelable&&Math.abs(last.clientX-start.clientX)>Math.abs(last.clientY-start.clientY)*1.6)e.preventDefault();
 },{passive:false});
 paper.addEventListener("touchend",e=>{
   if(!start||!getSelection().isCollapsed)return;
   const end=last||e.changedTouches[0];
   const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
   start=null;
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1);
 },{passive:true});
}
function lab(md,kind,value){
 const box=document.createElement("section");
 box.className="lab";
 md.append(box);
 import("./notebook-labs.js").then(m=>{if(box.isConnected)m[kind](box,value)}).catch(()=>{box.textContent="Reload this page to retry the interactive example."});
}
function appendCode(md,text){
 const fragment=document.createElement("div");
 md.append(fragment);
 renderMarkdown(fragment,text);
}
function clips(md,id){
 const demo=films[id];
 if(demo?.[2])appendCode(md,"~~~"+(id==="javascript"?"javascript":"sql")+"\n"+demo[2]+"\n~~~");
 if(demo)md.insertAdjacentHTML("beforeend",'<details><summary>Watch · '+demo[1]+'</summary><video controls muted playsinline preload="none" src="/app/'+demo[0]+'.mp4"></video></details>');
 if(id==="under-the-hood"){
   const fold=document.createElement("details");
   fold.innerHTML='<summary>Animate mark and sweep</summary><a href="https://commons.wikimedia.org/wiki/File:Animation_of_the_Naive_Mark_and_Sweep_Garbage_Collector_Algorithm.gif" target="_blank" rel="noopener">M17 · CC0 ↗</a>';
   fold.ontoggle=()=>{if(fold.open)fold.insertAdjacentHTML("beforeend",'<img src="/visuals/under-the-hood/mark-and-sweep-gc.gif" alt="The collector marks reachable objects and reclaims unmarked ones.">');else fold.querySelector("img")?.remove()};
   md.append(fold);
 }
}
export function enhance(md,p,id,active,pages){
 if(!active){
   md.insertAdjacentHTML("beforeend",reveal(insights[id]));
   if(["javascript","python"].includes(id))lab(md,"comparison",id==="python");
   const flow=pages.findIndex(c=>c.story);
   if(flow>0&&!p.links)md.querySelector(".nb-road").insertAdjacentHTML("beforeend",'<button data-leaf="'+flow+'">▷ '+esc(pages[flow].name)+'</button>');
   return;
 }
 if(p.story){
   if(p.journey){
     md.classList.add("fundamentals");
     const host=document.createElement("div");
     md.append(host);
     import("./fundamental-flows.js").then(m=>{if(host.isConnected)m.requestAnimation(host)});
   }else lab(md,"trace",p.story);
   if(!p.journey)clips(md,id);
   else md.insertAdjacentHTML("beforeend",'<a href="?view=seminars&amp;film=checkout&amp;part=1">Watch the checkout chapter ↗</a>');
   return;
 }
 if(p.note){
   md.classList.add("fundamentals");
   Promise.all([import("./fundamental-flows.js"),import("./concept-view.js")]).then(([a,b])=>{
     if(!md.isConnected)return;
     a.illustrateNote(md,p.note);
     b.showConcept(md,p.note);
   });
   if(["btree","pages","query-plan"].includes(p.note))md.insertAdjacentHTML("beforeend",'<a href="https://youtu.be/aZjYr87r1b8" target="_blank" rel="noopener">Abdul Bari · Indexing and B-trees ↗</a>');
 }
 if(id==="html" && (p.note==="loading"||/async|loading scripts/i.test(p.name)))lab(md,"scripts");
 if(p.group==="Common traps"||p.group==="Interview questions"){
   const fold=document.createElement("details");
   fold.innerHTML='<summary>'+(p.group==="Common traps"?"⚠ Find the mistake":"💡 Reveal a sample answer")+'</summary>';
   fold.append(...md.childNodes);md.append(fold);
 }
 if(!p.group){
   const example=p.text.split("> **Example**")[1];
   if(example){
     const original=md.querySelector("blockquote:last-child");
     if(original){
       const fold=document.createElement("details");
       fold.innerHTML="<summary>💡 How does this work in practice?</summary>";
       original.replaceWith(fold);fold.append(original);
     }
   }

 }
 if(examples.has(p.name)&&!md.querySelector(".lesson-visual")){
   md.querySelector(".lv-inline")?.remove();
   md.append(exampleFigure(p.name));
 }
 if(p.followUp){
   const extra=document.createElement("details");
   extra.className="nb-curious";
   const title=document.createElement("summary");
   title.textContent="🤔 "+p.followUp.question.replaceAll("\x60","");
   extra.append(title);
   appendCode(extra,p.followUp.answer);
   md.append(extra);
 }
 if(p.tool){
   const code=commands[p.name.split(",")[0]];
   if(code)appendCode(md,"~~~sh\n"+code[0]+"\n~~~\n"+code[1]);
 }
}
const commands={
 Docker:["docker image ls\nkubectl get pods","Compare local images with running workloads in your selected Kubernetes namespace."],
 DNS:["nslookup example.com","Read the addresses returned by your configured resolver."],
 HTTP:["curl -I https://example.com","Inspect the status and headers from a HEAD request."],
 Maven:["mvn test","Run the test phase from the directory containing pom.xml."],
 Terraform:["terraform plan","Review proposed changes from an initialized workspace before applying anything."],
 Redis:["redis-cli TTL cart:42","A positive value gives the remaining seconds. −1 means no expiry and −2 means the key is absent."],
 JFR:["jcmd -l","Find the Java process ID before starting a recording."],
 MariaDB:["mariadb --version","Check the local client version. The server version can differ."],
 NGINX:["nginx -t","Validate configuration before reloading the server."],
 GitHub:["git remote -v","Check where this repository fetches and pushes changes."]
};