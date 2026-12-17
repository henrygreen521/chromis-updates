/* Chromecraft: adds a game to the Games folder with a version picker (26.2, 1.12, 1.8, 1.5.2).
   The first launch of a version downloads it and installs it in this browser; after that it starts right away.
   All of the game's own network traffic (multiplayer WebSockets, fetch, XHR) is forced through your proxy. */
var CC_BASE='https://github.com/henrygreen521/eaglercraft/releases/download/1.0/';
var CC_VERS=[
 {id:'26.2',url:CC_BASE+'chromecraft.eaglercraft.-26.2.html'},
 {id:'1.12',url:CC_BASE+'chromecraft.eaglercraft-1-12.html'},
 {id:'1.8',url:CC_BASE+'chromecraft.eaglercraft.1-8.html'},
 {id:'1.5.2',url:CC_BASE+'chromecraft.eaglercraft-1.5.2.html'}
];
var CC_CACHE='chromecraft-v1';
var CC_LOGO='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAAAkFBMVEWH1mOG1WJsx0ptxEpsw0lpwEdfsT9TqDaakY6Zj4tVmDRSpTVSoDRRpDSfh3ive1WuelWtelSpd1GZaEeYaEeXaEeXZ0aDiG88hic8hSc8hCc7iCiWZkWUZESCWj2BVjqBVTqAVTqAVTl/VTl/VDh8Uzd1TjZuRy9mSS5jQytnQi1mQi1mQSxlQSxhPylUNCJP9yuGAAACD0lEQVR42u2YW2+CQBBGtwjxQpUq1t5AWkCgVPD//7umLztnDST6UB/MnCezznKWSfwcMA+CmYaWZeBbJgZFPtZH6oOlrIdGBSpQwT0IyBQEE4E1WJ5Ml0LgWXwsL52L9idhIcvhB3AOIfiNbO19fGFwN9OmtRwXuP33N8trONwWD3sbD310BUfhaoFsVYEKVHAu4E//u7P0Y1HBnPFAI3sbjznWC6eXldBgnSBmAtT01UHgoQ260s2FWXUc5Mcfbkt3yC1FyLhWgQpUcANBC1YwVFivgRMVqCkzy/4RmK0Qt3KiPsV6JDwxl3DRL9SnrDE7YZvJbZYp1qO1gEN0JdqC+rRDT8cEhQpUoIL/EeycX3JieR4RHCHIUe8KGGTY3CJO+hiHwDXLjXijDht4CJMBfsGU3Q4LCgpq1DPfDTY4ArouEgzvVYEKVPAnKIS8lecsxkkbgxKsMc/U3IvPZiOsM2xmanLOmXM4Q46lgIcwCMooG2kXc4nj5Z6Dl3QxQRvziwScTR3B8P+BClSggnMB4iTKJJc+KUC0dDOwRyQkEle7EgFn9gBxkiAdW+TVhvVcZy4luBDjOk/kNmMIak52nATZXrQrY7yrQAUquIUAb4QPeM7aVY2lXiMSEsCRB7mUx3hHZDjz4K1VOZdMmzO8eMcVwNBWM0CdV2p4aiz59otPk9e2VAUqUME9CH4BxUefTbHD5BUAAAAASUVORK5CYII=';
var CC_SVG='<defs><clipPath id="ccclip"><circle cx="24" cy="24" r="23"/></clipPath></defs>'
  +'<image href="'+CC_LOGO+'" x="0" y="0" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#ccclip)"/>'
  +'<circle cx="24" cy="24" r="22.5" fill="none" stroke="#fff" stroke-opacity=".16"/>';

WP.css('chromecraft',
'.cc-ld{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#e8eaed;'
 +'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transition:opacity .5s ease;'
 +'background:radial-gradient(ellipse 80% 70% at 50% 40%,#23272d 0,#14171a 60%,#0d0f11 100%)}'
+'.cc-ld.out{opacity:0;pointer-events:none}'
+'.cc-c{position:relative;display:flex;flex-direction:column;align-items:center;width:min(440px,88%);text-align:center}'
+'.cc-c.wide{width:min(720px,94%)}'
+'.cc-logo{width:72px;height:72px;border-radius:17px;image-rendering:pixelated;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.1);margin-bottom:22px}'
+'.cc-title{font-size:22px;font-weight:600;letter-spacing:.01em}'
+'.cc-title span{font-weight:400;color:#9aa0a6;margin-left:6px}'
+'.cc-sub{font-size:13px;color:#9aa0a6;margin-top:6px}'
+'.cc-bar{width:100%;max-width:300px;height:4px;border-radius:4px;background:rgba(255,255,255,.1);position:relative;overflow:hidden;margin-top:26px}'
+'.cc-bar i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:4px;background:linear-gradient(90deg,#8ab4f8,#a8c7fa);transition:width .25s ease}'
+'.cc-bar.ind i{width:32%;transition:none;animation:ccslide 1.3s cubic-bezier(.4,0,.2,1) infinite}'
+'.cc-bar.err i{width:100%;background:#f28b82}'
+'.cc-st{font-size:12.5px;color:#9aa0a6;margin-top:14px;min-height:1.4em;font-variant-numeric:tabular-nums;max-width:90%}'
+'.cc-actions{margin-top:18px;min-height:34px}'
+'.cc-btn{all:unset;cursor:pointer;font-size:13px;font-weight:500;color:#e8eaed;padding:8px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.22)}'
+'.cc-btn:hover{background:rgba(255,255,255,.08)}.cc-btn:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}.cc-btn[hidden]{display:none}'
+'.cc-top{position:absolute;top:14px;left:16px}'
+'.cc-top button{all:unset;cursor:pointer;font-size:12.5px;color:#9aa0a6;padding:6px 10px;border-radius:8px}'
+'.cc-top button:hover{color:#e8eaed;background:rgba(255,255,255,.07)}.cc-top button:focus-visible{outline:2px solid #8ab4f8}'
+'.cc-cards{display:flex;gap:14px;margin-top:28px;flex-wrap:wrap;justify-content:center}'
+'.cc-card{box-sizing:border-box;cursor:pointer;width:150px;padding:18px 16px 16px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);'
 +'display:flex;flex-direction:column;gap:8px;align-items:flex-start;text-align:left;transition:background .15s,border-color .15s,transform .15s}'
+'.cc-card:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);transform:translateY(-1px)}'
+'.cc-card:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}'
+'.cc-card.last{border-color:rgba(138,180,248,.55)}'
+'.cc-num{font-size:30px;font-weight:300;letter-spacing:-.01em}'
+'.cc-meta{font-size:12px;color:#9aa0a6;display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:1.4em;width:100%}'
+'.cc-dot{width:6px;height:6px;border-radius:50%;background:#81c995;display:inline-block}'
+'.cc-rm{cursor:pointer;text-decoration:underline;text-underline-offset:2px;margin-left:auto;opacity:.8}.cc-rm:hover{color:#e8eaed;opacity:1}'
+'.cc-foot{font-size:11.5px;color:#6f757b;margin-top:22px;max-width:420px;line-height:1.5}'
+'.cc-foot.warn{color:#f0b866}'
+'@keyframes ccslide{from{left:-32%}to{left:100%}}'
+'@media (prefers-reduced-motion:reduce){.cc-bar.ind i{animation:none;left:34%}.cc-card{transition:none}}');

/* ---- proxy settings (read every launch, so changing them in Settings takes effect next time) ---- */
function ccProxy(){
  var px='',key='',ws='';
  try{px=(localStorage.getItem('proxyUrl')||'').replace(/\/+$/,'');key=localStorage.getItem('proxyKey')||'';ws=(localStorage.getItem('proxyWsUrl')||'').replace(/\/+$/,'')}catch(e){}
  /* WebSockets go to the same function as everything else (https -> wss) unless you set proxyWsUrl */
  var wsb=(ws||px).replace(/^http/i,'ws');
  return {px:px,key:key,ws:wsb};
}

/* ---- this runs INSIDE the game page, before any of the game's own scripts ---- */
function ccHookFn(PX,WSB,KEY){
  var NWS=window.WebSocket,NF=window.fetch;
  var BLOCK='https://proxy-not-configured.invalid/',BLOCKWS='wss://proxy-not-configured.invalid/';
  /* multiplayer: every ws:// or wss:// server address is dialled through the proxy */
  function PWS(url,protocols){
    var plain=function(){return protocols!==undefined?new NWS(url,protocols):new NWS(url)};
    var full;
    try{full=new URL(String(url),location.href)}catch(e){return plain()}
    if(full.protocol==='http:')full.protocol='ws:';else if(full.protocol==='https:')full.protocol='wss:';
    if(full.protocol!=='ws:'&&full.protocol!=='wss:')return plain();
    if(WSB&&String(url).indexOf(WSB)===0)return plain();
    var dest=WSB?WSB+(WSB.indexOf('?')<0?'?':'&')+'url='+encodeURIComponent(full.href)+(KEY?'&key='+encodeURIComponent(KEY):''):BLOCKWS;
    var s=protocols===undefined?new NWS(dest):new NWS(dest,protocols);
    try{Object.defineProperty(s,'url',{get:function(){return full.href}})}catch(e){}
    return s;
  }
  PWS.prototype=NWS.prototype;
  ['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(function(k){PWS[k]=NWS[k]});
  try{Object.defineProperty(window,'WebSocket',{value:PWS,writable:true,configurable:true})}catch(e){window.WebSocket=PWS}
  /* plain web requests go through the proxy too (blocked if no proxy is set) */
  function rw(u){
    if(typeof u!=='string'||!/^https?:\/\//i.test(u))return u;
    if(!PX)return BLOCK;
    if(u.indexOf(PX)===0)return u;
    return PX+'?url='+encodeURIComponent(u)+'&_='+Date.now().toString(36);
  }
  window.fetch=function(input,init){
    var isReq=typeof Request!=='undefined'&&input instanceof Request;
    var url=isReq?input.url:String(input&&input.href||input);
    var t=rw(url);
    if(t===url)return NF.call(this,input,init);
    init=Object.assign({},init||{});
    var h=new Headers(init.headers||(isReq?input.headers:undefined));
    if(h.has('Authorization')){h.set('x-forward-authorization',h.get('Authorization'));h.delete('Authorization')}
    if(KEY)h.set('x-proxy-key',KEY);
    init.headers=h;
    return NF.call(this,isReq?new Request(t,input):t,init);
  };
  var oo=XMLHttpRequest.prototype.open,os=XMLHttpRequest.prototype.send,oh=XMLHttpRequest.prototype.setRequestHeader;
  XMLHttpRequest.prototype.open=function(m,u){
    var a=[].slice.call(arguments),s=String(u),t=rw(s);
    this._ccp=(t!==s);a[1]=t;return oo.apply(this,a);
  };
  XMLHttpRequest.prototype.setRequestHeader=function(k,v){
    if(this._ccp&&/^authorization$/i.test(k))k='x-forward-authorization';
    return oh.call(this,k,v);
  };
  XMLHttpRequest.prototype.send=function(){
    if(this._ccp&&KEY)try{oh.call(this,'x-proxy-key',KEY)}catch(e){}
    return os.apply(this,arguments);
  };
}

/* ---- get a version: saved copy first, otherwise download it and install it ---- */
var ccRaw={},ccUrls={},ccPendRaw={},ccPendUrl={},ccLis={};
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

/* the raw game file: memory, then saved copy, then download */
function ccGetRaw(v){
  if(ccRaw[v.id])return Promise.resolve(ccRaw[v.id]);
  if(!ccPendRaw[v.id]){
    ccPendRaw[v.id]=(async function(){
      var blob=null;
      try{var c=await caches.open(CC_CACHE),hit=await c.match(v.url);if(hit)blob=await hit.blob()}catch(e){}
      if(!blob){
        ccEmit(v.id,'connect');
        var tries=[],P=ccProxy();
        if(P.px)tries.push(function(u){return proxyFetch(u,{cache:'no-store'})});
        tries.push(function(u){return fetch(u)});
        var last=null;
        for(var i=0;i<tries.length&&!blob;i++){try{blob=await ccDownload(v,tries[i])}catch(e){last=e}}
        if(!blob)throw last||new Error('Download failed');
        ccEmit(v.id,'install');
        try{var c2=await caches.open(CC_CACHE);await c2.put(v.url,new Response(blob,{headers:{'content-type':'text/html'}}))}catch(e){}
      }
      return (ccRaw[v.id]=blob);
    })();
    var clr=function(){delete ccPendRaw[v.id]};
    ccPendRaw[v.id].then(clr,clr);
  }
  return ccPendRaw[v.id];
}

/* put the proxy hook at the very top of the game's <head>, then hand the page to the iframe */
async function ccBuild(v,sig){
  var blob=await ccGetRaw(v);
  ccEmit(v.id,'prepare');
  var html=await blob.text(),P=ccProxy();
  var hook='<script>('+ccHookFn.toString()+')('+JSON.stringify(P.px)+','+JSON.stringify(P.ws)+','+JSON.stringify(P.key)+');<\/script>';
  var head=html.slice(0,8000),m,at=0;
  if((m=/<head(\s[^>]*)?>/i.exec(head)))at=m.index+m[0].length;
  else if((m=/<html(\s[^>]*)?>/i.exec(head)))at=m.index+m[0].length;
  else if((m=/<!doctype[^>]*>/i.exec(head)))at=m.index+m[0].length;
  var out=new Blob([html.slice(0,at),hook,html.slice(at)],{type:'text/html'});
  if(ccUrls[v.id])try{URL.revokeObjectURL(ccUrls[v.id].url)}catch(e){}
  var url=URL.createObjectURL(out);
  ccUrls[v.id]={sig:sig,url:url};
  return url;
}

function ccLoad(v,onp){
  if(onp)(ccLis[v.id]=ccLis[v.id]||[]).push(onp);
  var P=ccProxy(),sig=P.px+'|'+P.ws+'|'+P.key,p;
  if(ccUrls[v.id]&&ccUrls[v.id].sig===sig)p=Promise.resolve(ccUrls[v.id].url);
  else{
    if(!ccPendUrl[v.id]){
      ccPendUrl[v.id]=ccBuild(v,sig);
      var clr=function(){delete ccPendUrl[v.id]};
      ccPendUrl[v.id].then(clr,clr);
    }
    p=ccPendUrl[v.id];
  }
  var done=function(){if(onp&&ccLis[v.id])ccLis[v.id]=ccLis[v.id].filter(function(x){return x!==onp})};
  p.then(done,done);
  return p;
}
async function ccHas(v){try{var c=await caches.open(CC_CACHE);return !!(await c.match(v.url))}catch(e){return false}}
async function ccRemove(v){try{var c=await caches.open(CC_CACHE);await c.delete(v.url)}catch(e){}delete ccRaw[v.id];if(ccUrls[v.id]){try{URL.revokeObjectURL(ccUrls[v.id].url)}catch(e){}delete ccUrls[v.id]}}
function ccMB(n){return (n/1048576).toFixed(1)+' MB'}

/* clean up copies saved by earlier versions of this patch */
try{caches.open(CC_CACHE).then(function(c){c.delete(CC_BASE+'eaglercraft-26.2.html')})}catch(e){}

function appChromecraft(b,w){
  b.style.position='relative';
  var view=0,LOGO='<img class="cc-logo" src="'+CC_LOGO+'" alt="">';
  function last(){try{return localStorage.getItem('chromecraft.ver')}catch(e){return null}}
  function setLast(id){try{localStorage.setItem('chromecraft.ver',id)}catch(e){}}
  function shell(inner){b.innerHTML='<div class="cc-ld">'+inner+'</div>';return b.querySelector('.cc-ld')}

  function picker(){
    var my=++view,l=last(),P=ccProxy();
    var foot=P.px
      ?'<div class="cc-foot">Downloads are saved in this browser. Multiplayer and all other game traffic go through your network setup.</div>'
      :'<div class="cc-foot warn">Multiplayer and online features need the network setup. Add it in Settings, then relaunch.</div>';
    var ld=shell('<div class="cc-c wide">'+LOGO+'<div class="cc-title">Chromecraft</div><div class="cc-sub">Choose a version</div>'
      +'<div class="cc-cards">'+CC_VERS.map(function(v){
        return '<div class="cc-card'+(v.id===l?' last':'')+'" role="button" tabindex="0" data-v="'+v.id+'">'
          +'<span class="cc-num">'+v.id+'</span><span class="cc-meta" data-s="'+v.id+'">&nbsp;</span></div>'}).join('')
      +'</div>'+foot+'</div>');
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
      else if(s==='prepare'){st.textContent='Preparing…'}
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
      st.textContent='Couldn’t load: '+((e&&e.message)||e);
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
