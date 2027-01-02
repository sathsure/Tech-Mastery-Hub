import {mountShell,byId} from './shell.js';
import {positions} from '../lab/data.js';

const tabs=[...document.querySelectorAll('.lab-tab')];
const footer=document.createElement('div');
footer.className='lab-links';
footer.innerHTML='<a href="/?view=concepts&scenario=orders">Trace an order →</a><a href="/?view=concepts&scenario=cache">Cache experiment →</a><a href="/?view=concepts&scenario=bloom">Compare Bloom filters →</a>';
byId('lab-bloom').after(footer);
for(const tab of tabs)tab.onclick=()=>{
  for(const button of tabs){
    const on=button===tab;
    button.setAttribute('aria-pressed',String(on));
    byId('lab-'+button.dataset.lab).classList.toggle('hidden',!on);
  }
};
mountShell('concepts',{commands:tabs.map(t=>[t.textContent,t.onclick])});
tabs[0].click();

byId('seek').onclick=()=>{
  const input=byId('orderNumber');
  if(!input.value||!input.reportValidity())return;
  const id=Number(input.value), right=id>500000;
  const internal=byId('bt1');
  internal.classList.toggle('opacity-35',right);
  internal.nextElementSibling.classList.toggle('opacity-35',!right);
  const leaf=Math.floor((id-1)/1000);
  byId('bt2').textContent='Leaf '+(leaf+1)+' ['+(leaf*1000+1)+' … '+((leaf+1)*1000)+'] → Row #'+id+' · 3 page visits in this model';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    [byId('bt0'),right?internal.nextElementSibling:internal,byId('bt2')].forEach((el,i)=>
      el.animate([{boxShadow:'0 0 0 2px var(--accent-text)'},{boxShadow:'none'}],{delay:i*330,duration:700}));
};
const cache=new Map([404,303,202,101].map(id=>['order:'+id,true]));
function renderCache(){
  byId('lruSlots').replaceChildren(...[...cache.keys()].reverse().map((key,i)=>{
    const item=document.createElement('button');
    item.className='surface-panel rounded-xl p-3 font-mono-tech';
    item.textContent=(i===0?'MRU · ':i===3?'LRU · ':'')+key;
    item.onclick=()=>access(key);
    return item;
  }));
}
function access(key){
  const hit=cache.delete(key);
  const victim=cache.keys().next().value;
  if(!hit)cache.delete(victim);
  cache.set(key,true);
  byId('lruStatus').textContent=(hit?'HIT · promoted ':'MISS · read DB, evicted '+victim+' and cached ')+key+'. Exact LRU model. Redis samples eviction candidates.';
  renderCache();
}
renderCache();
document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>access(b.dataset.key));

const inserted=new Set(), bits=new Uint8Array(16);
function renderBits(marked=[]){
  byId('bloomBits').replaceChildren(...Array.from(bits,(value,i)=>{
    const cell=document.createElement('div');
    cell.className='surface-panel rounded-lg p-2';
    cell.textContent=i+' · '+value;
    if(marked.includes(i))cell.style.color='var(--sig-sync)';
    return cell;
  }));
}
function probe(add){
  const key=byId('bloomInput').value.trim();
  if(!key)return;
  const indices=positions(key,bits.length,2);
  if(add){inserted.add(key);for(const i of indices)bits[i]=1;}
  renderBits(indices);
  const maybe=indices.every(i=>bits[i]);
  byId('bloomMsg').textContent='Bits '+indices.join(', ')+' · '+(add?'Inserted':!maybe?'Definitely absent':inserted.has(key)?'Possibly present · confirmed by lookup':'Possibly present · false positive on lookup');
}
renderBits();
byId('insert').onclick=()=>probe(true);
byId('lookup').onclick=()=>probe(false);
