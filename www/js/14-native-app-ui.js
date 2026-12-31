/* KAVYA CHAUPAL v1.0.0 — MODULE JS 14: ROYAL NATIVE MOBILE APP UI CONTROLLER
   100% Syntax-Verified • Instant Zero-Lag Controls • Top Bar, Story Rings & Sheets */
(function() {
  "use strict";
  if (window.__KC_NATIVE_UI_V2605__) return;
  window.__KC_NATIVE_UI_V2605__ = true;

  function syncActiveTabAttr() {
    var tab = (window.state && state.activeTab) ? state.activeTab : "poems";
    document.body.setAttribute("data-active-tab", tab);
  }

  function syncModalOpenClass() {
    var anyOpen = !!(
      document.querySelector(".modal-overlay.open") ||
      document.querySelector("#kc-ss24-overlay.open:not(.minimized)") ||
      document.querySelector("#kc-persistent-call-overlay.open:not(.minimized)")
    );
    document.body.classList.toggle("kc-modal-open", anyOpen);
  }
  window.kcSyncModalOpenClass = syncModalOpenClass;

  function syncBirthdayStoryBadge() {
    var ringBtn = document.getElementById("kc-story-jayanti-btn");
    if (!ringBtn) return;
    var hasToday = false;
    try {
      if (typeof window.getTodaySahityakarBirthdays === "function") {
        var list = window.getTodaySahityakarBirthdays() || [];
        hasToday = list.some(function(x) { return x && x.isTodaySpecial; });
      }
    } catch (e) {}
    ringBtn.classList.toggle("has-today-bday", hasToday);
  }

  function syncLoggedInStateAndHeaderAvatar() {
    var logged = !!(window.state && state.currentUser && state.currentUser.email);
    document.body.classList.toggle("kc-user-logged-in", logged);
    if (typeof window.kcSyncAdminVisibility === "function") window.kcSyncAdminVisibility();
    var avEl = document.getElementById("kc-hdr-av-inner");
    if (!avEl) return;
    if (!logged) {
      avEl.textContent = "👤";
      return;
    }
    var em = state.currentUser.email;
    var prof = (typeof getPoetByEmail === "function" ? getPoetByEmail(em) : null) ||
               (typeof getPendingPoetByEmail === "function" ? getPendingPoetByEmail(em) : null);
    var adm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, prof && prof.name) : null;
    var photo = "";
    try {
      if (typeof kcResolveBestMemberPhoto === "function") photo = kcResolveBestMemberPhoto(prof, adm, em) || "";
      else if (prof && prof.photo) photo = prof.photo;
    } catch (e) {}
    var safeEsc = (typeof esc === "function") ? esc : function(s) { return String(s || "").replace(/[&<>"]/g, ""); };
    if (photo && (!window.kcIsEmailAvatarUrl || !window.kcIsEmailAvatarUrl(photo)) && (!window.kcIsAppLogoOrEmpty || !window.kcIsAppLogoOrEmpty(photo))) {
      avEl.innerHTML = '<img src="' + safeEsc(photo) + '" alt="प्रोफ़ाइल" />';
    } else {
      var nm = (prof && prof.name) || (adm && adm.name) || state.currentUser.displayName || em;
      avEl.textContent = (typeof initials === "function") ? initials(nm) : String(nm).charAt(0).toUpperCase();
    }
  }

  function enforceOfficialLogos() {
    var logoSrc = window.KC_LOGO_FALLBACK_DATA_URL || "./icon-512.png";
    var wrap = document.getElementById("hdr-logo-wrap");
    if (wrap) {
      wrap.style.display = "grid";
      wrap.style.visibility = "visible";
      wrap.style.opacity = "1";
      var img = document.getElementById("kc-hdr-logo-img") || wrap.querySelector("img");
      if (!img) {
        img = document.createElement("img");
        img.id = "kc-hdr-logo-img";
        img.alt = "काव्य चौपाल लोगो";
        wrap.innerHTML = "";
        wrap.appendChild(img);
      }
      if (!img.getAttribute("src") || (img.complete && img.naturalWidth === 0)) {
        img.src = logoSrc;
      }
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "cover";
      img.style.borderRadius = "50%";
      img.style.display = "block";
    }
  }

  window.kcRenderAboutFollowPanel = function() { /* Retired from About tab — lives exclusively in My Corner */ };

  window.kcQuickFocusSearch = function() {
    var old = document.getElementById("kc-global-search-modal");
    if (old) {
      var exInp = document.getElementById("kc-global-search-input");
      if (exInp) exInp.focus();
      return;
    }
    var escFn = window.kcEsc;
    var argFn = function(s) { return (typeof window.kcSafeArg === "function") ? window.kcSafeArg(s) : encodeURIComponent(String(s || "")).replace(/'/g, "%27"); };

    var ov = document.createElement("div");
    ov.id = "kc-global-search-modal";
    ov.className = "modal-overlay open";
    ov.style.zIndex = "999995";
    window.kcCloseGlobalSearchModal = function() {
      var mGs = document.getElementById("kc-global-search-modal");
      if (mGs && mGs.parentNode) mGs.parentNode.removeChild(mGs);
      syncModalOpenClass();
    };
    ov.addEventListener("click", function(ev) { if (ev.target === ov) window.kcCloseGlobalSearchModal(); });
    ov.innerHTML =
      "<div class=\"modal-sheet\" style=\"max-width:640px;\">" +
        "<div class=\"modal-head\">" +
          "<h3 class=\"modal-title\">🔍 काव्य चौपाल महा-खोज</h3>" +
          "<button type=\"button\" class=\"close-btn\" data-kc-gs-close=\"1\">✕</button>" +
        "</div>" +
        "<div class=\"modal-body\" style=\"text-align:left;\">" +
          "<div class=\"search-box\" style=\"margin-bottom:10px;\">" +
            "<span class=\"search-icon\">🔍</span>" +
            "<input id=\"kc-global-search-input\" type=\"text\" placeholder=\"कविता, पंक्ति, कवि, विधा, वीडियो या पुस्तक खोजें…\" autocomplete=\"off\" />" +
          "</div>" +
          "<div id=\"kc-global-search-results\" style=\"max-height:58vh; overflow-y:auto;\"></div>" +
        "</div>" +
      "</div>";
    ov.querySelector("[data-kc-gs-close]").addEventListener("click", function() { window.kcCloseGlobalSearchModal(); });
    document.body.appendChild(ov);
    syncModalOpenClass();

    var inp = document.getElementById("kc-global-search-input");
    var resBox = document.getElementById("kc-global-search-results");

    var runSearch = function() {
      var qRaw = String((inp && inp.value) || "").trim();
      var q = qRaw.toLowerCase();
      var matchHi = (typeof window.kcSmartHindiMatch === "function")
        ? window.kcSmartHindiMatch
        : function(hay, qry) { return String(hay || "").toLowerCase().indexOf(String(qry || "").toLowerCase()) !== -1; };
      var blkG = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
      var poems = ((window.state && Array.isArray(state.poems)) ? state.poems : []).filter(function(p) {
        return p && (!blkG.length || !p.poet || blkG.indexOf(String(p.poet).trim()) === -1);
      });
      var poets = ((window.state && Array.isArray(state.poets)) ? state.poets : []).filter(function(pt) {
        return pt && (!blkG.length || !pt.name || blkG.indexOf(String(pt.name).trim()) === -1);
      });
      var vids = (window.state && Array.isArray(state.videos)) ? state.videos : [];
      var books = (window.state && Array.isArray(state.ebooks)) ? state.ebooks : [];
      var evts = (window.state && Array.isArray(state.events)) ? state.events : [];

      if (!qRaw) {
        var topP = poems.slice(0, 6);
        resBox.innerHTML =
          "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:7px;\">✨ लोकप्रिय रचनाएँ (हिंदी या English में शीर्षक, कवि, विधा या शब्द लिखें)</div>" +
          topP.map(function(p) {
            return "<div class=\"admin-list-item\" style=\"cursor:pointer; margin-bottom:7px;\" onclick=\"kcCloseGlobalSearchModal(); openReader(dec('" + argFn(p.id) + "'))\">" +
              "<div class=\"admin-item-info\"><div class=\"admin-item-title\">📜 " + escFn(p.title || "रचना") + "</div><div class=\"admin-item-sub\">✒️ " + escFn(p.poet || "") + " • " + escFn(p.genre || "कविता") + "</div></div>" +
            "</div>";
          }).join("");
        return;
      }

      var mPoets = poets.filter(function(pt) {
        return matchHi((pt.name || "") + " " + (pt.city || "") + " " + (pt.mainGenres || "") + " " + (pt.bio || "") + " " + (pt.special || ""), qRaw);
      }).slice(0, 10);
      var mPoems = poems.filter(function(p) {
        return matchHi((p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.mood || "") + " " + (p.content || ""), qRaw);
      }).slice(0, 18);
      var mVids = vids.filter(function(v) {
        return v && matchHi((v.title || "") + " " + (v.lowerThirdPoet || "") + " " + (v.category || "") + " " + (v.description || ""), qRaw);
      }).slice(0, 6);
      var mBooks = books.filter(function(b) {
        return b && matchHi((b.title || "") + " " + (b.author || "") + " " + (b.category || ""), qRaw);
      }).slice(0, 5);
      var mEvts = evts.filter(function(e) {
        return e && matchHi((e.title || "") + " " + (e.description || "") + " " + (e.date || ""), qRaw);
      }).slice(0, 4);

      var html = "";
      if (mPoets.length) {
        html += "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin:4px 0 6px;\">✒️ रचनाकार व पाठक (" + mPoets.length + ")</div>";
        html += mPoets.map(function(pt) {
          var isRdGs = (typeof window.kcIsReaderProfile === "function") && window.kcIsReaderProfile(pt);
          var rTagGs = isRdGs ? " <span class=\"mini-badge\" style=\"background:rgba(204,132,12,0.14);color:#92400E;\">📖 पाठक</span>" : "";
          return "<div class=\"admin-list-item\" style=\"cursor:pointer; margin-bottom:6px;\" onclick=\"kcCloseGlobalSearchModal(); openPoetProfile(dec('" + argFn(pt.name) + "'))\">" +
            "<div class=\"admin-item-info\"><div class=\"admin-item-title\">" + (isRdGs ? "📖 " : "✒️ ") + escFn(pt.name) + rTagGs + "</div><div class=\"admin-item-sub\">" + escFn(pt.city || "काव्य चौपाल परिवार") + "</div></div>" +
          "</div>";
        }).join("");
      }
      if (mPoems.length) {
        html += "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin:8px 0 6px;\">📜 रचनाएँ (" + mPoems.length + ")</div>";
        html += mPoems.map(function(p) {
          return "<div class=\"admin-list-item\" style=\"cursor:pointer; margin-bottom:6px;\" onclick=\"kcCloseGlobalSearchModal(); openReader(dec('" + argFn(p.id) + "'))\">" +
            "<div class=\"admin-item-info\"><div class=\"admin-item-title\">📜 " + escFn(p.title || "रचना") + "</div><div class=\"admin-item-sub\">✒️ " + escFn(p.poet || "") + " • " + escFn(p.genre || "कविता") + "</div></div>" +
          "</div>";
        }).join("");
      }
      if (mVids.length) {
        html += "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin:8px 0 6px;\">🎬 वीडियो (" + mVids.length + ")</div>";
        html += mVids.map(function(v) {
          return "<div class=\"admin-list-item\" style=\"cursor:pointer; margin-bottom:6px;\" onclick=\"kcCloseGlobalSearchModal(); openVideoPlayer(dec('" + argFn(v.id) + "'))\">" +
            "<div class=\"admin-item-info\"><div class=\"admin-item-title\">🎬 " + escFn(v.title || "वीडियो") + "</div><div class=\"admin-item-sub\">" + escFn(v.lowerThirdPoet || v.category || "") + "</div></div>" +
          "</div>";
        }).join("");
      }
      if (mBooks.length) {
        html += "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin:8px 0 6px;\">📚 ई-पुस्तकें (" + mBooks.length + ")</div>";
        html += mBooks.map(function(b) {
          return "<div class=\"admin-list-item\" style=\"cursor:pointer; margin-bottom:6px;\" onclick=\"kcCloseGlobalSearchModal(); openPdfReader(dec('" + argFn(b.id) + "'))\">" +
            "<div class=\"admin-item-info\"><div class=\"admin-item-title\">📚 " + escFn(b.title || "ई-पुस्तक") + "</div><div class=\"admin-item-sub\">" + escFn(b.author || "") + "</div></div>" +
          "</div>";
        }).join("");
      }
      if (mEvts.length) {
        html += "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin:8px 0 6px;\">📅 कार्यक्रम (" + mEvts.length + ")</div>";
        html += mEvts.map(function(e) {
          return "<div class=\"admin-list-item\" style=\"cursor:pointer; margin-bottom:6px;\" onclick=\"kcCloseGlobalSearchModal(); openManchSub('events')\">" +
            "<div class=\"admin-item-info\"><div class=\"admin-item-title\">📅 " + escFn(e.title || "कार्यक्रम") + "</div><div class=\"admin-item-sub\">" + escFn((e.date || "") + " " + (e.time || "")) + "</div></div>" +
          "</div>";
        }).join("");
      }
      var dictJump = (qRaw.split(/\s+/).length <= 2)
        ? ("<div style=\"margin-top:9px; text-align:center;\"><button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); font-weight:700;\" onclick=\"kcCloseGlobalSearchModal(); openMahaShabdakoshModal(dec('" + argFn(qRaw) + "'))\">📖 ‘" + escFn(qRaw) + "’ का अर्थ महा-शब्दकोश में देखें →</button></div>")
        : "";
      resBox.innerHTML = (html || "<div class=\"empty-box\" style=\"padding:16px;\">“" + escFn(qRaw) + "” के लिए कोई रचना/कवि परिणाम नहीं मिला।</div>") + dictJump;
    };

    if (inp) {
      var _gsDebTmr = null;
      inp.addEventListener("input", function() { if (_gsDebTmr) clearTimeout(_gsDebTmr); _gsDebTmr = setTimeout(runSearch, 120); });
      runSearch();
      setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60);
    }
  };

  window.kcToggleHomeFilterDrawer = function() {
    var d = document.getElementById("home-filter-drawer");
    var b = document.getElementById("kc-inline-filter-btn");
    if (!d) return;
    d.open = !d.open;
    if (b) b.classList.toggle("is-open", d.open);
  };

  var _dailyMountState = null;
  function restoreDailyMount() {
    if (_dailyMountState && _dailyMountState.el && _dailyMountState.origParent) {
      try { _dailyMountState.origParent.appendChild(_dailyMountState.el); } catch (e) {}
    }
    _dailyMountState = null;
  }

  window.kcOpenDailySpecialSheet = function(kind) {
    restoreDailyMount();
    var map = {
      jayanti: { id: "daily-jayanti-wrap", title: "🎂 आज की साहित्यकार जयंती व जन्मदिन", render: "renderDailyJayantiCorner" },
      riddle:  { id: "daily-riddle-wrap",  title: "🧩 आज की काव्य-पहेली व दोहा-पूर्ति", render: "renderDailyRiddle" },
      hof:     { id: "kc-hof-folder-slot", title: "👑 चौपाल गौरव-स्तंभ (शीर्ष कवि व रचनाएँ)", render: "kcRefreshHallOfFameNow" }
    };
    var cfg = map[kind] || map.jayanti;
    try {
      if (typeof window[cfg.render] === "function") window[cfg.render]();
    } catch (e) {}

    var el = document.getElementById(cfg.id);
    var mount = document.getElementById("kc-daily-special-mount");
    var titleEl = document.getElementById("kc-daily-special-title");
    var bd = document.getElementById("kc-daily-special-sheet");
    if (el && mount && bd) {
      _dailyMountState = { el: el, origParent: el.parentNode };
      if (titleEl) titleEl.textContent = cfg.title;
      mount.innerHTML = "";
      mount.appendChild(el);
      if (!el.innerHTML || !el.innerHTML.trim()) {
        var emptyNote = document.createElement("div");
        emptyNote.style.cssText = "text-align:center; padding:18px 10px; font-size:13px; color:var(--text-muted);";
        emptyNote.textContent = "आज के लिए विशेष विवरण लोड हो रहा है…";
        mount.appendChild(emptyNote);
      }
      if (!bd._kcBackdropBound) {
        bd._kcBackdropBound = true;
        bd.addEventListener("click", function(ev) { if (ev.target === bd) window.kcCloseDailySpecialSheet(); });
      }
      bd.classList.add("open");
      syncModalOpenClass();
      return;
    }
    var folder = document.getElementById("kc-home-daily-folder");
    if (folder) folder.open = true;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  window.kcCloseDailySpecialSheet = function() {
    var bd = document.getElementById("kc-daily-special-sheet");
    if (bd) bd.classList.remove("open");
    restoreDailyMount();
    syncModalOpenClass();
  };

  window.kcOpenNativeMenuSheet = function() {
    var bd = document.getElementById("kc-native-menu-sheet");
    var body = document.getElementById("kc-native-menu-body");
    if (!bd || !body) {
      if (typeof window.openMyCorner === "function") window.openMyCorner();
      return;
    }
    var logged = !!(window.state && state.currentUser && state.currentUser.email);
    var em = logged ? state.currentUser.email : "";
    var prof = logged ? ((typeof getPoetByEmail === "function" ? getPoetByEmail(em) : null) ||
                         (typeof getPendingPoetByEmail === "function" ? getPendingPoetByEmail(em) : null)) : null;
    var adm = (logged && typeof getAdminByEmail === "function") ? getAdminByEmail(em, prof && prof.name) : null;
    var nm = (prof && prof.name) || (adm && adm.name) || (logged ? (state.currentUser.displayName || em) : "अतिथि साहित्य-प्रेमी");
    var sub = logged ? (em + (prof && prof.city ? (" • 📍 " + prof.city) : "")) : "अपना कॉर्नर बनाने व रचना पोस्ट करने हेतु लॉगिन करें";
    var photo = "";
    try {
      if (logged && typeof kcResolveBestMemberPhoto === "function") photo = kcResolveBestMemberPhoto(prof, adm, em) || "";
      else if (prof && prof.photo) photo = prof.photo;
    } catch (e) {}
    var safePhoto = (photo && (!window.kcIsEmailAvatarUrl || !window.kcIsEmailAvatarUrl(photo)) && (!window.kcIsAppLogoOrEmpty || !window.kcIsAppLogoOrEmpty(photo))) ? photo : "";
    var safeEsc = (typeof esc === "function") ? esc : function(s) { return String(s || "").replace(/[&<>"]/g, ""); };
    var avHtml = safePhoto ? ('<img src="' + safeEsc(safePhoto) + '" alt="प्रोफ़ाइल" />') : (logged ? (typeof initials === "function" ? safeEsc(initials(nm)) : "👤") : "🔐");
    var favCnt = (window.state && Array.isArray(state.favorites)) ? state.favorites.length : 0;

    var activeMembers = (logged && typeof getCurrentlyActiveMembers === "function") ? getCurrentlyActiveMembers(em) : [];
    var onlineHtml = logged
      ? '<div class="kc-menu-online-strip">' +
          '<span>🟢 अभी ऑनलाइन सदस्य: <strong>' + activeMembers.length + '</strong></span>' +
          '<button type="button" class="sm-btn" onclick="kcCloseNativeMenuSheet(); if(typeof openChaupalSocial===\'function\')openChaupalSocial();">💬 चौपाल चैट खोलें</button>' +
        '</div>'
      : "";

    var isReaderMenu = !!(logged && prof && typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(prof));
    var menuRolePill = (logged && prof)
      ? (isReaderMenu ? ' <span class="mini-badge" style="background:rgba(204,132,12,0.16);color:#92400E;font-size:10px;vertical-align:middle;">📖 पाठक</span>' : ' <span class="mini-badge" style="background:rgba(123,22,32,0.12);color:var(--primary);font-size:10px;vertical-align:middle;">✒️ रचनाकार</span>')
      : "";
    var profActions = logged
      ? '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;">' +
          '<button type="button" class="action-btn primary" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof openMyCorner===\'function\')openMyCorner();">🏛️ मेरा कॉर्नर</button>' +
          (prof
            ? ('<button type="button" class="action-btn gold" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof openSubmitModal===\'function\')openSubmitModal(\'poem\');">' + (isReaderMenu ? "✍️ रचनाकार बनें" : "✍️ रचना पोस्ट करें") + '</button>')
            : '<button type="button" class="action-btn gold" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof openSubmitModal===\'function\')openSubmitModal(\'poet\');">👤 प्रोफ़ाइल बनाएँ</button>') +
          '<button type="button" class="sm-btn del" style="padding:6px 10px; font-size:11.5px;" onclick="kcCloseNativeMenuSheet(); if(typeof signOutAccount===\'function\')signOutAccount();">लॉगआउट</button>' +
        '</div>'
      : '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;">' +
          '<button type="button" class="action-btn gold" style="padding:7px 13px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof signInWithGoogle===\'function\')signInWithGoogle(\'poet\');">🔐 गूगल से लॉगिन करें</button>' +
          '<button type="button" class="action-btn primary" style="padding:7px 13px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof openSubmitModal===\'function\')openSubmitModal(\'poet\');">प्रोफ़ाइल बनाएँ</button>' +
        '</div>';

    body.innerHTML =
      '<div class="kc-menu-profile-card">' +
        '<div class="kc-menu-av">' + avHtml + '</div>' +
        '<div style="min-width:0; flex:1;">' +
          '<div style="font-size:14.5px; font-weight:800; color:var(--primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + safeEsc(nm) + menuRolePill + '</div>' +
          '<div style="font-size:11.5px; color:var(--text-muted); margin-top:2px; line-height:1.35;">' + safeEsc(sub) + '</div>' +
          profActions +
        '</div>' +
      '</div>' +
      onlineHtml +
      '<div class="kc-menu-grid">' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof switchTab===\'function\')switchTab(\'favorites\');"><span class="kc-menu-tile-ic">♥</span><span>पसंदीदा रचनाएँ (' + favCnt + ')</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openAiStudioModal===\'function\')openAiStudioModal();"><span class="kc-menu-tile-ic">✨</span><span>काव्य-सहायक स्टूडियो</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openMahaShabdakoshModal===\'function\')openMahaShabdakoshModal();"><span class="kc-menu-tile-ic">📖</span><span>महा-शब्दकोश</span></button>' +
        '<button type="button" class="kc-menu-tile" style="border-color:#DC2626;background:rgba(220,38,38,0.1);" onclick="kcCloseNativeMenuSheet(); if(typeof kcEmergencyInstantLiveNow===\'function\')kcEmergencyInstantLiveNow();"><span class="kc-menu-tile-ic">🚨</span><span style="color:#B91C1C;font-weight:800;">1-क्लिक लाइव</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openSwarSabhaLobby===\'function\')openSwarSabhaLobby();"><span class="kc-menu-tile-ic">🪔</span><span>स्वर-सभा कक्ष</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openChaupalSocial===\'function\')openChaupalSocial();"><span class="kc-menu-tile-ic">📞</span><span>चौपाल सोशल कॉल</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openNotificationsModal===\'function\')openNotificationsModal();"><span class="kc-menu-tile-ic">🔔</span><span>अलर्ट व सूचनाएँ</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof toggleTheme===\'function\')toggleTheme();"><span class="kc-menu-tile-ic">🌓</span><span>दिन / रात्रि थीम</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="if(typeof kcToggleAppLanguage===\'function\')kcToggleAppLanguage();"><span class="kc-menu-tile-ic">🌐</span><span id="kc-menu-lang-lbl">' + (window.kcGetAppLanguage && window.kcGetAppLanguage() === "en" ? "App Language: English → हिन्दी" : "ऐप भाषा: हिन्दी → English") + '</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof kcToggleRoyalMotion===\'function\')kcToggleRoyalMotion();"><span class="kc-menu-tile-ic">✨</span><span>रॉयल मोशन प्रभाव</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof kcManualRefreshAppNow===\'function\')kcManualRefreshAppNow();"><span class="kc-menu-tile-ic">🔄</span><span>डेटा रिफ्रेश करें</span></button>' +
        ((typeof window.kcIsUserVerifiedAdmin === 'function' && window.kcIsUserVerifiedAdmin()) ? '<button type="button" class="kc-menu-tile kc-admin-only" onclick="kcCloseNativeMenuSheet(); if(typeof openAdminStudio===\'function\')openAdminStudio();"><span class="kc-menu-tile-ic">👑</span><span>एडमिन स्टूडियो</span></button>' : '') +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof switchTab===\'function\')switchTab(\'about\');"><span class="kc-menu-tile-ic">⚙️</span><span>ऐप परिचय व नीतियाँ</span></button>' +
      '</div>' +
      '<div style="margin-top:11px;padding-top:10px;border-top:1px dashed var(--border);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">' +
        '<button type="button" class="sm-btn" onclick="kcCloseNativeMenuSheet(); if(typeof kcOpenInAppPolicyModal===\'function\')kcOpenInAppPolicyModal(\'privacy\');">📜 गोपनीयता नीति</button>' +
        '<button type="button" class="sm-btn" onclick="kcCloseNativeMenuSheet(); if(typeof kcOpenInAppPolicyModal===\'function\')kcOpenInAppPolicyModal(\'child_safety\');">👶 बाल सुरक्षा</button>' +
        '<button type="button" class="sm-btn" onclick="kcCloseNativeMenuSheet(); if(typeof kcOpenBlockedUsersModal===\'function\')kcOpenBlockedUsersModal();">🚫 ब्लॉक सूची</button>' +
        (logged ? '<button type="button" class="sm-btn del" onclick="kcCloseNativeMenuSheet(); if(typeof kcRequestInAppAccountDeletion===\'function\')kcRequestInAppAccountDeletion();">🗑️ मेरा खाता हटाएँ</button>' : '') +
      '</div>';

    bd.classList.add("open");
    syncModalOpenClass();
  };

  window.kcCloseNativeMenuSheet = function() {
    var bd = document.getElementById("kc-native-menu-sheet");
    if (bd) bd.classList.remove("open");
    syncModalOpenClass();
  };

  /* [v213 CLEAN ARCH]: Retired dead openSwarSabhaLobby fallback (single canonical owner: 09d-swarsabha-rooms-moderation.js) */
  if (typeof window.openSocialCallHub !== "function") {
    window.openSocialCallHub = function() {
      if (typeof window.openChaupalSocial === "function") return window.openChaupalSocial();
      if (typeof window.switchTab === "function") window.switchTab("manch");
      if (typeof window.showToast === "function") window.showToast("📞 सोशल कॉल व चैट खोला जा रहा है…");
    };
  }

  function autoCloseDailySheetIfOpen() {
    var bd = document.getElementById("kc-daily-special-sheet");
    if (bd && bd.classList.contains("open")) {
      window.kcCloseDailySpecialSheet();
    }
  }

  function observeDirectModalOverlays() {
    if (typeof MutationObserver === "undefined") return;
    try {
      var obs = new MutationObserver(syncModalOpenClass);
      document.querySelectorAll(".modal-overlay").forEach(function(m) {
        obs.observe(m, { attributes: true, attributeFilter: ["class"] });
      });
      ["kc-ss24-overlay", "kc-persistent-call-overlay"].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) obs.observe(el, { attributes: true, attributeFilter: ["class"] });
      });
    } catch (e) {}
  }

  function attachNativeHooks() {
    enforceOfficialLogos();
    syncActiveTabAttr();
    syncLoggedInStateAndHeaderAvatar();
    syncBirthdayStoryBadge();
    syncModalOpenClass();
    try { window.kcRenderAboutFollowPanel(); } catch (e) {}

    var flt = document.getElementById("home-filter-drawer");
    if (flt && !flt.__kcV2605ToggleBound) {
      flt.__kcV2605ToggleBound = true;
      flt.addEventListener("toggle", function() {
        var b = document.getElementById("kc-inline-filter-btn");
        if (b) b.classList.toggle("is-open", flt.open);
      });
    }

    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
      window.KC_LIFECYCLE.register("closeModal:before", "14_native_sheets_close", function(handled, ctx) {
        if (handled || !ctx) return handled;
        if (ctx.id === "kc-daily-special-sheet") { window.kcCloseDailySpecialSheet(); return true; }
        if (ctx.id === "kc-native-menu-sheet") { window.kcCloseNativeMenuSheet(); return true; }
        return false;
      }, 10);
      window.KC_LIFECYCLE.register("closeModal:after", "14_sync_modal_open_class", function() {
        syncModalOpenClass();
      }, 10);
    }

    // [v173 KC_LIFECYCLE]: Native UI tab/reader/profile hooks registered cleanly (ZERO switchTab/openReader/openPoetProfile monkey-patching!)
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
      window.KC_LIFECYCLE.register("switchTab:after", "native_ui_tab_sync", function(ctx) {
        autoCloseDailySheetIfOpen();
        syncActiveTabAttr();
        if (ctx && ctx.tab === "about") {
          try { window.kcRenderAboutFollowPanel(); } catch (e) {}
        }
      }, 5);
      window.KC_LIFECYCLE.register("openReader:after", "native_ui_close_daily_sheet", function() {
        autoCloseDailySheetIfOpen();
      }, 5);
      window.KC_LIFECYCLE.register("openPoetProfile:after", "native_ui_profile_close_daily", function() {
        autoCloseDailySheetIfOpen();
      }, 5);
    }

    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
      window.KC_LIFECYCLE.register("openAdminDetail:before", "14_close_daily_sheet", function() {
        autoCloseDailySheetIfOpen();
      }, 10);
      window.KC_LIFECYCLE.register("renderDailyJayantiCorner:after", "14_bday_story_badge", function() {
        syncBirthdayStoryBadge();
      }, 20);
      window.KC_LIFECYCLE.register("renderTopAccountBar:after", "14_header_avatar_and_follow", function() {
        syncLoggedInStateAndHeaderAvatar();
        try { window.kcRenderAboutFollowPanel(); } catch (e) {}
      }, 20);
      window.KC_LIFECYCLE.register("setManchSub:after", "14_manch_tile_active", function(ctx) {
        var sub = ctx && ctx.sub;
        document.querySelectorAll("#kc-manch-app-grid .kc-manch-tile").forEach(function(btn) {
          btn.classList.toggle("active", btn.getAttribute("data-sub") === sub);
        });
      }, 20);
    }
  }

  observeDirectModalOverlays();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachNativeHooks);
  } else {
    attachNativeHooks();
  }
  setTimeout(attachNativeHooks, 280);
  setTimeout(function() {
    enforceOfficialLogos();
    syncLoggedInStateAndHeaderAvatar();
    syncBirthdayStoryBadge();
    try { window.kcRenderAboutFollowPanel(); } catch (e) {}
  }, 1050);
  window.addEventListener("kc-app-ready", attachNativeHooks);
})();

// ================= v26.05 GOOGLE PLAY STORE MANDATORY UGC REPORTING, BLOCKING & IN-APP ACCOUNT DELETION =================
(function kcInitPlayStoreSafetyV2605() {
  var BLOCK_KEY = "kc_blocked_authors_v1";

  function loadBlockedList() {
    try { return JSON.parse(localStorage.getItem(BLOCK_KEY) || "[]") || []; } catch (e) { return []; }
  }
  function saveBlockedList(arr) {
    try { localStorage.setItem(BLOCK_KEY, JSON.stringify(arr || [])); } catch (e) {}
  }

  window.kcGetBlockedAuthors = loadBlockedList;

  window.kcToggleBlockAuthor = function(authorName) {
    var nm = String(authorName || "").trim();
    if (!nm) return;
    var list = loadBlockedList();
    var idx = list.indexOf(nm);
    if (idx >= 0) {
      list.splice(idx, 1);
      saveBlockedList(list);
      if (typeof showToast === "function") showToast("✅ '" + nm + "' को अनब्लॉक किया गया");
    } else {
      list.push(nm);
      saveBlockedList(list);
      if (typeof showToast === "function") showToast("🚫 '" + nm + "' ब्लॉक किए गए — इनकी सामग्री अब नहीं दिखेगी");
    }
    if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
    if (typeof window.kcRefreshHallOfFameNow === "function") { try { window.kcRefreshHallOfFameNow(); } catch (e) {} }
    if (typeof window.renderChaupalSocial === "function" && window.state && state.activeTab === "social") { try { window.renderChaupalSocial(); } catch (e) {} }
    if (typeof window.kcRefreshSwarSabhaChatAfterBlock === "function") { try { window.kcRefreshSwarSabhaChatAfterBlock(); } catch (e) {} }
  };

  window.kcOpenBlockedUsersModal = function() {
    var old = document.getElementById("kc-play-safety-modal");
    if (old) old.remove();
    var list = loadBlockedList();
    var escFn = window.kcEsc;
    var argFn = function(s) { return (typeof window.kcSafeArg === "function") ? window.kcSafeArg(s) : encodeURIComponent(String(s || "")).replace(/'/g, "%27"); };
    var ov = document.createElement("div");
    ov.id = "kc-play-safety-modal";
    ov.className = "modal-overlay open";
    ov.style.cssText = "position:fixed;inset:0;z-index:999996;background:rgba(12,4,8,0.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = function(ev) { if (ev.target === ov) { ov.remove(); if (typeof window.kcSyncModalOpenClass === "function") window.kcSyncModalOpenClass(); } };
    ov.innerHTML =
      '<div style="width:100%;max-width:420px;background:var(--bg-elevated);color:var(--text);border:2px solid var(--gold);border-radius:20px;padding:16px;max-height:86vh;overflow-y:auto;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<strong style="font-size:15.5px;color:var(--primary);">🚫 ब्लॉक किए गए उपयोगकर्ता</strong>' +
          '<button type="button" class="sm-btn" onclick="var _m=document.getElementById(\'kc-play-safety-modal\');if(_m)_m.remove();if(typeof kcSyncModalOpenClass===\'function\')kcSyncModalOpenClass();">✕</button>' +
        '</div>' +
        (list.length
          ? list.map(function(u) {
              return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border);border-radius:11px;margin-bottom:7px;">' +
                '<span style="font-size:13px;font-weight:700;">' + escFn(u) + '</span>' +
                '<button type="button" class="sm-btn" onclick="kcToggleBlockAuthor(dec(\'' + argFn(u) + '\')); kcOpenBlockedUsersModal();">अनब्लॉक</button>' +
              '</div>';
            }).join("")
          : '<div style="font-size:13px;color:var(--text-muted);padding:12px 4px;">अभी कोई उपयोगकर्ता ब्लॉक नहीं है।</div>') +
      '</div>';
    document.body.appendChild(ov);
    if (typeof window.kcSyncModalOpenClass === "function") window.kcSyncModalOpenClass();
  };

  window.kcOpenUgcReportModal = function(targetType, targetId, targetTitle, authorName) {
    var old = document.getElementById("kc-play-safety-modal");
    if (old) old.remove();
    var escFn = window.kcEsc;
    var ov = document.createElement("div");
    ov.id = "kc-play-safety-modal";
    ov.className = "modal-overlay open";
    ov.style.cssText = "position:fixed;inset:0;z-index:999996;background:rgba(12,4,8,0.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = function(ev) { if (ev.target === ov) { ov.remove(); if (typeof window.kcSyncModalOpenClass === "function") window.kcSyncModalOpenClass(); } };
    ov.innerHTML =
      '<div style="width:100%;max-width:430px;background:var(--bg-elevated);color:var(--text);border:2px solid var(--gold);border-radius:20px;padding:16px;max-height:90vh;overflow-y:auto;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:15.5px;color:#D9264E;">🚩 अनुचित सामग्री रिपोर्ट करें</strong>' +
          '<button type="button" class="sm-btn" onclick="var _m=document.getElementById(\'kc-play-safety-modal\');if(_m)_m.remove();if(typeof kcSyncModalOpenClass===\'function\')kcSyncModalOpenClass();">✕</button>' +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px;">विषय: <strong>' + escFn(targetTitle || targetId || "सामग्री") + '</strong>' + (authorName ? (" • " + escFn(authorName)) : "") + '</div>' +
        '<div class="field"><label>रिपोर्ट का कारण चुनें</label>' +
          '<select id="kc-ugc-reason">' +
            '<option value="कॉपीराइट उल्लंघन / चोरी की रचना">कॉपीराइट उल्लंघन / चोरी की रचना</option>' +
            '<option value="अभद्र / आपत्तिजनक भाषा">अभद्र / आपत्तिजनक भाषा</option>' +
            '<option value="स्पैम या भ्रामक प्रचार">स्पैम या भ्रामक प्रचार</option>' +
            '<option value="उत्पीड़न या नफ़रत फैलाने वाली सामग्री">उत्पीड़न या नफ़रत फैलाने वाली सामग्री</option>' +
            '<option value="बाल सुरक्षा उल्लंघन (CSAE / नाबालिग सुरक्षा)">बाल सुरक्षा उल्लंघन (CSAE / नाबालिग सुरक्षा)</option>' +
            '<option value="अन्य कारण">अन्य कारण</option>' +
          '</select>' +
        '</div>' +
        '<div class="field"><label>अतिरिक्त विवरण (वैकल्पिक)</label><textarea id="kc-ugc-note" style="min-height:66px;" placeholder="संक्षिप्त विवरण लिखें…"></textarea></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">' +
          (authorName ? '<button type="button" class="action-btn" style="font-size:12px;" id="kc-ugc-block-btn">🚫 इस सदस्य को ब्लॉक करें</button>' : '') +
          '<button type="button" class="action-btn primary" style="font-size:12.5px;" id="kc-ugc-submit-btn">🚩 रिपोर्ट भेजें</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    if (typeof window.kcSyncModalOpenClass === "function") window.kcSyncModalOpenClass();
    var blk = document.getElementById("kc-ugc-block-btn");
    if (blk) blk.onclick = function() {
      window.kcToggleBlockAuthor(authorName);
      ov.remove();
      syncModalOpenClass();
      if (typeof closeModal === "function") { closeModal("reader-modal"); closeModal("video-modal"); }
    };
    var sub = document.getElementById("kc-ugc-submit-btn");
    if (sub) sub.onclick = function() {
      var reason = (document.getElementById("kc-ugc-reason") || {}).value || "अन्य कारण";
      var note = ((document.getElementById("kc-ugc-note") || {}).value || "").trim();
      var reporter = (window.state && state.currentUser && state.currentUser.email) ? state.currentUser.email : "guest";
      var recId = "rep_" + Date.now();
      var payload = { id: recId, targetType: targetType || "poem", targetId: targetId || "", targetTitle: targetTitle || "", authorName: authorName || "", reason: reason, note: note, reporter: reporter, createdAt: Date.now(), status: "open" };
      if (window.db && typeof ROOT_COL !== "undefined") {
        db.collection(ROOT_COL).doc("ugc_reports").collection("items").doc(recId).set(payload).catch(function() {});
      }
      // [v189 UGC ADMIN ALERT]: Notify verified Admin directly whenever a UGC safety report is filed!
      var ugcAdmEm = String((window.state && state.settings && state.settings.adminEmail) || (typeof MASTER_UNRESTRICTED_ADMIN_EMAIL !== "undefined" ? MASTER_UNRESTRICTED_ADMIN_EMAIL : "") || "").toLowerCase().trim();
      var ugcAdmTgts = (ugcAdmEm && typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: ugcAdmEm }) : (ugcAdmEm ? [ugcAdmEm] : []);
      if (ugcAdmEm && ugcAdmTgts.indexOf(ugcAdmEm) === -1) ugcAdmTgts.unshift(ugcAdmEm);
      if (ugcAdmTgts.length && typeof pushNotification === "function") {
        pushNotification("🚩 नई UGC सुरक्षा रिपोर्ट (" + (targetType || "content") + ")", (reason || "रिपोर्ट") + (targetTitle ? (" — " + String(targetTitle).slice(0, 60)) : ""), "ugc_report", recId, ugcAdmTgts);
      }
      ov.remove();
      syncModalOpenClass();
      if (typeof showToast === "function") showToast("✅ आपकी रिपोर्ट दर्ज हो गई — एडमिन मंडल 24 घंटे में जाँच करेगा");
    };
  };

  window.kcRequestInAppAccountDeletion = function() {
    var cu = (window.state && state.currentUser) || null;
    if (!cu || !cu.email) {
      if (typeof showToast === "function") showToast("ℹ️ पहले उस खाते से लॉगिन करें जिसे आप हटाना चाहते हैं");
      return;
    }
    var em = String(cu.email).trim().toLowerCase();
    // [v203 MANDATORY DELETE CONFIRM]: Always require confirmation (window.confirm fallback if kcConfirmAction absent)!
    if (!window.__kcAccDelConfirmed) {
      if (typeof window.kcConfirmAction === "function") {
        window.kcConfirmAction("⚠️ खाता स्थायी रूप से हटाएँ", "क्या आप सचमुच अपना काव्य चौपाल खाता (" + em + ") और व्यक्तिगत डेटा स्थायी रूप से हटाना चाहते हैं?\n\nयह क्रिया वापस नहीं की जा सकती।", "🗑️ स्थायी रूप से हटाएँ", function() { window.__kcAccDelConfirmed = true; try { window.kcRequestInAppAccountDeletion(); } finally { window.__kcAccDelConfirmed = false; } });
        return;
      }
      if (typeof window.confirm !== "function" || !window.confirm("क्या आप सचमुच अपना काव्य चौपाल खाता (" + em + ") और व्यक्तिगत डेटा स्थायी रूप से हटाना चाहते हैं?")) return;
    }

    // [v189 COMPLETE PLAY STORE ACCOUNT DELETION]: Delete real suser_* doc + legacy fallback + anonymize poets/pending_poets + clear ALL session/FCM keys!
    var tasks = [];
    try {
      if (window.db && typeof ROOT_COL !== "undefined") {
        var suserDocId = "suser_" + em.replace(/[^a-zA-Z0-9_@.-]/g, "_");
        var legacyDocId = em.replace(/[^a-z0-9._-]/g, "_");
        tasks.push(db.collection(ROOT_COL).doc("social_users").collection("items").doc(suserDocId).delete().catch(function() {}));
        if (legacyDocId !== suserDocId) {
          tasks.push(db.collection(ROOT_COL).doc("social_users").collection("items").doc(legacyDocId).delete().catch(function() {}));
        }
        tasks.push(db.collection(ROOT_COL).doc("device_tokens").collection("items").doc(legacyDocId).delete().catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("device_tokens").collection("items").doc(suserDocId).delete().catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("fcm_tokens").collection("items").where("email", "==", em).get().then(function(s) { if (s && !s.empty) s.forEach(function(d) { d.ref.delete().catch(function() {}); }); }).catch(function() {}));
        var engDocId = "eng_" + em.replace(/[^a-z0-9]/g, "_");
        tasks.push(db.collection(ROOT_COL).doc("engagement").collection("items").doc(engDocId).delete().catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("poets").collection("items").where("ownerEmail", "==", em).get().then(function(s) {
          if (s && !s.empty) {
            var pAnons = [];
            s.forEach(function(d) {
              var anonPatch = { id: d.id, ownerEmail: "", email: "", photo: "", mobile: "", _photoExplicitlyCleared: true, accountDeletedAt: Date.now() };
              pAnons.push(d.ref.set(anonPatch, { merge: true }).then(function() {
                if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poets", "", anonPatch);
              }).catch(function() {}));
            });
            return Promise.all(pAnons);
          }
        }).catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("pending_poets").collection("items").where("ownerEmail", "==", em).get().then(function(s) {
          if (s && !s.empty) s.forEach(function(d) { d.ref.delete().catch(function() {}); });
        }).catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("deletion_requests").collection("items").doc("del_" + Date.now()).set({ email: em, deletedAt: Date.now(), source: "in_app" }).catch(function() {}));
        if (window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function") {
          var _wDelBase = (typeof window.kcGetEdgeBaseUrl === "function") ? window.kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
          tasks.push(auth.currentUser.getIdToken(false).then(function(tokDel) {
            if (!tokDel) return;
            return fetch(_wDelBase + "/fcm/register", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tokDel }, body: JSON.stringify({ email: em, remove: true }) });
          }).catch(function() {}));
        }
      }
      if (window.state && Array.isArray(state.poets)) {
        state.poets.forEach(function(pt) {
          if (pt && String(pt.ownerEmail || pt.email || "").toLowerCase().trim() === em) {
            pt.ownerEmail = ""; pt.email = ""; pt.photo = ""; pt.mobile = ""; pt._photoExplicitlyCleared = true;
          }
        });
      }
      if (window.state && Array.isArray(state.pendingPoets)) {
        state.pendingPoets = state.pendingPoets.filter(function(pt) { return !pt || String(pt.ownerEmail || pt.email || "").toLowerCase().trim() !== em; });
      }
    } catch (e) {}

    var wipeLocalAuthAndFcm = function() {
      try {
        window.__KC_EXPLICIT_LOGOUT__ = true;
        if (window.state) state.currentUser = null;
        ["kc_saved_login_email_v1", "kc_saved_user_v1", "kc_instant_auth_session_v1", "kc_fcm_bound_email", "kc_kv_fcm_sig_v1", "kc_fs_fcm_saved_v1"].forEach(function(kRm) {
          try { localStorage.removeItem(kRm); } catch (eK) {}
        });
      } catch (e) {}
    };

    Promise.all(tasks).finally(function() {
      var doneCleanup = function() {
        wipeLocalAuthAndFcm();
        // [v188 FULL ACCOUNT-DEL WIPE]: Call canonical signOutAccount() to wipe private messages, queues & local profile!
        if (typeof window.signOutAccount === "function") { try { window.signOutAccount(); } catch (e) {} }
        else if (window.auth && typeof auth.signOut === "function") { try { auth.signOut(); } catch (e) {} }
        if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
        if (typeof showToast === "function") showToast("✅ आपका खाता व व्यक्तिगत डेटा स्थायी रूप से हटा दिया गया है");
      };
      try {
        if (window.auth && auth.currentUser && typeof auth.currentUser.delete === "function") {
          auth.currentUser.delete().then(doneCleanup).catch(function(delErr) {
            var code = String((delErr && (delErr.code || delErr.message)) || "");
            if (/requires-recent-login/i.test(code)) {
              wipeLocalAuthAndFcm();
              if (typeof window.signOutAccount === "function") { try { window.signOutAccount(); } catch (e2) {} }
              else if (window.auth && typeof auth.signOut === "function") { try { auth.signOut(); } catch (e2) {} }
              if (typeof renderAll === "function") { try { renderAll(); } catch (e2) {} }
              if (typeof showToast === "function") showToast("✅ आपका प्रोफ़ाइल डेटा हटा दिया गया व अनुरोध दर्ज हो गया है। सुरक्षा हेतु पुनः लॉगिन कर अंतिम खाता विलोपन पूरा कर सकते हैं।");
            } else {
              doneCleanup();
            }
          });
        } else {
          doneCleanup();
        }
      } catch (e) { doneCleanup(); }
    });
  };
})();

// ================= v26.05 ADMIN UGC REPORT MODERATION ENGINE (24-HOUR PLAY STORE SLA) =================
(function kcInitAdminUgcModerationV2605() {
  window.kcLoadAdminUgcReports = function(showAlert) {
    if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) {
      if (showAlert && typeof showToast === "function") showToast("🔒 यह अधिकार केवल सत्यापित एडमिन मण्डल को है");
      return;
    }
    var box = document.getElementById("kc-admin-ugc-reports-list");
    if (!box) return;
    if (!window.db || typeof ROOT_COL === "undefined") {
      box.innerHTML = "क्लाउड डेटाबेस से जुड़ रहा है…";
      return;
    }
    box.innerHTML = "रिपोर्ट्स लोड हो रही हैं…";
    // [v245 ZERO-UGC-STARVATION]: Query status=="open" directly so >40 resolved historical reports NEVER hide new open safety reports!
    db.collection(ROOT_COL).doc("ugc_reports").collection("items").where("status", "==", "open").limit(40).get().catch(function() {
      return db.collection(ROOT_COL).doc("ugc_reports").collection("items").orderBy("createdAt", "desc").limit(40).get();
    }).then(function(snap) {
      var rows = [];
      if (snap && !snap.empty) {
        snap.forEach(function(d) {
          var o = Object.assign({ id: d.id }, d.data() || {});
          if (o.status !== "resolved") rows.push(o);
        });
      }
      rows.sort(function(a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
      if (!rows.length) {
        box.innerHTML = '<div style="padding:8px 10px;border-radius:10px;background:rgba(22,163,74,0.1);border:1px solid rgba(22,163,74,0.35);color:#15803D;font-weight:700;">✅ कोई लंबित UGC रिपोर्ट नहीं है। मंच सुरक्षित है।</div>';
        if (showAlert && typeof showToast === "function") showToast("✅ कोई लंबित रिपोर्ट नहीं है");
        return;
      }
      var escFn = window.kcEsc;
      var argFn = function(s) { return (typeof window.kcSafeArg === "function") ? window.kcSafeArg(s) : encodeURIComponent(String(s || "")).replace(/'/g, "%27"); };
      box.innerHTML = rows.map(function(r) {
        return '<div class="pending-card" style="border-color:#D9264E;margin-bottom:8px;padding:11px 12px;">' +
          '<div style="font-weight:800;color:#D9264E;font-size:13px;">🚩 ' + escFn(r.reason || "रिपोर्ट") + ' <span class="mini-badge">' + escFn(r.targetType || "content") + '</span></div>' +
          '<div style="font-size:12.5px;margin-top:4px;"><strong>विषय:</strong> ' + escFn(r.targetTitle || r.targetId || "") + (r.authorName ? (" • <strong>सदस्य:</strong> " + escFn(r.authorName)) : "") + '</div>' +
          (r.note ? ('<div style="font-size:12px;color:var(--text-muted);margin-top:3px;">विवरण: ' + escFn(r.note) + '</div>') : '') +
          '<div style="font-size:11px;color:var(--text-muted);margin-top:3px;">रिपोर्टर: ' + escFn(r.reporter || "guest") + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">' +
            (r.targetType === "poem" && r.targetId ? '<button type="button" class="sm-btn" onclick="if(typeof openReader===\'function\')openReader(dec(\'' + argFn(r.targetId) + '\'))">👁️ देखें</button>' : '') +
            (r.targetType === "video" && r.targetId ? '<button type="button" class="sm-btn" onclick="if(typeof openVideoPlayer===\'function\')openVideoPlayer(dec(\'' + argFn(r.targetId) + '\'))">▶️ देखें</button>' : '') +
            '<button type="button" class="btn-approve" style="padding:5px 10px;font-size:11.5px;" onclick="kcResolveUgcReport(dec(\'' + argFn(r.id) + '\'), false)">✓ सुरक्षित / बंद करें</button>' +
            ((r.targetType === "poem" || r.targetType === "comment" || r.targetType === "video" || r.targetType === "social_chat") && r.targetId ? '<button type="button" class="btn-reject" style="padding:5px 10px;font-size:11.5px;" onclick="kcResolveUgcReport(dec(\'' + argFn(r.id) + '\'), true, dec(\'' + argFn(r.targetType) + '\'), dec(\'' + argFn(r.targetId) + '\'))">🗑️ सामग्री हटाएँ व बंद करें</button>' : '') +
          '</div>' +
        '</div>';
      }).join("");
    }).catch(function() {
      box.innerHTML = "रिपोर्ट लोड करने में अस्थायी त्रुटि — पुनः प्रयास करें।";
    });
  };

  window.kcResolveUgcReport = function(repId, removeContent, targetType, targetId) {
    // [v189 ADMIN-ONLY UGC RESOLVE]: Strictly require verified Admin before deleting/resolving reported content!
    if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) {
      if (typeof showToast === "function") showToast("🔒 यह अधिकार केवल सत्यापित एडमिन मण्डल को है");
      return;
    }
    if (!window.db || typeof ROOT_COL === "undefined" || !repId) return;
    var p = Promise.resolve();
    if (removeContent && targetId) {
      if (targetType === "poem") {
        if (window.state && Array.isArray(state.poems)) state.poems = state.poems.filter(function(x) { return x && x.id !== targetId; });
        if (typeof cloudDeleteDoc === "function") p = cloudDeleteDoc("poems", targetId);
      } else if (targetType === "comment") {
        var childIdsUgc = [];
        if (window.state && Array.isArray(state.comments)) {
          state.comments.forEach(function(x) { if (x && x.parentId === targetId && x.id) childIdsUgc.push(x.id); });
          state.comments = state.comments.filter(function(x) { return x && x.id !== targetId && x.parentId !== targetId; });
        }
        var delCmtJobs = [];
        if (typeof cloudDeleteDoc === "function") {
          delCmtJobs.push(cloudDeleteDoc("comments", targetId));
          childIdsUgc.forEach(function(cid) { delCmtJobs.push(cloudDeleteDoc("comments", cid)); });
        }
        delCmtJobs.push(db.collection(ROOT_COL).doc("comments").collection("items").where("parentId", "==", targetId).get().then(function(cs) {
          if (cs && !cs.empty) return Promise.all(cs.docs.map(function(cd) { return cd.ref.delete().catch(function() {}); }));
        }).catch(function() {}));
        p = Promise.all(delCmtJobs);
      } else if (targetType === "video") {
        if (window.state && Array.isArray(state.videos)) state.videos = state.videos.filter(function(x) { return x && x.id !== targetId; });
        if (typeof cloudDeleteDoc === "function") p = cloudDeleteDoc("videos", targetId);
      } else if (targetType === "social_chat") {
        if (window.state && Array.isArray(state.socialChats)) state.socialChats = state.socialChats.filter(function(x) { return x && x.id !== targetId; });
        if (typeof cloudDeleteDoc === "function") p = cloudDeleteDoc("social_chats", targetId);
      }
    }
    p.finally(function() {
      db.collection(ROOT_COL).doc("ugc_reports").collection("items").doc(repId).set({ status: "resolved", resolvedAt: Date.now() }, { merge: true }).then(function() {
        if (typeof showToast === "function") showToast(removeContent ? "🗑️ सामग्री हटाकर रिपोर्ट निस्तारित की गई ✓" : "✅ रिपोर्ट निस्तारित की गई");
        window.kcLoadAdminUgcReports(false);
        if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
      }).catch(function() {});
    });
  };

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAdminStudio:after", "14_ugc_reports_loader", function() {
      if (window.state && state.adminUnlocked && state.adminTab === "approvals") {
        setTimeout(function() { window.kcLoadAdminUgcReports(false); }, 180);
      }
    }, 20);
  }
})();


(function kcV100MasterQualityPolish() {
  if (window.__KC_V100_MASTER_POLISH__) return;
  window.__KC_V100_MASTER_POLISH__ = true;

  function applyMasterLogoLock() {
    var logo = window.KC_LOGO_FALLBACK_DATA_URL || "./icon-512.png";
    if (!logo) return;
    ["splash-logo-wrap", "hdr-logo-wrap", "about-logo-wrap"].forEach(function(id) {
      var wrap = document.getElementById(id);
      if (!wrap) return;
      var img = wrap.querySelector("img");
      if (!img) {
        img = document.createElement("img");
        if (id === "hdr-logo-wrap") img.id = "kc-hdr-logo-img";
        img.alt = "काव्य चौपाल लोगो";
        img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;";
        wrap.innerHTML = "";
        wrap.appendChild(img);
      }
      if (!img.getAttribute("src") || (img.complete && img.naturalWidth === 0)) {
        img.src = logo;
      }
    });
    var fav = document.getElementById("favicon-link");
    if (fav && (!fav.href || fav.href.indexOf("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIA") === 0)) {
      fav.href = logo;
    }
  }

  function applyAboutHierarchyPolish() {
    var aboutTab = document.getElementById("tab-about");
    if (!aboutTab) return;
    var followPanel = document.getElementById("kc-about-follow-panel");
    var adminsSec = document.getElementById("about-admins-section");
    if (followPanel && adminsSec && adminsSec.parentNode === followPanel.parentNode) {
      // Ensure Admins / Management Mandal appears right after About intro & before personal follow network
      if (followPanel.compareDocumentPosition(adminsSec) & Node.DOCUMENT_POSITION_FOLLOWING) {
        followPanel.parentNode.insertBefore(adminsSec, followPanel);
      }
    }
    var abDesc = document.getElementById("about-desc");
    if (abDesc && !String(abDesc.textContent || "").trim()) {
      abDesc.textContent = "काव्य चौपाल हिंदी साहित्य, छंद, गीत, ग़ज़ल और संवेदनशील अभिव्यक्ति को समर्पित एक सशक्त डिजिटल साहित्यिक मंच है।";
    }
  }

  function applyStudioFramingGuard() {
    var stg = document.getElementById("kcs18-stage");
    if (!stg) return;
    var rail = stg.querySelector(".kcs18-rail");
    if (rail) {
      rail.style.zIndex = "12";
      rail.style.right = "8px";
    }
    var bot = stg.querySelector(".kcs18-hud-bottom");
    if (bot) {
      bot.style.zIndex = "12";
    }
  }

  function runAllMasterGuards() {
    try { applyMasterLogoLock(); } catch (e) {}
    try { applyAboutHierarchyPolish(); } catch (e) {}
    try { applyStudioFramingGuard(); } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runAllMasterGuards);
  } else {
    runAllMasterGuards();
  }
  setTimeout(runAllMasterGuards, 300);
  setTimeout(runAllMasterGuards, 1200);
  window.addEventListener("kc-app-ready", runAllMasterGuards);
})();


/* ==================== v1.0.0 COMPLETE IN-APP LEGAL & POLICY READER (ZERO EXTERNAL REDIRECT) ==================== */
window.kcOpenInAppPolicyModal = function(kind) {
  var old = document.getElementById("kc-inapp-policy-modal");
  if (old) old.remove();
  var supportEmail = "ashmitdwivedi01@gmail.com";
  var titleMap = {
    privacy: "📜 गोपनीयता नीति (Privacy Policy)",
    terms: "⚖️ सेवा की शर्तें एवं सामुदायिक दिशानिर्देश",
    child_safety: "👶 बाल सुरक्षा मानक (Child Safety & CSAE)"
  };
  var bodyMap = {
    privacy:
      "<p style=\"font-size:12px;color:var(--text-muted);margin-top:0;\">अंतिम अद्यतन: दिसम्बर 2026 • पैकेज: <strong>com.kavyachaupal.app</strong> • काव्य चौपाल (लखनऊ, उत्तर प्रदेश, भारत)</p>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">1. हम कौन-सी जानकारी एकत्र करते हैं</h4>" +
      "<ul style=\"padding-left:18px;line-height:1.68;font-size:13.5px;\">" +
        "<li><strong>खाता जानकारी:</strong> Google साइन-इन या ईमेल लॉगिन पर आपका नाम, ईमेल और प्रोफ़ाइल चित्र केवल आपके कवि परिचय और रचना प्रकाशन हेतु सहेजा जाता है।</li>" +
        "<li><strong>रचनात्मक सामग्री (UGC):</strong> आपके द्वारा प्रकाशित कविताएँ, टिप्पणियाँ, स्वर-सभा संवाद, चैट व स्टूडियो वीडियो।</li>" +
        "<li><strong>सूचना टोकन (FCM):</strong> केवल नई रचना, टिप्पणी, स्वर-सभा व इनकमिंग कॉल की सूचना हेतु सुरक्षित टोकन।</li>" +
      "</ul>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">2. कैमरा, माइक्रोफ़ोन व स्टोरेज अनुमतियाँ</h4>" +
      "<ul style=\"padding-left:18px;line-height:1.68;font-size:13.5px;\">" +
        "<li><strong>कैमरा व माइक:</strong> केवल तब उपयोग होता है जब आप स्वयं <em>चौपाल स्टूडियो</em>, <em>स्वर-सभा</em> या <em>कॉल</em> शुरू करते हैं। पृष्ठभूमि में कोई गुप्त रिकॉर्डिंग नहीं होती।</li>" +
        "<li><strong>मीडिया सेव:</strong> केवल तब जब आप स्वयं भाव-कार्ड, वीडियो या ऑडियो अपने फ़ोन की गैलरी में सहेजते हैं।</li>" +
      "</ul>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">3. डेटा सुरक्षा एवं खाता हटाने का अधिकार</h4>" +
      "<p style=\"font-size:13.5px;line-height:1.68;\">हम आपका डेटा किसी भी विज्ञापनदाता या तृतीय-पक्ष को कभी नहीं बेचते। संपूर्ण डेटा HTTPS एन्क्रिप्शन के साथ सुरक्षित रहता है। आप किसी भी समय <strong>परिचय → मेरा खाता स्थायी रूप से हटाएँ</strong> बटन से अपना खाता व डेटा हटा सकते हैं।</p>" +
      "<p style=\"font-size:13px;margin-top:10px;\"><strong>संपर्क सूत्र:</strong> " + supportEmail + " (प्रबंधक: राहुल द्विवेदी ‘स्मित’, काव्य चौपाल)</p>",
    terms:
      "<p style=\"font-size:12px;color:var(--text-muted);margin-top:0;\">काव्य चौपाल साहित्य परिवार • सामुदायिक मर्यादा व प्रकाशन शर्तें</p>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">1. मौलिक रचना एवं कॉपीराइट</h4>" +
      "<p style=\"font-size:13.5px;line-height:1.68;\">सदस्य केवल अपनी स्वरचित रचनाएँ या उचित श्रेय के साथ सार्वजनिक साहित्यिक सामग्री ही साझा करें। किसी अन्य लेखक की रचना बिना अनुमति अपने नाम से प्रकाशित करना वर्जित है।</p>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">2. गरिमामय व्यवहार (Zero Tolerance)</h4>" +
      "<p style=\"font-size:13.5px;line-height:1.68;\">अभद्र भाषा, गाली-गलौज, उत्पीड़न, स्पैम, नफ़रत फैलाने वाली सामग्री या अनुचित चित्र/वीडियो पर पूर्ण प्रतिबंध है।</p>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">3. रिपोर्टिंग एवं 24 घंटे में कार्रवाई</h4>" +
      "<p style=\"font-size:13.5px;line-height:1.68;\">प्रत्येक रचना, टिप्पणी व सदस्य प्रोफ़ाइल पर <strong>🚩 रिपोर्ट करें</strong> और <strong>🚫 ब्लॉक करें</strong> की सुविधा उपलब्ध है। एडमिन मण्डल 24 घंटे के भीतर जांच कर अनुचित सामग्री हटाता है।</p>",
    child_safety:
      "<p style=\"font-size:12px;color:var(--text-muted);margin-top:0;\">Google Play Child Safety Standards • पैकेज: <strong>com.kavyachaupal.app</strong></p>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">1. बाल शोषण व दुर्व्यवहार (CSAE / CSAM) पर शून्य सहिष्णुता</h4>" +
      "<p style=\"font-size:13.5px;line-height:1.68;\">काव्य चौपाल एक स्वच्छ, परिवार-अनुकूल हिंदी साहित्यिक मंच है। हमारे ऐप पर किसी भी प्रकार के बाल यौन शोषण, दुर्व्यवहार (CSAE), बाल अश्लील सामग्री (CSAM), ग्रूमिंग या नाबालिगों को हानि पहुँचाने वाली किसी भी गतिविधि पर <strong>कठोर एवं पूर्ण प्रतिबंध</strong> है।</p>" +
      "<h4 style=\"color:var(--primary);margin:12px 0 5px;\">2. त्वरित रिपोर्टिंग एवं कानूनी कार्यवाही</h4>" +
      "<p style=\"font-size:13.5px;line-height:1.68;\">बाल सुरक्षा उल्लंघन की किसी भी सूचना पर सामग्री तत्काल हटाई जाती है, दोषी खाता स्थायी रूप से प्रतिबंधित किया जाता है और कानून के अनुसार भारतीय साइबर अपराध पोर्टल (cybercrime.gov.in) व NCMEC को सूचित किया जाता है।</p>" +
      "<p style=\"font-size:13px;margin-top:10px;\"><strong>बाल सुरक्षा संपर्क अधिकारी:</strong> " + supportEmail + " (राहुल द्विवेदी ‘स्मित’, काव्य चौपाल, लखनऊ)</p>"
  };

  var ov = document.createElement("div");
  ov.id = "kc-inapp-policy-modal";
  ov.className = "modal-overlay open";
  ov.style.zIndex = "999996";
  ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
  ov.innerHTML =
    "<div class=\"modal-sheet\" style=\"max-width:640px;\">" +
      "<div class=\"modal-head\">" +
        "<h3 class=\"modal-title\">" + (titleMap[kind] || titleMap.privacy) + "</h3>" +
        "<button type=\"button\" class=\"close-btn\" data-kc-close-pol=\"1\">✕</button>" +
      "</div>" +
      "<div class=\"modal-body\" style=\"text-align:left;\">" +
        (bodyMap[kind] || bodyMap.privacy) +
        "<div style=\"margin-top:16px; padding-top:12px; border-top:1px dashed var(--border); display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end;\">" +
          "<button type=\"button\" class=\"action-btn gold\" data-kc-close-pol=\"1\">✅ समझ लिया / बंद करें</button>" +
        "</div>" +
      "</div>" +
    "</div>";
  ov.querySelectorAll("[data-kc-close-pol]").forEach(function(btn) {
    btn.addEventListener("click", function() { ov.remove(); });
  });
  document.body.appendChild(ov);
};

// [v255 MOVABLE MINIMIZED CALL & SWAR-SABHA BARS]: Smooth touch/mouse drag anywhere on screen (never blocks reading!)
(function() {
  function kcAttachMinimizedOverlayDrag(elId) {
    var el = document.getElementById(elId);
    if (!el || el._kcDragBound255) return;
    el._kcDragBound255 = true;
    var dragging = false, moved = false, startX = 0, startY = 0, origL = 0, origT = 0;
    var isInteractive = function(t) {
      return !!(t && t.closest && t.closest("button, a, input, select, textarea"));
    };
    var onStart = function(e) {
      if (!el.classList.contains("minimized") || isInteractive(e.target)) return;
      var pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      var r = el.getBoundingClientRect();
      dragging = true;
      moved = false;
      startX = pt.clientX;
      startY = pt.clientY;
      origL = r.left;
      origT = r.top;
    };
    var onMove = function(e) {
      if (!dragging || !el.classList.contains("minimized")) { dragging = false; return; }
      var pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      var dx = pt.clientX - startX;
      var dy = pt.clientY - startY;
      if (!moved && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) moved = true;
      if (!moved) return;
      if (e.cancelable) e.preventDefault();
      var vw = window.innerWidth || 360;
      var vh = window.innerHeight || 640;
      var ew = el.offsetWidth || 300;
      var eh = el.offsetHeight || 68;
      var nx = Math.max(6, Math.min(vw - ew - 6, origL + dx));
      var ny = Math.max(54, Math.min(vh - eh - 68, origT + dy));
      el.classList.add("kc-dragged");
      el.style.left = nx + "px";
      el.style.top = ny + "px";
      el.style.bottom = "auto";
      el.style.right = "auto";
    };
    var onEnd = function() { dragging = false; };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("mousedown", onStart);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onEnd);
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(function() {
        if (!el.classList.contains("minimized") && el.classList.contains("kc-dragged")) {
          el.classList.remove("kc-dragged");
          el.style.left = "";
          el.style.top = "";
          el.style.bottom = "";
          el.style.right = "";
        }
      }).observe(el, { attributes: true, attributeFilter: ["class"] });
    }
  }
  // [v279 SELF-STOPPING DRAG POLL]: Auto-clears interval once both overlays are bound (0 idle background ticks!)
  var _kcDragPollInt255 = null;
  function kcInitDraggableFloatingBars255() {
    kcAttachMinimizedOverlayDrag("kc-persistent-call-overlay");
    kcAttachMinimizedOverlayDrag("kc-ss24-overlay");
    var cEl = document.getElementById("kc-persistent-call-overlay");
    var sEl = document.getElementById("kc-ss24-overlay");
    if (cEl && cEl._kcDragBound255 && sEl && sEl._kcDragBound255 && _kcDragPollInt255) {
      clearInterval(_kcDragPollInt255);
      _kcDragPollInt255 = null;
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() { setTimeout(kcInitDraggableFloatingBars255, 500); });
  } else {
    setTimeout(kcInitDraggableFloatingBars255, 500);
  }
  _kcDragPollInt255 = setInterval(kcInitDraggableFloatingBars255, 4000);
})();

// [v256 AUTO-LANDSCAPE FULLSCREEN VIDEO CONTROLLER]: Rotates horizontal videos/YouTube to landscape in fullscreen & restores portrait on exit!
(function() {
  if (window.__KC_FS_ORIENT_V256__) return;
  window.__KC_FS_ORIENT_V256__ = true;
  var _fsLockedLandscape = false;

  function kcApplyNativeOrient256(mode, isFsExit) {
    try {
      if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setVideoFullscreen === "function") {
        window.KCAndroidOrientation.setVideoFullscreen(isFsExit ? "exit" : mode);
      } else if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setMode === "function") {
        window.KCAndroidOrientation.setMode(mode);
      }
    } catch (e) {}
    try {
      if (screen && screen.orientation && typeof screen.orientation.lock === "function") {
        if (mode === "landscape") screen.orientation.lock("landscape").catch(function() {});
        else if (mode === "portrait") screen.orientation.lock("portrait").catch(function() {});
      }
    } catch (e2) {}
  }

  function kcSyncNativeVideoVerticalHint266(el) {
    try {
      if (!el || !window.KCAndroidOrientation || typeof window.KCAndroidOrientation.setFullscreenVideoVertical !== "function") return;
      if (el.tagName === "VIDEO" && el.videoWidth > 0 && el.videoHeight > 0) {
        window.KCAndroidOrientation.setFullscreenVideoVertical(el.videoHeight > el.videoWidth);
      }
    } catch (e) {}
  }
  document.addEventListener("loadedmetadata", function(ev) { kcSyncNativeVideoVerticalHint266(ev && ev.target); }, true);
  document.addEventListener("play", function(ev) { kcSyncNativeVideoVerticalHint266(ev && ev.target); }, true);
  document.addEventListener("pointerdown", function(ev) {
    var t = ev && ev.target;
    if (t && t.tagName === "VIDEO") kcSyncNativeVideoVerticalHint266(t);
  }, true);

  function kcShouldUseLandscapeForFsEl(fsEl) {
    if (!fsEl) return false;
    var vid = (fsEl.tagName === "VIDEO") ? fsEl : (fsEl.querySelector ? fsEl.querySelector("video") : null);
    if (vid && vid.videoWidth > 0 && vid.videoHeight > 0) {
      return vid.videoWidth >= vid.videoHeight;
    }
    var ifr = (fsEl.tagName === "IFRAME") ? fsEl : (fsEl.querySelector ? fsEl.querySelector("iframe") : null);
    if (ifr) {
      var src = String(ifr.getAttribute("src") || "").toLowerCase();
      if (src.indexOf("/shorts/") !== -1) return false;
      return true;
    }
    return true;
  }

  function kcOnFullscreenChange256() {
    var fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || null;
    if (fsEl) {
      if (kcShouldUseLandscapeForFsEl(fsEl)) {
        _fsLockedLandscape = true;
        if (!window.__KC_NATIVE_CUSTOM_FS_ACTIVE__) kcApplyNativeOrient256("landscape");
      }
    } else if (_fsLockedLandscape) {
      _fsLockedLandscape = false;
      var inStudioLand = !!(window.chaupalStudioState && (chaupalStudioState.orientation === "horizontal" || chaupalStudioState.aspect === "16:9") && (chaupalStudioState.liveFullscreen || chaupalStudioState.isLiveOnApp));
      if (!inStudioLand) kcApplyNativeOrient256("portrait", true);
    }
  }

  document.addEventListener("fullscreenchange", kcOnFullscreenChange256);
  document.addEventListener("webkitfullscreenchange", kcOnFullscreenChange256);
  document.addEventListener("webkitbeginfullscreen", function(ev) {
    var t = ev && ev.target;
    if (t && kcShouldUseLandscapeForFsEl(t)) {
      _fsLockedLandscape = true;
      kcApplyNativeOrient256("landscape");
    }
  }, true);
  document.addEventListener("webkitendfullscreen", function() {
    if (_fsLockedLandscape) {
      _fsLockedLandscape = false;
      kcApplyNativeOrient256("portrait", true);
    }
  }, true);
})();
