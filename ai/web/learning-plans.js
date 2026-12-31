import { escapeHtml, icon } from "./render.js";

const KEY = "tmh.learning-plans.v1";

function readPlans() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { plans: [], error: "" };
    const plans = JSON.parse(raw);
    if (!Array.isArray(plans) || plans.some(plan =>
      !plan || typeof plan.id !== "string" || typeof plan.title !== "string" || !Array.isArray(plan.items) ||
      plan.items.some(item => !item || typeof item.label !== "string" || typeof item.done !== "boolean")
    )) throw new Error("Saved learning plans have an unexpected format.");
    return { plans, error: "" };
  } catch {
    return { plans: [], error: "Saved plans could not be read from this browser. You can still create a new plan." };
  }
}

function writePlans(plans) {
  localStorage.setItem(KEY, JSON.stringify(plans));
}

function newId() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
}

export function saveLearningPlan(title, items) {
  const cleanItems = items.filter(item => item.label.trim()).map(item => ({
    label: item.label.trim().slice(0, 200),
    ...(item.topic ? { topic: item.topic } : {}),
    done: false,
  }));
  if (!cleanItems.length) throw new Error("Select at least one topic first.");
  const current = readPlans();
  if (current.error) throw new Error(current.error);
  const plan = { id: newId(), title: title.trim().slice(0, 200) || "Learning plan", createdAt: Date.now(), items: cleanItems };
  writePlans([plan, ...current.plans]);
  return plan;
}

export function setPlanItemDone(planId, itemIndex, done) {
  const current = readPlans();
  if (current.error) throw new Error(current.error);
  const plans = current.plans.map(plan => plan.id !== planId ? plan : {
    ...plan,
    items: plan.items.map((item, index) => index === itemIndex ? { ...item, done } : item),
  });
  if (!plans.some(plan => plan.id === planId)) throw new Error("That learning plan is no longer available.");
  writePlans(plans);
}

export function learningPlansPage() {
  const { plans, error } = readPlans();
  const cards = plans.map(plan => {
    const completed = plan.items.filter(item => item.done).length;
    return `<article class="learning-plan-card" data-plan="${escapeHtml(plan.id)}">
      <header><div><h3>${escapeHtml(plan.title)}</h3><p>${completed} of ${plan.items.length} steps complete</p></div>
        <progress aria-label="${escapeHtml(plan.title)} progress" value="${completed}" max="${plan.items.length}"></progress></header>
      <ul>${plan.items.map((item, index) => `<li><label><input type="checkbox" data-plan-id="${escapeHtml(plan.id)}" data-plan-item="${index}" ${item.done ? "checked" : ""}><span>${escapeHtml(item.label)}</span></label></li>`).join("")}</ul>
    </article>`;
  }).join("");
  return `<header class="coach-intro"><h2>My learning plans</h2><p>Plans are saved only in this browser. Check off each step as you complete it.</p></header>
    <section class="learning-plans" aria-live="polite">
      ${error ? `<p role="status">${escapeHtml(error)}</p>` : plans.length ? cards : `<p>No saved plans yet. Build one from a learning checklist in the tutor.</p>`}
    </section>`;
}

export function mountLearningPlans(thread) {
  thread.addEventListener("change", event => {
    const input = event.target.closest("input[data-plan-id][data-plan-item]");
    if (!input) return;
    try {
      setPlanItemDone(input.dataset.planId, Number(input.dataset.planItem), input.checked);
      const card = input.closest(".learning-plan-card");
      const items = card.querySelectorAll('input[type="checkbox"]');
      const completed = [...items].filter(item => item.checked).length;
      card.querySelector("header p").textContent = `${completed} of ${items.length} steps complete`;
      card.querySelector("progress").value = completed;
    } catch (error) {
      input.checked = !input.checked;
      thread.querySelector(".learning-plans").setAttribute("role", "alert");
      thread.querySelector(".learning-plans").textContent = error instanceof Error ? error.message : "Could not save your plan progress.";
    }
  });
}
