// Logical time only. Rendering, scrubbing and replay never dispatch external work.
export function simulate(scenario, config, runId = 1) {
  const events = [], metrics = {}, state = {};
  const input = Object.fromEntries(Object.entries(scenario.fields).map(([key,[,choices]])=>{
    const value=config[key] ?? choices[0];
    if (!choices.includes(value)) throw new Error("Invalid "+key);
    return [key,value];
  }));
  const nodes = scenario.nodes(input);
  if (!nodes.length || new Set(nodes).size !== nodes.length) throw Error("Invalid path");
  function emit(component, operation, output, reason, options = {}) {
    if (!nodes.includes(component)) throw Error("Missing component "+component);
    const previous=events.at(-1);
    const { tx="order-"+(input.id ?? 123), duration=1, delta={}, resources={}, source, kind="request" }=options;
    const start=options.start ?? previous?.time ?? 0;
    const parent=events.findLast(e=>e.tx===tx);
    if (start < (parent?.time ?? 0)) throw Error("Causality violation");
    for (const [key,n] of Object.entries(resources)) metrics[key]=(metrics[key]??0)+n;
    Object.assign(state,delta);
    events.push(structuredClone({
      id:events.length+1,runId,tx,parent:parent?.id ?? null,component,operation,kind,
      start,time:start+duration,reason,input:options.input ?? parent?.output ?? input,
      output,delta,resources,metrics,state,source
    }));
  }
  scenario.execute(input,emit);
  if (!events.length) throw Error("Empty trace");
  return {version:1,seed:123,scenario:scenario.id,runId,input,nodes,events};
}

export function frame(run,index) {
  const event=run.events[index];
  if (!event) throw RangeError("Invalid cursor");
  return {event,previous:run.events[index-1],next:run.events[index+1],
    parent:event.parent && run.events[event.parent-1],completed:run.events.slice(0,index+1)};
}

export function validateScenario(s,catalog) {
  if (!s.id || !s.title || !s.problem || !s.assumptions || !s.fields || !s.execute || !s.nodes) throw Error("Incomplete scenario");
  for(const [key,[label,values]] of Object.entries(s.fields)) {
    if(!label || !values.length || new Set(values).size!==values.length) throw Error("Invalid field "+key);
    for(const value of values) {
      const run=simulate(s,{[key]:value});
      for(const node of run.nodes) if(!catalog.has(node)) throw Error("Unknown "+node);
    }
  }
}
