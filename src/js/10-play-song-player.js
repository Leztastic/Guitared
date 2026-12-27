/* ═════ PLAY ALONG WITH A SONG ═════ */
const SP={speed:100,vol:100,loop:false,ci:false,name:'',muted:false,url:'',a:null,b:null,tapBpm:0,taps:[],tapT:null,counting:false,ciTimer:null,ciToken:0,raf:null,warned:false,songs:{},seekDrag:false};
(function(){const sv=S.get('songplay',null);if(sv&&typeof sv==='object'&&!Array.isArray(sv)){
 if(Number.isFinite(+sv.speed))SP.speed=cl(Math.round(+sv.speed/5)*5,50,120);
 if(Number.isFinite(+sv.vol))SP.vol=cl(Math.round(+sv.vol),0,100);
 SP.loop=!!sv.loop;SP.ci=!!sv.ci;SP.name=typeof sv.name==='string'?sv.name.slice(0,200):'';
 if(sv.songs&&typeof sv.songs==='object'&&!Array.isArray(sv.songs)){const ks=Object.keys(sv.songs).slice(-30);for(const k of ks){const e=sv.songs[k];if(!e||typeof e!=='object'||Array.isArray(e))continue;const o={};if(Number.isFinite(+e.a)&&+e.a>=0)o.a=+e.a;if(Number.isFinite(+e.b)&&+e.b>=0)o.b=+e.b;if(Number.isFinite(+e.tap)&&+e.tap>=30&&+e.tap<=300)o.tap=Math.round(+e.tap);if(Object.keys(o).length)SP.songs[k]=o}}}})();
const spA=$('spAudio');
function spFmt(t){t=Math.max(0,Number.isFinite(+t)?+t:0);const m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+String(s).padStart(2,'0')}
function spFmt2(t){t=Math.max(0,Number.isFinite(+t)?+t:0);const m=Math.floor(t/60),s=t-m*60;return m+':'+s.toFixed(1).padStart(4,'0')}
function spSave(){S.set('songplay',{speed:SP.speed,vol:SP.vol,loop:SP.loop,ci:SP.ci,name:SP.name,songs:SP.songs});if(SP.name&&typeof resumeSongSet==='function')resumeSongSet(SP.name,SP.speed)}
function spKey(){return (SP.name||'').trim().toLowerCase()}
function spSongEntry(){const k=spKey();return k&&SP.songs[k]?SP.songs[k]:null}
function spSaveSong(){const k=spKey();if(!k)return;const e={};if(SP.a!=null)e.a=SP.a;if(SP.b!=null)e.b=SP.b;if(SP.tapBpm>0)e.tap=SP.tapBpm;if(Object.keys(e).length){delete SP.songs[k];SP.songs[k]=e;const ks=Object.keys(SP.songs);while(ks.length>30)delete SP.songs[ks.shift()]}else delete SP.songs[k]}
function spBpmText(){const e=$('spBpm');if(!e)return;e.textContent=SP.tapBpm>0?'Tap tempo: '+SP.tapBpm+' BPM — bar lines snap':'Tap 4+ times for the bar grid'}
function spPitch(a){a.preservesPitch=true;a.webkitPreservesPitch=true;a.mozPreservesPitch=true}
function spTempo(){return SP.tapBpm>0?SP.tapBpm:(+($('tabBpm')?$('tabBpm').value:0)||TAB.bpm||110)}
function spBar(){return SP.tapBpm>0?240/SP.tapBpm:0}
function spSnap(t){const bar=spBar();if(!bar)return t;const d=spA.duration;let s=Math.round(t/bar)*bar;if(Number.isFinite(d)&&d>0)s=cl(s,0,d);return Math.max(0,s)}
function spDur(){return Number.isFinite(spA.duration)&&spA.duration>0?spA.duration:0}
function spSyncSeek(){const s=$('spSeek');if(!s)return;const d=spDur();s.value=d?String(Math.round(cl(spA.currentTime/d*1000,0,1000))):'0';try{fillRange(s)}catch(e){}}
function spTimeText(){const d=Number.isFinite(spA.duration)?spA.duration:0;$('spTime').textContent=spFmt(spA.currentTime)+' / '+spFmt(d);if(!SP.seekDrag)spSyncSeek()}
function spTrackText(){if(!SP.name){$('spTrack').textContent='No song loaded — pick an MP3, M4A, WAV, OGG or FLAC file from this device.';return}
 if(spA.getAttribute('src')&&Number.isFinite(spA.duration))$('spTrack').textContent='♪ '+SP.name+' — '+spFmt(spA.duration);
 else if(spA.getAttribute('src'))$('spTrack').textContent='♪ '+SP.name+' — loading length…';
 else $('spTrack').textContent='Last song: '+SP.name+' — load it again to play (the audio is not stored).'}
function spLoopText(){const a=$('spLoopTxt');if(!a)return;const sa=SP.a==null?'A —':'A '+spFmt2(SP.a),sb=SP.b==null?'B —':'B '+spFmt2(SP.b);let txt=sa+' · '+sb;if(SP.a!=null&&SP.b!=null&&SP.b<=SP.a)txt+=' (B must be after A)';a.textContent=txt}
function spSetPlayBtn(){const playing=!spA.paused&&!spA.ended;$('spPlay').textContent=SP.counting?'⏹ Cancel count-in':playing?'⏸ Pause':'▶ Play';$('spPlay').classList.toggle('d',playing||SP.counting);$('spPlay').classList.toggle('p',!(playing||SP.counting))}
function spApplyVol(){spA.volume=cl(SP.vol/100,0,1);spA.muted=SP.muted;$('spVol').value=SP.vol;$('spVolV').textContent=SP.vol+'%';try{fillRange($('spVol'))}catch(e){}const b=$('spMute');b.textContent=SP.muted?'🔇 Muted':'🔊 Mute';b.setAttribute('aria-pressed',String(SP.muted))}
function spMarkPresets(){document.querySelectorAll('.spdpre button').forEach(b=>{const on=SP.speed===+b.dataset.sp;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
function spApplySpeed(){SP.speed=cl(Math.round(SP.speed/5)*5,50,120);$('spSpeed').value=SP.speed;$('spSpeedV').textContent=SP.speed+'%';try{fillRange($('spSpeed'))}catch(e){}spPitch(spA);const pos=spA.currentTime;spA.playbackRate=SP.speed/100;if(Math.abs(spA.currentTime-pos)>.01)try{spA.currentTime=pos}catch(e){}spMarkPresets()}
function spWarn(){if(SP.warned)return;if(gymHp())return;SP.warned=true;const w=$('spCiWarn');if(w){w.hidden=false;w.textContent='No headphones detected. On speakers, the click stays silent so the mic only hears your guitar. Use headphones for audible clicks.'}}
function spClick(t,i){try{const c=audio(),o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=i===0?1046:784;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.07)}catch(e){}}
function spCancelCount(){SP.ciToken++;if(SP.ciTimer){clearTimeout(SP.ciTimer);SP.ciTimer=null}SP.counting=false;$('spStatus').textContent='';spSetPlayBtn()}
function spStartCount(go){const bpm=spTempo(),beat=60/bpm,tk=++SP.ciToken,aud=gymHp();SP.counting=true;spSetPlayBtn();$('spStatus').textContent='Count-in: 1 bar at '+bpm+' BPM'+(aud?'':' (silent)');
 if(aud){let c=null;try{c=audio()}catch(e){}if(c){const t0=c.currentTime+.06;for(let i=0;i<4;i++)spClick(t0+i*beat,i)}}
 SP.ciTimer=setTimeout(()=>{if(tk!==SP.ciToken)return;SP.ciTimer=null;SP.counting=false;$('spStatus').textContent='';go();spSetPlayBtn()},Math.round((4*beat+.06)*1000))}
function spPlayToggle(){if(!spA.getAttribute('src')){toast(SP.name?'Load the song again to play it':'Load a song first','warn');return}
 if(SP.counting){spCancelCount();return}
 if(!spA.paused){spA.pause();return}
 const go=()=>{const p=spA.play();if(p&&p.catch)p.catch(()=>{toast('Could not play that file','bad');spSetPlayBtn()})};
 if(SP.ci){spWarn();spStartCount(go)}else go()}
function spPause(){if(SP.counting)spCancelCount();if(!spA.paused)spA.pause();spSetPlayBtn()}
function spTick(){if(spA.paused||spA.ended){SP.raf=null;return}
 if(!SP.seekDrag&&SP.loop&&SP.a!=null&&SP.b!=null&&SP.b>SP.a&&spA.currentTime>=SP.b-.02){try{spA.currentTime=SP.a}catch(e){}}
 spTimeText();SP.raf=requestAnimationFrame(spTick)}
function spKick(){if(SP.raf==null)SP.raf=requestAnimationFrame(spTick)}
$('spPlay').onclick=spPlayToggle;
$('spRestart').onclick=()=>{spCancelCount();SP.seekDrag=false;try{spA.currentTime=0}catch(e){}spTimeText()};
$('spFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;spCancelCount();spA.pause();
 if(SP.url)URL.revokeObjectURL(SP.url);
 SP.url=URL.createObjectURL(f);SP.seekDrag=false;SP.name=f.name.slice(0,200);SP.taps=[];clearTimeout(SP.tapT);
 const se=spSongEntry();SP.a=se&&se.a!=null?se.a:null;SP.b=se&&se.b!=null?se.b:null;SP.tapBpm=se&&se.tap?se.tap:0;
 spA.src=SP.url;try{spA.load()}catch(e){}
 spPitch(spA);spA.playbackRate=SP.speed/100;spApplyVol();
 $('spTrack').textContent='♪ '+SP.name+' — loading length…';
 spTimeText();spLoopText();spBpmText();$('spTap').textContent='👆 Tap';spSyncSeek();spSave();spSetPlayBtn();toast('📂 Song loaded','ok')};
$('spSeek').oninput=e=>{if(!spA.getAttribute('src')||!spDur())return;SP.seekDrag=true;const t=cl(+e.target.value/1000,0,1)*spDur();try{spA.currentTime=t}catch(x){} $('spTime').textContent=spFmt(t)+' / '+spFmt(spDur());try{fillRange(e.target)}catch(x){}};
$('spSeek').onchange=e=>{const had=!!(spA.getAttribute('src')&&spDur());SP.seekDrag=false;if(had){const t=cl(+e.target.value/1000,0,1)*spDur();try{spA.currentTime=t}catch(x){}}spTimeText()};
spA.addEventListener('loadedmetadata',()=>{spTrackText();spTimeText()});
spA.addEventListener('durationchange',()=>{spTrackText();spTimeText()});
spA.addEventListener('timeupdate',()=>{if(spA.paused)spTimeText()});
spA.addEventListener('play',()=>{spSetPlayBtn();spKick()});
spA.addEventListener('pause',()=>{spSetPlayBtn();spTimeText()});
spA.addEventListener('ended',()=>{spSetPlayBtn();spTimeText()});
spA.addEventListener('error',()=>{if(spA.getAttribute('src'))toast('That file could not be decoded — try an MP3 or WAV','bad')});
$('spSpeed').oninput=e=>{SP.speed=+e.target.value;spApplySpeed();spSave()};
document.querySelectorAll('.spdpre button').forEach(b=>{b.onclick=()=>{SP.speed=+b.dataset.sp;spApplySpeed();spSave()}});
$('spVol').oninput=e=>{SP.vol=cl(Math.round(+e.target.value),0,100);$('spVolV').textContent=SP.vol+'%';spApplyVol();spSave()};
$('spMute').onclick=()=>{SP.muted=!SP.muted;spApplyVol()};
$('spSetA').onclick=()=>{if(!spA.getAttribute('src')){toast('Load a song first','warn');return}SP.a=spSnap(spA.currentTime);spLoopText();spSaveSong();spSave()};
$('spSetB').onclick=()=>{if(!spA.getAttribute('src')){toast('Load a song first','warn');return}SP.b=spSnap(spA.currentTime);spLoopText();spSaveSong();spSave()};
$('spLoop').onchange=e=>{SP.loop=e.target.checked;spSave()};
$('spClear').onclick=()=>{SP.a=null;SP.b=null;SP.loop=false;$('spLoop').checked=false;spLoopText();spSaveSong();spSave()};
$('spCi').onchange=e=>{SP.ci=e.target.checked;if(SP.ci)spWarn();spSave()};
$('spTap').onclick=()=>{const n=performance.now();if(SP.taps.length&&n-SP.taps[SP.taps.length-1]>2000)SP.taps=[];SP.taps.push(n);
 if(SP.taps.length>=4){let s=0;for(let i=1;i<SP.taps.length;i++)s+=SP.taps[i]-SP.taps[i-1];const bpm=Math.round(60000/(s/(SP.taps.length-1)));if(bpm>=30&&bpm<=300){SP.tapBpm=bpm;spBpmText();spSaveSong();spSave()}else $('spBpm').textContent='Tap tempo: '+bpm+' BPM (outside 30–300)'}
 else $('spBpm').textContent='Tap: '+SP.taps.length+' of 4';
 $('spTap').textContent='👆 '+SP.taps.length;clearTimeout(SP.tapT);SP.tapT=setTimeout(()=>{SP.taps=[];$('spTap').textContent='👆 Tap'},2500)};
$('spSpeed').value=SP.speed;$('spSpeedV').textContent=SP.speed+'%';$('spLoop').checked=SP.loop;$('spCi').checked=SP.ci;
spPitch(spA);spA.playbackRate=SP.speed/100;spApplyVol();spApplySpeed();spTrackText();spTimeText();spLoopText();spBpmText();spSyncSeek();spSetPlayBtn();
if(typeof window!=='undefined')window.__gtdSongplay={state:SP,audio:spA,fmt:spFmt,bar:spBar,snap:spSnap,dur:spDur};

