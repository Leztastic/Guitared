/* ═════ v2.13.1: floating tab window — Document Picture-in-Picture with a plain pop-up fallback ═════ */
const FLOAT_CSS = `
html.gtdf-html,html.gtdf-html body.gtdf-body{margin:0;padding:0;height:100%;min-height:0;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--f)}
.gtdf{display:flex;flex-direction:column;height:100vh;box-sizing:border-box;padding:9px 10px 10px;gap:7px;background:var(--bg);color:var(--ink);font-family:var(--f);overflow:hidden}
.gtdf *{box-sizing:border-box}
.gtdf-head{display:flex;align-items:center;gap:8px;min-height:28px;flex:none}
.gtdf-title{flex:1;min-width:0;font-size:14px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}
.gtdf-pick{max-width:46%;height:30px;font:700 12px var(--f);background:var(--sf2);color:var(--ink);border:1px solid var(--ln);border-radius:9px;padding:0 6px}
.gtdf-skel{margin:0;padding:6px 9px;font-size:11.5px;line-height:1.45;max-height:56px;overflow:auto;flex:none}
.gtdf-tab{flex:1;min-height:0;overflow:auto;margin:0;padding:9px 10px;background:var(--tab);color:var(--tabink);border:1px solid var(--tabln);border-radius:11px;font:12.5px/1.42 var(--m);white-space:pre;letter-spacing:.2px}
.gtdf-sys{margin:0 0 7px}
.gtdf-sys:last-child{margin-bottom:0}
.gtdf-bar{cursor:pointer;border-radius:4px}
.gtdf-bar:hover{background:color-mix(in srgb,var(--br) 18%,transparent)}
.gtdf-bar.now{background:color-mix(in srgb,var(--br) 42%,transparent);color:var(--tabink);box-shadow:0 0 0 1px var(--br)}
.gtdf-empty{color:var(--mut)}
.gtdf-strip{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;flex:none;background:var(--sf);border:1px solid var(--ln);border-radius:12px;padding:6px 7px}
.gtdf-strip .btn,.gtdf-btn{min-height:38px;min-width:40px;padding:7px 9px;font-size:13px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--ln);background:var(--sf2);color:var(--ink);font-weight:800;cursor:pointer;white-space:nowrap;font-family:var(--f)}
.gtdf-strip .btn.p{background:linear-gradient(100deg,var(--br),var(--br2));color:var(--bink);border-color:transparent}
.gtdf-strip .btn.d{background:var(--bad);color:var(--bink);border-color:transparent}
.gtdf-strip .btn:disabled{opacity:.42;pointer-events:none}
.gtdf-bpm{display:inline-flex;align-items:center;gap:3px}
.gtdf-bpmv{display:inline-block;min-width:31px;text-align:center;font:900 13px var(--m);color:var(--br)}
.gtdf-barnow{margin-left:auto;font-size:12px;font-weight:900;color:var(--br);white-space:nowrap;padding-left:2px}
`;
const TF={win:null,mode:'',timer:null,bar:0,ownsLoop:false,key:'',html:'',barKey:'',skel:'',themeKey:'',optsKey:'',modelKey:'',model:null};
function setFloatMsg(m){const e=$('tabFloatMode');if(e)e.textContent=m}
function updateFloatButton(){const b=$('tabFloat');if(!b)return;const on=!!TF.win;b.textContent=on?'⏹ Close floating window':'🪟 Float tab window';b.setAttribute('aria-pressed',String(on));b.classList.toggle('d',on)}
function setTabBpm(v){
 const b=cl(Math.round((+v||110)/5)*5,60,200);TAB.bpm=b;
 const s=$('tabBpm');if(s){s.value=b;try{fillRange(s)}catch(e){}}
 const l=$('tabBpmV');if(l)l.textContent=b;
 tabFloatRefresh();
}
function tabFloatModel(){
 const cur=TAB.cur;if(!cur)return {systems:[],bars:[]};
 const opts=tabOptsOf(cur),sig=opts.sig||'4/4',fit=!!opts.fit;
 const key=(cur.id||'')+'|'+(cur.custom?1:0)+'|'+fit+'|'+sig+'|'+(opts.snap||'')+'|'+(cur.tab||'');
 if(TF.model&&TF.modelKey===key)return TF.model;
 const lines=String(cur.tab||'').split(String.fromCharCode(13)).join('').split(String.fromCharCode(10)).map(l=>l.trim()).filter(l=>/^[ebgda][|]/i.test(l));
 const cpb=Math.round(sigBeats(sig)*6);
 const systems=[],bars=[];let off=0;
 for(let b=0;b+6<=lines.length;b+=6){
  const raw=lines.slice(b,b+6),m0=raw[0].match(/^[ebgda][|]/i),pref=m0?m0[0]:'',prefs=raw.map(l=>{const mm=l.match(/^[ebgda][|]/i);return mm?mm[0]:pref});
  const rows=raw.map(l=>l.replace(/^[ebgda][|]/i,''));
  const seg=rows.map(l=>l.replace(/[|]/g,'').split(String.fromCharCode(92)).join('-').replace(/[hpb~()^r]/gi,'-'));
  const L=Math.max.apply(null,seg.map(s=>s.length));
  const cnt={};rows.forEach(r=>{let pos=0;for(const ch of r){if(ch==='|'){if(pos>0&&pos<=L)cnt[pos]=(cnt[pos]||0)+1}else pos++}});
  const top=Math.max(0,...Object.values(cnt)),need=Math.min(3,Math.max(1,top));
  const cuts=Object.keys(cnt).map(Number).filter(k=>cnt[k]>=need).sort((x,y)=>x-y);
  const sysBars=[];
  const addBar=(locFrom,locTo)=>{const idx=bars.length;const bar={idx:idx,sys:systems.length,from:fit?idx*cpb:off+locFrom,to:fit?(idx+1)*cpb:off+locTo,locFrom:locFrom,locTo:locTo};bars.push(bar);sysBars.push(bar)};
  if(cuts.length){const e=[0].concat(cuts.filter(c=>c<L),[L]);for(let q=0;q<e.length-1;q++)if(e[q+1]>e[q])addBar(e[q],e[q+1])}
  else for(let q=0;q<L;q+=cpb)addBar(q,Math.min(L,q+cpb));
  systems.push({pref:pref,prefs:prefs,rows:rows,L:L,sysBars:sysBars});off+=L;
 }
 const model={systems:systems,bars:bars};TF.modelKey=key;TF.model=model;return model;
}
function floatIdxToRaw(row,local){
 if(local<=0)return 0;let pos=0;
 for(let i=0;i<row.length;i++){if(row[i]==='|')continue;pos++;if(pos>=local)return i+1}
 return row.length;
}
function tabFloatHtml(model,barIdx){
 let h='';
 model.systems.forEach(sys=>{
  h+='<div class="gtdf-sys">';
  sys.rows.forEach((row,ri)=>{
   h+=esc((sys.prefs&&sys.prefs[ri])||sys.pref);
   if(sys.sysBars.length){let cur=0;
    sys.sysBars.forEach(bar=>{
     const a=floatIdxToRaw(row,bar.locFrom),z=floatIdxToRaw(row,bar.locTo);
     h+=esc(row.slice(cur,a))+'<span class="gtdf-bar'+(bar.idx===barIdx?' now':'')+'" data-bar="'+bar.idx+'">'+esc(row.slice(a,z))+'</span>';cur=z;
    });
    h+=esc(row.slice(cur));
   }else h+=esc(row);
   h+='\n';
  });
  h+='</div>';
 });
 return h;
}
function tabFloatCurrentBar(model){
 const bars=model.bars;if(!bars.length)return null;
 let idx=cl(TF.bar|0,0,bars.length-1);
 if(TAB.on&&TAB.span&&typeof AC!=='undefined'&&AC){
  const beat=60/(+TAB.bpm||110),colSec=TAB.triplet?beat/3:beat/6,c=(AC.currentTime-TAB.t0)/colSec;
  if(c>=0){const col=(TAB._baseCol||0)+cl(c,0,Math.max(0,TAB.span-1e-6));
   for(let i=0;i<bars.length;i++)if(col>=bars[i].from&&col<bars[i].to)return bars[i];
   if(col>=bars[bars.length-1].to)return bars[bars.length-1];
  }
 }
 return bars[idx];
}
function tabFloatSetLoopRange(bar){
 if(!bar)return;
 TAB.loopA=bar.from;TAB.loopB=Math.max(bar.from,bar.to-1);TAB._lp=2;TF.ownsLoop=true;
 const a=$('tabLoopA'),b=$('tabLoopB');if(a)a.value=TAB.loopA;if(b)b.value=TAB.loopB;
 try{tabLoopMarkers()}catch(e){}
}
function tabFloatPickBar(i){
 const model=tabFloatModel(),bar=model.bars[i];if(!bar)return;
 if(TAB.on&&!TAB.loop)return;
 TF.bar=i;TF.barKey='';TAB.cursor=bar.from;
 if(TAB.loop){tabFloatSetLoopRange(bar);if(TAB.on){tabStop();tabPlay()}}
 tabFloatRefresh();
}
function tabFloatFollowMainLoop(){
 if(!TF.win)return;
 const model=tabFloatModel();
 if(TAB._lp>=1){for(let i=0;i<model.bars.length;i++){if(TAB.loopA>=model.bars[i].from&&TAB.loopA<model.bars[i].to){TF.bar=i;TF.barKey='';break}}}
 tabFloatRefresh();
}
function tabFloatToggleLoop(){
 if(TAB.loop){
  TAB.loop=false;
  if(TF.ownsLoop){TAB.loopA=0;TAB.loopB=0;TAB._lp=0;TF.ownsLoop=false;const a=$('tabLoopA'),b=$('tabLoopB');if(a)a.value=0;if(b)b.value=0;try{tabLoopMarkers()}catch(e){}}
 }else{
  const bar=tabFloatCurrentBar(tabFloatModel());
  TAB.loop=true;tabFloatSetLoopRange(bar);
 }
 const c=$('tabLoop');if(c)c.checked=!!TAB.loop;
 if(TAB.on){tabStop();tabPlay()}
 tabFloatRefresh();
}
function copyFloatStyles(wd){
 if(wd.getElementById('gtdf-copied'))return;
 document.querySelectorAll('style').forEach(st=>{const c=wd.createElement('style');if(st.id)c.id=st.id;c.textContent=st.textContent;wd.head.appendChild(c)});
 const own=wd.createElement('style');own.id='gtdf-copied';own.textContent=FLOAT_CSS;wd.head.appendChild(own);
}
function floatMarkup(){return '<div class="gtdf">'
 +'<div class="gtdf-head"><b class="gtdf-title" id="gtdfTitle">Guitared tab</b><select class="gtdf-pick" id="gtdfPick" aria-label="Choose a tab" title="Choose a tab"></select></div>'
 +'<div class="skel gtdf-skel" id="gtdfSkel" hidden></div>'
 +'<div class="tabpre gtdf-tab" id="gtdfTab" role="group" aria-label="Tab lines — click a bar to make it the current bar"></div>'
 +'<div class="gtdf-strip" id="gtdfStrip">'
 +'<button type="button" class="btn s p gtdf-btn" id="gtdfPlay" title="Play or stop the tab demo">▶ Play</button>'
 +'<span class="gtdf-bpm" role="group" aria-label="Tempo"><button type="button" class="btn s gtdf-btn" id="gtdfBpmDown" aria-label="Tempo down 5 BPM" title="5 BPM slower">−</button><b class="gtdf-bpmv" id="gtdfBpmV">110</b><button type="button" class="btn s gtdf-btn" id="gtdfBpmUp" aria-label="Tempo up 5 BPM" title="5 BPM faster">+</button></span>'
 +'<button type="button" class="btn s gtdf-btn" id="gtdfLoop" aria-pressed="false" title="Loop the current bar">🔁 Loop bar</button>'
 +'<span class="gtdf-barnow" id="gtdfBar">Bar —</span>'
 +'</div></div>'}
function mountTabFloat(win,mode){
 const wd=win.document;
 wd.documentElement.lang='en';wd.documentElement.classList.add('gtdf-html');try{wd.title='Guitared — floating tab'}catch(e){}
 copyFloatStyles(wd);
 wd.body.className='gtdf-body';wd.body.innerHTML=floatMarkup();
 TF.win=win;TF.mode=mode;TF.ownsLoop=false;TF.key='';TF.html='';TF.barKey='';TF.optsKey='';TF.skel='';TF.themeKey='';TF.bar=0;
 const g=id=>wd.getElementById(id);
 g('gtdfPlay').onclick=()=>tabPlay();
 g('gtdfBpmDown').onclick=()=>setTabBpm((+TAB.bpm||110)-5);
 g('gtdfBpmUp').onclick=()=>setTabBpm((+TAB.bpm||110)+5);
 g('gtdfLoop').onclick=tabFloatToggleLoop;
 g('gtdfPick').onchange=e=>loadTab(e.target.value);
 g('gtdfTab').addEventListener('click',e=>{const b=e.target.closest('.gtdf-bar');if(b)tabFloatPickBar(+b.dataset.bar)});
 if(mode==='pip'){try{win.addEventListener('pagehide',()=>{if(TF.win===win)floatDetach('Floating window closed — control is back in the main window.')})}catch(e){}}
 clearInterval(TF.timer);TF.timer=setInterval(tabFloatRefresh,110);
 updateFloatButton();tabFloatRefresh();
}
function floatDetach(msg){
 if(!TF.win)return;
 TF.win=null;TF.mode='';
 if(TF.timer){clearInterval(TF.timer);TF.timer=null}
 if(TAB.on)tabStop();
 setFloatMsg(msg||'Floating window closed — control is back in the main window.');
 updateFloatButton();
}
function closeTabFloat(){
 const w=TF.win;if(!w)return;
 try{if(!w.closed)w.close()}catch(e){}
 floatDetach('Floating window closed — control is back in the main window.');
}
function openTabFloatFallback(why){
 let w=null;
 try{w=window.open('','guitared_tab_float','popup=yes,width=480,height=360,resizable=yes,scrollbars=no')}catch(e){}
 if(!w){const m='Pop-up blocked — allow pop-ups for this page and try again.';setFloatMsg(m);toast('🚫 '+m,'warn');return}
 try{w.document.open();w.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Guitared — floating tab</title></head><body></body></html>');w.document.close()}catch(e){}
 try{w.focus()}catch(e){}
 mountTabFloat(w,'popup');
 const m='Mode: pop-up window (fallback — '+why+').';setFloatMsg(m);toast('🪟 Floating tab opened in a pop-up window','ok');
}
function tabFloatToggle(){
 if(TF.win){closeTabFloat();return}
 const bc=browserDetect();if(!bc.floatOk){const m='Floating window needs Chrome or Edge.';setFloatMsg(m);toast('🪟 '+m,'warn');return}
 const dp=window.documentPictureInPicture;
 if(dp&&typeof dp.requestWindow==='function'){
  let pr=null;
  try{pr=dp.requestWindow({width:480,height:320})}catch(e){pr=null}
  if(pr&&typeof pr.then==='function'){
   setFloatMsg('Opening the Picture-in-Picture window…');
   pr.then(w=>{mountTabFloat(w,'pip');const m='Mode: Picture-in-Picture window.';setFloatMsg(m);toast('🪟 Floating tab opened in Picture-in-Picture','ok')})
     .catch(e=>{openTabFloatFallback(location.protocol==='file:'?'Picture-in-Picture needs serve.bat':((e&&e.message)||'Picture-in-Picture was refused'))});
   return;
  }
 }
 openTabFloatFallback('Document Picture-in-Picture is not supported in this browser');
}
function tabFloatRefresh(force){
 if(!TF.win)return;
 const w=TF.win;let wd=null;
 try{wd=w.document}catch(e){}
 if(!wd||w.closed||!wd.getElementById('gtdfTab')){const m=TF.mode==='popup'?'Pop-up window closed — control is back in the main window.':'Floating window closed — control is back in the main window.';floatDetach(m);return}
 const g=id=>wd.getElementById(id),cur=TAB.cur;
 const th=(document.documentElement.dataset.theme||'stage')+'|'+document.body.className;
 if(force||TF.themeKey!==th){TF.themeKey=th;wd.documentElement.dataset.theme=document.documentElement.dataset.theme||'stage';
  const cls=[...document.body.classList].filter(c=>c.startsWith('ui-theme-')||c==='boss-battle-active').join(' ');wd.body.className='gtdf-body'+(cls?' '+cls:'');}
 const tt=g('gtdfTitle');const title=cur?cur.t:'No tab loaded';if(tt.textContent!==title)tt.textContent=title;
 const tabs=allTabs(),ok=tabs.map(t=>t.id+'|'+t.t).join('\x1f');
 if(force||TF.optsKey!==ok){TF.optsKey=ok;g('gtdfPick').innerHTML=tabs.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.t)+'</option>').join('')}
 const want=cur?cur.id:'';const pk=g('gtdfPick');if(pk.value!==want)pk.value=want;
 const sk=$('tabSkel'),skh=sk&&!sk.hidden?sk.innerHTML.trim():'';
 if(force||TF.skel!==skh){TF.skel=skh;const e=g('gtdfSkel');if(skh){e.hidden=false;e.innerHTML=skh}else{e.hidden=true;e.innerHTML=''}}
 const key=cur?((cur.id||'')+'|'+(cur.custom?1:0)+'|'+(cur.tab||'')):'';
 if(force||TF.key!==key){TF.key=key;TF.bar=0;TF.barKey=''}
 const model=tabFloatModel();const bar=tabFloatCurrentBar(model);const barIdx=bar?bar.idx:-1;
 const baseKey=key+'|'+barIdx;
 if(force||TF.barKey!==baseKey){
  TF.barKey=baseKey;
  const html=cur?tabFloatHtml(model,barIdx):'<span class="gtdf-empty">Pick a tab in the main window.</span>';
  if(TF.html!==html){TF.html=html;g('gtdfTab').innerHTML=html}
 }
 const on=!!TAB.on,pb=g('gtdfPlay');const plab=on?'⏹ Stop':'▶ Play';if(pb.textContent!==plab)pb.textContent=plab;pb.classList.toggle('d',on);pb.classList.toggle('p',!on);
 const bpm=Math.round(+TAB.bpm||110),bv=g('gtdfBpmV');if(bv.textContent!==String(bpm))bv.textContent=bpm;
 const dn=g('gtdfBpmDown'),up=g('gtdfBpmUp');if(dn.disabled!==(bpm<=60))dn.disabled=bpm<=60;if(up.disabled!==(bpm>=200))up.disabled=bpm>=200;
 const mb=$('tabBpm');if(mb&&+mb.value!==bpm){mb.value=bpm;const ml=$('tabBpmV');if(ml)ml.textContent=bpm;try{fillRange(mb)}catch(e){}}
 const lb=g('gtdfLoop');lb.classList.toggle('p',!!TAB.loop);if(lb.getAttribute('aria-pressed')!==String(!!TAB.loop))lb.setAttribute('aria-pressed',String(!!TAB.loop));
 const bn=g('gtdfBar');const btxt=bar?('Bar '+(bar.idx+1)+' / '+model.bars.length):'Bar —';if(bn.textContent!==btxt)bn.textContent=btxt;
}
const tfb=$('tabFloat');if(tfb)tfb.onclick=tabFloatToggle;
if(typeof window!=='undefined')window.__gtdFloat={toggle:tabFloatToggle,close:closeTabFloat,state:()=>({open:!!TF.win,mode:TF.mode,bar:TF.bar}),refresh:tabFloatRefresh,model:tabFloatModel};

