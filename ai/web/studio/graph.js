import {catalog} from '../lab/catalog.js';
import {CATALOG,SWAP_FAMILIES} from './technologies.js';
import {stageConfig} from './stages.js';

const records=new Map([...catalog].map(([id,t])=>[id,{...t,connections:[...t.connections],stages:new Set()}]));
const aliases={spring:'boot',rabbitmq:'rabbit',cdn:'cloudfront'};
const canonical=id=>aliases[id]||id;
for(const [key,meta] of Object.entries(CATALOG)){
  const id=canonical(key);
  if(!records.has(id))records.set(id,{id,name:meta.name,type:meta.kind,job:meta.underHood,inside:meta.xray,
    connections:[],sources:[],stages:new Set(),search:[key,meta.name,meta.kind].join(' ').toLowerCase()});
  const record=records.get(id);
  record.meta=meta;
  if(meta.obs)Object.assign(record,{name:meta.name,type:meta.kind,job:meta.underHood,inside:meta.xray,search:record.search+' '+meta.name.toLowerCase()+' '+meta.kind.toLowerCase()});
}
for(const [id,m] of Object.entries(CATALOG)){
  for(const peer of m.links||[]){
    if(records.get(id).connections.some(e=>e.from===peer||e.to===peer))continue;
    const relation={from:id,to:peer,verb:'can integrate with'};
    for(const key of [id,peer])records.get(key).connections.push(relation);
  }
}
for(let stage=1;stage<=12;stage++)for(const path of ['happy','alternate']){
  const cfg=stageConfig(stage,path);
  for(const n of [...cfg.nodes,...cfg.obsNodes])records.get(canonical(n.id)).stages.add(stage);
  for(const e of [...cfg.edges,...(cfg.dormantEdges||[]),...['jaeger','prom','splunk'].map(to=>({from:'otel',to,proto:'telemetry'}))]){
    const from=canonical(e.from),to=canonical(e.to);
    if(e.mode==='res'||records.get(from).connections.some(link=>link.from===from&&link.to===to))continue;
    const edge={from,to,verb:'Stage '+stage+' · '+e.proto};
    records.get(from).connections.push(edge);
    records.get(to).connections.push(edge);
  }
}

// Link alternative implementations to a role, without implying API compatibility.
function relate(from,to,verb){
  const edge={from:canonical(from),to:canonical(to),verb};
  for(const id of [edge.from,edge.to])records.get(id).connections.push(edge);
}
for(const [role,[first,...others]] of Object.entries(SWAP_FAMILIES)){
  for(const candidate of others)relate(candidate,first,'alternative '+role+' implementation to');
}
for(const ui of ['react','vue'])relate(ui,'fetch','can call');
export {records};
