import { employerGuides, employerQuestions } from "./employer-questions.js";
import { interviewBank, type InterviewPrompt } from "./interview-bank.js";
import type { QuestionEntry } from "./question-index-contracts.js";

// Only these public skill labels can be included in a résumé session. No document data is needed.
const aliases: Record<string,string[]> = {
  Java:["JDK","JVM","J2EE","Java EE","Jakarta EE"], "Spring Boot":["Spring","SpringBoot","Spring MVC"],
  "Spring Security":[], "Spring Cloud":[], Angular:["AngularJS"], React:["ReactJS","React.js"],
  JavaScript:["JS","ECMAScript"], TypeScript:[], "Node.js":["NodeJS","Node JS"], "Express.js":["ExpressJS"],
  HTML:["HTML5"], CSS:["CSS3"], "REST API":["RESTful","REST","REST APIs"], Python:[], SQL:["T-SQL","PL/SQL","SQL Server"],
  PostgreSQL:["Postgres"], MySQL:[], MongoDB:[], AWS:["Amazon Web Services","EC2","S3","SageMaker","Bedrock"],
  Docker:[], Kubernetes:["K8s"], "CI/CD":["CICD","CI CD"], "Machine learning":["ML","Deep Learning","Scikit-learn"],
  AI:["Artificial Intelligence","GenAI","LLM","LLMs","Generative AI"], RAG:["retrieval augmented generation"],
  "System Design":["HLD","LLD"], Testing:["Test automation","QA"], Microservices:["Microservice"],
  "Data Engineering":["ETL","Data pipeline"], Observability:["SRE","OpenTelemetry"], "Design Patterns":["SOLID"],
  "C#":["C Sharp"], ".NET":["ASP.NET","dotnet"], "C++":[], "Next.js":["NextJS"], "Vue.js":["VueJS"],
  Git:[], JavaFX:[], JPA:["Spring Data JPA"], Kafka:["Apache Kafka"], JUnit:["JUnit5"],
};
const other = "RxJS,Angular Material,Redis,GitHub,GitLab,Jenkins,Terraform,Linux,DevOps,Azure,GCP,CloudFormation,OpenShift,Prometheus,Grafana,Splunk,CloudWatch,Ansible,Nginx,Kong,Postman,GraphQL,Hibernate,JDBC,MySQL,MariaDB,Oracle,Snowflake,Spark,Airflow,Pandas,NumPy,Tableau,Power BI,TensorFlow,PyTorch,OpenCV,LangChain,Weaviate,Milvus,ChromaDB,JUnit,Mockito,Maven,Gradle,Selenium,Cypress,Playwright,JMeter,Karma,Jest,Jasmine,PHP,Laravel,Kotlin,Quarkus,Camunda,Drools,IBM MQ,Solace,RabbitMQ,JMS,Spring WebFlux,Tomcat,Servlets,JSP,Struts,OAuth,JWT,Agile,Scrum,Jira,Confluence,Bitbucket,SonarQube,Liquibase,Spinnaker,Dynatrace,Kibana,Fortify,Apigee,OData,WebLogic,WebSphere,ServiceNow,Storybook,WCAG,n8n,OpenSearch,Lambda,PowerMockito,Informatica,AppDynamics,Scala,Swift,Django,Flask,FastAPI,Rust,GoLang".split(",");
for (const name of other) aliases[name] ??= [];

const topics: Record<string,string> = {
  Java:"java","Spring Boot":"spring",SQL:"database/sql",Angular:"angular",TypeScript:"typescript",
  JavaScript:"javascript", React:"react", RxJS:"rxjs", Python:"python","Node.js":"nodejs",HTML:"html",CSS:"css",
  "Spring Security":"spring-security","Spring Cloud":"spring-cloud","System Design":"system-design",
  "REST API":"rest-api", Microservices:"microservices", Testing:"testing", AWS:"aws",Linux:"linux",
  AI:"ai", DevOps:"devops", Git:"git", Observability:"observability", Terraform:"terraform",
  "Design Patterns":"design-patterns", "Data Engineering":"data-engineering", Agile:"agile",
};

const curated=[...employerQuestions,...interviewBank];
export const interviewSkills = Object.entries(aliases).map(([name,aliases]) => ({
  name, aliases, reports:curated.filter(q => q.report && q.skills?.includes(name)).length
}));

// The preview contains only the prompts and their provenance. Solutions stay in the grader.
export const companyQuestions=curated.flatMap(q=>{
  const source=q.official ?? q.report;
  if(!source) return [];
  return [{company:source.company, guide:employerGuides[source.company], url:source.url,
    question:q.question, skills:q.skills, coding:!!q.solution,
    origin:q.report?"Candidate report":q.official?.published?"Published example":"Guide-based practice"}];
});

// A general experience question is useful when there are no technical notes for this particular tool.
function experience(name:string): InterviewPrompt {
  const points = ["Describe the problem and the part you personally handled.",
    "Explain one alternative, a trade-off and a result you could verify."];
  return {id:"experience/"+name, skills:[name], question:"Tell me about a time you used "+name+". Why did you choose it, and how did you judge the result?",
    answer:points.map(p=>"- "+p).join("\n"), summary:points.join(" ")};
}
export const practiceEntries = [...curated, ...Object.keys(aliases).map(experience)];

// A short discussion gets three minutes. Reserve extra time for writing and testing code.
// These are pacing estimates. The deadline belongs to the full round.
export function selectPractice(message:string, notes:QuestionEntry[], random:()=>number) {
  const match=/^Mock interview \((mixed|reported|practice)(?:, (30|45|60|90) min, (coding|discussion)(?:, ([^()]+))?)?\): (.+)$/i.exec(message);
  if(!match) return null;
  const mode=match[1].toLowerCase(), minutes=Number(match[2] || 45);
  const company=match[4];
  const requested=new Set(match[5].toLowerCase().split(",").map(name=>name.trim()));
  const skills=interviewSkills.filter(s=>requested.has(s.name.toLowerCase())).map(s=>s.name);
  const shuffle=<T,>(items:T[])=>items.map(item=>({item,order:random()})).sort((a,b)=>a.order-b.order).map(p=>p.item);
  const relevant=(q:InterviewPrompt)=>q.skills?.some(skill=>skills.includes(skill));
  const options=curated.filter(q=>(company ? (q.report ?? q.official)?.company===company : relevant(q)) &&
    (mode==="mixed" || (mode==="reported")===!!q.report));
  const missing=mode==="reported" && !company ? skills.filter(s=>!options.some(q=>q.skills?.includes(s))) : [];
  const picked:InterviewPrompt[]=[];
  const used=new Set<string>();
  let remaining=minutes;
  function take(q:InterviewPrompt) {
    const cost=q.solution?10:3;
    const key=q.question.toLowerCase().replace(/[^a-z0-9+#]+/g," ").trim();
    if(used.has(key) || remaining<cost) return false;
    used.add(key);
    picked.push(q);
    remaining-=cost;
    return true;
  }
  const prioritize=(pool:InterviewPrompt[])=>shuffle(pool).sort((a,b)=>Number(relevant(b))-Number(relevant(a)));
  if(match[3]!=="discussion") {
    const count=minutes>=90?3:minutes>=60?2:1;
    for(const task of prioritize(options.filter(q=>q.solution))) {
      take(task);
      if(picked.length>=count) break;
    }
  }
  const discussion=options.filter(q=>!q.solution);
  if(company) {
    for(const q of prioritize(discussion)) take(q);
    // A company may have just a handful of prompts. Never fill with another employer.
    if(match[3]!=="discussion") for(const q of prioritize(options.filter(q=>q.solution))) take(q);
  } else {
    const pools=shuffle(skills).map(name=>{
      const matches=discussion.filter(q=>q.skills?.includes(name));
      const indexed=mode==="reported"?[]:notes.filter(q=>topics[name] ? q.topics[0]===topics[name] :
        (" "+q.question.toLowerCase().replace(/[^a-z0-9+.#/]+/g," ")+" ").includes(" "+name.toLowerCase()+" "));
      return {reports:shuffle(matches.filter(q=>q.report)), practice:mode==="reported"?[]:
        [...shuffle(matches.filter(q=>!q.report)),...shuffle(indexed),experience(name)] as InterviewPrompt[]};
    });
    // Randomize which skill gets the first slot, then cycle through all selected skills.
    let preferReport=true;
    while(remaining>=3) {
      const before=picked.length;
      for(const {reports,practice} of pools) {
        if(remaining<3) break;
        const found=preferReport?reports.some(take)||practice.some(take):practice.some(take)||reports.some(take);
        if(found) preferReport=!picked[picked.length-1].report;
      }
      if(before===picked.length) break;
    }
  }
  return {picked:shuffle(picked),minutes,company,mode,missing};
}
