// Blockyard saves into Files, drag and drop uploads, and an "Open with" menu (needs patch 1.29)
if(parseFloat(WP.base)<2.0)return;

async function filesReady(bytes){
  if(!S.fsIdb&&bytes>1e6)await setFsIdb(true); // browser storage is tiny
  if(S.fsIdb&&!fsIdbReady)await loadFsIdb();
}
function changed(){save();renderTote();dispatchEvent(new Event('chromis-fs'))}

/* ================= Blockyard and Files ================= */
const linked=(id,dir=S.fs,out=[])=>{ // files tied to a Blockyard project
  for(const n of Object.values(dir.ch)){
    if(n.t==='d')linked(id,n,out);else if(n.bkid===id)out.push(n);
  }
  return out;
};
async function write(n,data){
  n.c=await blobToDataUrl(new Blob([data],{type:'application/octet-stream'}));n.bin=1;n.m=Date.now();
}

// runs inside Blockyard
function inside(token){
  const made=new Map(),make=URL.createObjectURL.bind(URL);
  URL.createObjectURL=o=>{const u=make(o);if(o instanceof Blob)made.set(u,o);return u};
  const post=m=>parent.postMessage(Object.assign({wpbk:token},m),'*');
  // "Save to file" goes into Files instead of your computer
  const click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    const blob=made.get(this.href),name=this.download,bk=window.wpBk;
    if(!blob||!/\.bko$/i.test(name)||!bk||!bk.proj())return click.call(this);
    const id=bk.proj().id;
    blob.arrayBuffer().then(data=>post({op:'file',name,id,data}));
  };
  addEventListener('message',async e=>{
    const d=e.data;if(e.source!==parent||!d||d.wpbkOpen!==token)return;
    try{
      if(d.id&&await wpBk.PDB.meta(d.id))return wpBk.openProject(d.id);
      const p=await wpBk.bkAny(new Uint8Array(d.data));
      await wpBk.startProject(String(p.name||d.name.replace(/\.bko$/i,'')).slice(0,60),p);
      post({op:'linked',job:d.job,id:wpBk.proj().id});
    }catch(err){alert('Could not open that file.\n'+(err&&err.message||err))}
  });
  const t0=Date.now();
  (function ready(){
    // wait for the home screen, or it would cover the project
    if(!window.wpBk||(!document.body.classList.contains('home')&&Date.now()-t0<4000))return setTimeout(ready,100);
    post({op:'ready'});
  })();
}

const token=Math.random().toString(36).slice(2);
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
      // give this patch access to Blockyard's open and save functions
      const hook='migrateLegacy().then(';
      const at=html.lastIndexOf(hook);
      if(at<0)toast('This Blockyard version isn’t supported for opening files','Files');
      else html=html.slice(0,at)+'window.wpBk={PDB,bkAny,startProject,openProject,proj:()=>proj};\n'+html.slice(at);
      const tag='<script>('+inside+')('+JSON.stringify(token)+')<\/script>';
      src.set.call(this,URL.createObjectURL(new Blob([html,tag],{type:'text/html'})));
    });
  }
});

let job=null,jobs=0;
const frame=()=>document.querySelector('iframe[title=Blockyard]');
function send(){
  const f=frame();if(!job||job.sent||!f||!f.wpBkReady)return;
  job.sent=true;
  f.contentWindow.postMessage({wpbkOpen:token,job:job.num,id:job.n.bkid,name:job.name,data:job.data},'*');
}
async function openBko(n,name){
  if(!APPS.sa_blockyard){toast('Install Blockyard from the Play Store first','Files');return openApp('appstore')}
  const c=String(n.c);
  const data=c.startsWith('data:')?await (await fetch(c)).arrayBuffer():new TextEncoder().encode(c).buffer;
  job={n,name,data,num:++jobs};
  openApp('sa_blockyard');send();
}

let queue=Promise.resolve();
addEventListener('message',e=>{
  const d=e.data;if(!d)return;
  const f=frame();
  // a normal save inside Blockyard also updates the file it came from
  if(d.wpbky&&d.op==='put'&&d.s==='data'&&f&&e.source===f.contentWindow){
    queue=queue.then(async()=>{
      await filesReady(d.v.length);
      const list=linked(d.k);
      for(const n of list)await write(n,d.v);
      if(list.length)changed();
    }).catch(()=>toast('Couldn’t update the file in Files','Blockyard'));
  }
  if(d.wpbk!==token)return;
  if(d.op==='ready'&&f&&e.source===f.contentWindow){f.wpBkReady=true;send()}
  if(d.op==='linked'&&job&&job.num===d.job){job.n.bkid=d.id;save()}
  if(d.op==='file')queue=queue.then(async()=>{
    await filesReady(d.data.byteLength);
    let list=linked(d.id),name=d.name;
    if(!list.length){
      const dir=S.fs.ch.Downloads;name=uniq(dir,d.name);
      list=[dir.ch[name]={t:'f',c:'',bkid:d.id}];
    }
    for(const n of list)await write(n,d.data);
    changed();toast('Saved '+name+' in Files','Blockyard');
  }).catch(()=>toast('Couldn’t save to Files','Blockyard'));
});

const oldOpen=openFile;
openFile=function(parts){
  const n=node(parts),name=parts[parts.length-1];
  if(n&&n.t==='f'&&/\.bko$/i.test(name)){touchRecent(parts);return openBko(n,name)}
  return oldOpen.apply(this,arguments);
};

/* ================= drag and drop from your computer ================= */
async function toEntry(f){
  if(f.type.startsWith('image/')&&f.size>400000&&/png|jpeg|webp/.test(f.type)){
    try{
      const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height));
      const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
      c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
      return {t:'f',c:c.toDataURL('image/jpeg',.85),m:Date.now()};
    }catch(e){}
  }
  if(HTML_RE.test(f.name)||(/\.(txt|md|json|chromis|csv|js|css)$/i.test(f.name)&&f.size<5e6))return {t:'f',c:await f.text(),m:Date.now()};
  return {t:'f',c:await blobToDataUrl(f),bin:1,m:Date.now()};
}
// Files window: the folder you're looking at. Empty desktop: Downloads.
function target(el){
  if(!el.closest||el.closest('#lock,.shelf,.launcher,.quick-panel,.dialog'))return null;
  const win=el.closest('.win');
  if(!win)return {path:['Downloads']};
  if(!wins.some(w=>w.app==='files'&&w.el===win))return null;
  const c=[...win.querySelectorAll('.fm-title .cr')].map(x=>x.textContent.trim());
  return {path:c[0]==='My files'?c.slice(1):['Downloads']};
}
const fromOutside=e=>e.dataTransfer&&e.dataTransfer.types.includes('Files')&&!e.dataTransfer.types.includes('text/x-wp');
document.addEventListener('dragover',e=>{
  if(!fromOutside(e)||!target(e.target))return;
  e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='copy';
},true);
document.addEventListener('drop',async e=>{
  const to=fromOutside(e)&&target(e.target);if(!to)return;
  e.preventDefault();e.stopPropagation();
  const folders=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry?.()).filter(x=>x&&x.isDirectory).map(x=>x.name);
  const files=[...e.dataTransfer.files].filter(f=>!folders.includes(f.name));
  const good=files.filter(f=>f.size<=100*1024*1024);
  await filesReady(good.reduce((n,f)=>n+f.size,0));
  const dir=node(to.path)||S.fs.ch.Downloads;let ok=0;
  for(const f of good){try{dir.ch[uniq(dir,f.name)]=await toEntry(f);ok++}catch(err){}}
  changed();
  const skip=files.length-ok;
  toast('Added '+ok+' file'+(ok===1?'':'s')+' to '+(to.path.at(-1)||'My files')+(skip?', skipped '+skip:'')+(folders.length?' (folders aren’t supported)':''),'Files');
},true);

/* ================= "Open with" menu ================= */
let clicked=null;
document.addEventListener('contextmenu',e=>{
  const row=e.target.closest&&e.target.closest('.win .fr[data-k],.win .ft[data-k]');
  clicked=row?row.dataset.k:null;
  setTimeout(()=>clicked=null);
},true);
function asText(parts){
  const n=node(parts);
  if(n.bin){
    try{
      const raw=atob(n.c.slice(n.c.indexOf(',')+1));
      const text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,x=>x.charCodeAt(0)));
      if(text.includes('\0'))throw 0;
      n.c=text;delete n.bin;save();
    }catch(e){return toast('That file isn’t text, so the Text app can’t show it','Files')}
  }
  openApp('editor',{path:parts});
}
function choices(parts){
  const n=node(parts);if(!n||n.t!=='f')return [];
  const name=parts.at(-1),c=String(n.c),out=[];
  const image=isImg(n),media=/^data:(audio|video)/.test(c);
  if(image)out.push({l:'Gallery',a:()=>openApp('photos',{path:parts})});
  if(media)out.push({l:'Media player',a:()=>openApp('media',{path:parts})});
  if(!image&&!media){
    out.push({l:'Text',a:()=>asText(parts)});
    out.push({l:'Chromis',a:()=>openApp('web',{file:parts})});
    if(/\.(bko|json)$/i.test(name))out.push({l:'Blockyard',a:()=>openBko(n,name)});
  }
  return out;
}
const oldMenu=showMenu;
showMenu=function(x,y,items){
  if(clicked){
    const at=items.findIndex(i=>i.l==='Open');
    const sub=at>=0?choices(clicked.split('/')):[];
    if(sub.length)items=[...items.slice(0,at+1),{l:'Open with',sub},...items.slice(at+1)];
  }
  return oldMenu.call(this,x,y,items);
};
