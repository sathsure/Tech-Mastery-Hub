import assert from "node:assert/strict";
import { tools } from "../ai/web/brain-data.js";
import { classifySkills, skillId } from "../ai/web/skill-profile.js";

for(const t of tools.values()) assert.equal(skillId(t.name),t.id);
const stack=classifySkills(["Java","Spring Boot","Angular"]);
for(const id of ["ts","js","html","css"]) assert.equal(stack.get(id).key,"related");
for(const id of ["micro","docker","k8s"]) assert.equal(stack.get(id).key,"recommended");
for(const id of ["react","vue"]) assert.equal(stack.get(id).key,"alternative");
assert.equal(classifySkills(["Angular","React"]).get("react").key,"known");
assert.equal(classifySkills(["AWS"]).get("eks").key,"related");
assert.equal(classifySkills(["Amazon S3"]).get("azblob").key,"alternative");
assert.equal(classifySkills(["Kubernetes"]).get("helm").key,"recommended");
assert.equal(classifySkills(["AWS EC2"]).get("aws").key,"related");
