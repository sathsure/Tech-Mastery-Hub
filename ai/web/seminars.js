import { films as source } from "./seminar-data.js";
import { present, sourceAt } from "./presentations.js";
import { captionCues, termCues } from "./seminar-captions.js";
import { folders, notes } from "./chapter-notes.js";
import { workbook, bindWorkbook } from "./chapter-workbook.js";
import { terms } from "./chapter-terms.js";
import { timings } from "./seminar-timings.js";
import { escapeHtml as esc, icon } from "./render.js";
import { mountPlayer } from "./video-player.js";
const catalog=source.map(present).map(film=>({
  ...film,concepts:termCues(film,timings[film.id])
}));
const films=folders.flatMap(([, ,ids])=>ids.map(id=>catalog.find(film=>film.id===id)));
export function chapterResults(query){
  if(query.length<3)return "";
  const matches=films.map(film=>{
    const {id,title,question}=film;
    const glossary=film.origin.map(i=>termAt(film,i)).join(" ");
    const parts=[title,question,film.concepts.map(c=>c.term).join(" "),glossary,notes[id].packages,notes[id].idea,film.scenes.map(s=>s[0]).join(" ")];
    return {id,title,rank:parts.findIndex(text=>text.toLowerCase().includes(query))};
  }).filter(f=>f.rank>=0).sort((a,b)=>a.rank-b.rank).slice(0,3);
  if(!matches.length)return "";
  return `<section><h3>Video chapters</h3><div class="catalog-grid">${matches.map(({id,title})=>
    `<button data-page="seminars" data-course="${id}">${esc(title)}${icon("play")}</button>`).join("")}</div></section>`;
}

const talks = [
  ["Philip Roberts · JSConf EU","What the heck is the event loop anyway?","Watch a callback wait for the call stack to clear. Then trace the response to a click.","https://youtu.be/8aGhZQkoFbQ?si=9SEw-Wh1NuiD_2dI"],
  ["Nate Barbettini · Okta","OAuth 2.0 and OpenID Connect (in plain English)","Listen for the difference between login and delegated access. The implicit flow in this older talk is dated. Use the code flow with PKCE in the sign-in seminar.","https://www.youtube.com/watch?v=996OiexHze0"],
  ["Gaurav Sen","What is load balancing?","Follow one request as the balancer chooses a server. What changes when one server is slow?","https://www.youtube.com/watch?v=K0Ta65OqQkY"],
  ["Andy Pavlo · Carnegie Mellon University","B+Trees: The Best Data Structure in the World","Follow a key from root to leaf, then look for the moment a page splits.","https://www.youtube.com/watch?v=u7ii_Lvm9rM"],
  ["Computerphile","How CPU Memory & Caches Work","Look for the cost of fetching the next piece of data when the CPU cannot find it nearby.","https://www.youtube.com/watch?v=SAk-6gVkio0"],
  ["Chris Richardson","Data Consistency in Microservice Using Sagas","Compare commands with events. Who knows which step to undo when an order fails?","https://www.youtube.com/watch?v=txlSrGVCK18"]
];
const time = seconds=>Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
const duration = id=>Math.round(timings[id].frames/timings[id].fps);
const external = (url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("external")}</a>`;
const references = ()=>`<div class="sv-watch"><p>Six talks to go deeper. Each opens on YouTube.</p>
  ${talks.map(([by,title,why,url])=>`<article><small>${esc(by)}</small><h3>${external(url,title)}</h3><p>${esc(why)}</p></article>`).join("")}</div>`;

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
    <header><h2>${ref?"Recommended talks":"Inside a checkout"}</h2>
      <nav aria-label="Video collection">
        <button data-series="videos" aria-pressed="${!ref}">${icon("play")} Chapters</button>
        <button data-series="references" aria-pressed="${ref}">${icon("book")} References</button>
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

function chapterButtons(film,transcript){
  const {fps,cues}=timings[film.id];
  return film.scenes.map((scene,i)=>{
    const description=transcript?scene.at(-1):termAt(film,i);
    return `<button data-chapter="${i}">
      <time>${time(cues[i][0]/fps)}</time><span>${esc(scene[0])}${description?`<span>${esc(description)}</span>`:""}</span>
    </button>`;
  }).join("");
}

const predictions={
  rest:["No, REST can return XML","Yes, XML needs SOAP"],
  "angular-http":["It sends right away","It waits for a subscription"],
  mvc:["Validation can stop it","The controller must run first"],
  jakarta:["All javax imports moved","Some stay in Java SE"],
  checkout:["Yes, save always commits","No, the transaction can roll back"],
  identity:["Still one factor","Two different factors"],
  tokens:["A signature hides everything","The claims can be readable"],
  scale:["One copy is enough","40 requests per second queue up"],
  threads:["Return it after use","Keep it permanently"],
  sql:["It may already be in RAM","It always reads disk"],
  memory:["The row is removed","The row persists"],
  payment:["Delivery can repeat","It arrives exactly once"],
  sagas:["The outcome is unknown","The bank declined it"],
  choices:["Docker Engine is required","Another runtime can work"]
};
const firstCorrect=new Set(["rest","mvc","identity","threads","sql","payment","sagas"]);
const soapStart=film=>film.origin[film.sources.findIndex(([id,index])=>id==="soap"&&index===0)];
function explore(film,src,next){
  const spot=film.scenes.findIndex(s=>s[1]==="fact");
  const points=[[0,"Welcome"],[1,"Main lesson"],[spot,"Did you know?"],[film.scenes.length-3,"Benefits and trade-offs"],[film.scenes.length-2,"Key takeaways"],[film.scenes.length-1,"Verdict"]];
  if(film.id==="checkout"){
    for(const [index,name] of [[1,"Angular cart"],[2,"POST /orders"],[3,"Request JSON"],[4,"DNS lookup"],[5,"TLS connection"],[6,"Routing"],[7,"Controller"],[8,"Service"],[9,"Repository"],[10,"Rollback"],[11,"Commit"],[12,"Response"],[13,"Receipt"]]){
      points.push([film.origin[index],name]);
    }
    points.sort((a,b)=>a[0]-b[0]);
  }
  if(film.id==="rest"){
    points.push([film.origin[2],"HTTP request"],[film.origin[3],"JSON body"],[film.origin[8],"Plain XML"],[soapStart(film),"SOAP and WSDL"],[film.origin.at(-1),"Which to choose?"]);
    points.sort((a,b)=>a[0]-b[0]);
  }
  return `<div class="sv-explore sv-controls">
    <select aria-label="Jump to part of the video"><option value="">Jump to…</option>
      ${points.map(([i,name])=>`<option value="${i}">${name}</option>`).join("")}
      <optgroup label="Replay a term">
        ${film.concepts.map(({term,replay})=>`<option value="cue-${replay}">${esc(term)}</option>`).join("")}
      </optgroup>
    </select>
    <button class="sv-predict" aria-expanded="false">${icon("sparkles")} Quick check</button>
    <a href="${src}" download title="Download MP4" aria-label="Download MP4">${icon("download")}</a>
    ${next?`<button class="sv-next" title="${esc(next.title)}">Next ${icon("arrow")}</button>`:""}
    </div>
    <section hidden class="sv-challenge">
      <h4>${esc(film.scenes[spot][2])}</h4>
      <div>${predictions[film.id].map((v,i)=>`<button data-answer="${i}">${esc(v)}</button>`).join("")}</div>
      <p role="status"></p>
      <button class="plain-link" data-chapter="${spot}">${icon("play")} Watch the explanation</button>
      <button class="plain-link sv-return">Resume</button>
    </section>`;
}
function bindExplore(stage,film,video,seek){
  const button=stage.querySelector(".sv-predict"), challenge=stage.querySelector(".sv-challenge");
  const fact=film.scenes.find(s=>s[1]==="fact");
  const hide=()=>{challenge.hidden=true;button.setAttribute("aria-expanded","false");};
  button.onclick=()=>{
    if(!challenge.hidden){hide();return;}
    video.pause();
    button.setAttribute("aria-expanded","true");
    challenge.hidden=false;
    challenge.scrollIntoView({block:"nearest"});
  };
  video.addEventListener("play",hide);
  stage.querySelector(".sv-return").onclick=()=>{
    hide();video.scrollIntoView({block:"nearest"});video.play().catch(()=>{});
  };
  stage.querySelector("select").onchange=e=>{
    const key=e.target.value;
    if(key.startsWith("cue-"))seek(Number(key.slice(4)));
    else if(key!=="")seek(timings[film.id].cues[Number(key)][0]);
    e.target.value="";
  };
  for(const option of challenge.querySelectorAll("[data-answer]")){
    option.onclick=()=>{
      const success=(option.dataset.answer==="0")===firstCorrect.has(film.id);
      for(const other of challenge.querySelectorAll("[data-answer]"))other.setAttribute("aria-pressed",String(other===option));
      const response=challenge.querySelector("p");
      response.textContent=(success?"Correct. ":"Take another look. ")+film.beats[film.scenes.indexOf(fact)][1][0].text;
      response.scrollIntoView({block:"nearest"});
    };
  }
}
let continueSeries=false;
function showFilm(root,index) {
  const film=films[index], {id,title,question,links}=film;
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
    ${explore(film,src,next)}
    <div class="sv-meta"><span>Tap a highlighted term to replay it</span> ${next?`<label><input type="checkbox" ${continueSeries?"checked":""}> Play next automatically</label>`:""}</div>
    <details><summary>Key terms with timestamps ${icon("chevron")}</summary>${chapterButtons(film,false)}</details>
    ${workbook(id)}
    <details><summary>Transcript ${icon("chevron")}</summary>${chapterButtons(film,true)}</details>
    <details><summary>Technical sources ${icon("chevron")}</summary>${links.map(([name,url])=>external(url,name)).join("")}</details>
    ${next?`<button class="sv-continue"><span>Next chapter</span>${esc(next.title)} ${icon("arrow")}</button>`:""}`;
  bindWorkbook(stage);
  const video=stage.querySelector("video");
  const params=new URLSearchParams(location.search);
  const start=params.get("film")==="soap" ? cues[soapStart(film)][0]/fps : Number(params.get("t"));
  if(Number.isFinite(start) && start>0 && start<timings[id].frames/fps){
    video.currentTime=start;
  }
  mountPlayer(video,{cues:[...captionCues(film,timings[id])]});
  // Match the in-film name tag, including in the fullscreen player.
  const replay=document.createElement("button");
  replay.type="button";
  replay.className="sv-replay-term";
  replay.hidden=true;
  replay.innerHTML="<span></span>"+icon("refresh");
  video.after(replay);
  let highlighted;
  const mark=()=>{
    const frame=video.currentTime*fps+.01;
    const current=cues.findLastIndex(row=>row[0]<=frame);
    const term=film.concepts.find(c=>frame>=c.start&&frame<c.end);
    if(term!==highlighted){
      highlighted=term;
      replay.hidden=!term;
      if(term){
        replay.querySelector("span").textContent=term.term;
        replay.title="Replay "+term.term;
        replay.setAttribute("aria-label",replay.title);
      }
    }
    for(const b of stage.querySelectorAll("details [data-chapter]"))b.setAttribute("aria-current",String(Number(b.dataset.chapter)===current));
  };
  video.ontimeupdate=mark;
  video.addEventListener("seeked",mark);
  mark();
  const seek=frame=>{
    video.currentTime=frame/fps;
    video.scrollIntoView({block:"nearest"});
    video.play().catch(()=>{});
  };
  replay.onclick=()=>{if(highlighted)seek(highlighted.replay);};
  bindExplore(stage,film,video,seek);
  stage.onclick=e=>{
    const b=e.target.closest("[data-chapter]");
    if(b)seek(cues[Number(b.dataset.chapter)][0]);
  };
  if(next){
    const advance=()=>select(root,index+1);
    stage.querySelector(".sv-next").onclick=advance;
    stage.querySelector(".sv-continue").onclick=advance;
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
