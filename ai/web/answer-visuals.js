import { icon, escapeHtml as esc, parseCards } from "./render.js";
import { examples } from "./visual-examples.js";
import { practicalNotes } from "./practical-notes.js";

const directory = "knowledge/comparisons/checkout-stack.md";

// Pair actual source entries with examples. Matching arbitrary words in a paragraph
// could put an unrelated illustration in a mock interview or a follow-up.
function toolsIn(message) {
  if (message.done?.view !== "answer" || message.done.mock) return [];
  return (message.meta?.evidence || []).filter(note => note.path === directory && examples.has(note.question));
}

function shortExample(message) {
  const {done,meta,content}=message;
  if (done?.view!=="answer" || done.mock || done.answerMode!=="repository") return;
  const note=meta?.evidence?.[0];
  // Only augment the exact answer displayed. Related hits and other uses of
  // the same keyword (e.g. "token" in security and AI) are left alone.
  if (!note?.answer) return;
  const shown=note.kind==="term" ? content.replace(/^\*\*[^\n]+\*\*\n\n/,"") : content;
  if (shown.trim()!==note.answer.trim()) return;
  return practicalNotes.get(note.question);
}

// The tutor lists each guide's first concept in its overview. Use that same
// example here, even when the reader asked via a shortcut or a topic alias.
function overviewExample(message) {
  if (message.done?.view!=="overview" || message.done.mock) return;
  const block=message.content.match(/`{3}tmh-cards\n([\s\S]*?)`{3}/);
  if (!block) return;
  const first=parseCards(block[1])?.[0];
  if (first?.type!=="topic" || first.title!=="Core concepts") return;
  const name=first.items?.[0]?.label;
  return examples.has(name) ? name : undefined;
}

const arrow = () => `<span class="lv-arrow" aria-hidden="true">${icon("arrow")}</span>`;
function step([symbol,name,detail], index) {
  return `<div class="lv-step lv-color-${index}">
    <span class="lv-symbol">${icon(symbol)}</span>
    <div><b>${esc(name)}</b><span>${esc(detail)}</span></div>
  </div>`;
}

function stepsMarkup(example) {
  const cells=example.steps.map(step);
  if (example.kind === "fan") {
    return `<div class="lv-fan">${cells[0]}<div>${cells.slice(1).join("")}</div></div>`;
  }
  const wire='<span class="lv-wire" aria-hidden="true"><i></i></span>';
  return `<div class="lv-steps lv-${example.kind} lv-count-${cells.length}">${cells.join(example.kind==="flow" ? wire : "")}</div>`;
}

import { whenVisible } from "./autoplay.js";

// Use the actual step order. A comparison or a set of components has no
// implied direction, and the cache, deployment and join demos have controls.
function traceExample(figure) {
  const steps=[...figure.querySelectorAll(".lv-flow .lv-step")];
  if (steps.length < 2) return;
  const button=document.createElement("button");
  button.type="button";
  button.className="trace-replay";
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let index=-1, timer;
  function label() {
    const last=index===steps.length-1;
    const name=timer ? "Pause" : last ? "Replay flow" : reduced.matches ? (index<0?"Start flow":"Next step") :
      index<0 ? "Play flow" : "Resume";
    button.innerHTML=icon(timer?"pause":last?"refresh":"play")+name;
    button.title=figure.dataset.exampleFor;
  }
  function advance() {
    timer=undefined;
    if (index>=0) steps[index].classList.remove("tracing");
    index=(index+1)%steps.length;
    steps[index].classList.add("tracing");
    if (!reduced.matches && index<steps.length-1) {
      timer=setTimeout(()=>{
        if (figure.isConnected && figure.getClientRects().length && !document.hidden) advance();
        else { timer=undefined; label(); }
      },1750);
    }
    label();
  }
  let manual=false;
  whenVisible(figure,()=>{
    if(!manual && !timer && index<steps.length-1){
      advance();
      figure.classList.toggle("trace-playing",!!timer);
    }
  },()=>{
    clearTimeout(timer);
    timer=undefined;
    figure.classList.remove("trace-playing");
    label();
  });
  button.onclick=()=>{
    manual=!!timer || reduced.matches;
    if (timer) {
      clearTimeout(timer);
      timer=undefined;
      label();
    } else advance();
    figure.classList.toggle("trace-playing",!!timer);
  };
  label();
  figure.querySelector("figcaption").append(button);
}

// Each demonstration advances only when the reader asks. No timers, external
// requests, or actual changes to a cluster, cache, or database.
function demonstrate(figure,states,paint) {
  const footer=figure.querySelector(".lv-caption");
  footer.innerHTML='<span role="status" aria-live="polite" aria-atomic="true"></span><button type="button" class="lv-demo"></button>';
  const control=footer.querySelector("button");
  let index=0;
  function show() {
    const [description,action]=states[index];
    figure.dataset.frame=String(index);
    footer.querySelector("[role=status]").textContent=description;
    control.innerHTML=icon(index===states.length-1 ? "refresh" : "play")+esc(action);
    paint(index);
  }
  control.addEventListener("click",()=>{
    index=(index+1)%states.length;
    show();
  });
  show();
}

function imageLayers() {
  return `<svg viewBox="0 0 80 62" class="lv-drawing" aria-hidden="true">
    ${[2,1,0].map(i=>`<g transform="translate(0 ${i*10})" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
      <path d="M9 17v7l31 14 31-14v-7" fill="var(--lv-fill)"/>
      <path d="M9 17 40 3l31 14-31 14Z" fill="var(--lv-fill)"/>
      <path d="M40 31v7" opacity=".65"/>
    </g>`).join("")}
    <path d="m34 14-6 3 6 3m12-6 6 3-6 3m-4-8-4 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
function registry() {
  return `<svg viewBox="0 0 80 62" class="lv-drawing" aria-hidden="true">
    ${[0,1].map(i=>`<g transform="translate(0 ${i*23})" stroke="currentColor" stroke-width="1.8">
      <rect x="10" y="10" width="60" height="18" rx="5" fill="var(--lv-fill)"/>
      <path d="M20 19h16" stroke-linecap="round"/>
      <circle cx="52" cy="19" r="1.4" fill="currentColor"/><circle cx="60" cy="19" r="1.4" fill="currentColor"/>
    </g>`).join("")}
  </svg>`;
}
function pod(label, state) {
  return `<span class="lv-pod ${state}"><svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6">
    <path d="m16 2 13 7v14l-13 7L3 23V9Z" fill="var(--lv-fill)"/>
    ${state==="lost" ? '<path d="m11 11 10 10m0-10L11 21"/>' : '<path d="M3 9l13 7 13-7M16 16v14M10 5l13 7v5"/>'}
  </svg>${label}</span>`;
}
function deployment(figure,stage) {
  stage.innerHTML=`<div class="lv-deploy">
    <div class="lv-step lv-color-0">${imageLayers()}<div><b>Docker</b><span>Builds checkout:v2</span></div></div>
    ${arrow()}
    <div class="lv-step lv-color-1">${registry()}<div><b>Image registry</b><span>Stores the image</span></div></div>
    ${arrow()}
    <div class="lv-platform">
      <div><b>OpenShift</b><span>Routes + console</span></div>
      <div class="lv-cluster">
        <div><b>Kubernetes</b><span class="lv-total"></span></div>
        <div class="lv-pods"></div>
      </div>
    </div>
  </div>`;
  demonstrate(figure,[
    ["Each pod runs a copy of checkout. Kubernetes aims to keep three running.","Simulate a pod loss"],
    ["Pod B disappeared. Two pods are still running, one short of the target.","Show recovery"],
    ["Kubernetes created pod D from the same image. Docker didn’t need to rebuild it.","Reset example"]
  ],index=>{
    stage.querySelector(".lv-total").textContent=(index===1?2:3)+" of 3 ready";
    stage.querySelector(".lv-pods").innerHTML=pod("Pod A","")+
      [pod("Pod B",""),pod("B lost","lost"),pod("Pod D","new")][index]+pod("Pod C","");
  });
}

function redis(figure,stage) {
  demonstrate(figure,[
    ["The first lookup misses. The service reads the database and caches the product in Redis.","Request again"],
    ["The service finds the product in Redis. This read skips the database.","Reset example"]
  ],index=>{
    const steps=index ? [
      ["panel","Product page","Requests item 7 again"],["zap","Redis hit","Finds the cached name"],["check","Response","Notebook"]
    ] : [
      ["panel","Product page","Requests item 7"],["search","Redis miss","No cached value"],["database","Database","Returns “Notebook”"]
    ];
    stage.innerHTML=stepsMarkup({kind:"flow",steps});
  });
}

function joins(figure,stage) {
  function table(name,head,rows) {
    return `<div class="lv-table"><b>${name}</b><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  const customers=table("Customers",["ID","Name"],[[7,"Mira"],[8,"Ravi"]]);
  const orders=table("Orders",["Order","Customer"],[[42,7],[43,7]]);
  demonstrate(figure,[
    ["LEFT JOIN keeps Ravi. COUNT(o.id) counts only matching orders, so his total is zero.","Try INNER JOIN"],
    ["INNER JOIN drops Ravi before the count. Only Mira has matching orders.","Try LEFT JOIN"]
  ],index=>{
    const result=table(index?"INNER JOIN":"LEFT JOIN",["ID","Orders"],index?[[7,2]]:[[7,2],[8,0]]);
    stage.innerHTML=`<div class="lv-join">${customers}${icon("plus")}${orders}${arrow()}${result}</div>`;
  });
}

const simulations = new Map([
  ["Docker, Kubernetes, OpenShift",deployment],
  ["Redis",redis], ["SQL joins",joins], ["INNER JOIN and LEFT JOIN",joins]
]);

const mapLinks=new Map([
  ["JMS, IBM MQ, Solace",["jms","Compare the client libraries and brokers"]],
  ["RabbitMQ",["rabbit","Compare RabbitMQ with other brokers"]],
  ["EDA (event-driven architecture)",["eda","See which tools can carry events"]],
  ["Kafka",["kafka","Compare streams and message queues"]]
]);

export function exampleFigure(name) {
  const example=examples.get(name);
  if (!example) return null;
  const figure=document.createElement("figure");
  figure.className="lesson-visual";
  figure.dataset.exampleFor=name;
  figure.innerHTML=`<figcaption><span>Example</span>${esc(example.title)}</figcaption>
    <div class="lv-stage"></div><div class="lv-caption"></div>`;
  const stage=figure.querySelector(".lv-stage");
  const simulation=simulations.get(name);
  if (simulation) simulation(figure,stage);
  else {
    stage.innerHTML=stepsMarkup(example);
    figure.querySelector(".lv-caption").textContent=example.takeaway;
    traceExample(figure);
  }
  const link=mapLinks.get(name);
  if (link) {
    const anchor=document.createElement("a");
    anchor.className="lv-map-link";
    anchor.href="/?view=explorer&tool="+link[0];
    anchor.textContent=link[1];
    figure.append(anchor);
  }
  return figure;
}

// Keep a guide's worked example and code together. Diagrams clarify the shorter
// concepts, while the original example text remains available to screen readers.
export function illustrateConcept(body,name) {
  const quote=body.querySelector(":scope > blockquote");
  if (!quote || quote.querySelector("strong")?.textContent!=="Example") return;
  quote.classList.add("lv-practical");
  const example=examples.get(name);
  if (!example) return;
  if (name==="INNER JOIN and LEFT JOIN") {
    const figure=exampleFigure(name);
    quote.replaceWith(figure);
    figure.querySelector("figcaption").replaceChildren(quote);
    return;
  }
  const illustration=document.createElement("div");
  illustration.className="lv-inline";
  illustration.innerHTML=stepsMarkup(example);
  quote.before(illustration);
}

export function illustrateAnswer(body,message) {
  const overview=overviewExample(message);
  if (overview) body.querySelector(".topic-index,.card-grid")?.before(exampleFigure(overview));
  const evidence=message.meta?.evidence ?? [];
  if (message.done?.view!=="answer" || message.done.mock) return;
  const practical=shortExample(message);
  if (practical?.diagram) body.append(exampleFigure(practical.diagram));
  if (practical?.example) {
    const quote=document.createElement("blockquote");
    quote.className="lv-practical";
    const label=document.createElement("strong");
    label.textContent="Example";
    quote.append(label,practical.example);
    body.append(quote);
  }
  for (const note of toolsIn(message)) {
    const citation=body.querySelector(`.cite[data-n="${Number(note.n)}"]`);
    const paragraph=citation?.closest("p");
    if (paragraph) paragraph.after(exampleFigure(note.question));
  }
  if (evidence.length===1 && /^knowledge\/(?:cheat-sheets|guide-notes)\//.test(evidence[0].path)) {
    illustrateConcept(body,evidence[0].question);
  }
}

// The diagram's meaning survives Copy and Markdown download without exporting markup.
function exampleAsText(key) {
  const {title,steps,kind,takeaway}=examples.get(key);
  const labels=steps.map(([,name,detail])=>name+" — "+detail);
  const diagram=kind==="flow" ? labels.join(" → ") : labels.map(label=>"- "+label).join("\n");
  return "\n\n**Example · "+title+"**\n\n"+diagram+"\n\n"+takeaway;
}

export function answerWithExamples(message) {
  let text=message.content;
  const practical=shortExample(message);
  if (practical?.example) return text+"\n\n> **Example** "+practical.example;
  if (practical?.diagram) return text+exampleAsText(practical.diagram);
  const overview=overviewExample(message);
  if (overview) return text.replace(/\n\n(?=`{3}tmh-cards)/,()=>exampleAsText(overview)+"\n\n");
  for (const note of toolsIn(message)) {
    const marker="["+note.n+"]";
    text=text.replace(marker,()=>marker+exampleAsText(note.question));
  }
  return text;
}
