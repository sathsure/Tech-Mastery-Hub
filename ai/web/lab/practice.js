// Evaluate observable outcomes. Learners can meet a constraint in more than one way.
const tasks={
  orders:["Return order 123 with at most three row comparisons.","Check the access path and permission.",e=>e.state.status===200&&e.metrics.rows<=3&&e.output.startsWith("Order 123 ")],
  cache:["Keep all eight operations, perform at least one write and serve six reads with three or fewer database reads and no stale responses.","Compare shared invalidation with instance-local copies.",e=>e.metrics.reads<=3&&e.metrics.writes===2&&!e.metrics.violations],
  identity:["Allow the dashboard once, then deny a copied credential after logout.","Compare server-side revocation with a token that has only an expiry.",(e,r)=>r.input.action==="logout"&&r.events.some(x=>x.operation==="Dashboard")&&e.kind==="error"],
  composition:["Show an ETA on a phone with one browser request.","Move the join to the server.",e=>e.output.eta&&e.metrics.browserCalls===1&&!e.output.status],
  bloom:["Handle a product absent from storage without reading the database.","Look for a zero at a required bit position.",e=>e.metrics.avoided===1],
  balance:["Distribute traffic to both workers with zero waiting time.","Change the arrival gap or the amount of work on A.",e=>e.output.counts.every(Boolean)&&!e.metrics.wait],
  delivery:["Recover from a consumer interruption with one receipt.","Check whether the database has already applied this ID.",(e,r)=>r.input.interrupt==="interrupt"&&e.metrics.effects===1&&e.state.lag===0],
  transfer:["After a lost response move 40 units exactly once.","Keep the operation ID when retrying.",(e,r)=>r.input.retry==="lost"&&e.output.b===40&&e.metrics.postings===1],
  memory:["Keep just the most recent of six objects reachable.","Change cache retention.",e=>e.metrics.allocated===6&&e.state.retained===1],
  incident:["Serve six arrivals spaced one tick apart with no timeouts.","Compare the lease duration with the arrival interval.",(e,r)=>r.input.arrival===1&&e.metrics.served===6],
  rag:["Answer a delivery question from the shipping-only collection.","Use a question supported by S1.",(e,r)=>r.input.library==="shipping only"&&e.output.includes("[S1]")],
  messaging:["Queue five receipts during a pause, then drain the queue.","Resume the consumer.",(e,r)=>r.input.consumer==="resume"&&e.metrics.sent===5],
  deploy:["Start a pod on B with an unavailable registry.","Preload every eligible node.",(e,r)=>r.input.fault==="offline"&&r.input.node==="B"&&e.output==="Running"]
};
const key="tmh.lab.practice.v1";
function progress(){
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved?.version===1&&saved.topics&&typeof saved.topics==="object"&&!Array.isArray(saved.topics))return saved;
  }catch{/* Preserve malformed state until an explicit reset. */}
  return {version:1,topics:{}};
}
export function evaluate(run) {
  return Boolean(tasks[run.scenario][2](run.events.at(-1),run));
}
export function practicePanel(root,scenario,current,notify,download){
  const [problem,hint]=tasks[scenario.id];
  let helped=false;
  root.innerHTML='<details><summary>Practice · solve a constraint</summary><p></p><button data-hint>Hint</button> <button data-check>Check run</button><p role="status"></p><small></small><button data-save>Export progress</button> <button data-clear>Reset practice</button></details>';
  const find=selector=>root.querySelector(selector);
  find("p").textContent=problem;
  const message=find("[role=status]");
  function display(){
    const topic=progress().topics[scenario.id];
    find("small").textContent=topic?.independent?"Solved without hints":topic?.guided?"Solved with help":topic?.attempts?"Practiced":"No attempts";
  }
  find("[data-hint]").onclick=()=>{helped=true;message.textContent=hint;};
  find("[data-check]").onclick=()=>{
    const run=current(),e=run.events.at(-1);
    const passed=evaluate(run);
    const saved=progress(),previous=saved.topics[scenario.id]??{};
    const record={attempts:(Number(previous.attempts)||0)+1,independent:!!previous.independent,guided:!!previous.guided};
    if(passed)record[helped?"guided":"independent"]=true;
    saved.topics[scenario.id]=record;
    message.textContent=(passed?"Constraint met. ":"Try again. ")+e.operation+" · "+JSON.stringify(e.output)+" · "+JSON.stringify(e.metrics);
    try{localStorage.setItem(key,JSON.stringify(saved));}catch{notify("Progress storage unavailable");}
    display();
  };
  find("[data-save]").onclick=()=>download("practice.json",JSON.stringify(progress()),"application/json");
  find("[data-clear]").onclick=()=>{
    if(!confirm("Reset only playground practice across all scenarios?"))return;
    try{localStorage.removeItem(key);helped=false;message.textContent="";display();}catch{notify("Progress storage unavailable");}
  };
  display();
}
