export const guideId = topic => topic === "database/sql" ? "sql" : topic;
export function guideTopic(page, catalog) {
  if (page === "tools") return {id:"tools", label:"Tool examples"};
  if (page === "map") return {id:"map", label:"How apps connect"};
  return catalog.topics.find(t => t.guide && guideId(t.id) === page);
}

export function blocks(markdown) {
  if (!markdown) return [];
  const lines = markdown.split("\n");
  const level = lines.some(line=>line.startsWith("## ")) ? "## " : "### ";
  const rows = [];
  let fenced = false;
  for (const line of lines) {
    if (/^```|^~~~/.test(line)) fenced = !fenced;
    if (!fenced && line.startsWith(level)) {
      rows.push({name:line.slice(level.length).replace(/^\d+\.\s*/,"").replace(/[`*]/g,""), text:""});
    } else if (rows.length) rows.at(-1).text += line + "\n";
  }
  return rows.length ? rows.filter(row=>row.text.trim()) : [{name:"Read the notes", text:markdown.replace(/^# .*\n/,"")}];
}

