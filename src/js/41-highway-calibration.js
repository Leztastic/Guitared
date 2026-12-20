/* ── v2.9: input-delay calibration for Rhythm Highway ── */
function calFeed(r,n){const rm=MIC.rms||0;
 if(rm>.02&&rm>CAL.prev*2.2&&n-CAL.lastOn>250){CAL.lastOn=n;if(CAL.st)CAL.st.reset()}/* fresh attack: let the same note fire again */
 CAL.prev=rm;
 const ok=r&&r.hz>=70&&r.hz<=700?r:null;/* guitar range only: ignores the 1-1.5 kHz clicks leaking into the mic */
 if(CAL.st&&CAL.st.feed(ok,n))CAL.ev.push(n);
 if(CAL.cb)CAL.cb()}
/* clicks/events: ms on one clock. Pairs each detected note with the click before it; median = input delay. */
function hwCalCompute(clicks,events){const L=[],used=new Set();
 for(const e of events){let bi=-1;for(let i=0;i<clicks.length;i++){if(clicks[i]<=e-40)bi=i;else break}
  if(bi<0||used.has(bi))continue;const d=e-clicks[bi];if(d>1100)continue;used.add(bi);L.push(d)}
 if(L.length<5)return{err:'few',n:L.length};
 const q=[...L].sort((a,b)=>a-b),med=q[q.length>>1],dev=L.map(x=>Math.abs(x-med)).sort((a,b)=>a-b)[L.length>>1];
 if(dev>70)return{err:'uneven',spread:Math.round(dev),n:L.length};
 return{ms:Math.round(med),spread:Math.round(dev),n:L.length}}
function hwCalFirstRun(after){if(hwCalNeeded())hwCalOpen({required:true,onDone:after});else after()}
function hwCalOpen(o){o=o||{};if($('hwcal'))return;const req=!!o.required;
let kind='mic',busy=false,tick=null,tmo=null,called=false,okDone=false;const wasSound=sound;
const ov=v26ov('<h3>🎯 Calibrate your input</h3><p class="sub">Rhythm Highway judges what the app <b>hears</b>, and that arrives a little late — more with a microphone than with an audio interface. This 15-second test measures it for the input you are using now, so your hits line up with the notes.</p><div class="mh">What are you playing through?</div><div class="v26opts" id="hcK"><button type="button" class="btn v26opt on" data-k="mic">🎙 Microphone</button><button type="button" class="btn v26opt" data-k="line">🔌 Interface / line in</button></div><p class="sub" id="hcTip"></p><p class="sub"><b>Play any single note — open low E is perfect — on each of the 8 clicks.</b> Let it ring.</p><div id="hcD" aria-hidden="true">'+'<i class="hcd"></i>'.repeat(8)+'</div><p class="sub" id="hcS" aria-live="polite">Ready when you are.</p><div class="io" id="hcIO"><button class="btn p" id="hcGo" type="button">Start</button>'+(req?'':'<button class="btn s" id="hcX" type="button">Cancel</button>')+'</div>','Input calibration');ov.id='hwcal';
const st=t=>{$('hcS').textContent=t};
const tip=()=>{$('hcTip').textContent=kind==='mic'?'Hold the guitar close to the mic and play at a steady volume.':'Use headphones so the click can’t bleed into your input.'};tip();
$('hcK').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;kind=b.dataset.k;[...$('hcK').children].forEach(x=>x.classList.toggle('on',x===b));tip()};
const cleanup=()=>{CAL.on=false;CAL.cb=null;clearInterval(tick);clearTimeout(tmo);if(MIC.users.has('cal'))micPut('cal');if(!wasSound&&sound)setSound(false)};
const fin=()=>{if(called)return;called=true;if(o.onDone)o.onDone()};
const fail=x=>{busy=false;$('hcGo').disabled=false;$('hcGo').textContent='Try again';
 st('🎤 '+(x&&x.message==='insecure'?'The mic needs HTTPS or localhost — see the README.':micErrText(x)));
 if(req&&!$('hcNo')){const b=document.createElement('button');b.type='button';b.className='btn s';b.id='hcNo';b.textContent='I can’t use an input right now';b.onclick=()=>{S.set('hwcalno',true);cleanup();ov.close();fin()};$('hcGo').insertAdjacentElement('afterend',b)}};
const done=()=>{okDone=true;$('hcS').innerHTML='✓ Input delay <b id="hcV">'+MIC.hwLat+' ms</b> saved for '+esc(MIC.prof.label||'this input')+'. Nudge it if Highway still feels early or late.';
 $('hcIO').innerHTML='<button class="btn s" id="hcM" type="button">−10 ms</button><button class="btn s" id="hcP" type="button">+10 ms</button><button class="btn s" id="hcRe" type="button">Redo</button><button class="btn p" id="hcOk" type="button">Done</button>';
 const nud=d=>{hwLatSet(cl(MIC.hwLat+d,0,600),kind);$('hcV').textContent=MIC.hwLat+' ms'};
 $('hcM').onclick=()=>nud(-10);$('hcP').onclick=()=>nud(10);
 $('hcRe').onclick=()=>{okDone=false;busy=false;$('hcIO').innerHTML='<button class="btn p" id="hcGo" type="button">Start</button>';$('hcGo').onclick=start;st('Ready when you are.');[...$('hcD').children].forEach(d=>d.classList.remove('on'))};
 $('hcOk').onclick=()=>{ov.close();fin()}};
const finish=clicks=>{const ev=CAL.ev.slice(),r=hwCalCompute(clicks,ev);if(!r.err)hwLatSet(r.ms,kind);cleanup();
 if(r.err){busy=false;$('hcGo').disabled=false;$('hcGo').textContent='Try again';st(r.err==='few'?'Only heard '+r.n+' of 8 notes. Play a clear single note on each click (closer to the mic helps), then try again.':'Timing was uneven (~'+r.spread+' ms spread) — keep a steady beat and try again.');return}
 done()};
async function start(){if(busy)return;busy=true;$('hcGo').disabled=true;st('Opening your input…');
 try{await micGet('cal')}catch(x){fail(x);return}
 if(!MIC.on){fail({message:'Could not open the input'});return}
 const c=audio();try{if(c.resume)await c.resume()}catch(e){}
 if(!sound)setSound(true);
 const N=10,skip=2,gap=1.3,t0=c.currentTime+1.8,T=[];
 const ts=c.getOutputTimestamp?c.getOutputTimestamp():null;
 const toPerf=t=>ts&&ts.contextTime>0&&ts.performanceTime>0?ts.performanceTime+(t-ts.contextTime)*1000:performance.now()+(t-c.currentTime)*1000+((c.outputLatency||c.baseLatency||0)*1000);
 for(let i=0;i<N;i++){T.push(t0+i*gap);blip(i%4?1000:1500,t0+i*gap,.06,.7,'square')}
 const clicks=T.slice(skip).map(toPerf);CAL.clicks=clicks;
 CAL.ev=[];CAL.st=stable(150,false);CAL.prev=0;CAL.lastOn=0;CAL.on=true;
 CAL.cb=()=>{const k=CAL.ev.filter(e=>e>=clicks[0]-100).length;[...$('hcD').children].forEach((d,i)=>d.classList.toggle('on',i<k))};
 tick=setInterval(()=>{const k=Math.floor((c.currentTime-t0)/gap)+1;if(k<1)st('Get ready…');else if(k<=skip)st('Click '+k+' of '+skip+' · practice — play on the click');else if(k<=N)st('Click '+(k-skip)+' of '+(N-skip)+' · keep playing on each click')},100);
 tmo=setTimeout(()=>finish(clicks),(t0+N*gap+1.0-c.currentTime)*1000)}
$('hcGo').onclick=start;
const hx=$('hcX');if(hx)hx.onclick=()=>{cleanup();ov.close()};
ov.onEsc=()=>{cleanup();if(okDone)fin();else if(req&&hwCalNeeded())setTimeout(()=>hwCalOpen(o),60)}}
function hwCalBadge(){const m=$('hwMic');if(!m)return;let b=$('hwCalB');
 if(!b){b=document.createElement('div');b.id='hwCalB';b.className='sub';b.style.margin='6px 0';(m.closest('label')||m.parentElement).insertAdjacentElement('afterend',b)}
 if(!m.checked){b.hidden=true;return}
 const e=hwLatEntry();b.hidden=false;
 b.innerHTML=(e?'🎯 Input delay <b>'+Math.round(+e.ms)+' ms</b> · ':'⚠️ This input isn’t calibrated yet — notes may read late. ')+'<button type="button" class="btn s" id="hwCalGo">'+(e?'Recalibrate':'Calibrate (15 s)')+'</button>';
 $('hwCalGo').onclick=()=>hwCalOpen({})}
safe(()=>{const m=$('hwMic');if(m)m.addEventListener('change',hwCalBadge);hwCalBadge()},'hw cal badge');
if(typeof window!=='undefined')window.__gtdCal={compute:hwCalCompute,needed:hwCalNeeded,set:hwLatSet,sync:hwLatSync,nearest:hwNearest,MIC:MIC,HW:HW,HITX:HITX,CAL:CAL};
