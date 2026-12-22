/* Remove Gmail and Drive; Docs and Slides become installable from the App Store */
delete APPS.gmail;delete APPS.drive;
if(S.pinned)S.pinned=S.pinned.filter(a=>a!=='gmail'&&a!=='drive');

const BI={docs:'Write and format documents.',slides:'Make and present slideshows.'};
S.bi=S.bi||{};
const sync=()=>{for(const id in BI)if(APPS[id])APPS[id].hidden=!S.bi[id];try{renderShelf()}catch{}};
sync();save();

/* add a Docs and Slides section to the App Store */
const store=APPS.appstore;
if(store){
  const render=store.render;
  store.render=(b,w,o)=>{
    render(b,w,o);
    const root=$('.sto',b);if(!root)return;
    const add=()=>{
      const tabs=$('.sto-tabs',root),sec=$('.sto-sec',root);
      if($('.sto-det',root)||$('[data-bisec]',root))return;
      const installedTab=!!(tabs&&$('[data-tab="installed"]',root).classList.contains('on'));
      const q=($('.sto-q',root)||{value:''}).value.trim().toLowerCase();
      const ids=Object.keys(BI).filter(id=>APPS[id]&&(!installedTab||S.bi[id])&&(!q||(APPS[id].name+' '+BI[id]).toLowerCase().includes(q)));
      if(!ids.length)return;
      const box=document.createElement('div');box.dataset.bisec='';box.style.padding='8px 12px 0';
      box.innerHTML=ids.map(id=>`<div class="sto-row"><i class="sto-ic" style="background:transparent">${icon(id)}</i><div class="sto-t"><b>${esc(APPS[id].name)}</b><em>${BI[id]}</em></div>${S.bi[id]
        ?`<button class="sto-btn o" data-bi="open" data-id="${id}">Open</button><button class="sto-btn o" data-bi="remove" data-id="${id}">Uninstall</button>`
        :`<button class="sto-btn" data-bi="get" data-id="${id}">Install</button>`}</div>`).join('');
      box.querySelectorAll('svg').forEach(s=>{s.style.width=s.style.height='100%'});
      if(sec)sec.before(box);else root.appendChild(box);
    };
    root.addEventListener('click',e=>{
      const t=e.target.closest('[data-bi]');if(!t)return;
      const id=t.dataset.id,act=t.dataset.bi;
      if(act==='open')return openApp(id);
      if(act==='get'){S.bi[id]=1;toast('Installed',APPS[id].name)}
      else{delete S.bi[id];if(S.pinned)S.pinned=S.pinned.filter(a=>a!==id);[...wins].filter(x=>x.app===id).forEach(closeWin);toast('Uninstalled',APPS[id].name)}
      sync();save();$('[data-bisec]',root).remove();add();
    });
    const mo=new MutationObserver(add);mo.observe(root,{childList:true});
    w.cleanup.push(()=>mo.disconnect());
    add();
  };
}
