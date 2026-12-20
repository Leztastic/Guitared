/* ── v2.13.12: "Your first steps" card. One card for Start here, the next step and the first wins.
   Ticks come from real progress, so no new saved key is needed. "Don't show again" keeps the old startHere key. ── */
var FS_FORCE=false;
var FS_STEPS=[
 {t:'🎛️ Tune up',d:'~30 sec · Tap string 6 for a reference tone, then match it with the peg. No mic and no cable needed.',btn:'Open tuner',go:'#tuner',ear:true,done:()=>G.steps.has('tuner')},
 {t:'🧭 Count the beat',d:'~2 min · Count 1 2 3 4 with the pulse trainer.',btn:'Open Count the beat',go:'#pulse',done:()=>S.get('pulseDone',false)===true},
 {t:'🎵 First notes',d:'~60 sec · Play your first notes in Lesson 1: Note Map & Warm-Up.',btn:'Start lesson 1',lid:'r1',done:()=>mastered.has('r1')},
 {t:'🎸 First chord',d:'~2 min · Play your first chord in Power chords.',btn:'Open Power chords',lid:'p1',done:()=>mastered.has('p1')},
 {t:'🛣️ Slow Rhythm Highway run',d:'~90 sec · Play one run on the Rhythm Highway (a scrolling note lane).',btn:'Open highway',go:'#highway',done:()=>G.steps.has('highway')}
];
function firstStepsDone(){return Array.isArray(FS_STEPS)&&FS_STEPS.every(s=>s.done())}
function firstStepsActive(){
 if(FS_FORCE)return true;
 if(S.get('startHere',false)===true)return false;
 if(firstStepsDone())return false;
 if(typeof G!=='undefined'&&G.path&&G.path!=='new')return false;
 return true}
function firstStepsDraw(){if(!Array.isArray(FS_STEPS))return;const c=$('startHere'),ol=$('fSteps');if(!c||!ol)return;
 const all=firstStepsDone();
 ol.innerHTML=FS_STEPS.map((s,i)=>{const on=s.done();let b='';
  if(!on){
   if(s.lid)b='<button type="button" class="btn s" '+attrs({id:s.lid})+'>'+s.btn+'</button>';
   else if(s.go==='#highway'&&hwCalNeeded())b='<button type="button" class="btn s" id="fsCal">Calibrate & start</button>';
   else b='<button type="button" class="btn s" '+attrs({go:s.go})+'>'+s.btn+'</button>';
   if(s.ear)b+='<button type="button" class="btn s" id="fsEar">Tuned by ear</button>'
  }
  return '<li'+(on?' class="ok"':'')+'><span class="fwk" aria-hidden="true">'+(on?'✓':(i+1))+'</span><span class="fwt">'+s.t+' <small>'+s.d+'</small></span>'+b+'</li>'}).join('');
 const sub=$('shSub');if(sub)sub.textContent=all?'all done — you are ready for the full studio':FS_STEPS.filter(s=>s.done()).length+' / 5 done · about 15 minutes';
 const msg=$('fsDone');if(msg)msg.hidden=!all;
 const k=$('fsEar');if(k)k.onclick=()=>markStep('tuner');
 const cb=$('fsCal');if(cb)cb.onclick=()=>hwCalOpen({onDone:()=>{firstStepsApply();jump('#highway')}})}
function firstStepsApply(){const c=$('startHere'),g=$('guide');if(!c)return;
 if(firstStepsDone()&&!S.get('fwpaid',false)){S.set('fwpaid',true);P.xp+=10;saveP();prof();conf($('gconf'));toast('🎉 First steps done! +10 XP','ok')}
 const on=firstStepsActive();
 c.hidden=!on;
 if(g)g.hidden=on;
 if(on)firstStepsDraw();
 const cb=$('startHereDont');if(cb)cb.checked=S.get('startHere',false)===true}
function startHereShow(){firstStepsApply()}
function startHereOpen(){FS_FORCE=true;firstStepsApply();const cbx=$('startHereDont');if(cbx)cbx.checked=false;const c=$('startHere');if(!c)return;secOpen(c);try{c.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}setTimeout(()=>{const cb=$('startHereDont');if(cb&&cb.focus)cb.focus()},350)}
function startHereInit(){const cb=$('startHereDont'),lk=$('startHereLink'),ft=$('fTour');
 if(cb){cb.checked=S.get('startHere',false)===true;cb.onchange=()=>{S.set('startHere',cb.checked);FS_FORCE=false;firstStepsApply()}}
 if(lk)lk.onclick=e=>{if(e&&e.preventDefault)e.preventDefault();startHereOpen()};
 if(ft)ft.onclick=()=>{if(typeof tourStart==='function')tourStart()};
 firstStepsApply()}
if(typeof window!=='undefined')window.__gtdStartHere={open:startHereOpen,showing:()=>firstStepsActive(),done:firstStepsDone,dont:()=>S.get('startHere',false)===true};
/* first-run onboarding: only for brand-new users with no progress */
function onbOpen(){const pick={path:G.path,focus:true};
const o=v26ov('<h3>👋 Welcome to Guitared</h3><p class="sub">Two quick picks — you can change both any time.</p><div class="mh">Where are you at?</div><div class="v26opts" id="v26p">'+Object.keys(PATHS).map(k=>'<button type="button" class="btn v26opt'+(k===G.path?' on':'')+'" data-p="'+esc(k)+'">'+esc(PATHS[k].n)+'</button>').join('')+'</div><div class="mh">Layout</div><div class="v26opts" id="v26f"><button type="button" class="btn v26opt on" data-f="1">🔍 Focused (recommended)</button><button type="button" class="btn v26opt" data-f="0">🧰 Show everything</button></div><div class="io"><button class="btn p" id="v26go" type="button">Let’s play</button><button class="btn s" id="v26sk" type="button">Skip</button></div>','Welcome');
const sel=(id,fn)=>{$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$(id).children].forEach(x=>x.classList.toggle('on',x===b));fn(b)}};
sel('v26p',b=>{pick.path=b.dataset.p});sel('v26f',b=>{pick.focus=b.dataset.f==='1'});
const fin=ok=>{S.set('onboard',true);let after=()=>{};if(ok){if(PATHS[pick.path]){G.path=pick.path;S.set('path',G.path);nupDraw()}setFocusMode(pick.focus,true);heroMin(true,true);if(pick.path==='new'&&pick.focus){begStart();after=()=>setTimeout(primerOpen,350)}}o.close();setTimeout(()=>hwCalFirstRun(after),250)};
$('v26go').onclick=()=>fin(true);$('v26sk').onclick=()=>fin(false);o.onEsc=()=>{S.set('onboard',true);setTimeout(()=>hwCalFirstRun(()=>{}),250)}}
safe(()=>{if(!S.get('onboard',false)&&mastered.size===0&&G.steps.size===0&&!STUD.assignLink&&!/assign=/.test(location.hash))setTimeout(onbOpen,700)},'onboarding');
