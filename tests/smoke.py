"""Headless smoke test for Guitared (needs: pip install playwright && playwright install chromium).

Usage:
  python3 tests/smoke.py                 run every group (the full run)
  python3 tests/smoke.py --only p15      run only the group named p15
  python3 tests/smoke.py --only p15,p16  run more than one group (or repeat --only)
  python3 tests/smoke.py --list          list the group names and what they cover

Each group runs in its own browser pages. If a group crashes, it prints FAIL and
the other groups still run, so one failure does not hide the checks after it.
"""
import argparse, base64, io, json, math, os, re, struct, subprocess, sys, tempfile, time, wave, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT=8791; U=f'http://127.0.0.1:{PORT}/index.html'
fails=[]
def ok(name,cond,extra=''):
    print(('PASS ' if cond else 'FAIL ')+name,extra if not cond else '')
    if not cond: fails.append(name)

GROUPS=[]
def group(name,title):
    def add(fn):
        GROUPS.append((name,title,fn)); return fn
    return add

@group('flow', 'onboarding, first steps card, tuning, themes, main flow, tab editor')
def group_flow(p, b):
    ctx=b.new_context(viewport={'width':390,'height':844});ctx.add_init_script("localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))");pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);pg.wait_for_timeout(1800)
    ok('onboarding shows for new user',pg.locator('.v26ov').count()==1)
    pg.click('#v26p button[data-p=new]');pg.click('#v26go');pg.wait_for_timeout(900)
    ok('first run: input calibration is required',pg.locator('#hwcal').count()==1)
    pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    ok('first run: Esc cannot skip calibration',pg.locator('#hwcal').count()==1)
    ok('first run: no Cancel button',pg.locator('#hcX').count()==0)
    pg.click('#hcGo');pg.wait_for_timeout(1500)
    ok('first run: escape hatch appears only when the input cannot open',pg.locator('#hcNo').count()==1)
    pg.click('#hcNo');pg.wait_for_timeout(900)
    ok('primer opens after calibration step',pg.locator('#pmBody h3').count()==1)
    for _ in range(3): pg.click('#pmNext')
    ok('primer closes',pg.locator('.v26ov').count()==0)
    ok('beginner mode on, hero collapsed',pg.evaluate("document.body.classList.contains('beg')&&getComputedStyle(document.querySelector('.hero')).display==='none'"))
    ok('defaults: 70 BPM, highway 1/4',pg.evaluate("document.getElementById('bpm').textContent==='70'&&document.getElementById('hwDenv').textContent==='1/4'"))
    fs=pg.evaluate("""()=>{const c=document.getElementById('startHere'),g=document.getElementById('guide'),li=[...c.querySelectorAll('#fSteps li')],lk=document.getElementById('fTour'),cb=document.getElementById('startHereDont');return {shown:!c.hidden&&c.offsetParent!==null,guideShown:!!g&&g.offsetParent!==null,title:(c.querySelector('h2')||{}).textContent||'',rows:li.length,texts:li.map(x=>x.textContent),firstTune:li[0]?li[0].textContent.toLowerCase():'',hardwareInSteps:li.some(x=>/audio interface|amp tab/i.test(x.textContent)),note:/audio interface/i.test(c.textContent),tour:!!lk&&lk.offsetParent!==null,tourTxt:lk?lk.textContent:'',cb:cb?cb.checked:null,stored:localStorage.getItem('guitared_startHere'),fw:!!document.getElementById('firstWins')}}""")
    ok('first steps: one card with 5 steps, tuning first and no hardware needed, tour link, Continue card hidden', fs['shown'] and not fs['guideShown'] and 'first steps' in fs['title'].lower() and fs['rows']==5 and 'tune' in fs['firstTune'] and not fs['hardwareInSteps'] and fs['note'] and fs['tour'] and '60-second tour' in fs['tourTxt'] and fs['cb']==False and fs['stored'] is None and not fs['fw'],fs)
    pg.click('#fsEar');pg.wait_for_timeout(300)
    ok('"Tuned by ear" ticks step 1 of the first steps card',pg.locator('#fSteps li.ok').count()==1 and pg.locator('#fSteps li').first.get_attribute('class')=='ok')
    pg.evaluate("document.getElementById('startHereDont').click()");pg.wait_for_timeout(250)
    ok('first steps: Don\'t show again hides the card and saves it',pg.evaluate("document.getElementById('startHere').hidden&&JSON.parse(localStorage.getItem('guitared_startHere'))===true"))
    ok('theme/XP moved into menu',pg.evaluate("[...document.querySelectorAll('#navMenuP #themeSwitcher, #navMenuP .xpchip, #navMenuP .themes')].length===3"))
    ok('menu closed by default',pg.evaluate("document.getElementById('navMenuP').hidden"))
    pg.click('#navMenuBtn');ok('menu opens',pg.evaluate("!document.getElementById('navMenuP').hidden&&document.getElementById('navMenuBtn').getAttribute('aria-expanded')==='true'"))
    pg.keyboard.press('Escape');ok('Esc closes menu',pg.evaluate("document.getElementById('navMenuP').hidden"))
    pg.click('#navMenuBtn');pg.mouse.click(200,600);ok('outside click closes menu',pg.evaluate("document.getElementById('navMenuP').hidden"))
    ok('no horizontal scroll on phone',not pg.evaluate("document.documentElement.scrollWidth>innerWidth"))
    pg.click('#begAll');ok('Show all tools unlocks',not pg.evaluate("document.body.classList.contains('beg')"))
    ok('no JS errors (flow)',not errs,errs)
    # desktop: tuner + BPM chips stay in the header, menu button present
    c4=b.new_context(viewport={'width':1280,'height':800});c4.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))");p4=c4.new_page();p4.goto(U);p4.wait_for_timeout(1500)
    ok('desktop: tuner + BPM chips + menu visible',p4.locator('#miniTuneBtn').is_visible() and p4.locator('#miniBpm').is_visible() and p4.locator('#navMenuBtn').is_visible())
    p4.click('#navMenuBtn');ok('desktop: menu panel fits on screen',p4.evaluate("(()=>{const r=document.getElementById('navMenuP').getBoundingClientRect();return r.right<=innerWidth&&r.left>=0&&r.bottom<=innerHeight})()"))
    # veteran: no checklist, no onboarding
    c2=b.new_context();c2.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true')");p2=c2.new_page();p2.goto(U);p2.wait_for_timeout(1500)
    ok('existing user sees no checklist/onboarding',p2.locator('#firstWins').count()==0 and p2.locator('#startHere').is_hidden() and p2.locator('.v26ov').count()==0)
    # security: assignment hash payload
    c3=b.new_context();c3.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))");p3=c3.new_page()
    asg={"type":"rgs-assignment","note":"<img src=x onerror=window.__x=1>","bpm":"<img src=x onerror=window.__x=2>","lessons":["a\"><img src=x onerror=window.__x=3>"]}
    p3.goto(U+'#assign='+base64.b64encode(json.dumps(asg).encode()).decode());p3.wait_for_timeout(1200);p3.evaluate("typeof studioRenderStudent==='function'&&studioRenderStudent()")
    ok('assignment payload is inert',p3.evaluate("window.__x")is None and p3.evaluate("document.querySelectorAll('img[src=x]').length")==0)
    # tab cleanup
    p3.evaluate("const e=document.getElementById('tabEditor');e.value='Am G\\nlyrics here\\ne|--0--|\\nB|--1--|\\nG|--2--|\\nD|--2--|\\nA|--0--|\\nE|-----|\\n';e.dispatchEvent(new Event('paste'))");p3.wait_for_timeout(300)
    ok('tab paste is cleaned',p3.evaluate("document.getElementById('tabEditor').value.split('\\n').length")==6)
    # v2.9: calibration maths, per-device storage, Highway compensation
    ok('calibration median ignores one outlier',pg.evaluate("(()=>{const c=[0,1300,2600,3900,5200,6500,7800,9100],e=c.map((x,i)=>x+(i==3?700:300+i%2*10));const r=__gtdCal.compute(c,e);return r.ms>=300&&r.ms<=310})()"))
    ok('calibration rejects too few notes',pg.evaluate("__gtdCal.compute([0,1300,2600,3900],[300,1600]).err==='few'"))
    ok('calibration rejects uneven timing',pg.evaluate("(()=>{const c=[0,1300,2600,3900,5200,6500],e=[100,1700,2650,4400,5300,7100];return __gtdCal.compute(c,e).err==='uneven'})()"))
    ok('delay stored per device',pg.evaluate("(()=>{const g=__gtdCal,M=g.MIC;M.prof.deviceId='devA';g.set(240,'mic');M.prof.deviceId='devB';g.sync();const b=M.hwLat;g.set(120,'line');M.prof.deviceId='devA';g.sync();return b===0&&M.hwLat===240})()"))
    ok('Highway judges a late mic note as a hit once calibrated',pg.evaluate("(()=>{const g=__gtdCal,H=g.HW;H.spd=200;H.notes=[{x:g.HITX-H.spd*.3,pc:4,lane:0,judged:false}];g.MIC.hwLat=0;const a=g.nearest(null,4);g.MIC.hwLat=300;const b=g.nearest(null,4);return a===null&&b&&b.d<2})()"))
    ok('mic path alone is compensated (key presses are not)',pg.evaluate("(()=>{const g=__gtdCal,H=g.HW;H.spd=200;H.notes=[{x:g.HITX,pc:4,lane:0,judged:false}];g.MIC.hwLat=300;const k=g.nearest(0,null);const m=g.nearest(null,4);return k&&k.d<1&&m===null})()"))
    # veteran with no calibration sees the badge when Real guitar is on
    p2.evaluate("document.getElementById('hwMic').checked=true;document.getElementById('hwMic').dispatchEvent(new Event('change'))");p2.wait_for_timeout(200)
    ok('uncalibrated input shows a prompt on Highway',p2.evaluate("(()=>{const b=document.getElementById('hwCalB');return !!b&&!b.hidden&&/isn.t calibrated/.test(b.textContent)})()"))
    p2.evaluate("document.getElementById('hwCalGo').click()");p2.wait_for_timeout(300)
    ok('badge opens an optional calibration (has Cancel)',p2.locator('#hwcal').count()==1 and p2.locator('#hcX').count()==1)
    p2.evaluate("document.getElementById('hcX').click()");ok('Cancel closes it',p2.locator('#hwcal').count()==0)
    # v2.10: daily 5-minute session + shared streak with a weekly grace day
    p2.evaluate("document.getElementById('hwMic').checked=false");p2.reload();p2.wait_for_timeout(1800)
    ok('daily box shows for a returning user',p2.locator('#dailyBox').count()==1)
    ok('daily box lists a lesson and a highway run',p2.evaluate("document.querySelectorAll('#dailyBox li').length")==2)
    r=p2.evaluate("""(()=>{const g=__gtdDaily,ago=n=>new Date(Date.now()-n*864e5).toLocaleDateString('en-CA');
      const out={};g.S.set('graceAt','');g.S.set('daily',null);
      g.P.streak=5;g.P.last=ago(1);g.hook('lesson');const a=g.get();out.halfDone=a.ls===1&&!a.done&&g.P.streak===5;
      g.hook('hw');const b=g.get();out.done=!!b.done;out.yday=g.P.streak===6;
      g.bump();out.sameDay=g.P.streak===6;
      g.hook('hw');out.more=g.get().more===1;
      g.P.streak=6;g.P.last=ago(2);g.S.set('graceAt','');g.bump();out.grace=g.P.streak===7&&g.S.get('graceAt','')!=='';
      g.P.last=ago(2);g.bump();out.graceOnceAWeek=g.P.streak===1;
      g.P.streak=9;g.P.last=ago(3);out.lapsedShowsZero=g.now()===0;
      g.P.streak=4;g.P.last=ago(1);out.liveShows=g.now()===4;
      return out})()""")
    for k,v in r.items(): ok('daily/streak: '+k,v)
    ok('daily XP bonus is capped at once a day',p2.evaluate("(()=>{const g=__gtdDaily;g.S.set('daily',null);const xp0=g.P.xp;g.hook('lesson');g.hook('hw');const a=g.P.xp-xp0;g.S.set('daily',null);const x1=g.P.xp;g.hook('lesson');g.hook('hw');return a>=0&&g.P.xp-x1===0})()"))
    # v2.11: support dialog, milestone banner, honor-system Supporter theme
    g0="__gtdSupport"
    p2.reload();p2.wait_for_timeout(1500)
    ok('support: hidden until a tip link is set',p2.evaluate("(()=>{const g=__gtdSupport;g.init();return !document.getElementById('supRow')&&g.mile('boss')===false})()"))
    p2.evaluate("__gtdSupport.setUrl('javascript:alert(1)')")
    ok('support: non-https links are rejected',p2.evaluate("__gtdSupport.can('boss')===false&&!document.getElementById('supRow')"))
    p2.evaluate("__gtdSupport.setUrl('https://ko-fi.com/example');__gtdSupport.setDelay(50);__gtdSupport.set({last:0,snooze:0,never:false,seen:{},on:false})")
    ok('support: no permanent tip-jar entry in the settings menu',p2.locator('#supRow').count()==0 and p2.locator('#navMenuP button:has-text("Tip jar")').count()==0)
    p2.evaluate("__gtdSupport.mile('lessons5')");p2.wait_for_timeout(500)
    ok('support: milestone shows the banner',p2.locator('#supBanner').count()==1)
    ok('support: banner is a polite status and has all three choices',p2.evaluate("(()=>{const b=document.getElementById('supBanner');return b.getAttribute('role')==='status'&&b.querySelectorAll('button').length===3&&/no ads, no accounts, and no subscriptions/.test(b.textContent)&&!/\\$20/.test(b.textContent)})()"))
    p2.evaluate("document.querySelector('#supBanner [data-s=later]').click()")
    ok('support: Not now removes it and snoozes',p2.locator('#supBanner').count()==0 and p2.evaluate("__gtdSupport.can('boss')===false"))
    p2.evaluate("__gtdSupport.set({last:Date.now()-20*864e5,snooze:0,never:false,seen:{lessons5:1},on:false})")
    ok('support: the same milestone never repeats',p2.evaluate("__gtdSupport.can('lessons5')===false"))
    ok('support: a new milestone is fine after 14 days',p2.evaluate("__gtdSupport.can('recall')===true"))
    p2.evaluate("__gtdCal.HW.on=true;__gtdSupport.mile('recall')");p2.wait_for_timeout(400)
    ok('support: never interrupts a Highway run',p2.locator('#supBanner').count()==0)
    p2.evaluate("__gtdCal.HW.on=false");p2.wait_for_timeout(5600)
    ok('support: shows once the run is over',p2.locator('#supBanner').count()==1)
    p2.evaluate("document.querySelector('#supBanner [data-s=open]').click()");p2.wait_for_timeout(300)
    ok('support: dialog shows the $50 goal and a safe tip link',p2.evaluate("(()=>{const a=document.getElementById('supGo');return !!a&&a.href==='https://ko-fi.com/example'&&/noopener/.test(a.rel)&&a.target==='_blank'&&/\\$50/.test(document.getElementById('supDlg').textContent)&&/Metalcore, Hardcore, Alt-Rock/.test(document.getElementById('supDlg').textContent)})()"))
    ok('support: no record-session promise',p2.evaluate("!/record your session/i.test(document.getElementById('supDlg').textContent)"))
    p2.evaluate("document.getElementById('supU').click()");p2.wait_for_timeout(200)
    ok('support: honor-system unlock applies the Spotlight theme',p2.evaluate("document.documentElement.dataset.theme==='spotlight'&&!!document.querySelector('.th[data-th=spotlight]')"))
    p2.reload();p2.wait_for_timeout(1500)
    ok('support: Supporter theme survives a reload',p2.evaluate("document.documentElement.dataset.theme")=='spotlight')
    p2.evaluate("__gtdSupport.set({last:0,snooze:0,never:false,seen:{},on:false})");p2.reload();p2.wait_for_timeout(1500)
    ok('support: theme falls back if the unlock is cleared',p2.evaluate("document.documentElement.dataset.theme")=='stage')
    # v2.11.2: release hygiene
    ok('page title and description carry no version number',p2.evaluate("!/\\d+\\.\\d+\\.\\d+/.test(document.title+document.querySelector('meta[name=description]').content)"))
    ok('version still shown in the app header',p2.evaluate("/^v\\d+\\.\\d+\\.\\d+$/.test(document.querySelector('.brand em').textContent)"))
    rc=subprocess.run([sys.executable,os.path.join(ROOT,'tools','release-check.py')],capture_output=True,text=True)
    ok('release-check passes (no FAIL lines)',rc.returncode==0 and 'FAIL' not in rc.stdout,rc.stdout[-300:])
    # v2.11.3: hostile saved data / backups must not become markup
    HOST="'\\\"><img src=x onerror=window.__pwn=(window.__pwn||0)+1>"
    ctxh=b.new_context(viewport={'width':390,'height':844});ctxh.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');window.__pwn=0;")
    ph=ctxh.new_page();eh=[];ph.on('pageerror',lambda e:eh.append(str(e)))
    ph.goto(U);ph.wait_for_timeout(1200)
    ph.evaluate("(h)=>{localStorage.setItem('guitared_review',JSON.stringify({a:{kind:h,ref:'x',due:'2020-01-01',reps:1,lapses:1},b:{kind:'quiz',ref:h,due:'2020-01-01',reps:1,lapses:1}}));localStorage.setItem('guitared_unlockedThemes',JSON.stringify([h,'neon']));localStorage.setItem('guitared_unlockedTones',JSON.stringify([h,'shimmer12']));localStorage.setItem('guitared_uiTheme',JSON.stringify(h))}",HOST)
    ph.reload();ph.wait_for_timeout(1500)
    ok('hostile review item / theme names do not inject markup',ph.evaluate("(()=>({pwn:window.__pwn||0,img:document.querySelectorAll('img[src=x]').length,handlers:[...document.querySelectorAll('*')].filter(e=>[...e.attributes].some(a=>/^on/i.test(a.name)&&a.value.indexOf('__pwn')>-1)).length}))()")=={'pwn':0,'img':0,'handlers':0})
    ok('hostile review kind is dropped on load, valid item kept',ph.evaluate("(()=>{const b=[...document.querySelectorAll('[data-a=rq-open]')];return b.length===1&&b[0].getAttribute('data-k')==='quiz'})()"))
    ok('hostile text is shown escaped, not executed',ph.evaluate("[...document.querySelectorAll('[data-r]')].some(e=>e.getAttribute('data-r').indexOf('__pwn')>-1)"))
    ok('boss portrait fallback handler is reachable from inline onerror',ph.evaluate("typeof window.bossImgFail==='function'"))
    ok('no page errors from hostile saved data',not [e for e in eh if 'bossImgFail' in e],eh)
    ctxh.close()
    # v2.11.4: first-step default text + pasted-tab timing
    src_html=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read()
    ok('page source no longer ships "Loading…" for the next step','id="nupTitle">Loading' not in src_html)
    ok('hero names the Rhythm Highway as a scrolling note lane','Rhythm Highway (a scrolling note lane)' in src_html)
    ok('start card has no "Plug in the guitar" hardware step','Plug in the guitar' not in src_html)
    ok('start card offers the tour link and has 5 steps coded','Take the 60-second tour' in src_html and 'firstStepsDone' in src_html)
    import re as _re
    st_title=_re.search(r'id="nupTitle">([^<]*)<',src_html).group(1);st_meta=_re.search(r'id="nupMeta">([^<]*)<',src_html).group(1)
    cf=b.new_context(viewport={'width':390,'height':844});cf.add_init_script("localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))");pf=cf.new_page();pf.goto(U);pf.wait_for_timeout(1500)
    ok('brand-new visitor: static default equals the real first step',pf.evaluate("[document.getElementById('nupTitle').textContent,document.getElementById('nupMeta').textContent]")==[st_title,st_meta])
    ok('brand-new visitor: next-step button is visible at first paint (fresh class)',pf.evaluate("document.documentElement.classList.contains('fresh')"))
    ok('returning visitor: no fresh class',p2.evaluate("!document.documentElement.classList.contains('fresh')"))
    cf.close()
    snap=json.load(open(os.path.join(ROOT,'tests','tab_snapshot.json')))
    import hashlib
    cur=pg.evaluate("(()=>{const o={};__gtdTab.all().filter(t=>!t.custom).forEach(t=>{const ev=__gtdTab.parse(t.tab||'')||[];o[t.id]=JSON.stringify({cols:ev.cols||0,e:ev.map(e=>[e.col,e.notes.map(n=>[n.s,n.f,n.m,n.art])])})});return o})()")
    ok('library tabs parse exactly as in v2.11.3',{k:hashlib.sha256(v.encode()).hexdigest()[:16] for k,v in cur.items()}==snap)
    EMPTY='\n'.join(x+'|'+'-'*16+'|' for x in 'eBGDA')
    T2=EMPTY+'\nE|0-0-0-0-0-0-0-0-|'   # 2 characters per eighth, 16 wide
    T2=T2.replace('E|0-0-0-0-0-0-0-0-|','E|0-0-0-0-0-0-0-0-|')
    def parse(t,o):
        return pg.evaluate("([t,o])=>{const e=__gtdTab.parse(t,o);return e?{cols:e.cols,col:e.map(x=>+x.col.toFixed(3)),bpb:e.beatsPerBar,fit:e.fit}:null}",[t,o])
    r=parse(T2,{'fit':True,'sig':'4/4'});ok('fit: 2-chars-per-eighth bar plays on an eighth grid (3 columns)',r and r['col'][:4]==[0,3,6,9] and r['cols']==24)
    r=parse(T2,{'fit':False});ok('raw: same tab keeps the old character timing',r and r['col'][:3]==[0,2,4])
    T4='\n'.join(x+'|'+'-'*32+'|' for x in 'eBGDA')+'\nE|'+'0---'*8+'|'
    r=parse(T4,{'fit':True,'sig':'4/4'});ok('fit: 4-chars-per-eighth single bar is squeezed to one bar',r and r['cols']==24 and r['col'][1]==3)
    T2b=T2.replace('|\n','|\n')
    r=parse(T2,{'fit':True,'sig':'3/4'});ok('3/4 gives 18 columns per bar and a 3-beat bar',r and r['cols']==18 and r['bpb']==3 and r['col'][1]==2.25)
    r=parse(T2,{'fit':True,'sig':'7/8'});ok('7/8 gives 21 columns per bar',r and r['cols']==21)
    UNEVEN='e|---------------|\nB|---------------|\nG|---------------|\nD|---------------|\nA|---------------|\nE|0--0-0--0--0-0-|'
    r=parse(UNEVEN,{'fit':True,'sig':'4/4','snap':'8'});ok('snap 1/8: uneven spacing lands on the eighth grid',r and all(abs(c*2/6-round(c*2/6))<1e-6 for c in r['col']),r)
    r=parse(UNEVEN,{'fit':True,'sig':'4/4','snap':'T'});ok('snap triplets: lands on the triplet grid',r and all(abs(c*3/6-round(c*3/6))<1e-6 for c in r['col']))
    NOBAR='\n'.join(x+'|'+'-'*24 for x in 'eBGDA')+'\nE|'+'0--'*8
    r=parse(NOBAR,{'fit':True,'sig':'4/4'});ok('no bar lines: raw grid is kept (nothing to fit to)',r and r['col'][:3]==[0,3,6] and not r['fit']['changed'])
    r=parse('e|0|\nB|0|\nG|0|\nD|0|\nA|0|\nE|0|',{'fit':True,'sig':'4/4'});ok('degenerate one-column bar does not break',r is not None)
    # editor UI end to end
    pg.evaluate("document.getElementById('tabEdit').click()")
    def setv(i,v): pg.evaluate("([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}",[i,v])
    pg.evaluate("(v)=>{document.getElementById('tabEditor').value=v}",T2);setv('tabSig','4/4');setv('tabFit','1');setv('tabSnap','')
    pg.evaluate("document.getElementById('tabEditor').dispatchEvent(new Event('input'))");pg.wait_for_timeout(500)
    ok('editor explains the fit as you type',pg.evaluate("/Fitted 1 bar \\(16 characters wide\\) to 4\\/4/.test(document.getElementById('tabFitNote').textContent)"))
    setv('tabFit','0');pg.wait_for_timeout(200)
    ok('editor explains raw spacing',pg.evaluate("/Raw spacing/.test(document.getElementById('tabFitNote').textContent)"))
    setv('tabFit','1');setv('tabSig','3/4')
    pg.once('dialog',lambda d:d.accept('Fit Test'))
    pg.evaluate("document.getElementById('tabEditorSave').click()");pg.wait_for_timeout(300)
    ok('saved custom tab remembers its timing options',pg.evaluate("(()=>{const l=JSON.parse(localStorage.getItem('guitared_customTabs')||'[]');const t=l[l.length-1];return !!t&&t.opts&&t.opts.fit===true&&t.opts.sig==='3/4'})()"))
    ok('editor wording no longer promises a fixed 3-characters-per-eighth',pg.evaluate("!/3 characters ≈ one eighth/.test(document.getElementById('tabEditorWrap').textContent)"))

@group('p5', 'fake-mic calibration, detection log, offline, pulse trainer, switch ladder')
def group_p5(p, b):
    # v2.9 end-to-end: real calibration run against a fake mic that plays a looping 110 Hz pluck
    sr=48000;n=int(sr*1.3);st=int(.6*sr);buf=[0.0]*n
    for i in range(n-st):
        t=i/sr;v=sum(a*math.sin(2*math.pi*110*k*t) for k,a in enumerate([1,.5,.3,.2],1))*math.exp(-3*t)*(min(1,t/.003));buf[st+i]=v
    mx=max(abs(v) for v in buf);wp=os.path.join(tempfile.gettempdir(),'gtd_pluck.wav');w=wave.open(wp,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
    w.writeframes(b''.join(struct.pack('<h',int(v/mx*.6*32767)) for v in buf));w.close()
    b2=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+wp])
    c5=b2.new_context(viewport={'width':390,'height':844},permissions=['microphone']);c5.add_init_script("localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))");p5=c5.new_page();e5=[];p5.on('pageerror',lambda e:e5.append(str(e)))
    p5.goto(U);p5.wait_for_timeout(1800);p5.click('#v26p button[data-p=new]');p5.click('#v26go');p5.wait_for_timeout(900);p5.click('#hcGo')
    for attempt in range(3):   # real-time audio on a loaded CI box can miss a note or two; a retry is what a user would do
        try: p5.wait_for_selector('#hcOk',timeout=24000); break
        except Exception:
            if p5.locator('#hcGo').count() and not p5.locator('#hcGo').is_disabled(): p5.click('#hcGo')
    p5.wait_for_selector('#hcOk',timeout=24000)
    lat=p5.evaluate("__gtdCal.MIC.hwLat")
    ok('e2e: calibration completes and stores a plausible delay',200<=lat<=600,lat)
    ok('e2e: result saved per device and first-run no longer needed',p5.evaluate("!__gtdCal.needed()&&Object.keys(JSON.parse(localStorage.getItem('guitared_hwlat'))).length===1"))
    p5.click('#hcP');ok('e2e: +10 ms nudge works',p5.evaluate("__gtdCal.MIC.hwLat")==lat+10)
    p5.click('#hcOk');p5.wait_for_timeout(900)
    ok('e2e: primer follows calibration',p5.locator('#pmBody h3').count()==1)
    ok('e2e: first steps card shows and step 5 offers plain "Open highway" once calibrated',p5.evaluate("(()=>{const c=document.getElementById('startHere');const li=[...c.querySelectorAll('#fSteps li')];return !c.hidden&&li.length===5&&li[4].textContent.includes('Open highway')})()"))
    ok('e2e: first steps card owns the spot, no daily box yet',p5.locator('#startHere').is_visible() and p5.locator('#dailyBox').count()==0)
    # v2.11.5: detection log capture (opt-in, local, faithful)
    p5.evaluate("__gtdMic.get('difftest')");p5.wait_for_timeout(2200)
    ok('detection log is off by default: nothing is recorded',p5.evaluate("(()=>{const d=__gtdDiag.state;return !d.on&&d.chunks.length===0&&d.frames.length===0})()"))
    ok('stitching rebuilds audio exactly from jittery overlapping windows',p5.evaluate("""(()=>{const g=__gtdDiag,N=4096,L=60000,sig=new Float32Array(L);for(let i=0;i<L;i++)sig[i]=Math.fround((Math.random()-.5)*.2);
      let pos=N,prev=sig.slice(0,N),good=0,tot=0;const hops=[2900,3100,3300,3000,3500,2800,3200];
      for(let k=0;k<12;k++){const hop=hops[k%hops.length];if(pos+hop>L)break;const w=sig.slice(pos+hop-N,pos+hop),guess=hop+((k*131)%600)-300;if(g.stitch(prev,w,guess)===hop)good++;tot++;prev=w;pos+=hop}
      return good===tot&&tot>=10&&g.stitch(sig.slice(0,N),sig.slice(30000,30000+N),3000)===null})()"""))
    p5.evaluate("__gtdDiag.state.on=true");p5.wait_for_timeout(5500)
    cap=p5.evaluate("(()=>{const g=__gtdDiag,c=g.build(10);if(!c)return null;const r=g.replay(c);const v=r.rows.filter(x=>x.mi!=null).map(x=>x.hz).sort((a,b)=>a-b);return {secs:c.samples/c.sr,frames:c.frames.length,gaps:c.gaps.length,agree:r.agreePct,maxd:r.maxDiffHz,med:v.length?v[v.length>>1]:0,okpos:c.frames.every(f=>f.pos<=c.samples&&f.pos-c.win>=0),audioLen:g.fromB64(c.audio).length===c.samples}})()")
    ok('capture holds ~5 s of audio and a log row per detection frame',cap and 4.5<=cap['secs']<=6.5 and cap['frames']>=60,cap)
    ok('replaying the saved audio reproduces every live reading exactly',cap and cap['agree']==100 and cap['maxd']==0,cap)
    ok('capture sees the 110 Hz test tone and has consistent offsets',cap and abs(cap['med']-110)<2 and cap['okpos'] and cap['audioLen'] and cap['gaps']<=1,cap)
    ok('save last 3 s trims the take',p5.evaluate("(()=>{const c=__gtdDiag.build(3);return c.samples/c.sr<=3.3&&c.samples/c.sr>=2.7&&c.frames.length>=35})()"))
    p5.evaluate("__gtdDiag.state.max=3");p5.wait_for_timeout(2500)
    ok('ring buffer never keeps more than its limit',p5.evaluate("__gtdDiag.seconds()<=3.4&&__gtdDiag.seconds()>=2.8"))
    p5.evaluate("__gtdDiag.state.max=15")
    p5.evaluate("__gtdDiag.open()");p5.wait_for_timeout(300)
    ok('dialog states plainly what is recorded and that nothing is sent',p5.evaluate("/saves nothing automatically and sends nothing anywhere/.test(document.getElementById('dgDlg').textContent)"))
    with p5.expect_download() as dl: p5.evaluate("document.getElementById('dgSave').click()")
    dpath=dl.value.path();dj=json.load(open(dpath))
    ok('Save last 10 s downloads a valid capture file',dj.get('format')=='guitared-capture' and dj['sr']>8000 and len(dj['frames'])>20 and len(dj['audio'])>1000 and dl.value.suggested_filename.endswith('.json'))
    ok('the downloaded file replays faithfully',p5.evaluate("(c)=>{const r=__gtdDiag.replay(c);return r.agreePct===100}",dj))
    with p5.expect_download() as dl2: p5.evaluate("document.getElementById('dgWav').click()")
    ok('WAV export is a real RIFF/WAVE file',open(dl2.value.path(),'rb').read(12)[:4]==b'RIFF' and open(dl2.value.path(),'rb').read(12)[8:12]==b'WAVE')
    p5.evaluate("document.getElementById('dgSee').click()");p5.wait_for_timeout(200)
    ok('"What does it hear?" explains the take in plain words',p5.evaluate("(()=>{const t=document.getElementById('dgR').textContent;return /readings/.test(t)&&/longest steady note/.test(t)})()"))
    ok('capture never touches storage',p5.evaluate("(()=>{let n=0,bad=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(localStorage.getItem(k)||'').length;if(/capture|diag/i.test(k))bad++}return n<200000&&bad===0})()"))
    ok('diagnosis: shaky pitch and silence are called out',p5.evaluate("""(()=>{const rows=[];for(let i=0;i<40;i++)rows.push({n:i*60,mi:i%3?40:52,cf:.4,rms:.02,pk:.5,hz:82});for(let i=40;i<100;i++)rows.push({n:i*60,mi:null,cf:0,rms:.001,pk:.01,hz:0});
      const s=__gtdDiag.summary(rows,380);return s.hints.some(h=>/never stayed steady/.test(h))&&s.hints.some(h=>/no pitch at all/.test(h))&&s.hints.some(h=>/octave/.test(h))})()"""))
    p5.evaluate("document.getElementById('dgClr').click()");p5.wait_for_timeout(200)
    ok('Discard stops recording and wipes the buffer',p5.evaluate("(()=>{const d=__gtdDiag.state;return !d.on&&d.chunks.length===0&&d.frames.length===0&&d.ev.length===0})()"))
    ok('the drill panel carries the 🔧 button',"id=\"cdiag\"" in open(os.path.join(ROOT,'index.html'),encoding='utf-8').read())
    # v2.11.6 (Bundle A): gap click, data protection, calendar reminder, offline
    ok('gap click: controls exist and default to off',p5.evaluate("!!document.getElementById('gapOn')&&document.getElementById('gapOn').checked===false&&document.getElementById('gapPlay').value==='3'&&document.getElementById('gapMute').value==='1'"))
    ok('gap click pattern: 3 bars play, 1 silent, any meter/subdivision',p5.evaluate("""(()=>{const m=__gtdData.metro.muted;let good=true;
      for(const [sub,meter] of [[1,4],[2,4],[1,3],[3,6],[1,7]]){const spb=sub*meter;for(let bar=0;bar<8;bar++)for(const off of [0,spb-1]){const exp=(bar%4)===3;if(m(bar*spb+off,sub,meter,true,3,1)!==exp)good=false}}
      return good&&m(99,1,4,false,3,1)===false&&m(12,1,4,true,0,1)===false})()"""))
    p5.evaluate("""()=>{window.__osc=0;if(!window.__oscPatched){window.__oscPatched=true;const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.__osc++;return o.apply(this,arguments)}}}""")
    def clicks(gap):
        return p5.evaluate("""(gap)=>new Promise(res=>{const m=__gtdData.metro,MT=m.MT;MT.bpm=240;MT.meter=2;MT.sub=1;MT.gapOn=gap;MT.gapPlay=1;MT.gapMute=1;window.__osc=0;m.start();setTimeout(()=>{m.stop();res(window.__osc)},2300)})""",gap)
    on_n=clicks(True);off_n=clicks(False)
    ok('gap click really drops the sound (about half the clicks)',0<on_n<=off_n*0.7 and off_n>=6,(on_n,off_n))
    p5.evaluate("(()=>{const a=document.getElementById('gapOn'),b=document.getElementById('gapPlay'),c=document.getElementById('gapMute');a.checked=true;b.value='2';c.value='2';a.dispatchEvent(new Event('change'));b.dispatchEvent(new Event('change'));c.dispatchEvent(new Event('change'))})()")
    ok('gap click settings are remembered',p5.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_gapclick')||'null');return !!v&&v.on===true&&v.play===2&&v.mute===2})()"))
    p5.evaluate("(()=>{const a=document.getElementById('gapOn');a.checked=false;a.dispatchEvent(new Event('change'))})()")
    ics=p5.evaluate("__gtdData.ics('07:45','https://leztastic.itch.io/guitared')")
    lines=ics.split('\r\n')
    ok('reminder .ics is a valid repeating daily event',ics.startswith('BEGIN:VCALENDAR\r\n') and ics.endswith('END:VCALENDAR\r\n') and 'RRULE:FREQ=DAILY' in lines and any(l.startswith('DTSTART:') and l.endswith('T074500') for l in lines) and 'BEGIN:VALARM' in lines and '\n' not in ics.replace('\r\n',''))
    ok('reminder lines are folded to 75 bytes or fewer',all(len(l.encode('utf-8'))<=75 for l in lines),[len(l.encode()) for l in lines])
    ok('reminder keeps the link only if it is http(s)',p5.evaluate("!/^URL:/m.test(__gtdData.ics('18:00','javascript:alert(1)'))&&/URL:https:\\/\\/a\\.b/.test(__gtdData.ics('18:00','https://a.b/c'))"))
    p5.evaluate("document.getElementById('dataRem').click()");p5.wait_for_timeout(300)
    p5.evaluate("(()=>{const t=document.getElementById('remT');t.value='06:30'})()")
    with p5.expect_download() as dlr: p5.evaluate("document.getElementById('remGo').click()")
    rtxt=open(dlr.value.path(),encoding='utf-8').read()
    ok('reminder dialog downloads the calendar file',dlr.value.suggested_filename=='guitared-reminder.ics' and 'T063000' in rtxt and 'BEGIN:VEVENT' in rtxt)
    p5.evaluate("document.getElementById('remX').click()")
    ok('settings menu has a "Your data" row with backup status',p5.evaluate("(()=>{const r=document.getElementById('dataRow');return !!r&&/Last backup:/.test(r.textContent)&&!!document.getElementById('dataBk')})()"))
    # data protection + backup nudge on a fresh veteran profile
    cA=b.new_context(viewport={'width':390,'height':844});cA.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    pa=cA.new_page();ea=[];pa.on('pageerror',lambda e:ea.append(str(e)));pa.goto(U);pa.wait_for_timeout(1500)
    pa.evaluate("Object.defineProperty(navigator.storage,'persist',{configurable:true,value:async()=>{window.__pc=(window.__pc||0)+1;return true}})")
    pa.evaluate("Object.defineProperty(navigator.storage,'persisted',{configurable:true,value:async()=>window.__pc>0})")
    pa.evaluate("__gtdData.ask();__gtdData.ask()");pa.wait_for_timeout(300)
    ok('durable storage is requested once and the result is shown',pa.evaluate("window.__pc===1&&/Browser storage: protected/.test(__gtdData.text())"))
    pa.evaluate("(()=>{const g=__gtdDaily;g.S.set('firstSeen',Date.now()-20*864e5);g.S.set('lastBackup',0);g.S.set('bkSnooze',0);g.S.set('bkNever',false);g.P.xp=100})()")
    ok('backup nudge appears for someone with progress who has never backed up',pa.evaluate("__gtdData.nudge(false)===true&&!!document.getElementById('bkBanner')&&document.getElementById('bkBanner').getAttribute('role')==='status'"))
    pa.evaluate("document.querySelector('#bkBanner [data-b=later]').click()")
    ok('"Later" snoozes it',pa.evaluate("!document.getElementById('bkBanner')&&__gtdData.nudge(false)===false"))
    pa.evaluate("__gtdDaily.S.set('bkSnooze',0);__gtdDaily.S.set('bkNever',false);__gtdCal.HW.on=true")
    ok('backup nudge never interrupts a Highway run',pa.evaluate("__gtdData.nudge(false)===false"))
    pa.evaluate("__gtdCal.HW.on=false")
    ok('backup nudge stays quiet with no progress',pa.evaluate("(()=>{const g=__gtdDaily;g.P.xp=0;const r=__gtdData.nudge(false);g.P.xp=100;return r===false})()"))
    pa.evaluate("__gtdData.nudge(false)")
    with pa.expect_download() as dlb: pa.evaluate("document.querySelector('#bkBanner [data-b=now]').click()")
    ok('"Back up now" exports, records the backup and clears the banner',dlb.value.suggested_filename.startswith('guitared-') and pa.evaluate("!document.getElementById('bkBanner')&&__gtdDaily.S.get('lastBackup',0)>Date.now()-5000&&/Last backup: today/.test(__gtdData.text())"))
    ok('backup nudge is quiet for 14 days after a backup',pa.evaluate("__gtdData.nudge(false)===false"))
    pa.evaluate("__gtdDaily.S.set('lastBackup',Date.now()-30*864e5);__gtdData.nudge(false)")
    pa.evaluate("document.querySelector('#bkBanner [data-b=never]').click()")
    ok('"Don\'t remind me" turns it off for good',pa.evaluate("__gtdDaily.S.set('lastBackup',Date.now()-90*864e5)||__gtdData.nudge(false)===false"))
    ok('no page errors in the data and metronome features',not ea,ea)
    cA.close()
    # works offline once loaded (the headline promise)
    cO=b.new_context(viewport={'width':390,'height':844});cO.add_init_script("localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))");pO=cO.new_page();bad=[];pO.on('requestfailed',lambda r:bad.append(r.url) if 'favicon' not in r.url else None)
    pO.goto(U);pO.evaluate("navigator.serviceWorker.ready.then(()=>1)");pO.wait_for_timeout(1500);pO.reload();pO.wait_for_timeout(1500)
    ok('service worker is controlling the page',pO.evaluate("!!navigator.serviceWorker.controller"))
    cO.set_offline(True);pO.reload();pO.wait_for_timeout(1500)
    ok('offline reload still shows the app',pO.evaluate("document.title.indexOf('Guitared')===0&&!!document.getElementById('nupGo')&&document.getElementById('nupTitle').textContent.length>0"))
    ok('offline: no app resource failed to load',not bad,bad)
    cO.close()
    # v2.12.0: harmonic skeleton, pulse trainer, keep-moving score
    p5.set_default_timeout(40000)
    sk=p5.evaluate("""(()=>{const g=__gtdSong,o={};['s1','s2','s3','s4'].forEach(id=>{g.open(id);o[id]=document.getElementById('sgSkel').textContent});return o})()""")
    ok('Song Mode shows key, Roman numerals, idea and focus above each chart',all(k in sk['s1'] for k in ['Key E major','I – IV – V7 – I – vi – IV – V7 – I','Idea','Focus']) and 'i – VI – III – VII – i – VI – VII – V7' in sk['s2'] and 'I – V – vi – IV – I – V – IV – I' in sk['s3'] and 'i – VI – III – VII – i – VI – iv – V7' in sk['s4'],sk)
    tk=p5.evaluate("""(()=>{const g=__gtdSong,o={};__gtdTab.all().filter(t=>!t.custom&&/^t\\d+$/.test(t.id)).forEach(t=>{g.tabSkel(t);const e=document.getElementById('tabSkel');o[t.id]=e.hidden?'':e.textContent});
      const c=__gtdTab.all().find(t=>t.custom)||{id:'c0',custom:true,t:'x'};g.tabSkel(c);o.custom=document.getElementById('tabSkel').hidden;return o})()""")
    ok('every library tab carries a focus line; custom tabs show none',all('Focus' in v for k,v in tk.items() if k!='custom') and len([k for k in tk if k!='custom'])==12 and tk['custom'] is True,tk)
    ok('tab numerals are computed from the key (G–D–Em–C = I–V–vi–IV, Am7–D = i7–IV)',('I – V – vi – IV' in tk['t11']) and ('i7 – IV' in tk['t7']),tk)
    pl=p5.evaluate("""(()=>{const g=__gtdPulse,o=[];for(let s=0;s<4;s++){g.stage(s);o.push([document.querySelectorAll('#ptBar .ptc').length,[...document.querySelectorAll('#ptBar .ptc u')].map(x=>x.textContent).join('')])}return o})()""")
    ok('pulse trainer stages: 4 cells, 4 cells, then 8 with ↓ on numbers and ↑ on the &',pl[0][0]==4 and pl[1][0]==4 and pl[2]==[8,'↓↑↓↑↓↑↓↑'] and pl[3]==[8,'↓↑↓↑↓↑↓↑'],pl)
    def pulse_run(stage,bpm):
        return p5.evaluate("""([st,bpm])=>new Promise(res=>{const g=__gtdPulse;g.PT.bpm=bpm;g.stage(st);g.start();setTimeout(()=>{const s=g.PT.slots.slice(0,10).map(x=>[x.k,x.beat,+x.t.toFixed(4)]);g.stop();res(s)},st>=2?1500:3200)})""",[stage,bpm])
    s1=pulse_run(1,120);d1=[round(s1[i+1][2]-s1[i][2],3) for i in range(len(s1)-1)]
    ok('stage 2 clicks four beats per bar at the chosen tempo',[x[0] for x in s1[:5]]==[0,1,2,3,0] and all(abs(d-0.5)<0.01 for d in d1),(s1,d1))
    s2=pulse_run(2,120);d2=[round(s2[i+1][2]-s2[i][2],3) for i in range(len(s2)-1)]
    ok('stage 3 adds the "&": eight slots per bar, half-beats in between',[x[0] for x in s2[:9]]==[0,1,2,3,4,5,6,7,0][:len(s2[:9])] and [x[1] for x in s2[:4]]==[True,False,True,False] and all(abs(d-0.25)<0.01 for d in d2),(s2,d2))
    tp=p5.evaluate("""()=>new Promise(res=>{const g=__gtdPulse;g.PT.bpm=100;g.stage(1);g.start();setTimeout(()=>{const lat=g.lat();let last=null;for(const s of g.PT.slots.slice(0,8))last=g.tapAt(s.t+lat+0.040+(Math.random()-.5)*0.004);const msg=document.getElementById('ptMsg').textContent;g.stop();res({off:last&&last.off,msg:msg})},1800)})""")
    ok('tap feedback reports how early or late you are',tp['off'] is not None and 36<=tp['off']<=44 and 'a touch late' in tp['msg'] and 'Last' in tp['msg'],tp)
    pd=p5.evaluate("""(()=>{const g=__gtdPulse,P=__gtdDaily.P;const x0=P.xp||0;g.stage(3);g.done();const a=(P.xp||0)-x0,done1=__gtdDaily.S.get('pulseDone',false);g.stage(3);g.done();const b=(P.xp||0)-x0;return {a:a,b:b,done:done1,stage:__gtdDaily.S.get('pulseStage',-1)}})()""")
    ok('finishing the pulse trainer is rewarded once and remembered',pd['done'] is True and pd['b']==pd['a'] and pd['stage']==3,pd)
    def song_run(mult,skip_ords,stop_after=None,bpm=200):
        return p5.evaluate("""([mult,skip,stop,bpm])=>new Promise(res=>{const g=__gtdSong;g.open('s1');document.getElementById('sgBpm').value=bpm;document.getElementById('sgLoop').checked=false;
          document.getElementById('sgScore').checked=true;document.getElementById('sgSlot').value=String(mult);g.SGS.fake=true;document.getElementById('sgStart').click();
          const sim=setInterval(()=>{for(const s of g.SGS.slots){if(s.hit||s.done||s.ci||s.sent)continue;s.sent=true;if(!skip.includes(s.ord))g.onset(s.t+0.015)}},8);/* strum as soon as a slot exists (timing-independent, so a busy machine cannot make the test flaky) */
          const fin=()=>{clearInterval(sim);const r={loops:g.SGS.loops.map(x=>Object.assign({},x)),on:g.SG.on,sgs:g.SGS.on,tail:!!g.SGS.tail,cb:g.STR.cb,ci:g.SGS.slots.filter(s=>s.ci).length,dotsEmpty:document.getElementById('sgDots').innerHTML===''};res(r)};
          if(stop){setTimeout(()=>{document.getElementById('sgStart').click();setTimeout(fin,1500)},stop)}else{const t0=Date.now();const w=setInterval(()=>{if(g.SGS.loops.length||Date.now()-t0>16000){clearInterval(w);setTimeout(fin,300)}},200)}})""",[mult,skip_ords,stop_after,bpm])
    r1=song_run(1,[10,11,20])
    L=r1['loops'][0] if r1['loops'] else {}
    ok('keep-moving score: 3 dropped beats = 25/28, one freeze, longest run 11',L.get('hit')==25 and L.get('n')==28 and L.get('pct')==89 and L.get('fz')==1 and L.get('best')==11 and not L.get('partial'),r1)
    ok('keep-moving score: the count-in bar is not scored and timing is reported',r1['ci']==4 and abs(L.get('avgOff',99)-15)<=3,r1)
    ok('keep-moving score: stops cleanly and hands the mic detector back',r1['on'] is False and r1['sgs'] is False and r1['tail'] is False and r1['cb'] is None and r1['dotsEmpty'],r1)
    ok('keep-moving score: best is remembered per song',p5.evaluate("(()=>{const b=__gtdDaily.S.get('sgbest',{});return !!b.s1&&b.s1.pct===89})()"))
    p5.evaluate("document.querySelector('#sgScoreOut [data-c=almost]').click()")
    ok('keep-moving score: the "changes clean?" self-check is kept separate from the steadiness score',p5.evaluate("(()=>{const r=__gtdSong.SGS.loops[0];return r.chg==='almost'&&r.pct===89&&/changes: almost/.test(document.getElementById('sgScoreOut').textContent)})()"))
    r2=song_run(2,[])
    L2=r2['loops'][0] if r2['loops'] else {}
    ok('keep-moving score: down-up mode scores every half beat (56 slots, all hit)',L2.get('n')==56 and L2.get('hit')==56 and L2.get('pct')==100 and L2.get('fz')==0,r2)
    r3=song_run(1,[],stop_after=4200)
    L3=r3['loops'][0] if r3['loops'] else {}
    ok('keep-moving score: stopping by hand gives a partial summary, not a bogus miss streak',L3.get('partial') is True and L3.get('pct')>=95 and L3.get('n')>=8 and r3['on'] is False,r3)
    p5.evaluate("(()=>{const g=__gtdSong;g.SGS.on=true;g.SGS.fake=false})()")
    ok('click is silenced while scoring unless headphones are known (so the mic cannot count it)',p5.evaluate("__gtdSong.audible()===false")  and p5.evaluate("(()=>{const g=__gtdSong;g.SGS.fake=true;const a=g.audible();g.SGS.on=false;g.SGS.fake=false;return a===true&&g.audible()===true})()"))
    # v2.13.0: two-chord switch ladder
    ld=p5.evaluate("""(()=>{const g=__gtdSong,q=id=>document.getElementById(id);q('ldA').value='G';q('ldB').value='C';q('ldBpm').value='64';q('ldBpm').dispatchEvent(new Event('input'));q('ldGo').click();
      const s=g.SG.song,by=n=>s.prog.filter(p=>p.st===n);
      return {title:q('sgTagTitle').textContent,bpm:+q('sgBpm').value,key:s.key,n:s.prog.length,beats:s.prog.reduce((a,x)=>a+x.b,0),st:[1,2,3,4].map(n=>[by(n).length,by(n)[0].b]),alt:s.prog.slice(0,4).map(p=>p.c).join(''),bkOnlyLast:s.prog.filter(p=>p.bk).every(p=>p.st===4)&&s.prog.filter(p=>p.bk).length===4,
        skel:q('sgSkel').textContent,stage1:q('sgStage').textContent,saved:JSON.parse(localStorage.getItem('guitared_ladder')||'null'),inPicker:!!document.querySelector('#sgSong option[value=ladder]')}})()""")
    ok('ladder builds 4 stages: every 4 beats x4, every 2 x8, every beat x8, then a 4-beat song x4',ld['n']==24 and ld['beats']==56 and ld['st']==[[4,4],[8,2],[8,1],[4,4]] and ld['alt']=='GCGC' and ld['title']=='Switch ladder: G ⇄ C',ld)
    ok('ladder uses the chosen tempo, shows its numerals and the stage you are in',ld['bpm']==64 and 'I ⇄ IV' in ld['skel'] and 'Stage 1 of 4' in ld['stage1'] and 'every 4 beats' in ld['stage1'],ld)
    ok('ladder remembers your chords and appears in the song picker',ld['saved']=={'a':'G','b':'C','bpm':64,'bk':True} and ld['inPicker'],ld)
    ok('ladder only plays a backing track in the last stage',ld['bkOnlyLast'],ld)
    ok('stage line follows the chord you are on',p5.evaluate("""(()=>{const g=__gtdSong,o=[];[0,3,4,11,12,19,20,23].forEach(i=>{g.SG.idx=i;g.stage();o.push(document.getElementById('sgStage').textContent.slice(0,10))});g.SG.idx=0;g.stage();return o.join('|')==='Stage 1 of|Stage 1 of|Stage 2 of|Stage 2 of|Stage 3 of|Stage 3 of|Stage 4 of|Stage 4 of'})()"""))
    ok('two different chords are required',p5.evaluate("""(()=>{const q=id=>document.getElementById(id);q('ldB').value='G';q('ldA').value='G';const before=__gtdSong.SG.song.prog.length;q('ldGo').click();const same=__gtdSong.SG.song.prog.length===before;q('ldB').value='C';return same})()"""))
    ok('chord voicing for the backing track is right (Am, G7, F, root in the bass octave)',p5.evaluate("""(()=>{const f=__gtdSong.chordNotes,a=f('Am'),g=f('G7'),F=f('F');return JSON.stringify([a,g,F])===JSON.stringify([{bass:45,notes:[57,60,64]},{bass:43,notes:[55,59,62,65]},{bass:41,notes:[53,57,60]}])&&f('nope')===null})()"""))
    # v2.13.12: chord shape diagrams in Song Mode
    sd=p5.evaluate("""(()=>{const g=__gtdSong,q=id=>document.getElementById(id),view=v=>q('sgView').querySelector('[data-v='+v+']').click(),names=()=>[...document.querySelectorAll('#sgDiagrams .cs-diagram')].map(x=>x.dataset.chord),out={};
      g.open('s1');out.s1=names();out.label=(q('sgDiagrams').querySelector('.cs-dglabel')||{}).textContent;out.svg=q('sgDiagrams').querySelectorAll('svg.cs-dgsvg').length;
      view('nashville');out.nash=names().length;out.nashTxt=q('sgDiagrams').innerHTML.length;
      view('roman');out.roman=names().length;
      view('chords');out.back=names();
      g.open('s4');out.s4=names();
      g.build('G','C',60);g.open('ladder');out.ladder=names();
      return out})()""")
    ok('Song Mode shows a chord shape diagram for each chord in the song',sd['s1']==['E','A','B7','C#m'] and sd['label']=='Chord shapes' and sd['svg']==4 and sd['s4']==['Dm','Bb','F','C','Gm','A7'],sd)
    ok('Song Mode chord shapes show in Chords view only and return when switched back',sd['nash']==0 and sd['nashTxt']==0 and sd['roman']==0 and sd['back']==['E','A','B7','C#m'],sd)
    ok('Song Mode chord shapes follow the chosen song and ladder songs show their two chords',sd['ladder']==['G','C'],sd)
    p5.evaluate("""()=>{if(!window.__gainPatched){window.__gainPatched=true;const g=AudioContext.prototype.createGain;AudioContext.prototype.createGain=function(){window.__osc++;return g.apply(this,arguments)}}}""")
    def bk(prog_bk,checked,scoring):
        return p5.evaluate("""([pbk,chk,sc])=>{const g=__gtdSong;document.getElementById('ldBk').checked=chk;g.SGS.on=sc;g.SGS.fake=false;window.__osc=0;const t=AC_T();g.backing(t,{c:'G',b:4,st:4,bk:pbk},0,100);g.SGS.on=false;return window.__osc}""".replace("AC_T()","g.now()+0.05"),[prog_bk,checked,scoring])
    n_on=bk(True,True,False);n_off_chk=bk(True,False,False);n_off_p=bk(False,True,False);n_off_score=bk(True,True,True)
    ok('backing track plays only when enabled, in the last stage, and the mic cannot hear it while scoring',n_on>=3 and n_off_chk==0 and n_off_p==0 and n_off_score==0,(n_on,n_off_chk,n_off_p,n_off_score))
    p5.evaluate("document.getElementById('ldBk').checked=true")
    sc=p5.evaluate("""(()=>{const g=__gtdSong,S=g.SGS;S.on=true;S.fake=true;S.slots=[];S.stat={};S.loops=[];S.loopNo=0;S.cid=0;S.skipLeft=0;S.ord=0;
      const now=g.now()-10,mk=(st,hits)=>{for(let k=0;k<4;k++){g.slot(now+S.slots.length*.2,{c:'G',b:4,st:st},k,100);S.slots[S.slots.length-1].hit=k<hits}};
      mk(1,4);mk(2,3);mk(3,1);mk(4,4);g.seal();g.pump();const r=S.loops[0];const out=document.getElementById('sgScoreOut').textContent;S.on=false;S.tail=false;
      return {pcts:r&&r.stages.map(x=>x.s+':'+x.pct),total:r&&r.pct,out:out,adv:document.getElementById('sgScoreOut').innerHTML.indexOf('every-beat stage')>-1}})()""")
    ok('ladder scores each stage separately, so you can see which step breaks',sc['pcts']==['1:100','2:75','3:25','4:100'] and sc['total']==75 and 'by stage: 1 → 100%, 2 → 75%, 3 → 25%, 4 → 100%' in sc['out'],sc)
    ok('ladder advice points at the hard stage',sc['adv'] is True,sc)
    ok('e2e: no JS errors',not e5,e5)
    b2.close()

@group('p6', 'regression checks and play-along song player')
def group_p6(p, b):
    # recent fixes: regression checks
    c6=b.new_context(viewport={'width':390,'height':844});c6.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_active_assignment',JSON.stringify({type:'rgs-assignment',note:'Old note',bpm:60,lessons:['l9'],customTab:null}))")
    p6=c6.new_page();e6=[];p6.on('pageerror',lambda e:e6.append(str(e)))
    dl=[];answer={'yes':False}
    def on_dlg(d):
        dl.append(d.message);d.accept() if answer['yes'] else d.dismiss()
    p6.on('dialog',on_dlg);p6.goto(U);p6.wait_for_timeout(900)
    asg2={'type':'rgs-assignment','note':'Practice G','bpm':90,'lessons':['l1','l2'],'customTab':{'t':'My tab','tab':'e|0|'}}
    link=U+'#assign='+base64.b64encode(json.dumps(asg2).encode()).decode()
    p6.goto(link);p6.wait_for_timeout(700)
    ok('assign link: asks exactly once and shows note, BPM, lessons and tab',len(dl)==1 and 'Practice G' in dl[0] and 'Target BPM: 90' in dl[0] and 'Lessons: 2' in dl[0] and 'Carries a tab: Yes (My tab)' in dl[0],dl)
    ok('assign link: Cancel leaves the saved assignment alone and clears the hash',p6.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_active_assignment')||'null');return !!v&&v.note==='Old note'&&v.bpm===60&&v.lessons.length===1&&v.lessons[0]==='l9'})()") and p6.evaluate("location.hash")=='')
    answer['yes']=True;p6.evaluate("(h)=>{location.hash=h}",'#assign='+base64.b64encode(json.dumps(asg2).encode()).decode());p6.wait_for_timeout(700)
    ok('assign link: Accept saves the cleaned assignment including customTab and clears the hash',p6.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_active_assignment')||'null');return !!v&&v.note==='Practice G'&&v.bpm===90&&v.lessons.length===2&&v.customTab&&v.customTab.t==='My tab'&&v.customTab.tab==='e|0|'})()") and p6.evaluate("location.hash")=='',dl)
    n_dlg=len(dl);p6.reload();p6.wait_for_timeout(900)
    ok('assign link: reload does not ask again',len(dl)==n_dlg)
    # share link: no hash part in the copied score card
    p6.evaluate("""()=>{window.__copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__copied=t;return Promise.resolve()}}});document.getElementById('hwCopy').click()}""");p6.wait_for_timeout(150)
    cp=p6.evaluate("window.__copied")
    cp2=p6.evaluate("""()=>{window.__copied='';history.replaceState(null,'',location.pathname+location.search+'#studio/secret');document.getElementById('hwCopy').click();const a=window.__copied;window.__copied='';history.replaceState(null,'',location.pathname+location.search+'#assign='+btoa(JSON.stringify({type:'rgs-assignment',note:'x'})));document.getElementById('hwCopy').click();const b=window.__copied;history.replaceState(null,'',location.pathname+location.search);return [a,b]}""");p6.wait_for_timeout(150)
    ok('share link: copyScoreCard output has no hash part with a state or assignment hash',all(t and '#' not in t and 'secret' not in t and 'assign=' not in t and t.endswith('http://127.0.0.1:'+str(PORT)+'/index.html') for t in cp2) and cp and '#' not in cp and cp.endswith('http://127.0.0.1:'+str(PORT)+'/index.html'),cp2)
    sep=p6.evaluate("""(()=>{const card=window.__copied||'',out=[];window.__card='';const c=document.getElementById('hwCopy');window.__copied='';c.click();const cd=window.__copied;for(const s of ['0 000','0-000']){const msg=cd.replace('Score: 0 ·', 'Score: '+s+' ·');const t=document.getElementById('verifyInput');t.value=msg;document.getElementById('verifyBtn').click();out.push(document.getElementById('verifyOut').textContent)}return out})()""")
    ok('score card: a pasted score with spaces or dashes still verifies',sep==['✅ Verified Authentic Run']*2,sep)
    # backup shape skipping
    dump=json.dumps({'app':'Guitared','v':2,'data':{'guitared_onboard':True,'guitared_prof':'bad','guitared_plog':[{'date':'2026-12-01','minutes':'x'}],'guitared_customTabs':[{'t':'ok','tab':'e|0|'}],'guitared_unknownKey':123}})
    answer['yes']=True;n_dl=len(dl);p6.locator('#pFile').set_input_files({'name':'bk.json','mimeType':'application/json','buffer':dump.encode()});p6.wait_for_timeout(500)
    bk=dl[-1] if len(dl)>n_dl else ''
    ok('backup import: skips wrong-type known keys and reports them',"Skipped 2 invalid values" in bk and 'guitared_prof' in bk and 'guitared_plog' in bk and '3 values' in bk,bk)
    p6.wait_for_timeout(2500)
    ok('backup import: good keys still load and bad keys stay out',p6.evaluate("(()=>{const ct=JSON.parse(localStorage.getItem('guitared_customTabs')||'null');return localStorage.getItem('guitared_prof')===null&&localStorage.getItem('guitared_plog')===null&&ct&&ct[0]&&ct[0].t==='ok'&&localStorage.getItem('guitared_unknownKey')==='123'})()"))
    # report minutes
    p6.evaluate("localStorage.setItem('guitared_plog',JSON.stringify([{date:'2026-12-01',kind:'lesson',minutes:45},{date:'2026-12-02',kind:'hw',minutes:'20'},{date:'2026-12-03',kind:'hw',minutes:'bad'}]))")
    p6.reload();p6.wait_for_timeout(900)
    p6.evaluate("document.getElementById('studioModeBtn').click()");p6.wait_for_timeout(200)
    with p6.expect_download() as dlm: p6.evaluate("document.getElementById('exportReport').click()")
    rep=json.load(open(dlm.value.path()))
    ok('student report: minutes sum all valid log entries as numbers',rep.get('minutes')==65,rep.get('minutes'))
    # save-failure banner
    sv=p6.evaluate("""()=>{const o=Storage.prototype.setItem;window.__so=o;Storage.prototype.setItem=function(k,v){if(k==='guitared_testfail')throw new Error('quota');return o.apply(this,arguments)};const S=__gtdDaily.S;const a=S.set('testfail',1);const b=S.set('testfail',2);const n=document.querySelectorAll('#saveWarnBanner').length;const bn=document.getElementById('saveWarnBanner');return {a:a,b:b,n:n,role:bn&&bn.getAttribute('role'),txt:bn&&bn.textContent,btn:!!document.getElementById('saveWarnExport')}}""")
    ok('save failure: S.set returns false and shows one plain banner',sv['a'] is False and sv['b'] is False and sv['n']==1 and sv['role']=='alert' and sv['btn'] and 'not saving progress' in sv['txt'] and 'private mode' in sv['txt'],sv)
    with p6.expect_download() as dls: p6.evaluate("document.getElementById('saveWarnExport').click()")
    ok('save failure: banner Export progress downloads a backup',dls.value.suggested_filename.startswith('guitared-') and dls.value.suggested_filename.endswith('.json'),dls.value.suggested_filename)
    p6.evaluate("()=>{const c=document.getElementById('saveWarnClose');if(c)c.click();Storage.prototype.setItem=window.__so}")
    ok('save failure: banner dismisses and normal saves work again',p6.locator('#saveWarnBanner').count()==0 and p6.evaluate("__gtdDaily.S.set('tmp_ok',1)===true"))
    # play along with a song
    sw=wave.open(os.path.join(tempfile.gettempdir(),'gtd_silent.wav'),'wb');sw.setnchannels(1);sw.setsampwidth(2);sw.setframerate(8000)
    sw.writeframes(b'\x00\x00'*8000*2);sw.close()
    c7=b.new_context(viewport={'width':390,'height':844});c7.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false')")
    p7=c7.new_page();e7=[];p7.on('pageerror',lambda e:e7.append(str(e)));p7.goto(U);p7.wait_for_timeout(900)
    p7.click('#tab-play');p7.wait_for_timeout(200);p7.evaluate("document.getElementById('songplay').open=true")
    p7.locator('#spFile').set_input_files(os.path.join(tempfile.gettempdir(),'gtd_silent.wav'));p7.wait_for_timeout(600)
    tr=p7.evaluate("({track:document.getElementById('spTrack').textContent,time:document.getElementById('spTime').textContent})")
    ok('song player: loads a local file and shows its name and length',('gtd_silent.wav' in tr['track'] and '0:02' in tr['track'] and tr['time']=='0:00 / 0:02'),tr)
    p7.evaluate("()=>{const a=document.getElementById('spAudio');a.currentTime=0.4;const s=document.getElementById('spSpeed');s.value='110';s.dispatchEvent(new Event('input',{bubbles:true}))}");p7.wait_for_timeout(120)
    sp1=p7.evaluate("(()=>{const a=document.getElementById('spAudio');return {rate:a.playbackRate,pitch:a.preservesPitch,v:document.getElementById('spSpeedV').textContent}})()")
    p7.click('#spPlay');p7.wait_for_timeout(450)
    pos1=p7.evaluate("document.getElementById('spAudio').currentTime")
    p7.evaluate("()=>{const s=document.getElementById('spSpeed');s.value='120';s.dispatchEvent(new Event('input',{bubbles:true}))}");p7.wait_for_timeout(120)
    sp2=p7.evaluate("(()=>{const a=document.getElementById('spAudio');return {rate:a.playbackRate,pitch:a.preservesPitch,pos:a.currentTime,paused:a.paused}})()")
    ok('song player: speed slider changes audio speed, keeps pitch and keeps position',sp1['rate']==1.1 and sp1['pitch'] is True and sp1['v']=='110%' and sp2['rate']==1.2 and sp2['pitch'] is True and abs(sp2['pos']-pos1)<0.35 and sp2['pos']>=pos1-0.05,(sp1,pos1,sp2))
    p7.evaluate("()=>{const a=document.getElementById('spAudio');a.pause();a.currentTime=0.2}");p7.click('#spSetA')
    p7.evaluate("()=>{document.getElementById('spAudio').currentTime=0.6}");p7.click('#spSetB')
    p7.evaluate("()=>{const s=document.getElementById('spSpeed');s.value='100';s.dispatchEvent(new Event('input',{bubbles:true}));const l=document.getElementById('spLoop');l.checked=true;l.dispatchEvent(new Event('change',{bubbles:true}));const a=document.getElementById('spAudio');window.__spLoop=null;a.addEventListener('seeking',()=>{if(!a.paused&&!window.__spLoop)window.__spLoop={t:a.currentTime,paused:a.paused}});a.currentTime=0.2}")
    p7.wait_for_function("()=>!document.getElementById('spAudio').seeking")
    lt=p7.evaluate("document.getElementById('spLoopTxt').textContent")
    p7.click('#spPlay')
    deadline=time.time()+5
    while time.time()<deadline:
        lp=p7.evaluate("(()=>{const a=document.getElementById('spAudio');return {t:a.currentTime,paused:a.paused,seeking:a.seeking,seek:window.__spLoop}})()")
        if lp['seek'] and not lp['seeking']: break
        time.sleep(0.02)
    lp=p7.evaluate("(()=>{const a=document.getElementById('spAudio');const r={t:a.currentTime,paused:a.paused,seek:window.__spLoop};a.pause();return r})()")
    ok('song player: a loop from A to B jumps back to A',('A 0:00.2' in lt and 'B 0:00.6' in lt and bool(lp['seek']) and not lp['seek']['paused'] and abs(lp['seek']['t']-0.2)<0.05 and not lp['paused'] and 0.15<=lp['t']<0.65),(lt,lp))
    # seek bar jump
    p7.evaluate("()=>{const s=document.getElementById('spSeek');s.value='750';s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}");p7.wait_for_timeout(250)
    sk=p7.evaluate("(()=>{const a=document.getElementById('spAudio');const s=document.getElementById('spSeek');return {has:!!s,max:s&&s.max,t:a.currentTime,time:document.getElementById('spTime').textContent}})()")
    ok('song player: seek bar jumps to a spot and updates the time',sk['has'] and sk['max']=='1000' and abs(sk['t']-1.5)<0.15 and sk['time'].startswith('0:01'),sk)
    p7.evaluate("()=>{const a=document.getElementById('spAudio');a.currentTime=0.2}")
    # tap tempo 4 times, then reload and load the same song again
    for _ in range(4):
        p7.click('#spTap');p7.wait_for_timeout(430)
    tp=p7.evaluate("({bpm:__gtdSongplay.state.tapBpm,txt:document.getElementById('spBpm').textContent,sv:JSON.parse(localStorage.getItem('guitared_songplay')||'null')})")
    ok('song player: tap tempo sets the BPM and is saved with the song',90<=tp['bpm']<=170 and ('Tap tempo: '+str(tp['bpm'])+' BPM') in tp['txt'] and bool(tp['sv']) and tp['sv'].get('songs',{}).get('gtd_silent.wav',{}).get('tap')==tp['bpm'] and abs(tp['sv']['songs']['gtd_silent.wav'].get('a',-1)-0.2)<0.001,(tp,tp.get('sv')))
    p7.reload();p7.wait_for_timeout(900)
    p7.click('#tab-play');p7.wait_for_timeout(200);p7.evaluate("document.getElementById('songplay').open=true")
    p7.locator('#spFile').set_input_files(os.path.join(tempfile.gettempdir(),'gtd_silent.wav'));p7.wait_for_timeout(600)
    rs=p7.evaluate("({loop:document.getElementById('spLoopTxt').textContent,loopOn:document.getElementById('spLoop').checked,bpm:__gtdSongplay.state.tapBpm,bpmTxt:document.getElementById('spBpm').textContent,tapBtn:document.getElementById('spTap').textContent,seekOn:!!document.getElementById('spSeek')})")
    ok('song player: loop points, loop switch and tapped tempo come back after a reload',('A 0:00.2' in rs['loop'] and 'B 0:00.6' in rs['loop'] and rs['loopOn'] and tp['bpm']<=rs['bpm']<=tp['bpm'] and ('Tap tempo: '+str(rs['bpm'])+' BPM') in rs['bpmTxt'] and rs['tapBtn']=='👆 Tap' and rs['seekOn']),rs)
    c7.close()
    ok('no JS errors in the regression checks',not e6 and not e7,e6+e7)
    c6.close()

@group('p8', 'floating tab window (pop-up fallback and Picture-in-Picture)')
def group_p8(p, b):
    # v2.14.0: floating tab window (Document Picture-in-Picture + pop-up fallback)
    c8=b.new_context(viewport={'width':1280,'height':800});c8.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');try{Object.defineProperty(window,'documentPictureInPicture',{get:()=>undefined,configurable:true})}catch(e){}")
    p8=c8.new_page();e8=[];p8.on('pageerror',lambda e:e8.append(str(e)));p8.goto(U);p8.wait_for_timeout(900)
    p8.click('#tab-play');p8.wait_for_timeout(200)
    ok('floating tab: Float tab window button sits with the tab controls',p8.locator('#tabFloat').is_visible() and 'Float tab window' in p8.locator('#tabFloat').inner_text() and p8.evaluate("!!document.getElementById('tabFloat').closest('.io').querySelector('#tabPlay')"))
    p8.evaluate("document.querySelector('.tabitem[data-tid=\"t12\"]').click()");p8.wait_for_timeout(350)
    p8.click('#tabFloat');p8.wait_for_timeout(650)
    fw=p8.evaluate("({open:__gtdFloat.state().open,mode:__gtdFloat.state().mode,msg:document.getElementById('tabFloatMode').textContent,btn:document.getElementById('tabFloat').textContent})")
    ok('floating tab: without Document Picture-in-Picture a pop-up opens and the mode line says so',fw['open'] and fw['mode']=='popup' and 'pop-up window' in fw['msg'] and 'fallback' in fw['msg'] and 'Close floating window' in fw['btn'],fw)
    fp=[x for x in c8.pages if x!=p8][-1] if len(c8.pages)>1 else None
    fi=fp.evaluate("""()=>{const q=id=>document.getElementById(id);return {title:q('gtdfTitle').textContent,bpm:q('gtdfBpmV').textContent,bar:q('gtdfBar').textContent,tab:q('gtdfTab').innerText,skel:q('gtdfSkel').innerText,skelOn:!q('gtdfSkel').hidden,styles:document.querySelectorAll('style').length,theme:document.documentElement.dataset.theme,bg:getComputedStyle(document.body).backgroundColor,controls:['gtdfPlay','gtdfBpmDown','gtdfBpmUp','gtdfBpmV','gtdfLoop','gtdfBar'].every(id=>!!q(id)),big:['gtdfPlay','gtdfBpmDown','gtdfBpmUp','gtdfLoop'].every(id=>{const r=q(id).getBoundingClientRect();return r.height>=36&&r.width>=36}),now:document.querySelectorAll('.gtdf-bar.now').length,systems:q('gtdfTab').querySelectorAll('.gtdf-sys').length}}""") if fp else {}
    ok('floating tab: pop-up shows the same tab lines, a bar highlight, the skeleton hint and the app styles/theme',bool(fp) and fi['title']=='Tritone Shock Riff' and 'e|' in fi['tab'] and fi['systems']==1 and fi['now']==6 and fi['skelOn'] and 'Focus' in fi['skel'] and fi['styles']>=2 and fi['theme']=='stage' and fi['bg'] not in ('rgba(0, 0, 0, 0)','transparent') and fi['controls'],fi)
    ok('floating tab: strip has big buttons for play, tempo and loop',bool(fi.get('big')),fi)
    if fp:
        fp.locator('#gtdfBpmUp').click();fp.wait_for_timeout(150)
        ok('floating tab: tempo + in the float changes the main tempo and slider',p8.evaluate("({bpm:__gtdTab.TAB.bpm,slider:document.getElementById('tabBpm').value,label:document.getElementById('tabBpmV').textContent})")=={'bpm':165,'slider':'165','label':'165'} and fp.locator('#gtdfBpmV').inner_text()=='165')
        p8.evaluate("()=>{const s=document.getElementById('tabBpm');s.value='140';s.dispatchEvent(new Event('input',{bubbles:true}))}");p8.wait_for_timeout(250)
        ok('floating tab: a main tempo change shows in the float',p8.evaluate("__gtdTab.TAB.bpm")==140 and fp.locator('#gtdfBpmV').inner_text()=='140')
        fp.locator('#gtdfLoop').click();fp.wait_for_timeout(150)
        lp1=p8.evaluate("({loop:__gtdTab.TAB.loop,checked:document.getElementById('tabLoop').checked,a:__gtdTab.TAB.loopA,b:__gtdTab.TAB.loopB})")
        ok('floating tab: Loop bar switches on for the current bar and sets the main loop',lp1['loop'] and lp1['checked'] and lp1['a']==0 and lp1['b']==23 and fp.locator('#gtdfLoop').get_attribute('aria-pressed')=='true',lp1)
        fp.locator('#gtdfLoop').click();fp.wait_for_timeout(150)
        lp2=p8.evaluate("({loop:__gtdTab.TAB.loop,checked:document.getElementById('tabLoop').checked,a:__gtdTab.TAB.loopA,b:__gtdTab.TAB.loopB})")
        ok('floating tab: Loop bar off clears the main loop checkbox',not lp2['loop'] and not lp2['checked'] and lp2['a']==0 and lp2['b']==0 and fp.locator('#gtdfLoop').get_attribute('aria-pressed')=='false',lp2)
        fp.locator('#gtdfPlay').click();p8.wait_for_timeout(300)
        ok('floating tab: Play in the float starts the tab in the main window',p8.evaluate("__gtdTab.TAB.on") and p8.locator('#tabPlay').inner_text()=='⏹ Stop' and fp.locator('#gtdfPlay').inner_text()=='⏹ Stop')
        fp.wait_for_timeout(1850)
        barinfo=fp.evaluate("({bar:document.getElementById('gtdfBar').textContent,now:[...document.querySelectorAll('.gtdf-bar.now')].map(x=>x.dataset.bar).join(',')})")
        ok('floating tab: the bar highlight and bar number move with playback',barinfo['bar']=='Bar 2 / 2' and barinfo['now']=='1,1,1,1,1,1',barinfo)
        fp.locator('#gtdfLoop').click();fp.wait_for_timeout(200)
        lb=p8.evaluate("({loop:__gtdTab.TAB.loop,a:__gtdTab.TAB.loopA,b:__gtdTab.TAB.loopB,on:__gtdTab.TAB.on})")
        ok('floating tab: Loop bar while playing loops the bar you are on',lb['loop'] and lb['on'] and lb['a']==24 and lb['b']==47 and fp.locator('#gtdfBar').inner_text()=='Bar 2 / 2',lb)
        p8.evaluate("()=>{const c=document.getElementById('tabLoop');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))}");p8.wait_for_timeout(200)
        ok('floating tab: a main loop change shows in the float',not p8.evaluate("__gtdTab.TAB.loop") and fp.locator('#gtdfLoop').get_attribute('aria-pressed')=='false')
        p8.evaluate("document.getElementById('tabPlay').click()");p8.wait_for_timeout(200)
        ok('floating tab: Stop in the main window stops the float',not p8.evaluate("__gtdTab.TAB.on") and fp.locator('#gtdfPlay').inner_text()=='▶ Play')
        fp.evaluate("()=>{const s=document.getElementById('gtdfPick');s.value='t11';s.dispatchEvent(new Event('change',{bubbles:true}))}");p8.wait_for_timeout(350)
        ok('floating tab: picking a tab in the float loads it in the main window',p8.evaluate("__gtdTab.TAB.cur.id")=='t11' and p8.evaluate("document.getElementById('tabTitle').textContent")=='Open Chord Progression' and fp.locator('#gtdfTitle').inner_text()=='Open Chord Progression' and 'G major' in fp.locator('#gtdfSkel').inner_text())
        p8.evaluate("document.querySelector('.tabitem[data-tid=\"t9\"]').click()");p8.wait_for_timeout(350)
        ok('floating tab: a tab change in the main window shows in the float',p8.evaluate("__gtdTab.TAB.cur.id")=='t9' and fp.locator('#gtdfTitle').inner_text()=='Arpeggio Sweep — Am' and fp.locator('#gtdfPick').input_value()=='t9' and '5' in fp.locator('#gtdfTab').inner_text())
        p8.evaluate("()=>{const b=[...document.querySelectorAll('.th')].find(x=>x.dataset.th==='vinyl');if(b)b.click()}");p8.wait_for_timeout(200)
        ok('floating tab: a theme change follows into the float',p8.evaluate("document.documentElement.dataset.theme")=='vinyl' and fp.evaluate("document.documentElement.dataset.theme")=='vinyl')
        p8.click('#tabFloat');p8.wait_for_timeout(300)
        ok('floating tab: clicking the button again closes the float and returns control',not p8.evaluate("__gtdFloat.state().open") and fp.is_closed() and 'back in the main window' in p8.locator('#tabFloatMode').inner_text() and 'Float tab window' in p8.locator('#tabFloat').inner_text())
    c8.close()
    c9=b.new_context(viewport={'width':1280,'height':800});c9.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    p9=c9.new_page();e9=[];p9.on('pageerror',lambda e:e9.append(str(e)));p9.goto(U);p9.wait_for_timeout(900)
    pip_ok=p9.evaluate("!!(window.documentPictureInPicture&&typeof window.documentPictureInPicture.requestWindow==='function')")
    p9.evaluate("document.querySelector('.tabitem[data-tid=\"t12\"]').click()");p9.wait_for_timeout(350)
    p9.click('#tabFloat');p9.wait_for_timeout(900)
    ps=p9.evaluate("({open:__gtdFloat.state().open,mode:__gtdFloat.state().mode,msg:document.getElementById('tabFloatMode').textContent})")
    fp9=[x for x in c9.pages if x!=p9][-1] if len(c9.pages)>1 else None
    if pip_ok and ps['open'] and ps['mode']=='pip' and fp9:
        fp9.wait_for_timeout(200)
        pi=fp9.evaluate("({strip:!!document.getElementById('gtdfStrip'),title:document.getElementById('gtdfTitle').textContent,tab:(document.getElementById('gtdfTab').innerText||'').slice(0,2),bpm:document.getElementById('gtdfBpmV').textContent,loop:!!document.getElementById('gtdfLoop'),bar:document.getElementById('gtdfBar').textContent,styles:document.querySelectorAll('style').length,theme:document.documentElement.dataset.theme})")
        ok('floating tab: Document Picture-in-Picture window opens with the tab, styles and strip',pi['strip'] and pi['title']=='Tritone Shock Riff' and pi['tab']=='e|' and pi['bpm']=='160' and pi['loop'] and 'Bar 1' in pi['bar'] and pi['styles']>=2 and pi['theme']=='stage',pi)
        fp9.locator('#gtdfPlay').click();p9.wait_for_timeout(300)
        ok('floating tab: PiP Play starts playback in the app',p9.evaluate("__gtdTab.TAB.on") and fp9.locator('#gtdfPlay').inner_text()=='⏹ Stop')
        fp9.close();p9.wait_for_timeout(400)
        ok('floating tab: closing the PiP window by its X stops playback and resets the button',not p9.evaluate("__gtdFloat.state().open") and not p9.evaluate("__gtdTab.TAB.on") and 'Float tab window' in p9.locator('#tabFloat').inner_text() and p9.locator('#tabPlay').inner_text()=='▶ Play')
    else:
        ok('floating tab: PiP did not open in this headless browser, so the pop-up fallback above is the tested path',ps['open'] and ps['mode']=='popup',ps)
    c9.close()
    ok('floating tab: no JS errors',not e8 and not e9,e8+e9)

@group('p10', 'Amp tab, tones and live input')
def group_p10(p, b):
    # v2.15: new Karplus-Strong engine, Amp tab, presets, new tones, boss unlock rule
    spw=os.path.join(tempfile.gettempdir(),'gtd_amp_song.wav');w=wave.open(spw,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000);w.writeframes(b'\x00\x00'*16000);w.close()
    c10=b.new_context(viewport={'width':1280,'height':800});c10.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    p10=c10.new_page();e10=[];p10.on('pageerror',lambda e:e10.append(str(e)));p10.goto(U);p10.wait_for_timeout(1200)
    ok('audio engine: Karplus-Strong engine and master limiter hooks are present',p10.evaluate("!!(window.__gtdAudio&&typeof __gtdAudio.tones==='function'&&typeof __gtdAudio.cents==='function'&&typeof __gtdAudio.offlineStats==='function')"))
    tones=p10.evaluate("__gtdAudio.tones()")
    ok('audio engine: all main-app tones and six metal tones use the new engine',all(t in tones for t in ['ac','el','hi','sf','tubeCrunch','chorus80s','fuzzDoom','shimmer12','arcadeLead','britishCrunch','tightRhythm','scoopedThrash','leadBoost','subDrop','extremeDistortion']) and len(tones)==15,tones)
    cents=p10.evaluate("__gtdAudio.cents(40,'ac',48000)")
    ok('audio engine: Karplus-Strong low E is in tune',abs(cents)<10,cents)
    st1=p10.evaluate("__gtdAudio.offlineStats('britishCrunch',[40,47,52],1.2,.8)")
    ok('audio engine: new metal tone renders a finite, non-silent signal through the limiter',isinstance(st1,dict) and 'err' not in st1 and st1.get('nan')==0 and st1.get('peak',0)>0.01 and st1.get('rms',0)>0.001,st1)
    st2=p10.evaluate("__gtdAudio.offlineStats('extremeDistortion',[40],1.0,.8)")
    ok('audio engine: extreme distortion renders cleanly',isinstance(st2,dict) and 'err' not in st2 and st2.get('nan')==0 and st2.get('peak',0)>0.01,st2)
    opts=p10.evaluate("(()=>{const s=document.getElementById('tone');return [...s.options].map(o=>({v:o.value,t:o.textContent,d:o.disabled}))})()")
    ok('tone picker: six extra metal tones are options and available',all(any(o['v']==v and not o['d'] for o in opts) for v in ['britishCrunch','tightRhythm','scoopedThrash','leadBoost','subDrop','extremeDistortion']),opts)
    ok('boss unlock rule: boss reward tones start locked',all(any(o['v']==v and o['d'] for o in opts) for v in ['tubeCrunch','chorus80s','fuzzDoom','shimmer12','arcadeLead']),opts)
    br=p10.evaluate("__gtdAudio.bossRewards()")
    ok('boss unlock rule: BOSS_REWARDS mapping is unchanged',br=={'s1':{'tone':'tubeCrunch','theme':'sunburst','toneName':'Tube Crunch','themeName':'Vintage Sunburst'},'s2':{'tone':'chorus80s','theme':'neon','toneName':'80s Chorus','themeName':'Neon Arcade'},'s3':{'tone':'fuzzDoom','theme':'crimson','toneName':'Fuzz Doom','themeName':'Tube Amp Crimson'},'s4':{'tone':'shimmer12','theme':'violet','toneName':'12-String Shimmer','themeName':'Dark Mystery Violet'}},br)
    u=p10.evaluate("(()=>{const a=__gtdAudio.unlockedTones();__gtdAudio.unlockTone('tubeCrunch');const o=document.getElementById('tone').querySelector('option[value=\"tubeCrunch\"]');const ao=document.getElementById('ampTone').querySelector('option[value=\"tubeCrunch\"]');return {before:a,after:__gtdAudio.unlockedTones(),disabled:o.disabled,text:o.textContent,ampDisabled:ao.disabled}})()")
    ok('boss unlock rule: unlockTone unlocks the tone in both pickers',u['before']==[] and 'tubeCrunch' in u['after'] and not u['disabled'] and not u['ampDisabled'] and 'Tube Crunch' in u['text'],u)
    p10.evaluate("()=>{const s=document.getElementById('tone');s.value='britishCrunch';s.dispatchEvent(new Event('change',{bubbles:true}))}")
    p10.wait_for_timeout(150)
    neck=p10.evaluate("JSON.parse(localStorage.getItem('guitared_neck')||'{}')")
    ok('tone picker: choosing a new metal tone saves it and plays through the new engine',neck.get('tone')=='britishCrunch' and p10.evaluate("__gtdAudio.voiceCount()")>0,neck)
    p10.evaluate("__gtdAudio.phrase()");p10.wait_for_timeout(100)
    ok('audio engine: tone phrase test starts voices',p10.evaluate("__gtdAudio.voiceCount()")>0)
    p10.click('#tab-amp');p10.wait_for_timeout(250)
    ampui=p10.evaluate("""()=>{const q=id=>document.getElementById(id);return {panel:!q('panel-amp').hidden,stat:q('ampStat').textContent,hint:q('ampHint').textContent,controls:['ampStart','ampMute','ampDev','ampDevR','ampTone','ampIn','ampGain','ampLo','ampMid','ampHi','ampOut','ampGateOn','ampThr','ampMeter','ampMsg','ampRev','ampDly','ampFb','ampDlyMix','ampTuneNote','ampTuneCents','ampTuneStat','ampTuneStr','ampClick','ampClickBpm','ampClickVol','ampClickVolV','ampSong','ampSongStat'].every(id=>!!q(id)),toneOpts:q('ampTone').options.length,toneOptsMain:q('tone').options.length,locked:q('ampTone').querySelector('option[value="chorus80s"]').disabled,free:!q('ampTone').querySelector('option[value="britishCrunch"]').disabled,tune:q('ampTuneNote').textContent,tuneCents:q('ampTuneCents').textContent,tuneStat:q('ampTuneStat').textContent,song:q('ampSongStat').textContent,clickTxt:q('ampClick').textContent,bpmTxt:q('bpm').textContent,ampBpm:q('ampClickBpm').value}}""")
    ok('Amp tab: opens from the start with all controls and the headphones warning',ampui['panel'] and ampui['stat']=='Stopped' and 'headphones' in ampui['hint'].lower() and ampui['controls'] and ampui['toneOpts']==ampui['toneOptsMain'] and ampui['locked'] and ampui['free'],ampui)
    ok('Amp tab: tuner, effects and play-along controls start idle',ampui['tune']=='–' and ampui['tuneCents']=='–' and ampui['tuneStat']=='Amp off' and 'No song loaded' in ampui['song'] and 'Click' in ampui['clickTxt'],ampui)
    ok('Amp tab: the play-along BPM starts at the metronome tempo',ampui['ampBpm']==ampui['bpmTxt'],ampui)
    p10.evaluate("""()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};set('ampIn',12);set('ampOut',55);set('ampThr',-35);const g=document.getElementById('ampGateOn');g.checked=false;g.dispatchEvent(new Event('change',{bubbles:true}));const t=document.getElementById('ampTone');t.value='britishCrunch';t.dispatchEvent(new Event('change',{bubbles:true}));set('ampGain',7);set('ampLo',4);set('ampMid',-2);set('ampHi',3);set('ampRev',35);set('ampDly',420);set('ampFb',45);set('ampDlyMix',25);set('ampClickVol',60)}""")
    p10.wait_for_timeout(150)
    pre=p10.evaluate("({a:JSON.parse(localStorage.getItem('guitared_amp')||'null'),t:JSON.parse(localStorage.getItem('guitared_ampTones')||'null')})")
    ok('Amp presets: master knobs and per-tone drive/EQ are saved',pre['a']=={'in':12,'out':55,'thr':-35,'gate':False,'rev':35,'dly':420,'fb':45,'dlyMix':25,'clickVol':60} and pre['t'] and pre['t'].get('britishCrunch',{}).get('gain')==7 and pre['t']['britishCrunch'].get('low')==4 and pre['t']['britishCrunch'].get('mid')==-2 and pre['t']['britishCrunch'].get('high')==3,pre)
    p10.reload();p10.wait_for_timeout(1200)
    p10.click('#tab-amp');p10.wait_for_timeout(200)
    rest=p10.evaluate("""()=>{const q=id=>document.getElementById(id);return {in:q('ampIn').value,out:q('ampOut').value,thr:q('ampThr').value,gate:q('ampGateOn').checked,tone:q('ampTone').value,gain:q('ampGain').value,lo:q('ampLo').value,mid:q('ampMid').value,hi:q('ampHi').value,rev:q('ampRev').value,dly:q('ampDly').value,fb:q('ampFb').value,dlyMix:q('ampDlyMix').value,clickVol:q('ampClickVol').value,labels:[q('ampInV').textContent,q('ampOutV').textContent,q('ampThrV').textContent,q('ampRevV').textContent,q('ampDlyV').textContent,q('ampFbV').textContent,q('ampDlyMixV').textContent,q('ampClickVolV').textContent]}}""")
    ok('Amp presets: values survive a reload',rest['in']=='12' and rest['out']=='55' and rest['thr']=='-35' and rest['gate']==False and rest['tone']=='britishCrunch' and rest['gain']=='7' and rest['lo']=='4' and rest['mid']=='-2' and rest['hi']=='3' and rest['rev']=='35' and rest['dly']=='420' and rest['fb']=='45' and rest['dlyMix']=='25' and rest['clickVol']=='60' and rest['labels']==['+12 dB','55%','-35 dB','35%','420 ms','45%','25%','60%'],rest)
    p10.evaluate("()=>{const t=document.getElementById('ampTone');t.value='ac';t.dispatchEvent(new Event('change',{bubbles:true}))}")
    p10.wait_for_timeout(100)
    acvals=p10.evaluate("({g:document.getElementById('ampGain').value,l:document.getElementById('ampLo').value})")
    p10.evaluate("()=>{const t=document.getElementById('ampTone');t.value='britishCrunch';t.dispatchEvent(new Event('change',{bubbles:true}))}")
    p10.wait_for_timeout(100)
    brvals=p10.evaluate("({g:document.getElementById('ampGain').value,l:document.getElementById('ampLo').value})")
    ok('Amp presets: drive and EQ are saved per tone',acvals=={'g':'0','l':'0'} and brvals=={'g':'7','l':'4'},(acvals,brvals))
    # v2.13.12: saved Amp rigs (named tone setups)
    ok('Amp rigs: saved-rig controls exist',p10.evaluate("['ampRig','ampRigName','ampRigSave','ampRigLoad','ampRigDel','ampRigNote','ampRigMsg'].every(id=>!!document.getElementById(id))"))
    p10.evaluate("()=>{const n=document.getElementById('ampRigName');n.value='Crunch Lead';document.getElementById('ampRigSave').click()}")
    p10.wait_for_timeout(120)
    rig=p10.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_ampRigs')||'[]');const s=document.getElementById('ampRig');return {v:v,opts:[...s.options].map(o=>o.textContent),sel:s.value,pick:__gtdAmp.rigName(s.value),load:document.getElementById('ampRigLoad').disabled,del:document.getElementById('ampRigDel').disabled,note:document.getElementById('ampRigNote').textContent,msg:document.getElementById('ampRigMsg').textContent,name:document.getElementById('ampRigName').value}})()")
    r0=rig['v'][0] if rig['v'] else {}
    ok('Amp rigs: Save rig stores the current setup under a name',len(rig['v'])==1 and r0.get('name')=='Crunch Lead' and r0.get('tone')=='britishCrunch' and r0.get('gain')==7 and r0.get('low')==4 and r0.get('mid')==-2 and r0.get('high')==3 and r0.get('in')==12 and r0.get('out')==55 and r0.get('thr')==-35 and r0.get('gate') is False and r0.get('rev')==35 and r0.get('dly')==420 and r0.get('fb')==45 and r0.get('dlyMix')==25,rig)
    ok('Amp rigs: the saved rig appears in the list and the name box clears',any('Crunch Lead' in o for o in rig['opts']) and rig['name']=='' and rig['sel']=='0' and rig['pick']=='Crunch Lead' and not rig['load'] and not rig['del'] and '1 saved' in rig['note'] and 'Crunch Lead' in rig['msg'],rig)
    p10.evaluate("""()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};const t=document.getElementById('ampTone');t.value='ac';t.dispatchEvent(new Event('change',{bubbles:true}));set('ampGain',0);set('ampLo',0);set('ampMid',0);set('ampHi',0);set('ampRev',0);set('ampDly',300);set('ampFb',30);set('ampDlyMix',0);set('ampIn',0);set('ampOut',70);set('ampThr',-50);const g=document.getElementById('ampGateOn');g.checked=true;g.dispatchEvent(new Event('change',{bubbles:true}));const n=document.getElementById('ampRigName');n.value='Clean';document.getElementById('ampRigSave').click()}""")
    p10.wait_for_timeout(120)
    ok('Amp rigs: a second rig is added and the newest is first',p10.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_ampRigs')||'[]');return v.length===2&&v[0].name==='Clean'&&v[0].tone==='ac'&&v[1].name==='Crunch Lead'})()"))
    p10.evaluate("()=>{document.getElementById('ampRigName').value='   ';document.getElementById('ampRigSave').click()}")
    p10.wait_for_timeout(100)
    ok('Amp rigs: Save rig asks for a name when the box is empty',p10.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_ampRigs')||'[]');return v.length===2&&/name/i.test(document.getElementById('ampRigMsg').textContent)})()"))
    p10.evaluate("()=>{const s=document.getElementById('ampRig');s.value=[...s.options].find(o=>o.textContent.indexOf('Crunch Lead')===0).value;s.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('ampRigLoad').click()}")
    p10.wait_for_timeout(120)
    lr=p10.evaluate("""()=>{const q=id=>document.getElementById(id);return {tone:q('ampTone').value,gain:q('ampGain').value,lo:q('ampLo').value,mid:q('ampMid').value,hi:q('ampHi').value,inV:q('ampIn').value,out:q('ampOut').value,thr:q('ampThr').value,gate:q('ampGateOn').checked,rev:q('ampRev').value,dly:q('ampDly').value,fb:q('ampFb').value,dlyMix:q('ampDlyMix').value,labels:[q('ampGainV').textContent,q('ampInV').textContent,q('ampRevV').textContent,q('ampOutV').textContent],msg:q('ampRigMsg').textContent,t:JSON.parse(localStorage.getItem('guitared_ampTones')||'{}').britishCrunch||{}}}""")
    ok('Amp rigs: Load puts every saved setting back into the knobs',lr['tone']=='britishCrunch' and lr['gain']=='7' and lr['lo']=='4' and lr['mid']=='-2' and lr['hi']=='3' and lr['inV']=='12' and lr['out']=='55' and lr['thr']=='-35' and lr['gate']==False and lr['rev']=='35' and lr['dly']=='420' and lr['fb']=='45' and lr['dlyMix']=='25' and lr['labels']==['+7 dB','+12 dB','35%','55%'] and lr['t'].get('gain')==7 and 'Crunch Lead' in lr['msg'],lr)
    p10.reload();p10.wait_for_timeout(1200);p10.click('#tab-amp');p10.wait_for_timeout(200)
    after=p10.evaluate("(()=>{const s=document.getElementById('ampRig');return {opts:[...s.options].map(o=>o.textContent),sel:s.value,load:document.getElementById('ampRigLoad').disabled,del:document.getElementById('ampRigDel').disabled,note:document.getElementById('ampRigNote').textContent}})()")
    ok('Amp rigs: saved rigs stay in the list after a reload',len(after['opts'])==3 and any('Crunch Lead' in o for o in after['opts']) and any('Clean' in o for o in after['opts']) and after['sel']=='' and after['load'] and after['del'] and '2 saved' in after['note'],after)
    p10.evaluate("()=>{const s=document.getElementById('ampRig');s.value=[...s.options].find(o=>o.textContent.indexOf('Clean')===0).value;s.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('ampRigDel').click()}")
    p10.wait_for_timeout(120)
    dl=p10.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_ampRigs')||'[]');const s=document.getElementById('ampRig');return {names:v.map(r=>r.name),opts:[...s.options].map(o=>o.textContent),sel:s.value,load:document.getElementById('ampRigLoad').disabled,del:document.getElementById('ampRigDel').disabled,msg:document.getElementById('ampRigMsg').textContent}})()")
    ok('Amp rigs: Delete removes the picked rig and empties the selection',dl['names']==['Crunch Lead'] and not any('Clean' in o for o in dl['opts']) and dl['sel']=='' and dl['load'] and dl['del'] and 'Clean' in dl['msg'],dl)
    p10.click('#tab-learn');p10.wait_for_timeout(150)
    p10.click('#bossRow .bchip[data-g="s4"]');p10.wait_for_timeout(200)
    ok('boss unlock rule: trophy wall still renders on the boss card',p10.evaluate("!!document.querySelector('#bossPortrait .boss-trophy-wall')"))
    p10.evaluate("document.querySelector('#boss [data-a=\"boss-close\"]').click()")
    ok('Amp tab: no JS errors',not e10,e10)
    c10.close()
    # v2.15: Amp live start/stop, mute and tuner conflict with a fake audio input
    bAmp=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    cAmp=bAmp.new_context(viewport={'width':1280,'height':800});cAmp.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    pAmp=cAmp.new_page();eAmp=[];pAmp.on('pageerror',lambda e:eAmp.append(str(e)));pAmp.goto(U);pAmp.wait_for_timeout(1200)
    pAmp.click('#tab-amp');pAmp.wait_for_timeout(200)
    tidle=pAmp.evaluate("__gtdAmp.tune()")
    ok('Amp tuner: shows a dash while the Amp is stopped',tidle['note']=='–' and tidle['cents']=='–' and tidle['stat']=='Amp off',tidle)
    pAmp.click('#ampStart');pAmp.wait_for_timeout(900)
    live=pAmp.evaluate("({on:__gtdAmp.on(),chain:__gtdAmp.chainReady(),tone:__gtdAmp.tone(),stat:document.getElementById('ampStat').textContent,mute:document.getElementById('ampMute').disabled,msg:document.getElementById('ampMsg').textContent,devs:document.getElementById('ampDev').options.length})")
    ok('Amp tab: Start Amp opens the input, builds the shared tone chain and goes live',live['on'] and live['chain'] and live['tone']=='ac' and live['stat']=='Live' and not live['mute'] and 'live' in live['msg'].lower() and live['devs']>=1,live)
    pAmp.click('#ampMute');pAmp.wait_for_timeout(150)
    muted=pAmp.evaluate("({m:__gtdAmp.muted(),stat:document.getElementById('ampStat').textContent,btn:document.getElementById('ampMute').textContent})")
    ok('Amp tab: Mute pauses output and the button changes to Unmute',muted['m'] and muted['stat']=='Paused' and 'Unmute' in muted['btn'],muted)
    pAmp.click('#ampMute');pAmp.wait_for_timeout(150)
    ok('Amp tab: Unmute returns to Live',pAmp.evaluate("!__gtdAmp.muted()&&document.getElementById('ampStat').textContent==='Live'"))
    pAmp.evaluate("""()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};set('ampRev',40);set('ampDlyMix',30);set('ampFb',40);set('ampDly',350)}""")
    pAmp.wait_for_timeout(350)
    fx=pAmp.evaluate("__gtdAmp.fx()")
    ok('Amp effects: reverb and echo nodes follow the sliders while live',fx['in'] and fx['conv'] and abs(fx['rev']-0.4)<0.05 and abs(fx['mix']-0.3)<0.05 and abs(fx['fb']-0.4)<0.05 and abs(fx['dly']-0.35)<0.02,fx)
    pAmp.evaluate("""()=>{const v=document.getElementById('ampClickVol');v.value=60;v.dispatchEvent(new Event('input',{bubbles:true}));const b=document.getElementById('ampClickBpm');b.value=128;b.dispatchEvent(new Event('change',{bubbles:true}))}""")
    pAmp.wait_for_timeout(150)
    pAmp.click('#ampClick');pAmp.wait_for_timeout(450)
    ck=pAmp.evaluate("(()=>{const c=__gtdAmp.click();return {on:c.on,bpm:c.bpm,mb:c.mb,vol:c.vol,btn:document.getElementById('ampClick').textContent,mtog:document.getElementById('mtog').textContent,bpmTxt:document.getElementById('bpm').textContent,clickBpm:document.getElementById('ampClickBpm').value,volTxt:document.getElementById('ampClickVolV').textContent}})()")
    ok('Amp play along: Click starts the metronome at the Amp BPM and uses the click volume',ck['on'] and ck['bpm']==128 and ck['bpmTxt']=='128' and abs(ck['mb']-0.6)<0.001 and ck['vol']==60 and 'Stop' in ck['btn'] and 'Stop' in ck['mtog'] and ck['clickBpm']=='128' and ck['volTxt']=='60%',ck)
    pAmp.click('#ampClick');pAmp.wait_for_timeout(200)
    ck2=pAmp.evaluate("({on:__gtdAmp.click().on,btn:document.getElementById('ampClick').textContent,mtog:document.getElementById('mtog').textContent})")
    ok('Amp play along: Click stops the metronome again',not ck2['on'] and 'Click' in ck2['btn'] and 'Start' in ck2['mtog'],ck2)
    pAmp.set_input_files('#spFile',spw);pAmp.wait_for_timeout(700)
    pAmp.click('#ampSong');pAmp.wait_for_timeout(700)
    sg1=pAmp.evaluate("({paused:document.getElementById('spAudio').paused,stat:document.getElementById('ampSongStat').textContent,btn:document.getElementById('ampSong').textContent})")
    ok('Amp play along: Play song starts the song loaded on the Play tab',not sg1['paused'] and 'playing' in sg1['stat'] and 'gtd_amp_song.wav' in sg1['stat'] and 'Pause' in sg1['btn'],sg1)
    pAmp.click('#ampSong');pAmp.wait_for_timeout(350)
    sg2=pAmp.evaluate("({paused:document.getElementById('spAudio').paused,stat:document.getElementById('ampSongStat').textContent,btn:document.getElementById('ampSong').textContent})")
    ok('Amp play along: Pause song pauses it and the label changes',sg2['paused'] and 'paused' in sg2['stat'] and 'Play song' in sg2['btn'],sg2)
    pAmp.evaluate("document.getElementById('ttog').click()");pAmp.wait_for_timeout(700)
    conf=pAmp.evaluate("({on:__gtdAmp.on(),msg:document.getElementById('ampMsg').textContent,tuner:document.getElementById('ttog').textContent})")
    ok('Amp tab: starting the tuner stops the Amp and says why',not conf['on'] and 'tuner' in conf['msg'].lower() and 'Stop Tuner' in conf['tuner'],conf)
    pAmp.evaluate("document.getElementById('ttog').click()");pAmp.wait_for_timeout(300)
    pAmp.click('#ampStart');pAmp.wait_for_timeout(700)
    pAmp.click('#ampStart');pAmp.wait_for_timeout(300)
    stop=pAmp.evaluate("({on:__gtdAmp.on(),stat:document.getElementById('ampStat').textContent,msg:document.getElementById('ampMsg').textContent,btn:document.getElementById('ampStart').textContent})")
    ok('Amp tab: Stop Amp releases the input and resets the controls',not stop['on'] and stop['stat']=='Stopped' and 'released' in stop['msg'].lower() and 'Start Amp' in stop['btn'],stop)
    ok('Amp tuner: returns to a dash after Stop Amp',pAmp.evaluate("__gtdAmp.tune().note")=='–')
    ok('Amp tab: no JS errors while live',not eAmp,eAmp)
    cAmp.close();bAmp.close()
    # v2.13.12: Amp tuner reads the live input (fake audio file with a steady 110 Hz tone = A2)
    sr=48000;n=sr;tp=os.path.join(tempfile.gettempdir(),'gtd_amp_a2.wav');w=wave.open(tp,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
    w.writeframes(b''.join(struct.pack('<h',int(.5*32767*math.sin(2*math.pi*110*i/sr))) for i in range(n)));w.close()
    bT=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+tp])
    cT=bT.new_context(viewport={'width':1280,'height':800},permissions=['microphone']);cT.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    pT=cT.new_page();eT=[];pT.on('pageerror',lambda e:eT.append(str(e)));pT.goto(U);pT.wait_for_timeout(1200)
    pT.click('#tab-amp');pT.wait_for_timeout(200);pT.click('#ampStart');pT.wait_for_timeout(2500)
    tu=pT.evaluate("__gtdAmp.tune()")
    ok('Amp tuner: while the Amp is live it names the note and shows cents and the closest string',tu['note']=='A2' and abs(tu['hz']-110)<2 and ('tune' in tu['stat'].lower()) and 'String 5' in tu['str'] and 'A2' in tu['str'],tu)
    ok('Amp tuner: no JS errors with the Amp live',not eT,eT)
    cT.close();bT.close()

@group('p11', 'MusicXML import')
def group_p11(p, b):
    # v2.16.0: MusicXML import (.xml, .musicxml, .mxl)
    c11=b.new_context(viewport={'width':1280,'height':800});c11.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    p11=c11.new_page();e11=[];p11.on('pageerror',lambda e:e11.append(str(e)));p11.goto(U);p11.wait_for_timeout(1200)
    p11.click('#tab-play');p11.wait_for_timeout(200);p11.click('#tabEdit');p11.wait_for_timeout(200)
    ok('MusicXML: Custom tab has Import MusicXML for .xml, .musicxml and .mxl and keeps Import file',p11.locator('#tabImportXml').is_visible() and p11.locator('#tabImportXmlFile').count()==1 and all(x in (p11.locator('#tabImportXmlFile').get_attribute('accept') or '') for x in ['.xml','.musicxml','.mxl']) and p11.locator('#tabImport').count()==1)
    XML_DD='''<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0"><work><work-title>Smoke MusicXML Song</work-title></work>
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part><score-part id="P2"><part-name>Guitar</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>4</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>16</duration><voice>1</voice><type>whole</type></note></measure></part>
<part id="P2"><measure number="1"><attributes><divisions>4</divisions><key><fifths>0</fifths><mode>major</mode></key><time><beats>4</beats><beat-type>4</beat-type></time><staff-details number="1"><staff-lines>6</staff-lines>
<staff-tuning line="1"><tuning-step>D</tuning-step><tuning-octave>2</tuning-octave></staff-tuning>
<staff-tuning line="2"><tuning-step>A</tuning-step><tuning-octave>2</tuning-octave></staff-tuning>
<staff-tuning line="3"><tuning-step>D</tuning-step><tuning-octave>3</tuning-octave></staff-tuning>
<staff-tuning line="4"><tuning-step>G</tuning-step><tuning-octave>3</tuning-octave></staff-tuning>
<staff-tuning line="5"><tuning-step>B</tuning-step><tuning-octave>3</tuning-octave></staff-tuning>
<staff-tuning line="6"><tuning-step>E</tuning-step><tuning-octave>4</tuning-octave></staff-tuning>
</staff-details></attributes>
<note><pitch><step>D</step><octave>2</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><technical><string>6</string><fret>0</fret></technical></note>
<note><rest/><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff></note>
<note><pitch><step>B</step><octave>2</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><technical><string>5</string><fret>2</fret></technical></note>
<note><chord/><pitch><step>E</step><octave>3</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><technical><string>4</string><fret>2</fret></technical></note>
<note><pitch><step>D</step><octave>2</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><technical><string>6</string><fret>0</fret></technical></note>
<barline location="right"><repeat direction="backward" times="2"/></barline></measure>
<measure number="2"><note><pitch><step>G</step><octave>3</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><tie type="start"/><technical><string>2</string><fret>1</fret></technical></note>
<note><pitch><step>G</step><octave>3</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><tie type="stop"/><technical><string>2</string><fret>1</fret></technical></note>
<note><pitch><step>B</step><octave>2</octave></pitch><duration>2</duration><voice>1</voice><type>eighth</type><staff>1</staff><notations><technical><string>5</string><fret>2</fret><hammer-on type="start" number="1">H</hammer-on></technical><legato type="start" number="1"/></notations></note>
<note><pitch><step>C</step><octave>3</octave></pitch><duration>2</duration><voice>1</voice><type>eighth</type><staff>1</staff><notations><technical><string>5</string><fret>4</fret></technical></notations></note>
<note><rest/><duration>8</duration><voice>1</voice><type>half</type><staff>1</staff></note>
</measure></part></score-partwise>'''
    XML_STD='''<?xml version="1.0"?>
<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Guitar</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
<note><pitch><step>E</step><octave>2</octave></pitch><duration>2</duration><voice>1</voice><type>half</type></note>
<note><pitch><step>A</step><octave>2</octave></pitch><duration>2</duration><voice>1</voice><type>half</type></note>
<backup><duration>4</duration></backup>
<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>2</voice><type>whole</type><staff>1</staff></note>
</measure></part></score-partwise>'''
    std=p11.evaluate("""(txt)=>{const r=__gtdMusicXML.parse(txt,'std.xml');const ev=__gtdTab.parse(r.tab,r.opts);return {tuning:r.tuning,label:r.label,title:r.title,cols:ev.cols,ev:ev.map(e=>[+e.col,e.notes.map(n=>[n.s,n.f,n.m])])}}""",XML_STD)
    ok('MusicXML tuning: standard E A D G B e is used without staff-tuning',std['tuning']==[64,59,55,50,45,40] and 'Standard' in std['label'] and std['ev']==[[0,[[5,0,40]]],[12,[[4,0,45]]]],std)
    ok('MusicXML voices: the main voice is chosen when a measure has several voices',len(std['ev'])==2 and all(n[2]!=72 for c,ns in std['ev'] for n in ns),std)
    xp=os.path.join(tempfile.gettempdir(),'gtd_smoke_musicxml.musicxml');open(xp,'w',encoding='utf-8').write(XML_DD)
    p11.set_input_files('#tabImportXmlFile',xp);p11.wait_for_timeout(1000)
    imp=p11.evaluate("""()=>{const t=__gtdTab.TAB.cur,ev=__gtdTab.TAB.events;const l=JSON.parse(localStorage.getItem('guitared_customTabs')||'[]'),c=l[l.length-1];
      return {cur:t&&t.t,tags:t&&t.tags,opts:t&&t.opts,evs:ev.map(e=>[+e.col,e.notes.map(n=>[n.s,n.f,n.m,n.art||null])]),cols:ev.cols,
        saved:c&&{t:c.t,opts:c.opts,skel:c.skel,tags:c.tags},msg:document.getElementById('tabImportMsg').textContent,
        skelOn:!document.getElementById('tabSkel').hidden,skel:document.getElementById('tabSkel').innerText,pre:document.getElementById('tabPre').textContent,
        model:__gtdFloat.model().bars.map(b=>({f:b.from,t:b.to,lf:b.locFrom,lt:b.locTo}))}}""")
    evd={int(c):ns for c,ns in imp['evs']}
    ok('MusicXML: .musicxml import picks the guitar part and names the tab from work title + part name',imp['cur']=='Smoke MusicXML Song — Guitar' and 'Guitar' in imp['msg'] and 'best of 2 parts' in imp['msg'] and 'Drop D' in imp['msg'],imp['msg'])
    ok('MusicXML: imported tab is saved as a custom tab with its tuning and skeleton',bool(imp['saved']) and 'custom' in imp['tags'] and 'musicxml' in imp['tags'] and imp['opts'].get('fit') is True and imp['opts'].get('tuning')==[64,59,55,50,45,38] and imp['saved']['t']=='Smoke MusicXML Song — Guitar' and imp['saved']['opts']['tuning']==[64,59,55,50,45,38] and imp['saved']['skel']['concept'].startswith('Imported MusicXML'),imp.get('saved'))
    ok('MusicXML tuning: drop D changes the low string pitch used by playback',evd[0][0]==[5,0,38,None] and imp['opts'].get('tuning')==[64,59,55,50,45,38],evd.get(0))
    ok('MusicXML: rests, bars, chords and repeats line up on fitted playback columns',imp['cols']==72 and [int(c) for c,ns in imp['evs']]==[0,12,18,24,36,42,48,60,63] and 6 not in evd and sorted(n[0] for n in evd[12])==[3,4] and all(n[1]==2 for n in evd[12]),imp['evs'])
    ok('MusicXML: a tie is not played twice and the hammer-on is kept',sum(1 for ns in evd.values() for n in ns if n[0]==1 and n[1]==1)==1 and evd[60][0][0:3]==[4,2,47] and evd[60][0][3]=='h' and evd[63][0][0:3]==[4,4,49] and evd[63][0][3] is None,imp['evs'])
    ok('MusicXML: skeleton hint line and tuned tab text show in the tab view',imp['skelOn'] and 'Imported MusicXML' in imp['skel'] and 'Drop D' in imp['skel'] and 'C major' in imp['skel'] and 'D|0' in imp['pre'] and '2h' in imp['pre'],imp['skel'])
    ok('MusicXML: floating model has fitted bar columns for the imported bars',[b['f'] for b in imp['model']]==[0,24,48] and [b['t'] for b in imp['model']]==[24,48,72],imp['model'])
    p11.click('#tabPlay');p11.wait_for_timeout(350)
    ok('MusicXML: imported tab plays in the tab view',p11.evaluate("__gtdTab.TAB.on&&__gtdFloat.model().bars.length===3"))
    p11.click('#tabPlay');p11.wait_for_timeout(150)
    p11.click('#tabFloat');p11.wait_for_timeout(700)
    fp11=[x for x in c11.pages if x!=p11][-1] if len(c11.pages)>1 else None
    if fp11:
        fi11=fp11.evaluate("""()=>({title:document.getElementById('gtdfTitle').textContent,skelOn:!document.getElementById('gtdfSkel').hidden,skel:document.getElementById('gtdfSkel').innerText,bars:document.querySelectorAll('.gtdf-bar').length,now:document.querySelectorAll('.gtdf-bar.now').length,tab:document.getElementById('gtdfTab').innerText})""")
        ok('MusicXML: floating window shows the imported tab bars, highlight and skeleton hint',fi11['title']=='Smoke MusicXML Song — Guitar' and fi11['bars']==18 and fi11['skelOn'] and 'Imported MusicXML' in fi11['skel'] and 'Drop D' in fi11['skel'] and 'D|' in fi11['tab'] and fi11['now']==6,fi11)
        p11.evaluate("__gtdFloat.close()");p11.wait_for_timeout(250)
    else:
        ok('MusicXML: floating window (no second page opened; fitted model checked)',p11.evaluate("__gtdFloat.model().bars.length===3"))
    p11.reload();p11.wait_for_timeout(1300);p11.click('#tab-play');p11.wait_for_timeout(200)
    ok('MusicXML: imported tab stays as a custom tab between visits',p11.evaluate("(()=>{const m=__gtdTab.all().find(t=>t.custom&&t.t==='Smoke MusicXML Song — Guitar');return !!m&&m.opts&&m.opts.fit===true&&Array.isArray(m.opts.tuning)&&m.opts.tuning[5]===38&&m.tags.includes('musicxml')&&m.skel&&m.tab.includes('D|')})()"))
    p11.click('#tabEdit');p11.wait_for_timeout(200)
    zb=io.BytesIO()
    with zipfile.ZipFile(zb,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('META-INF/container.xml','<?xml version="1.0" encoding="UTF-8"?><container><rootfiles><rootfile full-path="score.musicxml" media-type="application/vnd.recordare.musicxml+xml"/></rootfiles></container>')
        z.writestr('score.musicxml',XML_DD.replace('Smoke MusicXML Song','MXL Smoke Song'))
    mxl_bytes=zb.getvalue()
    p11.set_input_files('#tabImportXmlFile',{'name':'smoke-song.mxl','mimeType':'application/zip','buffer':mxl_bytes});p11.wait_for_timeout(1100)
    mxl=p11.evaluate("(()=>{const l=JSON.parse(localStorage.getItem('guitared_customTabs')||'[]');return {title:document.getElementById('tabTitle').textContent,msg:document.getElementById('tabImportMsg').textContent,n:l.length,last:l[l.length-1]&&l[l.length-1].t}})()")
    ok('MusicXML: .mxl zip imports through META-INF/container.xml and DecompressionStream',mxl['title']=='MXL Smoke Song — Guitar' and 'best of 2 parts' in mxl['msg'] and 'Drop D' in mxl['msg'] and mxl['n']==2 and mxl['last']=='MXL Smoke Song — Guitar',mxl)
    p11.set_input_files('#tabImportXmlFile',{'name':'bad.xml','mimeType':'text/xml','buffer':b'<html><body>Hello</body></html>'});p11.wait_for_timeout(500)
    bad1=p11.evaluate("({msg:document.getElementById('tabImportMsg').textContent,n:JSON.parse(localStorage.getItem('guitared_customTabs')||'[]').length})")
    ok('MusicXML: a non-MusicXML file shows one plain message and saves nothing','not MusicXML' in bad1['msg'] and bad1['n']==2,bad1)
    p11.set_input_files('#tabImportXmlFile',{'name':'piano.xml','mimeType':'text/xml','buffer':b'<score-partwise><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure></part></score-partwise>'});p11.wait_for_timeout(500)
    bad2=p11.evaluate("({msg:document.getElementById('tabImportMsg').textContent,n:JSON.parse(localStorage.getItem('guitared_customTabs')||'[]').length})")
    ok('MusicXML: a file with no guitar part shows one plain message',('No guitar part' in bad2['msg']) and bad2['n']==2,bad2)
    bf=p11.evaluate("(txt)=>{try{__gtdMusicXML.parse(txt,'badfret.xml');return ''}catch(e){return String(e.message||e)}}",XML_DD.replace('<fret>0</fret>','<fret>25</fret>',1))
    ok('MusicXML: a fret above 24 shows one plain message',('fret 25' in bf) and ('24' in bf),bf)
    XML_SEVEN='''<score-partwise><part-list><score-part id="P1"><part-name>Guitar</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staff-details number="1"><staff-lines>7</staff-lines><staff-tuning line="1"><tuning-step>E</tuning-step><tuning-octave>2</tuning-octave></staff-tuning></staff-details></attributes><note><pitch><step>E</step><octave>2</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type><technical><string>2</string><fret>0</fret></technical></note></measure></part></score-partwise>'''
    bs=p11.evaluate("(txt)=>{try{__gtdMusicXML.parse(txt,'seven.xml');return ''}catch(e){return String(e.message||e)}}",XML_SEVEN)
    ok('MusicXML: more than 6 strings shows one plain message','more than 6 strings' in bs,bs)
    tp=os.path.join(tempfile.gettempdir(),'gtd_smoke_tab.txt');open(tp,'w',encoding='utf-8').write('Am G\ne|--0--|\nB|--1--|\nG|--2--|\nD|--2--|\nA|--0--|\nE|-----|\n')
    p11.set_input_files('#tabImportFile',tp);p11.wait_for_timeout(500)
    tv=p11.locator('#tabEditor').input_value()
    ok('MusicXML: the existing text tab importer still works after the new button',tv.count('\n')==5 and 'e|' in tv and '0' in tv and p11.locator('#tabImportMsg').inner_text()=='',tv)
    c12=b.new_context(viewport={'width':1280,'height':800});c12.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    p12=c12.new_page();e12=[];p12.on('pageerror',lambda e:e12.append(str(e)));p12.goto(U);p12.wait_for_timeout(1200)
    p12.click('#tab-play');p12.wait_for_timeout(200);p12.click('#tabEdit');p12.wait_for_timeout(200)
    p12.evaluate("()=>{try{Object.defineProperty(window,'DecompressionStream',{value:undefined,configurable:true})}catch(e){window.DecompressionStream=undefined}}")
    p12.set_input_files('#tabImportXmlFile',{'name':'no-ds.mxl','mimeType':'application/zip','buffer':mxl_bytes});p12.wait_for_timeout(700)
    nd=p12.evaluate("({msg:document.getElementById('tabImportMsg').textContent,n:JSON.parse(localStorage.getItem('guitared_customTabs')||'[]').length})")
    ok('MusicXML: .mxl without DecompressionStream asks for an uncompressed .xml file',('DecompressionStream' in nd['msg']) and 'uncompressed' in nd['msg'] and '.xml' in nd['msg'] and nd['n']==0,nd)
    ok('MusicXML: no JS errors (xml, mxl, bad files, missing DecompressionStream)',not e11 and not e12,e11+e12)
    c12.close();c11.close()

@group('p13', 'chord sheet reader, auto-scroll and shortcuts')
def group_p13(p, b):
    # v2.13.4: chord sheet reader (v2.13.5: inline chords and time signatures)
    c13=b.new_context(viewport={'width':1100,'height':850});c13.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));localStorage.setItem('guitared_fwon','false');")
    p13=c13.new_page();e13=[];p13.on('pageerror',lambda e:e13.append(str(e)));p13.goto(U);p13.wait_for_timeout(1200)
    ok('Chords: new Chords tab has a text box and Show chord sheet button',p13.locator('#tab-chords').is_visible() and p13.locator('#chords').is_hidden() and p13.locator('#csInput').count()==1 and p13.locator('#csShow').count()==1 and p13.locator('#csSave').count()==1)
    p13.click('#tab-chords');p13.wait_for_timeout(250)
    ok('Chords: Chords panel is shown with saved picker, transpose buttons and empty view',p13.locator('#chords').is_visible() and p13.locator('#csShow').is_visible() and p13.locator('#csSaved').is_visible() and p13.locator('#csDelete').is_disabled() and p13.locator('#csPlus').inner_text()=='+1' and p13.locator('#csMinus').inner_text()=='−1' and p13.locator('#csOrig').inner_text()=='Original')
    SHEET = """Title: Smoke Chords
Artist: Tester
Capo: 2
Tuning: Standard

[Verse]
G        Cadd9   Am   Dm7
Today is gonna be the day
G/B   Csus4     F#m Bb
Under the bridge at night

Chorus
G  C  Am  F

Bridge
G  Cxyz  Am"""
    p13.fill('#csInput',SHEET);p13.click('#csShow');p13.wait_for_timeout(300)
    view=p13.evaluate("""()=>{const t=s=>s.split(String.fromCharCode(160)).join(' ');return {
      title:document.getElementById('csTitle').textContent,meta:document.getElementById('csMeta').textContent,stat:document.getElementById('csShift').textContent,msg:document.getElementById('csMsg').textContent,
      secs:[...document.querySelectorAll('.cs-sec')].map(x=>x.textContent),blocks:document.querySelectorAll('.cs-block').length,
      lines:[...document.querySelectorAll('.cs-lyricline')].map(l=>[...l.querySelectorAll('.cs-chunk')].map(c=>[t(c.querySelector('.cs-chordslot').textContent),t(c.querySelector('.cs-ly').textContent)])),
      bold:[...document.querySelectorAll('.cs-lyricline .cs-chord')].map(x=>x.textContent), chWeight:getComputedStyle(document.querySelector('.cs-lyricline .cs-chord')).fontWeight,
      strums:[...document.querySelectorAll('.cs-strumrow')].map(r=>[...r.querySelectorAll('.cs-strum')].map(x=>[x.querySelector('.cs-bigchord').textContent,x.querySelectorAll('.cs-beats i').length,[...x.querySelectorAll('.cs-beats u')].map(u=>u.textContent).join('')])),
      bigFont:parseFloat(getComputedStyle(document.querySelector('.cs-bigchord')).fontSize), saved:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').map(s=>s.title), opts:[...document.getElementById('csSaved').options].map(o=>o.textContent), del:document.getElementById('csDelete').disabled}}""")
    ok('Chords: Title, Artist, Capo and Tuning metadata show plainly and title names the sheet',view['title']=='Smoke Chords' and 'Tester' in view['meta'] and 'Capo: 2' in view['meta'] and 'Tuning: Standard' in view['meta'] and view['stat'].startswith('Original'),view['meta'])
    ok('Chords: chords over lyrics line up over the right word or syllable',view['lines'][0]==[['G','Today '],['','is '],['Cadd9','gonna '],['','be '],['Am','the '],['Dm7','day']] and view['lines'][1]==[['G/B','Under '],['Csus4','the '],['','bridge '],['F#m','at '],['Bb','night']],view['lines'])
    ok('Chords: chord names are bold in the lyric chord slot',view['chWeight'] in ('700','800','900') and view['bold'][:4]==['G','Cadd9','Am','Dm7'],view['bold'])
    ok('Chords: section markers and plain headings become headings in order',view['secs']==['Verse','Chorus','Bridge'] and view['blocks']==3,view['secs'])
    ok('Chords: chord-only lines become strum blocks with a large chord name and 4 clear beats',len(view['strums'])==2 and [x[0] for x in view['strums'][0]]==['G','C','Am','F'] and [x[0] for x in view['strums'][1]]==['G','Cxyz','Am'] and all(x[1]==4 and x[2]=='1234' for r in view['strums'] for x in r) and view['bigFont']>=20,view['strums'])
    ok('Chords: odd chord names show as plain text alongside normal chords',p13.locator('.cs-strumrow .cs-odd').count()==1 and p13.locator('.cs-strumrow .cs-odd').inner_text()=='Cxyz')
    dg=p13.evaluate("""()=>{const d=document.getElementById('csDiagrams');if(!d)return null;const boxes=[...d.querySelectorAll('.cs-diagram')];return {names:boxes.map(x=>x.dataset.chord),svgs:d.querySelectorAll('svg.cs-dgsvg').length,dots:boxes.map(x=>x.querySelectorAll('.dg-dot').length),label:d.querySelector('.cs-dglabel').textContent,odd:boxes.some(x=>x.dataset.chord==='Cxyz'),aria:d.querySelector('svg').getAttribute('aria-label')}}""")
    ok('Chords: chord shapes strip shows one fingering diagram for each chord in the sheet',dg is not None and dg['names']==['G','Cadd9','Am','Dm7','G/B','Csus4','F#m','Bb','C','F'] and dg['svgs']==10 and all(n>0 for n in dg['dots']) and not dg['odd'] and dg['label']=='Chord shapes' and dg['aria']=='G chord shape',dg)
    sh=p13.evaluate("""()=>{const g=n=>__gtdChords.shape(n);return {C:g('C'),Fsm:g('F#m'),Bb:g('Bb'),Cadd9:g('Cadd9'),Csus4:g('Csus4'),Dm7:g('Dm7'),odd:g('Cxyz'),ninth:g('Cmaj9')}}""")
    ok('Chords: common chords use open shapes and other roots use a barre shape with its start fret',sh['C']['frets']==[-1,3,2,0,1,0] and sh['C']['start']==1 and sh['C']['barre'] is None and sh['Fsm']['frets']==[2,4,4,2,2,2] and sh['Fsm']['start']==2 and sh['Fsm']['barre']=={'from':0,'to':5,'fret':2} and sh['Bb']['frets']==[-1,1,3,3,3,1] and sh['Bb']['barre']=={'from':1,'to':5,'fret':1} and sh['Cadd9']['frets']==[-1,3,2,0,3,3] and sh['Csus4']['frets']==[-1,3,3,0,1,1] and sh['Dm7']['frets']==[-1,-1,0,2,1,1] and sh['odd'] is None and sh['ninth'] is None,sh)
    p13.set_viewport_size({'width':390,'height':844});p13.wait_for_timeout(150)
    fit=p13.evaluate("()=>{const v=document.getElementById('csView');return {vw:v.clientWidth,sw:v.scrollWidth,lw:[...document.querySelectorAll('.cs-lyricline')].every(l=>l.scrollWidth<=l.clientWidth+2),rw:[...document.querySelectorAll('.cs-strumrow')].every(r=>r.scrollWidth<=r.clientWidth+2)}}")
    ok('Chords: layout fits and wraps in a small window',fit['sw']<=fit['vw']+2 and fit['lw'] and fit['rw'],fit)
    p13.set_viewport_size({'width':1100,'height':850});p13.wait_for_timeout(100)
    p13.click('#csPlus');p13.wait_for_timeout(150)
    tr=p13.evaluate("()=>({stat:document.getElementById('csShift').textContent,bold:[...document.querySelectorAll('.cs-lyricline .cs-chord')].map(x=>x.textContent),big:[...document.querySelectorAll('.cs-bigchord')].map(x=>x.textContent),odd:[...document.querySelectorAll('.cs-odd')].map(x=>x.textContent),dg:[...document.querySelectorAll('#csDiagrams .cs-diagram')].map(x=>x.dataset.chord)})")
    ok('Chords: +1 transposes every chord with sharps and shows new key and capo note',tr['stat'].startswith('Transposed +1') and 'New key: G#' in tr['stat'] and 'Capo note: 2 → 3' in tr['stat'] and tr['bold']==['G#','C#add9','A#m','D#m7','G#/C','C#sus4','Gm','B'] and tr['big']==['G#','C#','A#m','F#','G#','Cxyz','A#m'],tr)
    ok('Chords: chord shapes follow transposition and keep one diagram per chord',tr['dg']==['G#','C#add9','A#m','D#m7','G#/C','C#sus4','Gm','B','C#','F#'],tr['dg'])
    ok('Chords: odd chord names stay unchanged when transposing',tr['odd']==['Cxyz'],tr['odd'])
    p13.click('#csOrig');p13.wait_for_timeout(100)
    ok('Chords: Original returns every chord and the status to the original',p13.evaluate("()=>document.getElementById('csShift').textContent.startsWith('Original')&&[...document.querySelectorAll('.cs-lyricline .cs-chord')].map(x=>x.textContent).join(',')==='G,Cadd9,Am,Dm7,G/B,Csus4,F#m,Bb'&&[...document.querySelectorAll('.cs-bigchord')].map(x=>x.textContent).join(',')==='G,C,Am,F,G,Cxyz,Am'"))
    p13.click('#csMinus');p13.wait_for_timeout(120)
    mi=p13.evaluate("()=>({stat:document.getElementById('csShift').textContent,first:[...document.querySelectorAll('.cs-lyricline .cs-chord')].map(x=>x.textContent)})")
    ok('Chords: −1 transposes down with sharps and shows the new key',mi['stat'].startswith('Transposed -1') and 'New key: F#' in mi['stat'] and mi['first']==['F#','Badd9','G#m','C#m7','F#/A#','Bsus4','Fm','A'],mi)
    p13.click('#csOrig');p13.wait_for_timeout(80)
    ok('Chords: showing a sheet saves it to localStorage and the saved picker',view['saved']==['Smoke Chords'] and view['opts']==['— pick a saved sheet —','Smoke Chords'] and not view['del'],view['saved'])
    FLAT="""Title: Flat Song
Capo: 1
Key: Bb

[Verse]
| Bb | Eb | F | Gm |"""
    p13.fill('#csInput',FLAT);p13.click('#csSave');p13.wait_for_timeout(250)
    fl=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,big:[...document.querySelectorAll('.cs-bigchord')].map(x=>x.textContent),saved:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').map(s=>s.title),opts:[...document.getElementById('csSaved').options].map(o=>o.textContent)})")
    ok('Chords: Save also saves a chord sheet with a flat style and strips bar marks from chord-only lines',fl['title']=='Flat Song' and fl['big']==['Bb','Eb','F','Gm'] and fl['saved']==['Flat Song','Smoke Chords'] and 'Flat Song' in fl['opts'],fl)
    p13.click('#csPlus');p13.wait_for_timeout(120)
    fl1=p13.evaluate("()=>({stat:document.getElementById('csShift').textContent,big:[...document.querySelectorAll('.cs-bigchord')].map(x=>x.textContent),other:__gtdChords.transposeChord('Bb',1,'flat')+' '+__gtdChords.transposeChord('F',1,'flat')+' '+__gtdChords.transposeChord('Gm',1,'flat')})")
    ok('Chords: a flat sheet transposes with flats kept consistent',fl1['big']==['B','E','Gb','Abm'] and fl1['other']=='B Gb Abm' and 'New key: B' in fl1['stat'] and 'Capo note: 1 → 2' in fl1['stat'],fl1)
    p13.select_option('#csSaved',label='Smoke Chords');p13.wait_for_timeout(200)
    pk=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,val:document.getElementById('csInput').value,stat:document.getElementById('csShift').textContent,sel:document.getElementById('csSaved').value,del:document.getElementById('csDelete').disabled})")
    ok('Chords: picking a saved sheet loads its text and original chords',pk['title']=='Smoke Chords' and pk['val'].startswith('Title: Smoke Chords') and pk['stat'].startswith('Original') and pk['sel']!='' and not pk['del'],pk['title'])
    p13.select_option('#csSaved',label='Flat Song');p13.wait_for_timeout(150)
    p13.click('#csDelete');p13.wait_for_timeout(180)
    dl=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,saved:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').map(s=>s.title),opts:[...document.getElementById('csSaved').options].map(o=>o.textContent),val:document.getElementById('csInput').value,disabled:document.getElementById('csDelete').disabled})")
    ok('Chords: Delete removes the picked sheet and clears the view',dl['title']=='No chord sheet yet' and dl['saved']==['Smoke Chords'] and dl['opts']==['— pick a saved sheet —','Smoke Chords'] and dl['val']=='' and dl['disabled'],dl)
    p13.select_option('#csSaved',label='Smoke Chords');p13.wait_for_timeout(150)
    p13.reload();p13.wait_for_timeout(1100);p13.click('#tab-chords');p13.wait_for_timeout(250)
    rl=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,opts:[...document.getElementById('csSaved').options].map(o=>o.textContent),sel:document.getElementById('csSaved').value,strums:document.querySelectorAll('.cs-strum').length})")
    ok('Chords: saved chord sheets stay between visits and reload the last sheet',rl['title']=='Smoke Chords' and rl['opts']==['— pick a saved sheet —','Smoke Chords'] and rl['sel']!='' and rl['strums']==7,rl)
    p13.fill('#csInput','   ');p13.click('#csShow');p13.wait_for_timeout(120)
    bad=p13.evaluate("()=>({msg:document.getElementById('csMsg').textContent,title:document.getElementById('csTitle').textContent,n:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').length,out:document.getElementById('csOut').innerText})")
    ok('Chords: empty input shows one plain message and saves nothing',('Paste a chord sheet first' in bad['msg']) and bad['title']=='No chord sheet yet' and bad['n']==1 and 'Paste a chord sheet' in bad['out'],bad)
    p13.fill('#csInput','!!! ???\njust junk');p13.click('#csShow');p13.wait_for_timeout(120)
    bad2=p13.evaluate("()=>({msg:document.getElementById('csMsg').textContent,n:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').length})")
    ok('Chords: bad input with no readable content shows a message and saves nothing',('No chord sheet content found' in bad2['msg']) and bad2['n']==1,bad2)
    un=p13.evaluate("(txt)=>{const p=__gtdChords.parse(txt);return {t:p.title,a:p.artist,c:p.capo}}",chr(10).join(['Wonderwall','Oasis','Capo: 2','','[Verse]','G        C','Hello world']))
    ok('Chords: an unlabelled first header line becomes the sheet name and the next line the artist',un['t']=='Wonderwall' and un['a']=='Oasis' and un['c']=='2',un)
    hx=p13.evaluate("""()=>{window.__csPwn=0;const t=['Title: <img src=x onerror=window.__csPwn=1>','','[Verse]','G        C','<img src=x onerror=window.__csPwn=1> hello'].join(String.fromCharCode(10));__gtdChords.show(t,false);return {imgs:document.querySelectorAll('#csOut img').length,pwn:window.__csPwn||0,text:document.getElementById('csOut').innerText.split(String.fromCharCode(160)).join(' '),title:document.getElementById('csTitle').textContent}}""")
    ok('Chords: hostile HTML in chord sheets is shown as plain text',hx['imgs']==0 and hx['pwn']==0 and '<img src=x' in hx['title'] and '<img' in hx['text'] and 'onerror=window.__csPwn=1>' in hx['text'],hx)
    INLINE=chr(10).join(['Title: Inline Song','Time: 3/4','','[Verse]','[G]Hello [Em]world','[C]Sing [D]along','','[C]  [G]  [Am]  [F]'])
    p13.evaluate("(t)=>__gtdChords.show(t,true)",INLINE);p13.wait_for_timeout(250)
    inl=p13.evaluate("""()=>{const t=s=>s.split(String.fromCharCode(160)).join(' ');const rec=JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').find(s=>s.title==='Inline Song')||{};return {
      secs:[...document.querySelectorAll('.cs-sec')].map(x=>x.textContent),
      lines:[...document.querySelectorAll('.cs-lyricline')].map(l=>[...l.querySelectorAll('.cs-chunk')].map(c=>[t(c.querySelector('.cs-chordslot').textContent),t(c.querySelector('.cs-ly').textContent)])),
      beats:[...document.querySelectorAll('.cs-beats')].map(b=>[b.querySelectorAll('i').length,[...b.querySelectorAll('u')].map(u=>u.textContent).join('')]),
      noBrackets:(document.getElementById('csOut').innerText||'').indexOf('[')<0,
      time:rec.time, meta:document.getElementById('csMeta').textContent, saved:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').map(s=>s.title)}}""")
    ok('Chords: inline [G] chords are removed from the lyric and sit over the next word',inl['lines']==[[['G','Hello '],['Em','world']],[['C','Sing '],['D','along']]] and inl['noBrackets'],inl['lines'])
    ok('Chords: [Verse] stays a section heading with inline chords',inl['secs']==['Verse'],inl['secs'])
    ok('Chords: Time: 3/4 gives 3 beats (1 2 3) in strum bars and saves the time signature',inl['beats']==[[3,'123'],[3,'123'],[3,'123'],[3,'123']] and inl['time']=='3/4' and 'Time: 3/4' in inl['meta'] and inl['saved'][0]=='Inline Song',inl)
    SIX=chr(10).join(['Title: Six Eight','Time Signature: 6/8','','[Verse]','G  C  Am  F'])
    p13.evaluate("(t)=>__gtdChords.show(t,true)",SIX);p13.wait_for_timeout(250)
    six=p13.evaluate("""()=>{const rec=JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').find(s=>s.title==='Six Eight')||{};return {beats:[...document.querySelectorAll('.cs-beats')].map(b=>[b.querySelectorAll('i').length,[...b.querySelectorAll('u')].map(u=>u.textContent).join('')]),time:rec.time,meta:document.getElementById('csMeta').textContent,title:document.getElementById('csTitle').textContent}}""")
    ok('Chords: Time Signature: 6/8 gives 6 beats (1 2 3 4 5 6) in strum bars and saves 6/8',len(six['beats'])==4 and all(b==[6,'123456'] for b in six['beats']) and six['time']=='6/8' and 'Time: 6/8' in six['meta'],six)
    ts=p13.evaluate("""()=>{const g=(a)=>__gtdChords.parse(a.join(String.fromCharCode(10))).time;return [g(['Title: A','Time: 3/4','','[Verse]','G C']),g(['Meter: 6/8','','[Verse]','G C']),g(['3/4','','[Verse]','G C']),g(['6/8','','[Verse]','G C']),g(['Title: A','','[Verse]','G C']),g(['Time: 9/9','','[Verse]','G C'])]}""")
    ok('Chords: time signature is read from Time, Meter, a bare 3/4 or 6/8 line, and defaults to 4/4',ts==['3/4','6/8','3/4','6/8','4/4','4/4'],ts)
    p13.reload();p13.wait_for_timeout(1100);p13.click('#tab-chords');p13.wait_for_timeout(250)
    rl6=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,beats:[...document.querySelectorAll('.cs-beats')].map(b=>b.querySelectorAll('i').length),sel:document.getElementById('csSaved').value,time:(JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').find(s=>s.title==='Six Eight')||{}).time})")
    ok('Chords: saved 6/8 time signature and 6-beat bars stay after reload',rl6['title']=='Six Eight' and rl6['beats']==[6,6,6,6] and rl6['time']=='6/8' and rl6['sel']!='',rl6)
    p13.select_option('#csSaved',label='Inline Song');p13.wait_for_timeout(200)
    rl3=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,beats:[...document.querySelectorAll('.cs-beats')].map(b=>b.querySelectorAll('i').length),nums:[...document.querySelectorAll('.cs-beats')].map(b=>[...b.querySelectorAll('u')].map(u=>u.textContent).join('')),time:(JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').find(s=>s.title==='Inline Song')||{}).time})")
    ok('Chords: saved 3/4 time signature and 3-beat bars stay after reload',rl3['title']=='Inline Song' and rl3['beats']==[3,3,3,3] and rl3['nums']==['123','123','123','123'] and rl3['time']=='3/4',rl3)
    # v2.13.6: chord sheet auto-scroll
    LONG=chr(10).join(['Title: Long Song','','[Verse]']+[s for i in range(1,61) for s in ('G        C        Am       F','Line %d under the chords'%i)])
    p13.set_viewport_size({'width':1100,'height':520});p13.wait_for_timeout(120)
    p13.evaluate("(t)=>__gtdChords.show(t,false)",LONG);p13.wait_for_timeout(200)
    au=p13.evaluate("()=>({btn:document.getElementById('csAuto').textContent.trim(),speeds:[...document.querySelectorAll('#csAutoSpeed option')].map(o=>o.value),selected:document.getElementById('csAutoSpeed').value,note:document.getElementById('csAutoNote').textContent,visible:document.getElementById('csAuto').offsetParent!==null})")
    ok('Chords: auto-scroll has a Start/Stop button with Slow, Medium and Fast speeds',au['visible'] and au['speeds']==['slow','medium','fast'] and au['selected']=='medium' and 'Start' in au['btn'] and 'off' in au['note'].lower(),au)
    p13.evaluate("()=>window.scrollTo({top:0,left:0,behavior:'instant'})");p13.locator('#csAuto').scroll_into_view_if_needed();p13.wait_for_timeout(150)
    y0=p13.evaluate("()=>window.scrollY")
    p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(900)
    r1=p13.evaluate("(y0)=>({d:window.scrollY-y0,y:window.scrollY,on:__gtdChords.auto().on,btn:document.getElementById('csAuto').textContent.trim(),note:document.getElementById('csAutoNote').textContent})",y0)
    ok('Chords: Start auto-scroll scrolls the sheet and the button becomes Stop',r1['on'] and 8<=r1['d']<=60 and 'Stop' in r1['btn'] and 'Scrolling' in r1['note'],r1)
    p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(150)
    s1=p13.evaluate("()=>({y:window.scrollY,on:__gtdChords.auto().on,btn:document.getElementById('csAuto').textContent.trim(),note:document.getElementById('csAutoNote').textContent})")
    p13.wait_for_timeout(450)
    s2=p13.evaluate("()=>window.scrollY")
    ok('Chords: Stop auto-scroll stops the scrolling and the button becomes Start',not s1['on'] and s1['y']==s2 and 'Start' in s1['btn'] and 'off' in s1['note'].lower(),(s1,s2))
    p13.select_option('#csAutoSpeed','slow');p13.evaluate("()=>window.scrollTo({top:0,left:0,behavior:'instant'})");p13.locator('#csAuto').scroll_into_view_if_needed();p13.wait_for_timeout(120);y0=p13.evaluate("()=>window.scrollY")
    p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(800);slowY=p13.evaluate("(y0)=>window.scrollY-y0",y0);p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(150)
    p13.select_option('#csAutoSpeed','fast');p13.evaluate("()=>window.scrollTo({top:0,left:0,behavior:'instant'})");p13.locator('#csAuto').scroll_into_view_if_needed();p13.wait_for_timeout(120);y0=p13.evaluate("()=>window.scrollY")
    p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(800);fastY=p13.evaluate("(y0)=>window.scrollY-y0",y0);p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(150)
    ok('Chords: Slow auto-scroll scrolls slower than Fast',slowY>=4 and fastY>slowY*1.8,(slowY,fastY))
    p13.select_option('#csAutoSpeed','medium');p13.wait_for_timeout(80)
    p13.evaluate("()=>{document.getElementById('csAuto').scrollIntoView({block:'start',behavior:'instant'});window.scrollBy({top:-90,behavior:'instant'})}");p13.wait_for_timeout(150)
    p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(450)
    hb=p13.locator('#csOut').bounding_box();hx=hb['x']+40;hy=min(hb['y']+25,510)
    p13.mouse.move(hx,hy);p13.wait_for_timeout(180)
    hp1=p13.evaluate("()=>({y:window.scrollY,note:document.getElementById('csAutoNote').textContent,st:__gtdChords.auto()})")
    p13.wait_for_timeout(500);hp2=p13.evaluate("()=>window.scrollY")
    ok('Chords: auto-scroll pauses while the pointer hovers over the sheet',hp1['st']['on'] and hp1['st']['hover'] and hp1['st']['paused'] and hp1['y']==hp2 and 'Paused' in hp1['note'],(hp1,hp2))
    p13.mouse.move(5,5);p13.wait_for_timeout(150);rs0=p13.evaluate("()=>window.scrollY");p13.wait_for_timeout(600)
    rs1=p13.evaluate("()=>({y:window.scrollY,note:document.getElementById('csAutoNote').textContent,st:__gtdChords.auto()})")
    ok('Chords: auto-scroll resumes when the pointer leaves the sheet',rs1['y']>rs0+6 and not rs1['st']['paused'] and 'Scrolling' in rs1['note'],(rs0,rs1))
    p13.evaluate("()=>document.getElementById('csAuto').click()");p13.wait_for_timeout(120)
    p13.evaluate("()=>window.scrollTo({top:0,left:0,behavior:'instant'})");p13.locator('#csAuto').scroll_into_view_if_needed();p13.wait_for_timeout(150)
    p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(250)
    sw1=p13.evaluate("()=>({on:__gtdChords.auto().on,btn:document.getElementById('csAuto').textContent.trim()})")
    p13.evaluate("(t)=>__gtdChords.show(t,false)",LONG.replace('Long Song','Long Song 2'));p13.wait_for_timeout(150)
    sw2=p13.evaluate("()=>({on:__gtdChords.auto().on,btn:document.getElementById('csAuto').textContent.trim(),note:document.getElementById('csAutoNote').textContent})")
    ok('Chords: showing or changing a sheet stops auto-scroll',sw1['on'] and not sw2['on'] and 'Start' in sw2['btn'],(sw1,sw2))
    p13.locator('#csAuto').scroll_into_view_if_needed();p13.wait_for_timeout(100);p13.evaluate("document.getElementById('csAuto').click()");p13.wait_for_timeout(250)
    p13.click('#tab-learn');p13.wait_for_timeout(350)
    tb=p13.evaluate("()=>({on:__gtdChords.auto().on,btn:document.getElementById('csAuto').textContent.trim()})")
    ok('Chords: switching to another tab stops auto-scroll',not tb['on'] and 'Start' in tb['btn'],tb)
    p13.click('#tab-chords');p13.wait_for_timeout(250)
    p13.evaluate("()=>window.scrollTo({top:0,left:0,behavior:'instant'})");p13.wait_for_timeout(100)
    p13.select_option('#csAutoSpeed','fast');p13.wait_for_timeout(80)
    p13.evaluate("()=>{const m=document.documentElement.scrollHeight-window.innerHeight;window.scrollTo({top:Math.max(0,m-30),left:0,behavior:'instant'})}");p13.wait_for_timeout(120)
    p13.evaluate("()=>document.getElementById('csAuto').click()");p13.wait_for_timeout(1400)
    bt=p13.evaluate("()=>({on:__gtdChords.auto().on,y:window.scrollY,max:document.documentElement.scrollHeight-window.innerHeight,note:document.getElementById('csAutoNote').textContent,btn:document.getElementById('csAuto').textContent.trim()})")
    ok('Chords: auto-scroll stops at the end of the sheet',not bt['on'] and bt['y']>=bt['max']-1 and 'end' in bt['note'].lower() and 'Start' in bt['btn'],bt)
    # v2.13.7: chord sheet auto-scroll keyboard shortcuts
    p13.select_option('#csAutoSpeed','medium');p13.wait_for_timeout(60)
    p13.evaluate("()=>{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();window.scrollTo({top:0,left:0,behavior:'instant'})}");p13.wait_for_timeout(100)
    p13.keyboard.press('Space');p13.wait_for_timeout(700)
    k1=p13.evaluate("()=>({on:__gtdChords.auto().on,y:window.scrollY,note:document.getElementById('csAutoNote').textContent,btn:document.getElementById('csAuto').textContent.trim(),mt:document.getElementById('mtog').textContent.indexOf('Stop')>=0})")
    ok('Chords: Space starts auto-scroll without touching the metronome',k1['on'] and k1['y']>5 and 'Scrolling' in k1['note'] and 'Stop' in k1['btn'] and not k1['mt'],k1)
    p13.keyboard.press('-');p13.wait_for_timeout(120)
    k2=p13.evaluate("()=>({sp:__gtdChords.auto().speed,sel:document.getElementById('csAutoSpeed').value,note:document.getElementById('csAutoNote').textContent})")
    ok('Chords: − lowers the auto-scroll speed to Slow',k2['sp']=='slow' and k2['sel']=='slow' and 'Slow' in k2['note'],k2)
    p13.keyboard.press('-');p13.wait_for_timeout(80)
    k3=p13.evaluate("()=>({sp:__gtdChords.auto().speed,sel:document.getElementById('csAutoSpeed').value})")
    ok('Chords: − stops at Slow',k3['sp']=='slow' and k3['sel']=='slow',k3)
    p13.keyboard.press('+');p13.wait_for_timeout(80)
    p13.keyboard.press('=');p13.wait_for_timeout(80)
    k4=p13.evaluate("()=>({sp:__gtdChords.auto().speed,sel:document.getElementById('csAutoSpeed').value,note:document.getElementById('csAutoNote').textContent})")
    ok('Chords: + raises the auto-scroll speed up to Fast',k4['sp']=='fast' and k4['sel']=='fast' and 'Fast' in k4['note'],k4)
    p13.keyboard.press('+');p13.wait_for_timeout(80)
    k5=p13.evaluate("()=>__gtdChords.auto().speed")
    ok('Chords: + stops at Fast',k5=='fast',k5)
    p13.keyboard.press('Space');p13.wait_for_timeout(150)
    k6=p13.evaluate("()=>({on:__gtdChords.auto().on,btn:document.getElementById('csAuto').textContent.trim(),note:document.getElementById('csAutoNote').textContent,mt:document.getElementById('mtog').textContent.indexOf('Stop')>=0})")
    ok('Chords: Space stops auto-scroll again',not k6['on'] and 'Start' in k6['btn'] and 'off' in k6['note'].lower() and not k6['mt'],k6)
    p13.fill('#csInput','');p13.focus('#csInput');p13.keyboard.type('hello');p13.keyboard.press('Space');p13.wait_for_timeout(150)
    k7=p13.evaluate("()=>({on:__gtdChords.auto().on,val:document.getElementById('csInput').value,mt:document.getElementById('mtog').textContent.indexOf('Stop')>=0})")
    ok('Chords: Space in the chord box types a space and does not start auto-scroll',not k7['on'] and k7['val']=='hello ' and not k7['mt'],k7)
    p13.evaluate("()=>document.getElementById('csInput').blur()")
    # v2.13.12: saved chord sheet search and sort
    sv0=p13.evaluate("""()=>({search:!!document.getElementById('csSearch'),sort:!!document.getElementById('csSort'),sorts:[...document.querySelectorAll('#csSort option')].map(o=>[o.value,o.textContent]),sortVal:document.getElementById('csSort').value,opts:[...document.getElementById('csSaved').options].map(o=>o.textContent)})""")
    ok('Chords: saved sheets have a search box and a sort list with four orders',sv0['search'] and sv0['sort'] and sv0['sorts']==[['recent','Newest first'],['oldest','Oldest first'],['az','Title A–Z'],['za','Title Z–A']] and sv0['sortVal']=='recent' and sv0['opts']==['— pick a saved sheet —','Six Eight','Inline Song','Smoke Chords'],sv0)
    p13.fill('#csSearch','zzz');p13.wait_for_timeout(150)
    s0=p13.evaluate("()=>({opts:[...document.getElementById('csSaved').options].map(o=>o.textContent),note:document.getElementById('csSavedNote').textContent,del:document.getElementById('csDelete').disabled,sel:document.getElementById('csSaved').value,title:document.getElementById('csTitle').textContent})")
    ok('Chords: a search with no match shows the no-match line, resets the picker and keeps the shown sheet',s0['opts']==['— no sheets match —'] and 'No saved sheets match' in s0['note'] and s0['del'] and s0['sel']=='' and s0['title']=='Long Song 2',s0)
    p13.fill('#csSearch','SONG');p13.wait_for_timeout(150)
    s1=p13.evaluate("()=>({opts:[...document.getElementById('csSaved').options].map(o=>o.textContent),note:document.getElementById('csSavedNote').textContent})")
    ok('Chords: search matches titles without case and takes no spaces at the ends',s1['opts']==['— pick a saved sheet —','Inline Song'] and '1 of 3 saved sheets match' in s1['note'],s1)
    p13.fill('#csSearch','');p13.wait_for_timeout(120)
    orders={}
    for v in ['az','za','oldest','recent']:
        p13.select_option('#csSort',v);p13.wait_for_timeout(120)
        orders[v]=p13.evaluate("()=>({opts:[...document.getElementById('csSaved').options].map(o=>o.textContent).slice(1),stored:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').map(s=>s.title),sel:document.getElementById('csSaved').value})")
    ok('Chords: sort list orders saved sheets by title and age without changing the saved order',orders['az']['opts']==['Inline Song','Six Eight','Smoke Chords'] and orders['za']['opts']==['Smoke Chords','Six Eight','Inline Song'] and orders['oldest']['opts']==['Smoke Chords','Inline Song','Six Eight'] and orders['recent']['opts']==['Six Eight','Inline Song','Smoke Chords'] and all(x['stored']==['Six Eight','Inline Song','Smoke Chords'] for x in orders.values()),orders)
    p13.fill('#csSearch','smoke');p13.wait_for_timeout(150)
    sm=p13.evaluate("()=>({opts:[...document.getElementById('csSaved').options].map(o=>o.textContent),note:document.getElementById('csSavedNote').textContent})")
    ok('Chords: search shows only matching saved sheets and says how many match',sm['opts']==['— pick a saved sheet —','Smoke Chords'] and '1 of 3 saved sheets match' in sm['note'],sm)
    p13.select_option('#csSaved',label='Smoke Chords');p13.wait_for_timeout(200)
    lp=p13.evaluate("()=>({title:document.getElementById('csTitle').textContent,sel:document.getElementById('csSaved').value})")
    ok('Chords: a sheet picked from the search results loads',lp['title']=='Smoke Chords' and lp['sel']!='',lp)
    p13.fill('#csInput',chr(10).join(['Title: Search Saved','','[Verse]','G  C  Am  F']));p13.click('#csSave');p13.wait_for_timeout(250)
    newsv=p13.evaluate("()=>({q:document.getElementById('csSearch').value,opts:[...document.getElementById('csSaved').options].map(o=>o.textContent),sel:document.getElementById('csSaved').value,note:document.getElementById('csSavedNote').textContent,title:document.getElementById('csTitle').textContent,saved:JSON.parse(localStorage.getItem('guitared_chordSheets')||'[]').map(s=>s.title)})")
    ok('Chords: saving a sheet clears the search so the new sheet shows and is picked',newsv['q']=='' and newsv['opts']==['— pick a saved sheet —','Search Saved','Six Eight','Inline Song','Smoke Chords'] and newsv['sel']!='' and newsv['title']=='Search Saved' and '4 saved on this device' in newsv['note'] and newsv['saved']==['Search Saved','Six Eight','Inline Song','Smoke Chords'],newsv)
    p13.set_viewport_size({'width':390,'height':844});p13.wait_for_timeout(150)
    sf=p13.evaluate("()=>{const b=document.querySelector('.cssaved'),s=document.getElementById('csSearch');return {bw:b.clientWidth,bs:b.scrollWidth,sw:s.clientWidth}}")
    ok('Chords: saved sheet search and sort fit in a small window',sf['bs']<=sf['bw']+2 and sf['sw']>60,sf)
    p13.set_viewport_size({'width':1100,'height':850});p13.wait_for_timeout(100)
    # v2.13.12: chord shape diagrams in lessons
    ls={}
    for lid in ['c1','c2','p1','c5','c6','r6','i5','a3','r1']:
        p13.evaluate("(id)=>{location.hash='#studio/'+id}",lid);p13.wait_for_timeout(240)
        ls[lid]=p13.evaluate("""()=>{const d=document.getElementById('lessonShapes');return d?{names:[...d.querySelectorAll('.cs-diagram')].map(x=>x.dataset.chord),mv:[...d.querySelectorAll('.cs-diagram[data-movable]')].map(x=>x.dataset.chord),label:d.querySelector('.cs-dglabel').textContent,svg:d.querySelectorAll('svg.cs-dgsvg').length,inLearn:!!document.querySelector('#pLearn #lessonShapes')}:null}""")
    p13.evaluate("()=>{const b=document.querySelector('[data-a=stu-close]');if(b)b.click()}");p13.wait_for_timeout(120)
    ok('Lessons: chord lessons show a chord shape strip for the chords they teach',ls['c1'] and ls['c1']['names']==['E','A','D','G','C','Em','Am'] and ls['c5']['names']==['C','Dm','Em','F','G','Am'] and ls['c6']['names']==['G','C','D'] and ls['r6']['names']==['Cmaj7','Em7','G7'] and ls['p1']['names']==['E5','A5','D5'] and ls['i5']['names']==['Dsus2','D','Dsus4'] and ls['a3']['names']==['Dm7','G7','Cmaj7'],ls)
    ok('Lessons: the barre lesson forces movable barre shapes and other lessons keep open shapes',ls['c2'] and ls['c2']['names']==['F','G','A','Bb','C'] and ls['c2']['mv']==['F','G','A','Bb','C'] and ls['c1']['mv']==[] and all(x['label']=='Chord shapes for this lesson' and x['inLearn'] and x['svg']==len(x['names']) for k,x in ls.items() if x),ls)
    hold=p13.evaluate("""(()=>{const g=__gtdChordShapes.shape;return {open:g('G'),mov:g('G',true),barre:['F','G','A','Bb','C'].map(n=>{const s=g(n,true);return !!(s&&s.barre&&s.start>0)})}})()""")
    ok('Lessons: movable shapes use a barre and the start fret',hold['open']['barre'] is None and hold['open']['frets']==[3,2,0,0,0,3] and hold['mov']['barre']=={'from':0,'to':5,'fret':3} and hold['mov']['start']==3 and all(hold['barre']),hold)
    ok('Lessons: lessons with no chords show no chord shape strip',ls['r1'] is None,ls.get('r1'))
    c13b=b.new_context(viewport={'width':1100,'height':850});c13b.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');")
    p13b=c13b.new_page();e13b=[];p13b.on('pageerror',lambda e:e13b.append(str(e)));p13b.goto(U+'#studio/c1/learn');p13b.wait_for_timeout(900)
    dl13=p13b.evaluate("""()=>{const d=document.getElementById('lessonShapes');return {names:d?[...d.querySelectorAll('.cs-diagram')].map(x=>x.dataset.chord):null,rule:document.querySelectorAll('#pLearn .rule').length}}""")
    ok('Lessons: a deep link that opens a chord lesson at load still shows its chord shapes',dl13['names']==['E','A','D','G','C','Em','Am'] and dl13['rule']==1 and not e13b,(dl13,e13b))
    c13b.close()
    ok('Chords: no JS errors in the chord sheet reader',not e13,e13)
    c13.close()

@group('p14', 'Simple / Full switch on every tab')
def group_p14(p, b):
    # v2.13.8: Simple / Full switch on every tab
    c14=b.new_context(viewport={'width':1280,'height':900});c14.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');")
    p14=c14.new_page();e14=[];p14.on('pageerror',lambda e:e14.append(str(e)));p14.goto(U);p14.wait_for_timeout(1300)
    tabs14=['learn','practice','play','chords','tools','amp']
    d14=p14.evaluate("""()=>{const tabs=['learn','practice','play','chords','tools','amp'];const o={};tabs.forEach(t=>{const p=document.getElementById('panel-'+t);const opt=[...p.querySelectorAll('[data-opt]')];let hid=0;opt.forEach(e=>{if(getComputedStyle(e).display==='none')hid++});o[t]={bar:!!p.querySelector('.viewbar[data-viewbar="'+t+'"]'),mode:p.dataset.view,simple:p.classList.contains('view-simple'),moreOpen:p.classList.contains('more-open'),opts:opt.length,hid:hid,sOn:document.getElementById('view-simple-'+t).classList.contains('on'),fOn:document.getElementById('view-full-'+t).classList.contains('on'),mVis:!document.getElementById('view-more-'+t).hidden&&getComputedStyle(document.getElementById('view-more-'+t)).display!=='none',moreTxt:document.getElementById('view-more-'+t).textContent}});return o}""")
    ok('Simple/Full: each tab has a Simple / Full switch and defaults to Simple', all(d14[t]['bar'] and d14[t]['mode']=='simple' and d14[t]['simple'] and not d14[t]['moreOpen'] and d14[t]['sOn'] and not d14[t]['fOn'] and d14[t]['opts']>0 and d14[t]['opts']==d14[t]['hid'] and d14[t]['mVis'] and 'More options' in d14[t]['moreTxt'] for t in tabs14),d14)
    main_vis=p14.evaluate("""()=>{const map={learn:'studio',practice:'hwStart',play:'tabPlay',chords:'csShow',tools:'playscale',amp:'ampStart'};const o={};for(const t in map){document.getElementById('tab-'+t).click();const e=document.getElementById(map[t]);o[t]=!!e&&e.offsetParent!==null}document.getElementById('tab-learn').click();return o}""")
    adv_hid=p14.evaluate("""()=>{const q=id=>{const e=document.getElementById(id);const o=e&&e.closest?e.closest('[data-opt]'):null;return !!o&&getComputedStyle(o).display!=='none'};return {lower:q('lower'),hwGear:q('hwGear'),tabEdit:q('tabEdit'),csSaved:q('csSaved'),nGear:q('nGear'),ampIn:q('ampIn')}}""")
    ok('Simple: main controls for each tab are visible and advanced controls are hidden', all(main_vis.values()) and not any(adv_hid.values()),(main_vis,adv_hid))
    p14.evaluate("document.getElementById('view-more-learn').click()");p14.wait_for_timeout(120)
    mo=p14.evaluate("""()=>{const p=document.getElementById('panel-learn');return {open:p.classList.contains('more-open'),lower:document.getElementById('lower').offsetParent!==null,exp:document.getElementById('view-more-learn').getAttribute('aria-expanded'),txt:document.getElementById('view-more-learn').textContent}}""")
    ok('Simple: More options opens the advanced controls and can close them again', mo['open'] and mo['lower'] and mo['exp']=='true' and 'Hide options' in mo['txt'],mo)
    p14.evaluate("document.getElementById('view-more-learn').click()");p14.wait_for_timeout(100)
    ok('Simple: closing More options hides the advanced controls again', p14.evaluate("!document.getElementById('panel-learn').classList.contains('more-open')&&getComputedStyle(document.getElementById('lower')).display==='none'"))
    p14.evaluate("document.getElementById('tab-practice').click();document.getElementById('view-full-practice').click()");p14.wait_for_timeout(150)
    fl=p14.evaluate("""()=>{const p=document.getElementById('panel-practice'),l=document.getElementById('panel-learn');return {pFull:p.classList.contains('view-full')&&!p.classList.contains('view-simple'),gear:document.getElementById('hwGear').offsetParent!==null,moreHidden:document.getElementById('view-more-practice').hidden,lSimple:l.classList.contains('view-simple'),lowerHidden:getComputedStyle(document.getElementById('lower')).display==='none',stored:JSON.parse(localStorage.getItem('guitared_viewmode')||'null')}}""")
    ok('Full: advanced controls show without More options, other tabs stay Simple, and the choice is stored per tab', fl['pFull'] and fl['gear'] and fl['moreHidden'] and fl['lSimple'] and fl['lowerHidden'] and fl['stored']=={'learn':'simple','practice':'full','play':'simple','chords':'simple','tools':'simple','amp':'simple'},fl)
    p14.reload();p14.wait_for_timeout(1200)
    rl14=p14.evaluate("""()=>{document.getElementById('tab-practice').click();const st=__gtdView.state();const q=id=>{const e=document.getElementById(id);return !!e&&e.offsetParent!==null};const lm=document.getElementById('view-more-learn');return {mode:st.mode,gear:q('hwGear'),moreHidden:document.getElementById('view-more-practice').hidden,learnMode:document.getElementById('panel-learn').dataset.view,learnMore:!lm.hidden&&getComputedStyle(lm).display!=='none'}}""")
    ok('Full: the per-tab choice survives a reload (Practice Full, Learn Simple)', rl14['mode']['practice']=='full' and rl14['mode']['learn']=='simple' and rl14['gear'] and rl14['moreHidden'] and rl14['learnMode']=='simple' and rl14['learnMore'],rl14)
    p14.evaluate("document.getElementById('tab-learn').click();document.getElementById('view-full-learn').click();document.getElementById('view-simple-learn').click()");p14.wait_for_timeout(120)
    ok('Simple: switching Full back to Simple hides the advanced controls again',p14.evaluate("document.getElementById('panel-learn').classList.contains('view-simple')&&getComputedStyle(document.getElementById('lower')).display==='none'&&__gtdView.mode('learn')==='simple'"))
    kept=p14.evaluate("""()=>{const p=document.getElementById('panel-learn');return p.querySelectorAll('[data-opt]').length>0&&!!document.getElementById('bossRow')&&!!document.getElementById('lower')}""")
    ok('Simple: advanced controls stay in the page and only hide',kept)
    ok('Simple/Full: no JS errors',not e14,e14)
    c14.close()

@group('p15', 'first steps card')
def group_p15(p, b):
    # v2.13.12: "Your first steps" card (one card for Start here, the next step and the first wins)
    c15=b.new_context(viewport={'width':1280,'height':900});c15.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))")
    p15=c15.new_page();e15=[];p15.on('pageerror',lambda e:e15.append(str(e)));p15.goto(U);p15.wait_for_timeout(1300)
    sh=p15.evaluate("""()=>{const c=document.getElementById('startHere'),cb=document.getElementById('startHereDont'),lk=document.getElementById('startHereLink'),g=document.getElementById('guide'),ft=document.getElementById('fTour'),li=[...c.querySelectorAll('#fSteps li')];return {shown:!c.hidden&&c.offsetParent!==null,guide:!!g&&g.offsetParent!==null,title:(c.querySelector('h2')||{}).textContent||'',steps:li.map(x=>x.textContent),tour:!!ft&&ft.offsetParent!==null,tourTxt:ft?ft.textContent:'',cb:cb?cb.checked:null,stored:localStorage.getItem('guitared_startHere'),link:!!lk&&lk.offsetParent!==null,linkText:lk?lk.textContent:'',hero:(document.querySelector('.hero p')||{}).textContent||''}}""")
    ok("first steps: card shows on first open with 5 ordered steps, tuning first, tour link and no hardware step", sh['shown'] and not sh['guide'] and 'Your first steps' in sh['title'] and len(sh['steps'])==5 and 'tune' in sh['steps'][0].lower() and not any('audio interface' in s.lower() for s in sh['steps']) and 'count the beat' in sh['steps'][1].lower() and 'first notes' in sh['steps'][2].lower() and 'first chord' in sh['steps'][3].lower() and 'highway' in sh['steps'][4].lower() and sh['tour'] and '60-second tour' in sh['tourTxt'] and sh['cb']==False and sh['stored'] is None and sh['link'] and sh['linkText']=='Show the start again',sh)
    ok('first steps: hero explains the Rhythm Highway on first mention', 'Rhythm Highway (a scrolling note lane)' in sh['hero'],sh['hero'])
    p15.click('#fTour');p15.wait_for_timeout(500)
    tr=p15.evaluate("()=>{const t=document.getElementById('tour');return {on:!t.hidden,target:t.dataset.target,title:document.getElementById('ttl').textContent}}")
    ok('first steps: the tour link starts the 60-second tour from the card', tr['on'] and tr['target']=='startHere' and 'Welcome' in tr['title'],tr)
    p15.evaluate("document.querySelector('#tour [data-a=tour-close]').click()");p15.wait_for_timeout(300)
    ok('first steps: closing the tour keeps one card on top', p15.evaluate("!document.getElementById('startHere').hidden&&document.getElementById('guide').offsetParent===null"))
    p15.click('#fsEar');p15.wait_for_timeout(250)
    ok('first steps: "Tuned by ear" ticks step 1 of 5', p15.evaluate("document.querySelectorAll('#fSteps li.ok').length===1&&document.querySelector('#fSteps li').classList.contains('ok')"))
    p15.evaluate("document.getElementById('startHereDont').click()");p15.wait_for_timeout(200)
    d1=p15.evaluate("""()=>{const c=document.getElementById('startHere');return {shown:!c.hidden&&c.offsetParent!==null,guide:document.getElementById('guide').offsetParent!==null,stored:JSON.parse(localStorage.getItem('guitared_startHere')||'null'),dont:__gtdStartHere.dont()}}""")
    ok("first steps: ticking Don't show again hides the card, shows the Continue card and saves it", not d1['shown'] and d1['guide'] and d1['stored'] is True and d1['dont'],d1)
    p15.reload();p15.wait_for_timeout(1200)
    d2=p15.evaluate("""()=>{const c=document.getElementById('startHere'),lk=document.getElementById('startHereLink');return {hidden:c.hidden,guide:document.getElementById('guide').offsetParent!==null,link:!!lk&&lk.offsetParent!==null,cb:document.getElementById('startHereDont').checked}}""")
    ok("first steps: Don't show again keeps the card hidden after reload and the Continue card shows", d2['hidden'] and d2['guide'] and d2['link'] and d2['cb'],d2)
    p15.click('#startHereLink');p15.wait_for_timeout(500)
    d3=p15.evaluate("""()=>{const c=document.getElementById('startHere');return {shown:!c.hidden&&c.offsetParent!==null,guide:document.getElementById('guide').offsetParent===null,cb:document.getElementById('startHereDont').checked}}""")
    ok('first steps: the footer link opens the card again later with the box ready to tick', d3['shown'] and d3['guide'] and d3['cb']==False,d3)
    p15.evaluate("document.getElementById('startHereDont').click()");p15.wait_for_timeout(200)
    ok('first steps: the footer-opened card can be hidden again', p15.evaluate("document.getElementById('startHere').hidden&&document.getElementById('guide').offsetParent!==null&&JSON.parse(localStorage.getItem('guitared_startHere'))===true"))
    p15.reload();p15.wait_for_timeout(1200)
    d4=p15.evaluate("""()=>{const c=document.getElementById('startHere');return {hidden:c.hidden,stored:JSON.parse(localStorage.getItem('guitared_startHere')||'null'),guide:document.getElementById('guide').offsetParent!==null,cb:document.getElementById('startHereDont').checked}}""")
    ok("first steps: Don't show again keeps the card hidden after the footer-opened hide and reload", d4['hidden'] and d4['guide'] and d4['stored'] is True and d4['cb'],d4)
    p15.evaluate("""()=>{const cb=document.getElementById('startHereDont');__gtdStartHere.open();cb.click();cb.click()}""");p15.wait_for_timeout(200)
    d4b=p15.evaluate("""()=>{const c=document.getElementById('startHere');return {shown:!c.hidden&&c.offsetParent!==null,stored:JSON.parse(localStorage.getItem('guitared_startHere')||'null'),guide:document.getElementById('guide').offsetParent===null}}""")
    ok('first steps: unticking the box saves it and the card shows again', d4b['shown'] and d4b['guide'] and d4b['stored'] is False,d4b)
    p15.reload();p15.wait_for_timeout(1200)
    d4c=p15.evaluate("""()=>{const c=document.getElementById('startHere');return {shown:!c.hidden&&c.offsetParent!==null,stored:JSON.parse(localStorage.getItem('guitared_startHere')||'null'),guide:document.getElementById('guide').offsetParent===null}}""")
    ok('first steps: unticking the box stays saved after reload', d4c['shown'] and d4c['guide'] and d4c['stored'] is False,d4c)
    path15=p15.evaluate("""()=>{const g=document.getElementById('guide'),q=p=>document.querySelector('#paths button[data-p='+p+']').click();q('rock');const a={card:document.getElementById('startHere').hidden,guide:g.offsetParent!==null};q('new');const b={card:!document.getElementById('startHere').hidden,guide:g.offsetParent===null};return {a,b}}""")
    ok('first steps: card shows for the New to guitar path only; other paths get the Continue card', path15['a']['card'] and path15['a']['guide'] and path15['b']['card'] and path15['b']['guide'],path15)
    p15.evaluate("""()=>{localStorage.setItem('guitared_steps',JSON.stringify(['tuner','highway']));localStorage.setItem('guitared_pulseDone','true');localStorage.setItem('guitared_mastered',JSON.stringify(['r0','p1']));const p=JSON.parse(localStorage.getItem('guitared_prof')||'{}');localStorage.setItem('guitared_prof',JSON.stringify(p));localStorage.setItem('__xp0',String(__gtdDaily.P.xp||0))}""")
    p15.reload();p15.wait_for_timeout(1300)
    done15=p15.evaluate("""()=>{return {card:!document.getElementById('startHere').hidden,guide:document.getElementById('guide').offsetParent!==null,paid:JSON.parse(localStorage.getItem('guitared_fwpaid')||'null'),xp:(__gtdDaily.P.xp||0)-(+localStorage.getItem('__xp0')||0),all:__gtdStartHere.done()}}""")
    ok('first steps: all 5 done hides the card, shows the Continue card and awards +10 XP once', (not done15['card']) and done15['guide'] and done15['paid'] and done15['xp']==10 and done15['all'],done15)
    p15.reload();p15.wait_for_timeout(1200)
    ok('first steps: the all-done XP bonus is paid only once',p15.evaluate("(__gtdDaily.P.xp||0)-(+localStorage.getItem('__xp0')||0)")==10)
    p15.evaluate("localStorage.removeItem('__xp0')")
    p15.click('#startHereLink');p15.wait_for_timeout(400)
    d5=p15.evaluate("""()=>{const c=document.getElementById('startHere');return {shown:!c.hidden&&c.offsetParent!==null,ok:c.querySelectorAll('#fSteps li.ok').length,msg:!document.getElementById('fsDone').hidden}}""")
    ok('first steps: the footer link shows the finished card with all five ticks and an all-done note', d5['shown'] and d5['ok']==5 and d5['msg'],d5)
    ok('first steps: no JS errors',not e15,e15)
    c15.close()

@group('p16', 'browser check and file:// message')
def group_p16(p, b):
    # v2.13.10: browser check on load, softened buttons and file:// message
    c16=b.new_context(viewport={'width':1280,'height':900});c16.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))")
    p16=c16.new_page();e16=[];p16.on('pageerror',lambda e:e16.append(str(e)));p16.goto(U);p16.wait_for_timeout(1200)
    br1=p16.evaluate("""()=>{const e=document.getElementById('browserCheck'),b=document.getElementById('tabFloat');return {shown:!e.hidden&&e.offsetParent!==null,line:e.textContent,s:__gtdBrowser.state(),soft:b.classList.contains('soft'),disabled:b.disabled}}""")
    ok('Browser check: one short line on load says what the mic and floating window can do', br1['shown'] and br1['line']=='Mic works here. Floating window works here.' and br1['s']['mic'] and br1['s']['floatOk'] and not br1['disabled'] and not br1['soft'],br1)
    ok('Browser check: no JS errors',not e16,e16)
    c16.close()
    c17=b.new_context(viewport={'width':1280,'height':900},user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0');c17.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))")
    p17=c17.new_page();e17=[];p17.on('pageerror',lambda e:e17.append(str(e)));p17.goto(U);p17.wait_for_timeout(1200)
    brff=p17.evaluate("""()=>{const e=document.getElementById('browserCheck'),b=document.getElementById('tabFloat');return {shown:!e.hidden&&e.offsetParent!==null,line:e.textContent,ff:__gtdBrowser.state().isFirefox,floatOk:__gtdBrowser.state().floatOk,soft:b.classList.contains('soft'),disabled:b.disabled,title:b.title}}""")
    ok('Browser check: Firefox line says floating window needs Chrome or Edge', brff['shown'] and brff['ff'] and not brff['floatOk'] and brff['line']=='Mic works here. Floating window needs Chrome or Edge.',brff)
    ok('Browser check: Firefox dims and disables the Float tab window button', brff['soft'] and brff['disabled'] and brff['title']=='Floating window needs Chrome or Edge.',brff)
    p17.evaluate("__gtdFloat.toggle()");p17.wait_for_timeout(200)
    brf2=p17.evaluate("({open:__gtdFloat.state().open,mode:__gtdFloat.state().mode,msg:document.getElementById('tabFloatMode').textContent})")
    ok('Browser check: the disabled floating window does not open on Firefox', not brf2['open'] and brf2['mode']=='' and brf2['msg']=='Floating window needs Chrome or Edge.',brf2)
    ok('Browser check: no JS errors on Firefox',not e17,e17)
    c17.close()
    c18=b.new_context(viewport={'width':1280,'height':900});c18.add_init_script("try{localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false')}catch(e){}")
    p18=c18.new_page();e18=[];p18.on('pageerror',lambda e:e18.append(str(e)));p18.goto(Path(ROOT,'index.html').as_uri());p18.wait_for_timeout(1300)
    brfile=p18.evaluate("""()=>{const b=document.getElementById('fileWarnBanner'),e=document.getElementById('browserCheck');const win=/Win/i.test(navigator.platform||navigator.userAgent);const t=b?b.textContent:'';const vis=!!b&&b.getClientRects().length>0&&getComputedStyle(b).display!=='none'&&getComputedStyle(b).visibility!=='hidden';const nav=document.getElementById('nav'),tp=document.getElementById('tab-play');const nr=nav?nav.getBoundingClientRect():null,br=b?b.getBoundingClientRect():null,cr=e?e.getBoundingClientRect():null,tr=tp?tp.getBoundingClientRect():null;const hit=tr?document.elementFromPoint(tr.left+tr.width/2,tr.top+tr.height/2):null;return {banner:!!b,shown:vis,text:t,step:win?'serve.bat':'serve.sh',hasStep:t.includes(win?'serve.bat':'serve.sh'),hasWhy:/block/i.test(t)&&t.includes('file://'),hasLocal:t.includes('http://localhost:8000'),line:e?e.textContent:'',file:__gtdBrowser.state().file,mic:__gtdBrowser.state().mic,belowNav:!!(nr&&br&&br.top>=nr.bottom-.5),abovePage:!!(cr&&br&&cr.top>=br.bottom),navClickable:!!(hit&&(hit===tp||tp.contains(hit)))}}""")
    ok('Browser check: file:// shows one short message with the exact serve step, localhost and why the mic needs it', brfile['shown'] and brfile['hasStep'] and brfile['hasWhy'] and brfile['hasLocal'] and brfile['file'] and not brfile['mic'] and brfile['line'].startswith('Mic needs a local server.'),brfile)
    ok('Browser check: file:// message names the platform helper', ('serve.bat' in brfile['text'] and 'double-click' in brfile['text']) or ('sh serve.sh' in brfile['text'] and 'macOS/Linux' in brfile['text']),brfile)
    ok('Browser check: file:// banner sits below the nav and above the page, so the tabs stay clickable', brfile['belowNav'] and brfile['abovePage'] and brfile['navClickable'],brfile)
    ok('Browser check: no JS errors on file://',not e18,e18)
    c18.close()

@group('p17', 'Next Steps lessons: Scale Recipe')
def group_p17(p, b):
    # v2.13.13: Next Steps track and Lesson 1 Scale Recipe (single-string major scale builder)
    c19=b.new_context(viewport={'width':1100,'height':850});c19.add_init_script("localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:100,best:0,hwbest:0,streak:0,last:'',done:''}));localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))")
    p19=c19.new_page();e19=[];p19.on('pageerror',lambda e:e19.append(str(e)));p19.goto(U);p19.wait_for_timeout(1300)
    trk=p19.evaluate("""()=>({btns:[...document.querySelectorAll('#tracks .trk')].map(b=>({t:b.dataset.t,txt:b.textContent.trim()})),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent})""")
    ok('Next Steps: a sixth track named Next Steps sits after the first five and holds 10 lessons',len(trk['btns'])==6 and trk['btns'][5]['t']=='next' and 'Next Steps' in trk['btns'][5]['txt'] and [x['t'] for x in trk['btns']][:5]==['rock','punk','craft','mid','adv'] and trk['prog']=='1 / 41 mastered' and trk['chip']=='🎓 1/41 mastered',trk)
    p19.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");p19.wait_for_timeout(250)
    lst=p19.evaluate("""()=>({items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.textContent.trim()})),on:document.querySelector('#tracks .trk.on').dataset.t})""")
    ok('Next Steps: the track lists all ten lessons, n1 to n10, from Scale Recipe to Where You Strum',lst['on']=='next' and [x['id'] for x in lst['items']]==['n%d'%i for i in range(1,11)] and 'Scale Recipe' in lst['items'][0]['txt'] and 'One Scale, Every Position' in lst['items'][1]['txt'] and '3-Note Chord Slide' in lst['items'][2]['txt'] and 'The 4th Wheel' in lst['items'][3]['txt'] and 'Make It Groove' in lst['items'][4]['txt'],lst)
    p19.click('#llist .li[data-id=n1]');p19.wait_for_timeout(400)
    lr=p19.evaluate("""()=>({rule:document.querySelector('#pLearn .rule').textContent,why:document.querySelector('#pLearn .why').textContent,pts:document.querySelectorAll('#pLearn .pts .pt').length,extra:document.getElementById('lessonExtra')?[...document.querySelectorAll('#lessonExtra .tip')].map(x=>x.textContent):null,title:document.querySelector('#stage .lh h3').textContent,shape:!!document.getElementById('lessonShapes'),hash:location.hash})""")
    ok('Scale Recipe: the rule gives the step rule and the W W H W W W H recipe',lr['title']=='Scale Recipe' and 'One fret is a half step (H)' in lr['rule'] and 'Two frets is a whole step (W)' in lr['rule'] and 'W W H W W W H' in lr['rule'] and 'recipe of steps' in lr['rule'] and 'any start note' in lr['why'] and lr['pts']==3 and lr['shape'] is False and lr['hash']=='#studio/n1/learn',lr)
    ok('Scale Recipe: extra examples list worked scales for E, A and F',bool(lr['extra']) and len(lr['extra'])==3 and 'E — frets 0 2 4 5 7 9 11 12' in lr['extra'][0] and 'A — frets 5 7 9 10 12 14 16 17' in lr['extra'][1] and 'F — frets 1 3 5 6 8 10 12 13' in lr['extra'][2],lr['extra'])
    p19.click('.tab[data-p=watch]');p19.wait_for_timeout(250)
    wd=p19.evaluate("()=>({dots:document.querySelectorAll('#dneck .dg').length,step:document.getElementById('dcnt').textContent})")
    ok('Scale Recipe: the Watch demo runs on its own neck',wd['dots']>=90 and wd['step']=='STEP 1 / 3',wd)
    p19.click('.tab[data-p=play]');p19.wait_for_timeout(350)
    pg=p19.evaluate("""()=>{const pk=document.getElementById('nsPick');const s=document.getElementById('nsStr');const root=s.querySelector('g[data-f="5"] .dot');return {picks:pk?[...pk.querySelectorAll('button')].map(x=>x.textContent):null,on:pk?pk.querySelector('button.on').dataset.n:null,sv:!!s,dots:s?s.querySelectorAll('.dg').length:0,rootCls:root?root.getAttribute('class'):null,rootLab:root?root.querySelector('.dt').textContent:null,msg:document.getElementById('nsMsg').textContent,prog:document.getElementById('nsProg').textContent,box:!!document.getElementById('nsBox'),state:{note:__gtdNextSteps.state.note,step:__gtdNextSteps.state.step,done:__gtdNextSteps.state.done}}}""")
    ok('Scale Recipe: the practice widget has an A–G picker, Random and one string with the start note shown',pg['picks']==['A','B','C','D','E','F','G'] and pg['on']=='A' and pg['sv'] and pg['dots']>=14 and 'k0' in (pg['rootCls'] or '') and pg['rootLab']=='A' and pg['state']=={'note':'A','step':0,'done':False} and 'Note 1 of 8' in pg['prog'] and 'Next step: W (2 frets) from A' in pg['prog'] and 'One fret = H' in pg['msg'] and not pg['box'],pg)
    p19.click('#nsPick button[data-n=C]');p19.wait_for_timeout(250)
    cst=p19.evaluate("()=>({note:__gtdNextSteps.state.note,f:__gtdNextSteps.start(__gtdNextSteps.state.pc),root:[...document.querySelectorAll('#nsStr .dg')].filter(g=>g.querySelector('.dot.k0')).map(g=>+g.dataset.f),prog:document.getElementById('nsProg').textContent,saved:JSON.parse(localStorage.getItem('guitared_scaleRecipe')||'null')})")
    ok('Scale Recipe: picking C moves the start note to fret 8 and saves the last start note',cst['note']=='C' and cst['f']==8 and cst['root']==[8] and 'Note 1 of 8' in cst['prog'] and bool(cst['saved']) and cst['saved']['note']=='C',cst)
    p19.evaluate("()=>document.querySelector('#nsStr g[data-f=\"9\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");p19.wait_for_timeout(150)
    wr=p19.evaluate("()=>({bad:document.querySelector('#nsStr g[data-f=\"9\"] .dot').classList.contains('bad'),msg:document.getElementById('nsMsg').textContent,step:__gtdNextSteps.state.step})")
    ok('Scale Recipe: a wrong fret marks red and says which step was needed',wr['bad'] and 'is not next' in wr['msg'] and 'W (2 frets)' in wr['msg'] and wr['step']==0,wr)
    for f in [10,12,13,15,17,19,20]:
        p19.evaluate("(f)=>{const g=document.querySelector('#nsStr g[data-f=\"'+f+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",f);p19.wait_for_timeout(110)
    fin=p19.evaluate("""()=>{const s=document.getElementById('nsStr');const b=document.getElementById('nsBoxSvg');return {done:__gtdNextSteps.state.done,step:__gtdNextSteps.state.step,good:s?[...s.querySelectorAll('.dot.good')].map(g=>+g.closest('.dg').dataset.f):[],box:!!b,hi:b?b.querySelectorAll('.dot.hi').length:0,msg:document.getElementById('nsMsg').textContent,prog:document.getElementById('nsProg').textContent,xp:__gtdDaily.P.xp}}""")
    ok('Scale Recipe: seven right frets finish the scale and reveal the box shape across the neck',fin['done'] and fin['step']==7 and fin['good']==[10,12,13,15,17,19,20] and fin['box'] and fin['hi']>=8 and 'Scale complete' in fin['prog'] and 'box across the neck' in fin['msg'],fin)
    ok('Scale Recipe: finishing the scale pays XP from the same pool',100<=fin['xp']<=102,fin)
    p19.click('#nsRand');p19.wait_for_timeout(250)
    rnd=p19.evaluate("()=>({note:__gtdNextSteps.state.note,on:document.querySelector('#nsPick button.on').dataset.n,saved:JSON.parse(localStorage.getItem('guitared_scaleRecipe')||'null').note,done:__gtdNextSteps.state.done})")
    ok('Scale Recipe: Random picks a new start note, resets the scale and saves it',rnd['note'] in list('ABCDEFG') and rnd['on']==rnd['note'] and rnd['saved']==rnd['note'] and not rnd['done'],rnd)
    gen=p19.evaluate("""()=>{const a=__gtdNextSteps.gen();return {n:a.length,modes:a.map(q=>q.t==='mc'?'gap':q.mode),gapOk:a.filter(q=>q.t==='mc').every(q=>q.o[q.a]==='H'||q.o[q.a]==='W'),wrong:a.filter(q=>q.mode==='wrong').map(q=>Math.abs(q.wrongFret-q.rightFret)===1&&q.wrongFret!==q.rightFret)}}""")
    ok('Scale Recipe: the quiz builds 10 questions with five types (gap, wrong note, tap scale, next note, name the step)',gen['n']==10 and gen['modes'].count('gap')==2 and gen['modes'].count('wrong')==2 and gen['modes'].count('scale')==2 and gen['modes'].count('next')==2 and gen['modes'].count('step')==2 and gen['gapOk'] and all(gen['wrong']),gen)
    p19.click('.tab[data-p=prove]');p19.wait_for_timeout(350)
    q0=p19.evaluate("()=>({cnt:document.querySelector('#qin .cnt').textContent,dots:document.querySelectorAll('#qin .qdots i').length,q:__gtdNextSteps.quiz()})")
    ok('Scale Recipe: the Prove phase opens question 1 of 10',q0['cnt']=='QUESTION 1 / 10' and q0['dots']==10 and q0['q']['i']==0,q0)
    seen=set();allok=True
    for step_i in range(10):
        q=p19.evaluate("__gtdNextSteps.quiz()")
        if q['q'] and q['q']['t']=='mc':
            seen.add('gap');p19.click('#qin .opt[data-i="%d"]'%q['q']['a'])
        else:
            mode=q['q']['mode'];seen.add(mode);st=q['str']
            if mode=='scale':
                for fr in st['frets'][1:]:
                    p19.evaluate("(f)=>{const g=document.querySelector('#qstr g[data-f=\"'+f+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",fr);p19.wait_for_timeout(80)
            elif mode=='wrong':
                p19.evaluate("(f)=>{const g=document.querySelector('#qstr g[data-f=\"'+f+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",st['bad'])
            else:
                p19.evaluate("(f)=>{const g=document.querySelector('#qstr g[data-f=\"'+f+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",st['target'])
        p19.wait_for_timeout(200)
        fb=p19.evaluate("()=>({on:document.querySelector('#fb').classList.contains('good'),txt:document.querySelector('#fb').textContent.slice(0,40),marks:__gtdNextSteps.quiz()['marks'].slice()})")
        if not fb['on']:
            ok('Scale Recipe: quiz answer %d marked correct'%(step_i+1),False,fb);allok=False;break
        p19.click('#qfoot button[data-a=qnext]');p19.wait_for_timeout(220)
    res=p19.evaluate("""()=>({txt:document.querySelector('#qin .res')?document.querySelector('#qin .res').textContent:'',stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdNextSteps.quiz()['marks'].slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_scaleRecipe')||'null'),badge:document.querySelector('#stage .badge')?document.querySelector('#stage .badge').textContent:''})""")
    ok('Scale Recipe: a perfect quiz of ten gives 10/10 and masters the lesson for +30 XP',allok and len(res['marks'])==10 and all(res['marks']) and res['stats'][:2]==['10/10','100%'] and 'LESSON MASTERED' in res['txt'] and 'n1' in res['mastered'] and 'r1' in res['mastered'] and res['xp']>=130 and res['badge']=='✅ Mastered' and seen=={'gap','wrong','scale','next','step'},res)
    ok('Scale Recipe: the best quiz score is saved and the old progress keys still load',bool(res['saved']) and res['saved']['best']==10 and res['saved']['note'] in list('ABCDEFG') and 130<=res['xp']<=136,res)
    p19.set_viewport_size({'width':390,'height':844});p19.wait_for_timeout(200)
    p19.evaluate("()=>{const b=[...document.querySelectorAll('#qin [data-a=qretry], #qin .res button')];const r=document.querySelector('#qin [data-a=qretry]');if(r)r.click()}");p19.wait_for_timeout(250)
    ov=p19.evaluate("()=>{const w=document.getElementById('nsWrap');const q=document.getElementById('qin');return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,qw:q?q.clientWidth:0,qsw:q?q.scrollWidth:0}}")
    ok('Scale Recipe: the quiz and widget fit a small window without sideways overflow',ov['sw']<=ov['cw']+2 and (ov['qw']==0 or ov['qsw']<=ov['qw']+2),ov)
    ok('Scale Recipe: no JS errors',not e19,e19)
    c19.close()

@group('p18', 'Lesson and track display names: rename map, aliases, saved progress')
def group_p18(p, b):
    # v2.13.14: lesson titles and track labels renamed (display only); ids, content and progress unchanged
    NEW={
     'r0':('Day One','Day One'),'r1':('Find Any Note','Note Map & Warm-Up'),'r2':('The 5-Note Scale','The Pentatonic Engine'),
     'r3':('Bend and Shake','Bending & Vibrato'),'r4':('Three Notes Per String','Alternate Picking & 3NPS'),
     'r5':('Seven Moods, One Scale','Modes & Pitch Axis'),'r6':('Swap Chords with Arpeggios','7th Arpeggios & Substitution'),
     'p1':('Power Chords','Power Chords & Fragments'),'p2':('Slide Into It','Slides: Half, Whole, Chromatic'),
     'p3':("Chug & the Devil's Chord",'Palm Mute & the Tritone Shock'),'p4':('Play Off the Beat','Ties, Syncopation & Stops'),
     'p5':('The Surf Scale','Surf & Phrygian Dominant'),'p6':('Make the Song Lift','Song Forms & the Lift'),
     'c1':('Open Chords','Open Chords & Triads'),'c2':('Barre Chords, Any Key','Barre Chords: Two Movable Shapes'),
     'c3':('Count and Strum','Rhythm: Subdivisions & Strumming'),'c4':('Hear the Gap','Ear Training: Intervals'),
     'c5':('Chords That Fit the Key','Diatonic Chords & Roman Numerals'),'c6':('Capo & Key Change','Capo & Transposing'),
     'i1':('All Five Boxes','Five Pentatonic Positions'),'i2':('Hammer, Pull, Slide','Hammer-ons, Pull-offs & Slides'),
     'i3':('Major or Minor?','Major vs Minor Pentatonic'),'i4':('Small Chords on Top','Triad Inversions on the Top Strings'),
     'i5':('Chords That Float','Suspended & Add9 Chords'),'i6':('The Key Wheel','The Circle of Fifths & Key Signatures'),
     'a1':('The Tension Scale','The Altered Scale over Dominant 7ths'),'a2':('Sweep Picking','Sweep & Economy Picking'),
     'a3':('Smooth Chord Moves','Voice Leading & Guide Tones'),'a4':('Swap the 5 Chord','Tritone Substitution'),
     'a5':('Borrow Another Scale','Pentatonic Substitutions'),'a6':('Count to 5 and 7','Odd Meters: 5/4 and 7/8'),
     'n1':('Scale Recipe','Scale Recipe'),'n2':('One Scale, Every Position','One Scale, Every Position'),
     'n3':('3-Note Chord Slide','3-Note Chord Slide'),
     'n4':('The 4th Wheel','The 4th Wheel'),'n5':('Make It Groove','Make It Groove'),
     'n6':('The 12-Bar Jam','The 12-Bar Jam'),'n7':('How You Hit It','How You Hit It'),'n8':('Open D Tuning','Open D Tuning'),
     'n9':('Pluck a Chord','Pluck a Chord'),'n10':('Where You Strum','Where You Strum')}
    IDS=['r0']+['r%d'%i for i in range(1,7)]+['p%d'%i for i in range(1,7)]+['c%d'%i for i in range(1,7)]+['i%d'%i for i in range(1,7)]+['a%d'%i for i in range(1,7)]+['n%d'%i for i in range(1,11)]
    TRKIDS={'rock':['r0']+['r%d'%i for i in range(1,7)],'punk':['p%d'%i for i in range(1,7)],'craft':['c%d'%i for i in range(1,7)],'mid':['i%d'%i for i in range(1,7)],'adv':['a%d'%i for i in range(1,7)],'next':['n%d'%i for i in range(1,11)]}
    TRACKS={'rock':'Lead Guitar','punk':'Rhythm & Riffs','craft':'Chords & Ears','mid':'More Tools','adv':'Advanced','next':'Next Steps'}
    SRC={'r1':'Lead Guitar · ch.1','p1':'Rhythm & Riffs · p.9','c1':'Chords & Ears · lesson 1','i1':'More Tools · lesson 1','a1':'Advanced · lesson 1'}
    OLDLBL=['Rock Lead','Punk Rhythm','Chords, Rhythm','Level Up']
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    # A: saved progress from before the rename (ids only), XP, and a saved review item
    ca=b.new_context(viewport={'width':1280,'height':900});ca.add_init_script(full+"localStorage.setItem('guitared_mastered',JSON.stringify(['r1','p1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:250,best:0,hwbest:0,streak:0,last:'',done:''}));localStorage.setItem('guitared_review',JSON.stringify({'quiz:r1':{kind:'quiz',ref:'r1',due:'2020-01-01',reps:0,lapses:0,last:''}}));localStorage.setItem('guitared_steps',JSON.stringify(['tuner']));")
    pa=ca.new_page();ea=[];pa.on('pageerror',lambda e:ea.append(str(e)));pa.goto(U);pa.wait_for_timeout(1300)
    a=pa.evaluate("""()=>{const L=window.__gtdLessonNames,all=L.all();
      const introBtn=document.querySelector('#stage .intro button[data-id=r0]');
      const stored=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);stored.push(k+'='+(localStorage.getItem(k)||''))}
      return {all:all,findOld:L.find('Note Map'),findNew:L.find('Find Any Note'),find2:L.find('pentatonic engine'),find3:L.find('The 5-Note'),findNone:L.find('zzz'),findEmpty:L.find(''),
        alias:L.alias,title:L.title('r1'),old:L.old('r1'),titleN:L.title('n1'),
        trk:[...document.querySelectorAll('#tracks .trk')].map(x=>({t:x.dataset.t,txt:x.textContent.trim()})),
        heroH1:document.querySelector('.hero h1').textContent,heroP:document.querySelector('.hero p').textContent,
        foot:document.querySelector('footer span').textContent,
        introBtn:introBtn?introBtn.textContent:'',prog:document.getElementById('lprog').textContent,
        stored:stored.join('\\n'),rqL:document.getElementById('rqList')?document.getElementById('rqList').textContent:'',
        m:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:(JSON.parse(localStorage.getItem('guitared_prof')||'{}').xp)||0}}""")
    got={x['id']:(x['t'],x['was']) for x in a['all']}
    ok('Rename: the map holds all 41 lesson ids with the new title and the old title as alias', [x['id'] for x in a['all']]==IDS and len(got)==41 and all(got.get(k)==v for k,v in NEW.items()),{k:(got.get(k),NEW[k]) for k in NEW if got.get(k)!=NEW[k]})
    ok('Rename: lesson source lines use the new track names', all(x['src']==SRC.get(x['id'],x['src']) for x in a['all']) and [x['src'] for x in a['all'] if x['id'] in SRC]==[SRC[k] for k in ['r1','p1','c1','i1','a1']] and not any(o in x['src'] for x in a['all'] for o in OLDLBL),{'r1':[x['src'] for x in a['all'] if x['id']=='r1'],'p1':[x['src'] for x in a['all'] if x['id']=='p1']})
    ok('Rename: an old title still finds the lesson, a new title finds it too, and the alias map holds the 30 old titles', a['findOld']==['r1'] and a['findNew']==['r1'] and a['find2']==['r2'] and a['find3']==['r2'] and a['findNone']==[] and a['findEmpty']==[] and a['alias'].get('Note Map & Warm-Up')=='r1' and a['alias'].get('Pentatonic Substitutions')=='a5' and a['alias'].get('Power Chords & Fragments')=='p1' and len(a['alias'])==30 and a['title']=='Find Any Note' and a['old']=='Note Map & Warm-Up' and a['titleN']=='Scale Recipe',{'f':a['findOld'],'al':len(a['alias'])})
    ok('Tracks: the six filter buttons use the new names and keep their data-t keys', [x['t'] for x in a['trk']]==['rock','punk','craft','mid','adv','next'] and all(TRACKS[x['t']] in x['txt'] for x in a['trk']) and not any(o in ' '.join(x['txt'] for x in a['trk']) for o in OLDLBL),a['trk'])
    ok('Hero and footer: new track names, 41 lessons and six tracks', 'Six tracks' in a['heroH1'] and 'Forty-one lessons' in a['heroH1'] and all(n in a['heroP'] for n in ['Lead Guitar','Rhythm & Riffs','Next Steps','41 in all','Rhythm Highway (a scrolling note lane)']) and not any(o in a['heroP']+a['foot'] for o in OLDLBL) and a['foot'].find('Lead Guitar + Rhythm & Riffs + 29 original lessons including Next Steps')>=0 and '41 lessons' in a['foot'],{'h1':a['heroH1'],'p':a['heroP'],'f':a['foot']})
    ok('Saved data: mastery, XP and review keep working by id, and no saved value stores a lesson title', a['m']==['r1','p1'] and a['xp']==250 and a['prog']=='2 / 41 mastered' and a['stored'].find('Note Map')<0 and a['stored'].find('Find Any Note')<0 and a['stored'].find('Rock Lead')<0 and 'Quiz · Find Any Note' in a['rqL'] and 'Note Map' not in a['rqL'],{'m':a['m'],'xp':a['xp'],'prog':a['prog'],'rq':a['rqL'][:80],'intro':a['introBtn']})
    ok('Studio intro button reads the shown title from the data', 'Start with Day One' in a['introBtn'],a['introBtn'])
    # lesson list: new titles in the text, old title kept as data-alias, ids unchanged, mastered marks kept
    lists={}
    for tk in TRACKS:
        pa.evaluate("document.querySelector('#tracks .trk[data-t=%s]').click()"%tk);pa.wait_for_timeout(180)
        lists[tk]=pa.evaluate("()=>[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim(),alias:x.dataset.alias||'',cls:x.className}))")
    good_list=all([x['id'] for x in lists[tk]]==TRKIDS[tk] for tk in TRACKS)
    txt_ok=all((NEW[x['id']][0] in x['txt']) and (x['id'] in ('r0','n1','n2','n3','n4','n5','n6','n7','n8','n9','n10') or NEW[x['id']][1] not in x['txt']) and x['alias']==NEW[x['id']][1] for tk in TRACKS for x in lists[tk])
    ok('Lesson list: shows the new title, keeps the id and the old title as data-alias', good_list and txt_ok and 'done' in lists['rock'][1]['cls'] and 'done' in lists['punk'][0]['cls'] and '{' not in lists['rock'][1]['txt'],{'r0':lists['rock'][0],'r1':lists['rock'][1],'i1':lists['mid'][0],'a6':lists['adv'][5],'n1':lists['next'][0]})
    pa.evaluate("document.querySelector('#tracks .trk[data-t=rock]').click()");pa.wait_for_timeout(180)
    pa.click('#llist .li[data-id=r1]');pa.wait_for_timeout(350)
    r1=pa.evaluate("""()=>({title:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,foot:document.querySelector('#pLearn .foot .sub').textContent,hash:location.hash,body:document.querySelector('#stage').textContent})""")
    ok('Open lesson r1: hero, source line and footer show Find Any Note and Lead Guitar, now lesson 2', r1['title']=='Find Any Note' and r1['src'].startswith('Lead Guitar · ch.1 · lesson 2') and 'Condensed from Lead Guitar · ch.1' in r1['foot'] and r1['hash']=='#studio/r1/learn' and 'Note Map & Warm-Up' not in r1['body'] and 'Rock Lead' not in r1['body'],r1['title']+' | '+r1['src'])
    ok('Rename: no JS errors on the seeded page',not ea,ea)
    ca.close()
    # B: quiz result next-lesson line reads the shown title; mastery pays XP as before
    cb=b.new_context(viewport={'width':1280,'height':900});cb.add_init_script(full+"localStorage.setItem('guitared_startHere','true');")
    pb=cb.new_page();eb=[];pb.on('pageerror',lambda e:eb.append(str(e)));pb.goto(U);pb.wait_for_timeout(1300)
    pb.click('#tracks .trk[data-t=rock]');pb.wait_for_timeout(200);pb.click('#llist .li[data-id=r1]');pb.wait_for_timeout(350);pb.click('.tab[data-p=prove]');pb.wait_for_timeout(350)
    qok=True;qseen=[]
    for qi in range(3):
        cnt=pb.evaluate("document.querySelector('#qin .cnt').textContent")
        qseen.append(cnt)
        if qi<2: pb.click('#qin .opt[data-i="0"]')
        else: pb.evaluate("()=>document.querySelector('#qneck .dg[data-s=\"0\"][data-f=\"1\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        pb.wait_for_timeout(220)
        fb=pb.evaluate("()=>({good:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent.slice(0,30)})")
        if not fb['good']:
            ok('Rename: quiz question %d of r1 marked correct'%(qi+1),False,fb);qok=False;break
        pb.click('#qfoot button[data-a=qnext]');pb.wait_for_timeout(220)
    qr=pb.evaluate("""()=>({txt:document.querySelector('#qin .res')?document.querySelector('#qin .res').textContent:'',next:document.querySelector('#qin .res button[data-id]')?document.querySelector('#qin .res button[data-id]').textContent:'',mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,toast:document.getElementById('toasts')?document.getElementById('toasts').textContent:'',badge:document.querySelector('#stage .badge').textContent})""")
    ok('Quiz result: the next-lesson line reads the shown title from the data (Next: 🍕 The 5-Note Scale.)', qok and qseen==['QUESTION 1 / 3','QUESTION 2 / 3','QUESTION 3 / 3'] and 'LESSON MASTERED' in qr['txt'] and 'Next: 🍕 The 5-Note Scale.' in qr['txt'] and 'The Pentatonic Engine' not in qr['txt'] and qr['next']=='Next lesson →' and 'r1' in qr['mastered'] and 30<=qr['xp']<=36 and qr['badge']=='✅ Mastered',{'q':qseen,'next':qr['txt'][-60:],'xp':qr['xp']})
    ok('Rename: no JS errors during the quiz run',not eb,eb)
    cb.close()
    # C: first-run card reads the shown titles from the data
    cc=b.new_context(viewport={'width':1280,'height':900});cc.add_init_script(full)
    pc=cc.new_page();ec=[];pc.on('pageerror',lambda e:ec.append(str(e)));pc.goto(U);pc.wait_for_timeout(1300)
    fs=pc.evaluate("""()=>{const li=[...document.querySelectorAll('#fSteps li')];return {shown:!document.getElementById('startHere').hidden,steps:li.map(x=>x.textContent),btns:li.map(x=>{const b=x.querySelector('button');return b?b.textContent:''})}}""")
    ok('First-run card: first notes and first chord read the shown titles from the data (step 3 opens Day One)', fs['shown'] and len(fs['steps'])==5 and 'Lesson 1: Day One' in fs['steps'][2] and 'first chord in Power Chords' in fs['steps'][3] and fs['btns'][2]=='Start lesson 1' and fs['btns'][3]=='Open Power Chords' and 'Note Map' not in ' '.join(fs['steps']),{'steps':fs['steps'][2:4],'btns':fs['btns'][2:4]})
    ok('Rename: no JS errors on the first-run card',not ec,ec)
    cc.close()
    # D: tour next-up uses the shown title and new source line
    cd=b.new_context(viewport={'width':1280,'height':900});cd.add_init_script(full+"localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_steps',JSON.stringify(['tuner']));localStorage.setItem('guitared_mastered',JSON.stringify(['r0','r1']));")
    pd=cd.new_page();ed=[];pd.on('pageerror',lambda e:ed.append(str(e)));pd.goto(U);pd.wait_for_timeout(1300)
    nup=pd.evaluate("""()=>({shown:document.getElementById('guide').offsetParent!==null,title:document.getElementById('nupTitle').textContent,meta:document.getElementById('nupMeta').textContent,card:!document.getElementById('startHere').hidden})""")
    ok('Guide next step: a lesson shows its new title and new track name (Lesson 1 — Power Chords)', nup['shown'] and not nup['card'] and nup['title']=='Lesson 1 — Power Chords' and 'Rhythm & Riffs · p.9' in nup['meta'],nup)
    ok('Rename: no JS errors on the guide page',not ed,ed)
    cd.close()
    # E: source text files use the new names (README, tour, docs pack)
    rd=open(str(Path(ROOT,'README.txt')),encoding='utf-8').read();tr=open(str(Path(ROOT,'src','js','25-learn-guide-tour.js')),encoding='utf-8').read();doc=open(str(Path(ROOT,'docs','new-lessons-berklee.md')),encoding='utf-8').read()
    ok('README: new track names and Power Chords in the start card', all(n in rd for n in ['Lead Guitar (7)','Rhythm & Riffs (6)','Chords & Ears (6)','More Tools (6)','Advanced (6)','Next Steps (10)','First chord (Power Chords)']) and not any(o in rd for o in OLDLBL))
    ok('Tour text: counts say 41 lessons and six tracks, and lesson steps take the title from the data', 'Thirty lessons' not in tr and 'five tracks' not in tr and 'Forty-one lessons, six tracks' in tr and 'ten in Next Steps' in tr and 'if(s.id){const l=byId(s.id);if(l)s.t=l.t}' in tr)
    ok('Docs pack: lessons 2-10 use the new titles and old pack names are gone', all(n in doc for n in ['## Lesson 2: One Scale, Every Position','## Lesson 3: 3-Note Chord Slide','## Lesson 4: The 4th Wheel','## Lesson 5: Make It Groove','## Lesson 6: The 12-Bar Jam','## Lesson 7: How You Hit It','## Lesson 8: Open D Tuning','## Lesson 9: Pluck a Chord (bonus)','## Lesson 10: Where You Strum (bonus)','## Lesson 1: Scale Recipe']) and not any(o in doc for o in ['Position Trainer','Triad Slide','Cycle of 4ths Wheel','Rhythm Tools','12-Bar Blues Jam','Attack Explorer','Fingerstyle Arpeggio','Strum Spot']))

@group('p19', 'Learn tab style filter: tags per lesson, chips, track plus style, saved style, counts')
def group_p19(p, b):
    # v2.13.15: style tags on every lesson and a style filter row under the track chips
    ALLS=['rock','metal','punk','blues','country','funk','pop','acoustic','jazz']
    LABELS=['All','Rock','Metal','Punk','Blues','Country','Funk','Pop','Acoustic','Jazz']
    KEYS=['all']+ALLS
    TRKIDS=['rock','punk','craft','mid','adv','next']
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    seed=full+"localStorage.setItem('guitared_mastered',JSON.stringify(['r4','p1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:200,best:0,hwbest:0,streak:0,last:'',done:''}));localStorage.setItem('guitared_steps',JSON.stringify(['tuner']));"
    ca=b.new_context(viewport={'width':1280,'height':900});ca.add_init_script(seed)
    pa=ca.new_page();ea=[];pa.on('pageerror',lambda e:ea.append(str(e)));pa.goto(U);pa.wait_for_timeout(1300)
    S="""()=>({chips:[...document.querySelectorAll('#styles .stl')].map(x=>({s:x.dataset.s,txt:x.textContent.trim(),on:x.classList.contains('on')})),
      counts:[...document.querySelectorAll('#tracks .trk')].map(x=>+x.querySelector('u').textContent),
      list:[...document.querySelectorAll('#llist .li')].map(x=>x.dataset.id),items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim(),cls:x.className})),
      empty:document.querySelector('#llist .lempty')?document.querySelector('#llist .lempty').textContent:'',
      lprog:document.getElementById('lprog').textContent,mchip:document.getElementById('mchip').textContent,
      onTrack:(()=>{const b=document.querySelector('#tracks .trk.on');return b?b.dataset.t:''})(),
      hash:location.hash,studio:document.getElementById('studio').classList.contains('open'),
      intro:!!document.querySelector('#stage .intro'),r1title:(document.querySelector('#stage .lh h3')||{}).textContent||'',
      style:localStorage.getItem('guitared_style'),m:localStorage.getItem('guitared_mastered'),xp:(JSON.parse(localStorage.getItem('guitared_prof')||'{}').xp)||0})"""
    a=pa.evaluate(S)
    data=pa.evaluate("()=>window.__gtdLessonNames.all()")
    tags={x['id']:x['styles'] for x in data}
    tags_ok=len(data)==41 and all(2<=len(tags.get(x['id'],[]))<=4 for x in data) and all(all(t in ALLS for t in x['styles']) and len(set(x['styles']))==len(x['styles']) for x in data)
    used=set(t for x in data for t in x['styles'])
    ok('Style tags: every lesson has 2 to 4 valid tags from the one list, and all nine styles are used', tags_ok and used==set(ALLS) and tags['r0']==['rock','pop','blues'] and tags['p1']==['rock','metal','punk'] and tags['c1']==['rock','pop','country','acoustic'] and tags['n1']==['pop','rock','country'] and tags['n2']==['rock','blues','metal'] and tags['n3']==['rock','pop','blues'] and tags['n4']==['jazz','country','pop'] and tags['n5']==['funk','rock','pop'] and tags['n6']==['blues','rock','punk'] and tags['n7']==['rock','metal','punk'] and tags['n8']==['acoustic','blues','rock'] and tags['n9']==['acoustic','country','pop'] and tags['n10']==['acoustic','country','rock'] and not any(w in x['t'].lower() for x in data for w in ALLS),{k:tags[k] for k in ['r1','p1','c1','i1','a1','n1','n2','n3','n4','n5']})
    ok('Style chips: All plus the nine styles in order, All is the default', [x['s'] for x in a['chips']]==KEYS and [x['txt'] for x in a['chips']]==LABELS and [x['s'] for x in a['chips'] if x['on']]==['all'],a['chips'])
    ok('All is the default: 41 lessons counted, track counts and full rock list with Day One first', a['list']==['r0','r1','r2','r3','r4','r5','r6'] and a['counts']==[7,6,6,6,6,10] and a['lprog']=='2 / 41 mastered' and a['mchip']=='🎓 2/41 mastered' and a['onTrack']=='rock' and a['style'] is None,{'c':a['counts'],'p':a['lprog'],'m':a['mchip']})
    # pick Metal: only rock lessons tagged metal, counts follow the style across all tracks
    pa.evaluate("document.querySelector('#styles .stl[data-s=metal]').click()");pa.wait_for_timeout(250)
    m=pa.evaluate(S)
    ok('Metal: rock list shows only r2, r4 and r5; the mastered marks stay on r4', m['list']==['r2','r4','r5'] and 'done' in m['items'][1]['cls'] and 'All Boxes' not in ' '.join(x['txt'] for x in m['items']) and [x['s'] for x in m['chips'] if x['on']]==['metal'],m['list'])
    ok('Metal: track chip counts follow the style (3, 3, 0, 2, 4, 2) and split the 14 lessons in the count line', m['counts']==[3,3,0,2,4,2] and sum(m['counts'])==14 and m['lprog'].endswith('/ 14 mastered') and m['mchip'].endswith('/14 mastered'),m['counts'])
    ok('Metal: lesson count line and mastered chip follow the style (2 / 14)', m['lprog']=='2 / 14 mastered' and m['mchip']=='🎓 2/14 mastered',m['lprog']+' | '+m['mchip'])
    ok('Style is saved in localStorage (guitared_style) and old saved progress is unchanged', m['style']=='"metal"' and m['m']=='["r4","p1"]' and m['xp']==200,{'style':m['style'],'m':m['m'],'xp':m['xp']})
    # track and style work together; an empty track shows a note
    pa.evaluate("document.querySelector('#tracks .trk[data-t=craft]').click()");pa.wait_for_timeout(200)
    e=pa.evaluate(S)
    ok('Craft + Metal: no lessons, a short note shows and the style counts stay', e['onTrack']=='craft' and e['list']==[] and 'No lessons in this track with this style' in e['empty'] and e['lprog']=='2 / 14 mastered' and e['mchip']=='🎓 2/14 mastered' and e['counts']==[3,3,0,2,4,2],{'list':e['list'],'empty':e['empty'][:50],'lprog':e['lprog']})
    # switch style with a track still picked: Country on Craft
    pa.evaluate("document.querySelector('#styles .stl[data-s=country]').click()");pa.wait_for_timeout(220)
    c=pa.evaluate(S)
    ok('Craft + Country: shows c1, c5 and c6; counts show 0 / 12 mastered', c['list']==['c1','c5','c6'] and c['counts']==[3,0,3,2,0,4] and c['lprog']=='0 / 12 mastered' and c['mchip']=='🎓 0/12 mastered' and not c['empty'],{'list':c['list'],'counts':c['counts'],'l':c['lprog']})
    pa.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");pa.wait_for_timeout(200)
    nx=pa.evaluate(S)
    ok('Next Steps + Country: shows Scale Recipe, The 4th Wheel, Pluck a Chord and Where You Strum', nx['list']==['n1','n4','n9','n10'] and 'Scale Recipe' in nx['items'][0]['txt'] and 'The 4th Wheel' in nx['items'][1]['txt'] and 'Pluck a Chord' in nx['items'][2]['txt'] and 'Where You Strum' in nx['items'][3]['txt'] and nx['lprog']=='0 / 12 mastered',nx['list'])
    pa.evaluate("document.querySelector('#styles .stl[data-s=pop]').click()");pa.wait_for_timeout(200)
    pp=pa.evaluate(S)
    ok('Next Steps + Pop: shows Scale Recipe, 3-Note Chord Slide, The 4th Wheel, Make It Groove and Pluck a Chord, and the pop totals are 16 lessons', pp['list']==['n1','n3','n4','n5','n9'] and '3-Note Chord Slide' in pp['items'][1]['txt'] and 'The 4th Wheel' in pp['items'][2]['txt'] and 'Make It Groove' in pp['items'][3]['txt'] and 'Pluck a Chord' in pp['items'][4]['txt'] and pp['lprog']=='0 / 16 mastered' and pp['mchip']=='🎓 0/16 mastered' and pp['counts']==[1,1,6,3,0,5],{'c':pp['counts'],'l':pp['lprog']})
    # reload: the last picked style (set to Country now) comes back, progress is untouched
    pa.evaluate("document.querySelector('#styles .stl[data-s=country]').click()");pa.wait_for_timeout(200)
    pa.reload();pa.wait_for_timeout(1300)
    rl=pa.evaluate(S)
    ok('Reload: the saved style (Country) returns, rock lists r1, r2 and r3 (Day One has no country tag), progress is unchanged', [x['s'] for x in rl['chips'] if x['on']]==['country'] and rl['onTrack']=='rock' and rl['list']==['r1','r2','r3'] and rl['counts']==[3,0,3,2,0,4] and rl['lprog']=='0 / 12 mastered' and rl['mchip']=='🎓 0/12 mastered' and rl['m']=='["r4","p1"]' and rl['xp']==200,{'list':rl['list'],'l':rl['lprog'],'c':rl['counts']})
    # open lesson rules: a lesson in the new style stays open; one outside it closes
    pa.evaluate("document.querySelector('#styles .stl[data-s=all]').click()");pa.wait_for_timeout(200)
    pa.click('#llist .li[data-id=r1]');pa.wait_for_timeout(350)
    pa.evaluate("document.querySelector('#styles .stl[data-s=blues]').click()");pa.wait_for_timeout(250)
    op=pa.evaluate(S)
    ok('Style change keeps an open lesson that matches (r1 has blues)', op['studio'] and op['r1title']=='Find Any Note' and op['hash']=='#studio/r1/learn' and op['list']==['r0','r1','r2','r3'],{'h':op['hash'],'t':op['r1title'],'l':op['list']})
    pa.evaluate("document.querySelector('#styles .stl[data-s=metal]').click()");pa.wait_for_timeout(250)
    cl=pa.evaluate(S)
    ok('Style change closes an open lesson that does not match (r1 has no metal)', (not cl['studio']) and cl['hash']=='#studio' and cl['intro'] and cl['list']==['r2','r4','r5'],{'h':cl['hash'],'s':cl['studio'],'i':cl['intro'],'l':cl['list']})
    pa.set_viewport_size({'width':390,'height':844});pa.wait_for_timeout(200)
    ov=pa.evaluate("()=>{const s=document.getElementById('styles');const w=document.getElementById('tracks');return {sw:s.scrollWidth,cw:s.clientWidth,tw:w.scrollWidth,tcw:w.clientWidth,kids:s.querySelectorAll('.stl').length}}")
    ok('Style chips wrap and fit a 390 px window without sideways overflow', ov['sw']<=ov['cw']+2 and ov['tw']<=ov['tcw']+2 and ov['kids']==10,ov)
    ok('Style filter: no JS errors',not ea,ea)
    ca.close()
    # unknown saved style and unreadable saved style both fall back to All; old data still loads
    for bad in ['"bogus"','not-json']:
        cb=b.new_context(viewport={'width':1280,'height':900});cb.add_init_script(full+"localStorage.setItem('guitared_mastered',JSON.stringify(['c1']));localStorage.setItem('guitared_style',%s);"%repr(bad))
        pb=cb.new_page();eb=[];pb.on('pageerror',lambda e:eb.append(str(e)));pb.goto(U);pb.wait_for_timeout(1300)
        fb=pb.evaluate(S)
        ok('Saved style %s falls back to All with old progress intact'%bad, [x['s'] for x in fb['chips'] if x['on']]==['all'] and fb['list']==['r0','r1','r2','r3','r4','r5','r6'] and fb['counts']==[7,6,6,6,6,10] and fb['lprog']=='1 / 41 mastered' and fb['mchip']=='🎓 1/41 mastered' and fb['m']=='["c1"]' and not eb,{'on':[x['s'] for x in fb['chips'] if x['on']],'l':fb['lprog'],'err':eb})
        cb.close()
    # opening a lesson that the filter hides (guide next step) clears the filter to All and saves it
    ce=b.new_context(viewport={'width':1280,'height':900});ce.add_init_script(full+"localStorage.setItem('guitared_steps',JSON.stringify(['tuner']));localStorage.setItem('guitared_mastered',JSON.stringify(['r0','r1']));localStorage.setItem('guitared_style','\"jazz\"');")
    pe=ce.new_page();ee=[];pe.on('pageerror',lambda e:ee.append(str(e)));pe.goto(U);pe.wait_for_timeout(1300)
    g0=pe.evaluate("()=>({title:document.getElementById('nupTitle').textContent,style:localStorage.getItem('guitared_style'),chips:[...document.querySelectorAll('#styles .stl.on')].map(x=>x.dataset.s),list:[...document.querySelectorAll('#llist .li')].map(x=>x.dataset.id)})")
    pe.click('#nupGo');pe.wait_for_timeout(400)
    g1=pe.evaluate(S)
    ok('Opening a lesson the style filter hides (guide next step) clears the filter to All and saves it', g0['title']=='Lesson 1 — Power Chords' and g0['style']=='"jazz"' and g0['chips']==['jazz'] and g0['list']==['r4','r5','r6'] and g1['studio'] and g1['r1title']=='Power Chords' and g1['onTrack']=='punk' and g1['list']==['p1','p2','p3','p4','p5','p6'] and g1['items'][0]['cls'].find('on')>=0 and [x['s'] for x in g1['chips'] if x['on']]==['all'] and g1['style']=='"all"' and g1['counts']==[7,6,6,6,6,10] and g1['lprog']=='2 / 41 mastered' and g1['mchip']=='🎓 2/41 mastered' and g1['m']=='["r0","r1"]' and not ee,{'g0':g0,'title':g1['r1title'],'on':[x['s'] for x in g1['chips'] if x['on']],'style':g1['style'],'list':g1['list']})
    ce.close()
    # docs text
    rd=open(str(Path(ROOT,'README.txt')),encoding='utf-8').read();cl=open(str(Path(ROOT,'CHANGELOG.txt')),encoding='utf-8').read();doc=open(str(Path(ROOT,'docs','new-lessons-berklee.md')),encoding='utf-8').read()
    ct=cl.lstrip('\ufeff').find("WHAT'S NEW IN 2.13.20")
    ok('README and CHANGELOG: the 2.13.21 note is on top and the style filter docs and saved keys stay', "WHAT'S NEW IN 2.13.21" in rd and "WHAT'S NEW IN 2.13.20" in rd and 'Make It Groove' in rd and 'guitared_makeItGroove' in rd and 'guitared_makeItGroove' in cl and cl.find("WHAT'S NEW IN 2.13.21")>=0 and cl.find("WHAT'S NEW IN 2.13.21")<ct and "WHAT'S NEW IN 2.13.19" in rd and "WHAT'S NEW IN 2.13.18" in rd and "WHAT'S NEW IN 2.13.17" in rd and 'One Scale, Every Position' in rd and '3-Note Chord Slide' in rd and 'The 4th Wheel' in rd and 'Style filter: each lesson has 2 to 4' in rd and ct>=0 and ct<cl.find("WHAT'S NEW IN 2.13.19") and 'guitared_style' in cl and 'Acoustic, Jazz' in cl and 'styles:[...]' in cl and 'clears the style filter to All' in cl and 'guitared_scalePositions' in rd and 'guitared_chordSlide' in rd and 'guitared_fourthWheel' in rd and 'guitared_fourthWheel' in cl and 'hiZone' in rd,{'ct':ct})
    ok('Docs pack: all 10 new lessons list style tags, lessons 2 to 10 are marked built, and the given examples match', doc.count('Style tags:')==10 and 'Style tags: pop, rock, country.' in doc and 'Style tags: funk, rock, pop.' in doc and 'Style tags: rock, blues, metal.' in doc and 'Style tags: blues, rock, punk.' in doc and 'Style tags: acoustic, blues, rock.' in doc and 'Style tags: jazz, country, pop.' in doc and 'rock, metal, punk, blues, country, funk, pop, acoustic, jazz' in doc and 'Built in v2.13.17 as lesson n2' in doc and 'Built in v2.13.19 as lesson n3' in doc and 'Built in v2.13.20 as lesson n4' in doc and 'Built in v2.13.21 as lesson n5' in doc and 'Lessons 1 to 10 are built' in doc and 'Built in v2.13.28 as lesson n6' in doc and 'Built in v2.13.28 as lesson n10' in doc and 'not built yet' not in doc and 'Plan only' not in doc,{'n':doc.count('Style tags:')})


@group('p20', 'Next Steps lesson 2: One Scale, Every Position')
def group_p20(p, b):
    # v2.13.17: Next Steps lesson 2 (n2): positions, box widget and five new quiz types
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(full+"if(!localStorage.getItem('guitared_mastered')){localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:100,best:0,hwbest:0,streak:0,last:'',done:''}))}")
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1300)
    pg.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");pg.wait_for_timeout(250)
    lst=pg.evaluate("""()=>({items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim()})),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent,tags:__gtdLessonNames.all().filter(x=>x.id==='n2')[0].styles})""")
    ok('Lesson 2: Next Steps lists Scale Recipe, One Scale, Every Position, 3-Note Chord Slide, The 4th Wheel and Make It Groove, with 41 lessons and three style tags', [x['id'] for x in lst['items']]==['n%d'%i for i in range(1,11)] and 'Scale Recipe' in lst['items'][0]['txt'] and 'One Scale, Every Position' in lst['items'][1]['txt'] and '3-Note Chord Slide' in lst['items'][2]['txt'] and 'The 4th Wheel' in lst['items'][3]['txt'] and 'Make It Groove' in lst['items'][4]['txt'] and lst['prog']=='1 / 41 mastered' and lst['chip']=='🎓 1/41 mastered' and lst['tags']==['rock','blues','metal'],lst)
    pg.click('#llist .li[data-id=n2]');pg.wait_for_timeout(400)
    lr=pg.evaluate("""()=>({rule:document.querySelector('#pLearn .rule').textContent,why:document.querySelector('#pLearn .why').textContent,pts:document.querySelectorAll('#pLearn .pts .pt').length,extra:[...document.querySelectorAll('#lessonExtra .tip')].map(x=>x.textContent),title:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,hash:location.hash})""")
    ok('Lesson 2: the rule gives position, first-finger fret and the four-fret box', lr['title']=='One Scale, Every Position' and 'position' in lr['rule'] and 'First position is fret 1' in lr['rule'] and 'Second position is fret 2' in lr['rule'] and 'first finger fret, then +1, +2 and +3' in lr['rule'] and 'every position' in lr['rule'] and 'new part of the neck' in lr['why'] and lr['pts']==3 and lr['hash']=='#studio/n2/learn' and lr['src'].startswith('Berklee · Guitar Scale Basics'),{'rule':lr['rule'][:140],'why':lr['why'][:80]})
    ok('Lesson 2: extra examples list C major in 5th, C major in 7th and A minor pentatonic in 2nd position', len(lr['extra'])==3 and 'C major · 5th position (frets 5 to 8)' in lr['extra'][0] and 'C major · 7th position (frets 7 to 10)' in lr['extra'][1] and 'A minor pentatonic · 2nd position (frets 2 to 5)' in lr['extra'][2] and 'First finger on fret 5' in lr['extra'][0] and 'First finger on fret 7' in lr['extra'][1] and 'First finger on fret 2' in lr['extra'][2],lr['extra'])
    pg.click('.tab[data-p=watch]');pg.wait_for_timeout(250)
    wd=pg.evaluate("""()=>({dots:document.querySelectorAll('#dneck .dg').length,step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,zone:!!document.querySelector('#dneck .zone'),hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>+d.closest('.dg').dataset.f)})""")
    ok('Lesson 2: the Watch demo has three steps and starts in fifth position (frets 5 to 8)', wd['dots']>=78 and wd['step']=='STEP 1 / 3' and 'Fifth position' in wd['say'] and 'fret 5 to fret 8' in wd['say'] and wd['zone'] and len(wd['hi'])==8 and min(wd['hi'])==5 and max(wd['hi'])==8,wd)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd2=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>+d.closest('.dg').dataset.f)})")
    ok('Lesson 2: the demo moves to seventh position (frets 7 to 10)', wd2['step']=='STEP 2 / 3' and 'Seventh position' in wd2['say'] and len(wd2['hi'])==8 and min(wd2['hi'])==7 and max(wd2['hi'])==10,wd2)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(350)
    w0=pg.evaluate("""()=>{const sc=document.getElementById('npScale'),ps=document.getElementById('npPos'),s=document.getElementById('npNeck');
      return {scales:[...sc.querySelectorAll('button')].map(x=>x.textContent),scOn:sc.querySelector('button.on').dataset.sc,poss:[...ps.querySelectorAll('button')].map(x=>x.dataset.pos),posOn:ps.querySelector('button.on').dataset.pos,
       svg:!!s,dots:s?s.querySelectorAll('.dg').length:0,hi:s?[...s.querySelectorAll('.dot.hi')].map(d=>({s:+d.closest('.dg').dataset.s,f:+d.closest('.dg').dataset.f})):[],ff:!!(s&&s.querySelector('.npff')),fft:s&&s.querySelector('.npfft')?s.querySelector('.npfft').textContent:'',
       zone:!!(s&&s.querySelector('.zone')),prog:document.getElementById('npProg').textContent,msg:document.getElementById('npMsg').textContent,state:{scale:__gtdNextPos.state.scale,pos:__gtdNextPos.state.pos,step:__gtdNextPos.state.step,done:__gtdNextPos.state.done}}}""")
    hi_ok=all(5<=x['f']<=8 for x in w0['hi']) and len(w0['hi'])==16 and len(set((x['s'],x['f']) for x in w0['hi']))==16
    ok('Lesson 2 widget: scale and position pickers, fifth position default, box and first-finger fret shown', w0['scales']==['Major','Minor pent.'] and w0['scOn']=='major' and w0['poss']==['1','2','5','7'] and w0['posOn']=='5' and w0['state']=={'scale':'major','pos':5,'step':0,'done':False} and w0['svg'] and w0['dots']>=78 and hi_ok and w0['ff'] and w0['fft']=='First finger' and w0['zone'] and 'C major' in w0['msg'] and 'first finger on fret 5' in w0['msg'] and 'low to high' in w0['msg'],{'hi':len(w0['hi']),'fft':w0['fft'],'state':w0['state']})
    ok('Lesson 2 widget: progress starts at note 1 of 31 and names the next note (A on string 6, fret 5)', 'Note 1 of 31' in w0['prog'] and 'A on string 6, fret 5' in w0['prog'],w0['prog'])
    seq=pg.evaluate("__gtdNextPos.seq()")
    pg.evaluate("(o)=>document.querySelector('#npNeck g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))",seq[1]);pg.wait_for_timeout(150)
    wr=pg.evaluate("()=>({bad:document.querySelector('#npNeck .dot.bad')!==null,msg:document.getElementById('npMsg').textContent,step:__gtdNextPos.state.step})")
    ok('Lesson 2 widget: a wrong note marks red and says which note was next', wr['bad'] and 'is not next' in wr['msg'] and 'From the start, the next note is A on string 6, fret 5' in wr['msg'] and wr['step']==0,wr)
    for o in seq:
        pg.evaluate("(o)=>{const g=document.querySelector('#npNeck g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",o);pg.wait_for_timeout(35)
    pg.wait_for_timeout(200)
    fin=pg.evaluate("""()=>({done:__gtdNextPos.state.done,step:__gtdNextPos.state.step,good:document.querySelectorAll('#npNeck .dot.good').length,msg:document.getElementById('npMsg').textContent,prog:document.getElementById('npProg').textContent,xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_scalePositions')||'null')})""")
    ok('Lesson 2 widget: tapping the box up and down finishes all 31 notes, marks every box note green and pays +2 XP', fin['done'] and fin['step']==31 and fin['good']==16 and 'up and down' in fin['msg'] and '+2 XP' in fin['msg'] and '31 notes' in fin['prog'] and 100<=fin['xp']<=102 and bool(fin['saved']) and fin['saved']['scale']=='major' and fin['saved']['pos']==5,fin)
    pg.click('#npScale button[data-sc=pent]');pg.wait_for_timeout(250)
    pg.click('#npPos button[data-pos="7"]');pg.wait_for_timeout(250)
    ps=pg.evaluate("""()=>{const s=document.getElementById('npNeck');return {state:{scale:__gtdNextPos.state.scale,pos:__gtdNextPos.state.pos,step:__gtdNextPos.state.step,done:__gtdNextPos.state.done},scOn:document.querySelector('#npScale button.on').dataset.sc,posOn:document.querySelector('#npPos button.on').dataset.pos,hi:[...s.querySelectorAll('.dot.hi')].map(d=>({s:+d.closest('.dg').dataset.s,f:+d.closest('.dg').dataset.f})),fft:s.querySelector('.npfft').textContent,msg:document.getElementById('npMsg').textContent,saved:JSON.parse(localStorage.getItem('guitared_scalePositions')||'null')}}""")
    ok('Lesson 2 widget: Minor pent. and 7th position redraw the A minor pentatonic box (frets 7 to 10, 12 notes) and save the choice', ps['state']=={'scale':'pent','pos':7,'step':0,'done':False} and ps['scOn']=='pent' and ps['posOn']=='7' and len(ps['hi'])==12 and all(7<=x['f']<=10 for x in ps['hi']) and ps['fft']=='First finger' and 'A minor pentatonic' in ps['msg'] and ps['saved']['scale']=='pent' and ps['saved']['pos']==7,ps)
    gen=pg.evaluate("""()=>{const a=__gtdNextPos.gen();const types=a.map(q=>q.t==='mc'?(q.q.indexOf('Which position is this box')>=0?'box':'fretcover'):q.kind);return {n:a.length,types:types,seqs:a.filter(q=>q.t==='npos'&&q.kind==='seq').map(q=>q.root+' '+q.scale+' '+q.pos),boxSvg:a.filter(q=>q.q&&q.q.indexOf('<svg')>=0).length,fretA:a.filter(q=>q.t==='mc'&&q.q.indexOf('first finger cover')>=0).map(q=>q.o[q.a]),boxA:a.filter(q=>q.t==='mc'&&q.q.indexOf('Which position is this box')>=0).map(q=>q.o[q.a]),n1:__gtdNextSteps.gen().map(q=>q.t==='mc'?'gap':q.mode)}}""")
    ok('Lesson 2 quiz: builds 10 questions with five new types (box position, first-finger fret, major scale, minor pentatonic, first-finger tap)', gen['n']==10 and gen['types'].count('box')==2 and gen['types'].count('fretcover')==2 and gen['types'].count('seq')==4 and gen['types'].count('fret')==2 and 'C major 5' in gen['seqs'] and any('pent' in s for s in gen['seqs']) and gen['boxSvg']==2 and all(x.startswith(('First','Second','Fifth','Seventh')) for x in gen['boxA']) and all(x.startswith('Fret ') for x in gen['fretA']) and gen['n1'].count('gap')==2 and gen['n1'].count('scale')==2 and gen['n1'].count('step')==2,gen)
    pg.click('.tab[data-p=prove]');pg.wait_for_timeout(350)
    q0=pg.evaluate("()=>({cnt:document.querySelector('#qin .cnt').textContent,q:__gtdNextPos.quiz()})")
    ok('Lesson 2 quiz: the Prove phase opens question 1 of 10', q0['cnt']=='QUESTION 1 / 10' and q0['q']['i']==0,q0)
    seen=set();allok=True
    for step_i in range(10):
        q=pg.evaluate("__gtdNextPos.quiz()")
        if q['q'] and q['q']['t']=='mc':
            txt=pg.evaluate("document.querySelector('#qin .qq').textContent")
            seen.add('box' if 'Which position is this box' in txt else 'fretcover')
            pg.click('#qin .opt[data-i="%d"]'%q['q']['a'])
        else:
            kind=q['q']['kind'];seen.add('seq' if kind=='seq' else 'fret');st=q['str']
            if kind=='seq':
                for o in st['seq']:
                    pg.evaluate("(o)=>{const g=document.querySelector('#qpos g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",o);pg.wait_for_timeout(18)
            else:
                fr=st['fret']
                pg.evaluate("(f)=>{const g=document.querySelector('#qpos g[data-s=\"5\"][data-f=\"'+f+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",fr)
        pg.wait_for_timeout(200)
        fb=pg.evaluate("()=>({on:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent.slice(0,70),marks:__gtdNextPos.quiz()['marks'].slice()})")
        if not fb['on']:
            ok('Lesson 2 quiz: answer %d marked correct'%(step_i+1),False,fb);allok=False;break
        pg.click('#qfoot button[data-a=qnext]');pg.wait_for_timeout(220)
    res=pg.evaluate("""()=>({txt:document.querySelector('#qin .res')?document.querySelector('#qin .res').textContent:'',stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdNextPos.quiz()['marks'].slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_scalePositions')||'null'),badge:document.querySelector('#stage .badge')?document.querySelector('#stage .badge').textContent:''})""")
    ok('Lesson 2 quiz: a perfect quiz of ten gives 10/10 and masters the lesson for +30 XP', allok and len(res['marks'])==10 and all(res['marks']) and res['stats'][:2]==['10/10','100%'] and 'LESSON MASTERED' in res['txt'] and 'n2' in res['mastered'] and 'r1' in res['mastered'] and res['xp']>=130 and res['badge']=='✅ Mastered' and seen=={'box','fretcover','seq','fret'},res)
    ok('Lesson 2 quiz: the best score is saved with the chosen scale and position', bool(res['saved']) and res['saved']['best']==10 and res['saved']['scale']=='pent' and res['saved']['pos']==7,res['saved'])
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(200)
    pg.evaluate("()=>{const r=document.querySelector('#qin [data-a=qretry]');if(r)r.click()}");pg.wait_for_timeout(250)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(300)
    ov=pg.evaluate("()=>{const w=document.getElementById('npWrap');return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,ww:w?w.scrollWidth:0,wcw:w?w.clientWidth:0}}")
    ok('Lesson 2: the widget fits a 390 px window without sideways overflow', ov['sw']<=ov['cw']+2 and (ov['ww']==0 or ov['ww']<=ov['wcw']+2),ov)
    pg.reload();pg.wait_for_timeout(1300)
    rl=pg.evaluate("()=>({s:__gtdNextPos.state.scale,p:__gtdNextPos.state.pos,b:__gtdNextPos.state.best,m:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),n1:__gtdNextSteps.state.note})")
    ok('Lesson 2: after reload the saved scale, position and best quiz score return, and old progress is intact', rl['s']=='pent' and rl['p']==7 and rl['b']==10 and 'n2' in rl['m'] and 'r1' in rl['m'] and rl['n1'] in list('ABCDEFG'),rl)
    ok('Lesson 2: no JS errors', not errs, errs)
    c.close()


@group('p21', 'Next Steps lesson 3: 3-Note Chord Slide')
def group_p21(p, b):
    # v2.13.19: Next Steps lesson 3 (n3): triad shape slider, chord and arpeggio views, five new quiz types
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(full+"if(!localStorage.getItem('guitared_mastered')){localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:100,best:0,hwbest:0,streak:0,last:'',done:''}))}")
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1300)
    pg.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");pg.wait_for_timeout(250)
    lst=pg.evaluate("""()=>({items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim()})),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent,tags:__gtdLessonNames.all().filter(x=>x.id==='n3')[0].styles})""")
    ok('Lesson 3: Next Steps lists Scale Recipe, One Scale, Every Position, 3-Note Chord Slide, The 4th Wheel then Make It Groove, with 41 lessons and three style tags', [x['id'] for x in lst['items']]==['n%d'%i for i in range(1,11)] and '3-Note Chord Slide' in lst['items'][2]['txt'] and 'The 4th Wheel' in lst['items'][3]['txt'] and 'Make It Groove' in lst['items'][4]['txt'] and lst['prog']=='1 / 41 mastered' and lst['chip']=='🎓 1/41 mastered' and lst['tags']==['rock','pop','blues'],lst)
    pg.click('#llist .li[data-id=n3]');pg.wait_for_timeout(400)
    lr=pg.evaluate("""()=>({rule:document.querySelector('#pLearn .rule').textContent,why:document.querySelector('#pLearn .why').textContent,pts:document.querySelectorAll('#pLearn .pts .pt').length,extra:[...document.querySelectorAll('#lessonExtra .tip')].map(x=>x.textContent),title:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,hash:location.hash,deep:[...document.querySelectorAll('#pLearn .deep')].map(x=>x.textContent).join(' ')})""")
    ok('Lesson 3: the rule gives triad, 1-3-5 and the top-three-string shape, and the lesson text is complete', lr['title']=='3-Note Chord Slide' and 'triad' in lr['rule'] and 'three-note chord' in lr['rule'] and '1, the 3 and the 5' in lr['rule'] and 'fret N on strings 1 and 2, and fret N + 1 on string 3' in lr['rule'] and 'Slide the shape to change key' in lr['rule'] and 'three-note shape' in lr['why'] and lr['pts']==3 and lr['hash']=='#studio/n3/learn' and lr['src'].startswith('Berklee · Playing and Understanding Triads') and 'Waiting for a new shape for a new key' in lr['deep'] and 'Say the three notes before you play' in lr['deep'],{'rule':lr['rule'][:150],'why':lr['why'][:80]})
    ok('Lesson 3: extra examples list F major at fret 1, A major at fret 5, C major at fret 8 and E major at fret 12', len(lr['extra'])==4 and 'F major · fret 1 (frets 2-1-1)' in lr['extra'][0] and 'Strings 3 to 1: A C F' in lr['extra'][0] and 'A major · fret 5 (frets 6-5-5)' in lr['extra'][1] and 'Strings 3 to 1: C# E A' in lr['extra'][1] and 'C major · fret 8 (frets 9-8-8)' in lr['extra'][2] and 'Strings 3 to 1: E G C' in lr['extra'][2] and 'E major · fret 12 (frets 13-12-12)' in lr['extra'][3] and 'Strings 3 to 1: G# B E' in lr['extra'][3],lr['extra'])
    pg.click('.tab[data-p=watch]');pg.wait_for_timeout(250)
    wd=pg.evaluate("""()=>({dots:document.querySelectorAll('#dneck .dg').length,step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,zone:!!document.querySelector('#dneck .zone'),hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort(),labs:[...document.querySelectorAll('#dneck .dot.hi .dt')].map(x=>x.textContent).sort()})""")
    ok('Lesson 3: the Watch demo has three steps and starts with F major at fret 1 (strings 3, 2 and 1)', wd['dots']>=84 and wd['step']=='STEP 1 / 3' and 'Fret 1' in wd['say'] and 'F major' in wd['say'] and wd['zone'] and wd['hi']==[[3,2],[4,1],[5,1]] and wd['labs']==['A','C','F'],wd)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd2=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort()})")
    ok('Lesson 3: the demo slides to fret 5 (A major)', wd2['step']=='STEP 2 / 3' and 'fret 5' in wd2['say'] and 'A major' in wd2['say'] and wd2['hi']==[[3,6],[4,5],[5,5]],wd2)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd3=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort()})")
    ok('Lesson 3: the demo slides to fret 8 (C major)', wd3['step']=='STEP 3 / 3' and 'fret 8' in wd3['say'] and 'C major' in wd3['say'] and wd3['hi']==[[3,9],[4,8],[5,8]],wd3)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(350)
    w0=pg.evaluate("""()=>{const s=document.getElementById('ntNeck'),sl=document.getElementById('ntFret'),vw=document.getElementById('ntView');
      return {sl:!!sl,min:sl?sl.min:'',max:sl?sl.max:'',val:sl?sl.value:'',chord:document.getElementById('ntChord').textContent,
       views:vw?[...vw.querySelectorAll('button')].map(x=>x.textContent):[],von:vw&&vw.querySelector('button.on')?vw.querySelector('button.on').dataset.v:'',
       svg:!!s,dots:s?s.querySelectorAll('.dg').length:0,hi:s?[...s.querySelectorAll('.dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort():[],
       zone:!!(s&&s.querySelector('.zone')),labs:s?[...s.querySelectorAll('.dot.hi .dt')].map(x=>x.textContent).sort():[],
       prog:document.getElementById('ntProg').textContent,msg:document.getElementById('ntMsg').textContent,best:document.getElementById('ntBest').textContent,
       state:{fret:__gtdNextChord.state.fret,view:__gtdNextChord.state.view,best:__gtdNextChord.state.best},saved:JSON.parse(localStorage.getItem('guitared_chordSlide')||'null')}}""")
    ok('Lesson 3 widget: fret slider 1 to 12, Chord and Arpeggio views, and F major shown at fret 1', w0['sl'] and w0['min']=='1' and w0['max']=='12' and w0['val']=='1' and w0['chord']=='F major' and w0['views']==['Chord','Arpeggio'] and w0['von']=='chord' and w0['svg'] and w0['dots']>=84 and w0['zone'] and w0['hi']==[[3,2],[4,1],[5,1]] and w0['labs']==['A','C','F'] and w0['state']=={'fret':1,'view':'chord','best':0} and w0['best']=='Best quiz: —',{'hi':w0['hi'],'labs':w0['labs'],'state':w0['state']})
    ok('Lesson 3 widget: fret 1 names the chord and the three notes with their jobs (1, 3 and 5)', 'Fret 1 · F major = F (1), A (3), C (5)' in w0['prog'] and 'Chord: all three notes play together' in w0['prog'] and 'fret 2 on string 3 (A, the 3rd)' in w0['msg'] and 'fret 1 on string 2 (C, the 5th)' in w0['msg'] and 'fret 1 on string 1 (F, the root)' in w0['msg'],{'prog':w0['prog'],'msg':w0['msg']})
    pg.evaluate("()=>{const sl=document.getElementById('ntFret');sl.value=5;sl.dispatchEvent(new Event('input',{bubbles:true}))}");pg.wait_for_timeout(250)
    w5=pg.evaluate("""()=>{const s=document.getElementById('ntNeck');return {chord:document.getElementById('ntChord').textContent,prog:document.getElementById('ntProg').textContent,hi:[...s.querySelectorAll('.dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort(),labs:[...s.querySelectorAll('.dot.hi .dt')].map(x=>x.textContent).sort(),msg:document.getElementById('ntMsg').textContent,state:{fret:__gtdNextChord.state.fret,view:__gtdNextChord.state.view},saved:JSON.parse(localStorage.getItem('guitared_chordSlide')||'null')}}""")
    ok('Lesson 3 widget: the slider to fret 5 slides the shape to A major (frets 6-5-5) and saves the fret', w5['chord']=='A major' and w5['hi']==[[3,6],[4,5],[5,5]] and w5['labs']==['A','C#','E'] and 'Fret 5 · A major = A (1), C# (3), E (5)' in w5['prog'] and 'fret 6 on string 3 (C#, the 3rd)' in w5['msg'] and w5['state']=={'fret':5,'view':'chord'} and w5['saved']['fret']==5 and w5['saved']['view']=='chord',w5)
    pg.click('#ntView button[data-v=arp]');pg.wait_for_timeout(900)
    ap=pg.evaluate("()=>({view:document.querySelector('#ntView button.on').dataset.v,prog:document.getElementById('ntProg').textContent,state:__gtdNextChord.state.view,saved:JSON.parse(localStorage.getItem('guitared_chordSlide')||'null').view})")
    ok('Lesson 3 widget: the Arpeggio view says the notes play one at a time and saves the view', ap['view']=='arp' and 'Arpeggio: the notes play one at a time' in ap['prog'] and ap['state']=='arp' and ap['saved']=='arp',ap)
    pg.evaluate("()=>{const sl=document.getElementById('ntFret');sl.value=12;sl.dispatchEvent(new Event('input',{bubbles:true}))}");pg.wait_for_timeout(250)
    w12=pg.evaluate("""()=>{const s=document.getElementById('ntNeck');return {chord:document.getElementById('ntChord').textContent,prog:document.getElementById('ntProg').textContent,hi:[...s.querySelectorAll('.dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort(),labs:[...s.querySelectorAll('.dot.hi .dt')].map(x=>x.textContent).sort(),state:{fret:__gtdNextChord.state.fret,view:__gtdNextChord.state.view},saved:JSON.parse(localStorage.getItem('guitared_chordSlide')||'null')}}""")
    ok('Lesson 3 widget: the slider to fret 12 gives E major and uses fret 13 on the 3rd string', w12['chord']=='E major' and w12['hi']==[[3,13],[4,12],[5,12]] and w12['labs']==['B','E','G#'] and 'Fret 12 · E major = E (1), G# (3), B (5)' in w12['prog'] and w12['saved']['fret']==12 and w12['saved']['view']=='arp' and w12['saved']['best']==0,w12)
    # Chord sounds the three notes together; Arpeggio sounds them one at a time, low to high (dot flash timing)
    FLASH="""()=>new Promise(res=>{document.getElementById('ntPlay').click();const t0=performance.now(),seen={},order=[],counts=[];const iv=setInterval(()=>{let n=0;document.querySelectorAll('#ntNeck .dot.png').forEach(d=>{const g=d.closest('.dg'),k=g.dataset.s+'-'+g.dataset.f;n++;if(!(k in seen)){seen[k]=1;order.push(k)}});counts.push(n);if(performance.now()-t0>950){clearInterval(iv);res({order:order,counts:counts})}},15)})"""
    pg.wait_for_timeout(900)
    pg.click('#ntView button[data-v=chord]');pg.wait_for_timeout(900)
    ch=pg.evaluate(FLASH)
    ok('Lesson 3 widget: Chord view lights all three notes at once', max(ch['counts'][:5])==3 and len(ch['order'])==3,{'order':ch['order'],'early':ch['counts'][:6]})
    pg.wait_for_timeout(900)
    pg.click('#ntView button[data-v=arp]');pg.wait_for_timeout(1400)
    ar=pg.evaluate(FLASH)
    firstn=next((x for x in ar['counts'] if x>0),0)
    ok('Lesson 3 widget: Arpeggio view lights the notes one at a time, low to high (3rd, 5th, root)', firstn==1 and max(ar['counts'])>=2 and ''.join(ar['order'])=='3-134-125-12',{'order':ar['order'],'counts':ar['counts'][:12]})
    gen=pg.evaluate("""()=>{const a=__gtdNextChord.gen();const types=a.map(q=>q.t==='mc'?(q.q.indexOf('Which chord is this shape')>=0?'shape':'concept'):q.kind);return {n:a.length,types:types,shapeA:a.filter(q=>q.t==='mc'&&q.q.indexOf('Which chord is this shape')>=0).map(q=>q.o[q.a]),diag:a.filter(q=>q.q&&q.q.indexOf('<svg')>=0).length,fixedShape:a.some(q=>q.t==='mc'&&q.q.indexOf('Which chord is this shape')>=0&&q.q.indexOf('5fr')>=0&&q.o[q.a]==='A major'),fixedSlide:a.some(q=>q.t==='nchord'&&q.kind==='slide'&&q.fret===5&&q.q.indexOf('A major')>=0),fr:a.filter(q=>q.t==='nchord').map(q=>q.fret),optA:a.filter(q=>q.t==='mc'&&q.q.indexOf('Which chord is this shape')>=0).map(q=>q.o.length)}}""")
    ok('Lesson 3 quiz: builds 10 questions with five new types (shape chord, 3rd, 5th, slide, concept)', gen['n']==10 and gen['types'].count('shape')==2 and gen['types'].count('concept')==2 and gen['types'].count('third')==2 and gen['types'].count('fifth')==2 and gen['types'].count('slide')==2 and gen['diag']==2 and gen['fixedShape'] and gen['fixedSlide'] and all(1<=f<=12 for f in gen['fr']) and gen['optA']==[4,4] and len(set(gen['shapeA']))==2 and all(x.endswith(' major') for x in gen['shapeA']),gen)
    pg.click('.tab[data-p=prove]');pg.wait_for_timeout(350)
    q0=pg.evaluate("()=>({cnt:document.querySelector('#qin .cnt').textContent,q:__gtdNextChord.quiz()})")
    ok('Lesson 3 quiz: the Prove phase opens question 1 of 10', q0['cnt']=='QUESTION 1 / 10' and q0['q']['i']==0,q0)
    seen=set();allok=True
    for step_i in range(10):
        q=pg.evaluate("__gtdNextChord.quiz()")
        if q['q'] and q['q']['t']=='mc':
            txt=pg.evaluate("document.querySelector('#qin .qq').textContent")
            isbox='Which chord is this shape' in txt
            seen.add('shape' if isbox else 'concept')
            if isbox and not pg.evaluate("!!document.querySelector('.npboxq svg')"):
                allok=False
            pg.click('#qin .opt[data-i="%d"]'%q['q']['a'])
        else:
            seen.add(q['q']['kind']);st=q['str']
            pg.evaluate("(o)=>{const g=document.querySelector('#qch g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}",st)
        pg.wait_for_timeout(200)
        fb=pg.evaluate("()=>({on:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent.slice(0,70),marks:__gtdNextChord.quiz()['marks'].slice()})")
        if not fb['on']:
            ok('Lesson 3 quiz: answer %d marked correct'%(step_i+1),False,fb);allok=False;break
        pg.click('#qfoot button[data-a=qnext]');pg.wait_for_timeout(220)
    res=pg.evaluate("""()=>({txt:document.querySelector('#qin .res')?document.querySelector('#qin .res').textContent:'',stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdNextChord.quiz()['marks'].slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_chordSlide')||'null'),badge:document.querySelector('#stage .badge')?document.querySelector('#stage .badge').textContent:''})""")
    ok('Lesson 3 quiz: a perfect quiz of ten gives 10/10 and masters the lesson for +30 XP', allok and len(res['marks'])==10 and all(res['marks']) and res['stats'][:2]==['10/10','100%'] and 'LESSON MASTERED' in res['txt'] and 'n3' in res['mastered'] and 'r1' in res['mastered'] and res['xp']>=130 and res['badge']=='✅ Mastered' and seen=={'shape','concept','third','fifth','slide'},res)
    ok('Lesson 3 quiz: the best score is saved with the chosen fret and view', bool(res['saved']) and res['saved']['best']==10 and res['saved']['fret']==12 and res['saved']['view']=='arp',res['saved'])
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(200)
    pg.evaluate("()=>{const r=document.querySelector('#qin [data-a=qretry]');if(r)r.click()}");pg.wait_for_timeout(250)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(300)
    ov=pg.evaluate("()=>{const w=document.getElementById('ntWrap');return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,ww:w?w.scrollWidth:0,wcw:w?w.clientWidth:0}}")
    ok('Lesson 3: the widget fits a 390 px window without sideways overflow', ov['sw']<=ov['cw']+2 and (ov['ww']==0 or ov['ww']<=ov['wcw']+2),ov)
    pg.reload();pg.wait_for_timeout(1300)
    rl=pg.evaluate("()=>({f:__gtdNextChord.state.fret,v:__gtdNextChord.state.view,b:__gtdNextChord.state.best,m:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),n1:__gtdNextSteps.state.note,n2:__gtdNextPos.state.pos})")
    ok('Lesson 3: after reload the saved fret, view and best quiz score return, and old progress is intact', rl['f']==12 and rl['v']=='arp' and rl['b']==10 and 'n3' in rl['m'] and 'r1' in rl['m'] and rl['n1'] in list('ABCDEFG') and rl['n2'] in (1,2,5,7),rl)
    ok('Lesson 3: no JS errors', not errs, errs)
    c.close()


@group('p22', 'Next Steps lesson 4: The 4th Wheel')
def group_p22(p, b):
    # v2.13.20: Next Steps lesson 4 (n4): 12-note wheel, tap up a 4th from any start, five new quiz types
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(full+"if(!localStorage.getItem('guitared_mastered')){localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:100,best:0,hwbest:0,streak:0,last:'',done:''}))}")
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1300)
    pg.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");pg.wait_for_timeout(250)
    lst=pg.evaluate("""()=>({items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim()})),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent,tags:__gtdLessonNames.all().filter(x=>x.id==='n4')[0].styles})""")
    ok('Lesson 4: Next Steps lists ten lessons ending with Where You Strum, with 41 lessons and three style tags', [x['id'] for x in lst['items']]==['n%d'%i for i in range(1,11)] and 'The 4th Wheel' in lst['items'][3]['txt'] and 'Make It Groove' in lst['items'][4]['txt'] and lst['prog']=='1 / 41 mastered' and lst['chip']=='🎓 1/41 mastered' and lst['tags']==['jazz','country','pop'],lst)
    pg.click('#llist .li[data-id=n4]');pg.wait_for_timeout(400)
    lr=pg.evaluate("""()=>({rule:document.querySelector('#pLearn .rule').textContent,why:document.querySelector('#pLearn .why').textContent,pts:document.querySelectorAll('#pLearn .pts .pt').length,extra:[...document.querySelectorAll('#lessonExtra .tip')].map(x=>x.textContent),title:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,hash:location.hash,deep:[...document.querySelectorAll('#pLearn .deep')].map(x=>x.textContent).join(' ')})""")
    ok('Lesson 4: the rule gives a 4th as 5 frets, the string rule and all 12 notes', lr['title']=='The 4th Wheel' and '4th' in lr['rule'] and 'jump of 5 frets' in lr['rule'] and 'C up to F' in lr['rule'] and 'same fret on the next string up, plus one extra fret across the B string' in lr['rule'] and 'all 12 notes' in lr['rule'] and 'come back to the start' in lr['rule'] and 'Many songs change chord this way' in lr['why'] and lr['pts']==3 and lr['hash']=='#studio/n4/learn' and lr['src'].startswith('Berklee · Playing and Understanding Triads') and 'Counting a 4th as four frets' in lr['deep'] and 'Say the next key before you tap it' in lr['deep'],{'rule':lr['rule'][:160],'why':lr['why'][:80]})
    ok('Lesson 4: extra examples give the wheel from C, F and D and the string rule on the neck', len(lr['extra'])==4 and 'From C — C F Bb Eb Ab Db Gb B E A D G C' in lr['extra'][0] and 'From F — F Bb Eb Ab Db Gb B E A D G C F' in lr['extra'][1] and 'From D — D G C F Bb Eb Ab Db Gb B E A D' in lr['extra'][2] and 'On the neck — A on string 5, fret 5' in lr['extra'][3] and 'one extra fret across the B string' in lr['extra'][3],lr['extra'])
    pg.click('.tab[data-p=watch]');pg.wait_for_timeout(250)
    wd=pg.evaluate("""()=>({dots:document.querySelectorAll('#dneck .dg').length,step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,zone:!!document.querySelector('#dneck .zone'),hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort(),labs:[...document.querySelectorAll('#dneck .dot.hi .dt')].map(x=>x.textContent).sort()})""")
    ok('Lesson 4: the Watch demo has three steps and starts on F major at fret 1, with Bb next on the wheel', wd['dots']>=78 and wd['step']=='STEP 1 / 3' and 'Start on F major' in wd['say'] and 'fret 1' in wd['say'] and 'Up a 4th from F is Bb' in wd['say'] and wd['zone'] and wd['hi']==[[3,2],[4,1],[5,1]] and wd['labs']==['A','C','F'],wd)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd2=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort(),labs:[...document.querySelectorAll('#dneck .dot.hi .dt')].map(x=>x.textContent).sort()})")
    ok('Lesson 4: the demo slides up 5 frets to Bb major at fret 6, with Eb next', wd2['step']=='STEP 2 / 3' and 'Bb major' in wd2['say'] and 'fret 6' in wd2['say'] and 'Up a 4th from Bb is Eb' in wd2['say'] and wd2['hi']==[[3,7],[4,6],[5,6]] and wd2['labs']==['Bb','D','F'],wd2)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd3=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,hi:[...document.querySelectorAll('#dneck .dot.hi')].map(d=>[+d.closest('.dg').dataset.s,+d.closest('.dg').dataset.f]).sort(),labs:[...document.querySelectorAll('#dneck .dot.hi .dt')].map(x=>x.textContent).sort()})")
    ok('Lesson 4: the demo slides to Eb major at fret 11 and names the rest of the wheel', wd3['step']=='STEP 3 / 3' and 'Eb major' in wd3['say'] and 'fret 11' in wd3['say'] and 'Ab, Db, Gb, B, E, A, D, G and back to C' in wd3['say'] and wd3['hi']==[[3,12],[4,11],[5,11]] and wd3['labs']==['Bb','Eb','G'],wd3)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(350)
    w0=pg.evaluate("""()=>{const s=document.getElementById('nwWheel'),pk=document.getElementById('nwPick');
      return {picks:[...pk.querySelectorAll('button')].map(x=>x.textContent),on:pk.querySelector('button.on').dataset.pc,svg:!!s,dots:s?s.querySelectorAll('.dg').length:0,
       names:s?[...s.querySelectorAll('.dg .dt')].map(x=>x.textContent):[],k0:s?[...s.querySelectorAll('.dot.k0')].map(d=>+d.closest('.dg').dataset.pc):[],good:s?s.querySelectorAll('.dot.good').length:0,lines:s?s.querySelectorAll('.nwln').length:0,
       ctr:s&&s.querySelector('.nwctr')?s.querySelector('.nwctr').textContent:'',sub:s&&s.querySelector('.nwsub')?s.querySelector('.nwsub').textContent:'',
       prog:document.getElementById('nwProg').textContent,msg:document.getElementById('nwMsg').textContent,best:document.getElementById('nwBest').textContent,
       state:{start:__gtdNextWheel.state.start,path:__gtdNextWheel.state.path.slice(),best:__gtdNextWheel.state.best},saved:JSON.parse(localStorage.getItem('guitared_fourthWheel')||'null')}}""")
    ok('Lesson 4 widget: a 12-note start picker, a wheel of 12 notes and C shown as the start', w0['picks']==['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'] and w0['on']=='0' and w0['svg'] and w0['dots']==12 and w0['names']==['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'] and w0['k0']==[0] and w0['good']==0 and w0['lines']==0 and w0['ctr']=='C' and w0['sub']=='up a 4th?' and w0['state']=={'start':0,'path':[0],'best':0} and w0['saved'] is None and w0['best']=='Best quiz: —',{'k0':w0['k0'],'state':w0['state']})
    ok('Lesson 4 widget: step 1 of 12 asks for the note a 4th up from C and names the counted steps', w0['prog']=='Step 1 of 12 · Up a 4th from C.' and 'Tap the note a 4th up from C' in w0['msg'] and '5 steps clockwise on the wheel' in w0['msg'],{'prog':w0['prog'],'msg':w0['msg']})
    WHEEL="""(o)=>{document.querySelector('#nwWheel g[data-pc="'+o+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))}"""
    pg.evaluate(WHEEL,7);pg.wait_for_timeout(120)
    wr=pg.evaluate("""()=>({bad:document.querySelector('#nwWheel .dot.bad')!==null,badpc:document.querySelector('#nwWheel .dot.bad')?+document.querySelector('#nwWheel .dot.bad').closest('.dg').dataset.pc:-1,msg:document.getElementById('nwMsg').textContent,prog:document.getElementById('nwProg').textContent,path:__gtdNextWheel.state.path.slice()})""")
    ok('Lesson 4 widget: a wrong tap (G) marks red and says G is not up a 4th from C', wr['bad'] and wr['badpc']==7 and '✘ G is not up a 4th from C.' in wr['msg'] and 'Try again' in wr['msg'] and wr['path']==[0] and wr['prog']=='Step 1 of 12 · Up a 4th from C.',wr)
    pg.wait_for_timeout(950)
    for pc in [5,10,3]:
        pg.evaluate(WHEEL,pc);pg.wait_for_timeout(160)
    mid=pg.evaluate("""()=>({bad:document.querySelector('#nwWheel .dot.bad')!==null,good:[...document.querySelectorAll('#nwWheel .dot.good')].map(d=>+d.closest('.dg').dataset.pc).sort(),k0:[...document.querySelectorAll('#nwWheel .dot.k0')].map(d=>+d.closest('.dg').dataset.pc),lines:document.querySelectorAll('#nwWheel .nwln').length,ctr:document.querySelector('#nwWheel .nwctr').textContent,sub:document.querySelector('#nwWheel .nwsub').textContent,prog:document.getElementById('nwProg').textContent,msg:document.getElementById('nwMsg').textContent,path:__gtdNextWheel.state.path.slice()})""")
    ok('Lesson 4 widget: three correct taps (F, Bb, Eb) fill three notes, draw three lines and move the centre', (not mid['bad']) and sorted(mid['good'])==[3,5,10] and mid['k0']==[0] and mid['lines']==3 and mid['ctr']=='Eb' and mid['sub']=='up a 4th?' and mid['path']==[0,5,10,3],mid)
    ok('Lesson 4 widget: step 4 of 12 and the next note say Eb, up a 4th from Bb', mid['prog']=='Step 4 of 12 · Up a 4th from Eb.' and '✔ Eb is up a 4th from Bb. Next: tap the note up a 4th from Eb.' in mid['msg'],{'prog':mid['prog'],'msg':mid['msg']})
    for pc in [8,1,6,11,4,9,2,7,0]:
        pg.evaluate(WHEEL,pc);pg.wait_for_timeout(110)
    pg.wait_for_timeout(250)
    end=pg.evaluate("""()=>({prog:document.getElementById('nwProg').textContent,msg:document.getElementById('nwMsg').textContent,good:document.querySelectorAll('#nwWheel .dot.good').length,k0:[...document.querySelectorAll('#nwWheel .dot.k0')].map(d=>+d.closest('.dg').dataset.pc),lines:document.querySelectorAll('#nwWheel .nwln').length,ctr:document.querySelector('#nwWheel .nwctr').textContent,sub:document.querySelector('#nwWheel .nwsub').textContent,path:__gtdNextWheel.state.path.slice(),xp:__gtdDaily.P.xp,conf:document.querySelector('#nwConf').children.length>0})""")
    ok('Lesson 4 widget: the 12th jump closes the wheel back on C, fills all notes, draws the full star and pays +2 XP', end['prog']=='Cycle complete: C → F → Bb → Eb → Ab → Db → Gb → B → E → A → D → G → C.' and 'The 4th wheel from C is complete!' in end['msg'] and '+2 XP' in end['msg'] and '12 jumps up a 4th bring you back to C' in end['msg'] and len(end['path'])==13 and end['path'][-1]==0 and end['good']==11 and end['k0']==[0] and end['lines']==12 and end['ctr']=='✓' and end['sub']=='12 keys' and end['xp']==102 and end['conf'],{'prog':end['prog'],'msg':end['msg'],'xp':end['xp']})
    pg.evaluate("()=>document.querySelector('#nwPick button[data-pc=\"5\"]').click()");pg.wait_for_timeout(200)
    fs=pg.evaluate("""()=>({on:document.querySelector('#nwPick button.on').dataset.pc,k0:[...document.querySelectorAll('#nwWheel .dot.k0')].map(d=>+d.closest('.dg').dataset.pc),good:document.querySelectorAll('#nwWheel .dot.good').length,lines:document.querySelectorAll('#nwWheel .nwln').length,ctr:document.querySelector('#nwWheel .nwctr').textContent,path:__gtdNextWheel.state.path.slice(),prog:document.getElementById('nwProg').textContent,msg:document.getElementById('nwMsg').textContent,saved:JSON.parse(localStorage.getItem('guitared_fourthWheel')||'null')})""")
    ok('Lesson 4 widget: picking F clears the wheel, starts again at F and saves the start note', fs['on']=='5' and fs['k0']==[5] and fs['good']==0 and fs['lines']==0 and fs['ctr']=='F' and fs['path']==[5] and fs['prog']=='Step 1 of 12 · Up a 4th from F.' and 'Tap the note a 4th up from F' in fs['msg'] and fs['saved']=={'start':5,'best':0},fs)
    pg.evaluate(WHEEL,10);pg.wait_for_timeout(160)
    f1=pg.evaluate("()=>({good:[...document.querySelectorAll('#nwWheel .dot.good')].map(d=>+d.closest('.dg').dataset.pc),path:__gtdNextWheel.state.path.slice(),msg:document.getElementById('nwMsg').textContent})")
    ok('Lesson 4 widget: from F the next note is Bb (5 frets up)', f1['good']==[10] and f1['path']==[5,10] and '✔ Bb is up a 4th from F.' in f1['msg'],f1)
    gen=pg.evaluate("""()=>{const a=__gtdNextWheel.gen(),NM=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];const cat=q=>q.t==='nwheel'?'wheel':q.q.indexOf('What note is up a 4th from')>=0?'note':q.q.indexOf('Which list is the correct cycle of 4ths')>=0?'list':q.q.indexOf('Fill the gap in the cycle of 4ths')>=0?'gap':q.q.indexOf('lands on string 2')>=0?'b':'neck';
      const pick=(q,i)=>q.q.split('<b>')[i].split('</b>')[0];
      return {n:a.length,types:a.map(cat),noteQ:a.filter(q=>cat(q)==='note').map(q=>[pick(q,1),q.o[q.a],q.o.length,NM[(NM.indexOf(pick(q,1))+5)%12]]),wheelPc:a.filter(q=>q.t==='nwheel').map(q=>q.pc),
       listQ:a.filter(q=>cat(q)==='list').map(q=>[q.o,q.a]),gapQ:a.filter(q=>cat(q)==='gap').map(q=>[pick(q,1),q.o[q.a]]),mcOpts:a.filter(q=>q.t==='mc').map(q=>q.o.length),distinct:a.filter(q=>q.t==='mc').every(q=>new Set(q.o).size===q.o.length),lists4:a.filter(q=>cat(q)==='list').every(q=>new Set(q.o).size===4),neckQ:a.filter(q=>cat(q)==='neck'||cat(q)==='b').map(q=>q.o[q.a])}}""")
    ok('Lesson 4 quiz: builds 10 questions with five new types (note a 4th up, wheel tap, cycle list, gap, guitar strings)', gen['n']==10 and gen['types'].count('wheel')==2 and gen['types'].count('note')==2 and gen['types'].count('list')==2 and gen['types'].count('gap')==2 and gen['types'].count('neck')==1 and gen['types'].count('b')==1 and gen['mcOpts']==[4]*8 and gen['distinct'] and gen['lists4'] and len(set(gen['wheelPc']))==2 and all(0<=p<=11 for p in gen['wheelPc']) and 9 in gen['wheelPc'] and all(x[1]==x[3] and x[2]==4 for x in gen['noteQ']) and ['D','G'] in [x[:2] for x in gen['noteQ']] and sorted(gen['neckQ'])==['One fret higher','The same fret'],gen)
    ok('Lesson 4 quiz: the cycle list includes C, F, Bb, Eb, Ab as the right answer and the gap question is C, F, Bb, ?, Ab with Eb', any(x[0][x[1]]=='C, F, Bb, Eb, Ab' for x in gen['listQ']) and ['C, F, Bb, ?, Ab','Eb'] in gen['gapQ'],{'list':[x[0][x[1]] for x in gen['listQ']],'gap':gen['gapQ']})
    pg.click('.tab[data-p=prove]');pg.wait_for_timeout(350)
    q0=pg.evaluate("()=>({cnt:document.querySelector('#qin .cnt').textContent,q:__gtdNextWheel.quiz()})")
    ok('Lesson 4 quiz: the Prove phase opens question 1 of 10', q0['cnt']=='QUESTION 1 / 10' and q0['q']['i']==0,q0)
    seen=set();allok=True;wheelok=True
    for step_i in range(10):
        q=pg.evaluate("__gtdNextWheel.quiz()")
        if q['q'] and q['q']['t']=='mc':
            txt=pg.evaluate("document.querySelector('#qin .qq').textContent")
            k='note' if 'What note is up a 4th from' in txt else 'list' if 'Which list is the correct cycle of 4ths' in txt else 'gap' if 'Fill the gap in the cycle of 4ths' in txt else 'b' if 'lands on string 2' in txt else 'neck'
            seen.add(k)
            pg.click('#qin .opt[data-i="%d"]'%q['q']['a'])
        else:
            seen.add('wheel');st=q['str']
            dom=pg.evaluate("(o)=>({svg:!!document.getElementById('qwWheel'),dots:document.querySelectorAll('#qwWheel .dg').length,k0:[...document.querySelectorAll('#qwWheel .dot.k0')].map(d=>+d.closest('.dg').dataset.pc),ctr:document.querySelector('#qwWheel .nwctr')?document.querySelector('#qwWheel .nwctr').textContent:''})",st)
            if not (dom['svg'] and dom['dots']==12 and dom['k0']==[st['pc']]): wheelok=False
            tw=(st['pc']+5)%12
            pg.evaluate("(pc)=>document.querySelector('#qwWheel g[data-pc=\"'+pc+'\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))",tw)
        pg.wait_for_timeout(200)
        fb=pg.evaluate("()=>({on:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent,marks:__gtdNextWheel.quiz()['marks'].slice()})")
        if q['q']['t']=='nwheel' and not ('You tapped ' in fb['txt'] and 'Up a 4th from' in fb['txt']): wheelok=False
        if not fb['on']:
            ok('Lesson 4 quiz: answer %d marked correct'%(step_i+1),False,{'fb':fb['txt'][:80]});allok=False;break
        pg.click('#qfoot button[data-a=qnext]');pg.wait_for_timeout(220)
    res=pg.evaluate("""()=>({txt:document.querySelector('#qin .res')?document.querySelector('#qin .res').textContent:'',stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdNextWheel.quiz()['marks'].slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_fourthWheel')||'null'),badge:document.querySelector('#stage .badge')?document.querySelector('#stage .badge').textContent:''})""")
    ok('Lesson 4 quiz: a perfect quiz of ten gives 10/10 and masters the lesson for +30 XP', allok and wheelok and len(res['marks'])==10 and all(res['marks']) and res['stats'][:2]==['10/10','100%'] and 'LESSON MASTERED' in res['txt'] and 'n4' in res['mastered'] and 'r1' in res['mastered'] and res['xp']>=132 and res['badge']=='✅ Mastered' and seen=={'note','wheel','list','gap','neck','b'},{'seen':seen,'xp':res['xp'],'marks':res['marks']})
    ok('Lesson 4 quiz: the best score is saved with the chosen start note', bool(res['saved']) and res['saved']['best']==10 and res['saved']['start']==5,res['saved'])
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(200)
    pg.evaluate("()=>{const r=document.querySelector('#qin [data-a=qretry]');if(r)r.click()}");pg.wait_for_timeout(250)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(300)
    ov=pg.evaluate("()=>{const w=document.getElementById('nwWrap');return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,ww:w?w.scrollWidth:0,wcw:w?w.clientWidth:0}}")
    ok('Lesson 4: the widget fits a 390 px window without sideways overflow', ov['sw']<=ov['cw']+2 and (ov['ww']==0 or ov['ww']<=ov['wcw']+2),ov)
    pg.reload();pg.wait_for_timeout(1300)
    rl=pg.evaluate("()=>({s:__gtdNextWheel.state.start,p:__gtdNextWheel.state.path.slice(),b:__gtdNextWheel.state.best,m:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),n1:__gtdNextSteps.state.note,n3:__gtdNextChord.state.fret})")
    ok('Lesson 4: after reload the saved start note and best quiz score return, and old progress is intact', rl['s']==5 and rl['p']==[5] and rl['b']==10 and 'n4' in rl['m'] and 'r1' in rl['m'] and rl['n1'] in list('ABCDEFG') and 1<=rl['n3']<=12,rl)
    ok('Lesson 4: no JS errors', not errs, errs)
    c.close()

@group('p23', 'Next Steps lesson 5: Make It Groove')
def group_p23(p, b):
    # v2.13.21: Next Steps lesson 5 (n5): six rhythm presets for one phrase, mystery guess, five new quiz types
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(full+"if(!localStorage.getItem('guitared_mastered')){localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:100,best:0,hwbest:0,streak:0,last:'',done:''}))}")
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1300)
    pg.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");pg.wait_for_timeout(250)
    lst=pg.evaluate("""()=>({items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim()})),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent,tags:__gtdLessonNames.all().filter(x=>x.id==='n5')[0].styles})""")
    ok('Lesson 5: Next Steps lists ten lessons ending with Where You Strum, with 41 lessons and three style tags', [x['id'] for x in lst['items']]==['n%d'%i for i in range(1,11)] and 'Make It Groove' in lst['items'][4]['txt'] and lst['prog']=='1 / 41 mastered' and lst['chip']=='🎓 1/41 mastered' and lst['tags']==['funk','rock','pop'],lst)
    pg.click('#llist .li[data-id=n5]');pg.wait_for_timeout(400)
    lr=pg.evaluate("""()=>({rule:document.querySelector('#pLearn .rule').textContent,why:document.querySelector('#pLearn .why').textContent,pts:document.querySelectorAll('#pLearn .pts .pt').length,extra:[...document.querySelectorAll('#lessonExtra .tip')].map(x=>x.textContent),title:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,hash:location.hash,deep:[...document.querySelectorAll('#pLearn .deep')].map(x=>x.textContent).join(' ')})""")
    ok('Lesson 5: the rule gives rhythm, space and the six tools, and the lesson text is complete', lr['title']=='Make It Groove' and 'exercise' in lr['rule'] and 'Rhythm and space' in lr['rule'] and 'rests, a rhythm pattern, triplets, repeats, rests that move notes, and held notes' in lr['rule'] and 'only the timing changes' in lr['rule'] and 'A C D E G A' in lr['why'] and 'metronome' in lr['why'] and lr['pts']==3 and lr['hash']=='#studio/n5/learn' and lr['src'].startswith('Berklee · Rhythmic Variation and Development') and 'Playing every note with the same length' in lr['deep'] and 'Clap the rhythm of the plain phrase first' in lr['deep'],{'rule':lr['rule'][:160],'why':lr['why'][:80]})
    ok('Lesson 5: extra examples list the plain phrase, rests, long-short-short and the held note', len(lr['extra'])==4 and 'Plain — A C D E G A, all even notes' in lr['extra'][0] and 'Rests — A C D E · rest · G A' in lr['extra'][1] and 'Long, short, short — A (long) C D · E (long) G A' in lr['extra'][2] and 'Held note — A C D E G A (held)' in lr['extra'][3] and 'The bare phrase with no tool' in lr['extra'][0] and 'A rest after every four notes' in lr['extra'][1] and 'two groups of three notes' in lr['extra'][2] and 'chord tone of A minor' in lr['extra'][3],lr['extra'])
    pg.click('.tab[data-p=watch]');pg.wait_for_timeout(250)
    wd=pg.evaluate("""()=>({dots:document.querySelectorAll('#dneck .dg').length,step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent,hi:[...document.querySelectorAll('#dneck .dot.hi .dt')].map(x=>x.textContent).sort()})""")
    ok('Lesson 5: the Watch demo has three steps and starts on the plain A minor pentatonic phrase', wd['dots']>=78 and wd['step']=='STEP 1 / 3' and 'A minor pentatonic' in wd['say'] and 'A C D E G A' in wd['say'] and 'exercise' in wd['say'] and set(wd['hi'])==set(['A','C','D','E','G']),wd)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd2=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent})")
    ok('Lesson 5: the demo then shows the same phrase with a rest after four notes', wd2['step']=='STEP 2 / 3' and 'rest' in wd2['say'] and 'after every four notes' in wd2['say'] and 'G and A' in wd2['say'],wd2)
    pg.click('[data-a=demo-next]');pg.wait_for_timeout(200)
    wd3=pg.evaluate("()=>({step:document.getElementById('dcnt').textContent,say:document.getElementById('dsay').textContent})")
    ok('Lesson 5: the demo ends on the held chord tone (the last A)', wd3['step']=='STEP 3 / 3' and 'hold the last A' in wd3['say'] and 'chord tone of A minor' in wd3['say'],wd3)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(350)
    pct=lambda s: float(s.rstrip('%'))
    near=lambda v,x: abs(v-x)<0.06
    READ="""()=>{const pk=document.getElementById('ngPlay'),gs=document.getElementById('ngGuess'),rl=document.querySelector('#ngWrap .ngroll');
      return {title:document.querySelector('#ngWrap h2').textContent,tool:__gtdNextGroove.state.tool,mys:__gtdNextGroove.state.mys,best:__gtdNextGroove.state.best,
       keys:[...pk.querySelectorAll('button')].map(x=>x.dataset.k),labs:[...pk.querySelectorAll('button')].map(x=>x.textContent),
       on:pk.querySelector('button.on')?pk.querySelector('button.on').dataset.k:'',
       guess:[...gs.querySelectorAll('button')].map(x=>x.textContent),dis:[...gs.querySelectorAll('button')].every(x=>x.disabled),
       blocks:rl?[...rl.querySelectorAll('.ngn')].map(x=>({t:x.textContent,rest:x.classList.contains('rest'),long:x.classList.contains('long'),w:x.style.width,l:x.style.left})):[],
       ticks:rl?rl.querySelectorAll('.ngtick').length:0,
       tip:document.getElementById('ngTip').textContent,msg:document.getElementById('ngMsg').textContent,bestTxt:document.getElementById('ngBest').textContent,
       mybtn:document.getElementById('ngMystery').textContent,
       saved:JSON.parse(localStorage.getItem('guitared_makeItGroove')||'null')}}"""
    w0=pg.evaluate(READ)
    ok('Lesson 5 widget: six play buttons for the six versions, plain shown first, with the timing roll and the guess row off', w0['title']=='🎵 Make it groove' and w0['tool']=='plain' and w0['mys']=='' and w0['best']==0 and w0['keys']==['plain','rests','pattern','triplet','repeat','hold'] and w0['labs']==['▶ Plain','▶ Rests','▶ Long, short, short','▶ Triplets','▶ Repeats','▶ Held note'] and w0['on']=='plain' and w0['guess']==['Plain','Rests','Long, short, short','Triplets','Repeats','Held note'] and w0['dis'] and w0['mybtn']=='🎲 Play a mystery version' and w0['bestTxt']=='Best quiz: —' and w0['saved'] is None,{'labs':w0['labs'],'dis':w0['dis'],'st':w0['tool']})
    ok('Lesson 5 widget: the plain roll shows six even notes (A C D E G A), two beat ticks and the plain tip', [x['t'] for x in w0['blocks']]==['A','C','D','E','G','A'] and not any(x['rest'] or x['long'] for x in w0['blocks']) and all(near(pct(x['w']),16.67) for x in w0['blocks']) and pct(w0['blocks'][0]['l'])==0 and w0['ticks']==2 and w0['tip'].startswith('Plain — No tool: the bare phrase, all even notes.') and 'Tap ▶ on any version' in w0['msg'] and 'A C D E G A' in w0['msg'],{'b':w0['blocks'][:2],'tip':w0['tip'][:50]})
    pg.click('#ngPlay button[data-k="rests"]');pg.wait_for_timeout(250)
    r1=pg.evaluate(READ)
    ok('Lesson 5 widget: the Rests version is chosen, shows a rest after four notes and saves the version', r1['tool']=='rests' and r1['on']=='rests' and [x['t'] for x in r1['blocks']]==['A','C','D','E','rest','G','A'] and sum(1 for x in r1['blocks'] if x['rest'])==1 and near(pct(r1['blocks'][4]['l']),57.14) and near(pct(r1['blocks'][4]['w']),14.29) and r1['tip'].startswith('Rests — A rest after every four notes.') and r1['saved']=={'tool':'rests','best':0},r1['blocks'])
    pg.click('#ngPlay button[data-k="pattern"]');pg.wait_for_timeout(250)
    r2=pg.evaluate(READ)
    ok('Lesson 5 widget: Long, short, short shows two long notes (A and E) at 25% width each', r2['tool']=='pattern' and r2['on']=='pattern' and [x['t'] for x in r2['blocks']]==['A','C','D','E','G','A'] and [x['long'] for x in r2['blocks']]==[True,False,False,True,False,False] and near(pct(r2['blocks'][0]['w']),25) and near(pct(r2['blocks'][1]['l']),25) and near(pct(r2['blocks'][2]['w']),12.5) and r2['ticks']==3 and r2['tip'].startswith('Long, short, short — A rhythm pattern: long, short, short.'),r2['blocks'])
    pg.click('#ngPlay button[data-k="triplet"]');pg.wait_for_timeout(250)
    r3=pg.evaluate(READ)
    ok('Lesson 5 widget: Triplets fit D, E and G as three short blocks inside one beat', r3['tool']=='triplet' and r3['on']=='triplet' and [x['t'] for x in r3['blocks']]==['A','C','D','E','G','A'] and near(pct(r3['blocks'][2]['w']),13.33) and near(pct(r3['blocks'][3]['l']),53.33) and near(pct(r3['blocks'][4]['l']),66.67) and r3['ticks']==2 and r3['tip'].startswith('Triplets — A triplet: three notes in the time of two'),r3['blocks'])
    pg.click('#ngPlay button[data-k="repeat"]');pg.wait_for_timeout(250)
    r4=pg.evaluate(READ)
    ok('Lesson 5 widget: Repeats plays one note again right away (D, D)', r4['tool']=='repeat' and r4['on']=='repeat' and [x['t'] for x in r4['blocks']]==['A','C','D','D','E','G','A'] and r4['tip'].startswith('Repeats — A repeated note: D plays again right away.'),r4['blocks'])
    pg.click('#ngPlay button[data-k="hold"]');pg.wait_for_timeout(250)
    r5=pg.evaluate(READ)
    ok('Lesson 5 widget: Held note shows the last A as one long block', r5['tool']=='hold' and r5['on']=='hold' and [x['t'] for x in r5['blocks']]==['A','C','D','E','G','A'] and r5['blocks'][5]['long'] and near(pct(r5['blocks'][5]['w']),44.44) and r5['ticks']==4 and r5['saved']['tool']=='hold' and r5['tip'].startswith('Held note — A held note: the last A is a chord tone of A minor'),r5['blocks'])
    pg.click('#ngPlay button[data-k="plain"]');pg.wait_for_timeout(200)
    # mystery: a wrong guess says no and pays nothing; the right guess pays +2 XP once
    pg.click('#ngMystery');pg.wait_for_timeout(250)
    ms0=pg.evaluate("()=>({mys:__gtdNextGroove.state.mys,dis:[...document.querySelectorAll('#ngGuess button')].some(x=>x.disabled),pcls:[...document.querySelectorAll('#ngPlay button')].some(x=>x.classList.contains('p')),msg:document.getElementById('ngMsg').textContent,xp:__gtdDaily.P.xp,tool:__gtdNextGroove.state.tool})")
    ok('Lesson 5 widget: Play a mystery version picks a version, turns the guess buttons on, keeps the answer secret and marks no listen button', ms0['mys'] in ['plain','rests','pattern','triplet','repeat','hold'] and not ms0['dis'] and not ms0['pcls'] and 'Listen to the mystery version' in ms0['msg'] and ms0['xp']==100 and ms0['tool']=='plain',ms0)
    wg=next(k for k in ['plain','rests','pattern','triplet','repeat','hold'] if k!=ms0['mys'])
    pg.click('#ngGuess button[data-g="%s"]'%wg);pg.wait_for_timeout(200)
    ms1=pg.evaluate("()=>({msg:document.getElementById('ngMsg').textContent,xp:__gtdDaily.P.xp,mys:__gtdNextGroove.state.mys,tool:__gtdNextGroove.state.tool,conf:document.querySelectorAll('#ngConf *').length})")
    ok('Lesson 5 widget: a wrong guess marks nothing right, says which version it was not, and pays no XP', ms1['msg'].startswith('✘ Not ') and 'Listen again' in ms1['msg'] and ms1['xp']==100 and ms1['mys']==ms0['mys'] and ms1['tool']=='plain' and ms1['conf']==0,ms1)
    pg.click('#ngGuess button[data-g="%s"]'%ms0['mys']);pg.wait_for_timeout(250)
    ms2=pg.evaluate("()=>({msg:document.getElementById('ngMsg').textContent,xp:__gtdDaily.P.xp,mys:__gtdNextGroove.state.mys,tool:__gtdNextGroove.state.tool,dis:[...document.querySelectorAll('#ngGuess button')].every(x=>x.disabled),conf:document.querySelectorAll('#ngConf *').length,saved:JSON.parse(localStorage.getItem('guitared_makeItGroove')||'null'),toast:document.getElementById('toasts').textContent})")
    ok('Lesson 5 widget: the right guess names the version, pays +2 XP, shows confetti and saves the version', ms2['msg'].startswith('✅ Yes! That was ') and ' +2 XP.' in ms2['msg'] and ms2['xp']==102 and ms2['mys']=='' and ms2['tool']==ms0['mys'] and ms2['dis'] and ms2['conf']>0 and ms2['saved']=={'tool':ms0['mys'],'best':0} and ' +2 XP' in ms2['toast'],ms2)
    pg.click('#ngPlay button[data-k="hold"]');pg.wait_for_timeout(200)
    gen=pg.evaluate("""()=>{const a=__gtdNextGroove.gen();
      const ear=a.filter(q=>q.t==='ear'),gr=a.filter(q=>q.t==='ngrid'),hold=a.filter(q=>q.t==='mc'&&q.q.indexOf('best to hold')>=0),tf=a.filter(q=>q.t==='mc'&&q.q.indexOf('True or false')>=0),wh=a.filter(q=>q.t==='mc'&&q.q.indexOf('Which tool is that')>=0);
      return {n:a.length,ear:ear.map(q=>q.ng),earOpts:ear.map(q=>q.o.length),earA:ear.map(q=>q.o[q.a]),gr:gr.map(q=>[q.n,q.beat]),holdA:hold.map(q=>q.o[q.a]),holdO:hold.map(q=>q.o.slice().sort()),tf:tf.map(q=>[q.o[q.a],q.o.length]),tfFixed:tf.some(q=>q.q.indexOf('rhythm alone can make a plain scale sound musical')>=0&&q.o[q.a]==='True'),wh:wh.map(q=>q.o[q.a]),whFixed:wh.some(q=>q.q.indexOf('The phrase plays long, short, short')>=0&&q.o[q.a]==='A rhythm pattern'),whO:wh.map(q=>q.o.length),whIdx:wh.map(q=>q.o[q.a])}}""")
    names=['Plain','Rests','Long, short, short','Triplets','Repeats','Held note']
    holdset=sorted(gen['holdA'])
    holdok=all(sorted(o)==sorted([n,'D','F','G']) for n,o in zip(gen['holdA'],gen['holdO']))
    ok('Lesson 5 quiz: builds 10 questions with five new types (listen, rest beat, hold a chord tone, true or false, tool name)', gen['n']==10 and len(gen['ear'])==2 and 'rests' in gen['ear'] and gen['earOpts']==[6,6] and gen['earA'][gen['ear'].index('rests')]=='Rests' and all(x in names for x in gen['earA']) and len(set(gen['earA']))==2 and len(gen['gr'])==2 and [4,3] in gen['gr'] and all(n in (2,6) and bt==n//2+1 for n,bt in gen['gr'] if n!=4) and len(set(bt for _,bt in gen['gr']))==2 and 'A' in holdset and all(x in ('A','C','E') for x in holdset) and holdok and len(gen['tf'])==2 and all(x[1]==2 for x in gen['tf']) and gen['tfFixed'] and len(gen['wh'])==2 and gen['whO']==[4,4] and 'A rhythm pattern' in gen['whIdx'] and gen['whFixed'],gen)
    ok('Lesson 5 quiz: the rest question includes beat 3 after four notes, the hold question includes A, and the tool question includes long, short, short', [4,3] in gen['gr'] and 'A' in gen['holdA'] and gen['tfFixed'] and gen['whFixed'],{'gr':gen['gr'],'hold':gen['holdA'],'wh':gen['whIdx']})
    pg.click('.tab[data-p=prove]');pg.wait_for_timeout(350)
    q0=pg.evaluate("()=>({cnt:document.querySelector('#qin .cnt').textContent,q:__gtdNextGroove.quiz()})")
    ok('Lesson 5 quiz: the Prove phase opens question 1 of 10', q0['cnt']=='QUESTION 1 / 10' and q0['q']['i']==0,q0)
    seen=set();allok=True;gridok=True;earok=True
    for step_i in range(10):
        q=pg.evaluate("__gtdNextGroove.quiz()")
        qq=q['q']
        if qq and qq['t']=='ear':
            seen.add('ear')
            nopt=pg.evaluate("()=>({opts:document.querySelectorAll('#qin .opt').length,play:!!document.querySelector('#qin [data-a=ear]'),txt:document.querySelector('#qin .qq').textContent})")
            if not (nopt['opts']==6 and nopt['play'] and 'Listen to the phrase' in nopt['txt']): earok=False
            pg.click('#qin [data-a="ear"]');pg.wait_for_timeout(160)
            pg.click('#qin .opt[data-i="%d"]'%qq['a'])
        elif qq and qq['t']=='ngrid':
            seen.add('grid');st=q['str']
            dom=pg.evaluate("()=>({n:document.querySelectorAll('#qgrid button[data-b]').length,txt:[...document.querySelectorAll('#qgrid button')].map(x=>x.textContent),hint:document.querySelector('#qin .hint').textContent})")
            if not (dom['n']==4 and dom['txt']==['Beat 1','Beat 2','Beat 3','Beat 4'] and st['beat']==qq['beat'] and dom['hint']=='🎯 Two notes fit in each beat: beat 1 = A C, beat 2 = D E, beat 3 = G A.'): gridok=False
            pg.click('#qgrid button[data-b="%d"]'%st['beat'])
        else:
            txt=pg.evaluate("document.querySelector('#qin .qq').textContent")
            k='hold' if 'best to hold' in txt else 'tf' if 'True or false' in txt else 'which'
            seen.add(k)
            pg.click('#qin .opt[data-i="%d"]'%qq['a'])
        pg.wait_for_timeout(200)
        fb=pg.evaluate("()=>({on:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent,marks:__gtdNextGroove.quiz()['marks'].slice()})")
        if qq['t']=='ngrid' and not ('You tapped beat ' in fb['txt']): gridok=False
        if not fb['on']:
            ok('Lesson 5 quiz: answer %d marked correct'%(step_i+1),False,{'fb':fb['txt'][:80]});allok=False;break
        pg.click('#qfoot button[data-a=qnext]');pg.wait_for_timeout(220)
    res=pg.evaluate("""()=>({txt:document.querySelector('#qin .res')?document.querySelector('#qin .res').textContent:'',stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdNextGroove.quiz()['marks'].slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_makeItGroove')||'null'),badge:document.querySelector('#stage .badge')?document.querySelector('#stage .badge').textContent:''})""")
    ok('Lesson 5 quiz: a perfect quiz of ten gives 10/10 and masters the lesson for +30 XP', allok and gridok and earok and len(res['marks'])==10 and all(res['marks']) and res['stats'][:2]==['10/10','100%'] and 'LESSON MASTERED' in res['txt'] and 'n5' in res['mastered'] and 'r1' in res['mastered'] and res['xp']>=132 and res['badge']=='✅ Mastered' and seen=={'ear','grid','hold','tf','which'},{'seen':seen,'xp':res['xp'],'grid':gridok,'ear':earok})
    ok('Lesson 5 quiz: the best score is saved with the chosen version', bool(res['saved']) and res['saved']['best']==10 and res['saved']['tool']=='hold',res['saved'])
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(200)
    pg.evaluate("()=>{const r=document.querySelector('#qin [data-a=qretry]');if(r)r.click()}");pg.wait_for_timeout(250)
    pg.click('.tab[data-p=play]');pg.wait_for_timeout(300)
    ov=pg.evaluate("()=>{const w=document.getElementById('ngWrap'),rl=document.querySelector('#ngWrap .ngroll');return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,ww:w?w.scrollWidth:0,wcw:w?w.clientWidth:0,rw:rl?rl.scrollWidth:0,rcw:rl?rl.clientWidth:0}}")
    ok('Lesson 5: the widget and roll fit a 390 px window without sideways overflow', ov['sw']<=ov['cw']+2 and (ov['ww']==0 or ov['ww']<=ov['wcw']+2) and (ov['rw']==0 or ov['rw']<=ov['rcw']+2),ov)
    pg.reload();pg.wait_for_timeout(1300)
    rl=pg.evaluate("()=>({t:__gtdNextGroove.state.tool,b:__gtdNextGroove.state.best,mys:__gtdNextGroove.state.mys,m:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),n4:__gtdNextWheel.state.start,n1:__gtdNextSteps.state.note})")
    ok('Lesson 5: after reload the saved version and best quiz score return, and old progress is intact', rl['t']=='hold' and rl['b']==10 and rl['mys']=='' and 'n5' in rl['m'] and 'r1' in rl['m'] and 0<=rl['n4']<=11 and rl['n1'] in list('ABCDEFG'),rl)
    ok('Lesson 5: no JS errors', not errs, errs)
    c.close()


@group('p24', 'Day One: absolute beginner entry lesson (r0)')
def group_p24(p, b):
    # v2.13.22: Day One (r0) is lesson 1 in Learn and first in Lead Guitar: four parts, 4-step widget, quiz of ten
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    simple="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'simple',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    # A: first lesson, the four parts, Simple then Full view, first steps card step 3
    c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(simple)
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1300)
    st=pg.evaluate("""()=>({ids:[...document.querySelectorAll('#llist .li')].map(x=>x.dataset.id),items:[...document.querySelectorAll('#llist .li')].map(x=>x.querySelector('span').textContent.trim()),counts:[...document.querySelectorAll('#tracks .trk')].map(x=>+x.querySelector('u').textContent),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent,all:__gtdLessonNames.all().length,r0:__gtdLessonNames.all().filter(x=>x.id==='r0')[0],find:__gtdLessonNames.find('day one'),r1src:__gtdLessonNames.all().filter(x=>x.id==='r1')[0].src,steps:[...document.querySelectorAll('#fSteps li')].map(x=>({txt:x.textContent,btn:x.querySelector('button')?x.querySelector('button').textContent:'',id:x.querySelector('button')?(x.querySelector('button').dataset.id||''):''})),sub:document.getElementById('shSub').textContent,hero:document.getElementById('gwelcome').textContent,docs:document.querySelector('meta[name=description]').content})""")
    ok('Day One: it is lesson 1 in Learn and first in Lead Guitar before Find Any Note, with 41 lessons and Lead Guitar 7', st['ids'][:2]==['r0','r1'] and 'Day One' in st['items'][0] and 'Find Any Note' in st['items'][1] and st['counts']==[7,6,6,6,6,10] and st['all']==41 and st['prog']=='0 / 41 mastered' and st['chip']=='🎓 0/41 mastered' and st['r0']['t']=='Day One' and st['r0']['src']=='First day with the guitar' and st['r0']['styles']==['rock','pop','blues'] and st['find']==['r0'] and st['r1src']=='Lead Guitar · ch.1' and '41 lessons' in st['hero'] and '41 guitar lessons' in st['docs'] and 'Day One' in st['docs'],{'ids':st['ids'],'c':st['counts'],'r0':st['r0']})
    ok('Day One: the first steps card keeps 5 steps, and step 3 opens r0 and reads its title from the lesson data', len(st['steps'])==5 and st['sub'].startswith('0 / 5 done') and 'tune' in st['steps'][0]['txt'].lower() and 'Lesson 1: Day One' in st['steps'][2]['txt'] and st['steps'][2]['btn']=='Start lesson 1' and st['steps'][2]['id']=='r0' and 'first chord in Power Chords' in st['steps'][3]['txt'],st['steps'][2:4])
    pg.click('#fSteps li:nth-child(3) button');pg.wait_for_timeout(450)
    lr=pg.evaluate("""()=>{const parts=[...document.querySelectorAll('#doParts .dopart')];const svgs=[...document.querySelectorAll('#doParts .dodia-svg svg, #doParts .dbox svg')];return {hash:location.hash,title:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,open:document.getElementById('studio').classList.contains('open'),parts:parts.map(x=>({k:x.dataset.part,h:x.querySelector('h4').textContent,txt:x.querySelector('.dotxt').textContent})),next:document.querySelector('.donext').textContent,fullDisp:getComputedStyle(document.getElementById('doFull')).display,tuneBtn:parts[1]?{txt:parts[1].querySelector('[data-a=goto]').textContent,go:parts[1].querySelector('[data-a=goto]').dataset.s}:null,w:svgs.map(x=>Math.round(x.getBoundingClientRect().width)),box:[...document.querySelectorAll('#doChordBox .dot')].map(x=>({t:x.querySelector('.dt').textContent,tr:x.getAttribute('transform')})),opens:document.querySelectorAll('#doChordBox .dopen').length,boxNums:[...document.querySelectorAll('#doChordBox .dnum')].map(x=>x.textContent),neckTxt:[...document.querySelectorAll('#doParts [data-part=note] svg text')].map(x=>x.textContent),tuneNums:[...document.querySelectorAll('#doParts [data-part=tune] svg text')].map(x=>x.textContent),noteBtn:parts[2].querySelector('[data-do]').textContent,chordBtn:parts[3].querySelector('[data-do]').textContent}}""")
    P=lr['parts']
    ok('Day One: the Rule view has four short parts with the right names, a diagram each, and ends with Next: Find Any Note.', lr['open'] and lr['hash']=='#studio/r0/learn' and lr['title']=='Day One' and lr['src'].startswith('First day with the guitar · lesson 1') and [x['k'] for x in P]==['hold','tune','note','chord'] and [x['h'].split(' ',1)[1] if ' ' in x['h'] else x['h'] for x in P]==['Hold it','Tune it','Your first note','Your first chord'] and len(lr['w'])==4 and all(90<=w<=160 for w in lr['w']) and lr['next']=='Next: Find Any Note.' and lr['fullDisp']=='none',{'parts':[(x['k'],x['h']) for x in P],'w':lr['w'],'next':lr['next']})
    ok('Day One: Hold it says right leg, neck slightly up, left thumb behind the neck, right hand over the sound hole or pickups, odd on day one', all(t in P[0]['txt'] for t in ['right leg','Lift the neck slightly up','left thumb behind the neck','sound hole or the pickups','It is fine if it feels odd on day one']),P[0]['txt'])
    ok('Day One: Tune it says strings 6 to 1, reference tone, no mic and no cable, and has an Open tuner button to the Tuner tab', all(t in P[1]['txt'] for t in ['6 to 1','reference tone','No mic and no cable needed']) and lr['tuneBtn']=={'txt':'Open tuner','go':'#tuner'} and lr['tuneNums'][::2]==['6','5','4','3','2','1'] and lr['tuneNums'][1::2]==['E','A','D','G','B','e'],{'t':P[1]['txt'][-120:],'btn':lr['tuneBtn'],'n':lr['tuneNums']})
    ok('Day One: Your first note marks C on string 5 fret 3 and has a Play the note button', all(t in P[2]['txt'] for t in ['Press string 5 at fret 3','left index finger','That note is C']) and 'C' in lr['neckTxt'] and 'fret 3' in lr['neckTxt'] and '5' in lr['neckTxt'] and 'Play the note' in lr['noteBtn'],{'t':P[2]['txt'],'n':lr['neckTxt']})
    ok('Day One: Your first chord shows the E minor chord box with dots 1 and 2 on strings 5 and 4 at fret 2, four open strings, and a Play the chord button', all(t in P[3]['txt'] for t in ['E minor','index finger on string 5, fret 2','middle finger on string 4, fret 2','Leave every other string open','E B E G B E']) and lr['box']==[{'t':'1','tr':'translate(64,94)'},{'t':'2','tr':'translate(88,94)'}] and lr['opens']==4 and lr['boxNums']==['6','5','4','3','2','1'] and 'Play the chord' in lr['chordBtn'],{'box':lr['box'],'opens':lr['opens']})
    pg.evaluate("__gtdView.set('learn','full')");pg.wait_for_timeout(180)
    fu=pg.evaluate("""()=>({disp:getComputedStyle(document.getElementById('doFull')).display,txt:document.getElementById('doFull').textContent,btn:document.querySelector('#doFull [data-do=strum]').textContent})""")
    ok('Day One Full view: adds the 4-count slow strum of E minor at 60 BPM with the click', fu['disp']!='none' and '60 BPM' in fu['txt'] and 'Count 1 2 3 4' in fu['txt'] and 'four slow, even strums' in fu['txt'] and 'click keeps the beat' in fu['txt'] and 'Strum E minor' in fu['btn'] and '4 counts' in fu['btn'],{'b':fu['btn'],'t':fu['txt'][:90]})
    ok('Day One Full view: adds the tip on tuning by ear from string 6', all(t in fu['txt'] for t in ['Tip: tune by ear from string 6','fret 5 of string 6','fret 5 of string 5','fret 4 of string 4','fret 5 of string 3','fret 5 of string 2']),fu['txt'][-180:])
    pg.click('#doFull [data-do=strum]');pg.wait_for_timeout(250)
    sm=pg.evaluate("()=>({msg:document.getElementById('doStrumMsg').textContent,toast:document.getElementById('toasts').textContent})")
    ok('Day One Full view: the slow strum button plays four slow down strums at 60 BPM and says so', sm['msg']=='Strum 1, 2, 3, 4 — four slow down strums at 60 BPM.' and '60 BPM' in sm['toast'],sm)
    pg.click('#doParts [data-part=note] [data-do=note]');pg.wait_for_timeout(150);pg.click('#doParts [data-part=chord] [data-do=chord]');pg.wait_for_timeout(150)
    pg.click('#doParts [data-part=tune] [data-a=goto]');pg.wait_for_timeout(450)
    tb=pg.evaluate("()=>({tab:document.getElementById('tab-tools').classList.contains('on'),tuner:document.getElementById('tuner').offsetParent!==null})")
    ok('Day One: the Open tuner button goes to the Tuner tab, and the Play buttons run with no JS errors', tb['tab'] and tb['tuner'] and not errs,{'tb':tb,'errs':errs})
    pg.click('#tab-learn');pg.wait_for_timeout(250)
    pg.evaluate("__gtdView.set('learn','simple')");pg.wait_for_timeout(150)
    ok('Day One: switching back to Simple hides the Full extras again', pg.evaluate("getComputedStyle(document.getElementById('doFull')).display==='none'"))
    ok('Day One: no JS errors in the lesson view', not errs, errs)
    c.close()
    # B: the New to guitar path starts at r0; the guide next step opens Day One, then Find Any Note
    c2=b.new_context(viewport={'width':1100,'height':850});c2.add_init_script(full)
    p2=c2.new_page();e2=[];p2.on('pageerror',lambda e:e2.append(str(e)));p2.goto(U);p2.wait_for_timeout(1300)
    n0=p2.evaluate("()=>({title:document.getElementById('nupTitle').textContent,meta:document.getElementById('nupMeta').textContent,pathOn:document.querySelector('#paths button.on')?document.querySelector('#paths button.on').dataset.p:'',kicker:document.getElementById('nupKicker').textContent,card:!document.getElementById('startHere').hidden})")
    ok('Day One: the New to guitar path starts at Day One as lesson 1 with the first day source line', n0['pathOn']=='new' and not n0['card'] and n0['kicker']=='NEXT LESSON' and n0['title']=='Lesson 1 — Day One' and 'Stage 1/4' in n0['meta'] and 'First day with the guitar' in n0['meta'],n0)
    p2.click('#nupGo');p2.wait_for_timeout(450)
    n1=p2.evaluate("()=>({hash:location.hash,title:document.querySelector('#stage .lh h3').textContent,parts:document.querySelectorAll('#doParts .dopart').length})")
    ok('Day One: the guide next step opens r0', n1['hash']=='#studio/r0/learn' and n1['title']=='Day One' and n1['parts']==4 and not e2,(n1,e2))
    c2.close()
    c3=b.new_context(viewport={'width':1100,'height':850});c3.add_init_script(full+"localStorage.setItem('guitared_mastered',JSON.stringify(['r0']));localStorage.setItem('guitared_steps',JSON.stringify(['tuner']));")
    p3=c3.new_page();e3=[];p3.on('pageerror',lambda e:e3.append(str(e)));p3.goto(U);p3.wait_for_timeout(1300)
    n2=p3.evaluate("()=>({title:document.getElementById('nupTitle').textContent,meta:document.getElementById('nupMeta').textContent})")
    ok('Day One: after Day One is mastered, the New to guitar path moves on to Find Any Note as lesson 2', n2['title']=='Lesson 2 — Find Any Note' and 'Lead Guitar · ch.1' in n2['meta'] and not e3,(n2,e3))
    c3.close()
    # C: a fresh visitor still gets the three beginner primer cards after picking New to guitar
    c4=b.new_context(viewport={'width':1100,'height':850});c4.add_init_script("localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}))")
    p4=c4.new_page();e4=[];p4.on('pageerror',lambda e:e4.append(str(e)));p4.goto(U);p4.wait_for_timeout(1700)
    p4.click('#v26p button[data-p=new]');p4.click('#v26go');p4.wait_for_timeout(900)
    p4.click('#hcGo');p4.wait_for_timeout(1600);p4.click('#hcNo');p4.wait_for_timeout(1000)
    pr=p4.evaluate("()=>({open:document.querySelectorAll('.v26ov').length,h:document.querySelector('#pmBody h3')?document.querySelector('#pmBody h3').textContent:'',n:document.getElementById('pmBody').lastElementChild.textContent})")
    ok('Day One: the beginner primer still opens with card 1 of 3 (the six strings)', pr['open']==1 and pr['n']=='1 / 3' and 'six strings' in pr['h'].lower(),pr)
    p4.click('#pmNext');p4.wait_for_timeout(150);p4.click('#pmNext');p4.wait_for_timeout(150)
    pr3=p4.evaluate("()=>({h:document.querySelector('#pmBody h3').textContent,n:document.getElementById('pmBody').lastElementChild.textContent,next:document.getElementById('pmNext').textContent})")
    p4.click('#pmNext');p4.wait_for_timeout(450)
    ok('Day One: the primer keeps its three cards (strings, tab, finger numbers) and closes', pr3['n']=='3 / 3' and 'Finger numbers' in pr3['h'] and pr3['next']=='Done ✓' and p4.locator('.v26ov').count()==0 and not e4,(pr3,e4))
    c4.close()
    # D: the four widget steps, +2 XP once, saved state, reload, quiz of ten and 7 of 10
    c5=b.new_context(viewport={'width':1100,'height':850});c5.add_init_script(full)
    p5=c5.new_page();e5=[];p5.on('pageerror',lambda e:e5.append(str(e)));p5.goto(U);p5.wait_for_timeout(1300)
    p5.click('#llist .li[data-id=r0]');p5.wait_for_timeout(400);p5.click('.tab[data-p=play]');p5.wait_for_timeout(350)
    w0=p5.evaluate("""()=>({title:document.querySelector('#doWrap h2').textContent,rows:[...document.querySelectorAll('#doList li')].map(x=>x.querySelector('.dname').textContent),ok:document.querySelectorAll('#doList li.ok').length,hold:document.getElementById('doHold').textContent,tune:document.getElementById('doTune').textContent,note:document.getElementById('doNote').textContent,chord:document.getElementById('doChord').textContent,prog:document.getElementById('doTuneProg').textContent,msg:document.getElementById('doMsg').textContent,xp:__gtdDaily.P.xp,saved:localStorage.getItem('guitared_dayOne'),st:__gtdDayOne.state})""")
    ok('Day One widget: a 4-step list with the same four names and one button for each step, nothing ticked yet', w0['title']=='🌅 Day One' and w0['rows']==['Hold it','Tune it','Your first note','Your first chord'] and w0['ok']==0 and 'holding it' in w0['hold'] and 'Hear a string' in w0['tune'] and 'Play the note' in w0['note'] and 'Hear the chord' in w0['chord'] and w0['prog']=='0 / 6 strings heard' and 'No mic, no cable and no real guitar needed' in p5.evaluate("document.getElementById('doWrap').textContent") and w0['xp']==0 and w0['saved'] is None and w0['st']=={'hold':False,'tune':[False,False,False,False,False,False],'note':False,'chord':False,'done':False,'paid':False,'best':0},{'rows':w0['rows'],'st':w0['st']})
    p5.click('#doHold');p5.wait_for_timeout(200)
    w1=p5.evaluate("()=>({ok:document.querySelectorAll('#doList li.ok').length,st:__gtdDayOne.state,xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_dayOne')||'null')})")
    ok('Day One widget: Hold it ticks on its button, saves under guitared_dayOne and pays no XP yet', w1['ok']==1 and w1['st']['hold'] and w1['xp']==0 and w1['saved'] and w1['saved']['hold'] is True,w1)
    p5.click('#doTune');p5.wait_for_timeout(180)
    w2=p5.evaluate("()=>({prog:document.getElementById('doTuneProg').textContent,ok:document.querySelectorAll('#doList li.ok').length,tune:__gtdDayOne.state.tune,msg:document.getElementById('doMsg').textContent})")
    ok('Day One widget: Hear a string plays the strings 6 to 1 one at a time and Tune it does not tick before all 6 are heard', w2['prog']=='1 / 6 strings heard' and w2['ok']==1 and w2['tune']==[True,False,False,False,False,False] and '1 / 6' in w2['msg'],w2)
    for _ in range(4): p5.click('#doTune');p5.wait_for_timeout(110)
    w3=p5.evaluate("()=>({prog:document.getElementById('doTuneProg').textContent,ok:document.querySelectorAll('#doList li.ok').length})")
    ok('Day One widget: after 5 of 6 string tones Tune it is still open', w3['prog']=='5 / 6 strings heard' and w3['ok']==1,w3)
    p5.click('#doTune');p5.wait_for_timeout(200)
    w4=p5.evaluate("()=>({prog:document.getElementById('doTuneProg').textContent,ok:document.querySelectorAll('#doList li.ok').length,dis:document.getElementById('doTune').disabled,msg:document.getElementById('doMsg').textContent,xp:__gtdDaily.P.xp})")
    ok('Day One widget: Tune it ticks once after all 6 string tones were heard', w4['prog']=='6 / 6 strings heard' and w4['ok']==2 and w4['dis'] and 'All six strings heard' in w4['msg'] and w4['xp']==0,w4)
    p5.click('#doNote');p5.wait_for_timeout(180)
    w5=p5.evaluate("()=>({ok:document.querySelectorAll('#doList li.ok').length,st:__gtdDayOne.state,msg:document.getElementById('doMsg').textContent,xp:__gtdDaily.P.xp})")
    ok('Day One widget: Play the note ticks Your first note and says the note is C on string 5, fret 3', w5['ok']==3 and w5['st']['note'] and 'That note is C' in w5['msg'] and 'string 5, fret 3' in w5['msg'] and w5['xp']==0,w5)
    p5.click('#doChord');p5.wait_for_timeout(320)
    w6=p5.evaluate("()=>({ok:document.querySelectorAll('#doList li.ok').length,st:__gtdDayOne.state,xp:__gtdDaily.P.xp,msg:document.getElementById('doMsg').textContent,conf:document.querySelectorAll('#doConf *').length,toast:document.getElementById('toasts').textContent,tab:document.querySelector('.tab[data-p=play]').className,saved:JSON.parse(localStorage.getItem('guitared_dayOne')||'null'),badge:document.querySelector('#stage .badge').textContent})""")
    ok('Day One widget: Hear the chord finishes the four steps, pays +2 XP once, ticks the Play tab and saves the state', w6['ok']==4 and w6['st']['done'] and w6['st']['paid'] and w6['xp']==2 and 'Day One done' in w6['msg'] and '+2 XP' in w6['msg'] and w6['conf']>0 and '+2 XP' in w6['toast'] and 'done' in w6['tab'] and w6['saved']['done'] is True and w6['saved']['paid'] is True and w6['saved']['best']==0 and w6['badge']=='○ Not mastered yet',w6)
    p5.reload();p5.wait_for_timeout(1300)
    rl=p5.evaluate("()=>({st:__gtdDayOne.state,xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_dayOne')||'null'),p1:__gtdNextGroove.state.tool,n5:__gtdNextWheel.state.start})")
    ok('Day One: after reload the four steps and the paid +2 XP stay saved, and no XP is paid again', rl['st']['done'] and rl['st']['paid'] and rl['st']['hold'] and all(rl['st']['tune']) and rl['st']['note'] and rl['st']['chord'] and rl['xp']==2 and rl['saved']['done'] is True and rl['p1']=='plain' and 0<=rl['n5']<=11,rl)
    p5.evaluate("document.querySelector('#llist .li[data-id=r0]').click()");p5.wait_for_timeout(400);p5.click('.tab[data-p=play]');p5.wait_for_timeout(300)
    w7=p5.evaluate("()=>({ok:document.querySelectorAll('#doList li.ok').length,dis:[...document.querySelectorAll('#doList button')].every(x=>x.disabled),tab:document.querySelector('.tab[data-p=play]').className,msg:document.getElementById('doMsg').textContent})")
    ok('Day One widget: on reload the four steps stay ticked with their buttons disabled', w7['ok']==4 and w7['dis'] and 'done' in w7['tab'] and 'Day One done' in w7['msg'],w7)
    p5.click('.tab[data-p=prove]');p5.wait_for_timeout(350)
    gen=p5.evaluate("""()=>{const a=__gtdDayOne.gen();const types={};a.forEach(q=>{types[q.t]=(types[q.t]||0)+1});const d=a.filter(q=>q.t==='dchord'),er=a.filter(q=>q.t==='ear'),cl=a.filter(q=>q.t==='click'),mc=a.filter(q=>q.t==='mc');return {n:a.length,types:types,qs:a.map(q=>q.q),mcA:mc.map(q=>q.o[q.a]),ear:er.map(q=>[q.o[q.a],q.set,q.play,q.o.length]),click:cl.map(q=>[q.iv,q.str,q.fret,q.cfg.key]),dg:d.map(q=>q.spots)}}""")
    ok('Day One quiz: builds 10 questions of four types (multiple choice, tap the note on the neck, ear, tap the spots on a chord box)', gen['n']==10 and gen['types']=={'mc':6,'click':1,'ear':1,'dchord':2} and set(gen['types'])=={'mc','click','ear','dchord'},gen['types'])
    ok('Day One quiz: the questions come from the lesson text (thickest string, E minor fingers, first C, thumb, before you play, guitar hold, E minor spots)', 'Which string is the thickest and lowest?' in gen['qs'] and any('two fingers press E minor' in q for q in gen['qs']) and any('first note, C' in q for q in gen['qs']) and any('left thumb rests behind the neck' in q for q in gen['qs']) and any('What do you do before you play' in q for q in gen['qs']) and any('Where does the guitar sit' in q for q in gen['qs']) and any('Tap the two spots for E minor' in q for q in gen['qs']) and 'String 6 (low E)' in gen['mcA'] and 'Index on string 5, fret 2; middle on string 4, fret 2' in gen['mcA'] and 'String 5, fret 3' in gen['mcA'] and 'True' in gen['mcA'] and 'Tune the guitar' in gen['mcA'],{'qs':gen['qs'],'a':gen['mcA']})
    ok('Day One quiz: the ear question is E minor or E major, the neck tap is string 5 fret 3, and the chord-box taps are the two E minor spots and the C spot', gen['ear']==[['E minor','triMin',4,2]] and gen['click']==[[0,1,3,0]] and [{'s':1,'f':2},{'s':2,'f':2}] in gen['dg'] and [{'s':1,'f':3}] in gen['dg'],{'ear':gen['ear'],'click':gen['click'],'dg':gen['dg']})
    seen=set();allok=True;partial=True;qres=None
    for qi in range(10):
        q=p5.evaluate("__gtdDayOne.quiz()");qq=q['q'];seen.add(qq['t']);right=qi<7
        if qq['t']=='dchord':
            spots=q['str']['spots']
            if right:
                for j,sp in enumerate(spots):
                    p5.evaluate("(o)=>document.querySelector('#qbox g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))",sp);p5.wait_for_timeout(140)
                    if len(spots)==2 and j==0:
                        mid=p5.evaluate("()=>({hint:document.getElementById('qboxHint').textContent,fb:document.getElementById('fb').classList.contains('on'),found:__gtdDayOne.quiz()['str']['found'].length})")
                        if not (mid['hint'].startswith('✔ 1 / 2 spots found') and not mid['fb'] and mid['found']==1): partial=False
            else:
                p5.evaluate("()=>document.querySelector('#qbox g[data-s=\"0\"][data-f=\"1\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        elif qq['t']=='click':
            if right: p5.evaluate("()=>document.querySelector('#qneck .dg[data-s=\"1\"][data-f=\"3\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
            else: p5.evaluate("()=>document.querySelector('#qneck .dg[data-s=\"0\"][data-f=\"1\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        else:
            if qq['t']=='ear' and right: p5.click('#qin [data-a="ear"]');p5.wait_for_timeout(110)
            if right: p5.click('#qin .opt[data-i="%d"]'%qq['a'])
            else: p5.evaluate("a=>{const b=[...document.querySelectorAll('#qin .opt')].find(x=>+x.dataset.i!==a);if(b)b.click()}",qq['a'])
        p5.wait_for_timeout(230)
        fb=p5.evaluate("()=>({good:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent})")
        if fb['good']!=right or (qq['t']=='dchord' and right and fb['txt'].find('You tapped string ')<0):
            ok('Day One quiz: question %d (%s) marked as expected'%(qi+1,qq['t']),False,{'exp':right,'fb':fb['txt'][:100],'partial':partial});allok=False;break
        p5.click('#qfoot button[data-a=qnext]');p5.wait_for_timeout(230)
    qres=p5.evaluate("""()=>({txt:document.querySelector('#qin .res').textContent,stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdDayOne.quiz()['marks'].slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_dayOne')||'null'),badge:document.querySelector('#stage .badge').textContent})""")
    ok('Day One quiz: 7 of 10 masters the lesson for +30 XP, with the next-lesson line reading Find Any Note', allok and partial and qres['marks']==[True]*7+[False]*3 and qres['stats'][:2]==['7/10','70%'] and 'LESSON MASTERED' in qres['txt'] and 'Next: 🗺️ Find Any Note.' in qres['txt'] and qres['mastered']==['r0'] and qres['xp']==32 and qres['badge']=='✅ Mastered',{'marks':qres['marks'],'st':qres['stats'],'xp':qres['xp'],'partial':partial})
    ok('Day One quiz: the best score is saved with the widget state and the quiz used all four types', qres['saved']['best']==7 and qres['saved']['done'] is True and seen=={'mc','click','ear','dchord'} and qres['stats'][2]=='1/41',{'saved':qres['saved'],'seen':seen,'stats':qres['stats']})
    p5.evaluate("()=>{const r=document.querySelector('#qin [data-a=qretry]');if(r)r.click()}");p5.wait_for_timeout(280)
    for qi in range(10):
        q=p5.evaluate("__gtdDayOne.quiz()");qq=q['q']
        if qq['t']=='dchord':
            for sp in q['str']['spots']:
                p5.evaluate("(o)=>document.querySelector('#qbox g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))",sp);p5.wait_for_timeout(130)
        elif qq['t']=='click':
            p5.evaluate("()=>document.querySelector('#qneck .dg[data-s=\"1\"][data-f=\"3\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        else:
            if qq['t']=='ear': p5.click('#qin [data-a="ear"]');p5.wait_for_timeout(110)
            p5.click('#qin .opt[data-i="%d"]'%qq['a'])
        p5.wait_for_timeout(220)
        p5.click('#qfoot button[data-a=qnext]');p5.wait_for_timeout(220)
    r2=p5.evaluate("()=>({stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),xp:__gtdDaily.P.xp,saved:JSON.parse(localStorage.getItem('guitared_dayOne')||'null'),marks:__gtdDayOne.quiz()['marks'].slice()})")
    ok('Day One quiz: a perfect rerun of ten gives 10/10 and saves the best score of 10', r2['marks']==[True]*10 and r2['stats'][:2]==['10/10','100%'] and r2['saved']['best']==10 and r2['xp']==37 and r2['saved']['done'] is True,r2)
    p5.set_viewport_size({'width':390,'height':844});p5.wait_for_timeout(220)
    p5.click('.tab[data-p=learn]');p5.wait_for_timeout(300)
    ov1=p5.evaluate("()=>{const d=document.documentElement,w=document.getElementById('doParts'),s=[...document.querySelectorAll('#doParts .dodia-svg svg, #doParts .dbox svg')],b=document.querySelector('#doChordBox');return {sw:d.scrollWidth,cw:d.clientWidth,ww:w.scrollWidth,wcw:w.clientWidth,svw:s.map(x=>Math.round(x.getBoundingClientRect().width)),bw:Math.round(b.getBoundingClientRect().width)}}")
    ok('Day One: the four parts and their diagrams fit a 390 px window without sideways overflow', ov1['sw']<=ov1['cw']+2 and ov1['ww']<=ov1['wcw']+2 and ov1['svw'][:3]==[126,126,126] and ov1['svw'][3]==150 and ov1['bw']==150,ov1)
    p5.click('.tab[data-p=play]');p5.wait_for_timeout(320)
    ov2=p5.evaluate("()=>{const d=document.documentElement,w=document.getElementById('doWrap'),l=document.getElementById('doList');return {sw:d.scrollWidth,cw:d.clientWidth,ww:w.scrollWidth,wcw:w.clientWidth,lw:l.scrollWidth,lcw:l.clientWidth}}")
    ok('Day One: the 4-step widget fits a 390 px window without sideways overflow', ov2['sw']<=ov2['cw']+2 and ov2['ww']<=ov2['wcw']+2 and ov2['lw']<=ov2['lcw']+2,ov2)
    ok('Day One: no JS errors during the widget, reload and quiz run', not e5, e5)
    c5.close()
    # E: docs
    rd=open(str(Path(ROOT,'README.txt')),encoding='utf-8').read();cl=open(str(Path(ROOT,'CHANGELOG.txt')),encoding='utf-8').read();doc=open(str(Path(ROOT,'docs','new-lessons-berklee.md')),encoding='utf-8').read()
    ok('Day One docs: README, CHANGELOG and the docs pack note Day One, r0 and guitared_dayOne under 2.13.22', "WHAT'S NEW IN 2.13.22" in rd and "WHAT'S NEW IN 2.13.22" in cl and 'Day One' in rd and 'Lead Guitar (7)' in rd and 'guitared_dayOne' in rd and 'guitared_dayOne' in cl and 'Day One (r0)' in doc and 'Day One' in cl and 'rock 27, pop 15, blues 14' in cl and cl.find("WHAT'S NEW IN 2.13.22")<cl.find("WHAT'S NEW IN 2.13.21") and rd.find("WHAT'S NEW IN 2.13.22")<rd.find("WHAT'S NEW IN 2.13.21"),{'rd':rd.find("WHAT'S NEW IN 2.13.22"),'cl':cl.find("WHAT'S NEW IN 2.13.22")})


@group('p25', 'Mixed review: 10-question round across mastered lessons')
def group_p25(p, b):
    # v2.13.23: a mixed 10-question review round across mastered lessons; wrong answers come back more often
    base="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_learnExpanded','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    def ctx(mastered=None, extra=''):
        c=b.new_context(viewport={'width':1100,'height':850})
        c.add_init_script(base+(('localStorage.setItem(\'guitared_mastered\',JSON.stringify(%s));'%json.dumps(mastered)) if mastered else '')+extra)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1400)
        return c,pg,errs
    def cur(pg): return pg.evaluate('__gtdMixed.cur()')
    def answer(pg, q, ok=True):
        t=q['t']
        if t in ('mc','ear'):
            if t=='ear': pg.click('#qin [data-a="ear"]');pg.wait_for_timeout(40)
            i=q['a'] if ok else (q['a']+1)%len(q['o'])
            pg.click('#qin .opt[data-i="%d"]'%i)
        elif t=='click':
            js="(ok)=>{const q=__gtdMixed.cur(),key=(q.cfg&&q.cfg.key)||0,dots=[...document.querySelectorAll('#qneck .dg')];const good=d=>{const s=+d.dataset.s,f=+d.dataset.f,m=+d.dataset.m;return ((m%12-key+12)%12)===q.iv&&(q.str===undefined||s===q.str)&&(q.fret===undefined||f===q.fret)};const el=dots.find(d=>good(d)===ok);if(!el)return false;el.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true}"
            assert pg.evaluate(js, ok), 'no neck dot for click question'
        elif t=='dchord':
            for sp in q['spots']:
                pg.evaluate("(o)=>document.querySelector('#qbox g[data-s=\"'+o['s']+'\"][data-f=\"'+o['f']+'\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))",sp);pg.wait_for_timeout(70)
        pg.wait_for_timeout(90)
    def step(pg): pg.click('#qfoot button[data-a=qnext]');pg.wait_for_timeout(90)
    # A: no mastered lessons -> the button explains what it needs and starts nothing
    c1,p1,e1=ctx()
    a0=p1.evaluate("()=>({btn:document.getElementById('mixStart').textContent,info:document.getElementById('mixInfo').textContent,why:document.querySelector('#review .rdwhy').textContent,vis:!document.getElementById('review').hidden})")
    ok('Mixed review: the Today card has the button, the info line and the explanation, and a fresh user is told to master a lesson first', a0['vis'] and 'Mixed review' in a0['btn'] and '10 questions' in a0['btn'] and 'Master a lesson first' in a0['info'] and 'mixed review' in a0['why'].lower(),a0)
    p1.click('#mixStart');p1.wait_for_timeout(300)
    a1=p1.evaluate("()=>({on:__gtdMixed.state().on,toast:document.getElementById('toasts').textContent,started:!!document.querySelector('#stage #qin'),intro:!!document.querySelector('#stage .intro')})")
    ok('Mixed review: with no mastered lessons the button starts nothing and says why', (not a1['on']) and (not a1['started']) and a1['intro'] and 'Master at least one lesson' in a1['toast'],a1)
    c1.close()
    # B: 3 mastered lessons, all multiple choice: ten mixed questions, 7 of 10 pays +5 XP, best and misses saved
    c2,p2,e2=ctx(['c3','c6','p4'])
    b0=p2.evaluate("()=>({info:document.getElementById('mixInfo').textContent})")
    ok('Mixed review: the info line shows 3 mastered lessons and 0 questions to come back', 'From 3 mastered lessons' in b0['info'] and '0 questions marked to come back' in b0['info'] and '+5 XP' in b0['info'],b0)
    p2.click('#mixStart');p2.wait_for_timeout(450)
    b1=p2.evaluate("()=>({h3:document.querySelector('#stage .lh h3').textContent,src:document.querySelector('#stage .src').textContent,badge:document.querySelector('#stage .lh .badge').textContent,open:document.getElementById('studio').classList.contains('open'),qin:!!document.getElementById('qin'),qtot:document.querySelectorAll('#qin .qdots i').length,cnt:document.querySelector('#qin .cnt').textContent,on:__gtdMixed.state().on,n:__gtdMixed.state().n})")
    ok('Mixed review: the round opens in the Lesson Studio with the lesson quiz look and 10 questions', b1['h3']=='Mixed review' and '10 questions from your mastered lessons' in b1['src'] and '7 of 10 pays +5 XP' in b1['badge'] and b1['open'] and b1['qin'] and b1['qtot']==10 and b1['cnt']=='QUESTION 1 / 10' and b1['on'] and b1['n']==10,b1)
    lids=set();keys=[];types=set()
    for i in range(10):
        q=cur(p2);lids.add(q.get('_lid'));keys.append(q.get('_mk'));types.add(q['t'])
        answer(p2,q,ok=(i>=3))  # first 3 wrong, last 7 right
        step(p2)
    b2=p2.evaluate("()=>({h3:document.querySelector('#qin .res h3').textContent,p:document.querySelector('#qin .res p').textContent,stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent),btns:[...document.querySelectorAll('#qin .res [data-a]')].map(x=>x.dataset.a),btntxt:[...document.querySelectorAll('#qin .res [data-a]')].map(x=>x.textContent),xp:__gtdDaily.P.xp,st:__gtdMixed.state(),saved:JSON.parse(localStorage.getItem('guitared_mixed')||'null'),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),missed:JSON.parse(localStorage.getItem('guitared_missed')||'[]'),review:JSON.parse(localStorage.getItem('guitared_review')||'{}'),toast:document.getElementById('toasts').textContent,conf:document.querySelectorAll('#mixConf *').length})""")
    ok('Mixed review: ten questions come from the three mastered lessons, all different and all from the lesson data', lids=={'c3','c6','p4'} and len(set(keys))==10 and types=={'mc'},(lids,keys,types))
    ok('Mixed review: 7 of 10 passes, pays +5 XP, shows Correct, Score and Best, and offers New round and Close', b2['h3']=='MIXED REVIEW DONE 🔁' and 'You got 7 of 10' in b2['p'] and '+5 XP' in b2['p'] and b2['stats']==['7/10','70%','7/10'] and b2['xp']==5 and b2['btntxt']==['↻ New round','✕ Close'] and b2['btns']==['mix-start','mix-close'] and '+5 XP' in b2['toast'] and b2['conf']>0,b2)
    ok('Mixed review: the three missed questions are saved under guitared_mixed, and mastery, missed list and review queue are unchanged', b2['saved'] and b2['saved']['best']==7 and len(b2['saved']['miss'])==3 and all(v==1 for v in b2['saved']['miss'].values()) and b2['missed']==[] and b2['review']=={} and sorted(b2['mastered'])==['c3','c6','p4'],(b2['saved'],b2['missed'],b2['review'],b2['mastered']))
    p2.click('#qin .res [data-a="mix-close"]');p2.wait_for_timeout(300)
    b3=p2.evaluate("()=>({on:__gtdMixed.state().on,open:document.getElementById('studio').classList.contains('open'),intro:!!document.querySelector('#stage .intro'),info:document.getElementById('mixInfo').textContent})")
    ok('Mixed review: Close ends the round, closes the studio and shows 3 questions marked to come back', (not b3['on']) and (not b3['open']) and b3['intro'] and '3 questions marked to come back' in b3['info'],b3)
    ok('Mixed review: no JS errors in the 3-lesson round', not e2, e2)
    c2.close()
    # C: a small pool with one wrong answer: the wrong question comes back, and a right answer lowers its weight
    c3,p3,e3=ctx(['c6'])
    p3.click('#mixStart');p3.wait_for_timeout(420)
    q0=cur(p3);wrongkey=q0['_mk'];k=0
    for i in range(10):
        q=cur(p3)
        if q.get('_mk')==wrongkey: k+=1;answer(p3,q,ok=False)
        else: answer(p3,q,ok=True)
        step(p3)
    c3a=p3.evaluate("()=>({saved:JSON.parse(localStorage.getItem('guitared_mixed')||'null'),stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent)})")
    ok('Mixed review: a wrong answer saves that question with its miss count, and only that question is marked', k>=1 and len(c3a['saved']['miss'])==1 and c3a['saved']['miss'].get(wrongkey)==k and c3a['stats'][0]==('%d/10'%(10-k)),(k,c3a))
    seen=0;tot=0
    for attempt in range(3):
        p3.click('#qin .res [data-a="mix-start"]');p3.wait_for_timeout(420)
        for i in range(10):
            q=cur(p3)
            if q.get('_mk')==wrongkey: seen+=1
            answer(p3,q,ok=True);step(p3)
        tot+=1
        if seen: break
    c3b=p3.evaluate("()=>({saved:JSON.parse(localStorage.getItem('guitared_mixed')||'null'),stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent)})")
    ok('Mixed review: the wrong question comes back in the next round, and each right answer lowers its miss count by one', seen>=1 and c3b['stats'][:2]==['10/10','100%'] and c3b['saved']['best']==10 and c3b['saved']['miss'].get(wrongkey,0)==max(0,k-seen),(k,seen,c3b))
    # a failed round pays nothing and keeps the best score
    p3.click('#qin .res [data-a="mix-start"]');p3.wait_for_timeout(420)
    for i in range(10):
        q=cur(p3);answer(p3,q,ok=False);step(p3)
    c3c=p3.evaluate("()=>({h3:document.querySelector('#qin .res h3').textContent,p:document.querySelector('#qin .res p').textContent,stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent),st:__gtdMixed.state(),miss:JSON.parse(localStorage.getItem('guitared_mixed')||'null')})""")
    ok('Mixed review: 0 of 10 fails, pays no XP, keeps the best of 10 and raises the miss count for every missed question', c3c['h3']=='KEEP GOING — RUN IT BACK' and 'You need 7 of 10' in c3c['p'] and '+5 XP' not in c3c['p'] and c3c['stats']==['0/10','0%','10/10'] and len(c3c['miss']['miss'])==4 and sum(c3c['miss']['miss'].values())>=10 and all(v>=1 for v in c3c['miss']['miss'].values()) and c3c['st']['best']==10,c3c)
    ok('Mixed review: no JS errors in the small-pool rounds', not e3, e3)
    c3.close()
    # D: the daily rerun cap: a passing round pays nothing once the rep XP for the day is used up
    today_expr="new Date().toLocaleDateString('en-CA')"
    c4,p4,e4=ctx(['c6'],"localStorage.setItem('guitared_xpday',JSON.stringify({d:"+today_expr+",rep:20}));")
    p4.click('#mixStart');p4.wait_for_timeout(420)
    for i in range(10):
        q=cur(p4);answer(p4,q,ok=True);step(p4)
    d0=p4.evaluate("()=>({h3:document.querySelector('#qin .res h3').textContent,p:document.querySelector('#qin .res p').textContent,stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent),xp:__gtdDaily.P.xp})")
    ok('Mixed review: past the daily rerun cap a 10 of 10 round still passes but pays no XP', d0['h3']=='MIXED REVIEW DONE 🔁' and d0['stats'][:2]==['10/10','100%'] and '+0 XP' not in d0['p'] and '+ XP' not in d0['p'] and d0['xp']==0,d0)
    c4.close()
    # E: a click question from a mastered Lead Guitar lesson is answered on the neck
    c5,p5,e5=ctx(['r1'])
    p5.click('#mixStart');p5.wait_for_timeout(420)
    clicks=0;allok=True
    for i in range(10):
        q=cur(p5)
        if q['t']=='click': clicks+=1
        answer(p5,q,ok=True);allok=allok and ('good' in p5.evaluate("document.getElementById('fb').className"))
        step(p5)
    e0=p5.evaluate("()=>({stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent),xp:__gtdDaily.P.xp})")
    ok('Mixed review: a mastered Lead Guitar lesson adds tap-the-note questions you answer on the neck, and 10 of 10 pays +5 XP', clicks>=1 and allok and e0['stats'][:2]==['10/10','100%'] and e0['xp']==5,(clicks,e0))
    ok('Mixed review: no JS errors in the click-question round', not e5, e5)
    c5.close()
    # F: Day One as the mastered lesson: all four question types work in a mixed round and fit a 390 px window
    c6,p6,e6=ctx(['r0']);p6.set_viewport_size({'width':390,'height':844});p6.wait_for_timeout(250)
    p6.click('#mixStart');p6.wait_for_timeout(450)
    types6=set();ov0=p6.evaluate("()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,st:document.getElementById('studio').scrollWidth,stw:document.getElementById('studio').clientWidth,q:document.getElementById('qin').scrollWidth,qw:document.getElementById('qin').clientWidth})")
    ok('Mixed review: the round fits a 390 px window without sideways overflow', ov0['sw']<=ov0['cw']+2 and ov0['st']<=ov0['stw']+2 and ov0['q']<=ov0['qw']+2,ov0)
    for i in range(10):
        q=cur(p6);types6.add(q['t']);answer(p6,q,ok=True);step(p6)
    f0=p6.evaluate("()=>({h3:document.querySelector('#qin .res h3').textContent,stats:[...document.querySelectorAll('#qin .res .rstats .rs b')].map(x=>x.textContent),xp:__gtdDaily.P.xp,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})")
    ok('Mixed review: Day One as the mastered lesson brings its four question types into the round and 10 of 10 passes', types6=={'mc','ear','click','dchord'} and f0['h3']=='MIXED REVIEW DONE 🔁' and f0['stats'][:2]==['10/10','100%'] and f0['xp']==5 and f0['sw']<=f0['cw']+2,(types6,f0))
    ok('Mixed review: no JS errors in the Day One mixed round', not e6, e6)
    c6.close()
    # G: saved state and docs
    c7,p7,e7=ctx(['c6'],"localStorage.setItem('guitared_mixed',JSON.stringify({miss:{'c6|8bq1':2,'c6|zzz9':1},best:8}));")
    g0=p7.evaluate("()=>({st:__gtdMixed.state(),info:document.getElementById('mixInfo').textContent,saved:JSON.parse(localStorage.getItem('guitared_mixed')||'null')})")
    ok('Mixed review: the saved misses and best score load again, and the info line counts 2 comeback questions', g0['st']['best']==8 and g0['st']['miss']=={'c6|8bq1':2,'c6|zzz9':1} and '2 questions marked to come back' in g0['info'] and 'From 1 mastered lesson ' in g0['info'],g0)
    p7.click('#mixStart');p7.wait_for_timeout(420)
    p7.reload();p7.wait_for_timeout(1300)
    g1=p7.evaluate("()=>({st:__gtdMixed.state(),info:document.getElementById('mixInfo').textContent,open:document.getElementById('studio').classList.contains('open')})")
    ok('Mixed review: after reload the saved misses stay and the round is closed', g1['st']['miss']=={'c6|8bq1':2,'c6|zzz9':1} and g1['st']['best']==8 and not g1['st']['on'] and not g1['open'] and '2 questions marked to come back' in g1['info'],g1)
    ok('Mixed review: no JS errors with saved state', not e7, e7)
    c7.close()
    rd=open(str(Path(ROOT,'README.txt')),encoding='utf-8').read();cl=open(str(Path(ROOT,'CHANGELOG.txt')),encoding='utf-8').read()
    ok('Mixed review docs: README and CHANGELOG note guitared_mixed and the mixed review round under 2.13.23', "WHAT'S NEW IN 2.13.23" in rd and "WHAT'S NEW IN 2.13.23" in cl and 'Mixed review' in rd and 'Mixed review' in cl and 'guitared_mixed' in rd and 'guitared_mixed' in cl and rd.find("WHAT'S NEW IN 2.13.23")<rd.find("WHAT'S NEW IN 2.13.22") and cl.find("WHAT'S NEW IN 2.13.23")<cl.find("WHAT'S NEW IN 2.13.22"),{'rd':rd.find("WHAT'S NEW IN 2.13.23"),'cl':cl.find("WHAT'S NEW IN 2.13.23")})


def run_group(name, fn, p, b):
    try:
        fn(p, b)
    except Exception as e:
        print('FAIL group %s crashed: %r' % (name, e))
        fails.append(name + ' (crashed)')


@group('p26', 'Quality fixes: song stop, ghost notes, Next Up spine, boss retry, Day One demo, Drop D, counts, docs zip and serve timing')
def group_p26(p, b):
    # v2.13.25: checks for the 2.13.24 fixes and the small cleanup
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_learnExpanded','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    def ctx(extra=''):
        c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(full+extra)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1200)
        return c,pg,errs
    # A: Song Mode stops on any tab switch, ghost notes clear, a second song plays
    c,pg,errs=ctx()
    pg.click('#tab-play');pg.wait_for_timeout(150)
    res=[]
    for tab in ['learn','practice','chords','tools','amp']:
        pg.click('#tab-play');pg.wait_for_timeout(100)
        pg.evaluate("document.getElementById('sgStart').click()");pg.wait_for_timeout(350)
        before=pg.evaluate("()=>__gtdSong.SG.on")
        pg.click('#tab-'+tab);pg.wait_for_timeout(180)
        after=pg.evaluate("()=>({on:__gtdSong.SG.on,cls:document.getElementById('sgStart').className})")
        res.append((tab,before,after['on'],'p' in after['cls'].split() and 'd' not in after['cls'].split()))
    ok('Song Mode: starting a song and switching tab stops it on every tab, and Start shows again',all(x[1] and not x[2] and x[3] for x in res),res)
    pg.click('#tab-play');pg.wait_for_timeout(120)
    pg.evaluate("(()=>{const c=document.getElementById('sgGhost');c.checked=true;c.onchange()})()");pg.wait_for_timeout(120)
    pg.evaluate("document.getElementById('sgStart').click()");pg.wait_for_timeout(350)
    g0=pg.evaluate("()=>document.querySelectorAll('#neck .dot.live').length")
    pg.click('#sgStop');pg.wait_for_timeout(200)
    g1=pg.evaluate("()=>({on:__gtdSong.SG.on,live:document.querySelectorAll('#neck .dot.live').length})")
    ok('Song Mode: ghost notes show on the neck, and the Stop button stops the song and clears them',g0>0 and not g1['on'] and g1['live']==0,(g0,g1))
    pg.evaluate("document.getElementById('sgStart').click()");pg.wait_for_timeout(350)
    g2=pg.evaluate("()=>document.querySelectorAll('#neck .dot.live').length")
    pg.click('#tab-learn');pg.wait_for_timeout(180)
    g3=pg.evaluate("()=>({on:__gtdSong.SG.on,live:document.querySelectorAll('#neck .dot.live').length})")
    ok('Song Mode: a tab switch clears ghost notes too',g2>0 and not g3['on'] and g3['live']==0,(g2,g3))
    pg.click('#tab-play');pg.wait_for_timeout(120);pg.select_option('#sgSong','s2');pg.wait_for_timeout(180)
    pg.evaluate("document.getElementById('sgStart').click()");pg.wait_for_timeout(350)
    s2=pg.evaluate("()=>({on:__gtdSong.SG.on,id:__gtdSong.SG.song.id,title:document.getElementById('sgTagTitle').textContent})")
    pg.evaluate("__gtdSong.stop()");pg.wait_for_timeout(100)
    ok('Song Mode: a second song opens and plays after a stop',s2['on'] and s2['id']=='s2' and s2['title']=='Midnight Walk',s2)
    ok('Song Mode: no JS errors',not errs,errs)
    c.close()
    # B: Next Up walks all 41 lessons ending in n1 to n10
    ALLIDS=['r0']+[t+str(i) for t in 'rpcia' for i in range(1,7)]+['n%d'%i for i in range(1,11)]
    NOTNEXT=[x for x in ALLIDS if not x.startswith('n')]
    STEPS=json.dumps(['note','key','mode','tuner','metro','highway','tabs','lesson','demo','quiz','coach','recall','plan'])
    WANT=[('n1','Scale Recipe'),('n2','One Scale, Every Position'),('n3','3-Note Chord Slide'),('n4','The 4th Wheel'),('n5','Make It Groove'),('n6','The 12-Bar Jam'),('n7','How You Hit It'),('n8','Open D Tuning'),('n9','Pluck a Chord'),('n10','Where You Strum')]
    got=[]
    for k in range(10):
        mast=NOTNEXT+['n%d'%(i+1) for i in range(k)]
        ck,pk,ek=ctx("localStorage.setItem('guitared_steps',JSON.stringify(%s));localStorage.setItem('guitared_mastered',JSON.stringify(%s));"%(STEPS,json.dumps(mast)))
        got.append(pk.evaluate("()=>({id:document.getElementById('nupGo').dataset.id,title:document.getElementById('nupTitle').textContent})"))
        ck.close()
    ok('Next Up: after all earlier lessons it offers n1, then n2 to n10',[g['id'] for g in got]==[w[0] for w in WANT] and all(w[1] in g['title'] for w,g in zip(WANT,got)),got)
    cf,pf,ef=ctx()
    fr=pf.evaluate("()=>({id:document.getElementById('nupGo').dataset.id,title:document.getElementById('nupTitle').textContent})")
    ok('Next Up: a fresh profile starts at the first spine lesson, Day One',fr['id']=='r0' and 'Day One' in fr['title'],fr)
    ok('Next Up: no JS errors',not ef,ef)
    cf.close()
    tour=open(str(Path(ROOT,'src','js','25-learn-guide-tour.js')),encoding='utf-8').read()
    m=re.search(r'const SPINE=\[(.*?)\];',tour,re.S)
    spine=re.findall(r"'([^']+)'",m.group(1)) if m else []
    ok('Spine: 41 unique lesson ids ending with n1 to n10, and the comment says forty-one',len(spine)==41 and len(set(spine))==41 and set(spine)==set(ALLIDS) and spine[-10:]==['n%d'%i for i in range(1,11)] and 'all forty-one lessons' in tour and 'thirty-one' not in tour,spine)
    # C: boss retry message and buttons
    STAGE1=['r0','c1','c3','p1','r1','c2','p2']
    cb,pb,eb=ctx("localStorage.setItem('guitared_mastered',JSON.stringify(%s));"%json.dumps(STAGE1))
    def boss_open():
        pb.evaluate("document.querySelector('#bossRow .bchip[data-g=\"s1\"]').click()");pb.wait_for_timeout(200)
    boss_open();pb.click('#bossAct [data-a="boss-go"]');pb.wait_for_timeout(700);pb.click('#hwStart');pb.wait_for_timeout(350)
    r1=pb.evaluate("()=>({kick:document.getElementById('bossKick').textContent,txt:document.getElementById('bossTxt').textContent,hidden:document.getElementById('boss').hidden,btns:[...document.querySelectorAll('#bossAct [data-a]')].map(x=>x.textContent)})")
    ok('Boss retry: a fail with two attempts left says the gold and the silver are still on the table, with Try again and Not now',r1['kick']=='⚔ ATTEMPT 1 OF 3 SPENT' and '2 attempts left' in r1['txt'] and 'the gold and the silver are still on the table.' in r1['txt'] and not r1['hidden'] and any('Try again' in x for x in r1['btns']) and any('Not now' in x for x in r1['btns']),r1)
    pb.click('#bossAct [data-a="boss-close"]');pb.wait_for_timeout(150)
    ok('Boss retry: Not now closes the card',pb.evaluate("document.getElementById('boss').hidden"))
    boss_open();pb.click('#bossAct [data-a="boss-go"]');pb.wait_for_timeout(700)
    hwmsg=pb.evaluate("document.getElementById('hwMsg').textContent")
    pb.click('#hwStart');pb.wait_for_timeout(350)
    r2=pb.evaluate("()=>({kick:document.getElementById('bossKick').textContent,txt:document.getElementById('bossTxt').textContent})")
    ok('Boss retry: Try again starts a run; a fail with one attempt left says the silver is still there',('2 of 3' in hwmsg) and r2['kick']=='⚔ ATTEMPT 2 OF 3 SPENT' and '1 attempt left' in r2['txt'] and 'the silver is still there.' in r2['txt'],(hwmsg,r2))
    pb.click('#bossAct [data-a="boss-go"]');pb.wait_for_timeout(700);pb.click('#hwStart');pb.wait_for_timeout(350)
    r3=pb.evaluate("()=>({kick:document.getElementById('bossKick').textContent,txt:document.getElementById('bossTxt').textContent})")
    ok('Boss retry: the third fail opens the gate with bronze',r3['kick']=='⚔ STAGE CLEARED' and 'Bronze' in r3['txt'] and 'third attempt' in r3['txt'],r3)
    ok('Boss retry: no JS errors',not eb,eb)
    cb.close()
    # D: Day One demo neck
    cd,pd,ed=ctx()
    pd.goto(U+'#studio/r0/watch');pd.wait_for_timeout(1300)
    d1=pd.evaluate("()=>{const s=document.getElementById('dneck');return {step:document.getElementById('dcnt').textContent,nut:!!s.querySelector('.nut'),frets:[...s.querySelectorAll('.fn')].map(x=>x.textContent),hi:[...s.querySelectorAll('.dg')].filter(g=>g.querySelector('.dot.hi')).map(g=>[+g.dataset.s,+g.dataset.f])}}")
    pd.click('#pWatch [data-a="demo-next"]');pd.wait_for_timeout(250)
    d2=pd.evaluate("()=>{const s=document.getElementById('dneck');return {step:document.getElementById('dcnt').textContent,hi:[...s.querySelectorAll('.dg')].filter(g=>g.querySelector('.dot.hi')).map(g=>[+g.dataset.s,+g.dataset.f])}}")
    pd.click('#pWatch [data-a="demo-next"]');pd.wait_for_timeout(250)
    d3=pd.evaluate("()=>{const s=document.getElementById('dneck');return {step:document.getElementById('dcnt').textContent,hi:[...s.querySelectorAll('.dg')].filter(g=>g.querySelector('.dot.hi')).map(g=>[+g.dataset.s,+g.dataset.f])}}")
    ok('Day One demo: the neck shows the nut and frets 1 to 4',d1['nut'] and d1['frets']==['1','2','3','4'],d1)
    ok('Day One demo step 1: E minor lights strings 5 and 4 at fret 2 plus the open strings',d1['step']=='STEP 1 / 3' and all(x in d1['hi'] for x in [[0,0],[1,2],[2,2],[3,0],[4,0],[5,0]]),d1['hi'])
    ok('Day One demo step 2: C lights on string 5 fret 3',d2['step']=='STEP 2 / 3' and d2['hi']==[[1,3]],d2)
    ok('Day One demo step 3: all six strings light',d3['step']=='STEP 3 / 3' and len(set(s for s,_ in d3['hi']))==6,d3)
    ok('Day One demo: no JS errors',not ed,ed)
    cd.close()
    # E: Drop D tab header is case-insensitive
    ce,pe,ee=ctx()
    def low(tag):
        tab="e|-----|\nB|-----|\nG|-----|\nD|-----|\nA|-----|\n%s|--0--|"%tag
        return pe.evaluate("(t)=>{const e=__gtdTab.parse(t);if(!e)return null;const n=e[0].notes.find(x=>x.s===5);return n?n.m:null}",tab)
    ok('Drop D: D| and d| both set string 6 to low D, and E| stays standard',low('D')==38 and low('d')==38 and low('E')==40,(low('D'),low('d'),low('E')))
    ok('Drop D: no JS errors',not ee,ee)
    ce.close()
    # F: docs, zip list and serve scripts
    rd=open(str(Path(ROOT,'README.txt')),encoding='utf-8').read()
    top=open(str(Path(ROOT,'src','html','01-shell-top.html')),encoding='utf-8').read()
    foot=open(str(Path(ROOT,'src','html','16-shell-bottom.html')),encoding='utf-8').read()
    rel=open(str(Path(ROOT,'tools','release.py')),encoding='utf-8').read()
    ok('Counts: README, hero, footer and tour say 12 course lessons and 29 original lessons','the other 29 are originals' in rd and '29 original lessons' in top and '29 original lessons' in foot and 'twenty-nine original lessons' in tour and '29 original lessons' in tour and '18 original' not in (rd+top+foot+tour) and 'eighteen original' not in tour and '18 written' not in tour)
    ok('README file list: only the docs file that exists is named','new-lessons-berklee.md' in rd.split('FILES IN THIS FOLDER')[-1] and 'fretflip-useful.md' not in rd and 'lessons-variation-brainstorm.md' not in rd)
    ok('Release zip: docs/new-lessons-berklee.md is in the zip list',"'docs/new-lessons-berklee.md'" in rel)
    bat=open(str(Path(ROOT,'serve.bat')),encoding='utf-8').read().replace('\r','')
    bl=bat.split('\n')
    delayed='start "" /b cmd /c "timeout /t 1 /nobreak >nul && start "" http://localhost:8000/"'
    bat_ok=bat.count(delayed)==3 and 'start "" http://localhost:8000/' not in [x.strip() for x in bl] and 'Python 3 or Node was not found' in bat
    for cmdline in ('py -m http.server 8000 --bind 127.0.0.1','node serve.js','python -m http.server 8000 --bind 127.0.0.1'):
        idxs=[j for j,l in enumerate(bl) if l.strip()==cmdline]
        bat_ok=bat_ok and len(idxs)==1 and idxs[0]>0 and bl[idxs[0]-1].strip()==delayed.strip() and any('if %errorlevel%==0 (' in x for x in bl[max(0,idxs[0]-3):idxs[0]])
    ok('serve.bat: each server branch starts the delayed browser open right before the server, and the no-server branch does not',bat_ok,bl)
    sh=open(str(Path(ROOT,'serve.sh')),encoding='utf-8').read().replace('\r','')
    sl=sh.split('\n')
    sh_ok=sh.count('open_browser() {')==1 and sh.count('open_browser')==4 and 'Python 3 or Node was not found' in sh and '( sleep 1;' in sh
    for cmdline in ('exec python3 -m http.server 8000 --bind 127.0.0.1','exec python -m http.server 8000 --bind 127.0.0.1','exec node serve.js'):
        idxs=[j for j,l in enumerate(sl) if l.strip()==cmdline]
        sh_ok=sh_ok and len(idxs)==1 and idxs[0]>0 and sl[idxs[0]-1].strip()=='open_browser'
    ok('serve.sh: the delayed browser open runs only in the three server branches, right before the server',sh_ok,sl)


@group('p27', 'v2.13.26: song speed presets, installed app shortcuts and pinned lessons (My list)')
def group_p27(p, b):
    # v2.13.26: speed presets beside the speed slider, manifest shortcuts, pinned lessons in My list
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_learnExpanded','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    def ctx(extra='', w=1100, h=850, hash=''):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(full+extra)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U+hash);pg.wait_for_timeout(1200)
        return c,pg,errs
    # A: speed presets beside the speed slider
    PRES="""()=>({btns:[...document.querySelectorAll('#songplay .spdpre button')].map(x=>({sp:x.dataset.sp,txt:x.textContent.trim(),on:x.classList.contains('on'),press:x.getAttribute('aria-pressed')})),
      sp:__gtdSongplay.state.speed,slider:document.getElementById('spSpeed').value,label:document.getElementById('spSpeedV').textContent,
      rate:document.getElementById('spAudio').playbackRate,pitch:document.getElementById('spAudio').preservesPitch,
      saved:(()=>{try{const v=JSON.parse(localStorage.getItem('guitared_songplay')||'null');return v?v.speed:null}catch(e){return null}})()})"""
    c,pg,errs=ctx()
    pg.click('#tab-play');pg.wait_for_timeout(180);pg.evaluate("document.getElementById('songplay').open=true");pg.wait_for_timeout(120)
    a0=pg.evaluate(PRES)
    grp=pg.evaluate("()=>{const g=document.querySelector('#songplay .spdpre');return g?{role:g.getAttribute('role'),label:g.getAttribute('aria-label'),prev:g.previousElementSibling&&g.previousElementSibling.id,same:g.parentElement===document.getElementById('spSpeed').parentElement}:null}")
    ok('Speed presets: 50%, 75% and 100% buttons sit beside the speed slider, and 100% is marked at start',
       a0['btns']==[{'sp':'50','txt':'50%','on':False,'press':'false'},{'sp':'75','txt':'75%','on':False,'press':'false'},{'sp':'100','txt':'100%','on':True,'press':'true'}] and bool(grp) and grp['role']=='group' and grp['label']=='Speed presets' and grp['same'] and grp['prev']=='spSpeedV' and a0['sp']==100 and a0['slider']=='100' and a0['label']=='100%' and abs(a0['rate']-1.0)<1e-6 and a0['saved'] is None,(a0,grp))
    pg.click('#songplay .spdpre button[data-sp="50"]');pg.wait_for_timeout(150)
    a50=pg.evaluate(PRES)
    ok('Speed presets: 50% sets speed 50%, keeps pitch, marks only 50% and saves it', a50['sp']==50 and a50['slider']=='50' and a50['label']=='50%' and abs(a50['rate']-0.5)<1e-6 and a50['pitch'] is True and [x['sp'] for x in a50['btns'] if x['on']]==['50'] and [x['press'] for x in a50['btns']]==['true','false','false'] and a50['saved']==50,a50)
    pg.click('#songplay .spdpre button[data-sp="75"]');pg.wait_for_timeout(150)
    a75=pg.evaluate(PRES)
    ok('Speed presets: 75% sets speed 75%, marks only 75% and saves it', a75['sp']==75 and a75['slider']=='75' and a75['label']=='75%' and abs(a75['rate']-0.75)<1e-6 and [x['sp'] for x in a75['btns'] if x['on']]==['75'] and [x['press'] for x in a75['btns']]==['false','true','false'] and a75['saved']==75,a75)
    pg.reload();pg.wait_for_timeout(1200)
    rl=pg.evaluate(PRES)
    ok('Speed presets: after a reload the saved 75% speed and its highlight come back', rl['sp']==75 and rl['slider']=='75' and rl['label']=='75%' and abs(rl['rate']-0.75)<1e-6 and [x['sp'] for x in rl['btns'] if x['on']]==['75'] and [x['press'] for x in rl['btns']]==['false','true','false'] and rl['saved']==75,rl)
    pg.click('#tab-play');pg.wait_for_timeout(150);pg.evaluate("document.getElementById('songplay').open=true");pg.wait_for_timeout(100)
    pg.evaluate("()=>{const s=document.getElementById('spSpeed');s.value='110';s.dispatchEvent(new Event('input',{bubbles:true}))}");pg.wait_for_timeout(150)
    sl=pg.evaluate(PRES)
    ok('Speed presets: another slider speed (110%) clears every preset highlight, sets the speed and saves it', sl['sp']==110 and sl['label']=='110%' and abs(sl['rate']-1.1)<1e-6 and not any(x['on'] for x in sl['btns']) and all(x['press']=='false' for x in sl['btns']) and sl['saved']==110,sl)
    pg.click('#songplay .spdpre button[data-sp="100"]');pg.wait_for_timeout(150)
    a100=pg.evaluate(PRES)
    ok('Speed presets: a preset click after a slider speed sets 100% again and marks the button', a100['sp']==100 and a100['slider']=='100' and a100['label']=='100%' and abs(a100['rate']-1.0)<1e-6 and [x['sp'] for x in a100['btns'] if x['on']]==['100'] and a100['saved']==100,a100)
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(250)
    ov=pg.evaluate("()=>{const d=document.getElementById('songplay'),g=d.querySelector('.spdpre');return {sw:d.scrollWidth,cw:d.clientWidth,dsw:document.documentElement.scrollWidth,dcw:document.documentElement.clientWidth,gsw:g.scrollWidth,gcw:g.clientWidth,btns:[...g.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().width))}}")
    ok('Speed presets: the buttons fit a 390 px window without sideways overflow', ov['sw']<=ov['cw']+2 and ov['dsw']<=ov['dcw']+2 and ov['gsw']<=ov['gcw']+2 and len(ov['btns'])==3 and all(w>20 for w in ov['btns']),ov)
    ok('Speed presets: no JS errors',not errs,errs)
    c.close()
    # B: manifest shortcuts and the cards they land on
    mf=json.load(open(str(Path(ROOT,'manifest.json')),encoding='utf-8'))
    sc=mf.get('shortcuts') or []
    sc_ok=(len(sc)==2 and [x.get('name') for x in sc]==['Tune up','Metronome'] and [x.get('short_name') for x in sc]==['Tune up','Metronome'] and [x.get('url') for x in sc]==['./index.html#tuner','./index.html#metro'] and all(isinstance(x.get('description'),str) and x.get('description') for x in sc) and all(any(ic.get('src')=='icon-192.png' and ic.get('sizes')=='192x192' and ic.get('type')=='image/png' for ic in (x.get('icons') or [])) for x in sc))
    ok('Shortcuts: manifest lists Tune up (#tuner) and Metronome (#metro) with a description and the 192 px icon',sc_ok,sc)
    ok('Shortcuts: manifest keeps its id, start_url, scope, display and three icons',mf.get('id')=='./index.html' and mf.get('start_url')=='./index.html' and mf.get('scope')=='./' and mf.get('display')=='standalone' and len(mf.get('icons') or [])==3 and all(Path(ROOT,ic['src']).is_file() for ic in mf['icons']),{k:mf.get(k) for k in ('id','start_url','scope','display')})
    head=open(str(Path(ROOT,'src','head.html')),encoding='utf-8').read()
    htm=open(str(Path(ROOT,'index.html')),encoding='utf-8').read()
    ok('Shortcuts: the page links manifest.json and the built index.html has the link too','<link rel="manifest" href="manifest.json">' in head and '<link rel="manifest" href="manifest.json">' in htm,'')
    LAND="()=>({hash:location.hash,tabOn:document.getElementById('tab-tools').getAttribute('aria-selected'),tabCls:document.getElementById('tab-tools').className,panelHidden:document.getElementById('panel-tools').hidden,mainTab:document.getElementById('main').dataset.tab,rect:(()=>{const e=document.getElementById('SEC');if(!e)return null;const r=e.getBoundingClientRect();return {top:Math.round(r.top),h:Math.round(r.height),vis:!!e.offsetParent}})(),nav:Math.round(document.getElementById('nav').getBoundingClientRect().height)})"
    for sec,shortcut in (('tuner','Tune up'),('metro','Metronome')):
        cs,ps,es=ctx(hash='#'+sec)
        st=ps.evaluate(LAND.replace('SEC',sec))
        ok('Shortcuts: %s opens the Tools tab and lands with the %s card at the top'%(shortcut,sec),st['hash']=='#'+sec and st['tabOn']=='true' and 'on' in st['tabCls'].split() and st['panelHidden'] is False and st['mainTab']=='tools' and st['rect'] is not None and st['rect']['vis'] and st['rect']['top']>=st['nav']-8 and st['rect']['top']<=st['nav']+80 and st['rect']['h']>80,st)
        ok('Shortcuts: %s deep link shows no JS errors'%shortcut,not es,es)
        cs.close()
    # C: pinned lessons and My list
    ST="""()=>({bar:document.getElementById('pinBar').hidden,chips:[...document.querySelectorAll('#pinList [data-id]')].map(x=>({id:x.dataset.id,a:x.dataset.a,txt:x.textContent.trim(),cls:x.className})),
      list:[...document.querySelectorAll('#llist .li')].map(x=>x.dataset.id),rowWraps:[...document.querySelectorAll('#llist .lirow')].length,
      pins:[...document.querySelectorAll('#llist .lipin')].map(x=>({id:x.dataset.id,on:x.classList.contains('on'),press:x.getAttribute('aria-pressed'),label:x.getAttribute('aria-label')})),
      saved:localStorage.getItem('guitared_pinned'),style:localStorage.getItem('guitared_style'),
      onTrack:([...document.querySelectorAll('#tracks .trk.on')].map(x=>x.dataset.t)[0]||''),
      onStyle:([...document.querySelectorAll('#styles .stl.on')].map(x=>x.dataset.s)[0]||''),
      hash:location.hash,studio:document.getElementById('studio').classList.contains('open'),title:(document.querySelector('#stage .lh h3')||{}).textContent||'',
      onLi:([...document.querySelectorAll('#llist .li.on')].map(x=>x.dataset.id)[0]||''),toast:document.getElementById('toasts').textContent})"""
    c,pg,errs=ctx()
    b0=pg.evaluate(ST)
    ok('Pinned lessons: My list is hidden at start, every lesson has a 📌 button and none is on',b0['bar'] is True and len(b0['pins'])==7 and len(b0['chips'])==0 and b0['rowWraps']==7 and all(x['on'] is False and x['press']=='false' and x['label'].startswith('Pin ') and x['label'].endswith(' to My list') for x in b0['pins']) and b0['list']==['r0','r1','r2','r3','r4','r5','r6'] and b0['saved'] is None and b0['studio'] is False,b0)
    pg.click('#llist .lipin[data-id="r1"]');pg.wait_for_timeout(250)
    b1=pg.evaluate(ST)
    r1pin=[x for x in b1['pins'] if x['id']=='r1'][0]
    ok('Pinned lessons: 📌 on r1 shows My list with r1, marks the button and saves guitared_pinned',b1['bar'] is False and [x['id'] for x in b1['chips']]==['r1'] and 'Find Any Note' in b1['chips'][0]['txt'] and b1['chips'][0]['a']=='lesson' and b1['saved']=='["r1"]' and r1pin['on'] and r1pin['press']=='true' and r1pin['label']=='Unpin Find Any Note from My list' and 'Pinned to My list' in b1['toast'] and b1['studio'] is False and b1['list']==['r0','r1','r2','r3','r4','r5','r6'],b1)
    pg.click('#tracks .trk[data-t="punk"]');pg.wait_for_timeout(220)
    pg.click('#llist .lipin[data-id="p1"]');pg.wait_for_timeout(250)
    b2=pg.evaluate(ST)
    ok('Pinned lessons: pinning p1 from Rhythm & Riffs adds it after r1 and saves both',[x['id'] for x in b2['chips']]==['r1','p1'] and 'Power Chords' in b2['chips'][1]['txt'] and b2['saved']=='["r1","p1"]' and b2['onTrack']=='punk' and b2['list']==['p1','p2','p3','p4','p5','p6'] and b2['studio'] is False,b2)
    pg.click('#tracks .trk[data-t="rock"]');pg.wait_for_timeout(180)
    pg.evaluate("()=>document.querySelector('#styles .stl[data-s=jazz]').click()");pg.wait_for_timeout(250)
    j0=pg.evaluate(ST)
    ok('Pinned lessons: My list keeps pinned lessons from every track when the style filter hides them',j0['onStyle']=='jazz' and j0['list']==['r4','r5','r6'] and j0['bar'] is False and [x['id'] for x in j0['chips']]==['r1','p1'] and j0['saved']=='["r1","p1"]' and j0['studio'] is False,j0)
    pg.reload();pg.wait_for_timeout(1300)
    r0=pg.evaluate(ST)
    ok('Pinned lessons: after a reload My list and both pins come back with the saved style filter',r0['bar'] is False and [x['id'] for x in r0['chips']]==['r1','p1'] and r0['saved']=='["r1","p1"]' and r0['onStyle']=='jazz' and r0['list']==['r4','r5','r6'] and [x['id'] for x in r0['pins'] if x['on']]==[] and r0['onTrack']=='rock',r0)
    pg.evaluate("()=>document.querySelector('#pinList [data-id=p1]').click()");pg.wait_for_timeout(400)
    o1=pg.evaluate(ST)
    ok('Pinned lessons: a My list chip opens its lesson, switches track and clears a hiding style filter',o1['studio'] is True and o1['hash']=='#studio/p1/learn' and o1['title']=='Power Chords' and o1['onTrack']=='punk' and o1['style']=='"all"' and o1['onStyle']=='all' and o1['list']==['p1','p2','p3','p4','p5','p6'] and o1['onLi']=='p1' and [x['id'] for x in o1['chips']]==['r1','p1'] and 'p' in o1['chips'][1]['cls'].split() and 'p' not in o1['chips'][0]['cls'].split() and o1['saved']=='["r1","p1"]',o1)
    pg.reload();pg.wait_for_timeout(1300)
    r1s=pg.evaluate(ST)
    ok('Pinned lessons: reload with an open lesson keeps it open and My list still shows both pins',r1s['studio'] is True and r1s['hash']=='#studio/p1/learn' and r1s['title']=='Power Chords' and [x['id'] for x in r1s['chips']]==['r1','p1'] and 'p' in r1s['chips'][1]['cls'].split() and [x['id'] for x in r1s['pins'] if x['on']]==['p1'],r1s)
    pg.evaluate("()=>{const x=document.querySelector('[data-a=stu-close]');if(x)x.click()}");pg.wait_for_timeout(250)
    pg.click('#llist .lipin[data-id="p1"]');pg.wait_for_timeout(250)
    u1=pg.evaluate(ST)
    p1pin=[x for x in u1['pins'] if x['id']=='p1'][0]
    ok('Pinned lessons: pressing 📌 again removes p1 from My list and leaves r1',[x['id'] for x in u1['chips']]==['r1'] and u1['bar'] is False and u1['saved']=='["r1"]' and p1pin['on'] is False and p1pin['press']=='false' and 'Removed from My list' in u1['toast'] and u1['studio'] is False,u1)
    pg.click('#tracks .trk[data-t="rock"]');pg.wait_for_timeout(220)
    pg.click('#llist .lipin[data-id="r1"]');pg.wait_for_timeout(250)
    u2=pg.evaluate(ST)
    ok('Pinned lessons: removing the last pin saves an empty list and hides My list',len(u2['chips'])==0 and u2['bar'] is True and u2['saved']=='[]' and all(x['on'] is False and x['press']=='false' for x in u2['pins']) and u2['list']==['r0','r1','r2','r3','r4','r5','r6'],u2)
    ok('Pinned lessons: no JS errors',not errs,errs)
    c.close()
    ck,pk,ek=ctx("localStorage.setItem('guitared_pinned',JSON.stringify(['zzz','r2','bad9']));")
    k0=pk.evaluate(ST)
    ok('Pinned lessons: unknown saved ids are dropped and the known pin r2 shows in My list',k0['bar'] is False and [x['id'] for x in k0['chips']]==['r2'] and [x['id'] for x in k0['pins'] if x['on']]==['r2'] and len(k0['pins'])==7,k0)
    ok('Pinned lessons: no JS errors with unknown saved ids',not ek,ek)
    ck.close()
    cb,pb,eb=ctx("localStorage.setItem('guitared_pinned','not-json');")
    bb=pb.evaluate(ST)
    ok('Pinned lessons: an unreadable saved value falls back to an empty hidden My list without errors',bb['bar'] is True and len(bb['chips'])==0 and len(bb['pins'])==7 and bb['list']==['r0','r1','r2','r3','r4','r5','r6'] and not eb,bb)
    cb.close()
    cm,pm,em=ctx("localStorage.setItem('guitared_pinned',JSON.stringify(['r1','p1']));",390,844)
    mv=pm.evaluate("()=>{const d=document.documentElement,b=document.getElementById('pinBar'),l=document.getElementById('pinList');return {dsw:d.scrollWidth,dcw:d.clientWidth,bh:b.hidden,bsw:b.scrollWidth,bcw:b.clientWidth,lsw:l.scrollWidth,lcw:l.clientWidth,chips:[...l.querySelectorAll('[data-id]')].map(x=>{const r=x.getBoundingClientRect();return {id:x.dataset.id,w:Math.round(r.width),h:Math.round(r.height),left:Math.round(r.left),right:Math.round(r.right)}})}}")
    ok('Pinned lessons: My list fits a 390 px window without sideways overflow and both chips are visible',mv['bh'] is False and mv['dsw']<=mv['dcw']+2 and mv['bsw']<=mv['bcw']+2 and mv['lsw']<=mv['lcw']+2 and len(mv['chips'])==2 and all(x['w']>30 and x['h']>15 and x['left']>=0 and x['right']<=390 for x in mv['chips']),mv)
    ok('Pinned lessons: no JS errors in a 390 px window',not em,em)
    cm.close()
    # D: version, service worker cache and docs
    swjs=open(str(Path(ROOT,'sw.js')),encoding='utf-8').read();top=open(str(Path(ROOT,'src','html','01-shell-top.html')),encoding='utf-8').read();bot=open(str(Path(ROOT,'src','html','16-shell-bottom.html')),encoding='utf-8').read()
    rd=open(str(Path(ROOT,'README.txt')),encoding='utf-8').read();cl=open(str(Path(ROOT,'CHANGELOG.txt')),encoding='utf-8').read()
    ok('Version 2.13.29: sw.js cache name, header, footer and README agree',"const CACHE = 'guitared-v2.13.29';" in swjs and 'guitared-v2.13.28' not in swjs and '<em>v2.13.29</em>' in top and '<em>v2.13.28</em>' not in top and 'Guitared v2.13.29 ·' in bot and 'Guitared v2.13.28 ·' not in bot and rd.startswith('GUITARED v2.13.29') and 'cache guitared-v2.13.29' in rd and 'cache guitared-v2.13.28' not in rd,{'sw':'guitared-v2.13.29' in swjs,'rd':rd[:40]})
    ok('Version 2.13.29: the built index.html shows v2.13.29 in the header and footer','<em>v2.13.29</em>' in htm and 'Guitared v2.13.29 ·' in htm and 'v2.13.28</em>' not in htm,'')
    i29=cl.find("WHAT'S NEW IN 2.13.29");j29=rd.find("WHAT'S NEW IN 2.13.29")
    i28=cl.find("WHAT'S NEW IN 2.13.28");j28=rd.find("WHAT'S NEW IN 2.13.28")
    i27=cl.find("WHAT'S NEW IN 2.13.27");i26=cl.find("WHAT'S NEW IN 2.13.26");i25=cl.find("WHAT'S NEW IN 2.13.25");j27=rd.find("WHAT'S NEW IN 2.13.27");j26=rd.find("WHAT'S NEW IN 2.13.26");j25=rd.find("WHAT'S NEW IN 2.13.25")
    c29=cl[i29:i28] if 0<=i29<i28 else '';r29=rd[j29:j28] if 0<=j29<j28 else ''
    c28=cl[i28:i27] if 0<=i28<i27 else '';r28=rd[j28:j27] if 0<=j28<j27 else ''
    c27=cl[i27:i26] if 0<=i27<i26 else '';r27=rd[j27:j26] if 0<=j27<j26 else ''
    c26=cl[i26:i25] if 0<=i26<i25 else '';r26=rd[j26:j25] if 0<=j26<j25 else ''
    ok('Changelog: the 2.13.29 entry is on top, before 2.13.28, and names the resume card, Continue lesson, Open song player, the cache name and p31',bool(c29) and all(w in c29 for w in ['Resume card','Continue lesson','Open song player','guitared_resume','guitared-v2.13.29','p31']),c29[:300])
    ok('README: the 2.13.29 entry is on top, before 2.13.28, and names the resume card, Continue lesson, Open song player and the cache name',bool(r29) and all(w in r29 for w in ['Resume card','Continue lesson','Open song player','guitared-v2.13.29']),r29[:300])
    ok('Changelog: the 2.13.28 entry is on top, before 2.13.27, and names lessons 6 to 10, share a tab, the cache name, p29 and p30',bool(c28) and all(w in c28 for w in ['12-Bar Jam','How You Hit It','Open D','Pluck a Chord','Where You Strum','Share a tab by link','#tab=','guitared-v2.13.28','p29','p30']),c28[:300])
    ok('README: the 2.13.28 entry is on top, before 2.13.27, and names lessons 6 to 10, share a tab and the cache name',bool(r28) and all(w in r28 for w in ['12-Bar Jam','How You Hit It','Open D','Pluck a Chord','Where You Strum','Share a tab by link','guitared-v2.13.28']),r28[:300])
    ok('Changelog: the 2.13.27 entry sits before 2.13.26 and names the riff of the day, the cache name and p28',bool(c27) and all(w in c27 for w in ['Riff of the day','41 riffs','Hear it','Play it','guitared-v2.13.27','p28']),c27[:300])
    ok('README: the 2.13.27 entry sits before 2.13.26 and names the riff of the day and the cache name',bool(r27) and all(w in r27 for w in ['Riff of the day','41 riffs','guitared-v2.13.27']),r27[:300])
    ok('Changelog: the 2.13.26 entry sits before 2.13.25 and keeps the presets, shortcuts, My list, cache name and p27',bool(c26) and all(w in c26 for w in ['50%','75%','100%','speed slider','Tune up','Metronome','My list','guitared_pinned','guitared-v2.13.26','p27']),c26[:300])
    ok('README: the 2.13.26 entry sits before 2.13.25 and keeps the presets, shortcuts, My list and p27',bool(r26) and all(w in r26 for w in ['50%','75%','100%','Tune up','Metronome','My list','guitared_pinned','p27']),r26[:300])


@group('p28', 'v2.13.27: riff of the day card on the Learn tab')
def group_p28(p, b):
    # v2.13.27: the riff of the day card picks one lesson riff by today's date
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_learnExpanded','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    def ctx(w=1100,h=850):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(full)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1400)
        return c,pg,errs
    ST="""()=>{const card=document.getElementById('rotw');if(!card||!window.__gtdRotd)return {card:!!card,hook:!!window.__gtdRotd};
      const cur=__gtdRotd.cur(),list=__gtdRotd.list(),td=__gtdRotd.today(),pick=__gtdRotd.pick(td);
      const cyc=[];for(let i=0;i<list.length;i++){const d=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);cyc.push(__gtdRotd.pick(d).d.id)}
      const r=card.getBoundingClientRect();
      return {card:true,hook:true,title:document.getElementById('rotwTitle').textContent.trim(),name:document.getElementById('rotwName').textContent.trim(),
        from:document.getElementById('rotwFrom').textContent.trim(),id:cur&&cur.l.id,did:cur&&cur.d.id,lt:cur&&cur.l.t,dn:cur&&cur.d.n,notes:cur&&cur.d.notes.length,
        pickDid:pick&&pick.d.id,pickLid:pick&&pick.l.id,same:!!(cur&&pick&&cur.d.id===pick.d.id&&cur.l.id===pick.l.id),
        ids:list.map(x=>x.d.id),lessons:list.map(x=>x.l.id),cyc:cyc,cycUniq:new Set(cyc).size,
        nextDay:__gtdRotd.pick('2026-12-27').d.id!==__gtdRotd.pick('2026-12-28').d.id,
        stable:__gtdRotd.pick('2026-03-05').d.id===__gtdRotd.pick('2026-03-05').d.id,
        inLearn:document.getElementById('main').dataset.tab==='learn',vis:r.height>0&&r.width>0,
        btns:[...card.querySelectorAll('button')].filter(x=>(x.dataset.a||'').startsWith('rotw-')).map(x=>({id:x.id,txt:x.textContent.trim(),a:x.dataset.a}))}}"""
    c,pg,errs=ctx()
    r0=pg.evaluate(ST)
    ok('Riff of the day: the card sits in the Learn tab and names a riff from the lessons',r0['card'] and r0['hook'] and r0['inLearn'] and r0['vis'] and 'Riff of the day' in r0['title'] and r0['name']==r0['dn'] and len(r0['name'])>0 and r0['lt'] in r0['from'] and r0['notes']>=2,r0)
    wantL=sorted(['r%d'%i for i in range(1,7)]+['p%d'%i for i in range(1,7)]+['c%d'%i for i in range(1,7)]+['i%d'%i for i in range(1,7)]+['a%d'%i for i in range(1,7)]+['n9'])
    ok('Riff of the day: the 31 lessons with a Play drill give 42 riffs, all different',len(r0['ids'])==42 and len(set(r0['ids']))==42 and sorted(set(r0['lessons']))==wantL and len(set(r0['lessons']))==31 and len(r0['lessons'])==42,r0['ids'])
    ok('Riff of the day: today\'s pick is the one shown and the pick is stable for a given date',r0['same'] and r0['did']==r0['pickDid'] and r0['id']==r0['pickLid'] and r0['stable'],(r0['did'],r0['pickDid'],r0['stable']))
    ok('Riff of the day: 42 days in a row show every riff once, and the next day is a different riff',len(r0['cyc'])==42 and r0['cycUniq']==42 and r0['nextDay'],r0['cyc'])
    ok('Riff of the day: Hear it and Play it are the two card buttons',r0['btns']==[{'id':'rotwHear','txt':'🔊 Hear it','a':'rotw-hear'},{'id':'rotwPlay','txt':'🎤 Play it','a':'rotw-play'}],r0['btns'])
    pg.click('#rotwHear');pg.wait_for_timeout(350)
    h0=pg.evaluate("()=>({toast:document.getElementById('toasts').textContent})")
    ok('Riff of the day: Hear it announces the riff',r0['name'] in h0['toast'] and 'the riff of the day' in h0['toast'],h0)
    ok('Riff of the day: no JS errors after Hear it',not errs,errs)
    pg.click('#rotwPlay');pg.wait_for_timeout(600)
    PL="""()=>{const cur=__gtdRotd.cur();return {hash:location.hash,studio:document.getElementById('studio').classList.contains('open'),
      ph:(document.querySelector('.tab[data-p=play]')||{}).className||'',pPlay:(document.getElementById('pPlay')||{}).className||'',
      title:(document.querySelector('#stage .lh h3')||{}).textContent||'',coach:!!document.getElementById('coach'),
      seq:[...document.querySelectorAll('#cseq .sq')].length,blurb:(document.getElementById('cblurb')||{}).textContent||'',exp:cur&&cur.d.b||'',
      ltitle:cur&&cur.l.t,id:cur&&cur.l.id,tabOn:document.getElementById('tab-learn').getAttribute('aria-selected')}}"""
    p1=pg.evaluate(PL)
    ok('Riff of the day: Play it opens the lesson Play step with the riff drill ready',p1['studio'] and p1['hash']=='#studio/%s/play'%r0['id'] and 'on' in p1['ph'].split() and 'on' in p1['pPlay'].split() and p1['title']==p1['ltitle'] and p1['coach'] and p1['seq']==r0['notes'] and p1['blurb']==p1['exp'] and p1['tabOn']=='true' and p1['id']==r0['id'],p1)
    ok('Riff of the day: no JS errors after Play it',not errs,errs)
    c.close()
    cm,pm,em=ctx(390,844)
    MV="""()=>{const d=document.documentElement,card=document.getElementById('rotw'),h=document.getElementById('rotwHear'),p=document.getElementById('rotwPlay'),n=document.getElementById('rotwName');
      const R=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}};
      return {dsw:d.scrollWidth,dcw:d.clientWidth,card:R(card),h:R(h),p:R(p),name:R(n),nameTxt:n.textContent.trim(),vis:card.getBoundingClientRect().height>0}}"""
    mv=pm.evaluate(MV)
    ok('Riff of the day: the card fits a 390 px window with both buttons on screen',mv['vis'] and mv['dsw']<=mv['dcw']+2 and mv['card']['l']>=0 and mv['card']['r']<=390 and all(mv[k]['w']>30 and mv[k]['h']>15 for k in ('h','p')) and mv['h']['r']<=390 and mv['p']['r']<=390 and mv['name']['r']<=390,mv)
    ok('Riff of the day: no JS errors in a 390 px window',not em,em)
    cm.close()


@group('p29', 'v2.13.28: Next Steps lessons 6 to 10 (12-Bar Jam, pick attack, Open D, pluck, strum spot)')
def group_p29(p, b):
    # v2.13.28: the second half of the Berklee Next Steps plan
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_learnExpanded','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    c=b.new_context(viewport={'width':1100,'height':850});c.add_init_script(full+"if(!localStorage.getItem('guitared_mastered')){localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_prof',JSON.stringify({xp:100,best:0,hwbest:0,streak:0,last:'',done:''}))}")
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1400)
    pg.evaluate("document.querySelector('#tracks .trk[data-t=next]').click()");pg.wait_for_timeout(250)
    lst=pg.evaluate("""()=>({items:[...document.querySelectorAll('#llist .li')].map(x=>({id:x.dataset.id,txt:x.querySelector('span').textContent.trim()})),prog:document.getElementById('lprog').textContent,chip:document.getElementById('mchip').textContent,counts:[...document.querySelectorAll('#tracks .trk')].map(x=>+x.querySelector('u').textContent),all:__gtdLessonNames.all().length,tags:Object.fromEntries(['n6','n7','n8','n9','n10'].map(id=>[id,__gtdLessonNames.all().filter(x=>x.id===id)[0].styles])),tune:document.querySelector('#pres .pre[data-t=opend]')?document.querySelector('#pres .pre[data-t=opend]').textContent:''})""")
    ok('Lesson 6-10: Next Steps lists ten lessons (n1 to n10), with 41 lessons in all and track counts 7-6-6-6-6-10',[x['id'] for x in lst['items']]==['n%d'%i for i in range(1,11)] and all(t in lst['items'][i+5]['txt'] for i,t in enumerate(['The 12-Bar Jam','How You Hit It','Open D Tuning','Pluck a Chord','Where You Strum'])) and 'n6' not in ' '.join(x['id'] for x in lst['items'][:5]) and lst['prog']=='1 / 41 mastered' and lst['chip']=='🎓 1/41 mastered' and lst['counts']==[7,6,6,6,6,10] and lst['all']==41,lst)
    ok('Lesson 6-10: style tags match the Berklee plan',lst['tags']=={'n6':['blues','rock','punk'],'n7':['rock','metal','punk'],'n8':['acoustic','blues','rock'],'n9':['acoustic','country','pop'],'n10':['acoustic','country','rock']},lst['tags'])
    ok('Open D: the tuner preset list now includes Open D',lst['tune'].strip()=='Open D',lst['tune'])
    def openm(lid):
        pg.click('#llist .li[data-id=%s]'%lid);pg.wait_for_timeout(420)
    for lid,title,word in [('n6','The 12-Bar Jam','12-bar blues'),('n7','How You Hit It','Pick attack'),('n8','Open D Tuning','Open D'),('n9','Pluck a Chord','plucked chord'),('n10','Where You Strum','sound hole')]:
        openm(lid)
        lr=pg.evaluate("""()=>({title:(document.querySelector('#stage .lh h3')||{}).textContent||'',rule:(document.querySelector('#pLearn .rule')||{}).textContent||'',why:(document.querySelector('#pLearn .why')||{}).textContent||'',pts:document.querySelectorAll('#pLearn .pts .pt').length,extra:[...document.querySelectorAll('#lessonExtra .tip')].map(x=>x.textContent),hash:location.hash,src:(document.querySelector('#stage .lh .src')||{}).textContent||''})""")
        ok('Lesson %s: Learn shows the title, rule, why, three points and three extra examples'%lid[1:],lr['title']==title and word in lr['rule'] and len(lr['why'])>60 and lr['pts']==3 and len(lr['extra'])==3 and lr['hash']=='#studio/%s/learn'%lid and 'Berklee' in lr['src'],lr['title']+'|'+lr['src'])
        pg.click('.tab[data-p=watch]');pg.wait_for_timeout(330)
        w=pg.evaluate("()=>({cnt:(document.getElementById('dcnt')||{}).textContent||'',svg:(document.getElementById('dneck')||{}).innerHTML||''})")
        pg.click('#dplay');pg.wait_for_timeout(250)
        w2=pg.evaluate("()=>({btn:(document.getElementById('dplay')||{}).textContent||'',bar:document.getElementById('dbar').style.width})")
        pg.click('#dplay');pg.wait_for_timeout(150)
        ok('Lesson %s: Watch shows a 3-step demo on its own neck and plays'%lid[1:],w['cnt']=='STEP 1 / 3' and len(w['svg'])>5000 and w2['btn']=='⏸ Pause' and w2['bar']=='33.3333%',{'cnt':w['cnt'],'svg':len(w['svg']),'w2':w2})
        pg.click('.tab[data-p=play]');pg.wait_for_timeout(360)
        pl=pg.evaluate("""()=>({cls:document.getElementById('pPlay').className,wrap:[...document.querySelectorAll('#pPlay .nsx')].map(x=>x.id),coach:!!document.getElementById('coach'),seq:document.querySelectorAll('#cseq .sq').length,blurb:(document.getElementById('cblurb')||{}).textContent||''})""")
        if lid=='n9':
            ok('Lesson 9: Play is a drill with the mic coach and an 11-note G chord arpeggio up and down',pl['cls'].find('on')>=0 and pl['coach'] and pl['seq']==11 and 'Pluck one string at a time' in pl['blurb'] and '6-5-4-3-2-1' in pl['blurb'],pl)
        else:
            wid={'n6':'twWrap','n7':'nx7Wrap','n8':'nx8Wrap','n10':'nx10Wrap'}[lid]
            ok('Lesson %s: Play shows the lesson widget with its buttons'%lid[1:],pl['cls'].find('on')>=0 and pl['wrap']==[wid] and not pl['coach'],pl)
    # n6 widget: grid, tap, play, stop
    openm('n6');pg.click('.tab[data-p=play]');pg.wait_for_timeout(330)
    w6=pg.evaluate("""()=>({groups:document.querySelectorAll('#twGrid .twg').length,cells:[...document.querySelectorAll('#twGrid .twc')].map(x=>x.querySelector('b').textContent),labels:[...document.querySelectorAll('#twGrid .twg .sub')].map(x=>x.textContent),now:document.getElementById('twNow').textContent})""")
    ok('12-Bar Jam: three groups of four bars with the E blues chords E E E E A A E E B A E B',w6['groups']==3 and w6['cells']==['E','E','E','E','A','A','E','E','B','A','E','B'] and w6['labels']==['Group 1 · bars 1–4','Group 2 · bars 5–8','Group 3 · bars 9–12'] and 'Count 1 2 3 4' in w6['now'],w6)
    pg.click('#twGrid .twc[data-b="4"]');pg.wait_for_timeout(200)
    t1=pg.evaluate("()=>({bar:__gtdNextJam.state.bar,now:document.getElementById('twNow').textContent,hl:[...document.querySelectorAll('#twGrid .twc.on')].map(x=>x.dataset.b)})")
    ok('12-Bar Jam: tapping bar 5 plays A and names group 2',t1['bar']==4 and 'Bar 5 of 12' in t1['now'] and 'group 2' in t1['now'] and 'chord A' in t1['now'] and t1['hl']==['4'],t1)
    pg.click('#twPlay');pg.wait_for_timeout(2900)
    t2=pg.evaluate("()=>({on:__gtdNextJam.state.on,bar:__gtdNextJam.state.bar,now:document.getElementById('twNow').textContent,btn:document.getElementById('twPlay').textContent,hl:[...document.querySelectorAll('#twGrid .twc.on')].map(x=>x.dataset.b)})")
    ok('12-Bar Jam: Play counts in and lights bar 1 on beat 1 (group 1, chord E)',t2['on'] and t2['bar']==0 and t2['btn']=='⏹ Stop' and 'Bar 1 of 12' in t2['now'] and 'chord E' in t2['now'] and t2['hl']==['0'],t2)
    pg.click('#twPlay');pg.wait_for_timeout(200)
    t3=pg.evaluate("()=>({on:__gtdNextJam.state.on,bar:__gtdNextJam.state.bar,btn:document.getElementById('twPlay').textContent,hl:document.querySelectorAll('#twGrid .twc.on').length})")
    ok('12-Bar Jam: Stop clears the highlight and resets the button',t3['on'] is False and t3['bar']==-1 and t3['btn']=='▶ Play the 12 bars' and t3['hl']==0,t3)
    # n7 widget
    openm('n7');pg.click('.tab[data-p=play]');pg.wait_for_timeout(330)
    p7=pg.evaluate("()=>({btns:[...document.querySelectorAll('#nx7Play button')].map(x=>x.dataset.k),on:(document.querySelector('#nx7Play button.on')||{}).dataset.k||'',tip:document.getElementById('nx7Tip').textContent})")
    ok('Pick attack: Soft, Medium and Hard buttons play the same E5 chord, Medium by default',p7['btns']==['soft','med','hard'] and p7['on']=='med' and 'Medium' in p7['tip'] and 'even' in p7['tip'],p7)
    pg.click('#nx7Play button[data-k=hard]');pg.wait_for_timeout(230)
    p7b=pg.evaluate("()=>({hit:__gtdNextPick.state.hit,on:(document.querySelector('#nx7Play button.on')||{}).dataset.k||'',tip:document.getElementById('nx7Tip').textContent,msg:document.getElementById('nx7Msg').textContent})")
    ok('Pick attack: Hard changes the tip and message to the bright, pick-noise attack',p7b['hit']=='hard' and p7b['on']=='hard' and 'Hard' in p7b['tip'] and 'pick noise' in p7b['tip'] and 'pick noise' in p7b['msg'] and p7b['msg'].count('Hard')==1,p7b)
    pg.click('#nx7Play button[data-k=soft]');pg.wait_for_timeout(230)
    s7=pg.evaluate("()=>({hit:__gtdNextPick.state.hit,tip:document.getElementById('nx7Tip').textContent,msg:document.getElementById('nx7Msg').textContent})")
    ok('Pick attack: Soft names the round, warm attack',s7['hit']=='soft' and 'round' in s7['tip'] and 'round' in s7['msg'] and s7['msg'].count('Soft')==1,s7)
    # n8 widget
    openm('n8');pg.click('.tab[data-p=play]');pg.wait_for_timeout(330)
    p8=pg.evaluate("()=>({btns:[...document.querySelectorAll('#nx8Pick button')].map(x=>x.dataset.f),on:(document.querySelector('#nx8Pick button.on')||{}).dataset.f||'',tip:document.getElementById('nx8Tip').textContent,tune:__gtdNextOpenD.tune().v})")
    ok('Open D: fret 0 (D), 2 (E) and 3 (F) buttons, open strings D major by default and tuning D A D F# A D',p8['btns']==['0','2','3'] and p8['on']=='0' and 'Fret 0 · D major' in p8['tip'] and 'D A D F# A D' in p8['tip'] and p8['tune']==[38,45,50,54,57,62],p8)
    pg.click('#nx8Pick button[data-f="2"]');pg.wait_for_timeout(230)
    p8b=pg.evaluate("()=>({fret:__gtdNextOpenD.state.fret,on:(document.querySelector('#nx8Pick button.on')||{}).dataset.f||'',tip:document.getElementById('nx8Tip').textContent,msg:document.getElementById('nx8Msg').textContent})")
    ok('Open D: fret 2 shows one finger flat = E major',p8b['fret']==2 and p8b['on']=='2' and 'Fret 2 · E major' in p8b['tip'] and 'barre' in p8b['tip'] and 'E major' in p8b['msg'],p8b)
    pg.click('#nx8Pick button[data-f="3"]');pg.wait_for_timeout(230)
    p8c=pg.evaluate("()=>({fret:__gtdNextOpenD.state.fret,tip:document.getElementById('nx8Tip').textContent})")
    ok('Open D: fret 3 shows F major',p8c['fret']==3 and 'Fret 3 · F major' in p8c['tip'],p8c)
    # n10 widget
    openm('n10');pg.click('.tab[data-p=play]');pg.wait_for_timeout(330)
    p10=pg.evaluate("()=>({btns:[...document.querySelectorAll('#nx10Play button')].map(x=>x.dataset.k),on:(document.querySelector('#nx10Play button.on')||{}).dataset.k||'',tip:document.getElementById('nx10Tip').textContent})")
    ok('Where you strum: three spots with the middle by default',p10['btns']==['hole','mid','bridge'] and p10['on']=='mid' and 'balanced' in p10['tip'],p10)
    pg.click('#nx10Play button[data-k=hole]');pg.wait_for_timeout(230)
    p10b=pg.evaluate("()=>({spot:__gtdNextStrum.state.spot,tip:document.getElementById('nx10Tip').textContent,msg:document.getElementById('nx10Msg').textContent})")
    ok('Where you strum: the sound hole is warm and round',p10b['spot']=='hole' and 'sound hole' in p10b['tip'] and 'warm' in p10b['tip'] and 'warm' in p10b['msg'] and p10b['msg'].count('sound hole')==1,p10b)
    pg.click('#nx10Play button[data-k=bridge]');pg.wait_for_timeout(230)
    p10c=pg.evaluate("()=>({spot:__gtdNextStrum.state.spot,on:(document.querySelector('#nx10Play button.on')||{}).dataset.k||'',tip:document.getElementById('nx10Tip').textContent,msg:document.getElementById('nx10Msg').textContent})")
    ok('Where you strum: the bridge is bright and thin',p10c['spot']=='bridge' and p10c['on']=='bridge' and 'Near the bridge' in p10c['tip'] and 'bright' in p10c['tip'] and 'bright' in p10c['msg'] and p10c['msg'].count('Near the bridge')==1,p10c)
    # the quiz of ten for each lesson
    for lid in ['n6','n7','n8','n9','n10']:
        openm(lid);pg.click('.tab[data-p=prove]');pg.wait_for_timeout(360)
        okq=True;nq=0;badq=[]
        for qi in range(12):
            q=pg.evaluate("()=>{const z=__gtdNextSteps.quiz();return z&&z.done?{done:true}:z&&z.q?z.q:null}")
            if not q: badq.append(('noq',qi));okq=False;break
            if q.get('done'): break
            if q['t']!='mc' or not isinstance(q.get('a'),int): badq.append((q.get('t'),qi));okq=False;break
            nq+=1
            pg.click('#qin .opt[data-i="%d"]'%q['a']);pg.wait_for_timeout(140)
            fb=pg.evaluate("()=>({good:document.getElementById('fb').classList.contains('good'),txt:document.getElementById('fb').textContent})")
            if not fb['good']: badq.append(('wrong',qi,fb['txt'][:40]));okq=False;break
            pg.click('#qfoot button[data-a=qnext]');pg.wait_for_timeout(170)
        res=pg.evaluate("()=>({txt:(document.querySelector('#qin .res')||{}).textContent||'',stats:[...document.querySelectorAll('#qin .rstats .rs b')].map(x=>x.textContent),marks:__gtdNextSteps.quiz().marks.slice(),mastered:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp,badge:(document.querySelector('#stage .badge')||{}).textContent||''})")
        ok('Lesson %s: the quiz of ten asks ten multiple-choice questions and a perfect run masters the lesson'%lid[1:],okq and nq==10 and len(res['marks'])==10 and all(res['marks']) and res['stats'][:2]==['10/10','100%'] and 'LESSON MASTERED' in res['txt'] and lid in res['mastered'] and res['badge']=='✅ Mastered',badq or {'n':nq,'xp':res['xp']})
    fin=pg.evaluate("()=>({m:JSON.parse(localStorage.getItem('guitared_mastered')||'[]'),xp:__gtdDaily.P.xp})")
    ok('Lesson 6-10: all five lessons sit in the mastered list and each quiz paid XP',all(x in fin['m'] for x in ['n6','n7','n8','n9','n10']) and fin['xp']>=250,fin)
    # 390 px layout for each Play step
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(250)
    ovs={}
    for lid in ['n6','n7','n8','n9','n10']:
        pg.click('#llist .li[data-id=%s]'%lid);pg.wait_for_timeout(380)
        pg.click('.tab[data-p=play]');pg.wait_for_timeout(340)
        ovs[lid]=pg.evaluate("()=>{const d=document.documentElement,w=document.getElementById('pPlay');return {sw:d.scrollWidth,cw:d.clientWidth,ww:w?w.scrollWidth:0,wcw:w?w.clientWidth:0}}")
    ok('Lesson 6-10: every Play step fits a 390 px window without sideways overflow',all(v['sw']<=v['cw']+2 and (v['ww']==0 or v['ww']<=v['wcw']+2) for v in ovs.values()),ovs)
    ok('Lesson 6-10: no JS errors during the whole run',not errs,errs)
    c.close()


@group('p30', 'v2.13.28: share a tab by link (#tab=)')
def group_p30(p, b):
    # v2.13.28: the tab editor packs a tab into the URL hash and opens it again
    full="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    def ctx(w=1100,h=850):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(full)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));return c,pg,errs
    c,pg,errs=ctx();pg.goto(U);pg.wait_for_timeout(1400)
    pg.evaluate("document.querySelector('#tab-play').click()");pg.wait_for_timeout(300)
    pg.click('#tabEdit');pg.wait_for_timeout(220)
    ui=pg.evaluate("()=>{const b=document.getElementById('tabEditorShare');return {btn:!!b,txt:b?b.textContent.trim():'',wrap:document.getElementById('tabEditorWrap').style.display,empty:__gtdTabShare.link(),toast:document.getElementById('toasts').textContent}}")
    ok('Share tab: the tab editor has a 🔗 Share link button',ui['btn'] and ui['txt']=='🔗 Share link' and ui['wrap']=='block',ui)
    ok('Share tab: an empty editor gives no link and shows a warning',ui['empty']=='' and 'Open a tab or write one in the editor first' in ui['toast'],ui['toast'][-80:])
    tab="e|----------------|\nB|----------------|\nG|----------------|\nD|----------------|\nA|--0--0--3--3--5-|\nE|--0--0--3--3--5-|"
    pg.fill('#tabEditor',tab);pg.select_option('#tabSig','3/4');pg.select_option('#tabFit','0');pg.select_option('#tabSnap','8')
    pg.evaluate("()=>{const b=document.getElementById('tabBpm');b.value=140;b.dispatchEvent(new Event('input',{bubbles:true}))}")
    pg.wait_for_timeout(300)
    sh=pg.evaluate("()=>({url:__gtdTabShare.link(),data:__gtdTabShare.data()})")
    code=sh['url'].split('#tab=')[1] if '#tab=' in sh['url'] else ''
    ok('Share tab: the link packs the tab, time signature, bars, snap and BPM after # as base64url',sh['url'].startswith(U+'#tab=') and len(code)>40 and code.replace('-','').replace('_','').isalnum() and sh['data']['v']==1 and sh['data']['tab']==tab and sh['data']['sig']=='3/4' and sh['data']['fit'] is False and sh['data']['snap']=='8' and sh['data']['bpm']==140,sh['data'].get('sig'))
    pg.click('#tabEditorShare');pg.wait_for_timeout(450)
    tst=pg.evaluate("()=>document.getElementById('toasts').textContent")
    ok('Share tab: the Share link button copies the link and says so',('Tab link copied' in tst) or ('Could not copy the link' in tst),tst[-90:])
    ok('Share tab: no JS errors after Share link',not errs,errs)
    c2,pg2,e2=ctx();pg2.goto(sh['url']);pg2.wait_for_timeout(1600)
    st=pg2.evaluate("""()=>{const z=__gtdTabShare.state();return {hash:location.hash,shown:document.getElementById('tabEditorWrap').style.display,val:document.getElementById('tabEditor').value,title:document.getElementById('tabTitle').textContent,artist:document.getElementById('tabArtist').textContent,pre:document.getElementById('tabPre').textContent,sig:document.getElementById('tabSig').value,fit:document.getElementById('tabFit').value,snap:document.getElementById('tabSnap').value,bpm:document.getElementById('tabBpm').value,ev:z.events,total:z.total,cur:z.cur,on:z.on,tabOn:document.getElementById('tab-play').getAttribute('aria-selected'),panel:document.getElementById('main').dataset.tab,toast:document.getElementById('toasts').textContent}}""")
    ok('Share tab: opening the link loads the tab into the editor with its title, timing and tuning and opens the Play tab',st['hash'].startswith('#tab=') and st['shown']=='block' and st['val']==tab and st['title']=='Custom tab' and st['artist']=='Shared link' and st['pre']==tab and st['sig']=='3/4' and st['fit']=='0' and st['snap']=='8' and st['bpm']=='140' and 'Shared tab loaded' in st['toast'] and st['panel']=='play' and st['tabOn']=='true' and st['cur']['t']=='Custom tab' and st['cur']['bpm']==140 and 'shared' in st['cur']['tags'],{'title':st['title'],'panel':st['panel'],'bpm':st['bpm'],'toast':st['toast'][-60:]})
    ok('Share tab: the loaded tab has playable events from its notes',st['ev']>=4 and st['ev']==st['total'] and st['on'] is False,{'ev':st['ev'],'total':st['total']})
    pg2.click('#tabEditorPlay');pg2.wait_for_timeout(350)
    on1=pg2.evaluate("()=>({on:__gtdTabShare.state().on,btn:document.getElementById('tabPlay').textContent})")
    pg2.click('#tabEditorPlay');pg2.wait_for_timeout(250)
    on2=pg2.evaluate("()=>__gtdTabShare.state().on")
    ok('Share tab: the loaded tab plays with ▶ Play this tab and stops again',on1['on'] is True and on2 is False,on1)
    ok('Share tab: no JS errors in the shared-tab window',not e2,e2)
    c2.close()
    # bad link data is ignored with a message
    c3,pg3,e3=ctx();pg3.goto(U+'#tab=%%%bad');pg3.wait_for_timeout(1400)
    bad1=pg3.evaluate("()=>({toast:document.getElementById('toasts').textContent,shown:document.getElementById('tabEditorWrap').style.display,panel:document.getElementById('main').dataset.tab})")
    ok('Share tab: a malformed link is ignored with a warning, the editor stays closed and the app loads','That tab link is not valid' in bad1['toast'] and bad1['shown']=='none' and bad1['panel']=='learn',bad1)
    pg3.goto(U+'#tab=AAAAAAAA');pg3.wait_for_timeout(1200)
    bad2=pg3.evaluate("()=>document.getElementById('toasts').textContent")
    ok('Share tab: a link that is not tab JSON is ignored with a warning','That tab link is not valid' in bad2,bad2[-80:])
    import base64
    def b64u(s): return base64.urlsafe_b64encode(s.encode()).decode().rstrip('=')
    pg3.goto(U+'#tab='+b64u(json.dumps({'v':1,'t':'Bad','tab':'no notes here'})));pg3.wait_for_timeout(1200)
    bad3=pg3.evaluate("()=>({toast:document.getElementById('toasts').textContent,shown:document.getElementById('tabEditorWrap').style.display})")
    ok('Share tab: a link with no playable tab notes is ignored with a warning','not valid' in bad3['toast'] or 'no playable notes' in bad3['toast'],bad3)
    pg3.goto(U+'#tab='+b64u(json.dumps({'v':1,'tab':tab,'bpm':'fast','sig':'9/9','fit':'x','snap':'77','tun':[1,2]})));pg3.wait_for_timeout(1400)
    bad4=pg3.evaluate("()=>{const z=__gtdTabShare.state();return {bpm:z.cur?z.cur.bpm:0,sig:document.getElementById('tabSig').value,fit:document.getElementById('tabFit').value,snap:document.getElementById('tabSnap').value,opts:z.cur?z.cur.opts:null,title:document.getElementById('tabTitle').textContent}}")
    ok('Share tab: bad timing fields fall back to safe defaults (BPM 110, 4/4, fit on, snap off)',bad4['bpm']==110 and bad4['sig']=='4/4' and bad4['fit']=='1' and bad4['snap']=='' and bad4['opts'] and not bad4['opts'].get('tuning'),bad4)
    hostile='"><img src=x onerror=window.__pwn=(window.__pwn||0)+1>'
    pg3.goto(U+'#tab='+b64u(json.dumps({'v':1,'t':hostile,'a':hostile,'d':hostile,'tab':tab})));pg3.wait_for_timeout(1400)
    hs=pg3.evaluate("()=>({pwn:window.__pwn||0,imgs:document.querySelectorAll('img[src=x]').length,title:document.getElementById('tabTitle').textContent,artist:document.getElementById('tabArtist').textContent,desc:document.getElementById('tabDesc').textContent,shown:document.getElementById('tabEditorWrap').style.display})")
    ok('Share tab: a hostile title, artist and description show as plain text and inject nothing',hs['pwn']==0 and hs['imgs']==0 and hs['title']==hostile and hs['artist']==hostile[:60] and hs['shown']=='block' and hs['desc'].startswith('"><img'),hs)
    ok('Share tab: no JS errors for bad or hostile links',not e3,e3)
    c3.close()
    # library tab, oversize guard and 390 px
    pg.evaluate("()=>{document.getElementById('tabEditorWrap').style.display='block'}")
    pg.click('#tabEditorClear');pg.wait_for_timeout(150)
    pg.locator('#tabGrid .tabitem').first.click();pg.wait_for_timeout(450)
    lib=pg.evaluate("()=>{const u=__gtdTabShare.link(),d=__gtdTabShare.data();return {url:u,data:d,ev:__gtdTabShare.state().events}}")
    ok('Share tab: a tab loaded from the library can be shared too',lib['url'].startswith(U+'#tab=') and lib['data']['t']=='Open-String Power Riff' and lib['data']['a']=='Educational · Rock' and lib['data']['tab'].startswith('e|') and len(lib['url'])>len(U)+80,lib['data']['t'])
    c4,pg4,e4=ctx();pg4.goto(lib['url']);pg4.wait_for_timeout(1600)
    ls=pg4.evaluate("()=>({title:document.getElementById('tabTitle').textContent,artist:document.getElementById('tabArtist').textContent,ev:__gtdTabShare.state().events,pre:document.getElementById('tabPre').textContent.slice(0,20)})")
    ok('Share tab: the library-tab link opens that tab with its title, artist and playable notes',ls['title']=='Open-String Power Riff' and ls['artist']=='Educational · Rock' and ls['ev']>=10 and ls['pre'].startswith('e|-'),ls)
    ok('Share tab: no JS errors in the library-tab window',not e4,e4)
    c4.close()
    pg.evaluate("document.getElementById('tabEditorWrap').style.display='block'");pg.wait_for_timeout(150)
    ov=pg.evaluate("()=>{const e=document.getElementById('tabEditor');e.value='e|'+'0-'.repeat(1600)+'|';return {len:e.value.length,data:__gtdTabShare.data(),link:__gtdTabShare.link()}}")
    ok('Share tab: a tab over 3000 characters is not packed into a link',ov['len']>3000 and ov['data'] is None and ov['link']=='',ov['len'])
    pg.goto(U+'#tab='+'A'*6100);pg.wait_for_timeout(1300)
    big=pg.evaluate("()=>({toast:document.getElementById('toasts').textContent,shown:document.getElementById('tabEditorWrap').style.display})")
    ok('Share tab: a very long link is ignored with a warning','not valid' in big['toast'] and 'Shared tab loaded' not in big['toast'],big)
    ok('Share tab: no JS errors after oversize input',not errs,errs)
    c.close()
    cm,pm,em=ctx(390,844);pm.goto(U);pm.wait_for_timeout(1400)
    pm.evaluate("document.querySelector('#tab-play').click()");pm.wait_for_timeout(300)
    pm.click('#tabEdit');pm.wait_for_timeout(250)
    mv=pm.evaluate("""()=>{const d=document.documentElement,b=document.getElementById('tabEditorShare'),w=document.getElementById('tabEditorWrap');const r=b.getBoundingClientRect(),rw=w.getBoundingClientRect();return {dsw:d.scrollWidth,dcw:d.clientWidth,btn:b.textContent.trim(),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height),ww:Math.round(rw.width),wr:Math.round(rw.right)}}""")
    ok('Share tab: the Share link button fits a 390 px window inside the editor',mv['dsw']<=mv['dcw']+2 and mv['btn']=='🔗 Share link' and mv['l']>=0 and mv['r']<=390 and mv['w']>40 and mv['h']>15 and mv['wr']<=390,mv)
    ok('Share tab: no JS errors in a 390 px window',not em,em)
    cm.close()

@group('p31', 'v2.13.29: resume card on the Learn tab (last lesson step, last song speed)')
def group_p31(p, b):
    # v2.13.29: the Learn tab shows where you stopped, with one tap to continue
    base="localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_startHere','true');localStorage.setItem('guitared_learnExpanded','true');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));"
    def ctx(w=1100,h=850,seed=''):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(base+seed)
        pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1400)
        return c,pg,errs
    ST="""()=>{const card=document.getElementById('resume'),box=document.getElementById('resList');
      const rows=[...box.querySelectorAll('.resrow')].map(r=>({src:r.querySelector('.ressrc').textContent,ttl:r.querySelector('.resttl').textContent,meta:r.querySelector('.resmeta').textContent,btn:r.querySelector('[data-res]').textContent,res:r.querySelector('[data-res]').dataset.res}));
      const r=card.getBoundingClientRect(),raw=localStorage.getItem('guitared_resume');
      return {card:!!card,hook:!!window.__gtdResume,hidden:card.hidden,vis:!card.hidden&&r.height>0&&r.width>0,rows:rows,
        title:document.getElementById('resumeTitle').textContent.trim(),clear:(document.getElementById('resumeClear')||{}).textContent||'',
        inLearn:(card.parentElement||{}).id||'',rotwIn:(document.getElementById('rotw').parentElement||{}).id||'',
        tab:document.getElementById('main').dataset.tab,saved:raw?(raw[0]=='{'||raw[0]=='['?JSON.parse(raw):raw):null,st:window.__gtdResume?__gtdResume.state():null}}"""
    # A: fresh profile: hidden, no rows, inside the Learn panel
    c,pg,errs=ctx()
    r0=pg.evaluate(ST)
    ok('Resume card: hidden on a fresh profile with no rows, inside the Learn panel',r0['card'] and r0['hook'] and r0['hidden'] and not r0['vis'] and r0['rows']==[] and r0['inLearn']=='panel-learn' and r0['saved'] is None and r0['st']['on'] is False,r0)
    ok('Resume card: the header names the card and carries a Clear button',r0['title'].startswith('↩ Pick up where you left off') and r0['clear'].strip()=='✕ Clear',r0['title'])
    pg.evaluate("document.querySelector('#tab-play').click()");pg.wait_for_timeout(300)
    pv=pg.evaluate("()=>({tab:document.getElementById('main').dataset.tab,rotw:document.getElementById('rotw').offsetParent!==null,res:document.getElementById('resume').offsetParent!==null})")
    pg.evaluate("document.querySelector('#tab-learn').click()");pg.wait_for_timeout(300)
    lv=pg.evaluate("()=>({tab:document.getElementById('main').dataset.tab,rotw:document.getElementById('rotw').offsetParent!==null})")
    ok('Resume card: both the resume card and the riff of the day card live in the Learn panel only',r0['rotwIn']=='panel-learn' and pv['tab']=='play' and pv['rotw'] is False and pv['res'] is False and lv['tab']=='learn' and lv['rotw'] is True,(pv,lv))
    # B: open a lesson, change step, reload, continue
    pg.click('#llist .li[data-id="r2"]');pg.wait_for_timeout(420)
    l1=pg.evaluate(ST)
    l2t=pg.evaluate("()=>__gtdLessonNames.title('r2')")
    ok('Resume card: opening a lesson shows it as half done with step 1 of 4',len(l1['rows'])==1 and l1['rows'][0]=={'src':'📖 Lead Guitar · lesson 3','ttl':l2t,'meta':'Stopped at step 1 of 4 · 📏 Rule','btn':'▶ Continue lesson','res':'lesson'} and l1['hidden'] is False and l1['saved']=={'lesson':{'id':'r2','ph':'learn'},'song':None},l1['rows'])
    pg.click('.tab[data-p=watch]');pg.wait_for_timeout(300)
    pg.click('.tab[data-p=prove]');pg.wait_for_timeout(300)
    l3=pg.evaluate(ST)
    ok('Resume card: changing the lesson step updates the row and the saved step',l3['rows'][0]['meta']=='Stopped at step 3 of 4 · ✅ Prove' and l3['saved']['lesson']=={'id':'r2','ph':'prove'},l3['rows'])
    pg.reload();pg.wait_for_timeout(1500)
    l4=pg.evaluate(ST)
    ok('Resume card: after a reload the card still shows the lesson and step',len(l4['rows'])==1 and l4['rows'][0]['meta']=='Stopped at step 3 of 4 · ✅ Prove' and l4['hidden'] is False and l4['saved']['lesson']=={'id':'r2','ph':'prove'},l4['rows'])
    pg.evaluate("document.querySelector('[data-a=stu-close]').click()");pg.wait_for_timeout(450)
    lc=pg.evaluate(ST)
    ok('Resume card: with the studio closed the card is on screen in the Learn tab',lc['vis'] and lc['inLearn']=='panel-learn' and lc['tab']=='learn' and len(lc['rows'])==1,lc['rows'])
    pg.click('#resList [data-res="lesson"]');pg.wait_for_timeout(800)
    l5=pg.evaluate("""()=>{const st=document.getElementById('studio'),r=st.getBoundingClientRect();return {hash:location.hash,open:st.classList.contains('open'),ph:(document.querySelector('.tab[data-p=prove]')||{}).className||'',on:(document.getElementById('pProve')||{}).className||'',tab:document.getElementById('main').dataset.tab,tabOn:document.getElementById('tab-learn').getAttribute('aria-selected'),toast:document.getElementById('toasts').textContent,top:Math.round(r.top),vis:r.top<innerHeight&&r.bottom>0}}""")
    ok('Resume card: Continue lesson opens that lesson at the stopped step and brings the studio into view',l5['hash']=='#studio/r2/prove' and l5['open'] and 'on' in l5['ph'].split() and 'on' in l5['on'].split() and l5['tab']=='learn' and l5['tabOn']=='true' and 'Back to ' in l5['toast'] and l5['vis'] and l5['top']<420,l5)
    ok('Resume card: no JS errors in the lesson flow',not errs,errs)
    c.close()
    # C: mastered lessons are not offered and do not replace a half-done lesson
    MS="localStorage.setItem('guitared_mastered',JSON.stringify(['r1']));localStorage.setItem('guitared_resume',JSON.stringify({lesson:{id:'r1',ph:'prove'},song:null}));"
    c2,pg2,e2=ctx(seed=MS)
    m0=pg2.evaluate(ST)
    ok('Resume card: a mastered lesson is not offered and its saved row is dropped',m0['hidden'] and m0['rows']==[] and m0['saved']=={'lesson':None,'song':None} and m0['st']['on'] is False,m0)
    pg2.click('#llist .li[data-id="r2"]');pg2.wait_for_timeout(380)
    pg2.click('#llist .li[data-id="r1"]');pg2.wait_for_timeout(380)
    m1=pg2.evaluate(ST)
    ok('Resume card: opening a mastered lesson keeps the half-done lesson in place',len(m1['rows'])==1 and m1['rows'][0]['res']=='lesson' and m1['saved']['lesson']=={'id':'r2','ph':'learn'} and m1['saved']['song'] is None,m1['rows'])
    ok('Resume card: no JS errors with a mastered saved lesson',not e2,e2)
    c2.close()
    # D: song row, Open song player, live speed change, Clear
    SG="localStorage.setItem('guitared_songplay',JSON.stringify({speed:75,vol:100,loop:false,ci:false,name:'My Song.mp3',songs:{}}));"
    c3,pg3,e3=ctx(seed=SG)
    s0=pg3.evaluate(ST)
    ok('Resume card: a saved song shows its name and speed as the song row',len(s0['rows'])==1 and s0['rows'][0]=={'src':'🎧 Song player','ttl':'My Song.mp3','meta':'Stopped at 75% speed · load the file again to play','btn':'▶ Open song player','res':'song'} and s0['vis'] and s0['st']['song']=={'name':'My Song.mp3','speed':75},s0['rows'])
    pg3.click('#resList [data-res="song"]');pg3.wait_for_timeout(800)
    so=pg3.evaluate("""()=>{const d=document.getElementById('songplay'),r=d.getBoundingClientRect();return {tab:document.getElementById('main').dataset.tab,tabOn:document.getElementById('tab-play').getAttribute('aria-selected'),open:d.open,vis:r.top<innerHeight&&r.bottom>0,spd:document.getElementById('spSpeed').value,spv:document.getElementById('spSpeedV').textContent,toast:document.getElementById('toasts').textContent,top:Math.round(r.top)}}""")
    ok('Resume card: Open song player shows the song player at the saved speed and says to load the file again',so['tab']=='play' and so['tabOn']=='true' and so['open'] and so['vis'] and so['spd']=='75' and so['spv']=='75%' and 'Load My Song.mp3 again to play at 75%' in so['toast'],so)
    pg3.click('#songplay .spdpre button[data-sp="50"]');pg3.wait_for_timeout(320)
    pg3.evaluate("document.querySelector('#tab-learn').click()");pg3.wait_for_timeout(320)
    s1=pg3.evaluate(ST)
    ok('Resume card: changing the song speed updates the row and saves the new speed',len(s1['rows'])==1 and s1['rows'][0]['meta']=='Stopped at 50% speed · load the file again to play' and s1['saved']['song']=={'name':'My Song.mp3','speed':50},s1['rows'])
    pg3.click('#resumeClear');pg3.wait_for_timeout(320)
    s2=pg3.evaluate(ST);t2=pg3.evaluate("document.getElementById('toasts').textContent")
    ok('Resume card: Clear removes both rows, hides the card and saves that',s2['hidden'] and s2['rows']==[] and s2['saved']=={'lesson':None,'song':None} and s2['st']['on'] is False and 'Resume card cleared' in t2,(s2,t2[-60:]))
    pg3.reload();pg3.wait_for_timeout(1500)
    s3=pg3.evaluate(ST)
    ok('Resume card: after Clear and a reload the card stays hidden',s3['hidden'] and s3['rows']==[] and s3['saved']=={'lesson':None,'song':None},s3)
    ok('Resume card: no JS errors in the song flow',not e3,e3)
    c3.close()
    # E: hostile name, unreadable and bad saved values
    HOST='"><img src=x onerror=window.__pwn=(window.__pwn||0)+1>.mp3'
    HX="localStorage.setItem('guitared_resume',JSON.stringify({lesson:{id:'zzz',ph:'nope'},song:{name:%s,speed:80}}));" % json.dumps(HOST)
    c4,pg4,e4=ctx(seed=HX)
    hs=pg4.evaluate("""()=>{const card=document.getElementById('resume');return {pwn:window.__pwn||0,imgs:document.querySelectorAll('img[src=x]').length,rows:card.querySelectorAll('.resrow').length,ttl:(card.querySelector('.resttl')||{}).textContent||'',meta:(card.querySelector('.resmeta')||{}).textContent||'',hidden:card.hidden}}""")
    ok('Resume card: unknown lesson ids and bad steps are dropped, and a hostile song name shows as plain text',hs['pwn']==0 and hs['imgs']==0 and hs['hidden'] is False and hs['rows']==1 and hs['ttl']==HOST and hs['meta']=='Stopped at 80% speed · load the file again to play',hs)
    ok('Resume card: no JS errors with hostile saved data',not e4,e4)
    c4.close()
    c5,pg5,e5=ctx(seed="localStorage.setItem('guitared_resume','not-json');")
    b0=pg5.evaluate(ST)
    ok('Resume card: an unreadable saved value is ignored without errors',b0['hidden'] and b0['rows']==[] and not e5,b0)
    c5.close()
    c6,pg6,e6=ctx(seed="localStorage.setItem('guitared_resume',JSON.stringify({lesson:{id:'r2',ph:'weird'},song:null}));")
    b1=pg6.evaluate(ST)
    ok('Resume card: a lesson with a bad step is dropped and the card stays hidden',b1['hidden'] and b1['rows']==[] and not e6,b1)
    c6.close()
    # F: 390 px fit
    M390="localStorage.setItem('guitared_resume',JSON.stringify({lesson:{id:'r2',ph:'play'},song:{name:'A Very Long Song File Name For Testing The Wrap On Small Screens.mp3',speed:80}}));"
    cm,pm,em=ctx(390,844,seed=M390)
    MV="""()=>{const d=document.documentElement,card=document.getElementById('resume'),box=document.getElementById('resList');
      const R=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}};
      return {dsw:d.scrollWidth,dcw:d.clientWidth,card:R(card),box:R(box),rows:box.querySelectorAll('.resrow').length,
        btns:[...box.querySelectorAll('[data-res]')].map(R),titles:[...box.querySelectorAll('.resttl')].map(R),clear:R(document.getElementById('resumeClear')),vis:card.getBoundingClientRect().height>0}}"""
    mv=pm.evaluate(MV)
    ok('Resume card: both rows and buttons fit a 390 px window without sideways overflow',mv['vis'] and mv['rows']==2 and mv['dsw']<=mv['dcw']+2 and mv['card']['l']>=0 and mv['card']['r']<=390 and all(x['l']>=0 and x['r']<=390 and x['w']>40 and x['h']>15 for x in mv['btns']) and all(x['r']<=390 for x in mv['titles']) and mv['clear']['r']<=390,mv)
    ok('Resume card: no JS errors in a 390 px window',not em,em)
    cm.close()


def main():
    ap=argparse.ArgumentParser(description='Headless smoke test for Guitared')
    ap.add_argument('--only',action='append',default=[],metavar='NAME',help='run only this group; use commas or repeat the flag')
    ap.add_argument('--list',action='store_true',help='list the group names and exit')
    a=ap.parse_args()
    known=[n for n,_,_ in GROUPS]
    if a.list:
        for n,t,_ in GROUPS: print('%-5s %s'%(n,t))
        return 0
    want=[x.strip() for v in a.only for x in v.split(',') if x.strip()]
    bad=[n for n in want if n not in known]
    if bad:
        print('Unknown group: %s. Known groups: %s'%(', '.join(bad), ', '.join(known)))
        return 2
    run=[(n,fn) for n,_,fn in GROUPS if not want or n in want]
    srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            for n,fn in run:
                run_group(n,fn,p,b)
            b.close()
    finally:
        srv.terminate()
    print('\n%d failed'%len(fails) if fails else '\nALL PASSED')
    return 1 if fails else 0


if __name__=='__main__':
    sys.exit(main())
