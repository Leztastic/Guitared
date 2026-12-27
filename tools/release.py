#!/usr/bin/env python3
"""Make a Guitared release: bump the version, rebuild, test and zip.

Usage:
  python tools/release.py 2.13.12            full release (includes fuzz.py)
  python tools/release.py 2.13.12 --no-fuzz  skip the 2-3 minute fuzz pass
  python tools/release.py 2.13.12 --zip ../Guitared-v2_13_12.zip
  python tools/release.py 2.13.12 --no-fuzz  # run again to finish a failed run

Steps: bump the version in the source files and sw.js, rebuild index.html,
run smoke.py, fuzz.py and release-check.py, then write the zip next to the
folder (Guitared-vX_Y_Z.zip) and check the zip with release-check.py.

The folder must be a git repository with a clean tree before the zip is
built. If the bump changes files, commit them and run the same command again
to build the zip. The zip is removed again when the release check fails.

Add the WHAT'S NEW IN X.Y.Z entry at the top of CHANGELOG.txt before you run
this. Standard library only.
"""
import argparse
import os
import re
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VERSION_RE = re.compile(r'^\d+\.\d+\.\d+$')

# Files that hold the version, with one '*' where the version goes.
VERSION_SOURCES = (
    ('src/html/01-shell-top.html', '<em>v*</em>'),
    ('src/html/16-shell-bottom.html', 'Guitared v* ·'),
    ('sw.js', "CACHE = 'guitared-v*'"),
)
# README mentions the version twice. Update it when the text is present.
README_SOURCES = ('GUITARED v*', 'cache guitared-v*')

# Zip entries that are not under src/, in this order. src/ follows, sorted.
ZIP_FIRST = (
    'CHANGELOG.txt', 'guitared.html', 'sw.js', 'index.html', 'manifest.json',
    'README.txt', 'tests/smoke.py', 'tests/fuzz.py', 'tests/tab_snapshot.json',
    'icon-maskable-512.png', 'tools/release-check.py', 'tools/build.py',
    'tools/release.py', 'tools/innerhtml-audit.js', 'tools/replay-capture.py',
    'icon-192.png', 'serve.js', 'serve.sh', 'RELEASING.md', 'serve.bat',
    'icon-512.png', 'test.bat', 'test.sh', 'docs/new-lessons-berklee.md',
)


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8', newline='') as f:
        return f.read()


def write(rel, text):
    with open(os.path.join(ROOT, rel), 'w', encoding='utf-8', newline='') as f:
        f.write(text)


def vtuple(v):
    return tuple(int(x) for x in v.split('.'))


def current_version():
    m = re.search(r'<em>v(\d+\.\d+\.\d+)</em>', read(VERSION_SOURCES[0][0]))
    if not m:
        raise SystemExit('Cannot find the version in ' + VERSION_SOURCES[0][0])
    old = m.group(1)
    for rel, pat in VERSION_SOURCES[1:]:
        if read(rel).count(pat.replace('*', old)) != 1:
            raise SystemExit('Version mismatch in %s: expected %s' % (rel, old))
    return old


def check_changelog(new):
    m = re.search(r"WHAT'S NEW IN (\d+\.\d+\.\d+)", read('CHANGELOG.txt'))
    if not m or m.group(1) != new:
        raise SystemExit("Add a WHAT'S NEW IN %s entry at the top of CHANGELOG.txt first." % new)


def bump(new):
    old = current_version()
    if new == old:
        print('Version is already %s; skipping the bump.' % old, flush=True)
        return
    if vtuple(new) < vtuple(old):
        raise SystemExit('New version %s is older than %s.' % (new, old))

    edits = {}
    for rel, pat in VERSION_SOURCES:
        text = edits.get(rel, read(rel))
        a, b = pat.replace('*', old), pat.replace('*', new)
        if text.count(a) != 1:
            raise SystemExit('Expected one "%s" in %s' % (a, rel))
        edits[rel] = text.replace(a, b)

    if os.path.exists(os.path.join(ROOT, 'README.txt')):
        text = read('README.txt')
        for pat in README_SOURCES:
            a, b = pat.replace('*', old), pat.replace('*', new)
            if text.count(a) == 1:
                text = text.replace(a, b)
        edits['README.txt'] = text

    for rel, text in edits.items():
        write(rel, text)
    print('Bumped version %s -> %s' % (old, new), flush=True)


def check_git_clean():
    try:
        inside = subprocess.run(['git', 'rev-parse', '--is-inside-work-tree'],
                                cwd=ROOT, capture_output=True, text=True)
        status = subprocess.run(['git', 'status', '--porcelain'],
                                cwd=ROOT, capture_output=True, text=True)
    except OSError:
        raise SystemExit('Cannot run git. The zip is only built from a git repository with a clean tree.')
    if inside.returncode != 0 or inside.stdout.strip() != 'true':
        raise SystemExit('This folder is not a git repository. The zip is only built from a git repository with a clean tree.')
    if status.returncode != 0:
        raise SystemExit('git status failed: ' + (status.stderr or status.stdout).strip())
    dirty = [line for line in status.stdout.splitlines() if line.strip()]
    if dirty:
        raise SystemExit('The git working tree is not clean. Commit or stash these changes first:\n  ' + '\n  '.join(dirty))


def release_files():
    files = list(ZIP_FIRST)
    for base, dirs, names in os.walk(os.path.join(ROOT, 'src')):
        dirs.sort()
        for n in sorted(names):
            files.append(os.path.relpath(os.path.join(base, n), ROOT).replace(os.sep, '/'))
    missing = [f for f in files if not os.path.isfile(os.path.join(ROOT, f))]
    if missing:
        raise SystemExit('Missing files for the zip: ' + ', '.join(missing))
    return files


def make_zip(path):
    check_git_clean()
    files = release_files()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in files:
            z.write(os.path.join(ROOT, f), f)
    with zipfile.ZipFile(path) as z:
        bad = z.testzip()
        if bad:
            raise SystemExit('Zip is damaged at ' + bad)
    print('Wrote %s (%d files, %d bytes)' % (path, len(files), os.path.getsize(path)), flush=True)


def run(label, args):
    print('\n== %s ==' % label, flush=True)
    r = subprocess.run([sys.executable] + args, cwd=ROOT)
    if r.returncode:
        raise SystemExit('%s failed with exit code %d' % (label, r.returncode))


def main():
    ap = argparse.ArgumentParser(description='Bump, rebuild, test and zip a Guitared release.')
    ap.add_argument('version', help='new version, for example 2.13.12')
    ap.add_argument('--zip', help='output zip path (default: next to this folder)')
    ap.add_argument('--no-fuzz', action='store_true', help='skip tests/fuzz.py (takes 2-3 minutes)')
    args = ap.parse_args()

    if not VERSION_RE.match(args.version):
        raise SystemExit('Version must look like X.Y.Z, for example 2.13.12')
    check_git_clean()
    current_version()
    check_changelog(args.version)
    old = current_version()
    bump(args.version)
    if args.version != old:
        raise SystemExit('Version bumped to %s. Commit the changed files, then run the same command again to build and check the zip.' % args.version)

    zip_path = os.path.abspath(args.zip) if args.zip else os.path.abspath(os.path.join(
        os.path.dirname(ROOT), 'Guitared-v' + args.version.replace('.', '_') + '.zip'))

    run('Build index.html', ['tools/build.py'])
    run('Smoke tests', ['tests/smoke.py'])
    if not args.no_fuzz:
        run('Fuzz tests', ['tests/fuzz.py'])
    make_zip(zip_path)
    try:
        run('Release check (with zip)', ['tools/release-check.py', '--zip', zip_path])
    except SystemExit:
        if os.path.exists(zip_path):
            os.remove(zip_path)
            print('Removed %s because the release check failed.' % zip_path, flush=True)
        raise

    print('\nRelease %s is ready: %s' % (args.version, zip_path), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
