/* ═════ NEXT STEPS LESSONS ═════ */
/* New lessons after the first 30, grouped in the "Next Steps" track. The full pack plan is in
   docs/new-lessons-berklee.md. Lesson n1 (Scale Recipe): tap one string to build a major scale
   from any start note, then see the same scale as a box across the neck. Lesson n2 (One Scale,
   Every Position): pick a scale and a position, see the box and the first-finger fret, then tap
   the scale up and down the box. Lesson n3 (3-Note Chord Slide): slide one major triad shape on
   the top three strings from fret 1 to 12, name the chord, and hear it as a chord or arpeggio.
   Lesson n4 (The 4th Wheel): tap the next note up a 4th on a wheel of 12 notes from any start
   note, watch the wheel fill in, and finish back on the start note. Lesson n5 (Make It Groove):
   play one A minor pentatonic phrase six ways with a small rhythm sequencer, then guess the
   version you heard. */
/* ── Lesson r0 (Day One) ── */
/* The absolute beginner entry lesson: hold it, tune it, play one note, play one chord.
   Every step and every quiz question is a tap, so no mic, cable or real guitar is needed. */
const DO_STR=['E','A','D','G','B','e'];          /* strings 6 to 1 */
const DO_EM=[40,47,52,55,59,64];                /* E minor, strings 6 to 1 */
const DO_C=48;                                  /* first note C: string 5, fret 3 */
const DO={hold:false,tune:[false,false,false,false,false,false],note:false,chord:false,done:false,paid:false,best:0};
(function(){const sv=S.get('dayOne',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 DO.hold=sv.hold===true;
 if(Array.isArray(sv.tune))for(let i=0;i<6;i++)DO.tune[i]=sv.tune[i]===true;
 DO.note=sv.note===true;DO.chord=sv.chord===true;DO.done=sv.done===true;DO.paid=sv.paid===true;
 if(Number.isFinite(+sv.best))DO.best=cl(Math.round(+sv.best),0,10)}})();
function doSave(){S.set('dayOne',{hold:DO.hold,tune:DO.tune.slice(),note:DO.note,chord:DO.chord,done:DO.done,paid:DO.paid,best:DO.best})}
function doHeard(){return DO.tune.filter(Boolean).length}
/* Small SVG diagrams for the four parts: hold, tune, first note and first chord. */
function doFig(vb,lab,body){return '<div class="dodia-svg"><svg viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(lab)+'">'+body+'</svg></div>'}
function doHoldSvg(){return doFig('0 0 132 104','Hold the guitar: sit up, guitar on your right leg, neck slightly up, left thumb behind the neck, right hand over the sound hole',
 '<line x1="8" y1="88" x2="70" y2="88" stroke="var(--mut)" stroke-width="3" stroke-linecap="round"/><line x1="16" y1="88" x2="16" y2="100" stroke="var(--mut)" stroke-width="3" stroke-linecap="round"/><line x1="62" y1="88" x2="62" y2="100" stroke="var(--mut)" stroke-width="3" stroke-linecap="round"/>'+
 '<circle cx="26" cy="14" r="8" fill="var(--br)"/>'+
 '<path d="M26 24 L26 62 L56 66 L56 88" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+
 '<g transform="rotate(-24 66 60)"><ellipse cx="66" cy="60" rx="20" ry="15" fill="var(--br)"/><circle cx="66" cy="60" r="5" fill="var(--w2)"/><rect x="84" y="56" width="34" height="6" rx="2" fill="var(--ink)"/><rect x="116" y="52" width="10" height="14" rx="2" fill="var(--ink)"/><circle cx="56" cy="68" r="4.5" fill="var(--ink)"/><circle cx="100" cy="59" r="4.5" fill="var(--ink)"/></g>'+
 '</g>')}
function doTuneSvg(){let h='';
 h+='<path d="M10 44 L22 36 L22 52 Z" fill="var(--br)"/><path d="M26 39 Q33 44 26 49 M31 35 Q40 44 31 53" fill="none" stroke="var(--br)" stroke-width="2" stroke-linecap="round"/>';
 for(let i=0;i<6;i++){const y=16+i*13;
  h+='<line x1="44" y1="'+y+'" x2="110" y2="'+y+'" stroke="var(--mt1)" stroke-width="'+(2.4-i*.22).toFixed(2)+'"/>';
  h+='<circle cx="121" cy="'+y+'" r="8" fill="var(--sf2)" stroke="var(--br)" stroke-width="1.5"/><text x="121" y="'+(y+3.5)+'" text-anchor="middle" font-size="9" font-weight="800" fill="var(--ink)">'+(6-i)+'</text>';
  h+='<text x="138" y="'+(y+3.5)+'" font-size="10" font-weight="800" fill="var(--mut)">'+DO_STR[i]+'</text>'}
 return doFig('0 0 156 100','Six strings, 6 to 1, each with a reference tone',h)}
function doNoteSvg(){const y=s=>14+(s-1)*14;let h='';
 for(let s=1;s<=6;s++){h+='<line x1="24" y1="'+y(s)+'" x2="146" y2="'+y(s)+'" stroke="var(--mt1)" stroke-width="'+(1.2+(s-1)*.25).toFixed(2)+'"/>';
  h+='<text x="14" y="'+(y(s)+3.5)+'" text-anchor="end" font-size="10" font-weight="800" fill="var(--mut)">'+s+'</text>'}
 h+='<line x1="24" y1="8" x2="24" y2="86" stroke="var(--bone)" stroke-width="4"/>';
 for(let f=1;f<=5;f++){const x=24+f*24;h+='<line x1="'+x+'" y1="8" x2="'+x+'" y2="86" stroke="var(--mt2)" stroke-width="1.5" opacity=".8"/>'}
 h+='<text x="84" y="97" text-anchor="middle" font-size="9" font-weight="800" fill="var(--mut)">fret 3</text>';
 h+='<circle cx="84" cy="'+y(5)+'" r="9" fill="var(--br)"/><text x="84" y="'+(y(5)+3.5)+'" text-anchor="middle" font-size="10" font-weight="900" fill="var(--bink)">C</text>';
 return doFig('0 0 156 100','Neck diagram: string 5, fret 3 is C',h)}
/* A 6-string chord box with 3 frets. s=0 is string 6 (left) and s=5 is string 1 (right).
   o.dots draws filled dots with finger numbers (lesson view); o.tap adds a tap target at every
   spot for the quiz; o.opens draws an open-string circle above the nut. */
function doBoxSvg(o){const tap=!!o.tap,X=s=>40+s*24,Y=f=>40+(f-.5)*36;let h='';
 h+='<line class="dnut" x1="34" y1="40" x2="166" y2="40"/>';
 for(let f=1;f<=3;f++)h+='<line class="dfret" x1="34" y1="'+(40+f*36)+'" x2="166" y2="'+(40+f*36)+'"/>';
 for(let s=0;s<6;s++){h+='<line class="dstr" x1="'+X(s)+'" y1="40" x2="'+X(s)+'" y2="148"/>';
  h+='<text class="dnum" x="'+X(s)+'" y="31" text-anchor="middle">'+(6-s)+'</text>';
  if(o.opens&&o.opens.includes(s))h+='<circle class="dopen" cx="'+X(s)+'" cy="19" r="4.5"/>'}
 for(let f=1;f<=3;f++)h+='<text class="dfrn" x="24" y="'+(Y(f)+4)+'" text-anchor="end">'+f+'</text>';
 if(tap)for(let s=0;s<6;s++)for(let f=1;f<=3;f++)h+='<g class="dg" data-s="'+s+'" data-f="'+f+'" role="button" tabindex="0" aria-label="String '+(6-s)+', fret '+f+'" transform="translate('+X(s)+','+Y(f)+')"><circle class="hit" r="12"/><g class="dot"><circle class="dc" r="10"/><text class="dt" dy="3.5"></text></g></g>';
 (o.dots||[]).forEach(d=>{h+='<g class="dot" transform="translate('+X(d.s)+','+Y(d.f)+')"><circle class="dc" r="11"/><text class="dt" dy="3.5">'+(d.lab||'')+'</text></g>'});
 return '<div class="dbox"><svg id="'+o.id+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 160" role="group" aria-label="'+esc(o.lab)+'">'+h+'</svg></div>'}
/* Learn phase of Day One: four short parts, one diagram each, then the Full extras ([data-opt]). */
function doLearn(l){const r1=byId('r1');
 const part=(k,ico,title,body,diag)=>'<div class="dopart" data-part="'+k+'"><div class="dotxt"><h4>'+ico+' '+title+'</h4>'+body+'</div>'+diag+'</div>';
 let h='<div class="doparts" id="doParts">';
 h+=part('hold','🤲','Hold it','<p>Sit up. Rest the guitar on your right leg. Lift the neck slightly up.</p><p>Put your left thumb behind the neck, and your right hand over the sound hole or the pickups.</p><p class="sub">It is fine if it feels odd on day one.</p>',doHoldSvg());
 h+=part('tune','🎛️','Tune it','<p>Open the Tuner tab. Tap each string from 6 to 1 to hear the reference tone, then turn its peg until the string matches the tone.</p><p class="sub">No mic and no cable needed.</p><button class="btn s" type="button" data-a="goto" data-s="#tuner">Open tuner</button>',doTuneSvg());
 h+=part('note','🎵','Your first note','<p>Press string 5 at fret 3 with the fingertip of your left index finger. Pick the string with your right hand.</p><p>That note is <b>C</b>.</p><button class="btn s p" type="button" data-do="note">🔊 Play the note</button>',doNoteSvg());
 h+=part('chord','🎸','Your first chord','<p><b>E minor</b>. Put your index finger on string 5, fret 2. Put your middle finger on string 4, fret 2. Leave every other string open.</p><p>The six strings sound E B E G B E.</p><p class="sub">Strum all six strings down once with your right hand.</p><button class="btn s p" type="button" data-do="chord">🔊 Play the chord</button>',doBoxSvg({id:'doChordBox',lab:'E minor chord box: index finger on string 5 fret 2, middle finger on string 4 fret 2',dots:[{s:1,f:2,lab:'1'},{s:2,f:2,lab:'2'}],opens:[0,3,4,5]}));
 h+='</div>';
 h+='<div class="dofull" id="doFull" data-opt><h4>🎸 Full: strum E minor on the slow count</h4><p>Count 1 2 3 4 at 60 BPM. On each count, strum all six strings down once: four slow, even strums. The click keeps the beat.</p><div class="nrow"><button class="btn p" type="button" data-do="strum">▶ Strum E minor · 4 counts at 60 BPM</button><span class="sub" id="doStrumMsg" role="status" aria-live="polite"></span></div>'+
  '<h4 style="margin-top:10px">💡 Tip: tune by ear from string 6</h4><p>Tap string 6 in the Tuner tab to hear it. Then match string 5 to fret 5 of string 6, string 4 to fret 5 of string 5, string 3 to fret 4 of string 4, string 2 to fret 5 of string 3, and string 1 to fret 5 of string 2.</p></div>';
 h+='<p class="donext">Next: <b>'+esc(r1.t)+'.</b></p>';
 return h}
/* Sound only: the Play the note / Play the chord buttons in the Learn phase, and the slow strum. */
function doStrum(t0){DO_EM.forEach((m,i)=>pluck(m,t0+i*.028,.78))}
function doSlowStrum(){stopPlucks();const t0=audio().currentTime+.12;   /* 60 BPM: one count per second */
 for(let b=0;b<4;b++){blip(b===0?1250:950,t0+b,.03,b===0?.16:.09,'square');doStrum(t0+b)}
 const m=$('doStrumMsg');if(m)m.textContent='Strum 1, 2, 3, 4 — four slow down strums at 60 BPM.';
 toast('🎸 Four slow down strums at 60 BPM')}
function doDemoBtn(kind){
 if(kind==='note'){stopPlucks();pluck(DO_C,audio().currentTime+.03,.95);toast('🔊 That note is C — string 5, fret 3')}
 else if(kind==='chord'){stopPlucks();doStrum(audio().currentTime+.03);toast('🔊 E minor: all six strings, one down strum')}
 else if(kind==='strum')doSlowStrum()}
/* Play phase of Day One: a 4-step list. Each step ticks when its button is pressed. */
function doRender(){if(!$('pPlay'))return;
 const heard=doHeard(),names=['Hold it','Tune it','Your first note','Your first chord'];
 const msg=DO.done?'✅ Day One done! You held it, tuned it, played your first note and your first chord. Next: take the quiz of ten.':'Tap each button to tick its step: hold it, tune it, play your first note, then play your first chord.';
 const row=(i,on,extra)=>'<li'+(on?' class="ok"':'')+'><span class="dok" aria-hidden="true">'+(on?'✓':(i+1))+'</span><span class="dname">'+names[i]+'</span>'+extra+'</li>';
 $('pPlay').innerHTML='<div class="nsx" id="doWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🌅 Day One</h2><span class="sub" id="doBest">'+(DO.best>0?'Best quiz: '+DO.best+' / 10':'Best quiz: —')+'</span></div>'+
  '<p class="sub nsrule">Four things to do before any note finding. No mic, no cable and no real guitar needed.</p>'+
  '<ol class="dol" id="doList">'+
   row(0,DO.hold,'<button class="btn s" type="button" id="doHold" data-do="hold"'+(DO.hold?' disabled':'')+'>🤲 I am holding it</button>')+
   row(1,heard>=6,'<button class="btn s" type="button" id="doTune" data-do="tune"'+(heard>=6?' disabled':'')+'>🔊 Hear a string</button><span class="sub" id="doTuneProg">'+heard+' / 6 strings heard</span>')+
   row(2,DO.note,'<button class="btn s" type="button" id="doNote" data-do="note"'+(DO.note?' disabled':'')+'>🔊 Play the note</button>')+
   row(3,DO.chord,'<button class="btn s" type="button" id="doChord" data-do="chord"'+(DO.chord?' disabled':'')+'>🔊 Hear the chord</button>')+
  '</ol>'+
  '<div class="nsmsg" id="doMsg" role="status" aria-live="polite">'+msg+'</div>'+
  '<div class="conf" id="doConf"></div>'+
  '<div class="foot"><span class="sub">Finishing all four pays +2 XP. First quiz pass pays +30 XP; a rerun pays +5 XP until the daily cap.</span><button class="btn p" type="button" id="doToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>'}
function doAct(kind){
 if(DO.done)return;
 if(kind==='hold'){DO.hold=true;good()}
 else if(kind==='tune'){const i=DO.tune.indexOf(false);if(i<0)return;DO.tune[i]=true;stopPlucks();ref(TUNE.std.v[i])}
 else if(kind==='note'){DO.note=true;stopPlucks();pluck(DO_C,audio().currentTime+.03,.95)}
 else if(kind==='chord'){DO.chord=true;stopPlucks();doStrum(audio().currentTime+.03)}
 else return;
 if(DO.hold&&doHeard()>=6&&DO.note&&DO.chord){
  DO.done=true;const xp=DO.paid?0:earn('rep',2);if(xp>0){DO.paid=true;saveP();prof()}
  doSave();doRender();good();conf($('doConf'));
  $('doMsg').innerHTML='<b class="ng">✅ Day One done! You held it, tuned it, played your first note and your first chord.'+(xp>0?' +'+xp+' XP.':'')+'</b> Next: take the quiz of ten.';
  document.querySelector('.tab[data-p="play"]').classList.add('done');
  if(xp>0)toast('🌅 Day One done · +'+xp+' XP','ok');
  return}
 doSave();doRender();const m=$('doMsg');if(!m)return;
 if(kind==='hold')m.innerHTML='🤲 Good. Now tune the six strings: press <b>Hear a string</b> for each one.';
 else if(kind==='tune'){const hd=doHeard();m.innerHTML=hd>=6?'<b class="ng">✅ All six strings heard.</b> Now tune each string to its tone.':'🔊 <b>'+hd+' / 6</b> strings heard. Press <b>Hear a string</b> for the next tone.'}
 else if(kind==='note')m.innerHTML='🎵 That note is <b>C</b> — string 5, fret 3.';
 else m.innerHTML='🎸 That is <b>E minor</b> — all six strings, one slow down strum.'}
/* Quiz of ten for Day One: multiple choice, tap the note on the neck, an ear question and
   tap the spots on a chord box. 7 of 10 masters the lesson. */
const DO_QS=[
 {t:'mc',q:'Which string is the thickest and lowest?',o:['String 6 (low E)','String 1 (high e)','String 4 (D)'],a:0,w:'String 6 is the thickest and lowest, low E. String 1 is the thinnest and highest.'},
 {t:'mc',q:'Which two fingers press E minor, and where do they go?',o:['Index on string 5, fret 2; middle on string 4, fret 2','Index on string 4, fret 2; middle on string 5, fret 2','Index on string 6, fret 2; middle on string 5, fret 2'],a:0,w:'E minor: index finger on string 5, fret 2, and middle finger on string 4, fret 2. All other strings stay open.'},
 {t:'mc',q:'Which string and fret gives your first note, C?',o:['String 5, fret 3','String 4, fret 3','String 5, fret 2'],a:0,w:'Press string 5 at fret 3 with your left index fingertip. That note is C.'},
 {t:'mc',q:'True or false: your left thumb rests behind the neck.',o:['True','False'],a:0,w:'True. The left thumb sits behind the neck, and your fingertips press the strings.'},
 {t:'mc',q:'What do you do before you play?',o:['Tune the guitar','Strum a chord','Find a note on the neck'],a:0,w:'Tune first. Tap strings 6 to 1 in the Tuner tab, then match each string with its peg.'},
 {t:'mc',q:'Where does the guitar sit when you hold it?',o:['On your right leg, with the neck slightly up','On your left knee, with the neck pointing down','On the floor beside you'],a:0,w:'Sit up, rest the guitar on your right leg, and lift the neck slightly up. The neck points up, not down.'},
 {t:'click',q:'Tap your first note, C, on the neck.',iv:0,str:1,fret:3,cfg:{key:0,mode:'major'},w:'C is on string 5, fret 3. Press it with your left index fingertip and pick the string.'},
 {t:'ear',q:'🎧 Listen. Is this chord E minor or E major?',play:4,set:'triMin',o:['E minor','E major'],a:0,w:'That is E minor: E, G and B. E major would have G# in place of G.'},
 {t:'dchord',spots:[{s:1,f:2},{s:2,f:2}],q:'Tap the two spots for E minor: index on string 5, fret 2, and middle on string 4, fret 2.',w:'E minor uses two fingers: index on string 5, fret 2, and middle on string 4, fret 2. All other strings stay open.'},
 {t:'dchord',spots:[{s:1,f:3}],q:'Tap the spot for your first note, C: string 5, fret 3.',w:'C is on string 5, fret 3. Press it with your left index fingertip.'}];
function doQuizGen(){return nsShuffle(DO_QS.slice())}
function doChordBody(q){QZ.str={spots:q.spots.map(x=>({s:x.s,f:x.f})),found:[]};
 return '<div class="hint" id="qboxHint">🎯 Tap '+q.spots.length+' spot'+(q.spots.length>1?'s':'')+' on the chord box. Strings 6 to 1 run left to right; frets 1 to 3 run down from the nut.</div>'+doBoxSvg({id:'qbox',tap:true,lab:'Quiz chord box — tap the spots in the question'})}
function doChordTap(s,f){const q=QZ.await;if(!q||q.t!=='dchord'||QZ.answered)return;const stq=QZ.str;if(!stq)return;
 pluck(TUNE.std.v[s]+f);
 const mark=(s2,f2,cls)=>{const el=document.querySelector('#qbox g[data-s="'+s2+'"][data-f="'+f2+'"] .dot');if(!el)return;el.classList.add(cls);const t=el.querySelector('.dt');if(t)t.textContent=cls==='good'?'✓':'✗'};
 const hit=stq.spots.find(x=>x.s===s&&x.f===f);
 if(!hit){mark(s,f,'bad');stq.spots.forEach(x=>{if(!stq.found.some(y=>y.s===x.s&&y.f===x.f))mark(x.s,x.f,'good')});qFeed(false,'You tapped string '+(6-s)+', fret '+f+'.');return}
 if(stq.found.some(x=>x.s===s&&x.f===f))return;
 stq.found.push({s:s,f:f});mark(s,f,'good');
 if(stq.found.length>=stq.spots.length)qFeed(true,'You tapped string '+(6-s)+', fret '+f+'. You found all '+stq.spots.length+' spot'+(stq.spots.length>1?'s':'')+'.');
 else{const h=$('qboxHint');if(h)h.textContent='✔ '+stq.found.length+' / '+stq.spots.length+' spots found. Tap the next spot.'}}
if(typeof window!=='undefined')window.__gtdDayOne={state:DO,gen:doQuizGen,quiz:()=>{const cur=LID?byId(LID).quiz[QZ.i]:null,aq=QZ.await;return{i:QZ.i,done:QZ.done,answered:QZ.answered,marks:QZ.marks.slice(),q:aq&&aq.t==='dchord'?{t:'dchord',spots:aq.spots.map(x=>({s:x.s,f:x.f}))}:cur&&cur.t==='ear'?{t:'ear',a:cur.a,set:cur.set}:cur&&cur.t==='mc'?{t:'mc',a:cur.a}:cur&&cur.t==='click'?{t:'click',a:0,str:cur.str,fret:cur.fret}:null,str:QZ.str?JSON.parse(JSON.stringify(QZ.str)):null}}};
const NS_PCS={A:9,B:11,C:0,D:2,E:4,F:5,G:7},NS_NAMES=['A','B','C','D','E','F','G'];
const NS_OFFS=[0,2,4,5,7,9,11,12],NS_RECIPE=['W','W','H','W','W','W','H'];
const NSW={pc:9,note:'A',step:0,hits:[],done:false,best:0};
(function(){const sv=S.get('scaleRecipe',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 if(typeof sv.note==='string'&&Object.prototype.hasOwnProperty.call(NS_PCS,sv.note)){NSW.note=sv.note;NSW.pc=NS_PCS[sv.note]}
 if(Number.isFinite(+sv.best))NSW.best=cl(Math.round(+sv.best),0,10)}})();
function nsSave(){S.set('scaleRecipe',{note:NSW.note,best:NSW.best})}
function nsStartFret(pc){return (pc-4+12)%12}
function nsNoteName(f,pc){return spellIn((40+f)%12,pc==null?0:pc,'major')}
function nsOrd(n){return n===1?'1st':n===2?'2nd':n===3?'3rd':n+'th'}
function nsShuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function nsRandNote(){return NS_NAMES[Math.floor(Math.random()*NS_NAMES.length)]}
/* One string (the 6th) drawn as a small SVG. Every fret in the window carries a dot and can be
   tapped. o.dot(f) returns {cls,lab} for a drawn dot, or null for no dot at that fret. */
function nsSvg(o){const W=700,H=132,a=o.a,b=o.b,lo=Math.max(1,a),n=Math.max(1,b-lo+1),x0=74,x1=W-20,cw=(x1-x0)/n,y=66;
 const X=f=>f===0?34:x0+(f-lo+0.5)*cw;
 let s='<rect x="8" y="22" width="'+(x1-8)+'" height="84" rx="10" fill="var(--w2)" stroke="rgba(0,0,0,.35)"/>';
 for(let i=0;i<5;i++)s+='<line x1="12" y1="'+(38+i*15)+'" x2="'+(x1-6)+'" y2="'+(40+i*15)+'" stroke="#000" stroke-width="1" opacity=".08"/>';
 if(a===0)s+='<rect x="'+(x0-4)+'" y="20" width="7" height="84" rx="3" fill="var(--bone)"/>';
 for(let f=lo;f<=b;f++){const x=x0+(f-lo)*cw;s+='<line x1="'+x+'" y1="24" x2="'+x+'" y2="102" stroke="var(--mt2)" stroke-width="2.4" opacity=".85"/>'}
 s+='<line class="gs" data-s="0" x1="14" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="var(--mt1)" stroke-width="3.4" stroke-linecap="round"/>';
 s+='<text class="si" x="8" y="'+(y+3)+'">6</text>';
 for(let f=lo;f<=b;f++){const x=X(f);s+='<text class="fn'+(f%12===0?' o':'')+'" x="'+x+'" y="122" text-anchor="middle">'+f+'</text>'}
 for(let f=a;f<=b;f++){const d=o.dot?o.dot(f):null;if(!d)continue;
  const r=Math.min(15,cw*.38),fs=Math.min(13,r*.82),x=X(f);
  s+='<g class="dg" data-s="0" data-f="'+f+'" role="button" tabindex="0" aria-label="String 6, '+(f===0?'open string':'fret '+f)+(d.lab?', '+d.lab:'')+'" transform="translate('+x+','+y+')"><circle class="hit" r="'+Math.max(14,cw*.46).toFixed(1)+'"/><g class="dot '+(d.cls||'kq')+'"><circle class="dc" r="'+r.toFixed(1)+'"/><text class="dt" dy="'+(fs*.34).toFixed(1)+'" style="font-size:'+fs.toFixed(1)+'px">'+(d.lab||'')+'</text></g></g>'}
 return{html:s,W:W,H:H}}
function nsPick(n){if(!Object.prototype.hasOwnProperty.call(NS_PCS,n))return;NSW.note=n;NSW.pc=NS_PCS[n];NSW.step=0;NSW.hits=[];NSW.done=false;nsSave();nsRender()}
function nsTap(f){if(!LID||LID!=='n1'||PH!=='play')return;const m=40+f;pluck(m);ping('nsStr',0,f);rip('nsStr',0,f);vib('nsStr');
 if(NSW.done)return;
 const sf=nsStartFret(NSW.pc),step=NSW.step,curNote=nsNoteName(sf+NS_OFFS[step],NSW.pc),want=NS_OFFS[step+1],kind=NS_RECIPE[step],w=kind==='W'?2:1;
 if(f===sf+want){NSW.step++;NSW.hits.push(f);good();if(NSW.step>=7){NSW.done=true;nsDone()}else nsRender();return}
 const el=document.querySelector('#nsStr g[data-f="'+f+'"] .dot');if(el){el.classList.add('bad');setTimeout(()=>el.classList.remove('bad'),900)}
 bad();const msg=$('nsMsg');if(msg)msg.innerHTML='<b class="nb">✘ '+nsNoteName(f,NSW.pc)+' is not next.</b> From '+curNote+', the step is '+kind+' ('+w+' frets). Try again.'}
function nsDone(){stopPlucks();const sf=nsStartFret(NSW.pc);const t0=audio().currentTime+.05;NS_OFFS.forEach((o,i)=>pluck(40+sf+o,t0+i*.16,.85));
 const xp=earn('rep',2);saveP();prof();good();nsRender();
 const ms=$('nsMsg');if(ms)ms.innerHTML='<b class="ng">✅ '+NSW.note+' major scale built!'+(xp>0?' +'+xp+' XP.':'')+'</b> The same 8 notes are below as a box across the neck.';
 const cf=$('nsConf');if(cf)conf(cf);
 if(xp>0)toast('🪜 '+NSW.note+' major scale built · +'+xp+' XP','ok')}
function nsRender(){const l=byId(LID);if(!l||l.id!=='n1'||!$('pPlay'))return;
 const sf=nsStartFret(NSW.pc),a=Math.max(0,sf-1),b=Math.min(24,sf+13),done=NSW.done,hits=NSW.hits;
 const svg=nsSvg({a:a,b:b,dot:f=>{const lab=nsNoteName(f,NSW.pc);if(f===sf)return{cls:'k0',lab};if(hits.indexOf(f)>=0)return{cls:'good',lab};return{cls:'kq',lab}}});
 const recipe=NS_RECIPE.map((x,i)=>'<span class="nstp '+(i<NSW.step?'done':i===NSW.step&&!done?'now':'')+'">'+x+'</span>').join('');
 const curNote=nsNoteName(sf+NS_OFFS[NSW.step],NSW.pc),kind=NS_RECIPE[Math.min(NSW.step,6)],w=kind==='W'?2:1;
 const prog=done?'Scale complete: frets '+NS_OFFS.map(o=>sf+o).join(' · '):'Note '+(NSW.step+1)+' of 8. Next step: '+kind+' ('+w+' frets) from '+curNote+'.';
 let bx=null;
 if(done){const pcs=new Set(NS_OFFS.map(o=>(NSW.pc+o)%12)),hiM=new Set();
  for(let k=0;k<6;k++)for(let f=0;f<=15;f++){const mm=TUNE.std.v[k]+f;if(pcs.has(mm%12))hiM.add(mm)}
  bx=board({uid:'nsb',key:NSW.pc,mode:'major',labs:'notes',frets:15,tune:'std',lefty:st.lefty,inlays:true,hiM:hiM,dim:true,hiCls:'hi'})}
 const bestTxt=NSW.best>0?'Best quiz: '+NSW.best+' / 10':'Best quiz: —';
 $('pPlay').innerHTML='<div class="nsx" id="nsWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🪜 Build a major scale on one string</h2><span class="sub" id="nsBest">'+bestTxt+'</span></div>'+
  '<div class="sprow"><span class="sub">Start note</span><div class="seg nsseg" id="nsPick" role="group" aria-label="Start note">'+NS_NAMES.map(n=>'<button type="button" data-n="'+n+'" class="'+(n===NSW.note?'on':'')+'">'+n+'</button>').join('')+'</div><button class="btn s" type="button" id="nsRand">🎲 Random</button></div>'+
  '<p class="sub nsrule">Major recipe: <span class="nrec">'+recipe+'</span><span id="nsProg">'+prog+'</span></p>'+
  '<div class="mini nsstr"><svg id="nsStr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+svg.W+' '+svg.H+'" role="group" aria-label="String 6 fretboard — tap the next fret of the scale">'+svg.html+'</svg></div>'+
  '<div class="nsmsg" id="nsMsg" role="status" aria-live="polite">'+(done?'✅ Scale built on one string.':'Tap the next fret of the '+NSW.note+' major scale. One fret = H, two frets = W.')+'</div>'+
  (bx?'<div class="nsbox" id="nsBox"><h4>🟩 The same scale as a box across the neck</h4><p class="sub">Every green dot is one of the 8 notes of '+NSW.note+' major. Same scale, now across all strings.</p><div class="mini"><svg id="nsBoxSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+bx.W+' '+VH+'" role="group" aria-label="Neck map of the '+NSW.note+' major scale"></svg></div></div>':'')+
  '<div class="conf" id="nsConf"></div>'+
  '<div class="foot"><span class="sub">Practice runs pay +2 XP. First quiz pass pays +30 XP; a rerun pays +5 XP until the daily cap.</span><button class="btn p" type="button" id="nsToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';
 const bv=$('nsBoxSvg');if(bv&&bx)bv.innerHTML=bx.html}
function nextRenderScale(l){nsRender();return true}
function nextQuizResult(l,right,total){if(!l)return;const s=cl(Math.round(right),0,10);
 if(l.id==='r0'){if(s>DO.best)DO.best=s;doSave()}
 else if(l.id==='n1'){if(s>NSW.best)NSW.best=s;nsSave()}
 else if(l.id==='n2'){if(s>NPS.best)NPS.best=s;npSave()}
 else if(l.id==='n3'){if(s>NT.best)NT.best=s;ntSave()}
 else if(l.id==='n4'){if(s>NW.best)NW.best=s;nwSave()}
 else if(l.id==='n5'){if(s>NG.best)NG.best=s;ngSave()}}
/* Quiz of ten for Scale Recipe: five question types, two of each, in random order. */
function nsQuizGen(){const qs=[];
 const gaps=nsShuffle([0,1,2,3,4,5,6]).slice(0,2);
 for(const g of gaps){const ans=NS_RECIPE[g];const opts=ans==='H'?['H','W','W + W']:['W','H','H + W'];
  qs.push({t:'mc',q:'Fill the gap in the major scale recipe: <b>'+NS_RECIPE.map((s,i)=>i===g?'?':s).join(' ')+'</b>',o:opts,a:opts.indexOf(ans),w:'The major recipe is W W H W W W H. One fret is a half step (H); two frets is a whole step (W).'})}
 const roots=nsShuffle(NS_NAMES.slice());
 for(let i=0;i<2;i++){const rn=roots[i],pc=NS_PCS[rn],sf=nsStartFret(pc),j=1+Math.floor(Math.random()*6);
  let dir=Math.random()<.5?-1:1;let bad=NS_OFFS[j]+dir;if(NS_OFFS.indexOf(bad)>=0){dir=-dir;bad=NS_OFFS[j]+dir}
  const wrongFret=sf+bad,rightFret=sf+NS_OFFS[j],off=dir;
  qs.push({t:'sstr',mode:'wrong',root:pc,sf:sf,j:j,wrongFret:wrongFret,rightFret:rightFret,q:'Which note in this '+rn+' major scale is wrong? Tap it.',w:'The '+nsOrd(j+1)+' note should be '+nsNoteName(rightFret,pc)+' (fret '+rightFret+'). '+nsNoteName(wrongFret,pc)+' is one fret '+(off>0?'sharp.':'flat.')})}
 for(let i=0;i<2;i++){const rn=roots[(i+2)%7],pc=NS_PCS[rn],sf=nsStartFret(pc);
  qs.push({t:'sstr',mode:'scale',root:pc,sf:sf,q:'Tap the 7 frets of the '+rn+' major scale on string 6. The start note is shown on fret '+sf+'.',w:rn+' major runs '+NS_OFFS.map(o=>sf+o).join(', ')+' on string 6 (frets). Recipe: W W H W W W H.'})}
 for(let i=0;i<2;i++){const rn=roots[(i+4)%7],pc=NS_PCS[rn],sf=nsStartFret(pc),k=Math.floor(Math.random()*7),cur=sf+NS_OFFS[k];
  qs.push({t:'sstr',mode:'next',root:pc,sf:sf,k:k,q:'The arrow shows '+nsNoteName(cur,pc)+' at fret '+cur+' on string 6. Tap the next note of the '+rn+' major scale.',w:'From '+nsNoteName(cur,pc)+' the next step is '+NS_RECIPE[k]+' ('+(NS_RECIPE[k]==='W'?2:1)+' frets), so the next note is '+nsNoteName(sf+NS_OFFS[k+1],pc)+' on fret '+(sf+NS_OFFS[k+1])+'.'})}
 for(let i=0;i<2;i++){const rn=roots[(i+6)%7],pc=NS_PCS[rn],sf=nsStartFret(pc),n=1+Math.floor(Math.random()*7);
  qs.push({t:'sstr',mode:'step',root:pc,sf:sf,n:n,q:'Tap the '+nsOrd(n+1)+' note of the '+rn+' major scale on string 6 (root on fret '+sf+').',w:rn+' major: fret '+NS_OFFS.map(o=>sf+o).join(', ')+' on string 6. The '+nsOrd(n+1)+' note is '+nsNoteName(sf+NS_OFFS[n],pc)+' on fret '+(sf+NS_OFFS[n])+'.'})}
 return nsShuffle(qs)}
/* Body of one single-string quiz question. Sets QZ.str for the tap handler. */
function qStrBody(q){const sf=q.sf,a=Math.max(0,sf-1),b=Math.min(24,sf+13);let hint='',dot=null;
 if(q.mode==='scale'){hint='🎯 Tap the next fret of the scale on string 6. The start note is on fret '+sf+'. Whole step = 2 frets, half step = 1 fret.';dot=f=>{if(f===sf)return{cls:'k0',lab:nsNoteName(f,q.root)};return{cls:'kq',lab:''}};QZ.str={frets:NS_OFFS.map(o=>sf+o),idx:0}}
 else if(q.mode==='next'){const cur=sf+NS_OFFS[q.k];hint='🎯 Tap the next note up the scale. The arrow marks '+nsNoteName(cur,q.root)+' on fret '+cur+'.';dot=f=>{if(f===sf)return{cls:'k0',lab:nsNoteName(f,q.root)};if(f===cur)return{cls:'k7',lab:nsNoteName(f,q.root)};return{cls:'kq',lab:''}};QZ.str={target:sf+NS_OFFS[q.k+1]}}
 else if(q.mode==='step'){hint='🎯 Tap the '+nsOrd(q.n+1)+' note of the scale. The root ('+nsNoteName(sf,q.root)+', fret '+sf+') is shown.';dot=f=>{if(f===sf)return{cls:'k0',lab:nsNoteName(f,q.root)};return{cls:'kq',lab:''}};QZ.str={target:sf+NS_OFFS[q.n]}}
 else{const frets=NS_OFFS.map((o,i)=>sf+(i===q.j?(q.wrongFret-sf):o)),ds=new Set(frets);hint='🎯 One note in this '+nsNoteName(sf,q.root)+' major scale is wrong. Tap the wrong note.';dot=f=>ds.has(f)?{cls:'kq',lab:nsNoteName(f,q.root)}:null;QZ.str={bad:q.wrongFret,good:q.rightFret}}
 const svg=nsSvg({a:a,b:b,dot:dot});
 return '<div class="hint">'+hint+'</div><div class="mini nsstr"><svg id="qstr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+svg.W+' '+svg.H+'" role="group" aria-label="Quiz single-string fretboard — tap a fret to answer">'+svg.html+'</svg></div>'}
function qStrClick(f){const q=QZ.await;if(!q||q.t!=='sstr'||QZ.answered)return;const st=QZ.str;if(!st)return;
 pluck(40+f);ping('qstr',0,f);rip('qstr',0,f);vib('qstr');
 const mark=(fr,cls)=>{const el=document.querySelector('#qstr g[data-f="'+fr+'"] .dot');if(el)el.classList.add(cls)};
 const label='You tapped '+nsNoteName(f,q.root)+' on fret '+f+'.';
 if(q.mode==='scale'){
  if(f===st.frets[st.idx+1]){mark(f,'good');st.idx++;
   if(st.idx>=7)qFeed(true,'You tapped all 7 frets: '+st.frets.join(', ')+'.');
   return}
  mark(f,'bad');for(let i=st.idx+1;i<st.frets.length;i++)mark(st.frets[i],'good');
  qFeed(false,label+' The next fret was '+st.frets[st.idx+1]+' ('+nsNoteName(st.frets[st.idx+1],q.root)+').');
 }else if(q.mode==='wrong'){
  const ok=f===st.bad;mark(f,ok?'good':'bad');if(!ok)mark(st.bad,'good');
  qFeed(ok,label+(ok?'':' The wrong note was '+nsNoteName(st.bad,q.root)+' on fret '+st.bad+'.'));
 }else{
  const target=st.target,ok=f===target;mark(f,ok?'good':'bad');if(!ok)mark(target,'good');
  qFeed(ok,label+(ok?'':' The note is '+nsNoteName(target,q.root)+' on fret '+target+'.'));
 }}
(function(){const stg=$('stage');if(!stg)return;
 stg.addEventListener('click',e=>{
  const dz=e.target.closest('[data-do]');if(dz){const k=dz.dataset.do;
   if(k==='hold'||k==='tune')doAct(k);
   else if(k==='note'||k==='chord'){if(dz.closest('#doWrap'))doAct(k);else doDemoBtn(k)}
   else if(k==='strum')doDemoBtn('strum');
   return}
  const db=e.target.closest('.dbox .dg');if(db){doChordTap(+db.dataset.s,+db.dataset.f);return}
  const pk=e.target.closest('#nsPick button[data-n]');if(pk){nsPick(pk.dataset.n);return}
  if(e.target.closest('#nsRand')){nsPick(nsRandNote());return}
  if(e.target.closest('#nsToQuiz')||e.target.closest('#npToQuiz')||e.target.closest('#ntToQuiz')||e.target.closest('#nwToQuiz')||e.target.closest('#ngToQuiz')||e.target.closest('#doToQuiz')){setPhase('prove');return}
  const sc=e.target.closest('#npScale button[data-sc]');if(sc){npSwitch('scale',sc.dataset.sc);return}
  const ps=e.target.closest('#npPos button[data-pos]');if(ps){npSwitch('pos',ps.dataset.pos);return}
  const nv=e.target.closest('#ntView button[data-v]');if(nv){ntView(nv.dataset.v);return}
  if(e.target.closest('#ntPlay')){ntPlay();return}
  const nw=e.target.closest('#nwPick button[data-pc]');if(nw){nwPickStart(+nw.dataset.pc);return}
  const wg=e.target.closest('.nw .dg');if(wg){const pc=+wg.dataset.pc;if(wg.closest('#qwWheel'))qWheelClick(pc);else nwTap(pc);return}
  const gp=e.target.closest('#ngPlay button[data-k]');if(gp){ngPickTool(gp.dataset.k);return}
  if(e.target.closest('#ngMystery')){ngMystery();return}
  const gg=e.target.closest('#ngGuess button[data-g]');if(gg){ngGuess(gg.dataset.g);return}
  const qb=e.target.closest('#qgrid button[data-b]');if(qb){qGridClick(+qb.dataset.b);return}
  const twb=e.target.closest('#twGrid .twc');if(twb){twTap(+twb.dataset.b);return}
  if(e.target.closest('#twPlay')){twPlay();return}
  if(e.target.closest('#twToQuiz')||e.target.closest('#nx7ToQuiz')||e.target.closest('#nx8ToQuiz')||e.target.closest('#nx10ToQuiz')){setPhase('prove');return}
  const p7=e.target.closest('#nx7Play button[data-k]');if(p7){nx7Play(p7.dataset.k);return}
  const p8=e.target.closest('#nx8Pick button[data-f]');if(p8){nx8Play(+p8.dataset.f);return}
  const p10=e.target.closest('#nx10Play button[data-k]');if(p10){nx10Play(p10.dataset.k);return}
  const g=e.target.closest('.nsstr .dg');if(g){const f=+g.dataset.f;
   if(g.closest('#qstr')){qStrClick(f);return}
   if(g.closest('#nsStr')){nsTap(f);return}}
  const p=e.target.closest('.npb .dg, .npos .dg, .ntb .dg, .nchord .dg');if(!p)return;
  const s=+p.dataset.s,f=+p.dataset.f,m=+p.dataset.m;
  if(p.closest('#npNeck')){posTap(s,f,m);return}
  if(p.closest('#qpos')){qPosClick(s,f,m);return}
  if(p.closest('#ntNeck')){ntTap(s,f,m);return}
  if(p.closest('#qch'))qChordClick(s,f,m)});
 stg.addEventListener('input',e=>{if(e.target&&e.target.id==='ntFret')ntSet(e.target.value)});
 stg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target&&e.target.closest?e.target.closest('.nsstr .dg, .npb .dg, .npos .dg, .ntb .dg, .nchord .dg, .nw .dg, .dbox .dg'):null;if(!g)return;e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))});
})();
/* ── Lesson n2 (One Scale, Every Position) ── */
/* A position is the fret the first finger covers. The box for a position runs four frets from that
   fret: pos, pos+1, pos+2, pos+3. Pick a scale and a position, see the box and the first-finger fret,
   then tap the scale up and down the box. */
const NP_POS=[1,2,5,7];
const NP_SCALES={major:{key:0,mode:'major',label:'C major'},pent:{key:9,mode:'pentMin',label:'A minor pentatonic'}};
const NPS={scale:'major',pos:5,step:0,done:false,best:0};
(function(){const sv=S.get('scalePositions',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 if(sv.scale==='major'||sv.scale==='pent')NPS.scale=sv.scale;
 if(NP_POS.indexOf(+sv.pos)>=0)NPS.pos=+sv.pos;
 if(Number.isFinite(+sv.best))NPS.best=cl(Math.round(+sv.best),0,10)}})();
function npSave(){S.set('scalePositions',{scale:NPS.scale,pos:NPS.pos,best:NPS.best})}
function npPosWord(p){return p===1?'first':p===2?'second':p===5?'fifth':'seventh'}
function npPosName(p){const w=npPosWord(p);return w.charAt(0).toUpperCase()+w.slice(1)+' position (fret '+p+')'}
function npLabel(rn,kind){return rn+(kind==='pent'?' minor pentatonic':' major')}
/* The notes of one scale inside the four-fret box of a position, low to high. */
function npBoxNotes(key,mode,pos){const set=new Set(SETS[mode].v.map(iv=>((key+iv)%12+12)%12)),out=[];
 for(let k=0;k<6;k++)for(let f=pos;f<=pos+3;f++){const m=TUNE.std.v[k]+f;if(set.has(((m%12)+12)%12))out.push({m:m,s:k,f:f,lab:spellIn(m%12,key,mode)})}
 out.sort((a,b)=>a.m-b.m);return out}
function npSeq(){const sc=NP_SCALES[NPS.scale],up=npBoxNotes(sc.key,sc.mode,NPS.pos);return up.concat(up.slice(0,-1).reverse())}
function npFf(pos,W){const fx=n=>NUT+SPAN*Math.pow(n/12,.82),x1=fx(pos-1),x2=fx(pos),fl=st.lefty,xb=fl?W-x2:x1,cx=fl?W-(x1+x2)/2:(x1+x2)/2;
 return '<rect class="npff" x="'+xb.toFixed(1)+'" y="'+BT+'" width="'+(x2-x1).toFixed(1)+'" height="'+(BBOT-BT)+'" rx="6"/>'+
 '<text class="npfft" x="'+cx.toFixed(1)+'" y="-4" text-anchor="middle">First finger</text>'}
function npProgLine(){const sc=NP_SCALES[NPS.scale],seq=npSeq(),st=NPS,el=$('npProg');if(!el)return;
 if(st.done){el.textContent=sc.label+' · '+nsOrd(NPS.pos)+' position · '+seq.length+' notes, up and down.';return}
 const w=seq[st.step];el.textContent='Note '+(st.step+1)+' of '+seq.length+' · Next: '+w.lab+' on string '+(6-w.s)+', fret '+w.f+'.'}
function npRender(){if(!$('pPlay'))return;
 const stg=NPS,sc=NP_SCALES[stg.scale],seq=npSeq(),hiM=new Set(seq.map(x=>x.m));
 const b=board({uid:'np',key:sc.key,mode:sc.mode,labs:'notes',frets:12,tune:'std',lefty:st.lefty,inlays:true,hiM:hiM,dim:true,hiCls:'hi',zone:[stg.pos,stg.pos+3],hiZone:true});
 const bestTxt=stg.best>0?'Best quiz: '+stg.best+' / 10':'Best quiz: —';
 const msg=stg.done?'✅ '+sc.label+' in '+npPosWord(stg.pos)+' position — up and down! Pick another position.':'Tap the notes of '+sc.label+' in '+npPosWord(stg.pos)+' position: first finger on fret '+stg.pos+', low to high, then back down.';
 $('pPlay').innerHTML='<div class="nsx" id="npWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🗺️ One scale, every position</h2><span class="sub" id="npBest">'+bestTxt+'</span></div>'+
  '<div class="sprow"><span class="sub">Scale</span><div class="seg nsseg" id="npScale" role="group" aria-label="Scale"><button type="button" data-sc="major" class="'+(stg.scale==='major'?'on':'')+'">Major</button><button type="button" data-sc="pent" class="'+(stg.scale==='pent'?'on':'')+'">Minor pent.</button></div></div>'+
  '<div class="sprow"><span class="sub">Position</span><div class="seg nsseg" id="npPos" role="group" aria-label="Position">'+NP_POS.map(p=>'<button type="button" data-pos="'+p+'" class="'+(p===stg.pos?'on':'')+'">'+nsOrd(p)+'</button>').join('')+'</div></div>'+
  '<p class="sub nsrule" id="npProg"></p>'+
  '<div class="mini npb"><svg id="npNeck" class="npboard" xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 '+b.W+' '+(VH+18)+'" role="group" aria-label="Position fretboard — tap the notes of the scale up and down the box">'+b.html+npFf(stg.pos,b.W)+'</svg></div>'+
  '<div class="nsmsg" id="npMsg" role="status" aria-live="polite">'+msg+'</div>'+
  '<div class="conf" id="npConf"></div>'+
  '<div class="foot"><span class="sub">Practice runs pay +2 XP. First quiz pass pays +30 XP; a rerun pays +5 XP until the daily cap.</span><button class="btn p" type="button" id="npToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';
 npProgLine()}
function npSwitch(kind,val){if(kind==='scale'&&(val==='major'||val==='pent'))NPS.scale=val;
 else if(kind==='pos'&&NP_POS.indexOf(+val)>=0)NPS.pos=+val;else return;
 NPS.step=0;NPS.done=false;npSave();npRender()}
function npDone(){stopPlucks();const sc=NP_SCALES[NPS.scale],seq=npSeq(),t0=audio().currentTime+.05;
 seq.forEach((x,i)=>pluck(x.m,t0+i*.12,.6));
 const xp=earn('rep',2);saveP();prof();good();npSave();npProgLine();
 const ms=$('npMsg');if(ms)ms.innerHTML='<b class="ng">✅ '+sc.label+' in '+npPosWord(NPS.pos)+' position — up and down!'+(xp>0?' +'+xp+' XP.':'')+'</b> Pick another position.';
 const cf=$('npConf');if(cf)conf(cf);
 if(xp>0)toast('🗺️ '+sc.label+' in '+npPosWord(NPS.pos)+' position · +'+xp+' XP','ok')}
function posTap(s,f,m){if(!LID||LID!=='n2'||PH!=='play')return;
 const seq=npSeq(),stg=NPS;pluck(m);ping('npNeck',s,f);rip('npNeck',s,f);vib('npNeck',s);
 if(stg.done)return;
 const dot=document.querySelector('#npNeck g[data-s="'+s+'"][data-f="'+f+'"] .dot'),want=seq[stg.step];
 if(dot&&m===want.m){dot.classList.add('good');stg.step++;
  if(stg.step>=seq.length){stg.done=true;npDone()}else{npProgLine();const el=$('npMsg'),nx=seq[stg.step];if(el)el.innerHTML='✔ <b>'+want.lab+'</b> tapped. Next: <b>'+nx.lab+'</b> on string '+(6-nx.s)+', fret '+nx.f+'.'}
  return}
 if(dot){dot.classList.add('bad');setTimeout(()=>dot.classList.remove('bad'),900)}
 bad();const prev=stg.step>0?seq[stg.step-1].lab:'the start',el=$('npMsg');
 if(el)el.innerHTML='<b class="nb">✘ That is not next.</b> From '+prev+', the next note is '+want.lab+' on string '+(6-want.s)+', fret '+want.f+'. Try again.'}
/* Compact box diagram for the quiz: frets pos to pos+3, a fret label (or the nut) and no names. */
function npBoxDiag(key,mode,pos){const notes=npBoxNotes(key,mode,pos),y0=24,sw=20,fh=28,xs=k=>34+k*sw,ys=f=>y0+(f-pos)*fh+fh/2;
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 156" width="132" height="138" aria-hidden="true">';
 if(pos===1)s+='<line x1="'+(xs(0)-4)+'" y1="'+(y0-3)+'" x2="'+(xs(5)+4)+'" y2="'+(y0-3)+'" stroke="currentColor" stroke-width="4"/>';
 else s+='<text x="2" y="'+(ys(pos)+5)+'" font-size="13" font-weight="800" fill="currentColor">'+pos+'fr</text>';
 for(let k=0;k<6;k++)s+='<line x1="'+xs(k)+'" y1="'+(y0-3)+'" x2="'+xs(k)+'" y2="'+(y0+4*fh)+'" stroke="currentColor" stroke-width="'+(k===0||k===5?2:1)+'" opacity=".6"/>';
 for(let i=0;i<=4;i++)s+='<line x1="'+xs(0)+'" y1="'+(y0+i*fh)+'" x2="'+xs(5)+'" y2="'+(y0+i*fh)+'" stroke="currentColor" stroke-width="1.2" opacity=".5"/>';
 for(const n of notes)s+='<circle cx="'+xs(n.s)+'" cy="'+ys(n.f)+'" r="8" fill="var(--br)"/>';
 return s+'</svg>'}
function npSeqQ(rn,kind,pos){const notes=npBoxNotes(NS_PCS[rn],kind==='pent'?'pentMin':'major',pos),word=npPosWord(pos),label=npLabel(rn,kind);
 return {t:'npos',kind:'seq',root:rn,scale:kind,pos:pos,notes:notes,
  q:'Play <b>'+label+'</b> in the <b>'+word+' position</b>. Tap every note from low to high.',
  w:'In '+word+' position your first finger covers fret '+pos+', and the box runs from fret '+pos+' to fret '+(pos+3)+'. The notes of '+label+' in the box: '+notes.map(n=>n.lab+' (string '+(6-n.s)+', fret '+n.f+')').join(', ')+'.'}}
/* Quiz of ten for One Scale, Every Position: five question types, two of each, in random order. */
function npQuizGen(){const qs=[];
 const posOpts=NP_POS.map(npPosName);
 for(const pos of nsShuffle(NP_POS.slice()).slice(0,2)){const kind=Math.random()<.5?'major':'pent',key=kind==='major'?0:(Math.random()<.5?9:4);
  qs.push({t:'mc',q:'Which position is this box?<div class="npboxq" aria-hidden="true">'+npBoxDiag(key,kind==='major'?'major':'pentMin',pos)+'</div>',o:posOpts,a:NP_POS.indexOf(pos),w:'The box starts at fret '+pos+', so your first finger sits on fret '+pos+'. That is the '+npPosWord(pos)+' position.'})}
 for(const pos of nsShuffle(NP_POS.slice()).slice(0,2)){const ds=nsShuffle([1,2,3,4,5,6,7,8].filter(x=>x!==pos)).slice(0,3),o=nsShuffle([pos].concat(ds)).map(x=>'Fret '+x);
  qs.push({t:'mc',q:'Which fret does your first finger cover in the <b>'+nsOrd(pos)+'</b> position?',o:o,a:o.indexOf('Fret '+pos),w:'A position is the fret your first finger covers. In '+npPosWord(pos)+' position that is fret '+pos+', and the box runs from fret '+pos+' to fret '+(pos+3)+'.'})}
 const majPool=[['G',2],['E',7],['D',1],['A',2],['F',5],['B',7],['C',2],['G',5],['D',7],['A',5]];
 for(const s of [['C',5],majPool[Math.floor(Math.random()*majPool.length)]])qs.push(npSeqQ(s[0],'major',s[1]));
 const pentPool=[['E',1],['D',5],['G',2],['C',7],['A',5],['E',7],['D',1],['G',5]];
 for(const s of [['A',2],pentPool[Math.floor(Math.random()*pentPool.length)]])qs.push(npSeqQ(s[0],'pent',s[1]));
 for(const pos of nsShuffle(NP_POS.slice()).slice(0,2))qs.push({t:'npos',kind:'fret',pos:pos,
  q:'In the <b>'+npPosWord(pos)+' position</b>, your first finger covers one fret. Tap <b>any note on that fret</b>.',
  w:'The '+npPosWord(pos)+' position starts at fret '+pos+'. Your first finger covers fret '+pos+', and the box runs from fret '+pos+' to fret '+(pos+3)+'.'});
 return nsShuffle(qs)}
/* Body of one position quiz question. Sets QZ.str for the tap handler. */
function qPosBody(q){let hint='';
 if(q.kind==='seq'){QZ.str={seq:q.notes.slice(),idx:0};
  hint='🎯 Tap the notes of '+npLabel(q.root,q.scale)+' in '+npPosWord(q.pos)+' position, from low to high. First finger fret: '+q.pos+'.'}
 else{QZ.str={fret:q.pos};hint='🎯 In the '+npPosWord(q.pos)+' position, your first finger covers one fret. Tap any note on that fret.'}
 const bb=board({uid:'qpos',labs:'off',frets:12,tune:'std',inlays:true,lefty:st.lefty,neutral:true});
 return '<div class="hint">'+hint+'</div><div class="mini npos"><svg id="qpos" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+bb.W+' '+VH+'" role="group" aria-label="Quiz fretboard in a position — tap notes to answer">'+bb.html+'</svg></div>'}
function qPosClick(s,f,m){const q=QZ.await;if(!q||q.t!=='npos'||QZ.answered)return;const stq=QZ.str;if(!stq)return;
 pluck(m);ping('qpos',s,f);rip('qpos',s,f);vib('qpos',s);
 const mark=(s2,f2,cls)=>{const el=document.querySelector('#qpos g[data-s="'+s2+'"][data-f="'+f2+'"] .dot');if(el)el.classList.add(cls)};
 const label='You tapped string '+(6-s)+', fret '+f+'.';
 if(q.kind==='seq'){const want=stq.seq[stq.idx];
  if(m===want.m){mark(s,f,'good');stq.idx++;
   if(stq.idx>=stq.seq.length)qFeed(true,'You tapped all '+stq.seq.length+' notes of '+npLabel(q.root,q.scale)+' in '+npPosWord(q.pos)+' position.');
   return}
  mark(s,f,'bad');for(let i=stq.idx;i<stq.seq.length;i++)mark(stq.seq[i].s,stq.seq[i].f,'good');
  qFeed(false,label+' The next note was '+want.lab+' on string '+(6-want.s)+', fret '+want.f+'.');
 }else{const ok=f===q.pos;mark(s,f,ok?'good':'bad');
  qFeed(ok,label+(ok?'':' In the '+npPosWord(q.pos)+' position, your first finger covers fret '+q.pos+'.'))}}
/* ── Lesson n3 (3-Note Chord Slide) ── */
/* One major triad shape on the top three strings: the root on string 1 at fret N, the 5th on
   string 2 at fret N, and the 3rd on string 3 at fret N + 1. Slide the shape to change key. */
const NT_FRETS=[1,2,3,4,5,6,7,8,9,10,11,12];
const NT={fret:1,view:'chord',best:0};
(function(){const sv=S.get('chordSlide',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 if(Number.isFinite(+sv.fret)&&+sv.fret>=1&&+sv.fret<=12)NT.fret=Math.round(+sv.fret);
 if(sv.view==='chord'||sv.view==='arp')NT.view=sv.view;
 if(Number.isFinite(+sv.best))NT.best=cl(Math.round(+sv.best),0,10)}})();
function ntSave(){S.set('chordSlide',{fret:NT.fret,view:NT.view,best:NT.best})}
function ntRootPc(f){return (4+f)%12}
function ntChordName(f){const r=ntRootPc(f);return spellIn(r,r,'major')+' major'}
function ntRoles(f){const r=ntRootPc(f);return {1:spellIn(r,r,'major'),3:spellIn((r+4)%12,r,'major'),5:spellIn((r+7)%12,r,'major')}}
function ntShape(f){
 return [{r:'3',m:TUNE.std.v[3]+f+1,s:3,f:f+1},
  {r:'5',m:TUNE.std.v[4]+f,s:4,f:f},
  {r:'1',m:TUNE.std.v[5]+f,s:5,f:f}]}
function ntBoard(f){const hiM=new Set(ntShape(f).map(x=>x.m));
 return board({uid:'nt',key:ntRootPc(f),mode:'major',labs:'notes',frets:13,tune:'std',lefty:st.lefty,inlays:true,hiM:hiM,dim:true,hiCls:'hi',zone:[f,f+1],hiZone:true})}
/* Play the shape: Chord sounds the three notes together; Arpeggio plays them low to high. */
function ntPlay(){stopPlucks();const arp=NT.view==='arp',t0=audio().currentTime+.06;
 ntShape(NT.fret).forEach((x,i)=>{const at=arp?i*.28:0;
  pluck(x.m,t0+at,arp?.85:.75);
  const hit=()=>{if(arp&&(LID!=='n3'||PH!=='play'))return;ping('ntNeck',x.s,x.f);rip('ntNeck',x.s,x.f);vib('ntNeck',x.s)};
  if(arp)setTimeout(hit,60+i*280);else hit()})}
function ntTap(s,f,m){if(LID!=='n3'||PH!=='play'||!ntShape(NT.fret).some(x=>x.s===s&&x.f===f))return;
 pluck(m);ping('ntNeck',s,f);rip('ntNeck',s,f);vib('ntNeck',s)}
function ntSync(){const f=NT.fret,r=ntRoles(f),b=ntBoard(f),sv=$('ntNeck');
 if(sv){sv.setAttribute('viewBox','0 0 '+b.W+' '+VH);sv.innerHTML=b.html}
 const ch=$('ntChord');if(ch)ch.textContent=ntChordName(f);
 const vw=$('ntView');if(vw)[...vw.children].forEach(x=>x.classList.toggle('on',x.dataset.v===NT.view));
 const sl=$('ntFret');if(sl&&+sl.value!==f)sl.value=f;
 const pr=$('ntProg');if(pr)pr.textContent='Fret '+f+' · '+ntChordName(f)+' = '+r[1]+' (1), '+r[3]+' (3), '+r[5]+' (5). '+(NT.view==='arp'?'Arpeggio: the notes play one at a time.':'Chord: all three notes play together.');
 const ms=$('ntMsg');if(ms)ms.innerHTML='Strings 3, 2 and 1: fret '+(f+1)+' on string 3 ('+r[3]+', the 3rd), fret '+f+' on string 2 ('+r[5]+', the 5th) and fret '+f+' on string 1 ('+r[1]+', the root).'}
function ntRender(){if(!$('pPlay'))return;
 const f=NT.fret,bestTxt=NT.best>0?'Best quiz: '+NT.best+' / 10':'Best quiz: —';
 $('pPlay').innerHTML='<div class="nsx" id="ntWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🔺 3-note chord slide</h2><span class="sub" id="ntBest">'+bestTxt+'</span></div>'+
  '<div class="sprow nrow"><label class="sub" for="ntFret">Fret</label><input type="range" id="ntFret" class="ntsl" min="1" max="12" step="1" value="'+f+'" aria-label="Root fret on string 1"><b id="ntChord"></b></div>'+
  '<div class="sprow nrow"><span class="sub">View</span><div class="seg nsseg" id="ntView" role="group" aria-label="View"><button type="button" data-v="chord">Chord</button><button type="button" data-v="arp">Arpeggio</button></div><button class="btn s" type="button" id="ntPlay">🔊 Play it</button></div>'+
  '<p class="sub nsrule" id="ntProg"></p>'+
  '<div class="mini ntb"><svg id="ntNeck" class="ntboard" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Triad shape on the top three strings — move the slider to slide the chord"></svg></div>'+
  '<div class="nsmsg" id="ntMsg" role="status" aria-live="polite"></div>'+
  '<div class="foot"><span class="sub">First quiz pass pays +30 XP; a rerun pays +5 XP until the daily cap.</span><button class="btn p" type="button" id="ntToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';
 ntSync()}
function ntSet(val){const f=cl(Math.round(+val),1,12);if(f===NT.fret)return;NT.fret=f;ntSave();ntSync();ntPlay()}
function ntView(v){if(v!=='chord'&&v!=='arp')return;NT.view=v;ntSave();ntSync();ntPlay()}
/* Small diagram of the triad shape for the quiz: root fret at the top, the 3rd on string 3 one fret up. */
function ntDiag(f){const X=k=>44+k*30,Y=r=>29+r*34;
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124 92" width="140" height="104" aria-hidden="true">';
 s+=f===1?'<line x1="40" y1="9" x2="108" y2="9" stroke="currentColor" stroke-width="4"/>':'<text x="2" y="34" font-size="13" font-weight="800" fill="currentColor">'+f+'fr</text>';
 for(let k=0;k<3;k++)s+='<line x1="'+X(k)+'" y1="9" x2="'+X(k)+'" y2="80" stroke="currentColor" stroke-width="'+(k===1?1:2)+'" opacity=".6"/>';
 for(let i=0;i<3;i++)s+='<line x1="44" y1="'+Y(i-.5)+'" x2="104" y2="'+Y(i-.5)+'" stroke="currentColor" stroke-width="1.2" opacity=".5"/>';
 for(const n of ntShape(f))s+='<circle cx="'+X(n.s-3)+'" cy="'+Y(n.f-f)+'" r="9" fill="var(--br)"/>';
 return s+'</svg>'}
function ntPick(a){return a[Math.floor(Math.random()*a.length)]}
function ntShapeQ(f){const ds=nsShuffle(NT_FRETS.filter(x=>x!==f)).slice(0,3),o=nsShuffle([f].concat(ds)).map(ntChordName),r=ntRoles(f);
 return {t:'mc',q:'Which chord is this shape?<div class="npboxq" aria-hidden="true">'+ntDiag(f)+'</div>',o:o,a:o.indexOf(ntChordName(f)),
  w:'The shape has its root on string 1 at fret '+f+'. '+ntChordName(f)+' = '+r[1]+' (1), '+r[3]+' (3) and '+r[5]+' (5).'}}
function ntChordQ(kind,f){const r=ntRoles(f),third=kind==='third',role=third?'3rd':'5th',nm=third?r[3]:r[5];
 return {t:'nchord',kind:kind,fret:f,q:'This shape is <b>'+ntChordName(f)+'</b>. Tap the <b>'+role+'</b> of the chord.',
  w:third?'In '+ntChordName(f)+' the 3rd is '+nm+' on string 3, fret '+(f+1)+'. The 3rd sits one fret above the root fret, on the 3rd string.':'In '+ntChordName(f)+' the 5th is '+nm+' on string 2, fret '+f+'. The 5th sits on the 2nd string, at the root fret.'}}
function ntSlideQ(f){const r=ntRoles(f);
 return {t:'nchord',kind:'slide',fret:f,q:'Slide the shape to make <b>'+ntChordName(f)+'</b>. Tap the root note on string 1.',
  w:'To make '+ntChordName(f)+', slide the shape so the root ('+r[1]+') is on string 1, fret '+f+'.'}}
/* Quiz of ten for 3-Note Chord Slide: five question types, two of each, in random order. */
function ntQuizGen(){const qs=[ntShapeQ(5),ntShapeQ(ntPick([1,3,7,8,10,12]))];
 for(const kind of ['third','fifth'])for(const f of nsShuffle(NT_FRETS.slice()).slice(0,2))qs.push(ntChordQ(kind,f));
 qs.push(ntSlideQ(5),ntSlideQ(ntPick(NT_FRETS.filter(x=>x!==5))));
 qs.push({t:'mc',q:'A triad has three notes. What is it called when you play them one at a time?',o:['An arpeggio','A chord','A slide','A power chord'],a:0,
  w:'Notes together make a chord. The same notes one at a time make an arpeggio.'});
 qs.push({t:'mc',q:'Which three notes make a major triad?',o:['1, 3 and 5','1, 2 and 5','1, 3 and 7','1, 4 and 5'],a:0,
  w:'A major triad takes the 1st, 3rd and 5th notes of the major scale: in C major, C, E and G.'});
 return nsShuffle(qs)}
/* Body of one chord-slide quiz question. Sets QZ.str for the tap handler. */
function qChordBody(q){const f=q.fret,sh=ntShape(f),show=q.kind!=='slide',nm=ntChordName(f);let hint;
 if(show){const t=sh.find(x=>x.r===(q.kind==='third'?'3':'5'));QZ.str={s:t.s,f:t.f};
  hint='🎯 Tap the '+(q.kind==='third'?'3rd':'5th')+' of '+nm+' on the fretboard below.'}
 else{QZ.str={s:5,f:f};hint='🎯 Slide the shape to '+nm+'. Tap its root note on string 1.'}
 const bb=board({uid:'qch',key:ntRootPc(f),mode:'major',labs:'off',frets:show?13:12,tune:'std',inlays:true,lefty:st.lefty,neutral:true,hiM:show?new Set(sh.map(x=>x.m)):null,dim:show,hiCls:'hi',zone:show?[f,f+1]:null,hiZone:show});
 return '<div class="hint">'+hint+'</div><div class="mini nchord"><svg id="qch" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+bb.W+' '+VH+'" role="group" aria-label="Quiz fretboard — tap a note to answer">'+bb.html+'</svg></div>'}
function qChordClick(s,f,m){const q=QZ.await;if(!q||q.t!=='nchord'||QZ.answered)return;const stq=QZ.str;if(!stq)return;
 pluck(m);ping('qch',s,f);rip('qch',s,f);vib('qch',s);
 const mark=(s2,f2,cls)=>{const el=document.querySelector('#qch g[data-s="'+s2+'"][data-f="'+f2+'"] .dot');if(el)el.classList.add(cls)};
 const label='You tapped string '+(6-s)+', fret '+f+'.',ok=s===stq.s&&f===stq.f;
 mark(s,f,ok?'good':'bad');if(!ok)mark(stq.s,stq.f,'good');
 let why='';
 if(!ok){const r=ntRoles(q.fret);
  why=q.kind==='slide'?' To make '+ntChordName(q.fret)+', the root '+r[1]+' is on string 1, fret '+q.fret+'.':q.kind==='third'?' The 3rd of '+ntChordName(q.fret)+' is '+r[3]+' on string 3, fret '+(q.fret+1)+'.':' The 5th of '+ntChordName(q.fret)+' is '+r[5]+' on string 2, fret '+q.fret+'.'}
 qFeed(ok,label+why)}
/* ── Lesson n4 (The 4th Wheel) ── */
/* Up a 4th is a jump of 5 frets. Jump up a 4th from any note and keep going: the wheel visits all
   12 notes and the 12th jump lands back on the start. The wheel shows the 12 notes in semitone
   order (C at the top, then clockwise); a 4th up is 5 steps clockwise. */
const NW_NAMES=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const NW={start:0,path:[0],best:0};
(function(){const sv=S.get('fourthWheel',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 if(Number.isInteger(+sv.start)&&+sv.start>=0&&+sv.start<=11)NW.start=+sv.start;
 if(Number.isFinite(+sv.best))NW.best=cl(Math.round(+sv.best),0,10)}})();
NW.path=[NW.start];
function nwSave(){S.set('fourthWheel',{start:NW.start,best:NW.best})}
function nwNext(pc){return (pc+5)%12}
function nwSeq(s){const out=[s];for(let i=0;i<12;i++)out.push(nwNext(out[i]));return out}
function nwXY(pc){const a=(-90+pc*30)*Math.PI/180;return [160+118*Math.cos(a),160+118*Math.sin(a)]}
/* Inner SVG of the wheel: a ring, the jump lines made so far, the 12 note dots and a centre label. */
function nwSvg(o){let s='<circle class="nwring" cx="160" cy="160" r="118"/>';
 for(const ln of o.lines||[]){const a=nwXY(ln[0]),b=nwXY(ln[1]);s+='<line class="nwln" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>'}
 for(let pc=0;pc<12;pc++){const p=nwXY(pc);
  s+='<g class="dg" data-pc="'+pc+'" role="button" tabindex="'+(pc===0?0:-1)+'" aria-label="'+NW_NAMES[pc]+'" transform="translate('+p[0].toFixed(1)+','+p[1].toFixed(1)+')"><circle class="hit" r="27"/><g class="dot '+(o.cls?o.cls(pc):'kq')+'"><circle class="dc" r="21"/><text class="dt" dy="5">'+NW_NAMES[pc]+'</text></g></g>'}
 if(o.center)s+='<text class="nwctr" x="160" y="'+(o.sub?150:160)+'" text-anchor="middle">'+o.center+'</text>';
 if(o.sub)s+='<text class="nwsub" x="160" y="176" text-anchor="middle">'+o.sub+'</text>';
 return s}
function nwWheel(uid,o,lab){return '<div class="mini nw"><svg id="'+uid+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" role="group" aria-label="'+lab+'">'+nwSvg(o)+'</svg></div>'}
/* Play: start on any note, tap the next note up a 4th around the wheel, finish back on the start. */
function nwProgLine(){const el=$('nwProg');if(!el)return;const path=NW.path;
 if(path.length===13){el.textContent='Cycle complete: '+nwSeq(NW.start).map(pc=>NW_NAMES[pc]).join(' → ')+'.';return}
 el.textContent='Step '+path.length+' of 12 · Up a 4th from '+NW_NAMES[path[path.length-1]]+'.'}
function nwRender(){if(!$('pPlay'))return;
 const st=NW,path=st.path,cur=path[path.length-1],done=path.length===13,start=NW_NAMES[st.start];
 const seen=new Set(path.slice(0,12)),lines=[];for(let i=1;i<path.length;i++)lines.push([path[i-1],path[i]]);
 const body=nwWheel('nwWheel',{lines:lines,center:done?'✓':NW_NAMES[cur],sub:done?'12 keys':'up a 4th?',cls:pc=>pc===st.start?'k0':seen.has(pc)?'kq good':'kq'},'The 4th wheel — 12 notes. Tap the next note up a 4th');
 const bestTxt=st.best>0?'Best quiz: '+st.best+' / 10':'Best quiz: —';
 const msg=done?'✅ The 4th wheel is ready again. Pick another start note.':'Tap the note a 4th up from '+NW_NAMES[cur]+'. A 4th is 5 frets: count 5 steps clockwise on the wheel.';
 $('pPlay').innerHTML='<div class="nsx" id="nwWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🎡 The 4th wheel</h2><span class="sub" id="nwBest">'+bestTxt+'</span></div>'+
  '<div class="sprow"><span class="sub">Start note</span><div class="seg nsseg nwseg" id="nwPick" role="group" aria-label="Start note">'+NW_NAMES.map((n,i)=>'<button type="button" data-pc="'+i+'" class="'+(i===st.start?'on':'')+'">'+n+'</button>').join('')+'</div></div>'+
  '<p class="sub nsrule" id="nwProg"></p>'+body+
  '<div class="nsmsg" id="nwMsg" role="status" aria-live="polite">'+msg+'</div>'+
  '<div class="conf" id="nwConf"></div>'+
  '<div class="foot"><span class="sub">Practice runs pay +2 XP. First quiz pass pays +30 XP; a rerun pays +5 XP until the daily cap.</span><button class="btn p" type="button" id="nwToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';
 nwProgLine()}
function nwPickStart(pc){if(!(pc>=0&&pc<=11))return;if(pc===NW.start&&NW.path.length===1)return;NW.start=pc;NW.path=[pc];nwSave();nwRender()}
function nwTap(pc){if(LID!=='n4'||PH!=='play')return;
 const st=NW,path=st.path,cur=path[path.length-1];pluck(48+pc);
 if(path.length===13)return;
 if(pc===nwNext(cur)){path.push(pc);
  if(path.length===13){nwDone();return}
  nwRender();const el=$('nwMsg');if(el)el.innerHTML='✔ <b>'+NW_NAMES[pc]+'</b> is up a 4th from '+NW_NAMES[cur]+'. Next: tap the note up a 4th from <b>'+NW_NAMES[pc]+'</b>.';
  return}
 const dot=document.querySelector('#nwWheel g[data-pc="'+pc+'"] .dot');if(dot){dot.classList.add('bad');setTimeout(()=>{if(dot.parentNode)dot.classList.remove('bad')},900)}
 bad();const el=$('nwMsg');if(el)el.innerHTML='<b class="nb">✘ '+NW_NAMES[pc]+' is not up a 4th from '+NW_NAMES[cur]+'.</b> A 4th is 5 frets: count 5 steps clockwise. Try again.'}
function nwDone(){stopPlucks();const t0=audio().currentTime+.05,start=NW_NAMES[NW.start];nwSeq(NW.start).forEach((pc,i)=>pluck(48+pc,t0+i*.16,.7));
 const xp=earn('rep',2);saveP();prof();good();nwRender();
 const ms=$('nwMsg');if(ms)ms.innerHTML='<b class="ng">✅ The 4th wheel from '+start+' is complete!'+(xp>0?' +'+xp+' XP.':'')+'</b> 12 jumps up a 4th bring you back to '+start+'.';
 const cf=$('nwConf');if(cf)conf(cf);
 if(xp>0)toast('🎡 The 4th wheel from '+start+' · +'+xp+' XP','ok')}
function nwFourthQ(pc){const t=nwNext(pc),o=nsShuffle([t,(pc+7)%12,(pc+4)%12,(pc+1)%12]).map(nwName);
 return {t:'mc',q:'What note is up a 4th from <b>'+NW_NAMES[pc]+'</b>?',o:o,a:o.indexOf(nwName(t)),
  w:'Up a 4th is 5 frets. From '+NW_NAMES[pc]+', count 5 frets up: '+nwName(t)+'.'}}
function nwWheelQ(pc){return {t:'nwheel',pc:pc,q:'Tap the next chord on the wheel: up a 4th from <b>'+NW_NAMES[pc]+'</b>.',
 w:'Up a 4th from '+NW_NAMES[pc]+' is '+NW_NAMES[nwNext(pc)]+'. A 4th is 5 frets, or 5 steps clockwise on the wheel.'}}
function nwListQ(s){const c=nwSeq(s).slice(0,5),d1=[0,1,2,3,4].map(i=>(s+i*7)%12),d2=c.slice(0,4).concat([(c[4]+1)%12]),d3=c.slice(0,3).concat([(c[3]+1)%12,c[4]]);
 const lists=[c,d1,d2,d3].map(a=>a.map(nwName).join(', ')),o=nsShuffle(lists.slice());
 return {t:'mc',q:'Which list is the correct cycle of 4ths?',o:o,a:o.indexOf(lists[0]),w:'Each step up a 4th is 5 frets. '+c.map(nwName).join(' → ')+'.'}}
function nwGapQ(s){const sq=nwSeq(s).slice(0,5),ans=sq[3],o=nsShuffle([ans,(ans+1)%12,(ans+11)%12,(ans+2)%12]).map(nwName);
 return {t:'mc',q:'Fill the gap in the cycle of 4ths: <b>'+sq.map((x,i)=>i===3?'?':nwName(x)).join(', ')+'</b>',o:o,a:o.indexOf(nwName(ans)),
  w:'Each step in the list is up a 4th. Up a 4th from '+nwName(sq[2])+' is '+nwName(ans)+'.'}}
function nwGtrQ(str){const o=nsShuffle(['The same fret','One fret higher','One fret lower','Two frets higher']);
 return {t:'mc',q:'You play a note on string '+str+'. Where is the note a 4th up?',o:o,a:o.indexOf('The same fret'),
  w:'Strings 6 to 2 are tuned in 4ths, so a 4th up is the same fret on string '+(str-1)+'.'}}
function nwBQ(){const o=nsShuffle(['One fret higher','The same fret','One fret lower','Two frets higher']);
 return {t:'mc',q:'A note up a 4th from string 3 lands on string 2. Which fret plays it?',o:o,a:o.indexOf('One fret higher'),
  w:'From string 3 (G) to string 2 (B) is one fret short of a 4th. So a 4th up from string 3 is one fret higher on string 2.'}}
/* Quiz of ten for The 4th Wheel: five question types, two of each, in random order. */
function nwQuizGen(){return nsShuffle([nwFourthQ(2),nwFourthQ(ntPick([0,1,3,4,5,6,7,8,9,10,11])),
 nwWheelQ(9),nwWheelQ(ntPick([0,1,2,3,4,5,6,7,8,10,11])),
 nwListQ(0),nwListQ(ntPick([1,2,3,4,5,6,7,8,9,10,11])),
 nwGapQ(0),nwGapQ(ntPick([1,2,3,4,5,6,7,8,9,10,11])),
 nwGtrQ(ntPick([6,5,4])),nwBQ()])}
function nwName(pc){return NW_NAMES[pc]}
/* Body of one wheel quiz question. Sets QZ.str for the tap handler. */
function qWheelBody(q){QZ.str={pc:q.pc,target:nwNext(q.pc)};
 return '<div class="hint">🎯 Tap the note on the wheel that is up a 4th from '+NW_NAMES[q.pc]+'.</div>'+nwWheel('qwWheel',{center:NW_NAMES[q.pc],sub:'up a 4th?',cls:pc=>pc===q.pc?'k0':'kq'},'Quiz wheel of 12 notes — tap the next note up a 4th')}
function qWheelClick(pc){const q=QZ.await;if(!q||q.t!=='nwheel'||QZ.answered)return;const stq=QZ.str;if(!stq)return;
 pluck(48+pc);const mark=(p,cls)=>{const el=document.querySelector('#qwWheel g[data-pc="'+p+'"] .dot');if(el)el.classList.add(cls)};
 const ok=pc===stq.target;mark(pc,ok?'good':'bad');if(!ok)mark(stq.target,'good');
 qFeed(ok,'You tapped '+NW_NAMES[pc]+'.'+(ok?'':' Up a 4th from '+NW_NAMES[stq.pc]+' is '+NW_NAMES[stq.target]+': 5 frets up.'))}
/* ── Lesson n5 (Make It Groove) ── */
/* One A minor pentatonic phrase, six versions. A bare scale is an exercise; rhythm and space make
   it music. Every version keeps the same six notes (A C D E G A) and changes only the timing:
   plain, rests, a long-short-short pattern, a triplet, a repeated note and a held chord tone. */
const NG_BEAT=60/90;
const NG_ORDER=['plain','rests','pattern','triplet','repeat','hold'];
const NG_NAME={plain:'Plain',rests:'Rests',pattern:'Long, short, short',triplet:'Triplets',repeat:'Repeats',hold:'Held note'};
const NG_TIP={plain:'No tool: the bare phrase, all even notes.',rests:'A rest after every four notes. The rest takes the place of a note and moves the next note to a new beat.',pattern:'A rhythm pattern: long, short, short. The notes get different lengths.',triplet:'A triplet: three notes in the time of two, so D, E and G come faster inside the beat.',repeat:'A repeated note: D plays again right away.',hold:'A held note: the last A is a chord tone of A minor, so it rings on while the beat goes by.'};
/* Each preset is a list of [midi, start beat, length in beats]; midi 0 is a rest. */
const NG_PRESETS={
 plain:{notes:[[57,0,.5],[60,.5,.5],[62,1,.5],[64,1.5,.5],[67,2,.5],[69,2.5,.5]],total:3},
 rests:{notes:[[57,0,.5],[60,.5,.5],[62,1,.5],[64,1.5,.5],[0,2,.5],[67,2.5,.5],[69,3,.5]],total:3.5},
 pattern:{notes:[[57,0,1],[60,1,.5],[62,1.5,.5],[64,2,1],[67,3,.5],[69,3.5,.5]],total:4},
 triplet:{notes:[[57,0,.5],[60,.5,.5],[62,1,1/3],[64,4/3,1/3],[67,5/3,1/3],[69,2,.5]],total:2.5},
 repeat:{notes:[[57,0,.5],[60,.5,.5],[62,1,.5],[62,1.5,.5],[64,2,.5],[67,2.5,.5],[69,3,.5]],total:3.5},
 hold:{notes:[[57,0,.5],[60,.5,.5],[62,1,.5],[64,1.5,.5],[67,2,.5],[69,2.5,2]],total:4.5}
};
const NG={tool:'plain',mys:'',best:0};
(function(){const sv=S.get('makeItGroove',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 if(NG_ORDER.indexOf(sv.tool)>=0)NG.tool=sv.tool;
 if(Number.isFinite(+sv.best))NG.best=cl(Math.round(+sv.best),0,10)}})();
function ngSave(){S.set('makeItGroove',{tool:NG.tool,best:NG.best})}
/* Play one version: a soft click on every beat, then the phrase with this version's timing. */
function ngPlay(k){const p=NG_PRESETS[k];if(!p)return;stopPlucks();
 const t0=audio().currentTime+.08,beats=Math.ceil(p.total);
 for(let b=0;b<beats;b++)blip(b===0?1250:950,t0+b*NG_BEAT,.03,b===0?.16:.09,'square');
 p.notes.forEach(n=>{if(n[0])pluck(n[0],t0+n[1]*NG_BEAT,n[2]>=1?.95:.78)})}
/* The phrase as a small roll: one block per note (or rest), wider for longer notes, ticks per beat. */
function ngRoll(k){const p=NG_PRESETS[k],tot=p.total;
 let h='<div class="ngroll" role="img" aria-label="Timing of the phrase: '+NG_NAME[k]+'">';
 p.notes.forEach(n=>{const rest=!n[0];h+='<span class="ngn'+(rest?' rest':'')+(n[2]>=1?' long':'')+'" style="left:'+(n[1]/tot*100).toFixed(2)+'%;width:'+(n[2]/tot*100).toFixed(2)+'%">'+(rest?'rest':NW_NAMES[n[0]%12])+'</span>'});
 for(let b=1;b<Math.ceil(tot);b++)h+='<i class="ngtick" style="left:'+(b/tot*100).toFixed(2)+'%"></i>';
 return h+'</div>'}
function ngRender(){if(!$('pPlay'))return;
 const k=NG.tool,bestTxt=NG.best>0?'Best quiz: '+NG.best+' / 10':'Best quiz: —';
 const msg=NG.mys?'🎲 Listen to the mystery version, then tap the version you heard.':'Tap ▶ on any version to hear the same six notes of A minor pentatonic (A C D E G A) with one tool. Press 🎲 and guess which version you hear.';
 $('pPlay').innerHTML='<div class="nsx" id="ngWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🎵 Make it groove</h2><span class="sub" id="ngBest">'+bestTxt+'</span></div>'+
  '<p class="sub nsrule" id="ngTip"><b>'+NG_NAME[k]+'</b> — '+NG_TIP[k]+'</p>'+ngRoll(k)+
  '<div class="nrow"><span class="sub">Listen to each version</span><div class="ngbtn" id="ngPlay" role="group" aria-label="Play the phrase with each tool">'+NG_ORDER.map(x=>'<button type="button" class="btn s'+(x===k?' on':'')+'" data-k="'+x+'">▶ '+NG_NAME[x]+'</button>').join('')+'</div></div>'+
  '<div class="nrow"><span class="sub">Guess the mystery</span><button class="btn s p" type="button" id="ngMystery">🎲 Play a mystery version</button></div>'+
  '<div class="ngbtn" id="ngGuess" role="group" aria-label="Pick the version you heard">'+NG_ORDER.map(x=>'<button type="button" class="btn s" data-g="'+x+'"'+(NG.mys?'':' disabled')+'>'+NG_NAME[x]+'</button>').join('')+'</div>'+
  '<div class="nsmsg" id="ngMsg" role="status" aria-live="polite">'+msg+'</div>'+
  '<div class="conf" id="ngConf"></div>'+
  '<div class="foot"><span class="sub">Each correct guess pays +2 XP. First quiz pass pays +30 XP; a rerun pays +5 XP until the daily cap.</span><button class="btn p" type="button" id="ngToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>'}
function ngPickTool(k){if(NG_ORDER.indexOf(k)<0)return;NG.tool=k;ngSave();ngRender();ngPlay(k)}
function ngMystery(){NG.mys=ntPick(NG_ORDER);ngRender();ngPlay(NG.mys)}
function ngGuess(g){if(!NG.mys||NG_ORDER.indexOf(g)<0)return;
 if(g!==NG.mys){bad();const ms=$('ngMsg');if(ms)ms.innerHTML='<b class="nb">✘ Not '+NG_NAME[g]+'.</b> Listen again, then tap the version you heard.';return}
 good();NG.tool=g;NG.mys='';ngSave();
 const xp=earn('rep',2);if(xp>0){saveP();prof()}
 ngRender();const ms=$('ngMsg');if(ms)ms.innerHTML='<b class="ng">✅ Yes! That was '+NG_NAME[g]+'.'+(xp>0?' +'+xp+' XP.':'')+'</b> '+NG_TIP[g];
 const cf=$('ngConf');if(cf)conf(cf);if(xp>0)toast('🎵 '+NG_NAME[g]+' · +'+xp+' XP','ok')}
function ngEarQ(k){const o=nsShuffle(NG_ORDER.map(x=>NG_NAME[x]));
 return {t:'ear',ng:k,q:'Listen to the phrase. Which version did you hear?',o:o,a:o.indexOf(NG_NAME[k]),w:'That was '+NG_NAME[k]+'. '+NG_TIP[k]}}
function ngRestQ(n){const b=n/2+1;return {t:'ngrid',n:n,beat:b,q:'Add a rest after every <b>'+n+'</b> notes. Tap the beat where the rest goes.',w:'Two notes fit in each beat. '+n+' notes fill '+(n/2)+' beat'+(n===2?'':'s')+', so the rest goes on beat '+b+'.'}}
function ngHoldQ(nm){const o=nsShuffle([nm,'D','F','G']);
 return {t:'mc',q:'This phrase is A minor pentatonic over an <b>A minor</b> chord. Which note is best to hold?',o:o,a:o.indexOf(nm),w:'A minor is A, C and E: the chord tones. Hold a chord tone and it fits the chord. D and G are not chord tones, and F is not in the pentatonic.'}}
const NG_TF=[['True or false: rhythm alone can make a plain scale sound musical.',true,'True. The notes stay the same; rhythm and space turn an exercise into music.'],
 ['True or false: changing the rhythm also changes the notes.',false,'False. A rhythm tool changes when the notes play and how long they last, not which notes they are.'],
 ['True or false: a rest is part of the music.',true,'True. A rest is silence with a length. It leaves space and moves the notes after it to new beats.'],
 ['True or false: a triplet fits three notes in the time of two.',true,'True. Three notes share the time that two even notes would take.']];
const NG_WHICH={
 pattern:['The phrase plays long, short, short. Which tool is that?','A rhythm pattern','A rhythm pattern gives the notes different lengths: long, short, short.'],
 rests:['A rest in a new place moves the next notes to a new beat. Which tool is that?','Rests that move notes','A rest leaves space, and the notes after it land on new beats.'],
 triplet:['Three notes fit in the time of two. Which tool is that?','Triplets','A triplet fits three notes in the time of two.'],
 repeat:['One note plays again right away. Which tool is that?','Repeats','Repeats say a note again right away.'],
 hold:['The last note rings on while the beat goes by. Which tool is that?','A held note','A held note rings on while the beat goes by. Pick a chord tone to hold.']};
function ngTFQ(i){const s=NG_TF[i];return {t:'mc',q:s[0],o:['True','False'],a:s[1]?0:1,w:s[2]}}
function ngWhichQ(k){const w=NG_WHICH[k],pool=Object.keys(NG_WHICH).map(x=>NG_WHICH[x][1]).filter(x=>x!==w[1]),ds=nsShuffle(pool).slice(0,3),o=nsShuffle([w[1]].concat(ds));
 return {t:'mc',q:w[0],o:o,a:o.indexOf(w[1]),w:w[2]}}
/* Quiz of ten for Make It Groove: five new types, two of each, in random order. */
function ngQuizGen(){return nsShuffle([ngEarQ('rests'),ngEarQ(ntPick(['plain','pattern','triplet','repeat','hold'])),
 ngRestQ(4),ngRestQ(ntPick([2,6])),
 ngHoldQ('A'),ngHoldQ(ntPick(['C','E'])),
 ngTFQ(0),ngTFQ(ntPick([1,2,3])),
 ngWhichQ('pattern'),ngWhichQ(ntPick(['rests','triplet','repeat','hold']))])}
/* Body of the rest question: a row of four beat buttons. Sets QZ.str for the tap handler. */
function qGridBody(q){QZ.str={beat:q.beat};const ph=NG_PRESETS.plain.notes.map(n=>NW_NAMES[n[0]%12]);
 const beats=[0,1,2].map(i=>'beat '+(i+1)+' = '+ph[i*2]+' '+ph[i*2+1]).join(', ');
 return '<div class="hint">🎯 Two notes fit in each beat: '+beats+'.</div>'+
 '<div class="ngrid" id="qgrid" role="group" aria-label="Four beats — tap the beat where the rest goes">'+[1,2,3,4].map(b=>'<button type="button" class="btn s" data-b="'+b+'">Beat '+b+'</button>').join('')+'</div>'}
function qGridClick(b){const q=QZ.await,stq=QZ.str;if(!q||q.t!=='ngrid'||QZ.answered||!stq)return;
 const ok=b===stq.beat;document.querySelectorAll('#qgrid button[data-b]').forEach(x=>{const val=+x.dataset.b;if(val===stq.beat)x.classList.add('right');if(val===b&&!ok)x.classList.add('wrong')});
 qFeed(ok,'You tapped beat '+b+'.'+(ok?'':' After '+q.n+' notes the rest goes on beat '+stq.beat+'.'))}
const NEXT=[
{id:'n1',styles:['pop','rock','country'],e:'🪜',t:'Scale Recipe',src:'Berklee · Guitar Scale Basics',widget:'scaleRecipe',
rule:'A scale is a <span class="k">recipe of steps</span>. One fret is a half step (H). Two frets is a whole step (W). The major recipe is <span class="k">W W H W W W H</span>. Start on any note and it works.',
why:'You do not need a new shape for every key. Learn one recipe of steps and the major scale appears from any start note. On one string the recipe is easy to see: each W moves two frets and each H moves one fret.',
pts:[['📏 One fret = H','A half step is one fret. E to F and B to C are half steps.'],['👣 Two frets = W','A whole step is two frets, like E to F# on the 6th string.'],['🔁 Same recipe everywhere','W W H W W W H from any start note makes a major scale.']],
extra:[['E — frets 0 2 4 5 7 9 11 12','Start on the open 6th string. E F# G# A B C# D# E.'],['A — frets 5 7 9 10 12 14 16 17','Start on fret 5 of the 6th string. A B C# D E F# G# A.'],['F — frets 1 3 5 6 8 10 12 13','Start on fret 1 of the 6th string. F G A Bb C D E F.']],
demo:{cfg:{key:0,mode:'major',labs:'notes'},steps:[
{say:'Start on <b>C</b> on the 6th string, fret 8. A whole step (W) is two frets: D.',midis:[48,50]},
{say:'Keep going: W W H takes you to <b>F</b>, fret 13.',midis:[48,50,52,53]},
{say:'Finish the recipe W W W H and you land on <b>C</b> again, one octave higher.',midis:[48,50,52,53,55,57,59,60]}]},
quizFn:nsQuizGen,quiz:[],drills:[],
deep:{mistakes:['Counting frets from the wrong note — the next note starts one fret after the one you just tapped.','Using a whole step (2 frets) where the recipe says H. The half steps are between notes 3 and 4, and notes 7 and 8.','Changing the recipe for a new key. Start on another note and keep W W H W W W H.'],tips:['Say the recipe out loud as you tap: whole, whole, half, whole, whole, whole, half.','Play the scale up and down on one string every day for a week. Then try it on the 5th string.','Press 🎲 Random and build the scale from a note you did not choose.']}},
{id:'n2',styles:['rock','blues','metal'],e:'🗺️',t:'One Scale, Every Position',src:'Berklee · Guitar Scale Basics · positions',widget:'scalePositions',
rule:'A <span class="k">position</span> is the fret your first finger covers. First position is fret 1. Second position is fret 2. In any position the box runs four frets: <span class="k">first finger fret, then +1, +2 and +3</span>. The same scale can be played in every position.',
why:'The notes of a scale do not change with your hand. Move the same scale to a new position and you can play it in a new part of the neck, with a new shape under your fingers. Fifth position and seventh position hold C major higher up the neck, with fuller notes than the open strings.',
pts:[['☝️ Position = first-finger fret','In first position your first finger covers fret 1. In fifth position it covers fret 5.'],['📦 A box is four frets wide','The box starts on the first-finger fret and reaches three frets higher: fret N to fret N + 3.'],['🗺️ One scale, many boxes','C major has a box in every position. The notes stay the same; the frets change.']],
extra:[['C major · 5th position (frets 5 to 8)','Strings 6 to 1: A B C / D E F / G A B / C D / E F G / A B C. First finger on fret 5.'],['C major · 7th position (frets 7 to 10)','Strings 6 to 1: B C D / E F G / A B C / D E F / G A / B C D. First finger on fret 7.'],['A minor pentatonic · 2nd position (frets 2 to 5)','Strings 6 to 1: G A / C D / E G / A C / D E / G A. First finger on fret 2.']],
demo:{cfg:{key:0,mode:'major',labs:'notes',frets:12},steps:[
{say:'<b>Fifth position</b>: your first finger covers fret 5, and the box runs from fret 5 to fret 8. Play the C major scale there.',zone:[5,8],midis:[60,62,64,65,67,69,71,72]},
{say:'<b>Seventh position</b>: your first finger covers fret 7, and the box runs from fret 7 to fret 10. The same C major scale sits higher.',zone:[7,10],midis:[60,62,64,65,67,69,71,72]},
{say:'<b>Second position</b>: your first finger covers fret 2, and the box runs from fret 2 to fret 5. Here are the same C major notes from F to F.',zone:[2,5],midis:[53,55,57,59,60,62,64,65]}]},
quizFn:npQuizGen,quiz:[],drills:[],
deep:{mistakes:['Counting the box from the wrong fret — a position is named by the fret your first finger covers, not by the highest note.','Stopping at fret N + 2. A box is four frets wide: N, N + 1, N + 2 and N + 3.','Changing the scale notes when you move position. C major stays C D E F G A B in every box.'],tips:['Say the position out loud before you start: first position, fret 1.','Play the C major scale in fifth position, then move the same box to seventh position.','Tap every note up the box and back down, slowly, with one finger per fret.']}},
{id:'n3',styles:['rock','pop','blues'],e:'🔺',t:'3-Note Chord Slide',src:'Berklee · Playing and Understanding Triads',widget:'chordSlide',
rule:'A <span class="k">triad</span> is a three-note chord. A major triad is the <span class="k">1, the 3 and the 5</span> of the major scale. One small shape on the top three strings works in every key: <span class="k">fret N on strings 1 and 2, and fret N + 1 on string 3</span>. Slide the shape to change key.',
why:'You do not need twelve shapes for twelve chords. Learn one three-note shape and you can play a major triad in any key by sliding it up or down the neck. Three notes are enough to name a chord, and a small shape is easy to move and easy to hear.',
pts:[['🔺 A triad is 1, 3 and 5','A major triad takes the 1st, 3rd and 5th notes of the major scale. In C major: C, E and G.'],['👂 Chord or arpeggio','Play the three notes together for a chord. Play them one at a time for an arpeggio.'],['🔺 One shape, every key','Strings 1 and 2 sit on the root fret N. String 3 sits one fret higher, on N + 1.']],
extra:[['F major · fret 1 (frets 2-1-1)','Strings 3 to 1: A C F. The 1 is F, the 3 is A and the 5 is C. First finger on fret 1.'],['A major · fret 5 (frets 6-5-5)','Strings 3 to 1: C# E A. The 1 is A, the 3 is C# and the 5 is E.'],['C major · fret 8 (frets 9-8-8)','Strings 3 to 1: E G C. The 1 is C, the 3 is E and the 5 is G.'],['E major · fret 12 (frets 13-12-12)','Strings 3 to 1: G# B E. The 1 is E, the 3 is G# and the 5 is B. The 3rd string uses fret 13.']],
demo:{cfg:{key:0,mode:'major',labs:'notes',frets:13},steps:[
{say:'<b>Fret 1</b>: a major triad has three notes, the <b>1, the 3 and the 5</b>. Here is F major on the top three strings: A, C and F.',key:5,zone:[1,2],midis:[57,60,65]},
{say:'Slide the same shape up to <b>fret 5</b>: the notes are now C#, E and A. That is <b>A major</b>.',key:9,zone:[5,6],midis:[61,64,69]},
{say:'Slide again to <b>fret 8</b>: E, G and C. That is <b>C major</b>. One shape plays every key.',key:0,zone:[8,9],midis:[64,67,72]}]},
quizFn:ntQuizGen,quiz:[],drills:[],
deep:{mistakes:['Waiting for a new shape for a new key. Slide the same three notes; their jobs stay 1, 3 and 5.','Putting the 3rd on the 2nd string. The 2nd string holds the 5th; the 3rd is one fret higher on the 3rd string.','Playing the notes far apart in time when you want a chord. A chord sounds together; an arpeggio plays one note at a time.'],tips:['Say the three notes before you play: 1, 3, 5 — C, E, G in C major.','Play the shape as a chord, then pick the notes one at a time as an arpeggio.','Slide from fret 1 (F major) to fret 5 (A major) and listen to the chord move with your hand.']}},
{id:'n4',styles:['jazz','country','pop'],e:'🎡',t:'The 4th Wheel',src:'Berklee · Playing and Understanding Triads · cycle of 4ths',widget:'fourthWheel',
rule:'A <span class="k">4th</span> is a jump of 5 frets: C up to F, F up to Bb, Bb up to Eb. On guitar, up a 4th is the <span class="k">same fret on the next string up, plus one extra fret across the B string</span>. Keep jumping up a 4th and you visit <span class="k">all 12 notes</span>, then come back to the start.',
why:'Many songs change chord this way: C to F, F to Bb, Bb to Eb. You do not need twelve separate jumps. Learn the wheel once and you can find the next key from any note. On the neck you move one string up, with one extra fret when you cross to the B string.',
pts:[['🎡 Up a 4th is 5 frets','A 4th is 5 frets: from C, count five frets up and you land on F.'],['🎸 One string up, same fret','From string 5 to string 4, go up a 4th at the same fret. Across the B string (string 3 to string 2), add one fret.'],['🔄 Twelve jumps, back home','Keep going up a 4th and you visit all 12 notes: C, F, Bb, Eb, Ab, Db, Gb, B, E, A, D, G and back to C.']],
extra:[['From C — C F Bb Eb Ab Db Gb B E A D G C','12 jumps up a 4th from C return to C.'],['From F — F Bb Eb Ab Db Gb B E A D G C F','Start on F and the wheel follows the same order.'],['From D — D G C F Bb Eb Ab Db Gb B E A D','Up a 4th from D is G. From G it is C.'],['On the neck — A on string 5, fret 5','A 4th up is D on string 4, fret 5. From G on string 3, fret 5, a 4th up is C on string 2, fret 6: one extra fret across the B string.']],
demo:{cfg:{key:0,mode:'major',labs:'notes',frets:13},steps:[
{say:'Start on <b>F major</b>, the triad shape at fret 1. Up a 4th from F is <b>Bb</b>: the next key on the wheel.',key:5,zone:[1,2],midis:[57,60,65]},
{say:'Slide the same shape up 5 frets to fret 6: <b>Bb major</b>. Up a 4th from Bb is <b>Eb</b>.',key:10,zone:[6,7],midis:[62,65,70]},
{say:'Slide to fret 11: <b>Eb major</b>. Keep going up a 4th: Ab, Db, Gb, B, E, A, D, G and back to C.',key:3,zone:[11,12],midis:[67,70,75]}]},
quizFn:nwQuizGen,quiz:[],drills:[],
deep:{mistakes:['Counting a 4th as four frets. A 4th is 5 frets: C on string 6, fret 8, up to F on string 6, fret 13.','Forgetting the extra fret on string 2. From string 3, a 4th up is on string 2 one fret higher, not the same fret.','Stopping before the wheel closes. Twelve jumps up a 4th visit all 12 notes; the next jump lands back on the start.'],tips:['Say the next key before you tap it: from C, F; from F, Bb; from Bb, Eb.','Play the wheel as a chord run: C, F, Bb, Eb, Ab, Db, Gb, B, E, A, D, G.','Find the next key on the fretboard: same fret one string up, plus one fret when you land on string 2.']}},
{id:'n5',styles:['funk','rock','pop'],e:'🎵',t:'Make It Groove',src:'Berklee · Rhythmic Variation and Development',widget:'groovePhrase',
rule:'A bare scale sounds like an <span class="k">exercise</span>. <span class="k">Rhythm and space</span> make it music. Six tools change the same phrase: <span class="k">rests, a rhythm pattern, triplets, repeats, rests that move notes, and held notes</span>. The notes stay the same; only the timing changes.',
why:'One A minor pentatonic phrase, A C D E G A, can sound plain or sound like a groove. Rests leave space. A long, short, short pattern gives some notes more time. Triplets fit three notes in the time of two. Repeats say one note again. A rest in a new place pushes the notes after it onto new beats. A held chord tone rings over the beat. Try each tool with the metronome and listen for the difference.',
pts:[['🛑 Rests leave space','A rest is silence with a length. A rest after every four notes moves the next note to a new beat.'],['🎵 Rhythm pattern','Long, short, short: give the same notes different lengths and the line sounds new.'],['3️⃣ Triplets, repeats and held notes','Three notes in the time of two. One note played again right away. A chord tone held over the beat.']],
extra:[['Plain — A C D E G A, all even notes','The bare phrase with no tool. Every note has the same length.'],['Rests — A C D E · rest · G A','A rest after every four notes. The rest moves G and A to new beats.'],['Long, short, short — A (long) C D · E (long) G A','A rhythm pattern in two groups of three notes: long, short, short, then long, short, short.'],['Held note — A C D E G A (held)','Hold the last A, a chord tone of A minor. The note rings on while the beat goes by.']],
demo:{cfg:{key:9,mode:'pentMin',labs:'notes',frets:12},steps:[
{say:'Here is the phrase: <b>A minor pentatonic</b>, A C D E G A. Plain, even notes. It sounds like an exercise.',midis:[57,60,62,64,67,69]},
{say:'Same notes, new rhythm. A <b>rest</b> after every four notes leaves space and moves G and A to new beats.',midis:[57,60,62,64,67,69]},
{say:'Now <b>hold the last A</b>. It is a chord tone of A minor, so it rings over the beat and the phrase sounds like music.',midis:[57,60,62,64,67,69]}]},
quizFn:ngQuizGen,quiz:[],drills:[],
deep:{mistakes:['Playing every note with the same length. Even notes are the plain phrase; pick one tool and change one thing at a time.','Leaving no space. A rest is part of the music, and the notes after it land on new beats.','Holding a note that is not in the chord. Hold a chord tone, like A, C or E over an A minor chord.'],tips:['Clap the rhythm of the plain phrase first: one, and, two, and, three, and.','Play the phrase plain, then with rests, then with long, short, short. Listen to what changes: only the timing.','Hold the last note for two beats with a soft pick. Let the note ring and keep counting the beat.']}},
{id:'n6',styles:['blues','rock','punk'],e:'🥁',t:'The 12-Bar Jam',src:'Berklee · Guitar Technique · 12-bar form',widget:'twelveBar',
rule:'A <span class="k">12-bar blues</span> is twelve bars in <span class="k">three groups of four</span>: bars 1–4, 5–8 and 9–12. Each bar has 4 beats. Count <span class="k">1 2 3 4</span> and change chord on <span class="k">beat 1</span>. In E the chords are E, A and B: the I, the IV and the V.',
why:'Twelve bars is the shape behind a huge part of blues, rock and punk. When you count three groups of four, you always know where you are: which bar comes next and when the chord changes. You can join a jam and land the changes on time without reading a chart.',
pts:[['🥁 Three groups of four','Bars 1–4, 5–8 and 9–12. Each group is four bars of four beats. Count 1 2 3 4 and start the group again.'],['⏱️ Change on beat 1','Do not wait for the bar to end. The new chord lands on beat 1 of its bar, when you say “one”.'],['🎸 I, IV and V in E','In E the home chord is E (the I), the 4th up is A (the IV) and the 5th is B (the V). Up a 4th is 5 frets.']],
extra:[['Bars 1–4 · E E E E','Four bars on the home chord, E. Count the group and get ready for the move.'],['Bars 5–8 · A A E E','Two bars on A (up a 4th from E), then home to E for two bars.'],['Bars 9–12 · B A E B','Bar 9 on B, bar 10 on A, bar 11 home on E, and bar 12 on B turns you around to bar 1.']],
demo:{cfg:{key:4,mode:'major',labs:'notes'},steps:[
{say:'Bars 1–4: stay on <b>E</b>, the home chord. Count 1 2 3 4 in every bar.',midis:[40,47,52]},
{say:'Bar 5: up a 4th to <b>A</b> for two bars, then home to E for bars 7–8. The change lands on beat 1.',midis:[45,52,57]},
{say:'Bars 9–12: <b>B</b> for bar 9, A for bar 10, E for bar 11, and B turns you around for bar 12.',midis:[47,54,59]}]},
quizFn:twQuizGen,quiz:[],drills:[],
deep:{mistakes:['Waiting for the bar to end to change chord. The new chord starts on beat 1 of its bar, when you say “one”.','Losing the count after bar 4. Count three groups of four: 1–4, 5–8, 9–12.','Playing A on bar 4. Bars 1–4 are E; the first change is bar 5.'],tips:['Clap the twelve bars first: count 1 2 3 4, 2 2 3 4, 3 2 3 4, and start again every four bars.','Tap a bar in the grid to hear its chord, then play the twelve bars with the ▶ button.','Play along with just muted strums and say the chord name out loud on beat 1 of each bar.']}},
{id:'n7',styles:['rock','metal','punk'],e:'🎚️',t:'How You Hit It',src:'Berklee · Guitar Technique · pick attack',widget:'pickAttack',
rule:'<span class="k">Pick attack</span> is how hard your pick hits the string. A <span class="k">soft</span> attack makes a round, warm note. A <span class="k">hard</span> attack makes a bright, sharp note with pick noise. The <span class="k">notes stay the same</span>; the tone changes.',
why:'Two players can hold the same chord on the same guitar and sound very different. Pick attack is a big part of that. A soft attack fits a gentle verse, a hard attack cuts through a loud band, and changing your attack lets one chord grow from quiet to loud.',
pts:[['🪶 Soft = round','The pick barely wakes the string. You hear more body and almost no pick noise.'],['⚖️ Medium = even','A clear, balanced attack. A good default for chords and riffs.'],['⚡ Hard = bright','The string snaps, the pick clicks, and the tone gets sharper and louder.']],
extra:[['Same E5 chord, three attacks','Hold E5 (E, B, E on strings 6, 5, 4). Play it soft, medium and hard. The notes do not move; the tone does.'],['Quiet verse, loud chorus','Start the verse with a soft attack. On the chorus hit harder and the same chord grows.'],['Pick near the string, not high','A smaller swing of the pick gives a clean, even attack. A big swing hits harder but can get messy.']],
demo:{cfg:{key:4,mode:'major',labs:'notes'},steps:[
{say:'Here is an <b>E5</b> power chord: E, B and E on strings 6, 5 and 4. Hold it with your left hand and do not move it.',midis:[40,47,52]},
{say:'Hit it <b>soft</b>: a light, round note with almost no pick noise.',midis:[40,47,52]},
{say:'Now hit the same chord <b>hard</b>: more pick noise, more punch, a brighter tone. Same notes, new sound. Hear all three in the Play step.',midis:[40,47,52]}]},
quizFn:nx7QuizGen,quiz:[],drills:[],
deep:{mistakes:['Hitting harder with the left hand. The fretting hand keeps the same notes; the pick hand changes the attack.','Thinking a hard attack changes the chord. The notes stay E, B and E; only the tone gets brighter.','Using a big pick swing for everything. A small, controlled swing gives an even Medium attack.'],tips:['Play one chord soft, medium, hard, three times each, and listen for the pick noise.','Play a whole verse soft and the chorus hard. Notice how the same chord grows.','Listen in the Play step: the notes are the same in all three attacks.']}},
{id:'n8',styles:['acoustic','blues','rock'],e:'🪕',t:'Open D Tuning',src:'Berklee · Guitar Technique · open tunings',widget:'openD',
rule:'<span class="k">Open D</span> tunes the strings to <span class="k">D A D F# A D</span> (strings 6 to 1): strings 6, 2 and 1 drop a whole step from standard. Strum all six open strings and you hear a <span class="k">D major chord</span>. Lay <span class="k">one finger flat across all six strings</span> at a fret and the chord moves up with it.',
why:'In open D a whole chord lives in your open strings. Lay one finger across the neck and you have a chord: fret 2 is E major, fret 3 is F major. Blues and rock players use this for a big sound with very little left-hand work, and the tuning opens new melodies under your fingers.',
pts:[['🎸 D A D F# A D','Strings 6, 2 and 1 drop a whole step from E A D G B E. Strings 5, 4 and 3 stay the same.'],['🔓 Open strings = D major','The open notes are D, F# and A: the three notes of a D major chord.'],['☝️ One finger, one chord','Lay one finger flat across all six strings (a barre) at fret 2: E major. At fret 3: F major.']],
extra:[['Open (fret 0) · D major','D A D F# A D. No finger needed: strum all six open strings.'],['Fret 2 · E major','One finger flat across fret 2. Every string moves up two frets: E B E G# B E.'],['Fret 3 · F major','One finger flat across fret 3. Every string moves up three frets: F C F A C F.']],
demo:{cfg:{key:2,mode:'major',labs:'notes',tune:'opend'},steps:[
{say:'Open D tuning: <b>D A D F# A D</b> from string 6 to string 1. Strum the open strings and you hear a D major chord.',midis:[38,45,50,54,57,62]},
{say:'Lay one finger flat across <b>fret 2</b>. Every string goes up two frets: <b>E major</b>.',midis:[40,47,52,56,59,64]},
{say:'Move the same finger to <b>fret 3</b>: <b>F major</b>. One finger, one chord, and it slides up the neck.',midis:[41,48,53,57,60,65]}]},
quizFn:nx8QuizGen,quiz:[],drills:[],
deep:{mistakes:['Only lowering the 6th string. In open D, strings 6, 2 and 1 all drop a whole step.','Lifting the finger between strings. Lay it flat so all six strings ring at the same fret.','Thinking it is the same as Drop D. Drop D is D A D G B E; open D is D A D F# A D.'],tips:['Say the tuning low to high: D A D F# A D. Tune string 6, then string 2, then string 1.','Strum the open strings, then fret 2, then fret 3. Sing the chord names: D, E, F.','Open the tuner or the fretboard and pick Open D to see the six notes on all tools.']}},
{id:'n9',styles:['acoustic','country','pop'],e:'🪶',t:'Pluck a Chord',src:'Berklee · Guitar Technique · fingerstyle',widget:'',
rule:'A <span class="k">plucked chord</span> (an arpeggio) plays the notes of a chord <span class="k">one at a time</span>, in a steady pattern: low note, then up through the strings, then back down. Keep the notes <span class="k">even</span>, like a clock.',
why:'A strum gives you the whole chord at once. A pluck lets you hear each note, and a steady pattern turns three notes into a flowing accompaniment. It also trains the fingers of your picking hand to work one by one, which you need for fingerstyle, folk and country playing.',
pts:[['🪶 One note at a time','A strum plays the notes together. A pluck plays them one by one: G, B, D, G, B, G.'],['👍 Thumb low, fingers high','The thumb (p) takes the low strings, the fingers (i, m, a) take the high strings.'],['⏱️ Even like a clock','Same space between notes. Count the beat and pluck one note per count.']],
extra:[['G chord · notes 6 to 1','String 6 = G, 5 = B, 4 = D, 3 = G, 2 = B, 1 = G. The three notes of G major are G, B and D.'],['Finger names','p = thumb, i = index, m = middle, a = ring finger. Say the letters as you pluck.'],['Up and down','Pluck 6-5-4-3-2-1, then come back 2-3-4-5. The pattern never stops.']],
demo:{cfg:{key:7,mode:'major',labs:'notes',frets:13},steps:[
{say:'Hold a <b>G</b> chord. A plucked chord plays its notes one at a time, low to high: G, B, D, G, B, G.',midis:[43,47,50,55,59,67]},
{say:'Come back down, slow and even: G, B, D, G. Each note takes the same time.',midis:[59,55,50,47,43]},
{say:'Sing the three notes of G major: <b>G, B and D</b>. The pluck lays them out one by one.',midis:[43,47,50]}]},
quizFn:n9QuizGen,quiz:[],drills:[{id:'n9a',n:'G chord, up and down',oct:true,b:'Pluck one string at a time: 6-5-4-3-2-1, then back down to the 5th string. Even spacing, like a clock.',notes:[43,47,50,55,59,67,59,55,50,47,43]}],
deep:{mistakes:['Plucking the strings together. That is a strum. A pluck plays one note at a time.','Making the first note loud and the rest quiet. Keep every note at the same volume.','Rushing the notes after the thumb. Count the beat and pluck one note per count.'],tips:['Say the string numbers out loud as you pluck: six, five, four, three, two, one.','Pluck the six notes up and back down without stopping. Listen for even spacing.','Use the Play step: the mic checks each note of the G chord arpeggio one by one.']}},
{id:'n10',styles:['acoustic','country','rock'],e:'🖐️',t:'Where You Strum',src:'Berklee · Guitar Technique · tone and strumming',widget:'strumSpot',
rule:'Where your picking hand strums changes the tone. Near the <span class="k">sound hole</span> it sounds <span class="k">warm and round</span>. Near the <span class="k">bridge</span> it sounds <span class="k">bright and thin</span>. Between them is a balanced, even tone.',
why:'You can get three sounds from one chord without touching the amp. Moving your strumming hand is the fastest tone control you have. A warm strum fits a quiet verse; a bright strum near the bridge cuts through a chorus or a rock song.',
pts:[['🕳️ Sound hole = warm','The strings move most here. You hear more low body and less bite. A round, full tone.'],['🌉 Bridge = bright','The strings are tighter here. You hear more treble and more pick click: a thin, cutting tone.'],['⚖️ Middle = balanced','Between the hole and the bridge you get some warmth and some brightness. A good home for most strumming.']],
extra:[['Near the sound hole','Warm, round and full. Use it for gentle verses and soft songs.'],['Between the hole and the bridge','Balanced and even. A good default for strumming.'],['Near the bridge','Bright, thin and cutting. Use it when the strum must stand out.']],
demo:{cfg:{key:4,mode:'minor',labs:'notes'},steps:[
{say:'Here is an open <b>E minor</b> strum: E, B, E, G, B, E.',midis:[40,47,52,55,59,64]},
{say:'Strum near the <b>sound hole</b>: warm and round. Then strum near the <b>bridge</b>: bright and thin.',midis:[40,47,52,55,59,64]},
{say:'The notes are the same. Only the spot of your strumming hand changes the tone. Hear all three in the Play step.',midis:[40,47,52,55,59,64]}]},
quizFn:nx10QuizGen,quiz:[],drills:[],
deep:{mistakes:['Moving the fretting hand. The chord stays E minor; only the strumming hand moves.','Strumming too close to the bridge for a soft verse. That makes it thin and bright, not warm.','Expecting the chord notes to change. The notes stay the same; only the tone changes.'],tips:['Strum the same chord over the hole, then the middle, then the bridge. Say warm, balanced, bright.','Play a verse near the sound hole and the chorus near the bridge.','Listen in the Play step: it is the same open E minor strum in all three spots.']}}
];
if(typeof window!=='undefined')window.__gtdNextSteps={state:NSW,start:nsStartFret,note:nsNoteName,gen:nsQuizGen,pick:nsPick,tap:nsTap,offs:NS_OFFS,recipe:NS_RECIPE,names:NS_NAMES,pcs:NS_PCS,ready:()=>NSW.done,quiz:()=>{const cur=LID?byId(LID).quiz[QZ.i]:null;return{i:QZ.i,done:QZ.done,answered:QZ.answered,marks:QZ.marks.slice(),q:QZ.await&&QZ.await.t==='sstr'?{t:'sstr',mode:QZ.await.mode,root:QZ.await.root}:cur&&cur.t==='mc'?{t:'mc',a:cur.a}:null,str:QZ.str?JSON.parse(JSON.stringify(QZ.str)):null}}};
if(typeof window!=='undefined')window.__gtdNextPos={state:NPS,seq:npSeq,gen:npQuizGen,quiz:()=>{const cur=LID?byId(LID).quiz[QZ.i]:null,aq=QZ.await;return{i:QZ.i,done:QZ.done,answered:QZ.answered,marks:QZ.marks.slice(),q:aq&&aq.t==='npos'?{t:'npos',kind:aq.kind,pos:aq.pos,root:aq.root,scale:aq.scale}:cur&&cur.t==='mc'?{t:'mc',a:cur.a}:null,str:QZ.str?JSON.parse(JSON.stringify(QZ.str)):null}}};
if(typeof window!=='undefined')window.__gtdNextChord={state:NT,gen:ntQuizGen,quiz:()=>{const cur=LID?byId(LID).quiz[QZ.i]:null,aq=QZ.await;return{i:QZ.i,done:QZ.done,answered:QZ.answered,marks:QZ.marks.slice(),q:aq&&aq.t==='nchord'?{t:'nchord',kind:aq.kind,fret:aq.fret}:cur&&cur.t==='mc'?{t:'mc',a:cur.a}:null,str:QZ.str?JSON.parse(JSON.stringify(QZ.str)):null}}};
if(typeof window!=='undefined')window.__gtdNextWheel={state:NW,gen:nwQuizGen,quiz:()=>{const cur=LID?byId(LID).quiz[QZ.i]:null,aq=QZ.await;return{i:QZ.i,done:QZ.done,answered:QZ.answered,marks:QZ.marks.slice(),q:aq&&aq.t==='nwheel'?{t:'nwheel',pc:aq.pc}:cur&&cur.t==='mc'?{t:'mc',a:cur.a}:null,str:QZ.str?JSON.parse(JSON.stringify(QZ.str)):null}}};
if(typeof window!=='undefined')window.__gtdNextGroove={state:NG,gen:ngQuizGen,quiz:()=>{const cur=LID?byId(LID).quiz[QZ.i]:null,aq=QZ.await;return{i:QZ.i,done:QZ.done,answered:QZ.answered,marks:QZ.marks.slice(),q:aq&&aq.t==='ngrid'?{t:'ngrid',n:aq.n,beat:aq.beat}:cur&&cur.t==='ear'?{t:'ear',a:cur.a,ng:cur.ng}:cur&&cur.t==='mc'?{t:'mc',a:cur.a}:null,str:QZ.str?JSON.parse(JSON.stringify(QZ.str)):null}}};
