import {fetchFundamentals,fetchGuide} from "./api.js";
import {blocks} from "./course.js";
import {stories} from "./guide-stories.js";

const subjects={
 networking:"localhost socket",angular:"angular-server angular-click",spring:"servers boot-start beans mvc pool",
 java:"jvm main collections streams hashmap memory gc concurrency thread virtual race tuning defaults inheritance",
 "database/sql":"sql-order btree pages query-plan",devops:"docker",git:"git",
 javascript:"event-loop freeze flatten events delegate window-global mapping quantifiers coercion",html:"loading",
 security:"padlock https-basics credentials keys-hashes","rest-api":"graphql-rest http-query get-body",
 "web-vitals":"browser-latency",caching:"redis-primary",messaging:"socket-hook schedule-mail typing",
 "system-design":"distributed usernames matching",ai:"model-basics graph-chain"
};
export const noteBook=new Map(Object.entries(subjects).flatMap(([book,ids])=>ids.split(" ").map(id=>[id,book])));
const owners={
 html:"HTML|WCAG|BITV",angular:"Angular",react:"Storybook|Vue",css:"Sass",typescript:"TypeScript",javascript:"DOM",
 "rest-api":"API|HTTP|OData|Kong",networking:"DNS|TCP|UDP|NGINX|Aeron",aws:"AWS",spring:"Spring WebFlux|Spring AOP|JPA",java:"Kotlin|Servlets|JSP|Tomcat|JBoss|JDBC|Java JVM|JFR|Maven","web-architecture":"PHP",
 security:"RBAC|Authentication|JWT|OAuth|ShiftLeft","spring-security":"Spring Security","database/sql":"SQL|MariaDB|Liquibase",caching:"Redis",
 "data-engineering":"Snowflake|n8n",messaging:"EDA|JMS|Kafka|RabbitMQ",microservices:"BPMN|Drools",linux:"WinSCP",ai:"OpenCV|RAG|ChromaDB",
 agile:"Jira","system-design":"HLD",git:"GitHub",terraform:"Terraform",testing:"Jasmine|JUnit|Playwright|JMeter",observability:"Prometheus|Splunk|AppDynamics"
};
export function owner(name){
 return Object.keys(owners).find(k=>owners[k].split("|").some(prefix=>name.startsWith(prefix)))||"devops";
}
let pending;
export function sources(){
 return pending??=Promise.all([fetchFundamentals(),fetchGuide("tools"),fetchGuide("map")]).catch(e=>{pending=null;throw e});
}
export function chapters(id,[notes,tools,map]){
 const base=notes.filter(n=>noteBook.get(n.id)===id).map(n=>({note:n.id,name:n.question,text:n.answer,group:"Inside the system",level:2}));
 const lab=tools.tools.filter(t=>owner(t.name)===id).map(t=>({name:t.name,text:t.use,level:2,group:"Tools in context",tool:true}));
 if(id==="web-architecture"){
   const story=stories.map;
   base.push({name:story.title,story,text:"Follow an order from the browser to the receipt worker.",group:"Checkout",level:2,journey:true},
     ...blocks(map.sheet).map(p=>({...p,level:2,group:"Checkout"})));
 }
 return [...base,...lab];
}