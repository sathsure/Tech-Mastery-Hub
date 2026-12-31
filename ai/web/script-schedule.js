// A teaching model. Each tick admits one main-thread task and concurrent network work.
// Both scripts are parser-inserted. No preload scanner, stylesheet waits or top-level await.
export function schedule(mode,library,app,cost){
 const ordered=mode==="defer"||mode==="module",blocking=mode==="normal";
 const scripts=[library,app].map((duration,i)=>({name:i?"Cart":"Library",duration}));
 const ticks=[];
 let parsed=0,active,left=0,ready=false,error="",order=[];
 while(!ready||order.length<2){
   const t=ticks.length;
   let parse="",dom="",event="",why="";
   if(!active){
     const available=scripts.filter(s=>!s.done&&s.end<=t);
     active=ordered ? parsed===7&&available.find(s=>s===scripts[order.length]) : available.sort((a,b)=>a.end-b.end)[0];
     if(active)left=cost;
   }
   if(active){
     why=active.name+" runs. "+(parsed<7?"The parser cannot run JavaScript and build more nodes at once.":"The document has been parsed.");
     if(active===scripts[1]&&!scripts[0].done)error="Cart ran before Library defined the helper. The failed call will not retry itself.";
     else if(active===scripts[1]&&parsed<6)error="Cart looked for the button before it existed. The lookup returned null.";
   }else if(parsed===7 && !ready && (!ordered||order.length===2)){
     ready=true;event="DOMContentLoaded";
     why=blocking?"The parser finished after both blocking scripts ran.":ordered?"Parsing and both scripts finished. The document is ready.":"Parsing finished. DOMContentLoaded does not wait for pending async scripts.";
   }else if(parsed<7 && !(blocking&&scripts.some(s=>s.end&&!s.done))){
     parse="Parse";dom=["html","head","script A","script B","body","button","footer"][parsed++];
     const script=scripts[parsed-3];
     if(script){
       script.start=t+1;script.end=script.start+script.duration;
       why="Found "+script.name+". "+(blocking?"Parsing waits for download and execution.":"Fetching can overlap the next parsing step.");
     }else why="The parser adds "+dom+" to the document tree.";
   }else why=blocking?"The parser waits for the blocking script.":ordered?"Parsing is complete. Ordered execution waits for the next file.":"The page is ready while the remaining file downloads.";
   const downloads=scripts.map(s=>s.start<=t&&t<s.end?"Fetch":"");
   const run=active?.name||"";
   if(active&&!--left){active.done=true;order.push(active.name);active=null}
   ticks.push({cells:[parse,dom,...downloads,run,event],why,error,order:order.join(" → "),parsed,ready});
 }
 return ticks;
}