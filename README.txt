Guitared v2.5.0 — guitar practice app
=====================================

One file, nothing to install, no account, works with no internet.

TO START
--------
1. Double-click "guitared.html" (Chrome, Edge, Firefox or Safari).
2. Click anywhere on the page once, so the browser lets the audio play.
3. Pick a lesson track, then a lesson, and play.

TEN-MINUTE TESTER CHECKLIST
---------------------------
The zip holds five files. Keep them together in one folder.

1. Tuner: open it, allow the microphone, pick a string, play it. The needle
   should settle near the middle and name the note.
2. Metronome: start it, drag the tempo. The ⏱ button in the top bar shows the
   BPM; press it for the quick metronome (Start, Tap, −/+), which stays in step
   with the big one under Tools.
3. Lesson: press the Continue card, play the demo, answer the quiz with the
   1-4 keys (R replays the demo), then run the mic drill.
4. Highway: open Rhythm Highway and play a run. Near the end of a track you
   should meet a short boss run with Gold/Silver/Bronze on the result card.
5. Ear Gym: try the call-and-response mode.
6. Studio Mode (footer): write a teacher note, set a BPM, export an assignment,
   then switch to the Student tab and import it. Escape should close the modal
   from the note or BPM field, and Tab should stay inside it.
7. Progress: reload the page — lessons you finished should still be finished.
   The footer also has Export/Import and a Start over that asks first.
8. Tabs: switch between Learn, Practice, Play and Tools, reload, and you
   should come back to the tab you were on. While the highway or the rhythm
   trainer is running, switch away: it stops rather than keeping score behind
   the panel.
9. Offline: turn off the wifi and reload. Everything except the microphone
   should still work.

If the mic is the only thing that fails, see the section below.

WHAT IT IS
----------
30 lessons in five tracks — Rock Lead & Technique, Punk Rhythm & Speed,
Chords Rhythm & Ears, Level Up: Intermediate and Level Up: Advanced. Each one
gives you the rule, a demo you can hear, a quiz that makes you prove it, then
a mic drill on your own guitar. Around
the lessons: tuner, metronome, Rhythm Highway, tab library, ear training, a
practice planner, and a Today list that remembers what you missed.

NEW IN 2.5.0
------------
- Four tabs — Learn, Practice, Play and Tools — instead of one long scroll.
  The tab you were on is remembered, a link such as #tuner or #gym brings its
  own tab up, and a lesson's practice buttons jump straight to the right panel.
- Quick tools drawer: the 🎛 Tuner and ⏱ BPM buttons in the top bar open one
  floating panel (a bottom sheet on a phone) with a mini tuner and a mini
  metronome. They share their state with the full Tools versions, and starting
  the mini microphone silences any tab or demo that is playing.
- The tuner is built for a DI box or a clean interface: echo cancellation,
  noise suppression and auto-gain are switched off and one channel is used, a
  1 kHz low-pass is applied before analysis, and the cents needle is smoothed.
  Measured through the real audio path on 84 synthetic guitar cases — 7 notes
  at 2 levels, clean, hiss, room and 50/60 Hz hum — every case landed within
  8 cents, with no octave slips and no dropped readings.
- The 🧭 tour walks all four tabs and hands you back to the one you started on.

STILL HERE FROM EARLIER
-----------------------
- Soft-gate bosses: each track ends in a short highway run you must clear;
  gold/silver/bronze emblems, no walls, no upgrading.
- Boss roster: Metronomed, Matt Riff, Dr. Distortion, The Joker and Overrider,
  each with intro/defeat/game-over quotes (The Joker's portrait is a dark
  trophy wall of glowing guitar silhouettes).
- 3 guitar lives per boss encounter: misses cost a life; 0 lives means defeat
  with the boss's game-over taunt.
- Tiered unlocks: clear with 1 life = bonus XP + badge, 2 lives = a new synth
  tone, 3 lives = a new UI theme. Unlocked tones/themes persist in your
  progress backup.
- Five WebAudio synth tones (Tube Crunch, 80s Chorus, Fuzz Doom, 12-String
  Shimmer, Arcade Lead) built with zero audio files.
- Compact theme switcher (🎨) in the top bar for unlocked UI themes.
- Per-boss UI themes: Vintage Sunburst, Neon Arcade, Tube Amp Crimson, Dark
  Mystery Violet, Overdrive Gold.
- Mic gate with pitch-stability meter on the tuner, plus input gain and latency
  trim sliders that are saved with your microphone profile.
- Per-note timing scoring on mic drills (metronome + early/late grade).
- Triad/interval mapper and CAGED chord-tone ghosting on The Neck.
- Tabs: articulation tokens, swing, A/B loop brackets with tempo ramp.
- Call-and-response ear mode in the Ear Gym.
- Anti-autopilot phrasing constraints in the Neck practice.
- Spotlight & Dual-Focus Mode (blur/dim all but one or two modules).
- Teacher/Student Studio Mode (JSON assignment export/import + student reports).
- Stage Check scaffold for Rhythm/Ear/Chord-Change boss types.
- Monthly Challenge (date-seeded 8-round Riff Recall) + Copy Score cards with verification codes.
- Boss Battle visuals: dark mystery theme, retro arcade portrait cards with quotes, Gold/Silver/Bronze badges, and screen-shake on hits.
- Keyboard-first quiz navigation (1-4 to answer, R to replay).

HOW IT MOVES YOU ALONG
----------------------
The 30 lessons follow four stages, in the order they are taught. The Continue
card always names the next one, the studio tells you which stage a lesson sits
in, and each track chip counts what you have finished there. It is a guide,
not a lock: if you already know open chords, open any lesson in any track and
work it out of order.

GETTING AROUND
--------------
The page opens on Learn: the Continue card, Today's review and the Lesson
Studio. Practice holds the Rhythm Highway, Riff Recall and the Ear Gym; Play
holds the tab library and Song Mode with its backing tracks; Tools holds the
full neck, the tuner and metronome, and the reference sheets. Your tab is
remembered between visits, the arrow keys move between the tabs, and a link
such as #gym or #tuner opens the tab that section lives in.

The buttons at the top right are the ones you reach for mid-song. 🎛 Tuner and
⏱ BPM each open the quick drawer without leaving what you are doing; Escape
or ✕ closes it, and closing a mini tuner stops its microphone. Inside a tool,
⚙ hides the finer controls. The 🧭 tour visits the tabs it needs and then puts
you back where you started.

IF THE MIC DOES NOT WORK
------------------------
Some browsers block the microphone on pages opened straight from a file, so
the tuner and the mic drills stay silent. The fix is to serve the page over
localhost instead. Two helpers are included for that:

  Windows     double-click "serve.bat"
  macOS/Linux open a terminal in this folder and run "sh serve.sh"

Either one starts a server on port 8000 and prints the address. Then browse to

    http://localhost:8000/guitared.html

and allow the microphone when asked. Leave the window open while you practise,
and press Ctrl+C (or close it) when you are done. Both helpers need Python 3;
if neither works, install Python or use any other static file server on port
8000. Any modern browser on the same machine will do.

POSTING IT ON ITCH.IO OR GITHUB
-------------------------------
Upload the whole zip as an HTML5 project: the page is in there twice, as
"guitared.html" and as "index.html", because itch.io only opens index.html.
On GitHub, attach the zip to a release or drop the files in the repo as they
are.

PROGRESS
--------
Saved by your browser, on your machine. Nothing is uploaded anywhere.
Export/Import in the footer move it between browsers; ↺ Start over clears it
(it offers to export a backup first, and asks before it does anything).
Progress is stored under Guitared's own keys, and any older RockGuitarSecrets
saved data is migrated automatically the first time this version opens.
