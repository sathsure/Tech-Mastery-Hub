import {escapeHtml as esc,icon} from "./render.js";
import {decisions,alternatives} from "./syllabus.js";
import {notes,sourceFor} from "./chapter-notes.js";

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

function tradeoffs(id){
  const [,gain,cost,pro,con]=decisions[id];
  return `<div class="wb-pair">
    <div><small>Advantage</small><strong>${esc(gain)}</strong><p>${esc(pro)}</p></div>
    <div><small>Disadvantage</small><strong>${esc(cost)}</strong><p>${esc(con)}</p></div>
  </div><p><b>When to reconsider</b>${esc(alternatives[id])}</p>`;
}

function apiChoices(){
  return `<h4>1 · How do we ask for something?</h4>
    <div class="wb-pair">
      <div><strong>REST · Design style</strong><p>Read an order with <code>GET /orders/42</code>. Standard HTTP methods and caching rules work well for web clients. Teams still need to agree on field meanings and errors.</p></div>
      <div><strong>SOAP · Messaging protocol</strong><p>Send a <code>CheckStock</code> operation inside an XML envelope. Tools can generate client code from the service description (WSDL). Both sides must match the message rules, version and namespaces.</p></div>
    </div>
    <h4>2 · How do we write the data?</h4>
    <div class="wb-pair">
      <div><strong>JSON · Fields and values</strong><code>{"quantity": 2}</code><p>Browsers can read it with built-in JavaScript tools. Dates and units still need agreed conventions.</p></div>
      <div><strong>XML · Tags and attributes</strong><code>&lt;quantity&gt;2&lt;/quantity&gt;</code><p>A shared schema can check the structure of a document. Tags take more space and namespaces need care.</p></div>
    </div>
    <p>A REST endpoint can offer JSON, XML or both. SOAP requires XML. A plain XML file can stand on its own.</p>`;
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

export function workbook(id){
  const data=notes[id];
  const api=id==="rest";
  const sections=api?[data,notes.soap]:[data];
  const versions=[...new Set(sections.flatMap(d=>d.deps))];
  const paragraphs=field=>sections.map(d=>`<p>${esc(d[field])}</p>`).join("");
  const section=(label,body,open=false)=>`<details class="wb" ${open?"open":""}><summary>${label} ${icon("chevron")}</summary><div>${body}</div></details>`;
  const cart=id==="checkout";
  const example=cart?cartLab():data.sample?snippet(...data.sample):lab();
  return `<section class="wb-book">
    <p class="wb-idea">${esc(data.idea)}</p>
    ${api?section("REST, SOAP, JSON and XML compared",apiChoices(),true):""}
    ${cart?section("Try the cart and inspect the JSON",example,true):""}
    ${section(decisions[id][0],tradeoffs(id),!api&&!cart)}
    ${cart?"":section(data.sample?"Worked example":"Explore the messages",example,api)}
    ${section("What changed and why",sections.map((d,i)=>`${api?`<h4>${i?"Warehouse":"Website"}</h4>`:""}<p><b>Before</b>${esc(d.change[0])}</p><p><b>Today</b>${esc(d.change[1])}</p>`).join(""))}
    ${section("Dependencies and versions",`${paragraphs("packages")}
      <div class="wb-versions">${versions.map(key=>{const [version,url]=sourceFor(key);return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(version)}${icon("external")}</a>`;}).join("")}</div>
      <small>Reference versions checked 27 Dec 2026. Follow each link for updates. For Spring Boot, use its managed dependency versions together.</small>`)}
    ${section("What can go wrong?",paragraphs("trap"))}
    <details class="wb wb-check"><summary>${esc(data.watch)} ${icon("chevron")}</summary><div><p>${esc(data.answer)}</p></div></details>
  </section>`;
}

export function bindWorkbook(stage) {
  const book=stage.querySelector(".wb-book");
  const cart=book.querySelector(".cart-demo");
  if(cart)connectCart(cart);
  book.onclick=async event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.dataset.case){
      for(const b of book.querySelectorAll("[data-case]")) b.setAttribute("aria-pressed",String(b===button));
      book.querySelector(".wb-result").innerHTML=message(button.dataset.case);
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
