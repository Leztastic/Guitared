#!/usr/bin/env python3
"""Build the single offline index.html from the small source files in src/.

Usage:
  python tools/build.py            write index.html
  python tools/build.py --check    check that index.html matches src/

Standard library only. Build order is head.html, then the files in css/, html/
and js/ sorted by name, then foot.html. Parts are joined with no extra text, so
the built file is the same single offline file the app has always shipped.
All js/ parts share one <script> block and one IIFE: do not add wrapping tags.
"""
import argparse
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
ORDER = ('head.html', 'css', 'html', 'js', 'foot.html')
EXTS = ('.css', '.html', '.js')


def part_paths():
    paths = []
    for item in ORDER:
        path = os.path.join(SRC, item)
        if os.path.isdir(path):
            names = sorted(n for n in os.listdir(path)
                           if n.endswith(EXTS) and os.path.isfile(os.path.join(path, n)))
            if not names:
                raise SystemExit('No source files in src/' + item)
            paths.extend(os.path.join('src', item, n) for n in names)
        elif os.path.isfile(path):
            paths.append(os.path.join('src', item))
        else:
            raise SystemExit('Missing source path: src/' + item)
    return paths


MARKUP = ('src/head.html', 'src/html/', 'src/foot.html')
# The id attribute only: "data-id" and "xml:id" must not count.
ID_RE = re.compile(r'''(?<![\w:-])id\s*=\s*(?:"([^"]*)"|'([^']*)')''', re.I)
# A script runs to its closing tag, or to the end of the part when the closing tag is in a later part.
SCRIPT_RE = re.compile(r'<script\b.*?(?:</script\s*>|\Z)', re.S | re.I)
COMMENT_RE = re.compile(r'<!--.*?-->', re.S)


def blank_keep_lines(m):
    return '\n' * m.group(0).count('\n')


def duplicate_ids(chunks):
    """Return (id, [where, ...]) for each id used more than once in the markup parts.

    chunks is a list of (part, text). Only the static markup (head.html, html/,
    foot.html) is checked. Script bodies and HTML comments are ignored: code that
    builds small dialogs in a string may reuse an id, because only one such
    dialog is in the page at a time.
    """
    seen = {}
    for part, raw in chunks:
        name = part.replace(os.sep, '/')
        if not name.startswith(MARKUP):
            continue
        text = COMMENT_RE.sub(blank_keep_lines, SCRIPT_RE.sub(blank_keep_lines, raw))
        for m in ID_RE.finditer(text):
            value = m.group(1) if m.group(1) is not None else m.group(2)
            line = text.count('\n', 0, m.start()) + 1
            seen.setdefault(value, []).append('%s:%d' % (name, line))
    return sorted((k, v) for k, v in seen.items() if len(v) > 1)


def build_text():
    parts = part_paths()
    chunks = []
    for part in parts:
        with open(os.path.join(ROOT, part), encoding='utf-8', newline='') as f:
            chunks.append((part, f.read()))
    dupes = duplicate_ids(chunks)
    if dupes:
        lines = ['Duplicate id values in the markup (each id must be unique):']
        for value, where in dupes:
            lines.append('  id="%s" at %s' % (value, ', '.join(where)))
        raise SystemExit('\n'.join(lines))
    return ''.join(text for _, text in chunks), len(parts)


def main():
    ap = argparse.ArgumentParser(description='Join src/ parts into index.html')
    ap.add_argument('--check', action='store_true', help='check that index.html matches src/ without writing')
    args = ap.parse_args()
    target = os.path.join(ROOT, 'index.html')
    text, count = build_text()
    data = text.encode('utf-8')
    if args.check:
        try:
            current = open(target, 'rb').read()
        except FileNotFoundError:
            current = b''
        if current != data:
            print('index.html is out of date. Run: python tools/build.py')
            return 1
        print('index.html matches src/ (%d parts, %d bytes)' % (count, len(data)))
        return 0
    with open(target, 'wb') as f:
        f.write(data)
    print('Built index.html from %d parts (%d bytes)' % (count, len(data)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
