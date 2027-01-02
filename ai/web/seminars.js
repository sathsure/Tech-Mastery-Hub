import { films as source } from "./seminar-data.js";
import { present, sourceAt } from "./presentations.js";
import { folders, notes } from "./chapter-notes.js";
import { workbook, bindWorkbook } from "./chapter-workbook.js";
import { terms } from "./chapter-terms.js";
import { timings } from "./seminar-timings.js";
import { escapeHtml as esc, icon } from "./render.js";
import { mountPlayer } from "./video-player.js";
const catalog=source.map(present);
const films=folders.flatMap(([, ,ids])=>ids.map(id=>catalog.find(film=>film.id===id)));
export function chapterResults(query){
  if(query.length<3)return "";
  const matches=films.map(film=>{
    const {id,title,question}=film;
    const glossary=film.origin.map(i=>termAt(film,i)).join(" ");
    const parts=[title,question,glossary,notes[id].packages,notes[id].idea,film.scenes.map(s=>s[0]).join(" ")];
    return {id,title,rank:parts.findIndex(text=>text.toLowerCase().includes(query))};
  }).filter(f=>f.rank>=0).sort((a,b)=>a.rank-b.rank).slice(0,3);
  if(!matches.length)return "";
  return `<section><h3>Video chapters</h3><div class="catalog-grid">${matches.map(({id,title})=>
    `<button data-page="seminars" data-course="${id}">${esc(title)}${icon("play")}</button>`).join("")}</div></section>`;
}

const paths = [
  ["Inside the browser", [
    ["8aGhZQkoFbQ","Philip Roberts / JSConf EU","How the event loop works","See why a click waits until the current JavaScript finishes.",1612,"loop"],
    ["SmE4OwHztCc","Ryan Seddon / JSConf EU","How a browser renders a website","Follow HTML and CSS from the first request to pixels on screen.",1774,"window"]
  ], "globe", "iris"],
  ["DNS, TCP and TLS", [
    ["mpQZVYPuDGU","PowerCert Animated Videos","How DNS finds a server","Follow a lookup from the resolver to the root, domain and authoritative servers. Which one has the address?",364,"network"],
    ["JFch3ctY6nE","Practical Networking","TCP in 12 ideas","Trace sequence numbers and acknowledgments to see how a receiver puts data in order.",2645,"exchange"],
    ["86cQJ0MMses","Computerphile","How the TLS handshake works","See how the browser checks the server's identity and agrees on keys for a private conversation.",1019,"loop"]
  ], "network", "blue"],
  ["Java and memory", [
    ["dZh68SpsgoI","Cloud X Berry","Object-oriented programming in pictures","Connect objects, classes and inheritance to the way a program models everyday things.",1093,"layers"],
    ["450maTzSIvA","Guru99","Stack, heap and object references","Follow a variable and the object it points to. What happens to each when a method returns?",134,"layers"],
    ["SAk-6gVkio0","Computerphile","How CPU caches work","See why fetching nearby data can be faster than looking up scattered values in memory.",2093,"chip"],
    ["JLFjY6Ixct8","Douglas Hawkins / Devoxx","Inside the JVM","Follow Java bytecode into the virtual machine and see how frequently used code becomes machine instructions.",2890,"window"]
  ], "coffee", "amber"],
  ["Processes and concurrency", [
    ["IKG1P4rgm54","CodeVault","Processes and threads","Watch two workers change a variable in a C program. See when they share memory and when each gets a separate copy.",630,"network"],
    ["mTGdtC9f4EU","Jakob Jenkov","Java concurrency and multithreading","Follow work across Java threads. Compare taking turns on one CPU core with running in parallel on multiple cores.",872,"exchange"]
  ], "branch", "mint"],
  ["Spring Boot and sign-in", [
    ["jDchAEHIht0","Brian Clozel and Stéphane Nicoll / Spring","How Spring Boot chooses its configuration","Trace how dependencies and existing beans affect startup. Follow the decisions in this older workshop. Setup details have changed.",5437,"layers"],
    ["996OiexHze0","Nate Barbettini / Okta","OAuth 2.0 and OpenID Connect","Separate signing in from granting access. For implementation, see the course chapter on authorization code with PKCE. The implicit flow shown here is dated.",3737,"loop"]
  ], "leaf", "green"],
  ["Database internals", [
    ["aZjYr87r1b8","Abdul Bari","How B-trees and B+ trees speed up indexing","Start with records on disk. See why one index page holds many keys and how that reduces the number of pages a lookup reads.",2381,"network"],
    ["pomxJOFVcQs","Hussein Nasser","ACID transactions by example","Follow two transactions that touch the same data. See how partial writes and competing updates can produce surprising results.",2563,"layers"]
  ], "database", "blue"],
  ["Distributed systems", [
    ["K0Ta65OqQkY","Gaurav Sen","How load balancing works","Follow one request as the balancer chooses a server. What changes when one server is slow?",830,"network"],
    ["txlSrGVCK18","Chris Richardson / InfoQ","How sagas keep services consistent","Compare commands with events. Who knows which step to undo when an order fails?",2963,"exchange"]
  ], "layers", "iris"]
];
const time = seconds=>Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
const duration = id=>Math.round(timings[id].frames/timings[id].fps);
const drawings={
  loop:'<path d="M46 50a24 24 0 1 1 44-18M90 20v13H77M86 51a24 24 0 0 1-34 6"/><path d="M56 31h18m-18 9h12m-12 9h18"/><circle cx="87" cy="50" r="4" fill="white"/>',
  window:'<rect x="35" y="16" width="64" height="46" rx="6"/><path d="M35 28h64M43 22h1m6 0h1m7 0h1M46 37h16v16H46zM70 38h17M70 45h11M70 52h15"/>',
  layers:'<path d="M66 12l33 16-33 16-33-16zM33 39l33 16 33-16M33 50l33 16 33-16"/>',
  network:'<path d="M66 29v10H37v12m29-12h29v12m-29-12v12"/><rect x="52" y="13" width="28" height="16" rx="4"/>'+[37,66,95].map(x=>'<circle cx="'+x+'" cy="57" r="7"/>').join(""),
  exchange:'<path d="M34 15v48m64-48v48M44 23h44l-6-6m6 6-6 6M88 40H44l6-6m-6 6 6 6M44 57h44l-6-6m6 6-6 6"/>',
  chip:'<rect x="44" y="17" width="44" height="44" rx="7"/><rect x="55" y="28" width="22" height="22" rx="3"/><path d="M54 10v7m12-7v7m12-7v7M54 61v7m12-7v7m12-7v7M37 27h7m-7 12h7m-7 12h7M88 27h7m-7 12h7m-7 12h7"/>'
};
const references=()=>`<div class="sv-watch">
  ${paths.map(([name,videos,symbol,tone],index)=>`<details class="ref-${tone}" ${index===0?"open":""}>
    <summary><span class="ref-symbol">${icon(symbol)}</span><span>${esc(name)}</span>
      <small>${videos.length} videos</small>${icon("chevron")}</summary>
    <div class="ref-items">${videos.map(([id,by,title,why,seconds,art])=>`
      <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer" aria-label="${esc(title)} by ${esc(by)}, ${time(seconds)}, opens on YouTube">
        <span class="ref-art" aria-hidden="true"><svg viewBox="0 0 132 78" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${drawings[art]}</svg><span>${time(seconds)}</span></span>
        <span class="ref-copy"><strong>${esc(title)}</strong><small>${esc(by)}</small><span>${esc(why)}</span></span>
        <span class="ref-open">${icon("external")}</span>
      </a>`).join("")}</div>
  </details>`).join("")}</div>`;

function outline(){
  return `<aside class="sv-outline">
    <h3>Course outline <small>${films.length} videos · ${time(Math.round(films.reduce((n,f)=>n+timings[f.id].frames/timings[f.id].fps,0)))}</small></h3>
    ${folders.map(([name,symbol,ids])=>`<details name="course-folder">
      <summary>${icon(symbol)}<span>${esc(name)}</span><small>${ids.length}</small>${icon("chevron")}</summary>
      <ol>${ids.map(id=>`<li><button data-film-id="${id}">
        <span>${String(films.findIndex(f=>f.id===id)+1).padStart(2,"0")}</span><strong>${esc(catalog.find(f=>f.id===id).title)}</strong><small>${time(duration(id))}</small>
      </button></li>`).join("")}</ol></details>`).join("")}
  </aside>`;
}

export function seminarsPage(){
  const ref=new URLSearchParams(location.search).get("tab")==="references";
  return `<article class="coach seminars">
    <header><div><h2>${ref?"Video library":"Course chapters"}</h2>
      ${ref?`<p>${paths.length} topics &middot; ${paths.flatMap(([,items])=>items).length} handpicked videos on YouTube</p>`:`<p>Follow an order from the first click to a confirmed receipt. Videos wait for you to press play.</p>`}</div>
      <nav aria-label="Video collection">
        <button data-series="references" aria-pressed="${ref}">${icon("book")} Video Library</button>
        <button data-series="videos" aria-pressed="${!ref}">${icon("play")} Course Chapters</button>
      </nav>
    </header>
    ${ref?references():`<div class="sv-layout">
      <button class="sv-browse" aria-expanded="false">${icon("list")} Browse all ${films.length} chapters ${icon("chevron")}</button>
      ${outline()}
      <section class="sv-stage"></section>
    </div>`}
  </article>`;
}

function termAt(film,index){
  const [source,scene]=sourceAt(film,index);
  return terms[source]?.[scene];
}

const soapStart=film=>film.origin[film.sources.findIndex(([id,index])=>id==="soap"&&index===0)];
let continueSeries=false;
function showFilm(root,index) {
  const film=films[index], {id,title,question}=film;
  const stage=root.querySelector(".sv-stage");
  const src="/app/seminars/"+id+".mp4";
  const next=films[index+1];
  const [folder]=folders.find(([, ,ids])=>ids.includes(id));
  const {fps,cues}=timings[id];
  root.querySelectorAll("[data-film-id]").forEach(button=>{
    button.setAttribute("aria-current",button.dataset.filmId===id?"true":"false");
    if(button.dataset.filmId===id)button.closest("details").open=true;
  });
  stage.querySelector("video")?.pause();
  stage.innerHTML=`<div class="sv-heading"><small>${esc(folder)} <span> / </span> Chapter ${index+1} of ${films.length}</small><h3>${esc(title)}</h3><p>${esc(question)}</p></div>
    <video controls playsinline preload="metadata" width="1280" height="720" aria-label="${esc(title)}" src="${src}"></video>
    ${next?`<div class="sv-meta"><label><input type="checkbox" ${continueSeries?"checked":""}> Play next automatically</label></div>`:""}
    ${workbook(id)}
    `;
  bindWorkbook(stage);
  const video=stage.querySelector("video");
  const params=new URLSearchParams(location.search);
  const part = Number(params.get("part"));
  const start=id==="checkout" && part && film.origin[part] != null ? cues[film.origin[part]][0]/fps : params.get("film")==="soap" ? cues[soapStart(film)][0]/fps : Number(params.get("t"));
  if(Number.isFinite(start) && start>0 && start<timings[id].frames/fps){
    video.currentTime=start;
  }
  mountPlayer(video,{download:src,autoplay:false,narrated:true});
  if(next){
    const advance=()=>select(root,index+1);
    stage.querySelector(".sv-meta input").onchange=e=>{continueSeries=e.target.checked;};
    video.onended=()=>{if(continueSeries && root.isConnected && video.isConnected)advance();};
  }
}

function select(root,index) {
  history.replaceState(history.state,"","?view=seminars&film="+films[index].id);
  root.querySelector(".sv-browse").setAttribute("aria-expanded","false");
  showFilm(root,index);
  root.closest(".thread").scrollTop=0;
}

export function mountSeminars(thread) {
  const root=thread.querySelector(".seminars");
  const params=new URLSearchParams(location.search);
  root.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.matches(".sv-browse")){
      const open=button.getAttribute("aria-expanded")!=="true";
      button.setAttribute("aria-expanded",String(open));
      return;
    }
    if(button.dataset.series && button.getAttribute("aria-pressed")!=="true"){
      const url=new URL(location.href);
      url.searchParams.set("tab",button.dataset.series);
      history.replaceState(history.state,"",url);
      root.outerHTML=seminarsPage();
      mountSeminars(thread);
      thread.scrollTop=0;
    } else if(button.dataset.filmId)select(root,films.findIndex(f=>f.id===button.dataset.filmId));
  });
  if(root.querySelector(".sv-stage"))showFilm(root,Math.max(0,films.findIndex(f=>f.id===(params.get("film")==="soap"?"rest":params.get("film")))));
}
