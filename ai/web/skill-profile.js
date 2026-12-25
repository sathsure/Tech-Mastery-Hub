// Only validated catalog names are stored. The full profile is independent
// of the much smaller list of skills sent to a mock interview.
import { tools } from "./brain-data.js";
import { providers, services, servicesFor } from "./cloud-catalog.js";
import { choices } from "./brain-links.js";

export const profileKey="tmh.skills.v1";
export const categories={
  known:["Known","#16A34A","Saved from your résumé or added by you"],
  related:["Related","#2563EB","Likely foundations or companions"],
  recommended:["Recommended","#9333EA","Skills worth learning next"],
  alternative:["Alternative","#EA580C","Another way to do a similar job"],
  unrelated:["Unrelated","#9CA3AF","No close match in the current map"]
};
const normalize=value=>value.trim().toLowerCase().replace(/[ ._-]/g,"");
const names=new Map();
for(const t of tools.values()) for (const alias of t.aliases) names.set(normalize(alias),t.id);
for(const t of tools.values()) names.set(normalize(t.name),t.id);
for(const [label,id] of Object.entries({
  "CI/CD":"ci",CICD:"ci",OAuth:"oauth",WCAG:"wcag",VueJS:"vue",AngularJS:"angularjs",
  "Spring Boot":"boot",Spring:"spring",K8s:"k8s",GCP:"gcp",AWS:"aws",Helm:"helm",JMS:"jms",
  "Infrastructure as code":"iac","Image registry":"registry",HTML5:"html",CSS3:"css",
  "Google Cloud":"gcp","Oracle Cloud":"oraclecloud",Microservice:"micro",
  "Rabbit MQ":"rabbit","AWS OpenSearch":"awssearch","CloudWatch":"cw",EC2:"ec2",S3:"s3",Lambda:"lambda",LLMs:"llm"
})) names.set(normalize(label),id);
export const skillId=name=>names.get(normalize(name)) || "";
export const canonicalSkill=name=>tools.get(skillId(name))?.name || name;
const topicSkills={javascript:"js",typescript:"ts",spring:"boot","spring-security":"springsec",microservices:"micro","rest-api":"rest","database/sql":"sql",nodejs:"node",caching:"redis"};
export function profileCatalog(interview) {
  const byName=new Map();
  // Interview aliases can include neighboring products. On a personal map,
  // EC2 must match EC2 alone, and CI/CD must never imply Jenkins.
  const ambiguous=/^(?:API|MQ|session|login|cookie|tools?|Py|Sentinel tools|Sentinel|OCI|AMQP|forms?|markup|permissions|metrics|version control|accessibility|load testing|reverse proxy|load balancer|ORM|OCR|Jasper|ShiftLeft|BOM|HTTPS)$/i;
  for (const item of [...tools.values(),...interview]) {
    const name=canonicalSkill(item.name);
    if(!byName.has(name)) byName.set(name,{name,aliases:[]});
    const row=byName.get(name);
    for (const alias of [item.name,...item.aliases]) {
      if(alias===name || ambiguous.test(alias) || row.aliases.includes(alias)) continue;
      if(skillId(alias) && canonicalSkill(alias)!==name) continue;
      row.aliases.push(alias);
    }
  }
  return [...byName.values()];
}
const read=()=>{
  try {
    const list=JSON.parse(localStorage.getItem(profileKey) || "[]");
    return new Set(Array.isArray(list)?list.filter(s=>typeof s==="string"&&s.length<=100):[]);
  } catch {return new Set();}
};
let saved=read();
export const savedNames=()=>[...saved];
export function saveSkills(values) {
  const next=new Set(values.map(canonicalSkill));
  try {
    if(next.size) localStorage.setItem(profileKey,JSON.stringify([...next]));
    else localStorage.removeItem(profileKey);
  } catch {return false;}
  saved=next;
  states=classifySkills(saved);
  window.dispatchEvent(new Event("tmh-skills"));
  return true;
}

// Blue suggestions are foundations. Purple suggestions are useful next steps.
// Only explicitly saved skills can ever be green. Suggestions do not recurse.
const rules={
  angular:["ts js html css rxjs","rest git jasmine playwright"], react:["js html css","ts jest playwright storybook"],
  vue:["js html css","ts vitest playwright"],ts:["js","jest"],js:["html css dom","ts node"],scss:["css sass","storybook"],
  html:["css","js wcag"], css:["html","sass wcag"], rxjs:["js ts","angular"],node:["js","ts rest docker"],
  java:["jvm jdk","boot junit maven git"],boot:["java spring di","rest micro docker k8s junit sql"],spring:["java di","boot junit"],
  springsec:["spring java authn authz","jwt oauth"],jpa:["java sql","hibernate jdbc"],hibernate:["jpa sql jdbc","springdata"],
  micro:["rest http","docker k8s eda kafka"],rest:["http json","gateway authn"],kotlin:["jvm","java gradle"],
  python:["","git docker"],git:["","github ci"],ci:["git","docker cd"],jenkins:["ci git","docker k8s"],
  docker:["oci registry","k8s ci"],k8s:["oci registry pod","helm prom grafana"],helm:["k8s","ci"],openshift:["k8s","helm"],
  eda:["","rabbit kafka"],jms:["java","ibmmq rabbit eda"],ibmmq:["","jms eda"],rabbit:["","eda"],kafka:["eda","outbox"],
  sql:["","postgres mysql"],postgres:["sql","liquibase"],mysql:["sql","liquibase"],mariadb:["sql","liquibase"],
  rag:["embedding llm vector","chain"],chain:["llm","rag"],grafana:["","prom"],prom:["","grafana"],
  aws:["","ec2 s3 iam lambda"],azure:["","azvm azblob azrbac azfn"],gcp:["","gce gcs giam gke"]
};

const reasons={
  angular:{
    ts:"Angular components are usually written in TypeScript.",
    js:"The browser runs JavaScript compiled from your Angular code.",
    html:"An Angular template uses HTML to describe the screen.",
    css:"CSS styles the elements in an Angular template.",
    rxjs:"Angular’s HTTP client returns RxJS Observables.",
    jasmine:"Test a component’s behavior before showing it in the browser.",
    playwright:"Check an Angular sign-in flow in a real browser."
  },
  java:{
    jdk:"The JDK includes the compiler that turns Java into bytecode.",
    jvm:"The JVM runs your compiled Java classes.",
    junit:"Test a Java method with known inputs and expected results.",
    maven:"Build Java code and download its library dependencies.",
    git:"Track changes to Java code and review them with teammates."
  },
  boot:{
    rest:"Expose Spring Boot endpoints that a web app can call.",
    sql:"Read and update database rows from a Spring Boot service.",
    micro:"Learn when it helps to split a Spring Boot application into services.",
    docker:"Package a Spring Boot service into a container image.",
    k8s:"Roll out several copies of a containerized Spring Boot service."
  },
  k8s:{helm:"Install the resources for a Kubernetes app together as a chart."},
  docker:{k8s:"Run several copies of a Docker-built image across worker nodes."}
};
const companionPairs=new Set(["sass scss","js ts","k8s openshift","ec2 lambda","bedrock sagemaker"]);

export function classifySkills(values) {
  const states=new Map();
  const ids=[...new Set([...values].map(skillId).filter(id=>tools.has(id)))];
  const add=(id,key,hint)=>{if (tools.has(id)&&!states.has(id)) states.set(id,{key,hint});};
  for (const id of ids) add(id,"known","Saved in your skills.");
  if(ids.includes("java") && ids.includes("boot") && ids.includes("angular")) {
    add("micro","recommended","See when to split the Java API behind an Angular app into smaller Spring Boot services.");
    add("docker","recommended","Package the Java service behind your Angular app as a Docker image.");
    add("k8s","recommended","Deploy and scale the Java service that handles requests from Angular.");
  }
  for (const id of ids) {
    const label=tools.get(id).name;
    for(const other of (rules[id]?.[0] || "").split(" ")) add(other,"related",reasons[id]?.[other] || "Often used with "+label+".");
    const service=services.get(id);
    if(service) add(service.provider,"related",label+" is part of this cloud platform.");
  }
  for (const id of ids) {
    const label=tools.get(id).name;
    for(const other of (rules[id]?.[1] || "").split(" ")) add(other,"recommended",reasons[id]?.[other] || "A useful next step after "+label+".");
    if(providers.has(id) && !rules[id]) for(const service of servicesFor(id).slice(0,3)) add(service,"recommended","A starting point for "+label+".");
  }
  for(const choice of choices) {
    const selected=choice.ids.find(id=>ids.includes(id));
    if (!selected || companionPairs.has(choice.ids.join(" "))) continue;
    for (const id of choice.ids) add(id,"alternative",tools.get(selected).name+" shares this job. "+choice.job+".");
  }
  for(const id of ids) {
    const entry=tools.get(id);
    if (providers.has(id)) {
      for(const service of servicesFor(id)) add(service,"related","Part of the "+entry.name+" service catalog.");
      continue;
    }
    for(const edge of entry.connections) {
      const other=edge.from===id?edge.to:edge.from;
      if(services.has(other) && !services.has(id)) continue;
      add(other,"related",tools.get(edge.from).name+" "+edge.verb+" "+tools.get(edge.to).name+".");
    }
  }
  return states;
}
let states=classifySkills(saved);
export function skillStatus(id) {
  if(!saved.size || !tools.has(id)) return null;
  return states.get(id) || {key:"unrelated",hint:"No close connection to your saved skills is mapped yet."};
}
export function skillCounts() {
  const counts=Object.fromEntries(Object.keys(categories).map(key=>[key,0]));
  if(saved.size) for(const id of tools.keys()) counts[skillStatus(id).key]++;
  return counts;
}
export function skillNameDot(name) {
  const id=skillId(name);
  return id ? dot(id) : topicDot("",name);
}
export function topicDot(id,label) {
  const key=topicSkills[id]||id;
  if(tools.has(key)) return dot(key);
  const extra={ai:"AI",agile:"Agile",observability:"Observability"};
  return saved.has(extra[id]||label) ? marker({key:"known",hint:"Saved in your skills."}) : "";
}
export const dot=id=>marker(skillStatus(id));
function marker(state) {
  if(!state) return "";
  const [label,color]=categories[state.key];
  const hint=(label+" skill. "+state.hint).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
  return `<span class="skill-dot" role="img" aria-label="${hint}" title="${hint}" data-level="${state.key}" style="--dot:${color}"></span>`;
}
if(typeof window!=="undefined") window.addEventListener("storage",e=>{
  if(e.key===profileKey || e.key===null) {
    saved=read();
    states=classifySkills(saved);
    window.dispatchEvent(new Event("tmh-skills"));
  }
});
