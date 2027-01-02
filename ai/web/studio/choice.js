// Keep option markup and existing change handlers while using a themed listbox.
class HubChoice extends HTMLElement {
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:inline-block;max-width:100%;min-width:0;color:var(--text-1)}
      :host([hidden]){display:none}
      button{background:var(--bg-panel);border:1px solid var(--border-strong);border-radius:9px;color:inherit;font:inherit;padding:7px 10px;cursor:pointer;text-align:left;width:100%;overflow-wrap:anywhere}
      button:disabled{opacity:.55}
      button::after{content:' ▾';color:var(--accent-text)}
      [popover]{box-sizing:border-box;inset:auto;margin:0;border:1px solid var(--border-strong);border-radius:10px;background:var(--bg-panel);color:var(--text-1);max-width:calc(100vw - 24px);overflow:auto;padding:5px;box-shadow:var(--shadow-glass)}
      [role=option]{cursor:pointer;padding:6px 10px;border-radius:7px;overflow-wrap:anywhere}
      [role=option]:hover,[aria-selected=true]{background:var(--accent-soft);color:var(--accent-text)}
      :focus-visible{outline:2px solid var(--accent-text)}
      ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:var(--border-strong)}
    </style><button type="button" aria-controls="choices" aria-haspopup="listbox" aria-expanded="false"></button>
    <div popover id="choices" role="listbox"></div>`;
    this.btn=root.querySelector('button');
    this.menu=root.querySelector('[popover]');
    this.btn.onclick=()=>this.open();
    this.menu.ontoggle=e=>this.btn.setAttribute('aria-expanded',String(e.newState==='open'));
    root.addEventListener('keydown',e=>this.key(e));
    this.observer=new MutationObserver(()=>this.render());
  }
  connectedCallback(){
    this.observer.observe(this,{childList:true,attributes:true,attributeFilter:['disabled']});
    this.render();
  }
  disconnectedCallback(){this.observer.disconnect();clearTimeout(this.timer);}
  get options(){return [...this.querySelectorAll('option')];}
  get selectedIndex(){
    const index=this.options.findIndex(o=>this.current===undefined?o.hasAttribute('selected'):o.value===this.current);
    return Math.max(index,0);
  }
  get value(){return this.options[this.selectedIndex]?.value??'';}
  set value(v){this.current=String(v);this.render();}
  get disabled(){return this.hasAttribute('disabled');}
  set disabled(v){this.toggleAttribute('disabled',!!v);}
  render(){
    this.btn.disabled=this.disabled;
    this.btn.textContent=this.options[this.selectedIndex]?.textContent||'Choose';
    const label=this.getAttribute('aria-label')||this.parentElement?.firstChild?.textContent||'Choice';
    this.btn.setAttribute('aria-label',label+' · '+this.btn.textContent);
    this.menu.setAttribute('aria-label',label);
  }
  open(){
    if(this.menu.matches(':popover-open'))return;
    const index=this.selectedIndex;
    this.menu.replaceChildren(...this.options.map((option,i)=>{
      const item=document.createElement('div');
      item.setAttribute('role','option');
      item.setAttribute('aria-selected',String(i===index));
      item.tabIndex=-1;
      item.textContent=option.textContent;
      item.dataset.value=option.value;
      item.onclick=()=>{
        this.value=option.value;
        this.menu.hidePopover();
        this.btn.focus({preventScroll:true});
        this.dispatchEvent(new Event('change',{bubbles:true}));
      };
      return item;
    }));
    const r=this.btn.getBoundingClientRect();
    const up=r.bottom+260>innerHeight&&r.top>innerHeight-r.bottom;
    const width=Math.min(innerWidth-24,Math.max(r.width,214));
    Object.assign(this.menu.style,{width:width+'px',maxHeight:Math.min(300,(up?r.top:innerHeight-r.bottom)-18)+'px',
      left:Math.max(12,Math.min(r.left,innerWidth-width-12))+'px',top:up?'auto':r.bottom+4+'px',bottom:up?innerHeight-r.top+4+'px':'auto'});
    this.menu.showPopover();
    this.menu.children[index]?.focus();
  }
  key(e){
    if(e.key==='Tab'){this.menu.hidePopover();return;}
    if(e.key==='Escape'){this.menu.hidePopover();this.btn.focus();return;}
    if(['Enter',' '].includes(e.key)&&e.target!==this.btn){e.preventDefault();e.target.click();return;}
    const moves=['ArrowDown','ArrowUp','Home','End'];
    if(!moves.includes(e.key)&&(e.key.length!==1||e.key===' '||e.ctrlKey||e.metaKey))return;
    e.preventDefault();e.stopPropagation();
    this.open();
    const items=[...this.menu.children],i=items.indexOf(e.target);
    if(moves.includes(e.key)){
      const j=[i+1,i-1,0,items.length-1][moves.indexOf(e.key)];
      items[(j+items.length)%items.length]?.focus();
    }else{
      clearTimeout(this.timer);
      this.typedText=(this.typedText||'')+e.key.toLowerCase();
      items.find(v=>v.textContent.toLowerCase().startsWith(this.typedText))?.focus();
      this.timer=setTimeout(()=>this.typedText='',600);
    }
  }
}
customElements.define('hub-choice',HubChoice);
