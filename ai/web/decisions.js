import { escapeHtml as esc } from "./render.js";

// These short exercises are separate from the cited answer. Match the whole subject
// so a drill for a broad topic doesn't interrupt a specific follow-up or a mock.
const drills = [
  ["Java|Kotlin|Spring Boot", "Your team knows Java and needs validation, HTTP endpoints and database transactions.", "A small scheduled export might only need a plain Java program. A framework adds dependencies and startup work.", "Measure startup time, memory and how much setup code the team maintains."],
  ["Angular|React", "A cart, payment form and receipt need to stay in sync as the shopper edits items.", "A static product page might work with HTML and a small script. Larger bundles cost time on slower phones.", "Test the first load on a slow connection and try checkout with just a keyboard."],
  ["HTML|CSS|JavaScript|JS", "A shopper must understand the label, see focus and submit a form.", "A custom clickable box needs keyboard and focus behavior that a native button already provides.", "Use Tab and Enter without a mouse. Check what happens when the network is slow."],
  ["JPA|Hibernate|JDBC", "The service reads and updates orders in a relational database.", "Mapping objects saves repeated code but can hide extra queries. A reporting query may be clearer in SQL.", "Count the queries for one order and for twenty. Does each extra order add a separate query?"],
  ["SQL|MariaDB", "Orders and their items need consistent writes and reports across related tables.", "An extra index can reduce reads but adds work to writes. A small table can be cheap to scan.", "Compare execution plans and write time with the same data before and after indexing."],
  ["Kafka|JMS|IBM MQ", "Shipping and reporting need to process purchases independently.", "A broker adds retries, duplicate deliveries and monitoring. For one worker, a database outbox may be enough.", "Pause one consumer. Measure the age of pending work and verify retries do not duplicate shipments."],
  ["Docker|Kubernetes|K8s|OpenShift", "A service needs reproducible packaging. Several replicas may also need scheduling and recovery.", "Docker packages the app. A cluster introduces operations work that a single small service may not need.", "Replace one running instance. Check recovery time and whether stored orders survive."],
  ["Redis", "Many shoppers read the same product details and database lookups dominate the response time.", "A stale price can mislead shoppers. Keep the final price check in the trusted order service.", "Compare cache hits, response time and how long an edited price takes to appear."],
  ["AWS|AWS Lambda|Lambda", "An occasional event needs a short processing step, such as preparing a receipt.", "Starting a new function instance can add latency. A continuously busy job may suit a long-running service.", "Measure cold and warm calls separately and estimate cost at your actual request rate."],
  ["REST API|HTTP|API Gateway|Kong|NGINX", "The browser needs a stable way to reach checkout as services change.", "An extra gateway adds another hop. A single service may already handle its routing needs.", "Follow one request through each hop. Check response codes, timeouts and duplicate retries."],
  ["AI|RAG|LangChain", "Support needs to answer questions from a large set of changing return policies.", "A fixed rule like a return deadline may be safer as a direct lookup. Generated replies can misread a source.", "Include questions with missing evidence. Check the quoted policy and whether the assistant admits uncertainty."],
  ["Testing|Playwright|JUnit|Jest", "A discount rule and the final receipt must agree.", "A full browser journey for every input can slow the build. Test boundary values in fast unit tests first.", "Introduce an incorrect discount. Check which test catches it and how quickly it locates the error."],
  ["Prometheus|Grafana", "A support team needs to spot rising checkout failures.", "A chart without a response plan can create noisy alerts. Keep individual order IDs out of metric labels.", "Simulate a slow database call and check whether the alert helps locate it."],
  ["Git|GitHub|Jenkins|CI/CD", "Multiple developers change checkout and need feedback before their code ships.", "A long build can delay small changes. Put fast checks first, then the slower browser tests.", "Break a price calculation on a test branch and measure how quickly the build flags it."]
];
const lookup = new Map(drills.flatMap(([names,...points]) => names.toLowerCase().split("|").map(name => [name,points])));

export function decisionPanel(question, view) {
  if (!["overview","answer"].includes(view)) return "";
  const key = question.trim().toLowerCase().replace(/^(explore|what is|explain) /,"").replace(/\?$/,"");
  const points = lookup.get(key);
  if (!points) return "";
  return `<details class="decision"><summary>When would you use this at work?</summary>
    ${["Problem","Trade-off","What to test"].map((name,i)=>`<p><b>${name}</b> ${esc(points[i])}</p>`).join("")}
    <button class="ghost-btn" data-page="map">See where it fits →</button></details>`;
}
