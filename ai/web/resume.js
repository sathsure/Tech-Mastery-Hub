import { roundControls, setupRound } from "./interview-round.js";
import { profileCatalog, savedNames, saveSkills, canonicalSkill, categories, skillCounts, skillNameDot } from "./skill-profile.js";
import { escapeHtml as esc, icon } from "./render.js";

const MAX_FILE = 8 * 1024 * 1024;
// Remember confirmed catalog names only, until this page is closed or reloaded.
let confirmed = [];
export let spokenQuestions=false;
let sourceMode = "mixed";
export const practiceSkills = () => [...confirmed];

// Keep the raw document out of chat, history, storage and network requests.
export async function readResume(file) {
  if (!file || file.size > MAX_FILE) throw new Error("Choose a file under 8 MB or paste the skills section.");
  if (/\.(txt|md)$/i.test(file.name)) return file.text();
  const data = new Uint8Array(await file.arrayBuffer());
  if (/\.docx$/i.test(file.name)) {
    const { unzipSync } = await import("/vendor/fflate.js");
    const part = "word/document.xml";
    const xml = unzipSync(data, {filter:entry => entry.name === part && entry.originalSize <= MAX_FILE})[part];
    if (!xml) throw new Error("Cannot read this DOCX. Paste your skills instead.");
    const doc = new DOMParser().parseFromString(new TextDecoder().decode(xml),"application/xml");
    return Array.from(doc.getElementsByTagNameNS("*","p"), p =>
      Array.from(p.getElementsByTagNameNS("*","t"), t => t.textContent).join("")).join("\n");
  }
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import("/vendor/pdf.mjs");
    pdf.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.mjs";
    const task = pdf.getDocument({data, isEvalSupported:false, useWorkerFetch:false, disableFontFace:true});
    try {
      const doc = await task.promise;
      const pages = [];
      for (let n=1; n<=Math.min(15,doc.numPages); n++) {
        const page = await doc.getPage(n);
        const text = await page.getTextContent();
        pages.push(text.items.map(item=>item.str || "").join(" "));
        page.cleanup();
      }
      return pages.join("\n");
    } finally {
      await task.destroy();
    }
  }
  throw new Error("Use a PDF, DOCX or text file.");
}

export function detectSkills(text, skills, longestOnly=false) {
  const source = text.normalize("NFKC").split(/\s+/).filter(token=>!token.includes("@") && !/^https?:\/\//i.test(token)).join(" ");
  const matches = [];
  for (const skill of skills) {
    for (const alias of [skill.name,...skill.aliases]) {
      const term = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll(" ", "[\\s-]+");
      const pattern = new RegExp("(^|[^a-z0-9_])"+term+"(?=\\d*(?:[^a-z0-9_]|$))","ig");
      for(const hit of source.matchAll(pattern)) {
        matches.push({name:skill.name,first:hit.index+hit[1].length,end:hit.index+hit[0].length});
        if(!longestOnly) break;
      }
    }
  }
  // "Spring Boot" is a single match. A separate mention of "Spring" still counts.
  matches.sort((a,b)=>a.first-b.first || b.end-a.end);
  const found=new Set();
  let lastEnd=0;
  for(const hit of matches) {
    if(longestOnly && hit.first<lastEnd) continue;
    lastEnd=hit.end;
    found.add(hit.name);
  }
  return [...found];
}

export function interviewPage(skills) {
  return `<header class="coach-intro"><h2>Mock interview</h2>
    <p>Speak or type your answers. Get a private review when the round ends.</p></header>
    <section id="resume-panel">
      <div class="studio-profile"><div class="resume-entry">
        <input type="file" id="resume-file" accept=".pdf,.docx,.txt,.md" hidden>
        <button class="import-resume" id="choose-resume">${icon("file")} Choose résumé</button>
        <button class="plain-link" id="paste-toggle" aria-expanded="false" aria-controls="paste-area">Paste skills</button>
      </div>
      <p class="fine-print">PDF, DOCX or text · 8 MB max · First 15 PDF pages</p>
      <div id="paste-area" hidden>
        <textarea id="resume-text" rows="4" maxlength="60000" placeholder="Paste your technical skills or résumé here" aria-label="Résumé or skills" autocomplete="off" spellcheck="false"></textarea>
        <button class="subject" id="read-skills">Find my skills</button>
      </div>
      <div role="status" id="resume-message"></div>
      <details class="profile-fold"><summary>Review and save detected skills</summary><form class="profile-editor" aria-label="technology skills">
        <div class="profile-head">
          <button type="button" class="profile-toggle" id="edit-profile" aria-expanded="false" aria-controls="profile-fields">${icon("network")} My technology skills <span id="profile-count">0</span> ${icon("chevron")}</button>
        </div>
        <div id="profile-fields" hidden>
          <p class="fine-print">Remove incorrect matches. Submit or start an interview to save your skills here.</p>
          <div id="profile-tags"></div>
          <div class="profile-add">
            <input id="profile-input" list="profile-options" aria-label="Other skills" placeholder="Add a skill" autocomplete="off">
            <datalist id="profile-options"></datalist>
            <button type="button" id="profile-add">Add</button>
          </div>
          <button type="button" class="plain-link" id="reset-profile">Remove all skills</button>
        </div>
        <div class="profile-bottom">
          <span id="profile-message" role="status"></span>
          <button type="submit" id="save-profile">Submit</button>
          <a href="/?view=explorer" id="profile-link" hidden>Open Technology Explorer ${icon("arrow")}</a>
        </div>
        <nav id="profile-result" aria-label="Saved skill relationships" hidden></nav>
      </form></details>
      <div class="skills-heading"><label for="skill-picker">Interview skills <span id="focus-count"></span></label>
        <button class="plain-link" id="clear-skills">Clear</button></div>
      <div id="resume-tags" class="topic-strip"></div>
      <hub-choice id="skill-picker" aria-label="Add another skill">
        <option value="">Add a skill…</option>
        ${skills.map(s=>s.name).sort((a,b)=>a.localeCompare(b)).map(name=>`<option>${esc(name)}</option>`).join("")}
      </hub-choice>
      </div><div class="studio-settings">
      <fieldset class="interview-modes"><legend>Question source</legend>
      ${[["mixed","Mix both"],["reported","Candidate reports"],["practice","Mock questions"]].map(([id,text],i)=>
        `<label><input type="radio" name="source" value="${id}" ${i===0?"checked":""}>${text}</label>`).join("")}</fieldset>
      ${roundControls()}
      ${"speechSynthesis" in window?'<label class="round-coding"><input id="read-questions" type="checkbox" '+(spokenQuestions?"checked":"")+'> Read each question aloud</label>':""}
      <p class="fine-print" id="coverage" aria-live="polite"></p>
      <button class="coach-btn primary" id="begin-interview" disabled>Start interview ${icon("arrow")}</button>
      <p class="fine-print">Your résumé stays on this device. The tutor receives only your selections and answers.</p>
    </div></section>
`;
}

export function setupInterview(root,skills,bank=[]) {
  const panel = root.querySelector("#resume-panel");
  if (!panel) return;
  const find = selector => panel.querySelector(selector);
  const picker = find("#skill-picker");
  const upload = find("#resume-file");
  const paste = find("#resume-text");
  const status = find("#resume-message");
  const start = find("#begin-interview");
  const catalog=profileCatalog(skills);
  const knownOptions=[...new Set(catalog.map(item=>canonicalSkill(item.name)))].sort((a,b)=>a.localeCompare(b));
  const draft=new Set(savedNames().filter(name=>knownOptions.includes(name)));
  const savedForInterview=skills.filter(item=>draft.has(canonicalSkill(item.name))).map(item=>item.name);
  const selected = new Set(confirmed.length ? confirmed : savedForInterview);
  const defaults = ["Java","Spring Boot","SQL","Angular","React","Python"];
  let tags = selected.size ? [...new Set([...selected,...savedForInterview])] : defaults;
  const profileStatus=find("#profile-message");
  const addInput=find("#profile-input");
  const submit=find("#save-profile");
  const result=find("#profile-result");
  let reading=false, imported=false;
  const allow=new Map(knownOptions.map(name=>[name.toLowerCase(),name]));
  for (const item of catalog) for (const alias of item.aliases) {
    if(!allow.has(alias.toLowerCase())) allow.set(alias.toLowerCase(),canonicalSkill(item.name));
  }
  find("#profile-options").innerHTML=knownOptions.map(name=>`<option value="${esc(name)}"></option>`).join("");
  function expandProfile(open) {
    find("#profile-fields").hidden=!open;
    find("#edit-profile").setAttribute("aria-expanded",String(open));
  }
  function pendingPaste() {
    return !find("#paste-area").hidden && paste.value.trim();
  }
  function updateActions() {
    const saved=savedNames();
    const dirty=imported || !!addInput.value.trim() || !!pendingPaste() ||
      draft.size!==saved.length || saved.some(name=>!draft.has(name));
    find("#profile-count").textContent=draft.size;
    submit.disabled=reading || !dirty;
    submit.hidden=!dirty && !!saved.length;
    find("#profile-link").hidden=!saved.length || dirty;
    find("#reset-profile").hidden=!draft.size;
    result.hidden=!saved.length || dirty;
    find(".profile-bottom").hidden = !dirty && find("#profile-fields").hidden && !saved.length;
    profileStatus.textContent=dirty?"Submit to update saved skills.":saved.length?"Skills saved on this device.":"Add skills or choose a résumé.";
  }
  function updateProfile() {
    updateActions();
    const saved=new Set(savedNames());
    find("#profile-tags").innerHTML=[...draft].map(name=>`<button type="button" data-remove-known="${esc(name)}" aria-label="Remove ${esc(name)} from my skills">${esc(name)} ${icon("x")}${saved.has(name)?skillNameDot(name):""}</button>`).join("");
    if(saved.size) {
      const counts=skillCounts();
      result.innerHTML=Object.entries(categories).map(([key,[label,color,hint]])=>
        `<a href="?view=explorer&amp;mode=skills&amp;level=${key}" title="${esc(hint)}"><span class="skill-dot" data-level="${key}" style="--dot:${color}" aria-hidden="true"></span>${label} <small>${counts[key]}</small></a>`).join("");
    } else result.replaceChildren();
  }
  addInput.oninput=updateActions;
  paste.oninput=updateActions;
  find("#edit-profile").onclick=()=>{
    expandProfile(find("#profile-fields").hidden);
    updateActions();
  };
  find("#profile-tags").onclick=e=>{
    const target=e.target.closest("[data-remove-known]");
    if (!target) return;
    draft.delete(target.dataset.removeKnown);
    updateProfile();
    addInput.focus({preventScroll:true});
  };
  function addTypedSkills() {
    const terms=addInput.value.split(/[,;\n]+/).map(term=>term.trim().toLowerCase()).filter(Boolean);
    const names=terms.map(term=>allow.get(term));
    if (!names.length || names.some(name=>!name)) {
      expandProfile(true);
      profileStatus.textContent="Choose skills from the list. Separate multiple names with commas.";
      addInput.focus();
      return false;
    }
    for(const name of names) draft.add(name);
    addInput.value="";
    return true;
  }
  find("#profile-add").onclick=()=>{
    if(!addTypedSkills()) return;
    updateProfile();
    addInput.focus({preventScroll:true});
  };
  // Profile changes and the interview focus can be edited independently.
  function persistProfile(){
    if(reading) return false;
    if(addInput.value.trim() && !addTypedSkills()) return false;
    if(pendingPaste()) {
      const matches=detectSkills(paste.value,catalog,true);
      if(!matches.length) {
        profileStatus.textContent="No skills found in the pasted text. Check the names or clear the text.";
        paste.focus();
        return false;
      }
      for(const name of matches) draft.add(canonicalSkill(name));
      clearPaste();
    }
    if(submit.disabled) return true;
    if(!saveSkills([...draft])) {
      profileStatus.textContent="Couldn’t save. Check this browser’s storage settings.";
      return false;
    }
    imported=false;
    status.textContent="";
    refresh();
    return true;
  }
  find(".profile-editor").onsubmit=event=>{
    event.preventDefault();
    if(!persistProfile()) return;
    if(draft.size) {
      expandProfile(false);
      find("#profile-link").focus({preventScroll:true});
      result.scrollIntoView({block:"nearest"});
    } else {
      profileStatus.textContent="Saved skills cleared.";
      addInput.focus({preventScroll:true});
    }
  };
  expandProfile(!!history.state?.editSkills);
  if(history.state?.editSkills)find(".profile-fold").open=true;
  find("#reset-profile").onclick=()=>{
    draft.clear();
    imported=false;
    addInput.value="";
    clearPaste();
    updateProfile();
    if(savedNames().length) profileStatus.textContent="Submit to clear your map. Your interview choices stay separate.";
  };
  find('[name=source][value="'+sourceMode+'"]').checked = true;
  start.addEventListener("click", event => {
    if(!persistProfile()) {
      event.preventDefault();
      event.stopPropagation();
      profileStatus.scrollIntoView({block:"nearest"});
      return;
    }
    spokenQuestions=!!find("#read-questions")?.checked;
    confirmed = [...selected];
    sourceMode = find("[name=source]:checked").value;
  });

  const round=setupRound(panel,bank,selected,refresh);
  function refresh() {
    updateProfile();
    find("#focus-count").textContent=selected.size+" selected";
    find("#resume-tags").innerHTML = tags.map(name=>
      `<button class="subject" data-skill="${esc(name)}" aria-pressed="${selected.has(name)}">${selected.has(name)?icon("check"):""}${esc(name)}${skillNameDot(name)}</button>`).join("");
    const mode = find("[name=source]:checked").value;
    const {command,note,problem}=round(mode);
    find("#coverage").textContent=problem||note;
    start.disabled=reading||!!problem;
    if(start.disabled) delete start.dataset.ask;
    else start.dataset.ask=command;
    find("#clear-skills").hidden = !selected.size && tags===defaults;
  }
  function clearPaste() {
    paste.value = "";
    find("#paste-area").hidden = true;
    find("#paste-toggle").setAttribute("aria-expanded","false");
  }
  function apply(text) {
    const found = detectSkills(text,skills);
    const profileMatches=detectSkills(text,catalog,true);
    for (const name of profileMatches) draft.add(canonicalSkill(name));
    imported=profileMatches.length>0;
    if(profileMatches.length){find(".profile-fold").open=true;expandProfile(true);}
    selected.clear();
    tags = found.length ? found : defaults;
    found.forEach(name=>selected.add(name));
    status.textContent = profileMatches.length ? "Found "+new Set(profileMatches.map(item=>canonicalSkill(item))).size+" skills. Check the matches and choose an interview focus." :
      "No skills detected. For scanned files, paste the text or pick skills below.";
    clearPaste();
    refresh();
  }
  function toggle(name) {
    status.textContent = "";
    if (!selected.has(name)) draft.add(canonicalSkill(name));
    if (selected.has(name)) selected.delete(name);
    else {
      selected.add(name);
      if (!tags.includes(name)) tags=[...tags,name];
    }
    refresh();
  }
  find("#resume-tags").onclick = e=>{
    const button = e.target.closest("[data-skill]");
    if (!button) return;
    toggle(button.dataset.skill);
    [...find("#resume-tags").children].find(el=>el.dataset.skill===button.dataset.skill)?.focus({preventScroll:true});
  };
  picker.onchange = () => {
    if (picker.value && !selected.has(picker.value)) toggle(picker.value);
    picker.value = "";
  };
  find(".interview-modes").onchange = refresh;
  find("#clear-skills").onclick = ()=>{
    confirmed=[];
    sourceMode="mixed";
    find('[name=source][value="mixed"]').checked=true;
    selected.clear();
    tags=defaults;
    status.textContent="";
    clearPaste();
    refresh();
  };
  find("#paste-toggle").onclick = ()=>{
    if (!find("#paste-area").hidden) {
      clearPaste();
      updateActions();
      return;
    }
    find("#paste-area").hidden=false;
    find("#paste-toggle").setAttribute("aria-expanded","true");
    paste.focus();
  };
  find("#read-skills").onclick = ()=>apply(paste.value);
  find("#choose-resume").onclick = ()=>upload.click();
  const dropArea=find(".resume-entry");
  dropArea.ondragover=event=>event.preventDefault();
  dropArea.ondrop=event=>{
    event.preventDefault();
    if(!reading)readFile(event.dataTransfer.files[0]);
  };
  upload.onchange=()=>readFile(upload.files[0]);
  async function readFile(file){
    if (!file) return;
    upload.value="";
    reading=true;
    selected.clear();
    status.textContent="Reading skills on this device…";
    refresh();
    for (const el of panel.querySelectorAll("button,hub-choice")) el.disabled=true;
    try { apply(await readResume(file)); }
    catch {
      tags=defaults;
      status.textContent="Couldn’t read this file. Use an unlocked PDF, DOCX or text file under 8 MB, or paste skills.";
    } finally {
      reading=false;
      for (const el of panel.querySelectorAll("button,hub-choice")) el.disabled=false;
      refresh();
    }
  };
  refresh();
}
