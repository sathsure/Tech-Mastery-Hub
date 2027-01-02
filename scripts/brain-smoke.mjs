import assert from "node:assert/strict";
import { tools, groups, links } from "../ai/web/brain-data.js";
import { changes, choices, distinctions, exampleBetween, journeys, route, relation } from "../ai/web/brain-links.js";
import { roleOf } from "../ai/web/brain-types.js";
import { historyItems } from "../ai/web/brain-history.js";

assert.deepEqual(exampleBetween("jdbc","jpa").ids,["jpa","hibernate","jdbc"]);
assert.deepEqual(exampleBetween("docker","k8s").ids,["docker","oci","registry","k8s"]);
for (const t of tools.values()) {
  assert.ok(t.job && t.inside && t.name && groups.has(t.group),t.id);
  assert.ok(roleOf(t.id)?.role && roleOf(t.id)?.symbol,t.id);
  const path = route("java",t.id);
  assert.equal(path.at(-1), t.id, "Disconnected topic "+t.id);
  path.slice(1).forEach((id,i)=>assert.ok(relation(path[i],id)));
}
for(const link of links) assert.ok(link.verb && link.from!==link.to);
for(const choice of choices) assert.ok(choice.ids.every(id=>tools.get(id).peers.includes(choice)));
for(const id of Object.keys(distinctions)) assert.ok(tools.has(id),id);
for(const [from,to,,url] of changes) assert.ok(tools.has(from)&&tools.has(to)&&url.startsWith("https://"));
for(const [label,ids,notes] of journeys) {
  assert.ok(ids.every(id=>tools.has(id)),label);
  assert.equal(ids.length,notes.length+1,label);
}
for (const [index,event] of historyItems.entries()) {
  assert.ok(tools.has(event.id)&&event.source.startsWith("https://")&&event.label);
  if(index) assert.ok(historyItems[index-1].year<=event.year);
}
console.log(`Connected ${tools.size} topics, ${links.length} links, ${choices.length} comparisons and ${historyItems.length} dated events.`);
