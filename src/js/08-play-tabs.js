/* ═════ GUITAR TABS MODULE ═════ */
const TABLIB=[
{"id": "t1", "t": "Open-String Power Riff", "a": "Educational · Rock", "tags": ["power", "rock", "beginner"], "bpm": 110, "desc": "Power chords with the root on the 6th string: E5, G5, A5. Root on the low E, 5th on the A string — one shape, moved.", "tab": "e|------------------------|------------------------|\nB|------------------------|------------------------|\nG|------------------------|------------------------|\nD|------------------------|------------------------|\nA|-2--2--2--2--5--5--5--5-|-2--2--2--2--7--7--7--7-|\nE|-0--0--0--0--3--3--3--3-|-0--0--0--0--5--5--5--5-|"},
{"id": "t2", "t": "Palm-Muted Punk Chug", "a": "Educational · Punk", "tags": ["palm", "punk", "power"], "bpm": 150, "desc": "Tight palm-muted eighth notes on the low E. Keep the pick-hand resting at the bridge.", "tab": "e|------------------------|------------------------|\nB|------------------------|------------------------|\nG|------------------------|------------------------|\nD|------------------------|------------------------|\nA|------------------------|------------------------|\nE|-0--0--0--0--0--0--0--0-|-3--3--3--3--5--5--5--5-|"},
{"id": "t3", "t": "Pentatonic Box 1 Lick", "a": "Educational · Rock", "tags": ["pent", "rock", "lick"], "bpm": 100, "desc": "A minor pentatonic, position 1 (5th fret): up through all six strings, then back down.", "tab": "e|------------------------|-------5--8--8--5-------|------------------------|\nB|------------------------|-5--8--------------8--5-|------------------------|\nG|-------------------5--7-|------------------------|-7--5-------------------|\nD|-------------5--7-------|------------------------|-------7--5-------------|\nA|-------5--7-------------|------------------------|-------------7--5-------|\nE|-5--8-------------------|------------------------|-------------------8--5-|"},
{"id": "t4", "t": "Rock Bend Lick", "a": "Educational · Rock", "tags": ["bend", "rock", "pent"], "bpm": 85, "desc": "A minor pentatonic phrase: D string A, then G string D bent a whole step up to E (7b9) and released (r7). Play the target first, then bend to it. The synth re-picks each note; the bend itself is yours.", "tab": "e|------------------------|\nB|------------------------|\nG|-------7---b9----r7-----|\nD|-7----------------------|\nA|------------------------|\nE|------------------------|"},
{"id": "t5", "t": "Chromatic Spider Walk", "a": "Educational · Warm-up", "tags": ["warmup", "chromatic", "beginner"], "bpm": 70, "desc": "One finger per fret, 1-2-3-4, across all six strings from low E to high e. Slow, clean, no flying fingers.", "tab": "e|------------------------|------------------------|-------------1--2--3--4-|\nB|------------------------|------------------------|-1--2--3--4-------------|\nG|------------------------|-------------1--2--3--4-|------------------------|\nD|------------------------|-1--2--3--4-------------|------------------------|\nA|-------------1--2--3--4-|------------------------|------------------------|\nE|-1--2--3--4-------------|------------------------|------------------------|"},
{"id": "t6", "t": "Slide Power Riff", "a": "Educational · Punk", "tags": ["slide", "punk", "power"], "bpm": 140, "desc": "Slide a power chord up and keep the pressure down: G#5 to A5 is a half step (4 to 5), G5 to A5 is a whole step (3 to 5).", "tab": "e|------------------------|\nB|------------------------|\nG|------------------------|\nD|------------------------|\nA|-6---/7-----5---/7------|\nE|-4---/5-----3---/5------|"},
{"id": "t7", "t": "A Dorian Groove", "a": "Educational · Modes", "tags": ["mode", "dorian", "funk"], "bpm": 95, "desc": "Am7 to D: the F# (the major 6 of A dorian) is the 3rd of the D chord — it is the note that makes this dorian, not aeolian.", "tab": "e|-------------0----------|----------2-------------|\nB|----------1-----1-------|-------3-----3----------|\nG|-------0-----------0----|----2-----------2-----2-|\nD|----2-----------------2-|-0-----------------0----|\nA|-0----------------------|------------------------|\nE|------------------------|------------------------|"},
{"id": "t8", "t": "E Phrygian Dominant Riff", "a": "Educational · Surf / Metal", "tags": ["mode", "phrygdom", "surf", "metal"], "bpm": 120, "desc": "E F G# A B C D. The F natural against the G# is the whole flavour.", "tab": "e|------------------------|------------------------|\nB|------------------------|------------------------|\nG|------------------------|------------------------|\nD|------------------------|------------------------|\nA|------------------------|-------------2--3--5----|\nE|-0--1--4--5--0--1--4--1-|-0--1--4--5-----------0-|"},
{"id": "t9", "t": "Arpeggio Sweep — Am", "a": "Educational · Arpeggios", "tags": ["arp", "sweep", "minor"], "bpm": 80, "desc": "A minor arpeggio, one note per string up and back. Let each note ring just long enough to hear it.", "tab": "e|----------------5-------|------------------------|\nB|-------------5-----5----|------------------------|\nG|----------5-----------5-|------------------------|\nD|-------7----------------|-7----------------------|\nA|----7-------------------|----7-------------------|\nE|-5----------------------|-------5----------------|"},
{"id": "t10", "t": "Drop-D Heavy Riff", "a": "Educational · Metal", "tags": ["power", "metal", "dropd"], "bpm": 130, "desc": "Drop-D tuning (low string tuned down to D). One finger flat across the bottom three strings is a power chord: D5, F5, G5.", "tab": "e|------------------------|------------------------|\nB|------------------------|------------------------|\nG|------------------------|------------------------|\nD|-0--0--0--0--3--3--5--5-|-0--0--0--0--5--5--3--3-|\nA|-0--0--0--0--3--3--5--5-|-0--0--0--0--5--5--3--3-|\nD|-0--0--0--0--3--3--5--5-|-0--0--0--0--5--5--3--3-|"},
{"id": "t11", "t": "Open Chord Progression", "a": "Educational · Rock", "tags": ["chord", "rock", "beginner"], "bpm": 100, "desc": "G – D – Em – C. The four chords that built pop and rock.", "tab": "e|-3--3--2--2--0--0--0--0-|\nB|-0--0--3--3--0--0--1--1-|\nG|-0--0--2--2--0--0--0--0-|\nD|-0--0--0--0--2--2--2--2-|\nA|-2--2--------2--2--3--3-|\nE|-3--3--------0--0-------|"},
{"id": "t12", "t": "Tritone Shock Riff", "a": "Educational · Punk", "tags": ["punk", "tritone", "power"], "bpm": 160, "desc": "E5 to Bb5 — roots six semitones apart. The classic punk/metal horror move.", "tab": "e|------------------------|------------------------|\nB|------------------------|------------------------|\nG|------------------------|------------------------|\nD|------------------------|------------------------|\nA|-2--2--2--2--8--8--8--8-|-2--2--8--8--2--2--8--8-|\nE|-0--0--0--0--6--6--6--6-|-0--0--6--6--0--0--6--6-|"}
];
let customTabs=ar('customTabs');
const TAB={on:false,cur:null,events:[],t0:0,bpm:110,loop:false,band:false,swing:false,triplet:false,vol:.9,bandVol:.7,songUrl:'',cursor:0,total:0,tick:0,raf:null,loopA:0,loopB:0,ramp:false,loopCount:0,_lp:0};
function tabOptsOf(t){if(t&&t.opts)return t.opts;return t&&t.custom?{fit:true,sig:'4/4',snap:''}:{}}
function allTabs(){return TABLIB.concat(bossTabList()).concat(customTabs.map((t,i)=>Object.assign({},t,{id:'c'+i,custom:true})))}
function tabFilter(f){if(f==='all')return allTabs();if(f==='custom')return customTabs.map((t,i)=>Object.assign({},t,{id:'c'+i,custom:true}));
return allTabs().filter(t=>t.tags&&t.tags.indexOf(f)>=0)}
/* opts (custom tabs only): {fit:bool, sig:'4/4'|'3/4'|'5/4'|'6/8'|'7/8', snap:''|'8'|'16'|'T'}.
   fit: every bar between | lines is stretched to exactly one bar of the time signature, so 2- or 4-characters-per-eighth tabs and
   unevenly wide bars keep even timing. Library tabs pass no opts and keep the raw 6-columns-per-beat grid. */
const SIGBEATS={'4/4':4,'3/4':3,'5/4':5,'6/8':3,'7/8':3.5};
function sigBeats(sig){if(SIGBEATS[sig])return SIGBEATS[sig];const m=/^(\d+)\s*\/\s*(\d+)$/.exec(String(sig||'').trim());if(!m)return 4;const b=+m[1],bt=+m[2];return b>0&&bt>0?b*4/bt:4}
function parseTab(text,opts){opts=opts||{};
const lines=String(text||'').replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(l=>/^[ebgda]\|/i.test(l));
if(!lines.length||lines.length%6!==0)return null;
const _st=(typeof st!=='undefined')?st:null;
const _tune=(_st&&_st.tune&&typeof TUNE!=='undefined'&&TUNE[_st.tune])?_st.tune:'std';
const tn=(typeof TUNE!=='undefined'&&TUNE[_tune])?TUNE[_tune].v.slice().reverse():[64,59,55,50,45,40];
if(_tune==='std'&&/^D\|/i.test(lines[5]))tn[5]=38;
let base=tn;if(Array.isArray(opts.tuning)&&opts.tuning.length===6&&opts.tuning.every(x=>Number.isFinite(+x)))base=opts.tuning.map(Number);
const fit=!!opts.fit,B=sigBeats(opts.sig),cpb=Math.round(B*6);
const mxArt=Array.isArray(opts.tuning),str=['','','','','',''],artStr=['','','','','',''],bars=[];let off=0;
for(let b=0;b<lines.length;b+=6){
const rows=lines.slice(b,b+6).map(l=>l.replace(/^[ebgda]\|/i,''));
const clean=rows.map(l=>l.replace(/[|]/g,''));
const seg=rows.map(l=>l.replace(/\|/g,'').replace(/[hp/\\b~()^r]/gi,'-'));
const L=Math.max.apply(null,seg.map(s=>s.length));
const cnt={};rows.forEach(r=>{let pos=0;for(const ch of r){if(ch==='|'){if(pos>0&&pos<=L)cnt[pos]=(cnt[pos]||0)+1}else pos++}});
const top=Math.max(0,...Object.values(cnt)),need=Math.min(3,Math.max(1,top));
const cuts=Object.keys(cnt).map(Number).filter(k=>cnt[k]>=need).sort((x,y)=>x-y);
if(cuts.length){const e=[0].concat(cuts.filter(c=>c<L),[L]);for(let q=0;q<e.length-1;q++)if(e[q+1]>e[q])bars.push({from:off+e[q],to:off+e[q+1],w:e[q+1]-e[q],lined:true})}
else for(let q=0;q<L;q+=cpb)bars.push({from:off+q,to:off+Math.min(L,q+cpb),w:cpb,lined:false});/* no bar lines: keep the raw grid */
seg.forEach((s,k)=>{str[k]+=s+'-'.repeat(L-s.length);if(mxArt)artStr[k]+=(clean[k]||'').slice(0,L)+' '.repeat(Math.max(0,L-(clean[k]||'').length))});off+=L}
const maxLen=str[0].length,events=[];
const barOf=new Int32Array(maxLen).fill(-1);bars.forEach((br,j)=>{for(let i=br.from;i<br.to&&i<maxLen;i++)barOf[i]=j});
const grid=opts.snap==='8'?.5:opts.snap==='16'?.25:opts.snap==='T'?1/3:0;
const raw=[];
for(let i=0;i<maxLen;i++){
const notes=[];
str.forEach((s,k)=>{const c=s[i];
if(c>='0'&&c<='9'){const p=s[i-1];if(p>='0'&&p<='9')return;
let f=parseInt(c,10),dig=1;const n=s[i+1];if(n>='0'&&n<='9'){f=f*10+parseInt(n,10);dig=2}
const ap=mxArt?((artStr[k]||'')[i+dig]||''):s[i+dig];const a=['h','p','b','~'].indexOf(ap)>=0?ap:null;
notes.push({s:k,f:f,m:base[k]+f,art:a})}});
if(notes.length){let v=i;if(fit&&barOf[i]>=0){const br=bars[barOf[i]];v=barOf[i]*cpb+(i-br.from)/br.w*cpb}
if(grid)v=Math.round(v/6/grid)*grid*6;
raw.push({v:v,notes:notes})}}
/* notes snapped onto the same spot share one event (a later note on the same string wins) */
raw.forEach(r=>{const last=events[events.length-1];
if(last&&Math.abs(last.col-r.v)<1e-6){r.notes.forEach(n=>{const j=last.notes.findIndex(x=>x.s===n.s);if(j>=0)last.notes[j]=n;else last.notes.push(n)})}
else events.push({t:events.length,col:r.v,notes:r.notes})});
if(!events.length)return null;
events.cols=fit?Math.max(1,bars.length)*cpb:maxLen;events.beatsPerBar=B;
const lw=bars.filter(x=>x.lined).map(x=>x.w);
events.fit={on:fit,bars:bars.length,min:lw.length?Math.min(...lw):0,max:lw.length?Math.max(...lw):0,cpb:cpb,changed:fit&&lw.some(w=>Math.abs(w-cpb)>1)};
return events}
function renderTabGrid(filter){
const list=tabFilter(filter||'all');
const q=($('tabSearch').value||'').toLowerCase().trim();
const filtered=q?list.filter(t=>(t.t+' '+t.a+' '+(t.tags||[]).join(' ')+' '+t.desc).toLowerCase().indexOf(q)>=0):list;
$('tabGrid').innerHTML=filtered.length?filtered.map(t=>'<div class="tabitem'+(TAB.cur&&TAB.cur.id===t.id?' on':'')+'" data-tid="'+t.id+'"><div class="tm">'+(t.custom?'📝 custom':t.bpm+' BPM')+'</div><b>'+esc(t.t)+'</b><p>'+esc(t.desc||'')+'</p><div class="ttags">'+(t.tags||[]).slice(0,3).map(tg=>'<span class="tt">'+esc(tg)+'</span>').join('')+'</div></div>').join(''):'<p class="sub" style="padding:10px">No tabs match that search.</p>';
$('tabcount').textContent=allTabs().length+' in library · '+customTabs.length+' custom'}
function loadTab(id){
const t=allTabs().find(x=>x.id===id);if(!t)return;
TAB.cur=t;TAB.bpm=t.bpm||110;$('tabBpm').value=TAB.bpm;$('tabBpmV').textContent=TAB.bpm;fillRange($('tabBpm'));
$('tabTitle').textContent=t.t;$('tabArtist').textContent=t.a||'';
$('tabDesc').textContent=t.desc||'';try{tabSkelDraw(t)}catch(e){}
$('tabPre').textContent=t.tab||'';
TAB.events=parseTab(t.tab||'',tabOptsOf(t))||[];
TAB.total=TAB.events.length;TAB.cursor=0;TAB._lp=0;TAB.loopA=0;TAB.loopB=0;
renderTabGrid(currentFilter());
$('tabLib').open=false;
tabShow($('tabs'));$('tabs').scrollIntoView({behavior:'smooth',block:'start'});
tabLoopMarkers();
tabStop();
toast('🎼 Loaded: '+t.t,'ok');tabFloatRefresh()}
function currentFilter(){const on=document.querySelector('.tabfilter.on');return on?on.dataset.f:'all'}
function tabPlay(){
if(TAB.on){tabStop();return}
if(!TAB.cur){toast('Pick a tab first','warn');return}
if(!TAB.events.length){TAB.events=parseTab(TAB.cur.tab||'',tabOptsOf(TAB.cur))||[];TAB.total=TAB.events.length}
if(!TAB.events.length){toast('No playable notes — need 6 lines like e|--0--|','warn');return}
audio();TAB.on=true;TAB.t0=AC.currentTime+.1;TAB.tick=0;TAB.cursor=0;
$('tabPlay').textContent='⏹ Stop';$('tabPlay').classList.add('d');$('tabPlay').classList.remove('p');
if(TAB.songUrl){const a=$('tabAudio');a.currentTime=0;a.play().catch(()=>{})}
tabSchedule();
tabTick();markStep('tabs');tabFloatRefresh()}
function tabStop(){
TAB.on=false;TAB.tick=0;TAB.cursor=0;TAB.t0=0;
clearTimeout(TAB.end);TAB.end=null;
if(TAB.raf){cancelAnimationFrame(TAB.raf);TAB.raf=null}
[TAB.gb,TAB.bb].forEach(b=>{if(b)try{b.disconnect()}catch(e){}});TAB.gb=TAB.bb=null;
stopPlucks();
$('tabPlay').textContent='▶ Play';$('tabPlay').classList.remove('d');$('tabPlay').classList.add('p');
$('tabProg').style.width='0%';
['bvKick','bvSnare','bvHat','bvBass'].forEach(id=>{const e=$(id);if(e)e.classList.remove('go')});
const a=$('tabAudio');if(a){a.pause();a.currentTime=0}tabFloatRefresh()}
/* timing: 6 columns = 1 beat, so 3 characters = one eighth note; a bar is 24 columns */
function tabSchedule(){
if(!TAB.on)return;
const beat=60/TAB.bpm,colSec=TAB.triplet?beat/3:beat/6,last=TAB.events[TAB.events.length-1];
let evs=TAB.events;
const a=TAB.loopA,b=TAB.loopB;
if(b>a){evs=TAB.events.filter(e=>e.col>=a&&e.col<=b)}
const cols=evs.length?(evs[evs.length-1].col-evs[0].col+1):(TAB.events.cols||(last?last.col+1:0));
const span=Math.max(1,cols),endT=TAB.t0+span*colSec;
TAB.span=span;TAB.gb=AC.createGain();TAB.gb.connect(PB);TAB.bb=AC.createGain();TAB.bb.connect(BB);
const baseCol=evs.length?evs[0].col:0;TAB._baseCol=baseCol;
evs.forEach(ev=>{let t=TAB.t0+(ev.col-baseCol)*colSec;{const rc=ev.col-baseCol,ri=Math.round(rc);if(TAB.swing&&Math.abs(rc-ri)<.01&&ri%2===1)t+=colSec*.33}ev.notes.forEach(n=>{let v=TAB.vol;if(n.art==='h'||n.art==='p')v*=.7;pluck(n.m,t,v,TAB.gb);if(n.art==='b'||n.art==='/'){pluck(n.m-1,Math.max(TAB.t0,t-colSec*.12),v*.5,TAB.gb)}if(n.art==='~'){pluck(n.m,t+colSec*.12,v*.45,TAB.gb)}})});
if(TAB.band){let ei=0,low=null;const spb=Math.round((TAB.events.beatsPerBar||4)*4),bars=Math.max(1,Math.ceil(cols/(spb*1.5)));
for(let s=0;s<bars*spb;s++){const t=TAB.t0+s*beat/4;
while(ei<TAB.events.length&&TAB.t0+TAB.events[ei].col*colSec<=t+.001){low=Math.max(28,Math.min.apply(null,TAB.events[ei].notes.map(n=>n.m))-12);ei++}
tabBandHit(s,t,low,spb)}}
clearTimeout(TAB.end);
TAB.end=setTimeout(()=>{if(!TAB.on)return;if(TAB.loop){TAB.loopCount=(TAB.loopCount||0)+1;if(TAB.ramp&&TAB.loopCount%4===0){TAB.bpm=Math.min(200,TAB.bpm+5);if($('tabBpm')){$('tabBpm').value=TAB.bpm;$('tabBpmV').textContent=TAB.bpm;fillRange($('tabBpm'))}toast('↗ Tempo '+TAB.bpm+' BPM','ok')}TAB.t0=Math.max(endT,AC.currentTime+.02);tabSchedule()}else tabStop()},Math.max(50,(endT-AC.currentTime)*1000))}
function tabTick(){
if(!TAB.on)return;
const c=(AC.currentTime-TAB.t0)/(60/TAB.bpm/6);
if(c>=0&&TAB.span)$('tabProg').style.width=cl(c/TAB.span*100,0,100)+'%';
if(TF.win)tabFloatRefresh();
TAB.raf=requestAnimationFrame(tabTick)}
function tabBandHit(s,t,low,spb){spb=spb||16;
const b=s%spb,kick=b===0||b===spb/2,snare=b%8===4,hat=b%2===0;
if(kick)drumKick(t);if(snare)drumSnare(t);if(hat)drumHat(t);
if(low!==null&&kick)drumBass(low,t)}
function bvFlash(id,t,ms){setTimeout(()=>{if(!TAB.on)return;const e=$(id);if(e){e.classList.add('go');setTimeout(()=>e.classList.remove('go'),ms)}},Math.max(0,(t-AC.currentTime)*1000))}
function drumKick(t){
const c=audio(),B=TAB.bb||BB,o=c.createOscillator(),g=c.createGain();
o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);
g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.9*TAB.bandVol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.25);
o.connect(g);g.connect(B);o.start(t);o.stop(t+.3);bvFlash('bvKick',t,90)}
function drumSnare(t){
const c=audio(),B=TAB.bb||BB,buf=c.createBuffer(1,Math.floor(c.sampleRate*.15),c.sampleRate);
const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
const n=c.createBufferSource();n.buffer=buf;
const fl=c.createBiquadFilter();fl.type='highpass';fl.frequency.value=1500;
const g=c.createGain();g.gain.setValueAtTime(.5*TAB.bandVol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.15);
n.connect(fl);fl.connect(g);g.connect(B);n.start(t);n.stop(t+.2);
const o=c.createOscillator(),g2=c.createGain();o.type='triangle';o.frequency.value=180;
g2.gain.setValueAtTime(.3*TAB.bandVol,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.1);
o.connect(g2);g2.connect(B);o.start(t);o.stop(t+.12);bvFlash('bvSnare',t,90)}
function drumHat(t){
const c=audio(),B=TAB.bb||BB,buf=c.createBuffer(1,Math.floor(c.sampleRate*.05),c.sampleRate);
const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
const n=c.createBufferSource();n.buffer=buf;
const fl=c.createBiquadFilter();fl.type='highpass';fl.frequency.value=7000;
const g=c.createGain();g.gain.setValueAtTime(.22*TAB.bandVol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);
n.connect(fl);fl.connect(g);g.connect(B);n.start(t);n.stop(t+.07);bvFlash('bvHat',t,60)}
function drumBass(m,t){
const c=audio(),B=TAB.bb||BB,f=hz(m),o=c.createOscillator(),g=c.createGain();
o.type='sawtooth';o.frequency.value=f;
const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=600;fl.Q.value=2;
g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.4*TAB.bandVol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.22);
o.connect(fl);fl.connect(g);g.connect(B);o.start(t);o.stop(t+.25);bvFlash('bvBass',t,120)}
$('tabGrid').addEventListener('click',e=>{const it=e.target.closest('.tabitem');if(!it)return;loadTab(it.dataset.tid)});
$('tabFilters').addEventListener('click',e=>{const b=e.target.closest('.tabfilter');if(!b)return;
[...$('tabFilters').children].forEach(x=>x.classList.toggle('on',x===b));
renderTabGrid(b.dataset.f)});
$('tabSearch').addEventListener('input',()=>renderTabGrid(currentFilter()));
$('tabPlay').onclick=tabPlay;
$('tabStop').onclick=tabStop;
$('tabBpm').oninput=e=>setTabBpm(e.target.value);
$('tabVol').oninput=e=>{TAB.vol=e.target.value/100;$('tabVolV').textContent=e.target.value+'%';fillRange(e.target)};
$('tabBandVol').oninput=e=>{TAB.bandVol=e.target.value/100;$('tabBandVolV').textContent=e.target.value+'%';fillRange(e.target)};
$('tabBand').onchange=e=>{TAB.band=e.target.checked;$('bandStat').textContent=TAB.band?'synth band on':'synth band off'};
$('tabLoop').onchange=e=>{TAB.loop=e.target.checked;TF.ownsLoop=false;tabFloatRefresh()};
$('tabSwing').onchange=e=>{TAB.swing=e.target.checked};
$('tabTriplet').onchange=e=>{TAB.triplet=e.target.checked};
function tabLoopMarkers(){const bar=$('tabLoopBar');if(!bar)return;const cols=TAB.events&&TAB.events.cols?TAB.events.cols:1;const am=$('tabLoopAmark'),bm=$('tabLoopBmark');if(TAB._lp>=1&&am){am.style.left=(TAB.loopA/Math.max(1,cols-1)*100)+'%';am.style.display='block'}else if(am)am.style.display='none';if(TAB._lp>=2&&bm){bm.style.left=(TAB.loopB/Math.max(1,cols-1)*100)+'%';bm.style.display='block'}else if(bm)bm.style.display='none'}
$('tabLoopBar').addEventListener('click',e=>{const bar=$('tabLoopBar');const rect=bar.getBoundingClientRect();const cols=TAB.events&&TAB.events.cols?TAB.events.cols:1;if(!cols)return;const col=Math.round((e.clientX-rect.left)/rect.width*(cols-1));if(col<0||col>=cols)return;if(TAB._lp===0){TAB.loopA=col;TAB._lp=1}else if(TAB._lp===1){TAB.loopB=Math.max(col,TAB.loopA+1);TAB._lp=2}else{TAB.loopA=col;TAB.loopB=0;TAB._lp=1}
$('tabLoopA').value=TAB.loopA;$('tabLoopB').value=TAB.loopB;tabLoopMarkers();TF.ownsLoop=false;tabFloatFollowMainLoop()});
$('tabLoopA').onchange=e=>{TAB.loopA=Math.max(0,+e.target.value||0);TF.ownsLoop=false;tabFloatFollowMainLoop()};
$('tabLoopB').onchange=e=>{TAB.loopB=Math.max(0,+e.target.value||0);TF.ownsLoop=false;tabFloatFollowMainLoop()};
$('tabRamp').onchange=e=>{TAB.ramp=e.target.checked};
$('tabEdit').onclick=()=>{const w=$('tabEditorWrap');w.style.display=w.style.display==='none'?'block':'none'};
let edMeta={};
$('tabEditorPlay').onclick=()=>{
const txt=$('tabEditor').value;
const o=tabEditorOpts(),ev=parseTab(txt,o);
if(!ev||!ev.length){toast('No notes found in that tab','warn');return}
TAB.cur={t:edMeta.title||'Custom tab',a:edMeta.artist||'You',tab:txt,bpm:TAB.bpm,tags:edMeta.musicxml?['custom','musicxml']:['custom'],desc:edMeta.desc||'Your own tab',opts:o};if(edMeta.skel)TAB.cur.skel=edMeta.skel;tabFitNoteUpdate(ev);try{tabSkelDraw(TAB.cur)}catch(e){}
TAB.events=ev;TAB.total=ev.length;
tabPlay()};
function tabEditorOpts(){const f=$('tabFit'),g=$('tabSig'),n=$('tabSnap'),o={fit:!f||f.value!=='0',sig:g?g.value:'4/4',snap:n?n.value:''};const a=edMeta.tuning;if(Array.isArray(a)&&a.length===6&&a.every(x=>Number.isFinite(+x)))o.tuning=a.map(Number);return o}
function tabFitNoteUpdate(ev){const el=$('tabFitNote');if(!el)return;
 if(!ev){const t=$('tabEditor').value;ev=t.trim()?parseTab(t,tabEditorOpts()):null}
 if(!ev||!ev.fit){el.textContent='';return}
 const f=ev.fit,sig=tabEditorOpts().sig;
 el.textContent=!f.on?'Raw spacing: each character is a sixth of a beat, so bars of different widths play at different speeds.'
  :f.changed?'Fitted '+f.bars+' bar'+(f.bars>1?'s':'')+' ('+f.min+(f.max!==f.min?'–'+f.max:'')+' characters wide) to '+sig+' — timing is now even.'
  :'Bars already match '+sig+' — nothing needed fitting.'}
try{['tabSig','tabFit','tabSnap'].forEach(id=>{const e=$(id);if(e)e.onchange=()=>tabFitNoteUpdate()});
 let tm=0;$('tabEditor').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>tabFitNoteUpdate(),250)})}catch(e){console.warn('RGS init: tab fit note',e)}
$('tabEditorSave').onclick=()=>{
const txt=$('tabEditor').value.trim();
if(!txt){toast('Editor is empty','warn');return}
const name=prompt('Name this tab:',edMeta.title||'My Riff');if(!name)return;
const rec={t:name,a:edMeta.artist||'Custom',tags:edMeta.musicxml?['custom','musicxml']:['custom'],bpm:TAB.bpm,desc:edMeta.desc||'Saved from the editor',tab:txt,opts:tabEditorOpts()};if(edMeta.skel)rec.skel=edMeta.skel;
customTabs.push(rec);
S.set('customTabs',customTabs);
renderTabGrid(currentFilter());
toast('💾 Saved to library','ok')};
$('tabEditorClear').onclick=()=>{$('tabEditor').value='';edMeta={};['title','desc','tuning','skel','musicxml','artist'].forEach(k=>delete $('tabEditor').dataset[k]);const m=$('tabImportMsg');if(m)m.textContent=''};
$('tabSong').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
if(TAB.songUrl)URL.revokeObjectURL(TAB.songUrl);
TAB.songUrl=URL.createObjectURL(f);
const a=$('tabAudio');a.src=TAB.songUrl;a.muted=!sound;
$('tabSongStat').textContent='♪ '+f.name+' — plays with the tab.';
toast('📂 Song loaded','ok')};
$('tabSongEject').onclick=()=>{
const a=$('tabAudio');a.pause();a.removeAttribute('src');a.load();
if(TAB.songUrl){URL.revokeObjectURL(TAB.songUrl);TAB.songUrl=''}
$('tabSong').value='';
$('tabSongStat').textContent='No song loaded — play with the synth or band.';
toast('✕ Song ejected')};/* ═════ SHARE A TAB BY LINK (v2.13.28) ═════ */
/* The tab travels in the hash: #tab=<base64url of a small JSON object>. Nothing leaves the device.
   Only plain fields are packed, and each field is checked again on the way in. */
const TABSIGS=['4/4','3/4','5/4','6/8','7/8'],TABSNAPS=['','8','16','T'];
function tabShData(){
 const edw=$('tabEditorWrap'),ed=$('tabEditor');
 if(edw&&edw.style.display!=='none'&&ed&&ed.value.trim()){
  const txt=ed.value.trim();if(txt.length>3000)return null;
  const o=tabEditorOpts(),out={v:1,t:String(edMeta.title||'Custom tab').slice(0,80),tab:txt,bpm:cl(Math.round(TAB.bpm)||110,40,220),sig:o.sig,fit:!!o.fit,snap:o.snap};
  if(edMeta.artist)out.a=String(edMeta.artist).slice(0,60);if(edMeta.desc)out.d=String(edMeta.desc).slice(0,240);
  if(Array.isArray(o.tuning))out.tun=o.tuning.slice(0,6);return out}
 const c=TAB.cur;if(c&&c.tab){const txt=String(c.tab).trim();if(!txt||txt.length>3000)return null;
  const o=tabOptsOf(c),out={v:1,t:String(c.t||'Tab').slice(0,80),tab:txt,bpm:cl(Math.round(c.bpm||TAB.bpm)||110,40,220),sig:TABSIGS.indexOf(o.sig)>=0?o.sig:'4/4',fit:o.fit!==false,snap:TABSNAPS.indexOf(o.snap)>=0?o.snap:''};
  if(c.a)out.a=String(c.a).slice(0,60);if(c.desc)out.d=String(c.desc).slice(0,240);if(Array.isArray(o.tuning))out.tun=o.tuning.slice(0,6);return out}
 return null}
function tabShB64(s){const u=new TextEncoder().encode(s);let b='';for(let i=0;i<u.length;i++)b+=String.fromCharCode(u[i]);return btoa(b)}
function tabShUnb64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder('utf-8',{fatal:true}).decode(u)}
function tabShEncode(o){return tabShB64(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function tabShDecode(code){if(typeof code!=='string'||!/^[A-Za-z0-9_-]{8,6000}$/.test(code))return null;
 try{let b=code.replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const j=tabShUnb64(b);if(j.length>5000)return null;
  const o=JSON.parse(j);if(!o||typeof o!=='object'||Array.isArray(o)||o.v!==1)return null;
  if(typeof o.tab!=='string'||!o.tab.trim()||o.tab.length>3000)return null;
  const out={t:String(o.t||'Shared tab').slice(0,80),a:(typeof o.a==='string'?o.a.slice(0,60):'Shared link'),d:(typeof o.d==='string'?o.d.slice(0,240):''),tab:o.tab,bpm:cl(Math.round(+o.bpm)||110,40,220),sig:TABSIGS.indexOf(o.sig)>=0?o.sig:'4/4',fit:o.fit!==false,snap:TABSNAPS.indexOf(o.snap)>=0?o.snap:''};
  if(Array.isArray(o.tun)&&o.tun.length===6&&o.tun.every(x=>typeof x==='number'&&Number.isFinite(x)))out.tun=o.tun.map(x=>cl(x,24,86));
  return out}catch(e){return null}}
function tabShLink(){const d=tabShData();if(!d){toast('Open a tab or write one in the editor first','warn');return ''}
 return location.href.split('#')[0]+'#tab='+tabShEncode(d)}
function tabShCopy(){const url=tabShLink();if(!url)return;
 const done=()=>toast('🔗 Tab link copied — it opens this tab','ok');
 const fb=()=>{const t=document.createElement('textarea');t.value=url;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:-9999px';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();ok?done():toast('✕ Could not copy the link','warn')};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,fb);else fb()}
function tabOpenShared(code){const o=tabShDecode(code);if(!o){toast('✕ That tab link is not valid','warn');return false}
 const ev=parseTab(o.tab,{fit:o.fit,sig:o.sig,snap:o.snap,tuning:o.tun});if(!ev||!ev.length){toast('✕ That tab link has no playable notes','warn');return false}
 stopPlucks();if(typeof tabStop==='function')tabStop();
 edMeta={title:o.t,artist:o.a,desc:o.d};if(o.tun)edMeta.tuning=o.tun.slice();
 const w=$('tabEditorWrap');if(w)w.style.display='block';
 const ed=$('tabEditor');if(ed)ed.value=o.tab;
 const sg=$('tabSig');if(sg)sg.value=o.sig;const ft=$('tabFit');if(ft)ft.value=o.fit?'1':'0';const sn=$('tabSnap');if(sn)sn.value=o.snap;
 TAB.bpm=cl(o.bpm,60,200);const bp=$('tabBpm');if(bp){bp.value=TAB.bpm;fillRange(bp)}const bv=$('tabBpmV');if(bv)bv.textContent=TAB.bpm;
 const opts={fit:o.fit,sig:o.sig,snap:o.snap};if(o.tun)opts.tuning=o.tun.slice();
 const t={t:o.t,a:o.a,desc:o.d,tab:o.tab,bpm:TAB.bpm,tags:['custom','shared'],custom:true,opts:opts};
 TAB.cur=t;TAB.events=ev;TAB.total=ev.length;TAB.cursor=0;TAB._lp=0;TAB.loopA=0;TAB.loopB=0;
 const ti=$('tabTitle');if(ti)ti.textContent=o.t;const ar=$('tabArtist');if(ar)ar.textContent=o.a;const de=$('tabDesc');if(de)de.textContent=o.d;const pr=$('tabPre');if(pr)pr.textContent=o.tab;
 const im=$('tabImportMsg');if(im)im.textContent='';
 tabFitNoteUpdate(ev);
 renderTabGrid(currentFilter());
 secOpen($('tabs'));
 toast('🔗 Shared tab loaded: '+o.t,'ok');tabFloatRefresh();return true}
if(typeof window!=='undefined')window.__gtdTabShare={data:tabShData,encode:tabShEncode,decode:tabShDecode,link:tabShLink,copy:tabShCopy,open:tabOpenShared,state:()=>({on:!!TAB.on,cur:TAB.cur?{t:TAB.cur.t,a:TAB.cur.a,bpm:TAB.cur.bpm,tags:(TAB.cur.tags||[]).slice(),opts:TAB.cur.opts||null}:null,events:TAB.events?TAB.events.length:0,total:TAB.total||0})};
const tabShBtn=$('tabEditorShare');if(tabShBtn)tabShBtn.onclick=tabShCopy;
