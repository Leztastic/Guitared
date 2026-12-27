{
"id": "i4",
"styles": ["funk", "pop", "jazz"],
"e": "🔺",
"t": "Triad Inversions on the Top Strings",
"src": "More Tools · lesson 4",
"pre": "c1",
"rule": "A triad has three <span class=\"k\">inversions</span>: root position (1 3 5), 1st inversion (3 5 1) and 2nd inversion (5 1 3). On the top three strings they climb the neck as a connected set.",
"why": "Small three-note shapes are easier to move than full chords, so they are the basis of lead-guitar chord work, funk rhythm parts and chord melody. Each inversion puts a different chord tone on top.",
"pts": [
[
"🔄 Same notes, new order",
"C major is always C, E and G; the inversion only changes which note is lowest."
],
[
"🧭 Top strings",
"The G, B and high e strings keep the shapes compact and bright."
],
[
"🪜 Climb the neck",
"Root position at fret 5, 1st inversion near fret 8–9, 2nd inversion near fret 12–13."
]
],
"demo": {
"cfg": {
"key": 0,
"mode": "triMaj",
"labs": "notes"
},
"steps": [
{
"say": "<b>Root position</b> on strings 3-2-1: C E G, frets 5-5-3.",
"midis": [
60,
64,
67
]
},
{
"say": "<b>1st inversion</b>: E G C, frets 9-8-8. The 3rd is now the lowest note.",
"midis": [
64,
67,
72
]
},
{
"say": "<b>2nd inversion</b>: G C E, frets 12-13-12. The 5th is lowest.",
"midis": [
67,
72,
76
]
}
]
},
"quiz": [
{
"t": "mc",
"q": "In first inversion, the lowest note of the triad is…",
"o": [
"the 3rd",
"the root",
"the 5th"
],
"a": 0,
"w": "First inversion = 3 5 1, so the 3rd is in the bass."
},
{
"t": "mc",
"q": "Which is first inversion of C major, low to high?",
"o": [
"E G C",
"C E G",
"G C E"
],
"a": 0,
"w": "E G C: the 3rd on the bottom."
},
{
"t": "mc",
"q": "Second inversion of C major starts on…",
"o": [
"G",
"E",
"C"
],
"a": 0,
"w": "Second inversion = 5 1 3, and the 5th of C is G."
},
{
"t": "click",
"q": "Click the 5th of C on the 3rd string.",
"iv": 7,
"cfg": {
"key": 0
},
"w": "G on the G string is the open string (and fret 12).",
"str": 3
}
],
"drills": [
{
"id": "i4a",
"n": "C triad, root position",
"oct": true,
"b": "Strings 3-2-1, frets 5-5-3.",
"notes": [
60,
64,
67
]
},
{
"id": "i4b",
"n": "C triad inversions climbing",
"oct": true,
"b": "All three inversions in order.",
"notes": [
60,
64,
67,
64,
67,
72,
67,
72,
76
]
}
]
},
{
"id": "i5",
"styles": ["pop", "acoustic", "rock"],
"e": "🪟",
"t": "Suspended & Add9 Chords",
"src": "More Tools · lesson 5",
"gym": "chd",
"chords": ["Dsus2", "D", "Dsus4"],
"rule": "Replace the 3rd to get a <span class=\"k\">sus</span> chord: sus2 = 1 2 5, sus4 = 1 4 5. Keep the 3rd and add the 2nd an octave up for <span class=\"k\">add9 = 1 3 5 9</span>.",
"why": "With no 3rd a sus chord is neither major nor minor, so it hangs in the air and wants to move — a sus4 typically resolves down to the major 3rd. Add9 keeps the major sound and adds sparkle without the tension of a 7th.",
"pts": [
[
"🎡 The D cycle",
"Dsus2, D and Dsus4 differ by one finger on the top string: E, F#, G."
],
[
"✨ Add9",
"Cadd9 (x32030) is C major with a D on the 2nd string. The open G and high e strings keep it ringing."
],
[
"👂 Hear the pull",
"Play Dsus4 then D: the G falling to F# is the sus-to-major resolution."
]
],
"demo": {
"cfg": {
"key": 2,
"mode": "major",
"labs": "notes"
},
"steps": [
{
"say": "<b>Dsus2</b> (xx0230): D A D E. The E on the top replaces the F#.",
"midis": [
50,
57,
62,
64
]
},
{
"say": "<b>D major</b> (xx0232): D A D F#. The 3rd is back.",
"midis": [
50,
57,
62,
66
]
},
{
"say": "<b>Dsus4</b> (xx0233): D A D G. The 4th stands in for the 3rd.",
"midis": [
50,
57,
62,
67
]
},
{
"say": "<b>Cadd9</b> (x32030): C E G D E — a C major with a 9th on the 2nd string.",
"midis": [
48,
52,
55,
62,
64
],
"key": 0
}
]
},
"quiz": [
{
"t": "mc",
"q": "A sus4 chord replaces the 3rd with…",
"o": [
"the 4th",
"the 2nd",
"the b3"
],
"a": 0,
"w": "Sus4 = 1 4 5."
},
{
"t": "mc",
"q": "Which notes are in Csus2?",
"o": [
"C D G",
"C F G",
"C E G"
],
"a": 0,
"w": "Sus2 = 1 2 5: C, D and G."
},
{
"t": "mc",
"q": "Cadd9 contains…",
"o": [
"C E G D",
"C E G B",
"C F G D"
],
"a": 0,
"w": "Add9 = 1 3 5 9: the D is the 9th."
},
{
"t": "click",
"q": "Click the 4th of D — the note that makes Dsus4.",
"iv": 5,
"cfg": {
"key": 2
},
"w": "G: the 4th of D. Dsus4 swaps F# for G."
}
],
"drills": [
{
"id": "i5a",
"n": "Dsus2 – D – Dsus4",
"oct": true,
"b": "The moving note on the top string: E, F#, G.",
"notes": [
64,
66,
67
]
},
{
"id": "i5b",
"n": "Cadd9 arpeggio",
"oct": true,
"b": "x32030, low to high.",
"notes": [
48,
52,
55,
62,
64
]
}
]
},
{
"id": "i6",
"styles": ["jazz", "country", "pop"],
"e": "⭕",
"t": "The Circle of Fifths & Key Signatures",
"src": "More Tools · lesson 6",
"pre": "c6",
"rule": "Move up a perfect fifth and you add one sharp; move up a fourth and you add one flat. <span class=\"k\">Sharps: F C G D A E B</span>. <span class=\"k\">Flats: B E A D G C F</span>.",
"why": "A key signature tells you which notes are in the key before you play a note, and neighbouring keys on the circle differ by only one note — which is why chord changes between them sound smooth.",
"pts": [
[
"🔢 Count the sharps",
"G = 1, D = 2, A = 3, E = 4, B = 5, F# = 6, C# = 7."
],
[
"🔢 Count the flats",
"F = 1, Bb = 2, Eb = 3, Ab = 4, Db = 5, Gb = 6, Cb = 7."
],
[
"🧭 Relative minor",
"The relative minor is the 6th degree: C major and A minor, G major and E minor, D major and B minor share a key signature."
]
],
"demo": {
"cfg": {
"key": 7,
"mode": "major",
"labs": "notes"
},
"steps": [
{
"say": "<b>G major</b>: one sharp, F#. A fifth above C.",
"midis": [
43,
45,
47,
48,
50,
52,
54,
55
]
},
{
"say": "<b>D major</b>: two sharps, F# and C#. Another fifth up.",
"midis": [
50,
52,
54,
55,
57,
59,
61,
62
],
"key": 2
},
{
"say": "<b>F major</b>: one flat, Bb. A fourth above C.",
"midis": [
41,
43,
45,
46,
48,
50,
52,
53
],
"key": 5
}
]
},
"quiz": [
{
"t": "mc",
"q": "How many sharps does D major have?",
"o": [
"two",
"one",
"three"
],
"a": 0,
"w": "F# and C#."
},
{
"t": "mc",
"q": "What is the relative minor of G major?",
"o": [
"E minor",
"B minor",
"D minor"
],
"a": 0,
"w": "The 6th degree of G major is E."
},
{
"t": "mc",
"q": "Which key has three flats?",
"o": [
"Eb major",
"Ab major",
"Bb major"
],
"a": 0,
"w": "Eb major: Bb, Eb and Ab."
},
{
"t": "mc",
"q": "Moving up a fifth from C gives…",
"o": [
"G, with one more sharp",
"F, with one more flat",
"D, with two more sharps"
],
"a": 0,
"w": "Up a fifth adds a sharp: C → G."
}
],
"drills": [
{
"id": "i6a",
"n": "G major scale",
"oct": true,
"b": "One sharp: F#.",
"notes": [
43,
45,
47,
48,
50,
52,
54,
55
]
},
{
"id": "i6b",
"n": "D major scale",
"oct": true,
"b": "Two sharps: F# and C#.",
"notes": [
50,
52,
54,
55,
57,
59,
61,
62
]
}
]
}
];
