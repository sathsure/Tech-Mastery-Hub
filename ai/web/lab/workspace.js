import "../studio/choice.js";
import {mountShell} from "../studio/shell.js";
import { scenarios } from "./scenarios.js";
import { simulate, frame } from "./engine.js";
import { catalog, name, assess } from "./catalog.js";
import { circuit, sequence, esc, layout } from "./board.js";
import { inspect, eventDetails, compare } from "./inspector.js";
import { categories, savedNames, skillStatus } from "../skill-profile.js";
import { practicePanel } from "./practice.js";

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
if(location.hash.startsWith("#atlas")) location.replace("/?view=home"+location.hash);
const route=params.get("view")==="brain"?"explorer":params.get("view")||"architecture";
document.title="Concept experiments | Tech Mastery Hub";
const canvas=$("canvas"), dialog=document.querySelector("dialog");
const option=(value,label)=>'<option value="'+esc(value)+'">'+esc(label)+'</option>';
const narrow=()=>matchMedia("(max-width:720px)").matches;
let s=scenarios.find(item=>item.id===params.get("scenario"))??scenarios[route==="concepts"?1:0]??scenarios[0];
let serial=1,run=simulate(s,{},serial),pos={},cursor=0,timer,noticeTimer,zoom=1,pan=[0,0],selected,previous;
let undo=[],redo=[];
const snapshot=()=>({version:1,id:s.id,input:run.input,pos:structuredClone(pos)});
function notify(message){
  $("notice").textContent=message;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$("notice").textContent="",3500);
}
function modal(title,html){
  pause();
  $("title").textContent=title;
  $("content").innerHTML=html;
  dialog.showModal();
}
function showPanel(id,visible){
  $(id).hidden=!visible;
  $(id==="tray"?"trayToggle":"inspectToggle").setAttribute("aria-expanded",String(visible));
}
function pick(id){
  if(!catalog.has(id))return;
  pause();selected=id;
  showPanel("inspector",true);render();
  $("inspector").scrollTop=0;
  if(narrow())$("inspector").scrollIntoView();
}
function library(){
  const query=$("search").value.toLowerCase().trim(),category=$("category").value;
  const level=$("skills").value;
  const filtered=[...catalog.values()].filter(t=>(!category||category===t.category)&&(!level||skillStatus(t.id)?.key===level)&&t.search.includes(query));
  filtered.sort((a,b)=>Number(run.nodes.includes(b.id))-Number(run.nodes.includes(a.id))||a.name.localeCompare(b.name));
  $("results").innerHTML='<p>'+filtered.length+' matches</p>'+filtered.map(t=>'<button draggable="true" data-pick="'+t.id+'">'+esc(t.name)+'<small>'+esc(t.type)+'</small></button>').join("");
}
function controls(){
  if($("practice").dataset.id!==s.id){
    $("practice").dataset.id=s.id;
    practicePanel($("practice"),s,()=>run,notify,download);
  }
  $("scenario").value=s.id;
  $("problem").textContent=s.problem;
  $("fields").innerHTML=Object.entries(s.fields).map(([key,[label,values]])=>{
    const disabled=key==="format"&&run.input.api==="soap";
    return '<label>'+esc(label)+'<hub-choice data-field="'+key+'" '+(disabled?"disabled":"")+'>'+
      values.map(v=>option(v,catalog.has(v)?name(v):v)).join("")+'</hub-choice></label>';
  }).join("");
  for(const field of $("fields").querySelectorAll("hub-choice"))field.value=run.input[field.dataset.field];
  $("undo").disabled=!undo.length;
  $("redo").disabled=!redo.length;
  $("compare").disabled=!previous;
  library();
}
function install(data,record=true){
  const scenario=scenarios.find(item=>item.id===data?.id);
  if(data?.version!==1||!scenario||!data.input||!data.pos||Object.keys(data.input).length!==Object.keys(scenario.fields).length)throw Error("Invalid snapshot");
  const candidate=simulate(scenario,data.input,serial+1);
  if(Object.keys(candidate.input).some(k=>candidate.input[k]!==data.input[k])||candidate.input.api==="soap"&&candidate.input.format!=="xml")throw Error("Invalid fields");
  for(const [id,p] of Object.entries(data.pos)){
    if(!candidate.nodes.includes(id)||!Array.isArray(p)||p.length!==2||!p.every(n=>Number.isFinite(n)&&Math.abs(n)<100000))throw Error("Invalid layout");
  }
  pause();
  if(record){undo.push(snapshot());redo=[];}
  previous=s===scenario?run:null;
  if(s!==scenario){zoom=1;pan=[0,0];}
  s=scenario;run=candidate;serial++;cursor=0;pos=data.pos;selected=null;
  controls();render();
}
function branch(patch){
  const input={...run.input,...patch};
  if(input.api==="soap")input.format="xml";
  const nodes=s.nodes(input);
  install({...snapshot(),input,pos:Object.fromEntries(Object.entries(pos).filter(([id])=>nodes.includes(id)))});
}
function preview(from,to){
  const verdict=assess(s,run.input,from,to);
  const after=verdict.patch?simulate(s,{...run.input,...verdict.patch},serial+1):null;
  modal(verdict.label+" · "+name(from)+" → "+name(to),'<p>'+esc(verdict.note)+'</p>'+
    (after?'<button class="primary" id="apply">Apply change</button>'+compare(run,after):verdict.target&&run.input.format==="json"?'<button id="correct">Use XML for JSON</button>':""));
  if(after)$("apply").onclick=()=>{dialog.close();branch(verdict.patch);pick(to);};
  if($("correct"))$("correct").onclick=()=>preview("json","xml");
}
function transform(){
  const board=canvas.querySelector("svg");
  if(board)board.style.transform="translate("+pan[0]+"px,"+pan[1]+"px) scale("+zoom+")";
}
function render(){
  const f=frame(run,cursor), e=f.event, detail=$("detail").value, id=selected??e.component;
  const graph=$("view").value==="Circuit",exploring=$("view").value==="Relationships";
  document.querySelector(".playback").hidden=exploring;
  document.querySelector(".readout").hidden=exploring;
  $("event").hidden=exploring;
  $("fields").hidden=exploring;
  $("practice").hidden=exploring;
  $("problem").textContent=exploring?"Choose a tool, then follow a named link.":s.problem;
  for(const key of ["minus","plus","fit"])$(key).hidden=!graph;
  const focus=document.activeElement?.dataset.node;
  canvas.classList.toggle("graph",graph);
  canvas.innerHTML=graph?circuit(run,cursor,id,pos,detail):sequence(run,cursor,$("view").value);
  transform();
  if(focus)canvas.querySelector('[data-node="'+focus+'"]')?.focus({preventScroll:true});
  if(exploring){
    const t=catalog.get(id);
    canvas.innerHTML='<section class="relations"><small>Technology Explorer · '+esc(t.type)+'</small><h3>'+esc(t.name)+'</h3><p>'+esc(t.job)+'</p>'+
      t.connections.map(({from,to,verb})=>'<button data-pick="'+(from===id?to:from)+'">'+esc(name(from))+' <span> → '+esc(verb)+' → </span>'+esc(name(to))+'</button>').join("")+'</section>';
    canvas.scrollTop=0;
  }else if(!graph)canvas.querySelector('[aria-current="step"]').scrollIntoView({block:"nearest"});
  $("scope").textContent=exploring?"Catalog · "+catalog.size:"Simulated · "+run.nodes.length+" components";
  $("info").innerHTML=inspect(s,run,id,detail);
  $("event").innerHTML=eventDetails(s,f,detail);
  $("phase").textContent=name(e.component)+" · tick "+e.time+" · "+e.kind;
  $("operation").textContent=e.operation;
  $("payload").textContent=typeof e.output==="string"?e.output:JSON.stringify(e.output);
  $("cursor").max=run.events.length-1;
  $("cursor").value=cursor;
  $("count").textContent=e.id+" / "+run.events.length;
  $("prev").disabled=!cursor;
  $("next").disabled=!f.next;
  $("play").textContent=timer?"Pause":f.next?"Play":"Replay";
}
function pause(){clearInterval(timer);timer=null;$("play").textContent=cursor===run.events.length-1?"Replay":"Play";}
function seek(i){
  pause();selected=null;
  cursor=Math.max(0,Math.min(i,run.events.length-1));render();
}
function play(){
  if(timer)return pause();
  if(cursor===run.events.length-1)cursor=0;
  selected=null;
  timer=setInterval(()=>{
    cursor++;
    if(cursor>=run.events.length-1)pause();
    render();
  },900/parseFloat($("speed").value));
  render();
}
$("play").onclick=play;
$("speed").onchange=()=>{if(timer){pause();play();}};
$("next").onclick=()=>seek(cursor+1);
$("prev").onclick=()=>seek(cursor-1);
$("restart").onclick=()=>seek(0);
$("cursor").oninput=e=>seek(+e.target.value);
$("follow").onclick=()=>{selected=null;render();};
$("view").onchange=()=>{pause();render();};
$("detail").onchange=render;
$("history").onclick=()=>modal("Execution history",sequence(run,cursor,"Sequence"));
$("search").oninput=$("category").onchange=$("skills").onchange=library;
$("scenario").innerHTML=scenarios.map(item=>option(item.id,item.title)).join("");
$("category").innerHTML=option("","All categories")+[...new Set([...catalog.values()].map(t=>t.category))].map(v=>option(v,v)).join("");
function start(id){
  const item=scenarios.find(t=>t.id===id);
  $("view").value="Circuit";
  install({version:1,id,input:simulate(item,{}).input,pos:{}});
}
$("scenario").onchange=e=>start(e.target.value);
$("reset").onclick=()=>start(s.id);
$("fields").onchange=e=>{
  const key=e.target.dataset.field;
  branch({[key]:s.fields[key][1][e.target.selectedIndex]});
};
$("undo").onclick=()=>{if(undo.length){redo.push(snapshot());install(undo.pop(),false);}};
$("redo").onclick=()=>{if(redo.length){undo.push(snapshot());install(redo.pop(),false);}};
$("compare").onclick=()=>modal("Compare runs · simulated",compare(previous,run));
$("validate").onclick=()=>{
  const findings=[];
  for(const id of run.nodes){
    if(!run.events.some(e=>e.component===id))findings.push(name(id)+" is bypassed for this input.");
  }
  if(run.events.some(e=>e.kind==="error"))findings.push("Fault or denial. Inspect the first error in Sequence and check the corresponding setting.");
  modal("Path validation","<p>"+run.nodes.length+" known components · "+run.events.length+" events</p>"+
    findings.map(msg=>"<p>"+esc(msg)+"</p>").join("")+"<p>Checks cover the current simulated path. Production suitability and version compatibility remain unknown.</p>");
};
document.addEventListener("click",e=>{
  if(e.target.dataset.example){
    const id=selected??run.events[cursor].component;
    start(e.target.dataset.example);
    const key=Object.keys(s.fields).find(k=>s.fields[k][1].includes(id));
    if(key)branch({[key]:id});
    return;
  }
  const target=e.target.closest("[data-pick],[data-replace],[data-step],[data-edge],[data-experiment]");
  if(!target)return;
  const d=target.dataset;
  if(d.pick)pick(d.pick);
  if(d.replace)preview(selected??run.events[cursor].component,d.replace);
  if(d.step!==undefined||d.edge){dialog.close();seek(d.edge?+d.edge-1:+d.step);}
  if(d.experiment){
    if(s.id!==d.experiment)start(d.experiment);
    showPanel("tray",true);
    $("fields").querySelector('[data-field="'+d.option+'"]')?.focus();
  }
});
for(const [id,panel] of [["trayToggle","tray"],["inspectToggle","inspector"]]){
  $(id).onclick=()=>{
    showPanel(panel,$(panel).hidden);
    if(narrow()&&!$(panel).hidden)$(panel).scrollIntoView();
  };
}
const changeZoom=factor=>{zoom=Math.max(.25,Math.min(4,zoom*factor));transform();};
$("plus").onclick=()=>changeZoom(1.2);
$("minus").onclick=()=>changeZoom(1/1.2);
$("fit").onclick=()=>{zoom=1;pan=[0,0];transform();};
$("full").onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{notify("Full screen unavailable in this browser.");}
};
mountShell("concepts",{onPersona:id=>{$("detail").value=({beginner:"Beginner",developer:"Intermediate",techlead:"Advanced",manager:"Architect"})[id];render();}});
canvas.onwheel=e=>{if(canvas.classList.contains("graph")){e.preventDefault();changeZoom(e.deltaY>0?.9:1.1);}};
let drag;
canvas.onpointerdown=e=>{
  if(!canvas.classList.contains("graph")||e.button!==0||e.target.closest("[data-edge]"))return;
  pause();
  const id=e.target.closest("[data-node]")?.dataset.node;
  const board=canvas.querySelector("svg");
  drag={id,x:e.clientX,y:e.clientY,point:id?layout(run.nodes,pos)[id]:pan,scale:board.getScreenCTM().a};
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!drag)return;
  const {id,x,y,point,scale}=drag;
  const diff=[e.clientX-x,e.clientY-y];
  if(Math.hypot(...diff)<4&&!drag.moved)return;
  drag.moved=true;
  const next=point.map((v,i)=>v+diff[i]/(id?scale:1));
  if(id){
    drag.next=next.map(v=>Math.round(v/8)*8);
    canvas.querySelector('[data-node="'+id+'"]').setAttribute("transform","translate("+drag.next.join(" ")+")");
  }else{pan=next;transform();}
};
canvas.onpointerup=()=>{
  if(!drag)return;
  const {id,next}=drag;drag=null;
  if(id&&next){undo.push(snapshot());redo=[];pos[id]=next;controls();}
  if(id)pick(id);
};
canvas.onpointercancel=()=>{drag=null;render();};
document.ondragstart=e=>{
  const id=e.target.dataset.pick??e.target.dataset.replace;
  if(id)e.dataTransfer.setData("text/plain",id);
};
canvas.ondragover=e=>{if(e.target.closest("[data-node]"))e.preventDefault();};
canvas.ondrop=e=>{
  e.preventDefault();
  const target=e.target.closest("[data-node]")?.dataset.node;
  const id=e.dataTransfer.getData("text/plain");
  if(target&&catalog.has(id))preview(target,id);
};
document.addEventListener("keydown",e=>{
  if(dialog.open||e.target.matches("input,hub-choice,textarea"))return;
  const id=e.target.dataset.node;
  if(id&&["Enter"," "].includes(e.key)){e.preventDefault();pick(id);}
  if(id&&e.key.startsWith("Arrow")){
    e.preventDefault();
    const point=[...layout(run.nodes,pos)[id]];
    undo.push(snapshot());redo=[];
    point[e.key==="ArrowUp"||e.key==="ArrowDown"?1:0]+=e.key==="ArrowLeft"||e.key==="ArrowUp"?-16:16;
    pos[id]=point;controls();render();
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();$(e.shiftKey?"redo":"undo").click();}
});
const key="tmh.lab.snapshot.v1";
$("save").onclick=()=>{try{localStorage.setItem(key,JSON.stringify(snapshot()));notify("Workspace saved locally");}catch{notify("Storage unavailable. Export JSON instead.");}};
$("load").onclick=()=>{try{install(JSON.parse(localStorage.getItem(key)));notify("Snapshot loaded");}catch{notify("No usable snapshot. Current run preserved.");}};
function download(filename,body,type){
  const a=document.createElement("a");
  a.download=filename;a.href=URL.createObjectURL(new Blob([body],{type}));a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$("export").onclick=()=>download("architecture.json",JSON.stringify(snapshot(),null,2),"application/json");
$("import").onclick=()=>$("upload").click();
$("upload").onchange=async e=>{
  try{
    const file=e.target.files[0];
    if(file.size>100000)throw Error();
    install(JSON.parse(await file.text()));
  }catch{notify("Invalid snapshot. Current run preserved.");}
  e.target.value="";
};
$("svg").onclick=()=>{
  const styles=Array.from(document.styleSheets[0].cssRules,r=>r.cssText).join("\n");
  const svg=circuit(run,cursor,selected,pos,$("detail").value).replace("<defs>","<style>"+styles+"</style><defs>");
  download("circuit.svg",svg,"image/svg+xml");
};
$("files").onclick=e=>{if(e.target.matches("button"))$("files").open=false;};
if(savedNames().length){
  $("skills").hidden=false;
  $("skills").innerHTML=option("","All skills")+Object.entries(categories).map(([key,[label]])=>option(key,label)).join("");
  if(Object.hasOwn(categories,params.get("level")))$("skills").value=params.get("level");
}

controls();render();

showPanel("tray",false);showPanel("inspector",false);
