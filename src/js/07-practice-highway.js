/* ═════ RHYTHM HIGHWAY ═════ */
const HWH=186,HITX=150,LANEY=i=>26+i*27;
const HW={on:false,mic:false,guide:true,sync:false,src:'pent',spd:180,den:2,len:32,w:1000,notes:[],score:0,combo:0,hits:0,perf:0,judged:0,last:0,url:'',built:false,done:false};
const SRCN={pent:'Minor pentatonic riff',maj:'Major scale run',power:'Power-chord drive',chrom:'Chromatic warm-up',neck:'Whatever the neck shows'};
function hwLeft(){return HW.notes.filter(n=>!n.judged).length}
function hwTags(){$('hwTagSrc').textContent=SRCN[HW.src];$('hwTagKey').textContent=KEYS[st.key]+' · '+MT.bpm+' BPM';
$('hwTagIn').textContent=HW.mic?'🎤 Real guitar':'⌨️ Keys 1–6 / click a lane';
$('hwTagLeft').textContent=(HW.notes.length?hwLeft():HW.len)+' notes'}
function hwGear(){const g=$('hwGear');if(g)g.textContent='⚙️ '+HW.spd+' BPM · '+['','1/4','1/8','1/8T'][HW.den]+' · '+HW.len+' notes'}
function hwShell(){
const W=HW.w;
let s='<rect x="0" y="0" width="'+W+'" height="'+HWH+'" fill="var(--bg)"/>';
for(let i=0;i<6;i++){const y=LANEY(i);
s+='<rect class="hwlane'+(i%2?' alt':'')+'" x="0" y="'+(y-13)+'" width="'+W+'" height="26" rx="6"/>';
s+='<line class="hwline" x1="0" y1="'+(y+13.5)+'" x2="'+W+'" y2="'+(y+13.5)+'"/>';
s+='<text class="hwlbl" x="8" y="'+(y+4)+'">'+(6-i)+'</text>';
s+='<text class="hwkey" x="'+(HITX-36)+'" y="'+(y+4)+'">'+(i+1)+'</text>';
s+='<rect class="hwflash" id="hwf'+i+'" x="'+(HITX-30)+'" y="'+(y-13)+'" width="60" height="26" rx="7"/>'}
s+='<rect class="hwzone" x="'+(HITX-30)+'" y="8" width="60" height="170" rx="9"/>';
s+='<line class="hwhit" x1="'+HITX+'" y1="8" x2="'+HITX+'" y2="178"/>';
s+='<text class="hwjudge" id="hwj" x="'+HITX+'" y="16"></text>';
s+='<g id="hwnotes"></g><g id="hwtgts">';
for(let i=0;i<6;i++)s+='<rect class="hwtgt" data-lane="'+i+'" x="0" y="'+(LANEY(i)-14)+'" width="'+W+'" height="28"><title>Lane '+(i+1)+' — string '+(6-i)+'</title></rect>';
s+='</g>';
const v=$('rdsvg');v.setAttribute('viewBox','0 0 '+W+' '+HWH);v.innerHTML=s;HW.built=true}
function hwPattern(){
const k=st.key,tn=TUNE[st.tune].v,out=[];
let ivs;
if(HW.src==='pent')ivs=[0,3,5,7,10,7,5,3];
else if(HW.src==='maj')ivs=[0,2,4,5,7,9,11,12];
else if(HW.src==='power')ivs=[0,7,0,7,5,12,5,12];
else if(HW.src==='chrom')ivs=[0,1,2,3,4,3,2,1];
else ivs=(SETS[st.mode].v||[0,2,4,5,7,9,11]).concat([12]);
const gap=Math.max(HW.src==='chrom'?46:36,HW.spd*(60/MT.bpm)/HW.den);
for(let i=0;i<HW.len;i++){
const iv=ivs[i%ivs.length],pc=(k+iv)%12;
const lane=HW.src==='power'?(i%3):HW.src==='chrom'?0:(i%6);
let midi=tn[lane]+((pc-tn[lane]%12+12)%12);
if(iv>=12)midi+=12;
while(midi>tn[lane]+16)midi-=12;
while(midi<tn[lane])midi+=12;
out.push({x:HITX+250+i*gap,lane:lane,midi:midi,pc:midi%12,label:spellIn(midi%12,k,HW.src==='neck'?st.mode:'major'),judged:false,el:null})}
return out}
function hwBuild(){
HW.w=Math.max(640,Math.round($('hway').clientWidth)||1000);
hwShell();
const layer=$('hwnotes');layer.innerHTML='';
HW.notes=hwPattern();HW.done=false;
HW.notes.forEach(n=>{
const g=document.createElementNS('http://www.w3.org/2000/svg','g');
g.setAttribute('class','hwn');g.setAttribute('transform','translate('+n.x+','+LANEY(n.lane)+')');
const iv=(n.pc-st.key+12)%12,c=cls(iv,st.mode==='free'?'major':st.mode);
const col=c==='k0'?'root':c==='k3'?'third':c==='k5'?'four':c==='k7'?'five':c==='k10'?'sev':'scl';
g.innerHTML='<rect x="-22" y="-11" width="44" height="22" rx="7" fill="var(--'+col+')"/><text dy="4">'+n.label+'</text>';
layer.appendChild(g);n.el=g});
HW.score=0;HW.combo=0;HW.maxCombo=0;HW.hits=0;HW.perf=0;HW.judged=0;HWST.reset();hwStats();hwTags();hwGear()}
function hwInvalidate(){if(HW.on){hwPause();hwBuild();$('hwMsg').textContent='Neck changed — the run was rebuilt. Press Resume when ready.';toast('🛣️ Highway rebuilt for the new neck','warn')}else if(HW.built)hwBuild()}
function hwStats(){$('hwScore').textContent=HW.score;$('hwCombo').textContent='×'+HW.combo;
$('hwAcc').textContent=HW.judged?Math.round(HW.hits/HW.judged*100)+'%':'—';$('hwBest').textContent=P.hwbest}
function hwJudge(txt,col){const j=$('hwj');if(!j)return;j.textContent=txt;j.setAttribute('fill','var(--'+col+')');
j.classList.remove('go');void j.getBoundingClientRect();j.classList.add('go')}
function hwFlash(l){const f=$('hwf'+l);if(!f)return;f.classList.remove('go');void f.getBoundingClientRect();f.classList.add('go')}
function hwMark(n,grade){
if(n.judged)return;
n.judged=true;HW.judged++;
if(n.el){n.el.classList.add('gone');const t=n.el;setTimeout(()=>{if(t.parentNode)t.parentNode.removeChild(t)},220)}
if(grade==='miss'){HW.combo=0;hwJudge('MISS','bad');bad();
 if(typeof BOSS!=='undefined'&&BOSS.live){
  BOSS.lives=Math.max(0,BOSS.lives-1);bossUpdateLives();
  const hc=$('highway');if(hc){hc.classList.remove('shake');void hc.offsetWidth;hc.classList.add('shake');setTimeout(()=>hc.classList.remove('shake'),320)}
  if(BOSS.lives<=0&&!BOSS.lost){BOSS.lost=true;HW.on=false;HW.last=0;HW.done=true;setTimeout(()=>{if(typeof bossResolve==='function')bossResolve(false,HW.judged?Math.round(HW.hits/HW.judged*100):0)},0)}
 }}
else{HW.hits++;HW.combo++;if(HW.combo>HW.maxCombo)HW.maxCombo=HW.combo;const base=grade==='perfect'?100:60;if(grade==='perfect')HW.perf++;
 if(typeof BOSS!=='undefined'&&BOSS.live){const hc=$('highway');if(hc){hc.classList.remove('shake');void hc.offsetWidth;hc.classList.add('shake');setTimeout(()=>hc.classList.remove('shake'),320)}}
HW.score+=base+HW.combo*5;hwJudge(grade==='perfect'?'PERFECT':'GOOD',grade==='perfect'?'ok':'warn');
if(!HW.mic)blip(grade==='perfect'?1046:784,AC.currentTime,.1,.22,'sine')}
hwStats();hwTags();
if(HW.judged>=HW.notes.length)hwFinish()}
function hwNearest(lane,pc){
let best=null,bd=1e9;
HW.notes.forEach(n=>{if(n.judged)return;if(lane!=null&&n.lane!==lane)return;if(pc!=null&&n.pc!==pc)return;
const d=Math.abs(n.x+(pc!=null?HW.spd*(MIC.hwLat||0)/1000:0)-HITX);if(d<bd&&d<HW.spd*.22){bd=d;best=n}});
return best?{n:best,d:bd}:null}
function hwStrike(lane){
if(!HW.on){hwFlash(lane);pluck(TUNE[st.tune].v[lane]);return}
hwFlash(lane);const f=hwNearest(lane,null);
if(!f){HW.combo=0;hwJudge('—','mut');hwStats();return}
hwMark(f.n,f.d<HW.spd*.09?'perfect':'good')}
function hwFeed(r,n){
if(!HW.on||!r)return;if(performance.now()<busy){HWST.feed(null,n);return}
const e=HWST.feed(r,n);if(!e)return;
const f=hwNearest(null,e.pc);
if(f){hwFlash(f.n.lane);hwMark(f.n,f.d<HW.spd*.1?'perfect':'good')}
else{HW.combo=0;hwJudge('off-beat','mut');hwStats()}}
function hwTick(now){
if(!HW.on)return;
const dt=Math.min(.05,(now-(HW.last||now))/1000);HW.last=now;
const dx=HW.spd*dt;
for(let i=0;i<HW.notes.length;i++){const n=HW.notes[i];if(n.judged)continue;
const px=n.x;n.x-=dx;
if(HW.guide&&!HW.mic&&px>=HITX&&n.x<HITX)pluck(n.midi,null,.7);
if(n.el)n.el.setAttribute('transform','translate('+n.x.toFixed(1)+','+LANEY(n.lane)+')');
if(n.x<HITX-HW.spd*(.24+(HW.mic?(MIC.hwLat||0)/1000:0)))hwMark(n,'miss');
if(!HW.on)break}}
async function hwStart(){
if(HW.on){hwPause();return}
if(HW.mic){try{await micGet('highway')}catch(x){MIC.users.delete('highway');HW.mic=false;$('hwMic').checked=false;
toast('🎤 '+micErrText(x)+' Switched to keys — hit 1–6.','warn')}}
if(!HW.built||!HW.notes.length||HW.done)hwBuild();
audio();HW.on=true;HW.last=performance.now();
$('hwStart').textContent='⏸ Pause';$('hwStart').classList.add('d');$('hwStart').classList.remove('p');
$('hwMsg').innerHTML=HW.mic?'🎤 Listening — play each note as it crosses the line.':'Hit <kbd>1</kbd>–<kbd>6</kbd> or click a lane the moment a note reaches the amber line.';
markStep('highway');hwTags()}
function hwPause(){if(!HW.on)return;const boss=!!(typeof BOSS!=='undefined'&&BOSS.live);HW.on=false;HW.last=0;$('hwStart').textContent='▶ Resume';$('hwStart').classList.remove('d');$('hwStart').classList.add('p');
$('hwMsg').textContent=boss?'Attempt ended — the check keeps the score.':'Paused. Resume when you are ready — nothing is lost.';
if(boss)bossAbandon()}
function hwStop(){HW.on=false;HW.last=0;micPut('highway');$('hwStart').textContent='▶ Start run';$('hwStart').classList.remove('d');$('hwStart').classList.add('p')}
function hwReset(){if(typeof BOSS!=='undefined'&&BOSS.live)bossAbandon();hwStop();stopPlucks();hwBuild();$('hwMsg').innerHTML='Fresh run. Press <b>Start</b> and hit <kbd>1</kbd>–<kbd>6</kbd> on the line.'}
function hwFinish(){
if(HW.done)return;HW.done=true;
hwStop();const acc=HW.judged?Math.round(HW.hits/HW.judged*100):0;rqHw(HW.src,acc);
const first=HW.score>P.hwbest;if(first)P.hwbest=HW.score;
const xp=earn('hw',Math.max(4,Math.round(HW.score/40)));saveP();prof();hwStats();
const boss=!!(typeof BOSS!=='undefined'&&BOSS.live);
if(!boss&&HW.judged>=4){try{dailyHook('hw')}catch(e){}}
if(!boss)takeResult('highway',{src:HW.src,score:HW.score,accuracy:acc,hits:HW.hits,judged:HW.judged,perfect:HW.perf,maxCombo:HW.maxCombo,bpm:MT.bpm,den:HW.den,len:HW.len,micInput:HW.mic});
if(!boss){if(acc>=70){win();conf($('hwconf'))}else lose()}
if(boss)bossResolve(bossPass(HW.hits,HW.judged),acc);
$('hwMsg').innerHTML='<b>'+(acc>=70?'Run cleared 🏆':'Run finished')+'</b> — '+HW.hits+'/'+HW.judged+' hit ('+acc+'%), '+HW.perf+' perfect. +'+xp+' XP'+(first?' · new best!':'')+'. Press <b>Restart</b> to go again.';
toast('🛣️ Highway: '+acc+'% accuracy · +'+xp+' XP',acc>=70?'ok':'warn')}
$('hwSrc').onchange=e=>{HW.src=e.target.value;hwReset()};
$('hwSpd').oninput=e=>{HW.spd=+e.target.value;$('hwSpdv').textContent=HW.spd;fillRange(e.target);hwGear();if(!HW.on)hwBuild()};
$('hwDen').oninput=e=>{HW.den=+e.target.value;$('hwDenv').textContent=['','1/4','1/8','1/8T'][HW.den];fillRange(e.target);hwGear();if(!HW.on)hwBuild()};
$('hwLen').oninput=e=>{HW.len=+e.target.value;$('hwLenv').textContent=HW.len;fillRange(e.target);hwGear();if(!HW.on)hwBuild()};
$('hwGuide').onchange=e=>{HW.guide=e.target.checked;
if(HW.guide&&HW.mic){HW.mic=false;$('hwMic').checked=false;micPut('highway');hwTags();toast('Guide sound on — mic input off so it cannot hear itself','warn')}};
$('hwMic').onchange=e=>{HW.mic=e.target.checked;
if(HW.mic){HW.guide=false;$('hwGuide').checked=false;toast('🎤 Mic input on — guide sound off. Keys still work too.','ok')}
else micPut('highway');
hwTags()};
$('rdsvg').addEventListener('pointerdown',e=>{const t=e.target.closest('[data-lane]');if(!t)return;
$('hway').focus();hwStrike(+t.dataset.lane)});
$('hwFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
if(HW.url)URL.revokeObjectURL(HW.url);
HW.url=URL.createObjectURL(f);const a=$('hwAudio');a.src=HW.url;a.muted=!sound;a.loop=true;
$('hwTrack').textContent='♪ '+f.name+' — loops while you play.';toast('📂 Track loaded','ok')};
$('hwSync').onchange=e=>{HW.sync=e.target.checked;const a=$('hwAudio');
if(HW.sync&&!a.getAttribute('src')){HW.sync=false;e.target.checked=false;toast('Load a track first','warn');return}
if(HW.sync){a.onplay=()=>{if(!HW.on)hwStart()};a.onpause=()=>{if(HW.on)hwPause()};toast('🔗 Highway follows the track','ok')}
else{a.onplay=null;a.onpause=null}};
$('hwAudio').addEventListener('error',()=>{if($('hwAudio').getAttribute('src'))toast('That file could not be decoded — try an MP3 or WAV','bad')});
new ResizeObserver(()=>{const w=Math.max(640,Math.round($('hway').clientWidth)||1000);
if(Math.abs(w-HW.w)<8)return;
if(HW.on){hwPause();hwBuild();$('hwMsg').textContent='Window resized — the run was rebuilt. Press Resume.'}
else if(HW.built)hwBuild()}).observe($('hway'));


$("hwCopy").onclick=()=>{const acc=HW.judged?Math.round(HW.hits/HW.judged*100):0;copyScoreCard("Rhythm Highway ("+today()+")",HW.score,HW.maxCombo,acc,today(),$("hwCopy"))};
