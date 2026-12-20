/* Chromis patch: live error console (Developer options) + Geometry Dash asset fix.
   NOTE: the shell keeps only ONE installed patch, so this file also contains the Geometry Dash fix
   from patch-gdfix.js. Publishing this replaces that patch; nothing is lost. */
(function () {
  if (window.__cdlPatch) return;
  window.__cdlPatch = 1;

  /* ================= Geometry Dash asset fix (same as patch-gdfix.js) ================= */
  function gdShim() {
    var JB = 'cdn.jsdelivr.net/gh/Ale7208/geometry-dash-wasm/';
    var GH = 'henrygreen521.github.io/chromis-updates/store/geodashport/';
    function map(u) {
      try {
        var h = new URL(String(u), document.baseURI).href, m;
        m = h.match(/^(.*?)\/(https?)\/henrygreen521\.github\.io\/chromis-updates\/store\/geodashport\/(.*)$/);
        if (m) return m[1] + '/https/' + JB + m[3];
        if (h.indexOf('https://' + GH) === 0) return 'https://' + JB + h.slice(('https://' + GH).length);
        m = h.match(/^([^?#]*\?url=)([^&#]+)(.*)$/);
        if (m) {
          var t = decodeURIComponent(m[2]);
          if (t.indexOf('https://' + GH) === 0)
            return m[1] + encodeURIComponent('https://' + JB + t.slice(('https://' + GH).length)) + m[3];
        }
      } catch (e) {}
      return u;
    }
    var f = window.fetch;
    if (f) window.fetch = function (i, o) {
      if (typeof i === 'string') i = map(i);
      else if (i && i.url && typeof Request !== 'undefined' && i instanceof Request) {
        var a = map(i.url); if (a !== i.url) i = new Request(a, i);
      }
      return f.call(this, i, o);
    };
    var xo = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, u) {
      if (typeof u === 'string') arguments[1] = map(u);
      return xo.apply(this, arguments);
    };
  }

  /* ================= runs INSIDE each store app: reports its errors to the console ================= */
  function reporter() {
    var P = parent;
    function rep(k, t) { try { P.postMessage({ cdl: 1, k: k, t: String(t).slice(0, 2000), n: document.title || location.hostname || 'app' }, '*'); } catch (e) {} }
    function stk(er) { return er && er.stack ? '\n' + String(er.stack).split('\n').slice(0, 5).join('\n') : ''; }
    addEventListener('error', function (e) {
      var t = e.target;
      if (t && t !== window && t.tagName) rep('error', 'Failed to load <' + t.tagName.toLowerCase() + '> ' + (t.currentSrc || t.src || t.href || ''));
      else rep('error', e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')' + stk(e.error));
    }, true);
    addEventListener('unhandledrejection', function (e) {
      var r = e.reason;
      rep('error', 'Unhandled rejection: ' + (r && r.stack ? String(r.stack).split('\n').slice(0, 5).join('\n') : (r && r.message) || r));
    });
    ['warn', 'error'].forEach(function (k) {
      var o = console[k];
      console[k] = function () {
        var a = [].slice.call(arguments);
        rep(k, a.map(function (x) { try { return typeof x === 'string' ? x : x instanceof Error ? (x.stack || String(x)) : JSON.stringify(x); } catch (e) { return String(x); } }).join(' '));
        return o.apply(console, arguments);
      };
    });
    var of = window.fetch;
    if (of) window.fetch = function (i, o) {
      var u = String(typeof i === 'string' ? i : (i && i.url) || i).slice(0, 300);
      return of.apply(this, arguments).then(function (r) { if (r && r.status >= 400) rep('error', 'HTTP ' + r.status + ' ' + u); return r; },
        function (e) { if (!(e && e.name === 'AbortError')) rep('error', 'Network error: ' + u + ' (' + (e && e.message || e) + ')'); throw e; });
    };
  }

  var GD = '<script id="gdfix">(' + gdShim.toString() + ')();<\/script>';
  var REP = '<script id="cdlrep">(' + reporter.toString() + ')();<\/script>';
  var OB = window.Blob, gdHandled = !!(OB && OB.__gdfix);   /* an older gd patch already wrapped Blob this session */
  function NB(parts, opts) {
    try {
      if (opts && /text\/html/i.test(opts.type || '') && Array.isArray(parts) && parts.length > 1) {
        var has = function (s) { return parts.some(function (p) { return typeof p === 'string' && p.indexOf(s) >= 0; }); };
        var inj = [];
        if (has('window.chromis=') && S.dev) inj.push(REP);
        if (!gdHandled && has('gd_assets.json')) inj.push(GD);
        if (inj.length) { parts = parts.slice(); parts.splice.apply(parts, [1, 0].concat(inj)); }
      }
    } catch (e) {}
    return new OB(parts, opts);
  }
  NB.prototype = OB.prototype; NB.__gdfix = 1; NB.__cdl = 1;
  window.Blob = NB;

  /* ================= console styles ================= */
  WP.css('devcon', [
    '#devCon{width:min(540px,calc(100vw - 16px));height:min(360px,62vh);background:rgba(18,20,24,.96)}',
    '#devCon.max{top:8px;right:8px;left:calc(var(--wl) + 8px);width:auto;height:auto}',
    '#devCon.min{height:auto}',
    '#devCon.min .dct,#devCon.min .dcl,#devCon.min .dci{display:none}',
    '#devCon button{font:inherit;color:#cfd3dc;cursor:pointer}',
    '#devCon .dch{display:flex;align-items:center;gap:6px;padding:5px 6px 5px 12px;background:#ffffff12;flex:none}',
    '#devCon.min .dch{cursor:pointer}',
    '#devCon .dch b{flex:none;display:flex;align-items:center;gap:7px;font-weight:600;white-space:nowrap}',
    '#devCon .dlive{width:8px;height:8px;border-radius:50%;background:#81c995;animation:devpulse 1.6s infinite}',
    '#devCon.paused .dlive{background:#fdd663;animation:none}',
    '@keyframes devpulse{0%{box-shadow:0 0 0 0 #81c99588}70%{box-shadow:0 0 0 7px #81c99500}100%{box-shadow:0 0 0 0 #81c99500}}',
    '#devCon .dcnt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:#81c995}',
    '#devCon .dcnt.bad{color:#f28b82}',
    '#devCon .dch button.dh{min-width:34px;height:30px;padding:0 8px;border-radius:8px;background:#ffffff14;color:#cfd3dc;font-size:15px;line-height:1}',
    '#devCon .dch button.dh:hover{background:#ffffff26}',
    '#devCon .dch button.dh.dx{background:#c5221f66;color:#fff;min-width:40px}',
    '#devCon .dch button.dh.dx:hover{background:#d93025}',
    '#devCon .dct{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;padding:6px 8px;border-bottom:1px solid #ffffff14;flex:none}',
    '#devCon .dft,#devCon .dca{display:flex;flex-wrap:wrap;gap:5px}',
    '#devCon .dct button{padding:5px 10px;min-height:28px;border-radius:7px;background:#ffffff14;font-size:11px}',
    '#devCon .dct button:hover{background:#ffffff26}',
    '#devCon .dft button.on{background:#8ab4f833;color:#fff}',
    '#devCon .dft em{font-style:normal;opacity:.75;margin-left:3px}',
    '#devCon .dca button.ce{background:#f28b8226;color:#f9b9b3}',
    '#devCon .dcl{flex:1;min-height:0;overflow:auto;padding:4px 8px;user-select:text;-webkit-user-select:text}',
    '#devCon .dl{display:flex;gap:8px;align-items:flex-start;white-space:normal;border-bottom:1px solid #ffffff0a;padding:3px 2px}',
    '#devCon .dl .dt{flex:none;color:#7c8190}',
    '#devCon .dl .ds{flex:none;color:#8ab4f8;background:#8ab4f81c;padding:0 6px;border-radius:5px}',
    '#devCon .dl .dm{flex:1;min-width:0;white-space:pre-wrap;word-break:break-word}',
    '#devCon .dl .dn{flex:none;background:#ffffff24;border-radius:9px;padding:0 7px;color:#fff}',
    '#devCon .dl .dcp{flex:none;opacity:.6;min-width:30px;height:24px;border-radius:6px;background:#ffffff10;font-size:13px;line-height:1}',
    '#devCon .dl .dcp:hover{opacity:1;background:#ffffff26}',
    '#devCon .dl.warn{color:#fdd663}#devCon .dl.error{color:#f28b82;background:#f28b8210}',
    '#devCon .dem{padding:18px 6px;color:#7c8190;text-align:center}',
    '@media(max-width:700px){#devCon{left:8px;right:8px;width:auto;height:min(55vh,420px)}#devCon.max{top:8px;height:auto}#devCon.min{height:auto}}'
  ].join('\n'));

  /* ================= console logic ================= */
  Object.assign(DEV, { f: 'all', min: false, max: false, pause: false, seq: 0, raf: 0, opened: false });
  DEV._skip = new Set();
  DEV.logs.forEach(function (l) { l.d = l.d || new Date(); l.s = l.s || 'shell'; l.n = l.n || 1; l.id = l.id || ++DEV.seq; });

  var devTime = function (d) { var p = function (n, l) { return String(n).padStart(l || 2, '0'); }; return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + '.' + p(d.getMilliseconds(), 3); };
  var devLine = function (l) { return '[' + devTime(l.d) + '] ' + (l.k === 'error' ? 'ERROR' : l.k === 'warn' ? 'WARN' : 'LOG') + (l.s && l.s !== 'shell' ? ' [' + l.s + ']' : '') + ' ' + l.t + (l.n > 1 ? ' (x' + l.n + ')' : ''); };
  var devHead = function () { return 'Chromis console export, ' + new Date().toLocaleString() + ', platform ' + OS_VER; };
  function devCopy(text, msg) {
    var done = function () { try { toast(msg || 'Copied', 'Console'); } catch (e) {} };
    var fb = function () {
      try {
        var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
        document.body.appendChild(t); t.focus(); t.select(); var ok = document.execCommand('copy'); t.remove();
        if (ok) done(); else toast('Couldn’t copy', 'Console');
      } catch (e) { try { toast('Couldn’t copy', 'Console'); } catch (x) {} }
    };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fb); return; } } catch (e) {}
    fb();
  }

  window.devLog = function (k, t, src) {
    try {
      src = src || 'shell'; t = String(t); if (t.length > 4000) t = t.slice(0, 4000) + '…';
      if (k === 'error' && DEV._skip.has(t)) { DEV._skip.delete(t); return; }   /* duplicate of a richer entry */
      var last = DEV.logs[DEV.logs.length - 1];
      if (last && last.k === k && last.t === t && last.s === src) { last.n++; last.d = new Date(); }
      else { DEV.logs.push({ k: k, t: t, s: src, d: new Date(), n: 1, id: ++DEV.seq }); if (DEV.logs.length > 500) DEV.logs.shift(); }
      if (k === 'error' && S.dev && S.dConErr && !DEV.opened && !$('#devCon')) { DEV.opened = true; S.dConsole = true; save(); window.devConsole(true); }
      if (DEV.draw && $('#devCon')) DEV.draw();
    } catch (e) {}
  };

  /* richer error capture; the old listeners still fire, so their short versions are dropped */
  function richer(old, text) {
    var last = DEV.logs[DEV.logs.length - 1];
    if (last && last.k === 'error' && last.t === old && Date.now() - last.d < 100) { last.t = text; if (DEV.draw && $('#devCon')) DEV.draw(); return; }   /* old listener ran first */
    DEV._skip.add(old); setTimeout(function () { DEV._skip.delete(old); }, 50);
    window.devLog('error', text);
  }
  addEventListener('error', function (e) {
    try {
      var t = e.target;
      if (t && t !== window && t.tagName) { window.devLog('error', 'Failed to load <' + t.tagName.toLowerCase() + '> ' + String(t.currentSrc || t.src || t.href || '').slice(0, 300)); return; }
      var er = e.error, old = e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')';
      richer(old, e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno + ')' + (er && er.stack ? '\n' + String(er.stack).split('\n').slice(0, 6).join('\n') : ''));
    } catch (x) {}
  }, true);
  addEventListener('unhandledrejection', function (e) {
    try {
      var r = e.reason, old = 'Unhandled rejection: ' + (r && r.message || r);
      richer(old, r && r.stack ? 'Unhandled rejection: ' + String(r.stack).split('\n').slice(0, 6).join('\n') : old);
    } catch (x) {}
  }, true);

  /* failed requests made by the shell */
  (function () {
    var of = window.fetch; if (!of || of.__dev) return;
    var w = function (i, o) {
      var u = String(typeof i === 'string' ? i : (i && i.url) || i).slice(0, 300);
      return of.apply(this, arguments).then(function (r) { if (r && r.status >= 400) window.devLog('error', 'HTTP ' + r.status + ' ' + u); return r; },
        function (e) { if (!(e && e.name === 'AbortError')) window.devLog('error', 'Network error: ' + u + ' (' + (e && e.message || e) + ')'); throw e; });
    };
    w.__dev = 1; window.fetch = w;
  })();

  /* errors reported by store apps (see reporter above) */
  var perSrc = new WeakMap();
  addEventListener('message', function (e) {
    try {
      var d = e.data;
      if (!d || d.cdl !== 1 || !S.dev || typeof d.t !== 'string' || (d.k !== 'warn' && d.k !== 'error')) return;
      var fr = null, all = document.getElementsByTagName('iframe');
      for (var i = 0; i < all.length; i++) if (all[i].contentWindow === e.source) { fr = all[i]; break; }
      if (!fr) return;
      var st = perSrc.get(fr) || { t: 0, c: 0 }, now = Date.now();
      if (now - st.t > 1000) { st.t = now; st.c = 0; }
      perSrc.set(fr, st);
      if (++st.c > 40) return;
      window.devLog(d.k, d.t.slice(0, 2000), String(d.n || 'app').slice(0, 40));
    } catch (x) {}
  });

  window.devConsole = function (on) {
    var p = $('#devCon');
    if (!on) { if (p) p.remove(); DEV.draw = null; DEV.raf = 0; return; }
    if (p) return;
    p = document.createElement('div'); p.id = 'devCon'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Console');
    p.classList.toggle('min', DEV.min); p.classList.toggle('max', DEV.max); p.classList.toggle('paused', DEV.pause);
    p.innerHTML = '<div class="dch"><b><i class="dlive" title="Live"></i>Console</b><span class="dcnt"></span>'
      + '<button class="dh" data-m aria-label="Minimize console" title="Minimize">–</button>'
      + '<button class="dh" data-z aria-label="Make console bigger" title="Bigger / smaller">⤢</button>'
      + '<button class="dh dx" data-x aria-label="Close console" title="Close (Esc)">✕</button></div>'
      + '<div class="dct"><div class="dft"><button data-f="all">All</button><button data-f="error">Errors<em data-n="error"></em></button><button data-f="warn">Warnings<em data-n="warn"></em></button><button data-f="log">Logs</button></div>'
      + '<div class="dca"><button data-ca>Copy all</button><button class="ce" data-ce>Copy errors</button><button data-p>' + (DEV.pause ? 'Resume' : 'Pause') + '</button><button data-c>Clear</button></div></div>'
      + '<div class="dcl"></div><div class="dci"><span>›</span><input spellcheck="false" autocomplete="off" placeholder="Run JavaScript (S, wins, APPS, toast…)" aria-label="JavaScript"></div>';
    document.body.appendChild(p);
    var L = $('.dcl', p), inp = $('input', p), cnt = $('.dcnt', p), mb = $('[data-m]', p);
    var close = function () { S.dConsole = false; save(); window.devConsole(false); };
    var count = function (k) { return DEV.logs.reduce(function (n, l) { return l.k === k ? n + l.n : n; }, 0); };
    var paintTop = function () {
      var e = count('error'), w = count('warn');
      cnt.className = 'dcnt' + (e ? ' bad' : '');
      cnt.textContent = e || w ? (e ? e + (e === 1 ? ' error' : ' errors') : '') + (e && w ? ' · ' : '') + (w ? w + (w === 1 ? ' warning' : ' warnings') : '') : 'No errors';
      $$('[data-n]', p).forEach(function (x) { var n = count(x.dataset.n); x.textContent = n ? ' ' + n : ''; });
      $$('[data-f]', p).forEach(function (x) { x.classList.toggle('on', x.dataset.f === DEV.f); });
      mb.textContent = DEV.min ? '▢' : '–'; mb.title = DEV.min ? 'Restore' : 'Minimize'; mb.setAttribute('aria-label', DEV.min ? 'Restore console' : 'Minimize console');
    };
    var paintList = function () {
      var near = L.scrollHeight - L.scrollTop - L.clientHeight < 40, rows = DEV.logs.filter(function (l) { return DEV.f === 'all' || l.k === DEV.f; });
      L.innerHTML = rows.map(function (l) {
        return '<div class="dl ' + l.k + '"><span class="dt">' + devTime(l.d) + '</span>' + (l.s && l.s !== 'shell' ? '<span class="ds">' + esc(l.s) + '</span>' : '')
          + '<span class="dm">' + esc(l.t) + '</span>' + (l.n > 1 ? '<span class="dn">×' + l.n + '</span>' : '')
          + '<button class="dcp" data-cp="' + l.id + '" aria-label="Copy this line" title="Copy this line">⧉</button></div>';
      }).join('') || '<div class="dem">Nothing here yet. Errors show up live as they happen.</div>';
      if (near) L.scrollTop = L.scrollHeight;
    };
    DEV.draw = function () {
      if (DEV.raf) return;
      DEV.raf = requestAnimationFrame(function () { DEV.raf = 0; if (!$('#devCon')) return; paintTop(); if (!DEV.pause) paintList(); });
    };
    paintTop(); paintList();
    var copyList = function (errOnly) {
      var rows = DEV.logs.filter(function (l) { return !errOnly || l.k === 'error'; });
      if (!rows.length) { toast(errOnly ? 'No errors to copy' : 'Nothing to copy', 'Console'); return; }
      devCopy(devHead() + '\n' + rows.map(devLine).join('\n'), errOnly ? 'Errors copied' : 'Console copied');
    };
    p.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) { if (DEV.min && e.target.closest('.dch')) { DEV.min = false; p.classList.remove('min'); paintTop(); paintList(); } return; }
      if (b.hasAttribute('data-x')) return close();
      if (b.hasAttribute('data-m')) { DEV.min = !DEV.min; p.classList.toggle('min', DEV.min); paintTop(); if (!DEV.min) paintList(); return; }
      if (b.hasAttribute('data-z')) { DEV.max = !DEV.max; DEV.min = false; p.classList.toggle('max', DEV.max); p.classList.remove('min'); paintTop(); paintList(); return; }
      if (b.dataset.f) { DEV.f = b.dataset.f; paintTop(); paintList(); return; }
      if (b.hasAttribute('data-ca')) return copyList(false);
      if (b.hasAttribute('data-ce')) return copyList(true);
      if (b.hasAttribute('data-p')) { DEV.pause = !DEV.pause; p.classList.toggle('paused', DEV.pause); b.textContent = DEV.pause ? 'Resume' : 'Pause'; if (!DEV.pause) { paintTop(); paintList(); } return; }
      if (b.hasAttribute('data-c')) { DEV.logs.length = 0; paintTop(); paintList(); return; }
      if (b.dataset.cp) { var l = DEV.logs.find(function (x) { return String(x.id) === b.dataset.cp; }); if (l) devCopy(devLine(l), 'Line copied'); return; }
    });
    p.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } });
    inp.onkeydown = function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); return; }
      if (e.key === 'Enter' && inp.value.trim()) { var c = inp.value; inp.value = ''; DEV.h.push(c); DEV.hi = DEV.h.length; window.devLog('log', '› ' + c); try { window.devLog('log', devFmt((0, eval)(c))); } catch (er) { window.devLog('error', String(er)); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (DEV.hi > 0) inp.value = DEV.h[--DEV.hi]; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); inp.value = DEV.hi < DEV.h.length - 1 ? DEV.h[++DEV.hi] : (DEV.hi = DEV.h.length, ''); }
      e.stopPropagation();
    };
  };

  /* new Developer-options actions */
  var oda = window.devAction;
  if (typeof oda === 'function' && !oda.__cdl) {
    window.devAction = function (k) {
      if (k === 'copyerr') {
        var r = DEV.logs.filter(function (l) { return l.k === 'error'; });
        if (!r.length) toast('No errors to copy', 'Developer'); else devCopy(devHead() + '\n' + r.map(devLine).join('\n'), 'Errors copied');
        return;
      }
      if (k === 'testerr') { setTimeout(function () { throw new Error('Test error from Developer options'); }, 0); return; }
      return oda.apply(this, arguments);
    };
    window.devAction.__cdl = 1;
  }

  /* swap an already-open old console for the new one */
  var old = $('#devCon'); if (old) { old.remove(); DEV.draw = null; if (S.dev && S.dConsole) window.devConsole(true); }

  /* ================= Settings → Developer options: add the new rows ================= */
  function row(t, sub, right) { return '<div class="cr"><div class="ct"><b>' + t + '</b><small>' + sub + '</small></div><div class="cx">' + right + '</div></div>'; }
  function inject() {
    var sw = document.querySelector('[data-t="dConsole"]');
    if (sw && !document.querySelector('[data-t="dConErr"]')) {
      var cr = sw.closest('.cr');
      if (cr) {
        var sm = cr.querySelector('small'); if (sm) sm.textContent = 'Live errors, warnings and logs with copy and close buttons';
        cr.insertAdjacentHTML('afterend', row('Open console on error', 'Pops the console open the first time an error happens',
          '<button class="switch ' + (S.dConErr ? 'on' : '') + '" data-t="dConErr" role="switch" aria-checked="' + !!S.dConErr + '" aria-label="Open console on error"></button>'));
      }
    }
    var hist = document.querySelector('[data-dev="hist"]');
    if (hist && !document.querySelector('[data-dev="copyerr"]')) {
      var hr = hist.closest('.cr');
      if (hr) hr.insertAdjacentHTML('afterend',
        row('Copy error log', 'Copies every error the console has caught', '<button class="btn" data-dev="copyerr">Copy</button>')
        + row('Throw a test error', 'Tries out the live error console', '<button class="btn" data-dev="testerr">Throw</button>'));
    }
  }
  var pend = 0;
  new MutationObserver(function () { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; try { inject(); } catch (e) {} }); })
    .observe(document.body, { childList: true, subtree: true });
  inject();
})();

/* ================= App Store: daily featured app + split categories =================
   1) A different app is featured in the banner each day (same app all day, picked from the whole catalog).
   2) A category like "Games, Puzzle" (comma or semicolon) becomes two categories, Games and Puzzle.
      The app is listed under both, once in "All", and matching is not case-sensitive ("games" = "Games"). */
(function () {
  if (window.__storeTweaks) return;
  window.__storeTweaks = 1;
  var JP = JSON.parse;
  if (JP.__st) return;

  var OKID = /^[a-z0-9-]{2,32}$/, OKFILE = /^[\w.\/-]+$/;
  function isEntry(a) { return a && typeof a === 'object' && typeof a.id === 'string' && typeof a.file === 'string'; }
  function splitCats(s) {
    var seen = {}, out = [];
    if (typeof s !== 'string') return out;
    s.split(/[,;]/).forEach(function (p) {
      p = p.trim().replace(/\s+/g, ' '); if (!p) return;
      var k = p.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(p); }
    });
    return out;
  }
  function dayKey(d) { var p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* the store tests apps with filter()/map() callbacks that read x.cat; for an app with several categories we
     run the callback once per category, so "x.cat === chip" matches whichever chip was tapped */
  function variants(x) {
    if (!x || !x._cats || x._cats.length < 2) return [x];
    return x._cats.map(function (c) { return Object.create(x, { cat: { value: c, enumerable: true } }); });
  }
  /* Raw: what JSON.parse hands the store; its one filter() (the store's own validity check) returns the catalog.
     Cats: the catalog. Its filter()/map() expand categories, and return plain arrays so lists render normally. */
  class Cats extends Array {
    static get [Symbol.species]() { return Array; }
    filter(cb, t) {
      var out = [];
      for (var i = 0; i < this.length; i++) {
        var vs = variants(this[i]), hit = false;
        for (var j = 0; j < vs.length && !hit; j++) hit = !!cb.call(t, vs[j], i, this);
        if (hit) out.push(this[i]);
      }
      return out;
    }
    map(cb, t) {
      var out = [];
      for (var i = 0; i < this.length; i++) { var vs = variants(this[i]); for (var j = 0; j < vs.length; j++) out.push(cb.call(t, vs[j], i, this)); }
      return out;
    }
  }
  class Raw extends Array {
    static get [Symbol.species]() { return Array; }
    filter(cb, t) {
      var out = new Cats();
      for (var i = 0; i < this.length; i++) if (cb.call(t, this[i], i, this)) out.push(this[i]);
      return out;
    }
  }

  function decorate(apps) {
    var canon = {};                                   /* lowercase name -> first spelling seen, so "games" and "Games" are one chip */
    apps.forEach(function (a) {
      if (!isEntry(a)) return;
      var parts = splitCats(a.cat).map(function (p) { var k = p.toLowerCase(); return canon[k] || (canon[k] = p); });
      Object.defineProperty(a, '_cats', { value: parts, configurable: true });
      if (parts.length) a.cat = parts.join(', ');
    });
    var ok = apps.filter(function (a) { return isEntry(a) && OKID.test(a.id) && a.name && OKFILE.test(a.file) && a.file.indexOf('..') < 0; })
      .sort(function (x, y) { return x.id < y.id ? -1 : x.id > y.id ? 1 : 0; });
    if (ok.length) {
      var now = new Date(), yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1), n = ok.length;
      var i = hash(dayKey(now)) % n;
      if (n > 1 && i === hash(dayKey(yest)) % n) i = (i + 1) % n;       /* never the same app two days running */
      apps.forEach(function (a) { if (a && typeof a === 'object') delete a.featured; });
      ok[i].featured = true;
    }
    var c = new Raw(); apps.forEach(function (a) { c.push(a); });
    return c;
  }

  JSON.parse = function (text) {
    var v = JP.apply(this, arguments);
    try {
      if (typeof text === 'string' && text.length < 500000 && text.indexOf('"apps"') >= 0 && text.indexOf('"file"') >= 0 &&
          v && Array.isArray(v.apps) && v.apps.some(isEntry)) v.apps = decorate(v.apps);
    } catch (e) {}
    return v;
  };
  JSON.parse.__st = 1;
})();
