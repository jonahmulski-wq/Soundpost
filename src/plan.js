/* Free vs Paid on screen: the lock marks on paid choices, the upgrade box, and the test page's Free / Paid switch.
   Which things are paid: FEATURES in features.js, the `locked` list below (which options stay free), and each catalog item's tier. */
import {mediaOf} from './catalog.js';
import {FREE_REC_S,canUse,plan,setPlan} from './features.js';
import {$,TEST,msg} from './util.js';

const LOCK=' 🔒';
const sounds=mediaOf('sound');
/* Is this option of this list paid (and the user on Free)? */
const locked={
  wsel:v=>!canUse(sounds.find(m=>m.id===v)),
  room:v=>!canUse('reverbStyles')&&!['2'].includes(v),
  vmotion:v=>!canUse('allMotion')&&!['zin','still'].includes(v),
  reps:v=>!canUse('repeats')&&v!=='1',
  oct:v=>!canUse('octaveDown')&&v==='down',
};
const WHAT={wsel:'More background sounds',room:'More reverb styles',vmotion:'All zoom and pan options',reps:'Repeating the clip',oct:'One octave lower'};

/* Upgrade box (placeholder until payments exist) */
export function upsell(what){$('upgT').textContent=what+' is part of the paid version.';$('upg').hidden=false;$('upgN').focus()}
$('upgN').onclick=()=>{$('upg').hidden=true};
$('upgY').onclick=()=>{$('upg').hidden=true;msg(TEST?'Payments aren’t set up yet. To try the paid features, switch Plan to Paid at the top of the page.':'Upgrades are coming soon.')};

/* Background sounds list: numbered, names from the catalog */
$('wsel').replaceChildren(...sounds.map((m,i)=>new Option((i+1)+'. '+m.name,m.id)));

function marks(){
  Object.keys(locked).forEach(id=>{const s=$(id);[...s.options].forEach(o=>{o.dataset.n??=o.text;o.text=o.dataset.n+(locked[id](o.value)?LOCK:'')});
    if(locked[id](s.value)){s.value=[...s.options].find(o=>!locked[id](o.value)).value;s.dispatchEvent(new Event('input',{bubbles:true}))}  // switched to Free: go back to a free choice
    s.dataset.ok=s.value});
  $('pimglk').textContent=canUse('ownPhoto')?'':LOCK;
  $('reclim').textContent=canUse('longRec')?'':'Free version: recordings up to '+FREE_REC_S+' seconds.';
  if(TEST)$('plansel').value=plan}
/* Choosing a locked option: stay on the last free choice and show the upgrade box */
Object.keys(locked).forEach(id=>{const s=$(id);s.addEventListener('change',e=>{if(locked[id](s.value)){e.stopImmediatePropagation();s.value=s.dataset.ok;upsell(WHAT[id])}else s.dataset.ok=s.value},true)});
$('pimg').addEventListener('click',e=>{if(!canUse('ownPhoto')){e.preventDefault();upsell('Uploading your own photos')}});

if(TEST){$('planbox').hidden=false;$('plansel').onchange=()=>{setPlan($('plansel').value);marks();msg('Plan switched to '+($('plansel').value==='paid'?'Paid':'Free')+'.')}}
marks();
