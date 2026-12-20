/* ── v2.7: beginner flow — primer, beginner mode, hero collapse ── */
const BEG={on:S.get('beg',false)===true};
function begApply(){document.body.classList.toggle('beg',BEG.on);const b=$('begAll');if(b)b.hidden=!BEG.on}
function heroMin(on,save){document.body.classList.toggle('hero-min',on);if(save)S.set('heroMin',on);const b=$('heroBtn');if(b)b.textContent=on?'ℹ️ Show intro':'ℹ️ Hide intro'}
function begDefaults(){safe(()=>{setBpm(70);const d=$('hwDen'),sp=$('hwSpd');
if(d){d.value=1;d.dispatchEvent(new Event('input',{bubbles:true}))}
if(sp){sp.value=90;sp.dispatchEvent(new Event('input',{bubbles:true}))}},'beginner defaults')}
function begStart(){BEG.on=true;S.set('beg',true);begApply();begDefaults()}
function begUnlock(auto){if(!BEG.on)return;BEG.on=false;S.set('beg',false);begApply();toast(auto?'🔓 Nice work — all studio tools unlocked':'🧰 All tools shown','ok')}
function primerOpen(){const STR=[['6','E',82.41],['5','A',110],['4','D',146.83],['3','G',196],['2','B',246.94],['1','e',329.63]];
const cards=[['🎸 The six strings','Tap each string to hear it. Thickest and lowest is string 6; thinnest and highest is string 1.','<div class="v26opts" id="pmStr">'+STR.map(x=>'<button type="button" class="btn v26opt" data-f="'+x[2]+'">String '+x[0]+' · '+x[1]+'</button>').join('')+'</div><p class="sub">Low to high: E A D G B e — “Eddie Ate Dynamite, Good Bye Eddie”.</p>'],
['📖 Reading tab','Tab is your guitar held in playing position: the <b>top line is the thinnest string (e)</b>, the bottom line is the thickest (E). A number is the fret to press; 0 means open.','<pre class="v26tab" aria-label="Example tab">e|---------0---|\nB|-------1-----|\nG|-----0-------|\nD|---2---------|\nA|-3-----------|\nE|-------------|</pre><p class="sub">Read left to right: A string fret 3, D string fret 2, open G, B string fret 1, open e.</p>'],
['✋ Finger numbers','Fretting hand: <b>1 = index, 2 = middle, 3 = ring, 4 = pinky</b>. The thumb stays behind the neck. Press just behind the fret, not on top of it.','<p class="sub">A fret number says <i>where</i> to press; a finger number says <i>which finger</i> to use. They are different things.</p>']];
let i=0;const done=()=>S.set('primer',true);
const o=v26ov('<div id="pmBody"></div><div class="io"><button class="btn s" id="pmBack" type="button">Back</button><button class="btn p" id="pmNext" type="button">Next</button><button class="btn s" id="pmSkip" type="button">Skip</button></div>','Beginner primer');
const draw=()=>{const c=cards[i];$('pmBody').innerHTML='<h3>'+c[0]+'</h3><p>'+c[1]+'</p>'+c[2]+'<p class="sub">'+(i+1)+' / '+cards.length+'</p>';$('pmBack').disabled=!i;$('pmNext').textContent=i===cards.length-1?'Done ✓':'Next';
const st=$('pmStr');if(st)st.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!sound){toast('🔇 Unmute sound to hear the strings','warn');return}const a=audio();if(a.resume)a.resume();blip(+b.dataset.f,a.currentTime+.01,1.4,.5,'triangle')}};
$('pmBack').onclick=()=>{if(i>0){i--;draw()}};$('pmNext').onclick=()=>{if(i<cards.length-1){i++;draw()}else{done();o.close()}};
$('pmSkip').onclick=()=>{done();o.close()};o.onEsc=done;draw()}
safe(()=>{begApply();heroMin(S.get('heroMin',false)===true,false);if(BEG.on)begDefaults();
const m=$('mute');if(m&&m.parentNode){const b=document.createElement('button');b.type='button';b.className='btn s';b.id='begAll';b.textContent='🧰 Show all tools';b.hidden=!BEG.on;b.onclick=()=>begUnlock(false);m.parentNode.insertBefore(b,m.nextSibling)}
const fio=document.querySelector('.fio');if(fio){const h=document.createElement('button');h.type='button';h.className='btn s';h.id='heroBtn';h.onclick=()=>heroMin(!document.body.classList.contains('hero-min'),true);fio.appendChild(h);
const p=document.createElement('button');p.type='button';p.className='btn s';p.id='primerBtn';p.textContent='📖 Beginner primer';p.onclick=primerOpen;fio.appendChild(p);heroMin(document.body.classList.contains('hero-min'),false)}
setInterval(()=>{if(BEG.on&&mastered.size>=3)begUnlock(true);if(mastered.size>=1&&S.get('heroMin',null)===null)heroMin(true,true)},5000)},'beginner flow');
/* ── v2.8: "First 3 wins" checklist, top-bar settings menu ── */
/* v2.13.12: the old First 3 wins checklist now lives in the merged "Your first steps" card (36). */
function fwDraw(){if(typeof firstStepsApply==='function')firstStepsApply()}
safe(()=>{const nav=$('nav'),nt=nav&&nav.querySelector('.ntools');if(!nt)return;
const btn=document.createElement('button');btn.type='button';btn.id='navMenuBtn';btn.className='navquick';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','navMenuP');btn.title='Level, theme and settings';
const pnl=document.createElement('div');pnl.id='navMenuP';pnl.hidden=true;pnl.setAttribute('role','group');pnl.setAttribute('aria-label','Settings');
const row=(l,els)=>{els=els.filter(Boolean);if(!els.length)return;const d=document.createElement('div');d.className='nmr';const s=document.createElement('span');s.className='sub';s.textContent=l;d.appendChild(s);els.forEach(e=>d.appendChild(e));pnl.appendChild(d)};
row('Level',[nt.querySelector('.xpchip')]);row('Theme',[nt.querySelector('.themes'),$('themeSwitcher')]);row('Screen',[$('wakeBtn')]);
nt.appendChild(btn);nav.appendChild(pnl);
const lab=()=>{btn.textContent='⭐ Lv '+($('lvl')?$('lvl').textContent:'1')+' ⚙️'};lab();if($('lvl'))new MutationObserver(lab).observe($('lvl'),{childList:true,characterData:true,subtree:true});
const set=o=>{pnl.hidden=!o;btn.setAttribute('aria-expanded',String(o))};
btn.onclick=e=>{e.stopPropagation();set(pnl.hidden)};
document.addEventListener('click',e=>{if(!pnl.hidden&&!pnl.contains(e.target)&&e.target!==btn)set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pnl.hidden){set(false);btn.focus()}})},'nav menu');
