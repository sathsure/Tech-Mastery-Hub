import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { films } from "../ai/web/seminar-data.js";
import { present } from "../ai/web/presentations.js";

export const folder=join(tmpdir(),"hub-presenter");
export const fps=30;
const pronounce = { OAuth:"O auth", OpenID:"open I D", HikariCP:"hee kari C P", Maya:"My ah", JWT:"J W T", Tomcat:"Tom cat", SQL:"sequel", NGINX:"engine X", JSON:"jay son", GitLab:"git lab", Kubernetes:"koo ber net ees", HTTPS:"H T T P S", HTTP:"H T T P", AngularJS:"Angular J S", JavaScript:"Java script", APIs:"A P I's", RAM:"ram", SSDs:"S S D's", PIN:"pin", "I/O":"input output" };
Object.assign(pronounce,{REST:"rest",SOAP:"soap",GET:"get",POST:"post",PUT:"put",PATCH:"patch",DELETE:"delete",PATCHES:"patches",PKCE:"pick see",JDBC:"J D B C",Javax:"Java X",javax:"Java X",RxJS:"R X J S",TypeScript:"type script",CORS:"cores",HttpClient:"H T T P client",WSDL:"whiz dull",URLs:"U R Ls",URIs:"U R Is",IDs:"I Ds",DTO:"D T O",Jackson:"Jackson"});
Object.assign(pronounce,{
 API:"ay pee eye", APIs:"ay pee eyes", ID:"eye dee", IDs:"eye dees", XML:"ex em el", URL:"you are el",XSD:"ex ess dee",
 CPU:"see pee you", GPU:"gee pee you", OpenID:"open eye dee", JVM:"jay vee em", JWT:"jay double you tee",
 HTTP:"aitch tee tee pee", HTTPS:"aitch tee tee pee ess", DNS:"dee en ess", SQL:"sequel", JSON:"Jason",
 HTML:"aitch tee em el", MVC:"em vee see",OAuth:"oh auth", Maya:"Maya", Javax:"java ex",javax:"java ex", JavaScript:"Javascript"
});
function speech(text) {
  return text.replace(/\bidempotency\b/gi,"eye dem potency").replace(/\bidempotence\b/gi,"eye dem potence")
    .replace(/@(Transactional|PostMapping|RequestBody|Valid)\b/g,(_,term)=>"at "+term.replace(/([a-z])([A-Z])/g,"$1 $2"))
    .replace(/\bDispatcherServlet\b/g,"dispatcher servlet")
    .replace(/\bB-tree\b/g,"bee tree")
    .replace(/\b(?:I\/O|[A-Za-z]+)\b/g, word => pronounce[word] ?? (/^[A-Z]{2,}$/.test(word) ? [...word].join(" ") : word));
}
function model(){
  const dir = join(process.env.HUB_MEDIA || join(tmpdir(),"hub-motion"),"vits-piper-en_US-ljspeech-medium");
  return new (createRequire(import.meta.url)("sherpa-onnx-node").OfflineTts)({
    model:{vits:{model:join(dir,"en_US-ljspeech-medium.onnx"),tokens:join(dir,"tokens.txt"),
      dataDir:join(dir,"espeak-ng-data"),noiseScale:.52,noiseScaleW:.59},numThreads:3,provider:"cpu",debug:false}
  });
}
function synth(voice,line){
  const text=speech(line);
  const cache=join(folder,createHash("sha256").update("LJ-1:"+text).digest("hex")+".pcm");
  if(existsSync(cache))return readFileSync(cache);
  const {samples}=voice.generate({text,sid:0,speed:1.04});
  if(samples.length<1000 || samples.length>voice.sampleRate*32)throw Error("Check generated speech for "+text);
  let first=0,last=samples.length;
  while(first<last && Math.abs(samples[first])<.003)first++;
  while(last>first && Math.abs(samples[last-1])<.003)last--;
  first=Math.max(0,first-1150);last=Math.min(samples.length,last+1800);
  const buf=Buffer.alloc((last-first)*2);
  for(let i=first;i<last;i++)buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,samples[i]))*31000),(i-first)*2);
  writeFileSync(cache,buf);
  return buf;
}
export function prepare(selected) {
  mkdirSync(folder,{recursive:true});
  const voice=model(), rate=voice.sampleRate;
  for(const {id,scenes,beats} of selected) {
    const chunks=[], cues=scenes.map(()=>[]), phrases=scenes.map(()=>[]);
    let frames=0;
    for(const [i,scene] of scenes.entries()) {
      for(const [j,group] of beats[i].entries()){
        cues[i].push(frames);
        for(const [k,phrase] of group.entries()){
          const data=synth(voice,phrase.text);
          phrases[i].push(frames);
          const lead=j===0&&k===0?10:2;
          const thinking=scene[1]==="fact" && j===0;
          // Leave the full question on screen for 1.5 seconds before the answer.
          const pause=thinking?Math.round(1.5*fps):k<group.length-1?10:j===beats[i].length-1?14:6;
          const length=Math.ceil(data.length*fps/(rate*2))+lead+pause;
          const chunk=Buffer.alloc(Math.round(length*rate/fps)*2);
          data.copy(chunk,Math.round(lead*rate/fps)*2);
          chunks.push(chunk);
          frames+=length;
        }
      }
    }
    if(frames/fps<30 || frames/fps>600)throw Error(id+" outside duration range");
    writeFileSync(join(folder,id+".pcm"),Buffer.concat(chunks));
    writeFileSync(join(folder,id+".json"),JSON.stringify({fps,rate,frames,cues,phrases}));
    console.log(id,Math.round(frames/fps),"seconds");
  }
}
if(process.argv[1]?.endsWith("seminar-audio.mjs")) prepare(films.filter(f=>process.argv.length===2||process.argv.includes(f.id)).map(present));
