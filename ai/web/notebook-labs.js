import {escapeHtml as esc,renderMarkdown} from "./render.js";
import {flowArt} from "./flow-art.js";
import {schedule} from "./script-schedule.js";
import {reveal} from "./notebook-insights.js";

export function transport(host,length,draw,delay=1550){
 const controls=document.createElement("div");
 controls.className="lab-controls";
 controls.innerHTML='<button>Play</button><button>Reset</button><input type="range" min="1" max="'+length+'" value="1" aria-label="Execution step"><output></output><select aria-label="Playback speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select>';
 host.append(controls);
 const [run,reset,seek,count,speed]=controls.children;
 let timer,index=0;
 function show(i,playing=false){
   clearTimeout(timer);
   index=i;
   if(!controls.isConnected)return;
   if(document.hidden)playing=false;
   const more=playing&&i<length-1;
   run.textContent=more?"Pause":i===length-1?"Replay":"Play";
   seek.value=i+1;
   count.textContent=(i+1)+" / "+length;
   draw(i);
   timer=more?setTimeout(()=>show(i+1,true),delay/Number(speed.value)):null;
 }
 run.onclick=()=>show(timer?index:index===length-1?0:index,!timer);
 reset.onclick=()=>show(0);
 seek.oninput=()=>show(+seek.value-1);
 speed.onchange=()=>show(index,!!timer);
 show(0);
 return show;
}
export function trace(host,story){
 const {frames,tip,decision}=story;
 host.innerHTML='<div class="lab-nodes">'+frames.map(([art,label])=>'<button>'+flowArt(art)+esc(label)+'</button>').join('<span aria-hidden="true">→</span>')+'</div><p role="status"></p>';
 const nodes=host.querySelectorAll("button");
 const jump=transport(host,frames.length,i=>{
   nodes.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
   host.querySelector("p").innerHTML="<strong>"+esc(frames[i][2])+"</strong> · "+esc(frames[i][3]);
 },2450);
 nodes.forEach((b,k)=>b.onclick=()=>jump(k));
 if(decision)host.insertAdjacentHTML("beforeend",'<details><summary>'+esc(decision[0])+'</summary><b>Yes</b> · '+esc(decision[1])+'<br><b>No</b> · '+esc(decision[2])+'</details>');
 host.insertAdjacentHTML("beforeend",reveal([tip[0],tip[1],""],"What if?","🧐"));
}
export function scripts(host){
 const modes=["Normal","async","defer","async defer","module"];
 host.innerHTML=`<strong>Browser lab · Will the cart work?</strong>
 <p>Library defines a helper. Cart calls it to find a button further down the page.</p>
 <label>Both scripts <select>${modes.map(m=>'<option>'+m+'</option>').join("")}</select></label>
 <div class="lab-code"></div>
 <div class="lab-params">${["Library download","Cart download","Run each script"].map((name,i)=>'<label>'+name+' <output></output><input type="range" min="1" max="'+(i===2?5:12)+'" value="'+[6,2,1][i]+'"></label>').join("")}</div>
 <button>Fast network</button> <button>Slow network</button>
 <div class="lab-time"></div>
 <details><summary>What does one step mean?</summary>Each step is a unit of simulated time. The example uses external scripts, no speculative downloads and no blocking styles. Both modules run synchronously after fetching, without top-level await. Real browsers can schedule tasks differently. <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script" target="_blank" rel="noopener">Script rules ↗</a></details>`;
 const mode=host.querySelector("select"),params=[...host.querySelectorAll("input")],panel=host.querySelector(".lab-time");
 const [fast,slow]=host.querySelectorAll("button");
 function build(){
   const m=mode.value.toLowerCase(),attr=m==="normal"?"":m==="module"?' type="module"':" "+m;
   const code=host.querySelector(".lab-code");
   if(code.dataset.mode!==m){
   code.dataset.mode=m;code.replaceChildren();
   renderMarkdown(code,'~~~html\n<script'+attr+' src="library.js"></script>\n<script'+attr+' src="cart.js"></script>\n<button id="buy">Buy</button>\n~~~');
   }
   params.forEach(p=>p.previousElementSibling.textContent=p.value+(p.value==="1"?" tick":" ticks"));
   const ticks=schedule(m,...params.map(p=>+p.value));
   const labels=["HTML","DOM","Library ↓","Cart ↓","Execute","Ready"];
   panel.innerHTML="<p>"+({"async defer":"async takes precedence in modern browsers.",async:"Whichever file is ready first can run first.",normal:"Each script blocks the parser in turn.",defer:"Both scripts wait for parsing and run in document order.",module:"Module scripts defer by default. Here the library exposes its helper on globalThis."})[m]+"</p>"+
    '<div class="lab-grid" aria-hidden="true">'+labels.map((label,k)=>'<div><b>'+label+'</b>'+ticks.map((t,i)=>'<i title="'+esc(t.cells[k])+'" class="'+(t.cells[k]?"busy":"")+'" data-t="'+i+'"></i>').join("")+'</div>').join("")+'</div><div role="status"></div>';
   const jump=transport(panel,ticks.length,i=>{
    panel.querySelectorAll("i").forEach(cell=>{cell.classList.toggle("now",+cell.dataset.t===i);cell.classList.toggle("future",+cell.dataset.t>i)});
    const t=ticks[i];
    panel.querySelector('[role=status]').innerHTML='<b>'+esc(t.cells[5]||t.cells[4]||t.cells[1]||"Waiting")+'</b> · '+esc(t.why)+'<br>DOM '+t.parsed+'/7 · '+(t.ready?"DOMContentLoaded fired":"Waiting for DOMContentLoaded")+'<br>Finished · '+(t.order||"None")+(t.error?'<p class="lab-error">'+t.error+'</p>':i===ticks.length-1?"<p>Success · Cart found the button.</p>":"");
   },920);
   panel.querySelector(".lab-grid").onclick=e=>{if(e.target.dataset.t!==undefined)jump(+e.target.dataset.t)};
 }
 mode.onchange=build;
 params.forEach(p=>p.oninput=build);
 fast.onclick=()=>{params[0].value=params[1].value=1;build()};
 slow.onclick=()=>{params[0].value=12;params[1].value=8;build()};
 build();
 host.insertAdjacentHTML("beforeend",reveal(["What if Cart depends on Library?","A fast Cart download can beat Library with async.","Set Library to six ticks and Cart to two. Try async, then defer.","Use ordered defer scripts or express the dependency with a module import."],"Race condition","🐛"));
}

// Evaluate only the three numeric operands of a comparison. No arbitrary page scripts.
export function comparison(host,python){
 host.innerHTML='<b>Comparison playground</b><div class="lab-params">'+[3,2,1].map((v,i)=>'<label>Value '+(i+1)+'<input type="number" value="'+v+'"></label>').join("")+'</div><label>Operator <select><option>&gt;</option><option>&lt;</option></select></label><div></div>';
 const output=host.lastElementChild;
 function run(){
   const [a,b,c]=[...host.querySelectorAll("input")].map(p=>p.valueAsNumber);
   if(![a,b,c].every(Number.isSafeInteger)){output.textContent="Use three small whole numbers.";return}
   const op=host.querySelector("select").value,cmp=(x,y)=>op===">"?x>y:x<y;
   const left=cmp(a,b),x=python?b:Number(left);
   const steps=[a+" "+op+" "+b+" "+op+" "+c,a+" "+op+" "+b+" → "+left];
   if(!python||left)steps.push((python?"Compare the middle value again. ":"Convert "+left+" to a number. ")+x+" "+op+" "+c+" → "+cmp(x,c));
   else steps.push("The first comparison failed. Python skips the second.");
   steps.push("Result · "+(python?(left&&cmp(x,c)?"True":"False"):cmp(x,c)));
   output.innerHTML='<p role="status"></p>';
   transport(output,steps.length,i=>output.firstElementChild.textContent=steps[i]);
 }
 host.oninput=e=>{if(!e.target.closest(".lab-controls"))run()};
 run();
}