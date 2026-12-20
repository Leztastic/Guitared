const safe=(f,n)=>{try{f()}catch(e){console.warn('RGS init:',n,e)}};
const FILEWARN_VER=1;
function fileWarnDismiss(banner,persist){
 if(banner&&banner._ro)banner._ro.disconnect();
 if(banner&&banner.parentNode)banner.parentNode.removeChild(banner);
 document.body.style.paddingTop='';
 if(persist!==false){S.set('fileWarnDismissed',true);S.set('fileWarnVer',FILEWARN_VER)}
}
function fileWarnOpenGuide(){
 if(document.getElementById('fileWarnGuide')){const o=document.getElementById('fileWarnGuide');o.style.display='flex';return}
 const ov=document.createElement('div');ov.id='fileWarnGuide';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Microphone setup guide');
 ov.style.cssText='position:fixed;inset:0;z-index:470;display:flex;align-items:center;justify-content:center;background:var(--scrim);padding:16px';
 const card=document.createElement('div');card.style.cssText='width:min(560px,100%);max-height:80vh;overflow:auto;background:var(--sf);border:1px solid var(--br);border-radius:15px;padding:16px;color:var(--ink)';
 const title=document.createElement('div');title.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
 title.innerHTML='<b style="font-size:16px">🎤 Microphone setup guide</b>';
 const closeBtn=document.createElement('button');closeBtn.className='tx';closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','Close');title.appendChild(closeBtn);card.appendChild(title);
 const body=document.createElement('p');body.style.cssText='font-size:12.5px;font-weight:600;color:var(--mut);line-height:1.5;margin-bottom:12px';
 body.textContent='Browsers block the microphone on file:// pages, so the tuner and mic-based highway modes stay silent. Serve the folder over http://localhost instead:';card.appendChild(body);
 const h2=document.createElement('b');h2.style.cssText='display:block;font-size:12px;margin:8px 0 4px';h2.textContent='Easiest (uses the included helpers)';card.appendChild(h2);
 const ul=document.createElement('ul');ul.style.cssText='font-size:12.5px;font-weight:600;line-height:1.6;margin:0 0 10px 18px';
 ul.innerHTML='<li>Windows: double-click <code>serve.bat</code></li><li>macOS/Linux: run <code>sh serve.sh</code></li><li>Then open <code>http://localhost:8000/</code></li>';card.appendChild(ul);
 const h3=document.createElement('b');h3.style.cssText='display:block;font-size:12px;margin:8px 0 4px';h3.textContent='Or run this command in this folder';card.appendChild(h3);
 const cmd='python3 -m http.server 8000 --bind 127.0.0.1';
 const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;align-items:center;margin-bottom:6px';
 const input=document.createElement('input');input.type='text';input.readOnly=true;input.value=cmd;input.style.cssText='flex:1;font-family:monospace;font-size:12px;padding:6px 8px;border:1px solid var(--ln);border-radius:8px;background:var(--sf2);color:var(--ink)';
 const copyBtn=document.createElement('button');copyBtn.className='btn s';copyBtn.textContent='Copy';
 copyBtn.onclick=async()=>{let ok=false;try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(cmd);ok=true}}catch(e){}if(!ok){try{input.select();document.execCommand('copy');ok=true}catch(e){}}copyBtn.textContent=ok?'Copied!':'Copy failed';setTimeout(()=>{copyBtn.textContent='Copy'},1500)};
 row.appendChild(input);row.appendChild(copyBtn);card.appendChild(row);
 const note=document.createElement('p');note.style.cssText='font-size:11.5px;font-weight:600;color:var(--mut);line-height:1.5;margin:6px 0 10px';
 note.innerHTML='No Python? Try <code>python -m http.server 8000 --bind 127.0.0.1</code>. Any static host also fixes the mic.';card.appendChild(note);
 const readme=document.createElement('a');readme.href='README.txt';readme.target='_blank';readme.rel='noopener';readme.className='btn s';readme.textContent='📄 Open README.txt';readme.style.cssText='margin-right:6px';card.appendChild(readme);
 const dismissRow=document.createElement('div');dismissRow.style.cssText='display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap';
 const cb=document.createElement('input');cb.type='checkbox';cb.id='fileWarnDismissCb';cb.checked=true;
 const cbl=document.createElement('label');cbl.htmlFor='fileWarnDismissCb';cbl.style.cssText='font-size:12px;font-weight:600;color:var(--mut)';cbl.textContent='Don\u2019t show this banner again';
 const gotBtn=document.createElement('button');gotBtn.className='btn s p';gotBtn.textContent='Got it';
 dismissRow.appendChild(cb);dismissRow.appendChild(cbl);dismissRow.appendChild(gotBtn);card.appendChild(dismissRow);
 ov.appendChild(card);document.body.appendChild(ov);
 const focusables=()=>[...ov.querySelectorAll('button,input,a')].filter(e=>!e.disabled);
 const closeModal=()=>{document.removeEventListener('keydown',onKey);if(ov.parentNode)ov.parentNode.removeChild(ov);const opener=document.getElementById('fileWarnGuideBtn')||document.getElementById('fileWarnFooterBtn');if(opener&&opener.focus)opener.focus()};
 const onKey=e=>{if(e.key==='Escape'){e.preventDefault();closeModal();return}if(e.key!=='Tab')return;const f=focusables();if(!f.length)return;const a=document.activeElement,first=f[0],last=f[f.length-1];if(!ov.contains(a)||(!e.shiftKey&&a===last)){e.preventDefault();first.focus()}else if(e.shiftKey&&a===first){e.preventDefault();last.focus()}};
 document.addEventListener('keydown',onKey);ov.addEventListener('click',e=>{if(e.target===ov)closeModal()});
 closeBtn.onclick=closeModal;
 gotBtn.onclick=()=>{if(cb.checked){S.set('fileWarnDismissed',true);S.set('fileWarnVer',FILEWARN_VER)}const b=document.getElementById('fileWarnBanner');if(b)fileWarnDismiss(b,false);closeModal()};
 const firstBtn=card.querySelector('button');if(firstBtn)firstBtn.focus();
}
function fileWarnInit(){
 if(location.protocol!=='file:')return;
 const fio=document.querySelector('.fio');
 if(fio&&!document.getElementById('fileWarnFooterBtn')){
  const link=document.createElement('button');link.type='button';link.className='btn s';link.id='fileWarnFooterBtn';link.textContent='⚠ Mic setup';link.onclick=()=>fileWarnOpenGuide();fio.appendChild(link)
 }
 if(S.get('fileWarnDismissed',false)===true && S.get('fileWarnVer',0)===FILEWARN_VER)return;
 const banner=document.createElement('div');banner.id='fileWarnBanner';
 banner.style.cssText='position:fixed;top:var(--nav,62px);left:0;right:0;z-index:460;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;background:var(--sf);border-bottom:2px solid var(--warn);color:var(--ink);font-size:13px;font-weight:700;box-shadow:0 4px 16px var(--sh)';
 const pl=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||navigator.userAgent||'';
 const win=/Win/i.test(pl);
 const step=win?'On Windows, double-click <code>serve.bat</code>':'On macOS/Linux, run <code>sh serve.sh</code> in this folder';
 banner.innerHTML='<span style="flex:1;min-width:200px">🎤 Mic needs a local server. '+step+', then open <code>http://localhost:8000</code>. Browsers block the mic on <code>file://</code> pages.</span><button type="button" class="btn s" id="fileWarnGuideBtn" style="background:var(--warn);color:var(--bink);border-color:transparent">Setup guide</button><button type="button" class="tx" id="fileWarnClose" aria-label="Dismiss warning" style="font-size:18px;line-height:1">×</button>';
 document.body.appendChild(banner);
 const fitBanner=()=>{if(banner.parentNode)document.body.style.paddingTop=(banner.offsetHeight+4)+'px'};
 fitBanner();if(typeof ResizeObserver!=='undefined'){banner._ro=new ResizeObserver(fitBanner);banner._ro.observe(banner)}
 banner.querySelector('#fileWarnGuideBtn').onclick=()=>fileWarnOpenGuide();
 banner.querySelector('#fileWarnClose').onclick=()=>fileWarnDismiss(banner,true);
}
/* The four panels and the quick drawer exist before anything else draws, so a restored tab and a
   deep link land on the panel they belong to rather than on a hidden section. */
safe(shellInit,'shell');
safe(learnApplyDisclosure,'learn-disclosure');
$('key').innerHTML=KEYS.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');
(function(){const g={};Object.keys(SETS).forEach(k=>{const s=SETS[k];(g[s.g]=g[s.g]||[]).push(k)});
$('mode').innerHTML=Object.keys(g).map(n=>'<optgroup label="'+esc(n)+'">'+g[n].map(k=>'<option value="'+k+'">'+esc(SETS[k].n)+'</option>').join('')+'</optgroup>').join('')})();
$('pres').innerHTML=Object.keys(TUNE).map(k=>'<button class="pre" data-t="'+k+'">'+esc(TUNE[k].n)+'</button>').join('');
$('pres').onclick=e=>{const b=e.target.closest('.pre');if(!b||b.disabled)return;setTune(b.dataset.t);apply();hwInvalidate()};
safe(()=>{strs();beats();setSound(sound);apply()},'neck');
safe(gauge,'gauge');
safe(hwBuild,'highway');
safe(()=>{list();renderStage()},'studio');
safe(()=>{renderTabGrid('all');fillRange($('tabBpm'));fillRange($('tabVol'));fillRange($('tabBandVol'))},'tabs');
safe(advInit,'settings');safe(gymInit,'gym');safe(guideDraw,'guide');safe(planDraw,'plan');safe(rqInit,'review');safe(prof,'profile');safe(rcRules,'recall');safe(refDraw,'reference');
safe(()=>{$('pExport').onclick=progExport;$('pImport').onclick=()=>$('pFile').click();$('pReset').onclick=progReset;
$('pFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)progImport(f);e.target.value=''}},'backup');
safe(()=>hashRestore(true),'deep link');
safe(()=>{bossRecover();bossDraw()},'boss');
safe(()=>{const ts=$('themeSwitcher');if(ts)ts.onchange=e=>applyUITheme(e.target.value);const t=S.get('uiTheme','default');applyUITheme(t)},'ui theme');
safe(syncUnlocks,'unlocks');
safe(()=>{$('verifyBtn').onclick=()=>{const v=verifyScoreCard($('verifyInput').value||'');const o=$('verifyOut');if(!v){o.textContent='❌ Could not parse a score card';o.style.color='var(--bad)';return}o.textContent=v.ok?'✅ Verified Authentic Run':'❌ Invalid / Edited Score';o.style.color=v.ok?'var(--ok)':'var(--bad)'}},'verify');
requestAnimationFrame(loop);
/* PWA: register the service worker when supported (HTTPS/localhost only; silently no-ops elsewhere). */
/* ── v2.6: update banner, wake lock, latency calibration, onboarding, tab import ── */
function v26ov(html,label){const o=document.createElement('div');o.className='v26ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',label);o.innerHTML='<div class="v26card">'+html+'</div>';const prev=document.activeElement;
o.k=e=>{if(e.key==='Escape'){e.stopPropagation();o.close();if(o.onEsc)o.onEsc()}};
o.close=()=>{o.remove();document.removeEventListener('keydown',o.k,true);if(prev&&prev.focus)try{prev.focus()}catch(e){}};
document.addEventListener('keydown',o.k,true);document.body.appendChild(o);const f=o.querySelector('button');if(f)f.focus();return o}
function updBanner(){if($('v26upd'))return;const d=document.createElement('div');d.id='v26upd';d.className='v26upd';d.setAttribute('role','status');d.innerHTML='<span>✨ New version ready</span><button class="btn s p" type="button" id="v26r">Reload</button><button class="btn s" type="button" id="v26x" aria-label="Dismiss">✕</button>';document.body.appendChild(d);$('v26r').onclick=()=>location.reload();$('v26x').onclick=()=>d.remove()}
safe(()=>{if(!('serviceWorker' in navigator))return;const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)updBanner()});
navigator.serviceWorker.register('sw.js').then(r=>{const chk=()=>r.update().catch(()=>{});setInterval(chk,36e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})}).catch(()=>{})},'service worker');
/* wake lock: screen stays on only while something is playing or listening */
safe(()=>{if(!navigator.wakeLock)return;const wl={s:null,on:S.get('wake',true)!==false};
const upd=async()=>{try{const want=wl.on&&!document.hidden&&(MT.on||TAB.on||HW.on||MIC.on);
if(want&&!wl.s){wl.s=await navigator.wakeLock.request('screen');wl.s.addEventListener('release',()=>{wl.s=null})}
else if(!want&&wl.s){const s=wl.s;wl.s=null;await s.release()}}catch(e){wl.s=null}};
const m=$('mute'),b=document.createElement('button');b.type='button';b.className='btn s';b.id='wakeBtn';b.setAttribute('aria-pressed',String(wl.on));
const lab=()=>{b.textContent=wl.on?'💡 Stay awake':'💤 Auto-sleep';b.setAttribute('aria-pressed',String(wl.on))};lab();
b.onclick=()=>{wl.on=!wl.on;S.set('wake',wl.on);lab();upd();toast(wl.on?'💡 Screen stays on while you play':'💤 Screen may sleep')};
if(m&&m.parentNode)m.parentNode.insertBefore(b,m.nextSibling);setInterval(upd,3000);document.addEventListener('visibilitychange',upd)},'wake lock');
/* latency calibration: tap along to 8 scheduled clicks, median offset becomes the latency compensation */
function calOpen(){if($('v26cal'))return;if(!sound){toast('🔇 Unmute sound first','warn');return}const c=audio();if(c.resume)c.resume();
const o=v26ov('<h3>🎯 Latency calibration</h3><p class="sub">Tap the button (or press Space) exactly on each click — 8 clicks. Use the headphones or speakers you practise with.</p><button class="btn p v26tap" id="v26tap" type="button">TAP</button><p class="sub" id="v26cs" aria-live="polite">Get ready…</p><div class="io"><button class="btn s" id="v26cx" type="button">Cancel</button></div>','Latency calibration');o.id='v26cal';
const N=8,gap=.65,t0=c.currentTime+1.2,T=[],M={};let done=false;
for(let i=0;i<N;i++){blip(i%4?1000:1500,t0+i*gap,.06,.7,'square');T.push(t0+i*gap)}
const stop=()=>{done=true;clearTimeout(tm);document.removeEventListener('keydown',kd,true)};
const tap=()=>{if(done)return;const now=c.currentTime;let bi=0;for(let i=1;i<N;i++)if(Math.abs(T[i]-now)<Math.abs(T[bi]-now))bi=i;const d=now-T[bi];if(Math.abs(d)<.35&&M[bi]===undefined)M[bi]=d;$('v26cs').textContent=Object.keys(M).length+' / '+N+' taps'};
const kd=e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();e.stopPropagation();tap()}};document.addEventListener('keydown',kd,true);
$('v26tap').onpointerdown=e=>{e.preventDefault();tap()};
const tm=setTimeout(()=>{stop();$('v26cx').textContent='Close';const v=Object.values(M).slice(-6).map(x=>x*1000).sort((a,b)=>a-b);
if(v.length<4){$('v26cs').textContent='Not enough taps — try again.';return}
const med=v[v.length>>1],dev=v.map(x=>Math.abs(x-med)).sort((a,b)=>a-b)[v.length>>1];
if(dev>45){$('v26cs').textContent='Taps were too uneven (~'+Math.round(dev)+' ms spread) — try again.';return}
const r=micLatency(Math.round(med));if($('tLag')){$('tLag').value=r;$('tLagV').textContent=r}
$('v26cs').textContent='Set to '+r+' ms. Fine-tune with the slider if needed.';toast('🎯 Latency set to '+r+' ms','ok')},(t0+N*gap+.5-c.currentTime)*1000);
$('v26cx').onclick=()=>{stop();o.close()};o.onEsc=stop}
safe(()=>{const l=$('tLag');if(!l)return;const b=document.createElement('button');b.type='button';b.className='btn s';b.id='tCal';b.textContent='🎯 Calibrate by tapping';b.onclick=calOpen;l.closest('.ctl').appendChild(b)},'calibrate button');
