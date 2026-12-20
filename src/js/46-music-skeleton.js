/* ── v2.12: harmonic skeleton, 4/4 pulse trainer, keep-moving score ── */
const TABMETA={
 t1:{key:'E',rn:'I5 – ♭III5 – IV5',focus:'One power-chord shape (root on the low E, 5th on the A string), moved along the neck'},
 t2:{key:'E',rn:'I5 (pedal on the open low E)',focus:'Palm muting: pick hand resting on the bridge, even eighth notes'},
 t3:{key:'A minor pentatonic',rn:'scale degrees 1 ♭3 4 5 ♭7',focus:'Box 1: learn the shape up and back down, in order'},
 t4:{key:'A minor pentatonic',rn:'',focus:'Bend a whole step to the target note, then release'},
 t5:{key:'chromatic exercise (no key)',rn:'',focus:'One finger per fret, clean and even at a slow tempo'},
 t6:{key:'A',rn:'',focus:'Slide into the target chord and keep the fretting pressure down'},
 t7:{key:'A dorian',kn:'A minor',prog:['Am7','D'],focus:'The F♯ (major 6th) is what makes it dorian, not plain minor'},
 t8:{key:'E phrygian dominant',rn:'',focus:'The ♭2 (F) against the major 3rd (G♯) is the whole flavour'},
 t9:{key:'A minor',kn:'A minor',prog:['Am'],focus:'Sweep one note per string; let each note ring just long enough to hear it'},
 t10:{key:'D (drop-D tuning)',rn:'I5 – ♭III5 – IV5',focus:'One flat finger across the low strings makes each power chord'},
 t11:{key:'G major',kn:'G major',prog:['G','D','Em','C'],concept:'The “four chords” behind countless pop and rock songs',focus:'Smooth open-chord changes; keep strumming through the switch'},
 t12:{key:'E',rn:'I5 – ♭V5',focus:'The tritone: two roots six semitones apart (E5 to B♭5)'}};
const SONGMETA={
 s1:{concept:'I – IV – V: the three chords behind most rock, blues and country',focus:'Keep strumming through the change. A late finger is fine; a stopped hand is not'},
 s2:{concept:'A minor-key loop: i, VI, III and VII, then a V7 to pull you back home',focus:'The F chord shape; mute the strings you do not need'},
 s3:{concept:'The “four chord” pop pattern: I – V – vi – IV',focus:'Move your fingers together as one shape and look ahead to the next chord'},
 s4:{concept:'The same minor loop, then a iv and a V7 turnaround',focus:'Steady down-strokes; land the B♭ change on beat 1'}};
function skelHtml(o){const a=[];if(o.key)a.push('<b>Key</b> '+esc(o.key));if(o.rn)a.push('<b>Numerals</b> '+esc(o.rn));if(o.concept)a.push('<b>Idea</b> '+esc(o.concept));if(o.focus)a.push('<b>Focus</b> '+esc(o.focus));return a.join(' · ')}
function skelEl(id,after){let e=$(id);if(!e){const a=$(after);if(!a)return null;e=document.createElement('div');e.id=id;e.className='skel';a.insertAdjacentElement(after==='sgChart'?'beforebegin':'afterend',e)}return e}
function tabSkelDraw(t){const e=skelEl('tabSkel','tabDesc');if(!e)return;const m=t&&t.skel?t.skel:(t&&!t.custom?TABMETA[t.id]:null);
 if(!m){e.hidden=true;e.innerHTML='';return}
 const o=Object.assign({},m);if(m.prog&&m.kn)o.rn=m.prog.map(c=>toRoman(c,m.kn)).join(' – ');
 e.hidden=false;e.innerHTML=skelHtml(o);try{tabFloatRefresh()}catch(e){}}
function sgSkelDraw(){const e=skelEl('sgSkel','sgChart');if(!e||!SG.song)return;const s=SG.song,m=s.meta||SONGMETA[s.id]||{};
 e.innerHTML=skelHtml({key:s.key,rn:s.ladder?toRoman(s.prog[0].c,s.key)+' ⇄ '+toRoman(s.prog[1].c,s.key)+' (alternating)':s.prog.map(p=>toRoman(p.c,s.key)).join(' – '),concept:m.concept,focus:m.focus})}

