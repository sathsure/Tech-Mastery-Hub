import {escapeHtml as esc,renderMarkdown} from "./render.js";
import {reveal} from "./notebook-insights.js";

import {model,calls,javaSource} from "./food-model.js";
export {foodPages} from "./food-model.js";
const challenges={
 state:["new MenuItem(\"Coke\", -200, 1);",["A refund","Compilation error","Runtime exception"],2,"The arguments have the right types. The constructor rejects the negative amount at runtime."],
 dispatch:[calls.dispatch,["MenuItem only","Pizza → 1050","Compilation error"],1,"Pizza overrides calculatePrice(). Its implementation adds 150 to the 900-cent base."],
 overload:["MenuItem drink = new Coke(2);\ndrink.calculatePrice(0.25);",["300","400","Compilation error"],2,"The compiler looks for the discount signature on MenuItem. Declare the variable as Coke to access that overload."],
 combo:["new Combo(true, 2, 2).total(0.25);",["1800","1900","1425"],0,"1,200 + 300 for pizza, plus 400 × 0.75 for drinks."]
};
function predict(md,[code,options,correct,why]){
 const box=document.createElement("section");
 box.className="nb-curious";
 md.append(box);
 const snippet=document.createElement("div");
 box.append(snippet);
 renderMarkdown(snippet,"~~~java\n"+code+"\n~~~");
 box.insertAdjacentHTML("beforeend",'<fieldset><legend>Predict the result</legend>'+options.map((o,i)=>'<label><input type="radio" name="prediction" value="'+i+'"> '+esc(o)+'</label>').join("")+'</fieldset><button disabled>Reveal answer</button><p role="status"></p>');
 const run=box.querySelector(":scope > button"),answer=box.querySelector("[role=status]");
 box.onchange=()=>{run.disabled=false;answer.textContent=""};
 run.onclick=()=>{answer.textContent=(+box.querySelector(":checked").value===correct?"Correct. ":"The answer is "+options[correct]+". ")+why};
}
export function teachFood(md,p,pages){
 const id=p.oop;
 if(model[id]){
   const sample=document.createElement("div");
   md.append(sample);
   renderMarkdown(sample,"~~~java\n"+model[id]+"\n~~~");
 }
 if(challenges[id])predict(md,challenges[id]);
 if(id==="order"||id==="dispatch"){
   const host=document.createElement("div");
   md.append(host);
   import("./order-lab.js").then(m=>{if(host.isConnected)m.orderLab(host,id)});
 }
 md.insertAdjacentHTML("beforeend",reveal([p.question,p.result,"",p.rule]));
 if(id==="contract"){
   md.insertAdjacentHTML("beforeend",reveal(["Can interfaces include implementations?","Yes. Java 8 added default and static interface methods.","Java 9 added private helper methods.","A default method supplies inherited behavior."],"Language history","💡")+reveal(["What if two unrelated interfaces supply the same default method?","The implementing class must resolve the conflict by overriding the method.","It can delegate explicitly with InterfaceName.super.method()."],"Interview trap","🧐"));
 }
 if(id==="order"){
   const fold=document.createElement("details");
   fold.innerHTML="<summary>Complete Java example · Java 17+</summary>";
   md.append(fold);
   const sample=document.createElement("div");fold.append(sample);
   renderMarkdown(sample,"~~~java\n"+javaSource+"\n~~~\nRun `javac Checkout.java` and `java Checkout`. Expected output for this fixed example is 1050, 1350 and UPI requested.");
 }
 if(id!=="order")md.insertAdjacentHTML("beforeend",'<button data-leaf="'+pages.findIndex(c=>c.oop==="order")+'">Try the complete order →</button>');
}