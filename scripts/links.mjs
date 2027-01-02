// Check local paths against exact on-disk spelling even on case-insensitive systems.
import {readFileSync,readdirSync} from "node:fs";
import {resolve,dirname,relative,sep} from "node:path";
const directories=new Map();
function exists(path){
  let base=process.cwd();
  for(const part of relative(base,path).split(sep).filter(Boolean)){
    if(part==="..")return false;
    if(!directories.has(base))directories.set(base,new Set(readdirSync(base)));
    if(!directories.get(base).has(part))return false;
    base=resolve(base,part);
  }
  return true;
}
const files=["README.md","CONTRIBUTING.md","ai/web/README.md","AGENTS.md",
  ...["docs/architecture","docs/project"].flatMap(dir=>readdirSync(dir).filter(p=>p.endsWith(".md")).map(p=>dir+"/"+p))];
let checked=0;
for(const file of files){
  for(const [,href] of readFileSync(file,"utf8").matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)){
    if(/^\w+:/.test(href))continue;
    checked++;
    if(!exists(resolve(dirname(file),decodeURIComponent(href)))){
      console.error(file,href);
      process.exitCode=1;
    }
  }
}
console.log("Checked",checked,"local document paths");
