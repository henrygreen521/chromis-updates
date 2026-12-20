/* Chromis patch v2: Geometry Dash asset fix.
   The App Store runs apps from a blob page. Inside the GD app, requests like gd_assets.json end up at
   .../chromis-updates/store/geodashport/gd_assets.json (your GitHub Pages folder, which doesn't have the files -> 404).
   This injects a first-running script into that app that redirects those requests to the real files on jsDelivr,
   keeping your proxy in front when the request was already going through it. */
(function () {
  if (window.Blob && window.Blob.__gdfix) return;           // already applied

  /* this function is copied into the app page as text, so it must not use anything from outside */
  function shim() {
    var JB = 'cdn.jsdelivr.net/gh/Ale7208/geometry-dash-wasm/';
    var GH = 'henrygreen521.github.io/chromis-updates/store/geodashport/';
    function map(u) {
      try {
        var h = new URL(String(u), document.baseURI).href, m;
        /* proxy path style: <proxy>/https/<host>/<path> */
        m = h.match(/^(.*?)\/(https?)\/henrygreen521\.github\.io\/chromis-updates\/store\/geodashport\/(.*)$/);
        if (m) return m[1] + '/https/' + JB + m[3];
        /* straight to GitHub Pages */
        if (h.indexOf('https://' + GH) === 0) return 'https://' + JB + h.slice(('https://' + GH).length);
        /* proxy query style: <proxy>?url=<encoded target> */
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
  var SHIM = '<script id="gdfix">(' + shim.toString() + ')();<\/script>';

  var OB = window.Blob;
  function NB(parts, opts) {
    try {
      if (opts && /text\/html/i.test(opts.type || '') && Array.isArray(parts) && parts.length > 1 &&
          parts.some(function (p) { return typeof p === 'string' && p.indexOf('gd_assets.json') >= 0; })) {
        parts = parts.slice(); parts.splice(1, 0, SHIM);    // right after <head>, before everything else
      }
    } catch (e) {}
    return new OB(parts, opts);
  }
  NB.prototype = OB.prototype;
  NB.__gdfix = 1;
  window.Blob = NB;
})();
