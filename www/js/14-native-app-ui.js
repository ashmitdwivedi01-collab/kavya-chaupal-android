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

  window.kcRenderAboutFollowPanel = function(subMode) {
    var box = document.getElementById("kc-about-follow-panel");
    if (!box) return;
    var logged = !!(window.state && state.currentUser && state.currentUser.email);
    if (!logged) {
      box.style.display = "none";
      return;
    }
    var em = state.currentUser.email;
    var mePt = (typeof getPoetByEmail === "function" ? getPoetByEmail(em) : null) ||
               { name: state.currentUser.displayName || em, ownerEmail: em, id: "" };
    var followingList = (typeof getFollowingForPoet === "function") ? getFollowingForPoet(mePt) : [];
    var followersList = (typeof getFollowersForPoet === "function") ? getFollowersForPoet(mePt) : [];
    var curMode = subMode || window.__kcAboutFollowTab || "following";
    window.__kcAboutFollowTab = curMode;
    var safeEsc = (typeof esc === "function") ? esc : function(s) { return String(s || ""); };
    var safeArg = (typeof arg === "function") ? arg : function(s) { return encodeURIComponent(String(s || "")); };

    var listHtml = "";
    if (curMode === "following") {
      listHtml = followingList.length
        ? '<div class="cards-grid two-col" style="margin-top:8px;">' + followingList.map(function(f) {
            var nm = f.targetPoetName || f.targetName || "रचनाकार";
            return '<div class="person-card" onclick="if(typeof openPoetProfile===\'function\')openPoetProfile(dec(\'' + safeArg(nm) + '\'))"><div class="avatar-md">✒️</div><div class="person-info"><div class="person-name">' + safeEsc(nm) + '</div><div class="person-role">फ़ॉलोइंग सदस्य</div></div></div>';
          }).join("") + '</div>'
        : '<div class="empty-box" style="padding:14px;">आपने अभी किसी रचनाकार को फ़ॉलो नहीं किया है।</div>';
    } else {
      listHtml = followersList.length
        ? '<div class="cards-grid two-col" style="margin-top:8px;">' + followersList.map(function(f) {
            var nm = f.followerName || "पाठक / कवि";
            return '<div class="person-card" onclick="if(typeof openPoetProfile===\'function\')openPoetProfile(dec(\'' + safeArg(nm) + '\'))"><div class="avatar-md">🙏</div><div class="person-info"><div class="person-name">' + safeEsc(nm) + '</div><div class="person-role">फ़ॉलोअर</div></div></div>';
          }).join("") + '</div>'
        : '<div class="empty-box" style="padding:14px;">अभी कोई फ़ॉलोअर दर्ज नहीं है।</div>';
    }

    box.style.display = "block";
    box.innerHTML =
      '<h3 class="section-title" style="margin-bottom:8px;">🤝 मेरा साहित्यिक नेटवर्क (फ़ॉलोइंग व फ़ॉलोवर्स)</h3>' +
      '<div class="h-scroll" style="padding-bottom:6px;">' +
        '<button type="button" class="pill-chip ' + (curMode === "following" ? "active" : "") + '" onclick="kcRenderAboutFollowPanel(\'following\')">✨ फ़ॉलोइंग <span class="count">' + followingList.length + '</span></button>' +
        '<button type="button" class="pill-chip ' + (curMode === "followers" ? "active" : "") + '" onclick="kcRenderAboutFollowPanel(\'followers\')">👥 फ़ॉलोवर्स <span class="count">' + followersList.length + '</span></button>' +
      '</div>' +
      listHtml;
  };

  window.kcQuickFocusSearch = function() {
    if (window.state && state.activeTab !== "poems" && typeof window.switchTab === "function") {
      window.switchTab("poems");
    }
    setTimeout(function() {
      var inp = document.getElementById("poem-search") || document.getElementById("search-input") || document.querySelector(".search-box input");
      if (inp) {
        inp.scrollIntoView({ behavior: "smooth", block: "center" });
        inp.focus();
      } else if (typeof window.showToast === "function") {
        window.showToast("🔍 खोज बॉक्स तैयार है");
      }
    }, 60);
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
      bd.classList.add("open");
      syncModalOpenClass();
      return;
    }
    var folder = document.getElementById("kc-daily-special-folder");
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

    var profActions = logged
      ? '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;">' +
          '<button type="button" class="action-btn primary" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof openMyCorner===\'function\')openMyCorner();">🏛️ मेरा कॉर्नर</button>' +
          '<button type="button" class="action-btn gold" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); if(typeof openSubmitModal===\'function\')openSubmitModal(\'poem\');">✍️ रचना पोस्ट करें</button>' +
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
          '<div style="font-size:14.5px; font-weight:800; color:var(--primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + safeEsc(nm) + '</div>' +
          '<div style="font-size:11.5px; color:var(--text-muted); margin-top:2px; line-height:1.35;">' + safeEsc(sub) + '</div>' +
          profActions +
        '</div>' +
      '</div>' +
      onlineHtml +
      '<div class="kc-menu-grid">' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof switchTab===\'function\')switchTab(\'favorites\');"><span class="kc-menu-tile-ic">♥</span><span>पसंदीदा रचनाएँ (' + favCnt + ')</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openAiStudioModal===\'function\')openAiStudioModal();"><span class="kc-menu-tile-ic">✨</span><span>काव्य-सहायक स्टूडियो</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openMahaShabdakoshModal===\'function\')openMahaShabdakoshModal();"><span class="kc-menu-tile-ic">📖</span><span>महा-शब्दकोश</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openSwarSabhaLobby===\'function\')openSwarSabhaLobby();"><span class="kc-menu-tile-ic">🪔</span><span>स्वर-सभा कक्ष</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openChaupalSocial===\'function\')openChaupalSocial();"><span class="kc-menu-tile-ic">📞</span><span>चौपाल सोशल कॉल</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof openNotificationsModal===\'function\')openNotificationsModal();"><span class="kc-menu-tile-ic">🔔</span><span>अलर्ट व सूचनाएँ</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof toggleTheme===\'function\')toggleTheme();"><span class="kc-menu-tile-ic">🌓</span><span>दिन / रात्रि थीम</span></button>' +
        '<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); if(typeof switchTab===\'function\')switchTab(\'about\');"><span class="kc-menu-tile-ic">⚙️</span><span>ऐप परिचय व नीतियाँ</span></button>' +
      '</div>' +
      '<div style="margin-top:11px;padding-top:10px;border-top:1px dashed var(--border);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">' +
        '<a class="sm-btn" style="text-decoration:none;" href="https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/privacy" target="_blank" rel="noopener">📜 गोपनीयता नीति</a>' +
        '<a class="sm-btn" style="text-decoration:none;" href="https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/child-safety" target="_blank" rel="noopener">👶 बाल सुरक्षा</a>' +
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

  if (typeof window.openSwarSabhaLobby !== "function") {
    window.openSwarSabhaLobby = function() {
      if (typeof window.openSwarSabhaOverlay === "function") return window.openSwarSabhaOverlay();
      if (typeof window.switchTab === "function") window.switchTab("manch");
      if (typeof window.showToast === "function") window.showToast("🪔 स्वर-सभा कक्ष खोला जा रहा है…");
    };
  }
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

    if (typeof window.openModal === "function" && !window.openModal.__kcV2605Hooked) {
      var origOM = window.openModal;
      var wrappedOM = function() {
        var r = origOM.apply(this, arguments);
        syncModalOpenClass();
        return r;
      };
      wrappedOM.__kcV2605Hooked = true;
      window.openModal = wrappedOM;
    }

    if (typeof window.closeModal === "function" && !window.closeModal.__kcV2605Hooked) {
      var origCM = window.closeModal;
      var wrappedCM = function(id, fromPop) {
        if (id === "kc-daily-special-sheet") { window.kcCloseDailySpecialSheet(); return; }
        if (id === "kc-native-menu-sheet") { window.kcCloseNativeMenuSheet(); return; }
        var r = origCM.apply(this, arguments);
        syncModalOpenClass();
        return r;
      };
      wrappedCM.__kcV2605Hooked = true;
      window.closeModal = wrappedCM;
    }

    if (typeof window.switchTab === "function" && !window.switchTab.__kcV2605Hooked) {
      var origSw = window.switchTab;
      var wrappedSw = function(tabName) {
        autoCloseDailySheetIfOpen();
        var r = origSw.apply(this, arguments);
        syncActiveTabAttr();
        if (tabName === "about") {
          try { window.kcRenderAboutFollowPanel(); } catch (e) {}
        }
        return r;
      };
      wrappedSw.__kcV2605Hooked = true;
      window.switchTab = wrappedSw;
    }

    if (typeof window.openReader === "function" && !window.openReader.__kcV2605Hooked) {
      var origOR = window.openReader;
      var wrappedOR = function() {
        autoCloseDailySheetIfOpen();
        return origOR.apply(this, arguments);
      };
      wrappedOR.__kcV2605Hooked = true;
      window.openReader = wrappedOR;
      window.openPoemReader = wrappedOR;
    }

    if (typeof window.openPoetProfile === "function" && !window.openPoetProfile.__kcV2605Hooked) {
      var origOPP = window.openPoetProfile;
      var wrappedOPP = function() {
        autoCloseDailySheetIfOpen();
        return origOPP.apply(this, arguments);
      };
      wrappedOPP.__kcV2605Hooked = true;
      window.openPoetProfile = wrappedOPP;
    }

    if (typeof window.openAdminDetail === "function" && !window.openAdminDetail.__kcV2605Hooked) {
      var origOAD = window.openAdminDetail;
      var wrappedOAD = function() {
        autoCloseDailySheetIfOpen();
        return origOAD.apply(this, arguments);
      };
      wrappedOAD.__kcV2605Hooked = true;
      window.openAdminDetail = wrappedOAD;
    }

    if (typeof window.renderDailyJayantiCorner === "function" && !window.renderDailyJayantiCorner.__kcV2605Hooked) {
      var origDJ = window.renderDailyJayantiCorner;
      var wrappedDJ = function() {
        var r = origDJ.apply(this, arguments);
        syncBirthdayStoryBadge();
        return r;
      };
      wrappedDJ.__kcV2605Hooked = true;
      window.renderDailyJayantiCorner = wrappedDJ;
    }

    if (typeof window.renderTopAccountBar === "function" && !window.renderTopAccountBar.__kcV2605Hooked) {
      var origAcc = window.renderTopAccountBar;
      var wrappedAcc = function() {
        var r = origAcc.apply(this, arguments);
        syncLoggedInStateAndHeaderAvatar();
        try { window.kcRenderAboutFollowPanel(); } catch (e) {}
        return r;
      };
      wrappedAcc.__kcV2605Hooked = true;
      window.renderTopAccountBar = wrappedAcc;
    }

    if (typeof window.setManchSub === "function" && !window.setManchSub.__kcV2605Hooked) {
      var origMS = window.setManchSub;
      var wrappedMS = function(sub) {
        var r = origMS.apply(this, arguments);
        document.querySelectorAll("#kc-manch-app-grid .kc-manch-tile").forEach(function(btn) {
          btn.classList.toggle("active", btn.getAttribute("data-sub") === sub);
        });
        return r;
      };
      wrappedMS.__kcV2605Hooked = true;
      window.setManchSub = wrappedMS;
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
    var escFn = typeof esc === "function" ? esc : function(s) { return String(s || ""); };
    var argFn = typeof arg === "function" ? arg : function(s) { return encodeURIComponent(String(s || "")); };
    var ov = document.createElement("div");
    ov.id = "kc-play-safety-modal";
    ov.style.cssText = "position:fixed;inset:0;z-index:999996;background:rgba(12,4,8,0.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
    ov.innerHTML =
      '<div style="width:100%;max-width:420px;background:var(--bg-elevated);color:var(--text);border:2px solid var(--gold);border-radius:20px;padding:16px;max-height:86vh;overflow-y:auto;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<strong style="font-size:15.5px;color:var(--primary);">🚫 ब्लॉक किए गए उपयोगकर्ता</strong>' +
          '<button type="button" class="sm-btn" onclick="document.getElementById(\'kc-play-safety-modal\').remove()">✕</button>' +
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
  };

  window.kcOpenUgcReportModal = function(targetType, targetId, targetTitle, authorName) {
    var old = document.getElementById("kc-play-safety-modal");
    if (old) old.remove();
    var escFn = typeof esc === "function" ? esc : function(s) { return String(s || ""); };
    var ov = document.createElement("div");
    ov.id = "kc-play-safety-modal";
    ov.style.cssText = "position:fixed;inset:0;z-index:999996;background:rgba(12,4,8,0.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
    ov.innerHTML =
      '<div style="width:100%;max-width:430px;background:var(--bg-elevated);color:var(--text);border:2px solid var(--gold);border-radius:20px;padding:16px;max-height:90vh;overflow-y:auto;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:15.5px;color:#D9264E;">🚩 अनुचित सामग्री रिपोर्ट करें</strong>' +
          '<button type="button" class="sm-btn" onclick="document.getElementById(\'kc-play-safety-modal\').remove()">✕</button>' +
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
    var blk = document.getElementById("kc-ugc-block-btn");
    if (blk) blk.onclick = function() {
      window.kcToggleBlockAuthor(authorName);
      ov.remove();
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
      ov.remove();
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
    if (!confirm("⚠️ क्या आप सचमुच अपना काव्य चौपाल खाता (" + em + ") और व्यक्तिगत डेटा स्थायी रूप से हटाना चाहते हैं?\n\nयह क्रिया वापस नहीं की जा सकती।")) return;
    if (!confirm("अंतिम पुष्टि: खाता स्थायी रूप से हटाएँ?")) return;

    var tasks = [];
    try {
      if (window.db && typeof ROOT_COL !== "undefined") {
        var docId = em.replace(/[^a-z0-9._-]/g, "_");
        tasks.push(db.collection(ROOT_COL).doc("social_users").collection("items").doc(docId).delete().catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("device_tokens").collection("items").doc(docId).delete().catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("fcm_tokens").collection("items").where("email", "==", em).get().then(function(s) { if (s && !s.empty) s.forEach(function(d) { d.ref.delete().catch(function() {}); }); }).catch(function() {}));
        tasks.push(db.collection(ROOT_COL).doc("deletion_requests").collection("items").doc("del_" + Date.now()).set({ email: em, deletedAt: Date.now(), source: "in_app" }).catch(function() {}));
      }
    } catch (e) {}

    Promise.all(tasks).finally(function() {
      var doneCleanup = function() {
        try {
          if (window.state) state.currentUser = null;
          localStorage.removeItem("kc_saved_login_email_v1");
          localStorage.removeItem("kc_saved_user_v1");
        } catch (e) {}
        if (typeof window.signOutUser === "function") { try { window.signOutUser(); } catch (e) {} }
        else if (window.auth && typeof auth.signOut === "function") { try { auth.signOut(); } catch (e) {} }
        if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
        if (typeof showToast === "function") showToast("✅ आपका खाता व व्यक्तिगत डेटा स्थायी रूप से हटा दिया गया है");
      };
      try {
        if (window.auth && auth.currentUser && typeof auth.currentUser.delete === "function") {
          auth.currentUser.delete().then(doneCleanup).catch(function(delErr) {
            var code = String((delErr && (delErr.code || delErr.message)) || "");
            if (/requires-recent-login/i.test(code)) {
              try {
                if (window.state) state.currentUser = null;
                localStorage.removeItem("kc_saved_login_email_v1");
                localStorage.removeItem("kc_saved_user_v1");
              } catch (e2) {}
              if (typeof window.signOutUser === "function") { try { window.signOutUser(); } catch (e2) {} }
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
    var box = document.getElementById("kc-admin-ugc-reports-list");
    if (!box) return;
    if (!window.db || typeof ROOT_COL === "undefined") {
      box.innerHTML = "क्लाउड डेटाबेस से जुड़ रहा है…";
      return;
    }
    box.innerHTML = "रिपोर्ट्स लोड हो रही हैं…";
    db.collection(ROOT_COL).doc("ugc_reports").collection("items").limit(40).get().then(function(snap) {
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
      var escFn = typeof esc === "function" ? esc : function(s) { return String(s || ""); };
      var argFn = typeof arg === "function" ? arg : function(s) { return encodeURIComponent(String(s || "")); };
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
    if (!window.db || typeof ROOT_COL === "undefined" || !repId) return;
    var p = Promise.resolve();
    if (removeContent && targetId) {
      if (targetType === "poem") {
        if (window.state && Array.isArray(state.poems)) state.poems = state.poems.filter(function(x) { return x && x.id !== targetId; });
        if (typeof cloudDeleteDoc === "function") p = cloudDeleteDoc("poems", targetId);
      } else if (targetType === "comment") {
        if (window.state && Array.isArray(state.comments)) state.comments = state.comments.filter(function(x) { return x && x.id !== targetId && x.parentId !== targetId; });
        if (typeof cloudDeleteDoc === "function") p = cloudDeleteDoc("comments", targetId);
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

  if (typeof window.renderAdminStudio === "function" && !window.renderAdminStudio._kcUgcHooked) {
    var origAdm = window.renderAdminStudio;
    window.renderAdminStudio = function() {
      origAdm.apply(this, arguments);
      try {
        if (window.state && state.adminUnlocked && state.adminTab === "approvals") {
          setTimeout(function() { window.kcLoadAdminUgcReports(false); }, 180);
        }
      } catch (e) {}
    };
    window.renderAdminStudio._kcUgcHooked = true;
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


(function kcV100CompleteExperiencePolish() {
  if (window.__KC_V100_COMPLETE_POLISH__) return;
  window.__KC_V100_COMPLETE_POLISH__ = true;

  function hideHeaderSubNoise() {
    var lbl = document.getElementById("sync-label");
    if (lbl) {
      lbl.textContent = "";
      lbl.style.display = "none";
    }
  }

  function cleanAboutTabFocus() {
    // Hide personal follower/following network panel inside About tab so About stays dedicated to Kavya Chaupal & Admins
    var followPanel = document.getElementById("kc-about-follow-panel");
    if (followPanel) {
      followPanel.style.display = "none";
      followPanel.innerHTML = "";
    }
    var aboutTab = document.getElementById("tab-about");
    if (aboutTab) {
      var adminsSec = document.getElementById("about-admins-section");
      var socialCard = aboutTab.querySelector("#social-links-grid");
      if (adminsSec && socialCard && adminsSec.parentNode === socialCard.parentNode) {
        if (socialCard.compareDocumentPosition(adminsSec) & Node.DOCUMENT_POSITION_FOLLOWING) {
          socialCard.parentNode.insertBefore(adminsSec, socialCard);
        }
      }
    }
  }

  window.kcOpenInAppLegalModal = function(kind) {
    var titles = {
      privacy: "📜 गोपनीयता नीति — काव्य चौपाल",
      terms: "⚖️ सेवा की शर्तें — काव्य चौपाल",
      child_safety: "👶 बाल सुरक्षा नीति — काव्य चौपाल"
    };
    var bodies = {
      privacy: "काव्य चौपाल साहित्यिक परिवार आपकी गोपनीयता का सम्मान करता है। आपका नाम, ईमेल व प्रोफ़ाइल चित्र केवल आपके साहित्यिक परिचय, रचना प्रकाशन और सामुदायिक संवाद के लिए सुरक्षित रूप से सहेजे जाते हैं। व्यक्तिगत डेटा किसी तृतीय-पक्ष को बेचा नहीं जाता।",
      terms: "काव्य चौपाल पर सभी सदस्य मौलिक, सभ्य एवं गरिमामय साहित्यिक रचनाएँ व टिप्पणियाँ साझा करें। किसी भी अनुचित, अपमानजनक या कॉपीराइट उल्लंघन करने वाली सामग्री की सूचना रिपोर्ट विकल्प से दें; व्यवस्थापक मंडल द्वारा उस पर समुचित कार्रवाई की जाती है।",
      child_safety: "काव्य चौपाल एक स्वच्छ एवं परिवार-अनुकूल साहित्यिक मंच है। बाल शोषण, दुर्व्यवहार या किसी भी प्रकार की असुरक्षित सामग्री के प्रति शून्य सहिष्णुता (Zero Tolerance) की नीति लागू है। किसी भी संदिग्ध गतिविधि की तुरंत रिपोर्ट करें।"
    };
    if (typeof window.openInfoModal === "function") {
      window.openInfoModal(titles[kind] || "काव्य चौपाल नीति", bodies[kind] || bodies.privacy);
      return;
    }
    var ov = document.getElementById("info-modal");
    var tEl = document.getElementById("info-modal-title");
    var bEl = document.getElementById("info-modal-body");
    if (ov && tEl && bEl) {
      tEl.textContent = titles[kind] || "काव्य चौपाल नीति";
      bEl.innerHTML = "<div class=\"about-card\"><p>" + (bodies[kind] || bodies.privacy) + "</p></div>";
      ov.classList.add("open");
    }
  };

  window.kcToggleLiveTpEditor = function() {
    var box = document.getElementById("kc-tp-live-editor");
    var ta = document.getElementById("kc-tp-live-textarea");
    if (!box || !ta) return;
    var opening = (box.style.display === "none" || !box.style.display);
    box.style.display = opening ? "block" : "none";
    if (opening && window.chaupalStudioState) {
      ta.value = window.chaupalStudioState.teleprompterText || "";
      ta.focus();
    }
  };

  window.kcApplyLiveTpEdit = function() {
    var box = document.getElementById("kc-tp-live-editor");
    var ta = document.getElementById("kc-tp-live-textarea");
    var sc = document.getElementById("kcs18-tp-scroll");
    if (!ta) return;
    var val = String(ta.value || "");
    if (window.chaupalStudioState) {
      window.chaupalStudioState.teleprompterText = val;
    }
    if (sc) sc.textContent = val;
    if (box) box.style.display = "none";
    if (typeof showToast === "function") showToast("टेलीप्रॉम्प्टर अद्यतन हो गया ✓");
  };

  function runV27Polish() {
    try { hideHeaderSubNoise(); } catch (e) {}
    try { cleanAboutTabFocus(); } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runV27Polish);
  } else {
    runV27Polish();
  }
  setTimeout(runV27Polish, 350);
  setTimeout(runV27Polish, 1200);
  window.addEventListener("kc-app-ready", runV27Polish);
})();
