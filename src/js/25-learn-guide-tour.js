/* ═════ GUIDE + TOUR ═════ */
const PATHS={
new:{n:'🌱 New to guitar',b:'Never held one? Five stops, about fifteen minutes.',s:[
{t:'Day One',d:'Hold it, tune it, play one note and one chord.',id:'r0'},
{t:'Note Map & Warm-Up',d:'The triangle finds every note. Then the chromatic warm-up.',id:'r1'},
{t:'Power chords',d:'Two notes, one shape, every punk song.',id:'p1'},
{t:'Metronome at 60',d:'Slow and clean beats fast and sloppy.',go:'#metro'},
{t:'Highway on slow',d:'Speed 90, guide sound on. Learn to land on the line.',go:'#highway'}]},
rock:{n:'🤘 Rock player',b:'You know some shapes; the neck is still a blur. This fixes that.',s:[
{t:'Pentatonic engine',d:'Five positions, sequences, stretch shapes.',id:'r2'},
{t:'Bend & vibrato',d:'Target notes first. Expression versus error.',id:'r3'},
{t:'Alternate picking & 3NPS',d:'The DUD / UDU two-string cycle, done properly.',id:'r4'},
{t:'7th arpeggios & substitution',d:'Em7 over Cmaj7 = Cmaj9.',id:'r6'},
{t:'Highway, guide off',d:'Same shapes, now in time and from memory.',go:'#highway'}]},
punk:{n:'⚡ Punk fast-track',b:'Three chords and the truth, in the shortest time.',s:[
{t:'Power chords',d:'Root + 5th. Why no 3rd survives distortion.',id:'p1'},
{t:'Slides & palm mute',d:'Aggression for free, and the b5 shock.',id:'p2'},
{t:'Ties & syncopation',d:'Upbeats only. That is the lurch.',id:'p4'},
{t:'Song forms & the lift',d:'Sections, stops, whole-step modulation.',id:'p6'},
{t:'Highway, power drive',d:'Straight eighths at 160 — set Speed to 290+ so spacing matches the tempo.',go:'#highway'}]}
};
/* Lesson steps in each path show the current lesson title from the lesson data (LESSON_RENAME). */
for(const k in PATHS)for(const s of PATHS[k].s){if(s.id){const l=byId(s.id);if(l)s.t=l.t}}
/* The recommended spine: all forty-one lessons in teaching order. The three PATHS are on-ramps into
   it, and the NEXT UP fallback walks it, so no track finishes while a fundamental is still missing. */
const SPINE=[
['r0','c1','c3','p1','r1','c2','p2'],
['r2','p3','c4','r3','p4','c5'],
['r4','c6','p5','r5','p6','r6'],
['i1','i2','i3','i4','i5','i6','a1','a2','a3','a4','a5','a6','n1','n2','n3','n4','n5','n6','n7','n8','n9','n10']
];
const FEATS=[
{e:'🛣️',n:'Rhythm Highway',d:'Six lanes, notes on the beat, judged by keys, mouse or your real guitar. Load an MP3 and play along.',go:'#highway'},
{e:'🎼',n:'Guitar Tabs',d:'Searchable library of riffs, play along with synth band or the original song.',go:'#tabs'},
{e:'🎸',n:'The neck',d:NSETS+' scale and chord sets, 12 roots, 12–24 frets, left-handed flip, real audio.',go:'#board'},
{e:'📏',n:'Rule + why',d:'Every lesson states the rule in one line, then what it buys you.',id:'r4'},
{e:'▶',n:'Live demos',d:'Narrated and steppable, with its own sounding fretboard.',id:'r1',ph:'watch'},
{e:'✅',n:'Three quiz types',d:'Choice, click-the-note on a dark neck, and ear questions.',id:'r5',ph:'prove'},
{e:'🎤',n:'Mic coach',d:'The tuner listens and ticks off target notes as you play them. Hold each target note steady for about half a second to lock it in; the Heat meter shows how close you are. With Match octave off, any octave of the target note counts; with it on, only the exact note does.',id:'r1',ph:'play'},
{e:'🎛️',n:'Tuner & presets',d:'Cents needle plus reference tones and six tunings.',go:'#tuner'},
{e:'⏱️',n:'Metronome',d:'30–240 BPM on the audio clock, four subdivisions, tap tempo.',go:'#metro'},
{e:'🗓️',n:'Practice plan',d:'Editable blocks and a running clock that advances itself.',go:'#plan'},
{e:'🎯',n:'Today',d:'A review queue for what you missed, plus a one-button 15-minute session.',go:'#review'},
{e:'🔥',n:'Riff Recall',d:'8 rounds, 3 hearts, the same set every day. Hard demands the exact octave.',go:'#recall'},
{e:'🎵',n:'Song Mode',d:'Chord charts on a clock — strum each chord as it lights up.',go:'#songs'},
{e:'📚',n:'Reference',d:'Computed formulas, substitution chart, notation legend.',go:'#ref'},
{e:'🎨',n:'5 themes · one mute',d:'Stage, Amp, Zine, Vinyl, Tube. 🔊 silences everything at once.',go:'#nav'}
];
const STEPS=[
{id:'note',e:'🎵',t:'Hear a note',d:'Click any dot on the neck.',go:'#board'},
{id:'key',e:'🔑',t:'Change root',d:'Watch every degree move.',go:'#board'},
{id:'mode',e:'🔦',t:'Change the set',d:'Try a power chord or a mode.',go:'#board'},
{id:'tuner',e:'🎛️',t:'Use the tuner',d:'Mic it, or tap a reference tone.',go:'#tuner'},
{id:'metro',e:'⏱️',t:'Start the click',d:'Space bar works anywhere.',go:'#metro'},
{id:'highway',e:'🛣️',t:'Run the highway',d:'Land notes on the line.',go:'#highway'},
{id:'tabs',e:'🎼',t:'Play a tab',d:'Load a riff and hit play.',go:'#tabs'},
{id:'lesson',e:'📖',t:'Open a lesson',d:'It expands into the studio.',lid:'r1'},
{id:'demo',e:'▶',t:'Watch a demo',d:'Press Play demo.',lid:'r1',ph:'watch'},
{id:'quiz',e:'✅',t:'Pass a quiz',d:'70% masters the lesson.',lid:'r1',ph:'prove'},
{id:'coach',e:'🎤',t:'Try the mic',d:'Start listening, or Hear it first.',lid:'r1',ph:'play'},
{id:'recall',e:'🔥',t:'Finish a recall run',d:'Win or lose — just complete it.',go:'#recall'},
{id:'plan',e:'🗓️',t:'Run the plan',d:'Start the block clock.',go:'#plan'}
];
const SIDS=new Set(STEPS.map(s=>s.id));
const TOUR=[
{t:'#guide',h:'Welcome 🧭',b:'Forty-one lessons — Day One for your first day, twelve from the two tracks, twenty-nine original lessons (ten in Next Steps) — that all run the same way. Pick a path; the card names your next step, and 🧰 All tools lists everything. Nine quick stops.'},
{t:'#studio',before:'open',h:'The Lesson Studio 🎓',b:'Forty-one lessons, six tracks, one format: Rule, Watch, Prove, Play. Pick a track and a lesson and the section expands to full size — nothing is just text you read once.'},
{t:'#pWatch',f:'#studio',before:'watch',h:'▶ Live demonstration',b:'A narrated demo on its own fretboard. Play it through or step with Back and Next; every step highlights and sounds the exact notes.',act:{l:'▶ Play it',d:{a:'demo-play'}}},
{t:'#board',h:'The neck',b:'Every dot is a real note — click to hear it. Colours show the degree, spelled correctly for the set you picked.'},
{t:'#bctl',h:'Four live controls',b:'Root, set, labels and fret count change the neck as you pick them. Tone, volume, left-handed flip and inlays sit behind the ⚙ in this card header; above the controls: play, randomize, export SVG and reset.'},
{t:'#tabs',h:'Guitar Tabs 🎼',b:'Search the library, load a riff, play it back with the synth. Toggle the synth band for drums and bass, or load the original song and play along.'},
{t:'#highway',h:'The Rhythm Highway 🛣️',b:'This is where reading becomes playing. Notes fall toward the amber line on the beat; you answer with keys 1–6, a lane click, or your real guitar.',act:{l:'▶ Start a run',d:{a:'hw-start'}}},
{t:'#tuner',h:'Tuner & click',b:'Cents needle with mic detection, or reference tones by ear. Six presets retune the whole app. The metronome runs on the audio clock so it never drifts.'},
{t:'#guide',h:'You are ready',b:'Daily habit: one lesson mastered, one highway run, one recall run. The Continue card stays at the top and always names the next step — Hide it whenever you like.',act:{l:'✅ Finish',d:{a:'tour-close'}}}
];
const G={path:PATHS[S.get('path','new')]?S.get('path','new'):'new',steps:new Set(ar('steps').filter(i=>SIDS.has(i))),
hid:S.get('ghid',false)===true,paid:S.get('gpaid',false)===true};
/* The old tour collapsed the guide for everyone; that flag is not a deliberate Hide, so clear it once. */
if(S.get('guideVer',0)!==2){if(G.hid){G.hid=false;S.set('ghid',false)}S.set('guideVer',2)}
const TOURST={on:false,i:0,cache:{},size:{w:350,h:230},measure:true,tab0:null};
function markStep(id){if(G.steps.has(id))return;const s=STEPS.find(x=>x.id===id);if(!s)return;
G.steps.add(id);S.set('steps',[...G.steps]);nupDraw();toast('✓ '+s.t,'ok');
if(G.steps.size===STEPS.length&&!G.paid){G.paid=true;S.set('gpaid',true);P.xp+=25;saveP();prof();conf($('gconf'));win();toast('🧭 All first steps done! +25 XP','ok')}}
function attrs(s){const L=s.lid||(s.go?null:s.id);return L?'data-a="guide-go" data-id="'+L+'"'+(s.ph?' data-ph="'+s.ph+'"':''):'data-a="guide-go" data-go="'+esc(s.go)+'"'}
function nupTrack(l){for(const k in TRK)if(TRK[k].indexOf(l)>-1)return k;return 'rock'}
function nupLesson(l){const t=nupTrack(l),n=(TRK[t]||[]).indexOf(l)+1,si=SPINE.findIndex(s=>s.indexOf(l.id)>=0);
 return {k:'lesson',id:l.id,kicker:'NEXT LESSON',title:'Lesson '+n+' — '+l.t,meta:'≈5 min · '+(si>=0?'Stage '+(si+1)+'/4 · ':'')+l.src}}
function stepDone(go){if(!go)return false;const s=STEPS.find(x=>x.go===go);return !s||G.steps.has(s.id)}
function pathDone(p){return p.s.filter(s=>s.id?mastered.has(s.id):stepDone(s.go)).length}
function nupPick(){
 const p=PATHS[G.path],due=rqDue().length;
 if(due)return{k:'review',kicker:'DUE NOW',title:'Review '+due+' weak spot'+(due>1?'s':'')+' · 15 min',meta:'One button builds the session from what you missed'};
 for(const s of p.s){
  if(s.id){const l=byId(s.id);if(l&&!mastered.has(l.id))return nupLesson(l)}
  else if(!stepDone(s.go))return{k:'tool',go:s.go,kicker:'NEXT STEP',title:s.t,meta:'≈3 min · '+s.d}}
 const nid=nextLessonId();
 if(nid&&!mastered.has(nid))return nupLesson(byId(nid));
 return{k:'recall',kicker:'DAILY WARM-UP',title:'8-round Riff Recall',meta:'≈6 min · keep the streak alive'}}
function nupDraw(){const r=nupPick(),go=$('nupGo');if(!go)return;
$('gsub').textContent=G.hid?mastered.size+'/'+ALL.length+' mastered · '+PATHS[G.path].n:'one next step, chosen from what you have done';
$('gchip').textContent='🧭 Continue';
const p=PATHS[G.path];
$('gwelcome').innerHTML=(S.get('seen',false)?'Welcome back — <b>'+mastered.size+'/'+ALL.length+'</b> lessons mastered. ':'Hey 👋 41 lessons: <b>Day One first</b>, <b>12 from the two tracks</b>, <b>29 original lessons</b> (10 in Next Steps). ')+p.b;
[...$('paths').children].forEach(b=>{const q=PATHS[b.dataset.p]||PATHS[G.path],on=b.dataset.p===G.path;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.innerHTML=q.n+' <small>'+pathDone(q)+'/'+q.s.length+'</small>'});
$('nupKicker').textContent=r.kicker;$('nupTitle').textContent=r.title;$('nupMeta').textContent=r.meta;
go.dataset.k=r.k;if(r.id)go.dataset.id=r.id;else delete go.dataset.id;if(r.go)go.dataset.go=r.go;else delete go.dataset.go;
firstStepsApply();dailyDraw();}
function guideDraw(){$('guide').classList.toggle('hid',G.hid);$('gtog').textContent=G.hid?'▸ Open guide':'▾ Hide';nupDraw();
$('feats').innerHTML=FEATS.map(f=>'<div class="stop"><b>'+f.e+' '+f.n+'</b><p>'+f.d+'</p><button class="btn s" '+attrs(f)+'>Show me →</button></div>').join('')}
function guideGo(d){if(d.id){openLesson(d.id,d.ph||'learn');$('studio').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse('#studio'),430);return}
const s=d.go||'#guide',e=document.querySelector(s);if(e){secOpen(e);e.scrollIntoView({behavior:'smooth',block:s==='#nav'?'start':'center'});setTimeout(()=>pulse(s),430)}}
$('paths').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p===G.path)return;G.path=b.dataset.p;S.set('path',G.path);nupDraw();toast('🚏 Path: '+PATHS[G.path].n)};
function tourSectionOf(el){return el&&el.closest?el.closest('section.card'):null}
/* What a reader can see, without trusting layout: jsdom has no rects and a zero-size box is not
   proof of anything, so hiding is read from the same state the page uses. */
function tourShown(el){if(!el)return false;for(let n=el;n&&n.nodeType===1;n=n.parentElement){
if(n.hidden)return false;
if(n.style&&n.style.display==='none')return false;
try{if(getComputedStyle(n).display==='none')return false}catch(e){}}
return true}
/* Resolve the stop's target: the section it lives in unfolds for the walkthrough (never saved), and
   a stop whose target cannot be shown rings its own section instead of jumping to the guide. */
function tourEl(){const s=TOUR[TOURST.i],q=[s.t,s.f];
/* While the Your first steps card is shown, the guide card is hidden, so stops about it ring the card instead. */
const fsc=$('startHere');if(fsc&&!fsc.hidden&&q[0]==='#guide')q[0]='#startHere';
for(let i=0;i<q.length;i++){if(!q[i])continue;const e=document.querySelector(q[i]);if(!e)continue;
/* A stop can live in any panel: bring that panel up before anything is measured. */
if(typeof tabShow==='function')tabShow(e);
if(tourShown(e))return e}
for(let i=0;i<q.length;i++){const e=q[i]&&document.querySelector(q[i]),sec=e&&tourSectionOf(e);if(sec&&tourShown(sec))return sec}
return $('guide')}
function tourScroll(){const el=tourEl();
if(innerWidth<760){const t=scrollY+el.getBoundingClientRect().top-$('nav').offsetHeight-12;scrollTo({top:Math.max(0,t),behavior:'smooth'})}
else el.scrollIntoView({behavior:'smooth',block:'center'})}
function tourDraw(){const s=TOUR[TOURST.i];
if(s.before==='open'&&!LID)openLesson('r1','learn');
else if(s.before&&['learn','watch','prove','play'].indexOf(s.before)>=0){if(!LID)openLesson('r1',s.before);else setPhase(s.before)}
$('tnum').textContent='STOP '+(TOURST.i+1)+' / '+TOUR.length;$('ttl').textContent=s.h;$('txt').textContent=s.b;
const a=$('tact');a.innerHTML='';
if(TOURST.i===TOUR.length-1){
 const mk=(label,dataset,cls)=>{const b=document.createElement('button');b.className='btn '+(cls||'s');b.textContent=label;Object.keys(dataset).forEach(k=>b.dataset[k]=dataset[k]);return b};
 a.appendChild(mk('📖 Continue a lesson',{a:'next-step',k:'lesson'},'p'));
 a.appendChild(mk('🎯 Practice now',{a:'next-step',k:'practice'}));
 a.appendChild(mk('🎼 Play a riff',{a:'next-step',k:'riff'}));
}
else if(s.act){const b=document.createElement('button');b.className='btn s';b.textContent=s.act.l;
Object.keys(s.act.d).forEach(k=>b.dataset[k]=s.act.d[k]);a.appendChild(b)}
$('tback').disabled=TOURST.i===0;$('tnext').textContent=TOURST.i===TOUR.length-1?'Finish ✓':'Next →';
$('tdots').innerHTML=TOUR.map((_,i)=>'<i class="'+(i===TOURST.i?'on':i<TOURST.i?'past':'')+'"></i>').join('');
TOURST.measure=true;TOURST.cache={};
/* Stamped where the spotlight actually landed, so a test can ask this question directly. */
const tel=tourEl();$('tour').dataset.target=tel&&tel.id?tel.id:''}
function tourPos(){if(!TOURST.on)return;const h=$('thole'),c=$('tcard');
if(TOURST.measure){TOURST.size={w:c.offsetWidth,h:c.offsetHeight};TOURST.measure=false}
const r=tourEl().getBoundingClientRect(),p=8,k=TOURST.cache;
const l=Math.round(r.left-p),t=Math.round(r.top-p),w=Math.round(r.width+p*2),hh=Math.round(r.height+p*2);
if(l!==k.l){h.style.left=l+'px';k.l=l}if(t!==k.t){h.style.top=t+'px';k.t=t}
if(w!==k.w){h.style.width=w+'px';k.w=w}if(hh!==k.h){h.style.height=hh+'px';k.h=hh}
const W=innerWidth,H=innerHeight,cw=TOURST.size.w,ch=TOURST.size.h;let x,y;
if(W<760){x=11;y=Math.max(11,H-ch-11);if(k.mw!==W){c.style.width=(W-22)+'px';k.mw=W;TOURST.measure=true}}
else{if(k.mw){c.style.width='';k.mw=0;TOURST.measure=true}y=r.bottom+13;if(y+ch>H-11)y=r.top-ch-13;
if(y<11)y=Math.max(11,H-ch-11);x=cl(r.left,11,Math.max(11,W-cw-11))}
x=Math.round(x);y=Math.round(y);if(x!==k.x){c.style.left=x+'px';k.x=x}if(y!==k.y){c.style.top=y+'px';k.y=y}}
function tourStart(){if(RC.on){toast('Finish the recall run first 🔥','warn');return}
TOURST.on=true;TOURST.i=0;TOURST.cache={};TOURST.measure=true;
/* The walkthrough walks every tab, so remember where it was started from. */
TOURST.tab0=CURTAB;
/* Focus mode hides the very cards the tour wants to point at, so step out of it for the walk. */
setFocusMode(false);
$('tour').hidden=false;tourDraw();tourScroll();tourPos()}
function tourGo(i){TOURST.i=cl(i,0,TOUR.length-1);tourDraw();tourScroll()}
function tourClose(){if(!TOURST.on)return;TOURST.on=false;$('tour').hidden=true;S.set('seen',true);G.hid=false;S.set('ghid',false);
/* Put the reader back on the tab they started the tour from. */
if(TOURST.tab0)switchTab(TOURST.tab0);TOURST.tab0=null;
/* The tour walked the whole page, so step out of focus mode: every card must stay reachable (including the “What next?” chip). The reader can re-focus from the studio. */
setFocusMode(false);
guideDraw();toast('🧭 Your next step is at the top','ok')}
function nextLessonId(){const missed=ar('missed').filter(id=>byId(id)&&!mastered.has(id));
if(missed.length)return missed[0];
for(const id of SPINE.flat()){const l=byId(id);if(l&&!mastered.has(l.id))return l.id}
return ALL.length?ALL[0].id:null}
function showNextStep(kind){
if(kind==='lesson'){const nid=nextLessonId();if(nid){openLesson(nid,'learn');$('studio').scrollIntoView({behavior:'smooth',block:'start'})}return}
if(kind==='practice'){const e=document.querySelector('#highway');if(e){tabShow(e);e.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>pulse('#highway'),420)}return}
if(kind==='riff'){const e=document.querySelector('#tabs');if(e){tabShow(e);e.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>pulse('#tabs'),420)}return}
const prev=document.activeElement;
const ov=document.createElement('div');ov.id='nextstep';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','What should I do next?');ov.style.cssText='position:fixed;inset:0;z-index:450;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
const closeModal=()=>{document.removeEventListener('keydown',onKey);ov.remove();if(prev&&prev.isConnected&&prev.focus)prev.focus()};
ov.addEventListener('click',e=>{if(e.target===ov)closeModal()});
/* Modal: Escape closes, Tab cycles inside the card, and closing hands focus back to the opener. */
function onKey(e){if(e.key==='Escape'){e.preventDefault();closeModal();return}
if(e.key!=='Tab')return;const f=[...ov.querySelectorAll('button')].filter(b=>!b.disabled);
if(!f.length)return;const a=document.activeElement,first=f[0],last=f[f.length-1];
if(!ov.contains(a)||(!e.shiftKey&&a===last)){e.preventDefault();first.focus()}
else if(e.shiftKey&&a===first){e.preventDefault();last.focus()}}
document.addEventListener('keydown',onKey);
const card=document.createElement('div');card.style.cssText='background:var(--sf);border:1px solid var(--br);border-radius:15px;padding:16px;max-width:360px;width:92vw;box-shadow:0 22px 64px rgba(0,0,0,.6)';
const title=document.createElement('h3');title.style.cssText='font-size:16px;font-weight:900;margin-bottom:6px';title.textContent='🧭 What should I do next?';
const body=document.createElement('p');body.style.cssText='font-size:12.5px;font-weight:600;color:var(--mut);line-height:1.5;margin-bottom:12px';
const nid=nextLessonId();
const missed=ar('missed').filter(id=>byId(id)&&!mastered.has(id));
body.textContent=missed.length?'You missed a quiz recently — retry it, or move on.':'Pick a path and keep the streak going.';
card.appendChild(title);card.appendChild(body);
const mk=(label,action,cls)=>{const b=document.createElement('button');b.className='btn '+(cls||'s');b.textContent=label;b.style.cssText='margin:4px 4px 4px 0';b.onclick=()=>{closeModal();action()};return b};
const goLesson=()=>{if(nid){openLesson(nid,'learn');$('studio').scrollIntoView({behavior:'smooth',block:'start'})}};
 const goPractice=()=>{const e=document.querySelector('#highway');if(e){tabShow(e);e.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>pulse('#highway'),420)}};
 const goRiff=()=>{const e=document.querySelector('#tabs');if(e){tabShow(e);e.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>pulse('#tabs'),420)}};
card.appendChild(mk('📖 Continue a lesson',goLesson,'p'));
card.appendChild(mk('🎯 Practice now',goPractice));
card.appendChild(mk('🎼 Play a riff',goRiff));
const close=document.createElement('button');close.className='btn s';close.textContent='✕ Close';close.style.cssText='margin-top:8px';close.onclick=()=>closeModal();card.appendChild(close);
ov.appendChild(card);document.body.appendChild(ov);
const firstBtn=card.querySelector('button');if(firstBtn)firstBtn.focus();
}
