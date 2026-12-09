/* Free vs Paid on screen: lock marks, the upgrade box, and the test page's Free / Paid switch.
   Nothing here decides what is paid: that is FEATURES in features.js and each catalog item's tier. */
import {mediaOf} from './catalog.js';
import {FEATURES,FREE_REC_S,canUse,plan,setPlan} from './features.js';
import {pic} from './pictures.js';
import {$,TEST,msg} from './util.js';

const LOCK='🔒 ';  // always goes on the left of the text or number
const sounds=mediaOf('sound'),pictures=mediaOf('picture');
const rules=Object.entries(FEATURES);

/* Upgrade box (placeholder until payments exist). Its list of paid things comes from the rules table. */
const join=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a.at(-1);
const hasPaid=(key,f)=>f.tier!=='free'&&(key!=='morePictures'||pictures.some(p=>p.tier!=='free'));
const pitches=rules.filter(([k,f])=>f.pitch&&hasPaid(k,f)).map(([,f])=>f.pitch);
document.querySelector('#upg .upgs').textContent=pitches.length?'The paid version adds '+join(pitches)+'.':'';
export function upsell(what){$('upgT').textContent=what+' is part of the paid version.';$('upg').hidden=false;$('upgN').focus()}
$('upgN').onclick=()=>{$('upg').hidden=true};
$('upgY').onclick=()=>{$('upg').hidden=true;msg(TEST?'Payments aren’t set up yet. To try the paid features, switch Plan to Paid at the top of the page.':'Upgrades are coming soon.')};

/* Background sounds list: numbered, names from the catalog */
$('wsel').replaceChildren(...sounds.map((m,i)=>new Option((i+1)+'. '+m.name,m.id)));

/* Drop-downs with paid choices: id -> {is this value locked?, name for the upgrade box} */
const lists={wsel:{locked:v=>!canUse(sounds.find(m=>m.id===v)),name:FEATURES.moreSounds.name}};
rules.forEach(([key,f])=>{if(f.list)lists[f.list]={locked:v=>!canUse(key)&&!f.keep.includes(v),name:f.name}});
/* Whole controls: switches, buttons and file pickers */
const controls=rules.flatMap(([key,f])=>(f.on||[]).map(id=>({key,id,name:f.name,el:$(id),label:null})));
const fire=(el,...types)=>types.forEach(t=>el.dispatchEvent(new Event(t,{bubbles:true})));

/* The text each lock mark goes after: a switch's label, a button itself, or a file picker's label */
function labelOf(el){
  if(el.tagName==='BUTTON')return el;
  const mark=document.createElement('span');
  if(el.type==='file'){const l=el.closest('label'),t=l.firstChild;if(t&&t.nodeType===3)t.textContent=t.textContent.replace(/:\s*$/,'');l.prepend(mark)}
  else el.after(mark);  // right after the switch, so the lock sits before its text
  return mark}
if($('pimglk'))$('pimglk').remove();
controls.forEach(c=>{c.label=labelOf(c.el)});

/* Pictures: the picker's buttons are in catalog order */
const picButtons=[...$('pics').children];
const picLocked=p=>!canUse(p)||(p.tier!=='free'&&!canUse('morePictures'));

function marks(){
  Object.entries(lists).forEach(([id,l])=>{const s=$(id);[...s.options].forEach(o=>{o.dataset.n??=o.text;o.text=(l.locked(o.value)?LOCK:'')+o.dataset.n});
    if(l.locked(s.value)){const free=[...s.options].find(o=>!l.locked(o.value));if(free){s.value=free.value;fire(s,'input','change')}}  // switched to Free: go back to a free choice
    s.dataset.ok=s.value});
  controls.forEach(c=>{const off=!canUse(c.key);
    if(c.label===c.el){c.el.dataset.n??=c.el.textContent;if(off)c.el.textContent=LOCK+c.el.dataset.n;else if(c.el.textContent.startsWith(LOCK))c.el.textContent=c.el.dataset.n}
    else c.label.textContent=off?(c.el.type==='file'?LOCK:' 🔒'):'';
    if(off&&c.el.type==='checkbox'&&c.el.checked){c.el.checked=false;fire(c.el,'input','change')}});
  picButtons.forEach((b,i)=>{b.querySelector('.pnum').textContent=(picLocked(pictures[i])?LOCK:'')+(i+1)});
  const now=pictures.findIndex(p=>p.id===pic.kind);
  if(pic.kind==='own'?!canUse('ownPhoto'):picLocked(pictures[now])){const i=pictures.findIndex(p=>!picLocked(p));if(i>=0){$('pimg').value='';picButtons[i].click()}}
  $('reclim').textContent=canUse('longRec')?'':'Free version: recordings up to '+FREE_REC_S+' seconds.';
  if(TEST)$('plansel').value=plan}

/* Tapping something locked shows the upgrade box instead (these run before the app's own handlers) */
const stop=(e,name)=>{e.preventDefault();e.stopImmediatePropagation();upsell(name)};
Object.entries(lists).forEach(([id,l])=>{const s=$(id);s.addEventListener('change',e=>{if(l.locked(s.value)){e.stopImmediatePropagation();s.value=s.dataset.ok;upsell(l.name)}else s.dataset.ok=s.value},true)});
controls.forEach(c=>c.el.addEventListener('click',e=>{if(!canUse(c.key))stop(e,c.name)},true));
picButtons.forEach((b,i)=>b.addEventListener('click',e=>{if(picLocked(pictures[i]))stop(e,FEATURES.morePictures.name)},true));

if(TEST){$('planbox').hidden=false;$('plansel').onchange=()=>{setPlan($('plansel').value);marks();msg('Plan switched to '+($('plansel').value==='paid'?'Paid':'Free')+'.')}}
marks();
