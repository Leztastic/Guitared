/* ═════ v2.13.5: chord sheet reader — parse, render, transpose, save ═════ */
const CS_SHARP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const CS_FLAT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const CS_PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const CS_TIMES={'4/4':4,'3/4':3,'6/8':6};
const CS_CHORD_RE=/^[A-G][#b]?(?:maj|min|m|M|dim|aug|sus|add|no|°|ø)?(?:[0-9]+)?(?:sus[0-9]+|add[0-9]+|maj[0-9]+|dim|aug)?(?:[#b][0-9]+)*(?:\([^() ]{1,12}\))?(?:[/][A-G][#b]?|[/][0-9]+)?$/;
const CS_LOOSE_RE=/^[A-G][A-Za-z0-9#b()+°ø./-]{0,13}$/;
function csIsChordTok(t){return /^N[.]?C[.]?$/i.test(t)||CS_CHORD_RE.test(t)}
function csLooksChord(t){return csIsChordTok(t)||CS_LOOSE_RE.test(t)}
function csRootPc(r){const m=/^([A-G])([#b]?)$/.exec(r);if(!m)return null;return ((CS_PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0))%12+12)%12}
function csSplitChord(tok){
 if(typeof tok!=='string')return null;
 const s=tok.trim();
 if(/^N[.]?C[.]?$/i.test(s))return {nc:true,root:'',suffix:'',bass:''};
 if(!CS_CHORD_RE.test(s))return null;
 const m=/^([A-G][#b]?)(.*?)(?:[/]([A-G][#b]?))?$/.exec(s);
 if(!m)return null;
 return {nc:false,root:m[1],suffix:m[2]||'',bass:m[3]||''};
}
function csTransposeChord(tok,shift,style){
 if(!shift)return String(tok);
 const p=csSplitChord(tok);if(!p||p.nc)return String(tok);
 const names=style==='flat'?CS_FLAT:CS_SHARP;
 const rp=csRootPc(p.root);let out=names[((rp+shift)%12+12)%12]+p.suffix;
 if(p.bass){const bp=csRootPc(p.bass);out+='/'+names[((bp+shift)%12+12)%12]}
 return out;
}
function csChordLineTokens(line){
 const toks=[];const re=/[^ ]+/g;let m;
 while((m=re.exec(line))){
  let raw=m[0],tok=raw;
  while(tok[0]==='|')tok=tok.slice(1);
  while(tok[tok.length-1]==='|')tok=tok.slice(0,-1);
  if(!tok)continue;
  if(/^(?:x[0-9]+|[0-9]+x|%|-+|\*+)$/i.test(tok))continue;
  toks.push({tok:tok,pos:m.index,ok:csIsChordTok(tok)});
 }
 return toks;
}
function csChordLineInfo(line){
 const toks=csChordLineTokens(line);if(!toks.length)return null;
 const strict=toks.filter(t=>t.ok).length;
 if(strict===toks.length)return toks;
 if(strict>0&&toks.every(t=>csLooksChord(t.tok)))return toks;
 return null;
}
const CS_SECTION_RE=/^(intro|verse|pre[- ]?chorus|chorus|bridge|outro|interlude|solo|break|tag|ending|refrain)(?:[ ]+[0-9]+)?$/i;
function csSectionLabel(line){
 const t=line.trim();if(!t)return null;
 if(t[0]==='['&&t[t.length-1]===']'){
  const inner=t.slice(1,-1).trim();
  if(inner&&inner.length<=60&&inner.indexOf('[')<0&&inner.indexOf(']')<0&&!csIsChordTok(inner))return inner;
  return null;
 }
 const noColon=t.replace(/:$/,'').trim();
 if(CS_SECTION_RE.test(noColon))return noColon;
 return null;
}
function csInlineLine(line){
 if(typeof line!=='string'||line.indexOf('[')<0||line.indexOf(']')<0)return null;
 const toks=[];let out='',i=0,found=0;
 while(i<line.length){
  if(line[i]==='['){
   const j=line.indexOf(']',i+1);
   if(j>i+1){
    const inner=line.slice(i+1,j).trim();
    if(inner&&inner.length<=24&&inner.indexOf('[')<0&&csIsChordTok(inner)){
     toks.push({tok:inner,pos:out.length,ok:true});
     found++;i=j+1;continue;
    }
   }
  }
  out+=line[i];i++;
 }
 if(!found)return null;
 return {tokens:toks,lyric:out};
}
function csPrefixedSection(line){
 const t=line.trim();const ci=t.indexOf(':');if(ci<=0)return null;
 const left=t.slice(0,ci).trim();if(!CS_SECTION_RE.test(left))return null;
 const right=t.slice(ci+1).trim();if(!right)return null;
 const toks=csChordLineInfo(right);if(!toks)return null;
 return {label:left,tokens:toks};
}
function csMetaLine(line){
 const t=line.trim();if(!t)return null;
 let m=null;
 if((m=/^(title|song|t[ií]tulo|artist|band|capo|tuning|key|tempo|bpm|time signature|time sig|timesig|time|meter)[ ]*[:=-][ ]*(.*)$/i.exec(t))){
  const lab=m[1].toLowerCase(),v=m[2].trim();
  if(lab==='title'||lab==='song'||lab==='título'||lab==='titulo')return {k:'title',v:v};
  if(lab==='artist'||lab==='band')return {k:'artist',v:v};
  if(lab==='capo')return {k:'capo',v:v};
  if(lab==='tuning')return {k:'tuning',v:v};
  if(lab==='key')return {k:'key',v:v};
  if(lab==='tempo'||lab==='bpm')return {k:'tempo',v:v};
  if(lab==='time signature'||lab==='time sig'||lab==='timesig'||lab==='time'||lab==='meter')return {k:'time',v:v};
 }
 if((m=/^capo[ ]+(.+)$/i.exec(t)))return {k:'capo',v:m[1].trim()};
 if(/^[A-Za-z][A-Za-z /_-]{1,24}[ ]*:/.test(t))return {k:'other',v:''};
 return null;
}
function csKeyInfo(k){
 if(!k)return null;
 const m=/^([A-Ga-g])([#b]?)(.*)$/.exec(String(k).trim());if(!m)return null;
 const root=m[1].toUpperCase()+m[2],rest=(m[3]||'').trim();
 const minor=/^m(?!aj)/i.test(rest)||/^min/i.test(rest);
 const major=/^maj/i.test(rest)||/^major/i.test(rest);
 return {root:root,minor:minor,major:major};
}
function csCapoNum(c){if(!c)return null;const m=/([0-9]+)/.exec(String(c));return m?Math.max(0,Math.min(12,+m[1])):null}
function csTimeSig(v){
 const s=String(v==null?'':v).trim();
 if(!s||s.indexOf('/')<0)return '';
 const parts=s.split('/');
 if(parts.length!==2)return '';
 const a=parts[0].trim(),b=parts[1].trim();
 if(!/^[0-9]{1,2}$/.test(a)||!/^[0-9]{1,2}$/.test(b))return '';
 const k=(+a)+'/'+(+b);
 return CS_TIMES[k]?k:'';
}
function csBeatCount(t){return CS_TIMES[t]||4}

function csWordSpans(s){const out=[];const re=/[^ ]+/g;let m;while((m=re.exec(s)))out.push({start:m.index,text:m[0]});return out}
function csBuildWords(tokens,lyricLine){
 const lyr=String(lyricLine||'').trimEnd();
 const spans=csWordSpans(lyr);
 if(!spans.length)return [];
 const placements=[];
 tokens.forEach(t=>{
  let p=Math.max(0,Math.min(lyr.length,t.pos));
  if(p>=lyr.length)p=spans[spans.length-1].start;
  else if(lyr[p]===' '){
   let q=p;while(q<lyr.length&&lyr[q]===' ')q++;
   if(q<lyr.length)p=q;
   else{
    let r=p;while(r>0&&lyr[r-1]===' ')r--;
    while(r>0&&lyr[r-1]!==' ')r--;
    p=r;
   }
  }
  placements.push({p:p,tok:t.tok,ok:t.ok});
 });
 const by=new Map();
 placements.forEach(x=>{const a=by.get(x.p)||[];a.push(x);by.set(x.p,a)});
 const words=[];
 spans.forEach((w,wi)=>{
  const wEnd=w.start+w.text.length;
  const nextStart=wi+1<spans.length?spans[wi+1].start:lyr.length;
  const after=lyr.slice(wEnd,nextStart);
  const starts=[];by.forEach((v,k)=>{if(k>=w.start&&k<wEnd)starts.push(k)});starts.sort((a,b)=>a-b);
  const parts=[];
  if(!starts.length)parts.push({text:w.text+after,chords:[]});
  else{
   starts.forEach((st,si)=>{
    const en=si+1<starts.length?starts[si+1]:wEnd;
    const txt=lyr.slice(st,en)+(si===starts.length-1?after:'');
    parts.push({text:txt,chords:by.get(st).map(x=>({tok:x.tok,odd:!x.ok}))});
   });
   if(starts[0]>w.start)parts.unshift({text:lyr.slice(w.start,starts[0]),chords:[]});
  }
  words.push({parts:parts});
 });
 const used=placements.filter(x=>spans.some(w=>x.p>=w.start&&x.p<w.start+w.text.length));
 placements.forEach(x=>{if(used.indexOf(x)>=0)return;const last=words[words.length-1];if(last){last.parts[last.parts.length-1].chords.push({tok:x.tok,odd:!x.ok})}});
 return words;
}
function parseChordSheet(raw){
 if(typeof raw!=='string')raw='';
 const text=raw.split(String.fromCharCode(13)).join('');
 const lines=text.split(String.fromCharCode(10)).map(l=>l.split(String.fromCharCode(9)).join('    ').replace(/[ ]+$/,''));
 const p={title:'',artist:'',capo:'',tuning:'',key:'',tempo:'',time:'4/4',blocks:[],chords:0,accStyle:'sharp',firstChord:'',keyInfo:null,error:''};
 let cur={heading:'',items:[]};
 let seen=false,headerDone=false,headerPlain=[];
 function pushBlock(){if(cur.heading||cur.items.length){p.blocks.push(cur);cur={heading:'',items:[]}}}
 function flushHeader(){
  if(!headerPlain.length)return;
  if(!p.title&&headerPlain.length)p.title=headerPlain.shift();
  if(!p.artist&&headerPlain.length)p.artist=headerPlain.shift();
  headerPlain=[];
 }
 function noteChords(toks){toks.forEach(t=>{if(t.ok){p.chords++;if(!p.firstChord)p.firstChord=t.tok}})}
 let i=0;
 while(i<lines.length){
  const line=lines[i],t=line.trim();
  if(!t){
   if(!seen&&headerPlain.length){flushHeader();headerDone=true}
   else if(!seen&&(p.title||p.artist||p.capo||p.tuning||p.key||p.tempo||p.time!=='4/4')){headerDone=true}
   else if(seen&&cur.items.length)pushBlock();
   i++;continue;
  }
  const sec=csSectionLabel(t);
  if(sec){
   flushHeader();headerDone=true;seen=true;
   pushBlock();cur={heading:sec,items:[]};
   i++;continue;
  }
  const pre=csPrefixedSection(t);
  if(pre){
   flushHeader();headerDone=true;seen=true;
   pushBlock();cur={heading:pre.label,items:[]};
   noteChords(pre.tokens);
   cur.items.push({type:'strum',chords:pre.tokens.map(x=>({tok:x.tok,odd:!x.ok}))});
   i++;continue;
  }
  const meta=csMetaLine(t);
  if(meta){
   if(!seen){
    if(meta.k==='title'){if(!p.title)p.title=meta.v}
    else if(meta.k==='artist'){if(!p.artist)p.artist=meta.v}
    else if(meta.k==='capo'){p.capo=meta.v}
    else if(meta.k==='tuning'){p.tuning=meta.v}
    else if(meta.k==='key'){p.key=meta.v}
    else if(meta.k==='tempo'){p.tempo=meta.v}
    else if(meta.k==='time'){const ts=csTimeSig(meta.v);if(ts)p.time=ts}
   }else{
    const it={type:'plain',text:t};if(t[0]==='#'||t.startsWith('//')||t[0]===';')it.note=true;cur.items.push(it);
   }
   i++;continue;
  }
  if(!seen&&(t[0]==='#'||t.startsWith('//')||t[0]===';')){i++;continue}
  if(!seen&&(t.startsWith('http://')||t.startsWith('https://')||t.startsWith('www.'))){i++;continue}
  if(!seen){const ts=csTimeSig(t);if(ts){p.time=ts;i++;continue}}
  const inl=csInlineLine(line);
  if(inl){
   flushHeader();headerDone=true;seen=true;
   const lyr=inl.lyric.trimEnd();
   noteChords(inl.tokens);
   if(!lyr.trim())cur.items.push({type:'strum',chords:inl.tokens.map(x=>({tok:x.tok,odd:false}))});
   else cur.items.push({type:'pair',words:csBuildWords(inl.tokens,lyr)});
   i++;continue;
  }
  if(!seen&&!headerDone){headerPlain.push(t);i++;continue}
  const cl=csChordLineInfo(line);
  if(cl){
   flushHeader();headerDone=true;seen=true;
   const nxt=i+1<lines.length?lines[i+1]:'';
   const nt=nxt.trim();
   let pair=false;
   if(nt&&!csSectionLabel(nt)&&!csChordLineInfo(nxt)&&!csPrefixedSection(nt)&&!(nt[0]==='#'||nt.startsWith('//')||nt[0]===';'))pair=true;
   if(pair){
    const words=csBuildWords(cl,nxt);
    noteChords(cl);
    cur.items.push({type:'pair',words:words});
    i+=2;
   }else{
    noteChords(cl);
    cur.items.push({type:'strum',chords:cl.map(x=>({tok:x.tok,odd:!x.ok}))});
    i++;
   }
   continue;
  }
  flushHeader();headerDone=true;seen=true;
  const it={type:'plain',text:t};
  if(t[0]==='#'||t.startsWith('//')||t[0]===';')it.note=true;
  cur.items.push(it);
  i++;
 }
 if(seen)pushBlock();else flushHeader();
 let flats=0,sharps=0;
 function scan(t){const c=csSplitChord(t);if(!c||c.nc)return;if(c.root.indexOf('b')>0)flats++;else if(c.root.indexOf('#')>0)sharps++;if(c.bass){if(c.bass.indexOf('b')>0)flats++;else if(c.bass.indexOf('#')>0)sharps++}}
 p.blocks.forEach(b=>b.items.forEach(it=>{
  if(it.type==='strum')it.chords.forEach(c=>scan(c.tok));
  else if(it.type==='pair')it.words.forEach(w=>w.parts.forEach(pt=>pt.chords.forEach(c=>scan(c.tok))));
 }));
 p.accStyle=flats>sharps?'flat':'sharp';
 p.keyInfo=csKeyInfo(p.key);
 if(!p.blocks.length)p.error='No chord sheet content found. Paste chords and lyrics, or a chord-only line.';
 return p;
}

function csStatusText(p,shift,style){
 if(!p)return '';
 if(!shift)return 'Original'+(p.capo?' · Capo '+p.capo:'');
 let out='Transposed '+(shift>0?'+':'')+shift+' semitone'+(Math.abs(shift)===1?'':'s');
 const extra=[];const names=style==='flat'?CS_FLAT:CS_SHARP;
 if(p.keyInfo){
  const pc=csRootPc(p.keyInfo.root);
  if(pc!==null)extra.push('New key: '+names[((pc+shift)%12+12)%12]+(p.keyInfo.minor?' minor':p.keyInfo.major?' major':''));
 }else if(p.firstChord){
  const cp=csSplitChord(p.firstChord);
  if(cp&&!cp.nc){const pc=csRootPc(cp.root);if(pc!==null)extra.push('New key: '+names[((pc+shift)%12+12)%12])}
 }
 const ci=csCapoNum(p.capo);
 if(ci!==null){const nc=Math.max(0,Math.min(12,ci+shift));extra.push('Capo note: '+ci+' → '+nc)}
 return out+(extra.length?' · '+extra.join(' · '):'');
}
const CS={sheets:[],cur:'',shift:0,parsed:null,accStyle:'sharp',seq:0};
