/* Chromecraft: adds a Minecraft-style game to the Games folder.
   The game's HTML is downloaded the first time you open it and kept in memory until you restart. */
var CC_URL='https://github.com/henrygreen521/eaglercraft/releases/download/1.0/eaglercraft-26.2.html';
var CC_LOGO='data:image/jpeg;base64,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';

/* icon: the logo clipped to a circle like the other launcher icons */
var CC_SVG='<defs><clipPath id="ccclip"><circle cx="24" cy="24" r="23"/></clipPath></defs>'
  +'<image href="'+CC_LOGO+'" x="1" y="1" width="46" height="46" preserveAspectRatio="xMidYMid slice" clip-path="url(#ccclip)"/>'
  +'<circle cx="24" cy="24" r="22.6" fill="none" stroke="#0003"/>';

/* download the game: through your proxy first (if you set one), then straight from GitHub */
var ccBlob=null,ccLoading=null;
function ccLoad(){
  if(ccBlob)return Promise.resolve(ccBlob);
  if(ccLoading)return ccLoading;
  ccLoading=(async function(){
    var tries=[];
    if(localStorage.getItem('proxyUrl'))tries.push(function(u){return proxyFetch(u,{cache:'no-store'})});
    tries.push(function(u){return fetch(u)});
    var last=null;
    for(var i=0;i<tries.length;i++){
      try{
        var r=await tries[i](CC_URL);
        if(!r.ok)throw new Error('Download failed ('+r.status+')');
        var html=await r.text();
        if(!html||html.length<1000)throw new Error('The game file came back empty');
        ccBlob=URL.createObjectURL(new Blob([html],{type:'text/html'}));
        return ccBlob;
      }catch(e){last=e}
    }
    throw last||new Error('Download failed');
  })();
  ccLoading.then(function(){ccLoading=null},function(){ccLoading=null});
  return ccLoading;
}

function appChromecraft(b,w){
  function msg(t,btn){
    b.innerHTML='<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#1b1b1b;color:#fff;font-family:Roboto,sans-serif;text-align:center;padding:20px">'
      +'<img src="'+CC_LOGO+'" width="72" height="72" style="border-radius:16px;image-rendering:pixelated">'
      +'<div style="font-size:15px;max-width:340px">'+t+'</div>'
      +(btn?'<button data-retry style="all:unset;cursor:pointer;background:#34a853;padding:8px 18px;border-radius:18px;font-size:14px;font-weight:500">Try again</button>':'')
      +'</div>';
    var rb=b.querySelector('[data-retry]');if(rb)rb.onclick=go;
  }
  function go(){
    msg('Downloading Chromecraft…');
    ccLoad().then(function(url){
      b.innerHTML='';
      var f=document.createElement('iframe');
      f.style.cssText='width:100%;height:100%;border:0;display:block;background:#000';
      f.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads');
      f.setAttribute('allow','fullscreen; autoplay; clipboard-read; clipboard-write; gamepad; keyboard-map');
      f.setAttribute('allowfullscreen','');
      f.src=url;
      b.appendChild(f);
    }).catch(function(e){
      msg('Couldn’t download Chromecraft.<br><small style="opacity:.7">'+esc((e&&e.message)||e)+'</small>',true);
    });
  }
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