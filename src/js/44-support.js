/* ── v2.11: support dialog, milestone banner, honor-system Supporter theme ──
   Set SUPPORT_URL to your Ko-fi / Buy Me a Coffee / GitHub Sponsors link (https only).
   While it is empty every support surface stays hidden. Nothing here locks any lesson. */
let SUPPORT_URL='';
const SUPPORT_GOAL={amt:'$50',what:'20 new Metalcore, Hardcore, Alt-Rock and odd-meter tabs, plus real recorded guitar samples',more:'Tips beyond the goal go toward more tabs.'};
let SUPP_DELAY=2500;
const supUrl=()=>/^https:\/\/[^\s"'<>]+$/i.test(SUPPORT_URL)?SUPPORT_URL:'';
const suppGet=()=>{const v=S.get('supp',null);return v&&typeof v==='object'?v:{last:0,snooze:0,never:false,seen:{},on:false}};
const suppSet=v=>S.set('supp',v);
function supportBusy(){return !!(HW.on||(typeof tuner!=='undefined'&&tuner.on)||(BOSS&&BOSS.live)||document.querySelector('.v26ov'))}
function supportCan(m){const u=suppGet(),n=Date.now();
 return !!supUrl()&&!u.never&&!u.on&&n>(u.snooze||0)&&n-(u.last||0)>14*864e5&&!(u.seen&&u.seen[m])}
function supportMile(m){if(!supportCan(m))return false;let tries=0;
 const go=()=>{if(!supportCan(m)||$('supBanner'))return;if(supportBusy()){if(++tries<8)setTimeout(go,5000);return}supportBanner(m)};
 setTimeout(go,SUPP_DELAY);return true}
function supportBanner(m){const u=suppGet();u.seen=u.seen||{};u.seen[m]=1;u.last=Date.now();suppSet(u);
 const b=document.createElement('div');b.id='supBanner';b.className='supb';b.setAttribute('role','status');
 b.innerHTML='<div>☕ <b>Guitared has no ads, no accounts, and no subscriptions.</b> If this helped your playing today, consider tossing a few bucks in the tip jar to keep it free for everyone.</div><div class="io"><button type="button" class="btn p s" data-s="open">Tip jar</button><button type="button" class="btn s" data-s="later">Not now</button><button type="button" class="btn s" data-s="never">Don’t ask again</button></div>';
 b.onclick=e=>{const k=e.target.closest('button');if(!k)return;const v=suppGet();
  if(k.dataset.s==='later'){v.snooze=Date.now()+30*864e5;suppSet(v);b.remove()}
  else if(k.dataset.s==='never'){v.never=true;suppSet(v);b.remove()}
  else{b.remove();supportOpen()}};
 document.body.appendChild(b)}
function supportOpen(){if(!supUrl()||$('supDlg'))return;const u=suppGet(),g=SUPPORT_GOAL;
 const ov=v26ov('<h3>☕ Keep Guitared free</h3><p class="sub">Guitared has no ads, no accounts, and no subscriptions. If it helped your playing, a few bucks in the tip jar keeps it that way.</p><div class="sgoal"><b>Goal: '+esc(g.amt)+'</b> → '+esc(g.what)+'. <span class="sub">'+esc(g.more)+'</span></div><div class="io"><a class="btn p" id="supGo" href="'+esc(supUrl())+'" target="_blank" rel="noopener noreferrer">Open the tip jar ↗</a><button type="button" class="btn s" id="supX">Maybe later</button></div><hr style="border:0;border-top:1px solid var(--ln);margin:12px 0"><p class="sub" id="supP"></p><div class="io" id="supB"></div>','Support Guitared');ov.id='supDlg';
 const draw=()=>{const v=suppGet();
  $('supP').textContent=v.on?'🌟 Supporter theme unlocked — thank you! It’s on the honor system, and nothing real is ever locked.':'Already tipped? Unlock the Spotlight Supporter theme. It’s on the honor system, and nothing real is ever locked.';
  $('supB').innerHTML=v.on?'<button type="button" class="btn s" id="supT">Use the Supporter theme</button>':'<button type="button" class="btn s" id="supU">I tipped — unlock the theme</button>';
  const t=$('supT');if(t)t.onclick=()=>supportTheme(true);
  const k=$('supU');if(k)k.onclick=()=>{const w=suppGet();w.on=true;suppSet(w);supportThemeBtn();supportTheme(true);draw();toast('🌟 Supporter theme unlocked — thank you!','ok')}};
 draw();
 $('supGo').onclick=()=>{const v=suppGet();v.snooze=Math.max(v.snooze||0,Date.now()+90*864e5);suppSet(v)};
 $('supX').onclick=()=>ov.close()}
function supportThemeBtn(){const th=document.querySelector('.themes');if(!th||!suppGet().on||th.querySelector('[data-th=spotlight]'))return;
 const b=document.createElement('button');b.className='th';b.dataset.th='spotlight';b.title='Spotlight (Supporter)';b.textContent='🌅';
 b.onclick=()=>supportTheme(true);th.appendChild(b);
 if(document.documentElement.dataset.theme==='spotlight')b.classList.add('on')}
function supportTheme(on){if(on&&!suppGet().on)return;const t=on?'spotlight':'stage';document.documentElement.dataset.theme=t;S.set('theme',t);
 document.querySelectorAll('.th').forEach(x=>x.classList.toggle('on',x.dataset.th===t));TOURST.measure=true}
function supportInit(){if(!supUrl())return;supportThemeBtn()}
safe(supportInit,'support');
if(typeof window!=='undefined')window.__gtdSupport={mile:supportMile,can:supportCan,open:supportOpen,init:supportInit,setUrl:u=>{SUPPORT_URL=u;supportInit()},setDelay:n=>{SUPP_DELAY=n},get:suppGet,set:suppSet};
