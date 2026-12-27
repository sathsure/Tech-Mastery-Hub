import { escapeHtml as esc, icon, renderMarkdown } from "./render.js";
import { practiceFocus } from "./practice-focus.js";
import { courses } from "./courses.js";
import { fetchGuide } from "./api.js";
import { connections, ecosystem } from "./connections.js";
import { guideFlow, bindFlow } from "./guide-flow.js";
import { exampleFigure, illustrateConcept } from "./answer-visuals.js";
import { examples as visualExamples } from "./visual-examples.js";

export const guideId = topic => topic === "database/sql" ? "sql" : topic;
export function guideTopic(page, catalog) {
  if (page === "tools") return {id:"tools", label:"Tool examples"};
  if (page === "map") return {id:"map", label:"How apps connect"};
  return catalog.topics.find(t => t.guide && guideId(t.id) === page);
}

const cache = new Map();
const groupNames = {core:"Core concepts", dependencies:"Dependencies", terms:"Key terms", compare:"Comparisons",
  tricky:"Common mistakes", code:"Code examples", changes:"Before and after", interview:"Interview practice", tools:"Tool directory"};
const shortNames = {core:"Concepts",dependencies:"Dependencies",terms:"Terms",compare:"Compare",tricky:"Pitfalls",code:"Code",changes:"Changes",interview:"Interview",tools:"Tools"};

function dependencies(id) {
  const parts = ecosystem[id] || [];
  return connections[id]?.dependencies || parts.flatMap((item,i) => i%2 ? [] : [[item,parts[i+1]]]);
}

export function guidePage(topic) {
  const {id, label} = topic;
  const info = connections[id];
  const directory = id === "tools";
  const search = directory ? "Find a tool or use case" : "Find in this guide";
  const intro = directory ? "Choose a category to see each tool in action." : id === "under-the-hood" ? "See how a computer runs your code, stores data and sends requests over a network." : topic.description;
  return `<article class="topic-guide" data-guide="${esc(id)}">
    <header class="guide-head">
      ${id === "map" ? "" : `<div class="guide-meta"><button data-page="library">${icon("back")} All topics</button>
        <button class="read-all" disabled>${icon("book")} Expand all</button>
        <label>${icon("search")}<input type="search" placeholder="${search}" aria-label="${search}" disabled></label></div>`}
      <h2>${id === "map" ? "What happens when you tap Buy?" : esc(label)}</h2>
      <p>${esc(info?.intro || intro || label)}</p>
      ${directory ? "" : guideFlow(id)}
    </header>
    <div class="guide-body" aria-live="polite">Getting your guide…</div>
  </article>`;
}

// Group the existing reference notes by heading. Code samples can contain their own # comments.
function blocks(markdown) {
  if (!markdown) return [];
  const lines = markdown.split("\n");
  const level = lines.some(line=>line.startsWith("## ")) ? "## " : "### ";
  const rows = [];
  let fenced = false;
  for (const line of lines) {
    if (/^```|^~~~/.test(line)) fenced = !fenced;
    if (!fenced && line.startsWith(level)) {
      rows.push({name:line.slice(level.length).replace(/^\d+\.\s*/,"").replace(/[`*]/g,""), text:""});
    } else if (rows.length) rows.at(-1).text += line + "\n";
  }
  return rows.length ? rows.filter(row=>row.text.trim()) : [{name:"Read the notes", text:markdown.replace(/^# .*\n/,"")}];
}

function practiceQuestions(id,text) {
  const rows = [...(text || "").matchAll(/^\d+\.\s+\*\*(.+?)\*\*\s+[—–-]\s+(.+)$/gm)];
  return rows.map(([,name,answer])=>({name:name.replace(/\x60/g,""),text:answer}))
    .filter(row=>practiceFocus[id]?.test(row.name));
}

function selfChecks(id) {
  return (courses[id]?.examples || []).map((item,i)=>`<div class="checkpoint" data-example="${i}">
    <h4>${esc(item.question)}</h4>
    <div>${item.choices.map((choice,j)=>`<button data-choice="${j}" aria-pressed="false">${esc(choice)}</button>`).join("")}</div>
    <p role="status"></p></div>`).join("");
}

// Group related examples together even when they come from different chapters.
function toolCategory({name,group}) {
  if (name === "RBAC, AES encryption") return "Identity and access";
  if (name === "CI/CD") return "Build and release";
  const category = group.replace(/^\d+\.\s*/,"");
  return ({
    "Screen and accessibility":"Browser and accessibility",
    "Browser code and styling":"Browser and accessibility",
    "Save, find and report":"Data and reports",
    "Work after checkout":"Messaging and workflows",
    "Delivery and background work":"Messaging and workflows",
    "Optional AI features":"AI and vision",
    "From a team idea to running software":"Build and release",
    "Test before releasing":"Testing",
    "Find a production problem":"Monitoring and debugging"
  })[category] || category;
}

function buildGuide(root, topic, material, filterFlow) {
  const {id, label} = topic;
  const info = connections[id];
  const singleSection = id === "map" || id === "tools";
  const rows = [];
  const panels = [];
  const panel = (key, body) => {
    const title = id === "map" ? "Inside this request" : groupNames[key];
    if (body) panels.push([key,`<section class="guide-section" data-section="${key}" tabindex="-1">${id === "tools" ? "" : `<h3>${title}</h3>`}${body}</section>`]);
  };
  // A topic can occur in the reference, comparison and practice sources.
  // Give each heading one home, keeping any code sample and interview attribution.
  const byHeading = new Map();
  function notes(entries = []) {
    const items = [];
    for (const row of entries) {
      const key = row.name.toLowerCase().replace(/[?.!]+$/,"").replace(/\s+/g," ").trim();
      const existing = byHeading.get(key);
      if (existing) {
        if (row.report) existing.report ??= row.report;
        if (row.text.includes("```") && !existing.text.includes("```")) existing.text += "\n\n"+row.text;
        continue;
      }
      const note = {...row};
      byHeading.set(key,note);
      const n = rows.push(note)-1;
      items.push(`<details data-note="${n}"><summary>${esc(note.name)} ${icon("chevron")}</summary><div class="md"></div></details>`);
    }
    if (!items.length) return "";
    const preview = !singleSection && items.length > 6;
    const more = preview ? `<button type="button" class="show-notes" aria-expanded="false">
      <span>Show ${items.length-4} more</span><span>Show fewer</span> ${icon("chevron")}</button>` : "";
    return `<div class="guide-notes">${items.join("")}${more}</div>`;
  }
  const para = text => text ? `<p>${esc(text)}</p>` : "";
  const featured = pair => pair ? `<div class="guide-insight"><strong>${esc(pair[0])}</strong>${para(pair[1])}</div>` : "";
  panel("core", notes(blocks(material.sheet).map(row=>({...row,concept:true}))));
  if (info?.dependencies || ecosystem[id]) panel(info ? "dependencies" : "terms",`<dl class="dependency-list">${dependencies(id).map(([name,use])=>
    `<div><dt>${esc(name)}</dt><dd>${esc(use)}</dd></div>`).join("")}</dl>`);
  panel("compare",featured(info?.mix) + notes(blocks(material.vs)));
  panel("tricky",featured(info?.trap) + notes(blocks(material.traps)));
  if (material.tools) {
    const groups = new Map();
    for (const tool of material.tools) {
      const category = toolCategory(tool);
      if (!groups.has(category)) groups.set(category,[]);
      groups.get(category).push({name:tool.name,text:tool.use,tool:true});
    }
    panel("tools",[...groups].map(([group, entries])=>`<details class="tool-group">
      <summary>${esc(group)} ${icon("chevron")}</summary>${notes(entries)}
    </details>`).join(""));
  }
  panel("changes",notes(material.changes));
  panel("code", notes(blocks(material.snippets)));
  const self = selfChecks(id);
  const practice = notes([...(material.practice || []), ...practiceQuestions(id, material.oneliners)]);
  if (practice || self) panel("interview",`<div class="guide-actions">
    <button class="coach-btn primary" data-ask="Quiz me on ${esc(label)}">${icon("mic")} Mock interview</button>
    ${id === "database/sql" ? '<a href="/sql/">Practice SQL queries</a>' : ""}
    </div>${self ? `<details class="quick-checks"><summary>Check your understanding ${icon("chevron")}</summary>${self}</details>` : ""}
    ${practice}`);
  const body = root.querySelector(".guide-body");
  body.removeAttribute("aria-live");
  const navigation = singleSection ? "" : `<nav aria-label="In this guide" class="guide-jumps">
    ${panels.map(([key])=>`<button data-jump="${key}">${shortNames[key]}</button>`).join("")}
    <button data-jump="top" aria-label="Top of guide">${icon("up")}</button>
    </nav>`;
  body.innerHTML = `${navigation}<p role="status" class="guide-results" hidden></p>${panels.map(([,markup])=>markup).join("")}`;

  const details = [...root.querySelectorAll("[data-note]")];
  const field = root.querySelector('input[type="search"]');
  const expand = root.querySelector(".read-all");
  const allOpen = () => details.filter(node=>!node.hidden).every(node=>node.open);
  const updateExpand = () => {
    if (!expand) return;
    expand.disabled = !details.some(node=>!node.hidden);
    expand.innerHTML = icon("book") + (allOpen() && !expand.disabled ? " Collapse all" : " Expand all");
  };
  const toolGroups = [...root.querySelectorAll(".tool-group")];
  const previews = [...root.querySelectorAll(".show-notes")];
  for (const button of previews) {
    button.onclick = () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      if (expanded) {
        for (const node of button.parentElement.querySelectorAll("[data-note]:nth-child(n+5)")) node.open = false;
        button.scrollIntoView({block:"nearest"});
      }
    };
  }
  if (expand) expand.onclick = () => {
    const open = !allOpen();
    for (const button of previews) button.setAttribute("aria-expanded", String(open));
    for (const node of [...toolGroups,...details]) if (!node.hidden) node.open = open;
  };
  let saveFrame;
  if (field) field.disabled = false;
  for (const node of details) {
    const row = rows[node.dataset.note];
    const render = () => {
      const target = node.querySelector(".md");
      if (!node.open || target.childElementCount) return;
      renderMarkdown(target, row.text.trim());
      if (row.concept) illustrateConcept(target,row.name);
      if (row.tool) {
        const example=exampleFigure(row.name);
        if (example) target.append(example);
      }
      if (row.report) {
        const source = document.createElement("a");
        source.href = row.report.url;
        source.target = "_blank";
        source.rel = "noopener noreferrer";
        source.textContent = "Paraphrased from a " + row.report.company + " candidate report";
        source.className = "guide-source";
        target.append(source);
      }
    };
    node.addEventListener("toggle", () => {
      render();
      if (!root.isConnected) return;
      if (saveFrame) return;
      saveFrame = requestAnimationFrame(() => {
        saveFrame = 0;
        if (!root.isConnected) return;
        updateExpand();
        const opened = details.filter(d=>d.open).map(d=>d.dataset.note);
        history.replaceState({...history.state,opened},"");
      });
    });
    if (history.state?.opened?.includes(node.dataset.note)) {
      const group = node.closest(".tool-group");
      if (group) group.open = true;
      if (node.matches(":nth-child(n+5)")) node.parentElement.querySelector(".show-notes")?.setAttribute("aria-expanded","true");
      node.open = true;
      render();
    }
  }

  if (!field) return;
  updateExpand();
  function filter() {
    const term = field.value.trim().toLowerCase();
    root.classList.toggle("filtering",!!term);
    for (const node of details) {
      const {name,text,tool,concept} = rows[node.dataset.note];
      const example=(tool||concept) && visualExamples.get(name);
      const extra=example ? [example.title, ...example.steps.map(([,label,detail])=>label+" "+detail),tool?example.takeaway:""].join(" ") : "";
      const category = node.closest(".tool-group")?.querySelector("summary").textContent || "";
      node.hidden = !!term && !(category+" "+name+" "+text+" "+extra).toLowerCase().includes(term);
    }
    for (const item of root.querySelectorAll(".dependency-list div,.guide-insight,.guide-section > p,.guide-section > pre,.checkpoint")) {
      item.hidden = !!term && !item.textContent.toLowerCase().includes(term);
    }
    for (const el of root.querySelectorAll(".tool-group,.quick-checks,.guide-notes,.dependency-list")) {
      el.hidden = !el.querySelector(el.matches("dl") ? "div:not([hidden])" : "[data-note]:not([hidden]),.checkpoint:not([hidden])");
    }
    if (!term) for (const button of previews) {
      if (button.parentElement.querySelector("[data-note][open]:nth-child(n+5)")) button.setAttribute("aria-expanded","true");
    }
    const result = root.querySelector(".guide-results");
    const matchedFlow = filterFlow(term);
    const actions = root.querySelector(".guide-actions");
    if (actions) actions.hidden = !!term;
    for (const group of toolGroups) {
      group.open = term ? !group.hidden : !!group.querySelector("[data-note][open]");
    }
    let matches = 0;
    for (const section of root.querySelectorAll(".guide-section")) {
      section.hidden = !section.querySelector(":scope > :not(h3):not([hidden])");
      const tab = root.querySelector(`[data-jump="${section.dataset.section}"]`);
      if (tab) tab.hidden = section.hidden;
      if (!section.hidden) matches++;
    }
    result.hidden = !term || matchedFlow || matches > 0;
    result.textContent = "No matches in this guide. Try a shorter term or clear the search.";
    updateExpand();
    history.replaceState({...history.state,guideSearch:field.value},"");
  }
  field.addEventListener("input",filter);
  if (history.state?.guideSearch) {
    field.value = history.state.guideSearch;
    filter();
  }
  const thread = root.closest("#thread");
  const jumps = root.querySelector(".guide-jumps");
  if (!jumps) return;
  const sections = [...root.querySelectorAll(".guide-section")];
  function markSection() {
    if (!root.isConnected) return thread.removeEventListener("scroll",markSection);
    const bottom = jumps.getBoundingClientRect().bottom + 34;
    const current = sections.filter(section=>!section.hidden && section.getBoundingClientRect().top <= bottom).at(-1);
    for (const link of jumps.querySelectorAll("button")) {
      if (link.dataset.jump === current?.dataset.section) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    }
  }
  thread.addEventListener("scroll",markSection,{passive:true});
  markSection();
  root.addEventListener("click", event=>{
    const button = event.target.closest("button[data-jump]");
    if (!button) return;
    const key = button.dataset.jump;
    const section = key === "top" ? root : root.querySelector(`[data-section="${key}"]`);
    const offset = key === "top" ? 0 : thread.scrollTop + section.getBoundingClientRect().top - thread.getBoundingClientRect().top - root.querySelector(".guide-jumps").offsetHeight;
    const jumpFar = Math.abs(offset-thread.scrollTop) > thread.clientHeight*3;
    thread.scrollTo({top:offset,behavior:jumpFar || matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    section.focus({preventScroll:true});
  });
}

export async function mountGuide(thread, catalog, scrollTop) {
  const root = thread.querySelector(".topic-guide");
  if (!root) return;
  const topic = guideTopic(guideId(root.dataset.guide), catalog);
  const filterFlow = topic.id === "tools" ? () => false : bindFlow(root);
  try {
    const material = cache.get(topic.id) || await fetchGuide(topic.id);
    cache.set(topic.id,material);
    if (!root.isConnected) return;
    buildGuide(root, topic, material, filterFlow);
    if (scrollTop != null) thread.scrollTop = scrollTop;
  } catch (error) {
    if (!root.isConnected) return;
    const body = root.querySelector(".guide-body");
    body.innerHTML = '<p>Couldn’t load this guide.</p><button class="subject">Retry</button>';
    body.querySelector("button").onclick = ()=>mountGuide(thread,catalog,scrollTop);
    console.warn("Topic guide failed", error);
  }
}

export function checkAnswer(button) {
  const panel = button.closest(".checkpoint");
  const id = button.closest("[data-guide]").dataset.guide;
  const item = courses[id].examples[panel.dataset.example];
  for (const option of panel.querySelectorAll("[data-choice]")) option.setAttribute("aria-pressed", String(option === button));
  const correct = Number(button.dataset.choice) === item.correct;
  panel.classList.toggle("correct", correct);
  panel.querySelector("[role=status]").textContent = (correct ? "Exactly. " : "Try again. ") + item.reason;
}
