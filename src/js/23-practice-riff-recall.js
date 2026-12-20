/* ═════ RIFF RECALL ═════ */
const RD={easy:{pool:[0,7],t:0,n:'Easy'},norm:{pool:[0,5,7],t:11000,n:'Normal'},hard:{pool:[0,2,4,5,7,9,11],t:8000,n:'Hard'}};
const RC={on:false,phase:'idle',monthly:true,diff:'norm',mode:'click',rounds:[],i:0,lives:3,score:0,combo:0,maxCombo:0,hits:0,dl:0,dur:0,pc:0,midi:0,str:0,st:stable(380,true),last:'monthly',period:''};
function prof(){const lv=Math.floor(P.xp/400)+1;$('lvl').textContent=lv;$('xp').textContent=P.xp;
$('rbest').textContent=P.best;$('rstreak').textContent=streakNow();$('rlvl').textContent=lv;$('hwBest').textContent=P.hwbest;
$('schip').textContent='🔥 '+streakNow()+'-day streak';$('rbadge').textContent=P.done===today()?'✅ cleared today':'daily'}
function rcView(v){['rcIdle','rcPlay','rcEnd'].forEach(i=>$(i).classList.toggle('on',i===v))}
function rcLock(l){$('bctl').disabled=l;['playscale','rand','svg','reset'].forEach(i=>$(i).disabled=l);
[...$('rdiff').children].forEach(b=>b.disabled=l);[...$('rans').children].forEach(b=>b.disabled=l);
[...$('pres').children].forEach(b=>b.disabled=l);[...$('strs').children].forEach(b=>b.disabled=l);
if(l)$('thint').textContent='🔒 Reference tones locked until the run ends'}
function rcRules(){$('rrules').innerHTML=RC.mode==='mic'
?'8 rounds · 3 hearts · <b>your guitar answers</b>. Easy &amp; Normal accept any octave; <b>Hard requires the exact octave</b>. Hold ~0.4s. Reference tones lock.'
:'8 rounds · 3 hearts · the neck goes <b>dark</b> — no colours, no names, reference tones locked. Click the exact note on the named string before the timer drains.'}
$('rans').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;RC.mode=b.dataset.m;
[...$('rans').children].forEach(x=>x.classList.toggle('on',x===b));rcRules()};
$('rdiff').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;RC.diff=b.dataset.d;
[...$('rdiff').children].forEach(x=>x.classList.toggle('on',x===b))};
function rlab(m){const r=RC.rounds[RC.i];return spellIn(m%12,r?r.key:0,'major')+(Math.floor(m/12)-1)}
async function rcStart(monthly){if(RC.on){toast('A run is already live!','warn');return}
if(TOURST.on)tourClose();demoStop();coachStop(true);hwPause();
if(RC.mode==='mic'){try{await micGet('recall')}catch(x){MIC.users.delete('recall');toast('🎤 '+micErrText(x),'bad');return}}
RC.monthly=!!monthly;RC.last=RC.monthly?'monthly':'prac';
const period=RC.monthly?today().slice(0,7):today();RC.period=period;
const seed=RC.monthly?fnv1a(period+'|'+RC.diff):(Math.random()*2**31)|0;
const r=rng32(seed),pool=RD[RC.diff].pool;
RC.rounds=Array.from({length:8},()=>({key:Math.floor(r()*12),iv:pool[Math.floor(r()*pool.length)],s:Math.floor(r()*6),oct:r()<.5?3:4}));
RC.i=0;RC.lives=3;RC.score=0;RC.combo=0;RC.maxCombo=0;RC.hits=0;RC.on=true;RC.phase='play';QON=true;
rcView('rcPlay');$('rmic').classList.toggle('on',RC.mode==='mic');apply();rcLock(true);audio();rcNext();
tabShow($('board'));$('board').scrollIntoView({behavior:'smooth',block:'start'});toast(RC.monthly?'📅 Monthly challenge started':'🎲 Practice recall started','ok')}
function rcNext(){const r=RC.rounds[RC.i],pc=(r.key+r.iv)%12,nn=spellIn(pc,r.key,'major'),tm=(r.oct+1)*12+pc,hard=RC.diff==='hard';
const p=RC.mode==='mic'?(hard?'🎤 Play the '+DEG[r.iv]+' of '+KEYS[r.key]+' in octave '+r.oct+' ('+nn+r.oct+')':'🎤 Play the '+DEG[r.iv]+' — '+nn+' — of '+KEYS[r.key]+' (any octave)')
:(hard?'Click the '+DEG[r.iv]+' of '+KEYS[r.key]+' on string '+(6-r.s):'Click the '+DEG[r.iv]+' — '+nn+' — on string '+(6-r.s)+' (key of '+KEYS[r.key]+')');
RC.pc=pc;RC.midi=tm;RC.str=r.s;RC.st.reset();$('qp').textContent='R'+(RC.i+1)+': '+p;$('rprompt').textContent=p;$('qf').textContent='';
$('rround').textContent='Round '+(RC.i+1)+' / 8 · '+RD[RC.diff].n+(RC.monthly?' · monthly '+RC.period:'');
$('rscore').textContent=RC.score;$('rcombo').textContent='×'+RC.combo;
const h='❤️'.repeat(RC.lives)+'🖤'.repeat(3-RC.lives);$('rhearts').textContent=h;$('qh2').textContent=h;
RC.dur=RD[RC.diff].t;RC.dl=RC.dur?performance.now()+RC.dur:0;
[$('qtb1'),$('qtb2')].forEach(f=>{f.style.width='100%';f.className=''});RC.phase='play';drawNeck()}
function rcClick(s,f,m){if(RC.phase!=='play')return;const pc=(TUNE[st.tune].v[s]+f)%12;rcResolve(s===RC.str&&pc===RC.pc,{s:s,f:f},false,null)}
function rcFeed(r,n){if(RC.phase!=='play')return;const a=$('rmnote'),c=$('rmc'),hard=RC.diff==='hard';
if(r){a.textContent=hard?rlab(r.midi):SH[r.pc];c.textContent=(r.cents>0?'+':'')+r.cents+'¢'}else{a.textContent='—';c.textContent=''}
if(performance.now()<busy){RC.st.feed(null,n);return}const e=RC.st.feed(r,n);if(!e)return;
if(Math.abs(e.cents)>45){$('qf').textContent='🎤 '+(hard?rlab(e.midi):SH[e.pc])+' heard but '+e.cents+'¢ off — tune up!';$('qf').style.color='var(--warn)';return}
rcResolve(hard?e.midi===RC.midi:e.pc===RC.pc,null,false,e)}
function rcResolve(ok,ck,to,heard){RC.phase='fb';const rem=RC.dl?Math.max(0,RC.dl-performance.now()):0;RC.dl=0;
const f=$('qf'),hard=RC.mode==='mic'&&RC.diff==='hard',hl=heard?(hard?rlab(heard.midi):SH[heard.pc]):'';
if(ok){RC.combo++;if(RC.combo>RC.maxCombo)RC.maxCombo=RC.combo;RC.hits++;const g=100+(RC.dur?Math.round(rem/1000)*10:0)+RC.combo*15;RC.score+=g;good();
if(ck){ping('neck',ck.s,ck.f);rip('neck',ck.s,ck.f)}
f.textContent=(heard?'🎤 Heard '+hl+' — ':'✔ ')+'Nailed it! +'+g+(RC.combo>1?' · combo ×'+RC.combo:'');f.style.color='var(--ok)'}
else{RC.lives--;RC.combo=0;bad();if(ck)ping('neck',ck.s,ck.f,'bad');
const w=$('bwrap');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');
f.textContent=(to?'⏰ Time! ':heard?'🎤 Heard '+hl+' — wrong! ':'✘ Not quite — ')+'the answer glows green.';f.style.color='var(--bad)'}
const tn=TUNE[st.tune].v;
for(let s=0;s<6;s++)for(let x=0;x<=st.frets;x++){const m=tn[s]+x;
if((hard?m===RC.midi:m%12===RC.pc)&&(RC.mode==='mic'||s===RC.str)){
const el=ping('neck',s,x,'good');if(el){const t=el.querySelector('.dt');if(t)t.textContent=hard?rlab(m):spellIn(RC.pc,RC.rounds[RC.i].key,'major')}}}
$('rscore').textContent=RC.score;pop($('rscore'));$('rcombo').textContent='×'+RC.combo;
const h='❤️'.repeat(Math.max(0,RC.lives))+'🖤'.repeat(3-Math.max(0,RC.lives));$('rhearts').textContent=h;$('qh2').textContent=h;
setTimeout(()=>{if(RC.phase!=='fb')return;if(RC.lives<=0)rcEnd(false);else if(RC.i>=7)rcEnd(true);else{RC.i++;rcNext()}},1000)}
function rcTick(n){if(RC.phase!=='play'||!RC.dl)return;const rem=RC.dl-n,p=cl(rem/RC.dur,0,1);
[$('qtb1'),$('qtb2')].forEach(f=>{f.style.width=(p*100)+'%';f.className=p<.25?'l':p<.5?'w':''});
if(rem<=0)rcResolve(false,null,true,null)}
function rcEnd(won){RC.phase='done';RC.on=false;QON=false;micPut('recall');rcLock(false);apply();
$('thint').textContent='Tap a string number for a reference tone';
const played=RC.i+1,xp=earn('rc',won?Math.max(5,Math.round(RC.score/10))+(RC.monthly?40:0):Math.round(RC.score/20));
P.best=Math.max(P.best,RC.score);let sn='';
if(won&&RC.monthly&&P.done!==RC.period){streakBump();P.done=RC.period;try{supportMile('recall')}catch(e){}sn=' · 🔥 '+P.streak}
saveP();prof();markStep('recall');
const modeLabel=(RC.monthly?'Monthly Riff Recall':'Practice Riff Recall')+' ('+RC.period+' · '+RD[RC.diff].n+')';
$('rtitle').textContent=won?(RC.monthly?'📅 MONTHLY CLEARED 🏆':'VICTORY 🏆'):'DEFEATED 💀';
if(RC.monthly){const rb=$('rbadge');if(rb)rb.textContent='📅 '+RC.period}
$('rtext').textContent=won?'Recall under pressure — the kind that transfers to playing. +'+xp+' XP'+sn+'.':'The neck won this round. +'+xp+' consolation XP.';
const acc=played?Math.round(RC.hits/played*100):0;
takeResult('recall',{mode:RC.monthly?'monthly':'practice',difficulty:RC.diff,input:RC.mode,score:RC.score,hits:RC.hits,played,accuracy:acc,won:!!won,maxCombo:RC.maxCombo,period:RC.period});
$('rcopy').onclick=()=>copyScoreCard(modeLabel,RC.score,RC.maxCombo,acc,RC.period,$('rcopy'));
// store for reuse
RC._modeLabel=modeLabel;RC._acc=acc;
$('rstats').innerHTML='<div class="rs"><b>'+RC.score+'</b><span>Score</span></div><div class="rs"><b>'+RC.hits+'/'+played+'</b><span>Accuracy</span></div><div class="rs"><b>+'+xp+'</b><span>XP</span></div><div class="rs"><b>'+P.best+'</b><span>Best</span></div>';
rcView('rcEnd');if(won){win();conf($('rcconf'));toast('🏆 Cleared! +'+xp+' XP'+sn,'ok')}else{lose();toast('💀 Defeated. +'+xp+' XP','bad')}}
function rcAbort(){RC.phase='idle';RC.on=false;RC.dl=0;QON=false;micPut('recall');rcLock(false);apply();rcView('rcIdle');
$('thint').textContent='Tap a string number for a reference tone';toast('🏳️ Run abandoned')}
$('rabort').onclick=rcAbort;$('ragain').onclick=()=>rcStart(RC.last==='monthly');$('rclose').onclick=()=>{rcView('rcIdle');prof()};
