// Offline scene editor. Projected Three.js presenter passes objects between
// stations. All positions depend on the audio clock, including during seeks.
import {createRequire} from "node:module";
import {join} from "node:path";
import {shots,routes,ledger as ledgers} from "./seminar-shots.mjs";
import {examples} from "./seminar-examples.mjs";
import {captionCues,termCues} from "../ai/web/seminar-captions.js";
import {folder} from "./seminar-audio.mjs";
const {createCanvas,GlobalFonts,loadImage}=createRequire(import.meta.url)("@napi-rs/canvas");
GlobalFonts.registerFromPath("ai/web/manrope.woff2","Manrope");
const poses={};
for(const action of ["aim","turn"]){
  poses[action]=await Promise.all(Array.from({length:65},(_,i)=>loadImage(join(folder,"robot",action+i+".png"))));
}
const surface=createCanvas(1280,720), c=surface.getContext("2d");
const ink="#13234a", lilac="#6451de", aqua="#007f88", coral="#c44834", pearl="#ffffff", soft="#51648c", gold="#ffcb41";
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>(1-Math.cos(Math.PI*clamp(n)))/2;
const mix=(a,b,p)=>a+(b-a)*ease(p);
const spring=ease;
function gradient(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((s,k)=>g.addColorStop(k/(colors.length-1),s));
  return g;
}
function box(x,y,w,h,r,fill,edge,lw=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke();}
}
function oval(x,y,rx,ry,color){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fillStyle=color;c.fill();
}
function path(points,col,w){
  c.beginPath();c.lineCap="round";c.lineJoin="round";
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
const widths=new Map();
function txt(str,x,y,size,max,color=ink,align="center",weight=800,mono=false){
  const key=[str,size,max,weight,mono].join(";");
  if(!widths.has(key)){
    const font=n=>weight+" "+n+"px "+(mono?"Consolas":"Manrope");
    c.font=font(size);
    const w=c.measureText(str).width;
    widths.set(key,font(w>max?Math.floor(size*max/w):size));
  }
  c.font=widths.get(key); c.fillStyle=color;c.textBaseline="middle";c.textAlign=align;
  c.fillText(str,x,y,max);
}
function lines(label,x,y,w,font,color=ink){
  c.font="800 "+font+"px Manrope";
  const parts=[""];
  for(const word of label.split(" ")){
    const k=parts.length-1, add=(parts[k]+" "+word).trim();
    if(parts[k] && c.measureText(add).width>w)parts.push(word);
    else parts[k]=add;
  }
  parts.forEach((p,k)=>txt(p,x,y+(k-(parts.length-1)/2)*font*1.18,font,w,color));
}
function lift(x,y,w,h,fill,edge="#c1cce6",r=22,d=11){
  box(x+4,y+d+6,w,h,r,"#23386c15");
  box(x,y+d,w,h,r,edge);
  box(x,y,w,h,r,fill);
}
function shadow(x,y,w){
  for(let i=0;i<4;i++)oval(x,y,w*(1-i*.14),w*(.19-i*.025),"#23386611");
}
// A silent observer. Aim from eye level at the moving value or highlighted line.
function robot(x,y,size,tx,ty,turn=1){
  const pitch=Math.atan2(ty-y+size*.14,Math.max(Math.abs(tx-x),size*.30));
  const k=Math.round(64*(turn<1?turn:clamp((pitch+.49)/1.32)));
  shadow(x-size*.035,y+size*.416,size*.286);
  c.save();c.translate(x,y);c.scale(tx<x?-1:1,1);
  c.drawImage((turn<1?poses.turn:poses.aim)[k],-size*.466,-size*.5,size*.932,size);
  c.restore();
}
function parcel(x,y,w,str,p=1,tilt=0){
  const h=Math.min(94,w*.55);
  c.save(); c.translate(x,y);c.rotate(tilt);c.scale(p,p);
  lift(-w/2,-h/2,w,h,gradient(0,-h/2,0,h/2,"#fff194",gold),"#c6871a",14,8);
  txt(str,0,0,Math.min(h*.59,43),w-20,"#443417");
  c.restore();
}
function check(x,y,size,t,bad=false){
  c.save();c.translate(x,y);const q=spring(t);c.scale(q,q);
  oval(0,4,size,size,bad?"#a83245":"#045e65");oval(0,0,size,size,bad?"#eb6456":"#029d90");
  const r=size*.45;
  if(bad){path([[-r,-r],[r,r]],pearl,size*.19);path([[r,-r],[-r,r]],pearl,size*.19);}
  else path([[-r,0],[-.2*r,.76*r],[r,-.6*r]],pearl,size*.23);
  c.restore();
}
const sets=[];
for(let i=0;i<3;i++){
  const bg=createCanvas(1280,720),g=bg.getContext("2d");
  const gr=g.createLinearGradient(100,0,1150,720);
  gr.addColorStop(0,["#f4f6ff","#101731","#e6f9fa"][i]);
  gr.addColorStop(1,["#dbe7fd","#23205a","#d9e6fc"][i]);g.fillStyle=gr;g.fillRect(0,0,1280,720);
  g.fillStyle=i===1?"#b2aaff0e":"#ffffff60";g.beginPath();g.ellipse(955,85,704,270,-.48,0,Math.PI*2);g.fill();
  g.fillStyle=i===1?"#afbdd92c":"#637dbc35";
  for(let j=0;j<14;j++)for(let k=-26;k<=26;k++){
    const y=264+15*j+j*j*1.95;
    g.beginPath();g.arc(640+k*(33+j*4.4),y,1+j*.07,0,7);g.fill();
  }
  sets.push(bg);
}
function title(film,name,dark,beat,term,elapsed){
  const color=dark?"#87e9ed":aqua, text=dark?pearl:ink;
  box(58,42,34,34,10,lilac);
  path([[68,61],[75,67],[84,52]],pearl,4);
  txt(film.title,107,60,25,term?600:750,color,"left");
  if(term){
    c.save();
    c.translate(0,-7*(1-ease(elapsed/.3)));
    box(725,24,493,72,19,ink);
    box(742,38,7,44,3,gold);
    txt(term,977,60,36,428,"#9bffed");
    c.restore();
  }else txt(beat,1216,60,22,335,dark?"#d0cbff":soft,"right",750);
  txt(name,60,138,54,1160,text,"left");
}

// In each shot, animate the action first and then hold the result for reading.
function notebook(x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  lift(-55,-68,110,136,gradient(-55,-70,50,70,"#506bff","#4933b1"),"#33248e",10,7);
  box(-33,-36,69,36,5,pearl);box(-24,-25,48,4,2,"#a6b8de");box(-24,-15,28,4,2,"#a6b8de");
  for(let j=0;j<8;j++)box(-61,-53+j*15,19,6,3,"#a9bbe0");
  c.restore();
}
function cursor(tx,ty,u){
  const x=tx+172*(1-ease(u*1.6)),y=ty+54*(1-ease(u*1.6));
  const ring=ease((u-.62)/.38);
  c.save();c.globalAlpha=(1-ease((u-.88)*9))*.97;
  oval(tx,ty,ring*55,ring*55,"#a39aff99");
  c.translate(x,y);c.scale(1-.22*Math.sin(Math.PI*ring),1-.22*Math.sin(Math.PI*ring));
  c.fillStyle=ink;c.strokeStyle=pearl;c.lineWidth=4;c.lineJoin="round";
  c.beginPath();c.moveTo(0,0);c.lineTo(6,46);c.lineTo(17,35);c.lineTo(30,56);c.lineTo(41,49);c.lineTo(28,28);c.lineTo(45,25);c.closePath();c.fill();c.stroke();
  c.restore();
}
function cart(key,u){
  const add=key==="plus", send=key==="submit", paid=key==="receipt", done=paid||key==="pending";
  const second=key!=="cart"&&(!add||u>.66), count=second?2:1;
  const pop=add?ease((u-.66)*3):Number(second);
  const target=send?595:done?286:370;
  robot(143,399,324,510,target);
  lift(280,187,944,466,pearl,"#adbdde",28);
  box(280,187,944,75,24,ink);box(280,234,944,28,0,ink);
  txt("Paper & Ink",323,226,32,390,pearl,"left");
  txt(done?"Order 42":"shop.example/cart",1179,226,27,420,"#a4f1e2","right");
  box(318,290,220,186,19,"#edf1ff");
  notebook(428-31*pop,378,-.08);
  if(second){c.save();c.globalAlpha=pop; notebook(458+22*(1-pop),384,.1);c.restore();}
  txt("Blue notebook",570,322,42,371,ink,"left");
  txt("NB-7    ·    $20 each",572,382,32,375,soft,"left");
  if(done){
    box(974,300,204,56,17,paid?"#d0f8ec":"#fff0cf");
    txt(paid?"Paid":"Pending",1076,328,30,176,paid?aqua:"#8a5104");
    txt("Quantity   2",1075,412,32,200,ink);
  }else{
    box(950,320,238,88,41,"#eff1ff");
    txt("−",991,364,43,51,lilac);
    txt(String(count),1060,364,43+6*Math.sin(pop*Math.PI),60,ink);
    oval(1140,364,37,37,lilac);txt("+",1140,362,46,50,pearl);
  }
  path([[319,502],[1182,502]],"#dce3f4",2);
  txt(paid?"Amount paid":"Cart total",322,553,27,255,soft,"left");
  txt(count===1?"$20.00":"$40.00",322,603,46,270,ink,"left");
  const wait=send&&u>.66;
  box(751,537,437,86,19,paid?aqua:lilac);
  txt(paid?"View receipt":done?"Continue to payment":wait?"Sending order…":"Place order",969,580,33,395,pearl);
  if(add)cursor(1136,361,u);
  if(send)cursor(982,579,u);
}

// Resolve the same code shot for frame sampling and painting, including reused examples.
export function codeShot(film,i,active){
  const scene=film.scenes[i];
  if(scene[1]==="demo")return shots[scene[active+2]];
  if(scene[1]==="code"){
    const items=scene.slice(2,-1).map(s=>s.split("|"));
    return {file:scene[0],rows:items.map(v=>v[1]),line:active,note:items[active][2]};
  }
  const index=film.origin.indexOf(i);
  if(film.id==="rest"&&index===0&&active===1)return shots.payload;
  if(film.id==="mvc"&&index===6)return [shots.binding,shots.lookup,shots.repo][active];
}

// Measure immediately after txt() so the font, fitted size and baseline are identical.
// Ink bounds exclude indentation and the side bearings of punctuation.
function underline(value,focus,x,y,max,progress){
  const target=focus??value.trim();
  const offset=value.indexOf(target);
  if(offset<0)throw Error("Missing highlight target: "+target);
  if(!target||progress<=0)return;
  const scale=Math.min(1,max/c.measureText(value).width);
  const prefix=c.measureText(value.slice(0,offset)).width;
  const ink=c.measureText(target);
  const left=x+(prefix-ink.actualBoundingBoxLeft)*scale;
  const right=x+(prefix+ink.actualBoundingBoxRight)*scale;
  const top=y+c.measureText(value).actualBoundingBoxDescent+2;
  box(left,top,(right-left)*progress,3,1.5,"#66efcd");
}
function editor({file,rows,line,note,focus},progress){
  const gap=Math.min(68,314/rows.length);
  const first=411-gap*(rows.length-1)/2,ty=first+line*gap;
  robot(124,clamp((ty-315)/190)*153+325,268,360,ty);
  lift(246,179,983,480,ink,"#6375ac",24,9);
  for(let i=0;i<3;i++)oval(290+24*i,219,7,7,["#ff9788",gold,"#5fddbe"][i]);
  txt(file,388,219,28,799,"#c9daff","left");
  path([[262,252],[1212,252]],"#394d75",2);
  box(264,ty-gap*.47,946,gap*.94,11,"#314775");
  box(264,ty-gap*.45,8,gap*.9,4,gold);
  for(const [i,value] of rows.entries()){
    const y=first+i*gap;
    txt(String(i+1),301,y,24,38,"#a7b7d9");
    const left=338, width=855;
    txt(value,left,y,Math.min(36,gap*.66),width,line===i?"#ffe484":"#e0eaff","left",700,true);
    if(line===i)underline(value,focus,left,y,width,progress);
  }
  box(265,580,944,62,12,"#102e49");
  txt(note,738,610,30,903,"#99ffdf");
}

// The DNS answer travels back to the client. Only the HTTPS connection
// carries an order. Keep the client on the left throughout the journey.
function route(key,u){
  const [headline,caption]=routes[key];
  const returning=["ip","certificate"].includes(key);
  const x=returning?862-272*u:590+272*u;
  robot(123,411,247,x,384);
  lift(240,198,970,437,pearl,"#bccee9",27);
  txt(headline,725,251,34,900,aqua);
  function node(cx,name,detail,fill=ink,y=402,w=282){
    box(cx-w/2,y-69,w,138,19,fill);
    txt(name,cx,y-20,31,w-24,pearl);
    txt(detail,cx,y+25,27,w-20,"#e5eeff","center",650);
  }
  function arrow(a,b,y,progress=u,color=lilac){
    const sign=Math.sign(b-a);
    path([[a,y],[b,y]],"#dce4f9",9);
    path([[a,y],[a+(b-a)*progress,y]],color,6);
    path([[b-sign*13,y-12],[b,y],[b-sign*13,y+12]],color,6);
    oval(a+(b-a)*progress,y,10,10,gold);
  }
  if(key==="address"){
    box(295,301,861,98,22,"#edf2ff");
    for(const [cx,str,name,color,width] of [[455,"https://","Protocol",ink,194],[728,"shop.example","Host",aqua,330],[1004,"/orders","Path",lilac,213]]){
      txt(str,cx,350,42,width,color,"center",800,true);
      path([[cx,388],[cx,388+49*u]],color,4);
      txt(name,cx,475,33,width,color);
    }
  }else if(key==="reuse"){
    node(469,"Open connection?","Same site",ink,399,352);
    for(const [i,condition,result] of [[0,"Yes","Send securely"],[1,"No","Find the IP"]]){
      const y=342+i*126;
      path([[646,399],[688,399],[688,y],[800,y]],i?lilac:"#b3c1df",5);
      txt(condition,752,y-24,25,80,ink);
      box(803,y-45,353,90,16,i?lilac:"#e3f6f4");
      txt(result,980,y,31,315,i?pearl:aqua);
    }
    oval(688,399+69*u,10,10,gold);
  }else if(key==="checkcert"){
    box(303,302,846,204,22,"#eef8fa");
    ["Name matches shop.example","Within its validity period","Chain ends at a trusted authority"].forEach((text,i)=>{
      const y=341+i*63;
      const show=u>i*.35;
      oval(357,y,20,20,show?aqua:"#b4c4d6");
      if(show)path([[347,y],[355,y+8],[368,y-8]],pearl,4);
      txt(text,400,y,32,707,ink,"left");
    });
  }else if(key==="route"){
    node(440,"Load balancer","POST /orders",ink,398,307);
    for(const [i,state] of ["Healthy","Offline"].entries()){
      const y=340+i*129;
      path([[596,398],[657,398],[657,y],[783,y]],i?"#d8dbeb":aqua,6);
      box(784,y-47,372,94,18,i?"#fff1ee":"#dafff5");
      txt("App "+(i?"B":"A")+"  /  "+state,970,y,32,336,i?coral:aqua);
    }
    oval(658+121*u,340,11,11,gold);
  }else if(key==="tomcat"){
    box(300,294,850,211,22,"#edf0ff");
    txt("Embedded Java web server",725,337,34,792,ink);
    box(338,383,345,91,18,lilac);
    txt("Apache Tomcat",510,430,32,314,pearl);
    txt("or",725,430,29,60,soft);
    box(767,383,345,91,18,pearl);
    txt("Eclipse Jetty",940,430,32,320,ink);
  }else if(key==="dispatch"){
    node(418,"Servlet filters","Check access",aqua,398,259);
    node(727,"Spring MVC","DispatcherServlet",ink,398,270);
    node(1036,"Controller","Create order",lilac,398,258);
    arrow(551,585,398,clamp(u*2));
    arrow(867,901,398,clamp(u*2-1));
  }else if(key==="tcp"){
    node(426,"Web browser","Client");
    node(1025,"Load balancer","Server",aqua);
    ["SYN  Ask","SYN-ACK  Reply","ACK  Confirm"].forEach((label,i)=>{
      const back=i===1, y=348+i*78;
      txt(label,726,y-28,25,280,back?aqua:lilac);
      arrow(back?870:581,back?581:870,y,clamp(u*3-i),back?aqua:lilac);
    });
  }else{
    const lookup=key==="dns"||key==="ip";
    const edge=key==="edge";
    node(426,edge?"Load balancer":"Web browser",edge?"Decrypt request":"Maya’s device");
    node(1025,lookup?"DNS resolver":edge?"Route table":"Load balancer",lookup?"Find the IP":edge?"/orders":"Shop entrance",aqua);
    const payload={dns:"shop.example",ip:"Shop IP address",certificate:"Certificate",encrypted:"8F 32 B4 71",edge:"POST /orders"}[key];
    txt(payload,726,365,30,296,lilac,"center",800,true);
    arrow(returning?870:581,returning?581:870,420);
  }
  lines(caption,725,567,879,31,ink);
}

function ledger(key,u){
  const [sql,state,status,note]=ledgers[key];
  const rollback=key==="rollback", missing=key==="gone"||(rollback&&u>.7);
  const pending=state==="Pending";
  robot(133,389,278,510,missing?550:415);
  lift(251,188,974,463,pearl,"#acbede",24);
  box(273,208,929,80,15,ink);
  txt(sql,304,249,32,864,"#b2ffde","left",700,true);
  for(const [i,v] of ["Product","Quantity","Total","Order state"].entries())
    txt(v,[394,597,794,1048][i],346,26,246,soft);
  if(!missing){
    c.save();if(rollback)c.globalAlpha=1-ease(u/.7);
    box(275,375,923,87,15,pending?"#fff0c7":"#d9f7ef");
    for(const [i,v] of ["NB-7","2","$40.00",rollback?"Pending":state].entries())
      txt(v,[394,597,794,1048][i],419,34,234,ink);
    c.restore();
  }else txt("No matching order",733,418,36,770,coral);
  txt(status,733,520,35,890,missing?coral:aqua);
  lines(note,736,588,890,28,soft);
}

function diagnosis(scene,active,u){
  const [label,value]=scene[active+2].split("|");
  const accent=active?aqua:lilac;
  robot(154,415,298,394+u*550,370);
  lift(300,210,906,396,pearl,"#bdccec",25);
  box(337,249,832,82,16,active?"#def5f1":"#efedff");
  txt(label,753,290,37,790,accent);
  box(337,362,832,145,22,ink);
  c.save();
  c.translate((1-u)*22,0);
  txt(value,753,432,43,764,pearl,"center",750,true);
  c.restore();
  for(const i of [0,1]){
    const x=596+i*313;
    oval(x-123,556,10,10,active===i?accent:"#c6cee4");
    txt(i?"Second check":"First check",x,556,27,203,i===active?ink:soft);
  }
}

function checkoutScene(key,u){
  if(routes[key])route(key,u);
  else if(ledgers[key])ledger(key,u);
  else if(["cart","plus","total","submit","pending","receipt"].includes(key))cart(key,u);
  else throw Error("Unknown shot "+key);
}
function special(film,scene,t,age,p,active){
  const [name,type,one,two]=scene, dark=type==="fact", final=type==="verdict";
  title(film,name,dark,dark?"PAUSE & PREDICT":final?"THE DECISION":"REMEMBER THIS");
  
  if(dark){
    robot(241,416,513,829,active?mix(324,530,age/.38):324);
    lift(458,237,744,178,"#ffffff","#877ded",30);
    lines(one,829,324,680,40);
    box(485,463,690,135,25,"#111b3f","#6465a3",2);
    if(!active)txt("?",833,530,73,550,gold);
    else{
      c.save();c.translate(827,531);const zoom=.94+.06*spring(age/.35);c.scale(zoom,zoom);
      txt(two,0,0,46,615,"#83f2df");c.restore();
    }
  }else if(final){
    robot(1011,404,534,460,445);
    check(121,315,48,age*1.6);
    lines(one,460,445,710,57);

  }else{
    robot(242,420,499,655,active?mix(314,502,p*4):314);
    for(const [i,label] of [one,two].entries()){
      const y=314+188*i;
      c.save(); c.globalAlpha=i>active?.48:1;
      lift(447,y-72,755,142,pearl);
      if(i<=active)check(524,y,36,i<active?1:p*5);else oval(524,y,36,36,"#d0d7e6");
      txt(label,588,y,37,575,ink,"left");c.restore();
    }
  }
}
function branching(film,items,active,p,t){
  const sql=film.id==="sql";
  const stops=sql?[[518,247],[310,473],[959,473]]:[[276,390],[937,286],[937,529]];
  const root=stops[0];
  for(let i=1;i<=2;i++){
    const dest=stops[i],good=sql?i===1&&active>0:i<=active;
    path([root,dest],good?lilac:"#a6b7d8",10);
    const move=sql?clamp((active+p-1)*1.8):active===i?p*1.7:0;
    if(good&&move>0)oval(mix(root[0],dest[0],move),mix(root[1],dest[1],move),13,13,gold);
  }
  if(sql){
    lift(353,202,330,95,ink,"#657dac",20);txt("Split at 50",518,250,39,310,pearl);
    for(const [j,x] of [310,959].entries()){
      const keys=j?[50,64,75,99]:[40,41,42,43];
      lift(x-198,424,396,101,pearl,"#b7c9de");
      for(let k=0;k<4;k++){
        const win=active>=1&&keys[k]===42;
        box(x-184+93*k,438,86,74,12,win?gold:"#e6ecfa");
        txt(""+keys[k],x-141+93*k,477,36,82,ink);
      }
    }
    txt("Keys below 50",310,565,27,370,aqua);
    txt("50 and above",959,565,27,370,soft);
    const follow=ease((active+p-1)*1.8),finish=active===2?ease(p*3):0;
    robot(154,282,216,518-163*follow+444*finish,245+225*follow+155*finish);
    parcel(293+62*follow,255+115*follow,94,"42",1,-.03);
    if(active===2) {path([[398,534],[502,623],[593,623]],lilac,6);lift(590,596,418,58,ink,lilac,17,7);txt("Page 8  /  slot 3",799,625,31,375,pearl);}
  }else{
    const u=active===2?ease(p*4):0;
    for(const [i,[x,y]] of stops.entries()){
      lift(x-212,y-79,424,158,i===active?ink:pearl,i===active?lilac:"#adc5df");
      txt(items[i][1],x,y-24,36,387,i===active?pearl:ink);
      txt(items[i][2],x,y+31,30,384,i===active?"#8fecea":soft);
    }
    const turn=active?ease((active-1+p)*3):0;
    robot(584,323+u*64,265,276+661*turn,390-104*turn+243*u,Math.abs(2*turn-1));
    if(active)parcel(612,453,134,film.id==="scale"?"60/s":"#42",1,-.04);
  }
}
function pool(items,active,p,t){
  const progress=active+p;
  const taken=progress<1?Math.round(ease(p)*9):progress<2?10:9;
  const values=["Worker asks","All busy","Slot returned"];
  robot(217,376,403,811,302+142*ease((progress-.35)*3));
  lift(417,207,786,329,ink,"#6b74a7");
  for(let i=0;i<10;i++){
    const x=510+i%5*150, y=i<5?302:444;
    lift(x-57,y-53,114,106,i<taken?"#a69bff":"#81f2d9",i<taken?lilac:aqua,19);
    txt(String(i+1),x,y-12,35,85);
    txt(i<taken?"Busy":"Free",x,y+26,22,90);
  }
  parcel(319,444,149,active===2?"Close":"Ask",1,-.08);
  txt(values[active],250,610,33,380);
  txt((10-taken)+" of 10 available",803,610,41,703,aqua);
}
function clockScene(items,active,p,t){
  const clock=active===0?0:active===1?14*ease(p*2):14+ease(p*2);
  robot(176,410,357,536+130*Math.sin(clock*Math.PI/30),409-130*Math.cos(clock*Math.PI/30));
  oval(536,419,194,194,"#96aaca");oval(536,409,194,194,pearl);
  for(let k=0;k<12;k++)oval(536+166*Math.sin(k*Math.PI/6),409-166*Math.cos(k*Math.PI/6),6,6,soft);
  const a=clock*Math.PI/30;
  path([[440,353],[536,409],[536+130*Math.sin(a),409-130*Math.cos(a)]],ink,12);
  oval(536,409,13,13,lilac);
  txt("10:"+String(Math.floor(clock)).padStart(2,"0"),966,357,85,418);
  txt(clock>=15?"Expired · 401":"Time check passes",970,460,37,431,clock>=15?coral:aqua);
  txt("15-minute access token",971,525,28,435,soft);
}
// All other lessons have their own running example. The current cue controls
// which request, event or code fragment is visible, independent of scene length.

function dashboard(label,first,second,note,u,ratio){
  robot(145,386,314,580,400);
  lift(284,192,924,459,pearl,"#b9c7df",28);
  txt(label,336,257,39,815,lilac,"left");
  txt(first,336,352,36,818,ink,"left");
  box(336,407,807,37,16,"#e3e9fa");
  box(336,407,Math.max(5,807*u*ratio),37,16,ratio>.84?coral:aqua);
  txt(second,336,503,37,808,ink,"left");
  txt(note,336,585,30,812,soft,"left");
}
function signIn(step,u){
  robot(180,398,371,586,483);
  lift(365,194,783,454,pearl,"#b5c3e0",30);
  txt("Paper & Ink",429,258,38,448,lilac,"left");
  txt(["Your account","Verify your identity","Signed in"][step],429,344,40,673,ink,"left");
  box(429,395,649,76,14,"#edf2fe");
  txt(["maya@example.test","Use your registered security key","One-time code sent to the shop"][step],456,432,31,597,ink,"left");
  box(429,519,649,80,16,step===2?aqua:lilac);
  txt(["Sign in","Confirm sign-in","Continue to your orders"][step],753,560,34,598,pearl);
  if(step<2)cursor(914,552,u);
}
function explain(film,scene,index,active,u){
  const [title,type]=scene;
  const items=scene.slice(2,-1).map(s=>s.split("|"));
  const [symbol,label,note]=items[active];
  if(type==="rows"){
    for(const [i,[symbol,name,detail]] of items.entries()){
      const center=333+i*613, current=active===i;
      c.save();c.globalAlpha=current?1:.65;
      lift(center-273,219,546,361,current?ink:pearl,"#a4b6d9",24);
      txt(symbol==="check"?"Advantage":symbol==="alert"&&name==="Trade-off"?"Disadvantage":name,center,306,39,494,current?gold:ink);
      lines(detail,center,435,490,34,current?pearl:soft);
      c.restore();
    }
    const turn=active?u:0;
    robot(640,508,267,333+613*turn,372,Math.abs(2*turn-1));
    return;
  }
  const demo=examples[film.id]?.[index]?.[active];
  if(!demo)throw Error("Missing visual "+film.id+" / "+index+" / "+active);
  const [value,result]=demo.split("|");
  if(film.id==="identity"&&index===2)return signIn(active,u);
  if(film.id==="rest"&&index===0&&!active)return cart("total",u);
  if(film.id==="mvc"&&index===3&&active===2)return route("dispatch",u);
  if(film.id==="sagas"&&index===3&&active===1)return dashboard(label,value,result,note,u,1);
  if(film.id==="scale"&&index===0)return dashboard(label,value,result,note,u,[1,2/3,1/3][active]);
  if(film.id==="threads"&&index===3)return dashboard(label,value,result,note,u,[.25,.75,.25][active]);
  if(film.id==="payment"&&index===3&&active===2)return cart("receipt",u);
  const y=330+115*u;
  robot(138,395,306,533,y);
  lift(266,195,951,449,pearl,"#acbede",26);
  txt(label,315,263,41,852,lilac,"left");
  box(302,316,875,175,18,ink);
  txt(value,340,363,35,807,pearl,"left",700,true);
  path([[317,425],[327,440],[317,455]],gold,4);
  c.save();c.globalAlpha=ease(u*1.5);c.translate(0,15*(1-u));
  txt(result,340,441,34,805,"#86f7ce","left",720,true);
  c.restore();
  lines(note,741,559,835,34);
}

function opening(film,u,active){
  if(film.id==="checkout"){
    title(film,active?"Can a saved order disappear?":"Follow Maya’s shopping cart",false,"WELCOME");
    cart("cart",u);
    return;
  }
  robot(244,370,507,772,mix(264,471,u));
  txt("WELCOME   /   TECH MASTERY HUB",846,128,26,719,aqua);
  lines(film.title,839,288-14*u,738,57);
  lift(467,424,744,182,pearl,"#b3caff",25);
  lines(film.question,838,513,681,34);
}

const previous=createCanvas(1280,720);
let current,lastShot,lastFrame,transition,captions,terms;
function wrapCaption({end,text}){
  c.font="700 40px Manrope";
  if(c.measureText(text).width<=1130)return {end,rows:[text]};
  const breaks=[...text.matchAll(/ /g)].map(m=>m.index);
  const score=i=>Math.abs(i-text.length/2);
  const at=breaks.sort((a,b)=>score(a)-score(b))[0];
  return {end,rows:[text.slice(0,at),text.slice(at+1)]};
}
const fullMotion=(scene)=>scene[1]==="fan"||scene[0].startsWith("Trace key")||
  scene[0]==="A database connection is borrowed"||scene[0].startsWith("The clock reaches")||scene[1]==="fact";

// After the gesture settles, keep the frame until the next caption or action.
// The encoder expands holds back to the original frame clock.
export function samples(film,timing,count){
  const needed=new Set([count-1]);
  const starts=timing.cues.flat();
  for(const [i,row] of timing.cues.entries()){
    for(const [active,start] of row.entries()){
      const next=starts[starts.indexOf(start)+1]??count;
      const stop=fullMotion(film.scenes[i])||codeShot(film,i,active)?next:Math.min(next,start+46);
      for(let frame=start;frame<stop&&frame<count;frame++)needed.add(frame);
    }
  }
  for(const cue of termCues(film,timing)){
    for(let i=cue.start;i<Math.min(cue.start+12,count);i++)needed.add(i);
  }
  for(const cue of captionCues(film,timing)){
    const frame=Math.ceil(cue.start*timing.fps-1e-7);
    if(frame<count)needed.add(frame);
  }
  return [...needed].sort((a,b)=>a-b);
}
export function draw(film,timing,frame){
  const {fps,cues,frames}=timing;
  const i=cues.findLastIndex(s=>s[0]<=frame);
  const row=cues[i],active=row.findLastIndex(v=>v<=frame);
  const scene=film.scenes[i],[name,type]=scene;
  const end=row[active+1]??cues[i+1]?.[0]??frames;
  const age=(frame-row[active])/fps,t=frame/fps;
  const p=(frame-row[active])/(end-row[active]);
  const u=ease(age/1.45);
  const shot=row[active];
  if(current!==film || frame<=lastFrame){
    captions=[...captionCues(film,timing)].map(wrapCaption);
    terms=termCues(film,timing);
    current=film;
    transition=-Infinity;
  }else if(shot!==lastShot){
    previous.getContext("2d").drawImage(surface,0,0);
    transition=shot;
  }
  lastFrame=frame;lastShot=shot;
  c.drawImage(sets[type==="fact"?1:i%2?0:2],0,0);
  c.save();
  c.translate(115,-4);c.scale(.82,.82);
  if(type==="welcome")opening(film,u,active);
  else if(["fact","recap","verdict"].includes(type))special(film,scene,t,age,type==="fact"?p:u,active);
  else{
    const concept=terms.find(item=>frame>=item.start&&frame<item.end);
    title(film,name,false,"",concept?.term,concept?(frame-concept.start)/fps:0);
    const code=codeShot(film,i,active);
    // Leave the completed underline visible through the trailing speech pause.
    if(type==="diagnosis")diagnosis(scene,active,u);
    else if(code)editor(code,clamp(p/.92));
    else if(type==="demo")checkoutScene(scene[active+2],u);
    else if(fullMotion(scene)){
      const items=scene.slice(2,-1).map(s=>s.split("|"));
      if(type==="fan"||name.startsWith("Trace key"))branching(film,items,active,p,t);
      else if(name==="A database connection is borrowed")pool(items,active,p,t);
      else clockScene(items,active,p,t);
    }else explain(film,scene,film.origin.indexOf(i),active,u);
  }
  c.restore();
  const fade=active===0?.42:.24;
  if(frame-transition<fps*fade){
    c.save();c.globalAlpha=1-ease((frame-transition+1)/(fps*fade));
    c.drawImage(previous,0,0);c.restore();
  }
  c.fillStyle=gradient(0,546,0,578,"#10193200","#101932");
  c.fillRect(0,546,1280,174);
  const cue=captions.find(cue=>cue.end>t+1e-8);
  if(cue)cue.rows.forEach((line,j)=>txt(line,640,630+(j-(cue.rows.length-1)/2)*48,40,1180,pearl,"center",700));
  return surface;
}
