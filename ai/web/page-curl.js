// Keep the real article accessible. Rasterize a single inert copy for the
// duration of the turn so dozens of DOM trees never need layout or painting.
const turns=new WeakMap();
const pressed=new WeakMap();
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

// Prepare only the printed sheet on press. Navigation still commits on click.
export function primeTurn(paper){
 if(reduced())return;
 const surface=snapshot(paper);
 pressed.set(paper,surface);
 setTimeout(()=>{if(pressed.get(paper)===surface)pressed.delete(paper)},800);
}
const properties=("display box-sizing position top left width height min-width max-width margin padding border border-radius background color font line-height letter-spacing text-align text-decoration-line text-decoration-style text-decoration-thickness text-decoration-color text-underline-offset text-decoration-skip-ink text-transform white-space word-break overflow-wrap overflow grid-template-columns grid-template-rows flex-direction flex-wrap align-items justify-content gap list-style-type vertical-align fill stroke").split(" ");
function snapshot(paper){
 const w=paper.offsetWidth,h=Math.min(paper.offsetHeight,innerHeight+120);
 const clone=paper.cloneNode(true);
 const bottom=paper.getBoundingClientRect().top+h;
 const src=[paper,...paper.querySelectorAll("*")],dst=[clone,...clone.querySelectorAll("*")];
 for(let i=0;i<src.length;i++){
   const el=src[i],copy=dst[i];
   if(el!==paper&&el.getBoundingClientRect().top>bottom){copy.remove();continue}
   if(el.matches("video,iframe,audio,img,canvas,svg")){
     const stub=document.createElement("span");
     stub.style.cssText="display:inline-block;width:"+el.clientWidth+"px;height:"+el.clientHeight+"px;background:#e6e9f2;border-radius:8px";
     copy.replaceWith(stub);continue;
   }
   const style=getComputedStyle(el);
   copy.style.cssText=properties.map(key=>key+":"+style.getPropertyValue(key)).join(";");
   copy.removeAttribute("id");
 }
 clone.style.cssText+=";position:relative;top:0;left:0;margin:0;overflow:hidden;width:"+w+"px;height:"+h+"px";
 // A cloned element loses its scroll offset. Keep the visible lines on the curl.
 const offset=paper.scrollTop;
 if(offset)for(const child of clone.children)child.style.transform="translateY("+(-offset)+"px)";
 const html=new XMLSerializer().serializeToString(clone);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><foreignObject width="100%" height="100%">'+html+'</foreignObject></svg>';
 const image=new Image();
 const ready=new Promise(resolve=>{
   image.onload=()=>resolve(true);
   image.onerror=()=>resolve(false);
 });
 image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
 return {image,w,h,clone,ready,offset};
}
export function prepareTurn(paper,from,to){
 turns.get(paper)?.();
 const prepared=pressed.get(paper);
 pressed.delete(paper);
 if(from===to||from===undefined||reduced())return;
 const started=performance.now();
 const forward=to>from,spread=paper.parentElement;
 const indicator=spread.previousElementSibling;
 const arrow=spread.querySelector('[data-step="'+(forward?1:-1)+'"]');
 const prior=prepared?.w===paper.offsetWidth&&prepared.h===Math.min(paper.offsetHeight,innerHeight+120)&&prepared.offset===paper.scrollTop?prepared:snapshot(paper);
 return ()=>{
   const stage=document.createElement("canvas");
   stage.className="curl-stage";
   stage.inert=true;
   stage.setAttribute("aria-hidden","true");
   const surface=forward?prior:snapshot(paper);
   const {w,h}=surface;
   const pad=64;
   stage.width=w;stage.height=Math.max(prior.h,h)+pad;
   stage.style.top=-pad+"px";
   stage.style.height=stage.height+"px";
   const ctx=stage.getContext("2d");
   const marker=document.createElement("span");
   marker.setAttribute("role","status");
   marker.className="turn-label";
   marker.textContent="Page "+(Math.min(from,to)+1)+(forward?" → ":" ← ")+(Math.max(from,to)+1)+" / "+indicator.querySelector("span").textContent;
   let animation;
   const timeout=setTimeout(clear,2400);
   function clear(){
     clearTimeout(timeout);cancelAnimationFrame(animation);
     prior.clone.remove();stage.remove();marker.remove();indicator.hidden=false;
     arrow.classList.remove("turning");
     turns.delete(paper);
   }
   turns.set(paper,clear);
   prior.clone.inert=true;
   prior.clone.setAttribute("aria-hidden","true");
   prior.clone.style.position="absolute";
   prior.clone.style.zIndex=1;
   prior.clone.classList.remove("nb-paper");
   spread.append(prior.clone,stage);
   indicator.hidden=true;
   indicator.after(marker);
   arrow.classList.add("turning");
   if(!ctx)return clear();
   let elapsed=0,last=started;
   function paint(time){
     if(!stage.isConnected||paper.offsetWidth!==w||document.hidden)return clear();
     prior.clone.remove();
     elapsed+=Math.max(0,Math.min(45,time-last));
     last=time;
     const t=Math.min(1,elapsed/800);
     if(t>=1)return clear();
     ctx.setTransform(1,0,0,1,0,pad);
     ctx.clearRect(0,-pad,w,stage.height);
     if(!forward)ctx.drawImage(prior.image,0,0);
     // Skip the flat lead-in and the off-screen part of the returning fold.
     // Start with nonzero velocity, then ease into the resting sheet.
     const progress=.1+.9*t*(1+t-t*t);
     drawCurl(ctx,surface,forward?progress:1-progress);
     animation=requestAnimationFrame(paint);
   }
   Promise.all([prior.ready,surface.ready]).then(loaded=>{
     if(turns.get(paper)!==clear)return;
     if(!loaded.every(Boolean))return clear();
     paint(performance.now());
   });
 };
}

// In material coordinates u = x + tilt*y. Curving about that tilted axis
// lifts the bottom corner first. Only the printed side samples the page.
function drawCurl(ctx,surface,t){
 const {image,w,h}=surface;
 const tilt=Math.min(.16,.16*w/h),length=w+h*tilt;
 const radius=.25*w,fold=length-(length+radius*1.3)*t;
 const crest=fold+radius;
 const rise=Math.min(.23,52/w);
 const limit=1.87;
 if(!surface.texture){
   const texture=document.createElement("canvas");
   texture.width=Math.ceil(length)+2;texture.height=h;
   const g=texture.getContext("2d");
   g.transform(1,0,tilt,1,0,0);
   g.drawImage(image,0,0);
   surface.texture=texture;
 }
 ctx.save();
 ctx.transform(1,0,-tilt,1,0,0);
 const shadow=ctx.createLinearGradient(crest-.12*w,0,crest+.25*w,0);
 shadow.addColorStop(0,"#21160400");shadow.addColorStop(.32,"#21160460");shadow.addColorStop(1,"#21160400");
 ctx.globalAlpha=Math.sin(t*Math.PI);
 ctx.fillStyle=shadow;ctx.fillRect(crest-.12*w,0,.37*w,h);
 ctx.globalAlpha=1;
 const flat=Math.max(0,fold);
 if(flat>0)ctx.drawImage(surface.texture,0,0,flat,h,0,0,flat+.6,h);
 function point(u){
   const arc=(u-fold)/radius,angle=Math.min(limit,arc);
   const tail=Math.max(0,arc-limit)*radius;
   const x=fold+radius*Math.sin(angle)+tail*Math.cos(angle);
   const z=radius*(1-Math.cos(angle))+tail*Math.sin(angle);
   return {x,y:-z*rise,angle};
 }
 const step=Math.max(2,w/180);
 let a=point(flat);
 for(let u=flat;u<length;u+=step){
   const b=point(Math.min(u+step,length));
   const dx=b.x-a.x;
   const top=Math.max(0,(u-w)/tilt),bottom=Math.min(h,(u+step)/tilt);
   if(dx<=0)break;
   if(bottom>top){
     ctx.save();
     ctx.transform(dx/step,(b.y-a.y)/step,0,1,a.x,a.y);
     ctx.drawImage(surface.texture,u,0,step,h,0,0,step+.95,h);
     ctx.fillStyle="rgba(65,42,15,"+(.38*Math.sin(a.angle)**4)+")";
     ctx.fillRect(0,top,step+1.1,bottom-top);
     ctx.restore();
   }
   a=b;
 }
 // One continuous reverse face avoids seams around the tightly curved rim.
 const bend=Math.max(flat,fold+radius*Math.PI/2);
 if(bend<length){
   const boundary=[];
   const vertex=(u,y)=>{const {x,y:dy}=point(u);boundary.push([x,y+dy])};
   for(let u=bend;u<length;u+=step)vertex(u,Math.max(0,(u-w)/tilt));
   vertex(length,h);
   for(let u=length;u>bend;u-=step)vertex(u,Math.min(h,u/tilt));
   vertex(bend,Math.min(h,bend/tilt));
   ctx.beginPath();
   for(const [x,y] of boundary)ctx.lineTo(x,y);
   ctx.closePath();
   const end=point(length).x;
   const paper=ctx.createLinearGradient(end,0,Math.max(end+.1,crest),0);
   paper.addColorStop(0,"#d6c9b0");
   paper.addColorStop(.035,"#fffefa");
   paper.addColorStop(.46,"#fcf8ed");
   paper.addColorStop(.86,"#e4dccb");
   paper.addColorStop(1,"#b6a992");
   ctx.fillStyle=paper;
   ctx.shadowColor="#36240745";ctx.shadowBlur=9;ctx.shadowOffsetX=-3;
   ctx.fill();
   ctx.shadowColor="transparent";ctx.lineWidth=.8;ctx.strokeStyle="#cfc5ae";ctx.stroke();
 }
 ctx.restore();
}
