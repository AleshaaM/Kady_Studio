/* ==========================================================
   Dress sketch engine: draws a flat technical sketch as SVG from a few choices.
   Used by the hero, the studio and the gallery.
   KadiDress.render(state, viewBox, strokeWidth)

   state = {
     neck:   round | square | v | high | band | wrap | lapel
     sleeve: none | short | three | long | balloon | balloonruf | tier | widecuff | bell | bellscallop | angel
     skirt:  straight | aline | klosh | gather | tiered
     len:    knee | mid | ankle
     belt:   none | band | tie | buckle | wide
     puff, sruffle, pleats, buttons, trim, coat: true/false
     fill:   hex colour or null (sketch only)
   }
   ========================================================== */
(function () {
  var CX = 200;
  var LEN = { knee: 440, mid: 540, ankle: 650 };
  var KF = { straight: 0, aline: .18, klosh: .31, gather: .24, tiered: .22 };

  function r(n) { return Math.round(n * 10) / 10; }
  function poly(a) { return "M" + a.map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" L"); }
  function lum(hex) {
    var n = parseInt(hex.slice(1), 16), R = n >> 16 & 255, G = n >> 8 & 255, B = n & 255;
    return (0.299 * R + 0.587 * G + 0.114 * B) / 255;
  }
  function mirror(g) { return '<g transform="translate(400 0) scale(-1 1)">' + g + "</g>"; }
  function P(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }

  /* ---------- necklines / collars ---------- */
  var NK = {
    round:  { seg: "C180,110 220,110 226,80", stitch: "M178,88 C184,117 216,117 222,88", btn: 118 },
    square: { seg: "L176,112 L224,112 L226,80", stitch: "M167,87 L167,119 L233,119 L233,87", btn: 126 },
    v:      { seg: "L200,140 L226,80", stitch: "M167,88 L200,152 L233,88", btn: 150 },
    high:   { seg: "L174,54 L226,54 L226,80", stitch: "M177,60 L223,60", btn: 94,
              extra: P("fd", "M174,80 Q200,86 226,80") },
    // stand collar with a split at the centre front and a placket
    band:   { seg: "L174,62 L195,62 L200,74 L205,62 L226,62 L226,80", stitch: "M177,67 L194,67 M206,67 L223,67", btn: 96,
              extra: P("fd", "M174,80 Q200,88 226,80") + P("fd", "M194,82 L194,250") + P("fd", "M206,82 L206,250") },
    // surplice / wrap front: one panel crosses over the other
    wrap:   { seg: "L214,172 L226,80", stitch: "M167,86 L207,177", btn: null,
              extra: P("ol", "M214,172 L240,248") +
                     P("fd", "M232,204 L238,246") + P("fd", "M224,214 L230,246") +
                     P("fd", "M166,214 L170,246") + P("fd", "M175,206 L178,246") },
    // shawl / folded V collar
    lapel:  { seg: "L200,172 L226,80", stitch: null, btn: null,
              extra: P("ol", "M174,80 L200,172 L226,80 L240,90 L204,190 L196,190 L160,90 Z") +
                     P("fd", "M200,172 L200,188") + P("st", "M168,92 L198,176 M232,92 L202,176") }
  };

  /* ---------- sleeves (left side, mirrored for the right) ---------- */
  var CAP = "C126,92 116,108 112,130", PUFF = "C112,74 94,98 102,134";
  var BCAP = "C120,90 102,108 98,142", BPUFF = "C108,70 84,98 90,146";
  var BALLOON_FD = ["M104,316 C96,270 100,220 112,170", "M112,318 C108,270 112,220 124,168", "M122,320 C122,270 128,220 136,170"];

  var SL = {
    short: { d: "M140,92 C128,92 118,102 114,120 L108,152 L147,162 Z", st: "M110,144 L147,154" },
    three: { d: "M140,92 " + CAP + " L103.6,250 L140,254 L148,175 Z", cap: CAP, puff: PUFF, st: "M106,238 L141,242" },
    long:  { d: "M140,92 " + CAP + " L98,330 L132,336 L148,175 Z", cap: CAP, puff: PUFF, st: "M99,320 L133,326" },
    balloon: {
      d: "M140,92 " + BCAP + " C88,200 78,258 90,298 L100,318 L99,338 L132,342 L132,322 C146,292 152,232 148,175 Z",
      cap: BCAP, puff: BPUFF, st: "M102,330 L131,334",
      fd: ["M100,318 L132,322"].concat(BALLOON_FD)
    },
    // balloon sleeve gathered into an elastic cuff with a small ruffle
    balloonruf: {
      d: "M140,92 " + BCAP + " C88,200 78,258 90,298 L100,318 L100,326 L88,344 Q94,352 102,346 T116,348 T132,352 L134,326 L132,322 C146,292 152,232 148,175 Z",
      cap: BCAP, puff: BPUFF, st: "M94,340 Q100,346 108,342 T122,344 T134,346",
      fd: ["M100,319 L132,323", "M100,324 L134,327"].concat(BALLOON_FD)
    },
    // fitted sleeve with a ruffled tier on the forearm and a ruffled cuff
    tier: {
      d: "M140,92 " + CAP + " C106,190 100,250 96,298 L98,320 L90,340 Q96,348 104,342 T118,344 T134,348 L134,326 L132,322 C140,280 144,226 148,175 Z",
      cap: CAP, puff: PUFF, st: "M92,336 Q98,342 106,338 T120,340 T134,342",
      over: ["M106,226 L98,262 Q104,272 112,264 T126,266 T140,268 L148,262 L143,228 Z"],
      fd: ["M110,230 L106,256", "M122,230 L121,260", "M134,230 L135,262", "M98,320 L132,324"]
    },
    // straight sleeve finished with a deep cuff band
    widecuff: {
      d: "M140,92 " + CAP + " L94,318 L90,348 L138,354 L140,322 L148,175 Z",
      cap: CAP, puff: PUFF, st: "M92,340 L139,346", fd: ["M94,318 L140,322"]
    },
    bell: {
      d: "M140,92 " + CAP + " L106,200 C92,260 70,300 60,322 Q96,340 132,324 C134,280 142,230 148,175 Z",
      cap: CAP, puff: PUFF, st: "M70,316 Q98,330 130,318",
      fd: ["M108,220 C98,262 86,300 76,330", "M122,232 C118,270 108,300 100,333"]
    },
    bellscallop: {
      d: "M140,92 " + CAP + " L106,200 C92,260 70,300 60,322 Q69,340 78,328 Q87,344 96,332 Q105,344 114,332 Q123,338 132,326 C134,280 142,230 148,175 Z",
      cap: CAP, puff: PUFF, st: "M68,314 Q98,326 130,316",
      fd: ["M108,220 C98,262 86,300 76,326", "M122,232 C118,270 108,300 100,328"]
    },
    // very wide draped sleeve with a scalloped edge
    angel: {
      d: "M140,92 C124,94 112,110 106,140 C90,200 58,270 40,324 Q50,342 62,332 Q74,346 86,334 Q98,346 110,334 Q122,344 134,330 L136,326 C140,280 144,226 148,175 Z",
      st: "M46,316 Q90,330 134,320",
      fd: ["M98,170 C84,230 62,286 52,326", "M116,196 C106,246 90,296 82,332"]
    }
  };

  /* ---------- bodice ---------- */
  function bodice(st) {
    var n = NK[st.neck];
    var d = "M140,92 L174,80 " + n.seg + " L260,92 L252,175 L246,250 L154,250 L148,175 Z";
    var o = P("ol", d);
    if (n.extra) o += n.extra;
    if (st.neck !== "wrap") o += P("fd", "M158,198 Q174,190 184,168") + P("fd", "M242,198 Q226,190 216,168");
    if (n.stitch) {
      o += P("st", n.stitch);
      if (st.trim) o += P("dt", n.stitch);
    }
    if (st.pleats) {
      for (var i = 0; i < 4; i++) {
        var a = [181 - i * 9, 100 + i * 4, 184 - i * 6, 246];
        o += P("fd", "M" + a[0] + "," + a[1] + " L" + a[2] + "," + a[3]) + P("fd", "M" + (400 - a[0]) + "," + a[1] + " L" + (400 - a[2]) + "," + a[3]);
      }
    }
    if (st.sruffle) {
      var ruf = P("ol", "M176,80 L144,92 L146,110 Q153,120 160,110 Q167,102 174,112 Q181,118 184,96 Z") +
                P("fd", "M156,86 L154,104") + P("fd", "M166,83 L165,102");
      o += ruf + mirror(ruf);
    }
    if (st.buttons && n.btn != null && !st.coat) {
      if (st.neck !== "band") o += P("fd", "M200," + n.btn + " L200,250");
      for (var y = n.btn + 12; y < 240; y += 24) o += '<circle class="bt" cx="200" cy="' + y + '" r="3.6"/>';
    }
    return o;
  }

  function sleeveG(st) {
    var s = SL[st.sleeve];
    if (!s) return "";
    var d = s.d, puff = st.puff && s.cap;
    if (puff) d = d.replace(s.cap, s.puff);
    var g = P("ol", d);
    (s.over || []).forEach(function (p) { g += P("ol", p); });
    (s.fd || []).forEach(function (p) { g += P("fd", p); });
    if (puff) g += P("fd", "M118,84 C112,98 108,112 108,130") + P("fd", "M128,78 C124,92 120,106 118,124");
    if (s.st) { g += P("st", s.st); if (st.trim) g += P("dt", s.st); }
    return g;
  }

  /* ---------- skirt ---------- */
  function skirtInfo(st) {
    var hemY = LEN[st.len], L = hemY - 250, s = st.skirt, k = KF[s], T1 = .36, T2 = .68;
    function hw(t) {
      if (s === "straight") return 46 + 8 * Math.min(1, t / .18) - 3 * t;
      var w = 46 + L * k * Math.pow(t, s === "klosh" ? .8 : s === "gather" ? .9 : 1);
      if (s === "tiered") w += (t >= T1 ? 7 : 0) + (t >= T2 ? 9 : 0);
      return w;
    }
    function bul(u) {
      var wave = s === "klosh" ? 4 * Math.sin(u * Math.PI * 5) : (s === "gather" || s === "tiered") ? 3 * Math.sin(u * Math.PI * 6) : 0;
      return 10 * (1 - u * u) + wave;
    }
    return { hemY: hemY, L: L, s: s, hw: hw, bul: bul, W: hw(1), T1: T1, T2: T2 };
  }

  function skirtG(f) {
    var s = f.s, L = f.L, hw = f.hw, bul = f.bul, W = f.W, pts = [], ts = [], i, t, u;
    for (i = 0; i <= 20; i++) ts.push(i / 20);
    if (s === "tiered") { ts.push(f.T1 - .002, f.T1 + .002, f.T2 - .002, f.T2 + .002); ts.sort(function (a, b) { return a - b; }); }
    ts.forEach(function (tt) { pts.push([CX - hw(tt), 250 + tt * L]); });
    for (i = 0; i <= 48; i++) { u = -1 + 2 * i / 48; pts.push([CX + u * W, f.hemY + bul(u)]); }
    for (i = ts.length - 1; i >= 0; i--) pts.push([CX + hw(ts[i]), 250 + ts[i] * L]);
    var g = P("ol", poly(pts) + " Z");

    function line(fr, t0, t1) {
      var a = [], m;
      for (m = 0; m <= 14; m++) {
        var tt = t0 + (t1 - t0) * m / 14;
        a.push([CX + fr * hw(tt), 250 + tt * L + bul(fr) * Math.pow(tt, 3)]);
      }
      return P("fd", poly(a));
    }
    if (s === "tiered") {
      [[.04, .34], [.395, .66], [.705, .95]].forEach(function (rg) {
        [-.7, -.35, 0, .35, .7].forEach(function (fr) { g += line(fr, rg[0], rg[1]); });
      });
      [f.T1, f.T2].forEach(function (tt) {
        var a = [], m;
        for (m = 0; m <= 16; m++) { u = -1 + 2 * m / 16; a.push([CX + u * hw(tt + .002), 250 + tt * L + bul(u) * Math.pow(tt, 3)]); }
        g += P("fd", poly(a));
      });
    } else {
      var fs, tEnd = function () { return .9; };
      if (s === "straight") { fs = [-.45, .45]; tEnd = function () { return .22; }; }
      else if (s === "aline") { fs = [-.66, -.33, 0, .33, .66]; tEnd = function () { return .85; }; }
      else if (s === "klosh") { fs = [-.85, -.6, -.35, -.12, .12, .35, .6, .85]; tEnd = function (j) { return j % 2 ? .95 : .78; }; }
      else { fs = [-.9, -.72, -.54, -.36, -.18, 0, .18, .36, .54, .72, .9]; tEnd = function (j) { return j % 2 ? .93 : .8; }; }
      fs.forEach(function (fr, j) { g += line(fr, .02, tEnd(j)); });
    }
    return g;
  }

  /* ---------- open coat: the inner dress shows in a gap down the front ---------- */
  function coatGap(f, hex) {
    function gp(y) { return 24 + 0.06 * (y - 82); }
    var left = [], right = [], hem = [], y, j;
    for (y = 84; y < f.hemY - 6; y += 30) { left.push([CX - gp(y), y]); right.unshift([CX + gp(y), y]); }
    var uh = gp(f.hemY) / f.W;
    for (j = 0; j <= 16; j++) { var u = -uh + 2 * uh * j / 16; hem.push([CX + u * f.W, f.hemY + f.bul(u)]); }
    var inner = hex ? "#EADFD5" : "var(--soft-white)";
    var g = '<g style="--f:' + inner + '">' + P("ol", poly(left.concat(hem, right)) + " Z") +
      P("fd", "M" + (CX - 12) + ",262 L" + (CX - 18) + "," + (f.hemY + 6)) + P("fd", "M" + (CX + 12) + ",262 L" + (CX + 18) + "," + (f.hemY + 6)) + "</g>";
    var a = [], b = [], c = [], d = [];
    for (y = 88; y < f.hemY - 6; y += 20) { a.push([CX - gp(y) - 4, y]); b.push([CX + gp(y) + 4, y]); c.push([CX - gp(y) - 10, y]); d.push([CX + gp(y) + 10, y]); }
    g += P("fd", poly(a)) + P("fd", poly(b)) + P("fd", poly(c)) + P("fd", poly(d));
    return g;
  }

  /* ---------- belts ---------- */
  function beltG(st) {
    var b = st.belt;
    if (!b || b === "none") return "";
    var o = "";
    if (b === "wide") {
      o += P("ol", "M152,236 L248,236 L252,272 L148,272 Z") + P("fd", "M156,240 L226,268") + P("fd", "M244,240 L174,268");
      if (st.trim) o += P("dt", "M156,254 L244,254");
      return o;
    }
    o += '<rect class="ol" x="152" y="242" width="96" height="20" rx="2"/>' + P("st", "M156,252 L244,252");
    if (st.trim && b !== "buckle") o += P("dt", "M158,252 L242,252");
    if (b === "tie") {
      o += P("ol", "M216,252 C198,232 188,262 216,258 Z") + P("ol", "M216,252 C234,232 244,262 216,258 Z") +
        P("ol", "M212,258 L200,304 L210,300 L216,308 L219,258 Z") + P("ol", "M217,258 L232,298 L222,296 L219,306 Z") +
        '<rect class="ol" x="211" y="246" width="10" height="14" rx="3"/>';
    } else if (b === "buckle") {
      o += '<circle class="ol" cx="200" cy="252" r="11"/><circle class="fd" cx="200" cy="252" r="5.5"/>';
      if (st.trim) o += '<circle class="dt" cx="200" cy="252" r="8"/>';
    }
    return o;
  }

  /* ---------- fabric textures: generated SVG patterns drawn over the flat colour ---------- */
  function stop(o, c, a) { return '<stop offset="' + o + '" stop-color="' + c + '" stop-opacity="' + a + '"/>'; }
  var FAB = {
    satin: ["kd-satin"], velvet: ["kd-velvet", "kd-pile"], jacquard: ["kd-jacquard"], linen: ["kd-linen"],
    crepe: ["kd-crepe"], cotton: ["kd-cotton"], chiffon: ["kd-chiffon"], tulle: ["kd-tulle"],
    organza: ["kd-organza", "kd-chiffon"], sequin: ["kd-sequin"]
  };

  function defs() {
    return "<defs>" +
      // satin: diagonal bands of sheen
      '<linearGradient id="kd-satin" x1="0" y1="0" x2="1" y2="1">' +
        stop(0, "#fff", 0) + stop(.2, "#fff", .55) + stop(.38, "#fff", 0) + stop(.6, "#000", .14) +
        stop(.8, "#fff", .4) + stop(1, "#000", .16) + "</linearGradient>" +
      // velvet: deep edges with a soft bloom in the middle, plus a fine pile
      '<linearGradient id="kd-velvet" x1="0" y1="0" x2="1" y2="0">' +
        stop(0, "#000", .32) + stop(.3, "#000", .03) + stop(.5, "#fff", .2) + stop(.7, "#000", .03) + stop(1, "#000", .32) + "</linearGradient>" +
      '<pattern id="kd-pile" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#000" fill-opacity=".14"/><circle cx="2.5" cy="2.4" r=".4" fill="#fff" fill-opacity=".14"/></pattern>' +
      // jacquard: small flowers and leaves woven tone on tone
      '<pattern id="kd-jacquard" width="40" height="40" patternUnits="userSpaceOnUse">' +
        '<g fill="#fff" fill-opacity=".32"><ellipse cx="12" cy="7" rx="2.6" ry="4.6"/><ellipse cx="12" cy="17" rx="2.6" ry="4.6"/><ellipse cx="7" cy="12" rx="4.6" ry="2.6"/><ellipse cx="17" cy="12" rx="4.6" ry="2.6"/></g>' +
        '<circle cx="12" cy="12" r="2" fill="#000" fill-opacity=".2"/>' +
        '<g transform="rotate(-35 30 28)"><ellipse cx="30" cy="28" rx="3" ry="7" fill="#fff" fill-opacity=".24"/><path d="M30 21V35" stroke="#000" stroke-opacity=".14" stroke-width=".8"/></g>' +
        '<circle cx="33" cy="8" r="1.3" fill="#000" fill-opacity=".16"/><circle cx="6" cy="32" r="1.3" fill="#000" fill-opacity=".16"/></pattern>' +
      // linen: slubby crossing threads
      '<pattern id="kd-linen" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 .5H5M.5 0V5" stroke="#000" stroke-opacity=".18" stroke-width=".7"/><path d="M1 3.2H3.6" stroke="#fff" stroke-opacity=".45" stroke-width=".7"/></pattern>' +
      // crepe: pebbly grain
      '<pattern id="kd-crepe" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2" r=".75" fill="#000" fill-opacity=".2"/><circle cx="5" cy="5" r=".65" fill="#fff" fill-opacity=".45"/><circle cx="4.6" cy="1" r=".45" fill="#000" fill-opacity=".09"/></pattern>' +
      // cotton: faint diagonal weave
      '<pattern id="kd-cotton" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#000" stroke-opacity=".16" stroke-width=".7"/><path d="M0 0L4 4" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/></pattern>' +
      // chiffon: soft vertical drape highlights
      '<linearGradient id="kd-chg" x1="0" y1="0" x2="1" y2="0">' + stop(0, "#fff", 0) + stop(.5, "#fff", .42) + stop(1, "#fff", 0) + "</linearGradient>" +
      '<pattern id="kd-chiffon" width="30" height="40" patternUnits="userSpaceOnUse"><rect width="30" height="40" fill="url(#kd-chg)"/></pattern>' +
      // tulle: fine mesh
      '<pattern id="kd-tulle" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3L3 0L6 3L3 6Z" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".55"/><circle cx="3" cy="3" r=".5" fill="#fff" fill-opacity=".6"/></pattern>' +
      // organza: crisp sheer sheen with fine crossing highlights (drawn together with the chiffon drape)
      '<pattern id="kd-organza" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fff" fill-opacity=".1"/><path d="M0 14L14 0" stroke="#fff" stroke-opacity=".5" stroke-width=".6"/><path d="M-7 14L7 0M7 14L21 0" stroke="#000" stroke-opacity=".07" stroke-width=".5"/></pattern>' +
      // sequin: rows of small shiny discs
      '<pattern id="kd-sequin" width="7" height="6" patternUnits="userSpaceOnUse"><circle cx="1.8" cy="1.6" r="1.6" fill="#fff" fill-opacity=".45" stroke="#000" stroke-opacity=".3" stroke-width=".45"/><circle cx="5.3" cy="4.6" r="1.6" fill="#fff" fill-opacity=".28" stroke="#000" stroke-opacity=".3" stroke-width=".45"/></pattern>' +
      "</defs>";
  }

  // Adds the fabric layers over every filled garment shape
  function texturize(g, fabric) {
    var layers = FAB[fabric];
    if (!layers) return g;
    return g.replace(/<(path|rect) class="ol" ([^>]*?)\/>/g, function (m, tag, attrs) {
      var out = m;
      layers.forEach(function (l) { out += "<" + tag + " " + attrs + ' fill="url(#' + l + ')" stroke="none" pointer-events="none"/>'; });
      return out;
    });
  }

  // Small round preview of a fabric in a colour (for the fabric picker)
  function swatch(fabric, hex) {
    var o = '<svg class="fsw" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><circle cx="48" cy="48" r="46" fill="' + (hex || "#EADFD5") + '"/>';
    (FAB[fabric] || []).forEach(function (l) { o += '<circle cx="48" cy="48" r="46" fill="url(#' + l + ')"/>'; });
    return o + '<circle cx="48" cy="48" r="46" fill="none" stroke="#2C2A29" stroke-opacity=".35" stroke-width="3"/></svg>';
  }

  /* ---------- assemble ---------- */
  function render(st, vb, sw) {
    var hex = st.fill;
    var fill = hex || "var(--soft-white)";
    var fd = hex ? (lum(hex) < .4 ? "rgba(255,255,255,.45)" : "rgba(44,42,41,.32)") : "rgba(44,42,41,.38)";
    var f = skirtInfo(st);
    var g = skirtG(f);
    var left = sleeveG(st);
    if (left) g += "<g>" + left + "</g>" + mirror(left);
    g += bodice(st);
    if (st.coat) g += coatGap(f, hex);
    g += beltG(st);
    g = texturize(g, st.fabric);
    return '<svg class="dress-svg" xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(" ") +
      '" style="--f:' + fill + ";--fd:" + fd + ";--sw:" + sw + '" focusable="false">' + (st.inlineDefs ? defs() : "") + g + "</svg>";
  }

  // defs() must be placed once in the page (app.js does it); pass inlineDefs: true for standalone files
  window.KadiDress = { render: render, LEN: LEN, defs: defs, swatch: swatch };
})();
