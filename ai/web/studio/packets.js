import {byId} from './shell.js';

// Keep SVG elements alive between frames. Read path lengths only after a redraw.
export function playback(state,meta) {
  const layer=byId('svgPackets'), signals=byId('svgObsPackets');
  let main=[],obs=[],current,frame,previousTime,lastBeat;
  function illuminate(path,poll) {
    const {edge,color,mode}=path;
    const [source,target]=poll?[edge.to,edge.from]:[edge.from,edge.to];
    const stage=byId('canvasWorld');
    for(const el of stage.querySelectorAll('[data-flow]'))el.removeAttribute('data-flow');
    stage.style.setProperty('--hop',color);
    const get=id=>stage.querySelector('[data-node="'+id+'"]');
    get(source).dataset.flow='send';
    get(target).dataset.flow='receive';
    path.el.dataset.flow='active';
    const pill=stage.querySelector('[data-mode="'+mode+'"][data-from="'+edge.from+'"][data-to="'+edge.to+'"]');
    if(pill)pill.dataset.flow='active';
    layer.dataset.beat=poll?'poll':mode==='pull'?'batch':mode;
    lastBeat=poll;
  }
  function shape(root,name,attrs){
    const element=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);
    root.append(element);
    return element;
  }
  function move(el,path,t){
    const {x,y}=path.el.getPointAtLength(path.length*t);
    el.setAttribute('transform','translate('+x+','+y+')');
  }
  function begin(path){
    current=path;
    lastBeat=null;
    const {mode,color}=path;
    layer.replaceChildren();
    layer.dataset.mode=mode;
    if(mode==='publish')shape(layer,'rect',{x:-6,y:-6,width:12,height:12,rx:2,fill:color});
    else if(mode==='error')shape(layer,'polygon',{points:'0,-9 9,7 -9,7',fill:color});
    else {
      shape(layer,'circle',{r:5,fill:color,stroke:color,'stroke-width':2});
      if(mode==='push'||mode==='ws')shape(layer,'circle',{r:5,fill:mode==='ws'?color:'none',stroke:color,'stroke-width':2});
    }
    byId('traceDot').style.background=color;
  }
  function paint(now) {
    frame=null;
    if(!main.length)return;
    if(state.playing)state.hopProgress+=Math.min((now-(previousTime||now))/1000,.1)*state.speed*1.15;
    previousTime=now;
    if(state.hopProgress>=1){state.hopIndex++;state.hopProgress%=1;}
    state.hopIndex%=main.length;
    const path=main[state.hopIndex], t=state.hopProgress;
    if(current!==path)begin(path);
    const {mode,color,edge}=path;
    const poll=mode==='pull' && t<.5;
    if(lastBeat!==poll)illuminate(path,poll);
    const [core,other]=layer.children;
    move(core,path,mode==='pull'?Math.abs(2*t-1):t);
    if(mode==='pull') core.setAttribute('fill',poll?'var(--bg-canvas)':color);
    if(mode==='ws')move(other,path,1-t);
    if(mode==='push'){
      move(other,path,t);
      const pulse=t*3%1;
      other.setAttribute('r',6+12*pulse);
      other.setAttribute('opacity',1-pulse);
    }
    if(mode==='error')core.setAttribute('opacity',.8+.2*Math.cos(6*Math.PI*t));
    const from=meta(edge.from).name,to=meta(edge.to).name;
    const ticker=byId('traceTicker');
    const text='Hop '+(state.hopIndex+1)+'/'+main.length+' · '+(poll?
      to+' polls → '+from:from+(mode==='ws'?' ⇄ ':' → ')+to+' · '+(mode==='pull'?'batch':edge.proto));
    if(ticker.textContent!==text)ticker.textContent=text;
    obs.forEach((path,i)=>move(path.dot,path,(now*state.speed/(state.obsHighlight?1400:2600)+i*.19)%1));
    if(state.playing)frame=requestAnimationFrame(paint);
  }
  function refresh(paths){
    if(paths){
      current=null;
      signals.replaceChildren();
      main=[];obs=[];
      for(const p of paths){
        p.length=p.el.getTotalLength();
        if(p.isObs){
          p.dot=shape(signals,'circle',{fill:p.color,r:state.obsHighlight?3.5:2.2,opacity:state.obsHighlight?.95:.55});
          obs.push(p);
        }else main.push(p);
      }
    }
    if(frame)cancelAnimationFrame(frame);
    previousTime=0;
    paint(performance.now());
  }
  function play(on){
    state.playing=on;
    byId('btnPlayPause').textContent=on?'❚❚':'▶';
    byId('btnPlayPause').setAttribute('aria-label',on?'Pause':'Play');
    refresh();
  }
  function step(delta){
    state.hopIndex=(state.hopIndex+delta+main.length)%main.length;
    state.hopProgress=.05;
    play(false);
  }
  byId('btnPlayPause').onclick=()=>play(!state.playing);
  byId('btnStepBack').onclick=()=>step(-1);
  byId('btnStepFwd').onclick=()=>step(1);
  byId('btnSpeed').onclick = () => { state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 0.5 : 1; byId('btnSpeed').textContent = `${state.speed}x`; };
  addEventListener('keydown',e=>{
    if(e.code!=='Space'||e.target.closest('input,button,dialog,[role=button]'))return;
    e.preventDefault();
    play(!state.playing);
  });
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  return refresh;
}
