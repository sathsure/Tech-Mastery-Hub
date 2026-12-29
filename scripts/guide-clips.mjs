// Rebuild the silent examples locally with Chrome and playwright-core.
// The app serves the resulting MP4s directly. No microphone or network is used.
import {createRequire} from "node:module";
import {readFileSync, writeFileSync} from "node:fs";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage();
  const font=readFileSync("ai/web/manrope.woff2").toString("base64");
  const available = ["binary-search","event-loop","left-join","spring-start","cpu-time","image-layers","array-growth","index-pages","git-snapshots"];
  const selected = process.argv.slice(2);
  for (const clip of available.filter(id=>!selected.length || selected.includes(id))) {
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
      function travel(x1,y1,x2,y2,progress,color) {
        line(x1,y1,x2,y2,"#536080");
        const x=mix(x1,x2,progress), y=mix(y1,y2,progress);
        box(x-6,y-6,12,12,color,color,6);
      }
      function startup(t) {
        title("Starting Spring Boot","Order API");
        const labels=["Repository","Service","Controller"];
        const phase=t<3?0:t<6?1:t<9?2:3;
        const colors=[blue,violet,mint];
        text(phase===0?"SpringApplication.run()":phase===3?"Controller ready":"Resolving dependencies",270,84,20,white);
        for(let i=0;i<2;i++) {
          const f=tween(t,4.8+3*i,6+3*i);
          if(t>4.8+3*i) travel(155+i*174,166,209+i*174,166,f,colors[i]);
        }
        labels.forEach((label,i)=>{
          const ready=phase>i;
          const x=96+174*i, y=mix(180,166,tween(t,3+i*3,3.6+i*3));
          const ink=ready?colors[i]:gray;
          box(x-70,y-34,140,68,ready?ink+"27":paper,ready?ink:"#46516a");
          text(label,x,y-10,19,ink,760);
          text(ready?"Created":"Definition",x,y+14,15,ink);
        });
        caption(...[
          ["Spring finds three bean definitions.","Each describes an object to create."],
          ["Resolve the repository first.","The service needs it as an argument."],
          ["Spring passes it to the service.","Now the service can go to the controller."],
          ["All three objects are connected.","This is constructor injection."]
        ][phase]);
      }
      function cpu(t) {
        title("Two tasks, A and B","CPU time");
        const first=t<6, tick=(t%6)/5;
        for(let i=0;i<2;i++){
          const y=108+i*81;
          text("Core "+(i+1),28,y,18,i&&!first?mint:gray,680,"left");
          box(107,y-25,403,50,paper,"#3f5077");
          const count=first?6:3;
          if(i&&first) {text("Idle",303,y,18,gray);continue;}
          for(let k=0;k<count;k++){
            const w=397/count;
            const f=Math.min(1,Math.max(0,tick*count-k));
            const b=first?k%2:i;
            if(!f) continue;
            box(111+w*k,y-21,Math.max(.1,w*f-4),42,b?mint:blue,b?mint:blue,7);
            if(f>.6) text(b?"B":"A",109+w*(k+.5),y,20,bg,800);
          }
        }
        if(first) caption("One core switches between tasks.","Both make progress by taking turns.");
        else caption("Two cores run at the same time.","This is parallel execution.");
      }
      function layers(t){
        title("Building a Java image","Docker");
        const parts=["Java runtime","shop.jar","Writable layer"];
        const colors=[blue,violet,mint];
        for(let i=0;i<3;i++) {
          const f=tween(t,[0,3.1,8.1][i],[1.4,4.4,9.4][i]);
          if(!f) continue;
          const y=202-i*53-(1-f)*40;
          c.save();c.globalAlpha=f;
          box(24,y-21,247,43,colors[i]+"25",colors[i]);
          text(parts[i],147,y,19,colors[i]);
          c.restore();
        }
        const start=tween(t,5.6,6.9);
        if(start) {
          travel(272,176,338,176,start,gold);
          if(start===1){
            box(339,134,173,84,paper,t<9?gold:mint);
            text(t<9?"Image":"Container",426,161,19,white);
            text(t<9?"Ready to run":"JVM running",426,192,17,t<9?gold:mint);
          }
        }
        if(t<3) caption("FROM selects the base image.","It already contains the Java runtime.");
        else if(t<6) caption("COPY adds the application JAR.","Its files form another layer.");
        else if(t<9) caption("ENTRYPOINT records a command.","Building the image does not start the app.");
        else caption("Run a container from the image.","It gets a writable layer and starts Java.");
      }
      function growth(t){
        title("ArrayList grows","Add D");
        text("Old array",28,96,17,gray,700,"left");
        if(t>2) text("New array",28,202,17,gray,700,"left");
        const x=i=>158+i*78;
        for(let i=0;i<5;i++) {
          if(i<3) box(x(i)-31,68,62,56,paper,"#627197");
          if(t>2) box(x(i)-31,174,62,56,paper,i===3?mint:"#627197");
          if(i<3) {
            const f=tween(t,3+i*1.5,4.3+i*1.5);
            text("ABC"[i],x(i),96,24,gray);
            if(f) text("ABC"[i],x(i),96+106*f,24,blue);
          }
        }
        const dy=tween(t,8,9.4);
        text("D",x(3),96+106*dy,24,mint,800);
        if(t<3) caption("Three slots are already full.","Make a larger backing array.");
        else if(t<8) caption("Copy the references across.","The objects themselves stay in place.");
        else caption("Append D in the next free slot.","The extra capacity helps future appends.");
      }
      function pages(t) {
        title("Find order 42","Index pages");
        const indexed=t>=5;
        const focus=indexed?(t>7.9?1:-1):Math.min(1,Math.floor(t/2));
        if(indexed) {
          box(182,65,176,48,paper,violet);
          text("36   |   66",270,89,21,violet);
          for(let j=0;j<3;j++) line(270,114,99+j*171,170,"#425379");
          travel(270,114,270,170,tween(t,6.3,8),mint);
        } else text("Check one page after another",270,100,20,gray);
        for(let i=0;i<3;i++) {
          const x=99+i*171;
          box(x-74,170,148,62,paper,focus===i?mint:"#44537b");
          [[8,12,19],[36,42,50],[66,78,90]][i].forEach((n,k)=>{
            const hit=n===42 && focus===1;
            if(hit) box(x-19,181,38,40,mint,mint,6);
            text(n,x+(k-1)*44,202,20,hit?bg:white);
          });
        }
        if(t<5) caption("A scan checks the rows in turn.","The match is on the second page.");
        else if(t<8) caption("An index can skip whole pages.","42 falls between 36 and 66.");
        else caption("Follow the middle pointer.","The leaf tells us where to find the row.");
      }
      function git(t) {
        title("A Git commit","Local to remote");
        const names=["Working tree","Staging area","Local history","Remote"];
        const x=i=>78+128*i;
        const f=[0,tween(t,1.3,3.3),tween(t,4.5,6.5),tween(t,7.8,10)];
        for(let i=1;i<4;i++) {
          line(x(i-1),163,x(i),163,"#415279");
          if(f[i]) travel(x(i-1)+30,163,x(i)-30,163,f[i],mint);
        }
        for(let i=0;i<4;i++){
          const on=i===0 || f[i]===1;
          text(names[i],x(i),100,16,on?white:gray);
          box(x(i)-33,130,66,66,on?mint+"20":paper,on?mint:"#435472",18);
          text(on?(i<2?"v2":"C2"):"—",x(i),164,22,on?mint:gray,800);
          if(i) text(["","add","commit","push"][i],x(i),221,16,blue);
        }
        if(t<4) caption("Edit a file and stage its content.","git add selects this version.");
        else if(t<8) caption("Commit the staged snapshot.","It is now in your local history.");
        else caption("Push the commit to the remote.","Others can fetch the shared history.");
      }
      const draw={"binary-search":search,"event-loop":eventLoop,"left-join":join,
        "spring-start":startup,"cpu-time":cpu,"image-layers":layers,"array-growth":growth,
        "index-pages":pages,"git-snapshots":git}[clip];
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
        reader.onerror=()=>reject(reader.error || new Error('Could not read video clip'));
        reader.readAsDataURL(new Blob(parts));
      });
    },{clip,font});
    const video=Buffer.from(bytes,"base64");
    if (video.length<10000) throw new Error("Video recording failed for "+clip);
    writeFileSync("ai/web/"+clip+".mp4",video);
    console.log(clip,video.length,"bytes");
  }
} finally {await browser.close();}
