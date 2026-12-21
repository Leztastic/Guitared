/* ═════ METRONOME ═════ */
const MT={on:false,bpm:100,sub:1,meter:4,step:0,next:0,t:null,q:[],gapOn:false,gapPlay:3,gapMute:1};
/* gap click: play N bars, then M silent bars, repeat. Trains you to hold the tempo yourself. */
function gapMuted(step,sub,meter,on,play,mute){if(!on||play<1||mute<1)return false;const bar=Math.floor(step/(sub*meter));return (bar%(play+mute))>=play}
function gapNote(m){const e=$('gapNote');if(e)e.textContent=m?'🔇 Silent bar — keep the beat yourself':''}
function beats(){$('beats').innerHTML=Array.from({length:MT.meter},(_,i)=>'<span class="bd'+(i===0?' a':'')+'"></span>').join('')}
function sched(){const c=AC;if(MT.next<c.currentTime-.06){MT.next=c.currentTime+.05;MT.step=0;MT.q.length=0}
while(MT.next<c.currentTime+.12){const ib=MT.step%MT.sub===0,bi=Math.floor(MT.step/MT.sub)%MT.meter,ac=ib&&bi===0,mu=gapMuted(MT.step,MT.sub,MT.meter,MT.gapOn,MT.gapPlay,MT.gapMute);
const md=ib&&((MT.meter===6&&bi===3)||(MT.meter===7&&(bi===2||bi===4))),f=ac?1568:md?1318:ib?1046:784,g=ac?.5:md?.42:ib?.34:.16,o=mu?null:c.createOscillator(),gn=mu?null:c.createGain();
if(!mu){o.type='square';o.frequency.value=f;gn.gain.setValueAtTime(.0001,MT.next);gn.gain.linearRampToValueAtTime(g,MT.next+.005);
gn.gain.exponentialRampToValueAtTime(.0001,MT.next+.05);o.connect(gn);gn.connect(MB);o.start(MT.next);o.stop(MT.next+.1)}
MT.q.push({t:MT.next,b:ib?bi:-1,a:ac,m:mu});MT.next+=60/MT.bpm/MT.sub*(MT.meter===6?1/3:MT.meter===7?1/2:1);MT.step++}}
function mstart(){const c=audio();MT.on=true;MT.step=0;MT.q=[];MT.next=c.currentTime+.06;MT.t=setInterval(sched,25);
$('mtog').textContent='⏸ Stop';$('mtog').classList.add('d');$('mtog').classList.remove('p');markStep('metro');navNow();if(typeof ampClickDraw==='function'&&window.__gtdAmp)ampClickDraw()}
function mstop(){MT.on=false;clearInterval(MT.t);MT.t=null;MT.q=[];gapNote(false);$('mtog').textContent='▶ Start';$('mtog').classList.remove('d');$('mtog').classList.add('p');
[...$('beats').children].forEach(d=>d.classList.remove('hit','acc'));navNow();if(typeof ampClickDraw==='function'&&window.__gtdAmp)ampClickDraw()}
$('mtog').onclick=()=>MT.on?mstop():mstart();
function setBpm(v){MT.bpm=cl(Math.round(v),30,240);$('bpm').textContent=MT.bpm;$('bpmr').value=MT.bpm;fillRange($('bpmr'));hwTags();if(!HW.on)hwBuild();navNow();const acb=$('ampClickBpm');if(acb&&document.activeElement!==acb)acb.value=MT.bpm;if(typeof ampClickDraw==='function'&&window.__gtdAmp)ampClickDraw()}
$('bpmr').oninput=e=>setBpm(+e.target.value);
function hold(b,fn){let iv=null,to=null,h=false;const clr=()=>{clearTimeout(to);clearInterval(iv);iv=to=null};
b.addEventListener('pointerdown',()=>{h=false;to=setTimeout(()=>{h=true;iv=setInterval(fn,70)},450)});
['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,clr));
b.addEventListener('click',()=>{if(h){h=false;return}fn()})}
hold($('bminus'),()=>setBpm(MT.bpm-1));hold($('bplus'),()=>setBpm(MT.bpm+1));
$('subs').onclick=e=>{const b=e.target.closest('button');if(!b)return;MT.sub=+b.dataset.s;MT.step=0;[...$('subs').children].forEach(x=>x.classList.toggle('on',x===b))};
$('meter').onchange=e=>{MT.meter=+e.target.value;MT.step=0;beats()};
let taps=[];
$('tap').onclick=()=>{const n=performance.now();taps=taps.filter(t=>n-t<2500);taps.push(n);
if(taps.length>=2){let s=0;for(let i=1;i<taps.length;i++)s+=taps[i]-taps[i-1];setBpm(60000/(s/(taps.length-1)))}
if(taps.length>5)taps.shift();$('tap').textContent='👆 '+taps.length;clearTimeout($('tap')._t);$('tap')._t=setTimeout(()=>{$('tap').textContent='👆 Tap';taps=[]},2600)};
function mvis(){if(!AC||!MT.on)return;const n=AC.currentTime;
while(MT.q.length&&MT.q[0].t<=n){const e=MT.q.shift(),r=$('ring');gapNote(e.m);if(!e.m){r.classList.remove('go');void r.offsetWidth;r.classList.add('go')}
if(e.b>=0&&!e.m){const d=$('beats').children[e.b];if(d){d.classList.add('hit');if(e.a)d.classList.add('acc');setTimeout(()=>d.classList.remove('hit','acc'),140)}}}}
