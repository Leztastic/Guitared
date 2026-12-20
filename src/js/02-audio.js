/* ═════ AUDIO ═════ */
function _curve(n,fn){const c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=fn(x)}return c}
let AC=null,MG,PB,MB,SB,RB,BB,busy=0,PLK=[],GLIMIN=null,GCOMP=null,GAN=null,VOICES=[],CH={};
const VOICE_MAX=24,KSC=new Map(),KSC_MAX=48,TONE_CURVE=_curve(2048,x=>Math.tanh(x)),LIN_CURVE=_curve(2048,x=>x);
function masterCurve(){return _curve(2048,x=>.97*Math.tanh(x*1.25)/Math.tanh(1.25))}
function audio(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});MG=AC.createGain();MG.gain.value=sound?1:0;MG.connect(AC.destination);
PB=AC.createGain();PB.gain.value=st.vol;
GLIMIN=AC.createGain();GLIMIN.gain.value=1;GCOMP=AC.createDynamicsCompressor();GCOMP.threshold.value=-8;GCOMP.knee.value=0;GCOMP.ratio.value=20;GCOMP.attack.value=.002;GCOMP.release.value=.09;
const ml=AC.createWaveShaper();ml.curve=masterCurve();ml.oversample='2x';GAN=AC.createAnalyser();GAN.fftSize=4096;GAN.smoothingTimeConstant=0;
GLIMIN.connect(GCOMP);GCOMP.connect(ml);ml.connect(PB);ml.connect(GAN);PB.connect(MG);
MB=AC.createGain();MB.gain.value=.85;MB.connect(MG);SB=AC.createGain();SB.gain.value=.8;SB.connect(MG);
RB=AC.createGain();RB.gain.value=.7;RB.connect(MG);BB=AC.createGain();BB.gain.value=.7;BB.connect(MG)}
if(AC.state==='suspended')AC.resume();return AC}
function mark(t,d){const e=performance.now()+Math.max(0,t-AC.currentTime)*1000+d*1000+110;if(e>busy)busy=e}
function killVoice(r,t,fade){if(!r)return;const f=fade||.03;try{const g=r.g.gain,cur=Math.max(g.value,.0001);g.cancelScheduledValues(t);g.setValueAtTime(cur,t);g.gain.exponentialRampToValueAtTime(.0001,t+f);r.src.stop(t+f+.01)}catch(e){}}
function stopPlucks(){if(!AC){PLK=[];VOICES.length=0;return}const t=AC.currentTime;
VOICES.slice().forEach(r=>killVoice(r,t,.045));VOICES.length=0;busy=Math.min(busy,performance.now()+90)}
/* ── Guitar voices: Karplus-Strong string model + per-tone amp, cabinet and master bus ──
   Each tone: ring/damp/t60/exc and optional oct (octave string) or sub (sub octave string) shape the string.
   Amp stage: drive into a tanh waveshaper, then low/mid/high biquad tone stack, then a speaker cabinet
   (low cut, 4th-order lowpass, presence peak). The summed output hits a soft limiter and a per-tone trim.
   Tone ids, names and the saved-tone behaviour are unchanged. */
const TONES={
ac:{ring:1.55,damp:.42,t60:2.2,exc:.55,drive:1,loF:130,loG:2.5,midF:2400,midG:1.5,midQ:1,hiF:6000,hiG:2,cut:70,cab:7500,prF:4500,prG:3,prQ:1.1,trim:1.39},
el:{ring:1.5,damp:.36,t60:2.5,exc:.68,drive:1.2,loF:110,loG:0,midF:3200,midG:3,midQ:1.1,hiF:5500,hiG:4,cut:90,cab:6800,prF:4200,prG:4,prQ:1.1,trim:1.02},
hi:{ring:1.35,damp:.46,t60:2,exc:.6,drive:6,loF:110,loG:1,midF:900,midG:-2,midQ:1,hiF:3200,hiG:3,cut:95,cab:5200,prF:3000,prG:4,prQ:1.1,trim:0.43},
sf:{ring:1.45,damp:.64,t60:1.4,exc:.3,drive:1,loF:150,loG:2,midF:800,midG:-1,midQ:1,hiF:2500,hiG:-5,cut:60,cab:3000,prF:2000,prG:1,prQ:1,trim:1.88},
tubeCrunch:{ring:1.3,damp:.43,t60:2,exc:.62,drive:3.5,loF:130,loG:3,midF:1200,midG:5,midQ:1.4,hiF:3500,hiG:1,cut:90,cab:5200,prF:2800,prG:3,prQ:1.1,trim:0.46},
chorus80s:{ring:1.5,damp:.4,t60:2.4,exc:.58,drive:1,loF:110,loG:1,midF:500,midG:-1,midQ:1,hiF:5500,hiG:3,cut:85,cab:7200,prF:4200,prG:1,prQ:1,chorus:true,trim:1.33},
fuzzDoom:{ring:1.35,damp:.5,t60:2.2,exc:.62,drive:12,loF:150,loG:6,midF:700,midG:3,midQ:1,hiF:3500,hiG:-2,cut:75,cab:3800,prF:2500,prG:2,prQ:1,trim:0.2},
shimmer12:{ring:1.55,damp:.34,t60:2.6,exc:.72,drive:1,oct:true,loF:100,loG:1,midF:2000,midG:2,midQ:1,hiF:7000,hiG:6,cut:100,cab:8500,prF:5000,prG:4,prQ:1.1,trim:1.31},
britishCrunch:{ring:1.3,damp:.43,t60:2,exc:.66,drive:4.5,loF:120,loG:3,midF:1500,midG:5,midQ:1.2,hiF:4200,hiG:2,cut:95,cab:5500,prF:3200,prG:4,prQ:1.1,trim:0.4},
tightRhythm:{ring:.45,damp:.48,t60:.5,exc:.7,drive:7,preCut:110,loF:140,loG:2,midF:650,midG:-3,midQ:1,hiF:3800,hiG:4,cut:110,cab:5000,prF:3000,prG:5,prQ:1.1,trim:0.89},
scoopedThrash:{ring:1.25,damp:.44,t60:1.8,exc:.7,drive:8,loF:110,loG:3,midF:750,midG:-10,midQ:1.2,hiF:4800,hiG:5,cut:95,cab:5600,prF:3600,prG:5,prQ:1.1,trim:0.4},
leadBoost:{ring:1.5,damp:.42,t60:3,exc:.64,drive:5,loF:120,loG:1,midF:1800,midG:8,midQ:1.6,hiF:4500,hiG:3,cut:100,cab:6200,prF:3800,prG:5,prQ:1.1,trim:0.29},
subDrop:{ring:1.5,damp:.48,t60:2.6,exc:.5,drive:2.5,sub:true,loF:85,loG:12,midF:500,midG:-1,midQ:1,hiF:3000,hiG:0,cut:30,cab:4500,prF:2500,prG:1,prQ:1,trim:0.56},
extremeDistortion:{ring:1.2,damp:.46,t60:1.6,exc:.72,drive:18,preCut:160,loF:140,loG:2,midF:700,midG:-4,midQ:1,hiF:4500,hiG:4,cut:160,cab:3800,prF:3400,prG:6,prQ:1.1,trim:0.27},
arcadeLead:{ring:1.4,damp:.4,t60:2.2,exc:.65,drive:5,loF:120,loG:1,midF:1800,midG:5,midQ:1.4,hiF:5000,hiG:4,cut:100,cab:6500,prF:3800,prG:4,prQ:1.1,trim:0.32}
};
function ksSynth(f,sr,s,t60,ring,opt){
 const mute=!!(opt&&opt.mute),dur=Math.max(.12,mute?Math.min(ring,.32):ring),n=Math.max(8,Math.floor(dur*sr)),out=new Float32Array(n);
 const P=sr/f;if(!(P>2.05)||!isFinite(P))return out;
 const d=Math.max(.05,Math.min(.95,s.damp==null?.45:s.damp)),w=2*Math.PI*f/sr;
 const ph=Math.atan2(-d*Math.sin(w),(1-d)+d*Math.cos(w)),pd=Math.max(.05,-ph/w),D=Math.max(1.05,P-pd);
 const g=Math.min(.99995,Math.pow(.001,1/(f*Math.max(.08,mute?.08:t60))));
 const excN=Math.max(1,Math.min(Math.floor(P),Math.floor(sr*.03))),ex=new Float32Array(excN);
 let seed=(Math.round(f*7)+Math.round(sr))>>>0||1;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2147483648-1};
 let lp=0,ek=s.exc==null?.55:s.exc;
 for(let i=0;i<excN;i++){const wn=rnd();lp+=(wn-lp)*ek;const env=Math.min(1,i/(sr*.0008+1))*Math.min(1,(excN-i)/(excN*.25+1));ex[i]=lp*env}
 let prevS=0;
 for(let i=0;i<n;i++){
  const idx=i-D;let sCur=0;
  if(idx>=0){const i0=Math.floor(idx),fr=idx-i0;sCur=out[i0]*(1-fr)+out[i0+1]*fr}
  const sm=sCur*(1-d)+prevS*d;prevS=sCur;
  let v=g*sm;if(i<excN)v+=ex[i];out[i]=v;
 }
 let pk=0;for(let i=0;i<n;i++){const a=Math.abs(out[i]);if(a>pk)pk=a}
 if(pk>1e-6){const k=.85/pk;for(let i=0;i<n;i++)out[i]*=k}
 const fi=Math.min(n,Math.max(1,Math.floor(sr*.0015))),fo=Math.min(n,Math.floor(sr*.03));
 for(let i=0;i<fi;i++)out[i]*=i/fi;for(let i=0;i<fo;i++)out[n-1-i]*=i/fo;
 return out;
}
function ksData(m,id,sr,opt){
 const mute=!!(opt&&opt.mute),key=sr+'|'+m+'|'+id+'|'+(mute?'m':'n');
 let hit=KSC.get(key);if(hit)return hit;
 const k=TONES[id]||TONES.ac,f=hz(m),ring=Math.min(1.55,k.ring||1.3),t60=k.t60||2;
 const base=ksSynth(f,sr,k,t60,ring,opt);
 let data=base;const layers=[];
 if(k.oct&&!mute)layers.push([f*2,.42]);
 if(k.sub&&!mute)layers.push([f*.5,.55]);
 if(layers.length){
  const n=base.length;data=new Float32Array(n);for(let i=0;i<n;i++)data[i]=base[i];
  layers.forEach(([lf,amp])=>{const l=ksSynth(lf,sr,k,t60,ring,opt),c=Math.min(n,l.length);for(let i=0;i<c;i++)data[i]+=l[i]*amp});
  let pk=0;for(let i=0;i<n;i++){const a=Math.abs(data[i]);if(a>pk)pk=a}
  if(pk>1e-6){const kk=.85/pk;for(let i=0;i<n;i++)data[i]*=kk}
 }
 KSC.set(key,data);if(KSC.size>KSC_MAX){const fk=KSC.keys().next().value;KSC.delete(fk)}
 return data;
}
function toneChain(c,id,dest,ctl){
 const k=TONES[id]||TONES.ac,cg=(ctl&&ctl.gain!=null)?ctl.gain:1,drv=(k.drive||1)*cg;
 let node=c.createGain();node.gain.value=1;const input=node;
 if(k.preCut){const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=k.preCut;hp.Q.value=.7;node.connect(hp);node=hp}
 const pre=c.createGain();pre.gain.value=drv;node.connect(pre);node=pre;
 const ws=c.createWaveShaper();ws.curve=(drv>1.02?TONE_CURVE:LIN_CURVE);ws.oversample=(drv>1.02?'4x':'none');node.connect(ws);node=ws;
 const lo=c.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=k.loF||120;lo.gain.value=(k.loG||0)+((ctl&&ctl.low)||0);node.connect(lo);node=lo;
 const mid=c.createBiquadFilter();mid.type='peaking';mid.frequency.value=k.midF||1000;mid.Q.value=k.midQ||1;mid.gain.value=(k.midG||0)+((ctl&&ctl.mid)||0);node.connect(mid);node=mid;
 const hi=c.createBiquadFilter();hi.type='highshelf';hi.frequency.value=k.hiF||4000;hi.gain.value=(k.hiG||0)+((ctl&&ctl.high)||0);node.connect(hi);node=hi;
 const cut=c.createBiquadFilter();cut.type='highpass';cut.frequency.value=k.cut||90;cut.Q.value=.7;node.connect(cut);node=cut;
 const lp1=c.createBiquadFilter();lp1.type='lowpass';lp1.frequency.value=k.cab||5200;lp1.Q.value=.7;node.connect(lp1);node=lp1;
 const lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=k.cab||5200;lp2.Q.value=.7;node.connect(lp2);node=lp2;
 const pr=c.createBiquadFilter();pr.type='peaking';pr.frequency.value=k.prF||3000;pr.Q.value=k.prQ||1.1;pr.gain.value=k.prG||0;node.connect(pr);node=pr;
 if(k.chorus){
  const out=c.createGain();out.gain.value=1;node.connect(out);
  const dl=c.createDelay(.05);dl.delayTime.value=.016;
  const lfo=c.createOscillator();lfo.type='sine';lfo.frequency.value=.8;
  const lg=c.createGain();lg.gain.value=.0032;lfo.connect(lg);lg.connect(dl.delayTime);
  const wet=c.createGain();wet.gain.value=.55;node.connect(dl);dl.connect(wet);wet.connect(out);try{lfo.start()}catch(e){}
  node=out;
 }
 const trim=c.createGain();trim.gain.value=k.trim||1;node.connect(trim);trim.connect(dest);
 return {input:input,out:trim,pre:pre,ws:ws,lo:lo,mid:mid,hi:hi};
}
function pluck(m,w,v,bus,opt){
 const c=audio(),t=w==null?c.currentTime:Math.max(w,c.currentTime),vol=v==null?1:v,toneId=st.tone,k=TONES[toneId]||TONES.ac;
 mark(t,Math.min(1.55,k.ring||1.3));
 if(!CH[toneId])CH[toneId]=toneChain(c,toneId,GLIMIN);
 const data=ksData(m,toneId,c.sampleRate,opt),ab=c.createBuffer(1,data.length,c.sampleRate);ab.getChannelData(0).set(data);
 const src=c.createBufferSource();src.buffer=ab;
 const g=c.createGain();g.gain.value=vol;
 src.connect(g);g.connect(CH[toneId].input);
 const rec={src:src,g:g};
 while(VOICES.length>=VOICE_MAX){const old=VOICES.shift();killVoice(old,t,.025)}
 VOICES.push(rec);
 src.onended=()=>{const i=VOICES.indexOf(rec);if(i>=0)VOICES.splice(i,1);try{g.disconnect()}catch(e){}};
 try{src.start(t)}catch(e){}
}
/* A/B test phrase on tone change: open low E, E5 power chord, then one high E. Ends under 3 s. */
function tonePhraseTest(){stopPlucks();const c=audio(),t0=c.currentTime+.04;
 pluck(40,t0,.95);
 [40,47,52].forEach((m,i)=>pluck(m,t0+.6+i*.03,.85));
 pluck(76,t0+1.2,.95);
}
function ksCents(m,id,sr){
 const d=ksData(m,id,sr),f=hz(m),start=Math.min(d.length>>2,Math.floor(sr*.04)),len=Math.min(d.length-start,Math.floor(sr*.22));
 if(len<64)return 0;
 const lo=Math.max(2,Math.floor(sr/f*.95)),hi=Math.min(len-2,Math.ceil(sr/f*1.05));
 const corr=lag=>{let s=0,e1=0,e2=0;for(let i=start;i<start+len-lag;i++){const a=d[i],b=d[i+lag];s+=a*b;e1+=a*a;e2+=b*b}return s/Math.sqrt(e1*e2+1e-12)};
 let best=-2,bl=lo;for(let lag=lo;lag<=hi;lag++){const c=corr(lag);if(c>best){best=c;bl=lag}}
 const c0=corr(bl-1),c1=best,c2=corr(bl+1),den=c0-2*c1+c2,adj=den?0.5*(c0-c2)/den:0;
 const fe=sr/(bl+adj);return 1200*Math.log2(fe/f);
}
if(typeof window!=='undefined')window.__gtdAudio={tones:()=>Object.keys(TONES),cents:(m,id,sr)=>ksCents(m,id,sr||48000),voiceCount:()=>VOICES.length,phrase:tonePhraseTest,offlineStats:function(id,midis,secs,vol){try{const sr=44100,len=Math.max(1,Math.ceil(sr*(secs||1.6)));if(!window.OfflineAudioContext)return Promise.resolve({err:'no OfflineAudioContext'});const OC=new OfflineAudioContext(1,len,sr);const lim=OC.createGain();const comp=OC.createDynamicsCompressor();comp.threshold.value=-8;comp.knee.value=0;comp.ratio.value=20;comp.attack.value=.002;comp.release.value=.09;const clip=OC.createWaveShaper();clip.curve=masterCurve();clip.oversample='2x';lim.connect(comp);comp.connect(clip);clip.connect(OC.destination);const ch=toneChain(OC,id,lim);(midis||[40]).forEach((m,i)=>{const dd=ksData(m,id,sr),ab=OC.createBuffer(1,dd.length,sr);ab.getChannelData(0).set(dd);const so=OC.createBufferSource();so.buffer=ab;const g=OC.createGain();g.gain.value=vol==null?.9:vol;so.connect(g);g.connect(ch.input);so.start(i*.02)});return OC.startRendering().then(buf=>{const d=buf.getChannelData(0);let pk=0,rms=0,nan=0;for(let i=0;i<d.length;i++){const x=d[i];if(!Number.isFinite(x)){nan++;continue}const av=Math.abs(x);if(av>pk)pk=av;rms+=x*x}return {peak:pk,rms:Math.sqrt(rms/d.length),nan:nan,len:d.length}}).catch(e=>({err:String(e)}))}catch(e){return Promise.resolve({err:String(e)})}},unlockTone:(id)=>unlockTone(id),unlockedTones:()=>unlockedTones(),isToneUnlocked:(id)=>isToneUnlocked(id),bossRewards:()=>Object.assign({},BOSS_REWARDS)};

function blip(f,t,d,g,ty,bus){const c=audio(),o=c.createOscillator(),gn=c.createGain();mark(t,d);o.type=ty||'sine';o.frequency.value=f;
gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(g,t+.005);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
o.connect(gn);gn.connect(bus||SB);o.start(t);o.stop(t+d+.05)}
const good=()=>{const t=audio().currentTime;blip(659,t,.15,.3);blip(880,t+.09,.2,.3)};
const bad=()=>{const t=audio().currentTime;blip(140,t,.2,.26,'sawtooth');blip(98,t+.03,.22,.2,'sawtooth')};
const win=()=>{const t=audio().currentTime;[60,64,67,72,76].forEach((m,i)=>blip(hz(m),t+i*.1,.3,.3,'triangle'))};
const lose=()=>{const t=audio().currentTime;[64,60,57,52].forEach((m,i)=>blip(hz(m),t+i*.15,.3,.22,'sawtooth'))};
function ref(m){const c=audio(),t=c.currentTime,f=hz(m);mark(t,2.6);const g=c.createGain();
g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);g.connect(RB);
const o=c.createOscillator();o.type='triangle';o.frequency.value=f;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2;
const g2=c.createGain();g2.gain.value=.12;o.connect(g);o2.connect(g2);g2.connect(g);o.start(t);o2.start(t);o.stop(t+2.6);o2.stop(t+2.6)}
function setSound(v){sound=v;S.set('sound',v);if(MG)MG.gain.setTargetAtTime(v?1:0,AC.currentTime,.02);
const b=$('mute');b.classList.toggle('off',!v);b.setAttribute('aria-pressed',v);b.innerHTML=v?'🔊 <span>Sound</span>':'🔇 <span>Muted</span>';
const a=$('hwAudio');if(a)a.muted=!v;const a2=$('tabAudio');if(a2)a2.muted=!v}
$('mute').onclick=()=>{audio();setSound(!sound);toast(sound?'🔊 Sound on':'🔇 Everything muted')};
