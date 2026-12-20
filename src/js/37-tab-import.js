/* ASCII tab import: tidy messy pastes/files into 6-line blocks parseTab understands */
function cleanTab(src){const L=String(src||'').replace(/^\uFEFF/,'').replace(/\r/g,'').replace(/[\u2010-\u2015\u2212]/g,'-').split('\n');
const isT=l=>{const m=l.match(/^\s*([A-Ga-g][#b]?)?\s*(\|?)([-0-9hpbrx\/\\~()^<>.*|\s]+)$/);return !!m&&!!(m[1]||m[2]||/^\s*[-0-9]/.test(l))&&(m[3].match(/-/g)||[]).length>=3};
const out=[];let run=[],skipped=0,groups=0;
const flush=()=>{if(!run.length)return;if(run.length%6===0){for(let i=0;i<run.length;i+=6){const g=run.slice(i,i+6),lab=['e','B','G','D','A',/^\s*d/i.test(g[5])?'D':'E'];
out.push(g.map((l,k)=>lab[k]+'|'+l.replace(/^\s*(?:[A-Ga-g][#b]?)?\s*\|?/,'').trim().replace(/\s+/g,'-')).join('\n'));groups++}}else skipped++;run=[]};
L.forEach(l=>{if(isT(l))run.push(l);else flush()});flush();return {text:out.join('\n\n'),groups,skipped}}
function tabNorm(loud){const ed=$('tabEditor'),r=cleanTab(ed.value);if(!r.groups){if(loud&&ed.value.trim())toast('Couldn’t find complete 6-line tab blocks','warn');return false}
if(r.text!==ed.value.trim()){ed.value=r.text;toast('🧹 Tidied '+r.groups+' tab block'+(r.groups>1?'s':'')+(r.skipped?' · skipped '+r.skipped+' incomplete':''),'ok')}return true}
safe(()=>{['tabEditorPlay','tabEditorSave'].forEach(id=>$(id).addEventListener('click',()=>tabNorm(false),true));
const ed=$('tabEditor');ed.addEventListener('paste',()=>setTimeout(()=>tabNorm(false),0));
const imp=f=>{if(!f)return;if(f.size>2e5){toast('That file is too big for a tab','bad');return}const r=new FileReader();r.onerror=()=>toast('Could not read that file','bad');
r.onload=()=>{ed.value=String(r.result);edMeta={title:f.name.replace(/\.[^.]+$/,'').slice(0,60)};['title','desc','tuning','skel','musicxml','artist'].forEach(k=>delete ed.dataset[k]);const m=$('tabImportMsg');if(m)m.textContent='';if(tabNorm(true))toast('📂 Imported '+f.name,'ok')};r.readAsText(f)};
$('tabEditorClear').insertAdjacentHTML('afterend','<button class="btn s" id="tabImport" type="button">📂 Import file</button><input type="file" id="tabImportFile" accept=".txt,.tab,text/plain" hidden><button class="btn s" id="tabImportXml" type="button">🎼 Import MusicXML</button><input type="file" id="tabImportXmlFile" accept=".xml,.musicxml,.mxl,application/xml,text/xml,application/vnd.recordare.musicxml+xml,application/zip,application/octet-stream" hidden>');
$('tabImport').onclick=()=>$('tabImportFile').click();$('tabImportFile').onchange=e=>{imp(e.target.files[0]);e.target.value=''};
$('tabImportXml').onclick=()=>$('tabImportXmlFile').click();$('tabImportXmlFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)xmlImp(f);e.target.value=''};
ed.addEventListener('dragover',e=>e.preventDefault());ed.addEventListener('drop',e=>{const f=e.dataTransfer&&e.dataTransfer.files[0];if(f){e.preventDefault();if(/\.(xml|musicxml|mxl)$/i.test(f.name||''))xmlImp(f);else imp(f)}})},'tab import');
