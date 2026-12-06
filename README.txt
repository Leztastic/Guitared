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

WHAT'S IN IT
------------
- 30 lessons (12 from Rock Lead & Technique and Punk Rhythm & Speed, 18 original) with a demo you can hear, a quiz, and a
  highway run that checks you actually play it.
- Tuner, metronome, tabs, a practice studio, ear training, Riff Recall, boss gates and a daily 5-minute session with a streak.
- Rhythm Highway with real-guitar input (mic or interface), calibrated per input device.
- Five themes. Works fully offline once opened; installable as an app.
- No ads, no accounts, no subscriptions. Everything you log stays in your browser (localStorage) - nothing is sent anywhere.

See CHANGELOG.txt for what changed in each version. RELEASING.md is for whoever hosts it.
