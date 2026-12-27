{
"id": "a4",
"styles": ["jazz", "blues", "funk"],
"e": "🔀",
"t": "Tritone Substitution",
"src": "Advanced · lesson 4",
"gym": "prg",
"rule": "Swap a dominant 7 for the dominant 7 a <span class=\"k\">tritone away</span>: G7 becomes Db7. They share the same 3rd and 7th (B and F), just with the roles swapped.",
"why": "Db7 resolves down by a half step to C, so a ii–V–I turns into Dm7 – Db7 – Cmaj7 with a chromatic bass line D – Db – C. It sounds smoother and more modern than the plain V7.",
"pts": [
[
"🔁 Shared tritone",
"B and F are the 3rd and b7 of G7, and the b7 and 3rd of Db7 (B is spelled Cb)."
],
[
"⬇️ Chromatic bass",
"The root moves D, Db, C: down by half steps."
],
[
"🎚️ Use it on the V7",
"Only substitute a dominant 7 chord, and only where it resolves down a fifth."
]
],
"demo": {
"cfg": {
"key": 7,
"mode": "dom7",
"labs": "notes"
},
"steps": [
{
"say": "<b>G7</b>: G B D F.",
"midis": [
43,
47,
50,
53
]
},
{
"say": "<b>Db7</b>: Db F Ab Cb. A tritone away from G7.",
"midis": [
49,
53,
56,
59
],
"key": 1
},
{
"say": "The shared tritone: <b>B and F</b> — the 3rd and 7th of G7.",
"midis": [
47,
53
]
},
{
"say": "<b>Bass line</b> of Dm7 – Db7 – Cmaj7: D, Db, C — a chromatic descent.",
"midis": [
50,
49,
48
],
"mode": "free"
}
]
},
"quiz": [
{
"t": "mc",
"q": "What is the tritone substitution for G7?",
"o": [
"Db7",
"Eb7",
"Ab7"
],
"a": 0,
"w": "Db is a tritone (six semitones) from G."
},
{
"t": "mc",
"q": "What do G7 and Db7 have in common?",
"o": [
"the 3rd and 7th, with swapped roles",
"the root",
"all four notes"
],
"a": 0,
"w": "B and F appear in both chords."
},
{
"t": "mc",
"q": "In ii–V–I with the substitution, the bass moves…",
"o": [
"D – Db – C, a chromatic descent",
"D – G – C",
"D – E – C"
],
"a": 0,
"w": "The Db7 resolves down a half step to C."
},
{
"t": "click",
"q": "Click the tritone above G — the root of the substitute chord.",
"iv": 6,
"cfg": {
"key": 7
},
"w": "Db (C#): six semitones above G."
}
],
"drills": [
{
"id": "a4a",
"n": "Chromatic bass",
"oct": true,
"b": "D, Db, C — the bass line under Dm7 – Db7 – Cmaj7.",
"notes": [
50,
49,
48
]
}
]
},
{
"id": "a5",
"styles": ["rock", "metal", "jazz"],
"e": "🎭",
"t": "Pentatonic Substitutions",
"src": "Advanced · lesson 5",
"pre": "i1",
"rule": "Over a minor 7 chord, play the minor pentatonic <span class=\"k\">a fifth up</span>: Em pentatonic over Am7 adds the 9th and 11th. Over a major 7 chord, play the minor pentatonic from the 3rd: Em pentatonic over Cmaj7.",
"why": "Playing the same pentatonic shapes from a different root gives familiar fingerings new colour. It is the quickest route to modern, open-sounding lines using shapes you already know.",
"pts": [
[
"🎨 Em pentatonic over Am7",
"E G A B D against A C E G: 5th, b7, root, 9th and 11th."
],
[
"🌅 Em pentatonic over Cmaj7",
"The same notes against C E G B: 3rd, 5th, 6th, 7th and 9th — lush."
],
[
"🧭 Rule of thumb",
"Same notes, shifted root: the substitution works because Am7 and Cmaj7 are relatives."
]
],
"demo": {
"cfg": {
"key": 4,
"mode": "pentMin",
"labs": "notes"
},
"steps": [
{
"say": "<b>E minor pentatonic</b>: E G A B D.",
"midis": [
52,
55,
57,
59,
62,
64
]
},
{
"say": "Over <b>Am7</b> these are the 5th, b7, root, 9th and 11th. Compare plain <b>A minor pentatonic</b>:",
"midis": [
57,
60,
62,
64,
67,
69
],
"key": 9
},
{
"say": "Over <b>Cmaj7</b> (C E G B) the same E minor pentatonic outlines the 3rd, 5th, 6th, 7th and 9th.",
"midis": [
60,
64,
67,
71
],
"key": 0,
"mode": "maj7"
}
]
},
"quiz": [
{
"t": "mc",
"q": "Which notes make E minor pentatonic?",
"o": [
"E G A B D",
"E G A C D",
"E F# A B D"
],
"a": 0,
"w": "1 b3 4 5 b7 from E."
},
{
"t": "mc",
"q": "Em pentatonic over Am7 brings out…",
"o": [
"the 5th, b7, root, 9th and 11th",
"only chord tones",
"the 3rd of Am7"
],
"a": 0,
"w": "E is the 5th of A, and B and D are the 9th and 11th."
},
{
"t": "mc",
"q": "Em pentatonic fits over Cmaj7 because E is the chord’s…",
"o": [
"3rd",
"root",
"5th"
],
"a": 0,
"w": "The pentatonic is built from the 3rd of Cmaj7."
},
{
"t": "click",
"q": "Click the 9th of Am7.",
"iv": 2,
"cfg": {
"key": 9
},
"w": "B: a whole step above A."
}
],
"drills": [
{
"id": "a5a",
"n": "E minor pentatonic",
"oct": true,
"b": "E G A B D E.",
"notes": [
52,
55,
57,
59,
62,
64
]
},
{
"id": "a5b",
"n": "Cmaj7 arpeggio",
"oct": true,
"b": "C E G B.",
"notes": [
48,
52,
55,
59
]
}
]
},
{
"id": "a6",
"styles": ["metal", "rock", "jazz"],
"e": "🧮",
"t": "Odd Meters: 5/4 and 7/8",
"src": "Advanced · lesson 6",
"pre": "c3",
"rule": "Count odd meters as groups of 2s and 3s: <span class=\"k\">5/4 = 3+2</span> (or 2+3), <span class=\"k\">7/8 = 2+2+3</span> (or 3+2+2).",
"why": "Counting to five or seven is clumsy. Grouping puts your pulse on the start of each group, which keeps the feel steady and makes the pattern easy to repeat. The metronome’s 7 / 8 setting accents the 2+2+3 group starts for you; in 5 / 4 only beat 1 is accented, so add the 3+2 grouping in your head.",
"pts": [
[
"🧮 Count in groups",
"5/4 as 1-2-3, 1-2. 7/8 as 1-2, 1-2, 1-2-3."
],
[
"🎛️ Use the metronome",
"Set the meter to 5 / 4 or 7 / 8. In 7/8 the click accents the group starts."
],
[
"🐢 Slow first",
"Start at 70 BPM and clap the groups before you play them."
]
],
"demo": {
"cfg": {
"key": 4,
"mode": "free",
"labs": "notes"
},
"steps": [
{
"say": "<b>5/4 = 3+2</b>: three E notes, then two A notes. Feel the group change.",
"midis": [
40,
40,
40,
45,
45
]
},
{
"say": "<b>7/8 = 2+2+3</b>: E E, A A, D D D. Seven eighth notes in three groups.",
"midis": [
40,
40,
45,
45,
50,
50,
50
]
}
]
},
"quiz": [
{
"t": "mc",
"q": "How is 7/8 commonly grouped?",
"o": [
"2+2+3",
"1+1+5",
"6+1"
],
"a": 0,
"w": "2+2+3, 3+2+2 and 2+3+2 are all common."
},
{
"t": "mc",
"q": "5/4 is commonly counted as…",
"o": [
"3+2 or 2+3",
"4+1",
"1+4+1"
],
"a": 0,
"w": "Five beats split into a group of three and a group of two."
},
{
"t": "mc",
"q": "How many eighth notes are in a 7/8 bar?",
"o": [
"seven",
"six",
"eight"
],
"a": 0,
"w": "The top number counts the eighth notes."
},
{
"t": "mc",
"q": "Why group an odd meter instead of counting to seven?",
"o": [
"The group starts give the pulse a steady feel",
"It makes the music faster",
"It changes the key"
],
"a": 0,
"w": "Short groups are easier to feel and repeat."
}
],
"drills": [
{
"id": "a6a",
"n": "Group roots in 7/8",
"oct": true,
"b": "E, A, D: play each on the first beat of its group.",
"notes": [
40,
45,
50
]
}
]
}
];
