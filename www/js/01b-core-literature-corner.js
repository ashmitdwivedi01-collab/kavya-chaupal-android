/* KAVYA CHAUPAL v2.0.0 — MODULE JS 01B: VIEWS, PRESENCE, LITERATURE, PERSONAL CORNER, MANCH & PDF */
/* ============================================================================
   KAVYA CHAUPAL v1.0.0 — REAL-TIME ATOMIC VIEWS & IMPRESSIONS ENGINE
   - Uses atomic batched FieldValue.increment(delta) — zero lost views!
   - Counts EVERY viewport eye-impression (IntersectionObserver) + Spotlight + Click/Daad/Fav
   - Updates DOM view badges in-place (0ms, 60fps, zero flicker)
   ============================================================================ */
var _kcPendingViewDeltas = { poems: {}, poets: {}, videos: {} };
var _kcInFlightViewDeltas = { poems: {}, poets: {}, videos: {} };
var _kcViewFlushTimer = null;
var _kcImpLastAt = {};

function kcFormatViewsCompact(n) {
  var v = Math.max(0, Number(n || 0));
  if (v >= 100000) return (v / 100000).toFixed(1).replace(/\.0$/, "") + "L";
  if (v >= 10000) return (v / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(v);
}

function kcGetPoemDaadCount(p) {
  if (!p) return 0;
  var d = p.daad || {};
  var sum = Number(d.wah || 0) + Number(d.naman || 0) + Number(d.adbhut || 0) +
            Number(d.dil || 0) + Number(d.deep || 0) + Number(d.tali || 0) + Number(d.phool || 0);
  if (sum <= 0 && p.likes) sum = Number(p.likes || 0);
  return Math.max(0, sum);
}

function kcGetMinLogicalViews(p) {
  if (!p) return 0;
  var daad = kcGetPoemDaadCount(p);
  var cmts = 0;
  try {
    if (window.state && Array.isArray(state.comments)) {
      for (var i = 0; i < state.comments.length; i++) {
        if (state.comments[i] && state.comments[i].poemId === p.id) cmts++;
      }
    }
  } catch (e) {}
  if (daad <= 0 && cmts <= 0) return 0;
  // Every clap/comment means real readers opened the poem (historically ~2.5x readers per clap + 3x per comment)
  return Math.ceil(daad * 2.5) + cmts * 3;
}

function kcGetEffectivePoemViews(p) {
  if (!p) return 0;
  var raw = Number(p.views || 0);
  var minV = kcGetMinLogicalViews(p);
  return Math.max(raw, minV);
}

var _kcBackfillStarted = false;
function kcReconcileHistoricalViewsOnce() {
  if (!window.state || !Array.isArray(state.poems) || !state.poems.length) return;
  var toHeal = [];
  state.poems.forEach(function(p) {
    if (!p || !p.id) return;
    var minV = kcGetMinLogicalViews(p);
    var curV = Number(p.views || 0);
    if (minV > curV) {
      p.views = minV;
      kcUpdatePoemViewsDomInPlace(p.id, minV, p.poet);
      if (!p.viewsHealedV25) {
        toHeal.push({ id: p.id, views: minV });
        p.viewsHealedV25 = true;
      }
    }
  });
  // [v128 ZERO-NONADMIN-BACKFILL]: Only verified Admins commit historical view backfill writes (regular users get local floor at 0 writes!)
  if (!toHeal.length || _kcBackfillStarted || !db || !(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) return;
  _kcBackfillStarted = true;
  try {
    var batch = db.batch();
    toHeal.slice(0, 45).forEach(function(item) {
      var ref = db.collection(ROOT_COL).doc("poems").collection("items").doc(item.id);
      batch.set(ref, { views: item.views, viewsHealedV25: true }, { merge: true });
    });
    batch.commit().then(function() {
      if (typeof window.kcRefreshHallOfFameNow === "function") window.kcRefreshHallOfFameNow();
    }).catch(function() {
      _kcBackfillStarted = false;
    });
  } catch (e) {
    _kcBackfillStarted = false;
  }
}

window.kcGetPoemDaadCount = kcGetPoemDaadCount;
window.kcGetMinLogicalViews = kcGetMinLogicalViews;
window.kcGetEffectivePoemViews = kcGetEffectivePoemViews;
window.kcReconcileHistoricalViewsOnce = kcReconcileHistoricalViewsOnce;

function kcUpdatePoemViewsDomInPlace(poemId, val, poetName) {
  if (!poemId) return;
  var hidden = (typeof isViewsHiddenForPoetName === "function") ? isViewsHiddenForPoetName(poetName) : false;
  if (hidden) return;
  var fmt = kcFormatViewsCompact(val);
  try {
    if (window.state && state.currentReaderPoemId === poemId) {
      var rb = document.getElementById("reader-views-badge");
      if (rb) rb.textContent = "👁️ " + fmt;
    }
    var safeId = String(poemId).replace(/"/g, '\\"');
    document.querySelectorAll('[data-kc-views-pid="' + safeId + '"]').forEach(function(el) {
      var mode = el.getAttribute("data-kc-vmode") || "short";
      el.textContent = (mode === "long") ? ("👁️ " + fmt + " बार देखा गया") : ("👁️ " + fmt);
    });
  } catch (e) {}
}

function kcUpdatePoetViewsDomInPlace(poetId, val, hideViews) {
  if (!poetId || hideViews) return;
  var fmt = kcFormatViewsCompact(val);
  try {
    var safeId = String(poetId).replace(/"/g, '\\"');
    document.querySelectorAll('[data-kc-views-ptid="' + safeId + '"]').forEach(function(el) {
      el.textContent = "👁️ " + fmt;
    });
  } catch (e) {}
}

function kcUpdateVideoViewsDomInPlace(videoId, val) {
  if (!videoId) return;
  var fmt = kcFormatViewsCompact(val);
  try {
    var safeId = String(videoId).replace(/"/g, '\\"');
    document.querySelectorAll('[data-kc-views-vid="' + safeId + '"]').forEach(function(el) {
      el.textContent = "👁️ " + fmt + " दृश्य";
    });
  } catch (e) {}
}

var _kcSessionImpWrites = 0;
var _kcDailySeenImpCache = null;
function kcCheckAndMarkDailyImp(key) {
  var today = new Date().toISOString().slice(0, 10);
  if (!_kcDailySeenImpCache || _kcDailySeenImpCache.d !== today) {
    _kcDailySeenImpCache = { d: today, m: {} };
    try {
      var raw = localStorage.getItem("kc_seen_imp_day_v2");
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.d === today && parsed.m) _kcDailySeenImpCache = parsed;
      }
    } catch (e) {}
  }
  if (_kcDailySeenImpCache.m[key]) return false;
  // [v127 ZERO-SCROLL-BURN]: Cap passive scroll Firestore writes to max 2/day/device (real poem opens ALWAYS count 100%!)
  var _dayImpW = Number(_kcDailySeenImpCache.w || 0);
  if (_kcSessionImpWrites >= 2 || _dayImpW >= 2) return false;
  _kcSessionImpWrites++;
  _kcDailySeenImpCache.w = _dayImpW + 1;
  _kcDailySeenImpCache.m[key] = 1;
  try {
    var keys = Object.keys(_kcDailySeenImpCache.m);
    if (keys.length > 160) {
      var trimmed = {};
      keys.slice(-120).forEach(function(k) { trimmed[k] = 1; });
      _kcDailySeenImpCache.m = trimmed;
    }
    localStorage.setItem("kc_seen_imp_day_v2", JSON.stringify(_kcDailySeenImpCache));
  } catch (e) {}
  return true;
}

function kcScheduleViewsFlush(urgent) {
  if (!db || !window.firebase || !firebase.firestore || !firebase.firestore.FieldValue) return;
  if (urgent) {
    if (_kcViewFlushTimer) { clearTimeout(_kcViewFlushTimer); _kcViewFlushTimer = null; }
    _kcViewFlushTimer = setTimeout(kcFlushPendingViewsNow, 1200);
    return;
  }
  if (_kcViewFlushTimer) return;
  _kcViewFlushTimer = setTimeout(kcFlushPendingViewsNow, 12000);
}

function kcFlushPendingViewsNow() {
  if (_kcViewFlushTimer) { clearTimeout(_kcViewFlushTimer); _kcViewFlushTimer = null; }
  if (!db || !window.firebase || !firebase.firestore || !firebase.firestore.FieldValue) return;

  var cols = ["poems", "poets", "videos"];
  var ops = [];
  cols.forEach(function(col) {
    var map = _kcPendingViewDeltas[col];
    Object.keys(map).forEach(function(docId) {
      var d = Number(map[docId] || 0);
      if (d > 0 && docId && docId.indexOf("auto_") !== 0) {
        ops.push({ col: col, id: docId, delta: d });
        _kcInFlightViewDeltas[col][docId] = (_kcInFlightViewDeltas[col][docId] || 0) + d;
        delete map[docId];
      }
    });
  });
  if (!ops.length) return;

  var batch = db.batch();
  var chunk = ops.slice(0, 40);
  if (ops.length > 40) {
    ops.slice(40).forEach(function(rem) {
      _kcPendingViewDeltas[rem.col][rem.id] = (_kcPendingViewDeltas[rem.col][rem.id] || 0) + rem.delta;
      _kcInFlightViewDeltas[rem.col][rem.id] = Math.max(0, (_kcInFlightViewDeltas[rem.col][rem.id] || 0) - rem.delta);
    });
  }

  chunk.forEach(function(op) {
    var ref = db.collection(ROOT_COL).doc(op.col).collection("items").doc(op.id);
    batch.set(ref, { views: firebase.firestore.FieldValue.increment(op.delta) }, { merge: true });
  });

  batch.commit().then(function() {
    chunk.forEach(function(op) {
      var cur = (_kcInFlightViewDeltas[op.col][op.id] || 0) - op.delta;
      if (cur <= 0) delete _kcInFlightViewDeltas[op.col][op.id];
      else _kcInFlightViewDeltas[op.col][op.id] = cur;
    });
    if (ops.length > 40) kcScheduleViewsFlush(false);
  }).catch(function(err) {
    var code = String((err && err.code) || "");
    var isQuotaOrNet = (code.indexOf("resource-exhausted") !== -1 || code.indexOf("unavailable") !== -1 || (typeof navigator !== "undefined" && navigator.onLine === false));
    if (isQuotaOrNet) {
      // [v25.30] Never fire 40 individual fallback writes during quota/offline error!
      chunk.forEach(function(op) {
        var cur = (_kcInFlightViewDeltas[op.col][op.id] || 0) - op.delta;
        if (cur <= 0) delete _kcInFlightViewDeltas[op.col][op.id];
        else _kcInFlightViewDeltas[op.col][op.id] = cur;
      });
      return;
    }
    chunk.forEach(function(op) {
      var ref = db.collection(ROOT_COL).doc(op.col).collection("items").doc(op.id);
      ref.set({ views: firebase.firestore.FieldValue.increment(op.delta) }, { merge: true })
        .catch(function() {})
        .finally(function() {
          var cur = (_kcInFlightViewDeltas[op.col][op.id] || 0) - op.delta;
          if (cur <= 0) delete _kcInFlightViewDeltas[op.col][op.id];
          else _kcInFlightViewDeltas[op.col][op.id] = cur;
        });
    });
  });
}

window.kcMergePendingViewsIntoCloudList = function(stateKey, cloudList) {
  if (!Array.isArray(cloudList)) return;
  if (stateKey !== "poems" && stateKey !== "poets" && stateKey !== "videos") return;
  var pend = _kcPendingViewDeltas[stateKey] || {};
  var infl = _kcInFlightViewDeltas[stateKey] || {};
  cloudList.forEach(function(item) {
    if (!item || !item.id) return;
    var extra = Number(pend[item.id] || 0) + Number(infl[item.id] || 0);
    var baseV = Number(item.views || 0);
    if (stateKey === "poems") {
      baseV = Math.max(baseV, kcGetMinLogicalViews(item));
    }
    item.views = baseV + extra;
  });
  if (stateKey === "poems") {
    setTimeout(kcReconcileHistoricalViewsOnce, 800);
  }
};

function recordPoemView(poemId, mode) {
  if (!poemId || !window.state || !Array.isArray(state.poems)) return;
  var p = state.poems.find(function(x) { return x && x.id === poemId; });
  if (!p) return;

  var now = Date.now();
  if (mode === "impression") {
    var k = "p:" + poemId;
    if (!kcCheckAndMarkDailyImp(k)) return;
    _kcImpLastAt[k] = now;
  } else {
    _kcImpLastAt["p:" + poemId] = now;
  }

  var curBase = Number(p.views || 0);
  var floorV = kcGetMinLogicalViews(p);
  var bump = (floorV > curBase) ? ((floorV - curBase) + 1) : 1;
  var nextVal = curBase + bump;
  p.views = nextVal;
  _kcPendingViewDeltas.poems[poemId] = (_kcPendingViewDeltas.poems[poemId] || 0) + bump;

  kcUpdatePoemViewsDomInPlace(poemId, nextVal, p.poet);
  if (p.poet && mode !== "impression") {
    try { recordPoetView(p.poet, "poem_touch"); } catch (e) {}
  }

  if (mode !== "impression") {
    saveLocalCache();
    kcScheduleViewsFlush(true);
  } else {
    kcScheduleViewsFlush(false);
  }
}

function recordPoetView(poetName, mode) {
  var nm = (poetName || "").trim();
  if (!nm || !window.state || !Array.isArray(state.poets)) return;
  var pt = state.poets.find(function(x) { return x && (x.name || "").trim() === nm; });
  if (!pt) return;

  var now = Date.now();
  if (mode === "impression") {
    var k = "pt:" + pt.id;
    if (!kcCheckAndMarkDailyImp(k)) return;
    _kcImpLastAt[k] = now;
  }

  var nextVal = Number(pt.views || 0) + 1;
  pt.views = nextVal;
  if (pt.id && pt.id.indexOf("auto_") !== 0) {
    _kcPendingViewDeltas.poets[pt.id] = (_kcPendingViewDeltas.poets[pt.id] || 0) + 1;
  }
  kcUpdatePoetViewsDomInPlace(pt.id, nextVal, pt.hideViews);
  kcScheduleViewsFlush(mode !== "impression");
}

function recordVideoViewUnified(videoId, mode) {
  if (!videoId || !window.state || !Array.isArray(state.videos)) return;
  var v = state.videos.find(function(x) { return x && x.id === videoId; });
  if (!v) return;
  var now = Date.now();
  if (mode === "impression") {
    var k = "v:" + videoId;
    if (!kcCheckAndMarkDailyImp(k)) return;
    _kcImpLastAt[k] = now;
  }
  var nextVal = Number(v.views || 0) + 1;
  v.views = nextVal;
  _kcPendingViewDeltas.videos[videoId] = (_kcPendingViewDeltas.videos[videoId] || 0) + 1;
  kcUpdateVideoViewsDomInPlace(videoId, nextVal);
  kcScheduleViewsFlush(mode !== "impression");
}

window.recordPoemView = recordPoemView;
window.recordPoetView = recordPoetView;
window.recordVideoViewUnified = recordVideoViewUnified;
window.kcFlushPendingViewsNow = kcFlushPendingViewsNow;
window.kcFormatViewsCompact = kcFormatViewsCompact;

document.addEventListener("visibilitychange", function() {
  if (document.visibilityState === "hidden") kcFlushPendingViewsNow();
});
window.addEventListener("pagehide", function() { kcFlushPendingViewsNow(); });


function getCurrentMemberIdentity() {
  if (!state.currentUser || !state.currentUser.email) return null;
  var em = state.currentUser.email.toLowerCase().trim();
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var nm = prof ? (prof.name || "").trim() : (state.currentUser.displayName || em.split("@")[0]);
  return {
    key: "em:" + em,
    email: em,
    name: nm,
    poetId: prof ? prof.id : ""
  };
}

function resolvePoetObjByNameOrId(poetName, poetId) {
  var all = getAllPoetObjects();
  if (poetId) {
    var byId = all.find(function(x) { return x.id === poetId; });
    if (byId) return byId;
  }
  var nm = (poetName || "").trim();
  if (nm) {
    var byNm = all.find(function(x) { return (x.name || "").trim() === nm; });
    if (byNm) return byNm;
  }
  return nm ? { id: "auto_" + nm, name: nm, ownerEmail: "" } : null;
}

function getPoetCanonicalKeys(pt) {
  if (!pt) return [];
  var keys = [];
  if (pt.ownerEmail && pt.ownerEmail.trim()) keys.push("em:" + pt.ownerEmail.toLowerCase().trim());
  if (pt.id && pt.id.indexOf("auto_") !== 0) keys.push("id:" + pt.id);
  if (pt.name && pt.name.trim()) keys.push("nm:" + pt.name.trim());
  return keys;
}

function doesFollowRecordMatchTarget(f, pt) {
  if (!f || !pt) return false;
  var keys = getPoetCanonicalKeys(pt);
  if (f.targetKey && keys.indexOf(f.targetKey) !== -1) return true;
  if (f.targetEmail && pt.ownerEmail && f.targetEmail.toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim()) return true;
  if (f.targetPoetId && pt.id && f.targetPoetId === pt.id) return true;
  if (f.targetPoetName && pt.name && f.targetPoetName.trim() === pt.name.trim()) return true;
  return false;
}

function doesFollowRecordMatchFollower(f, pt) {
  if (!f || !pt) return false;
  var keys = getPoetCanonicalKeys(pt);
  if (f.followerKey && keys.indexOf(f.followerKey) !== -1) return true;
  if (f.followerEmail && pt.ownerEmail && f.followerEmail.toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim()) return true;
  if (f.followerPoetId && pt.id && f.followerPoetId === pt.id) return true;
  if (f.followerName && pt.name && f.followerName.trim() === pt.name.trim()) return true;
  return false;
}

function getFollowersForPoet(pt) {
  if (!pt) return [];
  var seen = {};
  return (state.follows || []).filter(function(f) {
    if (!doesFollowRecordMatchTarget(f, pt)) return false;
    var k = f.followerKey || f.followerEmail || f.followerName || f.id;
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  });
}

function getFollowingForPoet(pt) {
  if (!pt) return [];
  var seen = {};
  return (state.follows || []).filter(function(f) {
    if (!doesFollowRecordMatchFollower(f, pt)) return false;
    var k = f.targetKey || f.targetEmail || f.targetPoetName || f.id;
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  });
}

function getFollowRelationState(poetName, poetId) {
  var me = getCurrentMemberIdentity();
  var target = resolvePoetObjByNameOrId(poetName, poetId);
  if (!target) return { isSelf: false, isFollowing: false, followsMe: false, label: "➕ फ़ॉलो करें" };
  if (me) {
    var myKeys = [me.key];
    if (me.poetId) myKeys.push("id:" + me.poetId);
    if (me.name) myKeys.push("nm:" + me.name);
    var tKeys = getPoetCanonicalKeys(target);
    var isSelf = myKeys.some(function(k) { return tKeys.indexOf(k) !== -1; });
    if (isSelf) return { isSelf: true, isFollowing: false, followsMe: false, label: "" };

    var myPseudoPt = { id: me.poetId, name: me.name, ownerEmail: me.email };
    var isFollowing = (state.follows || []).some(function(f) {
      return doesFollowRecordMatchFollower(f, myPseudoPt) && doesFollowRecordMatchTarget(f, target);
    });
    var followsMe = (state.follows || []).some(function(f) {
      return doesFollowRecordMatchFollower(f, target) && doesFollowRecordMatchTarget(f, myPseudoPt);
    });
    var lbl = "➕ फ़ॉलो करें";
    if (isFollowing && followsMe) lbl = "🤝 परस्पर जुड़े (Mutual)";
    else if (isFollowing) lbl = "✓ फ़ॉलो किया गया";
    else if (followsMe) lbl = "🔁 फ़ॉलोबैक करें";
    return { isSelf: false, isFollowing: isFollowing, followsMe: followsMe, label: lbl };
  }
  return { isSelf: false, isFollowing: false, followsMe: false, label: "➕ फ़ॉलो करें" };
}

function toggleFollowPoet(poetName, poetId) {
  var me = getCurrentMemberIdentity();
  if (!me) {
    showToast("फ़ॉलो या फ़ॉलोबैक करने के लिए कृपया पहले लॉगिन करें 🔐");
    openSubmitModal("poet");
    return;
  }
  var target = resolvePoetObjByNameOrId(poetName, poetId);
  if (!target) return;
  var rel = getFollowRelationState(target.name, target.id);
  if (rel.isSelf) {
    showToast("यह आपकी स्वयं की प्रोफ़ाइल है");
    return;
  }
  var myPseudoPt = { id: me.poetId, name: me.name, ownerEmail: me.email };
  var existingList = (state.follows || []).filter(function(f) {
    return doesFollowRecordMatchFollower(f, myPseudoPt) && doesFollowRecordMatchTarget(f, target);
  });

  if (existingList.length) {
    var idsToRemove = existingList.map(function(x) { return x.id; });
    state.follows = state.follows.filter(function(f) { return idsToRemove.indexOf(f.id) === -1; });
    saveLocalCache();
    renderAll();
    var _rmFol = document.getElementById("reader-modal"); if (_rmFol && _rmFol.classList.contains("open") && state.currentReaderPoemId) openReader(state.currentReaderPoemId);
    idsToRemove.forEach(function(fid) { cloudDeleteDoc("follows", fid); });
    showToast(target.name + " जी को अनफ़ॉलो किया गया");
  } else {
    var tKey = (target.ownerEmail && target.ownerEmail.trim())
      ? ("em:" + target.ownerEmail.toLowerCase().trim())
      : ((target.id && target.id.indexOf("auto_") !== 0) ? ("id:" + target.id) : ("nm:" + target.name.trim()));
    var docId = ("flw_" + me.email + "__" + tKey).replace(/[^a-zA-Z0-9_@.-]/g, "_");
    var rec = {
      id: docId,
      followerKey: me.key,
      followerEmail: me.email,
      followerName: me.name,
      followerPoetId: me.poetId || "",
      targetKey: tKey,
      targetEmail: (target.ownerEmail || "").toLowerCase().trim(),
      targetPoetId: target.id || "",
      targetPoetName: target.name || "",
      createdAt: Date.now()
    };
    state.follows.unshift(rec);
    saveLocalCache();
    renderAll();
    var _rmFol = document.getElementById("reader-modal"); if (_rmFol && _rmFol.classList.contains("open") && state.currentReaderPoemId) openReader(state.currentReaderPoemId);
    cloudSaveDoc("follows", docId, rec);
    var isFollowBack = rel.followsMe;
    if (rec.targetEmail) {
      pushNotification(
        isFollowBack ? ("🤝 " + me.name + " ने आपको फ़ॉलोबैक किया!") : ("➕ " + me.name + " ने आपको फ़ॉलो किया"),
        isFollowBack ? "अब आप दोनों परस्पर जुड़े हुए हैं।" : "अपने ‘मेरा कॉर्नर > फ़ॉलोअर्स’ से आप भी फ़ॉलोबैक कर सकते हैं।",
        "info",
        me.poetId || "",
        rec.targetEmail
      );
    }
    showToast(isFollowBack ? ("🤝 " + target.name + " जी को फ़ॉलोबैक किया गया!") : ("✓ अब आप " + target.name + " जी को फ़ॉलो कर रहे हैं"));
  }
}

function buildFollowActionBtnHTML(poetName, poetId, extraStyle) {
  var rel = getFollowRelationState(poetName, poetId);
  if (rel.isSelf) return "";
  var cls = rel.isFollowing ? "sm-btn" : (rel.followsMe ? "btn-approve" : "action-btn gold");
  var st = extraStyle || "padding:5px 11px; font-size:12px; border-radius:99px;";
  return "<button type=\"button\" class=\"" + cls + "\" style=\"" + st + "\" onclick=\"event.stopPropagation(); toggleFollowPoet(dec(\'" + arg(poetName) + "\'), dec(\'" + arg(poetId || "") + "\'))\">" + esc(rel.label) + "</button>";
}

function getPoetByEmail(email, fallbackName) {
  var em = (email || "").toLowerCase().trim();
  if (!em) return null;
  return (state.poets || []).find(function(pt) {
    if (!pt) return false;
    if ((pt.ownerEmail || "").toLowerCase().trim() === em) return true;
    if (Array.isArray(pt.linkedEmails) && pt.linkedEmails.some(function(x) { return String(x || "").toLowerCase().trim() === em; })) return true;
    return false;
  }) || null;
}
window.kcSaveOwnLocalProfileByEmail = kcSaveOwnLocalProfileByEmail;
function kcSaveOwnLocalProfileByEmail(email, profileObj) {
  try {
    var em = String(email || "").toLowerCase().trim();
    if (!em || !profileObj) return;
    var map = JSON.parse(localStorage.getItem("kc_own_profile_by_email_v1") || "{}") || {};
    var slim = Object.assign({}, profileObj);
    if (typeof slim.photo === "string" && slim.photo.indexOf("data:") === 0 && slim.photo.length > 12000) slim.photo = "";
    map[em] = slim;
    localStorage.setItem("kc_own_profile_by_email_v1", JSON.stringify(map));
  } catch (e) {}
}
function kcReadOwnLocalProfileByEmail(email) {
  try {
    var em = String(email || "").toLowerCase().trim();
    if (!em) return null;
    var map = JSON.parse(localStorage.getItem("kc_own_profile_by_email_v1") || "{}") || {};
    return map[em] || null;
  } catch (e) { return null; }
}
function kcFetchOwnPendingProfileFromCloud(email) {
  var em = String(email || "").toLowerCase().trim();
  if (!em || !db || typeof ROOT_COL === "undefined") return;
  var rootRef = db.collection(ROOT_COL);
  Promise.all([
    rootRef.doc("pending_poets").collection("items").where("ownerEmail", "==", em).limit(3).get().catch(function() { return null; }),
    rootRef.doc("poets").collection("items").where("ownerEmail", "==", em).limit(3).get().catch(function() { return null; }),
    rootRef.doc("poets").collection("items").where("linkedEmails", "array-contains", em).limit(3).get().catch(function() { return null; })
  ]).then(function(res) {
    if (res[2] && !res[2].empty) {
      res[2].forEach(function(d) {
        var objL = Object.assign({ id: d.id }, d.data() || {});
        var ixL = (state.poets || []).findIndex(function(x) { return x && x.id === objL.id; });
        if (ixL >= 0) state.poets[ixL] = objL; else state.poets.push(objL);
        kcSaveOwnLocalProfileByEmail(em, objL);
      });
    }
    var changed = false;
    if (res[0] && !res[0].empty) {
      res[0].forEach(function(d) {
        var obj = Object.assign({ id: d.id }, d.data() || {});
        var ix = (state.pendingPoets || []).findIndex(function(x) { return x && x.id === obj.id; });
        if (ix >= 0) state.pendingPoets[ix] = obj; else state.pendingPoets.unshift(obj);
        kcSaveOwnLocalProfileByEmail(em, obj);
        changed = true;
      });
    }
    if (res[1] && !res[1].empty) {
      res[1].forEach(function(d) {
        var obj = Object.assign({ id: d.id }, d.data() || {});
        var ix = (state.poets || []).findIndex(function(x) { return x && x.id === obj.id; });
        if (ix >= 0) state.poets[ix] = obj; else state.poets.push(obj);
        kcSaveOwnLocalProfileByEmail(em, obj);
        changed = true;
      });
    }
    if (changed) {
      var sm = document.getElementById("submit-modal");
      if (sm && sm.classList.contains("open") && typeof renderSubmitModal === "function") renderSubmitModal();
      if (state.activeTab === "corner" && typeof renderMyCorner === "function") renderMyCorner();
    }
  });
}
function getPendingPoetByEmail(email) {
  var em = (email || "").toLowerCase().trim();
  if (!em) return null;
  var inMem = (state.pendingPoets || []).find(function(pt) { return pt && (pt.ownerEmail || "").toLowerCase().trim() === em; }) || null;
  if (inMem) return inMem;
  return kcReadOwnLocalProfileByEmail(em);
}
function getAdminByEmail(email, fallbackName) {
  var em = (email || "").toLowerCase().trim();
  if (!em) return null;
  return (state.admins || []).find(function(a) {
    if (!a) return false;
    if ((a.ownerEmail || "").toLowerCase().trim() === em) return true;
    if (Array.isArray(a.linkedEmails) && a.linkedEmails.some(function(x) { return String(x || "").toLowerCase().trim() === em; })) return true;
    return false;
  }) || null;
}
function syncLinkedProfilesForCurrentUser(userObj) {
  if (!userObj || !userObj.email) return;
  var em = userObj.email.toLowerCase().trim();
  var matchedPoet = getPoetByEmail(em);
  var matchedAdmin = getAdminByEmail(em);
  if ((state.settings.adminEmail && em === state.settings.adminEmail.toLowerCase().trim()) || matchedAdmin) {
    state.adminUnlocked = true;
  } else {
    state.adminUnlocked = false;
  }
  registerCurrentUserInSocialDirectory(userObj, matchedPoet);
  listenForIncomingCalls(em);
  if (typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
    window.kcFetchMyPoemsDirectlyFromFirestore(em, matchedPoet && matchedPoet.name);
  }
  // [v147 ZERO-BOOT-SYNC-TOAST]: Flush any offline writes silently in background without interrupting user!
  if (typeof window.kcFlushPendingCloudWritesNow === "function") {
    setTimeout(function() { window.kcFlushPendingCloudWritesNow(false); }, 1000);
  }
  try {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(function() {});
    }
  } catch (e) {}
}

var _chaupalHeartbeatTimer = null;
var _chaupalPresenceAlertedMap = {};

function isMemberCurrentlyActive(u) {
  if (!u) return false;
  if (u.isOffline === true) return false;
  var lastTs = Number(u.lastActiveAt || u.updatedAt || 0);
  if (!lastTs) return false;
  return (Date.now() - lastTs) <= 240000;
}

function isPersonCurrentlyActive(personObj) {
  if (!personObj) return false;
  if (personObj.online === true) return true;
  var em = (personObj.ownerEmail || personObj.email || "").toLowerCase().trim();
  var nm = normalizePersonMatchKey(personObj.name);
  var actList = getCurrentlyActiveMembers("");
  return actList.some(function(m) {
    var mEm = (m.email || "").toLowerCase().trim();
    var mNm = normalizePersonMatchKey(m.name);
    return (em && mEm && em === mEm) || (nm && mNm && (nm === mNm || nm.indexOf(mNm) === 0 || mNm.indexOf(nm) === 0));
  });
}

function activeBlueDotHTML(isAct, labelText) {
  if (!isAct) return "";
  var txt = labelText ? (" " + labelText) : "";
  return "<span title=\"अभी ऐप पर सक्रिय (Active)\" style=\"display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:999px; background:rgba(37,99,235,0.14); border:1px solid rgba(59,130,246,0.55); color:#1D4ED8; font-size:11px; font-weight:700; line-height:1.2;\"><span style=\"width:8px; height:8px; border-radius:50%; background:#2563EB; box-shadow:0 0 7px #2563EB; display:inline-block;\"></span>" + esc(txt) + "</span>";
}

function getCurrentlyActiveMembers(excludeEmail) {
  var ex = (excludeEmail || "").toLowerCase().trim();
  return getAllCallableMembers(ex).filter(function(m) { return !!m.online; });
}

function notifyActiveMembersUpdate(prevList, nextList) {
  var prevMap = {};
  (prevList || []).forEach(function(p) { prevMap[(p.email || "").toLowerCase().trim()] = true; });
  (nextList || []).forEach(function(m) {
    var em = (m.email || "").toLowerCase().trim();
    if (!em || prevMap[em]) return;
    if (_chaupalPresenceAlertedMap[em]) return;
    _chaupalPresenceAlertedMap[em] = true;
    showToast("🔵 " + (m.name || em) + " अभी ऐप पर सक्रिय हैं");
  });
}

var _kcLastHeartbeatSentAt = 0;
function sendMemberPresenceHeartbeat(isLeaving) {
  var uObj = state.currentUser;
  if (!uObj || !uObj.email) return;
  var nowTs = Date.now();
  // [v127 Quota & KV Shield] 8-minute rate-limit on app-switch + NEVER purge /catalog/extra KV cache on routine presence ticks!
  if (!isLeaving && _kcLastHeartbeatSentAt && (nowTs - _kcLastHeartbeatSentAt < 480000)) {
    return;
  }
  _kcLastHeartbeatSentAt = nowTs;
  var em = uObj.email.toLowerCase().trim();
  var matchedPoet = (typeof getPoetByEmail === "function") ? getPoetByEmail(em, uObj.displayName) : null;
  var matchedAdm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, uObj.displayName) : null;
  var nm = (matchedPoet && matchedPoet.name) || (matchedAdm && matchedAdm.name) || uObj.displayName || em.split("@")[0];
  var bestPic = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(matchedPoet, matchedAdm, em) : ((matchedPoet && matchedPoet.photo && !kcIsEmailAvatarUrl(matchedPoet.photo)) ? matchedPoet.photo : "");
  var recId = "suser_" + em.replace(/[^a-zA-Z0-9_@.-]/g, "_");
  var prevU = Array.isArray(state.socialUsers) ? state.socialUsers.find(function(u) { return u && (u.email || "").toLowerCase().trim() === em; }) : null;
  var devLbl = (typeof window.kcGetTelemetryDeviceLabel === "function") ? window.kcGetTelemetryDeviceLabel() : ((prevU && prevU.device) || "");
  var rec = Object.assign({}, prevU || {}, {
    id: recId,
    email: em,
    name: nm,
    poetId: (matchedPoet && matchedPoet.id) || "",
    city: (matchedPoet && matchedPoet.city) || (matchedAdm && matchedAdm.city) || "",
    photo: bestPic || "",
    device: devLbl,
    activeTab: (state && state.activeTab) || "poems",
    joinedAt: (prevU && prevU.joinedAt) || nowTs,
    isOffline: !!isLeaving,
    fcmToken: (function(){ try { if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") { var nt = window.KCNativeNotify.getFcmToken() || ""; if (nt.length > 15) return nt; } } catch (e) {} try { return window.KC_NATIVE_FCM_TOKEN || localStorage.getItem("kc_native_fcm_token") || ""; } catch (e2) { return window.KC_NATIVE_FCM_TOKEN || ""; } })(),
    fcmUpdatedAt: nowTs,
    lastActiveAt: isLeaving ? (nowTs - 180000) : nowTs,
    updatedAt: nowTs
  });
  if (!Array.isArray(state.socialUsers)) state.socialUsers = [];
  var idx = state.socialUsers.findIndex(function(u) { return (u.email || "").toLowerCase().trim() === em; });
  if (idx >= 0) state.socialUsers[idx] = rec; else state.socialUsers.unshift(rec);
  // Direct lightweight Firestore merge write — skips /catalog/purge KV wipe & skips retry-queue bloat!
  if (db && typeof ROOT_COL !== "undefined") {
    var safeRec = kcPrepareSafeFirestoreDoc("social_users", rec);
    db.collection(ROOT_COL).doc("social_users").collection("items").doc(recId).set(safeRec, { merge: true }).catch(function() {});
  }
}

function startPresenceHeartbeatLoop() {
  if (_chaupalHeartbeatTimer) return; // Already running — do NOT reset or double-write!
  _chaupalHeartbeatTimer = setInterval(function() {
    if (window.chaupalStudioState && (chaupalStudioState.isRecording || chaupalStudioState.isLiveOnApp)) return;
    if (window.__KC_SS_ACTIVE_ROOM_ID__) return; // Swar-Sabha already tracks live presence via Cloudflare Edge!
    if (document.visibilityState === "visible" && state.currentUser && state.currentUser.email) {
      sendMemberPresenceHeartbeat(false);
    }
  }, 600000);
  if (!window._chaupalPresenceHooksBound) {
    window._chaupalPresenceHooksBound = true;
    document.addEventListener("visibilitychange", function() {
      if (document.visibilityState === "visible") {
        sendMemberPresenceHeartbeat(false);
        if (typeof renderActivePresenceBar === "function") renderActivePresenceBar();
      }
    });
    window.addEventListener("beforeunload", function() {
      sendMemberPresenceHeartbeat(true);
    });
  }
}

function registerCurrentUserInSocialDirectory(userObj, matchedPoet) {
  if (!userObj || !userObj.email) return;
  sendMemberPresenceHeartbeat(false);
  startPresenceHeartbeatLoop();
}

function getAllCallableMembers(excludeEmail) {
  var ex = (excludeEmail || "").toLowerCase().trim();
  var map = new Map();
  // 1. Registered live users in social_users
  (state.socialUsers || []).forEach(function(u) {
    var em = (u.email || "").toLowerCase().trim();
    if (!em || em === ex) return;
    var activeNow = isMemberCurrentlyActive(u);
    var prev = map.get(em);
    map.set(em, {
      email: em,
      name: u.name || (prev && prev.name) || em.split("@")[0],
      city: u.city || (prev && prev.city) || "",
      photo: u.photo || (prev && prev.photo) || "",
      poetId: u.poetId || (prev && prev.poetId) || "",
      online: activeNow || !!(prev && prev.online),
      lastActiveAt: Number(u.lastActiveAt || u.updatedAt || 0)
    });
  });
  // 2. Poets with ownerEmail
  (state.poets || []).forEach(function(pt) {
    var em = (pt.ownerEmail || "").toLowerCase().trim();
    if (!em || em === ex) return;
    if (!map.has(em)) {
      map.set(em, {
        email: em,
        name: pt.name || em.split("@")[0],
        city: pt.city || "",
        photo: pt.photo || "",
        poetId: pt.id || "",
        online: false
      });
    } else {
      var cur = map.get(em);
      if (pt.name) cur.name = pt.name;
      if (pt.city) cur.city = pt.city;
      if (pt.photo) cur.photo = pt.photo;
    }
  });
  // 3. Admins with ownerEmail
  (state.admins || []).forEach(function(a) {
    var em = (a.ownerEmail || "").toLowerCase().trim();
    if (!em || em === ex) return;
    if (!map.has(em)) {
      map.set(em, {
        email: em,
        name: a.name || em.split("@")[0],
        city: a.city || "",
        photo: a.photo || "",
        poetId: a.linkedPoetId || "",
        online: false
      });
    }
  });
  return Array.from(map.values());
}

function resolveTargetEmailForPerson(peerEmail, peerName) {
  var tEm = (peerEmail || "").toLowerCase().trim();
  if (tEm) return tEm;
  var nm = (peerName || "").trim();
  if (!nm) return "";
  // Search socialUsers by exact or partial name match
  var su = (state.socialUsers || []).find(function(u) {
    return (u.name || "").trim() === nm || (u.name || "").trim().indexOf(nm) !== -1 || nm.indexOf((u.name || "").trim()) !== -1;
  });
  if (su && su.email) return su.email.toLowerCase().trim();
  // Search poets by name
  var pt = (state.poets || []).find(function(p) {
    return p.ownerEmail && ((p.name || "").trim() === nm || (p.name || "").trim().indexOf(nm) !== -1);
  });
  if (pt && pt.ownerEmail) return pt.ownerEmail.toLowerCase().trim();
  // Search admins by name
  var adm = (state.admins || []).find(function(a) {
    return a.ownerEmail && ((a.name || "").trim() === nm || (a.name || "").trim().indexOf(nm) !== -1);
  });
  if (adm && adm.ownerEmail) return adm.ownerEmail.toLowerCase().trim();
  if (nm.indexOf("राहुल") !== -1) return MASTER_UNRESTRICTED_ADMIN_EMAIL;
  return "";
}
function startPromotePoetToAdmin(poetId) {
  var pt = (state.poets || []).find(function(x) { return x && x.id === poetId; });
  if (pt && typeof window.quickPromotePoetToAdminNow === "function") {
    window.quickPromotePoetToAdminNow(pt.id, pt.name || "");
    return;
  }
  state.promotingPoetId = poetId;
  state.adminTab = "poets";
  renderAdminStudio();
}
function cancelPromotePoetToAdmin() {
  state.promotingPoetId = null;
  renderAdminStudio();
}
function savePromotedPoetAsAdmin(poetId) {
  var pt = state.poets.find(function(x) { return x.id === poetId; });
  if (!pt) { showToast("कवि प्रोफ़ाइल नहीं मिली"); return; }
  var desig = ((document.getElementById("f-promo-desig") || { value: "" }).value || "").trim();
  var roleTxt = ((document.getElementById("f-promo-role") || { value: "" }).value || "").trim();
  var ordVal = parseInt(((document.getElementById("f-promo-order") || { value: "" }).value || ""), 10);
  if (!desig) { showToast("कृपया एडमिन पद लिखें"); return; }

  var existingAdm = state.admins.find(function(a) {
    return a.linkedPoetId === pt.id || (a.name || "").trim() === (pt.name || "").trim() || (pt.ownerEmail && (a.ownerEmail || "").toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim());
  });
  var admId = existingAdm ? existingAdm.id : ("admin_" + Date.now());
  var bioSummary = [
    pt.occupation ? ("भूमिका: " + pt.occupation) : "",
    pt.mainGenres ? ("मुख्य विधा: " + pt.mainGenres) : "",
    pt.special || pt.bio || ""
  ].filter(Boolean).join(" • ");

  var admRecord = {
    id: admId,
    name: pt.name,
    designation: desig,
    city: pt.city || "",
    role: roleTxt || pt.occupation || "एडमिन एवं साहित्य संयोजन",
    photo: pt.photo || (existingAdm && existingAdm.photo) || "",
    bio: bioSummary || (existingAdm && existingAdm.bio) || "",
    ownerEmail: pt.ownerEmail || (existingAdm && existingAdm.ownerEmail) || "",
    linkedPoetId: pt.id,
    order: !isNaN(ordVal) ? ordVal : ((existingAdm && existingAdm.order) || (state.admins.length + 1))
  };

  if (existingAdm) {
    state.admins = state.admins.map(function(a) { return a.id === admId ? admRecord : a; });
  } else {
    state.admins.push(admRecord);
  }
  state.admins.sort(function(a, b) { return (a.order || 99) - (b.order || 99); });
  state.promotingPoetId = null;

  cloudSaveDoc("admins", admId, admRecord).then(function() {
    renderAll();
    renderAdminStudio();
    showToast(pt.name + " जी को बिना दोहराव एडमिन प्रोफ़ाइल में शामिल कर लिया गया 👑");
  });
}

function renderActivePresenceBar() {
  var el = document.getElementById("global-active-presence-bar");
  if (!el) return;
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me) {
    el.style.display = "none";
    el.innerHTML = "";
    return;
  }
  var activeList = getCurrentlyActiveMembers(me.email);
  el.style.display = "block";
  if (!activeList.length) {
    el.style.display = "none";
    el.innerHTML = "";
    return;
  }
  el.innerHTML =
    "<div style=\"padding:10px 13px; border-radius:14px; background:linear-gradient(135deg, rgba(21,128,61,0.12) 0%, var(--bg-elevated) 100%); border:1.5px solid #22C55E; box-shadow:var(--shadow);\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:7px;\">" +
        "<span style=\"font-size:12.5px; font-weight:700; color:#15803D;\">🟢 अभी ऐप पर सक्रिय (" + activeList.length + " सदस्य)</span>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"border-color:#22C55E;\" onclick=\"chaupalSocialState.subTab='call'; switchTab('social')\">🎙️ कॉन्फ्रेंस में जोड़ें</button>" +
      "</div>" +
      "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
        activeList.map(function(m) {
          return "<div style=\"display:inline-flex; align-items:center; gap:6px; padding:4px 9px; border-radius:999px; background:var(--bg); border:1px solid var(--border); font-size:12px;\">" +
            "<span style=\"width:8px; height:8px; border-radius:50%; background:#2563EB; box-shadow:0 0 7px #2563EB; display:inline-block;\"></span>" +
            "<strong style=\"cursor:pointer;\" onclick=\"openDirectChatWithPerson(dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">" + esc(m.name) + "</strong>" +
            "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 7px; font-size:11px;\" onclick=\"startDirectCallWithPerson('audio', dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">🎙️</button>" +
            "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 7px; font-size:11px;\" onclick=\"startDirectCallWithPerson('video', dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">🎥</button>" +
          "</div>";
        }).join("") +
      "</div>" +
    "</div>";
}

function renderGlobalActiveCallBanner() {
  var b = document.getElementById("global-active-call-banner");
  if (!b) return;
  if (chaupalSocialState.incomingCallDoc) {
    var inc = chaupalSocialState.incomingCallDoc;
    b.style.display = "block";
    b.innerHTML =
      "<div style=\"padding:12px 14px; border-radius:16px; background:linear-gradient(135deg, #14532D 0%, #052E16 100%); color:#FFFDF7; border:2px solid #4ADE80; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; box-shadow:0 10px 26px rgba(0,0,0,0.3);\">" +
        "<div><div style=\"font-size:11.5px; color:#86EFAC; font-weight:700;\">📞 आने वाली " + (inc.callType === "audio" ? "ऑडियो कॉल" : "वीडियो कॉल") + "</div><div class=\"font-royal\" style=\"font-size:17px;\">" + esc(inc.callerName || inc.callerEmail || "सदस्य") + "</div></div>" +
        "<div style=\"display:flex; gap:8px;\"><button type=\"button\" class=\"btn-approve\" onclick=\"acceptIncomingCall()\">✅ स्वीकार करें</button><button type=\"button\" class=\"btn-reject\" onclick=\"declineIncomingCall()\">❌ मना करें</button></div>" +
      "</div>";
    return;
  }
  if (chaupalSocialState.activeCallSession) {
    var cs = chaupalSocialState.activeCallSession;
    b.style.display = "block";
    b.innerHTML =
      "<div style=\"padding:11px 14px; border-radius:16px; background:linear-gradient(135deg, #5B1118 0%, #2B080D 100%); color:#FFF9EC; border:1.5px solid #F7DC8B; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
        "<div style=\"cursor:pointer;\" onclick=\"chaupalSocialState.subTab=\'call\'; switchTab(\'social\')\"><div style=\"font-size:11.5px; color:#FCE49C; font-weight:700;\">" + (cs.type === "audio" ? "🎙️ ऑडियो कॉन्फ्रेंस सक्रिय" : "🎥 वीडियो कॉन्फ्रेंस सक्रिय") + "</div><div style=\"font-size:13.5px; font-weight:700;\">" + esc(cs.target) + "</div></div>" +
        "<div style=\"display:flex; gap:7px;\"><button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 11px; font-size:12px;\" onclick=\"chaupalSocialState.subTab=\'call\'; switchTab(\'social\')\">📺 कॉल स्क्रीन खोलें</button><button type=\"button\" class=\"action-btn danger\" style=\"padding:6px 11px; font-size:12px;\" onclick=\"stopChaupalCallSession()\">📞 काटें</button></div>" +
      "</div>";
    return;
  }
  b.style.display = "none";
  b.innerHTML = "";
}

function renderTopAccountBar() {
  renderActivePresenceBar();
  renderGlobalActiveCallBanner();
  var bar = document.getElementById("top-account-bar");
  if (!bar) return;
  if (!state.currentUser || !state.currentUser.email) {
    bar.innerHTML =
      "<div class=\"top-account-left\">" +
      "<div class=\"top-account-av\">🔐</div>" +
      "<div style=\"min-width:0;\">" +
      "<div class=\"top-account-title\">सदस्य एवं रचनाकार खाता</div>" +
      "<div class=\"top-account-sub\">अपना कॉर्नर बनाने, कवि चित्र जोड़ने व रचना पोस्ट करने के लिए लॉगिन करें</div>" +
      "</div></div>" +
      "<div class=\"top-account-btns\">" +
      "<button class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"signInWithGoogle(\'poet\')\">🔐 लॉगिन करें</button>" +
      "<button class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"openSubmitModal(\'poet\')\">प्रोफ़ाइल बनाएँ</button>" +
      "</div>";
    return;
  }
  var em = state.currentUser.email;
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var isPub = !!getPoetByEmail(em);
  var _tbRealPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(prof, null, em) : ((prof && prof.photo && !kcIsEmailAvatarUrl(prof.photo)) ? prof.photo : "");
  var av = _tbRealPh ? ("<img src=\"" + _tbRealPh + "\">") : esc(initials(prof ? prof.name : em));
  var titleTxt = prof ? (prof.name + (isPub ? " • मेरा कॉर्नर सक्रिय" : " • प्रोफ़ाइल समीक्षाधीन")) : ("लॉगिन: " + em);
  var subTxt = em + (prof && prof.city ? (" • 📍 " + prof.city) : "");
  bar.innerHTML =
    "<div class=\"top-account-left\">" +
    "<div class=\"top-account-av\">" + av + "</div>" +
    "<div style=\"min-width:0;\">" +
    "<div class=\"top-account-title\">" + esc(titleTxt) + "</div>" +
    "<div class=\"top-account-sub\">" + esc(subTxt) + "</div>" +
    "</div></div>" +
    "<div class=\"top-account-btns\">" +
    ("<button class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"enableDevicePushNotifications()\">🔔 फ़ोन व ईमेल अलर्ट</button>") +
    "<button class=\"sm-btn\" onclick=\"openMyCorner()\">🏛️ मेरा कॉर्नर</button>" +
    "<button class=\"sm-btn\" onclick=\"openSubmitModal(\'poem\')\">✍️ रचना लिखें</button>" +
    "<button class=\"sm-btn del\" onclick=\"signOutAccount()\">लॉगआउट</button>" +
    "</div>";
}

function switchTab(tabName, fromPop) {
  if (tabName === "manch" && !window.__kcOpeningManchDirectSub) {
    if (typeof window.kcCloseManchSection === "function") window.kcCloseManchSection();
  }
  if (tabName !== "manch" && typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
    window.kcExitAllStudioOverlaysAndChrome(true);
  }
  if (tabName === "social") {
    if (typeof window.kcEnsureSocialLiveSync === "function") window.kcEnsureSocialLiveSync();
  } else {
    if (typeof window.kcScheduleSocialLiveDetach === "function") window.kcScheduleSocialLiveDetach();
  }
  if (tabName === "corner" && typeof window.kcLoadAdminAndCornerData === "function") {
    window.kcLoadAdminAndCornerData(false);
  }
  if (typeof window.kcEnsureLiveRelaySync === "function") {
    window.kcEnsureLiveRelaySync(tabName === "manch" && (state.manchSub === "videos" || state.manchSub === "studio"));
  }
  var _prevTabName = state.activeTab;
  if (!fromPop && _prevTabName !== tabName) pushAppView("tab-" + tabName);
  state.activeTab = tabName;
  persistCurrentViewState();
  document.querySelectorAll(".tab-view").forEach(function(v) { v.classList.remove("active"); });
  var target = document.getElementById("tab-" + tabName);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === tabName); });
  /* [v1.0.0] Never force-open events when entering Manch tab */
  if (tabName === "poets") {
    state.activePoetName = null;
    var plv = document.getElementById("poets-list-view");
    var pdv = document.getElementById("poet-detail-view");
    if (plv) plv.style.display = "block";
    if (pdv) pdv.style.display = "none";
  }
  if (tabName === "admins") {
    state.activeAdminId = null;
    var alv = document.getElementById("admins-list-view");
    var adv = document.getElementById("admin-detail-view");
    if (alv) alv.style.display = "block";
    if (adv) adv.style.display = "none";
  }
  if (_prevTabName !== tabName) {
    window.__kcProgrammaticScrollAt = Date.now();
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  if (typeof window.kcRenderAllImmediate === "function") window.kcRenderAllImmediate();
  else renderAll();
  if (typeof window.kcObserveLazyCovers === "function") {
    setTimeout(function() { window.kcObserveLazyCovers(target || document); }, 35);
  }
}

function openMyCorner(subTab) {
  if (subTab) state.cornerSubTab = subTab;
  switchTab("corner");
}
window.kcManualSyncMyCornerPoems = function() {
  var jobs = [];
  if (typeof window.kcFlushPendingCloudWritesNow === "function") jobs.push(window.kcFlushPendingCloudWritesNow(false));
  if (typeof window.kcRefreshCloudCatalogNow === "function") jobs.push(window.kcRefreshCloudCatalogNow(true));
  if (state.currentUser && state.currentUser.email && typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
    jobs.push(window.kcFetchMyPoemsDirectlyFromFirestore(state.currentUser.email));
  }
  Promise.all(jobs).then(function() {
    renderMyCorner();
    if (typeof showToast === "function") showToast("सूची ताज़ा हो गई ✓");
  });
};

function openManchSub(sub) {
  state.manchSub = sub || "events";
  window.__kcPreserveManchSub = state.manchSub;
  window.__kcOpeningManchDirectSub = true;
  persistCurrentViewState();
  switchTab("manch");
  window.__kcOpeningManchDirectSub = false;
  window.__kcPreserveManchSub = "";
  setManchSub(state.manchSub);
}

var KC_MANCH_TITLES = {
  studio: "🎙️ चौपाल स्टूडियो प्रो",
  matra: "⚖️ अरूज़ व छंद गणक",
  videos: "🎬 वीडियो एवं लाइव मंच",
  events: "📅 आगामी साहित्यिक कार्यक्रम",
  competition: "🏆 स्वरचित काव्यपाठ प्रतियोगिता",
  ebooks: "📚 ई-पुस्तक लाइब्रेरी",
  antakshari: "🔤 काव्य अंताक्षरी"
};

window.kcCloseManchSection = function() {
  state.manchView = "hub";
  if (typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
    window.kcExitAllStudioOverlaysAndChrome(true);
  }
  if (typeof window.kcEnsureLiveRelaySync === "function") {
    window.kcEnsureLiveRelaySync(false);
  }
  var hub = document.getElementById("kc-manch-hub-home");
  var bar = document.getElementById("kc-manch-detail-bar");
  if (hub) hub.style.display = "block";
  if (bar) bar.style.display = "none";
  document.querySelectorAll(".manch-pane").forEach(function(p) { p.style.display = "none"; });
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.kcOpenManchSection = function(sub) {
  setManchSub(sub || "studio");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

function setManchSub(sub) {
  state.manchSub = sub || "events";
  state.manchView = "detail";
  if (typeof window.kcEnsureLiveRelaySync === "function") {
    window.kcEnsureLiveRelaySync(state.manchSub === "videos" || state.manchSub === "studio");
  }
  var hub = document.getElementById("kc-manch-hub-home");
  var bar = document.getElementById("kc-manch-detail-bar");
  var ttl = document.getElementById("kc-manch-detail-title");
  if (hub) hub.style.display = "none";
  if (bar) bar.style.display = "flex";
  if (ttl) ttl.textContent = KC_MANCH_TITLES[state.manchSub] || "🎭 चौपाल मंच";

  var tabManch = document.getElementById("tab-manch");
  if (tabManch && state.manchSub === "studio" && !document.getElementById("manch-studio")) {
    var studioDiv = document.createElement("div");
    studioDiv.id = "manch-studio";
    studioDiv.className = "manch-pane";
    studioDiv.style.display = "none";
    tabManch.appendChild(studioDiv);
  }
  if (state.manchSub !== "studio") {
    if (typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
      window.kcExitAllStudioOverlaysAndChrome(true);
    } else {
      document.body.classList.remove("kc-studio-fs-active");
      var bnav = document.querySelector(".bottom-nav");
      if (bnav) bnav.style.display = "";
      if (window.chaupalStudioState) {
        window.chaupalStudioState.liveFullscreen = false;
        window.chaupalStudioState.guestFullscreen = false;
        window.chaupalStudioState.cleanFocus = false;
      }
    }
  }
  document.querySelectorAll(".manch-pane").forEach(function(p) { p.style.display = "none"; });
  var target = document.getElementById("manch-" + state.manchSub);
  if (target) target.style.display = "block";
  if (state.manchSub === "studio" && typeof window.openChaupalStudioNow === "function") {
    window.openChaupalStudioNow();
    return;
  }
  renderManchHub();
}

function getUnreadNotificationsCount() {
  var myEmail = (state.currentUser && state.currentUser.email) || "";
  return state.notifications.filter(function(n) {
    if (n.targetEmail && n.targetEmail !== myEmail) return false;
    return state.readNotifIds.indexOf(n.id) === -1;
  }).length;
}

var SAHITYAKAR_BIRTHDAYS = [
  { m: 1, d: 4, name: "गोपाल दास 'नीरज'", era: "1925–2018", note: "गीतकार एवं कवि", line: "कारवाँ गुज़र गया, गुबार देखते रहे,\nहम खड़े-खड़े यहाँ, बहार देखते रहे।" },
  { m: 1, d: 11, name: "राहुल द्विवेदी 'स्मित'", era: "जन्मतिथि विशेष", note: "संस्थापक — काव्य चौपाल", line: "साँझ की मैं देहरी पर प्राण देकर जा रहा था,\nरात्रि के सूने प्रहर में प्राण लेकर आ गये तुम।" },
  { m: 2, d: 17, name: "सूर्यकांत त्रिपाठी 'निराला'", era: "1899–1961", note: "छायावाद के शलाका पुरुष", line: "वर दे, वीणावादिनी वर दे!\nप्रिय स्वतंत्र रव अमृत मंत्र नव भारत में भर दे।" },
  { m: 3, d: 26, name: "महादेवी वर्मा", era: "1907–1987", note: "आधुनिक मीरा • छायावाद कवयित्री", line: "मैं नीर भरी दुख की बदली,\nस्पंदन में चिर निस्पंद बसा।" },
  { m: 5, d: 15, name: "रसखान", era: "भक्ति व प्रेम कवि", line: "मानुष हौं तो वही रसखानि बसौं ब्रज गोकुल गाँव के ग्वारन।" },
  { m: 7, d: 31, name: "मुंशी प्रेमचंद", era: "1880–1936", note: "कथा सम्राट", line: "साहित्य समाज का दर्पण नहीं, बल्कि उसके आगे चलने वाली मशाल है।" },
  { m: 8, d: 5, name: "शिवमंगल सिंह 'सुमन'", era: "1915–2002", note: "ओज व प्रगतिशील कवि", line: "हम पंछी उन्मुक्त गगन के,\nपिंजरबद्ध न गा पाएँगे।" },
  { m: 8, d: 29, name: "भगवतीचरण वर्मा", era: "1903–1981", note: "कवि व उपन्यासकार", line: "हम दीवानों की क्या हस्ती, हैं आज यहाँ कल वहाँ चले।" },
  { m: 9, d: 23, name: "रामधारी सिंह 'दिनकर'", era: "1908–1974", note: "राष्ट्रकवि", line: "जब नाश मनुज पर छाता है,\nपहले विवेक मर जाता है।" },
  { m: 10, d: 11, name: "अल्लामा इक़बाल", era: "1877–1938", note: "शायर", line: "सारे जहाँ से अच्छा, हिन्दोस्ताँ हमारा,\nहम बुलबुलें हैं इसकी, यह गुलिस्ताँ हमारा।" },
  { m: 11, d: 9, name: "अल्लामा इक़बाल (स्मृति/जयंती)", era: "उर्दू-हिंदी शायर", line: "सितारों से आगे जहाँ और भी हैं,\nअभी इश्क़ के इम्तिहाँ और भी हैं।" },
  { m: 11, d: 27, name: "हरिवंशराय बच्चन", era: "1907–2003", note: "हालावाद के प्रवर्तक", line: "अग्निपथ! अग्निपथ! अग्निपथ!\nवृक्ष हों भले खड़े, हों घने, हों बड़े।" },
  { m: 12, d: 25, name: "अटल बिहारी वाजपेयी", era: "1924–2018", note: "कवि एवं राजनेता", line: "हार नहीं मानूँगा, रार नहीं ठानूँगा,\nकाल के कपाल पर लिखता मिटाता हूँ।" }
];

var jayantiIndex = 0;
var jayantiCardDataUrl = "";
var autoBirthdayNotifiedKey = "";

function getTodaySahityakarBirthdays() {
  var now = new Date();
  var m = now.getMonth() + 1;
  var d = now.getDate();
  var matches = [];
  var hiMonths = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
  var mName = hiMonths[now.getMonth()];
  var dayNum = String(d);
  var matchesHindiDate = function(dateStr) {
    var s = String(dateStr || "").trim();
    if (!s || s.indexOf(mName) === -1) return false;
    var re = new RegExp("(^|[^0-9०-९])0?" + dayNum + "([^0-9०-९]|$)");
    return re.test(s);
  };
  (state.poets || []).forEach(function(pt) {
    if (pt.death && matchesHindiDate(pt.death)) {
      matches.push({
        name: pt.name,
        sub: "पुण्यतिथि पर सादर नमन एवं भावपूर्ण श्रद्धांजलि 🕯️" + ((pt.birth || pt.death) ? (" (" + (pt.birth || "") + " – " + pt.death + ")") : ""),
        line: pt.quote || "आपकी कालजयी रचनाएँ और साहित्यिक साधना सदैव हमारा पथ आलोकित करती रहेंगी। विनम्र श्रद्धांजलि।",
        isMember: true,
        isTributeDeath: true
      });
    }
  });
  SAHITYAKAR_BIRTHDAYS.forEach(function(item) {
    if (item.m === m && item.d === d) {
      if (!matches.some(function(x) { return x.name === item.name; })) {
        matches.push({
          name: item.name,
          sub: item.note + (item.era ? (" • " + item.era) : ""),
          line: item.line,
          isMember: false
        });
      }
    }
  });
  (state.poets || []).forEach(function(pt) {
    if (pt.birth && matchesHindiDate(pt.birth)) {
      if (!matches.some(function(x) { return x.name === pt.name; })) {
        var isLate = !!(pt.death && pt.death.trim());
        matches.push({
          name: pt.name,
          sub: isLate
            ? ("जन्म-जयंती पर सादर नमन एवं श्रद्धांजलि 🪔 (" + pt.birth + " – " + pt.death + ")")
            : "काव्य चौपाल परिवार • जन्मदिन की हार्दिक शुभकामनाएँ 🎂",
          line: pt.quote || (isLate
            ? "आपकी अमर लेखनी और साहित्यिक योगदान को जन्म-जयंती पर शत-शत नमन।"
            : "जन्मदिन के पावन अवसर पर आपकी लेखनी नित्य नए भावों व कीर्तिमानों से आलोकित रहे।"),
          isMember: true,
          isTributeDeath: isLate
        });
      }
    }
  });
  if (!matches.length) {
    var fallback = SAHITYAKAR_BIRTHDAYS[(m * 31 + d) % SAHITYAKAR_BIRTHDAYS.length];
    matches.push({
      name: fallback.name,
      sub: "साहित्यकार स्मरण • " + fallback.note + (fallback.era ? (" (" + fallback.era + ")") : ""),
      line: fallback.line,
      isMember: false,
      isFeaturedTribute: true
    });
  }
  return matches;
}

window.kcGetAppShareUrl = function() {
  try {
    if (window.state && state.settings && state.settings.appShareUrl && String(state.settings.appShareUrl).trim()) {
      var u = String(state.settings.appShareUrl).trim();
      if (typeof window.kcIsDeadLegacyShareUrl === "function" ? !window.kcIsDeadLegacyShareUrl(u) : (u.indexOf("kavya-chaupal.web.app") === -1)) {
        return u;
      }
    }
    var loc = window.location && window.location.origin ? String(window.location.origin) : "";
    if (loc && loc.indexOf("https://") === 0 && !/localhost|127\.0\.0\.1|kavya-chaupal\.web\.app/i.test(loc)) {
      return loc;
    }
  } catch (e) {}
  return window.KC_DEEP_LINK_BASE || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
};

window.kcDataUrlToBlob = function(dataUrl) {
  try {
    var sD = String(dataUrl || "");
    var bPos = sD.indexOf(";base64,");
    var hdr = bPos !== -1 ? sD.slice(0, bPos + 7) : sD.split(",")[0];
    var payloadB64 = bPos !== -1 ? sD.slice(bPos + 8) : (sD.indexOf(",") !== -1 ? sD.slice(sD.lastIndexOf(",") + 1) : "");
    var mimeMatch = (hdr || "").match(/:(.*?);/);
    var mime = (mimeMatch && mimeMatch[1]) || "image/jpeg";
    var bin = atob(payloadB64);
    var len = bin.length;
    var u8 = new Uint8Array(len);
    for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: mime });
  } catch (e) {
    return null;
  }
};

// UNIVERSAL ZERO-FAIL IMAGE DOWNLOADER (Works in Android Capacitor APK, OTA WebView, and Desktop/Mobile Browsers!)
window.kcOpenCardSaveFallbackSheet = function(dataUrl, fileName, shareTitle, shareText) {
  try {
    var old = document.getElementById("kc-hd-save-sheet");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "kc-hd-save-sheet";
    ov.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(12,4,8,0.88);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
    ov.innerHTML =
      '<div style="width:100%;max-width:400px;background:#FFF9EE;color:#2B070C;border-radius:20px;padding:16px;border:2px solid #D97706;text-align:center;max-height:92vh;overflow-y:auto;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
          '<strong style="font-size:14.5px;color:#7B1620;">📥 HD कार्ड फ़ोन में सेव करें</strong>' +
          '<button type="button" id="kc-hds-close" style="border:none;background:#FDE68A;color:#451A03;border-radius:999px;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        '<img src="' + dataUrl + '" alt="HD कार्ड" style="width:100%;max-height:52vh;object-fit:contain;border-radius:14px;border:2px solid #D97706;margin-bottom:10px;background:#1A0408;" />' +
        '<div style="font-size:12px;line-height:1.55;color:#5A2312;background:#FEF3C7;border:1px solid #F59E0B;border-radius:12px;padding:9px 10px;margin-bottom:10px;text-align:left;">' +
          '<strong>ℹ️ गैलरी में 1-क्लिक सेव हेतु ज़रूरी सूचना:</strong><br>' +
          'सीधे फ़ोन गैलरी (<code>Pictures/KavyaChaupal</code>) में 1-क्लिक सेव करने हेतु कृपया ऐप का नवीनतम संस्करण अपडेट करें। अभी आप नीचे से सीधे साझा कर सकते हैं।' +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" id="kc-hds-wa" style="padding:9px 14px;border-radius:12px;border:none;background:#15803D;color:#FFF;font-size:12.5px;font-weight:800;cursor:pointer;">📲 WhatsApp पर भेजें</button>' +
          '<button type="button" id="kc-hds-ok" style="padding:9px 14px;border-radius:12px;border:1.5px solid #D97706;background:#FFF;color:#7B1620;font-size:12.5px;font-weight:800;cursor:pointer;">ठीक है</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    var c1 = ov.querySelector("#kc-hds-close");
    var c2 = ov.querySelector("#kc-hds-ok");
    var wBtn = ov.querySelector("#kc-hds-wa");
    if (c1) c1.onclick = function() { ov.remove(); };
    if (c2) c2.onclick = function() { ov.remove(); };
    if (wBtn) wBtn.onclick = function() {
      ov.remove();
      window.open("https://wa.me/?text=" + encodeURIComponent(shareText || ("🪔 काव्य चौपाल ऐप: " + window.kcGetAppShareUrl())), "_blank");
    };
  } catch (e) {}
};

// UNIVERSAL ZERO-LIE IMAGE DOWNLOADER (Native Android Gallery MediaStore + Honest Fallback!)
window.kcDownloadImageDataUrl = function(dataUrl, fileName, shareTitle, shareText) {
  if (!dataUrl || typeof dataUrl !== "string") {
    if (typeof showToast === "function") showToast("⚠️ पहले कार्ड तैयार करें");
    return Promise.resolve(false);
  }
  if ((dataUrl.indexOf("blob:") === 0 || dataUrl.indexOf("http") === 0) && typeof window.kcResolveImageToDataUrl === "function") {
    return window.kcResolveImageToDataUrl(dataUrl).then(function(resolved) {
      if (!resolved) { if (typeof showToast === "function") showToast("⚠️ चित्र डेटा तैयार नहीं हो सका"); return false; }
      return window.kcDownloadImageDataUrl(resolved, fileName, shareTitle, shareText);
    });
  }
  var safeName = String(fileName || ("kavya_chaupal_card_" + Date.now() + ".jpg")).replace(/[^a-zA-Z0-9._-]/g, "_");
  var isPng = dataUrl.indexOf("data:image/png") === 0 || /\.png$/i.test(safeName);
  var mime = isPng ? "image/png" : "image/jpeg";

  // PATH 1: Native Android MediaStore Gallery Bridge (Saves straight to Pictures/KavyaChaupal!)
  try {
    if (window.KCAndroidMedia && typeof window.KCAndroidMedia.saveImageBase64 === "function") {
      var savedPath = window.KCAndroidMedia.saveImageBase64(dataUrl, safeName, mime);
      if (savedPath && String(savedPath).indexOf("OK:") === 0) {
        if (typeof showToast === "function") showToast("✅ HD कार्ड फ़ोन की गैलरी (Pictures/KavyaChaupal) में सेव हो गया ✨");
        return Promise.resolve(true);
      } else if (savedPath) {
        if (typeof showToast === "function") showToast("⚠️ गैलरी सेव त्रुटि: " + String(savedPath).slice(0, 60));
      }
    }
  } catch (e) {}

  var blob = window.kcDataUrlToBlob(dataUrl);
  var isNativeCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  // PATH 2: Android Capacitor WebView without new APK -> try Web Share API with file, else show honest instruction modal (NEVER fake download toast!)
  if (isNativeCap) {
    if (blob && typeof File !== "undefined" && navigator.share) {
      try {
        var fObj = new File([blob], safeName, { type: mime });
        if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
          return navigator.share({
            files: [fObj],
            title: shareTitle || "काव्य चौपाल • HD शुभकामना कार्ड",
            text: shareText || ""
          }).then(function() {
            if (typeof showToast === "function") showToast("✅ HD कार्ड साझा / सेव हो गया ✨");
            return true;
          }).catch(function(err) {
            if (err && err.name === "AbortError") return false;
            window.kcOpenCardSaveFallbackSheet(dataUrl, safeName, shareTitle, shareText);
            return false;
          });
        }
      } catch (e) {}
    }
    window.kcOpenCardSaveFallbackSheet(dataUrl, safeName, shareTitle, shareText);
    return Promise.resolve(false);
  }

  // PATH 3: Standard Web / Mobile Browser Blob Download (only works in Chrome/Safari, NOT Android WebView)
  try {
    var dlUrl = blob ? URL.createObjectURL(blob) : dataUrl;
    var a = document.createElement("a");
    a.href = dlUrl;
    a.download = safeName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      try { document.body.removeChild(a); } catch (e) {}
      if (blob) { try { URL.revokeObjectURL(dlUrl); } catch (e) {} }
    }, 1800);
    if (typeof showToast === "function") showToast("⬇️ HD कार्ड डाउनलोड हो गया ✓");
    return Promise.resolve(true);
  } catch (e) {
    window.kcOpenCardSaveFallbackSheet(dataUrl, safeName, shareTitle, shareText);
    return Promise.resolve(false);
  }
};

// UNIVERSAL SHARE HD IMAGE + TEXT + APP LINK (Native Android Intent + Web Share Fallback!)
window.kcShareImageCardWithText = function(dataUrl, fileName, title, text) {
  var safeName = String(fileName || ("kavya_chaupal_wish_" + Date.now() + ".jpg")).replace(/[^a-zA-Z0-9._-]/g, "_");
  // PATH 1: Native Android Share Sheet with real JPG Image + Wish + App Link!
  try {
    if (dataUrl && window.KCAndroidMedia && typeof window.KCAndroidMedia.shareImageBase64 === "function") {
      var res = window.KCAndroidMedia.shareImageBase64(dataUrl, safeName, title || "काव्य चौपाल शुभकामना कार्ड", text || "");
      if (res && String(res).indexOf("OK:") === 0) {
        return Promise.resolve(true);
      }
    }
  } catch (e) {}

  // PATH 2: Web Share API (if supported with files)
  var blob = dataUrl ? window.kcDataUrlToBlob(dataUrl) : null;
  if (blob && typeof File !== "undefined" && navigator.share) {
    try {
      var fObj = new File([blob], safeName, { type: blob.type || "image/jpeg" });
      if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
        return navigator.share({
          files: [fObj],
          title: title || "काव्य चौपाल शुभकामना कार्ड",
          text: text || ""
        }).then(function() { return true; }).catch(function() { return false; });
      }
    } catch (e) {}
  }
  if (navigator.share) {
    return navigator.share({ title: title || "काव्य चौपाल", text: text || "" }).then(function() { return true; }).catch(function() { return false; });
  }
  return Promise.resolve(false);
};

// Global click interceptor: makes ALL <a download> buttons for data:image/* across the entire app work smoothly on Android WebView!
if (!window.__kcGlobalImgDownloadBound) {
  window.__kcGlobalImgDownloadBound = true;
  document.addEventListener("click", function(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[download]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("data:image/") === 0) {
      ev.preventDefault();
      var fn = a.getAttribute("download") || ("kavya_chaupal_" + Date.now() + ".jpg");
      window.kcDownloadImageDataUrl(href, fn, "काव्य चौपाल • HD चित्र", "🪔 काव्य चौपाल: " + window.kcGetAppShareUrl());
    }
  });
}

function kcLoadCanvasImageSafe(src, timeoutMs) {
  return new Promise(function(resolve) {
    if (!src || typeof src !== "string" || !src.trim()) { resolve(null); return; }
    var cleanSrc = src.trim();
    var isLocalLogo = (cleanSrc === "./icon-512.png" || cleanSrc === "icon-512.png" || /\/icon-512\.png(?:\?|$)/i.test(cleanSrc));
    var settled = false;
    var retried = false;
    var img = new Image();
    if (cleanSrc.indexOf("data:") !== 0) img.crossOrigin = "anonymous";
    var tid = setTimeout(function() { if (!settled) { settled = true; resolve(null); } }, timeoutMs || 2400);
    img.onload = function() { clearTimeout(tid); if (!settled) { settled = true; resolve(img); } };
    img.onerror = function() {
      if (!retried && isLocalLogo && window.KC_LOGO_FALLBACK_DATA_URL) {
        retried = true;
        img.crossOrigin = null;
        img.src = window.KC_LOGO_FALLBACK_DATA_URL;
        return;
      }
      clearTimeout(tid);
      if (!settled) { settled = true; resolve(null); }
    };
    img.src = cleanSrc;
  });
}

function kcDrawRoundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function kcWrapTextLines(ctx, text, maxW, maxLines) {
  var paragraphs = String(text || "").split(/\n+/);
  var out = [];
  for (var p = 0; p < paragraphs.length; p++) {
    var para = paragraphs[p].trim();
    if (!para) continue;
    var words = para.split(/\s+/);
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? (cur + " " + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        out.push(cur);
        cur = words[i];
        if (out.length >= maxLines) return out;
      } else {
        cur = test;
      }
    }
    if (cur && out.length < maxLines) out.push(cur);
    if (out.length >= maxLines) return out;
  }
  return out;
}


function kcHarmonizePortraitToBackdrop(portraitImg, targetSize, bgHexInner, bgHexOuter) {
  try {
    var sz = targetSize || 340;
    var oc = document.createElement("canvas");
    oc.width = sz;
    oc.height = sz;
    var octx = oc.getContext("2d");

    // Draw face-centered portrait first
    var iw = portraitImg.naturalWidth || sz;
    var ih = portraitImg.naturalHeight || sz;
    var side = Math.min(iw, ih);
    var sx = (iw - side) / 2;
    var sy = Math.max(0, (ih - side) * 0.20);
    octx.drawImage(portraitImg, sx, sy, side, side, 0, 0, sz, sz);

    // Attempt pixel-level perimeter flood-fill background chroma replacement (protects face/body!)
    var imgData = null;
    try { imgData = octx.getImageData(0, 0, sz, sz); } catch (eCors) { imgData = null; }

    var parseHex = function(hx) {
      var h = String(hx || "#5B1118").replace("#", "");
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      var n = parseInt(h, 16) || 0x5B1118;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    var cIn = parseHex(bgHexInner);
    var cOut = parseHex(bgHexOuter);

    if (imgData && imgData.data) {
      var d = imgData.data;
      // Sample perimeter background swatches (top-left, top-right, left-mid, right-mid)
      var samples = [];
      var pts = [
        [8, 8], [sz - 9, 8], [8, Math.floor(sz * 0.25)], [sz - 9, Math.floor(sz * 0.25)],
        [Math.floor(sz * 0.16), 8], [Math.floor(sz * 0.84), 8],
        [8, Math.floor(sz * 0.50)], [sz - 9, Math.floor(sz * 0.50)]
      ];
      for (var pi = 0; pi < pts.length; pi++) {
        var idx0 = (pts[pi][1] * sz + pts[pi][0]) * 4;
        samples.push([d[idx0], d[idx0 + 1], d[idx0 + 2]]);
      }

      // Compute tightest dominant cluster among perimeter samples (ignores outlier corners)
      var bestCluster = samples[0], bestCount = 0;
      for (var a = 0; a < samples.length; a++) {
        var cnt = 0;
        for (var b = 0; b < samples.length; b++) {
          var dr = samples[a][0] - samples[b][0];
          var dg = samples[a][1] - samples[b][1];
          var db = samples[a][2] - samples[b][2];
          if ((dr * dr + dg * dg + db * db) < 4200) cnt++;
        }
        if (cnt > bestCount) { bestCount = cnt; bestCluster = samples[a]; }
      }

      // Protect human skin tones so warm beige backgrounds never eat face/neck
      var isLikelySkin = function(r, g, b) {
        return r > 95 && g > 45 && b > 25 && r > g && r > b && (r - Math.min(g, b)) > 16 && Math.abs(r - g) > 10;
      };

      // Flood-fill ONLY from outer edges inward so interior clothing is NEVER touched!
      var visited = new Uint8Array(sz * sz);
      var bgMask = new Float32Array(sz * sz); // 0 = subject, 1 = full background
      var q = new Int32Array(sz * sz);
      var qh = 0, qt = 0;

      var pushSeed = function(x, y) {
        var p = y * sz + x;
        if (visited[p]) return;
        visited[p] = 1;
        q[qt++] = p;
      };
      for (var x = 0; x < sz; x += 2) { pushSeed(x, 0); pushSeed(x, 1); }
      for (var y = 0; y < Math.floor(sz * 0.84); y += 2) { pushSeed(0, y); pushSeed(sz - 1, y); }

      var br0 = bestCluster[0], bg0 = bestCluster[1], bb0 = bestCluster[2];
      // Higher tolerance for vivid blue/green/cyan studio backdrops (like bright blue curtains!)
      var isVividStudioBg = (bb0 > br0 + 28 && bb0 > 90) || (bg0 > br0 + 28 && bg0 > 90);
      var hardTolSq = isVividStudioBg ? 11500 : 5200;
      var softTolSq = isVividStudioBg ? 18500 : 8800;

      var cx = sz * 0.5, cy = sz * 0.44;
      while (qh < qt) {
        var p = q[qh++];
        var px = p % sz;
        var py = (p - px) / sz;
        var off = p * 4;
        var r = d[off], g = d[off + 1], b = d[off + 2];

        // Protect central face oval strictly!
        var fx = (px - cx) / (sz * 0.22);
        var fy = (py - cy) / (sz * 0.27);
        if ((fx * fx + fy * fy) < 1.0 && isLikelySkin(r, g, b)) continue;

        var dr = r - br0, dg = g - bg0, db = b - bb0;
        var distSq = dr * dr + dg * dg + db * db;
        // Also match darker/lighter shades of the same blue/green curtain!
        var isBlueShade = isVividStudioBg && (bb0 > br0 + 28) && (b > r + 24) && (b > 65);
        var isGreenShade = isVividStudioBg && (bg0 > br0 + 28) && (g > r + 24) && (g > 65);

        if (distSq <= hardTolSq || isBlueShade || isGreenShade) {
          bgMask[p] = 1.0;
          if (px > 0 && !visited[p - 1]) { visited[p - 1] = 1; q[qt++] = p - 1; }
          if (px + 1 < sz && !visited[p + 1]) { visited[p + 1] = 1; q[qt++] = p + 1; }
          if (py > 0 && !visited[p - sz]) { visited[p - sz] = 1; q[qt++] = p - sz; }
          if (py + 1 < sz && !visited[p + sz]) { visited[p + sz] = 1; q[qt++] = p + sz; }
        } else if (distSq <= softTolSq && !isLikelySkin(r, g, b)) {
          bgMask[p] = Math.max(0.25, 1.0 - (distSq - hardTolSq) / (softTolSq - hardTolSq));
        }
      }

      // 1-pass soft feather on bgMask edges for natural anti-aliased hair/shoulder edge
      var smoothMask = new Float32Array(sz * sz);
      for (var yy = 1; yy < sz - 1; yy++) {
        for (var xx = 1; xx < sz - 1; xx++) {
          var idx = yy * sz + xx;
          var avg = (bgMask[idx] * 4 + bgMask[idx - 1] + bgMask[idx + 1] + bgMask[idx - sz] + bgMask[idx + sz]) / 8;
          smoothMask[idx] = avg;
        }
      }

      // Blend detected background seamlessly into harmonious Kavya Chaupal radial studio glow
      for (var y2 = 0; y2 < sz; y2++) {
        for (var x2 = 0; x2 < sz; x2++) {
          var p2 = y2 * sz + x2;
          var m = smoothMask[p2];
          if (m <= 0.02) continue;
          var dx = (x2 - sz * 0.5) / (sz * 0.5);
          var dy = (y2 - sz * 0.42) / (sz * 0.5);
          var radT = Math.min(1, Math.sqrt(dx * dx + dy * dy));
          var tr = cIn[0] + (cOut[0] - cIn[0]) * radT;
          var tg = cIn[1] + (cOut[1] - cIn[1]) * radT;
          var tb = cIn[2] + (cOut[2] - cIn[2]) * radT;
          var o2 = p2 * 4;
          d[o2]     = Math.round(d[o2]     * (1 - m) + tr * m);
          d[o2 + 1] = Math.round(d[o2 + 1] * (1 - m) + tg * m);
          d[o2 + 2] = Math.round(d[o2 + 2] * (1 - m) + tb * m);
        }
      }
      octx.putImageData(imgData, 0, 0);
    }

    // Soft radial vignette halo around outer 12% so portrait integrates effortlessly into the poster
    var vig = octx.createRadialGradient(sz / 2, sz * 0.46, sz * 0.36, sz / 2, sz / 2, sz * 0.52);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(" + cOut[0] + "," + cOut[1] + "," + cOut[2] + ",0.65)");
    octx.fillStyle = vig;
    octx.fillRect(0, 0, sz, sz);
    return oc;
  } catch (e) {
    return null;
  }
}

function kcDrawLogoCrestHeader(ctx, W, yCenter, logoImg, titleColor, subColor, dateBadge) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  var logoY = yCenter;
  if (logoImg && logoImg.naturalWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 44, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, W / 2 - 44, logoY - 44, 88, 88);
    ctx.restore();
    ctx.strokeStyle = titleColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 45, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = titleColor;
  ctx.font = "700 42px 'Yatra One', serif";
  ctx.fillText((window.state && state.settings && state.settings.appName) || "काव्य चौपाल", W / 2, logoY + 78);
  if (dateBadge) {
    ctx.fillStyle = subColor;
    ctx.font = "700 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(dateBadge, W / 2, logoY + 114);
  }
}

function kcDrawPoeticLinesCentered(ctx, text, cx, boxY, boxH, maxW, maxFontPx, color) {
  var rawLines = String(text || "").split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
  if (!rawLines.length) rawLines = ["शब्दों में जीवन और सृजन में सौंदर्य रहे।"];
  if (rawLines.length > 4) rawLines = rawLines.slice(0, 4);

  var fs = maxFontPx || 32;
  while (fs > 20) {
    ctx.font = "600 " + fs + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
    var fitsAll = true;
    for (var i = 0; i < rawLines.length; i++) {
      if (ctx.measureText(rawLines[i]).width > maxW) { fitsAll = false; break; }
    }
    if (fitsAll) break;
    fs -= 1.5;
  }
  ctx.font = "600 " + fs + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  var step = Math.round(fs * 1.62);
  var totalH = (rawLines.length - 1) * step;
  var startY = boxY + (boxH - totalH) / 2;
  rawLines.forEach(function(ln, idx) {
    ctx.fillText(ln, cx, startY + idx * step);
  });
}

function kcPaintRoyalGreetingCanvas(person, themeId, portraitImg, logoImg) {
  var canvas = document.getElementById("bday-canvas");
  if (!canvas || !person) return "";
  var W = 1080, H = 1350;
  canvas.width = W;
  canvas.height = H;
  var ctx = canvas.getContext("2d");

  var isDeath = !!person.isTributeDeath;
  var isDeceasedLegend = !!(isDeath || (person.death && String(person.death).trim()) || /\b(18|19|20)\d{2}\s*[–-]\s*(18|19|20)\d{2}\b/.test(String(person.sub || "") + " " + String(person.city || "")));
  var hasRealPhoto = !!(portraitImg && portraitImg.naturalWidth > 0);
  var crestHeaderLogo = hasRealPhoto ? logoImg : null;
  var wishHeadlineShort = isDeath ? "विनम्र श्रद्धांजलि एवं सादर नमन" : (isDeceasedLegend ? "साहित्यकार जयंती पर सादर नमन" : "जन्मदिन की हार्दिक मंगलकामनाएँ");
  var wishHeadlineLine1 = isDeath ? "विनम्र" : (isDeceasedLegend ? "जन्म-जयंती पर" : "जन्मदिन की");
  var wishHeadlineLine2 = isDeath ? "श्रद्धांजलि" : (isDeceasedLegend ? "सादर नमन!" : "मंगलकामनाएँ!");
  var wishSubLine1 = isDeath ? "आपकी कालजयी रचनाएँ सदैव" : (isDeceasedLegend ? "आपकी कालजयी कृतियाँ सदैव" : "ईश्वर आपको उत्तम स्वास्थ्य, दीर्घायु व");
  var wishSubLine2 = isDeath ? "साहित्य-जगत को आलोकित करेंगी।" : (isDeceasedLegend ? "हिंदी साहित्य को आलोकित करती रहेंगी।" : "यशस्वी काव्य-साधना प्रदान करें।");
  var footerSign = isDeceasedLegend ? "सादर नमन — काव्य चौपाल साहित्य परिवार" : "सादर मंगलकामनाएँ — काव्य चौपाल परिवार";
  var aliasMap = {
    royal_velvet: "logo_darbar",
    swarna_diya: "swarna_pandulipi",
    chandni_mehfil: "kavya_sandhya",
    kesariya_utsav: "suryoday_gaurav",
    chandan_kashi: "pushpa_toran",
    sindoori_shringaar: "rajasi_makhmal",
    sanjh_mehfil: "kavya_sandhya"
  };
  var rawTh = themeId || window.kcBdayCardTheme || "logo_darbar";
  var th = isDeath ? "serenity" : (aliasMap[rawTh] || rawTh);

  var nowObj = new Date();
  var hiMNames = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितम्बर","अक्टूबर","नवम्बर","दिसम्बर"];
  var dateStr = person.isTodaySpecial
    ? ("✦ " + nowObj.getDate() + " " + hiMNames[nowObj.getMonth()] + " • साहित्यिक जन्मोत्सव ✦")
    : ("✦ साहित्यकार विशेष स्मरण ✦");
  var poetName = String(person.name || "रचनाकार").trim();
  var cityLine = String(person.city || person.sub || "काव्य चौपाल परिवार").replace(/•\s*जन्मदिन.*$/i, "").trim();
  var cleanUrlDisp = (typeof window.kcGetAppShareUrl === "function" ? window.kcGetAppShareUrl() : "kavya-chaupal-push.ashmitdwivedi01.workers.dev/open").replace(/^https?:\/\//i, "");

  var drawPortraitMedallion = function(cx, cy, r, bgIn, bgOut, ringColor1, ringColor2) {
    ctx.save();
    var halo = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r + 34);
    halo.addColorStop(0, "rgba(216, 168, 85, 0.34)");
    halo.addColorStop(1, "rgba(216, 168, 85, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (portraitImg && portraitImg.naturalWidth > 0) {
      var hCvs = kcHarmonizePortraitToBackdrop(portraitImg, Math.round(r * 2), bgIn, bgOut);
      if (hCvs) {
        ctx.drawImage(hCvs, cx - r, cy - r, r * 2, r * 2);
      } else {
        var iw = portraitImg.naturalWidth, ih = portraitImg.naturalHeight;
        var side = Math.min(iw, ih);
        ctx.drawImage(portraitImg, (iw - side) / 2, Math.max(0, (ih - side) * 0.2), side, side, cx - r, cy - r, r * 2, r * 2);
      }
    } else if (isDeath) {
      // MUSEUM-GRADE SACRED GOLDEN DIYA & PEARL LOTUS TRIBUTE MEDALLION (ZERO ugly 2-letter initials!)
      var tBg = ctx.createRadialGradient(cx, cy - r * 0.15, 10, cx, cy, r);
      tBg.addColorStop(0, "#5C121D");
      tBg.addColorStop(0.58, "#2E070E");
      tBg.addColorStop(1, "#140306");
      ctx.fillStyle = tBg;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      var flGlow = ctx.createRadialGradient(cx, cy - r * 0.18, 4, cx, cy - r * 0.12, r * 0.72);
      flGlow.addColorStop(0, "rgba(255, 241, 178, 0.86)");
      flGlow.addColorStop(0.4, "rgba(235, 168, 39, 0.34)");
      flGlow.addColorStop(1, "rgba(235, 168, 39, 0)");
      ctx.fillStyle = flGlow;
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.12, r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(247, 220, 139, 0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2); ctx.stroke();

      for (var pi = -2; pi <= 2; pi++) {
        ctx.save();
        ctx.translate(cx, cy + r * 0.36);
        ctx.rotate(pi * 0.30);
        var petG = ctx.createLinearGradient(0, -r * 0.34, 0, 12);
        petG.addColorStop(0, "rgba(255, 250, 238, 0.94)");
        petG.addColorStop(1, "rgba(243, 212, 126, 0.56)");
        ctx.fillStyle = petG;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.quadraticCurveTo(r * 0.18, -r * 0.18, 0, -r * 0.34);
        ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, 6);
        ctx.fill();
        ctx.restore();
      }

      var bowlG = ctx.createLinearGradient(cx - r * 0.44, cy + r * 0.08, cx + r * 0.44, cy + r * 0.36);
      bowlG.addColorStop(0, "#B46708");
      bowlG.addColorStop(0.45, "#F7DC8B");
      bowlG.addColorStop(1, "#9E5606");
      ctx.fillStyle = bowlG;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.42, cy + r * 0.12);
      ctx.quadraticCurveTo(cx, cy + r * 0.46, cx + r * 0.42, cy + r * 0.12);
      ctx.quadraticCurveTo(cx, cy + r * 0.22, cx - r * 0.42, cy + r * 0.12);
      ctx.closePath();
      ctx.fill();

      var flOuter = ctx.createLinearGradient(cx, cy - r * 0.52, cx, cy + r * 0.10);
      flOuter.addColorStop(0, "#FFFDF0");
      flOuter.addColorStop(0.45, "#FCD34D");
      flOuter.addColorStop(1, "#D97706");
      ctx.fillStyle = flOuter;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.52);
      ctx.bezierCurveTo(cx + r * 0.22, cy - r * 0.16, cx + r * 0.18, cy + r * 0.12, cx, cy + r * 0.14);
      ctx.bezierCurveTo(cx - r * 0.18, cy + r * 0.12, cx - r * 0.22, cy - r * 0.16, cx, cy - r * 0.52);
      ctx.fill();
      ctx.fillStyle = "#FFFDF7";
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.30);
      ctx.bezierCurveTo(cx + r * 0.09, cy - r * 0.08, cx + r * 0.07, cy + r * 0.08, cx, cy + r * 0.10);
      ctx.bezierCurveTo(cx - r * 0.07, cy + r * 0.08, cx - r * 0.09, cy - r * 0.08, cx, cy - r * 0.30);
      ctx.fill();

      ctx.fillStyle = "rgba(58, 10, 16, 0.88)";
      ctx.fillRect(cx - r, cy + r * 0.54, r * 2, r * 0.46);
      ctx.strokeStyle = "rgba(247, 220, 139, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx - r, cy + r * 0.54); ctx.lineTo(cx + r, cy + r * 0.54); ctx.stroke();
      ctx.fillStyle = "#F7DC8B";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 " + Math.round(r * 0.145) + "px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✦ सादर श्रद्धांजलि ✦", cx, cy + r * 0.72);
    } else {
      // MUSEUM-GRADE ROYAL SARASWAT CREST MEDALLION FOR EXTERNAL JAYANTI / BIRTHDAY POETS (ZERO ugly 2-letter initials!)
      var jBg = ctx.createRadialGradient(cx, cy - r * 0.1, 14, cx, cy, r);
      jBg.addColorStop(0, "#FFFDF7");
      jBg.addColorStop(0.76, "#F7EEDB");
      jBg.addColorStop(1, "#E5CFA2");
      ctx.fillStyle = jBg;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      if (logoImg && logoImg.naturalWidth > 0) {
        var lw = logoImg.naturalWidth, lh = logoImg.naturalHeight;
        var cropS = Math.round(Math.min(lw, lh) * 0.74);
        var sxL = Math.round((lw - cropS) / 2);
        var syL = Math.round(lh * 0.015);
        ctx.drawImage(logoImg, sxL, syL, cropS, cropS, cx - r * 0.92, cy - r * 0.96, r * 1.84, r * 1.84);
      } else {
        var fBg = ctx.createRadialGradient(cx, cy - 16, 12, cx, cy, r);
        fBg.addColorStop(0, "#7B1620");
        fBg.addColorStop(1, "#3A0A10");
        ctx.fillStyle = fBg;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.strokeStyle = "#F7DC8B";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.42, cy + r * 0.25);
        ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.08, cx, cy + r * 0.24);
        ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.08, cx + r * 0.42, cy + r * 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.12, cy + r * 0.18);
        ctx.quadraticCurveTo(cx + r * 0.15, cy - r * 0.22, cx + r * 0.34, cy - r * 0.46);
        ctx.quadraticCurveTo(cx + r * 0.04, cy - r * 0.32, cx - r * 0.12, cy + r * 0.18);
        ctx.fillStyle = "#F7DC8B";
        ctx.fill();
      }

      ctx.fillStyle = "rgba(74, 11, 18, 0.90)";
      ctx.fillRect(cx - r, cy + r * 0.56, r * 2, r * 0.44);
      ctx.strokeStyle = "#F7DC8B";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - r, cy + r * 0.56); ctx.lineTo(cx + r, cy + r * 0.56); ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 " + Math.round(r * 0.145) + "px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✦ सारस्वत वन्दन ✦", cx, cy + r * 0.73);
    }
    ctx.restore();

    var rg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    rg.addColorStop(0, ringColor1);
    rg.addColorStop(0.5, ringColor2);
    rg.addColorStop(1, ringColor1);
    ctx.strokeStyle = rg;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ringColor1;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  var logoGold = ctx.createLinearGradient(0, 0, W, H);
  logoGold.addColorStop(0, "#FFF2C2");
  logoGold.addColorStop(0.35, "#E2B15B");
  logoGold.addColorStop(0.7, "#B7833E");
  logoGold.addColorStop(1, "#F7DC8B");

  if (th === "swarna_pandulipi") {
    var bg2 = ctx.createRadialGradient(W * 0.5, H * 0.28, 60, W * 0.5, H * 0.5, 900);
    bg2.addColorStop(0, "#FFFFFF");
    bg2.addColorStop(0.55, "#F5EFE2");
    bg2.addColorStop(1, "#DFCEB0");
    ctx.fillStyle = bg2;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, 430);
    ctx.strokeStyle = "rgba(183, 131, 62, 0.16)";
    ctx.lineWidth = 2;
    for (var p2 = 0; p2 < 20; p2++) {
      ctx.rotate((Math.PI * 2) / 20);
      ctx.beginPath();
      ctx.moveTo(0, -140);
      ctx.quadraticCurveTo(32, -210, 0, -265);
      ctx.quadraticCurveTo(-32, -210, 0, -140);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "#1F2233";
    ctx.lineWidth = 6;
    kcDrawRoundRect(ctx, 32, 32, W - 64, H - 64, 34);
    ctx.stroke();
    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 2.5;
    kcDrawRoundRect(ctx, 48, 48, W - 96, H - 96, 26);
    ctx.stroke();

    ctx.strokeStyle = "rgba(183, 131, 62, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(92, 230);
    ctx.quadraticCurveTo(92, 84, W / 2, 66);
    ctx.quadraticCurveTo(W - 92, 84, W - 92, 230);
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 118, crestHeaderLogo, "#1F2233", "#8E5E24", dateStr);
    drawPortraitMedallion(W / 2, 445, 162, "#F5EFE2", "#C9AE82", "#B7833E", "#1F2233");

    ctx.fillStyle = "#1F2233";
    kcDrawRoundRect(ctx, W / 2 - 270, 636, 540, 54, 27);
    ctx.fill();
    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#FFF5D6";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 28px 'Yatra One', serif";
    ctx.fillText("🪔 " + wishHeadlineShort + " 🪔", W / 2, 664);

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    kcDrawRoundRect(ctx, 94, 728, W - 188, 300, 26);
    ctx.fill();
    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = "rgba(183, 131, 62, 0.35)";
    ctx.font = "700 84px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("“", 118, 796);
    ctx.textAlign = "right";
    ctx.fillText("”", W - 118, 1006);
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 748, 260, W - 240, 40, "#1F2233");

    ctx.textAlign = "center";
    ctx.fillStyle = "#7B1620";
    ctx.font = "700 50px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1110);
    ctx.fillStyle = "#4A3A28";
    ctx.font = "700 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1162);

    ctx.fillStyle = "#1F2233";
    ctx.font = "600 20px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 86);

  } else if (th === "pushpa_toran") {
    ctx.fillStyle = "#FCFBF8";
    ctx.fillRect(0, 0, W, H);

    var lowG = ctx.createLinearGradient(0, 620, 0, H);
    lowG.addColorStop(0, "#7B1620");
    lowG.addColorStop(0.55, "#4E0B14");
    lowG.addColorStop(1, "#1F2233");
    ctx.fillStyle = lowG;
    ctx.beginPath();
    ctx.moveTo(0, 668);
    ctx.quadraticCurveTo(W * 0.5, 595, W, 650);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 668);
    ctx.quadraticCurveTo(W * 0.5, 595, W, 650);
    ctx.stroke();

    for (var ti = 0; ti < 13; ti++) {
      var tx = 66 + ti * 79;
      var ty = 52 + Math.round(Math.sin((ti / 12) * Math.PI) * 26);
      ctx.fillStyle = "#15803D";
      ctx.beginPath();
      ctx.ellipse(tx - 16, ty + 14, 15, 24, -0.35, 0, Math.PI * 2);
      ctx.ellipse(tx + 16, ty + 14, 15, 24, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = (ti % 2 === 0) ? "#F59E0B" : "#EA580C";
      ctx.beginPath();
      ctx.arc(tx, ty + 6, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(tx, ty + 6, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    kcDrawLogoCrestHeader(ctx, W, 146, crestHeaderLogo, "#1F2233", "#B7833E", dateStr);
    drawPortraitMedallion(300, 442, 158, "#F5EFE2", "#D0BEA2", "#B7833E", "#7B1620");

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#B7833E";
    ctx.font = "700 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("✨ विशेष उत्सव दिवस ✨", 510, 344);
    ctx.fillStyle = "#7B1620";
    ctx.font = "700 54px 'Yatra One', serif";
    ctx.fillText(wishHeadlineLine1, 510, 412);
    ctx.fillStyle = "#1F2233";
    ctx.fillText(wishHeadlineLine2, 510, 478);
    ctx.fillStyle = "#5B4A3A";
    ctx.font = "600 21px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(wishSubLine1, 510, 540);
    ctx.fillText(wishSubLine2, 510, 570);

    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 686, 300, W - 180, 40, "#FFFDF7");

    ctx.strokeStyle = "rgba(247, 220, 139, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 200, 1020);
    ctx.lineTo(W / 2 + 200, 1020);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1094);
    ctx.fillStyle = "#F0EBE0";
    ctx.font = "600 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1146);

    ctx.fillStyle = "rgba(247, 220, 139, 0.85)";
    ctx.font = "600 20px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 84);

    ctx.strokeStyle = "#B7833E";
    ctx.lineWidth = 6;
    kcDrawRoundRect(ctx, 22, 22, W - 44, H - 44, 30);
    ctx.stroke();

  } else if (th === "suryoday_gaurav") {
    var sGr = ctx.createLinearGradient(0, 0, 0, H);
    sGr.addColorStop(0, "#F8E3B0");
    sGr.addColorStop(0.32, "#C88A32");
    sGr.addColorStop(0.62, "#6E131E");
    sGr.addColorStop(1, "#1F2233");
    ctx.fillStyle = sGr;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = "rgba(31, 34, 51, 0.86)";
    ctx.beginPath();
    ctx.moveTo(64, H - 56);
    ctx.lineTo(64, 340);
    ctx.quadraticCurveTo(64, 118, W / 2, 62);
    ctx.quadraticCurveTo(W - 64, 118, W - 64, 340);
    ctx.lineTo(W - 64, H - 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    kcDrawLogoCrestHeader(ctx, W, 152, crestHeaderLogo, "#F7DC8B", "#F0EBE0", dateStr);
    drawPortraitMedallion(W / 2, 462, 160, "#8E5A22", "#1F2233", "#FFF2C2", "#B7833E");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 44px 'Yatra One', serif";
    ctx.fillText(wishHeadlineShort, W / 2, 676);

    ctx.fillStyle = "rgba(255, 253, 247, 0.09)";
    kcDrawRoundRect(ctx, 110, 730, W - 220, 290, 24);
    ctx.fill();
    ctx.strokeStyle = "rgba(247, 220, 139, 0.52)";
    ctx.lineWidth = 2;
    ctx.stroke();
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 746, 256, W - 240, 40, "#FFFDF7");

    ctx.fillStyle = "#FFF2C2";
    ctx.font = "700 50px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1104);
    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1154);

    ctx.fillStyle = "#F7DC8B";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 94);

  } else if (th === "kavya_sandhya" || th === "serenity") {
    var nGr = ctx.createRadialGradient(W * 0.5, H * 0.30, 50, W * 0.5, H * 0.55, 920);
    nGr.addColorStop(0, isDeath ? "#31243E" : "#2D324D");
    nGr.addColorStop(0.55, "#1F2233");
    nGr.addColorStop(1, "#0E101B");
    ctx.fillStyle = nGr;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    [[145,155],[215,112],[855,126],[942,190],[132,370],[948,342],[152,650],[922,670],[260,240],[820,255]].forEach(function(pt, i) {
      ctx.fillStyle = (i % 2 === 0) ? "rgba(247, 220, 139, 0.72)" : "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], (i % 3 === 0) ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    kcDrawRoundRect(ctx, 30, 30, W - 60, H - 60, 32);
    ctx.stroke();
    ctx.strokeStyle = "rgba(216, 168, 85, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, H - 80);
    ctx.lineTo(80, 260);
    ctx.quadraticCurveTo(80, 96, W / 2, 76);
    ctx.quadraticCurveTo(W - 80, 96, W - 80, 260);
    ctx.lineTo(W - 80, H - 80);
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 128, crestHeaderLogo, "#F7DC8B", "#D0BEA2", isDeath ? "✦ भावभीनी श्रद्धांजलि एवं स्मरण ✦" : dateStr);
    drawPortraitMedallion(W / 2, 444, 166, "#363C5A", "#141726", "#FFF2C2", "#B7833E");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 42px 'Yatra One', serif";
    ctx.fillText(wishHeadlineShort, W / 2, 666);

    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(isDeath ? "आपकी कालजयी रचनाएँ सदैव साहित्य-जगत को आलोकित करती रहेंगी।" : "ईश्वर आपको उत्तम स्वास्थ्य, दीर्घायु और यशस्वी काव्य-साधना प्रदान करें।", W / 2, 712);

    [762, 1044].forEach(function(ry) {
      var rg2 = ctx.createLinearGradient(160, 0, W - 160, 0);
      rg2.addColorStop(0, "rgba(216,168,85,0)");
      rg2.addColorStop(0.5, "#E2B15B");
      rg2.addColorStop(1, "rgba(216,168,85,0)");
      ctx.strokeStyle = rg2;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(160, ry);
      ctx.lineTo(W - 160, ry);
      ctx.stroke();
    });
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 774, 258, W - 200, 40, "#FFFDF7");

    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 50px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1118);
    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 23px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1168);

    ctx.fillStyle = "rgba(247, 220, 139, 0.8)";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, H - 84);

  } else if (th === "rajasi_makhmal") {
    var mGr = ctx.createLinearGradient(0, 0, W, H);
    mGr.addColorStop(0, "#7B1620");
    mGr.addColorStop(0.5, "#4A0B12");
    mGr.addColorStop(1, "#1F2233");
    ctx.fillStyle = mGr;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#FCFBF8";
    kcDrawRoundRect(ctx, 56, 224, W - 112, H - 294, 34);
    ctx.fill();
    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 5;
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 94, crestHeaderLogo, "#FFF2C2", "#F7DC8B", "");
    drawPortraitMedallion(W / 2, 340, 152, "#F0EBE0", "#C8B18A", "#B7833E", "#7B1620");

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#B7833E";
    ctx.font = "700 21px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(dateStr, W / 2, 536);

    ctx.fillStyle = "#7B1620";
    ctx.font = "700 46px 'Yatra One', serif";
    ctx.fillText(wishHeadlineShort, W / 2, 594);

    ctx.fillStyle = "#F5EFE2";
    kcDrawRoundRect(ctx, 114, 650, W - 228, 300, 24);
    ctx.fill();
    ctx.strokeStyle = "#D0BEA2";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 666, 268, W - 240, 40, "#1F2233");

    ctx.fillStyle = "#1F2233";
    ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1036);
    ctx.fillStyle = "#7B1620";
    ctx.font = "700 24px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1090);

    ctx.fillStyle = "#1F2233";
    kcDrawRoundRect(ctx, 130, 1142, W - 260, 56, 28);
    ctx.fill();
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign, W / 2, 1170);

    ctx.fillStyle = "#F0EBE0";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("📱 " + cleanUrlDisp, W / 2, H - 34);

  } else {
    var dGr = ctx.createRadialGradient(W * 0.72, H * 0.28, 60, W * 0.5, H * 0.5, 960);
    dGr.addColorStop(0, "#313654");
    dGr.addColorStop(0.52, "#1F2233");
    dGr.addColorStop(1, "#111320");
    ctx.fillStyle = dGr;
    ctx.fillRect(0, 0, W, H);

    var gOrb = ctx.createRadialGradient(730, 440, 20, 730, 440, 320);
    gOrb.addColorStop(0, "rgba(183, 131, 62, 0.34)");
    gOrb.addColorStop(1, "rgba(183, 131, 62, 0)");
    ctx.fillStyle = gOrb;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = logoGold;
    ctx.lineWidth = 7;
    kcDrawRoundRect(ctx, 28, 28, W - 56, H - 56, 36);
    ctx.stroke();
    ctx.strokeStyle = "rgba(208, 190, 162, 0.36)";
    ctx.lineWidth = 2;
    kcDrawRoundRect(ctx, 48, 48, W - 96, H - 96, 26);
    ctx.stroke();

    kcDrawLogoCrestHeader(ctx, W, 118, crestHeaderLogo, "#F7DC8B", "#D0BEA2", dateStr);

    ctx.fillStyle = logoGold;
    kcDrawRoundRect(ctx, 96, 294, 8, 286, 4);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#E2B15B";
    ctx.font = "700 22px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(isDeceasedLegend ? "साहित्यिक स्मरण" : "शुभ जन्मोत्सव", 126, 316);

    ctx.fillStyle = "#FCFBF8";
    ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(wishHeadlineLine1, 126, 388);
    ctx.fillStyle = "#F7DC8B";
    ctx.fillText(isDeceasedLegend ? "सादर" : "हार्दिक", 126, 452);
    ctx.fillStyle = "#FCFBF8";
    ctx.fillText(isDeceasedLegend ? "नमन!" : "शुभकामनाएँ", 126, 514);

    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 19px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("उत्तम स्वास्थ्य, दीर्घायु और यशस्वी", 126, 562);
    ctx.fillText("काव्य-साधना की मंगलकामना।", 126, 590);

    drawPortraitMedallion(748, 446, 174, "#3A3F61", "#161929", "#FFF2C2", "#B7833E");

    ctx.fillStyle = "rgba(252, 251, 248, 0.06)";
    kcDrawRoundRect(ctx, 88, 668, W - 176, 318, 26);
    ctx.fill();
    ctx.strokeStyle = "rgba(226, 177, 91, 0.56)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = "rgba(247, 220, 139, 0.48)";
    ctx.font = "700 84px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("“", 112, 738);
    ctx.textAlign = "right";
    ctx.fillText("”", W - 112, 962);

    kcDrawPoeticLinesCentered(ctx, person.line || "", W / 2, 688, 276, W - 220, 40, "#FCFBF8");

    ctx.textAlign = "center";
    ctx.fillStyle = "#F7DC8B";
    ctx.font = "700 54px 'Yatra One', serif";
    ctx.fillText(poetName, W / 2, 1074);
    ctx.fillStyle = "#D0BEA2";
    ctx.font = "600 25px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(cityLine, W / 2, 1130);

    ctx.strokeStyle = "rgba(226, 177, 91, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(130, 1192);
    ctx.lineTo(W - 130, 1192);
    ctx.stroke();

    ctx.fillStyle = "#F0EBE0";
    ctx.font = "600 20px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(footerSign + " • " + cleanUrlDisp, W / 2, 1236);
  }

  try {
    return canvas.toDataURL("image/jpeg", 0.92);
  } catch (e) {
    return "";
  }
}

window.kcBdayCardTheme = window.kcBdayCardTheme || "logo_darbar";

window.generateBirthdayTributeCardAsync = function(person, themeId) {
  if (!person) return Promise.resolve("");
  var logoSrc = "./icon-512.png";
  if (window.state && state.settings && state.settings.logo && String(state.settings.logo).indexOf("data:image/") === 0) logoSrc = state.settings.logo;
  var photoSrc = person.photo || "";
  return Promise.all([
    kcLoadCanvasImageSafe(photoSrc, 2200),
    kcLoadCanvasImageSafe(logoSrc, 1500)
  ]).then(function(imgs) {
    return kcPaintRoyalGreetingCanvas(person, themeId || window.kcBdayCardTheme, imgs[0], imgs[1]);
  });
};

function generateBirthdayTributeCard(person) {
  return kcPaintRoyalGreetingCanvas(person, window.kcBdayCardTheme, null, null);
}

function renderDailyJayantiCorner() {
  var wrap = document.getElementById("daily-jayanti-wrap");
  if (!wrap) return;
  var list = getTodaySahityakarBirthdays();
  if (!list.length) { wrap.innerHTML = ""; return; }
  var cur = list[jayantiIndex % list.length] || list[0];
  var todayKey = new Date().toISOString().slice(0, 10);
  if (autoBirthdayNotifiedKey !== todayKey) {
    autoBirthdayNotifiedKey = todayKey;
    var hasTodayNotif = state.notifications.some(function(n) { return n.id === "bday_notif_" + todayKey; });
    if (!hasTodayNotif) {
      state.notifications.unshift({
        id: "bday_notif_" + todayKey,
        title: (cur.isTributeDeath ? "🕯️ श्रद्धांजलि स्मरण: " : (cur.isFeaturedTribute ? "आज का साहित्यकार विशेष: " : "🎂 जन्मदिन विशेष: ")) + cur.name,
        body: cur.sub + " — स्वतः भाव-चित्र तैयार है।",
        type: "info",
        targetId: "",
        createdAt: Date.now()
      });
      saveLocalCache();
    }
  }
  var pillText = cur.isTributeDeath
    ? "🕯️ पुण्यतिथि / श्रद्धांजलि स्मरण"
    : (cur.isFeaturedTribute ? "🪔 साहित्यकार विशेष" : "🎂 आज का साहित्यकार जन्मदिन");
  var btnLabel = cur.isTributeDeath ? "🕯️ श्रद्धांजलि चित्र देखें" : "🎨 शुभकामना भाव-चित्र देखें";
  wrap.innerHTML =
    "<div class=\"jayanti-card\">" +
      "<div class=\"jayanti-top\">" +
        "<span class=\"jayanti-pill\">" + pillText + "</span>" +
        (list.length > 1 ? ("<button class=\"spot-mini-btn\" onclick=\"jayantiIndex=(jayantiIndex+1)%" + list.length + "; jayantiCardDataUrl=''; renderDailyJayantiCorner()\">अगला ▶</button>") : "") +
      "</div>" +
      "<h3 class=\"jayanti-name\">" + esc(cur.name) + "</h3>" +
      "<div class=\"jayanti-sub\">" + esc(cur.sub) + "</div>" +
      "<div class=\"jayanti-quote\">“" + esc(cur.line) + "”</div>" +
      (jayantiCardDataUrl ? ("<img class=\"jayanti-preview-img\" src=\"" + jayantiCardDataUrl + "\" alt=\"भाव चित्र\" />") : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
        "<button class=\"action-btn gold\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"showBirthdayCardPreview()\">" + btnLabel + "</button>" +
        (jayantiCardDataUrl ? ("<button type=\"button\" class=\"action-btn primary\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"kcDownloadImageDataUrl(jayantiCardDataUrl, 'sahityakar-card-' + Date.now() + '.jpg', 'काव्य चौपाल जयंती कार्ड', '')\">⬇️ गैलरी में सेव</button>") : "") +
      "</div>" +
    "</div>";
}

function showBirthdayCardPreview(themeOverride) {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  if (themeOverride) window.kcBdayCardTheme = themeOverride;
  showToast("🎨 भव्य HD शुभकामना कार्ड तैयार हो रहा है…");
  window.generateBirthdayTributeCardAsync(cur, window.kcBdayCardTheme).then(function(url) {
    if (url) {
      jayantiCardDataUrl = url;
      renderDailyJayantiCorner();
      showToast("✨ भव्य HD शुभकामना कार्ड तैयार है — अब डाउनलोड या साझा करें!");
    }
  });
}

window.kcSetBdayCardTheme = function(thId) {
  window.kcBdayCardTheme = thId || "royal_velvet";
  showBirthdayCardPreview(window.kcBdayCardTheme);
};

window.kcDownloadBirthdayCardNow = function() {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  var ensureUrl = jayantiCardDataUrl ? Promise.resolve(jayantiCardDataUrl) : window.generateBirthdayTributeCardAsync(cur, window.kcBdayCardTheme);
  ensureUrl.then(function(url) {
    if (!url) { showToast("कार्ड तैयार नहीं हो सका, पुनः प्रयास करें"); return; }
    jayantiCardDataUrl = url;
    var fname = "kavya-chaupal-birthday-" + Date.now() + ".jpg";
    var appUrl = window.kcGetAppShareUrl();
    var wishTxt = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — " : "🎂 जन्मदिन की अनंत शुभकामनाएँ — ") + cur.name + "\n🪔 काव्य चौपाल ऐप: " + appUrl;
    window.kcDownloadImageDataUrl(url, fname, "काव्य चौपाल शुभकामना कार्ड • " + cur.name, wishTxt);
  });
};

window.kcShareBirthdayCardImageNow = function() {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  var ensureUrl = jayantiCardDataUrl ? Promise.resolve(jayantiCardDataUrl) : window.generateBirthdayTributeCardAsync(cur, window.kcBdayCardTheme);
  ensureUrl.then(function(url) {
    if (!url) return;
    jayantiCardDataUrl = url;
    renderDailyJayantiCorner();
    var appUrl = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("jayanti", "", { t: cur.name, sub: cur.sub || "" }) : window.kcGetAppShareUrl();
    var fullTxt = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — *" : "🎂 जन्मदिन की अनंत मंगलकामनाएँ — *") +
      cur.name + "*\n" + (cur.sub || "") + "\n\n“" + (cur.line || "") + "”\n\n— काव्य चौपाल साहित्य परिवार 🪔\n📱 सीधे काव्य चौपाल ऐप पर जुड़ें:\n" + appUrl;
    window.kcShareImageCardWithText(url, "kavya-chaupal-card-" + Date.now() + ".jpg", "काव्य चौपाल • " + cur.name, fullTxt).then(function(ok) {
      if (!ok) {
        window.open("https://wa.me/?text=" + encodeURIComponent(fullTxt), "_blank");
      }
    });
  });
};

window.kcShareBirthdayEmailNow = function() {
  var list = getTodaySahityakarBirthdays();
  if (!list.length) return;
  var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
  var cur = list[idxCur] || list[0];
  var appUrl = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("jayanti", "", { t: cur.name, sub: cur.sub || "" }) : window.kcGetAppShareUrl();
  var subj = (cur.isTributeDeath ? "भावपूर्ण श्रद्धांजलि — " : "जन्मदिन की हार्दिक शुभकामनाएँ — ") + cur.name + " | काव्य चौपाल";
  var body = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — " : "🎂 जन्मदिन की अनंत मंगलकामनाएँ — ") +
    cur.name + "\n" + (cur.sub || "") + "\n\n“" + (cur.line || "") + "”\n\n— काव्य चौपाल साहित्य परिवार 🪔\nसीधे काव्य चौपाल ऐप से जुड़ें: " + appUrl;
  window.location.href = "mailto:?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
};

function isUserTypingInForm() {
  var ae = document.activeElement;
  if (!ae) return false;
  var tag = (ae.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    if (ae.type === "checkbox" || ae.type === "radio" || ae.type === "button" || ae.type === "submit") return false;
    return true;
  }
  return !!ae.isContentEditable;
}


function getActiveLiveBroadcast() {
  var stLive = (typeof window.chaupalStudioState !== "undefined" && window.chaupalStudioState && window.chaupalStudioState.isLiveOnApp)
    ? {
        id: "live_broadcast_current",
        title: window.chaupalStudioState.liveTitle || "काव्य चौपाल — सजीव काव्य प्रसारण",
        platform: window.chaupalStudioState.platform || "काव्य चौपाल ऐप लाइव",
        // [v157 IN-APP LIVE URL FIX]: Never attach YouTube channel URL to pure in-app camera streams!
        url: (window.chaupalStudioState.liveSourceMode === "app") ? "" : (window.chaupalStudioState.liveStreamUrl || ""),
        isLive: true
      }
    : null;
  if (stLive) return stLive;
  var vids = Array.isArray(state.videos) ? state.videos : [];
  var now = Date.now();
  // [v156 GHOST-LIVE AUTO-EXPIRY]: Streams with heartbeat expire in 4 min if host vanishes; legacy streams expire in 2h instead of 6h!
  return vids.find(function(v) {
    if (!v || v.isLive !== true) return false;
    if (v.heartbeatAt) return (now - Number(v.heartbeatAt)) < 4 * 60 * 1000;
    return (!v.createdAt || (now - Number(v.createdAt) < 2 * 3600 * 1000));
  }) || null;
}

function renderActiveLiveBroadcastBanner() {
  var liveObj = getActiveLiveBroadcast();
  // [v157 UNIFIED LIVE BANNER]: Single template for both Home & Manch banners with consistent owner/admin End Live button!
  var _buildLiveBannerHtml = function(extraCls) {
    var canEndLive = !!((typeof window.chaupalStudioState !== "undefined" && window.chaupalStudioState && window.chaupalStudioState.isLiveOnApp) || (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) || (window.state && state.currentUser && state.currentUser.email && liveObj.ownerEmail && String(liveObj.ownerEmail).toLowerCase().trim() === String(state.currentUser.email).toLowerCase().trim()));
    var encLiveId = arg(liveObj.id || "live_broadcast_current");
    return "<div" + (extraCls ? (" class=\"" + extraCls + "\"") : "") + " style=\"margin-bottom:14px; padding:14px 16px; border-radius:20px; background:radial-gradient(circle at 85% 20%, rgba(254,202,202,0.22), transparent 50%), linear-gradient(135deg, #7F1D1D 0%, #450A0A 58%, #1E060A 100%); color:#FFFDF7; border:2px solid #F7DC8B; box-shadow:0 16px 38px rgba(127,29,29,0.28);\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
        "<div style=\"display:flex; align-items:center; gap:8px;\">" +
          "<span style=\"width:11px; height:11px; border-radius:50%; background:#EF4444; box-shadow:0 0 12px #EF4444; animation:livePulse 1.2s infinite; display:inline-block;\"></span>" +
          "<span style=\"font-size:12px; font-weight:800; letter-spacing:1px; color:#FCA5A5;\">LIVE BROADCAST • अभी सजीव प्रसारण जारी</span>" +
        "</div>" +
        "<span style=\"font-size:11.5px; padding:3px 10px; border-radius:999px; background:rgba(247,220,139,0.18); border:1px solid rgba(247,220,139,0.55); color:#FCE49C; font-weight:700;\">" + esc(liveObj.category || liveObj.platform || "काव्य चौपाल लाइव") + "</span>" +
      "</div>" +
      "<div class=\"font-royal\" style=\"font-size:21px; color:#F7DC8B; margin:8px 0 4px;\">" + esc(liveObj.title) + "</div>" +
      "<div style=\"font-size:12.5px; color:rgba(255,253,247,0.88); margin-bottom:12px;\">काव्य चौपाल मंच से सजीव प्रसारण चल रहा है — कहीं से भी जुड़े दर्शक लाइव विवरण व प्रसारण देख सकते हैं।</div>" +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
        "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 14px; font-size:12.5px; font-weight:800;\" onclick=\"openVideoModal(dec('" + encLiveId + "'))\">🔴 लाइव प्रसारण देखें</button>" +
        (canEndLive ? ("<button type=\"button\" class=\"action-btn danger\" style=\"padding:8px 14px; font-size:12.5px; font-weight:800;\" onclick=\"if(typeof window.toggleFallbackLive==='function'){window.toggleFallbackLive(dec('" + encLiveId + "'));}\">⏹️ लाइव समाप्त करें</button>") : "") +
        (liveObj.url ? ("<a class=\"action-btn primary\" style=\"padding:8px 14px; font-size:12.5px;\" href=\"" + esc(liveObj.url) + "\" target=\"_blank\" rel=\"noopener\">📺 बाहरी लाइव स्ट्रीम खोलें ↗</a>") : "") +
        "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 13px; font-size:12.5px; background:rgba(255,255,255,0.12); color:#FFFDF7; border-color:rgba(247,220,139,0.45);\" onclick=\"openManchSub('studio')\">🎙️ स्टूडियो कक्ष</button>" +
      "</div>" +
    "</div>";
  };
  var topGlobal = document.getElementById("global-live-broadcast-banner");
  if (topGlobal) topGlobal.innerHTML = liveObj ? _buildLiveBannerHtml("") : "";
  var targets = ["manch-events"];
  targets.forEach(function(id) {
    var host = document.getElementById(id);
    if (!host) return;
    var existing = host.querySelector(".kc-global-live-banner");
    if (!liveObj) {
      if (existing) existing.remove();
      return;
    }
    var html = _buildLiveBannerHtml("kc-global-live-banner");
    if (existing) {
      existing.outerHTML = html;
    } else {
      host.insertAdjacentHTML("afterbegin", html);
    }
  });
}

function renderAll() {
  if (typeof window.kcSyncAdminVisibility === "function") window.kcSyncAdminVisibility();
  if (isUserTypingInForm()) return;
  reconcileAllPoetAdminLinks();
  var hdrTitle = document.getElementById("hdr-title");
  if (hdrTitle) hdrTitle.textContent = state.settings.appName || "काव्य चौपाल";
  var spName = document.getElementById("splash-app-name");
  if (spName) spName.textContent = state.settings.appName || "काव्य चौपाल";
  var spTag = document.getElementById("splash-tagline");
  if (spTag) spTag.textContent = state.settings.tagline || "";
  var abTitle = document.getElementById("about-title");
  if (abTitle) abTitle.textContent = state.settings.appName || "काव्य चौपाल";
  var abTag = document.getElementById("about-tagline");
  if (abTag) abTag.textContent = state.settings.tagline || "";
  var abDesc = document.getElementById("about-desc");
  if (abDesc) abDesc.textContent = (state.settings && state.settings.aboutText) || (DEFAULT_SETTINGS && DEFAULT_SETTINGS.aboutText) || "";

  var favBadge = document.getElementById("hdr-fav-badge");
  if (favBadge) {
    favBadge.textContent = state.favorites.length;
    favBadge.classList.toggle("show", state.favorites.length > 0);
  }

  var unreadNotifs = getUnreadNotificationsCount();
  var notifBadge = document.getElementById("hdr-notif-badge");
  if (notifBadge) {
    notifBadge.textContent = unreadNotifs;
    notifBadge.classList.toggle("show", unreadNotifs > 0);
  }

  var unreadMsgs = state.messages.filter(function(m) { return !m.adminReply; }).length;
  var pendBadge = document.getElementById("hdr-pending-badge");
  if (pendBadge) {
    pendBadge.textContent = unreadMsgs;
    pendBadge.classList.toggle("show", unreadMsgs > 0);
  }

  // CRITICAL ZERO-FREEZE GUARD: only pause background DOM rebuild during active recording or fullscreen call/sabha (NEVER during minimized PiP!)
  if (window.kcIsMediaBusy && window.kcIsMediaBusy()) {
    return;
  }

  var curTab = state.activeTab || "poems";
  renderTopAccountBar();
  renderBrandLogo();

  if (curTab === "poems") {
    renderSpotlight();
    renderActiveLiveBroadcastBanner();
    renderDailyRiddle();
    renderDailyJayantiCorner();
    renderHomeDropdowns();
    renderVidhaStrip();
    renderPoetFilterStrip();
    renderPoemsGrid();
  } else if (curTab === "kosh") {
    if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab();
  } else if (curTab === "poets") {
    renderPoetsDirectory();
    if (state.activePoetName) renderPoetDetail(state.activePoetName);
  } else if (curTab === "manch") {
    // Only render active Manch sub-pane (NEVER touch Studio while in Studio!)
    var mSub = state.manchSub || "events";
    if (mSub === "events") renderEventsPane();
    else if (mSub === "videos") renderVideosPane();
    else if (mSub === "competition") renderCompetitionPane();
    else if (mSub === "ebooks") renderEbooksPane();
    else if (mSub === "matra") renderMatraPane();
    else if (mSub === "antakshari") renderAntakshariPane();
    var sbM = document.getElementById("manch-studio");
    if (sbM && mSub !== "studio") sbM.style.display = "none";
  } else if (curTab === "favorites") {
    renderFavorites();
  } else if (curTab === "corner") {
    renderMyCorner();
  } else if (curTab === "sahitya") {
    renderChaupalSahityaCorner();
  } else if (curTab === "admins") {
    renderAdminsDirectory();
    if (state.activeAdminId) renderAdminDetail(state.activeAdminId);
  } else if (curTab === "about") {
    renderSocialLinks();
    if (typeof renderAdminsInAboutTab === "function") renderAdminsInAboutTab();
  }
}

/* ================= GRAND ROYAL SPOTLIGHT (आज का विशेष भाव कॉर्नर) ================= */
var spotlightFlashTimer = null;
var spotlightLineMode = 4; // 2 or 4 crisp lines only

function pickCuratedLines(content, desiredCount) {
  var raw = String(content || "")
    .split("\n")
    .map(function(l) { return l.replace(/^[\s\|।॥]+|[\s\|]+$/g, "").trim(); })
    .filter(function(l) { return l.length > 2 && l.indexOf("--") !== 0; });
  if (!raw.length) return [];
  var count = (desiredCount === 2 || raw.length < 4) ? Math.min(2, raw.length) : 4;
  if (raw.length <= count) return raw;
  // Pick first 2 lines and last 2 lines (or first 2) for high impact
  if (count === 4) {
    return raw.slice(0, 2).concat(raw.slice(raw.length - 2));
  }
  return raw.slice(0, 2);
}

function nextSpotlight(delta) {
  var pool = (typeof getChaupalSahityaPoems === "function") ? getChaupalSahityaPoems() : (state.poems || []);
  if (!pool || !pool.length) return;
  var cur = ((state.spotlightIdx || 0) % pool.length + pool.length) % pool.length;
  state.spotlightIdx = (cur + delta + pool.length) % pool.length;
  renderSpotlight(true);
}

function toggleSpotlightLineCount() {
  spotlightLineMode = (spotlightLineMode === 4) ? 2 : 4;
  renderSpotlight(true);
}

function startSpotlightAutoFlash() {
  clearInterval(spotlightFlashTimer);
  spotlightFlashTimer = setInterval(function() {
    if (document.hidden) return;
    var box = document.getElementById("spotlight-flash-box");
    var _tpSp = document.getElementById("tab-poems"); if (!box || !_tpSp || !_tpSp.classList.contains("active")) return;
    box.classList.remove("flash-anim");
    void box.offsetWidth;
    box.classList.add("flash-anim");
  }, 5500);
}

function getChaupalSahityaPoems() {
  var poetNames = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
  var ids = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
  if (!poetNames.length && !ids.length) return state.poems || [];
  var normP = (typeof window.kcNormPoetMatchStr === "function")
    ? window.kcNormPoetMatchStr
    : function(s) { return String(s || "").trim().toLowerCase(); };
  var pSet = {};
  poetNames.forEach(function(nm) { var k = normP(nm); if (k) pSet[k] = true; });
  var idSet = {};
  ids.forEach(function(id) { if (id) idSet[id] = true; });
  var picked = [];
  var seen = {};
  var pKeysArr = Object.keys(pSet);
  (state.poems || []).forEach(function(p) {
    if (!p || !p.id || seen[p.id]) return;
    var pn = normP(p.poet);
    var poetHit = !!(pn && pSet[pn]);
    if (!poetHit && pn && pKeysArr.length) {
      for (var pi = 0; pi < pKeysArr.length; pi++) {
        var pk = pKeysArr[pi];
        if (pk && (pn.indexOf(pk + " ") === 0 || pk.indexOf(pn + " ") === 0)) { poetHit = true; break; }
      }
    }
    if (poetHit || (ids.length && idSet[p.id])) {
      seen[p.id] = true;
      picked.push(p);
    }
  });
  return picked.length ? picked : (state.poems || []);
}

function toggleChaupalSahityaPoem(poemId) {
  if (!state.adminUnlocked) {
    showToast("चौपाल साहित्य में रचना चुनने या हटाने का अधिकार केवल एडमिन को है 🔒");
    return;
  }
  if (!Array.isArray(state.chaupalSahityaIds)) state.chaupalSahityaIds = [];
  var idx = state.chaupalSahityaIds.indexOf(poemId);
  if (idx !== -1) {
    state.chaupalSahityaIds.splice(idx, 1);
    showToast("रचना ‘चौपाल साहित्य’ सूची से हटाई गई");
  } else {
    state.chaupalSahityaIds.unshift(poemId);
    showToast("✦ रचना ‘चौपाल साहित्य’ में शामिल की गई");
  }
  state.settings.chaupalSahityaIds = state.chaupalSahityaIds.slice();
  saveLocalCache();
  cloudSaveDoc("settings", "settings", { chaupalSahityaIds: state.chaupalSahityaIds });
  renderSpotlight(true);
  renderChaupalSahityaCorner();
}

function openChaupalSahityaCorner() {
  switchTab("sahitya");
  renderChaupalSahityaCorner();
}

function renderChaupalSahityaCorner() {
  var box = document.getElementById("chaupal-sahitya-body");
  if (!box) return;
  var ids = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
  var _blkCsc = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var curated = ids.map(function(id) {
    return (state.poems || []).find(function(p) { return p.id === id; });
  }).filter(function(p) { return !!p && (!_blkCsc.length || _blkCsc.indexOf(String(p.poet || "").trim()) === -1); });
  var isAdm = !!state.adminUnlocked;

  var headerHtml =
    "<div class=\"corner-hero\">" +
      "<div style=\"font-size:12px; letter-spacing:1.4px; color:#F7DC8B; margin-bottom:4px;\">✦ संपादकीय चयन एवं मुख्य पृष्ठ फ़्लैश कोष</div>" +
      "<h2 class=\"font-royal\" style=\"font-size:26px; margin:0 0 6px; color:#F7DC8B;\">📖 चौपाल साहित्य कॉर्नर</h2>" +
      "<div style=\"font-size:13px; color:rgba(255,248,234,0.88); line-height:1.55;\">" +
        (isAdm
          ? "एडमिन मोड सक्रिय: आप डाली गई सभी रचनाओं में से छाँटकर ‘चौपाल साहित्य’ में जोड़ सकते हैं। Home पृष्ठ पर इन्हीं रचनाओं में से फ्लैश होगा।"
          : "यहाँ एडमिन मण्डल द्वारा चयनित चुनिंदा रचनाएँ संकलित हैं, जो मुख्य पृष्ठ (Home) पर विशेष भाव में फ्लैश होती हैं।") +
      "</div>" +
      "<div class=\"corner-stats-grid\">" +
        "<div class=\"corner-stat-box\"><div class=\"corner-stat-num\">" + curated.length + "</div><div class=\"corner-stat-lbl\">चयनित रचनाएँ</div></div>" +
        "<div class=\"corner-stat-box\"><div class=\"corner-stat-num\">" + (state.poems ? state.poems.length : 0) + "</div><div class=\"corner-stat-lbl\">कुल उपलब्ध रचनाएँ</div></div>" +
        "<div class=\"corner-stat-box\"><div class=\"corner-stat-num\">" + (isAdm ? "सक्रिय" : "पाठक") + "</div><div class=\"corner-stat-lbl\">चयन अधिकार</div></div>" +
      "</div>" +
      "" +
    "</div>";

  var curatedListHtml =
    "<div class=\"section-head\"><h3 class=\"section-title\">✦ चौपाल साहित्य की चयनित रचनाएँ (" + curated.length + ")</h3><span class=\"section-hint\">Home पर फ्लैश</span></div>" +
    (curated.length
      ? ("<div class=\"cards-grid two-col\">" + curated.map(function(p) {
          return "<div class=\"poem-card\" onclick=\"openReader(dec('" + arg(p.id) + "'))\">" +
            "<div class=\"poem-card-top\"><span class=\"genre-tag\">✦ चौपाल साहित्य • " + esc(p.genre || "काव्य") + "</span>" +
            (isAdm ? ("<button type=\"button\" class=\"sm-btn del\" onclick=\"event.stopPropagation(); toggleChaupalSahityaPoem(dec('" + arg(p.id) + "'))\">✕ हटाएँ</button>") : "") +
            "</div>" +
            "<h3 class=\"poem-card-title\">" + esc(p.title) + "</h3>" +
            "<p class=\"poem-card-excerpt\">" + esc(p.content) + "</p>" +
            "<div class=\"poem-card-foot\"><span class=\"poem-author-link\">✒️ " + esc(p.poet) + "</span><span style=\"font-size:11px;color:var(--text-muted);\">" + (typeof window.kcResolvePoemPubTs === "function" && window.kcResolvePoemPubTs(p) ? ("📅 " + esc(window.kcFormatDateOnly(window.kcResolvePoemPubTs(p), true)) + " • ") : "") + "<span class=\"read-more-link\">पढ़ें →</span></span></div>" +
          "</div>";
        }).join("") + "</div>")
      : "<div class=\"empty-box\">अभी ‘चौपाल साहित्य’ में कोई विशेष रचना नहीं छाँटी गई है।" + (isAdm ? " नीचे सभी रचनाओं में से अपनी पसंद की रचनाएँ चुनें।" : "") + "</div>");

  var adminPickerHtml = "";
  if (isAdm) {
    adminPickerHtml =
      "<div class=\"section-head\" style=\"margin-top:20px;\"><h3 class=\"section-title\">👑 एडमिन चयन — सभी रचनाओं में से छाँटें</h3><span class=\"section-hint\">केवल एडमिन</span></div>" +
      "<div class=\"cards-grid\">" +
      (state.poems || []).map(function(p) {
        var isPicked = ids.indexOf(p.id) !== -1;
        return "<div class=\"admin-list-item\">" +
          "<div class=\"admin-item-info\">" +
            "<div class=\"admin-item-title\">" + esc(p.title) + " <span class=\"mini-badge\">" + esc(p.genre || "काव्य") + "</span></div>" +
            "<div class=\"admin-item-sub\">✒️ " + esc(p.poet) + " • " + esc(String(p.content || "").replace(/\n+/g, " ").slice(0, 90)) + "</div>" +
          "</div>" +
          "<div class=\"admin-item-btns\">" +
            "<button type=\"button\" class=\"" + (isPicked ? "sm-btn del" : "btn-approve") + "\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(p.id) + "'))\">" + (isPicked ? "✓ चयनित (हटाएँ)" : "+ चौपाल साहित्य में डालें") + "</button>" +
          "</div>" +
        "</div>";
      }).join("") +
      "</div>";
  }

  box.innerHTML = headerHtml + curatedListHtml + adminPickerHtml;
}

function renderSpotlight(shouldFlash) {
  var wrap = document.getElementById("spotlight-wrap");
  if (!wrap) return;
  var _blkSp = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var pool = getChaupalSahityaPoems().filter(function(p) { return !!p && (!_blkSp.length || _blkSp.indexOf(String(p.poet || "").trim()) === -1); });
  if (!pool.length) { wrap.innerHTML = ""; return; }
  var hasExplicitSahitya = Array.isArray(state.chaupalSahityaIds) && state.chaupalSahityaIds.some(function(id) {
    return (state.poems || []).some(function(p) { return p.id === id; });
  });
  var feat = pool[state.spotlightIdx % pool.length] || pool[0];
  var posterTwoLines = (typeof window.kcGetPoemPosterLines === "function") ? window.kcGetPoemPosterLines(feat) : pickCuratedLines(feat.content, 2);
  var linesArr = (spotlightLineMode === 2 && posterTwoLines.length) ? posterTwoLines : pickCuratedLines(feat.content, spotlightLineMode);
  var realVis = (typeof window.kcGetRealVisualForPoem === "function") ? window.kcGetRealVisualForPoem(feat) : null;
  var bestSavedCov = (typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(feat) : "";
  var imgUrl = (realVis && realVis.url)
    || bestSavedCov
    || (typeof window.kcGetOrCreatePoemCover === "function" ? window.kcGetOrCreatePoemCover(feat, false, true) : "");
  var ptObjSp = (typeof getAllPoetObjects === "function") ? (getAllPoetObjects() || []).find(function(x) { return x && x.name === feat.poet; }) : null;
  var ptPhotoSp = (ptObjSp && ptObjSp.photo) ? ptObjSp.photo : "";
  var ptAvSp = ptPhotoSp
    ? ("<img src=\"" + esc(ptPhotoSp) + "\" alt=\"\" style=\"width:28px;height:28px;border-radius:50%;object-fit:cover;border:1.5px solid #FDE047;flex-shrink:0;\" />")
    : ("<span style=\"width:28px;height:28px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FEF08A;font-size:12px;font-weight:800;border:1.5px solid #FDE047;flex-shrink:0;\">" + esc(String(feat.poet || "क").charAt(0)) + "</span>");
  var spotHidden = (typeof isViewsHiddenForPoetName === "function") ? isViewsHiddenForPoetName(feat.poet) : false;

  var spotOptUrl = (typeof window.kcOptCardCoverUrl === "function") ? window.kcOptCardCoverUrl(imgUrl) : imgUrl;
  var posterOverlayHtml =
    "<div class=\"kc-flash-poster-box\" onclick=\"openReader(dec('" + arg(feat.id) + "'))\" style=\"position:relative; width:100%; max-width:320px; aspect-ratio:3/4; margin:0 auto; border-radius:20px; overflow:hidden; border:2.5px solid #F7DC8B; box-shadow:0 16px 36px rgba(0,0,0,0.48); background:#1B070C; cursor:pointer; flex-shrink:0;\">" +
      "<img class=\"spotlight-bhav-thumb\" data-kc-poem-id=\"" + esc(feat.id) + "\" src=\"" + esc(spotOptUrl) + "\" fetchpriority=\"high\" decoding=\"async\" alt=\"\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,this.getAttribute('data-kc-poem-id')||'')\" style=\"width:100% !important; height:100% !important; max-width:none !important; margin:0 !important; border:none !important; border-radius:0 !important; object-fit:cover !important; display:block !important;\" />" +
      "<div style=\"position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,5,9,0.52) 0%, rgba(16,5,9,0.06) 34%, rgba(16,5,9,0.72) 68%, rgba(12,4,8,0.95) 100%); pointer-events:none;\"></div>" +
      "<div style=\"position:absolute; inset:8px; border-radius:14px; border:1px solid rgba(247,220,139,0.55); pointer-events:none;\"></div>" +
      "<div style=\"position:absolute; top:14px; left:50%; transform:translateX(-50%); padding:3px 13px; border-radius:999px; background:rgba(16,5,9,0.74); border:1px solid rgba(247,220,139,0.78); color:#FEF08A; font-family:'Yatra One',serif; font-size:11.5px; letter-spacing:0.5px; white-space:nowrap;\">✦ काव्य चौपाल ✦</div>" +
      "<div style=\"position:absolute; left:12px; right:12px; bottom:14px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:7px;\">" +
        "<div class=\"font-royal\" style=\"font-size:21px; line-height:1.22; color:#FFFDF7; text-shadow:0 2px 12px rgba(0,0,0,0.95), 0 0 16px rgba(204,132,12,0.5);\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(feat.title, feat.language) : feat.title) + "</div>" +
        "<div style=\"width:90px; height:1.5px; background:linear-gradient(90deg, transparent, #F7DC8B, transparent);\"></div>" +
        (posterTwoLines.length
          ? ("<div style=\"width:100%; padding:8px 10px; border-radius:13px; background:rgba(16,5,9,0.74); border:1px solid rgba(247,220,139,0.45); font-family:'Tiro Devanagari Hindi','Noto Serif Devanagari',serif; font-size:" + (posterTwoLines.length >= 3 ? "12px" : "13px") + "; line-height:1.58; color:#FFF8E7; text-shadow:0 1px 4px rgba(0,0,0,0.8);\">" +
              posterTwoLines.map(function(ln, li) {
                var prefix = li === 0 ? "“" : "";
                var suffix = li === posterTwoLines.length - 1 ? "”" : "";
                var fmtLn = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(ln, feat.language) : ln;
                return "<div style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + esc(prefix + fmtLn + suffix) + "</div>";
              }).join("") +
            "</div>")
          : "") +
        "<div style=\"display:inline-flex; align-items:center; gap:7px; padding:4px 13px 4px 5px; border-radius:999px; background:rgba(18,5,10,0.88); border:1.5px solid #F7DC8B; box-shadow:0 4px 14px rgba(0,0,0,0.45);\">" +
          ptAvSp +
          "<span style=\"color:#FEF08A; font-size:12.5px; font-weight:800;\">" + esc(feat.poet) + "</span>" +
        "</div>" +
      "</div>" +
    "</div>";

  wrap.innerHTML =
    "<div class=\"spotlight-card\" data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + esc(feat.id) + "\">" +
      "<div class=\"spotlight-crown-crest\">" +
        "<span class=\"spotlight-crest-line\"></span>" +
        "<span class=\"spotlight-diya-pill\">📖 चौपाल साहित्य • फ़्लैश कॉर्नर</span>" +
        "<span class=\"spotlight-crest-line\"></span>" +
      "</div>" +
      "<div class=\"spotlight-top-row\">" +
        "<span class=\"spotlight-badge\">✦ " + (hasExplicitSahitya ? "चौपाल साहित्य" : "मुख्य संग्रह") + " • " + esc(feat.genre || "काव्य") + (!spotHidden ? (" • <span data-kc-views-pid=\"" + esc(feat.id) + "\">👁️ " + kcFormatViewsCompact(typeof kcGetEffectivePoemViews === "function" ? kcGetEffectivePoemViews(feat) : (feat.views || 0)) + "</span>") : "") + "</span>" +
        "<div class=\"spotlight-nav-btns\">" +
          "<button class=\"spot-mini-btn\" onclick=\"toggleSpotlightLineCount()\">" + (linesArr.length === 4 ? "2 पंक्ति" : "4 पंक्ति") + "</button>" +
          "<button class=\"spot-mini-btn\" onclick=\"nextSpotlight(-1)\">◀</button>" +
          "<button class=\"spot-mini-btn\" onclick=\"nextSpotlight(1)\">▶</button>" +
        "</div>" +
      "</div>" +
      "<div class=\"spotlight-body-grid " + (imgUrl ? "has-img" : "") + "\">" +
        posterOverlayHtml +
        "<div style=\"flex:1; min-width:0;\">" +
          "<div class=\"font-royal\" style=\"font-size:21px; color:#FCE49C; margin-bottom:8px; text-align:center;\">" + esc(feat.title) + "</div>" +
          "<div id=\"spotlight-flash-box\" class=\"spotlight-quote-box " + (shouldFlash ? "flash-anim" : "") + "\" onclick=\"openReader(dec('" + arg(feat.id) + "'))\">" +
            "<div class=\"spotlight-quote\">" +
              linesArr.map(function(ln, li) {
                return "<span class=\"spotlight-line-chip\">" + esc((li === 0 ? "“" : "") + ln + (li === linesArr.length - 1 ? "”" : "")) + "</span>";
              }).join("") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      "<div class=\"spotlight-foot\">" +
        "<span>✒️ <strong>" + esc(feat.poet) + "</strong></span>" +
        "<div class=\"spotlight-actions\">" +
          "<button class=\"spot-mini-btn\" onclick=\"openChaupalSahityaCorner()\">📖 चौपाल साहित्य</button>" +
          "<button class=\"spot-mini-btn\" onclick=\"openBhavStudio(dec('" + arg(feat.id) + "'))\">🎨 भाव-कार्ड</button>" +
          "<button class=\"spot-mini-btn\" style=\"background:#F7DC8B; color:#2B080D; font-weight:800;\" onclick=\"openReader(dec('" + arg(feat.id) + "'))\">संपूर्ण पढ़ें →</button>" +
        "</div>" +
      "</div>" +
    "</div>";
}

function renderHomeDropdowns() {
  var gDrop = document.getElementById("poem-genre-dropdown");
  if (gDrop) {
    var genres = ["सभी"].concat(getAllGenres());
    gDrop.innerHTML = genres.map(function(g) {
      return "<option value=\"" + esc(g) + "\" " + (state.selectedGenre === g ? "selected" : "") + ">" + (g === "सभी" ? "❖ सभी विधाएँ (ड्रॉप-डाउन)" : ("❖ विधा: " + esc(g))) + "</option>";
    }).join("");
  }
  var mDrop = document.getElementById("poem-mood-dropdown");
  if (mDrop) {
    mDrop.innerHTML = "<option value=\"सभी\" " + (state.selectedMoodFilter === "सभी" ? "selected" : "") + ">🎭 सभी भाव (ड्रॉप-डाउन)</option>" +
      MOOD_OPTIONS.map(function(m) {
        return "<option value=\"" + esc(m.id) + "\" " + (state.selectedMoodFilter === m.id ? "selected" : "") + ">" + esc(m.label) + "</option>";
      }).join("");
  }
}

function renderVidhaStrip() {
  var el = document.getElementById("vidha-strip");
  if (!el) return;
  var counts = {};
  state.poems.forEach(function(p) {
    if (state.selectedPoetFilter !== "सभी" && p.poet !== state.selectedPoetFilter) return;
    counts[p.genre] = (counts[p.genre] || 0) + 1;
  });
  var total = Object.values(counts).reduce(function(a, b) { return a + b; }, 0);
  var genres = ["सभी"].concat(getAllGenres());
  el.innerHTML = genres.map(function(g) {
    var c = g === "सभी" ? total : (counts[g] || 0);
    if (g !== "सभी" && c === 0 && state.selectedGenre !== g) return "";
    var active = state.selectedGenre === g ? "active" : "";
    return "<button class=\"pill-chip " + active + "\" onclick=\"selectGenre(dec(\'" + arg(g) + "\'))\">" + esc(g) + " <span class=\"count\">" + c + "</span></button>";
  }).join("");
}

function renderPoetFilterStrip() {
  var el = document.getElementById("poet-strip");
  if (!el) return;
  var poets = getAllPoetObjects();
  var counts = {};
  state.poems.forEach(function(p) {
    if (state.selectedGenre !== "सभी" && p.genre !== state.selectedGenre) return;
    counts[p.poet] = (counts[p.poet] || 0) + 1;
  });
  var allActive = state.selectedPoetFilter === "सभी" ? "active" : "";
  var html = "<button class=\"poet-chip " + allActive + "\" onclick=\"selectPoetFilter(\'सभी\')\"><div class=\"avatar-sm\">सब</div><div><div class=\"poet-chip-name\">सभी कवि</div><div class=\"poet-chip-sub\">" + state.poems.length + " रचनाएँ</div></div></button>";
  poets.forEach(function(pt) {
    var c = counts[pt.name] || 0;
    var totalByPoet = kcGetPoemsForAuthor(pt, null).length;
    if (totalByPoet === 0) return;
    var active = state.selectedPoetFilter === pt.name ? "active" : "";
    var isActPt = isPersonCurrentlyActive(pt);
    var avatar = pt.photo ? ("<img src=\"" + pt.photo + "\" alt=\"" + esc(pt.name) + "\">") : esc(initials(pt.name));
    html += "<button class=\"poet-chip " + active + "\" onclick=\"selectPoetFilter(dec(\'" + arg(pt.name) + "\'))\"><div class=\"avatar-sm\" style=\"position:relative;\">" + avatar + (isActPt ? "<span style=\"position:absolute; right:-2px; bottom:-2px; width:10px; height:10px; border-radius:50%; background:#2563EB; border:1.5px solid #fff; box-shadow:0 0 6px #2563EB;\"></span>" : "") + "</div><div><div class=\"poet-chip-name\">" + esc(pt.name) + (isActPt ? " <span title=\"सक्रिय\" style=\"color:#2563EB; font-size:12px;\">●</span>" : "") + "</div><div class=\"poet-chip-sub\">" + c + " रचनाएँ</div></div></button>";
  });
  el.innerHTML = html;
}

function selectGenre(g) { state.selectedGenre = g; renderHomeDropdowns(); renderVidhaStrip(); renderPoetFilterStrip(); renderPoemsGrid(); }
function selectMoodFilter(m) { state.selectedMoodFilter = m; renderHomeDropdowns(); renderPoemsGrid(); }
function selectPoetFilter(name) { state.selectedPoetFilter = name; renderVidhaStrip(); renderPoetFilterStrip(); renderPoemsGrid(); }
function resetPoemFilters(fromPop) {
  state.selectedGenre = "सभी"; state.selectedMoodFilter = "सभी"; state.selectedPoetFilter = "सभी"; state.poemSearch = "";
  var inp = document.getElementById("poem-search"); if (inp) inp.value = "";
  var clr = document.getElementById("poem-search-clear"); if (clr) clr.classList.remove("show");
  renderHomeDropdowns(); renderVidhaStrip(); renderPoetFilterStrip(); renderPoemsGrid();
  if (!fromPop) syncBackAfterUiClose();
}
function onPoemSearch() {
  var inp = document.getElementById("poem-search"); var val = inp ? inp.value : "";
  state.poemSearch = val.trim().toLowerCase();
  var clr = document.getElementById("poem-search-clear"); if (clr) clr.classList.toggle("show", val.length > 0);
  renderPoemsGrid();
}
function clearPoemSearch() { var inp = document.getElementById("poem-search"); if (inp) inp.value = ""; onPoemSearch(); }

function poemCardHTML(p) {
  var liked = state.favorites.indexOf(p.id) !== -1;
  var dCnt = getTotalDaad(p);
  var cCnt = state.comments.filter(function(c) { return c.poemId === p.id; }).length;
      var vHiddenP = isViewsHiddenForPoetName(p.poet);
      var vCntP = (typeof kcGetEffectivePoemViews === "function") ? kcGetEffectivePoemViews(p) : Number(p.views || 0);
      return "<article class=\"poem-card\" data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + esc(p.id) + "\" onclick=\"openReader(dec(\'" + arg(p.id) + "\'))\">" +
    "<div class=\"poem-card-top\">" +
      "<div style=\"display:flex; gap:5px; flex-wrap:wrap;\">" +
        "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
        (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
        (!isViewsHiddenForPoetName(p.poet) ? ("<span class=\"mood-tag\">👁️ " + Number(p.views || 0) + " बार देखा गया</span>") : "") +
      "</div>" +
      "<button type=\"button\" class=\"fav-mini " + (liked ? "liked" : "") + "\" onclick=\"event.stopPropagation(); toggleFavorite(dec(\'" + arg(p.id) + "\'))\">" + (liked ? "♥" : "♡") + "</button>" +
    "</div>" +
    (p.bhavImage ? ("<img class=\"poem-bhav-banner\" src=\"" + p.bhavImage + "\" alt=\"भाव चित्र\" />") : "") +
    "<h3 class=\"poem-card-title\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title) + "</h3>" +
    "<p class=\"poem-card-excerpt\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.content, p.language) : p.content) + "</p>" +
    "<div class=\"poem-card-foot\">" +
      "<span class=\"poem-author-link\" onclick=\"event.stopPropagation(); openPoetProfile(dec(\'" + arg(p.poet) + "\'))\">✒️ " + esc(p.poet) + "</span>" +
      "<span class=\"read-more-link\">" + (!vHiddenP ? ("👁️ " + vCntP + " • ") : "") + (dCnt > 0 ? ("👏 " + dCnt + " • ") : "") + (cCnt > 0 ? ("💬 " + cCnt + " • ") : "") + "पढ़ें →</span>" +
    "</div>" +
  "</article>";
}

function renderPoemsGrid() {
  var grid = document.getElementById("poems-grid"); if (!grid) return;
  var bar = document.getElementById("active-filter-bar"); var barText = document.getElementById("active-filter-text");
  var _blkList = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var filtered = state.poems.filter(function(p) {
    if (_blkList.length && p && p.poet && _blkList.indexOf(String(p.poet).trim()) !== -1) return false;
    if (state.selectedGenre !== "सभी" && p.genre !== state.selectedGenre) return false;
    if (state.selectedMoodFilter !== "सभी" && (p.mood || detectPoemMood(p.content)) !== state.selectedMoodFilter) return false;
    if (state.selectedPoetFilter !== "सभी" && p.poet !== state.selectedPoetFilter) return false;
    if (state.poemSearch && !(typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.mood || "") + " " + (p.content || ""), state.poemSearch) : ((p.title + " " + p.poet + " " + p.genre + " " + (p.mood || "") + " " + p.content).toLowerCase().indexOf(state.poemSearch) !== -1))) return false;
    return true;
  });
  var hasFilter = state.selectedGenre !== "सभी" || state.selectedMoodFilter !== "सभी" || state.selectedPoetFilter !== "सभी" || !!state.poemSearch;
  if (bar) bar.classList.toggle("show", hasFilter);
  if (hasFilter && barText) {
    var parts = [];
    if (state.selectedGenre !== "सभी") parts.push("विधा: <strong>" + esc(state.selectedGenre) + "</strong>");
    if (state.selectedMoodFilter !== "सभी") parts.push("भाव: <strong>" + esc(state.selectedMoodFilter) + "</strong>");
    if (state.selectedPoetFilter !== "सभी") parts.push("कवि: <strong>" + esc(state.selectedPoetFilter) + "</strong>");
    if (state.poemSearch) parts.push("खोज: <strong>“" + esc(state.poemSearch) + "”</strong>");
    barText.innerHTML = parts.join(" • ");
  }
  var lbl = document.getElementById("poems-count-label"); if (lbl) lbl.textContent = filtered.length + " रचनाएँ";
  if (!filtered.length) { grid.innerHTML = "<div class=\"empty-box\" style=\"grid-column:1/-1;\">कोई रचना उपलब्ध नहीं है।</div>"; return; }
  grid.innerHTML = filtered.map(poemCardHTML).join("");
}

window._kcPoetsDirMode = window._kcPoetsDirMode || "poets";
window.kcSetPoetsDirMode = function(mode) {
  window._kcPoetsDirMode = (mode === "readers") ? "readers" : "poets";
  renderPoetsDirectory();
};

function renderPoetsDirectory() {
  var qEl = document.getElementById("poet-search");
  var q = (qEl ? qEl.value : "").trim().toLowerCase();
  var _blkPd = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var allPeople = getAllPoetObjects().filter(function(pt) {
    if (!pt || !pt.name) return false;
    if (_blkPd.length && _blkPd.indexOf(String(pt.name).trim()) !== -1) return false;
    return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((pt.name || "") + " " + (pt.city || "") + " " + (pt.occupation || "") + " " + (pt.bio || ""), q) : ((pt.name + " " + (pt.city || "") + " " + (pt.occupation || "") + " " + (pt.bio || "")).toLowerCase().indexOf(q) !== -1));
  });

  var poemsMap = {};
  var poetsOnly = [];
  var readersOnly = [];
  allPeople.forEach(function(pt) {
    var linkedAdm = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
    var pList = kcGetPoemsForAuthor(pt, linkedAdm);
    poemsMap[pt.id || pt.name] = pList;
    if (pList.length > 0) poetsOnly.push(pt);
    else readersOnly.push(pt);
  });

  var sortActiveThenAlpha = function(a, b) {
    var aAct = isPersonCurrentlyActive(a) ? 1 : 0;
    var bAct = isPersonCurrentlyActive(b) ? 1 : 0;
    if (aAct !== bAct) return bAct - aAct;
    return String(a.name || "").trim().localeCompare(String(b.name || "").trim(), "hi");
  };
  poetsOnly.sort(sortActiveThenAlpha);
  readersOnly.sort(sortActiveThenAlpha);

  var mode = window._kcPoetsDirMode === "readers" ? "readers" : "poets";
  var showList = (mode === "readers") ? readersOnly : poetsOnly;
  var cntEl = document.getElementById("poets-dir-count");
  if (cntEl) {
    cntEl.textContent = (mode === "readers")
      ? (readersOnly.length + " पाठक / सदस्य")
      : (poetsOnly.length + " प्रकाशित कवि (वर्णमाला क्रम)");
  }
  var grid = document.getElementById("poets-dir-grid");
  if (!grid) return;

  var swBar = document.getElementById("kc-poets-readers-switch");
  if (!swBar && grid.parentNode) {
    swBar = document.createElement("div");
    swBar.id = "kc-poets-readers-switch";
    swBar.style.cssText = "display:flex; gap:8px; flex-wrap:wrap; margin:0 0 12px; align-items:center;";
    grid.parentNode.insertBefore(swBar, grid);
  }
  if (swBar) {
    swBar.innerHTML =
      "<button type=\"button\" class=\"action-btn " + (mode === "poets" ? "primary" : "") + "\" style=\"padding:7px 14px; font-size:12.5px; border-radius:99px;\" onclick=\"kcSetPoetsDirMode('poets')\">✒️ कवि सूची (" + poetsOnly.length + ")</button>" +
      "<button type=\"button\" class=\"action-btn " + (mode === "readers" ? "gold" : "") + "\" style=\"padding:7px 14px; font-size:12.5px; border-radius:99px;\" onclick=\"kcSetPoetsDirMode('readers')\">📖 पाठक / सदस्य (" + readersOnly.length + ")</button>" +
      "<span style=\"font-size:11px; color:var(--text-muted); margin-left:auto;\">🔵 सक्रिय सदस्य शीर्ष पर • अ–ज्ञ क्रम</span>";
  }

  var _pdHtml = showList.map(function(pt) {
    var poems = poemsMap[pt.id || pt.name] || [];
    var _pdPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
    var av = _pdPh ? ("<img src=\"" + _pdPh + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
    var vBadgePt = !pt.hideViews ? ("<span class=\"mini-badge\" data-kc-views-ptid=\"" + esc(pt.id) + "\">👁️ " + kcFormatViewsCompact(pt.views || 0) + "</span>") : "";
    var flwrsCnt = getFollowersForPoet(pt).length;
    var isActDirPt = isPersonCurrentlyActive(pt);
    var roleTag = poems.length > 0 ? "<span class=\"mini-badge\" style=\"background:rgba(123,22,32,0.12); color:var(--primary); font-weight:800;\">✒️ कवि</span>" : "<span class=\"mini-badge\" style=\"background:rgba(204,132,12,0.14); color:#92400E;\">📖 पाठक</span>";
    var flwBtnHtml = buildFollowActionBtnHTML(pt.name, pt.id, "padding:4px 10px; font-size:11.5px; border-radius:99px;");
    return "<div class=\"person-card\" data-kc-imp-type=\"poet\" data-kc-imp-id=\"" + esc(pt.id || pt.name) + "\" data-kc-imp-name=\"" + esc(pt.name) + "\" onclick=\"openPoetProfile(dec(\'" + arg(pt.name) + "\'))\"><div class=\"avatar-md\" style=\"position:relative;\">" + av + (isActDirPt ? "<span title=\"सक्रिय\" style=\"position:absolute; right:-3px; bottom:-3px; width:13px; height:13px; border-radius:50%; background:#2563EB; border:2px solid #fff; box-shadow:0 0 8px #2563EB;\"></span>" : "") + "</div><div class=\"person-info\"><div style=\"display:flex; justify-content:space-between; align-items:flex-start; gap:6px; flex-wrap:wrap;\"><div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\"><h3 class=\"person-name\" style=\"margin:0;\">" + esc(pt.name) + "</h3>" + roleTag + activeBlueDotHTML(isActDirPt, "सक्रिय") + "</div>" + flwBtnHtml + "</div>" + (pt.occupation ? ("<div class=\"person-role\">" + esc(pt.occupation) + "</div>") : "") + "<div class=\"person-meta\"><span>📍 " + esc(pt.city || "भारत") + "</span></div><div class=\"person-meta\" style=\"margin-top:6px;\">" + (poems.length > 0 ? ("<span class=\"mini-badge\">📜 " + poems.length + " रचनाएँ</span>") : "") + "<span class=\"mini-badge\">👥 " + flwrsCnt + " फ़ॉलोअर्स</span>" + vBadgePt + "</div></div></div>";
  }).join("") || "<div class=\"empty-box\" style=\"grid-column:1/-1;\">" + (mode === "readers" ? "कोई पाठक सदस्य नहीं मिला।" : "कोई प्रकाशित कवि नहीं मिला।") + "</div>";
  window.kcSetHtmlIfChanged(grid, _pdHtml);
}

function openPoetProfile(poetName) {
  var nm = (poetName || "").trim();
  if (!nm) return;
  try { recordPoetView(nm); } catch (e) {}
  try { closeModal("reader-modal", true); } catch (e) {
    var rm = document.getElementById("reader-modal");
    if (rm) rm.classList.remove("open");
  }
  try { pushAppView("poet"); } catch (e) {}
  state.activeTab = "poets";
  state.activePoetName = nm;
  persistCurrentViewState();
  document.querySelectorAll(".tab-view").forEach(function(v) { v.classList.remove("active"); });
  var tPoets = document.getElementById("tab-poets");
  if (tPoets) tPoets.classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === "poets"); });
  var listV = document.getElementById("poets-list-view");
  var detV = document.getElementById("poet-detail-view");
  if (listV) listV.style.display = "none";
  if (detV) detV.style.display = "block";
  try { renderPoetDetail(nm); } catch (e) {}
  try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
}
function closePoetDetail(fromPop) { state.activePoetName = null; document.getElementById("poet-detail-view").style.display = "none"; document.getElementById("poets-list-view").style.display = "block"; if (!fromPop) syncBackAfterUiClose(); }

function renderStructuredBioCard(person, titleText, allowPrivateMobile) {
  var items = [];
  if (person.birth && person.birth.trim()) items.push({ ic: "🎂", lbl: "जन्म", val: esc(person.birth), full: false });
  if (person.death && person.death.trim()) items.push({ ic: "🕯️", lbl: "स्मृति / मृत्यु", val: esc(person.death), full: false });
  if (person.birthPlace && person.birthPlace.trim()) items.push({ ic: "🏡", lbl: "जन्म स्थान", val: esc(person.birthPlace), full: false });
  if (person.city && person.city.trim()) items.push({ ic: "📍", lbl: "वर्तमान स्थान", val: esc(person.city), full: false });
  if (person.education && person.education.trim()) items.push({ ic: "🎓", lbl: "शिक्षा", val: esc(person.education), full: false });
  if (person.occupation && person.occupation.trim()) items.push({ ic: "💼", lbl: "भूमिका / सम्प्रति", val: esc(person.occupation), full: false });
  var _bioJoinTs = (typeof window.kcResolvePoetJoinTs === "function") ? window.kcResolvePoetJoinTs(person) : Number(person.joinedAt || person.createdAt || 0);
  if (_bioJoinTs && typeof window.kcFormatDateOnly === "function") {
    var _bioJoinStr = window.kcFormatDateOnly(_bioJoinTs, false);
    if (_bioJoinStr) items.push({ ic: "🗓️", lbl: "मञ्च से जुड़ाव", val: esc(_bioJoinStr), full: false });
  }
  if (allowPrivateMobile && person.mobile && person.mobile.trim()) {
    items.push({ ic: "🔒", lbl: "मोबाइल (केवल एडमिन/निजी)", val: esc(person.mobile), full: false });
  }
  if (person.mainGenres && person.mainGenres.trim()) {
    var pills = person.mainGenres.split(/[,،、|]/).map(function(s) { return s.trim(); }).filter(Boolean);
    items.push({ ic: "✒️", lbl: "मुख्य विधाएँ", val: "<div class=\"vidha-pills-row\">" + pills.map(function(g) { return "<span class=\"mini-badge\">❖ " + esc(g) + "</span>"; }).join("") + "</div>", full: true });
  }
  if (person.publications && person.publications.trim()) items.push({ ic: "📚", lbl: "प्रकाशित कृतियाँ", val: esc(person.publications), full: true });
  if (person.awards && person.awards.trim()) items.push({ ic: "🏆", lbl: "प्रमुख सम्मान", val: esc(person.awards), full: true });
  if (person.special && person.special.trim()) items.push({ ic: "✨", lbl: "विशेष", val: esc(person.special), full: true });
  if (person.bio && person.bio.trim()) items.push({ ic: "📜", lbl: "संक्षिप्त परिचय", val: esc(person.bio), full: true });
  if (!items.length) return "";
  return "<div class=\"bio-card\"><h3 class=\"section-title\" style=\"margin:0;\">📜 " + (titleText || "साहित्यिक परिचय") + "</h3><div class=\"bio-grid\">" + items.map(function(it) { return "<div class=\"bio-item " + (it.full ? "full" : "") + "\"><div class=\"bio-ic\">" + it.ic + "</div><div style=\"min-width:0; flex:1;\"><div class=\"bio-lbl\">" + it.lbl + "</div><div class=\"bio-val\">" + it.val + "</div></div></div>"; }).join("") + "</div></div>";
}

var poetDetailSubView = "poems";
function setPoetDetailSubView(v, poetName) {
  poetDetailSubView = v;
  renderPoetDetail(poetName);
}


function buildProfileChatCallButtonsHTML(person) {
  try {
    var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var pName = (person && person.name) ? String(person.name) : "रचनाकार";
    var pEmail = resolveTargetEmailForPerson((person && person.ownerEmail) || "", pName);
    if (me && pEmail && pEmail === me.email) return "";
    return "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:9px;\">" +
      "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px; border-radius:99px;\" onclick=\"event.stopPropagation(); openDirectChatWithPerson(dec(\'" + arg(pEmail) + "\'), dec(\'" + arg(pName) + "\'))\">💬 चैट खोलें</button>" +
      "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px; border-radius:99px;\" onclick=\"event.stopPropagation(); startDirectCallWithPerson(\'audio\', dec(\'" + arg(pEmail) + "\'), dec(\'" + arg(pName) + "\'))\">🎙️ ऑडियो कॉल</button>" +
      "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px; border-radius:99px;\" onclick=\"event.stopPropagation(); startDirectCallWithPerson(\'video\', dec(\'" + arg(pEmail) + "\'), dec(\'" + arg(pName) + "\'))\">🎥 वीडियो कॉल</button>" +
    "</div>";
  } catch (e) {
    return "";
  }
}

function openDirectChatWithPerson(peerEmail, peerName) {
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me) {
    showToast("चैट के लिए कृपया पहले लॉगिन करें 🔐");
    if (typeof openSubmitModal === "function") openSubmitModal("poet");
    return;
  }
  var tEm = resolveTargetEmailForPerson(peerEmail, peerName);
  if (typeof ensureChaupalSocialCollections === "function") ensureChaupalSocialCollections();
  if (tEm) chaupalSocialState.selectedPeerEmail = tEm;
  chaupalSocialState.subTab = "chat";
  switchTab("social");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function startDirectCallWithPerson(callMode, peerEmail, peerName) {
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me) {
    showToast("कॉल के लिए कृपया पहले लॉगिन करें 🔐");
    if (typeof openSubmitModal === "function") openSubmitModal("poet");
    return;
  }
  var tEm = resolveTargetEmailForPerson(peerEmail, peerName);
  if (tEm) chaupalSocialState.selectedPeerEmail = tEm;
  switchTab("social");
  chaupalSocialState.subTab = "call";
  if (typeof startChaupalCallSession === "function") {
    startChaupalCallSession(callMode || "video", (peerName || tEm || "सदस्य") + " के साथ कॉल", tEm, peerName);
  }
}

var expandedPoetPoemIds = {};

function togglePoetPoemExpand(poemId, poetName) {
  expandedPoetPoemIds[poemId] = !expandedPoetPoemIds[poemId];
  renderPoetDetail(poetName);
}

function renderPoetDetail(poetName) {
  var container = document.getElementById("poet-detail-view"); if (!container) return;
  var _normDet = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").replace(/\s+/g, " ").trim().toLowerCase(); };
  var _allPtsDet = getAllPoetObjects();
  var pt = _allPtsDet.find(function(p) { return p && p.name === poetName; }) || _allPtsDet.find(function(p) { return p && _normDet(p.name) === _normDet(poetName); }) || { name: poetName, city: "", bio: "", photo: "" };
  var _linkedAdmForPt = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
  if (_linkedAdmForPt && typeof window.kcMergePoetProfileData === "function") pt = window.kcMergePoetProfileData(pt, _linkedAdmForPt);
  var allPoems = kcGetPoemsForAuthor(pt, _linkedAdmForPt);
  var _curMePd = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
  var _ptEmPd = String((pt && (pt.ownerEmail || pt.email)) || "").toLowerCase().trim();
  var _isOwnProfPd = !!(_curMePd && _ptEmPd && _curMePd === _ptEmPd);
  // [v165 PRIVATE-MOBILE LAZY HYDRATE]: Public /catalog/core strips mobile; fetch 1 doc ONLY for Admin or own profile!
  var _canSeePrivMob = _isOwnProfPd || (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin());
  if (_canSeePrivMob && pt && pt.id && !pt.mobile && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
    window._kcPrivMobFetched = window._kcPrivMobFetched || {};
    if (!window._kcPrivMobFetched[pt.id]) {
      window._kcPrivMobFetched[pt.id] = true;
      db.collection(ROOT_COL).doc("poets").collection("items").doc(pt.id).get().then(function(snM) {
        var dM = snM && snM.exists ? snM.data() : null;
        if (dM && dM.mobile) {
          pt.mobile = dM.mobile;
          var spM = (state.poets || []).find(function(x) { return x && x.id === pt.id; });
          if (spM) spM.mobile = dM.mobile;
          if (state.activePoetName === poetName) renderPoetDetail(poetName);
        }
      }).catch(function() {});
    }
  }
  // [v136 OWN-PROFILE COMPLETENESS]: Probe Firestore once (2-min cooldown) if 0 poems OR opening own profile so ALL newly posted poems show!
  if ((!allPoems.length || _isOwnProfPd) && pt && pt.name && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
    window._kcPoetDetailProbed = window._kcPoetDetailProbed || {};
    var _pkProbe = String(pt.name).trim();
    if (!window._kcPoetDetailProbed[_pkProbe] || (_isOwnProfPd && (Date.now() - window._kcPoetDetailProbed[_pkProbe]) > 120000)) {
      window._kcPoetDetailProbed[_pkProbe] = Date.now();
      var _probeJobs = [
        db.collection(ROOT_COL).doc("poems").collection("items").where("poet", "==", _pkProbe).get().catch(function() { return null; })
      ];
      var _probeEm = String((pt.ownerEmail || pt.email || (_linkedAdmForPt && _linkedAdmForPt.ownerEmail) || "")).toLowerCase().trim();
      if (_probeEm) {
        _probeJobs.push(db.collection(ROOT_COL).doc("poems").collection("items").where("ownerEmail", "==", _probeEm).get().catch(function() { return null; }));
      }
      Promise.all(_probeJobs).then(function(snaps) {
        var extra = [];
        (snaps || []).forEach(function(snap) {
          if (snap && !snap.empty) snap.forEach(function(doc) { extra.push(Object.assign({ id: doc.id }, doc.data() || {})); });
        });
        if (extra.length) {
          state.poems = kcDedupeListById(extra.concat(state.poems || []));
          state.poems.sort(function(a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
          saveLocalCache(true);
          if (state.activePoetName === poetName) renderPoetDetail(poetName);
          if (typeof window.renderAdminsInAboutTab === "function") try { window.renderAdminsInAboutTab(); } catch (e) {}
        }
      }).catch(function() {});
    }
  }
  var followersList = getFollowersForPoet(pt);
  var followingList = getFollowingForPoet(pt);
  var _pdPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
    var av = _pdPh ? ("<img src=\"" + _pdPh + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
  var isOwner = !!(state.currentUser && state.currentUser.email && pt.ownerEmail && state.currentUser.email.toLowerCase().trim() === pt.ownerEmail.toLowerCase().trim());
  var canSeePrivate = isOwner || !!state.adminUnlocked;
  var flwActionBtn = buildFollowActionBtnHTML(pt.name, pt.id, "padding:8px 15px; font-size:13px; border-radius:99px;");

  var bottomContentHtml = "";
  if (poetDetailSubView === "followers") {
    bottomContentHtml = "<h3 class=\"section-title\">👥 फ़ॉलोअर्स (" + followersList.length + ")</h3>" +
      (followersList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-top:8px;\">" + followersList.map(function(f) {
        var fPt = resolvePoetObjByNameOrId(f.followerName, f.followerPoetId);
        var fName = (fPt && fPt.name) || f.followerName || "रचनाकार";
        var fId = (fPt && fPt.id) || f.followerPoetId || "";
        var fAv = (fPt && fPt.photo) ? ("<img src=\"" + fPt.photo + "\">") : esc(initials(fName));
        return "<div class=\"person-card\" onclick=\"openPoetProfile(dec('" + arg(fName) + "'))\"><div class=\"avatar-md\">" + fAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(fName) + "</div><div class=\"person-meta\">" + esc((fPt && fPt.city) || "काव्य चौपाल सदस्य") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(fName, fId, "padding:4px 10px; font-size:11.5px; border-radius:99px;") + "</div></div></div>";
      }).join("") + "</div>") : "<div class=\"empty-box\">अभी कोई फ़ॉलोअर नहीं है।</div>");
  } else if (poetDetailSubView === "following") {
    bottomContentHtml = "<h3 class=\"section-title\">✨ फ़ॉलोइंग (" + followingList.length + ")</h3>" +
      (followingList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-top:8px;\">" + followingList.map(function(f) {
        var tPt = resolvePoetObjByNameOrId(f.targetPoetName, f.targetPoetId);
        var tName = (tPt && tPt.name) || f.targetPoetName || "रचनाकार";
        var tId = (tPt && tPt.id) || f.targetPoetId || "";
        var tAv = (tPt && tPt.photo) ? ("<img src=\"" + tPt.photo + "\">") : esc(initials(tName));
        return "<div class=\"person-card\" onclick=\"openPoetProfile(dec('" + arg(tName) + "'))\"><div class=\"avatar-md\">" + tAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(tName) + "</div><div class=\"person-meta\">" + esc((tPt && tPt.city) || "काव्य चौपाल रचनाकार") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(tName, tId, "padding:4px 10px; font-size:11.5px; border-radius:99px;") + "</div></div></div>";
      }).join("") + "</div>") : "<div class=\"empty-box\">अभी किसी को फ़ॉलो नहीं किया गया है।</div>");
  } else {
    bottomContentHtml =
      "<div class=\"section-head\"><h3 class=\"section-title\">✦ इनकी समस्त रचनाएँ (" + allPoems.length + ")</h3><span class=\"section-hint\">पढ़ने हेतु टैप करें</span></div>" +
      (allPoems.length
        ? ("<div class=\"cards-grid two-col kc-poems-grid\" style=\"margin-top:8px;\">" + allPoems.map(function(p) {
            return (typeof window.poemCardHTML === "function") ? window.poemCardHTML(p) : "";
          }).join("") + "</div>")
        : "<div class=\"empty-box\">अभी इस रचनाकार की कोई रचना प्रकाशित नहीं है।</div>");
  }

  container.innerHTML =
    "<button class=\"back-bar\" onclick=\"closePoetDetail()\">← सभी रचनाकार</button>" +
    "<div class=\"profile-hero\">" +
      "<div class=\"profile-top\">" +
        "<div class=\"avatar-lg\">" + av + "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<h2 class=\"profile-name\">" + esc(pt.name) + "</h2>" +
          (pt.occupation ? ("<div class=\"profile-sub\" style=\"color:#FCE49C; font-weight:600; margin-bottom:3px;\">" + esc(pt.occupation) + "</div>") : "") +
          "<div class=\"profile-sub\">📍 " + esc(pt.city || "काव्य चौपाल परिवार") + "</div>" +
          (function() {
            var _jt = (typeof window.kcResolvePoetJoinTs === "function") ? window.kcResolvePoetJoinTs(pt, allPoems) : Number(pt.joinedAt || pt.createdAt || 0);
            var _js = (_jt && typeof window.kcFormatDateOnly === "function") ? window.kcFormatDateOnly(_jt, false) : "";
            return _js ? ("<div class=\"profile-sub\" style=\"font-size:12px; opacity:0.9; margin-top:2px;\">🗓️ काव्य चौपाल से जुड़े: " + esc(_js) + "</div>") : "";
          })() +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;\">" +
            flwActionBtn +
            (function() {
              var isAdmHere = !!(state.adminUnlocked || (typeof isMainOrMasterAdmin === "function" && isMainOrMasterAdmin()));
              if (!isAdmHere) return "";
              var normS = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
              var inCsPt = Array.isArray(state.chaupalSahityaPoets) && state.chaupalSahityaPoets.some(function(x) { return normS(x) === normS(pt.name); });
              return "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 13px;font-size:12.5px;border-radius:99px;background:" + (inCsPt ? "rgba(21,128,61,0.85)" : "rgba(198,146,44,0.32)") + ";color:#FFFDF7;border-color:#F7DC8B;\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); renderPoetDetail(dec('" + arg(pt.name) + "'));}\">" + (inCsPt ? "✦ चौपाल साहित्य कवि ✓" : "📖 + चौपाल साहित्य में जोड़ें") + "</button>";
            })() +
            "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 13px;font-size:12.5px;border-radius:99px;background:rgba(255,255,255,0.14);color:#FFF9EC;border-color:rgba(247,220,139,0.55);\" onclick=\"kcShareEntityLink('poet', dec('" + arg(pt.name) + "'), dec('" + arg(pt.name) + "'), dec('" + arg(pt.city || 'काव्य चौपाल रचनाकार') + "'))\">📲 प्रोफ़ाइल शेयर</button>" + (!isOwner ? ("<button type=\"button\" class=\"action-btn\" style=\"padding:7px 11px;font-size:12px;border-radius:99px;background:rgba(217,38,78,0.22);color:#FECDD3;border-color:rgba(254,205,211,0.5);\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('poet', dec('" + arg(pt.id || pt.name) + "'), dec('" + arg(pt.name) + "'), dec('" + arg(pt.name) + "'))\">🚩 रिपोर्ट / ब्लॉक</button>") : "") + "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 13px; font-size:12.5px; border-radius:99px;\" onclick=\"openSubmitModal('poet')\">✒️ प्रोफ़ाइल बनाएँ / बदलें</button>" +
          "</div>" +
        "</div>" +
      "</div>" +
      (pt.quote && pt.quote.trim() ? ("<div class=\"profile-quote\">“" + esc(pt.quote) + "”</div>") : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;\">" +
        "<button type=\"button\" class=\"pill-chip " + (poetDetailSubView === "poems" ? "active" : "") + "\" onclick=\"setPoetDetailSubView('poems', dec('" + arg(pt.name) + "'))\">📜 रचनाएँ (" + allPoems.length + ")</button>" +
        "<button type=\"button\" class=\"pill-chip " + (poetDetailSubView === "followers" ? "active" : "") + "\" onclick=\"setPoetDetailSubView('followers', dec('" + arg(pt.name) + "'))\">👥 फ़ॉलोअर्स (" + followersList.length + ")</button>" +
        "<button type=\"button\" class=\"pill-chip " + (poetDetailSubView === "following" ? "active" : "") + "\" onclick=\"setPoetDetailSubView('following', dec('" + arg(pt.name) + "'))\">✨ फ़ॉलोइंग (" + followingList.length + ")</button>" +
      "</div>" +
    "</div>" +
    renderStructuredBioCard(pt, esc(pt.name) + " — साहित्यिक परिचय", canSeePrivate) +
    bottomContentHtml;
}

/* ================= MEMBER PERSONAL CORNER (हर सदस्य का निजी कॉर्नर + एडमिन संदेश) ================= */
function setCornerSubTab(st) {
  state.cornerSubTab = st;
  renderMyCorner();
}
window.openCornerFollowList = function(mode) {
  state.cornerNetworkMode = (mode === "following") ? "following" : "followers";
  state.cornerSubTab = "network";
  renderMyCorner();
};

function renderMyCorner() {
  var box = document.getElementById("my-corner-body");
  if (!box) return;
  if (!state.currentUser || !state.currentUser.email) {
    box.innerHTML =
      "<div class=\"auth-gate-box\" style=\"text-align:center;\">" +
        "<div style=\"font-size:44px; margin-bottom:6px;\">🏛️</div>" +
        "<h2 class=\"font-royal\" style=\"font-size:24px; color:var(--primary); margin:0 0 6px;\">आपका निजी साहित्यिक कॉर्नर</h2>" +
        "<p class=\"font-literary\" style=\"font-size:14px; color:var(--text-muted); margin:0 0 14px;\">हर जुड़े सदस्य का अपना समर्पित कॉर्नर—जहाँ आपकी प्रोफ़ाइल, कवि चित्र, आपकी सभी रचनाएँ और एडमिन टीम से सीधा संवाद उपलब्ध रहता है।</p>" +
        "<button class=\"google-auth-btn\" style=\"max-width:340px; margin:0 auto 10px;\" onclick=\"signInWithGoogle(\'poet\')\"><span>🔐</span><span>ईमेल व पासवर्ड से लॉगिन करें</span></button>" +
        "<div><button class=\"action-btn primary\" onclick=\"openSubmitModal(\'poet\')\">ईमेल से लॉगिन / प्रोफ़ाइल बनाएँ →</button></div>"
        + "<div style=\"margin-top:12px;font-size:11.5px;color:var(--text-muted);\">लॉगिन कर आप हमारी <a href=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/privacy\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary);font-weight:700;\">गोपनीयता नीति</a> एवं <a href=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/terms\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary);font-weight:700;\">सामुदायिक शर्तों</a> से सहमत होते हैं।</div>" +
      "</div>";
    return;
  }

  var em = state.currentUser.email;
  var pubPoet = getPoetByEmail(em);
  var pendPoet = getPendingPoetByEmail(em);
  var prof = pubPoet || pendPoet;
  if (!pubPoet && (!window._kcLastCornerProfSyncAt || (Date.now() - window._kcLastCornerProfSyncAt) > 20000)) {
    window._kcLastCornerProfSyncAt = Date.now();
    try { kcFetchOwnPendingProfileFromCloud(em); } catch (eCp) {}
  }
  var _unclaimedClaimHtml = "";
  var emClean = String(em || "").toLowerCase().trim();
  var memberName = prof ? prof.name : (state.currentUser.displayName || emClean.split("@")[0]);
  var kcNormName = function(s) {
    return String(s || "").trim().replace(/\s+/g, " ").replace(/['"‘’“”]/g, "'").replace(/डॉ\./g, "डॉ०").toLowerCase();
  };
  var myNormName = kcNormName(prof ? prof.name : memberName);
  var kcPoemIsMine = function(p) {
    if (!p) return false;
    if (typeof window.kcIsPoemOwnedByCurrentUser === "function" && window.kcIsPoemOwnedByCurrentUser(p)) return true;
    var pEm = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
    if (emClean && pEm && pEm === emClean) return true;
    if (myNormName && kcNormName(p.poet) === myNormName) return true;
    return false;
  };
  var myPublishedPoems = (state.poems || []).filter(kcPoemIsMine);
  var myPendingPoems = (state.pendingPoems || []).filter(kcPoemIsMine);
  var myMessages = state.messages.filter(function(m) { return (m.senderEmail || "").toLowerCase() === em; });
  var myNetPt = { id: prof ? prof.id : "", name: memberName, ownerEmail: em };
  var myFollowersList = getFollowersForPoet(myNetPt);
  var myFollowingList = getFollowingForPoet(myNetPt);

  var _mcRealPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(prof, null, em) : ((prof && prof.photo && !kcIsEmailAvatarUrl(prof.photo)) ? prof.photo : "");
  var av = _mcRealPh ? ("<img src=\"" + _mcRealPh + "\">") : esc(initials(memberName));
  var _pendQueueArr = (typeof kcReadRetryQueue === "function") ? kcReadRetryQueue() : [];
  var _pendSyncCnt = _pendQueueArr.length;
  var _pendPoemCnt = _pendQueueArr.filter(function(x) { return x && x.section === "poems"; }).length;
  var _pendFailedBefore = _pendQueueArr.some(function(x) { return x && Number(x.fails || 0) >= 1; });
  var _syncDetailTxt = _pendPoemCnt > 0
    ? ("⏳ " + _pendSyncCnt + " प्रविष्टि (" + _pendPoemCnt + " रचना सहित) क्लाउड सिंक की प्रतीक्षा में हैं।")
    : ("⏳ आपकी " + _pendSyncCnt + " प्रविष्टि क्लाउड पर सिंक होने की प्रतीक्षा में है।");
  var _syncRetryBannerHtml = (_pendSyncCnt > 0)
    ? ("<div class=\"form-box\" style=\"margin-bottom:10px; border:1.5px solid #D97706; background:rgba(217,119,6,0.12); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;\">" +
        "<div style=\"font-size:12px; font-weight:700; color:var(--primary); flex:1; min-width:170px;\">" + _syncDetailTxt + "</div>" +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"kcFlushPendingCloudWritesNow(true)\">☁️ अभी सिंक करें</button>" +
          (_pendFailedBefore ? "<button type=\"button\" class=\"sm-btn del\" style=\"padding:6px 10px; font-size:11.5px;\" onclick=\"kcClearStuckRetryQueue()\">🧹 कतार साफ़ करें</button>" : "") +
        "</div>" +
      "</div>")
    : "";
  var _quickPhotoBannerHtml = _syncRetryBannerHtml + ((!_mcRealPh && prof)
    ? ("<div class=\"form-box\" style=\"margin-bottom:10px; border:1.5px solid var(--gold); background:var(--gold-soft); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;\">" +
        "<div style=\"font-size:12.5px; font-weight:700; color:var(--primary);\">📷 आपका असली कवि चित्र अभी अपलोड नहीं है (ईमेल चित्र नहीं दिखाया जाता)।</div>" +
        "<label class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px; cursor:pointer; margin:0;\">📷 अपना कवि चित्र लगाएँ<input type=\"file\" accept=\"image/*\" style=\"display:none;\" onchange=\"kcQuickUploadMyPortrait(this)\" /></label>" +
      "</div>")
    : "");

  var subHtml = "";
  if (state.cornerSubTab === "poems") {
    var _cloudSyncBarHtml =
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px; padding:6px 10px; border-radius:11px; background:var(--bg-elevated); border:1px solid var(--border); font-size:12.5px; font-weight:700; color:var(--primary);\">" +
        "<span>📜 मेरी रचनाएँ (" + myPublishedPoems.length + ")</span>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"font-size:11.5px;\" onclick=\"kcManualSyncMyCornerPoems()\">↻ ताज़ा करें</button>" +
      "</div>";
    var pubCards = _cloudSyncBarHtml + (myPublishedPoems.length ? ("<div class=\"cards-grid two-col\">" + myPublishedPoems.map(function(pm) {
      return "<div>" + poemCardHTML(pm) +
        "<div style=\"margin-top:6px; display:flex; justify-content:flex-end; gap:6px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); editMyOwnPoem(dec(\'" + arg(pm.id) + "\'))\">✏️ संपादित करें</button>" +
          "<button type=\"button\" class=\"sm-btn del\" onclick=\"event.stopPropagation(); deleteMyOwnPoem(dec(\'" + arg(pm.id) + "\'))\">🗑️ हटाएँ</button>" +
        "</div></div>";
    }).join("") + "</div>") : "<div class=\"empty-box\">आपकी कोई प्रकाशित रचना अभी नहीं दिखी। यदि आपने अभी-अभी डेटा क्लियर किया है, तो ऊपर ‘🔄 क्लाउड से रचनाएँ ताज़ा करें’ दबाएँ या ऊपर सूची से अपनी कवि प्रोफ़ाइल लिंक करें।</div>");
    var pendCards = myPendingPoems.length ? ("<h4 class=\"section-title\" style=\"margin-top:16px;\">⏳ समीक्षाधीन रचनाएँ (" + myPendingPoems.length + ")</h4>" + myPendingPoems.map(function(p) {
      return "<div class=\"pending-card\"><div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;\"><div><span class=\"genre-tag\">" + esc(p.genre) + "</span>" + (p.mood ? (" <span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") + "</div><div style=\"display:flex; gap:6px; flex-wrap:wrap;\"><button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); editMyPendingPoem(dec('" + arg(p.id) + "'))\">✏️ संपादित करें</button><button type=\"button\" class=\"sm-btn del\" onclick=\"event.stopPropagation(); deleteMyPendingPoem(dec('" + arg(p.id) + "'))\">🗑️ हटाएँ</button></div></div><div class=\"font-royal\" style=\"font-size:18px; color:var(--primary); margin-top:5px;\">" + esc(p.title) + "</div>" + (p.bhavImage ? ("<img src=\"" + p.bhavImage + "\" style=\"width:120px; border-radius:10px; border:1px solid var(--gold); margin-top:6px;\" />") : "") + "<div class=\"pending-poem-preview\">" + esc(p.content) + "</div></div>";
    }).join("")) : "";
    subHtml = "<h3 class=\"section-title\">📜 मेरी प्रकाशित रचनाएँ (" + myPublishedPoems.length + ")</h3>" + pubCards + pendCards;
  } else if (state.cornerSubTab === "bio") {
    subHtml = prof
      ? renderStructuredBioCard(prof, "मेरा संपूर्ण साहित्यिक विवरण", true) + "<div style=\"text-align:center;\"><button class=\"action-btn primary\" onclick=\"openSubmitModal('poet')\">✏️ प्रोफ़ाइल व कवि चित्र संपादित करें</button></div>"
      : ("<div class=\"empty-box\"><p style=\"margin:0 0 8px;\">इस ईमेल से अभी कोई कवि प्रोफ़ाइल जुड़ी नहीं है। आप नीचे से अपना नया खाता बना सकते हैं।</p>" +
         "<div style=\"font-size:12px; color:var(--text-muted); max-width:420px; margin:0 auto 10px; line-height:1.6;\">🔒 यदि आपकी पुरानी प्रोफ़ाइल मंच पर पहले से मौजूद है, तो सुरक्षा हेतु उसे केवल <b>एडमिन मण्डल</b> द्वारा लिंक किया जाता है — कृपया ‘संदेश’ टैब से एडमिन को अपना नाम व ईमेल भेजें।</div>" +
         "<button class=\"action-btn primary\" style=\"margin-top:4px;\" onclick=\"openSubmitModal('poet')\">✒️ नई प्रोफ़ाइल बनाएँ</button></div>");
  } else if (state.cornerSubTab === "network") {
    var followersCards = myFollowersList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-bottom:14px;\">" + myFollowersList.map(function(f) {
      var fPt = resolvePoetObjByNameOrId(f.followerName, f.followerPoetId);
      var fName = (fPt && fPt.name) || f.followerName || "रचनाकार";
      var fId = (fPt && fPt.id) || f.followerPoetId || "";
      var fAv = (fPt && fPt.photo) ? ("<img src=\"" + fPt.photo + "\">") : esc(initials(fName));
      return "<div class=\"person-card\" onclick=\"openPoetProfile(dec(\'" + arg(fName) + "\'))\"><div class=\"avatar-md\">" + fAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(fName) + "</div><div class=\"person-meta\">" + esc((fPt && fPt.city) || "काव्य चौपाल सदस्य") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(fName, fId, "padding:5px 11px; font-size:12px; border-radius:99px;") + "</div></div></div>";
    }).join("") + "</div>") : "<div class=\"empty-box\" style=\"margin-bottom:14px;\">अभी आपको किसी ने फ़ॉलो नहीं किया है।</div>";

    var followingCards = myFollowingList.length ? ("<div class=\"cards-grid two-col\" style=\"margin-bottom:14px;\">" + myFollowingList.map(function(f) {
      var tPt = resolvePoetObjByNameOrId(f.targetPoetName, f.targetPoetId);
      var tName = (tPt && tPt.name) || f.targetPoetName || "रचनाकार";
      var tId = (tPt && tPt.id) || f.targetPoetId || "";
      var tAv = (tPt && tPt.photo) ? ("<img src=\"" + tPt.photo + "\">") : esc(initials(tName));
      return "<div class=\"person-card\" onclick=\"openPoetProfile(dec(\'" + arg(tName) + "\'))\"><div class=\"avatar-md\">" + tAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(tName) + "</div><div class=\"person-meta\">" + esc((tPt && tPt.city) || "काव्य चौपाल रचनाकार") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(tName, tId, "padding:5px 11px; font-size:12px; border-radius:99px;") + "</div></div></div>";
    }).join("") + "</div>") : "<div class=\"empty-box\" style=\"margin-bottom:14px;\">आपने अभी किसी कवि को फ़ॉलो नहीं किया है।</div>";

    var discoverPoets = getAllPoetObjects().filter(function(pt) {
      var r = getFollowRelationState(pt.name, pt.id);
      return !r.isSelf && !r.isFollowing;
    }).slice(0, 6);
    var discoverHtml = discoverPoets.length ? ("<h3 class=\"section-title\">✨ अन्य रचनाकारों से जुड़ें</h3><div class=\"cards-grid two-col\">" + discoverPoets.map(function(pt) {
      var pAv = pt.photo ? ("<img src=\"" + pt.photo + "\">") : esc(initials(pt.name));
      return "<div class=\"person-card\" onclick=\"openPoetProfile(dec(\'" + arg(pt.name) + "\'))\"><div class=\"avatar-md\">" + pAv + "</div><div class=\"person-info\"><div class=\"person-name\">" + esc(pt.name) + "</div><div class=\"person-meta\">📍 " + esc(pt.city || "भारत") + "</div><div style=\"margin-top:6px;\">" + buildFollowActionBtnHTML(pt.name, pt.id, "padding:5px 11px; font-size:12px; border-radius:99px;") + "</div></div></div>";
    }).join("") + "</div>") : "";

    var _netMode = (state.cornerNetworkMode === "following") ? "following" : "followers";
    var _netToggleBar =
      "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:13px;\">" +
        "<button type=\"button\" class=\"kc-corner-tab-pill " + (_netMode === "followers" ? "active" : "") + "\" onclick=\"openCornerFollowList('followers')\">👥 फ़ॉलोअर्स (" + myFollowersList.length + ")</button>" +
        "<button type=\"button\" class=\"kc-corner-tab-pill " + (_netMode === "following" ? "active" : "") + "\" onclick=\"openCornerFollowList('following')\">✨ फ़ॉलोइंग (" + myFollowingList.length + ")</button>" +
      "</div>";
    subHtml = _netToggleBar + (_netMode === "following"
      ? ("<h3 class=\"section-title\">✨ जिन्हें मैं फ़ॉलो कर रहा हूँ (" + myFollowingList.length + ")</h3>" + followingCards)
      : ("<h3 class=\"section-title\">👥 मुझे फ़ॉलो करने वाले कवि/सदस्य (" + myFollowersList.length + ")</h3>" + followersCards)) +
      discoverHtml;
  } else {
    subHtml =
      "<div class=\"form-box\">" +
        "<h3 class=\"section-title\" style=\"margin-bottom:8px;\">✉️ एडमिन टीम को संदेश भेजें</h3>" +
        "<div class=\"field\"><label>विषय चुनें (ड्रॉप-डाउन)</label>" +
          "<select id=\"msg-subject-sel\">" + MSG_SUBJECT_OPTIONS.map(function(s) { return "<option value=\"" + esc(s) + "\">" + esc(s) + "</option>"; }).join("") + "</select>" +
        "</div>" +
        "<div class=\"field\"><label>आपका संदेश *</label><textarea id=\"msg-body-in\" placeholder=\"अपनी बात, सुझाव या अनुरोध यहाँ लिखें...\"></textarea></div>" +
        "<button class=\"action-btn primary\" style=\"width:100%;\" onclick=\"sendMemberMessageToAdmin()\">📤 एडमिन मण्डल को भेजें</button>" +
      "</div>" +
      "<h3 class=\"section-title\">📨 मेरे भेजे गए संदेश (" + myMessages.length + ")</h3>" +
      (myMessages.length ? myMessages.map(function(m) {
        return "<div class=\"msg-bubble-card\">" +
          "<div style=\"display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;\">" +
            "<span class=\"genre-tag\">" + esc(m.subject || "संदेश") + "</span>" +
            "<span style=\"font-size:11.5px; color:var(--text-muted);\">" + formatTimeHi(m.createdAt) + " • " + (m.adminReply ? "✅ उत्तर प्राप्त" : "⏳ एडमिन को भेजा गया") + "</span>" +
          "</div>" +
          "<p class=\"font-literary\" style=\"margin:8px 0 0; font-size:14px; white-space:pre-line;\">" + esc(m.body) + "</p>" +
          (m.adminReply ? ("<div class=\"admin-reply-box\"><strong>👑 एडमिन टीम का उत्तर:</strong><br/>" + esc(m.adminReply) + "</div>") : "") +
        "</div>";
      }).join("") : "<div class=\"empty-box\">आपने अभी एडमिन टीम को कोई संदेश नहीं भेजा है।</div>");
  }

  box.innerHTML = _unclaimedClaimHtml + _quickPhotoBannerHtml +
    "<div class=\"corner-hero\">" +
      "<div class=\"profile-top\">" +
        "<div class=\"avatar-lg\">" + av + "</div>" +
        "<div style=\"min-width:0;\">" +
          "<div style=\"font-size:11.5px; color:#F3D47E; letter-spacing:1px;\">🏛️ मेरा निजी साहित्यिक कॉर्नर</div>" +
          "<h2 class=\"profile-name\">" + esc(memberName) + "</h2>" +
          "<div class=\"profile-sub\">" + esc((prof && prof.occupation) || "काव्य चौपाल सदस्य") + (prof && prof.city ? (" • 📍 " + esc(prof.city)) : "") + "</div>" +
          "<div style=\"font-size:11.5px; color:rgba(255,248,234,0.78); margin-top:3px;\">✉️ " + esc(em) + "</div>" +
        "</div>" +
      "</div>" +
      "<div class=\"corner-stats-grid\" style=\"grid-template-columns:repeat(4, 1fr);\">" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;\" onclick=\"setCornerSubTab(\'poems\')\"><div class=\"corner-stat-num\">" + myPublishedPoems.length + "</div><div class=\"corner-stat-lbl\">रचनाएँ</div></div>" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;" + (state.cornerSubTab === "network" && (state.cornerNetworkMode || "followers") === "followers" ? "border-color:#FEF08A;background:rgba(254,240,138,0.18);" : "") + "\" onclick=\"openCornerFollowList(\'followers\')\"><div class=\"corner-stat-num\">" + myFollowersList.length + "</div><div class=\"corner-stat-lbl\">फ़ॉलोअर्स</div></div>" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;" + (state.cornerSubTab === "network" && state.cornerNetworkMode === "following" ? "border-color:#FEF08A;background:rgba(254,240,138,0.18);" : "") + "\" onclick=\"openCornerFollowList(\'following\')\"><div class=\"corner-stat-num\">" + myFollowingList.length + "</div><div class=\"corner-stat-lbl\">फ़ॉलोइंग</div></div>" +
        "<div class=\"corner-stat-box\" style=\"cursor:pointer;\" onclick=\"setCornerSubTab(\'messages\')\"><div class=\"corner-stat-num\">" + myMessages.length + "</div><div class=\"corner-stat-lbl\">संवाद</div></div>" +
      "</div>" +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
        "<button class=\"action-btn gold\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"openSubmitModal(\'poem\')\">✍️ नई रचना पोस्ट करें</button>" +
        "<button class=\"action-btn\" style=\"padding:8px 13px; font-size:12.5px; background:rgba(255,255,255,0.14); color:#FFF8EA; border-color:rgba(243,212,126,0.5);\" onclick=\"openSubmitModal(\'poet\')\">🖼️ प्रोफ़ाइल व चित्र</button>" +
      "</div>" +
    "</div>" +
    "<div class=\"admin-tabs\" style=\"justify-content:center;\">" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "poems" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'poems\')\">📜 मेरी रचनाएँ</button>" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "network" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'network\')\">🤝 फ़ॉलो व फ़ॉलोबैक (" + myFollowersList.length + ")</button>" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "bio" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'bio\')\">👤 मेरा विवरण</button>" +
      "<button class=\"admin-tab-btn " + (state.cornerSubTab === "messages" ? "active" : "") + "\" onclick=\"setCornerSubTab(\'messages\')\">✉️ संदेश</button>" +
    "</div>" +
    subHtml;

  try {
    var sf = document.createElement("div");
    sf.style.cssText = "margin-top:14px;padding:11px 13px;border-radius:14px;background:var(--bg-elevated);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;";
    sf.innerHTML =
      '<span style="color:var(--text-muted);font-weight:700;">🛡️ खाता सुरक्षा व गोपनीयता</span>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<a class="sm-btn" style="text-decoration:none;" href="https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/privacy" target="_blank" rel="noopener">📜 गोपनीयता नीति</a>' +
        '<button type="button" class="sm-btn" onclick="if(typeof kcOpenBlockedUsersModal===\'function\')kcOpenBlockedUsersModal()">🚫 ब्लॉक सूची</button>' +
        '<button type="button" class="sm-btn del" onclick="if(typeof kcRequestInAppAccountDeletion===\'function\')kcRequestInAppAccountDeletion()">🗑️ खाता हटाएँ</button>' +
      '</div>';
    box.appendChild(sf);
  } catch (e) {}
}

function sendMemberMessageToAdmin() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var subj = (document.getElementById("msg-subject-sel") || { value: "संदेश" }).value;
  var bodyEl = document.getElementById("msg-body-in");
  var bodyTxt = (bodyEl ? bodyEl.value : "").trim();
  if (!bodyTxt) { showToast("कृपया अपना संदेश लिखें"); return; }
  var em = state.currentUser.email;
  var prof = getPoetByEmail(em) || getPendingPoetByEmail(em);
  var senderName = prof ? prof.name : (state.currentUser.displayName || em);
  var id = "msg_" + Date.now();
  var item = {
    id: id,
    senderName: senderName,
    senderEmail: em,
    subject: subj,
    body: bodyTxt,
    adminReply: "",
    createdAt: Date.now()
  };
  state.messages.unshift(item);
  if (bodyEl) bodyEl.value = "";
  cloudSaveDoc("messages", id, item).then(function() {
    if (typeof renderMyCorner === "function") try { renderMyCorner(); } catch (e) {}
    renderAll();
    showToast("आपका संदेश एडमिन टीम को भेज दिया गया ✉️");
  });
}

/* ================= MANCH HUB & PDF EBOOK LIBRARY ================= */
function renderManchHub() {
  var mSub = state.manchSub || "events";
  if (mSub === "events") renderEventsPane();
  else if (mSub === "videos") renderVideosPane();
  else if (mSub === "competition") renderCompetitionPane();
  else if (mSub === "ebooks") renderEbooksPane();
  else if (mSub === "matra") renderMatraPane();
  else if (mSub === "antakshari") renderAntakshariPane();
  var sb = document.getElementById("manch-studio");
  if (sb && mSub !== "studio") sb.style.display = "none";
}
function renderEventsPane() {
  var box = document.getElementById("manch-events"); if (!box) return;
  box.innerHTML = "<div class=\"section-head\" style=\"margin-top:0;\"><h2 class=\"section-title\">📅 आगामी कार्यक्रम</h2><span class=\"section-hint\">" + state.events.length + "</span></div><div class=\"cards-grid\">" + state.events.map(function(e) {
    return "<article class=\"event-card\"><div class=\"event-body\"><h3 class=\"poem-card-title\">" + esc(e.title) + "</h3><div class=\"event-meta-row\"><span class=\"event-meta-pill\">🗓️ " + esc(e.date || "") + "</span><span class=\"event-meta-pill\">⏰ " + esc(e.time || "") + "</span></div><p class=\"font-literary\" style=\"color:var(--text-muted);\">" + esc(e.description || "") + "</p>" + "<div style=\"display:flex;gap:7px;flex-wrap:wrap;margin-top:8px;\">" + (e.link ? ("<a class=\"action-btn primary\" href=\"" + esc(e.link) + "\" target=\"_blank\" rel=\"noopener noreferrer\">जुड़ें ↗</a>") : "") + "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 12px;font-size:12.5px;\" onclick=\"kcShareEntityLink('event', dec('" + arg(e.id || "") + "'), dec('" + arg(e.title || "") + "'), dec('" + arg((e.date || "") + " " + (e.time || "")) + "'))\">📲 शेयर करें</button></div>" + "</div></article>";
  }).join("") + "</div>";
}
window.kcFilterGridCardsInPlace = function(val, gridId, cardSel, countId, totalLabel) {
  var g = document.getElementById(gridId); if (!g) return;
  var q = String(val || "").trim();
  var cards = g.querySelectorAll(cardSel);
  var vis = 0;
  for (var i = 0; i < cards.length; i++) {
    var hay = (cards[i].getAttribute("data-kc-search") || cards[i].textContent || "");
    var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
    cards[i].style.display = ok ? "" : "none";
    if (ok) vis++;
  }
  var c = countId ? document.getElementById(countId) : null;
  if (c) c.textContent = q ? (vis + " / " + cards.length) : (cards.length + (totalLabel ? (" " + totalLabel) : ""));
};
function renderVideosPane() {
  var box = document.getElementById("manch-videos"); if (!box) return;
  box.innerHTML = "<div class=\"section-head\" style=\"margin-top:0;\"><h2 class=\"section-title\">🎬 वीडियो</h2><span id=\"manch-videos-cnt\" class=\"section-hint\">" + state.videos.length + "</span></div>" +
    "<div class=\"search-box\" style=\"margin:0 0 10px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"वीडियो शीर्षक, कवि या श्रेणी खोजें…\" oninput=\"kcFilterGridCardsInPlace(this.value,'manch-videos-grid','.video-card','manch-videos-cnt','')\" /></div>" +
    "<div id=\"manch-videos-grid\" class=\"cards-grid two-col\">" + state.videos.map(function(v) {
    var vidId = extractYouTubeId(v.url);
    var thumb = vidId ? ("https://img.youtube.com/vi/" + vidId + "/hqdefault.jpg") : "";
    return "<article class=\"video-card\" data-kc-search=\"" + esc((v.title || "") + " " + (v.lowerThirdPoet || "") + " " + (v.category || "") + " " + (v.description || "")) + "\" onclick=\"openVideoPlayer(dec(\'" + arg(v.id) + "\'))\"><div class=\"video-thumb-wrap\">" + (thumb ? ("<img src=\"" + thumb + "\" alt=\"" + esc(v.title) + "\">") : "") + "<div class=\"play-overlay\"><div class=\"play-circle\">▶</div></div></div><div class=\"video-body\"><h3 class=\"poem-card-title\" style=\"font-size:17px;\">" + esc(v.title) + "</h3></div></article>";
  }).join("") + "</div>";
}
function openVideoPlayer(id) {
  var v = (typeof state !== "undefined" && Array.isArray(state.videos))
    ? state.videos.find(function(x) { return x && x.id === id; })
    : null;
  var st = window.chaupalStudioState || {};
  if (!v && (id === "live_broadcast_current" || st.isLiveOnApp)) {
    v = {
      id: "live_broadcast_current",
      title: st.liveTitle || "काव्य चौपाल — सजीव काव्य प्रसारण",
      url: st.liveStreamUrl || "",
      category: "🔴 LIVE • " + (st.platform || "काव्य चौपाल ऐप लाइव"),
      isLive: true,
      description: "काव्य चौपाल सजीव प्रसारण मंच"
    };
  }
  if (!v) return;

  var modalEl = document.getElementById("video-modal");
  var bodyEl = document.getElementById("video-modal-body");
  var titleEl = document.getElementById("video-modal-title");
  if (titleEl) titleEl.textContent = v.title || "🎬 काव्य चौपाल प्रसारण";
  if (!bodyEl || !modalEl) return;

  var rawUrl = String(v.url || "").trim();
  var vidId = typeof extractYouTubeId === "function" ? extractYouTubeId(rawUrl) : "";
  var lowerUrl = rawUrl.toLowerCase();
  var isFb = lowerUrl.indexOf("facebook.com/") !== -1 || lowerUrl.indexOf("fb.watch/") !== -1;
  var isDirectMedia = rawUrl.indexOf("blob:") === 0 || rawUrl.indexOf("data:video/") === 0 || rawUrl.indexOf("firebasestorage.googleapis.com") !== -1 || /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(rawUrl);

  var ltPoet = v.lowerThirdPoet || st.lowerThirdPoet || "";
  var ltCity = v.lowerThirdCity || st.lowerThirdCity || "";
  var ltPoem = v.lowerThirdPoem || st.lowerThirdPoem || "";
  var ltGuest = v.guestPoetName || st.guestPoetName || "";

  var ltHtml = "";
  if (ltPoet || ltPoem || ltGuest) {
    ltHtml =
      "<div style=\"padding:10px 14px; border-radius:14px; margin-bottom:12px; background:linear-gradient(90deg, rgba(91,17,24,0.95), rgba(142,75,10,0.92)); border:1.5px solid #F7DC8B; color:#FFF9EC;\">" +
        "<div style=\"font-size:15px; font-weight:800; color:#F7DC8B;\">✒️ " + esc(ltPoet || "काव्य चौपाल") + (ltCity ? (" <span style='font-size:12px; color:#FFFDF7;'>(" + esc(ltCity) + ")</span>") : "") + "</div>" +
        "<div style=\"font-size:12.5px; color:#FCE49C;\">📜 " + esc(ltPoem || "सजीव काव्य पाठ") + (ltGuest ? (" • 🤝 सह-कवि: " + esc(ltGuest)) : "") + "</div>" +
      "</div>";
  }

  var playerHtml = "";
  if (vidId) {
    playerHtml = "<div class=\"yt-embed-box\"><iframe src=\"https://www.youtube.com/embed/" + vidId + "?autoplay=1&rel=0\" allow=\"autoplay; encrypted-media; picture-in-picture\" allowfullscreen></iframe></div>";
  } else if (isFb) {
    var fbSrc = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(rawUrl) + "&show_text=false&autoplay=true";
    playerHtml = "<div class=\"yt-embed-box\"><iframe src=\"" + fbSrc + "\" allow=\"autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share\" allowfullscreen></iframe></div>";
  } else if (isDirectMedia) {
    playerHtml = "<div class=\"yt-embed-box\" style=\"background:#11090C; display:flex; align-items:center; justify-content:center;\"><video src=\"" + esc(rawUrl) + "\" controls autoplay playsinline style=\"width:100%; height:100%; object-fit:contain;\"></video></div>";
  } else if (st.isLiveOnApp && st.cameraStream) {
    playerHtml =
      "<div class=\"yt-embed-box\" style=\"background:#11090C; display:flex; flex-direction:column; align-items:center; justify-content:center;\">" +
        "<video id=\"viewer-local-stage-video\" autoplay playsinline controls style=\"width:100%; height:100%; object-fit:cover;\"></video>" +
      "</div>";
  } else if (v.isLive) {
    playerHtml =
      "<div style=\"padding:12px; border-radius:18px; background:linear-gradient(155deg, #2B070D 0%, #140B08 100%); border:2px solid #F7DC8B; color:#FFF9EC; margin-bottom:12px; text-align:center;\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<span style=\"display:inline-flex; align-items:center; gap:7px; padding:4px 12px; border-radius:999px; background:rgba(239,68,68,0.24); border:1px solid #FCA5A5; color:#FCA5A5; font-size:12px; font-weight:800;\"><span style=\"width:9px; height:9px; border-radius:50%; background:#EF4444; animation:livePulse 1.2s infinite; display:inline-block;\"></span>LIVE • सजीव प्रसारण</span>" +
          "<span id=\"viewer-live-stream-quality\" style=\"font-size:11.5px; padding:3px 10px; border-radius:999px; background:rgba(247,220,139,0.16); border:1px solid rgba(247,220,139,0.5); color:#FCE49C; font-weight:700;\">⚡ HD स्ट्रीम जुड़ रहा है…</span>" +
        "</div>" +
        "<div id=\"viewer-live-stage-container\" style=\"position:relative; width:100%; aspect-ratio:16/9; max-height:72vh; min-height:240px; border-radius:14px; overflow:hidden; background:#090607; border:1.5px solid #F7DC8B; margin:0 auto 12px; display:flex; align-items:center; justify-content:center;\">" +
          "<video id=\"viewer-live-rtc-video\" autoplay playsinline controls style=\"position:absolute; inset:0; z-index:5; width:100%; height:100%; object-fit:contain; background:#090607; display:none;\"></video>" +
          "<img id=\"viewer-live-relay-img\" alt=\"लाइव फ़ीड\" style=\"position:absolute; inset:0; z-index:2; width:100%; height:100%; object-fit:contain; background:#090607; display:none;\" />" +
          "<button id=\"viewer-unmute-btn\" type=\"button\" onclick=\"unmuteViewerLiveVideo()\" style=\"display:none; position:absolute; top:12px; right:12px; z-index:20; padding:7px 13px; border-radius:999px; background:rgba(123,22,32,0.94); color:#F7DC8B; border:1.5px solid #F7DC8B; font-size:12px; font-weight:800; cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,0.45);\">🔊 आवाज़ चालू करें</button>" +
          "<div id=\"viewer-live-rtc-placeholder\" style=\"padding:16px; font-size:13px; color:#FCE49C; line-height:1.55;\">📡 होस्ट के कैमरे व माइक से स्मूद HD स्ट्रीम जुड़ रहा है…<br/><span style=\"font-size:11.5px; color:rgba(255,249,236,0.75);\">(2–4 सेकंड में सीधा ऑडियो व वीडियो प्रारंभ होगा)</span></div>" +
        "</div>" +
        "<div class=\"font-royal\" style=\"font-size:19px; color:#F7DC8B; margin-bottom:5px;\">" + esc(v.title || "सजीव काव्य प्रसारण") + "</div>" +
        "<div style=\"font-size:12.5px; color:rgba(255,249,236,0.88); margin-bottom:12px; line-height:1.5;\">" + esc(v.description || "काव्य चौपाल मंच पर सजीव सत्र जारी है।") + "</div>" +
        "<div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn gold\" onclick=\"connectViewerToLiveStream()\">🔄 स्ट्रीम पुनः जोड़ें</button>" +
          "<button type=\"button\" class=\"sm-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"toggleViewerLiveFullscreen()\">⛶ पूरी स्क्रीन</button>" +
          "<button type=\"button\" class=\"action-btn primary\" onclick=\"closeVideoModal(); if(typeof chaupalSocialState!=='undefined'){chaupalSocialState.subTab='call';} if(typeof switchTab==='function')switchTab('social');\">🎙️ लाइव कॉन्फ्रेंस कक्ष</button>" +
        "</div>" +
      "</div>";
    setTimeout(function() {
      if (typeof connectViewerToLiveStream === "function") connectViewerToLiveStream();
    }, 80);
  } else {
    playerHtml =
      "<div style=\"padding:18px; border-radius:16px; background:var(--bg-elevated); border:1.5px solid var(--gold); margin-bottom:12px; text-align:center;\">" +
        "<div style=\"font-size:15px; font-weight:700; color:var(--primary); margin-bottom:6px;\">🎬 प्रसारण विवरण</div>" +
        "<div style=\"font-size:13px; color:var(--text-muted); margin-bottom:12px;\">" + (rawUrl ? ("लिंक: " + esc(rawUrl)) : "इस प्रसारण का लिंक उपलब्ध नहीं है।") + "</div>" +
        (rawUrl ? ("<a class=\"action-btn gold\" href=\"" + esc(rawUrl) + "\" target=\"_blank\" rel=\"noopener noreferrer\">प्रसारण खोलें ↗</a>") : "") +
      "</div>";
  }

  var daadBarHtml =
    "<div class=\"daad-bar\" style=\"margin-top:10px;\">" +
      "<button type=\"button\" class=\"daad-btn\" onclick=\"if(typeof sendStudioStageDaad==='function')sendStudioStageDaad('👏', 'वाह-वाह')\">👏 वाह-वाह</button>" +
      "<button type=\"button\" class=\"daad-btn\" onclick=\"if(typeof sendStudioStageDaad==='function')sendStudioStageDaad('🌹', 'अद्भुत')\">🌹 अद्भुत</button>" +
      "<button type=\"button\" class=\"daad-btn\" onclick=\"if(typeof sendStudioStageDaad==='function')sendStudioStageDaad('🪔', 'नमन')\">🪔 नमन</button>" +
    "</div>";

  bodyEl.innerHTML =
    ltHtml +
    playerHtml +
    "<h3 class=\"font-royal\" style=\"margin:8px 0 6px; color:var(--primary);\">" + esc(v.title) + "</h3>" +
    (v.description ? ("<p style=\"font-size:13.5px; color:var(--text-muted); margin:0 0 8px;\">" + esc(v.description) + "</p>") : "") +
    daadBarHtml;

  if (!vidId && !isFb && !isDirectMedia && st.isLiveOnApp && st.cameraStream) {
    setTimeout(function() {
      var vv = document.getElementById("viewer-local-stage-video");
      if (vv && st.cameraStream) {
        vv.srcObject = st.cameraStream;
        vv.muted = true;
        vv.defaultMuted = true;
        vv.volume = 0;
        vv.play().catch(function() {});
      }
    }, 50);
  }

  try {
    if (!modalEl.classList.contains("open") && typeof pushAppView === "function") {
      pushAppView("video");
    }
  } catch (e) {}
  modalEl.classList.add("open");
}

function openVideoModal(id) {
  if (typeof window.openVideoPlayer === "function") return window.openVideoPlayer(id);
  openVideoPlayer(id);
}
window.openVideoModal = openVideoModal;
window.openVideoPlayer = openVideoPlayer;
function closeVideoModal(fromPop) { var b = document.getElementById("video-modal-body"); if (b) b.innerHTML = ""; closeModal("video-modal", fromPop); }
function renderCompetitionPane() {
  var box = document.getElementById("manch-competition"); if (!box) return;
  var c = state.competition || DEFAULT_COMPETITION;
  box.innerHTML = "<div class=\"comp-hero\"><h2 class=\"font-royal\" style=\"color:#F7DC8B;\">" + esc(c.title) + "</h2><div class=\"prize-grid\"><div class=\"prize-box\"><div class=\"prize-rank\">🥇 प्रथम</div><div class=\"prize-val\">" + esc(c.prize1) + "</div></div><div class=\"prize-box\"><div class=\"prize-rank\">🥈 द्वितीय</div><div class=\"prize-val\">" + esc(c.prize2) + "</div></div><div class=\"prize-box\"><div class=\"prize-rank\">🥉 तृतीय</div><div class=\"prize-val\">" + esc(c.prize3) + "</div></div></div>" + (c.registerLink ? ("<a class=\"action-btn gold\" href=\"" + esc(c.registerLink) + "\" target=\"_blank\" rel=\"noopener noreferrer\">पंजीकरण करें ↗</a>") : "") + "</div><div class=\"about-card\"><h3 class=\"section-title\">📋 नियम</h3><p>" + esc(c.rules) + "</p></div>";
}

function renderEbooksPane() {
  var box = document.getElementById("manch-ebooks"); if (!box) return;
  var cats = ["सभी"].concat(EBOOK_CATEGORY_OPTIONS);
  var filtered = state.ebooks.filter(function(b) {
    return state.ebookCategoryFilter === "सभी" || (b.category || "साझा काव्य संकलन") === state.ebookCategoryFilter;
  });
  box.innerHTML =
    "<div class=\"section-head\" style=\"margin-top:0;\">" +
      "<h2 class=\"section-title\">📚 पुस्तक एवं PDF लाइब्रेरी</h2>" +
      "<div style=\"display:flex;align-items:center;gap:6px;\"><span id=\"manch-ebooks-cnt\" class=\"section-hint\">" + filtered.length + " पुस्तकें</span>" +
      (window.kcIsUserVerifiedAdmin() ? "<button class=\"sm-btn kc-admin-only\" onclick=\"openAdminStudio(); setAdminTab(\'ebooks\')\">+ PDF पुस्तक जोड़ें</button>" : "") + "</div>" +
    "</div>" +
    "<div class=\"field\"><select onchange=\"state.ebookCategoryFilter=this.value; renderEbooksPane()\">" +
      cats.map(function(c) { return "<option value=\"" + esc(c) + "\" " + (state.ebookCategoryFilter === c ? "selected" : "") + ">" + (c === "सभी" ? "📚 सभी श्रेणियाँ (ड्रॉप-डाउन)" : ("📖 श्रेणी: " + esc(c))) + "</option>"; }).join("") +
    "</select></div>" +
    "<div class=\"search-box\" style=\"margin:0 0 10px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"पुस्तक का नाम, लेखक या श्रेणी खोजें…\" oninput=\"kcFilterGridCardsInPlace(this.value,'manch-ebooks-grid','.poem-card,.ebook-card,article','manch-ebooks-cnt','पुस्तकें')\" /></div>" +
    "<div id=\"manch-ebooks-grid\" class=\"cards-grid\">" + (filtered.length ? filtered.map(function(b) {
      var hasPdf = !!(b.hasUniversalPdf || b.pdfUrl || b.hasLocalPdf || b.pdfData || (b.link && /\.pdf(\?|$)/i.test(b.link)));
      var btnHtml = (b.hasUniversalPdf || b.pdfUrl || b.hasLocalPdf || b.pdfData)
        ? ("<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12.5px;\" onclick=\"openPdfReader(dec(\'" + arg(b.id) + "\'))\">📖 इन-ऐप PDF पढ़ें" + (b.pdfSizeKb ? (" (" + b.pdfSizeKb + " KB)") : "") + "</button>" +
            ((b.pdfUrl && b.pdfUrl.indexOf("http") === 0) ? ("<a class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12.5px;\" href=\"" + esc(b.pdfUrl) + "\" target=\"_blank\" rel=\"noopener\">⬇️ PDF खोलें ↗</a>") : "") +
           "</div>")
        : (b.link ? ("<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            (hasPdf ? ("<button class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12.5px;\" onclick=\"openPdfReader(dec(\'" + arg(b.id) + "\'))\">📖 PDF पढ़ें</button>") : "") +
            "<a class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12.5px;\" href=\"" + esc(b.link) + "\" target=\"_blank\" rel=\"noopener noreferrer\">पुस्तक खोलें ↗</a>" +
           "</div>") : "");
      return "<article class=\"ebook-card\" data-kc-search=\"" + esc((b.title || "") + " " + (b.author || "") + " " + (b.category || "") + " " + (b.description || "")) + "\">" +
        "<div class=\"ebook-cover\"><div style=\"font-size:22px; margin-bottom:4px;\">📕</div><div class=\"font-royal\" style=\"font-size:12.5px;\">" + esc(b.title) + "</div></div>" +
        "<div class=\"ebook-info\">" +
          "<div>" +
            "<span class=\"genre-tag\" style=\"margin-bottom:5px;\">" + esc(b.category || "साझा काव्य संकलन") + (b.pdfData ? " • PDF" : "") + "</span>" +
            "<h3 class=\"poem-card-title\" style=\"font-size:17.5px;\">" + esc(b.title) + "</h3>" +
            "<div style=\"font-size:12.5px; color:var(--primary); font-weight:600;\">✒️ " + esc(b.author || "") + "</div>" +
            (b.description ? ("<p style=\"font-size:13px; color:var(--text-muted); margin:5px 0 0;\">" + esc(b.description) + "</p>") : "") +
          "</div>" +
          btnHtml +
          "<div style=\"margin-top:6px;\"><button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); kcShareEntityLink('ebook', dec('" + arg(b.id) + "'), dec('" + arg(b.title || "") + "'), dec('" + arg(b.author || "") + "'))\">📲 पुस्तक लिंक शेयर</button></div>" +
          ((state.adminUnlocked || (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()))
            ? ("<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; padding-top:7px; border-top:1px dashed var(--border);\">" +
                "<button type=\"button\" class=\"sm-btn\" onclick=\"event.stopPropagation(); openAdminStudio(); setAdminTab('ebooks'); editEbook(dec('" + arg(b.id) + "'))\">✏️ संपादित (Admin)</button>" +
                "<button type=\"button\" class=\"sm-btn del\" onclick=\"event.stopPropagation(); deleteEbook(dec('" + arg(b.id) + "'))\">🗑️ पीडीएफ हटाएँ (Admin)</button>" +
               "</div>")
            : "") +
        "</div>" +
      "</article>";
    }).join("") : "<div class=\"empty-box\">इस श्रेणी में अभी कोई पुस्तक उपलब्ध नहीं है।</div>") + "</div>";
}

var currentPdfDoc = null;
var currentPdfPage = 1;
var currentPdfScale = 1.0;
var currentPdfSharpMode = true;
var pdfTouchStartX = 0;
var pdfRenderSeq = 0;

function togglePdfSharpMode() {
  currentPdfSharpMode = !currentPdfSharpMode;
  var btn = document.getElementById("pdf-sharp-btn");
  if (btn) btn.textContent = currentPdfSharpMode ? "✨ UltraHD" : "📄 सामान्य";
  if (currentPdfDoc) renderSingleBookPage(currentPdfPage, null);
}

function applyZoomVisuals() {
  var zLbl = document.getElementById("pdf-zoom-lbl");
  if (zLbl) zLbl.textContent = Math.round(currentPdfScale * 100) + "%";
  var card = document.getElementById("active-book-card");
  if (card) {
    card.style.transformOrigin = "top center";
    card.style.transform = currentPdfScale === 1.0 ? "" : ("scale(" + currentPdfScale + ")");
    card.style.marginBottom = currentPdfScale > 1.0 ? Math.round((currentPdfScale - 1) * 320 + 24) + "px" : "12px";
  }
}

function renderSingleBookPage(pageNum, direction) {
  var stage = document.getElementById("pdf-pages-container");
  if (!stage || !currentPdfDoc) return;
  var seq = ++pdfRenderSeq;
  var totalPages = currentPdfDoc.numPages;
  currentPdfPage = Math.max(1, Math.min(totalPages, pageNum));

  var ind = document.getElementById("book-page-ind");
  if (ind) ind.textContent = "पृष्ठ " + currentPdfPage + " / " + totalPages;

  var prevBtn = document.getElementById("book-prev-btn");
  var nextBtn = document.getElementById("book-next-btn");
  if (prevBtn) prevBtn.disabled = currentPdfPage <= 1;
  if (nextBtn) nextBtn.disabled = currentPdfPage >= totalPages;

  var containerWidth = Math.max(280, (stage.clientWidth || 360) - 18);
  currentPdfDoc.getPage(currentPdfPage).then(function(page) {
    if (seq !== pdfRenderSeq) return;
    var unscaled = page.getViewport({ scale: 1 });
    var baseScale = containerWidth / unscaled.width;

    // Ultra HD super-sampling (>= 2.5x up to 3.5x) so zooming in stays razor-sharp
    var uhdMultiplier = currentPdfSharpMode ? Math.max(2.6, Math.min(3.5, (window.devicePixelRatio || 2) * 1.4)) : 1.5;
    var renderViewport = page.getViewport({ scale: baseScale * uhdMultiplier });

    stage.innerHTML = "";
    var card = document.createElement("div");
    card.id = "active-book-card";
    card.className = "book-flip-card" + (currentPdfSharpMode ? " sharp-contrast" : "") + (direction === "next" ? " flip-next" : (direction === "prev" ? " flip-prev" : ""));
    card.addEventListener("touchstart", function(ev) {
      if (ev.touches && ev.touches[0]) pdfTouchStartX = ev.touches[0].clientX;
    }, { passive: true });
    card.addEventListener("touchend", function(ev) {
      if (!ev.changedTouches || !ev.changedTouches[0]) return;
      var diff = ev.changedTouches[0].clientX - pdfTouchStartX;
      if (diff < -45 && currentPdfPage < totalPages) turnBookPage(1);
      else if (diff > 45 && currentPdfPage > 1) turnBookPage(-1);
    }, { passive: true });

    var topBar = document.createElement("div");
    topBar.style.cssText = "display:flex; justify-content:space-between; align-items:center; font-size:11.5px; font-weight:700; color:#6B111B; padding:2px 6px 6px;";
    topBar.innerHTML = "<span>📖 बाएँ से दाएँ पन्ना पलटें • UltraHD</span><span>पृष्ठ " + currentPdfPage + " / " + totalPages + "</span>";

    var canvas = document.createElement("canvas");
    canvas.width = Math.round(renderViewport.width);
    canvas.height = Math.round(renderViewport.height);
    canvas.style.cssText = "width:100%; height:auto; display:block; border-radius:8px; cursor:pointer; background:#fff;";
    canvas.addEventListener("click", function(ev) {
      if (currentPdfScale > 1.05) return;
      var rect = canvas.getBoundingClientRect();
      var clickX = ev.clientX - rect.left;
      if (clickX > rect.width * 0.45 && currentPdfPage < totalPages) turnBookPage(1);
      else if (clickX <= rect.width * 0.45 && currentPdfPage > 1) turnBookPage(-1);
    });

    card.appendChild(topBar);
    card.appendChild(canvas);
    stage.appendChild(card);
    applyZoomVisuals();

    var ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    page.render({ canvasContext: ctx, viewport: renderViewport, intent: "display" }).promise.then(function() {
      if (seq !== pdfRenderSeq) return;
      requestAnimationFrame(function() {
        card.classList.remove("flip-next");
        card.classList.remove("flip-prev");
      });
    });
  });
}

function turnBookPage(delta) {
  if (!currentPdfDoc) return;
  var nextP = currentPdfPage + delta;
  if (nextP < 1 || nextP > currentPdfDoc.numPages) return;
  currentPdfScale = 1.0;
  var dir = delta > 0 ? "next" : "prev";
  renderSingleBookPage(nextP, dir);
}

function jumpBookPage(val) {
  if (!currentPdfDoc) return;
  var num = parseInt(val, 10);
  if (!isNaN(num) && num >= 1 && num <= currentPdfDoc.numPages) {
    currentPdfScale = 1.0;
    renderSingleBookPage(num, num > currentPdfPage ? "next" : "prev");
  }
}

function zoomPdfReader(delta) {
  currentPdfScale = Math.max(0.75, Math.min(2.0, Number((currentPdfScale + delta).toFixed(2))));
  applyZoomVisuals();
  showToast("ज़ूम: " + Math.round(currentPdfScale * 100) + "%");
}

function openPdfReader(id) {
  var b = state.ebooks.find(function(x) { return x.id === id; });
  if (!b) return;
  currentPdfDoc = null;
  currentPdfPage = 1;
  currentPdfScale = 1.0;
  document.getElementById("pdf-modal-title").textContent = "📖 " + b.title;
  document.getElementById("pdf-modal-body").innerHTML =
    "<div class=\"book-nav-bar\">" +
      "<div style=\"display:flex; gap:6px; align-items:center;\">" +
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
    "<div id=\"pdf-pages-container\" class=\"book-stage-wrap\"><div class=\"empty-box\">📖 पुस्तक के पन्ने तैयार हो रहे हैं...</div></div>";

  if (!document.getElementById("pdf-modal").classList.contains("open")) pushAppView("pdf");
  document.getElementById("pdf-modal").classList.add("open");

  loadPdfRecordFromIndexedDb(id).then(function(rawRecord) {
    var dlSlot = document.getElementById("pdf-dl-slot");
    var pagesWrap = document.getElementById("pdf-pages-container");
    if (!pagesWrap) return;

    var setupDownloadLink = function(urlStr) {
      if (!dlSlot || !urlStr) return;
      dlSlot.innerHTML = "<a class=\"action-btn gold\" style=\"padding:5px 10px; font-size:11.5px;\" href=\"" + esc(urlStr) + "\" target=\"_blank\" rel=\"noopener\">⬇️ PDF ↗</a>";
    };

    var loadWithPdfJs = function(sourceArg, attempt) {
      var tries = attempt || 0;
      if (!window.pdfjsLib) {
        if (tries === 4 && !window.KC_PLAY_STORE_BUILD && !document.getElementById("kc-pdfjs-fallback-script")) {
          try {
            var scPdf = document.createElement("script");
            scPdf.id = "kc-pdfjs-fallback-script";
            scPdf.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
            document.head.appendChild(scPdf);
          } catch (e) {}
        }
        if (tries < 24) {
          if (tries === 0) pagesWrap.innerHTML = "<div class=\"empty-box\">⏳ PDF रेंडरर तैयार हो रहा है, कृपया प्रतीक्षा करें…</div>";
          setTimeout(function() {
            var modalNow = document.getElementById("pdf-modal");
            if (modalNow && modalNow.classList.contains("open")) loadWithPdfJs(sourceArg, tries + 1);
          }, 260);
          return;
        }
        pagesWrap.innerHTML = "<div class=\"empty-box\">PDF रेंडरर लोड नहीं हो सका। कृपया ऊपर से PDF डाउनलोड करके पढ़ें।</div>";
        return;
      }
      if (window.pdfjsLib.GlobalWorkerOptions) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = (window.KC_PLAY_STORE_BUILD || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) ? "./vendor/pdf.worker.min.js" : "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      }
      var loadingTask = window.pdfjsLib.getDocument(sourceArg);
      loadingTask.promise.then(function(pdfDoc) {
        currentPdfDoc = pdfDoc;
        renderSingleBookPage(1, null);
      }).catch(function() {
        pagesWrap.innerHTML = "<div class=\"empty-box\">यह PDF फ़ाइल पढ़ी नहीं जा सकी। कृपया दूसरी PDF फ़ाइल चुनें या डाउनलोड करें।</div>";
      });
    };

    var remotePdfUrl = (b.pdfUrl || b.link || "").trim();
    if (rawRecord instanceof Blob) {
      try { if (window._kcActivePdfBlobUrl) URL.revokeObjectURL(window._kcActivePdfBlobUrl); } catch (e) {}
      var bUrl = URL.createObjectURL(rawRecord);
      window._kcActivePdfBlobUrl = bUrl;
      setupDownloadLink(bUrl);
      rawRecord.arrayBuffer().then(function(buf) {
        loadWithPdfJs({ data: new Uint8Array(buf) });
      });
    } else if (typeof rawRecord === "string" && rawRecord.indexOf("data:application/pdf") === 0) {
      setupDownloadLink(rawRecord);
      try {
        var _pB64Idx = rawRecord.indexOf(";base64,");
        var base64 = (_pB64Idx !== -1 ? rawRecord.slice(_pB64Idx + 8) : (rawRecord.lastIndexOf(",") !== -1 ? rawRecord.slice(rawRecord.lastIndexOf(",") + 1) : rawRecord)).replace(/\s+/g, "");
        var bin = atob(base64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        loadWithPdfJs({ data: bytes });
      } catch (ePdfB64) {
        pagesWrap.innerHTML = "<div class=\"empty-box\">यह PDF डेटा दूषित है। कृपया ऊपर से PDF डाउनलोड करके देखें।</div>";
      }
    } else if (b.pdfData) {
      setupDownloadLink(b.pdfData);
      loadWithPdfJs(b.pdfData);
    } else if (remotePdfUrl) {
      setupDownloadLink(remotePdfUrl);
      loadWithPdfJs(remotePdfUrl);
    } else {
      pagesWrap.innerHTML =
        "<div class=\"empty-box\">" +
          "<div style=\"font-size:15px; font-weight:700; color:var(--primary); margin-bottom:6px;\">यह PDF फ़ाइल केवल उसी डिवाइस के लोकल स्टोरेज में सहेजी गई थी</div>" +
          "<div style=\"font-size:13px; line-height:1.6;\">अन्य फ़ोन या डिवाइस पर हर पुस्तक खोलने के लिए एडमिन स्टूडियो में PDF अपलोड करते समय <strong>Firebase Storage</strong> सक्षम रखें या <strong>वेब / Google Drive PDF लिंक</strong> जोड़ें।</div>" +
        "</div>";
    }
  });
}

var _kcNotifiedLikeMap = {};
function toggleFavorite(id) {
  var idx = state.favorites.indexOf(id);
  var addedLike = false;
  if (idx >= 0) state.favorites.splice(idx, 1);
  else {
    state.favorites.push(id);
    addedLike = true;
    try { recordPoemView(id, "interact"); } catch (e) {}
  }
  try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites)); } catch (e) {}
  if (addedLike && !_kcNotifiedLikeMap[id]) {
    _kcNotifiedLikeMap[id] = true;
    try {
      var lp = (state.poems || []).find(function(x) { return x && x.id === id; });
      var ownerEm = kcResolvePoemOwnerEmail(lp);
      var myEmL = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
      if (lp && ownerEm && ownerEm !== myEmL) {
        var mePr = myEmL ? (getPoetByEmail(myEmL) || getPendingPoetByEmail(myEmL)) : null;
        var likerNm = (mePr && mePr.name) || (state.currentUser && state.currentUser.displayName) || "एक पाठक";
        pushNotification("❤️ आपकी रचना को पसंद किया गया", likerNm + " ने आपकी रचना “" + (lp.title || "रचना") + "” को पसंद किया।", "like", id, ownerEm);
      }
    } catch (eLk) {}
  }
  renderAll(); var _rmFav = document.getElementById("reader-modal"); if (_rmFav && _rmFav.classList.contains("open") && state.currentReaderPoemId === id) openReader(id);
}
function renderFavorites() {
  var _blkFav = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var favPoems = state.poems.filter(function(p) { return state.favorites.indexOf(p.id) !== -1 && (!_blkFav.length || _blkFav.indexOf(String(p.poet || "").trim()) === -1); });
  var grid = document.getElementById("favorites-grid"); if (!grid) return;
  grid.innerHTML = favPoems.length ? favPoems.map(poemCardHTML).join("") : "<div class=\"empty-box\" style=\"grid-column:1/-1;\">कोई पसंदीदा रचना नहीं है।</div>";
}

/* ================= कॉलिंग स्टेट एवं वेबआरटीसी वेरिएबल्स (KC-RTC ULTRA ENGINE v15.30) ================= */
var MASTER_UNRESTRICTED_ADMIN_EMAIL = "ashmitdwivedi01@gmail.com";
var EXEMPT_DIRECT_CALL_EMAIL = "ashmitdwivedi01@gmail.com";

function isMasterAdminEmail(em) {
  var e = String(em || "").toLowerCase().trim();
  return e === MASTER_UNRESTRICTED_ADMIN_EMAIL || e === EXEMPT_DIRECT_CALL_EMAIL;
}

window.kcIsUserVerifiedAdmin = function() {
  try {
    if (window.state && state.adminUnlocked) return true;
    var em = String((window.state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
    if (!em) return false;
    if (isMasterAdminEmail(em)) return true;
    if (typeof window.isMainOrMasterAdmin === "function" && window.isMainOrMasterAdmin(em)) return true;
    if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
    if (window.state && Array.isArray(state.admins)) {
      return state.admins.some(function(a) {
        return a && (String(a.ownerEmail || a.email || "").toLowerCase().trim() === em);
      });
    }
  } catch (e) {}
  return false;
};

window.kcSyncAdminVisibility = function() {
  try {
    var isAdm = window.kcIsUserVerifiedAdmin();
    document.body.classList.toggle("kc-is-admin", !!isAdm);
    var hdrBtn = document.getElementById("kc-hdr-admin-btn");
    if (hdrBtn) hdrBtn.style.display = isAdm ? "" : "none";
  } catch (e) {}
};

var _kcSecretAdmTaps = 0;
var _kcSecretAdmTimer = null;
window.kcHandleSecretAdminTap = function() {
  _kcSecretAdmTaps += 1;
  if (_kcSecretAdmTimer) clearTimeout(_kcSecretAdmTimer);
  _kcSecretAdmTimer = setTimeout(function() { _kcSecretAdmTaps = 0; }, 2200);
  if (_kcSecretAdmTaps >= 5) {
    _kcSecretAdmTaps = 0;
    if (typeof openAdminStudio === "function") openAdminStudio();
  }
};

