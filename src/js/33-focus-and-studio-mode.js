/* ═════ SPOTLIGHT & DUAL-FOCUS MODE ═════ */
const safeFn=(f,n)=>{try{f()}catch(e){console.warn('RGS:',n,e)}};
const FOCUS={on:false,primary:null,second:null,max:2};
function focusMods(){return Array.from(document.querySelectorAll('.card'))}
function focusName(el){const h=el.querySelector('.ch h2,.ch h3');return h?h.textContent.trim().slice(0,24):'Module'}
function focusApply(){
 document.body.classList.toggle('focus-mode',FOCUS.on);
 document.body.classList.toggle('dual-focus',FOCUS.on&&!!FOCUS.second);
 focusMods().forEach(c=>{c.classList.remove('is-focused');if(!FOCUS.on)return;
  if(c===FOCUS.primary||c===FOCUS.second)c.classList.add('is-focused')});
 const pill=$('focusPill');if(pill)pill.style.display=FOCUS.on?'flex':'none';
 const pn=$('focusPrimaryName');if(pn&&FOCUS.primary)pn.textContent=focusName(FOCUS.primary);
}
function focusEnter(el){if(!el)return;
 if(!FOCUS.on){FOCUS.on=true;FOCUS.primary=el;FOCUS.second=null}
 else if(el===FOCUS.primary||el===FOCUS.second)return;
 else if(!FOCUS.second){FOCUS.second=el}
 else {FOCUS.second=el}
 focusApply();el.scrollIntoView({behavior:'smooth',block:'center'})}
function focusPair(el){if(!FOCUS.on||!el)return;if(el===FOCUS.primary)return;FOCUS.second=el;focusApply();el.scrollIntoView({behavior:'smooth',block:'center'})}
function focusExit(){FOCUS.on=false;FOCUS.primary=null;FOCUS.second=null;focusApply()}
// inject Focus buttons into module headers
function focusInject(){
 focusMods().forEach(card=>{
  /* The studio header already owns its lesson-focus toggle; a second 🎯 Focus there is confusing. */
  if(card.id==='studio')return;
  const ch=card.querySelector('.ch');if(!ch||ch.querySelector('.modfocus'))return;
  const btn=document.createElement('button');btn.className='btn s modfocus';btn.type='button';btn.textContent='🎯 Focus';btn.tabIndex=-1;
  btn.onclick=e=>{e.stopPropagation();focusEnter(card)};
  ch.appendChild(btn);
 });
 // floating pill
 if(!$('focusPill')){
  const pill=document.createElement('div');pill.id='focusPill';pill.className='focuspill';
  pill.innerHTML='<b id="focusPrimaryName">Focused</b>'+
   '<button class="btn s" data-pair="neck">🎸 Neck</button>'+
   '<button class="btn s" data-pair="metro">⏱ Click</button>'+
   '<button class="btn s" data-pair="tuner">🎛 Tuner</button>'+
   '<button class="btn s" data-exit>✕ Exit (Esc)</button>';
  document.body.appendChild(pill);
  pill.querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>{
   const t=b.dataset.pair;const map={neck:'#board',metro:'#metro',tuner:'#tuner'};
   const el=document.querySelector(map[t]);if(el)focusPair(el.closest('.card')||el)});
  pill.querySelector('[data-exit]').onclick=focusExit;
 }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&FOCUS.on){e.preventDefault();focusExit()}});
document.addEventListener('click',e=>{
 if(!FOCUS.on)return;
 const t=e.target;
 if(t.closest('.card.is-focused')||t.closest('.focuspill')||t.closest('.modfocus'))return;
 // clicking blurred background exits
 if(!t.closest('.card'))focusExit();
});
safeFn(focusInject,'focus');
// top-bar toggle: inject a candle button into nav if space
safeFn(()=>{const nav=document.querySelector('.ntools');if(nav&&!$('#focusToggle')){const b=document.createElement('button');b.id='focusToggle';b.className='btn s';b.textContent='🕯 Focus';b.onclick=()=>{const c=document.elementFromPoint(window.innerWidth/2,window.innerHeight/2);const card=c&&c.closest('.card');if(card)focusEnter(card)};nav.appendChild(b)}},'focusToggle');/* ═════ TEACHER / STUDENT STUDIO MODE ═════ */
const safeFn2=(f,n)=>{try{f()}catch(e){console.warn('RGS:',n,e)}};
const STUD={assign:null,tab:'student',assignLink:false};
function studioOpen(){const m=$('studioModal');if(!m)return;m.hidden=false;studioRender();const f=studioFocusables();if(f.length)f[0].focus()}
function studioFocusables(){const m=$('studioModal');if(!m)return[];
 return [...m.querySelectorAll('button,input,select,textarea,a[href]')].filter(el=>!el.disabled&&el.tabIndex>=0&&!el.closest('[hidden]'))}
function studioClose(back){const m=$('studioModal');if(m)m.hidden=true;if(back){const b=$('studioModeBtn');if(b&&b.focus)b.focus()}}
function studioRender(){const st=$('studioStudent'),tc=$('studioTeacher');if(!st||!tc)return;
 if(STUD.tab==='student'){st.hidden=false;tc.hidden=true;studioRenderStudent()}else{st.hidden=true;tc.hidden=false;studioRenderTeacher()}}
function studioSetTab(t){STUD.tab=t;const tabs=$('studioTabs');if(tabs)[...tabs.children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));studioRender()}
// ---- student ----
function asgClean(a){if(!a||typeof a!=='object'||a.type!=='rgs-assignment')return null;const ct=a.customTab;let customTab=null;if(ct&&typeof ct==='object'&&!Array.isArray(ct)&&typeof ct.tab==='string'&&ct.tab.trim()){customTab={t:String(ct.t||'Assigned tab').slice(0,120),a:String(ct.a||'').slice(0,120),bpm:cl(Math.round(+ct.bpm)||0,0,400),tab:ct.tab.slice(0,20000)}};return {type:'rgs-assignment',note:String(a.note||'').slice(0,500),bpm:cl(Math.round(+a.bpm)||0,0,400),lessons:(Array.isArray(a.lessons)?a.lessons:[]).map(String).filter(x=>/^[\w-]{1,40}$/.test(x)).slice(0,60),customTab:customTab}}
function studioLoadAssign(a){a=asgClean(a);if(!a)return false;S.set('active_assignment',a);STUD.assign=a;toast('📋 Assignment loaded','ok');studioRenderStudent();return true}
function studioRenderStudent(){
 const a=asgClean(S.get('active_assignment',null));STUD.assign=a;
 let h='<div class="rdwhy">Student View — your assignment and progress receipt.</div>';
 if(a){h+='<div class="card" style="margin-bottom:10px"><b>📋 Assigned by Teacher</b><p class="sub" style="margin:6px 0">'+esc(a.note||'')+'</p>'+
  '<p class="sub">Target BPM: '+(a.bpm||'—')+'</p><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">'+
  (a.lessons||[]).map(id=>'<button class="btn s" data-jump="'+id+'">Lesson '+id+'</button>').join('')+
  (a.customTab?'<button class="btn s" id="loadAssignTab">Load assigned tab</button>':'')+'</div></div>'}
 else h+='<p class="sub">No active assignment. Import one or open a #assign= link.</p>';
 h+='<button class="btn p" id="exportReport">📨 Export Student Report</button>';
 $('studioStudent').innerHTML=h;
 $('studioStudent').querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{openLesson(b.dataset.jump,'learn');studioClose()});
 const lt=$('studioStudent').querySelector('#loadAssignTab');if(lt)lt.onclick=()=>{if(a&&a.customTab){TAB.cur=a.customTab;TAB.bpm=a.customTab.bpm||TAB.bpm;TAB.events=parseTab(a.customTab.tab||'')||[];TAB.total=TAB.events.length;renderTabGrid(currentFilter());tabStop();toast('🎼 Assigned tab loaded','ok')}};
 const er=$('studioStudent').querySelector('#exportReport');if(er)er.onclick=studioExportReport;
}
function studioExportReport(){
 const minutes=PLOG.reduce((s,e)=>s+(Number.isFinite(+e.minutes)?Math.max(0,+e.minutes):0),0);
 const lessons={};ALL.forEach(l=>{lessons[l.id]={mastered:mastered.has(l.id),watched:watched.has(l.id)}});
 const bosses={};GATES.forEach(g=>{const r=BOSS.gates[g.id];if(r)bosses[g.id]=r.tier});
 const report={type:'rgs-student-report',name:'Student',date:new Date().toISOString(),minutes:minutes,lessons:lessons,bosses:bosses,passedDrills:[...CO.passed],weakSpots:ar('missed')||[]};
 const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='rgs-student-report.json';a.click();URL.revokeObjectURL(url);
 toast('📨 Report exported','ok');
}
// ---- teacher ----
function studioRenderTeacher(){
 const lessons=ALL.map(l=>'<label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" value="'+l.id+'" class="assignLesson"> '+esc(l.e)+' '+esc(l.t)+'</label>').join('');
 let h='<div class="rdwhy">Teacher View — build an assignment and review student reports.</div>'+
  '<div style="display:grid;gap:8px">'+
  '<div><b>Lessons</b><div style="max-height:180px;overflow:auto;border:1px solid var(--ln);border-radius:10px;padding:8px;display:grid;grid-template-columns:1fr 1fr">'+lessons+'</div></div>'+
  '<div class="ctl"><label>Target BPM</label><input type="number" id="assignBpm" value="105" style="width:80px"></div>'+
  '<div class="ctl"><label>Teacher Note</label><input type="text" id="assignNote" style="width:100%"></div>'+
  '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn p" id="exportAssign">📤 Export Assignment</button><button class="btn s" id="copyAssignLink">🔗 Copy Assignment Link</button></div>'+
  '</div>'+
  '<hr style="margin:12px 0;border-color:var(--ln)">'+
  '<div><b>Student Report Reader</b><input type="file" id="reportFile" accept="application/json,.json" multiple style="margin-top:6px"></div>'+
  '<div id="reportCards" style="margin-top:10px"></div>';
 $('studioTeacher').innerHTML=h;
 $('exportAssign').onclick=studioExportAssign;
 $('copyAssignLink').onclick=studioCopyAssignLink;
 $('reportFile').onchange=studioLoadReports;
}
function studioExportAssign(){
 const lessons=[...document.querySelectorAll('.assignLesson:checked')].map(x=>x.value);
 const bpm=+($('assignBpm').value)||105;
 const note=$('assignNote').value||'';
 const customTab=TAB.cur?{t:TAB.cur.t,a:TAB.cur.a,bpm:TAB.cur.bpm,tab:TAB.cur.tab}:null;
 const assign={type:'rgs-assignment',lessons:lessons,customTab:customTab,bpm:bpm,note:note};
 const blob=new Blob([JSON.stringify(assign,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='rgs-assignment.json';a.click();URL.revokeObjectURL(url);
 toast('📤 Assignment exported','ok');
 STUD._lastAssign=assign;
}
function studioCopyAssignLink(){
 const a=STUD._lastAssign;if(!a){toast('Export an assignment first','warn');return}
 const b64=btoa(unescape(encodeURIComponent(JSON.stringify(a))));
 const link=location.origin+location.pathname+'#assign='+b64;
 navigator.clipboard&&navigator.clipboard.writeText(link).then(()=>toast('🔗 Link copied','ok')).catch(()=>prompt('Copy:',link));
}
function studioLoadReports(e){
 const files=e.target.files;if(!files||!files.length)return;
 const out=$('reportCards');out.innerHTML='';
 Array.from(files).forEach(f=>{
  const r=new FileReader();r.onload=()=>{
   try{const rep=JSON.parse(r.result);out.innerHTML+=studioReportCard(rep)}catch(x){out.innerHTML+='<p class="sub">Bad file: '+esc(f.name)+'</p>'}
  };r.readAsText(f);
 });
}
function studioReportCard(rep){
 if(!rep||rep.type!=='rgs-student-report')return '<div class="card"><p class="sub">Not a student report</p></div>';
 const mastered=Object.keys(rep.lessons||{}).filter(k=>rep.lessons[k].mastered).length;
 return '<div class="card" style="margin-bottom:8px"><b>'+esc(rep.name||'Student')+'</b> <span class="sub">'+esc(rep.date||'')+'</span>'+
  '<p class="sub">Minutes: '+(+rep.minutes||0)+' · Mastered: '+mastered+'/'+Object.keys(rep.lessons||{}).length+'</p>'+
  '<p class="sub">Bosses: '+Object.entries(rep.bosses||{}).map(([k,v])=>esc(k)+':'+esc(v)).join(', ')+'</p>'+
  '<p class="sub">Weak spots: '+(Array.isArray(rep.weakSpots)?rep.weakSpots:[]).map(esc).join(', ')+'</p></div>';
}
function clearAssignHash(){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){try{location.hash=''}catch(x){}}}
// auto-load from hash or import
function studioAutoLoad(){
 const m=location.hash.match(/assign=([^&]+)/);if(m){STUD.assignLink=true;try{const raw=JSON.parse(decodeURIComponent(escape(atob(m[1]))));const a=asgClean(raw);if(a){const tabLine=a.customTab?('Yes'+(a.customTab.t?' ('+a.customTab.t+')':'')):'No';const msg='📋 Teacher assignment found\n\nNote: '+(a.note||'(none)')+'\nTarget BPM: '+(a.bpm||'—')+'\nLessons: '+a.lessons.length+'\nCarries a tab: '+tabLine+'\n\nLoad this assignment?';const yes=confirm(msg);clearAssignHash();if(!yes){toast('Assignment cancelled','warn')}else{studioLoadAssign(a)}}}catch(x){}}
   const a=asgClean(S.get('active_assignment',null));if(a)STUD.assign=a;
}
// wrap progImport? Instead, listen for assignment files via a separate input (reuse pFile? no). Add global hashchange.
window.addEventListener('hashchange',studioAutoLoad);
safeFn2(studioAutoLoad,'studioAuto');
// wire modal
safeFn2(()=>{$('studioModeBtn').onclick=studioOpen;$('studioClose').onclick=()=>studioClose(true);
 $('studioTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;studioSetTab(b.dataset.t)}},'studioMode');
/* Escape closes Studio Mode from anywhere inside it — including the teacher note and BPM fields —
   and hands focus back to the footer button that opened it. Tab cycles inside the panel, the same
   way the next-step dialog traps it. */
document.addEventListener('keydown',e=>{const m=$('studioModal');if(!m||m.hidden)return;
 if(e.key==='Escape'){e.preventDefault();studioClose(true);return}
 if(e.key!=='Tab')return;
 const f=studioFocusables();if(!f.length)return;
 const a=document.activeElement,first=f[0],last=f[f.length-1];
 if(!m.contains(a)||(!e.shiftKey&&a===last)){e.preventDefault();first.focus()}
 else if(e.shiftKey&&a===first){e.preventDefault();last.focus()}});/* ═════ INIT ═════ */
