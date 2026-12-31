// Share one observer. Retain only visible elements when switching pages.
const actions = new WeakMap();
const visible = new Set();
const observer = new IntersectionObserver(entries=>{
  for(const {target,intersectionRatio} of entries) {
    const action=actions.get(target);
    if(!action)continue;
    const show=intersectionRatio>=.25 && target.isConnected;
    if(show===visible.has(target))continue;
    if(show)visible.add(target);
    else visible.delete(target);
    action(show && !document.hidden);
    if(!target.isConnected)observer.unobserve(target);
  }
},{threshold:[0,.25]});
document.addEventListener("visibilitychange",()=>{
  for(const target of visible)actions.get(target)(!document.hidden && target.isConnected);
});

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
reduced.addEventListener("change",()=>{
  for(const target of visible) actions.get(target)(!document.hidden && target.isConnected);
});
export function whenVisible(element,start,stop,{motion=true}={}) {

  actions.set(element,shown=>{
    if(!shown || (motion && reduced.matches))stop();
    else start();
  });
  observer.observe(element);
}

// Try audio first for narrated films. A fresh browser may only allow muted
// playback until a user gesture. Native pause and mute choices take precedence.
export function autoVideo(video,onBlocked) {
  let manualPause=false, shown=false, pausedByPage=false;
  video.addEventListener("pause",()=>{
    if(!pausedByPage && !video.ended && shown && !video.seeking)manualPause=true;
    pausedByPage=false;
  });
  video.addEventListener("play",()=>{ manualPause=false; });
  whenVisible(video,async()=>{
    shown=true;
    if(manualPause || video.ended || !video.paused)return;
    if(video.dataset.film && !video.hasAttribute("src"))video.src=video.dataset.film;
    try { await video.play(); }
    catch(error) {
      if(!shown || error.name!=="NotAllowedError" || video.muted)return;
      video.muted=true;
      onBlocked?.();
      try { await video.play(); } catch { /* Native controls remain available. */ }
    }
  },()=>{
    shown=false;
    if(!video.paused){pausedByPage=true;video.pause();}
  },{motion:false});
}
