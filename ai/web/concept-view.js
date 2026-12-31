import {autoVideo} from "./autoplay.js";

const paths = {
  "socket-hook":["Payment provider","Webhook to server","WebSocket to screen"],
  "schedule-mail":["09:00 scheduler","Email queue","Delivery worker"],
  "typing":["Typing event","Chat service","Recipient screen"],
  "usernames":["Prefix “sam”","Search the index","Samir · Samantha"],
  "model-basics":["Question","Retrieve policy","Draft with evidence"],
  "browser-latency":["Request","90 ms response","800 ms render"],
  "redis-primary":["Cache miss","Read database","Refill cache"]
};
const clips = {inheritance:"One robot, two interfaces",loading:"Script timing",delegate:"Follow a click",matching:"One share, two buyers"};
export function showConcept(body,id) {
  const intro=body.querySelector(":scope > p");
  if (!intro) return;
  intro.classList.add("concept-intro");
  if (paths[id]) {
    const route=document.createElement("ol");
    route.className="concept-route";
    for (const text of paths[id]){
      const step=document.createElement("li");
      step.textContent=text;
      route.append(step);
    }
    intro.after(route);
  }
  if(!Object.hasOwn(clips,id))return;
  const player=document.createElement("div");
  player.className="concept-film";
  const src="/app/seminars/"+id;
  player.innerHTML='<video playsinline controls preload="metadata" aria-label="'+clips[id]+'" src="'+src+'.mp4"><track default kind="captions" label="English" srclang="en" src="'+src+'.vtt"></video>';
  intro.after(player);

  const video=player.firstElementChild;
  video.addEventListener("play",()=>{
    for(const other of body.closest(".fundamentals").querySelectorAll("video")) if(other!==video)other.pause();
  });
  autoVideo(video);
}

// Use the author's own example. Keep code and tables next to their explanation.
export function teachByExample(body){
  const example=body.querySelector(":scope > blockquote.lv-practical");
  if(!example)return;
  body.classList.add("worked-concept");
  const graphic=example.previousElementSibling?.matches(".lv-inline") && example.previousElementSibling;
  const first=body.firstElementChild;
  if(first===graphic || first===example)return;
  if(first.matches("ul") && first.children.length>=3) {
    first.before(...(graphic?[graphic,example]:[example]));
  }
  for(const list of body.querySelectorAll(":scope > ul")){
    if([...list.children].every(li=>li.firstElementChild?.matches("strong") && !li.querySelector("ul,ol")))list.classList.add("concept-points");
  }
}
