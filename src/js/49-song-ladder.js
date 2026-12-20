/* ── v2.13: two-chord switch ladder ── change every 4 beats, then 2, then 1, then play it as a song with a backing track ── */
const LD_CHORDS=['G','C','D','A','E','Am','Em','Dm','F','Bm','E7','A7','D7','G7','C7','B7'];
const LD_STAGES=[{b:4,n:4,l:'change every 4 beats'},{b:2,n:8,l:'change every 2 beats'},{b:1,n:8,l:'change every beat'},{b:4,n:4,l:'play it as a song, back to 4 beats'}];
function chordKey(c){const m=/^([A-G][#b]?)(m(?!aj))?/.exec(c);return m?m[1]+(m[2]?' minor':' major'):'C major'}
/* root + simple voicing from the chord name, for the backing track */
function chordNotes(name){const m=/^([A-G])([#b]?)(.*)$/.exec(name||'');if(!m)return null;
 const root=(({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12,q=m[3]||'',minor=/^m(?!aj)/.test(q),dom=/7/.test(q)&&!/maj7/.test(q);
 const n=[48+root,48+root+(minor?3:4),48+root+7];if(dom)n.push(48+root+10);return{bass:36+root,notes:n}}
function ladderSong(a,b,bpm){const prog=[];LD_STAGES.forEach((st,i)=>{for(let k=0;k<st.n;k++)prog.push({c:k%2?b:a,b:st.b,st:i+1,bk:i===3})});
 return{id:'ladder',t:'Switch ladder: '+a+' ⇄ '+b,a:'You',key:chordKey(a),bpm:bpm,prog:prog,ladder:true,
  meta:{concept:'The switch ladder: change every 4 beats, then 2, then 1, then play it as a song. It is the quickest way to make a change automatic.',focus:'Keep the strumming hand moving. If the fretting hand is late, let the strings ring open and catch the next chord.'}}}
function ladderStage(){const e=$('sgStage');if(!e)return;const s=SG.song;if(!s||!s.ladder){e.textContent='';return}
 const p=s.prog[Math.min(SG.idx,s.prog.length-1)],st=LD_STAGES[(p.st||1)-1];e.innerHTML='<b>Stage '+(p.st||1)+' of '+LD_STAGES.length+'</b> · '+st.l+(p.st<LD_STAGES.length?' · next: '+LD_STAGES[p.st].l:'')}
function ladderAdvice(r){const hard=r.stages.find(x=>x.s===3);
 if(r.pct>=90)return '<div class="sub">Ladder cleared. Try 5 BPM faster, or a new pair of chords.</div>';
 if(hard&&hard.pct<70)return '<div class="sub">The every-beat stage is the hard one. Take 5 BPM off and come back up.</div>';
 return ''}
function ladderBacking(t,p,step,bpm){if(!p||!p.bk||!SG.song||!SG.song.ladder)return;const ck=$('ldBk');if(!ck||!ck.checked||!sgClickAudible())return;
 const cn=chordNotes(p.c);if(!cn)return;const beat=60/bpm;
 if(step%2===0)drumKick(t);else drumSnare(t);drumHat(t);drumHat(t+beat/2);
 if(step%2===0)drumBass(cn.bass,t);
 if(step===0)cn.notes.forEach((m,i)=>pluck(m,t+i*.012,.4))}
function ladderBuild(a,b,bpm){const song=ladderSong(a,b,bpm),i=SONGS.findIndex(x=>x.id==='ladder');if(i>=0)SONGS.splice(i,1);SONGS.push(song);return song}
function ladderBox(){if($('sgLadder')||!$('sgChart'))return;const b=document.createElement('div');b.id='sgLadder';b.className='sgsbox';
 const opt=sel=>LD_CHORDS.map(c=>'<option'+(c===sel?' selected':'')+'>'+c+'</option>').join('');
 b.innerHTML='<b>Switch ladder</b> <span class="sub">pick two chords: change every 4 beats, then 2, then 1, then play it as a song</span>'
  +'<div class="tio" style="align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap"><label class="sub" for="ldA">Chord A</label><select id="ldA" aria-label="First chord">'+opt('G')+'</select><span aria-hidden="true">⇄</span><label class="sub" for="ldB">Chord B</label><select id="ldB" aria-label="Second chord">'+opt('C')+'</select></div>'
  +'<div class="ctl" style="margin-top:8px"><span class="lb">Tempo · <b id="ldBpmv">60</b> BPM</span><input type="range" id="ldBpm" min="50" max="100" value="60" aria-label="Ladder tempo"></div>'
  +'<label class="sw" style="margin-top:6px"><input type="checkbox" id="ldBk" checked><i></i>Backing track in the last stage (drums, bass, chord)</label>'
  +'<div class="io" style="margin-top:8px"><button class="btn p s" id="ldGo" type="button">Build ladder</button></div><div class="sub" id="sgStage" aria-live="polite" style="margin-top:6px"></div>';
 ($('sgSkel')||$('sgChart')).insertAdjacentElement('beforebegin',b);
 $('ldBpm').oninput=()=>{$('ldBpmv').textContent=$('ldBpm').value;if(typeof fillRange==='function')fillRange($('ldBpm'))};
 $('ldGo').onclick=()=>{const a=$('ldA').value,c=$('ldB').value;if(a===c){toast('Pick two different chords','warn');return}
  if(SG.on)songStop();const song=ladderBuild(a,c,+$('ldBpm').value);S.set('ladder',{a:a,b:c,bpm:song.bpm,bk:$('ldBk').checked});songFill();$('sgSong').value='ladder';songOpen('ladder');
  $('sgMsg').textContent='Ladder ready: press Start. Keep strumming through every change — a late finger is fine, a stopped hand is not.'}}
function ladderInit(){try{const v=S.get('ladder',null);if(!v||!v.a||!v.b||!LD_CHORDS.includes(v.a)||!LD_CHORDS.includes(v.b))return;
 $('ldA').value=v.a;$('ldB').value=v.b;$('ldBpm').value=cl(+v.bpm||60,50,100);$('ldBpmv').textContent=$('ldBpm').value;$('ldBk').checked=v.bk!==false;
 const keep=SG.song&&SG.song.id;ladderBuild(v.a,v.b,cl(+v.bpm||60,50,100));songFill();if(keep)$('sgSong').value=keep;if(typeof fillRange==='function')fillRange($('ldBpm'))}catch(e){console.warn('RGS init: ladder',e)}}
safe(()=>{ladderBox();if(SG.song)sgSkelDraw();sgsBox();ladderInit();ladderStage()},'song ladder + score box');
if(typeof window!=='undefined'){Object.assign(window.__gtdSong,{chordNotes:chordNotes,backing:ladderBacking,build:ladderBuild,stage:ladderStage,out:sgsOut,SONGS:SONGS,seal:sgsSeal,slot:sgsSlot})}
