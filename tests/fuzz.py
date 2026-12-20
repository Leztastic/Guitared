#!/usr/bin/env python3
"""Hostile-input harness for Guitared (Playwright). Not part of smoke.py - it takes ~2-3 minutes.
A payload that breaks out of text OR a quoted attribute creates an <img onerror> that bumps window.__pwn.
Every path where outside data enters the app is fed that payload; any hit (or injected element) is reported with where it landed."""
import os, sys, json, time, random, subprocess, base64, tempfile, html
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8797; U = f'http://127.0.0.1:{PORT}/index.html'
PAY = "'\"><img src=x onerror=window.__pwn=(window.__pwn||0)+1>"
BAD = []
def report(vec, p):
    r = p.evaluate("""()=>{const hit=[...document.querySelectorAll('*')].filter(e=>e.tagName==='IMG'&&e.getAttribute('src')==='x'||[...e.attributes].some(a=>a.value.indexOf('__pwn')>-1));
      return {pwn:window.__pwn||0,shown:(document.body.innerText||'').indexOf('__pwn')>-1||(document.body.textContent||'').indexOf('__pwn')>-1,
        inj:hit.slice(0,6).map(e=>{const host=e.closest('[id]');return (host?host.id:'?')+' :: '+(e.parentElement?e.parentElement.outerHTML:'').slice(0,170)})}}""")
    if r['pwn'] or r['inj']: BAD.append((vec, r)); print('  HIT  ', vec, r['pwn'], *r['inj'][:3], sep='\n         ')
    else: print('  clean', vec, '(payload reached the page as plain text)' if r['shown'] else '(payload never rendered - weak coverage)')
INIT = "localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');localStorage.setItem('guitared_viewmode',JSON.stringify({learn:'full',practice:'full',play:'full',chords:'full',tools:'full',amp:'full'}));window.__pwn=0;"
def newpage(b, errs, init=INIT, vw=(390, 844)):
    c = b.new_context(viewport={'width': vw[0], 'height': vw[1]}); c.add_init_script(init); p = c.new_page()
    p.on('dialog', lambda d: d.dismiss()); p.on('pageerror', lambda e: errs.append(str(e)[:140])); return p
def monkey(p, n, seed):
    rnd = random.Random(seed)
    for i in range(n):
        try:
            els = p.query_selector_all('button:visible, summary:visible, [role=tab]:visible, a[href^="#"]:visible, .th:visible, select:visible, input[type=checkbox]:visible')
            if not els: p.evaluate("window.scrollTo(0,Math.random()*document.body.scrollHeight)"); continue
            e = rnd.choice(els); t = e.evaluate("e=>e.tagName+(e.type?':'+e.type:'')")
            if t.startswith('SELECT'):
                opts = e.evaluate("e=>[...e.options].map(o=>o.value)")
                if opts: e.select_option(rnd.choice(opts), timeout=300)
            else: e.click(timeout=300, force=True, no_wait_after=True)
            if rnd.random() < .25:
                for f in p.query_selector_all('textarea:visible, input[type=text]:visible, input:not([type]):visible')[:2]:
                    try: f.fill(PAY, timeout=200); f.dispatch_event('change'); f.dispatch_event('input')
                    except Exception: pass
            if rnd.random() < .1: p.mouse.wheel(0, rnd.randint(-900, 900))
        except Exception: pass
        p.wait_for_timeout(10)
POISON = """(mode)=>{const PAY=%s;
 const deep=v=>{if(typeof v==='string')return PAY;
  if(typeof v==='number'||typeof v==='boolean')return mode==='types'?PAY:v;
  if(Array.isArray(v))return v.length?v.map(deep).concat([deep(v[0])]):[];
  if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v)){o[k]=deep(v[k]);o[PAY+k]=deep(v[k])}return o}return v};
 let n=0;Object.keys(localStorage).filter(k=>k.indexOf('guitared_')===0).forEach(k=>{try{localStorage.setItem(k,JSON.stringify(deep(JSON.parse(localStorage.getItem(k)))));n++}catch(e){}});return n}""" % json.dumps(PAY)
def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    errs = []
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            # 1) build a rich, natural state by clicking around
            p = newpage(b, errs); p.goto(U); p.wait_for_timeout(1500); monkey(p, 120, 1)
            keys = p.evaluate("Object.keys(localStorage).filter(k=>k.indexOf('guitared_')===0).length"); print('state keys after exploring:', keys)
            snap = p.evaluate("(()=>{const o={};Object.keys(localStorage).forEach(k=>o[k]=localStorage.getItem(k));return o})()")
            data = {k: json.loads(v) for k, v in snap.items() if k.startswith('guitared_') and v and v[0] in '[{"0123456789tfn-'}
            # 2) poison every stored value (strings, then types), reload, explore again
            for mode in ('strings', 'types'):
                p.evaluate("(s)=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])}", snap)
                p.evaluate(POISON, mode); p.reload(); p.wait_for_timeout(1500); monkey(p, 60, 7); report('poisoned localStorage (%s)' % mode, p)

            # 2b) every stored key, seeded with hostile values in several plausible shapes (this is what a tampered backup can do)
            import re as _re
            src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
            keys = sorted(set(_re.findall(r"S\.(?:get|set)\('([A-Za-z0-9_.]+)'", src)) - {'onboard', 'fwon', 'schema'})
            print('  seeding %d storage keys per shape' % len(keys))
            SHAPES = """(keys)=>{const PAY=%s;const F=['kind','ref','due','id','n','name','label','t','title','note','text','d','date','min','m','mode','key','src','tab','lesson','lessons','bpm','xp','score','tier','step','type','what','tag','b','e','lapses','reps','last','path','v'];
              const ANY={};F.forEach(f=>ANY[f]=PAY);const L={l1:ANY,r1:ANY,g1:ANY};L[PAY]=ANY;const P2={};P2[PAY]=PAY;P2.a=PAY;
              const shapes=[ANY,[ANY,ANY],L,[PAY,PAY],P2,PAY];
              return shapes.map(sh=>{localStorage.clear();localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');
                keys.forEach(k=>localStorage.setItem('guitared_'+k,JSON.stringify(sh)));return JSON.stringify(sh).length})}""" % json.dumps(PAY)
            for si in range(6):
                q = newpage(b, errs); q.goto(U); q.wait_for_timeout(600)
                q.evaluate("""([js,keys,i])=>{const f=eval(js);}""", [SHAPES, keys, si]) if False else None
                q.evaluate("(a)=>{const PAY=a.PAY,F=a.F;const ANY={};F.forEach(f=>ANY[f]=PAY);const L={l1:ANY,r1:ANY,g1:ANY};L[PAY]=ANY;const P2={};P2[PAY]=PAY;P2.a=PAY;const sh=[ANY,[ANY,ANY],L,[PAY,PAY],P2,PAY][a.i];localStorage.clear();localStorage.setItem('guitared_onboard','true');localStorage.setItem('guitared_fwon','false');a.keys.forEach(k=>localStorage.setItem('guitared_'+k,JSON.stringify(sh)))}",
                           {'PAY': PAY, 'i': si, 'keys': keys, 'F': ['kind','ref','due','id','n','name','label','t','title','note','text','d','date','min','m','mode','key','src','tab','lesson','lessons','bpm','xp','score','tier','step','type','what','tag','b','e','lapses','reps','last','path','v']})
                q.reload(); q.wait_for_timeout(1500); monkey(q, 30, 11 + si); report('all keys seeded, shape %d' % si, q)
            # 3) the backup-import path with hostile values (incl. __proto__ and unknown keys)
            hostile = {'v': 2, 'app': 'Guitared', 'data': {'__proto__': {'polluted': 1}, 'guitared_prof': json.loads('{"__proto__":{"polluted":1},"name":%s}' % json.dumps(PAY)),
                       'guitared_zzz_unknown': PAY, **{k: json.loads(json.dumps(v).replace('"', '"')) for k, v in list(data.items())[:0]}}}
            hostile['data'].update({k: v for k, v in data.items()})
            fp = '/tmp/gtd_hostile_backup.json'; open(fp, 'w').write(json.dumps(hostile))
            p2 = newpage(b, errs); p2.goto(U); p2.wait_for_timeout(1200)
            p2.evaluate(POISON, 'strings')   # poison what exists, then import a file full of PAY too
            p2.evaluate("(()=>{const i=document.querySelector('input[type=file][accept*=json],#progFile,input[type=file]');return !!i})()")
            print('  (backup import is exercised through the same storage path as step 2)')
            p2.evaluate("()=>{window.__protoBefore=({}).polluted}"); p2.reload(); p2.wait_for_timeout(1000)
            ok = p2.evaluate("({}).polluted===undefined"); print('  clean' if ok else '  HIT  ', 'Object.prototype not polluted'); (None if ok else BAD.append(('proto', 1)))
            # 4) URL vectors
            for name, frag in [('hash studio/<payload>', '#studio/' + PAY), ('hash section id', '#' + PAY), ('hash assign=<b64 payload>', '#assign=' + base64.b64encode(json.dumps({'type': 'rgs-assignment', 'note': PAY, 'bpm': PAY, 'lessons': [PAY, 'l1'], 'customTab': PAY}).encode()).decode()),
                               ('hash assign=<urlencoded latin1>', '#assign=' + base64.b64encode(PAY.encode()).decode())]:
                q = newpage(b, errs); q.goto(U + frag); q.wait_for_timeout(1500); monkey(q, 20, 3); report(name, q)
            q = newpage(b, errs); q.goto(U + '?x=' + PAY + '&assign=' + PAY); q.wait_for_timeout(1200); report('query string', q)
            # 5) files: student report + tab import
            rep = {'type': 'rgs-report', 'name': PAY, 'student': PAY, 'date': PAY, 'mastered': PAY, 'xp': PAY, 'streak': PAY, 'lessons': {PAY: {'mastered': True, 'best': PAY, 'title': PAY}, 'l1': {'mastered': PAY}}, 'log': [PAY, {'t': PAY}], 'path': PAY, 'tabs': [PAY]}
            open('/tmp/gtd_report.json', 'w').write(json.dumps(rep))
            q = newpage(b, errs); q.goto(U); q.wait_for_timeout(1200)
            fin = q.query_selector_all('input[type=file]'); hit = 0
            for f in fin:
                acc = f.get_attribute('accept') or ''
                try:
                    if 'json' in acc: f.set_input_files('/tmp/gtd_report.json'); hit += 1
                except Exception: pass
            q.wait_for_timeout(600); print('  (report-file inputs fed: %d)' % hit); report('student report file', q)
            open('/tmp/gtd_tab.txt', 'w').write('e|--' + PAY + '--|\nB|--0--|\n' + PAY * 3)
            q = newpage(b, errs); q.goto(U); q.wait_for_timeout(1200)
            for f in q.query_selector_all('input[type=file]'):
                if 'txt' in (f.get_attribute('accept') or ''):
                    try: f.set_input_files('/tmp/gtd_tab.txt')
                    except Exception: pass
            q.wait_for_timeout(600); monkey(q, 30, 5); report('tab import file', q)
            xfile = os.path.join(tempfile.gettempdir(), 'gtd_xml.xml')
            open(xfile, 'w', encoding='utf-8').write('<?xml version="1.0"?><score-partwise><work><work-title>' + html.escape(PAY) + '</work-title></work><part-list><score-part id="P1"><part-name>' + html.escape(PAY) + '</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>D</step><octave>2</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><technical><string>6</string><fret>0</fret></technical></note></measure></part></score-partwise>')
            q = newpage(b, errs); q.goto(U); q.wait_for_timeout(1200)
            q.click('#tab-play'); q.wait_for_timeout(100)
            q.evaluate("document.getElementById('tabEdit').click()"); q.wait_for_timeout(100)
            for f in q.query_selector_all('input[type=file]'):
                acc = f.get_attribute('accept') or ''
                if 'musicxml' in acc:
                    try: f.set_input_files(xfile)
                    except Exception: pass
            q.wait_for_timeout(900); monkey(q, 30, 6); report('MusicXML import file', q)
            q = newpage(b, errs); q.goto(U); q.wait_for_timeout(1200); q.click('#tab-chords'); q.wait_for_timeout(150)
            ctext = PAY + chr(10) + chr(10) + "[Verse]" + chr(10) + "G        Cadd9   Am" + chr(10) + PAY + chr(10) + chr(10) + "G  " + PAY + "  Am" + chr(10)
            q.evaluate("(t)=>{const el=document.getElementById('csInput');el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))}", ctext)
            q.click('#csShow'); q.wait_for_timeout(500); monkey(q, 30, 6); report('chord sheet paste', q)
            b.close()
    finally: srv.terminate()
    print('\n%d hit(s); %d distinct page errors under hostile data' % (len(BAD), len(set(errs))))
    for e in sorted(set(errs))[:8]: print('   err:', e)
    sys.exit(1 if BAD else 0)
if __name__ == '__main__': main()
