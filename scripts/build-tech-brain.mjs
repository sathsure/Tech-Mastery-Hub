// Regenerate the self-contained vector reference after changing the map data.
import { writeFile } from "node:fs/promises";
import { tools, groups, links } from "../ai/web/brain-data.js";
import { providers, services, servicesFor } from "../ai/web/cloud-catalog.js";
import { brain, color } from "../ai/web/brain-art.js";
import { roleOf, linkType } from "../ai/web/brain-types.js";
import "../ai/web/brain-links.js"; // Populate the peer comparisons used in each title.
import { forTool } from "../ai/web/brain-history.js";

const escape = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const ink="#1b2341", secondary="#485679", accent="#5943c4";
function label(x,y,value,size=23,weight=400,fill=ink) {
  return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}">${escape(value)}</text>`;
}
const edgeColors={definition:"#7140ba",implementation:"#265ea8",history:"#895313",use:"#167772"};
const rowHeight=55, width=2560, mid=width/2, panel=1160;
const regions=[...groups.values()].map(g=>({...g,items:g.items.filter(t=>!services.has(t.id))}));
for (const [id,[name]] of providers) {
  regions.push({id:"cloud",name:name+" services",description:tools.get(id).job,items:servicesFor(id).map(key=>tools.get(key))});
}
const half=Math.ceil(regions.length/2);
let y=816, grid="";
for(let i=0;i<half;i++) {
  const pair = [regions[i],regions[i+half]].filter(Boolean);
  const height = Math.max(...pair.map(g=>g.items.length))*rowHeight+142;
  for(const group of pair) {
    const left=group===pair[0];
    const x=left?70:mid+50;
    const hue=color(group.id);
    grid+=`<path d="M${mid} ${y+51}h${left?"-":""}50" stroke="${hue}" stroke-width="4"/>
      <circle cx="${mid}" cy="${y+51}" r="8" fill="${accent}"/>
      <g transform="translate(${x} ${y})">
      <rect width="${panel}" height="${height}" rx="30" fill="white" stroke="#dce1ef" stroke-width="2"/>
      <rect x="28" y="30" width="9" height="40" rx="4" fill="${hue}"/>
      ${label(58,60,group.name,35,700,hue)}
      ${label(58,99,group.description,24,400,secondary)}
      <path d="M39 145v${(group.items.length-1)*rowHeight}" stroke="${hue}" stroke-width="2" opacity=".36"/>`;
    group.items.forEach((t,k)=>{
      const edge=t.connections.find(e=>e.from===t.id);
      const other=tools.get(edge.to);
      const date=forTool(t.id)[0];
      const top=145+k*rowHeight;
      const hueLink=edgeColors[linkType(edge.verb)];
      const kind=roleOf(t.id), dest=roleOf(other.id);
      const details = [kind.kind+" · "+kind.role, t.job, t.inside, date && date.year+" · "+date.label,
        ...t.connections.map(e=>tools.get(e.from).name+" "+e.verb+" "+tools.get(e.to).name),
        ...t.peers.map(p=>p.job+" · "+p.ids.map(id=>tools.get(id).name).join(", ")+". "+p.note)].filter(Boolean);
      grid+=`<g data-entry="${t.id}" transform="translate(0 ${top})"><title>${escape(details.join("\n"))}</title>
        <circle cx="39" r="6" fill="${hue}"/>
        ${k%2?'<rect x="57" width="1078" height="54" y="-27" rx="8" fill="#f6f8fc"/>':""}
        ${label(68,7,date?.year||"–",21,500,secondary)}
        ${label(148,-2,t.name,Math.min(23,Math.floor(491/t.name.length)),700)}
        ${label(148,18,kind.kind+" · "+kind.role,16,600,kind.color)}
        <g data-link="${linkType(edge.verb)}">
          <text x="585" y="-2" text-anchor="middle" fill="${hueLink}" font-weight="600" font-size="${Math.min(20,Math.floor(510/edge.verb.length))}">${escape(edge.verb)}</text>
          <circle cx="433" cy="11" r="4" fill="${hueLink}"/>
          <path d="M433 11H735" stroke="${hueLink}" stroke-width="2.6"/>
          <path d="M729 4l13 7-13 7Z" fill="${hueLink}"/>
        </g>
        ${label(768,-2,other.name,Math.min(23,Math.floor(567/other.name.length)),700)}
        ${label(768,18,dest.kind+" · "+dest.role,16,600,dest.color)}
        </g>`;
    });
    grid+="</g>";
  }
  y+=height+34;
}
const diagram=brain().replace("<svg ", '<svg x="1495" y="8" width="965" height="798" ')
  .replaceAll('role="button" tabindex="0" ', "").replace('role="group"', 'role="img"')
  .replace('Technology map. Choose a branch to explore its tools.',"Technology branches");
const height=y+96;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="poster-title">
<title id="poster-title">Tech brain · ${tools.size} tools and concepts, with an example connection for each</title>
<style>
  svg:root { width:100%;height:auto;display:block }
  text { font-family: 'Segoe UI',Arial,sans-serif }
  .pocket { fill:white;stroke:var(--tone);stroke-width:1.6 }
  .brain-hub text { fill:${ink} }
  [data-entry]:hover text { fill:#4a38bc }
</style>
<rect width="100%" height="100%" fill="#f4f6fd"/>
${label(80,105,"TECH MASTERY HUB     /     VISUAL REFERENCE",27,700,accent)}
${label(76,222,"Tech brain",104,750)}
${label(80,288,tools.size+" topics    ·    "+groups.size+" branches    ·    "+links.length+" links in the interactive map",36,500,secondary)}
<rect x="74" y="349" width="1336" height="391" rx="32" fill="#202742"/>
${label(118,412,"Follow an order",32,700,"#d0c7ff")}
${label(118,462,"Angular  →  HTTP  →  Spring MVC  →  Hibernate  →  JDBC  →  MariaDB",35,600,"white")}
${label(118,516,"The browser sends a request. A controller calls the order service.",29,400,"#e2e7f9")}
${label(118,559,"Hibernate maps the order to a row. A JDBC driver sends SQL to the database.",29,400,"#e2e7f9")}
<path d="M118 597H1368" stroke="#465173" stroke-width="2"/>
${label(118,650,"Similar jobs",27,700,"#87e1da")}
${label(374,650,"Angular, React and Vue can each build this screen.",27,500,"white")}
${label(118,697,"Different jobs",27,700,"#87e1da")}
${label(374,697,"JPA defines the mapping rules. Hibernate implements them.",27,500,"white")}
${diagram}
<path d="M${mid} 818V${y-34}" stroke="#cbc7ef" stroke-width="5" stroke-linecap="round"/>
${grid}
${label(74,y+42,"Dates show the earliest recorded event for the topic on the left. A dash means no date is listed. Open Timeline for sources.",27,500,secondary)}
</svg>\n`;
await writeFile(new URL("../ai/web/tech-brain.svg",import.meta.url),svg.replace(/[ \t]+$/gm,""));
console.log(`Wrote ${width} × ${height} SVG with ${tools.size} topics.`);
