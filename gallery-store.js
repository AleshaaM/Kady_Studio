/* The gallery list = the models written in models.js + whatever the seamstress added or changed in the admin page.
   The extra part lives in the Cloudflare Worker (see worker-README.md). If it is not set up or not reachable,
   the site simply shows the models of models.js. */
(function () {
  "use strict";
  var CFG = window.KADI_CONFIG || {}, KEY = "kadi.gallery";
  var base = String(CFG.galleryEndpoint || CFG.aiEndpoint || "").replace(/\/+$/, "");
  var builtin = window.KADI_MODELS || [];
  builtin.forEach(function (p, i) { p.no = i + 1; });

  function cached() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function fetchRemote() {
    return fetch(base + "/gallery", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (j) { try { localStorage.setItem(KEY, JSON.stringify(j)); } catch (e) {} return j; });
  }

  /* models the visitor sees: added ones (newest first), then the built-in ones, minus anything hidden */
  function merge(remote, includeHidden) {
    var r = remote || {}, added = (r.models || []).slice(), over = r.overrides || {}, out = [];
    added.sort(function (a, b) { return (b.added || 0) - (a.added || 0); });
    added.forEach(function (m) {
      if (m.hidden && !includeHidden) return;
      out.push({ id: m.id, ar: m.ar, cats: m.cats || [], remote: true, hidden: !!m.hidden, no: m.no,
        thumb: base + "/gallery/thumb/" + m.id, board: base + "/gallery/img/" + m.id });
    });
    builtin.forEach(function (p) {
      var o = over[p.id] || {};
      if (o.hidden && !includeHidden) return;
      var c = {};
      Object.keys(p).forEach(function (k) { c[k] = p[k]; });
      if (o.ar) c.ar = o.ar;
      if (o.cats && o.cats.length) c.cats = o.cats;
      c.hidden = !!o.hidden; c.thumb = p.img + ".webp"; c.board = p.img + "-board.webp";
      out.push(c);
    });
    return out;
  }
  function signature(list) { return list.map(function (p) { return p.id + ":" + p.ar + ":" + (p.cats || []).join(","); }).join("|"); }

  window.KadiGallery = { enabled: !!base, base: base, cached: cached, fetchRemote: fetchRemote, merge: merge, signature: signature };
})();
