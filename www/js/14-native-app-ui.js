/* KAVYA CHAUPAL v25.90 — MODULE JS 14: ROYAL NATIVE MOBILE APP UI CONTROLLER
   Zero subtree MutationObserver • Proper openReader/openPoetProfile/openAdminDetail Hooks
   Live Today's Birthday Story Badge • Android Hardware Back & Filter Sync */
(function() {
  "use strict";
  if (window.__KC_NATIVE_UI_V2590__) return;
  window.__KC_NATIVE_UI_V2590__ = true;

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
    if (photo && (!window.kcIsEmailAvatarUrl || !window.kcIsEmailAvatarUrl(photo)) && (!window.kcIsAppLogoOrEmpty || !window.kcIsAppLogoOrEmpty(photo))) {
      avEl.innerHTML = "<img src="" + photo + "" alt="प्रोफ़ाइल" />";
    } else {
      var nm = (prof && prof.name) || (adm && adm.name) || state.currentUser.displayName || em;
      avEl.textContent = (typeof initials === "function") ? initials(nm) : String(nm).charAt(0).toUpperCase();
    }
  }

  window.kcQuickFocusSearch = function() {
    if (window.state && state.activeTab !== "poems" && typeof switchTab === "function") {
      switchTab("poems");
    }
    setTimeout(function() {
      var inp = document.getElementById("poem-search");
      if (inp) {
        inp.scrollIntoView({ behavior: "smooth", block: "center" });
        inp.focus();
      }
    }, 80);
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
    var cfg = map[kind];
    if (!cfg) return;
    try {
      if (typeof window[cfg.render] === "function") window[cfg.render]();
    } catch (e) {}
    var el = document.getElementById(cfg.id);
    var mount = document.getElementById("kc-daily-special-mount");
    var titleEl = document.getElementById("kc-daily-special-title");
    var bd = document.getElementById("kc-daily-special-sheet");
    if (!el || !mount || !bd) return;
    _dailyMountState = { el: el, origParent: el.parentNode };
    if (titleEl) titleEl.textContent = cfg.title;
    mount.innerHTML = "";
    mount.appendChild(el);
    if (!el.innerHTML || !el.innerHTML.trim()) {
      var emptyNote = document.createElement("div");
      emptyNote.style.cssText = "text-align:center; padding:18px 10px; font-size:13px; color:var(--text-muted);";
      emptyNote.textContent = "आज के लिए विशेष विवरण लोड हो रहा है या अभी कोई प्रविष्टि उपलब्ध नहीं है।";
      mount.appendChild(emptyNote);
    }
    bd.classList.add("open");
    syncModalOpenClass();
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
    if (!bd || !body) return;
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
    var safeEsc = (typeof esc === "function") ? esc : function(s) { return String(s || ""); };
    var avHtml = safePhoto ? ("<img src="" + safePhoto + "" alt="प्रोफ़ाइल" />") : (logged ? (typeof initials === "function" ? safeEsc(initials(nm)) : "👤") : "🔐");
    var favCnt = (window.state && Array.isArray(state.favorites)) ? state.favorites.length : 0;

    var activeMembers = (logged && typeof getCurrentlyActiveMembers === "function") ? getCurrentlyActiveMembers(em) : [];
    var onlineHtml = logged
      ? "<div class="kc-menu-online-strip">" +
          "<span>🟢 अभी ऑनलाइन सदस्य: <strong>" + activeMembers.length + "</strong></span>" +
          "<button type="button" class="sm-btn" onclick="kcCloseNativeMenuSheet(); openChaupalSocial();">💬 चौपाल चैट खोलें</button>" +
        "</div>"
      : "";

    var profActions = logged
      ? "<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;">" +
          "<button type="button" class="action-btn primary" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); openMyCorner();">🏛️ मेरा कॉर्नर</button>" +
          "<button type="button" class="action-btn gold" style="padding:6px 12px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); openSubmitModal('poem');">✍️ रचना पोस्ट करें</button>" +
          "<button type="button" class="sm-btn del" style="padding:6px 10px; font-size:11.5px;" onclick="kcCloseNativeMenuSheet(); if(typeof signOutAccount==='function') signOutAccount();">लॉगआउट</button>" +
        "</div>"
      : "<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;">" +
          "<button type="button" class="action-btn gold" style="padding:7px 13px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); signInWithGoogle('poet');">🔐 गूगल से लॉगिन करें</button>" +
          "<button type="button" class="action-btn primary" style="padding:7px 13px; font-size:12px;" onclick="kcCloseNativeMenuSheet(); openSubmitModal('poet');">प्रोफ़ाइल बनाएँ</button>" +
        "</div>";

    body.innerHTML =
      "<div class="kc-menu-profile-card">" +
        "<div class="kc-menu-av">" + avHtml + "</div>" +
        "<div style="min-width:0; flex:1;">" +
          "<div style="font-size:14.5px; font-weight:800; color:var(--primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">" + safeEsc(nm) + "</div>" +
          "<div style="font-size:11.5px; color:var(--text-muted); margin-top:2px; line-height:1.35;">" + safeEsc(sub) + "</div>" +
          profActions +
        "</div>" +
      "</div>" +
      onlineHtml +
      "<div class="kc-menu-grid">" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); switchTab('favorites');"><span class="kc-menu-tile-ic">♥</span><span>पसंदीदा रचनाएँ (" + favCnt + ")</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); openAiStudioModal();"><span class="kc-menu-tile-ic">✨</span><span>न्यूरो-AI सहायक</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); openMahaShabdakoshModal();"><span class="kc-menu-tile-ic">📖</span><span>महा-शब्दकोश</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); openSwarSabhaLobby();"><span class="kc-menu-tile-ic">🪔</span><span>स्वर-सभा कक्ष</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); openChaupalSocial();"><span class="kc-menu-tile-ic">📞</span><span>चौपाल सोशल कॉल</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); openNotificationsModal();"><span class="kc-menu-tile-ic">🔔</span><span>अलर्ट व सूचनाएँ</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); toggleTheme();"><span class="kc-menu-tile-ic">🌓</span><span>दिन / रात्रि थीम</span></button>" +
        "<button type="button" class="kc-menu-tile" onclick="kcCloseNativeMenuSheet(); switchTab('about');"><span class="kc-menu-tile-ic">⚙️</span><span>ऐप परिचय व अपडेट</span></button>" +
      "</div>";

    bd.classList.add("open");
    syncModalOpenClass();
  };

  window.kcCloseNativeMenuSheet = function() {
    var bd = document.getElementById("kc-native-menu-sheet");
    if (bd) bd.classList.remove("open");
    syncModalOpenClass();
  };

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
    syncActiveTabAttr();
    syncLoggedInStateAndHeaderAvatar();
    syncBirthdayStoryBadge();
    syncModalOpenClass();

    var flt = document.getElementById("home-filter-drawer");
    if (flt && !flt.__kcV2590ToggleBound) {
      flt.__kcV2590ToggleBound = true;
      flt.addEventListener("toggle", function() {
        var b = document.getElementById("kc-inline-filter-btn");
        if (b) b.classList.toggle("is-open", flt.open);
      });
    }

    if (typeof window.openModal === "function" && !window.openModal.__kcV2590Hooked) {
      var origOM = window.openModal;
      var wrappedOM = function() {
        var r = origOM.apply(this, arguments);
        syncModalOpenClass();
        return r;
      };
      wrappedOM.__kcV2590Hooked = true;
      window.openModal = wrappedOM;
    }

    if (typeof window.closeModal === "function" && !window.closeModal.__kcV2590Hooked) {
      var origCM = window.closeModal;
      var wrappedCM = function(id, fromPop) {
        if (id === "kc-daily-special-sheet") { window.kcCloseDailySpecialSheet(); return; }
        if (id === "kc-native-menu-sheet") { window.kcCloseNativeMenuSheet(); return; }
        var r = origCM.apply(this, arguments);
        syncModalOpenClass();
        return r;
      };
      wrappedCM.__kcV2590Hooked = true;
      window.closeModal = wrappedCM;
    }

    if (typeof window.switchTab === "function" && !window.switchTab.__kcV2590Hooked) {
      var origSw = window.switchTab;
      var wrappedSw = function() {
        autoCloseDailySheetIfOpen();
        var r = origSw.apply(this, arguments);
        syncActiveTabAttr();
        return r;
      };
      wrappedSw.__kcV2590Hooked = true;
      window.switchTab = wrappedSw;
    }

    if (typeof window.openReader === "function" && !window.openReader.__kcV2590Hooked) {
      var origOR = window.openReader;
      var wrappedOR = function() {
        autoCloseDailySheetIfOpen();
        return origOR.apply(this, arguments);
      };
      wrappedOR.__kcV2590Hooked = true;
      window.openReader = wrappedOR;
      window.openPoemReader = wrappedOR;
    }

    if (typeof window.openPoetProfile === "function" && !window.openPoetProfile.__kcV2590Hooked) {
      var origOPP = window.openPoetProfile;
      var wrappedOPP = function() {
        autoCloseDailySheetIfOpen();
        return origOPP.apply(this, arguments);
      };
      wrappedOPP.__kcV2590Hooked = true;
      window.openPoetProfile = wrappedOPP;
    }

    if (typeof window.openAdminDetail === "function" && !window.openAdminDetail.__kcV2590Hooked) {
      var origOAD = window.openAdminDetail;
      var wrappedOAD = function() {
        autoCloseDailySheetIfOpen();
        return origOAD.apply(this, arguments);
      };
      wrappedOAD.__kcV2590Hooked = true;
      window.openAdminDetail = wrappedOAD;
    }

    if (typeof window.renderDailyJayantiCorner === "function" && !window.renderDailyJayantiCorner.__kcV2590Hooked) {
      var origDJ = window.renderDailyJayantiCorner;
      var wrappedDJ = function() {
        var r = origDJ.apply(this, arguments);
        syncBirthdayStoryBadge();
        return r;
      };
      wrappedDJ.__kcV2590Hooked = true;
      window.renderDailyJayantiCorner = wrappedDJ;
    }

    if (typeof window.renderTopAccountBar === "function" && !window.renderTopAccountBar.__kcV2590Hooked) {
      var origAcc = window.renderTopAccountBar;
      var wrappedAcc = function() {
        var r = origAcc.apply(this, arguments);
        syncLoggedInStateAndHeaderAvatar();
        return r;
      };
      wrappedAcc.__kcV2590Hooked = true;
      window.renderTopAccountBar = wrappedAcc;
    }

    if (typeof window.setManchSub === "function" && !window.setManchSub.__kcV2590Hooked) {
      var origMS = window.setManchSub;
      var wrappedMS = function(sub) {
        var r = origMS.apply(this, arguments);
        document.querySelectorAll("#kc-manch-app-grid .kc-manch-tile").forEach(function(btn) {
          btn.classList.toggle("active", btn.getAttribute("data-sub") === sub);
        });
        return r;
      };
      wrappedMS.__kcV2590Hooked = true;
      window.setManchSub = wrappedMS;
    }
  }

  observeDirectModalOverlays();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachNativeHooks);
  } else {
    attachNativeHooks();
  }
  setTimeout(attachNativeHooks, 450);
  setTimeout(function() {
    syncLoggedInStateAndHeaderAvatar();
    syncBirthdayStoryBadge();
  }, 1400);
})();


(function kcEnsureLogoAndButtonsV2590() {
  const EMBED_LOGO = '';
  function syncHeaderLogo() {
    const img = document.getElementById('kc-hdr-logo-img') || document.querySelector('#hdr-logo-wrap img');
    if (!img) return;
    if (EMBED_LOGO && (!img.complete || img.naturalWidth === 0)) {
      img.src = EMBED_LOGO;
    }
    img.onerror = function() {
      if (EMBED_LOGO && this.src !== EMBED_LOGO) {
        this.onerror = null;
        this.src = EMBED_LOGO;
      }
    };
    const seal = document.getElementById('hdr-logo-wrap');
    if (seal) {
      seal.style.display = 'grid';
      seal.style.visibility = 'visible';
      seal.style.opacity = '1';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncHeaderLogo);
  } else {
    syncHeaderLogo();
  }
  setTimeout(syncHeaderLogo, 400);
  setTimeout(syncHeaderLogo, 1500);
  window.addEventListener('kc-app-ready', syncHeaderLogo);
})();


if (typeof window.openSwarSabhaLobby !== 'function') {
  window.openSwarSabhaLobby = function() {
    if (typeof openSwarSabhaOverlay === 'function') return openSwarSabhaOverlay();
    if (typeof switchTab === 'function') switchTab('manch');
    if (typeof showToast === 'function') showToast('🪔 स्वर-सभा कक्ष खोला जा रहा है…');
  };
}
if (typeof window.openSocialCallHub !== 'function') {
  window.openSocialCallHub = function() {
    if (typeof openChaupalSocial === 'function') return openChaupalSocial();
    if (typeof switchTab === 'function') switchTab('manch');
    if (typeof showToast === 'function') showToast('📞 सोशल कॉल व चैट खोला जा रहा है…');
  };
}
