/* KAVYA CHAUPAL v1.0.0 — MODULE JS 10: LIVE VISITOR TICKER, HALL OF FAME, HONOR BADGES & GENRE HORIZONTAL SHELVES */
(function() {
  if (window.__KC_TELEMETRY_V1650__) return;
  window.__KC_TELEMETRY_V1650__ = true;

  var TELE_LS_KEY = "kc_telemetry_v1650_cache";
  var MOTION_LS_KEY = "kc_motion_enabled_v1650";

  var tele = {
    totalVisits: 0,
    todayVisits: 0,
    dailyMap: {},
    logs: [],
    lastDisplayedTotal: 0,
    adminSubTab: "members",
    logFilter: "all",
    timelineSearch: "",
    visitRecordedThisLoad: false,
    motionEnabled: window.kcSafeGetLS(MOTION_LS_KEY, "0") === "1"
  };

  try {
    var savedT = JSON.parse(localStorage.getItem(TELE_LS_KEY) || "null");
    if (savedT) {
      tele.totalVisits = Number(savedT.totalVisits || 0);
      tele.todayVisits = Number(savedT.todayVisits || 0);
      tele.dailyMap = savedT.dailyMap || {};
      tele.logs = Array.isArray(savedT.logs) ? savedT.logs : [];
    }
  } catch (e) {}

  function saveTeleCache() {
    try {
      localStorage.setItem(TELE_LS_KEY, JSON.stringify({
        totalVisits: tele.totalVisits,
        todayVisits: tele.todayVisits,
        dailyMap: tele.dailyMap,
        logs: (tele.logs || []).slice(0, 100)
      }));
    } catch (e) {}
  }

  function escH(s) {
    return typeof esc === "function"
      ? esc(s)
      : String(s == null ? "" : s).replace(/[&<>"']/g, function(m) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m];
        });
  }

  function getTodayKey(offsetDays) {
    var d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function getShortHindiDayLabel(dateKey) {
    try {
      var parts = String(dateKey).split("-");
      var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return d.toLocaleDateString("hi-IN", { day: "numeric", month: "short" });
    } catch (e) { return dateKey.slice(5); }
  }

  function getDeviceLabel() {
    var ua = navigator.userAgent || "";
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return "📱 मोबाइल";
    return "💻 डेस्कटॉप";
  }

  function kcGetPersistentGuestId() {
    var gid = "";
    try {
      gid = localStorage.getItem("kc_guest_device_id_v1") || "";
      if (!gid) {
        gid = "KC-G" + Math.random().toString(36).slice(2, 7).toUpperCase();
        localStorage.setItem("kc_guest_device_id_v1", gid);
      }
    } catch (e) { gid = "KC-G" + String(Date.now()).slice(-5); }
    return gid;
  }
  window.kcGetPersistentGuestId = kcGetPersistentGuestId;

  function kcGetModerationBlockedKeys() {
    var arr = [];
    try {
      var loc = JSON.parse(localStorage.getItem("kc_admin_mod_blocklist_v1") || "[]");
      if (Array.isArray(loc)) arr = arr.concat(loc);
    } catch (e) {}
    try {
      var cloudArr = (window.state && state.settings && Array.isArray(state.settings.moderationBlockedKeys)) ? state.settings.moderationBlockedKeys : [];
      if (cloudArr.length) arr = arr.concat(cloudArr);
    } catch (e) {}
    return arr;
  }

  window.kcIsCurrentUserModeratedBlocked = function() {
    var list = kcGetModerationBlockedKeys();
    if (!list.length) return false;
    var em = (window.state && state.currentUser && state.currentUser.email || "").toLowerCase().trim();
    var gid = kcGetPersistentGuestId();
    return (em && list.indexOf(em) !== -1) || (gid && list.indexOf(gid) !== -1);
  };

  window.kcAdminToggleBlockActor = function(encKey, encLabel) {
    var key = (typeof window.kcSafeDec === "function") ? window.kcSafeDec(encKey) : String(encKey || "");
    var lbl = (typeof window.kcSafeDec === "function") ? window.kcSafeDec(encLabel) : String(encLabel || key);
    if (!key) return;
    var list = kcGetModerationBlockedKeys();
    var exists = list.indexOf(key) !== -1;
    var next = exists ? list.filter(function(x) { return x !== key; }) : list.concat([key]);
    next = next.filter(function(x, i, a) { return x && a.indexOf(x) === i; });
    try { localStorage.setItem("kc_admin_mod_blocklist_v1", JSON.stringify(next)); } catch (e) {}
    if (window.state && state.settings) state.settings.moderationBlockedKeys = next;
    if (typeof window.cloudSaveSettings === "function" && window.state && state.settings) {
      try { window.cloudSaveSettings(state.settings); } catch (e) {}
    } else if (window.db && window.ROOT_COL) {
      db.collection(ROOT_COL).doc("settings").set({ moderationBlockedKeys: next }, { merge: true }).catch(function() {});
    }
    if (typeof showToast === "function") showToast(exists ? ("✅ प्रतिबंध हटाया गया: " + lbl) : ("🚫 प्रतिबंधित किया गया: " + lbl));
    if (typeof renderAdminStudio === "function") renderAdminStudio();
  };

  function getCurrentActorInfo() {
    var em = (window.state && state.currentUser && state.currentUser.email || "").toLowerCase().trim();
    var gid = kcGetPersistentGuestId();
    var nm = "";
    if (em && window.state) {
      var pt = (state.poets || []).find(function(x) { return (x.ownerEmail || "").toLowerCase().trim() === em; });
      if (pt && pt.name) nm = pt.name;
      else if (state.currentUser.displayName) nm = state.currentUser.displayName;
      else nm = em.split("@")[0];
    }
    return { name: nm || ("अतिथि पाठक [" + gid + "]"), email: em, guestId: gid };
  }

  // Exact Hindi Relative Last-Seen Formatter
  function kcFormatLastSeen(ts, isOfflineFlag) {
    var num = Number(ts || 0);
    if (!num || num < 1000000000000) {
      return { text: "सक्रियता उपलब्ध नहीं", cls: "away", online: false };
    }
    var diffSec = Math.max(0, Math.floor((Date.now() - num) / 1000));
    if (!isOfflineFlag && diffSec <= 135) {
      return { text: "🟢 अभी ऑनलाइन", cls: "online", online: true };
    }
    if (diffSec < 60) {
      return { text: "🟡 कुछ सेकंड पहले सक्रिय", cls: "recent", online: false };
    }
    var mins = Math.floor(diffSec / 60);
    if (mins < 60) {
      return { text: "🟡 " + mins + " मिनट पहले सक्रिय", cls: "recent", online: false };
    }
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) {
      return { text: "🕒 " + hrs + " घंटे पहले सक्रिय", cls: "away", online: false };
    }
    var days = Math.floor(hrs / 24);
    if (days < 30) {
      return { text: "📅 " + days + " दिन पहले सक्रिय", cls: "away", online: false };
    }
    return { text: "📅 " + kcFormatFullDateTime(num), cls: "away", online: false };
  }
  window.kcFormatLastSeen = kcFormatLastSeen;

  function kcFormatFullDateTime(ts) {
    var num = Number(ts || 0);
    if (!num || num < 1000000000000) return "दिनांक दर्ज नहीं";
    try {
      return new Date(num).toLocaleString("hi-IN", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true
      });
    } catch (e) {
      return new Date(num).toLocaleString();
    }
  }
  window.kcFormatFullDateTime = kcFormatFullDateTime;

  function getMemberPresenceRecord(poetOrUser) {
    if (!poetOrUser || !window.state) return null;
    var em = (poetOrUser.ownerEmail || poetOrUser.email || "").toLowerCase().trim();
    var nm = (poetOrUser.name || "").trim();
    var list = state.socialUsers || [];
    var hit = null;
    if (em) {
      hit = list.find(function(u) { return (u.email || "").toLowerCase().trim() === em; });
    }
    if (!hit && nm) {
      hit = list.find(function(u) { return (u.name || "").trim() === nm; });
    }
    return hit || null;
  }

  function getCurrentlyOnlineCount() {
    if (!window.state) return 1;
    var now = Date.now();
    var cnt = 0;
    var seen = {};
    (state.socialUsers || []).forEach(function(u) {
      var k = (u.email || u.id || u.name || "").toLowerCase().trim();
      if (!k || seen[k]) return;
      seen[k] = true;
      var ts = Number(u.lastActiveAt || u.updatedAt || 0);
      if (!u.isOffline && (now - ts) <= 135000) cnt++;
    });
    return Math.max(1, cnt);
  }

  // Real-time Activity Logger
  var _lastLogDedup = {};
  function kcLogActivity(type, title, detail, overrideEmail, overrideName) {
    var actor = getCurrentActorInfo();
    var effEmail = String(overrideEmail || actor.email || "").toLowerCase().trim();
    var effName = String(overrideName || actor.name || "अतिथि पाठक").trim();
    var effGid = actor.guestId || kcGetPersistentGuestId();
    var key = type + "|" + title + "|" + detail + "|" + (effEmail || effGid);
    var now = Date.now();
    var dedupWindow = (type === "visit") ? 45000 : 12000;
    if (_lastLogDedup[key] && (now - _lastLogDedup[key]) < dedupWindow) return;
    _lastLogDedup[key] = now;

    var id = "act_" + now + "_" + Math.floor(Math.random() * 9999);
    var rec = {
      id: id,
      type: type || "info",
      title: String(title || ""),
      detail: String(detail || ""),
      actorName: effName,
      actorEmail: effEmail,
      guestId: effGid,
      device: getDeviceLabel() + " (" + (window.innerWidth || 0) + "×" + (window.innerHeight || 0) + ")",
      tab: (window.state && state.activeTab) || "poems",
      createdAt: now
    };
    tele.logs.unshift(rec);
    if (tele.logs.length > 150) tele.logs = tele.logs.slice(0, 150);
    saveTeleCache();

    if (window.db && window.ROOT_COL) {
      db.collection(ROOT_COL).doc("activity_logs").collection("items").doc(id).set(rec).catch(function() {});
    }
  }
  window.kcLogActivity = kcLogActivity;

  // Atomic Visit Counter (Counts EVERY app open — 10 opens by same user = +10!)
  function recordAppVisitHit() {
    if (tele.visitRecordedThisLoad) return;
    tele.visitRecordedThisLoad = true;
    var todayKey = getTodayKey(0);
    var now = Date.now();
    var lastHitTs = 0;
    try { lastHitTs = Number(localStorage.getItem("kc_last_visit_hit_ts") || 0); } catch (e) {}
    if (lastHitTs && (now - lastHitTs) < 30000) {
      tele.dailyMap[todayKey] = Math.max(1, Number(tele.dailyMap[todayKey] || 0));
      tele.todayVisits = tele.dailyMap[todayKey];
      tele.totalVisits = Math.max(Number(tele.totalVisits || 0), tele.todayVisits);
      saveTeleCache();
      renderLiveVisitorTicker(false);
      return;
    }
    try { localStorage.setItem("kc_last_visit_hit_ts", String(now)); } catch (e) {}

    var actor = getCurrentActorInfo();
    var dev = getDeviceLabel();
    tele.totalVisits = Number(tele.totalVisits || 0) + 1;
    tele.dailyMap[todayKey] = Number(tele.dailyMap[todayKey] || 0) + 1;
    tele.todayVisits = tele.dailyMap[todayKey];
    saveTeleCache();
    renderLiveVisitorTicker(true);
    try {
      kcLogActivity("visit", "ऐप विज़िट: " + (actor.name || "अतिथि पाठक"), (actor.email ? (actor.email + " • ") : "") + dev + " • दिनांक: " + todayKey);
    } catch (eLogV) {}

    if (window.db && window.ROOT_COL && window.firebase && firebase.firestore && firebase.firestore.FieldValue) {
      var inc = firebase.firestore.FieldValue.increment(1);
      var rootRef = db.collection(ROOT_COL);
      rootRef.doc("analytics_stats").set({
        totalVisits: inc,
        lastVisitAt: now,
        lastVisitorName: actor.name,
        lastVisitorDevice: dev
      }, { merge: true }).catch(function() {});

      rootRef.doc("analytics_daily").collection("days").doc(todayKey).set({
        dateKey: todayKey,
        visits: inc,
        updatedAt: now
      }, { merge: true }).catch(function() {});
    }
  }

  window.kcApplyEdgeTelemetryData = function(statsDoc, dailyArr) {
    var changed = false;
    if (statsDoc && Number(statsDoc.totalVisits || 0) > 0) {
      var cloudTotal = Number(statsDoc.totalVisits || 0);
      if (cloudTotal > Number(tele.totalVisits || 0)) {
        changed = true;
        tele.totalVisits = cloudTotal;
      }
    }
    if (Array.isArray(dailyArr) && dailyArr.length) {
      var todayKey = getTodayKey(0);
      dailyArr.forEach(function(row) {
        if (row && row.id) tele.dailyMap[row.id] = Number(row.visits || 0);
      });
      if (tele.dailyMap[todayKey] != null) {
        tele.todayVisits = Math.max(Number(tele.todayVisits || 0), Number(tele.dailyMap[todayKey] || 0));
      }
    }
    saveTeleCache();
    renderLiveVisitorTicker(changed);
    refreshAdminMonitorIfOpen();
  };

  var _kcAdminLogsLoadedAt = 0;
  window.kcLoadAdminTelemetryLogsNow = function(forceNow) {
    if (!window.db || !window.ROOT_COL) return;
    var nowMs = Date.now();
    if (!forceNow && (nowMs - _kcAdminLogsLoadedAt) < 60000) return;
    _kcAdminLogsLoadedAt = nowMs;
    var rootRef = db.collection(ROOT_COL);
    rootRef.doc("activity_logs").collection("items").orderBy("createdAt", "desc").limit(50).get().then(function(snap) {
      var list = [];
      snap.forEach(function(doc) { list.push(Object.assign({ id: doc.id }, doc.data() || {})); });
      if (list.length) {
        tele.logs = list;
        saveTeleCache();
        refreshAdminMonitorIfOpen();
      }
    }).catch(function() {});
  };

  window.kcRefreshLiveTelemetryFromCloud = function(showDoneToast) {
    if (!window.db || !window.ROOT_COL) return;
    var rootRef = db.collection(ROOT_COL);
    var dayKeys = [];
    for (var di = 0; di < 14; di++) dayKeys.push(getTodayKey(-di));
    var dayPromises = dayKeys.map(function(dk) {
      return rootRef.doc("analytics_daily").collection("days").doc(dk).get().then(function(ds) {
        return ds.exists ? Object.assign({ id: dk }, ds.data() || {}) : null;
      }).catch(function() { return null; });
    });
    Promise.all([
      rootRef.doc("analytics_stats").get().then(function(s) { return s.exists ? (s.data() || {}) : null; }).catch(function() { return null; })
    ].concat(dayPromises)).then(function(resArr) {
      var statsDoc = resArr[0];
      var dailyRows = resArr.slice(1).filter(Boolean);
      window.kcApplyEdgeTelemetryData(statsDoc, dailyRows);
      if (typeof window.kcLoadAdminTelemetryLogsNow === "function") window.kcLoadAdminTelemetryLogsNow(true);
      if (showDoneToast && typeof showToast === "function") showToast("🔄 लाइव विजिट्स व 7-दिवसीय आंकड़े ताज़ा किए गए ✓");
    }).catch(function() {});
  };

  function initTelemetryCloudSync() {
    setTimeout(function() {
      if (typeof window.kcRefreshLiveTelemetryFromCloud === "function") {
        window.kcRefreshLiveTelemetryFromCloud(false);
      }
    }, 2400);
  }

  // Prominent Flashing Top Visitor Counter Bar
  function renderLiveVisitorTicker(flashHit) {
    var strip = document.querySelector(".top-account-strip");
    if (!strip) return;
    var el = document.getElementById("kc-live-visitor-ticker");
    if (!el) {
      el = document.createElement("div");
      el.id = "kc-live-visitor-ticker";
      strip.insertBefore(el, strip.firstChild);
    }

    var totalStr = Number(tele.totalVisits || 1).toLocaleString("hi-IN");
    var todayStr = Number(tele.todayVisits || 1).toLocaleString("hi-IN");
    var onlineCnt = getCurrentlyOnlineCount();

    var totEl = document.getElementById("kc-vt-total-num");
    var todEl = document.getElementById("kc-vt-today-num");
    var onlEl = document.getElementById("kc-vt-online-num");
    var motEl = document.getElementById("kc-vt-motion-btn");
    if (totEl && todEl && onlEl && motEl) {
      if (totEl.textContent !== totalStr) totEl.textContent = totalStr;
      if (todEl.textContent !== todayStr) todEl.textContent = todayStr;
      if (onlEl.textContent !== String(onlineCnt)) onlEl.textContent = String(onlineCnt);
      var mTxt = tele.motionEnabled ? "✨ मोशन: चालू" : "✨ मोशन: बंद";
      if (motEl.textContent !== mTxt) motEl.textContent = mTxt;
      return;
    }

    el.innerHTML =
      "<div class=\"kc-vt-group\">" +
        "<span class=\"kc-vt-main-pill\" title=\"ऐप खुलने पर हर बार रियल-टाइम गणना बढ़ती है\">" +
          "<span class=\"kc-vt-dot\"></span>" +
          "<span>🪔 कुल विजिट्स:</span>" +
          "<span id=\"kc-vt-total-num\" class=\"kc-vt-num\">" + totalStr + "</span>" +
        "</span>" +
        "<span class=\"kc-vt-sub-pill\">📅 आज: <strong id=\"kc-vt-today-num\">" + todayStr + "</strong></span>" +
        "<span class=\"kc-vt-sub-pill\">🟢 सक्रिय: <strong id=\"kc-vt-online-num\">" + onlineCnt + "</strong></span>" +
      "</div>" +
      "<button type=\"button\" id=\"kc-vt-motion-btn\" class=\"kc-motion-toggle-btn\" onclick=\"kcToggleRoyalMotion()\">" +
        (tele.motionEnabled ? "✨ मोशन: चालू" : "✨ मोशन: बंद") +
      "</button>";
  }

  // Royal Motion Visuals Engine
  function applyMotionPreference() {
    if (tele.motionEnabled) {
      document.body.classList.remove("kc-motion-off");
    } else {
      document.body.classList.add("kc-motion-off");
    }
  }

  window.kcToggleRoyalMotion = function() {
    tele.motionEnabled = !tele.motionEnabled;
    try { localStorage.setItem(MOTION_LS_KEY, tele.motionEnabled ? "1" : "0"); } catch (e) {}
    applyMotionPreference();
    renderLiveVisitorTicker(false);
    if (typeof showToast === "function") {
      showToast(tele.motionEnabled ? "शाही मोशन विजुअल्स चालू ✨" : "मोशन विजुअल्स बंद किए गए");
    }
  };

  function injectRoyalMotionParticles(containerSelector, count) {
    var nodes = document.querySelectorAll(containerSelector);
    nodes.forEach(function(box) {
      if (!box || box.querySelector(".kc-motion-layer")) return;
      var layer = document.createElement("div");
      layer.className = "kc-motion-layer";
      var html = "";
      for (var i = 0; i < count; i++) {
        var left = (4 + ((i * 97) % 92)).toFixed(1);
        var size = (3 + (i % 4) * 1.4).toFixed(1);
        var dur = (5.2 + (i % 5) * 1.3).toFixed(1);
        var del = ((i * 0.65) % 5.5).toFixed(2);
        var drift = ((i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 7)) + "px";
        html += "<span class=\"kc-ember-spark\" style=\"left:" + left + "%; width:" + size + "px; height:" + size + "px; --dur:" + dur + "s; --del:" + del + "s; --drift:" + drift + ";\"></span>";
      }
      layer.innerHTML = html;
      box.insertBefore(layer, box.firstChild);
    });
  }

  function ensureMotionVisuals() {
    applyMotionPreference();
    injectRoyalMotionParticles(".kc-royal-darbar-hero", 12);
    injectRoyalMotionParticles(".spotlight-card", 10);
  }

  // Inject Member Last-Seen Badges into Poet Directory & Profile Views
  function injectLastSeenIntoPoetCards() {
    var grids = [
      document.getElementById("poets-dir-grid"),
      document.getElementById("kosh-poets-grid")
    ];
    grids.forEach(function(grid) {
      if (!grid) return;
      var cards = grid.querySelectorAll(".person-card");
      cards.forEach(function(card) {
        if (card.querySelector(".kc-lastseen-pill")) return;
        var nameEl = card.querySelector(".person-name");
        if (!nameEl) return;
        var nm = (nameEl.textContent || "").trim();
        var pt = (state.poets || []).find(function(x) { return (x.name || "").trim() === nm; });
        var pres = getMemberPresenceRecord(pt || { name: nm });
        var infoEl = card.querySelector(".person-info");
        if (!infoEl) return;
        if (pres) {
          var ls = kcFormatLastSeen(pres.lastActiveAt || pres.updatedAt, pres.isOffline);
          var badge = document.createElement("div");
          badge.innerHTML = "<span class=\"kc-lastseen-pill " + ls.cls + "\">" + escH(ls.text) + "</span>";
          infoEl.appendChild(badge);
        }
      });
    });

    // Also inject inside Poet Profile Detail View
    var detailView = document.getElementById("poet-detail-view");
    if (detailView && detailView.style.display !== "none" && !detailView.querySelector(".kc-lastseen-pill")) {
      var pNameEl = detailView.querySelector(".profile-name");
      if (pNameEl) {
        var pnm = (pNameEl.textContent || "").trim();
        var ptObj = (state.poets || []).find(function(x) { return (x.name || "").trim() === pnm; });
        var pres2 = getMemberPresenceRecord(ptObj || { name: pnm });
        if (pres2) {
          var ls2 = kcFormatLastSeen(pres2.lastActiveAt || pres2.updatedAt, pres2.isOffline);
          var span = document.createElement("div");
          span.style.marginTop = "6px";
          span.innerHTML = "<span class=\"kc-lastseen-pill " + ls2.cls + "\" style=\"background:rgba(0,0,0,0.34); color:#FFE8A8; border-color:rgba(247,220,139,0.55);\">" + escH(ls2.text) + "</span>";
          pNameEl.parentNode.appendChild(span);
        }
      }
    }
  }

  // Enhanced Heartbeat with Device + Active Tab
  var _origHeartbeat = window.sendMemberPresenceHeartbeat;
  if (typeof _origHeartbeat === "function") {
    window.sendMemberPresenceHeartbeat = function(isLeaving) {
      _origHeartbeat.apply(this, arguments);
      try {
        if (!window.state || !state.currentUser || !state.currentUser.email) return;
        var em = state.currentUser.email.toLowerCase().trim();
        var rec = (state.socialUsers || []).find(function(u) { return (u.email || "").toLowerCase().trim() === em; });
        if (rec) {
          rec.device = getDeviceLabel();
          rec.activeTab = state.activeTab || "poems";
          rec.lastActiveAt = Date.now();
          rec.isOffline = !!isLeaving;
          if (!rec.joinedAt) rec.joinedAt = Date.now();
          if (typeof cloudSaveDoc === "function" && rec.id) {
            cloudSaveDoc("social_users", rec.id, rec);
          }
        }
      } catch (e) {}
    };
  }

  window.addEventListener("beforeunload", function() {
    try {
      if (typeof sendMemberPresenceHeartbeat === "function") {
        sendMemberPresenceHeartbeat(true);
      }
    } catch (e) {}
  });

  // Hook cloudSaveDoc to automatically log real poem/profile/comment/call actions
  var _origCloudSave = window.cloudSaveDoc;
  if (typeof _origCloudSave === "function") {
    window.cloudSaveDoc = function(section, id, data) {
      try {
        if (data && typeof data === "object") {
          if ((section === "poems" || section === "poets" || section === "comments") && !data.createdAt) {
            data.createdAt = Date.now();
          }
          if (section === "poems") {
            kcLogActivity("poem", "रचना सहेजी/प्रकाशित: " + (data.title || "रचना"), "कवि: " + (data.poet || "") + " • विधा: " + (data.genre || ""));
          } else if (section === "poets") {
            kcLogActivity("profile", "प्रोफ़ाइल सहेजी/अपडेट: " + (data.name || "सदस्य"), "शहर: " + (data.city || "—"));
          } else if (section === "comments") {
            kcLogActivity("comment", "नई टिप्पणी: " + (data.authorName || data.author || "सदस्य"), String(data.text || "").slice(0, 70), data.authorEmail || "", data.authorName || data.author || "");
          } else if (section === "social_call_requests") {
            kcLogActivity("call", "कॉल गतिविधि (" + (data.mode || "call") + ")", (data.fromName || "") + " → " + (data.toName || "ग्रुप"));
          }
        }
      } catch (e) {}
      return _origCloudSave.apply(this, arguments);
    };
  }

  // ================= ADMIN LIVE SURVEILLANCE & ANALYTICS DASHBOARD =================
  window.kcSetMonitorSubTab = function(sub) {
    tele.adminSubTab = sub;
    renderAdminStudio();
  };
  window.kcSetMonitorLogFilter = function(flt) {
    tele.logFilter = flt;
    renderAdminStudio();
  };
  window.kcSetMonitorTimelineSearch = function(val) {
    tele.timelineSearch = val || "";
    var holder = document.getElementById("kc-mon-timeline-list");
    if (holder) holder.innerHTML = buildTimelineListHTML();
  };

  function buildTimelineListHTML() {
    var q = (tele.timelineSearch || "").trim().toLowerCase();
    var items = [];
    (state.poems || []).forEach(function(p) {
      items.push({
        kind: "poem",
        ts: Number(p.createdAt || 0),
        title: p.title || "रचना",
        sub: "✒️ " + (p.poet || "अज्ञात") + " • विधा: " + (p.genre || "काव्य") + (p.views ? (" • 👁️ " + p.views) : ""),
        id: p.id
      });
    });
    (state.poets || []).forEach(function(pt) {
      items.push({
        kind: "poet",
        ts: Number(pt.createdAt || pt.joinedAt || 0),
        title: pt.name || "कवि",
        sub: "👤 प्रोफ़ाइल • " + (pt.city || "शहर दर्ज नहीं") + (pt.ownerEmail ? (" • " + pt.ownerEmail) : ""),
        id: pt.id,
        name: pt.name
      });
    });
    items.sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });
    if (q) {
      items = items.filter(function(it) {
        return (it.title + " " + it.sub).toLowerCase().indexOf(q) !== -1;
      });
    }
    if (!items.length) {
      return "<div class=\"empty-box\">कोई मिलान प्रविष्टि नहीं मिली।</div>";
    }
    return items.slice(0, 80).map(function(it) {
      var badge = it.kind === "poem" ? "📜 रचना" : "👤 प्रोफ़ाइल";
      var clickFn = it.kind === "poem"
        ? "closeModal('admin-modal'); openReader('" + escH(it.id) + "')"
        : "closeModal('admin-modal'); openPoetProfile(kcSafeDec('" + kcSafeArg(it.name || "") + "'))";
      return "<div class=\"kc-mon-log-row\" style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;\">" +
        "<div style=\"min-width:0; flex:1;\">" +
          "<div style=\"font-weight:700; color:var(--text);\"><span class=\"mini-badge\">" + badge + "</span> " + escH(it.title) + "</div>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:2px;\">" + escH(it.sub) + "</div>" +
          "<div style=\"font-size:11px; color:var(--primary); font-weight:700; margin-top:2px;\">🕒 " + escH(kcFormatFullDateTime(it.ts)) + "</div>" +
        "</div>" +
        "<button type=\"button\" class=\"sm-btn\" onclick=\"" + clickFn + "\">खोलें →</button>" +
      "</div>";
    }).join("");
  }

  function buildAdminMonitorHTML() {
    var todayKey = getTodayKey(0);
    var onlineCnt = getCurrentlyOnlineCount();
    var todayHits = Number(tele.dailyMap[todayKey] || tele.todayVisits || 0);
    var totalHits = Number(tele.totalVisits || 0);

    // 7-day bar chart data
    var days = [];
    var maxV = 1;
    for (var i = 6; i >= 0; i--) {
      var dk = getTodayKey(-i);
      var val = Number(tele.dailyMap[dk] || 0);
      if (val > maxV) maxV = val;
      days.push({ key: dk, label: i === 0 ? "आज" : getShortHindiDayLabel(dk), val: val });
    }

    var chartHtml =
      "<div class=\"kc-mon-chart-box\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:6px;\">" +
          "<strong style=\"font-size:13.5px; color:var(--primary);\">📈 पिछले 7 दिनों के विजिट्स (रीयल-टाइम)</strong>" +
          "<span style=\"font-size:11.5px; color:var(--text-muted);\">हर बार ऐप खुलने पर +1 गणना</span>" +
        "</div>" +
        "<div class=\"kc-bar-chart\">" +
          days.map(function(d) {
            var hPct = Math.max(8, Math.round((d.val / maxV) * 100));
            return "<div class=\"kc-bar-col\">" +
              "<div class=\"kc-bar-val\">" + d.val + "</div>" +
              "<div class=\"kc-bar-fill\" style=\"height:" + hPct + "%;\"></div>" +
              "<div class=\"kc-bar-lbl\">" + escH(d.label) + "</div>" +
            "</div>";
          }).join("") +
        "</div>" +
      "</div>";

    var subBody = "";
    if (tele.adminSubTab === "members") {
      // Merge socialUsers + poets so admin sees everyone
      var map = {};
      (state.socialUsers || []).forEach(function(u) {
        var k = (u.email || u.name || u.id || "").toLowerCase().trim();
        if (!k) return;
        map[k] = {
          name: u.name || u.email || "सदस्य",
          email: u.email || "",
          city: u.city || "",
          device: u.device || "📱/💻",
          activeTab: u.activeTab || "poems",
          isOffline: !!u.isOffline,
          lastActiveAt: Number(u.lastActiveAt || u.updatedAt || 0)
        };
      });
      (state.poets || []).forEach(function(pt) {
        var k = (pt.ownerEmail || pt.name || pt.id || "").toLowerCase().trim();
        if (!k || map[k]) return;
        map[k] = {
          name: pt.name || "कवि",
          email: pt.ownerEmail || "",
          city: pt.city || "",
          device: "—",
          activeTab: "—",
          isOffline: true,
          lastActiveAt: Number(pt.createdAt || 0)
        };
      });
      var members = Object.keys(map).map(function(k) { return map[k]; });
      members.sort(function(a, b) { return (b.lastActiveAt || 0) - (a.lastActiveAt || 0); });

      subBody =
        "<div style=\"font-size:12px; color:var(--text-muted); margin-bottom:8px;\">कुल पंजीकृत/सक्रिय सदस्य: <strong>" + members.length + "</strong> (ताज़ा सक्रिय सबसे ऊपर)</div>" +
        members.map(function(m) {
          var ls = kcFormatLastSeen(m.lastActiveAt, m.isOffline);
          return "<div class=\"kc-mon-log-row\" style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;\">" +
            "<div style=\"min-width:0; flex:1;\">" +
              "<div style=\"font-weight:700; color:var(--text);\">" + escH(m.name) + " <span class=\"kc-lastseen-pill " + ls.cls + "\">" + escH(ls.text) + "</span></div>" +
              "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:3px;\">" +
                (m.email ? ("📧 " + escH(m.email) + " • ") : "") +
                (m.city ? ("📍 " + escH(m.city) + " • ") : "") +
                escH(m.device) +
                (m.lastActiveAt ? (" • अंतिम समय: " + escH(kcFormatFullDateTime(m.lastActiveAt))) : "") +
              "</div>" +
            "</div>" +
          "</div>";
        }).join("");
    } else if (tele.adminSubTab === "timeline") {
      subBody =
        "<div class=\"field\" style=\"margin-bottom:10px;\">" +
          "<input type=\"text\" value=\"" + escH(tele.timelineSearch) + "\" placeholder=\"कवि या रचना का नाम खोजें (कब बनी / कब पड़ी)...\" oninput=\"kcSetMonitorTimelineSearch(this.value)\" />" +
        "</div>" +
        "<div id=\"kc-mon-timeline-list\">" + buildTimelineListHTML() + "</div>";
    } else {
      var flts = [
        { id: "all", lbl: "सभी" },
        { id: "visit", lbl: "🚪 विज़िट" },
        { id: "poem", lbl: "📜 रचनाएँ" },
        { id: "profile", lbl: "👤 प्रोफ़ाइल" },
        { id: "comment", lbl: "💬 टिप्पणियाँ" },
        { id: "call", lbl: "📞 कॉल" }
      ];
      var filteredLogs = (tele.logs || []).filter(function(lg) {
        return tele.logFilter === "all" || lg.type === tele.logFilter;
      });
      subBody =
        "<div class=\"kc-mon-subtabs\" style=\"margin-bottom:8px;\">" +
          flts.map(function(f) {
            return "<button type=\"button\" class=\"sm-btn\" style=\"" + (tele.logFilter === f.id ? "background:var(--primary); color:#FCE29A; border-color:var(--gold);" : "") + "\" onclick=\"kcSetMonitorLogFilter('" + f.id + "')\">" + f.lbl + "</button>";
          }).join("") +
        "</div>" +
        (filteredLogs.length
          ? filteredLogs.slice(0, 70).map(function(lg) {
              return "<div class=\"kc-mon-log-row\">" +
                "<div style=\"display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap;\">" +
                  "<strong style=\"color:var(--primary);\">" + escH(lg.title || "गतिविधि") + "</strong>" +
                  "<span style=\"font-size:11px; color:var(--text-muted);\">" + escH(kcFormatFullDateTime(lg.createdAt)) + "</span>" +
                "</div>" +
                "<div style=\"font-size:12px; color:var(--text); margin-top:2px;\">" + escH(lg.detail || "") + "</div>" +
                (function() {
                  var modKey = (lg.actorEmail || lg.guestId || "").trim();
                  var modBlk = modKey ? (kcGetModerationBlockedKeys().indexOf(modKey) !== -1) : false;
                  var idTag = lg.actorEmail
                    ? (" (" + escH(lg.actorEmail) + ")")
                    : (lg.guestId ? (" • ID: " + escH(lg.guestId)) : " • बिना लॉगिन अतिथि");
                  var blkBtn = modKey
                    ? (" <button type=\"button\" class=\"sm-btn " + (modBlk ? "" : "del") + "\" style=\"padding:2px 7px; font-size:10.5px; margin-left:4px;\" onclick=\"kcAdminToggleBlockActor('" + kcSafeArg(modKey) + "', '" + kcSafeArg(lg.actorName || modKey) + "')\">" + (modBlk ? "✅ अनब्लॉक" : "🚫 ब्लॉक") + "</button>")
                    : "";
                  return "<div style=\"font-size:11px; color:var(--text-muted); margin-top:3px; display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;\"><span>👤 " + escH(lg.actorName || "अतिथि पाठक") + idTag + " • " + escH(lg.device || "") + "</span>" + blkBtn + "</div>";
                })() +
              "</div>";
            }).join("")
          : "<div class=\"empty-box\">अभी इस श्रेणी में कोई गतिविधि लॉग दर्ज नहीं है।</div>");
    }

    return "<div class=\"form-box\" style=\"padding:12px;\">" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;\"><h4 class=\"section-title\" style=\"margin:0;\">📊 लाइव निगरानी एवं एनालिटिक्स केंद्र</h4><button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"kcRefreshLiveTelemetryFromCloud(true)\">🔄 अभी ताज़ा करें</button></div>" +
      "<div class=\"kc-mon-kpi-grid\">" +
        "<div class=\"kc-mon-kpi\"><div class=\"kc-mon-kpi-num\">" + totalHits.toLocaleString("hi-IN") + "</div><div class=\"kc-mon-kpi-lbl\">🪔 कुल विजिट्स</div></div>" +
        "<div class=\"kc-mon-kpi\"><div class=\"kc-mon-kpi-num\">" + todayHits.toLocaleString("hi-IN") + "</div><div class=\"kc-mon-kpi-lbl\">📅 आज के विजिट्स</div></div>" +
        "<div class=\"kc-mon-kpi\"><div class=\"kc-mon-kpi-num\" style=\"color:#16A34A;\">" + onlineCnt + "</div><div class=\"kc-mon-kpi-lbl\">🟢 अभी ऑनलाइन</div></div>" +
        "<div class=\"kc-mon-kpi\"><div class=\"kc-mon-kpi-num\">" + (state.poems || []).length + " / " + (state.poets || []).length + "</div><div class=\"kc-mon-kpi-lbl\">📜 रचना / ✒️ कवि</div></div>" +
      "</div>" +
      chartHtml +
      "<div class=\"kc-mon-subtabs\">" +
        "<button type=\"button\" class=\"kc-mon-subbtn " + (tele.adminSubTab === "members" ? "active" : "") + "\" onclick=\"kcSetMonitorSubTab('members')\">👥 सदस्य सक्रियता (Last Seen)</button>" +
        "<button type=\"button\" class=\"kc-mon-subbtn " + (tele.adminSubTab === "timeline" ? "active" : "") + "\" onclick=\"kcSetMonitorSubTab('timeline')\">🕒 रचना व प्रोफ़ाइल टाइमलाइन</button>" +
        "<button type=\"button\" class=\"kc-mon-subbtn " + (tele.adminSubTab === "logs" ? "active" : "") + "\" onclick=\"kcSetMonitorSubTab('logs')\">⚡ लाइव गतिविधि लॉग (" + (tele.logs || []).length + ")</button>" +
      "</div>" +
      subBody +
    "</div>";
  }

  function refreshAdminMonitorIfOpen() {
    var am = document.getElementById("admin-modal");
    if (am && am.classList.contains("open") && window.state && state.adminUnlocked && state.adminTab === "monitor") {
      renderAdminStudio();
    }
  }

  // Safely wrap renderAdminStudio to inject "📊 लाइव निगरानी" tab
  var _origRenderAdminStudio = window.renderAdminStudio;
  if (typeof _origRenderAdminStudio === "function") {
    window.renderAdminStudio = function() {
      _origRenderAdminStudio.apply(this, arguments);
      if (!window.state || !state.adminUnlocked) return;
      var body = document.getElementById("admin-body");
      if (!body) return;
      var tabsBar = body.querySelector(".admin-tabs");
      if (!tabsBar) return;

      // Add Monitor tab button at the very start of admin-tabs
      if (!tabsBar.querySelector("[data-adm-tab='monitor']")) {
        var btn = document.createElement("button");
        btn.className = "admin-tab-btn" + (state.adminTab === "monitor" ? " active" : "");
        btn.setAttribute("data-adm-tab", "monitor");
        btn.textContent = "📊 लाइव निगरानी";
        btn.style.borderColor = "var(--gold)";
        btn.onclick = function() { setAdminTab("monitor"); };
        tabsBar.insertBefore(btn, tabsBar.firstChild);
      }

      if (state.adminTab === "monitor") {
        if (!window._kcMonOpenedRefreshAt || (Date.now() - window._kcMonOpenedRefreshAt) > 15000) { window._kcMonOpenedRefreshAt = Date.now(); if (typeof window.kcRefreshLiveTelemetryFromCloud === "function") window.kcRefreshLiveTelemetryFromCloud(false); }
        var navAnchor = body.querySelector(".kc-dropdown-hub-bar") || tabsBar;
        var wrapper = document.createElement("div");
        wrapper.innerHTML = buildAdminMonitorHTML();
        while (navAnchor && navAnchor.nextSibling) {
          body.removeChild(navAnchor.nextSibling);
        }
        body.appendChild(wrapper);
      }
    };
  }

  // Wrap renderAll, renderPoetsDirectory, renderKavyaKoshTab, openPoetProfile
  var _origRenderAll = window.renderAll;
  if (typeof _origRenderAll === "function") {
    window.renderAll = function() {
      _origRenderAll.apply(this, arguments);
      if (window.kcIsMediaBusy()) return;
      requestAnimationFrame(function() {
        if (window.kcIsMediaBusy()) return;
        var t = (window.state && state.activeTab) || "poems";
        if (t === "poems") { renderLiveVisitorTicker(false); ensureMotionVisuals(); }
        if (t === "poets" || t === "kosh") injectLastSeenIntoPoetCards();
      });
    };
  }

  var _origRenderPoetsDir = window.renderPoetsDirectory;
  if (typeof _origRenderPoetsDir === "function") {
    window.renderPoetsDirectory = function() {
      _origRenderPoetsDir.apply(this, arguments);
      setTimeout(injectLastSeenIntoPoetCards, 50);
    };
  }

  var _origOpenPoetProf = window.openPoetProfile;
  if (typeof _origOpenPoetProf === "function") {
    window.openPoetProfile = function() {
      _origOpenPoetProf.apply(this, arguments);
      setTimeout(injectLastSeenIntoPoetCards, 60);
    };
  }

  // Boot sequence
  setTimeout(function() {
    applyMotionPreference();
    renderLiveVisitorTicker(false);
    ensureMotionVisuals();
    initTelemetryCloudSync();
    recordAppVisitHit();
    injectLastSeenIntoPoetCards();
  }, 650);

  // Refresh relative "X minutes ago" labels every 45 seconds (paused when app is backgrounded)
  setInterval(function() {
    if (document.hidden) return;
    renderLiveVisitorTicker(false);
    refreshAdminMonitorIfOpen();
  }, 45000);
})();

(function() {
  if (window.__KC_RANKING_V1660__) return;
  window.__KC_RANKING_V1660__ = true;

  var hofState = {
    activeTab: "poets",
    cacheTs: 0,
    data: null
  };

  function escH(s) {
    return typeof esc === "function"
      ? esc(s)
      : String(s == null ? "" : s).replace(/[&<>"']/g, function(m) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m];
        });
  }

  function getDaadTotal(poem) {
    if (typeof window.kcGetPoemDaadCount === "function") return window.kcGetPoemDaadCount(poem);
    if (!poem) return 0;
    var d = poem.daad || {};
    return Number(d.wah || 0) + Number(d.naman || 0) + Number(d.adbhut || 0) +
           Number(d.dil || 0) + Number(d.deep || 0) + Number(d.tali || 0) + Number(d.phool || 0);
  }

  function computeRankings(force) {
    var now = Date.now();
    if (!force && hofState.data && (now - hofState.cacheTs) < 5000) {
      return hofState.data;
    }
    if (!window.state) return null;

    var _blkHof = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var poems = (state.poems || []).filter(function(p) { return !!p && (!_blkHof.length || _blkHof.indexOf(String(p.poet || "").trim()) === -1); });
    var poets = (state.poets || []).filter(function(pt) { return !!pt && (!_blkHof.length || _blkHof.indexOf(String(pt.name || "").trim()) === -1); });
    var comments = (state.comments || []).filter(function(c) { return !!c && (!_blkHof.length || _blkHof.indexOf(String(c.author || c.authorName || "").trim()) === -1); });
    var socialUsers = (state.socialUsers || []).filter(function(u) { return !!u && (!_blkHof.length || (_blkHof.indexOf(String(u.name || "").trim()) === -1 && _blkHof.indexOf(String(u.email || "").trim()) === -1)); });

    // 1. Top Poems (by views + daad*3 + comments*4)
    var topPoems = poems.map(function(p) {
      var views = (typeof window.kcGetEffectivePoemViews === "function") ? window.kcGetEffectivePoemViews(p) : Number(p.views || 0);
      var daad = getDaadTotal(p);
      var cmtCnt = comments.filter(function(c) { return c.poemId === p.id; }).length;
      var score = views + daad * 3 + cmtCnt * 4;
      return {
        id: p.id,
        title: p.title || "रचना",
        poet: p.poet || "अज्ञात",
        genre: p.genre || "काव्य",
        views: views,
        daad: daad,
        comments: cmtCnt,
        score: score
      };
    }).sort(function(a, b) { return b.score - a.score || b.views - a.views; });

    // 2. Top Poets (by total poem views + profile views + daad)
    var poetMap = {};
    poets.forEach(function(pt) {
      var nm = (pt.name || "").trim();
      if (!nm) return;
      poetMap[nm] = {
        id: pt.id,
        name: nm,
        city: pt.city || "",
        photo: pt.photo || "",
        email: (pt.ownerEmail || "").toLowerCase().trim(),
        profileViews: Number(pt.views || 0),
        poemCount: 0,
        poemViews: 0,
        totalDaad: 0,
        followers: typeof getFollowersForPoet === "function" ? getFollowersForPoet(pt).length : 0,
        commentsWritten: 0,
        lastActiveAt: 0
      };
    });

    poems.forEach(function(p) {
      var nm = (p.poet || "").trim();
      if (!nm) return;
      if (!poetMap[nm]) {
        poetMap[nm] = {
          id: "", name: nm, city: "", photo: "", email: (p.ownerEmail || "").toLowerCase().trim(),
          profileViews: 0, poemCount: 0, poemViews: 0, totalDaad: 0, followers: 0, commentsWritten: 0, lastActiveAt: 0
        };
      }
      poetMap[nm].poemCount += 1;
      poetMap[nm].poemViews += ((typeof window.kcGetEffectivePoemViews === "function") ? window.kcGetEffectivePoemViews(p) : Number(p.views || 0));
      poetMap[nm].totalDaad += getDaadTotal(p);
    });

    comments.forEach(function(c) {
      var nm = (c.author || "").trim();
      if (nm && poetMap[nm]) poetMap[nm].commentsWritten += 1;
    });

    socialUsers.forEach(function(u) {
      var em = (u.email || "").toLowerCase().trim();
      var nm = (u.name || "").trim();
      var ts = Number(u.lastActiveAt || u.updatedAt || 0);
      var target = null;
      if (nm && poetMap[nm]) target = poetMap[nm];
      else if (em) {
        Object.keys(poetMap).forEach(function(k) {
          if (poetMap[k].email && poetMap[k].email === em) target = poetMap[k];
        });
      }
      if (target) {
        if (ts > target.lastActiveAt) target.lastActiveAt = ts;
        if (!target.photo && u.photo) target.photo = u.photo;
      } else if (nm) {
        poetMap[nm] = {
          id: "", name: nm, city: u.city || "", photo: u.photo || "", email: em,
          profileViews: 0, poemCount: 0, poemViews: 0, totalDaad: 0, followers: 0, commentsWritten: 0, lastActiveAt: ts
        };
      }
    });

    var allPeople = Object.keys(poetMap).map(function(k) {
      var x = poetMap[k];
      x.totalReads = x.poemViews + x.profileViews;
      x.appreciationScore = x.totalDaad * 2 + x.followers * 5 + x.poemCount * 2;
      var recencyBonus = 0;
      if (x.lastActiveAt > 0) {
        var ageHrs = (now - x.lastActiveAt) / 3600000;
        if (ageHrs <= 1) recencyBonus = 40;
        else if (ageHrs <= 24) recencyBonus = 25;
        else if (ageHrs <= 168) recencyBonus = 12;
      }
      x.activityScore = recencyBonus + x.poemCount * 10 + x.commentsWritten * 6 + x.totalDaad;
      return x;
    });

    var topPoets = allPeople.slice().sort(function(a, b) { return b.totalReads - a.totalReads || b.poemCount - a.poemCount; });
    var topActive = allPeople.slice().sort(function(a, b) { return b.activityScore - a.activityScore || b.lastActiveAt - a.lastActiveAt; });
    var topAppreciated = allPeople.slice().sort(function(a, b) { return b.appreciationScore - a.appreciationScore || b.totalDaad - a.totalDaad; });

    // Assign Honor Badges to every poet & top poems
    var poetBadges = {};
    function addBadge(name, cls, label) {
      if (!name) return;
      if (!poetBadges[name]) poetBadges[name] = [];
      if (!poetBadges[name].some(function(b) { return b.label === label; })) {
        poetBadges[name].push({ cls: cls, label: label });
      }
    }

    if (topPoets[0]) addBadge(topPoets[0].name, "kc-badge-samrat", "👑 चौपाल सम्राट");
    if (topPoets[1]) addBadge(topPoets[1].name, "kc-badge-ratna", "🌟 काव्य रत्न #2");
    if (topPoets[2]) addBadge(topPoets[2].name, "kc-badge-ratna", "🌟 काव्य रत्न #3");

    topActive.slice(0, 3).forEach(function(m) {
      if (m.activityScore > 0) addBadge(m.name, "kc-badge-sakriya", "🔥 सर्वाधिक सक्रिय");
    });

    if (topAppreciated[0] && topAppreciated[0].appreciationScore > 0) {
      addBadge(topAppreciated[0].name, "kc-badge-shaan", "💎 महफ़िल की शान");
    }

    allPeople.forEach(function(m) {
      if (m.poemCount >= 3) addBadge(m.name, "kc-badge-kalam", "✒️ कलम के धनी");
    });

    var poemBadges = {};
    if (topPoems[0]) poemBadges[topPoems[0].id] = { cls: "kc-badge-kaljayi", label: "🏆 सर्वाधिक पढ़ी गई #1" };
    if (topPoems[1]) poemBadges[topPoems[1].id] = { cls: "kc-badge-ratna", label: "🌟 शीर्ष रचना #2" };
    if (topPoems[2]) poemBadges[topPoems[2].id] = { cls: "kc-badge-ratna", label: "🌟 शीर्ष रचना #3" };

    hofState.data = {
      topPoems: topPoems,
      topPoets: topPoets,
      topActive: topActive,
      topAppreciated: topAppreciated,
      poetBadges: poetBadges,
      poemBadges: poemBadges
    };
    hofState.cacheTs = now;
    return hofState.data;
  }

  window.kcGetPoetHonorBadges = function(poetName) {
    var d = computeRankings(false);
    if (!d || !poetName) return [];
    return d.poetBadges[String(poetName).trim()] || [];
  };

  window.kcSetHofTab = function(tab) {
    hofState.activeTab = tab;
    renderHallOfFameCard();
  };

  function renderRankRow(idx, name, meta, scoreText, photo, onClickJs, badgesArr, rowAttrs, scoreAttrs) {
    var medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : ("#" + (idx + 1))));
    var avHtml = photo
      ? "<img src=\"" + photo + "\" alt=\"" + escH(name) + "\" loading=\"lazy\" referrerpolicy=\"no-referrer\" />"
      : escH(typeof initials === "function" ? initials(name) : String(name || "क").slice(0, 2));
    var bHtml = (badgesArr && badgesArr.length)
      ? "<div class=\"kc-honor-strip\">" + badgesArr.slice(0, 2).map(function(b) {
          return "<span class=\"kc-honor-badge " + b.cls + "\">" + escH(b.label) + "</span>";
        }).join("") + "</div>"
      : "";

    return "<div class=\"kc-hof-row " + (idx === 0 ? "rank-1" : "") + "\"" + (rowAttrs || "") + " onclick=\"" + onClickJs + "\">" +
      "<div class=\"kc-hof-medal\">" + medal + "</div>" +
      "<div class=\"kc-hof-av\">" + avHtml + "</div>" +
      "<div class=\"kc-hof-info\">" +
        "<div class=\"kc-hof-name\">" + escH(name) + "</div>" +
        "<div class=\"kc-hof-meta\">" + escH(meta) + "</div>" +
        bHtml +
      "</div>" +
      "<div class=\"kc-hof-score\"" + (scoreAttrs || "") + ">" + escH(scoreText) + "</div>" +
    "</div>";
  }

  function renderHallOfFameCard() {
    var homeTab = document.getElementById("tab-poems");
    if (!homeTab) return;
    var slot = document.getElementById("kc-hof-folder-slot");
    var anchor = slot || homeTab.querySelector(".kc-gateway-card");
    if (!anchor) return;

    var sec = document.getElementById("kc-hall-of-fame-section");
    if (!sec) {
      sec = document.createElement("div");
      sec.id = "kc-hall-of-fame-section";
      if (slot) {
        sec.style.marginBottom = "0";
        slot.appendChild(sec);
      } else {
        anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      }
    }

    var d = computeRankings(false);
    if (!d) return;

    var tabs = [
      { id: "poets", lbl: "👑 सर्वाधिक पढ़े गए कवि" },
      { id: "poems", lbl: "📜 सर्वाधिक पढ़ी गई रचना" },
      { id: "active", lbl: "🔥 सर्वाधिक सक्रिय सदस्य" },
      { id: "appreciated", lbl: "💎 महफ़िल की शान" }
    ];

    var listHtml = "";
    if (hofState.activeTab === "poets") {
      listHtml = d.topPoets.slice(0, 5).map(function(pt, idx) {
        return renderRankRow(
          idx,
          pt.name,
          (pt.city ? pt.city + " • " : "") + pt.poemCount + " रचनाएँ • " + pt.totalDaad + " दाद",
          "👁️ " + (typeof kcFormatViewsCompact === "function" ? kcFormatViewsCompact(pt.totalReads) : pt.totalReads),
          pt.photo,
          "openPoetProfile(kcSafeDec('" + kcSafeArg(pt.name || "") + "'))",
          d.poetBadges[pt.name],
          " data-kc-imp-type=\"poet\" data-kc-imp-id=\"" + escH(pt.id || pt.name) + "\" data-kc-imp-name=\"" + escH(pt.name) + "\"",
          ""
        );
      }).join("");
    } else if (hofState.activeTab === "poems") {
      listHtml = d.topPoems.slice(0, 5).map(function(pm, idx) {
        var b = d.poemBadges[pm.id] ? [d.poemBadges[pm.id]] : [];
        var fullP = (state.poems || []).find(function(x) { return x && x.id === pm.id; }) || pm;
        var pmThumb = "";
        try {
          if (fullP.customCover || fullP.isCustomUploadedCover) pmThumb = fullP.customCover || fullP.bhavImage || "";
          else if (typeof window.kcGetRealVisualForPoem === "function") {
            var rv = window.kcGetRealVisualForPoem(fullP);
            if (rv && rv.url) pmThumb = rv.url;
          }
          if (!pmThumb && typeof window.kcGetOrCreatePoemCover === "function") pmThumb = window.kcGetOrCreatePoemCover(fullP, false);
        } catch (e) {}
        return renderRankRow(
          idx,
          pm.title,
          "✒️ " + pm.poet + " • " + pm.genre + " • 👏 " + pm.daad + " दाद",
          "👁️ " + (typeof kcFormatViewsCompact === "function" ? kcFormatViewsCompact(pm.views) : pm.views),
          pmThumb,
          "openReader('" + escH(pm.id) + "')",
          b,
          " data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + escH(pm.id) + "\"",
          " data-kc-views-pid=\"" + escH(pm.id) + "\""
        );
      }).join("");
    } else if (hofState.activeTab === "active") {
      listHtml = d.topActive.slice(0, 5).map(function(m, idx) {
        var lsTxt = typeof kcFormatLastSeen === "function" && m.lastActiveAt
          ? kcFormatLastSeen(m.lastActiveAt, false).text
          : (m.poemCount + " रचनाएँ");
        return renderRankRow(
          idx,
          m.name,
          lsTxt + " • " + m.poemCount + " रचनाएँ • " + m.commentsWritten + " टिप्पणियाँ",
          "⚡ " + m.activityScore + " अंक",
          m.photo,
          "openPoetProfile(kcSafeDec('" + kcSafeArg(m.name || "") + "'))",
          d.poetBadges[m.name]
        );
      }).join("");
    } else {
      listHtml = d.topAppreciated.slice(0, 5).map(function(m, idx) {
        return renderRankRow(
          idx,
          m.name,
          "❤️ " + m.totalDaad + " दाद • 👥 " + m.followers + " अनुयायी",
          "💎 " + m.appreciationScore,
          m.photo,
          "openPoetProfile(kcSafeDec('" + kcSafeArg(m.name || "") + "'))",
          d.poetBadges[m.name]
        );
      }).join("");
    }

    sec.innerHTML =
      "<div class=\"kc-hof-header\">" +
        "<div>" +
          "<h3 class=\"kc-hof-title\">🏆 चौपाल गौरव-स्तंभ (शीर्ष रैंकिंग)</h3>" +
          "<div class=\"kc-hof-sub\">पाठकों के स्नेह, पाठन और सक्रियता से सम्मानित काव्य चौपाल के गौरव</div>" +
        "</div>" +
      "</div>" +
      "<div class=\"kc-hof-tabs\">" +
        tabs.map(function(t) {
          return "<button type=\"button\" class=\"kc-hof-tab " + (hofState.activeTab === t.id ? "active" : "") + "\" onclick=\"kcSetHofTab('" + t.id + "')\">" + t.lbl + "</button>";
        }).join("") +
      "</div>" +
      "<div class=\"kc-hof-list\">" + (listHtml || "<div class=\"empty-box\">रैंकिंग तैयार हो रही है…</div>") + "</div>";
  }

  // Inject Royal Honor Badges into Poet Cards, Poet Profile, Poem Cards & Poem Reader
  function injectHonorBadgesEverywhere() {
    var d = computeRankings(false);
    if (!d) return;

    // 1. Poet Directory & Kavya Kosh Poet Cards
    ["poets-dir-grid", "kosh-poets-grid"].forEach(function(gid) {
      var grid = document.getElementById(gid);
      if (!grid) return;
      grid.querySelectorAll(".person-card").forEach(function(card) {
        if (card.querySelector(".kc-honor-strip")) return;
        var nameEl = card.querySelector(".person-name");
        var infoEl = card.querySelector(".person-info");
        if (!nameEl || !infoEl) return;
        var nm = (nameEl.textContent || "").trim();
        var badges = d.poetBadges[nm];
        if (!badges || !badges.length) return;
        var strip = document.createElement("div");
        strip.className = "kc-honor-strip";
        strip.innerHTML = badges.slice(0, 3).map(function(b) {
          return "<span class=\"kc-honor-badge " + b.cls + "\">" + escH(b.label) + "</span>";
        }).join("");
        infoEl.appendChild(strip);
      });
    });

    // 2. Poet Profile Detail View
    var detail = document.getElementById("poet-detail-view");
    if (detail && detail.style.display !== "none" && !detail.querySelector(".kc-honor-strip")) {
      var pNameEl = detail.querySelector(".profile-name");
      if (pNameEl) {
        var nm = (pNameEl.textContent || "").trim();
        var badges = d.poetBadges[nm];
        if (badges && badges.length) {
          var strip = document.createElement("div");
          strip.className = "kc-honor-strip";
          strip.style.marginTop = "7px";
          strip.innerHTML = badges.map(function(b) {
            return "<span class=\"kc-honor-badge " + b.cls + "\">" + escH(b.label) + "</span>";
          }).join("");
          pNameEl.parentNode.appendChild(strip);
        }
      }
    }

    // 3. Top Poems Badges on Poem Cards
    ["poems-grid", "kosh-poems-grid", "favorites-grid"].forEach(function(gid) {
      var grid = document.getElementById(gid);
      if (!grid) return;
      grid.querySelectorAll(".kc-cine-card, .poem-card").forEach(function(card) {
        if (card.querySelector(".kc-poem-rank-tag")) return;
        var titleEl = card.querySelector(".kc-cine-card-title, .poem-card-title");
        if (!titleEl) return;
        var ttl = (titleEl.textContent || "").trim();
        var hit = d.topPoems.slice(0, 3).find(function(pm) { return pm.title === ttl; });
        if (!hit || !d.poemBadges[hit.id]) return;
        var b = d.poemBadges[hit.id];
        var tag = document.createElement("div");
        tag.className = "kc-poem-rank-tag";
        tag.innerHTML = "<span class=\"kc-honor-badge " + b.cls + "\">" + escH(b.label) + "</span>";
        var frame = card.querySelector(".kc-poster-frame") || card;
        frame.appendChild(tag);
      });
    });
  }

  function injectHonorBadgeInReader(poemId) {
    var d = computeRankings(false);
    if (!d || !poemId) return;
    var bodyEl = document.getElementById("reader-body");
    if (!bodyEl) return;
    var old = document.getElementById("kc-reader-honor-strip");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var p = (state.poems || []).find(function(x) { return x.id === poemId; });
    if (!p) return;
    var list = [];
    if (d.poemBadges[poemId]) list.push(d.poemBadges[poemId]);
    var pBadges = d.poetBadges[(p.poet || "").trim()] || [];
    pBadges.slice(0, 2).forEach(function(b) { list.push(b); });
    if (!list.length) return;

    var strip = document.createElement("div");
    strip.id = "kc-reader-honor-strip";
    strip.className = "kc-honor-strip";
    strip.style.cssText = "justify-content:center; margin:0 0 10px;";
    strip.innerHTML = list.map(function(b) {
      return "<span class=\"kc-honor-badge " + b.cls + "\">" + escH(b.label) + "</span>";
    }).join("");

    var titleEl = bodyEl.querySelector(".kc-paper-title, .reader-poem-title");
    if (titleEl && titleEl.parentNode) {
      titleEl.parentNode.insertBefore(strip, titleEl.nextSibling);
    }
  }

  // Safely wrap renderAll, openReader, openPoetProfile, renderPoetsDirectory
  var _origRenderAll1660 = window.renderAll;
  if (typeof _origRenderAll1660 === "function") {
    window.renderAll = function() {
      _origRenderAll1660.apply(this, arguments);
      if (window.kcIsMediaBusy()) return;
      requestAnimationFrame(function() {
        if (window.kcIsMediaBusy()) return;
        var t = (window.state && state.activeTab) || "poems";
        if (t === "poems" || t === "poets" || t === "kosh") {
          computeRankings(false);
          if (t === "poems") renderHallOfFameCard();
          injectHonorBadgesEverywhere();
        }
      });
    };
  }

  var _origOpenReader1660 = window.openReader;
  if (typeof _origOpenReader1660 === "function") {
    window.openReader = function(poemId) {
      _origOpenReader1660.apply(this, arguments);
      setTimeout(function() { injectHonorBadgeInReader(poemId); }, 90);
    };
    window.openPoemReader = window.openReader;
  }

  var _origOpenPoet1660 = window.openPoetProfile;
  if (typeof _origOpenPoet1660 === "function") {
    window.openPoetProfile = function() {
      _origOpenPoet1660.apply(this, arguments);
      setTimeout(injectHonorBadgesEverywhere, 80);
    };
  }

  var _origRenderPoets1660 = window.renderPoetsDirectory;
  if (typeof _origRenderPoets1660 === "function") {
    window.renderPoetsDirectory = function() {
      _origRenderPoets1660.apply(this, arguments);
      setTimeout(injectHonorBadgesEverywhere, 70);
    };
  }

  window.kcRefreshHallOfFameNow = function() { computeRankings(true); renderHallOfFameCard(); injectHonorBadgesEverywhere(); };
  setTimeout(function() {
    if (typeof window.kcReconcileHistoricalViewsOnce === "function") window.kcReconcileHistoricalViewsOnce();
    computeRankings(true);
    renderHallOfFameCard();
    injectHonorBadgesEverywhere();
  }, 900);
})();

(function() {
  if (window.__KC_VIDHA_REALVIS_V1670__) return;
  window.__KC_VIDHA_REALVIS_V1670__ = true;

  var GENRE_ICONS = {
    "गीत": "🎵",
    "दोहा": "🪔",
    "ग़ज़ल": "🌹",
    "मुक्तक": "✨",
    "कविता": "✒️",
    "छंद": "⚖️",
    "नवगीत": "🌿",
    "गद्यकाव्य": "🖋️",
    "बाल साहित्य": "🦋",
    "कहानी": "📖",
    "लघुकथा": "📝",
    "लेख / निबंध": "📜",
    "संस्मरण": "🕰️",
    "यात्रा वृत्तांत": "🧭",
    "जीवनी": "👤",
    "समीक्षा": "🔍",
    "व्यंग्य": "🎭",
    "एकांकी / नाटक": "🎬"
  };

  // Curated Photorealistic Human & Real-World Literary Visual Themes (Verified Unsplash High-Res CDN)
  // Curated 100% Verified, Dignified, Atmospheric Literary & Indian-Heritage Photography (v25.11)
  var REAL_VISUAL_THEMES = [
    {
      id: "patriotism_himalaya",
      label: "राष्ट्रभक्ति एवं हिमालय शौर्य",
      rx: /हिमालय|भारत|तिरंगा|शहीद|सैनिक|सरहद|वतन|देशभक्ति|हिंदुस्तान|स्वाधीनता|क्रांति|शौर्य|रण|वीर/,
      photos: [
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=720&h=960&q=84"
      ]
    },
    {
      id: "virah_rain_window",
      label: "विरह, स्मृति एवं वर्षा",
      rx: /विरह|बिछड़|आँसू|अश्क|तन्हा|अकेला|इंतज़ार|प्रतीक्षा|याद|स्मृति|बारिश|बरसात|सावन|भीग|दरवाज़|खिड़की|दर्द|पीड़ा|जुदाई/,
      photos: [
        "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=720&h=960&q=84"
      ]
    },
    {
      id: "rural_village_kisan",
      label: "ग्रामीण जीवन एवं माटी की सौंध",
      rx: /गाँव|किसान|खेत|खलिहान|माटी|मिट्टी|पगडंडी|चौपाल|बैल|हल|फसल|अलाव|आँगन|चूल्हा|खपरैल/,
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=720&h=960&q=84"
      ]
    },
    {
      id: "literary_mehfil_pen",
      label: "काव्य-साधना, गीत एवं लेखनी",
      rx: /गीत|ग़ज़ल|कविता|छंद|दोहा|कलम|लेखनी|कागज़|स्याही|किताब|पुस्तक|अक्षर|शब्द|काव्य|मनमीत|सुर|संगीत/,
      photos: [
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?auto=format&fit=crop&w=720&h=960&q=84",
        "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=720&h=960&q=84"
      ]
    },

    {
      id: "devotion_ghat",
      label: "दीप, ज्योति एवं भक्ति",
      rx: /दीया|दिया|दिये|दिए|दीप|दीपक|उजाल|रोशनी|चिराग|बाती|ज्योति|राम|कृष्ण|शिव|ईश्वर|प्रभु|भगवान|मंदिर|आरती|भक्ति|पूजा|घाट|गंगा|तीर्थ|शंख|हनुमान|राधा|मीरा/,
      photos: [
        "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "city_delhi_society",
      label: "नगर, समाज एवं यथार्थ",
      rx: /दिल्ली|शहर|महानगर|संसद|सड़क|बस्ती|गरीब|साजिश|राजनीति|सत्ता|भीड़|बाज़ार|सन्नाटा|शोर|मधुशाला|महफ़िल|ज़माना|दुनिया|महल|व्यंग्य/,
      photos: [
        "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "autumn_nature",
      label: "प्रकृति, ऋतु एवं प्रभात",
      rx: /शरद|वसंत|ऋतु|प्रकृति|फूल|बाग|उपवन|पवन|हवा|कोयल|नदी|झरना|सवेरा|भोर|सूर्य|सूरज|किरण|हिमालय|पर्वत|पहाड़|सुबह|मौसम|चाँदनी/,
      photos: [
        "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "mother_love",
      label: "मातृत्व एवं ममता",
      rx: /माँ|माता|ममता|जननी|आँचल|लोरी|गोद|मैया|अम्मा/,
      photos: [
        "https://images.unsplash.com/photo-1531983412531-1f49a365ffed?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "romantic_couple",
      label: "प्रणय एवं मिलन",
      rx: /प्रेम|प्रिय|प्रणय|प्यार|इश्क़|इश्क|मोहब्बत|साजन|सजना|प्रियतम|दिल|हृदय|मिलन|चूड़ी|बिंदिया|सिंदूर|चाहत|प्राण/,
      photos: [
        "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "virah_solitude",
      label: "संवेदना एवं प्रतीक्षा",
      rx: /विरह|जुदाई|तन्हा|अकेला|आँसू|दर्द|वेदना|पीड़ा|इंतज़ार|प्रतीक्षा|याद|सूना|खामोशी|मौन|बिछड़|टूट|अधूरा/,
      photos: [
        "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "patriot_india",
      label: "राष्ट्रभक्ति एवं शौर्य",
      rx: /देश|भारत|तिरंगा|वतन|शहीद|सैनिक|सीमा|सरहद|शौर्य|वीर|आज़ादी|स्वाधीन|हिंदुस्तान|मातृभूमि|रण|जवान/,
      photos: [
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "farmer_village",
      label: "गाँव, किसान एवं माटी",
      rx: /किसान|खेत|फसल|गाँव|गँवई|माटी|मिट्टी|हल|खलिहान|चूल्हा|चौपाल|पगडंडी|बैल|धूल|आँगन/,
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "woman_dignity",
      label: "नारी शक्ति एवं गरिमा",
      rx: /नारी|स्त्री|बेटी|औरत|बहन|दुर्गा|शक्ति|स्वाभिमान|लड़की|वधू|सखी/,
      photos: [
        "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "monsoon_rain",
      label: "वर्षा एवं सावन",
      rx: /बारिश|बरसात|सावन|मेघ|बादल|बूँद|बूंद|भीग|रिमझिम|झड़ी|छतरी|मोर/,
      photos: [
        "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1501999635878-71cb5379c2d8?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "childhood_joy",
      label: "बालपन एवं मुस्कान",
      rx: /बचपन|बाल|बच्चा|बच्चे|खिलौना|तितली|पतंग|स्कूल|पाठशाला|कागज़ की नाव|चंदा मामा|मुस्कान/,
      photos: [
        "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "poet_writing",
      label: "काव्य-साधना एवं लेखनी",
      rx: /कलम|लेखनी|कागज़|स्याही|शब्द|कवि|कविता|ग़ज़ल|शेर|पुस्तक|किताब|पन्ने|डायरी|छंद|गीत|दोहा/,
      photos: [
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "traveler_journey",
      label: "जीवन-पथ एवं संघर्ष",
      rx: /पथ|राह|रास्ता|मंज़िल|सफ़र|मुसाफ़िर|संघर्ष|विश्वास|हिम्मत|उड़ान|शिखर|लक्ष्य|समय|जीवन/,
      photos: [
        "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    },
    {
      id: "moonlight_night",
      label: "रात्रि, चाँद एवं साँझ",
      rx: /चाँद|चांद|रात|रात्रि|तारे|सितारे|साँझ|शाम|प्रहर|अँधेरा|तिमिर|सपना|स्वप्न/,
      photos: [
        "https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=600&h=800&q=82",
        "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&h=800&q=82"
      ]
    }
  ];

  // 8 Bespoke Editorial Cinema Grades + Focal Crops so EVERY poem cover feels distinct, rich & unique!
  var CINEMA_GRADES = [
    { filter: "contrast(1.08) saturate(1.18) brightness(0.95)", pos: "center 22%", scrim: "linear-gradient(180deg, rgba(48,10,18,0.42) 0%, rgba(16,6,10,0.06) 40%, rgba(34,8,14,0.68) 74%, rgba(16,4,8,0.93) 100%)" },
    { filter: "contrast(1.10) saturate(1.12) sepia(0.14) brightness(0.94)", pos: "42% 28%", scrim: "linear-gradient(180deg, rgba(64,28,8,0.44) 0%, rgba(20,10,4,0.06) 40%, rgba(46,18,6,0.68) 74%, rgba(18,7,4,0.94) 100%)" },
    { filter: "contrast(1.06) saturate(1.15) hue-rotate(-8deg) brightness(0.96)", pos: "58% 20%", scrim: "linear-gradient(180deg, rgba(22,16,48,0.46) 0%, rgba(12,10,24,0.08) 40%, rgba(18,12,40,0.70) 74%, rgba(10,6,22,0.94) 100%)" },
    { filter: "contrast(1.12) saturate(1.22) brightness(0.93)", pos: "50% 35%", scrim: "linear-gradient(180deg, rgba(16,42,32,0.44) 0%, rgba(8,20,16,0.06) 40%, rgba(10,32,24,0.68) 74%, rgba(6,16,12,0.94) 100%)" },
    { filter: "contrast(1.09) saturate(1.16) sepia(0.18) hue-rotate(6deg)", pos: "35% 18%", scrim: "linear-gradient(180deg, rgba(72,14,22,0.46) 0%, rgba(20,6,10,0.08) 40%, rgba(56,12,18,0.72) 74%, rgba(20,4,8,0.94) 100%)" },
    { filter: "contrast(1.11) saturate(1.08) brightness(0.92)", pos: "65% 26%", scrim: "linear-gradient(180deg, rgba(24,20,38,0.46) 0%, rgba(10,8,16,0.08) 40%, rgba(20,14,32,0.70) 74%, rgba(10,6,16,0.94) 100%)" },
    { filter: "contrast(1.07) saturate(1.20) sepia(0.08) brightness(0.96)", pos: "50% 15%", scrim: "linear-gradient(180deg, rgba(58,22,10,0.42) 0%, rgba(18,8,6,0.06) 40%, rgba(42,14,10,0.68) 74%, rgba(16,6,6,0.94) 100%)" },
    { filter: "contrast(1.10) saturate(1.14) hue-rotate(8deg) brightness(0.94)", pos: "46% 30%", scrim: "linear-gradient(180deg, rgba(38,12,32,0.46) 0%, rgba(14,6,14,0.06) 40%, rgba(30,8,26,0.70) 74%, rgba(12,4,12,0.94) 100%)" }
  ];

  function hashStr(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function escH(s) {
    return typeof esc === "function"
      ? esc(s)
      : String(s == null ? "" : s).replace(/[&<>"']/g, function(m) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m];
        });
  }

  function matchRealVisualForPoem(poem) {
    if (!poem) return null;
    if (poem.customCover || poem.isCustomUploadedCover) return null;

    var title = String(poem.title || "");
    var content = String(poem.content || "");
    var mood = String(poem.mood || "");
    var best = null;
    var bestScore = 0;

    REAL_VISUAL_THEMES.forEach(function(th) {
      var sc = 0;
      var tm = title.match(new RegExp(th.rx.source, "g"));
      var cm = content.match(new RegExp(th.rx.source, "g"));
      if (tm) sc += tm.length * 16;
      if (cm) sc += Math.min(cm.length * 3, 18);
      if (sc > bestScore) {
        bestScore = sc;
        best = th;
      }
    });

    if (!best) {
      var fallbackByMood = {
        "प्रेम व श्रृंगार": "romantic_couple",
        "करुणा व संवेदना": "virah_solitude",
        "देशभक्ति व शौर्य": "patriot_india",
        "प्रकृति व ऋतु": "autumn_nature",
        "प्रेरणा व दर्शन": "traveler_journey",
        "भक्ति व आध्यात्म": "devotion_ghat",
        "हास्य व व्यंग्य": "city_delhi_society",
        "बाल साहित्य": "childhood_joy"
      };
      var fId = fallbackByMood[mood] || "poet_writing";
      best = REAL_VISUAL_THEMES.find(function(x) { return x.id === fId; }) || REAL_VISUAL_THEMES[11];
    }

    var h = hashStr((poem.id || "") + "|" + title + "|" + (poem.poet || ""));
    var url = best.photos[h % best.photos.length];
    var grade = CINEMA_GRADES[(h >>> 3) % CINEMA_GRADES.length];
    return {
      url: url,
      label: best.label,
      themeId: best.id,
      filter: grade.filter,
      pos: grade.pos,
      scrim: grade.scrim
    };
  }
  window.kcMatchRealVisualForPoem = matchRealVisualForPoem;

  // Enhance every poster frame across Home Carousel, Genre Shelves, Kavya Kosh & Favorites with Unique Photorealistic Visual Layer
  function enhancePosterFramesWithRealVisuals() {
    if (!window.state || !Array.isArray(state.poems)) return;
    var byId = {};
    var byTitle = {};
    state.poems.forEach(function(p) {
      if (!p) return;
      if (p.id) byId[String(p.id)] = p;
      if (p.title) byTitle[String(p.title).trim()] = p;
    });

    var containers = document.querySelectorAll(".kc-cine-card, .kc-cine-slide");
    containers.forEach(function(card) {
      var frame = card.querySelector(".kc-poster-frame");
      if (!frame || frame.getAttribute("data-realvis") === "1") return;
      var impId = card.getAttribute("data-kc-imp-id") || "";
      var titleEl = card.querySelector(".kc-cine-card-title, .kc-cine-meta-title");
      var ttl = titleEl ? (titleEl.textContent || "").trim() : "";
      var poem = (impId && byId[impId]) || (ttl && byTitle[ttl]) || null;
      if (!poem) return;

      var vis = matchRealVisualForPoem(poem);
      frame.setAttribute("data-realvis", "1");
      if (!vis || !vis.url) return;

      var img = document.createElement("img");
      img.className = "kc-real-photo-layer";
      img.src = vis.url;
      img.alt = poem.title || ttl;
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      if (vis.filter) img.style.filter = vis.filter;
      if (vis.pos) img.style.objectPosition = vis.pos;
      img.onload = function() { this.style.opacity = "1"; };
      img.onerror = function() {
        this.style.display = "none";
        var sc = frame.querySelector(".kc-real-scrim");
        var ov = frame.querySelector(".kc-real-title-overlay");
        if (sc) sc.style.display = "none";
        if (ov) ov.style.display = "none";
      };

      var scrim = document.createElement("div");
      scrim.className = "kc-real-scrim";
      if (vis.scrim) scrim.style.background = vis.scrim;

      var overlay = document.createElement("div");
      overlay.className = "kc-real-title-overlay";
      overlay.innerHTML =
        "<div class=\"kc-real-title-txt\">" + escH(poem.title || ttl) + "</div>" +
        "<span class=\"kc-real-scene-chip\">" + escH(vis.label) + "</span>";

      frame.appendChild(img);
      frame.appendChild(scrim);
      frame.appendChild(overlay);
    });
  }

  // Strict Directional Left/Right Rail Helper (NEVER bounces or snaps back to Poem #1!)
  window.kcScrollVidhaRail = function(railId, dir) {
    var el = document.getElementById(railId);
    if (!el) return;
    var d = dir < 0 ? -1 : 1;
    var maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 2) return;

    var firstCard = el.querySelector(".kc-cine-card, .kc-cine-slide, .poem-card");
    var cardStep = firstCard ? (firstCard.offsetWidth + 12) : 200;
    var step = Math.max(cardStep, Math.floor(el.clientWidth * 0.72));

    var now = Date.now();
    var baseLeft = (el._kcTargetLeftTs && (now - el._kcTargetLeftTs < 650) && typeof el._kcTargetLeft === "number")
      ? el._kcTargetLeft
      : el.scrollLeft;

    var nextLeft = Math.max(0, Math.min(maxScroll, Math.round(baseLeft + (d * step))));
    el._kcTargetLeft = nextLeft;
    el._kcTargetLeftTs = now;
    if (window._kcRailScrollPositions) window._kcRailScrollPositions[railId] = nextLeft;

    try {
      el.scrollTo({ left: nextLeft, behavior: "smooth" });
    } catch (e) {
      el.scrollLeft = nextLeft;
    }
  };

  window.kcOpenGenreInKosh = function(genreName) {
    if (typeof openKavyaKoshTab === "function") {
      openKavyaKoshTab("poems");
      setTimeout(function() {
        var sel = document.getElementById("kosh-genre-select");
        if (sel) {
          sel.value = genreName;
          if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab();
        }
      }, 60);
    } else if (typeof selectGenre === "function") {
      selectGenre(genreName);
    }
  };

  // Transform Home Page #poems-grid into Grand Genre-Wise Left-to-Right Horizontal Shelves!
  function buildGenreWiseHorizontalShelves() {
    var grid = document.getElementById("poems-grid");
    if (!grid || !window.state) return;

    var bar = document.getElementById("active-filter-bar");
    var barText = document.getElementById("active-filter-text");
    var sourcePool = (typeof getChaupalSahityaPoems === "function" && (!state.poemSearch && state.selectedGenre === "सभी" && state.selectedMoodFilter === "सभी" && state.selectedPoetFilter === "सभी"))
      ? getChaupalSahityaPoems()
      : (state.poems || []);
    if (!sourcePool || !sourcePool.length) sourcePool = state.poems || [];
    var _blk10 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    if (_blk10.length) sourcePool = sourcePool.filter(function(p) { return !(p && p.poet && _blk10.indexOf(String(p.poet).trim()) !== -1); });

    var filtered = sourcePool.filter(function(p) {
      if (state.selectedGenre !== "सभी" && p.genre !== state.selectedGenre) return false;
      if (state.selectedMoodFilter !== "सभी" && (p.mood || (typeof detectPoemMood === "function" ? detectPoemMood(p.content) : "")) !== state.selectedMoodFilter) return false;
      if (state.selectedPoetFilter !== "सभी" && p.poet !== state.selectedPoetFilter) return false;
      if (state.poemSearch && (p.title + " " + p.poet + " " + p.genre + " " + (p.mood || "") + " " + p.content).toLowerCase().indexOf(state.poemSearch) === -1) return false;
      return true;
    });

    var hasFilter = state.selectedGenre !== "सभी" || state.selectedMoodFilter !== "सभी" || state.selectedPoetFilter !== "सभी" || !!state.poemSearch;
    if (bar) bar.classList.toggle("show", hasFilter);
    if (hasFilter && barText) {
      var parts = [];
      if (state.selectedGenre !== "सभी") parts.push("विधा: <strong>" + escH(state.selectedGenre) + "</strong>");
      if (state.selectedMoodFilter !== "सभी") parts.push("भाव: <strong>" + escH(state.selectedMoodFilter) + "</strong>");
      if (state.selectedPoetFilter !== "सभी") parts.push("कवि: <strong>" + escH(state.selectedPoetFilter) + "</strong>");
      if (state.poemSearch) parts.push("खोज: <strong>“" + escH(state.poemSearch) + "”</strong>");
      barText.innerHTML = parts.join(" • ");
    }

    var lbl = document.getElementById("poems-count-label");
    if (lbl) lbl.textContent = filtered.length + " रचनाएँ • विधावार पंक्तियाँ";

    if (!filtered.length) {
      grid.innerHTML = "<div class=\"empty-box\">कोई रचना उपलब्ध नहीं है।</div>";
      return;
    }

    // Group filtered poems by genre in preferred literary order
    var groups = {};
    var order = [];
    var pref = (state.settings && Array.isArray(state.settings.genres)) ? state.settings.genres : [];
    pref.forEach(function(g) {
      if (!groups[g]) { groups[g] = []; order.push(g); }
    });
    filtered.forEach(function(p) {
      var g = (p.genre || "काव्य").trim() || "काव्य";
      if (!groups[g]) { groups[g] = []; order.push(g); }
      groups[g].push(p);
    });

    var shelvesHtml = "";
    order.forEach(function(g, idx) {
      var list = groups[g];
      if (!list || !list.length) return;
      var ic = GENRE_ICONS[g] || "📜";
      var railId = "kc-vidha-rail-" + idx;
      var cardsHtml = list.map(function(p) {
        return typeof poemCardHTML === "function" ? poemCardHTML(p) : "";
      }).join("");

      shelvesHtml +=
        "<div class=\"kc-vidha-shelf\">" +
          "<div class=\"kc-vidha-shelf-hdr\">" +
            "<div class=\"kc-vidha-shelf-title-wrap\">" +
              "<span class=\"kc-vidha-shelf-ic\">" + ic + "</span>" +
              "<h3 class=\"kc-vidha-shelf-title\">" + escH(g) + "</h3>" +
              "<span class=\"kc-vidha-shelf-cnt\">" + list.length + " रचनाएँ</span>" +
            "</div>" +
            "<div class=\"kc-vidha-shelf-ctrl\">" +
              "<button type=\"button\" class=\"kc-rail-arrow\" title=\"बाएँ सरकाएँ\" onclick=\"kcScrollVidhaRail('" + railId + "', -1)\">◀</button>" +
              "<button type=\"button\" class=\"kc-rail-arrow\" title=\"दाएँ सरकाएँ\" onclick=\"kcScrollVidhaRail('" + railId + "', 1)\">▶</button>" +
              "<button type=\"button\" class=\"kc-vidha-all-btn\" onclick=\"kcOpenGenreInKosh(kcSafeDec('" + kcSafeArg(g || "") + "'))\">सभी देखें →</button>" +
            "</div>" +
          "</div>" +
          "<div id=\"" + railId + "\" class=\"kc-vidha-rail\">" + cardsHtml + "</div>" +
        "</div>";
    });

    if (window.kcSetHtmlIfChanged(grid, shelvesHtml)) {
      requestAnimationFrame(enhancePosterFramesWithRealVisuals);
    }
  }

  // Export real visual matcher globally so Poem Reader ALWAYS displays the EXACT same photo shown on cards!
  window.kcGetRealVisualForPoem = matchRealVisualForPoem;
  window.kcEnhancePosterFramesWithRealVisuals = enhancePosterFramesWithRealVisuals;

  // Override renderPoemsGrid cleanly
  window.renderPoemsGrid = buildGenreWiseHorizontalShelves;

  // Tab-scoped, zero-churn real-visual enhancement
  var _origRenderAll1670 = window.renderAll;
  if (typeof _origRenderAll1670 === "function") {
    window.renderAll = function() {
      _origRenderAll1670.apply(this, arguments);
      if (window.kcIsMediaBusy()) return;
      var t = (window.state && state.activeTab) || "poems";
      if (t === "poems" || t === "kosh" || t === "favorites" || t === "sahitya") {
        requestAnimationFrame(function() {
          if (window.kcIsMediaBusy()) return;
          enhancePosterFramesWithRealVisuals();
        });
      }
    };
  }

  ["renderKavyaKoshTab", "renderAntakshariPane", "renderManchHub", "renderMyCorner", "openPoetProfile", "renderPoetDetail"].forEach(function(fnNm) {
    var orig = window[fnNm];
    if (typeof orig === "function") {
      window[fnNm] = function() {
        var r = orig.apply(this, arguments);
        setTimeout(enhancePosterFramesWithRealVisuals, 55);
        return r;
      };
    }
  });

  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)
})();
