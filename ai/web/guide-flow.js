import {escapeHtml as esc, icon} from "./render.js";
import {flowArt} from "./flow-art.js";
import {stories} from "./guide-stories.js";
import {mountPlayer} from "./video-player.js";
import { whenVisible } from "./autoplay.js";

const films = {
  dsa: ["binary-search","Find 7 by eliminating half the list"],
  javascript: ["event-loop","See why the console prints A, B, C, D",
    `const log = console.log;
log("A");
setTimeout(() => log("D"), 0);
Promise.resolve()
  .then(() => log("C"));
log("B");`],
  "database/sql": ["left-join","Watch how a left join keeps a customer with zero orders",
    `SELECT c.name, COUNT(o.id)
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
GROUP BY c.id, c.name;`]
};

function fork([question, yes, no]) {
  return `<div class="flow-decision">
    <strong>${esc(question)}</strong>
    <div><span>Yes</span>${icon("arrow")}${esc(yes)}</div>
    <div><span>No</span>${icon("arrow")}${esc(no)}</div>
  </div>`;
}

export function guideFlow(id) {
  const {title,frames,tip,decision} = stories[id];
  const film = films[id];
  return `<section aria-label="${esc(title)}" class="flow-card" style="--stages:${frames.length}">
    <div class="flow-heading">
      <strong>${icon("route")}${esc(title)}</strong>
      <button type="button" class="flow-play">${icon("play")}Play flow</button>
    </div>
    <ol class="request-flow">
      ${frames.map(([art, name, value],i)=>`<li style="--order:${i}">
        <button type="button" class="flow-point" aria-pressed="${i===0}" data-frame="${i}">
          ${flowArt(art)}
          <span><strong>${esc(name)}</strong><small>${esc(value)}</small></span>
        </button>
        ${i<frames.length-1 ? '<span class="flow-wire" aria-hidden="true"><i></i></span>' : ""}
      </li>`).join("")}
    </ol>
    <div class="flow-caption">
      <span class="flow-index" aria-hidden="true">1 / ${frames.length}</span>
      <span class="flow-line" role="status" aria-atomic="true">${esc(frames[0][3])}</span>
      <div class="flow-controls">
        <button type="button" aria-label="Previous step" disabled>${icon("back")}</button>
        <button type="button" aria-label="Next step">${icon("arrow")}</button>
      </div>
    </div>
    ${id==="map"?`<a class="plain-link map-film" href="?view=seminars&amp;film=checkout&amp;part=1">Watch this step in the course</a>`:""}
    <details class="flow-tip">
      <summary>${icon("sparkles")}${esc(tip[0])}${film ? `<span class="flow-film-label">${icon("play")}12s video</span>`:""}${icon("chevron")}</summary>
      ${decision ? fork(decision) : ""}
      <p>${esc(tip[1])}</p>
      ${id==="spring"?`<button class="subject" data-page="sql">See how SQL transactions work</button>`:""}
      ${id === "under-the-hood" ? `<div><button class="subject" data-animation>Play animation</button>
        <div id="memory" hidden></div></div>
        <p class="fine-print">M17 · CC0 · <a href="https://commons.wikimedia.org/wiki/File:Animation_of_the_Naive_Mark_and_Sweep_Garbage_Collector_Algorithm.gif" target="_blank" rel="noopener">Wikimedia Commons</a></p>` : ""}
      ${film?.[2] ? `<pre class="film-input"><code>${esc(film[2])}</code></pre>`:""}
      ${film ? `<video controls playsinline muted preload="metadata" width="1080" height="760"
        aria-label="${esc(film[1])}" data-film="/app/${film[0]}.mp4"></video>`:""}
    </details>
  </section>`;
}

// Reading a tip or inspecting a step takes control away from the timer.
export function bindFlow(root) {
  const flow = root.querySelector(".flow-card");
  const {title,frames} = stories[root.dataset.guide];
  const points = [...flow.querySelectorAll(".flow-point")];
  const play = flow.querySelector(".flow-play");
  const [prev,next] = flow.querySelectorAll(".flow-controls button");
  const tip = flow.querySelector(".flow-tip");
  const video = tip.querySelector("video");
  if(video) mountPlayer(video);
  const animation = tip.querySelector("[data-animation]");
  if(animation) {
    const holder = tip.querySelector("#memory");
    let stopped=false;
    const display=show=>{
      holder.hidden=!show;
      holder.innerHTML=show?'<img src="/visuals/under-the-hood/mark-and-sweep-gc.gif" alt="Reachable objects are marked and the rest are reclaimed.">':"";
      animation.textContent=show?"Stop animation":"Play animation";
    };
    whenVisible(animation.parentElement,()=>{ if(!stopped && tip.open)display(true); },()=>display(false));
    animation.onclick=()=>{ stopped=!holder.hidden; display(!stopped); };
  }
  let manual=false;
  let index = 0;
  let timer;
  const last = frames.length-1;

  function label() {
    const end = index === last;
    play.innerHTML = timer ? icon("pause")+"Pause" : end ? icon("refresh")+"Replay" :
      icon("play") + (index ? "Resume" : "Play flow");
  }

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    flow.classList.remove("is-playing");
    label();
  }

  function show(i) {
    const from = index;
    index = i;
    for (const [n,point] of points.entries()) {
      point.setAttribute("aria-pressed",String(n===i));
    }
    flow.classList.add("inspected");
    flow.querySelector(".flow-index").textContent = (i+1)+" / "+frames.length;
    const line = flow.querySelector(".flow-line");
    line.textContent = frames[i][3];
    const chapter = flow.querySelector(".map-film");
    if(chapter) {
      chapter.href = "?view=seminars&film=checkout&part="+[1,6,8,11,13][i];
      chapter.textContent = i===4 ? "Watch the receipt flow" : "Watch this step in the course";
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      line.animate([{opacity:.3,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],{duration:200});
      if (i===from+1) {
        const wire = points[from].nextElementSibling;
        wire.classList.remove("carry");
        void wire.offsetWidth;
        wire.classList.add("carry");
      }
    }
    prev.disabled = i===0;
    next.disabled = i===last;
    label();
  }

  function select(i) {
    manual=true;
    stop();
    show(i);
  }
  for (const [i,point] of points.entries()) {
    point.onclick = () => select(i);
    point.onkeydown = event => {
      const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];
      if (!delta) return;
      event.preventDefault();
      const nextIndex = Math.min(last,Math.max(0,i+delta));
      select(nextIndex);
      points[nextIndex].focus();
    };
  }
  prev.onclick = () => select(index-1);
  next.onclick = () => select(index+1);
  tip.ontoggle = () => {
    if (tip.open) {
      stop();
      if (video && !video.src) video.src = video.dataset.film;
    }
  };
  function schedule() {
    if (index === last) return stop();
    const delay = Math.max(3200,frames[index][3].split(/\s+/).length*300);
    timer = setTimeout(() => {
      if (!flow.isConnected || flow.hidden || document.hidden) return stop();
      const box = flow.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return stop();
      show(index+1);
      schedule();
    },delay);
    label();
  }
  function start() {
    tip.open = false;
    if (index === last) show(0);
    flow.classList.add("is-playing","inspected");
    schedule();
  }
  whenVisible(flow,()=>{
    if (!manual && !timer && index!==last && !tip.open && !beforeSearch) start();
  },stop);
  play.onclick = () => {
    manual=!!timer;
    if(timer)stop();
    else start();
  };
  let beforeSearch;
  if(root.dataset.guide==='map') {
    const step = history.state?.mapStep;
    if(Number.isInteger(step) && step>=0 && step<=last) select(step);
    flow.querySelector('.map-film').addEventListener('click',()=>history.replaceState({...history.state,mapStep:index},''));
  }
  return function filterFlow(query) {
    if (!query) {
      flow.hidden = false;
      if (beforeSearch) {
        select(beforeSearch.index);
        tip.open = beforeSearch.tip;
        beforeSearch = null;
      }
      return false;
    }
    beforeSearch ??= {index,tip:tip.open};
    stop();
    video?.pause();
    const hit = frames.findIndex(([,name,value,description])=>
      [name,value,description].some(text=>text.toLowerCase().includes(query)));
    const inTip = tip.textContent.toLowerCase().includes(query);
    flow.hidden = hit===-1 && !inTip && !title.toLowerCase().includes(query);
    if (!flow.hidden) {
      if (hit!==-1) show(hit);
      tip.open = inTip && hit===-1;
    }
    return !flow.hidden;
  };
}
