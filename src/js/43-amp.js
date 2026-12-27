/* ═════ AMP TAB: real guitar through the app's tones ═════ */
const AMP={on:false,starting:false,muted:false,ctx:null,stream:null,src:null,inGain:null,gate:null,an:null,buf:null,chain:null,tone:null,raf:0,dev:'',gateOpen:false,gateTarget:1,lin:null,comp:null,clip:null,outGain:null,fxIn:null,fxDry:null,fxConv:null,fxRev:null,fxDly:null,fxDlyWet:null,fxFb:null,clickVol:85};
/* Amp tuner state: its own pitch state object, so the mic tuner data is never touched. */
const AMPT={rms:0,peak:0,conf:0,noise:.002,level:0,gate:0,h:[],smPc:null,smC:0,last:0,miss:0,next:0,hz:0};
function ampMsg(t,cls){const e=$('ampMsg');if(!e)return;e.textContent=t||'';e.style.color=cls==='bad'?'var(--bad)':cls==='ok'?'var(--ok)':cls==='warn'?'var(--warn)':'var(--mut)'}
function ampErr(e){const n=(e&&e.name)||'';if(n==='NotFoundError'||n==='DevicesNotFoundError'||n==='OverconstrainedError')return 'No audio input device was found. Connect your audio interface, pick it in the list, then press Start Amp.';
 if(n==='NotAllowedError'||n==='SecurityError'||n==='PermissionDeniedError'||n==='PermissionDismissedError')return 'The browser blocked audio input. Allow audio input for this page in the address bar, then press Start Amp again.';
 if(n==='NotReadableError'||n==='TrackStartError')return 'The audio input is busy in another app or another tab. Close that app, then try again.';
 if((e&&e.message)==='insecure')return 'The browser needs https or localhost to open an audio input. Open the app from a secure address, then try again.';
 return 'Could not start the audio input. Check the device in the list, then try again.'}
function ampCfg(){const v=id=>{const e=$(id);return e?+e.value:0},g=$('ampGateOn');
 return {in:Math.pow(10,v('ampIn')/20),gain:Math.pow(10,v('ampGain')/20),low:v('ampLo'),mid:v('ampMid'),high:v('ampHi'),out:Math.max(0,Math.min(1,v('ampOut')/100)),gate:g?g.checked:false,thr:Math.pow(10,v('ampThr')/20),rev:cl(v('ampRev')/100,0,1),dlyT:cl(v('ampDly'),60,900),fb:cl(v('ampFb')/100,0,.85),dlyMix:cl(v('ampDlyMix')/100,0,1)}}
function ampLabels(){const set=(id,txt)=>{const e=$(id);if(e)e.textContent=txt},db=id=>{const v=+$(id).value;return (v>0?'+':'')+v+' dB'};
 set('ampInV',db('ampIn'));set('ampGainV',db('ampGain'));set('ampLoV',db('ampLo'));set('ampMidV',db('ampMid'));set('ampHiV',db('ampHi'));
 set('ampOutV',$('ampOut').value+'%');set('ampThrV',$('ampThr').value+' dB');set('ampRevV',Math.round(+$('ampRev').value)+'%');set('ampDlyV',Math.round(+$('ampDly').value)+' ms');set('ampFbV',Math.round(+$('ampFb').value)+'%');set('ampDlyMixV',Math.round(+$('ampDlyMix').value)+'%')}
function ampDraw(){const st=$('ampStat'),b=$('ampStart'),m=$('ampMute');
 if(b){b.textContent=AMP.on?'⏹ Stop Amp':'▶ Start Amp';b.classList.toggle('p',!AMP.on);b.classList.toggle('d',AMP.on)}
 if(st){st.textContent=AMP.on?(AMP.muted?'Paused':'Live'):(AMP.starting?'Starting…':'Stopped');st.className='pill'+(AMP.on?(AMP.muted?' warn':' live'):'')}
 if(m){m.disabled=!AMP.on;m.textContent=AMP.muted?'🔊 Unmute':'🔇 Mute';m.setAttribute('aria-pressed',String(AMP.muted))}}
function ampReleaseMic(){let was=false;
 try{if(tuner.on){tstop();was=true}}catch(e){}
 try{if(typeof QK!=='undefined'&&QK.mic){QK.mic=false;try{micPut('mini');qkTuneInit()}catch(e){}was=true}}catch(e){}
 try{if(typeof MIC!=='undefined'&&(MIC.on||MIC.users.size)){was=true;MIC.users.clear();micOff();try{tstat()}catch(e){}}}catch(e){}
 return was}
function ampPauseForMic(){if(typeof AMP!=='undefined'&&AMP.on)ampStop('tuner')}
/* Amp memory: master knobs in guitared_amp; drive and EQ in guitared_ampTones, one set per tone. */
const AMP_TONE_KNOBS={gain:['ampGain',-6,18],low:['ampLo',-12,12],mid:['ampMid',-12,12],high:['ampHi',-12,12]};
let AMP_TONE_SETS={};
const ampInt=(v,lo,hi)=>{v=Number(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):null};
function ampReadSets(){const raw=S.get('ampTones',{}),out={};
 if(raw&&typeof raw==='object'&&!Array.isArray(raw))Object.keys(raw).forEach(k=>{const t=raw[k];if(!TONES[k]||!t||typeof t!=='object'||Array.isArray(t))return;const o={};
  Object.keys(AMP_TONE_KNOBS).forEach(n=>{const b=AMP_TONE_KNOBS[n],v=ampInt(t[n],b[1],b[2]);if(v!==null)o[n]=v});if(Object.keys(o).length)out[k]=o});
 return out}
function ampSetToneVals(id){const set=(AMP_TONE_SETS[id]&&TONES[id])?AMP_TONE_SETS[id]:{};
 Object.keys(AMP_TONE_KNOBS).forEach(n=>{const e=$(AMP_TONE_KNOBS[n][0]);if(e)e.value=(set[n]!==undefined?set[n]:0)})}
function ampSaveGlobal(){const v=id=>{const e=$(id);return e?+e.value:0},g=$('ampGateOn');
 S.set('amp',{in:ampInt(v('ampIn'),0,24),out:ampInt(v('ampOut'),0,100),thr:ampInt(v('ampThr'),-70,-10),gate:g?!!g.checked:true,rev:ampInt(v('ampRev'),0,100),dly:ampInt(v('ampDly'),60,600),fb:ampInt(v('ampFb'),0,70),dlyMix:ampInt(v('ampDlyMix'),0,100),clickVol:ampInt(v('ampClickVol'),0,100)})}
function ampSaveTone(id){if(!id||!TONES[id])return;const o={};Object.keys(AMP_TONE_KNOBS).forEach(n=>{const b=AMP_TONE_KNOBS[n],e=$(b[0]);if(e)o[n]=ampInt(+e.value,b[1],b[2])});
 AMP_TONE_SETS[id]=o;S.set('ampTones',AMP_TONE_SETS)}
function ampLoad(){const a=S.get('amp',{});if(a&&typeof a==='object'&&!Array.isArray(a)){
 const set=(id,k,lo,hi)=>{const e=$(id),v=ampInt(a[k],lo,hi);if(e&&v!==null)e.value=v};
 set('ampIn','in',0,24);set('ampOut','out',0,100);set('ampThr','thr',-70,-10);set('ampRev','rev',0,100);set('ampDly','dly',60,600);set('ampFb','fb',0,70);set('ampDlyMix','dlyMix',0,100);const cv=ampInt(a.clickVol,0,100);if(cv!==null){AMP.clickVol=cv;const ce=$('ampClickVol');if(ce)ce.value=cv}const g=$('ampGateOn');if(g&&typeof a.gate==='boolean')g.checked=a.gate}
 AMP_TONE_SETS=ampReadSets();const t=$('ampTone');ampSetToneVals(t&&t.value)}
function ampToneId(){const s=$('ampTone');return (s&&s.value)||st.tone}
function ampToneInit(){const sel=$('ampTone');if(!sel||sel.options.length)return;const src=$('tone');
 if(src&&src.options.length)[...src.options].forEach(o=>{const n=document.createElement('option');n.value=o.value;n.textContent=o.textContent;n.disabled=o.disabled;sel.appendChild(n)});
 sel.value=st.tone}
function ampSyncTone(id){if(TONE_NAMES[id]&&!isToneUnlocked(id))return;const sel=$('ampTone');if(sel&&TONES[id]){sel.value=id;ampSetToneVals(id)}ampLabels();if(AMP.on){ampSetTone(id);ampUpdate()}}
/* Saved rigs: named Amp setups in guitared_ampRigs (tone, drive, EQ, input, output, noise gate, reverb and echo). */
const AMP_RIG_MAX=20,AMP_RIG_KNOBS=[['ampIn','in',0,24],['ampOut','out',0,100],['ampGain','gain',-6,18],['ampLo','low',-12,12],['ampMid','mid',-12,12],['ampHi','high',-12,12],['ampThr','thr',-70,-10],['ampRev','rev',0,100],['ampDly','dly',60,600],['ampFb','fb',0,70],['ampDlyMix','dlyMix',0,100]];
let AMP_RIGS=[];
const ampIsTone=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(TONES,id);
function ampRigsLoad(){let raw;try{raw=S.get('ampRigs',[])}catch(e){raw=[]}
 const out=[];if(!Array.isArray(raw))return out;
 raw.slice(0,AMP_RIG_MAX).forEach(r=>{if(!r||typeof r!=='object'||Array.isArray(r))return;
  if(typeof r.name!=='string'||!ampIsTone(r.tone))return;
  const o={name:r.name.trim().slice(0,40),tone:r.tone};if(!o.name)return;
  for(const b of AMP_RIG_KNOBS){const v=ampInt(r[b[1]],b[2],b[3]);if(v===null)return;o[b[1]]=v}
  if(typeof r.gate!=='boolean')return;o.gate=r.gate;o.at=typeof r.at==='number'&&isFinite(r.at)?r.at:0;
  if(out.some(x=>x.name===o.name))return;out.push(o)});
 return out}
function ampRigToneLabel(id){const sel=$('ampTone');const op=sel?sel.querySelector('option[value="'+id+'"]'):null;return op?op.textContent.replace(/^🔒 /,''):(TONE_NAMES[id]||id)}
function ampRigMsg(t,cls){const e=$('ampRigMsg');if(!e)return;e.textContent=t||'';e.style.color=cls==='bad'?'var(--bad)':cls==='ok'?'var(--ok)':cls==='warn'?'var(--warn)':'var(--mut)'}
function ampRigDraw(pick){
 const s=$('ampRig');if(!s)return;
 while(s.firstChild)s.removeChild(s.firstChild);
 const o0=document.createElement('option');o0.value='';o0.textContent=AMP_RIGS.length?'— pick a saved rig ('+AMP_RIGS.length+') —':'— no saved rigs —';s.appendChild(o0);
 AMP_RIGS.forEach((r,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=r.name+' · '+ampRigToneLabel(r.tone);s.appendChild(o)});
 const pi=pick?AMP_RIGS.findIndex(r=>r.name===pick):-1;s.value=pi>=0?String(pi):'';
 const l=$('ampRigLoad'),d=$('ampRigDel');if(l)l.disabled=!s.value;if(d)d.disabled=!s.value;
 const note=$('ampRigNote');if(note)note.textContent=AMP_RIGS.length?AMP_RIGS.length+' saved in this browser (up to '+AMP_RIG_MAX+'). Pick one and press Load.':'Saved rigs stay in this browser. Type a name and press Save rig.'}
/* The pick is the option value, never the rig name: a saved name stays in the label text only. */
function ampRigPickName(v){if(v===''||v==null)return '';const r=AMP_RIGS[+v];return r?r.name:''}
function ampRigSave(){
 const inp=$('ampRigName'),name=inp?inp.value.trim().slice(0,40):'';
 if(!name){ampRigMsg('Type a name for the rig first.','warn');if(inp)inp.focus();return false}
 const tone=ampToneId();if(!ampIsTone(tone)){ampRigMsg('Pick a tone before you save a rig.','warn');return false}
 const rec={name:name,tone:tone};
 for(const b of AMP_RIG_KNOBS){const e=$(b[0]),v=ampInt(e?e.value:0,b[2],b[3]);rec[b[1]]=v===null?0:v}
 const g=$('ampGateOn');rec.gate=g?!!g.checked:true;rec.at=Date.now();
 const prev=AMP_RIGS.slice();
 AMP_RIGS=[rec].concat(AMP_RIGS.filter(r=>r.name!==name)).slice(0,AMP_RIG_MAX);
 const ok=S.set('ampRigs',AMP_RIGS);
 if(!ok){AMP_RIGS=prev;ampRigMsg('Could not save the rig — browser storage is full or blocked.','bad');return false}
 if(inp)inp.value='';
 ampRigDraw(name);
 ampRigMsg('Saved rig “'+name+'” ('+ampRigToneLabel(tone)+').','ok');
 return true}
function ampRigApply(r){
 if(!r||!ampIsTone(r.tone))return false;
 if(TONE_NAMES[r.tone]&&!isToneUnlocked(r.tone)){ampRigMsg('That rig uses '+(TONE_NAMES[r.tone]||r.tone)+', which is still locked. Unlock it first.','warn');return false}
 for(const b of AMP_RIG_KNOBS){const e=$(b[0]),v=ampInt(r[b[1]],b[2],b[3]);if(e&&v!==null)e.value=v}
 const g=$('ampGateOn');if(g)g.checked=!!r.gate;
 const sel=$('ampTone');if(sel)sel.value=r.tone;
 ampLabels();
 if(AMP.on){ampSetTone(r.tone);ampUpdate()}
 ampSaveGlobal();ampSaveTone(r.tone);
 return true}
function ampRigLoad(name){
 const r=AMP_RIGS.find(x=>x.name===name);if(!r){ampRigMsg('Pick a saved rig to load.','warn');return false}
 if(!ampRigApply(r))return false;
 ampRigDraw(r.name);ampRigMsg('Loaded rig “'+r.name+'”.','ok');return true}
function ampRigDelete(name){
 const i=AMP_RIGS.findIndex(x=>x.name===name);if(i<0)return false;
 const r=AMP_RIGS[i];AMP_RIGS.splice(i,1);S.set('ampRigs',AMP_RIGS);
 ampRigDraw('');ampRigMsg('Deleted saved rig “'+r.name+'”.','');try{toast('🗑 Deleted rig: '+r.name,'ok')}catch(e){}
 return true}
async function ampDevices(){const sel=$('ampDev');if(!sel)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices){ampMsg('This browser cannot list audio input devices.','warn');return}
 let list=[];try{list=await navigator.mediaDevices.enumerateDevices()}catch(e){list=[]}
 const ins=list.filter(d=>d.kind==='audioinput');
 const cur=AMP.dev||sel.value;
 sel.innerHTML='<option value="">Default audio input</option>'+ins.map((d,i)=>'<option value="'+esc(d.deviceId)+'">'+esc(d.label||('Input '+(i+1)))+'</option>').join('');
 if(cur&&ins.some(d=>d.deviceId===cur))sel.value=cur;else if(cur)AMP.dev='';
 if(!ins.length&&!AMP.on)ampMsg('No audio input device was found. Connect your audio interface or microphone, then press Refresh.','warn');
 else if(ins.length&&/No audio input device was found/.test(($('ampMsg')||{}).textContent||''))ampMsg('')}
function ampSetTone(id){AMP.tone=id;if(!AMP.ctx||!AMP.on||!AMP.gate||!AMP.lin)return;
 const cfg=ampCfg();
 if(AMP.chain){try{AMP.gate.disconnect()}catch(e){}try{AMP.chain.out.disconnect()}catch(e){}}
 AMP.chain=toneChain(AMP.ctx,id,AMP.fxIn||AMP.lin,{gain:cfg.gain,low:cfg.low,mid:cfg.mid,high:cfg.high});
 AMP.gate.connect(AMP.chain.input)}
function ampUpdate(){ampLabels();const cfg=ampCfg();if(!AMP.ctx)return;const c=AMP.ctx,now=c.currentTime;
 if(AMP.inGain)AMP.inGain.gain.setTargetAtTime(cfg.in,now,.02);
 if(AMP.outGain)AMP.outGain.gain.setTargetAtTime(AMP.muted?0:cfg.out,now,.02);
 if(AMP.chain){const k=TONES[AMP.tone]||TONES.ac,drv=(k.drive||1)*cfg.gain;
  AMP.chain.pre.gain.setTargetAtTime(drv,now,.02);
  if(AMP.chain.ws){const heavy=drv>1.02;AMP.chain.ws.curve=heavy?TONE_CURVE:LIN_CURVE;AMP.chain.ws.oversample=heavy?'4x':'none'}
  AMP.chain.lo.gain.setTargetAtTime((k.loG||0)+cfg.low,now,.02);
  AMP.chain.mid.gain.setTargetAtTime((k.midG||0)+cfg.mid,now,.02);
  AMP.chain.hi.gain.setTargetAtTime((k.hiG||0)+cfg.high,now,.02)}
 if(AMP.fxIn){
  if(AMP.fxRev)AMP.fxRev.gain.setTargetAtTime(cfg.rev,now,.03);
  if(AMP.fxDlyWet)AMP.fxDlyWet.gain.setTargetAtTime(cfg.dlyMix,now,.03);
  if(AMP.fxFb)AMP.fxFb.gain.setTargetAtTime(cfg.fb,now,.03);
  if(AMP.fxDly)AMP.fxDly.delayTime.setTargetAtTime(cfg.dlyT/1000,now,.05)}}
function ampImpulse(c){const sr=c.sampleRate,len=Math.max(1,Math.floor(sr*1.5)),buf=c.createBuffer(2,len,sr);
 for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);let seed=(12345+ch*7919)>>>0;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2147483648-1};let lp=0;
  for(let i=0;i<len;i++){const t=i/len,env=Math.pow(1-t,2.6)*Math.min(1,i/(sr*.004));const w=rnd();lp+=(w-lp)*.35;d[i]=lp*env}}
 return buf}
/* Amp tuner readout: fed by the analyser in ampMeterLoop while the amp is live. */
function ampTuneIdle(){AMPT.h=[];AMPT.smPc=null;AMPT.last=0;AMPT.hz=0;const n=$('ampTuneNote'),c=$('ampTuneCents'),s=$('ampTuneStat'),str=$('ampTuneStr');
 if(n)n.textContent='–';if(c)c.textContent='–';if(str)str.textContent='';if(s){s.className='pill';s.textContent=AMP.on?'Listening…':'Amp off'}}
function ampTuneRead(f,now){const n=$('ampTuneNote'),ce=$('ampTuneCents'),s=$('ampTuneStat'),str=$('ampTuneStr');if(!n)return;
 if(f>=55&&f<=1600){AMPT.miss=0;AMPT.h.push(f);if(AMPT.h.length>5)AMPT.h.shift();
  const sn=[...AMPT.h].sort((a,b)=>a-b),m=sn[sn.length>>1],mf=69+12*Math.log2(m/440),mi=Math.round(mf),pc=((mi%12)+12)%12,ct=(mf-mi)*100;
  if(AMPT.smPc===pc)AMPT.smC+=(ct-AMPT.smC)*.25;else{AMPT.smPc=pc;AMPT.smC=ct}const sc=Math.round(AMPT.smC*10)/10;AMPT.last=now;AMPT.hz=m;
  n.textContent=SH[pc]+(Math.floor(mi/12)-1);ce.textContent=(sc>0?'+':'')+sc.toFixed(1)+'¢';
  const t=Math.abs(sc)<=5;if(s){s.className='pill '+(t?'ok':'warn');s.textContent=t?'✅ In tune!':sc<0?'↓ Tune up':'↑ Tune down'}
  if(str){const v=TUNE[st.tune].v;let bi=0,bd=1e9;v.forEach((m2,i)=>{const d=Math.abs(m2-mi);if(d<bd){bd=d;bi=i}});str.textContent='String '+(6-bi)+' · '+mname(v[bi])}
  return true}
 AMPT.miss++;if(AMPT.miss>6){AMPT.h=[];AMPT.smPc=null}
 if(now-AMPT.last>800){AMPT.h=[];AMPT.smPc=null;AMPT.hz=0;n.textContent='–';ce.textContent='–';if(str)str.textContent='';if(s){s.className='pill';s.textContent=AMP.on?'Listening…':'Amp off'}}
 return false}
/* Amp play-along: the click is the shared metronome and the song is the shared song player. */
function ampClickDraw(){const b=$('ampClick'),v=$('ampClickVol'),vv=$('ampClickVolV'),inp=$('ampClickBpm');const on=typeof MT!=='undefined'&&MT.on;
 if(b){b.textContent=on?'⏹ Stop click':'▶ Click';b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('d',on);b.classList.toggle('p',!on)}
 if(inp&&typeof MT!=='undefined'&&document.activeElement!==inp)inp.value=MT.bpm;
 if(v)v.value=AMP.clickVol;
 if(vv)vv.textContent=Math.round(AMP.clickVol)+'%';
 if(typeof MB!=='undefined'&&MB){try{MB.gain.value=cl(AMP.clickVol/100,0,1)}catch(e){}}}
function ampClickToggle(){if(typeof MT==='undefined')return;
 if(MT.on){mstop()}
 else{try{audio()}catch(e){}
  const inp=$('ampClickBpm');if(inp){const bpm=cl(Math.round(+inp.value)||MT.bpm,30,240);inp.value=bpm;if(MT.bpm!==bpm)setBpm(bpm)}
  mstart()}
 ampClickDraw()}
function ampSongDraw(){const b=$('ampSong'),s=$('ampSongStat');if(!b||!s||typeof SP==='undefined'||typeof spA==='undefined')return;
 const src=spA.getAttribute&&spA.getAttribute('src'),playing=!!src&&!spA.paused&&!spA.ended;
 b.textContent=playing?'⏸ Pause song':'▶ Play song';b.setAttribute('aria-pressed',playing?'true':'false');
 if(SP.counting)s.textContent='Count-in: '+SP.name;
 else if(playing)s.textContent='♪ '+SP.name+' — playing';
 else if(src)s.textContent='♪ '+SP.name+' — paused';
 else if(SP.name)s.textContent='Last song: '+SP.name+' — load it again on the Play tab.';
 else s.textContent='No song loaded — load one on the Play tab.'}
function ampSongToggle(){if(typeof spPlayToggle!=='function')return;spPlayToggle();ampSongDraw();setTimeout(ampSongDraw,150)}
function ampBuildMaster(c){const lin=c.createGain();lin.gain.value=1;
 const fxIn=c.createGain();fxIn.gain.value=1;const dry=c.createGain();dry.gain.value=1;
 const conv=c.createConvolver();try{conv.buffer=ampImpulse(c)}catch(e){}
 const cfg=ampCfg();
 const rev=c.createGain();rev.gain.value=cfg.rev;
 const dly=c.createDelay(1);dly.delayTime.value=cl(cfg.dlyT,60,900)/1000;
 const dlyWet=c.createGain();dlyWet.gain.value=cfg.dlyMix;
 const fb=c.createGain();fb.gain.value=cfg.fb;
 fxIn.connect(dry);dry.connect(lin);
 fxIn.connect(conv);conv.connect(rev);rev.connect(lin);
 fxIn.connect(dly);dly.connect(dlyWet);dlyWet.connect(lin);dly.connect(fb);fb.connect(dly);
 const comp=c.createDynamicsCompressor();comp.threshold.value=-8;comp.knee.value=0;comp.ratio.value=20;comp.attack.value=.002;comp.release.value=.09;
 const clip=c.createWaveShaper();clip.curve=masterCurve();clip.oversample='2x';
 const out=c.createGain();out.gain.value=AMP.muted?0:ampCfg().out;
 lin.connect(comp);comp.connect(clip);clip.connect(out);out.connect(c.destination);
 AMP.fxIn=fxIn;AMP.fxDry=dry;AMP.fxConv=conv;AMP.fxRev=rev;AMP.fxDly=dly;AMP.fxDlyWet=dlyWet;AMP.fxFb=fb;
 AMP.lin=lin;AMP.comp=comp;AMP.clip=clip;AMP.outGain=out}
async function ampStart(){if(AMP.on||AMP.starting)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ampMsg(ampErr({message:'insecure'}),'bad');return}
 AMP.starting=true;ampDraw();
 const wasMic=ampReleaseMic();
 if(wasMic)ampMsg('Amp took the audio input. The tuner mic paused.','warn');
 const c=audio();try{if(c.state==='suspended')await c.resume()}catch(e){}
 const dev=AMP.dev||($('ampDev')?$('ampDev').value:'');
 const a={echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1,latency:{ideal:.01}};
 if(dev)a.deviceId={exact:dev};
 let s=null;
 try{s=await navigator.mediaDevices.getUserMedia({audio:a,video:false})}
 catch(e){let e1=e;
  if(dev&&e&&(e.name==='OverconstrainedError'||e.name==='NotFoundError'||e.name==='NotReadableError')){const a2=Object.assign({},a);delete a2.deviceId;try{s=await navigator.mediaDevices.getUserMedia({audio:a2,video:false});AMP.dev=''}catch(e2){e1=e2}}
  AMP.starting=false;ampMsg(ampErr(e1),'bad');ampDraw();return}
 if(AMP.on||AMP.stream){try{s.getTracks().forEach(t=>t.stop())}catch(e){}AMP.starting=false;ampDraw();return}
 AMP.stream=s;AMP.ctx=c;
 try{
  AMP.src=c.createMediaStreamSource(s);
  AMP.inGain=c.createGain();AMP.inGain.gain.value=ampCfg().in;
  AMP.gate=c.createGain();AMP.gate.gain.value=1;AMP.gateTarget=1;AMP.gateOpen=false;
  AMP.an=c.createAnalyser();AMP.an.fftSize=4096;AMP.buf=new Float32Array(AMP.an.fftSize);
  AMP.src.connect(AMP.inGain);AMP.inGain.connect(AMP.an);AMP.inGain.connect(AMP.gate);
  ampBuildMaster(c);
  AMP.on=true;AMP.muted=false;
  ampToneInit();
  const tid=ampToneId();ampSetToneVals(tid);ampSetTone(tid);
  ampUpdate();
  const tr=s.getAudioTracks()[0];if(tr)tr.onended=()=>{if(AMP.on)ampStop('ended')};
  ampMeterLoop();
  ampTuneIdle();
  ampMsg('Amp is live. Use headphones to avoid feedback.','ok');
  try{await ampDevices()}catch(e){}
 }catch(e){AMP.on=false;ampStop('error')}
 AMP.starting=false;ampDraw()}
function ampStop(reason){const was=AMP.on;
 AMP.on=false;AMP.muted=false;AMP.gateOpen=false;AMP.starting=false;AMP.gateTarget=1;
 if(AMP.raf){try{cancelAnimationFrame(AMP.raf)}catch(e){}AMP.raf=0}
 if(AMP.stream){try{AMP.stream.getTracks().forEach(t=>t.stop())}catch(e){}}
 ['src','inGain','gate','an'].forEach(k=>{const n=AMP[k];if(n){try{n.disconnect()}catch(e){}}AMP[k]=null});
 if(AMP.chain){try{AMP.chain.out.disconnect()}catch(e){}AMP.chain=null}
 [['outGain','outGain'],['lin','lin'],['comp','comp'],['clip','clip'],['fxIn','fxIn'],['fxDry','fxDry'],['fxConv','fxConv'],['fxRev','fxRev'],['fxDly','fxDly'],['fxDlyWet','fxDlyWet'],['fxFb','fxFb']].forEach(([k,prop])=>{const n=AMP[k];if(n){try{n.disconnect()}catch(e){}}AMP[k]=null});
 AMP.stream=null;AMP.ctx=null;AMP.buf=null;
 const mt=$('ampMeter');if(mt)mt.style.width='0%';
 if(reason==='tuner'){ampMsg('Amp stopped. The tuner needs the audio input now.','warn');try{toast('🎸 Amp stopped — the tuner needs the audio input','warn')}catch(e){}}
 else if(reason==='ended')ampMsg('Audio input disconnected. Press Start Amp to reconnect.','warn');
 else if(reason==='error')ampMsg('Could not connect the amp chain. Press Start Amp again.','bad');
 else if(reason==='stop'||was)ampMsg('Amp stopped. The audio input is released.','');
 ampTuneIdle();ampDraw()}
function ampMeterLoop(){if(!AMP.on||!AMP.an)return;
 const b=AMP.buf;try{AMP.an.getFloatTimeDomainData(b)}catch(e){AMP.raf=0;return}
 let sum=0;for(let i=0;i<b.length;i++)sum+=b[i]*b[i];
 const rms=Math.sqrt(sum/b.length),db=20*Math.log10(rms+1e-9);
 const mt=$('ampMeter');if(mt)mt.style.width=cl((db+70)/70*100,0,100).toFixed(1)+'%';
 const now=performance.now();if(now>=(AMPT.next||0)&&typeof acf==='function'&&AC){AMPT.next=now+90;const fr=acf(b,AC.sampleRate,AMPT);ampTuneRead(fr,now)}
 const cfg=ampCfg();
 if(AMP.gate&&AMP.ctx){
  let open=AMP.gateOpen;if(open){if(rms<cfg.thr*.7)open=false}else if(rms>cfg.thr)open=true;AMP.gateOpen=open;
  const target=(!cfg.gate||open)?1:0.0001;
  if(target!==AMP.gateTarget){AMP.gateTarget=target;const now=AMP.ctx.currentTime,g=AMP.gate.gain;
   try{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.setTargetAtTime(target,now,target===1?.004:.05)}catch(e){}}}
 AMP.raf=requestAnimationFrame(ampMeterLoop)}
function ampInit(){ampToneInit();ampLoad();ampLabels();ampDraw();ampTuneIdle();
 const b=$('ampStart');if(b)b.onclick=()=>{if(AMP.on)ampStop('stop');else ampStart()};
 const m=$('ampMute');if(m)m.onclick=()=>{if(!AMP.on)return;AMP.muted=!AMP.muted;ampUpdate();ampDraw()};
 const t=$('ampTone');if(t)t.onchange=()=>ampSyncTone(t.value);
 ['ampGain','ampLo','ampMid','ampHi'].forEach(id=>{const e=$(id);if(e)e.oninput=()=>{ampUpdate();ampSaveTone(ampToneId())}});
 ['ampIn','ampOut','ampThr'].forEach(id=>{const e=$(id);if(e)e.oninput=()=>{ampUpdate();ampSaveGlobal()}});
 ['ampRev','ampDly','ampFb','ampDlyMix'].forEach(id=>{const e=$(id);if(e)e.oninput=()=>{ampUpdate();ampSaveGlobal()}});
 const g=$('ampGateOn');if(g)g.onchange=()=>{ampUpdate();ampSaveGlobal()};
 const d=$('ampDev');if(d)d.onchange=async()=>{AMP.dev=d.value;if(AMP.on){ampStop('switch');await ampStart()}};
 const r=$('ampDevR');if(r)r.onclick=async()=>{await ampDevices();if(!AMP.on&&navigator.mediaDevices&&navigator.mediaDevices.enumerateDevices){const n=$('ampDev')?$('ampDev').options.length:1;ampMsg(n>1?'Audio input list refreshed.':'No audio input device was found. Connect your audio interface or microphone, then press Refresh.',n>1?'':'warn')}};
 if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener){try{navigator.mediaDevices.addEventListener('devicechange',()=>{ampDevices()})}catch(e){}}
 const cb=$('ampClick');if(cb)cb.onclick=ampClickToggle;
 const ab=$('ampClickBpm');if(ab)ab.onchange=()=>{const bpm=cl(Math.round(+ab.value)||MT.bpm,30,240);ab.value=bpm;if(typeof setBpm==='function')setBpm(bpm);else if(typeof MT!=='undefined')MT.bpm=bpm;ampClickDraw()};
 const cv=$('ampClickVol');if(cv){cv.value=AMP.clickVol;cv.oninput=()=>{AMP.clickVol=cl(Math.round(+cv.value),0,100);ampClickDraw();ampSaveGlobal()}}
 const sb=$('ampSong');if(sb)sb.onclick=ampSongToggle;
 AMP_RIGS=ampRigsLoad();ampRigDraw('');
 const rn=$('ampRigName');if(rn)rn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ampRigSave()}};
 const rs=$('ampRigSave');if(rs)rs.onclick=ampRigSave;
 const rsel=$('ampRig');if(rsel)rsel.onchange=()=>{const id=ampRigPickName(rsel.value),l=$('ampRigLoad'),d=$('ampRigDel');if(l)l.disabled=!id;if(d)d.disabled=!id};
 const rl=$('ampRigLoad');if(rl)rl.onclick=()=>ampRigLoad(rsel?ampRigPickName(rsel.value):'');
 const rd=$('ampRigDel');if(rd)rd.onclick=()=>ampRigDelete(rsel?ampRigPickName(rsel.value):'');
 ampClickDraw();ampSongDraw();
 setInterval(()=>{if(typeof CURTAB==='undefined'||CURTAB!=='amp')return;ampSongDraw();ampClickDraw()},350);
 ampDevices()}
ampInit();
if(typeof window!=='undefined')window.__gtdAmp={on:()=>AMP.on,muted:()=>AMP.muted,chainReady:()=>!!AMP.chain,tone:()=>AMP.tone,cfg:ampCfg,meter:()=>$('ampMeter')?$('ampMeter').style.width:'',rigName:ampRigPickName,start:ampStart,stop:ampStop,tune:()=>({note:$('ampTuneNote')?$('ampTuneNote').textContent:'',cents:$('ampTuneCents')?$('ampTuneCents').textContent:'',stat:$('ampTuneStat')?$('ampTuneStat').textContent:'',str:$('ampTuneStr')?$('ampTuneStr').textContent:'',hz:AMPT.hz}),fx:()=>({in:!!AMP.fxIn,conv:!!(AMP.fxConv&&AMP.fxConv.buffer),rev:AMP.fxRev?+AMP.fxRev.gain.value:null,mix:AMP.fxDlyWet?+AMP.fxDlyWet.gain.value:null,fb:AMP.fxFb?+AMP.fxFb.gain.value:null,dly:AMP.fxDly?+AMP.fxDly.delayTime.value:null}),click:()=>({on:typeof MT!=='undefined'&&MT.on,bpm:typeof MT!=='undefined'?MT.bpm:0,vol:AMP.clickVol,mb:typeof MB!=='undefined'&&MB?+MB.gain.value:null}),rigs:()=>AMP_RIGS.map(r=>Object.assign({},r)),saveRig:ampRigSave,loadRig:ampRigLoad,delRig:ampRigDelete};
if(typeof window!=='undefined')window.__gtdTab={parse:(t,o)=>parseTab(t,o),all:()=>allTabs(),TAB:TAB};
if(typeof window!=='undefined')window.__gtdDaily={get:dailyGet,hook:dailyHook,bump:streakBump,now:streakNow,P:P,S:S};
