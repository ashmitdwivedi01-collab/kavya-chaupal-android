/* KAVYA CHAUPAL v1.0.0 — MODULE JS 13: VIEW IMPRESSIONS, FIRST-LAUNCH ALERT WIZARD, HINDI/URDU PILLARS & 12 SCHOLAR SOURCES */
(function() {
  "use strict";
  if (window.__KC_EYE_IMPRESSIONS_V2510__) return;
  window.__KC_EYE_IMPRESSIONS_V2510__ = true;

  var dwellTimers = new WeakMap();
  var observedEls = new WeakSet();
  var io = null;

  function fireImpressionForEl(el) {
    if (!el || !el.isConnected || document.visibilityState !== "visible") return;
    var type = el.getAttribute("data-kc-imp-type") || "";
    var id = el.getAttribute("data-kc-imp-id") || "";
    if (!type || !id) return;
    if (type === "poem" && typeof window.recordPoemView === "function") {
      window.recordPoemView(id, "impression");
    } else if (type === "video" && typeof window.recordVideoViewUnified === "function") {
      window.recordVideoViewUnified(id, "impression");
    } else if (type === "poet" && typeof window.recordPoetView === "function") {
      var nm = el.getAttribute("data-kc-imp-name") || "";
      if (nm) window.recordPoetView(nm, "impression");
    }
  }

  function ensureObserver() {
    if (io || typeof IntersectionObserver === "undefined") return io;
    io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        var el = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          if (!dwellTimers.has(el)) {
            var tid = setTimeout(function() {
              dwellTimers.delete(el);
              fireImpressionForEl(el);
            }, 280);
            dwellTimers.set(el, tid);
          }
        } else {
          var existing = dwellTimers.get(el);
          if (existing) {
            clearTimeout(existing);
            dwellTimers.delete(el);
          }
        }
      });
    }, { threshold: [0.25] });
    return io;
  }

  function scanAndObserveImpressionCards() {
    var obs = ensureObserver();
    if (!obs) return;
    var nodes = document.querySelectorAll("[data-kc-imp-type][data-kc-imp-id]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!observedEls.has(el)) {
        observedEls.add(el);
        obs.observe(el);
      }
    }
  }

  window.kcScanImpressionCards = scanAndObserveImpressionCards;

  var scanTimer = null;
  function scheduleScan(muts) {
    if (document.visibilityState !== "visible") return;
    if (window.kcIsMediaBusy && window.kcIsMediaBusy()) return;
    if (Array.isArray(muts)) {
      var hasAdded = false;
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].addedNodes && muts[i].addedNodes.length) { hasAdded = true; break; }
      }
      if (!hasAdded) return;
    }
    if (scanTimer) return;
    scanTimer = setTimeout(function() {
      scanTimer = null;
      if (document.visibilityState === "visible" && !(window.kcIsMediaBusy && window.kcIsMediaBusy())) {
        scanAndObserveImpressionCards();
      }
    }, 520);
  }

  try {
    if (typeof MutationObserver !== "undefined") {
      var mo = new MutationObserver(scheduleScan);
      ["tab-poems", "tab-kosh", "tab-poets", "manch-videos", "tab-sahitya", "tab-favorites"].forEach(function(tid) {
        var el = document.getElementById(tid);
        if (el) mo.observe(el, { childList: true, subtree: true });
      });
    }
  } catch (e) {}

  setTimeout(scanAndObserveImpressionCards, 450);
  setTimeout(scanAndObserveImpressionCards, 1500);
})();

(function() {
  if (window.__KC_FIRST_NOTIF_WIZARD_V2549__) return;
  window.__KC_FIRST_NOTIF_WIZARD_V2549__ = true;

  var WIZ_DONE_KEY = "kc_notif_wizard_done_v1";
  var WIZ_SNOOZE_KEY = "kc_notif_wizard_snooze_until_v1";
  var _wizChecking = false;

  function getWizardPermState() {
    var isNative = !!(window.KCNativeNotify && typeof window.KCNativeNotify.getStatusJson === "function");
    var st = (typeof window.kcGetNativeCallSetupStatus === "function")
      ? window.kcGetNativeCallSetupStatus()
      : { nativeBridge: isNative, postNotifications: ("Notification" in window && Notification.permission === "granted"), fullScreenIntent: true, batteryUnrestricted: true, sdkInt: 0, manufacturer: "" };
    var needPost = !st.postNotifications;
    var _isPlayMode = !!(window.KC_PLAY_STORE_BUILD || st.playStoreBuild);
    var needBat = !!(!_isPlayMode && st.nativeBridge && !st.batteryUnrestricted);
    var needFsi = !!(!_isPlayMode && st.nativeBridge && st.sdkInt >= 34 && !st.fullScreenIntent);
    var allReady = !needPost && !needBat && !needFsi;
    return { st: st, needPost: needPost, needBat: needBat, needFsi: needFsi, allReady: allReady };
  }

  function renderNotifWizardBody() {
    var body = document.getElementById("kc-notif-wizard-body");
    if (!body) return;
    var p = getWizardPermState();
    var st = p.st;
    if (p.allReady) {
      try { localStorage.setItem(WIZ_DONE_KEY, "1"); } catch (e) {}
      body.innerHTML =
        "<div style=\"text-align:center; padding:16px 8px;\">" +
          "<div style=\"font-size:44px; margin-bottom:8px;\">🎉</div>" +
          "<div class=\"font-royal\" style=\"font-size:21px; color:var(--primary); margin-bottom:6px;\">सभी सूचनाएँ व कॉल घंटी सक्रिय हैं!</div>" +
          "<div style=\"font-size:13px; color:var(--text-muted); line-height:1.6; margin-bottom:14px;\">अब आपको नई रचना, चैट, स्वर-सभा और इनकमिंग कॉल की हर सूचना समय पर मिलेगी। बार-बार सेटिंग बदलने की आवश्यकता नहीं है।</div>" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"width:100%;\" onclick=\"kcDismissNotifWizard(true)\">✅ बहुत बढ़िया, आगे बढ़ें</button>" +
        "</div>";
      return;
    }

    var nextStepLabel = p.needPost
      ? "🔔 अभी सभी नोटिफिकेशन चालू करें (1-टैप)"
      : (p.needBat ? "🔋 बैकग्राउंड कॉल घंटी छूट चालू करें (1-टैप)" : "📞 लॉकस्क्रीन कॉल स्क्रीन अनुमति चालू करें");

    body.innerHTML =
      "<div style=\"text-align:center; margin-bottom:12px;\">" +
        "<div style=\"font-size:34px; margin-bottom:4px;\">🪔🔔📞</div>" +
        "<div class=\"font-royal\" style=\"font-size:19px; color:var(--primary);\">एक बार चालू करें — हमेशा निश्चिंत रहें</div>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); line-height:1.5; margin-top:4px;\">इनकमिंग कॉल, लाइव स्वर-सभा, चैट संदेश और नई रचनाओं की सूचनाएँ तुरंत पाने के लिए नीचे बटन दबाएँ:</div>" +
      "</div>" +
      "<div class=\"kc-wiz-row " + (st.postNotifications ? "ok" : "") + "\">" +
        "<span>🔔 <strong>फ़ोन नोटिफिकेशन व कॉल घंटी</strong></span>" +
        "<span style=\"font-weight:800; color:" + (st.postNotifications ? "#15803D" : "#B45309") + ";\">" + (st.postNotifications ? "✅ चालू" : "⏳ बाकी") + "</span>" +
      "</div>" +
      (st.nativeBridge ? (
        (!(window.KC_PLAY_STORE_BUILD || st.playStoreBuild) ? (
        "<div class=\"kc-wiz-row " + (st.batteryUnrestricted ? "ok" : "") + "\">" +
          "<span>🔋 <strong>बंद फ़ोन में तुरंत कॉल घंटी (बैटरी छूट)</strong></span>" +
          "<span style=\"font-weight:800; color:" + (st.batteryUnrestricted ? "#15803D" : "#B45309") + ";\">" + (st.batteryUnrestricted ? "✅ चालू" : "⏳ बाकी") + "</span>" +
        "</div>"
        ) : "") +
        (st.sdkInt >= 34 ? (
          "<div class=\"kc-wiz-row " + (st.fullScreenIntent ? "ok" : "") + "\">" +
            "<span>📞 <strong>लॉकस्क्रीन पर फुल-स्क्रीन कॉल</strong></span>" +
            "<span style=\"font-weight:800; color:" + (st.fullScreenIntent ? "#15803D" : "#B45309") + ";\">" + (st.fullScreenIntent ? "✅ चालू" : "⏳ बाकी") + "</span>" +
          "</div>"
        ) : "")
      ) : "") +
      "<div style=\"display:flex; flex-direction:column; gap:8px; margin-top:14px;\">" +
        "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%; padding:12px 14px; font-size:14px;\" onclick=\"kcRunOneTapNotifWizard()\">" + nextStepLabel + "</button>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"width:100%; padding:8px;\" onclick=\"kcDismissNotifWizard(false)\">अभी नहीं, बाद में याद दिलाएँ</button>" +
      "</div>";
  }

  window.kcOpenNotifWizard = function(forceOpen) {
    var m = document.getElementById("kc-notif-wizard-modal");
    if (!m) return;
    var p = getWizardPermState();
    if (!forceOpen && p.allReady) {
      try { localStorage.setItem(WIZ_DONE_KEY, "1"); } catch (e) {}
      return;
    }
    renderNotifWizardBody();
    m.classList.add("open");
  };

  window.kcDismissNotifWizard = function(markDone) {
    var m = document.getElementById("kc-notif-wizard-modal");
    if (m) m.classList.remove("open");
    try {
      if (markDone) {
        localStorage.setItem(WIZ_DONE_KEY, "1");
      } else {
        localStorage.setItem(WIZ_SNOOZE_KEY, String(Date.now() + 259200000));
      }
    } catch (e) {}
  };

  window.kcRunOneTapNotifWizard = function() {
    var p = getWizardPermState();
    if (p.needPost) {
      if (typeof window.enableDevicePushNotifications === "function") {
        window.enableDevicePushNotifications();
      } else if (window.KCNativeNotify && typeof window.KCNativeNotify.requestNotificationPermission === "function") {
        window.KCNativeNotify.requestNotificationPermission();
      } else if ("Notification" in window && typeof Notification.requestPermission === "function") {
        Notification.requestPermission().then(function() { renderNotifWizardBody(); }).catch(function() {});
      }
      setTimeout(function() {
        var p2 = getWizardPermState();
        if (p2.allReady) {
          renderNotifWizardBody();
          if (typeof showToast === "function") showToast("🎉 सभी नोटिफिकेशन व कॉल घंटी चालू हो गईं ✓");
          setTimeout(function() { window.kcDismissNotifWizard(true); }, 1100);
        } else {
          renderNotifWizardBody();
        }
      }, 900);
      return;
    }
    if (p.needBat && window.KCNativeNotify && typeof window.KCNativeNotify.requestBatteryUnrestricted === "function") {
      window.KCNativeNotify.requestBatteryUnrestricted();
      return;
    }
    if (p.needFsi && window.KCNativeNotify && typeof window.KCNativeNotify.openFullScreenIntentSettings === "function") {
      window.KCNativeNotify.openFullScreenIntentSettings();
      return;
    }
    window.kcDismissNotifWizard(true);
  };

  function maybeAutoPromptWizard() {
    if (_wizChecking) return;
    _wizChecking = true;
    try {
      if (localStorage.getItem(WIZ_DONE_KEY) === "1") return;
      var snz = parseInt(localStorage.getItem(WIZ_SNOOZE_KEY) || "0", 10);
      if (snz && Date.now() < snz) return;
      if (window.kcIsMediaBusy && window.kcIsMediaBusy()) return;
      if (window.chaupalSocialState && (chaupalSocialState.activeCallSession || chaupalSocialState.incomingCallDoc)) return;
      var sp = document.getElementById("splash-screen");
      if (sp && !sp.classList.contains("hide") && sp.style.display !== "none") {
        _wizChecking = false;
        setTimeout(maybeAutoPromptWizard, 1200);
        return;
      }
      var anyOpenModal = document.querySelector(".modal-overlay.open");
      if (anyOpenModal) return;
      var p = getWizardPermState();
      if (p.allReady) {
        try { localStorage.setItem(WIZ_DONE_KEY, "1"); } catch (e) {}
        return;
      }
      window.kcOpenNotifWizard(false);
    } catch (e) {}
  }

  // [v203 FOCUS+VISIBILITY WIZARD REFRESH]: Immediately reflects Android 13+ permission dialog dismissal!
  var _wizRefreshTmr13 = null;
  function kcRefreshOpenNotifWizardNow() {
    var m = document.getElementById("kc-notif-wizard-modal");
    if (!m || !m.classList.contains("open")) return;
    if (_wizRefreshTmr13) clearTimeout(_wizRefreshTmr13);
    _wizRefreshTmr13 = setTimeout(function() {
      _wizRefreshTmr13 = null;
      renderNotifWizardBody();
      var p = getWizardPermState();
      if (p.allReady) {
        if (typeof showToast === "function") showToast("🎉 सभी नोटिफिकेशन व कॉल अलर्ट 100% चालू हो गए ✓");
        setTimeout(function() { window.kcDismissNotifWizard(true); }, 1100);
      }
    }, 350);
  }
  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible") kcRefreshOpenNotifWizardNow();
  });
  window.addEventListener("focus", kcRefreshOpenNotifWizardNow);
  window.kcOnNativeNotifPermResult = function() { kcRefreshOpenNotifWizardNow(); };

  setTimeout(maybeAutoPromptWizard, 1500);
})();

(function() {
  if (window.__KC_PROSODY_V2554__) return;
  window.__KC_PROSODY_V2554__ = true;

  function esc2554(s) {
    return typeof esc === "function" ? esc(s) : String(s || "").replace(/[&<>"']/g, function(c) {
      return ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c] || c;
    });
  }

  /* ---------------- 1. 12-SOURCE SCHOLARLY CHHANDSHASTRA & KAVYA-VIDHA COMPENDIUM ---------------- */
  var SCHOLARLY_SOURCES_12 = [
    { no: 1, scholar: "आचार्य पिंगल", work: "छन्दःसूत्र (पिंगलशास्त्र)", domain: "वैदिक एवं लौकिक छंदशास्त्र", insight: "छंदशास्त्र के आदि प्रणेता। लघु (। = 1) व गुरु (ऽ = 2) का नियम, 8 त्रि-अक्षरी गण (यमाताराजभानसलगा), तथा सम/अर्द्धसम/विषम चरण-विधान का मूल आधार।" },
    { no: 2, scholar: "आचार्य केदार भट्ट", work: "वृत्तरत्नाकर", domain: "संस्कृत-हिंदी वर्णवृत्त", insight: "लौकिक वर्णवृत्तों (इन्द्रवज्रा, उपेन्द्रवज्रा, मालिनी, शिखरिणी, मन्दाक्रान्ता, शार्दूलविक्रीडित, स्रग्धरा) के अचूक गण-सूत्र, यति-स्थान व पादांत लघु-गुरु छूट के मानक नियम।" },
    { no: 3, scholar: "आचार्य गंगादास", work: "छन्दोमञ्जरी", domain: "वर्णिक व मात्रिक छंद", insight: "लघु-गुरु निर्धारण का प्रसिद्ध सूत्र — ‘सानुस्वारश्च दीर्घश्च विसर्गी च गुरुर्भवेत्’ तथा संयुक्त वर्ण से पूर्व लघु का गुरु (भार-स्थानांतरण) होने का वैज्ञानिक नियम।" },
    { no: 4, scholar: "महाकवि कालिदास", work: "श्रुतबोध", domain: "सुगम छंद-शिक्षण", insight: "सरल लक्षण-सह-उदाहरण पद्धति, जिसमें छंद की परिभाषा स्वयं उसी छंद में रची गई है जिससे लय व गण-क्रम का तत्काल अभ्यास संभव होता है।" },
    { no: 5, scholar: "आचार्य क्षेमेन्द्र", work: "सुवृत्ततिलक", domain: "रसानुकूल छंद-विनियोग", insight: "काव्य के रस व भाव के अनुरूप छंद चयन का सिद्धांत — नीति/शास्त्र में अनुष्टुप्, वीर-रौद्र में वसन्ततिलका/कवित्त, करुण-शृंगार में मन्दाक्रान्ता/सवैया/गीत।" },
    { no: 6, scholar: "आचार्य हेमचन्द्र", work: "छन्दोऽनुशासन", domain: "प्राकृत–अपभ्रंश मात्रिक छंद", insight: "दोहा (13+11, सम अंत २१), चौपाई (16 मात्रा), रोला (11+13=24), उल्लाला व छप्पय जैसे उत्तर भारतीय मात्रिक छंदों की ऐतिहासिक एवं शास्त्रीय व्यवस्था।" },
    { no: 7, scholar: "आचार्य भिखारीदास", work: "छन्दार्णव पिंगल", domain: "रीतिकालीन हिंदी छंदशास्त्र", insight: "हिंदी के लोकप्रिय मुक्त वर्णिक (मनहरण, रूप, देव, जलहरण घनाक्षरी/कवित्त — 31 से 33 वर्ण) तथा मत्तगयन्द, दुर्मिल, किरीट आदि सवैया भेदों का विस्तृत विवेचन।" },
    { no: 8, scholar: "जगन्नाथ प्रसाद ‘भानु’", work: "छन्द प्रभाकर (1894)", domain: "आधुनिक मानक हिंदी पिंगल", insight: "आधुनिक हिंदी छंदशास्त्र का सर्वाधिक प्रामाणिक आधार-ग्रंथ — सम, अर्द्धसम व विषम मात्रिक छंदों (दोहा, सोरठा, चौपाई, रोला, बरवै, कुण्डलिया, छप्पय, सार, सरसी, ताटंक, लावणी) के सटीक यति व चरणांत नियम।" },
    { no: 9, scholar: "डॉ. पुत्तूलाल शुक्ल एवं आचार्य ओम नीरव", work: "आधुनिक हिंदी छंद-विवेचन एवं मापनी सिद्धांत", domain: "मापनी-युक्त बनाम मापनी-मुक्त छंद", insight: "17+ मापनी-युक्त वाचिक छंदों (मधुमालती, गीतिका, हरिगीतिका, विधाता आदि) को मापनी-मुक्त मात्रिक छंदों (दोहा, चौपाई, रोला) से पृथक रखने तथा ‘१+१→२’ संयोग व उच्चारण-आधारित वाचिक भार का स्पष्ट विज्ञान।" },
    { no: 10, scholar: "आचार्य दण्डी एवं रायकृष्ण दास", work: "काव्यादर्श तथा ‘साधना’ (1916)", domain: "गद्यकाव्य / गद्यगीत विधा", insight: "दण्डी ने गद्यकाव्य को काव्य का स्वतंत्र भेद माना; हिंदी में रायकृष्ण दास, वियोगी हरि, चतुरसेन शास्त्री, अज्ञेय, दिनकर व दिनेशनंदिनी डालमिया ने छंद-मुक्त किंतु सघन बिंबात्मक, रसमय गद्यकाव्य परंपरा स्थापित की।" },
    { no: 11, scholar: "इमाम ख़लील बिन अहमद फ़राहीदी", work: "इल्म-ए-अरूज़ (मूल अरबी-फ़ारसी छंदशास्त्र)", domain: "19 मूल बहरें व अरकान", insight: "उर्दू-फ़ारसी शायरी के 8 मूल अरकान (फ़ऊलुन, फ़ाइलुन, मफ़ाईलुन, फ़ाइलातुन, मुस्तफ़इलुन आदि), 19 मूल बहरें, ज़िहाफ़ात से निर्मित 185+ मुज़ाहिफ़ रूप, तलफ़्फ़ुज़-आधारित तक़्तीअ, मात्रा-पतन (तख़फ़ीफ़) और वस्ल/इज़ाफ़त के नियम।" },
    { no: 12, scholar: "मौलाना अल्ताफ़ हुसैन हाली एवं शम्सुर्रहमान फ़ारूक़ी", work: "मुक़द्दमा-ए-शेर-ओ-शायरी एवं अरूज़, आहंग और बयान", domain: "उर्दू असनाफ़-ए-सुख़न (विधाएँ)", insight: "ग़ज़ल (मतला, हुस्न-ए-मतला, मक़्ता, हर्फ़-ए-रवी, क़ाफ़िया, रदीफ़), नज़्म (पाबंद, आज़ाद, मुअर्रा), रुबाई (हज़ज अख़रब के 24 विशिष्ट वज़्न), क़ता, मसनवी, क़सीदा और मर्सिया का सूक्ष्म शिल्प-विभाजन।" }
  ];

  var HINDI_VIDHA_MATRIX = [
    { name: "दोहा / सोरठा / बरवै / उल्लाला", type: "अर्द्धसम मात्रिक", detail: "दोहा (13+11, सम अंत २१), सोरठा (11+13, विषम तुक व अंत २१), बरवै (12+7, अंत १२), उल्लाला (15+13 = 28)।" },
    { name: "चौपाई / रोला / सार / सरसी / लावणी", type: "मापनी-मुक्त सम मात्रिक", detail: "चौपाई (16 मा., अंत १२१/२२१ वर्जित), रोला (11+13=24 मा.), सरसी (16+11=27 मा.), सार (16+12=28 मा.), लावणी/ताटंक (16+14=30 मा.)।" },
    { name: "कुण्डलिया / कुण्डलिनी / छप्पय", type: "विषम मात्रिक छंद", detail: "कुण्डलिया (2 दोहा + 4 रोला = 6 चरण, आदि-अंत एक शब्द), कुण्डलिनी (2 दोहा + 2 अर्धरोला = 4 चरण), छप्पय (4 रोला + 2 उल्लाला = 6 चरण)।" },
    { name: "गीतिका / हरिगीतिका / विधाता आदि (17+ छंद)", type: "मापनी-युक्त वाचिक मात्रिक", detail: "निश्चित लघु-गुरु मापनी (जैसे गीतिका २१२२×3+२१२ = 26, हरिगीतिका २२१२×4 = 28) जहाँ आवश्यकतानुसार १+१=२ संयोग मान्य है।" },
    { name: "घनाक्षरी / कवित्त (12 भेद) एवं सवैया (48+ वृत्त)", type: "मुक्त वर्णिक व गणबद्ध वर्णवृत्त", detail: "मनहरण (16+15=31 वर्ण, अंत गुरु), रूप (32), देव (33); मत्तगयन्द/दुर्मिल/किरीट सवैया (22–26 वर्ण, कठोर गण-क्रम)।" },
    { name: "गीत / नवगीत / गीतिका (विधा)", type: "गेय पद्य विधाएँ", detail: "गीत (स्थायी मुखड़ा + 3–5 अंतरे + टेक), नवगीत (1958 ‘गीतांगिनी’ परंपरा • आधुनिक बिंब व पूर्व-मात्रा समांत), गीतिका विधा (मुखड़ा + युग्म)।" },
    { name: "मुक्तक / हाइकु / तांका / नई कविता", type: "लघु एवं आधुनिक काव्य विधाएँ", detail: "मुक्तक (4 पंक्तियाँ • AABA तुक व स्वतंत्र भाव), हाइकु (5+7+5 = 17 वर्ण), तांका (5+7+5+7+7 = 31 वर्ण), नई कविता/अतुकांत (आंतरिक लय व बिंब)।" },
    { name: "गद्यकाव्य / गद्यगीत (विशेष विधा)", type: "काव्यात्मक गद्य विधा", detail: "छंद व तुकांत से मुक्त किंतु कविता जैसी रसमयता, चित्रात्मकता, संक्षिप्तता व भाव-लय (दण्डी, रायकृष्ण दास ‘साधना’, वियोगी हरि, अज्ञेय, दिनकर)।" }
  ];

  var URDU_VIDHA_MATRIX = [
    { name: "ग़ज़ल", type: "अरूज़-बद्ध स्वतंत्र अशआर", detail: "एक ही बहर में 5+ शेर; प्रथम शेर मतला (AA), संभव हो तो हुस्न-ए-मतला, शेष शेरों के सानी मिसरे में समान क़ाफ़िया (+ वैकल्पिक रदीफ़); अंतिम शेर में तख़ल्लुस (मक़्ता)।" },
    { name: "क़ता (क़िता)", type: "4 मिसरे • विचार-शृंखला", detail: "एक ही बहर में 2 शेर (4 मिसरे) जिनमें केवल सम पंक्तियाँ (2 व 4 — ABCB) तुकांत होती हैं और चारों मिसरे एक ही सुसंगत विषय को पूर्ण करते हैं।" },
    { name: "रुबाई", type: "4 मिसरे AABA • विशिष्ट 24 वज़्न", detail: "बह्र-ए-हज़ज अख़रब/अख़रम के 24 निर्धारित वज़्नों (मूलतः ला हौला वला क़ुव्वता इल्ला बिल्लाह) में रचित 4 मिसरों की सूक्ति/दर्शन रचना; चौथे मिसरे में सर्वाधिक प्रभाव।" },
    { name: "नज़्म (पाबंद • आज़ाद • मुअर्रा)", type: "एकल विषय केंद्रित काव्य", detail: "पूरी कविता एक शीर्षक व कथ्य पर केंद्रित। पाबंद नज़्म में बहर व क़ाफ़िया नियमित; मुअर्रा में बहर समान पर क़ाफ़िया नहीं; आज़ाद नज़्म में अरकान की संख्या पंक्ति-वार स्वतंत्र।" },
    { name: "मसनवी", type: "युग्म-तुकांत प्रबंध काव्य", detail: "प्रत्येक शेर का अपना स्वतंत्र क़ाफ़िया (AA, BB, CC, DD…), प्रायः छोटी व प्रवाहमयी बहरों (मुतक़ारिब, हज़ज मुसद्दस, रमल मुसद्दस) में दीर्घ कथा या प्रेम-आख्यान।" },
    { name: "क़सीदा एवं मर्सिया", type: "प्रशस्ति एवं शोककाव्य", detail: "क़सीदा: मतला-युक्त लंबी प्रशस्ति/व्यंग्य रचना (तश्बीब, गुरेज़, मद्ह, दुआ)। मर्सिया: करुण रस प्रधान शोककाव्य, प्रायः मुसद्दस (6-पंक्ति बंद: AAAA BB) में।" }
  ];

  /* ---------------- 2. 3-WAY PILLAR SWITCH (HINDI vs URDU vs AUTO) ---------------- */
  function classifyOptgroupPillar(labelTxt, ogEl) {
    var dp = ogEl.getAttribute("data-pillar");
    if (dp === "hindi" || dp === "urdu") return dp;
    var lbl = String(labelTxt || "");
    if (/उर्दू|बहरें|बह्र|अरूज़|ग़ज़ल/.test(lbl)) return "urdu";
    return "hindi";
  }

  function applyPillarFilterToGanakaUI() {
    var pil = (window.state && state.matraProsodyPillar) || "auto";
    var bar = document.getElementById("kc-prosody-pillar-bar-2554");
    if (bar) {
      bar.querySelectorAll(".kc-pillar-btn-2554").forEach(function(b) {
        var isAct = (b.getAttribute("data-pil") === pil);
        b.classList.toggle("active", isAct);
      });
    }

    var sel = document.getElementById("matra-target-select");
    if (sel) {
      // [v26.05] Snapshot ALL optgroups once; physically detach/reattach for 100% Android WebView native spinner compatibility!
      if (!sel._kcAllOptgroups2555 || sel.querySelectorAll("optgroup").length > sel._kcAllOptgroups2555.length) {
        var snap = [];
        var curOgs = sel.querySelectorAll("optgroup");
        for (var si = 0; si < curOgs.length; si++) {
          snap.push({ node: curOgs[si], pillar: classifyOptgroupPillar(curOgs[si].label, curOgs[si]) });
        }
        if (snap.length) sel._kcAllOptgroups2555 = snap;
      }
      var prevVal = (window.state && state.matraTargetChhand) || sel.value || "auto";
      var autoOpt = sel.querySelector('option[value="auto"]');
      if (autoOpt) {
        autoOpt.textContent = pil === "hindi"
          ? "🇮🇳 स्वतः हिंदी छंद व विधा पहचान (ग़ज़ल से पूर्णतः पृथक)"
          : (pil === "urdu"
              ? "🕌 स्वतः उर्दू बहर व अरूज़ तक़्तीअ (185 बहर कोष)"
              : "✨ स्मार्ट स्वतः पहचान (हिंदी छंद • गीत • गद्यकाव्य • ग़ज़ल)");
      }
      var allSnap = sel._kcAllOptgroups2555 || [];
      for (var ri = 0; ri < allSnap.length; ri++) {
        var itemOg = allSnap[ri];
        var shouldShow = (pil === "auto") || (itemOg.pillar === pil);
        if (shouldShow) {
          itemOg.node.hidden = false;
          itemOg.node.disabled = false;
          itemOg.node.style.display = "";
          sel.appendChild(itemOg.node);
        } else if (itemOg.node.parentNode === sel) {
          sel.removeChild(itemOg.node);
        }
      }
      // Restore previously selected target if still present under this pillar, otherwise fall back safely to auto
      var stillExists = false;
      for (var oi = 0; oi < sel.options.length; oi++) {
        if (sel.options[oi].value === prevVal) { stillExists = true; break; }
      }
      if (stillExists) {
        sel.value = prevVal;
      } else {
        sel.value = "auto";
        if (window.state) state.matraTargetChhand = "auto";
      }
    }

    // Also filter the Quick Sample Strip rows to match active pillar cleanly!
    var sBar = document.getElementById("kc-arooz-sample-bar-2541");
    if (sBar && sBar.children.length >= 2) {
      var hiRow = sBar.children[0];
      var urRow = sBar.children[1];
      if (hiRow) hiRow.style.display = (pil === "urdu") ? "none" : "flex";
      if (urRow) urRow.style.display = (pil === "hindi") ? "none" : "flex";
    }
    if (typeof window.kcSyncChhandPickerUI === "function") window.kcSyncChhandPickerUI();
  }

  window.kcApplyProsodyPillarFilter = applyPillarFilterToGanakaUI;
  window.kcSetProsodyPillar = function(pil) {
    var clean = (pil === "hindi" || pil === "urdu") ? pil : "auto";
    if (window.state) {
      state.matraProsodyPillar = clean;
      state.matraTargetChhand = "auto";
    }
    var sel = document.getElementById("matra-target-select");
    if (sel) sel.value = "auto";
    applyPillarFilterToGanakaUI();
    if (typeof window.updateMatraResultsOnly === "function") window.updateMatraResultsOnly(true);
    if (typeof window.kcRefreshLiveRuknBar2542 === "function") window.kcRefreshLiveRuknBar2542();
    if (typeof showToast === "function") {
      showToast(clean === "hindi"
        ? "🇮🇳 हिंदी छंद व विधा मोड सक्रिय — केवल हिंदी छंदशास्त्र लागू होगा ✓"
        : (clean === "urdu"
            ? "🕌 उर्दू अरूज़ व ग़ज़ल मोड सक्रिय — 185 बहर तक़्तीअ लागू ✓"
            : "✨ स्मार्ट ऑटो मोड सक्रिय (हिंदी-प्रथम + सटीक ग़ज़ल पहचान) ✓"));
    }
  };

  function injectScholarlyCompendiumInVidhaTab() {
    var pane = document.getElementById("manch-matra");
    if (!pane) return;
    // [v190 ENGLISH-SAFE VIDHA COMPENDIUM DETECT]: Use kcGetChhandHubState() / data-chhand-tab (works in English mode!)
    var activeSubBtn = pane.querySelector(".chhand-subbtn.active");
    var hubSt13 = (typeof window.kcGetChhandHubState === "function") ? window.kcGetChhandHubState() : null;
    var activeTab13 = (hubSt13 && hubSt13.tab) || (activeSubBtn && activeSubBtn.getAttribute("data-chhand-tab")) || "";
    if (activeTab13 !== "vidha") return;
    if (document.getElementById("kc-12sources-compendium-2554")) return;

    var hostWrap = document.getElementById("kc-deep-vidha-guide-2544") || pane;
    var box = document.createElement("div");
    box.id = "kc-12sources-compendium-2554";
    box.style.marginTop = "12px";

    var hiRows = HINDI_VIDHA_MATRIX.map(function(v) {
      return "<div class=\"kc-src-card-2554\" style=\"border-left-color:#16A34A;\">" +
        "<div><strong style=\"color:#15803D;\">" + esc2554(v.name) + "</strong> <span class=\"mini-badge\">" + esc2554(v.type) + "</span></div>" +
        "<div style=\"margin-top:3px; color:var(--text-muted);\">" + esc2554(v.detail) + "</div>" +
      "</div>";
    }).join("");

    var urRows = URDU_VIDHA_MATRIX.map(function(v) {
      return "<div class=\"kc-src-card-2554\" style=\"border-left-color:#7B1620;\">" +
        "<div><strong style=\"color:var(--primary);\">" + esc2554(v.name) + "</strong> <span class=\"mini-badge\">" + esc2554(v.type) + "</span></div>" +
        "<div style=\"margin-top:3px; color:var(--text-muted);\">" + esc2554(v.detail) + "</div>" +
      "</div>";
    }).join("");

    var srcRows = SCHOLARLY_SOURCES_12.map(function(s) {
      return "<div class=\"kc-src-card-2554\">" +
        "<div><strong>" + s.no + ". " + esc2554(s.scholar) + "</strong> — <em style=\"color:var(--primary);\">" + esc2554(s.work) + "</em> <span class=\"mini-badge\">" + esc2554(s.domain) + "</span></div>" +
        "<div style=\"margin-top:3px; color:var(--text-muted);\">" + esc2554(s.insight) + "</div>" +
      "</div>";
    }).join("");

    box.innerHTML =
      "<details class=\"kc-folder-card\" open>" +
        "<summary class=\"kc-folder-sum\">" +
          "<span class=\"kc-folder-sum-title\">🇮🇳 हिंदी काव्य विधाएँ एवं छंद-वर्गीकरण (गद्यकाव्य सहित)</span>" +
          "<span class=\"kc-folder-sum-meta\"><span>8 प्रमुख वर्ग</span><span class=\"kc-folder-chev\">▾</span></span>" +
        "</summary>" +
        "<div class=\"kc-folder-body\">" + hiRows + "</div>" +
      "</details>" +
      "<details class=\"kc-folder-card\">" +
        "<summary class=\"kc-folder-sum\">" +
          "<span class=\"kc-folder-sum-title\">🕌 उर्दू काव्य विधाएँ एवं असनाफ़-ए-सुख़न (पृथक खंड)</span>" +
          "<span class=\"kc-folder-sum-meta\"><span>6 प्रमुख वर्ग</span><span class=\"kc-folder-chev\">▾</span></span>" +
        "</summary>" +
        "<div class=\"kc-folder-body\">" + urRows + "</div>" +
      "</details>" +
      "<details class=\"kc-folder-card\">" +
        "<summary class=\"kc-folder-sum\">" +
          "<span class=\"kc-folder-sum-title\">📚 12 प्रामाणिक छंदशास्त्री, विद्वान एवं आधार-ग्रंथ</span>" +
          "<span class=\"kc-folder-sum-meta\"><span>12 शास्त्रीय स्रोत</span><span class=\"kc-folder-chev\">▾</span></span>" +
        "</summary>" +
        "<div class=\"kc-folder-body\">" + srcRows + "</div>" +
      "</details>";

    hostWrap.appendChild(box);
  }

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderMatraPane:after", "13_prosody_pillar_bar", function() {
      var gBox = document.getElementById("kc-ganak-v46-box");
      var sel = document.getElementById("matra-target-select");
      if (gBox && sel && !document.getElementById("kc-prosody-pillar-bar-2554")) {
        var pilBar = document.createElement("div");
        pilBar.id = "kc-prosody-pillar-bar-2554";
        pilBar.className = "kc-pillar-bar-2554";
        pilBar.innerHTML =
          "<button type=\"button\" class=\"kc-pillar-btn-2554 is-hindi\" data-pil=\"hindi\" onclick=\"kcSetProsodyPillar('hindi')\">🇮🇳 हिंदी छंद<br/><span style=\"font-size:10px; font-weight:600; opacity:0.9;\">पृथक हिंदी जाँच</span></button>" +
          "<button type=\"button\" class=\"kc-pillar-btn-2554 is-urdu\" data-pil=\"urdu\" onclick=\"kcSetProsodyPillar('urdu')\">🕌 उर्दू अरूज़<br/><span style=\"font-size:10px; font-weight:600; opacity:0.9;\">185 बहर व ग़ज़ल</span></button>" +
          "<button type=\"button\" class=\"kc-pillar-btn-2554 is-auto\" data-pil=\"auto\" onclick=\"kcSetProsodyPillar('auto')\">✨ स्मार्ट ऑटो<br/><span style=\"font-size:10px; font-weight:600; opacity:0.9;\">दोनों व्यवस्थाएँ</span></button>";
        var selField = sel.closest ? sel.closest(".field") : sel.parentNode;
        if (selField && selField.parentNode) {
          selField.parentNode.insertBefore(pilBar, selField);
        }
      }
      applyPillarFilterToGanakaUI();
      injectScholarlyCompendiumInVidhaTab();
    }, 70);
  }
})();

(function() {
  if (window.__KC_CHHAND_EXPANSION_V2579__) return;
  window.__KC_CHHAND_EXPANSION_V2579__ = true;

  // 1. Add missing Classical Varnavritta & Savaiya Chhands into VARNIK_CHHAND_CATALOG (10+ Authoritative Sources!)
  var EXTRA_VARNIK_V2579 = [
    {
      id: "v_durmil_savaiya", name: "दुर्मिल सवैया / चन्द्रकला (वर्णिक • 24 वर्ण)", varnaCount: 24, isMuktVarnik: false,
      pattern12: "112112112112112112112112",
      ganaFormula: "8 सगण (स स स स स स स स = ११२ × 8)",
      laghuGuruStr: "११२ ११२ ११२ ११२ ११२ ११२ ११२ ११२",
      yati: "12, 12 वर्ण पर सहज यति",
      def: "आठ सगणों (११२ × 8) के प्रवाह से निर्मित 24 वर्णों का अत्यंत मधुर व लोकप्रिय सवैया भेद।",
      rule: "• प्रति चरण 24 वर्ण (8 सगण = ११२ × 8)।\n• सूक्ष्म अंतर: मत्तगयंद (7 भगण + २ गुरु = 23 वर्ण) व किरीट (8 भगण = 24 वर्ण) से भिन्न, इसमें 8 सगण (११२) रहते हैं।",
      workLabel: "शास्त्रीय उदाहरण (तुलसीदास)",
      workText: "पुर तें निकसीं रघुबीर-बधू, धरि धीर दए मग में डग द्वै।\nझलकीं भरि भाल कनी जल की, पुट सूखि गए मधुराधर वै॥",
      poet: "गोस्वामी तुलसीदास (कवितावली)"
    },
    {
      id: "v_kirit_savaiya", name: "किरीट सवैया (वर्णिक • 24 वर्ण)", varnaCount: 24, isMuktVarnik: false,
      pattern12: "211211211211211211211211",
      ganaFormula: "8 भगण (भ भ भ भ भ भ भ भ = २११ × 8)",
      laghuGuruStr: "२११ २११ २११ २११ २११ २११ २११ २११",
      yati: "12, 12 वर्ण पर यति",
      def: "आठ भगणों (२११ × 8) से निर्मित 24 वर्णों का ओजस्वी सवैया छंद।",
      rule: "• प्रति चरण 24 वर्ण (8 भगण = २११ × 8) • कुल 32 मात्राएँ।\n• सूक्ष्म अंतर: दुर्मिल (8 सगण) के विपरीत इसमें 8 भगण (२११) होते हैं।",
      workLabel: "शास्त्रीय उदाहरण",
      workText: "सीस किरीट सुहावन सोहत, लोचन कंज विशाल लसे मन।\nनूपुर बाजन पाँवन पावन, मोहन मूरत प्राण बसे तन॥",
      poet: "रीतिकालीन मानक सवैया"
    },
    {
      id: "v_arsaat_savaiya", name: "अरसात सवैया (वर्णिक • 24 वर्ण)", varnaCount: 24, isMuktVarnik: false,
      pattern12: "211211211211211211211212",
      ganaFormula: "7 भगण + 1 रगण (२११ × 7 + २१२)",
      laghuGuruStr: "२११ २११ २११ २११ २११ २११ २११ २१२",
      yati: "12, 12 वर्ण पर यति",
      def: "सात भगण और अंत में एक रगण (२१२) से निर्मित 24 वर्णों का सवैया।",
      rule: "• प्रति चरण 24 वर्ण (7 भगण + रगण)।\n• सूक्ष्म अंतर: किरीट सवैया के अंतिम भगण (२११) के स्थान पर रगण (२१२) आने से ‘अरसात’ बनता है।",
      workLabel: "शास्त्रीय लक्षण",
      workText: "सीस किरीट सुहावन सोहत, लोचन कंज विशाल लसा सदा।\nनूपुर बाजन पाँवन पावन, मोहन मूरत प्राण बसा सदा॥",
      poet: "छंद-प्रभाकर परंपरा"
    },
    {
      id: "v_sundari_savaiya", name: "सुन्दरी सवैया (वर्णिक • 25 वर्ण)", varnaCount: 25, isMuktVarnik: false,
      pattern12: "1121121121121121121121122",
      ganaFormula: "8 सगण + 1 गुरु (११२ × 8 + २)",
      laghuGuruStr: "११२ ११२ ११२ ११२ ११२ ११२ ११२ ११२ २",
      yati: "12, 13 वर्ण पर सहज यति",
      def: "आठ सगण के अंत में एक गुरु जुड़ने से 25 वर्णों का सुन्दरी सवैया बनता है।",
      rule: "• प्रति चरण 25 वर्ण (दुर्मिल सवैया + 1 गुरु)।",
      workLabel: "शास्त्रीय लक्षण",
      workText: "हरि नाम सुधा रस पान करो, मन मंदिर में सुख दीप जलेगा।\nमधु गीत गुँजे नव प्रात खिले, उर आँगन में नव फूल खिलेगा॥",
      poet: "छन्दार्णव पिंगल परंपरा"
    },
    {
      id: "v_shalini", name: "शालिनी छंद (सम वर्णिक • 11 वर्ण)", varnaCount: 11, isMuktVarnik: false,
      pattern12: "22222122122",
      ganaFormula: "मगण + तगण + तगण + दो गुरु (म त त ग ग)",
      laghuGuruStr: "२२२ २२१ २२१ २२",
      yati: "4, 7 वर्ण पर अनिवार्य यति",
      def: "आचार्य केदारभट्ट (वृत्तरत्नाकर) का प्रसिद्ध 11-वर्णीय गंभीर वर्णवृत्त।",
      rule: "• प्रति चरण 11 वर्ण: २२२ २२१ २२१ २२ (4, 7 पर यति)।\n• सूक्ष्म अंतर: इन्द्रवज्रा (२२१ २२१ १२१ २२) से भिन्न, इसका आरम्भ मगण (२२२) से होता है।",
      workLabel: "शास्त्रीय उदाहरण (वृत्तरत्नाकर)",
      workText: "मात्तौ गौ चेच्छालिनी वेदलोकैः।",
      poet: "आचार्य केदारभट्ट"
    },
    {
      id: "v_rathoddhata", name: "रथोद्धता छंद (सम वर्णिक • 11 वर्ण)", varnaCount: 11, isMuktVarnik: false,
      pattern12: "21211121212",
      ganaFormula: "रगण + नगण + रगण + लघु + गुरु (र न र ल ग)",
      laghuGuruStr: "२१२ १११ २१२ १२",
      yati: "चरणांत पर यति",
      def: "रगण, नगण, रगण, लघु, गुरु के क्रम से 11 वर्णों का प्रवाहमय संस्कृत-हिंदी वर्णवृत्त।",
      rule: "• प्रति चरण 11 वर्ण: २१२ १११ २१२ १२।\n• सूक्ष्म अंतर: स्वागता (र न भ ग ग) के अंतिम भाग से भिन्न, इसमें रगण-लघु-गुरु आता है।",
      workLabel: "शास्त्रीय उदाहरण (वृत्तरत्नाकर)",
      workText: "रान्नराविह रथोद्धता लगौ।",
      poet: "आचार्य केदारभट्ट"
    },
    {
      id: "v_swagata", name: "स्वागता छंद (सम वर्णिक • 11 वर्ण)", varnaCount: 11, isMuktVarnik: false,
      pattern12: "21211121122",
      ganaFormula: "रगण + नगण + भगण + दो गुरु (र न भ ग ग)",
      laghuGuruStr: "२१२ १११ २११ २२",
      yati: "चरणांत पर यति",
      def: "रगण, नगण, भगण व दो गुरु से निर्मित 11 वर्णों का कोमल वर्णवृत्त।",
      rule: "• प्रति चरण 11 वर्ण: २१२ १११ २११ २२।\n• सूक्ष्म अंतर: रथोद्धता से केवल 9वें-10वें वर्ण का सूक्ष्म भेद (२११ २२ बनाम २१२ १२)।",
      workLabel: "शास्त्रीय उदाहरण (वृत्तरत्नाकर)",
      workText: "स्वागता रनभगैर्गुरुणा च।",
      poet: "आचार्य केदारभट्ट"
    },
    {
      id: "v_praharshini", name: "प्रहर्षिणी छंद (सम वर्णिक • 13 वर्ण)", varnaCount: 13, isMuktVarnik: false,
      pattern12: "2221111212122",
      ganaFormula: "मगण + नगण + जगण + रगण + गुरु (म न ज र ग)",
      laghuGuruStr: "२२२ १११ १२१ २१२ २",
      yati: "3, 10 वर्ण पर यति",
      def: "हर्ष व उत्साह भाव का 13-वर्णीय शास्त्रीय वर्णवृत्त।",
      rule: "• प्रति चरण 13 वर्ण: २२२ १११ १२१ २१२ २ (3, 10 पर यति)।",
      workLabel: "शास्त्रीय लक्षण",
      workText: "आशा दीप जलत नित्य साधना में।\nगाता गीत मधुर प्राण भावना में॥",
      poet: "आचार्य केदारभट्ट"
    },
    {
      id: "v_vidyunmala", name: "विद्युन्माला छंद (सम वर्णिक • 8 वर्ण)", varnaCount: 8, isMuktVarnik: false,
      pattern12: "22222222",
      ganaFormula: "मगण + मगण + दो गुरु (म म ग ग — सभी 8 गुरु)",
      laghuGuruStr: "२२२ २२२ २२",
      yati: "4, 4 वर्ण पर यति",
      def: "सभी आठों वर्ण गुरु होने से अत्यंत दीप्त व तेजस्वी 8-वर्णीय वर्णवृत्त।",
      rule: "• प्रति चरण 8 वर्ण (सभी गुरु = 16 मात्रा) • 4, 4 वर्ण पर यति।",
      workLabel: "शास्त्रीय उदाहरण",
      workText: "मो मो गो गो विद्युन्माला।",
      poet: "आचार्य गंगादास (छन्दोमञ्जरी)"
    },
    {
      id: "v_anushtup", name: "अनुष्टुप् / श्लोक छंद (वर्णिक • 8 वर्ण)", varnaCount: 8, isMuktVarnik: false,
      pattern12: "ANUSHTUP_8",
      ganaFormula: "8 वर्ण प्रति पाद • 5वाँ सर्वत्र लघु, 6वाँ सर्वत्र गुरु, 7वाँ विषम में गुरु व सम में लघु",
      laghuGuruStr: "× × × × १ २ २/१ ×",
      yati: "प्रत्येक 8 वर्ण के पादांत पर",
      def: "रामायण, महाभारत व गीता का सर्वप्रमुख शास्त्रीय श्लोक छंद (चार पाद × 8 = 32 वर्ण)।",
      rule: "• प्रत्येक चरण में 8 वर्ण।\n• पाँचवाँ वर्ण सर्वत्र लघु (१), छठा वर्ण सर्वत्र गुरु (२)।\n• सातवाँ वर्ण विषम पाद (1 व 3) में गुरु (२) और सम पाद (2 व 4) में लघु (१)।",
      workLabel: "शास्त्रीय उदाहरण (श्रीमद्भगवद्गीता)",
      workText: "धर्मक्षेत्रे कुरुक्षेत्रे\nसमवेता युयुत्सवः।\nमामकाः पाण्डवाश्चैव\nकिमकुर्वत सञ्जय॥",
      poet: "महर्षि वेदव्यास"
    },
    {
      id: "v_upajati", name: "उपजाति छंद (मिश्र वर्णिक • 11 वर्ण)", varnaCount: 11, isMuktVarnik: false,
      pattern12: "UPAJATI_11",
      ganaFormula: "इन्द्रवज्रा व उपेन्द्रवज्रा का मिश्रण (प्रथम वर्ण लघु या गुरु • शेष २२१ १२१ २२)",
      laghuGuruStr: "१/२ २१ २२१ १२१ २२",
      yati: "चरणांत पर यति",
      def: "जहाँ कुछ चरण इन्द्रवज्रा (आदि गुरु) और कुछ उपेन्द्रवज्रा (आदि लघु) हों, वह 11-वर्णीय उपजाति कहलाता है।",
      rule: "• प्रति चरण 11 वर्ण। प्रथम वर्ण 1 या 2 हो सकता है; शेष 10 वर्ण (२१ २२१ १२१ २२) स्थिर रहते हैं।",
      workLabel: "शास्त्रीय उदाहरण (कालिदास)",
      workText: "अस्त्युत्तरस्यां दिशि देवतात्मा\nहिमालयो नाम नगाधिराजः।",
      poet: "महाकवि कालिदास (कुमारसम्भवम्)"
    }
  ];

  if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) {
    EXTRA_VARNIK_V2579.forEach(function(vc) {
      if (!vc.distinction && vc.rule) vc.distinction = vc.rule;
      if (!vc.example && vc.workText) vc.example = vc.workText;
      if (!window.VARNIK_CHHAND_CATALOG.some(function(x) { return x && x.id === vc.id; })) {
        window.VARNIK_CHHAND_CATALOG.push(vc);
      }
    });
  }

  // 2. Add missing Matrik Maapni-Mukt entries into MATRIK_CHHAND_DATA (अहीर, कुण्डलिनी, आर्या, निश्चल, विष्णुपद, शंकर, रास, सार)
  var EXTRA_MATRIK_V2579 = [
    {
      id: "m_ahir", name: "अहीर / आभीर छंद (मापनी-मुक्त सम मात्रिक • 11 मात्रा)", sub: "सम मात्रिक • 11 मात्रा • अंत जगण (१२१)",
      maapniType: "maapni_mukt",
      def: "ग्यारह मात्राओं का लघु सम मात्रिक छंद जिसके चरणांत में जगण (१२१) अनिवार्य होता है।",
      rule: "• प्रति चरण 11 मात्राएँ • चरणांत जगण (१ २ १) अनिवार्य • 2-2 चरण समतुकांत (AABB)।\n• सूक्ष्म अंतर: तोमर (12 मात्रा, अंत २१) से 1 मात्रा कम और अंत १२१ होने से पृथक है।",
      workLabel: "मानक उदाहरण", workText: "हरि का नाम महान,\nहर इक काम सुजान।\nमन में प्रेम निधान,\nसब जन करें प्रणाम॥", poet: "छंद-प्रभाकर परंपरा"
    },
    {
      id: "m_kundalini", name: "कुण्डलिनी छंद (विषम मात्रिक • 4 चरण: दोहा + अर्धरोला)", sub: "विषम संयुक्त मात्रिक • 4 चरण • 24 मात्रा",
      maapniType: "maapni_mukt",
      def: "दोहा (2 पंक्तियाँ, 13+11) और अर्धरोला (2 पंक्तियाँ, 11+13) के योग से निर्मित 4 चरणों का लघु विषम मात्रिक छंद।",
      rule: "• कुल 4 पंक्तियाँ, प्रत्येक 24 मात्रा।\n• आरम्भ का शब्द या क्रमबद्ध शब्द-समूह अंत में लौटता है (कुण्डल विधान)।\n• दोहे का चौथा चरण (11 मात्रा) अर्धरोले का प्रथम चरण बनता है।\n• सूक्ष्म अंतर: कुण्डलिया में 6 पंक्तियाँ (दोहा + पूरा रोला) होती हैं जबकि कुण्डलिनी में 4 पंक्तियाँ (दोहा + अर्धरोला)।",
      workLabel: "मानक उदाहरण", workText: "सत्य मार्ग जो भी चले, पाता सदा प्रकाश।\nअंधकार मिटता स्वयं, मन में उगे हुलास॥\nमन में उगे हुलास, जगत को राह दिखाए।\nजीवन बने पुनीत, उर में नित बसता सत्य॥", poet: "आधुनिक छंद-परंपरा"
    },
    {
      id: "m_arya", name: "आर्या छंद (अर्द्धसम मात्रिक • 12, 18, 12, 15 = 57 मात्रा)", sub: "शास्त्रीय जाति छंद • 57 मात्रा",
      maapniType: "maapni_mukt",
      def: "आचार्य पिंगल व केदारभट्ट का प्रसिद्ध जाति (मात्रिक) छंद — प्रथम व तृतीय चरण 12, द्वितीय 18 तथा चतुर्थ 15 मात्रा का होता है।",
      rule: "• चरण 1 व 3: 12-12 मात्राएँ • चरण 2: 18 मात्राएँ • चरण 4: 15 मात्राएँ (कुल 57 मात्राएँ)।\n• विषम गणों (1, 3, 5, 7) में जगण (१२१) वर्जित।",
      workLabel: "शास्त्रीय लक्षण", workText: "सत्य वचन जो बोले,\nसदा धर्म पथ चलकर फल पाए।\nकरुणा दीप जलाकर,\nसदा मन में दीप जलाए॥", poet: "हिंदी आर्या मानक (12+18+12+15 = 57 मात्रा)"
    },
    {
      id: "m_nishchal", name: "निश्चल छंद (मापनी-मुक्त सम मात्रिक • 23 मात्रा • 16+7 यति)", sub: "सम मात्रिक • 23 मात्रा • अंत २१",
      maapniType: "maapni_mukt",
      def: "तेईस मात्राओं का सम मात्रिक छंद (चौपाई 16 + 7 मात्रा = 23 मात्रा)।",
      rule: "• प्रति चरण 23 मात्राएँ • 16, 7 पर अनिवार्य यति • चरणांत गुरु-लघु (२ १) अनिवार्य • AABB (2-2 चरण समतुकांत)।\n• सूक्ष्म अंतर: केवल 23 मात्रा होने से निश्चल नहीं बनता—16+7 यति और अंत २१ अनिवार्य हैं।",
      workLabel: "मानक उदाहरण", workText: "बीमारी में चाहे जितना, सह लो क्लेश।\nपर रिश्ते-नाते में देना, मत सन्देश॥", poet: "समकालीन छंदशास्त्र"
    },
    {
      id: "m_vishnupad", name: "विष्णुपद छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा • 16+10 यति)", sub: "सम मात्रिक • 26 मात्रा • अंत गुरु (२)",
      maapniType: "maapni_mukt",
      def: "छब्बीस मात्राओं का गेय सम मात्रिक छंद (16 + 10 यति, चरणांत गुरु)।",
      rule: "• प्रति चरण 26 मात्राएँ • 16, 10 पर यति • चरणांत गुरु (२) अनिवार्य (११२ श्रेष्ठ) • 2-2 चरण समतुकांत (AABB)।\n• सूक्ष्म अंतर: शंकर छंद (16+10, अंत २१) और गीतिका (14+12, मापनी-युक्त) से स्पष्ट पृथक।",
      workLabel: "मानक उदाहरण", workText: "मन में तत्परता होना भी, अच्छा होता है।\nमौन बीज कल के बोना भी, अच्छा होता है॥", poet: "काव्य चौपाल मानक उदाहरण"
    },
    {
      id: "m_shankar", name: "शंकर छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा • 16+10 यति)", sub: "सम मात्रिक • 26 मात्रा • अंत २१",
      maapniType: "maapni_mukt",
      def: "छब्बीस मात्राओं का सम मात्रिक छंद जिसके 16+10 यति के बाद चरणांत में गुरु-लघु (२ १) अनिवार्य है।",
      rule: "• प्रति चरण 26 मात्राएँ • 16, 10 पर यति • चरणांत गुरु-लघु (२ १) अनिवार्य • AABB समतुकांत।\n• सूक्ष्म अंतर: विष्णुपद के चरणांत में गुरु (२) होता है जबकि शंकर में अनिवार्यतः गुरु-लघु (२ १)।",
      workLabel: "मानक उदाहरण", workText: "सुरभित फूलों से सम्मोहित, बावरे मत भूल।\nइन फूलों के बीच छिपे हैं, घाव करते शूल॥", poet: "आधुनिक छंदशास्त्र"
    },
    {
      id: "m_raas", name: "रास छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा • 11+11 / 8+8+6)", sub: "सम मात्रिक • 22 मात्रा • अंत ११२",
      maapniType: "maapni_mukt",
      def: "बाईस मात्राओं का नृत्य-लययुक्त सम मात्रिक छंद।",
      rule: "• प्रति चरण 22 मात्राएँ • 11+11 या 8+8+6 पर यति • अंत ११२ / २१ • AABB समतुकांत।\n• सूक्ष्म अंतर: राधिका (13+9) व कुण्डल (12+10) से यति-स्थान के आधार पर भिन्न।",
      workLabel: "मानक उदाहरण", workText: "जो न समय का मूल्य समझता, मूर्ख बड़ा।\nसब जाते उस पार, मूर्ख इस पार खड़ा॥", poet: "आधुनिक छंदशास्त्र"
    },
    {
      id: "m_saar", name: "सार / ललितपद छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा • 16+12 यति)", sub: "सम मात्रिक • 28 मात्रा • अंत २२",
      maapniType: "maapni_mukt",
      def: "अट्ठाईस मात्राओं का लोकप्रिय सम मात्रिक छंद जिसके अंत में दो गुरु (२२) अनिवार्य होते हैं।",
      rule: "• प्रति चरण 28 मात्राएँ • 16, 12 पर यति • चरणांत दो गुरु (२ २) अनिवार्य • AABB समतुकांत।\n• सूक्ष्म अंतर: हरिगीतिका (28 मा., अंत १२) व उल्लाला (15+13) से चरणांत व यति के आधार पर पृथक।",
      workLabel: "मानक उदाहरण", workText: "कितना सुन्दर कितना भोला, था वह बचपन न्यारा।\nपल में हँसना पल में रोना, लगता कितना प्यारा॥", poet: "छंद-प्रभाकर परंपरा"
    }
  ];

  if (Array.isArray(window.MATRIK_CHHAND_DATA)) {
    EXTRA_MATRIK_V2579.forEach(function(mc) {
      var idx = window.MATRIK_CHHAND_DATA.findIndex(function(x) { return x && x.id === mc.id; });
      if (idx === -1) window.MATRIK_CHHAND_DATA.push(mc);
    });
    // Also clarify Rola's AABB rhyme & Kundaliya's ordered word-group loop right inside MATRIK_CHHAND_DATA!
    window.MATRIK_CHHAND_DATA.forEach(function(item) {
      if (!item) return;
      if (item.id === "m_rola" && String(item.rule || "").indexOf("2-2 चरण") === -1) {
        item.rule = (item.rule ? (item.rule + "\n") : "") + "• तुकांत विधान: रोला में 2-2 चरणों में समतुकांत (AABB — चरण 1-2 व चरण 3-4) होता है; चारों चरण समतुकांत (AAAA) वैकल्पिक हैं।";
      }
      if (item.id === "m_kundaliya" && String(item.rule || "").indexOf("शब्द-समूह") === -1) {
        item.rule = (item.rule ? (item.rule + "\n") : "") + "• कुण्डल विधान: जिस आरम्भिक शब्द या क्रमबद्ध शब्द-समूह से कुण्डलिया प्रारम्भ हो, उसी शब्द या क्रमबद्ध शब्द-समूह पर समाप्त होती है; दोहे का चौथा चरण रोले के प्रथम चरण में दोहराया जाता है और रोला अंश में 2-2 चरण (AABB) समतुकांत होते हैं।";
      }
    });
  }

  // 2B. Auto-sync all 14 classical s8 maapni-yukt Vachik meters into KC_UNIVERSAL_MAAPNI_METERS so Pathshala -> Ganaka works 100%!
  var _EXTRA_VACHIK_IDS_2579 = [];
  if (Array.isArray(window.MATRIK_CHHAND_DATA) && Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS)) {
    window.MATRIK_CHHAND_DATA.forEach(function(mc) {
      if (!mc || !mc.id || !mc.maapniPattern || !/^[12]+$/.test(mc.maapniPattern)) return;
      var exists = window.KC_UNIVERSAL_MAAPNI_METERS.some(function(u) { return u && u.id === mc.id; });
      if (!exists) {
        var pat = String(mc.maapniPattern);
        var mSum = pat.split("").reduce(function(a, c) { return a + (c === "2" ? 2 : 1); }, 0);
        var grp = (pat.length % 5 === 0) ? Array(pat.length / 5).fill(5)
                : (pat.length % 4 === 0) ? Array(pat.length / 4).fill(4)
                : (pat.length % 3 === 0) ? Array(pat.length / 3).fill(3) : [pat.length];
        var disp = pat.replace(/1/g, "१").replace(/2/g, "२");
        var entry = {
          id: mc.id,
          hindiName: mc.name || mc.id,
          urduName: "",
          arkan: mc.maapniLabel || disp,
          pattern: pat,
          display: disp,
          groups: grp,
          matra: mSum,
          rule: mc.rule || mc.def || "",
          primaryEx: { text: mc.workText || "", poet: "मानक वाचिक उदाहरण" },
          extraEx: []
        };
        window.KC_UNIVERSAL_MAAPNI_METERS.push(entry);
        _EXTRA_VACHIK_IDS_2579.push(entry);
      }
    });
  }

  // 3. Ensure ALL 11 new classical Varnik chhands + 14 Vachik Maapni meters appear inside matra-target-select dropdown!
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderMatraPane:after", "13_extra_varnik_vachik", function(ctx) {
      var _savedTgt2579 = (ctx && ctx.savedTarget) || (window.state && state.matraTargetChhand) || "auto";
      var sel = document.getElementById("matra-target-select");
      if (sel && !sel.dataset.v2579VarnikAdded) {
        var tgt = _savedTgt2579 || (window.state && state.matraTargetChhand) || "auto";
        var vOpt = sel.querySelector('optgroup[label*="शुद्ध वर्णिक"]');
        if (!vOpt && Array.isArray(sel._kcAllOptgroups2555)) {
          var foundSnap = sel._kcAllOptgroups2555.find(function(it) {
            return it && it.node && String(it.node.label || "").indexOf("शुद्ध वर्णिक") !== -1;
          });
          if (foundSnap) vOpt = foundSnap.node;
        }
        if (vOpt) {
          sel.dataset.v2579VarnikAdded = "1";
          EXTRA_VARNIK_V2579.forEach(function(vc) {
            if (!vOpt.querySelector('option[value="' + vc.id + '"]')) {
              var opt = document.createElement("option");
              opt.value = vc.id;
              opt.textContent = (String(vc.name || "").indexOf("वर्ण") !== -1) ? vc.name : (vc.name + " (" + vc.varnaCount + " वर्ण)");
              if (tgt === vc.id) opt.selected = true;
              vOpt.appendChild(opt);
            }
          });
          if (_EXTRA_VACHIK_IDS_2579.length) {
            var mOpt = sel.querySelector('optgroup[label*="अन्य वाचिक"]') || sel.querySelector('optgroup[label*="17 मापनी"]') || sel.querySelector('optgroup[label*="मापनी-युक्त"]');
            if (!mOpt && Array.isArray(sel._kcAllOptgroups2555)) {
              var foundM = sel._kcAllOptgroups2555.find(function(it) {
                var lbM = (it && it.node) ? String(it.node.label || "") : "";
                return lbM.indexOf("अन्य वाचिक") !== -1 || lbM.indexOf("17 मापनी") !== -1 || lbM.indexOf("मापनी-युक्त") !== -1;
              });
              if (foundM) mOpt = foundM.node;
            }
            if (mOpt) {
              _EXTRA_VACHIK_IDS_2579.forEach(function(vm) {
                if (!mOpt.querySelector('option[value="' + vm.id + '"]')) {
                  var optM = document.createElement("option");
                  optM.value = vm.id;
                  optM.textContent = vm.hindiName;
                  if (tgt === vm.id) optM.selected = true;
                  mOpt.appendChild(optM);
                }
              });
            }
          }
          if (_savedTgt2579 && _savedTgt2579 !== "auto" && window.state && state.matraTargetChhand !== _savedTgt2579) {
            state.matraTargetChhand = _savedTgt2579;
            if (typeof window.kcApplyProsodyPillarFilter === "function") window.kcApplyProsodyPillarFilter();
            if (typeof window.updateMatraResultsOnly === "function") window.updateMatraResultsOnly(true);
          }
          if (typeof window.kcSyncChhandPickerUI === "function") window.kcSyncChhandPickerUI(); else if (sel._kcAllOptgroups2555 && vOpt.parentNode === sel) {
            if (typeof window.kcApplyProsodyPillarFilter === "function") window.kcApplyProsodyPillarFilter();
          }
        }
      }
    }, 80);
  }
})();
