/* Free vs Paid: which features are free and which are for subscribers, the current plan, and canUse().
   canUse() is the one check the app asks before offering a feature or a media item (items carry their own tier).
   Plan today: the test page has a Free / Paid switch (remembered on the phone); the live page is always Paid, so nothing is
   locked there until real payments exist. Later (RevenueCat) the plan comes from what the user has bought.
   See the project doc "Soundpost – Free vs Paid Plan". */
import {TEST} from './util.js';

export const FREE_REC_S=30;   // free recordings and uploaded sounds stop at this many seconds
export const PAID_REC_S=120;  // paid limit for now
export const FEATURES={
  record:'free',upload:'free',trim:'free',tame:'free',volume:'free',
  echo:'free',reverb:'free',repeat:'free',repeatInTime:'free',octave:'free',background:'free',
  shareMp3:'free',video:'free',
  ownPhoto:'subscriber',longRec:'subscriber',
  reverbStyles:'subscriber',  // free keeps Hall only
  allMotion:'subscriber',     // free keeps Still and Zoom in
  repeats:'subscriber',       // free: Repeat the clip shows 0 repeats (plays once)
  octaveDown:'subscriber',    // free keeps One octave higher
};

let ls=null;try{ls=localStorage}catch(e){}
export let plan=TEST?((ls&&ls.getItem('sp-plan'))||'free'):'paid';
export function setPlan(p){plan=p;try{ls&&ls.setItem('sp-plan',p)}catch(e){}}
/* f: a feature name from FEATURES, or a media item from the catalog */
export function canUse(f){if(plan==='paid')return true;const t=typeof f==='string'?FEATURES[f]:f&&f.tier;return!t||t==='free'}
export const recLimit=()=>canUse('longRec')?PAID_REC_S:FREE_REC_S;
