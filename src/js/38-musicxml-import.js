/* ═════ v2.13.3: MusicXML import (.xml / .musicxml / .mxl), no libraries ═════ */
function mxParseXmlDoc(txt,fileName){
 const t=String(txt||'').replace(/^\uFEFF/,'').trim();
 if(!t)return {error:'That file is empty, so it is not a MusicXML file.'};
 let doc;try{doc=new DOMParser().parseFromString(t,'application/xml')}catch(e){return {error:'That file is not valid XML, so it cannot be read as MusicXML.'}}
 if(!doc||!doc.documentElement)return {error:'That file is not valid XML, so it cannot be read as MusicXML.'};
 const pe=doc.getElementsByTagNameNS('*','parsererror');if(pe&&pe.length)return {error:'That file is not valid XML, so it cannot be read as MusicXML.'};
 const root=doc.documentElement;
 if((root.localName||root.tagName)!=='score-partwise')return {error:'That file is not MusicXML. Choose a .xml, .musicxml or .mxl file exported from music notation software.'};
 return {doc:doc};
}
function mxDesc(p,tag){return p?Array.prototype.slice.call(p.getElementsByTagName('*')).filter(function(e){return (e.localName||e.tagName)===tag}):[]}
function mxChildren(p,tag){const o=[];if(!p)return o;for(let n=p.firstElementChild;n;n=n.nextElementSibling)if((n.localName||n.tagName)===tag)o.push(n);return o}
function mxDescText(p,tag){const a=mxDesc(p,tag);return a.length?String(a[0].textContent||'').trim():''}
function mxStepMidi(step,alter,octave){const S={C:0,D:2,E:4,F:5,G:7,A:9,B:11};const s=S[String(step||'').toUpperCase()];if(s===undefined)return null;return (octave+1)*12+s+(alter||0)}
const MX_MAJ=['Cb','Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#'];
const MX_MIN=['Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#','G#','D#','A#'];
function mxKeyName(fifths,mode){const f=cl(parseInt(fifths,10)||0,-7,7),mi=String(mode||'major').toLowerCase()==='minor';return (mi?MX_MIN:MX_MAJ)[f+7]+' '+(mi?'minor':'major')}
function mxTuningLabel(t){const N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];const nm=m=>N[((m%12)+12)%12]+(Math.floor(m/12)-1);if(!t||t.length!==6)return 'Custom';if(t.join(',')==='64,59,55,50,45,40')return 'Standard (E A D G B e)';if(t.join(',')==='64,59,55,50,45,38')return 'Drop D (D A D G B e)';return nm(t[5])+' '+nm(t[4])+' '+nm(t[3])+' '+nm(t[2])+' '+nm(t[1])+' '+nm(t[0])}
function mxTuningForStaff(parsed,staff){
 const sd=parsed.staffTunings[staff];
 if(!sd)return {tuning:[64,59,55,50,45,40],label:'Standard (E A D G B e)',from:false};
 let maxLine=0;for(const l of sd.lines)maxLine=Math.max(maxLine,l.line);
 if((sd.linesCount&&sd.linesCount>6)||maxLine>6)return {error:'This MusicXML part uses more than 6 strings. Guitared tabs have 6 strings.'};
 if(sd.linesCount&&sd.linesCount<6)return {error:'This MusicXML part uses fewer than 6 strings. Guitared tabs have 6 strings.'};
 if(maxLine<6||sd.lines.length<6)return {tuning:[64,59,55,50,45,40],label:'Standard (E A D G B e)',from:false};
 const tuning=[];for(let line=6;line>=1;line--){const x=sd.lines.find(l=>l.line===line);if(!x)return {tuning:[64,59,55,50,45,40],label:'Standard (E A D G B e)',from:false};tuning.push(x.midi)}
 return {tuning:tuning,label:mxTuningLabel(tuning),from:true};
}
function mxParsePart(pe){
 const measures=[],staffTunings={};let div=1,curSig={beats:4,beatType:4},curTempo=null;
 for(const measure of mxChildren(pe,'measure')){
  const mi=measures.length;
  const attrs=mxDesc(measure,'attributes')[0]||null;
  if(attrs){
   const d=mxDescText(attrs,'divisions');if(d){const v=parseFloat(d);if(v>0)div=v}
   const time=mxDesc(attrs,'time')[0];
   if(time){const b=parseFloat(mxDescText(time,'beats')),bt=parseFloat(mxDescText(time,'beat-type'));if(b>0&&bt>0)curSig={beats:b,beatType:bt}}
   for(const sd of mxDesc(attrs,'staff-details')){
    const num=sd.getAttribute('number')||'1';
    const linesEl=mxDesc(sd,'staff-lines')[0];const linesCount=linesEl?(parseInt(String(linesEl.textContent||'').trim(),10)||0):0;
    const arr=[];
    for(const st of mxDesc(sd,'staff-tuning')){
     const line=parseInt(st.getAttribute('line')||'0',10),step=(mxDescText(st,'tuning-step')||'').toUpperCase(),altTxt=mxDescText(st,'tuning-alter'),oct=parseInt(mxDescText(st,'tuning-octave')||'0',10);
     if(line>=1&&step&&Number.isFinite(oct)){const m=mxStepMidi(step,altTxt?parseFloat(altTxt)||0:0,oct);if(m!==null)arr.push({line:line,midi:Math.round(m)})}
    }
    if(arr.length){arr.sort((a,b)=>a.line-b.line);staffTunings[num]={lines:arr,linesCount:linesCount}}
   }
  }
  for(const sn of mxDesc(measure,'sound')){if(sn.getAttribute('tempo')){const tv=parseFloat(sn.getAttribute('tempo'));if(tv>0)curTempo=tv}}
  const dEls=mxDesc(measure,'direction');
  for(const dEl of dEls){const s=mxDesc(dEl,'sound')[0];if(s&&s.getAttribute('tempo')){const tv=parseFloat(s.getAttribute('tempo'));if(tv>0)curTempo=tv}const md=mxDesc(dEl,'metronome')[0];if(md&&!curTempo){const pm=mxDescText(md,'per-minute');if(pm){const tv=parseFloat(pm);if(tv>0)curTempo=tv}}}
  const bar=mxDesc(measure,'barline'),repeatFwd=bar.some(b=>{const r=mxDesc(b,'repeat')[0];return !!(r&&r.getAttribute('direction')==='forward')}),repeatBwd=bar.some(b=>{const r=mxDesc(b,'repeat')[0];return !!(r&&r.getAttribute('direction')==='backward')});
  let repeatTimes=2;for(const b of bar){const r=mxDesc(b,'repeat')[0];if(r&&r.getAttribute('direction')==='backward'){const tv=parseInt(r.getAttribute('times')||'0',10);if(tv>0)repeatTimes=tv}}
  const notes=[];let cursor=0,lastOnset=0;
  for(const el of Array.prototype.slice.call(measure.children)){
   const tag=(el.localName||el.tagName||'').toLowerCase();
   if(tag==='backup'){const d=parseFloat(mxDescText(el,'duration'));if(d>0){cursor=Math.max(0,cursor-d/div);lastOnset=cursor}continue}
   if(tag==='forward'){const d=parseFloat(mxDescText(el,'duration'));if(d>0){cursor+=d/div;lastOnset=cursor}continue}
   if(tag!=='note')continue;
   const no=el;
   const isChord=mxChildren(no,'chord').length>0,isRest=mxChildren(no,'rest').length>0,isGrace=mxChildren(no,'grace').length>0;
   let type='quarter',durQ=0;
   const typeEl=mxChildren(no,'type')[0];if(typeEl){type=String(typeEl.textContent||'').trim().toLowerCase();let dq=0;for(const dot of mxChildren(no,'dot')){void dot;dq++}if(!isGrace){const base=type==='whole'?4:type==='half'?2:type==='quarter'?1:type==='eighth'?.5:type==='16th'?.25:type==='32nd'?.125:type==='64th'?.0625:.5;let d=base,dots=dq,add=base;while(dots-->0){add/=2;d+=add}durQ=d}}
   if(!durQ&&!isGrace){const durTxt=mxDescText(no,'duration');const dv=parseFloat(durTxt);if(dv>0)durQ=dv/div}
   if(!durQ&&!isGrace)durQ=.25;
   const onsetQ=isChord?lastOnset:cursor;
   if(!isGrace&&!isChord)cursor+=durQ;
   if(isRest||isGrace||!isChord)lastOnset=onsetQ;
   if(isRest)continue;
   const pitch=mxDesc(no,'pitch')[0];if(!pitch)continue;
   const step=(mxDescText(pitch,'step')||'').toUpperCase(),altTxt=mxDescText(pitch,'alter'),oct=parseInt(mxDescText(pitch,'octave')||'0',10);
   if(!step||!Number.isFinite(oct))continue;
   const pm=mxStepMidi(step,altTxt?parseFloat(altTxt)||0:0,oct);if(pm===null)continue;
   const tech=mxDesc(no,'technical')[0]||null,strTxt=tech?mxDescText(tech,'string'):'',freTxt=tech?mxDescText(tech,'fret'):'';
   const string=strTxt!==''?parseInt(strTxt,10):null,fret=freTxt!==''?parseInt(freTxt,10):null;
   const staff=(mxDescText(no,'staff')||'1').trim()||'1',voice=(mxDescText(no,'voice')||'1').trim()||'1';
   let art=null;
   for(const nt of mxChildren(no,'notations')){
    const leg=mxDesc(nt,'legato')[0];if(leg){const t=leg.getAttribute('type');if(t==='start')art='h';else if(t==='stop'&&art==='h')art='p'}
    const sl=mxDesc(nt,'slur')[0];if(sl&&sl.getAttribute('type')==='start'){const num=(sl.getAttribute('number')||'1').trim();if(!measure._mxSlur)measure._mxSlur={};measure._mxSlur[num]=true}
   }
   let ts=false,tp=false;
   for(const tie of mxDesc(no,'tie')){const t=tie.getAttribute('type');if(t==='start')ts=true;if(t==='stop')tp=true}
   for(const nt of mxChildren(no,'notations'))for(const tied of mxChildren(nt,'tied')){const t=tied.getAttribute('type');if(t==='start')ts=true;if(t==='stop')tp=true}
   const hasSF=string!==null&&fret!==null&&Number.isFinite(string)&&Number.isFinite(fret);
   let y=Math.round((pm-64)/2);
   if(hasSF&&string>=1&&string<=6)y=6-string;
   let tuplet=false;
   for(const tm of mxChildren(no,'time-modification')){if(mxDesc(tm,'actual-notes').length)tuplet=true}
   notes.push({string:hasSF?string:null,fret:hasSF?fret:null,pitchMidi:
Math.round(pm),hasSF:hasSF,onsetQ:onsetQ,durQ:durQ,staff:staff,voice:voice,art:art,tieStart:ts,tieStop:tp,tuplet:tuplet,skip:false,mapped:false,y:y,_m:mi});
  }
  measures.push({number:measure.getAttribute('number')||String(mi+1),sig:curSig,notes:notes,repeatFwd:repeatFwd,repeatBwd:repeatBwd,repeatTimes:repeatTimes});
 }
 return {measures:measures,staffTunings:staffTunings,tempo:curTempo};
}
function mxTieTypes(n){return {start:!!n.tieStart,stop:!!n.tieStop}}
function mxProcessTies(measures){
 const active={};
 for(const m of measures){
  for(const n of m.notes){
   if(n.mapped===false)continue;
   const vk=n.voice||'1',strKey=String(n.string),sk=vk+'|'+strKey,ties=mxTieTypes(n);
   if(ties.stop&&active[sk]!==undefined){n.skip=true;if(!ties.start)delete active[sk];continue}
   if(ties.start)active[sk]=n.onsetQ;else delete active[sk];
  }
 }
}
function mxExpandRepeats(measures){
 const out=[];let fwd=0;
 for(let i=0;i<measures.length;i++){
  const m=measures[i];
  if(m.repeatFwd)fwd=out.length;
  out.push(m);
  if(m.repeatBwd){
   const count=Math.min(8,Math.max(2,m.repeatTimes||2));
   if(count>1){const copy=out.slice(fwd);for(let k=1;k<count;k++)for(const x of copy)out.push(x)}
   fwd=out.length;
  }
 }
 return out;
}
function mxGenerateTab(measures,tuning){
 let cpp=6,has37=false,hasTuplet=false,minDur=99;
 for(const m of measures)for(const n of m.notes){if(n.skip)continue;if(n.durQ&&n.durQ<0.5)has37=true;if(n.tuplet)hasTuplet=true;if(n.durQ&&n.durQ<minDur)minDur=n.durQ}
 if(has37||hasTuplet||minDur<0.25)cpp=12;
 const prefs=['e|','B|','G|','D|','A|',(tuning[5]%12===2)?'D|':'E|'];
 const sys=[];let cur=null;
 const flush=()=>{if(cur&&cur.any){sys.push([cur.e,cur.B,cur.G,cur.D,cur.A,cur.E]);cur=null}};
 for(const m of measures){
  if(!cur||cur.n>=4)flush();
  if(!cur)cur={n:0,any:false,e:[],B:[],G:[],D:[],A:[],E:[]};
  const cf=m.sig?m.sig.beats*4/m.sig.beatType:4,barW=Math.max(1,Math.round(cf*cpp));
  const a=[[' '],[' '],[' '],[' '],[' '],[' ']];
  let any=false;
  const notes=m.notes.filter(n=>!n.skip).slice().sort((x,y)=>x.onsetQ-y.onsetQ||(x.string-y.string));
  for(const n of notes){
   let col=Math.floor((n.onsetQ||0)*cpp);if(col<0)col=0;if(col>=barW)col=barW-1;
   const s0=String(Math.round(n.fret));let d=col;
   while(d+1<a[n.string-1].length)d++;
   let moved=false;
   for(let tries=0;tries<80;tries++){
    let ok=true;
    for(let k=0;k<s0.length;k++){const ex=a[n.string-1][d+k];if(ex&&ex!==' '){ok=false;break}}
    if(ok)break;
    const nxt=a[n.string-1].indexOf(' ',d+s0.length+1);
    if(nxt<0||nxt+s0.length>barW){moved=true;break}
    d=nxt;
   }
   if(moved)continue;
   while(a[n.string-1].length<d+s0.length)a[n.string-1].push(' ');
   for(let k=0;k<s0.length;k++)a[n.string-1][d+k]=s0[k];
   if(n.art==='h'||n.art==='p'){
    const ad=d+s0.length;
    if(!a[n.string-1][ad]||a[n.string-1][ad]===' ')a[n.string-1][ad]=n.art;
    else{const nxt=a[n.string-1].indexOf(' ',ad+1);if(nxt>=0&&nxt<barW-1)a[n.string-1][nxt]=n.art}
   }
   any=true;
  }
  for(let k=0;k<6;k++)a[k]=a[k].slice(0,barW).join('');
  cur.e.push(prefs[0]+a[0].padEnd(barW,'-')+'|');
  cur.B.push(prefs[1]+a[1].padEnd(barW,'-')+'|');
  cur.G.push(prefs[2]+a[2].padEnd(barW,'-')+'|');
  cur.D.push(prefs[3]+a[3].padEnd(barW,'-')+'|');
  cur.A.push(prefs[4]+a[4].padEnd(barW,'-')+'|');
  cur.E.push(prefs[5]+a[5].padEnd(barW,'-')+'|');
  if(any)cur.any=true;
  cur.n++;
 }
 flush();
 const lines=[];for(const s of sys){const n=s[0].length;for(let mi=0;mi<n;mi++)for(let k=0;k<6;k++)lines.push(s[k][mi])}
 return lines.join('\n')+'\n';
}
function mxPitchToSF(pitch,tuning){
 for(let k=0;k<6;k++){const v=pitch-tuning[k];if(v>=0&&v<=24&&Math.abs(v-Math.round(v))<1e-6)return {string:k+1,fret:Math.round(v)}}
 return null;
}
function mxFirstDesc(doc,tag){const a=doc.getElementsByTagName('*');for(let i=0;i<a.length;i++)if((a[i].localName||a[i].tagName)===tag)return a[i];return null}
function mxU16(dv,o){return dv.getUint16(o,true)}
function mxU32(dv,o){return dv.getUint32(o,true)}
function mxZipNorm(k){let s=String(k||'');s=s.split(String.fromCharCode(92)).join('/');while(s.charAt(0)==='/')s=s.slice(1);return s.toLowerCase()}
function mxZipEntries(u8){
 const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
 let eocd=-1;const min=Math.max(0,u8.length-22-65535);
 for(let i=u8.length-22;i>=min;i--){if(u8[i]===0x50&&u8[i+1]===0x4b&&u8[i+2]===0x05&&u8[i+3]===0x06){eocd=i;break}}
 if(eocd<0)throw new Error('That .mxl file is not a valid zip archive.');
 const count=mxU16(dv,eocd+10),cdOff=mxU32(dv,eocd+16);
 if(cdOff===0xffffffff||count===0xffff)throw new Error('This .mxl file uses ZIP64, which Guitared cannot read. Export the score as an uncompressed .xml or .musicxml file instead.');
 const entries=new Map();let p=cdOff;
 for(let i=0;i<count;i++){
  if(p+46>u8.length||mxU32(dv,p)!==0x02014b50)throw new Error('That .mxl file is damaged and cannot be read.');
  const method=mxU16(dv,p+10),csize=mxU32(dv,p+20),usize=mxU32(dv,p+24),nlen=mxU16(dv,p+28),elen=mxU16(dv,p+30),clen=mxU16(dv,p+32),lho=mxU32(dv,p+42);
  const name=new TextDecoder('utf-8').decode(u8.subarray(p+46,p+46+nlen));
  entries.set(mxZipNorm(name),{name:name,method:method,csize:csize,usize:usize,lho:lho});
  p+=46+nlen+elen+clen;
 }
 return entries;
}
async function mxZipRead(u8,name,maxBytes,entries){
 entries=entries||mxZipEntries(u8);
 const ent=entries.get(mxZipNorm(name));
 if(!ent)throw new Error('The .mxl file does not contain '+name+'.');
 if(ent.usize>maxBytes)throw new Error('The score file in this .mxl is too large to import.');
 const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),lho=ent.lho;
 if(lho+30>u8.length||mxU32(dv,lho)!==0x04034b50)throw new Error('That .mxl file is damaged and cannot be read.');
 const nlen=mxU16(dv,lho+26),elen=mxU16(dv,lho+28),start=lho+30+nlen+elen,comp=u8.subarray(start,start+ent.csize);
 if(ent.method===0)return comp.slice();
 if(ent.method!==8)throw new Error('This .mxl file uses an unsupported zip compression method.');
 const DS=(typeof DecompressionStream!=='undefined')?DecompressionStream:null;
 if(typeof DS!=='function')throw new Error('This browser cannot unzip .mxl files because it lacks DecompressionStream. Use Chrome or Edge, or export the score as an uncompressed .xml or .musicxml file instead.');
 let ds;try{ds=new DS('deflate-raw')}catch(e){throw new Error('This browser cannot unzip .mxl files with deflate-raw. Export the score as an uncompressed .xml or .musicxml file instead.')}
 const reader=new Blob([comp]).stream().pipeThrough(ds).getReader(),chunks=[];let total=0;
 try{
  while(true){
   const r=await reader.read();if(r.done)break;
   total+=r.value.length;if(total>maxBytes){try{reader.cancel()}catch(e){}throw new Error('The score file in this .mxl is too large to import.')}
   chunks.push(r.value);
  }
 }catch(e){if(e&&/too large/.test(e.message||''))throw e;throw new Error('Could not unzip the .mxl score file. Export it as an uncompressed .xml or .musicxml file and try again.')}
 const out=new Uint8Array(total);let o=0;for(const c of chunks){out.set(c,o);o+=c.length}
 return out;
}
async function mxExtractFile(file){
 const name=String(file&&file.name||''),low=name.toLowerCase(),max=8*1024*1024;
 if(file.size>max)throw new Error('That MusicXML file is too big to import (8 MB maximum).');
 const u8=new Uint8Array(await file.arrayBuffer());
 if(low.endsWith('.mxl')){
  if(u8.length<4||u8[0]!==0x50||u8[1]!==0x4b)throw new Error('That .mxl file is not a valid zip archive.');
  const entries=mxZipEntries(u8);
  const cxml=new TextDecoder('utf-8').decode(await mxZipRead(u8,'META-INF/container.xml',256*1024,entries));
  const cdoc=new DOMParser().parseFromString(cxml,'application/xml');
  const rf=mxFirstDesc(cdoc,'rootfile'),path=rf&&rf.getAttribute('full-path');
  if(!path)throw new Error('This .mxl file has no score path in META-INF/container.xml.');
  const sb=await mxZipRead(u8,path,max,entries);
  return {txt:new TextDecoder('utf-8').decode(sb),name:path,fromMxl:true};
 }
 return {txt:new TextDecoder('utf-8').decode(u8),name:name,fromMxl:false};
}
function parseMusicXMLText(txt,fileName){
 const pd=mxParseXmlDoc(txt,fileName);if(pd.error)throw new Error(pd.error);
 const doc=pd.doc;
 const workTitle=(mxDescText(doc,'work-title')||mxDescText(doc,'movement-title')||'').trim();
 const names={};for(const sp of mxDesc(doc,'score-part')){const id=sp.getAttribute('id');if(id)names[id]=(mxDescText(sp,'part-name')||mxDescText(sp,'part-abbreviation')||id).trim()}
 let keyName='';const kEl=mxDesc(doc,'key')[0];if(kEl){const f=mxDescText(kEl,'fifths');if(f!=='')keyName=mxKeyName(f,mxDescText(kEl,'mode')||'major')}
 const partEls=mxDesc(doc,'part');
 if(!partEls.length)throw new Error('No guitar part was found in this MusicXML file (it has no parts).');
 const cands=[];
 for(const pe of partEls){
  const id=pe.getAttribute('id')||'',parsed=mxParsePart(pe),nm=(names[id]||id||'Part').trim()||id||'Part';
  let sf=0,pitched=0,badSF=0;for(const m of parsed.measures)for(const n of m.notes){if(n.pitchMidi!==null)pitched++;if(n.hasSF){sf++;if(!(n.string>=1&&n.string<=6)||!(n.fret>=0&&n.fret<=24))badSF++}}
  const isGtr=/guitar|gtr|tab/i.test(nm);
  const sixTune=Object.keys(parsed.staffTunings).some(k=>{const sd=parsed.staffTunings[k];if(sd.linesCount&&sd.linesCount!==6)return false;return sd.lines.length===6||sd.linesCount===6});
  if(!sf&&!(isGtr&&(pitched>0||sixTune)))continue;
  cands.push({id:id,name:nm,parsed:parsed,score:sf*100+(isGtr?1000:0)+(sixTune?250:0)+(pitched?10:0)-badSF*5000,sf:sf,pitched:pitched,isGtr:isGtr});
 }
 if(!cands.length)throw new Error('No guitar part with string/fret tab notes was found in this MusicXML file.');
 cands.sort((a,b)=>b.score-a.score||String(a.name).localeCompare(String(b.name)));
 const cand=cands[0],allSF=[];
 for(const m of cand.parsed.measures)for(const n of m.notes)if(n.hasSF)allSF.push(n);
 let mode=allSF.length?'sf':'pitch',staff='1',chosen=[];
 if(mode==='sf'){
  const sc={};for(const n of allSF)sc[n.staff]=(sc[n.staff]||0)+1;
  staff=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]||String(a).localeCompare(String(b),undefined,{numeric:true}))[0]||'1';
  chosen=allSF.filter(n=>n.staff===staff);
 }else{
  const sc={};for(const m of cand.parsed.measures)for(const n of m.notes){if(n.pitchMidi!==null)sc[n.staff]=(sc[n.staff]||0)+1}
  staff=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]||String(a).localeCompare(String(b),undefined,{numeric:true}))[0]||'1';
  for(const m of cand.parsed.measures)for(const n of m.notes)if(n.pitchMidi!==null&&n.staff===staff)chosen.push(n);
 }
 if(!chosen.length)throw new Error('No playable guitar notes were found in this MusicXML file.');
 const vc={};for(const n of chosen)vc[n.voice]=(vc[n.voice]||0)+1;
 const mainVoice=Object.keys(vc).sort((a,b)=>vc[b]-vc[a]||(a==='1'?-1:b==='1'?1:String(a).localeCompare(String(b),undefined,{numeric:true})))[0];
 if(mainVoice!==undefined)chosen=chosen.filter(n=>n.voice===mainVoice);
 const tu=mxTuningForStaff(cand.parsed,staff);if(tu.error)throw new Error(tu.error);
 for(const n of chosen){
  if(mode==='sf'){
   if(!(n.string>=1&&n.string<=6))throw new Error('This MusicXML part uses string '+n.string+'. Guitared tabs have 6 strings (strings 1-6).');
   if(!(n.fret>=0&&n.fret<=24))throw new Error('This MusicXML part uses fret '+n.fret+'. Guitared tabs go up to fret 24.');
  }else{
   const sf=mxPitchToSF(n.pitchMidi,tu.tuning);if(!sf)throw new Error('This MusicXML part has a note that cannot be shown on a 6-string guitar with this tuning.');n.string=sf.string;n.fret=sf.fret;
  }
  n.mapped=true;
 }
 const measures=[];
 cand.parsed.measures.forEach((m,mi)=>{
  const notes=chosen.filter(n=>n._m===mi).slice().sort((a,b)=>a.onsetQ-b.onsetQ||a.string-b.string);
  measures.push({sig:m.sig,repeatFwd:m.repeatFwd,repeatBwd:m.repeatBwd,repeatTimes:m.repeatTimes,notes:notes});
 });
 mxProcessTies(measures);
 const expanded=mxExpandRepeats(measures),tab=mxGenerateTab(expanded,tu.tuning);
 if(!tab.trim())throw new Error('No playable guitar notes were found in this MusicXML file.');
 const sig=(measures[0]&&measures[0].sig)?(measures[0].sig.beats+'/'+measures[0].sig.beatType):'4/4';
 const wt=workTitle,name=cand.name||'Part',base=fileName?String(fileName).split('/').pop().split('.').slice(0,-1).join('.'):'';
 const title=(wt&&name?wt+' — '+name:wt||name||base||'MusicXML import').slice(0,90);
 const bars=expanded.length;
 const desc=('MusicXML import · part: '+name+(partEls.length>1?' (best of '+partEls.length+' parts)':'')+' · tuning: '+tu.label+' · '+sig+' · '+bars+' bar'+(bars>1?'s':'')).slice(0,220);
 const skel={concept:'Imported MusicXML · '+name,focus:'Tuning: '+tu.label+' · '+sig+' · '+bars+' bar'+(bars>1?'s':'')};if(keyName)skel.key=keyName;
 const bpm=cl(Math.round(parseFloat(cand.parsed.tempo)||110),60,200);
 return {tab:tab,title:title,desc:desc,opts:{fit:true,sig:sig,snap:'',tuning:tu.tuning.slice()},skel:skel,bpm:bpm,partName:name,parts:partEls.length,tuning:tu.tuning,label:tu.label,sig:sig,bars:bars,mode:mode};
}
async function importMusicXMLFile(file){
 if(!file)throw new Error('Choose a MusicXML file (.xml, .musicxml or .mxl).');
 const ex=await mxExtractFile(file);
 return parseMusicXMLText(ex.txt,ex.name||file.name||'',file.name||'');
}
function tabImportMsgSet(text,cls){const e=$('tabImportMsg');if(!e)return;e.textContent=text||'';e.style.color=cls==='bad'?'var(--bad,#ff6b6b)':cls==='ok'?'var(--ok,#4ade80)':cls==='warn'?'var(--warn,#fbbf24)':''}
let mxImpBusy=false;
async function xmlImp(f){
 if(!f||mxImpBusy)return;mxImpBusy=true;
 tabImportMsgSet('Reading MusicXML…','');
 try{
  const r=await importMusicXMLFile(f);
  const ed=$('tabEditor');if(!ed)throw new Error('The tab editor is not available.');
  ed.value=r.tab;edMeta={title:r.title,desc:r.desc,tuning:r.tuning,skel:r.skel,musicxml:true,artist:'MusicXML'};
  const sf=$('tabFit');if(sf)sf.value='1';
  const sn=$('tabSnap');if(sn)sn.value='';
  const sg=$('tabSig');if(sg){if(!Array.prototype.some.call(sg.options,o=>o.value===r.opts.sig)){const o=document.createElement('option');o.value=r.opts.sig;o.textContent=r.opts.sig;sg.appendChild(o)}sg.value=r.opts.sig}
  try{tabFitNoteUpdate()}catch(e){}
  const rec={t:r.title,a:'MusicXML',tags:['custom','musicxml'],bpm:r.bpm,desc:r.desc,tab:r.tab,opts:r.opts,skel:r.skel};
  customTabs.push(rec);S.set('customTabs',customTabs);
  const idx=customTabs.length-1;
  try{renderTabGrid(currentFilter())}catch(e){}
  const msg='Imported MusicXML part "'+r.partName+'"'+(r.parts>1?' (best of '+r.parts+' parts)':'')+' · '+r.bars+' bar'+(r.bars>1?'s':'')+' · '+r.label+' tuning. Saved as a custom tab.';
  tabImportMsgSet(msg,'ok');toast('🎼 '+msg,'ok');
  try{loadTab('c'+idx)}catch(e){console.warn('RGS MusicXML: loadTab',e)}
 }catch(e){
  const msg=(e&&e.message)?e.message:'Could not import that MusicXML file.';
  tabImportMsgSet(msg,'bad');toast('🎼 '+msg,'bad');
 }finally{mxImpBusy=false}
}
window.__gtdMusicXML={parse:parseMusicXMLText,file:importMusicXMLFile};

