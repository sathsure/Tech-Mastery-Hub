import {byId} from './shell.js';

export function drawWires(cfg,exec,state,getNodePos,openWiretap) {
  let animPaths=[];
  const svgMain = byId('svgMainPaths');
  const svgErr = byId('svgErrorPaths');
  const svgDorm = byId('svgDormantPaths');
  const svgObs = byId('svgObsPaths');
  const edgesLayer = byId('edgesLayer');
  svgMain.innerHTML = ''; svgErr.innerHTML = ''; svgDorm.innerHTML = ''; svgObs.innerHTML = ''; edgesLayer.innerHTML = '';
  

  const posMap = {};
  [...cfg.nodes, ...cfg.obsNodes].forEach(n => posMap[n.id] = getNodePos(n));

  const w = 190, h = 72;

  function makeCurve(p1, p2, isReturn) {
    if (isReturn) {
      const dropY = Math.max(525,p1.y+h+70,p2.y+h+70);
      if(p1===p2) return {d:`M ${p1.x+155} ${p1.y+h} c 130 170,-160 170,-80 0`,mx:p1.x+144,my:p1.y+200};
      const sx = p1.x + w / 2, sy = p1.y + h;
      const tx = p2.x + w / 2, ty = p2.y + h;
      return { d: `M ${sx} ${sy} C ${sx} ${dropY}, ${tx} ${dropY}, ${tx} ${ty}`, mx: (sx + tx) / 2, my: (sy+ty+6*dropY)/8 };
    }
    if(Math.abs(p1.x-p2.x)<w){
      const sx=p1.x+w/2,tx=p2.x+w/2,sy=p1.y+(p2.y>p1.y?h:0),ty=p2.y+(p2.y>p1.y?0:h);
      return {d:`M ${sx} ${sy} L ${tx} ${ty}`,mx:(sx+tx)/2,my:(sy+ty)/2};
    }
    const sx=p1.x+(p1.x<p2.x?w:0),sy=p1.y+h/2;
    const tx=p2.x+(p1.x<p2.x?0:w),ty=p2.y+h/2;
    const cx = (sx + tx) / 2;
    return { d: `M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${tx} ${ty}`, mx: cx, my: (sy + ty) / 2 };
  }

  // 1. Dormant / Fallback / Background Sync Edges (No active packets!)
  exec.dormantEdges.forEach(e => {
    const p1 = posMap[e.from], p2 = posMap[e.to];
    if (!p1 || !p2) return;
    const { d, mx, my } = makeCurve(p1, p2, false);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d); path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#64748B'); path.setAttribute('stroke-opacity', '0.40');
    path.setAttribute('stroke-width', '1.5'); path.setAttribute('stroke-dasharray', '5 5');
    path.setAttribute('marker-end', 'url(#arrDormant)');
    svgDorm.appendChild(path);

    const badge = document.createElement('button');
    badge.className = 'edge-badge is-dormant';
    badge.style.left = `${mx}px`; badge.style.top = `${my}px`;
    badge.textContent = e.proto;
    badge.onpointerdown = (ev) => ev.stopPropagation();
    badge.onclick = (ev) => { ev.stopPropagation(); openWiretap({ ...e, mode:'dormant' }, ev.clientX, ev.clientY); };
    Object.assign(badge.dataset,{mode:e.mode||'dormant',from:e.from,to:e.to});
    edgesLayer.appendChild(badge);
  });

  // 2. Active Forward / Response / Publish / Push / Pull Edges
  exec.activeEdges.forEach(e => {
    const p1 = posMap[e.from], p2 = posMap[e.to];
    if (!p1 || !p2) return;
    const isRes = e.mode === 'res';
    const { d, mx, my } = makeCurve(p1, p2, isRes);

    const styles = {
      sync:    { color:'#10B981', marker:'url(#arrSync)', width:'2',   dash:null,  cls:'' },
      res:     { color:'#38BDF8', marker:'url(#arrRes)',  width:'2',   dash:'6 4', cls:'' },
      publish: { color:'#F59E0B', marker:'url(#arrPub)',  width:'2.5', dash:null,  cls:'is-pub' },
      push:    { color:'#A855F7', marker:'url(#arrPush)', width:'3',   dash:null,  cls:'is-push' },
      pull:    { color:'#22D3EE', marker:'url(#arrPull)', width:'2.4', dash:'7 4', cls:'is-pull' },
      ws:      { color:'#14B8A6', marker:'url(#arrWs)',   width:'2.6', dash:null,  cls:'is-ws' },
      error:   { color:'#F43F5E', marker:'url(#arrErr)',  width:'2.5', dash:null,  cls:'is-err' }
    };
    const st = styles[e.mode] || styles.sync;

    // For RabbitMQ Broker PUSH, add subtle outer aura stroke for double-stroke wave feel
    if (e.mode === 'push') {
      const aura = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      aura.setAttribute('d', d); aura.setAttribute('fill', 'none');
      aura.setAttribute('stroke', '#A855F7'); aura.setAttribute('stroke-opacity', '0.22');
      aura.setAttribute('stroke-width', '8');
      svgMain.appendChild(aura);
    }

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d); path.setAttribute('fill', 'none');
    path.setAttribute('stroke', st.color); path.setAttribute('stroke-opacity', '0.78');
    path.setAttribute('stroke-width', st.width);
    if (st.dash) path.setAttribute('stroke-dasharray', st.dash);
    if (e.mode === 'pull' || e.mode === 'ws') {
      path.setAttribute('marker-start', st.marker);
      path.setAttribute('marker-end', st.marker);
    } else {
      path.setAttribute('marker-end', st.marker);
    }
    svgMain.appendChild(path);
    animPaths.push({ el: path, edge: e, color: st.color, mode: e.mode, isObs: false });

    const badge = document.createElement('button');
    badge.className = `edge-badge ${st.cls}`;
    badge.style.left = `${mx}px`; badge.style.top = `${my}px`;
    badge.textContent = e.proto;
    badge.onpointerdown = (ev) => ev.stopPropagation();
    badge.onclick = (ev) => { ev.stopPropagation(); openWiretap(e, ev.clientX, ev.clientY); };
    Object.assign(badge.dataset,{mode:e.mode||'dormant',from:e.from,to:e.to});
    edgesLayer.appendChild(badge);
  });

  // 3. Dynamic Fault Error Return Edges (Backward to Angular)
  exec.errorEdges.forEach(e => {
    const p1 = posMap[e.from], p2 = posMap[e.to];
    if (!p1 || !p2) return;
    const { d, mx, my } = makeCurve(p1, p2, true);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d); path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#F43F5E'); path.setAttribute('stroke-width', '2.8');
    path.setAttribute('marker-end', 'url(#arrErr)');
    svgErr.appendChild(path);
    animPaths.push({ el: path, edge: e, color: '#F43F5E', mode: 'error', isObs: false });

    const badge = document.createElement('button');
    badge.className = 'edge-badge is-err';
    badge.style.left = `${mx}px`; badge.style.top = `${my}px`;
    badge.textContent = e.proto;
    badge.onpointerdown = (ev) => ev.stopPropagation();
    badge.onclick = (ev) => { ev.stopPropagation(); openWiretap(e, ev.clientX, ev.clientY); };
    Object.assign(badge.dataset,{mode:e.mode||'dormant',from:e.from,to:e.to});
    edgesLayer.appendChild(badge);
  });

  // 4. System-Wide Observability Wires (ALL Active Tiers → OTel → Jaeger/Prom/Splunk)
  if (state.showObs) {
    const otelPos = posMap['otel'];
    const op = state.obsHighlight ? '0.85' : '0.26';
    const sw = state.obsHighlight ? '1.8' : '1.1';
    const col = state.obsHighlight ? '#818CF8' : '#64748B';

    cfg.nodes.forEach(n => {
      if(exec.unreachedNodes.has(n.id)) return;
      const p1 = posMap[n.id];
      if (!p1 || !otelPos) return;
      const sx = p1.x + w / 2, sy = p1.y + h;
      const tx = otelPos.x + 89, ty = otelPos.y;
      const cy = (sy + ty) / 2;
      const d = `M ${sx} ${sy} C ${sx} ${cy}, ${tx} ${cy}, ${tx} ${ty}`;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d); path.setAttribute('fill', 'none');
      path.setAttribute('stroke', col); path.setAttribute('stroke-opacity', op);
      path.setAttribute('stroke-width', sw); path.setAttribute('stroke-dasharray', '3 5');
      path.setAttribute('marker-end', 'url(#arrObs)');
      path.dataset.monitor=n.id;
      svgObs.appendChild(path);
      animPaths.push({ el: path, isObs: true, color: '#818CF8' });
    });

    ['jaeger', 'prom', 'splunk'].forEach(tid => {
      const p2 = posMap[tid];
      if (!otelPos || !p2) return;
      const sx = otelPos.x + 178, sy = otelPos.y + 36;
      const tx = p2.x, ty = p2.y + 36;
      const cx = (sx + tx) / 2;
      const d = `M ${sx} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${tx} ${ty}`;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d); path.setAttribute('fill', 'none');
      path.setAttribute('stroke', col); path.setAttribute('stroke-opacity', state.obsHighlight ? '0.92' : '0.45');
      path.setAttribute('stroke-width', state.obsHighlight ? '2' : '1.4');
      path.setAttribute('marker-end', 'url(#arrObs)');
      svgObs.appendChild(path);
      animPaths.push({ el: path, isObs: true, color: '#818CF8' });
    });
  }
  arrangeBadges(edgesLayer);
  return animPaths;
}

// Place pills in the closest free vertical band, including parallel return wires.
function arrangeBadges(layer){
  const bounds=(x,y,w,h)=>({x,y,right:x+w,bottom:y+h});
  const taken=[...byId('nodesLayer').children].map(el=>bounds(el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight));
  const pills=[...layer.children].map(el=>({el,x:parseFloat(el.style.left),y:parseFloat(el.style.top),w:el.offsetWidth,h:el.offsetHeight}));
  for(const {el,x,y,w,h} of pills){
    for(let step=0;step<36;step++){
      const cy=y+Math.ceil(step/2)*14*(step%2?-1:1);
      const box=bounds(x-w/2,cy-h/2,w,h);
      if(taken.some(b=>box.right+5>b.x&&box.x<b.right+5&&box.bottom+5>b.y&&box.y<b.bottom+5))continue;
      taken.push(box);
      el.style.top=cy+'px';
      break;
    }
  }
}
