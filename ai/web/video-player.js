import {icon} from "./render.js";
import {autoVideo} from "./autoplay.js";

let muted=false, showCaptions=true;
try { muted=localStorage.getItem("tmh.seminars.muted")==="yes"; } catch {}

const speaker=silent=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 9h4l5-4v14l-5-4H3z"/>
  <path d="${silent?"M17 10l5 5m-5 0 5-5":"M16 8q4 4 0 8 M19 5q7 7 0 14"}"/>
</svg>`;
const clock=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
function label(button,name){
  button.title=name;
  button.setAttribute("aria-label",name);
}

// Both types of film share one set of keyboard and pointer controls. Silent
// diagram clips have permanent labels and no audio stream to mute.
export function mountPlayer(video,{cues,download,autoplay=true,narrated=!!cues}={}){
  const player=document.createElement("div");
  player.className="lesson-video"+(narrated?" narrated":" silent")+(narrated&&!cues?" embedded-captions":"");
  player.innerHTML=`<div class="media-frame">
    <div class="media-overlay">
      ${cues?'<div class="sv-caption" lang="en"></div>':""}
      <div class="media-bar" role="group" aria-label="Playback controls">
        <button type="button" class="fn-film-toggle"></button>
        <span class="media-time"></span>
        <input type="range" min="0" max="12" value="0" step="0.1" aria-label="Video position" class="media-seek">
        ${narrated?`<div class="media-volume">
          <button type="button" class="sv-sound"></button>
          <input type="range" aria-label="Volume" min="0" max="1" step="0.05">
        </div>`:""}
        ${cues?'<button type="button" class="sv-cc" aria-label="English captions" title="English captions">CC</button>':""}
        ${download?`<a class="media-download" href="${download}" download aria-label="Download video" title="Download video">${icon("download")}</a>`:""}
        <button type="button" class="fn-film-expand">${icon("expand")}</button>
      </div>
    </div>
  </div>`;
  video.before(player);
  player.firstElementChild.prepend(video);
  const find=s=>player.querySelector(s);
  const toggle=find(".fn-film-toggle"), full=find(".fn-film-expand"), seek=find(".media-seek");
  const time=find(".media-time"), caption=find(".sv-caption");
  const fallback=()=>{
    video.controls=true;
    player.classList.add("native");
  };
  function play(){
    if(video.paused)video.play().catch(error=>{if(error.name!=="AbortError")fallback();});
    else video.pause();
  }
  function state(){
    label(toggle,video.ended?"Replay":video.paused?"Play":"Pause");
    toggle.innerHTML=icon(video.ended?"refresh":video.paused?"play":"pause");
  }
  function sync(){
    const t=video.currentTime, length=video.duration||cues?.at(-1)?.end||12;
    const elapsed=clock(t),display=elapsed+" / "+clock(length);
    if(time.textContent!==display)time.textContent=display;
    seek.max=String(length);
    seek.value=String(t);
    seek.setAttribute("aria-valuetext",display);
    if(caption){
      const text=(cues.find(c=>c.end>t)??cues.at(-1)).text;
      if(text!==caption.textContent)caption.textContent=text;
    }
  }
  toggle.onclick=video.onclick=play;
  for(const e of ["play","pause","ended"])video.addEventListener(e,state);
  for(const e of ["loadedmetadata","durationchange","timeupdate","seeked"])video.addEventListener(e,sync);
  seek.oninput=()=>{video.currentTime=+seek.value;sync();};
  full.hidden = !(document.fullscreenEnabled||video.webkitEnterFullscreen);
  const fullscreenLabel=()=>label(full,document.fullscreenElement===player?"Exit full screen":"Full screen");
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement===player)await document.exitFullscreen();
      else if(document.fullscreenEnabled)await player.requestFullscreen();
      else video.webkitEnterFullscreen();
    }catch{fallback();}
  };
  player.onfullscreenchange=fullscreenLabel;
  fullscreenLabel();
  if(cues){
    // The MP4 includes captions for standalone playback. Replace that band
    // with one scalable timed layer inside the player, also in fullscreen.
    if(window.VTTCue && video.addTextTrack){
      const track=video.addTextTrack("captions","English","en");
      for(const {start,end,text} of cues)track.addCue(new VTTCue(start,end,text));
      track.mode="hidden";
      track.oncuechange=sync;
      video.textTracks.onaddtrack=e=>{
        if(e.track!==track&&e.track.kind==="subtitles")e.track.mode="disabled";
      };
    }
    const cc=find(".sv-cc");
    function updateCC(){
      caption.hidden=!showCaptions;
      cc.setAttribute("aria-pressed",String(showCaptions));
    }
    cc.onclick=()=>{showCaptions=!showCaptions;updateCC();};
    updateCC();
  }
  if(narrated){
    const sound=find(".sv-sound"), volume=find(".media-volume input");
    function updateVolume(){
      const silent=video.muted||video.volume===0;
      sound.innerHTML=speaker(silent);
      label(sound,silent?"Unmute narration":"Mute narration");
      volume.value=silent?"0":String(video.volume);
    }
    function remember(){
      muted=video.muted||video.volume===0;
      try{localStorage.setItem("tmh.seminars.muted",muted?"yes":"no");}catch{}
      updateVolume();
    }
    video.muted=muted;
    video.addEventListener("volumechange",updateVolume);
    volume.oninput=()=>{
      video.volume=+volume.value;
      video.muted=video.volume===0;
      remember();
    };
    sound.onclick=()=>{
      const silent=video.muted||video.volume===0;
      if(silent&&video.volume===0)video.volume=1;
      video.muted=!silent;
      remember();
    };
    updateVolume();
  }
  video.controls=false;
  state();
  sync();
  if(autoplay)autoVideo(video);
}
