import test from 'node:test';
import assert from 'node:assert/strict';
import {stageConfig,STAGE_GROUPS,STAGE_SUMMARIES} from '../ai/web/studio/stages.js';
import {alternatives,resolveExecution,effectiveId} from '../ai/web/studio/flow.js';
import {CATALOG} from '../ai/web/studio/technologies.js';
import {fit} from '../ai/web/studio/fit.js';
import {telemetry,signalSlots} from '../ai/web/studio/telemetry.js';
import {records} from '../ai/web/studio/graph.js';

test('explorer has no disconnected records or duplicate directed relationships',()=>{
  const unique=new Set();
  for(const t of records.values()){
    assert.ok(t.connections.length,t.id);
    for(const e of t.connections){
      assert.ok(records.has(e.from)&&records.has(e.to)&&e.from!==e.to);
      if(t.id!==e.from)continue;
      const key=JSON.stringify([e.from,e.to,e.verb]);
      assert.ok(!unique.has(key),key);
      unique.add(key);
    }
  }
  console.log(records.size,'explorable records and',unique.size,'relationships');
});

test('signal roles reference known components and keep complementary roles separate',()=>{
  assert.equal(Object.keys(telemetry).length,18);
  for(const m of Object.values(telemetry)){
    assert.ok(m.fit && m.ds && m.source.startsWith('https://'));
    assert.ok(m.links.length && m.links.every(id=>telemetry[id]));
  }
  assert.ok(signalSlots.jaeger.includes('tempo'));
  assert.ok(!signalSlots.prom.includes('grafana'));
});
test('React rewires the dependent HTTP library and NestJS cannot use a local JVM tier',()=>{
  const state={stage:1,path:'happy',swappedNodes:{'1_happy_angular':'react'},faultedNodes:new Set()};
  assert.equal(effectiveId(state,'httpclient'),'fetch');
  assert.match(resolveExecution(stageConfig(1),state).activeEdges[0].proto,/Promise/);
  assert.ok(fit(state,stageConfig(1),'spring','nestjs').blocked);
  assert.ok(!fit(state,stageConfig(1),'spring','quarkus').blocked);
  delete state.swappedNodes['1_happy_angular'];
  assert.equal(effectiveId(state,'httpclient'),'httpclient');
});
test('a change activates the dormant indexing path after commit',()=>{
  const cfg=stageConfig(11,'happy','hit',true);
  const state={stage:11,path:'happy',change:true,swappedNodes:{},faultedNodes:new Set()};
  const r=resolveExecution(cfg,state);
  assert.equal(r.unreachedNodes.size,0);
  assert.deepEqual(r.activeEdges.slice(-3).map(e=>e.mode),['res','publish','pull']);
  state.faultedNodes.add('kafka');
  assert.match(resolveExecution(cfg,state).faultSummary,/After ACK/);
  assert.ok(!resolveExecution(stageConfig(11),state).faultSummary);
});

const cases=[[28,64],[24,46],[19,34],[22,68],[4,32],[18,145],[26,84],[22,142],[14,38],[6,195],[16,290],[140,480]];
const execute=(stage,path='happy',faults=[],swappedNodes={},mode='hit')=>resolveExecution(stageConfig(stage,path,mode),{stage,path,swappedNodes,faultedNodes:new Set(faults)});
test('stage groups partition the 12 scenarios and every record carries a role',()=>{
  assert.deepEqual(STAGE_GROUPS.flatMap(g=>g.stages).sort((a,b)=>a-b),cases.map((_,i)=>i+1));
  for(const [id,meta] of Object.entries(CATALOG)){
    for(const field of ['name','kind','writtenIn','underHood','ds','mon','xray'])assert.ok(meta[field],id+' '+field);
    if(!meta.obs&&meta.fam!=='frontend')assert.ok(meta.faultHttp,id);
    for(const to of alternatives(id,1)||[])assert.equal(CATALOG[to].fam,meta.fam);
  }
});
cases.forEach(([happy,alternate],i)=>test('stage '+(i+1)+' latency, reachability and every single-tier fault',()=>{
  const stage=i+1;
  assert.ok(happy<alternate);
  assert.deepEqual([STAGE_SUMMARIES[stage].happyMs,STAGE_SUMMARIES[stage].altMs],[happy,alternate]);
  for(const path of ['happy','alternate']){
    const cfg=stageConfig(stage,path), clean=execute(stage,path);
    assert.equal(cfg.ms,path==='happy'?happy:alternate);
    assert.equal(clean.activeEdges.length,cfg.edges.length);
    const ids=new Set(cfg.nodes.map(n=>n.id));
    for(const e of [...clean.activeEdges,...clean.dormantEdges]){
      assert.ok(ids.has(e.from)&&ids.has(e.to)&&e.proto&&e.pay);
    }
    for(const n of cfg.nodes){
      assert.equal(clean.unreachedNodes.has(n.id),!!n.bypassed,n.id);
      if(n.id==='angular')continue;
      const r=execute(stage,path,[n.id]);
      assert.ok(!r.activeEdges.some(e=>e.from===n.id||e.to===n.id));
      if(n.bypassed||cfg.lbFailover?.pods.includes(n.id)){assert.equal(r.faultSummary,null);continue;}
      const limit=clean.activeEdges.findIndex(e=>e.to===n.id);
      assert.deepEqual(r.activeEdges,clean.activeEdges.slice(0,limit));
      assert.equal(r.errorEdges[0].from,clean.activeEdges[limit].from);
      assert.equal(r.errorEdges[0].to,'angular');
      assert.match(r.faultSummary,/HTTP [45]/);
    }
  }
}));
test('health checks never mask an unrelated downstream failure',()=>{
  assert.match(execute(2,'happy',['podA']).failoverNote,/200 OK/);
  assert.equal(execute(2,'happy',['podA','podB']).faultSummary,'HTTP 503 No Healthy Upstream Pods');
  assert.match(execute(2,'happy',['podB','replica']).faultSummary,/SQLSTATE/);
});
test('cache read through miss populates before returning',()=>{
  const miss=execute(5,'happy',[],{},'miss');
  assert.equal(stageConfig(5,'happy','miss').ms,28);
  assert.ok(miss.activeEdges.some(e=>e.to==='mariadb'));
  assert.match(miss.activeEdges.at(-2).proto,/SETEX/);
  assert.ok(!execute(5,'happy',['mariadb']).faultSummary);
  assert.match(execute(5,'happy',['mariadb'],{},'miss').faultSummary,/500/);
});
test('broker retyping covers all broker stages and both directions',()=>{
  for(const [stage,path,slot] of [[3,'happy','kafka'],[3,'alternate','rabbitmq'],[4,'happy','kafka'],[7,'happy','kafka']]){
    for(const dest of alternatives(slot,stage)){
      const r=execute(stage,path,[],{[stage+'_'+path+'_'+slot]:dest});
      const consumer=r.activeEdges.filter(e=>e.brokerId);
      assert.equal(consumer.length,stage===4?2:1);
      for(const e of consumer)assert.equal(e.mode,dest==='rabbitmq'?'push':'pull');
      assert.equal(r.activeEdges.filter(e=>e.mode==='publish').length,1);
    }
  }
});
