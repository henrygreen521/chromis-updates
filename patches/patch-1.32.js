// Replaces 1.31. "Now playing" in the member list + "Send to Chat" on screenshots, Gallery, Paint and Files.
if(parseFloat(WP.base)<2.0)return;

// Chat fix for 1.31: it broke Chat, so take it off this computer
const stored=wpStore.get();
const bad=stored.list.filter(p=>p.code.includes('Rebuild Chat with '+'four small edits'));
if(bad.length){
  stored.list=stored.list.filter(p=>!bad.includes(p));
  stored.off.push(...bad.map(p=>p.v));
  wpStore.set(stored);
}
// If the broken one already ran this session, stop here until the restart
if(window.cxDoing){setTimeout(()=>toast('Chat is fixed. Restart to finish.','Updates'),500);return}

/* ---------- Now playing ---------- */
WP.css('now','.chat .ch-mem{flex-wrap:wrap}.chat .ch-doing{flex:0 0 100%;box-sizing:border-box;padding-left:42px;margin-top:-10px;font-size:11.5px;font-style:normal;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}');

// The top window that isn't minimized (Chat and Settings don't count)
window.cxDoing=function(){
  const w=wins.filter(x=>!x.closed&&!x.min&&x.desk===S.desk&&x.app!=='chat'&&x.app!=='settings')
    .sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
  if(!w||!APPS[w.app])return '';
  const group=S.lg&&S.lg.groups.find(g=>g.id==='games');
  const meta=w.app.startsWith('sa_')&&S.store&&S.store.apps[w.app.slice(3)];
  const game=GAME_IDS.includes(w.app)||(group&&group.apps.includes(w.app))||(meta&&/game/i.test(meta.cat||''));
  return (game?'Playing ':'In ')+APPS[w.app].name;
};

// Adds your status to what Chat already sends and shows everyone else's, without changing Chat's code
const socks=new Set(),doing={},send=WebSocket.prototype.send;
const paint=()=>$$('.chat .ch-mem[data-user]').forEach(row=>{
  let em=$('.ch-doing',row);const text=doing[row.dataset.user]||'';
  if(!text){if(em)em.remove();return}
  if(!em){em=document.createElement('em');em.className='ch-doing';row.appendChild(em)}
  if(em.textContent!==text)em.textContent=text;
});
const hear=e=>{
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.topic!=='realtime:chat'||!m.payload)return;
  const set=(k,v)=>doing[k]=String((v.metas&&v.metas.at(-1)||{}).g||'').slice(0,60);
  if(m.event==='presence_state'){for(const k in doing)delete doing[k];for(const k in m.payload)set(k,m.payload[k])}
  else if(m.event==='presence_diff'){for(const k in m.payload.leaves||{})delete doing[k];for(const k in m.payload.joins||{})set(k,m.payload.joins[k])}
  else return;
  paint();
};
WebSocket.prototype.send=function(data){
  if(typeof data==='string'&&data.includes('"realtime:chat"')){
    if(!socks.has(this)){socks.add(this);this.addEventListener('message',hear)}
    try{
      const m=JSON.parse(data);
      if(m.event==='presence'&&m.payload.event==='track'){m.payload.payload.g=cxDoing();this.cxTrack=m;data=JSON.stringify(m)}
    }catch{}
  }
  return send.call(this,data);
};
let ref=0;
setInterval(()=>{
  for(const ws of socks){
    if(ws.readyState>1){socks.delete(ws);continue}
    const m=ws.cxTrack;
    if(ws.readyState===1&&m&&m.payload.payload.g!==cxDoing()){m.ref='cx'+(++ref);ws.send(JSON.stringify(m))}
  }
  paint();
},2000);

/* ---------- Send to Chat ---------- */
// Opens Chat and attaches the files. You pick the channel and press Send.
window.cxSend=function(files){
  if(!files.length)return;
  if(!S.chatApp)setChat(true);
  const w=openApp('chat');
  let tries=0;
  const go=()=>{
    if(w.closed)return;
    const input=$('.ch-compose input[type=file]',w.body);
    if(input&&$('.ch-conn.on',w.body)){
      const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));
      input.files=dt.files;input.dispatchEvent(new Event('change'));
    }else if(++tries<200)setTimeout(go,300);
    else toast('Chat didn’t connect, so nothing was attached','Chat');
  };
  go();
};
const fileFrom=async(data,name)=>{
  const s=String(data||'');
  const blob=s.startsWith('data:')?await (await fetch(s)).blob():new Blob([s],{type:'text/plain'});
  return new File([blob],name,{type:blob.type});
};
const button=(cls,html,onclick)=>{
  const x=document.createElement('button');x.type='button';x.className=cls;x.dataset.cx='1';
  x.title='Send to Chat';x.setAttribute('aria-label','Send to Chat');x.innerHTML=html;x.onclick=onclick;return x;
};
// Run something after an app draws itself
const after=(id,fn)=>{const old=APPS[id].render;APPS[id].render=function(b,w,o){const r=old.apply(this,arguments);fn(b,w);return r}};
const watch=(b,w,fn)=>{const m=new MutationObserver(fn);m.observe(b,{childList:true,subtree:true});w.cleanup.push(()=>m.disconnect());fn()};

// Screenshot popup
const oldShot=showShot;
showShot=function(name,url){
  oldShot.apply(this,arguments);
  const n=$('#notifs').lastElementChild,row=n&&$('.nact',n);
  if(row)row.appendChild(button('btn','Send to Chat',async()=>{n.remove();badge();cxSend([await fileFrom(url,name)])}));
};

// Gallery: button next to Delete on an open picture
after('photos',(b,w)=>watch(b,w,()=>{
  const del=$('.lightbox .cap [data-del]',b);
  if(!del||$('[data-cx]',del.parentNode))return;
  del.before(button('',ci('send',18),async()=>{const im=$('.lightbox .img img',b);cxSend([await fileFrom(im.src,im.alt)])}));
}));

// Paint: button next to Save
after('paint',b=>{
  const save=$('[data-sv]',b);
  if(save)save.after(button('btn','Send to Chat',()=>$('canvas',b).toBlob(bl=>bl&&cxSend([new File([bl],'drawing.png',{type:'image/png'})]),'image/png')));
});

// Files: button in the toolbar when files are selected
const picked=b=>[...new Set($$('.sel[data-k]',b).map(x=>x.dataset.k))]
  .map(k=>({p:k.split('/'),n:node(k.split('/'))})).filter(x=>x.n&&x.n.t==='f');
after('files',(b,w)=>watch(b,w,()=>{
  const acts=$('#acts',b);
  if(!acts||!$('[data-act=dl]',acts)||$('[data-cx]',acts)||!picked(b).length)return;
  acts.appendChild(button('ib',ci('send',20),async()=>{
    const list=picked(b);
    if(list.length>10)toast('Only the first 10 files were attached','Chat');
    cxSend(await Promise.all(list.slice(0,10).map(x=>fileFrom(x.n.c,x.p.at(-1)))));
  }));
}));