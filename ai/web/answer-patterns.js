import { escapeHtml as esc, icon } from "./render.js";

// Cues help the candidate plan a response. Reference solutions stay in
// the scored review, even for a coding or a company-specific question.
const star = [
  ["users","Situation","What happened, and who was affected? Set the scene in one sentence."],
  ["target","Task","What were you personally responsible for? Name the goal or constraint."],
  ["zap","Action","What did you do first, what choice did you make, and why?"],
  ["trend","Result","What changed? Use a result you can verify and one lesson you took away."]
];
const introduction = [
  ["user","Present","What are you doing now? Give a one-sentence introduction that fits the role."],
  ["briefcase","Experience","Choose one example of work, study or volunteering that shows a relevant strength."],
  ["target","Next step","Which part of this role would let you use that strength and grow?"]
];
const coding = [
  ["list","Inputs","Clarify the input size and expected output. Walk through one small case."],
  ["branch","Approach","Which data structure helps? Explain the work it saves."],
  ["code","Code","Write the smallest clear solution. Explain what stays true as each step runs."],
  ["flask","Test","Trace the example, then try a boundary case. State time and space costs."]
];
const compare = [
  ["layers","Common goal","What problem can both choices help with?"],
  ["swap","Difference","Which behavior changes the outcome? Compare both using the same example."],
  ["target","Choice","Which option would you choose here? Name one condition that would change your choice."]
];
const diagnosis = [
  ["gauge","Symptom","What should have happened? What did the user actually see?"],
  ["search","Evidence","Which log, trace or small test would tell you where the problem started?"],
  ["check","Verify","Explain a fix and how you would repeat the original test to check it worked."]
];
const design = [
  ["target","Goal","Who is using this, and what must work even when it gets busy?"],
  ["route","Flow","Trace one request through the components. Say which part owns the data."],
  ["alert","Failure","What happens if a step is slow or fails halfway through?"],
  ["swap","Trade-off","Explain the cost of your design and when you would change it."]
];
const concept = [
  ["book","Meaning","Explain the idea in everyday words. What problem does it solve?"],
  ["route","Example","Pick one concrete input. Walk through the action and the result."],
  ["sparkles","Insight","When would you use it, and what is one mistake to watch for?"]
];

function choose(question, isCoding) {
  if (isCoding) return coding;
  if (/\b(tell me about yourself|introduce yourself|walk me through your r[eé]sum[eé])\b/i.test(question)) return introduction;
  if (/\b(tell me about (?:a |an |your (?:most |last |biggest ))|describe a (?:time|situation|challenge|conflict)|give (?:me )?an example of (?:when|a time)|how did you|a time (?:when|you))\b/i.test(question)) return star;
  if (/\b(system design|design (?:a|an) |how would you (?:design|build|scale|stream)|how would you architect)\b/i.test(question)) return design;
  if (/\b(compare|differ|difference|differentiate|vs|versus|which (?:one|would you choose))\b/i.test(question)) return compare;
  if (/\b(timeout|slow|slower|investigate|failing|diagnose|debug|troubleshoot|crash|stuck|suddenly)\b/i.test(question)) return diagnosis;
  return concept;
}

export function answerPattern(question, isCoding) {
  const cues = choose(question, isCoding);
  const panel = document.createElement("div");
  panel.className = "answer-pattern";
  panel.innerHTML = `<div role="group" aria-label="${cues===star?"STAR method":"Answer outline"}">
    ${cues.map(([symbol,title],i)=>`<button type="button" aria-pressed="${i===0}">${icon(symbol)}${esc(title)}</button>`).join(icon("arrow"))}
    </div><p class="pattern-cue" role="status">${esc(cues[0][2])}</p>`;
  const buttons=panel.querySelectorAll("button");
  for (const [index,button] of buttons.entries()) {
    button.onclick=()=>{
      for (const item of buttons) item.setAttribute("aria-pressed",String(item===button));
      panel.querySelector(".pattern-cue").textContent=cues[index][2];
    };
  }
  return panel;
}
