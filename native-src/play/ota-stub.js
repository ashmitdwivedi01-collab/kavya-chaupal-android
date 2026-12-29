  // ==================== 5. GOOGLE PLAY STORE OFFICIAL IN-APP UPDATE CONTROLLER (v227) ====================
  var _kcLastAutoUpdCheckAt = Date.now();
  var _kcPlayUpdateCheckedOnce = false;
  var _kcPlayMandatoryCheckedMinVc = 0;
  var _kcPlayUpdateDownloadedReady = false;
  var _kcPlayManualCheckPending = false;

  function kcGetInstalledNativeInfo() {
    var vc = 0;
    try { if (window.KCPlayUpdate && typeof window.KCPlayUpdate.getVersionCode === "function") vc = Number(window.KCPlayUpdate.getVersionCode() || 0); } catch (e) {}
    return { apkEpoch: window.KC_BUILD_EPOCH || 0, nativeRev: window.KC_REQUIRED_NATIVE_REV || 0, versionCode: vc, liveEpoch: 0, liveVer: "", canInstallApk: false, supportsInAppApk: false };
  }

  function kcIsMasterAdminNow() {
    try {
      if (typeof window.isMainOrMasterAdmin === "function") {
        var me = kcResolveCurrentLoginEmail("");
        if (me && window.isMainOrMasterAdmin(me)) return true;
      }
    } catch (e) {}
    return false;
  }

  function kcOpenPlayStoreListing() {
    var u = window.KC_PLAY_STORE_URL || "https://play.google.com/store/apps/details?id=com.kavyachaupal.app";
    try { if (!window.open(u, "_blank", "noopener")) window.location.href = u; } catch (e) { try { window.location.href = u; } catch (e2) {} }
  }

  function kcShowPlayFlexibleReadyBar() {
    try {
      var bar = document.getElementById("kc-play-flex-upd-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "kc-play-flex-upd-bar";
        bar.style.cssText = "position:fixed; left:12px; right:12px; bottom:74px; z-index:9998; background:linear-gradient(135deg,#2B070D,#5B1118); color:#FEF08A; border:1.5px solid #F7DC8B; border-radius:14px; padding:10px 12px; box-shadow:0 10px 28px rgba(0,0,0,0.42); display:flex; align-items:center; justify-content:space-between; gap:8px; font-family:inherit;";
        bar.innerHTML =
          '<span style="font-size:12.5px; font-weight:800; line-height:1.35;">✨ नया Google Play अपडेट डाउनलोड हो गया है!</span>' +
          '<button type="button" style="border:1px solid #86EFAC; background:#15803D; color:#FFF; border-radius:999px; padding:6px 12px; font-size:12px; font-weight:800; cursor:pointer; flex-shrink:0;" onclick="kcCompletePlayFlexibleUpdate()">✅ लागू करें</button>';
        document.body.appendChild(bar);
      }
      bar.style.display = "flex";
    } catch (e) {}
  }

  window.kcCompletePlayFlexibleUpdate = function() {
    try {
      if (window.KCPlayUpdate && typeof window.KCPlayUpdate.completeFlexibleUpdate === "function") {
        window.KCPlayUpdate.completeFlexibleUpdate();
        return;
      }
    } catch (e) {}
    kcOpenPlayStoreListing();
  };

  window.kcOnPlayUpdateState = function(rawJson) {
    try {
      var st = (typeof rawJson === "string") ? JSON.parse(rawJson) : (rawJson || {});
      var status = String(st.status || "");
      var wasManual = _kcPlayManualCheckPending;
      if (status === "downloaded") {
        _kcPlayUpdateDownloadedReady = true;
        _kcPlayManualCheckPending = false;
        updateAboutCardUI("✨ नया Google Play अपडेट डाउनलोड हो गया है — नीचे दबाकर 1 सेकंड में लागू करें।", "लागू करें ✓", "rgba(34,197,94,0.22)");
        kcShowPlayFlexibleReadyBar();
        return;
      }
      if (status === "downloading") {
        updateAboutCardUI("⏳ Google Play अपडेट डाउनलोड हो रहा है (" + Number(st.progress || 0) + "%)…", "डाउनलोड जारी", "rgba(245,158,11,0.22)");
        return;
      }
      if (status === "uptodate") {
        _kcPlayManualCheckPending = false;
        updateAboutCardUI("✅ आपका ऐप नवीनतम Google Play संस्करण (v" + window.KC_APP_VERSION + ") पर है।", "नवीनतम ✓", "rgba(34,197,94,0.16)");
        if (wasManual && typeof showToast === "function") showToast("✅ आपका ऐप नवीनतम Google Play संस्करण पर है");
        return;
      }
      if (status === "fallback_store" || status === "unavailable") {
        _kcPlayManualCheckPending = false;
        if (wasManual) kcOpenPlayStoreListing();
        return;
      }
      if (status === "cancelled") {
        _kcPlayManualCheckPending = false;
        updateAboutCardUI("ℹ️ Google Play अपडेट उपलब्ध है — जब चाहें यहाँ से अपडेट करें।", "अपडेट उपलब्ध", "rgba(245,158,11,0.20)");
      }
    } catch (e) {}
  };

  function updateAboutCardUI(statusMsg, badgeText, badgeBg) {
    var verEl = document.getElementById("kc-about-ver-num");
    if (verEl) verEl.textContent = "v" + window.KC_APP_VERSION + " (Google Play संस्करण ✓)";
    var hdrBadge = document.getElementById("about-app-ver-badge");
    if (hdrBadge) hdrBadge.textContent = "साहित्यिक परिवार एवं मंच • संस्करण v" + window.KC_APP_VERSION;
    var stEl = document.getElementById("kc-about-upd-status");
    if (stEl) stEl.textContent = statusMsg || "यह आधिकारिक Google Play Store संस्करण है — सभी अपडेट सीधे Google Play से सुरक्षित प्राप्त होते हैं।";
    var bdEl = document.getElementById("kc-about-upd-badge");
    if (bdEl) {
      bdEl.textContent = (badgeText && badgeText !== "सक्रिय") ? badgeText : "Play Store ✓";
      if (badgeBg) bdEl.style.background = badgeBg;
    }
    var appBtn = document.getElementById("kc-about-apply-btn");
    if (appBtn) {
      appBtn.style.display = _kcPlayUpdateDownloadedReady ? "inline-flex" : "none";
      if (_kcPlayUpdateDownloadedReady) appBtn.textContent = "✅ डाउनलोड अपडेट लागू करें";
    }
    var bcBtn = document.getElementById("kc-about-broadcast-upd-btn");
    if (bcBtn) bcBtn.style.display = "none";
    var chkBtn = document.getElementById("kc-about-check-btn");
    if (chkBtn) chkBtn.textContent = _kcPlayUpdateDownloadedReady ? "✅ अपडेट रीस्टार्ट कर लागू करें" : "▶️ Google Play पर अपडेट जाँचें";
  }

  function checkForAppUpdate(fromManualClick, preferImmediate, minVerCode) {
    _kcLastAutoUpdCheckAt = Date.now();
    if (_kcPlayUpdateDownloadedReady && fromManualClick) {
      window.kcCompletePlayFlexibleUpdate();
      return;
    }
    var hasNativePlay = !!(window.KCPlayUpdate && typeof window.KCPlayUpdate.isAvailable === "function" && window.KCPlayUpdate.isAvailable());
    if (hasNativePlay) {
      _kcPlayManualCheckPending = !!fromManualClick;
      if (fromManualClick) updateAboutCardUI("🔍 Google Play पर नए अपडेट की जाँच हो रही है…", "जाँच जारी", "rgba(245,158,11,0.20)");
      try {
        window.KCPlayUpdate.checkForUpdate(!!preferImmediate, Number(minVerCode || 0));
        return;
      } catch (e) {}
    }
    updateAboutCardUI("यह आधिकारिक Google Play Store संस्करण है — सभी अपडेट सीधे Google Play से सुरक्षित प्राप्त होते हैं।", "Play Store ✓", "rgba(34,197,94,0.16)");
    if (fromManualClick) kcOpenPlayStoreListing();
  }

  window.kcSyncPlayInAppUpdateFromRemoteConfig = function(rc) {
    if (!rc) return;
    var minVc = Number(rc.minPlayVersionCode || 0);
    var wantRec = !!rc.playUpdateRecommended;
    if (minVc > 0 && minVc > _kcPlayMandatoryCheckedMinVc) {
      _kcPlayMandatoryCheckedMinVc = minVc;
      _kcPlayUpdateCheckedOnce = true;
      setTimeout(function() { checkForAppUpdate(false, true, minVc); }, 1800);
      return;
    }
    if (!_kcPlayUpdateCheckedOnce && wantRec) {
      _kcPlayUpdateCheckedOnce = true;
      setTimeout(function() { checkForAppUpdate(false, false, 0); }, 2500);
    }
  };

  setTimeout(function() {
    if (!_kcPlayUpdateCheckedOnce && window.KCPlayUpdate && typeof window.KCPlayUpdate.isAvailable === "function" && window.KCPlayUpdate.isAvailable()) {
      _kcPlayUpdateCheckedOnce = true;
      var rc0 = (typeof window.kcGetRemoteConfig === "function") ? window.kcGetRemoteConfig() : {};
      checkForAppUpdate(false, Number(rc0.minPlayVersionCode || 0) > 0, Number(rc0.minPlayVersionCode || 0));
    }
  }, 4200);

  window.kcApplyPendingOtaUpdate = function() {
    if (_kcPlayUpdateDownloadedReady) window.kcCompletePlayFlexibleUpdate();
    else checkForAppUpdate(true, false, 0);
  };
  window.kcBroadcastUpdatePushToAll = function() {
    if (typeof showToast === "function") showToast("ℹ️ Google Play संस्करण में सभी अपडेट Play Console द्वारा स्वतः भेजे जाते हैं।");
  };
  window.kcCheckAppUpdateFromAbout = function() { checkForAppUpdate(true, false, 0); };
