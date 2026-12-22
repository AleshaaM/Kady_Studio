/* Home page: hero sketch and a few featured models */
(function () {
  "use strict";
  var K = window.Kadi, D = window.KADI_DATA, $ = K.$, find = K.find, label = K.label;
  var HERO = { neck: "round", sleeve: "balloon", skirt: "klosh", len: "ankle", color: "babypink", fabric: "satin", belt: "band", puff: true };
  var HERO_COLORS = ["babypink", "mint", "beige", "lavender", "rosegold"];

  function renderHero() {
    $("heroStage").innerHTML = K.draw(HERO, K.FULL, 2.2);
    $("heroNote").textContent = label("fabric", find(D.FABRICS, HERO.fabric)) + " · " + label("color", find(D.COLORS, HERO.color));
    document.querySelectorAll("#heroSwatches .swatch-circle").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.id === HERO.color ? "true" : "false");
    });
  }
  HERO_COLORS.forEach(function (id) {
    var c = find(D.COLORS, id), b = document.createElement("button");
    b.type = "button"; b.className = "swatch-circle"; b.dataset.id = id;
    b.style.background = c.hex; b.title = c.ar; b.setAttribute("aria-label", c.ar);
    b.addEventListener("click", function () { HERO.color = id; renderHero(); });
    $("heroSwatches").appendChild(b);
  });

  var G = window.KadiGallery, featured = [];
  function buildFeatured(list) {
    featured = list.slice(0, 6);
    $("featuredGrid").innerHTML = "";
    featured.forEach(function (p) { $("featuredGrid").appendChild(K.modelCard(p)); });
    K.modelText(featured);
  }
  buildFeatured(G.merge(G.cached()));
  if (G.enabled) {
    G.fetchRemote().then(function (j) {
      var list = G.merge(j);
      if (G.signature(list.slice(0, 6)) !== G.signature(featured)) buildFeatured(list);
    }).catch(function () {});
  }

  function renderAll() { renderHero(); K.modelText(featured); }
  document.addEventListener("kadi:lang", renderAll);
  renderAll();
})();
