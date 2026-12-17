/* Chromecraft: adds a game to the Games folder with a version picker (26.2 / 1.8).
   The first launch of a version downloads it and installs it in this browser; after that it starts right away. */
var CC_BASE='https://github.com/henrygreen521/eaglercraft/releases/download/1.0/';
var CC_VERS=[
 {id:'26.2',url:CC_BASE+'chromecraft.eaglercraft.-26.2.html'},
 {id:'1.8',url:CC_BASE+'chromecraft.eaglercraft.1-8.html'}
];
var CC_CACHE='chromecraft-v1';
var CC_LOGO='data:image/jpeg;base64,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';
var CC_SVG='<defs><clipPath id="ccclip"><circle cx="24" cy="24" r="23"/></clipPath></defs>'
  +'<image href="'+CC_LOGO+'" x="0" y="0" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#ccclip)"/>'
  +'<circle cx="24" cy="24" r="22.5" fill="none" stroke="#fff" stroke-opacity=".14"/>';

WP.css('chromecraft',
'.cc-ld{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#e8eaed;'
 +'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transition:opacity .5s ease;'
 +'background:radial-gradient(ellipse 80% 70% at 50% 40%,#23272d 0,#14171a 60%,#0d0f11 100%)}'
+'.cc-ld.out{opacity:0;pointer-events:none}'
+'.cc-c{position:relative;display:flex;flex-direction:column;align-items:center;width:min(440px,88%);text-align:center}'
+'.cc-logo{width:72px;height:72px;border-radius:17px;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.1);margin-bottom:22px}'
+'.cc-title{font-size:22px;font-weight:600;letter-spacing:.01em}'
+'.cc-title span{font-weight:400;color:#9aa0a6;margin-left:6px}'
+'.cc-sub{font-size:13px;color:#9aa0a6;margin-top:6px}'
+'.cc-bar{width:100%;max-width:300px;height:4px;border-radius:4px;background:rgba(255,255,255,.1);position:relative;overflow:hidden;margin-top:26px}'
+'.cc-bar i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:4px;background:linear-gradient(90deg,#8ab4f8,#a8c7fa);transition:width .25s ease}'
+'.cc-bar.ind i{width:32%;transition:none;animation:ccslide 1.3s cubic-bezier(.4,0,.2,1) infinite}'
+'.cc-bar.err i{width:100%;background:#f28b82}'
+'.cc-st{font-size:12.5px;color:#9aa0a6;margin-top:14px;min-height:1.4em;font-variant-numeric:tabular-nums}'
+'.cc-actions{margin-top:18px;min-height:34px}'
+'.cc-btn{all:unset;cursor:pointer;font-size:13px;font-weight:500;color:#e8eaed;padding:8px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.22)}'
+'.cc-btn:hover{background:rgba(255,255,255,.08)}.cc-btn:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}.cc-btn[hidden]{display:none}'
+'.cc-top{position:absolute;top:14px;left:16px}'
+'.cc-top button{all:unset;cursor:pointer;font-size:12.5px;color:#9aa0a6;padding:6px 10px;border-radius:8px}'
+'.cc-top button:hover{color:#e8eaed;background:rgba(255,255,255,.07)}.cc-top button:focus-visible{outline:2px solid #8ab4f8}'
+'.cc-cards{display:flex;gap:14px;margin-top:28px;flex-wrap:wrap;justify-content:center}'
+'.cc-card{cursor:pointer;width:170px;padding:18px 16px 16px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);'
 +'display:flex;flex-direction:column;gap:8px;align-items:flex-start;text-align:left;transition:background .15s,border-color .15s,transform .15s}'
+'.cc-card:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);transform:translateY(-1px)}'
+'.cc-card:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}'
+'.cc-card.last{border-color:rgba(138,180,248,.55)}'
+'.cc-num{font-size:30px;font-weight:300;letter-spacing:-.01em}'
+'.cc-meta{font-size:12px;color:#9aa0a6;display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:1.4em}'
+'.cc-dot{width:6px;height:6px;border-radius:50%;background:#81c995;display:inline-block}'
+'.cc-rm{cursor:pointer;text-decoration:underline;text-underline-offset:2px;margin-left:auto;opacity:.8}.cc-rm:hover{color:#e8eaed;opacity:1}'
+'.cc-foot{font-size:11.5px;color:#6f757b;margin-top:22px}'
+'@keyframes ccslide{from{left:-32%}to{left:100%}}'
+'@media (prefers-reduced-motion:reduce){.cc-bar.ind i{animation:none;left:34%}.cc-card{transition:none}}');

/* ---- get a version: saved copy first, otherwise download it and install it ---- */
var ccUrls={},ccPend={},ccLis={};
function ccEmit(id,s,got,total){(ccLis[id]||[]).slice().forEach(function(f){try{f(s,got,total)}catch(e){}})}

async function ccDownload(v,fn){
  var r=await fn(v.url);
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
      ccEmit(v.id,'download',got,total);
    }
    blob=new Blob(parts,{type:'text/html'});
  }else{
    blob=new Blob([await r.text()],{type:'text/html'});
  }
  if(blob.size<1000)throw new Error('The game file came back empty');
  return blob;
}

function ccLoad(v,onp){
  if(onp)(ccLis[v.id]=ccLis[v.id]||[]).push(onp);
  var p;
  if(ccUrls[v.id])p=Promise.resolve(ccUrls[v.id]);
  else{
    if(!ccPend[v.id]){
      ccPend[v.id]=(async function(){
        var blob=null;
        try{var c=await caches.open(CC_CACHE),hit=await c.match(v.url);if(hit)blob=await hit.blob()}catch(e){}
        if(!blob){
          ccEmit(v.id,'connect');
          var tries=[],px=false;
          try{px=!!localStorage.getItem('proxyUrl')}catch(e){}
          if(px)tries.push(function(u){return proxyFetch(u,{cache:'no-store'})});
          tries.push(function(u){return fetch(u)});
          var last=null;
          for(var i=0;i<tries.length&&!blob;i++){try{blob=await ccDownload(v,tries[i])}catch(e){last=e}}
          if(!blob)throw last||new Error('Download failed');
          ccEmit(v.id,'install');
          try{var c2=await caches.open(CC_CACHE);await c2.put(v.url,new Response(blob,{headers:{'content-type':'text/html'}}))}catch(e){}
        }
        return (ccUrls[v.id]=URL.createObjectURL(blob));
      })();
      ccPend[v.id].then(function(){delete ccPend[v.id]},function(){delete ccPend[v.id]});
    }
    p=ccPend[v.id];
  }
  var done=function(){if(onp&&ccLis[v.id])ccLis[v.id]=ccLis[v.id].filter(function(x){return x!==onp})};
  p.then(done,done);
  return p;
}
async function ccHas(v){try{var c=await caches.open(CC_CACHE);return !!(await c.match(v.url))}catch(e){return false}}
async function ccRemove(v){try{var c=await caches.open(CC_CACHE);await c.delete(v.url)}catch(e){}delete ccUrls[v.id]}
function ccMB(n){return (n/1048576).toFixed(1)+' MB'}

/* remove the copy saved by the first version of this patch */
try{caches.open(CC_CACHE).then(function(c){c.delete(CC_BASE+'eaglercraft-26.2.html')})}catch(e){}

function appChromecraft(b,w){
  b.style.position='relative';
  var view=0,LOGO='<img class="cc-logo" src="'+CC_LOGO+'" alt="">';
  function last(){try{return localStorage.getItem('chromecraft.ver')}catch(e){return null}}
  function setLast(id){try{localStorage.setItem('chromecraft.ver',id)}catch(e){}}
  function shell(inner){b.innerHTML='<div class="cc-ld">'+inner+'</div>';return b.querySelector('.cc-ld')}

  function picker(){
    var my=++view,l=last();
    var ld=shell('<div class="cc-c">'+LOGO+'<div class="cc-title">Chromecraft</div><div class="cc-sub">Choose a version</div>'
      +'<div class="cc-cards">'+CC_VERS.map(function(v){
        return '<div class="cc-card'+(v.id===l?' last':'')+'" role="button" tabindex="0" data-v="'+v.id+'">'
          +'<span class="cc-num">'+v.id+'</span><span class="cc-meta" data-s="'+v.id+'">&nbsp;</span></div>'}).join('')
      +'</div><div class="cc-foot">Downloads are saved in this browser.</div></div>');
    CC_VERS.forEach(function(v){
      ccHas(v).then(function(h){
        if(my!==view)return;
        var m=ld.querySelector('[data-s="'+v.id+'"]');if(!m)return;
        m.innerHTML=h?'<i class="cc-dot"></i>Installed<span class="cc-rm" role="button" tabindex="0" data-rm="'+v.id+'">Remove</span>':'Not downloaded';
      });
    });
    ld.querySelectorAll('.cc-card').forEach(function(card){
      function pick(e){
        var rm=e.target.closest&&e.target.closest('[data-rm]');
        var v=CC_VERS.filter(function(x){return x.id===card.dataset.v})[0];
        if(rm){e.stopPropagation();ccRemove(v).then(picker);return}
        go(v);
      }
      card.onclick=pick;
      card.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e)}};
    });
    var first=ld.querySelector('.cc-card.last')||ld.querySelector('.cc-card');if(first)first.focus({preventScroll:true});
  }

  function go(v){
    var my=++view;setLast(v.id);
    var ld=shell('<div class="cc-top"><button>‹ Versions</button></div><div class="cc-c">'+LOGO
      +'<div class="cc-title">Chromecraft <span>'+v.id+'</span></div>'
      +'<div class="cc-bar ind" role="progressbar" aria-label="Loading Chromecraft"><i></i></div>'
      +'<div class="cc-st" aria-live="polite">Preparing…</div>'
      +'<div class="cc-actions"><button class="cc-btn" hidden>Try again</button></div></div>');
    var bar=ld.querySelector('.cc-bar'),fill=bar.querySelector('i'),st=ld.querySelector('.cc-st'),btn=ld.querySelector('.cc-btn');
    ld.querySelector('.cc-top button').onclick=picker;
    btn.onclick=function(){go(v)};
    function prog(s,got,total){
      if(my!==view)return;
      if(s==='connect'){st.textContent='Connecting…'}
      else if(s==='download'){
        if(total){bar.classList.remove('ind');var p=Math.min(99,got/total*100);fill.style.width=p+'%';
          st.textContent='Downloading  '+ccMB(got)+' of '+ccMB(total)+'  ·  '+Math.floor(p)+'%'}
        else{st.textContent='Downloading  '+ccMB(got)}
      }
      else if(s==='install'){bar.classList.remove('ind');fill.style.width='100%';st.textContent='Installing…'}
    }
    ccLoad(v,prog).then(function(url){
      if(my!==view||!ld.isConnected)return;
      bar.classList.remove('ind');fill.style.width='100%';st.textContent='Starting…';
      var f=document.createElement('iframe');
      f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#000';
      f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads');
      f.setAttribute('allow','fullscreen; autoplay; clipboard-read; clipboard-write; gamepad; keyboard-map');
      f.setAttribute('allowfullscreen','');
      var shown=false;
      function show(){if(shown)return;shown=true;ld.classList.add('out');setTimeout(function(){ld.remove()},550)}
      f.onload=function(){setTimeout(show,250)};
      setTimeout(show,20000);
      b.insertBefore(f,ld);
      f.src=url;
    }).catch(function(e){
      if(my!==view)return;
      bar.classList.remove('ind');bar.classList.add('err');fill.style.width='100%';
      st.textContent='Couldn’t download: '+((e&&e.message)||e);
      btn.hidden=false;
    });
  }
  picker();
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