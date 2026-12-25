// Optional media build. Run from the repo root with playwright-core and ffmpeg on PATH.
// The tutor serves the finished MP4 and GIF without either tool.
import { readFileSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { journey } from "../ai/web/journey.js";
const {chromium} = createRequire(import.meta.url)("playwright-core");
const ffmpeg = process.env.FFMPEG || "ffmpeg";
const browser = await chromium.launch({channel:"chrome",headless:true});
try {
  const page = await browser.newPage();
  await page.evaluate(async ({font,steps}) => {
    const face = new FontFace("Manrope", "url(data:font/woff2;base64," + font + ")", {weight:"200 800"});
    document.fonts.add(await face.load());
    const canvas = document.createElement("canvas");
    canvas.width = 1152;
    canvas.height = 648;
    const c = canvas.getContext("2d");
    const ink = "#172442", blue = "#5445dd", mint = "#087868";
    const box = (x,y,w,h,r,color) => {
      c.fillStyle = color;
      c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
    };
    const dot = (x,y,r,color) => {
      c.fillStyle = color;
      c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
    };
    const write = (str,x,y,size,color,weight=700) => {
      c.fillStyle = color; c.font = weight+" "+size+"px Manrope"; c.fillText(str,x,y);
    };
    c.textAlign="center";
    window.draw = frame => {
      const step = Math.floor(frame/90), t = frame%90/90;
      const focus = [0,1,2,0,3][step];
      const data = steps[step];
      box(0,0,1152,648,0,"#f5f6ff");
      for(let x=8;x<1152;x+=22) for(let y=12;y<378;y+=22) dot(x,y,1,"#dadcf6");
      box(426,26,300,44,22,"#e6e5ff");
      write("CHECKOUT    /    0"+(step+1)+"  OF  05",576,55,19,blue,800);
      const xs = [162,438,714,990];
      box(162,212,828,6,3,"#c4c6e6");
      const start = [0,0,1,2,2][step];
      const progress = (1-Math.cos(Math.PI*Math.min(1,t*1.9)))/2;
      const px = xs[start]+(xs[focus]-xs[start])*progress;
      box(Math.min(px,xs[start]),211,Math.abs(px-xs[start]),8,4,blue);
      dot(px,215,19,"#b2afff"); dot(px,215,11,blue);
      xs.forEach((x,i) => {
        c.save(); c.translate(x,214);
        const active = i===focus;
        if(active) c.scale(1.07,1.07);
        box(-100,-106,200,215,25,active?blue:"#dcdff1");
        box(-97,-103,194,209,22,"white");
        c.translate(0,-20);
        if(i===0) {
          box(-66,-46,132,92,10,ink); box(-60,-40,120,78,6,"#ebeaff");
          for(let j=0;j<3;j++) dot(-51+10*j,-31,3,blue);
          box(-36,-14,72,36,8,blue); write("Buy",0,11,20,"white");
          box(-74,48,148,6,3,"#9a9ce6");
        } else if(i===1) {
          for(const y of [-54,-15,24]) {
            box(-60,y,120,32,7,blue); dot(-45,y+16,5,"#86fae2"); box(-20,y+13,60,6,3,"#b6baf6");
          }
        } else if(i===2) {
          for(const y of [19,-10,-39]) {
            box(-51,y,102,38,11,mint);box(-51,y-8,102,21,11,"#83ead3");dot(36,y+23,4,"white");
          }
        } else {
          box(-46,-54,92,116,8,"#ffe7bd");
          for(const y of [-35,-16,3]) box(-30,y,60,6,3,"#935511");
          dot(37,44,27,mint);write("✓",37,54,27,"white");
        }
        write(["Browser","API","Database","Worker"][i],0,101,23,active?blue:ink);
        c.restore();
      });
      box(348,354,456,44,22,"#e0f6f2");
      write(data.example,576,383,20,mint);
      write(data.title,576,466,43,ink,800);
      data.lines.forEach((line,i)=>write(line,576,521+40*i,27,ink,500));
      for(let j=0;j<5;j++) {
        box(64+206*j,609,196,8,4,"#d8d9f0");
        if(j<=step) box(64+206*j,609,196*(j===step?t:1),8,4,blue);
      }
      return canvas.toDataURL().split(",")[1];
    };
  },{font:readFileSync("ai/web/manrope.woff2").toString("base64"),steps:journey});
  const video = "ai/web/checkout.mp4";
  const encoder = spawn(ffmpeg,["-loglevel","error","-y","-framerate","15","-f","image2pipe","-vcodec","png","-i","-","-pix_fmt","yuv420p","-vcodec","libx264","-crf","19","-movflags","+faststart",video],{stdio:["pipe","inherit","inherit"]});
  const exit = once(encoder,"exit");
  for(let frame=0;frame<450;frame++) {
    const png = Buffer.from(await page.evaluate(n=>window.draw(n),frame),"base64");
    if(!encoder.stdin.write(png)) await once(encoder.stdin,"drain");
  }
  encoder.stdin.end();
  if ((await exit)[0]) throw new Error("Could not encode checkout film");
  execFileSync(ffmpeg,["-loglevel","error","-y","-i",video,"-vf","crop=1152:270:0:80,setpts=PTS/3,fps=9,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer","-loop","-1","ai/web/checkout.gif"]);
} finally { await browser.close(); }
