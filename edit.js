/* Studio, second mode: "عدّلي موديلًا".
   The customer picks a photo from أعمالنا, chooses changes (colour, sleeve, neckline, length, fabric) and/or writes a short request,
   and the Worker (POST /edit) redraws the photo with those changes. Before and after are shown side by side. */
(function () {
  "use strict";
  var CFG = window.KADI_CONFIG || {}, K = window.Kadi, D = window.KADI_DATA, G = window.KadiGallery, $ = K.$, t = K.t, find = K.find, label = K.label;
  if (!$("editPane")) return;
  var AI = K.ai || {}, EN = AI.EN || {}, COLOR_EN = AI.COLOR_EN || {}, FAB_LOOK = AI.FAB_LOOK || {};

  /* ---------- the two modes ---------- */
  var tabBuild = $("tabBuild"), tabEdit = $("tabEdit"), buildPane = $("buildPane"), editPane = $("editPane");
  function setMode(mode, keepHash) {
    var edit = mode === "edit";
    buildPane.hidden = edit; editPane.hidden = !edit;
    tabBuild.setAttribute("aria-selected", edit ? "false" : "true");
    tabEdit.setAttribute("aria-selected", edit ? "true" : "false");
    document.body.classList.toggle("mode-edit", edit);
    if (!keepHash) { try { history.replaceState(null, "", edit ? "#edit" : location.pathname + location.search); } catch (e) { /* ignore */ } }
    if (edit && !models.length) start();
  }
  tabBuild.addEventListener("click", function () { setMode("build"); });
  tabEdit.addEventListener("click", function () { setMode("edit"); });

  /* ---------- state ---------- */
  var models = [], cur = null, cat = "color", picks = {}, busy = false;
  var CATS = [
    { key: "color", ar: "اللون", opts: D.COLORS.filter(function (c) { return c.hex; }), phrase: function (o) { return "Change the colour of the whole dress to " + (COLOR_EN[o.id] || o.ar) + " (hex " + o.hex.toUpperCase() + "), keeping the same lightness and saturation as that colour."; } },
    { key: "sleeve", ar: "الكم", opts: D.SLEEVE, phrase: function (o) { return "Change the sleeves to: " + EN.sleeve[o.id] + "."; } },
    { key: "neck", ar: "الرقبة", opts: D.NECK, phrase: function (o) { return "Change the neckline to: " + EN.neck[o.id] + "."; } },
    { key: "len", ar: "الطول", opts: D.LENGTHS, phrase: function (o) { return "Change the length of the dress to: " + EN.len[o.id] + "."; } },
    { key: "fabric", ar: "القماش", opts: D.FABRICS, phrase: function (o) { return "Change the fabric of the dress to: " + FAB_LOOK[o.id] + "."; } }
  ];
  function catOf(key) { return CATS.filter(function (c) { return c.key === key; })[0]; }
  function optOf(c) { var id = picks[c.key]; return id ? find(c.opts, id) : null; }
  function name(p) { return t("preset." + p.id, p.ar); }
  function no(p) { var n = p.no || 0; return n < 10 ? "0" + n : "" + n; }

  /* ---------- model picker ---------- */
  var pickEl = $("edPick"), srcImg = $("edSrc"), outFig = $("edOutFig"), outImg = $("edOut"), statusEl = $("edStatus");
  function drawPicker() {
    pickEl.innerHTML = "";
    models.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "ep-item"; b.setAttribute("role", "option");
      b.innerHTML = '<img alt="" loading="lazy" decoding="async"><span class="ep-no"></span>';
      b.querySelector("img").src = p.thumb;
      b.querySelector(".ep-no").textContent = no(p);
      b.setAttribute("aria-label", name(p));
      b.addEventListener("click", function () { select(p, true); });
      pickEl.appendChild(b); p.edBtn = b;
    });
  }
  function select(p, scroll) {
    cur = p;
    models.forEach(function (m) { if (m.edBtn) { var on = m === p; m.edBtn.setAttribute("aria-selected", on ? "true" : "false"); } });
    if (scroll && p.edBtn && p.edBtn.scrollIntoView) p.edBtn.scrollIntoView({ block: "nearest", inline: "center" });
    srcImg.src = p.thumb; srcImg.alt = name(p);
    $("edCur").textContent = "No. " + no(p) + " · " + name(p);
    outFig.hidden = true; $("edSave").hidden = true; statusEl.textContent = "";
    document.body.classList.remove("ed-done");
    update();
  }

  /* ---------- the change buttons ---------- */
  var catsEl = $("edCats"), panelEl = $("edPanel"), sumEl = $("edSum"), noteEl = $("edNote");
  function drawCats() {
    catsEl.innerHTML = "";
    CATS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pill-btn ec-cat"; b.setAttribute("role", "tab");
      b.addEventListener("click", function () { cat = c.key; drawCats(); drawPanel(); });
      var o = optOf(c);
      b.setAttribute("aria-selected", c.key === cat ? "true" : "false");
      b.classList.toggle("set", !!o);
      b.textContent = c.ar;
      if (o) { var d = document.createElement("span"); d.className = "ec-dot"; d.setAttribute("aria-hidden", "true"); b.appendChild(d); }
      catsEl.appendChild(b);
    });
  }
  function drawPanel() {
    var c = catOf(cat);
    panelEl.innerHTML = "";
    panelEl.className = "edit-panel" + (c.key === "color" ? " is-color" : "");
    c.opts.forEach(function (o) {
      var b = document.createElement("button"), on = picks[c.key] === o.id, nm = label(c.key, o);
      b.type = "button";
      if (c.key === "color") { b.className = "swatch-lg"; b.style.background = o.hex; b.title = nm; b.setAttribute("aria-label", nm); }
      else { b.className = "pill-btn"; b.textContent = nm; }
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () {
        if (picks[c.key] === o.id) delete picks[c.key]; else picks[c.key] = o.id;
        drawCats(); drawPanel(); update();
      });
      panelEl.appendChild(b);
    });
  }

  function changeList() { return CATS.filter(function (c) { return optOf(c); }); }
  function messageText() {
    var lines = [t("ed.msg.a", "مرحبًا، أعجبني الموديل رقم ") + no(cur) + " «" + name(cur) + "» " + t("ed.msg.b", "من معرض كادي، وأرغب بتفصيل مثله مع التعديلات التالية:")];
    changeList().forEach(function (c) { lines.push("• " + c.ar + ": " + label(c.key, optOf(c))); });
    var note = noteEl.value.trim();
    if (note) lines.push("• " + t("ed.msg.note", "ملاحظاتي") + ": " + note);
    if (!changeList().length && !note) lines.push("• " + t("ed.msg.none", "بدون تعديلات، أريده كما هو"));
    if (!outFig.hidden) lines.push(t("ed.msg.pic", "(أرفقت صورة تقريبية للتعديل)"));
    lines.push("", t("ed.msg.end", "هل يمكن أن نتفق على القماش والمقاسات؟"));
    if ($("edName").value.trim()) lines.push("", t("msg.name", "الاسم") + ": " + $("edName").value.trim());
    return lines.join("\n");
  }
  function update() {
    var ch = changeList();
    sumEl.textContent = ch.length
      ? t("ed.sum", "تعديلاتك") + ": " + ch.map(function (c) { return c.ar + " ← " + label(c.key, optOf(c)); }).join("، ")
      : t("ed.sum.none", "لم تختاري تعديلًا بعد. اختاري من الأزرار أو اكتبي طلبك.");
    $("edCount").textContent = noteEl.value.length + "/200";
    if (cur) {
      var m = messageText();
      $("edMsg").value = m; $("edWa").href = K.waUrl(m);
    }
  }
  noteEl.addEventListener("input", update);
  $("edName").addEventListener("input", update);

  /* ---------- turn the photo into the pictures the Worker needs ---------- */
  function loadBitmap(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("image " + r.status); return r.blob(); }).then(function (b) {
      if (window.createImageBitmap) return createImageBitmap(b);
      return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = URL.createObjectURL(b); });
    });
  }
  function jpeg(bmp, w, h, q) {
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, 0, 0, w, h);
    return cv.toDataURL("image/jpeg", q);
  }
  function prepare(bmp) {
    var iw = bmp.width, ih = bmp.height;
    var s = Math.min(1, Math.sqrt(430000 / (iw * ih)), 960 / ih);
    var w = Math.max(256, Math.floor(iw * s / 16) * 16), h = Math.max(256, Math.floor(ih * s / 16) * 16);
    var k = 512 / Math.max(iw, ih), sw = Math.round(iw * k), sh = Math.round(ih * k);
    return { w: w, h: h, image: jpeg(bmp, w, h, 0.9), small: jpeg(bmp, sw, sh, 0.9) };
  }

  /* ---------- ask for the edit ---------- */
  function setBusy(on) { busy = on; $("edGo").disabled = on; }
  $("edGo").addEventListener("click", function () {
    if (busy || !cur) return;
    var ch = changeList(), note = noteEl.value.trim();
    if (!ch.length && !note) { statusEl.textContent = t("ed.need", "اختاري تعديلًا واحدًا على الأقل، أو اكتبي طلبك."); return; }
    var tr = K.triesLeft();
    if (tr.left <= 0) { statusEl.textContent = t("real.limit", "استخدمتِ محاولات اليوم. جرّبي غدًا، أو أرسلي الطلب كما هو."); return; }
    setBusy(true); statusEl.textContent = t("ed.wait", "جارٍ تعديل الصورة، قد يستغرق نصف دقيقة...");
    var base = String(CFG.aiEndpoint || "").replace(/\/+$/, "");
    loadBitmap(cur.thumb).then(function (bmp) {
      if (!base) return new Promise(function (r) { setTimeout(function () { r({ image: jpeg(bmp, bmp.width, bmp.height, 0.9), demo: true }); }, 900); });
      var pre = prepare(bmp);
      var body = { image: pre.image, small: pre.small, w: pre.w, h: pre.h, note: note, changes: ch.map(function (c) { return c.phrase(optOf(c)); }) };
      return fetch(base + "/edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (r) {
        if (!r.ok) return r.text().then(function (tx) { throw new Error("http " + r.status + " " + tx.slice(0, 160)); });
        return r.json();
      });
    }).then(function (res) {
      if (!res || !res.image) throw new Error("no image");
      if (!res.demo) tr.use();
      outImg.src = res.image; outFig.hidden = false;
      $("edTag").textContent = res.demo ? t("real.demo", "نموذج تجريبي") : t("real.approx", "صورة تقريبية");
      var sv = $("edSave"); sv.href = res.image; sv.hidden = false; sv.download = "kadi-" + no(cur) + (res.image.slice(11, 14) === "png" ? ".png" : ".jpg");
      document.body.classList.add("ed-done");
      statusEl.textContent = res.demo ? t("ed.demo", "هذا عرض تجريبي لطريقة العمل. ستظهر هنا صورة معدّلة عند ربط خدمة الذكاء الصناعي.") : t("ed.done", "هذه صورة تقريبية. إن أعجبتك احفظيها وأرفقيها مع رسالة واتساب.");
      update();
      if (outFig.scrollIntoView && window.matchMedia && matchMedia("(max-width: 900px)").matches) outFig.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }).catch(function (err) {
      if (window.console) console.error("KADI edit service:", err);
      statusEl.textContent = t("ed.err", "تعذّر تعديل الصورة الآن. يمكنك إرسال الطلب كما هو وستفهمه الخياطة.") +
        (CFG.aiDebug ? "  [" + String(err && err.message || err).slice(0, 200) + "]" : "");
    }).then(function () { setBusy(false); });
  });

  var copyBtn = $("edCopy");
  copyBtn.addEventListener("click", function () {
    var msg = $("edMsg"), original = copyBtn.textContent;
    function done() { copyBtn.textContent = t("send.copied", "تم النسخ"); setTimeout(function () { copyBtn.textContent = original; }, 1800); }
    function fallback() { msg.removeAttribute("readonly"); msg.select(); try { document.execCommand("copy"); done(); } catch (e) { /* nothing else to try */ } msg.setAttribute("readonly", ""); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg.value).then(done, fallback); else fallback();
  });

  /* ---------- start: models from the gallery (saved copy first, then the server) ---------- */
  function setModels(list, keepId) {
    models = list.filter(function (p) { return p.thumb; });
    drawPicker();
    var pre = keepId && models.filter(function (p) { return p.id === keepId; })[0];
    select(pre || models[0], !!pre);
  }
  function wantedId() { var m = /(?:^|[#&])edit=([\w-]+)/.exec(location.hash); return m ? m[1] : null; }
  function start() {
    drawCats(); drawPanel();
    setModels(G.merge(G.cached()), wantedId());
    if (G.enabled) {
      G.fetchRemote().then(function (j) {
        var list = G.merge(j);
        if (G.signature(list) !== G.signature(models)) setModels(list, cur && cur.id);
      }).catch(function () { /* offline or not set up: keep what is shown */ });
    }
  }

  document.addEventListener("kadi:lang", function () { if (cur) { drawCats(); drawPanel(); update(); } });
  window.addEventListener("hashchange", function () {
    if (/(?:^|[#&])edit(?:=|$|&)/.test(location.hash)) { setMode("edit", true); var id = wantedId(), p = id && models.filter(function (m) { return m.id === id; })[0]; if (p) select(p, true); }
  });
  if (/(?:^|[#&])edit(?:=|$|&)/.test(location.hash)) setMode("edit", true);
})();
