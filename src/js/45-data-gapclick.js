/* ── v2.13.0: protect the player's data, remind without notifications, gap-click trainer ── */
(function(){try{const g=S.get('gapclick',null);if(g&&typeof g==='object'){MT.gapOn=!!g.on;MT.gapPlay=cl(+g.play||3,1,8);MT.gapMute=cl(+g.mute||1,1,4)}
 const a=$('gapOn'),b=$('gapPlay'),c=$('gapMute');if(!a)return;a.checked=MT.gapOn;b.value=String(MT.gapPlay);c.value=String(MT.gapMute);
 const save=()=>{MT.gapOn=a.checked;MT.gapPlay=+b.value;MT.gapMute=+c.value;S.set('gapclick',{on:MT.gapOn,play:MT.gapPlay,mute:MT.gapMute});if(!MT.gapOn)gapNote(false)};
 a.onchange=save;b.onchange=save;c.onchange=save}catch(e){console.warn('RGS init: gap click',e)}})();
const dayMs=864e5,since=ts=>ts?Math.floor((Date.now()-ts)/dayMs):null;
if(!S.get('firstSeen',0))S.set('firstSeen',Date.now());
/* durable storage: the browser may otherwise clear localStorage (Safari after about a week away, or when disk is tight) */
function storageAsk(){try{if(!navigator.storage||!navigator.storage.persist||S.get('persistAsked',false))return;S.set('persistAsked',true);
 navigator.storage.persist().then(ok=>{S.set('persisted',!!ok);dataMenuDraw()}).catch(()=>{})}catch(e){}}
function hasProgress(){return mastered.size>=2||(P.xp||0)>=40}
function dataStatusText(){const lb=S.get('lastBackup',0),d=since(lb),p=S.get('persisted',null);
 return 'Last backup: '+(!lb?'never':d===0?'today':d===1?'yesterday':d+' days ago')+' · Browser storage: '+(p===true?'protected':p===false?'can be cleared by the browser':'not checked yet')}
function dataMenuDraw(){const el=$('dataSt');if(el)el.textContent=dataStatusText();
 try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(v=>{if(v!==S.get('persisted',null)){S.set('persisted',!!v);const e2=$('dataSt');if(e2)e2.textContent=dataStatusText()}}).catch(()=>{})}catch(e){}}
function dataMenuInit(){const pnl=$('navMenuP');if(!pnl||$('dataRow'))return;const d=document.createElement('div');d.className='nmr';d.id='dataRow';
 d.innerHTML='<span class="sub">Your data</span><button type="button" class="btn s" id="dataBk">💾 Back up now</button><button type="button" class="btn s" id="dataRem">📅 Daily reminder</button><span class="sub" id="dataSt" style="flex-basis:100%"></span>';
 pnl.appendChild(d);$('dataBk').onclick=progExport;$('dataRem').onclick=reminderOpen;
 const mb=$('navMenuBtn');if(mb)mb.addEventListener('click',dataMenuDraw);dataMenuDraw()}
function backupNudge(force){if($('bkBanner')||$('supBanner'))return false;
 const ref=S.get('lastBackup',0)||S.get('firstSeen',Date.now());
 if(!force&&(!hasProgress()||S.get('bkNever',false)||Date.now()<S.get('bkSnooze',0)||since(ref)<14))return false;
 if(supportBusy())return false;
 const b=document.createElement('div');b.id='bkBanner';b.className='supb';b.setAttribute('role','status');
 b.innerHTML='<div>💾 <b>Your progress lives only in this browser.</b> A one-click backup keeps your streak and lessons safe if the browser ever clears its data.</div><div class="io"><button type="button" class="btn p s" data-b="now">Back up now</button><button type="button" class="btn s" data-b="later">Later</button><button type="button" class="btn s" data-b="never">Don’t remind me</button></div>';
 b.onclick=e=>{const k=e.target.closest('button');if(!k)return;
  if(k.dataset.b==='now'){progExport();b.remove()}
  else if(k.dataset.b==='later'){S.set('bkSnooze',Date.now()+14*dayMs);b.remove()}
  else{S.set('bkNever',true);b.remove()}};
 document.body.appendChild(b);return true}
/* a repeating calendar event: reminders without notifications or a server */
function icsText(s){return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
function icsFold(line){const out=[];let cur='',bytes=0;for(const ch of line){const n=new TextEncoder().encode(ch).length;if(bytes+n>74){out.push(cur);cur=' '+ch;bytes=1+n}else{cur+=ch;bytes+=n}}out.push(cur);return out.join('\r\n')}
function buildIcs(hhmm,url){const m=/^(\d{1,2}):(\d{2})$/.exec(hhmm||'')||['','18','00'],hh=String(cl(+m[1],0,23)).padStart(2,'0'),mm=String(cl(+m[2],0,59)).padStart(2,'0');
 const d=new Date(),ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'),stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 const link=/^https?:\/\/[^\s"'<>]+$/i.test(url||'')?url:'',desc='One lesson plus one Rhythm Highway run.'+(link?' '+link:'');
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Guitared//Practice reminder//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:guitared-'+Date.now().toString(36)+'@guitared','DTSTAMP:'+stamp,
  'DTSTART:'+ymd+'T'+hh+mm+'00','DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:'+icsText('🎸 Guitared: today’s 5 min'),'DESCRIPTION:'+icsText(desc)];
 if(link)L.push('URL:'+link);
 L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsText('Guitared practice'),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR');
 return L.map(icsFold).join('\r\n')+'\r\n'}
function reminderOpen(){if($('remDlg'))return;const here=/^https?:/i.test(location.protocol)?location.href.split('#')[0]:'';
 const ov=v26ov('<h3>📅 Daily practice reminder</h3><p class="sub">Downloads a calendar event that repeats every day. Open it to add it to Google, Apple or Outlook Calendar. Guitared itself never sends notifications and never sees your calendar.</p><div class="tio" style="align-items:center;gap:8px"><label class="sub" for="remT">Time</label><input type="time" id="remT" value="18:00"></div><div class="tio" style="align-items:center;gap:8px;margin-top:6px"><label class="sub" for="remU">Link in the reminder</label><input type="text" id="remU" style="flex:1" placeholder="https://… (optional)" value="'+esc(here)+'"></div><div class="io" style="margin-top:10px"><button class="btn p" id="remGo" type="button">Download reminder</button><button class="btn s" id="remX" type="button">Close</button></div>','Daily reminder');ov.id='remDlg';
 $('remGo').onclick=()=>{const txt=buildIcs($('remT').value,$('remU').value.trim()),u=URL.createObjectURL(new Blob([txt],{type:'text/calendar'})),a=document.createElement('a');a.href=u;a.download='guitared-reminder.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);toast('📅 Reminder downloaded — open it to add it to your calendar','ok')};
 $('remX').onclick=()=>ov.close()}
safe(dataMenuInit,'data menu');
setTimeout(()=>{try{if(mastered.size>=1)storageAsk();backupNudge(false)}catch(e){}},6000);
if(typeof window!=='undefined')window.__gtdData={ask:storageAsk,nudge:backupNudge,ics:buildIcs,draw:dataMenuDraw,text:dataStatusText,metro:{MT:MT,muted:gapMuted,start:mstart,stop:mstop}};
