/**
 * Serves the chat web app (ai/web) and the small read-only endpoints it needs:
 *   GET /                 the app
 *   GET /app/<file>       app scripts and styles
 *   GET /vendor/<name>    browser libraries from node_modules (fixed list)
 *   GET /catalog          topics, Atlas sections and role families for the sidebar
 *   GET /entry?id=...     one full source entry for the source viewer
 *   GET /atlas/<file>     the IT Roles & Terminology Atlas (incl. the Role Readiness Test); /atlas → /#atlas,
 *                         where the tutor shows it over the chat
 */
import { careerJobs } from "./career-jobs.js";
import type { IncomingMessage, ServerResponse } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { dirname, extname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { rewriteImages, visualUrl } from "./chat-evidence.js";
import { createAnswerModel } from "./answer-model.js";
import { interviewSkills, companyQuestions } from "./interview-skills.js";
import { isContextQuestion, loadQuestionIndex } from "./question-index.js";
import { REPOSITORY_ROOT } from "./question-indexer.js";
import { TOPIC_DESCRIPTIONS, TOPIC_LABELS } from "./topic-labels.js";
import { needsProfile } from "./profile-gate.js";
import { lessons, lessonQuestions, upgradeSections, fundamentalNotes } from "./lesson-search.js";
import { loadRevisionPage } from "./chat-revision.js";
import { guides, conceptSources } from "./guide-library.js";
import { interviewBank } from "./interview-bank.js";
import { interviewHelp } from "./chat-mock.js";
import { voiceAsset } from "./voice-assets.js";

const RUNTIME_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * GET /suggest?q=What is a clos → questions from the notes that start with the typed text
 * ("What is a closure?"), shortest first, for the composer's Tab-to-complete suggestion.
 */
async function completions(typed: string, profile: boolean, topic?: string): Promise<string[]> {
  const prefix = typed.trimStart().toLowerCase();
  if (prefix.trim().length < 2 || prefix.length > 200) return [];
  const { entries } = await loadQuestionIndex();
  const seen = new Set<string>();
  const found: string[] = [];
  for (const entry of entries) {
    if (topic && !entry.topics.includes(topic)) continue;
    const question = entry.question.trim();
    if (entry.kind === "roadmap" || isContextQuestion(entry) || question.length > 140 || !question.toLowerCase().startsWith(prefix) || seen.has(question)) continue;
    if (!profile && needsProfile(entry.source.path, question)) continue;
    seen.add(question);
    found.push(question);
  }
  const related = await lessonQuestions(prefix, profile, topic);
  const tools = topic ? [] : [...lessons.keys()].filter(name => name.startsWith(prefix) && name !== prefix).slice(0, 2);
  return [...new Set([...found.sort((a, b) => a.length - b.length), ...related, ...tools])].slice(0, 8);
}
const guideSkills: Record<string, string[]> = {
  "database/sql":["SQL"], spring:["Spring Boot"], ai:["AI","RAG"], "rest-api":["REST API"],
  devops:["DevOps","Docker","Kubernetes"], messaging:["Kafka"], testing:["Testing"],
  networking:["REST API"], security:["Spring Security","OAuth","JWT"],
  caching:["Redis"], "system-design":["System Design"], "data-engineering":["Data Engineering"],
  observability:["Observability"], terraform:["Terraform"], java:["Java"], angular:["Angular"],
  "web-architecture":["REST API"], javascript:["JavaScript"], react:["React"], aws:["AWS"],
};
const WEB_DIR = resolve(REPOSITORY_ROOT, "ai/web");
const ATLAS_DIR = resolve(REPOSITORY_ROOT, "IT_Roles_Terminology_Atlas");
export const ATLAS_HOME = "/#atlas";
const VENDOR: Record<string, string> = {
  "pdf.mjs": "pdfjs-dist/build/pdf.min.mjs",
  "pdf.worker.mjs": "pdfjs-dist/build/pdf.worker.min.mjs",
  "fflate.js": "fflate/esm/browser.js",
  "marked.js": "marked/lib/marked.esm.js",
  "purify.js": "dompurify/dist/purify.es.mjs",
  "highlight.js": "@highlightjs/cdn-assets/es/highlight.min.js",
  "mermaid.js": "mermaid/dist/mermaid.min.js",
};
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".onnx": "application/octet-stream",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".gif": "image/gif",
  ".webmanifest": "application/manifest+json",
};
/** Scripts only from this server; inline styles are needed by Mermaid's SVG output. */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join("; ");
/** The Atlas also reads live job and tech-news feeds from these public APIs, and opens inside the tutor page. */
const ATLAS_CSP = CSP.replace("connect-src 'self'", "connect-src 'self' https://www.arbeitnow.com https://remotive.com https://jobicy.com https://hn.algolia.com").replace("frame-ancestors 'none'", "frame-ancestors 'self'");

export { TOPIC_LABELS };
const ATLAS_TOPICS = ["roadmaps", "it-roles", "it-terminology", "tech-stack", "it-careers"];
/** Where "Sources" links point: the notes on GitHub (TUTOR_GITHUB_REPO = owner/name, TUTOR_GITHUB_BRANCH). */
const GITHUB_REPO = /^[\w.-]+\/[\w.-]+$/.test(process.env.TUTOR_GITHUB_REPO ?? "") ? process.env.TUTOR_GITHUB_REPO! : "sathsure/Tech-Mastery-Hub";
const GITHUB_BRANCH = /^[\w./-]+$/.test(process.env.TUTOR_GITHUB_BRANCH ?? "") ? process.env.TUTOR_GITHUB_BRANCH! : "main";

function sendFile(response: ServerResponse, status: number, body: Buffer | string, type: string, cache: string, csp = CSP): void {
  const headers: Record<string, string> = { "content-type": type, "cache-control": cache, "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" };
  if (type.startsWith("text/html")) headers["content-security-policy"] = csp;
  response.writeHead(status, headers);
  response.end(body);
}

function sendJson(response: ServerResponse, status: number, payload: unknown): void {
  sendFile(response, status, JSON.stringify(payload), "application/json; charset=utf-8", "no-cache");
}

/** Resolves the URL-encoded `name` inside `root`, or null when it is malformed or would leave it. */
function inside(root: string, encodedName: string): string | null {
  let name: string;
  try {
    name = decodeURIComponent(encodedName);
  } catch {
    return null;
  }
  const target = resolve(root, name);
  const path = relative(root, target);
  return !path || path.startsWith("..") || isAbsolute(path) ? null : target;
}

// Browsers use single byte ranges to seek in the short, locally hosted lesson.
async function sendFilm(response: ServerResponse, file: string, range?: string) {
  const {size} = await stat(file);
  response.setHeader("Accept-Ranges", "bytes");
  const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? "");
  const partial = match && (match[1] || match[2]);
  const start = !partial ? 0 : match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match?.[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    response.writeHead(416, { "Content-Range": `bytes */${size}` });
    return response.end();
  }
  if (partial) response.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
  response.setHeader("Content-Length", end - start + 1);
  response.writeHead(partial ? 206 : 200, {
    "content-type": "video/mp4", "cache-control": "no-cache",
    "x-content-type-options": "nosniff", "referrer-policy": "no-referrer"
  });
  // A seek or navigation cancels the stream and closes its file descriptor.
  await pipeline(createReadStream(file, {start, end}), response);
}

async function serveStatic(response: ServerResponse, file: string | null, cache: string, csp = CSP, range?: string): Promise<void> {
  const type = file ? TYPES[extname(file).toLowerCase()] : undefined;
  if (!file || !type) return sendJson(response, 404, { error: { code: "NOT_FOUND", message: "Not found." } });
  try {
    if (type === "video/mp4") await sendFilm(response, file, range);
    else sendFile(response, 200, await readFile(file), type, cache, csp);
  } catch {
    if (response.headersSent || response.destroyed) return;
    sendJson(response, 404, { error: { code: "NOT_FOUND", message: "Not found." } });
  }
}

export async function buildCatalog() {
  const index = await loadQuestionIndex();
  const counts = new Map<string, number>();
  const samples = new Map<string, string[]>();
  for (const entry of index.entries) {
    for (const topic of entry.topics) {
      counts.set(topic, (counts.get(topic) ?? 0) + 1);
      if (entry.kind === "question" && (samples.get(topic)?.length ?? 0) < 3) samples.set(topic, [...(samples.get(topic) ?? []), entry.question]);
    }
  }
  const families = new Map<string, string[]>();
  for (const entry of index.entries) {
    if (entry.kind !== "role") continue;
    const family = entry.section[1] ?? "Other";
    families.set(family, [...(families.get(family) ?? []), entry.question.replace(/^What does an? /, "").replace(/ do\?$/, "")]);
  }
  const topic = (id: string) => ({ id, label: TOPIC_LABELS[id] ?? id, description: TOPIC_DESCRIPTIONS[id] ?? null, count: counts.get(id) ?? 0, samples: samples.get(id) ?? [], guide: guides.has(id) });
  const model = createAnswerModel();
  return {
    answerMode: model ? "claude" : "repository",
    interviewSkills,
    companyQuestions,
    model: model?.model ?? null,
    github: `https://github.com/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/`,
    stats: {
      entries: index.stats.entries,
      questions: index.stats.questions + index.stats.followUps,
      roles: index.stats.roles,
      terms: index.stats.terms,
      codeBlocks: index.stats.codeBlocks,
      visuals: index.stats.visuals,
    },
    topics: [...counts.keys()].filter(id => !ATLAS_TOPICS.includes(id)).map(topic).sort((a, b) => b.count - a.count),
    atlas: ATLAS_TOPICS.filter(id => counts.has(id)).map(topic),
    roleFamilies: [...families.entries()].map(([family, roles]) => ({ family, roles })),
  };
}

async function entryPayload(id: string) {
  const lesson = conceptSources.get(id) ?? [...lessons.values()].find(item => item.id === id);
  if (lesson) return { ...lesson, prompt: null, parent: null, followUps: [] };
  const index = await loadQuestionIndex();
  const entry = index.entries.find(item => item.id === id);
  if (!entry) return null;
  return {
    id: entry.id,
    kind: entry.kind,
    question: entry.question,
    prompt: entry.prompt ? rewriteImages(entry.prompt, entry) : null,
    answer: rewriteImages(entry.answer, entry),
    section: entry.section,
    topics: entry.topics,
    relatedTopics: entry.relatedTopics ?? [],
    path: entry.source.path,
    startLine: entry.source.startLine,
    endLine: entry.source.endLine,
    visuals: entry.visuals.flatMap(visual => {
      const url = visualUrl(visual);
      return url ? [{ url, alt: visual.alt }] : [];
    }),
    parent: entry.parentId ? { id: entry.parentId, question: index.entries.find(item => item.id === entry.parentId)?.question ?? "" } : null,
    followUps: index.entries.filter(item => item.parentId === entry.id).map(item => ({ id: item.id, question: item.question })),
  };
}

/** Handles web-app routes; returns false when the request is not one of them. */
export async function handleWebRoute(request: IncomingMessage, response: ServerResponse): Promise<boolean> {
  if (request.method !== "GET") return false;
  const url = new URL(request.url ?? "/", "http://localhost");
  const path = url.pathname;
  if (["/sql/", "/sql/sql.css", "/sql/sql.js"].includes(path)) {
    const file = path === "/sql/" ? "SQL_MasterClass.html" : path.slice(5);
    await serveStatic(response, resolve(REPOSITORY_ROOT, "knowledge/masterclasses", file), "no-cache");
    return true;
  }
  if (path === "/" || path === "/index.html") {
    const view = url.searchParams.get("view");
    const workspace = view ? ["architecture", "concepts", "explorer", "brain"].includes(view)
      : !["q", "c", "topic", "book", "section", "note", "page", "step"].some(key => url.searchParams.has(key));
    await serveStatic(response, resolve(WEB_DIR, workspace ? (view==="concepts" && url.searchParams.has("scenario") ? "lab/index.html" : "studio/index.html") : "index.html"), "no-cache");
    return true;
  }
  if (path.startsWith("/app/")) {
    if (path === "/app/transcribe-worker.js") {
      response.setHeader("content-security-policy", "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'");
    }
    await serveStatic(response, inside(WEB_DIR, path.slice("/app/".length)), "no-cache", CSP, request.headers.range);
    return true;
  }
  if (path.startsWith("/speech/v1/")) {
    await serveStatic(response, voiceAsset(path.slice("/speech/v1/".length)), "public, max-age=31536000, immutable");
    return true;
  }
  if (path.startsWith("/vendor/")) {
    const target = VENDOR[path.slice("/vendor/".length)];
    await serveStatic(response, target ? resolve(RUNTIME_DIR, "node_modules", target) : null, "public, max-age=86400");
    return true;
  }
  if (path === "/atlas" || path === "/atlas/") {
    response.writeHead(302, { location: ATLAS_HOME, "cache-control": "no-cache" });
    response.end();
    return true;
  }
  if (path.startsWith("/atlas/")) {
    // Test files stay private; everything else is the static Atlas page and its scripts.
    // Checked after decoding, so "pay-tax.test%2Ejs" can't slip past.
    const resolved = inside(ATLAS_DIR, path.slice("/atlas/".length));
    const file = resolved && !/\.test\.js$/i.test(resolved) ? resolved : null;
    await serveStatic(response, file, "no-cache", ATLAS_CSP);
    return true;
  }
  if (path === "/career-jobs") {
    sendJson(response, 200, await careerJobs());
    return true;
  }
  if (path === "/catalog") {
    sendJson(response, 200, { data: await buildCatalog() });
    return true;
  }
  if (path === "/interview-help") {
    const guide = await interviewHelp(url.searchParams.get("id") ?? "");
    sendJson(response, guide ? 200 : 404, { data:guide });
    return true;
  }
  if (path === "/fundamentals") {
    sendJson(response, 200, {data:fundamentalNotes});
    return true;
  }
  if (path === "/guide") {
    const topic = url.searchParams.get("topic") ?? "";
    const guide=guides.get(topic);
    if (topic === "tools") {
      const tools = [...new Set(lessons.values())].filter(entry => entry.path.endsWith("/checkout-stack.md"))
        .map(entry => ({group:entry.section[0], name:entry.question, use:entry.answer}));
      sendJson(response, 200, {data:{tools}});
    } else if (guide && !guide.technical) {
      sendJson(response, 200, {data:{sheet:guide.sheet}});
    } else if (guide) {
      const kinds = ["vs", "traps", "snippets", "oneliners"] as const;
      const pages = await Promise.all(kinds.map(async kind => [kind, await loadRevisionPage(kind,topic)]));
      const changes = upgradeSections.get(topic + " before and after")?.map(item => ({name:item.question, text:item.answer}));
      const skills = guideSkills[topic] ?? [TOPIC_LABELS[topic]];
      const practice = interviewBank.filter(item => item.skills?.some(skill => skills.includes(skill)))
        .map(item => ({name:item.question, text:item.explanation ? item.explanation + (item.solution ? "\n\n\x60\x60\x60"+item.solution+"\n\x60\x60\x60" : "") : item.answer, report:item.report}));
      sendJson(response, 200, {data:{...Object.fromEntries(pages), sheet:guide.sheet, changes, practice}});
    } else sendJson(response, 404, {error:{message:"Unknown topic guide."}});
    return true;
  }
  if (path === "/suggest") {
    sendJson(response, 200, { data: await completions(url.searchParams.get("q") ?? "", url.searchParams.get("profile") === "1", url.searchParams.get("topic") || undefined) });
    return true;
  }
  if (path === "/entry") {
    const id = url.searchParams.get("id") ?? "";
    let payload = id.length > 0 && id.length <= 400 ? await entryPayload(id) : null;
    // Salary and work-abroad notes need the profile, as everywhere else.
    if (payload && url.searchParams.get("profile") !== "1" && needsProfile(payload.path, payload.question)) payload = null;
    sendJson(response, payload ? 200 : 404, payload ? { data: payload } : { error: { code: "NOT_FOUND", message: "Entry not found." } });
    return true;
  }
  return false;
}
