// 1.26: faster Chat + shared whiteboard. Keeps your Chat icon.
// Does nothing if this index.html already has the whiteboard built in, or has no Chat.
if(typeof window.chatBoard==='function'||!APPS.chat)return;

CI.board='<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 13c2-5 4 2 6-2s3-2 4-1M9 21l3-4 3 4"/>';
WP.css('chat-board',`.ch-board{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;background:var(--cs)}
.ch-board.hidden{display:none}
.bd-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 12px}
.bd-bar .bd-col{width:22px;height:22px;border-radius:50%;background:var(--c);border:2px solid #ffffff55}.bd-bar .bd-col.on{border-color:#fff;box-shadow:0 0 0 2px var(--ca)}
.bd-bar .bd-btn{padding:4px 10px;border-radius:12px;background:#ffffff14;font-size:13px}.bd-bar .bd-btn.on{background:var(--ca);color:#fff}
.bd-bar input{width:90px}.bd-sp{flex:1}.bd-bar small{color:var(--cm);font-size:12px}
.bd-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 8px 8px}
.bd-wrap canvas{max-width:100%;max-height:100%;background:#fff;border-radius:8px;touch-action:none;cursor:crosshair}
.ch-ib[data-board].on{color:var(--ca)}.ch-ib[data-board].new{color:#f0b232}
.ch-m.pend .ch-tx{opacity:.75}
`);

/* ---- Chat: shared whiteboard (one per channel, sent live between everyone who is connected) ---- */
function chatBoard(host,opt){
  const W=1600,H=1000,COLS=['#202124','#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa','#ec407a'];
  host.innerHTML=`<div class="bd-bar">${COLS.map((c,i)=>`<button class="bd-col${i?'':' on'}" data-bc="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join('')}
    <button class="bd-btn" data-er>Eraser</button><input type="range" min="2" max="30" value="6" aria-label="Brush size">
    <span class="bd-sp"></span><small></small><button class="bd-btn" data-un>Undo</button><button class="bd-btn" data-cl>Clear</button><button class="bd-btn" data-sv>Save</button><button class="bd-btn" data-x>Close</button></div>
    <div class="bd-wrap"><canvas width="${W}" height="${H}"></canvas></div>`;
  const cv=$('canvas',host),g=cv.getContext('2d'),size=$('input',host),note=$('small',host);
  let ch=opt.ch(),B,color=COLS[0],erasing=false,cur=null,sent=0,sendT=0,saveT=0,open=false;
  const key=c=>'chatBoard:'+c,boards={};
  const load=c=>{if(boards[c])return boards[c];let j={};try{j=JSON.parse(localStorage.getItem(key(c))||'{}')}catch{}return boards[c]={s:new Map((j.s||[]).map(x=>[x.i,x])),gone:new Set(j.gone||[]),cleared:j.cleared||0}};
  const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{for(const c in boards){const x=boards[c];try{localStorage.setItem(key(c),JSON.stringify({s:[...x.s.values()].slice(-800),gone:[...x.gone].slice(-300),cleared:x.cleared}))}catch{}}},700)};
  const line=(s,from)=>{const p=s.p;g.strokeStyle=g.fillStyle=s.c;g.lineWidth=s.w;g.lineCap=g.lineJoin='round';
    if(p.length===2){g.beginPath();g.arc(p[0],p[1],s.w/2,0,7);g.fill();return}
    const a=Math.max(0,from-2);g.beginPath();g.moveTo(p[a],p[a+1]);for(let i=a+2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
  const redraw=()=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);for(const s of [...B.s.values()].sort((a,b)=>a.t-b.t))line(s,0)};
  const use=c=>{ch=c;B=load(c);redraw()};
  const wipe=(x,t)=>{x.cleared=Math.max(x.cleared,t);for(const [i,s] of x.s)if(s.t<=x.cleared)x.s.delete(i)};
  /* add a whole stroke, or the next piece of one */
  function add(c,d){
    const x=load(c);if(x.gone.has(d.i)||d.t<=x.cleared)return;
    let s=x.s.get(d.i);const o=d.o||0;
    if(!s){s={i:d.i,t:d.t,c:d.c,w:d.w,p:d.p.slice()};x.s.set(d.i,s);if(c===ch)line(s,0)}
    else{const have=s.p.length;if(o+d.p.length<=have)return;s.p.push(...d.p.slice(Math.max(0,have-o)));if(c===ch)line(s,have)}
    save();
  }
  /* everything on a board, in pieces small enough to send */
  function sendState(c){
    const x=load(c);let part=[],n=0;
    const out=()=>{opt.send('state',{ch:c,s:part,gone:[...x.gone].slice(-300),cleared:x.cleared});part=[];n=0};
    for(const s of x.s.values()){part.push(s);n+=s.p.length;if(n>5000)out()}
    if(part.length||x.gone.size||x.cleared)out();
  }
  const flush=()=>{clearTimeout(sendT);sendT=0;if(!cur||cur.p.length<=sent)return;opt.send('draw',{ch:cur.ch,i:cur.i,t:cur.t,c:cur.c,w:cur.w,o:sent,p:cur.p.slice(sent)});sent=cur.p.length};
  const pos=e=>{const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)*W/r.width),Math.round((e.clientY-r.top)*H/r.height)]};
  const start=pt=>{const t=Math.max(Date.now(),B.cleared+1);cur={ch,i:opt.me()+'-'+t.toString(36)+Math.random().toString(36).slice(2,5),t,c:erasing?'#ffffff':color,w:erasing?+size.value*5:+size.value,p:[...pt]};sent=0;B.s.set(cur.i,cur);(B.mine=B.mine||[]).push(cur.i);line(cur,0)};
  const end=()=>{if(!cur)return;flush();cur=null;save()};
  cv.onpointerdown=e=>{if(e.button)return;e.preventDefault();cv.setPointerCapture(e.pointerId);start(pos(e));if(!sendT)sendT=setTimeout(flush,90)};
  cv.onpointermove=e=>{if(!cur)return;const pt=pos(e),p=cur.p,n=p.length;if(Math.hypot(pt[0]-p[n-2],pt[1]-p[n-1])<3)return;p.push(...pt);line(cur,n);
    if(p.length>=1200){const last=p.slice(-2);end();start(last)}
    if(cur&&!sendT)sendT=setTimeout(flush,90)};
  cv.onpointerup=cv.onpointercancel=end;
  host.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t)return;
    if(t.dataset.bc){color=t.dataset.bc;erasing=false}
    else if('er' in t.dataset)erasing=true;
    else if('un' in t.dataset){const i=(B.mine||[]).pop();if(i){B.gone.add(i);B.s.delete(i);redraw();save();opt.send('undo',{ch,i})}return}
    else if('cl' in t.dataset){sure('Clear the whiteboard for everyone?','Clear').then(ok=>{if(!ok)return;const at=Math.max(Date.now(),...[...B.s.values()].map(s=>s.t));wipe(B,at);redraw();save();opt.send('clear',{ch,at})});return}
    else if('sv' in t.dataset){cv.toBlob(bl=>handleDownload(bl,'whiteboard-'+ch+'.png'));return}
    else if('x' in t.dataset)return opt.close();
    $$('.bd-col',host).forEach(x=>x.classList.toggle('on',!erasing&&x.dataset.bc===color));$('[data-er]',host).classList.toggle('on',erasing);
  });
  use(ch);
  return{
    get open(){return open},
    show(v){open=v;host.classList.toggle('hidden',!v);if(v&&ch!==opt.ch()){end();use(opt.ch())}},
    channel(c){if(c!==ch){end();use(c)}if(open)opt.send('hi',{ch:c})},
    status(t){note.textContent=t},
    joined(){opt.send('hi',{ch});sendState(ch)},
    recv(ev,d){
      if(!d||!/^[\w-]+$/.test(d.ch||''))return;
      if(ev==='draw')add(d.ch,d);
      else if(ev==='hi')setTimeout(()=>sendState(d.ch),100+Math.random()*400);
      else{const x=load(d.ch);
        if(ev==='undo'){x.gone.add(d.i);x.s.delete(d.i)}
        else if(ev==='clear')wipe(x,d.at);
        else if(ev==='state'){for(const i of d.gone||[]){x.gone.add(i);x.s.delete(i)}wipe(x,d.cleared||0);for(const s of d.s||[])add(d.ch,s)}
        else return;
        if(d.ch===ch)redraw();save();
      }
    }
  };
}

function appChat(b,w,o){
  b.style.containerType='inline-size';
  let prof=chatProfile();
  const st={ws:null,state:'off',you:null,channels:[{id:'general',name:'general',topic:'Talk about anything'},{id:'games',name:'games',topic:'Games, scores and invites'},{id:'help',name:'help',topic:'Questions about ChromisOS'},{id:'media',name:'media',topic:'Pictures, clips and files'}],
    msgs:{},more:{},online:[],typing:{},unread:{},cur:(o&&o.ch)||localStorage.getItem('chatChannel')||'general',retry:0,persist:false,maxFile:5*1048576,fileDays:7,since:localStorage.getItem('chatCache2')?+(localStorage.getItem('chatSince')||0):0,pres:{},
    pend:[],reply:null,editing:null,showMembers:localStorage.getItem('chatMembers')!=='0',filter:'',loadingMore:false,lastNotif:{},closed:false,timer:0};
  const CH_N={general:1,games:2,help:3,media:4},CH_ID=['','general','games','help','media'];
  let people={};try{people=JSON.parse(localStorage.getItem('chatPeople')||'{}')}catch{}
  /* saved chats: the newest 150 messages of each channel stay on this device */
  try{const c=JSON.parse(localStorage.getItem('chatCache2')||'{}');for(const k in c)st.msgs[k]=c[k]}catch{}
  let cacheT;const cacheSave=()=>{clearTimeout(cacheT);cacheT=setTimeout(()=>{const c={};for(const k in st.msgs)c[k]=st.msgs[k].slice(-150);try{localStorage.setItem('chatCache2',JSON.stringify(c))}catch{try{for(const k in c)c[k]=c[k].slice(-50);localStorage.setItem('chatCache2',JSON.stringify(c))}catch{}}},800)};

  b.innerHTML=`<div class="chat">
    <aside class="ch-side"><div class="ch-srv"><span class="ch-srvic">${icon('chat',28)}</span><b>ChromisOS</b><span class="ch-conn" title="Connection"></span></div>
      <div class="ch-chans"></div>
      <div class="ch-me"><span class="ch-av ch-meav"></span><div class="ch-mename"><b></b><small></small></div><button class="ch-ib" data-cset title="Chat settings" aria-label="Chat settings">${ci('gear',18)}</button></div></aside>
    <main class="ch-main"><header class="ch-head"><span class="ch-hhash">${ci('hash',22)}</span><b class="ch-hname"></b><span class="ch-htopic"></span>
      <label class="ch-find">${ci('search',16)}<input placeholder="Search" spellcheck="false" aria-label="Search this channel"></label>
      <button class="ch-ib" data-board title="Whiteboard" aria-label="Whiteboard">${ci('board',20)}</button>
      <button class="ch-ib" data-members title="Show member list" aria-label="Show member list">${ci('users',20)}</button></header>
      <div class="ch-banner hidden"></div>
      <div class="ch-body"><div class="ch-list" tabindex="0" aria-live="polite"></div><button class="ch-jump hidden">New messages ↓</button><div class="ch-board hidden"></div></div>
      <div class="ch-typing"></div>
      <div class="ch-compose"><div class="ch-ctx hidden"></div><div class="ch-pend hidden"></div>
        <div class="ch-box"><button class="ch-ib ch-add" data-attach title="Attach a file" aria-label="Attach a file">${ci('plus',20)}</button>
          <textarea rows="1" placeholder="Message #general" spellcheck="true" aria-label="Message"></textarea>
          <button class="ch-ib" data-emoji title="Emoji" aria-label="Emoji">${ci('smile',20)}</button>
          <button class="ch-ib ch-send" data-send title="Send (Enter)" aria-label="Send">${ci('send',19)}</button></div>
        <input type="file" multiple hidden></div>
      <div class="ch-drop hidden"><div>${ci('upload',40)}<b>Drop to upload</b><small>Up to 5 MB per file</small></div></div></main>
    <aside class="ch-members"></aside>
    <div class="ch-welcome hidden"></div><div class="ch-pop hidden"></div><div class="ch-lb hidden"></div></div>`;
  const R=$('.chat',b),list=$('.ch-list',b),ta=$('.ch-compose textarea',b),fileIn=$('.ch-compose input[type=file]',b),pop=$('.ch-pop',b);
  R.classList.toggle('nomem',!st.showMembers);

  /* ---------- helpers ---------- */
  const fileUrl=f=>chatFileUrl(f.id);
  const isMine=m=>st.you&&m.uid===st.you.uid;
  const tm=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const dayKey=t=>new Date(t).toDateString();
  const dayName=t=>{const d=new Date(t),n=new Date(),y=new Date(n-86400000);return d.toDateString()===n.toDateString()?'Today':d.toDateString()===y.toDateString()?'Yesterday':d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})};
  const stamp=t=>{const d=dayName(t);return(d==='Today'||d==='Yesterday'?d+' at ':new Date(t).toLocaleDateString()+' ')+tm(t)};
  const initials=n=>(String(n||'?').trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2)||'?').toUpperCase();
  const av=(name,color,s=40)=>`<span class="ch-av" style="--c:${esc(color||'#6c7bff')};width:${s}px;height:${s}px;font-size:${Math.round(s*.4)}px">${esc(initials(name))}</span>`;
  const chan=id=>st.channels.find(c=>c.id===id)||{id,name:id,topic:''};
  const mentionRe=()=>st.you?new RegExp('@'+st.you.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i'):null;
  function fmt(text){
    const parts=String(text||'').split('```');
    return parts.map((p,i)=>{
      if(i%2)return `<pre class="ch-code">${esc(p.replace(/^\w*\n/,''))}</pre>`;
      let h=esc(p);
      h=h.replace(/`([^`\n]+)`/g,'<code>$1</code>');
      h=h.replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/~~([^~\n]+)~~/g,'<s>$1</s>').replace(/__([^_\n]+)__/g,'<u>$1</u>');
      h=h.replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g,u=>`<a class="ch-link" data-link="${u}" href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
      h=h.replace(/(^|\s)@([\w.\-]{2,24})/g,(m,s,n)=>`${s}<span class="ch-at${st.you&&n.toLowerCase()===st.you.name.toLowerCase().replace(/\s+/g,'')?' me':''}">@${n}</span>`);
      return h.replace(/\n/g,'<br>');
    }).join('');
  }
  const kindOf=f=>/^image\//.test(f.type)?'img':/^video\//.test(f.type)?'vid':/^audio\//.test(f.type)?'aud':'file';
  function filesHtml(m){
    if(!m.files||!m.files.length)return '';
    return `<div class="ch-files">${m.files.map(f=>{
      if(f.expired)return `<div class="ch-fcard dead">${ci('file',22)}<div><b>${esc(f.name||'File')}</b><small>This file expired</small></div></div>`;
      const k=kindOf(f),u=esc(fileUrl(f));
      if(k==='img')return `<button class="ch-img" data-view="${esc(f.id)}"><img src="${u}" alt="${esc(f.name)}" loading="lazy"></button>`;
      if(k==='vid')return `<video class="ch-vid" src="${u}" controls preload="metadata"></video>`;
      if(k==='aud')return `<div class="ch-fcard"><div class="ch-fcol"><b>${esc(f.name)}</b><audio src="${u}" controls preload="none"></audio></div></div>`;
      return `<div class="ch-fcard">${ci('file',26)}<div><b>${esc(f.name)}</b><small>${fmtSize(f.size||0)}</small></div><button class="ch-ib" data-dl="${esc(f.id)}" title="Download" aria-label="Download">${ci('down',18)}</button></div>`;
    }).join('')}</div>`;
  }
  function reactHtml(m){
    const r=m.react||{},ks=Object.keys(r);if(!ks.length)return '';
    return `<div class="ch-reacts">${ks.map(e=>`<button class="ch-react${st.you&&r[e].includes(st.you.uid)?' on':''}" data-react="${esc(e)}" title="${esc(r[e].map(u=>nameOf(u)).join(', '))}">${esc(e)}<span>${r[e].length}</span></button>`).join('')}<button class="ch-react add" data-reactpick title="Add reaction">${ci('smile',16)}</button></div>`;
  }
  let who=null;
  const whoMap=()=>{if(who)return who;who=new Map();for(const u of st.online)if(!who.has(u.uid))who.set(u.uid,u);for(const k in st.msgs)for(const m of st.msgs[k])if(!who.has(m.uid))who.set(m.uid,m);queueMicrotask(()=>who=null);return who};
  const nameOf=uid=>(whoMap().get(uid)||{}).name||'someone';
  function toolsHtml(m){
    const tools=`<div class="ch-tools">${CHAT_EMOJI.slice(0,3).map(e=>`<button data-qr="${e}" title="React ${e}">${e}</button>`).join('')}<button data-reactpick title="Add reaction">${ci('smile',17)}</button><button data-reply title="Reply">${ci('reply',17)}</button>${isMine(m)?`<button data-edit title="Edit">${ci('edit',16)}</button>`:''}${isMine(m)||(st.you&&st.you.admin)?`<button data-del title="Delete" class="dng">${ci('trash',16)}</button>`:''}<button data-mmore title="More">${ci('more',17)}</button></div>`;
    return tools;
  }
  function msgHtml(m,prev){
    if(m.deleted)return `<div class="ch-m del" data-id="${esc(m.id)}"><span class="ch-gt">${tm(m.at)}</span><div class="ch-bd"><div class="ch-tx"><i>${m.by==='admin'?'Message removed by an admin':'Message deleted'}</i></div></div></div>`;
    const grouped=prev&&!prev.deleted&&prev.uid===m.uid&&m.at-prev.at<5*60000&&dayKey(prev.at)===dayKey(m.at)&&!m.reply;
    const re=mentionRe(),men=!isMine(m)&&re&&re.test(m.text||'');
    const rp=m.reply?`<div class="ch-rp" data-jump="${esc(m.reply.id)}"><span class="ch-rpl"></span>${av(m.reply.name,colorOf(m.reply.uid),16)}<b style="color:${esc(colorOf(m.reply.uid))}">${esc(m.reply.name)}</b><span>${esc(m.reply.text||'')}</span></div>`:'';
    const body=`<div class="ch-tx">${fmt(m.text)}${m.edited?'<small class="ch-ed" title="'+esc(stamp(m.edited))+'">(edited)</small>':''}</div>${filesHtml(m)}${reactHtml(m)}`;
    if(grouped)return `<div class="ch-m g${men?' men':''}${m._pending?' pend':''}" data-id="${esc(m.id)}"><span class="ch-gt" title="${esc(stamp(m.at))}">${tm(m.at)}</span><div class="ch-bd">${body}</div></div>`;
    return `<div class="ch-m${men?' men':''}${m._pending?' pend':''}" data-id="${esc(m.id)}">${rp}<div class="ch-row">${av(m.name,m.color)}<div class="ch-bd"><div class="ch-hd"><b class="ch-nm" style="color:${esc(m.color)}" data-user="${esc(m.uid)}">${esc(m.name)}</b>${adminOf(m.uid)?'<span class="ch-badge">ADMIN</span>':''}<time title="${esc(new Date(m.at).toLocaleString())}">${esc(stamp(m.at))}</time></div>${body}</div></div></div>`;
  }
  const colorOf=uid=>(whoMap().get(uid)||{}).color||'#6c7bff';
  const adminOf=uid=>st.online.some(x=>x.uid===uid&&x.admin);

  /* ---------- drawing ---------- */
  const atBottom=()=>list.scrollHeight-list.scrollTop-list.clientHeight<80;
  let pinned=true;
  /* images and videos load after the list is drawn: keep the newest message in view while pinned */
  list.addEventListener('load',e=>{if(pinned&&/^(IMG|VIDEO)$/.test(e.target.tagName))list.scrollTop=list.scrollHeight},true);
  list.addEventListener('loadedmetadata',e=>{if(pinned)list.scrollTop=list.scrollHeight},true);
  /* banners, the composer growing and window resizes change the list's height: stay at the bottom while pinned */
  if(window.ResizeObserver)new ResizeObserver(()=>{if(pinned)list.scrollTop=list.scrollHeight}).observe(list);
  const PAGE=60;
  let limit=PAGE,hiddenN=0;
  const tpl=document.createElement('template');
  function patchList(parts){
    const old=new Map();for(const n of list.children)old.set(n._k,n);
    let ref=list.firstChild;
    for(const [k,h] of parts){
      let n=old.get(k);
      if(!n||n._h!==h){
        tpl.innerHTML=h;const f=tpl.content.firstChild;f._k=k;f._h=h;
        if(n){if(ref===n)ref=n.nextSibling;n.remove()}
        n=f;
      }
      if(n===ref)ref=n.nextSibling;else list.insertBefore(n,ref);
    }
    while(ref){const next=ref.nextSibling;ref.remove();ref=next}
  }
  function drawList(stick){
    const same=list._ch===st.cur,keepBottom=stick||atBottom();
    /* remember the first message in view, so reading older ones doesn't jump */
    let anchor=null,off=0,firstId=null;
    if(same&&!keepBottom){const top=list.scrollTop;for(const n of list.children){if(!n._k||n._k[0]!=='m')continue;if(firstId===null)firstId=n._k.slice(2);if(n.offsetTop+n.offsetHeight>top){anchor=n._k;off=n.offsetTop-top;break}}}
    let L=st.msgs[st.cur]||[];
    const q=st.filter.trim().toLowerCase();
    if(q)L=L.filter(m=>!m.deleted&&((m.text||'').toLowerCase().includes(q)||(m.name||'').toLowerCase().includes(q)||(m.files||[]).some(f=>(f.name||'').toLowerCase().includes(q))));
    const total=L.length;
    let start=Math.max(0,total-(q?100:limit));
    if(firstId!==null&&!q){const i=L.findIndex(m=>m.id===firstId);if(i>=0&&i<start)start=i}
    hiddenN=q?0:start;L=L.slice(start);
    const c=chan(st.cur),parts=[];
    if(!q){
      if(hiddenN||st.more[st.cur])parts.push(['older',`<div class="ch-older">${st.loadingMore?'Loading older messages…':'<button data-older>Show older messages</button>'}</div>`]);
      else parts.push(['start',`<div class="ch-start"><span class="ch-bighash">${ci('hash',40)}</span><h2>Welcome to #${esc(c.name)}!</h2><p>This is the start of the #${esc(c.name)} channel. ${esc(c.topic||'')}</p></div>`]);
    }else parts.push(['sres',`<div class="ch-sres">${total} result${total===1?'':'s'} for “${esc(st.filter)}”${total>100?' (newest 100 shown)':''}</div>`]);
    let prev=null;
    for(const m of L){
      if(!prev||dayKey(prev.at)!==dayKey(m.at))parts.push(['d:'+dayKey(m.at),`<div class="ch-day"><span>${esc(dayName(m.at))}</span></div>`]),prev=null;
      parts.push(['m:'+m.id,msgHtml(m,q?null:prev)]);prev=m;
    }
    patchList(parts);list._ch=st.cur;
    if(keepBottom)list.scrollTop=list.scrollHeight;
    else if(anchor){const n=[...list.children].find(x=>x._k===anchor);if(n)list.scrollTop=n.offsetTop-off}
    pinned=keepBottom;
    if(keepBottom)$('.ch-jump',b).classList.add('hidden');
  }
  function older(){
    if(hiddenN){limit+=PAGE;drawList(false);return}
    if(!st.more[st.cur]||st.loadingMore||st.state!=='on')return;
    const first=(st.msgs[st.cur]||[]).find(m=>!m._pending);if(!first)return;
    st.loadingMore=true;drawList(false);sendWs({t:'more',ch:st.cur,before:first.id});
  }
  function drawChans(){
    $('.ch-chans',b).innerHTML=`<div class="ch-cat">Text channels</div>`+st.channels.map(c=>{const n=st.unread[c.id]||0;return `<button class="ch-chan${c.id===st.cur?' on':''}${n?' unread':''}" data-chan="${esc(c.id)}">${ci('hash',18)}<span>${esc(c.name)}</span>${n?`<i>${n>99?'99+':n}</i>`:''}</button>`}).join('');
    const tot=Object.values(st.unread).reduce((a,x)=>a+x,0);w.setTitle(tot?`Chat (${tot})`:'Chat');
  }
  function drawHead(){
    const c=chan(st.cur);$('.ch-hname',b).textContent=c.name;$('.ch-htopic',b).textContent=c.topic||'';ta.placeholder='Message #'+c.name;
  }
  function drawMe(){
    const p=st.you||prof;if(!p)return;$('.ch-meav',b).outerHTML=`<span class="ch-av ch-meav" style="--c:${esc(p.color||'#6c7bff')}">${esc(initials(p.name))}</span>`;
    $('.ch-mename b',b).textContent=p.name||'';$('.ch-mename small',b).textContent=st.state==='on'?(st.you&&st.you.admin?'Admin · Online':'Online'):st.state==='connecting'?'Connecting…':'Offline';
  }
  function drawMembers(){
    const on=[...st.online].sort((a,b2)=>(b2.admin?1:0)-(a.admin?1:0)||a.name.localeCompare(b2.name));
    $('.ch-members',b).innerHTML=`<div class="ch-cat">Online — ${on.length}</div>`+on.map(u=>`<div class="ch-mem" data-user="${esc(u.uid)}">${av(u.name,u.color,32)}<span class="ch-dot"></span><b style="color:${esc(u.color)}">${esc(u.name)}</b>${u.admin?'<span class="ch-badge">ADMIN</span>':''}${st.you&&u.uid===st.you.uid?'<small>you</small>':''}</div>`).join('');
  }
  function drawConn(){
    const s=st.state,bn=$('.ch-banner',b),dot=$('.ch-conn',b);dot.className='ch-conn '+s;dot.title=s==='on'?'Connected':s==='connecting'?'Connecting…':'Offline';
    if(s==='on')bn.classList.add('hidden');
    else{bn.classList.remove('hidden');bn.innerHTML=s==='connecting'?'<span class="ch-spin"></span>Connecting to chat…':SB_URL.startsWith('https:')?`Can’t reach chat — showing saved messages. <button data-retry>Retry now</button>`:'Chat isn’t set up yet.'}
    drawMe();
  }
  function drawTyping(){
    const t=st.typing[st.cur]||{},now=Date.now(),names=Object.values(t).filter(x=>now-x.at<5000).map(x=>x.name);
    $('.ch-typing',b).innerHTML=names.length?`<span class="ch-dots"><i></i><i></i><i></i></span><b>${esc(names.slice(0,3).join(', '))}</b> ${names.length>3?'and others are':names.length>1?'are':'is'} typing…`:'';
  }
  function drawCtx(){
    const c=$('.ch-ctx',b);
    if(st.editing){c.classList.remove('hidden');c.innerHTML=`${ci('edit',16)}<span>Editing message</span><small>Esc to cancel · Enter to save</small><button class="ch-ib" data-ctxx aria-label="Cancel">${ci('x',16)}</button>`}
    else if(st.reply){c.classList.remove('hidden');c.innerHTML=`${ci('reply',16)}<span>Replying to <b style="color:${esc(st.reply.color)}">${esc(st.reply.name)}</b></span><button class="ch-ib" data-ctxx aria-label="Cancel reply">${ci('x',16)}</button>`}
    else c.classList.add('hidden');
  }
  function drawPend(){
    const p=$('.ch-pend',b);p.classList.toggle('hidden',!st.pend.length);
    p.innerHTML=st.pend.map((x,i)=>`<div class="ch-pf${x.err?' err':''}">${x.thumb?`<img src="${x.thumb}" alt="">`:`<span class="ch-pfi">${ci('file',26)}</span>`}<b>${esc(x.name)}</b><small>${x.err?esc(x.err):x.id?fmtSize(x.size):Math.round(x.prog*100)+'%'}</small>${!x.id&&!x.err?`<span class="ch-pbar"><i style="width:${Math.round(x.prog*100)}%"></i></span>`:''}<button class="ch-ib" data-unpend="${i}" aria-label="Remove">${ci('x',14)}</button></div>`).join('');
  }
  const drawAll=()=>{drawChans();drawHead();drawList(true);drawMembers();drawConn();drawTyping();drawCtx();drawPend()};

  /* ---------- whiteboard: its own open realtime topic, so drawing needs no database check ---------- */
  let bsend=null;
  const board=chatBoard($('.ch-board',b),{
    ch:()=>st.cur,me:()=>st.you?st.you.uid:'x',
    send:(ev,d)=>bsend&&bsend(ev,d),
    close:()=>{board.show(false);$('[data-board]',b).classList.remove('on')}
  });
  board.status('Offline: only you can see new lines');

  /* ---------- connection: Supabase realtime (one WebSocket) + RPC ---------- */
  const decode=a=>{const [id,c,n,t,x,r,rn,rx,e,d,f,k]=a,p=people[n]||['someone','#6c7bff'];
    return {id:String(id),ch:CH_ID[c]||'general',uid:String(n),name:p[0],color:p[1],text:x,at:t*1000,edited:e?e*1000:undefined,deleted:d||undefined,
      files:f?f.map(z=>({id:z.u,name:z.n,type:z.t||'',size:z.s||0})):undefined,
      react:k?Object.fromEntries(Object.entries(k).map(([q,v])=>[q,v.map(String)])):undefined,
      reply:r?{id:String(r),uid:String(rn),name:(people[rn]||['someone'])[0],text:rx||''}:undefined}};
  const savePeople=()=>{try{localStorage.setItem('chatPeople',JSON.stringify(people))}catch{}};
  const setSince=v=>{if(v>st.since){st.since=v;localStorage.setItem('chatSince',v)}};
  function repaint(){for(const k in st.msgs)for(const m of st.msgs[k]){const p=people[m.uid];if(p){m.name=p[0];m.color=p[1]}if(m.reply&&people[m.reply.uid])m.reply.name=people[m.reply.uid][0]}}
  async function needPeople(ns){ns=[...new Set(ns.filter(Boolean))].filter(n=>!people[n]);if(!ns.length)return;try{for(const [n,nm,c,a] of await sbRpc('people',{p_ns:ns}))people[n]=[nm,c,a];savePeople();repaint()}catch{}}
  function upsert(x){const L=st.msgs[x.ch]=st.msgs[x.ch]||[],i=L.findIndex(y=>y.id===x.id);if(i>=0){L[i]=x;return}let j=L.length;while(j>0&&(L[j-1]._pending||+L[j-1].id>+x.id))j--;L.splice(j,0,x)}
  const onlineList=()=>Object.values(st.pres).map(m=>m[0]).filter(Boolean).map(m=>({uid:String(m.n),name:m.name,color:m.color,admin:!!m.a}));
  const track=()=>st.push&&st.push('presence',{type:'presence',event:'track',payload:{n:+st.you.uid,name:prof.name,color:prof.color,a:st.you.admin?1:0}});
  function hangup(){bsend=null;board.status('Offline: only you can see new lines');st.gen=(st.gen||0)+1;clearInterval(st.hb);const ws=st.ws;st.ws=null;st.push=null;try{ws&&ws.close(1000)}catch{}}
  function connect(){
    if(st.closed||!prof)return;
    clearTimeout(st.timer);hangup();st.sleeping=false;
    if(!SB_URL.startsWith('https:')){st.state='off';drawConn();return}
    st.state='connecting';drawConn();
    const my=st.gen,alive=()=>my===st.gen&&!st.closed;
    (async()=>{
      let at;
      try{
        at=await sbAuth.token();
        const [n,a,banned]=await sbRpc('set_profile',{p_name:prof.name,p_color:prof.color});
        if(!alive())return;
        if(banned){st.closed=true;st.state='off';drawConn();return toast('You are banned from chat','Chat')}
        st.you={uid:String(n),name:prof.name,color:prof.color,admin:a};people[n]=[prof.name,prof.color,a];savePeople();
      }catch(e){if(alive()){st.state='off';drawConn();retry()}return}
      const ws=new WebSocket(SB_URL.replace(/^http/i,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(SB_KEY)+'&vsn=1.0.0');
      let ref=1;st.ws=ws;st.pres={};
      const push=(event,payload,topic='realtime:chat')=>{if(ws.readyState!==1)return false;const o={topic,event,payload,ref:String(++ref)};if(topic!=='phoenix')o.join_ref='1';ws.send(JSON.stringify(o));return true};
      ws.onopen=()=>{
        ws.send(JSON.stringify({topic:'realtime:chat',event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:st.you.uid},private:true},access_token:at},ref:'1',join_ref:'1'}));
        ws.send(JSON.stringify({topic:'realtime:chromis-board',event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},ref:'b',join_ref:'b'}));
        st.hb=setInterval(async()=>{push('heartbeat',{},'phoenix');try{const t=await sbAuth.token();if(t!==at){at=t;push('access_token',{access_token:t})}}catch{}},25000);
      };
      ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}const p=m.payload||{};
        if(m.topic==='realtime:chromis-board'){
          if(m.event==='phx_reply'&&m.ref==='b'){
            if(p.status!=='ok')return board.status('Sharing is unavailable: the server refused the board');
            bsend=(ev,d)=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:'realtime:chromis-board',event:'broadcast',payload:{type:'broadcast',event:ev,payload:d},ref:String(++ref),join_ref:'b'}))};
            board.status('Live');board.joined();
          }else if(m.event==='broadcast'){board.recv(p.event,p.payload);if(p.event==='draw'&&!board.open&&p.payload&&p.payload.ch===st.cur)$('[data-board]',b).classList.add('new')}
          return;
        }
        if(m.event==='phx_reply'&&m.ref==='1'){if(p.status==='ok'){st.push=push;ready()}else ws.close()}
        else if(m.event==='broadcast')live(p.event,p.payload||{});
        else if(m.event==='presence_state'){st.pres={};for(const k in p)st.pres[k]=p[k].metas||[];handle({t:'online',users:onlineList()})}
        else if(m.event==='presence_diff'){for(const k in p.leaves||{})delete st.pres[k];for(const k in p.joins||{})st.pres[k]=p.joins[k].metas||[];handle({t:'online',users:onlineList()})}
        else if(m.event==='phx_error'||m.event==='phx_close'||(m.event==='system'&&p.status==='error'))ws.close();
      };
      ws.onclose=()=>{if(st.ws!==ws)return;bsend=null;board.status('Offline: only you can see new lines');clearInterval(st.hb);st.ws=null;st.push=null;st.state='off';drawConn();if(!st.sleeping)retry()};
      ws.onerror=()=>{};
      async function ready(){
        st.retry=0;track();
        try{
          const s=await sbRpc('sync',{p_since:st.since});if(!alive())return;
          if(s.m.length>=300)for(const k in st.msgs)st.msgs[k]=st.msgs[k].filter(x=>x._pending);
          await needPeople(s.m.flatMap(a=>[a[2],a[6]]));
          for(const a of s.m)upsert(decode(a));
          setSince(s.n-5);
        }catch{}
        for(const c of st.channels)if(st.more[c.id]===undefined)st.more[c.id]=(st.msgs[c.id]||[]).filter(x=>!x._pending).length>=50;
        st.state='on';old_resend();cacheSave();drawAll();
      }
    })();
  }
  async function live(ev,p){
    const d=p.d;if(!d)return;
    if(ev==='m'){
      if(!people[d[2]]||(d[6]&&!people[d[6]]))await needPeople([d[2],d[6]]);
      const x=decode(d),L=st.msgs[x.ch]||[],real=L.filter(y=>!y._pending);setSince((d[12]||0)-5);
      if(L.some(y=>y.id===x.id))handle({t:'update',msg:x});
      else if(!real.length||+x.id>+real.at(-1).id)handle({t:'msg',msg:x});
      else{upsert(x);cacheSave();if(x.ch===st.cur)drawList()}
    }
    else if(ev==='p'){const [n,nm,c,a]=d;people[n]=[nm,c,a];savePeople();repaint();if(st.you&&st.you.uid===String(n))st.you={...st.you,name:nm,color:c,admin:a};drawList();drawMe()}
    else if(ev==='y'){const [n,c]=d,u=people[n];if(u&&CH_ID[c])handle({t:'typing',ch:CH_ID[c],uid:String(n),name:u[0]})}
  }
  function retry(){if(st.closed)return;const d=Math.min(30000,1000*Math.pow(2,st.retry++))+Math.random()*500;st.timer=setTimeout(connect,d)}
  const sendWs=o=>{
    if(st.state!=='on')return false;
    const fail=e=>toast(e.message,'Chat');
    switch(o.t){
      case 'send':sbRpc('send_msg',{p_c:CH_N[o.ch]||1,p_x:o.text||'',p_r:o.reply?+o.reply:null,p_f:o.files&&o.files.length?o.files:null}).then(id=>handle({t:'ack',nonce:o.nonce,id:String(id)}),e=>{fail(e);for(const k in st.msgs){const i=st.msgs[k].findIndex(y=>y._nonce===o.nonce);if(i>=0){st.msgs[k].splice(i,1);if(k===st.cur)drawList()}}});break;
      case 'edit':sbRpc('edit_msg',{p_id:+o.id,p_x:o.text}).catch(fail);break;
      case 'del':sbRpc('del_msg',{p_id:+o.id}).catch(fail);break;
      case 'react':sbRpc('react',{p_id:+o.id,p_e:o.e}).catch(fail);break;
      case 'ban':sbRpc('ban',{p_n:+o.uid}).then(()=>toast('Banned','Chat'),fail);break;
      case 'more':sbRpc('older',{p_c:CH_N[o.ch],p_before:+o.before}).then(async L=>{await needPeople(L.flatMap(a=>[a[2],a[6]]));handle({t:'history',ch:o.ch,msgs:L.map(decode),done:L.length<50})},e=>{st.loadingMore=false;fail(e)});break;
      case 'profile':sbRpc('set_profile',{p_name:o.name,p_color:o.color}).then(track,fail);break;
      case 'typing':break; /* no typing pings: each one costs a database check */
    }
    return true;
  };
  /* hidden for 2 minutes: hang up; reconnect (and catch up) when it's visible again */
  let sleepT=0;
  const onHide=()=>{clearTimeout(sleepT);if(document.hidden){sleepT=setTimeout(()=>{if(document.hidden&&st.ws){st.sleeping=true;hangup();st.state='off';drawConn()}},120000)}else if(st.sleeping){st.sleeping=false;st.retry=0;connect()}};
  document.addEventListener('visibilitychange',onHide);
  function handle(m){
    switch(m.t){
      case 'welcome':
        st.state='on';st.retry=0;st.you=m.you;st.channels=m.channels;st.online=m.online||[];st.persist=m.persist;st.maxFile=m.maxFile||st.maxFile;st.fileDays=m.fileDays||7;
        for(const c of m.channels){const old=(st.msgs[c.id]||[]).filter(x=>x._pending);st.msgs[c.id]=(m.history[c.id]||[]).concat(old);st.more[c.id]=!!(m.more&&m.more[c.id])}
        if(!st.channels.some(c=>c.id===st.cur))st.cur=st.channels[0].id;
        old_resend();cacheSave();drawAll();break;
      case 'msg':{
        const x=m.msg,L=st.msgs[x.ch]=st.msgs[x.ch]||[];
        if(L.some(y=>y.id===x.id))break;
        const pi=L.findIndex(y=>y._pending&&y._nonce&&y._ack===x.id);if(pi>=0)L.splice(pi,1);
        L.push(x);if(L.length>1500)L.splice(0,L.length-1500);cacheSave();
        if(st.typing[x.ch])delete st.typing[x.ch][x.uid];
        const viewing=x.ch===st.cur&&active===w&&!document.hidden&&!w.min;
        if(!isMine(x)){
          if(!viewing){st.unread[x.ch]=(st.unread[x.ch]||0)+1;drawChans()}
          maybeNotify(x,viewing);
        }
        if(x.ch===st.cur){const stick=isMine(x)||atBottom();drawList(stick);if(!stick)$('.ch-jump',b).classList.remove('hidden')}
        drawTyping();break}
      case 'ack':{for(const k in st.msgs){const p=st.msgs[k].find(y=>y._nonce===m.nonce);if(p){p._ack=m.id;const real=st.msgs[k].find(y=>y.id===m.id&&!y._pending);if(real){st.msgs[k].splice(st.msgs[k].indexOf(p),1);if(k===st.cur)drawList()}}}break}
      case 'update':{const x=m.msg,L=st.msgs[x.ch]||[],i=L.findIndex(y=>y.id===x.id);if(i>=0){L[i]=x;cacheSave();if(x.ch===st.cur)drawList()}break}
      case 'react':{const L=st.msgs[m.ch]||[],x=L.find(y=>y.id===m.id);if(x){x.react=m.react;cacheSave();if(m.ch===st.cur)drawList()}break}
      case 'typing':{(st.typing[m.ch]=st.typing[m.ch]||{})[m.uid]={name:m.name,at:Date.now()};if(m.ch===st.cur)drawTyping();break}
      case 'online':st.online=m.users||[];drawMembers();break;
      case 'history':{const L=st.msgs[m.ch]||[],ids=new Set(L.map(x=>x.id));st.msgs[m.ch]=m.msgs.filter(x=>!ids.has(x.id)).concat(L);st.more[m.ch]=!m.done;st.loadingMore=false;if(m.ch===st.cur){limit+=m.msgs.length;drawList(false)}break}
      case 'you':st.you=m.you;drawMe();drawMembers();break;
      case 'error':toast(m.error,'Chat');
        if(/banned/i.test(m.error)){st.closed=true;st.state='off';drawConn()}
        break;
      case 'notice':toast(m.text,'Chat');break;
    }
  }
  const packFiles=fs=>(fs||[]).map(f=>({u:f.id,n:f.name,t:f.type,s:f.size}));
  function old_resend(){for(const k in st.msgs)for(const p of st.msgs[k])if(p._pending&&!p._ack)sendWs({t:'send',ch:p.ch,text:p.text,reply:p.reply&&p.reply.id,files:packFiles(p.files),nonce:p._nonce})}
  function maybeNotify(x,viewing){
    if(viewing||(prof&&prof.notify===false))return;
    const re=mentionRe(),men=re&&re.test(x.text||''),now=Date.now();
    if(!men&&now-(st.lastNotif[x.ch]||0)<5000)return;st.lastNotif[x.ch]=now;
    const body=(x.text||'').slice(0,140)||(x.files&&x.files.length?'📎 Sent '+(x.files.length>1?x.files.length+' files':'a file'):'');
    pushNotif({app:'chat',title:(men?'@ ':'')+x.name+' · #'+chan(x.ch).name,body,open:{app:'chat',opts:{ch:x.ch}}});
  }
  const tyT=setInterval(()=>{if(Object.keys(st.typing[st.cur]||{}).length)drawTyping()},2000);w.cleanup.push(()=>clearInterval(tyT));

  /* ---------- sending ---------- */
  const autosize=()=>{ta.style.height='auto';ta.style.height=Math.min(220,ta.scrollHeight)+'px'};
  function sendNow(){
    const text=ta.value.replace(/\s+$/,'');
    if(st.editing){const id=st.editing;st.editing=null;drawCtx();ta.value='';autosize();if(text)sendWs({t:'edit',id,text});return}
    if(st.pend.some(x=>!x.id&&!x.err))return toast('Wait for uploads to finish','Chat');
    const files=st.pend.filter(x=>x.id).map(x=>({id:x.id,name:x.name,type:x.type,size:x.size}));
    if(!text.trim()&&!files.length)return;
    if(text.length>4000)return toast('Messages can be up to 4000 characters','Chat');
    const nonce=Math.random().toString(36).slice(2);
    const p={id:'p'+nonce,_pending:1,_nonce:nonce,ch:st.cur,uid:st.you?st.you.uid:'',name:(st.you||prof).name,color:(st.you||prof).color,text,at:Date.now(),files:files.length?files:undefined,reply:st.reply?{id:st.reply.id,uid:st.reply.uid,name:st.reply.name,text:st.reply.text}:undefined};
    (st.msgs[st.cur]=st.msgs[st.cur]||[]).push(p);
    sendWs({t:'send',ch:st.cur,text,reply:st.reply&&st.reply.id,files:packFiles(files),nonce});
    st.reply=null;st.pend=[];ta.value='';autosize();drawCtx();drawPend();drawList(true);
    if(st.state!=='on')toast('You’re offline — it will send when you reconnect','Chat');
  }
  async function shrink(file){
    if(!/^image\/(png|jpeg|webp|bmp)$/.test(file.type)||file.size<200*1024)return file;
    try{const bm=await createImageBitmap(file),k=Math.min(1,1600/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');
      cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);
      const bl=await new Promise(r=>cv.toBlob(r,'image/webp',.8));
      if(bl&&bl.size<file.size)return new File([bl],(file.name||'image').replace(/\.\w+$/,'')+'.webp',{type:'image/webp'})}catch{}
    return file;
  }
  async function upload(file0){
    if(!st.you||st.state!=='on')return toast('Connect to chat first','Chat');
    const x={name:file0.name||'file',size:file0.size,type:file0.type||'',prog:0,id:null,err:null,thumb:null};
    if(/^image\//.test(file0.type)&&file0.size<8*1048576)x.thumb=URL.createObjectURL(file0);
    st.pend.push(x);drawPend();
    const file=await shrink(file0);x.name=file.name||x.name;x.size=file.size;x.type=file.type||'application/octet-stream';
    if(file.size>st.maxFile){x.err='Bigger than '+fmtSize(st.maxFile);return drawPend()}
    let at;try{at=await sbAuth.token()}catch{x.err='Not signed in';return drawPend()}
    const path=sbAuth.uid()+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+'-'+x.name.replace(/[^\w.\-]+/g,'_').slice(-60);
    const xhr=new XMLHttpRequest();x.xhr=xhr;
    xhr.open('POST',SB_URL+'/storage/v1/object/chat/'+path);
    xhr.setRequestHeader('authorization','Bearer '+at);xhr.setRequestHeader('apikey',SB_KEY);xhr.setRequestHeader('content-type',x.type);xhr.setRequestHeader('x-upsert','false');
    xhr.upload.onprogress=e=>{if(e.lengthComputable){x.prog=e.loaded/e.total;drawPend()}};
    xhr.onload=()=>{if(xhr.status===200)x.id=path;else{let r={};try{r=JSON.parse(xhr.responseText)}catch{}x.err=r.message||r.error||'Upload failed'}drawPend()};
    xhr.onerror=()=>{x.err='Upload failed';drawPend()};
    xhr.send(file);
  }
  const addFiles=fl=>{for(const f of fl)if(st.pend.length<10)upload(f);ta.focus()};
  function pickFromFiles(btn){
    const out=[];(function walk(n,p){for(const [k,c] of Object.entries(n.ch||{})){if(c.t==='d')walk(c,[...p,k]);else out.push({path:[...p,k],n:c})}})(S.fs,[]);
    if(!out.length)return toast('Your Files app is empty','Chat');
    const r=btn.getBoundingClientRect();
    showMenu(r.left,r.top-8-Math.min(out.length,12)*34,out.slice(0,40).map(f=>({l:f.path.join('/'),a:async()=>{
      const c=String(f.n.c||'');let blob;
      if(c.startsWith('data:'))blob=await (await fetch(c)).blob();else blob=new Blob([c],{type:'text/plain'});
      addFiles([new File([blob],f.path.at(-1),{type:blob.type})]);
    }})));
  }

  /* ---------- popovers ---------- */
  function emojiPop(anchor,onPick){
    const r=anchor.getBoundingClientRect(),rr=R.getBoundingClientRect();
    pop.className='ch-pop ch-emo';pop.innerHTML=CHAT_EMOJI.map(e=>`<button data-e="${e}">${e}</button>`).join('');
    pop.style.left=Math.max(8,Math.min(rr.width-296,r.right-rr.left-288))+'px';pop.style.top=Math.max(8,r.top-rr.top-210)+'px';
    pop._pick=onPick;
  }
  const closePop=()=>{pop.className='ch-pop hidden';pop._pick=null};
  function settingsPop(){
    const p=prof;pop.className='ch-pop ch-set';
    pop.innerHTML=`<h3>Chat settings</h3><label>Username<input id="chn" maxlength="24" value="${esc(p.name)}"></label>
      <div class="ch-sw">${CHAT_COLORS.map(c=>`<button data-col="${c}" style="--c:${c}" class="${c===p.color?'on':''}" aria-label="Color ${c}"></button>`).join('')}</div>
      <label class="ch-chk"><input type="checkbox" id="chnot" ${p.notify===false?'':'checked'}> Notifications for new messages</label>
      <details><summary>Advanced</summary><button class="ch-lnk" data-clearcache>Clear saved chats on this device</button><button class="ch-lnk dng" data-logout>Log out of chat</button></details>
      <div class="ch-acts"><button data-popx>Cancel</button><button class="pri" data-saveset>Save</button></div>`;
    pop.style.left='12px';pop.style.top='auto';pop.style.bottom='64px';pop._col=p.color;
  }
  function viewer(id){
    const all=(st.msgs[st.cur]||[]).flatMap(m=>m.files||[]),f=all.find(x=>x.id===id);if(!f)return;
    const lb=$('.ch-lb',b);lb.classList.remove('hidden');
    lb.innerHTML=`<div class="ch-lbbar"><b>${esc(f.name)}</b><small>${fmtSize(f.size||0)}</small><button class="ch-ib" data-dl="${esc(f.id)}" title="Save" aria-label="Save">${ci('down',20)}</button><button class="ch-ib" data-open="${esc(fileUrl(f))}" title="Open in browser" aria-label="Open in browser">${ci('upload',20)}</button><button class="ch-ib" data-lbx title="Close (Esc)" aria-label="Close">${ci('x',20)}</button></div><img src="${esc(fileUrl(f))}" alt="${esc(f.name)}">`;
    $('[data-lbx]',lb).focus();
  }
  async function download(id){
    const all=Object.values(st.msgs).flat().flatMap(m=>m.files||[]),f=all.find(x=>x.id===id);if(!f)return;
    try{const r=await fetch(fileUrl(f));if(!r.ok)throw 0;handleDownload(await r.blob(),f.name)}catch{toast('Couldn’t download '+f.name,'Chat')}
  }
  const findMsg=id=>(st.msgs[st.cur]||[]).find(m=>m.id===id);
  function startReply(m){st.editing=null;st.reply={id:m.id,uid:m.uid,name:m.name,color:m.color,text:(m.text||'').slice(0,140)||(m.files?'📎 Attachment':'')};drawCtx();ta.focus()}
  function startEdit(m){st.reply=null;st.editing=m.id;ta.value=m.text||'';autosize();drawCtx();ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}
  function delMsg(m){sure(isMine(m)?'Delete this message? This can’t be undone.':'Remove this message for everyone?','Delete').then(ok=>{if(ok)sendWs({t:'del',id:m.id})})}
  function msgMenu(m,x,y){
    const items=[{l:'Reply',a:()=>startReply(m)},{l:'Add reaction',a:()=>{const el=list.querySelector(`[data-id="${CSS.escape(m.id)}"]`);emojiPop(el||list,e=>sendWs({t:'react',id:m.id,e}))}}];
    if(m.text)items.push({l:'Copy text',a:()=>{navigator.clipboard.writeText(m.text).then(()=>toast('Copied','Chat'),()=>toast('Couldn’t copy','Chat'))}});
    if(isMine(m))items.push({sep:1},{l:'Edit message',a:()=>startEdit(m)});
    if(isMine(m)||(st.you&&st.you.admin))items.push({l:'Delete message',a:()=>delMsg(m)});
    if(st.you&&st.you.admin&&!isMine(m))items.push({sep:1},{l:'Ban '+m.name,a:()=>sure(`Ban ${m.name} from the chat?`,'Ban').then(ok=>ok&&sendWs({t:'ban',uid:m.uid}))});
    showMenu(x,y,items);
  }
  function openChannel(id){
    if(!st.channels.some(c=>c.id===id))return;
    st.cur=id;limit=PAGE;localStorage.setItem('chatChannel',id);st.unread[id]=0;st.filter='';$('.ch-find input',b).value='';
    if(!st.editing)st.reply=null;drawChans();drawHead();drawList(true);drawTyping();drawCtx();board.channel(id);ta.focus();
  }
  w.openChannel=openChannel;

  /* ---------- first run: pick a username ---------- */
  function welcome(){
    const wl=$('.ch-welcome',b);wl.classList.remove('hidden');let col=CHAT_COLORS[Math.floor(Math.random()*CHAT_COLORS.length)];
    wl.innerHTML=`<div class="ch-wcard"><span class="ch-wic">${icon('chat',64)}</span><h2>Welcome to Chat</h2><p>Talk with everyone using ChromisOS. Pick a username — you can change it later.</p>
      <div class="ch-wprev">${av('?',col,56)}</div>
      <input id="chwn" maxlength="24" placeholder="Username" spellcheck="false" autocomplete="off">
      <div class="ch-sw">${CHAT_COLORS.map(c=>`<button data-wcol="${c}" style="--c:${c}" class="${c===col?'on':''}" aria-label="Color ${c}"></button>`).join('')}</div>
      <small class="ch-werr"></small><button class="ch-wgo" disabled>Join chat</button>
      <p class="ch-wfine">Be nice. Messages, pictures and files are visible to everyone in the chat. Files can be up to 5 MB.</p></div>`;
    const inp=$('#chwn',wl),go=$('.ch-wgo',wl),prev=()=>{$('.ch-wprev',wl).innerHTML=av(inp.value||'?',col,56);go.disabled=inp.value.trim().length<2};
    inp.oninput=prev;
    wl.onclick=e=>{const c=e.target.closest('[data-wcol]');if(c){col=c.dataset.wcol;$$('[data-wcol]',wl).forEach(x=>x.classList.toggle('on',x===c));prev()}};
    const join=()=>{const n=inp.value.replace(/\s+/g,' ').trim();if(n.length<2){$('.ch-werr',wl).textContent='Use at least 2 characters';return}
      prof={token:chatToken(),name:n.slice(0,24),color:col,notify:true};chatSaveProfile(prof);wl.classList.add('hidden');drawMe();connect();ta.focus()};
    go.onclick=join;inp.onkeydown=e=>{if(e.key==='Enter')join()};setTimeout(()=>inp.focus(),50);
  }

  /* ---------- events ---------- */
  ta.addEventListener('input',()=>{autosize();if(ta.value.trim()&&!st.editing)sendWs({t:'typing',ch:st.cur})});
  ta.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendNow()}
    else if(e.key==='Escape'){if(st.editing){st.editing=null;ta.value='';autosize()}st.reply=null;drawCtx()}
    else if(e.key==='ArrowUp'&&!ta.value){const mine=(st.msgs[st.cur]||[]).filter(m=>isMine(m)&&!m.deleted&&!m._pending).at(-1);if(mine){e.preventDefault();startEdit(mine)}}
  });
  ta.addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();addFiles(fs)}});
  fileIn.addEventListener('change',()=>{addFiles([...fileIn.files]);fileIn.value=''});
  let findT=0;$('.ch-find input',b).addEventListener('input',e=>{clearTimeout(findT);findT=setTimeout(()=>{st.filter=e.target.value;drawList(true)},180)});
  list.addEventListener('scroll',()=>{pinned=atBottom();if(pinned)$('.ch-jump',b).classList.add('hidden');if(list.scrollTop<40&&!st.filter)older()},{passive:true});
  list.addEventListener('mouseover',e=>{const el=e.target.closest('.ch-m[data-id]');if(!el||el.querySelector(':scope>.ch-tools'))return;const m=findMsg(el.dataset.id);if(!m||m.deleted)return;list.querySelector('.ch-tools')?.remove();el.insertAdjacentHTML('beforeend',toolsHtml(m))});
  let dragN=0;const drop=$('.ch-drop',b),main=$('.ch-main',b);
  main.addEventListener('dragenter',e=>{if([...e.dataTransfer.types].includes('Files')){dragN++;drop.classList.remove('hidden')}});
  main.addEventListener('dragleave',()=>{if(--dragN<=0){dragN=0;drop.classList.add('hidden')}});
  main.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});
  main.addEventListener('drop',e=>{e.preventDefault();dragN=0;drop.classList.add('hidden');if(e.dataTransfer.files.length)addFiles([...e.dataTransfer.files])});
  b.addEventListener('contextmenu',e=>{const el=e.target.closest('.ch-m[data-id]');if(!el||e.target.closest('a,input,textarea'))return;const m=findMsg(el.dataset.id);if(!m||m.deleted||m._pending)return;e.preventDefault();e.stopPropagation();msgMenu(m,e.clientX,e.clientY)});
  /* narrow windows: the # in the header slides the channel list in */
  b.addEventListener('click',e=>{const c=$('.chat',b);if(!c)return;if(e.target.closest('.ch-hhash'))c.classList.toggle('sideopen');else if(e.target.closest('.ch-chan')||!e.target.closest('.ch-side'))c.classList.remove('sideopen')});
  b.addEventListener('click',e=>{
    const t=e.target;
    if(!pop.contains(t)&&!t.closest('[data-emoji],[data-reactpick],[data-cset]'))closePop();
    if(pop.contains(t)){
      const em=t.closest('[data-e]');if(em&&pop._pick){pop._pick(em.dataset.e);closePop();return}
      const col=t.closest('[data-col]');if(col){pop._col=col.dataset.col;$$('[data-col]',pop).forEach(x=>x.classList.toggle('on',x===col));return}
      if(t.closest('[data-popx]'))return closePop();
      if(t.closest('[data-clearcache]')){localStorage.removeItem('chatCache2');localStorage.removeItem('chatSince');st.since=0;toast('Saved chats cleared from this device','Chat');return}
      if(t.closest('[data-logout]')){sure('Log out of chat? You’ll pick a username again next time.','Log out').then(ok=>{if(!ok)return;['chatProfile','chatCache2','chatSince','chatAuth','chatPeople'].forEach(k=>localStorage.removeItem(k));people={};st.since=0;prof=null;st.you=null;st.closed=true;hangup();closePop();st.closed=false;st.msgs={};st.state='off';drawAll();welcome()});return}
      if(t.closest('[data-saveset]')){
        const n=$('#chn',pop).value.replace(/\s+/g,' ').trim();if(n.length<2)return toast('Use at least 2 characters','Chat');
        prof={...prof,name:n.slice(0,24),color:pop._col,notify:$('#chnot',pop).checked};chatSaveProfile(prof);
        closePop();drawMe();sendWs({t:'profile',name:prof.name,color:prof.color});
        return;
      }
      return;
    }
    if(t.closest('[data-cset]')){if(pop.classList.contains('ch-set'))return closePop();return settingsPop()}
    if(t.closest('[data-emoji]')){if(pop.classList.contains('ch-emo'))return closePop();return emojiPop(t.closest('[data-emoji]'),e2=>{const s=ta.selectionStart??ta.value.length;ta.value=ta.value.slice(0,s)+e2+ta.value.slice(ta.selectionEnd??s);ta.focus();ta.setSelectionRange(s+e2.length,s+e2.length);autosize()})}
    const ch=t.closest('[data-chan]');if(ch)return openChannel(ch.dataset.chan);
    if(t.closest('[data-members]')){st.showMembers=!st.showMembers;localStorage.setItem('chatMembers',st.showMembers?'1':'0');R.classList.toggle('nomem',!st.showMembers);return}
    if(t.closest('[data-send]'))return sendNow();
    if(t.closest('[data-board]')){const btn=t.closest('[data-board]'),v=!board.open;board.show(v);btn.classList.toggle('on',v);btn.classList.remove('new');if(v)board.channel(st.cur);return}
    if(t.closest('[data-attach]')){const btn=t.closest('[data-attach]'),r=btn.getBoundingClientRect();return showMenu(r.left,r.top-84,[{l:'Upload from computer',a:()=>fileIn.click()},{l:'Choose from Files app',a:()=>pickFromFiles(btn)}])}
    const up=t.closest('[data-unpend]');if(up){const x=st.pend.splice(+up.dataset.unpend,1)[0];if(x&&x.xhr&&!x.id)try{x.xhr.abort()}catch{}drawPend();return}
    if(t.closest('[data-ctxx]')){if(st.editing){st.editing=null;ta.value='';autosize()}st.reply=null;drawCtx();return}
    if(t.closest('[data-retry]')){st.retry=0;return connect()}
    if(t.closest('[data-older]'))return older();
    if(t.closest('.ch-jump')){list.scrollTop=list.scrollHeight;pinned=true;return}
    const lk=t.closest('[data-link]');if(lk){e.preventDefault();const u=lk.dataset.link;if(S.chrome)openApp('web',{url:u});else window.open(u,'_blank','noopener');return}
    const op=t.closest('[data-open]');if(op){const u=op.dataset.open;if(S.chrome)openApp('web',{url:u});else window.open(u,'_blank','noopener');return}
    const vw=t.closest('[data-view]');if(vw)return viewer(vw.dataset.view);
    const dl=t.closest('[data-dl]');if(dl)return download(dl.dataset.dl);
    if(t.closest('[data-lbx]')||t.classList.contains('ch-lb')){$('.ch-lb',b).classList.add('hidden');return}
    const jp=t.closest('[data-jump]');if(jp){const L2=st.msgs[st.cur]||[],ji=L2.findIndex(x=>x.id===jp.dataset.jump);if(ji>=0&&L2.length-ji>limit){limit=L2.length-ji+5;pinned=false;list.scrollTop=0;drawList(false)}const el=list.querySelector(`[data-id="${CSS.escape(jp.dataset.jump)}"]`);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1600)}else toast('That message is further back','Chat');return}
    const mel=t.closest('.ch-m[data-id]');const m=mel&&findMsg(mel.dataset.id);
    if(m&&!m.deleted&&!m._pending){
      const qr=t.closest('[data-qr]');if(qr)return sendWs({t:'react',id:m.id,e:qr.dataset.qr});
      const rc=t.closest('[data-react]');if(rc)return sendWs({t:'react',id:m.id,e:rc.dataset.react});
      if(t.closest('[data-reactpick]'))return emojiPop(t.closest('[data-reactpick]'),e2=>sendWs({t:'react',id:m.id,e:e2}));
      if(t.closest('[data-reply]'))return startReply(m);
      if(t.closest('[data-edit]'))return startEdit(m);
      if(t.closest('[data-del]'))return delMsg(m);
      if(t.closest('[data-mmore]')){const r=t.closest('[data-mmore]').getBoundingClientRect();return msgMenu(m,r.left-160,r.bottom+4)}
    }
    const usr=t.closest('[data-user]');if(usr&&st.you&&st.you.admin&&usr.dataset.user!==st.you.uid){const r=usr.getBoundingClientRect(),nm=nameOf(usr.dataset.user);showMenu(r.left,r.bottom+4,[{l:'Mention '+nm,a:()=>{ta.value+=(ta.value&&!/\s$/.test(ta.value)?' ':'')+'@'+nm.replace(/\s+/g,'')+' ';ta.focus();autosize()}},{l:'Ban '+nm,a:()=>sure(`Ban ${nm} from the chat?`,'Ban').then(ok=>ok&&sendWs({t:'ban',uid:usr.dataset.user}))}]);return}
    if(usr&&st.you&&usr.dataset.user!==st.you.uid){const nm=nameOf(usr.dataset.user);ta.value+=(ta.value&&!/\s$/.test(ta.value)?' ':'')+'@'+nm.replace(/\s+/g,'')+' ';ta.focus();autosize()}
  });
  b.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('.ch-lb',b).classList.contains('hidden'))$('.ch-lb',b).classList.add('hidden');closePop()}});
  const onVis=()=>{if(!document.hidden&&active===w&&st.unread[st.cur]){st.unread[st.cur]=0;drawChans()}};
  document.addEventListener('visibilitychange',onVis);const fv=setInterval(onVis,1500);
  w.cleanup.push(()=>{st.closed=true;clearTimeout(st.timer);clearInterval(fv);document.removeEventListener('visibilitychange',onVis);hangup();clearTimeout(sleepT);document.removeEventListener('visibilitychange',onHide);st.pend.forEach(x=>x.thumb&&URL.revokeObjectURL(x.thumb))});

  drawAll();
  if(!prof)welcome();else connect();
}

APPS.chat.render=appChat;
