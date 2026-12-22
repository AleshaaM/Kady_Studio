/* Admin page: the seamstress adds, renames, re-categorises, hides and deletes gallery models. */
(function () {
  "use strict";
  var K = window.Kadi, G = window.KadiGallery, D = window.KADI_DATA, $ = K.$;
  var pw = "", remote = { models: [], overrides: {} }, picked = null, addCats = {};
  try { pw = sessionStorage.getItem("kadi.pw") || ""; } catch (e) {}

  function msg(id, text, bad) { var el = $(id); el.textContent = text || ""; el.className = "adm-msg" + (bad ? " bad" : ""); }
  function call(action, body) {
    return fetch(G.base + "/gallery/" + action, {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + pw }, body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        if (r.status === 401) throw new Error("auth");
        if (!r.ok) throw new Error(t || ("http " + r.status));
        return t ? JSON.parse(t) : {};
      });
    });
  }
  function problem(e) { return e.message === "auth" ? "كلمة المرور غير صحيحة." : "تعذّر الاتصال بالخدمة، حاولي مرة أخرى."; }

  /* ---- login ---- */
  function show(on) { $("loginBox").hidden = on; $("adminPanel").hidden = !on; }
  function enter() {
    try { sessionStorage.setItem("kadi.pw", pw); localStorage.setItem("kadi.admin", "1"); } catch (e) {}
    show(true);
    load();
  }
  if (!G.enabled) { $("noService").hidden = false; $("loginBox").hidden = true; return; }
  $("loginBox").addEventListener("submit", function (e) {
    e.preventDefault();
    pw = $("admPw").value;
    msg("loginMsg", "جارٍ التحقق…");
    call("login").then(enter).catch(function (er) { msg("loginMsg", problem(er), true); });
  });
  $("admLogout").addEventListener("click", function () {
    pw = "";
    try { sessionStorage.removeItem("kadi.pw"); localStorage.removeItem("kadi.admin"); } catch (e) {}
    $("admPw").value = ""; msg("loginMsg", ""); show(false);
  });
  if (pw) call("login").then(enter).catch(function () { pw = ""; });

  /* ---- category pills (shared by the add form and every row) ---- */
  function pills(box, selected, onChange) {
    box.innerHTML = "";
    D.CATS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pill-btn"; b.textContent = c.ar;
      b.setAttribute("aria-pressed", selected[c.id] ? "true" : "false");
      b.addEventListener("click", function () { onChange(c.id, !selected[c.id]); });
      box.appendChild(b);
    });
  }
  function pillsFor(ids) { var o = {}; ids.forEach(function (i) { o[i] = true; }); return o; }
  function drawAddCats() { pills($("admCats"), addCats, function (id, on) { if (on) addCats[id] = true; else delete addCats[id]; drawAddCats(); }); }
  drawAddCats();

  /* ---- add a model ---- */
  function shrink(file, side, q) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var s = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var d = c.toDataURL("image/webp", q);
        ok(d.indexOf("data:image/webp") === 0 ? d : c.toDataURL("image/jpeg", q));
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error("image")); };
      img.src = url;
    });
  }
  $("admPick").addEventListener("click", function () { $("admFile").click(); });
  $("admFile").addEventListener("change", function () {
    var f = $("admFile").files[0];
    if (!f) return;
    picked = f;
    $("admPreview").src = URL.createObjectURL(f); $("admPreview").hidden = false;
    $("admPickText").textContent = "تغيير الصورة";
  });
  $("addBox").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("admName").value.trim(), cats = Object.keys(addCats);
    if (!picked) return msg("addMsg", "اختاري صورة الموديل أولًا.", true);
    if (!name) return msg("addMsg", "اكتبي اسم الموديل.", true);
    if (!cats.length) return msg("addMsg", "اختاري تصنيفًا واحدًا على الأقل.", true);
    $("admPublish").disabled = true; msg("addMsg", "جارٍ تجهيز الصورة ورفعها…");
    Promise.all([shrink(picked, 1400, 0.82), shrink(picked, 600, 0.8)]).then(function (im) {
      return call("add", { ar: name, cats: cats, image: im[0], thumb: im[1] });
    }).then(function (r) {
      remote.models.push(r.model);
      try { localStorage.removeItem("kadi.gallery"); } catch (e) {}
      picked = null; addCats = {}; $("admName").value = ""; $("admFile").value = "";
      $("admPreview").hidden = true; $("admPickText").textContent = "اختاري صورة الموديل";
      drawAddCats(); renderList();
      msg("addMsg", "تمت الإضافة. الموديل ظاهر الآن في صفحة «أعمالنا».");
    }).catch(function (er) {
      msg("addMsg", er.message === "image" ? "تعذّر قراءة الصورة، جرّبي صورة أخرى." : problem(er), true);
    }).then(function () { $("admPublish").disabled = false; });
  });

  /* ---- the list ---- */
  function load() {
    msg("listMsg", "جارٍ التحميل…");
    G.fetchRemote().then(function (j) { remote = j; msg("listMsg", ""); renderList(); })
      .catch(function () { msg("listMsg", "تعذّر تحميل القائمة.", true); });
  }
  function save(id, patch, done) {
    var body = { id: id };
    Object.keys(patch).forEach(function (k) { body[k] = patch[k]; });
    call("update", body).then(function () {
      var m = remote.models.filter(function (x) { return x.id === id; })[0] || (remote.overrides[id] = remote.overrides[id] || {});
      Object.keys(patch).forEach(function (k) { m[k] = patch[k]; });
      try { localStorage.removeItem("kadi.gallery"); } catch (e) {}
      msg("listMsg", "تم الحفظ.");
      renderList();
      if (done) done();
    }).catch(function (er) { msg("listMsg", problem(er), true); renderList(); });
  }
  function renderList() {
    var list = G.merge(remote, true), box = $("admList");
    $("admCount").textContent = "(" + list.length + ")";
    box.innerHTML = "";
    list.forEach(function (p) {
      var row = document.createElement("div");
      row.className = "adm-row" + (p.hidden ? " is-hidden" : "");
      row.innerHTML = '<img class="adm-thumb" alt=""><div class="adm-main"><input class="adm-name" type="text" maxlength="80" aria-label="اسم الموديل">' +
        '<div class="option-pills adm-rowcats"></div><div class="adm-actions"><span class="adm-badge"></span></div></div>';
      row.querySelector("img").src = p.thumb;
      var nameEl = row.querySelector(".adm-name");
      nameEl.value = p.ar;
      nameEl.addEventListener("change", function () { var v = nameEl.value.trim(); if (v && v !== p.ar) save(p.id, { ar: v }); else nameEl.value = p.ar; });
      var sel = pillsFor(p.cats || []);
      pills(row.querySelector(".adm-rowcats"), sel, function (id, on) {
        if (on) sel[id] = true; else delete sel[id];
        var ids = Object.keys(sel);
        if (!ids.length) return msg("listMsg", "يلزم تصنيف واحد على الأقل.", true);
        save(p.id, { cats: ids });
      });
      var actions = row.querySelector(".adm-actions");
      row.querySelector(".adm-badge").textContent = p.hidden ? "مخفي" : (p.remote ? "أضفتِه" : "أساسي");
      var hide = document.createElement("button");
      hide.type = "button"; hide.className = "btn btn-secondary btn-small"; hide.textContent = p.hidden ? "إظهار" : "إخفاء";
      hide.addEventListener("click", function () { save(p.id, { hidden: !p.hidden }); });
      actions.appendChild(hide);
      if (p.remote) {
        var del = document.createElement("button"), armed = false, timer = null;
        del.type = "button"; del.className = "btn btn-secondary btn-small adm-del"; del.textContent = "حذف";
        del.addEventListener("click", function () {
          if (!armed) {
            armed = true; del.textContent = "اضغطي للتأكيد"; del.classList.add("armed");
            timer = setTimeout(function () { armed = false; del.textContent = "حذف"; del.classList.remove("armed"); }, 4000);
            return;
          }
          clearTimeout(timer);
          call("delete", { id: p.id }).then(function () {
            remote.models = remote.models.filter(function (x) { return x.id !== p.id; });
            try { localStorage.removeItem("kadi.gallery"); } catch (e) {}
            msg("listMsg", "تم الحذف."); renderList();
          }).catch(function (er) { msg("listMsg", problem(er), true); });
        });
        actions.appendChild(del);
      }
      box.appendChild(row);
    });
  }
})();
