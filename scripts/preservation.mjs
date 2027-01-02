import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { practiceEntries, companyQuestions, interviewSkills } from "../ai/runtime/dist/interview-skills.js";
import { conceptSources } from "../ai/runtime/dist/guide-library.js";

const hash = data => createHash("sha256").update(data).digest("hex");
const normalized = text => text.replace(/\r\n?/g, "\n").normalize("NFC");
export function fingerprint(items) {
  const rows = items.map(item => {
    assert.ok(item.id && item.question, "Missing ID or question");
    return [item.id, hash(normalized(JSON.stringify(item)))];
  }).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
  assert.equal(new Set(rows.map(([id]) => id)).size, rows.length, "Duplicate ID");
  return [rows.length, hash(JSON.stringify(rows))];
}
const groups = (items, key) => Object.fromEntries(Object.entries(Object.groupBy(items,key))
  .map(([category, rows]) => [category, fingerprint(rows)]));
const entries = JSON.parse(readFileSync("ai/knowledge-index/question-index.json","utf8")).entries;
const assets = {};
for (const root of ["interview","practice","knowledge","ai/web/seminars"]) {
  for (const file of readdirSync(root,{recursive:true,withFileTypes:true})) {
    if (!file.isFile()) continue;
    const path = (file.parentPath+"/"+file.name).replaceAll("\\","/");
    const data = readFileSync(path);
    assets[path] = hash(/\.(md|js|html|css|svg|txt|json|vtt)$/i.test(path) ? normalized(data.toString()) : data);
  }
}
const seminars = normalized(readFileSync("ai/web/seminars.js","utf8"));
const references = seminars.match(/const paths = (\[[\s\S]*?\n\]);/)[1];
const manifest = {
  version:1, indexed: fingerprint(entries), kinds:groups(entries,e=>e.kind),
  practice:fingerprint(practiceEntries), origins:groups(practiceEntries,e=>e.report?.company ?? e.official?.company ?? "Hub"),
  guides:fingerprint([...conceptSources.values()]), selection:hash(JSON.stringify([companyQuestions,interviewSkills])),
  assets:[Object.keys(assets).length,hash(JSON.stringify(Object.entries(assets).sort()))],
  references:[references.match(/\["[\w-]{11}",/g).length,hash(references)]
};
const fixture = new URL("./protected-v1.json", import.meta.url);
if (process.argv.includes("--capture")) writeFileSync(fixture, JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});
assert.deepEqual(manifest,JSON.parse(readFileSync(fixture,"utf8")));
console.log("Protected v1",Object.fromEntries(["indexed","practice","guides","assets","references"].map(k=>[k,manifest[k][0]])));
