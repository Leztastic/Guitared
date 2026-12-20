/* ═════ TUNER ═════ */
const tuner={on:false};
let tlast=null;
function pol(cx,cy,r,d){const a=(d-90)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]}
function arc(cx,cy,r,a,b){const p=pol(cx,cy,r,a),q=pol(cx,cy,r,b);return'M '+p[0].toFixed(1)+' '+p[1].toFixed(1)+' A '+r+' '+r+' 0 0 1 '+q[0].toFixed(1)+' '+q[1].toFixed(1)}
function gauge(){let h='<path class="gz w" d="'+arc(100,112,86,-55,-6.6)+'"/><path class="gz o" d="'+arc(100,112,86,-6.6,6.6)+'"/><path class="gz w" d="'+arc(100,112,86,6.6,55)+'"/>';
for(let c=-50;c<=50;c+=10){const d=c*1.1,a=pol(100,112,76,d),b=pol(100,112,83,d);
h+='<line class="gt" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
if(c%50===0){const t=pol(100,112,64,d);h+='<text class="gl" x="'+t[0].toFixed(1)+'" y="'+(t[1]+3).toFixed(1)+'">'+(c>0?'+'+c:c)+'</text>'}}
h+='<g id="needle" style="transform-origin:100px 112px"><line x1="100" y1="112" x2="100" y2="36"/></g><circle cx="100" cy="112" r="6" fill="var(--br)"/>';$('gauge').innerHTML=h}
function strs(){const lk=RC.on;
$('strs').innerHTML=TUNE[st.tune].v.map((m,s)=>'<button class="str" data-s="'+s+'"'+(lk?' disabled':'')+' title="Reference '+mname(m)+'"><b>'+(6-s)+'</b><span>'+mname(m)+'</span></button>').join('')}
$('strs').onclick=e=>{const b=e.target.closest('.str');if(!b||b.disabled)return;const m=TUNE[st.tune].v[+b.dataset.s];ref(m);
b.classList.add('ref');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('ref'),2400);
$('thint').textContent='🔉 Reference '+mname(m)+' — match it by ear';markStep('tuner')};
function tstat(){const s=$('tstat');if(tuner.on)return;
if(MIC.on){s.className='pill live';s.textContent='Mic live · '+(CO.on?'coach':RC.on?'recall':'highway')}else{s.className='pill';s.textContent='Mic off'}}
function tidle(m){tlast=null;navNow();$('tnote').innerHTML='<span class="tidle">–</span>';$('tcents').textContent='0¢';$('thz').textContent='— Hz';
updateProximityFeedback(null,'tuner');
const n=$('needle');if(n)n.style.transform='rotate(0deg)';$('gauge').classList.remove('tuned');$('tuner').classList.remove('tuned');
[...$('strs').children].forEach(b=>b.classList.remove('near'));tstat();if(m&&!tuner.on&&!MIC.on)$('tstat').textContent=m}
function tunerDraw(r){if(!r){tlast=null;navNow();if(MIC.miss>10){tidle();const s=$('tstat');s.className='pill live';s.textContent='Listening…'}updateProximityFeedback(null,'tuner');return}
/* r.sc is the smoothed cents from the detector: the needle follows the note, not the pick attack.
   It is shown to one decimal, which is the resolution the autocorrelation actually supports. */
const ct=r.sc===undefined?r.cents:r.sc;
$('tnote').innerHTML=SH[r.pc]+'<small>'+(Math.floor(r.midi/12)-1)+'</small>';
$('tcents').textContent=(ct>0?'+':'')+ct.toFixed(1)+'¢';$('thz').textContent=r.hz.toFixed(1)+' Hz';
const n=$('needle');if(n)n.style.transform='rotate('+cl(ct*1.1,-55,55)+'deg)';
const t=Math.abs(ct)<=5;$('gauge').classList.toggle('tuned',t);$('tuner').classList.toggle('tuned',t);
const s=$('tstat');s.className='pill '+(t?'ok':'warn');s.textContent=t?'✅ In tune!':ct<0?'↓ Tune up':'↑ Tune down';
const v=TUNE[st.tune].v;let bi=0,bd=1e9;v.forEach((m,i)=>{const d=Math.abs(m-r.midi);if(d<bd){bd=d;bi=i}});
[...$('strs').children].forEach((b,i)=>b.classList.toggle('near',i===bi));
$('thint').textContent='Closest: string '+(6-bi)+' · '+mname(v[bi])+' ('+hz(v[bi]).toFixed(1)+' Hz)';
updateProximityFeedback(ct,'tuner');
tlast=r;navNow()}
async function devs(){if(!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices)return;
const d=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='audioinput'),s=$('dev');
const cur=MIC.stream?MIC.stream.getAudioTracks()[0].getSettings().deviceId:MIC.prof.deviceId||'';
s.innerHTML=d.map((x,i)=>'<option value="'+esc(x.deviceId)+'">'+esc(x.label||'Microphone '+(i+1))+'</option>').join('')||'<option value="">Default system mic</option>';if(cur)s.value=cur}
function tstop(){tuner.on=false;micPut('tuner');$('ttog').textContent='🎙️ Start Tuner';$('ttog').classList.remove('d');$('ttog').classList.add('p');tidle('Mic off')}
async function tstart(d){const e=$('terr');e.classList.remove('on');
try{await micGet('tuner',d);tuner.on=true;$('ttog').textContent='⏹ Stop Tuner';$('ttog').classList.add('d');$('ttog').classList.remove('p');
const s=$('tstat');s.className='pill live';s.textContent='Listening…';markStep('tuner');toast('🎙️ Tuner live','ok')}
catch(x){MIC.users.delete('tuner');e.textContent='🎤 '+(x&&x.message==='insecure'?'Mic needs HTTPS or localhost — use the reference tones.':x&&x.name==='NotAllowedError'?'Mic blocked — allow access, or tune by ear.':micErrText(x));e.classList.add('on');tidle('Mic off')}}
$('ttog').onclick=()=>{tuner.on?tstop():tstart($('dev').value||undefined)};
$('dev').onchange=async e=>{const id=e.target.value||'';MIC.dev=id;MIC.prof.deviceId=id;micSave();if(!MIC.on)return;
const u=[...MIC.users];micOff();try{await micOpen(id||undefined)}catch(x){if(MIC.on&&x&&x.code==='superseded')return;u.forEach(y=>MIC.users.delete(y));tuner.on=false;coachStop(true);hwStop();tidle('Mic off');toast('🎤 '+micErrText(x),'bad')}};
$('devr').onclick=async()=>{await devs();toast('🔄 Mic list refreshed')};
$('tGate').oninput=e=>{MIC.gate=+e.target.value;MIC.prof.gate=MIC.gate;micSave();$('tGateV').textContent=e.target.value};
if($('tGate')){$('tGate').value=MIC.gate;$('tGateV').textContent=MIC.gate}
$('tGain').oninput=e=>{micGain(+e.target.value);$('tGainV').textContent=MIC.gain.toFixed(1)+'×'};
$('tLag').oninput=e=>{$('tLagV').textContent=micLatency(+e.target.value)};
if($('tGain')){$('tGain').value=MIC.gain;$('tGainV').textContent=MIC.gain.toFixed(1)+'×'}
if($('tLag')){$('tLag').value=MIC.prof.latencyMs;$('tLagV').textContent=MIC.prof.latencyMs}
/* ── Hot & Cold proximity feedback ── */
/* One coach-only lock timer: the tuner meter is display-only. */
const coachLock={timer:null,zone:null};
function resetCoachLock(){if(coachLock.timer){clearTimeout(coachLock.timer);coachLock.timer=null;coachLock.zone=null}}
function startCoachLock(zone){
 if(coachLock.timer&&coachLock.zone===zone)return;
 resetCoachLock();
 coachLock.zone=zone;
 coachLock.timer=setTimeout(()=>{coachLock.timer=null;coachLock.zone=null;if(CO.on)coachLockSuccess()},zone==='perfect'?400:800);
}
function heatZone(cents){
 const a=Math.abs(cents),pct=Math.max(0,100-a*2);
 if(a<5)return{zone:'perfect',text:'Perfect! Locked In 🎯',pct:pct,pulse:true,bar:'#39ff14',textColor:'#39ff14'};
 if(a<20)return{zone:'almost',text:'Almost there! 🔥',pct:pct,pulse:false,bar:'#ff4500',textColor:'#ff4500'};
 if(a<=50)return{zone:'warming',text:'Warming up 🌤️',pct:pct,pulse:false,bar:'linear-gradient(90deg,#ffd23f,#00d2ff)',textColor:'#ffd23f'};
 return{zone:'cold',text:'Cold ❄️',pct:0,pulse:false,bar:'#00d2ff',textColor:'#00d2ff'};
}
function updateProximityFeedback(cents,slot){
 const suf=slot==='tuner'?'Tuner':'Coach';
 const wrap=document.getElementById('heatWrap'+suf),bar=document.getElementById('heatBar'+suf),txt=document.getElementById('heatText'+suf);
 if(!wrap||!bar||!txt)return;
 if(cents==null||!Number.isFinite(cents)){wrap.style.display='none';if(slot==='coach')resetCoachLock();return}
 wrap.style.display='';
 const z=heatZone(cents);
 bar.style.width=z.pct.toFixed(0)+'%';
 bar.style.background=z.bar;
 txt.textContent=z.text;
 txt.style.color=z.textColor;
 txt.classList.toggle('heatpulse',z.pulse);
 if(slot==='coach'){
  if(z.zone==='almost'||z.zone==='perfect')startCoachLock(z.zone);
  else resetCoachLock();
 }
}
/* Tests drive the meter through the one call the mic detector makes, so a test reads the
   real bar, label and lock timer instead of a synthetic reading of its own. */
if(typeof window!=='undefined')window.__gtdHeat={update:updateProximityFeedback};
