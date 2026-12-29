import {escapeHtml as esc, icon, renderMarkdown} from "./render.js";
import {fetchFundamentals} from "./api.js";
import {requestAnimation, illustrateNote} from "./fundamental-flows.js";

export async function offerAnimation(body, source) {
  if (source?.path!=="knowledge/guide-notes/fundamentals.md") return;
  try {
    cache ??= await fetchFundamentals();
    const note=cache.find(n=>n.question===source.question);
    if (!body.isConnected || !note || body.querySelector("[data-fundamental]")) return;
    const button=document.createElement("button");
    button.type="button";
    button.className="ghost-btn";
    button.dataset.page="fundamentals";
    button.dataset.fundamental=note.id;
    button.innerHTML=icon("play")+" See the workflow";
    body.querySelector("p")?.after(button);
  } catch {
    // A cached tutor answer remains readable when the visual library is unavailable.
  }
}

export function fundamentalsPage() {
  return `<article class="fundamentals coach">
    <header><h2>Fundamentals</h2>
      <p>Explore the building blocks behind everyday software, grouped by technology from core ideas to deeper details.</p>
      <button class="plain-link" data-page="seminars">${icon("play")} Watch the narrated series</button></header>
    <div class="fn-request"></div>
    <div class="fn-browse"><h3>Browse by technology</h3>
      <label class="catalog-search">${icon("search")}<input type="search" aria-label="Search fundamentals" placeholder="Find a concept or question"></label>
    </div>
    <div class="fn-list" aria-live="polite">Loading topics…</div>
  </article>`;
}

const symbols = ["globe","leaf","coffee","database","layers"];
const sections = {
  localhost:"Browser and Angular", servers:"Web servers",
  "boot-start":"Startup and dependency injection", mvc:"Requests and transactions",
  jvm:"Build and run", collections:"Collections, maps and streams", memory:"Memory management",
  concurrency:"Threads and concurrency", tuning:"Performance", defaults:"Interfaces and inheritance",
  "sql-order":"Queries", btree:"Indexes and storage", docker:"Containers", git:"Version control"
};
const normalize = s => s.toLowerCase().replaceAll("-", " ").replace(/\s+/g," ").trim();
let cache;
export async function mountFundamentals(thread,scrollTop) {
  const root = thread.querySelector(".fundamentals");
  const list = root.querySelector(".fn-list");
  const field = root.querySelector("input[type=search]");
  const request = root.querySelector(".fn-request");
  requestAnimation(request);
  field.disabled=true;
  try {
    cache ??= await fetchFundamentals();
  } catch {
    if (!root.isConnected) return;
    list.innerHTML = '<p>Couldn’t load the topics.</p><button type="button" data-page="fundamentals">Retry</button>';
    return;
  }
  if (!root.isConnected) return;
  list.removeAttribute("aria-live");
  field.disabled=false;
  const categories = [...new Set(cache.map(n=>n.category))];
  const url = new URL(location.href);
  const active = url.searchParams.get("topic");
  const items = new Map(cache.map(n=>[n.id,n]));
  list.innerHTML = categories.map((category,i)=>{
    const group = cache.filter(n=>n.category===category);
    return `<details class="fn-category" data-category="${esc(category)}"><summary>${icon(symbols[i])}<span>${esc(category)}</span>
      <small>${group.length} topics</small>${icon("chevron")}</summary>
      ${group.map(n=>`${sections[n.id]?"<h4>"+sections[n.id]+"</h4>":""}<details class="fn-note" data-id="${n.id}"><summary>${esc(n.question)} ${icon("chevron")}</summary>
        <div class="md"></div></details>`).join("")}</details>`;
  }).join("")+'<p class="fn-empty" role="status" hidden>No matches. Try a shorter term, such as “threads” or “index”.</p>';
  const groups = [...list.querySelectorAll(".fn-category")];
  const notes = [...list.querySelectorAll(".fn-note")];
  function updateURL(id) {
    const current = new URL(location.href);
    if (id) current.searchParams.set("topic",id);
    else current.searchParams.delete("topic");
    history.replaceState({...history.state,fnSearch:field.value},"",current);
  }
  function display(el) {
    const body=el.querySelector(".md");
    if (body.childElementCount) return;
    const note=items.get(el.dataset.id);
    renderMarkdown(body,note.answer);
    illustrateNote(body,note.id);
    if(["btree","pages","query-plan"].includes(note.id)){
      const video=document.createElement("a");
      video.href="https://youtu.be/aZjYr87r1b8";
      video.target="_blank";
      video.rel="noopener noreferrer";
      video.textContent="Watch Abdul Bari explain B-trees, B+ trees and indexing";
      body.append(video);
    }
  }
  const matches = new Map(cache.map(n=>[n.id,normalize([n.question,n.category,...n.aliases].join(" "))]));
  function filter() {
    const q=normalize(field.value);
    root.classList.toggle("fn-searching",!!q);
    let count = 0;
    const direct = cache.some(n=>matches.get(n.id).includes(q));
    for (const note of notes) {
      const id=note.dataset.id;
      note.hidden = !(direct?matches.get(id):normalize(items.get(id).answer)).includes(q);
      if (!note.hidden) count++;
      if (note.hidden) note.open=false;
    }
    for (const group of groups) {
      const matches=group.querySelectorAll(".fn-note:not([hidden])").length;
      group.hidden=!matches;
      group.open=!!matches && (!!q || !!group.querySelector(".fn-note[open]"));
      group.querySelector("small").textContent=matches+(matches===1?" topic":" topics");
    }
    list.querySelector(".fn-empty").hidden=count>0;
  }
  field.value=history.state?.fnSearch || "";
  if (field.value) filter();
  field.oninput=()=>{
    filter();
    updateURL(list.querySelector(".fn-note[open]")?.dataset.id);
  };
  for (const group of groups) {
    group.ontoggle=()=>{
      if (!root.isConnected || group.open) return;
      for (const note of group.querySelectorAll(".fn-note[open]")) note.open=false;
    };
  }
  for (const note of notes) {
    note.ontoggle=()=>{
      if (!root.isConnected) return;
      if (note.open) {
        for (const other of notes) if (other!==note) other.open=false;
        display(note);
        if (note.getBoundingClientRect().top < thread.getBoundingClientRect().top ||
            note.getBoundingClientRect().top > thread.getBoundingClientRect().bottom-180)
          note.scrollIntoView({block:"start"});
      }
      updateURL(list.querySelector(".fn-note[open]")?.dataset.id);
    };
    if (note.dataset.id===active && !note.hidden) {
      note.parentElement.open=true;
      note.open=true;
      display(note);
    }
  }
  if (scrollTop>0) thread.scrollTop=scrollTop;
  else list.querySelector(".fn-note[open]")?.scrollIntoView({block:"start"});
}
