(function(){'use strict';
const $=i=>document.getElementById(i);
const SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const KEYS=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],FLATK=new Set([1,3,5,8,10]);
const spell=(p,k)=>(FLATK.has(k)?FL:SH)[((p%12)+12)%12];
const LET=['C','D','E','F','G','A','B'],NATP=[0,2,4,5,7,9,11];
function spellIn(p,k,m){p=((p%12)+12)%12;if(!m||m==='free'||!SETS[m])return spell(p,k);
const lab=degLab((p-k+12)%12,m),x=/^([#b]*)(\d)$/.exec(lab);if(!x)return spell(p,k);
const li=(LET.indexOf(KEYS[k][0])+(+x[2]-1))%7;let d=((p-NATP[li])%12+12)%12;if(d>6)d-=12;
return LET[li]+(d<0?'b'.repeat(-d):'#'.repeat(d))}
const mname=m=>SH[((m%12)+12)%12]+(Math.floor(m/12)-1);
const hz=m=>440*Math.pow(2,(m-69)/12);
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;');
const today=()=>new Date().toLocaleDateString('en-CA'),yday=()=>new Date(Date.now()-864e5).toLocaleDateString('en-CA');
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* daily XP caps per repeatable source: stops grinding the same activity for unlimited XP */
const XPCAP={hw:60,rc:120,plan:15,rep:20,gym:60,ear:40,boss:100,daily:10,pulse:10,sgm:30};
function earn(src,n){const d=today();let L=null;try{L=JSON.parse(localStorage.getItem('guitared_xpday')||localStorage.getItem('rgs_xpday'))}catch(e){}
if(!L||L.d!==d)L={d:d};const got=L[src]||0,pay=Math.max(0,Math.min(n,(XPCAP[src]||1e9)-got));
L[src]=got+pay;try{localStorage.setItem('guitared_xpday',JSON.stringify(L))}catch(e){saveWarn()}P.xp+=pay;return pay}
let saveWarned=false;
function saveWarn(){if(saveWarned)return;saveWarned=true;try{if(typeof document==='undefined'||!document.body)return;var b=document.createElement('div');b.id='saveWarnBanner';b.setAttribute('role','alert');b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:465;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;background:var(--sf);border-top:2px solid var(--warn);color:var(--ink);font-size:13px;font-weight:700;box-shadow:0 -4px 16px var(--sh)';b.innerHTML='<span style="flex:1;min-width:200px">⚠️ This browser is not saving progress (private mode, full storage or blocked storage). Export your progress now so you do not lose it.</span><button type="button" class="btn s" id="saveWarnExport" style="background:var(--warn);color:var(--bink);border-color:transparent">⬇ Export progress</button><button type="button" class="tx" id="saveWarnClose" aria-label="Dismiss warning" style="font-size:18px;line-height:1">×</button>';document.body.appendChild(b);var x=b.querySelector('#saveWarnExport');if(x)x.onclick=()=>{try{progExport()}catch(e){}};var c=b.querySelector('#saveWarnClose');if(c)c.onclick=()=>b.remove()}catch(e){}}
const S={get(k,d){try{let v=localStorage.getItem('guitared_'+k);if(v==null)v=localStorage.getItem('rgs_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('guitared_'+k,JSON.stringify(v));return true}catch(e){saveWarn();return false}}};
const ar=k=>{const v=S.get(k,[]);return Array.isArray(v)?v:[]};
/* ── Nashville / Roman numeral helpers ── */
const NOTEIDX={'C':0,'C#':1,'Db':1,'C##':2,'Cbb':10,'D':2,'D#':3,'Eb':3,'D##':4,'Dbb':0,'E':4,'E#':5,'Fb':4,'E##':6,'Ebb':2,'F':5,'F#':6,'Gb':6,'F##':7,'Fbb':3,'G':7,'G#':8,'Ab':8,'G##':9,'Gbb':5,'A':9,'A#':10,'Bb':10,'A##':11,'Abb':7,'B':11,'B#':0,'Cb':11,'B##':1,'Bbb':9};
function noteIdx(s){const m=String(s||'').match(/^([A-G])([#b]{0,2})/);if(!m)return -1;return NOTEIDX[m[1]+m[2]]!==undefined?NOTEIDX[m[1]+m[2]]:-1}
function keyRootIdx(k){return noteIdx(String(k||'').trim())}
function keyIsMinor(k){return /minor/i.test(String(k||''))}
function scaleIvs(minor){return minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]}
function ivToDeg(iv,minor){const ivs=scaleIvs(minor);let best=0,bestD=99;for(let i=0;i<ivs.length;i++){const d=Math.abs(ivs[i]-iv);if(d<bestD){bestD=d;best=i}}let acc='';const diff=iv-ivs[best];if(diff===1)acc='#';else if(diff===-1)acc='b';else if(diff===2)acc='##';else if(diff===-2)acc='bb';return{num:best+1,acc}}
function chordRoot(c){const m=String(c||'').match(/^[A-G][#b]{0,2}/);return m?m[0]:''}
function chordSuffix(c){const r=chordRoot(c);return r?String(c).slice(r.length):String(c||'')}
const ROMAN=['I','II','III','IV','V','VI','VII'];
function toNashville(chord,key){const ri=noteIdx(chordRoot(chord));const ki=keyRootIdx(key);if(ri<0||ki<0)return chord;const iv=(ri-ki+12)%12;const{num,acc}=ivToDeg(iv,keyIsMinor(key));const suf=chordSuffix(chord);return acc+num+(suf?' '+suf:'')}
function toRoman(chord,key){const ri=noteIdx(chordRoot(chord));const ki=keyRootIdx(key);if(ri<0||ki<0)return chord;const iv=(ri-ki+12)%12;const{num,acc}=ivToDeg(iv,keyIsMinor(key));const suf=chordSuffix(chord);const isMin=/^m(?!aj)/.test(suf)||/dim|°/.test(suf);let roman=ROMAN[num-1];if(isMin)roman=roman.toLowerCase();let out=acc+roman;let s=suf;if(isMin&&/^m/.test(s))s=s.replace(/^m/,'');if(s)out+=s;return out}
function degToRoman(tok){const m=String(tok).match(/^(bb|##|b|#)?(\d+)(.*)$/);if(!m)return tok;const acc=m[1]||'',n=+m[2],rest=m[3]||'';if(n<1||n>7)return tok;let r=ROMAN[n-1];return acc+r+rest}
const SETS={
major:{n:'Major (Ionian)',g:'Parent scales',v:[0,2,4,5,7,9,11]},
dorian:{n:'Dorian',g:'Modes',v:[0,2,3,5,7,9,10]},
phrygian:{n:'Phrygian',g:'Modes',v:[0,1,3,5,7,8,10]},
lydian:{n:'Lydian',g:'Modes',v:[0,2,4,6,7,9,11]},
mixo:{n:'Mixolydian',g:'Modes',v:[0,2,4,5,7,9,10]},
aeolian:{n:'Aeolian (natural minor)',g:'Modes',v:[0,2,3,5,7,8,10]},
locrian:{n:'Locrian',g:'Modes',v:[0,1,3,5,6,8,10],d:{6:'b5'}},
pentMaj:{n:'Major pentatonic',g:'Pentatonic',v:[0,2,4,7,9]},
pentMin:{n:'Minor pentatonic',g:'Pentatonic',v:[0,3,5,7,10]},
power:{n:'Power chord (1-5)',g:'Punk fragments',v:[0,7]},
fourths:{n:'Fourths (1-4)',g:'Punk fragments',v:[0,5]},
triMaj:{n:'Major triad 1-3-5',g:'Triads & arpeggios',v:[0,4,7]},
triMin:{n:'Minor triad 1-b3-5',g:'Triads & arpeggios',v:[0,3,7]},
maj7:{n:'maj7 arpeggio',g:'Triads & arpeggios',v:[0,4,7,11]},
m7:{n:'m7 arpeggio',g:'Triads & arpeggios',v:[0,3,7,10]},
dom7:{n:'dom7 arpeggio',g:'Triads & arpeggios',v:[0,4,7,10]},
m7b5:{n:'m7b5 arpeggio',g:'Triads & arpeggios',v:[0,3,6,10],d:{6:'b5'}},
harmMin:{n:'Harmonic minor',g:'Minor colours',v:[0,2,3,5,7,8,11]},
phrygDom:{n:'Phrygian dominant (Spanish / surf)',g:'Minor colours',v:[0,1,4,5,7,8,10]},
melMin:{n:'Melodic minor',g:'Minor colours',v:[0,2,3,5,7,9,11]},
lydDom:{n:'Lydian b7',g:'Minor colours',v:[0,2,4,6,7,9,10]},
altered:{n:'Altered (Super Locrian)',g:'Minor colours',v:[0,1,3,4,6,8,10],d:{3:'b3',4:'3',6:'b5',8:'#5'}},
whole:{n:'Whole tone',g:'Exotic',v:[0,2,4,6,8,10],d:{8:'#5'}},
dimWH:{n:'Diminished W-H',g:'Exotic',v:[0,2,3,5,6,8,9,11],d:{6:'b5',9:'6'}},
dimHW:{n:'Half-whole (dominant b9)',g:'Exotic',v:[0,1,3,4,6,7,9,10],d:{3:'#2'}},
free:{n:'Free play — all 12',g:'Explore',v:null}
};
const NSETS=Object.keys(SETS).filter(k=>SETS[k].v).length;
const DEG={0:'1',1:'b2',2:'2',3:'b3',4:'3',5:'4',6:'#4',7:'5',8:'b6',9:'6',10:'b7',11:'7'};
function degLab(iv,m){if(iv===12)return'8';const s=SETS[m];return(s&&s.d&&s.d[iv]!==undefined)?s.d[iv]:(DEG[iv]||'—')}
const TUNE={
std:{n:'Standard',v:[40,45,50,55,59,64],d:'E A D G B E — home base. Strings are 4ths apart except G→B, which is a 3rd.'},
dropd:{n:'Drop D',v:[38,45,50,55,59,64],d:'6th string E→D. Bottom three become D-A-D: one flat finger = a power chord.'},
half:{n:'Half step down',v:[39,44,49,54,58,63],d:'Eb standard. Add 1 fret to sound like standard tuning.'},
full:{n:'Full step down',v:[38,43,48,53,57,62],d:'D standard. Shapes identical; add 2 frets to match a standard-tuned player.'},
openg:{n:'Open G',v:[38,43,50,55,59,62],d:'D G D G B D — strum open for a G chord. Slide-friendly.'},
dadgad:{n:'DADGAD',v:[38,45,50,55,57,62],d:'D A D G A D — drone tuning. Fourths and suspended colours for free.'},
opend:{n:'Open D',v:[38,45,50,54,57,62],d:'D A D F# A D — strings 6, 2 and 1 down a whole step. Open strings = D major; one flat finger = a chord.'}
};
const DEF={key:0,mode:'major',labs:'notes',frets:15,lefty:false,inlays:true,tone:'ac',vol:.8,tune:'std'};
let st=Object.assign({},DEF,S.get('neck',{}));
if(st.mode==='phrygMaj')st.mode='phrygDom';
if(!SETS[st.mode])st.mode='major';if(!TUNE[st.tune])st.tune='std';
if(['ac','el','hi','sf','britishCrunch','tightRhythm','scoopedThrash','leadBoost','subDrop','extremeDistortion','tubeCrunch','chorus80s','fuzzDoom','shimmer12','arcadeLead'].indexOf(st.tone)<0)st.tone='ac';
if(['notes','deg','off'].indexOf(st.labs)<0)st.labs='notes';
st.key=cl(Math.round(+st.key)||0,0,11);st.frets=cl(Math.round(+st.frets)||15,12,24);
st.vol=Number.isFinite(+st.vol)?cl(+st.vol,0,1):.8;st.lefty=!!st.lefty;st.inlays=!!st.inlays;
let P=Object.assign({xp:0,best:0,hwbest:0,streak:0,last:'',done:''},S.get('prof',{}));
['xp','best','hwbest','streak'].forEach(k=>P[k]=Math.max(0,Math.round(+P[k])||0));
if(typeof P.last!=='string')P.last='';if(typeof P.done!=='string')P.done='';
let sound=S.get('sound',true)!==false;
const TONE_NAMES={tubeCrunch:'Tube Crunch',chorus80s:'80s Chorus',fuzzDoom:'Fuzz Doom',shimmer12:'12-String Shimmer',arcadeLead:'Arcade Lead'};
const THEME_NAMES={sunburst:'Vintage Sunburst',neon:'Neon Arcade',crimson:'Tube Amp Crimson',violet:'Dark Mystery Violet',gold:'Overdrive Gold'};
function unlockedTones(){try{const a=S.get('unlockedTones',[]);return Array.isArray(a)?a.filter(x=>Object.prototype.hasOwnProperty.call(TONE_NAMES,x)):[]}catch(e){return[]}}
function unlockedThemes(){try{const a=S.get('unlockedThemes',[]);return Array.isArray(a)?a.filter(x=>Object.prototype.hasOwnProperty.call(THEME_NAMES,x)):[]}catch(e){return[]}}
function isToneUnlocked(id){return unlockedTones().indexOf(id)>=0}
function isThemeUnlocked(id){return unlockedThemes().indexOf(id)>=0}
function unlockTone(id){const a=unlockedTones();if(a.indexOf(id)<0){a.push(id);S.set('unlockedTones',a);syncToneSelector();toast('🎸 Unlocked synth tone: '+(TONE_NAMES[id]||id),'ok')}}
function unlockTheme(id){const a=unlockedThemes();if(a.indexOf(id)<0){a.push(id);S.set('unlockedThemes',a);syncThemeSwitcher();toast('🎨 Unlocked UI theme: '+(THEME_NAMES[id]||id),'ok')}}
function syncToneSelector(){const sel=$('tone');if(!sel)return;const lockN={'tubeCrunch':1,'chorus80s':2,'fuzzDoom':3,'shimmer12':4,'arcadeLead':5};Object.keys(TONE_NAMES).forEach(id=>{const unlocked=isToneUnlocked(id),txt=unlocked?TONE_NAMES[id]:'🔒 '+TONE_NAMES[id]+' (Beat Boss '+lockN[id]+' with 2+ guitars)';[sel,$('ampTone')].forEach(s=>{if(!s)return;const opt=s.querySelector('option[value="'+id+'"]');if(!opt)return;opt.disabled=!unlocked;opt.textContent=txt})});if(!isToneUnlocked(st.tone)&&TONE_NAMES[st.tone]){st.tone='ac';saveNeck();sel.value='ac'}const at=$('ampTone');if(at&&TONE_NAMES[at.value]&&!isToneUnlocked(at.value)){at.value='ac';if(typeof ampSyncTone==='function')ampSyncTone('ac')}}
function applyUITheme(id){id=Object.prototype.hasOwnProperty.call(THEME_NAMES,id)?id:'default';S.set('uiTheme',id);document.body.classList.remove('ui-theme-sunburst','ui-theme-neon','ui-theme-crimson','ui-theme-violet','ui-theme-gold');if(id!=='default')document.body.classList.add('ui-theme-'+id);const sel=$('themeSwitcher');if(sel)sel.value=id;try{tabFloatRefresh()}catch(e){}}
function syncThemeSwitcher(){const sel=$('themeSwitcher');if(!sel)return;const cur=sel.value||S.get('uiTheme','default');sel.innerHTML='<option value="default">🎨 Default</option>'+unlockedThemes().map(id=>'<option value="'+id+'">🎨 '+(THEME_NAMES[id]||id)+'</option>').join('');sel.value=isThemeUnlocked(cur)||cur==='default'?cur:'default';applyUITheme(sel.value)}
function syncUnlocks(){safe(syncToneSelector,'tone selector');safe(syncThemeSwitcher,'theme switcher')}
const saveNeck=()=>S.set('neck',{key:st.key,mode:st.mode,labs:st.labs,frets:st.frets,lefty:st.lefty,inlays:st.inlays,tone:st.tone,vol:st.vol,tune:st.tune});
const saveP=()=>S.set('prof',P);
function toast(m,t){const b=$('toasts'),e=document.createElement('div');e.className='toast'+(t?' '+t:'');e.textContent=m;b.appendChild(e);while(b.children.length>4)b.firstChild.remove();setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),320)},3100)}
function conf(h,hue){if(!h)return;for(let i=0;i<34;i++){const e=document.createElement('i');e.style.setProperty('--dx',(Math.random()*300-150)+'px');e.style.setProperty('--dy',(-(Math.random()*210+30))+'px');e.style.setProperty('--rot',(Math.random()*700-350)+'deg');e.style.setProperty('--h',hue==null?Math.floor(Math.random()*360):(hue+Math.floor(Math.random()*20-10)));h.appendChild(e);setTimeout(()=>e.remove(),1100)}}
function pulse(s){const e=document.querySelector(s);if(!e)return;e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse');setTimeout(()=>e.classList.remove('pulse'),1800)}
function pop(e){if(!e)return;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
