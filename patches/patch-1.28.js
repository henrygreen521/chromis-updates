// Ctrl+F: fullscreen the current app or page, and hide the browser's tabs too
if(parseFloat(WP.base)<2.0)return;

let ours=false; // true if Ctrl+F put the browser into fullscreen
const root=document.documentElement;
const browserIn=()=>{
  if(document.fullscreenElement)return;
  ours=true;
  const no=()=>{ours=false;toast('The browser blocked fullscreen')};
  root.requestFullscreen?root.requestFullscreen().catch(no):no();
};
const browserOut=()=>{
  if(ours&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  ours=false;
};

// Leaving app fullscreen (button, closing the app, etc.) also leaves browser fullscreen
const oldExit=exitAppFS;
exitAppFS=function(){oldExit();browserOut()};

function toggle(){
  if(fsWin)return exitAppFS();
  const w=active;
  if(w&&!w.closed&&!w.min&&w.desk===S.desk){toggleAppFS();browserIn()}
  else if(document.fullscreenElement){document.exitFullscreen();ours=false}
  else browserIn(); // no app open: fullscreen the whole desktop
}

// Esc leaves browser fullscreen, so drop app fullscreen with it
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&ours){ours=false;if(fsWin)oldExit()}
});

addEventListener('keydown',e=>{
  if(e.code!=='KeyF'||!(e.ctrlKey||e.metaKey)||e.shiftKey)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.altKey&&!e.repeat)toggle(); // Ctrl+Alt+F no longer does anything
},true);

// Keys pressed inside a web page, game or app don't reach the desktop, so each frame passes Ctrl+F up
function relay(){
  addEventListener('keydown',function(e){
    if(e.code!=='KeyF'||!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)parent.postMessage({wpfs:1},'*');
  },true);
  addEventListener('message',function(e){
    if(e.data&&e.data.wpfs&&e.source!==parent)parent.postMessage({wpfs:1},'*');
  });
}
const tag='<script>('+relay+')()<\/script>';
const desc=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'srcdoc');
Object.defineProperty(HTMLIFrameElement.prototype,'srcdoc',{
  configurable:true,enumerable:true,get:desc.get,
  set(v){desc.set.call(this,String(v)+tag)}
});

// Games and store apps load from blob: links instead, so add the same script to those
const blobs=new Map(),copies=new Map();
const make=URL.createObjectURL.bind(URL),drop=URL.revokeObjectURL.bind(URL);
URL.createObjectURL=o=>{const u=make(o);if(o instanceof Blob&&o.type.startsWith('text/html'))blobs.set(u,o);return u};
URL.revokeObjectURL=u=>{if(copies.has(u)){drop(copies.get(u));copies.delete(u)}blobs.delete(u);drop(u)};
const src=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'src');
Object.defineProperty(HTMLIFrameElement.prototype,'src',{
  configurable:true,enumerable:true,get:src.get,
  set(v){
    const u=String(v),b=blobs.get(u);
    if(b){
      if(!copies.has(u))copies.set(u,make(new Blob([b,tag],{type:b.type})));
      v=copies.get(u);
    }
    src.set.call(this,v);
  }
});

addEventListener('message',e=>{
  if(!e.data||!e.data.wpfs)return;
  // make sure the window holding that frame is the active one
  const w=wins.find(w=>[...w.el.querySelectorAll('iframe')].some(f=>f.contentWindow===e.source));
  if(!w)return;
  if(active!==w)focusWin(w);
  toggle();
});

// Update the labels
const btn=document.querySelector('#fscrBar button');
if(btn)btn.textContent='Exit fullscreen · Ctrl+F';
const oldKeys=showKeys;
showKeys=function(){
  oldKeys.apply(this,arguments);
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let n;while((n=walk.nextNode()))if(n.nodeValue==='Ctrl + Alt + F')n.nodeValue='Ctrl + F';
};
