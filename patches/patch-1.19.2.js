// Featured banner photos for the App Store.
// If an app in store/catalog.json has a "banner" image, show it on the Featured banner.
// A photo shorter than the banner fades into the app's color at the bottom.
if(parseFloat(WP.base)<2.0)return;

WP.css('store-banner',
'.sto-ban{position:relative;overflow:hidden}'+
'.sto-ban[data-bp="1"]{height:260px;box-sizing:border-box}'+
'.sto-bimg{position:absolute;top:0;left:0;width:100%;height:auto;display:block;'+
'-webkit-mask-image:linear-gradient(#000 calc(100% - 80px),transparent);mask-image:linear-gradient(#000 calc(100% - 80px),transparent)}'+
'.sto-ban[data-bp="1"]::after{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,rgba(0,0,0,.55),transparent 75%)}'+
'.sto-bimg.tall{height:100%;object-fit:cover;object-position:50% 4%}'+
'.sto-ban>*:not(.sto-bimg){position:relative;z-index:1}');

if(window.__wpBan&&window.__wpBan.mo)window.__wpBan.mo.disconnect();
var B=window.__wpBan={mo:null,cat:null,catAt:0,urls:{},busy:false};
var okFile=function(s){return typeof s==='string'&&/^[\w./-]+$/.test(s)&&s.indexOf('..')<0};

async function getCat(force){
  if(B.cat&&!force&&Date.now()-B.catAt<60000)return B.cat;
  try{var j=await wpFetch('store/catalog.json');B.cat=(j&&j.apps)||[];B.catAt=Date.now()}catch(e){}
  return B.cat||[];
}
function getImg(path){
  if(B.urls[path])return B.urls[path];
  return B.urls[path]=(async function(){
    var url=new URL(path,UPD_BASE+'store/').href+'?t='+Date.now(),tries=[];
    if(localStorage.getItem('proxyUrl'))tries.push(function(u){return proxyFetch(u,{cache:'no-store'})});
    tries.push(function(u){return fetch(u,{cache:'no-store'})});
    for(var i=0;i<tries.length;i++){
      try{var r=await tries[i](url);if(r.ok)return URL.createObjectURL(await r.blob())}catch(e){}
    }
    delete B.urls[path];return '';
  })();
}
function put(el,u){
  if(!u||!el.isConnected||el.querySelector('.sto-bimg'))return;
  var im=new Image();im.className='sto-bimg';im.alt='';
  var fit=function(){var w=el.clientWidth||1,h=el.clientHeight||1;if(im.naturalHeight*w/im.naturalWidth>=h)im.classList.add('tall')};
  im.onload=fit;im.src=u;el.insertBefore(im,el.firstChild);if(im.complete)fit();
}
function giveUp(el,why){console.log('[banner] '+why);el.setAttribute('data-bp','0');setTimeout(function(){el.removeAttribute('data-bp')},8000)}
async function one(el){
  el.setAttribute('data-bp','1');
  try{
    var id=el.getAttribute('data-a'),cat=await getCat(true),a=cat.find(function(x){return x&&x.id===id});
    console.log('[banner] featured app',id,'catalog apps',cat.length,'banner field',a&&a.banner);
    if(!a)return giveUp(el,'app not in catalog');
    if(!okFile(a.banner))return giveUp(el,'catalog has no banner for '+id);
    var u=await getImg(a.banner);
    if(u)put(el,u);else giveUp(el,'could not download '+a.banner);
  }catch(e){giveUp(el,'error '+(e&&e.message))}
}
function scan(){
  [].slice.call(document.querySelectorAll('.sto-ban:not(.hasimg):not([data-bp])')).forEach(one);
}
var t=0;
B.mo=new MutationObserver(function(){cancelAnimationFrame(t);t=requestAnimationFrame(scan)});
B.mo.observe(document.body,{childList:true,subtree:true});
scan();
B.iv&&clearInterval(B.iv);B.iv=setInterval(scan,1500);
console.log('[patch] '+WP.ver+' loaded');
