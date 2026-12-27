for(const arr of [ROCK,PUNK,CRAFT,MID,ADV,NEXT]){
  for(const l of arr){if(DEEP[l.id])l.deep=DEEP[l.id];}
}const TRK={rock:ROCK,punk:PUNK,craft:CRAFT,mid:MID,adv:ADV,next:NEXT};
/* Cross-track hints: the prerequisite for a Level Up lesson, the Craft theory behind a Rock or Punk
   technique, and the ear drill that tests it. Each one is a button that jumps to that lesson or tool. */
const EARNAME={int:'Intervals',chd:'Chord quality',prg:'Progressions'};
const gymPill=et=>'🎧 Ear Gym: '+EARNAME[et]+' · Level '+gymReady(et);
function lref(id){const l=byId(id);if(!l)return null;const arr=TRK[nupTrack(l)],n=arr?arr.indexOf(l)+1:0;return n>0?{l:l,n:n}:null}
function lhint(l){const mk=(label,id)=>{const r=lref(id);return r?'<button class="btn s" data-a="lesson" data-id="'+r.l.id+'">'+label+' #'+r.n+' '+esc(r.l.t)+'</button>':''};
 const a=l.pre?mk('📏 Recommended first:',l.pre):'',b=l.theory?mk('🎼 Theory behind this:',l.theory):'',
  g=l.gym?'<button class="btn s" data-a="gym-go" data-et="'+l.gym+'">'+gymPill(l.gym)+'</button>':'';
 return a||b||g?'<div class="lhint">'+a+b+g+'</div>':''}
const ALL=ROCK.concat(PUNK,CRAFT,MID,ADV,NEXT),byId=i=>ALL.find(l=>l.id===i);
/* Apply the display names from LESSON_RENAME (top of the lesson data) and the new track labels.
   The old title stays on the lesson as l.was and in LES_ALIAS (old title → lesson id). */
const LES_ALIAS={};
for(const l of ALL){const rn=LESSON_RENAME[l.id];if(rn){if(rn.was){LES_ALIAS[rn.was]=l.id;l.was=rn.was}if(rn.t)l.t=rn.t}
 if(!l.was)l.was=l.t;
 if(l.src){for(const a in TRACK_RENAME){if(l.src.indexOf(a)===0){l.src=TRACK_RENAME[a]+l.src.slice(a.length);break}}}}
function lessonFind(q){q=String(q==null?'':q).trim().toLowerCase();if(!q)return[];return ALL.filter(l=>l.t.toLowerCase().indexOf(q)>=0||(l.was&&l.was.toLowerCase().indexOf(q)>=0))}
if(typeof window!=='undefined')window.__gtdLessonNames={title:id=>{const l=byId(id);return l?l.t:''},old:id=>{const l=byId(id);return l&&l.was?l.was:''},find:q=>lessonFind(q).map(l=>l.id),alias:LES_ALIAS,all:()=>ALL.map(l=>({id:l.id,t:l.t,was:l.was||'',src:l.src||'',styles:l.styles.slice()}))};
const DIDS=new Set(ALL.reduce((a,l)=>a.concat((l.drills||[]).map(d=>d.id)),[]));
const mastered=new Set(ar('mastered').filter(i=>byId(i))),watched=new Set(ar('watched').filter(i=>byId(i)));
/* Lessons pinned to My list, saved in localStorage under 'pinned'. Unknown old ids are dropped. */
const PINNED=new Set(ar('pinned').filter(i=>byId(i)));
function pinDraw(){const bar=$('pinBar'),box=$('pinList');if(!bar||!box)return;const ids=[...PINNED].filter(i=>byId(i));bar.hidden=!ids.length;
box.innerHTML=ids.map(id=>{const l=byId(id);return '<button class="btn s'+(id===LID?' p':'')+'" type="button" data-a="lesson" data-id="'+l.id+'">'+l.e+' '+esc(l.t)+'</button>'}).join('')}
function pinToggle(id){const l=byId(id);if(!l)return;const was=PINNED.has(id);if(was)PINNED.delete(id);else PINNED.add(id);S.set('pinned',[...PINNED]);toast(was?'📍 Removed from My list':'📌 Pinned to My list',was?'':'ok');list()}
/* Last picked style filter, saved in localStorage under 'style'. An unknown old value falls back to All. */
const cleanStyle=v=>(v==='all'||STYLES.indexOf(v)>=0)?v:'all';
let STYLESEL=cleanStyle(S.get('style','all')),TRACK='rock',LID=null,PH='learn';
/* Centralised focus-mode toggle: keeps the class, button label and persisted preference in sync. */
function setFocusMode(on,save){const p=$('panel-learn');if(p)p.classList.toggle('lesson-focus',on);
const b=$('focusTog');if(b){b.textContent=on?'🔍 Focused':'🔍 Focus';b.classList.toggle('on',on)}
if(save)S.set('lessonFocus',on)}
const DM={i:0,on:false,t:null,cfg:null,pos:{},tok:0};
const QZ={i:0,marks:[],done:false,answered:false,await:null,cfg:null,mix:false,qs:[]};
const CO={on:false,idx:0,ex:null,di:0,oct:false,wrong:0,st:stable(380,true),passed:new Set(ar('drills').filter(i=>DIDS.has(i))),err:''};
function stylePass(l){return STYLESEL==='all'||l.styles.indexOf(STYLESEL)>=0}
function setStyle(s){STYLESEL=cleanStyle(s);S.set('style',STYLESEL);
 /* A lesson that is not in the new filter closes, the same way a track change closes it. */
 if(LID&&!stylePass(byId(LID)))closeStudio();else list()}
function list(){const a=(TRK[TRACK]||ROCK).filter(stylePass);
$('llist').innerHTML=a.length?a.map((l,i)=>{const pin=PINNED.has(l.id);return '<div class="lirow"><button class="li'+(l.id===LID?' on':'')+(mastered.has(l.id)?' done':'')+'" data-a="lesson" data-id="'+l.id+'" data-alias="'+esc(l.was||'')+'"><b>'+(i+1)+'</b><span>'+l.e+' '+l.t+'</span><s>'+(mastered.has(l.id)?'✅':watched.has(l.id)?'◐':'○')+'</s></button><button class="lipin'+(pin?' on':'')+'" type="button" data-a="pin" data-id="'+l.id+'" aria-pressed="'+pin+'" aria-label="'+(pin?'Unpin ':'Pin ')+esc(l.t)+(pin?' from My list':' to My list')+'" title="'+(pin?'Unpin from My list':'Pin to My list')+'">📌</button></div>'}).join(''):'<div class="lempty">No lessons in this track with this style. Pick All or another track.</div>';
/* Style chips and every count follow the style filter: the track chip numbers split the style total
   (they add up to the denominator of the count line and the mastered chip). */
[...$('styles').children].forEach(b=>b.classList.toggle('on',b.dataset.s===STYLESEL));
[...$('tracks').children].forEach(b=>{const u=b.querySelector('u');if(u)u.textContent=(TRK[b.dataset.t]||[]).filter(stylePass).length});
const fl=ALL.filter(stylePass),fm=fl.filter(l=>mastered.has(l.id)).length;
$('lprog').textContent=fm+' / '+fl.length+' mastered';$('mchip').textContent='🎓 '+fm+'/'+fl.length+' mastered';if(typeof mixInfo==='function')mixInfo();pinDraw()}
function intro(){const r0=byId('r0');return '<div class="intro"><h3>🎓 How the Studio works</h3><p>Six tracks, one format. Pick a track above, then a lesson — it opens here at full size and walks you through four phases. Lead Guitar starts with Day One, for your first day with the guitar. No blues chapters, no scene history: just the playing concepts, compressed. The last track, Next Steps, adds extra lessons after the first thirty-one.</p><div class="flow">'+
'<div class="fc"><em>📏</em><b>1 · Rule</b><p>One sentence you can act on, plus <b>why it matters</b>.</p></div>'+
'<div class="fc"><em>▶</em><b>2 · Watch</b><p>A narrated demo on its own sounding fretboard.</p></div>'+
'<div class="fc"><em>✅</em><b>3 · Prove</b><p>Choice, click-the-note and ear questions, all explained.</p></div>'+
'<div class="fc"><em>🎤</em><b>4 · Play</b><p>The mic listens to your guitar and ticks off notes.</p></div></div>'+
'<button class="btn w p" data-a="lesson" data-id="r0">'+(r0?r0.e+' Start with '+esc(r0.t):'Start')+'</button></div>'}
function renderStage(){if(!LID){$('stage').innerHTML=intro();return}
const l=byId(LID),n=(TRK[TRACK]||ROCK).indexOf(l)+1,hint=lhint(l);
$('stage').innerHTML='<div class="lh"><em>'+l.e+'</em><div><span class="src">'+esc(l.src)+' · lesson '+n+'</span><div class="lhr"><h3>'+l.t+'</h3><button class="btn s cpy" data-a="copy-link" title="Copy a link to this lesson" aria-label="Copy a link to this lesson">🔗</button></div>'+hint+'</div><span class="badge'+(mastered.has(l.id)?' on':'')+'">'+(mastered.has(l.id)?'✅ Mastered':'○ Not mastered yet')+'</span></div>'+
'<div class="tabs-nav"><button class="tab'+(PH==='learn'?' on':'')+'" data-a="phase" data-p="learn"><i>1</i>📏 Rule</button>'+
'<button class="tab'+(PH==='watch'?' on':'')+(watched.has(l.id)?' done':'')+'" data-a="phase" data-p="watch"><i>2</i>▶ Watch</button>'+
'<button class="tab'+(PH==='prove'?' on':'')+(mastered.has(l.id)?' done':'')+'" data-a="phase" data-p="prove"><i>3</i>✅ Prove</button>'+
'<button class="tab'+(PH==='play'?' on':'')+(drillDone(l)?' done':'')+'" data-a="phase" data-p="play"><i>4</i>🎤 Play</button></div>'+
'<div class="ph'+(PH==='learn'?' on':'')+'" id="pLearn"></div><div class="ph'+(PH==='watch'?' on':'')+'" id="pWatch"></div>'+
'<div class="ph'+(PH==='prove'?' on':'')+'" id="pProve"></div><div class="ph'+(PH==='play'?' on':'')+'" id="pPlay"></div>';
renderLearn();renderWatch();renderProve();renderPlay()}
function renderDeep(l){if(!l||!l.deep)return '';
const d=l.deep;let h='<div class="deep">';
if(d.map){const m=d.map;const tn=TUNE[st.tune].v;const hiM=new Set();
if(m.hiPc!==undefined)for(let k=0;k<6;k++)for(let f=0;f<=(m.frets||12);f++){const mm=tn[k]+f;if(mm%12===m.hiPc)hiM.add(mm)}
const b=board({uid:'deep',key:m.key||0,mode:m.mode||'free',labs:m.labs||'notes',frets:m.frets||12,tune:st.tune,lefty:st.lefty,inlays:true,hiM:hiM.size?hiM:null,hiCls:'hi'});
h+='<details open id="deepMap"><summary>🗺️ '+(m.title||'Fretboard map')+'</summary><div class="dbody"><p>'+(m.body||'')+'</p><svg id="dmap" class="mapsvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+b.W+' '+VH+'" role="group" aria-label="Lesson fretboard map — click or press Enter on a dot to hear it">'+b.html+'</svg><div class="dnote" id="dmapnote" role="status" aria-live="polite">Click or press Enter on a dot to hear it.</div></div></details>'}
if(d.mistakes&&d.mistakes.length){h+='<details><summary>⚠️ Common mistakes</summary><div class="dbody">'+d.mistakes.map(x=>'<div class="mistake">'+x+'</div>').join('')+'</div></details>'}
if(d.tips&&d.tips.length){h+='<details><summary>💡 Practice tips</summary><div class="dbody">'+d.tips.map(x=>'<div class="tip">'+x+'</div>').join('')+'</div></details>'}
h+='</div>';return h}
/* Rebuild only the deep-dive block after a tuning or left-handed change, so the reference neck
   matches the live neck without resetting the lesson or the phase. */
function refreshDeep(){if(!LID)return;const w=$('pLearn')&&$('pLearn').querySelector('.deep');if(w)w.outerHTML=renderDeep(byId(LID))}
/* Chord shape strip for lessons that teach chords; lessons with no chords show none. */
function lessonShapes(l){if(!l||!l.chords||!l.chords.length||!CS_READY||typeof csShapesFor!=='function')return '';return csShapesFor(l.chords,'lessonShapes','Chord shapes for this lesson')}
function lessonExtra(l){if(!l||!l.extra||!l.extra.length)return '';return '<div class="deep" id="lessonExtra"><details open><summary>🧩 Extra examples</summary><div class="dbody">'+l.extra.map(x=>'<div class="tip"><b>'+x[0]+'</b> '+x[1]+'</div>').join('')+'</div></details></div>'}
function renderLearn(){const b=$('pLearn');if(!b||!LID)return;const l=byId(LID);
if(l.id==='r0'&&typeof doLearn==='function'){b.innerHTML=doLearn(l);return}
b.innerHTML='<div class="rule"><h4>📏 The rule</h4><p>'+l.rule+'</p></div><div class="why"><h4>💡 Why it matters</h4><p>'+l.why+'</p></div>'+
'<div class="pts">'+l.pts.map(p=>'<div class="pt"><b>'+p[0]+'</b><p>'+p[1]+'</p></div>').join('')+'</div>'+
lessonExtra(l)+lessonShapes(l)+renderDeep(l)+
'<div class="foot"><button class="btn p" data-a="phase" data-p="watch">▶ Watch the live demo →</button><span class="sub">Condensed from '+esc(l.src)+'.</span></div>'}
function dcfg(s){const l=byId(LID),c=Object.assign({key:0,mode:'major',labs:'notes',frets:15,tune:'std',inlays:true,lefty:st.lefty},l.demo.cfg||{});
if(s.key!==undefined)c.key=s.key;if(s.mode)c.mode=s.mode;if(s.zone)c.zone=s.zone;if(c.zone)c.hiZone=true;return c}
function renderWatch(){const b=$('pWatch');if(!b||!LID)return;
b.innerHTML='<div class="dtop"><span class="cnt" id="dcnt"></span><span class="sub">Its own neck — the main one stays as you left it</span></div>'+
'<div class="dbar"><i id="dbar"></i></div><div class="say" id="dsay"></div><div class="mini"><svg id="dneck" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Lesson demo fretboard — arrow keys move, Enter plays"></svg></div>'+
'<div class="dctl"><button class="btn p" id="dplay" data-a="demo-play">▶ Play demo</button><button class="btn" data-a="demo-prev">⏮ Back</button><button class="btn" data-a="demo-next">⏭ Next</button><button class="btn" data-a="demo-rep">↺ Replay</button><span class="sub" id="dhint">Click any dot to hear it alone.</span></div>'+
'<div class="foot"><button class="btn p" data-a="phase" data-p="prove">✅ Now prove it →</button></div>';
DM.i=0;demoStop();demoShow(0,false)}
function demoShow(i,snd){const l=byId(LID);if(!l||!$('dneck'))return;stopPlucks();const steps=l.demo.steps;DM.i=cl(i,0,steps.length-1);
const s=steps[DM.i],c=dcfg(s),hiM=s.midis?new Set(s.midis):null,hiI=s.iv?new Set(s.iv):null;
const b=board(Object.assign({uid:'d',hiM:hiM,hiI:hiI,dim:true,hiCls:'hi'},c));DM.pos=b.pos;DM.cfg=c;
const tok=++DM.tok,v=$('dneck');v.setAttribute('viewBox','0 0 '+b.W+' '+VH);v.innerHTML=b.html;
$('dsay').innerHTML=s.say;$('dcnt').textContent='STEP '+(DM.i+1)+' / '+steps.length;$('dbar').style.width=((DM.i+1)/steps.length*100)+'%';
const play=s.midis||(s.iv?s.iv.map(x=>60+c.key+x):[]);
if(snd&&play.length){const t0=audio().currentTime+.04;play.forEach((m,j)=>{pluck(m,t0+j*.25,.9);
const p=(b.pos[m]||[])[0];if(p)setTimeout(()=>{if(DM.tok!==tok)return;ping('dneck',p.s,p.f);rip('dneck',p.s,p.f);vib('dneck',p.s)},40+j*250)})}
if(snd&&DM.i===steps.length-1&&!watched.has(LID)){watched.add(LID);S.set('watched',[...watched]);list();
const t=document.querySelector('.tab[data-p="watch"]');if(t)t.classList.add('done')}}
function demoStop(){stopPlucks();DM.on=false;clearTimeout(DM.t);DM.t=null;const b=$('dplay');if(b){b.textContent='▶ Play demo';b.classList.remove('d');b.classList.add('p')}}
function demoTick(){if(!DM.on||!LID)return;const steps=byId(LID).demo.steps,s=steps[DM.i],n=(s.midis||s.iv||[]).length;
DM.t=setTimeout(()=>{if(!DM.on)return;if(DM.i>=steps.length-1){demoStop();const h=$('dhint');if(h)h.textContent='Demo complete — hit ✅ Now prove it.';return}demoShow(DM.i+1,true);demoTick()},1500+n*270)}
function demoPlay(){if(DM.on){demoStop();return}if(!LID)return;DM.on=true;
const b=$('dplay');if(b){b.textContent='⏸ Pause';b.classList.add('d');b.classList.remove('p')}
if(DM.i>=byId(LID).demo.steps.length-1)demoShow(0,true);else demoShow(DM.i,true);demoTick();markStep('demo')}
$('stage').addEventListener('click',e=>{const dd=e.target.closest('#pLearn .mapsvg .dg');
if(dd){const m=+dd.dataset.m,s=+dd.dataset.s,f=+dd.dataset.f;pluck(m);ping('dmap',s,f);rip('dmap',s,f);vib('dmap',s);
const mp=byId(LID)&&byId(LID).deep&&byId(LID).deep.map,k=mp?mp.key||0:0,md=mp?mp.mode||'free':'free',h=$('dmapnote');
if(h)h.textContent='♪ '+spellIn(m%12,k,md)+(Math.floor(m/12)-1)+' · '+degLab((m%12-k+12)%12,md);return}
const d=e.target.closest('#dneck .dg');
if(d){const m=+d.dataset.m,s=+d.dataset.s,f=+d.dataset.f;pluck(m);ping('dneck',s,f);rip('dneck',s,f);vib('dneck',s);
const h=$('dhint'),k=DM.cfg?DM.cfg.key:0,md=DM.cfg?DM.cfg.mode:'major';if(h)h.textContent='♪ '+spellIn(m%12,k,md)+(Math.floor(m/12)-1)+' · '+degLab((m%12-k+12)%12,md);return}
const q=e.target.closest('#qneck .dg');if(q&&QZ.await)qClick(+q.dataset.s,+q.dataset.f,+q.dataset.m)});
/* The lesson's first common mistake, surfaced where the answer actually went wrong. One live region
   carries the whole outcome: a pass with misses leads with the verified result, then the tip, so it
   is announced once, in order, instead of racing a second live region (the toast). */
function topMistake(l){const d=l&&l.deep;return d&&d.mistakes&&d.mistakes.length?d.mistakes[0]:''}
function cmissShow(lead){const e=$('cmiss');if(!e)return;const mk=topMistake(byId(LID)),l=lead||'';e.hidden=!(mk||l);e.innerHTML=(l?'<span>'+esc(l)+'</span> ':'')+(mk?'<b>⚠️ Top mistake</b>'+esc(mk):'')}
function cmissClear(){const e=$('cmiss');if(e){e.textContent='';e.hidden=true}}
function renderProve(){const b=$('pProve');if(!b||!LID)return;const l=byId(LID);if(l&&typeof l.quizFn==='function')l.quiz=l.quizFn();QZ.mix=false;QZ.qs=[];QZ.i=0;QZ.marks=[];QZ.done=false;QZ.answered=false;QZ.await=null;QZ.str=null;b.innerHTML='<div id="qin"></div>';qShow()}
function qList(){return QZ.mix?QZ.qs:(LID&&byId(LID)?byId(LID).quiz:[])}
function qCur(){return qList()[QZ.i]||null}
function qOrder(n){const a=[];for(let i=0;i<n;i++)a.push(i);for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function qShow(){const b=$('qin');if(!b)return;const qs=qList();if(!qs.length)return;if(QZ.done){qRes();return}
const q=qs[QZ.i];QZ.answered=false;QZ.await=null;
const dots=qs.map((_,i)=>'<i class="'+(i===QZ.i?'now':QZ.marks[i]===true?'good':QZ.marks[i]===false?'bad':'')+'"></i>').join('');
let body='';
if(q.t==='mc'||q.t==='ear'){body=(q.t==='ear'?'<div class="hint">🎧 Ear question — press play, listen, then answer.<div style="margin-top:7px"><button class="btn s p" data-a="ear">🔊 Play it</button></div></div>':'')+
'<div class="opts">'+qOrder(q.o.length).map((oi,i)=>'<button class="opt" data-a="qmc" data-i="'+oi+'"><u>'+String.fromCharCode(65+i)+'</u><span>'+q.o[oi]+'</span></button>').join('')+'</div>'}
else if(q.t==='sstr'&&typeof qStrBody==='function'){QZ.await=q;QZ.str=null;body=qStrBody(q)}
else if(q.t==='npos'&&typeof qPosBody==='function'){QZ.await=q;QZ.str=null;body=qPosBody(q)}
else if(q.t==='nchord'&&typeof qChordBody==='function'){QZ.await=q;QZ.str=null;body=qChordBody(q)}
else if(q.t==='nwheel'&&typeof qWheelBody==='function'){QZ.await=q;QZ.str=null;body=qWheelBody(q)}
else if(q.t==='ngrid'&&typeof qGridBody==='function'){QZ.await=q;QZ.str=null;body=qGridBody(q)}
else if(q.t==='dchord'&&typeof doChordBody==='function'){QZ.await=q;QZ.str=null;body=doChordBody(q)}
else{const c=Object.assign({key:0,mode:'major',labs:'off',frets:15,tune:'std',inlays:true,lefty:st.lefty,neutral:true},q.cfg||{});
const bb=board(Object.assign({uid:'q',dim:false},c));QZ.cfg=c;QZ.await=q;
body='<div class="hint">🎯 Answer on the neck — no labels, no colours. '+(q.str!==undefined?'Use string <b>'+(6-q.str)+'</b>.':'Any string counts.')+'</div><div class="mini"><svg id="qneck" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+bb.W+' '+VH+'" role="group" aria-label="Quiz fretboard — arrow keys move, Enter answers">'+bb.html+'</svg></div>'}
b.innerHTML='<div class="dtop"><span class="cnt">QUESTION '+(QZ.i+1)+' / '+qs.length+'</span><div class="qdots">'+dots+'</div></div><div class="qq" tabindex="-1">'+q.q+'</div>'+body+'<div class="fb" id="fb" role="status"></div><div class="foot" id="qfoot" hidden><button class="btn p" data-a="qnext">Next question →</button></div>'}
function qFeed(ok,extra){const q=qCur(),qs=qList();if(!q)return;QZ.marks[QZ.i]=ok;QZ.answered=true;QZ.await=null;
if(QZ.mix){if(typeof mixMark==='function')mixMark(q,ok)}
else if(!ok){const m=[...ar('missed')];if(m.indexOf(LID)<0)m.push(LID);S.set('missed',m);rqMiss('quiz',LID)}
const root=$('qin'),f=$('fb');if(f){f.className='fb on '+(ok?'good':'bad');f.innerHTML='<b>'+(ok?'✅ Correct':'✘ Not quite')+'</b>'+q.w+(extra?'<br><br>'+extra:'')}
/* Park focus on the revealed Next before the answered option is disabled, so it never falls to <body>. */
const ft=$('qfoot');if(ft){ft.hidden=false;const nb=ft.querySelector('button');nb.textContent=QZ.i>=qs.length-1?'See results →':'Next question →';nb.focus()}
if(root)root.querySelectorAll('.opt').forEach(b=>b.disabled=true);ok?good():bad();
const d=root?root.querySelectorAll('.qdots i'):[];if(d[QZ.i])d[QZ.i].className=ok?'good':'bad'}
function qMC(i){if(QZ.answered)return;const q=qCur();if(!q)return;const ok=i===q.a;
document.querySelectorAll('#qin .opt').forEach(b=>{const j=+b.dataset.i;if(j===q.a)b.classList.add('right');else if(j===i&&!ok)b.classList.add('wrong')});
qFeed(ok,ok?'':'The answer was <b>'+q.o[q.a]+'</b>.')}
function qClick(s,f,m){if(QZ.answered||!QZ.await)return;const q=QZ.await,iv=(m%12-QZ.cfg.key+12)%12;
const ok=iv===q.iv&&(q.str===undefined||s===q.str)&&(q.fret===undefined||f===q.fret);
pluck(m);ping('qneck',s,f,ok?'good':'bad');rip('qneck',s,f);
const tn=TUNE[QZ.cfg.tune].v;
for(let k=0;k<6;k++)for(let x=0;x<=QZ.cfg.frets;x++){const mm=tn[k]+x,v=(mm%12-QZ.cfg.key+12)%12;
if(v===q.iv&&(q.str===undefined||k===q.str)&&(q.fret===undefined||x===q.fret)){
const el=ping('qneck',k,x,'good');if(el){const t=el.querySelector('.dt');if(t)t.textContent=spellIn(mm%12,QZ.cfg.key,QZ.cfg.mode)}}}
qFeed(ok,'You played <b>'+mname(m)+'</b>, string '+(6-s)+' fret '+f+'.')}
function qFocus(){const q=$('qin')&&$('qin').querySelector('.qq');if(q)q.focus()}
function qNext(){const qs=qList();if(!qs.length)return;if(QZ.i>=qs.length-1){QZ.done=true;qRes();return}QZ.i++;qShow();qFocus()}
function drillDone(l){return !!l&&((l.drills||[]).some(d=>CO.passed.has(d.id))||(l.id==='r0'&&typeof DO!=='undefined'&&DO.done))}
function qRes(){if(QZ.mix){if(typeof mixRes==='function')mixRes(QZ.marks.filter(Boolean).length,qList().length);return}
const l=byId(LID),qs=l.quiz,right=QZ.marks.filter(Boolean).length,need=Math.max(1,Math.round(qs.length*.7)),pass=right>=need,mk=topMistake(l);
if(typeof nextQuizResult==='function')nextQuizResult(l,right,qs.length);
const b=$('qin');if(!b)return;let xp=0;
if(pass){const first=!mastered.has(l.id);mastered.add(l.id);S.set('mastered',[...mastered]);if(typeof resumeLessonSet==='function')resumeLessonSet(l.id,PH);xp=first?(P.xp+=30,30):earn('rep',5);saveP();prof();list();markStep('quiz');if(typeof nupDraw==='function')nupDraw();try{dailyHook('lesson')}catch(e){}try{storageAsk()}catch(e){}if(mastered.size===5){try{supportMile('lessons5')}catch(e){}}if(first&&mastered.size===1){S.set('learnExpanded',true);if(typeof learnApplyDisclosure==='function')learnApplyDisclosure()}
const missed=ar('missed').filter(i=>i!==l.id);S.set('missed',missed);rqPass('quiz',l.id);
const mb=document.querySelector('.badge');if(mb){mb.className='badge on';mb.textContent='✅ Mastered'}
const t=document.querySelector('.tab[data-p="prove"]');if(t)t.classList.add('done');
if(l.gym){const gp=document.querySelector('#stage .lhint [data-a="gym-go"]');if(gp)gp.textContent=gymPill(l.gym)}
if(typeof gymLevelDraw==='function')gymLevelDraw();
if(typeof bossMastered==='function')bossMastered(l.id);
setTimeout(win,60);toast('🎓 '+l.t+' mastered! +'+xp+' XP','ok')}else setTimeout(lose,60);
const nx=ALL[ALL.indexOf(l)+1]||null;
b.innerHTML='<div class="res"><div class="conf" id="qconf"></div><h3 tabindex="-1">'+(pass?'LESSON MASTERED 🎓':'NOT YET — RUN IT BACK')+'</h3><p>'+(pass?'You proved the rule, not just read it. +'+xp+' XP. '+(nx?'Next: '+nx.e+' '+nx.t+'.':'That was the last lesson — go run the highway.'):'You need '+need+' of '+qs.length+'. Re-read the rule, watch the demo, then retry.')+'</p>'+
(mk?'<div class="tdm"><b>⚠️ Top mistake</b>'+esc(mk)+'</div>':'')+
'<div class="rstats"><div class="rs"><b>'+right+'/'+qs.length+'</b><span>Correct</span></div><div class="rs"><b>'+Math.round(right/qs.length*100)+'%</b><span>Score</span></div><div class="rs"><b>'+mastered.size+'/'+ALL.length+'</b><span>Mastered</span></div></div>'+
'<div class="cio" style="justify-content:center"><button class="btn '+(pass?'':'p')+'" data-a="qretry">↻ Retry</button><button class="btn" data-a="phase" data-p="learn">📏 Re-read</button><button class="btn" data-a="phase" data-p="play">🎤 Play it</button>'+
(pass&&nx?'<button class="btn p" data-a="lesson" data-id="'+nx.id+'">Next lesson →</button>':'')+'</div></div>';
if(pass)conf($('qconf'));
const h=b.querySelector('h3');if(h)h.focus()}
function renderPlay(){const b=$('pPlay');if(!b||!LID)return;const l=byId(LID);if(l.widget==='scaleRecipe'&&typeof nextRenderScale==='function'){nextRenderScale(l);return}if(l.widget==='scalePositions'&&typeof npRender==='function'){npRender();return}if(l.widget==='chordSlide'&&typeof ntRender==='function'){ntRender();return}if(l.widget==='fourthWheel'&&typeof nwRender==='function'){nwRender();return}if(l.widget==='groovePhrase'&&typeof ngRender==='function'){ngRender();return}if(l.widget==='twelveBar'&&typeof twRender==='function'){twRender();return}if(l.widget==='pickAttack'&&typeof nx7Render==='function'){nx7Render();return}if(l.widget==='openD'&&typeof nx8Render==='function'){nx8Render();return}if(l.widget==='strumSpot'&&typeof nx10Render==='function'){nx10Render();return}if(l.widget==='dayOne'&&typeof doRender==='function'){doRender();return}const ds=l.drills||[];if(!ds.length)return;
CO.di=cl(CO.di,0,ds.length-1);CO.ex=ds[CO.di];CO.idx=0;CO.oct=!!CO.ex.oct;CO.err='';cmissClear();
b.innerHTML='<div class="coach" id="coach"><div class="conf" id="cconf"></div><div class="ch" style="margin-bottom:8px"><h2 style="font-size:13.5px">🎤 Play the notes</h2><span class="pill" id="cstat">mic off</span><span class="pill" id="cmidi">MIDI off</span><span class="pill" id="midiStatus">MIDI off</span><span class="pill" id="midi">MIDI off</span></div>'+
'<p class="sub" id="cblurb" style="margin-bottom:4px;line-height:1.5"></p>'+
'<p class="sub" id="cmode" style="margin-bottom:8px;line-height:1.5;opacity:.85">Pitch check only by default. Turn on the metronome for per-note timing scoring. Match octave off counts any octave of the target note; on counts only the exact note.</p><div class="row" style="margin-bottom:8px;gap:8px;align-items:center"><label class="sw"><input type="checkbox" id="cometro"><i></i>Metronome timing</label><span class="sub">BPM</span><input type="number" id="cobpm" min="40" max="200" value="80" style="width:60px"></div><div class="seq" id="cseq"></div>'+
'<div class="clive"><div class="cring"><svg viewBox="0 0 60 60"><circle class="rbg" cx="30" cy="30" r="26"/><circle id="arc" cx="30" cy="30" r="26"/></svg><span id="cnote">—</span></div>'+
'<div class="cread"><div id="ccents">waiting for mic…</div><div id="cmsg">Press start, then play the first note.</div></div></div>'+
'<div id="heatWrapCoach" style="display:none;margin:8px 0"><div id="heatTextCoach" style="font-size:12px;font-weight:700;margin-bottom:4px">Cold ❄️</div><div style="height:8px;background:var(--ln);border-radius:4px;overflow:hidden"><div id="heatBarCoach" style="height:100%;width:0%;background:#00d2ff;transition:width .12s,background .12s"></div></div></div>'+
'<div class="chint" id="chint"></div>'+
'<div class="cio"><button class="btn p" id="ctog" data-a="ctog">🎙️ Start listening</button><button class="btn" data-a="cdemo">🔊 Hear it first</button><label class="sw"><input type="checkbox" id="coct"><i></i>Match octave</label><button class="btn s" id="cdiag" type="button" title="Detection log (diagnostics)" aria-label="Detection log (diagnostics)" style="margin-left:auto;opacity:.65">🔧</button></div><div id="cerr"></div><div class="cmiss" id="cmiss" role="status" aria-live="polite" hidden></div></div>'+
'<div class="foot"><span class="sub">First pass pays +20 XP. Then take it to the <b>Rhythm Highway</b> or play the riff in <b>Tabs</b>.</span><button class="btn s" data-a="goto" data-s="#highway">🛣️ To the highway</button><button class="btn s" data-a="goto" data-s="#tabs">🎼 Open in Tabs</button></div>';
coachDraw();const dg=$('cdiag');if(dg){dg.onclick=diagOpen;diagBadge()}}
function coachTarget(){return CO.ex&&CO.ex.notes?CO.ex.notes[CO.idx]:null}
/* The meter folds MIDI distance to the nearest octave unless Match octave is on — the same
   rule the note check below uses — so a note an octave away still reads and locks perfect. */
function coachDev(r,t){const d=CO.oct?r.midi-t:(((r.midi-t)%12+18)%12-6);return d*100+(r.cents||0)}
function coachWhere(){const t=coachTarget();if(t==null)return'';const out=[];
Object.keys(POS).forEach(m=>{const mm=+m;if(mm%12!==t%12)return;if(CO.oct&&mm!==t)return;POS[m].forEach(p=>out.push(p))});
out.sort((a,b)=>a.s-b.s||a.f-b.f);return out.slice(0,4).map(p=>(6-p.s)+'str · fret '+p.f).join('  ·  ')||'—'}
function coachDraw(){const p=$('coach');if(!p)return;const e=CO.ex,t=coachTarget();
p.classList.toggle('live',CO.on);p.classList.toggle('done',!!e&&e.notes&&CO.idx>=e.notes.length&&!CO.on);
const s=$('cstat');s.className='pill'+(CO.on||MIC.on?' live':'');s.textContent=CO.on?(MIDI&&MIDI.on?'● MIDI':'● listening'):MIC.on?'mic shared':'mic off';
if(typeof midiUpdateStatus==='function')midiUpdateStatus();
$('cblurb').textContent=e?(e.b||''):'';
$('cseq').innerHTML=(e&&e.notes)?e.notes.map((m,i)=>'<span class="sq'+(i<CO.idx?' done':'')+(i===CO.idx&&CO.on?' now':'')+'">'+spell(m%12,st.key)+'<small>'+(CO.oct?mname(m):'any 8ve counts')+'</small></span>').join(''):'';
$('chint').innerHTML=t!=null?'📍 <b>'+mname(t)+'</b> lives at: '+coachWhere():'📍 Load a drill.';
const b=$('ctog');b.textContent=CO.on?'⏹ Stop listening':(e&&e.notes&&CO.idx>=e.notes.length?'🔁 Run it again':'🎙️ Start listening');
b.classList.toggle('d',CO.on);b.classList.toggle('p',!CO.on);
const o=$('coct');if(o)o.checked=CO.oct;
const er=$('cerr');if(CO.err){er.textContent='🎤 '+CO.err;er.classList.add('on')}else er.classList.remove('on')}
async function coachStart(){if(QON){toast('Finish the recall run first 🔥','warn');return}
const ds=(byId(LID)||{}).drills||[];if(!ds.length)return;  CO.ex=ds[CO.di];CO.err='';cmissClear();
  let useMidi=false;
  if(typeof midiInit==='function' && navigator.requestMIDIAccess){
    const ok=await midiInit();
    if(ok && MIDI.inputs && MIDI.inputs.length){useMidi=true}
  }
  if(useMidi){midiStart();CO.err='';MIDI.mode='midi'}
  else{MIDI.on=false;MIDI.mode='mic';if(typeof midiStop==='function')midiStop();try{await micGet('coach')}catch(x){MIC.users.delete('coach');CO.err=x&&x.message==='insecure'?'Mic needs HTTPS or localhost. Use 🔊 Hear it first and match by ear.':micErrText(x);coachDraw();return}}
  if(typeof midiUpdateStatus==='function')midiUpdateStatus();
  CO.on=true;CO.idx=0;CO.wrong=0;CO.st.reset();
resetCoachLock();CO.metro=$('cometro')?$('cometro').checked:false;CO.bpm=$('cobpm')?+($('cobpm').value)||80:80;CO.timings=[];CO.nextOnset=CO.metro?(audio().currentTime+0.6):null;if(CO.metro)coachMetro();const t=coachTarget();CP=t==null?null:t%12;CM=CO.oct?t:null;drawNeck();
cmsg('Play the first note — hold it steady.','hint');coachDraw();markStep('coach')}
function coachMetro(){if(!CO.on||!CO.metro||!CO.nextOnset)return;const t=CO.nextOnset;if(t<=AC.currentTime+0.02){CO.nextOnset+=60/CO.bpm;coachMetro();return}const delay=Math.max(0,(t-AC.currentTime)*1000);setTimeout(()=>{if(!CO.on||!CO.metro)return;const c=audio(),o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=1000;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.18,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(MB);o.start(t);o.stop(t+.07);CO.nextOnset+=60/CO.bpm;coachMetro()},delay)}
function coachStop(q){const was=CO.on,wrong=CO.wrong||0,left=!!(CO.ex&&CO.ex.notes&&CO.idx<CO.ex.notes.length);CO.metro=false;CO.on=false;
resetCoachLock();updateProximityFeedback(null,'coach');if(typeof midiStop==='function')midiStop();if(typeof midiUpdateStatus==='function')midiUpdateStatus();micPut('coach');CP=null;CM=null;if(!QON)drawNeck();coachDraw();
if(was&&wrong>0&&left&&CO.ex)rqMiss('drill',CO.ex.id);
if(was&&!q){
 if(wrong>0&&left&&CO.ex){const mk=topMistake(byId(LID));cmissShow();if(!mk)toast('🎤 Drill incomplete — play the green notes, then retry','warn')}
 else toast('⏹ Coach stopped')}}
function cmsg(t,c){const m=$('cmsg');if(!m)return;m.textContent=t;m.className=c||''}
function coachDemo(){if(!CO.ex||!CO.ex.notes)return;stopPlucks();const t0=audio().currentTime+.06;
CO.ex.notes.forEach((m,i)=>pluck(m,t0+i*.3,.9));markStep('coach');toast('🔊 That is the target sequence')}
function coachLockSuccess(){if(!CO.on)return;const t=coachTarget();if(t==null)return;if(DIAG.on)diagEv('lock',{tg:t});
 let tmsg='✅ '+mname(t)+' locked!';if(CO.metro&&CO.nextOnset){const delta=Math.round((AC.currentTime-(CO.nextOnset-60/CO.bpm))*1000-(MIC.prof.latencyMs||0));CO.timings.push(delta);tmsg+=' '+(Math.abs(delta)<80?'on time':(delta<0?Math.abs(delta)+'ms early':delta+'ms late'))}
 CO.idx++;CO.st.reset();if(CO.metro)CO.nextOnset=CO.nextOnset||AC.currentTime+60/CO.bpm;const t2=coachTarget();
 if(t2!=null){CP=t2%12;CM=CO.oct?t2:null;drawNeck();blip(880,AC.currentTime,.12,.25);cmsg(tmsg+' Next: '+mname(t2),'ok');const cn=$('cnote');if(cn){cn.classList.remove('lockpop');void cn.offsetWidth;cn.classList.add('lockpop');clearTimeout(cn._lp);cn._lp=setTimeout(()=>cn.classList.remove('lockpop'),340)}coachDraw()}else coachDone()}
function coachFeed(r,n){if(!CO.on||!CO.ex||!CO.ex.notes)return;if(performance.now()<busy){CO.st.feed(null,n);return}
if(!r){updateProximityFeedback(null,'coach');return}
const e=CO.st.feed(r,n);const t=coachTarget();if(t==null)return;
updateProximityFeedback(coachDev(r,t),'coach');
if(!e)return;
if(DIAG.on)diagEv('stable',{mi:e.midi,pc:e.pc,ct:e.cents,tg:t});
if(Math.abs(e.cents)>45){if(DIAG.on)diagEv('offcents',{ct:e.cents});cmsg('You are '+e.cents+'¢ off — tune up, then re-pick.','bad');return}
if(CO.oct?e.midi===t:e.pc===t%12){cmsg('Hold it… locking in.','hint')}
else{CO.wrong=(CO.wrong||0)+1;if(DIAG.on)diagEv('wrong',{mi:e.midi,tg:t});cmsg('That is '+(CO.oct?mname(e.midi):SH[e.pc])+' — you need '+mname(t)+'.','bad');blip(196,AC.currentTime,.14,.2,'sawtooth')}}
function coachDone(){const e=CO.ex,wrong=CO.wrong||0,miss=wrong>0;CO.on=false;micPut('coach');
resetCoachLock();updateProximityFeedback(null,'coach');CP=null;CM=null;drawNeck();
const first=!CO.passed.has(e.id);CO.passed.add(e.id);S.set('drills',[...CO.passed]);rqPass('drill',e.id);
const xp=first?(P.xp+=20,20):earn('rep',5);saveP();prof();good();conf($('cconf'));
let tsummary='';if(CO.timings&&CO.timings.length){const avg=Math.round(CO.timings.reduce((a,b)=>a+Math.abs(b),0)/CO.timings.length);tsummary=' · avg '+avg+'ms off beat'}
const ts=timingStats(CO.timings);takeResult('drill',{lesson:LID||'',drill:e.id,title:e.n,notes:(e.notes||[]).length,bpm:CO.metro?CO.bpm:0,avgAbsMs:ts.avgAbsMs,biasMs:ts.biasMs,timedNotes:ts.n,micInput:true});
cmsg(miss?'🎤 Drill passed with '+wrong+' miss'+(wrong>1?'es':'')+': '+e.n+' (+'+xp+' XP). Run it clean to lock it in.':'🏆 Drill passed: '+e.n+'! +'+xp+' XP'+tsummary,'ok');coachDraw();if(miss&&topMistake(byId(LID)))cmissShow('🎤 '+e.n+' verified · +'+xp+' XP');
const t=document.querySelector('.tab[data-p="play"]');if(t&&drillDone(byId(LID)))t.classList.add('done');
if(!miss||!topMistake(byId(LID)))toast('🎤 '+e.n+' verified · +'+xp+' XP','ok')}
function coachTick(n){if(!CO.on)return;const a=$('arc'),no=$('cnote'),ce=$('ccents');if(!a||!no)return;
const t=coachTarget();const r=MIC.cur&&n-MIC.cur.t<200?MIC.cur:null;
if(r&&t!=null){updateProximityFeedback(coachDev(r,t),'coach')}else{updateProximityFeedback(null,'coach')}
if(performance.now()<busy){no.textContent='…';ce.textContent='app sound fading';a.style.strokeDashoffset=163.4;a.classList.remove('ok');return}
if(r){no.textContent=SH[r.pc];ce.textContent=mname(r.midi)+' · '+r.hz.toFixed(1)+' Hz · '+(r.cents>0?'+':'')+r.cents+'¢';
const ok=t!=null&&(CO.oct?r.midi===t:r.pc===t%12);a.style.strokeDashoffset=(163.4*(1-CO.st.frac(n))).toFixed(1);
a.classList.toggle('ok',ok);if(ok&&!CO.st.fired)cmsg('Hold it… locking in.','hint')}
else{no.textContent='—';ce.textContent='play a note…';a.style.strokeDashoffset=163.4;a.classList.remove('ok')}}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='coct'){CO.oct=e.target.checked;
if(CO.on){const t=coachTarget();CM=CO.oct?t:null;drawNeck()}coachDraw()}});
function openLesson(id,ph){const l=byId(id);if(!l)return;if(typeof mixReset==='function')mixReset();demoStop();coachStop(true);
/* Every route into a lesson lands in the same panel, so the switch lives here rather than in
   each caller: a cross-track hint, a deep link and a next-step card all arrive the same way. */
if(typeof tabShow==='function')tabShow($('studio'));
TRACK=Object.keys(TRK).find(k=>TRK[k].indexOf(l)>=0)||'rock';LID=id;PH=ph||'learn';CO.di=0;if(typeof resumeLessonSet==='function')resumeLessonSet(id,PH);
/* A lesson that the style filter hides clears the filter to All, so the open lesson is always in the list. */
if(!stylePass(l)){STYLESEL='all';S.set('style','all')}
[...$('tracks').children].forEach(b=>b.classList.toggle('on',b.dataset.t===TRACK));
$('studio').classList.add('open');$('stuio').hidden=false;
setFocusMode(!TOURST.on && S.get('lessonFocus',true));
list();renderStage();markStep('lesson');hashSet()}
function closeStudio(){if(typeof mixReset==='function')mixReset();demoStop();coachStop(true);LID=null;$('studio').classList.remove('open');$('stuio').hidden=true;
setFocusMode(false);
list();renderStage();hashSet()}
function setPhase(p){if(!LID)return;if(PH==='watch'&&p!=='watch')demoStop();if(PH==='play'&&p!=='play')coachStop(true);
PH=p;if(typeof resumeLessonSet==='function')resumeLessonSet(LID,p);document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
['learn','watch','prove','play'].forEach(x=>{const e=$('p'+x[0].toUpperCase()+x.slice(1));if(e)e.classList.toggle('on',x===p)});
if(p==='watch')demoShow(DM.i,false);if(p==='prove'&&!QZ.done&&!QZ.marks.length)qShow();if(p==='play')renderPlay();hashSet()}
$('tracks').onclick=e=>{const b=e.target.closest('.trk');if(!b)return;TRACK=b.dataset.t;
[...$('tracks').children].forEach(x=>x.classList.toggle('on',x===b));closeStudio()};
$('styles').onclick=e=>{const b=e.target.closest('.stl');if(b)setStyle(b.dataset.s)};
