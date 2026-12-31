import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Evidence } from "./chat-contracts.js";
import { REPOSITORY_ROOT } from "./question-indexer.js";
import { TOPIC_LABELS, topicLabel } from "./topic-labels.js";

// The guide, chat topic menu and exact concept answers share one set of edited notes.
// Only known topic IDs can select a file. The larger interview index is for specific searches.
export const guides = new Map<string, {sheet:string; concepts:Evidence[]; technical:boolean}>();
export const conceptSources = new Map<string, Evidence>();
const matches = new Map<string, Evidence[]>();
const normalize = (value:string) => value.trim().toLowerCase().replace(/[\x60?!]+/g,"")
  .replace(/^(?:explain |what (?:is|are) )(?:the |a |an )?/,"")
  .replace(/ (?:with )?(?:an? )?(?:real[- ](?:world|time) |practical )?(?:examples?|use cases?)$/,"")
  .replace(/\s+/g," ");

function register(label:string, note:Evidence) {
  const key=normalize(label);
  const items=matches.get(key) ?? [];
  if (!items.includes(note)) items.push(note);
  matches.set(key,items);
}

export function conceptPrompt(note:Evidence) {
  const topic=note.topics[0];
  if (topic==="java" && note.question==="List, Set and Map") return "What is the Collections Framework?";
  return "Explain "+note.question+" in "+topicLabel(topic);
}

const aliases: Record<string, string[]> = {
  "IoC and dependency injection":["spring dependency injection","constructor injection","spring ioc","dependency injection","IoC"],
  "Controller, service and repository":["spring layers","controller vs service vs repository","service layer"],
  "Transactions and rollback":["@Transactional","spring transactions","spring boot transactions","spring rollback"],
  "Spring Data JPA and N+1 queries":["N+1 queries","N+1 problem","spring data jpa"],
  "Bean scopes":["bean scope","spring beans","spring bean scopes","singleton scope"],
  "REST controller":["@RestController","spring rest controller","rest controllers"],
  "Spring AOP and proxies":["spring proxies","spring aop"],
  "HashMap, equals and hashCode":["HashMap","equals and hashCode","how does hashmap work"],
  "List, Set and Map":["list","java list","java collections","list vs set vs map","collections framework"],
  "While loops":["while","while loop","java while"],
  "HTTP methods and idempotency":["GET","HTTP GET","GET request"],
  "Values, types and variable scope":["let","javascript let","let vs const"],
  "JDK, JRE and JVM":["JDK vs JRE vs JVM"],
  "Change detection and OnPush":["angular change detection","OnPush"],
  "Choosing a hook":["react hooks","react hook"],
  "Effects and cleanup":["useEffect","react useEffect"],
  "Promises, async/await and the event loop":["javascript event loop","js event loop"],
  "Generics":["typescript generics"],
  "Signals and computed values":["angular signals","computed signals"],
  "HttpClient, RxJS and switchMap":["angular HttpClient","switchMap"],
  "Inputs, outputs and shared state":["angular inputs and outputs","@Input and @Output"],
  "INNER JOIN and LEFT JOIN":["SQL joins","SQL join","inner join vs left join","left join"],
  "Indexes and query plans":["SQL indexes","database indexes"],
  "Transactions and ACID":["ACID","SQL transactions"],
};

for (const topic of [...Object.keys(TOPIC_LABELS),"map"]) {
  const slug=topic.replaceAll("/","-");
  const revision="knowledge/cheat-sheets/"+slug+".md";
  const technical=existsSync(resolve(REPOSITORY_ROOT,revision));
  const path=technical ? revision : "knowledge/guide-notes/"+slug+".md";
  if (!technical && !existsSync(resolve(REPOSITORY_ROOT,path))) continue;
  const sheet=readFileSync(resolve(REPOSITORY_ROOT,path),"utf8").replace(/\r\n/g,"\n").trim();
  const lines=sheet.split("\n");
  const concepts: Evidence[]=[];
  let fenced=false;
  const starts:number[]=[];
  lines.forEach((line,i)=>{
    if (/^(?:\x60{3}|~~~)/.test(line)) fenced=!fenced;
    if (!fenced && line.startsWith("## ")) starts.push(i);
  });
  for (const [index,start] of starts.entries()) {
    const end=starts[index+1] ?? lines.length;
    const question=lines[start].slice(3).replace(/[\x60*]/g,"").trim();
    const answer=lines.slice(start+1,end).join("\n").trim();
    const note:Evidence={
      n:1, id:path+"#L"+(start+1), kind:"question", question, path, topics:[topic],
      relatedTopics:[], section:[topicLabel(topic)], startLine:start+1, endLine:end,
      answer, summary:answer.split("\n")[0], matchedBy:"name", visuals:[],
      codeLanguages:[...answer.matchAll(/^\x60{3}([\w-]+)/gm)].map(match=>match[1]),
    };
    concepts.push(note);
    conceptSources.set(note.id,note);
    register(conceptPrompt(note),note);
    register(question,note);
    register(topicLabel(topic)+" "+question,note);
    for (const alias of aliases[question] ?? []) register(alias,note);
  }
  guides.set(topic,{sheet,concepts,technical});
}

export function guideAnswer(message:string,topic?:string) {
  const candidates=matches.get(normalize(message))?.filter(item=>!topic || item.topics[0]===topic);
  return candidates?.length===1 ? candidates[0] : undefined;
}
