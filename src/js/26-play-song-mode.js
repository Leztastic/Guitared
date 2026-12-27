/* ═════ SONG MODE ═════ */
const SONGS=[
{id:'s1',t:'Sunrise in E',a:'RGS',key:'E major',bpm:84,prog:[{c:'E',b:4},{c:'A',b:4},{c:'B7',b:4},{c:'E',b:4},{c:'C#m',b:4},{c:'A',b:4},{c:'B7',b:4},{c:'E',b:4}]},
{id:'s2',t:'Midnight Walk',a:'RGS',key:'A minor',bpm:96,prog:[{c:'Am',b:4},{c:'F',b:4},{c:'C',b:4},{c:'G',b:4},{c:'Am',b:4},{c:'F',b:4},{c:'G',b:4},{c:'E7',b:4}]},
{id:'s3',t:'Open Road',a:'RGS',key:'G major',bpm:112,prog:[{c:'G',b:4},{c:'D',b:4},{c:'Em',b:4},{c:'C',b:4},{c:'G',b:4},{c:'D',b:4},{c:'C',b:4},{c:'G',b:4}]},
{id:'s4',t:'Last Train',a:'RGS',key:'D minor',bpm:100,prog:[{c:'Dm',b:4},{c:'Bb',b:4},{c:'F',b:4},{c:'C',b:4},{c:'Dm',b:4},{c:'Bb',b:4},{c:'Gm',b:4},{c:'A7',b:4}]}
];
const SG={on:false,song:null,idx:0,next:0,t:null,step:0,audio:null,follow:false,view:S.get('sgview','chords')};
function songFill(){$('sgSong').innerHTML=SONGS.map(s=>'<option value="'+s.id+'">'+s.t+' — '+s.key+'</option>').join('')}
function songOpen(id){SG.song=SONGS.find(s=>s.id===id)||SONGS[0];SG.idx=0;SG.step=0;
$('sgTagTitle').textContent=SG.song.t;$('sgTagBpm').textContent=SG.song.bpm+' BPM';$('sgTagKey').textContent=SG.song.key;$('sgTagProg').textContent=SG.song.prog.length+' chords';
$('sgBpm').value=SG.song.bpm;$('sgBpmv').textContent=SG.song.bpm;if(typeof setBpm==='function')setBpm(SG.song.bpm);else MT.bpm=SG.song.bpm;
songDraw();try{sgSkelDraw();ladderStage()}catch(e){}}
function sgLabel(c){if(SG.view==='nashville')return toNashville(c,SG.song.key);if(SG.view==='roman')return toRoman(c,SG.song.key);return c}
const NOTEP={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
function parseChord(c){
 const m=c.match(/^([A-G][#b]?)(.*)$/);if(!m)return null;
 const root=NOTEP[m[1]];if(root===undefined)return null;
 const q=m[2].toLowerCase();
 let qual='maj';
 if(q.indexOf('dim')>=0)qual='dim';
 else if(q.indexOf('aug')>=0)qual='aug';
 else if(q.indexOf('sus4')>=0)qual='sus4';
 else if(q.indexOf('sus2')>=0)qual='sus2';
 else if(q.indexOf('maj7')>=0)qual='maj7';
 else if(q.indexOf('m7')>=0||q.indexOf('min7')>=0)qual='min7';
 else if(q.indexOf('7')>=0)qual='dom7';
 else if(q.indexOf('m')>=0||q.indexOf('min')>=0)qual='min';
 return {root:root,qual:qual}}
function sgGhostUpdate(){
 const cb=$('sgGhost');if(!cb||!cb.checked)return;
 if(!GHOST){return}
 const p=SG.song.prog[SG.idx];if(!p)return;
 const pc=parseChord(p.c);if(!pc)return;
 GHOST.on=true;GHOST.root=pc.root;GHOST.qual=pc.qual;
 if(typeof drawNeck==='function')drawNeck()}
/* Chord shapes under the chart: chords view only, one diagram per chord in the song. */
function sgShapes(){const e=$('sgDiagrams');if(!e)return;
 if(SG.view!=='chords'||!SG.song||!CS_READY||typeof csShapesFor!=='function'){e.innerHTML='';e.dataset.key='';return}
 const names=[];(SG.song.prog||[]).forEach(p=>{if(p&&p.c&&names.indexOf(p.c)<0)names.push(p.c)});
 const key=names.join(',');if(e.dataset.key===key)return;e.dataset.key=key;
 e.innerHTML=csShapesFor(names,'sgShapesBox','Chord shapes')}
function songDraw(){const s=SG.song;if(!s){$('sgChart').innerHTML='';sgShapes();return}
$('sgChart').innerHTML=s.prog.map((p,i)=>'<div class="sgc'+(i===SG.idx&&SG.on?' now':'')+(i<SG.idx?' done':'')+'"><b>'+sgLabel(p.c)+'</b><span>'+p.b+' beats'+(SG.view!=='chords'?' · '+p.c:'')+'</span></div>').join('');sgShapes()}
function sgSched(){const c=AC;const now=(SG.follow&&SG.audio)?($('sgAudio').currentTime):c.currentTime;if(SG.next<now-.06){SG.next=now+.05;SG.step=0}
const bpm=+($('sgBpm').value)||SG.song.bpm;
while(SG.next<now+.12){
  const p=SG.song.prog[SG.idx];
  // click
  if(sgClickAudible()){const o=c.createOscillator(),gn=c.createGain();o.type='square';o.frequency.value=SG.step===0?1046:784;
  gn.gain.setValueAtTime(.0001,SG.next);gn.gain.linearRampToValueAtTime(.3,SG.next+.005);gn.gain.exponentialRampToValueAtTime(.0001,SG.next+.06);
  o.connect(gn);gn.connect(MB);o.start(SG.next);o.stop(SG.next+.07)}
  if(SGS.on)sgsSlot(SG.next,p,SG.step,bpm);
  ladderBacking(SG.next,p,SG.step,bpm);
  SG.step++;
  if(SG.step>=p.b){SG.step=0;SG.idx++;SGS.cid++;if(SG.idx>=SG.song.prog.length){if(SGS.on)sgsSeal();if($('sgLoop').checked)SG.idx=0;else{songStop(true);return}}songDraw();sgGhostUpdate();ladderStage()}
  SG.next+=60/bpm/1}
}
function sgTick(){if(!SG.on)return;sgSched();if(SGS.on){sgsPump();sgsDraw()}requestAnimationFrame(sgTick)}
function songStart(){if(!SG.song)songOpen($('sgSong').value);const c=audio();SG.on=true;SG.idx=0;SG.step=0;sgGhostUpdate();if(SG.audio&&$('sgSync').checked){try{$('sgAudio').currentTime=0;$('sgAudio').play()}catch(e){}SG.next=$('sgAudio').currentTime+.06;SG.follow=true}else{SG.follow=false;SG.next=c.currentTime+.06}
$('sgStart').classList.add('d');$('sgStart').classList.remove('p');$('sgMsg').textContent='Playing — strum each chord as it lights up.';
songDraw();requestAnimationFrame(sgTick)}
function songStop(nat){if(SGS.on)sgsStop(!!nat);SG.on=false;if(typeof GHOST!=='undefined'&&GHOST.on){GHOST.on=false;if(typeof drawNeck==='function')drawNeck()}if(SG.audio){try{$('sgAudio').pause()}catch(e){}}$('sgStart').classList.remove('d');$('sgStart').classList.add('p');$('sgMsg').textContent='Stopped. Press Start to play again.';songDraw()}
$('sgStart').onclick=async()=>{if(SG.on){songStop();return}if(SGS.want()){if(!(await sgsArm()))return}songStart()};
$('sgGhost').onchange=()=>{if($('sgGhost').checked)sgGhostUpdate();else{GHOST.on=false;if(typeof drawNeck==='function')drawNeck()}};
$('sgStop').onclick=()=>songStop();
$('sgSong').onchange=e=>{if(SG.on)songStop();songOpen(e.target.value)};
$('sgBpm').oninput=e=>{$('sgBpmv').textContent=e.target.value};
$('sgFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const url=URL.createObjectURL(f);$('sgAudio').src=url;SG.audio=url;$('sgTrack').textContent='Track: '+f.name+' — chart '+(SG.follow?'follows':'independent')};
$('sgAudio').onended=()=>{if(SG.on)songStop()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&b.dataset.a==='sg-eject'){if(SG.audio){URL.revokeObjectURL(SG.audio);SG.audio=null;$('sgAudio').removeAttribute('src');$('sgAudio').load();$('sgTrack').textContent='No track loaded — the chart runs on its own clock.'}}});
songFill();songOpen(SONGS[0].id);
const sgViewEl=$('sgView');if(sgViewEl){[...sgViewEl.children].forEach(b=>b.classList.toggle('on',b.dataset.v===SG.view));
sgViewEl.onclick=e=>{const b=e.target.closest('button');if(!b)return;SG.view=b.dataset.v;S.set('sgview',SG.view);
[...sgViewEl.children].forEach(x=>x.classList.toggle('on',x===b));songDraw()}}
