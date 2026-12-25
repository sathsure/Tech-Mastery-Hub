import { escapeHtml as esc, icon } from "./render.js";

// The index measures growth within each group. The groups overlap.
const hiring = [
  ["All white-collar hiring",14],
  ["IT / software services sector",5],
  ["Software engineering & quality assurance roles",1],
  ["AI & machine learning roles",32]
];
const decisions = [
  ["Backend", "Java · Spring · SQL", "Protect checkout from duplicate orders.", "Show two simultaneous requests, the database rule and the test result. Explain why a disabled button alone fails.", "trace"],
  ["Frontend", "Angular · accessibility", "Help shoppers recover after a timeout.", "Use keyboard controls, show a clear status and preserve the purchase key on retry. Show the unhappy path in a browser test.", "remove"],
  ["Cloud", "Docker · monitoring", "Find the cause of slow receipts.", "Compare API time with queue age. Describe which change you would roll back and how you would check recovery.", "debug"],
  ["AI", "RAG · evaluation", "Answer returns questions from a policy.", "Show a correct answer with a source and one question the system should decline. Measure both kinds of outcomes.", null]
];

// Match known words only, never send the pasted descriptions to a model or the server.
const skills = [
  ["Java",/\bjava(?:\s*\d+)?\b/i],["Spring Boot",/\bspring\s*boot\b/i],
  ["Angular",/\bangular\b/i],["React",/\breact(?:\.js|js)?\b/i],
  ["JavaScript",/\b(?:javascript|js)\b/i],["TypeScript",/\btypescript\b/i],
  ["SQL",/\b(sql|mysql|postgresql|mariadb)\b/i],["Python",/\bpython\b/i],
  ["REST API",/\brest(?:ful)?\b/i],["Docker",/\bdocker\b/i],
  ["Kubernetes",/\b(kubernetes|k8s)\b/i],["AWS",/\b(aws|amazon web services)\b/i],
  ["Kafka",/\bkafka\b/i],["Redis",/\bredis\b/i],["Jenkins",/\bjenkins\b/i],
  ["Terraform",/\bterraform\b/i],["JUnit",/\bjunit\d*\b/i],
  ["Playwright",/\bplaywright\b/i],["RAG",/\b(rag|retrieval.augmented generation)\b/i],
  ["LangChain",/\blangchain\b/i],["Git",/\bgit\b/i],["CI/CD",/\bci[ /-]cd\b/i]
];

export function marketPage() {
  return `<header class="coach-intro"><h2>Explore careers</h2><p>Choose a role, then check which skills employers ask for.</p></header>
    <section class="rows">
    <button class="link-row" data-atlas="roles">${icon("briefcase")} Compare roles ${icon("chevron")}</button>
    <button class="link-row" data-atlas="roletest">${icon("target")} Check my skills ${icon("chevron")}</button>
    <details class="disclose"><summary>${icon("trend")} Hiring trends in India ${icon("chevron")}</summary>
    <article class="learn-panel">
      <small>October 2026 vs October 2025 · India</small>
      <h3>Hiring grew at different rates</h3>
      <div class="signals">${hiring.map(([label,n])=>`<div><span>${label}</span><meter min="0" max="32" value="${n}" aria-label="${label} growth in percent"></meter><b>+${n}%</b></div>`).join("")}</div>
      <p>A fast-growing specialty can still have fewer openings. Roles and sectors overlap, so these figures cannot be added. The festival calendar also affected the comparison.</p>
      <details><summary>How should I use these numbers?</summary>
        <p>If you want a backend job, compare listings for your city and experience level. If four ask for SQL and one mentions AI, practice a database problem first. Bring the query, its test and your reason for choosing it to the interview.</p>
      </details>
      <a href="https://www.naukri.com/blog/naukri-jobspeak-white-collar-hiring-grows-14-in-october-manufacturing-roles-lead/" target="_blank" rel="noopener">Source · Naukri JobSpeak, October 2026 ${icon("external")}</a>
      <p class="fine-print">Dated snapshot of one platform. It cannot predict an individual offer or measure the odds of getting hired.</p>
    </article></details>
    <details class="disclose"><summary>${icon("list")} Compare job descriptions ${icon("chevron")}</summary>
    <article class="learn-panel">
      <label for="jobs">Paste up to five listings for similar roles. Put a line containing only three dashes (---) between jobs.</label>
      <textarea id="jobs" maxlength="50000" rows="5" placeholder="Java, Spring Boot and SQL&#10;---&#10;Java, Kafka and AWS"></textarea>
      <div class="coach-actions"><button class="coach-btn primary" data-jobs="count">Find common skills ${icon("search")}</button>
      <button class="coach-btn secondary" data-jobs="clear">Clear</button></div>
      <p class="fine-print">Processed here in your browser. Text is discarded when you leave this section. Matches ${skills.length} skill groups by keyword, including optional requirements.</p>
      <div id="skill-counts" aria-live="polite"></div>
    </article></details>
    <details class="disclose"><summary>${icon("message")} Practice workplace decisions ${icon("chevron")}</summary>
    <div class="support-grid">${decisions.map(([area,tools,title,description,unit])=>`<article class="learn-panel"><small>${area} · ${tools}</small><h3>${title}</h3><p>${description}</p>
      <button class="subject" ${unit ? 'data-workshop="'+unit+'"' : 'data-ask="RAG"'}>Practice ${area} ${icon("arrow")}</button></article>`).join("")}</div>
    </details></section>`;
}

export function bindMarket(thread) {
  thread.addEventListener("click",event=>{
    const action=event.target.closest("[data-jobs]")?.dataset.jobs;
    if (!action) return;
    const field=thread.querySelector("#jobs");
    const out=thread.querySelector("#skill-counts");
    if (action==="clear") {
      field.value="";
      out.replaceChildren();
      field.focus();
      return;
    }
    const jobs=field.value.split(/^\s*---\s*$/m).map(s=>s.trim()).filter(Boolean);
    if (!jobs.length || jobs.length>5) {
      out.textContent="Enter between one and five job descriptions.";
      return;
    }
    const results=skills.map(([name,re])=>[name,jobs.filter(job=>re.test(job)).length])
      .filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);
    out.innerHTML=results.length ? `<h3>Mentions across ${jobs.length} ${jobs.length===1?"listing":"listings"}</h3>
      <div class="topic-strip">${results.map(([name,n])=>`<button class="subject" data-ask="${esc(name)}">${esc(name)} · ${n}/${jobs.length}</button>`).join("")}</div>
      <p>Each skill counts once per listing. Pick one to study. Check whether it’s required before prioritizing it.</p>` :
      "No tracked skill matched. Read the responsibility statements for tools outside this list.";
  });
}
