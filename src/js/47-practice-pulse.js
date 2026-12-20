/* ── 4/4 pulse trainer ── */
const PT={on:false,stage:0,bpm:70,next:0,step:0,t:null,raf:0,q:[],slots:[],taps:[],cur:-1};
const PT_ST=[
 {sub:1,why:'<b>4/4</b> is two numbers. The top <b>4</b> means four beats in every bar. The bottom <b>4</b> means each beat is a quarter note. Press Start and listen: one bar is four beats, and beat <b>1</b> is the strong one. Everything in rhythm guitar hangs on this.',cells:['1','2','3','4']},
 {sub:1,why:'Say it out loud with the click: <b>ONE</b> two three four, <b>ONE</b> two three four. Tap along (Space or the button) and watch how close you land to each number.',cells:['1','2','3','4']},
 {sub:2,why:'Between each beat sits an <b>&amp;</b> (the half-beat), so a bar is 1 &amp; 2 &amp; 3 &amp; 4 &amp;. Say all eight. Down on the number, up on the &amp;.',cells:['1','&','2','&','3','&','4','&']},
 {sub:2,why:'Now your strumming hand does the counting: <b>↓</b> on every number, <b>↑</b> on every &amp;, non-stop, like a pendulum. Hit the strings or miss them, but never stop. Chords can be wrong while you learn; the arm must keep swinging.',cells:['1','&','2','&','3','&','4','&']}];
function ptDrawStage(){const st=PT_ST[PT.stage];$('ptWhy').innerHTML=st.why;
 $('ptBar').innerHTML=st.cells.map((c,i)=>'<div class="ptc'+(c==='&'?' half':'')+'" data-i="'+i+'"><u>'+(PT.stage>=2?(c==='&'?'↑':'↓'):'')+'</u><b>'+(c==='&'?'&amp;':c)+'</b></div>').join('');
 [...$('ptStages').children].forEach(b=>{const on=+b.dataset.s===PT.stage;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
 $('ptCount').textContent='·';$('ptMsg').textContent=''}
function ptStage(n){const was=PT.on;if(was)ptStop();PT.stage=cl(n|0,0,3);S.set('pulseStage',PT.stage);PT.taps=[];ptDrawStage()}
function ptSched(){const c=AC,st=PT_ST[PT.stage],sub=st.sub,spb=4*sub,dur=60/PT.bpm/sub;
 if(PT.next<c.currentTime-.06){PT.next=c.currentTime+.05;PT.step=0;PT.q.length=0}
 while(PT.next<c.currentTime+.12){const k=PT.step%spb,beat=k%sub===0;
  blip(k===0?1046:beat?784:523,PT.next,.06,beat?.5:.2,'square');
  PT.q.push({t:PT.next,k:k,beat:beat});PT.slots.push({t:PT.next,k:k,beat:beat});if(PT.slots.length>48)PT.slots.shift();
  PT.step++;PT.next+=dur}}
function ptVis(){if(!PT.on)return;const c=AC;while(PT.q.length&&PT.q[0].t<=c.currentTime){const e=PT.q.shift();PT.cur=e.k;
  const cells=$('ptBar').children;[...cells].forEach((el,i)=>el.classList.toggle('on',i===e.k));
  $('ptCount').textContent=PT.stage<2?String(e.k+1):(e.beat?String(e.k/2+1):'&')}
 PT.raf=requestAnimationFrame(ptVis)}
function ptStart(){const c=audio();try{if(c.resume)c.resume()}catch(e){}PT.on=true;PT.next=0;PT.step=0;PT.q=[];PT.slots=[];PT.taps=[];
 $('ptGo').textContent='■ Stop';$('ptGo').classList.remove('p');PT.t=setInterval(ptSched,25);ptSched();cancelAnimationFrame(PT.raf);PT.raf=requestAnimationFrame(ptVis)}
function ptStop(){PT.on=false;clearInterval(PT.t);cancelAnimationFrame(PT.raf);PT.q=[];$('ptGo').textContent='▶ Start';$('ptGo').classList.add('p');
 [...$('ptBar').children].forEach(el=>el.classList.remove('on'));$('ptCount').textContent='·'}
/* tap feedback: how far is each tap from the nearest scheduled beat (the heard click is the scheduled time plus output latency) */
function ptTapAt(t){const lat=(AC&&(AC.outputLatency||AC.baseLatency))||0;let best=null;
 for(const s of PT.slots){if(PT.stage<2&&!s.beat)continue;const d=t-(s.t+lat);if(best===null||Math.abs(d)<Math.abs(best))best=d}
 if(best===null||Math.abs(best)>.35)return null;PT.taps.push(best*1000);if(PT.taps.length>8)PT.taps.shift();
 const a=PT.taps,avg=a.reduce((x,y)=>x+y,0)/a.length,sd=Math.sqrt(a.reduce((x,y)=>x+(y-avg)*(y-avg),0)/a.length);
 const word=Math.abs(avg)<25?'right on the beat':avg>0?'a touch late':'a touch early';
 $('ptMsg').textContent='Last '+a.length+' taps: '+(avg>0?'+':'')+Math.round(avg)+' ms ('+word+'), steadiness ±'+Math.round(sd)+' ms'+(a.length>=6&&Math.abs(avg)<35&&sd<40?' — nice, that is steady.':'');
 return{off:best*1000,avg:avg,sd:sd}}
function ptTap(){if(!PT.on||!AC)return;return ptTapAt(AC.currentTime)}
function ptDone(){if(PT.stage<3){ptStage(PT.stage+1);return}
 const first=!S.get('pulseDone',false);S.set('pulseDone',true);let g=0;if(first){try{g=earn('pulse',10)}catch(e){}}
 ptStop();$('ptMsg').textContent='You can count a bar, split it in two and keep your hand swinging. Try it with chords in Song Mode with the keep-moving score on.';try{if(typeof firstStepsApply==='function')firstStepsApply()}catch(e){}toast('🧭 Pulse trainer complete'+(g?' · +'+g+' XP':''),'ok')}
safe(()=>{if(!$('ptGo'))return;PT.stage=cl(+S.get('pulseStage',0)||0,0,3);PT.bpm=cl(+S.get('pulseBpm',70)||70,40,120);$('ptBpm').value=PT.bpm;$('ptBpmv').textContent=PT.bpm;ptDrawStage();
 $('ptStages').onclick=e=>{const b=e.target.closest('button');if(b)ptStage(+b.dataset.s)};
 $('ptGo').onclick=()=>PT.on?ptStop():ptStart();$('ptTap').onclick=ptTap;$('ptDone').onclick=ptDone;
 $('ptBpm').oninput=()=>{PT.bpm=+$('ptBpm').value;$('ptBpmv').textContent=PT.bpm;S.set('pulseBpm',PT.bpm);if(typeof fillRange==='function')fillRange($('ptBpm'))};
 document.addEventListener('keydown',e=>{if(e.code==='Space'&&PT.on&&!e.repeat&&!/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test((e.target&&e.target.tagName)||'')){e.preventDefault();ptTap()}})},'pulse trainer');

