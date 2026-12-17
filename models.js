/* The ready-made models of the gallery.
   To add a model: copy one line, give it a new id, an Arabic name, a category (daily / evening / layered)
   and the pieces. Anything you leave out takes the defaults in base below. */
window.KADI_MODELS = (function () {
  function ps(o) {
    var base = { neck: "round", sleeve: "long", skirt: "aline", len: "ankle", color: "beige", fabric: "crepe", belt: "none", puff: false, sruffle: false, pleats: false, buttons: false, trim: false, coat: false };
    Object.keys(o).forEach(function (k) { base[k] = o[k]; });
    return base;
  }
  return [
  { id: "jacquard", ar: "الجاكار الرمادي", cat: "evening", st: ps({ neck: "round", sleeve: "balloon", puff: true, skirt: "klosh", belt: "band", trim: true, color: "grey", fabric: "jacquard" }) },
  { id: "teal", ar: "الستاند الفيروزي", cat: "daily", st: ps({ neck: "band", sleeve: "balloonruf", puff: true, skirt: "klosh", belt: "tie", buttons: true, trim: true, color: "teal", fabric: "crepe" }) },
  { id: "emerald", ar: "المخمل الزمردي", cat: "evening", st: ps({ neck: "v", sleeve: "widecuff", skirt: "aline", trim: true, color: "emerald", fabric: "velvet" }) },
  { id: "coat", ar: "العباءة المفتوحة", cat: "layered", st: ps({ neck: "v", sleeve: "bell", skirt: "klosh", belt: "band", coat: true, trim: true, color: "teal", fabric: "chiffon" }) },
  { id: "shawl", ar: "ياقة الشال", cat: "daily", st: ps({ neck: "lapel", sleeve: "balloonruf", skirt: "aline", color: "taupe", fabric: "jacquard" }) },
  { id: "satin", ar: "الساتان العنابي", cat: "evening", st: ps({ neck: "high", sleeve: "balloon", puff: true, skirt: "klosh", belt: "wide", trim: true, color: "wine", fabric: "satin" }) },
  { id: "bellred", ar: "الجرس المطرّز", cat: "daily", st: ps({ neck: "round", sleeve: "bell", skirt: "aline", trim: true, color: "red", fabric: "linen" }) },
  { id: "royal", ar: "المخمل الملكي", cat: "evening", st: ps({ neck: "high", sleeve: "bellscallop", skirt: "gather", belt: "buckle", trim: true, color: "royal", fabric: "velvet" }) },
  { id: "wrapred", ar: "المتقاطع المخملي", cat: "evening", st: ps({ neck: "wrap", sleeve: "balloon", skirt: "gather", belt: "buckle", trim: true, color: "red", fabric: "velvet" }) },
  { id: "ruffle", ar: "الكشكش الترابي", cat: "daily", st: ps({ neck: "round", sleeve: "tier", sruffle: true, buttons: true, skirt: "tiered", belt: "tie", color: "terracotta", fabric: "crepe" }) },
  { id: "pleats", ar: "الطيّات العنابية", cat: "daily", st: ps({ neck: "round", sleeve: "balloon", puff: true, pleats: true, skirt: "klosh", belt: "band", trim: true, color: "wine", fabric: "jacquard" }) },
  { id: "angel", ar: "كم الملاك الزيتي", cat: "evening", st: ps({ neck: "v", sleeve: "angel", skirt: "aline", belt: "band", trim: true, color: "olive", fabric: "velvet" }) }
  ];
})();
