# Releasing Guitared

1. Bump the version everywhere it appears: the header `<em>vX.Y.Z</em>`, the footer line, and `CACHE` in `sw.js`.
   (Not in the page title or description - they are intentionally version-free.)
2. Add a `WHAT'S NEW IN X.Y.Z` entry at the top of `CHANGELOG.txt`.
3. Run the checks:
   - `python3 tests/smoke.py`        (needs Playwright; behaviour tests)
   - `python3 tests/fuzz.py`         (hostile-input pass, a few minutes; run before releases that touch import/render code)
   - `python3 tools/release-check.py` (version drift, manifest, service worker, single-file, support settings)
4. Zip the folder and deploy it. Then confirm the live site actually has it:
   - `python3 tools/release-check.py --live https://your.site/path/`
5. Support settings (optional): set `SUPPORT_URL` in `index.html` (search for `let SUPPORT_URL`) to your https tip link and edit
   `SUPPORT_GOAL` text per release. While `SUPPORT_URL` is empty every support surface stays hidden.

## Debugging a missed-notes report
Ask the player for a capture (🔧 Detection log in a drill, Save last 10 s) and run `python3 tools/replay-capture.py capture.json`.
A capture is faithful when the Fidelity line says 100%.
