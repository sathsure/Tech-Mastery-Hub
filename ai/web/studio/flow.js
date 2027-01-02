import {CATALOG,SWAP_FAMILIES} from './technologies.js';

import {signalSlots} from "./telemetry.js";

const selected = (state,id) => state.swappedNodes[`${state.stage}_${state.path}_${id}`] || id;

export function effectiveId(state,id){
  if(id==='httpclient' && selected(state,'angular')!=='angular')return 'fetch';
  return selected(state,id);
}

export function alternatives(id, stage) {
  if(signalSlots[id])return signalSlots[id];
  const family = SWAP_FAMILIES[CATALOG[id].fam];
  if (!family) return null;
  return [...new Set([id,...family])].filter(candidate =>
    !(candidate==='memcached' && [10,12].includes(stage)));
}

const delivery = {
  kafka: ['Produce', 'poll offset', 'Consumer polls its subscribed partition from its current position. Commit offsets after handling the batch.'],
  rabbitmq: ['basic.publish', 'basic.deliver', 'Broker pushes AMQP basic.deliver frames to a subscribed consumer up to its prefetch limit. Acknowledge after processing.'],
  sqs: ['SendMessage', 'ReceiveMessage', 'Worker calls ReceiveMessage with WaitTimeSeconds=20. Delete the message after handling it within its visibility timeout.'],
  pulsar: ['send', 'receive', 'Application calls receive() on the consumer. This models application demand. Pulsar can prefetch messages using flow permits.']
};

function resolveEdge(e,state) {
  const id=slot=>effectiveId(state,slot);
  if(e.to==='httpclient' && id('httpclient')==='fetch'){
    const method=e.proto.match(/^(POST|PATCH|PUT|DELETE)/)?.[0]||'GET';
    return {...e,proto:'Fetch API / Promise',pay:CATALOG[id('angular')].name+' handler calls fetch(url, {method: "'+method+'"}). Check response.ok before parsing.\n'+e.pay.replace(/orderService[.].*/, 'Load order 123')};
  }
  if(e.to==='hibernate' && id('hibernate')!=='hibernate'){
    return {...e,proto:id('hibernate')==='jooq'?'jOOQ DSL':'JdbcTemplate',pay:'Bind order ID 123 and map the result row explicitly.'};
  }
  if(e.to==='redis' && id('redis')==='memcached'){
    const command=e.proto.includes('SETEX')?'set order:999 0 300 3':e.proto.includes('SETNX')?'add pay_991 0 300 1':'get '+(state.stage===9?'session:abc':e.proto.includes('MISS')?'order:999':'order:123');
    return {...e,proto:'Memcached '+command.split(' ')[0],pay:command};
  }
  if(e.mode==='res' && id(e.from)!==e.from)return {...e,pay:'Application returns after '+CATALOG[id(e.from)].name+' completes. '+e.proto};
  if (!['broker_out','publish'].includes(e.mode)) return {...e};
  const slot=e.brokerId || e.to;
  const broker=effectiveId(state,slot);
  const [send, receive, pay]=delivery[broker];
  if(e.mode==='publish') return broker===slot ? {...e} : {...e,
    proto:'■ PUBLISH · '+send, pay:send+' → '+CATALOG[broker].name+' · {"eventId":"evt-42","key":"order:42"}'};
  const push=CATALOG[broker].delivery==='push';
  return {...e,mode:push?'push':'pull',proto:(push?'⚡ BROKER PUSH':'◀ CONSUMER PULL')+' ('+receive+')',pay:state.change?pay+' An indexer writes the event to OpenSearch.':pay};
}

// Edges are in causal order. A post-ack error is a diagnostic for the
// simulated client. HTTP cannot retract a response already sent.
export function resolveExecution(cfg,state) {
  const faults=state.faultedNodes;
  const activeEdges=[], errorEdges=[], reached=new Set(['angular']);
  const lb=cfg.lbFailover;
  const healthy=lb?.pods.filter(id=>!faults.has(id));
  let faultSummary=null;
  for(const raw of cfg.edges) {
    const edge=resolveEdge(raw,state);
    const {from,to}=edge;
    if(!reached.has(from))continue;
    if(faults.has(to)) {
      if(lb?.pods.includes(to) && healthy.length)continue;
      const meta=CATALOG[effectiveId(state,to)];
      const code=lb?.pods.includes(to)?'HTTP 503 No Healthy Upstream Pods':meta.faultHttp||'HTTP 503 Service Unavailable';
      const asyncFailure=activeEdges.some(e=>e.mode==='res' && e.to==='angular');
      faultSummary=asyncFailure?'After ACK · '+code:code;
      errorEdges.push({from,to:'angular',mode:'error',proto:'▲ '+faultSummary,
        pay:meta.name+' is DOWN. '+code+'\n'+(asyncFailure?'Diagnostic only. The earlier acknowledgement stands.':'Execution halted at the caller.')});
      break;
    }
    activeEdges.push(edge);
    reached.add(to);
  }
  const failoverNote=!faultSummary && healthy?.length===1 ?
    '200 OK · Failover to '+CATALOG[effectiveId(state,healthy[0])].name:null;
  return {activeEdges,errorEdges,faultSummary,failoverNote,dormantEdges:cfg.dormantEdges||[],
    unreachedNodes:new Set(cfg.nodes.map(n=>n.id).filter(id=>!reached.has(id)))};
}
