// Paste this into admin.html -> New release -> "Patch code", then Publish.
// The App Store's Featured banner becomes a random app each day (same all day),
// and shows the app's banner photo, or a color gradient if it has none.
// It ignores the old "Featured banner" checkbox: every app in the catalog can be picked.

if (window.__dailyFeat) window.__dailyFeat.stop();   // safe if the patch runs more than once

const OK = s => /^[\w./-]+$/.test(s || '') && !String(s).includes('..');
const BASE = () => window.STORE_BASE || (UPD_BASE + 'store/');
let apps = null, loading = null;
const photos = new Map();

// download through your proxy first (if set), then straight from GitHub Pages
async function grab(path) {
  const url = new URL(path, BASE()).href + '?t=' + Date.now(), tries = [];
  if (localStorage.getItem('proxyUrl')) tries.push(u => proxyFetch(u, { cache: 'no-store' }));
  tries.push(u => fetch(u, { cache: 'no-store' }));
  let last;
  for (const go of tries) {
    try { const r = await go(url); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.blob(); }
    catch (e) { last = e; }
  }
  throw last;
}

function loadApps() {
  return loading || (loading = grab('catalog.json').then(b => b.text()).then(t => {
    const j = JSON.parse(t);
    return apps = (j.apps || []).filter(a => a && /^[a-z0-9-]{2,32}$/.test(a.id) && a.name && OK(a.file || ''));
  }).catch(() => { loading = null; return null; }));
}

// same app all day (by local date), a different one tomorrow, never the same two days running
function pick(list) {
  const h = t => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const key = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const l = [...list].sort((a, b) => a.id < b.id ? -1 : 1);
  let i = h(key(0)) % l.length;
  if (l.length > 1 && i === h(key(1)) % l.length) i = (i + 1) % l.length;
  return l[i];
}

function addPhoto(el, fe) {
  if (!fe.banner || !OK(fe.banner)) return;                 // no photo -> gradient only
  let p = photos.get(fe.banner);
  if (!p) { p = grab(fe.banner).then(b => URL.createObjectURL(b)).catch(() => ''); photos.set(fe.banner, p); }
  p.then(u => {
    if (!u || !el.isConnected || el.querySelector('.dfimg')) return;
    const im = new Image(); im.alt = '';
    im.onload = () => {
      if (!el.isConnected || el.querySelector('.dfimg')) return;
      const L = (cls, css) => { const d = document.createElement('div'); d.className = cls; d.style.cssText = 'position:absolute;inset:0;pointer-events:none;' + css; return d; };
      // blurred copy fills the whole banner, so the real photo never has to be stretched or cropped
      const bg = L('dfimg', 'z-index:0;background:url("' + u + '") center/cover;filter:blur(22px) brightness(.55);transform:scale(1.2)');
      im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:right center;z-index:0;pointer-events:none';
      // soft shade on the left + bottom so the text stays readable
      const sc = L('dfsc', 'z-index:1;background:linear-gradient(90deg,rgba(0,0,0,.65),rgba(0,0,0,0) 60%),linear-gradient(0deg,rgba(0,0,0,.45),rgba(0,0,0,0) 50%)');
      el.prepend(sc); el.prepend(im); el.prepend(bg);
    };
    im.src = u;                                            // fails -> gradient stays
  });
}

function apply() {
  const chips = document.querySelector('.sto-chips');
  if (!chips || !apps || !apps.length) return;
  const root = chips.parentNode;
  const q = root.querySelector('.sto-q'), on = chips.querySelector('.on');
  if ((q && q.value.trim()) || (on && on.textContent.trim() !== 'All')) return;   // no banner while searching/filtering
  const fe = pick(apps), old = root.querySelector('.sto-ban');
  if (old && old.dataset.df === fe.id) return;             // already done

  const el = document.createElement('div');
  el.className = 'sto-ban'; el.dataset.a = fe.id; el.dataset.df = fe.id;
  const col = /^#[0-9a-f]{3,8}$/i.test(fe.color || '') ? fe.color : '#1a73e8';
  el.style.cssText = 'position:relative;overflow:hidden;cursor:pointer;min-height:260px;display:flex;flex-direction:column;justify-content:flex-end;' +
    'background:linear-gradient(135deg,' + col + ',#202124)';
  const txt = document.createElement('div');
  txt.style.cssText = 'position:relative;z-index:2;text-shadow:0 1px 6px rgba(0,0,0,.45)';
  const sm = document.createElement('small'); sm.textContent = 'Featured';
  const h2 = document.createElement('h2'); h2.textContent = fe.name;
  const p = document.createElement('p'); p.textContent = fe.desc || '';
  txt.append(sm, h2, p);
  const row = root.querySelector('.sto-row[data-a="' + fe.id + '"]');
  if (row && row.lastElementChild) txt.append(row.lastElementChild.cloneNode(true));   // Install / Update / Open
  el.append(txt);
  old ? old.replaceWith(el) : chips.after(el);
  addPhoto(el, fe);
}

WP.css('daily-featured', '');   // clears the style block the first version of this patch added

const obs = new MutationObserver(() => { try { apply(); } catch (e) { console.warn('[daily-featured]', e); } });
obs.observe(document.body, { childList: true, subtree: true });
window.__dailyFeat = { stop() { obs.disconnect(); } };
loadApps().then(apply);   // also covers a store window that's already open
