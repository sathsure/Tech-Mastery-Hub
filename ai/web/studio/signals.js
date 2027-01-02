import {telemetry,signalSlots,signalNames,destination} from './telemetry.js';
import {byId,dialog} from './shell.js';

export function signalDetails(id) {
  const m=telemetry[id];
  const link=k=>'<a href="/?view=explorer&tool='+k+'">'+telemetry[k].name+'</a>';
  return '<p><b>Storage</b> · '+m.ds+'</p><p><b>Integrates with</b> · '+m.links.map(link).join(', ')+
    '</p><p><b>Swap or complement</b> · '+m.fit+'</p><a href="'+m.source+'" target="_blank" rel="noreferrer">Technical reference ↗</a>';
}

export function traceSample(cfg,exec,meta){
  const hops=[...exec.activeEdges,...exec.errorEdges];
  const status=exec.faultSummary||exec.failoverNote||cfg.kpi;
  return ['Simulated signals · one execution',
    'Metric · simulated_hops_total '+hops.length,
    'Log · '+JSON.stringify({trace_id:'demo-42',status}),
    'Trace · demo-42\n'+hops.map((e,i)=>(i+1)+' · '+meta(e.from).name+' → '+meta(e.to).name+' · '+e.proto).join('\n')].join('\n');
}

export function inspectSignals(id,selected,swap,sample,logPath) {
  const pane=document.createElement('section');
  pane.className='signals';
  function show(key){
    const m=telemetry[key];
    pane.innerHTML='<div class="signal-choices">'+Object.entries(telemetry).map(([k,t])=>
      '<button data-observe="'+k+'" aria-pressed="'+(key===k)+'">'+t.name+'</button>').join('')+'</div>'+
      '<h3>'+m.name+' · '+m.kind+'</h3><p>'+m.underHood+'</p>'+signalDetails(key)+
      '<h3>Current signal paths</h3><p>Instrumented services use SDK → OTLP → Collector. Exporters or agents can collect database and broker signals.</p>'+
      Object.entries(signalSlots).map(([slot,options])=>{
        const current=selected(slot);
        const action=options.includes(key)&&current!==key?'<button data-route="'+slot+'">Swap '+signalNames[slot].toLowerCase()+' to '+m.name+'</button>':'';
        return '<div>'+destination(slot,current)+action+'</div>';
      }).join('')+logDesign(key,logPath)+'<details><summary>View metrics, logs and traces</summary><pre></pre></details>';
    pane.querySelector('pre').textContent=sample;
    pane.onclick=e=>{
      const {observe,route,part}=e.target.dataset;
      if(observe){show(observe);pane.querySelector('[aria-pressed=true]').focus();}
      if(route){swap(route,key);show(key);}
      if(part){logPath[part]=key;show(key);}
    };
  }
  show(id);
  dialog('Observability · components and signal paths',pane);
  byId('studioDialog').scrollTop=0;
}

// An auxiliary file collection route, independent of application OTLP signals.
function logDesign(key,path){
  const roles={shipper:['beats','fluent-bit','vector-agent'],processor:['logstash','fluentd','vector-agent'],dashboard:['kibana','grafana']};
  const supported=Object.keys(roles).filter(role=>roles[role].includes(key)&&path[role]!==key);
  const controls=supported.map(role=>{
    const next={...path,[role]:key};
    const compatible=next.shipper==='beats'?next.processor==='logstash':next.processor!=='logstash';
    return '<button data-part="'+role+'">Swap '+role+' to '+telemetry[key].name+'</button>'+
      (compatible?'':'<small>Requires a matching input or adapter.</small>');
  }).join('');
  const name=role=>telemetry[path[role]].name;
  const protocol=path.shipper==='beats'?'Beats input':'HTTP JSON input';
  const warning=path.shipper==='beats'&&path.processor!=='logstash'?'Blocked · the Beats output expects a Beats receiver. Restore Logstash or switch the shipper.':
    path.shipper!=='beats'&&path.processor==='logstash'?'Configure Logstash HTTP input for JSON events before sending.':'Match field mappings and checkpoints before cutover.';
  return '<h3>File log example · Elasticsearch</h3><p>'+name('shipper')+' → '+protocol+' → '+name('processor')+' → Elasticsearch → '+name('dashboard')+'</p><p>'+warning+'</p>'+controls;
}
