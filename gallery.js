/* Gallery page: all models with category filter */
(function () {
  "use strict";
  var K = window.Kadi, D = window.KADI_DATA, $ = K.$, t = K.t;
  var models = window.KADI_MODELS, grid = $("galleryGrid"), chips = $("galleryFilters"), current = "all";
  models.forEach(function (p) { grid.appendChild(K.modelCard(p)); });

  var items = [{ id: "all", ar: "الكل" }].concat(D.CATS);
  var btns = items.map(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "pill-btn";
    b.addEventListener("click", function () { current = c.id; apply(); });
    chips.appendChild(b);
    return { b: b, c: c };
  });

  function apply() {
    var shown = 0;
    models.forEach(function (p) {
      var on = current === "all" || p.cat === current;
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
  document.addEventListener("kadi:lang", apply);
  apply();
})();
