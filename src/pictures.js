/* Video pictures: the built-in photos (public/pictures/, listed in the catalog with a focus point), the picture picker, uploading your own photo.
   Focus (fx, fy: 0–1 across and down) is the part of the photo to keep when the video shape crops it. */
import {ASSET_BASE,mediaOf} from './catalog.js';
import {vblob,vext,vinfo} from './export/video.js';
import {$,TEST,kb,vm} from './util.js';

const PICS=mediaOf('picture').map((m,i)=>{const img=new Image();img.decoding='async';img.src=ASSET_BASE+m.file;return{...m,num:i+1,img}});
export let pic={kind:PICS[0].id,num:1,img:PICS[0].img,fx:PICS[0].fx,fy:PICS[0].fy};
const vchg=()=>{if(vblob)vm('Settings changed. Tap Make Video to update your video.')};
export const vname=()=>'Soundpost'+(pic.name?' '+pic.name:'')+(TEST&&vinfo?' '+vinfo.ID:'')+'.'+vext;
export function paint(g,w,h){const im=pic.img,iw=im.naturalWidth||im.width||1,ih=im.naturalHeight||im.height||1,sc=Math.max(w/iw,h/ih),dw=iw*sc,dh=ih*sc,
  fx=pic.fx??.5,fy=pic.fy??.5,x=Math.min(0,Math.max(w-dw,w/2-fx*dw)),y=Math.min(0,Math.max(h-dh,h/2-fy*dh));g.fillStyle='#000';g.fillRect(0,0,w,h);if(iw>1)g.drawImage(im,x,y,dw,dh)}
export const picReady=()=>pic.img.complete?Promise.resolve():pic.img.decode().catch(()=>{});
PICS.forEach((p,i)=>{
  const b=document.createElement('button'),t=document.createElement('img'),n=document.createElement('span');b.type='button';b.title=p.num+'. '+p.name;b.setAttribute('aria-label',b.title);
  t.src=p.img.src;t.alt='';t.style.objectPosition=(p.fx*100)+'% '+(p.fy*100)+'%';n.className='pnum';n.textContent=p.num;b.append(t,n);
  b.onclick=()=>{pic={kind:p.id,num:p.num,img:p.img,fx:p.fx,fy:p.fy};vchg();[...$('pics').children].forEach(x=>x.classList.toggle('sel',x===b))};if(i===0)b.classList.add('sel');$('pics').appendChild(b)});
$('pimg').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{pic={kind:'own',num:0,img:im,fx:.5,fy:.5,name:f.name.replace(/\.[^.]+$/,'').trim(),px:im.naturalWidth+'x'+im.naturalHeight,kb:kb(f.size)};[...$('pics').children].forEach(x=>x.classList.remove('sel'));vm(vblob?'Your photo is selected. Tap Make Video to update your video.':'Your photo is selected.')};im.src=URL.createObjectURL(f)};
['vshape','vmotion'].forEach(id=>$(id).addEventListener('change',vchg));
