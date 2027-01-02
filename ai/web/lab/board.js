import { catalog,name } from "./catalog.js";
export const esc=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const print=value=>esc(typeof value==="string"?value:JSON.stringify(value,null,2));
const shapes={
  db:"M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0M3 6v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0",
  client:"M2 4h20v13H2zM2 8h20M12 17v4m-5 0h10",
  security:"M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  code:"m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  network:"M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4m-7 4v-4h14v4",
  server:"M2 3h20v7H2zM2 14h20v7H2zM5 6h4m-4 11h4"
};
function icon(id){
  if(["mariadb","postgres","redis","vector","ledger","heap","btree","bloom"].includes(id))return "db";
  if(["client","angular","react"].includes(id))return "client";
  if(["authn","authz","springsec","jwt","session"].includes(id))return "security";
  if(["http","rest","soap","balance","kafka","bff"].includes(id))return "network";
  if(["boot","worker","pool","jvm"].includes(id))return "server";
  return "code";
}
export function layout(nodes,positions) {
  return Object.fromEntries(nodes.map((id,i)=>{
    const row=Math.floor(i/3);
    return [id,positions[id]??[(row%2?2-i%3:i%3)*226+28,row*135+30]];
  }));
}
export function bounds(points){
  const xs=Object.values(points).map(p=>p[0]),ys=Object.values(points).map(p=>p[1]);
  const x=Math.min(...xs)-26,y=Math.min(...ys)-30;
  return [x,y,Math.max(...xs)+202-x,Math.max(...ys)+114-y];
}
export function circuit(run,index,selected,positions,detail){
  const points=layout(run.nodes,positions);
  const active=run.events[index], parent=run.events[active.parent-1];
  const done=run.events.slice(0,index+1);
  const edges=new Map();
  for(const e of run.events) {
    const from=run.events[e.parent-1]?.component;
    const key=[from,e.component].sort().join("/");
    if(from && from!==e.component&&!edges.has(key))edges.set(key,[from,e.component]);
  }
  let wires="",chips="";
  for(let [from,to] of edges.values()){
    const live=parent && [from,to].includes(active.component) && [from,to].includes(parent.component) && parent.component!==active.component;
    if(live){from=parent.component;to=active.component;}
    let [x,y]=points[from], [u,v]=points[to];
    const vertical=Math.abs(x-u)<100;
    const far=Math.abs(x-u)>290 || Math.abs(y-v)>180;
    let d;
    if(far) {
      const lane=Math.max(...Object.values(points).map(([a])=>a))+201;
      d='M'+(x+88)+' '+(y+84)+'v19H'+lane+'V'+(v-17)+'H'+(u+88)+'V'+v;
    } else if(vertical) {
      const dir=Math.sign(v-y);
      d='M'+(x+88)+' '+(y+42+dir*42)+'V'+((y+v)/2+42)+'H'+(u+88)+'V'+(v+42-dir*42);
    } else {
      const dir=Math.sign(u-x);
      d='M'+(x+88+dir*88)+' '+(y+42)+'H'+((x+u)/2+88)+'V'+(v+42)+'H'+(u+88-dir*88);
    }
    const step=run.events.find(e=>e.component===to&&run.events[e.parent-1]?.component===from);
    wires+='<g class="wire '+(live?"live "+active.kind:"")+'" data-edge="'+(step?.id??1)+'"><title>'+esc(name(from)+" → "+name(to))+'</title><path d="'+d+'" marker-end="url(#arrow)"/><path class="hit" d="'+d+'"/>'+
      (live?'<circle r="5"><animateMotion dur=".48s" fill="freeze" path="'+d+'"/></circle>':"")+'</g>';
  }
  for(const id of run.nodes){
    const [x,y]=points[id], t=catalog.get(id), kind=icon(id);
    const last=done.findLast(e=>e.component===id);
    const health=last?.kind==="error"?"Error":last===active?"Active":last?"Visited":"Idle";
    chips+=`<g class="chip ${health} ${selected===id?"selected":""}" role="button" aria-label="${esc(t.name+" · "+health)}" tabindex="0" data-node="${id}" transform="translate(${x} ${y})">
      <title>${esc(t.job)}</title><rect width="176" height="84" rx="11"/>
      <path class="symbol ${kind}" transform="translate(13 13)" d="${shapes[kind]}"/>
      <text x="46" y="30" class="name">${esc(t.name)}</text>
      <text x="14" y="54">${esc(detail==="Beginner"?kind:t.type)}</text>
      <circle cx="18" cy="70" r="3.5"/><text x="28" y="74" class="health">${health}</text>
      <circle class="pin" cx="0" cy="42" r="3"/><circle class="pin" cx="176" cy="42" r="3"/>
    </g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" class="board" viewBox="${bounds(points).join(" ")}">
    <defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="8" refY="3" orient="auto"><path fill="#7589a3" d="M0 0L6 3 0 6Z"/></marker></defs>
    ${wires}${chips}</svg>`;
}
export function sequence(run,index,view){
  return run.events.map((e,i)=>`<button data-step="${i}" aria-current="${index===i?"step":"false"}">
    <small>${e.id} · ${esc(name(e.component))} · ${esc(e.tx)}</small>
    ${esc(e.operation)}${view==="Timeline"?'<i style="margin-left:'+e.start/run.events.at(-1).time*88+'%;width:'+Math.max(1,(e.time-e.start)/run.events.at(-1).time*88)+'%"></i>':""}
    ${view==="Data"?'<pre>'+print(e.output)+'</pre>':""}</button>`).join("");
}
