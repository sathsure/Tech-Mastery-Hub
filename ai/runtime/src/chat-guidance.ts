/**
 * Answers the tutor builds without writing prose, so they never contain invented content:
 *   - topic overviews: an introduction, then the topic's sections as collapsed lists (progressive disclosure)
 *   - learning plans: the roadmap items a user picked, put in prerequisite order
 *   - outside resources: search links for when the notes don't cover a question
 *
 * Links of the form (#ask:<question>) become buttons in the web app that ask that question.
 */
import { guides, conceptPrompt } from "./guide-library.js";
import { loadQuestionIndex } from "./question-index.js";
import type { QuestionEntry } from "./question-index-contracts.js";
import { PREREQUISITES, topicLevels, topicSlug, withPrerequisites } from "./roadmap-generator.js";
import { TOPIC_LABELS, topicDescription, topicLabel } from "./topic-labels.js";
import type { PlanRequest } from "./chat-contracts.js";
import { trimEndChars } from "./text-utils.js";
import { cardsBlock, conciseTitle, type TopicCard } from "./chat-cards.js";

/** Markdown link that asks the tutor a question when clicked. */
export function askLink(text: string, question: string): string {
  const target = encodeURIComponent(question).replace(/[()']/g, ch => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
  return `[${text.replace(/[[\]]/g, "")}](#ask:${target})`;
}

const MAX_ITEMS_PER_SECTION = 40;
const OVERVIEW_KINDS = new Set(["question", "note", "term", "role"]);

/** "01-core-java-coding.md" → "Core java coding" */
function fileTitle(path: string): string {
  const name = path.split("/").pop()!.replace(/\.md$/i, "").replace(/^\d+[-_]?/, "").replace(/[-_]+/g, " ").trim();
  return name ? name[0].toUpperCase() + name.slice(1) : "Questions";
}

function sectionTitle(entry: QuestionEntry): string {
  const last = entry.section[entry.section.length - 1]?.replace(/\|/g, " ").replace(/\s+/g, " ").trim();
  if (last) return last;
  return entry.source.path.startsWith("practice/") ? `${fileTitle(entry.source.path)} (practice)` : fileTitle(entry.source.path);
}

/** "Part 1 — Core Concepts" → "Core Concepts": cards keep the order, so the number adds nothing. */
function displayTitle(section: string): string {
  return section.replace(/^(?:(?:Part|Section|Stage)\s+\d+\s*[—–:-]\s*|\d+[.)]\s+)/i, "");
}

/** Shorter item text inside its section: "Skills vs Salary — India (LPA): Data Engineer" → "Data Engineer", "What is Git?" → "Git". */
function itemText(entry: QuestionEntry, section: string): string {
  const prefix = `${section}: `;
  return entry.question.startsWith(prefix) ? entry.question.slice(prefix.length) : conciseTitle(entry);
}

/** Ask for an item: roles and terms already read as questions; headings get "Explain". */
function itemQuestion(entry: QuestionEntry): string {
  return entry.kind === "note" && !/\?$/.test(entry.question) ? `Explain ${entry.question}` : entry.question;
}

export interface Overview {
  markdown: string;
  sections: number;
  items: number;
}

/** A topic's entries grouped by section, in note order. */
function sectionsOf(entries: QuestionEntry[], topic: string, skip?: (entry: QuestionEntry) => boolean): Map<string, QuestionEntry[]> {
  const sections = new Map<string, QuestionEntry[]>();
  for (const entry of entries) {
    if (!entry.topics.includes(topic) || !OVERVIEW_KINDS.has(entry.kind)) continue;
    if (skip?.(entry)) continue;
    // The old area roadmaps (roadmap/frontend/README.md…) are bare lists of tool names, not lessons:
    // as overview cards they show "Topics" or "Routing" items with nothing to explain.
    if (entry.kind === "note" && entry.source.path.startsWith("roadmap/")) continue;
    const title = sectionTitle(entry);
    sections.set(title, [...(sections.get(title) ?? []), entry]);
  }
  return sections;
}

function hasStudyPath(entries: QuestionEntry[], topic: string): boolean {
  return entries.some(entry => entry.kind === "roadmap" && entry.source.path === `roadmap/topics/${topicSlug(topic)}.md`);
}

/** Glossary categories read best as chips of short terms; other sections as lists of questions. */
const CHIP_TOPICS = new Set(["it-terminology", "it-roles", "tech-stack"]);

// Each topic menu opens the same examples as its guide. Group longer lists by concept.
function conceptCards(topic:string):TopicCard[] {
  const groups = new Map<string,{label:string;ask:string}[]>();
  for (const note of guides.get(topic)?.concepts ?? []) {
    const name=note.question;
    let title="Core concepts";
    if (topic==="java") {
      if (/List, Set|HashMap/.test(name)) title="Collections Framework";
      else if (/Threads|Executors|Stack/.test(name)) title="Concurrency and memory";
    } else if (topic==="spring") {
      if (/REST|Controller|Request flow/.test(name)) title="Web requests";
      else if (/JPA|Transactions|AOP/.test(name)) title="Data and transactions";
      else if (/Configuration|tests/.test(name)) title="Configuration and tests";
    } else if (topic==="angular") {
      if (/Signals|Change detection|Lifecycle/.test(name)) title="Updates and lifecycle";
      else if (/HttpClient|Routing|forms/.test(name)) title="APIs, routing and forms";
    } else if (topic==="database/sql" && /Indexes|Transactions|locking|Replication/.test(name)) title="Performance and consistency";
    groups.set(title,[...(groups.get(title) ?? []),{label:name,ask:conceptPrompt(note)}]);
  }
  return [...groups].map(([title,items])=>({type:"topic",title,items,description:null,chips:false,actions:[]}));
}

/** Topic overview: what the topic covers, then one card per section with its items. */
export async function buildOverview(topic: string, skip?: (entry: QuestionEntry) => boolean): Promise<Overview | null> {
  const index = await loadQuestionIndex();
  const curated = conceptCards(topic);
  const sections = curated.length ? new Map<string,QuestionEntry[]>() : sectionsOf(index.entries, topic, skip);
  if (!curated.length && !sections.size) return null;
  const label = topicLabel(topic);
  const description = topicDescription(topic);
  const studyPath = hasStudyPath(index.entries, topic);
  const cards: TopicCard[] = curated.length ? curated : [...sections.entries()].map(([title, list]) => {
    const items = list.slice(0, MAX_ITEMS_PER_SECTION).map(entry => ({ label: itemText(entry, title), ask: itemQuestion(entry) }));
    return {
      type: "topic",
      title: displayTitle(title),
      description: null,
      chips: CHIP_TOPICS.has(topic),
      items,
      actions: CHIP_TOPICS.has(topic) ? [] : [{ label: "Start Learning", ask: items[0].ask }],
    };
  });
  const items = cards.reduce((sum, card) => sum + card.items.length, 0);
  const markdown = [
    `**${label}**${description ? ` — ${description}` : ""}`,
    "",
    cardsBlock(cards),
    "",
    studyPath ? `Want a guided order? ${askLink(`Open the ${label} study path`, `${label} study path`)}` : "",
  ].join("\n").trim();
  return { markdown, sections: sections.size, items };
}

/** "Start here" for topics without prerequisites, else what to learn first. */
function prerequisiteBadge(topic: string): string {
  const needs = PREREQUISITES[topic] ?? [];
  return needs.length ? `After ${needs.map(topicLabel).join(", ")}` : "Start here";
}

/** Several topics at once ("Explore frontend"): one card per topic, with its main sections. */
export async function buildTopicList(topics: string[], intro = "This covers several topics. Pick one to start:", skip?: (entry: QuestionEntry) => boolean): Promise<string> {
  const index = await loadQuestionIndex();
  const cards: TopicCard[] = topics.map(topic => {
    const label = topicLabel(topic);
    const actions: TopicCard["actions"] = [{ label: "Start Learning", ask: `Explore ${label}`, overview: topic }];
    if (hasStudyPath(index.entries, topic)) actions.push({ label: "Study Path", ask: `${label} study path` });
    return {
      type: "topic",
      title: label,
      badge: topic in PREREQUISITES ? prerequisiteBadge(topic) : undefined,
      description: topicDescription(topic),
      chips: false,
      items: [...sectionsOf(index.entries, topic, skip).keys()].slice(0, 4).map(section => ({ label: displayTitle(section) })),
      actions,
    };
  });
  return [intro, "", cardsBlock(cards)].join("\n");
}

// ---------- Home page hubs ----------

/** Overview ids of the home page's "Career atlas" and "Interview prep" cards. */
export const CAREER_ATLAS = "career-atlas";
export const TOPICS_HUB = "topics";
export const ROADMAPS_HUB = "roadmaps-hub";

/** Every learning topic, grouped the way people think about them. */
export const TOPIC_GROUPS: Array<[string, string, string[]]> = [
  ["Frontend", "What runs in the browser: pages, styling, JavaScript and UI frameworks.", ["html", "css", "javascript", "typescript", "angular", "react", "rxjs", "web-vitals"]],
  ["Backend", "Server-side languages, frameworks and APIs.", ["java", "spring", "spring-security", "spring-cloud", "python", "nodejs", "rest-api", "microservices", "messaging"]],
  ["Data", "Storing, querying and moving data.", ["database/sql", "caching", "data-engineering"]],
  ["Cloud & DevOps", "Shipping, running and watching software in production.", ["linux", "git", "devops", "terraform", "aws", "observability"]],
  ["AI", "LLMs, RAG and agents for developers.", ["ai"]],
  ["Computer science & design", "Fundamentals every engineer is asked about, in any language.", ["dsa", "design-patterns", "system-design", "web-architecture", "networking", "security", "testing", "under-the-hood"]],
  ["Career & soft skills", "Interviews, teamwork, leadership, job search and pay.", ["behavioral", "agile", "leadership", "job-search", "salary"]],
];

/** "Explore topics": one card per area, each topic a chip that opens its overview. */
export async function buildTopicsHub(): Promise<string> {
  const index = await loadQuestionIndex();
  const covered = new Set(index.entries.filter(entry => entry.kind === "question").flatMap(entry => entry.topics));
  const cards: TopicCard[] = TOPIC_GROUPS.map(([title, description, topics]) => {
    const here = topics.filter(topic => covered.has(topic));
    return { type: "topic" as const, title, badge: `${here.length} topics`, description, chips: true, items: here.map(topic => ({ label: topicLabel(topic), ask: `Explore ${topicLabel(topic)}`, overview: topic })), actions: [] };
  }).filter(card => card.items.length);
  return ["**Explore topics** — pick an area, then a topic. Each topic opens with its main sections, so you can choose where to start.", "", cardsBlock(cards)].join("\n");
}

/** Popular job roadmaps shown first on the roadmaps hub. */
const HUB_ROADMAP_ROLES = ["Full Stack Developer", "Backend Developer", "Frontend Developer", "DevOps Engineer", "Cloud Engineer", "Data Engineer", "Data Analyst", "AI / LLM Engineer", "Automation Test Engineer (SDET)", "Site Reliability Engineer (SRE)", "Tech Lead", "Solution Architect"];

/** "Roadmaps": learning tracks (study paths in order) and roadmaps for job roles. */
export async function buildRoadmapsHub(tracks: Array<{ name: string; description: string; topics: string[] }>): Promise<string> {
  const index = await loadQuestionIndex();
  const roadmaps = new Set(index.entries.filter(entry => entry.kind === "roadmap").map(entry => entry.question.replace(/^Roadmap:\s*/, "")));
  const trackCards: TopicCard[] = tracks.map(track => ({
    type: "topic", title: track.name, badge: `${track.topics.length} steps`, description: track.description, chips: true,
    items: track.topics.map((topic, i) => ({ label: `${i + 1}. ${topicLabel(topic)}`, ask: `${topicLabel(topic)} study path` })),
    actions: [],
  }));
  const roles = HUB_ROADMAP_ROLES.filter(role => roadmaps.has(role));
  const roleCard: TopicCard = {
    type: "topic", title: "Roadmap for a job role", badge: "By role", description: "Everything a role needs, in learning order — from basics to advanced.", chips: true,
    items: roles.map(role => ({ label: role, ask: `Roadmap to become ${/^[AEIOU]/.test(role) ? "an" : "a"} ${role}` })),
    actions: [{ label: "See all roles", ask: "Explore IT Roles", overview: "it-roles" }],
  };
  return [
    "**Roadmaps** — two ways to plan your learning. Follow a **learning track** (topics in the right order), or pick a **job role** and get its full roadmap.",
    "",
    cardsBlock([roleCard, ...trackCards]),
  ].join("\n");
}
export const INTERVIEW_HUB = "interview-prep";

/** The Career Atlas in the chat: roles, salaries and tech stack, one card each (the glossary lives in the Atlas page). */
export function buildCareerAtlas(skip?: (entry: QuestionEntry) => boolean): Promise<string> {
  return buildTopicList(
    ["it-roles", "it-careers", "tech-stack"],
    "**Career atlas** — a map of the IT industry. See what each job involves, what it pays in India, and which tools are used where. Pick a part to open:",
    skip,
  );
}

/** Popular target jobs offered on the interview hub; each opens that role's stack checklist. */
const HUB_ROLES = [
  "Full Stack Developer", "Frontend Developer", "Backend Developer", "DevOps Engineer", "Cloud Engineer",
  "Data Engineer", "Data Analyst", "AI / LLM Engineer", "Automation Test Engineer", "Mobile Developer",
];

/**
 * Interview prep hub: prepare for a target role (a checklist of its stacks, then key questions),
 * or practise one topic. `layers` are the picker groups from chat-interview, so both lists match.
 */
export async function buildInterviewHub(layers: Array<[string, string[]]>, hasRole: (name: string) => boolean): Promise<string> {
  const index = await loadQuestionIndex();
  const covered = new Set(index.entries.filter(entry => entry.kind === "question").flatMap(entry => entry.topics));
  const roles = HUB_ROLES.filter(hasRole);
  const cards: TopicCard[] = [];
  if (roles.length) {
    cards.push({
      type: "topic",
      title: "Prepare for a job role",
      description: "Pick your target job. You tick the stacks it needs, then get the key questions for each, in order.",
      chips: true,
      items: roles.map(role => ({ label: role, ask: `Interview prep: ${role}` })),
      actions: [{ label: "See all roles", ask: "Explore IT Roles", overview: "it-roles" }],
    });
  }
  for (const [layer, topics] of layers) {
    const here = topics.filter(topic => covered.has(topic));
    if (!here.length) continue;
    cards.push({
      type: "topic",
      title: layer === "HR round" ? "HR & behavioral round" : `${layer} topics`,
      description: null,
      chips: true,
      items: here.map(topic => ({ label: topicLabel(topic), ask: `${topicLabel(topic)} interview questions` })),
      actions: [],
    });
  }
  return [
    "**Interview prep** — model answers, key points and likely follow-ups from your notes.",
    "",
    "Two ways to start: pick the **job** you are applying for, or practise one **topic**. Ready to test yourself? Start a [mock interview](#ask:Mock%20interview).",
    "",
    cardsBlock(cards),
    "",
    "_Tip: answer each question out loud in 2–3 minutes: what it is → how it works → a real example → a trade-off._",
  ].join("\n");
}

// ---------- Outside resources ----------

const DOCS: Record<string, { name: string; url: string }> = {
  javascript: { name: "MDN JavaScript", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
  typescript: { name: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/" },
  html: { name: "MDN HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
  css: { name: "MDN CSS", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
  angular: { name: "Angular docs", url: "https://angular.dev/overview" },
  react: { name: "React docs", url: "https://react.dev/learn" },
  rxjs: { name: "RxJS docs", url: "https://rxjs.dev/guide/overview" },
  nodejs: { name: "Node.js docs", url: "https://nodejs.org/docs/latest/api/" },
  java: { name: "dev.java", url: "https://dev.java/learn/" },
  spring: { name: "Spring Boot docs", url: "https://docs.spring.io/spring-boot/index.html" },
  "spring-security": { name: "Spring Security docs", url: "https://docs.spring.io/spring-security/reference/index.html" },
  "spring-cloud": { name: "Spring Cloud", url: "https://spring.io/projects/spring-cloud" },
  "database/sql": { name: "PostgreSQL docs", url: "https://www.postgresql.org/docs/current/" },
  aws: { name: "AWS documentation", url: "https://docs.aws.amazon.com/" },
  "web-vitals": { name: "web.dev Web Vitals", url: "https://web.dev/articles/vitals" },
  "rest-api": { name: "MDN HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP" },
  messaging: { name: "Apache Kafka docs", url: "https://kafka.apache.org/documentation/" },
  dsa: { name: "Python Time Complexity (wiki)", url: "https://wiki.python.org/moin/TimeComplexity" },
  ai: { name: "Spring AI reference", url: "https://docs.spring.io/spring-ai/reference/" },
  "system-design": { name: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
  "design-patterns": { name: "Refactoring.Guru design patterns", url: "https://refactoring.guru/design-patterns" },
  testing: { name: "JUnit 5 user guide", url: "https://junit.org/junit5/docs/current/user-guide/" },
  git: { name: "Pro Git book", url: "https://git-scm.com/book/en/v2" },
  caching: { name: "Redis docs", url: "https://redis.io/docs/latest/" },
  networking: { name: "MDN: How the web works", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works" },
  behavioral: { name: "The STAR method (Indeed)", url: "https://www.indeed.com/career-advice/interviewing/how-to-use-the-star-interview-response-technique" },
  "linux": { name: "The Linux command line (linuxcommand.org)", url: "https://linuxcommand.org/tlcl.php" },
  "security": { name: "OWASP Top 10", url: "https://owasp.org/Top10/" },
  "observability": { name: "Google SRE book", url: "https://sre.google/sre-book/table-of-contents/" },
  "agile": { name: "The Scrum Guide", url: "https://scrumguides.org/scrum-guide.html" },
  "job-search": { name: "Tech Interview Handbook: resume", url: "https://www.techinterviewhandbook.org/resume/" },
  "data-engineering": { name: "Apache Spark documentation", url: "https://spark.apache.org/docs/latest/" },
  "python": { name: "Official Python tutorial", url: "https://docs.python.org/3/tutorial/" },
  "leadership": { name: "Staff Engineer: Leadership beyond the management track", url: "https://staffeng.com/guides/" },
  "terraform": { name: "Terraform documentation", url: "https://developer.hashicorp.com/terraform/docs" },
  salary: { name: "Income Tax Department e-filing portal", url: "https://www.incometax.gov.in/iec/foportal/" },
};

export const LEARN_MORE_HEADING = "**Learn more elsewhere**";

/** Question openers that carry no subject: "can you explain", "how does", "what is the"… */
const QUESTION_OPENER =
  /^(can you|could you|would you|please|explain|tell me about|show me|show|teach me|describe|what is|what are|what was|what's|whats|how does|how do i|how do|how is|how are|how can i|how can|how to|how|why does|why do|why is|why are|why|when should i|when should|when to|when|where does|where is|the|a|an)\s+/i;

/** "How does gRPC streaming work?" → "gRPC streaming"; "Can you explain how Kafka works?" → "Kafka". */
export function resourceQuery(message: string): string {
  let cleaned = trimEndChars(message.trim(), "?.! \t").trim();
  // Openers can stack ("can you explain how the…"), so strip until none is left.
  for (let previous = ""; previous !== cleaned; ) {
    previous = cleaned;
    cleaned = cleaned.replace(QUESTION_OPENER, "").trim();
  }
  cleaned = cleaned.replace(/\s+(work|works|working|internally|under the hood|in detail|in simple terms)$/i, "").trim();
  return cleaned.slice(0, 120);
}

/** Search links on trusted learning sites; never a guessed page. */
export function learningResources(message: string, topics: string[]): string {
  const query = resourceQuery(message) || message.trim().slice(0, 120);
  const q = encodeURIComponent(query);
  const docs = topics.map(topic => DOCS[topic]).find(Boolean);
  return [
    LEARN_MORE_HEADING,
    "",
    `- [YouTube videos on “${query}”](https://www.youtube.com/results?search_query=${q})`,
    `- [Udemy courses on “${query}”](https://www.udemy.com/courses/search/?q=${q})`,
    docs ? `- [${docs.name}](${docs.url}) (official documentation)` : `- [Search the official documentation (DevDocs)](https://devdocs.io/#q=${q})`,
  ].join("\n");
}

// ---------- Learning plans ----------

const TOPIC_BY_SLUG = new Map(Object.keys(TOPIC_LABELS).map(topic => [topicSlug(topic), topic]));

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

function addedNote(count: number): string {
  if (count === 0) return "";
  return count === 1 ? ", and one prerequisite was added" : `, and ${count} prerequisites were added`;
}

/** Why a topic sits where it does in the plan. */
function planStepReason(topic: string, picked: string[], ordered: string[]): string {
  if (!picked.includes(topic)) {
    const neededBy = ordered.filter(other => (PREREQUISITES[other] ?? []).includes(topic)).map(topicLabel);
    return `Prerequisite for ${neededBy.join(", ")} — skip it if you already know it.`;
  }
  const needs = (PREREQUISITES[topic] ?? []).filter(item => ordered.includes(item)).map(topicLabel);
  return needs.length ? `Builds on ${needs.join(" and ")}.` : "A starting point: no prerequisites.";
}

export function buildLearningPlan(plan: PlanRequest): string {
  const picked = plan.items.map(item => ({ ...item, topicId: item.topic ? TOPIC_BY_SLUG.get(item.topic) : undefined }));
  const topics = [...new Set(picked.flatMap(item => (item.topicId ? [item.topicId] : [])))];
  const others = picked.filter(item => !item.topicId);
  const name = plan.title.replace(/^Roadmap:\s*/i, "").replace(/ study path$/i, "");
  const lines: string[] = [`**Your learning plan${name ? ` for ${name}` : ""}**`, ""];

  if (topics.length) {
    const covered = new Set(Object.keys(PREREQUISITES));
    const all = withPrerequisites(topics, covered);
    const levels = topicLevels(all);
    const firstSeen = (topic: string) => {
      const at = topics.indexOf(topic);
      return at < 0 ? -1 : at;
    };
    const ordered = [...all].sort((a, b) => levels.get(a)! - levels.get(b)! || firstSeen(a) - firstSeen(b));
    const added = ordered.filter(topic => !topics.includes(topic));
    lines.push(`You picked ${plural(topics.length, "topic")}. Learn them in this order — each step builds on the ones before it${addedNote(added.length)}.`, "");
    ordered.forEach((topic, i) => {
      const why = planStepReason(topic, topics, ordered);
      const studyPath = `${topicLabel(topic)} study path`;
      lines.push(`${i + 1}. **${topicLabel(topic)}** — ${why} ${askLink("Open study path", studyPath)}`);
    });
    const firstPath = `${topicLabel(ordered[0])} study path`;
    lines.push("", `**Start with:** ${askLink(firstPath, firstPath)}`);
  }

  if (others.length) {
    const intro = topics.length
      ? "Then work through the items you picked, in this order:"
      : `You picked ${plural(others.length, "item")}. Work through them in this order — they follow the order of the study path, from basics to advanced:`;
    lines.push("", intro, "", ...others.map((item, i) => `${i + 1}. ${askLink(item.label, item.label)}`));
  }
  lines.push("", "_Order based on each topic's prerequisites. Tick different items and submit again to change the plan._");
  return lines.join("\n");
}
