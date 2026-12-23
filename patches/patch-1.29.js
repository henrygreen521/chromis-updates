// Upload any file type, open HTML in Chromis and .bko in Blockyard, and let Blockyard save
if(parseFloat(WP.base)<2.0)return;

/* ---- upload anything from the Files app ---- */
const MAX=100*1024*1024;
const TEXT=/\.(txt|md|json|chromis|csv|js|css|html?|xhtml|mhtml?)$/i;
async function toEntry(f){
  if(/^image\/(png|jpeg|webp)$/.test(f.type)){
    try{ // shrink big photos, as before
      const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height));
      const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
      c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
      return {t:'f',c:c.toDataURL(f.type==='image/png'&&f.size<400000?'image/png':'image/jpeg',.85),m:Date.now()};
    }catch(e){}
  }
  if(HTML_RE.test(f.name)||(TEXT.test(f.name)&&f.size<5e6))return {t:'f',c:await f.text(),m:Date.now()};
  return {t:'f',c:await blobToDataUrl(f),bin:1,m:Date.now()};
}
document.addEventListener('change',async e=>{
  const inp=e.target;
  if(!inp.matches||!inp.matches('input[type=file]'))return;
  const w=wins.find(w=>w.app==='files'&&w.el.contains(inp));
  if(!w)return;
  e.stopPropagation(); // replaces the old upload, which skipped most file types
  const files=[...inp.files];inp.value='';if(!files.length)return;
  const path=[...w.el.querySelectorAll('.fm-title .cr')].slice(1).map(x=>x.textContent.trim());
  const crumbs=w.el.querySelector('.fm-title .cr');
  const inFolder=crumbs&&crumbs.textContent.trim()==='My files';
  // browser storage is tiny, so move to IndexedDB for anything sizeable
  if(!S.fsIdb&&files.reduce((n,f)=>n+f.size,0)>1e6)await setFsIdb(true);
  if(S.fsIdb&&!fsIdbReady)await loadFsIdb();
  const dir=(inFolder&&node(path))||S.fs.ch.Downloads;
  let ok=0,skip=0;
  for(const f of files){
    if(f.size>MAX){skip++;continue}
    try{dir.ch[uniq(dir,f.name)]=await toEntry(f);ok++}catch(err){skip++}
  }
  save();renderTote();dispatchEvent(new Event('chromis-fs'));
  toast('Uploaded '+ok+' file'+(ok===1?'':'s')+(skip?', skipped '+skip+' (over 100 MB or unreadable)':''),'Files');
},true);

/* ---- hand a .bko file to Blockyard ---- */
// runs inside Blockyard: loads the file through its own "open file" input
function receiver(){
  let booted=false;
  const started=Date.now();
  addEventListener('message',function(e){
    if(e.source!==parent||!e.data||!e.data.wpbko)return;
    (function load(){
      // wait for the home screen first, or it would cover the project
      booted=booted||document.body.classList.contains('home')||Date.now()-started>4000;
      if(!booted)return setTimeout(load,100);
      const dt=new DataTransfer();dt.items.add(new File([e.data.wpbko.data],e.data.wpbko.name));
      const i=document.querySelector('#file');i.files=dt.files;i.dispatchEvent(new Event('change'));
    })();
  });
  parent.postMessage({wpbkoReady:1},'*');
}
/* ---- let Blockyard save projects ---- */
// runs inside Blockyard before its own code: the sandbox blocks IndexedDB, so this stand-in
// keeps projects in memory and passes every change to ChromeOS to store
function storage(token){
  const stores={},paths={};
  const table=n=>stores[n]||(stores[n]=new Map());
  const post=m=>parent.postMessage(Object.assign({wpbky:token},m),'*');
  const ready=new Promise(ok=>{
    addEventListener('message',e=>{
      if(e.source!==parent||!e.data||!e.data.wpbkyData)return;
      e.data.wpbkyData.forEach(([s,k,v])=>table(s).set(k,v));ok();
    });
    post({op:'load'});
  });
  const later=(o,fn)=>setTimeout(()=>o[fn]&&o[fn]({target:o}),0);
  const db={
    createObjectStore(n,o){paths[n]=o&&o.keyPath;table(n)},
    transaction(){
      const t={objectStore:n=>({
        getAll:()=>({result:structuredClone([...table(n).values()])}),
        get:k=>({result:structuredClone(table(n).get(k))}),
        put(v,k){k=k===undefined?v[paths[n]||'id']:k;table(n).set(k,structuredClone(v));post({op:'put',s:n,k,v});return{result:k}},
        delete(k){table(n).delete(k);post({op:'del',s:n,k});return{}}
      })};
      later(t,'oncomplete');return t;
    }
  };
  Object.defineProperty(window,'indexedDB',{configurable:true,value:{open(){
    const q={result:db};
    ready.then(()=>{if(q.onupgradeneeded)q.onupgradeneeded();later(q,'onsuccess')});
    return q;
  }}});
}
const token=Math.random().toString(36).slice(2);
let queue=Promise.resolve(); // one write at a time, in order
addEventListener('message',e=>{
  const d=e.data;if(!d||d.wpbky!==token)return;
  const from=e.source,key='blockyard:'+d.s+':'+d.k;
  queue=queue.then(async()=>{
    if(d.op==='put')await idbPut(key,d.v);
    else if(d.op==='del')await idbDel(key);
    else if(d.op==='load'){
      const range=IDBKeyRange.bound('blockyard:','blockyard;');
      const keys=await idb('readonly',s=>s.getAllKeys(range)),vals=await idb('readonly',s=>s.getAll(range));
      from.postMessage({wpbkyData:keys.map((k,i)=>{const [,s,...id]=k.split(':');return [s,id.join(':'),vals[i]]})},'*');
    }
  }).catch(()=>toast('Couldn’t save the Blockyard project','Blockyard'));
});

const blobs=new Map(),make=URL.createObjectURL.bind(URL),drop=URL.revokeObjectURL.bind(URL);
URL.createObjectURL=o=>{const u=make(o);if(o instanceof Blob&&o.type==='text/html')blobs.set(u,o);return u};
URL.revokeObjectURL=u=>{blobs.delete(u);drop(u)};
const src=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'src');
Object.defineProperty(HTMLIFrameElement.prototype,'src',{
  configurable:true,enumerable:true,get:src.get,
  set(v){
    const b=blobs.get(String(v));
    if(!b||this.title!=='Blockyard')return src.set.call(this,v);
    b.text().then(html=>{
      const head=/<head[^>]*>/i.exec(html),at=head?head.index+head[0].length:0;
      const early='<script>('+storage+')('+JSON.stringify(token)+')<\/script>';
      const late='<script>('+receiver+')()<\/script>';
      src.set.call(this,URL.createObjectURL(new Blob([html.slice(0,at),early,html.slice(at),late],{type:'text/html'})));
    });
  }
});

let pending=null;
const send=f=>{if(!pending)return;f.contentWindow.postMessage({wpbko:pending},'*');pending=null};
addEventListener('message',e=>{
  if(!e.data||!e.data.wpbkoReady)return;
  const f=[...document.querySelectorAll('iframe[title=Blockyard]')].find(f=>f.contentWindow===e.source);
  if(f){f.wpReady=true;send(f)}
});
async function openBko(n,name){
  if(!APPS.sa_blockyard){toast('Install Blockyard from the Play Store first','Files');return openApp('appstore')}
  const c=String(n.c);
  const data=c.startsWith('data:')?await (await fetch(c)).arrayBuffer():new TextEncoder().encode(c).buffer;
  pending={name,data};
  const w=openApp('sa_blockyard');
  const f=w&&w.el.querySelector('iframe[title=Blockyard]');
  if(f&&f.wpReady)send(f);
}

/* ---- double-click behaviour ---- */
const oldOpen=openFile;
openFile=function(parts){
  const n=node(parts),name=parts[parts.length-1];
  if(n&&n.t==='f'&&(isHtmlName(name)||/\.bko$/i.test(name))){
    touchRecent(parts);
    return isHtmlName(name)?openApp('web',{file:parts}):openBko(n,name);
  }
  return oldOpen.apply(this,arguments);
};
// entries on Chromis's own Downloads page
document.addEventListener('dblclick',e=>{
  const row=e.target.closest&&e.target.closest('.ipage div.ilink');
  const name=row&&row.querySelector('b')?.textContent;
  if(name&&node(['Downloads',name]))openFile(['Downloads',name]);
});
