/* ── Lessons n6 to n10 (Berklee plan, part 2) ── */
/* n6 The 12-Bar Jam: three groups of four bars, change on beat 1.
   n7 How You Hit It: soft, medium and hard pick attack on the same chord.
   n8 Open D Tuning: D A D F# A D, one finger across all six strings.
   n9 Pluck a Chord: a normal drill lesson (G chord, up and down).
   n10 Where You Strum: sound hole (warm), middle, bridge (bright). */
/* Listen helper for n7, n8 and n10: one Karplus-Strong note through the guitar bus. */
const NX_SRC=[];
function nxStop(){while(NX_SRC.length){try{NX_SRC.pop().stop()}catch(e){}}}
function nxTone(m,t,vol,o){const c=audio();if(!c)return null;const sr=c.sampleRate,s=Object.assign({ring:1.2,damp:.45,exc:.55},o||{});
 const ring=Math.min(1.4,s.ring||1.2);
 let data;try{data=ksSynth(hz(m),sr,s,2.2,ring,{})}catch(e){return null}
 if(!data||!data.length)return null;
 const ab=c.createBuffer(1,data.length,sr);ab.getChannelData(0).set(data);
 const src=c.createBufferSource();src.buffer=ab;const g=c.createGain();g.gain.value=vol;
 src.connect(g);g.connect(PB);try{src.start(t);src.stop(t+ring+.05)}catch(e){}
 NX_SRC.push(src);if(NX_SRC.length>48)NX_SRC.shift();return src}
function nxNext(ms){const el=$(ms);if(el)el.textContent=''}

/* ── n6 The 12-Bar Jam ── */
const TW_CH=['E','E','E','E','A','A','E','E','B','A','E','B'];
const TW_ROOT={E:40,A:45,B:47};
const TW_GRP=['Group 1 · bars 1–4','Group 2 · bars 5–8','Group 3 · bars 9–12'];
const TW={on:false,bar:-1,tok:0,bpm:120,t:null};
function twChord(ch,t){const r=TW_ROOT[ch];if(r==null)return;[r,r+7,r+12].forEach((m,i)=>pluck(m,t+i*.008,.8))}
function twMark(){document.querySelectorAll('#twGrid .twc').forEach(c=>c.classList.toggle('on',+c.dataset.b===TW.bar));
 const now=$('twNow');if(now){now.textContent=TW.on?(TW.bar<0?'Count-in… 1 2 3 4':('Bar '+(TW.bar+1)+' of 12 · group '+(Math.floor(TW.bar/4)+1)+' · chord '+TW_CH[TW.bar])):'Press ▶ Play the 12 bars. Count 1 2 3 4 in every bar.'}
 const pb=$('twPlay');if(pb)pb.textContent=TW.on?'⏹ Stop':'▶ Play the 12 bars'}
function twStop(){TW.on=false;TW.tok++;clearTimeout(TW.t);TW.bar=-1;stopPlucks();twMark()}
function twPlay(){if(TW.on){twStop();return}
 const c=audio();if(!c)return;stopPlucks();nxStop();TW.on=true;TW.bar=-1;const tok=++TW.tok,beat=60/TW.bpm,barSec=beat*4,t0=c.currentTime+.15;
 /* Four clicks of count-in, then bar 1 on beat 1. */
 for(let b=0;b<4;b++)blip(b===0?1250:950,t0+b*beat,.03,b===0?.16:.09,'square');
 const start=t0+4*beat;
 for(let bar=0;bar<12;bar++){const bt=start+bar*barSec,ch=TW_CH[bar];
  for(let bb=0;bb<4;bb++)blip(bb===0?1100:800,bt+bb*beat,.02,bb===0?.12:.055,'square');
  twChord(ch,bt);twChord(ch,bt+2*beat);
  TW.t=setTimeout(()=>{if(!TW.on||TW.tok!==tok)return;TW.bar=bar;twMark()},Math.max(0,(bt-c.currentTime)*1000))}
 const end=start+12*barSec;
 TW.t=setTimeout(()=>{if(!TW.on||TW.tok!==tok)return;TW.on=false;TW.bar=-1;twMark();
  const now=$('twNow');if(now)now.textContent='Done — 12 bars, three groups of 4. Now play it: count 1 2 3 4 out loud and change on beat 1.';
  toast('🥁 12 bars done','ok')},Math.max(0,(end-c.currentTime)*1000+.05))}
function twTap(b){if(!(b>=0&&b<12))return;if(TW.on)twStop();const c=audio();if(!c)return;stopPlucks();nxStop();
 const t=c.currentTime+.04;twChord(TW_CH[b],t);TW.bar=b;twMark();const now=$('twNow');if(now)now.textContent='Bar '+(b+1)+' of 12 · group '+(Math.floor(b/4)+1)+' · chord '+TW_CH[b]+'. Bars '+(Math.floor(b/4)*4+1)+'–'+(Math.floor(b/4)*4+4)+' are group '+(Math.floor(b/4)+1)+'.'}
function twRender(){if(!$('pPlay'))return;
 let g='';for(let gi=0;gi<3;gi++){g+='<div class="twg"><span class="sub">'+TW_GRP[gi]+'</span><div class="twrow" role="group" aria-label="'+TW_GRP[gi]+'">';
  for(let b=gi*4;b<gi*4+4;b++)g+='<button type="button" class="twc" data-b="'+b+'" aria-label="Bar '+(b+1)+', chord '+TW_CH[b]+'"><i>'+(b+1)+'</i><b>'+TW_CH[b]+'</b></button>';
  g+='</div></div>'}
 $('pPlay').innerHTML='<div class="nsx" id="twWrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🥁 The 12-bar jam</h2><span class="sub">E blues · three groups of four bars</span></div>'+
  '<p class="sub nsrule" id="twTip">Every bar has <b>4 beats</b>. Count <b>1 2 3 4</b> out loud and change chord on <b>beat 1</b>. The 12 bars are three groups of 4: bars 1–4 stay home on <b>E</b>; bars 5–8 move up a 4th to <b>A</b> and come home; bars 9–12 go to <b>B</b>, back through A, home to E, and B turns you around.</p>'+
  '<div class="twgrid" id="twGrid">'+g+'</div>'+
  '<div class="nsmsg" id="twNow" role="status" aria-live="polite">Press ▶ Play the 12 bars. Count 1 2 3 4 in every bar.</div>'+
  '<div class="nrow"><span class="sub">Hear it</span><button class="btn s p" type="button" id="twPlay">▶ Play the 12 bars</button></div>'+
  '<div class="foot"><span class="sub">Tap a bar to hear its chord. Play along on muted strums, or on E5, A5 and B5 power chords.</span><button class="btn p" type="button" id="twToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';
 TW.bar=-1;twMark()}
function twQ(q,right,wrong,why){const o=nsShuffle([right].concat(wrong));return {t:'mc',q:q,o:o,a:o.indexOf(right),w:why}}
function twQuizGen(){return nsShuffle([
 twQ('How many bars are in a 12-bar blues?','12',['8','16','4'],'Twelve bars: three groups of four.'),
 twQ('The 12 bars are three groups of how many bars?','4',['2','3','6'],'Three groups of four bars: bars 1–4, 5–8 and 9–12.'),
 twQ('In a 12-bar blues in E, which chord plays in bars 1–4?','E',['A','B','D'],'Bars 1–4 stay on the home chord, E (the I chord).'),
 twQ('In E, which bar is the first chord change?','Bar 5',['Bar 2','Bar 3','Bar 9'],'Bars 1–4 are E; bar 5 is the first change, to A (the IV chord).'),
 twQ('In E, which chord plays in bars 5–6?','A',['E','B','D'],'Bars 5–6 are A, the IV chord. Up a 4th from E is A.'),
 twQ('In a 12-bar blues in E, bars 7–8 go back to which chord?','E',['A','B','D'],'Bars 7–8 come home to E.'),
 twQ('Which chord plays in bar 9 of a 12-bar blues in E?','B',['A','E','D'],'Bar 9 is the V chord, B.'),
 twQ('Bars 9–12 of a 12-bar blues in E are…','B, A, E, B',['A, A, E, E','B, E, A, B','E, E, B, A'],'Bars 9–12: B (bar 9), A (bar 10), E (bar 11), B (bar 12, the turnaround).'),
 twQ('When does the chord change in a bar?','On beat 1',['On beat 3','After the bar ends','On any beat you like'],'Count 1 2 3 4 and change on beat 1. The change lands on time.'),
 twQ('What are the three chords of a 12-bar blues in E?','E, A and B',['E, G and A','E, F# and B','A, D and E'],'The 12-bar blues uses the I, IV and V chords: E, A and B.')])}

/* ── n7 How You Hit It ── */
const NX7_ORDER=['soft','med','hard'];
const NX7_NAME={soft:'Soft',med:'Medium',hard:'Hard'};
const NX7_TIP={soft:'Soft: a light, round note. The pick barely wakes the string, so you hear more body and almost no pick noise.',med:'Medium: a clear, even attack. Not too quiet, not too bright. A good default for chords and riffs.',hard:'Hard: a strong, bright attack. More pick noise and more punch. The string snaps and the tone gets sharper.'};
const NX7_P={soft:{exc:.2,damp:.62,ring:1.3,vol:.55},med:{exc:.52,damp:.42,ring:1.3,vol:.8},hard:{exc:1,damp:.22,ring:1.2,vol:1.05}};
const NX7={hit:'med'};
function nx7Mark(){document.querySelectorAll('#nx7Play button[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===NX7.hit));
 const tp=$('nx7Tip');if(tp){tp.innerHTML='<b>'+NX7_NAME[NX7.hit]+'</b> — '+NX7_TIP[NX7.hit]}}
function nx7Play(k){if(NX7_ORDER.indexOf(k)<0)return;const p=NX7_P[k],c=audio();if(!c)return;stopPlucks();nxStop();
 NX7.hit=k;nx7Mark();const t0=c.currentTime+.06;
 /* Same E5 chord every time: E, B, E on strings 6, 5, 4. Only the pick attack changes. */
 [40,47,52].forEach((m,i)=>nxTone(m,t0+i*.02,p.vol,{exc:p.exc,damp:p.damp,ring:p.ring}));
 const ms=$('nx7Msg');if(ms)ms.textContent=NX7_TIP[k]}
function nx7Render(){if(!$('pPlay'))return;
 $('pPlay').innerHTML='<div class="nsx" id="nx7Wrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🎚️ Pick attack</h2><span class="sub">one chord, three attacks</span></div>'+
  '<p class="sub nsrule" id="nx7Tip"></p>'+
  '<div class="nrow"><span class="sub">Listen to each attack</span><div class="ngbtn" id="nx7Play" role="group" aria-label="Play the same chord with each pick attack">'+NX7_ORDER.map(k=>'<button type="button" class="btn s'+(k===NX7.hit?' on':'')+'" data-k="'+k+'">▶ '+NX7_NAME[k]+'</button>').join('')+'</div></div>'+
  '<div class="nsmsg" id="nx7Msg" role="status" aria-live="polite">Tap ▶ Soft, Medium and Hard. It is the same E5 chord each time (E, B, E). Listen for the pick noise and the brightness.</div>'+
  '<div class="foot"><span class="sub">The notes do not change. Only your pick hand changes the tone.</span><button class="btn p" type="button" id="nx7ToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';nx7Mark()}
function nx7QuizGen(){return nsShuffle([
 twQ('Which pick attack sounds brightest, with the most pick noise?','Hard',['Soft','Medium','All three sound the same'],'A hard attack snaps the string and adds pick noise, so the tone is bright and sharp.'),
 twQ('Which pick attack sounds the roundest and warmest?','Soft',['Hard','Medium','Loud'],'A soft attack wakes the string gently: more body, less pick noise, a round tone.'),
 twQ('You want a clear, even chord with no extra edge. Which attack fits best?','Medium',['Hard','Soft','None — the pick does not matter'],'Medium is the even default: clear and balanced.'),
 twQ('Pick noise comes from…','the pick hitting the string harder',['the left hand lifting off','tuning the guitar lower','the amp volume knob'],'Hitting harder makes more pick noise and a brighter tone.'),
 twQ('You play the same chord soft, then hard. What changes?','The tone gets brighter, not the notes',['The chord changes to another key','The notes change to other notes','Nothing changes at all'],'The left hand holds the same notes. The pick attack changes the tone.'),
 twQ('A quiet ballad verse needs a gentle tone. Which attack?','Soft',['Hard','As hard as you can','Medium with the pick near the bridge'],'A soft attack keeps the verse warm and gentle.'),
 twQ('A punk or metal riff must cut through. Which attack?','Hard',['Soft','As soft as you can','No pick at all'],'A hard attack adds bite, punch and pick noise, so the riff cuts through.'),
 twQ('In a passage that grows from quiet to loud, what do you change?','Your pick attack, little by little',['The chord notes','The tuning','The pick thickness only'],'The notes stay the same. A gradual change in attack makes the passage grow.'),
 twQ('The left hand holds the E5 chord. Which hand controls the attack?','The pick hand',['The left hand','The tuning peg','The volume knob on the guitar'],'The pick hand decides how hard the string is hit.'),
 twQ('True or false: a hard attack on the same chord can sound almost like a different guitar.','True',['False','Only with distortion','Only on the low strings'],'True. Pick attack changes the tone a lot, even on the same notes.')])}

/* ── n8 Open D Tuning ── */
const NX8_FR=[0,2,3];
const NX8_NAME={0:'D',2:'E',3:'F'};
const NX8={fret:0};
function nx8Notes(f){const v=TUNE.opend.v;return v.map(m=>m+f)}
function nx8Mark(){document.querySelectorAll('#nx8Pick button[data-f]').forEach(b=>b.classList.toggle('on',+b.dataset.f===NX8.fret));
 const tp=$('nx8Tip');if(tp)tp.innerHTML=NX8.fret===0?'<b>Fret 0 · D major</b> — no finger needed. The open strings <b>D A D F# A D</b> already make a D major chord (D, F# and A).':'<b>Fret '+NX8.fret+' · '+NX8_NAME[NX8.fret]+' major</b> — lay one finger flat across all six strings at fret '+NX8.fret+' (a <b>barre</b>). Every string goes up '+NX8.fret+' fret'+(NX8.fret>1?'s':'')+', so the D chord moves to '+NX8_NAME[NX8.fret]+'.'}
function nx8Play(f){if(NX8_FR.indexOf(f)<0)return;const c=audio();if(!c)return;stopPlucks();nxStop();
 NX8.fret=f;nx8Mark();const t0=c.currentTime+.06;
 nx8Notes(f).forEach((m,i)=>nxTone(m,t0+i*.055,.82,{exc:.45,damp:.52,ring:1.5}));
 const ms=$('nx8Msg');if(ms)ms.textContent=NX8.fret===0?'Open D: D A D F# A D. Strum all six open strings.':('One finger flat at fret '+NX8.fret+': '+NX8_NAME[NX8.fret]+' major. The shape is the same as the open strings; it just moved up the neck.')}
function nx8Render(){if(!$('pPlay'))return;
 $('pPlay').innerHTML='<div class="nsx" id="nx8Wrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🪕 Open D tuning</h2><span class="sub">D A D F# A D · one-finger chords</span></div>'+
  '<p class="sub nsrule" id="nx8Tip"></p>'+
  '<div class="nrow"><span class="sub">Hear each chord</span><div class="ngbtn" id="nx8Pick" role="group" aria-label="Play the one-finger chord at each fret">'+NX8_FR.map(f=>'<button type="button" class="btn s" data-f="'+f+'">▶ '+(f===0?'Open':'Fret '+f)+' · '+NX8_NAME[f]+'</button>').join('')+'</div></div>'+
  '<div class="nsmsg" id="nx8Msg" role="status" aria-live="polite">Open D: tune strings 6, 2 and 1 down a whole step from standard. Strum all six open strings: D A D F# A D. Then lay one finger flat across fret 2 and strum again.</div>'+
  '<div class="foot"><span class="sub">You can also try Open D in the tuner, the fretboard and the Rhythm Highway.</span><button class="btn p" type="button" id="nx8ToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';nx8Mark()}
function nx8QuizGen(){return nsShuffle([
 twQ('Open D tuning, strings 6 to 1, is…','D A D F# A D',['E A D G B E','D A D G A D','D G D G B D'],'Open D is D A D F# A D: strings 6, 2 and 1 drop a whole step from standard.'),
 twQ('What chord do the six open strings of open D make?','D major',['D minor','G major','A major'],'The open notes are D, F# and A: a D major chord.'),
 twQ('In open D, which strings change from standard tuning?','Strings 6, 2 and 1',['Strings 6 and 5','Only string 6','Strings 3, 4 and 5'],'Standard is E A D G B E. Open D lowers strings 6, 2 and 1 a whole step.'),
 twQ('You lay one finger flat across all six strings at fret 2. Which chord sounds?','E major',['D major','F major','G major'],'Open D is D major. Fret 2 moves it up two frets, a whole step, to E major.'),
 twQ('One finger flat across all six strings at fret 3 gives…','F major',['E major','G major','D major'],'D major + 3 frets = F major. The shape is one finger flat across the neck.'),
 twQ('Which note is the 3rd of D major?','F#',['F','A','D'],'D major is D, F# and A. F# is the 3rd.'),
 twQ('Why is it called "open" D?','The open strings sound a D chord',['It has no frets','You only play on the 6th string','It is played with a slide'],'Open tunings let you strum the open strings and hear a full chord.'),
 twQ('One finger flat across all six strings at the same fret is called a…','barre',['bend','slide','hammer-on'],'A barre is one finger pressing several strings at one fret.'),
 twQ('In open D, the 6th string is tuned to…','D',['E','C','A'],'The 6th string drops from E to D.'),
 twQ('You move the one-finger chord from fret 2 to fret 3. What happens to the chord?','It goes up a half step',['It goes down a half step','It stays the same chord','It turns into a minor chord'],'Each fret is a half step. Fret 2 is E major; fret 3 is F major.')])}

/* ── n10 Where You Strum ── */
const NX10_ORDER=['hole','mid','bridge'];
const NX10_NAME={hole:'Near the sound hole',mid:'Middle',bridge:'Near the bridge'};
const NX10_TIP={hole:'Near the sound hole: warm, round and full. The strings move most here, so you hear more low body and less bite.',mid:'Between the hole and the bridge: balanced. A good home for most strumming.',bridge:'Near the bridge: bright, thin and cutting. The strings are tighter here, so you hear more treble and more pick click.'};
const NX10_P={hole:{exc:.24,damp:.62,ring:1.4,vol:.85,strum:.05},mid:{exc:.52,damp:.44,ring:1.3,vol:.85,strum:.04},bridge:{exc:1,damp:.2,ring:1.15,vol:.85,strum:.03}};
const NX10_EM=[40,47,52,55,59,64];
const NX10={spot:'mid'};
function nx10Mark(){document.querySelectorAll('#nx10Play button[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===NX10.spot));
 const tp=$('nx10Tip');if(tp){tp.innerHTML='<b>'+NX10_NAME[NX10.spot]+'</b> — '+NX10_TIP[NX10.spot]}}
function nx10Play(k){if(NX10_ORDER.indexOf(k)<0)return;const p=NX10_P[k],c=audio();if(!c)return;stopPlucks();nxStop();
 NX10.spot=k;nx10Mark();const t0=c.currentTime+.06;
 /* Same open E minor strum every time. Only the strumming spot changes. */
 NX10_EM.forEach((m,i)=>nxTone(m,t0+i*p.strum,p.vol,{exc:p.exc,damp:p.damp,ring:p.ring}));
 const ms=$('nx10Msg');if(ms)ms.textContent=NX10_TIP[k]}
function nx10Render(){if(!$('pPlay'))return;
 $('pPlay').innerHTML='<div class="nsx" id="nx10Wrap">'+
  '<div class="ch" style="margin-bottom:4px"><h2 style="font-size:13.5px">🖐️ Where you strum</h2><span class="sub">one strum, three places</span></div>'+
  '<p class="sub nsrule" id="nx10Tip"></p>'+
  '<div class="nrow"><span class="sub">Listen to each spot</span><div class="ngbtn" id="nx10Play" role="group" aria-label="Strum the same chord at each spot">'+NX10_ORDER.map(k=>'<button type="button" class="btn s'+(k===NX10.spot?' on':'')+'" data-k="'+k+'">▶ '+NX10_NAME[k]+'</button>').join('')+'</div></div>'+
  '<div class="nsmsg" id="nx10Msg" role="status" aria-live="polite">Tap ▶ on each spot. It is the same open E minor strum every time. Listen for how warm or bright it sounds.</div>'+
  '<div class="foot"><span class="sub">Your strumming hand picks the tone as much as your pick attack does.</span><button class="btn p" type="button" id="nx10ToQuiz">✅ Take the quiz of ten →</button></div>'+
 '</div>';nx10Mark()}
function nx10QuizGen(){return nsShuffle([
 twQ('Strumming near the bridge sounds…','brighter and thinner',['warmer and rounder','exactly the same','lower in pitch'],'Near the bridge the strings are tighter: more treble, more bite, a thinner tone.'),
 twQ('Strumming over the sound hole sounds…','warmer and rounder',['brighter and thinner','higher in pitch','the same as the bridge'],'Over the sound hole the strings move most: more low body and a warm, round tone.'),
 twQ('Which spot gives the most balanced tone?','Between the hole and the bridge',['Right on the bridge','Right over the sound hole','On the 12th fret'],'The middle gives a balance of warm body and bright attack.'),
 twQ('You strum the same chord in three spots. What changes?','The tone, not the notes',['The chords change','The tuning changes','The tempo changes'],'The notes stay E, G and B. Only the tone changes with the spot.'),
 twQ('A bright, cutting strum for a rock chorus needs which spot?','Near the bridge',['Over the sound hole','As far from the bridge as you can','Between the hole and the bridge'],'Near the bridge gives the brightest, most cutting tone.'),
 twQ('A warm, soft strum for a gentle ballad needs which spot?','Near the sound hole',['Right on the bridge','The middle only','The pickups'],'Over the sound hole gives the warmest, roundest tone.'),
 twQ('Why does the strumming spot change the tone?','The strings move differently near the bridge',['The guitar changes key','The frets move','The chord notes change'],'Near the bridge the strings barely move and the high overtones stand out; over the hole the low body is stronger.'),
 twQ('Which hand chooses where you strum?','The strumming hand',['The fretting hand','The tuning hand','Neither — it is fixed'],'The strumming hand moves between the sound hole and the bridge.'),
 twQ('Near the bridge the strings feel…','tighter and brighter',['looser and warmer','the same as over the hole','lower in pitch'],'The strings are tighter near the bridge, so the tone gets brighter.'),
 twQ('In a quiet verse you want warm; in the chorus you want bright. What do you do?','Move your strumming hand toward the bridge',['Retune the guitar','Change chords','Move your hand toward the sound hole'],'Slide the strumming hand from the hole toward the bridge to go from warm to bright.')])}

/* ── n9 Pluck a Chord (drill lesson, quiz) ── */
function n9QuizGen(){return nsShuffle([
 twQ('A chord played one note at a time is called a…','plucked chord (arpeggio)',['strum','barre','power chord'],'A plucked chord, or arpeggio, plays the notes of a chord one at a time.'),
 twQ('How does a strum differ from a pluck?','A strum plays the notes together; a pluck plays them one at a time',['A strum plays one note; a pluck plays many','They are the same','A pluck only works on open strings'],'A strum sweeps the strings together. A pluck picks them one by one.'),
 twQ('In fingerstyle plucking, the thumb usually plays…','the low strings',['the high strings only','a slide','the frets'],'The thumb takes the low strings (6, 5 and 4) and the fingers take the high strings.'),
 twQ('In the finger names p i m a, what is "a"?','The ring finger',['The thumb','The index finger','The middle finger'],'p = thumb, i = index, m = middle, a = ring finger.'),
 twQ('A steady plucking pattern means…','the notes come in even time',['the notes get faster and faster','each note is a different length','you stop between notes'],'Steady means even time between notes, like a clock.'),
 twQ('You hold a G chord (frets 3-2-0-0-0-3) and pluck the strings 6 to 1. Which notes come out, low to high?','G B D G B G',['G D G B D G','G B E G B E','G A D G B E'],'String 6 = G, 5 = B, 4 = D, 3 = G, 2 = B, 1 = G.'),
 twQ('Which three notes make a G major chord?','G, B and D',['G, B and E','G, A and D','G, D and F#'],'G major is G (1), B (3) and D (5).'),
 twQ('You pluck strings 6-5-4-3-2-1 while holding an E minor shape. What do you hear?','The notes of E minor one at a time',['Six different chords','Only the root note','A single strummed chord'],'You hear E, B, E, G, B, E one at a time: the E minor chord broken into notes.'),
 twQ('How do you keep your plucking pattern steady?','Count the beat and pluck one note per count',['Pluck as fast as you can','Hold the pick hard and strum','Stop after each note'],'Counting the beat keeps the notes even.'),
 twQ('What does plucking a chord let you hear that a full strum hides?','Each note of the chord clearly',['A different key','A lower tuning','Nothing — they are the same'],'A pluck lays out the notes of the chord one by one, so you hear each voice.')])}

if(typeof window!=='undefined'){
 window.__gtdNextJam={state:TW,play:twPlay,stop:twStop,tap:twTap,chords:TW_CH,gen:twQuizGen};
 window.__gtdNextPick={state:NX7,play:nx7Play,gen:nx7QuizGen};
 window.__gtdNextOpenD={state:NX8,play:nx8Play,gen:nx8QuizGen,tune:()=>TUNE.opend};
 window.__gtdNextStrum={state:NX10,play:nx10Play,gen:nx10QuizGen};
}
