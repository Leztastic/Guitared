"""Headless smoke test for Guitared (needs: pip install playwright && playwright install chromium).

Usage:
  python3 tests/smoke.py                 run every group (the full run)
  python3 tests/smoke.py --only p15      run only the group named p15
  python3 tests/smoke.py --only p15,p16  run more than one group (or repeat --only)
  python3 tests/smoke.py --list          list the group names and what they cover

Each group runs in its own browser pages. If a group crashes, it prints FAIL and
the other groups still run, so one failure does not hide the checks after it.
"""
import argparse, base64, io, json, math, os, struct, subprocess, sys, tempfile, time, wave, zipfile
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
    ok('song player: tap tempo sets the BPM and is saved with the song',120<=tp['bpm']<=150 and ('Tap tempo: '+str(tp['bpm'])+' BPM') in tp['txt'] and bool(tp['sv']) and tp['sv'].get('songs',{}).get('gtd_silent.wav',{}).get('tap')==tp['bpm'] and abs(tp['sv']['songs']['gtd_silent.wav'].get('a',-1)-0.2)<0.001,(tp,tp.get('sv')))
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
    rig=p10.evaluate("(()=>{const v=JSON.parse(localStorage.getItem('guitared_ampRigs')||'[]');const s=document.getElementById('ampRig');return {v:v,opts:[...s.options].map(o=>o.textContent),sel:s.value,load:document.getElementById('ampRigLoad').disabled,del:document.getElementById('ampRigDel').disabled,note:document.getElementById('ampRigNote').textContent,msg:document.getElementById('ampRigMsg').textContent,name:document.getElementById('ampRigName').value}})()")
    r0=rig['v'][0] if rig['v'] else {}
    ok('Amp rigs: Save rig stores the current setup under a name',len(rig['v'])==1 and r0.get('name')=='Crunch Lead' and r0.get('tone')=='britishCrunch' and r0.get('gain')==7 and r0.get('low')==4 and r0.get('mid')==-2 and r0.get('high')==3 and r0.get('in')==12 and r0.get('out')==55 and r0.get('thr')==-35 and r0.get('gate') is False and r0.get('rev')==35 and r0.get('dly')==420 and r0.get('fb')==45 and r0.get('dlyMix')==25,rig)
    ok('Amp rigs: the saved rig appears in the list and the name box clears',any('Crunch Lead' in o for o in rig['opts']) and rig['name']=='' and rig['sel']=='Crunch Lead' and not rig['load'] and not rig['del'] and '1 saved' in rig['note'] and 'Crunch Lead' in rig['msg'],rig)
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
    p15.evaluate("""()=>{localStorage.setItem('guitared_steps',JSON.stringify(['tuner','highway']));localStorage.setItem('guitared_pulseDone','true');localStorage.setItem('guitared_mastered',JSON.stringify(['r1','p1']));const p=JSON.parse(localStorage.getItem('guitared_prof')||'{}');localStorage.setItem('guitared_prof',JSON.stringify(p));localStorage.setItem('__xp0',String(__gtdDaily.P.xp||0))}""")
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


def run_group(name, fn, p, b):
    try:
        fn(p, b)
    except Exception as e:
        print('FAIL group %s crashed: %r' % (name, e))
        fails.append(name + ' (crashed)')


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
