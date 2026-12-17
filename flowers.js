/* Hydrangea clusters (soft decoration).
   Put <div class="hy" data-hy="lav|pink|mix" data-seed="3" aria-hidden="true"></div> anywhere and size it with CSS.
   The flowers are drawn here, so no image files are needed. */
(function () {
  "use strict";
  var PAL = {
    lav:  ["#B9A3CC", "#D8CFE8", "#C9B6DE", "#A58BBF", "#E5D6EE", "#9B86B8"],
    pink: ["#F6D5E0", "#EBB9CD", "#F3C6D6", "#E3A9C0", "#FAE3EB", "#D9A7C0"],
    mix:  ["#D8CFE8", "#F6D5E0", "#C9B6DE", "#B8D4C6", "#EBB9CD", "#A58BBF", "#E5D6EE"]
  };
  var LEAF = ["#9FB8A8", "#8FAE9C", "#B3C9BB"];

  function rng(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function f(n) { return Math.round(n * 10) / 10; }

  // one floret: four broad, rounded petals around a small centre
  function floret(x, y, r, rot, fill, lighter) {
    var p = "M0 0C" + f(-0.62 * r) + " " + f(-0.28 * r) + " " + f(-0.7 * r) + " " + f(-1.02 * r) + " 0 " + f(-r) +
            "C" + f(0.7 * r) + " " + f(-1.02 * r) + " " + f(0.62 * r) + " " + f(-0.28 * r) + " 0 0Z";
    var g = '<g transform="translate(' + f(x) + " " + f(y) + ") rotate(" + f(rot) + ')">';
    for (var i = 0; i < 4; i++) {
      g += '<path d="' + p + '" transform="rotate(' + (i * 90) + ')" fill="' + fill + '" stroke="' + lighter + '" stroke-width="' + f(Math.max(0.5, r * 0.05)) + '" stroke-opacity=".75"/>';
    }
    g += '<circle r="' + f(r * 0.13) + '" fill="#F4E6C8"/><circle r="' + f(r * 0.06) + '" cx="' + f(r * 0.1) + '" cy="' + f(-r * 0.05) + '" fill="#D8B987"/></g>';
    return g;
  }

  function leaf(x, y, len, rot, fill) {
    var w = len * 0.34;
    return '<path transform="translate(' + f(x) + " " + f(y) + ") rotate(" + f(rot) + ')" d="M0 0C' + f(-w) + " " + f(-len * 0.35) + " " + f(-w * 0.6) + " " + f(-len * 0.85) + " 0 " + f(-len) +
           "C" + f(w * 0.6) + " " + f(-len * 0.85) + " " + f(w) + " " + f(-len * 0.35) + ' 0 0Z" fill="' + fill + '" fill-opacity=".7"/>';
  }

  function cluster(kind, seed) {
    var R = rng(seed), pal = PAL[kind] || PAL.mix, out = "", n = 34, i, pts = [];
    // leaves peek out behind the blossoms
    for (i = 0; i < 5; i++) out += leaf(150 + (R() - 0.5) * 40, 160 + (R() - 0.5) * 40, 95 + R() * 40, -80 + i * 40 + R() * 20, LEAF[i % 3]);
    for (i = 0; i < n; i++) {
      var a = R() * Math.PI * 2, d = Math.sqrt(R()) * 108;
      pts.push({ x: 150 + Math.cos(a) * d * 1.05, y: 150 + Math.sin(a) * d * 0.92, r: 15 + R() * 9 - d * 0.04, rot: R() * 90, c: pal[Math.floor(R() * pal.length)] });
    }
    pts.sort(function (p, q) { return (q.x - 150) * (q.x - 150) + (q.y - 150) * (q.y - 150) - ((p.x - 150) * (p.x - 150) + (p.y - 150) * (p.y - 150)); });
    pts.forEach(function (p) { out += floret(p.x, p.y, p.r, p.rot, p.c, "#FFFFFF"); });
    return '<svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">' + out + "</svg>";
  }

  document.querySelectorAll(".hy").forEach(function (el) {
    if (el.firstChild) return;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = cluster(el.getAttribute("data-hy") || "mix", parseInt(el.getAttribute("data-seed") || "1", 10));
  });
})();
