/* Christmas wallpaper (default until Jan 1 2027) + Notepad replaces Notes */
const xmasOn=Date.now()<new Date(2027,0,1).getTime();

/* --- Christmas version of the default wallpaper: same shapes, festive colors --- */
let base='';
for(const sh of document.styleSheets){try{for(const r of sh.cssRules){
  if(/data-wp="?classic/.test(r.selectorText||''))base+=r.cssText.replace(/(data-wp="?)classic/g,'$1xmas')+'\n';
}}catch{}}
const dot=(x,y,s)=>`radial-gradient(${s}px ${s}px at ${x}px ${y}px,#fff 60%,transparent)`;
WP.css('xmas',base+`
[data-wp=xmas]{background:radial-gradient(ellipse at 24% 58%,#1f6b3a,#0d3b24 45%,#041a12);animation:none}
[data-wp=xmas]:before{background:linear-gradient(205deg,#5c0a12,#a8101f 45%,#d11a2a)}
[data-wp=xmas]:after{background:linear-gradient(160deg,#f2c14e,#c9971c 45%,#7a5b0c)}
.xmas-snow{display:none;position:absolute;inset:0;z-index:1;pointer-events:none;background:${dot(20,30,3)},${dot(90,120,2)},${dot(150,60,2)},${dot(60,170,3)};background-size:190px 210px,160px 170px,230px 190px,210px 240px;animation:xmasfall 14s linear infinite}
[data-wp=xmas] .xmas-snow{display:block}
@keyframes xmasfall{to{background-position:0 210px,0 340px,0 380px,0 480px}}
.rm .xmas-snow{animation:none}
/* festive logo colors: red, gold, pine green, ice blue center */
html[data-wpk=xmas] .wallpaper-logo{--lg1:#c1121f;--lg2:#f2c14e;--lg3:#146b3a;--lg4:#8fd3f4;--lg5:#fff;--lgt:#fff}
html[data-wpk=xmas] .wallpaper-logo svg{filter:drop-shadow(0 0 10px #fffa)}`);
if(!$('.xmas-snow')){const snow=document.createElement('div');snow.className='xmas-snow';$('.wallpaper').appendChild(snow)}
WALLPAPERS.xmas='Christmas';
if(xmasOn&&S.wp==='classic'&&!S.xmasDone){S.wp='xmas';S.xmasDone=1;S.xmasAuto=1;save()}
if(!xmasOn&&S.wp==='xmas'&&S.xmasAuto){S.wp='classic';S.xmasAuto=0;save()}
try{applySettings()}catch(e){console.warn(e)}

/* --- Notepad --- */
const files=()=>S.fsIdb?loadFsIdb():Promise.resolve();
const changed=()=>{save();dispatchEvent(new Event('chromis-fs'))};

/* Open / Save As window */
function picker(saving,name){return new Promise(res=>{
  let dir=node(['Documents'])?['Documents']:[];
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="dialog"><h3>${saving?'Save as':'Open'}</h3><p data-p style="font-size:12px"></p><div data-l style="max-height:220px;overflow:auto"></div>${saving?'<input data-n spellcheck="false">':''}<div class="row"><button class="btn" data-c>Cancel</button>${saving?'<button class="btn fill" data-o>Save</button>':''}</div></div>`;
  document.body.appendChild(m);
  const done=v=>{m.remove();res(v)},inp=$('[data-n]',m),list=$('[data-l]',m);
  const draw=()=>{
    const d=node(dir);$('[data-p]',m).textContent=pstr(dir);
    const keys=Object.keys(d.ch).filter(k=>d.ch[k].t==='d'||(!d.ch[k].bin&&!String(d.ch[k].c).startsWith('data:'))).sort((a,b)=>(d.ch[a].t!=='d')-(d.ch[b].t!=='d')||a.localeCompare(b));
    list.innerHTML='';
    const row=(label,go)=>{const x=document.createElement('button');x.className='btn';x.style.cssText='display:block;width:100%;text-align:left;margin:2px 0';x.textContent=label;x.onclick=go;list.appendChild(x)};
    if(dir.length)row('⬆ Up',()=>{dir.pop();draw()});
    keys.forEach(k=>row((d.ch[k].t==='d'?'📁 ':'📄 ')+k,()=>{if(d.ch[k].t==='d'){dir.push(k);draw()}else if(saving)inp.value=k;else done([...dir,k])}));
  };
  const ok=async()=>{
    let n=inp.value.trim();if(!n)return;
    if(n.includes('/'))return toast('A file name can’t contain /','Notepad');
    if(!/\.[^.]+$/.test(n))n+='.txt';
    const old=node(dir).ch[n];
    if(old&&old.t==='d')return toast('A folder has that name','Notepad');
    if(old&&!confirm('Replace '+n+'?'))return;
    done([...dir,n]);
  };
  $('[data-c]',m).onclick=()=>done(null);
  if(saving){inp.value=name;$('[data-o]',m).onclick=ok;inp.onkeydown=e=>{if(e.key==='Enter')ok()}}
  m.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();done(null)}};
  draw();if(saving){inp.focus();inp.select()}
})}

function notepad(b,w,o){
  b.innerHTML=`<div class="editor"><div class="bar" style="flex-wrap:wrap">${['New','Open','Save','Save as','Import','Download','Find','Replace all','Wrap','A−','A+'].map(t=>`<button class="ibtn" data-x="${t}">${t}</button>`).join('')}<span class="sp"></span><span data-st></span></div><textarea spellcheck="false" aria-label="Notepad" placeholder="Start typing…"></textarea></div>`;
  const ta=$('textarea',b),st=$('[data-st]',b);
  let path=null,saved='',size=14,wrap=true,term='';
  const name=()=>path?path.at(-1):'Untitled.txt';
  const dirty=()=>ta.value!==saved;
  const upd=()=>{const t=ta.value.trim();st.textContent=(t?t.split(/\s+/).length:0)+' words · '+ta.value.length+' chars';w.setTitle((dirty()?'● ':'')+name()+' – Notepad')};
  const load=(p,text)=>{path=p;ta.value=saved=text;upd();ta.focus()};
  const sure=()=>!dirty()||confirm('Discard unsaved changes?');
  async function write(as){
    await files();
    const p=!as&&path&&node(path)?path:await picker(true,name());
    if(!p)return;
    const d=node(p.slice(0,-1));if(!d)return toast('That folder no longer exists','Notepad');
    d.ch[p.at(-1)]={t:'f',c:ta.value,m:Date.now()};
    path=p;saved=ta.value;changed();touchRecent(p,'edited');upd();toast('Saved '+p.at(-1),'Notepad');
  }
  const acts={
    'New':()=>{if(sure())load(null,'')},
    'Open':async()=>{if(!sure())return;await files();const p=await picker(false);if(p)load(p,String(node(p).c))},
    'Save':()=>write(false),
    'Save as':()=>write(true),
    'Import':()=>{if(!sure())return;const i=document.createElement('input');i.type='file';i.onchange=async()=>{const f=i.files[0];if(f){load(null,await f.text());saved='';upd()}};i.click()},
    'Download':()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ta.value],{type:'text/plain'}));a.download=name();document.body.appendChild(a);a.click();a.remove()},
    'Find':async()=>{const q=await ask('Find',term,'Find');if(!q)return;term=q;const low=ta.value.toLowerCase();let i=low.indexOf(q.toLowerCase(),ta.selectionEnd);if(i<0)i=low.indexOf(q.toLowerCase());if(i<0)return toast('Not found','Notepad');ta.focus();ta.setSelectionRange(i,i+q.length)},
    'Replace all':async()=>{const q=await ask('Replace what?',term,'Next');if(!q)return;const r=prompt('Replace with:','');if(r===null)return;term=q;ta.value=ta.value.split(q).join(r);upd()},
    'Wrap':()=>{wrap=!wrap;ta.wrap=wrap?'soft':'off'},
    'A−':()=>{size=Math.max(10,size-2);ta.style.fontSize=size+'px'},
    'A+':()=>{size=Math.min(36,size+2);ta.style.fontSize=size+'px'}
  };
  $$('[data-x]',b).forEach(x=>x.onclick=()=>acts[x.dataset.x]());
  ta.oninput=upd;
  ta.onkeydown=e=>{
    const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
    const act=c&&k==='s'?(e.shiftKey?'Save as':'Save'):c&&k==='o'?'Open':c&&k==='f'?'Find':'';
    if(act){e.preventDefault();e.stopPropagation();acts[act]()}
    else if(e.key==='Tab'){e.preventDefault();ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end');upd()}
  };
  /* closing with unsaved text keeps a draft for next time */
  w.cleanup.push(()=>{if(dirty()){S.padDraft={path,text:ta.value};save()}});
  files().then(()=>{
    const p=o&&o.path,n=p&&node(p);
    if(n&&n.t==='f')load(p,String(n.c));
    else if(S.padDraft){const d=S.padDraft;delete S.padDraft;save();load(d.path,d.text);saved=d.path&&node(d.path)?String(node(d.path).c):'';upd();toast('Unsaved text restored','Notepad')}
    else load(null,'');
  });
}

IC.notes='<rect x="9" y="6" width="30" height="37" rx="4" fill="#4285f4"/><rect x="12" y="11" width="24" height="29" rx="2" fill="#fff"/><path d="M16 18h16M16 24h16M16 30h10" stroke="#5f6368" stroke-width="2.5"/><path d="M15 3v8M24 3v8M33 3v8" stroke="#1a3d7c" stroke-width="3"/>';
APPS.notes={name:'Notepad',w:680,h:500,multi:1,render:notepad};
APPS.editor={name:'Notepad',w:680,h:500,multi:1,hidden:1,render:notepad};
try{renderShelf()}catch{}

/* keep old Notes text: copy it to Documents/Notes.txt once */
if(S.notes&&!S.notesMoved)files().then(()=>{
  const d=node(['Documents']);if(!d)return;
  d.ch[uniq(d,'Notes.txt')]={t:'f',c:S.notes,m:Date.now()};S.notesMoved=1;changed();
}).catch(e=>console.warn(e));
