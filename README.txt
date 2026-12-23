GUITARED v2.13.12
================
A free guitar practice studio that runs in your browser. 30 lessons, chord sheets with auto-scroll,
a tuner, tabs, ear training and a Rhythm Highway that listens to you play. No ads, no accounts,
no subscriptions.


WHAT'S NEW IN 2.13.12
----------------------
- One "Your first steps" card for new players gives five steps in order: tune up, count the beat,
  first notes, first chord, and a slow Rhythm Highway run. Each step ticks off when you finish it,
  and the card gives +10 XP when all five are done.
- See CHANGELOG.txt for the full list of changes in this and older versions.


QUICK START
-----------
1. Play it on the web: if you found Guitared on itch.io, press "Run game" and start with "Tune up first".
2. Or run your own copy: open index.html in a browser.
   IMPORTANT: the microphone does not work when a page is opened straight from disk (file://). Browsers block it.
   When the page opens from file://, one short message shows the exact serve.bat or serve.sh step.
   Use one of the two fixes below if you want the tuner and the Highway to hear your guitar.

Run it locally with the microphone working
   Windows:      double-click serve.bat
   macOS/Linux:  sh serve.sh
   Then open http://localhost:8000/ (the helper opens it for you). Keep the window open while you practice.
   The helpers use Python 3 or Node.js, whichever you have installed.

Or put the folder on any static web host (itch.io HTML5, GitHub Pages, Netlify...). The files in this folder are all
you need, and a real http(s) address also fixes the microphone.


START HERE CARD
---------------
On first open, the Learn tab shows one "Your first steps" card for new players. It gives five short steps in
order: 1. Tune up with reference tones (no mic or cable needed), 2. Count the beat, 3. First notes (Lesson 1),
4. First chord (Power chords), 5. Slow Rhythm Highway run. Each step ticks off when you finish it, and the
card gives +10 XP when all five are done. The card also has a "Take the 60-second tour" link and one short
note that an audio interface and the Amp tab are optional and come later. While the card is shown, the
Continue your session card and the first-wins checklist stay hidden, so there is one clear starting point.
Tick "Don't show again" to hide the card; that choice is saved in this browser. The small "Show the start
again" link in the footer opens the card again at any time.

BROWSER CHECK
-------------
On load, one short line says what this browser can do: whether the mic works and whether the
floating tab window works. If the browser cannot open the floating window (Firefox or Safari),
the Float tab window button is dimmed and turned off, with a short reason in its tooltip.
When the page is opened from file://, one short message gives the exact step:
Windows: double-click serve.bat. macOS/Linux: run sh serve.sh in this folder.
Browsers block the mic on file:// pages, so the tuner and Highway need the local server.

SHARING THIS APP
----------------
Send the whole folder, or the release zip, so offline support, the app icons and the helper scripts
come with it. index.html on its own also runs, but offline use and the install icons need the other files.
For a web link, upload the folder contents to any static web host. The app makes no network requests of its own.

BUILDING FROM SOURCE
--------------------
The editable source lives in small files under src/: head.html, css/, html/, js/ and foot.html.
index.html is still the one file the app ships and runs. The parts are joined in a fixed order with no extra text.
Files in each folder build in name order, so the number in a file name sets its place.
After you edit files in src/, rebuild index.html with:
  python tools/build.py
Check that index.html matches src/ without writing:
  python tools/build.py --check
The script uses only the Python standard library. It does not need Node.js or any other tool.
The tests and release-check run against the built index.html.

RUNNING THE TESTS
-----------------
The tests use Playwright and Chromium. If the folder has a .venv Python environment, the test scripts use it.
Otherwise they use your normal Python. The test scripts do not add any packages to your system Python.
  Windows:      double-click test.bat (or run test.bat in a terminal)
  macOS/Linux:  sh test.sh
Each script runs tests/smoke.py and ends with a clear PASS or FAIL line. tests/fuzz.py takes about 2-3 minutes, so the
scripts skip it by default. Run "test.bat --fuzz" or "sh test.sh --fuzz" to include it too.
Add --release to also run tools/release-check.py (for example "test.bat --release" or "sh test.sh --release").
You can use --fuzz and --release together, for example "test.bat --fuzz --release".
To rerun only one part of the smoke test, run tests/smoke.py directly with --only, for example
"python tests/smoke.py --only p15" (use .venv\Scripts\python on Windows if .venv exists). Add --list to see the group names.
Before shipping a new version, run tools/release-check.py (see RELEASING.md).

If Playwright or Chromium is not installed yet, install Python 3 from https://www.python.org/downloads/ (on Windows, tick "Add python.exe to PATH").
Then open a terminal in this folder and run:
  Windows:
    py -m venv .venv
    .venv\Scripts\python -m pip install playwright
    set PLAYWRIGHT_BROWSERS_PATH=0
    .venv\Scripts\python -m playwright install chromium
  macOS/Linux:
    python3 -m venv .venv
    .venv/bin/python -m pip install playwright
    PLAYWRIGHT_BROWSERS_PATH=0 .venv/bin/python -m playwright install chromium


WHAT'S IN IT
------------
LEARN
- 30 lessons: 12 from the Rock Lead & Technique and Punk Rhythm & Speed tracks, plus 18 originals. Each one gives you
  the rule, why it matters, a demo you can hear, a quiz, and then a run on the Highway to prove you can play it.
- Today's 5 min: one lesson plus one Highway run, with a streak that forgives one missed day a week.
- Count the beat: a short, four-stage pulse trainer for absolute beginners (what 4/4 means, counting 1 2 3 4, adding the "&",
  strumming down-up like a pendulum).
- Practice plan and review queue, Riff Recall and ear training, stage checks and boss battles, XP and grades.

PLAY
- Song Mode shows the key, the progression as Roman numerals, the idea behind it and one focus for each song. Build a two-chord
  switch ladder (change every 4 beats, then 2, then 1, then play it as a song with a backing track). Switch on the
  keep-moving score and it counts steady strumming (not clean chords), with a longest-run and "froze" report after each pass.
- Rhythm Highway: notes scroll toward you and the app listens through your mic or audio interface (or use the keyboard).
- First-run input calibration measures the delay of your mic or interface so hits line up, and remembers it for each input.
- Tab library plus a tab editor: paste tab from anywhere or import a .txt/.tab file. Bars are fitted to the time signature
  (4/4, 3/4, 5/4, 6/8, 7/8), so tabs with uneven spacing still play evenly. Loop a section, slow it down, add a drum band.
- MusicXML import: open Custom tab and press "Import MusicXML" (or drop a file on the tab box) to bring in .xml, .musicxml or .mxl files from Guitar Pro, MuseScore, Songsterr and other notation software. Guitared reads the guitar part (preferring parts marked guitar or tab, and saying which part it picked), keeps the tuning from staff-tuning (for example Drop D, otherwise standard E A D G B e), and shows chords, rests, bars, ties, hammer-ons, pull-offs, simple repeats and the main voice. Imported tabs are saved as custom tabs with playback, the current-bar highlight in the floating window and the skeleton hint line. .mxl files need Chrome or Edge with DecompressionStream; without it, export an uncompressed .xml file. Files with no guitar part, more than 6 strings or frets above 24 show one plain message.
- Floating tab window: the "Float tab window" button beside the tab controls opens the current tab in a small window
  that stays above other windows, for example beside a YouTube video. It needs Chrome or Edge with Document
  Picture-in-Picture, and the app served from serve.bat (or another http(s) address). Browsers without it get a
  plain pop-up window instead, and a line under the tab header says which mode is used. The floating window keeps
  the app theme, shows the same tab lines with the current bar highlighted, and has Play/Stop, tempo -/+, Loop bar
  for the current bar and the bar number. Close it with the same button or its own X; closing stops tab playback.
- Play along with a song: load a local audio file (MP3, M4A, WAV, OGG, FLAC) in the Play tab. Play/pause, restart,
  time readout, speed 50–120% with pitch kept, A-B loop with optional bar snap, one-bar count-in, separate song volume
  and mute. A seek bar jumps to any spot in the song. The A–B loop points and the tapped tempo are saved for each
  song, so they come back when you load the same file again. It remembers speed, volume, loop, count-in, the last
  file name, and each song's loop points and tapped tempo only; the audio never leaves the device.

CHORDS
- Chord sheet reader: open the Chords tab, paste chords above lyrics or chord-only lines, and press "Show chord sheet".
  Chords sit bold above the word or syllable under them, inline brackets like [G]Hello [Em]world are cleaned up and sit
  over the next word, chord-only lines become strum blocks with a beat bar per chord, and section markers like [Verse],
  Chorus, Intro and Bridge become headings. Top metadata such as Title, Artist, Capo, Tuning, Key and Tempo shows plainly.
- Time signature: a Time:, Time Signature: or Meter: line (or 3/4 or 6/8 on a line at the top) sets 3-beat 3/4 or 6-beat
  6/8 strum bars; the default stays 4/4 and the choice is saved with the sheet.
- Transpose with −1, +1 and Original. The status line shows the new key and any capo note; odd chord names stay as
  plain text and are left unchanged.
- Saved chord sheets: pasted sheets save automatically in this browser. Pick one from Saved chord sheets or delete it.
  A Title: line (or the first header line) names the sheet. A search box under the label shows only sheets whose
  title matches as you type, and the sort list sets Newest first, Oldest first, Title A–Z or Title Z–A.
- Auto-scroll: a Start/Stop button with Slow, Medium and Fast speeds scrolls the chord sheet by itself for hands-free
  playing. A status line shows Scrolling, Paused while you hover, or Reached the end. It pauses while the pointer rests
  on the sheet and resumes when the pointer leaves. It stops at the end, when you show, load or change a sheet, and
  when you switch tabs. Keyboard shortcuts on the Chords tab: Space starts and stops it, and − and + move the speed
  down and up (Slow, Medium, Fast). Shortcuts do not fire while you type in a box or when a dialog is open.

TOOLS
- New guitar sound engine: plucked-string guitar voices with a per-tone amp/cab and a master limiter. Six extra metal
  tones are in the tone picker: British Crunch, Tight Rhythm, Scooped Thrash, Lead Boost, Sub Drop and Extreme Distortion.
- Amp tab: play your real guitar through the app's tones. It needs an audio interface and Chrome or Edge with microphone
  permission. It remembers Input gain, Output volume, noise gate and Gate threshold between visits; Gain (drive) and
  Low/Mid/High EQ are saved per tone. The tuner and the Amp do not share the input at the same time.
- Chromatic tuner with presets for other tunings, metronome (with a gap-click trainer that drops the click so you must
  keep time), fretboard and scale tools, practice studio.
- Five colour themes, with more to unlock as you progress.
- Teacher tools: send an assignment link and read a student's progress file.


SIMPLE / FULL VIEW
------------------
Every tab (Learn, Practice, Play, Chords, Tools, Amp) has a Simple / Full switch at the top.
Simple is the default. It shows the main controls for that tab and puts the advanced knobs, toggles
and sub-modes behind a More options button. Press More options to open them, or switch that tab to
Full to show every control at once. Each tab remembers its own choice in this browser (localStorage).
No control is removed; hidden advanced controls still work the same way.

PRIVACY
-------
Everything you do stays in your browser (localStorage). There is no account, no tracking, and the app makes no
network requests of its own. (The optional 🔧 Detection log records microphone audio only while you switch it on, keeps it in memory and
only saves a file when you press Save.) It works offline once it has loaded, and it can be installed as an app from a normal web
address (the install option does not appear inside itch.io's embedded frame).

Your progress belongs to one browser on one device, and clearing the site's data clears it. Use Back up now (settings menu,
"Your data") now and then; the app also asks the browser to keep its storage and nudges you if you have not backed up for a while.
The app can export and import your progress so you can move between devices, and the same row can download a daily practice
reminder for your calendar.


TROUBLESHOOTING
---------------
- No sound? Browsers wait for your first click or tap before playing audio. Press anything, then check the Sound button.
- Microphone silent or "no input"? Make sure you opened the app from http(s) or localhost (see Quick start), allowed the
  microphone when the browser asked, and picked the right input in the device list. Inside itch.io's frame, if the mic is
  blocked, open the game in its own tab.
- Playing the right notes but the app keeps missing them (fuzz, distortion, muted strings)? Open a drill and press the small
  🔧 button for the Detection log. Press Start recording, play the failing take, then Save last 10 s and send the file along
  with a bug report. It records only while turned on, keeps 15 seconds in memory, and sends nothing anywhere by itself.
- Highway notes feel early or late? Run the calibration again from the Highway panel and nudge it in 10 ms steps.
- Tab plays too fast or too slow? In the tab editor set the time signature and keep "Fit to the bar" on.
- Chord sheet scrolls too fast, too slow or stops? Use Slow, Medium or Fast in the Chords tab. It pauses while the pointer
  is over the sheet and stops when the page reaches the end. Press Start again from where you stopped.

Tested in Chromium-based browsers (Chrome, Edge). Firefox and Safari should work, but the microphone and calibration
features have had the least testing there. Layout works on phones; a real guitar through a phone mic is the weakest setup,
so an audio interface or a close, quiet mic gives the best results.


FILES IN THIS FOLDER
--------------------
index.html      the built app, in one offline file (open this, or upload it to itch.io / GitHub Pages)
src/            editable source in small files: head.html, foot.html, css/, html/, js/
sw.js           offline support (service worker, cache guitared-v2.13.12)
manifest.json   lets browsers install it as an app
icon-*.png      app icons
serve.bat, serve.sh, serve.js   tiny local web server helpers (port 8000)
guitared.html   just redirects to index.html
test.bat, test.sh      run tests/smoke.py (and optional --fuzz and --release)
tests/          smoke.py, fuzz.py, tab_snapshot.json
tools/          release.py, release-check.py, build.py and helper scripts
RELEASING.md    version bump and release steps
CHANGELOG.txt   what changed in each version
docs/           reference notes for later work (fretflip-useful.md, lessons-variation-brainstorm.md)
