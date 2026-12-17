/* ==========================================================
   Translation hooks (Arabic is the default language)

   How it works
   - Every translatable element in index.html has data-i18n="some.key".
     Its Arabic text in the HTML is the default, so Arabic needs no dictionary.
   - Placeholders use data-i18n-placeholder="some.key".
   - Texts built in JavaScript (studio options, gallery, WhatsApp message)
     go through t("key", arabicDefault).

   To add a language later, fill its dictionary, for example:
     KADI_I18N.dict.en["hero.h1a"] = "Design your dress";
     KADI_I18N.dict.tr["hero.h1a"] = "Elbiseni tasarla";
   then call KADI_I18N.setLang("en") from your language switch or from your app.
   Direction (rtl/ltr) and the lang attribute switch automatically.
   ========================================================== */
(function () {
  var dict = { ar: {}, en: {}, tr: {} };
  var defaults = {};
  var placeholderDefaults = {};
  var lang = "ar";

  function t(key, fallback) {
    var d = dict[lang];
    return d && d[key] != null ? d[key] : fallback;
  }

  function apply() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!(key in defaults)) defaults[key] = el.innerHTML;
      el.innerHTML = t(key, defaults[key]);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (!(key in placeholderDefaults)) placeholderDefaults[key] = el.getAttribute("placeholder") || "";
      el.setAttribute("placeholder", t(key, placeholderDefaults[key]));
    });
  }

  function setLang(next) {
    lang = next;
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    apply();
    document.dispatchEvent(new CustomEvent("kadi:lang", { detail: next }));
  }

  window.KADI_I18N = {
    dict: dict,
    t: t,
    setLang: setLang,
    getLang: function () { return lang; }
  };

  // Capture the Arabic defaults as soon as the page is ready.
  document.addEventListener("DOMContentLoaded", apply);
})();
