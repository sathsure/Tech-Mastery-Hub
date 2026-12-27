import { providers, cloudJobs } from "./cloud-catalog.js";
import {tools, links} from "./brain-data.js";

// Membership means a shared job. Only entries in the same choice can be candidates for substitution.
export const choices = [
  [[...providers.keys()].join(" "),"Host applications in the cloud","All offer managed infrastructure. Compare the services below by job. Moving a workload also changes identity, network and deployment settings."],
  ...cloudJobs.filter(job=>job.ids.length>1).map(job=>[job.ids.join(" "),job.role,job.example+" Verify APIs, permissions and limits before switching.","overlap"]),
  ["angular react vue","Build a component UI","Angular includes a broad framework. React leaves more library choices to you. Vue combines templates and reactive state. Switching means rewriting components."],
  ["sass scss","Write Sass styles","These are two syntaxes for the same processor. Convert indentation and braces before switching.","overlap"],
  ["js ts","Author web code","TypeScript checks types and usually emits JavaScript. The runtime still executes JavaScript.","overlap"],
  ["tcp udp","Move data","TCP handles order and retries. Choose UDP when the application controls timing and loss handling. Both peers must agree."],
  ["rest graphql odata","Expose data","REST organizes resources. OData adds query conventions. GraphQL uses a typed query schema. Changing contracts affects clients."],
  ["kong apigee awsgw","Manage APIs","Kong offers plugin-based control. Apigee includes API product management. AWS handles the infrastructure for its gateway. Recreate policies and routes."],
  ["httpd nginx","Serve files or proxy HTTP","Both can serve static content or forward traffic. Their configuration and module systems differ."],
  ["nginx kong","Route API traffic","Both can proxy requests. NGINX can also serve files. Check authentication, plugins and traffic policies before swapping.","overlap"],
  ["session jwt","Remember a signed-in caller","A server session can be revoked centrally. A self-contained token needs expiry and revocation planning. A cookie can carry either."],
  ["java kotlin","Write JVM applications","They can share libraries and coexist. Kotlin adds nullability checks and a different syntax.","overlap"],
  ["boot quarkus laravel","Build a web API","Boot and Quarkus support Java. Laravel uses PHP. The HTTP contract can stay stable while the implementation changes.","overlap"],
  ["mvc webflux","Serve Spring requests","MVC works well with blocking JDBC calls. WebFlux suits an end-to-end nonblocking path. Review every data client."],
  ["tomcat jetty","Host servlets","Check servlet versions, JSP modules, configuration and packaging before changing containers."],
  ["jboss weblogic websphere wildfly","Host enterprise Java","Match supported Java and enterprise API versions, messaging, transaction behavior and vendor extensions."],
  ["mariadb mysql postgres","Store relational records","MariaDB and MySQL share roots. PostgreSQL has its own SQL dialect. Test drivers, queries and data migration."],
  ["liquibase flyway","Version the database","Liquibase tracks changesets. Flyway runs versioned migrations. Keep one migration history per schema."],
  ["ibmmq rabbit solace","Queue messages for workers","These brokers can hold work until a consumer is ready. Switching means changing the client setup and checking routing, retries and acknowledgments."],
  ["ibmmq rabbit solace kafka","Distribute events","Each can deliver events to subscribers. Kafka stores a log that consumers can reread by offset. Check retention, ordering and replay requirements before switching.","overlap"],
  ["ibmclient rabbitclient solaceclient","Connect Java to a broker","These libraries implement the messaging API. Match the library to your broker and API version. Connection settings and destinations may change."],
  ["jira rally","Track delivery","Teams can plan work in either. Migrate issue states, boards and integrations."],
  ["cursor rad","Edit code","Cursor focuses on AI-assisted development. RAD adds enterprise Java tooling. Check your WebSphere workflow."],
  ["github gitlab codecommit","Host Git repositories","Git history is portable. Reviews, permissions, CI jobs and issue data need separate migration."],
  ["ant maven gradle","Build a JVM project","Ant defines tasks explicitly. Maven follows a lifecycle. Gradle uses a configurable task graph. Recreate plugins and verify artifacts."],
  ["jenkins teamcity actions gitlab","Run CI","All can build and test commits. Compare runner hosting, secrets, plugins and pipeline syntax."],
  ["spinnaker udeploy","Deploy a release","Spinnaker emphasizes cloud rollout pipelines. DevOps Deploy promotes components through environments."],
  ["jasmine jest vitest","Run JavaScript specs","They share familiar assertions. Check browser support, module handling and mocks. Jasmine still needs a suitable runner."],
  ["jmock mockito power","Test with substitutes","Check expectations and runner support. PowerMockito relies on older test machinery. Prefer a simple injected collaborator where possible."],
  ["selenium playwright cypress","Test user journeys","Compare browser support, test languages and waiting behavior. Selectors and tests need adaptation."],
  ["terraform cfn","Provision AWS resources","Terraform supports multiple providers. CloudFormation manages AWS stacks. Import existing resources carefully to avoid duplicate creation."],
  ["ec2 lambda","Run application code","EC2 gives you a machine to manage. Lambda runs bounded invocations. Long-lived processes may need a different design."],
  ["k8s openshift","Operate container workloads","OpenShift includes Kubernetes and adds a supported platform. Check routes, permissions and operators when moving workloads.","overlap"],
  ["grafana kibana","Explore telemetry","Grafana works across multiple sources. Kibana focuses on Elasticsearch. Dashboards and query formats differ."],
  ["opensearch elastic","Index and search documents","They share a common origin. Check API versions, plugins and index compatibility before moving."],
  ["appd dynatrace","Trace application performance","Compare agent coverage, dashboards and how traces are collected."],
  ["jfr jprofiler","Diagnose JVM behavior","JFR collects events in the JVM. JProfiler adds interactive inspection. They can be used together.","overlap"],
  ["weaviate milvus chroma","Search by vector similarity","Choose based on scale, filters, deployment and hybrid search. Migrate indexes and keep the same embedding space."],
  ["yolo retina","Detect objects","Compare speed and accuracy on the same labeled images. Model weights are specific to each architecture."],
  ["tensorflow pytorch","Train neural networks","Their tensor and model APIs differ. Recheck model conversion, deployment and output quality."],
  ["bedrock sagemaker","Serve AI models","Bedrock provides managed access to models. SageMaker AI offers training and hosting control. Custom workflows may need both.","overlap"],
  ["snap informatica n8n","Integrate applications","n8n suits workflow automation. SnapLogic connects apps and data. Informatica also offers large-scale data management and governance.","overlap"],
  ["esp autosys","Schedule jobs","ESP has a mainframe focus. AutoSys is common in distributed environments. Recheck calendars, agents and dependencies."]
].map(([names,job,note,level]) => {
  // Sharing a task can mean partial overlap or a choice for that specific role.
  const choice = {ids:names.split(" "),job,note,level:level || "option"};
  for (const id of choice.ids) tools.get(id).peers.push(choice);
  return choice;
});

export const changes = [
  ["angularjs","angular","AngularJS support ended. Modern Angular has a different component model and tooling.","https://blog.angular.dev/discontinued-long-term-support-for-angularjs-cc066b82e65a"],
  ["javaee","jakarta","Jakarta EE 9 changed enterprise imports from javax to jakarta. Java SE packages such as javax.sql keep their names.","https://jakarta.ee/news/jakarta-ee-9-released/"],
  ["jboss","wildfly","The community project JBoss AS became WildFly. The supported Red Hat distribution keeps the EAP name.","https://www.wildfly.org/news/2014/02/12/WildFly8-Final-Released/"],
  ["cam7","cam8","Camunda 8 uses a different engine and workers. Plan a migration for the models, code and running instances.","https://camunda.com/blog/2025/09/camunda-7-to-8-migration-developer-5-step-journey/"],
  ["karma","vitest","Karma is deprecated. Vitest is one migration option. Verify tests that need a real browser.","https://github.com/karma-runner/karma"],
  ["boot","jakarta","Spring Boot 3 moved to Jakarta EE APIs and requires Java 17 or higher.","https://spring.io/blog/2022/11/24/spring-boot-3-0-goes-ga/"],
  ["elastic","opensearch","OpenSearch began as a fork of Elasticsearch. Both lines continued to evolve.","https://aws.amazon.com/blogs/opensource/introducing-opensearch/"]
];

export const distinctions = {
  httpd:"Apache HTTP Server can sit in front of Tomcat. It cannot execute Java servlets on its own.",
  tomcat:"Tomcat can serve HTTP directly. Jetty is another servlet container. An Apache HTTP Server proxy is optional.",
  quarkus:"“Quarkusrbs-mm” is indexed here as Quarkus. The suffix rbs-mm is unverified.",
  mbom:"BOM can also mean the browser object model. That describes browser APIs and has no role in resolving dependencies.",
  bom:"In a Java build, BOM usually means a bill of materials. In text encoding it can mean a byte order mark.",
  jasper:"For compiling JSPs, look up Tomcat Jasper. JasperReports generates documents.",
  jasperengine:"JasperReports produces reports. This Jasper compiles server-rendered pages.",
  ms:"Microsoft Sentinel monitors security events. HashiCorp Sentinel checks policies. Alibaba Sentinel controls service traffic.",
  policy:"This product checks policies. Microsoft Sentinel investigates security events. Alibaba Sentinel protects service traffic.",
  sentinel:"This is a resilience library. Microsoft and HashiCorp also have unrelated products named Sentinel.",
  jwt:"A JWT is a token format. A cookie is a browser storage and transport mechanism. They can work together.",
  jpa:"JPA defines the contract. Hibernate implements it. JDBC carries database calls. Applications often use all three.",
  jdbc:"Hibernate can use JDBC for you. Direct JDBC gives you explicit SQL and requires manual mapping.",
  docker:"Docker builds an image. Kubernetes can run that image on a node with a compatible runtime such as containerd.",
  prom:"Grafana draws graphs. Prometheus collects measurements.",
  aes:"Encryption protects confidentiality. RBAC controls permissions. One does not do the other’s job.",
  shift:"Shift left is a practice. ShiftLeft is also a name used for application security tooling.",
  awssearch:"OpenSearch is the engine. Amazon OpenSearch Service manages it on AWS."
};

export const journeys = [
  ["Place an order",["angular","http","nginx","kong","rest","mvc","springdata","jpa","hibernate","jdbc","dbdriver","mariadb"],
    ["The Buy button starts an HTTP request.","The request reaches a reverse proxy.","The proxy forwards it to the gateway.","The gateway routes it to the orders API.","A Spring MVC controller reads the request.","The order service checks the price and calls a repository.","The repository uses the persistence API.","Hibernate implements that API.","Hibernate sends the SQL through JDBC.","JDBC hands the call to the database driver.","The driver writes the order. The result travels back to the browser."]],
  ["Sign in",["angular","oidc","oauth","jwt","springsec","authz","rbac"],
    ["The browser starts a sign-in request.","OpenID Connect uses OAuth flows.","The access token in this example is a JWT.","Spring Security validates the token on the API.","The app checks whether this user may perform the action.","A role supplies permissions. The app may also check who owns the order."]],
  ["Ship a change",["jira","github","jenkins","maven","junit","docker","oci","registry","k8s","prom","grafana"],
    ["An issue links to a pull request.","A commit starts a CI job.","The job launches the Maven build.","Maven runs the tests.","After tests pass, the pipeline packages the app.","Docker produces a container image.","The build publishes the image.","The cluster pulls that version.","The running services expose measurements.","A dashboard queries those measurements."]],
  ["Answer with AI",["s3","embedding","vector","rag","llm","bedrock"],
    ["A worker extracts text from files and creates embeddings.","The index stores vectors with references to the text.","Retrieval selects relevant passages.","The app combines evidence with the question.","This example uses a model hosted through Bedrock."]],
  ["Send a receipt",["mariadb","tx","outbox","kafka","camunda"],
    ["A single database transaction records the order.","The same transaction saves an outbox entry.","A relay publishes OrderPlaced.","A consumer starts the receipt workflow when it reads the event."]]
];

export function neighbors(id) {
  return [...new Set(tools.get(id).connections.map(e=>e.to === id ? e.from : e.to))];
}

// Show a real example in its natural order, even if the reader selected the database first.
export function exampleBetween(a,b) {
  if (a===b) return;
  for (const [label,ids,notes] of journeys) {
    const [first,last]=[ids.indexOf(a),ids.indexOf(b)].sort((x,y)=>x-y);
    if (first>=0) return {label,ids:ids.slice(first,last+1),notes:notes.slice(first,last)};
  }
}

// The route finder follows links both ways and keeps their actual direction in the explanation.
export function route(start, end) {
  const seen = new Set([start]), queue = [[start]];
  for (const path of queue) {
    const last = path.at(-1);
    if (last === end) return path;
    for (const id of neighbors(last)) {
      if (!seen.has(id)) {
        seen.add(id);
        queue.push([...path,id]);
      }
    }
  }
  return [];
}
export function relation(a,b) {
  const edge = links.find(e=>e.from===a && e.to===b) || links.find(e=>e.from===b && e.to===a);
  return edge ? tools.get(edge.from).name+" "+edge.verb+" "+tools.get(edge.to).name+"." : "";
}
