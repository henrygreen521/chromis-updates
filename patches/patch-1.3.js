// Sign-in screen: the date pill opens a calendar and the time/Wi-Fi pill opens quick settings
(function () {
  const KEY = '__wpLoginPanels';
  if (window[KEY]) window[KEY]();            // undo the previous run, so running twice never doubles anything

  // ---- styles ----
  const style = document.createElement('style');
  style.textContent = `
  body:has(#boot,#lock) .quick-panel{z-index:400;bottom:66px;right:10px;left:auto}
  body:has(#boot,#lock) #quickPanel :is([data-a="cap"],[data-a="focus"],[data-a="settings"],#qPower,#qSignOut,#qsSettings){display:none}
  body:has(#boot,#lock) #quickPanel .qt.s{grid-column:span 2;flex-direction:row;justify-content:flex-start;gap:12px;padding:0 14px;text-align:left;font-size:13px;line-height:1.25}
  body:has(#boot,#lock) #quickPanel .qt.s svg{width:22px;height:22px}
  .crl-st{cursor:pointer}
  .crl-st:hover{background:#ffffff80}
  html.dark .crl-st:hover{background:#ffffff33}
  .wp-cal{width:min(340px,calc(100vw - 20px));font-family:Roboto,"Google Sans",system-ui,sans-serif}
  .wp-cal .wc-today{font-size:13px;color:#5f6368;margin:0 2px 10px}
  .wp-cal .wc-head{display:flex;align-items:center;justify-content:space-between;margin:0 2px 8px}
  .wp-cal .wc-head b{font-size:17px;font-weight:500}
  .wp-cal .wc-head span{display:flex;gap:4px}
  .wp-cal button{border:0;background:#f2f1ec;color:inherit;border-radius:16px;min-width:32px;height:32px;padding:0 10px;font-family:inherit;font-size:13px;font-weight:500;cursor:pointer}
  .wp-cal button:hover{background:#e4e3dc}
  .wp-cal .wc-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}
  .wp-cal .wc-w{font-size:11.5px;color:#5f6368;padding:4px 0}
  .wp-cal .wc-d{height:36px;display:grid;place-items:center;border-radius:50%;font-size:13.5px}
  .wp-cal .wc-d.out{color:#9aa0a6}
  .wp-cal .wc-d.today{background:var(--accent,#3a6f46);color:#fff;font-weight:500}`;
  document.head.appendChild(style);

  // ---- calendar panel (reuses the quick panel look; shows no events, since nobody is signed in yet) ----
  const cal = document.createElement('div');
  cal.className = 'quick-panel wp-cal hidden';
  cal.setAttribute('role', 'dialog');
  cal.setAttribute('aria-label', 'Calendar');
  document.body.appendChild(cal);

  let view = new Date(); view.setDate(1);
  function draw() {
    const now = new Date(), y = view.getFullYear(), m = view.getMonth(), lead = new Date(y, m, 1).getDay();
    const names = [...Array(7)].map((_, i) => new Date(2023, 0, 1 + i).toLocaleDateString([], { weekday: 'narrow' }));
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(y, m, i - lead + 1);
      cells += `<span class="wc-d${d.getMonth() !== m ? ' out' : ''}${d.toDateString() === now.toDateString() ? ' today' : ''}">${d.getDate()}</span>`;
    }
    cal.innerHTML = `<div class="wc-today">${now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
      <div class="wc-head"><b>${view.toLocaleDateString([], { month: 'long', year: 'numeric' })}</b>
        <span><button data-n="-1" aria-label="Previous month">\u2039</button><button data-n="0">Today</button><button data-n="1" aria-label="Next month">\u203A</button></span></div>
      <div class="wc-grid">${names.map(n => `<span class="wc-w">${n}</span>`).join('')}${cells}</div>`;
  }
  const hideCal = () => cal.classList.add('hidden');
  function toggleCal() {
    if (!cal.classList.contains('hidden')) return hideCal();
    closePanels();                                   // also closes quick settings
    view = new Date(); view.setDate(1); draw();
    cal.classList.remove('hidden');
  }
  cal.addEventListener('click', e => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    const n = +b.dataset.n;
    view = n ? new Date(view.getFullYear(), view.getMonth() + n, 1) : new Date(); view.setDate(1);
    draw();
  });

  // ---- the two pills ----
  const onDown = e => {
    if (e.target.closest && e.target.closest('.crl-st')) { e.stopPropagation(); return; }   // otherwise the OS closes quick settings first and our click reopens it
    if (!cal.classList.contains('hidden') && !cal.contains(e.target)) hideCal();
  };
  const onClick = e => {
    const p = e.target.closest && e.target.closest('.crl-st'); if (!p) return;
    e.preventDefault(); e.stopPropagation();
    if (p.classList.contains('crl-date')) toggleCal();
    else { hideCal(); togglePanel(quick); }
  };
  const onKey = e => {
    if (e.key === 'Escape') hideCal();
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.crl-st')) { e.preventDefault(); e.target.click(); }
  };
  document.addEventListener('pointerdown', onDown, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKey, true);

  // ---- keep the pills keyboard-friendly, and tidy up once someone signs in ----
  let raf = 0, wasLogin = false;
  const sweep = () => {
    raf = 0;
    document.querySelectorAll('.crl-st:not([data-wp])').forEach(p => {
      p.dataset.wp = 1; p.tabIndex = 0; p.setAttribute('role', 'button');
      if (!p.classList.contains('crl-date')) p.setAttribute('aria-label', 'Quick settings');
    });
    const has = !!document.querySelector('.crl');
    if (wasLogin && !has) { hideCal(); quick.classList.add('hidden'); }
    wasLogin = has;
  };
  const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(sweep); });
  mo.observe(document.body, { childList: true, subtree: true });
  sweep();

  window[KEY] = () => {
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKey, true);
    mo.disconnect(); cancelAnimationFrame(raf);
    style.remove(); cal.remove();
  };
})();