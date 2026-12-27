/* ═════ WEB MIDI INPUT ═════ */
/* Lets a MIDI guitar/controller feed notes straight into the coach (and tuner) instead of the
   microphone. Falls back to the mic when no MIDI device is available. */
const MIDI={on:false,access:null,inputs:[],mode:'mic',error:'',status:'MIDI off'};
function midiStatusText(){return MIDI.on?'MIDI: '+MIDI.inputs.length+' input'+(MIDI.inputs.length===1?'':'s'):(MIDI.access?'MIDI off':(navigator.requestMIDIAccess?'MIDI unavailable':'MIDI not supported'))}
function midiUpdateStatus(){MIDI.status=midiStatusText();
 const ids=['cmidi','midiStatus','midi','midiIndicator'];
 ids.forEach(id=>{const el=(typeof $==='function')?$(id):null;if(el)el.textContent=MIDI.status});
 if(typeof MIDI!=='undefined' && typeof window!=='undefined'){try{window.MIDI=MIDI}catch(e){}}}
async function midiInit(){if(!navigator.requestMIDIAccess)return false;
 if(MIDI.access){midiAttach();midiUpdateStatus();return true}
 try{MIDI.access=await navigator.requestMIDIAccess({sysex:false});midiAttach();
  if(MIDI.access)MIDI.access.onstatechange=midiAttach;MIDI.error='';midiUpdateStatus();return true}
 catch(e){MIDI.access=null;MIDI.error=(e&&e.message)||'MIDI unavailable';MIDI.mode='mic';midiUpdateStatus();return false}}
function midiAttach(){MIDI.inputs=[];if(!MIDI.access)return;
 MIDI.access.inputs.forEach(inp=>{inp.onmidimessage=midiMsg;MIDI.inputs.push(inp)});
 midiUpdateStatus()}
function midiFeedNote(midi,vel){if(!MIDI.on)return;
 const pc=midi%12,hzv=440*Math.pow(2,(midi-69)/12);
 try{MIC.cur={midi:midi,pc:pc,cents:0,hz:hzv,t:performance.now()}}catch(x){}
 if(typeof coachFeed==='function' && typeof CO!=='undefined' && CO.on){
   try{coachFeed({midi:midi,pc:pc,cents:0,hz:hzv},performance.now())}catch(x){}}}
function midiMsg(e){if(!MIDI.on||!e.data||e.data.length<3)return;
 const st=e.data[0]&0xf0,note=e.data[1],vel=e.data[2];
 if(st===0x90 && vel>0){midiFeedNote(note,vel)}
 else if(st===0x80 || (st===0x90 && vel===0)){/* note off: nothing to do */}}
function midiStart(){MIDI.on=true;MIDI.mode='midi';MIDI.error='';midiUpdateStatus()}
function midiStop(){MIDI.on=false;MIDI.mode='mic';midiUpdateStatus()}
/* Basic simulation hook for manual/automated verification without hardware. */
function midiSimulate(midi){const n=+midi;if(!Number.isFinite(n))return false;
 MIDI.error='';try{MIC.cur={midi:n,pc:n%12,cents:0,hz:440*Math.pow(2,(n-69)/12),t:performance.now()}}catch(x){}
 if(typeof coachFeed==='function' && typeof CO!=='undefined' && CO.on){
   try{coachFeed({midi:n,pc:n%12,cents:0,hz:440*Math.pow(2,(n-69)/12)},performance.now())}catch(x){}}
 return true}
/* aliases */
const midiSim=midiSimulate,simulateMIDI=midiSimulate,midiSimulateNote=midiSimulate;
if(typeof window!=='undefined'){try{window.midiSimulate=midiSimulate;window.midiSim=midiSim;window.simulateMIDI=simulateMIDI;window.MIDI=MIDI}catch(e){}}/* ═════ NECK ═════ */
const NUT=104,SPAN=1000,PAD=40,TOP=26,GAP=34,BT=10,BBOT=212,VH=252;
function cls(iv,m){const s=SETS[m]||SETS.major;if(m==='free')return'kf';if(!s.v||s.v.indexOf(iv)<0)return'gh';
if(iv===0)return'k0';if(iv===3||iv===4)return'k3';if(iv===5)return'k5';if(iv===7)return'k7';if(iv===10||iv===11)return'k10';return'ks'}
function board(c){const tn=TUNE[c.tune].v,F=c.frets,W=NUT+SPAN+PAD,U=c.uid;
const fx=n=>NUT+SPAN*Math.pow(n/F,.82),dx=f=>f===0?NUT-30:(fx(f-1)+fx(f))/2,sy=s=>TOP+(5-s)*GAP,X=x=>c.lefty?W-x:x;
const end=fx(F)+16,pos={},hiM=c.hiM||null,hiI=c.hiI||null,has=!!(hiM||hiI);
let s='<defs><linearGradient id="w'+U+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--w1)"/><stop offset=".5" stop-color="var(--w2)"/><stop offset="1" stop-color="var(--w2)"/></linearGradient>'+
'<linearGradient id="m'+U+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--mt2)"/><stop offset=".5" stop-color="var(--mt1)"/><stop offset="1" stop-color="var(--mt2)"/></linearGradient>'+
'<linearGradient id="s'+U+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="'+VH+'"><stop offset="0" stop-color="var(--mt1)"/><stop offset="1" stop-color="var(--mt2)"/></linearGradient></defs>';
const wx=Math.min(X(NUT),X(end));
s+='<rect class="wood" x="'+wx+'" y="'+BT+'" width="'+(end-NUT)+'" height="'+(BBOT-BT)+'" rx="10" fill="url(#w'+U+')"/>';
for(let i=0;i<5;i++)s+='<line x1="'+(wx+8)+'" y1="'+(44+i*36)+'" x2="'+(wx+end-NUT-8)+'" y2="'+(46+i*36)+'" stroke="#000" stroke-width="1" opacity=".08"/>';
if(c.zone){const a=fx(c.zone[0]-1),b=fx(Math.min(c.zone[1],F)),z=Math.min(X(a),X(b));
s+='<rect class="zone" x="'+z+'" y="'+BT+'" width="'+(b-a)+'" height="'+(BBOT-BT)+'"/>'}
if(c.inlays){[3,5,7,9,15,17,19,21].forEach(f=>{if(f<=F)s+='<circle class="inl" cx="'+X(dx(f))+'" cy="111" r="7"/>'});
[12,24].forEach(f=>{if(f<=F)s+='<circle class="inl" cx="'+X(dx(f))+'" cy="81" r="7"/><circle class="inl" cx="'+X(dx(f))+'" cy="141" r="7"/>'})}
for(let n=1;n<=F;n++)s+='<rect x="'+(X(fx(n))-2)+'" y="'+BT+'" width="4" height="'+(BBOT-BT)+'" rx="2" fill="url(#m'+U+')"/>';
s+='<rect class="nut" x="'+Math.min(X(NUT-8),X(NUT))+'" y="8" width="8" height="'+(BBOT-BT+8)+'" rx="3"/>';
for(let k=0;k<6;k++){const y=sy(k),an=c.lefty?'end':'start';
s+='<line class="gs" data-s="'+k+'" x1="'+X(40)+'" y1="'+y+'" x2="'+X(end)+'" y2="'+y+'" stroke="url(#s'+U+')" stroke-width="'+(3.6-k*.45).toFixed(2)+'" stroke-linecap="round"/>';
s+='<text class="si" x="'+X(10)+'" y="'+(y+3)+'" text-anchor="'+an+'">'+(6-k)+'</text><text class="sn" x="'+X(34)+'" y="'+(y+4)+'" text-anchor="'+an+'">'+spell(tn[k]%12,c.key)+'</text>'}
for(let n=1;n<=F;n++)s+='<text class="fn'+(n%12===0?' o':'')+'" x="'+X(dx(n))+'" y="238" text-anchor="middle">'+n+'</text>';
for(let k=0;k<6;k++)for(let f=0;f<=F;f++){const m=tn[k]+f,p=m%12,iv=(p-c.key+12)%12;let k2=c.neutral?'kq':cls(iv,c.mode);
const hit=((hiM&&hiM.has(m))||(hiI&&hiI.has(iv)))&&(!c.hiZone||!c.zone||(f>=c.zone[0]&&f<=c.zone[1]));if(hit)k2+=' '+(c.hiCls||'hi');else if(has&&c.dim)k2+=' faint';
const cell=f===0?60:fx(f)-fx(f-1),root=k2.indexOf('k0')===0,gh=k2.indexOf('gh')===0,fr=k2.indexOf('kf')===0;
const r=Math.min(c.neutral?13:root?16:gh?5:fr?11.5:13.5,cell*.44),fs=cl(r*.82,8,12.5);
let lab='';if(c.labs!=='off'&&!gh)lab=c.labs==='notes'?spellIn(p,c.key,c.mode):degLab(iv,c.mode);
const dim=c.zone&&!has&&(f<c.zone[0]||f>c.zone[1])?' dim':'';
const where=(f===0?'open string':'fret '+f);
const alabel=(c.neutral||c.labs==='off')?'String '+(6-k)+', '+where:'String '+(6-k)+', '+where+', '+spellIn(p,c.key,c.mode)+(Math.floor(m/12)-1)+(gh?'':', degree '+degLab(iv,c.mode));
(pos[m]=pos[m]||[]).push({s:k,f:f});
s+='<g class="dg'+dim+'" data-s="'+k+'" data-f="'+f+'" data-m="'+m+'" role="button" tabindex="'+(k===0&&f===0?0:-1)+'" aria-label="'+alabel+'" transform="translate('+X(dx(f))+','+sy(k)+')"><circle class="hit" r="16"/><g class="dot '+k2+'"><circle class="dc" r="'+r.toFixed(1)+'"/><text class="dt" dy="'+(fs*.36).toFixed(1)+'" style="font-size:'+fs.toFixed(1)+'px">'+lab+'</text></g></g>'}
return{html:s,pos:pos,W:W}}
let POS={},QON=false,CP=null,CM=null,MAPPC=null,MAPMODE=false,SEL=[];
const GHOST={on:false,root:0,qual:'maj'};
const GCHORDS={maj:[0,4,7],min:[0,3,7],dom7:[0,4,7,10],maj7:[0,4,7,11],min7:[0,3,7,10],dim:[0,3,6],aug:[0,4,8],sus4:[0,5,7],sus2:[0,2,7]};
function ghostTones(){if(!GHOST.on)return null;const ivs=GCHORDS[GHOST.qual]||[0,4,7];return new Set(ivs.map(x=>(GHOST.root+x-st.key+12)%12))}
function ivName(s){const n=['Unison','m2','M2','m3','M3','P4','Tritone','P5','m6','M6','m7','M7'];return n[s]||'Octave'}
function drawNeck(){const mapI=MAPPC!=null?new Set([(MAPPC-st.key+12)%12]):null;
const baseI=CP!=null?new Set([(CP-st.key+12)%12]):null;
const gT=(!MAPPC&&!CM&&!CP&&GHOST.on)?ghostTones():null;
const hiI=mapI||(CM!=null?null:(gT||baseI));
const b=board({uid:'m',key:st.key,mode:st.mode,labs:QON?'off':st.labs,frets:st.frets,tune:st.tune,lefty:st.lefty,inlays:st.inlays,neutral:QON,
hiM:(CM!=null&&MAPPC==null)?new Set([CM]):null,hiI:hiI,hiCls:'live',dim:MAPPC!=null||!!gT});
POS=b.pos;const v=$('neck');v.setAttribute('viewBox','0 0 '+b.W+' '+VH);v.innerHTML=b.html;legend();
$('board').classList.toggle('quiz',QON);$('board').classList.toggle('coach',CO.on&&!QON);$('qban').classList.toggle('on',QON)}
function legend(){const L=$('legend');
if(QON){L.innerHTML='<span class="lg">'+(RC.mode==='mic'?(RC.diff==='hard'?'🎤 Hard: exact note and octave':'🎤 Any octave counts'):'🎯 Recall — no colours, no names')+'</span>';return}
if(CO.on){L.innerHTML='<span class="lg"><i style="background:var(--info)"></i>🎤 Coach target — pulsing rings</span>';return}
const k=st.key,s=SETS[st.mode],c=(v,t)=>'<span class="lg"><i style="background:var(--'+v+')"></i>'+t+'</span>';
if(st.mode==='free'){L.innerHTML=c('free','all 12 notes · click anything');return}
const col=iv=>{const q=cls(iv,st.mode);return q==='k0'?'root':q==='k3'?'third':q==='k5'?'four':q==='k7'?'five':q==='k10'?'sev':'scl'};
L.innerHTML=s.v.map(iv=>c(col(iv),degLab(iv,st.mode)+' · '+spellIn(k+iv,k,st.mode))).join('')+c('ghost','outside')}
function fillRange(e){if(!e)return;const p=(e.value-e.min)/(e.max-e.min)*100;e.style.background='linear-gradient(90deg,var(--br) '+p+'%,var(--ln) '+p+'%)'}
function sync(){$('key').value=st.key;$('mode').value=st.mode;$('keylab').textContent=KEYS[st.key]+' · '+SETS[st.mode].n;
[...$('labs').children].forEach(b=>b.classList.toggle('on',b.dataset.l===st.labs));
$('frets').value=st.frets;$('fretsv').textContent=st.frets;$('lefty').checked=st.lefty;$('inlays').checked=st.inlays;
$('tone').value=st.tone;$('vol').value=Math.round(st.vol*100);$('volv').textContent=Math.round(st.vol*100)+'%';
[...$('pres').children].forEach(b=>b.classList.toggle('on',b.dataset.t===st.tune));$('pdesc').textContent=TUNE[st.tune].d;
['frets','vol','bpmr','hwSpd','hwDen','hwLen'].forEach(i=>{const e=$(i);if(e)fillRange(e)});hwTags()}
function apply(){sync();drawNeck();saveNeck()}
function setTune(t,q){st.tune=t;strs();if(typeof tuneSync==='function')tuneSync();refreshDeep();if(!q)toast('🎚️ '+TUNE[t].n+' loaded')}
function ping(id,s,f,k){const h=$(id);if(!h)return null;const g=h.querySelector('g[data-s="'+s+'"][data-f="'+f+'"] .dot');if(!g)return null;
if(k){g.classList.add(k);setTimeout(()=>g.classList.remove(k),1400)}else{g.classList.remove('png');void g.getBoundingClientRect();g.classList.add('png');setTimeout(()=>g.classList.remove('png'),470)}return g}
function rip(id,s,f){const h=$(id);if(!h)return;const g=h.querySelector('g[data-s="'+s+'"][data-f="'+f+'"]');if(!g)return;
const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','rip');c.setAttribute('r','14');g.appendChild(c);setTimeout(()=>c.remove(),540)}
function vib(id,s){const h=$(id);if(!h)return;const l=h.querySelector('.gs[data-s="'+s+'"]');if(!l)return;
l.classList.remove('vib');void l.getBoundingClientRect();l.classList.add('vib');setTimeout(()=>l.classList.remove('vib'),330)}
$('neck').addEventListener('click',e=>{const g=e.target.closest('.dg');if(!g)return;
const s=+g.dataset.s,f=+g.dataset.f,m=+g.dataset.m;
if(QON){if(RC.mode==='mic'){toast('🎤 Answer with your guitar','warn');return}rcClick(s,f,m);return}
if(MAPMODE){MAPPC=m%12;drawNeck();
const cnt=Object.keys(POS).filter(x=>(+x)%12===MAPPC).reduce((a,x)=>a+POS[x].length,0);
$('now').textContent='♪ '+mname(m)+' — '+cnt+' instances highlighted';return}
if(e.shiftKey){
 if(SEL.length>=2)SEL=[];SEL.push(m);
 if(SEL.length===2){const semi=(SEL[1]-SEL[0]+12)%12;$('now').textContent='♪ '+mname(SEL[0])+' → '+mname(SEL[1])+' = '+ivName(semi)+' ('+semi+' st)'}
 else{$('now').textContent='♪ Selected '+mname(m)+' — Shift-click a second note for the interval'}
 pluck(m);return}
pluck(m);vib('neck',s);rip('neck',s,f);ping('neck',s,f);
$('now').textContent='♪ '+spellIn(m%12,st.key,st.mode)+(Math.floor(m/12)-1)+' · '+degLab((m%12-st.key+12)%12,st.mode)+' of '+KEYS[st.key];markStep('note')});
function playSet(){stopPlucks();const c=audio(),v=(SETS[st.mode].v||[0,2,4,5,7,9,11]).concat([12]),tn=TUNE[st.tune].v;
let root=null;for(let f=0;f<=11&&root==null;f++)if((tn[0]+f)%12===st.key)root=tn[0]+f;
const t0=c.currentTime+.05;v.forEach((iv,i)=>{const m=root+iv,p=(POS[m]||[])[0];pluck(m,t0+i*.23,.9);
if(p)setTimeout(()=>{ping('neck',p.s,p.f);rip('neck',p.s,p.f);vib('neck',p.s)},45+i*230)});
const b=$('playscale');b.disabled=true;setTimeout(()=>{if(!QON)b.disabled=false},v.length*230+300)}
$('playscale').onclick=playSet;
$('rand').onclick=()=>{st.key=Math.floor(Math.random()*12);const p=['major','pentMin','pentMaj','power','triMaj','mixo','dorian','harmMin'];
st.mode=p[Math.floor(Math.random()*p.length)];apply();hwInvalidate();markStep('key');markStep('mode');toast('🎲 '+KEYS[st.key]+' · '+SETS[st.mode].n)};
$('reset').onclick=()=>{st=Object.assign({},DEF);strs();apply();if(PB&&AC)PB.gain.setTargetAtTime(st.vol,AC.currentTime,.02);hwInvalidate();toast('↺ Neck reset')};
$('mapBtn').onclick=()=>{MAPMODE=!MAPMODE;if(!MAPMODE){MAPPC=null;SEL=[];drawNeck();$('now').textContent='♪ Map mode off'}else{$('now').textContent='♪ Map mode on — click a note to highlight all its instances'}$('mapBtn').classList.toggle('on',MAPMODE)};
const CONSTRAINTS=['Play only on the G and B strings.','Start every phrase on the 3rd of the chord.','Leave 2 beats of rest between licks.','Use only 3 notes of the scale.','No repeating the same note twice in a row.','Play everything in one position (no shifting).','End every phrase on the root.','Use only down-picks.','Play the melody an octave higher.','Resolve every lick to the 5th.'];
$('conBtn').onclick=()=>{$('now').textContent='🎲 Constraint: '+CONSTRAINTS[Math.floor(Math.random()*CONSTRAINTS.length)]};
const gr=$('ghostRoot');if(gr&&!gr.options.length){KEYS.forEach((k,i)=>{const o=document.createElement('option');o.value=i;o.textContent=k;gr.appendChild(o)})}
gr.value=GHOST.root;
$('ghostRoot').onchange=e=>{GHOST.root=+e.target.value;GHOST.on=$('ghostOn').checked;drawNeck()};
$('ghostQual').onchange=e=>{GHOST.qual=e.target.value;GHOST.on=$('ghostOn').checked;drawNeck()};
$('ghostOn').onchange=e=>{GHOST.on=e.target.checked;if(!GHOST.on){GHOST.root=GHOST.root}drawNeck()};
$('svg').onclick=()=>{const src=$('neck'),cp=src.cloneNode(true),a=src.querySelectorAll('*'),b=cp.querySelectorAll('*');
cp.setAttribute('role','img');cp.setAttribute('aria-label','Guitar fretboard diagram');
cp.querySelectorAll('.dg').forEach(g=>{g.removeAttribute('tabindex');g.removeAttribute('role');g.removeAttribute('aria-label')});
const pr=['fill','stroke','stroke-width','opacity','font-family','font-size','font-weight','text-anchor','stop-color'];
a.forEach((e,i)=>{const cs=getComputedStyle(e);pr.forEach(p=>{const v=cs.getPropertyValue(p);if(v)b[i].style.setProperty(p,v)})});
const vb=src.viewBox.baseVal;cp.setAttribute('width',vb.width);cp.setAttribute('height',vb.height);
const bg=document.createElementNS('http://www.w3.org/2000/svg','rect');bg.setAttribute('width',vb.width);bg.setAttribute('height',vb.height);
bg.setAttribute('fill',getComputedStyle($('board')).backgroundColor);cp.insertBefore(bg,cp.firstChild);
const u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(cp)],{type:'image/svg+xml'}));
const l=document.createElement('a');l.href=u;l.download='guitared-'+KEYS[st.key].replace('#','sharp')+'-'+st.mode+'.svg';l.click();
setTimeout(()=>URL.revokeObjectURL(u),1500);toast('⬇ Diagram saved','ok')};
$('key').onchange=e=>{st.key=+e.target.value;apply();hwInvalidate();markStep('key')};
$('mode').onchange=e=>{st.mode=e.target.value;apply();hwInvalidate();markStep('mode')};
$('labs').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.labs=b.dataset.l;apply()};
$('frets').oninput=e=>{st.frets=+e.target.value;apply()};
$('lefty').onchange=e=>{st.lefty=e.target.checked;apply();refreshDeep();if(LID&&PH==='watch')renderWatch()};
$('inlays').onchange=e=>{st.inlays=e.target.checked;apply()};
$('tone').onchange=e=>{st.tone=e.target.value;saveNeck();tonePhraseTest();if(typeof ampSyncTone==='function')ampSyncTone(st.tone)};
$('vol').oninput=e=>{st.vol=e.target.value/100;$('volv').textContent=e.target.value+'%';fillRange(e.target);if(PB)PB.gain.setTargetAtTime(st.vol,AC.currentTime,.02);saveNeck()};
$('vol').onchange=()=>pluck(64);
