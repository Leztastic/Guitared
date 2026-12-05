GUITARED — guitar practice app
==============================

Open index.html in your browser (guitared.html just redirects to it). Everything you log —
plan minutes, review sessions, settings — stays in that browser's localStorage.

ONE THING THAT WILL NOT WORK FROM DISK
-------------------------------------
The microphone features (tuner, note detection) need the page to come from an
http(s) address. Browsers block mic access on file:// pages, so if you just
double-click the HTML those screens stay silent / show no input.

Serve it locally instead — either helper in this folder does it:

  Windows:   double-click serve.bat   (opens the browser for you)
  macOS/Linux:   sh serve.sh

Then open http://localhost:8000/ in your browser (Chrome, Edge, Firefox, Safari).
Keep the window open while you practice; close it when you're done.

SHARING / HOSTING
-----------------
This zip is also ready for itch.io's HTML5 uploader (index.html is at the root).
Any static host works too: upload the files and open the URL it gives you — that
also fixes the mic, since it is a real http(s) page.

WHAT'S NEW IN 2.8
-----------------
- "First 3 wins" checklist for brand-new players: tune up, learn your first notes, run the slow highway. Auto-ticks as you go,
  has a "Tuned by ear" skip for no-mic setups, and pays +10 XP once when all three are done. It stays visible in Focus mode.
  Existing users never see it.
- Top bar slimmed down: level, theme and screen-awake now live in one "Lv N ⚙️" menu (Esc or outside click closes it).
- tests/smoke.py: headless check of the whole new-user flow (pip install playwright; playwright install chromium; python3 tests/smoke.py).

WHAT'S NEW IN 2.7
-----------------
- Beginner mode: choosing "New to guitar" + Focused layout hides Riff Recall, Song Mode, the Ear Gym and Studio Mode,
  and starts the metronome at 70 BPM and the highway at slow speed with quarter notes. Controls stay adjustable.
  Tools unlock after 3 mastered lessons, or any time with "Show all tools".
- 3-card beginner primer (strings, reading tab, finger numbers) opens after that pick; reopen it with "Beginner primer".
- The intro header collapses once you pick a path or master a lesson ("Show intro" brings it back).
- If the mic is blocked or missing, the highway switches to keyboard mode with a clear message; the file:// banner says so too.

WHAT'S NEW IN 2.6
-----------------
- Update banner: when a new version installs you get a "Reload" prompt.
- Stay awake: screen stays on while the metronome, a tab, the highway or the mic runs (toggle beside Sound).
- Latency calibration: Tuner > Latency > "Calibrate by tapping" (sound on first; fine-tune with the slider).
- First-run welcome: pick a path + Focused layout (only shown when you have no progress).
- Tab import: import a .txt/.tab file, or drop/paste into the tab editor; lyrics/chords are stripped and string labels fixed.
- Security: imported assignments/reports are sanitised; backups carry a schema version.

NOTES
-----
- No account, no install, no network calls: one self-contained page (index.html) plus a service worker so it works offline once loaded.
- Clearing site data / localStorage wipes your practice log and day totals.
- Audio is only used for the tuner/metronome; nothing is recorded or uploaded.
