/* ═════ REFERENCE ═════ */
let REFT='form';
let REFVIEW=S.get('refview','deg');if(['deg','roman','nashville'].indexOf(REFVIEW)<0)REFVIEW='deg';
function refDraw(){const b=$('refbody');
if(REFT==='form'){let rows='',n=0;Object.keys(SETS).forEach(k=>{const s=SETS[k];if(!s.v)return;n++;
const fLab=i=>{const d=degLab(i,k);return REFVIEW==='roman'?degToRoman(d):d};
rows+='<tr data-a="loadset" data-k="'+k+'"><td>'+esc(s.n)+'</td><td style="font-family:var(--m)">'+s.v.map(i=>fLab(i)).join(' ')+'</td><td style="color:var(--mut);font-weight:600">'+s.v.map(i=>spellIn(st.key+i,st.key,k)).join(' ')+'</td><td style="color:var(--mut);font-weight:600">'+esc(s.g)+'</td></tr>'});
b.innerHTML='<p class="sub" style="line-height:1.55">'+n+' distinct sets (plus free play), computed in the current root <b style="color:var(--br)">'+KEYS[st.key]+'</b>. Degrees are spelled for the set — b5 in Locrian, 6 in diminished W-H, #5 in whole tone. Tap a row to load it.</p><table class="tbl"><thead><tr><th>Set</th><th>Formula</th><th>Notes in '+KEYS[st.key]+'</th><th>Family</th></tr></thead><tbody>'+rows+'</tbody></table>'}
else if(REFT==='sub'){const rows=[['Cmaj7','Em7 (E G B D)','Cmaj9','adds D = 9'],['Cmaj7','Gmaj7 (G B D F#)','Cmaj9#11','adds 9 and #11'],
['Cmaj7','Am7 (A C E G)','Cmaj13','adds A = 13'],['Cmaj7','E major (E G# B)','Cmaj7#5','Lydian augmented'],
['Dm7','Fmaj7 (F A C E)','Dm9','adds E = 9'],['Dm7','Am7 (A C E G)','Dm11','adds 9 and 11'],
['G7','Bm7b5 (B D F A)','G9','adds A = 9 only'],['G7','Dm7 (D F A C)','G11','adds 9 and 11'],
['G7','Fmaj7 (F A C E)','G13','adds 9, 11, 13'],['D7 static','A melodic minor','D lydian b7','5th above','G major'],
['G7alt','Ab melodic minor','G altered','half step above'],['A7b9','Bb diminished','A7b9 #9 #11','half step above','D minor'],
['E7 → Am','A harmonic minor from E','E phrygian dominant','also the surf scale','A minor']];
function refChordLab(c,key){key=key||'C major';if(REFVIEW==='deg')return c;if(REFVIEW==='roman')return toRoman(c,key);if(REFVIEW==='nashville')return toNashville(c,key);return c}
b.innerHTML='<p class="sub" style="line-height:1.55">Play a shape you already know <b>on top of</b> the chord you hear. The last column shows exactly what gets added, so you can verify the arithmetic.'+(REFVIEW!=='deg'?' <b style="color:var(--br)">Showing '+esc(REFVIEW)+'.</b>':'')+'</p><table class="tbl plain"><thead><tr><th>Chord you hear</th><th>Play this</th><th>Result</th><th>Adds</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(refChordLab(r[0],r[4]))+'</td><td style="font-weight:600">'+esc(refChordLab(r[1],r[4]))+'</td><td style="color:var(--br);font-weight:900">'+esc(refChordLab(r[2],r[4]))+'</td><td style="color:var(--mut);font-weight:600">'+esc(r[3])+'</td></tr>').join('')+'</tbody></table>'}
else{const sy=[['H','Hammer-on — fretting hand sounds a higher note'],['P','Pull-off — lift sideways to sound a lower note'],['SL','Slide — keep pressure and move'],['BU / RB','Bend up / release back down'],['T','Tap — hammer the fret with a pick-hand finger'],['P.M.','Palm mute at the bridge'],['>','Accent — louder or shorter'],['staccato','Short, detached; attack then damp'],['W/B','Whammy / tremolo bar'],['( )','Ghost note, tie, or barely audible'],['8va','One octave higher than written'],['3 / 5 / 6','Triplet / quintuplet / sextuplet'],['D.S. al Coda','Back to the sign, then jump to the coda'],['simile','Keep repeating the same pattern']];
b.innerHTML='<p class="sub" style="line-height:1.55">Both books use the same tab vocabulary. Here it is in one place.</p><div class="syms">'+sy.map(s=>'<div class="sym"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>').join('')+'</div>'}}
$('reftabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;REFT=b.dataset.r;
[...$('reftabs').children].forEach(x=>x.classList.toggle('on',x===b));refDraw()};
const rv=$('refview');if(rv){[...rv.children].forEach(b=>b.classList.toggle('on',b.dataset.v===REFVIEW));
rv.onclick=e=>{const b=e.target.closest('button');if(!b)return;REFVIEW=b.dataset.v;S.set('refview',REFVIEW);
[...rv.children].forEach(x=>x.classList.toggle('on',x===b));refDraw()}}
