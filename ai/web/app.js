import "./studio/choice.js";
import {mountShell} from "./studio/shell.js";
import {spokenQuestions} from "./resume.js";
import { fetchCatalog, fetchEntry, searchNotes, streamChat, suggestQuestions } from "./api.js";
import { openWorkshop, workshopShortcut } from "./workshop.js";
import { coachPages, renderCoach, navigation, bindCoach, restoreCoach } from "./coach.js";
import { guideId, guideTopic } from "./course.js";
import { offerAnimation } from "./fundamentals.js";
import { decisionPanel } from "./decisions.js";
import { illustrateAnswer, answerWithExamples } from "./answer-visuals.js";
import { setupVoice } from "./voice.js";
import { presentChoices, presentInterview, presentPath } from "./chat-presenter.js";
import { topicDot } from "./skill-profile.js";
import { escapeHtml, icon, markdownToText, renderMarkdown, withCardsAsText } from "./render.js";
import { deleteConversation, getConversation, listConversations, newConversation, saveConversation } from "./store.js";
import { openZoom } from "./zoom.js";
import { enhanceScoring, isQuestionSet, refreshScoring, scorecardText } from "./scoring.js";

const $ = selector => document.querySelector(selector);
const thread = $("#thread");
const input = $("#input");
let countdown;
const composer = $("#composer");
const sendButton = $("#send");
const voice = setupVoice(composer, input, autosize);
$("#voice").addEventListener("click",()=>window.speechSynthesis?.cancel(),true);
const topicFilter = $("#topic-filter");

const state = {
  catalog: null,
  page: "home",
  labels: {},
  conversation: newConversation(),
  controller: null,
};

/**
 * Screens visited in this tab, kept in step with the browser's history: `at` is the current screen,
 * `max` the furthest one Forward can reach, `scroll` the scroll position each screen was left at.
 */
const nav = { at: 0, max: 0, scroll: {} };
const NAV_KEY = "tmh.nav";

const KIND_LABELS = { question: "Interview question", "follow-up": "Follow-up", note: "Note", role: "Role", term: "Term", roadmap: "Roadmap" };
const KIND_CLASS = { question: "k-question", "follow-up": "k-follow", note: "k-note", role: "k-role", term: "k-term", roadmap: "k-roadmap" };

const COMMANDS = [
  { name: "interview", hint: "topic", text: "Prepare me for a {} interview", desc: "Drill interview questions on a topic" },
  { name: "quiz", hint: "topic", text: "Quiz me on {}", desc: "One question at a time" },
  { name: "explain", hint: "concept", text: "Explain {}", desc: "Clear explanation with key points" },
  { name: "code", hint: "concept", text: "Show a code example for {}", desc: "Working code with notes" },
  { name: "diagram", hint: "concept", text: "Show a diagram of {}", desc: "Visual: how it works and connects" },
  { name: "compare", hint: "A vs B", text: "Compare {}", desc: "Side-by-side table" },
  { name: "debug", hint: "problem", text: "Help me debug: {}", desc: "Root-cause checklist" },
  { name: "roadmap", hint: "role or topic", text: "Roadmap to become a {}", desc: "Step-by-step checklist" },
  { name: "role", hint: "role", text: "What does a {} do?", desc: "Role, skills, salary, next moves" },
  { name: "cheat-sheet", hint: "topic (optional)", text: "{} cheat sheet", bare: "Cheat sheets", desc: "Key concepts of a topic on one page" },
  { name: "quick-traps", hint: "topic (optional)", text: "{} quick traps", bare: "Quick traps", aliases: ["traps"], desc: "Tricky spots interviewers love, with the right answer" },
  { name: "one-liners", hint: "topic (optional)", text: "{} one-liners", bare: "One-liners", desc: "Top questions, each answered in one sentence" },
  { name: "vs", hint: "topic, or A vs B", text: "{} comparisons", bare: "Comparisons", pair: "Compare {}", desc: "Side-by-side “X vs Y” tables" },
  { name: "predict-output", hint: "topic (optional)", text: "{} predict the output", bare: "Predict the output", aliases: ["output"], desc: "What does this code print?" },
  { name: "code-snippets", hint: "topic (optional)", text: "{} code snippets", bare: "Code snippets", aliases: ["snippets"], desc: "Must-know code to write from memory" },
  { name: "explain-like-5", hint: "topic or concept", text: "Explain {} like I'm 5", bare: "Explain like I'm 5", aliases: ["eli5"], desc: "Hard ideas as everyday analogies" },
  { name: "revise", hint: "topics (optional)", text: "Revise {}", bare: "Revise", desc: "10 random flashcards; tap to check" },
];

// ---------- Small helpers ----------

function toast(message, tone = "info") {
  const element = document.createElement("div");
  element.className = `toast ${tone}`;
  element.innerHTML = `${icon(tone === "error" ? "alert" : "check")}<span>${escapeHtml(message)}</span>`;
  $("#toasts").append(element);
  setTimeout(() => element.classList.add("leaving"), 2600);
  setTimeout(() => element.remove(), 3000);
}

async function copyText(text, label = "Copied") {
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
  } catch {
    toast("Copy is not available here", "error");
  }
}

function prettyModel(id) {
  if (!id) return "Claude";
  const [family, ...version] = id.replace(/^claude-/, "").split("-");
  return `Claude ${family.charAt(0).toUpperCase()}${family.slice(1)} ${version.join(".")}`.trim();
}

function topicLabel(id) {
  return state.labels[id] ?? id;
}

/** GitHub page for a source, scrolled to its lines. */
function lineAnchor(item) {
  if (!item.startLine) return "";
  const end = item.endLine && item.endLine !== item.startLine ? `-L${item.endLine}` : "";
  return `#L${item.startLine}${end}`;
}

function sourceUrl(item) {
  if (!item?.path || !state.catalog?.github) return null;
  const path = item.path.split("/").map(encodeURIComponent).join("/");
  const lines = lineAnchor(item);
  // ?plain=1 shows Markdown as source, so the line anchor lands on the exact entry.
  const plain = /\.md$/i.test(item.path) && lines ? "?plain=1" : "";
  return `${state.catalog.github}${path}${plain}${lines}`;
}

// ---------- Back / Forward navigation ----------
// Every new question and every chat switch is a screen in the browser's history. Back and Forward
// (buttons, Alt+← / Alt+→, or the browser's own) return to a screen exactly as it was left: same chat,
// same scroll position, same open sections and ticked items, without asking anything again.

function loadNav() {
  // A fresh link in the same tab has no Forward history from the previous visit.
  if (!Number.isInteger(history.state?.tmh)) return;
  try {
    Object.assign(nav, JSON.parse(sessionStorage.getItem(NAV_KEY) ?? "{}"));
  } catch {
    // Starts a fresh history; navigation still works.
  }
  nav.at = history.state.tmh;
  nav.max = Math.max(nav.max, nav.at);
}

function saveNav() {
  try {
    sessionStorage.setItem(NAV_KEY, JSON.stringify(nav));
  } catch {
    // Not saved; positions are kept for this page only.
  }
}

function screenUrl(id, page) {
  if (id) return "?c=" + encodeURIComponent(id);
  if (!page || page === "home") return "?view=home";
  return "?view=" + encodeURIComponent(page);
}

/** Note where the current screen is scrolled to, so returning to it lands in the same place. */
function rememberScroll() {
  nav.scroll[nav.at] = thread.scrollTop;
  saveNav();
}

/** Start a new screen for chat `id`; screens ahead of the current one are dropped, as in a browser. */
function pushScreen(id, page = null) {
  rememberScroll();
  nav.at += 1;
  nav.max = nav.at;
  for (const key of Object.keys(nav.scroll)) if (Number(key) >= nav.at) delete nav.scroll[key];
  history.pushState({ tmh: nav.at, c: id, page }, "", screenUrl(id, page));
  saveNav();
  updateNavButtons();
}

/** Update the current screen's chat without adding a history entry. */
function replaceScreen(id) {
  const url = ["library","interview","fundamentals","seminars"].includes(state.page) && new URLSearchParams(location.search).get("view") === state.page
    ? location.search : screenUrl(id, state.page);
  history.replaceState({ ...history.state, tmh:nav.at, c:id, page:state.page }, "", url);
}

function updateNavButtons() {
  $("#back").hidden = nav.at <= 0;
  $("#forward").hidden = nav.at >= nav.max;
}

/** The browser moved to another screen (Back or Forward): show it as it was left. */
function showScreen(screen) {
  voice.stop();
  closeSidebar();
  closeOverlays();
  dismissMatches();
  rememberScroll();
  nav.at = screen.tmh;
  saveNav();
  updateNavButtons();
  const top = nav.scroll[nav.at];
  if (screen.c === state.conversation.id && !state.page) {
    if (top !== undefined) settleScroll(top);
    return;
  }
  // A different chat: stop any answer still being written there; it is saved as far as it got.
  voice.leave();
  if (state.controller) state.controller.abort();
  state.conversation = (screen.c && getConversation(screen.c)) || newConversation();
  state.page = state.conversation.messages.length ? null : (Object.hasOwn(coachPages, screen.page) ? screen.page : "home");
  topicFilter.value = state.conversation.topic ?? "";
  withTransition(() => {
    renderThread({ scrollTop: top });
    renderRecent();
  });
}

/** Scroll to `top` and keep it there while an earlier smooth scroll winds down. */
function settleScroll(top) {
  const apply = () => {
    // Only correct small drift; a large difference means the reader has scrolled since.
    if (Math.abs(thread.scrollTop - top) < 80) thread.scrollTo({ top, behavior: "instant" });
    updateJump();
  };
  thread.scrollTo({ top, behavior: "instant" });
  requestAnimationFrame(apply);
  setTimeout(apply, 250);
  setTimeout(apply, 600);
}

// The browser's history drives both buttons, so its own Back and Forward behave the same way.
function goBack() {
  if (nav.at > 0) history.back();
}

function goForward() {
  if (nav.at < nav.max) history.forward();
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Run a DOM update as an animated page change (View Transitions API) where the browser supports it. */
function withTransition(update) {
  if (!document.startViewTransition || reducedMotion() || document.hidden) return update();
  // Resizing can cancel the visual snapshot while the navigation still completes.
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => {});
  return transition;
}

/** Line icon for each sidebar item. */
const NAV_ICONS = {
  html: "code", css: "brush", javascript: "braces", typescript: "braces", react: "atom", angular: "hexagon", rxjs: "waves",
  nodejs: "server", java: "coffee", spring: "leaf", "spring-security": "lock", "spring-cloud": "cloud", microservices: "boxes",
  "rest-api": "plug", "database/sql": "database", devops: "infinity", aws: "cloud", "web-architecture": "network", "web-vitals": "gauge",
  dsa: "graduation", messaging: "route", ai: "sparkles",
  "system-design": "compass", "design-patterns": "puzzle", testing: "flask", git: "branch", caching: "zap", networking: "globe", behavioral: "users", salary: "wallet", "terraform": "boxes", "leadership": "compass", "python": "code",
  "linux": "terminal", "security": "lock", "observability": "eye", "agile": "refresh", "job-search": "target", "data-engineering": "filter",
  "it-roles": "briefcase", "it-terminology": "book", "tech-stack": "layers", "it-careers": "trend", roadmaps: "map",
};

/**
 * Bring a question to the top of the view. Its answer then grows below it without moving the page,
 * so the reader starts at the beginning of the answer instead of chasing the end of it.
 */
function anchorToQuestion(questionElement, { smooth = true } = {}) {
  if (!questionElement) return;
  following = false;
  for (const old of thread.querySelectorAll(".msg.latest")) old.classList.remove("latest");
  questionElement.nextElementSibling?.classList.add("latest");
  thread.style.setProperty("--thread-h", `${thread.clientHeight}px`);
  const top = Math.max(questionElement.offsetTop - 16, 0);
  const near = Math.abs(top - thread.scrollTop) < thread.clientHeight * 1.5;
  thread.scrollTo({ top, behavior: smooth && near && !reducedMotion() ? "smooth" : "auto" });
}

/** "Jump to latest" appears only when the end of the answer is out of view. */
function updateJump() {
  const below = thread.scrollHeight - thread.scrollTop - thread.clientHeight;
  $("#jump").hidden = following || below < 120 || !state.conversation.messages.length;
}

/**
 * "Jump to latest": go to the end and stay there while the answer is still being written or its
 * diagrams and images are still loading. A plain scroll would stop at the old end and leave the
 * reader short of it. Scrolling up yourself stops following.
 */
let following = false;
function jumpToLatest() {
  following = true;
  $("#jump").hidden = true;
  const started = performance.now();
  let height = 0;
  let steadySince = started;
  thread.scrollTo({ top: thread.scrollHeight, behavior: reducedMotion() ? "auto" : "smooth" });
  const step = now => {
    if (!following) return;
    if (thread.scrollHeight !== height) {
      height = thread.scrollHeight;
      steadySince = now;
    }
    // Let the smooth scroll run first, then keep pinned to the end as the content grows.
    const atEnd = thread.scrollHeight - thread.scrollTop - thread.clientHeight <= 2;
    if (now - started > 450 && !atEnd) thread.scrollTo({ top: thread.scrollHeight, behavior: "auto" });
    // Stop once the end is reached and stays put; a phone's fling can hold the scroll for a moment.
    if (!state.controller && now - steadySince > 900 && (atEnd || now - started > 4000)) return stopFollowing();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function stopFollowing() {
  if (!following) return;
  following = false;
  updateJump();
}

function setStreaming(active) {
  if (active) voice.setEnabled(false);
  document.body.classList.toggle("is-streaming", active);
  sendButton.innerHTML = icon(active ? "stop" : "up");
  sendButton.setAttribute("aria-label", active ? "Stop" : "Send");
  sendButton.classList.toggle("stop", active);
}

function autosize() {
  input.style.height = "auto";
  const ghostHeight = $("#ghost").hidden ? 0 : $("#ghost").scrollHeight;
  input.style.height = `${Math.min(Math.max(input.scrollHeight, ghostHeight), 220)}px`;
}

// ---------- Suggested next words (Tab or → to accept) ----------

/** Openings worth completing while typing. */
const STARTERS = [
  "Explain ",
  "What is the difference between ",
  "Roadmap to become a ",
  "Where do I start?",
];

const suggest = { text: "", hits: [], query: "", timer: 0 };

/** Next steps offered by the latest answer ("Generate another set of these interview questions"). */
function latestFollowUps() {
  const last = [...state.conversation.messages].reverse().find(message => message.role === "assistant");
  return last?.done?.followUps ?? [];
}

/** The best completion of what is typed, or with nothing typed the latest answer's first next step. */
function pickSuggestion(typed) {
  if (activeMock(state.conversation.messages) || typed.startsWith("/") || typed.includes("\n")) return "";
  if (!typed.trim()) return "";
  if (typed.trim().length < 2) return "";
  const lower = typed.toLowerCase();
  const candidates = [...latestFollowUps(), ...suggest.hits, ...STARTERS].filter(text=>!isPracticeCommand(text));
  return candidates.find(text => text.length > typed.length && text.toLowerCase().startsWith(lower)) ?? "";
}

function renderSuggestion() {
  const typed = input.value;
  const text = state.controller || composer.classList.contains("answering") ? "" : pickSuggestion(typed);
  suggest.text = text;
  const ghost = $("#ghost");
  ghost.hidden = !text;
  ghost.querySelector(".ghost-typed").textContent = typed;
  ghost.querySelector(".ghost-rest").textContent = text.slice(typed.length);
  // The ghost text replaces the placeholder while it shows.
  input.classList.toggle("has-ghost", Boolean(text));
  // Phones have no Tab or → key: a button takes the suggestion there.
  $("#suggest-use").hidden = !text;
  $("#ghost-hint").textContent = text ? `Suggestion: ${text}. Press Tab to use it.` : "";
  autosize();
}

const matches = $("#matches");
let selection = -1;
let lookup = 0;
function dismissMatches() {
  clearTimeout(suggest.timer);
  lookup++;
  matches.hidden = true;
  selection = -1;
  input.removeAttribute("aria-activedescendant");
  suggest.hits = [];
}

document.addEventListener("pointerdown", event => {
  if (!matches.contains(event.target) && event.target !== input) dismissMatches();
});

function fetchSuggestions() {
  dismissMatches();
  const ticket = lookup;
  const typed = input.value.trim();
  if (typed.length < 2 || typed.length > 200 || typed.startsWith("/") || input.value.includes("\n") ||
      state.controller || activeMock(state.conversation.messages)) return;
  suggest.timer = setTimeout(async () => {
    try {
      const questions = await suggestQuestions(input.value, topicFilter.value);
      if (ticket !== lookup || input.value.trim() !== typed) return;
      suggest.hits = questions.filter(q => q.toLowerCase() !== typed.toLowerCase()).slice(0, 5);
      matches.innerHTML = suggest.hits.map((q, i) =>
        `<button type="button" tabindex="-1" role="option" aria-selected="false" id="match-${i}" data-ask="${escapeHtml(q)}">${icon("arrow")}<span>${escapeHtml(q)}</span></button>`).join("");
      matches.hidden = !suggest.hits.length;
      renderSuggestion();
      if (!matches.hidden) $("#ghost-hint").textContent += " Use arrow keys to choose a question and Enter to ask.";
    } catch {
      // No suggestions this time; typing still works.
    }
  }, 160);
}

/** Tab or → at the end of the text takes the suggestion. */
function acceptSuggestion() {
  if (!suggest.text) return false;
  dismissMatches();
  input.value = suggest.text;
  input.setSelectionRange(input.value.length, input.value.length);
  renderSuggestion();
  return true;
}

// ---------- Sidebar ----------


function renderSidebar() {
  const { atlas } = state.catalog;
  // Names only, alphabetical: the sidebar is navigation, not statistics.
  const topics = [...state.catalog.topics].sort((a, b) => a.label.localeCompare(b.label));
  const navItem = item => `<li><button type="button" class="nav-item" ${item.guide ? `data-page="${guideId(item.id)}"` : `data-ask="Explore ${escapeHtml(item.label)}" data-overview="${escapeHtml(item.id)}"`} title="${escapeHtml(item.description ?? item.label)}">${icon(NAV_ICONS[item.id] ?? "book", "nav-ic")}<span>${escapeHtml(item.label)}</span>${topicDot(item.id,item.label)}</button></li>`;
  $("#hub-nav").innerHTML = navigation(topics.length);
  syncPage();
  const quick = ["java","spring","angular","database/sql","devops","python","ai"];
  $("#topic-list").innerHTML = quick.map(id => topics.find(t=>t.id===id)).filter(Boolean).map(navItem).join("");
  topicFilter.innerHTML = `<option value="">All topics</option>` + [...topics, ...atlas.filter(item => item.id !== "it-terminology")].map(topic => `<option value="${escapeHtml(topic.id)}">${escapeHtml(topic.label)}</option>`).join("");
  topicFilter.value = state.conversation.topic ?? "";
  const engine = $("#engine");
  const claude = state.catalog.answerMode === "claude";
  engine.className = `engine ${claude ? "on" : "notes"}`;
  engine.innerHTML = `<i class="dot"></i><span>${claude ? escapeHtml(prettyModel(state.catalog.model)) : "Answers from your notes"}</span>`;
  renderRecent();
}

// Keep the guide shortcuts and an open map in sync with saved changes,
// including changes made to the profile from a second tab.
addEventListener("tmh-skills", () => {
  if (!state.catalog) return;
  renderSidebar();
  if (["library"].includes(state.page) && !state.conversation.messages.length) {
    renderThread({scrollTop:thread.scrollTop});
  }
});

function renderRecent() {
  const list = listConversations();
  $("#recent-list").closest("details").hidden = !list.length;
  $("#recent-list").innerHTML = list.length
    ? list
        .map(item => `<li class="${item.id === state.conversation.id ? "active" : ""}"><button type="button" class="nav-item" data-open="${escapeHtml(item.id)}">${icon("message", "nav-ic")}<span>${escapeHtml(item.title)}</span></button><button type="button" class="recent-del" data-delete="${escapeHtml(item.id)}" aria-label="Delete chat">${icon("trash")}<span class="del-confirm">Delete?</span></button></li>`)
        .join("")
    : `<li class="recent-empty">No chats yet</li>`;
}

/** Remember which sidebar sections are open. */
function restoreSections() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("tmh.sections") ?? "{}");
  } catch {
    saved = {};
  }
  for (const section of document.querySelectorAll("details[data-section]")) {
    if (section.dataset.section in saved) section.open = Boolean(saved[section.dataset.section]);
    section.addEventListener("toggle", () => {
      saved[section.dataset.section] = section.open;
      try {
        localStorage.setItem("tmh.sections", JSON.stringify(saved));
      } catch {
        // Not saved; the section still works.
      }
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0b0e1a" : "#ffffff";
  document.querySelector(".theme-icon use")?.setAttribute("href", theme === "dark" ? "#i-sun" : "#i-moon");
}

function toggleTheme() {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  // Cross-fade the whole page between themes.
  document.documentElement.classList.add("theming");
  withTransition(() => applyTheme(next));
  setTimeout(() => document.documentElement.classList.remove("theming"), 600);
  try {
    localStorage.setItem("tmh.theme", next);
  } catch {
    // Theme still switches for this visit.
  }
}

// ---------- Career Atlas (same page) ----------
// The Atlas opens over the chat at /#atlas/<section>. The chat stays loaded underneath, so
// "Chat" in the Atlas (or the browser's Back) returns to the same conversation and scroll position.
const ATLAS_PAGE = "/atlas/IT_Roles_Terminology_Atlas.html";
const atlasView = $("#atlas-view");
let atlasFrame = null;
/** Marks the history entry openAtlas() created, so "Chat" can step back to the screen before it. */
let atlasToken = null;
let atlasReturnFocus = null;

/** The section in the address (#atlas/salary → "salary", #atlas → ""), or null when the Atlas is not open. */
function atlasSection() {
  const match = /^#atlas(?:\/(.*))?$/.exec(location.hash);
  return match ? decodeURIComponent(match[1] ?? "") : null;
}
const atlasUrl = section => `${location.pathname}${location.search}#atlas/${section}`;

function syncAtlasTheme() {
  const theme = document.documentElement.getAttribute("data-theme");
  try {
    localStorage.setItem("atlas-theme", theme);
    const root = atlasFrame?.contentDocument?.documentElement;
    if (root && root.dataset.theme !== theme) root.dataset.theme = theme;
  } catch {
    // The Atlas keeps its own theme.
  }
}

/** Opening or closing the Atlas: one quick cross-fade of the whole page. */
function atlasTransition(update) {
  if (!document.startViewTransition || reducedMotion() || document.hidden) return update();
  document.documentElement.classList.add("atlas-switch");
  withTransition(update).finished.finally(() => document.documentElement.classList.remove("atlas-switch"));
}

function showAtlas(section) {
  voice.stop();
  section = section || "overview";
  syncAtlasTheme();
  if (!atlasFrame) {
    atlasFrame = document.createElement("iframe");
    atlasFrame.className = "atlas-frame";
    atlasFrame.title = "Career Atlas";
    const atlasTarget = new URL(ATLAS_PAGE, location.origin);
    atlasTarget.searchParams.set("embed","1");
    atlasTarget.hash = section;
    atlasFrame.src = atlasTarget.href;
    atlasView.append(atlasFrame);
  } else {
    try {
      // replace(): changing sections must not add history entries of its own. The URL is absolute:
      // a bare "#x" would resolve against this page, not the Atlas.
      const frameLocation = atlasFrame.contentWindow.location;
      if (frameLocation.hash.slice(1) !== section) frameLocation.replace(`${ATLAS_PAGE}?embed=1#${section}`);
    } catch {
      atlasFrame.src = `${ATLAS_PAGE}?embed=1#${section}`;
    }
  }
  const reveal = () => {
    atlasView.hidden = false;
    $("#shell").inert = true;
    document.body.classList.add("atlas-open");
    document.title = "Career Atlas · Tech-Mastery-Hub";
  };
  if (atlasView.hidden) {
    atlasReturnFocus = document.activeElement;
    atlasTransition(reveal);
  } else reveal();
  atlasFrame.focus();
}

function hideAtlas() {
  if (atlasView.hidden) return;
  atlasTransition(() => {
    atlasView.hidden = true;
    document.body.classList.remove("atlas-open");
    $("#shell").inert = false;
    document.title = $("#chat-title").textContent + " · Tech Mastery Hub";
    (atlasReturnFocus?.isConnected ? atlasReturnFocus : thread).focus({ preventScroll: true });
  });
}

/** Open the Atlas as a new screen in the browser's history. */
function openAtlas(section = "overview") {
  closeOverlays();
  closeSidebar();
  rememberScroll();
  atlasToken = `${Date.now()}`;
  history.pushState({ ...history.state, atlas: section, opened: atlasToken }, "", atlasUrl(section));
  // Screens ahead of this one are gone from the browser's history.
  nav.max = nav.at;
  saveNav();
  updateNavButtons();
  showAtlas(section);
}

/** "Chat" in the Atlas: step back to the chat screen it was opened from. */
function leaveAtlas() {
  // A new step for the chat (the Atlas pages you visited are steps of their own), so the browser's Back
  // returns to the Atlas page you left, then through the Atlas pages before it.
  hideAtlas();
  pushScreen(state.page ? null : state.conversation.id, state.page);
}

addEventListener("message", event => {
  if (event.origin !== location.origin || !atlasFrame || event.source !== atlasFrame.contentWindow || event.data?.source !== "atlas") return;
  const { type } = event.data;
  if (type === "brain") { location.assign("/?view=explorer"); return; }
  if (type === "close") leaveAtlas();
  else if (type === "route" && !atlasView.hidden && typeof history.state?.atlas === "string") {
    const section = String(event.data.hash || "overview").slice(0, 200);
    if (section !== history.state.atlas) history.replaceState({ ...history.state, atlas: section }, "", atlasUrl(section));
  } else if (type === "theme" && (event.data.theme === "dark" || event.data.theme === "light") && event.data.theme !== document.documentElement.getAttribute("data-theme")) {
    applyTheme(event.data.theme);
    try {
      localStorage.setItem("tmh.theme", event.data.theme);
    } catch {
      // Theme still switches for this visit.
    }
  }
});

// Anything marked data-atlas="<section>" opens the Atlas here (Ctrl/⌘-click on a link still opens a new tab).
document.addEventListener("click", event => {
  const target = event.target.closest("[data-atlas]");
  if (!target || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  if (target.dataset.atlas?.startsWith("roletest")) {
    openPage("interview");
    return;
  }
  openAtlas(target.dataset.atlas || "overview");
});

// ---------- Learning pages ----------
function syncPage(mockSession=false) {
  window.speechSynthesis?.cancel();
  closeExtraActions();
  if (!state.page && composer.parentElement !== $("#chat")) $("#chat").append(composer);
  topicFilter.closest(".topic-filter").classList.toggle("active", Boolean(topicFilter.value));
  const label = coachPages[state.page] || state.conversation.title;
  $("#chat-title").textContent = label;
  document.title = label + " · Tech Mastery Hub";
  document.body.dataset.view = state.page || "chat";
  const studioView=state.page==="seminars"?"references":
    ["interview","library"].includes(state.page) || (!state.page && (mockSession || state.conversation.messages.some(m=>m.mock||m.done?.view?.startsWith("mock")))) ? "interviews":null;
  document.body.classList.toggle("unified",!!studioView);
  mountShell(studioView,{onCommand:openPalette});
  const tabs=$("#studioTabs");
  tabs.hidden=studioView!=="interviews";
  tabs.querySelector("[data-action=export]").hidden=!!state.page;
  for(const tab of tabs.querySelectorAll("[data-page]"))tab.setAttribute("aria-current",tab.dataset.page===state.page?"page":"false");
  const active = state.page;
  for (const link of document.querySelectorAll("#topic-list [data-page]")) {
    if (link.dataset.page === state.page) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  for (const item of document.querySelectorAll("#hub-nav [data-page]")) {
    if (item.dataset.page === active) {
      item.setAttribute("aria-current", "page");
      if(item.closest(".hub-group")) item.closest(".hub-group").open = true;
    }
    else item.removeAttribute("aria-current");
  }
  $("#jump").hidden = true;
  updateNavButtons();
}

function notebookLink(page,note){
  if(page==="fundamentals")return "?view=library"+(note?"&note="+encodeURIComponent(note):"");
  if(["paths","tools"].includes(page))return "?view=library";
  const book=page==="map"?"web-architecture":guideTopic(page,state.catalog)?.id;
  return book?"?view=library&book="+encodeURIComponent(book)+(page==="map"?"&journey=checkout":""):"";
}

function openPage(page, trigger) {
  if (!Object.hasOwn(coachPages, page)) return;
  closeSidebar();
  closeOverlays();
  const legacy=notebookLink(page,trigger?.dataset.fundamental);
  if(legacy)page="library";
  if (state.page !== page) pushScreen(null,page);
  if(legacy)history.replaceState(history.state,"",legacy);
  if (page === "seminars" && trigger?.dataset.course) {
    history.replaceState(history.state, "", "?view=seminars&film="+encodeURIComponent(trigger.dataset.course));
  }

  if (page === "interview" && trigger?.classList.contains("tb-edit")) {
    history.replaceState({...history.state,editSkills:true}, "");
  }
  loadConversation(null, { page, remember: false });
}

bindCoach(thread);

// ---------- Messages ----------

function interviewLabel(text) {
  const match=/^Mock interview \((mixed|practice|reported), (\d+) min, (coding|discussion)(?:, ([^()]+))?\): (.+)$/i.exec(text);
  if(!match) return text.replace(/^Mock interview \((mixed|practice|reported)\): /i,"Interview me on ");
  const skills=match[5].split(", ");
  const focus=skills.length>6 ? skills.slice(0,4).join(", ")+" and "+(skills.length-4)+" more skills" : match[5];
  return (match[4]||"Interview")+" · "+match[2]+" min · "+focus;
}

function userView(message) {
  const element = document.createElement("article");
  element.className = "msg user";
  element.innerHTML = `<div class="bubble"><p></p></div>`;
  element.querySelector("p").textContent = interviewLabel(message.content);
  if(message.mock?.coding) element.classList.add("code-submission");
  return element;
}

/** Shown only when something needs the reader's attention. */
function groundingHtml(message) {
  const done = message.done;
  if (!done) return "";
  // Overviews and plans are built from the notes' structure; there is nothing to verify.
  if (["overview", "plan", "pick", "setup", "mock"].includes(done.view)) return "";
  const g = done.grounding;
  const sources = message.meta?.evidence.length ?? 0;
  if (g.invalid.length) return `<span class="grounding warn">${icon("alert")}Refers to a source that doesn't exist</span>`;
  if (!sources) return `<span class="grounding">${icon("info")}Not found in your notes</span>`;
  if (message.meta?.confidence === "low") return `<span class="grounding">${icon("info")}Not covered directly by your notes</span>`;
  if (g.generatedSection) return `<span class="grounding mixed">${icon("info")}Includes information not from your notes</span>`;
  if (g.uncited) return `<span class="grounding warn">${icon("alert")}Check the sources for this answer</span>`;
  // A normal answer from the notes needs no label.
  return "";
}

/** Only what helps: a link to the sources, and which AI model wrote the answer when one did. */
function assistantHead(message) {
  const meta = message.meta;
  if (!meta) return "";
  const mode = message.done?.answerMode ?? meta.answerMode;
  const model = mode === "claude" && message.done ? `<span class="mode">${escapeHtml(prettyModel(message.done.model ?? state.catalog?.model))}</span>` : "";
  // Read the local source without losing the thread. GitHub is available in the viewer.
  const cited = [...new Set(Array.from((message.content || "").matchAll(/\[(\d{1,2})\]/g), match => Number(match[1])))]
    .filter(number => number >= 1 && number <= meta.evidence.length);
  const sourceNumbers = cited.length ? cited : meta.evidence.map((_, index) => index + 1);
  const sources = sourceNumbers.length ? `<span class="src-list" aria-label="Answer sources">${sourceNumbers.map(number => {
    const entry = meta.evidence[number - 1];
    return `<button type="button" class="src-btn" data-entry-open="${escapeHtml(entry.id)}" aria-label="Open source ${number}: ${escapeHtml(entry.question)}">${number}</button>`;
  }).join("")}</span>` : "";
  const mock = message.done?.mock;
  const step = mock ? `<progress aria-label="Interview questions answered" value="${mock.index}" max="${mock.ids.length}"></progress>` : "";
  const interviewing = mock || message.done?.view === "mock";
  const tutor = interviewing ? "Interview coach" : "Tech tutor";
  return `<span class="who">${icon(interviewing ? "message" : "graduation")}${tutor}</span>${step}${model}${sources}`;
}

function assistantView(message, index) {
  const element = document.createElement("article");
  element.className = "msg assistant";
  element.dataset.index = String(index);
  element.innerHTML = `<div class="bubble">
      <header class="msg-head"></header>
      <div class="guide-slot"></div>
      <div class="status-line" aria-live="polite"><span class="status-text">Searching your notes</span></div>
      <div class="skeleton" aria-hidden="true"><span></span><span></span><span class="short"></span></div>
      <div class="md"></div>
      <div class="decision-slot"></div>
      <div class="notice" hidden></div>
      <footer class="msg-foot" hidden></footer>
      <div class="followups"></div>
    </div>`;
  updateAssistant(element, message, { final: Boolean(message.done || message.error) });
  return element;
}

/** Is this answer the interview-prep stack picker (not a roadmap checklist)? */
const isPrepPicker = message => message?.done?.view === "pick";
/** Is this answer the setup checklist for an interviewer's question set? */
const isSetSetup = message => message?.done?.view === "setup";
/** What kind of checklist an answer is: "set", "prep" or a learning roadmap (false). */
const checklistKind = message => (isSetSetup(message) ? "set" : isPrepPicker(message) ? "prep" : false);

/** Text of the plan bar for `picked` selected items. */
function planBarText(picked, prep) {
  if (prep === "set") return `${picked ? `${picked} selected.` : "Select the options for your interview."} The tutor will build a timed question set with expected answers.`;
  if (prep) {
    const lead = picked ? `${picked} selected.` : "Select the stacks your interview will cover.";
    return `${lead} The tutor will list the key questions to practise for each.`;
  }
  const lead = picked ? `${picked} selected.` : "Select the topics you want to learn.";
  return `${lead} The tutor will put them in the right order.`;
}

function planBarHtml(index, picked, prep) {
  const disabled = picked ? "" : "disabled";
  const label = prep === "set" ? "Build question set" : prep ? "Build my interview prep" : "Build my learning plan";
  return `<div class="plan-bar"><span>${planBarText(picked, prep)}</span><button type="button" class="btn btn-primary" data-plan="${index}" ${disabled}>${icon("list")}<span>${label}</span></button></div>`;
}


function renderAnswerBody(element, message, final, index) {
  const body = element.querySelector(".md");
  const evidence = message.meta?.evidence ?? [];
  const { tasks } = renderMarkdown(body, message.content, {
    evidenceCount: evidence.length,
    entryId: n => evidence[n - 1]?.id,
    final,
    checks: message.checks ?? {},
    open: message.open ?? {},
  });
  element.classList.toggle("streaming", !final);
  if (!final && message.content) body.insertAdjacentHTML("beforeend", `<span class="caret"></span>`);
  // A checklist (roadmap or study path) can be turned into a learning plan.
  if (final && tasks && message.done?.view !== "plan") {
    // Count the ticked boxes on screen: some checklists arrive with options already ticked.
    const picked = body.querySelectorAll("input[data-check]:checked").length;
    body.insertAdjacentHTML("beforeend", planBarHtml(index, picked, checklistKind(message)));
  }
  // An interviewer's question set becomes a live scoring sheet.
  if (final && isQuestionSet(message)) enhanceScoring(body, message);
  if (!final) return;
  illustrateAnswer(body,message);
  if (message.done?.view === "answer") offerAnimation(body,evidence[0]);
  const mock = message.done?.mock;
  if (mock) presentInterview(body, mock, topicLabel(mock.topic));
  else {
    presentPath(body, state.catalog.topics, message.open);
    presentChoices(body);
  }
}

const retryButton = (index, label) =>
  `<button type="button" class="ghost-btn" data-retry="${index}">${icon("refresh")}<span>${label}</span></button>`;

function renderNotice(element, message, index) {
  const notice = element.querySelector(".notice");
  const noticeText = message.error ?? message.done?.notice;
  notice.hidden = !noticeText;
  if (!noticeText) return;
  const retry = message.error ? retryButton(index, "Try again") : "";
  notice.innerHTML = `${icon("alert")}<span>${escapeHtml(noticeText)}</span>${retry}`;
}

function renderFooter(element, message, final, index) {
  const foot = element.querySelector(".msg-foot");
  foot.hidden = !final || !message.done || message.done.view === "mock";
  if (foot.hidden) return;
  const isLast = index === state.conversation.messages.length - 1;
  const copy = `<button type="button" class="ghost-btn" data-copy-answer="${index}">${icon("copy")}<span>Copy</span></button>`;
  foot.innerHTML = `${groundingHtml(message)}<span class="foot-actions">${copy}${isLast ? retryButton(index, "Regenerate") : ""}</span>`;
}

function renderFollowUps(element, message, final) {
  if (final && element.querySelector(".round-prompt")) {
    if (Number(element.dataset.index) !== state.conversation.messages.length - 1) return;
    element.querySelector(".followups").innerHTML = `<div class="round-actions">
      <button type="button" data-ask="Skip this question">Skip question ${icon("arrow")}</button>
      <button type="button" data-ask="End the mock interview">End interview</button></div>`;
    return;
  }
  if (final && message.done?.view === "answer" && message.meta?.confidence === "none") {
    element.querySelector(".followups").innerHTML = `<div class="practice-strip">
      <b>Find another way in</b>
      <button type="button" data-ask="Explore topics" data-overview="topics">Browse topics</button>
      <button type="button" data-action="search-notes">Search notes</button></div>`;
    return;
  }
  const chips = final && message.done ? message.done.followUps.filter(item=>message.done.view === "mock" || !isPracticeCommand(item)).slice(0, 3) : [];
  const buttons = chips.map(text => `<button type="button" class="followup" data-ask="${escapeHtml(text)}"><span>${escapeHtml(text)}</span>${icon("arrow")}</button>`);
  element.querySelector(".followups").innerHTML = chips.length
    ? `<span class="followups-label">${message.done?.view === "mock" ? "Interview options" : "Related questions"}</span><div class="followup-list">${buttons.join("")}</div>`
    : "";
}

function updateAssistant(element, message, { final, status } = {}) {
  element.classList.toggle("interview-answer", Boolean(message.done?.mock));
  const index = Number(element.dataset.index);
  if (final && message.done) {
    const question = state.conversation.messages[index-1]?.content ?? "";
    const subject = question.trim().toLowerCase().replace(/^explore /, "");
    const guide = state.catalog.topics.find(item => item.guide && item.label.toLowerCase() === subject);
    if (guide && message.done.view === "overview") {
      element.querySelector(".guide-slot").innerHTML = `<button data-page="${guideId(guide.id)}">${icon("book")} Open the ${escapeHtml(guide.label)} notebook ${icon("arrow")}</button>`;
    }
    element.querySelector(".decision-slot").innerHTML = decisionPanel(question, message.done.view);
  }
  element.querySelector(".msg-head").innerHTML = assistantHead(message);
  const statusLine = element.querySelector(".status-line");
  statusLine.hidden = final || (Boolean(message.content) && !status);
  // Placeholder lines until the first words arrive.
  element.querySelector(".skeleton").hidden = final || Boolean(message.content);
  if (status) statusLine.querySelector(".status-text").textContent = status;
  renderAnswerBody(element, message, final, index);
  renderNotice(element, message, index);
  renderFooter(element, message, final, index);
  renderFollowUps(element, message, final);
}

/** Draw the whole chat. With `scrollTop`, return to that exact position (Back). */
function renderThread({ scrollTop } = {}) {
  const messages = state.conversation.messages;
  syncPage();
  if (!messages.length) {
    $("#chat").append(composer);
    thread.onkeydown=null;
    thread.innerHTML = renderCoach(state.page, state.catalog);
    $("#composer-home")?.append(composer);
    restoreCoach(thread, state.catalog, scrollTop ?? nav.scroll[nav.at]);
    thread.scrollTop = scrollTop ?? 0;
    thread.focus({ preventScroll: true });
    updateComposerHint();
    return;
  }
  thread.innerHTML = "";
  messages.forEach((message, index) => thread.append(message.role === "user" ? userView(message) : assistantView(message, index)));
  updateComposerHint();
  // Reopened chats show the last question at the top, with its answer below.
  const questions = thread.querySelectorAll(".msg.user");
  requestAnimationFrame(() => {
    anchorToQuestion(questions[questions.length - 1], { smooth: false });
    if (scrollTop !== undefined) settleScroll(scrollTop);
    updateJump();
  });
}

// ---------- Overlays ----------

let overlayFocus;
function openOverlay(id) {
  voice.stop();
  if (!document.body.classList.contains("has-overlay")) overlayFocus = document.activeElement;
  closeSidebar();
  for (const overlay of document.querySelectorAll(".overlay")) overlay.hidden = overlay.id !== id;
  $("#shell").inert = true;
  document.body.classList.add("has-overlay");
  $("#"+id).querySelector("input,button")?.focus();
}

function closeOverlays() {
  if (!document.body.classList.contains("has-overlay")) return;
  for (const overlay of document.querySelectorAll(".overlay")) overlay.hidden = true;
  $("#shell").inert = false;
  document.body.classList.remove("has-overlay");
  overlayFocus?.focus({preventScroll:true});
}

async function openEntry(id) {
  openOverlay("viewer");
  $("#viewer-title").textContent = "Loading…";
  $("#viewer-body").innerHTML = `<div class="skeleton-block"></div><div class="skeleton-block short"></div>`;
  $("#viewer-meta").innerHTML = "";
  $("#viewer-foot").innerHTML = "";
  try {
    const entry = await fetchEntry(id);
    $("#viewer-title").textContent = entry.question;
    $("#viewer-meta").innerHTML = `<span class="kind ${KIND_CLASS[entry.kind] ?? ""}">${KIND_LABELS[entry.kind] ?? escapeHtml(entry.kind)}</span>${entry.topics.map(topic => `<span class="tag">${escapeHtml(topicLabel(topic))}</span>`).join("")}<code>${escapeHtml(entry.path)}:${entry.startLine}–${entry.endLine}</code>`;
    const markdown = [entry.parent ? `> Follow-up to: **${entry.parent.question}**` : "", entry.section.length ? `_${entry.section.join(" › ")}_` : "", entry.prompt ?? "", entry.answer].filter(Boolean).join("\n\n");
    renderMarkdown($("#viewer-body"), markdown, { final: true });
    if (entry.path.startsWith("roadmap/topics/")) presentPath($("#viewer-body"), state.catalog.topics, {}, entry.question);
    const body = $("#viewer-body");
    if (entry.followUps.length) {
      body.insertAdjacentHTML("beforeend", `<div class="viewer-follow"><span>Follow-ups</span>${entry.followUps.map(item => `<button type="button" class="chip" data-entry-open="${escapeHtml(item.id)}">${escapeHtml(item.question)}</button>`).join("")}</div>`);
    }
    body.scrollTop = 0;
    $("#viewer-foot").innerHTML = `<div class="viewer-actions">
      ${sourceUrl(entry) ? `<a class="ghost-btn" href="${escapeHtml(sourceUrl(entry))}" target="_blank" rel="noopener noreferrer" aria-label="Open on GitHub">${icon("external")}<span>GitHub</span></a>` : ""}
      <button type="button" class="ghost-btn" data-copy-path="${escapeHtml(`${entry.path}:${entry.startLine}`)}">${icon("copy")}<span>Copy path</span></button>
      <button type="button" class="primary-btn" data-ask="${escapeHtml(entry.question)}">${icon("message")}<span>Ask tutor</span></button>
    </div>`;
  } catch (error) {
    $("#viewer-title").textContent = "Could not open this source";
    $("#viewer-body").innerHTML = `<p>${escapeHtml(friendlyError(error.message))}</p>`;
  }
}

let paletteTimer = 0;
let paletteHits = [];
let paletteActive = 0;

function openPalette() {
  openOverlay("palette");
  const field = $("#palette-input");
  field.value = "";
  renderPaletteResults([], null);
  field.focus();
}

function renderPaletteResults(hits, result) {
  paletteHits = hits;
  paletteActive = 0;
  $("#palette-meta").innerHTML = result?.corrections.length ? `Showing results for “${escapeHtml(result.corrections.map(c => c.to).join(" "))}”` : "";
  const emptyState = result ? `<li class="palette-empty">Nothing matched. Press Enter to ask the tutor anyway.</li>` : "";
  $("#palette-results").innerHTML = hits.length
    ? hits.map((hit, i) => `<li class="palette-item ${i === 0 ? "active" : ""}" data-i="${i}" id="result-${i}" aria-selected="${i === 0}" role="option"><span class="kind ${KIND_CLASS[hit.kind] ?? ""}">${KIND_LABELS[hit.kind] ?? escapeHtml(hit.kind)}</span><span class="palette-q">${escapeHtml(hit.question)}</span><span class="palette-topic">${escapeHtml(hit.topics.map(topicLabel).join(", "))}</span></li>`).join("")
    : emptyState;
  syncSearchSelection();
}

function syncSearchSelection() {
  const field = $("#palette-input");
  const hit = paletteHits[paletteActive];
  field.setAttribute("aria-expanded",String(!!hit));
  if(hit) field.setAttribute("aria-activedescendant","result-"+paletteActive);
  else field.removeAttribute("aria-activedescendant");
  $("#result-source").hidden = !hit;
  if (hit) $("#result-source").dataset.entryOpen = hit.id;
}

function movePalette(delta) {
  if (!paletteHits.length) return;
  paletteActive = (paletteActive + delta + paletteHits.length) % paletteHits.length;
  for (const item of document.querySelectorAll(".palette-item")) {
    const selected = Number(item.dataset.i) === paletteActive;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-selected",String(selected));
  }
  syncSearchSelection();
  document.querySelector(".palette-item.active")?.scrollIntoView({ block: "nearest" });
}

// ---------- Slash commands ----------

function slashMatches() {
  const match = /^\/([\w-]*)$/.exec(input.value);
  return match ? COMMANDS.filter(command => !["quiz","interview","quick-traps","one-liners","revise"].includes(command.name) && command.name.startsWith(match[1].toLowerCase())) : [];
}

let slashActive = 0;
function renderSlashMenu() {
  const menu = $("#slash-menu");
  const matches = slashMatches();
  menu.hidden = !matches.length;
  slashActive = Math.min(slashActive, Math.max(matches.length - 1, 0));
  menu.innerHTML = matches.map((command, i) => `<button type="button" class="slash-item ${i === slashActive ? "active" : ""}" data-command="${command.name}" role="option"><code>/${command.name}</code><span class="slash-hint">${escapeHtml(command.hint)}</span><span class="slash-desc">${escapeHtml(command.desc)}</span></button>`).join("");
}

function completeSlash(name) {
  input.value = `/${name} `;
  $("#slash-menu").hidden = true;
  input.focus();
  autosize();
}

/** "/quiz java" → "Quiz me on java". Plain text passes through. */
const isPracticeCommand = text => /^(?:quiz me|mock interview|interview me|revise|revision|flash ?cards?|prepare me for .* interview|prepare interview questions|prepare a question set)\b|(?:one-liners|quick traps|flash ?cards?|revision)$/i.test(text.trim());
function expandCommand(text) {
  const trimmed = text.trim();
  if (!trimmed.startsWith("/")) return trimmed;
  const space = trimmed.search(/\s/);
  const name = (space < 0 ? trimmed.slice(1) : trimmed.slice(1, space)).toLowerCase();
  const command = COMMANDS.find(item => item.name === name || item.name.replace(/-/g, "") === name || item.aliases?.includes(name));
  if (!command) return trimmed;
  const typed = space < 0 ? "" : trimmed.slice(space).trim();
  // Commands with a list of their own ("/cheat-sheet") show that list when no argument is typed.
  if (!typed && command.bare) return command.bare;
  // "/vs let vs var" compares that pair; "/vs java" opens the topic's comparison tables.
  if (typed && command.pair && /\s(?:vs\.?|versus)\s/i.test(typed)) return command.pair.replace("{}", typed);
  const argument = typed || (state.conversation.topic ? topicLabel(state.conversation.topic) : "");
  return argument ? command.text.replace("{}", argument) : command.text.replace(" {}", "").replace("{}", "this");
}

// ---------- Sending ----------

function historyFor(messages) {
  return messages
    .filter(message => message.content?.trim() && !message.error)
    .slice(-8)
    .map(message => {
      // Cards travel as their plain-text summary: the tutor needs the facts, not the card data.
      const content = withCardsAsText(message.content);
      return { role: message.role, content: content.length > 6000 ? `${content.slice(0, 6000)}\n…` : content };
    });
}

/** Status line for a "status" event: thinking, a fallback notice, or nothing once writing starts. */
function statusText(event) {
  if (event.stage === "thinking") return "Thinking";
  if (event.stage === "fallback") return event.message ?? "Using your notes";
  return "";
}

/** Applies one stream event to the answer; returns the new status line, or undefined to leave it. */
function applyEvent(assistant, event) {
  switch (event.type) {
    case "meta":
      assistant.meta = event;
      return event.evidence.length ? "Preparing the answer" : "Checking your notes";
    case "status":
      return statusText(event);
    case "delta":
      assistant.content += event.text;
      return "";
    case "done":
      assistant.done = event;
      return undefined;
    case "error":
      assistant.error = friendlyError(event.message);
      return undefined;
    default:
      return undefined;
  }
}

/** Short, friendly text for a failure; technical details stay out of the chat. */
function friendlyError(message) {
  const text = String(message ?? "");
  if (/failed to fetch|networkerror|load failed|network/i.test(text)) return "Couldn't reach the tutor. Check your connection and try again.";
  if (/429|too many/i.test(text)) return "Too many questions at once. Wait a minute, then try again.";
  if (/timeout|timed out/i.test(text)) return "The answer took too long. Try again.";
  // Server messages are already written for people; anything long or code-like is not.
  if (text && text.length <= 160 && !/\bat \S+:\d+|Error:|\{|\}/.test(text)) return text;
  return "Something went wrong while answering. Try again.";
}

function failureMessage(error, assistant) {
  if (error.name !== "AbortError") return friendlyError(error.message);
  return assistant.content ? "Stopped." : "Stopped before an answer was written.";
}

/**
 * Ask a question. options: replaceFrom (regenerate from this message), plan (items picked from a
 * checklist), overview (a topic id from the sidebar).
 */
async function send(rawText, { replaceFrom, plan, overview, mock, fromComposer = false, timeout = false } = {}) {
  const text = activeMock(state.conversation.messages) ? rawText.trim() : expandCommand(rawText);
  if (!text) return;
  // One answer at a time: a second click or Enter while answering does not send again.
  if (state.controller) return toast("Wait for this answer to finish, or press Stop");
  if (!fromComposer) voice.cancel();
  const conversation = state.conversation;
  // During a mock interview, the next message is the answer to its current question.
  if (replaceFrom === undefined && !plan && !overview) mock = activeMock(conversation.messages);
  if (!mock && !plan && !overview && replaceFrom === undefined) {
    if (/^(?:interviews|interview prep|practice my skills|resume interview|résumé interview)$/i.test(text) ||
        (/\br[eé]sum[eé]/i.test(text) && /\b(interview|quiz|questions)\b/i.test(text))) {
      input.value = "";
      return openPage("interview");
    }
    if (state.page !== "interview" && !conversation.messages.at(-1)?.done?.view?.startsWith("mock") && isPracticeCommand(text)) {
      input.value = "";
      openPage("interview");
      const skill = text.replace(/^quiz me on |^revise |^mock interview on /i,"").trim().toLowerCase();
      const choice=state.catalog.interviewSkills.find(row=>[row.name,...row.aliases].some(name=>name.toLowerCase()===skill));
      if(choice){
        const select=$("#skill-picker");
        if(select){
          $("#clear-skills").click();
          select.value=choice.name;
          select.dispatchEvent(new Event("change"));
        }
      }
      return;
    }
    const page = Object.keys(coachPages).find(name => coachPages[name].toLowerCase() === text.toLowerCase());
    if (page) {
      input.value = "";
      return openPage(page);
    }
  }
  const activity = !mock && !plan && !overview && workshopShortcut(text);
  if (activity) {
    input.value = "";
    dismissMatches();
    renderSuggestion();
    if(state.page!=="interview") return openPage("interview");
    return launchWorkshop(activity);
  }
  const keepTyping = document.activeElement === input;
  if (replaceFrom === undefined) pushScreen(conversation.id);
  state.page = null;
  if (replaceFrom !== undefined) conversation.messages.splice(replaceFrom);
  const turns = historyFor(conversation.messages);
  if (!conversation.messages.length) {
    const title = interviewLabel(text);
    conversation.title = title.length > 60 ? `${title.slice(0, 57)}…` : title;
    thread.innerHTML = "";
  }
  syncPage(!!mock || /^Mock interview/i.test(text));
  const user = { role: "user", content: text, ...(plan ? { plan } : {}), ...(overview ? { overview } : {}), ...(mock ? { mock } : {}) };
  const assistant = { role: "assistant", content: "", meta: null, done: null, checks: {} };
  conversation.messages.push(user, assistant);
  thread.querySelector(".round-actions")?.remove();
  updateNavButtons();
  const index = conversation.messages.length - 1;
  const questionView = userView(user);
  if (fromComposer && mock) voice.attachTo(questionView.querySelector(".bubble"));
  questionView.classList.add("enter");
  thread.append(questionView);
  const view = assistantView(assistant, index);
  view.classList.add("enter");
  thread.append(view);
  if(!timeout) input.value = "";
  dismissMatches();
  renderSuggestion();
  autosize();
  anchorToQuestion(questionView);
  if (keepTyping) input.focus({preventScroll:true});

  const controller = new AbortController();
  state.controller = controller;
  setStreaming(true);
  let frame = 0;
  let status = "Searching your notes";
  const paint = (final = false) => {
    frame = 0;
    updateAssistant(view, assistant, { final, status });
    updateJump();
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(() => paint());
  };

  try {
    const request = { message: text, history: turns, topic: conversation.topic, plan, overview, ...(mock ? { mock } : {}) };

    if (!mock && /^Mock interview \(/i.test(text)) {
      try {
        const ids = JSON.parse(sessionStorage.getItem("interviewRecent") || "[]");
        if (Array.isArray(ids)) request.recentIds = ids.slice(0,30);
      } catch { /* Storage is optional. */ }
    }
    await streamChat(request, event => {
      const next = applyEvent(assistant, event);
      if (next === undefined) return;
      status = next;
      schedule();
    }, controller.signal);
  } catch (error) {
    assistant.error = failureMessage(error, assistant);
  } finally {
    if (frame) cancelAnimationFrame(frame);
    state.controller = null;
    setStreaming(false);
    if (!assistant.done && !assistant.error) assistant.error = "The answer ended unexpectedly.";
    paint(true);
    if (!discardedChats.has(conversation)) {
      saveConversation(conversation);
      const round = assistant.done?.mock;
      if (round?.ids[round.index]) {
        if(spokenQuestions && state.conversation===conversation && !document.hidden) view.querySelector(".speak-prompt")?.click();
        try {
          const previous = JSON.parse(sessionStorage.getItem("interviewRecent") || "[]");
          const seen = new Set([round.ids[round.index], ...previous]);
          sessionStorage.setItem("interviewRecent",JSON.stringify([...seen].slice(0,30)));
        } catch { /* Storage is optional. */ }
      }
    }
    renderRecent();
    // Only if the reader is still on this chat (Back may have taken them to another one).
    if (state.conversation === conversation) replaceScreen(conversation.id);
    updateComposerHint();
  }
}

/** The mock interview still waiting for an answer in this chat, if any. */
function activeMock(messages) {
  const last = [...messages].reverse().find(message => message.role === "assistant");
  const mock = last?.done?.mock;
  return mock && mock.index < mock.ids.length ? mock : undefined;
}

function updateClock(mock) {
  clearInterval(countdown);
  const clock=$("#round-clock");
  clock.hidden=!mock?.endsAt || !!state.page;
  if(clock.hidden) return;
  $("#question-position").textContent="Question "+(mock.index+1)+" of "+mock.ids.length+(mock.coding?" · Coding":"");
  const tick=()=>{
    const left=Math.max(0,Math.ceil((mock.endsAt-Date.now())/1000));
    clock.querySelector("time").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" left";
    clock.classList.toggle("last-minute",left<=60);
    // Leave unfinished text in the editor. Never submit a draft or a recording on timeout.
    if(!left && !state.controller && !state.page && !voice.busy && activeMock(state.conversation.messages)===mock) {
      clearInterval(countdown);
      send("End the mock interview",{timeout:true}).catch(actionFailed);
    }
  };
  countdown=setInterval(tick,1000);
  tick();
}

function updatePlaceholder() {
  const mock = activeMock(state.conversation.messages);
  const width = input.clientWidth;
  if (mock?.coding) {
    input.placeholder = width < 390 ? "Write your code…" : "Write code and explain it. Ctrl + Enter to send…";
  } else if (mock) {
    const label = width < 235 ? "Answer" : "Answer question";
    input.placeholder = `${label} ${mock.index + 1} of ${mock.ids.length}…`;
  } else {
    input.placeholder = width < 215 ? "Ask the tutor…" : width < 410 ? "Ask a tech question…" :
      "Ask about any topic, tool or interview question…";
  }
}

/** The composer says when the next message is an interview answer. */
function updateComposerHint() {
  const mock = activeMock(state.conversation.messages);
  updateClock(mock);
  composer.classList.toggle("coding",!!mock?.coding);
  composer.classList.toggle("answering",Boolean(mock));
  const note = composer.querySelector(".composer-note");
  if (note) {
    note.textContent = mock
      ? "Interview active: your next message is scored as this answer. Choose End interview to stop."
      : "Answers use the hub’s notes. Open a source to check the details.";
    note.style.display = mock ? "block" : "";
    note.setAttribute("aria-live","polite");
  }
  voice.setEnabled(Boolean(mock) && !state.controller && !state.page);
  queueMicrotask(renderSuggestion);
  updatePlaceholder();
  autosize();
}

/** Open a saved chat (or a new one). `animate: false` at startup, where later code needs the DOM at once. */
function loadConversation(id, { animate = true, remember = true, page = "home" } = {}) {
  voice.leave();
  dismissMatches();
  if (state.controller) state.controller.abort();
  const stored = id ? getConversation(id) : null;
  const next = stored ?? newConversation();
  state.page = next.messages.length ? null : page;
  const push = remember && next.id !== state.conversation.id;
  if (push) pushScreen(stored ? stored.id : null, state.page);
  state.conversation = next;
  topicFilter.value = state.conversation.topic ?? "";
  const draw = () => {
    renderThread();
    renderRecent();
  };
  if (animate) withTransition(draw);
  else draw();
  if (!push) replaceScreen(stored ? stored.id : null);
}

function exportConversation() {
  const conversation = state.conversation;
  if (!conversation.messages.length) return toast("Nothing to download yet", "error");
  const lines = [`# ${conversation.title}`, ""];
  for (const message of conversation.messages) {
    if (message.role === "user") lines.push(`## You`, "", message.content, "");
    else {
      lines.push(`## Tutor`, "", withCardsAsText(answerWithExamples(message)), "");
      if (message.meta?.evidence.length) lines.push("**Sources**", "", ...message.meta.evidence.map(item => `${item.n}. ${item.question} — \`${item.path}:${item.startLine}\``), "");
    }
  }
  const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${conversation.title.replace(/[^\w-]+/g, "-").slice(0, 50) || "chat"}.md`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// ---------- Events ----------

let drawerTrigger;
function closeSidebar() {
  if (!document.body.classList.contains("sidebar-open")) return;
  document.body.classList.remove("sidebar-open");
  $("#chat").inert = false;
  $("#sidebar").hidden = true;
  $(".menu-toggle").setAttribute("aria-expanded","false");
  drawerTrigger?.focus({ preventScroll:true });
}
const compactScreen = matchMedia("(max-width:960px)");
function positionSidebar() {
  closeSidebar();
  $("#sidebar").hidden = compactScreen.matches;
}
positionSidebar();
compactScreen.addEventListener("change", positionSidebar);

const moreActions = $("#more-actions");
function closeExtraActions() {
  if (moreActions.getAttribute("aria-expanded") !== "true") return false;
  moreActions.setAttribute("aria-expanded", "false");
  if ($("#extra-actions").contains(document.activeElement)) moreActions.focus({ preventScroll:true });
  return true;
}
document.addEventListener("click", event => {
  if (event.target.closest("#more-actions")) {
    if (!closeExtraActions()) moreActions.setAttribute("aria-expanded", "true");
  } else {
    closeExtraActions();
  }
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("#more-actions, #extra-actions")) closeExtraActions();
});
matchMedia("(max-width:640px)").addEventListener("change", closeExtraActions);

// A lookup from navigation or search must never be scored as an interview answer.
// Keep the interview in recent chats and the Back history so the learner can resume.
function askFromNavigation(question, options) {
  if (!state.controller && (activeMock(state.conversation.messages) || topicFilter.value)) {
    voice.leave();
    state.conversation = newConversation();
    topicFilter.value = "";
  }
  return send(question, options);
}

function launchWorkshop(id) {
  voice.stop();
  closeSidebar();
  dismissMatches();
  openWorkshop(id, question => {
    if (topicFilter.value && !activeMock(state.conversation.messages)) {
      toast("Start a new chat to ask about another topic.");
      return;
    }
    askFromNavigation(question).catch(actionFailed);
  });
}

/** Buttons with data-action="...". */
const ACTIONS = {
  workshop: () => launchWorkshop("home"),
  "search-notes": openPalette,
  "new-chat": () => {
    closeOverlays();
    loadConversation(null, { animate:false, page:"home" });
    closeSidebar();
    input.value = "";
    renderSuggestion();
    input.focus();
  },
  palette: () => openPalette(),
  back: () => goBack(),
  forward: () => goForward(),
  reload: () => location.reload(),
  theme: () => toggleTheme(),
  jump: () => jumpToLatest(),
  "use-suggestion": () => {
    acceptSuggestion();
    input.focus();
  },
  "close-panels": closeSidebar,
  "open-sidebar": () => {
    voice.stop();
    drawerTrigger = document.activeElement;
    $("#sidebar").hidden = false;
    $(".menu-toggle").setAttribute("aria-expanded","true");
    document.body.classList.add("sidebar-open");
    $(".side-scroll").scrollTop = 0;
    $("#chat").inert = true;
    $('[data-action="close-sidebar"]').focus();
  },
  "close-sidebar": closeSidebar,
  "close-overlay": () => closeOverlays(),
  export: () => exportConversation(),
  slash: () => {
    input.value = "/";
    input.focus();
    renderSlashMenu();
  },
};

/** A second deliberate activation confirms deletion on all input devices. */
function confirmDelete(id, button) {
  if (button.classList.contains("armed")) return deleteChat(id);
  for (const other of document.querySelectorAll(".recent-del.armed")) other.classList.remove("armed");
  button.classList.add("armed");
  setTimeout(() => button.classList.remove("armed"), 3000);
}

const discardedChats = new WeakSet();
function deleteChat(id) {
  if (id === state.conversation.id) discardedChats.add(state.conversation);
  deleteConversation(id);
  if (id === state.conversation.id) loadConversation(null);
  renderRecent();
}

function retryAnswer(value) {
  const at = Number(value);
  const question = state.conversation.messages[at - 1];
  if (question?.content) send(question.content, { replaceFrom: at - 1, plan: question.plan, overview: question.overview, mock: question.mock }).catch(actionFailed);
}

/** Buttons identified by a data attribute, checked in this order: [dataset key, handler(value, button)]. */
const DATA_HANDLERS = [
  ["page", openPage],
  ["workshop", launchWorkshop],
  [
    "ask",
    (value, target) => {
      closeOverlays();
      closeSidebar();
      const ask = target.closest("#sidebar,.ask-link,.prompts,.path-section,.path-header,.path-prereqs,.topic-choices") ? askFromNavigation : send;
      ask(value, { overview: target.dataset.overview }).catch(actionFailed);
    },
  ],
  ["plan", value => submitPlan(Number(value))],
  ["command", value => completeSlash(value)],
  [
    "open",
    value => {
      loadConversation(value);
      closeSidebar();
    },
  ],
  ["delete", (value, target) => confirmDelete(value, target)],
  ["entryOpen", value => openEntry(value)],
  ["copyPath", value => copyText(value, "Path copied")],
  ["copyQuestion", (_, target) => {
    const question = target.closest(".round-prompt, #company-preview li")?.querySelector("blockquote, .company-question");
    if (question) copyText(question.textContent.trim(), "Question copied").catch(actionFailed);
  }],
  ["copy", (_, target) => copyText(target.closest(".code-block")?.querySelector("pre")?.innerText ?? "", "Code copied")],
  ["copyAnswer", value => copyText(markdownToText(answerWithExamples(state.conversation.messages[Number(value)])), "Answer copied")],
  ["retry", value => retryAnswer(value)],
];

document.addEventListener("click", event => {
  const target = event.target.closest("button, img.md-img, .diagram-svg, .overlay");
  if (!target || target.closest("#lightbox")) return;
  if (target.classList.contains("overlay")) {
    if (event.target === target) closeOverlays();
    return;
  }
  if (target.matches("img.md-img, .diagram-svg")) {
    // An image inside a link should zoom, not navigate away.
    event.preventDefault();
    return openZoom(target);
  }
  const action = ACTIONS[target.dataset.action];
  if (action) return action();
  const handler = DATA_HANDLERS.find(([key]) => target.dataset[key] !== undefined);
  if (handler) handler[1](target.dataset[handler[0]], target);
});

/** Turn the ticked checklist items of one answer into a learning plan. */
function submitPlan(index) {
  const view = thread.querySelector(`.msg.assistant[data-index="${index}"]`);
  const message = state.conversation.messages[index];
  if (!view || !message) return;
  const items = [...view.querySelectorAll("input[data-check]:checked")].map(box => ({ label: box.dataset.label || "Item", ...(box.dataset.topic ? { topic: box.dataset.topic } : {}) }));
  if (!items.length) return toast("Select at least one topic first", "error");
  // The roadmap's own title ("Roadmap: Forward Deployed Engineer"), else the answer's first heading.
  const firstEvidence = message.meta?.evidence?.[0];
  const title = firstEvidence?.kind === "roadmap" ? firstEvidence.question : (view.querySelector(".md h1, .md h2, .md strong")?.textContent ?? "").trim();
  const names = items.map(item => item.label);
  const kind = checklistKind(message);
  const list = `${names.slice(0, 6).join(", ")}${names.length > 6 ? ` and ${names.length - 6} more` : ""}`;
  const text = kind === "set" ? `Build the interview question set: ${list}` : kind ? `Build my interview prep: ${list}` : `Build my learning plan: ${list}`;
  const plan = { title: title.slice(0, 200), items: items.slice(0, 60).map(item => ({ ...item, label: item.label.slice(0, 200) })), ...(kind === "set" ? { kind: "question-set" } : kind ? { kind: "interview" } : {}) };
  send(text, { plan }).catch(actionFailed);
}

// Overview sections remember whether they are open, so Back and reloads show them as you left them.
document.addEventListener(
  "toggle",
  event => {
    const details = event.target;
    if (!(details instanceof HTMLDetailsElement) || !details.matches(".msg details.outline:not([data-filtering])")) return;
    const message = state.conversation.messages[Number(details.closest(".msg")?.dataset.index)];
    if (!message) return;
    message.open = { ...(message.open ?? {}), [details.dataset.outline]: details.open };
    saveConversation(state.conversation);
  },
  true,
);

addEventListener("popstate", event => {
  if (typeof event.state?.atlas === "string") return showAtlas(event.state.atlas);
  // A typed or clicked /#atlas/<section> on this page: make it an Atlas screen.
  const section = atlasSection();
  if (section !== null) {
    history.replaceState({ ...(event.state ?? { tmh: nav.at }), atlas: section || "overview" }, "", atlasUrl(section || "overview"));
    return showAtlas(section || "overview");
  }
  hideAtlas();
  if (Number.isInteger(event.state?.tmh)) showScreen(event.state);
});

document.addEventListener("change", event => {
  const box = event.target.closest("input[data-check]");
  if (!box) return;
  const view = box.closest(".msg");
  const index = Number(view?.dataset.index);
  const message = state.conversation.messages[index];
  if (!message) return;
  message.checks = { ...(message.checks ?? {}), [box.dataset.check]: box.checked };
  saveConversation(state.conversation);
  // Update the plan bar in place: redrawing the answer would move the page under the reader.
  const bar = view.querySelector(".plan-bar");
  if (bar) {
    const picked = view.querySelectorAll("input[data-check]:checked").length;
    bar.querySelector("span").textContent = planBarText(picked, checklistKind(message));
    bar.querySelector("[data-plan]").disabled = !picked;
  }
});


$("#composer").addEventListener("submit", event => {
  event.preventDefault();
  if (state.controller) return state.controller.abort();
  if (voice.busy || sendButton.disabled) return;
  send(input.value, { fromComposer:true }).catch(actionFailed);
});

input.addEventListener("input", () => {
  if(composer.classList.contains("answering")) {
    dismissMatches();
    renderSuggestion();
    return;
  }
  slashActive = 0;
  renderSlashMenu();
  fetchSuggestions();
  renderSuggestion();
});

input.addEventListener("keydown", event => {
  if (event.isComposing) return;
  if (event.key==="Enter" && composer.classList.contains("coding") && !event.ctrlKey && !event.metaKey) return;
  if (event.key === "Escape") dismissMatches();
  if (!matches.hidden && !event.shiftKey) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const n = suggest.hits.length;
      selection = event.key === "ArrowDown" ? (selection + 1) % n : (selection < 1 ? n - 1 : selection - 1);
      [...matches.children].forEach((item, i) => item.setAttribute("aria-selected", String(i === selection)));
      const item = matches.children[selection];
      input.setAttribute("aria-activedescendant", item.id);
      item.scrollIntoView({ block: "nearest" });
      return;
    }
    if (event.key === "Enter" && selection >= 0) {
      event.preventDefault();
      return matches.children[selection].click();
    }
    if (event.key === "Tab") dismissMatches();
  }
  const menuOpen = !$("#slash-menu").hidden;
  if (menuOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
    event.preventDefault();
    const count = slashMatches().length;
    slashActive = (slashActive + (event.key === "ArrowDown" ? 1 : -1) + count) % count;
    return renderSlashMenu();
  }
  if (menuOpen && (event.key === "Tab" || event.key === "Enter")) {
    event.preventDefault();
    const picked = slashMatches()[slashActive];
    // "/cheat-sheet" typed in full + Enter: open its topic list straight away.
    if (event.key === "Enter" && picked.bare && input.value.slice(1).toLowerCase() === picked.name) {
      $("#slash-menu").hidden = true;
      return $("#composer").requestSubmit();
    }
    return completeSlash(picked.name);
  }
  const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
  if (suggest.text && !event.shiftKey && !event.ctrlKey && !event.altKey && (event.key === "Tab" || (event.key === "ArrowRight" && atEnd))) {
    event.preventDefault();
    return acceptSuggestion();
  }
  if (event.key === "Escape" && suggest.text) {
    suggest.text = "";
    $("#ghost").hidden = true;
    return;
  }
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $("#composer").requestSubmit();
  }
});

// Scrolling up yourself ends "Jump to latest" following the answer.
thread.addEventListener("wheel", event => event.deltaY < 0 && stopFollowing(), { passive: true });
thread.addEventListener("touchstart", stopFollowing, { passive: true });
thread.addEventListener("pointerdown", stopFollowing, { passive: true });
thread.addEventListener("keydown", event => ["ArrowUp", "PageUp", "Home"].includes(event.key) && stopFollowing());

let scrollSaveTimer = 0;
thread.addEventListener(
  "scroll",
  () => {
    updateJump();
    // Keep this screen's position, so Back / Forward and reloads return to it.
    nav.scroll[nav.at] = thread.scrollTop;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(saveNav, 300);
  },
  { passive: true },
);
// Rewrap text after changes to the drawer, microphone or available screen width.
let inputWidth = 0;
new ResizeObserver(([entry]) => {
  const width = entry.contentRect.width;
  if (width !== inputWidth && width) {
    updatePlaceholder();
    autosize();
  }
  inputWidth = width;
}).observe(composer.querySelector(".input-wrap"));

// Some mobile browsers move the visual viewport over the page when the keyboard opens.
// Follow that viewport only at normal scale, leaving pinch zoom under the user's control.
let viewportFrame;
function resizeWorkspace() {
  cancelAnimationFrame(viewportFrame);
  viewportFrame = requestAnimationFrame(() => {
    const viewport = window.visualViewport;
    const covered = viewport && Math.abs(viewport.scale - 1) < 0.01 && innerHeight - viewport.height > 80;
    const root = document.documentElement.style;
    root.setProperty("--app-h", covered ? `${viewport.height}px` : "");
    root.setProperty("--app-y", covered ? `${viewport.offsetTop}px` : "");
    document.body.classList.toggle("short-screen", (covered ? viewport.height : innerHeight) <= 520);
    thread.style.setProperty("--thread-h", `${thread.clientHeight}px`);
    updateJump();
    revealInterviewQuestion();
  });
}
function revealInterviewQuestion() {
  if (document.activeElement !== input || !document.body.classList.contains("short-screen") ||
      !composer.classList.contains("answering")) return;
  const question = [...thread.querySelectorAll(".round-prompt blockquote")].at(-1);
  if (question) thread.scrollTop += question.getBoundingClientRect().top - thread.getBoundingClientRect().top - 8;
}
input.addEventListener("focus", revealInterviewQuestion);
window.visualViewport?.addEventListener("resize", resizeWorkspace);
window.visualViewport?.addEventListener("scroll", resizeWorkspace);
addEventListener("resize", resizeWorkspace);
resizeWorkspace();

topicFilter.addEventListener("change", () => {
  fetchSuggestions();
  state.conversation.topic = topicFilter.value || null;
  topicFilter.closest(".topic-filter").classList.toggle("active", Boolean(topicFilter.value));
  if (topicFilter.value) toast(`Answers limited to ${topicLabel(topicFilter.value)}`);
});

$("#palette-input").addEventListener("input", event => {
  clearTimeout(paletteTimer);
  const query = event.target.value.trim();
  if (!query) return renderPaletteResults([], null);
  paletteTimer = setTimeout(async () => {
    try {
      const result = await searchNotes(query, 50);
      if ($("#palette-input").value.trim() === query) renderPaletteResults(result.hits, result);
    } catch (error) {
      toast(friendlyError(error.message), "error");
    }
  }, 120);
});

// Clicking a result asks it, like Enter; the eye button on the row opens the source instead.
$("#palette-results").addEventListener("click", event => {
  if (event.target.closest("[data-entry-open]")) return;
  const item = event.target.closest(".palette-item");
  const hit = item ? paletteHits[Number(item.dataset.i)] : null;
  const text = hit?.question ?? (event.target.closest(".palette-empty") ? $("#palette-input").value.trim() : "");
  if (!text) return;
  closeOverlays();
  askFromNavigation(text).catch(actionFailed);
});
// The row under the mouse is the one Enter would open.
$("#palette-results").addEventListener("mousemove", event => {
  const item = event.target.closest(".palette-item");
  if (!item || Number(item.dataset.i) === paletteActive) return;
  movePalette(Number(item.dataset.i) - paletteActive);
});

$("#palette-input").addEventListener("keydown", event => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    return movePalette(event.key === "ArrowDown" ? 1 : -1);
  }
  if (event.key === "Enter") {
    event.preventDefault();
    const hit = paletteHits[paletteActive];
    if ((event.ctrlKey || event.metaKey) && hit) return openEntry(hit.id);
    const text = hit?.question ?? event.target.value.trim();
    if (!text) return;
    closeOverlays();
    askFromNavigation(text).catch(actionFailed);
  }
});

document.addEventListener("keydown", event => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "");
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    return openPalette();
  }
  if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "o") {
    event.preventDefault();
    return ACTIONS["new-chat"]();
  }
  if (event.key === "Escape") {
    if (closeExtraActions()) return;
    if (voice.busy) return voice.cancel();
    if (document.body.classList.contains("sidebar-open")) return closeSidebar();
    if (!$("#slash-menu").hidden) {
      $("#slash-menu").hidden = true;
      return;
    }
    if (document.body.classList.contains("has-overlay")) return closeOverlays();
    if (state.controller) return state.controller.abort();
  }
  if (event.key === "/" && !typing && !voice.busy && !document.body.classList.contains("has-overlay")) {
    event.preventDefault();
    if ($("#composer").offsetParent === null) ACTIONS["new-chat"]();
    input.focus();
    input.value = "/";
    renderSlashMenu();
  }
  if (!typing) historyKey(event);
});

/** Alt+← / Alt+→ move Back and Forward, like the browser. */
const HISTORY_KEYS = { ArrowLeft: () => goBack(), ArrowRight: () => goForward() };
function historyKey(event) {
  const move = event.altKey ? HISTORY_KEYS[event.key] : undefined;
  if (!move) return;
  event.preventDefault();
  move();
}

// ---------- Start ----------

async function start() {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  restoreSections();
  try {
    state.catalog = await fetchCatalog();
  } catch {
    thread.innerHTML = `<div class="boot-error">${icon("alert")}<h2>Couldn't reach the tutor</h2><p>Check your connection, then try again.</p><button type="button" class="btn btn-primary" data-action="reload">${icon("refresh")}<span>Try again</span></button></div>`;
    $("#engine").innerHTML = `<i class="dot"></i><span>Offline</span>`;
    return;
  }
  state.labels = Object.fromEntries([...state.catalog.topics, ...state.catalog.atlas].map(topic => [topic.id, topic.label]));
  for (const topic of state.catalog.topics) if (topic.guide) coachPages[guideId(topic.id)] = topic.label + " guide";
  const params = new URLSearchParams(location.search);
  // Read before loading the chat: that resets the address for the chat and would drop #atlas/<section>.
  const section = atlasSection();
  loadNav();
  const view = params.get("view");
  // Older film, outline and ?step= links open the continuous guide.
  let page = ["film","guided"].includes(view) ? "map" : Object.hasOwn(coachPages, view) ? view : "home";
  const legacy=notebookLink(page,params.get("topic"));
  if(legacy){page="library";history.replaceState(history.state,"",legacy)}
  loadConversation(params.get("c"), { animate: false, remember: false, page });
  // After a reload, return to where this screen was scrolled.
  const top = nav.scroll[nav.at];
  if (top !== undefined && state.conversation.messages.length) requestAnimationFrame(() => settleScroll(top));
  if (params.get("topic")) {
    state.conversation.topic = params.get("topic");
    topicFilter.value = state.conversation.topic;
  }
  renderSidebar();
  updateNavButtons();
  if (section !== null) {
    history.replaceState({ ...(history.state ?? { tmh: nav.at }), atlas: section || "overview" }, "", atlasUrl(section || "overview"));
    showAtlas(section || "overview");
  } else if (params.get("q")) send(params.get("q")).catch(actionFailed);
  else if (page === "ask") input.focus();
}

function actionFailed(error) {
  console.error("Hub action failed",error);
  toast("Could not complete that action. Try again.");
}
start().catch(actionFailed);

// ---------- Interview scoring sheet ----------

/** The message and answer body an element of a scoring sheet belongs to. */
function scoringContext(element) {
  const view = element.closest(".msg.assistant");
  const message = state.conversation.messages[Number(view?.dataset.index)];
  return view && message ? { view, message, body: view.querySelector(".md") } : null;
}

document.addEventListener("click", event => {
  const target = event.target.closest("[data-score], [data-score-copy], [data-score-print], [data-score-clear]");
  if (!target) return;
  const context = scoringContext(target);
  if (!context) return;
  const { view, message, body } = context;
  if (target.dataset.score) {
    const n = target.dataset.score;
    const value = Number(target.dataset.value);
    const scores = { ...(message.scores ?? {}) };
    // Clicking the chosen score again clears it.
    scores[n] = { ...(scores[n] ?? {}), s: scores[n]?.s === value ? null : value };
    message.scores = scores;
    saveConversation(state.conversation);
    refreshScoring(body, message, n);
  } else if (target.dataset.scoreCopy !== undefined) {
    copyText(scorecardText(body, message), "Scorecard copied").catch(actionFailed);
  } else if (target.dataset.scorePrint !== undefined) {
    document.body.classList.add("print-one");
    view.classList.add("print-target");
    const done = () => { document.body.classList.remove("print-one"); view.classList.remove("print-target"); removeEventListener("afterprint", done); };
    addEventListener("afterprint", done);
    print();
  } else if (target.dataset.scoreClear !== undefined) {
    if (!confirm("Clear all scores and notes for this question set?")) return;
    message.scores = {};
    saveConversation(state.conversation);
    updateAssistant(view, message, { final: true });
  }
});

document.addEventListener("input", event => {
  const field = event.target.closest("[data-score-note], [data-score-candidate]");
  if (!field) return;
  const context = scoringContext(field);
  if (!context) return;
  const scores = { ...(context.message.scores ?? {}) };
  if (field.dataset.scoreNote) scores[field.dataset.scoreNote] = { ...(scores[field.dataset.scoreNote] ?? {}), note: field.value };
  else scores._candidate = field.value;
  context.message.scores = scores;
  saveConversation(state.conversation);
});
