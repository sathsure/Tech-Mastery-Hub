import { keyPoints } from "./chat-question-set.js";
import type { InterviewPrompt } from "./interview-bank.js";
import { scenarioFor } from "./interview-prompts.js";
import { plainText } from "./question-indexer.js";

// A concrete way to illustrate each reported question, without inventing a candidate's work history.
const examples: Record<string, string> = {
  s3: "An invoice might have the key invoices/2025/42.pdf. I can list the invoices/ prefix to find related files.",
  merge: "If both branches changed the checkout total, I’d check that the merged version still applies both tax and discounts.",
  urls: "When a short link has expired, I’d reject the redirect immediately, even if cleanup runs overnight.",
  put: "If I store two prices under the same product ID, the second replaces the first and the map size stays the same.",
  set: "If I add the same email twice, the set keeps one entry. A matching hash alone doesn’t make two emails equal.",
  capacity: "With 16 buckets, increasing the load factor from 0.75 to 1 delays resizing, but more keys may share each bucket.",
  boot: "For an orders API, a web starter brings in the usual web libraries and Boot can start an embedded server.",
  di: "An order service takes a payment client in its constructor. In a test I pass a fake client so no money moves.",
  isolation: "If two customers read the same seat as free, I’d explain what the second transaction sees after the first one commits.",
  joins: "A left join from customers to orders keeps customers who never ordered. Their order columns are null.",
  documents: "I might embed shipping details in an order document, but keep a shared customer profile in a separate record.",
  interceptor: "An interceptor can add an authorization header to calls to our API so each component doesn’t have to.",
  rxjs: "For typeahead search, I wait for a pause, then use switchMap to stop listening to the previous request.",
  directives: "A highlight directive changes an element’s appearance. A structural directive can add or remove a view.",
  declarations: "With const cart = [], I can add an item, but I can’t assign a new array to cart.",
  closure: "A counter function can keep a private count after its outer function returns. A second counter has its own count.",
  effects: "A chat component can subscribe when a room opens and unsubscribe before switching rooms.",
  loop: "While one request waits for a database, Node can handle another. A long synchronous calculation blocks that progress.",
  async: "I can await an order lookup inside try/catch. If it rejects, catch handles the error.",
  tuple: "A pair of coordinates fits a tuple. A shopping list that grows as I add items fits a list.",
  model: "If training accuracy rises while validation accuracy falls, I’d try early stopping and compare validation results.",
  bias: "A straight line can miss a curve. A very flexible curve can fit noise and perform poorly on new data.",
  wait: "I’d wait for the Pay button to become clickable. A fixed sleep can be too short or waste time.",
  containers: "One local service can run in Docker. Several replicas across machines may need scheduling and recovery in Kubernetes.",
  consumer: "If the worker saves an order and crashes before committing its offset, replay must not create a second order.",
};

function sentence(text: string) {
  const clean = text.trim().replace(/[;:,]{1,12}$/, "");
  return /[.!?]$/.test(clean) ? clean : clean + ".";
}

// Older notes sometimes number section headings or emphasize isolated words. Prefer explanations.
export function coachingPoints(entry: InterviewPrompt) {
  const scenario = scenarioFor(entry);
  if (scenario?.question === entry.question) return scenario.points;
  const original = keyPoints(entry);
  if (entry.skills) return original;
  if (/declarative transactions.+spring transaction.+spring data jpa/i.test(entry.question)) {
    return [
      "A declarative transaction means marking a method with @Transactional to say which operations belong together.",
      "Spring manages the transaction and commits or rolls back the changes according to the configured rules.",
      "Spring Data JPA supplies repositories that can participate in the same transaction."
    ];
  }
  if (/^what is (a )?spring profile\??$/i.test(entry.question)) return [
    "A Spring profile activates a group of settings or beans for an environment.",
    "For example, a test profile can use an in-memory database while production uses a separate database."
  ];
  const useful = (text: string) => text.split(/\s+/).length >= 5 && !/[:?]$|\((concept|implementation)\)$/i.test(text);
  const explanations = original.filter(useful);
  if (explanations.length === original.length) return original;
  const paragraphs = entry.answer.replace(/^\s*```[\s\S]*?^\s*```/gm, "").split("\n")
    .filter(line=> !/^\s*(?:#|\||!|\d+\.)/.test(line))
    .map(line=>plainText(line)).filter(text=>text.length <= 170 && useful(text));
  const points = [...new Set([...explanations, ...paragraphs])].slice(0,3);
  return points.length >= 2 ? points : original;
}

const illustrations: Record<string,string[]> = {
  di:["Create payment client","Pass it into the order service","Use a fake client in tests"],
  boot:["Web starter","Configure web server","Serve a request"],
  s3:["Bucket","invoices/2025/","42.pdf"],
  loop:["Start file read","Continue running JS","Run callback when ready"],
  async:["Start request","Suspend this function","Resume with result"],
  containers:["Build image","Schedule replicas","Replace failed containers"],
  consumer:["Save order","Crash before offset commit","Ignore duplicate on retry"],
  interceptor:["Outgoing request","Add authorization header","Send to server"],
  put:["Insert key A = 2","Put A = 5","One key, value 5"],
  set:["Insert email","Insert same email","One distinct entry"],
  merge:["Read both changes","Combine behavior","Run tests before commit"],
  urls:["Read short code","Check expiry","Redirect or show expired"],
  capacity:["16 buckets × 0.75","12 entries","The next new key triggers growth"],
  isolation:["Writer updates a row","Another transaction reads","Isolation determines visibility"],
  joins:["All customers","LEFT JOIN orders","Keep customers with no orders"],
  documents:["Order and items","One embedded document","Or related rows joined by order ID"],
  rxjs:["Search input","Wait for typing to pause","Switch to the latest request"],
  directives:["Button element","Apply a highlight directive","Change its appearance"],
  declarations:["Enter block","Declare let total","Outside the block total is out of scope"],
  closure:["Create a counter","Return its increment function","Calls remember the count"],
  effects:["Room ID changes","Clean up old subscription","Subscribe to the new room"],
  tuple:["Fixed coordinates","Store (x, y)","Create a new tuple to move"],
  model:["Great training results","Poor validation results","Try a simpler model and retest"],
  bias:["Simple model underfits","Increase capacity","Check validation error for overfitting"],
  wait:["Check for the Pay button","Poll until clickable","Click or report a timeout"],
  race:["One ticket left","Reserve only if stock is positive","Second request changes zero rows"],
  search:["Search A then B","B responds first","Discard A when it arrives"],
  api:["First request commits","Retry with same key","Return existing order"],
  slow:["Measure query time","Compare execution plans","Verify the change on realistic data"],
  pods:["Restart count rises","Read previous logs and events","Compare with last healthy release"],
  cache:["Read cached price","Compare database value","Check expiry and invalidation"],
  rag:["Check retrieved text","Verify document version","Compare answer to the evidence"],
  flaky:["Capture failing trace","Reproduce CI conditions","Wait for the expected state"],
  pipeline:["Commit ID","Built image digest","Compare running digest"],
  tf:["Unexpected replacement","Find the changed property","Review a corrected plan"],
  python:["Read a batch","Process and write results","Release batch and repeat"],
  logs:["Latency spike","Trace a slow request","Locate the longest span"],
  css:["Narrow screen","Stack form fields","Try the controls by touch and keyboard"]
};
export function answerGuide(entry: InterviewPrompt) {
  const points = coachingPoints(entry);
  const experience = entry.id.startsWith("experience/");
  const question = entry.question;
  const approach = scenarioFor(entry)?.approach ?? (experience ? "Choose one real incident. Explain what you did and how you checked the result."
    : /\b(vs|differ|compare|choose|trade-off)\b/i.test(question) ? "Start with what they have in common. Explain the difference that changes your choice."
    : /\b(fail\w*|timeout|slow|wrong|problem|stale|prevent|investigate|broken|outdated|restarting)\b/i.test(question) ? "Name the symptom, say what you’d inspect first, then explain how you’d verify the fix."
    : "Give the main idea in one sentence. Explain how it works with a concrete example.");
  const example = examples[entry.id.replace(/^practice\//,"")];
  const sample = entry.explanation ?? (experience
    ? `“We needed ___. I chose ${entry.skills?.[0]} because ___. My part was ___. We verified it by ___.”`
    : [...(points.length ? points : [entry.summary]).map(sentence), example].filter(Boolean).join(" "));
  const steps=entry.steps ?? illustrations[entry.id.replace(/^practice\//,"")] ??
    (experience ? ["Describe the problem","Explain your decision","Verify the outcome"] : undefined);
  return {approach, points, sample, example, steps};
}

export function improveAnswer(entry: InterviewPrompt, grade: { missed:string[]; score:number }, answer:string) {
  const {example} = answerGuide(entry);
  if (grade.missed.length) {
    const missed = grade.missed[0];
    if (missed.split(/\s+/).length < 5) return "Explain how “" + missed.replace(/[.:]{1,12}$/, "") + "” works in a real example.";
    return "Add this point in your own words. " + sentence(missed);
  }
  if (entry.id.startsWith("experience/")) return "Finish with a result you personally verified. Use a real measurement if you have one.";
  if (example && !/\b(example|instance|such as|imagine|suppose|like)\b/i.test(answer)) return "Make it concrete. " + example;
  if (grade.score < 4) return "Walk through one input, the action it triggers and the result you expect.";
  return "Prepare for a follow-up. When would you choose a different approach, and why?";
}
