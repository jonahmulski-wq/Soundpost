/* Free vs Paid: THE rules table (FEATURES), the current plan, and canUse().
   To change what is free, edit only FEATURES below (and each sound's or picture's tier in catalog.js). plan.js puts the locks on screen from these.
   Each line: tier ('free' or 'subscriber'), name (used in "<name> is part of the paid version.") and the control it locks:
     on   = ids of switches, buttons or file pickers that are locked as a whole
     list = id of a drop-down; tier applies to its options except the values in `keep`, which are always free
   pitch = short wording for the upgrade box's list of what the paid version adds (shown while the line is paid).
   Plan today: the test page has a Free / Paid switch (remembered on the phone); the live page is always Paid, so nothing is
   locked there until real payments exist. Later (RevenueCat) the plan comes from what the user has bought.
   See the project doc "Soundpost – Free vs Paid Plan". */
import {TEST} from './util.js';

export const FREE_REC_S=30;   // free recordings and uploaded sounds stop at this many seconds
export const PAID_REC_S=120;  // paid limit for now
export const FEATURES={  // the order here is the order of the upgrade box's list
  longRec:     {tier:'subscriber',name:'Longer recordings',pitch:'longer recordings'},  // limits: FREE_REC_S, PAID_REC_S above
  repeats:     {tier:'subscriber',name:'Repeating the clip',list:'reps',keep:['1'],pitch:'repeats'},  // '1' = 0 repeats (plays once)
  moreSounds:  {tier:'subscriber',name:'More background sounds',pitch:'more sounds'},   // which ones: tier in catalog.js
  reverbStyles:{tier:'subscriber',name:'More reverb styles',list:'room',keep:['2'],pitch:'reverb styles'},  // '2' = Hall
  octaveDown:  {tier:'subscriber',name:'One octave lower and Both octaves',list:'oct',keep:['up'],pitch:'more octave choices'},
  allMotion:   {tier:'subscriber',name:'All zoom and pan options',list:'vmotion',keep:['zin','still'],pitch:'zoom and pan options'},
  morePictures:{tier:'subscriber',name:'More pictures',pitch:'more pictures'},         // which ones: tier in catalog.js (all free today)
  ownPhoto:    {tier:'subscriber',name:'Uploading your own photos',on:['pimg'],pitch:'your own photos'},
  upload:      {tier:'free',name:'Choosing an audio file',on:['file']},
  tame:        {tier:'free',name:'Taming harsh notes',on:['comp']},
  volume:      {tier:'free',name:'Changing the volume',on:['volon']},
  echo:        {tier:'free',name:'Echo',on:['echo']},
  reverb:      {tier:'free',name:'Reverb',on:['rev']},
  repeat:      {tier:'free',name:'Repeat the clip',on:['rep']},
  repeatInTime:{tier:'free',name:'Repeat in time',on:['repbeat']},
  octave:      {tier:'free',name:'The octave layer',on:['octon']},
  background:  {tier:'free',name:'Background sounds',on:['wat']},
  shareMp3:    {tier:'free',name:'Sharing audio',on:['share','dl']},
  video:       {tier:'free',name:'Making videos',on:['vmake']},
};

let ls=null;try{ls=localStorage}catch(e){}
export let plan=TEST?((ls&&ls.getItem('sp-plan'))||'free'):'paid';
export function setPlan(p){plan=p;try{ls&&ls.setItem('sp-plan',p)}catch(e){}}
/* f: a feature name from FEATURES, or a media item from the catalog */
export function canUse(f){if(plan==='paid')return true;const t=typeof f==='string'?FEATURES[f]?.tier:f&&f.tier;return!t||t==='free'}
export const recLimit=()=>canUse('longRec')?PAID_REC_S:FREE_REC_S;
