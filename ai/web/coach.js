import {sources,owner,noteBook} from "./notebook-sources.js";
import {mountNotebooks} from "./notebooks.js";

import { chapterResults, seminarsPage, mountSeminars } from "./seminars.js";
import { topicDot } from "./skill-profile.js";
import { escapeHtml as esc, icon } from "./render.js";
import { interviewPage, setupInterview } from "./resume.js";


export const coachPages = {
  seminars:"Course chapters",
  home:"Tech tutor", fundamentals:"Notebooks", library:"Notebooks", interview:"Interview Preparations",  guided:"Notebooks",
  paths:"Notebooks", tools:"Notebooks", ask:"New chat", map:"Notebooks", brain:"Tech Brain",
  java:"Java essentials", spring:"Spring Boot essentials", angular:"Angular essentials"
};
export function navigation() {
  return [["brain","network"],["seminars","play"],["interview","message"]].map(([id,symbol])=>
    `<button class="nav-item" data-page="${id}">${icon(symbol,"nav-ic")}${coachPages[id]}</button>`).join("")+
    `<button type="button" class="nav-item" data-atlas="overview">${icon("compass","nav-ic")}Career Atlas</button>`;
}

function brainNav(page){
  return '<nav class="brain-shelf" aria-label="Tech Brain">'+[["library","Notebooks"],["brain","Map"]].map(([key,label])=>
    `<button data-page="${key}" ${page===key?'aria-current="page"':""}>${label}</button>`).join("")+"</nav>";
}

const intro = (title, description) => `<header class="coach-intro"><h2>${title}</h2><p>${description}</p></header>`;
const topic = text => `<button class="subject" data-ask="${esc(text)}">${esc(text)}</button>`;
const groups = [
  ["Frontend", "panel", "html css javascript typescript angular react rxjs web-vitals"],
  ["Backend & APIs", "server", "java spring spring-cloud spring-security nodejs python rest-api microservices"],
  ["Data & AI", "database", "database/sql data-engineering caching messaging ai"],
  ["Architecture & fundamentals", "network", "system-design web-architecture design-patterns networking security under-the-hood dsa"],
  ["Delivery & operations", "cloud", "devops aws git linux terraform observability testing"],
  ["Working in tech", "briefcase", "agile behavioral job-search leadership salary"]
];

function topicResults(catalog, query="") {
  const q = query.trim().toLowerCase();
  const topics = new Map(catalog.topics.map(t=>[t.id,t]));
  const categories = [...groups,["More topics","layers",[...topics.keys()].filter(k=>!groups.some(([,,ids])=>ids.split(" ").includes(k))).join(" ")]];
  const matchesText = text => text?.toLowerCase().includes(q);
  // Prefer names over passing mentions in descriptions and aliases.
  const direct = q && (categories.some(([title])=>matchesText(title)) ||
    catalog.topics.some(t=>matchesText(t.label)||matchesText(t.id)) ||
    catalog.interviewSkills.some(s=>matchesText(s.name)));
  const sections = categories.map(([title,symbol,ids])=>{
    const matches = ids.split(" ").map(id=>topics.get(id)).filter(t=>t &&
      (matchesText(title) || matchesText(t.label) || matchesText(t.id) || (!direct && matchesText(t.description))));
    if (!matches.length) return "";
    const grid = `<div class="catalog-grid">${matches.map(t=>
      `<button data-book="${esc(t.id)}">${esc(t.label)}${icon("chevron")}${topicDot(t.id,t.label)}</button>`).join("")}</div>`;
    if (q) return `<section><h3>${title}</h3>${grid}</section>`;
    const open = history.state?.categories?.includes(title);
    return `<details class="catalog-category" data-category="${title}" ${open ? "open" : ""}>
      <summary>${icon(symbol)} ${title} <small>${matches.length}</small> ${icon("chevron")}</summary>
      ${grid}</details>`;
  }).join("");
  const tools = q ? catalog.interviewSkills.filter(s=>(matchesText(s.name) || (!direct && s.aliases.some(matchesText))) &&
    !catalog.topics.some(t=>t.label.toLowerCase()===s.name.toLowerCase())) : [];
  const visibleTools = tools.slice(0,12);
  const remainingTools = tools.slice(12);
  const extra = tools.length ? `<section><h3>Ask the tutor</h3><div class="topic-strip">${visibleTools.map(s=>topic(s.name)).join("")}</div>
    ${remainingTools.length ? `<details class="matching-skills"><summary>Show all ${tools.length} matching skills</summary><div class="topic-strip">${remainingTools.map(s=>topic(s.name)).join("")}</div></details>` : ""}</section>` : "";
  return sections + chapterResults(q) + extra || `<p>No exact match. Try asking about ${topic(query.slice(0,120))}</p>`;
}

function library(catalog) {
  return '<div id="book-reader" hidden></div><div id="book-shelf">'+intro("Notebooks","Choose a subject to read, work through an example or revise for an interview.") +
    `<label class="catalog-search">${icon("search")}<input type="search" id="topic-query" placeholder="Filter topics and tools" aria-label="Filter topics and tools"></label>
    <button class="nb-starter link-row" data-book="web-basics">${icon("book")} Web foundations · HTML &amp; CSS ${icon("arrow")}</button><div id="chapter-matches"></div><div id="topic-results">${topicResults(catalog)}</div></div>`;
}

function welcome(){
  return `<div class="welcome-content"><svg class="hub-mark" aria-hidden="true"><use href="#i-logo"/></svg>
    <h2>What would you like to learn?</h2><div id="composer-home"></div>
    <nav class="start-links"><button data-page="brain">${icon("network")}Tech Brain</button><button data-page="interview">${icon("message")}Mock interview</button></nav></div>`;
}

export function renderCoach(page, catalog) {
  if (page==="seminars") return seminarsPage();
  if (page==="brain") return brainNav(page)+'<div class="tech-brain"></div>';
  if (page==="home" || page==="ask") return `<div class="welcome">${welcome()}</div>`;
  return page==="interview" ? `<div class="coach">${interviewPage(catalog.interviewSkills)}</div>` : brainNav("library")+`<div class="coach">${library(catalog)}</div>`;
}

// Remember only presentation choices in this history entry. Job text stays in the form.
export function restoreCoach(thread, catalog, scrollTop) {
  if (thread.querySelector(".seminars")) return mountSeminars(thread);
  mountNotebooks(thread,catalog);
  setupInterview(thread, catalog.interviewSkills, catalog.companyQuestions);
  const filter = thread.querySelector("#topic-query");
  if (filter) {
    filter.value = history.state?.filter ?? "";
    filter.oninput = () => {
      const q=filter.value.trim().toLowerCase();
      thread.querySelector(".nb-starter").hidden=!!q;
      const panel=thread.querySelector("#chapter-matches");
      panel.replaceChildren();
      if(q.length>=2)sources().then(([notes,tools])=>{
        if(!panel.isConnected||q!==filter.value.trim().toLowerCase())return;
        const entries=[...notes.map(n=>[n.question,n.aliases.join(" "),noteBook.get(n.id),"note",n.id]),...tools.tools.map(t=>[t.name,"",owner(t.name),"toolName",t.name])];
        const results=entries.filter(([title,alias])=>(title+" "+alias).toLowerCase().includes(q)).slice(0,8);
        if(!results.length)return;
        panel.innerHTML="<h3>Notebook pages</h3>"+results.map(([title,,book,key,value])=>'<a href="?view=library&amp;book='+encodeURIComponent(book)+'&amp;'+key+'='+encodeURIComponent(value)+'">'+esc(title)+'</a>').join("");
      }).catch(()=>{ /* Local topic filtering remains available offline. */ });
      thread.querySelector("#topic-results").innerHTML = topicResults(catalog,filter.value);
      history.replaceState({...history.state,filter:filter.value},"");
    };
    if (filter.value) filter.oninput();
  }
  const { expanded } = history.state ?? {};
  if (Array.isArray(expanded)) {
    thread.querySelectorAll("details.disclose").forEach((el,i) => { el.open = expanded.includes(i); });
  }
}

export function bindCoach(thread) {
  thread.addEventListener("toggle", event => {
    if (event.target.matches(".catalog-category")) {
      const categories = [...thread.querySelectorAll(".catalog-category[open]")].map(el=>el.dataset.category);
      history.replaceState({...history.state,categories},"");
      return;
    }
    if (!event.target.matches("details.disclose")) return;
    const panels = [...thread.querySelectorAll("details.disclose")];
    const expanded = panels.flatMap((el,i) => el.open ? [i] : []);
    history.replaceState({ ...history.state, expanded }, "");
  }, true);
}
