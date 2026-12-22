/* The ready-made models of the gallery.
   To add a photo model: put its two images in the folder (g19.webp = card picture, g19-board.webp = full board),
   then copy one line below, give it a new id, an Arabic name, a category (daily / evening / layered)
   and img: "g19". The pieces in st are the nearest match in the studio (used by the "design something similar" button).
   A line with no img draws the flat sketch instead. Anything left out of st takes the defaults in base. */
window.KADI_MODELS = (function () {
  function ps(o) {
    var base = { neck: "round", sleeve: "long", skirt: "aline", len: "ankle", color: "beige", fabric: "crepe", belt: "none", puff: false, sruffle: false, pleats: false, buttons: false, trim: false, coat: false };
    Object.keys(o).forEach(function (k) { base[k] = o[k]; });
    return base;
  }
  return [
  { id: "teal", ar: "الفيروزي بياقة الستاند", cat: "daily", img: "g05", st: ps({ neck: "band", sleeve: "balloonruf", puff: true, skirt: "klosh", belt: "tie", buttons: true, trim: true, color: "teal", fabric: "crepe" }) },
  { id: "champagne", ar: "الشامبين بصدرية الترتر", cat: "evening", img: "g07", st: ps({ neck: "high", sleeve: "balloon", puff: true, skirt: "klosh", belt: "wide", trim: true, color: "champagne", fabric: "satin" }) },
  { id: "royalbranch", ar: "المخمل الملكي بغصن الكريستال", cat: "evening", img: "g01", st: ps({ neck: "v", sleeve: "long", puff: true, skirt: "klosh", belt: "band", trim: true, color: "royal", fabric: "velvet" }) },
  { id: "plumcoat", ar: "العباءة المفتوحة الباذنجانية", cat: "layered", img: "g15", st: ps({ neck: "v", sleeve: "long", skirt: "klosh", belt: "tie", coat: true, trim: true, color: "plum", fabric: "crepe" }) },
  { id: "taupe", ar: "الجاكار الترابي بالدانتيل الأسود", cat: "daily", img: "g08", st: ps({ neck: "lapel", sleeve: "balloonruf", skirt: "aline", color: "taupe", fabric: "jacquard" }) },
  { id: "burgundyv", ar: "المخمل العنابي بصدرية V", cat: "evening", img: "g02", st: ps({ neck: "v", sleeve: "balloon", puff: true, skirt: "klosh", trim: true, color: "wine", fabric: "velvet" }) },
  { id: "bronze", ar: "المخمل البرونزي بأوراق الخرز", cat: "evening", img: "g04", st: ps({ neck: "v", sleeve: "balloon", puff: true, skirt: "klosh", belt: "band", trim: true, color: "bronze", fabric: "velvet" }) },
  { id: "berrycrepe", ar: "الكريب التوتي بالأغصان المطرزة", cat: "daily", img: "g06", st: ps({ neck: "v", sleeve: "long", skirt: "aline", trim: true, color: "berry", fabric: "crepe" }) },
  { id: "emeraldsatin", ar: "الساتان الزمردي بالكريستال", cat: "evening", img: "g09", st: ps({ neck: "high", sleeve: "balloon", puff: true, skirt: "klosh", belt: "band", trim: true, color: "emerald", fabric: "satin" }) },
  { id: "royalsun", ar: "الأزرق الملكي بالتطريز المشع", cat: "evening", img: "g10", st: ps({ neck: "high", sleeve: "bellscallop", skirt: "klosh", belt: "buckle", trim: true, color: "royal", fabric: "velvet" }) },
  { id: "slate", ar: "البترولي بخرز المروحة", cat: "daily", img: "g11", st: ps({ neck: "round", sleeve: "long", skirt: "aline", trim: true, color: "slate", fabric: "crepe" }) },
  { id: "crimson", ar: "الأحمر بتطريز الأوراق المشعة", cat: "evening", img: "g12", st: ps({ neck: "high", sleeve: "widecuff", skirt: "klosh", belt: "band", trim: true, color: "red", fabric: "velvet" }) },
  { id: "wrapwine", ar: "المتقاطع العنابي بالخرز", cat: "evening", img: "g13", st: ps({ neck: "wrap", sleeve: "balloon", puff: true, skirt: "klosh", belt: "buckle", trim: true, color: "wine", fabric: "velvet" }) },
  { id: "mauve", ar: "الموف الترابي بشريط الورود", cat: "daily", img: "g14", st: ps({ neck: "v", sleeve: "bell", skirt: "gather", belt: "band", trim: true, color: "mauve", fabric: "crepe" }) },
  { id: "necklace", ar: "الكحلي بعقد الكريستال", cat: "evening", img: "g16", st: ps({ neck: "v", sleeve: "bellscallop", skirt: "klosh", trim: true, color: "midnight", fabric: "velvet" }) },
  { id: "magenta", ar: "الساتان التوتي بالترتر", cat: "evening", img: "g17", st: ps({ neck: "high", sleeve: "balloon", puff: true, skirt: "klosh", belt: "wide", trim: true, color: "berry", fabric: "satin" }) },
  { id: "navyfiligree", ar: "الكحلي بالتطريز الفضي الطولي", cat: "evening", img: "g03", st: ps({ neck: "v", sleeve: "balloon", puff: true, skirt: "klosh", belt: "band", trim: true, color: "midnight", fabric: "velvet" }) },
  { id: "sage", ar: "الأخضر المريمي بالأورجانزا المطرزة", cat: "evening", img: "g18", st: ps({ neck: "high", sleeve: "balloon", puff: true, skirt: "klosh", belt: "band", trim: true, color: "sage", fabric: "organza" }) }
  ];
})();
