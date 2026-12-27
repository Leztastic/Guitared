/* ═════ RIFF OF THE DAY (v2.13.27) ═════ */
/* One drill from the lessons is picked by today's date (local YYYY-MM-DD, en-CA).
   The 42 riffs take turns, one per day, so the card needs no network and saves nothing. */
const ROTD={pick:null};
function rotdList(){const out=[];ALL.forEach(l=>{if(l.widget)return;(l.drills||[]).forEach(d=>{if(d&&d.notes&&d.notes.length)out.push({l:l,d:d})})});return out}
function rotdDay(ds){const p=String(ds||'').split('-').map(Number);if(p.length!==3||p.some(isNaN))return 0;return Math.floor(Date.UTC(p[0],p[1]-1,p[2])/864e5)}
function rotdIndex(ds){const n=rotdList().length;return n?((rotdDay(ds||today())%n)+n)%n:0}
function rotdPick(ds){const list=rotdList();return list.length?list[rotdIndex(ds)]:null}
function rotdDraw(){const p=rotdPick();ROTD.pick=p;const n=$('rotwName');if(!n)return;
 if(!p){n.textContent='No riffs found';const f=$('rotwFrom');if(f)f.textContent='';return}
 n.textContent=p.d.n;const f=$('rotwFrom');if(f)f.textContent='from '+p.l.t+' · '+p.l.src}
function rotdHear(){const p=rotdPick();if(!p)return;stopPlucks();const t0=audio().currentTime+.06;
 p.d.notes.forEach((m,i)=>pluck(m,t0+i*.3,.9));toast('🔊 '+p.d.n+' — the riff of the day')}
function rotdPlay(){const p=rotdPick();if(!p)return;openLesson(p.l.id,'play');
 /* Open the picked drill, not always the first drill of the lesson. */
 const di=(p.l.drills||[]).indexOf(p.d);if(di>0&&typeof CO!=='undefined'&&CO){CO.di=di;renderPlay()}
 jump('#studio')}
safe(()=>{rotdDraw()},'riff of the day');
if(typeof window!=='undefined'){Object.assign(window,{__gtdRotd:{pick:rotdPick,index:rotdIndex,day:rotdDay,list:rotdList,cur:()=>ROTD.pick,hear:rotdHear,open:rotdPlay,today:today}})}
