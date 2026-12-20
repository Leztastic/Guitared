/* ═════ AMP TAB: real guitar through the app's tones ═════ */
const AMP={on:false,starting:false,muted:false,ctx:null,stream:null,src:null,inGain:null,gate:null,an:null,buf:null,chain:null,tone:null,raf:0,dev:'',gateOpen:false,gateTarget:1,lin:null,comp:null,clip:null,outGain:null};
function ampMsg(t,cls){const e=$('ampMsg');if(!e)return;e.textContent=t||'';e.style.color=cls==='bad'?'var(--bad)':cls==='ok'?'var(--ok)':cls==='warn'?'var(--warn)':'var(--mut)'}
function ampErr(e){const n=(e&&e.name)||'';if(n==='NotFoundError'||n==='DevicesNotFoundError'||n==='OverconstrainedError')return 'No audio input device was found. Connect your audio interface, pick it in the list, then press Start Amp.';
 if(n==='NotAllowedError'||n==='SecurityError'||n==='PermissionDeniedError'||n==='PermissionDismissedError')return 'The browser blocked audio input. Allow audio input for this page in the address bar, then press Start Amp again.';
 if(n==='NotReadableError'||n==='TrackStartError')return 'The audio input is busy in another app or another tab. Close that app, then try again.';
 if((e&&e.message)==='insecure')return 'The browser needs https or localhost to open an audio input. Open the app from a secure address, then try again.';
 return 'Could not start the audio input. Check the device in the list, then try again.'}
function ampCfg(){const v=id=>{const e=$(id);return e?+e.value:0},g=$('ampGateOn');
 return {in:Math.pow(10,v('ampIn')/20),gain:Math.pow(10,v('ampGain')/20),low:v('ampLo'),mid:v('ampMid'),high:v('ampHi'),out:Math.max(0,Math.min(1,v('ampOut')/100)),gate:g?g.checked:false,thr:Math.pow(10,v('ampThr')/20)}}
function ampLabels(){const set=(id,txt)=>{const e=$(id);if(e)e.textContent=txt},db=id=>{const v=+$(id).value;return (v>0?'+':'')+v+' dB'};
 set('ampInV',db('ampIn'));set('ampGainV',db('ampGain'));set('ampLoV',db('ampLo'));set('ampMidV',db('ampMid'));set('ampHiV',db('ampHi'));
 set('ampOutV',$('ampOut').value+'%');set('ampThrV',$('ampThr').value+' dB')}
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
 S.set('amp',{in:ampInt(v('ampIn'),0,24),out:ampInt(v('ampOut'),0,100),thr:ampInt(v('ampThr'),-70,-10),gate:g?!!g.checked:true})}
function ampSaveTone(id){if(!id||!TONES[id])return;const o={};Object.keys(AMP_TONE_KNOBS).forEach(n=>{const b=AMP_TONE_KNOBS[n],e=$(b[0]);if(e)o[n]=ampInt(+e.value,b[1],b[2])});
 AMP_TONE_SETS[id]=o;S.set('ampTones',AMP_TONE_SETS)}
function ampLoad(){const a=S.get('amp',{});if(a&&typeof a==='object'&&!Array.isArray(a)){
 const set=(id,k,lo,hi)=>{const e=$(id),v=ampInt(a[k],lo,hi);if(e&&v!==null)e.value=v};
 set('ampIn','in',0,24);set('ampOut','out',0,100);set('ampThr','thr',-70,-10);const g=$('ampGateOn');if(g&&typeof a.gate==='boolean')g.checked=a.gate}
 AMP_TONE_SETS=ampReadSets();const t=$('ampTone');ampSetToneVals(t&&t.value)}
function ampToneId(){const s=$('ampTone');return (s&&s.value)||st.tone}
function ampToneInit(){const sel=$('ampTone');if(!sel||sel.options.length)return;const src=$('tone');
 if(src&&src.options.length)[...src.options].forEach(o=>{const n=document.createElement('option');n.value=o.value;n.textContent=o.textContent;n.disabled=o.disabled;sel.appendChild(n)});
 sel.value=st.tone}
function ampSyncTone(id){if(TONE_NAMES[id]&&!isToneUnlocked(id))return;const sel=$('ampTone');if(sel&&TONES[id]){sel.value=id;ampSetToneVals(id)}ampLabels();if(AMP.on){ampSetTone(id);ampUpdate()}}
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
 AMP.chain=toneChain(AMP.ctx,id,AMP.lin,{gain:cfg.gain,low:cfg.low,mid:cfg.mid,high:cfg.high});
 AMP.gate.connect(AMP.chain.input)}
function ampUpdate(){ampLabels();const cfg=ampCfg();if(!AMP.ctx)return;const c=AMP.ctx,now=c.currentTime;
 if(AMP.inGain)AMP.inGain.gain.setTargetAtTime(cfg.in,now,.02);
 if(AMP.outGain)AMP.outGain.gain.setTargetAtTime(AMP.muted?0:cfg.out,now,.02);
 if(AMP.chain){const k=TONES[AMP.tone]||TONES.ac,drv=(k.drive||1)*cfg.gain;
  AMP.chain.pre.gain.setTargetAtTime(drv,now,.02);
  if(AMP.chain.ws){const heavy=drv>1.02;AMP.chain.ws.curve=heavy?TONE_CURVE:LIN_CURVE;AMP.chain.ws.oversample=heavy?'4x':'none'}
  AMP.chain.lo.gain.setTargetAtTime((k.loG||0)+cfg.low,now,.02);
  AMP.chain.mid.gain.setTargetAtTime((k.midG||0)+cfg.mid,now,.02);
  AMP.chain.hi.gain.setTargetAtTime((k.hiG||0)+cfg.high,now,.02)}}
function ampBuildMaster(c){const lin=c.createGain();lin.gain.value=1;
 const comp=c.createDynamicsCompressor();comp.threshold.value=-8;comp.knee.value=0;comp.ratio.value=20;comp.attack.value=.002;comp.release.value=.09;
 const clip=c.createWaveShaper();clip.curve=masterCurve();clip.oversample='2x';
 const out=c.createGain();out.gain.value=AMP.muted?0:ampCfg().out;
 lin.connect(comp);comp.connect(clip);clip.connect(out);out.connect(c.destination);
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
  AMP.an=c.createAnalyser();AMP.an.fftSize=1024;AMP.buf=new Float32Array(AMP.an.fftSize);
  AMP.src.connect(AMP.inGain);AMP.inGain.connect(AMP.an);AMP.inGain.connect(AMP.gate);
  ampBuildMaster(c);
  AMP.on=true;AMP.muted=false;
  ampToneInit();
  const tid=ampToneId();ampSetToneVals(tid);ampSetTone(tid);
  ampUpdate();
  const tr=s.getAudioTracks()[0];if(tr)tr.onended=()=>{if(AMP.on)ampStop('ended')};
  ampMeterLoop();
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
 [['outGain','outGain'],['lin','lin'],['comp','comp'],['clip','clip']].forEach(([k,prop])=>{const n=AMP[k];if(n){try{n.disconnect()}catch(e){}}AMP[k]=null});
 AMP.stream=null;AMP.ctx=null;AMP.buf=null;
 const mt=$('ampMeter');if(mt)mt.style.width='0%';
 if(reason==='tuner'){ampMsg('Amp stopped. The tuner needs the audio input now.','warn');try{toast('🎸 Amp stopped — the tuner needs the audio input','warn')}catch(e){}}
 else if(reason==='ended')ampMsg('Audio input disconnected. Press Start Amp to reconnect.','warn');
 else if(reason==='error')ampMsg('Could not connect the amp chain. Press Start Amp again.','bad');
 else if(reason==='stop'||was)ampMsg('Amp stopped. The audio input is released.','');
 ampDraw()}
function ampMeterLoop(){if(!AMP.on||!AMP.an)return;
 const b=AMP.buf;try{AMP.an.getFloatTimeDomainData(b)}catch(e){AMP.raf=0;return}
 let sum=0;for(let i=0;i<b.length;i++)sum+=b[i]*b[i];
 const rms=Math.sqrt(sum/b.length),db=20*Math.log10(rms+1e-9);
 const mt=$('ampMeter');if(mt)mt.style.width=cl((db+70)/70*100,0,100).toFixed(1)+'%';
 const cfg=ampCfg();
 if(AMP.gate&&AMP.ctx){
  let open=AMP.gateOpen;if(open){if(rms<cfg.thr*.7)open=false}else if(rms>cfg.thr)open=true;AMP.gateOpen=open;
  const target=(!cfg.gate||open)?1:0.0001;
  if(target!==AMP.gateTarget){AMP.gateTarget=target;const now=AMP.ctx.currentTime,g=AMP.gate.gain;
   try{g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.setTargetAtTime(target,now,target===1?.004:.05)}catch(e){}}}
 AMP.raf=requestAnimationFrame(ampMeterLoop)}
function ampInit(){ampToneInit();ampLoad();ampLabels();ampDraw();
 const b=$('ampStart');if(b)b.onclick=()=>{if(AMP.on)ampStop('stop');else ampStart()};
 const m=$('ampMute');if(m)m.onclick=()=>{if(!AMP.on)return;AMP.muted=!AMP.muted;ampUpdate();ampDraw()};
 const t=$('ampTone');if(t)t.onchange=()=>ampSyncTone(t.value);
 ['ampGain','ampLo','ampMid','ampHi'].forEach(id=>{const e=$(id);if(e)e.oninput=()=>{ampUpdate();ampSaveTone(ampToneId())}});
 ['ampIn','ampOut','ampThr'].forEach(id=>{const e=$(id);if(e)e.oninput=()=>{ampUpdate();ampSaveGlobal()}});
 const g=$('ampGateOn');if(g)g.onchange=()=>{ampUpdate();ampSaveGlobal()};
 const d=$('ampDev');if(d)d.onchange=async()=>{AMP.dev=d.value;if(AMP.on){ampStop('switch');await ampStart()}};
 const r=$('ampDevR');if(r)r.onclick=async()=>{await ampDevices();if(!AMP.on&&navigator.mediaDevices&&navigator.mediaDevices.enumerateDevices){const n=$('ampDev')?$('ampDev').options.length:1;ampMsg(n>1?'Audio input list refreshed.':'No audio input device was found. Connect your audio interface or microphone, then press Refresh.',n>1?'':'warn')}};
 if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener){try{navigator.mediaDevices.addEventListener('devicechange',()=>{ampDevices()})}catch(e){}}
 ampDevices()}
ampInit();
if(typeof window!=='undefined')window.__gtdAmp={on:()=>AMP.on,muted:()=>AMP.muted,chainReady:()=>!!AMP.chain,tone:()=>AMP.tone,cfg:ampCfg,meter:()=>$('ampMeter')?$('ampMeter').style.width:'',start:ampStart,stop:ampStop};
if(typeof window!=='undefined')window.__gtdTab={parse:(t,o)=>parseTab(t,o),all:()=>allTabs(),TAB:TAB};
if(typeof window!=='undefined')window.__gtdDaily={get:dailyGet,hook:dailyHook,bump:streakBump,now:streakNow,P:P,S:S};
