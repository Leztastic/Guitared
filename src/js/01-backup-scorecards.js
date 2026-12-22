/* ══ PROGRESS BACKUP ══ */
const BK='guitared_',OLDS=['guitared_','rgs_'];
function progDump(){const data={};try{Object.keys(localStorage).forEach(k=>{if(k.indexOf(BK)!==0)return;try{data[k]=JSON.parse(localStorage.getItem(k))}catch(e){}})}catch(e){}
return JSON.stringify({app:'Guitared',v:2,at:new Date().toISOString(),data},null,1)}
const isPlainObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const isNumVal=v=>typeof v==='number'&&Number.isFinite(v);
const isStrList=v=>Array.isArray(v)&&v.every(x=>typeof x==='string');
const progTabList=v=>Array.isArray(v)&&v.every(t=>isPlainObj(t)&&typeof t.t==='string'&&typeof t.tab==='string'&&(t.tags===undefined||isStrList(t.tags))&&(t.opts===undefined||isPlainObj(t.opts))&&(t.bpm===undefined||isNumVal(t.bpm))&&(t.a===undefined||typeof t.a==='string')&&(t.desc===undefined||typeof t.desc==='string'));
const progChordSheets=v=>Array.isArray(v)&&v.length<=60&&v.every(s=>isPlainObj(s)&&typeof s.id==='string'&&s.id.length<=80&&typeof s.title==='string'&&s.title.length<=120&&typeof s.text==='string'&&s.text.length<=200000&&(s.time===undefined||s.time==='4/4'||s.time==='3/4'||s.time==='6/8')&&(s.at===undefined||isNumVal(s.at)));
const progAmp=v=>isPlainObj(v)&&isNumVal(v.in)&&v.in>=0&&v.in<=24&&isNumVal(v.out)&&v.out>=0&&v.out<=100&&isNumVal(v.thr)&&v.thr>=-70&&v.thr<=-10&&typeof v.gate==='boolean'&&(v.rev===undefined||(isNumVal(v.rev)&&v.rev>=0&&v.rev<=100))&&(v.dly===undefined||(isNumVal(v.dly)&&v.dly>=60&&v.dly<=600))&&(v.fb===undefined||(isNumVal(v.fb)&&v.fb>=0&&v.fb<=70))&&(v.dlyMix===undefined||(isNumVal(v.dlyMix)&&v.dlyMix>=0&&v.dlyMix<=100))&&(v.clickVol===undefined||(isNumVal(v.clickVol)&&v.clickVol>=0&&v.clickVol<=100));
const progAmpTones=v=>isPlainObj(v)&&Object.keys(v).every(k=>/^[A-Za-z0-9]+$/.test(k)&&isPlainObj(v[k])&&Object.keys(v[k]).every(n=>['gain','low','mid','high'].indexOf(n)>=0&&isNumVal(v[k][n])));
const progAmpRigs=v=>Array.isArray(v)&&v.length<=20&&v.every(r=>isPlainObj(r)&&typeof r.name==='string'&&r.name.trim().length>0&&r.name.length<=40&&typeof r.tone==='string'&&/^[A-Za-z0-9]+$/.test(r.tone)&&typeof r.gate==='boolean'&&isNumVal(r.in)&&r.in>=0&&r.in<=24&&isNumVal(r.out)&&r.out>=0&&r.out<=100&&isNumVal(r.gain)&&r.gain>=-6&&r.gain<=18&&isNumVal(r.low)&&r.low>=-12&&r.low<=12&&isNumVal(r.mid)&&r.mid>=-12&&r.mid<=12&&isNumVal(r.high)&&r.high>=-12&&r.high<=12&&isNumVal(r.thr)&&r.thr>=-70&&r.thr<=-10&&isNumVal(r.rev)&&r.rev>=0&&r.rev<=100&&isNumVal(r.dly)&&r.dly>=60&&r.dly<=600&&isNumVal(r.fb)&&r.fb>=0&&r.fb<=70&&isNumVal(r.dlyMix)&&r.dlyMix>=0&&r.dlyMix<=100&&(r.at===undefined||isNumVal(r.at)));
const PROG_SHAPE={amp:progAmp,ampRigs:progAmpRigs,ampTones:progAmpTones,active_assignment:v=>v===null||(isPlainObj(v)&&v.type==='rgs-assignment'),beg:v=>typeof v==='boolean',bkNever:v=>typeof v==='boolean',bkSnooze:isNumVal,boss:isPlainObj,chordSheets:progChordSheets,customTabs:progTabList,tabs:progTabList,daily:isPlainObj,drills:isStrList,fileWarnDismissed:v=>typeof v==='boolean',fileWarnVer:isNumVal,firstSeen:isNumVal,fwhide:v=>typeof v==='boolean',fwon:v=>typeof v==='boolean',fwpaid:v=>typeof v==='boolean',gapclick:v=>isPlainObj(v)&&typeof v.on==='boolean'&&isNumVal(v.play)&&isNumVal(v.mute),ghid:v=>typeof v==='boolean',gpaid:v=>typeof v==='boolean',graceAt:isNumVal,guideVer:isNumVal,gymbest:v=>isPlainObj(v)&&Object.keys(v).every(k=>isNumVal(v[k])),gymlat:isNumVal,gymstat:v=>isPlainObj(v)&&Object.keys(v).every(k=>isPlainObj(v[k])),heroMin:v=>typeof v==='boolean',hwcalno:v=>typeof v==='boolean',hwlastkey:v=>typeof v==='string',hwlat:v=>isPlainObj(v)&&Object.keys(v).every(k=>isPlainObj(v[k])&&isNumVal(v[k].ms)),hwstat:isPlainObj,ladder:v=>isPlainObj(v)&&typeof v.a==='string'&&typeof v.b==='string'&&isNumVal(v.bpm),lastBackup:isNumVal,learnExpanded:v=>typeof v==='boolean',lessonFocus:v=>typeof v==='boolean',mastered:isStrList,mic:isPlainObj,missed:isStrList,neck:isPlainObj,onboard:v=>typeof v==='boolean',path:v=>typeof v==='string',pday:v=>isPlainObj(v)&&Object.keys(v).every(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&isNumVal(v[k])),persistAsked:v=>typeof v==='boolean',persisted:v=>typeof v==='boolean',plan:v=>Array.isArray(v)&&v.length===6&&v.every(isNumVal),plog:v=>Array.isArray(v)&&v.every(e=>isPlainObj(e)&&typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&isNumVal(e.minutes)),primer:v=>typeof v==='boolean',prof:isPlainObj,pulseBpm:isNumVal,pulseDone:v=>typeof v==='boolean',pulseStage:isNumVal,refview:v=>typeof v==='string',review:v=>isPlainObj(v)&&Object.keys(v).every(k=>isPlainObj(v[k])&&typeof v[k].kind==='string'),schema:v=>isNumVal(v)||(typeof v==='string'&&/^\d+$/.test(v)),seen:v=>typeof v==='boolean',sgbest:v=>isPlainObj(v)&&Object.keys(v).every(k=>isPlainObj(v[k])&&isNumVal(v[k].pct)),sgview:v=>typeof v==='string',startHere:v=>typeof v==='boolean',sound:v=>typeof v==='boolean',steps:isStrList,supp:isPlainObj,tab:v=>typeof v==='string',theme:v=>typeof v==='string',uiTheme:v=>typeof v==='string',unlockedThemes:isStrList,unlockedTones:isStrList,wake:v=>typeof v==='boolean',watched:isStrList,xpday:isPlainObj};
function progParse(txt){let o;try{o=JSON.parse(txt)}catch(e){return null}
if(!o||(+o.v||1)>2||(o.app!=='Guitared'&&o.app!=='RockGuitarSecrets')||!o.data||typeof o.data!=='object'||Array.isArray(o.data))return null;
const all=Object.keys(o.data).filter(k=>k.indexOf(BK)===0||OLDS.some(p=>k.indexOf(p)===0));if(!all.length)return null;const keys=[],skipped=[];all.forEach(k=>{const name=k.indexOf(BK)===0?k.slice(BK.length):k.slice(4);const ok=Object.prototype.hasOwnProperty.call(PROG_SHAPE,name)?PROG_SHAPE[name](o.data[k]):true;if(ok)keys.push(k);else skipped.push(k)});return {o,keys,skipped}}
function progExport(){try{const b=new Blob([progDump()],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
a.href=u;a.download='guitared-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
S.set('lastBackup',Date.now());try{dataMenuDraw()}catch(x){}toast('⬇ Progress exported','ok')}catch(e){toast('Could not export progress','bad')}}
/* Start over: throw away this browser's copy of the app — nothing else, and nothing on disk.
   There is no undo, so a backup is offered first and the confirmation says what goes. */
function progReset(){
const n=mastered.size;
if(!confirm('↺ Start over on this browser?\n\nThis clears '+n+' / '+ALL.length+' mastered lessons, your XP, the practice log and the Today list. A file you exported earlier is not affected.')){toast('↺ Start over cancelled','warn');return}
if(confirm('Save a backup first?\n\nOK exports your progress and then clears it. Cancel clears without a backup.'))safe(progExport);
let gone=0;try{Object.keys(localStorage).filter(k=>k.indexOf(BK)===0||OLDS.some(p=>k.indexOf(p)===0)).forEach(k=>{localStorage.removeItem(k);gone++})}catch(e){}
toast(gone?'↺ Started over — '+gone+' saved values cleared':'↺ Started over','ok');
setTimeout(()=>location.reload(),700)}
/* ══ SCORE CARDS ══ */
function fnv1a(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function scoreCode(mode,score,combo,acc,period){const hex=fnv1a(mode+'|'+score+'|'+combo+'|'+acc+'|'+period+'|GTD_V24_SALT').toString(16).toUpperCase().padStart(8,'0');return 'GTD-'+hex.slice(0,4)+'-'+hex.slice(4,8)}
function copyText(txt){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(()=>{}).catch(()=>fallback(txt))}else fallback(txt);function fallback(t){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){};document.body.removeChild(ta)}}
function copyScoreCard(mode,score,combo,acc,periodTag,btn){const urlLine=location.protocol.startsWith('http')?'\n'+location.origin+location.pathname:'';
const txt='🎸 Guitared — '+mode+'\nScore: '+String(score)+' · Combo: '+combo+'× · Accuracy: '+acc+'%\nVerify: '+scoreCode(mode,score,combo,acc,periodTag)+urlLine;
copyText(txt);if(btn){const orig=btn.textContent;btn.textContent='✅ Copied!';setTimeout(()=>btn.textContent=orig,2000)}}
function verifyScoreCard(msg){const m=msg.match(/Guitared — (.+?)\nScore: ([^·\n]+?) · Combo: (\d+)× · Accuracy: (\d+)%\nVerify: (GTD-[0-9A-F]{4}-[0-9A-F]{4})/);
if(!m)return null;
const mode=m[1],score=+m[2].replace(/\D/g,''),combo=+m[3],acc=+m[4],code=m[5];
// period tag extraction: trailing (YYYY-MM) or (YYYY-MM-DD) in mode
const pm=mode.match(/\((\d{4}-\d{2}(?:-\d{2})?)\)/);const period=pm?pm[1]:(new Date().toISOString().slice(0,10));
const ok=scoreCode(mode,score,combo,acc,period)===code;
return {mode,score,combo,acc,period,code,ok}}

function progImport(file){const r=new FileReader();
r.onerror=()=>toast('Could not read that file','bad');
r.onload=()=>{const p=progParse(String(r.result));if(!p){toast('That is not a Guitared backup','bad');return}const sk=p.skipped&&p.skipped.length?p.skipped:[];const skMsg=sk.length?' Skipped '+sk.length+' invalid value'+(sk.length===1?'':'s')+': '+sk.join(', '):'';if(!p.keys.length){alert('Nothing could be imported from this backup.'+skMsg);toast('Nothing imported — skipped '+sk.length+' invalid value'+(sk.length===1?'':'s'),'warn');return}
if(!confirm('Replace this browser\'s saved progress with '+p.keys.length+' values from the backup?'+(sk.length?'\n\nSkipped '+sk.length+' invalid value'+(sk.length===1?'':'s')+': '+sk.join(', '):''))){toast('Import cancelled','warn');return}
let n=0;p.keys.forEach(k=>{let nk=k;for(const pfx of OLDS){if(k.indexOf(pfx)===0){nk=BK+k.slice(pfx.length);break}};try{localStorage.setItem(nk,JSON.stringify(p.o.data[k]));n++}catch(e){saveWarn()}});
toast('⬆ Imported '+n+' values'+(sk.length?' — skipped '+sk.length+': '+sk.join(', '):'')+' — reloading',sk.length?'warn':'ok');setTimeout(()=>location.reload(),sk.length?2200:600)};
r.readAsText(file)}
