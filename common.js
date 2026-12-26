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
  function reveal(el) { if (io) io.observe(el); else el.classList.add("visible"); setTimeout(function () { el.classList.add("visible"); }, 3000); } // safety net: nothing stays faded on a slow phone
  document.querySelectorAll(".fade-in-section").forEach(reveal);

  /* model cards (home and gallery) */
  function modelNo(p) { var n = p.no || 0; return n < 10 ? "0" + n : "" + n; }
  function catOf(p) { return find(D.CATS, (p.cats || [])[0]) || D.CATS[0]; }
  function modelCard(p) {
    var cat = catOf(p), card = document.createElement("article");
    card.className = "gallery-card fade-in-section";
    var thumb = p.thumb || (p.img ? p.img + ".webp" : "");
    var box = thumb
      ? '<button type="button" class="gallery-img-box photo"><span class="gallery-tag kw">' + cat.kw + '</span>' +
        '<img alt="" loading="lazy" decoding="async"><span class="gallery-zoom"></span></button>'
      : '<div class="gallery-img-box"><span class="gallery-tag kw">' + cat.kw + '</span>' + draw(p.st, FULL, 2) + '</div>';
    card.innerHTML = box +
      '<div class="gallery-info"><h3 class="gallery-title"></h3><span class="gallery-category"></span></div>' +
      '<a class="btn btn-secondary btn-small gallery-try" href="studio.html#edit=' + p.id + '"></a>';
    if (thumb) {
      var bx = card.querySelector(".gallery-img-box");
      bx.style.setProperty("--bg", "url(" + thumb + ")");
      card.querySelector("img").src = thumb;
      bx.addEventListener("click", function (e) { openModel(p, e.currentTarget); });
    }
    p.el = card;
    reveal(card);
    return card;
  }
  function modelText(list) {
    list.forEach(function (p) {
      if (!p.el) return;
      var name = t("preset." + p.id, p.ar);
      p.el.querySelector(".gallery-title").textContent = name;
      p.el.querySelector(".gallery-category").textContent = p.st
        ? label("fabric", find(D.FABRICS, p.st.fabric)) + " · " + label("color", find(D.COLORS, p.st.color))
        : (p.cats || []).map(function (id) { var c = find(D.CATS, id); return c ? t("cat." + id, c.ar) : ""; }).join(" · ");
      p.el.querySelector(".gallery-try").textContent = t("gallery.edit", "عدّلي هذا الموديل");
      var z = p.el.querySelector(".gallery-zoom"), im = p.el.querySelector(".gallery-img-box img");
      if (z) z.textContent = t("gallery.details", "التفاصيل");
      if (im) im.alt = name;
    });
  }

  /* enlarged view of a photo model: the full design board, an order button and a link to the studio */
  var lb = null, lbOpener = null;
  function closeModel() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    if (lbOpener && lbOpener.focus) lbOpener.focus();
  }
  function openModel(p, opener) {
    if (!lb) {
      lb = document.createElement("div");
      lb.className = "lb"; lb.hidden = true;
      lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
      lb.innerHTML =
        '<div class="lb-panel"><button type="button" class="lb-close" aria-label="إغلاق">&times;</button>' +
        '<div class="lb-img"><img alt=""></div>' +
        '<div class="lb-side"><span class="lb-num kw"></span><h3 class="lb-title"></h3><p class="lb-note"></p>' +
        '<a class="btn btn-primary lb-order" target="_blank" rel="noopener"></a>' +
        '<a class="btn btn-secondary lb-edit"></a><a class="lb-try"></a></div></div>';
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-close")) closeModel(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModel(); });
    }
    var name = t("preset." + p.id, p.ar), no = modelNo(p);
    lbOpener = opener || null;
    lb.querySelector(".lb-img img").src = p.board || (p.img + "-board.webp");
    lb.querySelector(".lb-img img").alt = name;
    lb.querySelector(".lb-num").textContent = "No. " + no;
    lb.querySelector(".lb-title").textContent = name;
    lb.querySelector(".lb-note").textContent = t("gallery.note", "من أعمال الخياطة. أُعيد تنسيق المشهد ليتوحّد شكل الصور، وقد يختلف اللون أو التفصيل قليلًا عن القطعة الأصلية. القماش واللون والمقاسات نتفق عليها عند الطلب.");
    var o = lb.querySelector(".lb-order");
    o.textContent = t("gallery.order", "اطلبي هذا الموديل");
    o.href = waUrl(t("gallery.order.a", "مرحبًا، أعجبني الموديل رقم ") + no + " «" + name + "» " +
      t("gallery.order.b", "من معرض كادي، وأرغب بتفصيل مثله. هل يمكن أن نتفق على القماش والمقاسات؟"));
    var ed = lb.querySelector(".lb-edit");
    ed.textContent = t("gallery.edit", "عدّلي هذا الموديل");
    ed.href = "studio.html#edit=" + p.id;
    var tr = lb.querySelector(".lb-try");
    tr.textContent = p.st ? t("gallery.try", "صمّمي شبهه في الاستوديو") : t("gallery.try2", "ابدئي تصميمك في الاستوديو");
    tr.href = p.st ? "studio.html#model=" + p.id : "studio.html";
    lb.hidden = false;
    document.body.classList.add("lb-open");
    lb.querySelector(".lb-close").focus();
  }

  window.Kadi = { t: t, find: find, $: $, label: label, draw: draw, FULL: FULL, waUrl: waUrl, modelCard: modelCard, modelText: modelText, reveal: reveal };
})();
