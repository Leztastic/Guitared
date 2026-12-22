/* ═════ CHORD SHAPES: small fingering diagrams for the chords in a chord sheet ═════ */
/* CS_READY is false until the shape tables below are initialized, so Song Mode can call sgShapes() safely. */
var CS_READY=false;
/* Open shapes first (the shapes players know), then a movable barre shape for other roots.
   Frets are low E to high e; -1 is a muted string; 0 is an open string. */
const CS_OPEN_SHAPES={
 maj:{0:[-1,3,2,0,1,0],2:[-1,-1,0,2,3,2],4:[0,2,2,1,0,0],5:[-1,-1,3,2,1,1],7:[3,2,0,0,0,3],9:[-1,0,2,2,2,0]},
 min:{2:[-1,-1,0,2,3,1],4:[0,2,2,0,0,0],9:[-1,0,2,2,1,0]},
 '7':{0:[-1,3,2,3,1,0],2:[-1,-1,0,2,1,2],4:[0,2,0,1,0,0],7:[3,2,0,0,0,1],9:[-1,0,2,0,2,0],11:[-1,2,1,2,0,2]},
 m7:{2:[-1,-1,0,2,1,1],4:[0,2,0,0,0,0],9:[-1,0,2,0,1,0],11:[-1,2,0,2,0,2]},
 maj7:{0:[-1,3,2,0,0,0],7:[3,2,0,0,0,2],9:[-1,0,2,1,2,0]},
 sus4:{0:[-1,3,3,0,1,1],2:[-1,-1,0,2,3,3],9:[-1,0,2,2,3,0]},
 sus2:{2:[-1,-1,0,2,3,0],9:[-1,0,2,2,0,0]},
 add9:{0:[-1,3,2,0,3,3]},
 '5':{4:[0,2,2,-1,-1,-1],9:[-1,0,2,2,-1,-1]}
};
/* Movable shapes: E family has its root on string 6, A family has its root on string 5. */
const CS_MOVABLE={
 E:{maj:[0,2,2,1,0,0],min:[0,2,2,0,0,0],'7':[0,2,0,1,0,0],m7:[0,2,0,0,0,0],maj7:[0,2,1,1,0,0],sus4:[0,2,2,2,0,0],sus2:[0,2,4,4,0,0],add9:[0,2,4,1,0,0],'5':[0,2,2,-1,-1,-1]},
 A:{maj:[-1,0,2,2,2,0],min:[-1,0,2,2,1,0],'7':[-1,0,2,0,2,0],m7:[-1,0,2,0,1,0],maj7:[-1,0,2,1,2,0],sus4:[-1,0,2,2,3,0],sus2:[-1,0,2,2,0,0],add9:[-1,0,2,4,2,0],'5':[-1,0,2,2,-1,-1]}
};
function csShapeQuality(suf){
 const s=String(suf==null?'':suf).replace(/\s+/g,'');
 if(!s||/^(maj|M|major)$/.test(s))return 'maj';
 if(/^(m|min|minor|-)$/.test(s))return 'min';
 if(/^(maj7|M7|Δ7?)$/.test(s))return 'maj7';
 if(/^(m7|min7|minor7|-7)$/.test(s))return 'm7';
 if(/^(m|min)?7$/.test(s))return '7';
 if(/^(sus4?)$/i.test(s))return 'sus4';
 if(/^sus2$/i.test(s))return 'sus2';
 if(/^(5|no3)$/i.test(s))return '5';
 if(/^(add9|add2|2)$/i.test(s))return 'add9';
 return null}
function csChordShape(name,forceMovable){
 const p=csSplitChord(name);if(!p||p.nc)return null;
 const pc=csRootPc(p.root);if(pc===null)return null;
 const q=csShapeQuality(p.suffix);if(!q)return null;
 let frets=null,barre=null,base=0;
 const open=!forceMovable&&CS_OPEN_SHAPES[q]&&CS_OPEN_SHAPES[q][pc];
 if(open)frets=open.slice();
 else{
  const cands=[];
  const tE=CS_MOVABLE.E[q];if(tE){const b=(pc-4+12)%12;if(b>0)cands.push({b:b,rel:tE})}
  const tA=CS_MOVABLE.A[q];if(tA){const b=(pc-9+12)%12;if(b>0)cands.push({b:b,rel:tA})}
  if(!cands.length)return null;
  cands.sort((x,y)=>x.b-y.b||Math.max(...x.rel.map(v=>v<0?-1:v))-Math.max(...y.rel.map(v=>v<0?-1:v)));
  const c=cands[0];
  frets=c.rel.map(x=>x<0?-1:x+c.b);base=c.b;
  const at=[];frets.forEach((f,i)=>{if(f===base)at.push(i)});
  if(at.length>=2)barre={from:at[0],to:at[at.length-1],fret:base};
 }
 const pos=frets.filter(f=>f>0),hasOpen=frets.some(f=>f===0);
 let start=1;
 if(!hasOpen&&pos.length){const mn=Math.min.apply(null,pos);if(mn>1)start=mn}
 return {name:String(name),root:p.root,suffix:p.suffix,quality:q,frets:frets,start:start,barre:barre};
}
function csChordSvg(sh){
 const x=i=>20+i*12,top=24,fh=14;/* left margin keeps the "2fr" label clear of the low E string */
 let g='';
 for(let i=0;i<6;i++)g+='<line class="dg-s" x1="'+x(i)+'" y1="'+top+'" x2="'+x(i)+'" y2="'+(top+5*fh)+'"/>';
 for(let r=0;r<=5;r++)g+='<line class="dg-f'+(r===0&&sh.start===1?' dg-nut':'')+'" x1="'+x(0)+'" y1="'+(top+r*fh)+'" x2="'+x(5)+'" y2="'+(top+r*fh)+'"/>';
 sh.frets.forEach((f,i)=>{
  if(f<0)g+='<text class="dg-x" x="'+x(i)+'" y="'+(top-6)+'">×</text>';
  else if(f===0)g+='<text class="dg-o" x="'+x(i)+'" y="'+(top-6)+'">o</text>';
 });
 if(sh.barre){const yc=top+(sh.barre.fret-sh.start)*fh+fh/2;g+='<rect class="dg-dot" x="'+(x(sh.barre.from)-5)+'" y="'+(yc-5)+'" width="'+(x(sh.barre.to)-x(sh.barre.from)+10)+'" height="10" rx="5"/>'}
 sh.frets.forEach((f,i)=>{
  if(f<=0)return;
  if(sh.barre&&f===sh.barre.fret)return;
  const row=f-sh.start;if(row<0||row>4)return;
  g+='<circle class="dg-dot" cx="'+x(i)+'" cy="'+(top+row*fh+fh/2)+'" r="4.6"/>';
 });
 if(sh.start>1)g+='<text class="dg-fr" x="2" y="'+(top+fh/2+3)+'">'+sh.start+'fr</text>';
 return '<svg class="cs-dgsvg" viewBox="0 0 88 98" role="img" aria-label="'+esc(sh.name)+' chord shape"><title>'+esc(sh.name)+' chord shape</title>'+g+'</svg>';
}
function csSheetChords(p,shift,style){
 const out=[],seen={};
 const add=c=>{if(!c||c.odd)return;const n=csTransposeChord(c.tok,shift,style);if(seen[n])return;seen[n]=1;out.push(n)};
 if(!p||!p.blocks)return out;
 p.blocks.forEach(b=>b.items.forEach(it=>{
  if(it.type==='strum')it.chords.forEach(add);
  else if(it.type==='pair')it.words.forEach(w=>w.parts.forEach(pt=>pt.chords.forEach(add)));
 }));
 return out;
}
function csShapesFor(list,id,label){
 const seen={},boxes=[];
 (list||[]).forEach(it=>{
  const name=typeof it==='string'?it:(it&&it.name),mv=!!(it&&it.movable);
  if(!name||seen[name])return;seen[name]=1;
  const sh=csChordShape(name,mv);if(!sh)return;
  boxes.push('<div class="cs-diagram" data-chord="'+esc(name)+'"'+(mv?' data-movable="1"':'')+'>'+csChordSvg(sh)+'<b class="cs-dgname">'+esc(name)+'</b></div>');
 });
 if(!boxes.length)return '';
 const lb=label||'Chord shapes';
 return '<div class="cs-diagrams" id="'+esc(id)+'" role="group" aria-label="'+esc(lb)+'"><span class="cs-dglabel">'+esc(lb)+'</span>'+boxes.join('')+'</div>';
}
function csDiagramsHtml(p,shift,style){return csShapesFor(csSheetChords(p,shift,style),'csDiagrams','Chord shapes')}
if(typeof window!=='undefined')window.__gtdChordShapes={shape:csChordShape,svg:csChordSvg,names:csSheetChords,html:csDiagramsHtml,shapesFor:csShapesFor};
/* Song Mode and deep-linked lessons can run before this file, so draw their strips now that the shapes exist. */
CS_READY=true;
if(typeof sgShapes==='function'){try{sgShapes()}catch(e){}}
if(typeof LID!=='undefined'&&LID&&typeof renderLearn==='function'){try{renderLearn()}catch(e){}}
