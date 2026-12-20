/* ═════ SHELL: SIX TAB PANELS + QUICK DRAWER ═════ */
/* The page used to be one long scroll. It is four panels now, and the cards are moved into them at
   boot instead of being rewritten: same ids, same markup, same handlers, so every cross-feature
   link, deep link and test hook keeps working. The panel a card lives in decides what is on screen. */
const TABS=[{id:'learn',n:'🎓 Learn'},{id:'practice',n:'🛣 Practice'},{id:'play',n:'🎼 Play'},{id:'chords',n:'🎵 Chords'},{id:'tools',n:'🧰 Tools'},{id:'amp',n:'🎸 Amp'}];
/* var, not const: navNow() runs while 56-nav is still being evaluated, before this file does. */
var QK={on:false,m:'tune',mic:false,taps:[],tapT:null};
let CURTAB='learn';
const PANELS=(function(){
 const main=$('main');if(!main)return {};
 const mk=id=>{const p=document.createElement('div');p.id='panel-'+id;p.className='panel';
  p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','tab-'+id);p.tabIndex=-1;return p};
 const P={};TABS.forEach(t=>P[t.id]=mk(t.id));
 const put=(p,items)=>items.forEach(e=>{if(e)p.appendChild(e)});
 put(P.learn,[document.querySelector('.hero'),$('startHere'),$('guide'),$('review'),$('studio'),$('lower')]);
 put(P.practice,[$('highway'),$('recall'),$('pulse'),$('gym')]);
 put(P.play,[$('tabs'),$('songplay'),$('songs')]);
 put(P.chords,[$('chords')]);
 put(P.tools,[$('board'),document.querySelector('aside.rail2'),$('ref')]);
 put(P.amp,[$('amp')]);
 TABS.forEach(t=>{const b=document.createElement('div');b.className='viewbar';b.dataset.viewbar=t.id;
  b.innerHTML='<span class="vbl">View</span><div class="vseg" role="group" aria-label="'+t.id+' view mode">'+
   '<button type="button" id="view-simple-'+t.id+'" data-view="simple" aria-pressed="true" class="on">Simple</button>'+
   '<button type="button" id="view-full-'+t.id+'" data-view="full" aria-pressed="false">Full</button></div>'+
   '<button type="button" class="btn s vmore" id="view-more-'+t.id+'" aria-expanded="false" aria-controls="panel-'+t.id+'">▸ More options</button>';
  P[t.id].insertBefore(b,P[t.id].firstChild)});
 TABS.forEach(t=>main.appendChild(P[t.id]));
 main.className='panels';
 return P})();
/* ── v2.13.8: per-tab Simple / Full switch. Simple hides [data-opt] until More options is opened. ── */
const VIEW_TABS=['learn','practice','play','chords','tools','amp'];
let VIEWMODE=(function(){let v=S.get('viewmode',{});if(!v||typeof v!=='object'||Array.isArray(v))v={};const o={};VIEW_TABS.forEach(t=>{o[t]=(v[t]==='full'||v[t]==='simple')?v[t]:'simple'});return o})();
const VIEW_MORE={};
function viewSave(){S.set('viewmode',VIEWMODE)}
function viewApply(tab){const p=PANELS&&PANELS[tab];if(!p)return;const mode=VIEWMODE[tab]||'simple';const open=!!VIEW_MORE[tab];
 p.classList.toggle('view-simple',mode==='simple');p.classList.toggle('view-full',mode==='full');p.classList.toggle('more-open',mode==='simple'&&open);p.dataset.view=mode;
 const bs=document.getElementById('view-simple-'+tab),bf=document.getElementById('view-full-'+tab),bm=document.getElementById('view-more-'+tab);
 if(bs){bs.classList.toggle('on',mode==='simple');bs.setAttribute('aria-pressed',String(mode==='simple'))}
 if(bf){bf.classList.toggle('on',mode==='full');bf.setAttribute('aria-pressed',String(mode==='full'))}
 if(bm){bm.hidden=mode!=='simple';bm.setAttribute('aria-expanded',String(open));bm.textContent=open?'▾ Hide options':'▸ More options'}}
function setViewMode(tab,mode){if(VIEW_TABS.indexOf(tab)<0)return;VIEWMODE[tab]=mode==='full'?'full':'simple';VIEW_MORE[tab]=false;viewSave();viewApply(tab);return VIEWMODE[tab]}
function viewToggleMore(tab){if(VIEW_TABS.indexOf(tab)<0)return false;VIEW_MORE[tab]=!VIEW_MORE[tab];viewApply(tab);return VIEW_MORE[tab]}
if(typeof window!=='undefined')window.__gtdView={tabs:VIEW_TABS.slice(),mode:t=>VIEWMODE[t]||'simple',set:setViewMode,more:viewToggleMore,state:()=>({mode:Object.assign({},VIEWMODE),more:Object.assign({},VIEW_MORE)})};
function panelOf(el){return el&&el.closest?el.closest('.panel'):null}
function tabIdOf(el){const p=panelOf(el);return p?p.id.replace(/^panel-/,''):''}
/* Anything that used to scroll to a section now has to bring its panel up first. */
function tabShow(el){const id=tabIdOf(el);if(id&&id!==CURTAB)switchTab(id)}
function switchTab(id,o){if(!PANELS[id])id='learn';
 const prev=CURTAB;if(!(o&&o.keep))tabQuiet(prev,id);
 CURTAB=id;S.set('tab',id);
 TABS.forEach(t=>{const p=PANELS[t.id],b=document.getElementById('tab-'+t.id),on=t.id===id;
  if(p)p.hidden=!on;
  if(b){b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1}});
 const m=$('main');if(m)m.setAttribute('data-tab',id);
 navNow();return id}
/* Leaving a tab gives up its loops: a drill that keeps animating or holding the mic in a panel
   nobody can see costs battery and, worse, can still score. */
function tabQuiet(prev,next){if(prev===next)return;
 try{
  if(prev==='practice'){gymStop();if(typeof hwStop==='function')hwStop();if(typeof rcStop==='function')rcStop();
   if(typeof STR!=='undefined'&&STR.on)strumOff()}
  if(prev==='play'){if(typeof TAB!=='undefined'&&TAB.on)tabStop();
   const b=document.querySelector('[data-a="sg-stop"]');if(typeof SG!=='undefined'&&SG.on&&b)b.click();
   if(typeof spPause==='function')spPause()}
  if(prev==='learn'){if(typeof DM!=='undefined'&&DM.on)demoStop();if(typeof CO!=='undefined'&&CO.on)coachStop(true)}
 }catch(e){console.warn('RGS tab:',e)}}
/* ── quick drawer: mini tuner / mini metronome, synced with the full Tools panels ── */
function qkShow(m){if(m)qkSetMode(m);QK.on=true;$('qk').hidden=false;
 ['miniTuneBtn','miniMetroBtn'].forEach(id=>{const b=$(id);if(b)b.setAttribute('aria-expanded','true')});
 if(QK.m==='tune')qkTuneInit();navNow()}
function qkHide(){QK.on=false;$('qk').hidden=true;
 ['miniTuneBtn','miniMetroBtn'].forEach(id=>{const b=$(id);if(b)b.setAttribute('aria-expanded','false')});
 /* Closing the drawer hands the input back: the analyser keeps running only for a user that
    still owns it (the full tuner, a drill), so an idle page stops burning the CPU on mic frames. */
 if(QK.mic){QK.mic=false;micPut('mini');qkTuneInit()}
 navNow()}
function qkSetMode(m){QK.m=m==='metro'?'metro':'tune';
 $('qkTune').hidden=QK.m!=='tune';$('qkMetro').hidden=QK.m!=='metro';
 [...$('qkTuneTab').parentNode.children].forEach(b=>{const on=b.dataset.m===QK.m;
  b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});
 if(QK.m==='tune')qkTuneInit();navNow()}
function qkTuneInit(){const s=$('mPres');if(!s)return;
 if(!s.options.length)s.innerHTML=Object.keys(TUNE).map(k=>'<option value="'+k+'">'+esc(TUNE[k].n)+'</option>').join('');
 s.value=st.tune;
 const b=$('mMic');if(b){b.textContent=QK.mic?'⏹ Stop':'🎙 Start';b.classList.toggle('d',QK.mic);b.classList.toggle('p',!QK.mic)}
 const h=$('mHint');if(h)h.textContent=QK.mic?'Listening — pick a string and watch the meter.':'Tuning preset retunes the whole app. Start the mic to watch the needle.'}
/* Any playing tab, song or demo goes quiet before the mic opens, or the tuner hears the synth
   instead of the guitar. The click is left alone: it is not playback. */
function qkPause(){try{stopPlucks()}catch(e){}
 try{if(typeof TAB!=='undefined'&&TAB.on)tabStop()}catch(e){}
 try{if(typeof HW!=='undefined'&&HW.on)hwStop()}catch(e){}
 try{if(typeof DM!=='undefined'&&DM.on)demoStop()}catch(e){}
 try{const b=document.querySelector('[data-a="sg-stop"]');if(typeof SG!=='undefined'&&SG.on&&b)b.click()}catch(e){}}
async function qkMicToggle(){if(QK.mic){QK.mic=false;micPut('mini');qkTuneInit();navNow();return}
 qkPause();
 try{await micGet('mini');QK.mic=true;markStep('tuner');qkTuneInit();navNow();toast('🎙 Quick tuner live','ok')}
 catch(x){QK.mic=false;micPut('mini');toast('🎤 '+micErrText(x),'bad');qkTuneInit()}}
/* The mini readout, fed from the same frame as the big one. r.sc is the smoothed cents. */
function qkTuner(r){if(!QK.on||QK.m!=='tune')return;
 const n=$('mNote'),c=$('mCents'),nd=$('mNeedle');if(!n||!c)return;
 if(!r){n.textContent='–';c.textContent='0¢';if(nd)nd.style.transform='translateX(0)';return}
 const ct=r.sc===undefined?r.cents:r.sc;
 n.innerHTML=SH[r.pc]+'<small>'+(Math.floor(r.midi/12)-1)+'</small>';
 c.textContent=(ct>0?'+':'')+ct.toFixed(1)+'¢';
 if(nd)nd.style.transform='translateX('+cl(ct*3,-54,54).toFixed(1)+'px)'}
function qkTap(){const n=performance.now();QK.taps=QK.taps.filter(t=>n-t<2500);QK.taps.push(n);
 if(QK.taps.length>=2){let s=0;for(let i=1;i<QK.taps.length;i++)s+=QK.taps[i]-QK.taps[i-1];
  setBpm(60000/(s/(QK.taps.length-1)))}
 if(QK.taps.length>5)QK.taps.shift();
 $('mTap').textContent='👆 '+QK.taps.length;clearTimeout(QK.tapT);
 QK.tapT=setTimeout(()=>{const b=$('mTap');if(b)b.textContent='👆 Tap';QK.taps=[]},2600)}
function tuneSync(){const s=$('mPres');if(s&&s.options.length)s.value=st.tune;
 const ps=$('pres');if(ps)[...ps.children].forEach(b=>b.classList.toggle('on',b.dataset.t===st.tune))}
function shellInit(){
 TABS.forEach(t=>{const s=document.getElementById('view-simple-'+t.id),f=document.getElementById('view-full-'+t.id),m=document.getElementById('view-more-'+t.id);
  if(s)s.onclick=()=>setViewMode(t.id,'simple');
  if(f)f.onclick=()=>setViewMode(t.id,'full');
  if(m)m.onclick=()=>viewToggleMore(t.id);
  viewApply(t.id)});
 document.querySelectorAll('#nlinks [data-tab]').forEach(b=>{
  b.addEventListener('click',()=>switchTab(b.dataset.tab));
  b.addEventListener('keydown',e=>{const i=TABS.findIndex(t=>t.id===b.dataset.tab);let j=-1;
   if(e.key==='ArrowRight')j=(i+1)%TABS.length;else if(e.key==='ArrowLeft')j=(i-1+TABS.length)%TABS.length;
   else if(e.key==='Home')j=0;else if(e.key==='End')j=TABS.length-1;
   if(j<0)return;e.preventDefault();switchTab(TABS[j].id);
   const nb=document.getElementById('tab-'+TABS[j].id);if(nb)nb.focus()})});
 $('miniTuneBtn').onclick=()=>{if(QK.on&&QK.m==='tune')qkHide();else qkShow('tune')};
 $('miniMetroBtn').onclick=()=>{if(QK.on&&QK.m==='metro')qkHide();else qkShow('metro')};
 $('qkClose').onclick=qkHide;
 $('qkTuneTab').onclick=()=>qkSetMode('tune');
 $('qkMetroTab').onclick=()=>qkSetMode('metro');
 $('mPres').onchange=()=>{setTune($('mPres').value);apply();hwInvalidate()};
 $('mMic').onclick=qkMicToggle;
 $('mMet').onclick=()=>{MT.on?mstop():mstart()};
 $('mBpmMinus').onclick=()=>setBpm(MT.bpm-1);
 $('mBpmPlus').onclick=()=>setBpm(MT.bpm+1);
 $('mTap').onclick=qkTap;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&QK.on){qkHide()}});
 qkTuneInit();
 switchTab(S.get('tab','learn'),{keep:true});
}

