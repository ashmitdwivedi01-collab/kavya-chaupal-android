  // ==================== 5. GOOGLE PLAY STORE SAFE VERSION & UPDATE CONTROLLER ====================
  var _kcLastAutoUpdCheckAt = Date.now();
  function kcGetInstalledNativeInfo() {
    return { apkEpoch: window.KC_BUILD_EPOCH || 0, nativeRev: window.KC_REQUIRED_NATIVE_REV || 0, liveEpoch: 0, liveVer: "", canInstallApk: false, supportsInAppApk: false };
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
    if (appBtn) appBtn.style.display = "none";
    var bcBtn = document.getElementById("kc-about-broadcast-upd-btn");
    if (bcBtn) bcBtn.style.display = "none";
    var chkBtn = document.getElementById("kc-about-check-btn");
    if (chkBtn) chkBtn.textContent = "▶️ Google Play पर अपडेट देखें";
  }

  function checkForAppUpdate(fromManualClick) {
    _kcLastAutoUpdCheckAt = Date.now();
    updateAboutCardUI("यह आधिकारिक Google Play Store संस्करण है — सभी अपडेट सीधे Google Play से सुरक्षित प्राप्त होते हैं।", "Play Store ✓", "rgba(34,197,94,0.16)");
    if (fromManualClick) {
      try { window.open(window.KC_PLAY_STORE_URL || "https://play.google.com/store/apps/details?id=com.kavyachaupal.app", "_blank"); } catch (e) {}
    }
  }
  window.kcApplyPendingOtaUpdate = function() { checkForAppUpdate(true); };
  window.kcBroadcastUpdatePushToAll = function() {
    if (typeof showToast === "function") showToast("ℹ️ Google Play संस्करण में सभी अपडेट Play Console द्वारा स्वतः भेजे जाते हैं।");
  };
  window.kcCheckAppUpdateFromAbout = function() { checkForAppUpdate(true); };
