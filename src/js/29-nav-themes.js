/* ═════ NAV / THEMES / LOOP ═════ */
document.querySelectorAll('.th').forEach(b=>{b.onclick=()=>{document.documentElement.dataset.theme=b.dataset.th;S.set('theme',b.dataset.th);
document.querySelectorAll('.th').forEach(x=>x.classList.toggle('on',x===b));TOURST.measure=true;try{tabFloatRefresh()}catch(e){}};
if(b.dataset.th===document.documentElement.dataset.theme)b.classList.add('on')});
/* Rise-in is only an enhancement: cards are visible without it. Cards already on
   screen at load (a restored scroll position, say) are left alone, so the page
   never fades in around the reader. */
if('IntersectionObserver' in window&&'animate' in Element.prototype&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;rio.unobserve(e.target);
/* Only a card crossing a viewport edge animates: one already well inside (after a jump or
   a fast flick) would just flash mid-screen, and a card arriving from above must come down,
   not rise. */
const r=e.boundingClientRect,from=r.top>innerHeight-40?12:r.bottom<40?-12:0;
if(!from)return;
e.target.animate([{opacity:.6,transform:'translateY('+from+'px)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.22,.7,.32,1)'})}));
document.querySelectorAll('.card').forEach(c=>{if(c.getBoundingClientRect().top>innerHeight)rio.observe(c)});
}
new ResizeObserver(()=>{document.documentElement.style.setProperty('--nav',$('nav').offsetHeight+'px');TOURST.measure=true}).observe($('nav'));
addEventListener('resize',()=>{TOURST.measure=true;TOURST.cache={}});
/* The header carries the two things a player reaches for mid-session: the click tempo and the
   tuner. This one function keeps both quick buttons, the drawer and the Tools panels in step, so
   a BPM set anywhere is the BPM everywhere. */
function navNow(){const b=$('miniBpm');if(b)b.textContent=MT.bpm;
 const mb=$('mBpm');if(mb)mb.textContent=MT.bpm;
 const t=$('miniTuneBtn');if(t)t.classList.toggle('live',!!(tuner.on&&MIC.on));
 const mm=$('mMet');if(mm){mm.textContent=MT.on?'⏸ Stop':'▶ Start';mm.classList.toggle('d',MT.on);mm.classList.toggle('p',!MT.on)}
 const tb=$('mMic');if(tb){const on=!!(QK&&QK.mic);tb.textContent=on?'⏹ Stop':'🎙 Start';
  tb.classList.toggle('d',on);tb.classList.toggle('p',!on)}
 /* The button that opened the drawer stays lit, and follows a switch made inside it. */
 const qt=$('miniTuneBtn'),qm=$('miniMetroBtn');
 if(qt)qt.classList.toggle('on',!!(QK&&QK.on&&QK.m==='tune'));
 if(qm)qm.classList.toggle('on',!!(QK&&QK.on&&QK.m==='metro'))}
navNow();
