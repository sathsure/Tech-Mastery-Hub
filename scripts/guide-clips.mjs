// Rebuild the silent examples locally with Chrome and playwright-core.
// The app serves the resulting MP4s directly. No microphone or network is used.
import {createRequire} from "node:module";
import {readFileSync, writeFileSync} from "node:fs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage();
  const font=readFileSync("ai/web/manrope.woff2").toString("base64");
  for (const clip of ["binary-search","event-loop","left-join"]) {
    const bytes=await page.evaluate(async ({clip,font})=>{
      const face=new FontFace("Manrope","url(data:font/woff2;base64,"+font+")",{weight:"200 800"});
      document.fonts.add(await face.load());
      const canvas=document.createElement("canvas");
      canvas.width=1080;
      canvas.height=760;
      const c=canvas.getContext("2d",{alpha:false});
      c.scale(2,2);
      const white="#f5f6ff", gray="#bec8dd", blue="#78c7ff", violet="#b1a1ff",
        mint="#60e5c4", gold="#ffbf69", bg="#101429", paper="#1d2542";
      const mix=(a,b,f)=>a+(b-a)*f;
      const tween=(t,a,b)=>{
        const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
        return f*f*(3-2*f);
      };
      function text(value,x,y,size=19,color=white,weight=680,align="center") {
        c.font=weight+" "+size+"px Manrope";
        c.textAlign=align;
        c.textBaseline="middle";
        c.fillStyle=color;
        c.fillText(value,x,y);
      }
      function box(x,y,w,h,fill,stroke=fill,r=12) {
        c.beginPath();
        c.roundRect(x,y,w,h,r);
        c.fillStyle=fill;
        c.fill();
        c.strokeStyle=stroke;
        c.lineWidth=1.5;
        c.stroke();
      }
      function line(x,y,x2,y2,color=gray) {
        c.beginPath();
        c.moveTo(x,y);
        c.lineTo(x2,y2);
        c.strokeStyle=color;
        c.lineWidth=2;
        c.stroke();
      }
      function title(name,badge) {
        text(name,24,34,24,white,790,"left");
        text(badge,516,34,18,violet,780,"right");
      }
      function caption(first,second) {
        line(24,258,516,258,"#343d5f");
        text(first,270,286,20,white,750);
        text(second,270,316,18,gray,550);
      }
      function search(t) {
        title("Binary search","Find 7");
        const drop=tween(t,4.1,5.6), shift=tween(t,6.3,7.7), win=tween(t,8.4,9);
        const center=mix(270,360,shift);
        text(t<6?"Middle":t<8.4?"New middle":"Match",center,91,18,win?mint:gold);
        line(center,107,center,124,win?mint:gold);
        for (let i=0;i<5;i++) {
          const x=90+i*90;
          const color=i===2 && !shift?gold:i===3 && shift?(win?mint:gold):gray;
          c.save();
          if (i<=2) { c.globalAlpha=1-.78*drop; c.translate(0,10*drop); }
          box(x-35,129,70,66,color===gray?paper:color+"29",color===gray?"#475276":color);
          text(1+i*2,x,162,30,color,800);
          text(i,x,220,17,gray,650);
          c.restore();
        }
        if (t<3) caption("Start with a sorted list.","The middle value is 5.");
        else if (t<6.2) caption("5 is smaller than 7.","Discard 5 and everything to its left.");
        else if (t<8.6) caption("Only 7 and 9 remain.","Check the lower middle position.");
        else caption("Found 7 at index 3.","The original positions start at zero.");
      }
      function eventLoop(t) {
        title("JavaScript event loop","Log order");
        const rows=[["Script","A",blue,0,.9],["Timer","D",gold,1.5,9.2],["Promise","C",violet,2.7,6.6],["Script","B",blue,3.9,4.8]];
        const order="ABCD";
        text("Scheduled work",119,72,17,gray);
        text("Console",382,72,17,gray);
        box(250,93,263,141,"#0c1022","#363f60");
        rows.forEach(([label,letter,hue,at,start],i)=>{
          const y=106+i*38;
          const fade=tween(t,at,at+.35), move=tween(t,start,start+.82);
          c.save();
          c.globalAlpha=fade;
          box(24,y-15,186,31,paper,paper,7);
          text(label,38,y,17,gray,630,"left");
          if (move<1) text("·",186,y,20,hue);
          const x=mix(184,289+order.indexOf(letter)*61,move);
          const pos=mix(y,163,move);
          box(x-17,pos-15,34,30,hue,hue,7);
          text(letter,x,pos,19,bg,820);
          c.restore();
        });
        if (t<3.9) caption("Log A and schedule two callbacks.","The timer and promise have to wait.");
        else if (t<6.2) caption("The current script finishes first.","B prints before either callback.");
        else if (t<9) caption("The promise callback prints C.","Microtasks run before the next timer task.");
        else caption("The timer prints D last.","Even a zero-delay timer waits its turn.");
      }
      function join(t) {
        title("SQL LEFT JOIN","Count orders");
        text("Customers",90,81,17,gray);
        text("Order ID",267,81,17,gray);
        text("Count",450,81,17,gray);
        for (let i=0;i<2;i++) {
          const y=130+i*72, hue=i?gold:mint;
          const match=tween(t,1.2+i*3,2.5+i*3);
          const count=tween(t,7+i*.85,8+i*.85);
          box(24,y-24,133,48,paper,"#485279");
          text(i?"Lee":"Ana",90,y);
          line(157,y,157+49*match,y,hue);
          c.save();
          c.globalAlpha=match;
          box(206,y-24,122,48,hue+"1d",hue);
          text(i?"NULL":"#42",267,y,19,hue);
          c.restore();
          line(328,y,328+71*count,y,hue);
          c.save();
          c.globalAlpha=count;
          box(399,y-24,103,48,hue+"1d",hue);
          text(i?"0":"1",450,y,23,hue,810);
          c.restore();
        }
        if(t<3.7) caption("Ana has one matching order.","Join the two tables using customer ID.");
        else if(t<7) caption("Lee has no order. Keep Lee’s row.","The missing order ID becomes NULL.");
        else caption("COUNT(orders.id) skips NULL.","COUNT(*) would count Lee’s row as one.");
      }
      const draw={"binary-search":search,"event-loop":eventLoop,"left-join":join}[clip];
      function render(t) {
        c.fillStyle=bg;
        c.fillRect(0,0,540,380);
        draw(t);
        box(24,350,492,3,paper,paper,1);
        box(24,350,Math.max(.1,492*t/12),3,violet,violet,1);
      }
      render(0);
      const stream=canvas.captureStream(24);
      const recorder=new MediaRecorder(stream,{mimeType:"video/mp4;codecs=avc1.420020",videoBitsPerSecond:1600000});
      const parts=[];
      recorder.ondataavailable=e=>parts.push(e.data);
      await new Promise((resolve,reject)=>{
        recorder.onerror=e=>reject(e.error);
        recorder.onstop=resolve;
        recorder.start();
        const start=performance.now();
        function tick() {
          const time=(performance.now()-start)/1000;
          render(Math.min(time,12));
          // Hold the final frame through the 12 second mark.
          if (time<12.25) requestAnimationFrame(tick);
          else recorder.stop();
        }
        tick();
      });
      stream.getTracks().forEach(t=>t.stop());
      const reader=new FileReader();
      return await new Promise((resolve,reject)=>{
        reader.onload=()=>resolve(reader.result.split(",")[1]);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(new Blob(parts));
      });
    },{clip,font});
    const video=Buffer.from(bytes,"base64");
    if (video.length<10000) throw new Error("Video recording failed for "+clip);
    writeFileSync("ai/web/"+clip+".mp4",video);
    console.log(clip,video.length,"bytes");
  }
} finally {await browser.close();}
