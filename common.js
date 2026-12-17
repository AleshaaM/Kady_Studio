/* Shared helpers for every page: translation, drawing, WhatsApp links, menu, scroll reveal, model cards */
(function () {
  "use strict";
  var CFG = window.KADI_CONFIG || {}, I18N = window.KADI_I18N, D = window.KADI_DATA;
  function t(key, fallback) { return I18N ? I18N.t(key, fallback) : fallback; }
  function find(arr, id) { return arr.filter(function (o) { return o.id === id; })[0]; }
  function $(id) { return document.getElementById(id); }
  function label(group, o) { return t(group + "." + o.id, o.ar); }
  var FULL = [0, 30, 400, 660];

  function draw(st, vb, sw) {
    var c = find(D.COLORS, st.color), s = {};
    Object.keys(st).forEach(function (k) { s[k] = st[k]; });
    s.fill = c ? c.hex : null;
    return window.KadiDress.render(s, vb, sw);
  }

  // Fabric patterns used by every sketch live in one hidden SVG
  document.body.insertAdjacentHTML("afterbegin",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' + window.KadiDress.defs() + "</svg>");

  function waUrl(text) { return "https://wa.me/" + (CFG.whatsapp || "") + (text ? "?text=" + encodeURIComponent(text) : ""); }
  document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waUrl(""); });

  /* menu */
  var drawer = $("mobileDrawer"), menuBtn = $("menuBtn");
  function setMenu(open) { drawer.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open ? "true" : "false"); }
  menuBtn.addEventListener("click", function () { setMenu(!drawer.classList.contains("open")); });
  drawer.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });

  /* scroll reveal */
  var io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
  }
  function reveal(el) { if (io) io.observe(el); else el.classList.add("visible"); }
  document.querySelectorAll(".fade-in-section").forEach(reveal);

  /* model cards (home and gallery) */
  function modelCard(p) {
    var cat = find(D.CATS, p.cat), card = document.createElement("article");
    card.className = "gallery-card fade-in-section";
    card.dataset.cat = p.cat;
    card.innerHTML =
      '<div class="gallery-img-box"><span class="gallery-tag kw">' + cat.kw + '</span>' + draw(p.st, FULL, 2) + '</div>' +
      '<div class="gallery-info"><h3 class="gallery-title"></h3><span class="gallery-category"></span></div>' +
      '<a class="btn btn-secondary btn-small gallery-try" href="studio.html#model=' + p.id + '"></a>';
    p.el = card;
    reveal(card);
    return card;
  }
  function modelText(list) {
    list.forEach(function (p) {
      if (!p.el) return;
      p.el.querySelector(".gallery-title").textContent = t("preset." + p.id, p.ar);
      p.el.querySelector(".gallery-category").textContent = label("fabric", find(D.FABRICS, p.st.fabric)) + " · " + label("color", find(D.COLORS, p.st.color));
      p.el.querySelector(".gallery-try").textContent = t("gallery.try", "جرّبي هذا الموديل");
    });
  }

  window.Kadi = { t: t, find: find, $: $, label: label, draw: draw, FULL: FULL, waUrl: waUrl, modelCard: modelCard, modelText: modelText, reveal: reveal };
})();
