#!/usr/bin/env python3
"""Pre-ship / post-deploy checks for Guitared. Standard library only.

  python3 tools/release-check.py                    local checks
  python3 tools/release-check.py --zip out.zip      also verify a zip matches the folder
  python3 tools/release-check.py --live URL         also fetch the deployed site and compare
Exit code is non-zero if any FAIL. WARN lines are advisory."""
import argparse, hashlib, importlib.util, json, os, re, struct, subprocess, sys, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAILS = []; WARNS = []
def ok(m): print('  ok    ' + m)
def fail(m): FAILS.append(m); print('  FAIL  ' + m)
def warn(m): WARNS.append(m); print('  warn  ' + m)
def read(name): return open(os.path.join(ROOT, name), encoding='utf-8', newline='').read()

# markers that prove a given feature is really in the file that is being served
MARKERS = ['hwCalOpen', 'dailyDraw', 'supportOpen', 'SUPPORT_URL', 'streakBump', 'ksSynth', 'toneChain', 'ampStart', 'ampRigSave', 'britishCrunch', 'extremeDistortion', 'parseMusicXMLText', 'importMusicXMLFile', 'xmlImp', 'mxZipRead', 'tabImportXml', 'parseChordSheet', 'csBuildWords', 'csTransposeChord', 'chordSaveSheet', 'tab-chords', 'chordSheets', 'csInlineLine', 'csTimeSig', 'csBeatCount', 'csAutoStart', 'csAutoKey', 'csAutoSpeedStep', 'viewApply', 'setViewMode', '__gtdView', 'More options', 'startHereInit', '__gtdStartHere', 'startHereDont', 'browserCheck', 'browserInit', '__gtdBrowser', 'Floating window needs Chrome or Edge.', '__gtdResume']

def versions(html, sw):
    out = {}
    m = re.search(r'<em>v(\d+\.\d+\.\d+)</em>', html); out['header'] = m and m.group(1)
    m = re.search(r'Guitared v(\d+\.\d+\.\d+) ·', html); out['footer'] = m and m.group(1)
    m = re.search(r"CACHE\s*=\s*'guitared-v(\d+\.\d+\.\d+)'", sw); out['sw cache'] = m and m.group(1)
    return out

def png_size(path):
    with open(path, 'rb') as f:
        b = f.read(24)
    return struct.unpack('>II', b[16:24]) if b[:8] == b'\x89PNG\r\n\x1a\n' else None

def local():
    html, sw = read('index.html'), read('sw.js')
    print('Versions')
    v = versions(html, sw)
    for k, val in v.items():
        (ok if val else fail)('%s: %s' % (k, val or 'not found'))
    if len(set(x for x in v.values() if x)) > 1: fail('version drift between ' + ', '.join(v))
    else: ok('all versions agree')
    cur = next((x for x in v.values() if x), None)
    if os.path.exists(os.path.join(ROOT, 'CHANGELOG.txt')):
        chlog = read('CHANGELOG.txt')
        m = re.search(r"WHAT'S NEW IN (\d+\.\d+(?:\.\d+)?)", chlog)
        if m and cur and (cur == m.group(1) or cur.startswith(m.group(1) + '.') or m.group(1).startswith(cur.rsplit('.', 1)[0])): ok('CHANGELOG top entry: ' + m.group(1))
        else: fail('CHANGELOG top entry (%s) does not match version %s' % (m and m.group(1), cur))
        if cur:
            def vkey(s):
                t = tuple(int(x) for x in s.split('.'))
                return (t + (0, 0, 0))[:3]
            higher = [h for h in re.findall(r"WHAT'S NEW IN (\d+(?:\.\d+)*)", chlog) if vkey(h) > vkey(cur)]
            (ok if not higher else fail)('no CHANGELOG header higher than ' + cur if not higher else 'CHANGELOG has headers higher than version %s: %s' % (cur, ', '.join(higher)))
    else: fail('CHANGELOG.txt missing')

    print('Title / description')
    t = re.search(r'<title>(.*?)</title>', html, re.S); d = re.search(r'name="description" content="([^"]*)"', html)
    for label, val in (('title', t and t.group(1)), ('description', d and d.group(1))):
        if not val: fail(label + ' missing')
        elif re.search(r'\d+\.\d+\.\d+', val): fail('%s carries a version number: %s' % (label, val))
        else: ok('%s is version-free' % label)
    if d and len(d.group(1)) > 165: warn('description is %d chars (search results cut ~160)' % len(d.group(1)))

    print('Share tags')
    for tag in ('og:title', 'og:description', 'og:image', 'og:url', 'twitter:card'):
        (ok if re.search(r'(property|name)="%s"' % tag, html) else warn)(tag + (' present' if re.search(r'(property|name)="%s"' % tag, html) else ' missing (Open Graph is Bundle B)'))

    print('Manifest')
    mf = json.loads(read('manifest.json'))
    (ok if mf.get('id') else fail)('id: %s' % mf.get('id'))
    if mf.get('id') and mf.get('id') != mf.get('start_url'): warn('id differs from start_url - existing installs will see a new identity')
    for ic in mf.get('icons', []):
        p = os.path.join(ROOT, ic['src']); want = tuple(int(x) for x in ic['sizes'].split('x'))
        if not os.path.exists(p): fail('icon missing: ' + ic['src'])
        elif png_size(p) != want: fail('icon %s is %s, manifest says %s' % (ic['src'], png_size(p), want))
        else: ok('icon %s %dx%d' % (ic['src'], *want))

    print('Service worker shell')
    shell = re.search(r'SHELL\s*=\s*\[(.*?)\]', sw, re.S)
    for f in re.findall(r"'([^']+)'", shell.group(1)) if shell else []:
        if f == './': continue
        (ok if os.path.exists(os.path.join(ROOT, f)) else fail)('shell file ' + f)

    print('Feature markers')
    missing = [m for m in MARKERS if m not in html]
    (ok if not missing else fail)('all feature markers present' if not missing else 'missing markers: ' + ', '.join(missing))

    print('Simple / Full view switch')
    for need in ('viewbar', 'Simple', 'Full', 'More options', 'data-opt', 'setViewMode'):
        (ok if need in html else fail)('view switch: %s' % need)
    nopt = html.count('data-opt')
    (ok if nopt >= 20 else fail)('view switch: advanced controls marked (%d)' % nopt)
    for tab in ('learn', 'practice', 'play', 'chords', 'tools', 'amp'):
        (ok if ("'" + tab + "'") in html else fail)('view switch: tab ' + tab)

    print('Start here card')
    for need in ('Your first steps', 'startHereInit', 'startHereDont', 'startHereLink', '__gtdStartHere', 'Take the 60-second tour', 'Show the start again'):
        (ok if need in html else fail)('start here: %s' % need)
    (ok if "startHere:v=>typeof v==='boolean'" in html else fail)('start here: saved value is checked on import')

    print('Browser check')
    for need in ('browserCheck', 'browserInit', '__gtdBrowser', 'function browserDetect', 'Mic works here.', 'Floating window needs Chrome or Edge.', 'fb.disabled=true', 'Mic needs a local server.', 'Browsers block the mic on'):
        (ok if need in html else fail)('browser check: %s' % need)
    for need in ('serve.bat', 'serve.sh'):
        (ok if need in html else fail)('file:// message: exact %s step' % need)

    print('Single file')
    ext = re.findall(r'<script[^>]+src=|<link[^>]+rel="stylesheet"[^>]*href="https?:', html)
    (ok if not ext else fail)('no external scripts or stylesheets' if not ext else '%d external script/style refs' % len(ext))

    print('Split source / build')
    for f in ('tools/build.py', 'src/head.html', 'src/html/01-shell-top.html', 'src/js/00-core.js', 'src/foot.html'):
        (ok if os.path.exists(os.path.join(ROOT, f)) else fail)('source file ' + f)
    if os.path.exists(os.path.join(ROOT, 'tools', 'build.py')) and os.path.isdir(os.path.join(ROOT, 'src')):
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build.py'), '--check'], capture_output=True, text=True)
        if r.returncode == 0:
            ok('index.html matches src/ (python tools/build.py --check)')
        else:
            fail('index.html is out of date - run python tools/build.py: ' + (r.stdout or r.stderr).strip())

    print('Test scripts')
    for f, need in (('test.bat', ('tests\\smoke.py', '--fuzz', 'tests\\fuzz.py', '--release', 'tools\\release-check.py')), ('test.sh', ('tests/smoke.py', '--fuzz', 'tests/fuzz.py', '--release', 'tools/release-check.py'))):
        p = os.path.join(ROOT, f)
        if not os.path.exists(p): fail(f + ' missing')
        else:
            txt = read(f)
            miss = [n for n in need if n not in txt]
            (ok if not miss else fail)('%s runs smoke, optional fuzz and optional release check' % f if not miss else '%s does not mention: %s' % (f, ', '.join(miss)))

    print('Support settings')
    m = re.search(r"let SUPPORT_URL='([^']*)'", html)
    if not m: fail('SUPPORT_URL constant missing')
    elif not m.group(1): warn('SUPPORT_URL is empty - the support dialog and banner stay hidden (intentional until you set a link)')
    elif not m.group(1).startswith('https://'): fail('SUPPORT_URL must be https')
    else: ok('SUPPORT_URL set')

def expected_zip_files():
    # Use the same file list that tools/release.py packs into the zip.
    old = sys.dont_write_bytecode
    sys.dont_write_bytecode = True
    try:
        spec = importlib.util.spec_from_file_location('gtd_release', os.path.join(ROOT, 'tools', 'release.py'))
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        return set(mod.release_files())
    finally:
        sys.dont_write_bytecode = old

def zipcheck(path):
    print('Zip')
    z = zipfile.ZipFile(path); names = set(n for n in z.namelist() if not n.endswith('/'))
    for f in ('index.html', 'sw.js', 'manifest.json', 'README.txt', 'CHANGELOG.txt'):
        (ok if f in names else fail)('contains ' + f)
    for f in ('tests/smoke.py', 'tests/fuzz.py', 'test.bat', 'test.sh', 'tools/release-check.py', 'tools/build.py', 'src/head.html', 'src/js/00-core.js', 'src/foot.html'):
        (ok if f in names else fail)('contains ' + f)
    # Every file in the zip must exist in the folder and have the same bytes.
    absent = [f for f in sorted(names) if not os.path.isfile(os.path.join(ROOT, f))]
    (ok if not absent else fail)('every zip file exists in the folder' if not absent else 'zip has files not in the folder: ' + ', '.join(absent))
    differ = []
    for f in sorted(names):
        p = os.path.join(ROOT, f)
        if os.path.isfile(p) and hashlib.sha256(z.read(f)).digest() != hashlib.sha256(open(p, 'rb').read()).digest():
            differ.append(f)
    (ok if not differ else fail)('all %d zip files match the folder' % len(names) if not differ else 'zip files differ from the folder: ' + ', '.join(differ))
    # Every file that tools/release.py would pack must be in the zip.
    try:
        want = expected_zip_files()
    except BaseException as e:
        fail('could not get the file list from tools/release.py (%s)' % e); want = set()
    not_in_zip = sorted(want - names)
    (ok if want and not not_in_zip else fail)('zip has all %d release files' % len(want) if want and not not_in_zip else 'zip is missing release files: ' + ', '.join(not_in_zip))
    for bad in ('.venv/', '__pycache__', 'src/parts_order.txt'):
        (ok if not any(bad in n for n in names) else fail)('zip has no ' + bad)
    extra = [n for n in names if '/' in n and not (n.startswith('tests/') or n.startswith('tools/') or n.startswith('src/') or n.startswith('docs/'))]
    (ok if not extra else fail)('flat layout' if not extra else 'unexpected folders: ' + ', '.join(extra))

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'guitared-release-check', 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=20) as r: return r.status, r.read().decode('utf-8', 'replace')

def live(base):
    base = base if base.endswith('/') else base + '/'
    print('Live site: ' + base)
    try: st, html = get(base)
    except Exception as e: fail('could not fetch %s (%s)' % (base, e)); return
    (ok if st == 200 else fail)('HTTP %s, %d bytes' % (st, len(html)))
    try: _, sw = get(base + 'sw.js')
    except Exception as e: sw = ''; fail('sw.js not reachable (%s)' % e)
    lv, mine = versions(html, sw), versions(read('index.html'), read('sw.js'))
    for k in lv:
        (ok if lv[k] == mine[k] else fail)('%s live=%s local=%s' % (k, lv[k], mine[k]))
    missing = [m for m in MARKERS if m not in html]
    (ok if not missing else fail)('feature markers all present' if not missing else 'live file is missing: ' + ', '.join(missing))
    try:
        _, mfj = get(base + 'manifest.json'); lm = json.loads(mfj)
        (ok if lm.get('id') == json.loads(read('manifest.json')).get('id') else fail)('live manifest id: %s' % lm.get('id'))
    except Exception as e: fail('manifest.json not reachable/parsable (%s)' % e)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--zip'); ap.add_argument('--live')
    a = ap.parse_args()
    local()
    if a.zip: zipcheck(a.zip)
    if a.live: live(a.live)
    print('\n%d fail, %d warn' % (len(FAILS), len(WARNS)))
    sys.exit(1 if FAILS else 0)
