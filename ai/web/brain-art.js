import { groups } from "./brain-data.js";
import { roleOf } from "./brain-types.js";
import { services } from "./cloud-catalog.js";

const colors = ["#6544d6","#3275cf","#107c94","#008573","#36743e","#98611a","#bb5349",
                "#a63fb2","#7a55ca","#465cce","#1375b6","#108371","#a95376","#bf5e2b"];
export const color = id => colors[groups.get(id).index];
const safe = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const hemisphere = "M382 88 C381 25 306 6 259 43 C218 25 154 48 134 93 C78 96 45 145 55 198 C16 227 13 279 32 314 C3 357 22 411 53 430 C39 480 81 525 128 527 C140 571 203 595 246 573 C294 615 374 590 381 530 Z";
const centers = [[274,80],[195,155],[161,230],[153,305],[164,380],[201,455],[276,530]];
const point = (i) => {const [x,y]=centers[i%7];return [i<7?x:780-x,y];};
const start = (w,h,title)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="group" aria-label="${safe(title)}" font-family="Manrope, Segoe UI, sans-serif">`;
function select(type,id,description) {
  return `role="button" tabindex="0" data-${type}="${id}" aria-label="${safe(description)}"`;
}

export function brain(compact=false, interactive=false) {
  let out = start(780,compact?960:640,"Technology map. Choose a branch to explore its tools.");
  if (compact) out+='<g transform="scale(1,1.5)">';
  for (const side of [0,1]) {
    const hue=side?"#ab67bb":"#5269ce";
    out += `<g transform="${side?"translate(780 0) scale(-1 1)":""}" fill="none" stroke="${hue}" stroke-linecap="round">
      <path d="${hemisphere}" fill="${hue}" fill-opacity=".058" stroke-opacity=".54" stroke-width="2.4"/>
      <path d="M259 43Q236 61 232 85 M134 93Q181 90 184 124 M55 198Q83 177 124 190 M32 314Q57 287 91 286 M53 430Q93 443 121 429 M128 527Q157 509 163 485 M246 573Q222 542 233 521 M358 94C305 127 366 160 320 179S251 221 281 247S358 232 356 290S284 295 284 341S364 360 343 416S277 430 299 474" opacity=".2" stroke-width="3.5"/>
      <path d="M368 565Q360 602 388 631" opacity=".45" stroke-width="6"/></g>`;
  }
  // A separate circuit for each category. Dots are the actual items in that category.
  if (compact) out+='</g>';
  for (const g of groups.values()) {
    const i=g.index, [x,y]=point(i), sign=i<7?1:-1, end=390-13*sign;
    const cx=compact ? 390-sign*(i%7===0 || i%7===6 ? 193 : 212) : x;
    const cy=compact ? 113+(i%7)*115 : y;
    const hw=compact?151:93, hh=compact?39:21, center=compact?474:316;
    const hue=color(g.id), root=cx+sign*(hw-4);
    const wire=`M ${root} ${cy} C ${root+sign*30} ${cy} ${end-sign*34} ${center} ${end} ${center}`;
    // Draw on the actual connector so every pulse follows the responsive layout.
    const signal=interactive ? `<g class="brain-signal" aria-hidden="true" fill="none" stroke-linecap="round" style="--delay:-${((i*5)%14)*.38}s">
      <path d="${wire}" pathLength="100" stroke-width="4.5" stroke-dasharray="9 100" opacity=".35"/>
      <path d="${wire}" pathLength="100" stroke-width="12" stroke-dasharray=".1 109" opacity=".24"/>
      <path d="${wire}" pathLength="100" stroke-width="6" stroke-dasharray=".1 109"/>
    </g>` : "";
    out+=`<g class="brain-arm" style="--tone:${hue}">
      <path d="${wire}" fill="none" stroke="${hue}" opacity=".55" stroke-width="2.1"/>${signal}
      <g class="brain-hub" ${select("group",g.id,g.name+", "+g.items.length+" topics")}>
        <rect class="pocket" x="${cx-hw}" y="${cy-hh}" rx="15" width="${hw*2}" height="${hh*2}"/>
        <text text-anchor="middle" x="${cx}" y="${cy+(compact?10:5.5)}" font-size="${compact?30:16.5}" font-weight="750">${safe(g.name)}</text>
      </g>`;
    // Provider services open one level down, where they can be read by job.
    const items=g.items.filter(item=>!services.has(item.id));
    items.forEach((item,k)=>{
      const n=Math.ceil(items.length/2), top=k<n, slots=top?n:items.length-n;
      const x=cx+(k%n-(slots-1)/2)*(compact?32:20);
      const y=cy+(top?-1:1)*(hh+10);
      out+=`<g class="brain-dot" data-tool="${item.id}" aria-hidden="true"><title>${safe(item.name)} · ${safe(roleOf(item.id).kind)} · ${safe(roleOf(item.id).role)}</title>
        <path d="M ${x} ${y} V ${cy+(top?-hh:hh)}" stroke="${hue}" opacity=".48" stroke-width="1.6"/>
        <circle cx="${x}" cy="${y}" r="9" fill="transparent"/><circle cx="${x}" cy="${y}" r="4" fill="${hue}"/></g>`;
    });
    out+="</g>";
  }
  out+=`<g class="brain-core" transform="translate(0 ${compact?158:0})"><circle cx="390" cy="316" r="34" fill="#6254d6" opacity=".15"/>
    <circle cx="390" cy="316" r="25" fill="#6554d7"/>
    <path d="M380 309L400 309L390 325Z" stroke="white" stroke-width="1.7" fill="none"/>
    <g fill="white"><circle cx="380" cy="309" r="4"/><circle cx="400" cy="309" r="4"/><circle cx="390" cy="325" r="4"/></g>
    </g></svg>`;
  return out;
}
