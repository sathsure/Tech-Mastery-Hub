import {catalog, name, assess, rules} from "./catalog.js";
import {esc,print} from "./board.js";
import {fixture} from "./orders.js";
import {distinctions} from "../brain-links.js";
import {scenarios} from "./scenarios.js";
import {skillStatus} from "../skill-profile.js";
import {providers} from "./platform.js";
const link=id=>'<button data-pick="'+id+'">'+esc(name(id))+'</button>';
const block=(title,value)=>'<small>'+title+'</small><pre>'+print(value)+'</pre>';
export const inside={
  hibernate:"JPA defines the API → Hibernate implements it → JDBC → database driver → database connection. The database runs separately.",
  boot:"Embedded servlet container → security filters → dispatcher → controller → service proxy → transaction → repository.",
  mariadb:"SQL parser → planner → storage engine → index and data pages.",
  angular:"Event binding → component → service → HTTP interceptor → browser. State changes trigger rendering.",
  kafka:"Topic → partition log → record offset. Each consumer group tracks its own committed position."
};
export function inspect(s,run,id,detail){
  const t=catalog.get(id);
  const options=Object.keys(s.fields).flatMap(k=>s.fields[k][1]).filter(to=>assess(s,run.input,id,to).patch);
  const related=rules.filter(r=>r.ids.includes(id));
  const others=[...new Set(related.flatMap(r=>r.ids))].filter(x=>x!==id&&!options.includes(x));
  const links=t.connections.map(({from,to,verb})=>'<div>'+link(from)+" "+esc(verb)+" "+link(to)+'</div>').join("");
  const sources=t.sources.map(item=>'<p><a target="_blank" rel="noreferrer" href="'+esc(item.source)+'">'+esc(item.label)+'</a> · '+item.year+'</p>').join("");
  const fixtureView=s.id==="orders"?fixture(run.input):null;
  const examples=scenarios.filter(item=>item.nodes(Object.fromEntries(Object.entries(item.fields).map(([k,[,choices]])=>[k,choices[0]]))).includes(id)||Object.values(item.fields).some(([,values])=>values.includes(id)));
  const skill=skillStatus(id);
  const evidence=providers[run.input.broker]?.[1]??s.evidence;
  return `<small>${esc(t.type)}</small><h3>${esc(t.name)}</h3><p>${esc(t.job)}</p>
    ${skill?'<p>'+esc(skill.hint)+'</p>':""}
    ${distinctions[id]?'<p>'+esc(distinctions[id])+'</p>':""}
    ${options.length?'<small>Compare & replace</small>'+options.map(to=>'<button draggable="true" data-replace="'+to+'">↔ '+esc(name(to))+'</button>').join(""):""}
    ${examples.length?'<details><summary>Where is this used?</summary>'+examples.map(item=>'<button data-example="'+item.id+'">'+esc(item.title)+'</button>').join("")+'</details>':""}
    ${id==="rest"?'<p>Representations '+link("json")+link("xml")+'</p><button data-replace="xml">Why can’t XML replace REST?</button>':""}
    ${id==="mariadb"||id==="postgres"?'<button data-experiment="orders" data-option="plan">Explore indexing</button>':""}
    ${id==="hibernate"?link("jpa")+link("dbdriver"):""}
    <details ${detail==="Advanced"?"open":""}><summary>X-Ray · inside and dependencies</summary>
    <p>${esc(inside[id]??t.inside)}</p>${links}</details>
    ${others.length?'<details><summary>Related alternatives</summary>'+others.map(link).join("")+related.map(r=>'<p>'+esc(r.note)+'</p>').join("")+'</details>':""}
    ${fixtureView?'<details '+(detail==="Architect"?"open":"")+'><summary>Code, build and test · illustrative</summary>'+block("Contract",fixtureView.contract)+block("Endpoint",fixtureView.handler)+block("Build dependencies",fixtureView.build)+block("Test case",fixtureView.test)+'</details>':""}
    <details><summary>Evidence · ${t.review}</summary><p>Catalog claims await review. Historical sources apply to the named milestone.</p>${sources}
    ${evidence?'<a target="_blank" rel="noreferrer" href="'+esc(evidence)+'">Scenario source</a>':""}</details>`;
}
export function eventDetails(s,{event:e,next},detail) {
  return `<small>${esc(e.tx)} · tick ${e.time} · ${esc(e.kind)}</small>
    <h3>${esc(e.operation)}</h3><p>${esc(e.reason)}</p>
    ${e.source?block("Illustrative source · v1 / "+e.id,e.source):""}
    ${block("Output",e.output)}
    <details ${detail==="Advanced"?"open":""}><summary>Input and state changes</summary>${block("Input",e.input)+block("Change",e.delta)+block("State",e.state)}</details>
    ${block("Simulated totals",e.metrics)}
    <p>Next · ${esc(next?.operation??"Finished")}</p><small>Assumptions</small><p>${esc(s.assumptions)}</p>`;
}
export function compare(a,b){
  return '<div class="pair">'+[a,b].map((run,i)=>{
    const last=run.events.at(-1);
    const f=run.scenario==="orders"?fixture(run.input):null;
    return '<section><small>'+(i?"After":"Before")+'</small><p>'+run.nodes.map(id=>esc(name(id))).join(" → ")+'</p>'+
      block("Settings",run.input)+block("Outcome",last.output)+block("Simulated totals",{ticks:last.time,...last.metrics})+
      (f?block("Contract",f.wire)+block("Handler",f.handler)+block("Build",f.build)+block("Test",f.test):"")+"</section>";
  }).join("")+'</div>';
}
