// With the Hub running, render the actual request player into a silent study GIF.
// Requires Chrome, playwright-core and ffmpeg (set FFMPEG to override the executable).
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
const { chromium }=createRequire(import.meta.url)("playwright-core");
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
  const page=await browser.newPage({viewport:{width:1360,height:850},reducedMotion:"reduce"});
  await page.goto((process.env.TUTOR_URL || "http://127.0.0.1:8787/")+"?view=fundamentals");
  const player=page.locator(".fn-request .fn-player");
  await player.waitFor();
  await page.evaluate(async()=>{
    document.documentElement.dataset.theme="light";
    await document.fonts.ready;
  });
  await page.addStyleTag({content:`
    .fn-request .fn-player { width:840px; border-radius:0; border:0 }
    .fn-request .fn-player header { font-size:19px; padding:16px 20px }
    .fn-request header a, .fn-request .fn-run, .fn-request footer { display:none }
    .fn-request .fn-explain { font-size:19px; min-height:95px; padding:15px 20px }
    .fn-request .fn-payload code { font-size:17px }
    .fn-request .fn-payload { min-width:340px }
    .fn-request progress { width:100%; height:8px; display:block; accent-color:#5752df }
  `});
  const count=await player.evaluate(p=>{
    const progress=document.createElement("progress");
    progress.max=Number(p.querySelector("input").max)+1;
    p.append(progress);
    return progress.max;
  });
  const frames=[];
  for(let i=0;i<count;i++) {
    await player.evaluate((p,i)=>{
      const slider=p.querySelector("input");
      slider.value=i;
      slider.dispatchEvent(new Event("input"));
      p.querySelector("progress").value=i+1;
      p.querySelector("header strong").textContent="Angular to SQL  ·  Order #42";
      p.querySelector(".fn-run").textContent="";
      p.querySelector("header").dataset.step=i+1;
    },i);
    // Move the request marker between stations, then hold the caption for reading.
    for (const fraction of i ? [.22,.40,.60,.78,1] : [1]) {
      await player.evaluate((p,{i,fraction})=>{
        const x=5-Math.abs(i-1+fraction-5);
        p.querySelector(".fn-rail").style.setProperty("--station",x);
      },{i,fraction});
      const frame=await player.screenshot();
      for(let j=0;j<(fraction===1 ? 24 : 1);j++) frames.push(frame);
    }
  }
  const result=spawnSync(process.env.FFMPEG||"ffmpeg",[
    "-loglevel","error","-y","-f","image2pipe","-framerate","8","-vcodec","png","-i","pipe:0",
    "-filter_complex","split[one][two];[one]palettegen[palette];[two][palette]paletteuse=dither=bayer",
    "-loop","0","ai/web/angular-to-sql.gif"
  ],{input:Buffer.concat(frames),windowsHide:true});
  if(result.error) throw result.error;
  if(result.status!==0) throw Error(result.stderr.toString());
  console.log(count,"stages,",frames.length/8,"seconds");
} finally { await browser.close(); }
