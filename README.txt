Guitared v2.4.0 — guitar practice app
=====================================

One file, nothing to install, no account, works with no internet.

TO START
--------
1. Double-click "guitared.html" (Chrome, Edge, Firefox or Safari).
2. Click anywhere on the page once, so the browser lets the audio play.
3. Pick a lesson track, then a lesson, and play.

TEN-MINUTE TESTER CHECKLIST
---------------------------
The zip holds four files. Keep them together in one folder.

1. Tuner: open it, allow the microphone, pick a string, play it. The needle
   should settle near the middle and name the note.
2. Metronome: start it, drag the tempo. The top bar should show the BPM and
   tapping it should jump back to the metronome.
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
8. Offline: turn off the wifi and reload. Everything except the microphone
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

NEW IN THIS EDITION
-------------------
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
The page opens on Continue + Lesson Studio, with the tools below it closed.
Open one with its ▾ arrow or by picking it in the top bar; a link such as
#gym or #tuner opens the section it names. While the tuner is listening or
the click is running, the top bar shows it (note + cents, or BPM) — tap it to
jump there. Inside a tool, ⚙ hides the finer controls. The 🧭 tour opens
whatever it points at as it goes, then folds it back when it finishes.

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

PROGRESS
--------
Saved by your browser, on your machine. Nothing is uploaded anywhere.
Export/Import in the footer move it between browsers; ↺ Start over clears it
(it offers to export a backup first, and asks before it does anything).
Progress is stored under Guitared's own keys, and any older RockGuitarSecrets
saved data is migrated automatically the first time this version opens.
