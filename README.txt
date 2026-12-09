GUITARED
========
A free guitar practice studio that runs in your browser. 30 lessons, a tuner, tabs, ear training and a
Rhythm Highway that listens to you play. No ads, no accounts, no subscriptions.


QUICK START
-----------
1. Play it on the web: if you found Guitared on itch.io, press "Run game" and start with "Tune up first".
2. Or run your own copy: open index.html in a browser.
   IMPORTANT: the microphone does not work when a page is opened straight from disk (file://). Browsers block it.
   Use one of the two fixes below if you want the tuner and the Highway to hear your guitar.

Run it locally with the microphone working
   Windows:      double-click serve.bat
   macOS/Linux:  sh serve.sh
   Then open http://localhost:8000/ (the helper opens it for you). Keep the window open while you practice.
   The helpers use Python 3 or Node.js, whichever you have installed.

Or put the folder on any static web host (itch.io HTML5, GitHub Pages, Netlify...). The files in this folder are all
you need, and a real http(s) address also fixes the microphone.


WHAT'S IN IT
------------
LEARN
- 30 lessons: 12 from the Rock Lead & Technique and Punk Rhythm & Speed tracks, plus 18 originals. Each one gives you
  the rule, why it matters, a demo you can hear, a quiz, and then a run on the Highway to prove you can play it.
- Today's 5 min: one lesson plus one Highway run, with a streak that forgives one missed day a week.
- Practice plan and review queue, Riff Recall, ear training, and boss stages with rewards as you master things.

PLAY
- Rhythm Highway: notes scroll toward you and the app listens through your mic or audio interface (or use the keyboard).
- First-run input calibration measures the delay of your mic or interface so hits line up, and remembers it for each input.
- Tab library plus a tab editor: paste tab from anywhere or import a .txt/.tab file. Bars are fitted to the time signature
  (4/4, 3/4, 5/4, 6/8, 7/8), so tabs with uneven spacing still play evenly. Loop a section, slow it down, add a drum band.

TOOLS
- Chromatic tuner with presets for other tunings, metronome, fretboard and scale tools, practice studio.
- Five colour themes, with more to unlock as you progress.
- Teacher tools: send an assignment link and read a student's progress file.


PRIVACY
-------
Everything you do stays in your browser (localStorage). There is no account, no tracking, and the app makes no
network requests of its own. (The optional 🔧 Detection log records microphone audio only while you switch it on, keeps it in memory and
only saves a file when you press Save.) It works offline once it has loaded, and it can be installed as an app from a normal web
address (the install option does not appear inside itch.io's embedded frame).

Your progress belongs to one browser on one device. Clearing the site's data clears it. The app can export and import your
progress so you can move between devices.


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

Tested in Chromium-based browsers (Chrome, Edge). Firefox and Safari should work, but the microphone and calibration
features have had the least testing there. Layout works on phones; a real guitar through a phone mic is the weakest setup,
so an audio interface or a close, quiet mic gives the best results.


FILES IN THIS FOLDER
--------------------
index.html      the whole app, in one file
sw.js           offline support (service worker)
manifest.json   lets browsers install it as an app
icon-*.png      app icons
serve.bat, serve.sh, serve.js   tiny local web server helpers
guitared.html   just redirects to index.html
CHANGELOG.txt   what changed in each version
