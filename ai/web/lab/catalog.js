import { tools, links, groups } from "../brain-data.js";
import { roleOf } from "../brain-types.js";
import { choices } from "../brain-links.js";
import { forTool } from "../brain-history.js";

const types={
  rest:"Architectural style",mariadb:"Relational SQL DBMS",postgres:"Relational SQL DBMS",json:"Data format",
  hibernate:"ORM framework",jpa:"Persistence API",jdbc:"Connectivity API",boot:"Application framework",
  http:"Application protocol",jwt:"Token format",session:"Server state",java:"Language",kotlin:"Language",
  angular:"UI framework",react:"UI library",springsec:"Security framework",redis:"In-memory store"
};
const additions=[
  ["soap","SOAP","Messaging protocol","Exchange structured XML messages.","Envelope, optional header, body","xml","uses"],
  ["xml","XML","Data format","Represent structured documents as text.","Elements, attributes, namespaces","http","can travel over"],
  ["bff","BFF","Architectural pattern","Aggregate services for one client.","Orchestration, mapping, credentials","rest","can expose"],
  ["bloom","Bloom filter","Probabilistic structure","Avoid reads for definitely absent keys.","Bits, hash positions, membership test","btree","can precede a lookup in"],
  ["balance","Load balancer","Traffic routing","Distribute requests across healthy instances.","Health checks, routing policy","nginx","can be implemented by"],
  ["pool","Connection pool","Resource management","Lend reusable database connections.","Leases, limits, waiting callers","jdbc","can provide connections for"],
  ["local","Local map","Process memory","Keep values inside one service instance.","Keys, values, eviction","jvm","can reside in"],
  ["ledger","Ledger","Business record","Record matching debits and credits.","Journal, entries, operation IDs","tx","can post entries in"],
  ["client","Client","Actor","Start an operation and display its result.","Input, request, result","http","can use"],
  ["worker","Worker","Application process","Handle one unit of work.","Input, processing, acknowledgment","kafka","can consume records from"],
  ["heap","Heap","Memory region","Hold JVM objects shared across calls.","References, objects, free space","jvm","is managed by"]
];

export function buildCatalog(extra=[]) {
  const catalog=new Map();
  for(const t of tools.values()){
    const role=roleOf(t.id);
    catalog.set(t.id,{...t,type:types[t.id]??role?.role,category:groups.get(t.group).name,sources:forTool(t.id),connections:[],review:"Unverified"});
  }
  const edges=[...links];
  for(const [id,name,type,job,inside,to,verb] of [...additions,...extra]){
    if(catalog.has(id)) throw Error("Duplicate "+id);
    catalog.set(id,{id,name,type,job,inside,category:"Simulation",connections:[],aliases:[],sources:[],review:"Unverified"});
    edges.push({from:id,to,verb});
  }
  const seen=new Set();
  for(const e of edges){
    const key=JSON.stringify([e.from,e.to,e.verb]);
    if(!catalog.has(e.from)||!catalog.has(e.to)||!e.verb||seen.has(key)) throw Error("Invalid link "+key);
    seen.add(key);
    catalog.get(e.from).connections.push(e);
    catalog.get(e.to).connections.push(e);
  }
  for(const t of catalog.values()){
    if(!/^[a-z][a-z0-9-]*$/.test(t.id)||!t.name||!t.type||!t.job||!t.inside||!t.connections.length) throw Error("Incomplete "+t.id);
    t.search=[t.name,t.id,t.type,t.category,...t.aliases].join(" ").toLowerCase();
  }
  return catalog;
}
export const catalog=buildCatalog();
export const name=id=>catalog.get(id)?.name??String(id);
export const rules=[
  {ids:["rest","soap"],job:"Order contract",note:"Replace resource paths with an XML envelope, endpoint dispatcher, client binding and contract tests."},
  {ids:["json","xml"],job:"Representation",note:"Change codecs, media types and client parsing on both ends."},
  {ids:["hibernate","jdbc"],job:"Repository access",note:"Switch between ORM and explicit row mapping. Both designs need JDBC and a driver here."},
  ...choices
];
export function assess(s,c,from,to) {
  if(from===to) return {label:"Current",note:"Already selected."};
  if(from==="rest"&&to==="xml") return {label:"Invalid",note:"XML represents data. Keep REST and replace JSON, or choose SOAP with XML.",target:"json"};
  if(!catalog.has(to)) return {label:"Unknown",note:"Unreviewed component."};
  const match=rules.find(r=>r.ids.includes(from)&&r.ids.includes(to));
  const field=Object.keys(s.fields).find(k=>c[k]===from&&s.fields[k][1].includes(to));
  if(field && (match||s.policies?.includes(field))){
    const patch={[field]:to};
    if(to==="soap") patch.format="xml";
    return {patch,label:field==="strategy"?"Configure":"Migration",note:match?.note??s.assumptions};
  }
  if(from==="prom"&&to==="grafana") return {label:"Complement",note:"Keep the metrics collector and add dashboards that query it."};
  return match?{label:"Alternative",note:match.note}:{label:"Unknown",note:"No supported change for this role. Inspect "+name(to)+" in the explorer."};
}
