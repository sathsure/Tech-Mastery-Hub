import {groups} from '../brain-data.js';
import {changes,distinctions} from '../brain-links.js';
import {providers,services} from '../cloud-catalog.js';
import {signalDetails} from "./signals.js";
import {mountShell,byId} from './shell.js';
import './choice.js';
import {records} from './graph.js';
import {inside} from '../lab/inspector.js';
import {esc} from '../lab/board.js';
import {scenarios} from '../lab/scenarios.js';
import {categories,savedNames,skillStatus} from '../skill-profile.js';

const guideByTool = {js:"javascript",ts:"typescript",node:"nodejs",springsec:"spring-security",
  redis:"caching",terraform:"terraform",git:"git",jira:"agile",react:"react",css:"css",html:"html",
  python:"python",rxjs:"rxjs",java:"java",snowflake:"data-engineering",angular:"angular"};
const internals = {
  httpd:"servers", tomcat:"servers", jetty:"servers", localhost:"localhost", mvc:"mvc", boot:"boot-start",
  jdk:"jvm", jre:"jvm", jvm:"jvm", jfr:"tuning", tuning:"tuning", concurrency:"concurrency", threads:"thread",
  virtualthreads:"virtual", collections:"collections", streams:"streams", btree:"btree", sql:"sql-order",
  docker:"docker", git:"git", angular:"angular-click", webflux:"event-loop", jdbc:"pool"
};
const query=new URLSearchParams(location.search);
const all=[...records.values()];
const requestedGroup=query.get('group')||query.get('filter');
const group=groups.has(requestedGroup)?requestedGroup:null;
let current=records.get(query.get('tool'))||all.find(t=>group&&t.group===group)||records.get('boot');
let persona='developer',map=true;
const parent=byId('expMapWrap').parentNode;
parent.insertAdjacentHTML('beforeend','<article id="info" class="surface-card rounded-2xl p-5"></article>');
byId('expSearch').insertAdjacentHTML('beforebegin','<hub-choice id="skills" aria-label="Skill relationship" hidden></hub-choice>');
byId('expMapWrap').insertAdjacentHTML('beforebegin','<div id="results" hidden></div>');
const skills=byId('skills'), search=byId('expSearch'), results=byId('results');
if(savedNames().length){
  skills.hidden=false;
  skills.innerHTML='<option value="">All skills</option>'+Object.entries(categories).map(([key,[title]])=>'<option value="'+key+'">'+esc(title)+'</option>').join('');
  skills.value=query.get('level')||'';
}
function filter(){
  const text=search.value.trim().toLowerCase();
  results.hidden=!(text||skills.value||group);
  const matches=all.filter(t=>t.search.includes(text)&&(!skills.value||skillStatus(t.id)?.key===skills.value)&&(!group||text||t.group===group));
  results.innerHTML=matches.map(t=>'<button data-pick="'+t.id+'">'+esc(t.name)+'</button>').join('')||'No matches';
}
function graph(){
  const t=current;
  const ids=[...new Set(t.connections.map(e=>e.from===t.id?e.to:e.from))].slice(0,6);
  const layout=ids.map((id,i)=>{
    const angle=2*Math.PI*i/ids.length;
    return {id,x:50+35*Math.cos(angle),y:50+40*Math.sin(angle)};
  });
  const svg=byId('expSvg');
  svg.innerHTML=layout.map(({x,y})=>`<line x1="50%" y1="50%" x2="${x}%" y2="${y}%" stroke="var(--accent-text)" stroke-opacity=".55" stroke-dasharray="5 4"/>`).join('');
  byId('expNodes').innerHTML=[...layout,{id:t.id,x:50,y:50}].map(({id,x,y})=>
    `<button data-pick="${id}" style="left:${x}%;top:${y}%" aria-pressed="${id===t.id}">${esc(records.get(id).name)}</button>`).join('');
  byId('expCardsWrap').innerHTML=t.connections.map(({from,to,verb})=>
    `<button class="surface-card rounded-xl p-3" data-pick="${from===t.id?to:from}">${esc(records.get(from).name)}
    <small>${esc(verb)} →</small>${esc(records.get(to).name)}</button>`).join('')||'No mapped relationships yet.';
}
function render(){
  const t=current,m=t.meta,skill=skillStatus(t.id);
  byId('expTitle').textContent=t.name;
  byId('expMapWrap').classList.toggle('hidden',!map);
  byId('expCardsWrap').classList.toggle('hidden',map);
  byId('expBtnMap').setAttribute('aria-pressed',String(map));
  byId('expBtnCards').setAttribute('aria-pressed',String(!map));
  graph();
  const guide=guideByTool[t.id]||groups.get(t.group)?.guide;
  const provider=services.get(t.id)?.provider;
  const examples=scenarios.filter(s=>s.nodes(Object.fromEntries(Object.entries(s.fields).map(([k,[,choices]])=>[k,choices[0]]))).includes(t.id));
  const lens={beginner:t.job,developer:t.inside,techlead:t.connections.length+' mapped relationships. Check dependency direction before choosing a substitute.',manager:m?.mon||t.job};
  byId('info').innerHTML=`<div class="kicker">${esc(m?.kind||t.type)}</div>
    <p>${esc(lens[persona])}</p>${skill?'<p>'+esc(skill.hint)+'</p>':''}
    ${distinctions[t.id]?'<p>'+esc(distinctions[t.id])+'</p>':''}
    ${internals[t.id]?'<a href="/?view=library&note='+internals[t.id]+'">Inside this concept</a>':''}
    ${guide?'<a href="/?view=library&book='+guide+'">Interview Notes</a>':''}
    ${provider?'<a rel="noreferrer" href="'+esc(providers.get(provider)[2])+'">Provider catalog</a>':''}
    ${changes.filter(([a,b])=>a===t.id||b===t.id).map(([, ,label,url])=>'<p><a target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(label)+'</a></p>').join('')}
    ${m?.obs?signalDetails(t.id):""}
    <details><summary>X-Ray · inside and dependencies</summary><p>${esc(inside[t.id]||t.inside)}</p>
    ${m?['writtenIn','underHood','ds','mon','xray','faultHttp'].map((k,i)=>'<p><b>'+['Written in','Under the hood','Data structure','Monitored by','Pipeline','Simulated failure'][i]+'</b> · '+esc(m[k]||'No fault mapping')+'</p>').join(''):''}</details>
    ${m?.obs?'<a href="/?signals='+t.id+'">Swap in Architecture Playground</a>':""}
    ${examples.map(s=>'<a href="/?view=concepts&scenario='+s.id+'">'+esc(s.title)+' →</a>').join(' ')}
    ${[...t.stages].map(stage=>'<a href="/?stage='+stage+'">Stage '+stage+' →</a>').join(' ')}
    ${t.sources.map(item=>'<p><a rel="noreferrer" target="_blank" href="'+esc(item.source)+'">'+esc(item.label)+'</a> · '+item.year+'</p>').join('')}`;
}
mountShell('explorer',{onPersona:id=>{persona=id;render();}});
parent.onclick=e=>{
  const pick=e.target.closest('[data-pick]');
  if(!pick)return;
  current=records.get(pick.dataset.pick);
  search.value='';filter();render();
  const url=new URL(location.href);url.searchParams.set('tool',current.id);
  history.replaceState(null,'',url);
};
search.oninput=skills.onchange=filter;
search.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click();};
byId('expBtnMap').onclick=()=>{map=true;render();};
byId('expBtnCards').onclick=()=>{map=false;render();};
filter();render();
