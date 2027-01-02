const markup = `<div class="studio" id="chrome">
  <aside id="leftRail" class="left-rail shrink-0 surface-panel border-r flex flex-col justify-between py-3 px-2.5 z-30">
<div class="space-y-4">
  <div class="flex items-center justify-between px-1">
    <div class="flex items-center gap-2.5 min-w-0">
      <div class="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center font-display font-bold text-xs text-white select-none" style="background: linear-gradient(135deg, #6366F1, #10B981);">TM</div>
      <span class="rail-label font-display font-bold text-sm truncate">Tech Mastery</span>
    </div>
    <button id="btnToggleRail" title="Expand / Collapse Rail" class="p-1 rounded-lg hover:bg-slate-500/15 transition opacity-70 hover:opacity-100">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  </div>

  <nav class="flex flex-col gap-1">
    <button data-view="playground" class="rail-btn rail-link h-10 px-2.5 rounded-xl flex items-center gap-3 transition">
      <svg class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4M17.5 10v4"/></svg>
      <span class="rail-label text-xs font-medium">Architecture Playground</span>
      <span class="rail-tooltip">Architecture Playground</span>
    </button>

    <button data-view="concepts" class="rail-btn rail-link h-10 px-2.5 rounded-xl flex items-center gap-3 transition">
      <svg class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
      <span class="rail-label text-xs font-medium">Concept Playground</span>
      <span class="rail-tooltip">Concept Playground</span>
    </button>

    <button data-view="explorer" class="rail-btn rail-link h-10 px-2.5 rounded-xl flex items-center gap-3 transition">
      <svg class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M14.2 9.8L17.5 6.5M9.8 14.2L6.5 17.5M14.2 14.2l3.3 3.3"/></svg>
      <span class="rail-label text-xs font-medium">Technology Explorer</span>
      <span class="rail-tooltip">Technology Explorer</span>
    </button>

    <button data-view="interviews" class="rail-btn rail-link h-10 px-2.5 rounded-xl flex items-center gap-3 transition">
      <svg class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <span class="rail-label text-xs font-medium">Interview Preparations</span>
      <span class="rail-tooltip">Interview Preparations</span>
    </button>

    <button data-view="references" class="rail-btn rail-link h-10 px-2.5 rounded-xl flex items-center gap-3 transition">
      <svg class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
      <span class="rail-label text-xs font-medium">References</span>
      <span class="rail-tooltip">References</span>
    </button>
  </nav>
</div>

<div class="flex flex-col gap-1">
  <button id="btnCmd" class="rail-btn h-10 px-2.5 rounded-xl flex items-center gap-3 hover:bg-slate-500/10 transition" style="color: var(--text-2);">
    <svg class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
    <span class="rail-label text-xs font-medium">Command <span class="font-mono-tech text-[10px] opacity-60 ml-1">⌘K</span></span>
    <span class="rail-tooltip">Command Palette (⌘K)</span>
  </button>
  <button id="btnTheme" class="rail-btn h-10 px-2.5 rounded-xl flex items-center gap-3 hover:bg-slate-500/10 transition" style="color: var(--text-2);">
    <svg id="iconMoon" class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
    <svg id="iconSun" class="w-[18px] h-[18px] shrink-0 hidden" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
    <span class="rail-label text-xs font-medium">Theme</span>
    <span class="rail-tooltip">Dark / Light Mode</span>
  </button>
</div>
  </aside>
<header class="h-[52px] shrink-0 surface-panel border-b px-4 flex items-center justify-between gap-3 z-30">
  <div class="flex items-center gap-2.5 min-w-0">
    <h1 id="topTitle" class="font-display font-bold text-[15px] truncate">Architecture Playground</h1>
    <span id="topStageBadge" class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium" style="background: var(--accent-soft); color: var(--accent-text);">
      Stage 1/12 · Basic App (100 Users)
    </span>
  </div>

  <div class="flex items-center gap-2 shrink-0">
    <!-- Persona Lens Switcher -->
    <div class="relative">
      <button id="btnPersona" class="px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 hover:bg-slate-500/10 transition" style="border-color: var(--border-subtle);">
        <span class="w-1.5 h-1.5 rounded-full" style="background: var(--accent);"></span>
        <span id="personaLabel">Developer</span>
        <span class="opacity-60">▾</span>
      </button>
      <div id="personaMenu" class="hidden absolute right-0 top-10 w-56 surface-glass rounded-2xl p-1.5 z-50">
        <button data-persona="beginner" class="persona-opt w-full px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-500/15 transition">
          <div class="text-xs font-semibold">Beginner</div>
          <div class="text-[10px]" style="color:var(--text-2);">Plain-English purpose &amp; layers</div>
        </button>
        <button data-persona="developer" class="persona-opt w-full px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-500/15 transition">
          <div class="text-xs font-semibold">Developer</div>
          <div class="text-[10px]" style="color:var(--text-2);">Under-the-hood, DS &amp; wire payloads</div>
        </button>
        <button data-persona="techlead" class="persona-opt w-full px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-500/15 transition">
          <div class="text-xs font-semibold">Tech Lead</div>
          <div class="text-[10px]" style="color:var(--text-2);">Trade-offs, PULL vs PUSH &amp; swaps</div>
        </button>
        <button data-persona="manager" class="persona-opt w-full px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-500/15 transition">
          <div class="text-xs font-semibold">Manager</div>
          <div class="text-[10px]" style="color:var(--text-2);">Team ownership, SLA &amp; blast radius</div>
        </button>
      </div>
    </div>

    <!-- Single Tools Dropdown (Playgrounds Only) -->
    <div id="toolsWrap" class="relative">
      <button id="btnTools" class="px-2.5 py-1.5 rounded-xl border text-xs font-medium hover:bg-slate-500/10 transition" style="border-color: var(--border-subtle); color: var(--text-1);">⋯ Tools</button>
      <div id="toolsMenu" class="hidden absolute right-0 top-10 w-56 surface-glass rounded-2xl p-1.5 z-50 space-y-0.5">
        <button id="toolCheatSheet" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15 transition">📋 Design Cheat-Sheet</button>
        <button id="toolClearFaults" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15 transition">✓ Clear All Faults</button>
        <button id="toolToggleObs" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15 transition flex items-center justify-between">
          <span>📡 Telemetry Wires</span>
          <span id="obsToggleState" class="font-mono-tech text-[10px] font-semibold" style="color: var(--sig-sync);">ON</span>
        </button>
        <button id="toolSignals" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15 transition">Observability components</button>
        <button id="toolResetPos" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15 transition">↺ Reset Layout</button>
        <button data-report="Sequence" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15">Sequence</button>
        <button data-report="Data Diff" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15">Data Diff</button>
        <button data-report="Validate" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15">Validate</button>
        <button data-report="Compare" class="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-slate-500/15">Compare</button>
      </div>
    </div>
  </div>
</header>
<dialog id="studioDialog" class="surface-glass rounded-2xl p-5">
<button class="float-right" aria-label="Close">✕</button>
<h2 class="font-display text-sm font-bold"></h2><div id="dialogBody"></div></dialog>
</div>`;

export const byId = id => document.getElementById(id);
const routes = {playground:'/', concepts:'/?view=concepts', explorer:'/?view=explorer',
  interviews:'/?view=interview', references:'/?view=seminars&tab=references'};
export function closePopovers() {
  for (const id of ['personaMenu','toolsMenu','stageMenu','wiretapCard']) byId(id)?.classList.add('hidden');
  document.querySelectorAll('[aria-controls].popover-toggle').forEach(b=>b.setAttribute('aria-expanded','false'));
}

export function place(menu, x, y) {
  menu.classList.remove('hidden');
  menu.style.left = Math.max(12,Math.min(x,innerWidth-menu.offsetWidth-12))+'px';
  menu.style.top = Math.max(12,Math.min(y,innerHeight-menu.offsetHeight-12))+'px';
}

export function popover(id, target, prepare, alignRight=false) {
  const btn=byId(id), menu=byId(target);
  btn.setAttribute('aria-controls', target);
  btn.setAttribute('aria-expanded','false');
  btn.classList.add('popover-toggle');
  btn.onclick = event => {
    event.stopPropagation();
    const opening=menu.classList.contains('hidden');
    closePopovers();
    if (!opening) return;
    prepare?.();
    const r=btn.getBoundingClientRect();
    menu.classList.remove('hidden');
    place(menu,alignRight?r.right-menu.offsetWidth:r.left,r.bottom+8);
    btn.setAttribute('aria-expanded','true');
    if (!event.detail) menu.querySelector('button')?.focus();
  };
  menu.addEventListener('keydown', e=>{
    if (e.key==='Escape') {closePopovers();btn.focus();}
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const items=[...menu.querySelectorAll('button')];
    items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
  });
}

export function dialog(title,content) {
  const modal=byId('studioDialog');
  modal.querySelector('h2').textContent=title;
  byId('dialogBody').replaceChildren(content);
  modal.querySelector('button').onclick=()=>modal.close();
  modal.showModal();
}

export function mountShell(view, {onPersona, commands=[], onCommand}={}) {
  if (!byId('chrome')) {
    document.body.insertAdjacentHTML('beforeend',markup);
    byId('btnToggleRail').onclick=()=>{
      const expanded=byId('leftRail').classList.toggle('is-expanded');
      byId('btnToggleRail').setAttribute('aria-expanded',String(expanded));
      document.documentElement.style.setProperty('--studio-rail',expanded?'224px':'60px');
    };
    byId('btnTheme').onclick=()=>{
      const theme=document.documentElement.dataset.theme==='light'?'dark':'light';
      document.documentElement.dataset.theme=theme;
      document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#0B0F17':'#FFFFFF';
      try { localStorage.setItem('tmh.theme',theme); } catch {}
    };
    popover('btnPersona','personaMenu',null,true);
    popover('btnTools','toolsMenu',null,true);
    document.querySelectorAll('.persona-opt').forEach(b=>b.onclick=()=>{
      byId('personaLabel').textContent=b.firstElementChild.textContent;
      byId('personaLabel').title=b.lastElementChild.textContent;
      onPersona?.(b.dataset.persona);
      const hints={
        interviews:['Choose a skill to start a guided round.','Include coding and use the final review to compare solutions.','Try a design explanation with failure modes and a recovery plan.','Explain who was affected, what you decided and the measured outcome.'],
        references:['Start with the browser track.','Follow the checkout chapters from request to database.','Compare the service boundaries and retry behavior in checkout.','Use the chapter summaries to identify owners and delivery risks.'],
        concepts:['Follow the highlighted values after one operation.','Inspect the keys and compare a hit with a miss.','Compare the extra memory with the number of reads avoided.','Use the detailed experiments to compare work saved under load.']
      };
      const active=byId('leftRail').querySelector('[aria-current=page]').dataset.view;
      if(hints[active]){
        const host=document.querySelector('.coach-intro, .seminars>header>div, #workspace:has(#view-concepts:not(.hidden)) #view-concepts .kicker, #studioTabs:not([hidden]):not(:has(~ #thread .coach-intro)), .tools');
        if(!host)return;
        byId('personaHint')?.remove();
        const hint=document.createElement('span');
        hint.id='personaHint';hint.setAttribute('role','status');
        hint.textContent=hints[active][['beginner','developer','techlead','manager'].indexOf(b.dataset.persona)];
        host.append(hint);
      }
    });
    document.querySelectorAll('#leftRail .rail-btn').forEach(b=>{
      const label=b.querySelector('.rail-tooltip').textContent;
      b.setAttribute('aria-label',label);
      if(b.dataset.view){
        b.onclick=()=>location.assign(routes[b.dataset.view]);
        commands.push([label,b.onclick]);
      }
    });
    byId('btnCmd').onclick=onCommand || (()=>{
      const box=document.createElement('div'), input=document.createElement('input'), list=document.createElement('div');
      input.placeholder='Search views and actions';
      input.setAttribute('aria-label',input.placeholder);
      input.oninput=()=>{
        list.replaceChildren();
        for(const [label,action] of commands){
          if(!label.toLowerCase().includes(input.value.toLowerCase()))continue;
          const b=document.createElement('button');
          b.textContent=label;
          b.onclick=()=>{byId('studioDialog').close();action();};
          list.append(b);
        }
      };
      input.onkeydown=e=>{if(e.key==='Enter')list.firstChild?.click();};
      input.oninput();
      box.append(input,list);dialog('Command palette',box);input.focus();
    });
    document.addEventListener('click',e=>{if(!e.target.closest('#wiretapCard'))closePopovers();});
    addEventListener('resize',closePopovers);
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape')closePopovers();
      if(!onCommand && (e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault();byId('btnCmd').click();
      }
    });
  }
  byId('chrome').hidden=!view;
  if(!view)return;
  document.querySelectorAll('.rail-link').forEach(b=>{
    if(b.dataset.view===view){
      b.setAttribute('aria-current','page');
      byId('topTitle').textContent=b.getAttribute('aria-label');
    }else b.removeAttribute('aria-current');
  });
  byId('topStageBadge').classList.toggle('hidden',view!=='playground');
  byId('toolsWrap').classList.toggle('hidden',view!=='playground');
}
