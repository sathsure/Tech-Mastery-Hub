import {escapeHtml as esc,renderMarkdown} from "./render.js";
import {stories} from "./guide-stories.js";
import {ecosystem} from "./connections.js";
import {cases} from "./notebook-cases.js";
import {insights,reveal} from "./notebook-insights.js";

const panel=(title,body)=>'<section class="rs-panel"><h3>'+esc(title)+'</h3>'+body+'</section>';
const tile=(title,body)=>'<div><b>'+esc(title)+'</b><span>'+esc(body)+'</span></div>';
const steps=items=>'<div class="rs-steps">'+items.map(([a,b])=>tile(a,b)).join('<i aria-hidden="true">→</i>')+'</div>';
function java(){
 return panel("01 · Collections tree",`
  <div class="rs-tree"><div><b>Iterable</b><small>↑ extends</small><b>Collection</b>
  <div class="rs-branches">${tile("List","Ordered · repeats allowed")}${tile("Set","Unique elements")}${tile("Queue","Head follows queue policy")}</div>
  <div class="rs-branches implementations">${tile("ArrayList","LinkedList")}${tile("HashSet","TreeSet")}${tile("ArrayDeque","PriorityQueue")}</div></div>
  <aside><small>Separate interface</small>${tile("Map","Unique keys → values")}${tile("HashMap","ConcurrentHashMap")}</aside></div>
  <p><b>Watch out</b> · A priority queue serves its head by priority. A FIFO queue serves the earliest arrival.</p>`)+
 panel("02 · Execution and data flow","<h4>From source to a running program</h4>"+steps([["Order.java","Source"],["javac","Compiles"],["Order.class","Bytecode"],["JVM","Loads and runs"]])+
 '<p>Each thread has stack frames for calls. Objects generally live on the heap. Garbage collection can reclaim unreachable objects.</p><h4>Stream pipeline · pizza and drinks</h4>'+
 steps([["Source","[1050, 300]"],["filter","Keep prices ≥ 500"],["mapToInt","Read cents"],["sum()","1050"]])+
 '<p>Intermediate operations are lazy. The terminal operation starts traversal.</p>')+
 panel("03 · Common interview traps",'<div class="rs-cards">'+tile("== or equals()?","For objects, == tests identity. equals depends on the class. String compares text.")+tile("HashMap","Allows a null key and null values. Coordinate shared writes.")+tile("ConcurrentHashMap","No null keys or values. Use merge for an atomic update to one key.")+tile("String pool","Literals are interned. Creating a new String can give you a different object with the same text.")+'</div>')+
 panel("04 · Explain the order",steps([["MenuItem","Protect state"],["Pizza","Override price"],["Combo","Own two parts"],["Payment","Choose a provider"]])+
 '<p><b>Overload</b> · Argument types select the signature at compile time. <b>Override</b> · The receiver determines which instance implementation runs.</p><p>A UPI request starts payment. Wait for confirmation before marking the order paid.</p>');
}
function general(id,p){
 const story=stories[id],terms=p.terms.length?p.terms:(ecosystem[id]||[]).flatMap((key,i,a)=>i%2?[]:[[key,a[i+1]]]);
 return panel("01 · Know the parts",'<div class="rs-cards">'+terms.map(([a,b])=>tile(a,b)).join("")+'</div>')+
 panel("02 · "+story.title,steps(story.frames.map(([,label,value])=>[label,value]))+'<p>'+esc(story.tip[1])+'</p>')+
 panel("03 · Diagnose a real issue",'<h4>'+esc(p.problem)+'</h4><div class="rs-cards">'+tile("First check",p.diagnose)+tile("Decision",p.choice)+tile("Verify",p.verify)+'</div>')+
 panel("04 · Interview reminder",'<b>'+esc(insights[id][0])+'</b><p>'+esc(insights[id].slice(1).join(" "))+'</p>');
}
export function drawSheet(md,id,label,p,pages){
 const paper=md.closest("article");
 paper.querySelector("h2").textContent=label+" interview cheat sheet";
 paper.querySelector("small").textContent="Rapid revision · one page";
 md.innerHTML='<div class="rs">'+(id==="java"?java():general(id,p))+'</div>';
 const links=pages.map((c,i)=>({...c,i})).filter(c=>!c.group||c.oop==="order"||c.note==="btree"||c.bridge);
 md.insertAdjacentHTML("beforeend",'<details class="rs-links"><summary>Review a concept</summary>'+links.map(c=>'<button data-leaf="'+c.i+'">'+esc(c.name)+'</button>').join("")+'</details>');
}
const checkout=[
 ["html","Form","The Buy button submits a pizza combo."],["css","Layout","Keep the total visible on a narrow screen."],["typescript","Order type","Describe a combo ID and quantity."],["angular","Component","Send the order through an injected service."],["rxjs","Observable","Subscribe once and handle the response."],["rest-api","Orders API","POST /orders carries the item ID and quantity."],["security","Access","Verify the user can order for this account."],["spring","Controller","Validate the payload and call the pricing service."],["java","Price","Calculate 1,350 cents using the menu rules."],["database/sql","Transaction","Commit the order and a pending event together."],["messaging","Event","A worker reads the committed event."],["microservices","Payment","Send a stable key when retrying a payment."],["caching","Cache","Refresh the cached order status after confirmation."],["observability","Trace","Follow the order ID across services."]
];
export function connect(md,id,pages){
 const [,,problem,diagnose,choice,verify]=cases[id];
 const story=stories[id];
 const index=checkout.findIndex(([key])=>key===id);
 md.innerHTML='<div class="rs">'+panel(story.title,steps(story.frames.map(([,label,value])=>[label,value])))+'</div>';
 if(index>=0){
   md.insertAdjacentHTML("beforeend",'<h3>One pizza combo, from click to confirmation</h3><div class="order-route">'+checkout.slice(Math.max(index-1,0),index+2).map(([key,label,text])=>'<button data-book="'+key+'" data-connect aria-current="'+(key===id)+'"><b>'+esc(label)+'</b>'+esc(text)+'</button>').join(" → ")+'</div>');
 }
 const box=document.createElement("div");
 md.append(box);
 box.innerHTML='<h3>'+esc(problem)+'</h3><p>'+esc(diagnose)+'</p>';
 const form=document.createElement("fieldset");
 form.innerHTML="<legend>Which step checks the result?</legend>";
 const answers=[verify,choice];
 if(id.length%2)answers.reverse();
 for(const answer of answers){
   const b=document.createElement("button");
   b.textContent=answer;
   b.onclick=()=>{
     for(const btn of form.querySelectorAll("button"))btn.setAttribute("aria-pressed",btn===b);
     box.querySelector("[role=status]").textContent=answer===verify?"Yes. This gives evidence that the change worked.":"That describes a possible change. Check its effect with a separate observation.";
   };
   form.append(b);
 }
 box.append(form);
 box.insertAdjacentHTML("beforeend",'<p role="status"></p>');
 const trap=pages.find(c=>c.group==="Common traps");
 if(trap){
   const fold=document.createElement("details");
   fold.innerHTML="<summary>⚠ "+esc(trap.name)+"</summary>";
   const body=document.createElement("div");fold.append(body);md.append(fold);renderMarkdown(body,trap.text);
 }
 md.insertAdjacentHTML("beforeend",reveal(["How would you explain this in an interview?",diagnose,choice,verify],"Speak it through","💬"));
}