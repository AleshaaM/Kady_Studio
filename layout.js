/* Header and footer shared by every page. Edit the menu here once.
   Each page sets <body data-page="home|studio|gallery|about"> to mark the current link. */
(function () {
  var page = document.body.getAttribute("data-page");
  var LOGO = '<span class="logo-icon"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 7.9 20 20M8.1 16.1 20 4"/></svg></span>' +
    '<span class="logo-text"><span class="brand-name">KADI</span><span class="brand-sub">كادي · Designer Atelier</span></span>';
  var NAV = [
    ["home", "index.html", "nav.home", "الرئيسية"],
    ["studio", "studio.html", "nav.studio", "الاستوديو"],
    ["gallery", "gallery.html", "nav.gallery", "أعمالنا"],
    ["about", "about.html", "nav.about", "من نحن"]
  ];
  function links(cls) {
    return NAV.map(function (n) {
      return (cls === "nav-link" ? "<li>" : "") + '<a href="' + n[1] + '" class="' + cls + (n[0] === page ? " active" : "") + '"' + (n[0] === page ? ' aria-current="page"' : "") + ' data-i18n="' + n[2] + '">' + n[3] + "</a>" + (cls === "nav-link" ? "</li>" : "");
    }).join("");
  }
  var header =
    '<div class="hy-frame" aria-hidden="true"><div class="hy hy-corner-tl" data-hy="lav" data-seed="7"></div><div class="hy hy-corner-br" data-hy="pink" data-seed="11"></div></div>' +
    '<header class="header"><div class="container header-container">' +
    '<a href="index.html" class="logo" aria-label="KADI">' + LOGO + "</a>" +
    '<nav aria-label="Main"><ul class="nav-menu">' + links("nav-link") + "</ul></nav>" +
    '<div class="header-actions"><a href="studio.html" class="btn btn-primary btn-header" data-i18n="cta.start">ابدأ التصميم</a>' +
    '<button class="hamburger" id="menuBtn" aria-label="القائمة" aria-expanded="false" aria-controls="mobileDrawer"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>' +
    '</div><div class="mobile-drawer" id="mobileDrawer">' + links("mobile-nav-link") + "</div></header>";
  var footer =
    '<footer class="footer"><div class="hy hy-footer" data-hy="lav" data-seed="5"></div><div class="container"><div class="footer-grid">' +
    '<div><div class="logo">' + LOGO + '</div><p class="footer-brand-desc" data-i18n="footer.desc">رسم تقني تفاعلي يساعدك على اختيار فستانك والتواصل بوضوح مع الخياطة.</p></div>' +
    '<div><h4 class="footer-title" data-i18n="footer.nav">التنقل</h4><ul class="footer-links">' +
    '<li><a href="index.html" data-i18n="nav.home">الرئيسية</a></li><li><a href="index.html#how-it-works" data-i18n="nav.how">كيف نعمل</a></li><li><a href="about.html" data-i18n="nav.about">من نحن</a></li></ul></div>' +
    '<div><h4 class="footer-title" data-i18n="footer.atelier">الأتيليه</h4><ul class="footer-links">' +
    '<li><a href="studio.html" data-i18n="nav.studio">الاستوديو</a></li><li><a href="gallery.html" data-i18n="nav.gallery">أعمالنا</a></li></ul></div>' +
    '<div><h4 class="footer-title" data-i18n="footer.contact">تواصلي معنا</h4><p class="footer-contact-text" data-i18n="footer.contact.text">نردّ على رسائل واتساب ونتفق معك على القياسات والموعد.</p>' +
    '<a class="btn btn-primary btn-small" data-wa href="https://wa.me/" target="_blank" rel="noopener" data-i18n="footer.wa">واتساب</a></div>' +
    '</div><div class="footer-bottom"><span data-i18n="footer.rights">© 2026 كادي · KADI. جميع الحقوق محفوظة.</span><span class="footer-end"><a class="admin-link" href="admin.html" data-i18n="footer.admin">إدارة المعرض</a><span class="kw">Designer Atelier</span></span></div></div></footer>';
  document.getElementById("kadiHeader").outerHTML = header;
  document.getElementById("kadiFooter").outerHTML = footer;
})();
