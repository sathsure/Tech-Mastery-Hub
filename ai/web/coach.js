import { topicDot } from "./skill-profile.js";
import { escapeHtml as esc, icon } from "./render.js";
import { marketPage, bindMarket } from "./market.js";
import { interviewPage, setupInterview, practiceSkills } from "./resume.js";
import { courses } from "./courses.js";
import { guideId, guideTopic, guidePage, mountGuide, checkAnswer } from "./course.js";

export const coachPages = {
  home:"Tech tutor", library:"All topics", interview:"Interview prep", market:"Careers", guided:"How apps connect",
  paths:"Learning paths", ask:"New chat", map:"How apps connect", brain:"Tech brain",
  java:"Java essentials", spring:"Spring Boot essentials", angular:"Angular essentials"
};
export function navigation(count) {
  return [["library","grid"],["brain","network"],["interview","message"],["map","route"],["market","briefcase"]]
    .map(([id,symbol])=>`<button type="button" data-page="${id}" class="nav-item">
      ${icon(symbol,"nav-ic")}${coachPages[id]}${id==="library"?`<span class="topic-total">${count}</span>`:""}</button>`).join("");
}

const intro = (title, description) => `<header class="coach-intro"><h2>${title}</h2><p>${description}</p></header>`;
const topic = text => `<button class="subject" data-ask="${esc(text)}">${esc(text)}</button>`;
const link = (symbol,label,action) => `<button class="link-row" ${action}>${icon(symbol)} ${label} ${icon("chevron")}</button>`;
const group = (symbol,title,contents) => `<details class="disclose"><summary>${icon(symbol)} ${title} ${icon("chevron")}</summary>${contents}</details>`;

function resources() {
  return `<h3>Explore the stack</h3>` +
    `<div class="topic-guides">${["java","spring","angular"].map((id,i)=>
      `<button data-page="${id}"><span class="tile tint-${i}">${icon(courses[id].icon)}</span>
        ${courses[id].title} ${icon("chevron")}</button>`).join("")}
      <a href="/sql/"><span class="tile tint-3">${icon("database")}</span>SQL practice ${icon("chevron")}</a>
    </div>
    <section class="rows">
      ${link("search","Search all notes",'data-action="palette"')}
      ${link("layers","Browse by technology",'data-ask="Explore topics" data-overview="topics"')}
      ${group("branch","Compare technologies",'<div class="topic-strip">'+["Before and after","Docker vs Kubernetes","JPA vs Hibernate","Kong vs NGINX"].map(topic).join("")+'</div>')}
      ${link("map","Learning paths by role",'data-page="paths"')}
      ${link("puzzle","Practice exercises",'data-action="workshop"')}
      ${group("play","See how memory is reclaimed",`<p>Each dot represents an object in memory. A garbage collector marks objects the program can reach, then frees the rest.</p>
        <button class="subject" data-animation>Play animation</button><div id="memory" hidden></div>
        <p class="fine-print">M17 · CC0 · <a href="https://commons.wikimedia.org/wiki/File:Animation_of_the_Naive_Mark_and_Sweep_Garbage_Collector_Algorithm.gif" target="_blank" rel="noopener">Wikimedia Commons</a></p>`)}
    </section>`;
}

const routes = [
  ["Frontend","panel","HTML","CSS","JavaScript","Angular"],
  ["Backend","server","Java","Spring Boot","REST API","SQL"],
  ["Cloud and operations","cloud","Git","Docker","Kubernetes","Prometheus"],
  ["AI and data","sparkles","SQL","OpenSearch","RAG","LangChain"],
  ["Testing","flask","Testing","JUnit","Playwright","JMeter"]
];

function paths() {
  return intro("Learning paths","Pick a role. Follow the topics in order, then test yourself.") +
    `<section class="rows route-list">${routes.map(([name,symbol,...subjects]) => group(symbol,name,
      `<ol>${subjects.map(t=>`<li>${topic(t)}</li>`).join("")}</ol>`)).join("")}
      ${link("map","All roadmaps",'data-ask="Roadmaps" data-overview="roadmaps-hub"')}
      ${link("target","Test my skills",'data-atlas="roletest"')}
    </section>`;
}

const groups = [
  ["Frontend", "html css javascript typescript angular react rxjs web-vitals"],
  ["Backend & APIs","java spring spring-cloud spring-security nodejs python rest-api microservices"],
  ["Data & AI","database/sql data-engineering caching messaging ai"],
  ["Architecture & fundamentals","system-design web-architecture design-patterns networking security under-the-hood dsa"],
  ["Delivery & operations","devops aws git linux terraform observability testing"],
  ["Working in tech","agile behavioral job-search leadership salary"]
];

function topicResults(catalog, query="") {
  const q = query.trim().toLowerCase();
  const topics = new Map(catalog.topics.map(t=>[t.id,t]));
  const categories = [...groups,["More topics",[...topics.keys()].filter(k=>!groups.some(([,ids])=>ids.split(" ").includes(k))).join(" ")]];
  const sections = categories.map(([title,ids])=>{
    const matches = ids.split(" ").map(id=>topics.get(id)).filter(t=>t && [title,t.label,t.id,t.description].join(" ").toLowerCase().includes(q));
    if (!matches.length) return "";
    return `<section><h3>${title}</h3><div class="catalog-grid">${matches.map(t=>
      `<button ${t.guide ? `data-page="${guideId(t.id)}"` : ""} data-overview="${esc(t.id)}" data-ask="Explore ${esc(t.label)}">${esc(t.label)}${icon("chevron")}${topicDot(t.id,t.label)}</button>`).join("")}</div></section>`;
  }).join("");
  const tools = q && catalog.interviewSkills.filter(s=>[s.name,...s.aliases].some(a=>a.toLowerCase().includes(q)) &&
    !catalog.topics.some(t=>t.label===s.name)).slice(0,12);
  const extra = tools.length ? `<section><h3>Ask the tutor</h3><div class="topic-strip">${tools.map(s=>topic(s.name)).join("")}</div></section>` : "";
  return extra + sections || `<p>No exact match. Try asking about ${topic(query.slice(0,120))}</p>`;
}

function library(catalog) {
  return intro("All topics",`Choose a subject for the full guide, or search by tool.`) +
    `<label class="catalog-search">${icon("search")}<input type="search" id="topic-query" placeholder="Filter topics and tools" aria-label="Filter topics and tools"></label>
    <div id="topic-results">${topicResults(catalog)}</div><div class="other-guides">${resources()}</div>`;
}

const starters = [
  ["book","Explain how APIs work","Docker vs Kubernetes","Quiz me on Java"],
  ["globe","How does DNS work?","Angular vs React","Quiz me on SQL"],
  ["database","Explain SQL joins","JPA vs Hibernate","Quiz me on Spring Boot"],
  ["sparkles","What is RAG?","TCP vs UDP","Quiz me on Python"]
];
let suggestion = 0;
function ideas() {
  const skills = practiceSkills();
  const [symbol,...prompts] = skills.length && suggestion === 0 ?
    ["book", "Explain " + skills[0], skills[1] ? "What is " + skills[1] + "?" : "How does DNS work?", "Practice my skills"] :
    starters[suggestion];
  return prompts.map((prompt,i)=>`<button data-ask="${esc(prompt)}">${icon([symbol,"swap","target"][i])}<span>${esc(prompt)}</span>${icon("arrow")}</button>`).join("");
}
function welcome(count) {
  suggestion = 0;
  return `<div class="welcome-content">
    <div class="tutor-emblem" aria-hidden="true"><div>${icon("sparkles")}</div></div>
    <h2>What would you like to learn?</h2>
    <p>Ask me a question or explore <button data-page="library">all ${count} topics</button>.</p>
    <div id="composer-home"></div>
    <div class="guide-shortcuts"><span>Explore</span>${[["brain","network","Tech brain"],["map","route","How apps connect"],["java","coffee","Java"],["spring","leaf","Spring Boot"],["angular","hexagon","Angular"]].map(([page,symbol,label])=>`<button data-page="${page}">${icon(symbol)}${label}</button>`).join("")}</div>
    <div class="prompt-head">Try asking <button type="button" data-fresh>${icon("refresh")} New ideas</button></div>
    <div class="prompts">${ideas()}</div>
  </div>`;
}

export function renderCoach(page, catalog) {
  if (page==="brain") return '<div class="tech-brain"></div>';
  if (page==="home" || page==="ask") return `<div class="welcome">${welcome(catalog.topics.length)}</div>`;
  const guide = guideTopic(page, catalog);
  const content = guide ? guidePage(guide)
    : {paths, interview:()=>interviewPage(catalog.interviewSkills),market:marketPage,library:()=>library(catalog),
       guided:()=>guidePage(guideTopic("map",catalog))}[page]();
  return `<div class="coach${guide ? " guide-wrap" : ""}">${content}</div>`;
}

// Remember only presentation choices in this history entry. Job text stays in the form.
export function restoreCoach(thread, catalog, scrollTop) {
  mountGuide(thread,catalog,scrollTop);
  setupInterview(thread, catalog.interviewSkills, catalog.companyQuestions);
  const filter = thread.querySelector("#topic-query");
  if (filter) {
    filter.value = history.state?.filter ?? "";
    filter.oninput = () => {
      thread.querySelector("#topic-results").innerHTML = topicResults(catalog,filter.value);
      thread.querySelector(".other-guides").hidden = !!filter.value.trim();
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
  bindMarket(thread);
  thread.addEventListener("toggle", event => {
    if (!event.target.matches("details.disclose")) return;
    const panels = [...thread.querySelectorAll("details.disclose")];
    const expanded = panels.flatMap((el,i) => el.open ? [i] : []);
    history.replaceState({ ...history.state, expanded }, "");
  }, true);
  thread.addEventListener("click",event=>{
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-fresh")) {
      suggestion=(suggestion+1)%starters.length;
      thread.querySelector(".prompts").innerHTML=ideas();
    }
    if (button.hasAttribute("data-choice")) {
      checkAnswer(button);
    }
    if (button.hasAttribute("data-animation")) {
      const holder = thread.querySelector("#memory");
      holder.hidden = !holder.hidden;
      holder.innerHTML = holder.hidden ? "" : '<img src="/visuals/under-the-hood/mark-and-sweep-gc.gif" alt="Reachable objects are marked and the rest are reclaimed.">';
      button.textContent = holder.hidden ? "Play animation" : "Stop animation";
      if (!holder.hidden) holder.scrollIntoView({block:"nearest"});
    }
  });
}
