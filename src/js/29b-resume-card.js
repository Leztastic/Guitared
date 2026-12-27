/* ═════ RESUME CARD (v2.13.29) ═════ */
/* The Learn tab shows where you stopped: the last lesson you opened and did not master yet (with the
   step you stopped at), and the last song in the song player (with its speed). State lives in
   localStorage as 'resume'; a saved song without a 'resume' key yet (an older install) is read from
   the song player save. Rows are built with textContent, so a file name can never inject markup. */
const RESUME={lesson:null,song:null};
const RES_PH={learn:'1 of 4 · 📏 Rule',watch:'2 of 4 · ▶ Watch',prove:'3 of 4 · ✅ Prove',play:'4 of 4 · 🎤 Play'};
const RES_TRK={rock:'Lead Guitar',punk:'Rhythm & Riffs',craft:'Chords & Ears',mid:'More Tools',adv:'Advanced',next:'Next Steps'};
function resSpeed(v){return cl(Math.round((Number.isFinite(+v)?+v:100)/5)*5,50,120)}
function resSongName(v){return typeof v==='string'?v.trim().slice(0,200):''}
(function(){const v=S.get('resume',null),has=!!v&&typeof v==='object'&&!Array.isArray(v);
 if(has){
  const L=v.lesson;if(L&&typeof L==='object'&&!Array.isArray(L)&&typeof L.id==='string'&&byId(L.id)&&PHASES.indexOf(L.ph)>-1)RESUME.lesson={id:L.id,ph:L.ph};
  const g=v.song;if(g&&typeof g==='object'&&!Array.isArray(g)){const n=resSongName(g.name);if(n)RESUME.song={name:n,speed:resSpeed(g.speed)}}
 }
 if(!has&&typeof SP!=='undefined'&&SP){const n=resSongName(SP.name);if(n)RESUME.song={name:n,speed:resSpeed(SP.speed)}}
})();
function resumeSave(){S.set('resume',{lesson:RESUME.lesson,song:RESUME.song})}
function resumeLessonSet(id,ph){if(typeof TOURST!=='undefined'&&TOURST.on)return;const l=byId(id);if(!l)return;
 if(mastered.has(id)){if(RESUME.lesson&&RESUME.lesson.id===id){RESUME.lesson=null;resumeSave();resumeDraw()}return}
 ph=PHASES.indexOf(ph)>-1?ph:'learn';const c=RESUME.lesson;if(c&&c.id===id&&c.ph===ph)return;
 RESUME.lesson={id:id,ph:ph};resumeSave();resumeDraw()}
function resumeSongSet(name,speed){const n=resSongName(name);if(!n)return;const sp=resSpeed(speed);const c=RESUME.song;
 if(c&&c.name===n&&c.speed===sp)return;RESUME.song={name:n,speed:sp};resumeSave();resumeDraw()}
function resumeRow(badge,title,meta,label,act,p){const r=document.createElement('div');r.className='resrow';
 const d=document.createElement('div');d.className='resinfo';
 const b=document.createElement('span');b.className='ressrc';b.textContent=badge;
 const t=document.createElement('b');t.className='resttl';t.textContent=title;
 const m=document.createElement('span');m.className='resmeta';m.textContent=meta;
 d.appendChild(b);d.appendChild(t);d.appendChild(m);
 const btn=document.createElement('button');btn.type='button';btn.className='btn s'+(p?' p':'');btn.dataset.res=act;btn.textContent=label;
 r.appendChild(d);r.appendChild(btn);return r}
function resumeDraw(){const sec=$('resume'),box=$('resList');if(!sec||!box)return;
 let L=RESUME.lesson?byId(RESUME.lesson.id):null,ph=RESUME.lesson?RESUME.lesson.ph:'learn';
 if(L&&mastered.has(L.id)){L=null;if(RESUME.lesson){RESUME.lesson=null;resumeSave()}}
 const song=RESUME.song&&RESUME.song.name?RESUME.song:null;
 box.textContent='';
 if(!L&&!song){sec.hidden=true;return}
 if(L){const r=lref(L.id),tr=RES_TRK[nupTrack(L)]||'Lesson';
  box.appendChild(resumeRow('📖 '+tr+' · lesson '+(r?r.n:'?'),L.t,'Stopped at step '+(RES_PH[ph]||RES_PH.learn),'▶ Continue lesson','lesson',true))}
 if(song)box.appendChild(resumeRow('🎧 Song player',song.name,'Stopped at '+song.speed+'% speed · load the file again to play','▶ Open song player','song',!L));
 sec.hidden=false}
function resumeLessonGo(){const r=RESUME.lesson,l=r?byId(r.id):null,st=$('studio');if(!l||!st)return;
 openLesson(r.id,r.ph);if(typeof tabShow==='function')tabShow(st);
 st.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>{try{pulse('#studio')}catch(e){}},430);
 toast('📖 Back to '+l.t)}
function resumeSongGo(){const s=RESUME.song,d=s?$('songplay'):null;if(!s||!d)return;
 d.open=true;if(typeof tabShow==='function')tabShow(d);
 d.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>{try{pulse('#songplay')}catch(e){}},430);
 toast('🎧 Load '+s.name+' again to play at '+s.speed+'%')}
function resumeClear(){RESUME.lesson=null;RESUME.song=null;resumeSave();resumeDraw();toast('↩ Resume card cleared')}
/* 29b runs before 34-init-core.js declares safe(), so the wiring uses its own try/catch. */
try{const box=$('resList');if(box)box.onclick=e=>{const btn=e.target.closest('[data-res]');if(!btn)return;
 if(btn.dataset.res==='lesson')resumeLessonGo();else if(btn.dataset.res==='song')resumeSongGo()};
 const c=$('resumeClear');if(c)c.onclick=resumeClear;resumeDraw()}catch(e){console.warn('RGS init: resume card',e)}
if(typeof window!=='undefined'){Object.assign(window,{__gtdResume:{state:()=>({on:!!($('resume')&&!$('resume').hidden),lesson:RESUME.lesson?Object.assign({},RESUME.lesson):null,song:RESUME.song?Object.assign({},RESUME.song):null}),setLesson:resumeLessonSet,setSong:resumeSongSet,draw:resumeDraw,clear:resumeClear}})}
