import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { REPOSITORY_ROOT } from "./question-indexer.js";
import { isContextQuestion, loadQuestionIndex } from "./question-index.js";
import { needsProfile } from "./profile-gate.js";
import { stem } from "./question-search.js";
import type { Evidence } from "./chat-contracts.js";

const aliases = new Map(Object.entries({
  apis: "api", "how apis work": "api", "how does an api work": "api", "how do apis work": "api",
  "how does dns work": "dns", "how dns works": "dns",
  k8s: "kubernetes", js: "javascript", ts: "typescript", "node.js": "nodejs",
  "vue.js":"vue", "vuejs":"vue", "bom":"browser bom", session:"sessions", cookie:"cookies",
  "json web token":"jwt", "oauth":"oauth 2.0", "oauth2":"oauth 2.0", "oidc":"openid connect",
  "docker kubernetes openshift":"docker, kubernetes, openshift",
  "rabbit mq":"rabbitmq", "ibmmq":"ibm mq", "event driven architecture":"eda",
  "react.js": "react", "springboot": "spring boot", "artificial intelligence": "ai",
  "ci cd": "ci/cd", "github action": "github actions",
  javax: "javax to jakarta", jakarta: "javax to jakarta", "jakarta ee": "javax to jakarta",
  "javax jakarta": "javax to jakarta", "javax vs jakarta": "javax to jakarta",
  "spring boot 3": "spring boot 2 to 3", "spring boot migration": "spring boot 2 to 3",
  securityfilterchain: "spring security configuration", websecurityconfigureradapter: "spring security configuration",
  ngif: "angular control flow", "*ngif": "angular control flow", "@if": "angular control flow",
  "standalone components": "angular standalone components", "signal inputs": "angular signal inputs",
  sbom: "cyclonedx", "maven enforcer": "dependency convergence",
}));

export function subject(text: string) {
  const key = text.trim().toLowerCase().replace(/[?!.]{1,16}$/, "")
    .replace(/^(?:what (?:is|are) |explain |define |list |show me )(?:an? |the )?/, "")
    .replace(/^(?:a |an )?(?:diagram|flow ?chart|visual example|example) (?:of|for) /,"")
    .replace(/ (?:with )?(?:an? )?(?:real[- ](?:time|world) |visual |simple )?(?:examples?|diagrams?|flow ?charts?|use cases?)$/,"")
    .replace(/^how (?:does|do) (?:an? |the )?(.+) work(?: together)?$/, "$1")
    .replace(/^difference between (.+) and (.+)$/, "$1 vs $2")
    .replace(/ (?:basics|questions|topics|meaning|overview)$/, "").trim();
  // Short conversational forms such as "Docker and Kubernetes" refer to the
  // same entry. Leave comparisons across different entries to the chat service.
  const names=key.split(/,\s*(?:and )?|\s(?:and|versus|vs\.?)\s|\//).map(part=>part.trim());
  if (names.length>1 && !(names.length===2 && /\s(?:vs\.?|versus)\s/.test(key)) && !lessons.has(key) && !aliases.has(key)) {
    const items=names.map(name=>lessons.get(aliases.get(name) ?? name));
    if (items[0] && items.every(item=>item===items[0])) return items[0].question.toLowerCase();
  }
  return aliases.get(key) ?? key;
}

function words(text: string) {
  return (text.toLowerCase().replace(/node\.js/g, "nodejs").match(/[a-z0-9+#]+/g) ?? []).map(stem);
}

// Read the comparison table once so new tools work even before the next full index build.
const guidePath = "knowledge/comparisons/checkout-stack.md";
export const lessons = new Map<string, Evidence>();
let section = "";
let group: Evidence[] = [];
const groups = new Map<string, Evidence[]>();
for (const [i, line] of readFileSync(resolve(REPOSITORY_ROOT, guidePath), "utf8").split(/\r?\n/).entries()) {
  if (line.startsWith("## ")) {
    section = line.slice(3);
    group = [];
  }
  const match = line.match(/^\| (.+?) \| (.+?) \|$/);
  if (!match || match[1] === "Technology") continue;
  const [, title, answer] = match;
  const note: Evidence = {
    id: guidePath + "#L" + (i + 1), n: 1, kind: "question", question: title, section: [section],
    topics: [], relatedTopics: [], path: guidePath, startLine: i + 1, endLine: i + 1,
    summary: answer, answer, codeLanguages: [], visuals: [], matchedBy: "name",
  };
  group.push(note);
  lessons.set(title.toLowerCase(), note);
  groups.set(note.id, group);
  for (const name of [title, ...title.split(/, | \/ /)]) {
    const short = name.split(" (")[0];
    const alternate = name.match(/\(([^()]+)\)/)?.[1];
    for (const key of [name, short, alternate, short.replace(/^(AWS|Spring) /, ""), short.replace(/ (?:encryption|EAP|BPM 7.x|2.0)$/, "")]) {
      if (key) lessons.set(key.toLowerCase(), note);
    }
  }
}

// A level-two heading groups upgrade lessons. Each level-three heading starts a cited answer.
const upgradePath = "knowledge/comparisons/before-after.md";
const lines = readFileSync(resolve(REPOSITORY_ROOT, upgradePath), "utf8").split(/\r?\n/);
export const upgradeSections = new Map<string, Evidence[]>();
for (let i = 0; i < lines.length; i++) {
  if (lines[i].startsWith("## ")) {
    section = lines[i].slice(3);
    group = [];
    upgradeSections.set(section.toLowerCase(), group);
  }
  if (!lines[i].startsWith("### ")) continue;
  const question = lines[i].slice(4);
  let end = i + 1;
  while (end < lines.length && !/^#{2,3} /.test(lines[end])) end++;
  const answer = lines.slice(i + 1, end).join("\n").trim();
  const note: Evidence = {
    id: upgradePath + "#L" + (i + 1), n: 1, kind: "question", question, section: [section],
    topics: [], relatedTopics: [], path: upgradePath, startLine: i + 1, endLine: end,
    summary: answer.split("\n")[0], answer, codeLanguages: [], visuals: [], matchedBy: "name",
  };
  group.push(note);
  groups.set(note.id, group);
  lessons.set(question.toLowerCase(), note);
}

// Use the same Markdown for the tutor, its source viewer and the Fundamentals page.
const fundamentalsPath = "knowledge/guide-notes/fundamentals.md";
const fundamentals = readFileSync(resolve(REPOSITORY_ROOT, fundamentalsPath), "utf8").split(/\r?\n/);
export const fundamentalNotes: {id:string; category:string; question:string; answer:string; aliases:string[]}[] = [];
export const fundamentalLookup = new Map<string, Evidence>();
for (let i = 0; i < fundamentals.length; i++) {
  const line = fundamentals[i];
  if (line.startsWith("## ")) {
    section = line.slice(3);
    group = [];
  }
  if (!line.startsWith("### ")) continue;
  const question = line.slice(4);
  const meta = fundamentals[i+1]?.match(/^<!-- ([\w-]+) \| (.+) -->$/);
  if (!meta || !section) throw new Error("Missing Fundamentals metadata for "+question);
  const [, id, keywords] = meta;
  const names = keywords.split(", ");
  let end = i + 2;
  while (end < fundamentals.length && !/^#{2,3} /.test(fundamentals[end])) end++;
  const answer = fundamentals.slice(i+2,end).join("\n").trim();
  const note: Evidence = {
    id: fundamentalsPath+"#L"+(i+1), n:1, kind:"question", question, section:[section],
    topics:[], relatedTopics:[], path:fundamentalsPath, startLine:i+1, endLine:end,
    summary:answer.split("\n")[0], answer, codeLanguages:[], visuals:[], matchedBy:"name"
  };
  group.push(note);
  groups.set(note.id, group);
  fundamentalNotes.push({id, category:section, question, answer, aliases:names});
  lessons.set(question.toLowerCase(), note);
  for (const term of [question, ...names]) {
    fundamentalLookup.set(subject(term),note);
  }
}

const fundamentalCategoryOrder = ["Web & APIs", "Spring Boot", "Java", "SQL & Databases", "Developer tools"];
const fundamentalTopicOrder = [
  "localhost", "angular-server", "angular-click", "servers", "socket",
  "boot-start", "beans", "mvc", "pool",
  "jvm", "main", "collections", "streams", "hashmap", "memory", "gc", "concurrency", "event-loop",
  "thread", "virtual", "race", "tuning", "defaults", "inheritance",
  "sql-order", "btree", "pages", "query-plan", "docker", "git"
];
const categoryRank = new Map(fundamentalCategoryOrder.map((category, index) => [category, index]));
const topicRank = new Map(fundamentalTopicOrder.map((topic, index) => [topic, index]));
fundamentalNotes.sort((a, b) =>
  (categoryRank.get(a.category) ?? Infinity) - (categoryRank.get(b.category) ?? Infinity) ||
  (topicRank.get(a.id) ?? Infinity) - (topicRank.get(b.id) ?? Infinity)
);

export function neighbors(note: Evidence) {
  return groups.get(note.id)?.filter(other => other !== note)
    .sort((a, b) => Math.abs(a.startLine - note.startLine) - Math.abs(b.startLine - note.startLine))
    .slice(0, 3).map(other => other.question) ?? [];
}

async function questionRows() {
  const { entries } = await loadQuestionIndex();
  return entries.filter(e => e.kind === "question" && !isContextQuestion(e) && e.question.length <= 165)
    .map(entry => ({ entry, tokens: words(entry.question) }));
}
let rows: ReturnType<typeof questionRows> | undefined;

export async function lessonQuestions(query: string, profile: boolean, topic?: string) {
  const key = subject(query);
  const terms = words(key);
  if (!terms.length || terms.length > 5) return [];
  const matches = [];
  for (const { entry, tokens } of await (rows ??= questionRows())) {
    if (topic && !entry.topics.includes(topic)) continue;
    if (!terms.every(t => tokens.includes(t) || (terms.length > 1 && entry.topics.includes(t)))) continue;
    if (!terms.some(t => tokens.includes(t)) || (!profile && needsProfile(entry.source.path, entry.question))) continue;
    const question = entry.question;
    const score = (subject(question) === key ? 100 : 0) + (question.toLowerCase().includes(key) ? 25 : 0)
      + (/^(what (is|are)|how does|explain) /i.test(question) ? 12 : 0)
      - (/output|predict|trick/i.test(question) ? 35 : 0) - tokens.length;
    matches.push({ question, score });
  }
  return [...new Set(matches.sort((a,b) => b.score - a.score).map(m => m.question))].slice(0, 6);
}
