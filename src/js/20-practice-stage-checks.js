/* ═════ STAGE CHECKS — the soft gate and its boss ═════ */
/* Four stages, four optional checks. A check is a short highway run: sixteen notes, 75% clears
   it. One emblem per gate records HOW it was won — gold on the first attempt (First Cut), silver
   on the second (Second Take), bronze on the third (Ground Out). Failing three times opens the
   gate anyway with the bronze emblem: this is an honour, never a wall, and nothing is locked.
   An attempt is spent the moment it starts, so pausing, stopping or reloading cannot buy a
   cleaner run. A badge never upgrades — only the personal best printed beside it can rise. */
const GATES=[
{id:'s1',n:'Stage 1',t:'Tempo Keeper',sub:'Chords, power chords and holding time',rank:'Open Chords',bossType:'highway'},
{id:'s2',n:'Stage 2',t:'Bend Broker',sub:'Pentatonics, bends and phrasing',rank:'Barre Hand',bossType:'highway'},
{id:'s3',n:'Stage 3',t:'Position Pilot',sub:'Picking, arpeggios and the upper neck',rank:'Craft Ear',bossType:'rhythm'},
{id:'s4',n:'Stage 4',t:'The Long Run',sub:'Intermediate and advanced playing',rank:'Graduate',bossType:'ear'}
];
const RANKS=['Open Chords','Barre Hand','Craft Ear','Graduate'];
const TIERN={gold:'First Cut',silver:'Second Take',bronze:'Ground Out'};
const TIERL={gold:'Gold',silver:'Silver',bronze:'Bronze'};
const TIERM={gold:'🏅',silver:'🥈',bronze:'🥉'};
const BOSSRUN={src:'pent',spd:150,den:2,len:16};
const BOSSTABS={
s1:{bpm:112,a:'Victory lick · stage 1',desc:'A four-bar power-chord riff in E — the shape from stage 1, played as a victory lap. Earned by clearing the Tempo Keeper check.',tab:
'e|------------------------|------------------------|------------------------|------------------------|\n'+
'B|------------------------|------------------------|------------------------|------------------------|\n'+
'G|------------------------|------------------------|------------------------|------------------------|\n'+
'D|------------------------|------------------------|------------------------|------------------------|\n'+
'A|-2--2--2--2--5--5--5--5-|-2--2--2--2--7--7--7--7-|-2--2--2--2--5--5--5--5-|-2--2--2--2--2--2--2--2-|\n'+
'E|-0--0--0--0--3--3--3--3-|-0--0--0--0--5--5--5--5-|-0--0--0--0--3--3--3--3-|-0--0--0--0--0--0--0--0-'},
s2:{bpm:96,a:'Victory lick · stage 2',desc:'An A-minor pentatonic phrase at the 5th fret — the stage 2 positions, strung into four bars. Earned by clearing the Bend Broker check.',tab:
'e|------------------------|------------------------|------------------------|------------------------|\n'+
'B|------------------------|------------------------|------------------------|------------------------|\n'+
'G|-------------------7--5-|----------5--7--5-------|-------------------7--5-|----------5--7----------|\n'+
'D|-------------5--7-------|-7--5--------------7--5-|-------------5--7-------|-7--5-------------------|\n'+
'A|-------5--7-------------|-------7----------------|-------5--7-------------|-------7----------------|\n'+
'E|-5--8-------------------|------------------------|-5--8-------------------|------------------------|'},
s3:{bpm:120,a:'Victory lick · stage 3',desc:'A three-notes-per-string climb across the top strings — stage 3 picking, as a four-bar flourish. Earned by clearing the Position Pilot check.',tab:
'e|------------------------|-----------------5--7--8|------------------------|------------------------|\n'+
'B|-----------------5--6--8|-5--6--8-----------------|-----------------5--6--8|-5----------------------|\n'+
'G|-------5--7--8----------|------------------------|-------5--7--8----------|------------------------|\n'+
'D|-5--7-------------------|------------------------|-5--7-------------------|------------------------|\n'+
'A|------------------------|------------------------|------------------------|------------------------|\n'+
'E|------------------------|------------------------|------------------------|------------------------|'},
s4:{bpm:100,a:'Victory lick · stage 4',desc:'Four bars that walk the upper neck and land back home — the long run in miniature. Earned by clearing the Long Run check.',tab:
'e|------------------------|------------------------|------------------------|------------------------|\n'+
'B|-------------------8--7-|------------------------|-------------------8--7-|------------------------|\n'+
'G|-------------7--9-------|-7--9--7----------------|-------------7--9-------|-7--9--7----------------|\n'+
'D|-------7--9-------------|----------9--7----------|-------7--9-------------|----------9--7--5-------|\n'+
'A|-7--9-------------------|-----------------9--7---|-7--9-------------------|-----------------9--7---|\n'+
'E|------------------------|------------------------|------------------------|------------------------|'}
};
const BOSS_REWARDS={s1:{tone:'tubeCrunch',theme:'sunburst',toneName:'Tube Crunch',themeName:'Vintage Sunburst'},s2:{tone:'chorus80s',theme:'neon',toneName:'80s Chorus',themeName:'Neon Arcade'},s3:{tone:'fuzzDoom',theme:'crimson',toneName:'Fuzz Doom',themeName:'Tube Amp Crimson'},s4:{tone:'shimmer12',theme:'violet',toneName:'12-String Shimmer',themeName:'Dark Mystery Violet'}};
const BOSS_ROSTER=[
 {n:1,name:'Metronomed',img:'./boss-1.png',intro:'"You\'re about to be Metronomed Bi#$%"',quote:'"I\'ve been Guitared!"',defeat:'"I\'ve been Guitared!"',track:'Track 1'},
 {n:2,name:'Matt Riff',img:'./boss-2.png',intro:'"You\'re about to be Guitared and Feathered!"',quote:'"You play guitar? That\'s pretty gangster"',defeat:'"You play guitar? That\'s pretty gangster"',track:'Track 2'},
 {n:3,name:'Dr. Distortion',img:'./boss-3.png',intro:'"Lets make things Heavy!"',quote:'"Lets make things Heavy!"',defeat:'"Lets make things Heavy!"',track:'Track 3'},
 {n:4,name:'The Joker',img:'./boss-4.png',intro:'"Well, hello, beautiful... Wanna know how I got these Guitars? Defeat me, or I\'ll take yours!"',quote:'"Why so serious...? You actually beat me."',defeat:'"Why so serious...? You actually beat me."',gameover:'"Added to the collection."',track:'Track 4'},
 {n:5,name:'Overrider',img:'./boss-5.png',intro:'"All systems locked. Prepare to be overridden."',quote:'"Fatal error... Overrider has been Guitared!"',defeat:'"Fatal error... Overrider has been Guitared!"',track:'Track 5'}
];
function bossRoster(g){const i=GATES.indexOf(g);return BOSS_ROSTER[Math.max(0,Math.min(i,BOSS_ROSTER.length-1))]}
function bossImgFail(img){img.style.display='none';if(img.nextElementSibling)img.nextElementSibling.style.display='flex'}
window.bossImgFail=bossImgFail;/* inline onerror= handlers look the name up globally; this file lives in a closure */
function bossPortraitHTML(g){
 const b=bossRoster(g),badges='<div class="boss-badges"><span class="boss-badge gold">Gold · First Cut</span><span class="boss-badge silver">Silver · Second Take</span><span class="boss-badge bronze">Bronze · Ground Out</span></div>';
 const svg='<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="8" width="48" height="48" rx="6" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="26" r="4" fill="currentColor"/><circle cx="40" cy="26" r="4" fill="currentColor"/><path d="M20 42 Q32 50 44 42" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
 const trophyWall='<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" class="boss-trophy-wall"><rect width="220" height="120" fill="#05030a"/><g opacity=".35" stroke="#a855f7" stroke-width="1"><line x1="0" y1="30" x2="220" y2="30"/><line x1="0" y1="60" x2="220" y2="60"/><line x1="0" y1="90" x2="220" y2="90"/></g>'+
 '<g fill="none" stroke="#22c55e" stroke-width="2" filter="url(#gw)">' +
 '<path d="M20 20 L20 70 L28 78 L28 95"/><path d="M55 18 L55 68 L48 76 L48 95"/><path d="M90 22 L90 72 L98 80 L98 95"/><path d="M125 16 L125 66 L118 74 L118 95"/><path d="M160 20 L160 70 L168 78 L168 95"/><path d="M195 18 L195 68 L188 76 L188 95"/>' +
 '</g><g fill="#a855f7" opacity=".9"><ellipse cx="20" cy="18" rx="6" ry="3"/><ellipse cx="55" cy="16" rx="6" ry="3"/><ellipse cx="90" cy="20" rx="6" ry="3"/><ellipse cx="125" cy="14" rx="6" ry="3"/><ellipse cx="160" cy="18" rx="6" ry="3"/><ellipse cx="195" cy="16" rx="6" ry="3"/></g>'+
 '<g transform="translate(95,40)"><rect x="-18" y="-10" width="36" height="52" rx="8" fill="#12081f" stroke="#a855f7" stroke-width="2"/><circle cx="-6" cy="-2" r="3" fill="#22c55e"/><circle cx="6" cy="-2" r="3" fill="#22c55e"/><path d="M-8 12 Q0 20 8 12" stroke="#22c55e" stroke-width="2" fill="none"/></g>'+
 '<defs><filter id="gw"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>';
 const portraitFallback = b.n===4 ? trophyWall+'<span>'+esc(b.name)+'</span>' : svg+'<span>'+esc(b.name)+'</span>';
 return '<div class="boss-card boss-theme-'+b.n+'" id="bossCardWrap"><div class="boss-battle-banner">⚔ BOSS BATTLE ⚔</div>'+
 '<div class="boss-portrait-frame"><img src="'+b.img+'" alt="'+esc(b.name)+'" onerror="bossImgFail(this)">'+
 '<div class="boss-portrait-fallback">'+portraitFallback+'</div></div>'+
 '<div class="boss-lives" id="bossLives">'+bossLivesHTML()+'</div>'+
 '<div class="boss-name">'+esc(b.name)+'</div>'+
 '<div class="boss-title">'+esc(b.track)+' · Stage '+g.id.slice(1)+'</div>'+
 '<div class="boss-quote">'+esc(b.intro||b.quote)+'</div>'+
 badges+'</div>';
}
const BOSS={gates:{},tries:{},live:null,g:null,prev:null,result:null,prevTheme:null,lives:3,lost:false};
function bossLivesHTML(){return [0,1,2].map(i=>'<span class="guitar-life'+(i<BOSS.lives?'':' dim')+'">🎸</span>').join(' ')}
function bossUpdateLives(){const e=$('bossLives');if(e)e.innerHTML=bossLivesHTML();const h=$('bossLivesHUD');if(h){h.hidden=!BOSS.live;h.innerHTML=bossLivesHTML()}}
/* Two plain decisions, kept free of state so they can be read on their own. */
function bossRank(tries){return tries<=1?'gold':tries===2?'silver':'bronze'}
function bossPass(hits,judged){return judged>0&&Math.round(hits/judged*100)>=75}
function bossNum(v){const n=Math.round(+v);return Number.isFinite(n)?n:0}
function bossLoad(){
 let o=null;try{o=S.get('boss',null)}catch(e){}
 if(!o||typeof o!=='object')o={};
 const gs=(o.gates&&typeof o.gates==='object')?o.gates:{},tr=(o.tries&&typeof o.tries==='object')?o.tries:{};
 BOSS.gates={};BOSS.tries={};
 GATES.forEach(g=>{
  const r=gs[g.id];
  if(r&&TIERN[r.tier])BOSS.gates[g.id]={tier:r.tier,best:cl(bossNum(r.best),0,100),try:cl(bossNum(r.try)||3,1,3),ground:!!r.ground};
  const n=bossNum(tr[g.id]);
  if(n>0)BOSS.tries[g.id]=n;
 });
 BOSS.live=(o.live&&typeof o.live==='object'&&o.live.g)?{g:String(o.live.g),practice:!!o.live.practice}:null;
}
function bossSave(){S.set('boss',{gates:BOSS.gates,tries:BOSS.tries,live:BOSS.live})}
function bossTries(id){return Math.max(0,bossNum(BOSS.tries[id]))}
function bossStage(g){return SPINE[GATES.indexOf(g)]||[]}
function bossStageOf(lid){const si=SPINE.findIndex(s=>s.indexOf(lid)>=0);return si>=0?GATES[si]:null}
function bossDone(g){return bossStage(g).filter(id=>mastered.has(id)).length}
function bossReady(g){const s=bossStage(g);return s.length>0&&bossDone(g)===s.length}
function bossClearedCount(){return GATES.filter(g=>BOSS.gates[g.id]).length}
function bossRankNow(){return RANKS[Math.min(bossClearedCount(),RANKS.length-1)]}
/* The emblem is one badge per gate; the finish is written in words as well as colour. */
function bossEmblem(g){const r=BOSS.gates[g.id];return '⚔ '+g.t+(r?' · '+TIERN[r.tier]:'')}
function bossTabList(){
 const out=[];
 GATES.forEach(g=>{const r=BOSS.gates[g.id],t=BOSSTABS[g.id];if(!r||!t)return;
  out.push({id:'boss-'+g.id,t:g.t+' · '+TIERN[r.tier],a:t.a,tags:['boss',r.tier,'stage '+g.id.slice(1)],bpm:t.bpm,desc:t.desc+' Finish: '+TIERL[r.tier]+' · '+TIERN[r.tier]+'.',tab:t.tab})});
 return out;
}
function bossPips(g){
 const r=BOSS.gates[g.id],n=r?r.try:Math.min(bossTries(g.id),3);
 return '<div class="pips" role="img" aria-label="'+n+' of 3 attempts used">'+[1,2,3].map(i=>'<i class="'+(i<=n?'on ':'')+(r&&i===n?r.tier:'')+'"></i>').join('')+'</div>';
}
function bossDraw(){
 const row=$('bossRow');
 if(row)row.innerHTML=GATES.map(g=>{
  const r=BOSS.gates[g.id],done=bossDone(g),tot=bossStage(g).length,rdy=bossReady(g);
  const cls=r?' '+r.tier:(rdy?' rdy':'');
  const st=r?(TIERM[r.tier]+' '+TIERN[r.tier]+' · '+r.best+'%'):rdy?'Check open':done+'/'+tot+' lessons';
  return '<button class="bchip'+cls+'" type="button" data-a="boss-open" data-g="'+g.id+'" aria-label="⚔ '+esc(g.t)+' — '+esc(st)+'"><b>⚔ '+esc(g.t)+'</b><span>'+esc(st)+'</span></button>';
 }).join('');
 const rk=$('rank');if(rk)rk.textContent='🎖 '+bossRankNow();
}
function bossCard(){
 const g=BOSS.g;if(!g)return;
 const r=BOSS.gates[g.id],n=Math.min(bossTries(g.id),3),res=BOSS.result,tot=bossStage(g).length;
 const kick=$('bossKick'),ttl=$('bossTtl'),txt=$('bossTxt'),pips=$('bossPips'),act=$('bossAct'),port=$('bossPortrait');
 if(!kick||!ttl||!txt||!pips||!act)return;
 if(port)port.innerHTML=bossPortraitHTML(g);
 bossUpdateLives();
 let k='',t='',b='',a='';
 if(r){
  k='⚔ STAGE CLEARED';
  t='⚔ '+esc(g.t)+' · '+TIERN[r.tier];
  b='<b>'+TIERL[r.tier]+' · '+TIERN[r.tier]+'.</b> '+(r.ground?'The gate opened on the third attempt — keep trying if you want a cleaner run.':'Cleared on attempt '+r.try+' of 3.')+
   ' The emblem is fixed for good: a re-run can only raise your personal best, now <b>'+r.best+'%</b>.';
  a='<button class="btn s" type="button" data-a="boss-go">🔁 Run it again</button><button class="btn p" type="button" data-a="boss-close">Move on →</button>';
 }else if(!bossReady(g)){
  k='⚔ STAGE CHECK';
  t='⚔ '+esc(g.t);
  b='<b>'+bossDone(g)+' of '+tot+' lessons mastered.</b> The check opens when the stage is complete. Lessons are never locked, so keep going — the stage strip simply counts them.';
  a='<button class="btn" type="button" data-a="boss-close">Close</button>';
 }else if(res&&res.g===g.id&&!res.pass){
  k='⚔ ATTEMPT '+n+' OF 3 SPENT';
  t='Not yet — '+(res.acc||0)+'%';
  b='75% clears the check. '+((3-n)>0?'<b>'+(3-n)+' attempt'+((3-n)>1?'s':'')+' left</b> — '+(3-n)>1?'the gold and the silver are still on the table.':'the silver is still there.':'Three attempts spent.');
  a='<button class="btn p" type="button" data-a="boss-go">🎸 Try again</button><button class="btn s" type="button" data-a="boss-close">Not now</button>';
 }else{
  k='⚔ STAGE CHECK · ATTEMPT '+(n+1)+' OF 3';
  t='⚔ '+esc(g.t);
  const bdesc=g.bossType==='rhythm'?'A 4-bar groove test at 95 BPM with a gap-click mute in bars 2–3; tap/strum in time. Bronze ≤75ms, Silver ≤45ms, Gold ≤25ms drift.':g.bossType==='ear'?'Six rounds of Call & Response in the track key — play the motif back (neck hidden). Bronze 4/6, Silver 5/6, Gold 6/6.':g.bossType==='chords'?'A 24-bar chord-change gauntlet (G→D→Em→C) ramping 80→90→100 BPM; clean strums on beat 1. Bronze ≥70%, Silver ≥85%, Gold ≥95%.':'Sixteen notes on the highway; 75% or better clears it.';
b='<b>'+esc(g.sub)+'.</b> '+bdesc+' <b>3 attempts · first try earns the gold.</b> An attempt is spent the moment you start it — pausing, stopping or reloading ends that attempt, so there are no rewinds.';
  a='<button class="btn p" type="button" data-a="boss-go">🎸 Let\'s riff it</button><button class="btn s" type="button" data-a="boss-close">Not yet</button>';
 }
 kick.textContent=k;ttl.innerHTML=t;txt.innerHTML=b;pips.innerHTML=bossPips(g);act.innerHTML=a;
 const f=act.querySelector('button');if(f&&f.focus)f.focus();
}
function bossThemeOn(){if(document.body.classList.contains('boss-battle-active'))return;BOSS.prevTheme=document.documentElement.dataset.theme||'stage';document.body.classList.add('boss-battle-active')}
function bossThemeOff(){if(!document.body.classList.contains('boss-battle-active'))return;document.body.classList.remove('boss-battle-active');if(BOSS.prevTheme)document.documentElement.dataset.theme=BOSS.prevTheme;BOSS.prevTheme=null}
function bossOpen(gid,fresh){
 const g=GATES.find(x=>x.id===gid);if(!g)return;
 if(fresh)BOSS.result=null;
 BOSS.g=g;bossCard();
 const m=$('boss');if(m)m.hidden=false;
 bossThemeOn();
 const bc=$('bossCopy');if(bc)bc.onclick=()=>{const r=BOSS.result;const acc=r?r.acc:0;const tier=r?(r.pass?bossRank(BOSS.tries[g.id]||1):'bronze'):'bronze';copyScoreCard('Stage Check — '+g.t+' ('+tier+')',acc,0,acc,today(),bc)};
}
function bossClose(){const m=$('boss');if(m)m.hidden=true;BOSS.g=null;if(!BOSS.live)bossThemeOff()}
/* Lock the highway's own settings while a check is running, and hand the player's setup back after. */
function bossLock(on){
 ['hwSrc','hwSpd','hwDen','hwLen','hwMic','hwGuide','hwSync','hwFile'].forEach(id=>{const e=$(id);if(e)e.disabled=on});
}
function bossCtl(){
 const s=$('hwSrc');if(s)s.value=HW.src;
 const sp=$('hwSpd');if(sp){sp.value=HW.spd;const v=$('hwSpdv');if(v)v.textContent=HW.spd;fillRange(sp)}
 const dn=$('hwDen');if(dn){dn.value=HW.den;const v=$('hwDenv');if(v)v.textContent=['','1/4','1/8','1/8T'][HW.den];fillRange(dn)}
 const ln=$('hwLen');if(ln){ln.value=HW.len;const v=$('hwLenv');if(v)v.textContent=HW.len;fillRange(ln)}
 const gm=$('hwMic');if(gm)gm.checked=HW.mic;const gg=$('hwGuide');if(gg)gg.checked=HW.guide;
}
function bossUnlock(){
 bossLock(false);
 if(!BOSS.prev)return;
 Object.assign(HW,BOSS.prev);BOSS.prev=null;
 bossCtl();HW.done=false;hwBuild();
}
function bossGo(){
 const g=BOSS.g;if(!g||BOSS.live)return;
 BOSS.lives=3;BOSS.lost=false;
 bossThemeOn();
 const cleared=!!BOSS.gates[g.id];
 if(!cleared&&!bossReady(g))return;
 if(!cleared)BOSS.tries[g.id]=bossTries(g.id)+1;
 BOSS.live={g:g.id,practice:cleared,bossType:g.bossType||'highway'};BOSS.result=null;bossSave();
 BOSS.prev={src:HW.src,spd:HW.spd,den:HW.den,len:HW.len,mic:HW.mic,guide:HW.guide};
 HW.src=BOSSRUN.src;HW.spd=BOSSRUN.spd;HW.den=BOSSRUN.den;HW.len=BOSSRUN.len;HW.mic=false;HW.guide=true;
 bossLock(true);bossCtl();HW.done=false;
 bossClose();jump('#highway');
 hwBuild();markStep('highway');
 hwStart();
 $('hwMsg').innerHTML='⚔ <b>'+esc(g.t)+'</b> — '+(cleared?'practice run':bossTries(g.id)+' of 3')+'. Sixteen notes; 75% clears it. Stopping or reloading ends this attempt.';
 bossDraw();
}
function bossAbandon(){if(!BOSS.live)return;bossResolve(false,0)}
function bossAward(g,tier,acc){
 if(tier==='gold'){bossGold();conf($('bossCard'),48)}
 else good();
 renderTabGrid(currentFilter());
 if(typeof nupDraw==='function')nupDraw();
 toast(TIERM[tier]+' '+g.t+' — '+TIERN[tier]+' ('+TIERL[tier].toLowerCase()+') · '+acc+'%','ok');
}
function bossResolve(pass,acc){
 const live=BOSS.live;if(!live)return;
 const g=GATES.find(x=>x.id===live.g);
 const lives=BOSS.lives;
 BOSS.live=null;bossSave();bossUnlock();
 if(!g){bossDraw();return}
 const practice=!!live.practice,r=BOSS.gates[g.id],a=cl(bossNum(acc),0,100);
takeResult('boss',{gate:g.id,boss:g.t,pass:!!pass,accuracy:a,practice:practice,attempt:bossTries(g.id),score:HW.score,hits:HW.hits,judged:HW.judged,perfect:HW.perf,maxCombo:HW.maxCombo,micInput:HW.mic});
 BOSS.result={g:g.id,pass:!!pass,acc:a,practice:practice};
 if(practice||r){
  if(r&&a>r.best){r.best=a;bossSave();toast('🎸 Personal best: '+a+'%','ok')}
  bossDraw();bossOpen(g.id,false);return;
 }
 const n=bossTries(g.id);
 if(pass||n>=3){
  const tier=pass?bossRank(n):'bronze',before=bossClearedCount();
  BOSS.gates[g.id]={tier:tier,best:a,try:pass?cl(n,1,3):3,ground:!pass&&n>=3};
  bossSave();bossAward(g,tier,a);
  if(pass){try{supportMile('boss')}catch(e){}
   const reward=BOSS_REWARDS[g.id];
   if(reward){
    if(lives>=1){try{earn('boss',25)}catch(e){};toast('🏅 Bonus XP for clearing with '+lives+' guitar'+(lives>1?'s':''),'ok')}
    if(lives>=2&&typeof unlockTone==='function')unlockTone(reward.tone);
    if(lives===3&&typeof unlockTheme==='function')unlockTheme(reward.theme);
   }
   const b=bossRoster(g);toast(b.defeat||b.quote,'ok');
  }
  if(bossClearedCount()>before)toast('🎖 Rank: '+bossRankNow(),'ok');
 }else toast('⚔ Attempt '+n+' of 3 spent — '+(3-n)+' left','warn');
 bossDraw();bossOpen(g.id,false);
 if(!pass&&lives===0){const b=bossRoster(g);const tq=b.gameover||b.defeat||b.quote;const t=$('bossTxt');if(t)t.innerHTML=esc(tq)}
}
/* If the page went away mid-run, the attempt was already spent at the start; settle it here so a
   reload can never leave a live attempt waiting to be resumed. */
function bossRecover(){
 bossLoad();
 bossThemeOff();
 if(!BOSS.live)return;
 const live=BOSS.live,g=GATES.find(x=>x.id===live.g);
 BOSS.live=null;bossSave();
 if(!g)return;
 if(!BOSS.gates[g.id]&&!live.practice&&bossTries(g.id)>=3){
  BOSS.gates[g.id]={tier:'bronze',best:0,try:3,ground:true};bossSave();
 }
 toast('⚔ The '+g.t+' check keeps its score — an unfinished attempt counts','warn');
}
function bossMastered(lid){
 const g=bossStageOf(lid);
 if(g&&bossReady(g))toast('⚔ '+g.t+' check is open at the top of the Studio','ok');
 bossDraw();
}
/* The gold finish gets its own sound and a warm burst instead of the ordinary clear. */
function bossGold(){
 const t=audio().currentTime;
 [60,64,67,72,76,79,84].forEach((m,i)=>blip(hz(m),t+i*.075,.32,.3,'triangle'));
 blip(hz(36),t,.5,.22,'sine');blip(hz(72),t+.52,.5,.18,'sine');
}
addEventListener('click',e=>{const m=$('boss');if(m&&!m.hidden&&e.target===m)bossClose()});
addEventListener('keydown',e=>{const m=$('boss');if(m&&!m.hidden&&e.key==='Escape'){e.preventDefault();bossClose()}});
