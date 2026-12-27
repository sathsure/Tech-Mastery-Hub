import { fundamentalsPage, mountFundamentals } from "./fundamentals.js";
import { chapterResults, seminarsPage, mountSeminars } from "./seminars.js";
import { topicDot } from "./skill-profile.js";
import { escapeHtml as esc, icon } from "./render.js";
import { marketPage, bindMarket } from "./market.js";
import { interviewPage, setupInterview, practiceSkills } from "./resume.js";
import { guideId, guideTopic, guidePage, mountGuide, checkAnswer } from "./course.js";

export const coachPages = {
  seminars:"Course chapters",
  home:"Tech tutor", fundamentals:"Fundamentals", library:"All topics", interview:"Interview prep", market:"Careers", guided:"How apps connect",
  paths:"Learning paths", tools:"Tool examples", ask:"New chat", map:"How apps connect", brain:"Tech brain",
  java:"Java essentials", spring:"Spring Boot essentials", angular:"Angular essentials"
};
export function navigation(count) {
  const groups=[
    ["Learn","book",[["seminars","play"],["fundamentals","layers"],["library","grid"]]],
    ["Explore systems","network",[["brain","network"],["map","route"]]],
    ["Interviews & careers","briefcase",[["interview","message"],["market","briefcase"]]]
  ];
  return groups.map(([title,symbol,links],i)=>`<details class="hub-group" ${i===0?"open":""}>
    <summary>${icon(symbol)}${title}${icon("chevron")}</summary>
    ${links.map(([id,glyph])=>`<button type="button" data-page="${id}" class="nav-item">
      ${icon(glyph,"nav-ic")}${coachPages[id]}${id==="library"?`<span class="topic-total">${count}</span>`:""}</button>`).join("")}
  </details>`).join("");
}

const intro = (title, description) => `<header class="coach-intro"><h2>${title}</h2><p>${description}</p></header>`;
const topic = text => `<button class="subject" data-ask="${esc(text)}">${esc(text)}</button>`;
const link = (symbol,label,action) => `<button class="link-row" ${action}>${icon(symbol)} ${label} ${icon("chevron")}</button>`;
const group = (symbol,title,contents) => `<details class="disclose"><summary>${icon(symbol)} ${title} ${icon("chevron")}</summary>${contents}</details>`;

function resources() {
  return `<nav class="topic-guides" aria-label="More ways to learn">
    <button data-page="tools">${icon("layers")} Tool examples ${icon("chevron")}</button>
    <button data-page="paths">${icon("map")} Learning paths ${icon("chevron")}</button>
    <button data-action="workshop">${icon("puzzle")} Practice exercises ${icon("chevron")}</button>
    <a href="/sql/">${icon("database")} SQL practice ${icon("chevron")}</a>
  </nav>`;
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
      `<button ${t.guide ? `data-page="${guideId(t.id)}"` : ""} data-overview="${esc(t.id)}" data-ask="Explore ${esc(t.label)}">${esc(t.label)}${icon("chevron")}${topicDot(t.id,t.label)}</button>`).join("")}</div>`;
    if (q) return `<section><h3>${title}</h3>${grid}</section>`;
    const open = history.state?.categories?.includes(title);
    return `<details class="catalog-category" data-category="${title}" ${open ? "open" : ""}>
      <summary>${icon(symbol)} ${title} <small>${matches.length}</small> ${icon("chevron")}</summary>
      ${grid}</details>`;
  }).join("");
  const tools = q && catalog.interviewSkills.filter(s=>(matchesText(s.name) || (!direct && s.aliases.some(matchesText))) &&
    !catalog.topics.some(t=>t.label.toLowerCase()===s.name.toLowerCase())).slice(0,12);
  const extra = tools.length ? `<section><h3>Ask the tutor</h3><div class="topic-strip">${tools.map(s=>topic(s.name)).join("")}</div></section>` : "";
  return sections + chapterResults(q) + extra || `<p>No exact match. Try asking about ${topic(query.slice(0,120))}</p>`;
}

function library(catalog) {
  return intro("All topics",`Open a category or search across all topics.`) +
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
    <p>Explore <button data-page="library">all ${count} topics</button> or ask a question.</p>
    <div id="composer-home"></div>
    <div class="guide-shortcuts">${[["seminars","play","Course chapters"],["brain","network","Tech brain"],["interview","message","Interview prep"]].map(([page,symbol,label])=>`<button data-page="${page}">${icon(symbol)}${label}</button>`).join("")}</div>
    <div class="prompt-head">Try asking <button type="button" data-fresh>${icon("refresh")} New ideas</button></div>
    <div class="prompts">${ideas()}</div>
  </div>`;
}

export function renderCoach(page, catalog) {
  if (page==="seminars") return seminarsPage();
  if (page==="fundamentals") return fundamentalsPage();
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
  if (thread.querySelector(".seminars")) return mountSeminars(thread);
  if (thread.querySelector(".fundamentals")) return mountFundamentals(thread,scrollTop);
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
  });
}
