#!/usr/bin/env python3
"""Replay a Guitared detection-log capture (the .json from the in-app 🔧 Detection log) through the app's REAL detector and print
what it made of the take. Needs Playwright (pip install playwright; playwright install chromium).

  python3 tools/replay-capture.py guitared-capture-....json [--rows N]

It proves the file is faithful (every logged reading must be reproduced), prints a plain-language diagnosis, the drill events the app
logged, and a frame-by-frame timeline."""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def nm(m): return '--' if m is None else '%s%d' % (NAMES[m % 12], m // 12 - 1)
def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    cap = json.load(open(sys.argv[1])); nrows = int(sys.argv[sys.argv.index('--rows') + 1]) if '--rows' in sys.argv else 80
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8802', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_context().new_page(); pg.goto('http://127.0.0.1:8802/index.html'); pg.wait_for_timeout(1200)
            rep = pg.evaluate("(c)=>{const r=__gtdDiag.replay(c);return {rows:r.rows,summary:r.summary,agreePct:r.agreePct,maxDiffHz:r.maxDiffHz,compared:r.compared}}", cap); b.close()
    finally: srv.terminate()
    inp = cap.get('input', {}); s = rep['summary']
    print('Capture  app %s · %s · %.1f s at %d Hz · %d readings · gaps %d' % (cap.get('app', '?'), cap.get('when', ''), cap['samples'] / cap['sr'], cap['sr'], len(cap['frames']), len(cap.get('gaps', []))))
    print('Input    %r · gain %s · gate %s · noise floor %s · input latency %s ms' % (inp.get('label', ''), inp.get('gain'), inp.get('gate'), inp.get('noiseFloor'), inp.get('latencyMs')))
    if cap.get('coach'): c = cap['coach']; print('Drill    %s · notes %s · match octave %s · hold %d ms' % (c.get('name'), [nm(x) if isinstance(x, int) else x for x in c.get('notes', [])], c.get('matchOctave'), c.get('holdMs', 380)))
    print('Fidelity replay matches the live detector on %s%% of %d readings (max diff %s Hz)' % (rep['agreePct'], rep['compared'], rep['maxDiffHz']))
    print('\nSummary')
    for k in ('voicedPct', 'noPitchPct', 'medianRms', 'medianClarity', 'lowClarityPct', 'noteChanges', 'octaveFlips', 'longestSameNoteMs', 'longestSamePitchClassMs', 'holdNeededMs', 'clippingPct'): print('  %-26s %s' % (k, s[k]))
    print('\nDiagnosis'); [print('  -', h) for h in s['hints']]
    ev = cap.get('events', [])
    if ev:
        from collections import Counter
        print('\nDrill events logged by the app:', dict(Counter(e['k'] for e in ev)))
        for e in ev[:40]: print('  %6d ms  %-8s %s' % (e['n'], e['k'], {k: v for k, v in e.items() if k not in ('n', 'k')}))
    print('\nTimeline (first %d readings)   t(ms)  level            clarity  note  target' % nrows)
    ev_at = {}
    for e in ev: ev_at.setdefault(min(range(len(rep['rows'])), key=lambda i: abs(rep['rows'][i]['n'] - e['n'])), []).append(e['k'])
    for i, r in enumerate(rep['rows'][:nrows]):
        bar = '#' * min(16, int(r['rms'] * 160)); print('  %6d  %-16s  %4.2f     %-4s  %-4s %s' % (r['n'], bar, r['cf'], nm(r['mi']), nm(r['tg']) if r['tg'] is not None else '', ' '.join(ev_at.get(i, []))))
if __name__ == '__main__': main()
