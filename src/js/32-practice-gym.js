/* ═════ RHYTHM & EAR GYM ═════ */
const GYM_PATS=[
{id:'eighths',n:'Straight eighths',g:'xxxxxxxx',tip:'Down on the numbers, up on the “&”. Every slot sounds.'},
{id:'quarters',n:'Quarter-note downs',g:'x-x-x-x-',tip:'Four steady downstrokes. Easy to play, easy to rush — stay on the click.'},
{id:'folk',n:'Folk strum',g:'x-xx-xxx',tip:'D · D U · · U D U. The arm never stops; it just misses the strings on the empty slots.'},
{id:'gallop',n:'Gallop',g:'x-xxx-xx',tip:'A quarter then two eighths, twice per bar: the punk and metal gallop.'},
{id:'upbeats',n:'Upbeats only',g:'-x-x-x-x',tip:'Only the “&”s — the punk lurch. Keep the arm going down on the empty beats.'}];
const GYM_IVS=[
{s:1,n:'minor 2nd',a:'Jaws'},{s:2,n:'major 2nd',a:'Do-Re-Mi (Do to Re)'},{s:3,n:'minor 3rd',a:'Greensleeves'},
{s:4,n:'major 3rd',a:'When the Saints Go Marching In'},{s:5,n:'perfect 4th',a:'Here Comes the Bride'},
{s:6,n:'tritone',a:'The Simpsons theme'},{s:7,n:'perfect 5th',a:'Twinkle, Twinkle (the first leap)'},
{s:8,n:'minor 6th',a:''},{s:9,n:'major 6th',a:'My Bonnie Lies over the Ocean'},
{s:10,n:'minor 7th',a:'Somewhere (West Side Story)'},{s:11,n:'major 7th',a:''},{s:12,n:'octave',a:'Somewhere Over the Rainbow'}];
const GYM_LV={1:[5,7,12],2:[3,4,5,7,12],3:[1,2,3,4,5,6,7,8,9,10,11,12]};
const GYM_NECK={5:'Same fret on the next string up (one fret higher when crossing G to B).',7:'Next string up, two frets higher (three when crossing G to B).',12:'Two strings up, two frets higher (three if you cross G to B).'};
const GYM_CHD=[
{id:'maj',n:'major',iv:[0,4,7],d:'1 3 5 — bright and stable.'},
{id:'min',n:'minor',iv:[0,3,7],d:'1 b3 5 — darker; the flat 3rd is the whole difference.'},
{id:'dim',n:'diminished',iv:[0,3,6],d:'1 b3 b5 — two stacked minor 3rds; tense and unstable.'},
{id:'aug',n:'augmented',iv:[0,4,8],d:'1 3 #5 — two stacked major 3rds; floating and unresolved.'},
{id:'maj7',n:'major 7th',iv:[0,4,7,11],d:'1 3 5 7 — lush and dreamy.'},
{id:'min7',n:'minor 7th',iv:[0,3,7,10],d:'1 b3 5 b7 — smooth and mellow.'},
{id:'dom7',n:'dominant 7th',iv:[0,4,7,10],d:'1 3 5 b7 — tense; it wants to resolve to the chord a fifth below.'}];
const GYM_CLV={1:['maj','min'],2:['maj','min','dim','aug'],3:['maj','min','dim','aug','maj7','min7','dom7']};
const GYM_PRG=[
{id:'p1',n:'I–IV–V–I',d:[0,3,4,0],m:'M',l:1},{id:'p2',n:'I–V–vi–IV',d:[0,4,5,3],m:'M',l:1},{id:'p3',n:'I–vi–IV–V',d:[0,5,3,4],m:'M',l:1},
{id:'p4',n:'ii–V–I',d:[1,4,0],m:'M',l:2},{id:'p5',n:'vi–IV–I–V',d:[5,3,0,4],m:'M',l:2},
{id:'p6',n:'i–VII–VI–VII',d:[0,6,5,6],m:'m',l:3},{id:'p7',n:'i–iv–v–i',d:[0,3,4,0],m:'m',l:3},{id:'p8',n:'i–VI–III–VII',d:[0,5,2,6],m:'m',l:3}];
const GYM_SC={M:[0,2,4,5,7,9,11],m:[0,2,3,5,7,8,10]};
const GYM_ELAB={int:['1 · 4th 5th 8ve','2 · + 3rds','3 · all 12'],chd:['1 · major / minor','2 · + dim / aug','3 · + 7ths'],prg:['1 · three loops','2 · + ii–V–I','3 · + minor keys']};
const GYM={tab:'rhy',pat:'eighths',bpm:80,bars:4,lat:+S.get('gymlat',0)||0,run:false,lis:false,t0:0,eighth:.375,targets:[],extra:0,bus:null,raf:0,end:0,best:S.get('gymbest',{}),
input:'tap',hpMode:'auto',out:{kind:'unknown',label:''},testing:false,
et:'int',lvl:1,mode:'mel',hint:false,q:null,stat:{int:{sc:0,tot:0,streak:0},chd:{sc:0,tot:0,streak:0},prg:{sc:0,tot:0,streak:0}}};
/* Accuracy and streaks survive a reload: one saved object, keyed by ear type. */
(function(){const raw=S.get('gymstat',{});if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
['int','chd','prg'].forEach(k=>{const v=raw[k];if(!v||typeof v!=='object')return;const st=GYM.stat[k];
st.sc=Math.max(0,Math.round(+v.sc)||0);st.tot=Math.max(st.sc,Math.round(+v.tot)||0);st.streak=Math.max(0,Math.round(+v.streak)||0)})})();
const STR={on:false,raf:0,avg:0,prev:0,last:-9,n:0,buf:null,sens:5,cb:null};
const gymPat=()=>GYM_PATS.find(p=>p.id===GYM.pat)||GYM_PATS[0];
function gymGrid(){const p=gymPat(),L=['1','&','2','&','3','&','4','&'];let h='';
for(let b=0;b<GYM.bars;b++){h+='<div class="grow"><b>'+(b+1)+'</b>';
for(let i=0;i<8;i++){const on=p.g[i]==='x';h+='<i class="gc'+(on?' x':'')+'"><u>'+L[i]+'</u><span>'+(on?(i%2?'▲':'▼'):'·')+'</span></i>'}h+='</div>'}
$('gGrid').innerHTML=h;$('gTip').textContent=p.tip;
const b=GYM.best[GYM.pat];$('gBest').textContent=b?'Best on this pattern: '+b+'%':'No score yet on this pattern.'}
/* ── mic strum detection: short-window energy onset against a slow running average ── */
/* ── click routing: is the player on headphones? (labels only exist once mic permission is granted) ── */
function gymHp(){return GYM.hpMode==='on'||(GYM.hpMode==='auto'&&GYM.out.kind==='headphones')}
function gymHpInfo(){const el=$('gHpInfo');if(!el)return;const o=GYM.out,m=GYM.hpMode,nm=o.label.replace(/^default\s*-\s*/i,'');let t;
if(m==='on')t='Click is audible (set manually). Use headphones — on speakers the mic would hear the click as a strum.';
else if(m==='off')t='Click is silent (set manually). Follow the flashing dots and the highlighted grid.';
else if(o.kind==='headphones')t='Detected headphones ('+nm+'): the click is audible.';
else if(o.kind==='speakers')t='Detected speakers ('+nm+'): the click stays silent so the mic cannot hear it. Follow the flashing dots.';
else t=o.label?'Could not tell what “'+nm+'” is, so the click stays silent. Choose “Audible” if you are on headphones.':'Output is detected once the mic is allowed — press 🎤 Test mic. Until then the click stays silent in mic mode.';
el.textContent=t}
async function gymDetectOutput(){let out={kind:'unknown',label:''};
try{const ds=await navigator.mediaDevices.enumerateDevices(),outs=ds.filter(d=>d.kind==='audiooutput'),def=outs.find(d=>d.deviceId==='default')||outs[0];
if(def&&def.label){const l=def.label,H=/head(phone|set)|earbud|earphone|airpod|\bbuds\b|beats|bose|jabra/i.test(l),Sp=/speaker|built-in|internal|monitor|hdmi|display/i.test(l);
out={kind:H&&!Sp?'headphones':Sp&&!H?'speakers':'unknown',label:l}}}catch(e){}
GYM.out=out;gymHpInfo();return out}
async function strumOn(){
if(STR.on)return true;
try{await micGet('gym')}catch(x){MIC.users.delete('gym');
$('gStat').textContent='🎤 '+(x&&x.message==='insecure'?'Mic needs HTTPS or localhost — switch back to Tap.':x&&x.name==='NotAllowedError'?'Mic blocked — allow access, or use Tap.':micErrText(x));return false}
STR.on=true;STR.avg=0;STR.prev=0;STR.n=0;STR.last=-9;STR.buf=new Float32Array(MIC.an.fftSize);cancelAnimationFrame(STR.raf);strumLoop();await gymDetectOutput();return true}
function strumOff(){if(!STR.on)return;STR.on=false;cancelAnimationFrame(STR.raf);micPut('gym');const m=$('gMeterFill');if(m)m.style.width='0%'}
function strumLoop(){if(!STR.on)return;
if(MIC.on&&MIC.an&&AC){MIC.an.getFloatTimeDomainData(STR.buf);const b=STR.buf,N=b.length,W=Math.max(8,Math.min(N,Math.floor(AC.sampleRate*.012)));
let s=0;for(let i=N-W;i<N;i++)s+=b[i]*b[i];const rms=Math.sqrt(s/W);
const ratio=3.4-STR.sens*.22,floor=.016-STR.sens*.0014,thr=Math.max(floor,STR.avg*ratio),now=AC.currentTime;
STR.n++;
if(STR.n>8&&rms>thr&&rms>STR.prev*1.2&&now-STR.last>.11){STR.last=now;
if(GYM.run)gymTapAt(now-.015-(AC.baseLatency||0)-micLag(),'mic');
if(STR.cb)STR.cb(now-.015-(AC.baseLatency||0)-micLag());
if(GYM.testing){const p=$('gPad');p.className='gpad hit';setTimeout(()=>{p.className='gpad'},110)}}
STR.avg+=(Math.min(rms,STR.avg*2+.002)-STR.avg)*(STR.n<4?1:.04);STR.prev=rms;
const m=$('gMeterFill');if(m)m.style.width=cl(rms/Math.max(thr,.001)*50,0,100)+'%'}
STR.raf=requestAnimationFrame(strumLoop)}
function gymStop(){GYM.run=false;GYM.lis=false;cancelAnimationFrame(GYM.raf);clearTimeout(GYM.end);
if(GYM.bus){try{GYM.bus.disconnect()}catch(e){}GYM.bus=null}
if(!GYM.testing)strumOff();
const s=$('gStart');s.textContent='▶ Start';s.classList.add('p');s.classList.remove('d');$('gListen').disabled=false;
document.querySelectorAll('#gGrid .gc.cur').forEach(c=>c.classList.remove('cur'));
document.querySelectorAll('#gBeat i').forEach(d=>d.classList.remove('on'))}
function gymSchedule(listen){const c=audio(),beat=60/GYM.bpm,e=beat/2,p=gymPat(),bars=listen?2:GYM.bars,start=c.currentTime+.25,t0=start+4*beat;
const clicks=listen||GYM.input==='tap'||gymHp();
GYM.bus=c.createGain();GYM.bus.connect(SB);
if(clicks)for(let k=0;k<4;k++)blip(k===0?1568:1046,start+k*beat,.06,.4,'square',GYM.bus);
GYM.t0=t0;GYM.eighth=e;GYM.targets=[];GYM.extra=0;
for(let b=0;b<bars;b++)for(let i=0;i<8;i++){const t=t0+(b*8+i)*e;
if(clicks&&i%2===0)blip(i===0?1568:1046,t,.05,.3,'square',GYM.bus);
if(p.g[i]==='x'){if(listen)blip(196,t,.16,.5,'triangle',GYM.bus);GYM.targets.push({t:t,hit:false,off:0,i:b*8+i})}}
return t0+bars*8*e}
async function gymBegin(listen){if(MT.on)mstop();gymStop();gymGrid();
if(!listen&&GYM.input==='mic'&&!(await strumOn()))return;
const end=gymSchedule(listen);
GYM.run=!listen;GYM.lis=listen;const s=$('gStart');s.textContent='⏹ Stop';s.classList.remove('p');s.classList.add('d');$('gListen').disabled=true;
if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
GYM.end=setTimeout(listen?gymStop:gymFinish,Math.max(50,(end-AC.currentTime)*1000+350));gymLoop()}
function gymLoop(){if(!GYM.run&&!GYM.lis)return;const now=AC.currentTime,beat=60/GYM.bpm,pos=(now-GYM.t0)/GYM.eighth,cells=document.querySelectorAll('#gGrid .gc');
cells.forEach(c=>c.classList.remove('cur'));
if(pos<0)$('gStat').textContent='Count in… '+cl(Math.floor((now-(GYM.t0-4*beat))/beat)+1,1,4)+(GYM.run&&GYM.input==='mic'&&!gymHp()?'  — silent click: follow the flashing dots':'');
else{const i=Math.floor(pos);if(cells[i])cells[i].classList.add('cur');if(GYM.lis)$('gStat').textContent='Listen — bar '+(Math.floor(i/8)+1)}
const dots=document.querySelectorAll('#gBeat i'),el=now-(GYM.t0-4*beat),bi=Math.floor(el/beat),ph=el-bi*beat;
dots.forEach((d,k)=>{d.className=(k===0?'acc ':'')+((bi>=0&&k===((bi%4)+4)%4&&ph<.16)?'on':'')});
GYM.raf=requestAnimationFrame(gymLoop)}
function gymTapKey(){if(AC)gymTapAt(AC.currentTime-(AC.outputLatency||AC.baseLatency||0),'tap')}
function gymTapAt(at,src){if(!GYM.run||!AC)return;
const now=at-GYM.lat/1000;
if(now<GYM.t0-.2)return;
let best=null,bd=9;GYM.targets.forEach(t=>{if(t.hit)return;const d=now-t.t;if(Math.abs(d)<Math.abs(bd)&&Math.abs(d)<=.17){best=t;bd=d}});
const pad=$('gPad'),cells=document.querySelectorAll('#gGrid .gc'),tag=src==='mic'?'🎤 ':'';
if(src==='tap'&&GYM.input==='tap')blip(660,AC.currentTime,.04,.18,'sine',GYM.bus);
if(best){best.hit=true;best.off=bd;const ms=Math.round(bd*1000),perf=Math.abs(bd)<=.05;
if(cells[best.i])cells[best.i].classList.add(perf?'perf':'good');
$('gStat').textContent=tag+(perf?'✓ ':'• ')+(ms>0?ms+' ms late':ms<0?-ms+' ms early':'dead on');pad.className='gpad hit'}
else{GYM.extra++;$('gStat').textContent=tag+'✘ extra hit — that slot is a rest';pad.className='gpad bad'}
setTimeout(()=>{pad.className='gpad'},110)}
function gymFinish(){const T=GYM.targets,hits=T.filter(t=>t.hit),perf=hits.filter(t=>Math.abs(t.off)<=.05).length;
const score=cl(Math.round((perf+(hits.length-perf)*.7)/T.length*100-GYM.extra*3),0,100);
const avg=hits.length?Math.round(hits.reduce((a,t)=>a+t.off,0)/hits.length*1000):0;
const avgAbs=hits.length?Math.round(hits.reduce((a,t)=>a+Math.abs(t.off),0)/hits.length*1000):0;
takeResult('gym',{pattern:GYM.pat,bpm:GYM.bpm,input:GYM.input,score,accuracy:T.length?Math.round(hits.length/T.length*100):0,hits:hits.length,targets:T.length,perfect:perf,extra:GYM.extra,avgAbsMs:avgAbs,biasMs:avg});
const cells=document.querySelectorAll('#gGrid .gc');T.forEach(t=>{if(!t.hit&&cells[t.i])cells[t.i].classList.add('miss')});
gymStop();
const xp=score>=50?earn('gym',Math.round(score/10)):0;
if(!GYM.best[GYM.pat]||score>GYM.best[GYM.pat]){GYM.best[GYM.pat]=score;S.set('gymbest',GYM.best)}
saveP();prof();score>=70?good():bad();if(score>=90)conf($('gconf'));
const tip=score>=90?'Locked in.':score>=70?'Solid — push the tempo up 5 BPM.':'Drop the tempo 10 BPM and listen first.';
const bias=Math.abs(avg)>=20?' You average '+Math.abs(avg)+' ms '+(avg>0?'late':'early')+(Math.abs(avg)>=35?' — if that happens every time, set the latency offset to '+(-avg)+' ms.':'.'):'';
const miss=GYM.input==='mic'&&!hits.length?'<br>No strums were heard — raise the mic sensitivity or use 🎤 Test mic first.':'';
$('gStat').innerHTML='<b>Score '+score+'%</b> · '+hits.length+'/'+T.length+' hits · '+perf+' perfect · '+GYM.extra+' extra hit'+(GYM.extra===1?'':'s')+(xp?' · +'+xp+' XP':'')+'<br>'+tip+bias+miss;
$('gBest').textContent='Best on this pattern: '+GYM.best[GYM.pat]+'%'}
/* ── ear drills: intervals, chord quality, progressions ── */
const gymRand=n=>Math.floor(Math.random()*n);
function gymShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=gymRand(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function gymPool(){const l=GYM.lvl;
if(GYM.et==='int')return GYM_LV[l].map(s=>{const x=GYM_IVS.find(y=>y.s===s);return{id:String(s),n:x.n,a:x.a}});
if(GYM.et==='chd')return GYM_CLV[l].map(id=>({id:id,n:GYM_CHD.find(x=>x.id===id).n}));
return GYM_PRG.filter(p=>p.l<=l).map(p=>({id:p.id,n:p.n}))}
function gymTriad(deg,m){const sc=GYM_SC[m],g=k=>sc[k%7]+12*Math.floor(k/7);return[g(deg),g(deg+2),g(deg+4)]}
function gymChordName(deg,m,key){const t=gymTriad(deg,m),q=t[1]-t[0]===4?'':t[2]-t[0]===6?'dim':'m';
return spellIn((key+t[0])%12,key%12,m==='M'?'major':'aeolian')+q}
function earDraw(){const q=GYM.q,t=GYM.et;let pool=gymPool();
if(t==='prg'){pool=q?q.opts.map(id=>pool.find(x=>x.id===id)).filter(Boolean):[]}
$('gAns').innerHTML=pool.map(x=>'<button class="opt" data-id="'+x.id+'"><span>'+x.n+(GYM.hint&&x.a?' <small>'+x.a+'</small>':'')+'</span></button>').join('');
const st=GYM.stat[t];$('gSc').textContent=st.tot?st.sc+' / '+st.tot+' correct · streak '+st.streak:'Press New to start.'}
/* Which level the player is ready for: the intro lesson for that ear unlocks level 2, the advanced
   one unlocks level 3. Read straight from mastery, so the marker follows progress with no new state. */
const GYMREADY={int:['c4','a1'],chd:['c1','i5'],prg:['c5','a3']};
function gymReady(et){const r=GYMREADY[et]||[];return 1+(r[0]&&mastered.has(r[0])?1:0)+(r[1]&&mastered.has(r[1])?1:0)}
/* One draw for the level control: .on is the level being drilled, .rdy the one mastery has unlocked,
   and the caption spells that level out beside the word “Level”. */
function gymLevelDraw(){const n=gymReady(GYM.et);
 [...$('gLvl').children].forEach((b,i)=>{b.classList.toggle('on',i+1===GYM.lvl);b.classList.toggle('rdy',n>1&&i+1===n)});
 const el=$('gLvlNow');if(el)el.textContent=n>1?'· ready for level '+n:''}
function earLabels(){const t=GYM.et;[...$('gLvl').children].forEach((b,i)=>{b.textContent=GYM_ELAB[t][i]});
$('gModeBox').hidden=t==='prg';$('gHintBox').hidden=t!=='int';
const mb=$('gMode').children;mb[0].textContent=t==='chd'?'Arpeggio':'Melodic';mb[1].textContent=t==='chd'?'Block':'Harmonic';gymLevelDraw()}
/* Open the ear drills on one type and drop any half-answered question. The lesson pill and the
   ear-type buttons both come through here, so the two cannot drift apart. */
function earOpen(et,ready){GYM.et=et in EARNAME?et:'int';if(ready)GYM.lvl=gymReady(GYM.et);GYM.q=null;
 [...$('gEType').children].forEach(b=>b.classList.toggle('on',b.dataset.t===GYM.et));
 earLabels();earDraw();$('gFb').className='fb';
 $('gNext').textContent='▶ New '+(GYM.et==='int'?'interval':GYM.et==='chd'?'chord':'progression')}
function gymTab(name){GYM.tab=name;GYM.testing=false;gymStop();$('gTest').classList.remove('d');
 [...$('gtabs').children].forEach(b=>b.classList.toggle('on',b.dataset.g===name));
 $('gRhy').hidden=name!=='rhy';$('gEar').hidden=name!=='ear'}
function earPlay(){const q=GYM.q;if(!q)return;const c=audio(),t=c.currentTime+.05;
if(GYM.et==='int'){const s=+q.id;pluck(q.root,t,.9);pluck(q.root+s,GYM.mode==='har'?t:t+.75,.9)}
else if(GYM.et==='chd'){const ch=GYM_CHD.find(x=>x.id===q.id);ch.iv.forEach((x,i)=>pluck(q.root+x,t+i*(GYM.mode==='har'?.03:.22),.85))}
else{const p=GYM_PRG.find(x=>x.id===q.id);p.d.forEach((deg,i)=>{const tt=t+i*1.2,tr=gymTriad(deg,p.m);
pluck(q.key+tr[0]-12,tt,.8);tr.forEach((x,k)=>pluck(q.key+x,tt+.02*(k+1),.7))})}}
function earNew(){const pool=gymPool(),p=pool[gymRand(pool.length)];let q;
if(GYM.et==='int')q={id:p.id,root:52+gymRand(13),done:false};
else if(GYM.et==='chd')q={id:p.id,root:48+gymRand(12),done:false};
else{const others=gymShuffle(pool.filter(x=>x.id!==p.id)).slice(0,3).map(x=>x.id);let key;do{key=52+gymRand(12)}while(GYM_PRG.find(x=>x.id===p.id).m==='m'&&[1,3,8].indexOf(key%12)>=0);/* skip Db/Eb/Ab minor: they need double flats */
q={id:p.id,key:key,done:false,opts:gymShuffle(others.concat(p.id))}}
GYM.q=q;earDraw();const f=$('gFb');f.className='fb';f.innerHTML='';$('gNext').textContent='🔁 New '+(GYM.et==='int'?'interval':GYM.et==='chd'?'chord':'progression');earPlay()}
function earAns(id){const q=GYM.q;if(!q||q.done)return;q.done=true;const ok=id===q.id,st=GYM.stat[GYM.et];st.tot++;
/* Ear drills feed Today: a miss is due now, and getting it right later schedules it out again. */
const ref=GYM.et+':'+q.id;
let xp=0;if(ok){st.sc++;st.streak++;good();xp=earn('ear',2);rqPass('ear',ref);saveP();prof()}else{st.streak=0;bad();rqMiss('ear',ref)}
S.set('gymstat',GYM.stat);
document.querySelectorAll('#gAns .opt').forEach(b=>{b.disabled=true;if(b.dataset.id===q.id)b.classList.add('right');else if(b.dataset.id===id)b.classList.add('wrong')});
let name,info;
if(GYM.et==='int'){const iv=GYM_IVS.find(x=>x.s===+q.id);name=iv.n;
info=iv.n+' = '+iv.s+' semitone'+(iv.s>1?'s':'')+'.'+(iv.a?' Anchor: '+iv.a+'.':' No common anchor — hear it as one semitone from the '+(iv.s===8?'perfect 5th':'octave')+'.')+(GYM_NECK[iv.s]?'<br>On the neck: '+GYM_NECK[iv.s]:'')}
else if(GYM.et==='chd'){const ch=GYM_CHD.find(x=>x.id===q.id);name=ch.n;
info=spellIn(q.root%12,q.root%12,'major')+' '+ch.n+': '+ch.d}
else{const p=GYM_PRG.find(x=>x.id===q.id);name=p.n;
info=p.n+' in '+spellIn(q.key%12,q.key%12,'major')+(p.m==='M'?' major':' minor')+' = '+p.d.map(d=>gymChordName(d,p.m,q.key)).join(' – ')+'.'}
const f=$('gFb');f.className='fb on '+(ok?'good':'bad');
f.innerHTML='<b>'+(ok?'✅ Correct':'✘ It was '+(/^[aeiou]/.test(name)?'an ':'a ')+name)+'</b>'+info+(xp?'<br>+'+xp+' XP':'');
$('gSc').textContent=st.sc+' / '+st.tot+' correct · streak '+st.streak;setTimeout(earPlay,900)}
const CR={on:false,motif:[],idx:0};
const CRST=stable(260,true);
function crStop(){CR.on=false;micPut('cr');CRST.reset()}
async function crStart(){
 if(CR.on){crStop();return}
 try{await micGet('cr')}catch(x){MIC.users.delete('cr');toast('Mic unavailable','warn');return}
 const scale=[0,2,4,5,7,9,11];
 const root=st.key+60;
 const len=3+Math.floor(Math.random()*2);
 CR.motif=[];for(let i=0;i<len;i++)CR.motif.push(root+scale[Math.floor(Math.random()*scale.length)]);
 CR.idx=0;
 stopPlucks();
 const t0=audio().currentTime+.1;
 CR.motif.forEach((m,i)=>pluck(m,t0+i*.35,.9));
 setTimeout(()=>{CR.on=true;CRST.reset();toast('🎤 Play it back!','ok')},Math.max(50,(t0+CR.motif.length*.35-AC.currentTime)*1000+200))}
function crFeed(r,n){
 if(!CR.on)return;
 const e=CRST.feed(r,n);if(!e)return;
 const target=CR.motif[CR.idx];
 if(e.pc===target%12){CR.idx++;CRST.reset();
  if(CR.idx>=CR.motif.length){CR.on=false;micPut('cr');good();toast('🎤 Nailed it!','ok');conf($('gconf'))}
 }else{CR.on=false;micPut('cr');bad();toast('✘ Expected '+mname(target),'warn')}}

function gymInit(){
['gBpm','gLat','gSens'].forEach(i=>fillRange($(i)));
$('gLat').value=GYM.lat;$('gLatV').textContent=GYM.lat+' ms';$('gGearNow').textContent='latency '+GYM.lat+' ms';
$('gPat').innerHTML=GYM_PATS.map(p=>'<option value="'+p.id+'">'+p.n+'</option>').join('');
gymGrid();earLabels();earDraw();
$('gtabs').onclick=e=>{const b=e.target.closest('button');if(b)gymTab(b.dataset.g)};
$('gPat').onchange=()=>{GYM.pat=$('gPat').value;gymStop();gymGrid()};
$('gBpm').oninput=()=>{GYM.bpm=+$('gBpm').value;$('gBpmV').textContent=GYM.bpm+' BPM';fillRange($('gBpm'));if(GYM.run||GYM.lis)gymStop()};
$('gBars').onchange=()=>{GYM.bars=+$('gBars').value;gymStop();gymGrid()};
$('gLat').oninput=()=>{GYM.lat=+$('gLat').value;$('gLatV').textContent=GYM.lat+' ms';$('gGearNow').textContent='latency '+GYM.lat+' ms';S.set('gymlat',GYM.lat);fillRange($('gLat'))};
$('gIn').onclick=e=>{const b=e.target.closest('button');if(!b)return;GYM.input=b.dataset.i;gymStop();GYM.testing=false;strumOff();$('gTest').classList.remove('d');
[...$('gIn').children].forEach(x=>x.classList.toggle('on',x===b));$('gMicBox').hidden=GYM.input!=='mic';gymHpInfo()};
$('gHpMode').onchange=()=>{GYM.hpMode=$('gHpMode').value;gymHpInfo()};
gymHpInfo();
if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener('devicechange',()=>{if(STR.on)gymDetectOutput()});
$('gSens').oninput=()=>{STR.sens=+$('gSens').value;$('gSensV').textContent=STR.sens;fillRange($('gSens'))};
$('gTest').onclick=async()=>{if(GYM.testing){GYM.testing=false;$('gTest').classList.remove('d');$('gTest').textContent='🎤 Test mic';if(!GYM.run)strumOff();return}
if(GYM.run||GYM.lis)gymStop();if(!(await strumOn()))return;GYM.testing=true;$('gTest').classList.add('d');$('gTest').textContent='⏹ Stop test';
$('gStat').textContent='Listening — strum a chord. The pad flashes on every strum it hears.'};
$('gStart').onclick=()=>{if(GYM.run||GYM.lis){gymStop();return}if(GYM.testing){GYM.testing=false;$('gTest').classList.remove('d');$('gTest').textContent='🎤 Test mic'}gymBegin(false)};
$('gListen').onclick=()=>gymBegin(true);
$('gPad').addEventListener('pointerdown',e=>{e.preventDefault();gymTapKey()});
$('gEType').onclick=e=>{const b=e.target.closest('button');if(b)earOpen(b.dataset.t)};
$('gLvl').onclick=e=>{const b=e.target.closest('button');if(!b)return;GYM.lvl=+b.dataset.l;GYM.q=null;gymLevelDraw();earDraw();$('gFb').className='fb'};
$('gMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;GYM.mode=b.dataset.m;[...$('gMode').children].forEach(x=>x.classList.toggle('on',x===b))};
$('gHint').onchange=()=>{GYM.hint=$('gHint').checked;const q=GYM.q,d=q&&q.done;earDraw();if(d)document.querySelectorAll('#gAns .opt').forEach(b=>{b.disabled=true;if(b.dataset.id===q.id)b.classList.add('right')})};
$('gNext').onclick=earNew;$('gPlay').onclick=()=>{if(!GYM.q)earNew();else earPlay()};
$('gCR').onclick=crStart;
$('gAns').onclick=e=>{const b=e.target.closest('.opt');if(b&&!b.disabled)earAns(b.dataset.id)}}

document.addEventListener('keydown',e=>{const a=document.activeElement||document.body,ty=/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName);
/* While the Studio Mode modal is open it owns the keyboard (Escape/Tab trap); don't let the
   page's shortcuts (metronome, highway lanes, replay, fretboard arrows, etc.) fire behind it. */
const studioModal=document.getElementById('studioModal');if(studioModal&&!studioModal.hidden)return;
/* fretboard: one tab stop per board, arrow keys walk the strings and frets, Enter/Space plays */
const dg=e.target&&e.target.closest?e.target.closest('.dg'):null;
if(dg&&!TOURST.on){
 if(e.key==='Enter'||e.key===' '||e.code==='Space'){e.preventDefault();dg.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 const svg=dg.ownerSVGElement;
 if(svg){
  const move=(s,f)=>{const nx=svg.querySelector('.dg[data-s="'+s+'"][data-f="'+f+'"]');if(!nx)return false;dg.setAttribute('tabindex','-1');nx.setAttribute('tabindex','0');nx.focus();return true};
  let ds=0,df=0;
  if(e.key==='ArrowRight')df=st.lefty?-1:1;else if(e.key==='ArrowLeft')df=st.lefty?1:-1;
  else if(e.key==='ArrowUp')ds=1;else if(e.key==='ArrowDown')ds=-1;
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();
   const row=[...svg.querySelectorAll('.dg[data-s="'+dg.dataset.s+'"]')].map(x=>+x.dataset.f);
   move(+dg.dataset.s,e.key==='Home'?Math.min(...row):Math.max(...row));return}
  if(ds||df){e.preventDefault();move(+dg.dataset.s+ds,+dg.dataset.f+df);return}
 }
 return
}
if(TOURST.on&&!ty){if(e.key==='Escape'){e.preventDefault();tourClose();return}
if(e.key==='ArrowRight'){e.preventDefault();TOURST.i>=TOUR.length-1?tourClose():tourGo(TOURST.i+1);return}
if(e.key==='ArrowLeft'){e.preventDefault();tourGo(TOURST.i-1);return}
if(e.code==='Space'){e.preventDefault();return}}
if(ty)return;
/* keyboard-first quiz answers: 1-4 pick the visible option */
if(LID&&PH==='prove'&&typeof QZ!=='undefined'&&!QZ.done&&!QZ.answered){
 const q=byId(LID).quiz[QZ.i];
 if(q&&(q.t==='mc'||q.t==='ear')&&/^[1-4]$/.test(e.key)){
  const btns=[...document.querySelectorAll('#qin .opt')];const idx=+e.key-1;
  if(btns[idx]){e.preventDefault();btns[idx].click();return}
 }
}
/* replay current demo / ear interval with R */
if(e.key==='r'||e.key==='R'){
 if(LID&&PH==='watch'){e.preventDefault();demoShow(DM.i,true);return}
 const gp=$('gPlay');const ge=$('gEar');
 if(gp&&ge&&!ge.hidden){e.preventDefault();gp.click();return}
}
if(/^[1-6]$/.test(e.key)){const r=$('highway').getBoundingClientRect();
if(r.top<innerHeight&&r.bottom>0){e.preventDefault();hwStrike(+e.key-1);return}}
if(GYM.run&&(e.code==='Space'||e.key==='f'||e.key==='j')){e.preventDefault();if(!e.repeat)gymTapKey();return}
if(e.code==='Space'&&a.tagName!=='BUTTON'){e.preventDefault();MT.on?mstop():mstart()}});
addEventListener('beforeunload',()=>{try{if(typeof ampStop==='function'&&typeof AMP!=='undefined'&&AMP.on)ampStop('stop')}catch(e){}micOff();clearInterval(MT.t);clearTimeout(DM.t);clearInterval(RUN.t);if(HW.url)URL.revokeObjectURL(HW.url);if(TAB.songUrl)URL.revokeObjectURL(TAB.songUrl);tabStop()});
function loop(n){mvis();rcTick(n);detect(n);coachTick(n);hwTick(n);tourPos();requestAnimationFrame(loop)}

// Unlock audio on first touch for iOS Safari
let audioUnlocked=false;
function unlockAudio(){
  if(audioUnlocked)return;
  audio();
  audioUnlocked=true;
  document.removeEventListener('touchstart',unlockAudio);
  document.removeEventListener('pointerdown',unlockAudio);
}
document.addEventListener('touchstart',unlockAudio,{once:true,passive:true});
document.addEventListener('pointerdown',unlockAudio,{once:true,passive:true});

