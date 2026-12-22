/* Options used by the studio. Add a piece here only after it has been drawn in js/dress.js. */
window.KADI_DATA = (function () {
var NECK = [
  { id: "round", ar: "دائرية" }, { id: "square", ar: "مربعة" }, { id: "v", ar: "V" },
  { id: "high", ar: "ياقة عالية" }, { id: "band", ar: "ياقة ستاند بفتحة" },
  { id: "wrap", ar: "متقاطعة" }, { id: "lapel", ar: "ياقة شال" }
];
var SLEEVE = [
  { id: "none", ar: "بدون كم" }, { id: "short", ar: "قصير" }, { id: "three", ar: "ثلاثة أرباع" },
  { id: "long", ar: "طويل ضيّق" }, { id: "balloon", ar: "بالون" }, { id: "balloonruf", ar: "بالون بكشكشة" },
  { id: "tier", ar: "طبقات كشكش" }, { id: "widecuff", ar: "مستقيم بأسورة عريضة" },
  { id: "bell", ar: "واسع (جرس)" }, { id: "bellscallop", ar: "جرس بحواف متموجة" }, { id: "angel", ar: "كم ملاك" }
];
var SKIRT = [
  { id: "straight", ar: "مستقيمة" }, { id: "aline", ar: "A-line" }, { id: "klosh", ar: "كلوش" },
  { id: "gather", ar: "مكشكشة" }, { id: "tiered", ar: "طبقات" }
];
var LENGTHS = [
  { id: "knee", ar: "للركبة" }, { id: "mid", ar: "تحت الركبة" }, { id: "ankle", ar: "للكاحل" }
];
var WAIST = [
  { id: "none", ar: "بدون حزام" }, { id: "band", ar: "حزام عادي" }, { id: "tie", ar: "حزام بربطة" },
  { id: "buckle", ar: "حزام بإبزيم" }, { id: "wide", ar: "حزام عريض متقاطع" }
];
var FABRICS = [
  { id: "satin", ar: "ساتان" }, { id: "cotton", ar: "قطن" }, { id: "crepe", ar: "كريب" },
  { id: "chiffon", ar: "شيفون" }, { id: "linen", ar: "كتان" }, { id: "velvet", ar: "مخمل" },
  { id: "tulle", ar: "تول" }, { id: "jacquard", ar: "جاكار" },
  { id: "organza", ar: "أورجانزا" }, { id: "sequin", ar: "ترتر" }
];
var COLORS = [
  { id: "none", ar: "رسم فقط", hex: null },
  { id: "babypink", ar: "وردي فاتح", hex: "#F6D5E0" },
  { id: "rosegold", ar: "روز جولد", hex: "#D9A7A0" },
  { id: "terracotta", ar: "طوبي", hex: "#C4695A" },
  { id: "bronze", ar: "برونزي ذهبي", hex: "#A26D2B" },
  { id: "champagne", ar: "شامبين", hex: "#E7D5BF" },
  { id: "beige", ar: "بيج", hex: "#EADFD5" },
  { id: "taupe", ar: "رمادي ترابي", hex: "#A8907E" },
  { id: "mint", ar: "نعناعي", hex: "#B8D4C6" },
  { id: "sage", ar: "أخضر مريمي", hex: "#9DAA95" },
  { id: "lavender", ar: "لافندر", hex: "#D8CFE8" },
  { id: "mauve", ar: "موف ترابي", hex: "#926F88" },
  { id: "berry", ar: "توتي", hex: "#8F2753" },
  { id: "wine", ar: "عنابي", hex: "#7D1F3A" },
  { id: "red", ar: "أحمر", hex: "#A8222E" },
  { id: "plum", ar: "باذنجاني", hex: "#592845" },
  { id: "purple", ar: "بنفسجي", hex: "#7A4F9A" },
  { id: "navy", ar: "كحلي", hex: "#2A4A8A" },
  { id: "midnight", ar: "كحلي غامق", hex: "#1C2848" },
  { id: "royal", ar: "أزرق ملكي", hex: "#1F3FA8" },
  { id: "teal", ar: "فيروزي غامق", hex: "#17696B" },
  { id: "slate", ar: "بترولي رمادي", hex: "#436067" },
  { id: "emerald", ar: "زمردي", hex: "#1F4D2E" },
  { id: "olive", ar: "زيتي", hex: "#5F6B3A" },
  { id: "grey", ar: "رمادي", hex: "#6B6B6F" },
  { id: "black", ar: "أسود", hex: "#2B2827" }
];

  var EXTRAS = [
    { id: "puff", ar: "كتف منفوش" }, { id: "sruffle", ar: "كشكشة عند الكتف" }, { id: "pleats", ar: "طيّات عند الصدر" },
    { id: "buttons", ar: "أزرار أمامية" }, { id: "trim", ar: "خرز وتطريز" }, { id: "coat", ar: "معطف مفتوح فوق الفستان" }
  ];
  var CATS = [
    { id: "summer", ar: "صيفي", kw: "Summer" }, { id: "winter", ar: "شتوي", kw: "Winter" },
    { id: "party", ar: "فساتين حفلات", kw: "Party" }, { id: "kids", ar: "أطفال", kw: "Kids" }, { id: "abaya", ar: "عباءات", kw: "Abaya" }
  ];
  return { NECK: NECK, SLEEVE: SLEEVE, SKIRT: SKIRT, LENGTHS: LENGTHS, WAIST: WAIST, FABRICS: FABRICS, COLORS: COLORS, EXTRAS: EXTRAS, CATS: CATS };
})();
