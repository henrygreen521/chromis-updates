/* Chromecraft: adds a Minecraft-style game to the Games folder.
   First launch downloads the game and installs it (saved in this browser), after that it starts right away. */
var CC_URL='https://github.com/henrygreen521/eaglercraft/releases/download/1.0/eaglercraft-26.2.html';
var CC_CACHE='chromecraft-v1';
var CC_LOGO='data:image/jpeg;base64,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';
var CC_SVG='<defs><linearGradient id="ccbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8defc"/><stop offset="1" stop-color="#5fb0e6"/></linearGradient></defs><circle cx="24" cy="24" r="23" fill="url(#ccbg)"/><ellipse cx="24" cy="41.5" rx="13" ry="2.6" fill="#000" opacity=".18"/><g shape-rendering="crispEdges"><g transform="matrix(2 1 0 2.25 8 14)"><path fill="#4f9a31" d="M0 0h1v1h-1zM5 0h1v1h-1zM7 0h1v1h-1zM4 1h1v1h-1zM7 1h1v1h-1zM2 2h1v1h-1z"/><path fill="#3f8a2a" d="M1 0h1v1h-1zM4 0h1v1h-1zM1 1h1v1h-1zM3 1h1v1h-1zM5 1h2v1h-2zM7 2h1v1h-1z"/><path fill="#6dbf47" d="M2 0h2v1h-2zM6 0h1v1h-1zM4 2h1v1h-1z"/><path fill="#5cae3a" d="M0 1h1v1h-1zM2 1h1v1h-1zM1 2h1v1h-1zM3 2h1v1h-1z"/><path fill="#7a4a2a" d="M0 2h1v1h-1zM3 3h2v1h-2zM3 4h1v1h-1zM0 5h1v1h-1zM5 5h3v1h-3zM3 6h2v1h-2zM7 6h1v1h-1zM0 7h1v1h-1z"/><path fill="#8f8f8f" d="M5 2h1v1h-1zM2 6h1v1h-1zM4 7h1v1h-1z"/><path fill="#9a6a40" d="M6 2h1v1h-1zM6 3h1v1h-1zM3 5h1v1h-1zM5 7h1v1h-1zM7 7h1v1h-1z"/><path fill="#6b4226" d="M0 3h3v1h-3zM2 5h1v1h-1zM1 6h1v1h-1zM1 7h1v1h-1z"/><path fill="#8b5a35" d="M5 3h1v1h-1zM7 3h1v1h-1zM0 4h3v1h-3zM4 4h4v1h-4zM1 5h1v1h-1zM4 5h1v1h-1zM0 6h1v1h-1zM5 6h2v1h-2zM2 7h2v1h-2zM6 7h1v1h-1z"/><rect width="8" height="8" fill="#000" opacity=".14"/></g><g transform="matrix(2 -1 0 2.25 24 22)"><path fill="#6dbf47" d="M0 0h1v1h-1zM4 0h1v1h-1zM1 2h1v1h-1zM4 2h1v1h-1z"/><path fill="#3f8a2a" d="M1 0h1v1h-1zM6 0h2v1h-2zM0 1h1v1h-1zM5 1h3v1h-3zM7 2h1v1h-1z"/><path fill="#4f9a31" d="M2 0h1v1h-1zM5 0h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1z"/><path fill="#5cae3a" d="M3 0h1v1h-1zM1 1h1v1h-1zM3 1h1v1h-1zM0 2h1v1h-1zM6 2h1v1h-1z"/><path fill="#6b4226" d="M2 2h1v1h-1zM5 2h1v1h-1zM0 4h2v1h-2zM3 4h1v1h-1zM7 5h1v1h-1zM0 6h1v1h-1zM1 7h1v1h-1zM5 7h1v1h-1zM7 7h1v1h-1z"/><path fill="#7a4a2a" d="M3 2h1v1h-1zM1 3h2v1h-2zM6 4h1v1h-1zM6 5h1v1h-1zM2 6h2v1h-2zM6 6h2v1h-2zM2 7h2v1h-2zM6 7h1v1h-1z"/><path fill="#8f8f8f" d="M0 3h1v1h-1zM3 3h1v1h-1zM4 4h1v1h-1zM2 5h1v1h-1zM5 5h1v1h-1z"/><path fill="#9a6a40" d="M4 3h1v1h-1zM5 4h1v1h-1zM7 4h1v1h-1zM3 5h2v1h-2zM5 6h1v1h-1zM4 7h1v1h-1z"/><path fill="#8b5a35" d="M5 3h3v1h-3zM2 4h1v1h-1zM0 5h2v1h-2zM1 6h1v1h-1zM4 6h1v1h-1zM0 7h1v1h-1z"/><rect width="8" height="8" fill="#000" opacity=".34"/></g><g transform="matrix(2 1 -2 1 24 6)"><path fill="#4f9a31" d="M0 0h1v1h-1zM5 0h1v1h-1zM1 1h1v1h-1zM4 1h1v1h-1zM3 2h1v1h-1zM7 2h1v1h-1zM2 3h1v1h-1zM7 3h1v1h-1zM5 4h2v1h-2zM0 5h2v1h-2zM1 6h1v1h-1zM4 6h1v1h-1zM7 6h1v1h-1zM5 7h1v1h-1z"/><path fill="#5cae3a" d="M1 0h1v1h-1zM3 0h1v1h-1zM6 0h1v1h-1zM0 1h1v1h-1zM2 1h2v1h-2zM6 1h2v1h-2zM5 2h1v1h-1zM0 3h2v1h-2zM4 3h1v1h-1zM1 4h3v1h-3zM4 5h1v1h-1zM3 6h1v1h-1zM6 6h1v1h-1zM0 7h1v1h-1z"/><path fill="#6dbf47" d="M2 0h1v1h-1zM4 0h1v1h-1zM7 0h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM5 3h2v1h-2zM0 4h1v1h-1zM4 4h1v1h-1zM7 4h1v1h-1zM3 5h1v1h-1zM5 5h2v1h-2zM0 6h1v1h-1zM1 7h1v1h-1zM3 7h1v1h-1zM6 7h2v1h-2z"/><path fill="#3f8a2a" d="M5 1h1v1h-1zM1 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM3 3h1v1h-1zM2 5h1v1h-1zM7 5h1v1h-1zM2 6h1v1h-1zM5 6h1v1h-1zM2 7h1v1h-1zM4 7h1v1h-1z"/></g></g><path d="M24 6 40 14v18l-16 8-16-8V14z" fill="none" stroke="#0003" stroke-width=".6" stroke-linejoin="round"/>';

WP.css('chromecraft',
'.cc-ld{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#fff;font-family:ui-monospace,Menlo,Consolas,monospace;transition:opacity .45s ease;'
 +'background:conic-gradient(#3b2817 25%,#33220f 0 50%,#3b2817 0 75%,#33220f 0) 0 0/64px 64px}'
+'.cc-ld:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,.15),rgba(0,0,0,.75))}'
+'.cc-ld.out{opacity:0;pointer-events:none}'
+'.cc-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;width:min(420px,88%);text-align:center}'
+'.cc-logo{width:112px;height:112px;border-radius:22px;box-shadow:0 8px 0 rgba(0,0,0,.35),0 0 0 4px #000;animation:ccbob 1.8s ease-in-out infinite}'
+'.cc-title{font-size:26px;font-weight:800;letter-spacing:.04em;text-shadow:3px 3px 0 #000}'
+'.cc-bar{width:100%;height:20px;background:#2a2a2a;border:3px solid #000;box-shadow:inset 0 0 0 2px #555;position:relative;overflow:hidden}'
+'.cc-bar i{position:absolute;left:0;top:0;bottom:0;width:0;background:#5cae3a;box-shadow:inset 0 4px 0 #8be05f,inset 0 -4px 0 #3f8a2a;transition:width .2s linear}'
+'.cc-bar:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 14px,rgba(0,0,0,.35) 14px 16px)}'
+'.cc-bar.ind i{width:35%;transition:none;animation:ccslide 1.1s linear infinite}'
+'.cc-bar.err i{width:100%;background:#c0392b;box-shadow:inset 0 4px 0 #e8685a,inset 0 -4px 0 #8e2a20}'
+'.cc-st{font-size:14px;min-height:1.3em;text-shadow:2px 2px 0 #000}'
+'.cc-tip{font-size:12px;opacity:.75;min-height:2.6em;max-width:340px;text-shadow:1px 1px 0 #000}'
+'.cc-btn{all:unset;cursor:pointer;background:#5cae3a;color:#fff;font-weight:700;padding:8px 20px;border:3px solid #000;box-shadow:inset 0 -4px 0 #3f8a2a,inset 0 3px 0 #8be05f;text-shadow:2px 2px 0 #000}'
+'.cc-btn[hidden]{display:none}'
+'.cc-btn:hover{background:#6dbf47}.cc-btn:focus-visible{outline:3px solid #fff}'
+'@keyframes ccbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}'
+'@keyframes ccslide{from{left:-35%}to{left:100%}}'
+'@media (prefers-reduced-motion:reduce){.cc-logo,.cc-bar.ind i{animation:none}}');

var CC_TIPS=[
 'Click inside the game to capture your mouse. Press Esc to let go.',
 'The first launch downloads the game. After that it starts right away.',
 'Make the window bigger or go fullscreen for a better view.',
 'Chromecraft keeps its own copy of the game in this browser.'
];

/* ---- get the game: saved copy first, otherwise download it and install it ---- */
var ccBlobUrl=null,ccPending=null,ccListeners=[];
function ccEmit(s,got,total){ccListeners.forEach(function(f){try{f(s,got,total)}catch(e){}})}

async function ccDownload(fn){
  var r=await fn(CC_URL);
  if(!r.ok)throw new Error('Download failed ('+r.status+')');
  var total=0;
  try{total=+r.headers.get('content-length')||0}catch(e){}
  var blob;
  if(r.body&&r.body.getReader){
    var rd=r.body.getReader(),parts=[],got=0;
    for(;;){
      var x=await rd.read();
      if(x.done)break;
      parts.push(x.value);got+=x.value.length;
      ccEmit('download',got,total);
    }
    blob=new Blob(parts,{type:'text/html'});
  }else{
    blob=new Blob([await r.text()],{type:'text/html'});
  }
  if(blob.size<1000)throw new Error('The game file came back empty');
  return blob;
}

function ccLoad(onp){
  if(onp)ccListeners.push(onp);
  if(ccBlobUrl)return Promise.resolve(ccBlobUrl);
  if(ccPending)return ccPending;
  ccPending=(async function(){
    var blob=null;
    try{var c=await caches.open(CC_CACHE),hit=await c.match(CC_URL);if(hit)blob=await hit.blob()}catch(e){}
    if(!blob){
      ccEmit('connect');
      var tries=[];
      var px=false;try{px=!!localStorage.getItem('proxyUrl')}catch(e){}
      if(px)tries.push(function(u){return proxyFetch(u,{cache:'no-store'})});
      tries.push(function(u){return fetch(u)});
      var last=null;
      for(var i=0;i<tries.length&&!blob;i++){try{blob=await ccDownload(tries[i])}catch(e){last=e}}
      if(!blob)throw last||new Error('Download failed');
      ccEmit('install');
      try{var c2=await caches.open(CC_CACHE);await c2.put(CC_URL,new Response(blob,{headers:{'content-type':'text/html'}}))}catch(e){}
    }
    ccBlobUrl=URL.createObjectURL(blob);
    return ccBlobUrl;
  })();
  ccPending.then(function(){ccPending=null},function(){ccPending=null});
  return ccPending;
}

function ccMB(n){return (n/1048576).toFixed(1)+' MB'}

function appChromecraft(b,w){
  b.style.position='relative';
  b.innerHTML='<div class="cc-ld"><div class="cc-c">'
    +'<img class="cc-logo" src="'+CC_LOGO+'" alt="">'
    +'<div class="cc-title">Chromecraft</div>'
    +'<div class="cc-bar ind" role="progressbar" aria-label="Loading Chromecraft"><i></i></div>'
    +'<div class="cc-st" aria-live="polite">Connecting…</div>'
    +'<div class="cc-tip"></div>'
    +'<button class="cc-btn" hidden>Try again</button>'
    +'</div></div>';
  var ld=b.querySelector('.cc-ld'),bar=ld.querySelector('.cc-bar'),fill=bar.querySelector('i'),
      st=ld.querySelector('.cc-st'),tip=ld.querySelector('.cc-tip'),btn=ld.querySelector('.cc-btn');
  var ti=Math.floor(Math.random()*CC_TIPS.length),tt=0,alive=true;
  function nextTip(){tip.textContent='Tip: '+CC_TIPS[ti++%CC_TIPS.length]}
  nextTip();tt=setInterval(function(){if(!ld.isConnected){clearInterval(tt);alive=false;return}nextTip()},4000);

  function prog(s,got,total){
    if(!alive)return;
    if(s==='connect'){st.textContent='Connecting…'}
    else if(s==='download'){
      if(total){bar.classList.remove('ind');var p=Math.min(99,got/total*100);fill.style.width=p+'%';
        st.textContent='Downloading… '+ccMB(got)+' of '+ccMB(total)+' ('+Math.floor(p)+'%)'}
      else{st.textContent='Downloading… '+ccMB(got)}
    }
    else if(s==='install'){bar.classList.remove('ind');fill.style.width='100%';st.textContent='Installing…'}
  }
  function fail(e){
    clearInterval(tt);
    bar.classList.remove('ind');bar.classList.add('err');
    fill.style.width='100%';
    st.textContent='Couldn’t download Chromecraft: '+((e&&e.message)||e);
    tip.textContent='Check your connection or proxy, then try again.';
    btn.hidden=false;
  }
  function go(){
    btn.hidden=true;bar.classList.remove('err');bar.classList.add('ind');fill.style.width='';
    st.textContent='Connecting…';nextTip();
    ccLoad(prog).then(function(url){
      if(!alive||!ld.isConnected)return;
      bar.classList.remove('ind');fill.style.width='100%';st.textContent='Starting game…';
      var f=document.createElement('iframe');
      f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#000';
      f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads');
      f.setAttribute('allow','fullscreen; autoplay; clipboard-read; clipboard-write; gamepad; keyboard-map');
      f.setAttribute('allowfullscreen','');
      var done=false;
      function show(){if(done)return;done=true;clearInterval(tt);ld.classList.add('out');setTimeout(function(){ld.remove()},500)}
      f.onload=function(){setTimeout(show,250)};
      setTimeout(show,20000);
      b.insertBefore(f,ld);
      f.src=url;
    }).catch(fail);
  }
  btn.onclick=go;
  go();
}

/* register the app, then put it in the Games folder */
WP.app('chromecraft',{name:'Chromecraft',w:960,h:600,render:appChromecraft},CC_SVG);
if(GAME_IDS.indexOf('chromecraft')<0)GAME_IDS.push('chromecraft');
try{
  var L=lgState(),g=L.groups.find(function(x){return x.id==='games'});
  if(g){
    if(g.apps.indexOf('chromecraft')<0){lgTake(L,'chromecraft');g.apps.push('chromecraft')}
  }else{
    lgTake(L,'chromecraft');
    L.groups.push({id:'games',name:'Games',apps:['chromecraft']});
    L.order.push('g:games');
  }
  save();
  if(!launcher.classList.contains('hidden'))drawLauncher($('#appSearch').value);
}catch(e){console.warn('[chromecraft] couldn’t add to Games folder',e)}