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
function rqInit(){rqSeed();rqRender()}
