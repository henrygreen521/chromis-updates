// "Now playing" in the member list + "Send to Chat" on screenshots, Gallery, Paint and Files.
if(parseFloat(WP.base)<2.0)return;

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

// Rebuild Chat with four small edits. If any spot is missing, leave Chat as it was.
let src=APPS.chat.render.toString();
const edit=(find,put)=>{if(!src.includes(find))throw new Error('Chat code changed, could not find: '+find);src=src.replace(find,()=>put)};
edit("admin:!!m.a}));","admin:!!m.a,g:String(m.g||'').slice(0,60)}));");
edit("a:st.you.admin?1:0}});","a:st.you.admin?1:0,g:(st.g=cxDoing())}});");
edit("'<small>you</small>':''}</div>","'<small>you</small>':''}${u.g?'<em class=\"ch-doing\">'+esc(u.g)+'</em>':''}</div>");
edit("const onVis=()=>{","const doing=setInterval(()=>{if(st.push&&cxDoing()!==st.g)track()},2000);w.cleanup.push(()=>clearInterval(doing));\n  const onVis=()=>{");
APPS.chat.render=new Function('return ('+src+')')();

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
