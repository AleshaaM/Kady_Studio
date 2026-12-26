/* KADI design studio page */
(function () {
  "use strict";
  var CFG = window.KADI_CONFIG || {}, K = window.Kadi, D = window.KADI_DATA, $ = K.$, t = K.t, find = K.find, label = K.label, draw = K.draw, FULL = K.FULL, waUrl = K.waUrl;
  var NECK = D.NECK, SLEEVE = D.SLEEVE, SKIRT = D.SKIRT, LENGTHS = D.LENGTHS, WAIST = D.WAIST, FABRICS = D.FABRICS, COLORS = D.COLORS;

  var S = { neck: "round", sleeve: "balloon", skirt: "klosh", len: "ankle", color: "babypink", fabric: "satin", belt: "band", puff: false, sruffle: false, pleats: false, buttons: false, trim: false, coat: false };

  var GROUPS = [
    { key: "neck", ar: "قصّة الرقبة", kw: "Neckline", opts: NECK, th: 74, vb: function () { return [100, 44, 200, 150]; } },
    { key: "sleeve", ar: "الكم", kw: "Sleeve", opts: SLEEVE, th: 92, vb: function () { return [20, 60, 360, 300]; } },
    { key: "skirt", ar: "شكل التنورة", kw: "Skirt", opts: SKIRT, th: 100, vb: function () { return [10, 236, 380, window.KadiDress.LEN[S.len] + 34 - 236]; } },
    { key: "len", ar: "الطول", kw: "Length", opts: LENGTHS, th: 108, vb: function () { return FULL; } },
    { key: "belt", ar: "الخصر", kw: "Waist", opts: WAIST, th: 64, vb: function () { return [100, 196, 200, 120]; } }
  ];

  var groupsEl = $("studioGroups");
  GROUPS.forEach(function (g) {
    var sec = document.createElement("div");
    sec.innerHTML = '<span class="control-group-title"><span class="g-title"></span> <span class="kw-inline">' + g.kw + '</span> <span class="cur"></span></span><div class="opt-grid"></div>';
    var grid = sec.querySelector(".opt-grid");
    g.titleEl = sec.querySelector(".g-title");
    g.cur = sec.querySelector(".cur");
    g.btns = g.opts.map(function (o) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "opt"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="th" style="--th:' + g.th + 'px"></span><span class="lbl"></span>';
      b.addEventListener("click", function () { S[g.key] = o.id; sync(); });
      grid.appendChild(b);
      return b;
    });
    groupsEl.appendChild(sec);
  });

  function makePills(el, items, groupKey, onPick) {
    return items.map(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pill-btn";
      b.addEventListener("click", function () { onPick(it); sync(); });
      el.appendChild(b);
      return { b: b, it: it };
    });
  }
  var fabricPills = makePills($("studioFabrics"), FABRICS, "fabric", function (it) { S.fabric = it.id; });
  var extraItems = [
    { id: "puff", ar: "كتف منفوش" }, { id: "sruffle", ar: "كشكشة عند الكتف" }, { id: "pleats", ar: "طيّات عند الصدر" },
    { id: "buttons", ar: "أزرار أمامية" }, { id: "trim", ar: "خرز وتطريز" }, { id: "coat", ar: "معطف مفتوح فوق الفستان" }
  ];
  var extraPills = makePills($("studioExtras"), extraItems, "extra", function (it) { S[it.id] = !S[it.id]; });

  var swBtns = COLORS.map(function (c) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "swatch-lg" + (c.hex ? "" : " none");
    if (c.hex) b.style.background = c.hex;
    b.addEventListener("click", function () { S.color = c.id; sync(); });
    $("studioColors").appendChild(b);
    return b;
  });

  var msgEl = $("studioMsg"), nameEl = $("custName"), notesEl = $("custNotes");

  function buildMessage() {
    var c = find(COLORS, S.color), extras = [];
    extraItems.forEach(function (x) { if (S[x.id]) extras.push(t("extra." + x.id, x.ar)); });
    var lines = [
      t("msg.intro", "مرحبًا، أريد تفصيل فستان بالمواصفات التالية:"),
      "• " + t("msg.neck", "الرقبة") + ": " + label("neck", find(NECK, S.neck)),
      "• " + t("msg.sleeve", "الكم") + ": " + label("sleeve", find(SLEEVE, S.sleeve)),
      "• " + t("msg.skirt", "التنورة") + ": " + label("skirt", find(SKIRT, S.skirt)) + "، " + label("len", find(LENGTHS, S.len)),
      "• " + t("msg.waist", "الخصر") + ": " + label("belt", find(WAIST, S.belt)),
      "• " + t("msg.fabric", "القماش") + ": " + label("fabric", find(FABRICS, S.fabric)),
      "• " + t("msg.color", "اللون") + ": " + (c.hex ? label("color", c) : t("msg.nocolor", "لم أحدد لونًا بعد")),
      "• " + t("msg.extras", "الإضافات") + ": " + (extras.length ? extras.join("، ") : t("msg.none", "بدون"))
    ];
    if ($("realFrame") && !$("realFrame").hidden) lines.push("• " + t("msg.pic", "أرفقت صورة تقريبية للفستان"));
    if (notesEl.value.trim()) lines.push("• " + t("msg.notes", "ملاحظات") + ": " + notesEl.value.trim());
    if (nameEl.value.trim()) lines.push("", t("msg.name", "الاسم") + ": " + nameEl.value.trim());
    return lines.join("\n");
  }

  function sync() {
    $("studioStage").innerHTML = draw(S, FULL, 2.2);

    GROUPS.forEach(function (g) {
      g.titleEl.textContent = t("studio.g." + g.key, g.ar);
      g.opts.forEach(function (o, i) {
        var on = S[g.key] === o.id, b = g.btns[i];
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.querySelector(".lbl").textContent = label(g.key, o);
        var st = {}; Object.keys(S).forEach(function (k) { st[k] = S[k]; });
        st[g.key] = o.id;
        var vb = g.vb();
        b.querySelector(".th").innerHTML = draw(st, vb, Math.round(1.5 * vb[3] / g.th * 10) / 10);
        if (on) g.cur.textContent = label(g.key, o);
      });
    });

    var swHex = find(COLORS, S.color).hex;
    fabricPills.forEach(function (x) {
      x.b.innerHTML = window.KadiDress.swatch(x.it.id, swHex) + "<span></span>";
      x.b.lastChild.textContent = label("fabric", x.it);
      x.b.setAttribute("aria-pressed", S.fabric === x.it.id ? "true" : "false");
    });
    extraPills.forEach(function (x) {
      x.b.textContent = t("extra." + x.it.id, x.it.ar);
      x.b.setAttribute("aria-pressed", S[x.it.id] ? "true" : "false");
    });
    swBtns.forEach(function (b, i) {
      var c = COLORS[i], name = label("color", c);
      b.title = name; b.setAttribute("aria-label", name);
      b.setAttribute("aria-pressed", S.color === c.id ? "true" : "false");
    });

    var curColor = label("color", find(COLORS, S.color));
    $("curFabric").textContent = label("fabric", find(FABRICS, S.fabric));
    $("curColor").textContent = curColor;
    $("studioBadge").textContent = label("skirt", find(SKIRT, S.skirt)) + " · " + label("len", find(LENGTHS, S.len)) + " · " + curColor;

    var m = buildMessage();
    msgEl.value = m;
    $("waSend").href = waUrl(m);
  }

  /* ---------- realistic preview (AI) ---------- */
  var EN = {
    neck: { round: "round neckline", square: "square neckline", v: "V-neckline with a narrow flat band along the edge (no collar, no lapels, no crossover)", high: "high neckline", band: "mandarin band collar with front placket", wrap: "wrap-over neckline crossing at the front", lapel: "shawl collar" },
    sleeve: { none: "sleeveless", short: "short sleeves", three: "three-quarter sleeves", long: "fitted long sleeves", balloon: "long balloon sleeves, full at the upper arm and gathered into a fitted cuff", balloonruf: "long balloon sleeves ending in a wide ruffled cuff with a scalloped edge", tier: "long sleeves with two scalloped ruffle tiers, one flounce at the elbow and one at the wrist cuff", widecuff: "long sleeves with wide cuffs", bell: "bell sleeves", bellscallop: "bell sleeves with scalloped edge", angel: "wide angel sleeves" },
    skirt: { straight: "straight pencil skirt", aline: "A-line skirt", klosh: "full flared circle skirt", gather: "gathered full skirt", tiered: "skirt with three horizontal tiers (two seams), each tier fuller than the one above" },
    len: { knee: "knee length", mid: "below the knee, mid-calf length", ankle: "ankle length" },
    belt: { none: "no belt", band: "fitted waistband", tie: "tie belt with a bow", buckle: "belt with a buckle", wide: "wide belt" },
    fabric: { satin: "satin with a soft sheen", cotton: "cotton", crepe: "matte crepe", chiffon: "flowing chiffon", linen: "linen", velvet: "velvet", tulle: "tulle", jacquard: "jacquard with a woven floral pattern", organza: "organza", sequin: "sequined fabric" },
    color: { }
  };
  var EXTRA_EN = { puff: "puffed shoulders", sruffle: "ruffle at the shoulder", pleats: "pleats on the bodice", buttons: "front buttons", trim: "beaded trim details", coat: "open duster coat layer over the dress" };

  // Colour words the image model understands (it does not understand hex codes or our internal ids)
  var COLOR_EN = { babypink: "soft baby pink", rosegold: "dusty rose pink, a muted pinkish beige", terracotta: "terracotta, a warm brick orange-red", mint: "soft pastel mint green", lavender: "pale lavender lilac", beige: "light cream beige", taupe: "warm taupe, a greyish light brown", grey: "medium grey", wine: "wine burgundy, a dark red with a purple tint", red: "strong crimson red", purple: "medium amethyst purple", navy: "navy blue, a saturated medium-dark blue", royal: "vivid royal cobalt blue", teal: "saturated teal, a clear blue-green", emerald: "dark emerald green", olive: "olive green, a yellowish dark green", black: "black", bronze: "golden bronze, a warm ochre brown-gold", champagne: "champagne, a pale warm beige gold", sage: "soft sage green, a muted greyish green", mauve: "dusty mauve, a muted greyish purple-pink", berry: "deep berry magenta, a dark raspberry pink-red", plum: "deep plum, a dark purple aubergine", slate: "slate petrol blue-green, a muted grey teal", midnight: "midnight navy blue, almost black-blue" };
  var FAB_LOOK = { satin: "smooth satin with a soft sheen", cotton: "plain cotton with a fine matte weave", crepe: "matte crepe with a fine grain", chiffon: "light semi-sheer flowing chiffon", linen: "linen with a visible slubby weave", velvet: "soft velvet with a plush pile", tulle: "fine net tulle", organza: "crisp sheer organza with a delicate shimmer", sequin: "fabric covered all over in small round sequins that catch the light", jacquard: "printed fabric with a flat pattern of small light four-petal flowers evenly repeated across the whole dress (a flat print, not embroidery, not lace, no raised texture)" };

  // Neutral colours drift easily towards green or yellow, so say what they must not become
  var NEUTRAL = { taupe: "The colour is a neutral grey-brown with no green, olive or yellow tint.", grey: "The grey is neutral with no colour tint.", beige: "The beige is a light neutral cream with no green tint.", champagne: "The champagne is a pale warm beige gold with no green tint.", mauve: "The mauve is a greyish purple-pink with no blue tint." };

  // The sketch carries the shape; the words carry construction details, fabric and an exact colour
  function aiPrompt() {
    var c = find(COLORS, S.color), ex = [];
    extraItems.forEach(function (x) { if (S[x.id]) ex.push(EXTRA_EN[x.id]); });
    var name = c.hex ? COLOR_EN[c.id] : "soft cream", hex = c.hex ? " (hex " + c.hex.toUpperCase() + ")" : "";
    var colorRule = NEUTRAL[S.color] ? NEUTRAL[S.color] + " " : "";
    var neckRule = S.neck === "v" ? "Do not turn the V-neckline into a wrap or crossover neckline. " : (S.neck === "wrap" ? "The wrap-over neckline crosses at the front exactly as drawn. " : "");
    return "Image 0 is the primary garment design reference. Treat it as a technical garment specification, not as artistic inspiration. " +
      "Transform it into a realistic full-length studio fashion photograph. " +
      "Preserve the garment's construction exactly as drawn in Image 0: the " + EN.neck[S.neck] + "; the " + EN.sleeve[S.sleeve] +
      "; the waist: " + EN.belt[S.belt] + "; the " + EN.skirt[S.skirt] + ", " + EN.len[S.len] + (ex.length ? "; also " + ex.join(", ") : "") + ". " +
      neckRule + colorRule +
      "Keep belts, bows and waist details in their original positions. Do not add buttons, belts, bows, ruffles or embroidery anywhere that Image 0 does not show them; front buttons stop where they stop in the drawing. Maintain the original sleeve openings, hem shapes and skirt volume. " +
      "Colour: the whole garment is exactly " + name + hex + ", the same colour as the sketch with the same lightness and saturation. " +
      "Fabric: " + FAB_LOOK[S.fabric] + ". Preserve printed patterns as prints. " +
      "Only add realistic fabric folds, soft professional studio lighting and natural draping. " +
      "Adult fashion model standing naturally, front-facing, plain light neutral background. " +
      "Prioritize construction accuracy over creative interpretation.";
  }

  // Turns the on-screen sketch into a PNG (the AI uses it as a reference for the cut)
  function sketchPng() {
    return new Promise(function (resolve, reject) {
      var svg = $("studioStage").querySelector("svg").cloneNode(true);
      var live = $("studioStage").querySelectorAll("svg *"), copy = svg.querySelectorAll("*");
      var props = ["fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "stroke-opacity", "opacity"];
      live.forEach(function (el, i) {
        var cs = getComputedStyle(el), st = "";
        props.forEach(function (p) { st += p + ":" + cs.getPropertyValue(p) + ";"; });
        copy[i].setAttribute("style", st);
      });
      svg.insertAdjacentHTML("afterbegin", window.KadiDress.defs());
      svg.setAttribute("width", 304); svg.setAttribute("height", 496);
      var bg = '<rect x="0" y="30" width="400" height="660" fill="#fff"/>';
      svg.querySelector("defs").insertAdjacentHTML("afterend", bg);
      var img = new Image();
      img.onload = function () {
        var cv = document.createElement("canvas"); cv.width = 304; cv.height = 496;
        cv.getContext("2d").drawImage(img, 0, 0, 304, 496);
        resolve(cv.toDataURL("image/png"));
      };
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    });
  }

  function triesLeft() {
    var lim = (window.KADI_CONFIG && KADI_CONFIG.aiDailyLimit) || 5, day = new Date().toISOString().slice(0, 10), used = 0;
    try { var r = JSON.parse(localStorage.getItem("kadi.ai") || "{}"); if (r.day === day) used = r.n; } catch (e) { /* storage unavailable */ }
    return { left: Math.max(0, lim - used), use: function () { try { localStorage.setItem("kadi.ai", JSON.stringify({ day: day, n: used + 1 })); } catch (e) { /* ignore */ } } };
  }

  var realBtn = $("realBtn"), realStatus = $("realStatus"), realFrame = $("realFrame"), realImg = $("realImg"), realSave = $("realSave"), realTag = $("realTag");
  var realSpec = "";

  function showReal(src, demo) {
    realImg.src = src; realFrame.hidden = false;
    realTag.textContent = demo ? t("real.demo", "نموذج تجريبي") : t("real.approx", "صورة تقريبية");
    realSave.href = src; realSave.hidden = false;
    realSpec = msgEl.value;
    msgEl.value = buildMessage();
  }

  realBtn.addEventListener("click", function () {
    var cfg = window.KADI_CONFIG || {}, tr = triesLeft();
    if (tr.left <= 0) { realStatus.textContent = t("real.limit", "استخدمتِ محاولات اليوم. جرّبي غدًا، أو أرسلي التصميم كما هو."); return; }
    realBtn.disabled = true; realStatus.textContent = t("real.wait", "جارٍ الرسم، قد يستغرق نصف دقيقة...");
    sketchPng().then(function (png) {
      if (!cfg.aiEndpoint) {
        // demo mode: no AI service connected yet, show the sketch itself so the flow can be tried
        return new Promise(function (r) { setTimeout(function () { r({ image: png, demo: true }); }, 900); });
      }
      return fetch(cfg.aiEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: aiPrompt(), sketch: png }) })
        .then(function (r) {
          if (!r.ok) return r.text().then(function (tx) { throw new Error("http " + r.status + " " + tx.slice(0, 160)); });
          return r.json();
        });
    }).then(function (res) {
      if (!res || !res.image) throw new Error("no image");
      if (!res.demo) tr.use();
      showReal(res.image, !!res.demo);
      realStatus.textContent = res.demo ? t("real.demo.note", "هذا عرض تجريبي لطريقة العمل. سيظهر هنا رسم واقعي عند ربط خدمة الذكاء الصناعي.") : t("real.done", "هذه صورة تقريبية. إن أعجبتك احفظيها وأرفقيها مع رسالة واتساب.");
    }).catch(function (err) {
      if (window.console) console.error("KADI image service:", err);
      realStatus.textContent = t("real.err", "تعذّر الرسم الآن. يمكنك إرسال التصميم كما هو وستفهمه الخياطة.") +
        (cfg.aiDebug ? "  [" + String(err && err.message || err).slice(0, 200) + "]" : "");
    }).then(function () { realBtn.disabled = false; });
  });

  nameEl.addEventListener("input", sync);
  notesEl.addEventListener("input", sync);

  var copyBtn = $("copyMsg");
  copyBtn.addEventListener("click", function () {
    var original = copyBtn.innerHTML;
    function done() { copyBtn.textContent = t("send.copied", "تم النسخ"); setTimeout(function () { copyBtn.innerHTML = t("send.copy", original); }, 1800); }
    function fallback() {
      msgEl.removeAttribute("readonly"); msgEl.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* nothing else to try */ }
      msgEl.setAttribute("readonly", "");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msgEl.value).then(done, fallback);
    else fallback();
  });

  // used by the "edit a model" mode (edit.js)
  K.triesLeft = triesLeft;
  K.ai = { EN: EN, COLOR_EN: COLOR_EN, FAB_LOOK: FAB_LOOK };

  /* ---------- open a gallery model: studio.html#model=id ---------- */
  function loadFromHash() {
    var m = /(?:^|[#&])model=([\w-]+)/.exec(location.hash);
    if (!m) return;
    var p = find(window.KADI_MODELS, m[1]);
    if (p) { Object.keys(p.st).forEach(function (k) { S[k] = p.st[k]; }); sync(); }
  }
  /* phone: a fixed bar jumps to the preview and the send box, and hides while those are on screen */
  (function () {
    var bar = $("studioBar"), seen = {};
    if (!bar || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      bar.classList.toggle("off", !!(seen.realBox || seen.sendBox));
    }, { threshold: 0.25 });
    io.observe($("realBox")); io.observe($("sendBox"));
  })();

  window.addEventListener("hashchange", loadFromHash);
  document.addEventListener("kadi:lang", sync);
  loadFromHash();
  sync();
})();
