/* Chromecraft: adds a Minecraft-style game to the Games folder.
   First launch downloads the game and installs it (saved in this browser), after that it starts right away. */
var CC_URL='https://github.com/henrygreen521/eaglercraft/releases/download/1.0/eaglercraft-26.2.html';
var CC_CACHE='chromecraft-v1';
var CC_LOGO='data:image/jpeg;base64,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';
var CC_SVG='<defs><clipPath id="ccclip"><circle cx="24" cy="24" r="23"/></clipPath></defs>'
  +'<image href="'+CC_LOGO+'" x="0" y="0" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#ccclip)"/>';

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