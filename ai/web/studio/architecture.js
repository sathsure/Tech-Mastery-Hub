import {signalSlots,destination} from './telemetry.js';
import {signalDetails,traceSample,inspectSignals} from './signals.js';
import {fit,insight} from './fit.js';
import {byId, place, closePopovers, popover, mountShell, dialog} from './shell.js';
import {stageConfig,STAGE_GROUPS,STAGE_SUMMARIES} from './stages.js';
import {CATALOG} from './technologies.js';
import {effectiveId, alternatives, resolveExecution} from './flow.js';
import {drawWires} from './wires.js';
import {playback} from './packets.js';

const state = {
  view: 'playground',
  persona: 'developer',
  stage: 1,
  path: 'happy',        // ALWAYS 'happy' by default; only 'happy' | 'alternate'
  cacheMode: 'hit',     // Stage 5: 'hit' | 'miss'
  showObs: true,
  obsHighlight: false,
  briefCollapsed: false,
  legendCollapsed: false,
  selectedNode: null,
  faultedNodes: new Set(), // Active DOWN node IDs in current stage
  swappedNodes: {},        // key `${stage}_${path}_${nodeId}` -> catalogId
  customPos: {},
  zoom: 0.72, panX: 30, panY: 118,
  playing: true, speed: 1, hopIndex: 0, hopProgress: 0,
};
const currentStage=()=>stageConfig(state.stage,state.path,state.cacheMode,state.change);
const getEffectiveCatalogId=id=>effectiveId(state,id);
const getNodeMeta=id=>CATALOG[getEffectiveCatalogId(id)];
function getNodePos(n) {
  const k = `${state.stage}_${state.path}_${n.id}`;
  return state.customPos[k] || { x: n.x, y: n.y };
}
const refresh=playback(state,getNodeMeta);
function redrawEdgesOnly(cfg,exec) {
  refresh(drawWires(cfg,exec,state,getNodePos,openWiretap));
}

function renderPlayground() {
  state.obsHighlight=false;
  const cfg = currentStage();
  const exec = resolveExecution(cfg,state);

  byId('topStageBadge').textContent = cfg.stageTitle;
  byId('changeRow').classList.toggle('hidden',state.stage!==11||state.path!=='happy');
  byId('changeRow').textContent=state.change?'Back to index read':'Update a row / run CDC';
  byId('changeRow').setAttribute('aria-pressed',String(!!state.change));
  byId('laneSummary').textContent='SDK / exporters -> Collector -> '+Object.keys(signalSlots).map(k=>getNodeMeta(k).name).join(' / ');
  byId('signalRoutes').innerHTML=Object.keys(signalSlots).map(k=>'<button data-signals="'+k+'">'+destination(k,getEffectiveCatalogId(k))+'</button>').join('');
  byId('stepperLabel').textContent = cfg.stageTitle;

  // Update Happy / Alternate Toggle with strict ms badges (Happy < Alternate)
  const btnH = byId('btnPathHappy');
  const btnA = byId('btnPathAlt');
  btnH.textContent = `✓ Happy Path · ${cfg.happyMs}ms`;
  btnA.textContent = `⇄ Alternate Path · ${cfg.altMs}ms`;

  document.querySelectorAll('.path-btn').forEach(b => {
    const p = b.dataset.path, on = p === state.path;
    b.setAttribute('aria-pressed',String(on));
    b.style.background = on ? (p === 'alternate' ? 'var(--sig-push)' : 'var(--sig-sync)') : 'transparent';
    b.style.color = on ? '#fff' : 'var(--text-2)';
  });

  // Stage 5 Cache HIT/MISS Toggle
  const isS5Happy = state.stage === 5 && state.path === 'happy';
  byId('cacheToggleWrap').classList.toggle('hidden', !isS5Happy);
  if (isS5Happy) {
    const hitOn = state.cacheMode === 'hit';
    byId('btnCacheHit').style.background = hitOn ? 'var(--sig-sync)' : 'transparent';
    byId('btnCacheHit').style.color = hitOn ? '#fff' : 'var(--text-2)';
    byId('btnCacheMiss').style.background = !hitOn ? 'var(--sig-pub)' : 'transparent';
    byId('btnCacheMiss').style.color = !hitOn ? '#fff' : 'var(--text-2)';
  }

  // Fault Active Pill
  const faultPill = byId('faultActivePill');
  faultPill.classList.toggle('hidden', !state.faultedNodes.size);
  byId('faultPillText').textContent='⚠ Fault Active · '+(exec.faultSummary||exec.failoverNote||'Bypassed');
  byId('briefCard').classList.toggle('hidden',!!state.selectedNode);
  byId('focusCard').classList.toggle('is-hidden',!state.selectedNode);
  // Observability Lane
  byId('obsToggleState').textContent = state.showObs ? 'ON' : 'OFF';
  byId('obsToggleState').style.color = state.showObs ? 'var(--sig-sync)' : 'var(--text-3)';
  byId('obsLaneBg').classList.toggle('hidden', !state.showObs);

  // Stage 6 Virtual Scroll Preview
  byId('vscrollWidget').classList.toggle('hidden', state.stage !== 6 || !!state.selectedNode);
  if (state.stage === 6) renderVsWidget(Number(byId('vsSlider').value));

  // Architecture Brief Card
  const pill = byId('briefPathPill');
  if (exec.faultSummary) {
    pill.textContent = '✕ FAULT HALTED';
    pill.style.background = 'var(--sig-err-soft)'; pill.style.color = 'var(--sig-err)';
  } else if (exec.failoverNote) {
    pill.textContent = '⚡ FAILOVER OK';
    pill.style.background = 'var(--sig-pub-soft)'; pill.style.color = 'var(--sig-pub)';
  } else {
    pill.textContent = state.path === 'alternate' ? '⇄ ALTERNATE PATH' : '✓ HAPPY PATH';
    pill.style.background = state.path === 'alternate' ? 'var(--sig-push-soft)' : 'var(--sig-sync-soft)';
    pill.style.color = state.path === 'alternate' ? 'var(--sig-push)' : 'var(--sig-sync)';
  }
  byId('briefKpi').textContent = exec.faultSummary ? exec.faultSummary : (exec.failoverNote || cfg.kpi);
  byId('briefPattern').textContent = cfg.pattern;
  byId('briefProbSol').textContent = cfg.probSol;
  byId('briefDSList').innerHTML = cfg.dsList.map(li => `<li>• ${li}</li>`).join('');
  const swaps=cfg.nodes.filter(n=>getEffectiveCatalogId(n.id)!==n.id);
  if(swaps.length) {
    byId('briefPattern').textContent='Adapted · '+swaps.map(n=>getNodeMeta(n.id).name).join(' + ');
    byId('briefProbSol').textContent='Timing and payloads use the baseline workload. Swaps assume compatible adapters. '+swaps.map(n=>CATALOG[n.id].name+' → '+getNodeMeta(n.id).name).join(' · ');
    byId('briefDSList').replaceChildren(...swaps.map(n=>{
      const li=document.createElement('li');
      li.textContent=getNodeMeta(n.id).name+' · '+getNodeMeta(n.id).ds;
      return li;
    }));
  }
  if(state.persona!=='developer'){
    const action=state.persona==='beginner'?'Follow the bright connection. A faint dashed line marks work skipped on this request.':
      state.persona==='techlead'?'Compare the two routes. '+exec.activeEdges.length+' active hops, '+exec.unreachedNodes.size+' idle or unreachable tiers. Check the dependency contracts before swapping.':
      'Service outcome / '+(exec.faultSummary||exec.failoverNote||cfg.kpi)+'. Timings are illustrative. Monitor latency, error rate and resource cost under load.';
    byId('briefProbSol').textContent=action;
    if(!exec.faultSummary&&!exec.failoverNote)byId('briefKpi').textContent=state.persona==='beginner'?exec.activeEdges.length+' steps':state.persona==='techlead'?cfg.nodes.length+' tiers / '+exec.unreachedNodes.size+' idle':cfg.ms+'ms baseline';
  }
  byId('briefBody').classList.toggle('hidden', state.briefCollapsed);
  byId('btnToggleBrief').setAttribute('aria-expanded',String(!state.briefCollapsed));
  byId('btnToggleBrief').textContent = state.briefCollapsed ? '▸' : '▾';

  renderNodesAndEdges(cfg, exec);
  applyTransform();

  if (state.selectedNode) {
    const all = [...cfg.nodes, ...(state.showObs ? cfg.obsNodes : [])];
    if (all.some(n => n.id === state.selectedNode)) renderFocusCard(state.selectedNode,cfg,exec);
    else closeFocusCard();
  }
}

function renderNodesAndEdges(cfg, exec) {
  const nodesLayer = byId('nodesLayer');
  nodesLayer.innerHTML = '';

  const allNodes = [...cfg.nodes, ...(state.showObs ? cfg.obsNodes : [])];

  allNodes.forEach(n => {
    const m = getNodeMeta(n.id);
    const pos = getNodePos(n);
    const isDown = state.faultedNodes.has(n.id);
    const isUnreached = !m.obs && exec.unreachedNodes.has(n.id);
    const isSwapped = !!state.swappedNodes[`${state.stage}_${state.path}_${n.id}`];

    const el = document.createElement('div');
    let cls = 'arch-node';
    if (m.obs) cls += ' is-obs';
    if (state.obsHighlight) cls += ' is-obs-lit';
    if (state.selectedNode === n.id) cls += ' is-selected';
    if (isDown) cls += ' is-down pulse-err';
    else if (isUnreached) cls += ' is-dimmed';

    el.className = cls;
    el.dataset.node=n.id;
    el.dataset.technology=getEffectiveCatalogId(n.id);
    el.tabIndex=0;
    el.setAttribute('role','button');
    el.setAttribute('aria-label','Inspect '+m.name);
    el.onkeydown=e=>{
      if(e.target===el && ['Enter',' '].includes(e.key)){
        e.preventDefault();openFocusCard(n.id);byId('btnCloseFocus').focus();
      }
    };
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;

    const statusDot = isDown ? 'var(--sig-err)' : isUnreached ? 'var(--text-3)' : (m.obs ? 'var(--accent-text)' : 'var(--sig-sync)');
    const statusSub = isDown ? '● DOWN (Fault Injected)' : (n.bypassed && !exec.faultSummary ? 'IDLE / BYPASSED' : isUnreached ? 'UNREACHED' : m.kind);
    const showAngularErr = n.id === 'angular' && exec.faultSummary;

    el.innerHTML = `
      <div class="flex items-center justify-between gap-1 mb-1">
        <span class="font-mono-tech text-[9px] font-semibold px-1.5 py-0.5 rounded" style="background: var(--accent-soft); color: var(--accent-text);">${m.writtenIn.split('(')[0].trim()}</span>
        <div class="flex items-center gap-1 shrink-0">
          ${isSwapped ? `<span class="font-mono-tech text-[8.5px] px-1 py-0.5 rounded" style="background:var(--sig-pub-soft);color:var(--sig-pub);">SWAPPED</span>` : ''}
          ${!m.obs && n.id !== 'angular' ? `<button class="chip-fault-btn w-5 h-5 rounded-md flex items-center justify-center text-[10px] border transition" style="border-color:${isDown?'var(--sig-err)':'var(--border-subtle)'};background:${isDown?'var(--sig-err)':'var(--bg-canvas)'};color:${isDown?'#fff':'var(--sig-err)'};" title="Toggle Fault (Down/Healthy)">⚡</button>` : ''}
          <span class="w-2 h-2 rounded-full" style="background:${statusDot};"></span>
        </div>
      </div>
      <div class="font-display font-semibold text-[12.5px]">${m.name}</div>
      <div class="text-[10px]" style="color: ${isDown ? 'var(--sig-err)' : 'var(--text-2)'};">${statusSub}</div>
      ${showAngularErr ? `<div class="mt-1 font-mono-tech text-[9.5px] font-semibold px-1.5 py-0.5 rounded" style="background:var(--sig-err-soft);color:var(--sig-err);">✕ ${exec.faultSummary}</div>` : ''}
    `;
    // Quick Fault Toggle Button directly on chip
    const fBtn = el.querySelector('.chip-fault-btn');
    if (fBtn) {
      fBtn.setAttribute('aria-label','Toggle fault on '+m.name);
      fBtn.setAttribute('aria-pressed',String(isDown));
      fBtn.onpointerdown = (ev) => ev.stopPropagation();
      fBtn.onclick = (ev) => { ev.stopPropagation(); toggleNodeFault(n.id); };
    }

    // Hovering any observability node illuminates ALL monitored tiers
    if (m.obs) {
      el.addEventListener('mouseenter', () => { state.obsHighlight = true; redrawEdgesOnly(cfg, exec); document.querySelectorAll('.arch-node:not(.is-dimmed):not(.is-down)').forEach(x => x.classList.add('is-obs-lit')); });
      el.addEventListener('mouseleave', () => { state.obsHighlight = false; redrawEdgesOnly(cfg, exec); document.querySelectorAll('.arch-node').forEach(x => x.classList.remove('is-obs-lit')); });
    }

    // Chip Dragging (with click detection)
    el.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      const sx = ev.clientX, sy = ev.clientY, ox = pos.x, oy = pos.y;
      let moved = false;
      const onMove = (mEv) => {
        const dx = (mEv.clientX - sx) / state.zoom, dy = (mEv.clientY - sy) / state.zoom;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
        if (moved) {
          const nx = Math.round(ox + dx), ny = Math.round(oy + dy);
          state.customPos[`${state.stage}_${state.path}_${n.id}`] = { x: nx, y: ny };
          el.style.left = `${nx}px`; el.style.top = `${ny}px`;
          redrawEdgesOnly(cfg, exec);
        }
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
        if (!moved) openFocusCard(n.id);
      };
      window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    });

    nodesLayer.appendChild(el);
  });

  redrawEdgesOnly(cfg, exec);
}

function applyTransform() {
  byId('canvasWorld').style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  byId('btnZoomReset').textContent = `${Math.round(state.zoom * 100)}%`;
}

function autoFitCanvas() {
  const vp = byId('canvasViewport').getBoundingClientRect();
  const cfg = currentStage();
  const all = [...cfg.nodes, ...(state.showObs ? cfg.obsNodes : [])];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  all.forEach(n => {
    const p = getNodePos(n);
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x + 190);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y + 78);
  });
  minX=Math.min(minX,35);minY=Math.min(minY,90);
  maxY=Math.max(maxY,state.showObs?750:550);
  if(state.showObs)maxX=Math.max(maxX,1865);
  const padTop=byId('stepper').offsetHeight+32, padBottom=state.legendCollapsed?77:117;
  const padLeft=14, padRight=innerWidth>780?365:12;
  const availW = Math.max(vp.width - padLeft - padRight, 340);
  const availH = Math.max(vp.height - padTop - padBottom, 260);
  const scale = Math.min(availW / (maxX - minX), availH / (maxY - minY), 1.0);
  state.zoom = Math.max(0.40, Math.min(scale, 1.0));
  state.panX = padLeft + (availW - (maxX - minX) * state.zoom) / 2 - minX * state.zoom;
  state.panY = padTop + (availH - (maxY - minY) * state.zoom) / 2 - minY * state.zoom;
  applyTransform();
}

const vpEl = byId('canvasViewport');
vpEl.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.arch-node') || e.target.closest('.edge-badge')) return;
  if(state.selectedNode)closeFocusCard(); byId('wiretapCard').classList.add('hidden');
  vpEl.classList.add('is-panning');
  const sx = e.clientX - state.panX, sy = e.clientY - state.panY;
  const onMove = (m) => { state.panX = m.clientX - sx; state.panY = m.clientY - sy; applyTransform(); };
  const onUp = () => { vpEl.classList.remove('is-panning'); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
});
vpEl.addEventListener('wheel', (e) => {
  e.preventDefault();
  state.zoom = Math.max(0.40, Math.min(1.45, state.zoom + (e.deltaY < 0 ? 0.08 : -0.08)));
  applyTransform();
}, { passive: false });

function toggleNodeFault(id) {
  if (state.faultedNodes.has(id)) {
    state.faultedNodes.delete(id);
    showToast(`${getNodeMeta(id).name} restored to HEALTHY`);
  } else {
    state.faultedNodes.add(id);
    showToast(`Fault injected: ${getNodeMeta(id).name} is DOWN`);
  }
  state.hopIndex = 0; state.hopProgress = 0;
  renderPlayground();
}

function openFocusCard(id) {
  state.selectedNode = id;
  closePopovers();
  byId('fcSwapTray').classList.add('hidden');
  byId('fcXrayTray').classList.add('hidden');
  renderPlayground();
  byId('focusCard').classList.remove('is-hidden');
}
function closeFocusCard() {
  state.selectedNode = null;
  byId('focusCard').classList.add('is-hidden');
  if (state.view === 'playground') renderPlayground();
}

function renderFocusCard(id,cfg,exec) {
  const m = getNodeMeta(id);
  if (!m) return;
  const effId = getEffectiveCatalogId(id);
  const isSwapped = effId !== id && id!=="httpclient";
  const isDown = state.faultedNodes.has(id);

  byId('fcName').textContent = m.name;
  byId('fcWrittenIn').textContent = `Written in: ${m.writtenIn}`;
  byId('fcKind').textContent = m.kind;
  byId('fcUnderHood').textContent = m.underHood;
  byId('fcDS').textContent = m.ds;
  byId('fcMon').textContent = m.mon;
  byId('fcXrayTray').textContent = `Inside: ${m.xray}`;

  const info=byId('signalInfo');
  info.hidden=!m.obs;
  info.innerHTML=m.obs?signalDetails(effId)+'<button id="openSignals">Explore all 18 components</button>':'';
  if(m.obs)byId('openSignals').onclick=()=>showSignals(effId);
  const check=byId('compatibility');
  const changeHint=state.stage===11 && ['kafka','mariadb'].includes(id) && state.path==='happy';
  check.hidden=!isSwapped&&!changeHint;
  check.textContent=isSwapped?fit(state,cfg,id,effId).note:changeHint?
    (state.change?'A committed update activates binlog capture, publishing and asynchronous indexing.':'Index reads skip the source database and broker. Choose Update a row to send a committed change through Debezium and Kafka.'):'';
  // Fault button visual state
  const fBtn = byId('fcBtnFault');
  fBtn.textContent = isDown ? '✓ Restore' : '⚡ Fault (Down)';
  fBtn.style.background = isDown ? 'var(--sig-err)' : 'transparent';
  fBtn.style.color = isDown ? '#fff' : 'var(--sig-err)';
  fBtn.style.borderColor = isDown ? 'var(--sig-err)' : 'var(--border-subtle)';
  fBtn.disabled = !!m.obs || id === 'angular';
  fBtn.style.opacity = fBtn.disabled ? '0.4' : '1';

  // Bidirectional Swap Family List (Always includes original tech + Restore Original pill)
  const fam = alternatives(id,state.stage);
  const swapBtn = byId('fcBtnSwap');
  swapBtn.disabled = !fam;
  swapBtn.style.opacity = fam ? '1' : '0.4';

  const restoreBtn = byId('fcBtnRestore');
  restoreBtn.classList.toggle('hidden', !isSwapped);
  restoreBtn.onclick = () => {
    delete state.swappedNodes[`${state.stage}_${state.path}_${id}`];
    renderPlayground();
    showToast(`Restored original: ${CATALOG[id].name}`);
  };

  if (fam) {
    const options = fam.filter(cid => cid !== effId);
    byId('fcSwapList').innerHTML = options.map(cid => {
      const om = CATALOG[cid];
      const isOrig = cid === id;
      const impact=fit(state,cfg,id,cid);
      return `
        <button title="${impact.note}" data-swap="${cid}" class="w-full px-2.5 py-1.5 rounded-xl surface-card text-left hover:border-indigo-500 transition flex items-center justify-between text-[11px]">
          <span class="font-semibold">${impact.blocked?"! Incompatible / ":""}${om.name} ${isOrig ? '<span class="text-[9px] opacity-65">(Original)</span>' : ''}</span>
          <span class="text-[10px]" style="color:var(--text-3);">${om.delivery ? om.delivery.toUpperCase() : om.writtenIn.split('/')[0]}</span>
        </button>
      `;
    }).join('');
  }

  const pTitles = { beginner:'Beginner Lens', developer:'Developer Lens', techlead:'Tech Lead Lens', manager:'Manager Lens' };

  byId('fcPersonaTitle').textContent = pTitles[state.persona];
  byId('fcPersonaBody').textContent = insight(state.persona,m,id,cfg,exec,state);
}

function applySwap(slotId, targetCatalogId) {
  if(!alternatives(slotId,state.stage)?.includes(targetCatalogId))return;
  const check=fit(state,currentStage(),slotId,targetCatalogId);
  if(check.blocked){
    byId('compatibility').hidden=false;
    byId('compatibility').textContent='Change blocked. '+check.note;
    byId('compatibility').scrollIntoView({block:'nearest'});
    return;
  }
  const k = `${state.stage}_${state.path}_${slotId}`;
  if (targetCatalogId === slotId) delete state.swappedNodes[k];
  else state.swappedNodes[k] = targetCatalogId;
  state.hopIndex = 0; state.hopProgress = 0;
  renderPlayground();
  const nm = CATALOG[targetCatalogId].name;
  const deliv = CATALOG[targetCatalogId].delivery;
  showToast(deliv ? `Swapped to ${nm} (Edge switched to ${deliv.toUpperCase()})` : `Swapped to ${nm}`);
}

function openWiretap(edge, x, y) {
  const card = byId('wiretapCard');
  const tag = byId('wtTag');
  const modeNames = {
    sync:'Synchronous call', res:'Response return', publish:'Producer Publish (Service → Broker)',
    push:'RabbitMQ Broker PUSH (AMQP basic.deliver)', pull:getNodeMeta(edge.from).name+' / Consumer PULL',
    ws:'Bi-Directional WebSocket / PubSub Stream', error:'Fault Error Return', dormant:'Dormant / Background Wire'
  };
  tag.textContent = edge.proto;
  tag.style.background = edge.mode==='error'?'var(--sig-err-soft)':edge.mode==='push'?'var(--sig-push-soft)':edge.mode==='pull'?'var(--sig-pull-soft)':edge.mode==='ws'?'var(--sig-ws-soft)':edge.mode==='publish'?'var(--sig-pub-soft)':'var(--sig-sync-soft)';
  tag.style.color = edge.mode==='error'?'var(--sig-err)':edge.mode==='push'?'var(--sig-push)':edge.mode==='pull'?'var(--sig-pull)':edge.mode==='ws'?'var(--sig-ws)':edge.mode==='publish'?'var(--sig-pub)':'var(--sig-sync)';
  byId('wtMode').textContent = modeNames[edge.mode] || 'Network Hop';
  byId('wtMeta').textContent = `${getNodeMeta(edge.from)?.name || edge.from} → ${getNodeMeta(edge.to)?.name || edge.to}`;
  byId('wtBody').textContent = edge.pay;
  closePopovers();
  place(card,x+12,y+12);
}
function openCheatSheet() {
  const cfg = currentStage();
  byId('cheatTitle').textContent = `${cfg.stageTitle} · ${state.path === 'alternate' ? 'Alternate' : 'Happy'} Path — ${cfg.pattern}`;
  const rows = [...cfg.nodes, ...cfg.obsNodes];
  byId('cheatBody').innerHTML = rows.map(n => {
    const m = getNodeMeta(n.id);
    return `
      <tr>
        <td class="py-2 pr-3 font-display font-semibold">${m.name}</td>
        <td class="py-2 pr-3" style="color:var(--text-2);">${m.kind}</td>
        <td class="py-2 pr-3 font-mono-tech text-[11px]" style="color:var(--accent-text);">${m.writtenIn}</td>
        <td class="py-2 pr-3" style="color:var(--text-2);">${m.underHood}</td>
        <td class="py-2 pr-3 font-mono-tech text-[11px]">${m.ds}</td>
        <td class="py-2 font-mono-tech text-[10.5px]" style="color:var(--text-3);">${m.mon}</td>
      </tr>
    `;
  }).join('');
  byId('workspace').querySelectorAll('main').forEach(el=>el.inert=true);
  byId('chrome').inert=true;
  byId('cheatModal').classList.remove('hidden');byId('btnCloseCheat').focus();
}

function renderVsWidget(start){
  const rows=byId('vsRows');
  while(rows.childElementCount<15)rows.append(document.createElement('div'));
  byId('vsRowNum').textContent='#'+start;
  [...rows.children].forEach((row,i)=>{
    const key=start+i;
    row.textContent='#'+key+' · Order '+String(key).padStart(7,'0')+' · '+(key%2?'Shipped':'Pending');
  });
}
function renderStageMenu() {
  const body = byId('stageMenuBody');
  body.innerHTML = STAGE_GROUPS.map(g => `
    <div>
      <div class="kicker px-2 py-1">${g.label}</div>
      <div class="space-y-0.5">
        ${g.stages.map(s => {
          const info = STAGE_SUMMARIES[s];
          const on = s === state.stage;
          return `
            <button data-stage="${s}" class="w-full px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between gap-2 transition hover:bg-slate-500/15" style="background:${on?'var(--accent-soft)':'transparent'};color:${on?'var(--accent-text)':'var(--text-1)'};">
              <span class="text-xs font-medium truncate"><span class="font-mono-tech text-[10px] opacity-65 mr-1.5">${String(s).padStart(2,'0')}</span>${info.short}</span>
              <span class="font-mono-tech text-[10px] px-1.5 py-0.5 rounded-full shrink-0" style="background:var(--sig-sync-soft);color:var(--sig-sync);">${info.happyMs}ms</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');
}
let toastT;
function showToast(msg) {
  const el = byId('toast'); el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), 2400);
}

function switchStage(stage, path = 'happy') {
  state.stage = stage;
  state.change=false;
  state.cacheMode='hit';
  state.path = path; // ALWAYS defaults to Happy Path!
  state.faultedNodes.clear();
  state.hopIndex = 0; state.hopProgress = 0;
  closePopovers();
  state.selectedNode=null; byId('wiretapCard').classList.add('hidden');
  state.briefCollapsed = (innerWidth-60)*(innerHeight-52)<1350000;
  renderPlayground(); autoFitCanvas();
}

function report(title){
  const cfg=currentStage(), exec=resolveExecution(cfg,state);
  const lines=[...exec.activeEdges,...exec.errorEdges];
  const text=document.createElement('div');
  const format=e=>getNodeMeta(e.from).name+' → '+getNodeMeta(e.to).name+' · '+e.proto;
  const other=stageConfig(state.stage,state.path==='happy'?'alternate':'happy',state.cacheMode);
  if(title==='Sequence')text.textContent=lines.map((e,i)=>(i+1)+'. '+format(e)).join('\n');
  if(title==='Data Diff')text.textContent=lines.map(e=>format(e)+'\n'+e.pay).join('\n\n');
  if(title==='Validate')text.textContent=[
    exec.faultSummary||exec.failoverNote||'Route available',
    'Unreached or idle · '+([...exec.unreachedNodes].map(id=>getNodeMeta(id).name).join(', ')||'none'),
    'Latency order · '+(cfg.happyMs<cfg.altMs?'pass':'fail'),
    'Active runtime tiers · '+(cfg.nodes.length-exec.unreachedNodes.size),
    'Telemetry wires · '+(state.showObs?'visible':'hidden'),
    'Scenario model only. Adapter compatibility needs separate validation.'
  ].join('\n');
  if(title==='Compare')text.textContent=[cfg,other].map(c=>c.pattern+' · '+c.ms+'ms\n'+c.probSol).join('\n\n')+'\n\nIllustrative baseline latencies, before faults or adapters.';
  dialog(title,text);
}

const logPath={shipper:'beats',processor:'logstash',dashboard:'kibana'};
function showSignals(id){
  const cfg=currentStage();
  inspectSignals(id,getEffectiveCatalogId,applySwap,traceSample(cfg,resolveExecution(cfg,state),getNodeMeta),logPath);
}
byId('changeRow').onclick=()=>{
  state.change=!state.change;
  state.hopIndex=state.hopProgress=0;
  renderPlayground();
};
byId('signalRoutes').onclick=e=>{if(e.target.dataset.signals)showSignals(getEffectiveCatalogId(e.target.dataset.signals));};
mountShell('playground',{onPersona:id=>{state.persona=id;renderPlayground();},
  commands:Object.entries(STAGE_SUMMARIES).map(([id,info])=>['Stage '+id+' · '+info.short,()=>switchStage(+id)])});
byId('toolSignals').onclick=()=>showSignals('otel');
byId('toolsMenu').addEventListener('click',e=>{if(e.target.dataset.report)report(e.target.dataset.report);});
byId('vsSlider').oninput=e=>renderVsWidget(+e.target.value);
byId('fcSwapList').onclick=e=>{
  const swap=e.target.closest('[data-swap]');
  if(swap)applySwap(state.selectedNode,swap.dataset.swap);
};
popover('btnStageDropdown','stageMenu',renderStageMenu);
byId('stageMenu').onclick=e=>{
  const stage=e.target.closest('[data-stage]');
  if(stage)switchStage(+stage.dataset.stage);
};
byId('toolCheatSheet').onclick = () => { closePopovers(); openCheatSheet(); };
byId('toolClearFaults').onclick = () => {
  closePopovers();
  state.faultedNodes.clear();
  state.hopIndex = 0; state.hopProgress = 0;
  renderPlayground();
  showToast('All faults cleared');
};
byId('toolToggleObs').onclick = () => {
  state.showObs = !state.showObs;
  if(state.selectedNode && getNodeMeta(state.selectedNode).obs)state.selectedNode=null;
  renderPlayground();
  autoFitCanvas();
};
byId('toolResetPos').onclick = () => {
  closePopovers();
  state.customPos = {};

  renderPlayground();
  autoFitCanvas();
  showToast('Layout reset');
};

byId('btnPrevStage').onclick = () => switchStage(state.stage > 1 ? state.stage - 1 : 12, 'happy');
byId('btnNextStage').onclick = () => switchStage(state.stage < 12 ? state.stage + 1 : 1, 'happy');
document.querySelectorAll('.path-btn').forEach(b=>b.onclick=()=>switchStage(state.stage,b.dataset.path));
byId('faultActivePill').onclick = () => { state.faultedNodes.clear(); state.hopIndex = 0; state.hopProgress = 0; renderPlayground(); showToast('All faults cleared'); };

byId('btnCacheHit').onclick = () => { state.cacheMode = 'hit'; state.hopIndex = 0; state.hopProgress = 0; renderPlayground(); };
byId('btnCacheMiss').onclick = () => { state.cacheMode = 'miss'; state.hopIndex = 0; state.hopProgress = 0; renderPlayground(); };
byId('vsSlider').oninput = (e) => renderVsWidget(Number(e.target.value));

byId('btnToggleBrief').onclick = () => { state.briefCollapsed = !state.briefCollapsed; renderPlayground(); autoFitCanvas(); };
byId('btnToggleLegend').onclick = () => {
  state.legendCollapsed = !state.legendCollapsed;
  byId('legendBody').classList.toggle('hidden', state.legendCollapsed);
  byId('legendChev').textContent = state.legendCollapsed ? '▸' : '▾';
};

byId('btnCloseCheat').onclick=()=>{
  byId('cheatModal').classList.add('hidden');
  byId('chrome').inert=false;
  byId('view-playground').inert=false;
  byId('btnTools').focus();
};
byId('btnCopyCheat').onclick = async () => {
  const cfg = currentStage();
  const md = `| Component | Kind | Written In | Under the Hood | Data Structure | Monitored By |\n|---|---|---|---|---|---|\n` +
    [...cfg.nodes,...cfg.obsNodes].map(n => { const m = getNodeMeta(n.id); return `| ${m.name} | ${m.kind} | ${m.writtenIn} | ${m.underHood} | ${m.ds} | ${m.mon} |`; }).join('\n');
  try {await navigator.clipboard.writeText(md);showToast('Copied Markdown');}
  catch {dialog('Copy Markdown',document.createTextNode(md));}
};
byId('btnCloseFocus').onclick = closeFocusCard;
byId('fcBtnSwap').onclick = () => byId('fcSwapTray').classList.toggle('hidden');
byId('fcBtnXray').onclick = () => byId('fcXrayTray').classList.toggle('hidden');
byId('fcBtnFault').onclick = () => { if (state.selectedNode) toggleNodeFault(state.selectedNode); };
byId('btnCloseWt').onclick = () => byId('wiretapCard').classList.add('hidden');
byId('btnZoomIn').onclick = () => { state.zoom = Math.min(1.45, state.zoom + 0.12); applyTransform(); };
byId('btnZoomOut').onclick = () => { state.zoom = Math.max(0.40, state.zoom - 0.12); applyTransform(); };
byId('btnZoomFit').onclick = autoFitCanvas;
byId('btnZoomReset').onclick = () => { state.zoom = 1; applyTransform(); };
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||byId('studioDialog').open)return;
  if(!byId('cheatModal').classList.contains('hidden'))byId('btnCloseCheat').click();
  else if(state.selectedNode)closeFocusCard();
});
const stage=Number(new URLSearchParams(location.search).get('stage'));
switchStage(STAGE_SUMMARIES[stage]?stage:1);
new ResizeObserver(autoFitCanvas).observe(vpEl);
const signal=new URLSearchParams(location.search).get('signals');
if(CATALOG[signal]?.obs)showSignals(signal);
