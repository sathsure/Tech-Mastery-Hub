import {transport} from "./notebook-labs.js";
import {escapeHtml as esc} from "./render.js";

const classes={
 MenuItem:"Parent class · validates the price and quantity. Its method multiplies them.",
 Pizza:"IS-A MenuItem · overrides calculatePrice() to add toppings.",
 Burger:"IS-A MenuItem · overrides calculatePrice() for extra cheese.",
 Coke:"IS-A MenuItem · inherits the base method and overloads it for discounts.",
 Combo:"HAS-A Pizza and Coke · owns both and adds their prices.",
 Payment:"Interface · checkout calls pay(total) on the chosen object.",
 Upi:"Implements Payment · requests a UPI payment.",
 Card:"Implements Payment · requests a card payment.",
 Cash:"Implements Payment · leaves the balance due on delivery."
};
const statuses={Upi:"UPI requested",Card:"Card requested",Cash:"Due on delivery"};
const nodes=names=>names.split(" ").map(n=>'<button type="button" data-class="'+n+'">'+n+'</button>').join("");
function diagram(host){
 host.innerHTML=`<div class="class-tree"><strong>Explore the classes</strong><div>${nodes("MenuItem")}</div>
 <small>↑ extends</small><div>${nodes("Pizza Coke Burger")}</div>
 <div>${nodes("Combo")} owns Pizza + Coke</div>
 <div>Checkout → ${nodes("Payment")}</div><small>↑ implements</small>
 <div>${nodes("Upi Card Cash")}</div><p role="status"></p></div>`;
 const tree=host.firstElementChild;
 function select(key){
   tree.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.class===key));
   tree.querySelector("p").textContent=classes[key];
 }
 tree.onclick=e=>{if(e.target.dataset.class)select(e.target.dataset.class)};
 select("MenuItem");
}
function field(name,label,values,selected=0){
 return '<label>'+label+'<select name="'+name+'">'+values.map((v,i)=>'<option '+(selected===i?"selected":"")+'>'+v+'</option>').join("")+'</select></label>';
}
export function orderLab(host,id){
 const order=id==="order";
 if(order)diagram(host);
 const box=document.createElement("section");
 box.className="lab";
 host.append(box);
 box.innerHTML='<strong>Food order simulator</strong><div class="lab-params">'+
 field("item","Order",order?["Combo","Pizza","Coke","Burger"]:["Pizza","Coke","Burger"])+
 field("size","Pizza size",["Regular","Large"])+field("toppings","Toppings",[0,1,2,3],1)+
 field("quantity","Drinks",[1,2,3,4],1)+field("cheese","Extra cheese",["Yes","No"])+
 (order?field("discount","Drink discount",["0%","10%","25%","50%"],2)+field("payment","Pay with",Object.keys(statuses)):"")+
 '</div><div class="bill" aria-live="polite"></div><div class="run-order"></div>';
 const fields=box.querySelector(".lab-params"),display=box.querySelector(".run-order");
 const get=k=>fields.querySelector('[name="'+k+'"]').value;
 function run(){
   const item=get("item"),combo=item==="Combo",large=get("size")==="Large",q=+get("quantity"),n=+get("toppings"),cheese=get("cheese")==="Yes";
   const drink=combo||item==="Coke",pizza=combo||item==="Pizza";
   for(const control of fields.querySelectorAll("select")){
     control.parentElement.hidden=({discount:!drink,quantity:!drink,toppings:!pizza,size:!pizza,cheese:item!=="Burger"})[control.name]||false;
   }
   const discount=order&&drink?parseInt(get("discount"),10)/100:0;
   const amount=large?1200:900,food=pizza?amount+150*n:item==="Burger"?700+Number(cheese)*100:0;
   const drinks=drink?Math.round(200*q*(1-discount)):0,total=food+drinks;
   const ctor=combo?[large,n,q]:pizza?[large,n]:drink?[q]:[cheese];
   const method=combo?"total("+discount+")":drink&&order?"calculatePrice("+discount+")":"calculatePrice()";
   const type=combo||drink&&order?item:"MenuItem";
   const payment=order?get("payment"):"";
   const signature=combo?"Combo.total(double)":drink&&order?"Coke.calculatePrice(double)":drink?"MenuItem.calculatePrice()":item+".calculatePrice()";
   const calc=[food?(pizza?amount+" + 150 × "+n:"700 + "+(cheese?100:0)):"",drink?"200 × "+q+(discount?" × "+(1-discount):""):""].filter(Boolean).join(" + ");
   box.querySelector(".bill").textContent=order?calc+" = "+total+" cents":"Step through the call to see the result.";
   const code=[type+" item;","item = new "+item+"("+ctor.join(", ")+");","int price = item."+method+";"];
   const steps=[[0,"Declare a local variable of type "+type+". It has no value yet."],[1,"Create a "+item+" object. Constructors check the inputs."],[1,"Assign its reference to item."],[2,"The compiler already selected the signature for "+method+"."],[2,"The receiver selects "+signature+" at runtime."],[2,combo?"Pizza adds toppings. Coke applies the discount. Combo adds both amounts.":calc+" gives the price in cents."],[2,"Return "+total+" cents to the caller."]];
   if(order){
     code.push("Payment payment = new "+payment+"();","String status = payment.pay(price);");
     steps.push([3,"The customer chose "+payment+". The variable type stays Payment."],[4,payment+".pay("+total+") returns “"+statuses[payment]+"”."]);
   }
   display.innerHTML='<pre>'+code.map(line=>'<span>'+esc(line)+'</span>').join("")+'</pre><div class="memory"></div><p role="status"></p>';
   let step=0;
   const jump=transport(display,steps.length,i=>{
     step=i;
     display.querySelectorAll("pre span").forEach((el,k)=>el.classList.toggle("executing",steps[i][0]===k));
     display.querySelector(".memory").textContent=i===0?"item · unassigned":i===1?"new "+item+" object":i>=7?"payment → "+payment+" object":"item → "+item+" object"+(i>=6?" → "+total+"¢":"");
     display.querySelector("p").textContent=steps[i][1];
   },1900);
   const controls=display.querySelector(".lab-controls");
   const stepper=document.createElement("div");
   stepper.className="order-stepper";
   for(const [delta,label] of [[-1,"Back one step"],[1,"Next step"]]){
     const btn=document.createElement("button");btn.textContent=label;
     btn.onclick=()=>jump(Math.max(0,Math.min(steps.length-1,step+delta)));stepper.append(btn);
   }
   controls.append(stepper);
 }
 fields.onchange=run;
 run();
}
