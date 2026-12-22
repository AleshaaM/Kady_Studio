/* Gallery page ("أعمالنا"): all models with a category filter.
   Shows what is saved on this phone at once, then refreshes from the server so changes made by the seamstress appear. */
(function () {
  "use strict";
  var K = window.Kadi, D = window.KADI_DATA, G = window.KadiGallery, $ = K.$, t = K.t;
  var grid = $("galleryGrid"), chips = $("galleryFilters"), models = [], current = "all", btns = [];

  function build(list) {
    models = list;
    grid.innerHTML = "";
    models.forEach(function (p) { grid.appendChild(K.modelCard(p)); });
    // only categories that have at least one model get a button
    var used = {};
    models.forEach(function (p) { (p.cats || []).forEach(function (c) { used[c] = true; }); });
    var items = [{ id: "all", ar: "الكل" }].concat(D.CATS.filter(function (c) { return used[c.id]; }));
    if (!items.some(function (c) { return c.id === current; })) current = "all";
    chips.innerHTML = "";
    btns = items.map(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pill-btn";
      b.addEventListener("click", function () { current = c.id; apply(); });
      chips.appendChild(b);
      return { b: b, c: c };
    });
    apply();
  }

  function apply() {
    var shown = 0;
    models.forEach(function (p) {
      var on = current === "all" || (p.cats || []).indexOf(current) >= 0;
      p.el.hidden = !on;
      if (on) shown++;
    });
    btns.forEach(function (x) {
      x.b.textContent = t("cat." + x.c.id, x.c.ar);
      x.b.setAttribute("aria-pressed", x.c.id === current ? "true" : "false");
    });
    $("galleryCount").textContent = shown + " " + t("gallery.count", "موديل");
    K.modelText(models);
  }

  document.addEventListener("kadi:lang", function () { if (models.length) apply(); });
  build(G.merge(G.cached()));
  if (G.enabled) {
    G.fetchRemote().then(function (j) {
      var list = G.merge(j);
      if (G.signature(list) !== G.signature(models)) build(list);
    }).catch(function () { /* offline or not set up: keep what is shown */ });
  }
  // the seamstress sees a shortcut once she has logged in on this phone
  try { if (localStorage.getItem("kadi.admin") === "1") $("adminShortcut").hidden = false; } catch (e) {}
})();
