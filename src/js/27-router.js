/* ═════ ROUTER ═════ */
function jump(sel){const e=document.querySelector(sel);if(!e)return;learnEnsureVisible(e);secOpen(e);e.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse(sel),420)}
/* A jump or a deep link has to bring its panel up before anything scrolls: the target lives in one
   of the four tabs, and a hidden card has no position to scroll to. */
function secOpen(t){const e=typeof t==='string'?document.querySelector(t):t;if(!e)return;learnEnsureVisible(e);tabShow(e)}
function advInit(){document.querySelectorAll('[data-a="adv"]').forEach(b=>{const t=document.getElementById(b.dataset.target||'');if(!t)return;
const open=S.get('adv.'+b.dataset.target,false)===true;t.hidden=!open;b.setAttribute('aria-expanded',String(open))})}
function act(d){const a=d.a;
if(a==='tab-go'){switchTab(d.tab||'learn');return}
if(a==='lesson'){openLesson(d.id,d.ph||'learn');secOpen($('studio'));$('studio').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse('#studio'),420)}
else if(a==='gym-go'){gymTab('ear');earOpen(d.et,true);jump('#gym')}
else if(a==='stu-close'){closeStudio();$('studio').scrollIntoView({behavior:'smooth',block:'start'})}
else if(a==='lesson-focus'){const p=$('panel-learn');if(!p)return;const on=!p.classList.contains('lesson-focus');setFocusMode(on,true)}
else if(a==='copy-link')copyLink();
else if(a==='pin')pinToggle(d.id);
else if(a==='phase')setPhase(d.p);
else if(a==='demo-play')demoPlay();
else if(a==='demo-next'){demoStop();demoShow(DM.i+1,true);markStep('demo')}
else if(a==='demo-prev'){demoStop();demoShow(DM.i-1,true)}
else if(a==='demo-rep')demoShow(DM.i,true);
else if(a==='qmc')qMC(+d.i);else if(a==='qnext')qNext();else if(a==='qretry'){if(QZ.mix){mixStart()}else{renderProve();qFocus()}}
else if(a==='ear'){const q=typeof qCur==='function'?qCur():null;if(q&&q.t==='ear'){stopPlucks();if(q.ng){ngPlay(q.ng);toast('🎧 Listen: which version is this?');return}const t0=audio().currentTime+.05;
(SETS[q.set]||SETS.major).v.concat([12]).forEach((iv,i)=>pluck(60+q.play+iv,t0+i*.26,.9));toast('🎧 Listen for the colour note')}}
else if(a==='ctog'){CO.on?coachStop():coachStart()}
else if(a==='cdemo')coachDemo();
else if(a==='rotw-hear')rotdHear();
else if(a==='rotw-play')rotdPlay();
else if(a==='hw-start')hwStart();else if(a==='hw-reset')hwReset();
else if(a==='hw-clear'){const au=$('hwAudio');au.pause();au.removeAttribute('src');au.load();
if(HW.url){URL.revokeObjectURL(HW.url);HW.url=''}$('hwFile').value='';HW.sync=false;$('hwSync').checked=false;au.onplay=au.onpause=null;
$('hwTrack').textContent='No track loaded — the highway runs on its own clock.';toast('✕ Track ejected')}
else if(a==='pm'){const i=+d.i;PLAN[i]=cl(PLAN[i]+ +d.d,0,90);planDraw()}
else if(a==='rc-monthly')rcStart(true);else if(a==='rc-prac')rcStart(false);
else if(a==='loadset'){if(RC.on){toast('Locked during a recall run 🔥','warn');return}
st.mode=d.k;apply();hwInvalidate();markStep('mode');refDraw();
secOpen($('board'));$('board').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse('#board'),420);toast('🔦 '+SETS[d.k].n+' loaded')}
else if(a==='goto'){const e=document.querySelector(d.s);if(e){secOpen(e);e.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>pulse(d.s),420)}}
else if(a==='guide-open'){G.hid=false;S.set('ghid',false);guideDraw();$('guide').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>pulse('#guide'),420)}
else if(a==='guide-toggle'){G.hid=!G.hid;S.set('ghid',G.hid);guideDraw();if(!G.hid)$('guide').scrollIntoView({behavior:'smooth',block:'start'})}
else if(a==='guide-go')guideGo(d);
else if(a==='tour')tourStart();
else if(a==='tour-next'){TOURST.i>=TOUR.length-1?tourClose():tourGo(TOURST.i+1)}
else if(a==='tour-back')tourGo(TOURST.i-1);
else if(a==='tour-close')tourClose();
else if(a==='boss-open')bossOpen(d.g,true);else if(a==='boss-close')bossClose();else if(a==='boss-go')bossGo();
else if(a==='next-step')showNextStep(d&&d.k);
else if(a==='nup-go'){if(d.k==='review'){rqStart();jump('#review')}
else if(d.k==='recall'){if(!RC.on)rcStart(true);jump('#recall')}
else if(d.k==='tool'){jump(d.go||'#guide')}
else if(d.id){openLesson(d.id,'learn');jump('#studio')}}
else if(a==='nup-daily'){rqStart();jump('#review')}
else if(a==='nup-plan')jump('#plan');
else if(a==='learn-toggle'){const nowCollapsed=learnShouldCollapse();S.set('learnExpanded',nowCollapsed);learnApplyDisclosure()}
else if(a==='nup-recall')jump('#recall');
else if(a==='nup-tools'){const t=$('nupTools');if(!t)return;const open=t.hidden;t.hidden=!open;
const b=$('nupToolsBtn');if(b)b.setAttribute('aria-expanded',String(open));if(open)t.scrollIntoView({behavior:'smooth',block:'nearest'})}
else if(a==='adv'){const t=document.getElementById(d.target||'');if(!t)return;const open=t.hidden;t.hidden=!open;
S.set('adv.'+d.target,open);
document.querySelectorAll('[data-a="adv"]').forEach(b=>{if(b.dataset.target===d.target)b.setAttribute('aria-expanded',String(open))})}
else if(a==='mix-start')mixStart();
else if(a==='mix-close')mixClose();
else if(a==='rq-start')rqStart();
else if(a==='rq-stop')rqStop();
else if(a==='rq-ses-open')rqSesOpen();
else if(a==='rq-ses-next')rqNext();
else if(a==='rq-open')rqOpen(d.k,d.r);
else if(a==='rq-done')rqDone(d.k,d.r);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){if(b.tagName==='A')e.preventDefault();act(b.dataset)}});
