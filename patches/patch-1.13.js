/* Chromis patch: apps that declare <base href="https://..."> (like the Geometry Dash port)
   load their files by relative path. The shell resolved those against the app's own
   GitHub Pages address, so gd_assets.json etc. came back 404. This makes the shell use the
   <base> address instead. Paste into the admin "Publish update" box. */
(function () {
  if (typeof window.buildDoc !== 'function') { WP.err = 'basefix: buildDoc not found'; return; }
  if (window.buildDoc.__baseFix) return;               // already applied
  var orig = window.buildDoc;

  function baseOf(txt, final) {
    var head = txt, e = txt.search(/<\/head\s*>/i);
    if (e > 0) head = txt.slice(0, e);
    head = head.replace(/<!--[\s\S]*?-->/g, '');       // ignore commented-out tags
    var m = /<base\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(head);
    if (!m) return '';
    var href = m[1] || m[2] || m[3] || '';
    if (!href) return '';
    try {
      var u = new URL(href, final && final !== 'about:blank' ? final : undefined);
      return /^https?:$/.test(u.protocol) ? u.href : '';
    } catch (err) { return ''; }
  }

  var fixed = function (txt, final, local) {
    try {
      if (!local && typeof txt === 'string') {
        var b = baseOf(txt, final);
        if (b) final = b;                              // resolve relative URLs against <base>
      }
    } catch (err) { console.warn('[basefix]', err); }
    return orig.call(this, txt, final, local);
  };
  fixed.__baseFix = 1;
  window.buildDoc = fixed;
})();
