// Uses the existing seminar speech engine and baked poses from seminar-robot.mjs.
import {prepare,folder,fps} from "./seminar-audio.mjs";
import {createRequire} from "node:module";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {spawn} from "node:child_process";
import {once} from "node:events";
const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require("@napi-rs/canvas");
const encoder=require.resolve("@ffmpeg-installer/win32-x64/ffmpeg.exe");
const films={
 inheritance:[
 ["How should a robot print?","Robot|Printer|Exporter","Welcome! Our robot makes receipts. A customer wants a paper copy and a digital copy. How do we give one robot both abilities?"],
 ["Class and object","ReceiptRobot|A|B","A class describes how to build a robot. Each object is a separate instance. Printing on the first robot leaves the second robot's counter alone."],
 ["One parent class","Machine|ReceiptRobot","A receipt robot extends Machine. The parent can keep the serial number and power state. Java allows one direct parent class."],
 ["Two contracts","Printable|Exportable","An interface describes a capability. The robot can implement both Printable and Exportable. Now either kind of customer can use it."],
 ["Two defaults collide","Paper|PDF","Did you know?","If both unrelated interfaces supply the same default format method, the compiler needs an explicit choice."],
 ["Resolve the conflict","Override format()|PDF","Our class overrides the method to choose a format. One chain of inherited state, many capabilities. That is the distinction to remember."] ],

 loading:[
 ["When can the script run?","Read HTML|Get script|Run script","Welcome! Imagine a checkout button. The browser must read its HTML before our script can attach a click handler."],
 ["Classic script","Read|Download|Run|Read","An ordinary external script stops the parser. The browser waits for the file, runs it, then continues building the page."],
 ["async","Download in parallel|Run|Read","With async, reading continues during the download. Execution can still interrupt parsing. That works for independent analytics."],
 ["The race","Run app.js|Find button|null","What if the file arrives first? The button is still missing. Calling add event listener on a missing element throws an error."],
 ["defer","Read and fetch|Finish HTML|Run","With defer, the browser downloads in parallel and waits until parsing ends. Now the button is ready."],
 ["Two dependent files","utils.js|app.js|Ready","Defer also preserves the order of classic scripts. Put the helper first so the app can call it safely."],
 ["Both attributes?","async + defer|async","Did you know?","When both appear on an external classic script, async wins. Choose defer when order matters."] ],
 delegate:[
 ["One listener for a shop","Grid|Card|Button","Welcome! How would you handle clicks on a thousand product cards? Start with one listener on the grid."],
 ["Follow the click","Icon|Button|Grid","A shopper taps an icon inside a button. The click bubbles through the button to the grid."],
 ["Find the control","event.target|closest()|Button","The target is the icon. Ask for its closest matching button. This also works when the shopper hits the button directly."],
 ["Check the boundary","Empty area|No button|Ignore","What if the click lands between cards? Ignore it unless the button exists and belongs to this grid."],
 ["Read the item","data-id|NB-7|Add to cart","Read the product code from the button. Send that code to the cart, even if the card was added a second ago."],
 ["Event delegation","Many cards|One listener","This is called event delegation. Let clicks bubble to a stable parent and handle them there."] ],
 matching:[
 ["One share. Two buyers.","Buy A|Buy B|1 share","Welcome! Two buyers want the last share at this price. How can an exchange avoid selling it twice?"],
 ["Order the commands","A arrives|B arrives|Queue","Imagine a market that uses price and time priority. At the same price, our sequencer puts buyer A first."],
 ["One owner per book","Queue|Matcher|Book","Here is one possible design. A single matching engine owns this order book and processes commands in order."],
 ["Fill the first order","1 available|Fill A|0 left","The engine matches A and reduces the remaining quantity before checking the next order."],
 ["Check the next order","Buyer B|0 left|Wait","Buyer B sees zero at that price. A resting limit order can wait for another seller. Other instructions may cancel it."],
 ["Recover safely","Order ID|Event log|Replay","If a request repeats, recognize its order identifier. Record decisions durably so recovery can replay them in order."],
 ["Where speed comes from","Book A|Book B|Book C","Different books can run in parallel. Keep one clear order within each book. That is how this design protects the last share."] ]
};
const selected=Object.entries(films).filter(([id])=>process.argv.length===2||process.argv.includes(id)).map(([id,scenes])=>({id,scenes:scenes.map(s=>[s[0],s.length===4?"fact":"normal"]),beats:scenes.map(s=>s.slice(2).map(text=>[{text}]))}));
prepare(selected);
const poses=await Promise.all(Array.from({length:12},(_,i)=>loadImage(join(folder,"robot","aim"+i+".png"))));
const canvas=createCanvas(960,540),ctx=canvas.getContext("2d");
function box(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function label(text,x,y,size,color="#17294b",max=850){
 ctx.fillStyle=color;ctx.font="bold "+size+"px Arial";ctx.textAlign="center";ctx.fillText(text,x,y,max);
}
const stamp=f=>new Date(Math.round(f*1000/fps)).toISOString().slice(11,23);
for(const {id} of selected){
 const scenes=films[id],{frames,rate,cues}=JSON.parse(readFileSync(join(folder,id+".json")));
 const out="ai/web/seminars/"+id;
 const job=spawn(encoder,["-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgba","-s","960x540","-r","30","-i","-","-f","s16le","-ar",String(rate),"-ac","1","-i",join(folder,id+".pcm"),"-c:v","libx264","-preset","veryfast","-crf","19","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart",out+".mp4"],{stdio:["pipe","inherit","inherit"]});
 let vtt="WEBVTT\n\n";
 for(const [i,[title,parts,...speech]] of scenes.entries()){
  const start=cues[i][0],end=cues[i+1]?.[0]??frames;
  speech.forEach((line,k)=>{
   const chunks=line.match(/.{1,68}(?:\s|$)/g),a=cues[i][k],b=cues[i][k+1]??end;
   let p=a;
   for(const chunk of chunks){
    const q=p+(b-a)*chunk.length/line.length;
    vtt+=stamp(p)+" --> "+stamp(q)+"\n"+chunk.trim()+"\n\n";p=q;
   }
  });
  for(let f=start;f<end;f++){
   const t=(f-start)/(end-start),u=Math.min(1,t*1.28),s=u*u*(3-2*u);
   box(0,0,960,540,0,"#edf4ff");
   label("TECH MASTERY    /    "+({inheritance:"JAVA",loading:"BROWSER",delegate:"JAVASCRIPT",matching:"SYSTEM DESIGN"})[id],480,48,18,"#066960");
   ctx.save();ctx.globalAlpha=Math.min(1,(f-start+1)/9,(end-f)/9);
   label(title,480,114,42);
   if(id==="loading"&&[1,2,4].includes(i)){
    const rows=i===1?[[0,2],[2,5],[5,6],[6,9]]:i===2?[[0,5],[2,5],[5,6],[6,7]]:[[0,6],[2,5],[6,7]];
    ["HTML","Fetch","Run"].forEach((word,j)=>label(word,98,200+j*62,23));
    rows.forEach(([a,b],j)=>{const k=j%3;box(182+a*78,173+62*k,78*(b-a),34,6,["#00867c","#dd8800","#7054db"][k])});
    box(182+s*702,160,4,178,2,"#122349");
    label("Time moves to the right →",510,390,23);
   }else if(id==="inheritance"){
    const bot=(x,y,size)=>ctx.drawImage(poses[Math.floor(f/3)%12],x-size/2,y-size/2+3*Math.sin(f/9),size,size);
    if(i===1){
     label("class ReceiptRobot",480,180,27);
     for(const [x,name] of [[280,"A"],[680,"B"]]){
      box(x-148,205,296,192,22,"white");bot(x,275,156);
      label("Robot "+name+"   ·   Prints "+(name==="A"&&t>.55?1:0),x,372,23);
     }
    }else{
     bot(480,260,244);
     const cards=[["Paper receipt","Digital file"],[],["Machine","ReceiptRobot"],["Printable","Exportable"],["format() → paper","format() → PDF"],["format()","PDF"]][i];
     cards.forEach((name,j)=>{
      const x=j?730:230;
      box(x-139,222,278,72,15,j===1&&s>.6?"#5147ce":"white");
      label(name,x,267,26,j===1&&s>.6?"white":"#17294b",250);
     });
     const captions=["Two jobs. One robot.","","extends","implements both","Override required","One explicit choice"];
     label(i===4&&f<cues[i][1]?"Which version runs?":captions[i],480,385,28,"#066960");
    }
   }else if(id==="delegate"&&[0,1,3,4].includes(i)){
    box(72,145,816,249,22,"#17294b");
    label("Product grid     ·     1 click listener",480,185,24,"white");
    for(let j=0;j<3;j++){
     const x=99+j*260;
     box(x,208,239,160,14,"white");
     label(["Notebook","Pen","Folder"][j],x+120,251,26);
     label(["NB-7","PN-3","FD-5"][j],x+120,281,20);
     box(x+29,295,181,54,13,j===0&&i!==3&&s>.5?"#00867c":"#5147ce");
     label("+  Add to cart",x+120,330,22,"white");
    }
    const tx=i===3?349:155,ty=i===3?275:321;
    const x=700+(tx-700)*Math.min(s*2,1),y=155+(ty-155)*Math.min(s*2,1);
    ctx.beginPath();ctx.arc(x,y,12+4*Math.sin(f/5),0,Math.PI*2);ctx.fillStyle="#ffba3b";ctx.fill();
    if(i===1&&s>.55)box(tx,ty-(s-.55)*335,7,30,4,"#ffba3b");
   }else if(id==="matching"&&i<=4){
    const sold=i===4||(i===3&&s>.52);
    box(80,148,800,244,20,"white");
    label("SELL ORDERS",260,196,19,"#066960");
    label("BUY QUEUE",692,196,19,"#066960");
    label(sold?"0 left":"1 share",260,281,42);
    label("Limit price  100",260,326,22);
    ["Buyer A","Buyer B"].forEach((name,j)=>{
     box(550,214+75*j,286,60,12,sold&&!j?"#00867c":"#e3eaff");
     label(name+"  ·  "+(sold&&!j?"Filled":"Waiting"),693,253+75*j,24,sold&&!j?"white":"#17294b");
    });
    if(i===3){
     const x=350+s*235;
     ctx.drawImage(poses[Math.floor(f/3)%12],x-88,144,176,176);
     box(x-57,301,114,42,10,"#ffcd64");label("1 share",x,329,21);
    }
   }else{
    const items=parts.split("|"),w=840/items.length,x=60+w/2+s*(840-w);
    ctx.drawImage(poses[Math.floor(f/3)%12],x-78,127+4*Math.sin(f/9),156,156);
    items.forEach((word,j)=>{
     const active=Math.round(s*(items.length-1))===j;
     box(72+j*w,290,w-24,76,18,active?"#5147ce":"#ffffff");
     label(speech.length>1&&f<cues[i][1]&&j?"?":word,60+w*(j+.5),338,27,active?"white":"#17294b",w-50);
     if(j)label("→",60+j*w,335,21);
    });
   }
   ctx.restore();
   if(!job.stdin.write(Buffer.from(canvas.data())))await once(job.stdin,"drain");
  }
 }
 job.stdin.end();if((await once(job,"exit"))[0])throw Error(id);
 writeFileSync(out+".vtt",vtt);
}
