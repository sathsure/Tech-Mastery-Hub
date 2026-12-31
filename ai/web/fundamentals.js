import {icon} from "./render.js";
import {fetchFundamentals} from "./api.js";
let cache;
export async function offerAnimation(body, source) {
  if (source?.path!=="knowledge/guide-notes/fundamentals.md") return;
  try {
    cache ??= await fetchFundamentals();
    const note=cache.find(n=>n.question===source.question);
    if (!body.isConnected || !note || body.querySelector("[data-fundamental]")) return;
    const button=document.createElement("button");
    button.type="button";
    button.className="ghost-btn";
    button.dataset.page="fundamentals";
    button.dataset.fundamental=note.id;
    button.innerHTML=icon("play")+" See the workflow";
    body.querySelector("p")?.after(button);
  } catch {
    // A cached tutor answer remains readable when the visual library is unavailable.
  }
}

