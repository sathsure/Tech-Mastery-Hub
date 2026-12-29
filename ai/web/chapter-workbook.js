import {escapeHtml as esc,icon} from "./render.js";
const snippet=(title,source,explanation)=>`<figure class="wb-sample">
  <figcaption>${esc(title)}<button type="button" data-copy-example>${icon("copy")}Copy</button></figcaption>
  <pre tabindex="0"><code>${esc(source)}</code></pre></figure>
  ${explanation?`<p>${esc(explanation)}</p>`:""}`;

function restCase(key) {
  const quantity=key==="invalid"?0:2;
  const xml=key==="media";
  const format=xml?"application/xml":"application/json";
  const accept=key==="accept"?"application/xml":"application/json";
  const body=xml?"<order><productId>NB-7</productId><quantity>2</quantity></order>":
    JSON.stringify({productId:"NB-7",quantity},null,2);
  const [status,error,explanation]={
    valid:["201 Created",null,"The shop finds NB-7 at $20. Two cost $40, stored as 4,000 cents. The server assigns ID 42. Payment is still pending."],
    invalid:["400 Bad Request","quantity must be at least 1","The JSON parses, but quantity fails validation. Correct the field before retrying."],
    media:["415 Unsupported Media Type","Expected application/json","The XML is well formed. This particular endpoint only consumes JSON. Change both Content-Type and the body."],
    accept:["406 Not Acceptable",null,"The body is valid. Accept requests XML back, but this endpoint can only produce JSON. Ask for application/json."]
  }[key];
  const request=`POST /orders HTTP/1.1
Host: shop.example
Content-Type: ${format}
Accept: ${accept}

${body}`;
  const response=`HTTP/1.1 ${status}`+(key==="accept"?"":(error?"":"\nLocation: /orders/42")+"\nContent-Type: application/json\n\n"+JSON.stringify(error?{error}:{id:42,totalCents:4000,status:"PENDING"},null,2));
  return snippet("Browser → shop",request)+snippet("Shop → browser",response,explanation);
}

function readOrCheckStock(key) {
  if(key==="json")return snippet("REST · JSON representation",`GET /orders/42 HTTP/1.1\nAccept: application/json\n\nHTTP/1.1 200 OK
Content-Type: application/json

{
  "id": 42,
  "productId": "NB-7",
  "quantity": 2
}`,"GET /orders/42 asks for one order. Switch to Read XML to see the same fields from this endpoint in another format.");
  if(key==="plain")return snippet("REST · XML representation",`GET /orders/42 HTTP/1.1\nAccept: application/xml\n\nHTTP/1.1 200 OK
Content-Type: application/xml

<order id="42">
  <productId>NB-7</productId>
  <quantity>2</quantity>
</order>`,"The client requested GET /orders/42 with Accept: application/xml from an API that supports it. There is no SOAP envelope.");
  const ns="http://www.w3.org/2003/05/soap-envelope";
  const body=key==="fault"?`<s:Fault>
      <s:Code><s:Value>s:Sender</s:Value></s:Code>
      <s:Reason>
        <s:Text xml:lang="en">Missing productId</s:Text>
      </s:Reason>
    </s:Fault>`:key==="result"?`<w:CheckStockResponse>
      <w:available>10</w:available>
    </w:CheckStockResponse>`:`<w:CheckStock>
      <w:productId>NB-7</w:productId>
    </w:CheckStock>`;
  const header=key==="fault"?"HTTP/1.1 400 Bad Request":key==="result"?"HTTP/1.1 200 OK":"POST /stock HTTP/1.1\nHost: warehouse.example";
  return snippet("Warehouse · SOAP 1.2",`${header}
Content-Type: application/soap+xml; charset=utf-8

<s:Envelope xmlns:s="${ns}"
            xmlns:w="urn:warehouse">
  <s:Body>
    ${body}
  </s:Body>
</s:Envelope>`,key==="fault"?"The partner rejected an incomplete request. Add the required field before resending.":key==="result"?"The response reports ten available notebooks. A stock check does not reserve them.":"The namespace and operation identify the handler. In a real integration read the partner’s WSDL for the address, binding and required headers.");
}

const requests=[
  ["Website",restCase,[["valid","Create order"],["invalid","Zero quantity"],["media","Send XML"],["accept","Ask for XML"]]],
  ["Formats",readOrCheckStock,[["json","Read JSON"],["plain","Read XML"]]],
  ["Warehouse",readOrCheckStock,[["request","SOAP request"],["result","Reply"],["fault","Fault"]]]
];
function message(key){
  const [,render]=requests.find(([, ,cases])=>cases.some(([value])=>value===key));
  return render(key);
}

function lab(){
  return `<p>Start with the order. Read it in two formats. Watch how the Accept header changes. Then ask the warehouse if the item is in stock.</p>
    ${requests.map(([label,,cases])=>`<div class="wb-cases" role="group" aria-label="${label}">
      <b>${label}</b>${cases.map(([key,title])=>`<button type="button" data-case="${key}" aria-pressed="${key==="valid"}">${title}</button>`).join("")}
    </div>`).join("")}
    <div class="wb-result" aria-live="polite">${message("valid")}</div>
    <small>Local examples with sample data and selected headers.</small>`;
}

function cartLab(){
  return `<div class="cart-demo">
    <p>Choose two notebooks. Compare what happens when stock is available and when another shopper buys the last one.</p>
    <div class="cart-item">
      <span class="cart-book" aria-hidden="true"></span>
      <span><strong>Blue notebook</strong><small>NB-7 · $20 each</small></span>
      <span class="cart-count"><button type="button" data-step="-1" aria-label="Remove one notebook">−</button>
        <output aria-label="Quantity">1</output>
        <button type="button" data-step="1" aria-label="Add one notebook">+</button></span>
    </div>
    <div class="cart-json"></div>
    <label><input type="checkbox" class="cart-fail"> Another shopper takes the last notebook after save()</label>
    <button type="button" class="cart-order">Place order</button>
    <div class="cart-outcome" role="status"></div>
    <small>Local simulation. Each attempt starts fresh. No purchase is made.</small>
  </div>`;
}
function connectCart(cart){
  let quantity=1;
  const stockGone=cart.querySelector(".cart-fail");
  const outcome=cart.querySelector(".cart-outcome");
  const order=cart.querySelector(".cart-order");
  const update=()=>{
    cart.querySelector("output").value=quantity;
    cart.querySelector('[data-step="-1"]').disabled=quantity===1;
    cart.querySelector('[data-step="1"]').disabled=quantity===10;
    order.textContent="Place order · $"+quantity*20;
    cart.querySelector(".cart-json").innerHTML=snippet("Angular → POST /orders",JSON.stringify({productId:"NB-7",quantity},null,2));
    outcome.replaceChildren();
  };
  for(const b of cart.querySelectorAll("[data-step]"))b.onclick=()=>{quantity+=Number(b.dataset.step);update();};
  stockGone.onchange=()=>outcome.replaceChildren();
  order.onclick=()=>{
    const failed=stockGone.checked;
    const result=failed?"ROLLBACK · No order stored":"COMMIT · Order 42 stored";
    const message=failed?"The reservation failed. The exception reached Spring, which undid the insert. This shop returns 409 Conflict.":"The shop reserved "+quantity+" of 10 notebooks. A fresh query sees order 42 and "+(10-quantity)+" notebooks left in stock.";
    const reply=failed?{error:"Out of stock"}:{id:42,totalCents:quantity*2000,status:"PENDING"};
    outcome.innerHTML=`<p><b>Inside the service</b>The controller accepts the quantity. The service checks the catalog and calls orders.save(order). The transaction is still open.</p>
      <p><b>${result}</b>${message}</p>
      ${snippet(failed?"409 Conflict":"201 Created",JSON.stringify(reply,null,2))}`;
  };
  update();
}

// Each choice changes one input in the same worked example.
const experiments={
  identity:["Sign in on a new device","Enter the password, then complete the second check.",[
    ["Password only","Password accepted","Waiting for a second factor","The shop still needs proof that you control the registered device."],
    ["Verify device","Both checks passed","Signed in","The shop creates a session so you can open your orders."]]],
  tokens:["Check an access token","This signed token expires at 10:15. The API checks it on each request, with no clock allowance.",[
    ["10:14","GET /orders/42","200 OK","The token is valid and permits reading this order."],
    ["10:15","GET /orders/42","401 Unauthorized","The token has expired. Obtain a new access token before retrying."],
    ["10:16 with new token","GET /orders/42","200 OK","The replacement token is valid until 10:31."]]],
  scale:["Route six requests","A load balancer takes turns sending requests to healthy copies of the shop.",[
    ["Two servers","A B A B A B","3 requests each","Both servers pass the health check."],
    ["B offline","A A A A A A","A handles all 6","The load balancer skips B. A now carries twice its usual load."],
    ["Add C and D","A C D A C D","2 requests each","B is still offline. The new servers share the work once healthy."]]],
  threads:["Borrow a database connection","Four request threads each need one connection at the same time.",[1,2,4].map(n=>[n===1?"1 connection":n+" connections",n+" running",(4-n)+" waiting","When a thread returns its connection, another can borrow it. The database still has to handle the work."])],
  sql:["Find order 42","The table stores 12, 19, 26, 42 and 58 in that order. Compare two ways to find a unique ID.",[
    ["Scan rows","12, 19, 26, 42","4 rows checked","The scan reads each row until it finds the ID."],
    ["Use B+ tree","Root boundary 30","Right leaf [42, 58]","42 is above 30. The index skips the left leaf. On a tiny table a scan may still be faster."]]],
  memory:["Restart the shop","The cart lives in application memory. The paid order was committed to durable storage.",[
    ["Before restart","RAM holds the cart","Disk holds order 42","The app can show both."],
    ["Restart process","Empty cart","Order 42 survives","The new process starts with a fresh heap. It can load the order from the database."]]],
  payment:["Retry a payment","The gateway charged $40 but the reply was lost. This gateway remembers completed requests by key.",[
    ["Reuse key A","A then A","$40 charged once","The gateway returns the first result for the same request. A is the idempotency key."],
    ["Send new key B","A then B","$80 charged in total","The gateway treats B as a separate payment. Check the original payment before starting another."]]],
  sagas:["Reserve the last notebook","The order service asks inventory to reserve a notebook before payment.",[
    ["Payment accepted","Stock reserved","Order confirmed","The reservation becomes a sale."],
    ["Payment declined","Release reservation","Order cancelled","The inventory service makes the notebook available again. This undo step is called compensation."]]],
  choices:["Swap one part of the shop","Keep the same POST /orders API. Choose which part to replace.",[
    ["UI framework","Angular to React","Same order JSON","Rewrite the screen and request code. The server can keep its contract."],
    ["Java web server","Tomcat to Jetty","Same Spring MVC controller","Change the server dependency and test configuration, filters and timeouts."]]],
  "angular-http":["Count network requests","Two views need the same order. Count requests made by Angular HttpClient.",[
    ["Create observable","No subscriptions","0 requests","Preparing http.get() describes the request. It has not run yet."],
    ["Subscribe twice","Two subscriptions","2 requests","Each subscription to the original observable starts a request."],
    ["Share response","One shared subscription","1 request","Subscribe once and pass the result to both views."]]],
  mvc:["Route a request","The controller accepts POST /orders with a positive quantity. Compare three requests.",[
    ["GET /orders","Method mismatch","405 Method Not Allowed","The path matches, but this controller only accepts POST."],
    ["POST quantity 0","Input validation fails","400 Bad Request","The web server accepted the request. Spring rejects the invalid input before the service runs."],
    ["POST quantity 2","Controller to service","201 Created","The service saves the order through the repository and the transaction commits."]]],
  jakarta:["Upgrade a servlet","Move a servlet from Tomcat 9 to a clean Tomcat 10.1 installation.",[
    ["Keep old import","javax.servlet.Filter","Missing servlet type","The newer web server supplies the Jakarta Servlet API. Old binaries need migration."],
    ["Migrate and rebuild","jakarta.servlet.Filter","Filter loads","Update the servlet dependency and compatible libraries together. Java SE packages like javax.sql stay unchanged."]]]
};

function result([,input,output,why]){
  return `<div class="demo-flow"><span>${esc(input)}</span>${icon("arrow")}<strong>${esc(output)}</strong></div><p>${esc(why)}</p>`;
}

export function workbook(id){
  let title,body;
  if(id==="checkout"){
    title="Place an order";
    body=cartLab();
  }else if(id==="rest"){
    title="Send an API request";
    body=lab();
  }else{
    const [name,intro,choices]=experiments[id];
    title=name;
    body=`<p>${esc(intro)}</p><div class="wb-cases" role="group" aria-label="${esc(name)}">
      ${choices.map(([label],i)=>`<button type="button" data-case="${i}" aria-pressed="${i===0}">${esc(label)}</button>`).join("")}
      </div><div class="wb-result" aria-live="polite">${result(choices[0])}</div>`;
  }
  return `<section class="wb-book" data-demo="${id}"><details class="wb">
    <summary><span><b>Example demo</b>${esc(title)}</span>${icon("chevron")}</summary>
    <div>${body}</div></details></section>`;
}

export function bindWorkbook(stage) {
  const book=stage.querySelector(".wb-book");
  if(!book)return;
  const cart=book.querySelector(".cart-demo");
  if(cart)connectCart(cart);
  book.onclick=async event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.hasAttribute("data-case")){
      const id=book.dataset.demo;
      for(const choice of book.querySelectorAll("[data-case]"))choice.setAttribute("aria-pressed",String(button===choice));
      const key=button.dataset.case;
      book.querySelector(".wb-result").innerHTML=id==="rest"?message(key):result(experiments[id][2][key]);
      return;
    }
    if(button.hasAttribute("data-copy-example")){
      const code=button.closest("figure").querySelector("code");
      try{
        await navigator.clipboard.writeText(code.textContent);
        button.textContent="Copied";
      }catch{
        const range=document.createRange();
        range.selectNodeContents(code);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        button.textContent="Selected";
      }
      setTimeout(()=>{button.innerHTML=icon("copy")+"Copy";},1800);
    }
  };
}
