/* ── v2.13.10: browser check on load — one short line, soften controls that cannot work ── */
function browserDetect(){
 const ua=navigator.userAgent||'';
 const isFF=/Firefox\/|FxiOS\//.test(ua)||typeof InstallTrigger!=='undefined';
 const isSafari=/Safari\//.test(ua)&&!/Chrome\/|Chromium\/|CriOS\/|Edg\/|EdgiOS\/|OPR\/|OPiOS\//.test(ua);
 const pip=!!(typeof window!=='undefined'&&window.documentPictureInPicture&&typeof window.documentPictureInPicture.requestWindow==='function');
 const file=location.protocol==='file:';
 const secure=window.isSecureContext!==false;
 const gum=!!(navigator.mediaDevices&&typeof navigator.mediaDevices.getUserMedia==='function');
 const mic=!file&&secure&&gum;
 const floatOk=!isFF&&!isSafari;
 const micText=file?'Mic needs a local server.':mic?'Mic works here.':'Mic needs HTTPS or localhost.';
 const floatText=floatOk?'Floating window works here.':'Floating window needs Chrome or Edge.';
 return {file:file,secure:secure,mic:mic,pip:pip,floatOk:floatOk,isFirefox:isFF,isSafari:isSafari,line:micText+' '+floatText};
}
function browserInit(){
 const bc=browserDetect();
 const el=$('browserCheck');
 if(el){el.hidden=false;el.textContent=bc.line;el.classList.toggle('ok',bc.mic)}
 const fb=$('tabFloat');
 if(fb&&!bc.floatOk){fb.disabled=true;fb.classList.add('soft');fb.setAttribute('aria-disabled','true');fb.title='Floating window needs Chrome or Edge.'}
 if(typeof window!=='undefined')window.__gtdBrowser={state:()=>browserDetect(),init:browserInit};
}
