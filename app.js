
"use strict";

/* ---------- theme colors ---------- */
var TOOLSPY_THEMES=[["forest","Forest"],["ocean","Ocean"],["sunset","Sunset"],["grape","Grape"],["rose","Rose"],["mono","Mono"]];
function toolspyThemeName(n){for(var i=0;i<TOOLSPY_THEMES.length;i++)if(TOOLSPY_THEMES[i][0]===n)return TOOLSPY_THEMES[i][1];return null}
function applyToolspyTheme(name,save){
  if(!toolspyThemeName(name))name="forest";
  document.documentElement.setAttribute("data-theme",name);
  if(save){try{localStorage.setItem("toolspy-theme",name)}catch(e){}}
  var btn=document.getElementById("themeBtn");
  if(btn)btn.setAttribute("aria-label","Theme color: "+toolspyThemeName(name)+". Change theme color");
  var opts=document.querySelectorAll(".theme-opt");
  for(var i=0;i<opts.length;i++){var on=opts[i].getAttribute("data-theme")===name;opts[i].classList.toggle("on",on);opts[i].setAttribute("aria-pressed",on?"true":"false")}
  return name;
}
(function(){
  var saved="forest";
  try{saved=localStorage.getItem("toolspy-theme")||"forest"}catch(e){}
  applyToolspyTheme(saved,false);
  function buildPicker(){
    var bar=document.querySelector(".hbar");
    if(!bar||document.getElementById("themeBtn"))return;
    var wrap=document.createElement("div");
    wrap.className="theme-picker";
    var html='<button type="button" class="theme-btn" id="themeBtn" aria-haspopup="true" aria-expanded="false" aria-controls="themePanel" aria-label="Theme color"></button>';
    html+='<div class="theme-panel" id="themePanel" role="group" aria-label="Choose a theme color" hidden><h2>Theme color</h2><div class="theme-opts">';
    for(var i=0;i<TOOLSPY_THEMES.length;i++){
      html+='<button type="button" class="theme-opt" data-theme="'+TOOLSPY_THEMES[i][0]+'" aria-pressed="false" aria-label="'+TOOLSPY_THEMES[i][1]+' theme"><span class="theme-dot" data-theme="'+TOOLSPY_THEMES[i][0]+'" aria-hidden="true"></span>'+TOOLSPY_THEMES[i][1]+'<span class="theme-check" aria-hidden="true">&#10003;</span></button>';
    }
    html+='</div></div>';
    wrap.innerHTML=html;
    bar.appendChild(wrap);
    var btn=document.getElementById("themeBtn"),panel=document.getElementById("themePanel");
    applyToolspyTheme(document.documentElement.getAttribute("data-theme")||"forest",false);
    function setOpen(open){panel.hidden=!open;btn.setAttribute("aria-expanded",open?"true":"false")}
    btn.addEventListener("click",function(ev){ev.stopPropagation();setOpen(panel.hidden)});
    panel.addEventListener("click",function(ev){ev.stopPropagation()});
    var opts=panel.querySelectorAll(".theme-opt");
    for(var j=0;j<opts.length;j++)(function(opt){
      opt.addEventListener("click",function(){
        var name=applyToolspyTheme(opt.getAttribute("data-theme"),true);
        setOpen(false);btn.focus();
        if(typeof toast==="function")toast("Theme: "+toolspyThemeName(name));
      });
    })(opts[j]);
    document.addEventListener("click",function(){if(!panel.hidden)setOpen(false)});
    document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&!panel.hidden){setOpen(false);btn.focus()}});
  }
  if(document.querySelector(".hbar"))buildPicker();
  else document.addEventListener("DOMContentLoaded",buildPicker);
})();
/* ---------- helpers ---------- */
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmtBytes(n){if(!isFinite(n))return"—";if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(2)+" MB"}
var toastTimer=null;
function toast(msg){var t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show")},2600)}
function copyText(txt,msg){
  function done(){toast(msg||"Copied to clipboard ✓")}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done).catch(function(){fallback()})}else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}ta.remove();if(ok)done();else toast("Copy failed — select the text and copy it manually")}
}
/* In the sandboxed preview frame (opaque origin) the browser can silently
   block automatic downloads, so claiming "Download started" would be a lie.
   There, still try the download, but also open a save panel with the file
   itself: long-press/right-click to save images, copy text, view PDFs. */
function showDownloadFallback(blob,name,url){
  var old=document.querySelector(".dl-fallback");if(old)old.remove();
  var wrap=document.createElement("div");wrap.className="dl-fallback";
  var isImg=(blob.type||"").indexOf("image/")===0;
  var isText=/^(text\/|application\/json)/.test(blob.type||"");
  var isPdf=blob.type==="application/pdf";
  var body="";
  if(isImg)body='<img alt="Your file: '+esc(name)+'" src="'+url+'"><p><b>On a phone:</b> long-press the image above, then tap “Save image” / “Download image”. <b>On a computer:</b> right-click the image and choose “Save image as…”.</p>';
  else if(isPdf)body='<iframe title="Your PDF: '+esc(name)+'" src="'+url+'"></iframe><p>Your PDF is shown above. Use the viewer’s download button if it has one, or open this tool in a normal browser tab to download files directly.</p>';
  else if(isText)body='<textarea readonly aria-label="Your file contents"></textarea><p>Tap “Copy contents” and paste it wherever you need it, or select the text above and copy it manually.</p>';
  else body='<p>Open this tool in a normal browser tab to download this file directly.</p>';
  wrap.innerHTML='<div class="dl-card" role="dialog" aria-label="Save your file"><h3>💾 Save “'+esc(name)+'”</h3>'
    +'<p>This preview frame can block automatic downloads, so your file is ready here instead. If a download did start, you can close this panel.</p>'
    +body
    +'<div class="row"><button class="btn primary" data-dl-close>Done</button>'
    +(isText?'<button class="btn dark" data-dl-copy>📋 Copy contents</button>':"")
    +'<a class="btn" href="'+url+'" download="'+esc(name)+'">⬇ Try download again</a></div></div>';
  document.body.appendChild(wrap);
  if(isText)blob.text().then(function(t){var ta=wrap.querySelector("textarea");if(ta)ta.value=t}).catch(function(){});
  function close(){wrap.remove();setTimeout(function(){URL.revokeObjectURL(url)},400)}
  wrap.querySelector("[data-dl-close]").addEventListener("click",close);
  wrap.addEventListener("click",function(e){if(e.target===wrap)close()});
  var cp=wrap.querySelector("[data-dl-copy]");
  if(cp)cp.addEventListener("click",function(){var ta=wrap.querySelector("textarea");if(ta&&ta.value)copyText(ta.value,"Contents copied ✓")});
}
function downloadBlob(blob,name){
  var url=URL.createObjectURL(blob);
  var a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  if(window.origin==="null"&&location.protocol!=="file:"){showDownloadFallback(blob,name,url);toast("Your file is ready in the save panel")}
  else{setTimeout(function(){URL.revokeObjectURL(url)},800);toast("Download started ✓")}
}
function downloadText(txt,name){downloadBlob(new Blob([txt],{type:"text/plain;charset=utf-8"}),name)}
var loadedScripts={};
/* Resolve an asset path to every URL it might legitimately live at.
   In the published demo this page runs in a sandboxed frame with an
   opaque origin ('null') and may be served from a gateway URL, so a
   bare "assets/…" string can resolve against the wrong base and 404 —
   that is how OCR once failed with "Could not load library" on a real
   screen while same-origin tests passed. Candidates, in order:
   1. the relative path as written (normal hosting / Blogger),
   2. the statically-declared asset anchor's resolved href (the runtime
      rewrites static references to wherever assets are really served),
   3. a sibling of the og:image asset URL,
   4. the same path from the site root.
   blob: candidates are skipped: blob subresources are blocked from an
   opaque-origin frame ("Not allowed to load local resource"). */
function assetCandidates(src){
  var out=[],seen={};
  function add(u){if(u&&u.indexOf("blob:")!==0&&!seen[u]){seen[u]=1;out.push(u)}}
  var file=src.split("/").pop();
   try{var a0=document.querySelector('[data-asset="'+file+'"]');if(a0)add(a0.href);}catch(e){}
   add(src);
  try{
    var a=document.querySelector('[data-asset="'+file+'"]');
    if(a)add(a.href);
    var og=document.querySelector('meta[property="og:image"]');
    if(og){var c=og.getAttribute("content")||"";
      if(c.indexOf("assets/")>-1)add(c.replace(/assets\/[^/]*$/,"assets/"+file));}
  }catch(e){}
  add("/"+src.replace(/^\.?\//,""));
  return out;
}
function assetURL(src){return assetCandidates(src)[0]}
function loadScript(src){
  if(loadedScripts[src])return loadedScripts[src];
  var candidates=assetCandidates(src);
  loadedScripts[src]=new Promise(function(res,rej){
    var i=0;
    function attempt(){
      if(i>=candidates.length){
        delete loadedScripts[src];
        rej(new Error("Could not load library. Check your connection and try again."));
        return;
      }
      var s=document.createElement("script");
      s.src=candidates[i++];
      s.onload=function(){res()};
      s.onerror=function(){s.remove();attempt()};
      document.head.appendChild(s);
    }
    attempt();
  });
  return loadedScripts[src];
}
function detectContacts(text){
  var out={links:[],emails:[],phones:[]};
  if(!text)return out;
  var seen={};
  function add(arr,v){v=v.trim().replace(/[),.;]+$/,"");if(v&&!seen[v.toLowerCase()]){seen[v.toLowerCase()]=1;arr.push(v)}}
  (text.match(/https?:\/\/[^\s<>"']+|www\.[^\s<>"']+/gi)||[]).forEach(function(v){add(out.links,v)});
  (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[]).forEach(function(v){add(out.emails,v)});
  /* Phone-like: starts with + or contains a separator group, so plain
     coordinates, dates and long numbers are not reported as phones. */
  (text.match(/(\+\d[\d\s\-()]{7,}\d|\(?\d{3,4}\)?[\s\-]\d{3,4}[\s\-]\d{3,4})/g)||[]).forEach(function(v){var d=v.replace(/\D/g,"");if(d.length>=8&&d.length<=15)add(out.phones,v.trim())});
  return out;
}
function contactsHTML(text){
  var c=detectContacts(text),h="";
  function group(title,arr){if(!arr.length)return"";var s='<h4 style="margin:16px 0 4px;font-size:14px">'+title+" ("+arr.length+")</h4>";
    arr.forEach(function(v){s+='<div class="find"><span class="mono">'+esc(v)+'</span><button class="btn sm" data-copy="'+esc(v)+'">Copy</button></div>'});return s}
  h=group("🔗 Links found",c.links)+group("✉ Emails found",c.emails)+group("📞 Phone numbers found",c.phones);
  return h||'<p class="status">No links, emails or phone numbers detected in this text.</p>';
}
function wireCopyButtons(root){$$("[data-copy]",root).forEach(function(b){b.addEventListener("click",function(){copyText(b.getAttribute("data-copy"))})})}
/* dropzone: returns {el, onFile} wiring via callback */
function dropzoneHTML(id,label){
  return '<div class="drop" id="'+id+'" role="button" tabindex="0" aria-label="'+esc(label)+'"><strong>📁 Tap to choose an image</strong><span>or drag &amp; drop here · or paste a screenshot (Ctrl+V)<br>PNG, JPG, WebP, GIF, BMP — processed privately on your device</span></div>'
  +'<input type="file" id="'+id+'File" accept="image/*" hidden>';
}
function wireDropzone(root,id,onFile){
  var dz=$("#"+id,root),fi=$("#"+id+"File",root);
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){if(fi.files[0])onFile(fi.files[0]);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){var f=e.dataTransfer.files&&e.dataTransfer.files[0];if(f)onFile(f)});
  function paste(e){if(!document.body.contains(dz))return;var items=(e.clipboardData||{}).items||[];for(var i=0;i<items.length;i++){if(items[i].type.indexOf("image")===0){onFile(items[i].getAsFile());toast("Screenshot pasted ✓");break}}}
  document.addEventListener("paste",paste);
}
function loadImage(file){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(file),img=new Image();
    img.onload=function(){res({img:img,url:url,width:img.naturalWidth,height:img.naturalHeight})};
    img.onerror=function(){URL.revokeObjectURL(url);rej(new Error("That file could not be read as an image."))};
    img.src=url;
  });
}
function imgToCanvas(img,w,h){var c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);return c}
function mainColors(img,count){
  var s=90,scale=Math.min(1,s/Math.max(img.naturalWidth,img.naturalHeight));
  var c=imgToCanvas(img,Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));
  var d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,map={};
  for(var i=0;i<d.length;i+=16){if(d[i+3]<128)continue;var r=d[i]&0xE0,g=d[i+1]&0xE0,b=d[i+2]&0xE0,k=r+","+g+","+b;map[k]=(map[k]||0)+1}
  return Object.keys(map).sort(function(a,b){return map[b]-map[a]}).slice(0,count||6).map(function(k){
    var p=k.split(",").map(Number);
    function hx(n){return ("0"+Math.min(255,n+16).toString(16)).slice(-2)}
    return "#"+hx(p[0])+hx(p[1])+hx(p[2]);
  });
}
/* ---------- tool catalogue ---------- */
function icon(paths){return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>'}
var ICONS={
 text:icon('<path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2M9 20h6M12 4v16"/>'),
 spy:icon('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M8.5 11h5M11 8.5v5"/>'),
 compress:icon('<path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5M3 8l6 6M21 8l-6 6"/>'),
 resize:icon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15l6-6 4 4 3-3 5 5"/>'),
 convert:icon('<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4"/>'),
 qr:icon('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/>'),
 scan:icon('<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M3 12h18"/>'),
 lock:icon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
 count:icon('<path d="M5 4h14M5 9h14M5 14h9M5 19h6"/>'),
 casec:icon('<path d="M4 20L10 4l6 16M6 14h8M18 12v8M15 17h6"/>'),
 code:icon('<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>'),
 json:icon('<path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/>'),
 color:icon('<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="15.5" cy="10" r="1" fill="currentColor"/>'),
 unit:icon('<path d="M4 17L17 4l3 3L7 20H4zM13 8l3 3M10 11l2 2M7 14l3 3"/>'),
 crop:icon('<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/>'),
 watermark:icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 15l3-6 3 6M10.2 13h3.6"/>'),
 filter:icon('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M21 18h-1"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="19" cy="18" r="2"/>'),
 palette:icon('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18c-1.5 0-2-1-2-2s1-1.5 1-2.5S9.5 14 8 14H6a3 3 0 0 1-3-3c0-4.4 4-8 9-8z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1" fill="currentColor"/>'),
 favicon:icon('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7l1.6 3.4L17 11l-2.5 2.4.6 3.6L12 15.3 8.9 17l.6-3.6L7 11l3.4-.6z"/>'),
 pdf:icon('<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 17v-6h2a2 2 0 0 1 0 4H9M15 17v-6h1.5"/>'),
 diff:icon('<path d="M8 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M12 8v8M9 12h6"/>'),
 hashtag:icon('<path d="M9 3L7 21M17 3l-2 18M4 8h17M3 16h17"/>'),
 dedupe:icon('<path d="M5 5h14M5 10h14M5 15h9M5 20h9M18 17l4 4M22 17l-4 4"/>'),
 lorem:icon('<path d="M5 4h14M5 9h14M5 14h14M5 19h8"/>'),
 age:icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h.01M12 15h.01M16 15h.01"/>'),
 percent:icon('<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'),
 bmi:icon('<path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6.5 5.4 5.4 0 0 1 21.3 12C19 16.4 12 21 12 21z"/><path d="M4 12h4l2-3 3 6 2-3h5"/>'),
 uuid:icon('<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 12h.01M11 12h2M17 12h.01"/>'),
 morse:icon('<circle cx="5" cy="12" r="1.6" fill="currentColor"/><path d="M10 12h5M19 12h.01M5 18h5M14 18h.01M18 18h3M5 6h.01M9 6h5M18 6h.01"/>'),
 link:icon('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
 meme:icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 6.5h8M9 17.5h6"/>'),
 collage:icon('<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>'),
 gif:icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5l5 2.5-5 2.5z"/>'),
 blur:icon('<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'),
 rotate:icon('<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/>'),
 social:icon('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
 picker:icon('<path d="M14 4l6 6-9.5 9.5a2.1 2.1 0 0 1-3 0L4 16a2.1 2.1 0 0 1 0-3z"/><path d="M12 6l6 6M4 20l1.5-1.5"/>'),
 svg:icon('<path d="M12 3l8 5-8 13L4 8z"/><path d="M4 8h16M12 21L8.5 8 12 3l3.5 5z"/>'),
 tts:icon('<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
 stt:icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 findreplace:icon('<circle cx="10" cy="10" r="6"/><path d="M21 21l-5.5-5.5M7.5 10h5M10 7.5v5"/>'),
 slug:icon('<path d="M4 9h16M4 15h10"/><path d="M17 18l3-3-3-3"/>'),
 numwords:icon('<path d="M5 5h4l-2 14M13 5h6l-6 7h6"/>'),
 binary:icon('<path d="M7 4v16M5 6l2-2 2 2M15 4a3 3 0 1 1 0 6 3 3 0 1 1 0 6 3 3 0 1 1 0-12z"/>'),
 sci:icon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 18.5h7"/>'),
 emi:icon('<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M10 21v-5h4v5"/>'),
 discount:icon('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6"/>'),
 datediff:icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3M13 15h3"/>'),
 stopwatch:icon('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6M12 2v3"/>'),
 dice:icon('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="16" cy="8" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="8" cy="16" r="1.3" fill="currentColor"/><circle cx="16" cy="16" r="1.3" fill="currentColor"/>'),
 home:icon('<path d="M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6"/>'),
 chart:icon('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
 trend:icon('<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>'),
 wallet:icon('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>'),
 receipt:icon('<path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z"/><path d="M9 8h6M9 12h6"/>'),
 invoice:icon('<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 13h7M9 17h7"/>'),
 fuel:icon('<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 9l3 3v5a2 2 0 0 0 4 0V9l-3-3M8 7h4v4H8z"/>'),
 flame:icon('<path d="M12 3c1 3-2 4.5-2 7a2 2 0 0 0 4 0c0-1-.5-1.8-.5-1.8S17 10 17 14a5 5 0 0 1-10 0c0-5 4-7 5-11z"/>'),
 baby:icon('<circle cx="12" cy="8" r="4"/><path d="M5 21c0-3.5 3-6 7-6s7 2.5 7 6"/>'),
 grad:icon('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v6"/>'),
 grade:icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 12l3 3 5-6"/>'),
 keyboard:icon('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/>'),
 book:icon('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
 sparkle:icon('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/>'),
 smile:icon('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a5 5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>'),
 bulb:icon('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 4 10.5c-.7.6-1 1.3-1 2.5h-6c0-1.2-.3-1.9-1-2.5A6 6 0 0 1 12 3z"/>'),
 layers:icon('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
 pen:icon('<path d="M17 3l4 4L8 20l-5 1 1-5z"/><path d="M14.5 5.5l4 4"/>'),
 barcode:icon('<path d="M4 5v14M8 5v14M11 5v14M15 5v14M18 5v14M21 5v14"/>'),
 scissors:icon('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.8L20 19M8.5 16.2L20 5"/>'),
 organize:icon('<rect x="3" y="3" width="7" height="10" rx="1"/><rect x="14" y="3" width="7" height="10" rx="1"/><path d="M6.5 17v4M4.5 19h4M17.5 21v-4M15.5 19h4"/>'),
 hashnum:icon('<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M10.5 12l-1 7M14.5 12l-1 7M9 14.5h6M8.7 17h6"/>'),
 jpgimg:icon('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M3 17l5-4 4 3 3-2 6 4"/>'),
 arena:icon('<circle cx="7" cy="8" r="3.2"/><circle cx="17" cy="8" r="3.2"/><circle cx="12" cy="17" r="3.6"/><path d="M12 3l1.2 2.4L16 6l-2 1.9.5 2.7L12 9.3l-2.5 1.3L10 7.9 8 6l2.8-.6z"/>')
};
var TOOLS=[
 {id:"image-to-text",name:"Image to Text (OCR)",cat:"Image",icon:"text",color:"#65a30d",pop:1,keys:"ocr extract text screenshot photo scan convert image to text copy",
  desc:"Extract text from any image or screenshot. English, Bengali, Hindi, Arabic, Urdu and more — copy or download as .txt.",
  how:["Tap the upload box, drag an image in, or paste a screenshot with Ctrl+V.","Pick the language of the text in the image.","Tap “Extract Text” and wait a few seconds — English is built in; other languages download their data when needed.","Edit the result if needed, then Copy or Download .txt."],
  faq:[["Is my image uploaded?","No. Text extraction runs inside your browser. Your image never leaves your device."],["Which images work best?","Clear, straight, printed text works best — screenshots, documents and signs. Handwriting and blurry photos give weaker results."],["Why does the first scan take longer?","The built-in OCR engine loads on the first scan, so later scans in the same visit are faster."]]},
 {id:"spy-mode",name:"Spy Mode — Hidden Text Extract",cat:"Image",icon:"spy",color:"#0f766e",pop:1,keys:"spy hidden text steganography metadata exif secret extract inside image location device",
  desc:"See everything hidden inside an image: secret text, metadata, device & location info, QR codes and main colours.",
  how:["Upload or paste any image.","Tap “Run Full Spy Scan”.","Read the report: image info, colours, metadata, hidden-text scan and QR result.","Download a clean copy with all metadata removed before sharing."],
  faq:[["What can Spy Mode find?","Text hidden in file data or pixels, photo metadata (date, device, location — only if saved in the file), QR/barcodes, links, emails and phone numbers."],["Does every image hide something?","No. Most images hide nothing, and Spy Mode says so honestly. It reports only what is really inside the file."],["Is it safe to share photos?","Photos can carry location and device details. Use the Clean Copy download to strip metadata before sharing."]]},
 {id:"image-compressor",name:"Image Compressor",cat:"Image",icon:"compress",color:"#d97706",pop:1,keys:"compress reduce size kb mb shrink optimize jpg png webp",
  desc:"Reduce image file size to KB in seconds while keeping it sharp. Perfect for forms, uploads and websites.",
  how:["Upload your image.","Move the quality slider — lower means smaller file.","Check the new size, then download."],
  faq:[["How small can it get?","Often 60–90% smaller. Very low quality can look soft, so 70–85% is a good balance."],["Is quality lost?","Compression trades a little detail for size. Keep your original if you need full quality."]]},
 {id:"image-resizer",name:"Image Resizer",cat:"Image",icon:"resize",color:"#2563eb",pop:0,keys:"resize dimensions width height pixels scale enlarge shrink",
  desc:"Resize any image to exact pixels or a percentage, with aspect-ratio lock so nothing looks stretched.",
  how:["Upload your image.","Type the new width or height, or tap a percentage preset.","Download the resized image."],
  faq:[["Will my image stretch?","Not with the aspect lock on — height follows width automatically."],["Can I make an image bigger?","Yes, but enlarging cannot add real detail, so very large sizes may look soft."]]},
 {id:"image-converter",name:"Image Converter",cat:"Image",icon:"convert",color:"#7c3aed",pop:0,keys:"convert jpg png webp format change jpeg",
  desc:"Convert JPG, PNG and WebP images between formats instantly, right in your browser.",
  how:["Upload your image.","Choose the output format: JPG, PNG or WebP.","Download the converted file."],
  faq:[["Which format is smallest?","WebP is usually smallest, JPG is best for photos, PNG is best for logos and transparency."],["What happens to transparency in JPG?","JPG has no transparency, so clear areas become white."]]},
 {id:"qr-generator",name:"QR Code Generator",cat:"Utility",icon:"qr",color:"#111827",pop:1,keys:"qr code generator create link wifi text download",
  desc:"Create a QR code for any link or text, pick your colours, and download it as a PNG.",
  how:["Type or paste your link or text.","Pick size and colours.","Download the QR code PNG and share or print it."],
  faq:[["Do QR codes expire?","No. The code holds your text directly, so it works forever."],["Can I use it for Wi-Fi?","Yes — enter text in the form WIFI:S:YourName;T:WPA;P:YourPassword;; and most phones will offer to join."]]},
 {id:"qr-reader",name:"QR Code Reader",cat:"Utility",icon:"scan",color:"#0891b2",pop:0,keys:"qr reader scanner decode barcode image scan",
  desc:"Read a QR code from an image or screenshot — no camera needed. Copy the result in one tap.",
  how:["Upload or paste the image containing the QR code.","The code is decoded automatically.","Copy the result or open the link."],
  faq:[["What if it cannot read the code?","Use a sharper, larger image and make sure the whole QR square is visible."],["Does it open links automatically?","No — you see the content first and choose whether to open it. That keeps you safe."]]},
 {id:"password-generator",name:"Password Generator",cat:"Utility",icon:"lock",color:"#be185d",pop:1,keys:"password generator strong secure random create",
  desc:"Generate strong, random passwords with a strength meter. Created on your device, never sent anywhere.",
  how:["Choose length and character types.","Tap Generate.","Copy your password and save it in a password manager."],
  faq:[["Are these passwords really random?","Yes — they use your device's secure random generator, the same source browsers use for security."],["How long should a password be?","At least 12 characters; 16 or more is stronger, especially for email and banking."]]},
 {id:"word-counter",name:"Word Counter",cat:"Text",icon:"count",color:"#65a30d",pop:0,keys:"word counter count words characters sentences reading time",
  desc:"Count words, characters, sentences and reading time as you type, with top keyword density.",
  how:["Paste or type your text.","Counts update live as you write.","Check reading time and your most-used words."],
  faq:[["Is my text saved?","No. Counting happens in your browser and nothing is stored or sent."],["How is reading time worked out?","At about 200 words per minute, a comfortable average reading speed."]]},
 {id:"case-converter",name:"Case Converter",cat:"Text",icon:"casec",color:"#ea580c",pop:0,keys:"case converter uppercase lowercase title sentence capitalize text",
  desc:"Convert text to UPPERCASE, lowercase, Title Case, Sentence case and more in one tap.",
  how:["Paste your text.","Tap the case style you want.","Copy or download the result."],
  faq:[["Does it change my original text?","The box updates in place — copy first if you want to keep the original."],["What is Title Case?","Every Main Word Starts With A Capital Letter, common for headings."]]},
 {id:"base64",name:"Base64 Encode / Decode",cat:"Text",icon:"code",color:"#334155",pop:0,keys:"base64 encode decode text converter",
  desc:"Encode text to Base64 or decode Base64 back to readable text, with full Unicode support.",
  how:["Paste your text or Base64 code.","Tap Encode or Decode.","Copy the result."],
  faq:[["What is Base64 used for?","Safely carrying text or data inside emails, links and code where only plain characters are allowed."],["Is Base64 encryption?","No — anyone can decode it. Never use it to hide passwords."]]},
 {id:"json-formatter",name:"JSON Formatter",cat:"Text",icon:"json",color:"#b45309",pop:0,keys:"json formatter validator beautify minify pretty",
  desc:"Format, validate and minify JSON with clear error messages that point to the problem.",
  how:["Paste your JSON.","Tap Format to beautify, or Minify to compress.","Copy the clean result."],
  faq:[["What if my JSON has an error?","You get a message describing the problem so you can fix it quickly."],["Is my data uploaded?","No — formatting happens entirely in your browser."]]},
 {id:"color-converter",name:"Color Converter & Palette",cat:"Utility",icon:"color",color:"#db2777",pop:0,keys:"color converter hex rgb hsl palette picker shades",
  desc:"Convert colours between HEX, RGB and HSL, and get matching shades and tints instantly.",
  how:["Pick a colour or type a HEX code.","See RGB and HSL values update live.","Tap any shade to copy its HEX code."],
  faq:[["What is a HEX code?","A six-character code like #65A30D that websites use to show an exact colour."],["Can I copy a shade?","Yes — tap any swatch and its HEX code is copied."]]},
 {id:"unit-converter",name:"Unit Converter",cat:"Utility",icon:"unit",color:"#0d9488",pop:0,keys:"unit converter length weight temperature data km miles kg pounds celsius",
  desc:"Convert length, weight, temperature and data sizes instantly — km to miles, kg to pounds and more.",
  how:["Choose a category: length, weight, temperature or data.","Type a value and pick the units.","The answer updates as you type."],
  faq:[["How accurate is it?","Conversions use exact standard factors, rounded for easy reading."],["Can I swap units?","Yes — tap the swap button to reverse the conversion."]]},
 {id:"image-cropper",name:"Image Cropper",cat:"Image",icon:"crop",color:"#0f766e",pop:1,keys:"crop image cut trim aspect ratio square 1:1 16:9 profile picture",
  desc:"Crop any image with easy drag handles. Free crop or perfect 1:1, 16:9 and 9:16 shapes for posts and profiles.",
  how:["Upload your image, or tap “Try a sample image”.","Pick a shape: Free, 1:1, 16:9, 9:16, 4:5 or 3:2.","Drag the green box to move it, and drag the round corner handle to resize it.","Tap Download Cropped Image."],
  faq:[["Will cropping reduce quality?","No. The cropped area is saved at full original resolution — nothing is stretched or shrunk."],["What shape should I use for a profile picture?","1:1 (square) fits almost every profile. 9:16 fits full-screen stories and phone wallpapers."],["Is my image uploaded?","No. Cropping happens inside your browser and the file never leaves your device."]]},
 {id:"photo-filters",name:"Photo Filters & Effects",cat:"Image",icon:"filter",color:"#e11d48",pop:0,keys:"photo filter effects brightness contrast saturation grayscale sepia blur edit photo",
  desc:"Make photos pop with brightness, contrast, saturation, grayscale, sepia and blur — plus one-tap presets.",
  how:["Upload your photo, or try the sample image.","Tap a preset like Vivid, Mono or Vintage, or move the sliders yourself.","Tap Reset any time to start over.","Download your edited photo."],
  faq:[["Does editing change my original photo?","No. Your original stays untouched; you download a new edited copy."],["Which preset suits dull photos?","Vivid raises colour and contrast together. A little brightness plus saturation fixes most flat photos."],["Is my photo uploaded?","No. Filters run inside your browser."]]},
 {id:"favicon-generator",name:"Favicon Generator",cat:"Image",icon:"favicon",color:"#b45309",pop:0,keys:"favicon generator ico png website icon 16x16 32x32 apple touch icon",
  desc:"Turn any image or logo into website favicons: PNG 16, 32, 48 and 180 px, plus a real .ico file.",
  how:["Upload your logo or image — a square image works best.","Check the previews at each size.","Download the PNG sizes you need, the Apple touch icon (180 px), or the .ico file."],
  faq:[["Which sizes do I need?","16 and 32 px cover browser tabs, 48 px covers shortcuts, and 180 px is the Apple touch icon for home screens. The .ico file bundles 16, 32 and 48 px in one real ICO file."],["Will a wide logo look stretched?","No — it is centred on a square canvas without stretching, so use a square logo for the best result."],["Is my logo uploaded?","No. Icons are created inside your browser."]]},
 {id:"image-to-pdf",name:"Image to PDF Converter",cat:"PDF",icon:"pdf",color:"#dc2626",pop:1,keys:"image to pdf convert jpg png to pdf merge photos pdf maker",
  desc:"Convert one or many images into a single PDF. Choose page size and orientation, then download.",
  how:["Add one or more images, or tap “Add sample images” to test.","Pick page size (A4, Letter, or fit to image) and orientation.","Check the page list, remove any page you do not want.","Tap Create & Download PDF."],
  faq:[["Can I put many photos in one PDF?","Yes — add as many as you like; each image becomes one page, in the order you added them."],["Will my images be stretched?","No. Each image is centred on its page at its true shape, with a small margin."],["Are my images uploaded?","No. The PDF is built inside your browser, so documents stay private."]]},
 {id:"text-diff-checker",name:"Text Diff Checker",cat:"Text",icon:"diff",color:"#0369a1",pop:0,keys:"text diff checker compare two texts difference added removed lines",
  desc:"Compare two texts line by line and see exactly what was added, removed or left unchanged.",
  how:["Paste the original text in the first box.","Paste the changed text in the second box.","Tap Compare Texts — green lines were added, red lines were removed."],
  faq:[["What counts as a change?","Whole lines are compared. Editing one word marks that line as removed and added, so you can spot it fast."],["Is my text uploaded?","No. Comparison happens inside your browser."],["How much text can I compare?","Up to about 2,000 lines on each side keeps it fast on phones."]]},
 {id:"hashtag-generator",name:"Hashtag Generator",cat:"Text",icon:"hashtag",color:"#7c3aed",pop:0,keys:"hashtag generator instagram tags keywords topic social media",
  desc:"Turn keywords or a topic into ready-to-post hashtags. Pick how many, then copy them all in one tap.",
  how:["Type your keywords or topic, separated by commas.","Choose how many hashtags you want.","Tap Generate, then Copy All — or tap single tags to copy one."],
  faq:[["How many hashtags should I use?","Around 10–20 focused tags is a sensible range for most posts. More is not always better."],["Can I use phrases?","Yes — “home budget tips” becomes #HomeBudgetTips automatically."],["Are the tags relevant?","Tags are built from your own keywords plus close variations, so they stay on-topic."]]},
 {id:"duplicate-line-remover",name:"Duplicate Line Remover",cat:"Text",icon:"dedupe",color:"#0d9488",pop:0,keys:"remove duplicate lines dedupe unique lines list cleaner",
  desc:"Remove repeated lines from any list in one tap, with trim and ignore-case options and clear counts.",
  how:["Paste your list, one item per line.","Choose options: trim spaces, ignore upper/lower case, remove empty lines.","Tap Remove Duplicates, then copy or download the clean list."],
  faq:[["Which copy is kept?","The first time each line appears is kept, so your original order is preserved."],["What does ignore case do?","“Apple” and “apple” count as the same line, so only the first stays."],["Is my list uploaded?","No. Cleaning happens inside your browser."]]},
 {id:"age-calculator",name:"Age Calculator",cat:"Utility",icon:"age",color:"#65a30d",pop:1,keys:"age calculator date of birth how old years months days birthday",
  desc:"Find your exact age in years, months and days — plus total days lived and days until your next birthday.",
  how:["Pick your date of birth.","Optionally change the “calculate at” date (today is filled in).","Your exact age, total days and next birthday appear instantly."],
  faq:[["How is exact age worked out?","Full years first, then full months, then remaining days — the same way people state age, but precise to the day."],["Can I calculate age on a past or future date?","Yes — change the “calculate at” date to any day you like."],["Is my birth date stored?","No. It is calculated in your browser and never sent or saved."]]},
 {id:"percentage-calculator",name:"Percentage Calculator",cat:"Utility",icon:"percent",color:"#0891b2",pop:0,keys:"percentage calculator percent of increase decrease discount",
  desc:"All the common percentage sums: percent of a number, what percent, increase and decrease — with formulas.",
  how:["Pick the type of percentage sum.","Type your two numbers.","The answer and the formula appear instantly."],
  faq:[["How do I work out a discount?","Use “Decrease a number by a percent” — for example, 200 decreased by 15% is 170."],["What is percentage increase?","How much a value grew compared with where it started: from 80 to 100 is a 25% increase."],["Can I copy the result?","Yes — tap Copy Result to copy the full sum and answer."]]},
 {id:"bmi-calculator",name:"BMI Calculator",cat:"Utility",icon:"bmi",color:"#16a34a",pop:0,keys:"bmi calculator body mass index height weight healthy",
  desc:"Work out your Body Mass Index from height and weight, in metric or imperial, with its category.",
  how:["Choose metric (kg, cm) or imperial (lb, ft/in).","Enter your weight and height.","See your BMI, category and the healthy weight range for your height."],
  faq:[["What is a healthy BMI?","For most adults, 18.5 to 24.9 is the commonly used healthy range. Below is underweight; 25 and above is overweight."],["Is BMI exact for everyone?","No. BMI is a rough guide — muscle, age and body shape all matter. It is not medical advice; talk to a health professional for personal guidance."],["Is my data stored?","No. The calculation runs in your browser only."]]},
 {id:"uuid-generator",name:"UUID Generator",cat:"Utility",icon:"uuid",color:"#334155",pop:0,keys:"uuid generator guid random v4 bulk unique id",
  desc:"Generate random version-4 UUIDs in bulk using your device's secure random source. Copy or download.",
  how:["Choose how many UUIDs you need (1–100).","Tap Generate UUIDs.","Copy them all, tap one to copy it, or download as .txt."],
  faq:[["What is a UUID?","A 128-bit unique ID like 550e8400-e29b-41d4-a716-446655440000, used to label records without clashes."],["Are these truly random?","Yes — version 4 UUIDs from your device's secure random generator, the same source browsers use for security."],["Can two UUIDs collide?","Practically never. The random space is so large that duplicates are effectively impossible."]]},
 {id:"url-encoder",name:"URL Encoder / Decoder",cat:"Utility",icon:"link",color:"#2563eb",pop:0,keys:"url encoder decoder percent encoding encodeURIComponent link",
  desc:"Encode text safely for links or decode percent-encoded URLs, in component or full-URL mode.",
  how:["Paste your text or encoded URL.","Choose component mode (one value) or full-URL mode (whole link).","Tap Encode or Decode, then copy the result."],
  faq:[["Component or full-URL mode?","Component mode encodes everything special, including / and ?. Full-URL mode keeps the link structure readable and only encodes unsafe characters."],["What does %20 mean?","It is a space in percent-encoding. This tool converts those codes back to readable text."],["What if decoding fails?","A broken % code shows a clear error so you can fix the input."]]}
,
 {id:"meme-generator",name:"Meme Generator",cat:"Image",icon:"meme",color:"#e11d48",pop:1,keys:"meme generator top bottom text funny caption image maker",
  desc:"Add classic top and bottom meme text to any image. Choose size and colour, then download a PNG.",
  how:["Upload your image, or tap “Try a sample image”.","Type the top text and bottom text.","Adjust text size and colour — the preview updates live.","Tap Download Meme PNG."],
  faq:[["What makes meme text readable?","Big bold letters with a dark outline stay readable on any photo. Keep the outline on for busy images."],["Can I use only top text?","Yes — leave the bottom box empty and only the top text is drawn."],["Is my image uploaded?","No. The meme is drawn inside your browser."]]},
 {id:"gif-maker",name:"GIF Maker",cat:"Image",icon:"gif",color:"#db2777",pop:1,keys:"gif maker animated gif create frames animation maker",
  desc:"Turn a set of images into a real looping animated GIF. Set the frame speed and size, then download.",
  how:["Add at least 2 images — they become the animation frames in order.","Set frame delay (speed) and GIF width.","Tap Create & Download GIF.","Open the downloaded file to see it loop."],
  faq:[["Is the GIF really animated?","Yes — a true animated GIF89a file that loops forever, made entirely in your browser."],["What frame delay should I use?","500 ms per frame is a calm slideshow. 100–200 ms feels like fast animation."],["Why 256 colours?","That is the GIF format limit. Colours are matched as closely as possible."]]},
 {id:"blur-pixelate-image",name:"Blur / Pixelate Image",cat:"Image",icon:"blur",color:"#0369a1",pop:0,keys:"blur image pixelate censor hide face privacy mosaic blur photo",
  desc:"Hide faces, plates or private details. Blur or pixelate the whole image or just a selected area.",
  how:["Upload your image, or try the sample image.","Choose Blur or Pixelate, and whole image or selected area.","Drag the green box over the part to hide and set the strength.","Download the protected image."],
  faq:[["Blur or pixelate — which hides better?","Strong pixelate is hardest to undo. Use a high strength for faces and number plates."],["Can I hide more than one area?","Download once, then run the result through again for a second area."],["Is my image uploaded?","No — important for private photos. Everything happens on your device."]]},
 {id:"social-media-resizer",name:"Social Media Image Resizer",cat:"Image",icon:"social",color:"#2563eb",pop:0,keys:"social media resize instagram post story youtube thumbnail facebook x pinterest exact size",
  desc:"Resize to exact platform sizes — posts, stories, thumbnails and pins. Crop to fill or fit with background.",
  how:["Upload your image, or try the sample image.","Pick the exact size preset you need.","Choose Crop to fill (no bars) or Fit whole image (background bars).","Download at the exact pixel size."],
  faq:[["Crop or fit — which should I choose?","Crop fills the whole frame and trims edges. Fit shows your whole image with background colour filling the rest."],["Is the download really the exact size?","Yes — for example a story preset downloads at exactly 1080 × 1920 px."],["Is my image uploaded?","No. Resizing happens inside your browser."]]},
 {id:"svg-to-png",name:"SVG to PNG Converter",cat:"Image",icon:"svg",color:"#65a30d",pop:0,keys:"svg to png converter vector logo transparent convert",
  desc:"Convert SVG logos and icons to PNG at the size you need, keeping the transparent background.",
  how:["Upload an .svg file, paste SVG code, or try the sample SVG.","Choose the PNG width.","Tap Convert & Download PNG."],
  faq:[["Does transparency stay?","Yes. Clear areas of the SVG stay clear in the PNG — no white box."],["How big can I make it?","SVG is vector, so it stays sharp at any size. Pick up to 4096 px wide."],["My SVG uses outside fonts or images — will they show?","Only what is inside the SVG file itself is drawn, for safety and privacy."]]},
 {id:"text-to-speech",name:"Text to Speech",cat:"Text",icon:"tts",color:"#0891b2",pop:0,keys:"text to speech read aloud voice narrator tts listen",
  desc:"Hear any text read aloud in your browser voice. Pick a voice and set speed and pitch.",
  how:["Type or paste your text, or use the sample sentence.","Pick a voice and set speed and pitch.","Tap Play to listen; Pause, Resume and Stop control playback."],
  faq:[["Which voices can I use?","The voices installed on your device and browser. The list appears automatically."],["Is my text sent anywhere?","Speech is produced by your browser and device. This page sends nothing."],["Why is there no sound?","Check device volume, then try Play again. Some browsers need a tap first — Play is that tap."]]},
 {id:"speech-to-text",name:"Speech to Text",cat:"Text",icon:"stt",color:"#be185d",pop:0,keys:"speech to text voice typing dictation microphone transcribe stt",
  desc:"Dictate with your microphone and get written text. Copy or download your transcript.",
  how:["Tap Start Listening and allow microphone access when asked.","Speak clearly — words appear as you talk.","Tap Stop, then copy or download the transcript."],
  faq:[["Why does it ask for the microphone?","Your browser needs permission before any page can hear you. You can refuse; nothing is recorded by this page."],["It says my browser is not supported — why?","Voice recognition is built into only some browsers. Try a recent Chrome or Edge if yours lacks it."],["Is my voice stored?","This page stores nothing. Recognition is handled by your browser service."]]},
 {id:"find-and-replace",name:"Find & Replace",cat:"Text",icon:"findreplace",color:"#0369a1",pop:0,keys:"find and replace text search replace all count matches",
  desc:"Find every match in your text and replace them all at once, with a live match count.",
  how:["Paste your text.","Type what to find and what to replace it with — matches are counted live.","Tap Replace All, then copy the result."],
  faq:[["What does match case do?","With match case on, “Cat” and “cat” are different. Off, both are replaced."],["What is whole word?","Only complete words match, so replacing “cat” will not touch “category”."],["Is my text uploaded?","No. Replacing happens inside your browser."]]},
 {id:"slug-generator",name:"Slug Generator",cat:"Text",icon:"slug",color:"#0f766e",pop:0,keys:"slug generator url slug permalink seo friendly url",
  desc:"Turn any title into a clean URL slug for blogs and pages, with separator and length options.",
  how:["Type or paste your title.","Choose hyphen or underscore, and options like removing small words.","Copy the slug into your blog or page link."],
  faq:[["What is a slug?","The readable part of a link, like my-first-post in example.com/my-first-post."],["What happens to accents?","Letters like é become e, so links stay clean and safe everywhere."],["Why remove small words?","Shorter slugs are easier to read and share. It is optional."]]},
 {id:"scientific-calculator",name:"Scientific Calculator",cat:"Utility",icon:"sci",color:"#111827",pop:0,keys:"scientific calculator sin cos tan log sqrt power expression maths",
  desc:"A full scientific calculator: trig, logs, roots and powers, with degree/radian mode and history.",
  how:["Type an expression or tap the keys, for example sin(30)+sqrt(16).","Tap = or press Enter for the answer.","Tap any history result to reuse it."],
  faq:[["Degrees or radians?","Use DEG for everyday angles like sin(30) = 0.5. RAD is for advanced maths."],["What does ^ mean?","Power: 2^10 means 2 to the power of 10, which is 1024."],["Is my calculation sent anywhere?","No. A safe built-in parser works it out on your device."]]},
 {id:"emi-loan-calculator",name:"EMI Loan Calculator",cat:"Utility",icon:"emi",color:"#16a34a",pop:0,keys:"emi calculator loan monthly payment interest mortgage instalment",
  desc:"Work out your monthly loan payment (EMI), total interest and total payable from amount, rate and time.",
  how:["Enter the loan amount and yearly interest rate.","Set the loan time in months or years.","See monthly payment, total interest and total payable instantly."],
  faq:[["How is EMI worked out?","With the standard reducing-balance formula banks use: each month you pay interest on what is still owed."],["Is this the exact amount my bank will charge?","It is a close estimate. Fees, insurance and exact day counts can change the real figure — confirm with your lender."],["Is my data stored?","No. The calculation runs in your browser only."]]},
 {id:"discount-calculator",name:"Discount Calculator",cat:"Utility",icon:"discount",color:"#ea580c",pop:0,keys:"discount calculator percent off sale price tax savings",
  desc:"See the final price after a percentage discount, how much you save, and optional tax on top.",
  how:["Enter the original price.","Enter the discount percent, and tax percent if it applies.","See your savings and the final price instantly."],
  faq:[["Is tax added before or after discount?","After the discount, the way most shops bill it."],["Can I check a double discount?","Run the final price through again with the second percent."],["Is my data stored?","No. It is calculated in your browser."]]},
 {id:"date-difference-calculator",name:"Date Difference Calculator",cat:"Utility",icon:"datediff",color:"#2563eb",pop:0,keys:"date difference calculator days between dates weeks months years",
  desc:"Count the exact days, weeks, months and years between any two dates.",
  how:["Pick the start date and end date.","See total days, weeks, and the years-months-days breakdown instantly.","Swap the dates any time with one tap."],
  faq:[["Are both end days counted?","The count is the gap between the dates, so the same date twice is 0 days."],["How are months counted?","By the calendar: 15 Jan to 15 Feb is exactly 1 month, whatever the day count."],["Is my data stored?","No. Dates are compared in your browser only."]]},
 {id:"stopwatch-timer",name:"Stopwatch & Timer",cat:"Utility",icon:"stopwatch",color:"#b45309",pop:0,keys:"stopwatch timer countdown laps clock alarm",
  desc:"A precise stopwatch with laps, plus a countdown timer with a clear finish signal.",
  how:["Stopwatch: tap Start, Lap to record split times, Pause and Reset as needed.","Timer: set minutes and seconds or tap a preset.","Tap Start — you get a clear signal when time is up."],
  faq:[["How precise is the stopwatch?","It shows hundredths of a second and keeps true time even if the display refreshes slowly."],["Will the timer beep?","Yes, a short beep plus an on-screen “Time is up” message, if your sound is on."],["Does it keep running if I switch tools?","Keep this tool open while timing; leaving the tool stops the display."]]},
 {id:"mortgage-calculator",name:"Mortgage Calculator",cat:"Finance",icon:"home",color:"#0f766e",pop:1,isNew:1,keys:"mortgage calculator home loan monthly payment house interest down payment",
  desc:"Work out your monthly home-loan payment, total interest and payoff summary from price, deposit, rate and term.",
  how:["Enter the home price and your down payment.","Add the yearly interest rate and loan term in years.","Optionally add yearly tax, insurance and HOA fees.","See the monthly payment, total interest and payoff summary update instantly."],
  faq:[["What is included in the monthly payment?","Principal and interest, plus tax, insurance and HOA if you enter them — shown as separate lines so you can see the split."],["Is this an exact quote?","No. It is a plain estimate using the standard loan formula. Fees and exact terms can change the real payment, so confirm figures with your lender."],["Is my data stored?","No. Everything is calculated in your browser."]]},
 {id:"compound-interest-calculator",name:"Compound Interest Calculator",cat:"Finance",icon:"chart",color:"#16a34a",pop:0,isNew:1,keys:"compound interest calculator savings growth investment monthly contribution",
  desc:"See how savings grow with compound interest and monthly contributions, with a year-by-year table.",
  how:["Enter your starting amount and monthly contribution.","Add the yearly interest rate and number of years.","Pick how often interest compounds.","Read the final balance, interest earned and the year-by-year table."],
  faq:[["What is compound interest?","Interest earned on both your money and past interest, so growth speeds up over time."],["Does it assume a fixed rate?","Yes. Real returns vary, so treat the result as an illustration, not a promise."],["Is my data stored?","No. The maths runs in your browser only."]]},
 {id:"roi-calculator",name:"ROI Calculator",cat:"Finance",icon:"trend",color:"#65a30d",pop:0,isNew:1,keys:"roi calculator return on investment profit percent annualised",
  desc:"Calculate return on investment as a percentage and money gain, with optional annualised return.",
  how:["Enter the initial value and the final value.","Optionally enter how many years it took.","Read the gain, ROI percentage and annualised return."],
  faq:[["What does ROI mean?","Return on investment: the gain compared with what you put in, shown as a percentage."],["What is annualised return?","The average yearly growth rate that would produce the same result over the period."],["Can ROI be negative?","Yes — if the final value is lower, the result shows the loss clearly."]]},
 {id:"salary-calculator",name:"Salary Calculator",cat:"Finance",icon:"wallet",color:"#2563eb",pop:0,isNew:1,keys:"salary calculator hourly weekly monthly yearly pay wage convert",
  desc:"Convert pay between hourly, weekly, monthly and yearly using your hours per week and weeks per year.",
  how:["Enter a pay amount and choose whether it is hourly, weekly, monthly or yearly.","Set your hours per week and weeks per year.","See the equivalent pay for every period at once."],
  faq:[["How is monthly pay worked out?","Yearly pay divided by 12, so monthly figures match the yearly total exactly."],["Does it include tax?","No. This converts gross pay between periods; tax depends on your own situation."],["Is my data stored?","No. Nothing leaves your browser."]]},
 {id:"vat-sales-tax-calculator",name:"VAT / Sales Tax Calculator",cat:"Finance",icon:"receipt",color:"#7c3aed",pop:0,isNew:1,keys:"vat calculator sales tax add remove tax percentage net gross",
  desc:"Add tax to a price, or remove tax from a total to find the net amount — any rate, instantly.",
  how:["Choose Add Tax or Remove Tax.","Enter the amount and the tax rate.","Read the net amount, tax amount and total."],
  faq:[["How is tax removed from a total?","The total is divided by 1 plus the rate, so a total of 120 at 20% gives 100 net plus 20 tax."],["Which rate should I use?","Use the rate that applies to your sale or purchase; the calculator works with any rate."],["Is my data stored?","No. Calculations stay in your browser."]]},
 {id:"invoice-generator",name:"Invoice Generator",cat:"Finance",icon:"invoice",color:"#0369a1",pop:1,isNew:1,keys:"invoice generator bill maker pdf download freelance business tax discount",
  desc:"Create a clean invoice with line items, tax and discount, preview it, and download a real PDF.",
  how:["Fill in your details and your client's details.","Add line items with quantity and price.","Set discount and tax percentages and pick a currency symbol.","Check the preview, then download the PDF invoice."],
  faq:[["Is the download a real PDF?","Yes — a proper PDF file you can email or print, created entirely in your browser."],["How are totals calculated?","Subtotal first, then discount, then tax on the discounted amount."],["Is my business data uploaded?","No. The invoice is built on your device and nothing is stored."]]},
 {id:"calorie-tdee-calculator",name:"Calorie / TDEE Calculator",cat:"Utility",icon:"flame",color:"#e11d48",pop:0,isNew:1,keys:"calorie calculator tdee bmr daily calories weight loss maintenance",
  desc:"Estimate your daily calorie needs (BMR and TDEE) with maintain, lose and gain targets.",
  how:["Enter age, sex, weight and height.","Pick your activity level.","Read your BMR, daily needs and calorie targets."],
  faq:[["What formula is used?","The Mifflin-St Jeor equation, a widely used estimate of resting calorie needs."],["Is this medical advice?","No. It is a general estimate only. Talk to a qualified professional for personal health guidance."],["Why is my target different from another site?","Activity multipliers and rounding differ slightly between calculators."]]},
 {id:"pregnancy-due-date-calculator",name:"Pregnancy Due Date Calculator",cat:"Utility",icon:"baby",color:"#db2777",pop:0,isNew:1,keys:"pregnancy due date calculator estimated delivery date weeks trimester",
  desc:"Estimate a due date from the first day of the last period, with current week and trimester.",
  how:["Pick the first day of the last period.","Adjust the average cycle length if it is not 28 days.","See the estimated due date, current week and days remaining."],
  faq:[["How is the due date estimated?","280 days from the last period, adjusted for cycle length — the standard estimate."],["How accurate is it?","Only an estimate. Most babies arrive within a few weeks either side; scans give a better date."],["Is this medical advice?","No. For care and personal guidance, please see a qualified health professional."]]},
 {id:"gpa-calculator",name:"GPA Calculator",cat:"Utility",icon:"grad",color:"#2563eb",pop:0,isNew:1,keys:"gpa calculator grade point average credits semester cumulative college",
  desc:"Calculate semester GPA from courses, credits and letter grades, plus your cumulative GPA.",
  how:["Add each course with its credits and letter grade.","Optionally enter your previous cumulative credits and GPA.","Read your semester GPA and updated cumulative GPA."],
  faq:[["What scale is used?","A generic 4.0 scale: A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0, with plus and minus steps."],["How is GPA weighted?","By credits — a 4-credit course counts more than a 1-credit course."],["Is my data stored?","No. Grades never leave your browser."]]},
 {id:"grade-calculator",name:"Grade Calculator",cat:"Utility",icon:"grade",color:"#0d9488",pop:0,isNew:1,keys:"grade calculator final exam needed weighted categories target grade",
  desc:"Find your current weighted grade and exactly what you need on the final exam to hit your target.",
  how:["Add each graded category with its weight and your grade.","Enter the final exam weight and your target grade.","See your current grade and the final-exam score needed."],
  faq:[["What if the needed score is over 100?","The calculator says so honestly — that target cannot be reached, and shows the best possible result."],["Should weights add up to 100?","Yes, including the final exam. A warning appears if they do not."],["Is my data stored?","No. Everything is worked out on your device."]]},
 {id:"citation-generator",name:"Citation Generator",cat:"Text",icon:"book",color:"#92400e",pop:0,isNew:1,keys:"citation generator apa mla chicago bibliography reference book website",
  desc:"Create book and website citations in APA, MLA and Chicago styles, ready to copy.",
  how:["Choose Book or Website.","Fill in the author, year, title and source details.","Copy the citation in the style you need."],
  faq:[["Which styles are included?","APA (7th), MLA (9th) and Chicago (17th) bibliography formats."],["Should I double-check citations?","Yes — always check against your institution's guide, as small requirements vary."],["Is my data stored?","No. Citations are formatted in your browser."]]},
 {id:"fancy-text-generator",name:"Fancy Text Generator",cat:"Text",icon:"sparkle",color:"#9333ea",pop:0,isNew:1,keys:"fancy text generator stylish fonts unicode bold script copy paste",
  desc:"Turn plain text into stylish Unicode fonts — bold, script, circled and more — tap to copy.",
  how:["Type or paste your text.","Browse the styles as they update live.","Tap Copy on the style you like and paste it anywhere."],
  faq:[["Is this a real font?","No — these are special Unicode characters, so they paste into most apps and profiles."],["Why do some letters look plain?","A few styles have no symbol for certain letters or numbers, so the plain character is kept."],["Is my text stored?","No. Conversion happens on your device."]]},
 {id:"merge-pdf",name:"Merge PDF",cat:"PDF",icon:"layers",color:"#dc2626",pop:1,isNew:1,keys:"merge pdf combine pdf files join documents pdf merger",
  desc:"Combine several PDF files into one, in your chosen order. Private — files never leave your device.",
  how:["Add two or more PDF files, or tap “Try sample PDFs” to test.","Reorder with the up and down buttons, or remove a file.","Tap Merge & Download to get one combined PDF."],
  faq:[["Are my PDFs uploaded?","No. Merging happens inside your browser, so documents stay private."],["What about password-protected PDFs?","Encrypted files cannot be merged here — remove the password first, then try again."],["Will quality change?","No. Pages are copied as they are, without recompression."]]},
 {id:"signature-generator",name:"Signature Generator",cat:"Image",icon:"pen",color:"#111827",pop:0,isNew:1,keys:"signature generator draw sign transparent png electronic signature maker",
  desc:"Draw your signature with mouse or touch and download it as a transparent PNG for documents.",
  how:["Draw in the box with your mouse or finger.","Adjust pen colour and thickness, undo or clear as needed.","Download the transparent PNG and place it on your document."],
  faq:[["Is the background really transparent?","Yes. Only your pen strokes are saved, so it sits cleanly on any document."],["What size is the download?","900 × 360 pixels, large enough to stay sharp when scaled down."],["Is my signature uploaded?","No. It is drawn and saved entirely on your device."]]},
 {id:"barcode-generator",name:"Barcode Generator",cat:"Utility",icon:"barcode",color:"#0f766e",pop:0,isNew:1,keys:"barcode generator code 128 label png svg product code",
  desc:"Create Code 128 barcodes with correct checksum, optional text label, PNG and SVG downloads.",
  how:["Type the text or number to encode.","Choose whether to show the text label under the bars.","Download the barcode as PNG or SVG."],
  faq:[["Which characters can I encode?","Letters, numbers and common symbols (printable ASCII), up to 60 characters."],["What is the checksum?","A built-in check value scanners use to confirm the barcode read correctly — it is added automatically."],["PNG or SVG?","PNG for documents and labels; SVG for print, as it scales without blurring."]]},
 {id:"random-name-picker",name:"Random Name Picker",cat:"Utility",icon:"arena",color:"#c026d3",pop:0,isNew:1,keys:"random name picker name picker winner names draw raffle giveaway classroom choose random name generator wheel arena last one standing elimination fairness fingerprint upload csv txt tsv import name list unlimited",
  desc:"Paste or upload an unlimited name list into the Name Arena — names are knocked out round by round until the last one standing wins, with a Fairness Fingerprint recorded before the draw.",
  how:["Type or paste names in the box, one per line — comma-separated lists work too. Or upload a .txt, .csv or .tsv name list file (drag-and-drop works too): there is no name limit set by this tool, and the file never leaves your browser.","Check the Fairness Fingerprint: your exact list is recorded in a draw code before the draw starts — if the list were changed afterwards, its fingerprint would not match.","Choose how many winners and a speed, then tap “Start Arena Draw”. Names are knocked out round by round — the last name(s) standing win.","Copy the result summary with its draw ID and fingerprint, then draw again or restore the full list."],
  faq:[["How is the winner chosen fairly?","Before the draw, the entrants are shuffled with your device secure random source to set a secret elimination order. Names are knocked out in that order, so every entrant has exactly the same chance of being among the last standing."],["What is the Fairness Fingerprint?","A SHA-256 fingerprint of your exact entrant list plus a random draw ID, shown before the draw starts. The same code is shown with the winner afterwards, so anyone can check the list was not changed mid-draw: a changed list produces a different fingerprint."],["Can I pick more than one winner?","Yes. Set “How many winners” and elimination stops when exactly that many names remain. Winners are always different names — nobody wins twice in one draw."],["What does “Remove winner after picking” do?","Each winner is taken out of the list for the next draw, so repeat draws never repeat a winner. Tap “Restore full list” to put everyone back."],["Which files can I upload?",".txt (one name per line), .csv and .tsv (the first column of each row is used, quoted names containing commas are handled, and a header row like “name” is skipped). Choose Replace or Append before uploading into a list you already have."],["Is there a limit on how many names I can add?","No limit is set by this tool — paste or upload as many names as you like. Very large lists switch to a summary view and the arena shows a sample of cards with a live counter, so the page stays smooth. The only practical ceiling is your own device memory."],["Are my names uploaded or saved?","No. Names and files stay in your browser only — an uploaded file is read on your device, never sent to a server, and the list is not saved between visits. Copy or download the winners and result summary if you want to keep them."]]},
 {id:"split-pdf",name:"Split PDF",cat:"PDF",icon:"scissors",color:"#dc2626",pop:1,isNew:1,keys:"split pdf extract pages separate pdf page range divide pdf splitter",
  desc:"Split a PDF by page ranges like 1-3, 5 — extract pages into one new PDF, save each range separately, or split every page into its own file.",
  how:["Add your PDF, or tap “Try sample PDF” to test with a 5-page sample.","Type the pages you want, for example 1-3, 5.","Choose: one PDF with those pages, a ZIP with one PDF per range, or a ZIP with every page separate.","Download the result — everything happens in your browser, nothing is uploaded."],
  faq:[["Are my PDFs uploaded?","No. Splitting runs inside your browser, so your document never leaves your device — unlike server-based splitters that receive your file."],["What page ranges can I type?","Single pages and ranges separated by commas, like 1-3, 5, 8-10. Pages come out in the order you type them."],["What about password-protected PDFs?","Encrypted PDFs cannot be split here. Remove the password in the app that created it, then try again."]]},
 {id:"compress-pdf",name:"Compress PDF",cat:"PDF",icon:"compress",color:"#b91c1c",pop:1,isNew:1,keys:"compress pdf reduce pdf size shrink pdf smaller file optimize pdf compressor",
  desc:"Reduce PDF file size in your browser: re-save optimized and optionally downscale embedded images. See exact before/after sizes — no upload.",
  how:["Add your PDF, or tap “Try sample PDF” for a photo-heavy sample that compresses well.","Pick a level: Light keeps quality, Balanced shrinks images to 1600 px, Strong to 1100 px.","Tap Compress and compare the before/after sizes shown.","Download the smaller file. If it is not smaller, the tool says so and offers your original instead."],
  faq:[["How much smaller will my PDF get?","Photo-heavy PDFs can shrink a lot; text-only PDFs are already small and may barely change. The tool always shows exact before/after sizes and never claims a saving it did not make."],["Will quality drop?","Light level does not touch images. Balanced and Strong re-encode embedded photos at a smaller size, which can soften very detailed images — that trade-off is what makes the file smaller."],["Is my PDF uploaded?","No. Compression happens on your device. That also means very large files are limited by your phone or computer memory — files up to 100 MB are accepted."]]},
 {id:"pdf-to-jpg",name:"PDF to JPG",cat:"PDF",icon:"jpgimg",color:"#ea580c",pop:0,isNew:1,keys:"pdf to jpg convert pdf pages to images pdf to image extract pages jpg png",
  desc:"Convert PDF pages to JPG images at the size and quality you choose. Download pages one by one or all together as a ZIP.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Choose image size and JPG quality, and optionally limit to certain pages like 1-3.","Tap Convert Pages and preview every page as an image.","Download single pages, or tap Download All as ZIP."],
  faq:[["What size are the JPGs?","At 1× a page renders at about 72 DPI (an A4 page is roughly 595 × 842 px). 2× doubles that for sharper images and bigger files."],["Can I convert only some pages?","Yes — type pages like 2, 4-6, or leave the box empty to convert every page."],["Is my PDF uploaded?","No. Pages are rendered inside your browser, so documents stay private."]]},
 {id:"rotate-pdf",name:"Rotate PDF",cat:"PDF",icon:"rotate",color:"#be123c",pop:0,isNew:1,keys:"rotate pdf turn pages sideways fix pdf orientation 90 180 270 degrees",
  desc:"Rotate PDF pages 90°, 180° or 270° — all pages at once or only the pages you pick. Fix sideways scans in seconds, no upload.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Pick the turn: 90°, 180° or 270° clockwise.","Choose all pages, or type selected pages like 2, 4-5.","Tap Rotate & Download."],
  faq:[["Does rotating reduce quality?","No. Only the page rotation setting changes; text and images are untouched."],["Can I rotate one page only?","Yes — choose “Selected pages” and type its page number."],["Is my PDF uploaded?","No. Rotation happens in your browser."]]},
 {id:"organize-pdf",name:"Organize PDF",cat:"PDF",icon:"organize",color:"#9f1239",pop:0,isNew:1,keys:"organize pdf reorder pages delete pdf pages rearrange extract pages sort pdf",
  desc:"See every PDF page as a thumbnail, reorder pages, delete the ones you do not need, or extract selected pages into a new PDF.",
  how:["Add your PDF, or tap “Try sample PDF” — page thumbnails appear.","Move pages with the ← → buttons (or drag on a computer), delete pages, or tick pages to extract.","Tap Download Organized PDF for the new order, or Extract Selected for ticked pages only."],
  faq:[["Can I delete pages?","Yes — tap Delete on a page thumbnail. The last remaining page cannot be deleted, so you never end up with an empty PDF."],["Is there a page limit?","Thumbnails are rendered for PDFs up to 200 pages so phones stay responsive. For bigger files, split the PDF first."],["Is my PDF uploaded?","No. Thumbnails and the new PDF are made on your device."]]},
 {id:"watermark-pdf",name:"Watermark PDF",cat:"PDF",icon:"watermark",color:"#c2410c",pop:0,isNew:1,keys:"watermark pdf add text watermark confidential draft stamp pdf overlay",
  desc:"Stamp a text watermark like CONFIDENTIAL or DRAFT on every PDF page, with size, transparency, angle and position controls.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Type your watermark text and set size, transparency, angle, colour and position.","Tap Add Watermark & Download."],
  faq:[["Can the watermark be removed later?","It is drawn into each page, so it cannot be switched off with one click — but determined editing can remove almost anything from a PDF. Treat it as a clear label, not copy protection."],["Which letters can I use?","Letters, numbers and common symbols. Characters outside that set are replaced so the file never breaks."],["Is my PDF uploaded?","No. The watermark is added in your browser."]]},
 {id:"add-page-numbers",name:"Add Page Numbers to PDF",cat:"PDF",icon:"hashnum",color:"#b45309",pop:0,isNew:1,keys:"add page numbers pdf number pages footer pagination page 1 of n",
  desc:"Add page numbers to a PDF — 1, Page 1 or 1 of N — at the top or bottom, with a custom start number and skip-first-page option.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Choose position and format, set the starting number, and tick “Skip first page” for cover pages.","Tap Add Numbers & Download."],
  faq:[["How does “Skip first page” count?","The first page gets no number, but counting still starts there — so with start number 1, the second page shows 2. That keeps cover pages clean while totals stay true."],["Can I start at a different number?","Yes. Set any start number, useful when a document continues from another file."],["Is my PDF uploaded?","No. Numbers are added on your device."]]},
 {id:"crop-pdf",name:"Crop PDF",cat:"PDF",icon:"crop",color:"#a16207",pop:0,isNew:1,keys:"crop pdf trim margins cut pdf pages remove white borders crop box",
  desc:"Crop PDF page margins by percentage or points — all pages or selected pages. Trim white borders from scans and slides.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Enter how much to trim from each side, as a percentage or in points.","Choose all pages or selected pages, then tap Crop & Download."],
  faq:[["Is cropped content deleted?","Cropping sets the visible page area; most readers hide everything outside it. The underlying content can still exist in the file, so do not use crop to hide secrets — delete those pages or cover them properly instead."],["Percent or points?","Percent scales with each page size. Points are exact print units (72 points = 1 inch)."],["Is my PDF uploaded?","No. Cropping happens in your browser."]]},
 {id:"pdf-to-text",name:"PDF to Text",cat:"PDF",icon:"text",color:"#15803d",pop:0,isNew:1,keys:"pdf to text extract text from pdf copy text pdf converter txt",
  desc:"Extract the embedded text from a PDF, page by page. Copy it or download a .txt file — privately, with no upload.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Text appears automatically, grouped by page.","Copy the text or download it as a .txt file."],
  faq:[["Why is my PDF text empty?","Scanned or photo-based PDFs contain pictures of pages, not embedded text. Convert a page with PDF to JPG, then run it through Image to Text (OCR) instead."],["Will formatting be kept?","Lines and page breaks are kept as closely as the file allows, but columns and tables may run together — the words are exact, the layout is approximate."],["Is my PDF uploaded?","No. Text is read inside your browser."]]},
 {id:"sign-pdf",name:"Sign PDF",cat:"PDF",icon:"pen",color:"#0f766e",pop:0,isNew:1,keys:"sign pdf add signature to pdf draw signature sign document online free",
  desc:"Draw or type your signature, drag it to the right spot on the page, and download the signed PDF. Self-signing, no upload, no account.",
  how:["Add your PDF, or tap “Try sample PDF” to test.","Draw your signature in the box, or type your name to create one.","Pick the page, drag the signature on the preview to position it, and set its size.","Tap Sign & Download PDF."],
  faq:[["Is this a legal e-signature service?","No. This places your handwritten-style signature image onto the PDF, like signing a printout and scanning it. It does not create a certified digital signature or send signing requests to other people — for contracts that need that, use a dedicated e-signature provider."],["Is my signature uploaded or stored?","No. It is drawn and placed entirely on your device and is not saved between visits."],["Can I sign more than one page?","Sign one page, download, then add the signed file again to sign another page."]]}
,
 {id:"csv-to-json",name:"CSV to JSON Converter",cat:"Developer",icon:"json",color:"#0369a1",pop:0,isNew:1,keys:"csv to json converter spreadsheet data parse",
  desc:"Convert CSV data to clean JSON in your browser. Handles quoted fields, commas and headers.",
  how:["Paste CSV text or drop a .csv file.","Check the header row option.","Tap Convert, then copy or download the JSON."],
  faq:[["Is my data uploaded?","No. Conversion runs entirely in your browser."],["Are numbers kept as numbers?","Yes — numeric and true/false values are converted automatically."]]},
 {id:"json-to-csv",name:"JSON to CSV Converter",cat:"Developer",icon:"json",color:"#0e7490",pop:0,isNew:1,keys:"json to csv converter spreadsheet export data",
  desc:"Turn a JSON array into a CSV spreadsheet file, with proper quoting for commas and quotes.",
  how:["Paste a JSON array of objects.","Tap Convert.","Copy the CSV or download it as a .csv file."],
  faq:[["What JSON shape works?","An array of objects, like [{\"name\":\"A\",\"age\":3}]. Columns come from all keys found."],["Is my data uploaded?","No. Everything runs in your browser."]]},
 {id:"regex-tester",name:"Regex Tester",cat:"Developer",icon:"code",color:"#7c2d12",pop:0,isNew:1,keys:"regex tester regular expression test match pattern",
  desc:"Test regular expressions live with match highlighting, groups and match count.",
  how:["Type your pattern and flags.","Paste test text.","Matches highlight live — check the list and groups below."],
  faq:[["Which regex flavour?","JavaScript regular expressions, the same engine browsers and Node use."],["Is my text uploaded?","No. Testing runs in your browser."]]},
 {id:"jwt-decoder",name:"JWT Decoder",cat:"Developer",icon:"lock",color:"#831843",pop:0,isNew:1,keys:"jwt decoder decode token header payload expiry",
  desc:"Decode a JWT header and payload locally and check its expiry. The signature is not verified.",
  how:["Paste your JWT token.","Read the decoded header and payload.","Check the expiry status — never paste production secrets into any website, including this one."],
  faq:[["Is the signature verified?","No. This only decodes the readable parts. Verification needs the secret or public key."],["Is my token uploaded?","No. Decoding happens in your browser, but still avoid pasting live production tokens anywhere."]]},
 {id:"hash-generator",name:"Hash Generator",cat:"Developer",icon:"lock",color:"#365314",pop:0,isNew:1,keys:"hash generator sha256 sha1 sha512 checksum text file",
  desc:"Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text or a file, locally.",
  how:["Type text, or drop a file to hash it.","Hashes update automatically.","Tap any hash to copy it."],
  faq:[["What is SHA-256 used for?","File checksums, integrity checks and fingerprints. It is one-way — the original cannot be recovered from the hash."],["Is my file uploaded?","No. Hashing uses your browser's built-in crypto on your device."]]},
 {id:"zip-creator",name:"ZIP Creator",cat:"Utility",icon:"layers",color:"#854d0e",pop:0,isNew:1,keys:"zip creator create zip archive compress files bundle",
  desc:"Bundle multiple files into one ZIP archive in your browser. No upload, no size cap from us.",
  how:["Add the files you want to bundle.","Remove any you added by mistake.","Tap Create ZIP and download."],
  faq:[["Are files compressed smaller?","Files are stored as-is inside the ZIP (store method), so already-compressed files like photos stay the same size. The win is one tidy file."],["Is there a file limit?","Only your device memory. Very large bundles may be slow on phones."]]},
 {id:"zip-extractor",name:"ZIP Extractor",cat:"Utility",icon:"layers",color:"#713f12",pop:0,isNew:1,keys:"zip extractor unzip extract archive open zip online",
  desc:"Open a ZIP file in your browser, see every file inside, and download the ones you need.",
  how:["Drop or choose a .zip file.","See the full file list with sizes.","Download single files, or all of them."],
  faq:[["Which ZIPs work?","Standard ZIPs with stored or deflated files. Password-protected and exotic-method ZIPs are reported honestly."],["Is my ZIP uploaded?","No. It is opened inside your browser."]]},
 {id:"batch-image",name:"Batch Image Resize & Convert",cat:"Image",icon:"collage",color:"#9d174d",pop:0,isNew:1,keys:"batch image resize convert multiple images bulk webp jpg png",
  desc:"Resize and convert many images at once, then download them together as one ZIP.",
  how:["Add multiple images.","Set max width, format and quality.","Tap Process, then download the ZIP."],
  faq:[["How many images at once?","As many as your device can handle — 50 typical photos is comfortable on most phones."],["Are originals changed?","No. You download new copies; originals stay untouched."]]},
 {id:"exif-remover",name:"EXIF Remover",cat:"Image",icon:"spy",color:"#134e4a",pop:0,isNew:1,keys:"exif remover remove metadata location gps photo privacy strip",
  desc:"Strip EXIF metadata — location, device, date — from a photo before sharing it.",
  how:["Add your photo.","See what metadata Spy Mode-style scanning finds.","Download the clean copy with metadata removed."],
  faq:[["Does the picture change?","It is re-encoded cleanly; visually it stays the same. JPG quality is kept high."],["What is removed?","EXIF, GPS, comments and embedded text blocks — the clean copy is rebuilt from pixels only."]]},
 {id:"gradient-generator",name:"Gradient Generator",cat:"Developer",icon:"palette",color:"#6d28d9",pop:0,isNew:1,keys:"gradient generator css linear radial color background",
  desc:"Create CSS gradients with live preview. Copy the CSS or download a PNG.",
  how:["Pick two or three colours.","Choose linear or radial and set the angle.","Copy the CSS code or download a PNG."],
  faq:[["Can I use it in my website?","Yes — copy the CSS background line into your stylesheet."],["Is it free for commercial use?","Yes, gradients you create are yours."]]},
 {id:"timestamp-converter",name:"Timestamp Converter",cat:"Developer",icon:"stopwatch",color:"#1e40af",pop:0,isNew:1,keys:"timestamp converter unix epoch time date convert",
  desc:"Convert Unix timestamps to readable dates and back, in seconds or milliseconds.",
  how:["Paste a timestamp, or pick a date and time.","See both directions update live.","Copy the value you need."],
  faq:[["Seconds or milliseconds?","Both are detected automatically by length."],["Which timezone?","Your device timezone, with UTC shown too."]]},
 {id:"cron-helper",name:"Cron Expression Helper",cat:"Developer",icon:"stopwatch",color:"#155e75",pop:0,isNew:1,keys:"cron expression helper schedule crontab explain next run",
  desc:"Understand any cron expression in plain words and see its next run times.",
  how:["Type a 5-field cron expression.","Read the plain-English explanation.","Check the next five run times."],
  faq:[["Which format?","Standard 5-field cron: minute hour day-of-month month day-of-week."],["Are times local?","Yes, next runs are shown in your device timezone."]]},
 {id:"sql-formatter",name:"SQL Formatter",cat:"Developer",icon:"code",color:"#7f1d1d",pop:0,isNew:1,keys:"sql formatter beautify query format uppercase keywords",
  desc:"Format messy SQL queries with keyword highlighting structure and clean indentation.",
  how:["Paste your SQL query.","Tap Format.","Copy the cleaned query."],
  faq:[["Does it run my SQL?","No. It only reformats the text — nothing connects to a database."],["Is my query uploaded?","No. Formatting runs in your browser."]]},
 {id:"yaml-to-json",name:"YAML to JSON Converter",cat:"Developer",icon:"json",color:"#3f6212",pop:0,isNew:1,keys:"yaml to json converter config parse yml",
  desc:"Convert YAML config to JSON in your browser. Supports maps, lists and common scalars.",
  how:["Paste your YAML.","Tap Convert.","Copy or download the JSON."],
  faq:[["What YAML features work?","Nested maps, lists, strings, numbers, booleans and null. Anchors and multi-line blocks are reported if unsupported."],["Is my config uploaded?","No. Conversion is local."]]},
 {id:"markdown-preview",name:"Markdown Preview",cat:"Developer",icon:"book",color:"#44403c",pop:0,isNew:1,keys:"markdown preview editor render md live",
  desc:"Write Markdown and see the rendered preview live. Copy the HTML when ready.",
  how:["Type or paste Markdown on the left.","Watch the preview update.","Copy the generated HTML if needed."],
  faq:[["Is raw HTML allowed?","Raw HTML is escaped for safety, so only Markdown formatting renders."],["Is my text saved?","No. It stays in this tab only."]]},
 {id:"image-to-base64",name:"Image to Base64",cat:"Developer",icon:"code",color:"#581c87",pop:0,isNew:1,keys:"image to base64 encode data uri embed html css",
  desc:"Encode an image as a Base64 data URI for HTML, CSS or code. Copy in one tap.",
  how:["Add your image.","Copy the data URI, HTML img tag or CSS snippet.","Paste it into your project."],
  faq:[["When is Base64 useful?","Small icons and logos embedded directly in code, avoiding an extra file request."],["Does it make files bigger?","Base64 text is about 33% larger than the image file, so keep it for small images."]]},
 {id:"contrast-checker",name:"Contrast Checker",cat:"Developer",icon:"color",color:"#111827",pop:0,isNew:1,keys:"contrast checker wcag accessibility color ratio text background",
  desc:"Check text/background colour contrast against WCAG AA and AAA accessibility levels.",
  how:["Pick text and background colours.","Read the contrast ratio.","Check AA/AAA pass or fail for normal and large text."],
  faq:[["What ratio do I need?","WCAG AA needs 4.5:1 for normal text and 3:1 for large text. AAA needs 7:1 and 4.5:1."],["Why does it matter?","Readable contrast helps everyone, including people with low vision and anyone in bright sunlight."]]},
 {id:"wifi-qr-generator",name:"Wi-Fi QR Generator",cat:"Utility",icon:"qr",color:"#0c4a6e",pop:0,isNew:1,keys:"wifi qr generator code share password guest network",
  desc:"Create a QR code guests scan to join your Wi-Fi — no typing the password.",
  how:["Enter your network name and password.","Pick the security type.","Download or print the QR code."],
  faq:[["Is my password uploaded?","No. The QR code is generated in your browser and the password only lives inside the code image."],["Do all phones support it?","Most modern phone cameras offer to join the network when scanning."]]},
 {id:"loan-calculator",name:"Loan Calculator",cat:"Finance",icon:"wallet",color:"#166534",pop:0,isNew:1,keys:"loan calculator monthly payment interest amortization personal loan",
  desc:"Work out monthly loan payments, total interest and payoff date for any loan.",
  how:["Enter loan amount, interest rate and term.","See monthly payment and total interest.","Adjust values to compare offers."],
  faq:[["Is this exact?","It is a standard amortisation estimate. Lender fees and exact day counts can change real payments slightly."],["What rate should I enter?","The annual percentage rate (APR) from the lender, if you have it."]]},
 {id:"og-image-maker",name:"OG Image Maker",cat:"Developer",icon:"social",color:"#9a3412",pop:0,isNew:1,keys:"og image maker open graph social share thumbnail 1200x630",
  desc:"Design a 1200×630 social share image with title, subtitle and brand colours.",
  how:["Type your title and subtitle.","Pick background and text colours.","Download the PNG and add it as your og:image."],
  faq:[["What size is an OG image?","1200×630 pixels is the recommended size for link previews."],["Can I add my logo?","Use your brand name in the footer line; the design keeps text large and readable in feeds."]]},
 {id:"morse-code-translator",name:"Morse Code Translator",cat:"Utility",icon:"morse",color:"#92400e",pop:0,keys:"morse code translator encode decode sos alphabet beep",
  desc:"Translate text to Morse code and Morse back to text, with a full reference chart and sound playback.",
  how:["Type your message, or paste Morse code with dots, dashes and spaces.","Tap Text → Morse or Morse → Text.","Copy the result, or tap Play Sound to hear the Morse beeps."],
  faq:[["How are words separated in Morse?","Letters are separated by a space and words by “ / ”. This translator uses that standard both ways."],["Which characters work?","Letters, numbers and common punctuation. Unsupported characters are skipped and reported."],["What is SOS in Morse?","··· −−− ··· — try it with the sample button."]]},
 {id:"binary-translator",name:"Binary Translator",cat:"Text",icon:"binary",color:"#334155",pop:0,keys:"binary translator text to binary binary to text code converter",
  desc:"Translate text to binary code and binary back to text, with full support for every character.",
  how:["Type your text and tap Text → Binary, or paste binary and tap Binary → Text.","Each character becomes 8 bits (0s and 1s).","Copy the result."],
  faq:[["Why 8 bits per character?","Text is stored as bytes. Letters, emoji and other scripts use one or more bytes each."],["What if my binary is broken?","You get a clear error pointing at the problem instead of wrong text."],["Is my text uploaded?","No. Translation happens inside your browser."]]},
 {id:"lorem-ipsum-generator",name:"Lorem Ipsum Generator",cat:"Text",icon:"lorem",color:"#57534e",pop:0,keys:"lorem ipsum generator placeholder dummy text paragraphs",
  desc:"Generate placeholder Lorem Ipsum text by paragraphs, sentences or words for designs and mockups.",
  how:["Choose paragraphs, sentences or words.","Pick how many you need.","Tap Generate, then copy the text into your design."],
  faq:[["What is Lorem Ipsum for?","It is classic placeholder text that shows how a design will look before the real words are ready."],["Can it start with “Lorem ipsum”?","Yes — keep the start option on and the first sentence begins with the traditional words."],["Is there a word count?","Yes, the exact count is shown under the generated text."]]},
 {id:"number-to-words",name:"Number to Words",cat:"Text",icon:"numwords",color:"#9333ea",pop:0,keys:"number to words spell number cheque check amount words converter",
  desc:"Spell any number in English words, including decimals and money-style wording for cheques.",
  how:["Type a number, for example 1250.75.","Choose plain number or money wording.","Copy the words."],
  faq:[["How large can the number be?","Up to hundreds of quadrillions, plus decimals of any length."],["What is money wording?","It writes dollars and cents, the way amounts are written on cheques: one thousand two hundred fifty dollars and seventy-five cents."],["Are negatives supported?","Yes — they start with “minus”."]]},
 {id:"business-name-generator",name:"Business Name Generator",cat:"Text",icon:"bulb",color:"#b45309",pop:0,isNew:1,keys:"business name generator company name ideas brand startup naming",
  desc:"Generate unique business name ideas from a keyword, industry and style. Star your favourites.",
  how:["Type a keyword for your business.","Pick an industry and a style.","Generate ideas, star favourites, and copy the ones you like."],
  faq:[["Are the names unique?","Each generated list has no repeats, and every name includes your keyword."],["Can I use a name commercially?","Check trademark and domain availability before committing to any name."],["Is my keyword stored?","No. Names are generated in your browser."]]},
 {id:"add-text-to-image",name:"Add Text / Watermark to Image",cat:"Image",icon:"watermark",color:"#9333ea",pop:0,keys:"add text image watermark caption write on photo meme text overlay",
  desc:"Write text or a watermark on any photo. Choose position, size, colour and opacity, then download.",
  how:["Upload your image, or try the sample image.","Type your text or watermark.","Pick position, size, colour and opacity — the preview updates live.","Download your finished image."],
  faq:[["How do I make a light watermark?","Use white text, bottom-right position, and opacity around 40–60% so it protects the photo without hiding it."],["Can I add more than one line?","Yes — press Enter in the text box for a new line."],["Is my photo uploaded?","No. Everything is drawn on your device."]]},
 {id:"rotate-flip-image",name:"Rotate & Flip Image",cat:"Image",icon:"rotate",color:"#0d9488",pop:0,keys:"rotate image flip mirror turn sideways fix orientation",
  desc:"Fix sideways photos. Rotate in 90° steps, flip horizontally or vertically, then download.",
  how:["Upload your image, or try the sample image.","Tap rotate left or right, or flip horizontal / vertical.","Check the preview and new size.","Tap Download."],
  faq:[["Will quality drop?","No. Pixels are rearranged, not recompressed, and the download is a lossless PNG."],["What size is the result?","Rotating 90° swaps width and height. Flipping keeps the same size."],["Is my image uploaded?","No. It is turned inside your browser."]]},
 {id:"emoji-picker",name:"Emoji Picker",cat:"Text",icon:"smile",color:"#d97706",pop:0,keys:"emoji picker copy paste search smileys symbols",
  desc:"Search and copy emojis by category or keyword. Tap any emoji to copy it instantly.",
  how:["Search by keyword, like “heart” or “cat”, or pick a category.","Tap an emoji to copy it.","Paste it wherever you like. Recently used emojis appear at the top."],
  faq:[["Why does an emoji look different when pasted?","Each device and app draws emojis in its own style, but it is the same character."],["Are my recent emojis saved?","Only while this page is open — nothing is stored or uploaded."],["Can I copy several?","Tap one, paste it, then tap the next. Your recent row keeps favourites handy."]]} ,
 {id:"typing-speed-test",name:"Typing Speed Test",cat:"Text",icon:"keyboard",color:"#334155",pop:0,keys:"typing speed test wpm words per minute accuracy keyboard practice",
  desc:"Test your typing speed and accuracy with timed passages. See words per minute as you type.",
  how:["Pick a time limit, or just start typing — the clock starts on your first key.","Type the passage as accurately as you can.","Finish to see your words per minute and accuracy, then restart or try a new passage."],
  faq:[["How is WPM calculated?","Correct characters divided by 5, divided by minutes typed — the standard measure."],["What counts as an error?","Any character that does not match the passage, including missing spaces."],["Is my typing stored?","No. The test runs entirely in your browser."]]} ,
 {id:"color-palette-extractor",name:"Color Palette Extractor",cat:"Image",icon:"palette",color:"#db2777",pop:0,keys:"color palette extractor dominant colours from image hex codes design",
  desc:"Pull the main colours out of any image as HEX codes — perfect for design, branding and matching outfits.",
  how:["Upload your image, or try the sample image.","The main colours appear with HEX codes and how much of the image each covers.","Tap any colour to copy its HEX code, or copy the whole palette."],
  faq:[["How many colours do I get?","Choose 6, 8 or 12 main colours. Fewer colours give a cleaner palette for design work."],["What is a HEX code?","A code like #65A30D that websites and design apps use to show an exact colour."],["Is my image uploaded?","No. Colours are read inside your browser."]]} ,
 {id:"image-color-picker",name:"Image Color Picker",cat:"Image",icon:"picker",color:"#d97706",pop:0,keys:"color picker from image hex rgb eyedropper pick colour photo",
  desc:"Tap any point in an image to get its exact colour as HEX, RGB and HSL. Copy in one tap.",
  how:["Upload your image, or try the sample image.","Tap or click the exact spot whose colour you want.","Copy the HEX, RGB or HSL value.","Picked colours are kept in a list below for reuse."],
  faq:[["How exact is the colour?","It reads the true pixel from the original image, not the smaller preview."],["What is a HEX code?","A code like #FEF08A that websites and design apps use for an exact colour."],["Is my image uploaded?","No. Colours are read inside your browser."]]} ,
 {id:"photo-collage-maker",name:"Photo Collage Maker",cat:"Image",icon:"collage",color:"#7c3aed",pop:0,keys:"photo collage maker grid combine images layout maker",
  desc:"Combine 2 to 9 photos into one collage. Pick a grid or strip layout, gap and background colour.",
  how:["Add 2 to 9 images, or tap “Add sample images” to test.","Choose a layout: auto grid, columns, or a strip.","Set the gap and background colour.","Tap Download Collage PNG."],
  faq:[["Will my photos be stretched?","No. Each photo fills its square by cropping the edges, never by stretching."],["How many photos can I use?","Between 2 and 9. Extra images beyond 9 are ignored."],["Is anything uploaded?","No. The collage is built inside your browser."]]} ,
 {id:"random-number-generator",name:"Random Number Generator",cat:"Utility",icon:"dice",color:"#7c3aed",pop:0,keys:"random number generator pick numbers lottery draw unique range",
  desc:"Generate random numbers in any range — one or many, with a no-repeats option for draws.",
  how:["Set the smallest and largest numbers.","Choose how many numbers, and tick No repeats for a fair draw.","Tap Generate, then copy the result."],
  faq:[["Are the numbers truly random?","Yes — they come from your device secure random source, the same one used for passwords."],["What does no repeats do?","Every number appears at most once, like drawing balls from a bag."],["Can I sort the result?","Yes — tick Sort smallest first."]]} ,
 {id:"tip-calculator",name:"Tip Calculator",cat:"Finance",icon:"percent",color:"#d97706",pop:0,keys:"tip calculator restaurant bill split percentage gratuity",
  desc:"Work out the tip, the total bill and each person's share — with a round-up option for easy paying.",
  how:["Enter the bill amount.","Pick a tip percentage or type your own.","Set how many people are splitting, and tick round-up if you like.","See the tip, total and amount per person."],
  faq:[["How much should I tip?","Customs vary by place and service. The preset buttons cover the most common choices."],["What does round-up do?","It rounds each person's share up to a whole amount and shows the new total and effective tip."],["Is my data stored?","No. It all happens on your device."]]} ,
 {id:"fuel-cost-calculator",name:"Fuel Cost Calculator",cat:"Finance",icon:"fuel",color:"#ea580c",pop:0,keys:"fuel cost calculator trip petrol gas mileage mpg consumption journey",
  desc:"Estimate trip fuel cost from distance, consumption and fuel price — metric and imperial modes.",
  how:["Choose imperial (miles and mpg) or metric (km and litres per 100 km).","Enter the distance, your vehicle consumption and the fuel price.","See fuel needed, total cost and cost per distance unit."],
  faq:[["Where do I find my consumption?","Your vehicle dashboard or manual usually shows average mpg or litres per 100 km."],["Does it include other trip costs?","No — fuel only, so you can add tolls, parking and food separately."],["Is my data stored?","No. Everything is calculated locally."]]}

];
function toolById(id){for(var i=0;i<TOOLS.length;i++)if(TOOLS[i].id===id)return TOOLS[i];return null}
/* ---------- EXIF / metadata parsing ---------- */
function parseMetadata(buf,file){
  var bytes=new Uint8Array(buf),out=[],notes=[];
  function str(off,len){var s="";for(var i=0;i<len&&off+i<bytes.length;i++){var c=bytes[off+i];if(c===0)break;s+=String.fromCharCode(c)}return s.trim()}
  if(bytes[0]===0xFF&&bytes[1]===0xD8){ /* JPEG */
    var off=2;
    while(off+4<bytes.length){
      if(bytes[off]!==0xFF)break;
      var marker=bytes[off+1];
      if(marker===0xDA)break; /* start of scan */
      var len=(bytes[off+2]<<8)+bytes[off+3];
      if(marker===0xE1&&str(off+4,4)==="Exif"){parseExif(bytes,off+10,out)}
      if(marker===0xE1&&str(off+4,28).indexOf("http://ns.adobe.com/xap")===0)notes.push("XMP metadata block found (editing history may be inside).");
      if(marker===0xFE){var com=str(off+4,len-2);if(com)out.push(["JPEG comment",com])}
      off+=2+len;
    }
    /* appended data after EOI */
    for(var i=bytes.length-2;i>1;i--){if(bytes[i]===0xFF&&bytes[i+1]===0xD9){if(i+2<bytes.length)notes.push("⚠ "+fmtBytes(bytes.length-i-2)+" of extra data is hidden after the end of this JPEG.");break}}
  }else if(bytes[0]===0x89&&bytes[1]===0x50){ /* PNG */
    var p=8;
    while(p+12<=bytes.length){
      var clen=(bytes[p]<<24)|(bytes[p+1]<<16)|(bytes[p+2]<<8)|bytes[p+3];
      var type=str(p+4,4);
      if(type==="tEXt"||type==="iTXt"||type==="zTXt"){
        var raw=str(p+8,Math.min(clen,500)),parts=raw.split("\x00");
        out.push(["PNG text: "+(parts[0]||"note"),(parts[1]||raw).slice(0,300)||"(compressed text)"]);
      }
      if(type==="tIME"&&clen>=7){out.push(["PNG modified",bytes[p+8]*256+bytes[p+9]+"-"+bytes[p+10]+"-"+bytes[p+11]+" "+bytes[p+12]+":"+("0"+bytes[p+13]).slice(-2)])}
      if(type==="IEND"){if(p+12<bytes.length)notes.push("⚠ "+fmtBytes(bytes.length-p-12)+" of extra data is hidden after the end of this PNG.");break}
      p+=12+clen;
    }
  }else if(str(0,4)==="GIF8"){notes.push("GIF image — GIFs rarely carry photo metadata.")}
  else if(str(0,4)==="RIFF"&&str(8,4)==="WEBP"){notes.push("WebP image — check the hidden-text scan below for embedded data.")}
  if(file&&file.lastModified)out.push(["File modified",new Date(file.lastModified).toLocaleString()]);
  return {rows:out,notes:notes};
}
function parseExif(b,base,out){
  try{
    var le=(b[base]===0x49&&b[base+1]===0x49);
    function u16(o){return le?b[o]|(b[o+1]<<8):(b[o]<<8)|b[o+1]}
    function u32(o){return le?(b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0:((b[o]<<24)|(b[o+1]<<16)|(b[o+2]<<8)|b[o+3])>>>0}
    function valStr(off,type,count){
      var sizes={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8},size=(sizes[type]||1)*count;
      var p=size<=4?off:base+u32(off);
      if(type===2){var s="";for(var i=0;i<count&&base+p-base+i<b.length;i++){var c=b[p+i];if(!c)break;s+=String.fromCharCode(c)}return s.trim()}
      if(type===3)return u16(p); if(type===4)return u32(p);
      if(type===5){var n=u32(p),d=u32(p+4);return d?(n/d):0}
      return "";
    }
    var names={0x010F:"Camera make",0x0110:"Camera model",0x0131:"Software",0x0132:"Date / time",0x9003:"Photo taken",0x9004:"Photo digitised",0x829A:"Exposure",0x829D:"Aperture (f-number)",0x8827:"ISO",0x920A:"Focal length (mm)",0xA002:"Photo width",0xA003:"Photo height",0x010E:"Description",0x013B:"Artist / author",0x8298:"Copyright"};
    function readIFD(off,isGPS){
      var n=u16(base+off),gps={};
      for(var i=0;i<n;i++){
        var e=base+off+2+i*12,tag=u16(e),type=u16(e+2),count=u32(e+4);
        if(tag===0x8769){readIFD(u32(e+8),false);continue}
        if(tag===0x8825){readIFD(u32(e+8),true);continue}
        if(isGPS){gps[tag]={type:type,count:count,off:e+8};continue}
        if(names[tag]){var v=valStr(e+8,type,count);if(v!==""&&v!==0)out.push([names[tag],String(typeof v==="number"?Math.round(v*100)/100:v)])}
      }
      if(isGPS&&gps[2]&&gps[4]){
        function coord(g){var p=base+u32(g.off);function r(o){var nn=u32(o),dd=u32(o+4);return dd?nn/dd:0}return r(p)+r(p+8)/60+r(p+16)/3600}
        var lat=coord(gps[2]),lon=coord(gps[4]);
        if(gps[1]&&valStr(gps[1].off,gps[1].type,gps[1].count)==="S")lat=-lat;
        if(gps[3]&&valStr(gps[3].off,gps[3].type,gps[3].count)==="W")lon=-lon;
        out.push(["📍 GPS location",lat.toFixed(6)+", "+lon.toFixed(6)]);
      }
    }
    readIFD(u32(base+4),false);
  }catch(e){/* malformed EXIF: stay silent, other scans still run */}
}
function hiddenStrings(buf){
  var b=new Uint8Array(buf),res=[],cur="";
  for(var i=0;i<b.length;i++){
    var c=b[i];
    if(c>=32&&c<127){cur+=String.fromCharCode(c)}
    else{if(cur.length>=6)res.push(cur);cur=""}
  }
  if(cur.length>=6)res.push(cur);
  var interesting=res.filter(function(s){
    return /https?:|www\.|[\w.+-]+@[\w-]+\.[a-z]{2,}|password|secret|hidden message|api[_ -]?key|token|flag\{|BEGIN/i.test(s)||(/^[ -~]{12,}$/.test(s)&&/[a-z]/.test(s)&&/\s/.test(s)&&!/^[\x20-\x7E]*?(IDAT|IHDR|JFIF|Exif|Adobe|http:\/\/ns\.|xml|XML)/.test(s));
  });
  var seen={},uniq=[];
  interesting.forEach(function(s){s=s.trim().slice(0,240);if(s&&!seen[s]){seen[s]=1;uniq.push(s)}});
  return uniq.slice(0,25);
}
function lsbScan(img){
  try{
    var max=600,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    var c=imgToCanvas(img,Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));
    var d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
    var bits=[],limit=Math.min(d.length,400000);
    for(var i=0;i<limit;i++){if(i%4===3)continue;bits.push(d[i]&1)}
    var text="";
    for(var j=0;j+8<=bits.length&&text.length<4000;j+=8){
      var byte=0;for(var k=0;k<8;k++)byte=(byte<<1)|bits[j+k];
      if(byte===0)break;
      if(byte<32||byte>126){if(text.length>8)break;text="";if(j>800)break;continue}
      text+=String.fromCharCode(byte);
    }
    text=text.trim();
    if(text.length>=8&&/[a-zA-Z]{4,}/.test(text))return text;
    return "";
  }catch(e){return ""}
}

/* ---------- builders: OCR + Spy ---------- */
var BUILDERS={};
/* OCR runs on the main thread with the bundled Tesseract core.
   The published demo sits in a sandboxed frame with an opaque origin,
   where constructing a Worker from the bundled worker asset is blocked
   ("cannot be accessed from origin 'null'") and fetching assets is
   CORS-blocked — that is exactly how extraction failed on a real
   screen while same-origin tests passed. Classic <script> loads still
   work in that frame, so the core and the English language data are
   loaded as scripts and driven directly, with no Worker and no asset
   fetch. Other languages download their data file (internet needed). */
var ocrEngine=null; /* {core,api,lang,loaded:{}} — kept between scans */
function ocrSimdOK(){try{return typeof WebAssembly!=="undefined"&&WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch(e){return false}}
function ocrGunzip(bytes){
  if(typeof DecompressionStream==="undefined")return Promise.reject(new Error("This browser cannot unpack the language data. Try a newer browser."));
  var stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer().then(function(b){return new Uint8Array(b)});
}
function ocrB64Bytes(b64){
  var bin=atob(b64),out=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}
function ocrLoadCore(stage){
  if(ocrEngine)return Promise.resolve(ocrEngine);
  stage("loading OCR engine");
  var coreFile="assets/tesseract-core-"+(ocrSimdOK()?"simd-":"")+"lstm.wasm.js";
  return loadScript(coreFile).then(function(){
    if(typeof TesseractCore==="undefined")throw new Error("OCR engine did not load. Reload the page and try again.");
    return TesseractCore({});
  }).then(function(core){
    ocrEngine={core:core,api:null,lang:null,loaded:{}};
    return ocrEngine;
  });
}
function ocrLoadLangData(eng,lang,stage){
  var chain=Promise.resolve();
  lang.split("+").forEach(function(part){
    chain=chain.then(function(){
      if(eng.loaded[part])return null;
      stage("loading language data");
      var got;
      if(part==="eng"){
        got=loadScript("assets/eng-traineddata.js").then(function(){
          if(typeof ENG_TRAINEDDATA_GZ_B64==="undefined")throw new Error("English language data did not load. Reload the page and try again.");
          return ocrGunzip(ocrB64Bytes(ENG_TRAINEDDATA_GZ_B64));
        }).catch(function(e){
          /* Browsers without DecompressionStream: raw asset fetch
             (works outside the sandboxed demo frame). */
          if(typeof DecompressionStream!=="undefined")throw e;
          var cands=assetCandidates("assets/eng.traineddata"),ci=0;
          function tryFetch(){
            if(ci>=cands.length)throw e;
            return fetch(cands[ci++]).then(function(r){if(!r.ok)return tryFetch();return r.arrayBuffer()})
              .catch(function(){return tryFetch()});
          }
          return tryFetch().then(function(b){return new Uint8Array(b)});
        });
      }else{
        got=fetch("https://tessdata.projectnaptha.com/4.0.0_fast/"+part+".traineddata.gz").then(function(r){
          if(!r.ok)throw new Error("download failed ("+r.status+")");
          return r.arrayBuffer();
        }).then(function(b){return ocrGunzip(new Uint8Array(b))});
      }
      return got.then(function(bytes){
        eng.core.FS.writeFile("./"+part+".traineddata",bytes);
        eng.loaded[part]=1;
      });
    });
  });
  return chain;
}
function ocrRecognize(canvas,lang,stage){
  return ocrLoadCore(stage).then(function(eng){
    return ocrLoadLangData(eng,lang,stage).then(function(){return eng});
  }).then(function(eng){
    stage("preparing image");
    if(eng.lang!==lang||!eng.api){
      if(eng.api){try{eng.api.End()}catch(e){}}
      eng.api=new eng.core.TessBaseAPI();
      if(eng.api.Init(null,lang,1,undefined)!==0){eng.api=null;eng.lang=null;throw new Error("OCR could not start for this language.")}
      eng.lang=lang;
    }
    return new Promise(function(res,rej){
      canvas.toBlob(function(b){if(b)res(b);else rej(new Error("Could not prepare the image."))},"image/png");
    }).then(function(blob){return blob.arrayBuffer()}).then(function(buf){
      eng.core.FS.writeFile("/input",new Uint8Array(buf));
      if(eng.api.SetImageFile(1,0)===1)throw new Error("Error attempting to read image.");
      stage("reading text");
      /* Let the status paint before synchronous recognition blocks. */
      return new Promise(function(res){setTimeout(res,60)}).then(function(){
        eng.api.Recognize(null);
        return eng.api.GetUTF8Text()||"";
      });
    });
  });
}
BUILDERS["image-to-text"]=function(root){
  var file=null,url=null,loadedImg=null;
  root.innerHTML='<div class="panel"><h3>1 · Add your image</h3>'+dropzoneHTML("ocrDrop","Upload image for text extraction")
    +'<div class="row mt"><button class="btn" id="ocrSample">▶ Try a sample image</button><span class="status" style="margin:0">No image handy? Test extraction instantly.</span></div>'
    +'<div id="ocrPrev" style="margin-top:16px"></div>'
    +'<div class="cols" style="margin-top:16px"><div><label class="flabel" for="ocrLang">Text language</label>'
    +'<select class="inp" id="ocrLang">'
    +'<option value="eng">English</option><option value="ben">Bengali (বাংলা)</option><option value="hin">Hindi (हिन्दी)</option>'
    +'<option value="ara">Arabic (العربية)</option><option value="urd">Urdu (اردو)</option><option value="spa">Spanish</option>'
    +'<option value="fra">French</option><option value="deu">German</option><option value="por">Portuguese</option>'
    +'<option value="ita">Italian</option><option value="rus">Russian</option><option value="chi_sim">Chinese (Simplified)</option>'
    +'<option value="jpn">Japanese</option><option value="kor">Korean</option><option value="eng+ben">English + Bengali</option><option value="eng+hin">English + Hindi</option>'
    +'</select></div><div style="display:flex;align-items:end"><button class="btn primary" id="ocrGo" disabled style="width:100%">🔍 Extract Text</button></div></div>'
    +'<div class="progress" id="ocrProg"><i></i></div><p class="status" id="ocrStatus">Clear printed text works best — screenshots, documents and signs. Handwriting is weak. English is built in; the first scan loads the engine (a few MB), then it stays ready. Other languages download their data when needed (internet needed).</p></div>'
    +'<div class="panel"><h3>2 · Extracted text</h3><textarea class="inp" id="ocrOut" placeholder="Your extracted text will appear here. You can edit it before copying." style="min-height:190px"></textarea>'
    +'<p class="status" id="ocrCount">0 words · 0 characters</p>'
    +'<div class="row mt"><button class="btn dark" id="ocrCopy">📋 Copy Text</button><button class="btn" id="ocrDl">⬇ Download .txt</button><button class="btn" id="ocrClear">Clear</button></div>'
    +'<div id="ocrContacts"></div></div>';
  var out=$("#ocrOut",root),status=$("#ocrStatus",root),prog=$("#ocrProg",root);
  function count(){var t=out.value;$("#ocrCount",root).textContent=(t.trim()?t.trim().split(/\s+/).length:0)+" words · "+t.length+" characters";
    $("#ocrContacts",root).innerHTML=t.trim()?contactsHTML(t):"";wireCopyButtons($("#ocrContacts",root))}
  out.addEventListener("input",count);
  function handleFile(f){
    if(!f.type||f.type.indexOf("image")!==0){status.textContent="Please choose an image file.";status.className="status err";return}
    file=f;loadImage(f).then(function(r){url=r.url;loadedImg=r;
      $("#ocrPrev",root).innerHTML='<img class="preview" alt="Your uploaded image" src="'+url+'"><p class="status" style="text-align:center">'+esc(f.name||"pasted-image")+" · "+r.width+" × "+r.height+" px · "+fmtBytes(f.size)+"</p>";
      $("#ocrGo",root).disabled=false;status.className="status";status.textContent="Image ready. Pick the language and tap Extract Text.";
    }).catch(function(e){status.textContent=e.message;status.className="status err"});
  }
  wireDropzone(root,"ocrDrop",handleFile);
  $("#ocrSample",root).addEventListener("click",function(){
    var c=document.createElement("canvas");c.width=1200;c.height=520;
    var x=c.getContext("2d");x.fillStyle="#ffffff";x.fillRect(0,0,1200,520);x.fillStyle="#111111";
    x.font="700 64px Arial, sans-serif";x.fillText("ToolSpy OCR Sample",60,110);
    x.font="52px Arial, sans-serif";
    x.fillText("The quick brown fox jumps",60,225);
    x.fillText("over 42 lazy dogs.",60,340);
    x.fillText("Contact: hello@example.com",60,455);
    c.toBlob(function(b){if(b)handleFile(new File([b],"sample-image.png",{type:"image/png"}))},"image/png");
  });
  $("#ocrGo",root).addEventListener("click",function(){
    if(!file||!loadedImg)return;
    var btn=this;btn.disabled=true;prog.style.display="block";prog.firstElementChild.style.width="5%";
    status.className="status";status.textContent="Loading OCR engine… (first scan loads a few MB, then it is fast)";
    var lang=$("#ocrLang",root).value;
    /* Preprocess on a canvas for the engine. Upscaling small images
       makes small text far more readable. */
    var w=loadedImg.width,h=loadedImg.height,maxDim=Math.max(w,h),scale=1;
    if(maxDim<1400)scale=Math.min(3,1600/maxDim);
    else if(maxDim>2600)scale=2600/maxDim;
    var cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
    var canvas=document.createElement("canvas");canvas.width=cw;canvas.height=ch;
    var cx=canvas.getContext("2d");cx.fillStyle="#ffffff";cx.fillRect(0,0,cw,ch);
    cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality="high";
    cx.drawImage(loadedImg.img,0,0,cw,ch);
    var lastStage="starting";
    function stage(s){
      lastStage=s;
      var pct={"loading OCR engine":15,"loading language data":40,"preparing image":60,"reading text":75}[s]||10;
      prog.firstElementChild.style.width=pct+"%";
      status.textContent=s==="reading text"
        ?"Reading text on your device… dense pages can take up to a minute on phones, and the page may pause while it reads."
        :s.charAt(0).toUpperCase()+s.slice(1)+"… (first scan loads a few MB, then it stays ready)";
    }
    var work=ocrRecognize(canvas,lang,stage);
    var timeout=new Promise(function(_,rej){setTimeout(function(){rej(new Error("Extraction timed out after 3 minutes. For the first scan check your connection, or try a smaller or sharper image."))},180000)});
    Promise.race([work,timeout]).then(function(text){
      var t=(text||"").trim();
      out.value=t;count();
      prog.firstElementChild.style.width="100%";
      if(t){status.className="status ok";status.textContent="Done ✓ Text extracted privately on your device. Check it, edit if needed, then copy."}
      else{status.className="status err";status.textContent="No readable text found. Try a sharper, straighter image or a different language."}
    }).catch(function(e){status.className="status err";
      var detail=(e&&e.message)||(typeof e==="string"?e:"")||"unknown error";
      try{if(window.console)console.warn("OCR failed at stage:",lastStage,e)}catch(_){}
      var msg="Extraction failed at “"+lastStage+"”: "+detail.replace(/\.+$/,"")+".";
      if(lang!=="eng"&&/fetch|network|download|load/i.test(detail))msg="That language's data could not download. English is built in — other languages need an internet connection to download their data.";
      status.textContent=msg+" Tap Extract Text to try again."})
    .then(function(){btn.disabled=false;setTimeout(function(){prog.style.display="none"},600)});
  });
  $("#ocrCopy",root).addEventListener("click",function(){if(out.value.trim())copyText(out.value,"Text copied ✓");else toast("Nothing to copy yet")});
  $("#ocrDl",root).addEventListener("click",function(){if(out.value.trim())downloadText(out.value,"extracted-text.txt");else toast("Nothing to download yet")});
  $("#ocrClear",root).addEventListener("click",function(){out.value="";count();toast("Cleared")});
};

BUILDERS["spy-mode"]=function(root){
  var file=null,loaded=null;
  root.innerHTML='<div class="panel"><h3>🕵 Add an image to investigate</h3>'+dropzoneHTML("spyDrop","Upload image for spy scan")
    +'<div id="spyPrev" style="margin-top:16px"></div>'
    +'<div class="row mt"><button class="btn primary" id="spyGo" disabled>🕵 Run Full Spy Scan</button>'
    +'<button class="btn" id="spyClean" disabled>🧹 Download Clean Copy (metadata removed)</button></div>'
    +'<p class="status" id="spyStatus">Spy Mode checks hidden text, photo metadata, QR codes, links and colours — all inside your browser. Nothing is uploaded.</p></div>'
    +'<div id="spyResults"></div>';
  var status=$("#spyStatus",root);
  wireDropzone(root,"spyDrop",function(f){
    if(!f.type||f.type.indexOf("image")!==0){status.textContent="Please choose an image file.";status.className="status err";return}
    file=f;loadImage(f).then(function(r){loaded=r;
      $("#spyPrev",root).innerHTML='<img class="preview" alt="Image under investigation" src="'+r.url+'">';
      $("#spyGo",root).disabled=false;$("#spyClean",root).disabled=false;
      status.className="status";status.textContent="Image ready: "+(f.name||"pasted-image")+" · "+r.width+" × "+r.height+" px · "+fmtBytes(f.size)+". Tap Run Full Spy Scan.";
      $("#spyResults",root).innerHTML="";
    }).catch(function(e){status.textContent=e.message;status.className="status err"});
  });
  $("#spyClean",root).addEventListener("click",function(){
    if(!loaded)return;
    var c=imgToCanvas(loaded.img,loaded.width,loaded.height);
    c.toBlob(function(b){if(b)downloadBlob(b,"clean-copy.png")},"image/png");
    toast("Clean copy created — metadata stripped ✓");
  });
  $("#spyGo",root).addEventListener("click",function(){
    if(!file||!loaded)return;
    var btn=this;btn.disabled=true;status.className="status";status.textContent="Scanning… reading file data, pixels and QR codes.";
    file.arrayBuffer().then(function(buf){
      var meta=parseMetadata(buf,file);
      var strings=hiddenStrings(buf);
      var lsb=lsbScan(loaded.img);
      var colors=mainColors(loaded.img,6);
      var allText=strings.join("\n")+"\n"+lsb+"\n"+meta.rows.map(function(r){return r[1]}).join("\n");
      var ratio=(loaded.width/loaded.height).toFixed(2);
      var h='<div class="panel"><h3>📋 Image overview</h3><div class="kv">'
        +'<div class="k"><small>File name</small><b>'+esc(file.name||"pasted-image")+'</b></div>'
        +'<div class="k"><small>File size</small><b>'+fmtBytes(file.size)+'</b></div>'
        +'<div class="k"><small>Format</small><b>'+esc(file.type||"unknown")+'</b></div>'
        +'<div class="k"><small>Dimensions</small><b>'+loaded.width+" × "+loaded.height+' px</b></div>'
        +'<div class="k"><small>Megapixels</small><b>'+(loaded.width*loaded.height/1e6).toFixed(2)+' MP</b></div>'
        +'<div class="k"><small>Aspect ratio</small><b>'+ratio+' : 1</b></div></div>'
        +'<h4 style="margin:20px 0 10px;font-size:14px">🎨 Main colours <span style="color:var(--muted);font-weight:400">(tap to copy)</span></h4><div class="swatches">'
        +colors.map(function(c){return '<div class="swatch"><i style="background:'+c+'"></i><button data-copy="'+c.toUpperCase()+'" class="mono">'+c.toUpperCase()+'</button></div>'}).join("")
        +'</div></div>';
      /* metadata */
      h+='<div class="panel"><h3>🧾 Metadata spy</h3>';
      var embedded=meta.rows.filter(function(r){return r[0]!=="File modified"});
      if(meta.rows.length)
        h+='<div class="kv">'+meta.rows.map(function(r){return '<div class="k"><small>'+esc(r[0])+'</small><b>'+esc(r[1])+'</b></div>'}).join("")+'</div>';
      if(embedded.length){
        if(embedded.some(function(r){return /GPS|location/i.test(r[0])}))
          h+='<div class="note">⚠ Privacy warning: this image contains location data. Anyone you send the original file to could see where it was taken. Download the Clean Copy above before sharing.</div>';
        else h+='<div class="note">This file carries embedded metadata (above). Download the Clean Copy above to remove it before sharing.</div>';
      }else h+='<p class="status ok">✓ No photo metadata (date, device or location) embedded inside this file. “File modified” is just your device’s file timestamp — it is not stored in the image.</p>';
      meta.notes.forEach(function(n){h+='<div class="note">'+esc(n)+'</div>'});
      h+='</div>';
      /* hidden text */
      h+='<div class="panel"><h3>🔎 Hidden text scan</h3>';
      if(lsb)h+='<p class="status err">⚠ Possible text hidden in the pixels (LSB steganography):</p><div class="mono-out">'+esc(lsb)+'</div>';
      if(strings.length)h+='<p class="status" style="margin-top:14px">Readable strings found inside the file data ('+strings.length+'):</p><div class="mono-out">'+esc(strings.join("\n"))+'</div>';
      if(!lsb&&!strings.length)h+='<p class="status ok">✓ No hidden text found. No secret messages in the pixels or file data — this looks like a clean image.</p>';
      else h+='<p class="status">Note: some strings are normal file labels from cameras and editors. Links, emails and secrets stand out below.</p>';
      h+='<div id="spyContacts">'+contactsHTML(allText)+'</div></div>';
      /* QR */
      h+='<div class="panel"><h3>▦ QR / barcode scan</h3><div id="spyQr"><p class="status">Scanning for QR codes…</p></div></div>';
      $("#spyResults",root).innerHTML=h;
      wireCopyButtons($("#spyResults",root));
      status.className="status ok";status.textContent="Spy scan complete ✓ Full report below.";
      btn.disabled=false;
      decodeQR(loaded.img).then(function(txt){
        var box=$("#spyQr",root);if(!box)return;
        if(txt){box.innerHTML='<p class="status ok">QR code found:</p><div class="find"><span class="mono">'+esc(txt)+'</span><button class="btn sm" data-copy="'+esc(txt)+'">Copy</button></div>'
          +(/^https?:\/\//i.test(txt)?'<div class="row mt"><a class="btn sm dark" href="'+esc(txt)+'" target="_blank" rel="noopener noreferrer">Open link ↗</a></div>':"");
          wireCopyButtons(box);}
        else box.innerHTML='<p class="status">No QR code found in this image.</p>';
      }).catch(function(){var box=$("#spyQr",root);if(box)box.innerHTML='<p class="status">QR scanner could not load. Check your connection and scan again.</p>'});
    }).catch(function(e){status.className="status err";status.textContent="Scan failed: "+e.message;btn.disabled=false});
  });
};
function decodeQR(img){
  return loadScript("assets/jsQR.min.js").then(function(){
    var max=1400,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    var c=imgToCanvas(img,Math.round(img.naturalWidth*scale),Math.round(img.naturalHeight*scale));
    var d=c.getContext("2d").getImageData(0,0,c.width,c.height);
    var code=window.jsQR(d.data,c.width,c.height);
    return code?code.data:null;
  });
}
/* ---------- builders: image utilities ---------- */
function imageToolShell(root,prefix,controlsHTML){
  root.innerHTML='<div class="panel"><h3>1 · Add your image</h3>'+dropzoneHTML(prefix+"Drop","Upload image")
    +'<div class="row mt"><button class="btn" id="'+prefix+'Sample">▶ Try a sample image</button><span class="status" style="margin:0">No image handy? Test instantly.</span></div>'
    +'<div id="'+prefix+'Prev" style="margin-top:16px"></div><p class="status" id="'+prefix+'Info"></p></div>'
    +'<div class="panel"><h3>2 · Settings &amp; download</h3>'+controlsHTML
    +'<div id="'+prefix+'Out" style="margin-top:16px"></div><p class="status" id="'+prefix+'Status"></p></div>';
}
function wireImageTool(root,prefix,onReady){
  var state={file:null,loaded:null};
  function handle(f){
    if(!f.type||f.type.indexOf("image")!==0){$("#"+prefix+"Status",root).textContent="Please choose an image file.";return}
    state.file=f;loadImage(f).then(function(r){state.loaded=r;
      $("#"+prefix+"Prev",root).innerHTML='<img class="preview" alt="Your image" src="'+r.url+'">';
      $("#"+prefix+"Info",root).textContent=(f.name||"pasted-image")+" · "+r.width+" × "+r.height+" px · "+fmtBytes(f.size);
      onReady(state);
    }).catch(function(e){$("#"+prefix+"Status",root).textContent=e.message});
  }
  wireDropzone(root,prefix+"Drop",handle);
  var sb=$("#"+prefix+"Sample",root);
  if(sb)sb.addEventListener("click",function(){makeSampleFile("sample-image.png",0).then(handle)});
  return state;
}
function resultHTML(url,blob,w,h,label){
  return '<img class="preview" alt="Result image" src="'+url+'"><p class="status" style="text-align:center">'+label+" · "+w+" × "+h+" px · <b>"+fmtBytes(blob.size)+"</b></p>";
}
BUILDERS["image-compressor"]=function(root){
  imageToolShell(root,"cmp",
    '<label class="flabel" for="cmpQ">Quality: <span id="cmpQv">80</span>%</label>'
    +'<input type="range" id="cmpQ" min="5" max="100" value="80">'
    +'<div class="cols"><div><label class="flabel" for="cmpFmt">Output format</label><select class="inp" id="cmpFmt"><option value="image/jpeg">JPG (smallest for photos)</option><option value="image/webp">WebP (even smaller)</option><option value="image/png">PNG (lossless)</option></select></div>'
    +'<div><label class="flabel" for="cmpMax">Max width (px, 0 = keep)</label><input class="inp" id="cmpMax" type="number" min="0" value="0"></div></div>'
    +'<div class="row mt"><button class="btn primary" id="cmpGo" disabled>🗜 Compress Image</button><button class="btn dark" id="cmpDl" disabled>⬇ Download</button></div>');
  var outBlob=null,outName="compressed.jpg";
  var state=wireImageTool(root,"cmp",function(){$("#cmpGo",root).disabled=false;run()});
  $("#cmpQ",root).addEventListener("input",function(){$("#cmpQv",root).textContent=this.value});
  function run(){
    if(!state.loaded)return;
    var q=+$("#cmpQ",root).value/100,fmt=$("#cmpFmt",root).value,maxW=+$("#cmpMax",root).value||0;
    var w=state.loaded.width,h=state.loaded.height;
    if(maxW&&w>maxW){h=Math.round(h*maxW/w);w=maxW}
    var c=imgToCanvas(state.loaded.img,w,h);
    if(fmt==="image/jpeg"){var ctx=c.getContext("2d");ctx.globalCompositeOperation="destination-over";ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h)}
    c.toBlob(function(b){
      if(!b){$("#cmpStatus",root).textContent="Compression failed in this browser for that format. Try JPG.";return}
      outBlob=b;outName="compressed."+(fmt==="image/png"?"png":fmt==="image/webp"?"webp":"jpg");
      var saved=state.file.size?Math.max(0,Math.round((1-b.size/state.file.size)*100)):0;
      $("#cmpOut",root).innerHTML=resultHTML(URL.createObjectURL(b),b,w,h,"Compressed");
      $("#cmpStatus",root).className="status ok";
      $("#cmpStatus",root).textContent="Original "+fmtBytes(state.file.size)+" → "+fmtBytes(b.size)+" ("+saved+"% smaller) ✓";
      $("#cmpDl",root).disabled=false;
    },fmt,q);
  }
  $("#cmpGo",root).addEventListener("click",run);
  $("#cmpDl",root).addEventListener("click",function(){if(outBlob)downloadBlob(outBlob,outName)});
};
BUILDERS["image-resizer"]=function(root){
  imageToolShell(root,"rsz",
    '<div class="cols"><div><label class="flabel" for="rszW">Width (px)</label><input class="inp" id="rszW" type="number" min="1"></div>'
    +'<div><label class="flabel" for="rszH">Height (px)</label><input class="inp" id="rszH" type="number" min="1"></div></div>'
    +'<div class="row mt"><button class="tgl on" id="rszLock">🔒 Keep aspect ratio</button>'
    +'<button class="btn sm" data-pct="25">25%</button><button class="btn sm" data-pct="50">50%</button><button class="btn sm" data-pct="75">75%</button><button class="btn sm" data-pct="200">200%</button></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="rszFmt">Format</label><select class="inp" id="rszFmt"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>'
    +'<div style="display:flex;align-items:end;gap:10px"><button class="btn primary" id="rszGo" disabled style="flex:1">Resize</button><button class="btn dark" id="rszDl" disabled style="flex:1">⬇ Download</button></div></div>');
  var lock=true,outBlob=null,outName="resized.png",ratio=1;
  var state=wireImageTool(root,"rsz",function(s){ratio=s.loaded.width/s.loaded.height;
    $("#rszW",root).value=s.loaded.width;$("#rszH",root).value=s.loaded.height;$("#rszGo",root).disabled=false;run()});
  $("#rszLock",root).addEventListener("click",function(){lock=!lock;this.classList.toggle("on",lock);this.textContent=lock?"🔒 Keep aspect ratio":"🔓 Aspect ratio off"});
  $("#rszW",root).addEventListener("input",function(){if(lock&&+this.value)$("#rszH",root).value=Math.max(1,Math.round(+this.value/ratio))});
  $("#rszH",root).addEventListener("input",function(){if(lock&&+this.value)$("#rszW",root).value=Math.max(1,Math.round(+this.value*ratio))});
  $$("[data-pct]",root).forEach(function(b){b.addEventListener("click",function(){if(!state.loaded)return;var p=+b.getAttribute("data-pct")/100;
    $("#rszW",root).value=Math.max(1,Math.round(state.loaded.width*p));$("#rszH",root).value=Math.max(1,Math.round(state.loaded.height*p));run()})});
  function run(){
    if(!state.loaded)return;
    var wRaw=$("#rszW",root).value,hRaw=$("#rszH",root).value;
    var w=Math.round(+wRaw),h=Math.round(+hRaw);
    if(!wRaw||!hRaw||!(w>=1)||!(h>=1)){$("#rszStatus",root).className="status err";$("#rszStatus",root).textContent="Enter a width and height of at least 1 px each.";return}
    if(w>8000||h>8000){$("#rszStatus",root).className="status err";$("#rszStatus",root).textContent="Maximum size is 8000 px per side.";return}
    var fmt=$("#rszFmt",root).value,c=imgToCanvas(state.loaded.img,w,h);
    c.toBlob(function(b){if(!b)return;outBlob=b;outName="resized-"+w+"x"+h+"."+(fmt==="image/png"?"png":fmt==="image/webp"?"webp":"jpg");
      $("#rszOut",root).innerHTML=resultHTML(URL.createObjectURL(b),b,w,h,"Resized");
      $("#rszStatus",root).className="status ok";$("#rszStatus",root).textContent="Resized to "+w+" × "+h+" px ✓";$("#rszDl",root).disabled=false;
    },fmt,0.92);
  }
  $("#rszGo",root).addEventListener("click",run);
  $("#rszDl",root).addEventListener("click",function(){if(outBlob)downloadBlob(outBlob,outName)});
};
BUILDERS["image-converter"]=function(root){
  imageToolShell(root,"cnv",
    '<label class="flabel">Convert to</label><div class="toggles" id="cnvFmts">'
    +'<button class="tgl on" data-fmt="image/jpeg">JPG</button><button class="tgl" data-fmt="image/png">PNG</button><button class="tgl" data-fmt="image/webp">WebP</button></div>'
    +'<div class="row mt"><button class="btn primary" id="cnvGo" disabled>🔄 Convert Image</button><button class="btn dark" id="cnvDl" disabled>⬇ Download</button></div>'
    +'<p class="status">JPG is best for photos · PNG keeps transparency · WebP is smallest for websites.</p>');
  var fmt="image/jpeg",outBlob=null,outName="converted.jpg";
  var state=wireImageTool(root,"cnv",function(){$("#cnvGo",root).disabled=false;run()});
  $$("#cnvFmts .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#cnvFmts .tgl",root).forEach(function(x){x.classList.remove("on")});b.classList.add("on");fmt=b.getAttribute("data-fmt");run()})});
  function run(){
    if(!state.loaded)return;
    var c=imgToCanvas(state.loaded.img,state.loaded.width,state.loaded.height);
    if(fmt==="image/jpeg"){var ctx=c.getContext("2d");ctx.globalCompositeOperation="destination-over";ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height)}
    c.toBlob(function(b){if(!b){$("#cnvStatus",root).textContent="This browser cannot write that format. Try PNG or JPG.";return}
      outBlob=b;outName="converted."+(fmt==="image/png"?"png":fmt==="image/webp"?"webp":"jpg");
      $("#cnvOut",root).innerHTML=resultHTML(URL.createObjectURL(b),b,c.width,c.height,"Converted");
      $("#cnvStatus",root).className="status ok";$("#cnvStatus",root).textContent="Converted ✓ "+fmtBytes(state.file.size)+" → "+fmtBytes(b.size);
      $("#cnvDl",root).disabled=false;
    },fmt,0.92);
  }
  $("#cnvGo",root).addEventListener("click",run);
  $("#cnvDl",root).addEventListener("click",function(){if(outBlob)downloadBlob(outBlob,outName)});
};

/* ---------- builders: QR + password ---------- */
BUILDERS["qr-generator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols"><div>'
    +'<label class="flabel" for="qrText">Link or text</label><textarea class="inp" id="qrText" style="min-height:110px" placeholder="https://example.com  —  or any text, phone number, Wi-Fi details…">https://example.com</textarea>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="qrSize">Size</label><select class="inp" id="qrSize"><option value="256">256 px</option><option value="512" selected>512 px</option><option value="1024">1024 px</option></select></div>'
    +'<div><label class="flabel" for="qrColor">QR colour</label><input class="inp" id="qrColor" type="color" value="#0c1a12" style="padding:6px;height:48px"></div></div>'
    +'<div class="row mt"><button class="btn primary" id="qrGo">▦ Generate QR Code</button><button class="btn dark" id="qrDl" disabled>⬇ Download PNG</button></div>'
    +'<p class="status" id="qrStatus">Your QR code updates as you type. It never expires.</p></div>'
    +'<div style="text-align:center"><div id="qrBox" style="display:inline-block;background:#fff;padding:18px;border-radius:16px;border:1px solid var(--line);min-width:200px;min-height:200px"></div></div>'
    +'</div></div>';
  var timer=null;
  function gen(){
    var text=$("#qrText",root).value.trim(),box=$("#qrBox",root),status=$("#qrStatus",root);
    if(!text){box.innerHTML='<p class="status">Type something to see your QR code.</p>';$("#qrDl",root).disabled=true;status.className="status";status.textContent="Type a link or text above — your QR code updates as you type.";return}
    loadScript("assets/qrcode.min.js").then(function(){
      box.innerHTML="";
      var size=Math.min(320,+$("#qrSize",root).value);
      try{new QRCode(box,{text:text,width:size,height:size,colorDark:$("#qrColor",root).value,colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
        status.className="status ok";status.textContent="QR code ready ✓ Download it or screenshot it.";$("#qrDl",root).disabled=false;
      }catch(e){box.innerHTML='<p class="status">No QR code — text is too long.</p>';$("#qrDl",root).disabled=true;status.className="status err";status.textContent="Text is too long for one QR code. Shorten it and try again."}
    }).catch(function(e){status.className="status err";status.textContent=e.message});
  }
  ["qrText","qrSize","qrColor"].forEach(function(id){$("#"+id,root).addEventListener("input",function(){clearTimeout(timer);timer=setTimeout(gen,350)})});
  $("#qrGo",root).addEventListener("click",gen);
  $("#qrDl",root).addEventListener("click",function(){
    var canvas=$("#qrBox canvas",root),img=$("#qrBox img",root);
    var want=+$("#qrSize",root).value;
    function save(srcCanvas){
      var c=document.createElement("canvas");c.width=want;c.height=want;
      var ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,want,want);
      ctx.imageSmoothingEnabled=false;ctx.drawImage(srcCanvas,0,0,want,want);
      c.toBlob(function(b){if(b)downloadBlob(b,"qr-code.png")},"image/png");
    }
    if(canvas)save(canvas);
    else if(img){var i=new Image();i.onload=function(){save(i)};i.src=img.src}
  });
  gen();
};
BUILDERS["qr-reader"]=function(root){
  root.innerHTML='<div class="panel"><h3>Add an image with a QR code</h3>'+dropzoneHTML("qrrDrop","Upload QR code image")
    +'<div id="qrrPrev" style="margin-top:16px"></div><div id="qrrOut" style="margin-top:14px"></div>'
    +'<p class="status" id="qrrStatus">Works with screenshots and photos of QR codes. Nothing is uploaded, and links never open automatically.</p></div>';
  wireDropzone(root,"qrrDrop",function(f){
    if(!f.type||f.type.indexOf("image")!==0){$("#qrrStatus",root).textContent="Please choose an image file.";return}
    loadImage(f).then(function(r){
      $("#qrrPrev",root).innerHTML='<img class="preview" alt="QR code image" src="'+r.url+'">';
      $("#qrrStatus",root).textContent="Decoding…";
      return decodeQR(r.img);
    }).then(function(txt){
      if(txt){$("#qrrOut",root).innerHTML='<div class="find"><span class="mono">'+esc(txt)+'</span><button class="btn sm" data-copy="'+esc(txt)+'">Copy</button></div>'
        +(/^https?:\/\//i.test(txt)?'<div class="row mt"><a class="btn dark" href="'+esc(txt)+'" target="_blank" rel="noopener noreferrer">Open link ↗</a></div>':"");
        wireCopyButtons($("#qrrOut",root));
        $("#qrrStatus",root).className="status ok";$("#qrrStatus",root).textContent="QR code decoded ✓ Check the content before opening any link.";
      }else{$("#qrrOut",root).innerHTML="";$("#qrrStatus",root).className="status err";
        $("#qrrStatus",root).textContent="No QR code found. Try a sharper image with the whole QR square visible."}
    }).catch(function(e){$("#qrrStatus",root).className="status err";$("#qrrStatus",root).textContent=e.message});
  });
};
BUILDERS["password-generator"]=function(root){
  root.innerHTML='<div class="panel"><div class="big-out" id="pwOut">Tap Generate</div>'
    +'<div class="meter"><i id="pwMeter"></i></div><p class="status" id="pwStrength"></p>'
    +'<label class="flabel" for="pwLen" style="margin-top:16px">Length: <span id="pwLenv">16</span> characters</label>'
    +'<input type="range" id="pwLen" min="6" max="64" value="16">'
    +'<div class="toggles" id="pwOpts" style="margin-top:8px">'
    +'<button class="tgl on" data-set="upper">ABC Uppercase</button><button class="tgl on" data-set="lower">abc Lowercase</button>'
    +'<button class="tgl on" data-set="digits">123 Numbers</button><button class="tgl on" data-set="symbols">#$&amp; Symbols</button></div>'
    +'<div class="row mt"><button class="btn primary" id="pwGo">🔐 Generate Password</button><button class="btn dark" id="pwCopy">📋 Copy</button></div>'
    +'<p class="status">Generated with your device\'s secure random source. Passwords are never sent or stored — save yours in a password manager.</p>'
    +'<div id="pwHist"></div></div>';
  var sets={upper:"ABCDEFGHJKLMNPQRSTUVWXYZ",lower:"abcdefghijkmnpqrstuvwxyz",digits:"23456789",symbols:"!@#$%^&*()-_=+[]{};:,.?"};
  var on={upper:1,lower:1,digits:1,symbols:1},history=[];
  $$("#pwOpts .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    var k=b.getAttribute("data-set");on[k]=on[k]?0:1;b.classList.toggle("on",!!on[k]);gen()})});
  $("#pwLen",root).addEventListener("input",function(){$("#pwLenv",root).textContent=this.value;gen()});
  function gen(){
    var pool="",chosen=[];
    Object.keys(sets).forEach(function(k){if(on[k]){pool+=sets[k];chosen.push(sets[k])}});
    if(!pool){$("#pwOut",root).textContent="Turn on at least one character type";$("#pwMeter",root).style.width="0";$("#pwStrength",root).textContent="";return}
    var len=+$("#pwLen",root).value,rand=new Uint32Array(len);crypto.getRandomValues(rand);
    var pw="";
    for(var i=0;i<len;i++)pw+=pool[rand[i]%pool.length];
    /* guarantee one of each chosen set */
    chosen.forEach(function(set,i){if(i<len){var r=new Uint32Array(1);crypto.getRandomValues(r);pw=pw.slice(0,i)+set[r[0]%set.length]+pw.slice(i+1)}});
    $("#pwOut",root).textContent=pw;
    var bits=Math.round(len*Math.log2(pool.length));
    var pct=Math.min(100,bits/1.28),label=bits<50?"Weak — make it longer":bits<80?"Good":bits<110?"Strong ✓":"Excellent ✓✓";
    var m=$("#pwMeter",root);m.style.width=pct+"%";m.style.background=bits<50?"#dc2626":bits<80?"#f59e0b":"#65a30d";
    $("#pwStrength",root).textContent="Strength: "+label+" · about "+bits+" bits of randomness";
    return pw;
  }
  $("#pwGo",root).addEventListener("click",function(){var pw=gen();if(pw){history.unshift(pw);history=history.slice(0,5);
    $("#pwHist",root).innerHTML='<h4 style="margin:18px 0 4px;font-size:14px">Recent (this session only)</h4>'+history.map(function(p){
      return '<div class="find"><span class="mono">'+esc(p)+'</span><button class="btn sm" data-copy="'+esc(p)+'">Copy</button></div>'}).join("");
    wireCopyButtons($("#pwHist",root))}});
  $("#pwCopy",root).addEventListener("click",function(){var t=$("#pwOut",root).textContent;if(t&&t.indexOf(" ")<0||t.length>20)copyText(t,"Password copied ✓")});
  gen();
};
/* ---------- builders: text & utility ---------- */
BUILDERS["word-counter"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="wcIn">Your text</label>'
    +'<textarea class="inp" id="wcIn" style="min-height:200px" placeholder="Paste or type your text here — counts update as you write…"></textarea>'
    +'<div class="kv" style="margin-top:16px" id="wcStats"></div>'
    +'<div id="wcKeys"></div>'
    +'<div class="row mt"><button class="btn dark" id="wcCopy">📋 Copy Text</button><button class="btn" id="wcClear">Clear</button></div></div>';
  var inp=$("#wcIn",root);
  function run(){
    var t=inp.value,words=t.trim()?t.trim().split(/\s+/):[];
    var sentences=(t.match(/[.!?]+(\s|$)/g)||[]).length;
    var paras=t.trim()?t.trim().split(/\n\s*\n/).filter(function(p){return p.trim()}).length:0;
    var mins=words.length/200,read=words.length===0?"0 sec":mins<1?Math.ceil(mins*60)+" sec":mins.toFixed(1)+" min";
    var stats=[["Words",words.length],["Characters",t.length],["Without spaces",t.replace(/\s/g,"").length],
      ["Sentences",sentences],["Paragraphs",paras],["Reading time",read],
      ["Speaking time",words.length===0?"0 sec":words.length<130?Math.ceil(words.length/130*60)+" sec":(words.length/130).toFixed(1)+" min"],
      ["Avg. word length",words.length?(words.join("").length/words.length).toFixed(1):"0"]];
    $("#wcStats",root).innerHTML=stats.map(function(s){return '<div class="k"><small>'+s[0]+'</small><b>'+s[1]+'</b></div>'}).join("");
    var freq={};
    words.forEach(function(w){var k=w.toLowerCase().replace(/[^a-z0-9À-ÿ\u0980-\u09FF\u0900-\u097F]/gi,"");if(k.length>2)freq[k]=(freq[k]||0)+1});
    var top=Object.keys(freq).sort(function(a,b){return freq[b]-freq[a]}).slice(0,8);
    $("#wcKeys",root).innerHTML=top.length&&words.length>10?'<h4 style="margin:18px 0 8px;font-size:14px">Top keywords</h4><div class="row">'
      +top.map(function(k){return '<span class="tag" style="font-size:12.5px;padding:7px 12px">'+esc(k)+" · "+freq[k]+" ("+(freq[k]/words.length*100).toFixed(1)+"%)</span>"}).join("")+"</div>":"";
  }
  inp.addEventListener("input",run);run();
  $("#wcCopy",root).addEventListener("click",function(){if(inp.value)copyText(inp.value);else toast("Nothing to copy yet")});
  $("#wcClear",root).addEventListener("click",function(){inp.value="";run();inp.focus()});
};
BUILDERS["case-converter"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="ccIn">Your text</label>'
    +'<textarea class="inp" id="ccIn" style="min-height:170px" placeholder="Type or paste text, then tap a style below…">The quick brown fox jumps over the lazy dog</textarea>'
    +'<div class="toggles" style="margin-top:14px" id="ccBtns"></div>'
    +'<div class="row mt"><button class="btn dark" id="ccCopy">📋 Copy Result</button><button class="btn" id="ccDl">⬇ Download .txt</button><button class="btn" id="ccClear">Clear</button></div>'
    +'<p class="status" id="ccCount"></p></div>';
  var inp=$("#ccIn",root);
  var styles=[
    ["UPPERCASE",function(t){return t.toUpperCase()}],
    ["lowercase",function(t){return t.toLowerCase()}],
    ["Title Case",function(t){return t.toLowerCase().replace(/\b\w/g,function(c){return c.toUpperCase()})}],
    ["Sentence case",function(t){return t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,function(c){return c.toUpperCase()})}],
    ["Capitalize Each Word",function(t){return t.replace(/\S+/g,function(w){return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase()})}],
    ["aLtErNaTiNg",function(t){var i=0;return t.split("").map(function(c){return /[a-z]/i.test(c)?(i++%2?c.toUpperCase():c.toLowerCase()):c}).join("")}],
    ["Reverse",function(t){return t.split("").reverse().join("")}],
    ["Remove extra spaces",function(t){return t.replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim()}]
  ];
  $("#ccBtns",root).innerHTML=styles.map(function(s,i){return '<button class="tgl" data-i="'+i+'">'+esc(s[0])+"</button>"}).join("");
  function count(){$("#ccCount",root).textContent=(inp.value.trim()?inp.value.trim().split(/\s+/).length:0)+" words · "+inp.value.length+" characters"}
  $$("#ccBtns .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    inp.value=styles[+b.getAttribute("data-i")][1](inp.value);count();toast("Converted ✓")})});
  inp.addEventListener("input",count);count();
  $("#ccCopy",root).addEventListener("click",function(){if(inp.value)copyText(inp.value);else toast("Nothing to copy yet")});
  $("#ccDl",root).addEventListener("click",function(){if(inp.value)downloadText(inp.value,"converted-text.txt");else toast("Nothing to download yet")});
  $("#ccClear",root).addEventListener("click",function(){inp.value="";count();inp.focus()});
};
BUILDERS["base64"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="b64In">Input</label>'
    +'<textarea class="inp" id="b64In" style="min-height:130px" placeholder="Type text to encode, or paste Base64 to decode…">Hello, ToolSpy!</textarea>'
    +'<div class="row mt"><button class="btn primary" id="b64Enc">Encode → Base64</button><button class="btn" id="b64Dec">Decode → Text</button><button class="btn" id="b64Swap">⇅ Swap</button></div>'
    +'<label class="flabel" for="b64Out" style="margin-top:18px">Result</label>'
    +'<textarea class="inp mono" id="b64Out" style="min-height:130px" readonly placeholder="Result appears here"></textarea>'
    +'<div class="row mt"><button class="btn dark" id="b64Copy">📋 Copy Result</button></div>'
    +'<p class="status" id="b64Status">Supports all languages and emoji. Remember: Base64 is encoding, not encryption.</p></div>';
  var inp=$("#b64In",root),out=$("#b64Out",root),st=$("#b64Status",root);
  $("#b64Enc",root).addEventListener("click",function(){
    try{out.value=btoa(String.fromCharCode.apply(null,new TextEncoder().encode(inp.value)));st.className="status ok";st.textContent="Encoded ✓"}
    catch(e){st.className="status err";st.textContent="Encoding failed: "+e.message}});
  $("#b64Dec",root).addEventListener("click",function(){
    try{var bin=atob(inp.value.trim().replace(/\s/g,""));var bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      out.value=new TextDecoder().decode(bytes);st.className="status ok";st.textContent="Decoded ✓"}
    catch(e){st.className="status err";st.textContent="That does not look like valid Base64. Check for missing characters."}});
  $("#b64Swap",root).addEventListener("click",function(){var t=inp.value;inp.value=out.value;out.value=t;toast("Swapped")});
  $("#b64Copy",root).addEventListener("click",function(){if(out.value)copyText(out.value);else toast("Nothing to copy yet")});
};
BUILDERS["json-formatter"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="jsIn">JSON input</label>'
    +'<textarea class="inp mono" id="jsIn" style="min-height:190px" placeholder=\'{"name":"ToolSpy","free":true}\'>{"tool":"Image to Text","free":true,"languages":["English","Bengali","Hindi"],"private":true}</textarea>'
    +'<div class="row mt"><button class="btn primary" id="jsFmt">✨ Format / Beautify</button><button class="btn" id="jsMin">Minify</button><button class="btn" id="jsVal">✓ Validate</button></div>'
    +'<p class="status" id="jsStatus"></p>'
    +'<label class="flabel" for="jsOut" style="margin-top:14px">Result</label>'
    +'<textarea class="inp mono" id="jsOut" style="min-height:190px" readonly placeholder="Formatted JSON appears here"></textarea>'
    +'<div class="row mt"><button class="btn dark" id="jsCopy">📋 Copy Result</button><button class="btn" id="jsDl">⬇ Download .json</button></div></div>';
  var inp=$("#jsIn",root),out=$("#jsOut",root),st=$("#jsStatus",root);
  function parse(){try{return{ok:true,val:JSON.parse(inp.value)}}catch(e){return{ok:false,err:e.message}}}
  function show(r,txt){if(r.ok){out.value=txt;st.className="status ok";st.textContent="✓ Valid JSON — "+txt.length+" characters"}
    else{out.value="";st.className="status err";st.textContent="✗ Invalid JSON: "+r.err}}
  $("#jsFmt",root).addEventListener("click",function(){var r=parse();show(r,r.ok?JSON.stringify(r.val,null,2):"")});
  $("#jsMin",root).addEventListener("click",function(){var r=parse();show(r,r.ok?JSON.stringify(r.val):"")});
  $("#jsVal",root).addEventListener("click",function(){var r=parse();show(r,r.ok?JSON.stringify(r.val,null,2):"")});
  $("#jsCopy",root).addEventListener("click",function(){if(out.value)copyText(out.value);else toast("Format some JSON first")});
  $("#jsDl",root).addEventListener("click",function(){if(out.value)downloadBlob(new Blob([out.value],{type:"application/json"}),"data.json");else toast("Format some JSON first")});
};
BUILDERS["color-converter"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols"><div>'
    +'<label class="flabel" for="colPick">Pick a colour</label><input class="inp" id="colPick" type="color" value="#65a30d" style="height:64px;padding:6px">'
    +'<label class="flabel" for="colHex" style="margin-top:14px">HEX code</label><input class="inp mono" id="colHex" value="#65A30D">'
    +'<div class="kv" style="margin-top:14px" id="colVals"></div></div>'
    +'<div><div id="colPreview" style="height:150px;border-radius:16px;border:1px solid var(--line)"></div>'
    +'<h4 style="margin:18px 0 10px;font-size:14px">Shades &amp; tints <span style="color:var(--muted);font-weight:400">(tap to copy)</span></h4>'
    +'<div class="swatches" id="colShades"></div></div></div></div>';
  function hexToRgb(h){h=h.replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
    if(!/^[0-9a-f]{6}$/i.test(h))return null;return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
  function rgbToHex(r,g,b){return "#"+[r,g,b].map(function(n){return("0"+Math.round(Math.max(0,Math.min(255,n))).toString(16)).slice(-2)}).join("").toUpperCase()}
  function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0;
    if(mx!==mn){var d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);
      if(mx===r)h=(g-b)/d+(g<b?6:0);else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60}
    return[Math.round(h),Math.round(s*100),Math.round(l*100)]}
  function render(hex){
    var rgb=hexToRgb(hex);if(!rgb)return;
    hex=rgbToHex(rgb[0],rgb[1],rgb[2]);
    $("#colPick",root).value=hex;$("#colHex",root).value=hex;
    $("#colPreview",root).style.background=hex;
    var hsl=rgbToHsl(rgb[0],rgb[1],rgb[2]);
    var vals=[["HEX",hex],["RGB","rgb("+rgb.join(", ")+")"],["HSL","hsl("+hsl[0]+", "+hsl[1]+"%, "+hsl[2]+"%)"]];
    $("#colVals",root).innerHTML=vals.map(function(v){return '<div class="k"><small>'+v[0]+'</small><b class="mono" style="font-size:13.5px">'+v[1]+'</b><br><button class="btn sm" data-copy="'+v[1]+'" style="margin-top:8px">Copy</button></div>'}).join("");
    var shades=[];
    [0.75,0.55,0.35,0.18].forEach(function(f){shades.push(rgbToHex(rgb[0]*f,rgb[1]*f,rgb[2]*f))});
    shades.push(hex);
    [0.25,0.5,0.75,0.9].forEach(function(f){shades.push(rgbToHex(rgb[0]+(255-rgb[0])*f,rgb[1]+(255-rgb[1])*f,rgb[2]+(255-rgb[2])*f))});
    $("#colShades",root).innerHTML=shades.map(function(s){return '<div class="swatch"><i style="background:'+s+'"></i><button data-copy="'+s+'" class="mono">'+s+"</button></div>"}).join("");
    wireCopyButtons(root);
  }
  $("#colPick",root).addEventListener("input",function(){render(this.value)});
  $("#colHex",root).addEventListener("input",function(){if(hexToRgb(this.value))render(this.value)});
  render("#65a30d");
};
BUILDERS["unit-converter"]=function(root){
  var CATS={
    Length:{units:{mm:0.001,cm:0.01,m:1,km:1000,inch:0.0254,feet:0.3048,yard:0.9144,mile:1609.344},def:["km","mile"]},
    Weight:{units:{g:0.001,kg:1,tonne:1000,ounce:0.0283495,pound:0.453592},def:["kg","pound"]},
    Data:{units:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},def:["MB","GB"]},
    Temperature:{units:{Celsius:1,Fahrenheit:1,Kelvin:1},def:["Celsius","Fahrenheit"]}
  };
  root.innerHTML='<div class="panel"><label class="flabel">Category</label><div class="toggles" id="unCats">'
    +Object.keys(CATS).map(function(c,i){return '<button class="tgl'+(i===0?" on":"")+'" data-cat="'+c+'">'+c+"</button>"}).join("")+"</div>"
    +'<div class="cols" style="margin-top:18px"><div><label class="flabel" for="unVal">Value</label><input class="inp" id="unVal" type="number" value="1" step="any">'
    +'<label class="flabel" for="unFrom" style="margin-top:12px">From</label><select class="inp" id="unFrom"></select></div>'
    +'<div><label class="flabel">Result</label><div class="big-out" id="unOut" style="min-height:56px;padding:13px 18px">—</div>'
    +'<label class="flabel" for="unTo" style="margin-top:12px">To</label><select class="inp" id="unTo"></select></div></div>'
    +'<div class="row mt"><button class="btn" id="unSwap">⇅ Swap units</button><button class="btn dark" id="unCopy">📋 Copy Result</button></div>'
    +'<p class="status" id="unFormula"></p></div>';
  var cat="Length";
  function fillUnits(){
    var units=Object.keys(CATS[cat].units);
    $("#unFrom",root).innerHTML=units.map(function(u){return '<option'+(u===CATS[cat].def[0]?" selected":"")+">"+u+"</option>"}).join("");
    $("#unTo",root).innerHTML=units.map(function(u){return '<option'+(u===CATS[cat].def[1]?" selected":"")+">"+u+"</option>"}).join("");
  }
  function convert(){
    var v=parseFloat($("#unVal",root).value),from=$("#unFrom",root).value,to=$("#unTo",root).value;
    if(isNaN(v)){$("#unOut",root).textContent="—";$("#unFormula",root).textContent="";return}
    var res;
    if(cat==="Temperature"){
      var c=from==="Celsius"?v:from==="Fahrenheit"?(v-32)*5/9:v-273.15;
      res=to==="Celsius"?c:to==="Fahrenheit"?c*9/5+32:c+273.15;
    }else res=v*CATS[cat].units[from]/CATS[cat].units[to];
    var txt=(Math.abs(res)>=0.0001||res===0)?String(Math.round(res*1e6)/1e6):res.toExponential(4);
    $("#unOut",root).textContent=txt+" "+to;
    $("#unFormula",root).textContent=v+" "+from+" = "+txt+" "+to;
  }
  $$("#unCats .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#unCats .tgl",root).forEach(function(x){x.classList.remove("on")});b.classList.add("on");
    cat=b.getAttribute("data-cat");fillUnits();convert()})});
  ["unVal","unFrom","unTo"].forEach(function(id){$("#"+id,root).addEventListener("input",convert);$("#"+id,root).addEventListener("change",convert)});
  $("#unSwap",root).addEventListener("click",function(){var f=$("#unFrom",root),t=$("#unTo",root),tmp=f.value;f.value=t.value;t.value=tmp;convert()});
  $("#unCopy",root).addEventListener("click",function(){copyText($("#unFormula",root).textContent||$("#unOut",root).textContent)});
  fillUnits();convert();
};

/* ---------- shared helpers for batch 2 ---------- */
function makeSampleFile(name,variant){
  return new Promise(function(res){
    var c=document.createElement("canvas");c.width=1200;c.height=800;
    var x=c.getContext("2d");
    var g=x.createLinearGradient(0,0,0,800);
    if(variant===1){g.addColorStop(0,"#f59e0b");g.addColorStop(.55,"#e11d48");g.addColorStop(1,"#7c3aed")}
    else if(variant===2){g.addColorStop(0,"#312e81");g.addColorStop(.55,"#0f766e");g.addColorStop(1,"#134e4a")}
    else if(variant===3){g.addColorStop(0,"#facc15");g.addColorStop(.55,"#f97316");g.addColorStop(1,"#65a30d")}
    else{g.addColorStop(0,"#38bdf8");g.addColorStop(.55,"#65a30d");g.addColorStop(1,"#14532d")}
    x.fillStyle=g;x.fillRect(0,0,1200,800);
    x.fillStyle=variant===1?"#fde68a":"#fef08a";
    x.beginPath();x.arc(variant%2?300:920,180,95,0,7);x.fill();
    x.fillStyle="rgba(255,255,255,.9)";
    [[220,150,70],[300,140,52],[700,110,60],[775,102,44]].forEach(function(cl){
      x.beginPath();x.arc(cl[0],cl[1],cl[2],0,7);x.fill()});
    x.fillStyle=variant===1?"#4c1d95":"#166534";
    x.beginPath();x.moveTo(0,800);x.lineTo(340,430);x.lineTo(620,800);x.closePath();x.fill();
    x.fillStyle=variant===1?"#312e81":"#14532d";
    x.beginPath();x.moveTo(420,800);x.lineTo(820,380);x.lineTo(1200,800);x.closePath();x.fill();
    x.fillStyle="#ffffff";x.font="800 72px Arial, sans-serif";x.textAlign="center";
    x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=14;
    x.fillText(["ToolSpy Sample","Sample Page 2","Sample Three","Sample Four"][variant]||"ToolSpy Sample",600,690);
    x.font="600 38px Arial, sans-serif";
    x.fillText(["Mountains, sky and sun","Sunset colours","Night hills","Golden hour"][variant]||"",600,745);
    c.toBlob(function(b){res(new File([b],name||"sample-image.png",{type:"image/png"}))},"image/png");
  });
}
function wireSampleBtn(root,id,handler,variant){
  var b=$("#"+id,root);
  if(b)b.addEventListener("click",function(){makeSampleFile("sample-image.png",variant||0).then(handler)});
}
function downloadCanvas(canvas,name,type,q){
  canvas.toBlob(function(b){if(b)downloadBlob(b,name);else toast("Download failed in this browser")},type||"image/png",q);
}
function baseName(file,fallback){
  var n=(file&&file.name)||fallback||"image";
  return n.replace(/\.[^.]+$/,"").replace(/[^\w\- ]+/g,"").trim()||"image";
}

/* ---------- builders batch 2: image ---------- */
BUILDERS["image-cropper"]=function(root){
  root.innerHTML='<div class="panel"><h3>1 · Add your image</h3>'+dropzoneHTML("cropDrop","Upload image to crop")
    +'<div class="row mt"><button class="btn" id="cropSample">▶ Try a sample image</button><span class="status" style="margin:0">No image handy? Test cropping instantly.</span></div>'
    +'<div id="cropStage" style="margin-top:16px"></div><p class="status" id="cropInfo"></p></div>'
    +'<div class="panel"><h3>2 · Shape &amp; download</h3>'
    +'<label class="flabel">Crop shape</label><div class="toggles" id="cropShapes">'
    +'<button class="tgl on" data-ratio="0">Free</button><button class="tgl" data-ratio="1">1:1 Square</button>'
    +'<button class="tgl" data-ratio="1.7778">16:9 Wide</button><button class="tgl" data-ratio="0.5625">9:16 Story</button>'
    +'<button class="tgl" data-ratio="0.8">4:5 Portrait</button><button class="tgl" data-ratio="1.5">3:2 Photo</button></div>'
    +'<p class="status" id="cropSize">Add an image, then drag the green box. Drag the round corner to resize.</p>'
    +'<div class="row mt"><button class="btn primary" id="cropGo" disabled>✂ Download Cropped Image</button>'
    +'<select class="inp" id="cropFmt" style="width:auto;min-height:46px" aria-label="Download format"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></div></div>';
  var loaded=null,file=null,ratio=0,crop={x:40,y:40,w:200,h:150},box=null,wrap=null;
  function stageW(){return wrap?wrap.clientWidth:0}
  function stageH(){return wrap?wrap.clientHeight:0}
  function clampCrop(){
    var W=stageW(),H=stageH();if(!W||!H)return;
    crop.w=Math.max(44,Math.min(crop.w,W));crop.h=Math.max(44,Math.min(crop.h,H));
    if(ratio){crop.h=crop.w/ratio;if(crop.h>H){crop.h=H;crop.w=H*ratio}if(crop.h<44){crop.h=44;crop.w=44*ratio}}
    crop.x=Math.max(0,Math.min(crop.x,W-crop.w));crop.y=Math.max(0,Math.min(crop.y,H-crop.h));
  }
  function paint(){
    if(!box||!loaded)return;clampCrop();
    box.style.left=crop.x+"px";box.style.top=crop.y+"px";
    box.style.width=crop.w+"px";box.style.height=crop.h+"px";
    var sx=loaded.width/stageW(),sy=loaded.height/stageH();
    var pw=Math.round(crop.w*sx),ph=ratio?Math.round(pw/ratio):Math.round(crop.h*sy);
    $("#cropSize",root).textContent="Crop size: "+pw+" × "+ph+" px (full original resolution)";
  }
  function setRatio(r){
    ratio=r;if(!loaded)return;
    var W=stageW(),H=stageH();
    if(ratio){crop.w=Math.min(W*0.8,H*0.8*ratio);crop.h=crop.w/ratio}
    else{crop.w=W*0.8;crop.h=H*0.8}
    crop.x=(W-crop.w)/2;crop.y=(H-crop.h)/2;paint();
  }
  function handle(f){
    if(!f.type||f.type.indexOf("image")!==0){$("#cropInfo",root).textContent="Please choose an image file.";return}
    file=f;loadImage(f).then(function(r){
      loaded=r;
      $("#cropStage",root).innerHTML='<div class="crop-wrap" id="cropWrap" style="aspect-ratio:'+r.width+'/'+r.height+'"><img alt="Image to crop" src="'+r.url+'">'
        +'<div class="crop-box" id="cropBox"><div class="crop-handle" id="cropHandle" aria-label="Resize crop">⤡</div></div></div>';
      wrap=$("#cropWrap",root);box=$("#cropBox",root);
      $("#cropInfo",root).textContent=(f.name||"pasted-image")+" · "+r.width+" × "+r.height+" px · "+fmtBytes(f.size);
      $("#cropGo",root).disabled=false;
      var img=$("img",wrap);
      function init(){setRatio(ratio)}
      if(img.complete&&img.naturalWidth)init();else img.addEventListener("load",init);
      var drag=null;
      function pos(e){var rect=wrap.getBoundingClientRect();return{x:e.clientX-rect.left,y:e.clientY-rect.top}}
      box.addEventListener("pointerdown",function(e){
        e.preventDefault();box.setPointerCapture(e.pointerId);
        var p=pos(e),isHandle=e.target.id==="cropHandle";
        drag={mode:isHandle?"resize":"move",startX:p.x,startY:p.y,orig:{x:crop.x,y:crop.y,w:crop.w,h:crop.h}};
      });
      box.addEventListener("pointermove",function(e){
        if(!drag)return;var p=pos(e),dx=p.x-drag.startX,dy=p.y-drag.startY;
        if(drag.mode==="move"){crop.x=drag.orig.x+dx;crop.y=drag.orig.y+dy}
        else{
          crop.w=drag.orig.w+dx;
          crop.h=ratio?crop.w/ratio:drag.orig.h+dy;
          if(ratio&&Math.abs(dy)>Math.abs(dx)){crop.h=drag.orig.h+dy;crop.w=crop.h*ratio}
        }
        paint();
      });
      ["pointerup","pointercancel"].forEach(function(ev){box.addEventListener(ev,function(){drag=null})});
    }).catch(function(e){$("#cropInfo",root).textContent=e.message});
  }
  wireDropzone(root,"cropDrop",handle);
  wireSampleBtn(root,"cropSample",handle,0);
  $$("#cropShapes .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#cropShapes .tgl",root).forEach(function(x){x.classList.remove("on")});b.classList.add("on");
    setRatio(parseFloat(b.getAttribute("data-ratio")));
  })});
  window.addEventListener("resize",function(){if(box&&document.body.contains(box))paint()});
  $("#cropGo",root).addEventListener("click",function(){
    if(!loaded)return;
    var sx=loaded.width/stageW(),sy=loaded.height/stageH();
    var cx=Math.round(crop.x*sx),cy=Math.round(crop.y*sy);
    var cw=Math.max(1,Math.round(crop.w*sx)),ch=ratio?Math.max(1,Math.round(cw/ratio)):Math.max(1,Math.round(crop.h*sy));
    if(ch>loaded.height){ch=loaded.height;if(ratio)cw=Math.round(ch*ratio)}
    if(cw>loaded.width){cw=loaded.width;if(ratio)ch=Math.round(cw/ratio)}
    cx=Math.min(cx,loaded.width-cw);cy=Math.min(cy,loaded.height-ch);
    var c=document.createElement("canvas");c.width=cw;c.height=ch;
    var ctx=c.getContext("2d");
    var fmt=$("#cropFmt",root).value;
    if(fmt==="image/jpeg"){ctx.fillStyle="#fff";ctx.fillRect(0,0,cw,ch)}
    ctx.drawImage(loaded.img,cx,cy,cw,ch,0,0,cw,ch);
    downloadCanvas(c,baseName(file,"cropped")+"-cropped-"+cw+"x"+ch+(fmt==="image/jpeg"?".jpg":".png"),fmt,0.92);
    $("#cropSize",root).textContent="Downloaded ✓ Cropped to "+cw+" × "+ch+" px at full resolution.";
  });
};


BUILDERS["photo-filters"]=function(root){
  var sliders=[["fltBright","Brightness",0,200,100,"%"],["fltContrast","Contrast",0,200,100,"%"],
    ["fltSat","Saturation",0,250,100,"%"],["fltGray","Grayscale",0,100,0,"%"],
    ["fltSepia","Sepia (vintage)",0,100,0,"%"],["fltBlur","Blur",0,10,0,"px"]];
  imageToolShell(root,"flt",
    '<label class="flabel">One-tap presets</label><div class="toggles" id="fltPresets">'
    +'<button class="tgl on" data-preset="normal">Normal</button><button class="tgl" data-preset="vivid">✨ Vivid</button>'
    +'<button class="tgl" data-preset="mono">Mono</button><button class="tgl" data-preset="vintage">Vintage</button>'
    +'<button class="tgl" data-preset="warm">Warm</button><button class="tgl" data-preset="cool">Cool</button>'
    +'<button class="tgl" data-preset="soft">Soft</button></div>'
    +sliders.map(function(s){
      return '<label class="flabel" for="'+s[0]+'" style="margin-top:12px">'+s[1]+': <span id="'+s[0]+'V">'+s[4]+'</span>'+s[5]+'</label>'
        +'<input type="range" id="'+s[0]+'" min="'+s[2]+'" max="'+s[3]+'" value="'+s[4]+'">';
    }).join("")
    +'<div class="row mt"><button class="btn primary" id="fltGo" disabled>⬇ Download Edited Photo</button>'
    +'<button class="btn" id="fltReset">↺ Reset</button>'
    +'<select class="inp" id="fltFmt" style="width:auto;min-height:46px" aria-label="Download format"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div>');
  var state=wireImageTool(root,"flt",function(){$("#fltGo",root).disabled=false;preview()});
  function vals(){var o={};sliders.forEach(function(s){o[s[0]]=+$("#"+s[0],root).value});return o}
  function filterStr(v){
    return "brightness("+v.fltBright+"%) contrast("+v.fltContrast+"%) saturate("+v.fltSat+"%) grayscale("
      +v.fltGray+"%) sepia("+v.fltSepia+"%) blur("+v.fltBlur+"px)";
  }
  function preview(){
    if(!state.loaded)return;
    sliders.forEach(function(s){$("#"+s[0]+"V",root).textContent=$("#"+s[0],root).value});
    var img=$("#fltPrev img",root);
    if(img)img.style.filter=filterStr(vals());
    $("#fltOut",root).innerHTML='<p class="status" style="text-align:center;margin:0">Live preview above · download is full size '
      +state.loaded.width+" × "+state.loaded.height+" px</p>";
    $("#fltStatus",root).className="status ok";$("#fltStatus",root).textContent="Filter applied to preview ✓ Download when it looks right.";
  }
  var PRESETS={normal:[100,100,100,0,0,0],vivid:[108,118,165,0,0,0],mono:[105,115,0,100,0,0],
    vintage:[104,92,72,0,62,0],warm:[110,105,128,0,28,0],cool:[102,108,112,0,0,0],soft:[112,88,92,0,12,1]};
  $$("#fltPresets .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#fltPresets .tgl",root).forEach(function(x){x.classList.remove("on")});b.classList.add("on");
    var p=PRESETS[b.getAttribute("data-preset")];
    sliders.forEach(function(s,i){$("#"+s[0],root).value=p[i]});
    if(b.getAttribute("data-preset")==="cool")toast("Cool preset: raise Contrast or lower Saturation for a colder look");
    preview();
  })});
  sliders.forEach(function(s){$("#"+s[0],root).addEventListener("input",function(){
    $$("#fltPresets .tgl",root).forEach(function(x){x.classList.remove("on")});preview()})});
  $("#fltReset",root).addEventListener("click",function(){
    sliders.forEach(function(s){$("#"+s[0],root).value=s[4]});
    $$("#fltPresets .tgl",root).forEach(function(x){x.classList.toggle("on",x.getAttribute("data-preset")==="normal")});
    preview();toast("Filters reset");
  });
  $("#fltGo",root).addEventListener("click",function(){
    if(!state.loaded)return;
    var c=document.createElement("canvas");c.width=state.loaded.width;c.height=state.loaded.height;
    var x=c.getContext("2d"),fmt=$("#fltFmt",root).value;
    if(fmt==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}
    try{x.filter=filterStr(vals())}catch(e){}
    x.drawImage(state.loaded.img,0,0);
    downloadCanvas(c,baseName(state.file,"photo")+"-filtered"+(fmt==="image/jpeg"?".jpg":".png"),fmt,0.92);
  });
};


BUILDERS["favicon-generator"]=function(root){
  imageToolShell(root,"fav",
    '<p class="status" style="margin-top:0">Square logos work best. Your image is centred on a square — never stretched.</p>'
    +'<div id="favSizes"></div>'
    +'<div class="row mt"><button class="btn primary" id="favIco" disabled>⬇ Download favicon.ico (16+32+48)</button></div>'
    +'<p class="status">The .ico is a real ICO file with 16, 32 and 48 px images inside — not a renamed PNG.</p>');
  var state=wireImageTool(root,"fav",function(){render()});
  function iconCanvas(size){
    var c=document.createElement("canvas");c.width=size;c.height=size;
    var x=c.getContext("2d"),img=state.loaded.img;
    var scale=Math.min(size/state.loaded.width,size/state.loaded.height);
    var w=state.loaded.width*scale,h=state.loaded.height*scale;
    x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";
    x.drawImage(img,(size-w)/2,(size-h)/2,w,h);
    return c;
  }
  function render(){
    if(!state.loaded)return;
    var sizes=[16,32,48,180];
    $("#favSizes",root).innerHTML='<div class="thumbrow">'+sizes.map(function(s){
      var url=iconCanvas(s).toDataURL("image/png");
      var label=s===180?"180 px · Apple touch icon":s+" × "+s+" px";
      return '<div class="thumb"><img alt="Favicon preview '+s+' pixels" src="'+url+'" style="width:'+Math.min(118,Math.max(32,s))+'px;height:'+Math.min(118,Math.max(32,s))+'px;object-fit:contain;margin:0 auto;background:repeating-conic-gradient(#e5e7eb 0% 25%,#fff 0% 50%) 0 0/14px 14px">'
        +'<small>'+label+'</small><button class="btn sm" data-favsize="'+s+'">⬇ PNG '+s+'</button></div>';
    }).join("")+"</div>";
    $$("[data-favsize]",root).forEach(function(b){b.addEventListener("click",function(){
      var s=+b.getAttribute("data-favsize");
      downloadCanvas(iconCanvas(s),s===180?"apple-touch-icon.png":"favicon-"+s+"x"+s+".png","image/png");
    })});
    $("#favIco",root).disabled=false;
    $("#favStatus",root).className="status ok";
    $("#favStatus",root).textContent="Favicons ready ✓ Download the sizes you need, or the all-in-one .ico.";
  }
  $("#favIco",root).addEventListener("click",function(){
    if(!state.loaded)return;
    var sizes=[16,32,48],pngs=[],done=0;
    sizes.forEach(function(s,i){
      iconCanvas(s).toBlob(function(b){
        b.arrayBuffer().then(function(buf){
          pngs[i]=new Uint8Array(buf);done++;
          if(done===sizes.length){
            var header=6+16*sizes.length,total=header;
            pngs.forEach(function(p){total+=p.length});
            var ico=new Uint8Array(total),dv=new DataView(ico.buffer);
            dv.setUint16(0,0,true);dv.setUint16(2,1,true);dv.setUint16(4,sizes.length,true);
            var off=header;
            sizes.forEach(function(sz,i){
              var e=6+16*i;
              ico[e]=sz>=256?0:sz;ico[e+1]=sz>=256?0:sz;ico[e+2]=0;ico[e+3]=0;
              dv.setUint16(e+4,1,true);dv.setUint16(e+6,32,true);
              dv.setUint32(e+8,pngs[i].length,true);dv.setUint32(e+12,off,true);
              ico.set(pngs[i],off);off+=pngs[i].length;
            });
            downloadBlob(new Blob([ico],{type:"image/x-icon"}),"favicon.ico");
            $("#favStatus",root).textContent="favicon.ico downloaded ✓ Real ICO with 16, 32 and 48 px inside.";
          }
        });
      },"image/png");
    });
  });
};

BUILDERS["image-to-pdf"]=function(root){
  root.innerHTML='<div class="panel"><h3>1 · Add images (one page each)</h3>'
    +'<div class="drop" id="pdfDrop" role="button" tabindex="0" aria-label="Add images for PDF"><strong>📁 Tap to choose images</strong>'
    +'<span>or drag &amp; drop here · you can add many at once, and add more later<br>Processed privately on your device — nothing is uploaded</span></div>'
    +'<input type="file" id="pdfFile" accept="image/*" multiple hidden>'
    +'<div class="row mt"><button class="btn" id="pdfSample">▶ Add sample images</button>'
    +'<button class="btn" id="pdfClear" disabled>Clear all</button><span class="status" style="margin:0" id="pdfCount">No pages yet</span></div>'
    +'<div class="thumbrow" id="pdfThumbs"></div></div>'
    +'<div class="panel"><h3>2 · Page settings &amp; download</h3>'
    +'<div class="cols"><div><label class="flabel" for="pdfSize">Page size</label>'
    +'<select class="inp" id="pdfSize"><option value="a4" selected>A4</option><option value="letter">Letter</option><option value="fit">Fit to image (no margins)</option></select></div>'
    +'<div><label class="flabel" for="pdfOrient">Orientation</label>'
    +'<select class="inp" id="pdfOrient"><option value="portrait" selected>Portrait</option><option value="landscape">Landscape</option><option value="auto">Auto (match each image)</option></select></div></div>'
    +'<div class="row mt"><button class="btn primary" id="pdfGo" disabled>📄 Create &amp; Download PDF</button></div>'
    +'<p class="status" id="pdfStatus">Images are centred on each page at their true shape — never stretched.</p></div>';
  var pages=[]; /* {file,img,url,width,height} */
  function refresh(){
    $("#pdfCount",root).textContent=pages.length?pages.length+" page"+(pages.length===1?"":"s")+" ready":"No pages yet";
    $("#pdfGo",root).disabled=!pages.length;
    $("#pdfClear",root).disabled=!pages.length;
    $("#pdfThumbs",root).innerHTML=pages.map(function(p,i){
      return '<div class="thumb"><img alt="PDF page '+(i+1)+'" src="'+p.url+'"><small>Page '+(i+1)+"<br>"+esc(p.file.name||"image")
        +"<br>"+p.width+" × "+p.height+'</small><button class="btn sm" data-pdfdel="'+i+'">Remove</button></div>';
    }).join("");
    $$("[data-pdfdel]",root).forEach(function(b){b.addEventListener("click",function(){
      pages.splice(+b.getAttribute("data-pdfdel"),1);refresh();toast("Page removed")})});
  }
  function addFiles(files){
    var list=Array.prototype.slice.call(files).filter(function(f){return f.type&&f.type.indexOf("image")===0});
    if(!list.length){$("#pdfStatus",root).className="status err";$("#pdfStatus",root).textContent="Please choose image files.";return}
    var pending=list.length;
    list.forEach(function(f){
      loadImage(f).then(function(r){
        pages.push({file:f,img:r.img,url:r.url,width:r.width,height:r.height});
      }).catch(function(){}).then(function(){if(--pending===0){refresh();
        $("#pdfStatus",root).className="status ok";
        $("#pdfStatus",root).textContent=pages.length+" page(s) ready. Choose page settings, then create your PDF.";}});
    });
  }
  var dz=$("#pdfDrop",root),fi=$("#pdfFile",root);
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){addFiles(fi.files);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){addFiles(e.dataTransfer.files)});
  $("#pdfSample",root).addEventListener("click",function(){
    $("#pdfStatus",root).className="status";$("#pdfStatus",root).textContent="Adding sample images…";
    Promise.all([makeSampleFile("sample-page-1.png",0),makeSampleFile("sample-page-2.png",1)])
      .then(function(fs){addFiles(fs)});
  });
  $("#pdfClear",root).addEventListener("click",function(){pages=[];refresh();toast("All pages cleared")});
  function jpegBytes(page){
    var maxDim=1800,scale=Math.min(1,maxDim/Math.max(page.width,page.height));
    var w=Math.max(1,Math.round(page.width*scale)),h=Math.max(1,Math.round(page.height*scale));
    var c=document.createElement("canvas");c.width=w;c.height=h;
    var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(page.img,0,0,w,h);
    var data=c.toDataURL("image/jpeg",0.88).split(",")[1];
    var bin=atob(data),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return {bytes:bytes,w:w,h:h};
  }
  $("#pdfGo",root).addEventListener("click",function(){
    if(!pages.length)return;
    var btn=this;btn.disabled=true;
    $("#pdfStatus",root).className="status";$("#pdfStatus",root).textContent="Building your PDF…";
    try{
      var sizeKey=$("#pdfSize",root).value,orient=$("#pdfOrient",root).value;
      var SIZES={a4:[595.28,841.89],letter:[612,792]};
      var chunks=[],offsets=[],length=0;
      function push(data){
        var b=typeof data==="string"?new TextEncoder().encode(data):data;
        chunks.push(b);length+=b.length;
      }
      function obj(num,body){
        offsets[num]=length;push(num+" 0 obj\n");push(body);push("\nendobj\n");
      }
      push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
      var n=pages.length;
      /* objects: 1 catalog, 2 pages, then per page: page, content, image */
      var kids=[];
      for(var i=0;i<n;i++)kids.push((3+i*3)+" 0 R");
      obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
      obj(2,"<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+n+" >>");
      pages.forEach(function(page,i){
        var jpg=jpegBytes(page);
        var pw,ph;
        if(sizeKey==="fit"){
          var s=595.28/Math.max(jpg.w,jpg.h);
          pw=Math.round(jpg.w*s*100)/100;ph=Math.round(jpg.h*s*100)/100;
        }else{
          pw=SIZES[sizeKey][0];ph=SIZES[sizeKey][1];
          var landscape=orient==="landscape"||(orient==="auto"&&jpg.w>jpg.h);
          if(landscape){var t=pw;pw=ph;ph=t}
        }
        var margin=sizeKey==="fit"?0:36;
        var availW=pw-margin*2,availH=ph-margin*2;
        var fit=Math.min(availW/jpg.w,availH/jpg.h);
        var dw=Math.round(jpg.w*fit*100)/100,dh=Math.round(jpg.h*fit*100)/100;
        var dx=Math.round((pw-dw)/2*100)/100,dy=Math.round((ph-dh)/2*100)/100;
        var pageObj=3+i*3,contentObj=4+i*3,imageObj=5+i*3;
        obj(pageObj,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pw+" "+ph+"] "
          +"/Resources << /XObject << /Im"+i+" "+imageObj+" 0 R >> >> /Contents "+contentObj+" 0 R >>");
        var content="q "+dw+" 0 0 "+dh+" "+dx+" "+dy+" cm /Im"+i+" Do Q";
        obj(contentObj,"<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream");
        offsets[imageObj]=length;
        push(imageObj+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+jpg.w+" /Height "+jpg.h
          +" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.bytes.length+" >>\nstream\n");
        push(jpg.bytes);push("\nendstream\nendobj\n");
      });
      var xrefPos=length,total=3+n*3;
      var xref="xref\n0 "+total+"\n0000000000 65535 f \n";
      for(var j=1;j<total;j++){
        var o=String(offsets[j]||0);
        while(o.length<10)o="0"+o;
        xref+=o+" 00000 n \n";
      }
      push(xref+"trailer\n<< /Size "+total+" /Root 1 0 R >>\nstartxref\n"+xrefPos+"\n%%EOF");
      var blob=new Blob(chunks,{type:"application/pdf"});
      downloadBlob(blob,"images-"+n+"-pages.pdf");
      $("#pdfStatus",root).className="status ok";
      $("#pdfStatus",root).textContent="PDF created ✓ "+n+" page(s), "+fmtBytes(blob.size)+". Check your downloads.";
    }catch(e){
      $("#pdfStatus",root).className="status err";
      $("#pdfStatus",root).textContent="PDF creation failed: "+e.message+". Try fewer or smaller images.";
    }
    btn.disabled=false;
  });
  refresh();
};

/* ---------- builders batch 2: text ---------- */
BUILDERS["text-diff-checker"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="diffA">Original text</label>'
    +'<textarea class="inp" id="diffA" style="min-height:190px">The quick brown fox\njumps over the lazy dog\nPrice: 100\nFree delivery</textarea></div>'
    +'<div><label class="flabel" for="diffB">Changed text</label>'
    +'<textarea class="inp" id="diffB" style="min-height:190px">The quick brown fox\njumps over the sleepy dog\nPrice: 120\nFree delivery\nOrder today</textarea></div></div>'
    +'<div class="row mt"><button class="btn primary" id="diffGo">⇄ Compare Texts</button>'
    +'<button class="btn" id="diffSwap">⇅ Swap</button><button class="btn dark" id="diffCopy">📋 Copy Result</button></div>'
    +'<p class="status" id="diffStatus"></p><div id="diffOut" style="margin-top:12px"></div></div>';
  var lastText="";
  function compare(){
    var a=$("#diffA",root).value.split("\n"),b=$("#diffB",root).value.split("\n");
    var st=$("#diffStatus",root);
    if(a.length>2000||b.length>2000){
      st.className="status err";st.textContent="Too much text — please keep each side under 2,000 lines so it stays fast.";
      $("#diffOut",root).innerHTML="";return;
    }
    /* LCS table */
    var m=a.length,n=b.length,dp=[];
    for(var i=0;i<=m;i++){dp.push(new Array(n+1).fill(0))}
    for(i=m-1;i>=0;i--)for(var j=n-1;j>=0;j--)
      dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
    var rows=[],added=0,removed=0,same=0;i=0;j=0;
    while(i<m&&j<n){
      if(a[i]===b[j]){rows.push(["same",a[i]]);same++;i++;j++}
      else if(dp[i+1][j]>=dp[i][j+1]){rows.push(["del",a[i]]);removed++;i++}
      else{rows.push(["add",b[j]]);added++;j++}
    }
    while(i<m){rows.push(["del",a[i]]);removed++;i++}
    while(j<n){rows.push(["add",b[j]]);added++;j++}
    lastText=rows.map(function(r){return (r[0]==="add"?"+ ":r[0]==="del"?"- ":"  ")+r[1]}).join("\n");
    $("#diffOut",root).innerHTML='<div class="kv" style="margin-bottom:14px">'
      +'<div class="k"><small>Added lines</small><b style="color:var(--good)">+ '+added+"</b></div>"
      +'<div class="k"><small>Removed lines</small><b style="color:var(--bad)">− '+removed+"</b></div>"
      +'<div class="k"><small>Unchanged lines</small><b>'+same+"</b></div></div>"
      +'<div class="diff-out">'+rows.map(function(r){
        var sign=r[0]==="add"?"+ ":r[0]==="del"?"− ":"&nbsp;&nbsp;";
        return '<div class="diff-line diff-'+r[0]+'">'+sign+esc(r[1]||" ")+"</div>";
      }).join("")+"</div>";
    st.className="status "+(added||removed?"":"ok");
    st.textContent=(added||removed)
      ?"Differences found: "+added+" added, "+removed+" removed, "+same+" unchanged."
      :"✓ The two texts are identical — no differences.";
  }
  $("#diffGo",root).addEventListener("click",compare);
  $("#diffSwap",root).addEventListener("click",function(){
    var a=$("#diffA",root),b=$("#diffB",root),t=a.value;a.value=b.value;b.value=t;compare()});
  $("#diffCopy",root).addEventListener("click",function(){
    if(lastText)copyText(lastText,"Diff copied ✓");else toast("Compare some text first")});
  compare();
};

BUILDERS["hashtag-generator"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="hashIn">Keywords or topic (separate with commas)</label>'
    +'<textarea class="inp" id="hashIn" style="min-height:90px" placeholder="e.g. home budget tips, saving money, meal prep">home budget tips, saving money, meal prep</textarea>'
    +'<label class="flabel" for="hashCount" style="margin-top:14px">How many hashtags: <span id="hashCountV">15</span></label>'
    +'<input type="range" id="hashCount" min="5" max="30" value="15">'
    +'<div class="row mt"><button class="btn primary" id="hashGo"># Generate Hashtags</button>'
    +'<button class="btn dark" id="hashCopy">📋 Copy All</button></div>'
    +'<p class="status" id="hashStatus">Tags are built from your keywords — tap any tag to copy just that one.</p>'
    +'<div class="row" id="hashOut" style="margin-top:14px"></div></div>';
  var tags=[];
  function cap(w){return w.charAt(0).toUpperCase()+w.slice(1)}
  function cleanPhrase(p){
    var s=p.toLowerCase();
    try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")}catch(e){}
    return s.replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(Boolean);
  }
  function generate(){
    var raw=$("#hashIn",root).value;
    var phrases=raw.split(/[,\n;]+/).map(function(s){return s.trim()}).filter(Boolean);
    var want=+$("#hashCount",root).value,st=$("#hashStatus",root);
    if(!phrases.length){
      st.className="status err";st.textContent="Type at least one keyword or topic first.";
      $("#hashOut",root).innerHTML="";tags=[];return;
    }
    var out=[],seen={};
    function add(tag){
      tag="#"+tag.replace(/[^A-Za-z0-9]/g,"");
      if(tag.length<3)return;
      var k=tag.toLowerCase();
      if(!seen[k]){seen[k]=1;out.push(tag)}
    }
    var phraseWords=phrases.map(cleanPhrase).filter(function(w){return w.length});
    /* 1: full phrases */
    phraseWords.forEach(function(words){add(words.map(cap).join(""))});
    /* 2: single strong words */
    phraseWords.forEach(function(words){
      words.forEach(function(w){if(w.length>=3)add(cap(w))});
    });
    /* 3: phrase + useful suffixes */
    var suffixes=["Tips","Ideas","Guide","Hacks","Daily","Life","Goals","Community","Lovers","Easy"];
    phraseWords.forEach(function(words){
      var base=words.map(cap).join("");
      suffixes.forEach(function(s){
        if(base.toLowerCase().slice(-s.length)!==s.toLowerCase())add(base+s)});
    });
    /* 4: word + suffix, and first-word combos */
    phraseWords.forEach(function(words){
      words.forEach(function(w){
        if(w.length>=4){["Tips","Ideas","Life"].forEach(function(s){
          if(w.toLowerCase()!==s.toLowerCase())add(cap(w)+s)})}
      });
    });
    if(phraseWords.length>1){
      add(phraseWords.map(function(w){return cap(w[0])}).join(""));
      add(cap(phraseWords[0][0])+cap(phraseWords[1][0])+"Tips");
    }
    tags=out.slice(0,want);
    $("#hashOut",root).innerHTML=tags.map(function(t){
      return '<button class="hash-chip" data-copy="'+esc(t)+'">'+esc(t)+"</button>"}).join("");
    wireCopyButtons($("#hashOut",root));
    st.className="status ok";
    st.textContent=tags.length+" hashtags ready ✓ Copy All pastes them ready for your post.";
  }
  $("#hashCount",root).addEventListener("input",function(){
    $("#hashCountV",root).textContent=this.value;generate()});
  $("#hashGo",root).addEventListener("click",generate);
  $("#hashIn",root).addEventListener("input",generate);
  $("#hashCopy",root).addEventListener("click",function(){
    if(tags.length)copyText(tags.join(" "),"All "+tags.length+" hashtags copied ✓");
    else toast("Generate hashtags first")});
  generate();
};

BUILDERS["duplicate-line-remover"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="dupIn">Your list (one item per line)</label>'
    +'<textarea class="inp" id="dupIn" style="min-height:180px" placeholder="Paste your list here…">apple\nbanana\nApple\norange\nbanana\n mango \nmango</textarea>'
    +'<div class="checkrow">'
    +'<label><input type="checkbox" id="dupTrim" checked> Trim spaces</label>'
    +'<label><input type="checkbox" id="dupCase"> Ignore upper / lower case</label>'
    +'<label><input type="checkbox" id="dupEmpty" checked> Remove empty lines</label></div>'
    +'<div class="row mt"><button class="btn primary" id="dupGo">🧹 Remove Duplicates</button>'
    +'<button class="btn dark" id="dupCopy">📋 Copy Result</button>'
    +'<button class="btn" id="dupDl">⬇ Download .txt</button></div>'
    +'<p class="status" id="dupStatus"></p>'
    +'<label class="flabel" for="dupOut" style="margin-top:14px">Clean list</label>'
    +'<textarea class="inp" id="dupOut" style="min-height:160px" readonly placeholder="Your clean list appears here"></textarea></div>';
  function run(){
    var trim=$("#dupTrim",root).checked,ignoreCase=$("#dupCase",root).checked,
        dropEmpty=$("#dupEmpty",root).checked;
    var lines=$("#dupIn",root).value.split("\n");
    var seen={},out=[],removed=0,empties=0;
    lines.forEach(function(line){
      var shown=trim?line.trim():line;
      if(dropEmpty&&!shown.trim()){empties++;return}
      var key=ignoreCase?shown.toLowerCase():shown;
      if(seen[key]){removed++;return}
      seen[key]=1;out.push(shown);
    });
    $("#dupOut",root).value=out.join("\n");
    var st=$("#dupStatus",root);
    st.className="status ok";
    st.textContent="✓ "+lines.length+" lines in → "+out.length+" unique lines out · "
      +removed+" duplicate"+(removed===1?"":"s")+" removed"
      +(empties?" · "+empties+" empty line"+(empties===1?"":"s")+" removed":"")+".";
  }
  $("#dupGo",root).addEventListener("click",run);
  ["dupIn","dupTrim","dupCase","dupEmpty"].forEach(function(id){
    $("#"+id,root).addEventListener("input",run);$("#"+id,root).addEventListener("change",run)});
  $("#dupCopy",root).addEventListener("click",function(){
    var v=$("#dupOut",root).value;if(v)copyText(v,"Clean list copied ✓");else toast("Nothing to copy yet")});
  $("#dupDl",root).addEventListener("click",function(){
    var v=$("#dupOut",root).value;if(v)downloadText(v,"clean-list.txt");else toast("Nothing to download yet")});
  run();
};


/* ---------- builders batch 2: utility ---------- */
BUILDERS["age-calculator"]=function(root){
  var today=new Date();
  function iso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="ageDob">Date of birth</label>'
    +'<input class="inp" id="ageDob" type="date" value="2000-01-15"></div>'
    +'<div><label class="flabel" for="ageAt">Calculate age at</label>'
    +'<input class="inp" id="ageAt" type="date" value="'+iso(today)+'"></div></div>'
    +'<div class="row mt"><button class="btn primary" id="ageGo">🎂 Calculate Age</button>'
    +'<button class="btn dark" id="ageCopy">📋 Copy Result</button></div>'
    +'<p class="status" id="ageStatus"></p><div id="ageOut" style="margin-top:14px"></div></div>';
  var lastText="";
  function calc(){
    var dobV=$("#ageDob",root).value,atV=$("#ageAt",root).value,st=$("#ageStatus",root);
    if(!dobV||!atV){st.className="status err";st.textContent="Please pick both dates.";$("#ageOut",root).innerHTML="";return}
    var dob=new Date(dobV+"T00:00:00"),at=new Date(atV+"T00:00:00");
    if(isNaN(dob)||isNaN(at)){st.className="status err";st.textContent="Those dates do not look right. Please check them.";return}
    if(dob>at){st.className="status err";st.textContent="Date of birth is after the “calculate at” date — please swap or fix the dates.";
      $("#ageOut",root).innerHTML="";lastText="";return}
    var years=at.getFullYear()-dob.getFullYear();
    var months=at.getMonth()-dob.getMonth();
    var days=at.getDate()-dob.getDate();
    if(days<0){
      months--;
      var prevMonthDays=new Date(at.getFullYear(),at.getMonth(),0).getDate();
      days+=prevMonthDays;
    }
    if(months<0){years--;months+=12}
    var totalDays=Math.round((at-dob)/86400000);
    var totalWeeks=Math.floor(totalDays/7),remDays=totalDays%7;
    var totalHours=totalDays*24;
    var nextB=new Date(at.getFullYear(),dob.getMonth(),dob.getDate());
    if(nextB<at)nextB=new Date(at.getFullYear()+1,dob.getMonth(),dob.getDate());
    var daysToB=Math.round((nextB-at)/86400000);
    var turning=nextB.getFullYear()-dob.getFullYear();
    var bornDay=dob.toLocaleDateString(undefined,{weekday:"long"});
    function pl(n,w){return n+" "+w+(+String(n).replace(/,/g,"")===1?"":"s")}
    lastText="Age: "+pl(years,"year")+", "+pl(months,"month")+", "+pl(days,"day")+" ("+totalDays.toLocaleString()+" days total). "
      +(daysToB===0?"Birthday is today — turning "+turning+"!":"Next birthday in "+pl(daysToB,"day")+", turning "+turning+".");
    $("#ageOut",root).innerHTML=
      '<div class="big-out" style="text-align:center">'+pl(years,"year")+", "+pl(months,"month")+", "+pl(days,"day")+"</div>"
      +'<div class="kv" style="margin-top:14px">'
      +'<div class="k"><small>Total days lived</small><b>'+pl(totalDays.toLocaleString(),"day")+"</b></div>"
      +'<div class="k"><small>Total weeks</small><b>'+pl(totalWeeks.toLocaleString(),"week")+", "+pl(remDays,"day")+"</b></div>"
      +'<div class="k"><small>Total hours</small><b>'+pl(totalHours.toLocaleString(),"hour")+"</b></div>"
      +'<div class="k"><small>Born on a</small><b>'+bornDay+"</b></div>"
      +'<div class="k"><small>Next birthday</small><b>'+(daysToB===0?"🎉 Today!":pl(daysToB,"day")+" away")+"</b></div>"
      +'<div class="k"><small>Turning</small><b>'+pl(turning,"year")+" old</b></div></div>";
    st.className="status ok";st.textContent="✓ Exact age calculated. "+(daysToB===0?"Happy birthday! 🎉":"");
  }
  $("#ageGo",root).addEventListener("click",calc);
  ["ageDob","ageAt"].forEach(function(id){$("#"+id,root).addEventListener("change",calc)});
  $("#ageCopy",root).addEventListener("click",function(){
    if(lastText)copyText(lastText,"Age result copied ✓");else toast("Calculate an age first")});
  calc();
};

BUILDERS["percentage-calculator"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="pctMode">Type of percentage sum</label>'
    +'<select class="inp" id="pctMode">'
    +'<option value="of" selected>What is X% of Y?</option>'
    +'<option value="what">X is what percent of Y?</option>'
    +'<option value="change">Percentage increase / decrease from X to Y</option>'
    +'<option value="inc">Increase X by Y%</option>'
    +'<option value="dec">Decrease X by Y% (discount)</option></select>'
    +'<div class="cols" style="margin-top:16px">'
    +'<div><label class="flabel" for="pctA" id="pctALabel">X (percent)</label>'
    +'<input class="inp" id="pctA" type="number" step="any" value="15"></div>'
    +'<div><label class="flabel" for="pctB" id="pctBLabel">Y (number)</label>'
    +'<input class="inp" id="pctB" type="number" step="any" value="200"></div></div>'
    +'<div class="big-out" id="pctOut" style="text-align:center;margin-top:18px">—</div>'
    +'<p class="status" id="pctFormula" style="text-align:center"></p>'
    +'<div class="row mt" style="justify-content:center"><button class="btn dark" id="pctCopy">📋 Copy Result</button></div></div>';
  var LABELS={of:["X (percent)","Y (number)"],what:["X (part)","Y (whole)"],
    change:["X (starting value)","Y (new value)"],inc:["X (number)","Y (percent increase)"],
    dec:["X (number / price)","Y (percent decrease / discount)"]};
  var lastText="";
  function fmt(n){
    if(!isFinite(n))return "—";
    var r=Math.round(n*10000)/10000;
    return r.toLocaleString(undefined,{maximumFractionDigits:4});
  }
  function calc(){
    var mode=$("#pctMode",root).value;
    $("#pctALabel",root).textContent=LABELS[mode][0];
    $("#pctBLabel",root).textContent=LABELS[mode][1];
    var a=parseFloat($("#pctA",root).value),b=parseFloat($("#pctB",root).value);
    var out=$("#pctOut",root),f=$("#pctFormula",root);
    if(isNaN(a)||isNaN(b)){out.textContent="—";f.textContent="Type both numbers to see the answer.";lastText="";return}
    var ans,formula;
    if(mode==="of"){ans=a/100*b;formula=a+"% of "+b+" = ("+a+" ÷ 100) × "+b+" = "+fmt(ans)}
    else if(mode==="what"){
      if(b===0){out.textContent="—";f.textContent="Y cannot be zero for this sum.";lastText="";return}
      ans=a/b*100;formula=a+" is "+fmt(ans)+"% of "+b+"  ·  ("+a+" ÷ "+b+") × 100";
      out.textContent=fmt(ans)+"%";f.textContent=formula;lastText=formula;return;
    }
    else if(mode==="change"){
      if(a===0){out.textContent="—";f.textContent="Starting value X cannot be zero for percentage change.";lastText="";return}
      ans=(b-a)/Math.abs(a)*100;
      var dir=ans>0?"increase":ans<0?"decrease":"no change";
      formula="From "+a+" to "+b+" is a "+fmt(Math.abs(ans))+"% "+dir+"  ·  (("+b+" − "+a+") ÷ "+a+") × 100";
      out.textContent=(ans>0?"+":"")+fmt(ans)+"%";f.textContent=formula;lastText=formula;return;
    }
    else if(mode==="inc"){ans=a*(1+b/100);formula=a+" increased by "+b+"% = "+a+" × "+fmt(1+b/100)+" = "+fmt(ans)}
    else{ans=a*(1-b/100);formula=a+" decreased by "+b+"% = "+a+" × "+fmt(1-b/100)+" = "+fmt(ans)
      +"  ·  you save "+fmt(a-ans)}
    out.textContent=fmt(ans);f.textContent=formula;lastText=formula;
  }
  ["pctMode","pctA","pctB"].forEach(function(id){
    $("#"+id,root).addEventListener("input",calc);$("#"+id,root).addEventListener("change",calc)});
  $("#pctCopy",root).addEventListener("click",function(){
    if(lastText)copyText(lastText,"Result copied ✓");else toast("Enter numbers first")});
  calc();
};

BUILDERS["bmi-calculator"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel">Units</label>'
    +'<div class="toggles" id="bmiUnits"><button class="tgl on" data-unit="metric">Metric (kg, cm)</button>'
    +'<button class="tgl" data-unit="imperial">Imperial (lb, ft / in)</button></div>'
    +'<div id="bmiMetric"><div class="cols" style="margin-top:16px">'
    +'<div><label class="flabel" for="bmiKg">Weight (kg)</label><input class="inp" id="bmiKg" type="number" step="any" min="1" value="70"></div>'
    +'<div><label class="flabel" for="bmiCm">Height (cm)</label><input class="inp" id="bmiCm" type="number" step="any" min="1" value="175"></div></div></div>'
    +'<div id="bmiImperial" style="display:none"><div class="cols" style="margin-top:16px">'
    +'<div><label class="flabel" for="bmiLb">Weight (lb)</label><input class="inp" id="bmiLb" type="number" step="any" min="1" value="154"></div>'
    +'<div><label class="flabel">Height (feet / inches)</label><div class="row" style="flex-wrap:nowrap">'
    +'<input class="inp" id="bmiFt" type="number" min="0" value="5" aria-label="Height feet">'
    +'<input class="inp" id="bmiIn" type="number" min="0" max="11" step="any" value="9" aria-label="Height inches"></div></div></div></div>'
    +'<div class="big-out" id="bmiOut" style="text-align:center;margin-top:18px">—</div>'
    +'<div class="bmi-bar" aria-hidden="true"><div class="bmi-marker" id="bmiMarker" style="left:50%"></div></div>'
    +'<div class="row" style="justify-content:space-between;font-size:12px;color:var(--muted);margin-top:6px">'
    +'<span>Under 18.5</span><span>18.5–24.9 Healthy</span><span>25–29.9</span><span>30+</span></div>'
    +'<p class="status" id="bmiStatus" style="text-align:center"></p>'
    +'<div class="note">BMI is a rough general guide, not medical advice. Muscle, age and body shape all matter — for personal health guidance, talk to a health professional.</div></div>';
  var unit="metric";
  function calc(){
    var kg,m;
    if(unit==="metric"){
      kg=parseFloat($("#bmiKg",root).value);m=parseFloat($("#bmiCm",root).value)/100;
    }else{
      kg=parseFloat($("#bmiLb",root).value)*0.453592;
      var inches=(parseFloat($("#bmiFt",root).value)||0)*12+(parseFloat($("#bmiIn",root).value)||0);
      m=inches*0.0254;
    }
    var out=$("#bmiOut",root),st=$("#bmiStatus",root);
    if(!(kg>0)||!(m>0)){out.textContent="—";st.textContent="Enter your weight and height to see your BMI.";return}
    var bmi=kg/(m*m);
    var cat=bmi<18.5?"Underweight":bmi<25?"Healthy weight ✓":bmi<30?"Overweight":"Obesity range";
    var lo=18.5*m*m,hi=24.9*m*m;
    var range=unit==="metric"
      ?lo.toFixed(1)+"–"+hi.toFixed(1)+" kg"
      :(lo/0.453592).toFixed(0)+"–"+(hi/0.453592).toFixed(0)+" lb";
    out.textContent="BMI "+bmi.toFixed(1)+" · "+cat;
    /* marker: map BMI 14..40 onto bar, healthy zone centred */
    var pct=Math.max(1,Math.min(99,(bmi-14)/(40-14)*100));
    $("#bmiMarker",root).style.left=pct+"%";
    st.className="status";
    st.textContent="For your height, the healthy BMI range (18.5–24.9) is about "+range+".";
  }
  $$("#bmiUnits .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#bmiUnits .tgl",root).forEach(function(x){x.classList.remove("on")});b.classList.add("on");
    unit=b.getAttribute("data-unit");
    $("#bmiMetric",root).style.display=unit==="metric"?"block":"none";
    $("#bmiImperial",root).style.display=unit==="imperial"?"block":"none";
    calc();
  })});
  ["bmiKg","bmiCm","bmiLb","bmiFt","bmiIn"].forEach(function(id){
    $("#"+id,root).addEventListener("input",calc)});
  calc();
};

BUILDERS["uuid-generator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="uuidCount">How many UUIDs (1–100)</label>'
    +'<input class="inp" id="uuidCount" type="number" min="1" max="100" value="5"></div>'
    +'<div><label class="flabel">Options</label><div class="checkrow" style="margin-top:2px">'
    +'<label><input type="checkbox" id="uuidUpper"> UPPERCASE</label></div></div></div>'
    +'<div class="row mt"><button class="btn primary" id="uuidGo">🎲 Generate UUIDs</button>'
    +'<button class="btn dark" id="uuidCopy">📋 Copy All</button>'
    +'<button class="btn" id="uuidDl">⬇ Download .txt</button></div>'
    +'<p class="status" id="uuidStatus">Version 4 (random) UUIDs from your device\'s secure random source. Tap any UUID to copy it.</p>'
    +'<div id="uuidOut" style="margin-top:12px"></div></div>';
  var list=[];
  function oneUUID(){
    if(crypto.randomUUID)return crypto.randomUUID();
    var b=new Uint8Array(16);crypto.getRandomValues(b);
    b[6]=(b[6]&0x0f)|0x40;b[8]=(b[8]&0x3f)|0x80;
    var h=Array.prototype.map.call(b,function(x){return ("0"+x.toString(16)).slice(-2)}).join("");
    return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
  }
  function gen(){
    var count=Math.max(1,Math.min(100,parseInt($("#uuidCount",root).value,10)||1));
    $("#uuidCount",root).value=count;
    var upper=$("#uuidUpper",root).checked;
    list=[];for(var i=0;i<count;i++){var u=oneUUID();list.push(upper?u.toUpperCase():u)}
    $("#uuidOut",root).innerHTML=list.map(function(u){
      return '<div class="find"><span class="mono">'+esc(u)+'</span><button class="btn sm" data-copy="'+esc(u)+'">Copy</button></div>';
    }).join("");
    wireCopyButtons($("#uuidOut",root));
    $("#uuidStatus",root).className="status ok";
    $("#uuidStatus",root).textContent="✓ "+count+" UUID"+(count===1?"":"s")+" generated. Each one is effectively unique forever.";
  }
  $("#uuidGo",root).addEventListener("click",gen);
  $("#uuidUpper",root).addEventListener("change",function(){
    var upper=this.checked;
    list=list.map(function(u){return upper?u.toUpperCase():u.toLowerCase()});
    $("#uuidOut",root).innerHTML=list.map(function(u){
      return '<div class="find"><span class="mono">'+esc(u)+'</span><button class="btn sm" data-copy="'+esc(u)+'">Copy</button></div>';
    }).join("");
    wireCopyButtons($("#uuidOut",root));
  });
  $("#uuidCopy",root).addEventListener("click",function(){
    if(list.length)copyText(list.join("\n"),list.length+" UUIDs copied ✓");else toast("Generate UUIDs first")});
  $("#uuidDl",root).addEventListener("click",function(){
    if(list.length)downloadText(list.join("\n"),"uuids.txt");else toast("Generate UUIDs first")});
  gen();
};


BUILDERS["url-encoder"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="urlIn">Text or URL</label>'
    +'<textarea class="inp mono" id="urlIn" style="min-height:100px" placeholder="Type text to encode, or paste an encoded URL to decode…">hello world &amp; friends?</textarea>'
    +'<label class="flabel" style="margin-top:14px">Mode</label>'
    +'<div class="toggles" id="urlModes"><button class="tgl on" data-mode="component">Component (one value)</button>'
    +'<button class="tgl" data-mode="full">Full URL (keep link structure)</button></div>'
    +'<div class="row mt"><button class="btn primary" id="urlEnc">Encode</button>'
    +'<button class="btn" id="urlDec">Decode</button><button class="btn" id="urlSwap">⇅ Swap</button></div>'
    +'<label class="flabel" for="urlOut" style="margin-top:18px">Result</label>'
    +'<textarea class="inp mono" id="urlOut" style="min-height:100px" readonly placeholder="Result appears here"></textarea>'
    +'<div class="row mt"><button class="btn dark" id="urlCopy">📋 Copy Result</button></div>'
    +'<p class="status" id="urlStatus">Component mode encodes /, ? and &amp; too. Full-URL mode keeps them so the link still works.</p></div>';
  var mode="component",inp=$("#urlIn",root),out=$("#urlOut",root),st=$("#urlStatus",root);
  $$("#urlModes .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#urlModes .tgl",root).forEach(function(x){x.classList.remove("on")});b.classList.add("on");
    mode=b.getAttribute("data-mode");
    st.className="status";
    st.textContent=mode==="component"
      ?"Component mode: every special character is encoded — best for one search value or parameter."
      :"Full-URL mode: /, ? and & stay readable — best for a whole link.";
  })});
  $("#urlEnc",root).addEventListener("click",function(){
    try{
      out.value=mode==="component"?encodeURIComponent(inp.value):encodeURI(inp.value);
      st.className="status ok";st.textContent="✓ Encoded ("+mode+" mode). Safe to use in a link.";
    }catch(e){
      out.value="";st.className="status err";
      st.textContent="Encoding failed: "+e.message;
    }
  });
  $("#urlDec",root).addEventListener("click",function(){
    try{
      var v=inp.value.trim();
      out.value=mode==="component"?decodeURIComponent(v):decodeURI(v);
      st.className="status ok";st.textContent="✓ Decoded back to readable text.";
    }catch(e){
      out.value="";st.className="status err";
      st.textContent="✗ That is not valid percent-encoding. Check for a broken % code (like %2 or %zz) and try again.";
    }
  });
  $("#urlSwap",root).addEventListener("click",function(){
    var t=inp.value;inp.value=out.value;out.value=t;toast("Swapped")});
  $("#urlCopy",root).addEventListener("click",function(){
    if(out.value)copyText(out.value,"Copied ✓");else toast("Encode or decode something first")});
  $("#urlEnc",root).click();
};


/* Inline GIF89a encoder (median-cut palette + LZW). No library, no worker,
   no network: frames are RGBA pixel arrays from canvases on this device. */
function gifPalette(frames){
  var samples=[],total=0,i,f;
  for(f=0;f<frames.length;f++)total+=frames[f].length/4;
  var step=Math.max(1,Math.floor(total/60000));
  var idx=0;
  for(f=0;f<frames.length;f++){
    var d=frames[f];
    for(i=0;i<d.length;i+=4){
      if(idx++%step===0)samples.push([d[i],d[i+1],d[i+2]]);
    }
  }
  if(!samples.length)samples.push([0,0,0]);
  var boxes=[samples];
  function rangeOf(box){
    var mn=[255,255,255],mx=[0,0,0];
    box.forEach(function(p){for(var c=0;c<3;c++){if(p[c]<mn[c])mn[c]=p[c];if(p[c]>mx[c])mx[c]=p[c]}});
    var r=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];
    var ch=r[0]>=r[1]&&r[0]>=r[2]?0:(r[1]>=r[2]?1:2);
    return{range:r[ch],ch:ch};
  }
  while(boxes.length<256){
    var best=-1,bestRange=0,bestCh=0;
    for(i=0;i<boxes.length;i++){
      if(boxes[i].length<2)continue;
      var rr=rangeOf(boxes[i]);
      if(rr.range>bestRange){bestRange=rr.range;best=i;bestCh=rr.ch}
    }
    if(best<0)break;
    var box=boxes.splice(best,1)[0];
    box.sort(function(a,b){return a[bestCh]-b[bestCh]});
    var mid=Math.floor(box.length/2);
    boxes.push(box.slice(0,mid));boxes.push(box.slice(mid));
  }
  var pal=boxes.map(function(box){
    var s=[0,0,0];
    box.forEach(function(p){s[0]+=p[0];s[1]+=p[1];s[2]+=p[2]});
    var n=Math.max(1,box.length);
    return[Math.round(s[0]/n),Math.round(s[1]/n),Math.round(s[2]/n)];
  });
  while(pal.length<256)pal.push([0,0,0]);
  return pal;
}
function gifLzw(indices){
  var out=[],cur=0,curBits=0;
  function emit(code,size){
    cur|=code<<curBits;curBits+=size;
    while(curBits>=8){out.push(cur&255);cur>>=8;curBits-=8}
  }
  var CLEAR=256,EOI=257;
  var dict,next,size;
  function reset(){dict=new Map();next=258;size=9}
  reset();emit(CLEAR,size);
  var prefix=indices[0];
  for(var i=1;i<indices.length;i++){
    var k=indices[i],key=prefix*256+k;
    if(dict.has(key)){prefix=dict.get(key)}
    else{
      emit(prefix,size);
      if(next<4096){
        dict.set(key,next++);
        if(next-1>=(1<<size)&&size<12)size++;
      }else{
        emit(CLEAR,size);reset();
      }
      prefix=k;
    }
  }
  emit(prefix,size);emit(EOI,size);
  if(curBits>0)out.push(cur&255);
  return out;
}
function encodeGIF(frames,width,height,delayCs){
  var pal=gifPalette(frames);
  var cache=new Map();
  function nearest(r,g,b){
    var key=((r>>3)<<10)|((g>>3)<<5)|(b>>3);
    var hit=cache.get(key);
    if(hit!==undefined)return hit;
    var qr=(r&0xF8)|4,qg=(g&0xF8)|4,qb=(b&0xF8)|4;
    var best=0,bestD=Infinity;
    for(var i=0;i<256;i++){
      var dr=pal[i][0]-qr,dg=pal[i][1]-qg,db=pal[i][2]-qb;
      var dist=dr*dr+dg*dg+db*db;
      if(dist<bestD){bestD=dist;best=i;if(dist===0)break}
    }
    cache.set(key,best);
    return best;
  }
  var bytes=[];
  function pushStr(s){for(var i=0;i<s.length;i++)bytes.push(s.charCodeAt(i))}
  function push16(v){bytes.push(v&255,(v>>8)&255)}
  pushStr("GIF89a");push16(width);push16(height);
  bytes.push(0xF7,0,0);
  pal.forEach(function(p){bytes.push(p[0],p[1],p[2])});
  bytes.push(0x21,0xFF,11);pushStr("NETSCAPE2.0");bytes.push(3,1,0,0,0);
  frames.forEach(function(rgba){
    var indices=new Uint8Array(width*height);
    for(var i=0,p=0;i<rgba.length;i+=4,p++)indices[p]=nearest(rgba[i],rgba[i+1],rgba[i+2]);
    bytes.push(0x21,0xF9,4,0);push16(delayCs);bytes.push(0,0);
    bytes.push(0x2C);push16(0);push16(0);push16(width);push16(height);bytes.push(0);
    bytes.push(8);
    var coded=gifLzw(indices);
    for(var j=0;j<coded.length;j+=255){
      var chunk=coded.slice(j,j+255);
      bytes.push(chunk.length);
      for(var k=0;k<chunk.length;k++)bytes.push(chunk[k]);
    }
    bytes.push(0);
  });
  bytes.push(0x3B);
  return new Uint8Array(bytes);
}

/* ---------- builders batch 3: image ---------- */
function multiDropHTML(prefix,label,sampleLabel){
  return '<div class="panel"><h3>1 · Add your images</h3>'
    +'<div class="drop" id="'+prefix+'Drop" role="button" tabindex="0" aria-label="'+esc(label)+'"><strong>📁 Tap to choose images</strong>'
    +'<span>or drag &amp; drop here · you can add many at once, and add more later<br>Processed privately on your device — nothing is uploaded</span></div>'
    +'<input type="file" id="'+prefix+'File" accept="image/*" multiple hidden>'
    +'<div class="row mt"><button class="btn" id="'+prefix+'Sample">▶ '+esc(sampleLabel)+'</button>'
    +'<button class="btn" id="'+prefix+'Clear" disabled>Clear all</button><span class="status" style="margin:0" id="'+prefix+'Count">No images yet</span></div>'
    +'<div class="thumbrow" id="'+prefix+'Thumbs"></div></div>';
}
function wireMultiDrop(root,prefix,max,sampleVariants,onChange){
  var items=[];
  function refresh(){
    $("#"+prefix+"Count",root).textContent=items.length?items.length+" image"+(items.length===1?"":"s")+" ready":"No images yet";
    $("#"+prefix+"Clear",root).disabled=!items.length;
    $("#"+prefix+"Thumbs",root).innerHTML=items.map(function(p,i){
      return '<div class="thumb"><img alt="Image '+(i+1)+'" src="'+p.url+'"><small>'+(i+1)+" · "+esc(p.file.name||"image")
        +"<br>"+p.width+" × "+p.height+'</small><button class="btn sm" data-mdel="'+i+'">Remove</button></div>';
    }).join("");
    $$("[data-mdel]",root).forEach(function(b){b.addEventListener("click",function(){
      items.splice(+b.getAttribute("data-mdel"),1);refresh();toast("Image removed")})});
    onChange(items);
  }
  function addFiles(files){
    var list=Array.prototype.slice.call(files).filter(function(f){return f.type&&f.type.indexOf("image")===0});
    if(!list.length){toast("Please choose image files");return}
    var room=max-items.length;
    if(room<=0){toast("Maximum "+max+" images");return}
    if(list.length>room){toast("Only the first "+room+" added (max "+max+")");list=list.slice(0,room)}
    var pending=list.length,added=[];
    list.forEach(function(f,i){
      loadImage(f).then(function(r){added[i]={file:f,img:r.img,url:r.url,width:r.width,height:r.height}})
      .catch(function(){}).then(function(){if(--pending===0){
        added.forEach(function(a){if(a)items.push(a)});refresh();
      }});
    });
  }
  var dz=$("#"+prefix+"Drop",root),fi=$("#"+prefix+"File",root);
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){addFiles(fi.files);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){addFiles(e.dataTransfer.files)});
  $("#"+prefix+"Sample",root).addEventListener("click",function(){
    Promise.all(sampleVariants.map(function(v,i){return makeSampleFile("sample-"+(i+1)+".png",v)}))
      .then(function(fs){addFiles(fs)});
  });
  $("#"+prefix+"Clear",root).addEventListener("click",function(){items.length=0;refresh();toast("All images cleared")});
  refresh();
  return items;
}
function coverDraw(x,img,dx,dy,dw,dh){
  var s=Math.max(dw/img.naturalWidth,dh/img.naturalHeight);
  var sw=dw/s,sh=dh/s,sx=(img.naturalWidth-sw)/2,sy=(img.naturalHeight-sh)/2;
  x.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh);
}
var previewCanvasStore=null;
function previewCanvasHTML(canvas,alt,label){
  previewCanvasStore=canvas;
  return '<img class="preview" data-pv="1" alt="'+esc(alt)+'">'
    +'<p class="status" style="text-align:center">'+label+" · "+canvas.width+" × "+canvas.height+" px</p>";
}
function paintPreview(root){
  var img=$("img[data-pv]",root),canvas=previewCanvasStore;
  if(!img||!canvas)return;
  var scale=Math.min(1,900/canvas.width,560/canvas.height);
  var pc=document.createElement("canvas");
  pc.width=Math.max(1,Math.round(canvas.width*scale));pc.height=Math.max(1,Math.round(canvas.height*scale));
  pc.getContext("2d").drawImage(canvas,0,0,pc.width,pc.height);
  pc.toBlob(function(b){if(b&&document.body.contains(img))img.src=URL.createObjectURL(b)},"image/png");
}

BUILDERS["meme-generator"]=function(root){
  imageToolShell(root,"meme",
    '<div class="cols"><div><label class="flabel" for="memeTop">Top text</label>'
    +'<input class="inp" id="memeTop" type="text" value="WHEN THE TOOLS" maxlength="90"></div>'
    +'<div><label class="flabel" for="memeBottom">Bottom text</label>'
    +'<input class="inp" id="memeBottom" type="text" value="JUST WORK" maxlength="90"></div></div>'
    +'<label class="flabel" for="memeSize" style="margin-top:14px">Text size: <span id="memeSizeV">8</span>% of image width</label>'
    +'<input type="range" id="memeSize" min="4" max="15" value="8">'
    +'<div class="cols"><div><label class="flabel" for="memeColor">Text colour</label>'
    +'<input class="inp" id="memeColor" type="color" value="#ffffff" style="padding:6px;height:48px"></div>'
    +'<div class="checkrow" style="margin-top:26px"><label><input type="checkbox" id="memeUpper" checked> ALL CAPS</label>'
    +'<label><input type="checkbox" id="memeOutline" checked> Dark outline</label></div></div>'
    +'<div class="row mt"><button class="btn primary" id="memeGo" disabled>⬇ Download Meme PNG</button></div>');
  var state=wireImageTool(root,"meme",function(){$("#memeGo",root).disabled=false;preview()});
  function wrapLines(x,text,maxW){
    var words=text.split(/\s+/).filter(Boolean),lines=[],line="";
    words.forEach(function(w){
      var t=line?line+" "+w:w;
      if(x.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t;
    });
    if(line)lines.push(line);
    return lines.slice(0,3);
  }
  function draw(canvas){
    canvas.width=state.loaded.width;canvas.height=state.loaded.height;
    var x=canvas.getContext("2d");
    x.drawImage(state.loaded.img,0,0);
    var size=Math.max(14,canvas.width*(+$("#memeSize",root).value)/100);
    x.font="900 "+size+"px Impact, 'Arial Black', Arial, sans-serif";
    x.textAlign="center";x.textBaseline="alphabetic";
    x.fillStyle=$("#memeColor",root).value;
    x.lineJoin="round";
    var upper=$("#memeUpper",root).checked,outline=$("#memeOutline",root).checked;
    function block(text,top){
      var t=(upper?text.toUpperCase():text).trim();if(!t)return;
      var lines=wrapLines(x,t,canvas.width*0.94),lh=size*1.12;
      lines.forEach(function(line,i){
        var y=top?size*0.35+size+i*lh:canvas.height-size*0.35-(lines.length-1-i)*lh;
        if(outline){x.strokeStyle="#000";x.lineWidth=size/7;x.strokeText(line,canvas.width/2,y)}
        x.fillText(line,canvas.width/2,y);
      });
    }
    block($("#memeTop",root).value,true);
    block($("#memeBottom",root).value,false);
  }
  function preview(){
    if(!state.loaded)return;
    $("#memeSizeV",root).textContent=$("#memeSize",root).value;
    var c=document.createElement("canvas");draw(c);
    $("#memeOut",root).innerHTML=previewCanvasHTML(c,"Meme preview","Live preview · download is full size");
    paintPreview(root);
    $("#memeStatus",root).className="status ok";
    $("#memeStatus",root).textContent="Preview updated ✓ Download when it looks right.";
  }
  ["memeTop","memeBottom","memeSize","memeColor","memeUpper","memeOutline"].forEach(function(id){
    $("#"+id,root).addEventListener("input",preview);
  });
  $("#memeGo",root).addEventListener("click",function(){
    if(!state.loaded)return;
    var c=document.createElement("canvas");draw(c);
    downloadCanvas(c,baseName(state.file,"meme")+"-meme.png","image/png");
    $("#memeStatus",root).textContent="Meme downloaded ✓ "+c.width+" × "+c.height+" px PNG.";
  });
};


BUILDERS["gif-maker"]=function(root){
  root.innerHTML=multiDropHTML("gif","Add images as GIF frames","Add sample frames")
    +'<div class="panel"><h3>2 · Speed, size &amp; download</h3>'
    +'<label class="flabel" for="gifDelay">Frame delay: <span id="gifDelayV">500</span> ms per frame</label>'
    +'<input type="range" id="gifDelay" min="50" max="2000" step="50" value="500">'
    +'<div class="cols"><div><label class="flabel" for="gifWidth">GIF width</label>'
    +'<select class="inp" id="gifWidth"><option value="320">320 px (small file)</option>'
    +'<option value="480" selected>480 px (balanced)</option><option value="640">640 px (larger)</option></select></div>'
    +'<div><label class="flabel">Looping</label><p class="status" style="margin:8px 0 0">Loops forever ✓</p></div></div>'
    +'<div class="row mt"><button class="btn primary" id="gifGo" disabled>🎞 Create &amp; Download GIF</button></div>'
    +'<div id="gifOut" style="margin-top:16px"></div><p class="status" id="gifStatus">Add at least 2 images (up to 12 frames). Order = animation order.</p></div>';
  var items=[];items=wireMultiDrop(root,"gif",12,[0,1,2],function(){refresh()});
  function dims(){
    var w=+$("#gifWidth",root).value;
    var h=items.length?Math.max(1,Math.round(w*items[0].height/items[0].width)):0;
    return{w:w,h:h};
  }
  function refresh(){
    $("#gifDelayV",root).textContent=$("#gifDelay",root).value;
    var ok=items.length>=2;
    $("#gifGo",root).disabled=!ok;
    if(ok){var d=dims();
      $("#gifStatus",root).className="status ok";
      $("#gifStatus",root).textContent=items.length+" frames · GIF will be "+d.w+" × "+d.h+" px at "+$("#gifDelay",root).value+" ms per frame.";
    }else{
      $("#gifStatus",root).className="status";
      $("#gifStatus",root).textContent=items.length?"Add at least one more frame (2 minimum).":"Add at least 2 images (up to 12 frames). Order = animation order.";
    }
  }
  ["gifDelay","gifWidth"].forEach(function(id){$("#"+id,root).addEventListener("input",refresh)});
  $("#gifGo",root).addEventListener("click",function(){
    if(items.length<2)return;
    var btn=this;btn.disabled=true;
    $("#gifStatus",root).className="status";$("#gifStatus",root).textContent="Building your animated GIF…";
    setTimeout(function(){
      try{
        var d=dims(),frames=items.map(function(p){
          var c=document.createElement("canvas");c.width=d.w;c.height=d.h;
          var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,d.w,d.h);
          coverDraw(x,p.img,0,0,d.w,d.h);
          return x.getImageData(0,0,d.w,d.h).data;
        });
        var delayCs=Math.max(2,Math.round(+$("#gifDelay",root).value/10));
        var bytes=encodeGIF(frames,d.w,d.h,delayCs);
        var blob=new Blob([bytes],{type:"image/gif"});
        var url=URL.createObjectURL(blob);
        $("#gifOut",root).innerHTML='<img class="preview" alt="Animated GIF preview" src="'+url+'">'
          +'<p class="status" style="text-align:center">Animated preview · '+d.w+" × "+d.h+" px · "+items.length+" frames · "+fmtBytes(blob.size)+"</p>";
        downloadBlob(blob,"animation-"+items.length+"-frames-"+d.w+"x"+d.h+".gif");
        $("#gifStatus",root).className="status ok";
        $("#gifStatus",root).textContent="GIF created ✓ "+items.length+" frames, "+d.w+" × "+d.h+" px, "+fmtBytes(blob.size)+", loops forever.";
      }catch(e){
        $("#gifStatus",root).className="status err";
        $("#gifStatus",root).textContent="GIF creation failed: "+e.message+". Try fewer frames or a smaller width.";
      }
      btn.disabled=false;
    },30);
  });
};

BUILDERS["blur-pixelate-image"]=function(root){
  imageToolShell(root,"blur",
    '<div class="cols"><div><label class="flabel" for="blurMode">Effect</label>'
    +'<select class="inp" id="blurMode"><option value="pixelate" selected>Pixelate (strongest hiding)</option>'
    +'<option value="blur">Blur</option></select></div>'
    +'<div><label class="flabel" for="blurArea">Apply to</label>'
    +'<select class="inp" id="blurArea"><option value="area" selected>Selected area only</option>'
    +'<option value="whole">Whole image</option></select></div></div>'
    +'<label class="flabel" for="blurStrength" style="margin-top:14px">Strength: <span id="blurStrengthV">18</span></label>'
    +'<input type="range" id="blurStrength" min="2" max="60" value="18">'
    +'<p class="status">Drag the green box over the face, plate or private detail. Drag its round corner to resize.</p>'
    +'<div class="row mt"><button class="btn primary" id="blurGo" disabled>⬇ Download Protected Image</button></div>');
  var region={x:.3,y:.3,w:.4,h:.4},box=null,wrap=null,stageCanvas=null;
  var filterOK=null;
  function canFilter(x){
    if(filterOK===null){try{x.filter="blur(2px)";filterOK=x.filter==="blur(2px)";x.filter="none"}catch(e){filterOK=false}}
    return filterOK;
  }
  function effectRegion(x,img,sx,sy,sw,sh,strength,mode,scale){
    if(mode==="pixelate"){
      var tw=Math.max(2,Math.round(sw/strength)),th=Math.max(2,Math.round(sh/strength));
      var t=document.createElement("canvas");t.width=tw;t.height=th;
      t.getContext("2d").drawImage(img,sx,sy,sw,sh,0,0,tw,th);
      x.save();x.imageSmoothingEnabled=false;
      x.drawImage(t,0,0,tw,th,sx,sy,sw,sh);
      x.restore();
    }else{
      var px=Math.max(1,strength*scale);
      x.save();x.beginPath();x.rect(sx,sy,sw,sh);x.clip();
      if(canFilter(x)){
        x.filter="blur("+px+"px)";
        var pad=px*2;
        x.drawImage(img,sx-pad,sy-pad,sw+pad*2,sh+pad*2,sx-pad,sy-pad,sw+pad*2,sh+pad*2);
        x.filter="none";
      }else{
        var f=Math.max(2,Math.round(px/2));
        var t2=document.createElement("canvas");
        t2.width=Math.max(1,Math.round(sw/f));t2.height=Math.max(1,Math.round(sh/f));
        t2.getContext("2d").drawImage(img,sx,sy,sw,sh,0,0,t2.width,t2.height);
        x.imageSmoothingEnabled=true;
        x.drawImage(t2,0,0,t2.width,t2.height,sx,sy,sw,sh);
        x.drawImage(t2,0,0,t2.width,t2.height,sx,sy,sw,sh);
      }
      x.restore();
    }
  }
  function render(canvas){
    var img=state.loaded.img,W=state.loaded.width,H=state.loaded.height;
    canvas.width=W;canvas.height=H;
    var x=canvas.getContext("2d");
    x.drawImage(img,0,0);
    var mode=$("#blurMode",root).value,strength=+$("#blurStrength",root).value;
    if($("#blurArea",root).value==="whole"){
      effectRegion(x,img,0,0,W,H,strength,mode,Math.max(W,H)/800);
    }else{
      effectRegion(x,img,Math.round(region.x*W),Math.round(region.y*H),
        Math.max(1,Math.round(region.w*W)),Math.max(1,Math.round(region.h*H)),
        strength,mode,Math.max(W,H)/800);
    }
    return canvas;
  }
  function paintBox(){
    if(!box)return;
    box.style.left=(region.x*100)+"%";box.style.top=(region.y*100)+"%";
    box.style.width=(region.w*100)+"%";box.style.height=(region.h*100)+"%";
    box.style.display=$("#blurArea",root).value==="whole"?"none":"block";
  }
  function preview(){
    if(!state.loaded)return;
    $("#blurStrengthV",root).textContent=$("#blurStrength",root).value;
    var full=render(document.createElement("canvas"));
    var scale=Math.min(1,900/full.width);
    stageCanvas.width=Math.round(full.width*scale);stageCanvas.height=Math.round(full.height*scale);
    stageCanvas.getContext("2d").drawImage(full,0,0,stageCanvas.width,stageCanvas.height);
    paintBox();
    $("#blurStatus",root).className="status ok";
    $("#blurStatus",root).textContent="Preview updated ✓ Download is full size "+full.width+" × "+full.height+" px.";
  }
  var state=wireImageTool(root,"blur",function(){
    $("#blurGo",root).disabled=false;
    $("#blurPrev",root).innerHTML='<div class="crop-wrap" id="blurWrap"><canvas id="blurStage" style="width:100%;height:auto;display:block" aria-label="Image preview with protected area"></canvas>'
      +'<div class="crop-box" id="blurBox"><div class="crop-handle" id="blurHandle" aria-label="Resize protected area">⤡</div></div></div>';
    wrap=$("#blurWrap",root);box=$("#blurBox",root);stageCanvas=$("#blurStage",root);
    var drag=null;
    function frac(e){var r=wrap.getBoundingClientRect();
      return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
    box.addEventListener("pointerdown",function(e){
      e.preventDefault();box.setPointerCapture(e.pointerId);
      drag={mode:e.target.id==="blurHandle"?"resize":"move",start:frac(e),
        orig:{x:region.x,y:region.y,w:region.w,h:region.h}};
    });
    box.addEventListener("pointermove",function(e){
      if(!drag)return;var p=frac(e),dx=p.x-drag.start.x,dy=p.y-drag.start.y;
      if(drag.mode==="move"){
        region.x=Math.max(0,Math.min(1-region.w,drag.orig.x+dx));
        region.y=Math.max(0,Math.min(1-region.h,drag.orig.y+dy));
      }else{
        region.w=Math.max(.05,Math.min(1-region.x,drag.orig.w+dx));
        region.h=Math.max(.05,Math.min(1-region.y,drag.orig.h+dy));
      }
      paintBox();
    });
    ["pointerup","pointercancel"].forEach(function(ev){
      box.addEventListener(ev,function(){if(drag){drag=null;preview()}})});
    preview();
  });
  ["blurMode","blurArea","blurStrength"].forEach(function(id){
    $("#"+id,root).addEventListener("input",preview);
  });
  $("#blurGo",root).addEventListener("click",function(){
    if(!state.loaded)return;
    var c=render(document.createElement("canvas"));
    downloadCanvas(c,baseName(state.file,"image")+"-protected.png","image/png");
    $("#blurStatus",root).textContent="Protected image downloaded ✓ "+c.width+" × "+c.height+" px PNG.";
  });
};


BUILDERS["social-media-resizer"]=function(root){
  var PRESETS=[
    ["Instagram Post · 1080 × 1080",1080,1080],
    ["Instagram Portrait · 1080 × 1350",1080,1350],
    ["Story / Reel · 1080 × 1920",1080,1920],
    ["Facebook Post · 1200 × 630",1200,630],
    ["X Post · 1600 × 900",1600,900],
    ["YouTube Thumbnail · 1280 × 720",1280,720],
    ["Pinterest Pin · 1000 × 1500",1000,1500],
    ["LinkedIn Post · 1200 × 627",1200,627],
    ["Profile Picture · 800 × 800",800,800]
  ];
  imageToolShell(root,"soc",
    '<div class="cols"><div><label class="flabel" for="socPreset">Exact size preset</label>'
    +'<select class="inp" id="socPreset">'+PRESETS.map(function(p,i){
      return '<option value="'+i+'"'+(i===2?" selected":"")+">"+esc(p[0])+"</option>"}).join("")+'</select></div>'
    +'<div><label class="flabel" for="socBg">Background colour (fit mode)</label>'
    +'<input class="inp" id="socBg" type="color" value="#111827" style="padding:6px;height:48px"></div></div>'
    +'<label class="flabel" style="margin-top:14px">How to fill the frame</label>'
    +'<div class="toggles" id="socModes"><button class="tgl on" data-mode="crop">Crop to fill (no bars)</button>'
    +'<button class="tgl" data-mode="fit">Fit whole image (background bars)</button></div>'
    +'<div class="row mt"><button class="btn primary" id="socGo" disabled>⬇ Download Exact Size PNG</button></div>');
  var mode="crop";
  var state=wireImageTool(root,"soc",function(){$("#socGo",root).disabled=false;preview()});
  function draw(){
    var p=PRESETS[+$("#socPreset",root).value];
    var c=document.createElement("canvas");c.width=p[1];c.height=p[2];
    var x=c.getContext("2d"),img=state.loaded.img;
    if(mode==="crop"){coverDraw(x,img,0,0,p[1],p[2])}
    else{
      x.fillStyle=$("#socBg",root).value;x.fillRect(0,0,p[1],p[2]);
      var s=Math.min(p[1]/img.naturalWidth,p[2]/img.naturalHeight);
      var dw=Math.round(img.naturalWidth*s),dh=Math.round(img.naturalHeight*s);
      x.drawImage(img,Math.round((p[1]-dw)/2),Math.round((p[2]-dh)/2),dw,dh);
    }
    return c;
  }
  function preview(){
    if(!state.loaded)return;
    var c=draw(),p=PRESETS[+$("#socPreset",root).value];
    $("#socOut",root).innerHTML=previewCanvasHTML(c,"Resized preview","Preview · download is exactly");
    paintPreview(root);
    $("#socStatus",root).className="status ok";
    $("#socStatus",root).textContent=p[0]+" · "+(mode==="crop"?"cropped to fill":"fitted with background")+" · downloads at exactly "+c.width+" × "+c.height+" px.";
  }
  $$("#socModes .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#socModes .tgl",root).forEach(function(y){y.classList.remove("on")});
    b.classList.add("on");mode=b.getAttribute("data-mode");preview();
  })});
  ["socPreset","socBg"].forEach(function(id){$("#"+id,root).addEventListener("input",preview)});
  $("#socGo",root).addEventListener("click",function(){
    if(!state.loaded)return;
    var c=draw(),p=PRESETS[+$("#socPreset",root).value];
    var slug=p[0].split("·")[0].trim().toLowerCase().replace(/[^a-z0-9]+/g,"-");
    downloadCanvas(c,slug+"-"+c.width+"x"+c.height+".png","image/png");
    $("#socStatus",root).textContent="Downloaded ✓ Exactly "+c.width+" × "+c.height+" px PNG.";
  });
};


BUILDERS["svg-to-png"]=function(root){
  root.innerHTML='<div class="panel"><h3>1 · Add your SVG</h3>'
    +'<div class="drop" id="svgDrop" role="button" tabindex="0" aria-label="Upload SVG file"><strong>📁 Tap to choose an .svg file</strong>'
    +'<span>or drag &amp; drop here · or paste SVG code below<br>Converted privately on your device — nothing is uploaded</span></div>'
    +'<input type="file" id="svgFile" accept=".svg,image/svg+xml" hidden>'
    +'<div class="row mt"><button class="btn" id="svgSample">▶ Try a sample SVG</button>'
    +'<span class="status" style="margin:0">No SVG handy? Test instantly.</span></div>'
    +'<label class="flabel" for="svgCode" style="margin-top:16px">…or paste SVG code</label>'
    +'<textarea class="inp mono" id="svgCode" style="min-height:110px;font-size:13px" placeholder="&lt;svg xmlns=&quot;http://www.w3.org/2000/svg&quot; …&gt;"></textarea>'
    +'<div id="svgPrev" style="margin-top:16px"></div><p class="status" id="svgInfo"></p></div>'
    +'<div class="panel"><h3>2 · PNG size &amp; download</h3>'
    +'<div class="cols"><div><label class="flabel" for="svgWidth">PNG width</label>'
    +'<select class="inp" id="svgWidth"><option value="0">Original size</option><option value="256">256 px</option>'
    +'<option value="512" selected>512 px</option><option value="1024">1024 px</option>'
    +'<option value="2048">2048 px</option><option value="4096">4096 px</option></select></div>'
    +'<div><label class="flabel">Background</label><p class="status" style="margin:8px 0 0">Transparent ✓ (checkerboard in preview)</p></div></div>'
    +'<div class="row mt"><button class="btn primary" id="svgGo" disabled>⬇ Convert &amp; Download PNG</button></div>'
    +'<div id="svgOut" style="margin-top:16px"></div><p class="status" id="svgStatus"></p></div>';
  var svgText="",svgName="image",aspect=1,origW=0;
  var SAMPLE='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">'
    +'<circle cx="200" cy="130" r="90" fill="#65a30d"/><circle cx="200" cy="130" r="55" fill="#a3e635"/>'
    +'<rect x="110" y="235" width="180" height="34" rx="17" fill="#14532d"/>'
    +'<text x="200" y="259" font-family="Arial" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">ToolSpy</text></svg>';
  function setSVG(text,name){
    text=(text||"").trim();
    if(text.indexOf("<svg")<0){
      svgText="";origW=0;
      $("#svgGo",root).disabled=true;
      $("#svgPrev",root).innerHTML="";$("#svgInfo",root).textContent="";$("#svgOut",root).innerHTML="";
      $("#svgStatus",root).className="status err";
      $("#svgStatus",root).textContent="That does not look like SVG code. It should start with <svg …>.";
      return;
    }
    svgText=text;svgName=(name||"image").replace(/\.svg$/i,"");
    var vb=text.match(/viewBox\s*=\s*"([\d.\s,-]+)"/);
    var wm=text.match(/<svg[^>]*\swidth\s*=\s*"([\d.]+)/),hm=text.match(/<svg[^>]*\sheight\s*=\s*"([\d.]+)/);
    if(vb){var p=vb[1].trim().split(/[\s,]+/).map(Number);
      if(p.length===4&&p[2]>0&&p[3]>0)aspect=p[2]/p[3]}
    origW=wm?Math.round(parseFloat(wm[1])):0;
    if(wm&&hm)aspect=parseFloat(wm[1])/parseFloat(hm[1]);
    if(!origW&&vb)origW=Math.round(p[2]);
    var url=URL.createObjectURL(new Blob([text],{type:"image/svg+xml"}));
    $("#svgPrev",root).innerHTML='<img class="preview" alt="SVG preview on transparent background" src="'+url+'">';
    $("#svgInfo",root).textContent=svgName+".svg · original "+(origW||"?")+" × "+(origW?Math.round(origW/aspect):"?")+" px · transparent background";
    $("#svgGo",root).disabled=false;
    $("#svgStatus",root).className="status ok";
    $("#svgStatus",root).textContent="SVG ready ✓ Choose a PNG width, then convert.";
  }
  var dz=$("#svgDrop",root),fi=$("#svgFile",root);
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){
    var f=fi.files[0];fi.value="";if(!f)return;
    f.text().then(function(t){$("#svgCode",root).value=t;setSVG(t,f.name)});
  });
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){
    var f=e.dataTransfer.files&&e.dataTransfer.files[0];if(!f)return;
    f.text().then(function(t){$("#svgCode",root).value=t;setSVG(t,f.name)});
  });
  $("#svgSample",root).addEventListener("click",function(){
    $("#svgCode",root).value=SAMPLE;setSVG(SAMPLE,"sample-logo.svg");
  });
  $("#svgCode",root).addEventListener("input",function(){
    if(this.value.trim())setSVG(this.value,"pasted-svg");
    else{svgText="";origW=0;$("#svgGo",root).disabled=true;
      $("#svgPrev",root).innerHTML="";$("#svgInfo",root).textContent="";$("#svgOut",root).innerHTML="";
      $("#svgStatus",root).className="status";$("#svgStatus",root).textContent="Paste SVG code above, or choose an .svg file."}
  });
  $("#svgGo",root).addEventListener("click",function(){
    if(!svgText)return;
    var w=+$("#svgWidth",root).value||origW||512;
    var h=Math.max(1,Math.round(w/aspect));
    var url=URL.createObjectURL(new Blob([svgText],{type:"image/svg+xml"}));
    var img=new Image();
    img.onload=function(){
      var c=document.createElement("canvas");c.width=w;c.height=h;
      c.getContext("2d").drawImage(img,0,0,w,h);
      URL.revokeObjectURL(url);
      $("#svgOut",root).innerHTML=previewCanvasHTML(c,"PNG result on transparent background","PNG result · transparent");
    paintPreview(root);
      downloadCanvas(c,svgName+"-"+w+"x"+h+".png","image/png");
      $("#svgStatus",root).className="status ok";
      $("#svgStatus",root).textContent="PNG downloaded ✓ Exactly "+w+" × "+h+" px with transparent background.";
    };
    img.onerror=function(){
      URL.revokeObjectURL(url);
      $("#svgStatus",root).className="status err";
      $("#svgStatus",root).textContent="That SVG could not be drawn. Check the code is complete and valid.";
    };
    img.src=url;
  });
};

/* ---------- builders batch 3: text ---------- */
BUILDERS["text-to-speech"]=function(root){
  var supported="speechSynthesis" in window;
  root.innerHTML='<div class="panel"><label class="flabel" for="ttsText">Text to read aloud</label>'
    +'<textarea class="inp" id="ttsText">Hello! This is ToolSpy. Type anything here and I will read it aloud for you.</textarea>'
    +'<p class="status" id="ttsCount"></p>'
    +(supported
      ?'<div class="cols" style="margin-top:8px"><div><label class="flabel" for="ttsVoice">Voice</label>'
       +'<select class="inp" id="ttsVoice"><option value="">Default voice</option></select></div>'
       +'<div><label class="flabel" for="ttsRate">Speed: <span id="ttsRateV">1.0</span>×</label>'
       +'<input type="range" id="ttsRate" min="0.5" max="2" step="0.1" value="1"></div></div>'
       +'<label class="flabel" for="ttsPitch" style="margin-top:10px">Pitch: <span id="ttsPitchV">1.0</span></label>'
       +'<input type="range" id="ttsPitch" min="0.5" max="2" step="0.1" value="1">'
       +'<div class="row mt"><button class="btn primary" id="ttsPlay">▶ Play</button>'
       +'<button class="btn" id="ttsPause" disabled>⏸ Pause</button>'
       +'<button class="btn" id="ttsResume" disabled>⏵ Resume</button>'
       +'<button class="btn" id="ttsStop" disabled>⏹ Stop</button></div>'
      :'<div class="note">⚠ Text to speech is not supported in this browser, so there is no voice to play here. '
       +'Try a recent Chrome, Edge, Safari or Firefox — your text above is safe and nothing was sent anywhere.</div>')
    +'<p class="status" id="ttsStatus"></p></div>';
  function count(){
    var n=$("#ttsText",root).value.length;
    $("#ttsCount",root).textContent=n+" character"+(n===1?"":"s");
  }
  $("#ttsText",root).addEventListener("input",count);count();
  if(!supported){
    $("#ttsStatus",root).className="status err";
    $("#ttsStatus",root).textContent="Speech synthesis unavailable in this browser.";
    return;
  }
  var voices=[];
  function loadVoices(){
    voices=window.speechSynthesis.getVoices()||[];
    var sel=$("#ttsVoice",root),keep=sel.value;
    sel.innerHTML='<option value="">Default voice</option>'+voices.map(function(v,i){
      return '<option value="'+i+'">'+esc(v.name)+" ("+esc(v.lang)+")</option>"}).join("");
    sel.value=keep;
    $("#ttsStatus",root).textContent=voices.length
      ?voices.length+" voice"+(voices.length===1?"":"s")+" available on this device. Tap Play to listen."
      :"Tap Play to listen with your device default voice.";
  }
  loadVoices();
  if(window.speechSynthesis.onvoiceschanged!==undefined)
    window.speechSynthesis.onvoiceschanged=loadVoices;
  function setBtns(playing,paused){
    $("#ttsPlay",root).disabled=playing&&!paused;
    $("#ttsPause",root).disabled=!playing||paused;
    $("#ttsResume",root).disabled=!paused;
    $("#ttsStop",root).disabled=!playing;
  }
  ["ttsRate","ttsPitch"].forEach(function(id){
    $("#"+id,root).addEventListener("input",function(){
      $("#"+id+"V",root).textContent=(+this.value).toFixed(1);
    });
  });
  $("#ttsPlay",root).addEventListener("click",function(){
    var text=$("#ttsText",root).value.trim();
    if(!text){toast("Type some text first");return}
    window.speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(text);
    var vi=$("#ttsVoice",root).value;
    if(vi!==""&&voices[+vi]){u.voice=voices[+vi];u.lang=voices[+vi].lang}
    u.rate=+$("#ttsRate",root).value;
    u.pitch=+$("#ttsPitch",root).value;
    u.onstart=function(){setBtns(true,false);
      $("#ttsStatus",root).className="status ok";$("#ttsStatus",root).textContent="🔊 Reading aloud…"};
    u.onend=function(){setBtns(false,false);
      $("#ttsStatus",root).className="status ok";$("#ttsStatus",root).textContent="Finished reading ✓"};
    u.onerror=function(e){
      if(e.error==="canceled"||e.error==="interrupted")return;
      setBtns(false,false);
      $("#ttsStatus",root).className="status err";
      $("#ttsStatus",root).textContent="Speech failed ("+(e.error||"unknown")+"). Check sound is on and try Play again.";
    };
    window.speechSynthesis.speak(u);
    setBtns(true,false);
    $("#ttsStatus",root).className="status";$("#ttsStatus",root).textContent="Starting speech…";
  });
  $("#ttsPause",root).addEventListener("click",function(){
    window.speechSynthesis.pause();setBtns(true,true);
    $("#ttsStatus",root).textContent="Paused. Tap Resume to continue.";
  });
  $("#ttsResume",root).addEventListener("click",function(){
    window.speechSynthesis.resume();setBtns(true,false);
    $("#ttsStatus",root).textContent="🔊 Reading aloud…";
  });
  $("#ttsStop",root).addEventListener("click",function(){
    window.speechSynthesis.cancel();setBtns(false,false);
    $("#ttsStatus",root).className="status";$("#ttsStatus",root).textContent="Stopped.";
  });
};

BUILDERS["speech-to-text"]=function(root){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  root.innerHTML='<div class="panel">'
    +(SR
      ?'<div class="cols"><div><label class="flabel" for="sttLang">Speaking language</label>'
       +'<select class="inp" id="sttLang"><option value="en-US">English</option><option value="bn-BD">Bengali (বাংলা)</option>'
       +'<option value="hi-IN">Hindi (हिन्दी)</option><option value="ar-SA">Arabic (العربية)</option>'
       +'<option value="ur-PK">Urdu (اردو)</option><option value="es-ES">Spanish</option>'
       +'<option value="fr-FR">French</option><option value="de-DE">German</option></select></div>'
       +'<div class="checkrow" style="margin-top:26px"><label><input type="checkbox" id="sttCont" checked> Keep listening (long dictation)</label></div></div>'
       +'<div class="row mt"><button class="btn primary" id="sttStart">🎙 Start Listening</button>'
       +'<button class="btn" id="sttStop" disabled>⏹ Stop</button></div>'
      :'<div class="note">⚠ Speech recognition is not supported in this browser, so dictation cannot start here. '
       +'Try a recent Chrome or Edge. Nothing is recorded and no transcript is invented.</div>')
    +'<label class="flabel" for="sttText" style="margin-top:18px">Your transcript</label>'
    +'<textarea class="inp" id="sttText" placeholder="Your spoken words will appear here… You can also type or edit here."></textarea>'
    +'<p class="status" id="sttInterim"></p>'
    +'<div class="row mt"><button class="btn" id="sttCopy">📋 Copy Transcript</button>'
    +'<button class="btn" id="sttDownload">⬇ Download .txt</button>'
    +'<button class="btn" id="sttClear">Clear</button></div>'
    +'<p class="status" id="sttStatus"></p></div>';
  $("#sttCopy",root).addEventListener("click",function(){
    var v=$("#sttText",root).value;
    if(v.trim())copyText(v,"Transcript copied ✓");else toast("Nothing to copy yet");
  });
  $("#sttDownload",root).addEventListener("click",function(){
    var v=$("#sttText",root).value;
    if(v.trim())downloadText(v,"transcript.txt");else toast("Nothing to download yet");
  });
  $("#sttClear",root).addEventListener("click",function(){
    $("#sttText",root).value="";$("#sttInterim",root).textContent="";toast("Transcript cleared");
  });
  if(!SR){
    $("#sttStatus",root).className="status err";
    $("#sttStatus",root).textContent="Speech recognition unavailable in this browser.";
    return;
  }
  var rec=null,listening=false;
  function setBtns(on){
    $("#sttStart",root).disabled=on;$("#sttStop",root).disabled=!on;
  }
  $("#sttStart",root).addEventListener("click",function(){
    try{
      rec=new SR();
      rec.lang=$("#sttLang",root).value;
      rec.continuous=$("#sttCont",root).checked;
      rec.interimResults=true;
      rec.onstart=function(){listening=true;setBtns(true);
        $("#sttStatus",root).className="status ok";
        $("#sttStatus",root).textContent="🎙 Listening… speak now. Tap Stop when finished."};
      rec.onresult=function(e){
        var interim="";
        for(var i=e.resultIndex;i<e.results.length;i++){
          var r=e.results[i];
          if(r.isFinal){
            var ta=$("#sttText",root);
            ta.value+=(ta.value&&!/\s$/.test(ta.value)?" ":"")+r[0].transcript.trim();
          }else interim+=r[0].transcript;
        }
        $("#sttInterim",root).textContent=interim?"Hearing: “"+interim+"”":"";
      };
      rec.onerror=function(e){
        listening=false;setBtns(false);$("#sttInterim",root).textContent="";
        var msgs={
          "not-allowed":"Microphone permission was refused. Allow microphone access in your browser settings, then tap Start Listening again.",
          "service-not-allowed":"Speech service is not allowed in this browser or context. Try a recent Chrome or Edge.",
          "no-speech":"No speech was heard. Tap Start Listening and speak closer to the microphone.",
          "audio-capture":"No microphone was found on this device.",
          "network":"The speech service needs a network connection and it failed. Check your connection and retry.",
          "aborted":"Listening was stopped."
        };
        $("#sttStatus",root).className="status err";
        $("#sttStatus",root).textContent=msgs[e.error]||("Speech recognition error: "+e.error);
      };
      rec.onend=function(){
        if(listening){listening=false;setBtns(false);$("#sttInterim",root).textContent="";
          $("#sttStatus",root).className="status ok";
          $("#sttStatus",root).textContent="Stopped ✓ Your transcript is ready to copy or download."}
      };
      rec.start();
      $("#sttStatus",root).className="status";
      $("#sttStatus",root).textContent="Asking for microphone permission…";
    }catch(e){
      $("#sttStatus",root).className="status err";
      $("#sttStatus",root).textContent="Could not start listening: "+e.message;
    }
  });
  $("#sttStop",root).addEventListener("click",function(){
    if(rec){try{rec.stop()}catch(e){}}
  });
};

BUILDERS["find-and-replace"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="frText">Your text</label>'
    +'<textarea class="inp" id="frText">The cat sat on the mat. My cat loves the category of cat toys.</textarea>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="frFind">Find</label>'
    +'<input class="inp" id="frFind" type="text" value="cat"></div>'
    +'<div><label class="flabel" for="frReplace">Replace with</label>'
    +'<input class="inp" id="frReplace" type="text" value="dog"></div></div>'
    +'<div class="checkrow"><label><input type="checkbox" id="frCase"> Match case (Cat ≠ cat)</label>'
    +'<label><input type="checkbox" id="frWord"> Whole words only</label></div>'
    +'<p class="status" id="frCount"></p>'
    +'<div class="row mt"><button class="btn primary" id="frGo">Replace All</button>'
    +'<button class="btn" id="frCopy">📋 Copy Result</button>'
    +'<button class="btn" id="frUndo" disabled>↩ Undo</button></div>'
    +'<p class="status" id="frStatus"></p></div>';
  var before=null;
  function pattern(){
    var find=$("#frFind",root).value;
    if(!find)return null;
    var escRe=find.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    if($("#frWord",root).checked)escRe="\\b"+escRe+"\\b";
    return new RegExp(escRe,"g"+($("#frCase",root).checked?"":"i"));
  }
  function count(){
    var re=pattern(),el=$("#frCount",root);
    if(!re){el.textContent="Type something to find.";$("#frGo",root).disabled=true;return 0}
    var m=$("#frText",root).value.match(re),n=m?m.length:0;
    el.innerHTML="<b>"+n+"</b> match"+(n===1?"":"es")+" found for “"+esc($("#frFind",root).value)+"”";
    $("#frGo",root).disabled=n===0;
    return n;
  }
  ["frText","frFind","frCase","frWord"].forEach(function(id){
    $("#"+id,root).addEventListener("input",count);
  });
  count();
  $("#frGo",root).addEventListener("click",function(){
    var re=pattern();if(!re)return;
    var ta=$("#frText",root);before=ta.value;
    var n=(ta.value.match(re)||[]).length;
    ta.value=ta.value.replace(re,$("#frReplace",root).value);
    $("#frUndo",root).disabled=false;
    $("#frStatus",root).className="status ok";
    $("#frStatus",root).textContent="Replaced "+n+" match"+(n===1?"":"es")+" ✓ Copy the result or undo.";
    count();
  });
  $("#frUndo",root).addEventListener("click",function(){
    if(before!==null){$("#frText",root).value=before;before=null;this.disabled=true;
      $("#frStatus",root).textContent="Undone — original text restored.";count()}
  });
  $("#frCopy",root).addEventListener("click",function(){
    copyText($("#frText",root).value,"Text copied ✓");
  });
};

BUILDERS["slug-generator"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="slugIn">Title or text</label>'
    +'<input class="inp" id="slugIn" type="text" value="10 Easy Home Budget Tips for Beginners!">'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="slugSep">Separator</label>'
    +'<select class="inp" id="slugSep"><option value="-" selected>Hyphen (my-post)</option>'
    +'<option value="_">Underscore (my_post)</option></select></div>'
    +'<div><label class="flabel" for="slugMax">Maximum length (0 = no limit)</label>'
    +'<input class="inp" id="slugMax" type="number" min="0" max="200" value="0"></div></div>'
    +'<div class="checkrow"><label><input type="checkbox" id="slugLower" checked> Lowercase</label>'
    +'<label><input type="checkbox" id="slugStop"> Remove small words (the, a, for…)</label>'
    +'<label><input type="checkbox" id="slugNum" checked> Keep numbers</label></div>'
    +'<label class="flabel" style="margin-top:16px">Your slug</label>'
    +'<div class="big-out mono" id="slugOut" aria-live="polite"></div>'
    +'<div class="row mt"><button class="btn primary" id="slugCopy">📋 Copy Slug</button></div>'
    +'<p class="status" id="slugStatus"></p></div>';
  var STOP={the:1,a:1,an:1,and:1,or:1,of:1,to:1,in:1,on:1,for:1,with:1,at:1,by:1,is:1,are:1,be:1,this:1,that:1,it:1,as:1,from:1};
  function make(){
    var s=$("#slugIn",root).value,sep=$("#slugSep",root).value;
    try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"")}catch(e){}
    s=s.replace(/['’]/g,"");
    if(!$("#slugNum",root).checked)s=s.replace(/[0-9]/g," ");
    var words=s.split(/[^A-Za-z0-9]+/).filter(Boolean);
    if($("#slugStop",root).checked)
      words=words.filter(function(w){return !STOP[w.toLowerCase()]});
    var slug=words.join(sep);
    if($("#slugLower",root).checked)slug=slug.toLowerCase();
    var max=+$("#slugMax",root).value;
    if(max>0&&slug.length>max){
      slug=slug.slice(0,max);
      var cut=slug.lastIndexOf(sep);
      if(cut>0)slug=slug.slice(0,cut);
      slug=slug.replace(/[-_]+$/,"");
    }
    $("#slugOut",root).textContent=slug||"—";
    $("#slugStatus",root).textContent=slug
      ?slug.length+" characters · ready for your link: example.com/"+slug
      :"Type a title above to make a slug.";
    return slug;
  }
  ["slugIn","slugSep","slugMax","slugLower","slugStop","slugNum"].forEach(function(id){
    $("#"+id,root).addEventListener("input",make);
  });
  make();
  $("#slugCopy",root).addEventListener("click",function(){
    var s=make();
    if(s)copyText(s,"Slug copied ✓");else toast("Nothing to copy yet");
  });
};



/* ---------- builders batch 3: utility ---------- */
function moneyFmt(n,sym){
  return (sym||"")+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
}
BUILDERS["scientific-calculator"]=function(root){
  var keys=[
    ["C","clear"],["⌫","back"],["(", "("],[")",")"],["÷","/"],
    ["sin(","sin("],["cos(","cos("],["tan(","tan("],["^","^"],["×","*"],
    ["ln(","ln("],["log(","log("],["√","sqrt("],["π","pi"],["−","-"],
    ["7","7"],["8","8"],["9","9"],["x!","!"],["+","+"],
    ["4","4"],["5","5"],["6","6"],["e","e"],["Ans","ans"],
    ["1","1"],["2","2"],["3","3"],["%","%"],["=","equals"],
    ["0","0"],[".","."],["00","00"]
  ];
  root.innerHTML='<div class="panel"><label class="flabel" for="sciIn">Expression</label>'
    +'<input class="inp mono" id="sciIn" type="text" value="sin(30)+sqrt(16)" autocomplete="off" style="font-size:19px">'
    +'<div class="row mt"><div class="toggles" id="sciMode">'
    +'<button class="tgl on" data-mode="deg">DEG</button><button class="tgl" data-mode="rad">RAD</button></div>'
    +'<span class="status" style="margin:0">Try: 2^10 · log(1000) · 5! · 10%3 · 2π</span></div>'
    +'<div class="big-out" id="sciOut" aria-live="polite" style="margin-top:14px">= ?</div>'
    +'<div class="calc-grid" id="sciKeys" style="margin-top:16px">'
    +keys.map(function(k){
      var cls=k[1]==="equals"?"calc-key calc-eq":(k[1]==="clear"?"calc-key calc-clear":"calc-key");
      return '<button class="'+cls+'" data-key="'+esc(k[1])+'">'+esc(k[0])+"</button>"}).join("")
    +'</div><p class="status" id="sciStatus"></p></div>'
    +'<div class="panel"><h3>History</h3><div id="sciHist"><p class="status" style="margin:0">No calculations yet. Tap = to add one.</p></div></div>';
  var mode="deg",ans=0,history=[];
  function tokenize(s){
    var toks=[],i=0;
    while(i<s.length){
      var c=s[i];
      if(/\s/.test(c)){i++;continue}
      if(/[0-9.]/.test(c)){
        var m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/);
        if(!m)throw new Error("Bad number near “"+s.slice(i,i+6)+"”");
        toks.push({t:"num",v:parseFloat(m[0])});i+=m[0].length;continue;
      }
      if(/[a-zA-Z]/.test(c)){
        var w=s.slice(i).match(/^[a-zA-Z][a-zA-Z0-9]*/)[0].toLowerCase();
        toks.push({t:"id",v:w});i+=w.length;continue;
      }
      if("+-*/%^()!".indexOf(c)>-1){toks.push({t:c});i++;continue}
      throw new Error("Unexpected character “"+c+"”");
    }
    return toks;
  }
  function evaluate(src){
    var toks=tokenize(src),pos=0;
    var FUNCS={sin:1,cos:1,tan:1,asin:1,acos:1,atan:1,ln:1,log:1,log2:1,sqrt:1,abs:1};
    function peek(){return toks[pos]}
    function next(){return toks[pos++]}
    function expect(t){var tk=next();if(!tk||tk.t!==t)throw new Error("Expected “"+t+"”")}
    function applyFunc(name,v){
      var d2r=Math.PI/180;
      switch(name){
        case "sin":return Math.sin(mode==="deg"?v*d2r:v);
        case "cos":return Math.cos(mode==="deg"?v*d2r:v);
        case "tan":return Math.tan(mode==="deg"?v*d2r:v);
        case "asin":if(v<-1||v>1)throw new Error("asin needs a value between -1 and 1");
          return mode==="deg"?Math.asin(v)/d2r:Math.asin(v);
        case "acos":if(v<-1||v>1)throw new Error("acos needs a value between -1 and 1");
          return mode==="deg"?Math.acos(v)/d2r:Math.acos(v);
        case "atan":return mode==="deg"?Math.atan(v)/d2r:Math.atan(v);
        case "ln":if(v<=0)throw new Error("ln needs a positive number");return Math.log(v);
        case "log":if(v<=0)throw new Error("log needs a positive number");return Math.log10(v);
        case "log2":if(v<=0)throw new Error("log2 needs a positive number");return Math.log2(v);
        case "sqrt":if(v<0)throw new Error("Square root of a negative number");
          return Math.sqrt(v);
        case "abs":return Math.abs(v);
      }
      throw new Error("Unknown function “"+name+"”");
    }
    function primary(){
      var tk=next();
      if(!tk)throw new Error("Expression ended too soon");
      if(tk.t==="num")return tk.v;
      if(tk.t==="("){var v=expr();expect(")");return v}
      if(tk.t==="id"){
        if(tk.v==="pi")return Math.PI;
        if(tk.v==="tau")return Math.PI*2;
        if(tk.v==="e")return Math.E;
        if(tk.v==="ans")return ans;
        if(FUNCS[tk.v]){expect("(");var a=expr();expect(")");return applyFunc(tk.v,a)}
        throw new Error("Unknown name “"+tk.v+"”");
      }
      throw new Error("Unexpected “"+tk.t+"”");
    }
    function postfix(){
      var v=primary();
      while(peek()&&peek().t==="!"){
        next();
        if(v<0||Math.floor(v)!==v)throw new Error("Factorial needs a whole number ≥ 0");
        if(v>170)throw new Error("Factorial too large");
        var f=1;for(var i=2;i<=v;i++)f*=i;v=f;
      }
      return v;
    }
    function power(){
      var base=postfix();
      if(peek()&&peek().t==="^"){next();return Math.pow(base,unary())}
      return base;
    }
    function unary(){
      var tk=peek();
      if(tk&&tk.t==="-"){next();return -unary()}
      if(tk&&tk.t==="+"){next();return unary()}
      return power();
    }
    function term(){
      var v=unary();
      for(;;){
        var tk=peek();
        if(tk&&(tk.t==="*"||tk.t==="/"||tk.t==="%")){
          next();var r=unary();
          if(tk.t==="*")v*=r;
          else{if(r===0)throw new Error("Division by zero");v=tk.t==="/"?v/r:v%r}
        }else if(tk&&(tk.t==="("||tk.t==="id")){
          v*=unary();
        }else break;
      }
      return v;
    }
    function expr(){
      var v=term();
      for(;;){
        var tk=peek();
        if(tk&&tk.t==="+"){next();v+=term()}
        else if(tk&&tk.t==="-"){next();v-=term()}
        else break;
      }
      return v;
    }
    if(!toks.length)throw new Error("Type an expression first");
    var result=expr();
    if(pos<toks.length)throw new Error("Unexpected extra input");
    if(!isFinite(result))throw new Error("Result is too large");
    if(isNaN(result))throw new Error("That calculation has no real answer");
    return result;
  }
  function fmt(v){
    if(Math.abs(v-Math.round(v))<1e-10&&Math.abs(v)<1e15)return String(Math.round(v));
    var s=Number(v.toPrecision(12)).toString();
    return s;
  }
  function calc(record){
    var src=$("#sciIn",root).value;
    try{
      var v=evaluate(src);
      ans=v;
      $("#sciOut",root).textContent="= "+fmt(v);
      $("#sciStatus",root).className="status ok";
      $("#sciStatus",root).textContent="✓ "+src+" = "+fmt(v)+"  ("+mode.toUpperCase()+" mode)";
      if(record){
        history.unshift({src:src,val:fmt(v)});
        history=history.slice(0,12);
        $("#sciHist",root).innerHTML=history.map(function(h,i){
          return '<div class="find"><span class="mono">'+esc(h.src)+" = <b>"+esc(h.val)+'</b></span>'
            +'<button class="btn sm" data-hist="'+i+'">Reuse</button></div>'}).join("");
        $$("[data-hist]",root).forEach(function(b){b.addEventListener("click",function(){
          $("#sciIn",root).value=history[+b.getAttribute("data-hist")].src;calc(false);
          $("#sciIn",root).focus();
        })});
      }
      return v;
    }catch(e){
      $("#sciOut",root).textContent="= ?";
      $("#sciStatus",root).className="status err";
      $("#sciStatus",root).textContent="✗ "+e.message;
      return null;
    }
  }
  $$("#sciMode .tgl",root).forEach(function(b){b.addEventListener("click",function(){
    $$("#sciMode .tgl",root).forEach(function(y){y.classList.remove("on")});
    b.classList.add("on");mode=b.getAttribute("data-mode");calc(false);
  })});
  $$("#sciKeys .calc-key",root).forEach(function(b){b.addEventListener("click",function(){
    var k=b.getAttribute("data-key"),inp=$("#sciIn",root);
    if(k==="equals"){calc(true);return}
    if(k==="clear"){inp.value="";$("#sciOut",root).textContent="= ?";
      $("#sciStatus",root).textContent="Cleared.";inp.focus();return}
    if(k==="back"){inp.value=inp.value.slice(0,-1);calc(false);inp.focus();return}
    var start=inp.selectionStart==null?inp.value.length:inp.selectionStart;
    inp.value=inp.value.slice(0,start)+k+inp.value.slice(inp.selectionEnd||start);
    inp.focus();
    try{inp.setSelectionRange(start+k.length,start+k.length)}catch(e){}
    calc(false);
  })});
  $("#sciIn",root).addEventListener("input",function(){calc(false)});
  $("#sciIn",root).addEventListener("keydown",function(e){
    if(e.key==="Enter"){e.preventDefault();calc(true)}
  });
  calc(false);
};

BUILDERS["emi-loan-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="emiPrincipal">Loan amount</label>'
    +'<input class="inp" id="emiPrincipal" type="number" min="0" step="any" value="100000"></div>'
    +'<div><label class="flabel" for="emiRate">Yearly interest rate (%)</label>'
    +'<input class="inp" id="emiRate" type="number" min="0" step="any" value="10"></div></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="emiTerm">Loan time</label>'
    +'<input class="inp" id="emiTerm" type="number" min="0" step="any" value="5"></div>'
    +'<div><label class="flabel" for="emiUnit">Time unit</label>'
    +'<select class="inp" id="emiUnit"><option value="years" selected>Years</option><option value="months">Months</option></select></div></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="emiSym">Currency symbol</label>'
    +'<select class="inp" id="emiSym"><option value="$" selected>$</option><option value="€">€</option>'
    +'<option value="£">£</option><option value="₹">₹</option><option value="">None</option></select></div><div></div></div>'
    +'<div class="kv" id="emiOut" style="margin-top:20px"></div>'
    +'<div class="note">Plain estimate using the standard reducing-balance EMI formula. Fees, insurance and exact day counts can change the real payment — confirm final figures with your lender.</div>'
    +'<p class="status" id="emiStatus"></p></div>';
  function calc(){
    var P=parseFloat($("#emiPrincipal",root).value);
    var annual=parseFloat($("#emiRate",root).value);
    var term=parseFloat($("#emiTerm",root).value);
    var n=$("#emiUnit",root).value==="years"?Math.round(term*12):Math.round(term);
    var sym=$("#emiSym",root).value,st=$("#emiStatus",root);
    if(!(P>0)||!(annual>=0)||!(n>0)){
      $("#emiOut",root).innerHTML="";
      st.className="status err";
      st.textContent="Enter a loan amount above 0, a rate of 0 or more, and a loan time above 0.";
      return;
    }
    var r=annual/1200,emi;
    if(r===0)emi=P/n;
    else{var f=Math.pow(1+r,n);emi=P*r*f/(f-1)}
    var total=emi*n,interest=total-P;
    $("#emiOut",root).innerHTML=
      '<div class="k"><small>Monthly payment (EMI)</small><b>'+moneyFmt(emi,sym)+"</b></div>"
      +'<div class="k"><small>Loan amount</small><b>'+moneyFmt(P,sym)+"</b></div>"
      +'<div class="k"><small>Total interest</small><b>'+moneyFmt(interest,sym)+"</b></div>"
      +'<div class="k"><small>Total payable</small><b>'+moneyFmt(total,sym)+"</b></div>"
      +'<div class="k"><small>Number of payments</small><b>'+n+" months</b></div>";
    st.className="status ok";
    st.textContent="✓ Pay "+moneyFmt(emi,sym)+" every month for "+n+" months.";
  }
  ["emiPrincipal","emiRate","emiTerm","emiUnit","emiSym"].forEach(function(id){
    $("#"+id,root).addEventListener("input",calc);
  });
  calc();
};

BUILDERS["discount-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="discPrice">Original price</label>'
    +'<input class="inp" id="discPrice" type="number" min="0" step="any" value="200"></div>'
    +'<div><label class="flabel" for="discPct">Discount (%)</label>'
    +'<input class="inp" id="discPct" type="number" min="0" max="100" step="any" value="25"></div></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="discTax">Tax after discount (%) — optional</label>'
    +'<input class="inp" id="discTax" type="number" min="0" step="any" value="0"></div>'
    +'<div><label class="flabel" for="discSym">Currency symbol</label>'
    +'<select class="inp" id="discSym"><option value="$" selected>$</option><option value="€">€</option>'
    +'<option value="£">£</option><option value="₹">₹</option><option value="">None</option></select></div></div>'
    +'<div class="row mt">'+[10,25,50,70].map(function(p){
      return '<button class="hash-chip" data-disc="'+p+'">'+p+"% off</button>"}).join("")+'</div>'
    +'<div class="kv" id="discOut" style="margin-top:20px"></div>'
    +'<p class="status" id="discStatus"></p></div>';
  function calc(){
    var price=parseFloat($("#discPrice",root).value);
    var pct=parseFloat($("#discPct",root).value);
    var tax=parseFloat($("#discTax",root).value)||0;
    var sym=$("#discSym",root).value,st=$("#discStatus",root);
    if(!(price>=0)||!(pct>=0&&pct<=100)||!(tax>=0)){
      $("#discOut",root).innerHTML="";
      st.className="status err";
      st.textContent="Enter a price of 0 or more and a discount between 0% and 100%.";
      return;
    }
    var saved=price*pct/100,after=price-saved,taxAmt=after*tax/100,final=after+taxAmt;
    $("#discOut",root).innerHTML=
      '<div class="k"><small>Final price</small><b>'+moneyFmt(final,sym)+"</b></div>"
      +'<div class="k"><small>You save</small><b>'+moneyFmt(saved,sym)+"</b></div>"
      +'<div class="k"><small>Price after discount</small><b>'+moneyFmt(after,sym)+"</b></div>"
      +'<div class="k"><small>Tax added</small><b>'+moneyFmt(taxAmt,sym)+"</b></div>";
    st.className="status ok";
    st.textContent="✓ "+pct+"% off "+moneyFmt(price,sym)+" saves "+moneyFmt(saved,sym)
      +(tax>0?"; with "+tax+"% tax the final price is ":"; final price is ")+moneyFmt(final,sym)+".";
  }
  ["discPrice","discPct","discTax","discSym"].forEach(function(id){
    $("#"+id,root).addEventListener("input",calc);
  });
  $$("[data-disc]",root).forEach(function(b){b.addEventListener("click",function(){
    $("#discPct",root).value=b.getAttribute("data-disc");calc();
  })});
  calc();
};

BUILDERS["date-difference-calculator"]=function(root){
  function iso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
  var today=new Date(),later=new Date(Date.now()+30*86400000);
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="ddStart">Start date</label>'
    +'<input class="inp" id="ddStart" type="date" value="'+iso(today)+'"></div>'
    +'<div><label class="flabel" for="ddEnd">End date</label>'
    +'<input class="inp" id="ddEnd" type="date" value="'+iso(later)+'"></div></div>'
    +'<div class="row mt"><button class="btn" id="ddSwap">⇅ Swap dates</button>'
    +'<button class="btn" id="ddToday">Start = today</button></div>'
    +'<div class="kv" id="ddOut" style="margin-top:20px"></div>'
    +'<p class="status" id="ddStatus"></p></div>';
  function parse(v){
    var m=(v||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!m)return null;
    return{y:+m[1],mo:+m[2]-1,d:+m[3]};
  }
  function utc(p){return Date.UTC(p.y,p.mo,p.d)}
  function addMonths(p,months){
    var y=p.y+Math.floor((p.mo+months)/12),mo=((p.mo+months)%12+12)%12;
    var last=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
    return{y:y,mo:mo,d:Math.min(p.d,last)};
  }
  function calc(){
    var a=parse($("#ddStart",root).value),b=parse($("#ddEnd",root).value);
    var st=$("#ddStatus",root);
    if(!a||!b){
      $("#ddOut",root).innerHTML="";
      st.className="status err";st.textContent="Pick both dates to see the difference.";
      return;
    }
    var swapped=false;
    if(utc(a)>utc(b)){var t=a;a=b;b=t;swapped=true}
    var days=Math.round((utc(b)-utc(a))/86400000);
    var years=0;
    while(utc(addMonths(a,(years+1)*12))<=utc(b))years++;
    var months=0;
    while(utc(addMonths(a,years*12+months+1))<=utc(b))months++;
    var remDays=Math.round((utc(b)-utc(addMonths(a,years*12+months)))/86400000);
    var weeks=Math.floor(days/7),weekDays=days%7;
    function plural(n,w){return n+" "+w+(n===1?"":"s")}
    $("#ddOut",root).innerHTML=
      '<div class="k"><small>Total days</small><b>'+days.toLocaleString("en-US")+"</b></div>"
      +'<div class="k"><small>Years · months · days</small><b>'+plural(years,"year")+", "+plural(months,"month")+", "+plural(remDays,"day")+"</b></div>"
      +'<div class="k"><small>Weeks</small><b>'+plural(weeks,"week")+(weekDays?", "+plural(weekDays,"day"):"")+"</b></div>"
      +'<div class="k"><small>Total hours</small><b>'+(days*24).toLocaleString("en-US")+"</b></div>";
    st.className="status ok";
    st.textContent="✓ "+days.toLocaleString("en-US")+" day"+(days===1?"":"s")+" between the two dates"
      +(swapped?" (end was before start, so dates were swapped for the count)":"")+".";
  }
  ["ddStart","ddEnd"].forEach(function(id){$("#"+id,root).addEventListener("input",calc)});
  $("#ddSwap",root).addEventListener("click",function(){
    var s=$("#ddStart",root),e=$("#ddEnd",root),t=s.value;s.value=e.value;e.value=t;calc();
  });
  $("#ddToday",root).addEventListener("click",function(){
    $("#ddStart",root).value=iso(new Date());calc();
  });
  calc();
};

BUILDERS["stopwatch-timer"]=function(root){
  root.innerHTML='<div class="panel" id="swPanel"><h3>⏱ Stopwatch</h3>'
    +'<div class="clock-display mono" id="swDisplay" aria-live="off">00:00.00</div>'
    +'<div class="row mt" style="justify-content:center">'
    +'<button class="btn primary" id="swStart">▶ Start</button>'
    +'<button class="btn" id="swLap" disabled>🏁 Lap</button>'
    +'<button class="btn" id="swReset">↺ Reset</button></div>'
    +'<div id="swLaps" style="margin-top:14px"></div>'
    +'<p class="status" id="swStatus" style="text-align:center">Ready when you are.</p></div>'
    +'<div class="panel" id="tmPanel"><h3>⏲ Countdown timer</h3>'
    +'<div class="cols"><div><label class="flabel" for="tmMin">Minutes</label>'
    +'<input class="inp" id="tmMin" type="number" min="0" max="999" value="5"></div>'
    +'<div><label class="flabel" for="tmSec">Seconds</label>'
    +'<input class="inp" id="tmSec" type="number" min="0" max="59" value="0"></div></div>'
    +'<div class="row mt">'+[[0,30,"30 sec"],[1,0,"1 min"],[5,0,"5 min"],[10,0,"10 min"],[25,0,"25 min"]].map(function(p){
      return '<button class="hash-chip" data-tm="'+p[0]+":"+p[1]+'">'+p[2]+"</button>"}).join("")+'</div>'
    +'<div class="clock-display mono" id="tmDisplay" style="margin-top:16px">05:00</div>'
    +'<div class="meter"><i id="tmBar" style="background:var(--accent2);width:100%"></i></div>'
    +'<div class="row mt" style="justify-content:center">'
    +'<button class="btn primary" id="tmStart">▶ Start Timer</button>'
    +'<button class="btn" id="tmPause" disabled>⏸ Pause</button>'
    +'<button class="btn" id="tmReset">↺ Reset</button></div>'
    +'<p class="status" id="tmStatus" style="text-align:center">Set a time and tap Start Timer.</p></div>';
  function pad(n){return ("0"+n).slice(-2)}
  function fmtSw(ms){
    var cs=Math.floor(ms/10),s=Math.floor(cs/100),m=Math.floor(s/60);
    return pad(m)+":"+pad(s%60)+"."+pad(cs%100);
  }
  function fmtTm(ms){
    var s=Math.ceil(ms/1000),m=Math.floor(s/60),h=Math.floor(m/60);
    return h>0?h+":"+pad(m%60)+":"+pad(s%60):pad(m)+":"+pad(s%60);
  }
  /* stopwatch */
  var sw={running:false,base:0,startedAt:0,laps:[],lastLapAt:0};
  function swElapsed(){return sw.base+(sw.running?performance.now()-sw.startedAt:0)}
  function swPaint(){$("#swDisplay",root).textContent=fmtSw(swElapsed())}
  $("#swStart",root).addEventListener("click",function(){
    if(sw.running){
      sw.base=swElapsed();sw.running=false;
      this.textContent="▶ Resume";$("#swLap",root).disabled=true;
      $("#swStatus",root).textContent="Paused at "+fmtSw(sw.base)+".";
    }else{
      sw.startedAt=performance.now();sw.running=true;
      this.textContent="⏸ Pause";$("#swLap",root).disabled=false;
      $("#swStatus",root).textContent="Running…";
    }
    swPaint();
  });
  $("#swLap",root).addEventListener("click",function(){
    if(!sw.running)return;
    var total=swElapsed(),lap=total-sw.lastLapAt;
    sw.lastLapAt=total;sw.laps.unshift({n:sw.laps.length+1,lap:lap,total:total});
    $("#swLaps",root).innerHTML=sw.laps.map(function(l){
      return '<div class="find"><span>Lap '+l.n+'</span><span class="mono">'+fmtSw(l.lap)
        +' <span style="color:var(--muted)">(total '+fmtSw(l.total)+")</span></span></div>"}).join("");
    $("#swStatus",root).textContent="Lap "+sw.laps.length+" recorded: "+fmtSw(lap)+".";
  });
  $("#swReset",root).addEventListener("click",function(){
    sw={running:false,base:0,startedAt:0,laps:[],lastLapAt:0};
    $("#swStart",root).textContent="▶ Start";$("#swLap",root).disabled=true;
    $("#swLaps",root).innerHTML="";swPaint();
    $("#swStatus",root).textContent="Reset. Ready when you are.";
  });
  /* timer */
  var tm={running:false,total:0,endsAt:0,remaining:0,done:false};
  function tmSetFromInputs(){
    var mins=Math.max(0,parseInt($("#tmMin",root).value,10)||0);
    var secs=Math.max(0,Math.min(59,parseInt($("#tmSec",root).value,10)||0));
    tm.total=(mins*60+secs)*1000;tm.remaining=tm.total;tm.done=false;
    if(!tm.running)$("#tmStart",root).disabled=false;
    tmPaint();
  }
  function tmPaint(){
    var left=tm.running?Math.max(0,tm.endsAt-performance.now()):tm.remaining;
    $("#tmDisplay",root).textContent=fmtTm(left);
    $("#tmBar",root).style.width=(tm.total?Math.max(0,Math.min(100,left/tm.total*100)):0)+"%";
    return left;
  }
  function beep(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      var ctx=beep.ctx||(beep.ctx=new AC());
      if(ctx.state==="suspended")ctx.resume();
      [0,0.35,0.7].forEach(function(off){
        var o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=880;o.type="sine";
        g.gain.setValueAtTime(0.001,ctx.currentTime+off);
        g.gain.exponentialRampToValueAtTime(0.25,ctx.currentTime+off+0.03);
        g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+off+0.3);
        o.connect(g);g.connect(ctx.destination);
        o.start(ctx.currentTime+off);o.stop(ctx.currentTime+off+0.32);
      });
    }catch(e){}
  }
  function tmFinish(){
    tm.running=false;tm.remaining=0;tm.done=true;tmPaint();
    $("#tmStart",root).disabled=false;
    $("#tmStart",root).textContent="▶ Start Timer";
    $("#tmPause",root).disabled=true;
    $("#tmPanel",root).classList.add("timer-done");
    var st=$("#tmStatus",root);
    st.className="status ok";st.style.fontSize="19px";st.style.fontWeight="800";
    st.textContent="⏰ Time is up!";
    toast("⏰ Time is up!");
    beep();
    if(navigator.vibrate)navigator.vibrate([200,100,200]);
  }
  $("#tmStart",root).addEventListener("click",function(){
    $("#tmPanel",root).classList.remove("timer-done");
    var st=$("#tmStatus",root);st.style.fontSize="";st.style.fontWeight="";
    if(!tm.running&&tm.remaining<=0)tmSetFromInputs();
    if(tm.total<=0){
      st.className="status err";st.textContent="Set a time above zero first.";
      return;
    }
    tm.endsAt=performance.now()+tm.remaining;tm.running=true;tm.done=false;
    this.textContent="⏳ Running…";this.disabled=true;
    $("#tmPause",root).disabled=false;
    st.className="status ok";st.textContent="Counting down from "+fmtTm(tm.remaining)+"…";
    tmPaint();
  });
  $("#tmPause",root).addEventListener("click",function(){
    if(!tm.running)return;
    tm.remaining=Math.max(0,tm.endsAt-performance.now());tm.running=false;
    $("#tmStart",root).disabled=false;$("#tmStart",root).textContent="▶ Resume Timer";
    this.disabled=true;tmPaint();
    $("#tmStatus",root).textContent="Paused with "+fmtTm(tm.remaining)+" left.";
  });
  $("#tmReset",root).addEventListener("click",function(){
    tm.running=false;
    $("#tmPanel",root).classList.remove("timer-done");
    $("#tmStart",root).disabled=false;$("#tmStart",root).textContent="▶ Start Timer";
    $("#tmPause",root).disabled=true;
    var st=$("#tmStatus",root);st.style.fontSize="";st.style.fontWeight="";
    st.className="status";st.textContent="Set a time and tap Start Timer.";
    tmSetFromInputs();
  });
  ["tmMin","tmSec"].forEach(function(id){
    $("#"+id,root).addEventListener("input",function(){
      if(!tm.running){$("#tmStart",root).textContent="▶ Start Timer";tmSetFromInputs()}
    });
  });
  $$("[data-tm]",root).forEach(function(b){b.addEventListener("click",function(){
    var p=b.getAttribute("data-tm").split(":");
    $("#tmMin",root).value=p[0];$("#tmSec",root).value=p[1];
    if(!tm.running)tmSetFromInputs();
  })});
  tmSetFromInputs();swPaint();
  var tick=setInterval(function(){
    if(!document.body.contains(root)){clearInterval(tick);return}
    if(sw.running)swPaint();
    if(tm.running&&tmPaint()<=0)tmFinish();
  },31);
};


/* ---------- builders batch 4: shared helpers ---------- */
function b4Num(root,id){return parseFloat($("#"+id,root).value)}
function b4Kv(pairs){
  return pairs.map(function(p){return '<div class="k"><small>'+esc(p[0])+"</small><b>"+esc(p[1])+"</b></div>"}).join("");
}
function b4Sym(id){
  return '<select class="inp" id="'+id+'"><option value="$" selected>$</option><option value="€">€</option>'
    +'<option value="£">£</option><option value="¥">¥</option><option value="₹">₹</option><option value="">None</option></select>';
}
function b4Field(id,label,val,attrs){
  return '<div><label class="flabel" for="'+id+'">'+esc(label)+'</label>'
    +'<input class="inp" id="'+id+'" type="number" step="any" value="'+val+'"'+(attrs||"")+"></div>";
}
function b4Wire(root,ids,fn){
  ids.forEach(function(id){var el=$("#"+id,root);if(el)el.addEventListener("input",fn)});
  fn();
}
function b4Fail(root,outId,stId,msg){
  if(outId)$("#"+outId,root).innerHTML="";
  var st=$("#"+stId,root);st.className="status err";st.textContent=msg;
}
function b4Ok(root,stId,msg){
  var st=$("#"+stId,root);st.className="status ok";st.textContent=msg;
}
function b4DateStr(d){
  return d.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
}
function b4Iso(d){
  return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);
}

/* ---------- builders batch 4: finance ---------- */
BUILDERS["mortgage-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +b4Field("mgPrice","Home price",400000,' min="0"')
    +b4Field("mgDown","Down payment",80000,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("mgRate","Yearly interest rate (%)",6,' min="0"')
    +b4Field("mgTerm","Loan term (years)",30,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("mgTax","Yearly property tax (optional)",0,' min="0"')
    +b4Field("mgIns","Yearly insurance (optional)",0,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("mgHoa","Monthly HOA fee (optional)",0,' min="0"')
    +'<div><label class="flabel" for="mgSym">Currency symbol</label>'+b4Sym("mgSym")+"</div></div>"
    +'<div class="kv" id="mgOut" style="margin-top:20px"></div>'
    +'<div class="note">Estimate only, using the standard loan formula. Fees, exact terms and payment dates can change the real payment — confirm final figures with your lender.</div>'
    +'<p class="status" id="mgStatus"></p></div>';
  function calc(){
    var price=b4Num(root,"mgPrice"),down=b4Num(root,"mgDown"),rate=b4Num(root,"mgRate"),
      term=b4Num(root,"mgTerm"),tax=b4Num(root,"mgTax")||0,ins=b4Num(root,"mgIns")||0,
      hoa=b4Num(root,"mgHoa")||0,sym=$("#mgSym",root).value;
    if(!(price>0)||!(down>=0)||down>price||!(rate>=0)||!(term>0)||tax<0||ins<0||hoa<0)
      return b4Fail(root,"mgOut","mgStatus","Enter a home price above 0, a down payment between 0 and the price, a rate of 0 or more, and a term above 0.");
    var loan=price-down,n=Math.round(term*12),r=rate/1200,pmt;
    if(loan===0)pmt=0;else if(r===0)pmt=loan/n;
    else{var f=Math.pow(1+r,n);pmt=loan*r*f/(f-1)}
    var totalPI=pmt*n,interest=totalPI-loan;
    var mTax=tax/12,mIns=ins/12,totalMonthly=pmt+mTax+mIns+hoa;
    var payoff=new Date();payoff.setMonth(payoff.getMonth()+n);
    $("#mgOut",root).innerHTML=b4Kv([
      ["Monthly principal + interest",moneyFmt(pmt,sym)],
      ["Total monthly payment",moneyFmt(totalMonthly,sym)],
      ["Loan amount",moneyFmt(loan,sym)],
      ["Down payment",moneyFmt(down,sym)+" ("+(price?Math.round(down/price*1000)/10:0)+"%)"],
      ["Monthly tax",moneyFmt(mTax,sym)],
      ["Monthly insurance",moneyFmt(mIns,sym)],
      ["Monthly HOA",moneyFmt(hoa,sym)],
      ["Total interest over term",moneyFmt(interest,sym)],
      ["Total of "+n+" payments",moneyFmt(totalPI,sym)],
      ["Payoff date (if starting now)",b4DateStr(payoff)]
    ]);
    b4Ok(root,"mgStatus","✓ Monthly principal + interest is "+moneyFmt(pmt,sym)
      +(totalMonthly!==pmt?"; with tax, insurance and HOA the total is "+moneyFmt(totalMonthly,sym):"")
      +". Total interest over "+term+" years: "+moneyFmt(interest,sym)+".");
  }
  b4Wire(root,["mgPrice","mgDown","mgRate","mgTerm","mgTax","mgIns","mgHoa","mgSym"],calc);
};

BUILDERS["compound-interest-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +b4Field("ciInitial","Starting amount",10000,' min="0"')
    +b4Field("ciMonthly","Monthly contribution",0,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("ciRate","Yearly interest rate (%)",10,' min="0"')
    +b4Field("ciYears","Years",10,' min="0" max="100"')+"</div>"
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="ciFreq">Compounding</label>'
    +'<select class="inp" id="ciFreq"><option value="1" selected>Yearly</option><option value="4">Quarterly</option>'
    +'<option value="12">Monthly</option><option value="365">Daily</option></select></div>'
    +'<div><label class="flabel" for="ciSym">Currency symbol</label>'+b4Sym("ciSym")+"</div></div>"
    +'<div class="kv" id="ciOut" style="margin-top:20px"></div>'
    +'<div id="ciTable" style="margin-top:18px"></div>'
    +'<p class="status" id="ciStatus"></p></div>';
  function calc(){
    var P=b4Num(root,"ciInitial"),pmt=b4Num(root,"ciMonthly"),rate=b4Num(root,"ciRate"),
      years=b4Num(root,"ciYears"),freq=parseFloat($("#ciFreq",root).value),sym=$("#ciSym",root).value;
    if(!(P>=0)||!(pmt>=0)||!(rate>=0)||!(years>0&&years<=100)||(P===0&&pmt===0)){
      $("#ciTable",root).innerHTML="";
      return b4Fail(root,"ciOut","ciStatus","Enter a starting amount or monthly contribution above 0, a rate of 0 or more, and 1–100 years.");
    }
    var months=Math.round(years*12);
    var mRate=Math.pow(1+rate/100/freq,freq/12)-1;
    var bal=P,contributed=P,rows="";
    for(var m=1;m<=months;m++){
      bal=bal*(1+mRate)+pmt;contributed+=pmt;
      if(m%12===0||m===months){
        var yr=Math.ceil(m/12);
        rows+="<tr><td>"+yr+"</td><td>"+moneyFmt(contributed,sym)+"</td><td>"
          +moneyFmt(bal-contributed,sym)+"</td><td><b>"+moneyFmt(bal,sym)+"</b></td></tr>";
      }
    }
    var interest=bal-contributed;
    $("#ciOut",root).innerHTML=b4Kv([
      ["Final balance",moneyFmt(bal,sym)],
      ["Total contributed",moneyFmt(contributed,sym)],
      ["Interest earned",moneyFmt(interest,sym)],
      ["Starting amount",moneyFmt(P,sym)]
    ]);
    $("#ciTable",root).innerHTML='<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Year</th><th>Contributed</th><th>Interest</th><th>Balance</th></tr></thead><tbody>'
      +rows+"</tbody></table></div>";
    b4Ok(root,"ciStatus","✓ After "+years+" year"+(years===1?"":"s")+" you would have "+moneyFmt(bal,sym)
      +", of which "+moneyFmt(interest,sym)+" is interest.");
  }
  b4Wire(root,["ciInitial","ciMonthly","ciRate","ciYears","ciFreq","ciSym"],calc);
};

BUILDERS["roi-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +b4Field("roiInitial","Initial value",1000,' min="0"')
    +b4Field("roiFinal","Final value",1500,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("roiYears","Years held (optional)",0,' min="0"')
    +'<div><label class="flabel" for="roiSym">Currency symbol</label>'+b4Sym("roiSym")+"</div></div>"
    +'<div class="kv" id="roiOut" style="margin-top:20px"></div>'
    +'<p class="status" id="roiStatus"></p></div>';
  function calc(){
    var a=b4Num(root,"roiInitial"),b=b4Num(root,"roiFinal"),y=b4Num(root,"roiYears")||0,
      sym=$("#roiSym",root).value;
    if(!(a>0)||!(b>=0)||y<0)
      return b4Fail(root,"roiOut","roiStatus","Enter an initial value above 0 and a final value of 0 or more.");
    var gain=b-a,roi=gain/a*100;
    var pairs=[
      ["ROI",roi.toFixed(2)+"%"],
      [gain>=0?"Total gain":"Total loss",moneyFmt(Math.abs(gain),sym)],
      ["Initial value",moneyFmt(a,sym)],
      ["Final value",moneyFmt(b,sym)]
    ];
    if(y>0&&b>0)pairs.push(["Annualised return",((Math.pow(b/a,1/y)-1)*100).toFixed(2)+"% per year"]);
    $("#roiOut",root).innerHTML=b4Kv(pairs);
    b4Ok(root,"roiStatus","✓ "+moneyFmt(a,sym)+" became "+moneyFmt(b,sym)+" — a return of "+roi.toFixed(2)+"%"
      +(y>0&&b>0?" ("+((Math.pow(b/a,1/y)-1)*100).toFixed(2)+"% per year over "+y+" years)":"")+".");
  }
  b4Wire(root,["roiInitial","roiFinal","roiYears","roiSym"],calc);
};

BUILDERS["salary-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +b4Field("salAmount","Pay amount",25,' min="0"')
    +'<div><label class="flabel" for="salPeriod">This amount is per</label>'
    +'<select class="inp" id="salPeriod"><option value="hour" selected>Hour</option><option value="week">Week</option>'
    +'<option value="month">Month</option><option value="year">Year</option></select></div></div>'
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("salHours","Hours per week",40,' min="0"')
    +b4Field("salWeeks","Weeks per year",52,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="salSym">Currency symbol</label>'
    +b4Sym("salSym")+"</div><div></div></div>"
    +'<div class="kv" id="salOut" style="margin-top:20px"></div>'
    +'<p class="status" id="salStatus"></p></div>';
  function calc(){
    var amt=b4Num(root,"salAmount"),per=$("#salPeriod",root).value,
      hours=b4Num(root,"salHours"),weeks=b4Num(root,"salWeeks"),sym=$("#salSym",root).value;
    if(!(amt>=0)||!(hours>0)||!(weeks>0))
      return b4Fail(root,"salOut","salStatus","Enter a pay amount of 0 or more, plus hours per week and weeks per year above 0.");
    var yearly;
    if(per==="hour")yearly=amt*hours*weeks;
    else if(per==="week")yearly=amt*weeks;
    else if(per==="month")yearly=amt*12;
    else yearly=amt;
    var hourly=yearly/(hours*weeks),weekly=yearly/weeks,monthly=yearly/12;
    $("#salOut",root).innerHTML=b4Kv([
      ["Hourly",moneyFmt(hourly,sym)],
      ["Weekly",moneyFmt(weekly,sym)],
      ["Monthly",moneyFmt(monthly,sym)],
      ["Yearly",moneyFmt(yearly,sym)]
    ]);
    b4Ok(root,"salStatus","✓ "+moneyFmt(hourly,sym)+" per hour × "+hours+" hours × "+weeks
      +" weeks = "+moneyFmt(yearly,sym)+" per year ("+moneyFmt(monthly,sym)+" per month).");
  }
  b4Wire(root,["salAmount","salPeriod","salHours","salWeeks","salSym"],calc);
};


BUILDERS["vat-sales-tax-calculator"]=function(root){
  root.innerHTML='<div class="panel">'
    +'<div class="toggles" id="vatMode"><button class="tgl on" data-vat="add">Add tax to a price</button>'
    +'<button class="tgl" data-vat="remove">Remove tax from a total</button></div>'
    +'<div class="cols" style="margin-top:16px">'
    +b4Field("vatAmount","Amount",100,' min="0"')
    +b4Field("vatRate","Tax rate (%)",20,' min="0"')+"</div>"
    +'<div class="row mt">'+[5,10,15,20,25].map(function(p){
      return '<button class="hash-chip" data-vatrate="'+p+'">'+p+"%</button>"}).join("")+"</div>"
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="vatSym">Currency symbol</label>'
    +b4Sym("vatSym")+"</div><div></div></div>"
    +'<div class="kv" id="vatOut" style="margin-top:20px"></div>'
    +'<p class="status" id="vatStatus"></p></div>';
  var mode="add";
  function calc(){
    var amt=b4Num(root,"vatAmount"),rate=b4Num(root,"vatRate"),sym=$("#vatSym",root).value;
    if(!(amt>=0)||!(rate>=0))
      return b4Fail(root,"vatOut","vatStatus","Enter an amount of 0 or more and a tax rate of 0% or more.");
    var net,tax,gross;
    if(mode==="add"){net=amt;tax=amt*rate/100;gross=net+tax}
    else{gross=amt;net=amt/(1+rate/100);tax=gross-net}
    $("#vatOut",root).innerHTML=b4Kv([
      ["Net amount (before tax)",moneyFmt(net,sym)],
      ["Tax amount ("+rate+"%)",moneyFmt(tax,sym)],
      ["Total (including tax)",moneyFmt(gross,sym)]
    ]);
    b4Ok(root,"vatStatus",mode==="add"
      ?"✓ "+moneyFmt(net,sym)+" + "+rate+"% tax ("+moneyFmt(tax,sym)+") = "+moneyFmt(gross,sym)+"."
      :"✓ "+moneyFmt(gross,sym)+" including "+rate+"% tax = "+moneyFmt(net,sym)+" net + "+moneyFmt(tax,sym)+" tax.");
  }
  $$("[data-vat]",root).forEach(function(b){b.addEventListener("click",function(){
    mode=b.getAttribute("data-vat");
    $$("[data-vat]",root).forEach(function(x){x.classList.toggle("on",x===b)});
    calc();
  })});
  $$("[data-vatrate]",root).forEach(function(b){b.addEventListener("click",function(){
    $("#vatRate",root).value=b.getAttribute("data-vatrate");calc();
  })});
  b4Wire(root,["vatAmount","vatRate","vatSym"],calc);
};



/* Simple text-PDF builder (no library): pages of positioned text lines.
   Each line: {t,x,y,s,b,align} with y from top, A4 page. */
function b4PdfEscape(s){
  return String(s==null?"":s)
    .replace(/€/g,"\x80").replace(/£/g,"\xA3").replace(/¥/g,"\xA5")
    .replace(/₹/g,"Rs ").replace(/[^\x20-\x7E\x80\xA3\xA5]/g,"?")
    .replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)");
}
function b4BuildPdf(pages){
  var W=595.28,H=841.89,chunks=[],offsets=[],length=0;
  function push(data){
    var b=typeof data==="string"?new TextEncoder().encode(data):data;
    chunks.push(b);length+=b.length;
  }
  function obj(num,body){offsets[num]=length;push(num+" 0 obj\n");push(body);push("\nendobj\n")}
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  var n=pages.length,kids=[];
  for(var i=0;i<n;i++)kids.push((5+i*2)+" 0 R");
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
  obj(2,"<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+n+" >>");
  obj(3,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  obj(4,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  pages.forEach(function(lines,i){
    var content="";
    lines.forEach(function(L){
      var size=L.s||11,text=b4PdfEscape(L.t);
      var estW=String(L.t).length*size*0.52;
      var x=L.x||48;
      if(L.align==="right")x=(L.x||W-48)-estW;
      if(L.align==="center")x=W/2-estW/2;
      content+="BT /"+(L.b?"F2":"F1")+" "+size+" Tf "+x.toFixed(1)+" "+(H-(L.y||48)).toFixed(1)
        +" Td ("+text+") Tj ET\n";
    });
    obj(5+i*2,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] "
      +"/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+(6+i*2)+" 0 R >>");
    obj(6+i*2,"<< /Length "+content.length+" >>\nstream\n"+content+"endstream");
  });
  var xrefPos=length,total=5+n*2;
  var xref="xref\n0 "+total+"\n0000000000 65535 f \n";
  for(var j=1;j<total;j++){
    var o=String(offsets[j]||0);
    while(o.length<10)o="0"+o;
    xref+=o+" 00000 n \n";
  }
  push(xref+"trailer\n<< /Size "+total+" /Root 1 0 R >>\nstartxref\n"+xrefPos+"\n%%EOF");
  return new Blob(chunks,{type:"application/pdf"});
}

BUILDERS["invoice-generator"]=function(root){
  var today=b4Iso(new Date());
  var due=new Date(Date.now()+14*86400000);
  root.innerHTML='<div class="panel"><h3>1 · Your details &amp; client</h3><div class="cols">'
    +'<div><label class="flabel" for="invSeller">Your name / business</label>'
    +'<input class="inp" id="invSeller" type="text" value="Alex Morgan Studio"></div>'
    +'<div><label class="flabel" for="invClient">Client name</label>'
    +'<input class="inp" id="invClient" type="text" value="Bright Retail Group"></div></div>'
    +'<div class="cols" style="margin-top:14px">'
    +'<div><label class="flabel" for="invSellerInfo">Your contact (optional)</label>'
    +'<input class="inp" id="invSellerInfo" type="text" value="hello@example.com"></div>'
    +'<div><label class="flabel" for="invClientInfo">Client contact (optional)</label>'
    +'<input class="inp" id="invClientInfo" type="text" value="accounts@example.com"></div></div>'
    +'<div class="cols" style="margin-top:14px">'
    +'<div><label class="flabel" for="invNo">Invoice number</label>'
    +'<input class="inp" id="invNo" type="text" value="INV-1001"></div>'
    +'<div><label class="flabel" for="invSym">Currency symbol</label>'+b4Sym("invSym")+"</div></div>"
    +'<div class="cols" style="margin-top:14px">'
    +'<div><label class="flabel" for="invDate">Invoice date</label>'
    +'<input class="inp" id="invDate" type="date" value="'+today+'"></div>'
    +'<div><label class="flabel" for="invDue">Due date</label>'
    +'<input class="inp" id="invDue" type="date" value="'+b4Iso(due)+'"></div></div></div>'
    +'<div class="panel"><h3>2 · Line items</h3><div id="invItems"></div>'
    +'<div class="row mt"><button class="btn sm" id="invAdd">+ Add item</button></div>'
    +'<div class="cols" style="margin-top:16px">'
    +b4Field("invDiscount","Discount (%)",10,' min="0" max="100"')
    +b4Field("invTax","Tax (%)",20,' min="0"')+"</div>"
    +'<div class="kv" id="invOut" style="margin-top:20px"></div>'
    +'<p class="status" id="invStatus"></p></div>'
    +'<div class="panel"><h3>3 · Print preview &amp; download</h3>'
    +'<div class="inv-preview" id="invPreview"></div>'
    +'<div class="row mt"><button class="btn primary" id="invPdf">⬇ Download PDF Invoice</button></div>'
    +'<p class="status">The preview above is exactly what the PDF contains. Nothing is uploaded or stored.</p></div>';
  var items=[
    {desc:"Design service",qty:2,price:150},
    {desc:"Hosting (monthly)",qty:1,price:50}
  ];
  function readItems(){
    $$(".inv-row",root).forEach(function(row,i){
      items[i]={
        desc:$(".inv-desc",row).value,
        qty:parseFloat($(".inv-qty",row).value)||0,
        price:parseFloat($(".inv-price",row).value)||0
      };
    });
  }
  function renderItems(){
    $("#invItems",root).innerHTML=items.map(function(it,i){
      return '<div class="inv-row">'
        +'<div><label class="flabel">Description</label><input class="inp inv-desc" type="text" value="'+esc(it.desc)+'"></div>'
        +'<div><label class="flabel">Qty</label><input class="inp inv-qty" type="number" step="any" min="0" value="'+it.qty+'"></div>'
        +'<div><label class="flabel">Price</label><input class="inp inv-price" type="number" step="any" min="0" value="'+it.price+'"></div>'
        +'<div class="inv-amt" data-amt="'+i+'"></div>'
        +'<button class="btn sm" data-invdel="'+i+'" aria-label="Remove item '+(i+1)+'">✕</button></div>';
    }).join("");
    $$("#invItems input",root).forEach(function(el){el.addEventListener("input",calc)});
    $$("[data-invdel]",root).forEach(function(b){b.addEventListener("click",function(){
      readItems();
      if(items.length<=1){toast("An invoice needs at least one item");return}
      items.splice(+b.getAttribute("data-invdel"),1);renderItems();calc();
    })});
  }
  function totals(){
    readItems();
    var sub=items.reduce(function(s,it){return s+it.qty*it.price},0);
    var discPct=Math.min(100,Math.max(0,b4Num(root,"invDiscount")||0));
    var taxPct=Math.max(0,b4Num(root,"invTax")||0);
    var disc=sub*discPct/100,taxed=sub-disc,tax=taxed*taxPct/100;
    return{sub:sub,discPct:discPct,disc:disc,taxPct:taxPct,tax:tax,total:taxed+tax};
  }
  function calc(){
    var sym=$("#invSym",root).value,t=totals();
    $$("[data-amt]",root).forEach(function(el,i){
      el.textContent=moneyFmt(items[i].qty*items[i].price,sym);
    });
    $("#invOut",root).innerHTML=b4Kv([
      ["Subtotal",moneyFmt(t.sub,sym)],
      ["Discount ("+t.discPct+"%)","− "+moneyFmt(t.disc,sym)],
      ["Tax ("+t.taxPct+"%)",moneyFmt(t.tax,sym)],
      ["Total due",moneyFmt(t.total,sym)]
    ]);
    var seller=$("#invSeller",root).value||"Your business",
      client=$("#invClient",root).value||"Client";
    $("#invPreview",root).innerHTML=
      '<div class="inv-head"><div><div class="inv-title">INVOICE</div>'
      +'<div>'+esc($("#invNo",root).value)+"</div></div>"
      +'<div style="text-align:right"><b>'+esc(seller)+"</b><br>"+esc($("#invSellerInfo",root).value)+"</div></div>"
      +'<p style="margin:14px 0 4px"><b>Billed to:</b> '+esc(client)
      +($("#invClientInfo",root).value?"<br>"+esc($("#invClientInfo",root).value):"")+"</p>"
      +'<p style="margin:0 0 12px">Date: '+esc($("#invDate",root).value)
      +" · Due: "+esc($("#invDue",root).value)+"</p>"
      +'<table class="tbl"><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th style="text-align:right">Amount</th></tr></thead><tbody>'
      +items.map(function(it){
        return "<tr><td>"+esc(it.desc)+"</td><td>"+it.qty+"</td><td>"+moneyFmt(it.price,sym)
          +'</td><td style="text-align:right">'+moneyFmt(it.qty*it.price,sym)+"</td></tr>"}).join("")
      +"</tbody></table>"
      +'<div class="inv-totals">'
      +"<div><span>Subtotal</span><b>"+moneyFmt(t.sub,sym)+"</b></div>"
      +"<div><span>Discount ("+t.discPct+"%)</span><b>− "+moneyFmt(t.disc,sym)+"</b></div>"
      +"<div><span>Tax ("+t.taxPct+"%)</span><b>"+moneyFmt(t.tax,sym)+"</b></div>"
      +'<div class="inv-grand"><span>Total due</span><b>'+moneyFmt(t.total,sym)+"</b></div></div>";
    var hasNegative=items.some(function(it){return it.qty<0||it.price<0});
    $("#invPdf",root).disabled=hasNegative;
    if(hasNegative){var ist=$("#invStatus",root);ist.className="status err";
      ist.textContent="Quantity and price cannot be negative — fix the highlighted amounts to download the PDF.";return}
    b4Ok(root,"invStatus","✓ Total due: "+moneyFmt(t.total,sym)
      +" (subtotal "+moneyFmt(t.sub,sym)+", discount −"+moneyFmt(t.disc,sym)
      +", tax "+moneyFmt(t.tax,sym)+").");
  }
  $("#invAdd",root).addEventListener("click",function(){
    readItems();items.push({desc:"New item",qty:1,price:0});renderItems();calc();
  });
  ["invSeller","invClient","invSellerInfo","invClientInfo","invNo","invSym","invDate","invDue","invDiscount","invTax"]
    .forEach(function(id){$("#"+id,root).addEventListener("input",calc)});
  $("#invPdf",root).addEventListener("click",function(){
    var sym=$("#invSym",root).value,t=totals();
    var lines=[
      {t:"INVOICE",x:48,y:64,s:26,b:1},
      {t:$("#invNo",root).value,x:547,y:64,s:12,align:"right"},
      {t:$("#invSeller",root).value||"Your business",x:547,y:88,s:12,b:1,align:"right"},
      {t:$("#invSellerInfo",root).value,x:547,y:106,s:11,align:"right"},
      {t:"Billed to: "+($("#invClient",root).value||"Client"),x:48,y:120,s:12,b:1},
      {t:$("#invClientInfo",root).value,x:48,y:138,s:11},
      {t:"Date: "+$("#invDate",root).value+"    Due: "+$("#invDue",root).value,x:48,y:162,s:11},
      {t:"Description",x:48,y:198,s:11,b:1},
      {t:"Qty",x:360,y:198,s:11,b:1,align:"right"},
      {t:"Price",x:450,y:198,s:11,b:1,align:"right"},
      {t:"Amount",x:547,y:198,s:11,b:1,align:"right"}
    ];
    var y=222;
    items.forEach(function(it){
      lines.push({t:String(it.desc).slice(0,52),x:48,y:y,s:11});
      lines.push({t:String(it.qty),x:360,y:y,s:11,align:"right"});
      lines.push({t:moneyFmt(it.price,sym),x:450,y:y,s:11,align:"right"});
      lines.push({t:moneyFmt(it.qty*it.price,sym),x:547,y:y,s:11,align:"right"});
      y+=22;
    });
    y+=14;
    [["Subtotal",moneyFmt(t.sub,sym),0],
     ["Discount ("+t.discPct+"%)","- "+moneyFmt(t.disc,sym),0],
     ["Tax ("+t.taxPct+"%)",moneyFmt(t.tax,sym),0],
     ["Total due",moneyFmt(t.total,sym),1]].forEach(function(row){
      lines.push({t:row[0],x:450,y:y,s:row[2]?13:11,b:row[2],align:"right"});
      lines.push({t:row[1],x:547,y:y,s:row[2]?13:11,b:row[2],align:"right"});
      y+=24;
    });
    var blob=b4BuildPdf([lines]);
    downloadBlob(blob,($("#invNo",root).value||"invoice").replace(/[^\w\-]+/g,"-")+".pdf");
    b4Ok(root,"invStatus","✓ PDF invoice downloaded ("+fmtBytes(blob.size)+"). Total due "+moneyFmt(t.total,sym)+".");
  });
  renderItems();calc();
};

/* ---------- builders batch 4: health & study ---------- */
BUILDERS["calorie-tdee-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="calSex">Sex</label><select class="inp" id="calSex">'
    +'<option value="male" selected>Male</option><option value="female">Female</option></select></div>'
    +b4Field("calAge","Age (years)",30,' min="1" max="120"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("calWeight","Weight",80,' min="0"')
    +'<div><label class="flabel" for="calWUnit">Weight unit</label><select class="inp" id="calWUnit">'
    +'<option value="kg" selected>kg</option><option value="lb">lb</option></select></div></div>'
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("calHeight","Height",180,' min="0"')
    +'<div><label class="flabel" for="calHUnit">Height unit</label><select class="inp" id="calHUnit">'
    +'<option value="cm" selected>cm</option><option value="in">inches</option></select></div></div>'
    +'<div style="margin-top:14px"><label class="flabel" for="calActivity">Activity level</label>'
    +'<select class="inp" id="calActivity">'
    +'<option value="1.2" selected>Sedentary (desk job, little exercise)</option>'
    +'<option value="1.375">Light (exercise 1–3 days/week)</option>'
    +'<option value="1.55">Moderate (exercise 3–5 days/week)</option>'
    +'<option value="1.725">Active (exercise 6–7 days/week)</option>'
    +'<option value="1.9">Very active (physical job + training)</option></select></div>'
    +'<div class="kv" id="calOut" style="margin-top:20px"></div>'
    +'<div class="note">General estimate only — not medical advice. Calorie needs vary with health, medication and body composition. Talk to a qualified professional for personal guidance.</div>'
    +'<p class="status" id="calStatus"></p></div>';
  function calc(){
    var sex=$("#calSex",root).value,age=b4Num(root,"calAge"),
      w=b4Num(root,"calWeight"),h=b4Num(root,"calHeight"),
      act=parseFloat($("#calActivity",root).value);
    if(!(age>=1&&age<=120)||!(w>0)||!(h>0))
      return b4Fail(root,"calOut","calStatus","Enter a valid age, weight and height.");
    var kg=$("#calWUnit",root).value==="lb"?w*0.45359237:w;
    var cm=$("#calHUnit",root).value==="in"?h*2.54:h;
    var bmr=10*kg+6.25*cm-5*age+(sex==="male"?5:-161);
    var tdee=bmr*act;
    function kcal(n){return Math.round(n).toLocaleString("en-US")+" kcal/day"}
    $("#calOut",root).innerHTML=b4Kv([
      ["BMR (resting needs)",kcal(bmr)],
      ["Maintain weight (TDEE)",kcal(tdee)],
      ["Lose about 0.5 kg/week",kcal(tdee-500)],
      ["Gain about 0.5 kg/week",kcal(tdee+500)]
    ]);
    b4Ok(root,"calStatus","✓ Estimated maintenance is "+kcal(tdee)
      +" (BMR "+kcal(bmr)+"). For steady loss, about "+kcal(tdee-500)+"."
      +(tdee-500<1200?" That loss target is very low — please get professional guidance before eating that little.":""));
  }
  b4Wire(root,["calSex","calAge","calWeight","calWUnit","calHeight","calHUnit","calActivity"],calc);
};

BUILDERS["pregnancy-due-date-calculator"]=function(root){
  var def=new Date(Date.now()-56*86400000);
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="pregLmp">First day of last period</label>'
    +'<input class="inp" id="pregLmp" type="date" value="'+b4Iso(def)+'"></div>'
    +b4Field("pregCycle","Average cycle length (days)",28,' min="20" max="45" step="1"')+"</div>"
    +'<div class="kv" id="pregOut" style="margin-top:20px"></div>'
    +'<div class="note">Estimate only. Most babies arrive within a few weeks either side of the due date, and an early scan usually gives a more accurate date. This is not medical advice.</div>'
    +'<p class="status" id="pregStatus"></p></div>';
  function calc(){
    var v=$("#pregLmp",root).value,cycle=Math.round(b4Num(root,"pregCycle"));
    if(!v||!(cycle>=20&&cycle<=45))
      return b4Fail(root,"pregOut","pregStatus","Pick the first day of the last period and a cycle length between 20 and 45 days.");
    var p=v.split("-").map(Number);
    var lmp=new Date(p[0],p[1]-1,p[2]);
    var today=new Date();today.setHours(0,0,0,0);
    if(lmp>today)
      return b4Fail(root,"pregOut","pregStatus","That date is in the future. Pick the first day of the last period.");
    var due=new Date(lmp.getTime()+(280+(cycle-28))*86400000);
    var gestDays=Math.floor((today-lmp)/86400000)-(cycle-28);
    var weeks=Math.floor(gestDays/7),days=gestDays%7;
    var remaining=Math.round((due-today)/86400000);
    var trimester=weeks<14?"First trimester":(weeks<28?"Second trimester":"Third trimester");
    $("#pregOut",root).innerHTML=b4Kv([
      ["Estimated due date",b4DateStr(due)],
      ["Due date (ISO)",b4Iso(due)],
      ["Current stage",weeks>=0?weeks+" weeks + "+days+" days":"—"],
      ["Trimester",weeks>=0&&weeks<=42?trimester:"—"],
      ["Days remaining",remaining>=0?String(remaining):"Past due date by "+Math.abs(remaining)+" days"]
    ]);
    b4Ok(root,"pregStatus","✓ Estimated due date: "+b4DateStr(due)+" ("+b4Iso(due)+")"
      +(weeks>=0?", currently about "+weeks+" weeks + "+days+" days.":"."));
  }
  b4Wire(root,["pregLmp","pregCycle"],calc);
};

BUILDERS["gpa-calculator"]=function(root){
  var GRADES=[["A",4],["A-",3.7],["B+",3.3],["B",3],["B-",2.7],["C+",2.3],["C",2],["C-",1.7],["D+",1.3],["D",1],["F",0]];
  root.innerHTML='<div class="panel"><h3>Courses this semester</h3><div id="gpaRows"></div>'
    +'<div class="row mt"><button class="btn sm" id="gpaAdd">+ Add course</button></div>'
    +'<div class="cols" style="margin-top:16px">'
    +b4Field("gpaPrevCredits","Previous credits (optional)",0,' min="0"')
    +b4Field("gpaPrevGpa","Previous cumulative GPA (optional)",0,' min="0" max="4"')+"</div>"
    +'<div class="kv" id="gpaOut" style="margin-top:20px"></div>'
    +'<p class="status" id="gpaStatus"></p></div>';
  var courses=[{name:"Course 1",credits:3,grade:"A"},{name:"Course 2",credits:3,grade:"B"}];
  function gradePoints(g){
    for(var i=0;i<GRADES.length;i++)if(GRADES[i][0]===g)return GRADES[i][1];
    return 0;
  }
  function read(){
    $$(".gpa-row",root).forEach(function(row,i){
      courses[i]={name:$(".gpa-name",row).value,
        credits:parseFloat($(".gpa-credits",row).value)||0,
        grade:$(".gpa-grade",row).value};
    });
  }
  function render(){
    $("#gpaRows",root).innerHTML=courses.map(function(c,i){
      return '<div class="inv-row gpa-row">'
        +'<div><label class="flabel">Course</label><input class="inp gpa-name" type="text" value="'+esc(c.name)+'"></div>'
        +'<div><label class="flabel">Credits</label><input class="inp gpa-credits" type="number" step="any" min="0" value="'+c.credits+'"></div>'
        +'<div><label class="flabel">Grade</label><select class="inp gpa-grade">'
        +GRADES.map(function(g){return '<option value="'+g[0]+'"'+(g[0]===c.grade?" selected":"")+">"+g[0]+" ("+g[1].toFixed(1)+")</option>"}).join("")
        +"</select></div>"
        +'<div class="inv-amt" data-gpa-pts="'+i+'"></div>'
        +'<button class="btn sm" data-gpadel="'+i+'" aria-label="Remove course '+(i+1)+'">✕</button></div>';
    }).join("");
    $$("#gpaRows input, #gpaRows select",root).forEach(function(el){el.addEventListener("input",calc)});
    $$("[data-gpadel]",root).forEach(function(b){b.addEventListener("click",function(){
      read();
      if(courses.length<=1){toast("Add at least one course");return}
      courses.splice(+b.getAttribute("data-gpadel"),1);render();calc();
    })});
  }
  function calc(){
    read();
    var credits=0,points=0;
    courses.forEach(function(c,i){
      credits+=c.credits;points+=c.credits*gradePoints(c.grade);
      var el=$('[data-gpa-pts="'+i+'"]',root);
      if(el)el.textContent=(c.credits*gradePoints(c.grade)).toFixed(1)+" pts";
    });
    if(!(credits>0))
      return b4Fail(root,"gpaOut","gpaStatus","Enter credits above 0 for at least one course.");
    var sem=points/credits;
    var prevC=b4Num(root,"gpaPrevCredits")||0,prevG=b4Num(root,"gpaPrevGpa")||0;
    var pairs=[
      ["Semester GPA",sem.toFixed(2)],
      ["Semester credits",String(credits)],
      ["Grade points",points.toFixed(1)]
    ];
    if(prevC>0){
      var cum=(prevC*prevG+points)/(prevC+credits);
      pairs.push(["Cumulative GPA",cum.toFixed(2)]);
      pairs.push(["Total credits",String(prevC+credits)]);
    }
    $("#gpaOut",root).innerHTML=b4Kv(pairs);
    b4Ok(root,"gpaStatus","✓ Semester GPA is "+sem.toFixed(2)+" over "+credits+" credits"
      +(prevC>0?"; cumulative GPA becomes "+((prevC*prevG+points)/(prevC+credits)).toFixed(2):"")+".");
  }
  $("#gpaAdd",root).addEventListener("click",function(){
    read();courses.push({name:"Course "+(courses.length+1),credits:3,grade:"A"});render();calc();
  });
  ["gpaPrevCredits","gpaPrevGpa"].forEach(function(id){$("#"+id,root).addEventListener("input",calc)});
  render();calc();
};

BUILDERS["grade-calculator"]=function(root){
  root.innerHTML='<div class="panel"><h3>Graded categories</h3><div id="grRows"></div>'
    +'<div class="row mt"><button class="btn sm" id="grAdd">+ Add category</button></div>'
    +'<div class="cols" style="margin-top:16px">'
    +b4Field("grFinalWeight","Final exam weight (%)",30,' min="0" max="100"')
    +b4Field("grTarget","Target final grade (%)",85,' min="0" max="100"')+"</div>"
    +'<div class="kv" id="grOut" style="margin-top:20px"></div>'
    +'<p class="status" id="grStatus"></p></div>';
  var cats=[
    {name:"Homework",weight:20,grade:90},
    {name:"Quizzes",weight:20,grade:85},
    {name:"Midterm",weight:30,grade:80}
  ];
  function read(){
    $$(".gr-row",root).forEach(function(row,i){
      cats[i]={name:$(".gr-name",row).value,
        weight:parseFloat($(".gr-weight",row).value)||0,
        grade:parseFloat($(".gr-grade",row).value)||0};
    });
  }
  function render(){
    $("#grRows",root).innerHTML=cats.map(function(c,i){
      return '<div class="inv-row gr-row">'
        +'<div><label class="flabel">Category</label><input class="inp gr-name" type="text" value="'+esc(c.name)+'"></div>'
        +'<div><label class="flabel">Weight %</label><input class="inp gr-weight" type="number" step="any" min="0" value="'+c.weight+'"></div>'
        +'<div><label class="flabel">Your grade %</label><input class="inp gr-grade" type="number" step="any" min="0" value="'+c.grade+'"></div>'
        +'<div class="inv-amt" data-gr-pts="'+i+'"></div>'
        +'<button class="btn sm" data-grdel="'+i+'" aria-label="Remove category '+(i+1)+'">✕</button></div>';
    }).join("");
    $$("#grRows input",root).forEach(function(el){el.addEventListener("input",calc)});
    $$("[data-grdel]",root).forEach(function(b){b.addEventListener("click",function(){
      read();
      if(cats.length<=1){toast("Keep at least one category");return}
      cats.splice(+b.getAttribute("data-grdel"),1);render();calc();
    })});
  }
  function calc(){
    read();
    var fw=b4Num(root,"grFinalWeight"),target=b4Num(root,"grTarget");
    var wSum=0,contrib=0;
    cats.forEach(function(c,i){
      wSum+=c.weight;contrib+=c.weight*c.grade/100;
      var el=$('[data-gr-pts="'+i+'"]',root);
      if(el)el.textContent=(c.weight*c.grade/100).toFixed(1)+" pts";
    });
    if(!(fw>0&&fw<=100)||!(target>=0&&target<=100)||!(wSum>0))
      return b4Fail(root,"grOut","grStatus","Enter category weights above 0, a final exam weight above 0, and a target between 0 and 100.");
    var current=wSum>0?contrib/wSum*100:0;
    var needed=(target-contrib)/(fw/100);
    var best=contrib+fw;
    var totalWeight=wSum+fw;
    var pairs=[
      ["Current grade (so far)",current.toFixed(2)+"%"],
      ["Points banked",contrib.toFixed(2)+" of "+wSum],
      ["Needed on final exam",needed<=0?"0% — target already secured":needed.toFixed(2)+"%"],
      ["Best possible final grade",best.toFixed(2)+"%"]
    ];
    $("#grOut",root).innerHTML=b4Kv(pairs);
    var warn=Math.abs(totalWeight-100)>0.01
      ?" Note: weights add up to "+totalWeight+"%, not 100% — check your course outline.":"";
    if(needed>100){
      var st=$("#grStatus",root);st.className="status err";
      st.textContent="✗ A final grade of "+target+"% is not reachable: you would need "
        +needed.toFixed(2)+"% on the final exam. The best possible result is "+best.toFixed(2)+"%."+warn;
    }else if(needed<=0){
      b4Ok(root,"grStatus","✓ Your target of "+target+"% is already secured, even with 0% on the final exam."+warn);
    }else{
      b4Ok(root,"grStatus","✓ You need "+needed.toFixed(2)+"% on the final exam (worth "+fw
        +"%) to finish with "+target+"%. Current grade: "+current.toFixed(2)+"%."+warn);
    }
  }
  $("#grAdd",root).addEventListener("click",function(){
    read();cats.push({name:"Category "+(cats.length+1),weight:10,grade:80});render();calc();
  });
  ["grFinalWeight","grTarget"].forEach(function(id){$("#"+id,root).addEventListener("input",calc)});
  render();calc();
};



/* ---------- builders batch 4: text & business ---------- */
BUILDERS["citation-generator"]=function(root){
  var year=new Date().getFullYear();
  root.innerHTML='<div class="panel">'
    +'<div class="toggles"><button class="tgl on" data-cite="book">📕 Book</button>'
    +'<button class="tgl" data-cite="website">🌐 Website</button></div>'
    +'<div class="cols" style="margin-top:16px">'
    +'<div><label class="flabel" for="citeLast">Author last name</label>'
    +'<input class="inp" id="citeLast" type="text" value="Smith"></div>'
    +'<div><label class="flabel" for="citeFirst">Author first name</label>'
    +'<input class="inp" id="citeFirst" type="text" value="John"></div></div>'
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("citeYear","Year published",2020,' min="0" step="1"')
    +'<div><label class="flabel" for="citeTitle">Title</label>'
    +'<input class="inp" id="citeTitle" type="text" value="The Art of Focus"></div></div>'
    +'<div class="cols" style="margin-top:14px" id="citeBookFields">'
    +'<div><label class="flabel" for="citePublisher">Publisher</label>'
    +'<input class="inp" id="citePublisher" type="text" value="Acme Press"></div>'
    +'<div><label class="flabel" for="citePlace">Place of publication (optional, for Chicago)</label>'
    +'<input class="inp" id="citePlace" type="text" value=""></div></div>'
    +'<div class="cols" style="margin-top:14px;display:none" id="citeWebFields">'
    +'<div><label class="flabel" for="citeSite">Website name</label>'
    +'<input class="inp" id="citeSite" type="text" value="Focus Weekly"></div>'
    +'<div><label class="flabel" for="citeUrl">URL</label>'
    +'<input class="inp" id="citeUrl" type="text" value="https://example.com/art-of-focus"></div></div>'
    +'<div id="citeOut" style="margin-top:20px"></div>'
    +'<p class="status" id="citeStatus"></p></div>';
  var mode="book";
  function sentenceCase(s){
    s=s.trim();
    if(!s)return s;
    var lower=s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();
    return lower.replace(/:\s*([a-z])/g,function(m,c){return ": "+c.toUpperCase()});
  }
  function titleCase(s){
    var small={a:1,an:1,the:1,and:1,but:1,or:1,of:1,to:1,in:1,on:1,for:1,with:1,at:1,by:1};
    return s.trim().split(/\s+/).map(function(w,i){
      var lw=w.toLowerCase();
      if(i>0&&small[lw])return lw;
      return lw.charAt(0).toUpperCase()+lw.slice(1);
    }).join(" ");
  }
  function ensurePeriod(s){return /[.!?]$/.test(s)?s:s+"." }
  function calc(){
    var last=$("#citeLast",root).value.trim(),first=$("#citeFirst",root).value.trim(),
      yr=Math.round(b4Num(root,"citeYear")),title=$("#citeTitle",root).value.trim();
    if(!last||!title||!(yr>0)){
      $("#citeOut",root).innerHTML="";
      return b4Fail(root,null,"citeStatus","Enter at least the author last name, title and year.");
    }
    var initial=first?first.charAt(0).toUpperCase()+".":"";
    var apaAuthor=last+(initial?", "+initial:"");
    var fullAuthor=last+(first?", "+first:"");
    var apa,mla,chicago;
    if(mode==="book"){
      var pub=$("#citePublisher",root).value.trim(),place=$("#citePlace",root).value.trim();
      apa=apaAuthor+" ("+yr+"). "+ensurePeriod(sentenceCase(title))+(pub?" "+ensurePeriod(pub):"");
      mla=fullAuthor+". "+ensurePeriod(titleCase(title))+(pub?" "+pub+",":"")+" "+yr+".";
      chicago=fullAuthor+". "+ensurePeriod(titleCase(title))+" "
        +(place?place+": ":"")+(pub?pub+", ":"")+yr+".";
    }else{
      var site=$("#citeSite",root).value.trim(),url=$("#citeUrl",root).value.trim();
      var bareUrl=url.replace(/^https?:\/\//,"");
      apa=apaAuthor+" ("+yr+"). "+ensurePeriod(sentenceCase(title))
        +(site?" "+ensurePeriod(titleCase(site)):"")+(url?" "+url:"");
      mla=fullAuthor+'. "'+ensurePeriod(titleCase(title))+'"'
        +(site?" "+titleCase(site)+",":"")+" "+yr+(bareUrl?", "+bareUrl:"")+".";
      chicago=fullAuthor+'. "'+ensurePeriod(titleCase(title))+'"'
        +(site?" "+ensurePeriod(titleCase(site)):"")+" "+yr+"."+(url?" "+url+".":"");
    }
    var rows=[["APA (7th)",apa],["MLA (9th)",mla],["Chicago (17th)",chicago]];
    $("#citeOut",root).innerHTML=rows.map(function(r){
      return '<h4 style="margin:16px 0 6px;font-size:14px">'+r[0]+"</h4>"
        +'<div class="find"><span>'+esc(r[1])+'</span><button class="btn sm" data-copy="'+esc(r[1])+'">Copy</button></div>';
    }).join("");
    wireCopyButtons($("#citeOut",root));
    b4Ok(root,"citeStatus","✓ Citations ready in APA, MLA and Chicago styles. Tap Copy on the one you need.");
  }
  $$("[data-cite]",root).forEach(function(b){b.addEventListener("click",function(){
    mode=b.getAttribute("data-cite");
    $$("[data-cite]",root).forEach(function(x){x.classList.toggle("on",x===b)});
    $("#citeBookFields",root).style.display=mode==="book"?"grid":"none";
    $("#citeWebFields",root).style.display=mode==="website"?"grid":"none";
    if(mode==="website"&&$("#citeTitle",root).value==="The Art of Focus")
      $("#citeTitle",root).value="How to Focus at Work";
    if(mode==="book"&&$("#citeTitle",root).value==="How to Focus at Work")
      $("#citeTitle",root).value="The Art of Focus";
    calc();
  })});
  ["citeLast","citeFirst","citeYear","citeTitle","citePublisher","citePlace","citeSite","citeUrl"]
    .forEach(function(id){$("#"+id,root).addEventListener("input",calc)});
  calc();
};

BUILDERS["fancy-text-generator"]=function(root){
  root.innerHTML='<div class="panel">'
    +'<label class="flabel" for="fancyIn">Your text</label>'
    +'<input class="inp" id="fancyIn" type="text" value="ToolSpy" maxlength="120">'
    +'<div id="fancyOut" style="margin-top:8px"></div>'
    +'<p class="status" id="fancyStatus"></p></div>';
  function mapper(upper,lower,digit,exceptions){
    return function(text){
      var out="";
      for(var i=0;i<text.length;i++){
        var ch=text[i];
        if(exceptions&&exceptions[ch]){out+=exceptions[ch];continue}
        if(ch>="A"&&ch<="Z"&&upper)out+=String.fromCodePoint(upper+ch.charCodeAt(0)-65);
        else if(ch>="a"&&ch<="z"&&lower)out+=String.fromCodePoint(lower+ch.charCodeAt(0)-97);
        else if(ch>="0"&&ch<="9"&&digit)out+=String.fromCodePoint(digit+ch.charCodeAt(0)-48);
        else out+=ch;
      }
      return out;
    };
  }
  var STYLES=[
    ["Bold",mapper(0x1D400,0x1D41A,0x1D7CE)],
    ["Italic",mapper(0x1D434,0x1D44E,null,{h:"\u210E"})],
    ["Bold Italic",mapper(0x1D468,0x1D482,null)],
    ["Script",mapper(0x1D49C,0x1D4B6,null,{B:"\u212C",E:"\u2130",F:"\u2131",H:"\u210B",I:"\u2110",L:"\u2112",M:"\u2133",R:"\u211B",e:"\u212F",g:"\u210A",o:"\u2134"})],
    ["Fraktur",mapper(0x1D504,0x1D51E,null,{C:"\u212D",H:"\u210C",I:"\u2111",R:"\u211C",Z:"\u2128"})],
    ["Double-Struck",mapper(0x1D538,0x1D552,0x1D7D8,{C:"\u2102",H:"\u210D",N:"\u2115",P:"\u2119",Q:"\u211A",R:"\u211D",Z:"\u2124"})],
    ["Monospace",mapper(0x1D670,0x1D68A,0x1D7F6)],
    ["Sans",mapper(0x1D5A0,0x1D5BA,0x1D7E2)],
    ["Sans Bold",mapper(0x1D5D4,0x1D5EE,0x1D7EC)],
    ["Circled",function(text){
      var out="";
      for(var i=0;i<text.length;i++){
        var ch=text[i];
        if(ch>="A"&&ch<="Z")out+=String.fromCodePoint(0x24B6+ch.charCodeAt(0)-65);
        else if(ch>="a"&&ch<="z")out+=String.fromCodePoint(0x24D0+ch.charCodeAt(0)-97);
        else if(ch==="0")out+="\u24EA";
        else if(ch>="1"&&ch<="9")out+=String.fromCodePoint(0x2460+ch.charCodeAt(0)-49);
        else out+=ch;
      }
      return out;
    }],
    ["Fullwidth",function(text){
      var out="";
      for(var i=0;i<text.length;i++){
        var code=text.charCodeAt(i);
        if(code===32)out+="\u3000";
        else if(code>=33&&code<=126)out+=String.fromCharCode(code+0xFEE0);
        else out+=text[i];
      }
      return out;
    }],
    ["Small Caps",function(text){
      var map="ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡxʏᴢ";
      var out="";
      for(var i=0;i<text.length;i++){
        var ch=text[i].toLowerCase();
        out+=(ch>="a"&&ch<="z")?map[ch.charCodeAt(0)-97]:text[i];
      }
      return out;
    }],
    ["Strikethrough",function(text){
      return text.split("").map(function(c){return c===" "?c:c+"\u0336"}).join("");
    }],
    ["Underline",function(text){
      return text.split("").map(function(c){return c===" "?c:c+"\u0332"}).join("");
    }]
  ];
  function calc(){
    var text=$("#fancyIn",root).value;
    if(!text.trim()){
      $("#fancyOut",root).innerHTML="";
      return b4Fail(root,null,"fancyStatus","Type some text to see it in fancy styles.");
    }
    $("#fancyOut",root).innerHTML=STYLES.map(function(s){
      var styled=s[1](text);
      return '<div class="find"><span><small style="display:block;color:var(--muted);font-weight:700">'
        +esc(s[0])+'</small><span style="font-size:17px">'+esc(styled)+"</span></span>"
        +'<button class="btn sm" data-copy="'+esc(styled)+'">Copy</button></div>';
    }).join("");
    wireCopyButtons($("#fancyOut",root));
    b4Ok(root,"fancyStatus","✓ "+STYLES.length+" styles ready — tap Copy on your favourite.");
  }
  $("#fancyIn",root).addEventListener("input",calc);
  calc();
};




/* ---------- builders batch 4: documents & image ---------- */
/* Inline PDF merger (no library): copies each file's objects verbatim,
   renumbers them, rewrites references, and builds a new page tree.
   Handles classic and compressed object streams; encrypted files are
   reported honestly instead of producing a broken output. */
function b4Latin1(bytes){
  var s="",CH=8192;
  for(var i=0;i<bytes.length;i+=CH)
    s+=String.fromCharCode.apply(null,bytes.subarray(i,Math.min(bytes.length,i+CH)));
  return s;
}
function b4Inflate(bytes){
  if(typeof DecompressionStream==="undefined")
    return Promise.reject(new Error("compressed-object"));
  var ds=new DecompressionStream("deflate");
  var stream=new Blob([bytes]).stream().pipeThrough(ds);
  return new Response(stream).arrayBuffer().then(function(buf){return new Uint8Array(buf)});
}
function b4ParsePdf(bytes){
  var text=b4Latin1(bytes);
  if(text.slice(0,1024).indexOf("%PDF-")===-1)
    return Promise.reject(new Error("not-pdf"));
  if(/\/Encrypt\b/.test(text))
    return Promise.reject(new Error("encrypted"));
  var objects={},order=[];
  var re=/(\d+)\s+(\d+)\s+obj\b/g,m;
  while((m=re.exec(text))!==null){
    var num=+m[1],gen=+m[2],start=re.lastIndex;
    var streamIdx=text.indexOf("stream",start);
    var endIdx=text.indexOf("endobj",start);
    if(endIdx===-1)continue;
    var obj;
    if(streamIdx>-1&&streamIdx<endIdx&&/<<[\s\S]*>>\s*$/.test(text.slice(start,streamIdx))){
      var dict=text.slice(start,streamIdx);
      var dataStart=streamIdx+6;
      if(text[dataStart]==="\r"&&text[dataStart+1]==="\n")dataStart+=2;
      else if(text[dataStart]==="\n"||text[dataStart]==="\r")dataStart+=1;
      var lenMatch=dict.match(/\/Length\s+(\d+)(?!\s+\d+\s+R)/);
      var dataEnd;
      if(lenMatch)dataEnd=dataStart+parseInt(lenMatch[1],10);
      else{
        dataEnd=text.indexOf("endstream",dataStart);
        if(dataEnd===-1)continue;
        while(dataEnd>dataStart&&(text[dataEnd-1]==="\n"||text[dataEnd-1]==="\r"))dataEnd--;
      }
      obj={num:num,gen:gen,dict:dict,stream:bytes.subarray(dataStart,dataEnd),body:null};
      re.lastIndex=dataEnd;
    }else{
      obj={num:num,gen:gen,dict:null,stream:null,body:text.slice(start,endIdx)};
      re.lastIndex=endIdx+6;
    }
    var key=num+"_"+gen;
    if(!objects[key])order.push(key);
    objects[key]=obj;
  }
  var objStms=order.filter(function(k){
    var o=objects[k];
    return o.stream&&/\/Type\s*\/ObjStm\b/.test(o.dict);
  });
  function extractObjStms(i){
    if(i>=objStms.length)return Promise.resolve();
    var o=objects[objStms[i]];
    var nMatch=o.dict.match(/\/N\s+(\d+)/),fMatch=o.dict.match(/\/First\s+(\d+)/);
    if(!nMatch||!fMatch)return extractObjStms(i+1);
    var count=+nMatch[1],first=+fMatch[1];
    var raw=/\/FlateDecode\b/.test(o.dict)?b4Inflate(o.stream):Promise.resolve(o.stream);
    return raw.then(function(data){
      var s=b4Latin1(data);
      var header=s.slice(0,first).trim().split(/\s+/).map(Number);
      for(var j=0;j<count;j++){
        var onum=header[j*2],off=header[j*2+1];
        var nextOff=j+1<count?header[j*2+3]:s.length-first;
        var body=s.slice(first+off,first+nextOff);
        var key=onum+"_0";
        if(!objects[key]){objects[key]={num:onum,gen:0,dict:null,stream:null,body:body};order.push(key)}
      }
      return extractObjStms(i+1);
    });
  }
  return extractObjStms(0).then(function(){
    var catalogKey=null,pagesKey=null,pageCount=0;
    order.forEach(function(k){
      var o=objects[k],body=o.body||o.dict||"";
      if(/\/Type\s*\/Catalog\b/.test(body)){
        catalogKey=k;
        var pm=body.match(/\/Pages\s+(\d+)\s+(\d+)\s+R/);
        if(pm)pagesKey=pm[1]+"_"+pm[2];
      }
    });
    if(!pagesKey){
      var best=-1;
      order.forEach(function(k){
        var o=objects[k],body=o.body||"";
        if(/\/Type\s*\/Pages\b/.test(body)){
          var cm=body.match(/\/Count\s+(\d+)/);
          var c=cm?+cm[1]:0;
          if(c>best){best=c;pagesKey=k}
        }
      });
    }
    if(!pagesKey)throw new Error("corrupt");
    var pagesObj=objects[pagesKey];
    if(pagesObj){
      var cm2=(pagesObj.body||"").match(/\/Count\s+(\d+)/);
      if(cm2)pageCount=+cm2[1];
    }
    if(!pageCount){
      pageCount=order.filter(function(k){
        return /\/Type\s*\/Page(?![a-zA-Z])/.test(objects[k].body||"");
      }).length;
    }
    if(!pageCount)throw new Error("corrupt");
    return{objects:objects,order:order,catalogKey:catalogKey,pagesKey:pagesKey,pageCount:pageCount};
  });
}
function b4RewriteRefs(s,map){
  /* rewrite "n g R" references, skipping literal strings */
  var parts=s.split(/(\((?:\\.|[^()\\])*\))/g);
  return parts.map(function(part,i){
    if(i%2===1)return part;
    return part.replace(/(\d+)\s+(\d+)\s+R\b/g,function(whole,num,gen){
      var mapped=map[num+"_"+gen];
      return mapped?mapped+" 0 R":whole;
    });
  }).join("");
}
function b4MergePdfs(docs){
  var chunks=[],offsets=[],length=0,nextNum=3,totalPages=0;
  var docMaps=[],kids=[],missing={};
  docs.forEach(function(doc){
    var map={};
    doc.order.forEach(function(k){
      var o=doc.objects[k],head=o.body||o.dict||"";
      if(k===doc.catalogKey)return;
      if(o.stream&&/\/Type\s*\/(XRef|ObjStm)\b/.test(o.dict))return;
      map[k]=nextNum++;
    });
    if(doc.catalogKey)map[doc.catalogKey]=1;
    docMaps.push(map);
    kids.push(map[doc.pagesKey]+" 0 R");
    totalPages+=doc.pageCount;
  });
  function push(data){
    var b=typeof data==="string"?new TextEncoder().encode(data):data;
    chunks.push(b);length+=b.length;
  }
  function obj(num,body){offsets[num]=length;push(num+" 0 obj\n");push(body);push("\nendobj\n")}
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
  obj(2,"<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+totalPages+" >>");
  docs.forEach(function(doc,di){
    var map=docMaps[di];
    doc.order.forEach(function(k){
      if(!map[k]||k===doc.catalogKey)return;
      var o=doc.objects[k];
      if(o.stream){
        if(/\/Type\s*\/(XRef|ObjStm)\b/.test(o.dict))return;
        offsets[map[k]]=length;
        push(map[k]+" 0 obj\n"+b4RewriteRefs(o.dict,map)+"stream\n");
        push(o.stream);
        push("\nendstream\nendobj\n");
      }else{
        var body=o.body;
        if(k===doc.pagesKey){
          if(/\/Parent\s+\d+\s+\d+\s+R/.test(body))
            body=body.replace(/\/Parent\s+\d+\s+\d+\s+R/,"/Parent 2 0 R");
          else body=body.replace(/<</,"<< /Parent 2 0 R ");
        }
        obj(map[k],b4RewriteRefs(body,map));
      }
    });
  });
  var xrefPos=length,total=nextNum;
  var xref="xref\n0 "+total+"\n0000000000 65535 f \n";
  for(var j=1;j<total;j++){
    var o2=String(offsets[j]||0);
    while(o2.length<10)o2="0"+o2;
    xref+=o2+" 00000 n \n";
  }
  push(xref+"trailer\n<< /Size "+total+" /Root 1 0 R >>\nstartxref\n"+xrefPos+"\n%%EOF");
  return{blob:new Blob(chunks,{type:"application/pdf"}),pages:totalPages};
}

BUILDERS["merge-pdf"]=function(root){
  root.innerHTML='<div class="panel"><h3>1 · Add PDF files</h3>'
    +'<div class="drop" id="mpDrop" role="button" tabindex="0" aria-label="Add PDF files to merge">'
    +'<strong>📁 Tap to choose PDF files</strong>'
    +'<span>or drag &amp; drop here · add two or more, in any order<br>Merged privately on your device — nothing is uploaded</span></div>'
    +'<input type="file" id="mpFile" accept="application/pdf,.pdf" multiple hidden>'
    +'<div class="row mt"><button class="btn" id="mpSample">▶ Try sample PDFs</button>'
    +'<button class="btn" id="mpClear" disabled>Clear all</button>'
    +'<span class="status" style="margin:0" id="mpCount">No PDFs yet</span></div>'
    +'<div id="mpList" style="margin-top:14px"></div></div>'
    +'<div class="panel"><h3>2 · Merge &amp; download</h3>'
    +'<div class="row"><button class="btn primary" id="mpGo" disabled>📄 Merge &amp; Download PDF</button></div>'
    +'<p class="status" id="mpStatus">Files merge in the order shown above. Use ↑ ↓ to reorder.</p></div>';
  var files=[]; /* {name,size,doc} */
  function refresh(){
    var total=files.reduce(function(s,f){return s+f.doc.pageCount},0);
    $("#mpCount",root).textContent=files.length
      ?files.length+" file"+(files.length===1?"":"s")+" · "+total+" page"+(total===1?"":"s")+" total"
      :"No PDFs yet";
    $("#mpGo",root).disabled=files.length<2;
    $("#mpClear",root).disabled=!files.length;
    $("#mpList",root).innerHTML=files.map(function(f,i){
      return '<div class="find"><span><b>'+(i+1)+". "+esc(f.name)+"</b><br>"
        +'<small style="color:var(--muted)">'+f.doc.pageCount+" page"+(f.doc.pageCount===1?"":"s")
        +" · "+fmtBytes(f.size)+"</small></span>"
        +'<span class="row" style="gap:6px">'
        +'<button class="btn sm" data-mpup="'+i+'" '+(i===0?"disabled":"")+' aria-label="Move up">↑</button>'
        +'<button class="btn sm" data-mpdown="'+i+'" '+(i===files.length-1?"disabled":"")+' aria-label="Move down">↓</button>'
        +'<button class="btn sm" data-mpdel="'+i+'">Remove</button></span></div>';
    }).join("");
    $$("[data-mpup]",root).forEach(function(b){b.addEventListener("click",function(){
      var i=+b.getAttribute("data-mpup"),t=files[i-1];files[i-1]=files[i];files[i]=t;refresh();
    })});
    $$("[data-mpdown]",root).forEach(function(b){b.addEventListener("click",function(){
      var i=+b.getAttribute("data-mpdown"),t=files[i+1];files[i+1]=files[i];files[i]=t;refresh();
    })});
    $$("[data-mpdel]",root).forEach(function(b){b.addEventListener("click",function(){
      files.splice(+b.getAttribute("data-mpdel"),1);refresh();toast("PDF removed");
    })});
  }
  function addBlobs(list){
    var st=$("#mpStatus",root);
    var chain=Promise.resolve(),added=0,errors=[];
    list.forEach(function(item){
      chain=chain.then(function(){
        return item.blob.arrayBuffer().then(function(buf){
          return b4ParsePdf(new Uint8Array(buf)).then(function(doc){
            files.push({name:item.name,size:item.blob.size,doc:doc});added++;
          });
        }).catch(function(e){
          if(e&&e.message==="encrypted")
            errors.push(item.name+" is password-protected (encrypted) and cannot be merged here.");
          else if(e&&e.message==="not-pdf")
            errors.push(item.name+" is not a PDF file.");
          else
            errors.push(item.name+" could not be read — it may be corrupt or use an unsupported structure.");
        });
      });
    });
    return chain.then(function(){
      refresh();
      if(errors.length){
        st.className="status err";st.textContent="✗ "+errors.join(" ");
      }else if(added){
        st.className="status ok";
        st.textContent="✓ "+added+" PDF"+(added===1?"":"s")+" added. "
          +(files.length>=2?"Reorder if needed, then merge.":"Add at least one more PDF to merge.");
      }
    });
  }
  var dz=$("#mpDrop",root),fi=$("#mpFile",root);
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){
    addBlobs(Array.prototype.slice.call(fi.files).map(function(f){return{name:f.name,blob:f}}));
    fi.value="";
  });
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){
    addBlobs(Array.prototype.slice.call(e.dataTransfer.files).map(function(f){return{name:f.name,blob:f}}));
  });
  $("#mpSample",root).addEventListener("click",function(){
    function samplePdf(title,pages){
      var arr=[];
      for(var i=1;i<=pages;i++)
        arr.push([{t:title,x:48,y:90,s:24,b:1},
          {t:"Page "+i+" of "+pages,x:48,y:130,s:14},
          {t:"Sample document created by ToolSpy for merge testing.",x:48,y:165,s:12}]);
      return b4BuildPdf(arr);
    }
    addBlobs([
      {name:"sample-a-2-pages.pdf",blob:samplePdf("Sample A",2)},
      {name:"sample-b-3-pages.pdf",blob:samplePdf("Sample B",3)}
    ]);
  });
  $("#mpClear",root).addEventListener("click",function(){files=[];refresh();toast("All PDFs cleared")});
  $("#mpGo",root).addEventListener("click",function(){
    if(files.length<2)return;
    var st=$("#mpStatus",root);
    try{
      var result=b4MergePdfs(files.map(function(f){return f.doc}));
      downloadBlob(result.blob,"merged-"+result.pages+"-pages.pdf");
      st.className="status ok";
      st.textContent="✓ Merged PDF downloaded: "+result.pages+" pages from "+files.length
        +" files ("+fmtBytes(result.blob.size)+"). Check your downloads.";
    }catch(e){
      st.className="status err";
      st.textContent="✗ Merging failed: "+e.message+". Try removing one file at a time to find the problem file.";
    }
  });
  refresh();
};

BUILDERS["signature-generator"]=function(root){
  root.innerHTML='<div class="panel"><h3>Draw your signature</h3>'
    +'<div class="sig-wrap"><canvas id="sigCanvas" width="900" height="360" aria-label="Signature drawing area"></canvas></div>'
    +'<p class="status">Draw with your mouse or finger. The download is 900 × 360 px with a transparent background.</p>'
    +'<div class="cols" style="margin-top:12px">'
    +'<div><label class="flabel" for="sigColor">Pen colour</label>'
    +'<input class="inp" id="sigColor" type="color" value="#14201a" style="height:52px;padding:6px"></div>'
    +'<div><label class="flabel" for="sigWidth">Pen thickness: <span id="sigWidthVal">4</span> px</label>'
    +'<input type="range" id="sigWidth" min="1" max="14" step="1" value="4"></div></div>'
    +'<div class="row mt"><button class="btn" id="sigSample">▶ Try a sample signature</button>'
    +'<button class="btn" id="sigUndo" disabled>↩ Undo</button>'
    +'<button class="btn" id="sigClear">Clear</button>'
    +'<button class="btn primary" id="sigDownload" disabled>⬇ Download Transparent PNG</button></div>'
    +'<p class="status" id="sigStatus">Nothing drawn yet.</p></div>';
  var canvas=$("#sigCanvas",root),ctx=canvas.getContext("2d");
  ctx.lineCap="round";ctx.lineJoin="round";
  var strokes=[],current=null;
  function redraw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    strokes.forEach(function(s){
      if(s.text){
        ctx.fillStyle=s.color;
        ctx.font="italic 110px Georgia, 'Times New Roman', serif";
        ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText(s.text,canvas.width/2,canvas.height/2-14);
        ctx.strokeStyle=s.color;ctx.lineWidth=4;
        ctx.beginPath();
        ctx.moveTo(190,292);
        ctx.bezierCurveTo(360,318,560,262,720,290);
        ctx.stroke();
        return;
      }
      if(s.points.length<2){
        ctx.fillStyle=s.color;
        ctx.beginPath();
        ctx.arc(s.points[0].x,s.points[0].y,s.width/2,0,7);
        ctx.fill();
        return;
      }
      ctx.strokeStyle=s.color;ctx.lineWidth=s.width;
      ctx.beginPath();
      ctx.moveTo(s.points[0].x,s.points[0].y);
      for(var i=1;i<s.points.length;i++)ctx.lineTo(s.points[i].x,s.points[i].y);
      ctx.stroke();
    });
    $("#sigUndo",root).disabled=!strokes.length;
    $("#sigDownload",root).disabled=!strokes.length;
    var st=$("#sigStatus",root);
    if(strokes.length){
      st.className="status ok";
      st.textContent="✓ Signature ready ("+strokes.length+" stroke"+(strokes.length===1?"":"s")
        +"). Download gives a transparent 900 × 360 PNG.";
    }else{
      st.className="status";st.textContent="Nothing drawn yet.";
    }
  }
  function pos(e){
    var r=canvas.getBoundingClientRect();
    return{x:(e.clientX-r.left)*canvas.width/r.width,
           y:(e.clientY-r.top)*canvas.height/r.height};
  }
  canvas.addEventListener("pointerdown",function(e){
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    current={color:$("#sigColor",root).value,
      width:parseFloat($("#sigWidth",root).value),points:[pos(e)]};
    strokes.push(current);redraw();
  });
  canvas.addEventListener("pointermove",function(e){
    if(!current)return;
    e.preventDefault();
    current.points.push(pos(e));redraw();
  });
  ["pointerup","pointercancel"].forEach(function(ev){
    canvas.addEventListener(ev,function(){current=null;redraw()});
  });
  $("#sigWidth",root).addEventListener("input",function(){
    $("#sigWidthVal",root).textContent=this.value;
  });
  $("#sigSample",root).addEventListener("click",function(){
    strokes=[{text:"Alex Morgan",color:$("#sigColor",root).value}];
    redraw();toast("Sample signature added ✓");
  });
  $("#sigUndo",root).addEventListener("click",function(){strokes.pop();redraw()});
  $("#sigClear",root).addEventListener("click",function(){strokes=[];redraw();toast("Canvas cleared")});
  $("#sigDownload",root).addEventListener("click",function(){
    if(!strokes.length)return;
    canvas.toBlob(function(b){
      if(b){downloadBlob(b,"signature.png");
        b4Ok(root,"sigStatus","✓ Transparent PNG downloaded (900 × 360 px, "+fmtBytes(b.size)+").");}
      else toast("Download failed in this browser");
    },"image/png");
  });
  redraw();
};

BUILDERS["barcode-generator"]=function(root){
  /* Code 128 symbol widths (values 0–106); each sums to 11 modules,
     stop sums to 13. Set B covers printable ASCII. */
  var PATTERNS=("212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 "
    +"221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 "
    +"221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 "
    +"212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 "
    +"231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 "
    +"231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 "
    +"314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 "
    +"112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 "
    +"111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 "
    +"214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 "
    +"114131 311141 411131 211412 211214 211232 2331112").split(" ");
  root.innerHTML='<div class="panel">'
    +'<label class="flabel" for="bcText">Text or number to encode</label>'
    +'<input class="inp" id="bcText" type="text" value="TOOLSPY-101" maxlength="60">'
    +'<div class="cols" style="margin-top:14px">'
    +'<div><label class="flabel" for="bcSize">Bar width</label><select class="inp" id="bcSize">'
    +'<option value="2">Small</option><option value="3" selected>Medium</option><option value="4">Large</option></select></div>'
    +'<div class="checkrow" style="margin-top:18px"><label><input type="checkbox" id="bcLabel" checked> Show text label under bars</label></div></div>'
    +'<div class="bc-preview" id="bcPreview"></div>'
    +'<div class="kv" id="bcOut" style="margin-top:18px"></div>'
    +'<div class="row mt"><button class="btn primary" id="bcPng">⬇ Download PNG</button>'
    +'<button class="btn" id="bcSvg">⬇ Download SVG</button></div>'
    +'<p class="status" id="bcStatus"></p></div>';
  function encode(text){
    var values=[104]; /* Start B */
    for(var i=0;i<text.length;i++)values.push(text.charCodeAt(i)-32);
    var sum=104;
    for(var j=1;j<values.length;j++)sum+=j*values[j];
    var checksum=sum%103;
    values.push(checksum);values.push(106); /* stop */
    return{values:values,checksum:checksum};
  }
  function modules(values){
    var bits="";
    values.forEach(function(v){
      var p=PATTERNS[v];
      for(var i=0;i<p.length;i++)
        bits+=(i%2===0?"1":"0").repeat(+p[i]);
    });
    return bits;
  }
  function layout(){
    var text=$("#bcText",root).value;
    var moduleW=parseFloat($("#bcSize",root).value);
    var label=$("#bcLabel",root).checked;
    var quiet=10*moduleW,barH=110,labelH=label?34:14;
    var enc=encode(text),bits=modules(enc.values);
    var w=quiet*2+bits.length*moduleW,h=barH+labelH+16;
    return{text:text,moduleW:moduleW,label:label,quiet:quiet,barH:barH,
      enc:enc,bits:bits,w:w,h:h};
  }
  function valid(text){
    if(!text)return "Type something to encode first.";
    if(text.length>60)return "Keep it to 60 characters or fewer.";
    for(var i=0;i<text.length;i++){
      var c=text.charCodeAt(i);
      if(c<32||c>126)return "Only letters, numbers and common symbols can be encoded (no accents or emoji).";
    }
    return "";
  }
  function calc(){
    var text=$("#bcText",root).value,err=valid(text);
    if(err){
      $("#bcPreview",root).innerHTML="";$("#bcOut",root).innerHTML="";
      $("#bcPng",root).disabled=true;$("#bcSvg",root).disabled=true;
      return b4Fail(root,null,"bcStatus",err);
    }
    $("#bcPng",root).disabled=false;$("#bcSvg",root).disabled=false;
    var L=layout();
    var rects="";
    for(var i=0;i<L.bits.length;i++)
      if(L.bits[i]==="1")
        rects+='<rect x="'+(L.quiet+i*L.moduleW)+'" y="8" width="'+L.moduleW+'" height="'+L.barH+'"/>';
    $("#bcPreview",root).innerHTML='<svg viewBox="0 0 '+L.w+" "+L.h+'" width="'+Math.min(L.w,560)
      +'" role="img" aria-label="Barcode for '+esc(text)+'" style="max-width:100%;height:auto;background:#fff;border-radius:10px">'
      +'<g fill="#111">'+rects+"</g>"
      +(L.label?'<text x="'+(L.w/2)+'" y="'+(L.barH+32)+'" text-anchor="middle" font-family="monospace" font-size="19" fill="#111">'
        +esc(text)+"</text>":"")
      +"</svg>";
    $("#bcOut",root).innerHTML=b4Kv([
      ["Encoded text",text],
      ["Format","Code 128 (Set B)"],
      ["Checksum value",String(L.enc.checksum)],
      ["Image size",L.w+" × "+L.h+" px"]
    ]);
    b4Ok(root,"bcStatus","✓ Code 128 barcode ready for “"+text+"” (checksum "+L.enc.checksum+"). Download as PNG or SVG.");
  }
  $("#bcPng",root).addEventListener("click",function(){
    var L=layout(),scale=3;
    var c=document.createElement("canvas");
    c.width=L.w*scale;c.height=L.h*scale;
    var x=c.getContext("2d");
    x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
    x.fillStyle="#111";
    for(var i=0;i<L.bits.length;i++)
      if(L.bits[i]==="1")
        x.fillRect((L.quiet+i*L.moduleW)*scale,8*scale,L.moduleW*scale,L.barH*scale);
    if(L.label){
      x.font=(19*scale)+"px monospace";x.textAlign="center";
      x.fillText(L.text,c.width/2,(L.barH+32)*scale);
    }
    c.toBlob(function(b){
      if(b){downloadBlob(b,"barcode-"+L.text.replace(/[^\w\-]+/g,"-")+".png");
        b4Ok(root,"bcStatus","✓ PNG barcode downloaded ("+c.width+" × "+c.height+" px, "+fmtBytes(b.size)+").");}
      else toast("Download failed in this browser");
    },"image/png");
  });
  $("#bcSvg",root).addEventListener("click",function(){
    var L=layout(),rects="";
    for(var i=0;i<L.bits.length;i++)
      if(L.bits[i]==="1")
        rects+='<rect x="'+(L.quiet+i*L.moduleW)+'" y="8" width="'+L.moduleW+'" height="'+L.barH+'"/>';
    var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+L.w+" "+L.h
      +'" width="'+L.w+'" height="'+L.h+'"><rect width="100%" height="100%" fill="#ffffff"/>'
      +'<g fill="#111111">'+rects+"</g>"
      +(L.label?'<text x="'+(L.w/2)+'" y="'+(L.barH+32)+'" text-anchor="middle" font-family="monospace" font-size="19" fill="#111111">'
        +esc(L.text)+"</text>":"")
      +"</svg>";
    downloadBlob(new Blob([svg],{type:"image/svg+xml"}),
      "barcode-"+L.text.replace(/[^\w\-]+/g,"-")+".svg");
    b4Ok(root,"bcStatus","✓ SVG barcode downloaded — it scales cleanly for print.");
  });
  ["bcText","bcSize","bcLabel"].forEach(function(id){$("#"+id,root).addEventListener("input",calc)});
  calc();
};


/* ---------- builder: random name picker (Name Arena) ---------- */
BUILDERS["random-name-picker"]=function(root){
  var SAMPLE=["Alex","Jamie","Taylor","Jordan","Casey","Morgan","Riley","Avery","Quinn","Cameron","Skyler","Robin"];
  var COLORS=["#a3e635","#f472b6","#60a5fa","#fbbf24","#c084fc","#2dd4bf","#f87171","#38bdf8","#facc15","#e879f9","#4ade80","#fb7185"];
  var MAX_CARDS=72;
  root.innerHTML='<div class="panel"><div class="namepick-grid">'
    +'<div><label class="flabel" for="npNames">Names — one per line, or comma-separated</label>'
    +'<textarea class="inp" id="npNames" placeholder="Type or paste names here, one per line…" aria-describedby="npCount"></textarea>'
    +'<div class="namepick-summary" id="npSummary" style="display:none"></div>'
    +'<p class="namepick-count" id="npCount" aria-live="polite"></p>'
    +'<div class="row mt"><button class="btn sm" id="npSample">✨ Load sample names</button>'
    +'<button class="btn sm" id="npShuffle">🔀 Shuffle list</button>'
    +'<button class="btn sm" id="npClear">🗑 Clear list</button></div>'
    +'<div style="margin-top:14px"><label class="flabel" for="npFile">📁 Upload name list file (.txt, .csv, .tsv) — no name limit</label>'
    +'<input type="file" class="inp" id="npFile" accept=".txt,.csv,.tsv,text/plain,text/csv,text/tab-separated-values" aria-label="Upload name list file"></div>'
    +'<div class="row mt"><label for="npUploadMode" style="font-weight:700;font-size:14px">When uploading:</label>'
    +'<select class="inp" id="npUploadMode" aria-label="Upload mode" style="width:auto;min-height:42px;padding:8px 12px">'
    +'<option value="replace" selected>Replace current list</option><option value="append">Append to current list</option></select></div>'
    +'<div class="namepick-drop" id="npDrop">⬆️ Drag &amp; drop a name list file here — no name limit, the file never leaves your browser</div>'
    +'<div class="row mt"><span style="font-weight:700;font-size:14px">No file handy?</span>'
    +'<button class="btn sm" id="npSampleTxt">🧪 Try a sample .txt (10,000 names)</button>'
    +'<button class="btn sm" id="npSampleCsv">🧪 Try a sample .csv</button></div>'
    +'<div class="checkrow"><label><input type="checkbox" id="npDedupe" checked> Remove duplicates</label>'
    +'<label><input type="checkbox" id="npRemoveWinner"> Remove winner after picking</label></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="npHowMany">How many winners</label>'
    +'<input class="inp" id="npHowMany" type="number" min="1" max="1000" step="1" value="1"></div>'
    +'<div><label class="flabel" for="npSpeed">Arena speed</label>'
    +'<select class="inp" id="npSpeed"><option value="calm">🐢 Calm</option>'
    +'<option value="normal" selected>⚡ Normal</option><option value="fast">🚀 Fast</option></select></div></div>'
    +'<div class="row mt"><button class="btn" id="npRestore">↩ Restore full list</button></div>'
    +'<p class="status">🔒 Names and files stay in your browser only — nothing is sent to a server, and the list is not saved between visits. There is no name limit set by this tool; very large lists are handled here in your browser, with your device memory as the only practical ceiling.</p></div>'
    +'<div><div class="namepick-counter"><b id="npRemaining" aria-live="polite"></b><span id="npRound"></span></div>'
    +'<div class="namepick-arena-wrap" id="npStage"><div class="namepick-arena" id="npArena"></div>'
    +'<canvas class="namepick-confetti" id="npConfetti" aria-hidden="true"></canvas></div>'
    +'<div class="namepick-winner" id="npWinner" aria-live="polite"></div>'
    +'<button class="btn primary namepick-pick" id="npPick">⚔️ Start Arena Draw</button>'
    +'<div class="row mt"><button class="btn" id="npSkip" disabled style="flex:1">⏭ Skip to Winner</button></div>'
    +'<p class="status" id="npStatus" aria-live="polite"></p>'
    +'<div class="namepick-fingerprint" id="npFingerprint"></div></div></div>'
    +'<h3 style="margin:24px 0 0">🏆 Winners history</h3>'
    +'<div id="npHistory"></div>'
    +'<div class="row mt"><button class="btn sm" id="npCopyWinners" disabled>📋 Copy winners</button>'
    +'<button class="btn sm" id="npDownloadWinners" disabled>⬇ Download winners (.txt)</button>'
    +'<button class="btn sm" id="npClearHistory" disabled>Clear history</button></div></div>';
  var ta=$("#npNames",root),pool=[],original=[],history=[],drawing=false;
  var listNames=[],summaryMode=false,lastSource="";
  var pendingCode=null,codeUsed=false,codeToken=0,codeTimer=null,drawTimer=null,skipDraw=null;
  function randBelow(n){
    var limit=Math.floor(4294967296/n)*n,buf=new Uint32Array(1),v;
    do{crypto.getRandomValues(buf);v=buf[0]}while(v>=limit);
    return v%n;
  }
  function shuffled(arr){
    var a=arr.slice();
    for(var i=a.length-1;i>0;i--){var j=randBelow(i+1),t=a[i];a[i]=a[j];a[j]=t}
    return a;
  }
  function uniqueNames(list){
    var seen={},out=[];
    list.forEach(function(n){var k=n.toLowerCase();if(!seen[k]){seen[k]=1;out.push(n)}});
    return out;
  }
  function parseRaw(){
    var text=ta.value,out=[],cur="",inQ=false,i,c;
    for(i=0;i<text.length;i++){
      c=text[i];
      if(inQ){
        if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else inQ=false}
        else cur+=c;
      }else if(c==='"'&&cur.trim()===""){inQ=true;cur=""}
      else if(c===","||c==="\n"||c==="\r"){if(cur.trim())out.push(cur.trim());cur=""}
      else cur+=c;
    }
    if(cur.trim())out.push(cur.trim());
    return out;
  }
  function quoteName(n){
    return /[",\r\n]/.test(n)?'"'+n.replace(/"/g,'""')+'"':n;
  }
  function setStatus(msg,cls){
    var st=$("#npStatus",root);st.className="status"+(cls?" "+cls:"");st.textContent=msg||"";
  }
  function winnerPlaceholder(){
    $("#npWinner",root).innerHTML='<span class="np-placeholder">Last one standing wins — your winner will appear here 🏆</span>';
  }
  function reducedMotion(){
    return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  /* ----- Fairness Fingerprint ----- */
  function newDrawId(){
    var buf=new Uint8Array(4);crypto.getRandomValues(buf);
    var hex=Array.prototype.map.call(buf,function(b){return ("0"+b.toString(16)).slice(-2)}).join("").toUpperCase();
    return hex.slice(0,4)+"-"+hex.slice(4);
  }
  function sha256Hex(text){
    if(!(window.crypto&&crypto.subtle&&crypto.subtle.digest&&window.TextEncoder))return Promise.resolve(null);
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)).then(function(buf){
      return Array.prototype.map.call(new Uint8Array(buf),function(b){
        return ("0"+b.toString(16)).slice(-2)}).join("");
    }).catch(function(){return null});
  }
  function shortFp(fp){
    if(!fp)return "unavailable";
    return fp.slice(0,16).replace(/(.{4})(?=.)/g,"$1 ").toUpperCase();
  }
  function renderFingerprint(result){
    var box=$("#npFingerprint",root);
    if(!pendingCode||!pendingCode.entrants.length){
      box.innerHTML="<h3>🔏 Fairness Fingerprint</h3>"
        +"<p>Add names and a draw code will record your exact list before the draw starts — "
        +"a changed list would produce a different fingerprint.</p>";
      return;
    }
    var c=pendingCode;
    var h="<h3>🔏 Fairness Fingerprint</h3>"
      +'<div class="namepick-code">Draw ID: <b>'+esc(c.drawId)+"</b><br>"
      +(c.fingerprint
        ?"Fingerprint (SHA-256): <b>"+esc(shortFp(c.fingerprint))+"</b><br><span style=\"color:var(--muted)\">"+esc(c.fingerprint)+"</span>"
        :"Fingerprint: <b>unavailable in this browser</b> — secure hashing (Web Crypto) is not available here, so no hash is shown rather than a fake one. The draw ID above still identifies this draw.")
      +"<br>Entrants recorded: <b>"+c.entrants.length.toLocaleString("en-US")+"</b></div>";
    if(result){
      h+="<p>✅ Draw complete — same fingerprint, list unchanged. Winner"+(result.winners.length===1?"":"s")
        +": <b>"+esc(result.winners.join(", "))+"</b> · "+esc(result.timeText)+"</p>"
        +'<div class="row mt"><button class="btn sm" id="npCopySummary">📋 Copy result summary</button></div>';
    }else{
      h+="<p>Your exact entrant list is recorded at this fingerprint before the draw starts. If the list were changed afterwards, its fingerprint would not match this code. "
        +"After the draw, the same code is shown with the winner(s).</p>"
        +'<div class="row mt"><button class="btn sm" id="npCopySummary">📋 Copy draw code</button></div>';
    }
    box.innerHTML=h;
    var btn=$("#npCopySummary",root);
    if(btn)btn.addEventListener("click",function(){
      copyText(summaryText(result),result?"Result summary copied ✓":"Draw code copied ✓");
    });
  }
  function summaryText(result){
    var c=pendingCode;if(!c)return "";
    var lines=["ToolSpy Random Name Picker — "+(result?"Draw Result":"Draw Code (list recorded before the draw)"),
      "Draw ID: "+c.drawId,
      c.fingerprint?"Fairness Fingerprint (SHA-256): "+c.fingerprint
                   :"Fairness Fingerprint: unavailable in this browser (no hash shown)",
      "Entrants: "+c.entrants.length];
    if(result){
      lines.push("Winner"+(result.winners.length===1?"":"s")+": "+result.winners.join(", "));
      lines.push("Date/time: "+result.timeText);
    }
    lines.push("Entrant list: "+c.entrants.join(", "));
    return lines.join("\n");
  }
  function generateCode(entrants){
    var token=++codeToken;
    var drawId=newDrawId();
    var payload="ToolSpy Random Name Picker\nDraw ID: "+drawId+"\nEntrants ("+entrants.length+"):\n"+entrants.join("\n");
    return sha256Hex(payload).then(function(fp){
      if(token!==codeToken)return pendingCode;
      pendingCode={drawId:drawId,fingerprint:fp,entrants:entrants.slice()};
      codeUsed=false;
      renderFingerprint(null);
      return pendingCode;
    });
  }
  function scheduleCode(){
    clearTimeout(codeTimer);
    var entrants=uniqueNames(pool);
    if(!entrants.length){pendingCode=null;codeUsed=false;renderFingerprint(null);return}
    codeTimer=setTimeout(function(){generateCode(entrants)},220);
  }
  /* ----- Arena rendering ----- */
  function renderArena(display,eliminatedSet,winnerSet,remaining,roundText){
    $("#npRemaining",root).textContent=remaining.toLocaleString("en-US")+" name"+(remaining===1?"":"s")+" remaining";
    $("#npRound",root).textContent=roundText||"";
    var arena=$("#npArena",root);
    if(!display.length){
      arena.innerHTML='<div class="namepick-arena-empty">🏟️ The arena is empty.<br>Add names or load the sample list, then start the draw.</div>';
      return;
    }
    var visibleRemaining=0;
    var cards=display.map(function(name,i){
      var key=name.toLowerCase();
      var out=eliminatedSet&&eliminatedSet[key];
      var win=winnerSet&&winnerSet[key];
      if(!out)visibleRemaining++;
      var col=COLORS[i%COLORS.length];
      return '<span class="namepick-card'+(out?" out":"")+(win?" winner":"")+'" style="border-color:'+col
        +";box-shadow:0 0 12px "+col+"55"+'"><i style="background:'+col+'"></i>'+esc(name)+(win?" 🏆":"")+"</span>";
    }).join("");
    var hidden=remaining-visibleRemaining;
    if(hidden>0)cards+='<span class="namepick-more">+ '+hidden+" more name"+(hidden===1?"":"s")+" in the arena</span>";
    arena.innerHTML='<div class="namepick-cards">'+cards+"</div>";
  }
  function idleArena(){
    var entrants=uniqueNames(pool);
    renderArena(entrants.slice(0,MAX_CARDS),null,null,entrants.length,
      entrants.length?"Ready — last one standing wins":"");
  }
  function updateUI(){
    var raw=listNames,dedupe=$("#npDedupe",root).checked;
    var removed=original.length-pool.length;
    var countEl=$("#npCount",root);
    if(!original.length){
      countEl.innerHTML='0 names <span>— add names above, or load the sample list.</span>';
    }else{
      var txt=original.length.toLocaleString("en-US")+" name"+(original.length===1?"":"s")+" in list · "+pool.length.toLocaleString("en-US")+" remaining to pick from";
      if(removed>0)txt+=" · "+removed+" winner"+(removed===1?"":"s")+" removed";
      if(dedupe&&raw.length>original.length)txt+=" · "+(raw.length-original.length)+" duplicate"+(raw.length-original.length===1?"":"s")+" ignored";
      countEl.textContent=txt;
    }
    var howMany=Math.floor(parseFloat($("#npHowMany",root).value));
    $("#npPick",root).textContent="⚔️ Start Arena Draw"+(howMany>1?" — Pick "+howMany+" Winners":"");
    $("#npRestore",root).disabled=drawing||!(original.length&&pool.length<original.length);
    $("#npShuffle",root).disabled=drawing||pool.length<2;
    var hist=$("#npHistory",root);
    if(!history.length){
      hist.innerHTML='<p class="status">No winners yet — run an arena draw and the winner will be listed here.</p>';
    }else{
      hist.innerHTML='<ol class="namepick-history">'+history.map(function(h,i){
        return "<li><small>Draw "+(i+1)+" · "+esc(h.drawId)
          +(h.fingerprint?" · 🔏 "+esc(shortFp(h.fingerprint)):"")+"</small>"+esc(h.winners.join(", "))+"</li>";
      }).join("")+"</ol>";
    }
    var hasWinners=history.length>0;
    $("#npCopyWinners",root).disabled=!hasWinners;
    $("#npDownloadWinners",root).disabled=!hasWinners;
    $("#npClearHistory",root).disabled=!hasWinners;
  }
  function refreshFromList(){
    original=$("#npDedupe",root).checked?uniqueNames(listNames):listNames.slice();
    pool=original.slice();
    updateUI();idleArena();scheduleCode();
  }
  function syncFromText(){
    listNames=parseRaw();
    refreshFromList();
    if(listNames.length>2000)updateTextareaFromList(false);
  }
  function updateTextareaFromList(forceText){
    var totalChars=0;
    for(var i=0;i<listNames.length;i++)totalChars+=listNames[i].length+1;
    summaryMode=!forceText&&(listNames.length>2000||totalChars>120000);
    var sum=$("#npSummary",root);
    if(summaryMode){
      ta.style.display="none";sum.style.display="block";
      sum.innerHTML="<b>📋 "+listNames.length.toLocaleString("en-US")+" names loaded</b>"
        +(lastSource?"<p>From file: "+esc(lastSource)+"</p>":"")
        +"<p>This list is shown as a summary instead of thousands of text lines, so the page stays fast. "
        +"The arena, fingerprint, winners and downloads all use the full list.</p>"
        +'<button class="btn sm" id="npEditText">✏️ Edit as text anyway</button>';
      $("#npEditText",root).addEventListener("click",function(){
        updateTextareaFromList(true);ta.focus();
        setStatus("Showing the full list as text — very large lists can be slow to edit on some devices.");
      });
    }else{
      sum.style.display="none";ta.style.display="block";
      ta.value=listNames.map(quoteName).join("\n");
    }
  }
  /* ----- file upload: .txt / .csv / .tsv, no tool-imposed limit ----- */
  function yieldNow(){return new Promise(function(r){setTimeout(r,0)})}
  function parseFileNames(text,ext,onProgress){
    var delim=ext==="csv"?",":ext==="tsv"?"\t":null;
    var headers={name:1,names:1,participant:1,participants:1,entry:1,entries:1,username:1,"user name":1,"full name":1};
    var names=[],i=0,len=text.length,firstRow=true;
    if(text.charCodeAt(0)===0xFEFF)i=1;
    function skipBlankLines(){
      while(i<len&&(text[i]==="\n"||text[i]==="\r"))i++;
    }
    function parseRow(){
      var field="",c;
      if(delim===null){
        while(i<len&&text[i]!=="\n"&&text[i]!=="\r"){field+=text[i];i++}
        return field.trim();
      }
      while(i<len&&(text[i]===" "||text[i]==="\t")&&text[i]!==delim)i++;
      if(text[i]==='"'){
        i++;
        while(i<len){
          c=text[i];
          if(c==='"'){if(text[i+1]==='"'){field+='"';i+=2}else{i++;break}}
          else{field+=c;i++}
        }
      }else{
        while(i<len&&text[i]!==delim&&text[i]!=="\n"&&text[i]!=="\r"){field+=text[i];i++}
      }
      var inQ=false;
      while(i<len){
        c=text[i];
        if(c==='"')inQ=!inQ;
        else if(!inQ&&(c==="\n"||c==="\r"))break;
        i++;
      }
      return field.trim();
    }
    function step(){
      var chunkEnd=Math.min(len,i+400000);
      while(i<len&&i<chunkEnd){
        skipBlankLines();
        if(i>=len)break;
        var name=parseRow();
        if(!name)continue;
        if(firstRow&&delim!==null&&headers[name.toLowerCase()]){firstRow=false;continue}
        firstRow=false;
        names.push(name);
      }
      if(onProgress)onProgress(names.length);
      if(i<len)return yieldNow().then(step);
      return names;
    }
    return Promise.resolve().then(step);
  }
  function readFileText(file){
    if(file.text)return file.text();
    return new Promise(function(res,rej){
      var r=new FileReader();
      r.onload=function(){res(String(r.result||""))};
      r.onerror=function(){rej(new Error("read failed"))};
      r.readAsText(file);
    });
  }
  function handleFile(file){
    if(!file||drawing)return;
    var ext=(file.name.split(".").pop()||"").toLowerCase();
    if(ext!==file.name.toLowerCase()&&["txt","csv","tsv"].indexOf(ext)===-1)
      return setStatus("“"+file.name+"” is not a supported name list. Upload a .txt, .csv or .tsv file — your current list is unchanged.","err");
    if(["txt","csv","tsv"].indexOf(ext)===-1){
      if(file.type&&file.type.indexOf("text/")===0)ext="txt";
      else return setStatus("“"+file.name+"” is not a supported name list. Upload a .txt, .csv or .tsv file — your current list is unchanged.","err");
    }
    var mode=$("#npUploadMode",root).value;
    setStatus("Reading "+file.name+"…");
    readFileText(file).then(function(text){
      if(!text.trim())
        return setStatus("“"+file.name+"” is empty — no names were imported. Your current list is unchanged.","err");
      return parseFileNames(text,ext,function(n){
        if(n>=20000)setStatus("Parsing "+file.name+"… "+n.toLocaleString("en-US")+" names so far");
      }).then(function(imported){
        if(!imported.length)
          return setStatus("No names were found in “"+file.name+"” — nothing was imported. Your current list is unchanged.","err");
        var seen={},dup=0;
        if(mode==="append")listNames.forEach(function(n){seen[n.toLowerCase()]=1});
        imported.forEach(function(n){
          var k=n.toLowerCase();
          if(seen[k])dup++;else seen[k]=1;
        });
        listNames=mode==="append"?listNames.concat(imported):imported.slice();
        lastSource=file.name;
        refreshFromList();
        updateTextareaFromList(false);
        winnerPlaceholder();
        setStatus("✓ Imported "+imported.length.toLocaleString("en-US")+" name"+(imported.length===1?"":"s")
          +" from "+file.name+" ("+(mode==="append"?"appended":"replaced the list")+") · "
          +dup.toLocaleString("en-US")+" duplicate"+(dup===1?"":"s")+" found · "
          +original.length.toLocaleString("en-US")+" names in the list now.","ok");
      });
    }).catch(function(){
      setStatus("“"+file.name+"” could not be read — nothing was imported. Your current list is unchanged.","err");
    });
  }
  function confetti(){
    if(reducedMotion())return;
    var stage=$("#npStage",root),cv=$("#npConfetti",root);
    var w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    cv.width=w;cv.height=h;
    var ctx=cv.getContext("2d"),parts=[],start=null;
    for(var i=0;i<110;i++){
      parts.push({x:w/2+(Math.random()-0.5)*w*0.5,y:h*0.35,vx:(Math.random()-0.5)*7,
        vy:-(3+Math.random()*6),s:5+Math.random()*6,r:Math.random()*Math.PI,
        vr:(Math.random()-0.5)*0.3,c:COLORS[i%COLORS.length]});
    }
    function frame(ts){
      if(!start)start=ts;
      var t=(ts-start)/1500;
      ctx.clearRect(0,0,w,h);
      if(t>=1||!document.body.contains(cv))return;
      parts.forEach(function(pt){
        pt.x+=pt.vx;pt.y+=pt.vy;pt.vy+=0.22;pt.r+=pt.vr;
        ctx.save();ctx.translate(pt.x,pt.y);ctx.rotate(pt.r);
        ctx.globalAlpha=Math.max(0,1-t);ctx.fillStyle=pt.c;
        ctx.fillRect(-pt.s/2,-pt.s/2,pt.s,pt.s*0.62);ctx.restore();
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function setControlsEnabled(on){
    ["npPick","npSample","npShuffle","npClear","npRestore","npNames","npDedupe","npRemoveWinner","npHowMany","npFile","npUploadMode"]
      .forEach(function(id){$("#"+id,root).disabled=!on});
    $("#npSkip",root).disabled=on;
    if(on)updateUI();
  }
  function pick(){
    if(drawing)return;
    var candidates=uniqueNames(pool);
    var howMany=Math.floor(parseFloat($("#npHowMany",root).value));
    if(!original.length)return setStatus("Add at least one name first — type names above or tap “Load sample names”.","err");
    if(!pool.length)return setStatus("All names have been removed after picking. Tap “Restore full list” to put everyone back.","err");
    if(!(howMany>=1))return setStatus("Choose how many winners to pick — at least 1.","err");
    if(howMany>candidates.length)
      return setStatus("You asked for "+howMany+" winners, but only "+candidates.length+" different name"+(candidates.length===1?" is":"s are")+" left to pick from. Add more names or pick fewer winners.","err");
    drawing=true;
    setControlsEnabled(false);
    setStatus("🔏 Recording the list at its Fairness Fingerprint…");
    var codeReady=(pendingCode&&!codeUsed&&pendingCode.entrants.join("\n")===candidates.join("\n"))
      ?Promise.resolve(pendingCode):generateCode(candidates);
    codeReady.then(function(code){
      if(!document.body.contains(root)){drawing=false;return}
      codeUsed=true;
      runArena(candidates,howMany,code);
    });
  }
  function runArena(candidates,howMany,code){
    /* Secret elimination order: crypto shuffle — every entrant is equally
       likely to be among the last standing. Winners = tail of the order. */
    var order=shuffled(candidates);
    var winners=order.slice(order.length-howMany);
    var elimSeq=order.slice(0,order.length-howMany);
    var winnerSet={};winners.forEach(function(w){winnerSet[w.toLowerCase()]=1});
    var display=candidates.slice(0,MAX_CARDS);
    winners.forEach(function(w){
      if(display.indexOf(w)===-1){if(display.length>=MAX_CARDS)display.pop();display.push(w)}
    });
    var eliminatedSet={},elimIdx=0,remaining=candidates.length,round=0;
    $("#npWinner",root).innerHTML='<span class="np-placeholder">⚔️ The arena is live — names are being knocked out…</span>';
    setStatus("🔏 List recorded · Draw "+code.drawId+" · "+candidates.length.toLocaleString("en-US")+" entrants. Last one standing wins!");
    renderArena(display,eliminatedSet,null,remaining,"Round 1 · "+remaining+" in the arena");
    function finish(){
      clearTimeout(drawTimer);skipDraw=null;
      elimSeq.forEach(function(n){eliminatedSet[n.toLowerCase()]=1});
      remaining=howMany;
      renderArena(display,eliminatedSet,winnerSet,remaining,"🏆 Final — "+howMany+" standing");
      var now=new Date();
      var result={winners:winners.slice(),drawId:code.drawId,fingerprint:code.fingerprint,
        entrants:code.entrants.slice(),timeText:now.toLocaleString()};
      history.push(result);
      if($("#npRemoveWinner",root).checked){
        pool=pool.filter(function(n){return !winnerSet[n.toLowerCase()]});
      }
      $("#npWinner",root).innerHTML='<div><div class="np-label">🏆 Last one standing — '+(winners.length===1?"Winner":"Winners")+'</div>'
        +'<div class="np-names">'+winners.map(esc).join("<br>")+"</div></div>";
      drawing=false;
      setControlsEnabled(true);
      renderFingerprint(result);
      if(!pool.length&&$("#npRemoveWinner",root).checked)
        setStatus("✓ Arena complete — "+winners.join(", ")+" win"+(winners.length===1?"s":"")+". That was the last of the list — restore the full list to draw again.","ok");
      else
        setStatus("✓ Arena complete — "+winners.join(", ")+" win"+(winners.length===1?"s":"")+" from "+candidates.length.toLocaleString("en-US")+" entrants"
          +($("#npRemoveWinner",root).checked?" — winner removed, "+pool.length+" remaining.":"."),"ok");
      confetti();
    }
    skipDraw=finish;
    if(reducedMotion()||elimSeq.length===0){finish();return}
    function tick(){
      if(!document.body.contains(root)){drawing=false;return}
      var batch;
      if(remaining>120)batch=Math.ceil(remaining*0.3);
      else if(remaining>60)batch=Math.ceil(remaining*0.25);
      else if(remaining>30)batch=Math.ceil(remaining*0.2);
      else if(remaining>15)batch=Math.ceil(remaining*0.15);
      else if(remaining>8)batch=2;
      else batch=1;
      batch=Math.min(batch,remaining-howMany);
      for(var i=0;i<batch;i++){eliminatedSet[elimSeq[elimIdx].toLowerCase()]=1;elimIdx++}
      remaining-=batch;round++;
      renderArena(display,eliminatedSet,remaining===howMany?winnerSet:null,remaining,
        remaining===howMany?"🏆 Final — "+howMany+" standing":"Round "+(round+1)+" · "+remaining+" still standing");
      if(remaining<=howMany){finish();return}
      var speed=$("#npSpeed",root).value;
      var base=speed==="calm"?760:speed==="fast"?170:400;
      var delay=remaining<=8?base*1.5:base;
      drawTimer=setTimeout(tick,delay);
    }
    var speed0=$("#npSpeed",root).value;
    drawTimer=setTimeout(tick,speed0==="calm"?760:speed0==="fast"?170:400);
  }
  function parseRawChunked(text){
    var out=[],cur="",inQ=false,i=0;
    function step(){
      var end=Math.min(text.length,i+120000),c;
      for(;i<end;i++){
        c=text[i];
        if(inQ){
          if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else inQ=false}
          else cur+=c;
        }else if(c==='"'&&cur.trim()===""){inQ=true;cur=""}
        else if(c===","||c==="\n"||c==="\r"){if(cur.trim())out.push(cur.trim());cur=""}
        else cur+=c;
      }
      if(i<text.length)return yieldNow().then(step);
      if(cur.trim())out.push(cur.trim());
      return out;
    }
    return Promise.resolve().then(step);
  }
  ta.addEventListener("paste",function(e){
    var text=e.clipboardData&&e.clipboardData.getData("text");
    if(!text||text.length<=20000)return;
    e.preventDefault();
    var replaceAll=ta.selectionStart===0&&ta.selectionEnd===ta.value.length;
    var combined=(!replaceAll&&ta.value.trim())?ta.value+"\n"+text:text;
    setStatus("Adding pasted names…");
    parseRawChunked(combined).then(function(names){
      listNames=names;lastSource="";
      refreshFromList();
      updateTextareaFromList(false);
      winnerPlaceholder();
      setStatus("✓ Pasted "+names.length.toLocaleString("en-US")+" names — "
        +original.length.toLocaleString("en-US")+" in the list now.","ok");
    });
  });
  var inputTimer=null;
  ta.addEventListener("input",function(){
    var hadRemoved=pool.length<original.length;
    clearTimeout(inputTimer);
    inputTimer=setTimeout(function(){
      syncFromText();
      if(hadRemoved)setStatus("List updated — everyone in the box is back in the arena.");
    },180);
  });
  $("#npDedupe",root).addEventListener("change",function(){
    refreshFromList();
    setStatus(this.checked?"Duplicates removed — each different name enters the arena once."
      :"Duplicates kept in the list — each different name still enters the arena once, so winners stay unique.");
  });
  $("#npHowMany",root).addEventListener("input",function(){updateUI()});
  $("#npSample",root).addEventListener("click",function(){
    listNames=SAMPLE.slice();lastSource="";refreshFromList();updateTextareaFromList(false);winnerPlaceholder();
    setStatus("✓ Sample list loaded — "+original.length+" names in the arena. Start the draw when ready.","ok");
  });
  $("#npClear",root).addEventListener("click",function(){
    listNames=[];lastSource="";refreshFromList();updateTextareaFromList(false);winnerPlaceholder();
    setStatus("List cleared. Add names or load the sample list.");
  });
  $("#npShuffle",root).addEventListener("click",function(){
    if(pool.length<2)return setStatus("Add at least 2 names to shuffle the list.","err");
    pool=shuffled(pool);
    if(pool.length===original.length){original=pool.slice();listNames=pool.slice();updateTextareaFromList(summaryMode?false:true)}
    updateUI();idleArena();scheduleCode();
    setStatus("✓ List shuffled — same "+pool.length+" names, new order. A fresh fingerprint records the new order.","ok");
  });
  $("#npRestore",root).addEventListener("click",function(){
    pool=original.slice();winnerPlaceholder();updateUI();idleArena();scheduleCode();
    setStatus("✓ Full list restored — all "+original.length+" names are back in the arena.","ok");
  });
  $("#npPick",root).addEventListener("click",pick);
  $("#npSkip",root).addEventListener("click",function(){if(skipDraw)skipDraw()});
  $("#npCopyWinners",root).addEventListener("click",function(){
    if(!history.length)return;
    copyText(history.map(function(h){return h.winners.join("\n")}).join("\n"),"Winners copied ✓");
  });
  $("#npDownloadWinners",root).addEventListener("click",function(){
    if(!history.length)return;
    var txt=history.map(function(h,i){
      return "ToolSpy Random Name Picker — Draw "+(i+1)+" Result\n"
        +"Draw ID: "+h.drawId+"\n"
        +(h.fingerprint?"Fairness Fingerprint (SHA-256): "+h.fingerprint+"\n"
                        :"Fairness Fingerprint: unavailable in this browser (no hash shown)\n")
        +"Entrants: "+h.entrants.length+"\n"
        +"Winner"+(h.winners.length===1?"":"s")+": "+h.winners.join(", ")+"\n"
        +"Date/time: "+h.timeText+"\n"
        +"Entrant list: "+h.entrants.join(", ");
    }).join("\n\n")+"\n";
    downloadText(txt,"winners.txt");
  });
  $("#npClearHistory",root).addEventListener("click",function(){
    history=[];updateUI();setStatus("Winners history cleared.");
  });
  $("#npSampleTxt",root).addEventListener("click",function(){
    var lines=[];
    for(var i=1;i<=10000;i++)lines.push("Entrant "+("0000"+i).slice(-5));
    handleFile(new File([lines.join("\n")+"\n"],"sample-names-10000.txt",{type:"text/plain"}));
  });
  $("#npSampleCsv",root).addEventListener("click",function(){
    handleFile(new File(['name,email\n"Smith, John",john@example.com\n"Doe, Jane",jane@example.com\nPlain Pete,pete@example.com\n"Smith, John",dup@example.com\n'],
      "sample-people.csv",{type:"text/csv"}));
  });
  $("#npFile",root).addEventListener("change",function(){
    if(this.files&&this.files[0])handleFile(this.files[0]);
    this.value="";
  });
  ["dragover","dragenter"].forEach(function(ev){
    root.addEventListener(ev,function(e){
      if(e.dataTransfer&&e.dataTransfer.types&&Array.prototype.indexOf.call(e.dataTransfer.types,"Files")>-1){
        e.preventDefault();$("#npDrop",root).classList.add("over");
      }
    });
  });
  ["dragleave","drop"].forEach(function(ev){
    root.addEventListener(ev,function(e){
      e.preventDefault();$("#npDrop",root).classList.remove("over");
      if(ev==="drop"&&e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])
        handleFile(e.dataTransfer.files[0]);
    });
  });
  listNames=SAMPLE.slice(0,8);
  refreshFromList();
  updateTextareaFromList(false);
  winnerPlaceholder();
};

/* ---------- builders batch 5: PDF tools ----------
   pdf-lib (edit) + pdf.js (render/extract) are bundled in assets/ and
   lazy-loaded only when a PDF tool runs — no CDN. Loading goes through
   loadScript/assetCandidates, the same multi-candidate resolver that
   fixed OCR in the opaque-origin preview frame. pdf.js runs workerless:
   its worker bundle is loaded as a classic script first, which defines
   the main-thread message handler pdf.js falls back to, so no Web
   Worker is ever constructed from origin 'null'. */
function pdfxLoadLib(){
  return loadScript("assets/pdf-lib.min.js").then(function(){
    if(!window.PDFLib)throw new Error("PDF editor library did not load. Check your connection and try again.");
    return window.PDFLib;
  });
}
function pdfxLoadJs(){
  return loadScript("assets/pdf.min.js")
    .then(function(){return loadScript("assets/pdf.worker.min.js")})
    .then(function(){
      if(!window.pdfjsLib)throw new Error("PDF reader library did not load. Check your connection and try again.");
      try{window.pdfjsLib.GlobalWorkerOptions.workerSrc=assetCandidates("assets/pdf.worker.min.js")[0]}catch(e){}
      return window.pdfjsLib;
    });
}
function pdfxBase(name){
  return (String(name||"document").replace(/\.pdf$/i,"").replace(/[^\w\- ]+/g,"-").trim()||"document");
}
function pdfxStatus(root,msg,cls){
  var st=$("#pxStatus",root);if(!st)return;
  st.className="status"+(cls?" "+cls:"");st.textContent=msg||"";
}
function pdfxErrText(e){
  var m=(e&&e.message)||String(e||"");
  if(m==="not-pdf")return "✗ That file is not a PDF. Please choose a .pdf file.";
  if(m==="too-big")return "✗ That PDF is over 100 MB — too large to process safely in a browser tab. Try a smaller file, or split it first in a desktop app.";
  if(/encrypt/i.test(m))return "✗ This PDF is password-protected (encrypted) and cannot be processed here. Remove the password in the app that created it, then try again.";
  if(/library did not load|Could not load library/i.test(m))return "✗ "+m;
  return "✗ This PDF could not be read — it may be corrupt or use a structure this tool cannot handle. Try another file.";
}
/* Parse "1-3, 5, 8-10" into 0-based page indices, in typed order.
   Throws Error with a user-ready message. */
function pdfxParseRanges(str,total,opts){
  opts=opts||{};
  var s=String(str||"").trim();
  if(!s){
    if(opts.allowEmpty)return null;
    throw new Error("Type at least one page, like 1-3, 5.");
  }
  var out=[],seen={};
  var parts=s.split(",");
  for(var i=0;i<parts.length;i++){
    var p=parts[i].trim();
    if(!p)continue;
    var m=p.match(/^(\d+)\s*(?:[-–—]\s*(\d+))?$/);
    if(!m)throw new Error("“"+p+"” is not a valid page or range. Use pages like 1-3, 5.");
    var a=parseInt(m[1],10),b=m[2]?parseInt(m[2],10):a;
    if(a<1||b<1||a>total||b>total)
      throw new Error("Page "+(a>total||a<1?a:b)+" does not exist — this PDF has "+total+" page"+(total===1?"":"s")+".");
    if(b<a)throw new Error("Range “"+p+"” goes backwards. Write it as "+b+"-"+a+".");
    for(var n=a;n<=b;n++){
      if(opts.unique&&seen[n])continue;
      seen[n]=1;out.push(n-1);
    }
  }
  if(!out.length)throw new Error("Type at least one page, like 1-3, 5.");
  return out;
}
/* Store-only ZIP writer (no compression library needed): local headers,
   central directory, CRC-32. Files here are already-compressed PDFs/JPGs. */
var pdfxCrcTable=null;
function pdfxCrc32(bytes){
  if(!pdfxCrcTable){
    pdfxCrcTable=[];
    for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);pdfxCrcTable[n]=c>>>0}
  }
  var crc=0xFFFFFFFF;
  for(var i=0;i<bytes.length;i++)crc=pdfxCrcTable[(crc^bytes[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function pdfxZip(files){ /* [{name,bytes:Uint8Array}] -> Blob */
  var chunks=[],central=[],offset=0;
  function u16(v){return new Uint8Array([v&255,(v>>8)&255])}
  function u32(v){return new Uint8Array([v&255,(v>>8)&255,(v>>16)&255,(v>>24)&255])}
  function push(b){chunks.push(b);offset+=b.length}
  var enc=new TextEncoder();
  files.forEach(function(f){
    var nameBytes=enc.encode(f.name),crc=pdfxCrc32(f.bytes),size=f.bytes.length,start=offset;
    push(u32(0x04034b50));push(u16(20));push(u16(0x0800));push(u16(0));
    push(u16(0));push(u16(0x21)); /* time 0, date 1980-01-01 */
    push(u32(crc));push(u32(size));push(u32(size));
    push(u16(nameBytes.length));push(u16(0));
    push(nameBytes);push(f.bytes);
    var cen=[];
    function cpush(b){cen.push(b)}
    cpush(u32(0x02014b50));cpush(u16(20));cpush(u16(20));cpush(u16(0x0800));cpush(u16(0));
    cpush(u16(0));cpush(u16(0x21));cpush(u32(crc));cpush(u32(size));cpush(u32(size));
    cpush(u16(nameBytes.length));cpush(u16(0));cpush(u16(0));cpush(u16(0));cpush(u16(0));
    cpush(u32(0));cpush(u32(start));cpush(nameBytes);
    central.push(cen);
  });
  var centralStart=offset;
  central.forEach(function(cen){cen.forEach(push)});
  var centralSize=offset-centralStart;
  push(u32(0x06054b50));push(u16(0));push(u16(0));
  push(u16(files.length));push(u16(files.length));
  push(u32(centralSize));push(u32(centralStart));push(u16(0));
  return new Blob(chunks,{type:"application/zip"});
}
function pdfxSamplePdf(){
  return pdfxLoadLib().then(function(PDFLib){
    return PDFLib.PDFDocument.create().then(function(doc){
      return doc.embedFont(PDFLib.StandardFonts.HelveticaBold).then(function(bold){
        return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
          var hues=[[0.42,0.64,0.05],[0.86,0.15,0.15],[0.02,0.45,0.75],[0.85,0.47,0.02],[0.49,0.23,0.93]];
          for(var i=0;i<5;i++){
            var page=doc.addPage([595.28,841.89]);
            var c=hues[i];
            page.drawRectangle({x:0,y:841.89-110,width:595.28,height:110,
              color:PDFLib.rgb(c[0],c[1],c[2])});
            page.drawText("Sample Page "+(i+1),{x:48,y:841.89-72,size:34,font:bold,
              color:PDFLib.rgb(1,1,1)});
            page.drawText("ToolSpy sample document — page "+(i+1)+" of 5.",
              {x:48,y:660,size:15,font:font,color:PDFLib.rgb(0.1,0.15,0.12)});
            page.drawText("This page exists so you can test every PDF tool instantly.",
              {x:48,y:628,size:12.5,font:font,color:PDFLib.rgb(0.35,0.4,0.37)});
            page.drawText("Known text for checking: alpha bravo charlie "+(i+1)+".",
              {x:48,y:596,size:12.5,font:font,color:PDFLib.rgb(0.35,0.4,0.37)});
            page.drawRectangle({x:48,y:480,width:180,height:90,
              color:PDFLib.rgb(c[0],c[1],c[2]),opacity:0.25});
            page.drawText("ToolSpy sample · "+(i+1)+" / 5",
              {x:48,y:40,size:11,font:font,color:PDFLib.rgb(0.5,0.55,0.52)});
          }
          return doc.save();
        });
      });
    }).then(function(bytes){
      return {name:"toolspy-sample-5-pages.pdf",
        blob:new Blob([bytes],{type:"application/pdf"})};
    });
  });
}
function pdfxSamplePhotoPdf(){
  /* Photo-heavy sample for Compress: 3 pages, each a large noisy JPEG. */
  function noiseJpeg(seed){
    var c=document.createElement("canvas");c.width=1600;c.height=1200;
    var x=c.getContext("2d");
    var img=x.createImageData(c.width,c.height),d=img.data,s=seed;
    function rnd(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}
    for(var i=0;i<d.length;i+=4){
      var px=(i/4)%c.width,py=Math.floor(i/4/c.width);
      d[i]=Math.floor(120+100*Math.sin(px/90+seed)+40*(rnd()-0.5));
      d[i+1]=Math.floor(110+90*Math.cos(py/80)+40*(rnd()-0.5));
      d[i+2]=Math.floor(90+110*Math.sin((px+py)/140)+40*(rnd()-0.5));
      d[i+3]=255;
    }
    x.putImageData(img,0,0);
    x.fillStyle="rgba(255,255,255,.85)";x.font="bold 64px sans-serif";
    x.fillText("Sample photo page "+seed,60,110);
    return new Promise(function(res){
      c.toBlob(function(b){b.arrayBuffer().then(function(buf){res(new Uint8Array(buf))})},
        "image/jpeg",0.94);
    });
  }
  return pdfxLoadLib().then(function(PDFLib){
    return PDFLib.PDFDocument.create().then(function(doc){
      return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
        var chain=Promise.resolve();
        [1,2,3].forEach(function(n){
          chain=chain.then(function(){
            return noiseJpeg(n).then(function(jpg){
              return doc.embedJpg(jpg).then(function(im){
                var page=doc.addPage([595.28,841.89]);
                page.drawImage(im,{x:36,y:200,width:523,height:392});
                page.drawText("ToolSpy compress sample — photo page "+n+" of 3.",
                  {x:48,y:150,size:14,font:font,color:PDFLib.rgb(0.1,0.15,0.12)});
              });
            });
          });
        });
        return chain.then(function(){return doc.save()});
      });
    }).then(function(bytes){
      return {name:"toolspy-sample-photos.pdf",
        blob:new Blob([bytes],{type:"application/pdf"})};
    });
  });
}
/* Shared shell: dropzone + sample + clear + status + controls slot.
   opts: {controls, sampleLabel, makeSample, onReady(state), onClear()}
   state: {name, bytes, size, pageCount} */
function pdfxShell(root,opts){
  root.innerHTML='<div class="panel"><h3>1 · Add your PDF</h3>'
    +'<div class="drop" id="pxDrop" role="button" tabindex="0" aria-label="Add a PDF file">'
    +'<strong>📁 Tap to choose a PDF</strong>'
    +'<span>or drag &amp; drop here · processed privately on your device — nothing is uploaded</span></div>'
    +'<input type="file" id="pxFile" accept="application/pdf,.pdf" hidden>'
    +'<div class="row mt"><button class="btn" id="pxSample">▶ '+(opts.sampleLabel||"Try sample PDF")+'</button>'
    +'<button class="btn" id="pxClear" disabled>Clear</button>'
    +'<span class="status" style="margin:0" id="pxCount">No PDF yet</span></div></div>'
    +'<div class="panel"><h3>2 · '+(opts.step2||"Options & download")+'</h3>'
    +(opts.controls||"")
    +'<p class="status" id="pxStatus" aria-live="polite">'+(opts.hint||"Add a PDF above to begin.")+'</p></div>';
  var state=null;
  function setNeed(on){
    $$("[data-px-need]",root).forEach(function(b){b.disabled=!on});
  }
  function loadBytes(name,blob){
    pdfxStatus(root,"Reading PDF…");
    return blob.arrayBuffer().then(function(buf){
      var bytes=new Uint8Array(buf);
      if(bytes.length>100*1024*1024)throw new Error("too-big");
      var head="";
      for(var i=0;i<Math.min(1024,bytes.length);i++)head+=String.fromCharCode(bytes[i]);
      if(head.indexOf("%PDF-")===-1)throw new Error("not-pdf");
      return pdfxLoadLib().then(function(PDFLib){
        return PDFLib.PDFDocument.load(bytes.slice()).then(function(doc){
          state={name:name,bytes:bytes,size:bytes.length,pageCount:doc.getPageCount()};
          $("#pxCount",root).textContent=name+" · "+state.pageCount
            +" page"+(state.pageCount===1?"":"s")+" · "+fmtBytes(state.size);
          $("#pxClear",root).disabled=false;
          setNeed(true);
          pdfxStatus(root,"✓ PDF ready: "+state.pageCount+" page"
            +(state.pageCount===1?"":"s")+" ("+fmtBytes(state.size)
            +"). Nothing was uploaded.","ok");
          if(opts.onReady)opts.onReady(state);
          return state;
        });
      });
    }).catch(function(e){
      state=null;setNeed(false);
      $("#pxCount",root).textContent="No PDF yet";
      pdfxStatus(root,pdfxErrText(e),"err");
      return null;
    });
  }
  var dz=$("#pxDrop",root),fi=$("#pxFile",root);
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){
    if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){
    if(fi.files[0])loadBytes(fi.files[0].name,fi.files[0]);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){
    dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){
    dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){
    var f=e.dataTransfer.files&&e.dataTransfer.files[0];
    if(f)loadBytes(f.name,f);
  });
  $("#pxSample",root).addEventListener("click",function(){
    var btn=this;btn.disabled=true;
    pdfxStatus(root,"Creating sample PDF…");
    (opts.makeSample||pdfxSamplePdf)().then(function(s){
      return loadBytes(s.name,s.blob);
    }).catch(function(e){pdfxStatus(root,pdfxErrText(e),"err")})
      .then(function(){btn.disabled=false});
  });
  $("#pxClear",root).addEventListener("click",function(){
    state=null;setNeed(false);
    $("#pxCount",root).textContent="No PDF yet";
    $("#pxClear",root).disabled=true;
    pdfxStatus(root,opts.hint||"Add a PDF above to begin.");
    if(opts.onClear)opts.onClear();
    toast("PDF cleared");
  });
  setNeed(false);
  return {
    getState:function(){return state},
    loadBytes:loadBytes,
    busy:function(btn,on){
      if(btn)btn.disabled=!!on;
    }
  };
}
function pdfxOpen(state){
  return pdfxLoadLib().then(function(PDFLib){
    return PDFLib.PDFDocument.load(state.bytes.slice()).then(function(doc){
      return {PDFLib:PDFLib,doc:doc};
    });
  });
}
function pdfxSaveDownload(doc,name,root,okMsg){
  return doc.save().then(function(bytes){
    downloadBlob(new Blob([bytes],{type:"application/pdf"}),name);
    pdfxStatus(root,okMsg+" ("+fmtBytes(bytes.length)+"). Check your downloads.","ok");
    return bytes;
  });
}
function pdfxAction(root,btn,fn){
  btn.addEventListener("click",function(){
    btn.disabled=true;
    Promise.resolve().then(fn).catch(function(e){
      if(e&&e.userMsg)pdfxStatus(root,"✗ "+e.userMsg,"err");
      else pdfxStatus(root,pdfxErrText(e),"err");
    }).then(function(){btn.disabled=false});
  });
}
function pdfxUserErr(msg){var e=new Error(msg);e.userMsg=msg;return e}
function pdfxRenderPage(pdfjs,doc,pageNum,scale){
  return doc.getPage(pageNum).then(function(page){
    var viewport=page.getViewport({scale:scale});
    var canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(viewport.width));
    canvas.height=Math.max(1,Math.round(viewport.height));
    var ctx=canvas.getContext("2d");
    ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);
    return page.render({canvasContext:ctx,viewport:viewport}).promise.then(function(){
      return {canvas:canvas,width:canvas.width,height:canvas.height,
        pageWidth:viewport.width/scale,pageHeight:viewport.height/scale};
    });
  });
}

BUILDERS["split-pdf"]=function(root){
  var api=pdfxShell(root,{
    step2:"Choose pages & split",
    hint:"Add a PDF, type pages like 1-3, 5, then pick how to split.",
    controls:'<label class="flabel" for="spRange">Pages (for example 1-3, 5)</label>'
      +'<input class="inp" id="spRange" type="text" value="1-3, 5" inputmode="text" autocomplete="off">'
      +'<div class="row mt"><button class="btn primary" id="spExtract" data-px-need>📄 Extract Pages → One PDF</button>'
      +'<button class="btn" id="spRanges" data-px-need>🗜 Each Range → ZIP</button>'
      +'<button class="btn" id="spEvery" data-px-need>🗜 Every Page → ZIP</button></div>',
    onReady:function(state){
      if(state.pageCount<5)$("#spRange",root).value="1-"+state.pageCount;
      else $("#spRange",root).value="1-3, 5";
    }
  });
  function extract(indices){
    var state=api.getState();
    return pdfxOpen(state).then(function(o){
      return o.PDFLib.PDFDocument.create().then(function(out){
        return out.copyPages(o.doc,indices).then(function(pages){
          pages.forEach(function(p){out.addPage(p)});
          return out;
        });
      });
    });
  }
  pdfxAction(root,$("#spExtract",root),function(){
    var state=api.getState();if(!state)return;
    var indices;
    try{indices=pdfxParseRanges($("#spRange",root).value,state.pageCount)}
    catch(e){throw pdfxUserErr(e.message)}
    pdfxStatus(root,"Extracting "+indices.length+" page(s)…");
    return extract(indices).then(function(out){
      return pdfxSaveDownload(out,pdfxBase(state.name)+"-pages-"
        +$("#spRange",root).value.replace(/[^\d\-]+/g,"-").replace(/^-|-$/g,"")+".pdf",
        root,"✓ Extracted PDF downloaded: "+indices.length+" page"
        +(indices.length===1?"":"s")+" (pages "+indices.map(function(i){return i+1}).join(", ")+")");
    });
  });
  pdfxAction(root,$("#spRanges",root),function(){
    var state=api.getState();if(!state)return;
    var raw=$("#spRange",root).value;
    var groups=raw.split(",").map(function(s){return s.trim()}).filter(Boolean);
    if(!groups.length)throw pdfxUserErr("Type at least one page or range, like 1-3, 5.");
    pdfxStatus(root,"Splitting into "+groups.length+" file(s)…");
    var files=[],chain=Promise.resolve();
    groups.forEach(function(g,gi){
      chain=chain.then(function(){
        var indices;
        try{indices=pdfxParseRanges(g,state.pageCount)}
        catch(e){throw pdfxUserErr(e.message)}
        return extract(indices).then(function(out){
          return out.save().then(function(bytes){
            files.push({name:pdfxBase(state.name)+"-pages-"+g.replace(/\s+/g,"")+".pdf",
              bytes:bytes});
          });
        });
      });
    });
    return chain.then(function(){
      var zip=pdfxZip(files);
      downloadBlob(zip,pdfxBase(state.name)+"-split.zip");
      pdfxStatus(root,"✓ ZIP downloaded with "+files.length+" PDF"
        +(files.length===1?"":"s")+" ("+fmtBytes(zip.size)+"): "
        +files.map(function(f){return f.name}).join(", ")+".","ok");
    });
  });
  pdfxAction(root,$("#spEvery",root),function(){
    var state=api.getState();if(!state)return;
    if(state.pageCount>300)
      throw pdfxUserErr("This PDF has "+state.pageCount+" pages — splitting every page is capped at 300 files so your browser stays responsive. Extract a range instead.");
    pdfxStatus(root,"Splitting all "+state.pageCount+" pages…");
    var files=[],chain=Promise.resolve();
    for(var i=0;i<state.pageCount;i++){
      (function(idx){
        chain=chain.then(function(){
          return extract([idx]).then(function(out){
            return out.save().then(function(bytes){
              files.push({name:pdfxBase(state.name)+"-page-"+(idx+1)+".pdf",bytes:bytes});
            });
          });
        });
      })(i);
    }
    return chain.then(function(){
      var zip=pdfxZip(files);
      downloadBlob(zip,pdfxBase(state.name)+"-every-page.zip");
      pdfxStatus(root,"✓ ZIP downloaded: "+files.length+" single-page PDFs ("
        +fmtBytes(zip.size)+").","ok");
    });
  });
};

BUILDERS["compress-pdf"]=function(root){
  var lastOriginal=null;
  var api=pdfxShell(root,{
    step2:"Compression level & download",
    sampleLabel:"Try sample PDF (photos)",
    makeSample:pdfxSamplePhotoPdf,
    hint:"Add a PDF and pick a level. Photo-heavy files shrink most; text-only files may barely change — sizes are always shown honestly.",
    controls:'<label class="flabel" for="cpLevel">Compression level</label>'
      +'<select class="inp" id="cpLevel">'
      +'<option value="light">Light — re-save optimized, images untouched (best quality)</option>'
      +'<option value="balanced" selected>Balanced — images up to 1600 px, good quality</option>'
      +'<option value="strong">Strong — images up to 1100 px, smaller file</option></select>'
      +'<div class="row mt"><button class="btn primary" id="cpGo" data-px-need>🗜 Compress &amp; Download</button>'
      +'<button class="btn" id="cpOriginal" style="display:none">⬇ Download Original Instead</button></div>'
      +'<div class="kv" id="cpOut" style="margin-top:16px"></div>',
    onClear:function(){$("#cpOut",root).innerHTML="";
      $("#cpOriginal",root).style.display="none";lastOriginal=null}
  });
  $("#cpOriginal",root).addEventListener("click",function(){
    if(lastOriginal)downloadBlob(lastOriginal.blob,lastOriginal.name);
  });
  function canvasJpeg(canvas,quality){
    return new Promise(function(res){
      canvas.toBlob(function(b){
        if(!b){res(null);return}
        b.arrayBuffer().then(function(buf){res(new Uint8Array(buf))});
      },"image/jpeg",quality);
    });
  }
  function loadBitmap(bytes,mime){
    return new Promise(function(res){
      var url=URL.createObjectURL(new Blob([bytes],{type:mime}));
      var img=new Image();
      img.onload=function(){URL.revokeObjectURL(url);res(img)};
      img.onerror=function(){URL.revokeObjectURL(url);res(null)};
      img.src=url;
    });
  }
  /* Re-encode embedded images in place. Handles JPEG (DCTDecode) images
     and raw Flate RGB/Gray images without predictors or transparency
     masks; anything else is left untouched and counted as skipped. */
  function recompressImages(PDFLib,doc,maxDim,quality){
    var stats={done:0,skipped:0,saved:0};
    var entries=doc.context.enumerateIndirectObjects();
    var chain=Promise.resolve();
    entries.forEach(function(pair){
      var ref=pair[0],obj=pair[1];
      chain=chain.then(function(){
        if(!(obj instanceof PDFLib.PDFRawStream))return;
        var dict=obj.dict;
        var subtype=dict.lookup(PDFLib.PDFName.of("Subtype"));
        if(!subtype||subtype.toString()!=="/Image")return;
        var wObj=dict.lookup(PDFLib.PDFName.of("Width"));
        var hObj=dict.lookup(PDFLib.PDFName.of("Height"));
        if(!wObj||!hObj||typeof wObj.asNumber!=="function"){stats.skipped++;return}
        var w=wObj.asNumber(),h=hObj.asNumber();
        if(!w||!h||w>20000||h>20000){stats.skipped++;return}
        var filter=dict.lookup(PDFLib.PDFName.of("Filter"));
        var filterStr=filter?filter.toString():"";
        var isJpeg=filterStr.indexOf("DCTDecode")>-1;
        var isFlate=filterStr.indexOf("FlateDecode")>-1;
        var hasMask=!!dict.lookup(PDFLib.PDFName.of("SMask"));
        var cs=dict.lookup(PDFLib.PDFName.of("ColorSpace"));
        var csStr=cs?cs.toString():"";
        if(hasMask||csStr.indexOf("CMYK")>-1||(!isJpeg&&!isFlate)){stats.skipped++;return}
        var scale=Math.min(1,maxDim/Math.max(w,h));
        var nw=Math.max(1,Math.round(w*scale)),nh=Math.max(1,Math.round(h*scale));
        function finish(canvas){
          return canvasJpeg(canvas,quality).then(function(jpg){
            if(!jpg||jpg.length>=obj.contents.length){stats.skipped++;return}
            var nd=dict.clone(doc.context);
            nd.set(PDFLib.PDFName.of("Width"),PDFLib.PDFNumber.of(nw));
            nd.set(PDFLib.PDFName.of("Height"),PDFLib.PDFNumber.of(nh));
            nd.set(PDFLib.PDFName.of("ColorSpace"),PDFLib.PDFName.of("DeviceRGB"));
            nd.set(PDFLib.PDFName.of("BitsPerComponent"),PDFLib.PDFNumber.of(8));
            nd.set(PDFLib.PDFName.of("Filter"),PDFLib.PDFName.of("DCTDecode"));
            nd.delete(PDFLib.PDFName.of("DecodeParms"));
            nd.delete(PDFLib.PDFName.of("Decode"));
            nd.delete(PDFLib.PDFName.of("Length"));
            var stream=PDFLib.PDFRawStream.of(nd,jpg);
            doc.context.assign(ref,stream);
            stats.done++;stats.saved+=obj.contents.length-jpg.length;
          });
        }
        if(isJpeg){
          return loadBitmap(obj.contents,"image/jpeg").then(function(img){
            if(!img){stats.skipped++;return}
            var c=document.createElement("canvas");c.width=nw;c.height=nh;
            var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,nw,nh);
            x.drawImage(img,0,0,nw,nh);
            return finish(c);
          });
        }
        /* Flate raw pixels */
        if(dict.lookup(PDFLib.PDFName.of("DecodeParms"))){stats.skipped++;return}
        var bpc=dict.lookup(PDFLib.PDFName.of("BitsPerComponent"));
        if(bpc&&bpc.asNumber&&bpc.asNumber()!==8){stats.skipped++;return}
        var comps=csStr.indexOf("DeviceGray")>-1?1:3;
        var raw;
        try{raw=PDFLib.decodePDFRawStream(obj).decode()}
        catch(e){stats.skipped++;return}
        if(!raw||raw.length<w*h*comps){stats.skipped++;return}
        var full=document.createElement("canvas");full.width=w;full.height=h;
        var fx=full.getContext("2d"),imgData=fx.createImageData(w,h),d=imgData.data;
        for(var i=0,p=0;i<w*h;i++,p+=comps){
          d[i*4]=raw[p];
          d[i*4+1]=comps===1?raw[p]:raw[p+1];
          d[i*4+2]=comps===1?raw[p]:raw[p+2];
          d[i*4+3]=255;
        }
        fx.putImageData(imgData,0,0);
        var c2=document.createElement("canvas");c2.width=nw;c2.height=nh;
        var x2=c2.getContext("2d");x2.fillStyle="#fff";x2.fillRect(0,0,nw,nh);
        x2.drawImage(full,0,0,nw,nh);
        return finish(c2);
      });
    });
    return chain.then(function(){return stats});
  }
  pdfxAction(root,$("#cpGo",root),function(){
    var state=api.getState();if(!state)return;
    var level=$("#cpLevel",root).value;
    var conf={light:null,balanced:{maxDim:1600,q:0.75},strong:{maxDim:1100,q:0.55}}[level];
    pdfxStatus(root,"Compressing ("+level+")… large files can take a few seconds.");
    $("#cpOriginal",root).style.display="none";
    return pdfxOpen(state).then(function(o){
      var imgStep=conf?recompressImages(o.PDFLib,o.doc,conf.maxDim,conf.q)
        :Promise.resolve({done:0,skipped:0,saved:0});
      return imgStep.then(function(stats){
        return o.doc.save({useObjectStreams:true}).then(function(bytes){
          var before=state.size,after=bytes.length;
          var pct=before?Math.round((1-after/before)*1000)/10:0;
          $("#cpOut",root).innerHTML=b4Kv([
            ["Before",fmtBytes(before)],
            ["After",fmtBytes(after)],
            ["Saved",pct>0?pct+"% smaller":(pct<0?Math.abs(pct)+"% larger":"same size")],
            ["Images re-encoded",conf?String(stats.done)+(stats.skipped?" ("+stats.skipped+" left as-is)":""):"0 (Light level)"]
          ]);
          if(after<before){
            downloadBlob(new Blob([bytes],{type:"application/pdf"}),
              pdfxBase(state.name)+"-compressed.pdf");
            pdfxStatus(root,"✓ Compressed PDF downloaded: "+fmtBytes(before)+" → "
              +fmtBytes(after)+" ("+pct+"% smaller, "+state.pageCount+" pages).","ok");
          }else{
            lastOriginal={blob:new Blob([state.bytes],{type:"application/pdf"}),
              name:state.name};
            $("#cpOriginal",root).style.display="";
            pdfxStatus(root,"⚠ This PDF is already well optimized — the re-saved file is "
              +fmtBytes(after)+", not smaller than your "+fmtBytes(before)
              +" original, so nothing was downloaded. "
              +(level==="strong"?"Try removing pages with Organize PDF instead."
                :"Try the Strong level, or download your original below."),"err");
          }
        });
      });
    });
  });
};

BUILDERS["pdf-to-jpg"]=function(root){
  var rendered=[]; /* {name,blob,url,w,h} */
  function clearRendered(){
    rendered.forEach(function(r){URL.revokeObjectURL(r.url)});
    rendered=[];
    var g=$("#pjGrid",root);if(g)g.innerHTML="";
    var z=$("#pjZip",root);if(z)z.disabled=true;
  }
  var api=pdfxShell(root,{
    step2:"Image settings & convert",
    hint:"Add a PDF, choose size and quality, then convert. Pages render privately in your browser.",
    controls:'<div class="cols"><div><label class="flabel" for="pjScale">Image size</label>'
      +'<select class="inp" id="pjScale"><option value="1">1× — about 72 DPI (small)</option>'
      +'<option value="1.5">1.5× — about 108 DPI</option>'
      +'<option value="2" selected>2× — about 144 DPI (sharp)</option>'
      +'<option value="3">3× — about 216 DPI (print)</option></select></div>'
      +'<div><label class="flabel" for="pjQuality">JPG quality: <span id="pjQualityVal">85</span>%</label>'
      +'<input type="range" id="pjQuality" min="40" max="100" step="1" value="85"></div></div>'
      +'<div style="margin-top:14px"><label class="flabel" for="pjRange">Pages (leave empty for all, or type 1-3, 5)</label>'
      +'<input class="inp" id="pjRange" type="text" value="" placeholder="All pages" autocomplete="off"></div>'
      +'<div class="row mt"><button class="btn primary" id="pjGo" data-px-need>🖼 Convert Pages to JPG</button>'
      +'<button class="btn" id="pjZip" disabled>🗜 Download All as ZIP</button></div>'
      +'<div class="pdf-thumbs" id="pjGrid"></div>',
    onClear:clearRendered,
    onReady:function(){clearRendered()}
  });
  $("#pjQuality",root).addEventListener("input",function(){
    $("#pjQualityVal",root).textContent=this.value;
  });
  pdfxAction(root,$("#pjGo",root),function(){
    var state=api.getState();if(!state)return;
    var indices;
    try{
      indices=pdfxParseRanges($("#pjRange",root).value,state.pageCount,{allowEmpty:true,unique:true});
    }catch(e){throw pdfxUserErr(e.message)}
    if(!indices){
      indices=[];for(var i=0;i<state.pageCount;i++)indices.push(i);
    }
    if(indices.length>100)
      throw pdfxUserErr("Converting is capped at 100 pages at a time so your browser stays responsive — type a page range like 1-100, then do the next batch.");
    var scale=parseFloat($("#pjScale",root).value);
    var quality=parseInt($("#pjQuality",root).value,10)/100;
    clearRendered();
    pdfxStatus(root,"Rendering "+indices.length+" page(s)…");
    return pdfxLoadJs().then(function(pdfjs){
      return pdfjs.getDocument({data:state.bytes.slice()}).promise.then(function(doc){
        var chain=Promise.resolve();
        indices.forEach(function(idx,pos){
          chain=chain.then(function(){
            pdfxStatus(root,"Rendering page "+(idx+1)+" ("+(pos+1)+" of "+indices.length+")…");
            return pdfxRenderPage(pdfjs,doc,idx+1,scale).then(function(r){
              return new Promise(function(res){
                r.canvas.toBlob(function(b){res(b)},"image/jpeg",quality);
              }).then(function(blob){
                if(!blob)throw new Error("render-failed");
                var item={name:pdfxBase(state.name)+"-page-"+(idx+1)+".jpg",
                  blob:blob,url:URL.createObjectURL(blob),w:r.width,h:r.height,page:idx+1};
                rendered.push(item);
                var card=document.createElement("div");
                card.className="pdf-thumb";
                card.innerHTML='<img alt="Page '+(idx+1)+' as JPG" src="'+item.url+'">'
                  +"<small>Page "+(idx+1)+"<br>"+r.width+" × "+r.height+" px · "
                  +fmtBytes(blob.size)+"</small>";
                var btn=document.createElement("button");
                btn.className="btn sm";btn.textContent="⬇ JPG";
                btn.setAttribute("aria-label","Download page "+(idx+1)+" as JPG");
                btn.addEventListener("click",function(){downloadBlob(item.blob,item.name)});
                card.appendChild(btn);
                $("#pjGrid",root).appendChild(card);
              });
            });
          });
        });
        return chain.then(function(){
          $("#pjZip",root).disabled=!rendered.length;
          var first=rendered[0];
          pdfxStatus(root,"✓ Converted "+rendered.length+" page"
            +(rendered.length===1?"":"s")+" to JPG"
            +(first?" (first page "+first.w+" × "+first.h+" px, "+fmtBytes(first.blob.size)+")":"")
            +". Download pages below or all as ZIP.","ok");
          if(doc.destroy)doc.destroy();
        });
      });
    });
  });
  $("#pjZip",root).addEventListener("click",function(){
    var state=api.getState();
    if(!rendered.length)return;
    var btn=this;btn.disabled=true;
    var files=[],chain=Promise.resolve();
    rendered.forEach(function(r){
      chain=chain.then(function(){
        return r.blob.arrayBuffer().then(function(buf){
          files.push({name:r.name,bytes:new Uint8Array(buf)});
        });
      });
    });
    chain.then(function(){
      var zip=pdfxZip(files);
      downloadBlob(zip,pdfxBase(state?state.name:"pdf")+"-jpg-pages.zip");
      pdfxStatus(root,"✓ ZIP downloaded with "+files.length+" JPG"
        +(files.length===1?"":"s")+" ("+fmtBytes(zip.size)+").","ok");
    }).catch(function(e){pdfxStatus(root,pdfxErrText(e),"err")})
      .then(function(){btn.disabled=false});
  });
};

BUILDERS["rotate-pdf"]=function(root){
  var angle=90;
  var api=pdfxShell(root,{
    step2:"Turn & download",
    hint:"Add a PDF, pick the turn, and rotate all pages or only selected ones.",
    controls:'<label class="flabel">Rotate clockwise by</label>'
      +'<div class="toggles" id="rtAngles">'
      +'<button class="tgl on" data-angle="90">90°</button>'
      +'<button class="tgl" data-angle="180">180°</button>'
      +'<button class="tgl" data-angle="270">270°</button></div>'
      +'<div class="checkrow"><label><input type="radio" name="rtScope" value="all" checked> All pages</label>'
      +'<label><input type="radio" name="rtScope" value="sel"> Selected pages</label></div>'
      +'<div style="margin-top:12px"><label class="flabel" for="rtRange">Selected pages (for example 2, 4-5)</label>'
      +'<input class="inp" id="rtRange" type="text" value="" placeholder="Only needed for selected pages" autocomplete="off"></div>'
      +'<div class="row mt"><button class="btn primary" id="rtGo" data-px-need>⟳ Rotate &amp; Download PDF</button></div>'
  });
  $$("#rtAngles .tgl",root).forEach(function(b){
    b.addEventListener("click",function(){
      angle=parseInt(b.getAttribute("data-angle"),10);
      $$("#rtAngles .tgl",root).forEach(function(x){x.classList.toggle("on",x===b)});
    });
  });
  pdfxAction(root,$("#rtGo",root),function(){
    var state=api.getState();if(!state)return;
    var scope=$('input[name="rtScope"]:checked',root).value;
    var indices;
    if(scope==="all"){
      indices=[];for(var i=0;i<state.pageCount;i++)indices.push(i);
    }else{
      try{indices=pdfxParseRanges($("#rtRange",root).value,state.pageCount,{unique:true})}
      catch(e){throw pdfxUserErr(e.message)}
    }
    pdfxStatus(root,"Rotating "+indices.length+" page(s) by "+angle+"°…");
    return pdfxOpen(state).then(function(o){
      var pages=o.doc.getPages();
      indices.forEach(function(idx){
        var page=pages[idx];
        var current=page.getRotation().angle||0;
        page.setRotation(o.PDFLib.degrees((current+angle)%360));
      });
      return pdfxSaveDownload(o.doc,pdfxBase(state.name)+"-rotated.pdf",root,
        "✓ Rotated PDF downloaded: "+indices.length+" page"
        +(indices.length===1?"":"s")+" turned "+angle+"° clockwise");
    });
  });
};

BUILDERS["organize-pdf"]=function(root){
  var order=[]; /* {orig,url,selected} */
  var dragIdx=null;
  function clearOrder(){
    order.forEach(function(o){if(o.url)URL.revokeObjectURL(o.url)});
    order=[];render();
  }
  var api=pdfxShell(root,{
    step2:"Reorder, delete or extract pages",
    hint:"Add a PDF — page thumbnails appear here. Move pages with ← → (or drag on a computer), delete pages, or tick pages to extract.",
    controls:'<div class="row"><button class="btn primary" id="ogSave" data-px-need disabled>📄 Download Organized PDF</button>'
      +'<button class="btn" id="ogExtract" data-px-need disabled>✂ Extract Selected Pages</button>'
      +'<button class="btn" id="ogReset" data-px-need disabled>↩ Reset Order</button></div>'
      +'<p class="status" id="ogInfo"></p>'
      +'<div class="pdf-thumbs" id="ogGrid"></div>',
    onClear:clearOrder,
    onReady:function(state){loadThumbs(state)}
  });
  function updateButtons(){
    var sel=order.filter(function(o){return o.selected}).length;
    $("#ogSave",root).disabled=!order.length;
    $("#ogReset",root).disabled=!order.length;
    $("#ogExtract",root).disabled=!sel;
    $("#ogInfo",root).textContent=order.length
      ?order.length+" page"+(order.length===1?"":"s")+" in the new order"
        +(sel?" · "+sel+" selected for extraction":" · tick pages to extract them separately")
      :"";
  }
  function render(){
    var grid=$("#ogGrid",root);
    grid.innerHTML="";
    order.forEach(function(item,pos){
      var card=document.createElement("div");
      card.className="pdf-thumb"+(item.selected?" sel":"");
      card.draggable=true;
      card.innerHTML=(item.url
          ?'<img alt="Original page '+(item.orig+1)+'" src="'+item.url+'" draggable="false">'
          :'<div class="pdf-thumb-blank">Page '+(item.orig+1)+"</div>")
        +"<small><b>Position "+(pos+1)+"</b><br>original page "+(item.orig+1)+"</small>";
      var row=document.createElement("div");
      row.className="row";row.style.justifyContent="center";row.style.gap="5px";
      function mkBtn(label,aria,fn,disabled){
        var b=document.createElement("button");
        b.className="btn sm";b.textContent=label;b.disabled=!!disabled;
        b.setAttribute("aria-label",aria);
        b.addEventListener("click",fn);
        row.appendChild(b);return b;
      }
      mkBtn("←","Move page "+(item.orig+1)+" earlier",function(){
        var t=order[pos-1];order[pos-1]=order[pos];order[pos]=t;render();
      },pos===0);
      mkBtn("→","Move page "+(item.orig+1)+" later",function(){
        var t=order[pos+1];order[pos+1]=order[pos];order[pos]=t;render();
      },pos===order.length-1);
      mkBtn("🗑","Delete page "+(item.orig+1),function(){
        if(order.length<=1){
          pdfxStatus(root,"✗ The last remaining page cannot be deleted — a PDF needs at least one page.","err");
          return;
        }
        if(item.url)URL.revokeObjectURL(item.url);
        order.splice(pos,1);render();
        pdfxStatus(root,"Page "+(item.orig+1)+" removed. "+order.length+" page(s) remain.","ok");
      },order.length<=1);
      card.appendChild(row);
      var label=document.createElement("label");
      label.className="pdf-thumb-check";
      var cb=document.createElement("input");
      cb.type="checkbox";cb.checked=item.selected;
      cb.setAttribute("aria-label","Select page "+(item.orig+1)+" for extraction");
      cb.addEventListener("change",function(){item.selected=cb.checked;render()});
      label.appendChild(cb);
      label.appendChild(document.createTextNode(" Extract"));
      card.appendChild(label);
      card.addEventListener("dragstart",function(e){
        dragIdx=pos;
        try{e.dataTransfer.effectAllowed="move";
          e.dataTransfer.setData("text/plain",String(pos))}catch(err){}
      });
      card.addEventListener("dragover",function(e){e.preventDefault()});
      card.addEventListener("drop",function(e){
        e.preventDefault();
        if(dragIdx===null||dragIdx===pos)return;
        var moved=order.splice(dragIdx,1)[0];
        order.splice(pos,0,moved);
        dragIdx=null;render();
      });
      grid.appendChild(card);
    });
    updateButtons();
  }
  function loadThumbs(state){
    clearOrder();
    if(state.pageCount>200){
      pdfxStatus(root,"✗ This PDF has "+state.pageCount+" pages. Organize renders thumbnails for up to 200 pages so phones stay responsive — split it into parts first, then organize each part.","err");
      return;
    }
    order=[];
    for(var i=0;i<state.pageCount;i++)order.push({orig:i,url:null,selected:false});
    render();
    pdfxStatus(root,"Rendering page thumbnails…");
    pdfxLoadJs().then(function(pdfjs){
      return pdfjs.getDocument({data:state.bytes.slice()}).promise.then(function(doc){
        var chain=Promise.resolve();
        order.forEach(function(item){
          chain=chain.then(function(){
            return doc.getPage(item.orig+1).then(function(page){
              var base=page.getViewport({scale:1});
              var scale=170/base.width;
              return pdfxRenderPage(pdfjs,doc,item.orig+1,scale);
            }).then(function(r){
              return new Promise(function(res){
                r.canvas.toBlob(function(b){res(b)},"image/jpeg",0.8);
              }).then(function(blob){
                if(blob)item.url=URL.createObjectURL(blob);
                render();
              });
            }).catch(function(){/* blank thumbnail stays; page still works */});
          });
        });
        return chain.then(function(){
          pdfxStatus(root,"✓ "+state.pageCount+" page thumbnails ready. Reorder, delete or tick pages, then download.","ok");
          if(doc.destroy)doc.destroy();
        });
      });
    }).catch(function(e){pdfxStatus(root,pdfxErrText(e),"err")});
  }
  function buildFrom(indices,name,okMsg){
    var state=api.getState();if(!state)return Promise.resolve();
    return pdfxOpen(state).then(function(o){
      return o.PDFLib.PDFDocument.create().then(function(out){
        return out.copyPages(o.doc,indices).then(function(pages){
          pages.forEach(function(p){out.addPage(p)});
          return pdfxSaveDownload(out,name,root,okMsg);
        });
      });
    });
  }
  pdfxAction(root,$("#ogSave",root),function(){
    var state=api.getState();if(!state||!order.length)return;
    pdfxStatus(root,"Building organized PDF…");
    return buildFrom(order.map(function(o){return o.orig}),
      pdfxBase(state.name)+"-organized.pdf",
      "✓ Organized PDF downloaded: "+order.length+" pages in your new order (original pages "
      +order.map(function(o){return o.orig+1}).join(", ")+")");
  });
  pdfxAction(root,$("#ogExtract",root),function(){
    var state=api.getState();if(!state)return;
    var sel=order.filter(function(o){return o.selected});
    if(!sel.length)throw pdfxUserErr("Tick at least one page to extract.");
    pdfxStatus(root,"Extracting "+sel.length+" selected page(s)…");
    return buildFrom(sel.map(function(o){return o.orig}),
      pdfxBase(state.name)+"-extracted.pdf",
      "✓ Extracted PDF downloaded: "+sel.length+" page(s) (original pages "
      +sel.map(function(o){return o.orig+1}).join(", ")+")");
  });
  $("#ogReset",root).addEventListener("click",function(){
    var state=api.getState();if(!state)return;
    loadThumbs(state);
    toast("Order reset");
  });
  render();
};

BUILDERS["watermark-pdf"]=function(root){
  var api=pdfxShell(root,{
    step2:"Watermark style & download",
    hint:"Add a PDF, style your watermark, and stamp it on every page.",
    controls:'<label class="flabel" for="wmText">Watermark text</label>'
      +'<input class="inp" id="wmText" type="text" value="CONFIDENTIAL" maxlength="60">'
      +'<div class="cols" style="margin-top:14px">'
      +'<div><label class="flabel" for="wmSize">Size: <span id="wmSizeVal">54</span> pt</label>'
      +'<input type="range" id="wmSize" min="18" max="110" step="2" value="54"></div>'
      +'<div><label class="flabel" for="wmOpacity">Transparency: <span id="wmOpacityVal">70</span>% see-through</label>'
      +'<input type="range" id="wmOpacity" min="0" max="95" step="5" value="70"></div></div>'
      +'<div class="cols" style="margin-top:6px">'
      +'<div><label class="flabel" for="wmAngle">Angle: <span id="wmAngleVal">45</span>°</label>'
      +'<input type="range" id="wmAngle" min="-60" max="60" step="5" value="45"></div>'
      +'<div><label class="flabel" for="wmPos">Position</label>'
      +'<select class="inp" id="wmPos"><option value="center" selected>Centre of page</option>'
      +'<option value="tiled">Tiled across page</option>'
      +'<option value="bottom">Bottom centre</option></select></div></div>'
      +'<div style="margin-top:12px"><label class="flabel" for="wmColor">Colour</label>'
      +'<select class="inp" id="wmColor"><option value="gray" selected>Gray</option>'
      +'<option value="red">Red</option><option value="green">Dark green</option>'
      +'<option value="black">Black</option></select></div>'
      +'<div class="row mt"><button class="btn primary" id="wmGo" data-px-need>💧 Add Watermark &amp; Download</button></div>'
  });
  [["wmSize","wmSizeVal"],["wmOpacity","wmOpacityVal"],["wmAngle","wmAngleVal"]]
    .forEach(function(pair){
      $("#"+pair[0],root).addEventListener("input",function(){
        $("#"+pair[1],root).textContent=this.value;
      });
    });
  pdfxAction(root,$("#wmGo",root),function(){
    var state=api.getState();if(!state)return;
    var raw=$("#wmText",root).value.trim();
    if(!raw)throw pdfxUserErr("Type the watermark text first.");
    var text=raw.replace(/[^\x20-\x7E]/g,"?");
    var size=parseFloat($("#wmSize",root).value);
    var opacity=1-parseFloat($("#wmOpacity",root).value)/100;
    var angle=parseFloat($("#wmAngle",root).value);
    var pos=$("#wmPos",root).value;
    var colors={gray:[0.45,0.45,0.45],red:[0.8,0.1,0.1],
      green:[0.05,0.3,0.15],black:[0.05,0.05,0.05]};
    var c=colors[$("#wmColor",root).value]||colors.gray;
    pdfxStatus(root,"Stamping watermark on "+state.pageCount+" page(s)…");
    return pdfxOpen(state).then(function(o){
      return o.doc.embedFont(o.PDFLib.StandardFonts.HelveticaBold).then(function(font){
        var rad=angle*Math.PI/180;
        o.doc.getPages().forEach(function(page){
          var box=page.getCropBox();
          var w=box.width,h=box.height;
          var tw=font.widthOfTextAtSize(text,size);
          function stamp(cx,cy){
            page.drawText(text,{
              x:box.x+cx-(tw/2)*Math.cos(rad)+(size*0.35)*Math.sin(rad),
              y:box.y+cy-(tw/2)*Math.sin(rad)-(size*0.35)*Math.cos(rad),
              size:size,font:font,opacity:opacity,
              color:o.PDFLib.rgb(c[0],c[1],c[2]),
              rotate:o.PDFLib.degrees(angle)
            });
          }
          if(pos==="tiled"){
            var stepX=Math.max(tw+90,w/2),stepY=Math.max(size*4,h/3);
            for(var yy=stepY/2;yy<h;yy+=stepY)
              for(var xx=stepX/2;xx<w+stepX/2;xx+=stepX)stamp(xx,yy);
          }else if(pos==="bottom"){
            stamp(w/2,44);
          }else{
            stamp(w/2,h/2);
          }
        });
        return pdfxSaveDownload(o.doc,pdfxBase(state.name)+"-watermarked.pdf",root,
          "✓ Watermarked PDF downloaded: “"+text+"” on all "+state.pageCount+" pages");
      });
    });
  });
};

BUILDERS["add-page-numbers"]=function(root){
  var api=pdfxShell(root,{
    step2:"Number style & download",
    hint:"Add a PDF, choose where numbers go and how they read, then download.",
    controls:'<div class="cols"><div><label class="flabel" for="pnPos">Position</label>'
      +'<select class="inp" id="pnPos">'
      +'<option value="bottom-center" selected>Bottom centre</option>'
      +'<option value="bottom-right">Bottom right</option>'
      +'<option value="bottom-left">Bottom left</option>'
      +'<option value="top-center">Top centre</option>'
      +'<option value="top-right">Top right</option>'
      +'<option value="top-left">Top left</option></select></div>'
      +'<div><label class="flabel" for="pnFormat">Format</label>'
      +'<select class="inp" id="pnFormat">'
      +'<option value="plain" selected>1</option>'
      +'<option value="page">Page 1</option>'
      +'<option value="of">1 of N</option></select></div></div>'
      +'<div class="cols" style="margin-top:14px">'
      +'<div><label class="flabel" for="pnStart">Start number</label>'
      +'<input class="inp" id="pnStart" type="number" min="0" max="99999" step="1" value="1"></div>'
      +'<div><label class="flabel" for="pnSize">Size</label>'
      +'<select class="inp" id="pnSize"><option value="9">Small</option>'
      +'<option value="11" selected>Medium</option><option value="14">Large</option></select></div></div>'
      +'<div class="checkrow"><label><input type="checkbox" id="pnSkip"> Skip first page (cover page — counting still starts there)</label></div>'
      +'<div class="row mt"><button class="btn primary" id="pnGo" data-px-need># Add Numbers &amp; Download</button></div>'
  });
  pdfxAction(root,$("#pnGo",root),function(){
    var state=api.getState();if(!state)return;
    var start=parseInt($("#pnStart",root).value,10);
    if(isNaN(start)||start<0)throw pdfxUserErr("Start number must be 0 or more.");
    var pos=$("#pnPos",root).value,format=$("#pnFormat",root).value;
    var size=parseFloat($("#pnSize",root).value);
    var skip=$("#pnSkip",root).checked;
    var total=state.pageCount;
    var lastNum=start+total-1;
    pdfxStatus(root,"Numbering "+total+" page(s)…");
    return pdfxOpen(state).then(function(o){
      return o.doc.embedFont(o.PDFLib.StandardFonts.Helvetica).then(function(font){
        o.doc.getPages().forEach(function(page,i){
          if(skip&&i===0)return;
          var num=start+i;
          var label=format==="page"?"Page "+num
            :format==="of"?num+" of "+lastNum:String(num);
          var box=page.getCropBox();
          var tw=font.widthOfTextAtSize(label,size);
          var margin=30;
          var x=pos.indexOf("left")>-1?box.x+margin
            :pos.indexOf("right")>-1?box.x+box.width-margin-tw
            :box.x+(box.width-tw)/2;
          var y=pos.indexOf("top")===0?box.y+box.height-margin-size:box.y+margin;
          page.drawText(label,{x:x,y:y,size:size,font:font,
            color:o.PDFLib.rgb(0.25,0.3,0.27)});
        });
        return pdfxSaveDownload(o.doc,pdfxBase(state.name)+"-numbered.pdf",root,
          "✓ Numbered PDF downloaded: "+(skip?total-1:total)+" page(s) numbered"
          +(skip?" (first page skipped)":"")+", from "+(skip?start+1:start)+" to "+lastNum);
      });
    });
  });
};

BUILDERS["crop-pdf"]=function(root){
  var api=pdfxShell(root,{
    step2:"Trim amounts & download",
    hint:"Add a PDF, enter how much to trim from each side, and crop. Cropping sets the visible page area — it does not delete hidden content, so never use it to hide secrets.",
    controls:'<div class="cols"><div><label class="flabel" for="crUnit">Trim measured in</label>'
      +'<select class="inp" id="crUnit"><option value="percent" selected>Percent of page (%)</option>'
      +'<option value="points">Points (72 pt = 1 inch)</option></select></div>'
      +'<div><label class="flabel" for="crScope">Apply to</label>'
      +'<select class="inp" id="crScope"><option value="all" selected>All pages</option>'
      +'<option value="sel">Selected pages</option></select></div></div>'
      +'<div class="cols" style="margin-top:14px">'
      +'<div><label class="flabel" for="crLeft">Trim left</label>'
      +'<input class="inp" id="crLeft" type="number" min="0" step="any" value="10"></div>'
      +'<div><label class="flabel" for="crRight">Trim right</label>'
      +'<input class="inp" id="crRight" type="number" min="0" step="any" value="10"></div></div>'
      +'<div class="cols" style="margin-top:14px">'
      +'<div><label class="flabel" for="crTop">Trim top</label>'
      +'<input class="inp" id="crTop" type="number" min="0" step="any" value="10"></div>'
      +'<div><label class="flabel" for="crBottom">Trim bottom</label>'
      +'<input class="inp" id="crBottom" type="number" min="0" step="any" value="10"></div></div>'
      +'<div style="margin-top:14px"><label class="flabel" for="crRange">Selected pages (for example 1, 3-4)</label>'
      +'<input class="inp" id="crRange" type="text" value="" placeholder="Only needed for selected pages" autocomplete="off"></div>'
      +'<p class="status" id="crInfo"></p>'
      +'<div class="row mt"><button class="btn primary" id="crGo" data-px-need>✂ Crop &amp; Download PDF</button></div>',
    onReady:function(state){
      pdfxOpen(state).then(function(o){
        var box=o.doc.getPage(0).getCropBox();
        $("#crInfo",root).textContent="First page size: "+Math.round(box.width)
          +" × "+Math.round(box.height)+" pt ("+(box.width/72).toFixed(2)
          +" × "+(box.height/72).toFixed(2)+" inches).";
      }).catch(function(){});
    },
    onClear:function(){$("#crInfo",root).textContent=""}
  });
  pdfxAction(root,$("#crGo",root),function(){
    var state=api.getState();if(!state)return;
    var unit=$("#crUnit",root).value;
    function val(id){
      var v=parseFloat($("#"+id,root).value);
      if(isNaN(v)||v<0)throw pdfxUserErr("Trim amounts must be 0 or more.");
      return v;
    }
    var L=val("crLeft"),R=val("crRight"),T=val("crTop"),B=val("crBottom");
    if(L+R===0&&T+B===0)throw pdfxUserErr("Enter a trim amount on at least one side.");
    if(unit==="percent"&&(L+R>=95||T+B>=95))
      throw pdfxUserErr("That trims almost the whole page. Left + right and top + bottom must each stay under 95%.");
    var indices;
    if($("#crScope",root).value==="all"){
      indices=[];for(var i=0;i<state.pageCount;i++)indices.push(i);
    }else{
      try{indices=pdfxParseRanges($("#crRange",root).value,state.pageCount,{unique:true})}
      catch(e){throw pdfxUserErr(e.message)}
    }
    pdfxStatus(root,"Cropping "+indices.length+" page(s)…");
    return pdfxOpen(state).then(function(o){
      var pages=o.doc.getPages(),firstSize=null;
      indices.forEach(function(idx){
        var page=pages[idx],box=page.getCropBox();
        var l=unit==="percent"?box.width*L/100:L;
        var r=unit==="percent"?box.width*R/100:R;
        var t=unit==="percent"?box.height*T/100:T;
        var b=unit==="percent"?box.height*B/100:B;
        var nw=box.width-l-r,nh=box.height-t-b;
        if(nw<36||nh<36)
          throw pdfxUserErr("Page "+(idx+1)+" would become too small ("+Math.round(nw)
            +" × "+Math.round(nh)+" pt). Reduce the trim amounts.");
        page.setCropBox(box.x+l,box.y+b,nw,nh);
        if(!firstSize)firstSize=Math.round(nw)+" × "+Math.round(nh)+" pt";
      });
      return pdfxSaveDownload(o.doc,pdfxBase(state.name)+"-cropped.pdf",root,
        "✓ Cropped PDF downloaded: "+indices.length+" page(s) trimmed"
        +(firstSize?", new visible size "+firstSize:""));
    });
  });
};

BUILDERS["pdf-to-text"]=function(root){
  var lastText="";
  var api=pdfxShell(root,{
    step2:"Extracted text",
    hint:"Add a PDF — its embedded text appears here automatically, grouped by page.",
    controls:'<div class="row"><button class="btn primary" id="ptGo" data-px-need>🔤 Extract Text Again</button>'
      +'<button class="btn" id="ptCopy" disabled>📋 Copy Text</button>'
      +'<button class="btn" id="ptDownload" disabled>⬇ Download .txt</button>'
      +'<button class="btn" id="ptOcr" style="display:none">🖼 Open Image to Text (OCR)</button></div>'
      +'<div class="kv" id="ptOut" style="margin-top:16px"></div>'
      +'<label class="flabel" for="ptText" style="margin-top:16px">Text from your PDF</label>'
      +'<textarea class="inp" id="ptText" style="min-height:260px" placeholder="Extracted text will appear here…" aria-label="Extracted PDF text"></textarea>',
    onReady:function(state){extract(state)},
    onClear:function(){
      lastText="";$("#ptText",root).value="";$("#ptOut",root).innerHTML="";
      $("#ptCopy",root).disabled=true;$("#ptDownload",root).disabled=true;
      $("#ptOcr",root).style.display="none";
    }
  });
  function pageText(page){
    return page.getTextContent().then(function(tc){
      var lines=[],cur="",lastY=null;
      tc.items.forEach(function(item){
        if(typeof item.str!=="string")return;
        var y=item.transform?Math.round(item.transform[5]):null;
        if(lastY!==null&&y!==null&&Math.abs(y-lastY)>2&&cur){
          lines.push(cur);cur="";
        }
        if(cur&&item.str&&!/[\s]$/.test(cur)&&!/^[\s.,;:!?%)\]]/.test(item.str))cur+=" ";
        cur+=item.str;
        if(item.hasEOL){lines.push(cur);cur=""}
        lastY=y;
      });
      if(cur)lines.push(cur);
      return lines.map(function(l){return l.replace(/\s+/g," ").trim()})
        .filter(Boolean).join("\n");
    });
  }
  function extract(state){
    pdfxStatus(root,"Reading text from "+state.pageCount+" page(s)…");
    $("#ptOcr",root).style.display="none";
    return pdfxLoadJs().then(function(pdfjs){
      return pdfjs.getDocument({data:state.bytes.slice()}).promise.then(function(doc){
        var texts=[],chain=Promise.resolve();
        for(var i=1;i<=doc.numPages;i++){
          (function(n){
            chain=chain.then(function(){
              return doc.getPage(n).then(pageText).then(function(t){texts[n-1]=t});
            });
          })(i);
        }
        return chain.then(function(){
          if(doc.destroy)doc.destroy();
          var emptyPages=[];
          texts.forEach(function(t,i){if(!t||!t.trim())emptyPages.push(i+1)});
          lastText=texts.map(function(t,i){
            return "--- Page "+(i+1)+" ---\n"+(t||"(no embedded text on this page)");
          }).join("\n\n");
          $("#ptText",root).value=lastText;
          var words=texts.join(" ").split(/\s+/).filter(Boolean).length;
          var chars=texts.join("").length;
          $("#ptOut",root).innerHTML=b4Kv([
            ["Pages",String(state.pageCount)],
            ["Words extracted",words.toLocaleString("en-US")],
            ["Characters",chars.toLocaleString("en-US")],
            ["Pages with no text",emptyPages.length?emptyPages.join(", "):"none"]
          ]);
          $("#ptCopy",root).disabled=!chars;
          $("#ptDownload",root).disabled=!chars;
          if(chars<20){
            $("#ptOcr",root).style.display="";
            pdfxStatus(root,"⚠ Almost no embedded text found — this PDF is likely scanned or made of page images. Convert a page with PDF to JPG, then read it with Image to Text (OCR).","err");
          }else if(emptyPages.length){
            pdfxStatus(root,"✓ Extracted "+words.toLocaleString("en-US")+" words from "
              +state.pageCount+" pages. Page(s) "+emptyPages.join(", ")
              +" had no embedded text (likely scanned images).","ok");
          }else{
            pdfxStatus(root,"✓ Extracted "+words.toLocaleString("en-US")+" words from all "
              +state.pageCount+" pages. Copy it or download the .txt file.","ok");
          }
        });
      });
    }).catch(function(e){pdfxStatus(root,pdfxErrText(e),"err")});
  }
  pdfxAction(root,$("#ptGo",root),function(){
    var state=api.getState();if(!state)return;
    return extract(state);
  });
  $("#ptCopy",root).addEventListener("click",function(){
    var v=$("#ptText",root).value;
    if(v)copyText(v,"PDF text copied ✓");
  });
  $("#ptDownload",root).addEventListener("click",function(){
    var state=api.getState();
    var v=$("#ptText",root).value;
    if(!v)return;
    downloadText(v,pdfxBase(state?state.name:"pdf")+"-text.txt");
    pdfxStatus(root,"✓ Text file downloaded ("+fmtBytes(new Blob([v]).size)+").","ok");
  });
  $("#ptOcr",root).addEventListener("click",function(){openTool("image-to-text")});
};

BUILDERS["sign-pdf"]=function(root){
  var strokes=[],current=null,typedName="";
  var place={xPct:62,yPct:78,wPct:30}; /* top-left of signature, % of page */
  var previewUrl=null,sigUrl=null,previewPageSize=null;
  var api=pdfxShell(root,{
    step2:"Your signature & placement",
    hint:"Add a PDF, draw or type your signature, drag it into place on the preview, then download. This places your signature image on the PDF — it is not a certified e-signature service, and nothing is uploaded or stored.",
    controls:'<div class="sig-wrap"><canvas id="sgCanvas" width="900" height="360" aria-label="Signature drawing area"></canvas></div>'
      +'<div class="cols" style="margin-top:14px">'
      +'<div><label class="flabel" for="sgName">…or type your name</label>'
      +'<input class="inp" id="sgName" type="text" placeholder="Type name, then tap Use Typed Name" maxlength="60"></div>'
      +'<div><label class="flabel" for="sgColor">Pen colour</label>'
      +'<input class="inp" id="sgColor" type="color" value="#14201a" style="height:52px;padding:6px"></div></div>'
      +'<div class="row mt"><button class="btn" id="sgTyped">✍ Use Typed Name</button>'
      +'<button class="btn" id="sgSampleSig">▶ Try a sample signature</button>'
      +'<button class="btn" id="sgUndo" disabled>↩ Undo</button>'
      +'<button class="btn" id="sgClearSig">Clear signature</button></div>'
      +'<div class="cols" style="margin-top:16px">'
      +'<div><label class="flabel" for="sgPage">Sign on page</label>'
      +'<input class="inp" id="sgPage" type="number" min="1" step="1" value="1"></div>'
      +'<div><label class="flabel" for="sgPos">Position preset</label>'
      +'<select class="inp" id="sgPos"><option value="bottom-right" selected>Bottom right</option>'
      +'<option value="bottom-left">Bottom left</option>'
      +'<option value="bottom-center">Bottom centre</option>'
      +'<option value="center">Centre</option>'
      +'<option value="top-right">Top right</option></select></div></div>'
      +'<div style="margin-top:12px"><label class="flabel" for="sgWidth">Signature width: <span id="sgWidthVal">30</span>% of page</label>'
      +'<input type="range" id="sgWidth" min="12" max="60" step="1" value="30"></div>'
      +'<div class="sign-preview" id="sgPreview" style="display:none">'
      +'<img id="sgPageImg" alt="Preview of the page to sign">'
      +'<img id="sgSigImg" alt="Your signature — drag to position" draggable="false"></div>'
      +'<p class="status" id="sgPreviewHint" style="display:none">Drag the signature on the preview to place it exactly. Signing a rotated page may place it approximately — check the downloaded file.</p>'
      +'<div class="row mt"><button class="btn primary" id="sgGo" data-px-need disabled>✍ Sign &amp; Download PDF</button></div>',
    onReady:function(state){
      $("#sgPage",root).max=state.pageCount;
      if(parseInt($("#sgPage",root).value,10)>state.pageCount)
        $("#sgPage",root).value=state.pageCount;
      refreshPreview();
      updateGo();
    },
    onClear:function(){
      $("#sgPreview",root).style.display="none";
      $("#sgPreviewHint",root).style.display="none";
      updateGo();
    }
  });
  var canvas=$("#sgCanvas",root),ctx=canvas.getContext("2d");
  ctx.lineCap="round";ctx.lineJoin="round";
  function hasSig(){return strokes.length>0||!!typedName}
  function updateGo(){
    $("#sgGo",root).disabled=!(api.getState()&&hasSig());
    $("#sgUndo",root).disabled=!strokes.length&&!typedName;
  }
  function redraw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    strokes.forEach(function(s){
      if(s.points.length<2){
        ctx.fillStyle=s.color;ctx.beginPath();
        ctx.arc(s.points[0].x,s.points[0].y,s.width/2,0,7);ctx.fill();return;
      }
      ctx.strokeStyle=s.color;ctx.lineWidth=s.width;
      ctx.beginPath();ctx.moveTo(s.points[0].x,s.points[0].y);
      for(var i=1;i<s.points.length;i++)ctx.lineTo(s.points[i].x,s.points[i].y);
      ctx.stroke();
    });
    if(typedName){
      ctx.fillStyle=$("#sgColor",root).value;
      ctx.font="italic 104px Georgia, 'Times New Roman', serif";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(typedName,canvas.width/2,canvas.height/2-10,canvas.width-60);
      ctx.strokeStyle=$("#sgColor",root).value;ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(190,292);
      ctx.bezierCurveTo(360,318,560,262,720,290);ctx.stroke();
    }
    updateSigPreview();
    updateGo();
  }
  function updateSigPreview(){
    if(!hasSig()){
      $("#sgSigImg",root).style.display="none";return;
    }
    canvas.toBlob(function(b){
      if(!b)return;
      if(sigUrl)URL.revokeObjectURL(sigUrl);
      sigUrl=URL.createObjectURL(b);
      var img=$("#sgSigImg",root);
      img.src=sigUrl;img.style.display="block";
      positionSig();
    },"image/png");
  }
  function positionSig(){
    var img=$("#sgSigImg",root);
    img.style.left=place.xPct+"%";
    img.style.top=place.yPct+"%";
    img.style.width=place.wPct+"%";
  }
  function pos(e){
    var r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*canvas.width/r.width,
      y:(e.clientY-r.top)*canvas.height/r.height};
  }
  canvas.addEventListener("pointerdown",function(e){
    e.preventDefault();canvas.setPointerCapture(e.pointerId);
    typedName="";
    current={color:$("#sgColor",root).value,width:4.5,points:[pos(e)]};
    strokes.push(current);redraw();
  });
  canvas.addEventListener("pointermove",function(e){
    if(!current)return;e.preventDefault();
    current.points.push(pos(e));redraw();
  });
  ["pointerup","pointercancel"].forEach(function(ev){
    canvas.addEventListener(ev,function(){current=null;redraw()});
  });
  $("#sgTyped",root).addEventListener("click",function(){
    var name=$("#sgName",root).value.trim();
    if(!name){pdfxStatus(root,"✗ Type your name first, or draw your signature in the box.","err");return}
    typedName=name;strokes=[];redraw();
    pdfxStatus(root,"✓ Typed signature ready for “"+name+"”. Now place it on the preview.","ok");
  });
  $("#sgSampleSig",root).addEventListener("click",function(){
    typedName="Alex Morgan";strokes=[];
    $("#sgName",root).value="Alex Morgan";
    redraw();
    pdfxStatus(root,"✓ Sample signature ready. Add a PDF (or the sample PDF) and drag it into place.","ok");
  });
  $("#sgUndo",root).addEventListener("click",function(){
    if(typedName)typedName="";else strokes.pop();
    redraw();
  });
  $("#sgClearSig",root).addEventListener("click",function(){
    strokes=[];typedName="";redraw();toast("Signature cleared");
  });
  $("#sgColor",root).addEventListener("input",redraw);
  $("#sgWidth",root).addEventListener("input",function(){
    $("#sgWidthVal",root).textContent=this.value;
    place.wPct=parseFloat(this.value);
    place.xPct=Math.min(place.xPct,100-place.wPct);
    positionSig();
  });
  $("#sgPos",root).addEventListener("change",function(){
    var w=place.wPct;
    var presets={
      "bottom-right":{x:96-w,y:80},"bottom-left":{x:4,y:80},
      "bottom-center":{x:(100-w)/2,y:80},"center":{x:(100-w)/2,y:44},
      "top-right":{x:96-w,y:6}
    };
    var p=presets[this.value]||presets["bottom-right"];
    place.xPct=p.x;place.yPct=p.y;positionSig();
  });
  $("#sgPage",root).addEventListener("change",refreshPreview);
  /* Drag signature on preview */
  (function(){
    var img=$("#sgSigImg",root),dragging=null;
    img.addEventListener("pointerdown",function(e){
      e.preventDefault();
      img.setPointerCapture(e.pointerId);
      var box=$("#sgPreview",root).getBoundingClientRect();
      dragging={dx:e.clientX-box.left-place.xPct/100*box.width,
        dy:e.clientY-box.top-place.yPct/100*box.height,box:box};
    });
    img.addEventListener("pointermove",function(e){
      if(!dragging)return;e.preventDefault();
      var box=dragging.box;
      place.xPct=Math.max(0,Math.min(100-place.wPct,
        (e.clientX-box.left-dragging.dx)/box.width*100));
      var sigH=img.getBoundingClientRect().height/box.height*100;
      place.yPct=Math.max(0,Math.min(100-sigH,
        (e.clientY-box.top-dragging.dy)/box.height*100));
      positionSig();
    });
    ["pointerup","pointercancel"].forEach(function(ev){
      img.addEventListener(ev,function(){dragging=null});
    });
  })();
  function refreshPreview(){
    var state=api.getState();if(!state)return;
    var pageNum=parseInt($("#sgPage",root).value,10);
    if(isNaN(pageNum)||pageNum<1)pageNum=1;
    if(pageNum>state.pageCount)pageNum=state.pageCount;
    $("#sgPage",root).value=pageNum;
    pdfxLoadJs().then(function(pdfjs){
      return pdfjs.getDocument({data:state.bytes.slice()}).promise.then(function(doc){
        return doc.getPage(pageNum).then(function(page){
          var base=page.getViewport({scale:1});
          previewPageSize={w:base.width,h:base.height};
          return pdfxRenderPage(pdfjs,doc,pageNum,Math.min(1.4,760/base.width));
        }).then(function(r){
          return new Promise(function(res){
            r.canvas.toBlob(function(b){res(b)},"image/jpeg",0.85);
          }).then(function(blob){
            if(!blob)return;
            if(previewUrl)URL.revokeObjectURL(previewUrl);
            previewUrl=URL.createObjectURL(blob);
            $("#sgPageImg",root).src=previewUrl;
            $("#sgPreview",root).style.display="block";
            $("#sgPreviewHint",root).style.display="block";
            positionSig();updateSigPreview();
            if(doc.destroy)doc.destroy();
          });
        });
      });
    }).catch(function(){/* preview is a helper; signing still works by preset */});
  }
  pdfxAction(root,$("#sgGo",root),function(){
    var state=api.getState();if(!state)return;
    if(!hasSig())throw pdfxUserErr("Draw your signature or type your name first.");
    var pageNum=parseInt($("#sgPage",root).value,10);
    if(isNaN(pageNum)||pageNum<1||pageNum>state.pageCount)
      throw pdfxUserErr("Choose a page between 1 and "+state.pageCount+".");
    pdfxStatus(root,"Signing page "+pageNum+"…");
    return new Promise(function(res){
      canvas.toBlob(function(b){res(b)},"image/png");
    }).then(function(blob){
      if(!blob)throw new Error("signature-render-failed");
      return blob.arrayBuffer();
    }).then(function(buf){
      return pdfxOpen(state).then(function(o){
        return o.doc.embedPng(new Uint8Array(buf)).then(function(im){
          var page=o.doc.getPage(pageNum-1);
          var box=page.getCropBox();
          var w=box.width*place.wPct/100;
          var h=w*(canvas.height/canvas.width);
          var x=box.x+box.width*place.xPct/100;
          var y=box.y+box.height*(1-place.yPct/100)-h;
          page.drawImage(im,{x:x,y:y,width:w,height:h});
          return pdfxSaveDownload(o.doc,pdfxBase(state.name)+"-signed.pdf",root,
            "✓ Signed PDF downloaded: signature placed on page "+pageNum
            +" of "+state.pageCount);
        });
      });
    });
  });
  redraw();
};



/* ---------- builders: developer/data/design batch (86) ---------- */
function ntPanel(root,html){root.innerHTML='<div class="panel">'+html+'</div>'}
function ntStatus(root,id,msg,ok){var s=$("#"+id,root);if(s){s.className="status"+(ok===true?" ok":ok===false?" err":"");s.textContent=msg}}
function ntCopyBtn(root,id,get){var b=$("#"+id,root);if(b)b.addEventListener("click",function(){var v=get();if(v)copyText(v);else toast("Nothing to copy yet")})}
function parseCSV(text){
  var rows=[],row=[],cur="",q=false,i,c;
  text=String(text||"").replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  for(i=0;i<text.length;i++){c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"'&&cur==="")q=true;
    else if(c===","){row.push(cur);cur=""}
    else if(c==="\n"){row.push(cur);cur="";rows.push(row);row=[]}
    else cur+=c;}
  if(cur!==""||row.length){row.push(cur);rows.push(row)}
  return rows.filter(function(r){return r.length>1||String(r[0]).trim()!==""});
}
function csvCell(v){v=v==null?"":String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function csvVal(v){if(v==="")return "";if(/^-?\d+(\.\d+)?$/.test(v))return Number(v);if(v==="true")return true;if(v==="false")return false;if(v==="null")return null;return v}
BUILDERS["csv-to-json"]=function(root){
  ntPanel(root,'<label class="flabel" for="cjIn">CSV input</label><textarea class="inp mono" id="cjIn" style="min-height:150px">name,age,city\n"Ana, A.",28,Dhaka\nBen,34,Berlin</textarea>'
   +'<label class="checkrow"><input type="checkbox" id="cjHead" checked> First row is header</label>'
   +'<div class="row mt"><button class="btn primary" id="cjGo">Convert to JSON</button><label class="btn" for="cjFile">📁 Load .csv</label><input type="file" id="cjFile" accept=".csv,text/csv,text/plain" hidden></div>'
   +'<p class="status" id="cjSt"></p><label class="flabel" for="cjOut">JSON result</label><textarea class="inp mono" id="cjOut" style="min-height:150px" readonly></textarea>'
   +'<div class="row mt"><button class="btn dark" id="cjCopy">📋 Copy</button><button class="btn" id="cjDl">⬇ Download .json</button></div>');
  function go(){try{var rows=parseCSV($("#cjIn",root).value);if(!rows.length)throw new Error("No CSV rows found.");
    var out;
    if($("#cjHead",root).checked){var head=rows[0].map(function(h,i){return String(h).trim()||("col"+(i+1))});
      out=rows.slice(1).map(function(r){var o={};head.forEach(function(h,i){o[h]=csvVal(r[i]==null?"":r[i])});return o});}
    else out=rows.map(function(r){return r.map(csvVal)});
    $("#cjOut",root).value=JSON.stringify(out,null,2);
    ntStatus(root,"cjSt","✓ Converted "+out.length+" row"+(out.length===1?"":"s"),true);
  }catch(e){$("#cjOut",root).value="";ntStatus(root,"cjSt","✗ "+e.message,false)}}
  $("#cjGo",root).addEventListener("click",go);go();
  $("#cjFile",root).addEventListener("change",function(){var f=this.files[0];if(f)f.text().then(function(t){$("#cjIn",root).value=t;go()})});
  ntCopyBtn(root,"cjCopy",function(){return $("#cjOut",root).value});
  $("#cjDl",root).addEventListener("click",function(){if($("#cjOut",root).value)downloadBlob(new Blob([$("#cjOut",root).value],{type:"application/json"}),"data.json")});
};
BUILDERS["json-to-csv"]=function(root){
  ntPanel(root,'<label class="flabel" for="jcIn">JSON input (array of objects)</label><textarea class="inp mono" id="jcIn" style="min-height:150px">[{"name":"Ana, A.","age":28},{"name":"Ben","age":34,"city":"Berlin"}]</textarea>'
   +'<div class="row mt"><button class="btn primary" id="jcGo">Convert to CSV</button></div><p class="status" id="jcSt"></p>'
   +'<label class="flabel" for="jcOut">CSV result</label><textarea class="inp mono" id="jcOut" style="min-height:150px" readonly></textarea>'
   +'<div class="row mt"><button class="btn dark" id="jcCopy">📋 Copy</button><button class="btn" id="jcDl">⬇ Download .csv</button></div>');
  function go(){try{var data=JSON.parse($("#jcIn",root).value);
    if(!Array.isArray(data)||!data.length)throw new Error("Paste a JSON array with at least one item.");
    var cols=[];data.forEach(function(r){if(r&&typeof r==="object"&&!Array.isArray(r))Object.keys(r).forEach(function(k){if(cols.indexOf(k)<0)cols.push(k)})});
    if(!cols.length)throw new Error("Items must be objects, like {\"name\":\"Ana\"}.");
    var lines=[cols.map(csvCell).join(",")];
    data.forEach(function(r){lines.push(cols.map(function(k){var v=r?r[k]:"";return csvCell(v&&typeof v==="object"?JSON.stringify(v):v)}).join(","))});
    $("#jcOut",root).value=lines.join("\n");
    ntStatus(root,"jcSt","✓ Converted "+data.length+" rows · "+cols.length+" columns",true);
  }catch(e){$("#jcOut",root).value="";ntStatus(root,"jcSt","✗ "+e.message,false)}}
  $("#jcGo",root).addEventListener("click",go);go();
  ntCopyBtn(root,"jcCopy",function(){return $("#jcOut",root).value});
  $("#jcDl",root).addEventListener("click",function(){if($("#jcOut",root).value)downloadBlob(new Blob([$("#jcOut",root).value],{type:"text/csv"}),"data.csv")});
};
BUILDERS["regex-tester"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="rxPat">Pattern</label><input class="inp mono" id="rxPat" value="\\b\\w+@\\w+\\.\\w+\\b"></div>'
   +'<div><label class="flabel" for="rxFlags">Flags</label><input class="inp mono" id="rxFlags" value="gi" maxlength="8"></div></div>'
   +'<label class="flabel" for="rxText" style="margin-top:14px">Test text</label><textarea class="inp" id="rxText" style="min-height:110px">Contact ana@example.com or ben@test.org for details.</textarea>'
   +'<p class="status" id="rxSt"></p><label class="flabel">Highlighted matches</label><div class="panel" id="rxHi" style="white-space:pre-wrap;word-break:break-word"></div>'
   +'<label class="flabel" style="margin-top:14px">Matches</label><div id="rxList"></div>');
  function go(){var pat=$("#rxPat",root).value,flags=$("#rxFlags",root).value.replace(/[^gimsuy]/g,""),text=$("#rxText",root).value;
    try{if(flags.indexOf("g")<0)flags+="g";var re=new RegExp(pat,flags),ms=[],m,guard=0;
      while((m=re.exec(text))&&guard++<500){ms.push(m);if(m[0]==="")re.lastIndex++}
      var hi="",last=0;ms.forEach(function(mm){hi+=esc(text.slice(last,mm.index))+"<mark>"+esc(mm[0])+"</mark>";last=mm.index+mm[0].length});
      hi+=esc(text.slice(last));$("#rxHi",root).innerHTML=hi||esc(text);
      $("#rxList",root).innerHTML=ms.length?ms.map(function(mm,i){return '<div class="find"><span class="mono">'+(i+1)+". "+esc(mm[0])+(mm.length>1?" · groups: "+mm.slice(1).map(function(g){return esc(g==null?"(none)":g)}).join(", "):"")+'</span><span class="tag">at '+mm.index+"</span></div>"}).join(""):'<p class="status">No matches.</p>';
      ntStatus(root,"rxSt","✓ "+ms.length+" match"+(ms.length===1?"":"es"),true);
    }catch(e){$("#rxHi",root).textContent=text;$("#rxList",root).innerHTML="";ntStatus(root,"rxSt","✗ Invalid pattern: "+e.message,false)}}
  ["rxPat","rxFlags","rxText"].forEach(function(id){$("#"+id,root).addEventListener("input",go)});go();
};
function b64urlDecode(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var bin=atob(s),b=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return new TextDecoder().decode(b)}
BUILDERS["jwt-decoder"]=function(root){
  ntPanel(root,'<label class="flabel" for="jwtIn">JWT token</label><textarea class="inp mono" id="jwtIn" style="min-height:110px" placeholder="eyJhbGciOi…">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJuYW1lIjoiQW5hIiwiZXhwIjo0MTAyNDQ0ODAwfQ.signature-not-verified</textarea>'
   +'<div class="row mt"><button class="btn primary" id="jwtGo">Decode</button></div><p class="status" id="jwtSt"></p>'
   +'<div class="cols"><div><label class="flabel">Header</label><pre class="mono-out" id="jwtHead"></pre></div>'
   +'<div><label class="flabel">Payload</label><pre class="mono-out" id="jwtPay"></pre></div></div>'
   +'<p class="status">⚠ Signature is NOT verified. Never paste live production tokens into any website.</p>');
  function go(){try{var parts=$("#jwtIn",root).value.trim().split(".");
    if(parts.length!==3)throw new Error("A JWT has 3 parts separated by dots.");
    var head=JSON.parse(b64urlDecode(parts[0])),pay=JSON.parse(b64urlDecode(parts[1]));
    $("#jwtHead",root).textContent=JSON.stringify(head,null,2);
    $("#jwtPay",root).textContent=JSON.stringify(pay,null,2);
    var msg="✓ Decoded locally · algorithm: "+(head.alg||"unknown");
    if(pay.exp){var d=new Date(pay.exp*1000);msg+=" · expires "+d.toLocaleString()+(d.getTime()<Date.now()?" (EXPIRED)":" (still valid)")}
    ntStatus(root,"jwtSt",msg,true);
  }catch(e){$("#jwtHead",root).textContent="";$("#jwtPay",root).textContent="";ntStatus(root,"jwtSt","✗ "+e.message,false)}}
  $("#jwtGo",root).addEventListener("click",go);go();
};
BUILDERS["hash-generator"]=function(root){
  ntPanel(root,'<label class="flabel" for="hsIn">Text to hash</label><textarea class="inp" id="hsIn" style="min-height:90px">Hello, ToolSpy!</textarea>'
   +'<div class="row mt"><label class="btn" for="hsFile">📁 Hash a file instead</label><input type="file" id="hsFile" hidden></div>'
   +'<p class="status" id="hsSt"></p><div id="hsOut"></div>');
  var algos=["SHA-1","SHA-256","SHA-384","SHA-512"];
  function render(buf,label){
    if(!crypto||!crypto.subtle){ntStatus(root,"hsSt","✗ This browser context cannot use Web Crypto. Open the tool over HTTPS.",false);return}
    Promise.all(algos.map(function(a){return crypto.subtle.digest(a,buf).then(function(h){
      return [a,Array.prototype.map.call(new Uint8Array(h),function(b){return ("0"+b.toString(16)).slice(-2)}).join("")];})}))
    .then(function(rows){
      $("#hsOut",root).innerHTML=rows.map(function(r){return '<div class="find"><span class="mono" style="word-break:break-all"><b>'+r[0]+"</b><br>"+r[1]+'</span><button class="btn sm" data-copy="'+r[1]+'">Copy</button></div>'}).join("");
      wireCopyButtons(root);ntStatus(root,"hsSt","✓ Hashed "+label+" locally",true);
    }).catch(function(e){ntStatus(root,"hsSt","✗ "+e.message,false)});
  }
  function fromText(){render(new TextEncoder().encode($("#hsIn",root).value),"text")}
  $("#hsIn",root).addEventListener("input",fromText);fromText();
  $("#hsFile",root).addEventListener("change",function(){var f=this.files[0];if(f)f.arrayBuffer().then(function(b){render(b,"file “"+f.name+"” ("+fmtBytes(f.size)+")")})});
};
/* Minimal ZIP: store writer + store/deflate reader (no library needed). */
var CRC_TABLE=null;
function crc32(bytes){if(!CRC_TABLE){CRC_TABLE=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC_TABLE[n]=c>>>0}}
  var crc=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)crc=CRC_TABLE[(crc^bytes[i])&255]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0}
function zipStore(files){ /* files: [{name,bytes:Uint8Array}] -> Blob */
  var enc=new TextEncoder(),parts=[],central=[],offset=0;
  function u16(v){return [v&255,(v>>8)&255]} function u32(v){return [v&255,(v>>8)&255,(v>>16)&255,(v>>24)&255]}
  files.forEach(function(f){
    var name=enc.encode(f.name),crc=crc32(f.bytes),size=f.bytes.length;
    var local=new Uint8Array([].concat(u32(0x04034b50),u16(20),u16(0x800),u16(0),u16(0),u16(0x21),u32(crc),u32(size),u32(size),u16(name.length),u16(0)));
    parts.push(local,name,f.bytes);
    var cen=new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x800),u16(0),u16(0),u16(0x21),u32(crc),u32(size),u32(size),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset)));
    central.push(cen,name);offset+=local.length+name.length+size;
  });
  var cenSize=central.reduce(function(s,p){return s+p.length},0);
  var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cenSize),u32(offset),u16(0)));
  return new Blob(parts.concat(central,[end]),{type:"application/zip"});
}
function zipList(buf){
  var b=new Uint8Array(buf),dv=new DataView(buf),dec=new TextDecoder();
  var eocd=-1;for(var i=b.length-22;i>=Math.max(0,b.length-66000);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
  if(eocd<0)throw new Error("That does not look like a ZIP file.");
  var count=dv.getUint16(eocd+10,true),off=dv.getUint32(eocd+16,true),out=[];
  for(var n=0;n<count;n++){
    if(dv.getUint32(off,true)!==0x02014b50)break;
    var method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true),usize=dv.getUint32(off+24,true);
    var nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true);
    var lho=dv.getUint32(off+42,true),name=dec.decode(b.slice(off+46,off+46+nlen));
    out.push({name:name,method:method,csize:csize,usize:usize,lho:lho});
    off+=46+nlen+elen+clen;
  }
  return out;
}
function zipExtract(buf,entry){
  var b=new Uint8Array(buf),dv=new DataView(buf);
  var nlen=dv.getUint16(entry.lho+26,true),elen=dv.getUint16(entry.lho+28,true);
  var start=entry.lho+30+nlen+elen,data=b.slice(start,start+entry.csize);
  if(entry.method===0)return Promise.resolve(data);
  if(entry.method===8){
    if(typeof DecompressionStream==="undefined")return Promise.reject(new Error("This browser cannot inflate ZIP data. Try a newer browser."));
    var stream=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(stream).arrayBuffer().then(function(x){return new Uint8Array(x)});
  }
  return Promise.reject(new Error("Unsupported ZIP method "+entry.method+" (password or exotic compression)."));
}
BUILDERS["zip-creator"]=function(root){
  ntPanel(root,'<div class="drop" id="zcDrop" role="button" tabindex="0"><strong>📁 Tap to add files</strong><span>or drag &amp; drop multiple files here</span></div>'
   +'<input type="file" id="zcFile" multiple hidden><div id="zcList" style="margin-top:12px"></div>'
   +'<div class="row mt"><button class="btn primary" id="zcGo">Create ZIP</button><button class="btn" id="zcClear">Clear</button></div><p class="status" id="zcSt">No files yet.</p>');
  var files=[];
  function render(){$("#zcList",root).innerHTML=files.map(function(f,i){return '<div class="find"><span>'+esc(f.name)+' <small>('+fmtBytes(f.size)+')</small></span><button class="btn sm" data-rm="'+i+'">Remove</button></div>'}).join("");
    $$("[data-rm]",root).forEach(function(b){b.addEventListener("click",function(){files.splice(Number(b.getAttribute("data-rm")),1);render()})});
    ntStatus(root,"zcSt",files.length?files.length+" file(s) · "+fmtBytes(files.reduce(function(s,f){return s+f.size},0))+" total":"No files yet.",files.length?true:null)}
  function add(list){Array.prototype.forEach.call(list,function(f){files.push(f)});render()}
  var dz=$("#zcDrop",root),fi=$("#zcFile",root);
  dz.addEventListener("click",function(){fi.click()});
  fi.addEventListener("change",function(){add(fi.files);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){add(e.dataTransfer.files)});
  $("#zcClear",root).addEventListener("click",function(){files=[];render()});
  $("#zcGo",root).addEventListener("click",function(){
    if(!files.length){toast("Add files first");return}
    ntStatus(root,"zcSt","Building ZIP…");
    Promise.all(files.map(function(f){return f.arrayBuffer().then(function(b){return{name:f.name,bytes:new Uint8Array(b)}})}))
    .then(function(items){downloadBlob(zipStore(items),"toolspy-files.zip");ntStatus(root,"zcSt","✓ ZIP created with "+items.length+" files",true)})
    .catch(function(e){ntStatus(root,"zcSt","✗ "+e.message,false)});
  });
  render();
};
BUILDERS["zip-extractor"]=function(root){
  ntPanel(root,'<div class="drop" id="zeDrop" role="button" tabindex="0"><strong>📁 Tap to choose a .zip</strong><span>or drag &amp; drop it here</span></div>'
   +'<input type="file" id="zeFile" accept=".zip,application/zip" hidden><p class="status" id="zeSt"></p><div id="zeList"></div>');
  var buf=null,entries=[];
  function open(f){f.arrayBuffer().then(function(b){buf=b;
    try{entries=zipList(b).filter(function(e){return !/\/$/.test(e.name)});
      ntStatus(root,"zeSt","✓ "+entries.length+" file(s) inside “"+f.name+"”",true);
      $("#zeList",root).innerHTML=entries.map(function(e,i){return '<div class="find"><span>'+esc(e.name)+' <small>('+fmtBytes(e.usize)+')</small></span><button class="btn sm" data-dl="'+i+'">Download</button></div>'}).join("")
        +(entries.length?'<div class="row mt"><button class="btn primary" id="zeAll">Download all files</button></div>':"");
      $$("[data-dl]",root).forEach(function(btn){btn.addEventListener("click",function(){save(entries[Number(btn.getAttribute("data-dl"))])})});
      var all=$("#zeAll",root);if(all)all.addEventListener("click",function(){entries.forEach(function(e,i){setTimeout(function(){save(e)},i*350)})});
    }catch(err){entries=[];$("#zeList",root).innerHTML="";ntStatus(root,"zeSt","✗ "+err.message,false)}
  })}
  function save(e){zipExtract(buf,e).then(function(bytes){
      downloadBlob(new Blob([bytes]),e.name.split("/").pop()||"file");
    }).catch(function(err){ntStatus(root,"zeSt","✗ "+e.name+": "+err.message,false)})}
  var dz=$("#zeDrop",root),fi=$("#zeFile",root);
  dz.addEventListener("click",function(){fi.click()});
  fi.addEventListener("change",function(){if(fi.files[0])open(fi.files[0]);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){if(e.dataTransfer.files[0])open(e.dataTransfer.files[0])});
};
BUILDERS["batch-image"]=function(root){
  ntPanel(root,'<div class="drop" id="biDrop" role="button" tabindex="0"><strong>📁 Tap to add images</strong><span>or drag &amp; drop many images</span></div>'
   +'<input type="file" id="biFile" accept="image/*" multiple hidden>'
   +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="biW">Max width (px, 0 = keep)</label><input class="inp" id="biW" type="number" value="1600" min="0"></div>'
   +'<div><label class="flabel" for="biFmt">Format</label><select class="inp" id="biFmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div>'
   +'<div><label class="flabel" for="biQ">Quality %</label><input class="inp" id="biQ" type="number" value="82" min="10" max="100"></div></div>'
   +'<div class="row mt"><button class="btn primary" id="biGo">Process &amp; Download ZIP</button></div><p class="status" id="biSt">No images yet.</p><div id="biList"></div>');
  var files=[];
  function render(){$("#biList",root).innerHTML=files.map(function(f){return '<div class="find"><span>'+esc(f.name)+' <small>('+fmtBytes(f.size)+')</small></span></div>'}).join("");
    ntStatus(root,"biSt",files.length?files.length+" image(s) ready":"No images yet.",files.length?true:null)}
  var dz=$("#biDrop",root),fi=$("#biFile",root);
  dz.addEventListener("click",function(){fi.click()});
  fi.addEventListener("change",function(){files=files.concat(Array.prototype.slice.call(fi.files));fi.value="";render()});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){files=files.concat(Array.prototype.slice.call(e.dataTransfer.files));render()});
  $("#biGo",root).addEventListener("click",function(){
    if(!files.length){toast("Add images first");return}
    var maxW=Number($("#biW",root).value)||0,fmt=$("#biFmt",root).value,q=Math.min(100,Math.max(10,Number($("#biQ",root).value)||82))/100;
    var ext=fmt==="image/png"?"png":fmt==="image/webp"?"webp":"jpg",done=0,failed=[];
    ntStatus(root,"biSt","Processing 0 / "+files.length+"…");
    Promise.all(files.map(function(f){
      return loadImage(f).then(function(r){
        var scale=maxW&&r.width>maxW?maxW/r.width:1;
        var c=imgToCanvas(r.img,Math.max(1,Math.round(r.width*scale)),Math.max(1,Math.round(r.height*scale)));
        if(fmt==="image/jpeg"){var c2=document.createElement("canvas");c2.width=c.width;c2.height=c.height;var x=c2.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(c,0,0);c=c2}
        return new Promise(function(res){c.toBlob(function(b){res(b)},fmt,q)}).then(function(blob){
          if(!blob)throw new Error("encode failed");
          return blob.arrayBuffer().then(function(b){
            done++;ntStatus(root,"biSt","Processing "+done+" / "+files.length+"…");
            return {name:f.name.replace(/\.[^.]+$/,"")+"."+ext,bytes:new Uint8Array(b)};
          });
        });
      }).catch(function(){failed.push(f.name);return null});
    })).then(function(items){
      items=items.filter(Boolean);
      if(!items.length){ntStatus(root,"biSt","✗ None of those files could be read as images.",false);return}
      downloadBlob(zipStore(items),"toolspy-images.zip");
      ntStatus(root,"biSt","✓ "+items.length+" image(s) in ZIP"+(failed.length?" · skipped: "+failed.join(", "):""),true);
    });
  });
  render();
};
BUILDERS["exif-remover"]=function(root){
  ntPanel(root,dropzoneHTML("exDrop","Choose a photo to clean")
   +'<p class="status" id="exSt"></p><div id="exInfo"></div>'
   +'<div class="row mt"><button class="btn primary" id="exGo" disabled>Download Clean Copy</button></div>');
  var current=null;
  wireDropzone(root,"exDrop",function(f){
    current=null;$("#exGo",root).disabled=true;
    f.arrayBuffer().then(function(buf){
      var meta=parseMetadata(buf,f);
      var rows=meta.rows.filter(function(r){return r[0]!=="File modified"});
      $("#exInfo",root).innerHTML=(rows.length?rows.map(function(r){return '<div class="find"><span><b>'+esc(r[0])+"</b>: "+esc(r[1])+"</span></div>"}).join("")
        :'<p class="status ok">✓ No EXIF metadata found in this file.</p>')
        +meta.notes.map(function(n){return '<p class="status">'+esc(n)+"</p>"}).join("");
      return loadImage(f);
    }).then(function(r){current={file:f,img:r.img};
      ntStatus(root,"exSt","Ready — clean copy will be rebuilt from pixels only ("+r.width+"×"+r.height+").",true);
      $("#exGo",root).disabled=false;
    }).catch(function(e){ntStatus(root,"exSt","✗ "+e.message,false)});
  });
  $("#exGo",root).addEventListener("click",function(){
    if(!current)return;
    var isPng=/png/i.test(current.file.type);
    var c=imgToCanvas(current.img,current.img.naturalWidth,current.img.naturalHeight);
    c.toBlob(function(b){
      if(!b){ntStatus(root,"exSt","✗ Could not encode the clean copy.",false);return}
      downloadBlob(b,current.file.name.replace(/\.[^.]+$/,"")+"-clean."+(isPng?"png":"jpg"));
      ntStatus(root,"exSt","✓ Clean copy downloaded — no EXIF, GPS or comments inside.",true);
    },isPng?"image/png":"image/jpeg",0.92);
  });
};
BUILDERS["gradient-generator"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="gr1">Colour 1</label><input class="inp" id="gr1" type="color" value="#65a30d"></div>'
   +'<div><label class="flabel" for="gr2">Colour 2</label><input class="inp" id="gr2" type="color" value="#0f766e"></div>'
   +'<div><label class="flabel" for="gr3">Colour 3 (optional)</label><input class="inp" id="gr3" type="color" value="#f59e0b"></div></div>'
   +'<label class="checkrow"><input type="checkbox" id="grUse3"> Use third colour</label>'
   +'<div class="cols"><div><label class="flabel" for="grType">Type</label><select class="inp" id="grType"><option value="linear">Linear</option><option value="radial">Radial</option></select></div>'
   +'<div><label class="flabel" for="grAng">Angle <span id="grAngV">135°</span></label><input class="inp" id="grAng" type="range" min="0" max="360" value="135"></div></div>'
   +'<div id="grPrev" style="height:180px;border-radius:14px;margin:14px 0;border:1px solid var(--line)"></div>'
   +'<label class="flabel" for="grCss">CSS</label><textarea class="inp mono" id="grCss" readonly style="min-height:70px"></textarea>'
   +'<div class="row mt"><button class="btn dark" id="grCopy">📋 Copy CSS</button><button class="btn" id="grPng">⬇ Download PNG</button><button class="btn" id="grRand">🎲 Random</button></div>');
  function css(){var cols=[$("#gr1",root).value,$("#gr2",root).value];
    if($("#grUse3",root).checked)cols.splice(1,0,$("#gr3",root).value);
    return $("#grType",root).value==="radial"?"radial-gradient(circle, "+cols.join(", ")+")"
      :"linear-gradient("+$("#grAng",root).value+"deg, "+cols.join(", ")+")"}
  function go(){$("#grAngV",root).textContent=$("#grAng",root).value+"°";
    $("#grPrev",root).style.background=css();
    $("#grCss",root).value="background: "+css()+";"}
  ["gr1","gr2","gr3","grUse3","grType","grAng"].forEach(function(id){$("#"+id,root).addEventListener("input",go)});go();
  ntCopyBtn(root,"grCopy",function(){return $("#grCss",root).value});
  $("#grRand",root).addEventListener("click",function(){
    ["gr1","gr2","gr3"].forEach(function(id){$("#"+id,root).value="#"+Math.floor(Math.random()*16777215).toString(16).padStart(6,"0")});go()});
  $("#grPng",root).addEventListener("click",function(){
    var c=document.createElement("canvas");c.width=1200;c.height=630;var x=c.getContext("2d");
    var cols=[$("#gr1",root).value,$("#gr2",root).value];if($("#grUse3",root).checked)cols.splice(1,0,$("#gr3",root).value);
    var g;
    if($("#grType",root).value==="radial"){g=x.createRadialGradient(600,315,50,600,315,700)}
    else{var a=(Number($("#grAng",root).value)-90)*Math.PI/180,dx=Math.cos(a)*700,dy=Math.sin(a)*700;
      g=x.createLinearGradient(600-dx,315-dy,600+dx,315+dy)}
    cols.forEach(function(col,i){g.addColorStop(cols.length===1?0:i/(cols.length-1),col)});
    x.fillStyle=g;x.fillRect(0,0,1200,630);
    c.toBlob(function(b){if(b)downloadBlob(b,"gradient.png")},"image/png");
  });
};
BUILDERS["timestamp-converter"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="tsIn">Unix timestamp</label><input class="inp mono" id="tsIn" inputmode="numeric"></div>'
   +'<div><label class="flabel" for="tsDate">Date &amp; time</label><input class="inp" id="tsDate" type="datetime-local"></div></div>'
   +'<div class="row mt"><button class="btn" id="tsNow">Use current time</button></div><div id="tsOut" style="margin-top:12px"></div>');
  function show(d){
    if(isNaN(d.getTime())){$("#tsOut",root).innerHTML='<p class="status err">✗ That is not a valid timestamp or date.</p>';return}
    var sec=Math.floor(d.getTime()/1000);
    var rows=[["Local time",d.toLocaleString()],["UTC",d.toUTCString()],["ISO 8601",d.toISOString()],["Seconds",String(sec)],["Milliseconds",String(d.getTime())]];
    $("#tsOut",root).innerHTML=rows.map(function(r){return '<div class="find"><span><b>'+r[0]+"</b><br><span class=\"mono\">"+esc(r[1])+'</span></span><button class="btn sm" data-copy="'+esc(r[1])+'">Copy</button></div>'}).join("");
    wireCopyButtons(root);
  }
  function fromTs(){var v=$("#tsIn",root).value.trim();if(!/^-?\d+$/.test(v)){show(new Date(NaN));return}
    var n=Number(v);show(new Date(Math.abs(n)>1e12?n:n*1000))}
  function fromDate(){var v=$("#tsDate",root).value;if(v){var d=new Date(v);$("#tsIn",root).value=Math.floor(d.getTime()/1000);show(d)}}
  $("#tsIn",root).addEventListener("input",fromTs);
  $("#tsDate",root).addEventListener("input",fromDate);
  $("#tsNow",root).addEventListener("click",function(){$("#tsIn",root).value=Math.floor(Date.now()/1000);fromTs()});
  $("#tsIn",root).value=Math.floor(Date.now()/1000);fromTs();
};
BUILDERS["cron-helper"]=function(root){
  ntPanel(root,'<label class="flabel" for="crIn">Cron expression (minute hour day month weekday)</label><input class="inp mono" id="crIn" value="30 9 * * 1-5">'
   +'<div class="row mt"><button class="btn" data-cr="* * * * *">Every minute</button><button class="btn" data-cr="0 0 * * *">Daily midnight</button><button class="btn" data-cr="0 9 * * 1">Mondays 9:00</button><button class="btn" data-cr="*/15 * * * *">Every 15 min</button></div>'
   +'<p class="status" id="crSt"></p><div id="crOut"></div>');
  var MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DOW=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function fieldVals(f,min,max){
    var out={};
    f.split(",").forEach(function(part){
      var step=1,range=part;
      if(part.indexOf("/")>-1){var sp=part.split("/");range=sp[0];step=Number(sp[1])}
      var lo,hi;
      if(range==="*"){lo=min;hi=max}
      else if(range.indexOf("-")>-1){var rp=range.split("-");lo=Number(rp[0]);hi=Number(rp[1])}
      else{lo=hi=Number(range)}
      if(isNaN(lo)||isNaN(hi)||isNaN(step)||step<1||lo<min||hi>max||lo>hi)throw new Error("Bad cron field: "+part);
      for(var v=lo;v<=hi;v+=step)out[v]=1;
    });
    return out;
  }
  function go(){try{
    var f=$("#crIn",root).value.trim().split(/\s+/);
    if(f.length!==5)throw new Error("Cron needs exactly 5 fields: minute hour day-of-month month day-of-week.");
    var mins=fieldVals(f[0],0,59),hrs=fieldVals(f[1],0,23),doms=fieldVals(f[2],1,31),mons=fieldVals(f[3],1,12),dows=fieldVals(f[4],0,7);
    if(dows[7])dows[0]=1;
    function descField(raw,vals,names,unit){
      if(raw==="*")return "every "+unit;
      var list=Object.keys(vals).map(Number).sort(function(a,b){return a-b});
      return unit+" "+list.map(function(v){return names?names[v%names.length]:v}).join(", ");
    }
    var explain="Runs at "+descField(f[0],mins,null,"minute")+", "+descField(f[1],hrs,null,"hour")+", "
      +descField(f[2],doms,null,"day-of-month")+", "+descField(f[3],mons,MON.map(function(m,i){return m}).reduce(function(o,m,i){o[i+1]=m;return o},[]),"month")+", "
      +descField(f[4],dows,DOW,"weekday")+".";
    var next=[],d=new Date();d.setSeconds(0,0);d.setMinutes(d.getMinutes()+1);
    var domRestricted=f[2]!=="*",dowRestricted=f[4]!=="*";
    for(var i=0;i<600000&&next.length<5;i++){
      var domOk=!!doms[d.getDate()],dowOk=!!dows[d.getDay()];
      var dayOk=domRestricted&&dowRestricted?(domOk||dowOk):(domOk&&dowOk);
      if(mins[d.getMinutes()]&&hrs[d.getHours()]&&mons[d.getMonth()+1]&&dayOk)next.push(new Date(d));
      d.setMinutes(d.getMinutes()+1);
    }
    $("#crOut",root).innerHTML='<div class="panel"><p style="margin:0">'+esc(explain)+'</p></div>'
      +'<label class="flabel" style="margin-top:14px">Next 5 runs (your timezone)</label>'
      +next.map(function(n){return '<div class="find"><span>'+esc(n.toLocaleString())+"</span></div>"}).join("");
    ntStatus(root,"crSt","✓ Valid cron expression",true);
  }catch(e){$("#crOut",root).innerHTML="";ntStatus(root,"crSt","✗ "+e.message,false)}}
  $("#crIn",root).addEventListener("input",go);
  $$("[data-cr]",root).forEach(function(b){b.addEventListener("click",function(){$("#crIn",root).value=b.getAttribute("data-cr");go()})});
  go();
};
BUILDERS["sql-formatter"]=function(root){
  ntPanel(root,'<label class="flabel" for="sqIn">SQL input</label><textarea class="inp mono" id="sqIn" style="min-height:140px">select id, name from users where age > 18 and city = \'Dhaka\' order by name limit 10;</textarea>'
   +'<div class="row mt"><button class="btn primary" id="sqGo">Format SQL</button></div>'
   +'<label class="flabel" for="sqOut" style="margin-top:14px">Formatted</label><textarea class="inp mono" id="sqOut" style="min-height:170px" readonly></textarea>'
   +'<div class="row mt"><button class="btn dark" id="sqCopy">📋 Copy</button></div>');
  function format(sql){
    var strings=[];
    sql=sql.replace(/'(?:[^']|'')*'/g,function(m){strings.push(m);return "\u0001"+(strings.length-1)+"\u0002"});
    sql=sql.replace(/\s+/g," ").trim();
    var kw=["SELECT","FROM","WHERE","GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET","INSERT INTO","VALUES","UPDATE","SET","DELETE FROM","CREATE TABLE","ALTER TABLE","DROP TABLE","LEFT JOIN","RIGHT JOIN","INNER JOIN","FULL JOIN","JOIN","ON","UNION ALL","UNION","AND","OR","NOT","IN","IS NULL","IS NOT NULL","LIKE","BETWEEN","CASE","WHEN","THEN","ELSE","END","AS","DISTINCT","COUNT","SUM","AVG","MAX","MIN"];
    kw.forEach(function(k){sql=sql.replace(new RegExp("\\b"+k.replace(/ /g,"\\s+")+"\\b","gi"),k)});
    ["FROM","WHERE","GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET","LEFT JOIN","RIGHT JOIN","INNER JOIN","FULL JOIN","JOIN","UNION ALL","UNION","VALUES","SET"].forEach(function(k){
      sql=sql.split(k+" ").join("\n"+k+" ");
    });
    sql=sql.replace(/\bAND\b/g,"\n  AND").replace(/\bOR\b/g,"\n  OR");
    sql=sql.replace(/^SELECT /,"SELECT\n  ").replace(/, /g,",\n  ");
    sql=sql.replace(/\u0001(\d+)\u0002/g,function(m,i){return strings[Number(i)]});
    return sql.trim();
  }
  function go(){$("#sqOut",root).value=format($("#sqIn",root).value)}
  $("#sqGo",root).addEventListener("click",go);go();
  ntCopyBtn(root,"sqCopy",function(){return $("#sqOut",root).value});
};
function yamlScalar(v){
  v=v.trim();
  if(v===""||v==="null"||v==="~")return null;
  if(v==="true")return true;if(v==="false")return false;
  if(/^-?\d+(\.\d+)?$/.test(v))return Number(v);
  if(/^".*"$/.test(v)){try{return JSON.parse(v)}catch(e){return v.slice(1,-1)}}
  if(/^'.*'$/.test(v))return v.slice(1,-1).replace(/''/g,"'");
  if(/^\[.*\]$/.test(v))return v.slice(1,-1).split(",").map(function(x){return yamlScalar(x)}).filter(function(x){return x!==""});
  return v;
}
function parseYAML(text){
  var lines=[];
  String(text).split("\n").forEach(function(raw){
    if(/^\s*#/.test(raw)||raw.trim()==="")return;
    var indent=raw.length-raw.replace(/^\s+/,"").length;
    lines.push({indent:indent,text:raw.trim()});
  });
  if(!lines.length)throw new Error("No YAML content found.");
  var pos=0;
  function parseBlock(indent){
    if(pos>=lines.length)return null;
    if(lines[pos].text.indexOf("- ")===0||lines[pos].text==="-"){
      var arr=[];
      while(pos<lines.length&&lines[pos].indent===indent&&(lines[pos].text.indexOf("- ")===0||lines[pos].text==="-")){
        var rest=lines[pos].text.replace(/^-\s?/,"");
        if(rest===""){pos++;arr.push(parseBlock(lines[pos]?lines[pos].indent:indent+2))}
        else if(/^[^:\s][^:]*:\s/.test(rest)||/^[^:\s][^:]*:$/.test(rest)){
          lines[pos]={indent:indent+2,text:rest};arr.push(parseBlock(indent+2));
        }else{arr.push(yamlScalar(rest));pos++}
      }
      return arr;
    }
    var obj={};
    while(pos<lines.length&&lines[pos].indent===indent){
      var m=lines[pos].text.match(/^([^:]+):\s?(.*)$/);
      if(!m)throw new Error("Cannot parse line: "+lines[pos].text);
      var key=m[1].trim().replace(/^["']|["']$/g,""),val=m[2];
      pos++;
      if(val===""){obj[key]=pos<lines.length&&lines[pos].indent>indent?parseBlock(lines[pos].indent):null}
      else obj[key]=yamlScalar(val);
    }
    return obj;
  }
  return parseBlock(lines[0].indent);
}
BUILDERS["yaml-to-json"]=function(root){
  ntPanel(root,'<label class="flabel" for="yIn">YAML input</label><textarea class="inp mono" id="yIn" style="min-height:170px">name: ToolSpy\nfree: true\ntools:\n  - ocr\n  - spy-mode\nlimits:\n  uploads: 0\n  signups: 0</textarea>'
   +'<div class="row mt"><button class="btn primary" id="yGo">Convert to JSON</button></div><p class="status" id="ySt"></p>'
   +'<label class="flabel" for="yOut">JSON result</label><textarea class="inp mono" id="yOut" style="min-height:170px" readonly></textarea>'
   +'<div class="row mt"><button class="btn dark" id="yCopy">📋 Copy</button><button class="btn" id="yDl">⬇ Download .json</button></div>');
  function go(){try{$("#yOut",root).value=JSON.stringify(parseYAML($("#yIn",root).value),null,2);
      ntStatus(root,"ySt","✓ Converted locally",true);
    }catch(e){$("#yOut",root).value="";ntStatus(root,"ySt","✗ "+e.message,false)}}
  $("#yGo",root).addEventListener("click",go);go();
  ntCopyBtn(root,"yCopy",function(){return $("#yOut",root).value});
  $("#yDl",root).addEventListener("click",function(){if($("#yOut",root).value)downloadBlob(new Blob([$("#yOut",root).value],{type:"application/json"}),"data.json")});
};
function mdInline(s){
  s=esc(s);
  s=s.replace(/`([^`]+)`/g,"<code>$1</code>");
  s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>");
  s=s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s;
}
function mdRender(md){
  var lines=String(md).split("\n"),out=[],inList=false,inCode=false,code=[];
  function closeList(){if(inList){out.push("</ul>");inList=false}}
  lines.forEach(function(line){
    if(/^```/.test(line)){if(inCode){out.push("<pre><code>"+esc(code.join("\n"))+"</code></pre>");code=[];inCode=false}else{closeList();inCode=true}return}
    if(inCode){code.push(line);return}
    var h=line.match(/^(#{1,6})\s+(.*)$/);
    if(h){closeList();out.push("<h"+h[1].length+">"+mdInline(h[2])+"</h"+h[1].length+">");return}
    if(/^\s*[-*]\s+/.test(line)){if(!inList){out.push("<ul>");inList=true}out.push("<li>"+mdInline(line.replace(/^\s*[-*]\s+/,""))+"</li>");return}
    closeList();
    if(/^>\s?/.test(line)){out.push("<blockquote>"+mdInline(line.replace(/^>\s?/,""))+"</blockquote>");return}
    if(line.trim()==="")return;
    out.push("<p>"+mdInline(line)+"</p>");
  });
  closeList();if(inCode)out.push("<pre><code>"+esc(code.join("\n"))+"</code></pre>");
  return out.join("\n");
}
BUILDERS["markdown-preview"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="mdIn">Markdown</label><textarea class="inp mono" id="mdIn" style="min-height:240px"># Hello ToolSpy\n\nWrite **bold**, *italic* and `code`.\n\n- First point\n- Second point\n\n> A wise quote\n\n[Visit ToolSpy](https://toolspy-tools.blogspot.com/)</textarea></div>'
   +'<div><label class="flabel">Preview</label><div class="panel" id="mdOut" style="min-height:240px"></div></div></div>'
   +'<div class="row mt"><button class="btn dark" id="mdCopy">📋 Copy HTML</button></div>');
  function go(){$("#mdOut",root).innerHTML=mdRender($("#mdIn",root).value)}
  $("#mdIn",root).addEventListener("input",go);go();
  ntCopyBtn(root,"mdCopy",function(){return mdRender($("#mdIn",root).value)});
};
BUILDERS["image-to-base64"]=function(root){
  ntPanel(root,dropzoneHTML("ibDrop","Choose an image to encode")
   +'<p class="status" id="ibSt"></p><div id="ibPrev"></div>'
   +'<label class="flabel" for="ibOut" style="margin-top:12px">Data URI</label><textarea class="inp mono" id="ibOut" style="min-height:110px" readonly></textarea>'
   +'<div class="row mt"><button class="btn dark" id="ibCopy">📋 Copy Data URI</button><button class="btn" id="ibHtml">📋 Copy &lt;img&gt; Tag</button><button class="btn" id="ibCss">📋 Copy CSS</button></div>');
  wireDropzone(root,"ibDrop",function(f){
    var reader=new FileReader();
    reader.onload=function(){
      $("#ibOut",root).value=reader.result;
      $("#ibPrev",root).innerHTML='<img alt="Preview" src="'+reader.result+'" style="max-width:220px;max-height:160px;border-radius:10px">';
      ntStatus(root,"ibSt","✓ Encoded "+f.name+" ("+fmtBytes(f.size)+" → "+reader.result.length.toLocaleString()+" characters)",true);
    };
    reader.onerror=function(){ntStatus(root,"ibSt","✗ Could not read that file.",false)};
    reader.readAsDataURL(f);
  });
  ntCopyBtn(root,"ibCopy",function(){return $("#ibOut",root).value});
  ntCopyBtn(root,"ibHtml",function(){var v=$("#ibOut",root).value;return v?'<img src="'+v+'" alt="">':""});
  ntCopyBtn(root,"ibCss",function(){var v=$("#ibOut",root).value;return v?'background-image: url("'+v+'");':""});
};
function hexRGB(h){h=h.replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
  return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function luminance(rgb){var c=rgb.map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});
  return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]}
BUILDERS["contrast-checker"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="ccFg">Text colour</label><input class="inp" id="ccFg" type="color" value="#14201a"></div>'
   +'<div><label class="flabel" for="ccBg">Background colour</label><input class="inp" id="ccBg" type="color" value="#ffffff"></div></div>'
   +'<div id="ccPrev" style="border-radius:14px;padding:26px;margin:14px 0;border:1px solid var(--line)"><div style="font-size:26px;font-weight:800">Large heading text</div><p style="margin:8px 0 0">Normal body text looks like this. Readable contrast helps everyone.</p></div>'
   +'<div id="ccOut"></div>');
  function go(){
    var fg=$("#ccFg",root).value,bg=$("#ccBg",root).value;
    var prev=$("#ccPrev",root);prev.style.background=bg;prev.style.color=fg;
    var l1=luminance(hexRGB(fg)),l2=luminance(hexRGB(bg));
    var ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
    function badge(label,need){var ok=ratio>=need;return '<div class="find"><span><b>'+label+"</b> needs "+need+":1</span><span class=\"tag\">"+(ok?"✓ PASS":"✗ FAIL")+"</span></div>"}
    $("#ccOut",root).innerHTML='<p class="big-out" style="text-align:center">'+ratio.toFixed(2)+':1</p>'
      +badge("AA normal text",4.5)+badge("AA large text",3)+badge("AAA normal text",7)+badge("AAA large text",4.5);
  }
  ["ccFg","ccBg"].forEach(function(id){$("#"+id,root).addEventListener("input",go)});go();
};
BUILDERS["wifi-qr-generator"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="wfSsid">Network name (SSID)</label><input class="inp" id="wfSsid" value="MyHomeWiFi"></div>'
   +'<div><label class="flabel" for="wfPass">Password</label><input class="inp" id="wfPass" value="welcome123"></div>'
   +'<div><label class="flabel" for="wfSec">Security</label><select class="inp" id="wfSec"><option value="WPA">WPA / WPA2</option><option value="WEP">WEP</option><option value="nopass">Open (no password)</option></select></div></div>'
   +'<label class="checkrow"><input type="checkbox" id="wfHidden"> Hidden network</label>'
   +'<div class="row mt"><button class="btn primary" id="wfGo">Generate QR Code</button></div><p class="status" id="wfSt"></p>'
   +'<div id="wfOut" style="text-align:center;margin-top:10px"></div>'
   +'<div class="row mt" style="justify-content:center"><button class="btn dark" id="wfDl" disabled>⬇ Download PNG</button></div>'
   +'<p class="status">Your password never leaves this device — it is only inside the QR image you download.</p>');
  var canvas=null;
  function escWifi(s){return String(s).replace(/([\\;,":])/g,"\\$1")}
  $("#wfGo",root).addEventListener("click",function(){
    var ssid=$("#wfSsid",root).value.trim(),pass=$("#wfPass",root).value,sec=$("#wfSec",root).value;
    if(!ssid){ntStatus(root,"wfSt","✗ Enter the network name first.",false);return}
    if(sec!=="nopass"&&!pass){ntStatus(root,"wfSt","✗ Enter the password, or choose Open.",false);return}
    var payload="WIFI:T:"+sec+";S:"+escWifi(ssid)+";"+(sec==="nopass"?"":"P:"+escWifi(pass)+";")+($("#wfHidden",root).checked?"H:true;":"")+";";
    ntStatus(root,"wfSt","Generating…");
    loadScript("assets/qrcode.min.js").then(function(){
      var qr=qrcode(0,"M");qr.addData(payload);qr.make();
      var count=qr.getModuleCount(),scale=10,quiet=4,size=(count+quiet*2)*scale;
      canvas=document.createElement("canvas");canvas.width=size;canvas.height=size;
      var x=canvas.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,size,size);x.fillStyle="#111";
      for(var r=0;r<count;r++)for(var c=0;c<count;c++)if(qr.isDark(r,c))x.fillRect((c+quiet)*scale,(r+quiet)*scale,scale,scale);
      $("#wfOut",root).innerHTML="";canvas.style.maxWidth="280px";canvas.style.width="100%";canvas.setAttribute("role","img");
      canvas.setAttribute("aria-label","Wi-Fi QR code for "+ssid);
      $("#wfOut",root).appendChild(canvas);
      $("#wfDl",root).disabled=false;
      ntStatus(root,"wfSt","✓ Guests can scan this to join “"+ssid+"”",true);
    }).catch(function(e){ntStatus(root,"wfSt","✗ "+e.message,false)});
  });
  $("#wfDl",root).addEventListener("click",function(){
    if(canvas)canvas.toBlob(function(b){if(b)downloadBlob(b,"wifi-qr.png")},"image/png");
  });
};
BUILDERS["loan-calculator"]=function(root){
  ntPanel(root,'<div class="cols"><div><label class="flabel" for="lnAmt">Loan amount</label><input class="inp" id="lnAmt" type="number" value="20000" min="0"></div>'
   +'<div><label class="flabel" for="lnRate">Annual interest rate %</label><input class="inp" id="lnRate" type="number" value="8" min="0" step="0.1"></div>'
   +'<div><label class="flabel" for="lnYears">Term (years)</label><input class="inp" id="lnYears" type="number" value="5" min="0" step="0.5"></div></div>'
   +'<div id="lnOut" style="margin-top:14px"></div>');
  function money(v){return v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}
  function go(){
    var p=Number($("#lnAmt",root).value),rate=Number($("#lnRate",root).value),years=Number($("#lnYears",root).value);
    if(!(p>0)||!(years>0)||rate<0||isNaN(rate)){$("#lnOut",root).innerHTML='<p class="status err">Enter a loan amount, rate and term above zero.</p>';return}
    var n=Math.round(years*12),r=rate/100/12;
    var pay=r===0?p/n:p*r/(1-Math.pow(1+r,-n));
    var total=pay*n,interest=total-p;
    var payoff=new Date();payoff.setMonth(payoff.getMonth()+n);
    var rows=[["Monthly payment",money(pay)],["Total interest",money(interest)],["Total repaid",money(total)],["Payments",n+" monthly"],["Payoff date",payoff.toLocaleDateString()]];
    $("#lnOut",root).innerHTML=rows.map(function(row){return '<div class="find"><span><b>'+row[0]+"</b></span><span class=\"mono\">"+esc(row[1])+"</span></div>"}).join("");
  }
  ["lnAmt","lnRate","lnYears"].forEach(function(id){$("#"+id,root).addEventListener("input",go)});go();
};
BUILDERS["og-image-maker"]=function(root){
  ntPanel(root,'<label class="flabel" for="ogTitle">Title</label><input class="inp" id="ogTitle" value="101 Free Online Tools" maxlength="80">'
   +'<label class="flabel" for="ogSub" style="margin-top:12px">Subtitle</label><input class="inp" id="ogSub" value="No upload. No sign-up. Runs in your browser." maxlength="110">'
   +'<label class="flabel" for="ogBrand" style="margin-top:12px">Brand / footer</label><input class="inp" id="ogBrand" value="ToolSpy" maxlength="40">'
   +'<div class="cols" style="margin-top:12px"><div><label class="flabel" for="ogBg">Background</label><input class="inp" id="ogBg" type="color" value="#14532d"></div>'
   +'<div><label class="flabel" for="ogFg">Text</label><input class="inp" id="ogFg" type="color" value="#ffffff"></div>'
   +'<div><label class="flabel" for="ogAcc">Accent</label><input class="inp" id="ogAcc" type="color" value="#a3e635"></div></div>'
   +'<canvas id="ogCanvas" width="1200" height="630" style="width:100%;height:auto;border-radius:14px;margin:14px 0;border:1px solid var(--line)" role="img" aria-label="OG image preview"></canvas>'
   +'<div class="row"><button class="btn primary" id="ogDl">⬇ Download PNG (1200×630)</button></div>');
  function wrap(x,text,maxW){var words=String(text).split(/\s+/),lines=[],cur="";
    words.forEach(function(w){var test=cur?cur+" "+w:w;
      if(x.measureText(test).width>maxW&&cur){lines.push(cur);cur=w}else cur=test});
    if(cur)lines.push(cur);return lines}
  function draw(){
    var c=$("#ogCanvas",root),x=c.getContext("2d");if(!x)return;
    x.fillStyle=$("#ogBg",root).value;x.fillRect(0,0,1200,630);
    x.fillStyle=$("#ogAcc",root).value;x.fillRect(0,0,1200,18);x.fillRect(80,520,120,10);
    x.fillStyle=$("#ogFg",root).value;x.textBaseline="top";
    x.font="800 84px system-ui, Arial, sans-serif";
    var lines=wrap(x,$("#ogTitle",root).value||"Your Title",1040).slice(0,3);
    lines.forEach(function(line,i){x.fillText(line,80,120+i*100)});
    x.globalAlpha=0.88;x.font="400 40px system-ui, Arial, sans-serif";
    wrap(x,$("#ogSub",root).value,1040).slice(0,2).forEach(function(line,i){x.fillText(line,80,140+lines.length*100+i*52)});
    x.globalAlpha=1;x.font="800 38px system-ui, Arial, sans-serif";x.fillStyle=$("#ogAcc",root).value;
    x.fillText($("#ogBrand",root).value,80,548);
  }
  ["ogTitle","ogSub","ogBrand","ogBg","ogFg","ogAcc"].forEach(function(id){$("#"+id,root).addEventListener("input",draw)});draw();
  $("#ogDl",root).addEventListener("click",function(){
    $("#ogCanvas",root).toBlob(function(b){if(b)downloadBlob(b,"og-image.png")},"image/png");
  });
};


/* ---------- ad slots (placeholders only; drop real code in per data-ad-slot at publish) ---------- */
function adSlot(name,kind){
  var sizes={"leaderboard":["728 × 90","320 × 50"],"rectangle":["300 × 250","300 × 250"],
             "in-feed":["728 × 90","320 × 50"],"in-article":["728 × 90","320 × 50"]}[kind]||["728 × 90","320 × 50"];
  return '<div class="ad ad-'+kind+'" data-ad-slot="'+name+'" role="complementary" aria-label="Advertisement placeholder '+name+'">'
    +'<div class="ad-inner"><span class="ad-label">Advertisement</span>'
    +'<small>'+name+' · <span class="ad-size-lg">'+sizes[0]+'</span><span class="ad-size-sm">'+sizes[1]+'</span></small></div></div>';
}









BUILDERS["emoji-picker"]=function(root){
  var CATS={
    "Smileys":[["😀","grin happy smile"],["😁","beaming happy"],["😂","laugh tears joy funny"],["🤣","rofl laugh funny"],["😊","smile blush happy"],["😍","heart eyes love"],["😘","kiss love"],["😎","cool sunglasses"],["🤔","thinking hmm"],["😴","sleep tired"],["🥳","party celebrate"],["😭","cry sad tears"],["😡","angry mad"],["👍","thumbs up yes ok"],["👎","thumbs down no"],["👏","clap applause"],["🙏","please thanks pray"],["💪","strong muscle flex"],["👀","eyes look"],["🤝","handshake deal"]],
    "Hearts":[["❤️","red heart love"],["🧡","orange heart"],["💛","yellow heart"],["💚","green heart"],["💙","blue heart"],["💜","purple heart"],["🖤","black heart"],["🤍","white heart"],["💖","sparkling heart"],["💕","two hearts love"],["💔","broken heart sad"],["🔥","fire hot flame"],["⭐","star"],["✨","sparkles shine"],["🎉","party popper celebrate"],["🎁","gift present"],["🏆","trophy winner"],["💯","hundred percent perfect"]],
    "Animals":[["🐶","dog puppy"],["🐱","cat kitten"],["🦁","lion"],["🐯","tiger"],["🐻","bear"],["🐼","panda"],["🐰","rabbit bunny"],["🦊","fox"],["🐸","frog"],["🐵","monkey"],["🐔","chicken"],["🐧","penguin"],["🦉","owl"],["🐠","fish"],["🦋","butterfly"],["🐝","bee honey"],["🌸","flower blossom"],["🌻","sunflower"],["🌳","tree"],["🍀","clover luck"]],
    "Food":[["🍎","apple fruit"],["🍌","banana"],["🍇","grapes"],["🍓","strawberry"],["🍕","pizza"],["🍔","burger"],["🍟","fries"],["🌮","taco"],["🍣","sushi"],["🍩","donut doughnut"],["🍰","cake"],["🍫","chocolate"],["☕","coffee"],["🍵","tea"],["🧃","juice drink"],["🥗","salad healthy"]],
    "Travel":[["✈️","plane flight travel"],["🚗","car"],["🚲","bicycle bike"],["🚆","train"],["🏠","house home"],["🏖️","beach"],["⛰️","mountain"],["🌍","earth world globe"],["🧳","luggage suitcase"],["📷","camera photo"],["🎵","music note"],["🎸","guitar"],["⚽","football soccer ball"],["🏀","basketball"],["🎮","game controller"],["📚","books study"],["💻","laptop computer"],["📱","phone mobile"]]
  };
  root.innerHTML='<div class="panel">'
    +'<label class="flabel" for="emojiSearch">Search emojis</label>'
    +'<input class="inp" id="emojiSearch" type="search" placeholder="Try “heart”, “cat”, “fire”, “party”…">'
    +'<div class="row mt" id="emojiCats"></div>'
    +'<div id="emojiRecent"></div>'
    +'<div class="emoji-grid" id="emojiGrid" style="margin-top:16px"></div>'
    +'<p class="status" id="emojiStatus">Tap any emoji to copy it.</p></div>';
  var cat="All",recent=[];
  var catNames=["All"].concat(Object.keys(CATS));
  $("#emojiCats",root).innerHTML=catNames.map(function(c){
    return '<button class="hash-chip" data-emojicat="'+esc(c)+'">'+esc(c)+"</button>";
  }).join("");
  function allEmojis(){
    var out=[];
    Object.keys(CATS).forEach(function(c){
      CATS[c].forEach(function(e){out.push({e:e[0],kw:e[1],cat:c})});
    });
    return out;
  }
  function render(){
    var q=$("#emojiSearch",root).value.trim().toLowerCase();
    var list=allEmojis().filter(function(item){
      if(cat!=="All"&&item.cat!==cat)return false;
      if(q&&item.kw.indexOf(q)===-1&&item.cat.toLowerCase().indexOf(q)===-1)return false;
      return true;
    });
    $$("[data-emojicat]",root).forEach(function(b){
      b.style.borderColor=b.getAttribute("data-emojicat")===cat?"var(--accent2)":"";
      b.style.fontWeight=b.getAttribute("data-emojicat")===cat?"800":"700";
    });
    $("#emojiRecent",root).innerHTML=recent.length
      ?'<h4 style="margin:16px 0 8px;font-size:14px">Recently used</h4><div class="emoji-grid">'
        +recent.map(function(e){return '<button class="emoji-btn" data-emoji="'+esc(e)+'" aria-label="Copy '+esc(e)+'">'+esc(e)+"</button>"}).join("")
        +"</div>":"";
    $("#emojiGrid",root).innerHTML=list.length
      ?list.map(function(item){
        return '<button class="emoji-btn" data-emoji="'+esc(item.e)+'" title="'+esc(item.kw)+'" aria-label="Copy '+esc(item.kw)+'">'+esc(item.e)+"</button>";
      }).join("")
      :'<p class="status">No emojis match “'+esc(q)+'”. Try “heart”, “cat” or “fire”.</p>';
    $$("[data-emoji]",root).forEach(function(b){b.addEventListener("click",function(){
      var e=b.getAttribute("data-emoji");
      copyText(e,"Copied "+e);
      recent=[e].concat(recent.filter(function(x){return x!==e})).slice(0,12);
      render();
      b4Ok(root,"emojiStatus","✓ Copied "+e+" — paste it anywhere.");
    })});
  }
  $$("[data-emojicat]",root).forEach(function(b){b.addEventListener("click",function(){
    cat=b.getAttribute("data-emojicat");render();
  })});
  $("#emojiSearch",root).addEventListener("input",render);
  render();
};
BUILDERS["typing-speed-test"]=function(root){
  var PASSAGES=[
    "The quick brown fox jumps over the lazy dog while the morning sun rises over the quiet hills and the river winds slowly through the green valley below.",
    "Good tools save time every single day. A clear plan, a steady hand and a little patience can turn a hard problem into a simple task that anyone can finish.",
    "She opened the old notebook and found a list of ideas written years ago. Some were small, some were bold, and every one of them still felt possible today.",
    "Learning to type faster is mostly about rhythm. Keep your eyes on the words, relax your shoulders, and let your fingers find the keys without looking down.",
    "The market was busy before noon, with fresh bread, bright fruit and flowers of every colour. People laughed, bargained and filled their bags for the weekend.",
    "A strong password, a backed up photo and a tidy inbox will not solve every problem, but they make daily life calmer and safer for everyone in the house."
  ];
  root.innerHTML='<div class="panel">'
    +'<div class="row"><label class="flabel" for="tyTime" style="margin:0">Time limit</label>'
    +'<select class="inp" id="tyTime" style="width:auto"><option value="30">30 seconds</option>'
    +'<option value="60" selected>60 seconds</option><option value="120">120 seconds</option></select>'
    +'<button class="btn sm" id="tyNew">↻ New passage</button>'
    +'<button class="btn sm" id="tyRestart">Restart</button></div>'
    +'<div class="passage" id="tyPassage" aria-label="Typing passage"></div>'
    +'<label class="flabel" for="tyInput">Type here — the clock starts on your first key</label>'
    +'<textarea class="inp" id="tyInput" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Start typing the passage above…"></textarea>'
    +'<div class="kv" id="tyOut" style="margin-top:18px"></div>'
    +'<div class="row mt"><button class="btn primary" id="tyFinish">Finish &amp; See Result</button></div>'
    +'<p class="status" id="tyStatus">Ready when you are.</p></div>';
  var idx=0,passage=PASSAGES[0],startedAt=0,timer=null,finished=false;
  function paint(){
    var typed=$("#tyInput",root).value;
    var html="";
    for(var i=0;i<passage.length;i++){
      var cls=i<typed.length?(typed[i]===passage[i]?"ty-ok":"ty-bad"):(i===typed.length?"ty-cur":"");
      html+='<span class="'+cls+'">'+esc(passage[i])+"</span>";
    }
    $("#tyPassage",root).innerHTML=html;
  }
  function stats(){
    var typed=$("#tyInput",root).value;
    var correct=0;
    for(var i=0;i<typed.length&&i<passage.length;i++)if(typed[i]===passage[i])correct++;
    var secs=startedAt?(performance.now()-startedAt)/1000:0;
    var mins=secs/60;
    var wpm=mins>0?(correct/5)/mins:0;
    var acc=typed.length?correct/typed.length*100:100;
    return{typed:typed.length,correct:correct,secs:secs,wpm:wpm,acc:acc};
  }
  function showStats(final){
    var s=stats();
    $("#tyOut",root).innerHTML=b4Kv([
      ["Speed",s.wpm.toFixed(1)+" WPM"],
      ["Accuracy",s.acc.toFixed(1)+"%"],
      ["Characters typed",String(s.typed)],
      ["Time",s.secs.toFixed(1)+" seconds"]
    ]);
    if(final){
      b4Ok(root,"tyStatus","✓ Result: "+s.wpm.toFixed(1)+" words per minute with "
        +s.acc.toFixed(1)+"% accuracy ("+s.correct+" of "+s.typed+" characters correct in "
        +s.secs.toFixed(1)+" seconds).");
    }
    return s;
  }
  function stopTimer(){if(timer){clearInterval(timer);timer=null}}
  function finish(reason){
    if(finished)return;
    if(!startedAt){
      var st=$("#tyStatus",root);st.className="status err";
      st.textContent="Start typing first — the clock begins on your first key.";
      return;
    }
    finished=true;stopTimer();
    $("#tyInput",root).disabled=true;
    showStats(true);
    if(reason==="time")toast("⏰ Time is up");
  }
  function reset(newPassage){
    if(newPassage){idx=(idx+1)%PASSAGES.length;passage=PASSAGES[idx]}
    startedAt=0;finished=false;stopTimer();
    var inp=$("#tyInput",root);inp.value="";inp.disabled=false;
    paint();showStats(false);
    var st=$("#tyStatus",root);st.className="status";
    st.textContent="Ready when you are — "+$("#tyTime",root).value+" seconds on the clock.";
  }
  $("#tyInput",root).addEventListener("paste",function(e){
    e.preventDefault();
    var st=$("#tyStatus",root);st.className="status err";
    st.textContent="Pasting is turned off in the typing test — type the passage yourself for a real score.";
  });
  $("#tyInput",root).addEventListener("input",function(){
    if(finished)return;
    if(!startedAt&&this.value.length){
      startedAt=performance.now();
      var limit=parseFloat($("#tyTime",root).value);
      timer=setInterval(function(){
        if(!document.body.contains(root)){stopTimer();return}
        var left=limit-(performance.now()-startedAt)/1000;
        if(left<=0){finish("time");return}
        showStats(false);
        var st=$("#tyStatus",root);st.className="status";
        st.textContent="⏳ "+Math.ceil(left)+" seconds left…";
      },250);
    }
    paint();showStats(false);
    if(this.value.length>=passage.length)finish("done");
  });
  $("#tyFinish",root).addEventListener("click",function(){finish("manual")});
  $("#tyRestart",root).addEventListener("click",function(){reset(false);$("#tyInput",root).focus()});
  $("#tyNew",root).addEventListener("click",function(){reset(true);$("#tyInput",root).focus()});
  $("#tyTime",root).addEventListener("input",function(){reset(false)});
  reset(false);
};
BUILDERS["color-palette-extractor"]=function(root){
  imageToolShell(root,"pal",
    '<div class="cols"><div><label class="flabel" for="palCount">Number of colours</label>'
    +'<select class="inp" id="palCount"><option value="6">6 colours</option><option value="8" selected>8 colours</option><option value="12">12 colours</option></select></div>'
    +'<div style="display:flex;align-items:end;gap:10px"><button class="btn" id="palCopyAll" disabled style="flex:1">📋 Copy Whole Palette</button>'
    +'<button class="btn dark" id="palDl" disabled style="flex:1">⬇ Download .txt</button></div></div>');
  var palette=[];
  var state=wireImageTool(root,"pal",function(){extract()});
  function extract(){
    if(!state.loaded)return;
    var img=state.loaded.img,count=+$("#palCount",root).value;
    var s=160,scale=Math.min(1,s/Math.max(img.naturalWidth,img.naturalHeight));
    var c=imgToCanvas(img,Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));
    var d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,map={},total=0;
    for(var i=0;i<d.length;i+=4){
      if(d[i+3]<128)continue;
      var r=d[i]&0xE0,g=d[i+1]&0xE0,b=d[i+2]&0xE0,k=r+","+g+","+b;
      if(!map[k])map[k]={n:0,r:0,g:0,b:0};
      map[k].n++;map[k].r+=d[i];map[k].g+=d[i+1];map[k].b+=d[i+2];total++;
    }
    palette=Object.keys(map).map(function(k){return map[k]})
      .sort(function(a,b){return b.n-a.n}).slice(0,count).map(function(m){
        var r=Math.round(m.r/m.n),g=Math.round(m.g/m.n),b=Math.round(m.b/m.n);
        function hx(n){return ("0"+n.toString(16)).slice(-2)}
        return {hex:("#"+hx(r)+hx(g)+hx(b)).toUpperCase(),rgb:"rgb("+r+", "+g+", "+b+")",pct:total?(m.n/total*100):0};
      });
    $("#palOut",root).innerHTML='<h4 style="margin:4px 0 12px;font-size:15px">🎨 Main colours <span style="color:var(--muted);font-weight:400">(tap a code to copy)</span></h4>'
      +'<div class="swatches">'+palette.map(function(p){
        return '<div class="swatch" style="width:104px"><i style="background:'+p.hex+';height:64px"></i>'
          +'<button data-copy="'+p.hex+'" class="mono">'+p.hex+'</button>'
          +'<small style="color:var(--muted)">'+p.pct.toFixed(1)+'% of image</small></div>';
      }).join("")+"</div>"
      +'<div class="mono-out" style="margin-top:16px">'+esc(palette.map(function(p){return p.hex+"  "+p.rgb+"  "+p.pct.toFixed(1)+"%"}).join("\n"))+"</div>";
    wireCopyButtons($("#palOut",root));
    $("#palCopyAll",root).disabled=false;$("#palDl",root).disabled=false;
    $("#palStatus",root).className="status ok";
    $("#palStatus",root).textContent="Palette extracted ✓ "+palette.length+" colours found, most common first.";
  }
  $("#palCount",root).addEventListener("change",extract);
  $("#palCopyAll",root).addEventListener("click",function(){
    if(palette.length)copyText(palette.map(function(p){return p.hex}).join(", "),"Palette copied ✓")});
  $("#palDl",root).addEventListener("click",function(){
    if(palette.length)downloadText(palette.map(function(p){return p.hex+"  "+p.rgb+"  "+p.pct.toFixed(1)+"%"}).join("\n"),"color-palette.txt")});
};
BUILDERS["image-color-picker"]=function(root){
  imageToolShell(root,"pick",
    '<p class="status" style="margin-top:0">Tap or click anywhere on the image above to pick that exact colour.</p>'
    +'<div class="row"><button class="btn" id="pickCentre" disabled>◎ Pick centre colour</button></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="pickX">Across image (%)</label>'
    +'<input class="inp" id="pickX" type="number" min="0" max="100" step="any" value="77"></div>'
    +'<div><label class="flabel" for="pickY">Down image (%)</label>'
    +'<input class="inp" id="pickY" type="number" min="0" max="100" step="any" value="23"></div></div>'
    +'<div class="row mt"><button class="btn" id="pickPos" disabled>🎯 Pick colour at position</button></div>'
    +'<div id="pickResult" style="margin-top:16px"></div>'
    +'<h3 style="margin:20px 0 10px;font-size:15px">Picked colours</h3><div class="swatches" id="pickHistory">'
    +'<p class="status" style="margin:0">Nothing picked yet.</p></div>');
  var picked=[];
  function hex2(n){return ("0"+n.toString(16)).slice(-2)}
  function toHsl(r,g,b){
    r/=255;g/=255;b/=255;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;
    if(mx!==mn){var d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);
      if(mx===r)h=((g-b)/d+(g<b?6:0));else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60}
    return "hsl("+Math.round(h)+", "+Math.round(s*100)+"%, "+Math.round(l*100)+"%)";
  }
  function show(r,g,b){
    var hex=("#"+hex2(r)+hex2(g)+hex2(b)).toUpperCase();
    var rgb="rgb("+r+", "+g+", "+b+")",hsl=toHsl(r,g,b);
    $("#pickResult",root).innerHTML='<div class="row" style="align-items:stretch">'
      +'<span style="width:84px;min-height:84px;border-radius:14px;border:1px solid var(--line);background:'+hex+'" aria-hidden="true"></span>'
      +'<div style="flex:1;min-width:220px">'
      +'<div class="find" style="margin-top:0"><span class="mono"><b>'+hex+'</b></span><button class="btn sm" data-copy="'+hex+'">Copy HEX</button></div>'
      +'<div class="find"><span class="mono">'+rgb+'</span><button class="btn sm" data-copy="'+rgb+'">Copy RGB</button></div>'
      +'<div class="find"><span class="mono">'+hsl+'</span><button class="btn sm" data-copy="'+hsl+'">Copy HSL</button></div>'
      +"</div></div>";
    wireCopyButtons($("#pickResult",root));
    if(picked.indexOf(hex)<0){picked.unshift(hex);picked=picked.slice(0,12)}
    $("#pickHistory",root).innerHTML=picked.map(function(h){
      return '<span class="swatch"><i style="background:'+h+'"></i><button data-copy="'+h+'" title="Copy '+h+'">'+h+"</button></span>";
    }).join("");
    wireCopyButtons($("#pickHistory",root));
    $("#pickStatus",root).className="status ok";
    $("#pickStatus",root).textContent="Picked "+hex+" ✓ Tap another spot or copy a value.";
  }
  function pickAt(fx,fy){
    if(!state.loaded)return;
    var W=state.loaded.width,H=state.loaded.height;
    var px=Math.max(0,Math.min(W-1,Math.floor(fx*W)));
    var py=Math.max(0,Math.min(H-1,Math.floor(fy*H)));
    var c=document.createElement("canvas");c.width=1;c.height=1;
    var x=c.getContext("2d");
    x.drawImage(state.loaded.img,px,py,1,1,0,0,1,1);
    var d=x.getImageData(0,0,1,1).data;
    var marker=$("#pickMarker",root);
    if(marker){marker.style.left=(fx*100)+"%";marker.style.top=(fy*100)+"%";marker.style.display="block"}
    show(d[0],d[1],d[2]);
  }
  var state=wireImageTool(root,"pick",function(){
    $("#pickCentre",root).disabled=false;$("#pickPos",root).disabled=false;
    $("#pickPrev",root).innerHTML='<div style="position:relative;line-height:0;max-width:900px;margin:0 auto">'
      +'<img class="preview" id="pickImg" alt="Tap to pick a colour" src="'+state.loaded.url+'" style="cursor:crosshair;width:100%">'
      +'<span id="pickMarker" style="display:none;position:absolute;width:26px;height:26px;border:3px solid #fff;'
      +'outline:2px solid #111;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none"></span></div>';
    $("#pickImg",root).addEventListener("click",function(e){
      var r=this.getBoundingClientRect();
      pickAt((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    });
    $("#pickStatus",root).textContent="Image ready ✓ Tap any spot to pick its colour.";
  });
  $("#pickCentre",root).addEventListener("click",function(){pickAt(0.5,0.5)});
  $("#pickPos",root).addEventListener("click",function(){
    var x=Math.max(0,Math.min(100,parseFloat($("#pickX",root).value)||0))/100;
    var y=Math.max(0,Math.min(100,parseFloat($("#pickY",root).value)||0))/100;
    pickAt(x,y);
  });
};
BUILDERS["photo-collage-maker"]=function(root){
  root.innerHTML=multiDropHTML("col","Add images for collage","Add sample images")
    +'<div class="panel"><h3>2 · Layout &amp; download</h3>'
    +'<div class="cols"><div><label class="flabel" for="colLayout">Layout</label>'
    +'<select class="inp" id="colLayout"><option value="auto" selected>Auto grid</option><option value="2">2 columns</option>'
    +'<option value="3">3 columns</option><option value="striph">Horizontal strip</option><option value="stripv">Vertical strip</option></select></div>'
    +'<div><label class="flabel" for="colBg">Background / gap colour</label>'
    +'<input class="inp" id="colBg" type="color" value="#ffffff" style="padding:6px;height:48px"></div></div>'
    +'<label class="flabel" for="colGap" style="margin-top:14px">Gap: <span id="colGapV">16</span> px</label>'
    +'<input type="range" id="colGap" min="0" max="60" value="16">'
    +'<div class="row mt"><button class="btn primary" id="colGo" disabled>⬇ Download Collage PNG</button></div>'
    +'<div id="colOut" style="margin-top:16px"></div><p class="status" id="colStatus">Add at least 2 images (up to 9) to make a collage.</p></div>';
  var items=[];items=wireMultiDrop(root,"col",9,[0,1,2,3],function(){preview()});
  function draw(){
    var n=items.length,layout=$("#colLayout",root).value,gap=+$("#colGap",root).value,cell=600;
    var cols,rows;
    if(layout==="striph"){cols=n;rows=1}
    else if(layout==="stripv"){cols=1;rows=n}
    else if(layout==="2"||layout==="3"){cols=Math.min(+layout,n);rows=Math.ceil(n/cols)}
    else{cols=Math.ceil(Math.sqrt(n));rows=Math.ceil(n/cols)}
    var c=document.createElement("canvas");
    c.width=cols*cell+(cols+1)*gap;c.height=rows*cell+(rows+1)*gap;
    var x=c.getContext("2d");
    x.fillStyle=$("#colBg",root).value;x.fillRect(0,0,c.width,c.height);
    items.forEach(function(p,i){
      var cx=gap+(i%cols)*(cell+gap),cy=gap+Math.floor(i/cols)*(cell+gap);
      coverDraw(x,p.img,cx,cy,cell,cell);
    });
    return c;
  }
  function preview(){
    $("#colGapV",root).textContent=$("#colGap",root).value;
    var ok=items.length>=2;
    $("#colGo",root).disabled=!ok;
    if(!ok){$("#colOut",root).innerHTML="";
      $("#colStatus",root).className="status";
      $("#colStatus",root).textContent=items.length?"Add at least one more image (2 minimum).":"Add at least 2 images (up to 9) to make a collage.";
      return}
    var c=draw();
    $("#colOut",root).innerHTML=previewCanvasHTML(c,"Collage preview","Live preview · download is full size");
    paintPreview(root);
    $("#colStatus",root).className="status ok";
    $("#colStatus",root).textContent=items.length+" photos · collage will download at "+c.width+" × "+c.height+" px.";
  }
  ["colLayout","colBg","colGap"].forEach(function(id){$("#"+id,root).addEventListener("input",preview)});
  $("#colGo",root).addEventListener("click",function(){
    if(items.length<2)return;
    var c=draw();
    downloadCanvas(c,"collage-"+items.length+"-photos-"+c.width+"x"+c.height+".png","image/png");
    $("#colStatus",root).textContent="Collage downloaded ✓ "+c.width+" × "+c.height+" px PNG.";
  });
};
BUILDERS["random-number-generator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="rndMin">Smallest number</label>'
    +'<input class="inp" id="rndMin" type="number" step="1" value="1"></div>'
    +'<div><label class="flabel" for="rndMax">Largest number</label>'
    +'<input class="inp" id="rndMax" type="number" step="1" value="100"></div></div>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="rndCount">How many numbers</label>'
    +'<input class="inp" id="rndCount" type="number" min="1" max="1000" step="1" value="6"></div>'
    +'<div class="checkrow" style="margin-top:20px"><label><input type="checkbox" id="rndUnique" checked> No repeats</label>'
    +'<label><input type="checkbox" id="rndSort"> Sort smallest first</label></div></div>'
    +'<div class="row mt"><button class="btn primary" id="rndGo">🎲 Generate Numbers</button>'
    +'<button class="btn" id="rndCopy" disabled>📋 Copy Numbers</button></div>'
    +'<div class="rand-out" id="rndOut" aria-live="polite"></div>'
    +'<p class="status" id="rndStatus"></p></div>';
  var last=[];
  function randInt(min,max){
    var range=max-min+1;
    if(range<=4294967296){
      var limit=Math.floor(4294967296/range)*range,buf=new Uint32Array(1),v;
      do{crypto.getRandomValues(buf);v=buf[0]}while(v>=limit);
      return min+(v%range);
    }
    return min+Math.floor(Math.random()*range);
  }
  function generate(){
    var min=Math.floor(parseFloat($("#rndMin",root).value));
    var max=Math.floor(parseFloat($("#rndMax",root).value));
    var count=Math.floor(parseFloat($("#rndCount",root).value));
    var unique=$("#rndUnique",root).checked,sort=$("#rndSort",root).checked;
    var st=$("#rndStatus",root);
    function fail(msg){
      st.className="status err";st.textContent=msg;
      $("#rndOut",root).innerHTML="";$("#rndCopy",root).disabled=true;last=[];
    }
    if(!isFinite(min)||!isFinite(max))return fail("Enter whole numbers for the smallest and largest values.");
    if(min>max){var t=min;min=max;max=t;
      $("#rndMin",root).value=min;$("#rndMax",root).value=max}
    if(!(count>=1&&count<=1000))return fail("Choose between 1 and 1000 numbers.");
    var range=max-min+1;
    if(unique&&count>range)
      return fail("No repeats needs at least "+count+" different values, but "+min+" to "+max+" only has "+range+". Widen the range or untick No repeats.");
    var nums=[],seen={};
    while(nums.length<count){
      var v=randInt(min,max);
      if(unique&&seen[v])continue;
      seen[v]=1;nums.push(v);
    }
    if(sort)nums.sort(function(a,b){return a-b});
    last=nums;
    $("#rndOut",root).innerHTML=nums.map(function(n){
      return '<span class="rand-num">'+n.toLocaleString("en-US")+"</span>"}).join("");
    $("#rndCopy",root).disabled=false;
    st.className="status ok";
    st.textContent="✓ "+count+" random number"+(count===1?"":"s")+" between "+min.toLocaleString("en-US")
      +" and "+max.toLocaleString("en-US")+(unique?", no repeats":"")+".";
  }
  $("#rndGo",root).addEventListener("click",generate);
  $("#rndCopy",root).addEventListener("click",function(){
    if(last.length)copyText(last.join(", "),"Numbers copied ✓");
  });
  generate();
};
BUILDERS["tip-calculator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +b4Field("tipBill","Bill amount",100,' min="0"')
    +b4Field("tipPct","Tip (%)",20,' min="0"')+"</div>"
    +'<div class="row mt">'+[10,15,18,20,25].map(function(p){
      return '<button class="hash-chip" data-tip="'+p+'">'+p+"%</button>"}).join("")+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("tipPeople","Split between (people)",4,' min="1" step="1"')
    +'<div><label class="flabel" for="tipSym">Currency symbol</label>'+b4Sym("tipSym")+"</div></div>"
    +'<div class="checkrow"><label><input type="checkbox" id="tipRound"> Round each share up to a whole amount</label></div>'
    +'<div class="kv" id="tipOut" style="margin-top:20px"></div>'
    +'<p class="status" id="tipStatus"></p></div>';
  function calc(){
    var bill=b4Num(root,"tipBill"),pct=b4Num(root,"tipPct"),
      people=Math.round(b4Num(root,"tipPeople")),sym=$("#tipSym",root).value,
      round=$("#tipRound",root).checked;
    if(!(bill>=0)||!(pct>=0)||!(people>=1))
      return b4Fail(root,"tipOut","tipStatus","Enter a bill of 0 or more, a tip of 0% or more, and at least 1 person.");
    var tip=bill*pct/100,total=bill+tip,each=total/people;
    var pairs=[
      ["Tip amount",moneyFmt(tip,sym)],
      ["Total bill",moneyFmt(total,sym)],
      ["Each person pays",moneyFmt(each,sym)],
      ["Tip per person",moneyFmt(tip/people,sym)]
    ];
    if(round){
      var eachR=Math.ceil(each),totalR=eachR*people,tipR=totalR-bill;
      pairs=[
        ["Each person pays (rounded up)",moneyFmt(eachR,sym)],
        ["New total",moneyFmt(totalR,sym)],
        ["Effective tip",moneyFmt(tipR,sym)+(bill>0?" ("+(tipR/bill*100).toFixed(1)+"%)":"")],
        ["Original total",moneyFmt(total,sym)]
      ];
      $("#tipOut",root).innerHTML=b4Kv(pairs);
      b4Ok(root,"tipStatus","✓ Rounded up: "+people+" × "+moneyFmt(eachR,sym)+" = "+moneyFmt(totalR,sym)
        +" (tip of "+moneyFmt(tipR,sym)+").");
      return;
    }
    $("#tipOut",root).innerHTML=b4Kv(pairs);
    b4Ok(root,"tipStatus","✓ "+pct+"% tip on "+moneyFmt(bill,sym)+" is "+moneyFmt(tip,sym)
      +"; total "+moneyFmt(total,sym)+" split by "+people+" = "+moneyFmt(each,sym)+" each.");
  }
  $$("[data-tip]",root).forEach(function(b){b.addEventListener("click",function(){
    $("#tipPct",root).value=b.getAttribute("data-tip");calc();
  })});
  b4Wire(root,["tipBill","tipPct","tipPeople","tipSym","tipRound"],calc);
};
BUILDERS["fuel-cost-calculator"]=function(root){
  root.innerHTML='<div class="panel">'
    +'<div class="toggles" id="fuelMode"><button class="tgl on" data-fuel="imperial">Imperial (miles · mpg)</button>'
    +'<button class="tgl" data-fuel="metric">Metric (km · L/100 km)</button></div>'
    +'<div class="cols" style="margin-top:16px">'
    +b4Field("fuelDist","Distance (miles)",300,' min="0"')
    +b4Field("fuelCons","Consumption (mpg)",30,' min="0"')+"</div>"
    +'<div class="cols" style="margin-top:14px">'
    +b4Field("fuelPrice","Fuel price (per gallon)",4,' min="0"')
    +'<div><label class="flabel" for="fuelSym">Currency symbol</label>'+b4Sym("fuelSym")+"</div></div>"
    +'<div class="kv" id="fuelOut" style="margin-top:20px"></div>'
    +'<p class="status" id="fuelStatus"></p></div>';
  var mode="imperial";
  function labels(){
    var imp=mode==="imperial";
    $("label[for=fuelDist]",root).textContent=imp?"Distance (miles)":"Distance (km)";
    $("label[for=fuelCons]",root).textContent=imp?"Consumption (mpg)":"Consumption (litres per 100 km)";
    $("label[for=fuelPrice]",root).textContent=imp?"Fuel price (per gallon)":"Fuel price (per litre)";
  }
  function calc(){
    labels();
    var dist=b4Num(root,"fuelDist"),cons=b4Num(root,"fuelCons"),
      price=b4Num(root,"fuelPrice"),sym=$("#fuelSym",root).value;
    if(!(dist>=0)||!(cons>0)||!(price>=0))
      return b4Fail(root,"fuelOut","fuelStatus","Enter a distance of 0 or more, consumption above 0, and a fuel price of 0 or more.");
    var fuel,cost,unit,perUnit;
    if(mode==="imperial"){
      fuel=dist/cons;unit="gallons";perUnit="mile";
    }else{
      fuel=dist*cons/100;unit="litres";perUnit="km";
    }
    cost=fuel*price;
    $("#fuelOut",root).innerHTML=b4Kv([
      ["Total fuel cost",moneyFmt(cost,sym)],
      ["Fuel needed",fuel.toFixed(2)+" "+unit],
      ["Cost per "+perUnit,dist>0?moneyFmt(cost/dist,sym):"—"],
      ["Distance",dist.toLocaleString("en-US")+" "+(mode==="imperial"?"miles":"km")]
    ]);
    b4Ok(root,"fuelStatus","✓ "+dist.toLocaleString("en-US")+" "+(mode==="imperial"?"miles at "+cons+" mpg":"km at "+cons+" L/100 km")
      +" needs "+fuel.toFixed(2)+" "+unit+", costing "+moneyFmt(cost,sym)+".");
  }
  $$("[data-fuel]",root).forEach(function(b){b.addEventListener("click",function(){
    var next=b.getAttribute("data-fuel");
    if(next!==mode){
      mode=next;
      $$("[data-fuel]",root).forEach(function(x){x.classList.toggle("on",x===b)});
      if(mode==="metric"){
        $("#fuelDist",root).value=500;$("#fuelCons",root).value=8;$("#fuelPrice",root).value=1.6;
      }else{
        $("#fuelDist",root).value=300;$("#fuelCons",root).value=30;$("#fuelPrice",root).value=4;
      }
    }
    calc();
  })});
  b4Wire(root,["fuelDist","fuelCons","fuelPrice","fuelSym"],calc);
};

BUILDERS["morse-code-translator"]=function(root){
  var MAP={A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",
    K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",
    V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..","0":"-----","1":".----","2":"..---","3":"...--",
    "4":"....-","5":".....","6":"-....","7":"--...","8":"---..","9":"----.",
    ".":".-.-.-",",":"--..--","?":"..--..","'":".----.","!":"-.-.--","/":"-..-.","(":"-.--.",")":"-.--.-",
    "&":".-...",";":"-.-.-.","=":"-...-","+":".-.-.","-":"-....-","_":"..--.-",'"':".-..-.",
    "$":"...-..-","@":".--.-.",":":"---..."};
  var REV={};Object.keys(MAP).forEach(function(k){REV[MAP[k]]=k});
  root.innerHTML='<div class="panel"><label class="flabel" for="morseIn">Text or Morse code</label>'
    +'<textarea class="inp" id="morseIn" style="min-height:110px" placeholder="Type a message, or paste Morse like ... --- ...">SOS HELP</textarea>'
    +'<div class="row mt"><button class="btn primary" id="morseEnc">Text → Morse</button>'
    +'<button class="btn" id="morseDec">Morse → Text</button>'
    +'<button class="btn" id="morseSwap">⇅ Swap</button>'
    +'<button class="btn" id="morsePlay">🔊 Play Sound</button></div>'
    +'<label class="flabel" for="morseOut" style="margin-top:18px">Result</label>'
    +'<textarea class="inp mono" id="morseOut" style="min-height:110px" readonly placeholder="Translation appears here"></textarea>'
    +'<div class="row mt"><button class="btn dark" id="morseCopy">📋 Copy Result</button></div>'
    +'<p class="status" id="morseStatus">Letters are separated by a space, words by “ / ”.</p>'
    +'<h4 style="margin:20px 0 10px;font-size:14px">Morse reference</h4><div class="kv">'
    +"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("").map(function(ch){
      return '<div class="k" style="text-align:center"><small>'+ch+'</small><b class="mono">'+MAP[ch]+"</b></div>";
    }).join("")+"</div></div>";
  var inp=$("#morseIn",root),out=$("#morseOut",root),st=$("#morseStatus",root);
  function encode(){
    var skipped=[],words=inp.value.toUpperCase().trim().split(/\s+/).filter(Boolean);
    var encoded=words.map(function(word){
      return word.split("").map(function(ch){
        if(MAP[ch])return MAP[ch];
        skipped.push(ch);return "";
      }).filter(Boolean).join(" ");
    }).filter(Boolean).join(" / ");
    out.value=encoded;
    st.className="status "+(encoded?"ok":"err");
    st.textContent=encoded
      ?"✓ Encoded to Morse."+(skipped.length?" Skipped unsupported: "+skipped.join(" "):"")
      :"Nothing to encode — type a message first.";
  }
  function decode(){
    var unknown=[];
    var text=inp.value.trim().split(/\s*\/\s*/).map(function(word){
      return word.trim().split(/\s+/).filter(Boolean).map(function(code){
        code=code.replace(/·/g,".").replace(/[−–—]/g,"-");
        if(REV[code])return REV[code];
        unknown.push(code);return "�";
      }).join("");
    }).join(" ");
    out.value=text;
    st.className="status "+(unknown.length?"err":"ok");
    st.textContent=unknown.length
      ?"Decoded, but these codes are not valid Morse: "+unknown.join(", ")
      :"✓ Decoded to text.";
  }
  $("#morseEnc",root).addEventListener("click",encode);
  $("#morseDec",root).addEventListener("click",decode);
  $("#morseSwap",root).addEventListener("click",function(){
    var t=inp.value;inp.value=out.value;out.value=t;toast("Swapped")});
  $("#morseCopy",root).addEventListener("click",function(){
    if(out.value)copyText(out.value,"Copied ✓");else toast("Translate something first")});
  var audioCtx=null,playing=false;
  $("#morsePlay",root).addEventListener("click",function(){
    var code=/^[.\-\s\/]+$/.test(inp.value.trim())&&/[.-]/.test(inp.value)?inp.value.trim():out.value.trim();
    if(!/^[.\-\s\/]+$/.test(code)||!/[.-]/.test(code)){
      encode();code=out.value.trim();
    }
    if(!code){toast("Nothing to play yet");return}
    if(playing){toast("Already playing…");return}
    try{
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==="suspended")audioCtx.resume();
      playing=true;st.textContent="🔊 Playing Morse sound…";
      var unit=0.09,t=audioCtx.currentTime+0.05;
      code.split("").forEach(function(ch){
        if(ch==="."||ch==="-"){
          var dur=ch==="."?unit:unit*3;
          var osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
          osc.frequency.value=650;osc.type="sine";
          gain.gain.setValueAtTime(0.0001,t);
          gain.gain.exponentialRampToValueAtTime(0.25,t+0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001,t+dur);
          osc.connect(gain);gain.connect(audioCtx.destination);
          osc.start(t);osc.stop(t+dur+0.02);
          t+=dur+unit;
        }else if(ch==="/"){t+=unit*4}
        else if(ch===" "){t+=unit*2}
      });
      setTimeout(function(){playing=false;st.className="status ok";st.textContent="✓ Playback finished."},
        Math.max(300,(t-audioCtx.currentTime)*1000));
    }catch(e){
      playing=false;st.className="status err";
      st.textContent="Sound playback is not available in this browser.";
    }
  });
  encode();
};

BUILDERS["binary-translator"]=function(root){
  root.innerHTML='<div class="panel"><label class="flabel" for="binIn">Text or binary</label>'
    +'<textarea class="inp" id="binIn">Hello</textarea>'
    +'<div class="row mt"><button class="btn primary" id="binEnc">Text → Binary</button>'
    +'<button class="btn" id="binDec">Binary → Text</button>'
    +'<button class="btn" id="binSwap">⇅ Swap</button></div>'
    +'<label class="flabel" for="binOut" style="margin-top:18px">Result</label>'
    +'<textarea class="inp mono" id="binOut" readonly style="font-size:14px"></textarea>'
    +'<div class="row mt"><button class="btn" id="binCopy">📋 Copy Result</button>'
    +'<button class="btn" id="binDownload">⬇ Download .txt</button></div>'
    +'<p class="status" id="binStatus"></p></div>';
  var inp=$("#binIn",root),out=$("#binOut",root),st=$("#binStatus",root);
  $("#binEnc",root).addEventListener("click",function(){
    var bytes=new TextEncoder().encode(inp.value);
    out.value=Array.prototype.map.call(bytes,function(b){
      return ("00000000"+b.toString(2)).slice(-8)}).join(" ");
    st.className="status ok";
    st.textContent="✓ "+inp.value.length+" character(s) → "+bytes.length+" byte(s) of binary.";
  });
  $("#binDec",root).addEventListener("click",function(){
    var clean=inp.value.replace(/[\s,]+/g,"");
    if(!clean){st.className="status err";st.textContent="Paste binary code first (0s and 1s).";return}
    if(/[^01]/.test(clean)){
      st.className="status err";
      st.textContent="✗ Binary can only contain 0 and 1. Remove other characters and try again.";
      return;
    }
    if(clean.length%8!==0){
      st.className="status err";
      st.textContent="✗ Binary length must be a multiple of 8 bits (yours is "+clean.length+"). A group is incomplete.";
      return;
    }
    var bytes=new Uint8Array(clean.length/8);
    for(var i=0;i<bytes.length;i++)bytes[i]=parseInt(clean.substr(i*8,8),2);
    try{
      out.value=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
      st.className="status ok";
      st.textContent="✓ "+bytes.length+" byte(s) decoded back to text.";
    }catch(e){
      out.value="";
      st.className="status err";
      st.textContent="✗ Those bytes are not valid text. Check the binary code and try again.";
    }
  });
  $("#binSwap",root).addEventListener("click",function(){
    var t=inp.value;inp.value=out.value;out.value=t;toast("Swapped");
  });
  $("#binCopy",root).addEventListener("click",function(){
    if(out.value)copyText(out.value,"Copied ✓");else toast("Translate something first");
  });
  $("#binDownload",root).addEventListener("click",function(){
    if(out.value)downloadText(out.value,"binary-translation.txt");else toast("Translate something first");
  });
  $("#binEnc",root).click();
};

BUILDERS["lorem-ipsum-generator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="loremType">Generate</label>'
    +'<select class="inp" id="loremType"><option value="paragraphs" selected>Paragraphs</option>'
    +'<option value="sentences">Sentences</option><option value="words">Words</option></select></div>'
    +'<div><label class="flabel" for="loremCount">How many</label>'
    +'<input class="inp" id="loremCount" type="number" min="1" max="100" value="3"></div></div>'
    +'<div class="checkrow"><label><input type="checkbox" id="loremStart" checked> Start with “Lorem ipsum dolor sit amet…”</label></div>'
    +'<div class="row mt"><button class="btn primary" id="loremGo">✍ Generate Text</button>'
    +'<button class="btn dark" id="loremCopy">📋 Copy Text</button>'
    +'<button class="btn" id="loremDl">⬇ Download .txt</button></div>'
    +'<p class="status" id="loremStatus"></p>'
    +'<textarea class="inp" id="loremOut" style="min-height:220px;margin-top:12px" readonly placeholder="Placeholder text appears here"></textarea></div>';
  var WORDS=("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore "
    +"et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea "
    +"commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur "
    +"excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum "
    +"perspiciatis unde omnis iste natus error voluptatem accusantium doloremque laudantium totam rem aperiam "
    +"eaque ipsa quae ab illo inventore veritatis quasi architecto beatae vitae dicta explicabo nemo enim").split(" ");
  function pick(){return WORDS[Math.floor(Math.random()*WORDS.length)]}
  function sentence(first){
    if(first&&$("#loremStart",root).checked)
      return "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
    var n=6+Math.floor(Math.random()*10),words=[];
    for(var i=0;i<n;i++)words.push(pick());
    var s=words.join(" ");
    if(n>9&&Math.random()<0.6){
      var cut=3+Math.floor(Math.random()*(n-6));
      s=words.slice(0,cut).join(" ")+", "+words.slice(cut).join(" ");
    }
    return s.charAt(0).toUpperCase()+s.slice(1)+".";
  }
  function generate(){
    var type=$("#loremType",root).value;
    var count=Math.max(1,Math.min(100,parseInt($("#loremCount",root).value,10)||1));
    $("#loremCount",root).value=count;
    var text="";
    if(type==="words"){
      var words=[];
      if($("#loremStart",root).checked){
        var start="Lorem ipsum dolor sit amet consectetur adipiscing elit".split(" ");
        words=start.slice(0,Math.min(count,start.length));
      }
      while(words.length<count)words.push(pick());
      text=words.join(" ");
      text=text.charAt(0).toUpperCase()+text.slice(1)+".";
    }else if(type==="sentences"){
      var ss=[];for(var i=0;i<count;i++)ss.push(sentence(i===0));
      text=ss.join(" ");
    }else{
      var paras=[];
      for(var p=0;p<count;p++){
        var n=3+Math.floor(Math.random()*4),ps=[];
        for(var k=0;k<n;k++)ps.push(sentence(p===0&&k===0));
        paras.push(ps.join(" "));
      }
      text=paras.join("\n\n");
    }
    $("#loremOut",root).value=text;
    var wc=text.trim().split(/\s+/).length;
    $("#loremStatus",root).className="status ok";
    $("#loremStatus",root).textContent="✓ Generated "+count+" "+type+" · "+wc+" words · "+text.length+" characters.";
  }
  $("#loremGo",root).addEventListener("click",generate);
  ["loremType","loremCount","loremStart"].forEach(function(id){
    $("#"+id,root).addEventListener("change",generate)});
  $("#loremCopy",root).addEventListener("click",function(){
    var v=$("#loremOut",root).value;if(v)copyText(v,"Placeholder text copied ✓");else toast("Generate text first")});
  $("#loremDl",root).addEventListener("click",function(){
    var v=$("#loremOut",root).value;if(v)downloadText(v,"lorem-ipsum.txt");else toast("Generate text first")});
  generate();
};

BUILDERS["number-to-words"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="nwIn">Number</label>'
    +'<input class="inp" id="nwIn" type="text" inputmode="decimal" value="1250.75"></div>'
    +'<div><label class="flabel" for="nwStyle">Style</label>'
    +'<select class="inp" id="nwStyle"><option value="plain">Plain number</option>'
    +'<option value="money" selected>Money (dollars and cents)</option></select></div></div>'
    +'<div class="row mt">'+[42,100,1000,1000000].map(function(n){
      return '<button class="hash-chip" data-nw="'+n+'">'+n.toLocaleString("en-US")+"</button>"}).join("")+'</div>'
    +'<label class="flabel" style="margin-top:18px">In words</label>'
    +'<div class="big-out" id="nwOut" aria-live="polite" style="font-family:inherit;font-size:19px"></div>'
    +'<div class="row mt"><button class="btn primary" id="nwCopy">📋 Copy Words</button></div>'
    +'<p class="status" id="nwStatus"></p></div>';
  var ONES=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve",
    "thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  var TENS=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  var SCALES=["","thousand","million","billion","trillion","quadrillion"];
  function under1000(n){
    var parts=[];
    if(n>=100){parts.push(ONES[Math.floor(n/100)]+" hundred");n%=100}
    if(n>=20){parts.push(TENS[Math.floor(n/10)]+(n%10?"-"+ONES[n%10]:""))}
    else if(n>0)parts.push(ONES[n]);
    return parts.join(" ");
  }
  function intWords(digits){
    digits=digits.replace(/^0+(?=\d)/,"");
    if(digits==="0")return "zero";
    if(digits.length>SCALES.length*3)return null;
    var groups=[];
    while(digits.length>3){groups.unshift(digits.slice(-3));digits=digits.slice(0,-3)}
    groups.unshift(digits);
    var parts=[];
    groups.forEach(function(g,i){
      var n=parseInt(g,10);if(!n)return;
      var scale=SCALES[groups.length-1-i];
      parts.push(under1000(n)+(scale?" "+scale:""));
    });
    return parts.join(" ");
  }
  function convert(){
    var raw=$("#nwIn",root).value.trim().replace(/,/g,"");
    var out=$("#nwOut",root),st=$("#nwStatus",root);
    var m=raw.match(/^(-?)(\d*)(?:\.(\d*))?$/);
    if(!raw||!m||(!m[2]&&!m[3])){
      out.textContent="—";st.className="status err";
      st.textContent="Type a number like 1250.75 (commas are fine).";
      return "";
    }
    var neg=m[1]==="-",intPart=m[2]||"0",frac=m[3]||"";
    var intW=intWords(intPart);
    if(intW===null){
      out.textContent="—";st.className="status err";
      st.textContent="That number is too large — up to hundreds of quadrillions is supported.";
      return "";
    }
    var words;
    if($("#nwStyle",root).value==="money"){
      var cents=parseInt((frac+"00").slice(0,2),10);
      var extra=frac.length>2&&/[1-9]/.test(frac.slice(2));
      words=intW+(intPart.replace(/^0+(?=\d)/,"")==="1"?" dollar":" dollars");
      if(cents>0||frac)words+=" and "+intWords(String(cents))+(cents===1?" cent":" cents");
      if(extra)words+=" (rounded to the nearest cent)";
    }else{
      words=intW;
      if(frac)words+=" point "+frac.split("").map(function(d){return ONES[+d]}).join(" ");
    }
    if(neg&&(intW!=="zero"||/[1-9]/.test(frac)))words="minus "+words;
    words=words.charAt(0).toUpperCase()+words.slice(1);
    out.textContent=words;
    st.className="status ok";st.textContent="✓ "+raw+" in words.";
    return words;
  }
  ["nwIn","nwStyle"].forEach(function(id){$("#"+id,root).addEventListener("input",convert)});
  $$("[data-nw]",root).forEach(function(b){b.addEventListener("click",function(){
    $("#nwIn",root).value=b.getAttribute("data-nw");convert();
  })});
  convert();
  $("#nwCopy",root).addEventListener("click",function(){
    var w=convert();
    if(w)copyText(w,"Words copied ✓");else toast("Fix the number first");
  });
};

BUILDERS["business-name-generator"]=function(root){
  root.innerHTML='<div class="panel"><div class="cols">'
    +'<div><label class="flabel" for="bizKeyword">Keyword</label>'
    +'<input class="inp" id="bizKeyword" type="text" value="Nova" maxlength="30"></div>'
    +'<div><label class="flabel" for="bizIndustry">Industry</label><select class="inp" id="bizIndustry">'
    +'<option value="tech" selected>Tech &amp; software</option><option value="food">Food &amp; drink</option>'
    +'<option value="fitness">Fitness &amp; health</option><option value="beauty">Beauty &amp; care</option>'
    +'<option value="home">Home &amp; living</option><option value="creative">Creative &amp; media</option>'
    +'<option value="general">General business</option></select></div></div>'
    +'<div class="cols" style="margin-top:14px">'
    +'<div><label class="flabel" for="bizStyle">Style</label><select class="inp" id="bizStyle">'
    +'<option value="modern" selected>Modern &amp; clean</option><option value="playful">Playful &amp; friendly</option>'
    +'<option value="premium">Premium &amp; elegant</option><option value="bold">Bold &amp; strong</option></select></div>'
    +'<div style="display:flex;align-items:end"><button class="btn primary" id="bizGo" style="width:100%">✨ Generate Names</button></div></div>'
    +'<div id="bizOut" style="margin-top:8px"></div>'
    +'<div id="bizFavs"></div>'
    +'<p class="status" id="bizStatus"></p></div>';
  var INDUSTRY={
    tech:["Labs","Systems","Cloud","Digital","Soft","Works","Byte","Stack"],
    food:["Kitchen","Table","Bites","Cafe","Pantry","Fork","Oven","Fresh"],
    fitness:["Fit","Strong","Pulse","Motion","Peak","Active","Core","Form"],
    beauty:["Glow","Beauty","Studio","Skin","Bloom","Care","Luxe","Pure"],
    home:["Home","Living","Nest","Space","House","Decor","Corner","Haven"],
    creative:["Studio","Media","Design","Craft","Works","Frame","Ink","Pixel"],
    general:["Group","Co","Partners","Works","Ventures","Collective","Studio","Hub"]
  };
  var STYLE={
    modern:{pre:["","Get","Try","Go","Hello"],suf:["ly","hub","base","loop","wave",""]},
    playful:{pre:["Happy","Little","Sunny","Bouncy","Merry"],suf:["Pop","Joy","Bee","Box","Club"]},
    premium:{pre:["Maison","Atelier","The","Grand","Royal"],suf:["& Co","Reserve","Signature","Elite",""]},
    bold:{pre:["Iron","Apex","Prime","Titan","Forge"],suf:["Force","Edge","Power","Works",""]}
  };
  var favs=[];
  function cap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s}
  function generate(){
    var kw=$("#bizKeyword",root).value.trim();
    if(!kw)return b4Fail(root,"bizOut","bizStatus","Type a keyword first — one word works best.");
    var ind=INDUSTRY[$("#bizIndustry",root).value]||INDUSTRY.general;
    var sty=STYLE[$("#bizStyle",root).value]||STYLE.modern;
    var K=cap(kw),names=[],seen={};
    function add(name){
      name=name.replace(/\s+/g," ").trim();
      var key=name.toLowerCase();
      if(name&&!seen[key]&&name.toLowerCase().indexOf(kw.toLowerCase())>-1){
        seen[key]=1;names.push(name);
      }
    }
    ind.forEach(function(w){add(K+" "+w)});
    sty.pre.forEach(function(p){if(p)add(p+" "+K)});
    sty.suf.forEach(function(s){if(s)add(K+s)});
    ind.forEach(function(w){sty.suf.forEach(function(s){if(s&&s!=="ly")add(K+" "+w+" "+cap(s))})});
    sty.pre.forEach(function(p){ind.forEach(function(w){if(p)add(p+" "+K+" "+w)})});
    add(K);add(K+" & Co");add("The "+K+" "+ind[0]);
    /* shuffle with secure randomness, keep 12 */
    for(var i=names.length-1;i>0;i--){
      var buf=new Uint32Array(1);crypto.getRandomValues(buf);
      var j=buf[0]%(i+1),t=names[i];names[i]=names[j];names[j]=t;
    }
    names=names.slice(0,12);
    $("#bizOut",root).innerHTML=names.map(function(n){
      var fav=favs.indexOf(n)>-1;
      return '<div class="find"><span style="font-weight:700;font-size:16px">'+esc(n)+"</span>"
        +'<span class="row" style="gap:6px"><button class="btn sm" data-bizfav="'+esc(n)+'">'
        +(fav?"★ Saved":"☆ Save")+'</button><button class="btn sm" data-copy="'+esc(n)+'">Copy</button></span></div>';
    }).join("");
    wireCopyButtons($("#bizOut",root));
    $$("[data-bizfav]",root).forEach(function(b){b.addEventListener("click",function(){
      var n=b.getAttribute("data-bizfav");
      if(favs.indexOf(n)>-1)favs=favs.filter(function(x){return x!==n});
      else favs.push(n);
      renderFavs();generateKeep(names);
    })});
    renderFavs();
    b4Ok(root,"bizStatus","✓ "+names.length+" unique name ideas containing “"+kw+"”. Star the ones you like, or generate again for a fresh set.");
  }
  function generateKeep(names){
    /* re-render star states without reshuffling */
    $$("[data-bizfav]",root).forEach(function(b){
      b.textContent=favs.indexOf(b.getAttribute("data-bizfav"))>-1?"★ Saved":"☆ Save";
    });
  }
  function renderFavs(){
    $("#bizFavs",root).innerHTML=favs.length
      ?'<h4 style="margin:18px 0 4px;font-size:14px">★ Your favourites ('+favs.length+")</h4>"
        +favs.map(function(n){
          return '<div class="find"><span style="font-weight:700">'+esc(n)+'</span>'
            +'<button class="btn sm" data-copy="'+esc(n)+'">Copy</button></div>';
        }).join(""):"";
    wireCopyButtons($("#bizFavs",root));
  }
  $("#bizGo",root).addEventListener("click",generate);
  ["bizIndustry","bizStyle"].forEach(function(id){$("#"+id,root).addEventListener("input",generate)});
  generate();
};

BUILDERS["add-text-to-image"]=function(root){
  imageToolShell(root,"wm",
    '<label class="flabel" for="wmText">Your text / watermark</label>'
    +'<textarea class="inp" id="wmText" style="min-height:74px" placeholder="Type text here…">© My Photo</textarea>'
    +'<div class="cols" style="margin-top:14px"><div><label class="flabel" for="wmPos">Position</label>'
    +'<select class="inp" id="wmPos"><option value="bottom-right" selected>Bottom right</option><option value="bottom-left">Bottom left</option>'
    +'<option value="bottom-center">Bottom centre</option><option value="center">Centre</option><option value="top-right">Top right</option>'
    +'<option value="top-left">Top left</option><option value="top-center">Top centre</option></select></div>'
    +'<div><label class="flabel" for="wmColor">Text colour</label><input class="inp" id="wmColor" type="color" value="#ffffff" style="padding:6px;height:48px"></div></div>'
    +'<label class="flabel" for="wmSize" style="margin-top:14px">Text size: <span id="wmSizeV">6</span>% of image width</label>'
    +'<input type="range" id="wmSize" min="2" max="18" value="6">'
    +'<label class="flabel" for="wmOpacity">Opacity: <span id="wmOpacityV">85</span>%</label>'
    +'<input type="range" id="wmOpacity" min="10" max="100" value="85">'
    +'<div class="checkrow"><label><input type="checkbox" id="wmBold" checked> Bold text</label>'
    +'<label><input type="checkbox" id="wmShadow" checked> Shadow / outline</label></div>'
    +'<div class="row mt"><button class="btn primary" id="wmGo" disabled>⬇ Download Image with Text</button>'
    +'<select class="inp" id="wmFmt" style="width:auto;min-height:46px" aria-label="Download format"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></div>');
  var state=wireImageTool(root,"wm",function(){$("#wmGo",root).disabled=false;preview()});
  function draw(canvas){
    var img=state.loaded.img;canvas.width=state.loaded.width;canvas.height=state.loaded.height;
    var x=canvas.getContext("2d");
    var fmt=$("#wmFmt",root).value;
    if(fmt==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,canvas.width,canvas.height)}
    x.drawImage(img,0,0);
    var text=$("#wmText",root).value;if(!text.trim())return;
    var size=Math.max(10,canvas.width*(+$("#wmSize",root).value)/100);
    x.font=($("#wmBold",root).checked?"800 ":"600 ")+size+"px Arial, sans-serif";
    x.globalAlpha=+$("#wmOpacity",root).value/100;
    x.fillStyle=$("#wmColor",root).value;
    if($("#wmShadow",root).checked){x.shadowColor="rgba(0,0,0,.65)";x.shadowBlur=size/6;x.shadowOffsetY=size/18}
    var lines=text.split("\n"),lh=size*1.25,pad=size*0.7,pos=$("#wmPos",root).value;
    var blockH=lh*lines.length;
    lines.forEach(function(line,i){
      var w=x.measureText(line).width,px,py;
      if(pos.indexOf("left")>-1)px=pad;else if(pos.indexOf("right")>-1)px=canvas.width-pad-w;else px=(canvas.width-w)/2;
      if(pos.indexOf("top")===0)py=pad+size+i*lh;
      else if(pos==="center")py=(canvas.height-blockH)/2+size+i*lh;
      else py=canvas.height-pad-blockH+size+i*lh;
      x.fillText(line,px,py);
    });
    x.globalAlpha=1;
  }
  function preview(){
    if(!state.loaded)return;
    var c=document.createElement("canvas");draw(c);
    var scale=Math.min(1,900/c.width);
    var pc=document.createElement("canvas");pc.width=Math.round(c.width*scale);pc.height=Math.round(c.height*scale);
    pc.getContext("2d").drawImage(c,0,0,pc.width,pc.height);
    $("#wmOut",root).innerHTML='<img class="preview" alt="Preview with text added" src="'+pc.toDataURL("image/png")+'">'
      +'<p class="status" style="text-align:center">Live preview · download is full size '+c.width+" × "+c.height+" px</p>";
    $("#wmStatus",root).className="status ok";$("#wmStatus",root).textContent="Preview updated ✓ Adjust anything, then download.";
  }
  ["wmText","wmPos","wmColor","wmSize","wmOpacity","wmBold","wmShadow","wmFmt"].forEach(function(id){
    $("#"+id,root).addEventListener("input",function(){
      $("#wmSizeV",root).textContent=$("#wmSize",root).value;
      $("#wmOpacityV",root).textContent=$("#wmOpacity",root).value;
      preview();
    });
  });
  $("#wmGo",root).addEventListener("click",function(){
    if(!state.loaded)return;
    if(!$("#wmText",root).value.trim()){$("#wmStatus",root).className="status err";$("#wmStatus",root).textContent="Type the text or watermark first — the box above is empty.";$("#wmText",root).focus();return}
    var c=document.createElement("canvas");draw(c);
    var fmt=$("#wmFmt",root).value;
    downloadCanvas(c,baseName(state.file,"image")+"-with-text"+(fmt==="image/jpeg"?".jpg":".png"),fmt,0.92);
  });
};

BUILDERS["rotate-flip-image"]=function(root){
  imageToolShell(root,"rot",
    '<div class="toggles">'
    +'<button class="tgl" id="rotLeft">↺ Rotate left 90°</button>'
    +'<button class="tgl" id="rotRight">↻ Rotate right 90°</button>'
    +'<button class="tgl" id="rotFlipH">⇋ Flip horizontal</button>'
    +'<button class="tgl" id="rotFlipV">⇵ Flip vertical</button>'
    +'<button class="tgl" id="rotReset">Reset</button></div>'
    +'<p class="status" id="rotState">No rotation or flip yet.</p>'
    +'<div class="row mt"><button class="btn primary" id="rotGo" disabled>⬇ Download Rotated Image</button></div>');
  var angle=0,flipH=false,flipV=false;
  var state=wireImageTool(root,"rot",function(){$("#rotGo",root).disabled=false;preview()});
  function draw(canvas){
    var W=state.loaded.width,H=state.loaded.height,swap=angle===90||angle===270;
    canvas.width=swap?H:W;canvas.height=swap?W:H;
    var x=canvas.getContext("2d");
    x.translate(canvas.width/2,canvas.height/2);
    x.rotate(angle*Math.PI/180);
    x.scale(flipH?-1:1,flipV?-1:1);
    x.drawImage(state.loaded.img,-W/2,-H/2);
    return canvas;
  }
  function preview(){
    if(!state.loaded)return;
    var c=draw(document.createElement("canvas"));
    $("#rotOut",root).innerHTML=previewCanvasHTML(c,"Rotated image preview","Live preview · download is full size");
    paintPreview(root);
    $("#rotState",root).textContent="Rotation "+angle+"°"+(flipH?" · flipped horizontal":"")+(flipV?" · flipped vertical":"")
      +" · result "+c.width+" × "+c.height+" px";
    $("#rotStatus",root).className="status ok";
    $("#rotStatus",root).textContent="Preview updated ✓ Download when it looks right.";
  }
  $("#rotLeft",root).addEventListener("click",function(){angle=(angle+270)%360;preview()});
  $("#rotRight",root).addEventListener("click",function(){angle=(angle+90)%360;preview()});
  $("#rotFlipH",root).addEventListener("click",function(){flipH=!flipH;this.classList.toggle("on",flipH);preview()});
  $("#rotFlipV",root).addEventListener("click",function(){flipV=!flipV;this.classList.toggle("on",flipV);preview()});
  $("#rotReset",root).addEventListener("click",function(){
    angle=0;flipH=false;flipV=false;
    $("#rotFlipH",root).classList.remove("on");$("#rotFlipV",root).classList.remove("on");
    preview();toast("Rotation reset");
  });
  $("#rotGo",root).addEventListener("click",function(){
    if(!state.loaded)return;
    var c=draw(document.createElement("canvas"));
    downloadCanvas(c,baseName(state.file,"image")+"-rotated-"+c.width+"x"+c.height+".png","image/png");
    $("#rotStatus",root).textContent="Downloaded ✓ "+c.width+" × "+c.height+" px PNG.";
  });
};


/* ---------- SEO: keyword map, meta, schema, breadcrumbs ----------
   Pre-launch scheme: one indexable page per tool at /p/<slug>.html and one
   hub per category at /p/<category>-tools.html (Blogger page URLs). In this
   internal links use the real /p/<slug>.html hrefs (clicks intercepted
   for in-app routing; #/tool/<slug> and #/category/<name> hash routes still work),
   and title/meta/OG/canonical/JSON-LD update per view so the Blogger version
   launches with identical, already-checked values. */
var SEO_KW={
 "image-to-text":"image to text converter","spy-mode":"extract hidden text from image",
 "image-compressor":"image compressor","image-resizer":"image resizer","image-converter":"image converter",
 "qr-generator":"qr code generator","qr-reader":"qr code reader from image","password-generator":"password generator",
 "word-counter":"word counter","case-converter":"case converter","base64":"base64 encode decode",
 "json-formatter":"json formatter","color-converter":"color converter","unit-converter":"unit converter",
 "image-cropper":"image cropper","photo-filters":"photo filters online",
 "favicon-generator":"favicon generator",
 "image-to-pdf":"image to pdf converter","text-diff-checker":"text diff checker","hashtag-generator":"hashtag generator",
 "duplicate-line-remover":"remove duplicate lines",
 "age-calculator":"age calculator","percentage-calculator":"percentage calculator","bmi-calculator":"bmi calculator",
 "uuid-generator":"uuid generator","url-encoder":"url encoder decoder",
 "meme-generator":"meme generator","gif-maker":"gif maker",
 "blur-pixelate-image":"blur image online",
 "social-media-resizer":"social media image resizer",
 "svg-to-png":"svg to png converter","text-to-speech":"text to speech","speech-to-text":"speech to text",
 "find-and-replace":"find and replace text","slug-generator":"slug generator",
 
 "scientific-calculator":"scientific calculator","emi-loan-calculator":"emi calculator",
 "discount-calculator":"discount calculator","date-difference-calculator":"date difference calculator",
 "stopwatch-timer":"stopwatch online",
 "mortgage-calculator":"mortgage calculator","compound-interest-calculator":"compound interest calculator",
 "roi-calculator":"roi calculator","salary-calculator":"salary calculator",
 "vat-sales-tax-calculator":"vat calculator","invoice-generator":"invoice generator",
 "calorie-tdee-calculator":"tdee calculator",
 "pregnancy-due-date-calculator":"due date calculator","gpa-calculator":"gpa calculator",
 "grade-calculator":"grade calculator",
 "citation-generator":"citation generator","fancy-text-generator":"fancy text generator",
 
 "merge-pdf":"merge pdf","signature-generator":"signature generator","barcode-generator":"barcode generator",
 "random-name-picker":"random name picker",
 "split-pdf":"split pdf","compress-pdf":"compress pdf","pdf-to-jpg":"pdf to jpg",
 "rotate-pdf":"rotate pdf","organize-pdf":"organize pdf pages",
 "watermark-pdf":"add watermark to pdf","add-page-numbers":"add page numbers to pdf",
 "crop-pdf":"crop pdf","pdf-to-text":"pdf to text converter","sign-pdf":"sign pdf online",
 "morse-code-translator":"morse code translator","binary-translator":"binary translator","lorem-ipsum-generator":"lorem ipsum generator","number-to-words":"number to words converter","business-name-generator":"business name generator","add-text-to-image":"add text to image","rotate-flip-image":"rotate image online","csv-to-json":"csv to json converter","json-to-csv":"json to csv converter","regex-tester":"regex tester",
 "jwt-decoder":"jwt decoder","hash-generator":"hash generator","zip-creator":"zip creator",
 "zip-extractor":"zip extractor","batch-image":"batch image resize","exif-remover":"exif remover",
 "gradient-generator":"gradient generator","timestamp-converter":"timestamp converter",
 "cron-helper":"cron expression helper","sql-formatter":"sql formatter","yaml-to-json":"yaml to json converter",
 "markdown-preview":"markdown preview","image-to-base64":"image to base64","contrast-checker":"contrast checker",
 "wifi-qr-generator":"wifi qr generator","loan-calculator":"loan calculator","og-image-maker":"og image maker",
 "emoji-picker":"emoji picker","typing-speed-test":"typing speed test","color-palette-extractor":"color palette from image","image-color-picker":"color picker from image","photo-collage-maker":"photo collage maker","random-number-generator":"random number generator","tip-calculator":"tip calculator","fuel-cost-calculator":"fuel cost calculator"
};
var SEO_TITLE={
 "image-to-text":"Image to Text Converter Online Free — OCR, No Upload | ToolSpy",
 "spy-mode":"Extract Hidden Text & Metadata From an Image — Spy Mode | ToolSpy",
 "random-name-picker":"Random Name Picker — Fair Name Arena, Unlimited List | ToolSpy",
 "merge-pdf":"Merge PDF Files Online Free — No Upload | ToolSpy",
 "mortgage-calculator":"Mortgage Calculator — Monthly Payment Estimate | ToolSpy",
 "invoice-generator":"Invoice Generator — Free PDF Invoice Maker | ToolSpy",
 "qr-generator":"QR Code Generator — Free, No Expiry, PNG Download | ToolSpy",
 "image-compressor":"Image Compressor — Reduce Image Size in KB Free | ToolSpy",
 "split-pdf":"Split PDF Online Free — Extract Pages, No Upload | ToolSpy",
 "compress-pdf":"Compress PDF Online Free — Reduce File Size, No Upload | ToolSpy",
 "pdf-to-jpg":"PDF to JPG Converter Online Free — No Upload | ToolSpy",
 "rotate-pdf":"Rotate PDF Pages Online Free — No Upload | ToolSpy",
 "organize-pdf":"Organize PDF Pages Online Free — Reorder & Delete | ToolSpy",
 "watermark-pdf":"Add Watermark to PDF Online Free — No Upload | ToolSpy",
 "add-page-numbers":"Add Page Numbers to PDF Online Free | ToolSpy",
 "crop-pdf":"Crop PDF Online Free — Trim Page Margins | ToolSpy",
 "pdf-to-text":"PDF to Text Converter Online Free — No Upload | ToolSpy",
 "sign-pdf":"Sign PDF Online Free — Draw Your Signature | ToolSpy"
};
var CAT_SEO={
 Image:{slug:"image-tools",title:"Free Image Tools Online — Compress, Resize, OCR & More | ToolSpy",
  desc:"21 free image tools that run in your browser: image to text OCR, Spy Mode, image compressor, resizer, converter, cropper, meme and GIF makers. No upload, no sign-up.",
  sub:"Compress, resize, convert, crop and extract text from images — privately, with no upload."},
 Text:{slug:"text-tools",title:"Free Text Tools Online — Word Counter, Case Converter & More | ToolSpy",
  desc:"19 free text tools that run in your browser: word counter, case converter, JSON formatter, Base64, hashtag generator, text to speech and more. No upload, no sign-up.",
  sub:"Count, convert, format and generate text — privately, with no upload."},
 PDF:{slug:"pdf-tools",title:"Free PDF Tools Online — Merge, Split, Compress & Sign | ToolSpy",
  desc:"12 free PDF tools that run in your browser: merge, split, compress, PDF to JPG, rotate, organize, watermark, page numbers, crop, PDF to text, sign and image to PDF. No upload, no sign-up.",
  sub:"Merge, split, compress, convert, organize and sign PDFs — privately, with no upload. Your documents never leave your device."},
 Utility:{slug:"utility-tools",title:"Free Utility Tools Online — QR, Password, Barcode & Calculators | ToolSpy",
  desc:"26 free utility tools in your browser: QR code generator and reader, password generator, barcode maker, random name picker and everyday calculators. No sign-up.",
  sub:"QR codes, passwords, barcodes, name picker and everyday calculators — free, no sign-up."},
 Developer:{slug:"developer-tools",title:"Free Developer Tools Online — Regex, JWT, Hash, CSV & More | ToolSpy",
  desc:"14 free developer tools that run in your browser: regex tester, JWT decoder, hash generator, CSV and JSON converters, gradient and OG image makers. No upload.",
  sub:"Regex, JWT, hashes, data converters and design helpers — privately, with no upload."},
 Finance:{slug:"finance-tools",title:"Free Finance Calculators — Mortgage, Compound Interest & More | ToolSpy",
  desc:"9 free finance tools: mortgage, loan, compound interest, ROI, salary and VAT calculators, plus an invoice generator. Estimates only, no sign-up.",
  sub:"Money estimates and an invoice maker — free, private, no sign-up."}
};
var HOME_SEO={title:"ToolSpy — 101 Free Online Tools: Image to Text, PDF Tools & Spy Mode",
 desc:"101 free online tools that run in your browser: image to text OCR, Spy Mode, split, compress and sign PDFs, QR code generator, random name picker and more. No upload, no sign-up."};
var HOME_FAQ=[
 ["Are ToolSpy tools really free?","Yes. All 101 tools are free with no sign-up, no account and no watermark. Copy your result or download it straight to your device."],
 ["Do my files get uploaded?","No. Images, PDFs and text are processed inside your browser, so your files never leave your device. Heavy libraries load only when you open the tool that needs them."],
 ["What is Spy Mode?","Spy Mode shows what is hidden inside an image: metadata such as date, device and location if saved in the file, hidden text, QR codes and main colours — and it clearly says when nothing hidden is found. You can also download a clean copy with metadata removed before sharing."],
 ["How do I extract text from an image?","Open Image to Text (OCR), upload or paste a screenshot, pick the text language and tap Extract Text. English is built in; other languages download their data when needed. Then copy the text or download it as a .txt file."],
 ["Can I split, compress and sign PDFs without uploading them?","Yes. The 12 PDF tools — merge, split, compress, PDF to JPG, rotate, organize, watermark, page numbers, crop, PDF to text, sign and image to PDF — all run inside your browser. Your documents never leave your device, unlike server-based PDF sites that receive your file. Password-protected PDFs cannot be processed here."],
 ["Does ToolSpy work on a phone?","Yes. Every tool works on phone and computer in a modern browser, with large tap targets and no app to install."]];
function toolPath(t){return "/p/"+t.id+".html"}
function catPath(cat){return "/p/"+CAT_SEO[cat].slug+".html"}
function kwTitle(kw){return kw.replace(/\bwifi\b/gi,"Wi-Fi").replace(/\bzip\b/gi,"ZIP").replace(/\b\w/g,function(c){return c.toUpperCase()})
  .replace(/\b(To|From|And|Of|In|On|For)\b/g,function(m){return m.toLowerCase()})
  .replace(/\b(Ocr|Qr|Pdf|Svg|Png|Uuid|Bmi|Emi|Roi|Vat|Gpa|Tdee|Json|Url|Hex|Rgb|Hsl|Gif|Csv|Jwt|Sql|Yaml|Exif|Og|Wcag)\b/g,function(m){return m.toUpperCase()})}
function toolSeoTitle(t){
  if(SEO_TITLE[t.id])return SEO_TITLE[t.id];
  var kw=kwTitle(SEO_KW[t.id]||t.name);
  var suffix=(t.cat==="Image"||t.cat==="PDF")?"Online Free — No Upload":t.cat==="Finance"?"— Free Online Estimate"
    :t.cat==="Text"||t.cat==="Developer"?"Online — Free & Private":"Online Free — No Sign-Up";
  return kw+" "+suffix+" | ToolSpy";
}
var SEO_DESC={"random-name-picker":"Random name picker with a fair last-one-standing Name Arena. Paste or upload an unlimited list, pick one or many winners, with a Fairness Fingerprint. Free."};
function toolSeoDesc(t){
  if(SEO_DESC[t.id])return SEO_DESC[t.id];
  var tail=t.id==="speech-to-text"?" Free online, no sign-up."
    :" Free online, no sign-up — runs in your browser, nothing uploaded.";
  var d=t.desc+tail;
  return d.length>165?t.desc+" Free online, no sign-up.":d;
}
function setMeta(id,attr,val){var el=document.getElementById(id);if(el)el.setAttribute(attr,val)}
/* Static Blogger pages (articles + legal): theme adapter adds
   .static-page to <html>; pathname check is a fallback. On those
   pages the SPA must not route or overwrite title/meta. */
var TOOLSPY_STATIC=(function(){try{
  if(document.documentElement.classList.contains("static-page"))return true;
  var p=location.pathname||"";
  if(/^\/\d{4}\/\d{2}\//.test(p))return true;
  var m=p.match(/^\/p\/([a-z0-9-]+)\.html$/);
  return !!(m&&["about","privacy-policy","contact","disclaimer"].indexOf(m[1])>-1);
}catch(e){return false}})();
if(TOOLSPY_STATIC){document.documentElement.classList.add("static-page");var _lm=(location.pathname||"").match(/^\/p\/([a-z0-9-]+)\.html$/);if(_lm&&["about","privacy-policy","contact","disclaimer"].indexOf(_lm[1])>-1)document.documentElement.classList.add("static-legal");}
function setSEO(o){
  if(TOOLSPY_STATIC)return;
  document.title=o.title;
  setMeta("metaDesc","content",o.desc);
  setMeta("metaRobots","content",o.robots||"index,follow,max-image-preview:large,max-snippet:-1");
  var absPath=/^https?:\/\//.test(o.path)?o.path:"https://toolspy-tools.blogspot.com"+o.path;
  setMeta("metaCanonical","href",absPath);
  setMeta("ogType","content",o.type||"website");
  setMeta("ogTitle","content",o.title);setMeta("ogDesc","content",o.desc);setMeta("ogUrl","content",absPath);
  setMeta("twTitle","content",o.title);setMeta("twDesc","content",o.desc);
  var sc=document.getElementById("seoSchema");
  if(sc&&o.schema)sc.textContent=JSON.stringify(o.schema);
}
function orgNode(){return {"@type":"Organization","@id":"/#organization","name":"ToolSpy","url":"/",
  "description":"ToolSpy makes 101 free online tools that run privately in your browser — image to text OCR, Spy Mode hidden text extract, image, text, PDF, utility, developer and finance tools with no upload and no sign-up."}}
function faqNode(faq){return {"@type":"FAQPage","mainEntity":faq.map(function(f){
  return {"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}})}}
function absUrl(p){return /^https?:\/\//.test(p)?p:"https://toolspy-tools.blogspot.com"+p}
function crumbNode(items){return {"@type":"BreadcrumbList","itemListElement":items.map(function(it,i){
  return {"@type":"ListItem","position":i+1,"name":it[0],"item":absUrl(it[1])}})}}
function homeSchema(){return {"@context":"https://schema.org","@graph":[orgNode(),
  {"@type":"WebSite","@id":"/#website","name":"ToolSpy","url":"/","publisher":{"@id":"/#organization"},
   "description":HOME_SEO.desc,"inLanguage":"en"},
  {"@type":"WebPage","@id":"/#webpage","url":"/","name":HOME_SEO.title,
   "isPartOf":{"@id":"/#website"},"about":{"@id":"/#organization"},"inLanguage":"en"},
  faqNode(HOME_FAQ)]}}
function catSchema(cat){
  var list=TOOLS.filter(function(t){return t.cat===cat});
  return {"@context":"https://schema.org","@graph":[orgNode(),
   {"@type":"CollectionPage","@id":catPath(cat)+"#webpage","url":catPath(cat),
    "name":CAT_SEO[cat].title,"description":CAT_SEO[cat].desc,"inLanguage":"en",
    "isPartOf":{"@type":"WebSite","name":"ToolSpy","url":"/"}},
   crumbNode([["Home","/"],[cat+" Tools",catPath(cat)]]),
   {"@type":"ItemList","name":cat+" tools on ToolSpy","numberOfItems":list.length,
    "itemListElement":list.map(function(t,i){return {"@type":"ListItem","position":i+1,"name":t.name,"url":absUrl(toolPath(t))}})}]};
}
var APP_CAT={Image:"MultimediaApplication",Text:"UtilitiesApplication",PDF:"UtilitiesApplication",Utility:"UtilitiesApplication",Finance:"FinanceApplication",Developer:"DeveloperApplication"};
function toolSchema(t){
  return {"@context":"https://schema.org","@graph":[orgNode(),
   {"@type":"WebApplication","@id":toolPath(t)+"#app","name":t.name,"url":absUrl(toolPath(t)),
    "description":toolSeoDesc(t),"applicationCategory":APP_CAT[t.cat]||"UtilitiesApplication",
    "operatingSystem":"Any (web browser)","browserRequirements":"Requires JavaScript. Works in a modern web browser on phone or computer.",
    "inLanguage":"en","isAccessibleForFree":true,
    "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},
    "publisher":{"@id":"/#organization"}},
   crumbNode([["Home","/"],[t.cat+" Tools",catPath(t.cat)],[t.name,toolPath(t)]]),
   {"@type":"HowTo","name":"How to use "+t.name,
    "step":t.how.map(function(s,i){return {"@type":"HowToStep","position":i+1,"text":s}})},
   faqNode(t.faq)]};
}

/* Data-driven depth section (Quick Facts / When to use / Good to know):
   built from the tool's own name, description, steps and category so every
   tool page carries useful, honest, non-duplicated copy without bloating
   the bundle with 101 hand-written blocks. */
var CAT_PITFALL={
 Image:"Very large photos can be slow on older phones, and saving as JPG removes transparency — keep a copy of your original file before editing.",
 Text:"Check the result before you rely on it for important documents, especially with special characters or very long text.",
 PDF:"Password-protected PDFs cannot be processed in the browser, and very large documents depend on your device memory. Keep your original file as a backup.",
 Utility:"Double-check values before using them for anything important — a small typing mistake changes the result.",
 Finance:"This is an estimate for planning only, not financial advice. Lender fees, taxes and exact dates can change the real figures.",
 Developer:"Never paste live passwords, private keys or production tokens into any online tool — test with sample data first."};
function toolDepthHTML(t){
  var upload=t.id==="speech-to-text"?"Uses your microphone with permission":"No — runs in your browser";
  var rows=[["Price","Free"],["Sign-up","Not needed"],["File upload",upload],
    ["Works on","Phone and computer"],["Category",t.cat+" tools"],["Watermark","None"]];
  return '<section class="howto"><h2 style="font-size:22px;margin:0 0 12px">Quick facts</h2>'
    +'<table class="facts-table"><tbody>'
    +rows.map(function(r){return "<tr><th>"+esc(r[0])+"</th><td>"+esc(r[1])+"</td></tr>"}).join("")
    +"</tbody></table>"
    +'<h3 style="margin:18px 0 6px">When to use '+esc(t.name)+"</h3><p>"
    +esc(t.desc)+" Use it when you need the job done quickly without installing an app, creating an account or sending your file to a server — open the page, follow the steps above, then copy or download the result.</p>"
    +'<h3 style="margin:18px 0 6px">Good to know</h3><p>'+esc(CAT_PITFALL[t.cat]||CAT_PITFALL.Utility)+"</p></section>";
}
/* Related tools by real relevance (shared keyword tokens), plus the next two
   tools in the same category so every tool is linked from its neighbours and
   none is orphaned. */
function relatedTools(t){
  var mine={};(t.name+" "+t.keys).toLowerCase().split(/[^a-z0-9]+/).forEach(function(w){if(w.length>2)mine[w]=1});
  var scored=TOOLS.filter(function(x){return x.id!==t.id}).map(function(x){
    var score=(x.cat===t.cat?3:0)+(x.pop?1:0);
    (x.name+" "+x.keys).toLowerCase().split(/[^a-z0-9]+/).forEach(function(w){if(mine[w])score+=2});
    return {t:x,score:score};
  }).sort(function(a,b){return b.score-a.score});
  var out=[],seen={};
  scored.slice(0,4).forEach(function(r){out.push(r.t);seen[r.t.id]=1});
  var sameCat=TOOLS.filter(function(x){return x.cat===t.cat});
  var idx=sameCat.indexOf(t);
  [1,2].forEach(function(off){
    var n=sameCat[(idx+off)%sameCat.length];
    if(n&&n.id!==t.id&&!seen[n.id]){out.push(n);seen[n.id]=1}
  });
  return out.slice(0,6);
}
function crumbsHTML(t){
  return '<nav class="crumbs" aria-label="Breadcrumb"><a href="/" data-nav="home">Home</a><span aria-hidden="true">›</span>'
    +'<a href="'+catPath(t.cat)+'" data-crumb-cat="'+t.cat+'">'+t.cat+' Tools</a><span aria-hidden="true">›</span>'
    +'<span aria-current="page">'+esc(t.name)+"</span></nav>";
}
var currentView={kind:"home"};
function setHash(h){
  if(location.hash===h)return;
  try{history.pushState(null,"",h)}catch(e){location.hash=h}
}

/* ---------- routing & home ---------- */
var currentCat="All",currentQuery="";
function cardHTML(t){
  return '<a class="card" href="'+toolPath(t)+'" data-tool="'+t.id+'" aria-label="'+esc(t.name)+' — free online tool"><span class="row" style="justify-content:space-between;width:100%">'
    +'<span class="tile" style="background:'+t.color+'">'+ICONS[t.icon]+"</span>"
    +'<span class="row" style="gap:6px">'+(t.isNew?'<span class="new-badge">✨ NEW</span>':"")+(t.pop?'<span class="pop-badge">★ POPULAR</span>':"")+'<span class="fav-star" data-favstar="'+t.id+'" role="button" tabindex="0" aria-label="Favorite '+esc(t.name)+'" title="Favorite">'+(tsIsFav(t.id)?"★":"☆")+'</span></span></span>'
    +"<h3>"+esc(t.name)+"</h3><p>"+esc(t.desc)+'</p>'
    +'<span class="meta"><span class="tag">'+t.cat+'</span><span class="open">Open tool →</span></span></a>';
}
function wireCards(root){if(TOOLSPY_STATIC)return;
  $$("[data-favstar]",root).forEach(function(s){s.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();tsToggleFav(s.getAttribute("data-favstar"))})});
  $$("[data-tool]",root).forEach(function(c){c.addEventListener("click",function(e){e.preventDefault();openTool(c.getAttribute("data-tool"))})})}
function renderHome(){
  var tc=document.getElementById("toolCount");if(tc)tc.textContent=TOOLS.length;
  var pop=TOOLS.filter(function(t){return t.pop});
  $("#popGrid").innerHTML=pop.map(cardHTML).join("");wireCards($("#popGrid"));
  $("#popChips").innerHTML=pop.map(function(t){return '<a class="chip" href="'+toolPath(t)+'" data-tool="'+t.id+'">'+esc(t.name)+"</a>"}).join("");
  wireCards($("#popChips"));
  renderGrid();
  var catCounts={All:TOOLS.length};
  TOOLS.forEach(function(t){catCounts[t.cat]=(catCounts[t.cat]||0)+1});
  $$("#catBar .cat-btn").forEach(function(b){
    var c=b.getAttribute("data-cat");
    var label={All:"All",Image:"🖼 Image",Text:"✍ Text",PDF:"📄 PDF",Utility:"🧰 Utility",Finance:"💰 Finance",Developer:"💻 Developer"}[c]||c;
    b.textContent=label+" ("+(catCounts[c]||0)+")";
  });
  [["footImageH","Image Tools","Image"],["footTextH","Text Tools","Text"],
   ["footPdfH","PDF Tools","PDF"],["footUtilH","Utility","Utility"],["footFinanceH","Finance","Finance"],["footDevH","Developer","Developer"]].forEach(function(trip){
    var h=document.getElementById(trip[0]);
    if(h)h.textContent=trip[1]+" ("+(catCounts[trip[2]]||0)+")";
  });
  [["footImage","Image"],["footText","Text"],["footPdf","PDF"],["footUtil","Utility"],["footFinance","Finance"],["footDev","Developer"]].forEach(function(pair){
    var el=document.getElementById(pair[0]);if(!el)return;
    el.innerHTML=TOOLS.filter(function(t){return t.cat===pair[1]}).map(function(t){
      return '<a class="flink" href="'+toolPath(t)+'" data-tool="'+t.id+'">'+esc(t.name)+"</a>"}).join("");
    wireCards(el);
  });
  tsRenderFavRecent();
}
function renderGrid(){
  var q=currentQuery.trim().toLowerCase();
  var list=TOOLS.filter(function(t){
    if(currentCat!=="All"&&t.cat!==currentCat)return false;
    if(!q)return true;
    return (t.name+" "+t.desc+" "+t.cat+" "+t.keys).toLowerCase().indexOf(q)>-1;
  });
  var adPrefix=q?"search":(currentCat==="All"?"home":currentCat.toLowerCase());
  var gridHTML="";
  list.forEach(function(t,i){
    gridHTML+=cardHTML(t);
    if((i+1)%8===0)gridHTML+=adSlot(adPrefix+"-infeed-"+((i+1)/8),"in-feed");
  });
  $("#toolGrid").innerHTML=list.length?gridHTML
    :'<div class="empty"><h3 style="margin:0 0 8px">No tools found for “'+esc(currentQuery)+'”</h3><p style="margin:0">Try “ocr”, “spy”, “mortgage”, “invoice”, “pdf” or “emoji”.</p></div>';
  wireCards($("#toolGrid"));
  $("#allTitle").textContent=q?'Results for “'+currentQuery+'”':(currentCat==="All"?"All Tools":currentCat+" Tools");
  $("#allSub").textContent=q?list.length+" tool"+(list.length===1?"":"s")+" found · every tool is free and private."
    :(currentCat==="All"?list.length+" tools · every tool is free and private. Pick a category or search above."
      :list.length+" free "+currentCat.toLowerCase()+" tools · "+CAT_SEO[currentCat].sub);
  if(q&&(currentView.kind==="home"||currentView.kind==="category")){
    document.title="Search: "+currentQuery+" — ToolSpy Tools";
    setMeta("metaRobots","content","noindex,follow");
  }else if(!q&&currentView.kind==="home"){
    /* Clearing a search must restore the home title/robots, or the home
       page stays noindex with a stale "Search:" title. */
    setSEO({title:HOME_SEO.title,desc:HOME_SEO.desc,path:"/",schema:homeSchema()});
  }else if(!q&&currentView.kind==="category"){
    /* Same restore for a search typed inside a category view: back to
       that category's title/robots instead of stale "Search:" noindex. */
    var cc=currentView.cat;
    setSEO({title:CAT_SEO[cc].title,desc:CAT_SEO[cc].desc,path:catPath(cc),schema:catSchema(cc)});
  }
  $$("#catBar .cat-btn").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-cat")===currentCat)});
}
function setNav(name){
  $$("nav.main button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-nav")===name)});
  $$(".bnav button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-nav")===name)});
}
function goHome(cat,skipHash){
  tsRenderFavRecent();
  var dlp=document.querySelector(".dl-fallback");if(dlp)dlp.remove();
  $("#toolView").style.display="none";$("#homeView").style.display="block";
  if(cat&&cat!=="home"){currentCat=cat;currentQuery="";$("#searchInput").value="";
    currentView={kind:"category",cat:cat};renderGrid();setNav(cat);
    setSEO({title:CAT_SEO[cat].title,desc:CAT_SEO[cat].desc,path:catPath(cat),schema:catSchema(cat)});
    if(!skipHash)setHash("#/category/"+cat.toLowerCase());
    var el=$("#allSec");if(el)el.scrollIntoView({behavior:"smooth"})}
  else{currentCat="All";currentQuery="";$("#searchInput").value="";
    currentView={kind:"home"};renderGrid();setNav("home");
    setSEO({title:HOME_SEO.title,desc:HOME_SEO.desc,path:"/",schema:homeSchema()});
    if(!skipHash)setHash("#/");
    window.scrollTo({top:0,behavior:"smooth"})}
}
function openTool(id,skipHash){
  var t=toolById(id);if(!t)return;
  var dlp=document.querySelector(".dl-fallback");if(dlp)dlp.remove();
  $("#homeView").style.display="none";$("#toolView").style.display="block";
  currentView={kind:"tool",id:id};tsPushRecent(id);
  setSEO({title:toolSeoTitle(t),desc:toolSeoDesc(t),path:toolPath(t),type:"website",schema:toolSchema(t)});
  if(!skipHash)setHash("#/tool/"+t.id);
  setNav(t.cat);
  var related=relatedTools(t);
  var privacyTag=t.id==="speech-to-text"?"No sign-up":"No upload · Private";
  $("#toolWrap").innerHTML=
    crumbsHTML(t)
    +'<button class="btn sm back" id="backBtn">← All tools</button>'
    +'<div class="tool-head"><span class="tile" style="background:'+t.color+'">'+ICONS[t.icon]+"</span>"
    +"<div><h1>"+esc(t.name)+"</h1><p>"+esc(t.desc)+" Free online with no sign-up"
    +(t.id==="speech-to-text"?".":" — it runs in your browser, so nothing is uploaded.")
    +'</p><div class="row" style="margin-top:10px"><span class="tag">'+t.cat+' tool</span><span class="tag">Free</span><span class="tag">No sign-up</span><span class="tag">'+privacyTag+'</span></div></div></div>'
    +adSlot("tool-top","leaderboard")
    +'<div id="toolBody"></div>'
    +adSlot("tool-rectangle","rectangle")
    +'<section class="howto"><h2 style="font-size:22px;margin:0 0 12px">How to use '+esc(t.name)+"</h2><ol>"
    +t.how.map(function(s){return "<li>"+esc(s)+"</li>"}).join("")+"</ol></section>"
    +toolDepthHTML(t)
    +adSlot("tool-in-article","in-article")
    +'<section class="howto"><h2 style="font-size:22px;margin:0 0 6px">Frequently asked questions</h2>'
    +t.faq.map(function(f){return '<details class="faq"><summary>'+esc(f[0])+"</summary><p>"+esc(f[1])+"</p></details>"}).join("")+"</section>"
    +(related.length?'<section class="howto"><h2 style="font-size:22px;margin:0">Related tools</h2><div class="related">'
      +related.map(function(r){return '<a class="chip" href="'+toolPath(r)+'" data-tool="'+r.id+'" style="background:var(--surface);color:var(--ink);border-color:var(--line)">'+esc(r.name)+"</a>"}).join("")+"</div></section>":"")
    +adSlot("tool-bottom","leaderboard");
  $("#backBtn").addEventListener("click",function(){goHome("home")});
  $$("[data-crumb-cat]",$("#toolWrap")).forEach(function(a){
    a.addEventListener("click",function(e){e.preventDefault();goHome(a.getAttribute("data-crumb-cat"))})});
  $$('.crumbs [data-nav="home"]',$("#toolWrap")).forEach(function(a){
    a.addEventListener("click",function(e){e.preventDefault();goHome("home")})});
  wireCards($("#toolWrap"));
  var fb=$("#favBtn");if(fb){syncFavBtn();fb.addEventListener("click",function(){tsToggleFav(id)})}
  BUILDERS[id]($("#toolBody"));
  window.scrollTo({top:0});
}
$$("[data-nav]").forEach(function(b){b.addEventListener("click",function(){
  var n=b.getAttribute("data-nav");
  if(TOOLSPY_STATIC){location.href=(n==="home"||n==="search")?"/":catPath(n);return}
  if(n==="search"){goHome("home");setTimeout(function(){$("#searchInput").focus()},350)}
  else goHome(n);
})});
$$("#catBar .cat-btn").forEach(function(b){b.addEventListener("click",function(){
  var c=b.getAttribute("data-cat");
  if(c==="All"){goHome("home");return}
  currentCat=c;currentQuery="";$("#searchInput").value="";
  currentView={kind:"category",cat:c};setNav(c);renderGrid();
  setSEO({title:CAT_SEO[c].title,desc:CAT_SEO[c].desc,path:catPath(c),schema:catSchema(c)});
  setHash("#/category/"+c.toLowerCase());
})});
$("#searchInput").addEventListener("input",function(){currentQuery=this.value;renderGrid()});
$("#searchBtn").addEventListener("click",function(){currentQuery=$("#searchInput").value;renderGrid();
  $("#allSec").scrollIntoView({behavior:"smooth"})});
$("#searchInput").addEventListener("keydown",function(e){if(e.key==="Enter"){$("#searchBtn").click()}});
function dismissAdAnchor(){
  var a=document.getElementById("adAnchor");if(a)a.remove();
  document.body.classList.remove("ad-anchor-on");
}
try{if(sessionStorage.getItem("toolspy-anchor-closed")==="1")dismissAdAnchor()}catch(e){}
var adAnchorClose=document.getElementById("adAnchorClose");
if(adAnchorClose)adAnchorClose.addEventListener("click",function(){
  try{sessionStorage.setItem("toolspy-anchor-closed","1")}catch(e){}
  dismissAdAnchor();
});

/* ---------- UX: favorites, recent, drop anything, Cmd+K ---------- */
function tsStore(key,val){try{if(val===undefined){var v=localStorage.getItem(key);return v?JSON.parse(v):null}localStorage.setItem(key,JSON.stringify(val))}catch(e){return null}}
function tsFavs(){return tsStore("toolspy-favorites")||[]}
function tsRecent(){return tsStore("toolspy-recent")||[]}
function tsIsFav(id){return tsFavs().indexOf(id)>-1}
function tsToggleFav(id){var f=tsFavs(),i=f.indexOf(id);
  if(i>-1)f.splice(i,1);else f.unshift(id);
  tsStore("toolspy-favorites",f.slice(0,30));
  toast(i>-1?"Removed from favorites":"★ Added to favorites");
  renderHome();if(currentView.kind==="tool")syncFavBtn();
}
function tsPushRecent(id){var r=tsRecent().filter(function(x){return x!==id});r.unshift(id);tsStore("toolspy-recent",r.slice(0,12))}
function syncFavBtn(){var b=document.getElementById("favBtn");if(!b)return;
  var on=tsIsFav(b.getAttribute("data-fav"));
  b.textContent=on?"★ Favorited":"☆ Favorite";b.setAttribute("aria-pressed",on?"true":"false")}
var tsStagedFile=null;
function tsSuggest(file){
  var name=(file.name||"").toLowerCase(),type=file.type||"";
  var ext=name.split(".").pop();
  if(type.indexOf("image/")===0||["png","jpg","jpeg","webp","gif","bmp","svg"].indexOf(ext)>-1)
    return ext==="svg"?["svg-to-png","image-compressor","image-to-text"]:["image-to-text","spy-mode","image-compressor","image-resizer","exif-remover","batch-image","image-to-base64","image-to-pdf"];
  if(type==="application/pdf"||ext==="pdf")return["merge-pdf","split-pdf","compress-pdf","pdf-to-jpg","pdf-to-text","sign-pdf"];
  if(ext==="csv")return["csv-to-json","word-counter"];
  if(ext==="json")return["json-formatter","json-to-csv"];
  if(ext==="yaml"||ext==="yml")return["yaml-to-json"];
  if(ext==="zip")return["zip-extractor"];
  if(ext==="md")return["markdown-preview","word-counter"];
  if(type.indexOf("text/")===0||["txt","log"].indexOf(ext)>-1)return["word-counter","case-converter","text-diff-checker","hash-generator"];
  return["zip-creator","hash-generator","spy-mode"];
}
function tsOpenStaged(id){
  openTool(id);
  if(!tsStagedFile)return;
  var f=tsStagedFile;
  setTimeout(function(){
    var input=document.querySelector("#toolBody input[type=file]");
    if(input&&typeof DataTransfer!=="undefined"){
      try{var dt=new DataTransfer();dt.items.add(f);input.files=dt.files;
        input.dispatchEvent(new Event("change",{bubbles:true}));
        toast("File loaded into the tool ✓");return}catch(e){}
    }
    toast("Tool opened — add your file there");
  },60);
}
function tsInitUX(){
  var home=document.getElementById("homeView");
  if(!home||document.getElementById("dropAny"))return;
  var wrap=home.querySelector(".wrap");
  var sec=document.createElement("section");
  sec.className="block";sec.id="uxSec";
  sec.innerHTML='<div class="drop drop-any" id="dropAny" role="button" tabindex="0" aria-label="Drop any file to find matching tools">'
    +'<strong>📥 Drop anything</strong><span>Drop a file or paste (Ctrl+V) — we detect it locally and suggest matching tools. 0 bytes uploaded.</span></div>'
    +'<input type="file" id="dropAnyFile" hidden><div id="dropSuggest" style="margin-top:10px"></div>'
    +'<div id="favSec"></div><div id="recentSec"></div>';
  var popular=document.getElementById("popularSec");
  if(popular&&popular.parentNode)popular.parentNode.insertBefore(sec,popular);
  else if(wrap)wrap.appendChild(sec);
  var dz=document.getElementById("dropAny"),fi=document.getElementById("dropAnyFile");
  function handle(file){
    if(!file)return;tsStagedFile=file;
    var ids=tsSuggest(file).filter(function(id){return toolById(id)});
    document.getElementById("dropSuggest").innerHTML='<p class="status ok">✓ Detected “'+esc(file.name||"pasted file")+'” ('+fmtBytes(file.size)+') — open it with:</p>'
      +'<div class="row" style="gap:8px;flex-wrap:wrap">'+ids.map(function(id){
        return '<button class="btn" data-suggest="'+id+'">'+esc(toolById(id).name)+"</button>"}).join("")+"</div>";
    $$("[data-suggest]").forEach(function(b){b.addEventListener("click",function(){tsOpenStaged(b.getAttribute("data-suggest"))})});
  }
  dz.addEventListener("click",function(){fi.click()});
  dz.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}});
  fi.addEventListener("change",function(){handle(fi.files[0]);fi.value=""});
  ["dragover","dragenter"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over")})});
  ["dragleave","drop"].forEach(function(ev){dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over")})});
  dz.addEventListener("drop",function(e){handle(e.dataTransfer.files&&e.dataTransfer.files[0])});
  document.addEventListener("paste",function(e){
    if(currentView.kind!=="home"&&currentView.kind!=="category")return;
    if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
    var items=(e.clipboardData||{}).items||[];
    for(var i=0;i<items.length;i++){if(items[i].kind==="file"){handle(items[i].getAsFile());break}}
  });
  /* Cmd/Ctrl+K search modal */
  var modal=document.createElement("div");
  modal.className="cmdk";modal.id="cmdk";modal.hidden=true;
  modal.innerHTML='<div class="cmdk-card" role="dialog" aria-modal="true" aria-label="Search tools">'
    +'<input class="inp" id="cmdkInput" type="search" placeholder="Search '+TOOLS.length+' tools…" aria-label="Search tools">'
    +'<div class="cmdk-list" id="cmdkList"></div>'
    +'<p class="status">↑↓ to move · Enter to open · Esc to close</p></div>';
  document.body.appendChild(modal);
  var sel=0,results=[];
  function renderCmdk(){
    var q=document.getElementById("cmdkInput").value.trim().toLowerCase();
    results=TOOLS.filter(function(t){return !q||(t.name+" "+t.desc+" "+t.cat+" "+t.keys).toLowerCase().indexOf(q)>-1}).slice(0,12);
    if(sel>=results.length)sel=0;
    document.getElementById("cmdkList").innerHTML=results.length?results.map(function(t,i){
      return '<button class="cmdk-item'+(i===sel?" on":"")+'" data-cmdk="'+t.id+'"><span>'+esc(t.name)+'</span><span class="tag">'+t.cat+"</span></button>"}).join("")
      :'<p class="status">No tools found.</p>';
    $$("[data-cmdk]",modal).forEach(function(b){b.addEventListener("click",function(){closeCmdk();openTool(b.getAttribute("data-cmdk"))})});
  }
  function openCmdk(){modal.hidden=false;sel=0;document.getElementById("cmdkInput").value="";renderCmdk();
    setTimeout(function(){document.getElementById("cmdkInput").focus()},30)}
  function closeCmdk(){modal.hidden=true}
  document.getElementById("cmdkInput").addEventListener("input",function(){sel=0;renderCmdk()});
  document.getElementById("cmdkInput").addEventListener("keydown",function(e){
    if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(results.length-1,sel+1);renderCmdk()}
    else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(0,sel-1);renderCmdk()}
    else if(e.key==="Enter"&&results[sel]){closeCmdk();openTool(results[sel].id)}
  });
  modal.addEventListener("click",function(e){if(e.target===modal)closeCmdk()});
  document.addEventListener("keydown",function(e){
    if((e.metaKey||e.ctrlKey)&&String(e.key).toLowerCase()==="k"){e.preventDefault();modal.hidden?openCmdk():closeCmdk()}
    else if(e.key==="Escape"&&!modal.hidden)closeCmdk();
  });
  var search=document.getElementById("searchInput");
  if(search)search.placeholder="Search "+TOOLS.length+" tools… (Ctrl+K) try “ocr”, “spy”, “regex”, “zip”, “mortgage”";
}
function tsRenderFavRecent(){
  var fav=document.getElementById("favSec"),rec=document.getElementById("recentSec");
  if(!fav||!rec)return;
  function section(title,ids){
    var tools=ids.map(toolById).filter(Boolean);
    if(!tools.length)return "";
    return '<div class="sec-head" style="margin-top:22px"><div><h2>'+title+'</h2></div></div><div class="grid">'
      +tools.map(cardHTML).join("")+"</div>";
  }
  fav.innerHTML=section("★ Your Favorites",tsFavs());
  rec.innerHTML=section("🕘 Recently Used",tsRecent());
  wireCards(fav);wireCards(rec);
}

tsInitUX();
renderHome();
function routeFromHash(){
  if(TOOLSPY_STATIC)return;
  var h=location.hash||"";
  var m=h.match(/^#\/tool\/([a-z0-9-]+)$/);
  if(m&&toolById(m[1])){if(!(currentView.kind==="tool"&&currentView.id===m[1]))openTool(m[1],true);return}
  var c=h.match(/^#\/category\/(image|text|pdf|utility|finance|developer)$/i);
  if(c){var cl=c[1].toLowerCase(),cat=cl==="pdf"?"PDF":cl.charAt(0).toUpperCase()+cl.slice(1);
    if(!(currentView.kind==="category"&&currentView.cat===cat))goHome(cat,true);return}
  if(h==="#/"||h===""||h==="#"){
    if(currentView.kind!=="home")goHome("home",true);
    else setSEO({title:HOME_SEO.title,desc:HOME_SEO.desc,path:"/",schema:homeSchema()});
  }
}
/* Real /p/<slug>.html hrefs for crawlers/right-click; plain left-clicks are
   intercepted and routed in-app (no full reload). Modified clicks
   (ctrl/cmd/shift/middle) keep native behaviour and open the real page. */
document.addEventListener("click",function(e){
  if(TOOLSPY_STATIC)return;
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href^="/p/"]');
  if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
  var m=(a.getAttribute("href")||"").match(/^\/p\/([a-z0-9-]+)\.html$/);
  if(!m)return;
  var cats={"image-tools":"Image","text-tools":"Text","pdf-tools":"PDF","utility-tools":"Utility","finance-tools":"Finance","developer-tools":"Developer"};
  if(cats[m[1]]){e.preventDefault();goHome(cats[m[1]])}
  else if(toolById(m[1])){e.preventDefault();openTool(m[1])}
});
window.addEventListener("hashchange",routeFromHash);
routeFromHash();
