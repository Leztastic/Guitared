/* ═════ PLAN ═════ */
const BLOCKS=[{e:'🔥',n:'Warm-ups',d:'Note map · chromatic · Spider',m:10},{e:'🧠',n:'Scales & theory',d:'Pentatonic, modes, arpeggios in sequences',m:15},
{e:'🎯',n:'Technique',d:'Bending · alternate · economy · legato',m:15},{e:'📄',n:'Written music',d:'Transcriptions, licks, songs',m:8},
{e:'🎭',n:'Improvisation',d:'Jam over changes, motif development',m:8},{e:'☕',n:'Break',d:'Do not play. Let the head assimilate.',m:4}];
const PRE={quick:[5,5,5,3,2,0],std:[10,15,15,8,8,4],full:[20,40,50,15,15,5]};
let PLAN=ar('plan').length===6?ar('plan').map((v,i)=>cl(Math.round(+v)||BLOCKS[i].m,0,90)):BLOCKS.map(b=>b.m);
const RUN={on:false,i:0,left:0,t:null,paused:false};
/* ══ PRACTICE LOG ══ real minutes: one entry per finished plan block or review session. */
let PLOG=S.get('plog',[]);
if(!Array.isArray(PLOG))PLOG=[];
PLOG=PLOG.filter(e=>e&&typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&Number.isFinite(+e.minutes))
 .map(e=>({date:e.date,kind:String(e.kind||'practice'),minutes:Math.max(0,Math.round(+e.minutes))}));
/* ══ DAY TOTALS ══ one number per day, so the heatmap keeps every week after the 400-entry log rolls over. */
let PDAY=S.get('pday',{});
PDAY=(function(){const o={};if(PDAY&&typeof PDAY==='object'&&!Array.isArray(PDAY))Object.keys(PDAY).forEach(k=>{const v=Math.round(+PDAY[k]);
 if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&v>0)o[k]=v});return o})();
/* Both sides hold day totals, so max() is safe to repeat: logs written before the day map existed fold in at every boot. */
function dayFold(){PLOG.forEach(e=>{if((PDAY[e.date]||0)<e.minutes)PDAY[e.date]=e.minutes})}
/* The stored map is pruned to 13 weeks on every write, so it cannot grow forever. */
function dayAdd(m){const d=today(),cut=rqDay(-91);PDAY[d]=(PDAY[d]||0)+m;
 Object.keys(PDAY).forEach(k=>{if(k<cut)delete PDAY[k]});S.set('pday',PDAY)}
/* 12 weeks, one square per day, weeks left to right with Sunday at the top of each column. */
function heatDraw(){const el=$('plogHeat');if(!el)return;
const n=new Date(today()+'T12:00:00'),start=new Date(n.getTime()-(n.getDay()+77)*864e5),now=today();
let html='',sum=0,days=0;
for(let i=0;i<84;i++){const d=new Date(start.getTime()+i*864e5),key=d.toLocaleDateString('en-CA');
 if(key>now){html+='<i class="hd"></i>';continue}
 const m=PDAY[key]||0;if(m>0){sum+=m;days++}
 html+='<i'+(m>0?' class="h'+(m>=50?4:m>=25?3:m>=10?2:1)+'" title="'+key+' · '+m+' min"':'')+'></i>'}
el.innerHTML=html;
el.setAttribute('aria-label',days?('Practice over the last 12 weeks: '+days+' day'+(days===1?'':'s')+' played · '+sum+' min'):'No practice in the last 12 weeks')}
function logPractice(kind,minutes){const m=Math.round(+minutes);if(!(m>0))return;
PLOG.push({date:today(),kind:kind,minutes:m});if(PLOG.length>400)PLOG=PLOG.slice(-400);
S.set('plog',PLOG);dayAdd(m);plogDraw()}
/* Minutes spent on the current block, banked whenever the clock leaves it. */
function runLog(){if(RUN.on)logPractice('plan',Math.round((PLAN[RUN.i]*60-RUN.left)/60))}
function plogDraw(){const el=$('plogLine');if(!el)return;
const from=rqDay(-6),rows=PLOG.filter(e=>e.date>=from),min=rows.reduce((a,e)=>a+e.minutes,0);
const t=PLOG.filter(e=>e.date===today()).reduce((a,e)=>a+e.minutes,0);
el.textContent=rows.length?('Last 7 days · '+min+' min in '+rows.length+' session'+(rows.length===1?'':'s')+(t?' · '+t+' min today':'')):'No practice logged yet — run the plan or finish a review session and the minutes land here.';
heatDraw()}
dayFold();plogDraw();
function planDraw(){$('pblocks').innerHTML=BLOCKS.map((b,i)=>'<div class="pb'+(RUN.on&&RUN.i===i?' run':'')+(RUN.on&&i<RUN.i?' done':'')+'"><em>'+b.e+'</em><div class="pbn"><b>'+b.n+'</b><span>'+b.d+'</span></div><div class="spin"><button data-a="pm" data-i="'+i+'" data-d="-5">−</button><u>'+PLAN[i]+'m</u><button data-a="pm" data-i="'+i+'" data-d="5">+</button></div></div>').join('');
$('ptotal').textContent=PLAN.reduce((a,b)=>a+b,0)+' min';S.set('plan',PLAN);
const s=PLAN.join(',');[...$('ppre').children].forEach(b=>b.classList.toggle('on',PRE[b.dataset.pre].join(',')===s))}
function planPre(p){PLAN=PRE[p].slice();planDraw();toast('🗓️ Plan preset loaded')}
$('ppre').onclick=e=>{const b=e.target.closest('button');if(!b)return;planPre(b.dataset.pre)};
$('preset').onclick=()=>planPre('std');
function runDraw(){const b=BLOCKS[RUN.i],tot=PLAN[RUN.i]*60;
$('rstep').textContent='BLOCK '+(RUN.i+1)+' / '+BLOCKS.length;$('rname').textContent=b.e+' '+b.n;
$('rclock').textContent=Math.floor(RUN.left/60)+':'+String(RUN.left%60).padStart(2,'0');
$('rfill').style.width=(tot?((tot-RUN.left)/tot*100):100)+'%';planDraw()}
function runStart(){if(PLAN.reduce((a,b)=>a+b,0)<=0){toast('Add some minutes first','warn');return}
RUN.on=true;RUN.i=0;RUN.paused=false;RUN.left=PLAN[0]*60;RUN.end=Date.now()+RUN.left*1000;$('runbox').classList.add('on');
$('prun').textContent='⏹ Running…';$('prun').disabled=true;$('rpause').textContent='⏸ Pause';
clearInterval(RUN.t);RUN.t=setInterval(runTick,250);runDraw();audio();markStep('plan');toast('🗓️ Plan running — '+BLOCKS[0].n,'ok')}
function runNext(){if(AC)blip(880,AC.currentTime,.2,.3,'triangle');
runLog();
let n=RUN.i+1;while(n<BLOCKS.length&&PLAN[n]===0)n++;
if(n>=BLOCKS.length){runEnd();const g=earn('plan',15);saveP();prof();win();conf($('gconf'));toast(g?'🏆 Plan complete! +'+g+' XP':'🏆 Plan complete! (daily plan XP already earned)','ok');return}
RUN.i=n;RUN.left=PLAN[n]*60;RUN.end=Date.now()+RUN.left*1000;runDraw();toast('⏭ Next: '+BLOCKS[n].n)}
function runTick(){if(!RUN.on)return;
if(RUN.paused){RUN.end=Date.now()+RUN.left*1000;return}
const l=Math.max(0,Math.ceil((RUN.end-Date.now())/1000));
if(l>0){if(l!==RUN.left){RUN.left=l;runDraw()}return}
RUN.left=0;runNext()}
function runEnd(){RUN.on=false;RUN.paused=false;clearInterval(RUN.t);RUN.t=null;$('runbox').classList.remove('on');
$('prun').textContent='▶ Run the plan';$('prun').disabled=false;$('rpause').textContent='⏸ Pause';planDraw()}
function runStop(){runLog();runEnd()}
$('prun').onclick=runStart;$('rstop').onclick=()=>{runStop();toast('⏹ Plan stopped')};
$('rskip').onclick=()=>{if(!RUN.on)return;runNext()};
$('rpause').onclick=()=>{if(!RUN.on)return;RUN.paused=!RUN.paused;if(!RUN.paused)RUN.end=Date.now()+RUN.left*1000;$('rpause').textContent=RUN.paused?'▶ Resume':'⏸ Pause'};
