GUITARED v2.13.29
================
A free guitar practice studio that runs in your browser. 41 lessons, chord sheets with auto-scroll,
a tuner, tabs, ear training and a Rhythm Highway that listens to you play. No ads, no accounts,
no subscriptions.


WHAT'S NEW IN 2.13.29
----------------------
- Resume card on the Learn tab: it shows where you stopped. One row shows the last lesson you opened
  and did not master yet, with the step you stopped at (Rule, Watch, Prove or Play). One row shows the
  last song in the song player, with its speed. Continue lesson opens that lesson at that step.
  Open song player shows the song player at the saved speed and says to load the file again (the audio
  is not stored). Clear removes both rows. Nothing shows until you open a lesson or load a song.
- Riff of the day: the card now sits inside the Learn panel, so it no longer shows on the other tabs.
- The offline cache name is now guitared-v2.13.29.
- New smoke group p31 covers the resume card.


WHAT'S NEW IN 2.13.28
----------------------
- Next Steps lessons 6 to 10 (Berklee plan): The 12-Bar Jam (count 12 bars in three groups of four
  and change chord on beat 1, with a 12-bar grid you can tap and play), How You Hit It (one E5 chord
  with a soft, medium and hard pick attack), Open D Tuning (D A D F# A D and one-finger chords at
  frets 0, 2 and 3, plus an Open D preset in the tuner), Pluck a Chord (a drill: pluck the G chord up
  and down) and Where You Strum (one strum near the sound hole, in the middle and near the bridge).
  The app now has 41 lessons and 29 original lessons.
- Share a tab by link: a 🔗 Share link button in the tab editor copies a link with the tab packed
  into the part after #. Opening the link loads the tab into the editor with its title, timing and
  tuning, ready to play. A tab loaded from the library can be shared too. Nothing is uploaded.
  Bad or oversized link data is ignored with a message.
- Riff of the day now draws from 42 riffs in 31 lessons.
- The offline cache name is now guitared-v2.13.28.
- New smoke group p30 covers sharing a tab by link; p29 covers lessons 6 to 10.


WHAT'S NEW IN 2.13.27
----------------------
- Riff of the day: a card at the top of the Learn tab shows one riff from the lessons, picked by today's date.
  There are 41 riffs (the Play drills of the 30 lessons that have one) and the card cycles through them, one per day. Hear it plays the riff; Play it opens
  that lesson's Play step with the drill ready. It works offline and saves nothing.
- The offline cache name is now guitared-v2.13.27.


WHAT'S NEW IN 2.13.26
----------------------
- Song player speed presets: 50%, 75% and 100% buttons sit beside the speed slider. The button for the
  current speed is highlighted; another slider speed clears the highlight.
- Installed app shortcuts: a long press on the home screen icon offers Tune up (opens the tuner) and
  Metronome (opens the metronome). These appear only in an installed app.
- Pinned lessons: press 📌 beside a lesson to add it to My list at the top of the Lesson Studio. Press
  it again to remove the lesson. My list is saved in this browser (guitared_pinned).
- New smoke group p27 covers the speed presets, the manifest shortcuts and My list.
- The offline cache name is now guitared-v2.13.26.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.25
----------------------
- Lesson count text in the hero, footer and tour now matches this README: 12 lessons from the two
  courses and 24 original lessons (Day One and Next Steps are in the 24).
- The README file list names only the docs file that is in the folder (docs/new-lessons-berklee.md).
- The release zip now includes docs/new-lessons-berklee.md.
- serve.sh now opens the browser only after it finds Python 3, Python or Node, and right before the
  server starts.
- New smoke group p26 covers the 2.13.24 fixes and the 2.13.25 checks.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.24
----------------------
- Song Mode stops when you switch tabs or open the quick tuner, and ghost notes on the neck clear when a
  song stops.
- Stage check retry text: two attempts left shows "the gold and the silver are still on the table.", and
  one attempt left shows "the silver is still there." The third failed attempt opens the gate with bronze.
- Next Up now walks all 36 lessons, ending with the five Next Steps lessons (n1 to n5).
- Day One demo: the neck shows the open strings and frets 1 to 4, so the first chord and note are easier
  to see.
- Drop D tab import also accepts a lowercase d| header.
- README now lists 24 original lessons.
- serve.bat waits one second before it opens the browser, and only opens it when Python or Node is found
  and the server is about to start.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.23
----------------------
- Mixed review round: a 10-question round across the lessons you mastered. It mixes the question
  types of those lessons and pulls one question from each mastered lesson first. Questions you
  got wrong in an earlier mixed round come back more often: each miss adds weight (1 + 3 x
  misses), and a right answer lowers it again.
- Where: the Today card in the Learn tab has a new "🔁 Mixed review · 10 questions" button and a
  line that shows mastered lessons and comeback questions. The Continue card tools row also has
  a "🔁 Mixed review" button. The round opens in the Lesson Studio with the same quiz look as a
  lesson. Finishing all ten shows Correct, Score and Best, with New round and Close.
- XP and progress: 7 of 10 or more pays +5 XP from the same daily rerun cap as a lesson rerun.
  A mixed round never changes mastery, the lesson "missed" list or the Today review queue. The
  saved state is in this browser (guitared_mixed): per-question miss counts and your best score.
- Tests: new smoke group p25 covers the mixed review button and info line, the round of ten,
  7 of 10 pays +5 XP, wrong questions returning more often, saved state and reload, 390 px fit
  and no JS errors.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.22
----------------------
- Absolute beginner entry lesson: Day One (lesson id r0, source line "First day with the guitar").
  Style tags: rock, pop, blues. It is first in the Lead Guitar track, before Find Any Note (r1),
  and it is lesson 1 in the app; Find Any Note stays and is lesson 2.
- Day One teaches four things before any note finding: hold it, tune it, play one note (C on
  string 5, fret 3) and play one chord (E minor). The Rule view shows four short parts, each with
  a small diagram. It ends with "Next: Find Any Note." The Full view adds a 4-count slow strum
  of E minor at 60 BPM with the click and a tip on tuning by ear from string 6.
- Day One Play widget: a 4-step list (Hold it, Tune it, Your first note, Your first chord). "I am
  holding it" ticks Hold it; "Hear a string" plays the next string tone, 6 to 1, and Tune it
  ticks after all 6; "Play the note" plays C; "Hear the chord" strums E minor down once.
  Finishing all four pays +2 XP once and ticks the Play tab. No mic, cable or guitar is needed.
  The state is saved in this browser (guitared_dayOne).
- Day One quiz: ten questions of four types (multiple choice, tap the note on the neck, ear, and
  tap the spots on a chord box), all from the lesson text. 7 of 10 masters the lesson.
- First steps card and New to guitar path: step 3 ("First notes") opens Day One and reads its
  title from the lesson data; the card keeps 5 steps and the +10 XP. The New to guitar path
  starts with Day One, then Find Any Note, Power Chords, the metronome and the Rhythm Highway.
- The app now lists 36 lessons (Lead Guitar has 7). The track counts, style filter, mastered
  count, hero line, footer, tour text and first-run message show the new totals. Style totals
  with r0: rock 27, pop 15, blues 14; the other styles are unchanged.
- Tests: new smoke group p24 covers Day One: the four parts and diagrams, Simple and Full view,
  the four widget steps and +2 XP, the quiz types and the 7-of-10 pass, first lesson position,
  the first steps card step 3, the New to guitar path, reload, 390 px fit and no JS errors.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.21
----------------------
- Next Steps lesson 5: Make It Groove (lesson id n5). A bare scale sounds like an exercise.
  Rhythm and space make it music. Six tools change the same phrase: rests, a rhythm pattern,
  triplets, repeats, rests that move notes, and held notes. Style tags: funk, rock, pop.
- Play tab widget: one A minor pentatonic phrase (A C D E G A) is played six ways, with a play
  button for each version: plain, rests, long-short-short, triplets, repeats and a held chord
  tone. The roll above the buttons shows the timing of the chosen version, and a soft click
  keeps the beat. Press Play a mystery version, listen, and tap the version you heard; each
  correct guess pays +2 XP the first time. The last version and best quiz score are saved in
  this browser (guitared_makeItGroove).
- Make It Groove quiz: ten questions with five new types for this lesson: listen and name the
  version, tap the beat where the rest goes after every four notes, which note of the phrase
  is best to hold over an A minor chord, true or false, and name the tool from its job. It
  masters the lesson on 7 of 10 or more and pays XP from the same pool.
- The app now lists 35 lessons (Next Steps has 5). The style filter, track counts and mastered
  count include the new lesson and its three style tags. Style totals with n5: funk 9,
  rock 26, pop 14; the other styles are unchanged.
- Tests: new smoke group p23 covers the n5 lesson text and examples, the Watch demo, the widget
  (six versions, roll, playing, mystery guess, wrong guess, +2 XP, saved version), the five
  new quiz types, a perfect quiz of ten, the best score, small-window fit and no JS errors.
  Groups p17 to p22 are updated for 35 lessons and the new tags.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.20
----------------------
- Next Steps lesson 4: The 4th Wheel (lesson id n4). A 4th is a jump of 5 frets: C up to F, F up
  to Bb, Bb up to Eb. On guitar, up a 4th is the same fret on the next string up, plus one extra
  fret across the B string. Keep jumping up a 4th and you visit all 12 notes, then come back to
  the start. Style tags: jazz, country, pop.
- Play tab widget: a wheel of the 12 notes in semitone order (C at the top, then clockwise). Pick
  any start note from C to B, then tap the next note up a 4th. Each correct tap fills the note
  green, draws the jump line and plays the note; a wrong tap marks red and says which note is not
  a 4th up. After 12 jumps the wheel is complete and lands back on the start. A finished wheel
  pays +2 XP. The start note and best quiz score are saved in this browser
  (guitared_fourthWheel).
- The 4th Wheel quiz: ten questions with five new types for this lesson: what note is up a 4th
  from a named note (includes D to G), tap the next chord on the wheel (includes A to D), which
  list is the correct cycle of 4ths (includes C, F, Bb, Eb, Ab), fill the gap in the cycle
  (includes C, F, Bb, ?, Ab), and the guitar string rule (same fret on the next string, one fret
  higher across the B string). It masters the lesson on 7 of 10 or more and pays XP from the same
  pool.
- The app now lists 34 lessons (Next Steps has 4). The style filter, track counts and mastered
  count include the new lesson and its three style tags. Style totals with n4: jazz 14,
  country 10, pop 13; the other styles are unchanged.
- Tests: new smoke group p22 covers the n4 lesson text and examples, the Watch demo, the widget
  (start picker, wrong tap, the full 12-jump cycle, +2 XP, saved start note), the five new quiz
  types, a perfect quiz of ten, the best score, small-window fit and no JS errors. Groups p17 to
  p21 are updated for 34 lessons and the new tags.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.19
----------------------
- Next Steps lesson 3: 3-Note Chord Slide (lesson id n3). A triad is three notes: 1, 3 and 5. One
  shape on the top three strings plays a major triad in every key: fret N on strings 1 and 2, and
  fret N + 1 on string 3. Slide the shape to change key. Style tags: rock, pop, blues.
- Play tab widget: move the fret slider from 1 to 12 and the shape slides up the neck. Each step
  names the chord (F major, A major, C major and so on) and plays it. Switch the view to Arpeggio
  and the notes play one at a time. The last fret, view and best quiz score are saved in this
  browser (guitared_chordSlide).
- 3-Note Chord Slide quiz: ten questions with five new types for this lesson: which chord is this
  shape, tap the 3rd of the chord, tap the 5th of the chord, slide the shape to make a named chord,
  and chord-or-arpeggio and 1-3-5 questions. It masters the lesson on 7 of 10 or more and pays XP
  from the same pool.
- The app now lists 33 lessons (Next Steps has 3). The style filter, track counts and mastered
  count include the new lesson and its three style tags. Style totals with n3: rock 25, pop 12,
  blues 13; the other styles are unchanged.
- Tests: new smoke group p21 covers the n3 lesson text and examples, the Watch demo, the widget
  (slider, chord names, view switch, dot flash order, fret 12, saved state), the five new quiz
  types, a perfect quiz of ten, the best score, small-window fit and no JS errors. Groups p17,
  p18, p19 and p20 are updated for 33 lessons and the new tags.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.18
----------------------
- Next Steps lesson 2 review pass (no new features). The position widget and quiz code is smaller,
  and the box and first-finger mark are clearer.
- The first-finger fret keeps its dashed border and now has the label "First finger" (it said "5th
  finger" before). Only the scale notes inside the box stay highlighted; same-pitch notes elsewhere
  on the neck fade, in the Play tab widget and in the Watch demo.
- The box clip is now a board option (hiZone) instead of an HTML text replace. The widget now
  follows the left-handed setting, and unused state and debug hook parts are removed. Quiz text
  says "Play C major in the fifth position" instead of "the C major".
- Tests: smoke group p20 is updated for the new first-finger label.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.17
----------------------
- Next Steps lesson 2: One Scale, Every Position (lesson id n2). A position is the fret your first
  finger covers, and the box runs four frets from there. The lesson has the rule, why it matters,
  three key points, three extra examples, a Watch demo in fifth, seventh and second position, and
  the Play tab widget: pick a scale (C major or A minor pentatonic) and a position (1st, 2nd, 5th,
  or 7th). The fretboard shows the box and the first-finger fret; tap the scale up the box and
  back down. Wrong notes mark red and say which note was next. Style tags: rock, blues, metal.
- One Scale, Every Position quiz: ten questions with five new types for this lesson: which position
  is this box, which fret does the first finger cover, tap the major scale in a position, tap the
  minor pentatonic in a position, and tap the first-finger fret. It pays XP from the same pool and
  masters the lesson on 7 of 10 or more. The best quiz score, scale and position are saved in this
  browser (guitared_scalePositions).
- The app now lists 32 lessons (Next Steps has 2). The style filter, track counts and mastered
  count include the new lesson and its three style tags.
- Tests: new smoke group p20 covers the lesson text, demo, widget, pickers, wrong notes, up-and-down
  completion and XP, saved scale and position, the five new quiz types, a perfect quiz of ten, and
  the small-window fit. Groups p17, p18 and p19 are updated for 32 lessons and the new tags.
- See CHANGELOG.txt for the full list of changes in this and older versions.


WHAT'S NEW IN 2.13.16
----------------------
- Style filter review pass in the Learn tab. The filter code is simpler, and opening a lesson that
  the style filter hides (from the guide, a next-lesson button or a link) now clears the style
  filter to All and saves it, so the lesson is always in the list.
- Counts with a track and a style together: the numbers on the track chips split the style total
  (they add up to the number in the lesson count line and the mastered chip). The lesson count line
  and the mastered chip show mastered / total for the whole style set, and All gives the old
  X / 31 numbers. Style tags, the chips (All, Rock, Metal, Punk, Blues, Country, Funk, Pop,
  Acoustic, Jazz) and the saved style (guitared_style) work as in 2.13.15.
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
4. First chord (Power Chords), 5. Slow Rhythm Highway run. Each step ticks off when you finish it, and the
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
- 41 lessons in six tracks: Lead Guitar (7), Rhythm & Riffs (6), Chords & Ears (6), More Tools (6),
  Advanced (6) and Next Steps (10). Lead Guitar opens with Day One (r0), the absolute beginner entry:
  hold it, tune it, play one note (C on string 5, fret 3) and play one chord (E minor), with a
  small diagram for each part, a 4-count slow strum of E minor in the Full view, a 4-step practice
  widget that needs no mic or guitar, and a quiz of ten. The 12 Lead Guitar and Rhythm & Riffs lessons come from the two guitar
  courses; the other 29 are originals (Scale Recipe: build a major scale on one string from the W W H W W W H
  recipe, then see it as a box across the neck; One Scale, Every Position: play C major or A minor
  pentatonic in first, second, fifth and seventh position, with the box and the first-finger fret shown;
  3-Note Chord Slide: slide one major triad shape on the top three strings from fret 1 to 12, and play
  it as a chord or an arpeggio; The 4th Wheel: tap the next note up a 4th around a 12-note wheel from
  any start note, and finish back on the start; Make It Groove: hear one A minor pentatonic phrase played six
  ways and pick the rhythm tool you hear; The 12-Bar Jam: count 12 bars in three groups of four and
  change on beat 1, with a 12-bar grid you can tap and play; How You Hit It: hear one E5 chord with a
  soft, medium and hard pick attack; Open D Tuning: D A D F# A D and one-finger chords at frets 0, 2
  and 3; Pluck a Chord: a drill that plucks the G chord up and down; Where You Strum: strum one chord
  near the sound hole, in the middle and near the bridge). Each one gives you the rule, why it matters, a demo you can hear, a quiz, and then
  a run on the Highway to prove you can play it.
- Style filter: each lesson has 2 to 4 style tags (rock, metal, punk, blues, country, funk, pop, acoustic,
  jazz). Pick a style chip under the track chips to see only matching lessons. Pick a track and a style
  together; the track chip numbers show how many lessons in each track match the style. The last style is
  remembered.
- Pinned lessons: press 📌 beside a lesson to put it in My list at the top of the Lesson Studio.
  My list shows pinned lessons from every track; press 📌 again to remove one. The list is
  remembered in this browser (guitared_pinned).
- Riff of the day: a card at the top of the Learn tab shows one lesson riff picked by today's date. The 42
  riffs take turns, one per day. Hear it plays the riff; Play it opens the lesson's Play step on that drill.
- Resume card: at the top of the Learn tab, one row shows the last lesson you opened and did not master
  yet, with the step you stopped at (Rule, Watch, Prove or Play). One row shows the last song in the song
  player, with its speed. Continue lesson opens the lesson at that step; Open song player opens the player
  at that speed and says to load the file again.
- Today's 5 min: one lesson plus one Highway run, with a streak that forgives one missed day a week.
- Mixed review: a 10-question round across the lessons you mastered. Wrong answers come back
  more often. 7 of 10 pays +5 XP until the daily cap; the state is saved in this browser
  (guitared_mixed).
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
- Share a tab by link: press "🔗 Share link" in the tab editor to copy a link with the tab packed into the part
  after #. Opening the link loads the tab into the editor with its title, timing and tuning, ready to play. A tab
  loaded from the library can be shared too. Nothing is uploaded; bad or oversized link data is ignored with a message.
- MusicXML import: open Custom tab and press "Import MusicXML" (or drop a file on the tab box) to bring in .xml, .musicxml or .mxl files from Guitar Pro, MuseScore, Songsterr and other notation software. Guitared reads the guitar part (preferring parts marked guitar or tab, and saying which part it picked), keeps the tuning from staff-tuning (for example Drop D, otherwise standard E A D G B e), and shows chords, rests, bars, ties, hammer-ons, pull-offs, simple repeats and the main voice. Imported tabs are saved as custom tabs with playback, the current-bar highlight in the floating window and the skeleton hint line. .mxl files need Chrome or Edge with DecompressionStream; without it, export an uncompressed .xml file. Files with no guitar part, more than 6 strings or frets above 24 show one plain message.
- Floating tab window: the "Float tab window" button beside the tab controls opens the current tab in a small window
  that stays above other windows, for example beside a YouTube video. It needs Chrome or Edge with Document
  Picture-in-Picture, and the app served from serve.bat (or another http(s) address). Browsers without it get a
  plain pop-up window instead, and a line under the tab header says which mode is used. The floating window keeps
  the app theme, shows the same tab lines with the current bar highlighted, and has Play/Stop, tempo -/+, Loop bar
  for the current bar and the bar number. Close it with the same button or its own X; closing stops tab playback.
- Play along with a song: load a local audio file (MP3, M4A, WAV, OGG, FLAC) in the Play tab. Play/pause, restart,
  time readout, speed 50–120% with pitch kept, one-tap presets for 50%, 75% and 100% beside the speed slider, A-B loop with optional bar snap, one-bar count-in, separate song volume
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
address (the install option does not appear inside itch.io's embedded frame). A long press on the installed
app icon offers two shortcuts: Tune up (opens the tuner) and Metronome.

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
sw.js           offline support (service worker, cache guitared-v2.13.29)
manifest.json   lets browsers install it as an app
icon-*.png      app icons
serve.bat, serve.sh, serve.js   tiny local web server helpers (port 8000)
guitared.html   just redirects to index.html
test.bat, test.sh      run tests/smoke.py (and optional --fuzz and --release)
tests/          smoke.py, fuzz.py, tab_snapshot.json
tools/          release.py, release-check.py, build.py and helper scripts
RELEASING.md    version bump and release steps
CHANGELOG.txt   what changed in each version
docs/           lesson plan notes (new-lessons-berklee.md)
