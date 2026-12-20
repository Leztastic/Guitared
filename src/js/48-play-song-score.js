/* ── keep-moving score for Song Mode: counts steady strumming, never chord cleanliness ── */
const SGS={on:false,fake:false,slots:[],stat:{},loops:[],loopNo:0,cid:0,skipLeft:0,mult:1,extra:0,ord:0};
SGS.want=()=>{const c=$('sgScore');return !!(c&&c.checked)};
function sgClickAudible(){return !SGS.on||SGS.fake||gymHp()}
function sgsSlot(t,p,step,bpm){const beat=60/bpm,dur=beat/SGS.mult,ci=SGS.skipLeft>0;
 for(let q=0;q<SGS.mult;q++){SGS.slots.push({t:t+q*dur,w:Math.max(.09,.42*dur),k:step*SGS.mult+q,cid:SGS.cid,loop:SGS.loopNo,hit:false,done:false,ci:ci,off:null,ord:SGS.ord++,stg:p.st||0});
  const st=SGS.stat[SGS.loopNo]||(SGS.stat[SGS.loopNo]=sgsNewStat());if(!ci)st.expected++}
 if(ci)SGS.skipLeft--}
function sgsNewStat(){return{n:0,hit:0,run:0,best:0,fz:0,missRun:0,expected:0,offs:[],sealed:false,fin:false,stages:{}}}
function sgsSeal(){const st=SGS.stat[SGS.loopNo];if(st){st.sealed=true;sgsMaybeDone(SGS.loopNo)}SGS.loopNo++}
function sgsCount(s){const st=SGS.stat[s.loop]||(SGS.stat[s.loop]=sgsNewStat());st.n++;if(s.stg){const g=st.stages[s.stg]||(st.stages[s.stg]={n:0,hit:0});g.n++;if(s.hit)g.hit++}
 if(s.hit){st.hit++;st.run++;st.best=Math.max(st.best,st.run);st.missRun=0;st.offs.push(s.off)}else{st.run=0;st.missRun++;if(st.missRun===2)st.fz++}
 sgsMaybeDone(s.loop)}
function sgsMaybeDone(L){const st=SGS.stat[L];if(st&&st.sealed&&!st.fin&&st.n>=st.expected&&st.expected>0){st.fin=true;sgsLoopDone(L,false)}}
function sgsOnset(t){let best=null,bd=1e9;for(const s of SGS.slots){if(s.done||s.hit)continue;const d=Math.abs(t-s.t);if(d<=s.w&&d<bd){bd=d;best=s}}
 if(!best){SGS.extra++;return false}if(best.ci)return false;best.hit=true;best.off=Math.round((t-best.t)*1000);return true}
function sgsPump(){if(!(SGS.on||SGS.tail)||!AC)return;const now=AC.currentTime;
 for(const s of SGS.slots){if(s.done)continue;if(now<=s.t+s.w)break;s.done=true;if(!s.ci)sgsCount(s)}
 while(SGS.slots.length>600&&SGS.slots[0].done)SGS.slots.shift()}
function sgsLoopDone(L,partial){const st=SGS.stat[L];if(!st||!st.n)return;const pct=Math.round(100*st.hit/st.n),avg=st.offs.length?Math.round(st.offs.reduce((a,b)=>a+b,0)/st.offs.length):0;
 const stages=Object.keys(st.stages).map(k=>({s:+k,pct:Math.round(100*st.stages[k].hit/st.stages[k].n),n:st.stages[k].n}));
 const rec={loop:L,pct:pct,hit:st.hit,n:st.n,best:st.best,fz:st.fz,avgOff:avg,stages:stages,partial:!!partial,chg:null,bpm:+($('sgBpm').value)||SG.song.bpm,mult:SGS.mult};SGS.loops.push(rec);
 const bests=S.get('sgbest',{}),b=bests[SG.song.id];if(!partial&&(!b||pct>b.pct)){bests[SG.song.id]={pct:pct,bpm:rec.bpm,at:Date.now()};S.set('sgbest',bests)}
 if(!partial&&pct>=85){try{earn('sgm',5)}catch(e){}}
 sgsOut()}
function sgsOut(){const o=$('sgScoreOut');if(!o)return;const L=SGS.loops.slice(-3).reverse();
 o.innerHTML=L.map((r,i)=>'<div><b>'+(r.partial?'Partial loop':'Loop '+(r.loop+1))+'</b> · <b>'+r.pct+'%</b> steady ('+r.hit+'/'+r.n+') · longest unbroken run '+r.best+' · '+(r.fz?r.fz+' freeze'+(r.fz>1?'s':''):'never stopped')+(Math.abs(r.avgOff)>=30?' · you tend to strum '+Math.abs(r.avgOff)+' ms '+(r.avgOff>0?'late':'early'):'')+(r.stages&&r.stages.length?' · by stage: '+r.stages.map(x=>x.s+' → '+x.pct+'%').join(', '):'')+(i===0&&r.stages&&r.stages.length?ladderAdvice(r):'')+
  (i===0&&r.chg===null?'<span class="sgck">Were the changes clean? <button type="button" class="btn s" data-c="clean">✓ Clean</button><button type="button" class="btn s" data-c="almost">~ Almost</button><button type="button" class="btn s" data-c="no">✗ Not yet</button></span>':(r.chg?' · changes: '+({clean:'clean',almost:'almost',no:'not yet'})[r.chg]:''))+'</div>').join('')}
function sgsDraw(){const d=$('sgDots');if(!d||!SG.song)return;const p=SG.song.prog[Math.min(SG.idx,SG.song.prog.length-1)],tot=p.b*SGS.mult;
 const mine=SGS.slots.filter(s=>s.cid===SGS.cid),now=AC.currentTime;let cur=-1;mine.forEach(s=>{if(s.t<=now+.02)cur=Math.max(cur,s.k)});
 let h='';for(let i=0;i<tot;i++){const s=mine.find(x=>x.k===i);let c='sgd';if(s&&s.ci)c+=' ci';else if(s&&s.hit)c+=' hit';else if(s&&s.done)c+=' miss';if(i===cur)c+=' now';h+='<i class="'+c+'"></i>'}
 if(d.dataset.h!==h){d.dataset.h=h;d.innerHTML=h}}
async function sgsArm(){if(SG.audio&&$('sgSync')&&$('sgSync').checked){$('sgScoreNote').textContent='Scoring is off while the song follows a loaded audio file. Untick “sync” to score.';return true}
 SGS.mult=+($('sgSlot').value)||1;
 if(!SGS.fake){const ok=await strumOn();if(!ok){$('sgScoreNote').textContent='The score needs the microphone. Allow it, or untick the score to play without it.';return false}STR.cb=sgsOnset}
 clearInterval(SGS.tailT);SGS.tail=false;SGS.on=true;SGS.slots=[];SGS.stat={};SGS.loops=[];SGS.loopNo=0;SGS.cid=0;SGS.skipLeft=4;SGS.extra=0;SGS.ord=0;sgsOut();
 $('sgScoreNote').textContent=(gymHp()||SGS.fake?'':'Click is silent so the mic cannot hear it as a strum — follow the dots and the lit chord. ')+'The first bar is a count-in and is not scored.';return true}
function sgsStop(nat){if(!SGS.on)return;sgsPump();
 /* a stop by hand drops the beats that never came due; a song that ends by itself lets its last beats play out and be scored */
 if(!nat)SGS.slots=SGS.slots.filter(s=>s.done||s.t<=AC.currentTime);
 SGS.on=false;SGS.tail=true;SGS.tt=0;clearInterval(SGS.tailT);
 SGS.tailT=setInterval(()=>{sgsPump();if(SGS.slots.every(s=>s.done)||++SGS.tt>25){clearInterval(SGS.tailT);sgsFinish()}},80)}
function sgsFinish(){Object.keys(SGS.stat).forEach(k=>{const st=SGS.stat[k];if(!st.fin&&st.n>=8){st.fin=true;sgsLoopDone(+k,!st.sealed)}});
 SGS.tail=false;STR.cb=null;if(!SGS.fake&&typeof GYM!=='undefined'&&!GYM.run&&!GYM.testing)strumOff();const d=$('sgDots');if(d){d.innerHTML='';d.dataset.h=''}}
function sgsBox(){if($('sgsBox')||!$('sgChart'))return;const b=document.createElement('div');b.id='sgsBox';b.className='sgsbox';
 b.innerHTML='<label class="sw"><input type="checkbox" id="sgScore"><i></i>Keep-moving score (mic)</label> <label class="sub" for="sgSlot">Strum on</label><select id="sgSlot" aria-label="Strums to score"><option value="1">every beat</option><option value="2">every half beat (down-up)</option></select><p class="sub" id="sgScoreNote" style="margin:6px 0 0">Scores steady strumming, not clean chords. Open or muted strings while you switch are fine; stopping is what costs you.</p><div class="sgdots" id="sgDots" aria-hidden="true"></div><div class="sub" id="sgScoreOut" aria-live="polite"></div>';
 $('sgChart').insertAdjacentElement('beforebegin',b);
 $('sgScoreOut').onclick=e=>{const k=e.target.closest('button[data-c]');if(!k)return;const r=SGS.loops[SGS.loops.length-1];if(r){r.chg=k.dataset.c;sgsOut()}};
 const bs=S.get('sgbest',{});$('sgScore').onchange=()=>{const x=SG.song&&bs[SG.song.id];if(!$('sgScore').checked)$('sgScoreNote').textContent='Scores steady strumming, not clean chords. Open or muted strings while you switch are fine; stopping is what costs you.'}}
if(typeof window!=='undefined'){window.__gtdPulse={lat:()=>(AC&&(AC.outputLatency||AC.baseLatency))||0,PT:PT,stage:ptStage,start:ptStart,stop:ptStop,tapAt:ptTapAt,done:ptDone};window.__gtdSong={now:()=>AC.currentTime,audible:sgClickAudible,STR:STR,SGS:SGS,SG:SG,arm:sgsArm,onset:sgsOnset,pump:sgsPump,start:songStart,stop:songStop,open:songOpen,skel:sgSkelDraw,tabSkel:tabSkelDraw,TABMETA:TABMETA}}
