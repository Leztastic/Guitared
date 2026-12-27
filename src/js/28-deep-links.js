/* ═════ DEEP LINKS ═════ */
/* The hash carries the open lesson and its phase — #studio/r2/prove — or a plain section such as
   #tuner. A section is an ordinary anchor the browser scrolls to itself; a lesson hash has no
   element to land on, so it is opened and scrolled here. Only the hash is stored, so the page
   stays one offline file and a copied URL works with no server. */
const PHASES=['learn','watch','prove','play'];
function hashParse(h){h=String(h||'').replace(/^#/,'');if(!h)return null;
if(/^tab=/.test(h))return {type:'sharedtab',code:h.slice(4)};
const m=/^studio\/([a-z0-9]+)(?:\/([a-z]+))?$/i.exec(h);
if(!m)return{type:'section',id:h};
const id=m[1].toLowerCase(),ph=(m[2]||'learn').toLowerCase();
return byId(id)&&PHASES.indexOf(ph)>-1?{type:'lesson',id:id,ph:ph}:{type:'bad'}}
function hashFor(){return LID?'#studio/'+LID+'/'+PH:'#studio'}
function hashSet(){const h=hashFor();if(location.hash===h)return;
/* replaceState keeps one history entry for the page instead of one per phase click. */
try{history.replaceState(null,'',h)}catch(e){try{location.hash=h}catch(x){}}}
/* Copy the open lesson's deep link. The clipboard API needs a secure context — file:// is one in
   Chrome and Firefox but not everywhere — so fall back to a hidden textarea. */
function copyLink(){if(!LID)return;const url=location.href.split('#')[0]+hashFor();
const done=()=>toast('🔗 Link copied');
const fallback=()=>{const t=document.createElement('textarea');t.value=url;t.setAttribute('readonly','');
t.style.cssText='position:fixed;top:0;left:-9999px';document.body.appendChild(t);t.select();
let ok=false;try{ok=document.execCommand('copy')}catch(e){}
t.remove();ok?done():toast('✕ Could not copy the link','warn')};
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,fallback);
else fallback()}
/* Place a target under the nav using the height measured now: the browser's own fragment scroll
   during load can run before the nav has been measured, tucking the heading under the bar. */
function place(el){if(!el)return;const y=Math.max(0,el.getBoundingClientRect().top+scrollY-$('nav').offsetHeight-14);
const d=document.documentElement,b=d.style.scrollBehavior;
d.style.scrollBehavior='auto';scrollTo(0,y);d.style.scrollBehavior=b}
/* The embedded faces change the nav and text heights after first layout, and the fragment scroll
   can land after our first jump, so place again on each real settle event — no guessing delays. */
function settle(el){if(!el)return;const again=()=>requestAnimationFrame(()=>place(el));
addEventListener('load',again,{once:true});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again)}
function hashRestore(boot){const r=hashParse(location.hash);if(!r)return false;
if(r.type==='lesson'){if(r.id!==LID||r.ph!==PH){openLesson(r.id,r.ph);secOpen($('studio'));place($('studio'));if(boot)settle($('studio'))}return true}
if(r.type==='sharedtab'){const ok=typeof tabOpenShared==='function'&&tabOpenShared(r.code);if(ok){secOpen($('tabs'));place($('tabs'));if(boot)settle($('tabs'))}return true}
const el=document.getElementById(r.type==='bad'?'studio':r.id);
if(!el||!el.matches('section[id]'))return false;
/* A link to a closed tool opens it, on load and on a later hash change alike. */
secOpen(el);if(!boot)return false;
place(el);settle(el);
return false}
addEventListener('hashchange',()=>hashRestore(false));
