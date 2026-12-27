// Rebuild and publish one or more chapters. All assets are created locally.
// Usage: node scripts/seminar-video.mjs checkout rest     (omit IDs for all)
import { prepare } from "./seminar-audio.mjs";
import { present } from "../ai/web/presentations.js";
import { films } from "../ai/web/seminar-data.js";
import { execFileSync } from "node:child_process";
const ids=process.argv.slice(2);
if(ids.some(id=>!films.some(f=>f.id===id)))throw Error("Unknown chapter ID");
const selected=films.filter(f=>!ids.length || ids.includes(f.id)).map(present);
prepare(selected);
await import("./seminar-robot.mjs");
for(const publish of ["","1"]){
  execFileSync(process.execPath,["scripts/seminar-export.mjs",...ids],{
    stdio:"inherit",windowsHide:true,
    env:{...process.env,PUBLISH:publish,STILLS:"",PREVIEW:""}
  });
}
