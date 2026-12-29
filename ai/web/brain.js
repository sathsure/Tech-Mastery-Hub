import { escapeHtml as esc, icon } from "./render.js";
import { providers, services, servicesFor, sharedJobs } from "./cloud-catalog.js";
import { skillBar, skillDirectory, skillNote, addMarkers } from "./brain-personal.js";
import { categories, savedNames } from "./skill-profile.js";
import { groups, tools, links } from "./brain-data.js";
import { changes, choices, distinctions, exampleBetween, journeys, neighbors, route } from "./brain-links.js";
import { historyItems, forTool } from "./brain-history.js";
import { brain } from "./brain-art.js";
import { linkType, roleOf } from "./brain-types.js";

const sorted = [...tools.values()].sort((a,b)=>a.name.localeCompare(b.name));
const name = id => esc(tools.get(id).name);
const title = group => esc(groups.get(group).name);
const pill = id => {
  const {kind,role,symbol,family}=roleOf(id);
  const description=esc(kind+" · "+role);
  return `<button class="tb-chip" data-tool="${id}" title="${description}" aria-label="${name(id)}, ${description}"><span class="tb-role" data-kind="${family}">${icon(symbol)}</span>${name(id)}</button>`;
};
const source = (url,label="Source") => `<a class="tb-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("external")}</a>`;
const guideByTool = {js:"javascript",ts:"typescript",node:"nodejs",springsec:"spring-security",
  redis:"caching",terraform:"terraform",git:"git",jira:"agile",react:"react",css:"css",html:"html",
  python:"python",rxjs:"rxjs",java:"java",snowflake:"data-engineering",angular:"angular"};
const openGuide = (g,id) => `<button class="tb-more" data-page="${guideByTool[id] || g.guide}">${icon("book")} Open related guide ${icon("arrow")}</button>`;
const crumb = (label,attribute)=>`<button ${attribute}>${label}</button> ${icon("chevron")}`;
const home = crumb("All branches",'data-mode="map"');

function selectTools(control, selected) {
  const options=list=>list.map(t=>`<option value="${t.id}" ${t.id===selected?"selected":""}>${esc(t.name)}</option>`).join("");
  const menu=providers.has(selected)?`<optgroup label="Cloud providers">${options([...providers.keys()].map(id=>tools.get(id)))}</optgroup>
    <optgroup label="Other topics">${options(sorted.filter(t=>!providers.has(t.id)))}</optgroup>`:options(sorted);
  return `<select aria-label="${control==="from"?"First technology":"Second technology"}" data-select="${control}">${menu}</select>`;
}
function groupPicker(current) {
  return `<select aria-label="Filter branches" data-select="filter"><option value="">Every branch</option>${[...groups.values()].map(g=>`<option value="${g.id}" ${g.id===current?"selected":""}>${esc(g.name)}</option>`).join("")}</select>`;
}

function milestones(id,compact=false) {
  const dates=forTool(id);
  const show=compact && dates.length>1 ? [dates[0],dates.at(-1)] : dates;
  return show.length ? `<div class="tb-dates">${show.map(d=>`<div><b>${d.year}</b> ${source(d.source,d.label)}</div>`).join("")}</div>` : "";
}
function eventStamp(id) {
  const events=forTool(id);
  return events.length ? `<span class="tb-when">${[...new Set([events[0],events.at(-1)])].map(d=>`<span><b>${d.year}</b> ${esc(d.label)}</span>`).join("")}</span>` : "";
}
function howToStart() {
  return `<aside class="tb-info">
    <h3>Explore connections</h3>
    <button class="tb-more" data-page="tools">${icon("layers")} Tool examples ${icon("arrow")}</button>
    <button class="tb-more" data-group="cloud">${icon("cloud")} Cloud providers ${icon("arrow")}</button>
    <details class="tb-examples"><summary>Follow a request</summary>
    <div class="tb-stories">${journeys.map(([label],i)=>`<button data-path="${i}">${icon(["panel","lock","branch","sparkles","message"][i])} ${label} ${icon("arrow")}</button>`).join("")}</div>
    </details>
    <details class="tb-examples"><summary>Common mix-ups</summary>
    <div class="tb-pairs">${[["jms","ibmmq"],["jpa","hibernate"],["jwt","cookie"],["docker","k8s"]].map(([a,b])=>`<button data-pair="${a} ${b}">${name(a)} &amp; ${name(b)} ${icon("swap")}</button>`).join("")}</div>
    </details>
  </aside>`;
}

function overview() {
  return `<div class="tb-layout"><section class="tb-stage tb-overview">
    <div class="tb-caption"><h2>How the stack fits together</h2><p>Pick a branch to see concepts, standards, libraries and tools by role.</p></div>
    <div class="tb-brain"></div>
    <button type="button" class="tb-motion" aria-label="Pause animation"></button>
    <div class="tb-stats"><span><b>${groups.size}</b> branches</span><span><b>${tools.size}</b> topics</span><span><b>${links.length}</b> connections</span></div>
    </section>${howToStart()}</div>`;
}

// Render each link from its own source to its own destination. The order a
// learner selects topics in (or traverses a route in) never reverses the verb.
const roleBadge = (id, full=false,generic=false) => {
  const {family,kind,symbol,role}=roleOf(id);
  const label=generic ? kind : full ? kind+" · "+role :
    family==="tool" && role==="Message broker" ? "Tool · Broker" :
    family==="spec" && role==="API" ? "API standard" :
    family==="system" && role==="Streaming" ? "Streaming platform" :
    family==="idea" && role==="Architecture" ? "Architecture concept" : kind+" · "+role;
  return `<span class="tb-role" data-kind="${family}">${icon(symbol)}${esc(label)}</span>`;
};

function node(id,selected=false) {
  const tag=selected?"div":"button";
  return `<${tag} class="tb-node${selected?" tb-selected":""}" ${selected?'data-current="'+id+'"':'data-tool="'+id+'"'}>
    <strong>${name(id)}</strong>${roleBadge(id)}${eventStamp(id)}</${tag}>`;
}

function legend(edges) {
  const labels={definition:"Definition or part",implementation:"Implementation or support",use:"Use or connection",history:"History"};
  const categories=new Set(edges.map(e=>linkType(e.verb)));
  return `<div class="tb-legend" aria-label="Arrow colors">${Object.keys(labels).filter(key=>categories.has(key)).map(key=>
    `<span data-link="${key}">${icon("arrow")}${labels[key]}</span>`).join("")}</div>`;
}

function statement(edges,current) {
  const {from,to,verb}=edges[0];
  const sources=edges.map(edge=>edge.from);
  const multiple=sources.length>1;
  const text=edges.map(e=>tools.get(e.from).name+" "+verb+" "+tools.get(to).name).join(". ");
  const label=(multiple?"each ":"")+verb;
  return `<div class="tb-statement" role="group" aria-label="${esc(text)}" data-from="${sources.join(" ")}" data-to="${to}" data-link="${linkType(verb)}">
    ${multiple ? `<div class="tb-sources">${sources.map(id=>node(id)).join("")}</div>` : node(from,from===current)}
    <div class="tb-verb"><span>${esc(label)}</span><i aria-hidden="true"></i></div>
    ${node(to,to===current)}
  </div>`;
}

function statements(sets,current) {
  return `<div class="tb-lines">${sets.map(set=>statement(set,current)).join("")}</div>`;
}

// An identical verb pointing to a single destination can share one arrow.
// Different verbs or opposite directions always keep separate arrows.
function connected(entry) {
  const inbound=new Map(), outbound=[];
  for (const edge of entry.connections) {
    if (edge.from===entry.id) outbound.push([edge]);
    else {
      if (!inbound.has(edge.verb)) inbound.set(edge.verb,[]);
      inbound.get(edge.verb).push(edge);
    }
  }
  const incoming=[...inbound.values()];
  for (const set of incoming) {
    const first=edge=>forTool(edge.from)[0]?.year ?? Infinity;
    set.sort((a,b)=>first(a)-first(b));
  }
  const sets=[...outbound,...incoming];
  // Include both sides in the initial view, even when one side has many links.
  if (outbound.length>=4 && incoming.length) sets.splice(3,0,...sets.splice(outbound.length,1));
  if (["docker","k8s"].includes(entry.id)) {
    const direct=set=>set.some(e=>e.from==="docker"&&e.to==="k8s");
    sets.sort((a,b)=>Number(direct(b))-Number(direct(a)));
  }
  const visible=sets.length<=5 ? sets.length : 4;
  const more=sets.slice(visible);
  const dated=[entry.id,...neighbors(entry.id)].some(id=>forTool(id).length);
  return `<div class="tb-focus tb-graph">
    <div class="tb-section-heading"><h3>Connections</h3><span>${entry.connections.length}</span>
      ${dated?`<button data-dates aria-pressed="false">${icon("history")} <span>Show dates</span></button>`:""}
    </div>
    ${legend(entry.connections)}
    <p class="tb-dates-intro" hidden>First and most recent milestones on this map. Open Milestones below for sources.</p>
    ${statements(sets.slice(0,visible),entry.id)}
    ${more.length?`<details class="tb-extra"><summary>${more.flat().length} more connections</summary>${statements(more,entry.id)}</details>`:""}
    </div>`;
}

function sameJob(entry) {
  if (!entry.peers.length) return "";
  return `<div class="tb-similar">${entry.peers.map(choice=>{
    const alternatives=choice.ids.filter(id=>id!==entry.id && !entry.peers.some(other=>other!==choice && other.level==="option" && other.ids.includes(id)));
    if (!alternatives.length) return "";
    const label=choice.level==="overlap"?"Partial overlap":"Options for one job";
    return `<section class="tb-job">
      <div class="tb-job-label">${icon("swap")} ${label}</div>
      <h4>${esc(choice.job)}</h4><p>${esc(choice.note)}</p>
      <div class="tb-compare-links">${alternatives.map(id=>`<button data-pair="${entry.id} ${id}">Compare ${name(id)} ${icon("swap")}</button>`).join("")}</div>
    </section>`;
  }).join("")}</div>`;
}

function datedTopics(ids) {
  const keys=new Set(ids);
  const events=historyItems.filter(d=>keys.has(d.id));
  if (!events.length) return "";
  return `<details class="tb-era">
    <summary>${icon("history")} Milestones <span>${events[0].year}${events[0].year!==events.at(-1).year?" – "+events.at(-1).year:""}</span></summary>
    <p>Earlier to later. Each date marks the event shown. A later event can be an update to an older product.</p>
    <ol>${events.map(d=>`<li><b>${d.year}</b><div><button data-tool="${d.id}">${name(d.id)}</button>${source(d.source,d.label)}</div></li>`).join("")}</ol>
  </details>`;
}

function branchList(g) {
  const categories = new Map();
  for (const item of g.items) {
    const {kind}=roleOf(item.id);
    if (!categories.has(kind)) categories.set(kind,[]);
    categories.get(kind).push(item);
  }
  return `<div class="tb-focus tb-mobile-list tb-categories">${[...categories].map(([,items])=>
    `<section>${roleBadge(items[0].id,false,true)}
      <div class="tb-catalog">${items.map(t=>`<button class="tb-chip" data-tool="${t.id}"><span><b>${name(t.id)}</b><small>${esc(roleOf(t.id).role)}</small></span>${icon("chevron")}</button>`).join("")}</div>
    </section>`).join("")}</div>`;
}

function suggestedPair(id) {
  const recommended={docker:"k8s",k8s:"docker",jms:"ibmmq",eda:"rabbit",rabbit:"ibmmq",ibmmq:"rabbit",kafka:"rabbit"};
  return recommended[id] || tools.get(id).peers.flatMap(c=>c.ids).find(key=>key!==id) || neighbors(id)[0];
}

const brokerOptions = [
  ["ibmmq","ibmclient","https://www.ibm.com/docs/en/ibm-mq/9.3.x?topic=interfaces-mq-classes-jmsjakarta-messaging"],
  ["rabbit","rabbitclient","https://www.rabbitmq.com/client-libraries/jms-client"],
  ["solace","solaceclient","https://docs.solace.com/API/Solace-Jakarta-API/Solace-Jakarta-Overview.htm"]
];
function receipt(selected) {
  const [broker,client,url]=brokerOptions.find(([id])=>id===selected);
  return `<div class="tb-demo-copy">
    <div class="tb-demo-steps">
      ${node("jms")}
      <span data-link="implementation">${icon("arrow")} is implemented by</span>
      ${node(client)}
      <span>${icon("arrow")} sends the event to</span>
      ${node(broker)}
    </div>
    <p>A receipt worker reads the event from ${name(broker)} and emails the buyer.</p>
    ${source(url,"Client documentation")}
  </div>`;
}
function messageExample(id) {
  const current=brokerOptions.find(pair=>pair.includes(id))?.[0] || "ibmmq";
  return `<section class="tb-receipt">
    <h3>Send a receipt</h3>
    <p>Checkout publishes <b>OrderPlaced</b>. A separate service reacts. That’s <button data-tool="eda">event-driven architecture</button>.</p>
    <div class="tb-demo-caption">Switch brokers to see the client change</div>
    <div class="tb-switch" role="group" aria-label="Choose a message broker">${brokerOptions.map(([key])=>`<button data-broker="${key}" aria-pressed="${key===current}">${name(key)}</button>`).join("")}</div>
    <div class="tb-demo-body" aria-live="polite" aria-atomic="true">${receipt(current)}</div>
    <p class="tb-demo-note">The Java code can keep the same API. Match the client library and settings to the broker.</p>
  </section>`;
}

function cloudPanel(id) {
  const entry=tools.get(id),g=groups.get("cloud");
  const providerIds=[...providers.keys()];
  const picker=`<div class="tb-providers">${providerIds.map(key=>`<button data-tool="${key}" aria-pressed="${key===id}">
    <b>${name(key)}</b><small>${servicesFor(key).length} services</small></button>`).join("")}</div>`;
  const crumbTrail=entry ? crumb(title("cloud"),'data-group="cloud"')+" "+name(id) : title("cloud");
  const other=id==="aws"?"azure":"aws";
  const catalog=new Map();
  for(const key of servicesFor(id)) {
    const {category}=services.get(key);
    if(!catalog.has(category)) catalog.set(category,[]);
    catalog.get(category).push(key);
  }
  const cards=[...catalog].map(([category,ids])=>`<section><h3>${esc(category)}</h3>
    <div class="tb-catalog">${ids.map(key=>`<button class="tb-chip" data-tool="${key}"><span><b>${name(key)}</b>
      <small>${esc(services.get(key).role)}</small></span>${icon("chevron")}</button>`).join("")}</div></section>`).join("");
  return `<div class="tb-crumbs">${home} ${crumbTrail}</div><div class="tb-stage tb-cloud">
    <div class="tb-overline"><h2>${entry?name(id)+" services":"Cloud providers"}</h2>
    <button class="tb-action" data-pair="${id||"aws"} ${id?other:"azure"}">${icon("swap")} Compare providers</button></div>
    ${entry?skillNote(id):"<p>Choose a provider to see its services grouped by job.</p>"}${picker}
    ${entry?`<div class="tb-directory">${cards}</div>
      <div class="tb-sources-link">${source(providers.get(id)[2],name(id)+" product catalog")}</div>
      <details class="tb-extra"><summary>See all ${name(id)} connections</summary>${connected(entry)}</details>`:
      `<h2>Shared infrastructure</h2><p>These technologies can be used across clouds and in your own data center.</p>
        ${branchList({...g,items:g.items.filter(t=>!providers.has(t.id)&&!services.has(t.id))})}${openGuide(g)}`}
    </div>`;
}

function compareClouds(a,b) {
  const columns=[a,b];
  return `<div class="tb-cloud-matrix">
    <div class="tb-cloud-head"><strong>Job</strong>${columns.map(id=>`<button data-tool="${id}">${name(id)} ${icon("chevron")}</button>`).join("")}</div>
    ${sharedJobs(a,b).map(job=>`<div class="tb-cloud-row"><span>${esc(job.role)}</span>${columns.map(provider=>{
      const id=job.ids.find(key=>services.get(key).provider===provider);
      return `<button data-tool="${id}">${name(id)}</button>`;
    }).join("")}</div>`).join("")}</div>
    <p>Selected services with similar jobs. Check pricing, APIs and limits before switching.</p>
    <div class="tb-sources-link">${columns.map(id=>source(providers.get(id)[2],name(id)+" catalog")).join("")}</div>`;
}

function deliverySteps(method) {
  const preload=method==="preload";
  return `<div class="tb-demo-copy">
    <div class="tb-demo-steps">
      ${node("docker")}
      <span>${icon("arrow")} builds orders:1.0</span>
      ${node("oci")}
      <span>${icon("arrow")} ${preload?"load on every eligible node":"push to a registry"}</span>
      ${node(preload?"containerd":"registry")}
      <span>${icon("arrow")} ${preload?"use the local image for":"pull the image for"}</span>
      ${node("pod")}
    </div>
    <p>${preload?"Load the image into each node’s runtime before scheduling. With <code>imagePullPolicy: Never</code>, a missing image prevents the Pod from starting.":"The Pod names an image like <code>registry.example/orders:1.0</code>. The node can pull it when needed."}</p>
    ${source("https://kubernetes.io/docs/concepts/containers/images/#pre-pulled-images","Image pull policies")}
  </div>`;
}
function delivery() {
  return `<section class="tb-receipt tb-delivery"><h3>From Docker to Kubernetes</h3>
    <p>Docker builds the image. Kubernetes schedules a Pod that names it. How does the image reach the worker?</p>
    <div class="tb-switch" role="group" aria-label="Image delivery">
      <button data-delivery="registry" aria-pressed="true">Via registry</button>
      <button data-delivery="preload" aria-pressed="false">Preloaded</button>
    </div>
    <div class="tb-demo-body" aria-live="polite" aria-atomic="true">${deliverySteps("registry")}</div>
    <p class="tb-demo-note">On each worker, the <button data-tool="kubelet">kubelet</button> asks a runtime such as <button data-tool="containerd">containerd</button> to start the container. Kubernetes can run the image without Docker Engine. ${source("https://kubernetes.io/docs/setup/production-environment/container-runtimes/","Container runtimes")}</p>
  </section>`;
}

const internals = {
  httpd:"servers", tomcat:"servers", jetty:"servers", localhost:"localhost", mvc:"mvc", boot:"boot-start",
  jdk:"jvm", jre:"jvm", jvm:"jvm", jfr:"tuning", tuning:"tuning", concurrency:"concurrency", threads:"thread",
  virtualthreads:"virtual", collections:"collections", streams:"streams", btree:"btree", sql:"sql-order",
  docker:"docker", git:"git", angular:"angular-click", webflux:"event-loop", jdbc:"pool"
};
function focus(group,id) {
  if (group==="cloud" && (!id || providers.has(id))) return cloudPanel(id);
  const provider=services.get(id)?.provider;
  const parent=provider ? crumb(name(provider),'data-tool="'+provider+'"') : "";
  const g=groups.get(group),entry=tools.get(id);
  const heading=entry?name(id):title(group);
  const tabs=entry?`${home} ${crumb(title(group),`data-group="${group}"`)} ${parent} ${heading}`:`${home} ${heading}`;
  const choicesHere=choices.filter(choice=>choice.ids.filter(key=>tools.get(key).group===group).length>=2);
  const facts=entry?`<div class="tb-overline">${roleBadge(id,true)}
      <button class="tb-action" data-pair="${id} ${suggestedPair(id)}">${icon("swap")} Compare</button></div>
    <h2>${heading}</h2>${skillNote(id)}<p class="tb-lead">${esc(entry.job)}</p>`:"";
  const peek = entry ? `<section class="tb-about">
    <div class="tb-kicker">${icon(g.icon)} ${title(group)}</div>
    <h3>Key parts</h3><p>${esc(entry.inside)}</p>
    ${distinctions[id]?`<p class="tb-tip">${esc(distinctions[id])}</p>`:""}
    ${internals[id] ? `<button class="tb-more" data-page="fundamentals" data-fundamental="${internals[id]}">${icon("play")} See how it works</button>` : ""}
    ${milestones(id)}
    ${changes.filter(([a,b])=>a===id||b===id).map(([, ,text,url])=>`<p class="tb-tip">${esc(text)} ${source(url)}</p>`).join("")}
    ${provider?source(providers.get(provider)[2],name(provider)+" catalog"):openGuide(g,id)}
    </section>` : "";
  const messaging=["jms","eda"].includes(id)||brokerOptions.some(pair=>pair.includes(id));
  const containers=["docker","k8s","registry","oci","containerd","kubelet","pod"].includes(id);
  const demo=containers?delivery():messaging?messageExample(id):"";
  const info=entry ? `<aside class="tb-info">${demo}${peek}</aside>` :
    `<aside class="tb-info"><div class="tb-kicker">${icon(g.icon)} ${g.items.length} topics</div>
      <h3>${heading}</h3><p>${esc(g.description)}</p>${openGuide(g)}
      <button class="tb-more" data-history="${group}">${icon("history")} See timeline ${icon("arrow")}</button>
      ${choicesHere.map(choice=>`<section class="tb-option"><h4>${esc(choice.job)}</h4>
      <div class="tb-chips">${choice.ids.map(pill).join("")}</div><p>${esc(choice.note)}</p></section>`).join("")}
    </aside>`;
  return `<div class="tb-crumbs">${tabs}</div><div class="tb-layout ${entry?"tb-tool":"tb-group"}"><div class="tb-stage">
    ${entry ? `${facts}${connected(entry)}${sameJob(entry)}
      ${datedTopics([id,...neighbors(id),...entry.peers.flatMap(p=>p.ids),...(messaging ? brokerOptions.map(([key])=>key):[])])}` :
      `<h2>${heading}</h2><p>Choose a topic by its role to see how it connects.</p>${branchList(g)}`}
    </div>${info}</div>`;
}

function sequence(ids,notes) {
  return `<ol class="tb-steps">${ids.map((id,i)=>`<li><button data-tool="${id}"><strong>${name(id)}</strong>${roleBadge(id)}</button>
    <span class="tb-step-text">${i===ids.length-1?"":esc(notes[i])}</span></li>`).join("")}</ol>`;
}
function example(index) {
  const [label,ids,notes] = journeys[index];
  return `<div class="tb-crumbs">${home} ${label}</div>
    <div class="tb-layout"><div class="tb-stage"><h2>${label}</h2><p>One possible sequence. Choose any step to see its role.</p>
    ${sequence(ids,notes)}</div>${howToStart()}</div>`;
}
function compare(a,b) {
  const pair=tools.get(a).peers.find(choice=>choice.ids.includes(b));
  const change=changes.find(([from,to])=>[a,b].includes(from)&&[a,b].includes(to));
  const path=route(a,b);
  const direct=path.length===2;
  const flow=direct ? null : exampleBetween(a,b);
  const chosen=[a,b];
  const clouds=chosen.every(id=>providers.has(id));
  const containers=chosen.includes("docker")&&chosen.includes("k8s");
  const broker=brokerOptions.find(([id])=>chosen.includes(id));
  const messaging=broker && chosen.includes("jms")
    ? "Java code calls JMS. The "+tools.get(broker[1]).name+" implements those calls and connects to "+tools.get(broker[0]).name+"."
    : chosen.includes("eda") && (broker || chosen.includes("kafka"))
    ? "Event-driven architecture is the design. "+tools.get(chosen.find(id=>id!=="eda")).name+" can carry the events between services."
    : "";
  const heading=messaging ? "Different roles" : pair ? (pair.level==="overlap"?"Partial overlap":"Similar job")+" · "+esc(pair.job) : direct ? "Direct connection" :
    flow ? "Connected in an example · "+esc(flow.label) : "Connected through other tools";
  const note=messaging || pair?.note || (direct ? "" : flow ? "Follow the steps of this example in order." :
    "Read each arrow separately. This path links the two topics and can span different applications.");
  const steps=flow ? sequence(flow.ids,flow.notes) : `<div class="tb-steps tb-trace">${path.slice(1).map((to,i)=>
    statements(tools.get(path[i]).connections.filter(e=>e.from===to||e.to===to).map(edge=>[edge]))).join("")}</div>`;
  return `<section class="tb-stage tb-compare"><h2>How do they relate?</h2>
    <p>${clouds?"Choose two providers to match their services by job.":"Choose two topics to compare roles, connections and milestones."}</p>
    <div class="tb-select-pair">${selectTools("from",a)}<button aria-label="Swap technologies" data-pair="${b} ${a}">${icon("swap")}</button>${selectTools("to",b)}</div>
    ${a===b ? "<p>Select two different items to compare them.</p>" : `
    <div class="tb-verdict${pair?" tb-shared":""}"><strong>${heading}</strong>${note?`<p>${esc(note)}</p>`:""}</div>
    ${clouds?compareClouds(a,b):""}
    ${direct||messaging?steps:""}
    ${containers?delivery():""}
    <div class="tb-versus">${[a,b].map(id=>{
      const t=tools.get(id);
      return `<article>${roleBadge(id,true)}<h3 data-topic-marker="${id}">${name(id)}</h3><p>${esc(t.job)}</p>${milestones(id,true)}<h4>Key parts</h4><p>${esc(t.inside)}</p><button class="tb-more" data-tool="${id}">See connections ${icon("arrow")}</button></article>`;
    }).join("")}</div>
    ${change?`<p class="tb-tip">${esc(change[2])} ${source(change[3])}</p>`:""}
    ${!clouds && !direct && !messaging ? (pair ? `<details class="tb-changes"><summary>Trace their connection</summary>${steps}</details>` : `<h3>${flow?esc(flow.label):"Connection path"}</h3>${steps}`) : ""}
    ${datedTopics([a,b])}`}
    </section>`;
}
function timeline(filter,newest) {
  const matches = id => !filter || tools.get(id).group===filter;
  const dates=historyItems.filter(t=>matches(t.id));
  if(newest) dates.reverse();
  const undated=sorted.filter(t=>matches(t.id) && !forTool(t.id).length);
  const moves=changes.filter(([a,b])=>matches(a)||matches(b));
  return `<section class="tb-stage tb-history"><h2>From early standards to newer tools</h2>
    <p>${dates.length?`<b>${dates[0].year} → ${dates.at(-1).year}</b> · `:""}Selected releases, research and project origins. Check the event to see what changed. A newer tool may serve a different purpose.</p>
    <div class="tb-year-controls">${groupPicker(filter)}
    <button class="tb-more" data-sort="${newest?"old":"new"}">${icon("swap")} ${newest?"Newest first":"Oldest first"}</button></div>
    ${moves.length?`<details class="tb-changes"><summary>Before and after · ${moves.length} changes</summary>${moves.map(([a,b,text,url])=>`<article>${pill(a)} ${["boot","jboss","elastic"].includes(a)?"&amp;":"→"} ${pill(b)}<p>${esc(text)} ${source(url)}</p></article>`).join("")}</details>`:""}
    <div class="tb-events">${dates.map(d=>`<div><b>${d.year}</b><button data-tool="${d.id}">${name(d.id)}</button><span>${esc(d.label)}</span>${source(d.source)}</div>`).join("")}</div>
    ${undated.length?`<h4>Without a dated milestone</h4><div class="tb-chips">${undated.map(t=>pill(t.id)).join("")}</div>`:""}
    </section>`;
}
function allNames(filter) {
  return `<div class="tb-stage"><div class="tb-year-controls"><h2>Every topic</h2>${groupPicker(filter)}</div>
    <div class="tb-index">${[...groups.values()].filter(g=>!filter||g.id===filter).map(g=>`<section>
    <h3><button data-group="${g.id}">${icon(g.icon)} ${esc(g.name)} ${icon("chevron")}</button></h3><p>${esc(g.description)}</p>
    <div class="tb-chips">${g.items.filter(t=>!services.has(t.id)).map(t=>pill(t.id)).join("")}</div>
    ${g.id==="cloud"?[...providers.keys()].map(key=>`<h4>${name(key)} services</h4><div class="tb-chips">${servicesFor(key).map(pill).join("")}</div>`).join(""):""}</section>`).join("")}</div></div>`;
}
function hits(value) {
  const clean = str =>str.toLowerCase().replace(/[^a-z0-9]/g,"");
  const q = clean(value);
  if(!q) return [];
  return sorted.map(t=>{
    const labels = [t.name, ...t.aliases].map(clean);
    const rank = labels.includes(q)?0:labels.some(s=>s.startsWith(q))?1:labels.some(s=>s.includes(q))?2:
      clean([t.job,t.inside,roleOf(t.id).role,roleOf(t.id).kind,groups.get(t.group).name].join(" ")).includes(q)?3:4;
    return {t,rank};
  }).filter(hit=>hit.rank<4).sort((a,b)=>a.rank-b.rank).slice(0,12).map(hit=>hit.t);
}

export function mountBrain(root, push) {
  const params = new URLSearchParams(location.search);
  const value = key => params.get(key);
  const tool = tools.has(value("tool")) ? value("tool") : "";
  const group = tools.get(tool)?.group || (groups.has(value("group"))?value("group"):"");
  const filter = groups.has(value("filter")) ? value("filter") : "";
  const index = params.has("path") ? Number(value("path")) : -1;
  const level=value("mode")==="skills" && Object.hasOwn(categories,value("level")) && savedNames().length ? value("level") : "";
  const mode = level ? "skills" : ["compare","history","all"].includes(value("mode")) ? value("mode") : "map";
  const from=tools.has(value("from"))?value("from"):"jpa",to=tools.has(value("to"))?value("to"):"hibernate";
  const tabs=[["map","network","Brain"],["all","list","All names"],["compare","swap","Compare"],["history","history","Timeline"]];
  root.innerHTML=`<div class="tb-tools">
    <nav aria-label="Tech brain views">${tabs.map(([key,symbol,label])=>`<button data-mode="${key}" aria-pressed="${mode===key}">${icon(symbol)} ${label}</button>`).join("")}</nav>
    <div class="tb-find">${icon("search")}<input type="search" placeholder="Find a tool or concept" aria-label="Find a tool or concept" autocomplete="off" aria-controls="tb-matches" aria-expanded="false" role="combobox"><div id="tb-matches" role="listbox" hidden></div></div>
    <a class="tb-download" href="/app/tech-brain.svg" download="tech-brain.svg" title="Download the complete SVG poster" aria-label="Download complete poster">${icon("download")}<span>Poster</span></a>
    </div>
    ${skillBar(level)}
    <div class="tb-view" tabindex="-1">${level?skillDirectory(level):mode==="all"?allNames(filter):mode==="history"?timeline(filter,value("sort")==="new"):mode==="compare"?compare(from,to):
      group?focus(group,tool):Number.isInteger(index)&&journeys[index]?example(index):overview()}</div>`;

  addMarkers(root);
  const map = root.querySelector(".tb-brain");
  if (map) {
    const toggle=root.querySelector(".tb-motion");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let play=!reduced.matches;
    try {
      const saved=localStorage.getItem("tmh.brain.motion");
      if(saved==="off" || (saved==="on" && !reduced.matches)) play=saved==="on";
    } catch { /* The button still works without browser storage. */ }
    function motion() {
      map.classList.toggle("is-live",play);
      const label=play?"Pause animation":"Play animation";
      toggle.setAttribute("aria-label",label);
      toggle.title=label;
      toggle.innerHTML=icon(play?"pause":"play")+"<span>"+(play?"Pause":"Play")+"</span>";
    }
    toggle.onclick=()=>{
      play=!play;
      motion();
      try {localStorage.setItem("tmh.brain.motion",play?"on":"off");} catch {}
    };
    motion();
    let compact;
    const draw = () => {
      if (!map.isConnected) return;
      const narrow = map.clientWidth < 540;
      if (narrow === compact) return;
      compact = narrow;
      map.innerHTML = brain(compact,true);
      addMarkers(map);
    };
    draw();
    new ResizeObserver(draw).observe(map);
  }
  function visit(values) {
    const next = new URLSearchParams({view:"brain",...values});
    if ("?"+next===location.search) return;
    push();
    history.replaceState(history.state,"","?"+next);
    mountBrain(root,push);
    root.closest("#thread").scrollTop=0;
    root.querySelector(".tb-view").focus({preventScroll:true});
  }
  const input=root.querySelector(".tb-find input"), results=root.querySelector("#tb-matches");
  let active=-1;
  const close=()=>{
    results.hidden=true;
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
    active=-1;
  };
  input.oninput=()=>{
    if (!input.value.trim()) return close();
    const options=hits(input.value);
    active=-1;
    results.innerHTML=options.map((t,i)=>`<button id="tb-hit-${i}" data-tool="${t.id}" role="option" aria-selected="false"><span>${esc(t.name)}</span> <small>${esc(roleOf(t.id).role)} · ${services.has(t.id)?name(services.get(t.id).provider):title(t.group)}</small></button>`).join("")||"<p>No match. Try a tool name or abbreviation.</p>";
    addMarkers(results);
    results.hidden=false;
    input.setAttribute("aria-expanded","true");
  };
  input.onfocus=input.oninput;
  root.querySelector(".tb-find").onfocusout=e=>{
    if (!e.currentTarget.contains(e.relatedTarget)) close();
  };
  input.onkeydown=e=>{
    if(e.key==="Escape") { input.value=""; close(); e.stopPropagation(); }
    if (results.hidden) return;
    const options=results.querySelectorAll("button");
    if(!options.length)return;
    if(e.key==="Enter") {e.preventDefault();options[Math.max(active,0)].click();}
    if(e.key==="ArrowDown" || e.key==="ArrowUp") {
      e.preventDefault();
      active=(active<0 ? (e.key==="ArrowDown"?0:options.length-1) : (active+options.length+(e.key==="ArrowDown"?1:-1))%options.length);
      options.forEach((node,i)=>node.setAttribute("aria-selected",i===active));
      input.setAttribute("aria-activedescendant",options[active].id);
      options[active].scrollIntoView({block:"nearest"});
    }
  };
  root.onchange=e=>{
    const key=e.target.dataset.select;
    if(key==="filter") visit({mode,filter:e.target.value,sort:value("sort")||"old"});
    if(key==="from"||key==="to") visit({mode:"compare",from,to,[key]:e.target.value});
  };
  root.onkeydown=e=>{
    const node=e.target.closest("svg [role=button]");
    if(node&&["Enter"," "].includes(e.key)) {
      e.preventDefault();
      node.dispatchEvent(new MouseEvent("click",{bubbles:true}));
    }
  };
  root.onclick=e=>{
    const filter=e.target.closest("[data-filter-skill]");
    if(filter) return visit({mode:"skills",level:filter.dataset.filterSkill});
    const dates=e.target.closest("[data-dates]");
    if (dates) {
      const show=dates.getAttribute("aria-pressed")!=="true";
      dates.setAttribute("aria-pressed",String(show));
      dates.querySelector("span").textContent=show?"Hide dates":"Show dates";
      dates.closest(".tb-graph").querySelector(".tb-dates-intro").hidden=!show;
      return;
    }
    const option=e.target.closest("[data-broker],[data-delivery]");
    if (option) {
      const demo=option.closest(".tb-receipt");
      for (const btn of demo.querySelectorAll(".tb-switch button")) btn.setAttribute("aria-pressed",String(option===btn));
      const body=demo.querySelector(".tb-demo-body");
      body.innerHTML=option.dataset.broker?receipt(option.dataset.broker):deliverySteps(option.dataset.delivery);
      addMarkers(body);
      return;
    }
    const el=e.target.closest("[data-tool],[data-group],[data-path],[data-mode],[data-pair],[data-history],[data-sort]");
    if(!el)return;
    const d=el.dataset;
    if(d.tool) visit({tool:d.tool});
    else if(d.group) visit({group:d.group});
    else if(d.path) visit({path:d.path});
    else if(d.history) visit({mode:"history",filter:d.history});
    else if(d.sort) visit({mode,filter,sort:d.sort});
    else if(d.pair) {
      const [from,to]=d.pair.split(" ");
      visit({mode:"compare",from,to});
    } else if(d.mode==="compare" && tool) visit({mode:"compare",from:tool,to:suggestedPair(tool)});
    else if(d.mode) visit(d.mode==="map"?{}:{mode:d.mode});
  };
}
