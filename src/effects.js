/* Effects: octave layer, repeat seams, low cut, echo, reverb, tame (compressor), volume, background sound. render() turns raw into the finished sound. */
import {ASSET_BASE,media} from './catalog.js';
import {raw} from './record.js';
import {RP,XF,repPlan} from './repeat/repeat.js';
import {$,AC,dB} from './util.js';

const bgBuf={};export let bgStatus='';
/* Octave layer: overlapping 60 ms slices, read at r times the speed. Each slice's start is nudged (up to 12 ms) to where it
   lines up best with the slice before it; slices that don't line up cancel each other and make a fast trill. */
function pitch(d,r,sr){const W=Math.floor(sr*.06)&~1,H=W>>1,D=Math.floor(sr*.012),N=d.length,o=new Float32Array(N),win=new Float32Array(W);
  for(let i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);
  const at=p=>{if(p<0||p>=N-1)return 0;const i=p|0,f=p-i;return d[i]*(1-f)+d[i+1]*f};
  let prev=null;  // where the last slice was read from
  for(let s=-H;s<N;s+=H){let p=s;
    if(prev!==null){const q=prev+H*r;  // the last slice carries on from here
      const ref=new Float32Array(H);for(let i=0;i<H;i++)ref[i]=at(q+i*r);
      const score=(l,step)=>{let c=0,e=1e-12;for(let i=0;i<H;i+=step){const x=at(s+l+i*r);c+=x*ref[i];e+=x*x}return c/Math.sqrt(e)};
      let best=0,top=score(0,4);for(let l=-D;l<=D;l+=4){const v=score(l,4);if(v>top){top=v;best=l}}  // rough search, then fine
      const mid=best;top=score(mid,1);for(let l=mid-3;l<=mid+3;l++){const v=score(l,1);if(v>top){top=v;best=l}}
      p=s+best}
    prev=p;for(let i=0;i<W;i++){const oi=s+i;if(oi>=0&&oi<N)o[oi]+=win[i]*at(p+i*r)}}
  return o}

function ir(c,secs,sr){const n=Math.floor(secs*sr),b=c.createBuffer(1,n,sr),x=b.getChannelData(0);
  for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);return b}

/* Background sound: load once, then loop it for the whole clip with a tiny fade-in and a fade-out at the end. */
async function bgData(k,N,sr){
  if(!bgBuf[k]){const r=await fetch(ASSET_BASE+media(k).file);if(!r.ok)throw new Error('HTTP '+r.status);bgBuf[k]=await AC().decodeAudioData(await r.arrayBuffer())}
  const T=N/sr,fi=Math.min(.06,T/4),fo=Math.min(1,T*.4),oc=new OfflineAudioContext(1,N,sr),s=oc.createBufferSource(),g=oc.createGain();
  s.buffer=bgBuf[k];s.loop=true;g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(1,fi);g.gain.setValueAtTime(1,Math.max(fi,T-fo));g.gain.linearRampToValueAtTime(0,T);
  s.connect(g);g.connect(oc.destination);s.start();return(await oc.startRendering()).getChannelData(0)}
/* Repeat is on and set to at least 1 repeat (0 repeats = play once, the free choice) */
export const repOn=()=>$('rep').checked&&+$('reps').value>1;
let oct={};  // last octave layer, reused while only other settings change
export async function render(){const n=raw.data.length,s0=Math.floor(n*$('ts').value/1000),rp=repOn()?repPlan():{fix:'',ext:0,fade:0,gap:0};
  let d=raw.data.slice(s0,Math.min(n,Math.floor(n*$('te').value/1000)+Math.round(rp.ext*raw.sr))),off=s0;const sr=raw.sr;let s0s=0;for(let i=0;i<d.length;i++)s0s+=d[i]*d[i];const before=dB(Math.sqrt(s0s/Math.max(1,d.length)));
  if($('octon').checked){const v=$('oct').value,rr=v==='both'?[2,.5]:[v==='up'?2:.5];  // BOTH-OCTAVES: 'both' adds the two layers, each at .7 so together they are about as loud as one
    if(oct.src!==raw.data||oct.s0!==s0||oct.n!==d.length||oct.v!==v)oct={src:raw.data,s0,n:d.length,v,sh:rr.map(r=>pitch(d,r,sr))};
    const m=+$('octmix').value/100,g=rr.length>1?.7*m:m,y=new Float32Array(d.length);
    for(let i=0;i<d.length;i++){let a=0;for(const sh of oct.sh)a+=sh[i];y[i]=d[i]*(1-.35*m)+a*g}d=y}
  RP.plan=null;
  if(repOn()){const n=+$('reps').value,X=Math.min(Math.floor(sr*XF),Math.floor(d.length/4)),G=Math.round(rp.gap*sr),L=G?d.length+G:d.length-X,c=d.slice(),y=new Float32Array(L*(n-1)+c.length);
    for(let i=0;i<X;i++){const g=Math.sin(Math.PI/2*i/X);c[i]*=g;c[c.length-1-i]*=g}
    const F=Math.min(Math.round(rp.fade*sr),Math.floor(c.length/3));for(let i=0;i<F;i++)c[c.length-1-i]*=.5-.5*Math.cos(Math.PI*i/F);  // gentle fade-out (breathing room c)
    for(let k=0;k<n;k++)for(let i=0;i<c.length;i++)y[k*L+i]+=c[i];d=y;RP.plan={P:L/sr,len:c.length/sr,...rp}}
  const echo=$('echo').checked,rev=$('rev').checked,dl=+$('edelay').value/1000,fb=+$('efb').value/100,rs=+$('room').value;
  const tail=(echo?dl*7:0)+(rev?rs:0)+.1,oc=new OfflineAudioContext(1,Math.ceil(d.length+tail*sr),sr);
  const buf=oc.createBuffer(1,d.length,sr);buf.copyToChannel(d,0);
  const src=oc.createBufferSource();src.buffer=buf;let head=src;
  let node=head;
  if(echo){const mix=oc.createGain(),del=oc.createDelay(2),g=oc.createGain(),w=oc.createGain();
    del.delayTime.value=dl;g.gain.value=fb;w.gain.value=+$('emix').value/100;
    head.connect(mix);head.connect(del);del.connect(g);g.connect(del);del.connect(w);w.connect(mix);node=mix}
  const og=oc.createGain();node.connect(og);
  if(rev){const cv=oc.createConvolver(),w=oc.createGain();cv.buffer=ir(oc,rs,sr);w.gain.value=+$('revmix').value/100*1.2;node.connect(cv);cv.connect(w);w.connect(og)}
  let last=og;
  if($('comp').checked){const am=+$('camt').value/100,cp=oc.createDynamicsCompressor();cp.threshold.value=-10-am*30;cp.ratio.value=4+am*14;cp.attack.value=.003;cp.release.value=.15;cp.knee.value=10;og.connect(cp);last=cp}
  last.connect(oc.destination);
  const N=oc.length;
  src.start();
  const y=(await oc.startRendering()).getChannelData(0).slice();let pk=0;
  for(let i=0;i<y.length;i++)pk=Math.max(pk,Math.abs(y[i]));let ss=0;for(let i=0;i<y.length;i++)ss+=y[i]*y[i];const rms=Math.sqrt(ss/Math.max(1,y.length));
  if(pk>0){const gn=Math.min(.7/pk,.12/Math.max(rms,1e-6));for(let i=0;i<y.length;i++)y[i]*=gn}
  const vg=Math.pow(10,($('volon').checked?+$('vol').value:0)/20),sc=v=>Math.abs(v)<.8?v:Math.sign(v)*(.8+.2*Math.tanh((Math.abs(v)-.8)/.2));
  for(let i=0;i<y.length;i++)y[i]=sc(y[i]*vg);
  bgStatus='';
  if($('wat').checked){try{const w=await bgData($('wsel').value,y.length,sr);let vs=0,ws=0;for(let i=0;i<y.length;i++){vs+=y[i]*y[i];ws+=w[i]*w[i]}
      const gw=(+$('watmix').value/100)*(media($('wsel').value).vol||1)*.375*Math.max(Math.sqrt(vs/y.length),.01)/Math.max(Math.sqrt(ws/y.length),1e-6);let mp=0;
      for(let i=0;i<y.length;i++){y[i]+=w[i]*gw;mp=Math.max(mp,Math.abs(y[i]))}
      if(mp>.9){const k=.9/mp;for(let i=0;i<y.length;i++)y[i]*=k}
      bgStatus='OK'}catch(e){bgStatus='Failed: '+(e&&e.message||e)}}
  let s2=0,p2=0;for(let i=0;i<y.length;i++){s2+=y[i]*y[i];p2=Math.max(p2,Math.abs(y[i]))}
  return{data:y,sr,st:{before,after:dB(Math.sqrt(s2/Math.max(1,y.length))),peak:dB(p2)}}}

