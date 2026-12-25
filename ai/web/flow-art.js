// Small inline drawings share a palette with the connecting paths. Each one
// has a single moving detail, so the active part of the diagram is easy to find.
const windowFrame = '<rect x="8" y="9" width="64" height="48" rx="7" class="ink"/><path d="M8 21H72"/><path d="M15 15h1m5 0h1m5 0h1" stroke-width="3"/>';
const plate = '<path d="M8 19 40 4 72 19 40 34Z" class="lid"/><path d="M8 19v7l32 15v-7Z" class="ink"/><path d="M72 19v7L40 41v-7Z" class="side"/>';
const art = {
  clock: '<circle cx="40" cy="34" r="27" class="ink"/><path d="M40 12v4m22 18h-4M40 56v-4M18 34h4M40 21v13l13 7" stroke-width="3"/>',
  browser: windowFrame + '<path d="M16 30h26M16 36h18"/><rect x="16" y="43" width="23" height="6" rx="2" class="solid"/><path class="cursor" d="m48 33 1 23 6-6 6 11 5-3-6-10 9-2Z"/>',
  code: windowFrame + '<path d="m29 31-9 8 9 8m22-16 9 8-9 8M44 28l-8 22" stroke-width="3"/>',
  terminal: windowFrame + '<path d="m18 31 9 8-9 8" stroke-width="3"/><path class="signal" d="M34 47H51" stroke-width="3"/>',
  gateway: '<path d="M3 34h19M58 21H70M58 47H70M65 16l5 5-5 5m0 16 5 5-5 5"/><path class="ink" d="M40 4 62 17v33L40 63 18 50V17Z"/><path d="M25 34h7q8 0 8-8t10-5M32 34q8 0 8 8t10 5"/><circle class="signal" cx="50" cy="21" r="4"/><circle class="signal" cx="50" cy="47" r="4"/>',
  server: [4,24,44].map(y=>`<g transform="translate(0 ${y})"><rect x="12" y="2" width="56" height="16" rx="4" class="ink"/><path d="M21 10h14"/><circle class="signal" cx="58" cy="10" r="2"/><circle cx="50" cy="10" r="2" class="solid"/></g>`).join(""),
  database: '<path d="M14 15v36a26 10 0 0 0 52 0V15Z" class="ink"/><ellipse class="lid" cx="40" cy="15" rx="26" ry="10"/><path d="M14 27a26 10 0 0 0 52 0M14 39a26 10 0 0 0 52 0"/><path class="signal" d="M54 30h1m-1 12h1m-1 12h1" stroke-width="3"/>',
  mail: '<path d="m9 28 31-23 31 23v29H9Z" class="ink"/><g class="lift"><rect class="side" x="19" y="12" width="42" height="39" rx="3"/><path d="M27 21h25M27 28h18"/></g><path d="m9 28 31 18 31-18v31H9Z" class="ink"/><path class="lid" d="m9 59 31-19 31 19Z"/>',
  file: '<path class="ink" d="M18 5h30l15 15v42H18Z"/><path d="M48 5v15h15" class="lid"/><path d="M27 28h24m-24 8h20m-20 8h26"/><path d="M28 52h13" stroke-width="3" class="signal"/>',
  cpu: '<path d="M24 3v61m11-61v61m11-61v61m11-61v61M9 17h62M9 28h62M9 39h62M9 50h62"/><rect x="17" y="10" width="46" height="47" rx="6" class="ink"/><rect x="25" y="18" width="30" height="31" rx="4" class="lid"/><path class="signal" d="M35 29h10v10H35Z"/>',
  check: '<circle cx="40" cy="34" r="27" class="ink"/><circle cx="40" cy="34" r="20" class="side"/><path class="tick" d="m29 34 7 8 15-17" stroke-width="4"/>',
  stack: `<g transform="translate(0 22)">${plate}</g><g transform="translate(0 11)">${plate}</g><g class="lift">${plate}</g>`,
  queue: '<path d="M6 15h68M6 53h68"/>'+[8,31,54].map(x=>`<rect class="ink" x="${x}" y="21" width="18" height="26" rx="4"/><path d="M${x+6} 29h6m-6 6h4"/>`).join(""),
  graph: '<path d="M9 60h62"/><rect x="16" y="39" width="11" height="16" rx="2" class="ink"/><rect x="35" y="31" width="11" height="24" rx="2" class="side"/><rect x="54" y="20" width="11" height="35" rx="2" class="lid"/><path class="tick" d="m13 27 14-8 10 2L60 5m-9 0h9v9" stroke-width="2.5"/>',
  cube: '<path class="lid" d="M40 3 68 18 40 34 12 18Z"/><path class="ink" d="M12 18 40 34v30L12 48Z"/><path class="side" d="M68 18 40 34v30l28-16Z"/><path d="M26 11 54 26v11M20 42l11 6"/>',
  branch: '<path d="M40 15v12M16 51V34q0-7 7-7h34q7 0 7 7v17M40 26v25"/><rect x="28" y="2" width="24" height="16" rx="5" class="lid"/>'+[6,30,54].map(x=>`<rect x="${x}" y="44" width="20" height="19" rx="5" class="ink"/>`).join(""),
};

export function flowArt(name) {
  const drawing = art[name] || `<circle class="ink" cx="40" cy="34" r="28"/><use href="#i-${name}" x="22" y="16" width="36" height="36"/>`;
  return `<svg viewBox="0 0 80 68" class="flow-art" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing}</svg>`;
}
