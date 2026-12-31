import { escapeHtml as esc, icon } from "./render.js";

// Use the existing Markdown for saved chats as well as live rounds. Keep the
// previous score and its answer disclosure separate from the new prompt.
export function presentInterview(body, mock, topic) {
  const review = body.querySelector(".scored-answer");
  if (review) {
    const note = review.nextElementSibling;
    if (note?.matches("p") && /^Graded by /.test(note.textContent)) {
      note.classList.add("grade-note");
      review.append(note);
    }
    review.previousElementSibling?.classList.add("grade-line");
  }
  if (mock.index >= mock.ids.length) return;
  const question = body.querySelector(":scope > blockquote:last-of-type");
  const source = question?.previousElementSibling;
  const position = source?.previousElementSibling;
  const tip = question?.nextElementSibling;
  if (!position || !/^Question \d+ of \d+/.test(position.textContent)) return;

  let subject = mock.topic === "resume" ? "Skills interview" : topic;
  if (mock.index === 0) {
    const intro = body.firstElementChild;
    if (intro !== position && intro?.matches("p") && intro.firstElementChild?.matches("strong")) {
      subject = intro.textContent.replace(/^Mock interview:\s*/i, "");
      intro.remove();
    }
    if (/^Speak or type/.test(body.firstElementChild?.textContent)) body.firstElementChild.remove();
  }
  if (mock.coding && !position.textContent.includes("Coding")) position.append(" · Coding");
  const prompt = document.createElement("section");
  prompt.className = "round-prompt";
  prompt.innerHTML = `<div class="round-heading">
    <div class="prompt-intro"><span>${esc(subject)}</span></div>
    <button type="button" class="copy-question" data-copy-question aria-label="Copy question" title="Copy question">${icon("copy")}<span>Copy question</span></button>
  </div>`;
  position.className = "prompt-position";
  prompt.querySelector(".prompt-intro").prepend(position);
  question.before(prompt);
  source.className = "prompt-source";
  prompt.append(question, source);
  if(tip?.matches("p:has(em)")) tip.remove();
  if("speechSynthesis" in window){
    const speak=document.createElement("button");
    speak.className="speak-prompt";
    speak.type="button";
    speak.textContent="Listen to question";
    speak.onclick=()=>{
      const playing=speak.getAttribute("aria-pressed")==="true";
      speechSynthesis.cancel();
      if(playing){reset();return}
      const line=new SpeechSynthesisUtterance(question.innerText);
      line.lang="en-US";
      line.onend=reset;line.onerror=reset;
      speak.textContent="Stop reading";speak.setAttribute("aria-pressed","true");
      speechSynthesis.speak(line);
    };
    function reset(){speak.textContent="Listen to question";speak.setAttribute("aria-pressed","false")}
    prompt.append(speak);
  }
}

function searchBox(label) {
  const field = document.createElement("label");
  field.className = "path-search";
  field.innerHTML = `${icon("search")}<input type="search" aria-label="${esc(label)}" placeholder="${esc(label)}">`;
  return field;
}

function resultNote() {
  const note = document.createElement("div");
  note.className = "path-empty";
  note.setAttribute("role","status");
  note.textContent = "No matches. Try a shorter search.";
  note.hidden = true;
  return note;
}

// Topic pickers elsewhere in the tutor also use dot-separated links.
// Only convert entire lists, never links embedded in a sentence.
export function presentChoices(body) {
  for (const p of body.querySelectorAll(":scope > p")) {
    const buttons = [...p.children];
    if (buttons.length < 4 || !buttons.every(b => b.matches("button.ask-link,button.repo-link"))) continue;
    if ([...p.childNodes].some(n => n.nodeType === 3 && /[^ ·\s]/.test(n.textContent))) continue;
    const list = document.createElement("div");
    list.className = "topic-choices";
    list.append(...buttons);
    p.replaceWith(list);
    if (buttons.length < 10) continue;
    const search = searchBox("Find a topic");
    const empty = resultNote();
    list.before(search);
    list.after(empty);
    search.oninput = event => {
      const value = event.target.value.trim().toLowerCase();
      for (const b of buttons) b.hidden = !b.textContent.toLowerCase().includes(value);
      empty.hidden = buttons.some(b => !b.hidden);
    };
  }
}

function pathSection(heading, number, open) {
  const key = "path-" + number;
  const title = heading.textContent.replace(/^\d+\.\s*(?:Part \d+\s*[—–-]\s*)?/i, "");
  const section = document.createElement("details");
  section.className = "outline path-section";
  section.dataset.outline = key;
  section.open = open[key] ?? number === 1;
  section.innerHTML = `<summary><span class="path-order">${String(number).padStart(2,"0")}</span>
    <span class="path-name">${esc(title)}</span><span class="path-count"></span>${icon("chevron")}</summary>`;
  while (heading.nextElementSibling && !heading.nextElementSibling.matches("h2, .plan-bar")) {
    section.append(heading.nextElementSibling);
  }
  const rows = [...section.querySelectorAll(":scope > ol > li, :scope > ul > li")];
  const count = section.querySelector(".path-count");
  if (rows.length) count.textContent = rows.length;
  return {section, rows, title, count};
}

export function presentPath(body, topics, open = {}, viewerTitle = "") {
  const title = body.firstElementChild;
  const label = viewerTitle || title?.textContent.trim();
  if (!title || !/ study path$/i.test(label)) return;
  const headings = [...body.querySelectorAll(":scope > h2")];
  if (!headings.some(h => /^\d+\. /.test(h.textContent))) return;
  const topic = label.replace(/ study path$/i, "");
  const subject = topics.find(t => t.label.toLowerCase() === topic.toLowerCase());
  const header = document.createElement("header");
  header.className = "path-header";
  if (!viewerTitle) header.innerHTML = `<div><span class="path-label">${icon("route")}Study path</span>
    <h2>${esc(topic)}</h2></div>`;
  if (title.matches("p")) title.replaceWith(header);
  else title.before(header);

  const prereq = headings.find(h => h.textContent === "Prerequisites");
  const links = prereq?.nextElementSibling;
  if (links?.matches("ul")) {
    const overview = [...links.children].find(li => /^Overview:/.test(li.textContent))?.querySelector(".repo-link");
    if (overview) {
      const row = overview.closest("li");
      overview.innerHTML = `${icon("book")} Overview ${icon("arrow")}`;
      overview.dataset.ask = "Explore " + topic;
      overview.title = "Explore " + topic;
      if (subject) overview.dataset.overview = subject.id;
      header.append(overview);
      row.remove();
    }
    for (const row of [...links.children]) if (/^None\./.test(row.textContent)) row.remove();
    if (links.children.length) {
      links.className = "path-prereqs";
      prereq.replaceWith(Object.assign(document.createElement("div"), {className:"path-label",textContent:"Prerequisites"}));
    } else {
      prereq.remove();
      links.remove();
    }
  }
  if (!header.children.length) header.remove();
  const sections = headings.filter(h => h !== prereq).map((heading, i) => {
    const part = pathSection(heading, i+1, open);
    heading.replaceWith(part.section);
    return part;
  });
  const tools = document.createElement("div");
  tools.className = "path-tools";
  const search = searchBox("Search this path");
  const empty = resultNote();
  const toggle = document.createElement("button");
  toggle.type = "button";
  tools.append(search, toggle);
  sections[0].section.before(tools, empty);
  const updateToggle = () => {
    const allOpen = sections.every(p => p.section.open || p.section.hidden);
    toggle.textContent = allOpen ? "Collapse all" : "Expand all";
    toggle.disabled = !empty.hidden;
  };
  toggle.onclick = () => {
    const expand = sections.some(p => !p.section.hidden && !p.section.open);
    for (const {section} of sections) if (!section.hidden) section.open = expand;
    updateToggle();
  };
  for (const {section} of sections) section.ontoggle = updateToggle;
  updateToggle();

  // Search all groups, including collapsed questions and their follow-ups.
  // Clearing the field restores the open sections from before the search.
  let saved;
  search.oninput = event => {
    const query = event.target.value.trim().toLowerCase();
    saved ??= sections.map(p => p.section.open);
    sections.forEach(({section, rows, title, count}, i) => {
      const all = title.toLowerCase().includes(query);
      let visible = 0;
      for (const row of rows) {
        row.hidden = !all && !row.textContent.toLowerCase().includes(query);
        if (!row.hidden) visible++;
      }
      if (rows.length) count.textContent = visible;
      section.hidden = !all && (rows.length ? !visible : !section.textContent.toLowerCase().includes(query));
      section.toggleAttribute("data-filtering", !!query);
      section.open = query ? !section.hidden : saved[i];
    });
    if (!query) saved = null;
    empty.hidden = sections.some(p => !p.section.hidden);
    updateToggle();
  };
}
