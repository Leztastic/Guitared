const ADV=[
{
"id": "a1",
"styles": ["jazz", "metal", "funk"],
"e": "🌀",
"t": "The Altered Scale over Dominant 7ths",
"src": "Advanced · lesson 1",
"pre": "r5",
"rule": "Over a dominant 7 chord that resolves, play the <span class=\"k\">altered scale (1 b2 #2 3 b5 #5 b7)</span> — the 7th mode of melodic minor. Shortcut: melodic minor a half step above the chord root.",
"why": "Altered tones (b9, #9, b5, #5) pile on tension, and that tension resolves strongly to the I chord. Use them only where a V7 is resolving; over a static dominant they just sound wrong.",
"pts": [
[
"🎹 The shortcut",
"G7 resolving to C: play Ab melodic minor, which contains exactly the notes of G altered."
],
[
"🧲 Tension and release",
"End your phrase on a note of the target chord — its 3rd or root — so the tension lands."
],
[
"👂 Compare with mixolydian",
"Mixolydian is the plain dominant sound; altered swaps A, C, D and E for Ab, Bb, Db and Eb."
]
],
"demo": {
"cfg": {
"key": 7,
"mode": "altered",
"labs": "degrees"
},
"steps": [
{
"say": "<b>G altered</b>: G Ab Bb B Db Eb F — 1 b2 #2 3 b5 #5 b7.",
"midis": [
55,
56,
58,
59,
61,
63,
65,
67
]
},
{
"say": "<b>Ab melodic minor</b> contains the very same notes, starting from Ab. Half step above G.",
"midis": [
56,
58,
59,
61,
63,
65,
67,
68
],
"key": 8,
"mode": "melMin",
"labs": "notes"
}
]
},
"quiz": [
{
"t": "mc",
"q": "The altered scale is the ___ mode of melodic minor.",
"o": [
"7th",
"1st",
"5th"
],
"a": 0,
"w": "Starting on the 7th degree of melodic minor gives the altered scale."
},
{
"t": "mc",
"q": "Which melodic minor gives G altered?",
"o": [
"Ab melodic minor",
"G melodic minor",
"F melodic minor"
],
"a": 0,
"w": "Half step above the dominant root."
},
{
"t": "mc",
"q": "The altered scale works best over…",
"o": [
"a dominant 7 chord resolving to the I chord",
"a major 7 chord",
"any chord at all"
],
"a": 0,
"w": "Its tension needs somewhere to resolve."
},
{
"t": "ear",
"q": "🎧 Over G7 — which scale is this?",
"play": 7,
"set": "altered",
"o": [
"altered — tense (b2, #2, b5, #5)",
"mixolydian — plain dominant"
],
"a": 0,
"w": "You heard Ab, Bb, Db and Eb instead of A, C, D and E."
}
],
"drills": [
{
"id": "a1a",
"n": "G altered scale",
"oct": true,
"b": "Up one octave from G: G Ab Bb B Db Eb F G.",
"notes": [
55,
56,
58,
59,
61,
63,
65,
67
]
}
]
},
{
"id": "a2",
"styles": ["metal", "rock", "jazz"],
"e": "🧹",
"t": "Sweep & Economy Picking",
"src": "Advanced · lesson 2",
"pre": "r4",
"rule": "Sweep picking plays <span class=\"k\">one pick stroke across several strings</span>: downstrokes while ascending to thinner strings, upstrokes while descending.",
"why": "An arpeggio has one note per string, so a single sweeping stroke is more efficient than alternate picking. The catch is the fretting hand: it must release each note the instant the pick moves on, or the notes smear into a chord.",
"pts": [
[
"🧘 Fretting hand first",
"Fret the note, then lift as the pick leaves the string. Staccato first, speed later."
],
[
"🐢 Start small",
"Three strings at 60 BPM. Add strings only when the three-string shape is clean."
],
[
"🔀 Economy picking",
"Economy picking sweeps whenever the next string lies in the direction your pick is already travelling."
]
],
"demo": {
"cfg": {
"key": 9,
"mode": "triMin",
"labs": "notes"
},
"steps": [
{
"say": "<b>Three-string Am sweep</b>: C E A going up, then back down. One stroke per direction.",
"midis": [
60,
64,
69,
64,
60
]
},
{
"say": "<b>Six-string Am arpeggio</b>: A E A C E A with a single downstroke sweeping across the strings.",
"midis": [
45,
52,
57,
60,
64,
69
]
}
]
},
"quiz": [
{
"t": "mc",
"q": "Sweep picking uses…",
"o": [
"one pick stroke across several strings",
"strict alternate picking",
"tapping only"
],
"a": 0,
"w": "The pick travels through consecutive strings in one motion."
},
{
"t": "mc",
"q": "Ascending to thinner strings, a sweep uses…",
"o": [
"downstrokes",
"upstrokes",
"alternating strokes"
],
"a": 0,
"w": "Downstrokes travel toward the thinner strings."
},
{
"t": "mc",
"q": "The key fretting-hand skill in sweeping is…",
"o": [
"releasing each note immediately",
"holding all fingers down",
"using only one finger"
],
"a": 0,
"w": "If the notes ring together you hear a chord, not an arpeggio."
},
{
"t": "click",
"q": "Click the 3rd of A minor.",
"iv": 3,
"cfg": {
"key": 9
},
"w": "C: three semitones above A."
}
],
"drills": [
{
"id": "a2a",
"n": "Am sweep, 3 strings",
"oct": true,
"b": "C E A, then back down.",
"notes": [
60,
64,
69,
64,
60
]
},
{
"id": "a2b",
"n": "Am arpeggio, 6 strings",
"oct": true,
"b": "A E A C E A — one smooth sweep.",
"notes": [
45,
52,
57,
60,
64,
69
]
}
]
},
{
"id": "a3",
"styles": ["jazz", "blues", "funk"],
"e": "🔗",
"t": "Voice Leading & Guide Tones",
"src": "Advanced · lesson 3",
"gym": "prg",
"pre": "c5",
"chords": ["Dm7", "G7", "Cmaj7"],
"rule": "The <span class=\"k\">3rd and 7th</span> define a chord. Connect them smoothly: in a ii–V–I, the 7th of one chord falls a half step to the 3rd of the next.",
"why": "Following guide tones makes lines sound intentional, because each chord change is a half step or no movement at all. It is the quickest way to make improvised lines outline the harmony.",
"pts": [
[
"🎯 ii–V–I in C",
"Dm7 – G7 – Cmaj7. Dm7 has F and C as its 3rd and 7th; G7 has B and F; Cmaj7 has E and B."
],
[
"⬇️ Half-step resolutions",
"C (7th of Dm7) falls to B (3rd of G7); F (7th of G7) falls to E (3rd of Cmaj7)."
],
[
"🔁 Common tones",
"F stays as the 3rd of Dm7 and the 7th of G7; B stays as the 3rd of G7 and the 7th of Cmaj7."
]
],
"demo": {
"cfg": {
"key": 0,
"mode": "major",
"labs": "notes"
},
"steps": [
{
"say": "The 7th of Dm7 is <b>C</b>; it falls a half step to <b>B</b>, the 3rd of G7.",
"midis": [
72,
71
]
},
{
"say": "The 7th of G7 is <b>F</b>; it falls a half step to <b>E</b>, the 3rd of Cmaj7.",
"midis": [
65,
64
]
},
{
"say": "<b>Guide-tone line 1</b>: F – F – E (3rd of Dm7, 7th of G7, 3rd of Cmaj7).",
"midis": [
65,
65,
64
]
},
{
"say": "<b>Guide-tone line 2</b>: C – B – B (7th of Dm7, 3rd of G7, 7th of Cmaj7).",
"midis": [
72,
71,
71
]
}
]
},
"quiz": [
{
"t": "mc",
"q": "Which two chord tones define a chord’s quality?",
"o": [
"3rd and 7th",
"root and 5th",
"9th and 13th"
],
"a": 0,
"w": "The 3rd gives major or minor; the 7th gives the type of seventh."
},
{
"t": "mc",
"q": "In ii–V–I in C, the 7th of Dm7 (C) moves to…",
"o": [
"B, the 3rd of G7",
"D, the root of Dm7",
"G, the root of G7"
],
"a": 0,
"w": "A half-step fall: C to B."
},
{
"t": "mc",
"q": "The 7th of G7 (F) resolves to…",
"o": [
"E, the 3rd of Cmaj7",
"C, the root of Cmaj7",
"G, the 5th of Cmaj7"
],
"a": 0,
"w": "Another half-step fall: F to E."
},
{
"t": "click",
"q": "Click the 7th of G7.",
"iv": 10,
"cfg": {
"key": 7
},
"w": "F: the b7 of G7. It falls to E."
}
],
"drills": [
{
"id": "a3a",
"n": "Two resolutions",
"oct": true,
"b": "F falls to E, then C falls to B.",
"notes": [
65,
64,
72,
71
]
}
]
},
