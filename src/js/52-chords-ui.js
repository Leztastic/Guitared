function csSheetsLoad(){
 let raw;try{raw=S.get('chordSheets',[])}catch(e){raw=[]}
 if(!Array.isArray(raw))return [];
 const out=[],seenIds={};
 raw.slice(0,60).forEach((s,i)=>{
  if(!s||typeof s!=='object'||Array.isArray(s))return;
  if(typeof s.text!=='string'||!s.text.trim()||s.text.length>200000)return;
  let title=typeof s.title==='string'&&s.title.trim()?s.title.trim().slice(0,120):'Untitled chord sheet';
  let id=typeof s.id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(s.id)?s.id:'cs'+i;
  while(seenIds[id])id=id+'-x';seenIds[id]=1;
  out.push({id:id,title:title,text:s.text,time:csTimeSig(s.time)||'',at:typeof s.at==='number'&&isFinite(s.at)?s.at:0});
 });
 return out;
}
function csNewId(){CS.seq++;return 'cs'+Date.now().toString(36)+'-'+CS.seq}
function chordSaveSheet(title,text,time){
 const t=(title||'Untitled chord sheet').trim().slice(0,120)||'Untitled chord sheet';
 const ex=CS.sheets.find(s=>s.title===t);
 const rec={id:ex?ex.id:csNewId(),title:t,text:text,time:csTimeSig(time)||'4/4',at:Date.now()};
 CS.sheets=CS.sheets.filter(s=>s!==ex);
 CS.sheets.unshift(rec);
 if(CS.sheets.length>60)CS.sheets=CS.sheets.slice(0,60);
 const ok=S.set('chordSheets',CS.sheets);
 if(!ok){try{toast('Could not save the chord sheet — browser storage is full or blocked','bad')}catch(e){}}
 return {rec:rec,ok:ok};
}
function chordSheetList(){return CS.sheets.map(s=>({id:s.id,title:s.title,text:s.text,time:s.time||'',at:s.at}))}
function chordSheetDelete(id){
 const i=CS.sheets.findIndex(s=>s.id===id);if(i<0)return false;
 CS.sheets.splice(i,1);S.set('chordSheets',CS.sheets);return true;
}
function csMsg(text,cls){const el=$('csMsg');if(!el)return;el.textContent=text||'';el.className='sub'+(cls==='bad'?' csbad':cls==='ok'?' csok':cls==='warn'?' cswarn':'')}
const CS_SORTS={recent:'Newest first',oldest:'Oldest first',az:'Title A–Z',za:'Title Z–A'};
function csSavedQuery(){
 const el=$('csSearch'),sv=$('csSort');
 return {q:el?String(el.value||'').trim():'',sort:sv&&sv.value in CS_SORTS?sv.value:'recent'};
}
function csSavedList(){
 const v=csSavedQuery(),needle=v.q.toLowerCase();
 let rows=CS.sheets.map((s,i)=>({s:s,i:i}));
 if(needle)rows=rows.filter(r=>r.s.title.toLowerCase().indexOf(needle)>=0);
 if(v.sort==='az'||v.sort==='za'){
  const dir=v.sort==='az'?1:-1;
  rows.sort((a,b)=>dir*a.s.title.localeCompare(b.s.title,undefined,{sensitivity:'base'})||(a.i-b.i));
 }else if(v.sort==='oldest')rows.reverse();
 return rows.map(r=>r.s);
}
function csRefreshSaved(selId){
 const sel=$('csSaved');if(!sel)return;
 while(sel.firstChild)sel.removeChild(sel.firstChild);
 const v=csSavedQuery(),list=csSavedList();
 const o0=document.createElement('option');o0.value='';o0.textContent=!CS.sheets.length?'— no saved sheets —':!list.length?'— no sheets match —':'— pick a saved sheet —';sel.appendChild(o0);
 list.forEach(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.title;sel.appendChild(o)});
 sel.value=selId&&list.some(s=>s.id===selId)?selId:'';
 const del=$('csDelete');if(del)del.disabled=!sel.value;
 const note=$('csSavedNote');
 if(note)note.textContent=!CS.sheets.length?'Saved sheets stay in this browser between visits.':!v.q?CS.sheets.length+' saved on this device. Pick one to load it.':list.length?list.length+' of '+CS.sheets.length+' saved sheets match “'+v.q+'”.':'No saved sheets match “'+v.q+'”.';
}
function csChordHtml(c,shift,style){
 const disp=c.odd?c.tok:csTransposeChord(c.tok,shift,style);
 return c.odd?'<span class="cs-odd">'+esc(disp)+'</span>':'<b class="cs-chord">'+esc(disp)+'</b>';
}
function csBigChordHtml(c,shift,style){
 const disp=c.odd?c.tok:csTransposeChord(c.tok,shift,style);
 return c.odd?'<span class="cs-bigchord cs-odd">'+esc(disp)+'</span>':'<b class="cs-bigchord">'+esc(disp)+'</b>';
}
function csRender(){
 const out=$('csOut');if(!out)return;
 if(CSA.on)csAutoStop('Auto-scroll off');
 const p=CS.parsed;
 const titleEl=$('csTitle'),metaEl=$('csMeta'),shiftEl=$('csShift');
 if(!p){
  if(titleEl)titleEl.textContent='No chord sheet yet';
  if(metaEl)metaEl.textContent='';
  if(shiftEl)shiftEl.textContent='';
  out.innerHTML='<div class="csempty">Paste a chord sheet above and press Show chord sheet.</div>';
  return;
 }
 if(titleEl)titleEl.textContent=p.title||'Untitled chord sheet';
 const mp=[];if(p.artist)mp.push(p.artist);if(p.capo)mp.push('Capo: '+p.capo);if(p.tuning)mp.push('Tuning: '+p.tuning);if(p.key)mp.push('Key: '+p.key);if(p.tempo)mp.push('Tempo: '+p.tempo);if(p.time&&p.time!=='4/4')mp.push('Time: '+p.time);
 if(metaEl)metaEl.textContent=mp.join(' · ');
 if(shiftEl)shiftEl.textContent=csStatusText(p,CS.shift,CS.accStyle);
 const shift=CS.shift,style=CS.accStyle,beats=csBeatCount(p.time);
 let html=csDiagramsHtml(p,shift,style);
 p.blocks.forEach(b=>{
  html+='<div class="cs-block">';
  if(b.heading)html+='<h3 class="cs-sec">'+esc(b.heading)+'</h3>';
  b.items.forEach(it=>{
   if(it.type==='pair'){
    html+='<div class="cs-lyricline">';
    it.words.forEach(w=>{
     html+='<span class="cs-word">';
     w.parts.forEach(pt=>{
      const cs=pt.chords.map(c=>csChordHtml(c,shift,style)).join(' ');
      html+='<span class="cs-chunk"><span class="cs-chordslot">'+cs+'</span><span class="cs-ly">'+esc(pt.text).replace(/ /g,'&nbsp;')+'</span></span>';
     });
     html+='</span>';
    });
    html+='</div>';
   }else if(it.type==='strum'){
    html+='<div class="cs-strumrow">';
    it.chords.forEach(c=>{
     let bh='';for(let bi=1;bi<=beats;bi++)bh+='<i><u>'+bi+'</u><span></span></i>';
     html+='<div class="cs-strum">'+csBigChordHtml(c,shift,style)+'<div class="cs-beats" style="--csbeats:'+beats+'" aria-label="Empty strum bar, '+beats+' beats">'+bh+'</div></div>';
    });
    html+='</div>';
   }else{
    html+='<div class="cs-plain'+(it.note?' cs-note':'')+'">'+esc(it.text)+'</div>';
   }
  });
  html+='</div>';
 });
 out.innerHTML=html;
}
function csShowText(text,save){
 if(typeof text!=='string'||!text.trim()){CS.parsed=null;csRender();csMsg('Paste a chord sheet first — chords above lyrics, or chord-only lines.','bad');return {ok:false,error:'empty'}}
 if(text.length>200000){CS.parsed=null;csRender();csMsg('That chord sheet is too long (200,000 characters maximum).','bad');return {ok:false,error:'too long'}}
 let p;
 try{p=parseChordSheet(text)}catch(e){CS.parsed=null;csRender();csMsg('Could not read that chord sheet: '+String(e&&e.message||e),'bad');return {ok:false,error:'parse'}}
 if(!p.blocks.length||p.error){CS.parsed=null;csRender();csMsg(p.error||'No chord sheet content found. Paste chords and lyrics, or a chord-only line.','bad');return {ok:false,error:'empty'}}
 CS.parsed=p;CS.shift=0;CS.accStyle=p.accStyle;
 let rec=null,saved=true;
 if(save){const srch=$('csSearch');if(srch)srch.value='';const sr=chordSaveSheet(p.title||'Untitled chord sheet',text,p.time);rec=sr.rec;saved=sr.ok;CS.cur=rec.id;csRefreshSaved(rec.id)}
 csRender();
 if(!p.chords)csMsg('No chord names found — showing this sheet as plain text.',saved?'warn':'bad');
 else if(saved)csMsg('Chord sheet ready · Saved as “'+(p.title||'Untitled chord sheet')+'”','ok');
 else csMsg('Chord sheet shown, but it could not be saved (storage is full or blocked).','bad');
 return {ok:true,parsed:p,saved:saved&&!!rec};
}
function csLoadSheet(id){
 const sh=CS.sheets.find(s=>s.id===id);if(!sh)return false;
 const inp=$('csInput');if(inp)inp.value=sh.text;
 CS.cur=sh.id;CS.shift=0;
 let p=null;try{p=parseChordSheet(sh.text)}catch(e){}
 if(p&&p.blocks.length&&!p.error){const st=csTimeSig(sh.time);if(st)p.time=st;CS.parsed=p;CS.accStyle=p.accStyle;csRender();csMsg('Loaded saved chord sheet: “'+sh.title+'”','')}
 else{CS.parsed=null;csRender();csMsg('That saved sheet could not be read.','bad')}
 csRefreshSaved(sh.id);return true;
}
function csTranspose(d){if(!CS.parsed)return;CS.shift=Math.max(-11,Math.min(11,CS.shift+d));csRender()}
function csInit(){
 CS.sheets=csSheetsLoad();
 const show=$('csShow'),save=$('csSave'),minus=$('csMinus'),plus=$('csPlus'),orig=$('csOrig'),sel=$('csSaved'),del=$('csDelete'),input=$('csInput'),srch=$('csSearch'),sort=$('csSort');
 if(show)show.onclick=()=>{try{csShowText(input?input.value:'',true)}catch(e){csMsg('Could not show that chord sheet: '+String(e&&e.message||e),'bad')}};
 if(save)save.onclick=()=>{try{csShowText(input?input.value:'',true)}catch(e){csMsg('Could not save that chord sheet: '+String(e&&e.message||e),'bad')}};
 if(minus)minus.onclick=()=>csTranspose(-1);
 if(plus)plus.onclick=()=>csTranspose(1);
 if(orig)orig.onclick=()=>{CS.shift=0;csRender()};
 const autoBtn=$('csAuto'),autoSpd=$('csAutoSpeed'),outEl=$('csOut');
 document.addEventListener('keydown',csAutoKey,true);
 if(autoBtn)autoBtn.onclick=()=>csAutoStart();
 if(autoSpd){CSA.speed=autoSpd.value in CS_AUTO_SPEEDS?autoSpd.value:'medium';autoSpd.onchange=()=>{CSA.speed=autoSpd.value in CS_AUTO_SPEEDS?autoSpd.value:'medium';csAutoUpdate()}}
 if(outEl){
  outEl.addEventListener('pointerenter',()=>{CSA.hover=true;if(CSA.on){CSA.paused=true;CSA.last=0;csAutoUpdate()}});
  outEl.addEventListener('pointerleave',()=>{CSA.hover=false;if(CSA.on){CSA.paused=false;CSA.last=0;csAutoUpdate()}});
 }
 if(sel)sel.onchange=()=>{const id=sel.value;csRefreshSaved(id);if(id)csLoadSheet(id);else csMsg('Pick a saved sheet to load it.','')};
 if(srch)srch.oninput=()=>csRefreshSaved(sel?sel.value:'');
 if(sort)sort.onchange=()=>csRefreshSaved(sel?sel.value:'');
 if(del)del.onclick=()=>{const id=sel?sel.value:'';if(!id)return;const sh=CS.sheets.find(s=>s.id===id);if(!sh)return;chordSheetDelete(id);if(CS.cur===id){CS.cur='';CS.parsed=null;CS.shift=0;if(input)input.value='';csRender();csRefreshSaved('')}else csRefreshSaved('');csMsg('Deleted saved chord sheet: “'+sh.title+'”','');try{toast('🗑 Deleted chord sheet: '+sh.title,'ok')}catch(e){}};
 csRefreshSaved('');
 csRender();
 if(CS.sheets.length){const first=CS.sheets[0];csLoadSheet(first.id);csMsg('Loaded saved chord sheet: “'+first.title+'”','')}
 else csMsg('Paste a chord sheet and press Show chord sheet. It saves automatically.','');
}
csInit();
if(typeof window!=='undefined'){
 window.__gtdChords={parse:parseChordSheet,transposeChord:csTransposeChord,status:function(){return CS.parsed?csStatusText(CS.parsed,CS.shift,CS.accStyle):''},state:CS,show:function(txt,save){const s=String(txt==null?'':txt);if($('csInput'))$('csInput').value=s;return csShowText(s,save!==false)},load:csLoadSheet,del:chordSheetDelete,list:chordSheetList,render:csRender,transpose:csTranspose,statusText:csStatusText,timeSig:csTimeSig,beatCount:csBeatCount,shape:csChordShape,sheetChords:csSheetChords,auto:function(){return {on:CSA.on,hover:CSA.hover,paused:CSA.paused,speed:CSA.speed,speeds:CS_AUTO_SPEEDS,order:CS_AUTO_ORDER}}};
}
})();
