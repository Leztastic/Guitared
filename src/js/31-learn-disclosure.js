/* ═════ LEARN TAB PROGRESSIVE DISCLOSURE ═════ */
function hasReviewData(){const r=S.get('review',{});return !!r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).length>0}
function hasPracticeData(){const p=S.get('plog',[]);return Array.isArray(p)&&p.length>0}
function learnFirstTime(){return (typeof mastered!=='undefined'?mastered.size:0)===0 && !hasReviewData() && !hasPracticeData()}
function learnShouldCollapse(){const v=S.get('learnExpanded',null);if(v===true)return false;if(v===false)return true;return learnFirstTime()}
function learnEnsureVisible(el){if(!el)return;let targetId=el.id;if(!targetId&&el.closest){const s=el.closest('section[id]');if(s)targetId=s.id}if(targetId==='review'||targetId==='plan'||(el.closest&&el.closest('#review'))||(el.closest&&el.closest('#plan'))){if(learnShouldCollapse()){S.set('learnExpanded',true);learnApplyDisclosure()}}}
function learnApplyDisclosure(){const collapsed=learnShouldCollapse();
 ['#review','#plan'].forEach(sel=>{const el=document.querySelector(sel);if(!el)return;if(collapsed)el.setAttribute('hidden','');else el.removeAttribute('hidden')});
 const wrap=document.getElementById('learnToggleWrap');const btn=document.getElementById('learnToggle');
 if(wrap)wrap.hidden=!collapsed;
 if(btn){btn.textContent=collapsed?'Show Practice Plan & Review Queue ▾':'Hide ▴';btn.setAttribute('aria-expanded',String(!collapsed))}}
