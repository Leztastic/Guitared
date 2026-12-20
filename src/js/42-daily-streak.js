/* ── v2.10: daily 5-minute session, shared streak with one grace day a week ── */
function dayN(d){return Math.round(Date.parse(d+'T00:00:00Z')/864e5)}
function daysSince(d){return d?dayN(today())-dayN(d):99}
function graceOK(){const g=S.get('graceAt','');return !g||daysSince(g)>=7}
function streakNow(){if(!P.streak||!P.last)return 0;const g=daysSince(P.last);return g<=1||(g===2&&graceOK())?P.streak:0}
function streakBump(){const t=today();if(P.last===t)return false;const g=daysSince(P.last);
 if(P.last&&g===1)P.streak=(P.streak||0)+1;
 else if(P.last&&g===2&&graceOK()&&P.streak>0){P.streak++;S.set('graceAt',t)}
 else P.streak=1;
 P.last=t;return true}
function dailyPick(){const p=PATHS[G.path];
 for(const st of p.s)if(st.id&&!mastered.has(st.id)&&byId(st.id))return st.id;
 const nid=nextLessonId();if(nid&&!mastered.has(nid)&&byId(nid))return nid;
 return ALL[dayN(today())%ALL.length].id}
function dailyGet(){let d=S.get('daily',null);
 if(!d||typeof d!=='object'||d.d!==today()||!byId(d.lesson)){d={d:today(),lesson:dailyPick(),ls:0,hs:0,done:0,more:0};S.set('daily',d)}return d}
function dailyHook(k){const d=dailyGet();
 if(k==='lesson'){if(d.ls)return;d.ls=1}
 else if(k==='hw'){if(!d.hs)d.hs=1;else if(d.done)d.more=(d.more||0)+1}
 else return;
 let fin=false;if(d.ls&&d.hs&&!d.done){d.done=1;fin=true}
 S.set('daily',d);
 if(fin){streakBump();const g=earn('daily',10);saveP();prof();conf($('gconf'));win();toast('✅ Today’s 5 min done · 🔥 '+streakNow()+'-day streak'+(g?' · +'+g+' XP':''),'ok');if(streakNow()===7){try{supportMile('streak7')}catch(e){}}}
 dailyDraw()}
function dailyDraw(){const go=$('nupGo');if(!go)return;let box=$('dailyBox');
 if(typeof firstStepsActive==='function'&&firstStepsActive()){if(box)box.remove();return}/* the Your first steps card owns the Learn tab top until it is done or hidden */
 const d=dailyGet(),l=byId(d.lesson),sk=streakNow();
 if(!box){box=document.createElement('div');box.id='dailyBox';box.className='dly';go.insertAdjacentElement('beforebegin',box)}
 const streak='<span class="dstr">🔥 '+(sk?sk+'-day streak':'start your streak')+'</span>';
 if(d.done){
  box.innerHTML='<div class="fwh"><b>✅ Today’s 5 min — done</b>'+streak+'</div><p class="sub" style="margin:6px 0 0">Nice. Come back tomorrow to keep the streak'+(d.more?' · '+d.more+' bonus run'+(d.more>1?'s':'')+' today':'')+'.</p><div class="dgo"><button type="button" class="btn s" id="dlyMore">🛣️ One more Highway run</button></div>';
  $('dlyMore').onclick=()=>jump('#highway');return}
 const rows=[['📘 '+(l?l.t:'One lesson'),'~4 min',d.ls,'Start lesson','dlyL'],['🛣️ One Rhythm Highway run','~90 sec',d.hs,'Open highway','dlyH']];
 const n=(d.ls?1:0)+(d.hs?1:0);
 box.innerHTML='<div class="fwh"><b>Today’s 5 min</b><span class="sub">'+n+'/2 · one lesson + one highway run</span>'+streak+'</div><ol class="fwl">'+rows.map((r,i)=>'<li'+(r[2]?' class="ok"':'')+'><span class="fwk" aria-hidden="true">'+(r[2]?'✓':i+1)+'</span><span class="fwt">'+r[0]+' <small>'+r[1]+'</small></span>'+(r[2]?'':'<button type="button" class="btn s" id="'+r[4]+'">'+r[3]+'</button>')+'</li>').join('')+'</ol>';
 const a=$('dlyL');if(a)a.onclick=()=>{openLesson(d.lesson,'learn');jump('#studio')};
 const h=$('dlyH');if(h)h.onclick=()=>jump('#highway')}
safe(dailyDraw,'daily');
