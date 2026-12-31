// Build ai/runtime first. Simulate four public boards without network access.
import assert from "node:assert/strict";
import {careerJobs} from "../ai/runtime/dist/career-jobs.js";
const original=globalThis.fetch;
const clock=Date.now;
let now=clock(),calls=0,fail=false;
Date.now=()=>now;
globalThis.fetch=async url=>{
  calls++;
  const board=new URL(url).pathname.split("/")[3];
  if(fail || board==="okta")return new Response(null,{status:503});
  const posting={
    location:{name:"Bengaluru, India"},title:"JavaScript engineer",
    absolute_url:"https://job-boards.greenhouse.io/"+board+"/jobs/123",updated_at:"2026-01-01",
    content:'&lt;div class=&quot;content-intro&quot;&gt;AWS&lt;/div&gt;TypeScript C++ React.js&lt;div class=&quot;content-conclusion&quot;&gt;Machine learning&lt;/div&gt;'
  };
  return Response.json({jobs:[posting,posting,{...posting,absolute_url:"https://example.com/job"},
    {...posting,location:{name:"Austin, Texas"},absolute_url:posting.absolute_url+"4"}]});
};
try{
  const [first,second]=await Promise.all([careerJobs(),careerJobs()]);
  assert.equal(calls,4);
  assert.equal(first,second);
  assert.equal(first.jobs.length,3);
  assert.equal(first.sources.filter(s=>s.failed).length,1);
  assert.deepEqual(first.jobs[0].tags,["JavaScript","TypeScript","React","C++"]);
  await careerJobs();
  assert.equal(calls,4);
  now+=3600001;
  fail=true;
  const cached=await careerJobs();
  assert.equal(cached.jobs.length,3);
  assert.ok(cached.sources.every(s=>s.failed));
  now+=86400001;
  const expired=await careerJobs();
  assert.equal(expired.jobs.length,0);
  assert.ok(expired.sources.every(s=>s.time===null));
  console.log("Passed job source filtering, boilerplate removal, skill extraction, deduplication, parallel refresh and cache expiry.");
}finally{globalThis.fetch=original;Date.now=clock;}
