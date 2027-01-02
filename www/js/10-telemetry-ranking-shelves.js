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

  var escH = window.kcEsc;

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

  function getCurrentActorInfo() {
    var em = (window.state && state.currentUser && state.currentUser.email || "").toLowerCase().trim();
    var nm = "";
    if (em && window.state) {
      var pt = (state.poets || []).find(function(x) { return (x.ownerEmail || "").toLowerCase().trim() === em; });
      if (pt && pt.name) nm = pt.name;
      else if (state.currentUser.displayName) nm = state.currentUser.displayName;
      else nm = em.split("@")[0];
    }
    return { name: nm || "अतिथि पाठक", email: em };
  }

  // Exact Hindi Relative Last-Seen Formatter
  function kcFormatLastSeen(ts, isOfflineFlag) {
    var num = Number(ts || 0);
    if (!num || num < 1000000000000) {
      return { text: "सक्रियता उपलब्ध नहीं", cls: "away", online: false };
    }
    var diffSec = Math.max(0, Math.floor((Date.now() - num) / 1000));
    if (!isOfflineFlag && diffSec <= 300) {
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
      if (!u.isOffline && (now - ts) <= 300000) cnt++;
    });
    (window._kcLiveSabhaPresenceMembers || []).forEach(function(sp) {
      var k2 = (sp.email || sp.name || "").toLowerCase().trim();
      if (!k2 || seen[k2]) return;
      seen[k2] = true;
      cnt++;
    });
    return Math.max(1, cnt);
  }

  // Real-time Activity Logger
  var _lastLogDedup = {};
  function kcLogActivity(type, title, detail) {
    var actor = getCurrentActorInfo();
    var key = type + "|" + title + "|" + actor.email;
    var now = Date.now();
    if (_lastLogDedup[key] && (now - _lastLogDedup[key]) < 4000) return;
    _lastLogDedup[key] = now;

    var id = "act_" + now + "_" + Math.floor(Math.random() * 9999);
    var rec = {
      id: id,
      type: type || "info",
      title: String(title || ""),
      detail: String(detail || ""),
      actorName: actor.name,
      actorEmail: actor.email,
      device: getDeviceLabel(),
      tab: (window.state && state.activeTab) || "poems",
      createdAt: now
    };
    tele.logs.unshift(rec);
    if (tele.logs.length > 150) tele.logs = tele.logs.slice(0, 150);
    saveTeleCache();

    // [v191 QUOTA & PRIVACY SAFE ACTIVITY LOG]: Write Firestore ONLY for key publishing/admin events & NEVER leak raw actorEmail publicly!
    var isHighValueAct = (type === "poem" || type === "poem_delete" || type === "admin" || type === "broadcast");
    if (isHighValueAct && window.db && window.ROOT_COL) {
      var cloudRec = {
        id: id,
        type: rec.type,
        title: rec.title,
        detail: rec.detail,
        actorName: rec.actorName,
        device: rec.device,
        tab: rec.tab,
        createdAt: now
      };
      db.collection(ROOT_COL).doc("activity_logs").collection("items").doc(id).set(cloudRec).catch(function() {});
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
    // [v122 ZERO-QUOTA-BURN]: Throttle visit writes to once per 30 min per device + zero per-visit activity_logs bloat!
    if (lastHitTs && (now - lastHitTs) < 1800000) {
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
    if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) {
      if (showDoneToast && typeof showToast === "function") showToast("🔒 यह अधिकार केवल सत्यापित एडमिन को है");
      return;
    }
    if (!window.db || !window.ROOT_COL) return;
    var rootRef = db.collection(ROOT_COL);
    var dayKeys = [];
    for (var di = 0; di < 14; di++) dayKeys.push(getTodayKey(-di));
    var dayPromises = dayKeys.map(function(dk) {
      return rootRef.doc("analytics_daily").collection("days").doc(dk).get().then(function(ds) {
        return ds.exists ? Object.assign({ id: dk }, ds.data() || {}) : null;
      }).catch(function() { return null; });
    });
    var freshSocialP = rootRef.doc("social_users").collection("items").orderBy("lastActiveAt", "desc").limit(60).get()
      .catch(function() { return rootRef.doc("social_users").collection("items").limit(60).get(); })
      .then(function(snap) {
        var list = [];
        if (snap) snap.forEach(function(d) { list.push(Object.assign({ id: d.id }, d.data() || {})); });
        if (list.length && window.state) {
          var byId = {};
          (state.socialUsers || []).forEach(function(u) { if (u && u.id) byId[u.id] = u; });
          list.forEach(function(u) { if (u && u.id) byId[u.id] = Object.assign({}, byId[u.id] || {}, u); });
          state.socialUsers = Object.keys(byId).map(function(k) { return byId[k]; });
        }
        return list.length;
      }).catch(function() { return 0; });

    var liveSabhaP = rootRef.doc("swarsabha_rooms").collection("items").where("active", "==", true).get().then(function(snap) {
      var pJobs = [];
      snap.forEach(function(rd) {
        var rData = rd.data() || {};
        if (rData.active !== true || rData.endedAt || rData.status === "ended") return;
        pJobs.push(rd.ref.collection("participants").limit(60).get().then(function(ps) {
          var arr = [];
          var nowT = Date.now();
          ps.forEach(function(pd) {
            var d = pd.data() || {};
            var left = Number(d.leftAt || 0) > 0 && Number(d.leftAt || 0) >= Number(d.joinedAt || 0);
            if (!left && (!d.lastSeen || (nowT - Number(d.lastSeen)) < 900000)) {
              arr.push({
                name: d.name || "सदस्य",
                email: String(d.email || "").toLowerCase().trim(),
                lastSeen: Number(d.lastSeen || nowT),
                roomTitle: rData.title || "स्वर-सभा"
              });
            }
          });
          return arr;
        }).catch(function() { return []; }));
      });
      return Promise.all(pJobs).then(function(nested) {
        var flat = [];
        nested.forEach(function(a) { flat = flat.concat(a); });
        window._kcLiveSabhaPresenceMembers = flat;
        return flat.length;
      });
    }).catch(function() { return 0; });

    Promise.all([
      rootRef.doc("analytics_stats").get().then(function(s) { return s.exists ? (s.data() || {}) : null; }).catch(function() { return null; }),
      freshSocialP,
      liveSabhaP
    ].concat(dayPromises)).then(function(resArr) {
      var statsDoc = resArr[0];
      var dailyRows = resArr.slice(3).filter(Boolean);
      try {
        var wBaseQ = (window.state && state.settings && /^https:\/\//i.test(state.settings.pushWebhookUrl || ""))
          ? String(state.settings.pushWebhookUrl).trim().replace(/\/+$/, "")
          : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
        fetch(wBaseQ + "/sfu/quota", { method: "GET" }).then(function(rQ) { return rQ.ok ? rQ.json() : null; }).then(function(jQ) {
          if (jQ && jQ.ok) { window._kcSfuQuotaStats = jQ; refreshAdminMonitorIfOpen(); }
        }).catch(function() {});
      } catch (eSq) {}
      window.kcApplyEdgeTelemetryData(statsDoc, dailyRows);
      var _isAdmTel = (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) || !!(window.state && state.adminUnlocked);
      if (_isAdmTel && typeof window.kcLoadAdminTelemetryLogsNow === "function") window.kcLoadAdminTelemetryLogsNow(true);
      refreshAdminMonitorIfOpen();
      if (showDoneToast && typeof showToast === "function") showToast("🔄 लाइव विजिट्स, ऑनलाइन सदस्य व स्वर-सभा उपस्थिति ताज़ा हुई ✓");
    }).catch(function() {});
  };

  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible") {
      try {
        var lastH = Number(localStorage.getItem("kc_last_visit_hit_ts") || 0);
        if (lastH && (Date.now() - lastH) > 1800000) {
          tele.visitRecordedThisLoad = false;
          recordAppVisitHit();
        }
      } catch (eVr) {}
    }
  });

  function initTelemetryCloudSync() {
    // [v127 ZERO-BOOT-READ SHIELD]: Eliminated automatic 186-read Firestore telemetry scan on every app boot!
    // Visitors & daily stats arrive at 0 Firestore reads via Cloudflare Edge /catalog/core; live Firestore refresh runs on-demand in Admin Monitor.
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
    if (totEl && todEl && onlEl) {
      if (totEl.textContent !== totalStr) totEl.textContent = totalStr;
      if (todEl.textContent !== todayStr) todEl.textContent = todayStr;
      if (onlEl.textContent !== String(onlineCnt)) onlEl.textContent = String(onlineCnt);
      return;
    }

    el.innerHTML =
      "<div class=\"kc-vt-group\" style=\"width:100%; justify-content:space-between; flex-wrap:nowrap; gap:6px;\">" +
        "<span style=\"display:inline-flex; align-items:center; gap:5px; font-weight:800; color:#FEF08A;\">" +
          "<span class=\"kc-vt-dot\"></span>" +
          "<span>🪔 विजिट्स: <strong id=\"kc-vt-total-num\">" + totalStr + "</strong></span>" +
        "</span>" +
        "<span style=\"opacity:0.92; font-weight:700;\">आज: <strong id=\"kc-vt-today-num\">" + todayStr + "</strong></span>" +
        "<span style=\"color:#86EFAC; font-weight:800;\">🟢 सक्रिय: <strong id=\"kc-vt-online-num\">" + onlineCnt + "</strong></span>" +
      "</div>";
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
      showToast(tele.motionEnabled ? "भव्य मोशन विजुअल्स चालू ✨" : "मोशन विजुअल्स बंद किए गए");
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
        // [v191 ID-FIRST POET MATCHING]: Prefer data-kc-poet-id / data-kc-poet-name attributes over mutable .person-name text!
        var ptAttrId = String(card.getAttribute("data-kc-poet-id") || "").trim();
        var ptAttrNm = String(card.getAttribute("data-kc-poet-name") || "").trim();
        var nameEl = card.querySelector(".person-name");
        var nm = ptAttrNm || (nameEl ? (nameEl.textContent || "").trim() : "");
        if (!nm && !ptAttrId) return;
        var pt = (state.poets || []).find(function(x) {
          return x && ((ptAttrId && x.id === ptAttrId) || (nm && (x.name || "").trim() === nm));
        });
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
          var metaHost = detailView.querySelector(".kc-prof-meta-badges") || pNameEl.parentNode;
          var span = document.createElement("span");
          span.innerHTML = "<span class=\"kc-lastseen-pill " + ls2.cls + "\" style=\"background:rgba(0,0,0,0.34); color:#FFE8A8; border-color:rgba(247,220,139,0.55);\">" + escH(ls2.text) + "</span>";
          metaHost.appendChild(span);
        }
      }
    }
  }

  // Expose device label helper so 01-core sendMemberPresenceHeartbeat includes device in 1 single write (ZERO duplicate write / ZERO KV purge bomb!)
  window.kcGetTelemetryDeviceLabel = getDeviceLabel;

  // Hook cloudSaveDoc to automatically log real poem/profile/comment/call actions
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("cloudSaveDoc:before", "10_telemetry_createdat_log", function(ctx) {
      if (!ctx) return;
      var section = ctx.section, id = ctx.id, data = ctx.data;
      if (data && typeof data === "object") {
        // [v203 SAFE CREATEDAT WRAPPER]: Never stamp createdAt on partial updates or existing records!
        if ((section === "poems" || section === "poets" || section === "comments") && !data.createdAt) {
          var _secArr10 = (window.state && Array.isArray(state[section])) ? state[section] : [];
          var _exists10 = !!(id && _secArr10.some(function(x) { return x && x.id === id; }));
          var _isFullNew10 = Boolean(data.title || data.name || data.text);
          if (!_exists10 && _isFullNew10) data.createdAt = Date.now();
        }
        if (section === "poems") {
          kcLogActivity("poem", "रचना सहेजी/प्रकाशित: " + (data.title || "रचना"), "कवि: " + (data.poet || "") + " • विधा: " + (data.genre || ""));
        } else if (section === "poets") {
          kcLogActivity("profile", "प्रोफ़ाइल सहेजी/अपडेट: " + (data.name || "सदस्य"), "शहर: " + (data.city || "—"));
        }
      }
    }, 20);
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
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch((it.title || "") + " " + (it.sub || ""), q) : ((it.title + " " + it.sub).toLowerCase().indexOf(q) !== -1);
      });
    }
    if (!items.length) {
      return "<div class=\"empty-box\">कोई मिलान प्रविष्टि नहीं मिली।</div>";
    }
    return items.slice(0, 80).map(function(it) {
      var badge = it.kind === "poem" ? "📜 रचना" : "👤 प्रोफ़ाइल";
      var clickFn = it.kind === "poem"
        ? "closeModal('admin-modal'); openReader(kcSafeDec('" + kcSafeArg(it.id) + "'))"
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
      if (i === 0) val = Math.max(val, Number(tele.todayVisits || 0));
      if (val > maxV) maxV = val;
      days.push({ key: dk, label: i === 0 ? "आज" : getShortHindiDayLabel(dk), val: val });
    }

    var chartHtml =
      "<div class=\"kc-mon-chart-box\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:6px;\">" +
          "<strong style=\"font-size:13.5px; color:var(--primary);\">📈 पिछले 7 दिनों के विजिट्स (रीयल-टाइम)</strong>" +
          "<span style=\"font-size:11px; color:var(--text-muted);\">हर बार ऐप खुलने पर +1</span>" +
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
      (window._kcLiveSabhaPresenceMembers || []).forEach(function(sp) {
        var k = (sp.email || sp.name || "").toLowerCase().trim();
        if (!k) return;
        var prev = map[k];
        map[k] = Object.assign({}, prev || {}, {
          name: (prev && prev.name) || sp.name || "सदस्य",
          email: sp.email || (prev && prev.email) || "",
          city: (prev && prev.city) || "",
          device: "🪔 स्वर-सभा में लाइव",
          activeTab: "swarsabha",
          isOffline: false,
          lastActiveAt: Math.max(Number((prev && prev.lastActiveAt) || 0), Number(sp.lastSeen || Date.now()), Date.now() - 15000)
        });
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
          var mEm = String(m.email || "").toLowerCase().trim();
          var inPoetsDir = !!(mEm && (state.poets || []).some(function(pt) { return pt && String(pt.ownerEmail || "").toLowerCase().trim() === mEm; }));
          var promBtn = (mEm && !inPoetsDir && typeof window.kcSafeArg === "function")
            ? ("<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); font-size:11px; padding:4px 9px; white-space:nowrap;\" onclick=\"kcPromoteSocialUserToPoet(kcSafeDec('" + window.kcSafeArg(mEm) + "'), kcSafeDec('" + window.kcSafeArg(m.name || "") + "'), kcSafeDec('" + window.kcSafeArg(m.city || "") + "'))\">➕ कवि सूची में जोड़ें</button>")
            : "";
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
            promBtn +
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
                "<div style=\"font-size:11px; color:var(--text-muted); margin-top:2px;\">👤 " + escH(lg.actorName || "अतिथि") + (lg.actorEmail ? (" (" + escH(lg.actorEmail) + ")") : "") + " • " + escH(lg.device || "") + "</div>" +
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
      (function() {
        var sq = window._kcSfuQuotaStats;
        if (!sq) return "";
        var pct = Math.min(100, Number(sq.pct || 0));
        var col = sq.sfuQuotaGuarded ? "#DC2626" : (pct >= 80 ? "#D97706" : "#15803D");
        return "<div style=\"padding:9px 11px; border-radius:12px; background:var(--bg); border:1.5px solid " + col + "; margin-bottom:10px;\">" +
          "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; font-size:12px; font-weight:800; color:var(--primary);\">" +
            "<span>⚡ Cloudflare SFU मुफ़्त सुरक्षा मीटर (ऑटो-स्टॉप 900 GB)</span>" +
            "<span style=\"color:" + col + ";\">" + Number(sq.usedGb || 0).toFixed(2) + " / " + (sq.limitGb || 900) + " GB (" + pct + "%)</span>" +
          "</div>" +
          "<div style=\"height:6px; border-radius:99px; background:rgba(123,22,32,0.12); overflow:hidden; margin-top:6px;\"><div style=\"height:100%; width:" + Math.max(2, pct) + "%; background:" + col + ";\"></div></div>" +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-top:4px;\">" + (sq.sfuQuotaGuarded ? "🛡️ 900 GB सुरक्षा सीमा पर ऑटो-स्टॉप सक्रिय — कोई शुल्क नहीं कटेगा (₹0 P2P चालू)" : "✅ 1,000 GB मुफ़्त सीमा से 100 GB पहले ही 900 GB पर ऑटो-स्टॉप लॉक है — ₹0 बिलिंग सुरक्षित।") + "</div>" +
        "</div>";
      })() +
      (function() {
        var h = window.__KC_SYSTEM_HEALTH__ || { firestoreOk: true, workerOk: true };
        var fsBadge = h.firestoreOk ? "🟢 Firestore: स्वस्थ (₹0 Spark सुरक्षित)" : (h.firestoreQuotaHit ? "🔴 Firestore: दैनिक सीमा पूर्ण (1:30 PM IST पर रीसेट)" : ("🟡 Firestore त्रुटि: " + escH(h.firestoreErr || "जाँचें")));
        var colH = h.firestoreOk ? "#15803D" : "#DC2626";
        return "<div style=\"padding:8px 11px; border-radius:11px; background:var(--bg); border:1px solid " + colH + "; margin-bottom:10px; font-size:11.5px; font-weight:700; color:" + colH + ";\">" +
          "🛡️ सिस्टम स्वास्थ्य (v" + escH(window.KC_APP_VERSION || "1.0.2") + "): " + fsBadge + " • Cloudflare Edge: " + (h.workerOk ? "🟢 सक्रिय" : "🟡 पुनः प्रयास") +
        "</div>";
      })() +
      chartHtml +
      "<div class=\"kc-mon-subtabs\">" +
        "<button type=\"button\" class=\"kc-mon-subbtn " + (tele.adminSubTab === "members" ? "active" : "") + "\" onclick=\"kcSetMonitorSubTab('members')\">👥 सदस्य सक्रियता (Last Seen)</button>" +
        "<button type=\"button\" class=\"kc-mon-subbtn " + (tele.adminSubTab === "timeline" ? "active" : "") + "\" onclick=\"kcSetMonitorSubTab('timeline')\">🕒 रचना व प्रोफ़ाइल टाइमलाइन</button>" +
        "<button type=\"button\" class=\"kc-mon-subbtn " + (tele.adminSubTab === "logs" ? "active" : "") + "\" onclick=\"kcSetMonitorSubTab('logs')\">⚡ लाइव गतिविधि लॉग (" + (tele.logs || []).length + ")</button>" +
      "</div>" +
      subBody +
    "</div>";
  }

  window.kcPromoteSocialUserToPoet = function(email, name, city) {
    if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) {
      if (typeof showToast === "function") showToast("🔒 यह अधिकार केवल सत्यापित एडमिन को है");
      return;
    }
    var em = String(email || "").toLowerCase().trim();
    if (!em || !window.state) return;
    if ((state.poets || []).some(function(pt) { return pt && String(pt.ownerEmail || "").toLowerCase().trim() === em; })) {
      if (typeof showToast === "function") showToast("यह रचनाकार पहले से कवि सूची में हैं ✓");
      return;
    }
    var nm = String(name || em.split("@")[0]).trim();
    var newPt = {
      id: "poet_" + Date.now(),
      ownerEmail: em,
      name: nm,
      profileType: "poet",
      city: String(city || "भारत").trim(),
      occupation: "कवि",
      photo: "",
      bio: "",
      views: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    state.poets.push(newPt);
    state.poets.sort(function(a, b) { return String(a.name || "").localeCompare(String(b.name || ""), "hi"); });
    if (typeof cloudSaveDoc === "function") {
      cloudSaveDoc("poets", newPt.id, newPt).then(function(ok) {
        if (typeof showToast === "function") showToast(ok ? ("✅ " + nm + " को कवि सूची में जोड़ दिया गया ✨") : "⚠️ सिंक कतार में रखा गया");
        if (typeof renderAll === "function") renderAll();
        refreshAdminMonitorIfOpen();
      });
    }
  };

  function refreshAdminMonitorIfOpen() {
    var am = document.getElementById("admin-modal");
    if (am && am.classList.contains("open") && window.state && state.adminUnlocked && state.adminTab === "monitor") {
      renderAdminStudio();
    }
  }

  // Safely wrap renderAdminStudio to inject "📊 लाइव निगरानी" tab
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAdminStudio:after", "10_admin_live_monitor", function() {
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
    }, 10);
  }

  // [v171 KC_LIFECYCLE] Visitor ticker & last-seen badges (zero monkey-patching!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAll:after", "telemetry_ticker_lastseen", function() {
      if (window.kcIsMediaBusy()) return;
      requestAnimationFrame(function() {
        if (window.kcIsMediaBusy()) return;
        var t = (window.state && state.activeTab) || "poems";
        if (t === "poems") { renderLiveVisitorTicker(false); ensureMotionVisuals(); }
        if (t === "poets" || t === "kosh") injectLastSeenIntoPoetCards();
      });
    }, 50);
    window.KC_LIFECYCLE.register("renderPoetsDirectory:after", "telemetry_poets_lastseen", function() {
      setTimeout(injectLastSeenIntoPoetCards, 50);
    }, 30);
    window.KC_LIFECYCLE.register("openPoetProfile:after", "telemetry_profile_lastseen", function() {
      setTimeout(injectLastSeenIntoPoetCards, 60);
    }, 10);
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
    if (document.hidden || (window.kcIsMediaBusy && window.kcIsMediaBusy())) return;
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

  var escH = window.kcEsc;

  function getDaadTotal(poem) {
    if (typeof window.kcGetPoemDaadCount === "function") return window.kcGetPoemDaadCount(poem);
    if (!poem) return 0;
    var d = poem.daad || {};
    return Number(d.wah || 0) + Number(d.naman || 0) + Number(d.adbhut || 0) +
           Number(d.dil || 0) + Number(d.deep || 0) + Number(d.tali || 0) + Number(d.phool || 0);
  }

  window.kcInvalidateRankingCache = function() {
    hofState.cacheTs = 0;
    hofState.data = null;
  };

  function computeRankings(force) {
    var now = Date.now();
    if (!force && hofState.data && (now - hofState.cacheTs) < 5000) {
      return hofState.data;
    }
    if (!window.state) return null;

    var _blkHof = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var poems = (state.poems || []).filter(function(p) { return !!p && (!_blkHof.length || _blkHof.indexOf(String(p.poet || "").trim()) === -1); });
    var _rawPoetsHof = (typeof getAllPoetObjects === "function") ? getAllPoetObjects() : (state.poets || []);
    var poets = _rawPoetsHof.filter(function(pt) { return !!pt && (!_blkHof.length || _blkHof.indexOf(String(pt.name || "").trim()) === -1); });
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

    // 2. [v261 UNIFIED EXACT POET RANKINGS]: Preserves photos & linked admin portraits, prevents duplicate overwrite & cross-author bleed!
    var normHof = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
    var poetMap = {};
    var poetKeyByNorm = {};
    var poetKeyByEmail = {};
    poets.forEach(function(pt) {
      var nm = (pt.name || "").trim();
      if (!nm) return;
      var nk = normHof(nm);
      var emPt = String(pt.ownerEmail || pt.email || "").toLowerCase().trim();
      var _lAdmH = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
      var _bestPtPh = (typeof window.kcResolveBestMemberPhoto === "function")
        ? (window.kcResolveBestMemberPhoto(pt, _lAdmH, emPt) || "")
        : ((pt.photo && !(typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(pt.photo)) && !(typeof window.kcIsAppLogoOrEmpty === "function" && window.kcIsAppLogoOrEmpty(pt.photo))) ? pt.photo : "");
      var mapKey = (emPt && poetKeyByEmail[emPt]) ? poetKeyByEmail[emPt] : ((nk && poetKeyByNorm[nk] && (!emPt || !poetMap[poetKeyByNorm[nk]].email || poetMap[poetKeyByNorm[nk]].email === emPt)) ? poetKeyByNorm[nk] : (pt.id || nm));
      if (poetMap[mapKey]) {
        if (!poetMap[mapKey].photo && _bestPtPh) poetMap[mapKey].photo = _bestPtPh;
        if (!poetMap[mapKey].city && pt.city) poetMap[mapKey].city = pt.city;
        poetMap[mapKey].profileViews = Math.max(poetMap[mapKey].profileViews, Number(pt.views || 0));
      } else {
        poetMap[mapKey] = {
          id: pt.id,
          name: nm,
          isReader: (typeof window.kcIsReaderProfile === "function") && window.kcIsReaderProfile(pt),
          city: pt.city || "",
          photo: _bestPtPh,
          email: emPt,
          linkedEmails: Array.isArray(pt.linkedEmails) ? pt.linkedEmails.map(function(x) { return String(x || "").toLowerCase().trim(); }).filter(Boolean) : [],
          profileViews: Number(pt.views || 0),
          poemCount: 0,
          poemViews: 0,
          totalDaad: 0,
          followers: typeof getFollowersForPoet === "function" ? getFollowersForPoet(pt).length : 0,
          commentsWritten: 0,
          lastActiveAt: 0
        };
      }
      if (nk && !poetKeyByNorm[nk]) poetKeyByNorm[nk] = mapKey;
      if (emPt) poetKeyByEmail[emPt] = mapKey;
      if (Array.isArray(pt.linkedEmails)) pt.linkedEmails.forEach(function(le) { var cle = String(le || "").toLowerCase().trim(); if (cle) poetKeyByEmail[cle] = mapKey; });
    });

    poems.forEach(function(p) {
      var nm = (p.poet || "").trim();
      if (!nm) return;
      var nk = normHof(nm);
      var pe = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
      var targetK = (pe && poetKeyByEmail[pe]) ? poetKeyByEmail[pe] : (nk && poetKeyByNorm[nk] ? poetKeyByNorm[nk] : "");
      if (targetK && pe && poetMap[targetK].email && poetMap[targetK].email !== pe && (poetMap[targetK].linkedEmails || []).indexOf(pe) === -1) {
        targetK = "";
      }
      if (!targetK) {
        targetK = pe || nm;
        if (!poetMap[targetK]) {
          poetMap[targetK] = {
            id: "", name: nm, city: "", photo: "", email: pe, linkedEmails: [],
            profileViews: 0, poemCount: 0, poemViews: 0, totalDaad: 0, followers: 0, commentsWritten: 0, lastActiveAt: 0
          };
          if (nk && !poetKeyByNorm[nk]) poetKeyByNorm[nk] = targetK;
          if (pe) poetKeyByEmail[pe] = targetK;
        }
      }
      poetMap[targetK].poemCount += 1;
      poetMap[targetK].poemViews += ((typeof window.kcGetEffectivePoemViews === "function") ? window.kcGetEffectivePoemViews(p) : Number(p.views || 0));
      poetMap[targetK].totalDaad += getDaadTotal(p);
    });

    comments.forEach(function(c) {
      var nm = (c.author || "").trim();
      var nk = normHof(nm);
      var tk = (nk && poetKeyByNorm[nk]) ? poetKeyByNorm[nk] : "";
      if (tk && poetMap[tk]) poetMap[tk].commentsWritten += 1;
    });

    socialUsers.forEach(function(u) {
      var em = (u.email || "").toLowerCase().trim();
      var nm = (u.name || "").trim();
      var nk = normHof(nm);
      var ts = Number(u.lastActiveAt || u.updatedAt || 0);
      var targetK = (em && poetKeyByEmail[em]) ? poetKeyByEmail[em] : ((nk && poetKeyByNorm[nk] && (!em || !poetMap[poetKeyByNorm[nk]].email || poetMap[poetKeyByNorm[nk]].email === em)) ? poetKeyByNorm[nk] : "");
      var target = targetK ? poetMap[targetK] : null;
      var _cleanUPh = (typeof window.kcResolveBestMemberPhoto === "function")
        ? (window.kcResolveBestMemberPhoto(null, null, em) || ((u.photo && !(typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(u.photo)) && !(typeof window.kcIsAppLogoOrEmpty === "function" && window.kcIsAppLogoOrEmpty(u.photo))) ? u.photo : ""))
        : ((u.photo && !(typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(u.photo)) && !(typeof window.kcIsAppLogoOrEmpty === "function" && window.kcIsAppLogoOrEmpty(u.photo))) ? u.photo : "");
      if (target) {
        if (ts > target.lastActiveAt) target.lastActiveAt = ts;
        if (!target.photo && _cleanUPh) target.photo = _cleanUPh;
      } else if (nm) {
        var suKey = em || nm;
        if (!poetMap[suKey]) {
          poetMap[suKey] = {
            id: "", name: nm, city: u.city || "", photo: _cleanUPh, email: em, linkedEmails: [],
            profileViews: 0, poemCount: 0, poemViews: 0, totalDaad: 0, followers: 0, commentsWritten: 0, lastActiveAt: ts
          };
        }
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

    var creatorPeople = allPeople.filter(function(x) { return x.poemCount > 0 && !x.isReader; });
    var topPoets = (creatorPeople.length ? creatorPeople : allPeople).slice().sort(function(a, b) { return b.totalReads - a.totalReads || b.poemCount - a.poemCount; });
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
        // [v191 HOF 30KB THUMB PRIORITY]: Never pull 1.5MB full-HD aiBhavImage for a 40x40px Hall-of-Fame avatar!
        var pmThumb = "";
        try {
          if (typeof window.kcGetCardCoverUrlForPoem === "function") {
            pmThumb = window.kcGetCardCoverUrlForPoem(fullP) || "";
          }
          if (!pmThumb && fullP.thumbCover) pmThumb = fullP.thumbCover;
          if (!pmThumb && (fullP.customCover || fullP.isCustomUploadedCover)) pmThumb = fullP.customCover || fullP.bhavImage || "";
          if (!pmThumb && typeof window.kcGetOrCreatePoemCover === "function") pmThumb = window.kcGetOrCreatePoemCover(fullP, false);
        } catch (e) {}
        return renderRankRow(
          idx,
          pm.title,
          "✒️ " + pm.poet + " • " + pm.genre + " • 👏 " + pm.daad + " दाद",
          "👁️ " + (typeof kcFormatViewsCompact === "function" ? kcFormatViewsCompact(pm.views) : pm.views),
          pmThumb,
          "openReader(kcSafeDec('" + kcSafeArg(pm.id) + "'))",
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

    try {
      var topPoem = d.topPoems && d.topPoems[0];
      var topPoet = d.topPoets && d.topPoets[0];
      if (homeTab && (topPoem || topPoet)) {
        var flashWrap = document.getElementById("kc-home-trending-flash");
        if (!flashWrap) {
          flashWrap = document.createElement("div");
          flashWrap.id = "kc-home-trending-flash";
          flashWrap.style.cssText = "margin:10px 0 14px;";
          var spEl = document.getElementById("spotlight-wrap") || homeTab.firstChild;
          if (spEl && spEl.parentNode) spEl.parentNode.insertBefore(flashWrap, spEl.nextSibling);
          else homeTab.insertBefore(flashWrap, homeTab.firstChild);
        }
        var topPoetPhLive = (topPoet && topPoet.photo) || ((topPoet && typeof window.kcResolveBestMemberPhoto === "function") ? window.kcResolveBestMemberPhoto({ id: topPoet.id, name: topPoet.name, ownerEmail: topPoet.email }, null, topPoet.email) : "");
        var pPhoto = topPoetPhLive
          ? ("<img src=\"" + escH(topPoetPhLive) + "\" alt=\"\" style=\"width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #FDE047;flex-shrink:0;\" />")
          : ("<span style=\"width:42px;height:42px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FEF08A;font-weight:900;font-size:15px;border:2px solid #FDE047;flex-shrink:0;\">" + escH(topPoet ? String(topPoet.name || "क").slice(0, 1) : "क") + "</span>");
        var flashHtml =
          "<div style=\"border-radius:18px; padding:12px 13px; background:linear-gradient(135deg,#4A0B12 0%,#7B1620 55%,#3B0A10 100%); border:1.5px solid #F3D47E; box-shadow:0 10px 26px rgba(90,17,24,0.22); color:#FFF9EC;\">" +
            "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:9px;\">" +
              "<span style=\"font-size:12px; font-weight:900; color:#FDE047; letter-spacing:0.3px;\">🔥 चौपाल शिखर • सर्वाधिक पठित कृति व चर्चित कवि</span>" +
              "<span style=\"font-size:10px; padding:2px 8px; border-radius:999px; background:rgba(253,224,71,0.18); border:1px solid rgba(253,224,71,0.55); color:#FEF08A; font-weight:800;\">लाइव रैंकिंग</span>" +
            "</div>" +
            "<div style=\"display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:9px;\">" +
              (topPoem
                ? ("<div onclick=\"openReader(kcSafeDec('" + kcSafeArg(topPoem.id || "") + "'))\" style=\"cursor:pointer; padding:9px 10px; border-radius:13px; background:rgba(255,255,255,0.09); border:1px solid rgba(247,220,139,0.4);\">" +
                    "<div style=\"font-size:10.5px; font-weight:800; color:#FDE047; margin-bottom:3px;\">🏆 सर्वाधिक पठित कृति</div>" +
                    "<div style=\"font-size:13.5px; font-weight:900; color:#FFFDF7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + escH(topPoem.title) + "</div>" +
                    "<div style=\"font-size:11px; color:rgba(255,249,236,0.85); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">✒️ " + escH(topPoem.poet) + "</div>" +
                    "<div style=\"font-size:11px; color:#86EFAC; font-weight:800; margin-top:4px;\">👁️ " + (typeof kcFormatViewsCompact === "function" ? kcFormatViewsCompact(topPoem.views) : topPoem.views) + " पाठन • 👏 " + (topPoem.daad || 0) + "</div>" +
                  "</div>")
                : "") +
              (topPoet
                ? ("<div onclick=\"openPoetProfile(kcSafeDec('" + kcSafeArg(topPoet.name || "") + "'))\" style=\"cursor:pointer; padding:9px 10px; border-radius:13px; background:rgba(255,255,255,0.09); border:1px solid rgba(247,220,139,0.4); display:flex; align-items:center; gap:9px;\">" +
                    pPhoto +
                    "<div style=\"min-width:0; flex:1;\">" +
                      "<div style=\"font-size:10.5px; font-weight:800; color:#FDE047; margin-bottom:2px;\">👑 सर्वाधिक पढ़े गए कवि</div>" +
                      "<div style=\"font-size:13.5px; font-weight:900; color:#FFFDF7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + escH(topPoet.name) + "</div>" +
                      "<div style=\"font-size:11px; color:#86EFAC; font-weight:800; margin-top:3px;\">👁️ " + (typeof kcFormatViewsCompact === "function" ? kcFormatViewsCompact(topPoet.totalReads) : topPoet.totalReads) + " • 📜 " + topPoet.poemCount + " रचनाएँ</div>" +
                    "</div>" +
                  "</div>")
                : "") +
            "</div>" +
          "</div>";
        if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(flashWrap, flashHtml);
        else flashWrap.innerHTML = flashHtml;
      }
    } catch (eFl) {}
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
        var infoEl = card.querySelector(".person-info");
        if (!infoEl) return;
        var pAttrId = String(card.getAttribute("data-kc-poet-id") || "").trim();
        var pAttrNm = String(card.getAttribute("data-kc-poet-name") || "").trim();
        var nameEl = card.querySelector(".person-name");
        var resolvedPt = pAttrId ? (state.poets || []).find(function(x) { return x && x.id === pAttrId; }) : null;
        var nm = (resolvedPt && resolvedPt.name) ? String(resolvedPt.name).trim() : (pAttrNm || (nameEl ? (nameEl.textContent || "").trim() : ""));
        if (!nm) return;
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
          var metaHost2 = detail.querySelector(".kc-prof-meta-badges") || pNameEl.parentNode;
          var strip = document.createElement("span");
          strip.className = "kc-honor-strip";
          strip.style.cssText = "display:inline-flex; gap:5px; flex-wrap:wrap; margin-top:0;";
          strip.innerHTML = badges.map(function(b) {
            return "<span class=\"kc-honor-badge " + b.cls + "\">" + escH(b.label) + "</span>";
          }).join("");
          metaHost2.appendChild(strip);
        }
      }
    }

    // 3. Top Poems Badges on Poem Cards
    ["poems-grid", "kosh-poems-grid", "favorites-grid"].forEach(function(gid) {
      var grid = document.getElementById(gid);
      if (!grid) return;
      // [v191 ID-BASED TOP POEM BADGES]: Match strictly by data-kc-imp-id so orthography variants or duplicate titles never mis-badge!
      var top3Poems = d.topPoems.slice(0, 3);
      grid.querySelectorAll(".kc-cine-card, .poem-card").forEach(function(card) {
        if (card.querySelector(".kc-poem-rank-tag")) return;
        var cardPid = String(card.getAttribute("data-kc-imp-id") || "").trim();
        var hit = null;
        if (cardPid) {
          hit = top3Poems.find(function(pm) { return pm && pm.id === cardPid; }) || null;
        } else {
          var titleEl = card.querySelector(".kc-cine-card-title, .poem-card-title");
          var ttl = titleEl ? (titleEl.textContent || "").trim() : "";
          if (ttl) hit = top3Poems.find(function(pm) { return pm && pm.title === ttl; }) || null;
        }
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

  // [v171 KC_LIFECYCLE] Rankings & Honor Badges (zero monkey-patching!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAll:after", "rankings_and_badges", function() {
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
    }, 60);
    window.KC_LIFECYCLE.register("openReader:after", "reader_honor_badge", function(ctx) {
      var pid = ctx && ctx.poemId;
      if (pid) setTimeout(function() { injectHonorBadgeInReader(pid); }, 90);
    }, 80);
    window.KC_LIFECYCLE.register("openPoetProfile:after", "profile_honor_badges", function() {
      setTimeout(injectHonorBadgesEverywhere, 80);
    }, 20);
    window.KC_LIFECYCLE.register("renderPoetsDirectory:after", "poets_dir_honor_badges", function() {
      setTimeout(injectHonorBadgesEverywhere, 70);
    }, 40);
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
  var REAL_VISUAL_THEMES = [];
  var CINEMA_GRADES = [
    { filter: "contrast(1.06) saturate(1.12) brightness(0.96)", pos: "center 25%", scrim: "linear-gradient(180deg, rgba(24,8,12,0.34) 0%, rgba(16,6,10,0.06) 40%, rgba(24,8,12,0.72) 74%, rgba(12,4,8,0.94) 100%)" }
  ];

  // Probe Worker once to see if Cloudflare Workers AI (/bhav-art) is bound
  // [v191 24H WORKER AI PROBE CACHE]: Avoid redundant `/?t=...` network fetch on every cold boot!
  var KC_AI_PROBE_LS_KEY = "kc_worker_ai_probe_v1";
  function kcProbeWorkerAiOnce() {
    if (window.__kcWorkerAiProbeDone) return;
    window.__kcWorkerAiProbeDone = true;
    try {
      var cachedRaw = localStorage.getItem(KC_AI_PROBE_LS_KEY);
      if (cachedRaw) {
        var cObj = JSON.parse(cachedRaw);
        if (cObj && (Date.now() - Number(cObj.ts || 0)) < 86400000) {
          window.__kcWorkerAiBhavEnabled = !!cObj.aiBhavArt;
          if (window.__kcWorkerAiBhavEnabled) setTimeout(enhancePosterFramesWithRealVisuals, 60);
          return;
        }
      }
    } catch (ePrC) {}
    var wBase = (typeof window.kcGetWorkerBaseForBhavArt === "function")
      ? window.kcGetWorkerBaseForBhavArt()
      : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    fetch(wBase + "/?t=" + Date.now(), { cache: "no-store" })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(info) {
        var enabled = !!(info && info.aiBhavArt);
        window.__kcWorkerAiBhavEnabled = enabled;
        try { localStorage.setItem(KC_AI_PROBE_LS_KEY, JSON.stringify({ aiBhavArt: enabled, ts: Date.now() })); } catch (ePrS) {}
        if (enabled) setTimeout(enhancePosterFramesWithRealVisuals, 60);
      }).catch(function() {
        window.__kcWorkerAiProbeDone = false;
      });
  }
  setTimeout(function(){ if (!window.isLaunchingForCall) kcProbeWorkerAiOnce(); }, 150);

  function hashStr(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  var escH = window.kcEsc;

  // STRICT NARRATIVE-ONLY VISUAL RESOLVER:
  // NEVER slaps random/fixed Unsplash stock photos (green van / Taj Mahal / beach mom) onto poems!
  // Returns ONLY genuine poem-specific Custom or AI-Generated Narrative Artwork for THAT poem's lines.
  function matchRealVisualForPoem(poem) {
    if (!poem) return null;
    var url = (typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(poem) : "";
    if (!url) return null;
    var dna = (typeof window.kcExtractPoemVisualDNA === "function") ? window.kcExtractPoemVisualDNA(poem) : null;
    var lbl = (dna && dna.scene && dna.scene.label) || poem.mood || poem.genre || "काव्य भाव-चित्र";
    var grade = CINEMA_GRADES[0];
    return {
      url: url,
      label: lbl,
      themeId: (dna && dna.scene && dna.scene.id) || "ai_narrative",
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

    // SARASWAT ZERO-EMPTY-CIRCLE ULTRA-HD VISUAL QUEUE (max 2 concurrent, IntersectionObserver for visible cards -> 0ms saved loads!)
    window._kcAiQueue = window._kcAiQueue || [];
    window._kcAiActive = window._kcAiActive || 0;
    window._kcAiEnqueued = window._kcAiEnqueued || {};
    window._kcSilentAiGenCount = window._kcSilentAiGenCount || 0;
    function kcPumpAiQueue() {
      if (!window.__kcWorkerAiBhavEnabled || typeof window.kcGenerateTrueAiBhavCover !== "function") return;
      if (window.__kcAiQuotaPausedUntil && Date.now() < window.__kcAiQuotaPausedUntil) {
        window._kcAiQueue.length = 0;
        return;
      }
      if (window._kcSilentAiGenCount >= 20) {
        window._kcAiQueue.length = 0;
        return;
      }
      while (window._kcAiActive < 4 && window._kcAiQueue.length && window._kcSilentAiGenCount < 35) {
        var pidJob = window._kcAiQueue.shift();
        if (!pidJob) continue;
        window._kcAiActive++;
        (function(pid) {
          window._kcLastAiCoverWasCached = false;
          // [ZERO-QUOTA-BURN SHIELD] Scrolling ONLY fetches already-saved permanent covers (`cacheOnly: true`) — NEVER burns daily AI quota!
          window.kcGenerateTrueAiBhavCover(pid, { silent: true, skipSpotlight: true, cacheOnly: true }).then(function(u) {
            if (u) {
              // Only count brand-new AI generations — NEVER stop loading already-generated/cached covers!
              if (!window._kcLastAiCoverWasCached) window._kcSilentAiGenCount++;
              if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") {
                window.kcApplyCoverUrlToAllDomNodes(pid, u);
              }
            } else {
              // [v130 ZERO-RETRY-STORM]: Remember cache miss for this session instead of re-polling /bhav-art every 12s!
              window._kcAiEnqueued[pid] = "miss";
            }
          }).finally(function() {
            window._kcAiActive = Math.max(0, window._kcAiActive - 1);
            setTimeout(kcPumpAiQueue, 120);
          });
        })(pidJob);
      }
    }
    if (!window._kcCardAiIO && typeof IntersectionObserver === "function") {
      window._kcCardAiIO = new IntersectionObserver(function(entries) {
        entries.forEach(function(en) {
          if (!en.isIntersecting) return;
          var fr = en.target;
          window._kcCardAiIO.unobserve(fr);
          var pid = fr.getAttribute("data-ai-pid");
          if (!pid || fr.getAttribute("data-realvis") === "1") return;
          var pObj = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === pid; }) : null;
          var readyU = (pObj && typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(pObj) : "";
          if (readyU) {
            if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(pid, readyU);
            return;
          }
          if (window._kcAiEnqueued[pid]) return;
          window._kcAiEnqueued[pid] = true;
          window._kcAiQueue.push(pid);
          kcPumpAiQueue();
        });
      }, { rootMargin: "600px 0px" });
    }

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
      if (!vis || !vis.url) {
        // [v1.0.2 Strict No-Regen Guard] Wait until fresh cloud poems list has loaded before ever requesting /bhav-art!
        var cloudReady = !!(window.__kcCloudCollectionsLoaded && window.__kcCloudCollectionsLoaded.poems);
        if (cloudReady && window.__kcWorkerAiBhavEnabled && poem.id && !poem.coverLocked && !poem.isCustomUploadedCover) {
          frame.setAttribute("data-ai-pid", poem.id);
          if (window._kcCardAiIO) window._kcCardAiIO.observe(frame);
        }
        return;
      }
      // [v171 SINGLE-OWNER COVER RULE]: 08-covers-neuroai-reader.js owns ALL card/spotlight <img> rendering & caching!
      // Never mutate img.src or inject competing scrims here -> structurally IMPOSSIBLE to trigger double-downloads or black-card wipes!
      frame.setAttribute("data-realvis", "1");
    });

    // Missing-cover cacheOnly lookup for Home Spotlight ONLY (08-covers/01b already render existing covers cleanly!)
    document.querySelectorAll(".kc-flash-poster-box img.spotlight-bhav-thumb[data-kc-poem-id], img.spotlight-bhav-thumb[data-kc-poem-id]").forEach(function(imEl) {
      if (imEl.getAttribute("data-realvis") === "1") return;
      var pid = imEl.getAttribute("data-kc-poem-id") || "";
      var pm = byId[pid];
      if (!pm || (pm.customCover && /^https?:\/\//i.test(String(pm.customCover).trim()))) { imEl.setAttribute("data-realvis", "1"); return; }
      var vis2 = matchRealVisualForPoem(pm);
      if (vis2 && vis2.url) { imEl.setAttribute("data-realvis", "1"); return; }
      var cloudReadySp = !!(window.__kcCloudCollectionsLoaded && window.__kcCloudCollectionsLoaded.poems);
      if (cloudReadySp && window.__kcWorkerAiBhavEnabled && !pm.coverLocked && typeof window.kcGenerateTrueAiBhavCover === "function" && !imEl.dataset.aiQueued) {
        imEl.dataset.aiQueued = "1";
        window.kcGenerateTrueAiBhavCover(pm.id, { silent: true, skipSpotlight: true, cacheOnly: true }).then(function(u) {
          if (u && typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(pm.id, u);
        });
      }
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
      if (state.poemSearch && !(typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.mood || "") + " " + (p.content || ""), state.poemSearch) : ((p.title + " " + p.poet + " " + p.genre + " " + (p.mood || "") + " " + p.content).toLowerCase().indexOf(state.poemSearch) !== -1))) return false;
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

    var KC_INT_KEY = "kc_reader_interest_v1";
    var userInt = { g: {}, m: {}, p: {} };
    try { userInt = Object.assign(userInt, JSON.parse(localStorage.getItem(KC_INT_KEY) || "{}") || {}); } catch (e) {}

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
    var hasAnyInterest = Object.keys(userInt.g || {}).length > 0 || Object.keys(userInt.p || {}).length > 0;
    if (hasAnyInterest && !hasFilter) {
      var baseIdxMap = {};
      order.forEach(function(g, idx) { baseIdxMap[g] = idx; });
      order.sort(function(a, b) {
        var sa = Number((userInt.g && userInt.g[a]) || 0);
        var sb = Number((userInt.g && userInt.g[b]) || 0);
        if (sa !== sb) return sb - sa;
        return (baseIdxMap[a] || 0) - (baseIdxMap[b] || 0);
      });
      order.forEach(function(g) {
        if (!groups[g] || groups[g].length < 2) return;
        groups[g].sort(function(a, b) {
          var scoreOf = function(pm) {
            var ps = Number((userInt.p && userInt.p[pm.poet]) || 0) * 3 + Number((userInt.m && userInt.m[pm.mood]) || 0) * 2;
            var recency = (Date.now() - Number(pm.createdAt || 0) < 7 * 86400000) ? 8 : 0;
            return ps + recency;
          };
          var da = scoreOf(a), db2 = scoreOf(b);
          if (da !== db2) return db2 - da;
          return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
        });
      });
    }

    var shelvesHtml = "";
    order.forEach(function(g, idx) {
      var list = groups[g];
      if (!list || !list.length) return;
      var ic = GENRE_ICONS[g] || "📜";
      var railId = "kc-vidha-rail-" + idx;
      // [v164 INSTANT-HOME]: Cap initial shelf cards to 10 (full list always 1 tap away in "सभी देखें →" / Kavya Kosh!)
      var maxPerShelf = 10;
      var shownList = list.length > maxPerShelf ? list.slice(0, maxPerShelf) : list;
      var cardsHtml = shownList.map(function(p) {
        return typeof poemCardHTML === "function" ? poemCardHTML(p) : "";
      }).join("") + (list.length > maxPerShelf
        ? ("<div class=\"kc-cine-card\" onclick=\"kcOpenGenreInKosh(kcSafeDec('" + kcSafeArg(g || "") + "'))\" style=\"display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:220px;padding:16px;text-align:center;background:linear-gradient(145deg,rgba(123,22,32,0.12),rgba(204,132,12,0.14));border:1.5px dashed var(--gold);\">" +
            "<div style=\"font-size:28px;margin-bottom:8px;\">📚</div>" +
            "<div style=\"font-weight:800;color:var(--primary);font-size:14px;\">+" + (list.length - maxPerShelf) + " और रचनाएँ</div>" +
            "<div style=\"font-size:11.5px;color:var(--text-muted);margin-top:4px;\">सभी " + escH(g) + " देखें →</div>" +
          "</div>")
        : "");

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
      if (typeof window.kcObserveLazyCovers === "function") window.kcObserveLazyCovers(grid);
      requestAnimationFrame(enhancePosterFramesWithRealVisuals);
    }
  }

  // Export real visual matcher globally so Poem Reader ALWAYS displays the EXACT same photo shown on cards!
  window.kcGetRealVisualForPoem = matchRealVisualForPoem;
  window.kcEnhancePosterFramesWithRealVisuals = enhancePosterFramesWithRealVisuals;

  // Override renderPoemsGrid cleanly
  // [v220 EAGER INTEREST HOOKS]: Registered immediately at boot so deep-link reader/daad/favorite clicks always track!
  var _KC_INT_KEY_10 = "kc_reader_interest_v1";
  window.kcRecordUserInterest = function(poem, weight) {
    try {
      if (!poem) return;
      var w = Number(weight || 1);
      var raw = JSON.parse(localStorage.getItem(_KC_INT_KEY_10) || "{}") || {};
      raw.g = raw.g || {}; raw.m = raw.m || {}; raw.p = raw.p || {};
      if (poem.genre) raw.g[poem.genre] = Math.min(200, (Number(raw.g[poem.genre]) || 0) + w);
      if (poem.mood) raw.m[poem.mood] = Math.min(200, (Number(raw.m[poem.mood]) || 0) + w);
      if (poem.poet) raw.p[poem.poet] = Math.min(200, (Number(raw.p[poem.poet]) || 0) + w);
      localStorage.setItem(_KC_INT_KEY_10, JSON.stringify(raw));
    } catch (e) {}
  };
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openReader:after", "record_reader_interest", function(ctx) {
      var pm = (ctx && ctx.poem) || ((window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === (ctx && ctx.poemId); }) : null);
      if (pm) window.kcRecordUserInterest(pm, 2);
    }, 10);
    window.KC_LIFECYCLE.register("givePoemDaad:before", "10_interest_daad", function(ctx) {
      var pid = ctx && ctx.id;
      var pm = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === pid; }) : null;
      if (pm) window.kcRecordUserInterest(pm, 5);
    }, 10);
    window.KC_LIFECYCLE.register("toggleFavorite:before", "10_interest_fav", function(ctx) {
      var pid = ctx && ctx.id;
      var pm = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === pid; }) : null;
      if (pm && window.state && Array.isArray(state.favorites) && state.favorites.indexOf(pid) === -1) window.kcRecordUserInterest(pm, 4);
    }, 10);
  }

  window.renderPoemsGrid = buildGenreWiseHorizontalShelves;

  // [v171 KC_LIFECYCLE] Shelves guarantee & missing-cover lookup (zero 7-function monkey-patch loop!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    var kcSchedMissingCoverCheck = function() { setTimeout(enhancePosterFramesWithRealVisuals, 55); };
    window.KC_LIFECYCLE.register("renderAll:after", "shelves_and_missing_covers", function() {
      var gEmpty = document.getElementById("poems-grid");
      if (gEmpty && !gEmpty.querySelector(".kc-vidha-shelf") && window.state && Array.isArray(state.poems) && state.poems.length) {
        try { buildGenreWiseHorizontalShelves(); } catch (eG) {}
      }
      if (window.kcIsMediaBusy()) return;
      var t = (window.state && state.activeTab) || "poems";
      if (t === "poems" || t === "kosh" || t === "favorites" || t === "sahitya") {
        requestAnimationFrame(function() {
          if (window.kcIsMediaBusy()) return;
          enhancePosterFramesWithRealVisuals();
        });
      }
    }, 70);
    window.KC_LIFECYCLE.register("renderSpotlight:after", "spotlight_missing_cover", kcSchedMissingCoverCheck, 20);
    window.KC_LIFECYCLE.register("renderKavyaKoshTab:after", "kosh_missing_covers", kcSchedMissingCoverCheck, 20);
    window.KC_LIFECYCLE.register("renderPoetDetail:after", "poet_detail_missing_covers", kcSchedMissingCoverCheck, 20);
    window.KC_LIFECYCLE.register("renderMyCorner:after", "my_corner_missing_covers", kcSchedMissingCoverCheck, 20);
  }

  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)
})();
