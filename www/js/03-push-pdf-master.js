/* KAVYA CHAUPAL v1.0.0 — MODULE JS 03: PUSH/CALL ALERTS, PDF BOOK-FLIP & MASTER CONTROLS */
/* ============================================================================
   KAVYA CHAUPAL — PHONE NOTIFICATION, BACKGROUND CALL ALERT & FCM PUSH ENGINE
   (Modular Add-on: Keeps the perfected WebRTC Calling Engine 100% Untouched)
   ============================================================================ */
(function() {
  var KC_BG_KEEPALIVE_KEY = "kc_bg_call_keepalive_v1";
  var KC_PUSH_TOKEN_KEY = "kc_fcm_push_token_v1";

  function playSubtleNotifChime() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.11);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
      setTimeout(function() { try { ctx.close(); } catch (e) {} }, 500);
    } catch (e) {}
  }

  window.playSubtleNotifChime = playSubtleNotifChime;

  /* 1. Register Service Worker (firebase-messaging-sw.js) for OS-level Push & Call Actions */
  window.registerChaupalServiceWorker = function() {
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) {
      return Promise.resolve(null);
    }
    if (!("serviceWorker" in navigator)) return Promise.resolve(null);
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      return Promise.resolve(null);
    }
    return navigator.serviceWorker.register("./firebase-messaging-sw.js")
      .then(function(reg) {
        chaupalSwRegistration = reg;
        try {
          if (reg.update) reg.update();
        } catch (e) {}
        initFcmPushTokenRegistration();
        renderHomePushSetupBanner();
        return reg;
      })
      .catch(function() {
        return null;
      });
  };

  /* 2. Optional FCM Web Push Token Registration (enables waking even when app is completely closed) */
  window.initFcmPushTokenRegistration = async function() {
    try {
      if (!window.firebase || typeof firebase.messaging !== "function") return "";
      if (!("Notification" in window) || Notification.permission !== "granted") return "";
      var vapid = (state && state.settings && state.settings.fcmVapidKey || "").trim();
      if (!vapid) return "";
      var reg = chaupalSwRegistration || await navigator.serviceWorker.ready.catch(function() { return null; });
      if (!reg) return "";
      if (!kcFcmMessaging) {
        kcFcmMessaging = firebase.messaging();
        kcFcmMessaging.onMessage(function(payload) {
          var n = (payload && payload.notification) || {};
          var d = (payload && payload.data) || {};
          if (d.kind === "incoming_call" && d.roomId) {
            showIncomingCallSystemNotification({
              id: d.roomId,
              callerName: d.callerName || n.title || "काव्य चौपाल कॉल",
              callType: d.callType || "video"
            });
          } else if (n.title || d.title) {
            triggerDeviceSystemNotification({
              id: "fcm_" + Date.now(),
              title: n.title || d.title || "काव्य चौपाल",
              body: n.body || d.body || "नई सूचना प्राप्त हुई है",
              type: d.type || "info",
              targetId: d.targetId || "",
              targetEmail: (state.currentUser && state.currentUser.email) || ""
            });
          }
        });
      }
      var token = await kcFcmMessaging.getToken({ vapidKey: vapid, serviceWorkerRegistration: reg });
      if (token && state.currentUser && state.currentUser.email) {
        var em = state.currentUser.email.toLowerCase().trim();
        var _wSig = em + "|" + token;
        var _skipWebFcm = false;
        try {
          var _prevW = JSON.parse(localStorage.getItem("kc_web_fcm_saved_v1") || "null");
          if (_prevW && _prevW.sig === _wSig && (Date.now() - Number(_prevW.at || 0)) < 7 * 86400000) _skipWebFcm = true;
          localStorage.setItem(KC_PUSH_TOKEN_KEY, token);
        } catch (e) {}
        var docId = "web_" + em.replace(/[^a-zA-Z0-9_@.-]/g, "_");
        if (db && !_skipWebFcm) {
          try { localStorage.setItem("kc_web_fcm_saved_v1", JSON.stringify({ sig: _wSig, at: Date.now() })); } catch (e2) {}
          db.collection(ROOT_COL).doc("fcm_tokens").collection("items").doc(docId).set({
            email: em,
            ownerEmail: em,
            token: token,
            platform: "web-fcm",
            updatedAt: Date.now()
          }, { merge: true }).catch(function() {});
        }
      }
      return token || "";
    } catch (e) {
      return "";
    }
  };

  /* 3. Queue Push Dispatch to Firestore `push_outbox` + optional Webhook (for Cloud Function / FCM waking) */
  window.dispatchCloudPushPayload = function(targetEmails, payloadObj) {
    try {
      var list = Array.isArray(targetEmails) ? targetEmails : [targetEmails];
      var cleanTargets = list.map(function(x) { return String(x || "").toLowerCase().trim(); }).filter(Boolean);
      if (!cleanTargets.length) return;
      var recId = "pout_" + Date.now() + "_" + Math.floor(Math.random() * 9999);
      var outDoc = {
        id: recId,
        targets: cleanTargets,
        title: String(payloadObj.title || "काव्य चौपाल"),
        body: String(payloadObj.body || ""),
        kind: String(payloadObj.kind || "notification"),
        callType: String(payloadObj.callType || ""),
        roomId: String(payloadObj.roomId || ""),
        callerName: String(payloadObj.callerName || ""),
        type: String(payloadObj.type || "info"),
        targetId: String(payloadObj.targetId || ""),
        createdAt: Date.now(),
        status: "queued"
      };
      // [v25.32] Dead legacy `push_outbox` Firestore writes retired; window.kcSendFreePush handles all FCM v1 dispatches.
    } catch (e) {}
  };

  /* 4. Native OS Heads-Up Notification for Incoming Calls */
  window.showIncomingCallSystemNotification = function(callDoc) {
    if (!callDoc) return;
    var _nRoom = callDoc.id || callDoc.roomId || "";
    var _nCaller = callDoc.callerName || callDoc.callerEmail || "काव्य चौपाल सदस्य";
    var _nType = callDoc.callType || "audio";
    try {
      if (window.KCNativeNotify && typeof window.KCNativeNotify.showIncomingCallNow === "function") {
        if (document.hidden || document.visibilityState === "hidden") {
          window.KCNativeNotify.showIncomingCallNow(_nRoom, _nCaller, _nType);
          return;
        }
      }
    } catch (e) {}
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var isAudio = (callDoc.callType === "audio");
    var callerNm = callDoc.callerName || callDoc.callerEmail || "काव्य चौपाल सदस्य";
    var titleTxt = (isAudio ? "📞 आने वाली ऑडियो कॉल: " : "📹 आने वाली वीडियो कॉल: ") + callerNm;
    var roomId = callDoc.id || callDoc.roomId || "";
    var opts = {
      body: "काव्य चौपाल • कॉल उठाने के लिए टैप करें",
      tag: "kc_incoming_call_" + (roomId || "active"),
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: [500, 200, 500, 200, 500, 200, 500],
      data: {
        kind: "incoming_call",
        roomId: roomId,
        callerName: callerNm,
        callType: callDoc.callType || "video"
      },
      actions: [
        { action: "accept", title: "✅ कॉल उठाएँ" },
        { action: "decline", title: "❌ काट दें" }
      ]
    };
    if (state.settings && state.settings.logo) {
      opts.icon = state.settings.logo;
      opts.badge = state.settings.logo;
    }

    if (chaupalSwRegistration && chaupalSwRegistration.showNotification) {
      chaupalSwRegistration.showNotification(titleTxt, opts).catch(function() {
        try {
          var fallbackOpts = Object.assign({}, opts);
          delete fallbackOpts.actions;
          var n = new Notification(titleTxt, fallbackOpts);
          n.onclick = function() {
            try { window.focus(); } catch (e) {}
            if (typeof acceptIncomingCall === "function") acceptIncomingCall();
            n.close();
          };
        } catch (e2) {}
      });
    } else {
      try {
        var plainOpts = Object.assign({}, opts);
        delete plainOpts.actions;
        var n2 = new Notification(titleTxt, plainOpts);
        n2.onclick = function() {
          try { window.focus(); } catch (e) {}
          if (typeof acceptIncomingCall === "function") acceptIncomingCall();
          n2.close();
        };
      } catch (e3) {}
    }
  };

  window.clearIncomingCallSystemNotifications = function() {
    if (_kcCallNotifPulseTimer) {
      clearInterval(_kcCallNotifPulseTimer);
      _kcCallNotifPulseTimer = null;
    }
    try {
      if (chaupalSwRegistration && chaupalSwRegistration.getNotifications) {
        chaupalSwRegistration.getNotifications().then(function(list) {
          (list || []).forEach(function(n) {
            if (n && n.tag && String(n.tag).indexOf("kc_incoming_call_") === 0) {
              n.close();
            }
          });
        }).catch(function() {});
      }
    } catch (e) {}
  };

  /* 5. Background Call Ring Keep-Alive (WakeLock + Ultra-Quiet Audio Loop while app is minimized) */
  function startSilentKeepAliveAudio() {
    try {
      if (_kcSilentAudioCtx) return;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.frequency.setValueAtTime(40, ctx.currentTime);
      gain.gain.setValueAtTime(0.00001, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      _kcSilentAudioCtx = { ctx: ctx, osc: osc };
    } catch (e) {}
  }

  function stopSilentKeepAliveAudio() {
    try {
      if (_kcSilentAudioCtx) {
        try { _kcSilentAudioCtx.osc.stop(); } catch (e) {}
        try { _kcSilentAudioCtx.ctx.close(); } catch (e) {}
        _kcSilentAudioCtx = null;
      }
    } catch (e) {}
  }

  async function requestAppWakeLock() {
    try {
      if ("wakeLock" in navigator && !_kcWakeLockSentinel) {
        _kcWakeLockSentinel = await navigator.wakeLock.request("screen");
        _kcWakeLockSentinel.addEventListener("release", function() { _kcWakeLockSentinel = null; });
      }
    } catch (e) {}
  }

  function releaseAppWakeLock() {
    try {
      if (_kcWakeLockSentinel) {
        _kcWakeLockSentinel.release().catch(function() {});
        _kcWakeLockSentinel = null;
      }
    } catch (e) {}
  }

  window.toggleBackgroundCallKeepAlive = function(forceVal) {
    kcBgKeepAliveEnabled = (typeof forceVal === "boolean") ? forceVal : !kcBgKeepAliveEnabled;
    try { localStorage.setItem(KC_BG_KEEPALIVE_KEY, kcBgKeepAliveEnabled ? "1" : "0"); } catch (e) {}
    if (kcBgKeepAliveEnabled) {
      startSilentKeepAliveAudio();
      requestAppWakeLock();
      showToast("🛡️ बैकग्राउंड कॉल रिंग मोड चालू — ऐप छोटा करने पर भी कॉल व रिंग आएगी");
    } else {
      stopSilentKeepAliveAudio();
      releaseAppWakeLock();
      showToast("बैकग्राउंड कॉल रिंग मोड बंद किया गया");
    }
    var nm = document.getElementById("notif-modal");
    if (nm && nm.classList.contains("open")) renderNotificationsModal();
    renderHomePushSetupBanner();
  };

  /* 6. PWA Install Prompt Handler ("ऐप इंस्टॉल करें") */
  window.addEventListener("beforeinstallprompt", function(e) {
    e.preventDefault();
    kcDeferredInstallPrompt = e;
    renderHomePushSetupBanner();
    var nm = document.getElementById("notif-modal");
    if (nm && nm.classList.contains("open")) renderNotificationsModal();
  });

  window.triggerChaupalPwaInstall = async function() {
    if (kcDeferredInstallPrompt) {
      try {
        kcDeferredInstallPrompt.prompt();
        var choice = await kcDeferredInstallPrompt.userChoice;
        kcDeferredInstallPrompt = null;
        if (choice && choice.outcome === "accepted") {
          showToast("📲 काव्य चौपाल आपके फ़ोन की होम स्क्रीन पर इंस्टॉल हो गया ✓");
        }
        renderHomePushSetupBanner();
        return;
      } catch (e) {}
    }
    showToast("ब्राउज़र के ऊपर दाएँ मेन्यू (⋮) में जाकर 'Add to Home screen / Install app' चुनें 📲");
  };

  window.sendTestPhoneNotification = function() {
    if (!("Notification" in window)) {
      showToast("यह ब्राउज़र फ़ोन नोटिफिकेशन समर्थित नहीं करता");
      return;
    }
    if (Notification.permission !== "granted") {
      enableDevicePushNotifications();
      return;
    }
    playSubtleNotifChime();
    var item = {
      id: "test_alert_" + Date.now(),
      title: "🪔 काव्य चौपाल — फ़ोन अलर्ट सक्रिय!",
      body: "बधाई हो! अब कॉल, चैट और नई सूचनाएँ सीधे आपके फ़ोन स्क्रीन पर आएँगी।",
      type: "info",
      targetEmail: (state.currentUser && state.currentUser.email) || ""
    };
    triggerDeviceSystemNotification(item);
    showToast("🔔 टेस्ट नोटिफिकेशन फ़ोन पर भेजा गया");
  };

  /* 7. Home Page Compact Push & App Install Banner (auto-hides once fully active) */
  window.renderHomePushSetupBanner = function() {
    var host = document.getElementById("kc-home-push-banner");
    if (!host) return;
    var notifSupported = ("Notification" in window);
    var perm = notifSupported ? Notification.permission : "unsupported";
    var canInstall = !!kcDeferredInstallPrompt;

    if (perm === "granted" && !canInstall) {
      host.innerHTML = "";
      return;
    }

    var msgHtml = (perm !== "granted")
      ? "<strong>🔔 फ़ोन पर कॉल रिंग व नोटिफिकेशन चालू करें:</strong> ऐप खुला न रहने पर भी कॉल व संदेश की सूचना सीधे फ़ोन स्क्रीन पर पाएँ।"
      : "<strong>📲 काव्य चौपाल को फ़ोन ऐप की तरह इंस्टॉल करें:</strong> बेहतर कॉलिंग व त्वरित नोटिफिकेशन हेतु होम स्क्रीन पर जोड़ें।";

    host.innerHTML =
      "<div class=\"kc-push-alert-strip\">" +
        "<div style=\"flex:1; min-width:190px; font-size:12.5px; line-height:1.45;\">" + msgHtml + "</div>" +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
          (perm !== "granted" ? "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"enableDevicePushNotifications()\">🔔 अनुमति दें</button>" : "") +
          (canInstall ? "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"triggerChaupalPwaInstall()\">📲 ऐप इंस्टॉल करें</button>" : "") +
        "</div>" +
      "</div>";
  };

  /* 8. Upgrade `triggerDeviceSystemNotification` (safe chime + SW notification + fallback) */
  var _origTriggerDeviceNotif = window.triggerDeviceSystemNotification;
  window.triggerDeviceSystemNotification = function(notifItem) {
    if (notifItem && notifItem.id && !_notifiedAlertIds[notifItem.id]) {
      playSubtleNotifChime();
    }
    if (typeof _origTriggerDeviceNotif === "function") {
      _origTriggerDeviceNotif(notifItem);
    }
  };

  /* 9. Upgrade `enableDevicePushNotifications` to also register SW + FCM token + Keep-Alive */
  window.enableDevicePushNotifications = function() {
    if (!("Notification" in window)) {
      showToast("आपके ब्राउज़र में सिस्टम नोटिफिकेशन समर्थित नहीं है");
      return;
    }
    Notification.requestPermission().then(function(perm) {
      if (perm === "granted") {
        registerChaupalServiceWorker().then(function() {
          initFcmPushTokenRegistration();
          if (!kcBgKeepAliveEnabled) toggleBackgroundCallKeepAlive(true);
          sendTestPhoneNotification();
        });
      } else if (perm === "denied") {
        showToast("फ़ोन की ब्राउज़र सेटिंग्स में इस साइट के Notifications 'Allow' करें 🔒");
      }
      renderHomePushSetupBanner();
      renderTopAccountBar();
      var nm = document.getElementById("notif-modal");
      if (nm && nm.classList.contains("open")) renderNotificationsModal();
    }).catch(function() {});
  };

  /* 10. Upgrade `renderNotificationsModal` with full Phone Alert & Background Call Control Panel */
  var _origRenderNotifsModal = window.renderNotificationsModal;
  window.renderNotificationsModal = function() {
    if (typeof _origRenderNotifsModal === "function") {
      _origRenderNotifsModal();
    }
    var body = document.getElementById("notif-modal-body");
    if (!body) return;
    var perm = ("Notification" in window) ? Notification.permission : "unsupported";
    var swReady = !!(chaupalSwRegistration && chaupalSwRegistration.active);
    var hasVapid = !!(state.settings && state.settings.fcmVapidKey);
    var hasToken = false;
    try { hasToken = !!localStorage.getItem(KC_PUSH_TOKEN_KEY); } catch (e) {}

    var panelHtml =
      "<div class=\"kc-alert-status-card\">" +
        "<div style=\"font-family:'Yatra One',serif; font-size:16.5px; color:var(--primary); margin-bottom:6px;\">📲 फ़ोन स्क्रीन कॉल रिंग एवं नोटिफिकेशन केंद्र</div>" +
        "<div class=\"kc-status-row\">" +
          "<span>🔔 फ़ोन नोटिफिकेशन अनुमति: <strong>" + (perm === "granted" ? "🟢 चालू है" : (perm === "denied" ? "🔴 ब्लॉक है (सेटिंग्स से खोलें)" : "🟡 अभी चालू नहीं")) + "</strong></span>" +
          "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
            (perm !== "granted"
              ? "<button type=\"button\" class=\"action-btn gold\" style=\"padding:5px 11px; font-size:11.5px;\" onclick=\"enableDevicePushNotifications()\">चालू करें ✓</button>"
              : "<button type=\"button\" class=\"sm-btn\" onclick=\"sendTestPhoneNotification()\">🧪 टेस्ट अलर्ट</button>") +
          "</div>" +
        "</div>" +
        "<div class=\"kc-status-row\">" +
          "<span>🛡️ बैकग्राउंड कॉल रिंग मोड (ऐप छोटा करने पर भी रिंग): <strong>" + (kcBgKeepAliveEnabled ? "🟢 सक्रिय" : "⚪ बंद") + "</strong></span>" +
          "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"toggleBackgroundCallKeepAlive()\">" + (kcBgKeepAliveEnabled ? "बंद करें" : "चालू करें ✓") + "</button>" +
        "</div>" +
        "<div class=\"kc-status-row\">" +
          "<span>📡 बैकग्राउंड पुश इंजन (SW / FCM): <strong>" + (swReady ? (hasToken ? "🟢 FCM टोकन सक्रिय" : (hasVapid ? "🟡 तैयार (टोकन सिंक)" : "🟢 बैकग्राउंड SW सक्रिय")) : "🟡 HTTPS पर स्वतः सक्रिय") + "</strong></span>" +
          "<button type=\"button\" class=\"action-btn primary\" style=\"padding:5px 11px; font-size:11.5px;\" onclick=\"triggerChaupalPwaInstall()\">📲 ऐप इंस्टॉल करें</button>" +
        "</div>" +
      "</div>";

    body.insertAdjacentHTML("afterbegin", panelHtml);
  };

  /* 11. Non-invasive Wrappers around Incoming/Outgoing Call UI (ZERO changes to WebRTC Engine!) */
  var _origShowIncomingOverlay = window.showIncomingCallOverlay;
  if (typeof _origShowIncomingOverlay === "function") {
    window.showIncomingCallOverlay = function(callDoc) {
      _origShowIncomingOverlay(callDoc);
      showIncomingCallSystemNotification(callDoc);
      if (_kcCallNotifPulseTimer) clearInterval(_kcCallNotifPulseTimer);
      _kcCallNotifPulseTimer = setInterval(function() {
        if (!chaupalSocialState || !chaupalSocialState.incomingCallDoc) {
          clearIncomingCallSystemNotifications();
          return;
        }
        if (document.hidden) {
          showIncomingCallSystemNotification(chaupalSocialState.incomingCallDoc);
        }
      }, 5500);
    };
  }

  var _origHideIncomingOverlay = window.hideIncomingCallOverlay;
  if (typeof _origHideIncomingOverlay === "function") {
    window.hideIncomingCallOverlay = function() {
      _origHideIncomingOverlay();
      clearIncomingCallSystemNotifications();
    };
  }

  var _origStartCallSession = window.startChaupalCallSession;
  if (typeof _origStartCallSession === "function") {
    window.startChaupalCallSession = async function(callType, label, peerEmail, peerName, extraTargets) {
      var res = await _origStartCallSession(callType, label, peerEmail, peerName, extraTargets);
      try {
        var cs = chaupalSocialState && chaupalSocialState.activeCallSession;
        var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
        var myEm = (meObj && meObj.email || "").toLowerCase().trim();
        var myNm = (meObj && meObj.name) || "काव्य चौपाल सदस्य";
        if (cs && Array.isArray(cs.participants)) {
          var targets = cs.participants.map(function(p) { return (p.email || "").toLowerCase().trim(); }).filter(function(e) { return e && e !== myEm; });
          if (targets.length) {
            dispatchCloudPushPayload(targets, {
              kind: "incoming_call",
              callType: callType || "video",
              roomId: cs.roomId || "",
              callerName: myNm,
              title: (callType === "audio" ? "📞 आने वाली ऑडियो कॉल: " : "📹 आने वाली वीडियो कॉल: ") + myNm,
              body: "काव्य चौपाल • कॉल उठाने के लिए टैप करें",
              type: "call"
            });
          }
        }
      } catch (e) {}
      return res;
    };
  }

  var _origInviteMember = window.inviteMemberToActiveCall;
  if (typeof _origInviteMember === "function") {
    window.inviteMemberToActiveCall = async function(peerEmail, peerName) {
      var res = await _origInviteMember(peerEmail, peerName);
      try {
        var cs = chaupalSocialState && chaupalSocialState.activeCallSession;
        var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
        var myNm = (meObj && meObj.name) || "काव्य चौपाल सदस्य";
        if (cs && peerEmail) {
          dispatchCloudPushPayload([peerEmail], {
            kind: "incoming_call",
            callType: cs.type || "video",
            roomId: cs.roomId || "",
            callerName: myNm,
            title: (cs.type === "audio" ? "📞 कॉल आमंत्रण: " : "📹 वीडियो कॉल आमंत्रण: ") + myNm,
            body: "काव्य चौपाल लाइव कॉन्फ्रेंस में जुड़ने के लिए टैप करें",
            type: "call"
          });
        }
      } catch (e) {}
      return res;
    };
  }

  var _origPushNotif = window.pushNotification;
  if (typeof _origPushNotif === "function") {
    window.pushNotification = function(title, body, type, targetId, targetEmail) {
      _origPushNotif(title, body, type, targetId, targetEmail);
      if (targetEmail) {
        dispatchCloudPushPayload([targetEmail], {
          kind: "notification",
          title: title,
          body: body,
          type: type || "info",
          targetId: targetId || ""
        });
      }
    };
  }

  /* 12. Listen to Service Worker Notification Button Clicks (Accept / Decline Call / Open Item) */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", function(event) {
      var msg = event && event.data;
      if (!msg) return;
      if (msg.type === "KC_CALL_ACTION") {
        if (msg.action === "accept") {
          if (chaupalSocialState.incomingCallDoc && typeof acceptIncomingCall === "function") {
            acceptIncomingCall();
          } else if (typeof rejoinLastCallRoom === "function") {
            rejoinLastCallRoom();
          }
        } else if (msg.action === "decline") {
          if (typeof declineIncomingCall === "function") declineIncomingCall();
        }
      } else if (msg.type === "KC_NOTIF_CLICK") {
        if (msg.notifType && typeof window.kcNavigateToNotificationTarget === "function") {
          window.kcNavigateToNotificationTarget(msg.notifType, msg.targetId || msg.notifId || "");
        } else if (msg.notifId && typeof handleNotifClick === "function") {
          handleNotifClick(msg.notifId);
        }
      }
    });
  }

  /* 13. Handle Direct Call Action URL Parameters when opened from a Phone Notification */
  function handleIncomingNotifUrlParams() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var act = params.get("kcCallAction");
      if (act === "accept") {
        setTimeout(function() {
          if (chaupalSocialState.incomingCallDoc && typeof acceptIncomingCall === "function") {
            acceptIncomingCall();
          } else if (typeof rejoinLastCallRoom === "function") {
            rejoinLastCallRoom();
          }
        }, 1600);
      } else if (act === "decline") {
        setTimeout(function() {
          if (typeof declineIncomingCall === "function") declineIncomingCall();
        }, 1200);
      }
    } catch (e) {}
  }

  /* 14. Hook into renderAll safely so Home Push Banner stays synced */
  var _origRenderAllForPush = window.renderAll;
  if (typeof _origRenderAllForPush === "function") {
    window.renderAll = function() {
      _origRenderAllForPush();
      if (!window.kcIsMediaBusy() && window.state && state.activeTab === "poems") {
        renderHomePushSetupBanner();
      }
    };
  }

  /* 15. Re-acquire WakeLock on visibility return if Keep-Alive is enabled */
  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible" && kcBgKeepAliveEnabled) {
      requestAppWakeLock();
    }
  });

  /* Bootstrap */
  try {
    if (localStorage.getItem(KC_BG_KEEPALIVE_KEY) === "1") {
      kcBgKeepAliveEnabled = true;
      document.addEventListener("pointerdown", function _unlockAudioOnce() {
        startSilentKeepAliveAudio();
        requestAppWakeLock();
        document.removeEventListener("pointerdown", _unlockAudioOnce);
      }, { once: true });
    }
  } catch (e) {}

  registerChaupalServiceWorker();
  renderHomePushSetupBanner();
  handleIncomingNotifUrlParams();
})();

/* ============================================================================
   KAVYA CHAUPAL v12.36 — UNIVERSAL PDF BOOK FLIP, ADMIN PROMOTION & GLOBAL
   MASTER CONTROLS (ashmitdwivedi01@gmail.com) + ZERO-BARRIER PHONE ALERTS
   ============================================================================ */
(function() {
  var MAIN_ADMIN_EMAIL = "ashmitdwivedi01@gmail.com";
  var FOUNDER_EMAIL = "ashmitdwivedi01@gmail.com";

  /* ---------------- 1. MASTER ADMIN CHECK (ashmitdwivedi01@gmail.com) ---------------- */
  window.isMainOrMasterAdmin = function() {
    if (state.adminUnlocked) return true;
    var fu = (window.firebase && firebase.auth) ? firebase.auth().currentUser : null;
    var u = fu || (state.currentUser && state.currentUser.firebaseVerified ? state.currentUser : null);
    if (!u || !u.email) return false;
    var em = String(u.email).toLowerCase().trim();
    if (em === MAIN_ADMIN_EMAIL || em === FOUNDER_EMAIL) return true;
    if (state.settings && state.settings.adminEmail && em === String(state.settings.adminEmail).toLowerCase().trim()) return true;
    return (state.admins || []).some(function(a) {
      return a.ownerEmail && String(a.ownerEmail).toLowerCase().trim() === em;
    });
  };

  window.ensureMasterAccessReady = function() {
    if (isMainOrMasterAdmin()) {
      state.adminUnlocked = true;
      return true;
    }
    return false;
  };

  /* Quick edit/delete action buttons rendered on every poem & poet card for Master/Admin */
  window.buildPoemMasterActionsHTML = function(poemId) {
    if (!isMainOrMasterAdmin()) return "";
    return "<span class=\"kc-master-quick-bar\" onclick=\"event.stopPropagation()\">" +
      "<button type=\"button\" class=\"kc-master-chip\" title=\"रचना संपादित करें\" onclick=\"event.stopPropagation(); openAdminStudio(); state.adminUnlocked=true; editPoem(dec('" + arg(poemId) + "'))\">✏️ संपादित</button>" +
      "<button type=\"button\" class=\"kc-master-chip del\" title=\"रचना हटाएँ\" onclick=\"event.stopPropagation(); deletePoem(dec('" + arg(poemId) + "'))\">🗑️ हटाएँ</button>" +
    "</span>";
  };

  window.buildPoetMasterActionsHTML = function(pt) {
    if (!isMainOrMasterAdmin() || !pt) return "";
    var isAdm = isPoetAlreadyAdmin(pt);
    var adminBtn = isAdm
      ? ("<button type=\"button\" class=\"kc-master-chip del\" onclick=\"event.stopPropagation(); removeAdminByPoet(dec('" + arg(pt.id || "") + "'), dec('" + arg(pt.name || "") + "'))\">👑 एडमिन हटाएँ</button>")
      : ("<button type=\"button\" class=\"kc-master-chip\" onclick=\"event.stopPropagation(); quickPromotePoetToAdminNow(dec('" + arg(pt.id || "") + "'), dec('" + arg(pt.name || "") + "'))\">👑 एडमिन बनाएँ</button>");
    var editBtn = (pt.id && pt.id.indexOf("auto_") !== 0)
      ? ("<button type=\"button\" class=\"kc-master-chip\" onclick=\"event.stopPropagation(); openAdminStudio(); state.adminUnlocked=true; editPoet(dec('" + arg(pt.id) + "'))\">✏️ प्रोफ़ाइल</button>")
      : "";
    var delBtn = (pt.id && pt.id.indexOf("auto_") !== 0)
      ? ("<button type=\"button\" class=\"kc-master-chip del\" onclick=\"event.stopPropagation(); deletePoet(dec('" + arg(pt.id) + "'))\">🗑️ हटाएँ</button>")
      : "";
    return "<div class=\"kc-master-quick-bar\" style=\"margin-top:6px;\" onclick=\"event.stopPropagation()\">" + adminBtn + editBtn + delBtn + "</div>";
  };

  /* ---------------- 2. POET <-> ADMIN PROMOTION & REMOVAL (NO STUCK "एडमिन जोड़ें") ---------------- */
  window.isPoetAlreadyAdmin = function(pt) {
    if (!pt) return false;
    var pId = String(pt.id || "").trim();
    var pNm = String(pt.name || "").trim();
    var pEm = String(pt.ownerEmail || "").toLowerCase().trim();
    return (state.admins || []).some(function(a) {
      if (pId && a.linkedPoetId && String(a.linkedPoetId).trim() === pId) return true;
      if (pNm && a.name && String(a.name).trim() === pNm) return true;
      if (pEm && a.ownerEmail && String(a.ownerEmail).toLowerCase().trim() === pEm) return true;
      return false;
    });
  };

  window.quickPromotePoetToAdminNow = function(poetId, poetName) {
    var pt = (state.poets || []).find(function(x) {
      return (poetId && x.id === poetId) || (poetName && (x.name || "").trim() === String(poetName).trim());
    }) || { id: poetId || ("poet_" + Date.now()), name: poetName || "रचनाकार", city: "", photo: "" };

    var existingAdm = (state.admins || []).find(function(a) {
      return (pt.id && a.linkedPoetId === pt.id) || (a.name || "").trim() === (pt.name || "").trim();
    });
    var admId = existingAdm ? existingAdm.id : ("admin_" + Date.now());
    var rec = {
      id: admId,
      name: pt.name,
      designation: (existingAdm && existingAdm.designation) || pt.occupation || "एडमिन एवं साहित्य संयोजक",
      city: pt.city || (existingAdm && existingAdm.city) || "",
      role: (existingAdm && existingAdm.role) || pt.special || "काव्य चौपाल साहित्य एवं मंच संचालन",
      photo: pt.photo || (existingAdm && existingAdm.photo) || "",
      bio: (existingAdm && existingAdm.bio) || pt.special || pt.bio || "",
      ownerEmail: pt.ownerEmail || (existingAdm && existingAdm.ownerEmail) || "",
      linkedPoetId: pt.id || "",
      order: (existingAdm && existingAdm.order) || (state.admins.length + 1)
    };
    if (existingAdm) {
      state.admins = state.admins.map(function(a) { return a.id === admId ? rec : a; });
    } else {
      state.admins.push(rec);
    }
    state.promotingPoetId = null;
    cloudSaveDoc("admins", admId, rec).then(function() {
      renderAll();
      var am = document.getElementById("admin-modal");
      if (am && am.classList.contains("open")) renderAdminStudio();
      showToast("👑 " + pt.name + " जी को एडमिन मण्डल में जोड़ दिया गया है");
    });
  };

  window.removeAdminByPoet = function(poetId, poetName) {
    var matching = (state.admins || []).filter(function(a) {
      return (poetId && a.linkedPoetId === poetId) || (poetName && (a.name || "").trim() === String(poetName).trim());
    });
    if (!matching.length) {
      showToast("यह सदस्य अभी एडमिन सूची में नहीं है");
      return;
    }
    var ids = matching.map(function(m) { return m.id; });
    state.admins = state.admins.filter(function(a) { return ids.indexOf(a.id) === -1; });
    state.promotingPoetId = null;
    ids.forEach(function(id) { cloudDeleteDoc("admins", id); });
    saveLocalCache();
    renderAll();
    var am = document.getElementById("admin-modal");
    if (am && am.classList.contains("open")) renderAdminStudio();
    showToast("👑 " + (poetName || "सदस्य") + " को एडमिन पद से हटा दिया गया");
  };

  /* ---------------- 3. MERGE ADMINS SECTION INTO ABOUT TAB ("परिचय") ---------------- */
  window.renderAdminsInAboutTab = function() {
    var host = document.getElementById("about-admins-section");
    if (!host) return;
    var qEl = document.getElementById("admin-search");
    var q = (qEl ? qEl.value : "").trim().toLowerCase();
    var list = (state.admins || []).filter(function(a) {
      return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((a.name || "") + " " + (a.designation || "") + " " + (a.city || ""), q) : (((a.name || "") + " " + (a.designation || "") + " " + (a.city || "")).toLowerCase().indexOf(q) !== -1));
    });
    var detailBox = document.getElementById("admin-detail-view");
    var detailOpen = !!(detailBox && detailBox.style.display !== "none" && state.activeAdminId);

    host.innerHTML =
      "<div class=\"about-card\" id=\"about-admins-card\">" +
        "<div class=\"section-head\" style=\"margin-top:0;\">" +
          "<h3 class=\"section-title\">👑 प्रबन्धकीय एवं एडमिन मण्डल</h3>" +
          "<span class=\"section-hint\">" + list.length + " सदस्य</span>" +
        "</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:12px;\">" +
          "<span class=\"search-icon\">🔍</span>" +
          "<input id=\"admin-search\" value=\"" + esc(qEl ? qEl.value : "") + "\" type=\"text\" placeholder=\"एडमिन का नाम, पद या शहर खोजें...\" oninput=\"renderAdminsInAboutTab()\" />" +
        "</div>" +
        "<div id=\"admin-detail-view\" style=\"display:" + (detailOpen ? "block" : "none") + ";\"></div>" +
        "<div id=\"admins-list-view\" style=\"display:" + (detailOpen ? "none" : "block") + ";\">" +
          "<div class=\"cards-grid two-col\" id=\"admins-dir-grid\">" +
            list.map(function(a) {
              var lPt = (typeof getLinkedPoetForAdmin === "function") ? getLinkedPoetForAdmin(a) : null;
              var photoSrc = a.photo || (lPt && lPt.photo) || "";
              var isActAdm = (typeof isPersonCurrentlyActive === "function") && (isPersonCurrentlyActive(a) || (lPt && isPersonCurrentlyActive(lPt)));
              return "<div class=\"person-card\" onclick=\"openAdminDetail(dec('" + arg(a.id) + "'))\">" +
                "<div class=\"avatar-md\" style=\"position:relative;\">" +
                  (photoSrc ? ("<img src=\"" + photoSrc + "\">") : esc(initials(a.name))) +
                  (isActAdm ? "<span title=\"सक्रिय\" style=\"position:absolute; right:-3px; bottom:-3px; width:13px; height:13px; border-radius:50%; background:#2563EB; border:2px solid #fff; box-shadow:0 0 8px #2563EB;\"></span>" : "") +
                "</div>" +
                "<div class=\"person-info\">" +
                  "<div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\">" +
                    "<h4 class=\"person-name\" style=\"margin:0;\">" + esc(a.name) + "</h4>" +
                    ((typeof activeBlueDotHTML === "function") ? activeBlueDotHTML(isActAdm, "सक्रिय") : "") +
                  "</div>" +
                  "<div class=\"person-role\">👑 " + esc(a.designation || "") + "</div>" +
                  "<div class=\"person-meta\"><span>📍 " + esc(a.city || (lPt && lPt.city) || "") + "</span></div>" +
                "</div>" +
              "</div>";
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>";

    if (detailOpen && typeof renderAdminDetail === "function") {
      renderAdminDetail(state.activeAdminId);
    }
  };

  /* ---------------- 4. UNIVERSAL CLOUD PDF STORAGE + PAGE-FLIP READER ---------------- */
  function uint8ToBase64(u8Arr) {
    var chunk = 0x8000;
    var out = "";
    for (var i = 0; i < u8Arr.length; i += chunk) {
      out += String.fromCharCode.apply(null, u8Arr.subarray(i, i + chunk));
    }
    return btoa(out);
  }

  function dataUrlToUint8Array(dataUrl) {
    try {
      var s = String(dataUrl || "");
      var idx = s.indexOf(",");
      var b64 = (idx !== -1 ? s.slice(idx + 1) : s).replace(/\s+/g, "");
      var bin = atob(b64);
      var len = bin.length;
      var u8 = new Uint8Array(len);
      for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
      return u8;
    } catch (e) {
      return new Uint8Array(0);
    }
  }

  async function uploadPdfToUniversalCloud(bookId, fileOrBlob, base64DataUrl) {
    var bytes = null;
    if (fileOrBlob && typeof fileOrBlob.arrayBuffer === "function") {
      var ab = await fileOrBlob.arrayBuffer();
      bytes = new Uint8Array(ab);
    } else if (base64DataUrl) {
      bytes = dataUrlToUint8Array(base64DataUrl);
    }
    if (!bytes || !bytes.length) return "";

    // 0) Try Multi-GB Free Cloud Vault (Cloudinary 25 GB / Cloudflare R2 10 GB) FIRST -> 0 bytes Firestore used!
    if (typeof window.kcUploadToFreeMediaVault === "function") {
      try {
        var pdfBlobV = new Blob([bytes], { type: "application/pdf" });
        var vRes = await window.kcUploadToFreeMediaVault(pdfBlobV, "kavya_chaupal/ebooks", bookId + ".pdf");
        if (vRes && vRes.url) return vRes.url;
      } catch (eV) {}
    }

    // A) Try Firebase Storage next if available
    if (!storage && typeof window.kcEnsureFirebaseStorage === "function") storage = window.kcEnsureFirebaseStorage(); if (storage && typeof storage.ref === "function") {
      try {
        var ref = storage.ref().child("kavya_chaupal_ebooks/" + bookId + ".pdf");
        var snap = await ref.put(bytes, { contentType: "application/pdf" });
        var dlUrl = await snap.ref.getDownloadURL();
        if (dlUrl) return dlUrl;
      } catch (e) {}
    }

    // B) Universal Firestore Chunk Backup (works across every phone/browser even without Storage bucket)
    if (db) {
      try {
        var b64Full = uint8ToBase64(bytes);
        var chunkSize = 420000;
        var totalChunks = Math.ceil(b64Full.length / chunkSize);
        if (totalChunks <= 45) {
          var bookRef = db.collection(ROOT_COL).doc("ebooks").collection("items").doc(bookId);
          for (var c = 0; c < totalChunks; c++) {
            var part = b64Full.slice(c * chunkSize, (c + 1) * chunkSize);
            await bookRef.collection("pdf_chunks").doc("chunk_" + String(c).padStart(4, "0")).set({
              idx: c,
              total: totalChunks,
              data: part,
              updatedAt: Date.now()
            });
          }
          await bookRef.set({
            hasUniversalPdf: true,
            pdfChunkCount: totalChunks,
            pdfTotalBytes: bytes.length
          }, { merge: true });
          return "firestore_chunks://" + bookId;
        }
      } catch (e2) {}
    }
    return "";
  }

  async function loadPdfFromFirestoreChunks(bookId, chunkCount) {
    if (!db || !bookId) return null;
    try {
      var snap = await db.collection(ROOT_COL).doc("ebooks").collection("items").doc(bookId).collection("pdf_chunks").get();
      if (snap.empty) return null;
      var parts = [];
      snap.forEach(function(d) {
        var dt = d.data() || {};
        parts.push({ idx: Number(dt.idx || 0), data: String(dt.data || "") });
      });
      parts.sort(function(a, b) { return a.idx - b.idx; });
      var joinedB64 = parts.map(function(x) { return x.data; }).join("");
      if (!joinedB64) return null;
      var bin = atob(joinedB64);
      var u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return new Blob([u8], { type: "application/pdf" });
    } catch (e) {
      return null;
    }
  }

  // Upgrade saveEbookForm so every uploaded PDF is stored in IndexedDB + Firebase Storage + Firestore Chunks
  window.saveEbookForm = async function() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var title = (document.getElementById("f-eb-title") || { value: "" }).value.trim();
    var author = (document.getElementById("f-eb-author") || { value: "" }).value.trim();
    var category = (document.getElementById("f-eb-cat") || { value: "साझा काव्य संकलन" }).value;
    var description = (document.getElementById("f-eb-desc") || { value: "" }).value.trim();
    var link = (document.getElementById("f-eb-link") || { value: "" }).value.trim();
    var pdfSource = state.tempEbookPdfBlob || state.tempEbookPdfData || null;
    var hasLocalPdf = !!pdfSource;
    var exEb = state.editingEbookId ? (state.ebooks || []).find(function(x) { return x && x.id === state.editingEbookId; }) : null;
    if (!title || !author) { showToast("पुस्तक का नाम और लेखक भरें"); return; }
    if (!hasLocalPdf && !link && !(exEb && (exEb.pdfUrl || exEb.hasUniversalPdf || exEb.hasLocalPdf))) {
      showToast("कृपया PDF फ़ाइल चुनें या PDF लिंक दें"); return;
    }

    var id = exEb ? exEb.id : ("eb_" + Date.now());
    var sizeKb = state.tempEbookPdfSizeKb || (exEb && exEb.pdfSizeKb) || 0;
    var item = Object.assign({}, exEb || {}, {
      id: id,
      title: title,
      author: author,
      category: category,
      description: description,
      link: link,
      pdfUrl: (exEb && exEb.pdfUrl) || "",
      hasLocalPdf: hasLocalPdf || !!(exEb && exEb.hasLocalPdf),
      hasUniversalPdf: !!(exEb && exEb.hasUniversalPdf),
      pdfChunkCount: (exEb && exEb.pdfChunkCount) || 0,
      pdfSizeKb: sizeKb,
      pdfData: "",
      createdAt: exEb ? exEb.createdAt : Date.now(),
      updatedAt: Date.now()
    });

    if (hasLocalPdf) {
      showToast("📚 PDF अपलोड हो रही है ताकि हर फ़ोन में खुल सके... ⏳");
    }

    var cloudRefUrl = "";
    if (hasLocalPdf) {
      if (typeof savePdfToIndexedDb === "function") {
        try { await savePdfToIndexedDb(id, state.tempEbookPdfBlob || state.tempEbookPdfData); } catch (e) {}
      }
      cloudRefUrl = await uploadPdfToUniversalCloud(id, state.tempEbookPdfBlob, state.tempEbookPdfData);
      if (cloudRefUrl) {
        item.pdfUrl = cloudRefUrl;
        item.hasUniversalPdf = true;
      }
    }

    if (exEb) state.ebooks = state.ebooks.map(function(x) { return x && x.id === id ? item : x; });
    else state.ebooks.unshift(item);
    state.editingEbookId = null;
    var cloudItem = Object.assign({}, item);
    delete cloudItem.pdfData;
    await cloudSaveDoc("ebooks", id, cloudItem);

    state.tempEbookPdfData = "";
    state.tempEbookPdfBlob = null;
    state.tempEbookPdfName = "";
    state.tempEbookPdfSizeKb = 0;
    pushNotification("पुस्तक लाइब्रेरी में नई पुस्तक जुड़ी 📚", "“" + title + "” — " + author, "ebook", id, "");
    renderAll();
    renderAdminStudio();
    showToast("📚 पुस्तक लाइब्रेरी में सहेजी गई और हर डिवाइस के लिए उपलब्ध है ✓");
  };

  // Upgrade openPdfReader so any user from any phone/device can open & flip pages smoothly
  window.openPdfReader = function(id) {
    var b = (state.ebooks || []).find(function(x) { return x.id === id; });
    if (!b) return;
    currentPdfDoc = null;
    currentPdfPage = 1;
    currentPdfScale = 1.0;
    var titleEl = document.getElementById("pdf-modal-title");
    var bodyEl = document.getElementById("pdf-modal-body");
    if (titleEl) titleEl.textContent = "📖 " + b.title;
    if (bodyEl) {
      bodyEl.innerHTML =
        "<div class=\"book-nav-bar\">" +
          "<div style=\"display:flex; gap:6px; align-items:center; flex-wrap:wrap;\">" +
            "<button id=\"book-prev-btn\" class=\"sm-btn\" onclick=\"turnBookPage(-1)\" disabled>◀ पिछला पन्ना</button>" +
            "<span id=\"book-page-ind\" class=\"book-page-indicator\">पृष्ठ 1 / …</span>" +
            "<button id=\"book-next-btn\" class=\"sm-btn\" onclick=\"turnBookPage(1)\" disabled>अगला पन्ना ▶</button>" +
          "</div>" +
          "<div style=\"display:flex; gap:6px; align-items:center; flex-wrap:wrap;\">" +
            "<button id=\"pdf-sharp-btn\" class=\"sm-btn\" onclick=\"togglePdfSharpMode()\">✨ HD स्पष्ट</button>" +
            "<button class=\"sm-btn\" onclick=\"zoomPdfReader(-0.15)\">🔍-</button>" +
            "<span id=\"pdf-zoom-lbl\" style=\"font-size:12px; font-weight:700; min-width:42px; text-align:center;\">100%</span>" +
            "<button class=\"sm-btn\" onclick=\"zoomPdfReader(0.15)\">🔍+</button>" +
            "<div id=\"pdf-dl-slot\"></div>" +
          "</div>" +
        "</div>" +
        "<div id=\"pdf-pages-container\" class=\"book-stage-wrap\"><div class=\"empty-box\">📖 पुस्तक के पन्ने लोड हो रहे हैं...</div></div>";
    }

    var pm = document.getElementById("pdf-modal");
    if (pm && !pm.classList.contains("open")) pushAppView("pdf");
    if (pm) pm.classList.add("open");

    var renderFromSource = async function() {
      var pagesWrap = document.getElementById("pdf-pages-container");
      var dlSlot = document.getElementById("pdf-dl-slot");
      if (!pagesWrap) return;

      var attachDownload = function(urlOrBlob) {
        if (!dlSlot || !urlOrBlob) return;
        var safeFile = String(b.title || "pustak").replace(/[^a-zA-Z0-9\u0900-\u097F_-]+/g, "_") + ".pdf";
        var directHttp = (b.pdfUrl && b.pdfUrl.indexOf("http") === 0) ? b.pdfUrl : ((b.link && b.link.indexOf("http") === 0) ? b.link : (typeof urlOrBlob === "string" && urlOrBlob.indexOf("http") === 0 ? urlOrBlob : ""));
        window.__kcActivePdfDownload = function() {
          var isCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
          if (isCap) {
            if (urlOrBlob instanceof Blob && typeof File !== "undefined" && navigator.share) {
              try {
                var pf = new File([urlOrBlob], safeFile, { type: "application/pdf" });
                if (!navigator.canShare || navigator.canShare({ files: [pf] })) {
                  navigator.share({ files: [pf], title: b.title || "काव्य चौपाल पुस्तक" }).catch(function() {
                    if (directHttp) window.open(directHttp, "_blank", "noopener");
                  });
                  return;
                }
              } catch (e) {}
            }
            if (directHttp) {
              window.open(directHttp, "_blank", "noopener");
              showToast("📖 PDF बाहरी ब्राउज़र में डाउनलोड हेतु खुल रही है ↗");
              return;
            }
          }
          var hrefVal = (typeof urlOrBlob === "string") ? urlOrBlob : URL.createObjectURL(urlOrBlob);
          var a = document.createElement("a"); a.href = hrefVal; a.download = safeFile;
          document.body.appendChild(a); a.click();
          setTimeout(function() { try { a.remove(); if (typeof urlOrBlob !== "string") URL.revokeObjectURL(hrefVal); } catch (e) {} }, 1500);
          showToast("⬇️ PDF डाउनलोड शुरू हुआ");
        };
        dlSlot.innerHTML = "<button type=\"button\" class=\"action-btn gold\" style=\"padding:5px 10px; font-size:11.5px;\" onclick=\"if(window.__kcActivePdfDownload)window.__kcActivePdfDownload()\">⬇️ PDF</button>";
      };

      var waitForPdfJsReady = function(onReady, attempt) {
        var tries = attempt || 0;
        if (window.pdfjsLib) {
          if (window.pdfjsLib.GlobalWorkerOptions) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = (window.KC_PLAY_STORE_BUILD || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) ? "./vendor/pdf.worker.min.js" : "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          }
          onReady();
          return;
        }
        if (tries === 4 && !window.KC_PLAY_STORE_BUILD && !document.getElementById("kc-pdfjs-fallback-script")) {
          try {
            var scPdf = document.createElement("script");
            scPdf.id = "kc-pdfjs-fallback-script";
            scPdf.src = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js";
            document.head.appendChild(scPdf);
          } catch (e) {}
        }
        if (tries < 26) {
          setTimeout(function() { waitForPdfJsReady(onReady, tries + 1); }, 200);
          return;
        }
        pagesWrap.innerHTML = "<div class=\"empty-box\">PDF रेंडरर लोड नहीं हो सका। कृपया ऊपर से PDF डाउनलोड करके पढ़ें।</div>";
      };

      var openBytesWithPdfJs = function(u8Bytes) {
        var blob = new Blob([u8Bytes], { type: "application/pdf" });
        attachDownload(blob);
        waitForPdfJsReady(function() {
          window.pdfjsLib.getDocument({ data: u8Bytes }).promise.then(function(pdfDoc) {
            currentPdfDoc = pdfDoc;
            renderSingleBookPage(1, null);
          }).catch(function() {
            pagesWrap.innerHTML = "<div class=\"empty-box\">यह PDF फ़ाइल पढ़ी नहीं जा सकी।</div>";
          });
        }, 0);
      };

      // 1. Check IndexedDB first
      if (typeof loadPdfRecordFromIndexedDb === "function") {
        try {
          var localRec = await loadPdfRecordFromIndexedDb(id);
          if (localRec instanceof Blob) {
            var ab1 = await localRec.arrayBuffer();
            openBytesWithPdfJs(new Uint8Array(ab1));
            return;
          } else if (typeof localRec === "string" && localRec.indexOf("data:") === 0) {
            openBytesWithPdfJs(dataUrlToUint8Array(localRec));
            return;
          }
        } catch (e) {}
      }

      // 2. Check legacy inline pdfData
      if (b.pdfData && String(b.pdfData).indexOf("data:") === 0) {
        openBytesWithPdfJs(dataUrlToUint8Array(b.pdfData));
        return;
      }

      // 3. Check Firebase Storage / HTTP URL
      var httpUrl = (b.pdfUrl && /^https?:\/\//i.test(b.pdfUrl)) ? b.pdfUrl : ((b.link && /^https?:\/\//i.test(b.link)) ? b.link : "");
      if (httpUrl) {
        attachDownload(httpUrl);
        try {
          var resp = await fetch(httpUrl);
          if (resp.ok) {
            var buf = await resp.arrayBuffer();
            openBytesWithPdfJs(new Uint8Array(buf));
            return;
          }
        } catch (e) {}
        waitForPdfJsReady(function() {
          window.pdfjsLib.getDocument(httpUrl).promise.then(function(pdfDoc) {
            currentPdfDoc = pdfDoc;
            renderSingleBookPage(1, null);
          }).catch(function() {
            pagesWrap.innerHTML = "<div class=\"empty-box\">PDF पढ़ने में समस्या आई। <div style=\"margin-top:10px;\"><a class=\"action-btn primary\" href=\"" + esc(httpUrl) + "\" target=\"_blank\" rel=\"noopener\">बाहरी लिंक में खोलें ↗</a></div></div>";
          });
        }, 0);
        return;
      }

      // 4. Check Firestore PDF Chunks (universal cross-device fallback)
      if (b.hasUniversalPdf || (b.pdfUrl && String(b.pdfUrl).indexOf("firestore_chunks://") === 0)) {
        var chunkBlob = await loadPdfFromFirestoreChunks(id, b.pdfChunkCount || 0);
        if (chunkBlob) {
          if (typeof savePdfToIndexedDb === "function") {
            try { await savePdfToIndexedDb(id, chunkBlob); } catch (e) {}
          }
          var ab2 = await chunkBlob.arrayBuffer();
          openBytesWithPdfJs(new Uint8Array(ab2));
          return;
        }
      }

      pagesWrap.innerHTML =
        "<div class=\"empty-box\">" +
          "इस पुस्तक की PDF फ़ाइल अभी क्लाउड पर उपलब्ध नहीं हो सकी।<br/>" +
          (b.link ? ("<div style=\"margin-top:12px;\"><a class=\"action-btn primary\" href=\"" + esc(b.link) + "\" target=\"_blank\" rel=\"noopener\">पुस्तक लिंक खोलें ↗</a></div>") : "") +
        "</div>";
    };

    renderFromSource();
  };

  /* ---------------- 5. UPGRADE RENDERERS (POEMS, POETS, ADMIN STUDIO, ABOUT) ---------------- */
  var _origPoemCardHTML = window.poemCardHTML;
  if (typeof _origPoemCardHTML === "function") {
    window.poemCardHTML = function(p) {
      var base = _origPoemCardHTML(p);
      var masterBar = buildPoemMasterActionsHTML(p.id);
      if (!masterBar) return base;
      var marker = "<div class=\"poem-card-top\">";
      var idx = base.indexOf(marker);
      if (idx !== -1) {
        var endTop = base.indexOf("</div>", idx + marker.length);
        if (endTop !== -1) {
          return base.slice(0, endTop) + masterBar + base.slice(endTop);
        }
      }
      return base + masterBar;
    };
  }

  var _origRenderPoetsDir = window.renderPoetsDirectory;
  if (typeof _origRenderPoetsDir === "function") {
    window.renderPoetsDirectory = function() {
      _origRenderPoetsDir();
      if (!isMainOrMasterAdmin()) return;
      var qEl = document.getElementById("poet-search");
      var q = (qEl ? qEl.value : "").trim().toLowerCase();
      var poets = getAllPoetObjects().filter(function(pt) {
        return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((pt.name || "") + " " + (pt.city || "") + " " + (pt.occupation || "") + " " + (pt.bio || "") + " " + (pt.special || "") + " " + (pt.mainGenres || ""), q) : (((pt.name || "") + " " + (pt.city || "") + " " + (pt.occupation || "") + " " + (pt.bio || "")).toLowerCase().indexOf(q) !== -1));
      });
      var grid = document.getElementById("poets-dir-grid");
      if (!grid) return;
      var cards = grid.querySelectorAll(".person-card");
      poets.forEach(function(pt, i) {
        var card = cards[i];
        if (!card) return;
        var infoBox = card.querySelector(".person-info");
        if (infoBox && !infoBox.querySelector(".kc-master-quick-bar")) {
          infoBox.insertAdjacentHTML("beforeend", buildPoetMasterActionsHTML(pt));
        }
      });
    };
  }

  var _origRenderAdminStudio = window.renderAdminStudio;
  if (typeof _origRenderAdminStudio === "function") {
    window.renderAdminStudio = function() {
      _origRenderAdminStudio();
      if (!state.adminUnlocked || state.adminTab !== "poets") return;
      var body = document.getElementById("admin-body");
      if (!body) return;
      var items = body.querySelectorAll(".admin-list-item");
      if (!items.length || items.length !== (state.poets || []).length) return;
      (state.poets || []).forEach(function(pt, idx) {
        var row = items[idx];
        if (!row) return;
        var btnsBox = row.querySelector(".admin-item-btns");
        if (!btnsBox) return;
        var alreadyAdm = isPoetAlreadyAdmin(pt);
        var promBtn = btnsBox.querySelector("button[onclick*='startPromotePoetToAdmin']");
        if (promBtn) {
          if (alreadyAdm) {
            promBtn.className = "sm-btn del";
            promBtn.textContent = "👑 एडमिन हटाएँ";
            promBtn.setAttribute("onclick", "removeAdminByPoet(dec('" + arg(pt.id) + "'), dec('" + arg(pt.name) + "'))");
          } else {
            promBtn.className = "sm-btn";
            promBtn.textContent = "👑 एडमिन बनाएँ";
            promBtn.setAttribute("onclick", "quickPromotePoetToAdminNow(dec('" + arg(pt.id) + "'), dec('" + arg(pt.name) + "'))");
          }
        }
      });
    };
  }

  var _origRenderAdminsDir = window.renderAdminsDirectory;
  if (typeof _origRenderAdminsDir === "function") {
    window.renderAdminsDirectory = function() {
      if (typeof _origRenderAdminsDir === "function") _origRenderAdminsDir();
      renderAdminsInAboutTab();
    };
  }

  // [v20.00] Removed duplicate renderAdminsInAboutTab wrapper (handled natively by renderAll)

  /* ---------------- 6. ZERO-BARRIER PHONE RING & NOTIFICATION DISPATCH ---------------- */
  /* [v25.32] Duplicate showIncomingCallOverlay chime/notification wrapper retired cleanly */

  /* [v26.05] Single-pass boot: tab-about renders lazily when opened or via unified boot pass */
})();
