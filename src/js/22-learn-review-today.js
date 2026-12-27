/* ═════ REVIEW QUEUE + TODAY ═════ */
const RQI=[1,3,7,21];
const RQMIN={quiz:4,drill:4,highway:3,recall:3,ear:2};
const RQ={items:{},ses:null};
(function(){
  const raw=S.get('review',{});
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return;
  const out={};
  Object.keys(raw).forEach(k=>{
    const it=raw[k];if(!it||typeof it!=='object')return;
    if(!it.kind||it.ref===undefined||it.ref===null)return;
    const reps=Math.max(0,Math.round(+it.reps)||0),lapses=Math.max(0,Math.round(+it.lapses)||0);
    const due=typeof it.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(it.due)?it.due:today();
    const kind=String(it.kind),ref=String(it.ref);if(!/^[a-z][a-z0-9_-]{0,19}$/.test(kind))return;
    out[rqKey(kind,ref)]={kind:kind,ref:ref,due:due,reps:reps,lapses:lapses,last:typeof it.last==='string'?it.last:''};
  });
  RQ.items=out;
})();
let HWSTAT=S.get('hwstat',{});
if(!HWSTAT||typeof HWSTAT!=='object'||Array.isArray(HWSTAT))HWSTAT={};
function rqDay(n){const d=new Date(today()+'T12:00:00');if(isNaN(d))return today();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')}
function rqSave(){try{S.set('review',RQ.items)}catch(e){}
if(typeof nupDraw==='function')nupDraw()}
function rqKey(kind,ref){return kind+':'+ref}
function rqMiss(kind,ref){
  if(kind!=='recall'&&(ref===undefined||ref===null||ref===''))return;
  const k=rqKey(kind,ref);let it=RQ.items[k];
  if(!it){it={kind:kind,ref:String(ref),due:today(),reps:0,lapses:0,last:''};RQ.items[k]=it}
  if(it.last===today()){
    if(it.due&&it.due>today()){it.reps=0;it.lapses=(it.lapses||0)+1}
    it.due=today();rqSave();
    if($('rqList'))rqRender();
    return;
  }
  it.reps=0;it.lapses=(it.lapses||0)+1;it.last=today();it.due=today();rqSave();
  if($('rqList'))rqRender();
}
function rqPass(kind,ref){
  const k=rqKey(kind,ref),it=RQ.items[k];if(!it)return false;
  if(it.due&&it.due>today())return false;
  const idx=Math.min(it.reps||0,RQI.length-1);
  it.reps=(it.reps||0)+1;it.due=rqDay(RQI[idx]);it.last=today();rqSave();
  if($('rqList'))rqRender();
  return true;
}
function rqHw(src,acc){
  HWSTAT[src]={acc:acc,at:today()};try{S.set('hwstat',HWSTAT)}catch(e){}
  if(acc<75)rqMiss('highway',src);else rqPass('highway',src);
}
function rqDrill(id){for(let i=0;i<ALL.length;i++){const l=ALL[i],ds=l.drills||[];for(let j=0;j<ds.length;j++)if(ds[j].id===id)return{l:l,d:ds[j]}}return null}
function rqLabel(it){
  if(it.kind==='quiz'){const l=byId(it.ref);return l?'Quiz · '+l.t:'Quiz'}
  if(it.kind==='drill'){const x=rqDrill(it.ref);return x?'Drill · '+x.d.n:'Drill'}
  if(it.kind==='highway'){const a=HWSTAT[it.ref];return 'Highway · '+(SRCN[it.ref]||it.ref)+(a?' · '+a.acc+'%':'')}
  if(it.kind==='ear'){const p=String(it.ref).split(':'),t=p[0],id=p[1];let n='';
    if(t==='int'){const iv=GYM_IVS.find(x=>x.s===+id);n=iv?iv.n:''}
    else if(t==='chd'){const c=GYM_CHD.find(x=>x.id===id);n=c?c.n+' chord':''}
    else{const pr=GYM_PRG.find(x=>x.id===id);n=pr?pr.n:''}
    return 'Ear · '+(n||(t==='int'?'interval':t==='chd'?'chord quality':'progression'))}
  return 'Practice'
}
function rqIcon(kind){return kind==='quiz'?'✅':kind==='drill'?'🎤':kind==='highway'?'🛣️':kind==='ear'?'👂':'🎯'}
function rqList(){const out=[];
  Object.keys(RQ.items).forEach(k=>{const it=RQ.items[k];if(!it||!it.kind||it.ref===undefined)return;out.push(it)});
  out.sort((a,b)=>(a.due||'').localeCompare(b.due||'')||(b.lapses||0)-(a.lapses||0));
  return out}
function rqWhen(due){
  const t=today();if(!due||due<=t)return 'Due now';
  let n=0;const d=new Date(t+'T12:00:00'),e=new Date(due+'T12:00:00');
  if(!isNaN(d)&&!isNaN(e))n=Math.max(0,Math.round((e-d)/864e5));
  return n<=1?'Due tomorrow':'Due in '+n+' days';
}
function rqDue(){const t=today();return rqList().filter(it=>!it.due||it.due<=t)}
function rqSoon(){const t=today(),w=rqDay(7);return rqList().filter(it=>it.due&&it.due>t&&it.due<=w)}
function rqWeak(){return rqList().filter(it=>(it.lapses||0)>=2)}
function rqRender(){
  if(!$('rqList'))return;
  const list=rqList(),due=rqDue(),soon=rqSoon(),weak=rqWeak();
  $('rqDue').textContent=due.length;$('rqSoon').textContent=soon.length;$('rqWeak').textContent=weak.length;
  $('rqpill').textContent=due.length?due.length+' due':'clear';
  if(!list.length){$('rqList').innerHTML='<p class="rqempty">Nothing due. Miss a quiz, stop a drill before the last note, score under 75% on the highway, or get an ear question wrong and it lands here.</p>';return}
  $('rqList').innerHTML='<div class="rqlist">'+list.map(it=>{
    const d=due.indexOf(it)>=0;
    return '<div class="rqrow'+(d?' due':'')+'"><em>'+rqIcon(it.kind)+'</em><div class="rqn"><b>'+esc(rqLabel(it))+'</b><span>'+rqWhen(it.due)+' · missed '+(it.lapses||1)+'×</span></div>'+
      '<button class="btn s" data-a="rq-open" data-k="'+esc(it.kind)+'" data-r="'+esc(it.ref)+'">Open</button>'+
      (d?'<button class="btn s p" data-a="rq-done" data-k="'+esc(it.kind)+'" data-r="'+esc(it.ref)+'">Done</button>':'')+'</div>'}).join('')+'</div>';
  if(RQ.ses&&RQ.ses.on)rqDrawSes();
  if(typeof mixInfo==='function')mixInfo();
}
function rqBuild(){
  const items=[],seen={};
  const push=(kind,ref)=>{const k=rqKey(kind,ref);if(seen[k]||items.length>=4)return;seen[k]=1;items.push({kind:kind,ref:ref,min:RQMIN[kind]||3})};
  rqDue().slice().sort((a,b)=>(b.lapses||0)-(a.lapses||0)||(a.due||'').localeCompare(b.due||'')).forEach(it=>push(it.kind,it.ref));
  if(items.length<2)push('highway',HW.src);
  if(items.length<2)push('recall','');
  return items;
}
function rqStart(){
  if(RQ.ses&&RQ.ses.on)return;
  if(RC.on){toast('Finish the recall run first 🔥','warn');return}
  const items=rqBuild();
  RQ.ses={on:true,i:0,left:15*60,total:15*60,end:Date.now()+15*60*1000,timer:null,items:items,done:0};
  clearInterval(RQ.ses.timer);
  RQ.ses.timer=setInterval(rqTick,250);
  $('rqSes').hidden=false;
  $('rqStart').disabled=true;
  rqDrawSes();rqRender();
  toast('🎯 15-minute session started','ok');
}
function rqTick(){
  const s=RQ.ses;if(!s||!s.on)return;
  s.left=Math.max(0,Math.min(s.total,Math.ceil((s.end-Date.now())/1000)));
  rqDrawSes();
  if(s.left<=0)rqFinish(false);
}
function rqDrawSes(){
  const s=RQ.ses;if(!s||!$('rqSes'))return;
  $('rqClock').textContent=Math.floor(s.left/60)+':'+String(s.left%60).padStart(2,'0');
  $('rqFill').style.width=Math.max(0,Math.min(100,s.left/s.total*100))+'%';
  const it=s.items[s.i];
  $('rqSesTag').textContent='SESSION · '+(it?('ITEM '+(s.i+1)+' / '+s.items.length):'COMPLETE');
  $('rqNow').innerHTML=it?('<b>'+esc(rqLabel(it))+'</b> · '+it.min+' min suggested'):'All items done — finish the clock or stop here.';
}
function rqSesOpen(){const s=RQ.ses;if(!s)return;const it=s.items[s.i];if(it)rqOpen(it.kind,it.ref)}
function rqNext(){
  const s=RQ.ses;if(!s||!s.on)return;
  const it=s.items[s.i];
  if(it){if(it.kind!=='recall')rqPass(it.kind,it.ref);s.done++}
  s.i++;
  if(s.i>=s.items.length){rqFinish(true);return}
  rqDrawSes();rqRender();
  toast('✓ Next review item','ok');
}
function rqFinish(early){
  const s=RQ.ses;if(!s||!s.on)return;
  s.on=false;clearInterval(s.timer);s.timer=null;
  $('rqSes').hidden=true;$('rqStart').disabled=false;
  const n=s.done;
  if(n===0){rqRender();toast('🏁 Session ended — nothing marked reviewed.','warn');return}
  logPractice('review',Math.round((s.total-s.left)/60));
  const xp=earn('plan',15);
  saveP();prof();rqRender();
  if(xp){conf($('rqconf'));win();toast('🏁 Session complete — '+n+' reviewed · +'+xp+' XP','ok')}
  else toast('🏁 Session complete — '+n+' reviewed. Plan XP for today is already earned.','ok');
}
function rqStop(){
  const s=RQ.ses;if(!s)return;
  s.on=false;clearInterval(s.timer);s.timer=null;
  $('rqSes').hidden=true;$('rqStart').disabled=false;
  toast('⏹ Session stopped','warn');
}
function rqOpen(kind,ref){
  if(kind==='quiz'||kind==='drill'){
    if(kind==='quiz'){
      if(!byId(ref)){toast('That lesson is not in this build','warn');return}
      openLesson(ref,'prove');
    }else{
      const x=rqDrill(ref);if(!x){toast('That drill is not in this build','warn');return}
      openLesson(x.l.id,'play');
      CO.di=Math.max(0,x.l.drills.indexOf(x.d));
      renderPlay();
    }
    $('studio').scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>pulse('#studio'),420);
  }else if(kind==='highway'){
    if(ref&&SRCN[ref]){if(HW.on)hwStop();HW.src=ref;const sel=$('hwSrc');if(sel)sel.value=ref;hwBuild()}
    tabShow($('highway'));$('highway').scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>pulse('#highway'),420);
  }else if(kind==='ear'){const p=String(ref||'').split(':');gymTab('ear');earOpen(p[0],false);jump('#gym')
  }else{tabShow($('recall'));$('recall').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse('#recall'),420)}
}
function rqDone(kind,ref){if(!rqPass(kind,ref))return;toast('✓ Review scheduled further out','ok')}
function rqSeed(){
  ar('missed').forEach(id=>{
    if(!byId(id)||mastered.has(id))return;
    const k=rqKey('quiz',id);if(RQ.items[k])return;
    RQ.items[k]={kind:'quiz',ref:id,due:today(),reps:0,lapses:1,last:''};
  });
  rqSave();
}
function rqInit(){rqSeed();rqRender();mixInfo()}
/* ═════ MIXED REVIEW (10 questions from mastered lessons) ═════ */
const MIXS={miss:{},best:0};
(function(){
  const sv=S.get('mixed',null);if(!sv||typeof sv!=='object'||Array.isArray(sv))return;
  if(sv.miss&&typeof sv.miss==='object'&&!Array.isArray(sv.miss))Object.keys(sv.miss).forEach(k=>{
    const n=Math.max(0,Math.round(+sv.miss[k])||0);if(k.length<=40&&n>0)MIXS.miss[k]=Math.min(20,n);
  });
  if(Number.isFinite(+sv.best))MIXS.best=cl(Math.round(+sv.best),0,10);
})();
function mixSave(){S.set('mixed',{miss:MIXS.miss,best:MIXS.best})}
function mixKey(l,q){let s='';try{s=JSON.stringify(q)}catch(e){s=String(q.q||'')}return l.id+'|'+fnv1a(s).toString(36)}
function mixWeight(k){return 1+3*((MIXS.miss&&MIXS.miss[k])||0)}
/* One question pool from every mastered lesson. A lesson with a quiz generator gives a fresh set. */
function mixPool(){const out=[];
  for(const l of ALL){if(!mastered.has(l.id))continue;let qs=[];
    try{qs=typeof l.quizFn==='function'?l.quizFn():(Array.isArray(l.quiz)?l.quiz:[])}catch(e){qs=[]}
    for(const q of qs)if(q&&q.t&&q.q)out.push({l:l,q:q,k:mixKey(l,q)});
  }
  return out;
}
/* One question from each mastered lesson first, then the rest of the ten weighted from the whole pool.
   Weight is 1 + 3 x misses, so a question missed in an earlier round comes back more often. */
function mixPick(pool,n){
  const out=[],used={},byL={};
  const draw=list=>{let sum=0;for(let i=0;i<list.length;i++)sum+=mixWeight(list[i].k);
    if(!sum)return null;let r=Math.random()*sum;
    for(let i=0;i<list.length;i++){r-=mixWeight(list[i].k);if(r<=0)return list[i]}
    return list[list.length-1];
  };
  for(let i=0;i<pool.length;i++){const e=pool[i];(byL[e.l.id]=byL[e.l.id]||[]).push(e)}
  const lids=Object.keys(byL);for(let i=lids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=lids[i];lids[i]=lids[j];lids[j]=t}
  for(const id of lids){if(out.length>=n)break;const e=draw(byL[id]);if(e&&!used[e.k]){used[e.k]=1;out.push(e)}}
  while(out.length<n){const e=draw(pool.filter(x=>!used[x.k]));if(!e)break;used[e.k]=1;out.push(e)}
  while(out.length<n&&pool.length){const e=draw(pool);if(!e)break;out.push(e)}
  const qs=out.slice(0,n).map(e=>{const c=Object.assign({},e.q);c._mk=e.k;c._lid=e.l.id;return c});
  return nsShuffle(qs);
}
function mixMark(q,ok){const k=q&&q._mk;if(!k)return;
  if(ok){if(MIXS.miss[k]){MIXS.miss[k]--;if(MIXS.miss[k]<=0)delete MIXS.miss[k]}}
  else MIXS.miss[k]=Math.min(20,(MIXS.miss[k]||0)+1);
  mixSave();
}
function mixReset(){if(!QZ.mix)return;QZ.mix=false;QZ.qs=[];QZ.i=0;QZ.marks=[];QZ.done=false;QZ.answered=false;QZ.await=null;QZ.str=null}
function mixClose(){if(!QZ.mix)return;mixReset();closeStudio()}
function mixInfo(){const el=$('mixInfo');if(!el)return;const m=Object.keys(MIXS.miss).length,n=mastered.size;
  if(!n){el.textContent='Master a lesson first — the mixed round pulls questions from the lessons you mastered.';return}
  el.textContent='From '+n+' mastered lesson'+(n===1?'':'s')+' · '+m+' question'+(m===1?'':'s')+' marked to come back · 7 of 10 pays +5 XP until the daily cap.';
}
function mixStart(){
  if(typeof QON!=='undefined'&&QON){toast('Finish the recall run first 🔥','warn');return}
  const pool=mixPool();if(!pool.length){toast('Master at least one lesson to start a mixed review.','warn');return}
  const qs=mixPick(pool,10);if(!qs.length)return;
  if(typeof demoStop==='function')demoStop();if(typeof coachStop==='function')coachStop(true);
  LID=null;QZ.mix=true;QZ.qs=qs;QZ.i=0;QZ.marks=[];QZ.done=false;QZ.answered=false;QZ.await=null;QZ.str=null;
  if(typeof tabShow==='function')tabShow($('studio'));
  $('studio').classList.add('open');$('stuio').hidden=false;
  setFocusMode(!TOURST.on && S.get('lessonFocus',true));
  $('stage').innerHTML='<div class="lh"><em>🔁</em><div><span class="src">Mixed review · 10 questions from your mastered lessons</span><div class="lhr"><h3>Mixed review</h3></div><p class="sub" style="margin-top:3px">Wrong answers come back more often. A right answer lowers a question\'s weight again.</p></div><span class="badge">7 of 10 pays +5 XP</span></div><div id="qin"></div>';
  list();qShow();qFocus();mixInfo();
  $('studio').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse('#studio'),420);
}
function mixRes(right,total){
  const need=Math.max(1,Math.round(total*.7)),pass=right>=need;
  if(right>MIXS.best)MIXS.best=right;
  const xp=pass?earn('rep',5):0;if(xp>0){saveP();prof()}
  mixSave();mixInfo();
  const b=$('qin');if(!b)return;
  if(pass){good();setTimeout(win,60);toast('🔁 Mixed review done · '+right+' / '+total+(xp>0?' · +'+xp+' XP':''),'ok')}else setTimeout(lose,60);
  b.innerHTML='<div class="res"><div class="conf" id="mixConf"></div><h3 tabindex="-1">'+(pass?'MIXED REVIEW DONE 🔁':'KEEP GOING — RUN IT BACK')+'</h3><p>'+
   (pass?'You got '+right+' of '+total+'. '+(xp>0?'+'+xp+' XP. ':'')+'Questions you missed will come back more often.':'You need '+need+' of '+total+'. The questions you missed will come back more often — try again.')+'</p>'+
   '<div class="rstats"><div class="rs"><b>'+right+'/'+total+'</b><span>Correct</span></div><div class="rs"><b>'+Math.round(right/total*100)+'%</b><span>Score</span></div><div class="rs"><b>'+MIXS.best+'/'+total+'</b><span>Best</span></div></div>'+
   '<div class="cio" style="justify-content:center"><button class="btn '+(pass?'':'p')+'" data-a="mix-start">↻ New round</button><button class="btn" data-a="mix-close">✕ Close</button></div></div>';
  if(pass)conf($('mixConf'));
  const h=b.querySelector('h3');if(h)h.focus();
}
if(typeof window!=='undefined')window.__gtdMixed={start:mixStart,state:()=>({miss:Object.assign({},MIXS.miss),best:MIXS.best,on:QZ.mix,i:QZ.i,done:QZ.done,marks:QZ.marks.slice(),n:QZ.qs.length}),cur:()=>{const q=QZ.mix&&QZ.qs[QZ.i]?QZ.qs[QZ.i]:null;return q?JSON.parse(JSON.stringify(q)):null}};
