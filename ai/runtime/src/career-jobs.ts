// Public listings only. The browser scores matches locally, so a CV never reaches this route.
const boards = [
  ["okta","Okta","www.okta.com"],["rubrik","Rubrik","www.rubrik.com"],
  ["mongodb","MongoDB","www.mongodb.com"],["databricks","Databricks","databricks.com"]
];
const skills = [
  "Java","Spring Boot","Spring Security","Hibernate","JPA","JDBC","Kotlin","JavaScript","TypeScript","Angular","React","Vue","Node.js","HTML","CSS","C++","C#",".NET","Python","Ruby","Scala","Golang","Rust","PHP","Swift","Android","iOS",
  "SQL","MySQL","PostgreSQL","Redis","Oracle","Snowflake","Spark","Hadoop","Airflow","Kafka","RabbitMQ","gRPC","GraphQL","REST API","Microservices","System Design","Data Structures","Algorithms",
  "AWS","Azure","GCP","Kubernetes","Docker","Helm","Terraform","Ansible","Linux","Git","GitHub","Jenkins","CI/CD","Maven","Gradle","Jira","Selenium","JUnit","Cypress","Playwright","Jest","Mockito",
  "Machine Learning","Data Science","Deep Learning","LLM","RAG","PyTorch","TensorFlow","NLP","Generative AI","Tableau","Power BI","Excel","Figma","UX","SRE","Networking","TCP/IP","DNS","TLS","OAuth","SAML","IAM","SSO","Cybersecurity","Observability","Prometheus","Grafana","Splunk","Agile","Scrum"
];
const aliases:Record<string,string[]>={
  "Spring Boot":["SpringBoot"],"PostgreSQL":["Postgres"],"Golang":["Go programming","Go language"],"Node.js":["NodeJS"],
  "REST API":["REST APIs","RESTful"],"Kubernetes":["K8s"],"GCP":["Google Cloud"],"AWS":["Amazon Web Services"],
  "LLM":["LLMs","large language models"],"Machine Learning":["ML"],"Generative AI":["GenAI"],"React":["ReactJS","React.js"],"CI/CD":["CICD","CI CD"]
};
const vocabulary=skills.map(name=>[name,...(aliases[name]??[])]);
const matchers=vocabulary.map(words=>new RegExp("(?<![a-z0-9])(?:"+words.map(w=>w.replace(/[.*+?^$()|[\]{}\\]/g,"\\$&")).join("|")+")(?![a-z0-9])","i"));
// Greenhouse embeds company descriptions and hiring disclosures in content.
// Ignore those sections before extracting skills (for example, automated screening notices).
function description(html:string) {
  const plain=html.replaceAll("&lt;","<").replaceAll("&gt;",">").replaceAll("&quot;",'"')
    .split('<div class="content-conclusion"')[0]
    .replace(/<div class="content-intro">[\s\S]*?<\/div>/gi," ")
    .replace(/<[^>]{1,500}>/g," ").replaceAll("&amp;","&").replaceAll("&nbsp;"," ").replace(/\s+/g," ");
  return plain.split(/About MongoDB\b|MongoDB[’']s mission is|MongoDB empowers innovators|To drive the personal growth/i)[0]
    .replace(/\b(?:can|to|will|you|who) excel\b/gi," ");
}
interface Posting {title:string;location:{name:string};content:string;absolute_url:string;updated_at:string}
async function collect([id,company,domain]:string[]) {
  const response=await fetch("https://boards-api.greenhouse.io/v1/boards/"+id+"/jobs?content=true",{
    signal:AbortSignal.timeout(16000),redirect:"error"
  });
  if(!response.ok)throw new Error("Job board unavailable");
  const {jobs}=await response.json() as {jobs:Posting[]};
  return jobs.flatMap(job=>{
    const location=job.location?.name;
    if(!location || !/\b(india|bengaluru|bangalore|chennai|hyderabad|mumbai|pune|delhi|gurugram|gurgaon|noida)\b/i.test(location))return [];
    if(!job.title || !job.content || !URL.canParse(job.absolute_url))return [];
    const link=new URL(job.absolute_url);
    if(link.protocol!=="https:" || ![domain,"job-boards.greenhouse.io","boards.greenhouse.io"].includes(link.hostname))return [];
    const text=job.title+" "+description(job.content);
    const tags=skills.filter((_,i)=>matchers[i].test(text));
    return [{company,title:job.title,location,url:link.href,tags,updated:job.updated_at}];
  });
}
type Listing=Awaited<ReturnType<typeof collect>>[number];
const retryAfter=new Map<string,number>();
const cache=new Map<string,{time:number;jobs:Listing[]}>();
let pending:Promise<unknown>|undefined;
async function snapshot(){
  const sources=await Promise.all(boards.map(async board=>{
    const company=board[1];
    let data=cache.get(company),failed=(retryAfter.get(company)??0)>Date.now();
    if(!failed && (!data || Date.now()-data.time>=3600000)){
      try{
        const jobs=await collect(board);
        data={time:Date.now(),jobs};
        cache.set(company,data);
      }catch{failed=true;retryAfter.set(company,Date.now()+60_000);}
    }
    const freshEnough=data && Date.now()-data.time<86400000;
    return {company,failed,time:freshEnough?data?.time:null,jobs:freshEnough?data?.jobs??[]:[]};
  }));
  return {sources:sources.map(({company,failed,time})=>({company,failed,time})),vocabulary,
    jobs:[...new Map(sources.flatMap(s=>s.jobs).map(j=>[j.url,j])).values()]};
}
export function careerJobs(){
  pending??=snapshot().finally(()=>{pending=undefined;});
  return pending;
}
