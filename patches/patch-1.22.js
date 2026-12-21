// Play Store patch: adds the store to older index.html files, or renames the App Store on newer ones.
(function(){
if(parseFloat(WP.base)<2.0)return;
const art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 0 146 146">'
  +'<clipPath id="p"><path d="M28 8C12-1 0 7 0 25L0 121C0 139 12 147 28 138L122 86C140 76 140 70 122 60Z"/></clipPath>'
  +'<g clip-path="url(#p)">'
  +'<path fill="#4285f4" d="M0 0H146V146H0Z"/>'
  +'<path fill="#34a853" d="M0 0H146V73H93.44Z"/>'
  +'<path fill="#ea4335" d="M0 146L93.44 73H146V146Z"/>'
  +'<path fill="#fbbc04" d="M93.44 73L146 42.34V103.66Z"/>'
  +'</g></svg>';
// A data URI keeps the clip-path id from clashing when the icon appears twice
const uri='data:image/svg+xml,'+encodeURIComponent(art);

// White circle with a smaller Play triangle in the middle
const circle='<circle cx="24" cy="24" r="23" fill="#fff" stroke="#dadce0"/>';
const icon=circle+'<image href="'+uri+'" x="10" y="10" width="28" height="28"/>';

// Chat: two overlapping bubbles (no gradient ids, so it draws the same everywhere)
if(APPS.chat)WP.app('chat',APPS.chat,circle
  +'<path fill="#1a73e8" d="M13 10h16a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H16l-7 6V14a4 4 0 0 1 4-4z"/>'
  +'<path fill="#34a853" stroke="#fff" stroke-width="2" d="M22 20h13a4 4 0 0 1 4 4v15l-6-5H22a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z"/>'
  +'<path stroke="#fff" stroke-width="2.4" stroke-linecap="round" d="M15 16h12M23 27h11"/>');
const logo='.sto-top .sto-logo{font-size:0;border-radius:0;background:url("'+uri+'") center/contain no-repeat}';

// Featured banner photo: the store saves it in the catalog but never drew it
WP.css('playbanner','.sto-ban[data-bn="1"]{position:relative;overflow:hidden;text-shadow:0 1px 4px #000c}'
  +'.sto-ban[data-bn="1"]{padding:12px 22px}.sto-ban[data-bn="1"] h2{margin:2px 0;font-size:21px}'
  +'.sto-ban[data-bn="1"] p{margin:0 0 8px;max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'.sto-ban[data-bn="1"]>*{position:relative}.sto-ban .sto-btn{text-shadow:none}'
  +'.sto-ban[data-bn="1"]>.pb{position:absolute;inset:0;overflow:hidden}'
  +'.sto-ban .pb-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(24px);transform:scale(1.2)}'
  +'.sto-ban .pb-fg{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%}'
  +'.sto-ban .pb-x{-webkit-mask-image:linear-gradient(90deg,#0000,#000 8%,#000 92%,#0000);mask-image:linear-gradient(90deg,#0000,#000 8%,#000 92%,#0000)}'
  +'.sto-ban .pb-y{-webkit-mask-image:linear-gradient(#0000,#000 10%,#000 90%,#0000);mask-image:linear-gradient(#0000,#000 10%,#000 90%,#0000)}'
  +'.sto-ban .pb-x.pb-y{-webkit-mask-image:linear-gradient(90deg,#0000,#000 8%,#000 92%,#0000),linear-gradient(#0000,#000 10%,#000 90%,#0000);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,#0000,#000 8%,#000 92%,#0000),linear-gradient(#0000,#000 10%,#000 90%,#0000);mask-composite:intersect}');
if(!window.playBanners){
  window.playBanners=true;
  const get=async path=>{
    const u=new URL(path,UPD_BASE+'store/').href+'?t='+Date.now();
    if(localStorage.getItem('proxyUrl'))try{const r=await proxyFetch(u,{cache:'no-store'});if(r.ok)return r}catch(e){}
    const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error(r.status);return r;
  };
  let list;const pics={};
  const paint=()=>document.querySelectorAll('.sto-ban:not([data-bn])').forEach(async el=>{
    el.dataset.bn='0';
    try{
      list=list||get('catalog.json').then(r=>r.json()).catch(e=>{list=null;throw e});
      const a=((await list).apps||[]).find(x=>x.id===el.dataset.a);
      if(!a||!a.banner||!/^[\w./-]+$/.test(a.banner)||a.banner.includes('..'))return;
      pics[a.banner]=pics[a.banner]||get(a.banner).then(r=>r.blob()).then(b=>URL.createObjectURL(b)).catch(e=>{delete pics[a.banner];throw e});
      const src=await pics[a.banner],box=document.createElement('div'),bg=new Image(),fg=new Image();
      box.className='pb';bg.className='pb-bg';fg.className='pb-fg';bg.alt=fg.alt='';bg.src=fg.src=src;box.append(bg,fg);
      // feather only the edges that don't reach the side of the banner
      new ResizeObserver(()=>{const x=fg.offsetWidth<box.clientWidth-2,y=fg.offsetHeight<box.clientHeight-2;
        fg.classList.toggle('pb-x',x);fg.classList.toggle('pb-y',y)}).observe(box);
      el.style.background=a.color||'#1a73e8';el.prepend(box);el.dataset.bn='1';
    }catch(e){console.warn('[banner]',e)}
  });
  new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});
  paint();
}

if(APPS.appstore){   // newer index.html: just rebrand
  WP.app('appstore',Object.assign({},APPS.appstore,{name:'Play Store'}),icon);
  WP.css('playstore',logo+'.sto-top>b{font-size:0}.sto-top>b::after{content:"Play Store";font:500 20px var(--font)}');
  return;
}

// Helpers the store needs; stand-ins are used if your copy doesn't have them
const H={
  $$:typeof $$==='function'?$$:(s,r)=>[...(r||document).querySelectorAll(s)],
  sure:typeof sure==='function'?sure:async m=>confirm(m),
  toast:typeof toast==='function'?toast:m=>console.log(m),
  notify:typeof notify==='function'?notify:m=>console.log(m),
  blobToDataUrl:typeof blobToDataUrl==='function'?blobToDataUrl:b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)})
};
(function(){
const {$$,sure,toast,notify,blobToDataUrl}=H;
var STORE_BASE=UPD_BASE+'store/';
var AppStore=(function(){
  const PERMS={files:'save files in its own folder in Files',notify:'show notifications',apps:'open and talk to your other apps',net:'reach the internet through your network setup'};
  const live=new Map(),queue={},rpcs={},icons=new Map(),busy={};let rid=0,cat=null,ui=()=>{},barUi=()=>{};
  const ST=()=>S.store||(S.store={apps:{}}),sid=id=>'sa_'+id,okId=s=>/^[a-z0-9-]{2,32}$/.test(s),okFile=s=>/^[\w./-]+$/.test(s)&&!s.includes('..');
  const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
  function db(mode,fn){return new Promise((res,rej)=>{let o;try{o=indexedDB.open('chromis-store',1)}catch(e){return rej(e)}
    o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onerror=()=>rej(o.error);
    o.onsuccess=()=>{const d=o.result,tx=d.transaction('kv',mode),r=fn(tx.objectStore('kv'));tx.oncomplete=()=>{d.close();res(r.result)};tx.onerror=tx.onabort=()=>{d.close();rej(tx.error)}}})}
  const get=k=>db('readonly',s=>s.get(k)),put=(k,v)=>db('readwrite',s=>s.put(v,k)),del=k=>db('readwrite',s=>s.delete(k));

  /* download through your proxy first, then straight from GitHub Pages */
  async function sfetch(path,onp,signal){
    const url=new URL(path,STORE_BASE).href+'?t='+Date.now(),tries=[];
    if(localStorage.getItem('proxyUrl'))tries.push(u=>proxyFetch(u,{cache:'no-store',signal}));
    tries.push(u=>fetch(u,{cache:'no-store',signal}));
    let last;
    for(const go of tries){try{
      const r=await go(url);if(!r.ok){const e=new Error(r.status===404?'Not found on the store server':'Download failed ('+r.status+')');e.s=r.status;throw e}
      const parts=[];let got=0;
      if(r.body){const rd=r.body.getReader();for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);got+=x.value.length;onp&&onp(got)}}else parts.push(await r.arrayBuffer());
      return new Blob(parts,{type:r.headers.get('content-type')||''});
    }catch(e){if(signal&&signal.aborted)throw e;last=e}}
    throw last instanceof TypeError?new Error('Couldn’t reach the store'):last;
  }
  async function load(force){
    if(cat&&!force)return cat;
    const j=JSON.parse(await(await sfetch('catalog.json')).text());
    return cat=(j.apps||[]).filter(a=>a&&okId(a.id)&&a.name&&okFile(a.file||''));
  }

  /* ---------- installed apps become normal Chromis apps ---------- */
  const letter=(n,c)=>'<circle cx="24" cy="24" r="23" fill="'+esc(c||'#5f6368')+'"/><text x="24" y="31" text-anchor="middle" font-size="22" font-weight="600" fill="#fff" font-family="sans-serif">'+esc((n||'?')[0].toUpperCase())+'</text>';
  function register(id){
    const m=ST().apps[id];if(!m)return;const k=sid(id);
    APPS[k]={name:m.name,w:900,h:620,render:(b,w)=>run(id,b,w)};
    IC[k]=m.icon?'<defs><clipPath id="sc-'+id+'"><circle cx="24" cy="24" r="23"/></clipPath></defs><image href="'+m.icon+'" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#sc-'+id+')"/>':letter(m.name,m.color);
  }
  function refresh(){try{renderShelf()}catch{}try{if(!launcher.classList.contains('hidden'))drawLauncher($('#appSearch').value)}catch{}}

  /* ---------- runs INSIDE the app's sandbox: window.chromis ---------- */
  function hook(seed,id,th){
    const P=parent,pend={},ls=[],ex={},tl=[];let n=0,thm=th;
    const call=(op,a)=>new Promise((res,rej)=>{const i=++n;pend[i]={res,rej};P.postMessage({st:op,i,a},'*')});
    const m=new Map(seed),send=(o,k,v)=>P.postMessage({st:o,k,v},'*');
    const api={getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>{k=String(k);v=String(v);m.set(k,v);send('set',k,v)},removeItem:k=>{k=String(k);if(m.delete(k))send('del',k)},clear:()=>{m.clear();send('clr')},key:i=>[...m.keys()][i]??null};
    const store=new Proxy(api,{get:(t,k)=>k==='length'?m.size:k in t?t[k]:typeof k==='string'&&m.has(k)?m.get(k):undefined,set:(t,k,v)=>{api.setItem(k,v);return true},deleteProperty:(t,k)=>{api.removeItem(k);return true},has:(t,k)=>k in t||m.has(k)});
    try{Object.defineProperty(window,'localStorage',{value:store,configurable:true})}catch{}
    const skin=t=>{for(const k in t)document.documentElement.style.setProperty('--chromis-'+k,t[k])};skin(thm);
    window.chromis={id,
      theme:()=>thm,onTheme:f=>tl.push(f),
      notify:(msg,title)=>call('notify',{msg,title}),setTitle:t=>call('title',{t}),
      files:{list:()=>call('fls'),read:n=>call('frd',{n}),write:(n,t)=>call('fwr',{n,t}),remove:n=>call('frm',{n})},
      apps:{list:()=>call('alist'),open:id=>call('aopen',{id})},
      send:(to,data,o)=>call('send',{to,data,launch:!!(o&&o.launch)}),on:f=>ls.push(f),
      expose:o=>Object.assign(ex,o),callApp:(to,method,...args)=>call('rpc',{to,method,args}),
      fetch:async(url,o)=>{const r=await call('net',{url,o:o||{}});return new Response(r.body,{status:r.status>=200&&r.status<600&&r.status!==204&&r.status!==304?r.status:200,headers:{'content-type':r.type}})}};
    addEventListener('message',e=>{
      if(e.source!==P)return;const d=e.data||{};
      if(d.r){const p=pend[d.r];if(p){delete pend[d.r];d.ok?p.res(d.v):p.rej(new Error(d.v))}}
      else if(d.msg)ls.forEach(f=>{try{f(d.msg.data,d.msg.from)}catch(x){console.error(x)}});
      else if(d.rpc){const q=d.rpc;Promise.resolve().then(()=>{if(typeof ex[q.method]!=='function')throw new Error('No method '+q.method);return ex[q.method](...q.args)}).then(v=>P.postMessage({st:'rpcr',i:q.i,ok:1,v},'*'),x=>P.postMessage({st:'rpcr',i:q.i,ok:0,v:String(x&&x.message||x)},'*'))}
      else if(d.theme){thm=d.theme;skin(thm);tl.forEach(f=>f(thm))}
    });
    addEventListener('DOMContentLoaded',()=>P.postMessage({st:'ready'},'*'));
  }

  /* ---------- host side of the bridge ---------- */
  const who=src=>{for(const v of live.values())if(v.f.contentWindow===src)return v;return null};
  const say=(v,i,ok,val,tr)=>{try{v.f.contentWindow.postMessage({r:i,ok,v:val},'*',tr||[])}catch{}};
  const themeNow=()=>{const c=getComputedStyle(document.body);return{font:c.getPropertyValue('--font').trim(),tint:c.getPropertyValue('--tint').trim()}};
  const dirOf=v=>{const r=S.fs.ch['App Data']??={t:'d',ch:{}};return r.ch[v.m.name]??={t:'d',ch:{}}};
  const fname=n=>typeof n==='string'&&n&&n.length<120&&!/[\/\\]/.test(n)&&n!=='.'&&n!=='..';
  function flush(v,now){clearTimeout(v.t);const go=()=>{v.t=0;put('data:'+v.id,[...v.data]).catch(()=>toast('Couldn’t save this app’s data',v.m.name))};if(now)go();else v.t=setTimeout(go,300)}
  function deliver(to,from,launch,fn){
    const t=[...live.values()].filter(x=>x!==from&&(to==='*'||x.id===to));
    if(t.length){t.forEach(fn);return true}
    if(!launch||!ST().apps[to])return false;(queue[to]||(queue[to]=[])).push(fn);openApp(sid(to));return true;
  }
  addEventListener('message',async e=>{
    const v=who(e.source),d=e.data;if(!v||!d||typeof d.st!=='string')return;
    const a=d.a||{},perms=v.m.perms||[];
    switch(d.st){
      case 'set':if(typeof d.k==='string'&&typeof d.v==='string'){let n=0;v.data.forEach((x,k)=>{if(k!==d.k)n+=k.length+x.length});if(n+d.k.length+d.v.length<5e6){v.data.set(d.k,d.v);flush(v)}}return;
      case 'del':v.data.delete(d.k);flush(v);return;
      case 'clr':v.data.clear();flush(v);return;
      case 'ready':(queue[v.id]||[]).splice(0).forEach(fn=>fn(v));return;
      case 'rpcr':{const q=rpcs[d.i];if(q){delete rpcs[d.i];say(q.v,q.i,d.ok,d.v)}return}
    }
    const need=k=>{if(!perms.includes(k))throw new Error('This app doesn’t have the “'+k+'” permission')};
    try{
      let out,tr;
      switch(d.st){
        case 'notify':need('notify');notify(String(a.msg||'').slice(0,300),String(a.title||v.m.name).slice(0,60));break;
        case 'title':v.w.setTitle(String(a.t||v.m.name).slice(0,80));break;
        case 'fls':need('files');out=Object.keys(dirOf(v).ch);break;
        case 'frd':{need('files');const f=dirOf(v).ch[a.n];if(!f||f.t!=='f')throw new Error('No such file');out=f.c;break}
        case 'fwr':need('files');if(!fname(a.n)||typeof a.t!=='string')throw new Error('Bad file name or contents');dirOf(v).ch[a.n]={t:'f',c:a.t,m:Date.now()};save();dispatchEvent(new Event('chromis-fs'));break;
        case 'frm':need('files');delete dirOf(v).ch[a.n];save();dispatchEvent(new Event('chromis-fs'));break;
        case 'alist':need('apps');out=Object.keys(APPS).map(k=>({id:k.startsWith('sa_')?k.slice(3):k,name:APPS[k].name}));break;
        case 'aopen':{need('apps');const k=ST().apps[a.id]?sid(a.id):a.id;if(!APPS[k])throw new Error('No such app');openApp(k);break}
        case 'send':need('apps');if(!deliver(a.to,v,a.launch,x=>x.f.contentWindow.postMessage({msg:{from:v.id,data:a.data}},'*')))throw new Error('That app isn’t running');break;
        case 'rpc':{need('apps');const h=++rid;rpcs[h]={v,i:d.i};
          setTimeout(()=>{if(rpcs[h]){delete rpcs[h];say(v,d.i,0,'Timed out waiting for '+a.to)}},15000);
          if(!deliver(a.to,v,true,x=>x.f.contentWindow.postMessage({rpc:{i:h,from:v.id,method:a.method,args:a.args}},'*'))){delete rpcs[h];throw new Error('No such app: '+a.to)}
          return}
        case 'net':{need('net');const u=String(a.url);if(!/^https?:\/\//i.test(u))throw new Error('Only http(s) addresses');
          const o=a.o||{},init={method:o.method,headers:o.headers,body:o.body},r=localStorage.getItem('proxyUrl')?await proxyFetch(u,init):await fetch(u,init),b=await r.arrayBuffer();
          if(b.byteLength>2.5e7)throw new Error('Response too large');out={status:r.status,type:r.headers.get('content-type')||'',body:b};tr=[b];break}
        default:throw new Error('Unknown request');
      }
      say(v,d.i,1,out,tr);
    }catch(err){say(v,d.i,0,String(err&&err.message||err))}
  });

  async function run(id,b,w){
    const m=ST().apps[id];b.style.cssText='position:relative;background:#fff';b.innerHTML='<div class="sto-ld">Loading…</div>';
    let rec,saved;try{[rec,saved]=await Promise.all([get('app:'+id),get('data:'+id)])}catch{}
    if(!rec||!rec.html){b.innerHTML='<div class="sto-ld">This app’s files are missing. Reinstall it from the Play Store.<br><button class="sto-btn" data-s>Open Play Store</button></div>';$('[data-s]',b).onclick=()=>openApp('appstore');return}
    const tag='<script>('+hook+')('+JSON.stringify(saved||[]).replace(/</g,'\\u003c')+','+JSON.stringify(id)+','+JSON.stringify(themeNow())+')<\/script>',
      mm=/<head[^>]*>/i.exec(rec.html)||/<html[^>]*>/i.exec(rec.html),at=mm?mm.index+mm[0].length:0,
      url=URL.createObjectURL(new Blob([rec.html.slice(0,at),tag,rec.html.slice(at)],{type:'text/html'})),
      f=document.createElement('iframe'),key=++rid,ent={id,m,w,f,t:0,data:new Map(saved||[])};
    f.title=m.name;f.setAttribute('sandbox','allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock');
    f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff';
    live.set(key,ent);w.cleanup.push(()=>{flush(ent,1);live.delete(key);f.remove();URL.revokeObjectURL(url)});
    b.innerHTML='';b.appendChild(f);f.src=url;
  }

  /* ---------- install / update / remove ---------- */
  async function install(a,update){
    const old=ST().apps[a.id],perms=(a.perms||[]).filter(x=>PERMS[x]),added=update&&old?perms.filter(x=>!(old.perms||[]).includes(x)):perms;
    if(added.length&&!await sure((update?'Update ':'Install ')+a.name+'? It will be able to '+added.map(x=>PERMS[x]).join(', ')+'.',update?'Update':'Install'))return;
    const ac=new AbortController();busy[a.id]={ac,p:0};ui();
    try{
      const blob=await sfetch(a.file,n=>{busy[a.id].p=a.bytes?Math.min(99,n/a.bytes*100):-1;barUi(a.id)},ac.signal),html=await blob.text();
      if(html.length<20||html.indexOf('<')<0)throw new Error('The app file looks empty');
      if(a.sha256&&crypto.subtle){const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==String(a.sha256).toLowerCase())throw new Error('The download didn’t match its checksum')}
      let icon=old&&old.icon||'';
      if(a.icon&&okFile(a.icon)){try{const ib=await sfetch(a.icon);if(ib.size<6e4)icon=await blobToDataUrl(ib)}catch{}}
      await put('app:'+a.id,{ver:a.ver,html});
      ST().apps[a.id]={name:a.name,ver:String(a.ver||'1'),by:a.by||'',color:a.color||'',perms,icon};
      register(a.id);save();refresh();toast(update?'Updated':'Installed',a.name);
    }catch(e){if(!ac.signal.aborted)toast((e&&e.message)||'Download failed',a.name)}
    delete busy[a.id];ui();
  }
  async function uninstall(id){
    const m=ST().apps[id];if(!m||!await sure('Remove '+m.name+'? Its saved data stays on this device.','Remove'))return;
    delete ST().apps[id];delete APPS[sid(id)];delete IC[sid(id)];del('app:'+id).catch(()=>{});save();refresh();ui();
  }

  /* ---------- the store window ---------- */
  function render(b,w){
    let tab='explore',chip='All',q='',sel=null,err='';
    b.innerHTML='<div class="sto"></div>';const root=$('.sto',b);
    ui=()=>{if(root.isConnected)draw()};
    barUi=id=>{const e=$('[data-pg="'+id+'"] i',root);if(!e)return draw();const p=busy[id]?busy[id].p:0;e.parentNode.classList.toggle('ind',p<0);e.style.width=p<0?'':p+'%'};
    w.cleanup.push(()=>{ui=()=>{};barUi=()=>{}});
    const inst=a=>ST().apps[a.id],st=a=>{const m=inst(a);return!m?'get':String(m.ver)!==String(a.ver)?'upd':'open'};
    const btn=a=>{
      if(busy[a.id])return`<span class="sto-pgw"><span class="sto-pg${busy[a.id].p<0?' ind':''}" data-pg="${a.id}"><i style="width:${Math.max(0,busy[a.id].p)}%"></i></span><button class="sto-btn o" data-x="${a.id}">Cancel</button></span>`;
      const s=st(a);return s==='get'?`<button class="sto-btn" data-i="${a.id}">Install</button>`:s==='upd'?`<button class="sto-btn" data-i="${a.id}" data-up="1">Update</button>`:`<button class="sto-btn o" data-o="${a.id}">Open</button>`;
    };
    const ic=(a,c)=>`<i class="sto-ic ${c||''}" data-ic="${a.id}" style="background:${esc(a.color||'#5f6368')}">${esc((a.name||'?')[0])}</i>`;
    const row=a=>`<div class="sto-row" data-a="${a.id}">${ic(a)}<div class="sto-t"><b>${esc(a.name)}</b><span>${esc(a.by||'')}${a.cat?' · '+esc(a.cat):''}${a.bytes?' · '+kb(a.bytes):''}</span><em>${esc(a.desc||'')}</em></div>${btn(a)}</div>`;
    const installed=()=>Object.keys(ST().apps).map(id=>(cat||[]).find(a=>a.id===id)||Object.assign({id,desc:'No longer in the store'},ST().apps[id]));
    function draw(){
      const had=document.activeElement&&document.activeElement.classList.contains('sto-q');
      if(err)return root.innerHTML=`<div class="sto-ld">${esc(err)}<br><button class="sto-btn" data-rl>Try again</button></div>`;
      if(!cat)return root.innerHTML='<div class="sto-ld">Loading the store…</div>';
      const ins=installed(),upd=cat.filter(a=>st(a)==='upd'),cats=['All',...new Set(cat.map(a=>a.cat).filter(Boolean))];
      let main='';
      const a=sel&&(cat.find(x=>x.id===sel)||ins.find(x=>x.id===sel));
      if(a){
        const ps=(a.perms||[]).filter(x=>PERMS[x]);
        main=`<div class="sto-det"><button class="sto-back" data-back aria-label="Back">←</button><div class="sto-hd">${ic(a,'big')}<div><h2>${esc(a.name)}</h2><span class="g">${esc(a.by||'')}</span><div class="sto-acts">${btn(a)}${inst(a)&&!busy[a.id]?`<button class="sto-btn o" data-u="${a.id}">Uninstall</button>`:''}</div></div></div>
<div class="sto-meta"><div><b>${esc(a.ver||'1')}</b><span>Version</span></div><div><b>${a.bytes?kb(a.bytes):'—'}</b><span>Size</span></div><div><b>${esc(a.cat||'Apps')}</b><span>Category</span></div></div>
<h3>About this app</h3><p>${esc(a.long||a.desc||'')}</p>${a.new?`<h3>What’s new</h3><p>${esc(a.new)}</p>`:''}
<h3>This app can</h3><ul>${ps.length?ps.map(x=>`<li>${esc(PERMS[x][0].toUpperCase()+PERMS[x].slice(1))}</li>`).join(''):'<li>Nothing beyond running in its own window</li>'}</ul></div>`;
      }else if(tab==='installed'){
        main=`<div class="sto-sec">${upd.length?`<div class="sto-h"><b>${upd.length} update${upd.length>1?'s':''} available</b><button class="sto-btn" data-ua>Update all</button></div>`:''}${ins.length?ins.map(row).join(''):'<div class="sto-empty">Nothing installed yet. Find apps in Explore.</div>'}</div>`;
      }else{
        const qq=q.trim().toLowerCase(),list=cat.filter(x=>(chip==='All'||x.cat===chip)&&(!qq||(x.name+' '+(x.desc||'')+' '+(x.cat||'')).toLowerCase().includes(qq))),fe=!qq&&chip==='All'&&cat.find(x=>x.featured);
        main=`<div class="sto-chips">${cats.map(c=>`<button class="${c===chip?'on':''}" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>${fe?`<div class="sto-ban" data-a="${fe.id}" style="background:linear-gradient(135deg,${esc(fe.color||'#1a73e8')},#202124)"><small>Featured</small><h2>${esc(fe.name)}</h2><p>${esc(fe.desc||'')}</p>${btn(fe)}</div>`:''}<div class="sto-sec">${list.length?list.map(row).join(''):'<div class="sto-empty">No apps found.</div>'}</div>`;
      }
      root.innerHTML=`<div class="sto-top"><i class="sto-logo"></i><b>Play Store</b><input class="sto-q" placeholder="Search apps" value="${esc(q)}"></div><div class="sto-tabs"><button class="${tab==='explore'&&!a?'on':''}" data-tab="explore">Explore</button><button class="${tab==='installed'&&!a?'on':''}" data-tab="installed">Installed${upd.length?` <span class="sto-n">${upd.length}</span>`:''}</button></div>${main}`;
      if(had){const i=$('.sto-q',root);i.focus();i.setSelectionRange(q.length,q.length)}
      $$('[data-ic]',root).forEach(el=>{
        const id=el.dataset.ic,m=ST().apps[id],c=cat.find(x=>x.id===id),put_=u=>{if(u&&el.isConnected){el.style.background='transparent';el.innerHTML=`<img src="${u}" alt="">`}};
        if(m&&m.icon)return put_(m.icon);if(!c||!c.icon||!okFile(c.icon))return;
        let p=icons.get(id);if(!p){p=sfetch(c.icon).then(bl=>URL.createObjectURL(bl)).catch(()=>'');icons.set(id,p)}p.then(put_);
      });
    }
    async function boot(force){err='';if(force)cat=null;draw();try{await load(force);draw()}catch(e){err=e&&e.s===404?'The store isn’t set up yet. Add store/catalog.json to your GitHub Pages repo.':'Couldn’t load the store: '+((e&&e.message)||e);draw()}}
    root.addEventListener('input',e=>{if(e.target.matches('.sto-q')){q=e.target.value;sel=null;tab='explore';draw()}});
    root.addEventListener('click',e=>{
      const t=e.target.closest('[data-i],[data-o],[data-x],[data-u],[data-ua],[data-rl],[data-back],[data-tab],[data-chip],[data-a]');if(!t)return;const D=t.dataset;
      if(D.i!==undefined){e.stopPropagation();const a=cat.find(x=>x.id===D.i);if(a)install(a,!!D.up)}
      else if(D.o!==undefined){e.stopPropagation();openApp(sid(D.o))}
      else if(D.x!==undefined){e.stopPropagation();busy[D.x]&&busy[D.x].ac.abort()}
      else if(D.u!==undefined)uninstall(D.u);
      else if(D.ua!==undefined)cat.filter(a=>st(a)==='upd').reduce((p,a)=>p.then(()=>install(a,true)),Promise.resolve());
      else if(D.rl!==undefined)boot(true);
      else if(D.back!==undefined){sel=null;draw()}
      else if(D.tab){tab=D.tab;sel=null;draw()}
      else if(D.chip){chip=D.chip;sel=null;draw()}
      else if(D.a){sel=D.a;draw();root.scrollTop=0}
    });
    boot();
  }

  WP.css('appstore',`.sto{height:100%;overflow:auto;background:#fff;color:#202124;font-family:var(--font);font-size:14px;position:relative}
.sto-top{display:flex;align-items:center;gap:12px;padding:14px 20px 8px;position:sticky;top:0;background:#fff;z-index:2}
.sto-logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#00c853,#1a73e8);color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px}
.sto-top>b{font:500 20px var(--font)}
.sto-q{flex:1;max-width:440px;margin-left:auto;height:40px;border:0;border-radius:20px;background:#f1f3f4;padding:0 18px;font:inherit;outline:0;box-sizing:border-box}.sto-q:focus{background:#fff;box-shadow:0 0 0 2px #1a73e8 inset}
.sto-tabs{display:flex;gap:6px;padding:0 20px;border-bottom:1px solid #e8eaed}
.sto-tabs button{border:0;background:none;font:500 14px var(--font);color:#5f6368;padding:10px 12px;cursor:pointer;border-bottom:3px solid transparent}.sto-tabs button.on{color:#01875f;border-color:#01875f}
.sto-n{background:#d93025;color:#fff;border-radius:9px;font-size:11px;padding:1px 6px;margin-left:4px}
.sto-chips{display:flex;gap:8px;padding:14px 20px 4px;flex-wrap:wrap}.sto-chips button{border:1px solid #dadce0;background:#fff;border-radius:16px;padding:6px 14px;font:inherit;cursor:pointer;color:#3c4043}.sto-chips button.on{background:#e6f4ea;border-color:#e6f4ea;color:#137333;font-weight:500}
.sto-ban{margin:12px 20px 4px;border-radius:20px;padding:22px 26px;color:#fff}.sto-ban small{opacity:.8;font-size:12px;letter-spacing:.06em;text-transform:uppercase}.sto-ban h2{margin:4px 0;font:500 26px var(--font)}.sto-ban p{margin:0 0 14px;opacity:.9;max-width:480px}.sto-ban{cursor:pointer}
.sto-sec{padding:8px 12px 24px}.sto-h{display:flex;align-items:center;justify-content:space-between;padding:10px 8px}
.sto-row{display:flex;align-items:center;gap:14px;padding:10px 8px;border-radius:14px;cursor:pointer}.sto-row:hover{background:#f8f9fa}
.sto-ic{flex:none;width:56px;height:56px;border-radius:14px;display:grid;place-items:center;color:#fff;font:600 24px var(--font);font-style:normal;overflow:hidden}.sto-ic.big{width:92px;height:92px;border-radius:22px;font-size:40px}.sto-ic img{width:100%;height:100%;object-fit:cover}
.sto-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.sto-t b{font:500 15px var(--font)}.sto-t span{color:#5f6368;font-size:12.5px}.sto-t em{font-style:normal;color:#5f6368;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sto-btn{border:1px solid #01875f;background:#01875f;color:#fff;border-radius:18px;padding:7px 20px;font:500 13.5px var(--font);cursor:pointer}.sto-btn:hover{filter:brightness(1.08)}.sto-btn.o{background:#fff;color:#01875f;border-color:#dadce0}.sto-ban .sto-btn{background:#fff;color:#01875f;border-color:#fff}
.sto-pgw{display:flex;align-items:center;gap:10px}.sto-pg{width:110px;height:4px;border-radius:4px;background:#e8eaed;overflow:hidden;position:relative}.sto-pg i{position:absolute;left:0;top:0;bottom:0;background:#01875f;border-radius:4px;transition:width .2s}.sto-pg.ind i{width:32%!important;animation:stslide 1.2s infinite}
@keyframes stslide{from{left:-32%}to{left:100%}}
.sto-det{padding:12px 24px 32px;max-width:760px}.sto-back{border:0;background:none;font-size:22px;cursor:pointer;padding:4px 8px;border-radius:8px}.sto-back:hover{background:#f1f3f4}
.sto-hd{display:flex;gap:20px;align-items:center;margin:8px 0 18px}.sto-hd h2{margin:0;font:500 28px var(--font)}.sto-hd .g{color:#01875f;font-weight:500}.sto-acts{display:flex;gap:10px;margin-top:14px;align-items:center}
.sto-meta{display:flex;gap:0;border-top:1px solid #e8eaed;border-bottom:1px solid #e8eaed;margin-bottom:8px}.sto-meta div{flex:1;text-align:center;padding:12px 6px;display:flex;flex-direction:column;gap:2px;border-right:1px solid #e8eaed}.sto-meta div:last-child{border:0}.sto-meta span{color:#5f6368;font-size:12px}
.sto-det h3{font:500 17px var(--font);margin:22px 0 6px}.sto-det p,.sto-det li{color:#3c4043;line-height:1.55}.sto-det ul{margin:0;padding-left:20px}
.sto-ld,.sto-empty{display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;min-height:220px;color:#5f6368;text-align:center;padding:20px}.sto-ld:only-child{height:100%}`);
  WP.app('appstore',{name:'Play Store',w:1000,h:680,render},icon);
  Object.keys(ST().apps).forEach(register);
  return{install,uninstall,reg:register};
})();


WP.css('playstore',logo);
})();
})();

// ---------- Boot-time updates + What's New panel ----------
(function(){
if(typeof startBoot!=='function'||typeof loginScreen!=='function')return;

WP.css('bootupd','#boot .bu{position:absolute;left:0;right:0;top:calc(50% + 70px);text-align:center;padding:0 20px;font:400 16px var(--font);color:#9aa0a6}'
 +'#boot.upd .bl{animation:bootspin 1.1s linear infinite}@keyframes bootspin{to{transform:rotate(360deg)}}'
 +'#wnew{position:fixed;inset:0;z-index:290;background:#0007;display:grid;place-items:center;padding:16px;font-family:var(--font)}'
 +'#wnew .wb{width:min(460px,100%);max-height:80vh;display:flex;flex-direction:column;background:#fff;color:#202124;border-radius:20px;padding:22px 24px}'
 +'#wnew h2{margin:0 0 6px;font-size:22px}#wnew .wl{overflow:auto}#wnew h3{margin:14px 0 4px;font-size:15px}#wnew h3 small{font-weight:400;color:#5f6368;margin-left:8px}'
 +'#wnew p{margin:0;white-space:pre-wrap;line-height:1.5;color:#3c4043}#wnew button{align-self:flex-end;margin-top:16px;border:0;border-radius:18px;padding:8px 22px;background:#1a73e8;color:#fff;font:500 14px var(--font);cursor:pointer}');

const wait=ms=>new Promise(r=>setTimeout(r,ms));
let checked=false;

async function showNew(){
  const cur=wpStore.get().cur;
  if(!cur||!S.setupDone||localStorage.getItem('wpSeen')===cur.v||document.getElementById('wnew'))return;
  let j=null;try{j=await Promise.race([wpFetch('latest.json'),wait(6000)])}catch(e){}
  let list=j?[j,...(j.history||[])]:[];
  const i=list.findIndex(x=>String(x.v)===cur.v);
  list=i<0?[cur,...list]:list.slice(i);   // installed version first, then older ones
  if(document.getElementById('wnew'))return;
  localStorage.setItem('wpSeen',cur.v);
  const o=document.createElement('div');o.id='wnew';
  o.innerHTML='<div class="wb" role="dialog" aria-label="What’s new"><h2>What’s new</h2><div class="wl">'
    +list.map((x,n)=>{const d=new Date(x.date||x.at||'');
      return '<h3>'+(n?'Version ':'New in version ')+esc(String(x.v))+(isNaN(d)?'':'<small>'+esc(d.toLocaleDateString())+'</small>')+'</h3><p>'+esc(x.notes||'No notes for this update.')+'</p>'}).join('')
    +'</div><button type="button">Got it</button></div>';
  o.querySelector('button').onclick=()=>o.remove();
  document.body.appendChild(o);
}

async function update(onDownload){
  if(localStorage.getItem('wpAuto')==='0'){
    const r=await wpCheck();if(r.state==='new'&&!r.skipped)toast('Update '+r.latest.v+' is available','Updates');return;
  }
  const r=await wpCheck();
  if(r.state!=='new'||r.skipped)return;
  onDownload();
  await wpInstall(r.latest);await wpCheck();
}

startBoot=function(test){
  if(document.getElementById('boot'))return;
  if(test)closePanels();
  const o=document.createElement('div');o.id='boot';
  o.setAttribute('role','status');o.setAttribute('aria-label','Starting ChromeOS');
  o.innerHTML='<div class="bc">'+monoLogo('#cfd1d4','bl')+'<div class="bt">chromeOS</div></div>';
  document.body.appendChild(o);
  let job=Promise.resolve();
  if(!test){
    checked=true;
    job=update(()=>{
      o.classList.add('upd');
      o.insertAdjacentHTML('beforeend','<div class="bu">Downloading updates... This should be done shortly.</div>');
      job.shown=wait(2000);
    }).catch(e=>console.warn('[updates]',e));
  }
  // wait for the update, but never leave the boot screen stuck
  Promise.all([wait(2700),Promise.race([job,wait(30000)])])
    .then(()=>job.shown).then(()=>{o.classList.remove('upd');loginScreen(o,test)});
};

// replaces the old background check and its "Updated to patch" toast
wpAuto=async function(){if(!checked){try{await update(()=>{})}catch(e){}await showNew()}};

if(!window.wnHooked&&typeof afterBoot==='function'){
  window.wnHooked=true;
  const after=afterBoot;
  afterBoot=function(){after();checked=true;setTimeout(showNew,900)};
}
})();

// ---------- Red update count on the Play Store icon ----------
(function(){
if(window.psBadge||!APPS.appstore)return;
window.psBadge=true;
let list=[],next=0,shown=0;
async function fetchList(){
  const u=UPD_BASE+'store/catalog.json?t='+Date.now();
  let r=null;
  if(localStorage.getItem('proxyUrl'))try{r=await proxyFetch(u,{cache:'no-store'})}catch(e){}
  if(!r||!r.ok)r=await fetch(u,{cache:'no-store'});
  if(r.ok)list=(await r.json()).apps||[];
}
async function tick(){
  if(Date.now()>next){next=Date.now()+600000;try{await fetchList()}catch(e){}}   // every 10 minutes
  const mine=(S.store&&S.store.apps)||{};
  const n=list.filter(a=>mine[a.id]&&String(mine[a.id].ver)!==String(a.ver)).length;
  const had=IC.appstore.includes('class="upb"');
  if(n===shown&&had===!!n)return;
  shown=n;
  IC.appstore=IC.appstore.replace(/<g class="upb".*?<\/g> */,'')
    +(n?'<g class="upb" data-n="'+n+'"><circle cx="37" cy="11" r="10" fill="#d93025" stroke="#fff" stroke-width="2"/><text x="37" y="15.5" text-anchor="middle" font-size="13" font-weight="700" font-family="sans-serif" fill="#fff">'+(n>9?'9+':n)+'</text></g>'+' '.repeat(n):'');   // spaces make the shelf redraw
  try{renderShelf();if(!launcher.classList.contains('hidden'))drawLauncher($('#appSearch').value)}catch(e){}
}
setInterval(tick,4000);tick();
})();
