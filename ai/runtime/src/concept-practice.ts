import type {InterviewPrompt} from "./interview-bank.js";
import {fundamentalNotes} from "./lesson-search.js";

// Keep the tutorial and the scored explanation in sync. Hints stay short.
const criteria = [
  ["loading", "HTML|JavaScript", "Both fetch in parallel with parsing.|Async runs when ready. Deferred classic scripts run in order after parsing."],
  ["freeze", "JavaScript", "Both block adding and deleting properties.|Seal permits writable fields to change. Freeze locks data fields shallowly."],
  ["flatten", "JavaScript", "Visit nested arrays recursively and append each leaf in order.|Test empty arrays and several nesting levels."],
  ["events", "JavaScript|HTML", "preventDefault cancels a cancelable default action.|stopPropagation stops further event travel."],
  ["delegate", "JavaScript|HTML", "Listen on the grid and rely on bubbling.|Find the nearest matching button and check containment."],
  ["window-global", "JavaScript|Node.js", "Window belongs to a browser page.|Use globalThis across runtimes and guard DOM access."],
  ["mapping", "JavaScript", "Map returns transformed values in a new array.|forEach returns undefined and suits side effects."],
  ["quantifiers", "JavaScript", "Some needs one match and every needs all.|For an empty array some is false and every is true."],
  ["coercion", "JavaScript", "Comparisons group from the left and true converts to one.|Use two comparisons joined with logical AND."],
  ["padlock", "REST API|HTML", "HTTPS protects the connection to the displayed host.|A valid certificate cannot establish merchant honesty."],
  ["https-basics", "REST API|Spring Security", "HTTPS uses TLS to encrypt HTTP and detect tampering.|Certificates let a browser authenticate the server."],
  ["credentials", "OAuth|JWT|Spring Security|REST API", "OAuth delegates access. JWT is a format. Cookies carry browser state.|Separate access and refresh tokens and protect secrets on the server."],
  ["socket-hook", "REST API|Microservices", "WebSockets provide a persistent two-way channel.|Webhooks deliver event callbacks to an HTTP endpoint."],
  ["keys-hashes", "Spring Security|REST API", "Encryption is reversible with a key. Hashes support comparisons.|Private keys sign and public keys verify signatures."],
  ["graphql-rest", "GraphQL|REST API", "REST commonly addresses resources through URLs.|GraphQL clients select fields. Resolvers need cost limits."],
  ["http-query", "REST API|Postman", "GET retrieves data and POST requests processing.|QUERY supports safe idempotent searches with a body where supported."],
  ["get-body", "REST API|JavaScript", "GET content has no general semantics and fetch rejects it.|Use URL parameters or a supported search endpoint."],
  ["browser-latency", "Postman|REST API|JavaScript", "Check preflight and timing in the browser network waterfall.|Compare server traces with parsing and rendering time."],
  ["redis-primary", "Redis|SQL|System Design", "Consider cost, data model, durability and eviction.|Keep orders durable and cache popular catalog entries."],
  ["schedule-mail", "Spring Boot|AWS|System Design", "Schedule work in an explicit time zone and queue the messages.|Deduplicate sends by recipient and date and retry transient failures."],
  ["distributed", "System Design|Microservices", "Replicas and shards serve different scaling goals.|Plan for partial failure and decide which operations can tolerate stale data."],
  ["usernames", "System Design|Redis|SQL", "Use a prefix index or trie for suggestions.|A Bloom filter rules out absent keys but positive results need verification."],
  ["typing", "System Design|Microservices", "Send short typing events over a persistent connection.|Expire stale indicators after disconnects."],
  ["matching", "System Design|Microservices", "Serialize commands for each book and update quantity before the next order.|Deduplicate requests and parallelize independent books."],
  ["model-basics", "AI|Machine learning|RAG", "Language models predict tokens. Retrieval supplies evidence.|Fine-tuning changes weights and agents coordinate tools."],
  ["graph-chain", "LangChain|AI|RAG", "LangChain provides integrations and agent abstractions.|LangGraph controls state, branching and recovery."],
];
export const conceptPractice: InterviewPrompt[] = criteria.map(([id, skills, rubric]) => {
  const note = fundamentalNotes.find(item => item.id === id);
  if (!note) throw new Error("Missing concept " + id);
  const solution = id === "flatten" ? note.answer.split("\x60\x60\x60")[1]?.trim() : undefined;
  return {
    id:"practice/concept-"+id, skills:skills.split("|"), question:id==="flatten" ? "Without flat(), flatten [1, 2, [3, 4], 5] and [1, [2, [3, 4]], 5] in JavaScript. How would you handle an empty array?" : note.question,
    summary:rubric.replace("|"," "), answer:rubric.split("|").map(line=>"- "+line).join("\n"),
    explanation:note.answer.replace(/\x60{3}[\s\S]*?\x60{3}/, block=>solution?"":block),
    solution
  };
});
