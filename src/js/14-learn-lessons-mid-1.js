const MID=[
{
"id": "i1",
"styles": ["rock", "blues", "metal"],
"e": "🧩",
"t": "Five Pentatonic Positions",
"src": "More Tools · lesson 1",
"pre": "r2",
"rule": "The minor pentatonic has <span class=\"k\">five positions</span> that tile the neck. Each one overlaps the next, and the whole pattern repeats an octave higher (12 frets up).",
"why": "Neighbouring positions share one note on every string, so you can shift from box to box in the middle of a phrase without leaving the scale. Learn where the roots sit in each box and you always know where you are.",
"pts": [
[
"🔗 Overlap",
"Positions 1 and 2 of A minor pentatonic share one note on every string, for example the 8th fret on the low E, B and high e strings."
],
[
"🎯 Find the root first",
"A is on the 6th string at fret 5 and on the 5th string at fret 12 (and 0). Build the box around the root."
],
[
"🧭 Name the box by its lowest fret",
"Position 1 starts at fret 5, position 2 at fret 7 or 8, position 3 at fret 9 or 10."
]
],
"demo": {
"cfg": {
"key": 9,
"mode": "pentMin",
"labs": "notes"
},
"steps": [
{
"say": "<b>Position 1</b>, A minor pentatonic at the 5th fret: two notes per string, low E to high e.",
"midis": [
45,
48,
50,
52,
55,
57,
60,
62,
64,
67,
69,
72
]
},
{
"say": "<b>Position 2</b> starts where position 1 ended: the 8th fret on the low E is the same C.",
"midis": [
48,
50,
52,
55,
57,
60,
62,
64,
67,
69,
72,
74
]
},
{
"say": "<b>Position 3</b> picks up from position 2 and climbs to the 12th fret.",
"midis": [
50,
52,
55,
57,
60,
62,
64,
67,
69,
72,
74,
76
]
},
{
"say": "Slide from position 1 into position 2 on the B string: fret 5, 8, then 10 — one string, three notes, two boxes.",
"midis": [
64,
67,
69
]
}
]
},
"quiz": [
{
"t": "mc",
"q": "How many pentatonic positions tile the neck before the pattern repeats?",
"o": [
"five",
"three",
"seven"
],
"a": 0,
"w": "Five notes in the scale gives five positions, then the pattern repeats an octave higher."
},
{
"t": "mc",
"q": "Positions 1 and 2 of A minor pentatonic share…",
"o": [
"one note on every string",
"no notes",
"a whole string"
],
"a": 0,
"w": "Each position ends on notes that the next one starts with."
},
{
"t": "click",
"q": "Click A on the 3rd string.",
"iv": 0,
"cfg": {
"key": 9
},
"w": "A on the G string is fret 2 (and fret 14).",
"str": 3
},
{
"t": "click",
"q": "Click A on the 1st string.",
"iv": 0,
"cfg": {
"key": 9
},
"w": "A on the high e string is fret 5 (and fret 17).",
"str": 5
}
],
"drills": [
{
"id": "i1a",
"n": "Position 1 up",
"oct": true,
"b": "A minor pentatonic position 1, low E to high e, two notes per string.",
"notes": [
45,
48,
50,
52,
55,
57,
60,
62,
64,
67,
69,
72
]
},
{
"id": "i1b",
"n": "Position 2 up",
"oct": true,
"b": "Position 2: start on the 8th fret of the low E.",
"notes": [
48,
50,
52,
55,
57,
60,
62,
64,
67,
69,
72,
74
]
}
]
},
{
"id": "i2",
"styles": ["rock", "metal", "blues"],
"e": "🔨",
"t": "Hammer-ons, Pull-offs & Slides",
"src": "More Tools · lesson 2",
"pre": "p2",
"rule": "Legato means sounding notes with the fretting hand: <span class=\"k\">hammer-on (h)</span> up, <span class=\"k\">pull-off (p)</span> down, <span class=\"k\">slide (/)</span> between frets.",
"why": "Picking every note limits speed and tone. Legato gives smooth, fast lines with little picking effort — but only if the hammered and pulled notes are as loud and even as the picked ones.",
"pts": [
[
"🔨 Hammer-on",
"Land the fingertip firmly just behind the fret wire, from above, with the whole finger committed."
],
[
"🪝 Pull-off",
"Pluck the string slightly sideways as the finger leaves. The lifting finger is what sounds the lower note."
],
[
"🎚️ Even volume",
"The picked note is naturally the loudest. Practise until the legato notes match it."
]
],
"demo": {
"cfg": {
"key": 9,
"mode": "pentMin",
"labs": "notes"
},
"steps": [
{
"say": "<b>Hammer-on</b>: pick the 5th fret on the B string, then hammer the 8th. One pick stroke, two notes.",
"midis": [
64,
67
]
},
{
"say": "<b>Pull-off</b>: pick the 8th fret and pull off to the 5th. The lower note sounds without a second pick.",
"midis": [
67,
64
]
},
{
"say": "<b>Trill</b>: alternate hammer and pull-off as fast and evenly as you can, picking only the first note.",
"midis": [
64,
67,
64,
67,
64,
67
]
}
]
},
"quiz": [
{
"t": "mc",
"q": "Which technique sounds a lower note without re-picking?",
"o": [
"pull-off",
"hammer-on",
"vibrato"
],
"a": 0,
"w": "A pull-off flicks the string as the finger lifts, sounding the lower fretted note."
},
{
"t": "mc",
"q": "A hammer-on goes…",
"o": [
"to a higher note",
"to a lower note",
"to the same note"
],
"a": 0,
"w": "You hammer a finger onto a higher fret on the same string."
},
{
"t": "mc",
"q": "On a tab, “5h8p5” on one string means…",
"o": [
"pick 5, hammer on to 8, pull off to 5",
"pick 5, slide to 8, bend to 5",
"pick 5, then 8, then 5 separately"
],
"a": 0,
"w": "h is hammer-on, p is pull-off: one pick stroke, three notes."
},
{
"t": "click",
"q": "Click the next A minor pentatonic note above E (B string, 5th fret).",
"iv": 10,
"cfg": {
"key": 9
},
"w": "G: on the B string it is the 8th fret — the hammer-on target.",
"str": 4
}
],
"drills": [
{
"id": "i2a",
"n": "Legato run",
"oct": true,
"b": "Pick the 5th fret on the B string, then hammer and pull through B5, B8, e5, e8 as one smooth line.",
"notes": [
64,
67,
69,
72
]
},
{
"id": "i2b",
"n": "Legato run back",
"oct": true,
"b": "The same four notes back down with pull-offs.",
"notes": [
72,
69,
67,
64
]
}
]
},
{
"id": "i3",
"styles": ["rock", "blues", "country"],
"e": "☀️",
"t": "Major vs Minor Pentatonic",
"src": "More Tools · lesson 3",
"rule": "The <span class=\"k\">major pentatonic (1 2 3 5 6)</span> is the minor pentatonic in the same five shapes, moved <span class=\"k\">three frets down</span>: A major pentatonic is F# minor pentatonic.",
"why": "Same box, different home note. Resolve to A and it sounds sweet and major; resolve to F# and the very same notes sound dark. Choose the pentatonic that matches the chord you are over.",
"pts": [
[
"☀️ Major pentatonic",
"1 2 3 5 6: bright and open, the sound of country, pop and many rock ballads."
],
[
"🌑 Minor pentatonic",
"1 b3 4 5 b7: tough and aggressive: the default rock lead scale."
],
[
"🔄 Three-fret shortcut",
"To play A major pentatonic, play the minor pentatonic shape from F# (three frets below A)."
]
],
"demo": {
"cfg": {
"key": 9,
"mode": "pentMaj",
"labs": "notes"
},
"steps": [
{
"say": "<b>A major pentatonic</b>: A B C# E F#. Bright.",
"midis": [
45,
47,
49,
52,
54,
57
]
},
{
"say": "<b>A minor pentatonic</b>: A C D E G. The b3 (C) is what darkens it.",
"midis": [
45,
48,
50,
52,
55,
57
],
"mode": "pentMin"
},
{
"say": "<b>F# minor pentatonic</b> — F# A B C# E: exactly the notes of A major pentatonic, with F# as the home note.",
"midis": [
42,
45,
47,
49,
52,
54
],
"key": 6,
"mode": "pentMin"
}
]
},
"quiz": [
{
"t": "mc",
"q": "What is the formula of the major pentatonic scale?",
"o": [
"1 2 3 5 6",
"1 b3 4 5 b7",
"1 2 3 4 5"
],
"a": 0,
"w": "Five notes: root, 2nd, 3rd, 5th and 6th."
},
{
"t": "mc",
"q": "A major pentatonic has the same notes as…",
"o": [
"F# minor pentatonic",
"A minor pentatonic",
"E minor pentatonic"
],
"a": 0,
"w": "F# is the relative minor of A: same notes, different home."
},
{
"t": "ear",
"q": "🎧 Which pentatonic is playing?",
"play": 9,
"set": "pentMaj",
"o": [
"A major pentatonic (bright)",
"A minor pentatonic (tough)"
],
"a": 0,
"w": "Major keeps C# and F#. Minor would give C and G."
},
{
"t": "click",
"q": "Click the 3rd of A major pentatonic.",
"iv": 4,
"cfg": {
"key": 9
},
"w": "C#: four semitones above A — the note that makes it major."
}
],
"drills": [
{
"id": "i3a",
"n": "A major pentatonic",
"oct": true,
"b": "Six notes up from the 5th fret of the low E: A B C# E F# A.",
"notes": [
45,
47,
49,
52,
54,
57
]
},
{
"id": "i3b",
"n": "F# minor shape = A major",
"oct": true,
"b": "The same notes starting from the 2nd fret of the low E.",
"notes": [
42,
45,
47,
49,
52,
54
]
}
]
},
