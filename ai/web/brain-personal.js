import { escapeHtml as esc, icon } from "./render.js";
import { tools, groups } from "./brain-data.js";
import { categories, dot, savedNames, skillCounts, skillStatus } from "./skill-profile.js";

const mark = key => `<i aria-hidden="true" style="--dot:${categories[key][1]}"></i>`;
export function skillBar(level) {
  const edit=`<button class="tb-edit" data-page="interview">${icon("user")} ${savedNames().length?"Edit skills":"Add my skills"}</button>`;
  if(!savedNames().length) return `<div class="tb-skillbar">${edit}<span>Personalize this map with your résumé or a list of skills.</span></div>`;
  const counts=skillCounts();
  return `<nav class="tb-skillbar" aria-label="Filter by skill status">${Object.entries(categories).map(([key,[label,,hint]])=>
    `<button data-filter-skill="${key}" title="${hint}" aria-pressed="${key===level}">${mark(key)}${label} <small>${counts[key]||0}</small></button>`).join("")}${edit}</nav>`;
}

export function skillDirectory(level) {
  const [label,,hint]=categories[level];
  const sections=[];
  for(const g of groups.values()) {
    const matches=g.items.filter(t=>skillStatus(t.id)?.key===level);
    if(!matches.length) continue;
    sections.push(`<section><h3>${esc(g.name)}</h3><div class="tb-catalog">${matches.map(t=>
      `<button class="tb-chip" data-tool="${t.id}"><span><b>${esc(t.name)}</b><small>${esc(["known","unrelated"].includes(level)?t.job:skillStatus(t.id).hint)}</small></span>${icon("chevron")}</button>`).join("")}</div></section>`);
  }
  return `<section class="tb-stage tb-directory"><h2>${label} skills</h2><p>${hint}. These counts cover topics on this map.</p>
    ${sections.join("") || "<p>No matching topics yet. Use the skills editor to update your list.</p>"}</section>`;
}

export function skillNote(id) {
  const state=skillStatus(id);
  if(!state)return "";
  return `<div class="tb-skill-note">${mark(state.key)} <strong>${categories[state.key][0]}</strong> ${esc(state.hint)}</div>`;
}

// Use a single marker for each clickable topic, including search results and
// the non-interactive selected node. The branch illustration already has dots.
export function addMarkers(root) {
  if (!savedNames().length) return;
  for (const el of root.querySelectorAll("button[data-tool],.tb-node[data-current],[data-topic-marker]")) {
    const id=el.dataset.tool||el.dataset.current||el.dataset.topicMarker;
    if(!tools.has(id) || el.querySelector(":scope > .skill-dot")) continue;
    el.insertAdjacentHTML("beforeend",dot(id));
    if (el.hasAttribute("aria-label")) el.setAttribute("aria-label",el.getAttribute("aria-label")+", "+el.lastElementChild.title);
  }
  for(const point of root.querySelectorAll(".brain-dot")) {
    const state=skillStatus(point.dataset.tool);
    const [label,color]=categories[state.key];
    point.querySelector("circle:last-child").setAttribute("fill",color);
    point.querySelector("title").textContent+=" · "+label;
  }
}
