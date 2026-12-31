import { units } from "./workshop-lessons.js";
import { escapeHtml as esc } from "./render.js";

const key = "tmh.checkout.workshop.v1";
const dialog = document.createElement("dialog");
dialog.className = "workshop";
dialog.setAttribute("aria-labelledby", "lab-title");
document.body.append(dialog);
let progress = {};
let temporary = false;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && typeof saved === "object" && !Array.isArray(saved)) progress = saved;
} catch { temporary = true; }

let current, page, ask, passed;
const drafts = new Map();
const count = () => units.filter(u => progress[u.id]?.done).length;
const status = u => progress[u.id]?.done ? "Complete" : progress[u.id]?.attempts ? "Review" : "Start";
const button = (action, label, style = "") => `<button type="button" class="${style}" data-lab="${action}">${esc(label)}</button>`;
function save() {
  try { localStorage.setItem(key, JSON.stringify(progress)); }
  catch { temporary = true; }
  updateProgress();
}
function updateProgress() {
  const meter = dialog.querySelector("progress");
  if (!meter) return;
  meter.value = count();
  dialog.querySelector("#lab-progress").textContent = count() + " of " + units.length + " activities complete";
  dialog.querySelector("#lab-storage").textContent = temporary ? "Session only · storage unavailable" : "Saved in this browser";
}
function frame(title, content) {
  dialog.innerHTML = `
    <header>${button("home", "My progress")}<span>Checkout workshop</span>${button("close", "Close")}</header>
    <div class="lab-body">
      <div class="lab-row"><span id="lab-progress"></span><span id="lab-storage"></span></div>
      <progress aria-label="Completed activities" max="${units.length}"></progress>
      <h2 id="lab-title" tabindex="-1">${esc(title)}</h2>
      ${content}
    </div>`;
  updateProgress();
  dialog.scrollTop = 0;
  dialog.querySelector("h2").focus({preventScroll:true});
}
function dashboard() {
  const next = units.find(u => !progress[u.id]?.done);
  frame("Practice exercises", `
    <p>Choose an exercise. Try again as often as you like.</p>
    ${next ? button(next.id, "Continue · " + next.title, "lab-primary") : "<strong>All activities complete. Try explaining the whole flow without the notes.</strong>"}
    <div class="lab-list">${units.map(u => `<button data-lab="${u.id}">
      <span><small>${u.level}</small><b>${u.title}</b>${u.prompt}</span>
      <strong>${status(u)}</strong></button>`).join("")}</div>
    <details><summary>Manage this workshop</summary>
      <p>Clear your attempts on this browser. Your chats are kept.</p>${button("reset","Clear workshop progress")}
    </details>`);
}
function model() {
  const unique = dialog.querySelector("#unique").checked;
  const worker = dialog.querySelector("#worker").checked;
  const pending = dialog.querySelector("#pending").checked;
  const n = unique ? 1 : 2;
  dialog.querySelector("output").textContent = `${n} order(s) · ${pending && worker ? n : 0} receipt(s) · ${pending && !worker ? n : 0} waiting event(s). ` +
    (!pending ? "No message was stored. The worker has no job to pick up." : !worker ? "The messages wait safely for the worker." : "The worker processed every saved event.");
}
function activity() {
  const u = current;
  passed = false;
  let body = `<p>${u.intro}</p>`;
  if (u.steps) {
    const [label, text, example, lesson] = u.steps[page];
    body += `<div class="lab-steps">${u.steps.map(([name], i) => button("step-" + i, name, i === page ? "lab-primary" : "")).join("")}</div>
      <section><small>Step ${page + 1} of ${u.steps.length}</small><h3>${label}</h3><p>${text}</p>
      <pre>${esc(example)}</pre>${lesson ? button("lesson", "See example in chat") : ""}
      ${page + 1 < u.steps.length ? button("step-" + (page + 1), "Next step →") : ""}</section>`;
  }
  if (u.id === "remove") {
    body += `<section><label><input type="checkbox" id="unique" checked> Enforce a unique order key</label>
      <label><input type="checkbox" id="pending" checked> Store the OrderPlaced event</label>
      <label><input type="checkbox" id="worker" checked> Run the receipt worker</label><output></output></section>`;
  }
  if (u.id === "deps" && page === 1) {
    body += `<section><label>Runtime JSON library
      <select id="version"><option>1.0</option><option>2.0</option></select></label>
      <label><input type="checkbox" id="compatible"> Upgrade catalog to support 2.0</label>
      <output aria-live="polite"></output></section>`;
  }
  const test = u.cases?.[page] ?? u;
  if (u.cases) body += `<section><small>Incident ${page+1} of ${u.cases.length}</small><pre>${test.log}</pre></section>`;
  if (u.id === "teach") {
    body += `<div class="lab-steps">${u.topics.map((topic,i) => button("step-"+i, topic.name, i === page ? "lab-primary" : "")).join("")}</div>
      <label for="explanation">${u.topics[page].question}</label><textarea id="explanation" maxlength="1800" rows="5" placeholder="Explain it to a teammate…">${esc(drafts.get(page) ?? "")}</textarea>
      <p>Local keyword hints can miss synonyms or misunderstand a sentence. Compare your reasoning with the model answer.</p>
      ${button("review","Check my explanation","lab-primary")}`;
  } else {
    body += `<h3>${test.quiz}</h3><div class="lab-options">${test.options.map(([label],i) => button("pick-"+i,label)).join("")}</div>`;
  }
  frame(u.title, body + `<div id="lab-result" role="status"></div><footer>${button("ask", "Ask about " + u.ask)}${button("home", "All activities")}</footer>`);
  if (u.id === "remove") model();
  if (u.id === "deps" && page === 1) checkVersions();
}
function checkVersions() {
  const old = dialog.querySelector("#version").value === "1.0";
  const compatible = dialog.querySelector("#compatible").checked;
  dialog.querySelector("output").textContent = old
    ? "Receipt fails. Version 1.0 lacks the new method."
    : compatible ? "Both callers support version 2.0. Run their integration tests."
      : "Receipt works. The older catalog still needs version 1.0 in this example. Upgrade it too.";
}
function result(ok, message) {
  const u = current;
  const previous = progress[u.id] ?? {};
  const more = ok && u.cases && page < u.cases.length - 1;
  progress[u.id] = {attempts: (previous.attempts || 0) + 1, done: previous.done || (ok && !more)};
  save();
  passed = ok;
  const next = units[units.indexOf(u)+1];
  const action = more ? button("incident","Next incident →") : ok ? button(next?.id || "home",next ? "Continue · " + next.title : "View dashboard") : "";
  const out = dialog.querySelector("#lab-result");
  out.innerHTML = `<section><strong>${ok ? "Good work" : "Try again"}</strong><p>${message}</p>
    ${action}</section>`;
  out.scrollIntoView({block:"nearest"});
}
function teach() {
  const { hints, answer } = current.topics[page];
  const draft = drafts.get(page) ?? "";
  const missed = hints.filter(([re]) => !re.test(draft));
  result(false, (missed.length ? "Think about these questions. " + missed.map(([,hint]) => hint).join(" ") : "All three terms appeared. Check the logic before marking this complete.") +
    "<br><br><b>Model answer</b> " + esc(answer) +
    (missed.length ? "" : "<br>" + button("confirm","I checked the reasoning")));
  if (!missed.length) dialog.querySelector("#lab-result strong").textContent = "Compare your explanation";
}

function openUnit(id) {
  current = units.find(u => u.id === id);
  page = 0;
  if (current) activity();
  else dashboard();
}
dialog.addEventListener("input", e => {
  if (e.target.id === "explanation") {
    drafts.set(page, e.target.value);
    dialog.querySelector("#lab-result").replaceChildren();
  }
});
dialog.addEventListener("change", e => {
  if (current?.id === "remove") model();
  if (current?.id === "deps" && page === 1) checkVersions();
});
dialog.addEventListener("click", e => {
  const action = e.target.closest("[data-lab]")?.dataset.lab;
  if (!action) return;
  if (action === "close") return dialog.close();
  if (action === "reset") {
    if (confirm("Clear only your checkout workshop progress?")) {
      progress = {};
      drafts.clear();
      save();
      dashboard();
    }
    return;
  }
  if (action === "ask" || action === "lesson") {
    dialog.close();
    return ask(action === "lesson" ? current.steps[page][3] : current.ask);
  }
  if (action === "review") return teach();
  if (action === "confirm") return result(true, "You reviewed all three points. Try explaining it again tomorrow.");
  if (action === "incident" && passed) { page++; return activity(); }
  if (action.startsWith("step-")) { page = Number(action.slice(5)); return activity(); }
  if (action.startsWith("pick-")) {
    const [, explanation, ok] = (current.cases?.[page] ?? current).options[Number(action.slice(5))];
    return result(!!ok, explanation);
  }
  openUnit(action);
});
dialog.addEventListener("keydown", e => e.stopPropagation());

const shortcuts = new Map(Object.entries({
  "workshop":"home", "mastery dashboard":"home", "my progress":"home", "dashboard":"home",
  "under the hood":"trace", "what if we remove it":"remove", "technology timeline":"timeline",
  "dependency explorer":"deps", "debugging simulator":"debug", "production debugging":"debug",
  "teach back":"teach", "teach-back":"teach"
}));
export function workshopShortcut(text) {
  return shortcuts.get(text.toLowerCase().replace(/[?!.]{1,16}$/, ""));
}
export function openWorkshop(id, onAsk) {
  ask = onAsk;
  dialog.showModal();
  openUnit(id);
}
