import test from "node:test";
import assert from "node:assert/strict";
import { simulate, frame, validateScenario } from "../ai/web/lab/engine.js";
import { orders, fixture } from "../ai/web/lab/orders.js";
import { catalog, buildCatalog, assess } from "../ai/web/lab/catalog.js";
import { scenarios } from "../ai/web/lab/scenarios.js";

const last=(id,values={})=>simulate(scenarios.find(s=>s.id===id),values).events.at(-1);
test("Broker client follows provider, paused queue drains after recovery",()=>{
  const s=scenarios.find(t=>t.id==="messaging");
  assert.ok(simulate(s,{broker:"rabbit"}).nodes.includes("rabbitclient"));
  assert.equal(last("messaging",{consumer:"paused"}).state.queue.length,3);
  assert.equal(last("messaging",{consumer:"resume"}).state.queue.length,0);
});
test("Deployment gates and preloaded nodes",()=>{
  assert.equal(last("deploy",{tests:"fail"}).component,"junit");
  assert.equal(last("deploy",{method:"preload",node:"B"}).kind,"error");
  assert.equal(last("deploy",{method:"preload",node:"B",loaded:"both"}).output,"Running");
});
test("Scenario schema, deterministic traces, extension and causal order",()=>{
  const extra={...orders,id:"variant",title:"Variant",nodes:()=>["client"],execute:(c,emit)=>emit("client","Test",c.id,"Synthetic")};
  for(const s of [...scenarios,extra]){
    validateScenario(s,catalog);
    const run=simulate(s,{});
    assert.deepEqual(run,simulate(s,{}));
    for(const e of run.events) if(e.parent)assert.ok(run.events[e.parent-1].time<=e.start);
  }
});
test("Session logout, copied JWT, expiration and authorization",()=>{
  assert.match(last("identity").output,/401/);
  assert.equal(last("identity",{credential:"jwt"}).operation,"Dashboard");
  assert.match(last("identity",{credential:"jwt",action:"expire"}).output,/401/);
  assert.match(last("identity",{action:"dashboard",access:"denied"}).output,/403/);
});
test("Aggregation shifts the boundary and introduces a failure point",()=>{
  assert.equal(last("composition").metrics.browserCalls,2);
  assert.equal(last("composition",{path:"bff"}).metrics.browserCalls,1);
  assert.equal(last("composition",{path:"bff",fault:"bff"}).kind,"error");
});
test("Redis saves reads, invalidates on write and adds overhead for unique inputs",()=>{
  const redis=last("cache",{cache:"redis"}).metrics;
  assert.ok(redis.reads<last("cache").metrics.reads);
  assert.equal(redis.invalidations,2);
  assert.equal(redis.violations,0);
  assert.equal(last("cache",{cache:"local"}).metrics.violations,2);
  assert.equal(last("cache",{cache:"redis",repeat:8}).metrics.fills,6);
});
test("Bloom filter verifies collisions",()=>{
  assert.equal(last("bloom").metrics.avoided,1);
  assert.equal(last("bloom",{sample:"collision"}).output,"False positive");
  assert.equal(last("bloom",{sample:"present"}).output,"Found");
  assert.equal(last("bloom",{mode:"disabled"}).metrics.reads,1);
});
test("Routing policies and health",()=>{
  assert.notDeepEqual(last("balance").output.counts,last("balance",{strategy:"least busy"}).output.counts);
  assert.deepEqual(last("balance",{health:"offline"}).output.counts,[6,0]);
  assert.ok(last("balance",{health:"recover"}).output.counts[1]>0);
});
test("Redelivery and committed offsets",()=>{
  assert.equal(last("delivery").metrics.effects,1);
  assert.equal(last("delivery").state.nextOffset,1);
  assert.equal(last("delivery",{dedupe:"repeat"}).metrics.effects,2);
});
test("Replay preserves balanced entries and exactly one posting with the original ID",()=>{
  assert.equal(last("transfer").metrics.postings,1);
  assert.deepEqual(last("transfer").output.lines,[-25,25]);
  assert.equal(last("transfer",{key:"new"}).metrics.postings,2);
  assert.equal(last("transfer",{key:"new"}).output.total,100);
});
test("Reachability, exhaustion, recovery and insufficient evidence",()=>{
  assert.equal(last("memory").output.eligible,0);
  assert.equal(last("memory",{retention:"none"}).output.eligible,3);
  assert.equal(last("incident").metrics.errors,4);
  assert.equal(last("incident",{duration:1}).metrics.served,6);
  assert.match(last("rag").output,/R2/);
  assert.equal(last("rag",{library:"shipping only"}).output,"Insufficient evidence");
});

const trace=(config={})=>simulate(orders,config).events;
test("Orders reaches the UI, and scrubbing is side effect free",()=>{
  validateScenario(orders,catalog);
  const run=simulate(orders,{});
  const index=run.events.findIndex(e=>e.operation==="Bind parameter");
  const {event,next}=frame(run,index);
  assert.equal(event.component,"jdbc");
  assert.match(event.source,/setLong/);
  assert.deepEqual(event.output.params,[123]);
  assert.equal(event.metrics.queries,1);
  assert.equal(next.component,"mariadb");
  assert.equal(run.events.at(-1).output,"Order 123 · Ready");
  assert.deepEqual(trace(),run.events);
  assert.equal(frame(run,0).event.metrics.queries,undefined);
});
test("Deny before SQL, handle missing rows and recover",()=>{
  const denied=trace({access:"denied"});
  assert.ok(!denied.some(e=>["jdbc","mariadb","hibernate"].includes(e.component)));
  assert.equal(denied.at(-1).state.status,403);
  assert.equal(trace({fault:"offline"}).at(-1).state.status,503);
  assert.equal(trace({id:999}).at(-1).state.status,404);
  assert.equal(trace().at(-1).state.status,200);
});
test("B+ lookup trades an extra root for fewer comparisons except early matches",()=>{
  const scan=trace().at(-1), tree=trace({plan:"btree"}).at(-1);
  assert.equal(scan.output,tree.output);
  assert.equal(scan.metrics.rows,23);
  assert.equal(tree.metrics.rows,3);
  assert.equal(tree.metrics.pages,2);
  assert.equal(trace({id:101}).at(-1).metrics.pages,1);
});
test("Migration changes contract or implementation, invalid format drop preserves graph",()=>{
  const c=simulate(orders,{}).input;
  const replace=(a,b)=>assess(orders,c,a,b);
  const k=fixture({...c,...replace("java","kotlin").patch});
  assert.deepEqual(k.wire,fixture(c).wire);
  assert.notDeepEqual(k.build,fixture(c).build);
  assert.match(k.handler,/fun get/);
  assert.match(fixture({...c,...replace("rest","soap").patch}).wire.body,/Envelope/);
  assert.equal(replace("rest","xml").label,"Invalid");
  assert.equal(replace("rest","hibernate").patch,undefined);
  assert.equal(c.api,"rest");
  assert.equal(trace({store:"jdbc"}).some(e=>e.component==="hibernate"),false);
});
test("Extend catalog without special UI",()=>{
  const sample=["demo","Demo","Adapter","Convert records","Reader, mapper","json","reads"];
  assert.match(buildCatalog([sample]).get("demo").search,/adapter/);
  assert.throws(()=>buildCatalog([sample,sample]),/Duplicate/);
  assert.throws(()=>buildCatalog([[...sample.slice(0,5),"absent","reads"]]),/Invalid/);
});
