import {effectiveId} from './flow.js';
import {CATALOG} from './technologies.js';

// Evaluate neighbors in the current path, before mutating a slot.
export function fit(state,cfg,slot,target) {
  const id=k=>k===slot?target:effectiveId(state,k);
  const has=k=>cfg.nodes.some(n=>n.id===k);
  const name=k=>CATALOG[id(k)].name;
  if(target===slot)return {note:'Restore the original implementation.'};
  if(CATALOG[target].obs)return {note:CATALOG[target].fit};
  if(slot==='angular'){
    return {note:has('httpclient')?'Use browser Fetch with promises. Port Angular interceptors, authentication headers and cancellation to the new client.':'Keep the existing transport and rebuild the UI bindings.'};
  }
  if(target==='nestjs' && ['hibernate','hikari'].some(has))return {blocked:true,
    note:'NestJS runs on Node.js. The next tier needs a JVM for Hibernate or HikariCP. Keep Spring Boot or Quarkus, or introduce a service boundary and a Node driver.'};
  if(has('proxysql') && slot==='mariadb')return {blocked:true,
    note:'This ProxySQL route speaks the MariaDB protocol. Replace the proxy configuration and driver before selecting '+name(slot)+'.'};
  if(slot==='mariadb' && has('replica'))return {blocked:true,
    note:'The MariaDB replica expects compatible binlog events. Migrate both databases and the replication channel together.'};
  if(slot==='mariadb' && has('rdsproxy') && target==='oracle')return {blocked:true,
    note:'This RDS Proxy pool cannot route to Oracle. Configure an Oracle-compatible pool and driver first.'};
  if(slot==='mariadb' && state.stage===11 && state.path==='happy')return {blocked:true,
    note:'The configured source connector reads MariaDB binlogs. Replace its connector and snapshot configuration first.'};
  if(CATALOG[target].fam==='broker'){
    const consumer=target==='rabbitmq'?'Map topics to exchanges and queues. Use consumer acknowledgements and prefetch instead of offsets.':
      target==='sqs'?'Use SendMessage and ReceiveMessage. Delete after processing and configure visibility timeouts.':
      target==='kafka'?'Use a producer and consumer groups. Commit offsets after processing and deduplicate replays.':
      'Configure subscriptions, receive queues and acknowledgements for Pulsar.';
    return {note:consumer+(state.stage===11?' The Debezium source now requires a matching sink adapter.':'')+
      (state.stage===4&&['sqs','rabbitmq'].includes(target)?' Use separate queues for payment and inventory or only one will receive each message.':'')};
  }
  if(slot==='hibernate')return {note:'Change repository bindings, SQL generation and transaction tests. Keep the JDBC driver and pool.'};
  if(slot==='redis')return {note:target==='memcached'?'Replace the RESP client and TTL commands. Eviction can remove keys early. Never depend on this cache alone for correctness.':'Check RESP commands and persistence settings before migrating keys.'};
  if(slot==='mariadb')return {note:'Change the driver, schema migrations and SQL dialect. Recheck query plans, transactions and data types.'};
  if(slot==='qdrant')return {note:'Rebuild the vector index with the same embedding dimensions and distance function. Replace the client and check recall.'};
  if(CATALOG[target].fam==='gateway')return {note:'Port routes, TLS settings, health checks and authentication policies. Unsupported policies need an additional component.'};
  return {note:'Port dependency injection and framework bindings. Contract and load tests must pass before traffic moves.'};
}

export function insight(persona,m,role,cfg,exec,state) {
  const outgoing=exec.activeEdges.filter(e=>e.from===role);
  const next=outgoing.map(e=>CATALOG[effectiveId(state,e.to)].name).join(', ');
  const active=!exec.unreachedNodes.has(role);
  const message=exec.faultSummary||exec.failoverNote||cfg.kpi;
  const neighbor=outgoing[0];
  const manager=m.obs?'Monitor '+m.mon+'. Missing data can hide a service incident.':
    message+' · '+(active?'Watch '+m.mon+' to estimate user impact.':'No request work reaches this tier in the current run.');
  return ({
    beginner:m.obs?m.underHood:!active?'This request skips '+m.name+'. Follow the bright route to see where it goes.':
      m.name+(next?' passes work to '+next+'.':' ends this part of the request.'),
    developer:neighbor?neighbor.proto+' · '+neighbor.pay:m.xray,
    techlead:m.fit|| (m.delivery?'Delivery · '+m.delivery.toUpperCase()+'. Recheck replay and duplicate handling at '+(next||'the consumer')+'.':
      'Dependencies · '+(next||'no further active calls')+'. Check '+m.mon+' before changing the design.'),
    manager
  })[persona];
}
