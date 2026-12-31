import { escapeHtml as esc, icon } from "./render.js";
import {mountPlayer} from "./video-player.js";
import { whenVisible } from "./autoplay.js";

// Each player owns a single timer. A manual step always pauses the animation.
function player(host, title, frames, content, draw) {
  const box = document.createElement("section");
  box.className = "fn-player";
  box.setAttribute("aria-label",title);
  box.innerHTML = `<header><strong>${icon("route")}${esc(title)}</strong>
    <button class="fn-run" type="button"></button></header>
    <div class="fn-stage">${content}</div>
    <div class="fn-explain" role="status" aria-atomic="true"></div>
    <footer><button type="button" aria-label="Previous step">${icon("back")}</button>
      <input type="range" min="0" value="0" aria-label="Animation step">
      <small></small><button type="button" aria-label="Next step">${icon("arrow")}</button></footer>`;
  host.append(box);
  const options=document.createElement("div");
  options.className="fn-rate";
  options.innerHTML='<button type="button">Reset</button><select aria-label="Playback speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>';
  box.append(options);
  options.firstElementChild.onclick=()=>show(0);
  const speed=options.lastElementChild;
  speed.onchange=()=>{if(timer){pause();tick()}};
  const run = box.querySelector(".fn-run");
  const slider = box.querySelector("input");
  const [previous,next] = box.querySelectorAll("footer button");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0, timer;
  function paint() {
    const last = index === frames.length - 1;
    const [label,explanation] = frames[index];
    const caption = box.querySelector(".fn-explain");
    caption.innerHTML = `<strong>${esc(label)}</strong> ${esc(explanation)}`;
    previous.disabled = index===0;
    next.disabled = last;
    slider.max = frames.length-1;
    slider.value = index;
    slider.setAttribute("aria-valuetext",label);
    box.querySelector("small").textContent = (index+1)+" / "+frames.length;
    run.innerHTML = timer ? icon("pause")+"Pause" : last ? icon("refresh")+"Replay" : icon("play")+(index?"Resume":"Play");
    draw(box,index,frames[index]);
  }
  function pause() {
    clearTimeout(timer);
    timer = undefined;
  }
  function show(i) {
    pause();
    index = i;
    paint();
  }
  function tick() {
    if (!box.isConnected) return pause();
    if (reduced.matches) return show(index);
    if (document.hidden || !box.getClientRects().length) return show(index);
    if (index===frames.length-1) return show(index);
    timer = setTimeout(()=>{ index++; tick(); },Math.max(2000,Math.min(2800,frames[index][1].length*28))/Number(speed.value));
    paint();
  }
  let manual=false;
  const stopForReducedMotion=()=>{ if(reduced.matches && timer) show(index); };
  reduced.addEventListener?.("change",stopForReducedMotion);
  box.addEventListener("fn-pause",()=>{ if (timer) show(index); });
  box.addEventListener("click",e=>{
    if(e.target.closest("button"))manual=!run.contains(e.target) || !!timer;
  },true);
  slider.addEventListener("input",()=>{manual=true;});
  whenVisible(box,()=>{
    if(!manual && !timer && index<frames.length-1){ pauseOthers(box); tick(); }
  },()=>{ if(timer)show(index); });
  run.onclick = ()=>{
    if (timer) return show(index);
    if (reduced.matches) {
      manual=true;
      if (index===frames.length-1) index=0;
      else index++;
      paint();
      draw(box,index,frames[index]);
      return;
    }
    pauseOthers(box);
    if (index===frames.length-1) index=0;
    tick();
  };
  previous.onclick = ()=>show(Math.max(0,index-1));
  next.onclick = ()=>show(Math.min(frames.length-1,index+1));
  slider.oninput = ()=>show(Number(slider.value));
  box.querySelectorAll("[data-frame]").forEach(button=>button.onclick=()=>show(Number(button.dataset.frame)));
  box.closest("details")?.addEventListener("toggle",e=>{ if (!e.target.open) show(index); });
  paint();
  return {box, reset(newFrames) {frames=newFrames; show(0);}};
}

const trip = [
  ["Click","Angular handles the click. Subscribing to its API client sends a request for order 42.",0,"GET /api/orders/42"],
  ["API request","The browser sends the request over HTTP. A proxy forwards it to the application server.",1,"API → :8080"],
  ["Web server","A Java web server, such as Tomcat or Jetty, accepts the request. Security filters run first.",2,"GET • request thread"],
  ["Handler","Spring finds the controller. The service checks access and asks the repository for the order.",3,"findById(42)"],
  ["Query","Hibernate can use JDBC to borrow a connection and bind the ID to a query parameter.",4,"WHERE id = ?  •  42"],
  ["Database","The database chooses a plan, finds a row and returns the selected columns.",5,"42   |   PAID   |   40"],
  ["Mapping","The driver exposes the row. Hibernate maps it to a Java object. The connection can go back to the pool.",4,"Order(42, PAID, 40)"],
  ["Response","The service returns the result. Spring converts the response object to JSON.",3,'{"id":42,"total":40}'],
  ["Send","The servlet finishes and the web server sends the response through the proxy.",2,"200 OK"],
  ["Callback","The browser receives the response. Angular passes the parsed result to the subscriber.",1,"next(order)"],
  ["Paint","The component updates a signal. Angular refreshes the view and the browser paints the total.",0,"Order #42  ·  $40"]
];
const stations = [["hexagon","Angular"],["globe","API"],["server","Web server"],["leaf","Spring"],["plug","JDBC"],["database","SQL"]];

export function requestAnimation(host) {
  const nodes = stations.map(([symbol,name],i)=>`<button data-frame="${i}" type="button">
    ${icon(symbol)}<span>${name}</span></button>`).join("");
  const arrows = stations.slice(1).map((_,i)=>`<b aria-hidden="true" style="--slot:${i+1}"></b>`).join("");
  const view = player(host,"Order #42 · Request flow",trip,`<div class="fn-rail">${nodes}${arrows}<i></i></div><div class="fn-payload"></div>`,
    (box,i,[,,position,data])=>{
      const rail = box.querySelector(".fn-rail");
      rail.style.setProperty("--station",position);
      rail.classList.toggle("returning",i>5);
      rail.querySelectorAll("button").forEach((node,j)=>node.setAttribute("aria-pressed",j===position));
      const output = box.querySelector(".fn-payload");
      output.innerHTML = `<span>${i===10?"Screen":i>5?"Response":"Request"}</span><code>${esc(data)}</code>`;
    });
  view.box.querySelector("header").insertAdjacentHTML("beforeend",
    `<a href="/app/angular-to-sql.gif" download="angular-to-sql.gif" title="Download workflow GIF" aria-label="Download workflow GIF">${icon("download")}<span>GIF</span></a>`);
}

// A deliberately small B+ tree. Each leaf has room for three keys.
function tree(host) {
  /** @type {number | "split"} */
  let query = 42;
  const groups = [[8,12,19],[36,42,50],[66,78,90]];
  function scenario() {
    if (query==="split") return [
      ["Insert 45","The separators 36 and 66 route 45 to the middle leaf."],
      ["Full page","The leaf holds three keys. Adding 45 would exceed its capacity."],
      ["Split","Distribute the four sorted keys between two leaves and link their neighbors."],
      ["Update parent","Copy 45 up as a separator. A search for 45 can now go directly to its new page."]
    ];
    const page = query<36 ? 0 : query<66 ? 1 : 2;
    return [
      ["Root","Compare "+query+" with the separators. Each tells us where the next child begins."],
      ["Choose a page","Follow the pointer to leaf "+(page+1)+". The other leaves can be skipped."],
      ["Found "+query,"The leaf entry points to the row in this example. Two index pages visited. A table lookup may still be needed."]
    ];
  }
  const controls = [12,42,78,"split"].map(k=>`<button type="button" data-query="${k}">${k==="split"?"Insert 45":"Find "+k}</button>`).join("");
  const view = player(host,"Inside a B+ tree",scenario(),`<div class="fn-options">${controls}</div><div class="fn-tree"></div>`,(box,i)=>{
    const split = query==="split";
    const pages = split && i>=2 ? [groups[0],[36,42],[45,50],groups[2]] : groups;
    const target = split ? i===3?2:1 : query<36?0:query<66?1:2;
    const branches = pages.map((_,j)=>`<path d="M 50 0 L ${(j+.5)*100/pages.length} 40" class="${i && j===target?"chosen":""}" />`).join("");
    box.querySelectorAll("[data-query]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.query===String(query)));
    box.querySelector(".fn-tree").innerHTML = `<div class="fn-root">${i===3?"36  |  45  |  66":"36  |  66"}</div>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${branches}</svg>
      <div class="fn-leaves">${pages.map((keys,j)=>`<div class="${i && (j===target||(split&&i===2&&j===2))?"chosen":""}">
        ${keys.map(k=>`<span class="${i>=2&&k===(split?45:query)?"hit":""}">${k}</span>`).join("")}</div>`).join("")}</div>`;
  });
  view.box.querySelectorAll("[data-query]").forEach(b=>b.onclick=()=>{
    query = Number(b.dataset.query) || "split";
    view.reset(scenario());
    view.box.querySelector(".fn-run").click();
  });
}

const experiments = {
  servers:["A static file and a Java request",["Browser","Web server","Java web server"],[
    ["Static file","The browser requests a file available to the web server.","GET /app.js","Read file","Idle"],
    ["Deliver","The web server can send that file back directly.","app.js","200 OK","Idle"],
    ["API route","A web server forwards the request for order 42 to a Java web server, such as Tomcat or Jetty.","GET /api/…","Proxy →","Servlet"],
    ["Return","The application response comes back through the proxy.","Order 42","← JSON","200 OK"]
  ]],
  main:["Launch Hello red blue",["Launcher","args","Output"],[
    ["Choose","The launcher loads the Hello class and finds the main method.","java Hello","—","—"],
    ["Pass","The two words after the class name become array entries.","main","red, blue","—"],
    ["Print","The method prints the number of arguments.","Running","length","2"]
  ]],
  defaults:["Two different calls",["Caller","Method","Result"],[
    ["Default","A Receipt implementation can inherit the default format.","invoice","format()","PDF"],
    ["Override","A different implementation can provide its own format.","webBill","format()","HTML"],
    ["Static","Call the helper on the interface itself. No invoice is needed.","Receipt","label()","Receipt"]
  ]],
  race:["Two shoppers, one counter",["Request A","Shared count","Request B"],[
    ["Start","Two requests need to increment the same number.","—","7","—"],
    ["Read","Both requests see 7 before either can write.","7","7","7"],
    ["Compute","Each adds 1 to its own copy.","8","7","8"],
    ["Write A","A stores 8. B still holds its old calculation.","done","8","8"],
    ["Write B","B stores 8 too. One increment was lost. The expected result was 9.","done","8","done"]
  ]],
  streams:["Follow one value at a time",["Source","Filter > 10","Map × 2"],[
    ["Build","Nothing is read until findFirst asks for a result.","3, 12, 18","—","—"],
    ["Reject","3 fails the filter. The mapper never sees it.","3","skip","—"],
    ["Keep","12 is greater than 10.","12","pass","—"],
    ["Stop","The first matching value becomes 24. No need to read 18.","12","pass","24"]
  ]],
  "event-loop":["While a request waits",["Browser JS","MVC worker","WebFlux loop"],[
    ["Start","Each column shows one example thread beginning an I/O task.","fetch()","JDBC","Async I/O"],
    ["Wait","The JavaScript and WebFlux examples yield. The synchronous JDBC worker waits.","Free","Waiting","Free"],
    ["Other work","Another click or request can run. MVC can use a different worker.","Click B","Waiting","Request B"],
    ["Finish","Once data arrives, the app can resume processing.","Callback","Returns","Callback"]
  ]],
  "sql-order":["Watch the rows change",["Input","Operation","Output"],[
    ["FROM","Customers A, B and C placed five orders. One is unpaid.","orders","Read","5 rows"],
    ["WHERE","Keep only paid orders. A has 60 and 50, B has 40, C has 120.","5 rows","Paid","4 rows"],
    ["GROUP BY","Combine orders by customer and sum the amounts.","4 rows","SUM","A 110 · B 40 · C 120"],
    ["HAVING","Keep groups worth at least 100.","3 groups","≥ 100","A 110 · C 120"],
    ["SELECT","Project the requested columns.","Groups","Name sum","ID, spent"],
    ["ORDER BY","Put the highest spend first.","A, C","DESC","C 120 · A 110"],
    ["LIMIT","The limit is three. Only two customers qualified.","2 rows","First 3","C, A"]
  ]],
  beans:["Construct the dependency chain",["Repository","Service","Controller"],[
    ["Definitions","Spring knows which classes and dependencies it needs.","Recipe","Recipe","Recipe"],
    ["First dependency","Resolve the repository before calling the service constructor.","Ready","Waiting","Waiting"],
    ["Inject","Pass the repository into the service. Initialization and proxy creation can follow.","Ready","Ready","Waiting"],
    ["Inject again","The controller can now receive the service.","Ready","Ready","Ready"]
  ]],
  memory:["Where the value lives",["Stack","Heap","Database"],[
    ["Call","The method begins with its own frame.","load(42)","—","Row 42"],
    ["Read","A reference in this frame points to an object on the heap.","order →","Order 42","Row 42"],
    ["Return","The frame disappears. Assume no other references remain.","—","Unreachable","Row 42"],
    ["Collect","A later collection can reclaim the object. The saved row remains.","—","Free","Row 42"]
  ]],
  virtual:["One carrier, two virtual threads",["Task A","Carrier","Task B"],[
    ["Run A","The JVM mounts A on a platform thread.","Running","A","Ready"],
    ["A waits","A reaches a supported blocking operation and unmounts.","Waiting","Free","Ready"],
    ["Reuse","B can run on the carrier while A waits.","Waiting","B","Running"],
    ["Resume","B finishes. When A is ready, the JVM can mount it again.","Running","A","Done"]
  ]]
};

const films = {
  "boot-start":["spring-start","How Spring builds the object chain"],
  concurrency:["cpu-time","One CPU core and two CPU cores"],
  docker:["image-layers","From a Java runtime to a running container"],
  collections:["array-growth","How ArrayList grows"],
  pages:["index-pages","A scan compared with an index lookup"],
  git:["git-snapshots","From a local edit to a shared commit"]
};

function pauseOthers(current) {
  const root=current.closest(".fundamentals");
  for (const el of root.querySelectorAll(".fn-player,video")) {
    if (el===current) continue;
    if (el.tagName==="VIDEO") el.pause();
    else el.dispatchEvent(new Event("fn-pause"));
  }
}

// Native controls cover the two lines of captions when paused on a phone.
function film(host,file,title) {
  host.className = "fn-film";
  host.innerHTML = `<div>${esc(title)} <small>12s</small></div>
    <video muted playsinline preload="metadata" src="/app/${file}.mp4" width="1080" height="760"
      aria-label="${esc(title)}. Silent animation with captions."></video>`;
  const video=host.querySelector("video");
  video.addEventListener("play",()=>pauseOthers(video));
  mountPlayer(video);
}

export function illustrateNote(body,id) {
  const host = document.createElement("div");
  body.querySelector("p")?.after(host);
  const list = body.querySelector(":scope > ol");
  if (id==="tuning") {
    const frames=[
      ["Baseline","One sample checkout takes 800 ms. Where does the time go?",40,160,600],
      ["Trace","The query alone takes 600 ms. The app also waits 160 ms for a connection. A bigger Java heap may have little effect.",40,160,600],
      ["Inspect","The query plan shows a full scan for a single order number. Try an index on that column and repeat the same load.",40,160,600],
      ["Measure again","In this example the indexed query takes 30 ms. Connections return sooner, so the pool wait drops too. Check p95 and errors across the full run.",40,10,30]
    ];
    const labels=["Java work","Pool wait","SQL query"];
    const bars=labels.map(name=>`<label>${name}<meter min="0" max="800"></meter><span></span></label>`).join("");
    return player(host,"Where did 800 ms go?",frames,
      `<div class="fn-latency">${bars}<strong></strong></div>`,(box,index,frame)=>{
        const chart=box.querySelector(".fn-latency");
        chart.querySelectorAll("meter").forEach((meter,i)=>{
          meter.value=frame[i+2];
          meter.nextElementSibling.textContent=meter.value+" ms";
          meter.parentElement.classList.toggle("fn-slow",index===1&&i===2);
        });
        chart.querySelector("strong").textContent="Sample request · "+(frame[2]+frame[3]+frame[4])+" ms";
      });
  }
  if (films[id]) {
    const [file,title] = films[id];
    film(host,...films[id]);
    // Keep startup and disk operations step-by-step as well as their short visual examples.
    if (!["boot-start","pages"].includes(id)) return;
    const more=document.createElement("div");
    list.before(more);
    return sequence(more,list);
  }
  if (id==="btree") return tree(host);
  const demo = experiments[id];
  if (demo) {
    const [title,columns,frames] = demo;
    if (list) {
      const more=document.createElement("details");
      more.className="fn-steps";
      more.innerHTML="<summary>Read all steps</summary>";
      list.replaceWith(more);
      more.append(list);
    }
    player(host,title,frames,`<div class="fn-cells">${columns.map(label=>`<div><span>${esc(label)}</span><strong></strong></div>`).join("")}</div>`,
      (box,i,frame)=>box.querySelectorAll(".fn-cells strong").forEach((el,j)=>{
        const changed = el.textContent!==frame[j+2];
        el.textContent = frame[j+2];
        el.parentElement.classList.toggle("changed",changed||!i);
      }));
    return;
  }
  host.remove();
}

function sequence(host,list) {
  if (!list) return host.remove();
  const steps = [...list.children].map(li=>[li.querySelector("strong")?.textContent,li.textContent.split(" — ").slice(1).join(" — ")]);
  if (!steps.every(([name,body])=>name&&body)) return host.remove();
  // Reuse the authored sequence for both the caption and the progress diagram.
  const stops = steps.map(([name],i)=>`<button type="button" data-frame="${i}"><i>${i+1}</i>${esc(name)}</button>`).join("");
  list.remove();
  player(host,"Step by step",steps,`<div class="fn-chain">${stops}</div>`,(box,i)=>{
    box.querySelectorAll("[data-frame]").forEach((button,j)=>{
      button.setAttribute("aria-pressed",j===i);
      button.classList.toggle("done",j<i);
    });
  });
}
