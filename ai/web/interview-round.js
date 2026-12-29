import { escapeHtml as esc, icon } from "./render.js";

export function roundControls(){
  return `<div class="round-options">
    <div class="company-field">
      <label for="company-search">Company <small>Optional</small></label>
      <div class="company-input">${icon("search")}<input type="search" id="company-search" placeholder="Search companies, e.g. TCS" role="combobox" aria-haspopup="listbox" aria-autocomplete="list" aria-controls="company-options" aria-expanded="false" autocomplete="off"></div>
      <div id="company-options" role="listbox" hidden></div>
    </div>
    <fieldset class="round-duration"><legend>Interview length</legend>
      ${[30,45,60,90].map(n=>`<label><input type="radio" name="minutes" value="${n}" ${n===45?"checked":""}><span>${n} min</span></label>`).join("")}
    </fieldset>
  </div>
  <label class="round-coding"><input type="checkbox" id="include-coding" checked> Include coding when available</label>
  <label class="round-coding" hidden id="broaden-row"><input type="checkbox" id="broaden"> Include other company topics</label>
  <div id="company-preview"></div>`;
}

// Keep the employer list and the question preview limited to the sourced catalog.
export function setupRound(panel,bank,selected,refresh) {
  const names=[...new Set(bank.map(q=>q.company))].sort((a,b)=>a.localeCompare(b));
  const search=panel.querySelector("#company-search"), menu=panel.querySelector("#company-options");
  const preview=panel.querySelector("#company-preview");
  const coding=panel.querySelector("#include-coding");
  const requested=new URLSearchParams(location.search).get("company")?.toLowerCase();
  search.value=names.find(name=>name.toLowerCase()===requested)||"";
  let active=-1;
  const choose=name=>{
    search.value=name;
    close();
    refresh();
  };
  function close() {
    active=-1;
    menu.hidden=true;
    search.setAttribute("aria-expanded","false");
    search.removeAttribute("aria-activedescendant");
  }
  function options() {
    const q=search.value.trim().toLowerCase();
    const matches=names.filter(n=>n.toLowerCase().includes(q) || (n==="TCS" && "tata consultancy services".includes(q)));
    active=-1;
    search.removeAttribute("aria-activedescendant");
    menu.innerHTML=["",...matches].map((name,i)=>`<button type="button" tabindex="-1" id="company-${i}" role="option" aria-selected="false" data-company="${esc(name)}">${esc(name||"Any company")}${name?`<small>${bank.filter(q=>q.company===name).length}</small>`:""}</button>`).join("");
    menu.hidden=false;
    search.setAttribute("aria-expanded","true");
  }
  search.onfocus=options;
  search.onclick=options;
  search.oninput=()=>{options();refresh();};
  search.onblur=close;
  menu.onmousedown=e=>e.preventDefault();
  menu.onclick=e=>{
    const btn=e.target.closest("[data-company]");
    if(btn) choose(btn.dataset.company);
  };
  search.onkeydown=e=>{
    if(e.key==="Escape") {close();e.preventDefault();e.stopPropagation();return;}
    if(!["ArrowDown","ArrowUp","Enter"].includes(e.key))return;
    e.preventDefault();
    if(menu.hidden) options();
    const rows=[...menu.children];
    if(e.key==="Enter") {
      const first=active>=0?rows[active]:rows[1];
      if(first) choose(first.dataset.company);
      return;
    }
    if(active===-1) active=e.key==="ArrowDown"?(search.value&&rows.length>1?1:0):rows.length-1;
    else active=(active+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length;
    rows.forEach((row,i)=>row.setAttribute("aria-selected",String(active===i)));
    search.setAttribute("aria-activedescendant",rows[active].id);
    rows[active].scrollIntoView({block:"nearest"});
  };
  panel.querySelector(".round-duration").onchange=refresh;
  coding.onchange=refresh;
  const broaden=panel.querySelector("#broaden");
  broaden.onchange=refresh;
  let lastCompany="";
  return mode=>{
    const value=search.value.trim().toLowerCase();
    const company=names.find(n=>n.toLowerCase()===value);
    if(company!==lastCompany) {
      const url=new URL(location.href);
      if(company) url.searchParams.set("company",company);
      else url.searchParams.delete("company");
      history.replaceState(history.state,"",url);
    }
    const minutes=Number(panel.querySelector("[name=minutes]:checked").value);
    const matches=q=>q.skills.some(s=>selected.has(s));
    panel.querySelector("#broaden-row").hidden = !company || !selected.size;
    if(company!==lastCompany || !selected.size) broaden.checked=false;
    const filtered=bank.filter(q=>(!company || q.company===company) &&
      (!company || !selected.size || broaden.checked || matches(q)) && (coding.checked || !q.coding) && (mode==="mixed" || (q.origin==="Candidate report")===(mode==="reported")));
    const questions=filtered.sort((a,b)=>Number(matches(b))-Number(matches(a)));
    const expanded=lastCompany!==company || preview.querySelector("details")?.open;
    lastCompany=company;
    if(company && questions.length) {
      const guide=questions[0].guide;
      preview.innerHTML=`<details ${expanded?"open":""}>
        <summary>${icon("chevron")} ${esc(company)} · ${questions.length} practice question${questions.length===1?"":"s"}</summary>
        <p>${selected.size?(broaden.checked?"Other company topics included. ":"Only your selected skills. "):""}The interview follows the available rounds. ${guide?`<a href="${esc(guide)}" target="_blank" rel="noopener noreferrer">Official hiring guide ${icon("external")}</a>`:""}</p>
        <ol>${questions.map(q=>`<li><span class="company-question">${esc(q.question)}</span>
          <button type="button" data-copy-question title="Copy question" aria-label="Copy question">${icon("copy")}</button>
          <small>${q.phase?esc(q.phase)+" / "+(q.checked?"Source checked "+esc(q.checked)+" / ":"")+(q.origin==="Candidate report"?esc(q.date)+" / ":""):q.coding?"Coding · ":""}<a href="${esc(q.url)}" target="_blank" rel="noopener noreferrer">${esc(q.origin)} ${icon("external")}</a></small></li>`).join("")}</ol></details>`;
    } else preview.replaceChildren();
    const problem=value&&!company?"Choose a company from the list or clear the search.":
      !company&&!selected.size?"Choose skills or search for a company.":
      company&&!questions.length?"No questions match these filters. Change the source or include coding.":
      !company&&mode==="reported"&&!questions.some(matches)?"No reports for these skills. Try a mixed round.":"";
    const command=`Mock interview (${mode}, ${minutes} min, ${coding.checked?"coding":"discussion"}${company?", "+company:""}): ${[...selected,...(company && broaden.checked?["Other company topics"]:[])].join(", ")||"Company topics"}`;
    const note=`${minutes} minutes. Available rounds progress from experience to coding, technical discussion and design. Questions rotate. Coding answers are for self-review.`;
    return {problem,command,note};
  };
}
