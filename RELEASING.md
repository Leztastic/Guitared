# Releasing Guitared

1. Add a `WHAT'S NEW IN X.Y.Z` entry at the top of `CHANGELOG.txt`.
2. Run `python tools/release.py X.Y.Z`. It bumps the version in `src/html/01-shell-top.html`,
   `src/html/16-shell-bottom.html`, `sw.js` and `README.txt`, rebuilds `index.html`, runs
   `tests/smoke.py`, `tests/fuzz.py` and `tools/release-check.py`, and writes
   `Guitared-vX_Y_Z.zip` next to the folder (the zip has the same file order as before).
   Add `--no-fuzz` to skip the 2-3 minute fuzz pass, or `--zip path` to choose another zip path.
   If a run stops after the bump, run the same command again to finish.
   The page title and description stay version-free on purpose.
3. Deploy the zip. Then confirm the live site actually has it:
   - `python3 tools/release-check.py --live https://your.site/path/`
4. Support settings (optional): set `SUPPORT_URL` in `src/js/44-support.js` (search for `let SUPPORT_URL`) to your https tip link, rebuild, and edit
   `SUPPORT_GOAL` text per release. While `SUPPORT_URL` is empty every support surface stays hidden.

## Debugging a missed-notes report
Ask the player for a capture (🔧 Detection log in a drill, Save last 10 s) and run `python3 tools/replay-capture.py capture.json`.
A capture is faithful when the Fidelity line says 100%.
