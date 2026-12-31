// Public benchmarks are dated snapshots. Only the employer-board sample refreshes.
window.setupCareers = function setupCareers({$,esc,icon,onShow,loadJSON,profileSkills}) {
  const link=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)} <span aria-hidden="true">↗</span></a>`;
  const pay={
    "Computer software":[[5.02,9.23],[12.23,20.26],[17.04,26.27],[24.46,35.83],[51.47,67.84]],
    "Analytics":[[3.74,7.08],[11.36,17.83],[15.46,23.27],[21.18,30.64],[38.27,47.82]],
    "Artificial intelligence":[[7.92,13.76],[14.68,23.64],[20.14,30.13],[27.86,39.84],[63.38,79.68]],
    "Computer and network security":[[3.78,7.04],[10.93,17.86],[17.38,25.91],[24.47,35.46],[49.86,89.73]]
  };
  const years=["0–3","4–6","7–10","11–15","15+"];
  const source=(url,name)=>`<div class="ca-source">${link(url,name)}</div>`;
  const bar=(label,value,max,unit="")=>`<div class="ca-bar"><span>${esc(label)}</span><div><i style="width:${100*value/max}%"></i></div><b>${value}${unit}</b></div>`;
  const intro=(name,description,button)=>`<div class="panel-head"><div><p class="eyebrow">Career Atlas</p><h2 class="h2">${name}</h2><p class="lead">${description}</p></div>${button}</div>`;
  const panel=(label,title,body)=>`<section class="ca-box"><small class="ca-tag">${label}</small><h3>${title}</h3>${body}</section>`;
  $("#market").innerHTML=intro("Market insights","Compare pay, hiring outcomes and current openings.",'<button class="btn" data-tab="jobs">Find openings →</button>')+
    '<div class="ca-grid">'+
    panel("India · October 2025","Salary by experience",`
      <select id="marketTrack" aria-label="Salary sector">${Object.keys(pay).map(x=>`<option>${x}</option>`).join("")}</select>
      <p>Years of experience · ₹ lakh per year · 0–90 scale</p><div id="payBands" aria-live="polite"></div>
      <p>Ranges of reported sector averages. Individual offers vary by city, employer and role.</p>
      ${source("https://www.foundit.in/career-advice/wp-content/uploads/2025/11/Salary-Trends-Report.pdf#page=10","foundit · IT & ITeS salary report")}
      <details><summary>Software engineer base pay</summary>
        <p>₹8,95,793 per year across India. Indeed used about 15,600 reported salaries from postings over 36 months. This average covers multiple experience levels and excludes additional compensation.</p>
        ${source("https://in.indeed.com/career/software-engineer/salaries","Indeed India · 14 Dec 2026")}
      </details>`)+
    panel("Ashby customers · Q1 2026","How often candidates advance",`
      <p>These rates describe different stages across Ashby customers. They are not specific to India or a forecast for you.</p>
      <h4>Applications that reached an interview</h4>
      ${bar("Technical",3.6,12,"%")}${bar("Business",4.7,12,"%")}
      <h4>Interviewed candidates who got an offer</h4>
      ${bar("Technical",7.3,12,"%")}${bar("Business",10.4,12,"%")}
      <p>Both charts use a 0–12% scale. The second starts with people already interviewed.</p>
      ${source("https://www.ashbyhq.com/talent-trends-report/reports/2023-recruiter-productivity-trends-report","Ashby · 2026 Talent Trends")}
      <details><summary>Calculate my own rates</summary>
        <p>Use one group of completed applications. Count each application once per stage.</p>
        <div class="ca-inputs">${["Applied","Interviewed","Offers"].map(x=>`<label>${x}<input type="number" min="0" step="1" inputmode="numeric"></label>`).join("")}</div>
        <output id="myRates"></output>
      </details>`)+
    panel("India · Employer job boards","Skills appearing in open jobs",'<div id="demand" role="status">Checking employer boards…</div>')+
    panel("Career advice","Improve your next application",`
      <p><b>Lead with your specialty.</b> Career coach Erin Lewber recommends a focused introduction so hiring managers can decide whether to call.</p>
      ${source("https://www.linkedin.com/news/story/how-to-catch-a-hiring-managers-eye-6810322/","LinkedIn · Erin Lewber")}
      <p><b>Make your profile searchable.</b> Fill in your headline, skills and experience with terms that describe your actual work.</p>
      ${source("https://www.naukri.com/blog/how-naukri-works/amp/","Naukri · How Naukri works")}
      <p><b>Show a measurable result.</b> For a faster API, include the measured response times before and after the change. Use numbers you can explain.</p>
      ${source("https://www.indeed.com/career-advice/resumes-cover-letters/how-to-quantify-resume","Indeed · Quantifying accomplishments")}`)+
    '</div>';
  $("#marketTrack").onchange=()=>{
    const rows=pay[$("#marketTrack").value];
    const max=90;
    $("#payBands").innerHTML=rows.map(([lo,hi],i)=>`<div class="ca-bar"><span>${years[i]}</span>
      <div><i style="margin-left:${100*lo/max}%;width:${100*(hi-lo)/max}%"></i></div><b>${lo.toFixed(2)}–${hi.toFixed(2)}</b></div>`).join("");
  };
  $("#marketTrack").onchange();
  $(".ca-inputs").oninput=()=>{
    const [n,k,o]=[...document.querySelectorAll(".ca-inputs input")].map(el=>el.valueAsNumber);
    const valid=[n,k,o].every(x=>Number.isSafeInteger(x)&&x>=0)&&n>0&&n>=k&&k>=o;
    $("#myRates").textContent=valid?`${(100*k/n).toFixed(1)}% reached interview · ${k?(100*o/k).toFixed(1)+"% of interviews reached offer":"No interviews yet"}`:"Enter all three counts, from most to fewest, with at least one application.";
  };

  const fields={
    "All job titles":/.*/,
    "Software engineering":/software|developer|backend|front.?end|full.?stack|programmer/i,
    "Data and AI":/data|analytics|machine learning|scientist|\b(?:ai|ml)\b/i,
    "Infrastructure":/platform|cloud|infra|devops|reliability|sre/i,
    "Security":/security|identity|threat|cyber/i,
    "QA and testing":/quality|test|sdet|\bqa\b/i,
    "Product and design":/product|design|ux/i,
    "Support":/support|customer success|technical account/i
  };
  $("#jobs").innerHTML=intro("Job search","Open roles in India, ranked by the skills in your résumé.",'<button class="btn-ghost" data-tab="market">Market insights →</button>')+`
    <section class="ca-profile">
      <div><b id="skillSummary">Your skills</b><p id="profileHint">Use saved skills or import a résumé. Matching happens in this browser.</p></div>
      <input id="jobFile" type="file" hidden accept=".pdf,.docx,.txt,.md">
      <button id="importJobs" class="btn">Import résumé</button>
      <details><summary>Review or edit skills</summary>
        <label for="jobSkills">Skills separated by commas</label>
        <input id="jobSkills" placeholder="Java, Spring Boot, SQL">
        <button class="btn-link" id="resetJobSkills">Restore saved skills</button>
      </details>
    </section>
    <div class="ca-search"><input type="search" id="jobQuery" placeholder="Title, employer or technology" aria-label="Search openings">
      <input type="search" id="jobCity" placeholder="City or remote" aria-label="Location">
      <select id="jobRole" aria-label="Job title category">${Object.keys(fields).map(n=>"<option>"+n+"</option>").join("")}</select>
      <label><input type="checkbox" id="jobOnly"> Matched only</label>
    </div>
    <details class="ca-boards"><summary>Search more job sites</summary><p>Use the title and location above. Only those search terms go to the site you choose.</p><div id="boardLinks"></div></details>
    <div id="jobMeta" role="status">Checking employer boards…</div>
    <div id="jobCards"></div><button class="btn-ghost" id="moreJobs" hidden>Show more openings</button>`;
  function boards(){
    const term=$("#jobQuery").value.trim()||($("#jobRole").selectedIndex?$("#jobRole").value:"Software Engineer");
    const city=$("#jobCity").value.trim()||"India";
    const slug=x=>x.toLowerCase().replaceAll("+"," plus ").replaceAll("#"," sharp ").replace(/[^a-z0-9]+/g,"-").split("-").filter(Boolean).join("-");
    const q=encodeURIComponent(term), l=encodeURIComponent(city);
    const where=city.toLowerCase()==="india"?"":"-in-"+slug(city);
    $("#boardLinks").innerHTML=[
      ["LinkedIn","https://www.linkedin.com/jobs/search/?keywords="+q+"&location="+l],
      ["Naukri","https://www.naukri.com/"+slug(term)+"-jobs"+where],
      ["Indeed","https://in.indeed.com/jobs?q="+q+"&l="+l],
      ["foundit","https://www.foundit.in/search/"+slug(term)+"-jobs"+where]
    ].map(([name,url])=>link(url,name)).join("");
  }
  let data,request,expires=0,custom=false,limit=6;
  const skills=()=>new Set($("#jobSkills").value.split(",").map(s=>s.trim().toLowerCase()).filter(Boolean));
  const refreshProfile=()=>{
    const saved=loadJSON("tmh.skills.v1",[]);
    const names=Array.isArray(saved)?saved.filter(s=>typeof s==="string"):[];
    $("#jobSkills").value=(names.length?names:profileSkills()).join(", ");
    $("#profileHint").textContent=names.length?"From your saved Hub skills. Edits here only affect this search.":profileSkills().length?"Using your Atlas profile skills. Edits only affect this search.":"Import a résumé or enter your skills. Matching happens in this browser.";
  };
  function sourceStatus(){
    const available=data.sources.filter(s=>s.time);
    const failed=data.sources.filter(s=>s.failed);
    if(!available.length)return "Employer feeds unavailable. Search the job sites above or try again later.";
    const date=new Date(Math.min(...available.map(s=>s.time))).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});
    return `${available.length} employer boards · Oldest check ${date}. ${failed.length?"Refresh unavailable for "+failed.map(s=>s.company).join(", ")+". Cached listings may appear for up to 24 hours.":""}`;
  }
  function drawJobs(){
    const known=skills();
    $("#skillSummary").textContent=known.size?known.size+" skills in this search":"Add skills to rank openings";
    $("#jobOnly").disabled=!known.size;
    if(!known.size)$("#jobOnly").checked=false;
    boards();
    if(!data)return;
    const matches=new Set(data.vocabulary.filter(words=>words.some(w=>known.has(w.toLowerCase()))).map(words=>words[0]));
    const terms=$("#jobQuery").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const city=$("#jobCity").value.trim().toLowerCase();
    const role=fields[$("#jobRole").value];
    const jobs=data.jobs.filter(j=>role.test(j.title)&&j.location.toLowerCase().includes(city)&&terms.every(t=>
      (t==="java"?/\bjava\b/i.test(j.title):j.title.toLowerCase().includes(t))||j.company.toLowerCase().includes(t)||
      j.tags.some(tag=>t==="java"?tag==="Java":tag.toLowerCase().includes(t))))
      .map(j=>{
        const have=j.tags.filter(x=>matches.has(x));
        const missing=j.tags.filter(x=>!matches.has(x));
        return {...j,have,missing,score:have.length/(j.tags.length||1)};
      }).filter(j=>!$("#jobOnly").checked||j.have.length)
      .sort((a,b)=>b.score-a.score||b.have.length-a.have.length||b.updated.localeCompare(a.updated));
    $("#jobMeta").innerHTML=`<strong>${jobs.length} openings</strong> · ${known.size?"Highest skills coverage first":"Recently updated first"}
      <details><summary>How matches work</summary>We divide matched skills by the skills detected in each listing. A higher number of matches breaks ties. Mentions can be optional. This score excludes seniority and eligibility and cannot predict an offer. ${esc(sourceStatus())}</details>`;
    $("#jobCards").innerHTML=jobs.slice(0,limit).map(j=>`<article class="ca-job">
      <div><small>${esc(j.company)} · ${esc(j.location)}</small>
        <h3>${link(j.url,j.title)}</h3></div>
      ${known.size&&j.tags.length?`<div class="coverage" data-pct="${Math.round(100*j.score)}"><b>${Math.round(100*j.score)}%</b> ${j.have.length}/${j.tags.length} skills</div>`:""}
      <details><summary>${known.size&&j.have.length?"Matched · "+esc(j.have.slice(0,4).join(", ")):"Review listing details"}</summary>
        ${j.have.length?`<p><b>In your profile</b> · ${esc(j.have.join(", "))}</p>`:""}
        <p><b>${known.size?"Other mentions":"Skill mentions"}</b> · ${esc(j.missing.join(", ")||(j.tags.length?"None":"Check the original for requirements"))}</p>
        <p>Employer update · ${esc(new Date(j.updated).toLocaleDateString("en-IN"))}. Check experience and pay on the employer’s site.</p>
      </details></article>`).join("")||`<p class="ca-empty">${data.jobs.length?"No results. Try a shorter title, clear the city or turn off Matched only.":esc(sourceStatus())}</p>`;
    $("#moreJobs").hidden=jobs.length<=limit;
  }
  function drawMarket(){
    const counts=new Map();
    for(const job of data.jobs)for(const tag of job.tags)counts.set(tag,(counts.get(tag)||0)+1);
    const top=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5);
    $("#demand").innerHTML=`<p>${data.jobs.length} India listings. Each posting counts once per skill. This sample does not represent all employers.</p>
      ${top.map(([tag,n])=>bar(tag,n,data.jobs.length)).join("")}
      <p>${esc(sourceStatus())}</p>
      <details><summary>Data sources</summary>${data.sources.map(s=>source("https://boards-api.greenhouse.io/v1/boards/"+s.company.toLowerCase()+"/jobs",s.company+" · "+data.jobs.filter(j=>j.company===s.company).length+" listings")).join("")}</details>
      <button data-tab="jobs" class="btn-link">See the openings →</button>`;
  }
  async function sync(){
    if(request)return request;
    if(Date.now()<expires)return;
    request=fetch("/career-jobs",{signal:AbortSignal.timeout(25000),cache:"no-store"}).then(async res=>{
      if(!res.ok)throw Error();
      data=await res.json();
      expires=Date.now()+(data.sources.some(s=>s.failed)?60000:3600000);
      drawJobs();drawMarket();
    }).catch(()=>{
      expires=Date.now()+60000;
      if(data) {
        const cached=new Set();
        for(const item of data.sources){
          item.failed=true;
          if(item.time&&Date.now()-item.time<=86400000)cached.add(item.company);
          else item.time=null;
        }
        data.jobs=data.jobs.filter(job=>cached.has(job.company));
        if(cached.size){drawMarket();drawJobs();}
        else data=null;
      }
      if(!data){
        $("#jobCards").replaceChildren();$("#moreJobs").hidden=true;
        $("#jobMeta").textContent="Could not load employers. Use Search more job sites. We will retry in a minute.";
        $("#demand").textContent="No live employer data. We will retry in a minute.";
      }
    }).finally(()=>{request=null;});
    return request;
  }
  document.addEventListener("click",event=>{
    const source=event.target.closest("[data-find-jobs]");
    if(!source)return;
    $("#jobQuery").value=source.dataset.findJobs;
    $("#jobRole").selectedIndex=0;
    $("#jobCity").value="";
    $("#jobOnly").checked=false;
    limit=6;
  },true);
  const reset=()=>{limit=6;drawJobs();};
  $("#jobQuery").oninput=reset;
  $("#jobCity").oninput=reset;
  $("#jobOnly").onchange=reset;
  $("#jobRole").onchange=reset;
  $("#jobSkills").oninput=()=>{custom=true;reset();};
  $("#resetJobSkills").onclick=()=>{custom=false;refreshProfile();reset();};
  $("#moreJobs").onclick=()=>{
    const current=limit;
    limit+=6;drawJobs();
    document.querySelectorAll("#jobCards h3 a")[current]?.focus();
  };
  $("#importJobs").onclick=()=>$("#jobFile").click();
  $("#jobFile").onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    e.target.value="";
    $("#importJobs").disabled=true;
    const hint=$("#profileHint");
    hint.textContent="Reading your résumé on this device…";
    try{
      const {readResume,detectSkills}=await import("/app/resume.js");
      const text=await readResume(file);
      await sync();
      const vocabulary=data?.vocabulary??[];
      const catalog=vocabulary.map(([name,...aliases])=>({name,aliases}));
      const names=detectSkills(text,catalog);
      if(!names.length){
        hint.textContent=catalog.length?"No skills recognized. Enter your skills below.":"Employer data unavailable. Enter skills manually.";
        return;
      }
      custom=true;
      $("#jobSkills").value=names.join(", ");
      hint.textContent="Review the detected skills below. Only this search uses the imported skills. The file stays on your device.";
      $("#jobOnly").checked=true;
      reset();
    }catch{hint.textContent="Could not read this document. Try a text PDF, DOCX or enter skills below.";}
    finally{$("#importJobs").disabled=false;}
  };
  onShow.jobs=()=>{if(!custom)refreshProfile();drawJobs();sync();};
  setInterval(()=>{if(!document.hidden&&document.querySelector("#market.active,#jobs.active"))sync();},60000);
  onShow.market=()=>{sync();};
  addEventListener("storage",e=>{if(e.key==="tmh.skills.v1"&&!custom){refreshProfile();reset();}});
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden&&document.querySelector("#market.active,#jobs.active"))sync();
  });
};
