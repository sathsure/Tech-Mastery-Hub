import {foodPages,teachFood} from "./food-order.js";
import {drawSheet,connect} from "./revision.js";
import {stories} from "./guide-stories.js";
import {escapeHtml as esc,icon,renderMarkdown} from "./render.js";
import {illustrateConcept} from "./answer-visuals.js";
import {cases} from "./notebook-cases.js";
import {fetchGuide} from "./api.js";
import {connections,ecosystem} from "./connections.js";
import {sources,chapters,noteBook} from "./notebook-sources.js";
import {prepareTurn,primeTurn} from "./page-curl.js";
import {enhance,gestures} from "./notebook-page.js";
import {blocks} from "./course.js";

const prerequisites={css:["html"],javascript:["html"],typescript:["javascript"],angular:["typescript","html"],react:["javascript"],rxjs:["javascript"],"web-vitals":["html","css"],spring:["java"],"spring-cloud":["spring","microservices"],"spring-security":["spring","security"],nodejs:["javascript"],"rest-api":["networking"],microservices:["rest-api"],"data-engineering":["database/sql"],caching:["database/sql"],messaging:["networking"],ai:["python"],"system-design":["networking","database/sql"],"web-architecture":["html","networking"],"design-patterns":["java"],security:["networking"],dsa:["python"],devops:["git","linux"],aws:["networking"],terraform:["aws"],observability:["devops"],leadership:["agile"]};
const levels=["","Beginner","Intermediate","Advanced","Expert","Architecture & leadership"];
const docs={java:"https://www.oracle.com/java/technologies/java-se-support-roadmap.html",spring:"https://docs.spring.io/spring-boot/system-requirements.html",angular:"https://angular.dev/reference/versions",react:"https://react.dev/learn",python:"https://docs.python.org/3/tutorial/",javascript:"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",salary:"https://www.incometax.gov.in/iec/foportal/",aws:"https://docs.aws.amazon.com/",typescript:"https://www.typescriptlang.org/docs/",terraform:"https://developer.hashicorp.com/terraform/docs",rxjs:"https://rxjs.dev/guide/overview",nodejs:"https://nodejs.org/en/learn",git:"https://git-scm.com/book/en/v2",security:"https://owasp.org/www-project-top-ten/"};
function volumes(topic,data,extras){
  const [codes,related,problem,diagnose,choice,verify]=cases[topic.id];
  const all=blocks(data.sheet).map((c,i)=>({...c,level:+codes[i]||2})).sort((a,b)=>a.level-b.level);
  const page=(name,text,level,group)=>({name,text,level,group});
  const traps=blocks(data.traps).map(c=>({...c,group:"Common traps",level:3}));
  const changes=(data.changes||[]).map(c=>({...c,level:3,group:"Before and after"}));
  const compare=blocks(data.vs).map(c=>({...c,level:2,group:"Key distinctions"}));
  const examples=blocks(data.snippets).map(c=>({...c,level:2,group:"Code examples"}));
  const releaseNotes={
    java:["Choosing a Java runtime","Check the Java release used to compile the app and the runtime in its deployment image. A newer class file can fail on an older JVM. Language support and vendor support are separate decisions.\n\n**Example** A team can run a Java 17 build on a compatible Java 21 runtime after testing dependencies. Recompiling for Java 21 may prevent a rollback to Java 17."],
    spring:["Check the framework baseline","Spring Boot 4.0 requires at least Java 17. Check the exact patch release’s supported Java range and servlet container before upgrading.\n\n**Migration check** Align the build toolchain, CI image and production runtime. Test startup and one real HTTP request."],
    angular:["Upgrade the toolchain together","Check the Angular compatibility table for your release. It lists supported Node.js, TypeScript and RxJS combinations.\n\n**Example** Compare the output of ng version on the developer machine and CI before changing a compiler flag."],
    salary:["Reading Indian payroll by year","For pay earned from April 2026 through March 2027, use tax year 2026–27. Keep earlier periods separate. Compare the old and new regimes using the applicable year’s official rules and your actual eligibility.\n\n**Example** Ask payroll which regime and proofs were used for withholding. Separate statutory deductions from employer-specific insurance and variable pay. Verify current rules on the Income Tax portal before acting."]
  }[topic.id];
  const context=releaseNotes?[page(releaseNotes[0],releaseNotes[1],3,"Compatibility and context")]:[];
  const situation=page(problem,"**Investigate** "+diagnose+"\n\n**Decision and trade-off** "+choice+"\n\n**Verify the outcome** "+verify,5,"Decision workshop");
  const story=stories[topic.id];
  const flow={...page(story.title,"Explore each step of this example.",2,"Worked example"),story};
  const practice=(data.practice||[]).map(q=>({...q,level:q.solution?3:2,group:"Interview questions"}));
  const terms=connections[topic.id]?.dependencies||[];
  const definitions=terms.length?terms.map(([n,t])=>"**"+n+"** — "+t):(ecosystem[topic.id]||[]).flatMap((n,i,a)=>i%2?[]:["**"+n+"** — "+a[i+1]]);
  const details=chapters(topic.id,extras);
  const info=connections[topic.id];
  if(info?.mix)compare.push(page(...info.mix,2,"Key distinctions"));
  if(info?.trap)traps.push(page(...info.trap,3,"Common traps"));
  // Reuse the authored follow-ups only when the complete concept name matches.
  const normalize=text=>text.toLowerCase().replace(/[^a-z0-9+#]+/g," ").trim();
  const questions=[...(data.oneliners||"").matchAll(/^\d+\. \*\*(.+?)\*\* — (.+)$/gm)];
  for(const c of all){
    const key=normalize(c.name);
    if(key.length<3)continue;
    const pair=questions.find(([,q])=>(" "+normalize(q)+" ").includes(" "+key+" "));
    if(pair)c.followUp={question:pair[1],answer:pair[2]};
  }
  const revision=data.oneliners?[page("Quick answers",data.oneliners,2,"Revision")]:[];
  const glossary=definitions.length?[page("Terms and dependencies",definitions.join("\n\n"),2,"Glossary")]:[];
  const original=[...all,flow,...details,...context,...compare,...changes,...glossary,situation];
  const cover=page(topic.label,connections[topic.id]?.intro||topic.description||problem,1,"Start here");
  const sheet={...page("Interview cheat sheet","Rapid revision",2,"Revision"),sheet:true,terms,problem,diagnose,choice,verify};
  const core=all.slice();
  if(topic.id==="java"){
    const old=core.filter(c=>/^(Encapsulation,|Overloading and)/.test(c.name));
    old.forEach(c=>core.splice(core.indexOf(c),1));
    core.splice(1,0,...foodPages);
  }
  const bridge={...page("Connecting the dots",problem,3,"In practice"),bridge:true};
  const pages=[cover,...core,flow,...details,...glossary,...examples,...compare,...context,...changes,...traps,bridge,...practice,...revision,sheet];
  // Map former edition URLs and saved positions to shared pages by identity.
  const legacy=[
    [cover,...original],
    [cover,bridge,flow,flow,...all,...examples,...traps,situation],
    [sheet,...all,...revision,...context,...practice,flow,...traps,situation,sheet,sheet]
  ];
  function locate(kind,index){
    const target=legacy[kind]?.[index]||cover;
    if(target===situation)return pages.indexOf(bridge);
    if(pages.includes(target))return pages.indexOf(target);
    return pages.findIndex(c=>c.oop===(target.name.startsWith("Overloading")?"overload":"state"));
  }
  return {pages,original,locate};
}
// This short reader reuses canonical pages. It has its own bookmark.
function webHandbook(html,css){
 const pick=(id,items)=>items.filter(p=>!p.group||p.story||p.group==="Decision workshop"||
   ["Block vs inline vs inline-block","Flexbox vs Grid","Transition vs animation"].includes(p.name)).map(p=>({...p,subject:id}));
 const contents=[...pick("html",html),...pick("css",css)];
 const cover=(id,text,links)=>({name:id.toUpperCase(),subject:id,group:"Web foundations",level:1,text,
  links:links.map(([label,name])=>[label,contents.findIndex(p=>p.name===name)+2])});
 return [
  cover("html","The structure of web pages: elements, semantics, forms and accessibility.",[["Document structure","Document structure"],["Semantic HTML","Semantic HTML"],["Forms and validation","Forms and validation"]]),
  cover("css","Cascading Style Sheets: layout, selectors, box model, and responsiveness.",[["CSS Syntax & Selectors","Selectors"],["Box Model","The box model"],["Flexbox & Grid","Flexbox vs Grid"]]),
  ...contents
 ];
}
export function mountNotebooks(thread,catalog){
 const shelf=thread.querySelector("#book-shelf");
 if(!shelf)return;
 const reader=thread.querySelector("#book-reader");
 const titles=new Map(catalog.topics.map(t=>[t.id,t]));
 let request=0;
 async function open(id,format,number,note,journey,toolName,section){
  const key="tmh.reader.v3."+id;
  const overview=id==="web-basics";
  if(!overview&&(!Object.hasOwn(cases,id)||!titles.has(id)))return;
  const serial=++request,topic=overview?{id,label:"Web foundations"}:titles.get(id);
  shelf.hidden=true;reader.hidden=false;reader.innerHTML='<p role="status">Opening notebook…</p>';
  let data,extras;
  try {[data,extras]=await Promise.all([overview?Promise.all(["html","css"].map(fetchGuide)):fetchGuide(id),sources()])}catch{if(request!==serial)return;reader.innerHTML='<button data-close-book>Back to notebooks</button><p>Could not load this notebook. Please reopen it.</p>';return}
  if(serial!==request||!reader.isConnected)return;
  const book=overview?{pages:webHandbook(...data.map((d,i)=>volumes(titles.get(i?"css":"html"),d,extras).original))}:volumes(topic,data,extras);
  const {pages}=book;
  if(!overview&&format!==undefined)number=book.locate(format,number??0);
  if(number===undefined)try{
    const current=localStorage.getItem(key);
    const old="tmh.reader.v2."+id+".",kind=Number(localStorage.getItem(old+"edition"));
    const leaf=Number(localStorage.getItem(old+kind));
    number=current!==null?Number(current):overview?leaf:book.locate(kind,leaf);
  }catch{number=0}
  let active,returnPage=0,level=0,query="";
  reader.innerHTML=`<div class="nb-bar"><button data-close-book>${icon("back")} Notebooks</button><strong>${esc(topic.label)}</strong>
${overview?"":'<button class="nb-revise" data-leaf="'+(pages.length-1)+'">'+icon("book")+' Cheat sheet</button>'}</div>
    <div class="nb-layout"><details class="nb-toc" ${innerWidth>780?"open":""}><summary>Contents</summary>
    <input type="search" aria-label="Search this notebook" placeholder="Find a concept"><select aria-label="Difficulty"><option value="0">All levels</option>${levels.slice(1).map((v,i)=>`<option value="${i+1}">L${i+1} · ${v}</option>`).join("")}</select>
    <div class="nb-index"></div></details><section class="nb-reading">
    <div class="nb-turn"><label>Page <input type="number" min="1" aria-label="Page number"> / <span></span></label>
      <div class="nb-spread"><article class="nb-paper" tabindex="0" aria-label="Notebook page"></article>
      <div class="nb-edges"><button data-step="-1" aria-label="Previous page">${icon("back")}</button><button data-step="1" aria-label="Next page">${icon("arrow")}</button></div></div>
    </div><div class="nb-related"></div></section></div>`;
  const find=s=>reader.querySelector(s),paper=find(".nb-paper");
  find(".nb-edges").onpointerdown=e=>{
    if(e.isPrimary&&e.button===0&&e.target.closest("button:enabled"))primeTurn(paper);
  };
  function contents(){
    const list=find(".nb-index");
    let group="";
    list.innerHTML=pages.map(({name,text,level:l,group:g},i)=>{
      if(i&&((level&&level!==l)||!String(name+" "+text).toLowerCase().includes(query)))return "";
      const label=g||levels[l],heading=label===group?"":`<b>${esc(label)}</b>`;
      group=label;
      return heading+`<button data-leaf="${i}" aria-current="${i===active}"><small>${i+1}</small>${esc(name)}</button>`;
    }).join("");
    if(list.querySelectorAll("button").length===1)list.insertAdjacentHTML("beforeend","<p>No matching pages</p>");
  }
  function turn(index,focus=true){
    const old=active;
    active=Math.max(0,Math.min(pages.length-1,Math.floor(index)||0));
    const animate=prepareTurn(paper,focus?old:undefined,active);
    paper.scrollTop=0;
    paper.scrollLeft=0;
    const p=pages[active];
    try{localStorage.setItem(key,active)}catch{}
    find(".nb-turn input").value=active+1;find(".nb-turn input").max=pages.length;find(".nb-turn label span").textContent=pages.length;
    find("[data-step='-1']").disabled=!active;find("[data-step='1']").disabled=active===pages.length-1;
    const subject=p.subject||id;
    if(!overview){
      if(p.sheet&&old!==undefined&&old!==active)returnPage=old;
      const action=find(".nb-revise");
      action.dataset.leaf=p.sheet?returnPage:pages.length-1;
      action.innerHTML=p.sheet?icon("back")+" Page "+(returnPage+1):icon("book")+" Cheat sheet";
    }
    paper.classList.toggle("revision-paper",!!p.sheet);
    paper.innerHTML=`<header>${esc(titles.get(subject).label)} · ${active+1} / ${pages.length}</header><small>${active&&!p.links?"L"+p.level+" · "+levels[p.level]:"Technical handbook"}</small><h2>${esc(p.name)}</h2><div class="md"></div>`;
    const md=paper.querySelector(".md");
    renderMarkdown(md,p.text||"");
    if(p.report?.url?.startsWith("https://"))md.insertAdjacentHTML("beforeend",'<a class="guide-source" target="_blank" rel="noopener" href="'+esc(p.report.url)+'">'+esc(p.report.company)+' candidate report ↗</a>');

    if(p.links){
      md.insertAdjacentHTML("beforeend",'<div class="nb-road">'+p.links.map(([label,leaf],i)=>'<button data-leaf="'+leaf+'">'+(i+1)+' · '+esc(label)+'</button>').join("")+"</div>");
    }else if(!active){
      md.insertAdjacentHTML("beforeend",`<div class="nb-road">${pages.slice(1,4).map((v,i)=>`<button data-leaf="${i+1}">${i+1} · ${esc(v.name)}</button>`).join("")}</div>`);
      const prereqs=prerequisites[id]||[];
      if(prereqs.length)md.insertAdjacentHTML("beforeend",'<p>Useful background</p>'+prereqs.map(k=>'<button data-book="'+k+'">'+esc(titles.get(k).label)+'</button>').join(""));
    }else if(!p.note&&!p.story)illustrateConcept(md,p.name);
    if(p.sheet)drawSheet(md,subject,topic.label,p,pages);
    else if(p.bridge)connect(md,subject,pages);
    else if(p.oop)teachFood(md,p,pages);
    else enhance(md,p,subject,p.links?0:active,pages);
    find(".nb-related").innerHTML="Related reading "+cases[subject][1].split(" ").map(k=>`<button data-book="${k}">${esc(titles.get(k)?.label||k)}</button>`).join("")+(docs[subject]?`<a href="${docs[subject]}" target="_blank" rel="noopener">Official reference ↗</a>`:"");
    if(focus){
      find('.nb-index [aria-current="true"]')?.setAttribute("aria-current","false");
      find('.nb-index [data-leaf="'+active+'"]')?.setAttribute("aria-current","true");
    }else contents();
    const url=new URL(location.href);url.searchParams.set("book",id);url.searchParams.delete("edition");url.searchParams.delete("section");url.searchParams.set("page",active+1);
    url.searchParams.delete("toolName");url.searchParams.delete("note");url.searchParams.delete("journey");history.replaceState(history.state,"",url);
    if(focus){
      if(innerWidth<=780)find(".nb-toc").open=false;
      paper.focus({preventScroll:true});
      const top=find(".nb-turn").getBoundingClientRect().top-thread.getBoundingClientRect().top;
      if(top<0||top>thread.clientHeight*.37)find(".nb-turn").scrollIntoView({block:"start"});
      animate?.();
    }
  }
  find(".nb-toc input").oninput=e=>{query=e.target.value.trim().toLowerCase();contents()};
  find(".nb-toc select").onchange=e=>{level=+e.target.value;contents()};
  find(".nb-turn input").onchange=e=>turn(+e.target.value-1);
  reader.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.hasAttribute("data-leaf"))turn(+b.dataset.leaf);
    if(b.hasAttribute("data-step"))turn(active+Number(b.dataset.step));
  };
  gestures(thread,reader,paper,d=>turn(active+d));
  if(note||journey||toolName){
    number=pages.findIndex(p=>note?p.note===note:toolName?p.tool&&p.name===toolName:p.journey);
  }

  if(section&&!overview){
    number=pages.findIndex(p=>section==="sheet"?p.sheet:section==="connect"?p.bridge:p.oop===section);
  }
  turn(number,false);thread.scrollTop=0;
 }
 const root=shelf.parentElement;
 root.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.book)open(b.dataset.book,undefined,undefined,null,null,null,b.hasAttribute("data-connect")?"connect":null);
    if(b.hasAttribute("data-close-book")){
      request++;reader.hidden=true;shelf.hidden=false;thread.scrollTop=0;
      history.replaceState(history.state,"","?view=library");shelf.querySelector("input").focus();
    }
 };
 const params=new URLSearchParams(location.search),note=params.get("note");
 const book=noteBook.get(note)||params.get("book");
 if(book)open(book,params.has("edition")?+params.get("edition"):undefined,params.has("page")?+params.get("page")-1:undefined,note,params.get("journey"),params.get("toolName"),params.get("section"));
}
