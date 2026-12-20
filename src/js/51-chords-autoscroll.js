/* v2.13.6: auto-scroll — scrolls the page slowly, stops at the end, pauses while the pointer is over the sheet */
const CS_AUTO_SPEEDS={slow:16,medium:32,fast:64};
const CS_AUTO_ORDER=['slow','medium','fast'];
const CSA={on:false,hover:false,paused:false,raf:0,last:0,y:0,speed:'medium'};
function csAutoNote(t){const el=$('csAutoNote');if(el)el.textContent=t||''}
function csAutoBtn(){const b=$('csAuto');if(!b)return;b.textContent=CSA.on?'⏹ Stop auto-scroll':'▶ Start auto-scroll';b.setAttribute('aria-pressed',CSA.on?'true':'false')}
function csAutoSpeedName(){return CSA.speed.charAt(0).toUpperCase()+CSA.speed.slice(1)}
function csAutoUpdate(){if(CSA.on)csAutoNote(CSA.hover?'Paused while you hover':'Scrolling · '+csAutoSpeedName())}
function csAutoScroll(y){const se=document.scrollingElement||document.documentElement;try{se.scrollTo({top:y,left:0,behavior:'instant'})}catch(e){se.scrollTop=y}}
function csAutoStop(note){if(CSA.raf)cancelAnimationFrame(CSA.raf);CSA.raf=0;CSA.on=false;CSA.paused=false;CSA.last=0;csAutoBtn();if(note!==undefined)csAutoNote(note)}
function csAutoTick(ts){
 if(!CSA.on)return;
 const sec=$('chords');
 if(!sec||!sec.offsetParent){csAutoStop('Auto-scroll off');return}
 const se=document.scrollingElement||document.documentElement;
 const max=Math.max(0,se.scrollHeight-window.innerHeight);
 if(CSA.hover){CSA.paused=true;CSA.last=0;CSA.raf=requestAnimationFrame(csAutoTick);return}
 CSA.paused=false;
 if(!CSA.last)CSA.last=ts;
 const dt=Math.min(.25,Math.max(0,(ts-CSA.last)/1000));CSA.last=ts;
 CSA.y=Math.min(max,CSA.y+CS_AUTO_SPEEDS[CSA.speed]*dt);
 csAutoScroll(CSA.y);
 if(CSA.y>=max-.5){csAutoScroll(max);csAutoStop('Reached the end');return}
 CSA.raf=requestAnimationFrame(csAutoTick);
}
function csAutoStart(){
 if(CSA.on){csAutoStop('Auto-scroll off');return false}
 if(!CS.parsed){csAutoNote('Show a chord sheet first.');return false}
 const se=document.scrollingElement||document.documentElement;
 const max=Math.max(0,se.scrollHeight-window.innerHeight);
 CSA.y=se.scrollTop;
 if(max<=0){csAutoNote('Nothing to scroll — the sheet fits on screen.');return false}
 CSA.on=true;CSA.paused=!!CSA.hover;CSA.last=0;
 csAutoBtn();csAutoUpdate();
 CSA.raf=requestAnimationFrame(csAutoTick);
 return true;
}
/* v2.13.7: keyboard shortcuts for auto-scroll — Space starts/stops, −/+ step the speed. Active on the Chords tab only, and never while typing or in a dialog. */
function csAutoSpeedStep(d){
 const i=Math.max(0,Math.min(CS_AUTO_ORDER.length-1,CS_AUTO_ORDER.indexOf(CSA.speed)+d));
 const next=CS_AUTO_ORDER[i];
 if(next===CSA.speed){if(CSA.on)csAutoUpdate();return false}
 CSA.speed=next;
 const sel=$('csAutoSpeed');if(sel)sel.value=next;
 if(CSA.on)csAutoUpdate();
 return true;
}
function csAutoKey(e){
 if(typeof CURTAB==='undefined'||CURTAB!=='chords')return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(typeof TOURST!=='undefined'&&TOURST.on)return;
 if(typeof PT!=='undefined'&&PT.on)return;
 const sm=$('studioModal');if(sm&&!sm.hidden)return;
 const dlg=[...document.querySelectorAll('[role="dialog"],[aria-modal="true"]')];if(dlg.some(d=>!d.hidden&&d.getClientRects().length))return;
 const t=e.target&&e.target.nodeType===1?e.target:(document.activeElement||document.body);
 if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')))return;
 const k=e.key;
 if(e.code==='Space'||k===' '||k==='Spacebar'){
  if(t&&t.closest&&t.closest('button,a,summary,[role="button"],[role="tab"]'))return;
  e.preventDefault();e.stopPropagation();
  if(e.repeat)return;
  csAutoStart();return;
 }
 if(k==='-'||k==='_'||k==='+'||k==='='){
  e.preventDefault();e.stopPropagation();
  if(e.repeat)return;
  csAutoSpeedStep(k==='+'||k==='='?1:-1);
 }
}
