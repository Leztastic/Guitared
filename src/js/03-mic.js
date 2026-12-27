/* ═════ MIC ═════ */
const MIC={on:false,stream:null,src:null,gn:null,an:null,buf:null,users:new Set(),h:[],miss:0,last:0,cur:null,dev:'',gate:0,level:0,stable:0,lastPc:null,rms:0,peak:0,noise:.002,conf:0,gain:1,lp:null,smPc:null,smC:0,prof:{deviceId:'',label:'',gain:1,gate:0,latencyMs:0,updatedAt:0}};
(function(){const p=S.get('mic',null);if(!p||typeof p!=='object'||Array.isArray(p))return;
MIC.prof.deviceId=typeof p.deviceId==='string'?p.deviceId:'';MIC.prof.label=typeof p.label==='string'?p.label:'';
MIC.prof.gain=cl(+p.gain||1,1,4);MIC.prof.gate=cl(Math.round(+p.gate)||0,0,10);
MIC.prof.latencyMs=cl(Math.round(+p.latencyMs)||0,-200,200);MIC.prof.updatedAt=Math.max(0,Math.round(+p.updatedAt)||0);
MIC.gate=MIC.prof.gate;MIC.gain=MIC.prof.gain;MIC.dev=MIC.prof.deviceId})();
function micSave(){S.set('mic',MIC.prof)}
function micGain(v){MIC.gain=cl(+v||1,1,4);MIC.prof.gain=MIC.gain;if(MIC.gn)MIC.gn.gain.value=MIC.gain;micSave();return MIC.gain}
function micLatency(v){MIC.prof.latencyMs=cl(Math.round(+v)||0,-200,200);micSave();return MIC.prof.latencyMs}
function micLag(){return (MIC.prof.latencyMs||0)/1000}
/* ── v2.9: Rhythm Highway input delay, stored per input device ──
   The Highway judges what the pitch detector reports, which lags the pluck (capture + 85 ms window + 150 ms hold).
   Calibration measures that whole path per input (mic vs interface differ by tens of ms) and the Highway compensates. */
const CAL={on:false,ev:[],st:null,prev:0,lastOn:0,cb:null};
MIC.hwLat=0;
function hwKey(){let id='';try{const t=MIC.stream&&MIC.stream.getAudioTracks()[0];id=t&&t.getSettings?(t.getSettings().deviceId||''):''}catch(e){}
 if(id){if(S.get('hwlastkey','')!==id)S.set('hwlastkey',id);return id}
 return MIC.prof.deviceId||S.get('hwlastkey','')||'default'}
function hwLatMap(){const m=S.get('hwlat',{});return m&&typeof m==='object'&&!Array.isArray(m)?m:{}}
function hwLatEntry(){const e=hwLatMap()[hwKey()];return e&&Number.isFinite(+e.ms)?e:null}
const HWHINT=new Set();
function hwLatSync(){const e=hwLatEntry();MIC.hwLat=e?cl(Math.round(+e.ms),0,600):0;
 if(!e&&MIC.on){const k=hwKey();if(Object.keys(hwLatMap()).length&&!HWHINT.has(k)){HWHINT.add(k);try{toast('🎯 New input — recalibrate for accurate Highway timing','warn')}catch(x){}}}
 try{hwCalBadge()}catch(x){}return MIC.hwLat}
function hwLatSet(ms,kind){const m=hwLatMap();m[hwKey()]={ms:cl(Math.round(+ms)||0,0,600),kind:kind==='line'?'line':'mic',label:MIC.prof.label||'',at:Date.now()};S.set('hwlat',m);
 const r=hwLatSync();try{if(typeof firstStepsApply==='function')firstStepsApply()}catch(x){}return r}
function hwCalNeeded(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&!S.get('hwcalno',false)&&!Object.keys(hwLatMap()).length}
let MICTOK=0,MICREC=false;
function micDetach(){if(MIC.stream){MIC.stream.getTracks().forEach(t=>{try{t.stop()}catch(e){}})}
if(MIC.gn)try{MIC.gn.disconnect()}catch(e){}if(MIC.lp)try{MIC.lp.disconnect()}catch(e){}if(MIC.src)try{MIC.src.disconnect()}catch(e){}
MIC.stream=null;MIC.src=null;MIC.gn=null;MIC.lp=null;MIC.an=null;MIC.buf=null;MIC.on=false}
function micOff(){MICTOK++;micDetach();MIC.h=[];MIC.miss=0;MIC.cur=null}
function micError(e){if(e&&typeof e.code==='string')return e;const n=(e&&e.name)||'',m=(e&&e.message)||'';let code='error',msg='Mic unavailable.';
if(m==='insecure'||n==='InsecureContext'){code='insecure';msg='insecure'}
else if(n==='NotAllowedError'||n==='PermissionDeniedError'||n==='PermissionDismissedError'||n==='SecurityError'){code='blocked';msg='Mic blocked — allow microphone access, then try again.'}
else if(n==='NotFoundError'||n==='DevicesNotFoundError'){code='missing';msg='No microphone found — connect one, then try again.'}
else if(n==='NotReadableError'||n==='TrackStartError'){code='busy';msg='Microphone is busy or unavailable — close other apps using it, then try again.'}
else if(n==='OverconstrainedError'||n==='ConstraintNotSatisfiedError'){code='gone';msg='That microphone is no longer available — using the default.'}
else if(n==='AbortError'){code='interrupted';msg='Microphone start was interrupted — try again.'}
else if(m&&m!=='insecure')msg='Mic unavailable — '+m;
const err=new Error(msg);err.code=code;err.name=n||'Error';err.cause=e;return err}
function micErrText(e){return (e&&e.message)||'Mic unavailable.'}
async function micOpen(d,silent){const tok=++MICTOK;try{if(typeof ampPauseForMic==='function')ampPauseForMic()}catch(e){}if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw micError({message:'insecure'});
micDetach();/* channelCount:1 asks for a single channel: an interface in stereo would otherwise be
   summed with unpredictable phase, and a voice-processing chain must never touch a guitar. */
const c=audio(),a={echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1};const pick=!!d;if(d)a.deviceId={exact:d};
let s,fell=false;
try{s=await navigator.mediaDevices.getUserMedia({audio:a})}
catch(e){const n=e&&e.name;
 const denied=n==='NotAllowedError'||n==='PermissionDeniedError'||n==='PermissionDismissedError'||n==='SecurityError';
 if(d&&!denied){fell=true;delete a.deviceId;MIC.prof.deviceId='';MIC.dev='';
  try{s=await navigator.mediaDevices.getUserMedia({audio:a})}catch(e2){throw micError(e2)}}
 else throw micError(e)}
if(tok!==MICTOK){try{s.getTracks().forEach(t=>t.stop())}catch(e){}const e=new Error('Mic start superseded');e.code='superseded';throw e}
MIC.stream=s;MIC.src=c.createMediaStreamSource(s);MIC.gn=c.createGain();MIC.gn.gain.value=MIC.gain;
/* A 1 kHz low-pass ahead of the analyser keeps pick transients and the upper harmonics of a low
   string out of the pitch search. The fundamental of every string (82–330 Hz) and its first few
   harmonics pass, and nothing is added to the output: the filter only feeds the analyser. */
MIC.lp=c.createBiquadFilter();MIC.lp.type='lowpass';MIC.lp.frequency.value=1000;MIC.lp.Q.value=Math.SQRT1_2;
MIC.an=c.createAnalyser();MIC.an.fftSize=4096;/* 85 ms at 48 kHz: the bottom string needs more than two periods */MIC.buf=new Float32Array(MIC.an.fftSize);MIC.src.connect(MIC.gn);MIC.gn.connect(MIC.lp);MIC.lp.connect(MIC.an);
const tr=s.getAudioTracks()[0];if(tr){let g={};try{g=tr.getSettings?tr.getSettings():{}}catch(e){}
 if(!fell&&pick&&g.deviceId)MIC.prof.deviceId=g.deviceId;if(tr.label)MIC.prof.label=tr.label;
 tr.onended=()=>{if(MIC.on)micRecover()}}
if(fell){MIC.prof.deviceId='';MIC.dev='';if(!silent)toast('🎙 Saved microphone unavailable — using the default','warn')}
if(MIC.prof.deviceId)MIC.dev=MIC.prof.deviceId;MIC.prof.updatedAt=Date.now();micSave();
MIC.on=true;MIC.h=[];MIC.miss=0;MIC.cur=null;hwLatSync();await devs()}
async function micRecover(){if(MICREC)return;MICREC=true;
try{const users=MIC.users.size;if(!users){micOff();return}
 try{await micOpen(MIC.prof.deviceId||undefined,true);toast('🎙 Microphone reconnected','ok')}
 catch(e){
  if(MIC.prof.deviceId){MIC.prof.deviceId='';MIC.dev='';micSave();try{await micOpen(undefined,true);toast('🎙 Microphone reconnected on the default','ok');return}catch(e2){e=e2}}
  micOff();toast('🎙 '+micErrText(e),'bad')}
}finally{MICREC=false}}
async function micDevicesChanged(){try{await devs()}catch(e){}
if(!MIC.on)return;let id='';try{const tr=MIC.stream&&MIC.stream.getAudioTracks()[0];id=tr?tr.getSettings().deviceId:''}catch(e){}
if(!id)return;let list=[];try{list=await navigator.mediaDevices.enumerateDevices()}catch(e){}
if(list.some(x=>x.kind==='audioinput'&&x.deviceId===id))return;await micRecover()}
if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener('devicechange',micDevicesChanged);
async function micGet(u,d){MIC.users.add(u);if(d!==undefined){MIC.dev=d;MIC.prof.deviceId=d||'';micSave()}
if(!MIC.on){try{await micOpen(MIC.dev||undefined)}catch(e){if(e&&e.code==='superseded'&&MIC.on)return true;throw e}}tstat();return true}
function micPut(u){MIC.users.delete(u);if(!MIC.users.size&&MIC.on)micOff();tstat()}
/* Fit and subtract one steady sinusoid at each mains frequency, in one pass over the window.
   A projection rather than a filter, so there is no start-up transient to skew the low strings,
   and no locale or per-device setting: 50 and 60 Hz both go. Returns removed ÷ total energy. */
function humKill(x,n,sr){let tot=0;for(let i=0;i<n;i++)tot+=x[i]*x[i];if(tot<=0)return 0;
let cut=0;
for(const hf of [50,60]){const w=2*Math.PI*hf/sr,cs=Math.cos(w),sn=Math.sin(w);
 let c1=1,s1=0,re=0,im=0;
 for(let i=0;i<n;i++){re+=x[i]*c1;im+=x[i]*s1;const t=c1*cs-s1*sn;s1=s1*cs+c1*sn;c1=t}
 const A=2*re/n,B=2*im/n;c1=1;s1=0;cut+=n*(A*A+B*B)/2;
 for(let i=0;i<n;i++){x[i]-=A*c1+B*s1;const t=c1*cs-s1*sn;s1=s1*cs+c1*sn;c1=t}}
return cut/tot}
/* Magnitude of one frequency in the window (Goertzel), used only by the octave check. */
function goertzel(x,n,sr,f){const k=2*Math.cos(2*Math.PI*f/sr);let s1=0,s2=0;
for(let i=0;i<n;i++){const s0=x[i]+k*s1-s2;s2=s1;s1=s0}
return Math.sqrt(Math.max(0,s1*s1+s2*s2-k*s1*s2))/n}
/* One correlation pass over the window. Returns the period in samples (parabolic-interpolated)
   or 0, and leaves the best normalized correlation in MIC.conf. */
function acorr(x,n,mL,mX,W){
let e0=0;for(let i=0;i<W;i++)e0+=x[i]*x[i];e0=Math.sqrt(e0)||1e-9;
const c=new Float32Array(mX+2);let best=-1,at=mL;
for(let l=mL;l<=mX;l++){let s=0,e=0;for(let i=0;i<W;i++){s+=x[i]*x[i+l];e+=x[i+l]*x[i+l]}
 const ev=Math.sqrt(e)||1e-9,v=s/(e0*ev);c[l]=v;if(v>best){best=v;at=l}}
if(best<=0)return 0;
let T=at;for(let l=mL+1;l<mX;l++)if(c[l]>=.85*best&&c[l]>=c[l-1]&&c[l]>=c[l+1]){T=l;break}
MIC.conf=cl(best,0,1);
const p=c[T-1]||0,q=c[T],w=T<mX?c[T+1]:q,A=(p+w-2*q)/2,B=(w-p)/2;if(A)T=T-B/(2*A);
return T}
function acf(b,sr,st){const M=st||MIC;const N=b.length;let r=0,pk=0;for(let i=0;i<N;i++){const v=b[i];r+=v*v;const av=Math.abs(v);if(av>pk)pk=av}r=Math.sqrt(r/N);M.rms=r;M.peak=pk;M.conf=0;
if(r<M.noise)M.noise=Math.max(r,.0005);else M.noise+=(r-M.noise)*.0002;
M.level=cl(r*5,0,1);if(M.gate>0&&r<M.gate*.0015)return-1;if(r<.008)return-1;
/* Pitch by normalized autocorrelation over a fixed window: every lag compares the same number of
   samples, so a quiet note is not outvoted by the long lags of its own noise (the old raw sum was,
   and read E2 as F#/G at normal playing volume). The mean is removed first, so DC offset does not
   flatten the curve, and the first peak within 85% of the best one wins, which keeps a strong
   second harmonic from reporting an octave too high.
   The window is 4096 samples (85 ms), so even after the longest lag a low E2 still contributes
   ~5 periods to every comparison; 2048 left it ~2, which is where the bottom string wobbled.
   Steady mains hum is fitted out before the correlation: a 60 Hz tone makes a perfectly good
   period of its own, and left in it pulls the bottom strings sharp or a whole octave flat. */
let a=0,z=N;for(let i=0;i<N;i++)if(Math.abs(b[i])>=.005){a=i;break}for(let i=1;i<=N;i++)if(Math.abs(b[N-i])>=.005){z=N-i+1;break}
const n=z-a;if(n<256)return-1;
const mL=Math.max(2,Math.floor(sr/1200)),mX=Math.min(Math.floor(sr/55),Math.floor(n/2)-1);if(mX<=mL)return-1;
const W=n-mX;if(W<128)return-1;
let mean=0;for(let i=0;i<n;i++)mean+=b[a+i];mean/=n;
const x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=b[a+i]-mean;
humKill(x,n,sr);
let T=acorr(x,n,mL,mX,W);
/* An 85 ms window cannot separate 60 Hz from a note 2 Hz away, so the fit takes part of a B1
   with it. When the answer lands on the mains, measure again with the hum left in: a hum-only
   frame still reads the mains, but a real note beside it keeps its own pitch. */
if(T&&(Math.abs(sr/T-50)<3||Math.abs(sr/T-60)<3)){for(let i=0;i<n;i++)x[i]=b[a+i]-mean;T=acorr(x,n,mL,mX,W)}
if(!T)return-1;
const f0=sr/T;
/* Octave check: with a weak fundamental the second harmonic's peak can still clear the 85% rule.
   If the window really holds f0/2, then f0 was the second harmonic and the note is an octave down. */
if(2*T<=mX&&goertzel(x,n,sr,f0/2)>=.45*goertzel(x,n,sr,f0))return f0/2;
return f0}
function stable(hold,byMidi){return{key:null,pc:null,midi:null,t0:0,last:0,fired:false,hold:hold,
feed(r,n){if(r){this.last=n;const k=byMidi?r.midi:r.pc;
if(k!==this.key){this.key=k;this.pc=r.pc;this.midi=r.midi;this.t0=n;this.fired=false;return null}
this.pc=r.pc;this.midi=r.midi;if(!this.fired&&n-this.t0>=this.hold){this.fired=true;return r}return null}
if(n-this.last>240){this.key=null;this.fired=false}return null},
frac(n){return this.key==null?0:cl((n-this.t0)/this.hold,0,1)},
reset(){this.key=null;this.pc=null;this.midi=null;this.t0=0;this.fired=false}}}
const HWST=stable(150,false);
function detect(n){if(!MIC.on||!MIC.an||n-MIC.last<60)return;MIC.last=n;MIC.an.getFloatTimeDomainData(MIC.buf);
const f=acf(MIC.buf,AC.sampleRate);let r=null;
if(f>=55&&f<=1600){MIC.miss=0;MIC.h.push(f);if(MIC.h.length>5)MIC.h.shift();
const s=[...MIC.h].sort((a,b)=>a-b),m=s[s.length>>1],mf=69+12*Math.log2(m/440),mi=Math.round(mf);
r={hz:m,midi:mi,cents:Math.round((mf-mi)*100),pc:((mi%12)+12)%12,t:n};
/* A pick attack lands a few cents sharp for a frame or two, so the needle jumps before the note
   settles. The readout is smoothed per note; r.cents stays raw for grading, and the average
   restarts on a note change so a new note reads its own value from the first frame. */
const raw=(mf-mi)*100;
if(MIC.smPc===r.pc)MIC.smC+=(raw-MIC.smC)*.25;else{MIC.smPc=r.pc;MIC.smC=raw};
r.sc=Math.round(MIC.smC*10)/10}
else{MIC.miss++;if(MIC.miss>6){MIC.h=[];MIC.smPc=null}}
if(r){if(MIC.lastPc===r.pc)MIC.stable++;else MIC.stable=1;MIC.lastPc=r.pc}else{MIC.stable=0;MIC.lastPc=null}
MIC.cur=r;if(DIAG.on)diagFrame(n,f,r);if(tuner.on)tunerDraw(r);if(typeof qkTuner==='function')qkTuner(r);if(CO.on)coachFeed(r,n);if(RC.on&&RC.mode==='mic')rcFeed(r,n);if(CAL.on)calFeed(r,n);if(HW.on&&HW.mic)hwFeed(r,n);if(typeof CR!=='undefined'&&CR.on)crFeed(r,n);
const lf=$('miclvlfill');if(lf)lf.style.width=(MIC.level*100).toFixed(0)+'%';
const ms=$('micstab');if(ms)ms.textContent='stability '+(MIC.stable||0)+' frames'+(MIC.gate?' · gate '+MIC.gate:'')}
/* ── MIC PROFILE / QUALITY / TAKE HOOK (phase 0) ── */
function timingStats(a){const t=(a||[]).filter(v=>Number.isFinite(v));if(!t.length)return{avgAbsMs:0,biasMs:0,n:0};
const sum=t.reduce((x,v)=>x+v,0);return{avgAbsMs:Math.round(t.reduce((x,v)=>x+Math.abs(v),0)/t.length),biasMs:Math.round(sum/t.length),n:t.length}}
function micQuality(){const rms=MIC.rms||0,noise=Math.max(MIC.noise||0,1e-6);
return{on:MIC.on,deviceId:MIC.prof.deviceId||'',label:MIC.prof.label||'',rms:+rms.toFixed(5),peak:+(MIC.peak||0).toFixed(3),noiseFloor:+noise.toFixed(5),snr:+cl(20*Math.log10(Math.max(rms,1e-6)/noise),-20,60).toFixed(1),clipping:(MIC.peak||0)>=.98,pitchConfidence:+(MIC.conf||0).toFixed(2),latencyMs:MIC.prof.latencyMs||0,gain:MIC.prof.gain||1,gate:MIC.prof.gate||0}}
const TAKES=[];
function takeResult(activity,payload){const rec=Object.assign({activity:String(activity),at:new Date().toISOString()},payload||{},{mic:micQuality()});TAKES.push(rec);if(TAKES.length>200)TAKES.shift();return rec}
if(typeof window!=='undefined')window.__gtdMic={takes:TAKES,quality:micQuality,takeResult:takeResult,profile:()=>Object.assign({},MIC.prof),save:micSave,error:micError,open:micOpen,close:micOff,get:micGet,put:micPut,gain:micGain,latency:micLatency,lag:micLag,node:()=>MIC.gn};
/* ── v2.13.0: detection log (diagnostics) ──
   Opt-in and local. While armed it keeps the last ~15 s of exactly what the pitch detector was handed (the post-gain, post-low-pass
   analyser window, stitched together from its overlapping 4096-sample reads), one log row per detection frame, and the drill events.
   Nothing is written to storage or sent anywhere; the only way it leaves the device is a file you save and share yourself. */
const DIAG={on:false,max:15,sr:0,win:4096,chunks:[],total:0,prev:null,prevN:0,frames:[],ev:[],gaps:[],t0:0};
function diagReset(){DIAG.chunks=[];DIAG.total=0;DIAG.prev=null;DIAG.prevN=0;DIAG.frames=[];DIAG.ev=[];DIAG.gaps=[];DIAG.t0=0}
/* where does window w start inside prev? returns the number of NEW samples at the end of w, or null if the windows do not overlap */
function diagStitch(prev,w,hop){const N=w.length;
 const ok=d=>{const m=N-d;if(m<64||d<1)return false;for(let k=0;k<16;k++){const i=Math.floor(k*(m-1)/15);if(w[i]!==prev[d+i])return false}for(let i=0;i<m;i++)if(w[i]!==prev[d+i])return false;return true};
 for(let o=0;o<=N;o++){if(ok(hop+o))return hop+o;if(o&&ok(hop-o))return hop-o}/* nearest-to-the-guess first; the whole range is searched so a late animation frame can never be mistaken for a gap */
 return null}
function diagBadge(){const b=$('cdiag');if(b)b.textContent=DIAG.on?'🔴':'🔧'}
function diagFrame(n,f,r){diagBadge();const sr=AC.sampleRate,w=new Float32Array(MIC.buf),N=w.length;
 if(!DIAG.t0){DIAG.t0=n;DIAG.sr=sr;DIAG.win=N}
 let add=null;
 if(DIAG.prev&&DIAG.prev.length===N&&DIAG.sr===sr){const d=diagStitch(DIAG.prev,w,Math.round((n-DIAG.prevN)*sr/1000));if(d!==null&&d<N)add=w.subarray(N-d);else if(d===N)add=new Float32Array(0)}
 if(add===null){if(DIAG.prev)DIAG.gaps.push(DIAG.total+N);add=w}/* first window: nothing to stitch to; later: a stall longer than the window starts a new run (logged as a gap) */
 DIAG.chunks.push({start:DIAG.total,data:add});DIAG.total+=add.length;DIAG.prev=w;DIAG.prevN=n;
 const t=(CO&&CO.on)?coachTarget():null;
 DIAG.frames.push({n:Math.round(n-DIAG.t0),pos:DIAG.total,f:f>0?+f.toFixed(3):-1,rms:+(MIC.rms||0).toFixed(5),pk:+(MIC.peak||0).toFixed(3),cf:+(MIC.conf||0).toFixed(3),hz:r?+r.hz.toFixed(2):0,mi:r?r.midi:null,ct:r?r.cents:null,tg:t==null?null:t});
 const keep=Math.round(DIAG.max*sr);
 while(DIAG.chunks.length>1&&DIAG.total-DIAG.chunks[1].start>=keep)DIAG.chunks.shift();
 const base=DIAG.chunks.length?DIAG.chunks[0].start:0;
 while(DIAG.frames.length&&DIAG.frames[0].pos-N<base)DIAG.frames.shift();
 const t0n=DIAG.frames.length?DIAG.frames[0].n:0;while(DIAG.ev.length&&DIAG.ev[0].n<t0n)DIAG.ev.shift()}
function diagEv(k,o){if(!DIAG.t0)return;const e=Object.assign({n:Math.round(performance.now()-DIAG.t0),k:k},o||{});DIAG.ev.push(e);if(DIAG.ev.length>400)DIAG.ev.shift()}
function diagSeconds(){const a=DIAG.chunks.length?DIAG.total-DIAG.chunks[0].start:0;return DIAG.sr?a/DIAG.sr:0}
function diagBuild(sec){sec=sec||10;const sr=DIAG.sr||AC.sampleRate;if(!DIAG.chunks.length)return null;
 const base=DIAG.chunks[0].start,want=Math.max(base,DIAG.total-Math.round(sec*sr)),N=DIAG.win;
 const first=DIAG.frames.find(fr=>fr.pos-N>=want);const start=first?Math.min(want,first.pos-N):want;
 const out=new Float32Array(DIAG.total-start);let o=0;
 DIAG.chunks.forEach(c=>{const a=Math.max(start,c.start),b=c.start+c.data.length;if(b>a){out.set(c.data.subarray(a-c.start,b-c.start),o);o+=b-a}});
 const frames=DIAG.frames.filter(fr=>fr.pos-N>=start).map(fr=>Object.assign({},fr,{pos:fr.pos-start}));
 const n0=frames.length?frames[0].n:0,ev=DIAG.ev.filter(e=>e.n>=n0).map(e=>Object.assign({},e,{n:e.n-n0}));
 frames.forEach(fr=>{fr.n-=n0});
 const q=(typeof micQuality==='function')?micQuality():{};
 return{format:'guitared-capture',v:1,app:(document.querySelector('.brand em')||{}).textContent||'',when:new Date().toISOString(),sr:sr,win:N,
  input:{label:MIC.prof.label||'',gain:MIC.prof.gain||1,gate:MIC.prof.gate||0,lowpassHz:1000,noiseFloor:q.noiseFloor||0,latencyMs:MIC.prof.latencyMs||0,highwayDelayMs:MIC.hwLat||0},
  coach:(CO&&CO.ex)?{drill:CO.ex.id||'',name:CO.ex.n||'',notes:CO.ex.notes||[],matchOctave:!!CO.oct,holdMs:380}:null,
  frames:frames,events:ev,gaps:DIAG.gaps.filter(g=>g>start).map(g=>g-start),samples:out.length,audio:diagB64(out)}}
function diagB64(f32){const u=new Uint8Array(f32.buffer,f32.byteOffset,f32.byteLength);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function diagFromB64(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Float32Array(u.buffer)}
function diagWav(f32,sr){const n=f32.length,b=new ArrayBuffer(44+n*2),v=new DataView(b);const W=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 W(0,'RIFF');v.setUint32(4,36+n*2,true);W(8,'WAVE');W(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*2,true);
 let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(f32[i]));const g=m>0?Math.min(8,.9/m):1;/* normalised so a quiet take is audible; the JSON keeps the real levels */
 for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,f32[i]*g))*32767,true);return new Blob([b],{type:'audio/wav'})}
/* what the detector made of a take: runs the REAL detector over the saved windows (so it also proves the file is faithful) */
function diagReplay(cap,opt){opt=opt||{};const a=diagFromB64(cap.audio),N=cap.win||4096,sr=cap.sr,save={rms:MIC.rms,peak:MIC.peak,conf:MIC.conf,noise:MIC.noise,gate:MIC.gate};
 MIC.gate=(cap.input&&cap.input.gate)||0;const rows=[];let agree=0,cmp=0,maxd=0,hist=[],miss=0;
 cap.frames.forEach(fr=>{const w=new Float32Array(N);w.set(a.subarray(Math.max(0,fr.pos-N),fr.pos));const f=acf(w,sr),cf=MIC.conf,rms=MIC.rms;
  let hz=0,mi=null,ct=null;
  if(f>=55&&f<=1600){hist.push(f);if(hist.length>5)hist.shift();const q=[...hist].sort((x,y)=>x-y),m=q[q.length>>1],mf=69+12*Math.log2(m/440);mi=Math.round(mf);hz=m;ct=Math.round((mf-mi)*100);miss=0}else{miss++;if(miss>6)hist=[]}
  if(typeof fr.f==='number'&&!opt.ignoreLogged){cmp++;const lf=fr.f,same=(lf<0&&!(f>0))||(lf>0&&f>0&&Math.abs(lf-f)<=Math.max(.01,lf*1e-4));if(same)agree++;else if(lf>0&&f>0)maxd=Math.max(maxd,Math.abs(lf-f))}
  rows.push({n:fr.n,f:f>0?+f.toFixed(3):-1,rms:+rms.toFixed(5),cf:+cf.toFixed(3),hz:+hz.toFixed(2),mi:mi,ct:ct,tg:fr.tg==null?null:fr.tg,pk:fr.pk})});
 Object.assign(MIC,{rms:save.rms,peak:save.peak,conf:save.conf,noise:save.noise,gate:save.gate});
 return{frames:rows.length,compared:cmp,agree:agree,agreePct:cmp?+(100*agree/cmp).toFixed(1):null,maxDiffHz:+maxd.toFixed(3),rows:rows,summary:diagSummary(rows,380)}}
function diagSummary(rows,hold){const n=rows.length;if(!n)return{frames:0,hints:['Nothing recorded yet.']};
 const voiced=rows.filter(r=>r.mi!=null),med=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
 let flips=0,oct=0,run=1,best=1,runPc=1,bestPc=1;
 for(let i=1;i<n;i++){const a=rows[i-1],b=rows[i];
  if(a.mi!=null&&b.mi!=null){if(a.mi!==b.mi){flips++;if((a.mi-b.mi)%12===0)oct++;run=1}else run++;if(((a.mi%12)+12)%12===((b.mi%12)+12)%12)runPc++;else runPc=1}else{run=1;runPc=1}
  best=Math.max(best,run);bestPc=Math.max(bestPc,runPc)}
 const step=n>1?(rows[n-1].n-rows[0].n)/(n-1):60,need=Math.ceil(hold/step)+1;
 const s={frames:n,voicedPct:Math.round(100*voiced.length/n),noPitchPct:Math.round(100*(n-voiced.length)/n),medianRms:+med(rows.map(r=>r.rms)).toFixed(4),medianClarity:+med(voiced.map(r=>r.cf)).toFixed(2),
  lowClarityPct:voiced.length?Math.round(100*voiced.filter(r=>r.cf<.6).length/voiced.length):0,noteChanges:flips,octaveFlips:oct,longestSameNoteMs:Math.round(best*step),longestSamePitchClassMs:Math.round(bestPc*step),holdNeededMs:hold,framesNeeded:need,
  clippingPct:Math.round(100*rows.filter(r=>(r.pk||0)>=.98).length/n),hints:[]};
 if(s.noPitchPct>50)s.hints.push('More than half the readings had no pitch at all: the signal is too quiet or too noisy for a reading. Raise the input level, or lower the fuzz/gain.');
 if(s.clippingPct>5)s.hints.push('The input is clipping ('+s.clippingPct+'% of readings). Lower the input gain at the source.');
 if(voiced.length>3&&s.octaveFlips>=Math.max(2,.15*voiced.length))s.hints.push('The pitch keeps jumping an octave ('+s.octaveFlips+' times). That resets the lock timer. Match octave off will help.');
 if(s.longestSameNoteMs<hold)s.hints.push('The same note never stayed steady for '+hold+' ms (best run '+s.longestSameNoteMs+' ms), which is why notes do not lock. This is the main thing to fix.');
 if(voiced.length&&s.lowClarityPct>40)s.hints.push('Many readings were unclear ('+s.lowClarityPct+'% low clarity): heavy distortion or ringing neighbouring strings.');
 if(!s.hints.length)s.hints.push('The readings look healthy: steady notes, clear pitch.');
 return s}
function diagOpen(){if($('dgDlg'))return;
 const ov=v26ov('<h3>🔧 Detection log</h3><p class="sub">If Guitared keeps missing notes you are playing correctly, this records what it hears so the problem can be fixed for <b>your</b> setup. It only listens while it is turned on, keeps just the last 15 seconds in memory, saves nothing automatically and sends nothing anywhere. The only way it leaves your device is a file you save and share yourself.</p><p class="sub"><b>1.</b> Press Start recording, then start the drill and play as normal. <b>2.</b> After a take that should have worked, press Save last 10 s. <b>3.</b> Send me the file.</p><div class="sgoal" id="dgS" aria-live="polite"></div><div class="io" id="dgIO"><button class="btn p" id="dgGo" type="button">Start recording</button><button class="btn s" id="dgSave" type="button">Save last 10 s</button><button class="btn s" id="dgSee" type="button">What does it hear?</button></div><div class="io" style="margin-top:6px"><button class="btn s" id="dgWav" type="button">Save as WAV</button><button class="btn s" id="dgCopy" type="button">Copy to clipboard</button><button class="btn s" id="dgClr" type="button">Discard</button><button class="btn s" id="dgX" type="button">Close</button></div><div class="sub" id="dgR" style="margin-top:8px"></div>','Detection log');ov.id='dgDlg';
 const st=()=>{const s=diagSeconds();$('dgGo').textContent=DIAG.on?'Pause recording':(s>0?'Resume recording':'Start recording');
  $('dgS').textContent=(DIAG.on?(MIC.on?'● Recording · ':'● Armed, but the microphone is not listening yet — start the drill · '):'Not recording · ')+s.toFixed(1)+' s buffered · '+DIAG.frames.length+' readings';
  const has=s>0;['dgSave','dgSee','dgWav','dgCopy','dgClr'].forEach(i=>{$(i).disabled=!has})};
 const tick=setInterval(()=>{if(!$('dgDlg')){clearInterval(tick);return}st()},300);st();
 const get=()=>diagBuild(10);
 const dl=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},1500)};
 const stamp=()=>new Date().toISOString().replace(/[:T]/g,'-').slice(0,19);
 $('dgGo').onclick=()=>{if(DIAG.on){DIAG.on=false}else{if(!DIAG.chunks.length)diagReset();DIAG.on=true}diagBadge();st()};
 $('dgSave').onclick=()=>{const c=get();if(!c){toast('Nothing recorded yet','warn');return}dl(new Blob([JSON.stringify(c)],{type:'application/json'}),'guitared-capture-'+stamp()+'.json');$('dgR').textContent='Saved '+(c.samples/c.sr).toFixed(1)+' s ('+c.frames.length+' readings). If nothing downloaded (some embedded pages block it), use Copy to clipboard and paste it into a text file.'};
 $('dgWav').onclick=()=>{const c=get();if(!c)return;dl(diagWav(diagFromB64(c.audio),c.sr),'guitared-capture-'+stamp()+'.wav')};
 $('dgCopy').onclick=async()=>{const c=get();if(!c)return;try{await navigator.clipboard.writeText(JSON.stringify(c));toast('Copied. Paste it into a text file and send it','ok')}catch(e){toast('Copy was blocked by the browser','warn')}};
 $('dgSee').onclick=()=>{const c=get();if(!c)return;const r=diagReplay(c),s=r.summary;
  $('dgR').innerHTML='<b>'+s.frames+' readings</b> · '+s.voicedPct+'% had a pitch · median clarity '+s.medianClarity+' · longest steady note '+s.longestSameNoteMs+' ms (the drill needs '+s.holdNeededMs+' ms)<ul style="margin:6px 0 0 18px">'+s.hints.map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul>'};
 $('dgClr').onclick=()=>{DIAG.on=false;diagReset();diagBadge();$('dgR').textContent='Discarded.';st()};
 $('dgX').onclick=()=>ov.close();
 ov.onEsc=()=>{clearInterval(tick)}}
if(typeof window!=='undefined')window.__gtdDiag={state:DIAG,reset:diagReset,stitch:diagStitch,build:diagBuild,replay:diagReplay,summary:diagSummary,fromB64:diagFromB64,b64:diagB64,open:diagOpen,seconds:diagSeconds};
