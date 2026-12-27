import { providers, services } from "./cloud-catalog.js";
// Each entry has a teaching role, independent of its branch. A library and a
// server may both be in Messaging, but do very different jobs.
export const kinds = {
  idea:    ["Concept", "atom", "#a54c0c"],
  spec:    ["Standard", "book", "#6a40bb"],
  code:    ["Language", "code", "#a83f7c"],
  lib:     ["Library", "braces", "#087465"],
  frame:   ["Framework", "layers", "#087465"],
  tool:    ["Tool", "boxes", "#2464b9"],
  service: ["Service", "cloud", "#2464b9"],
  system:  ["Platform", "server", "#2464b9"],
  file:    ["Artifact", "file", "#63677e"]
};
const roles = new Map();
function tag(family, role, keys) {
  const [kind, symbol, color] = kinds[family];
  for (const id of keys.split(" ")) {
    if (roles.has(id)) throw new Error("Duplicate map role " + id);
    roles.set(id,{family,kind,role,symbol,color});
  }
}
tag("idea","Architecture","eda micro");
tag("idea","Execution model","concurrency threads virtualthreads");
tag("idea","Networking","localhost");
tag("idea","Index structure","btree");
tag("lib","Java API","collections streams");
tag("idea","Pattern","outbox di webhook");
tag("idea","Practice","ci cd shift tuning iac");
tag("idea","Design","hld lld");
tag("idea","Access control","authn authz rbac mfa");
tag("idea","Web mechanism","cookie session cors csrf");
tag("idea","Infrastructure","cdn gateway registry");
tag("idea","Data","tx vector embedding");
tag("idea","AI technique","rag");
tag("idea","Model family","llm yolo retina");

tag("spec","API","cri jms jpa jdbc servlet dom");
tag("spec","Enterprise APIs","jakarta javaee");
tag("spec","Protocol","tcp udp ip tls http odata ssh oidc dns");
tag("spec","Authorization","oauth");
tag("spec","Format","jwt json");
tag("spec","Notation","bpmn");
tag("spec","Accessibility","wcag");
tag("spec","Regulation","bitv");
tag("spec","Encryption","aes");
tag("idea","API style","rest");
tag("idea","Browser APIs","bom");

tag("code","Programming","js ts python java kotlin php");
tag("code","Markup","html");
tag("code","Styling","css sass");
tag("code","Syntax","scss");
tag("code","Query","sql graphql");
tag("code","Template","jsp");
tag("lib","Messaging client","ibmclient rabbitclient solaceclient");
tag("lib","Messaging","aeron");
tag("lib","Browser UI","react");
tag("lib","Reactive","rxjs reactor");
tag("lib","Web tags","jstl");
tag("lib","Driver","dbdriver");
tag("lib","Data access","springdata");
tag("lib","Mocking","mockito jmock power");
tag("lib","Computer vision","opencv ocr");
tag("lib","Resilience","sentinel");
tag("frame","Web UI","angular angularjs vue");
tag("frame","Web app","mvc webflux laravel struts");
tag("frame","Application","spring boot quarkus");
tag("frame","Security","springsec");
tag("frame","Spring module","aop");
tag("frame","Networking","netty");
tag("frame","Persistence","hibernate");
tag("frame","Testing","junit jest jasmine vitest selenium playwright cypress");
tag("frame","AI","chain pytorch tensorflow");
tag("frame","Telemetry","otel");

tag("tool","Message broker","ibmmq rabbit solace");
tag("tool","API gateway","kong");
tag("tool","Proxy server","nginx");
tag("tool","Web server","httpd");
tag("tool","Servlet container","tomcat jetty");
tag("tool","JSP compiler","jasperengine");
tag("tool","App server","jboss wildfly weblogic websphere");
tag("tool","SQL database","mariadb postgres mysql");
tag("tool","Data store","redis");
tag("tool","Vector database","weaviate milvus chroma");
tag("tool","Search engine","elastic opensearch");
tag("tool","Database client","dbeaver");
tag("tool","Migration","liquibase flyway");
tag("lib","Reporting","jasper");
tag("tool","Development","jdk cursor rad storybook");
tag("tool","File transfer","winscp");
tag("tool","Version control","git");
tag("tool","Build","maven gradle ant");
tag("tool","Package manager","npm helm");
tag("tool","CI server","jenkins teamcity");
tag("tool","Delivery","spinnaker udeploy");
tag("tool","Test runner","karma");
tag("tool","Load testing","jmeter");
tag("tool","Security","shifttool fortify");
tag("tool","Policy engine","policy");
tag("tool","Infrastructure","terraform ansible");
tag("tool","Build & run containers","docker");
tag("tool","Monitoring","prom appd dynatrace");
tag("tool","Dashboard","grafana kibana");
tag("tool","Profiling","jfr jprofiler");
tag("tool","Planning","jira rally");
tag("tool","Collaboration","confluence slack");
tag("tool","Scheduling","autosys esp");
tag("tool","Rules engine","drools");

for(const [id,service] of services) tag("service",service.role,id);
tag("service","Security","ms");
tag("service","Automation","actions");
tag("system","Cloud provider",[...providers.keys()].join(" "));
tag("system","API management","apigee");
tag("system","Runtime","node jre jvm containerd");
tag("tool","Node agent","kubelet");
tag("idea","Workload unit","pod");
tag("system","Container orchestration","k8s");
tag("system","Kubernetes distribution","openshift");
tag("system","Streaming","kafka");
tag("system","Data warehouse","snowflake");
tag("system","Development","github gitlab");
tag("system","Analytics","splunk");
tag("system","IT services","servicenow");
tag("system","Workflow","camunda cam7 cam8 n8n");
tag("system","Integration","snap informatica");
tag("file","Dependency list","mbom");
tag("file","Image","oci");

export const roleOf = id => roles.get(id);

// Hues reinforce the written verbs, including on the downloadable reference.
export function linkType(verb) {
  if (/^(defines|includes|is part of|is a |is an )/.test(verb)) return "definition";
  if (/implement|support|carry events for/.test(verb)) return "implementation";
  if (/fork|origin|migration|under the name/.test(verb)) return "history";
  return "use";
}
