/* KAVYA CHAUPAL v2.0.0 — MODULE JS 01D: READER, ADMIN STUDIO (LOCKED), POET CONTROLS, PROSODY & BOOT */
/* ================= NOTIFICATIONS MODAL ================= */
function openNotificationsModal() {
  if (!document.getElementById("notif-modal").classList.contains("open")) pushAppView("notifs");
  document.getElementById("notif-modal").classList.add("open");
  renderNotificationsModal();
}

function renderNotificationsModal() {
  var body = document.getElementById("notif-modal-body");
  if (!body) return;
  var myEmail = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
  var list = (state.notifications || []).filter(function(n) {
    if (!n) return false;
    var excl = String(n.excludeEmail || "").toLowerCase().trim();
    if (excl && myEmail && excl === myEmail) return false;
    var te = String(n.targetEmail || "").toLowerCase().trim();
    var tArr = Array.isArray(n.targetEmails) ? n.targetEmails.map(function(x) { return String(x || "").toLowerCase().trim(); }).filter(Boolean) : [];
    if (te && tArr.indexOf(te) === -1) tArr.unshift(te);
    return !tArr.length || (myEmail && tArr.indexOf(myEmail) !== -1);
  });
  body.innerHTML =
    (("Notification" in window && Notification.permission !== "granted")
      ? ("<div class=\"my-profile-card\" style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:12px;\">" +
          "<div style=\"font-size:12.5px;\"><strong>🔔 फ़ोन अलर्ट बंद हैं:</strong> रचना अप्रूवल, संदेश व कॉल की सूचना सीधे फ़ोन पर पाने हेतु अनुमति दें।</div>" +
          "<button class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"enableDevicePushNotifications()\">अनुमति दें ✓</button>" +
        "</div>")
      : "") +
    "<div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;\">" +
      "<span style=\"font-size:12.5px; color:var(--text-muted);\">कुल " + list.length + " सूचनाएँ</span>" +
      "<button class=\"sm-btn\" onclick=\"markAllNotifsRead()\">✓ सभी पढ़ी हुई चिह्नित करें</button>" +
    "</div>" +
    (list.length ? list.map(function(n) {
      var isUnread = state.readNotifIds.indexOf(n.id) === -1;
      var icMap = { comment: "💬", comment_reply: "↩️", poem: "📜", daad: "👏", like: "❤️", follow: "🤝", admin_edit: "✏️", poet_profile: "✒️", missed_call: "📵", call: "📞", social_chat: "💬", social_group: "👥", chat: "💬", message: "✉️", ugc_report: "🚩", swar_sabha: "🎙️", swar_sabha_archive: "⏳", live_broadcast: "🔴", approval: "✅", reply: "✉️", video: "🎬", ebook: "📚", event: "📅", competition: "🏆" };
      var ic = icMap[n.type] || "🪔";
      return "<div class=\"notif-card " + (isUnread ? "unread" : "") + "\" onclick=\"handleNotifClick(dec('" + arg(n.id) + "'))\">" +
        "<div class=\"notif-ic\">" + ic + "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<div style=\"font-weight:700; font-size:13.5px; color:var(--primary);\">" + esc(n.title) + "</div>" +
          "<div style=\"font-size:12.5px; color:var(--text); margin-top:2px; line-height:1.45;\">" + esc(n.body) + "</div>" +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-top:4px;\">" + formatTimeHi(n.createdAt) + (isUnread ? " • नई सूचना" : "") + "</div>" +
        "</div>" +
      "</div>";
    }).join("") : "<div class=\"empty-box\">अभी कोई सूचना नहीं है।</div>");
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderNotificationsModal:after", { body: body });
}

function markAllNotifsRead() {
  state.notifications.forEach(function(n) {
    if (state.readNotifIds.indexOf(n.id) === -1) state.readNotifIds.push(n.id);
  });
  try { localStorage.setItem(READ_NOTIF_KEY, JSON.stringify(state.readNotifIds)); } catch (e) {}
  renderAll();
  renderNotificationsModal();
}

window.kcNavigateToNotificationTarget = function(type, targetId) {
  var nt = String(type || "").trim().toLowerCase();
  var tid = String(targetId || "").trim();
  if (nt === "app_update" || tid.indexOf("app_update_") === 0) {
    switchTab("about");
    if (typeof window.kcCheckAppUpdateFromAbout === "function") setTimeout(window.kcCheckAppUpdateFromAbout, 220);
    return;
  }
  if ((nt === "comment" || nt === "comment_reply" || nt === "like") && tid.indexOf("vid:") === 0) {
    var vidRealId = tid.slice(4);
    openManchSub("videos");
    if (vidRealId && typeof openVideoPlayer === "function") setTimeout(function() { openVideoPlayer(vidRealId); }, 240);
    return;
  }
  if ((nt === "poem" || nt === "comment" || nt === "comment_reply" || nt === "daad" || nt === "like" || nt === "admin_edit") && tid) {
    var scrollToPoemComments = function(pIdNow) {
      // [v234 LIVE COMMENT SYNC & SCROLL]: Pull fresh Firestore comments for this poem & scroll to visible #kc-rich-poem-comments-holder!
      if (db && typeof ROOT_COL !== "undefined") {
        db.collection(ROOT_COL).doc("comments").collection("items").where("poemId", "==", pIdNow).get().then(function(snapC) {
          if (snapC && !snapC.empty) {
            var freshC = [];
            snapC.forEach(function(dc) { freshC.push(Object.assign({ id: dc.id }, dc.data() || {})); });
            if (freshC.length) {
              state.comments = kcDedupeListById(freshC.concat(state.comments || [])).sort(function(a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
              if (typeof window.kcRefreshPoemCommentsInReader === "function") window.kcRefreshPoemCommentsInReader(pIdNow);
            }
          }
        }).catch(function() {});
      }
      setTimeout(function() {
        var cmtSec = document.getElementById("kc-rich-poem-comments-holder") || document.querySelector("#reader-body .comments-section");
        if (cmtSec && cmtSec.scrollIntoView) cmtSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 320);
    };
    var openPoemWhenReady = function(tries) {
      var found = (state.poems || []).find(function(x) { return x && x.id === tid; });
      if (found) {
        openReader(tid);
        if (nt === "comment" || nt === "comment_reply") scrollToPoemComments(tid);
        return;
      }
      if (tries === 3 && db) {
        db.collection(ROOT_COL).doc("poems").collection("items").doc(tid).get().then(function(sn) {
          if (sn && sn.exists) {
            var docP = Object.assign({ id: sn.id }, sn.data() || {});
            state.poems = kcDedupeListById([docP].concat(state.poems || []));
            openReader(tid);
            if (nt === "comment" || nt === "comment_reply") scrollToPoemComments(tid);
          }
        }).catch(function() {});
      }
      if (tries > 0) setTimeout(function() { openPoemWhenReady(tries - 1); }, 260);
    };
    openPoemWhenReady(12);
    return;
  }
  if ((nt === "poet_profile" || nt === "follow") && tid) {
    var ptByIdN = (state.poets || []).find(function(x) { return x && x.id === tid; });
    var targetPoetNmN = (ptByIdN && ptByIdN.name) ? ptByIdN.name : tid;
    if (typeof openPoetProfile === "function") setTimeout(function() { openPoetProfile(targetPoetNmN); }, 180);
    return;
  }
  if (nt === "follow") {
    if (typeof window.openCornerFollowList === "function") window.openCornerFollowList("followers");
    else openMyCorner("network");
    return;
  }
  if (nt === "social_group") {
    if (tid) chaupalSocialState.selectedGroupId = tid;
    if (typeof window.openChaupalSocial === "function") window.openChaupalSocial("groups");
    else { chaupalSocialState.subTab = "groups"; switchTab("social"); }
    return;
  }
  if (nt === "missed_call" || nt === "call") {
    if (tid && tid.indexOf("@") !== -1) chaupalSocialState.selectedPeerEmail = tid.toLowerCase();
    if (typeof window.openChaupalSocial === "function") window.openChaupalSocial("call");
    else { chaupalSocialState.subTab = "call"; switchTab("social"); }
    if (nt === "call" && typeof rejoinLastCallRoom === "function" && !chaupalSocialState.activeCallSession) {
      setTimeout(rejoinLastCallRoom, 250);
    }
    return;
  }
  if (nt === "social_chat" || nt === "chat") {
    if (tid && tid.indexOf("@") !== -1 && typeof window.openDirectChatWithPerson === "function") {
      window.openDirectChatWithPerson(tid.toLowerCase(), "");
      return;
    }
    if (typeof window.openChaupalSocial === "function") window.openChaupalSocial("chat");
    else { chaupalSocialState.subTab = "chat"; switchTab("social"); }
    return;
  }
  if (nt === "swar_sabha_archive") {
    if (typeof window.openSwarSabhaLobby === "function") window.openSwarSabhaLobby("archive");
    return;
  }
  if (nt === "swar_sabha") {
    if (tid && typeof window.ssJoinRoomById === "function") window.ssJoinRoomById(tid);
    else if (typeof window.openSwarSabhaLobby === "function") window.openSwarSabhaLobby();
    return;
  }
  if (nt === "video" || nt === "live_broadcast" || tid.indexOf("vid_") === 0 || tid.indexOf("live_") === 0 || tid.indexOf("rtmp_") === 0) {
    openManchSub("videos");
    if (tid && typeof openVideoPlayer === "function") setTimeout(function() { openVideoPlayer(tid); }, 240);
    return;
  }
  if (nt === "message" || nt === "ugc_report") {
    if (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) {
      openAdminStudio();
      if (typeof setAdminTab === "function") setAdminTab(nt === "ugc_report" ? "approvals" : "messages");
    } else {
      openMyCorner("messages");
    }
    return;
  }
  if (nt === "ebook" || tid.indexOf("eb_") === 0) {
    openManchSub("ebooks");
    if (tid && typeof openPdfReader === "function") setTimeout(function() { openPdfReader(tid); }, 240);
    return;
  }
  if (nt === "event") { openManchSub("events"); return; }
  if (nt === "competition") { openManchSub("competition"); return; }
  if (nt === "reply") { openMyCorner("messages"); return; }
  if (nt === "approval") {
    if (state.adminUnlocked || (typeof window.isMainOrMasterAdmin === "function" && state.currentUser && window.isMainOrMasterAdmin(state.currentUser.email))) {
      openAdminStudio();
      if (state.adminUnlocked && typeof setAdminTab === "function") setAdminTab("approvals");
    } else {
      openMyCorner("poems");
    }
    return;
  }
  openNotificationsModal();
};

function handleNotifClick(id) {
  if (state.readNotifIds.indexOf(id) === -1) {
    state.readNotifIds.push(id);
    try { localStorage.setItem(READ_NOTIF_KEY, JSON.stringify(state.readNotifIds)); } catch (e) {}
  }
  var n = state.notifications.find(function(x) { return x.id === id; });
  closeModal("notif-modal");
  renderAll();
  if (!n) return;
  window.kcNavigateToNotificationTarget(n.type || "info", n.targetId || "");
}

/* ================= READER, DAAD & COMMENTS ================= */
function getDaadCounts(p) { var d = (p && p.daad) || {}; return { wah: Number(d.wah || 0), naman: Number(d.naman || 0), adbhut: Number(d.adbhut || 0) }; }
function getTotalDaad(p) { var d = getDaadCounts(p); return d.wah + d.naman + d.adbhut; }
function burstCelebration(emoji) {
  var layer = document.getElementById("dad-burst-layer"); if (!layer) return;
  for (var i = 0; i < 8; i++) {
    var sp = document.createElement("span"); sp.className = "dad-float"; sp.textContent = emoji;
    sp.style.left = (15 + Math.random() * 70) + "vw"; sp.style.bottom = "20vh";
    layer.appendChild(sp); (function(node) { setTimeout(function() { node.remove(); }, 1800); })(sp);
  }
}
var _kcNotifiedDaadMap = {};
function givePoemDaad(id, type) {
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("givePoemDaad:before", { id: id, type: type });
  var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return;
  try { recordPoemView(id, "interact"); } catch (e) {}
  var d = getDaadCounts(p); d[type] = (d[type] || 0) + 1; p.daad = d; saveLocalCache();
  burstCelebration(type === "wah" ? "👏" : (type === "naman" ? "🪔" : "🌹"));
  showToast("दाद पहुंची ✨");
  var el = document.getElementById("daad-cnt-" + type); if (el) el.textContent = d[type];
  if (db) {
    var incObj = { daad: {} };
    incObj.daad[type] = firebase.firestore.FieldValue.increment(1);
    db.collection(ROOT_COL).doc("poems").collection("items").doc(id).set(incObj, { merge: true }).catch(function() {});
  }
  var dKey = id + "|" + type;
  if (!_kcNotifiedDaadMap[dKey]) {
    _kcNotifiedDaadMap[dKey] = true;
    try {
      var ownerEmsD = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(p) : (kcResolvePoemOwnerEmail(p) ? [kcResolvePoemOwnerEmail(p)] : []);
      var myEmD = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
      var tgtEmsD = ownerEmsD.filter(function(e) { return e && e !== myEmD; });
      if (tgtEmsD.length) {
        var mePr = myEmD ? (getPoetByEmail(myEmD) || getPendingPoetByEmail(myEmD)) : null;
        var fanNm = (mePr && mePr.name) || (state.currentUser && state.currentUser.displayName) || "एक सहृदय पाठक";
        var dLbl = type === "wah" ? "👏 वाह-वाह" : (type === "naman" ? "🪔 नमन" : "🌹 अद्भुत");
        pushNotification(dLbl + " की दाद मिली: “" + (p.title || "रचना") + "”", fanNm + " ने आपकी रचना की सराहना की है।", "daad", id, tgtEmsD);
      }
    } catch (eDd) {}
  }
}

// [v273 SCIENTIFIC LINE-HEIGHT-NORMALIZED READER TELEPROMPTER]: 1.0x = 0.55 lines/sec regardless of font size + 1-tap instant pause/resume!
var teleprompterTimer = null, teleprompterSpeed = 0, _kcReaderTpFloatY = 0, _kcReaderTpLastTs = 0, _kcReaderTpHold = false, _kcReaderTpResumeAt = 0, _kcReaderTpPaused = false;
var KC_READER_TP_SPEEDS = [0, 0.4, 0.7, 1.0, 1.4, 1.8];
function stopTeleprompter() {
  teleprompterSpeed = 0;
  _kcReaderTpPaused = false;
  if (teleprompterTimer) { try { cancelAnimationFrame(teleprompterTimer); } catch (e) {} clearInterval(teleprompterTimer); teleprompterTimer = null; }
  _kcReaderTpLastTs = 0;
  var b = document.getElementById("tp-toggle-btn");
  if (b) { b.classList.remove("on"); b.textContent = "📜 मंच पाठ"; }
}
function toggleTeleprompter() {
  var body = document.getElementById("reader-body"); if (!body) return;
  _kcReaderTpPaused = false;
  teleprompterSpeed = (teleprompterSpeed + 1) % KC_READER_TP_SPEEDS.length;
  if (teleprompterTimer) { try { cancelAnimationFrame(teleprompterTimer); } catch (e) {} clearInterval(teleprompterTimer); teleprompterTimer = null; }
  var b = document.getElementById("tp-toggle-btn");
  var mult = KC_READER_TP_SPEEDS[teleprompterSpeed] || 0;
  if (!mult) { stopTeleprompter(); return; }
  if (b) { b.classList.add("on"); b.textContent = "📜 गति " + mult + "x"; }
  if (!body._kcRTpTouchBound) {
    body._kcRTpTouchBound = true;
    var _rtStartY = 0, _rtStartAt = 0;
    body.addEventListener("touchstart", function(ev) {
      _kcReaderTpHold = true;
      _rtStartY = (ev && ev.touches && ev.touches[0]) ? ev.touches[0].clientY : 0;
      _rtStartAt = Date.now();
    }, { passive: true });
    var onUpR = function(ev) {
      _kcReaderTpHold = false;
      var endY = (ev && ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0].clientY : _rtStartY;
      var isCleanTap = (Math.abs(endY - _rtStartY) < 8 && (Date.now() - _rtStartAt) < 250);
      var tgtEl = ev && ev.target;
      var onInteractive = !!(tgtEl && tgtEl.closest && tgtEl.closest("button,a,input,textarea,select,.kc-tap-w,summary,details,label,.comments-section"));
      if (teleprompterSpeed && isCleanTap && !onInteractive) {
        _kcReaderTpPaused = !_kcReaderTpPaused;
        var btP = document.getElementById("tp-toggle-btn");
        if (btP) btP.textContent = _kcReaderTpPaused ? ("⏸️ ठहरा (" + (KC_READER_TP_SPEEDS[teleprompterSpeed] || 1) + "x)") : ("📜 गति " + (KC_READER_TP_SPEEDS[teleprompterSpeed] || 1) + "x");
      }
      _kcReaderTpFloatY = body.scrollTop; _kcReaderTpLastTs = 0; _kcReaderTpResumeAt = Date.now() + 260;
    };
    body.addEventListener("touchend", onUpR, { passive: true });
    body.addEventListener("touchcancel", function() { _kcReaderTpHold = false; _kcReaderTpFloatY = body.scrollTop; _kcReaderTpLastTs = 0; }, { passive: true });
  }
  _kcReaderTpFloatY = body.scrollTop;
  _kcReaderTpLastTs = 0;
  var stepReaderTp = function(ts) {
    var _rmTp = document.getElementById("reader-modal");
    if (!_rmTp || !_rmTp.classList.contains("open") || !teleprompterSpeed) { stopTeleprompter(); return; }
    if (_kcReaderTpHold || _kcReaderTpPaused || Date.now() < _kcReaderTpResumeAt) {
      _kcReaderTpFloatY = body.scrollTop;
      _kcReaderTpLastTs = ts;
      teleprompterTimer = requestAnimationFrame(stepReaderTp);
      return;
    }
    if (!_kcReaderTpLastTs) { _kcReaderTpLastTs = ts; _kcReaderTpFloatY = body.scrollTop; }
    else {
      var dt = Math.min(48, Math.max(0, ts - _kcReaderTpLastTs));
      _kcReaderTpLastTs = ts;
      var curMult = KC_READER_TP_SPEEDS[teleprompterSpeed] || 1;
      var txtElR = document.getElementById("reader-poem-text");
      var lhPxR = 34;
      try {
        if (txtElR && window.getComputedStyle) {
          var csR = window.getComputedStyle(txtElR);
          var parsedLh = parseFloat(csR.lineHeight);
          lhPxR = (!isNaN(parsedLh) && parsedLh > 14) ? parsedLh : ((parseFloat(csR.fontSize) || 19) * 1.85);
        }
      } catch (eLhR) {}
      _kcReaderTpFloatY += (dt / 1000) * lhPxR * 0.55 * curMult;
      var maxS = Math.max(0, body.scrollHeight - body.clientHeight);
      if (_kcReaderTpFloatY >= maxS - 0.5) { body.scrollTop = maxS; stopTeleprompter(); return; }
      body.scrollTop = _kcReaderTpFloatY;
    }
    teleprompterTimer = requestAnimationFrame(stepReaderTp);
  };
  teleprompterTimer = requestAnimationFrame(stepReaderTp);
}

var mehfilAudioCtx = null, mehfilAudioTimer = null, mehfilPlaying = false;
function stopMehfilMusic() {
  mehfilPlaying = false;
  if (typeof window.kcs16Action === "function") {
    try { window.kcs16Action("music", "off"); } catch (e) {}
  }
  var b = document.getElementById("mehfil-music-btn");
  if (b) { b.classList.remove("on"); b.textContent = "🎶 महफ़िल धुन"; }
}
function toggleMehfilMusic() {
  if (typeof window.kcPlayOrStopRealLibraryMusicForReader === "function") {
    var r = window.kcPlayOrStopRealLibraryMusicForReader();
    var b = document.getElementById("mehfil-music-btn");
    if (r.playing) {
      mehfilPlaying = true;
      if (b) { b.classList.add("on"); b.textContent = "⏹️ धुन रोकें"; }
      return;
    }
    if (r.needsUpload) {
      showToast("🎵 फ़ोन से अपनी असली MP3 धुन चुनें (स्थायी सेव होगी)");
      var inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "audio/*";
      inp.onchange = function() {
        if (typeof window.kcs16LoadCustomMusic === "function") window.kcs16LoadCustomMusic(inp);
        mehfilPlaying = true;
        if (b) { b.classList.add("on"); b.textContent = "⏹️ धुन रोकें"; }
      };
      inp.click();
      return;
    }
    mehfilPlaying = false;
    if (b) { b.classList.remove("on"); b.textContent = "🎶 महफ़िल धुन"; }
    showToast("महफ़िल धुन बंद");
  }
}

// [v187 READER SCROLL & VIEW PRESERVATION]: Supports opts={skipViewCount, preserveScroll} so comments/likes never double-count views or jump scroll!
function openReader(poemId, opts) {
  var _rOpts = (opts && typeof opts === "object") ? opts : {};
  try { if (typeof poemId === "string" && poemId.indexOf("%") !== -1) poemId = decodeURIComponent(poemId); } catch (eDecR) {}
  var p = state.poems.find(function(x) { return x.id === poemId; });
  if (!p) return;
  var rModal = document.getElementById("reader-modal");
  var rBodyPrev = document.getElementById("reader-body");
  var _prevScrollModal = (_rOpts.preserveScroll && rModal) ? rModal.scrollTop : 0;
  var _prevScrollBody = (_rOpts.preserveScroll && rBodyPrev) ? rBodyPrev.scrollTop : 0;
  if (rModal && !rModal.classList.contains("open")) {
    try { pushAppView("reader"); } catch (e) {}
  }
  if (!_rOpts.skipViewCount) { try { recordPoemView(poemId); } catch (e) {} }
  try { stopTeleprompter(); } catch (e) {}
  if (!_rOpts.preserveScroll) {
    // [v232 CLEAN POEM-SWITCH]: Close any stale word-meaning popover & stop previous poem voice recitation when navigating Prev/Next!
    try { if (typeof window.kcCloseWordMeaningPopover === "function") window.kcCloseWordMeaningPopover(); } catch (eWp) {}
    try { if (typeof window.kcStopActiveVoiceRecitationNow === "function") window.kcStopActiveVoiceRecitationNow(); } catch (eVr) {}
  }
  state.currentReaderPoemId = poemId;
  var liked = state.favorites.indexOf(p.id) !== -1; var d = getDaadCounts(p);
  var _blkCmt = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  var poemComments = state.comments.filter(function(c) { return c.poemId === p.id && (!_blkCmt.length || _blkCmt.indexOf(String(c.authorName || c.author || "").trim()) === -1); });
  var defaultCommenter = "";
  if (state.currentUser && state.currentUser.email) {
    var pr = getPoetByEmail(state.currentUser.email) || getPendingPoetByEmail(state.currentUser.email);
    defaultCommenter = pr ? pr.name : (state.currentUser.displayName || state.currentUser.email.split("@")[0]);
  }

  document.getElementById("reader-head-genre").textContent = (p.genre || "काव्य") + " • काव्य पाठ";
  document.getElementById("reader-body").innerHTML =
    "<div class=\"mehfil-strip\"><div style=\"display:flex; gap:6px; flex-wrap:wrap;\"><button id=\"mehfil-music-btn\" class=\"mehfil-pill " + (mehfilPlaying ? "on" : "") + "\" onclick=\"toggleMehfilMusic()\">" + (mehfilPlaying ? "🎶 धुन चल रही है" : "🎶 महफ़िल धुन") + "</button><button id=\"tp-toggle-btn\" class=\"mehfil-pill\" onclick=\"toggleTeleprompter()\">📜 मंच पाठ</button>" + ((typeof window.kcIsOrthoEligibleLanguage !== "function" || window.kcIsOrthoEligibleLanguage(p.language || "हिन्दी")) ? ("<button type=\"button\" class=\"mehfil-pill " + ((typeof window.kcIsPoetryOrthoDisplayOn === "function" && window.kcIsPoetryOrthoDisplayOn()) ? "on" : "") + "\" onclick=\"kcTogglePoetryOrthoDisplay()\">🪔 पारम्परिक वर्तनी</button>") : "") + "</div></div>" +
    "<div class=\"reader-paper\">" +
      "<div style=\"display:flex; justify-content:center; gap:6px; flex-wrap:wrap;\">" +
        "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
        (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
        "<span class=\"mood-tag\">🌐 " + esc(typeof window.kcGetPoemLanguageLabel === "function" ? window.kcGetPoemLanguageLabel(p.language || "हिन्दी") : (p.language || "हिन्दी")) + "</span>" +
        (!isViewsHiddenForPoetName(p.poet) ? ("<span id=\"reader-views-badge\" class=\"mood-tag\">👁️ " + Number(p.views || 0) + " बार देखा गया</span>") : "") +
      "</div>" +
      "<h2 class=\"reader-poem-title\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title) + "</h2>" +
      "<div style=\"display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;\"><button class=\"reader-poet-btn\" style=\"margin-bottom:0;\" onclick=\"openPoetProfile(dec(\'" + arg(p.poet) + "\'))\">✒️ " + esc(p.poet) + "</button>" + buildFollowActionBtnHTML(p.poet, "", "padding:5px 12px; font-size:12px; border-radius:99px;") + "</div>" +
      (function() {
        var _pubTs = (typeof window.kcResolvePoemPubTs === "function") ? window.kcResolvePoemPubTs(p) : Number(p.createdAt || 0);
        var _pubStr = (_pubTs && typeof window.kcFormatDateTime === "function") ? window.kcFormatDateTime(_pubTs, false) : "";
        if (!_pubStr) return "";
        var _updTs = Number(p.updatedAt || 0);
        var _updStr = (_updTs && _pubTs && (_updTs - _pubTs) > 120000 && typeof window.kcFormatDateOnly === "function") ? (" • अद्यतन: " + window.kcFormatDateOnly(_updTs, true)) : "";
        return "<div style=\"text-align:center; font-size:11.5px; color:var(--text-muted); margin-bottom:11px;\">📅 प्रकाशित: " + esc(_pubStr) + esc(_updStr) + "</div>";
      })() +
      (function() {
        var _rCov = (typeof window.kcGetCachedAiBhavForPoem === "function" ? window.kcGetCachedAiBhavForPoem(p) : "") || p.customCover || p.aiBhavImage || p.bhavImage || "";
        return _rCov ? ("<div><img class=\"reader-bhav-img\" data-kc-poem-id=\"" + esc(p.id) + "\" src=\"" + esc(_rCov) + "\" referrerpolicy=\"no-referrer\" alt=\"रचना भाव-चित्र\" /><div style=\"margin-bottom:10px;\"><button type=\"button\" class=\"sm-btn\" onclick=\"kcDownloadPoemCoverById(dec('" + arg(p.id) + "'))\">⬇️ भाव चित्र गैलरी में सेव करें</button></div></div>") : "";
      })() +
      "<div id=\"reader-poem-text\" class=\"reader-text\" style=\"font-size:" + state.readerFontSize + "px;\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.content, p.language) : p.content) + "</div>" +
    "</div>" +
    "<div class=\"daad-bar\"><button class=\"daad-btn\" onclick=\"givePoemDaad(dec(\'" + arg(p.id) + "\'), \'wah\')\">👏 वाह-वाह <span class=\"daad-cnt\" id=\"daad-cnt-wah\">" + d.wah + "</span></button><button class=\"daad-btn\" onclick=\"givePoemDaad(dec(\'" + arg(p.id) + "\'), \'naman\')\">🪔 नमन <span class=\"daad-cnt\" id=\"daad-cnt-naman\">" + d.naman + "</span></button><button class=\"daad-btn\" onclick=\"givePoemDaad(dec(\'" + arg(p.id) + "\'), \'adbhut\')\">🌹 अद्भुत <span class=\"daad-cnt\" id=\"daad-cnt-adbhut\">" + d.adbhut + "</span></button></div>" +
    "<div class=\"reader-toolbar\"><button class=\"action-btn\" onclick=\"adjustReaderFont(-2)\">अ-</button><button class=\"action-btn\" onclick=\"adjustReaderFont(2)\">अ+</button><button id=\"reader-fav-btn\" class=\"action-btn\" onclick=\"toggleFavorite(dec(\'" + arg(p.id) + "\'))\">" + (liked ? "♥ सहेजा गया" : "♡ पसंदीदा") + "</button><button class=\"action-btn\" onclick=\"copyPoem(dec(\'" + arg(p.id) + "\'))\">📋 कॉपी</button><button class=\"action-btn primary\" onclick=\"shareWhatsApp(dec(\'" + arg(p.id) + "\'))\">📲 WhatsApp</button><button class=\"action-btn gold\" onclick=\"openBhavStudio(dec(\'" + arg(p.id) + "\'))\">🎨 भाव-कार्ड स्टूडियो</button><button type=\"button\" class=\"action-btn\" style=\"border-color:rgba(217,38,78,0.45);color:#D9264E;\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal(\'poem\', dec(\'" + arg(p.id) + "\'), dec(\'" + arg(p.title || "") + "\'), dec(\'" + arg(p.poet || "") + "\'))\">🚩 रिपोर्ट</button></div>" +
    "<div class=\"comments-section\">" +
      "<h3 class=\"section-title\" style=\"margin-bottom:10px;\">💬 पाठक भाव-टिप्पणी (" + poemComments.length + ")</h3>" +
      "<div class=\"form-box\" style=\"padding:12px;\">" +
        "<div class=\"field\" style=\"margin-bottom:8px;\"><input id=\"cmt-author-in\" value=\"" + esc(defaultCommenter) + "\" placeholder=\"आपका शुभ नाम *\" /></div>" +
        "<div class=\"field\" style=\"margin-bottom:8px;\"><textarea id=\"cmt-text-in\" style=\"min-height:64px;\" placeholder=\"रचना पर अपनी भावपूर्ण टिप्पणी लिखें...\"></textarea></div>" +
        "<button class=\"action-btn primary\" style=\"padding:8px 14px; font-size:13px;\" onclick=\"postPoemComment(dec(\'" + arg(p.id) + "\'))\">💬 टिप्पणी प्रकाशित करें</button>" +
      "</div>" +
      (poemComments.length ? poemComments.map(function(c) {
        var canDel = !!state.adminUnlocked || (state.currentUser && state.currentUser.email && c.authorEmail === state.currentUser.email);
        return "<div class=\"comment-item\">" +
          "<div class=\"comment-head\">" +
            "<span class=\"comment-author\">✒️ " + esc(c.authorName) + "</span>" +
            "<span><span class=\"comment-time\">" + formatTimeHi(c.createdAt) + "</span>" + " <button type=\"button\" class=\"sm-btn\" style=\"padding:2px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट करें\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal(\'comment\', dec(\'" + arg(c.id || "") + "\'), dec(\'" + arg((c.text || "").slice(0, 60)) + "\'), dec(\'" + arg(c.authorName || "") + "\'))\">🚩</button>" + (canDel ? (" <button class=\"sm-btn del\" style=\"padding:2px 6px; font-size:10px;\" onclick=\"deletePoemComment(dec(\'" + arg(c.id) + "\'), dec(\'" + arg(p.id) + "\'))\">✕</button>") : "") + "</span>" +
          "</div>" +
          "<div class=\"comment-body\">" + esc(c.text) + "</div>" +
        "</div>";
      }).join("") : "<div style=\"font-size:13px; color:var(--text-muted); text-align:center; padding:10px;\">पहली टिप्पणी लिखकर रचनाकार का उत्साहवर्धन करें।</div>") +
    "</div>";
  if (rModal) rModal.classList.add("open");
  if (window.KC_LIFECYCLE) window.KC_LIFECYCLE.emit("openReader:after", { poemId: p.id, poem: p });
  var rBodyNow = document.getElementById("reader-body");
  if (_rOpts.preserveScroll) {
    if (rModal) rModal.scrollTop = _prevScrollModal;
    if (rBodyNow) rBodyNow.scrollTop = _prevScrollBody;
  } else {
    if (rModal) rModal.scrollTop = 0;
    if (rBodyNow) rBodyNow.scrollTop = 0;
  }
}
window.openPoemReader = openReader;

function postPoemComment(poemId) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var p = state.poems.find(function(x) { return x.id === poemId; });
  if (!p) return;
  var authorName = ((document.getElementById("cmt-author-in") || { value: "" }).value || "").trim();
  var text = ((document.getElementById("cmt-text-in") || { value: "" }).value || "").trim();
  if (!authorName || !text) { showToast("कृपया नाम और टिप्पणी दोनों लिखें"); return; }
  var id = "cmt_" + Date.now();
  var item = {
    id: id,
    poemId: poemId,
    poemTitle: p.title,
    author: authorName,
    authorName: authorName,
    authorEmail: (state.currentUser && state.currentUser.email) || "",
    text: text,
    createdAt: Date.now()
  };
  state.comments.unshift(item);
  try { recordPoemView(poemId, "interact"); } catch (e) {}
  cloudSaveDoc("comments", id, item).then(function() {
    var cmtTargetEms = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(p) : (kcResolvePoemOwnerEmail(p) ? [kcResolvePoemOwnerEmail(p)] : []);
    if (cmtTargetEms.length) {
      pushNotification(
        "💬 रचना पर नई टिप्पणी: “" + p.title + "”",
        authorName + ": " + (text.length > 60 ? (text.slice(0, 58) + "…") : text),
        "comment",
        poemId,
        cmtTargetEms
      );
    }
    renderAll();
    openReader(poemId, { skipViewCount: true, preserveScroll: true });
    showToast("आपकी टिप्पणी जुड़ गई 💬");
  });
}

function deletePoemComment(cmtId, poemId) {
  var _doDelCmt = function() {
    state.comments = state.comments.filter(function(c) { return c.id !== cmtId; });
    cloudDeleteDoc("comments", cmtId).then(function() {
      renderAll();
      openReader(poemId, { skipViewCount: true, preserveScroll: true });
      showToast("टिप्पणी हटाई गई");
    });
  };
  if (typeof window.kcConfirmAction === "function") {
    window.kcConfirmAction("🗑️ टिप्पणी हटाएँ", "क्या आप इस टिप्पणी को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", _doDelCmt);
  } else { _doDelCmt(); }
}

(function(){ try { var savedFs = parseFloat(localStorage.getItem("kc_reader_font_size_v1") || ""); if (savedFs >= 14 && savedFs <= 28 && window.state) state.readerFontSize = savedFs; } catch (e) {} })();
/* [v217 ZERO-OVERWRITE]: Retired legacy adjustReaderFont() — single canonical owner: 08-covers-neuroai-reader.js */
function copyPoem(id) { var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return; var _ct = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title; var _cc = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.content, p.language) : p.content; window.kcCopyTextUniversal("*" + _ct + "*\n\n" + _cc + "\n\n— " + p.poet, "कविता कॉपी हो गई 📋"); }
function shareWhatsApp(id) { var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return; var _st = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title; var _sc = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.content, p.language) : p.content; var _appLnk = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("poem", p.id, { t: _st, sub: p.poet }) : window.kcGetAppShareUrl(); window.open("https://wa.me/?text=" + encodeURIComponent("*" + _st + "*\n\n" + _sc + "\n\n— *" + p.poet + "*\n🪔 काव्य चौपाल ऐप में सीधे पढ़ें (या इंस्टॉल करें):\n" + _appLnk), "_blank"); }

function openBhavStudio(id) {
  var p = state.poems.find(function(x) { return x.id === id; }); if (!p) return;
  state.bhavPoemId = id;
  var _bhavRaw = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.content || "", p.language) : (p.content || "");
  var linesArr = _bhavRaw.split("\n").map(function(l) { return l.trim(); }).filter(function(l) { return l && l.indexOf("--") !== 0; });
  state.bhavCustomText = linesArr.slice(0, 4).join("\n");
  if (!document.getElementById("bhav-modal").classList.contains("open")) pushAppView("bhav");
  document.getElementById("bhav-modal").classList.add("open");
  renderBhavStudio();
}
function setBhavTheme(th) { state.bhavTheme = th; renderBhavStudio(); }
/* [v217 ZERO-OVERWRITE]: Retired legacy renderBhavStudio() — single canonical owner: 01d-core-reader-admin-prosody.js (v14.20) */
/* [v217 ZERO-OVERWRITE]: Retired legacy drawBhavCardCanvas() — single canonical owner: 01d-core-reader-admin-prosody.js (v14.20) */
function kcShareCurrentBhavCard() {
  var img = document.getElementById("bhav-preview-img");
  var p = state.poems.find(function(x) { return x.id === state.bhavPoemId; });
  var dataUrl = img && img.src ? img.src : "";
  if (!dataUrl || dataUrl.indexOf("data:image") !== 0) { showToast("पहले भाव-कार्ड तैयार होने दें"); return; }
  var appLnk = (p && typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("poem", p.id, { t: p.title, sub: p.poet }) : window.kcGetAppShareUrl();
  var shareTxt = (p ? ("*" + p.title + "* — " + p.poet + "\n") : "") + "🪔 काव्य चौपाल ऐप पर पढ़ें व जुड़ें:\n" + appLnk;
  if (typeof window.kcShareImageCardWithText === "function") {
    window.kcShareImageCardWithText(dataUrl, "kavya-chaupal-bhav-" + (p ? p.id : Date.now()) + ".jpg", (p ? p.title : "काव्य चौपाल भाव-कार्ड"), shareTxt);
  }
}


function openAdminStudio() { if (!document.getElementById("admin-modal").classList.contains("open")) pushAppView("studio"); document.getElementById("admin-modal").classList.add("open"); if (typeof window.kcLoadAdminAndCornerData === "function") window.kcLoadAdminAndCornerData(true); renderAdminStudio(); }
function closeModal(id, fromPop) {
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.pipe === "function" && window.KC_LIFECYCLE.pipe("closeModal:before", false, { id: id, fromPop: !!fromPop }) === true) return;
  if (id === "reader-modal" && typeof window.kcCloseWordMeaningPopover === "function") window.kcCloseWordMeaningPopover(); if (id === "reader-modal") { stopTeleprompter(); stopMehfilMusic(); if (typeof window.kcStopActiveVoiceRecitationNow === "function") window.kcStopActiveVoiceRecitationNow(); state.currentReaderPoemId = null; } if (id === "pdf-modal") { try { if (window._kcActivePdfBlobUrl) { URL.revokeObjectURL(window._kcActivePdfBlobUrl); window._kcActivePdfBlobUrl = ""; } } catch (e) {} } var el = document.getElementById(id); var wasOpen = el && el.classList.contains("open"); if (el) el.classList.remove("open"); if (wasOpen && !fromPop) syncBackAfterUiClose(); if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("closeModal:after", { id: id, fromPop: !!fromPop }); }
function closeModalOnBg(e, id) { if (e.target.id === id) { if (id === "video-modal") closeVideoModal(); else closeModal(id); } }

function unlockAdmin() {
  var pinEl = document.getElementById("admin-pin-input");
  var val = (pinEl ? pinEl.value : "").trim();
  if (!val) { showToast("कृपया एडमिन पिन लिखें"); return; }
  var doGrantPin = function() {
    state.adminUnlocked = true;
    state._adminUnlockedByPin = true;
    var pendTotal = state.pendingPoems.length + state.pendingPoets.length;
    if (pendTotal > 0) state.adminTab = "approvals";
    renderAdminStudio(); showToast("एडमिन स्टूडियो खुल गया 👑");
  };
  // [v165 SERVER-SIDE PIN VERIFY]: Never exposes adminPin in public /catalog/core; 5 attempts / 15 min per IP!
  var base = (typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
  var acPin = (typeof AbortController !== "undefined") ? new AbortController() : null;
  var tmPin = acPin ? setTimeout(function() { try { acPin.abort(); } catch (eAp) {} }, 10000) : null;
  var pinOpts = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: val }) };
  if (acPin) pinOpts.signal = acPin.signal;
  fetch(base + "/admin/verify-pin", pinOpts).then(function(r) {
    if (tmPin) clearTimeout(tmPin);
    return r.json().catch(function() { return null; }).then(function(d) { return { status: r.status, d: d }; });
  }).then(function(res) {
    if (res && res.d && res.d.ok && res.d.valid) {
      doGrantPin();
    } else if (res && res.status === 429) {
      showToast("⏳ बहुत अधिक ग़लत प्रयास — कृपया 15 मिनट बाद पुनः प्रयास करें");
    } else {
      showToast("ग़लत पिन!");
    }
  }).catch(function() {
    if (tmPin) clearTimeout(tmPin);
    if (state.settings && state.settings.adminPin && val === String(state.settings.adminPin)) doGrantPin();
    else showToast("⚠️ पिन सत्यापन के लिए इंटरनेट आवश्यक है");
  });
}

function setAdminTab(t) {
  state.adminTab = t;
  state.editingPoemId = null; state.editingPoetId = null; state.editingAdminId = null;
  state.editingEventId = null; state.editingVideoId = null; state.editingEbookId = null;
  state.tempPoetPhoto = ""; state.tempPoetPhotoCleared = false;
  state.tempAdminPhoto = ""; state.tempAdminVideoFile = null;
  state.tempAdminPoemCover = ""; state.tempAdminPoemCoverCleared = false;
  renderAdminStudio();
}

function handleImageUpload(input, targetKey, previewId, maxDim, keepPng) {
  if (!maxDim) maxDim = 320;
  var file = input.files && input.files[0]; if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    var img = new Image();
    img.onload = function() {
      var w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      var dataUrl = (keepPng && file.type === "image/png") ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.82);
      state[targetKey] = dataUrl;
      if (targetKey === "tempPoetPhoto") state.tempPoetPhotoCleared = false;
      if (targetKey === "tempPublicPoetPhoto") state.tempPublicPoetPhotoCleared = false;
      if (targetKey === "tempAdminPhoto") state.tempAdminPhotoCleared = false;
      var prev = document.getElementById(previewId); if (prev) prev.innerHTML = "<img src=\"" + dataUrl + "\" alt=\"preview\">";
      showToast("कवि चित्र तैयार है ✓");
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

var MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB (1,02,400 KB)
var pdfDbPromise = null;

function openPdfIndexedDb() {
  if (pdfDbPromise) return pdfDbPromise;
  pdfDbPromise = new Promise(function(resolve) {
    if (!window.indexedDB) return resolve(null);
    var req = window.indexedDB.open("kavya_chaupal_pdf_store_v1", 1);
    req.onupgradeneeded = function(e) {
      var d = e.target.result;
      if (!d.objectStoreNames.contains("pdfs")) {
        d.createObjectStore("pdfs", { keyPath: "id" });
      }
    };
    req.onsuccess = function(e) { resolve(e.target.result); };
    req.onerror = function() { resolve(null); };
  });
  return pdfDbPromise;
}

function savePdfToIndexedDb(id, blobOrData, fileName) {
  return openPdfIndexedDb().then(function(idb) {
    if (!idb) return false;
    return new Promise(function(resolve) {
      try {
        var tx = idb.transaction("pdfs", "readwrite");
        tx.objectStore("pdfs").put({ id: id, blob: blobOrData, name: fileName || "pustak.pdf", savedAt: Date.now() });
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      } catch (e) { resolve(false); }
    });
  });
}

function loadPdfRecordFromIndexedDb(id) {
  return openPdfIndexedDb().then(function(idb) {
    if (!idb) return null;
    return new Promise(function(resolve) {
      try {
        var tx = idb.transaction("pdfs", "readonly");
        var req = tx.objectStore("pdfs").get(id);
        req.onsuccess = function() {
          var rec = req.result;
          resolve((rec && rec.blob) ? rec.blob : null);
        };
        req.onerror = function() { resolve(null); };
      } catch (e) { resolve(null); }
    });
  });
}

function loadPdfFromIndexedDb(id) {
  return loadPdfRecordFromIndexedDb(id).then(function(raw) {
    if (!raw) return null;
    if (raw instanceof Blob) return URL.createObjectURL(raw);
    return raw;
  });
}

function deletePdfFromIndexedDb(id) {
  if (!id) return Promise.resolve(false);
  return openPdfIndexedDb().then(function(idb) {
    if (!idb) return false;
    return new Promise(function(resolve) {
      try {
        var tx = idb.transaction("pdfs", "readwrite");
        tx.objectStore("pdfs").delete(id);
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      } catch (e) { resolve(false); }
    });
  });
}

function handlePdfUpload(input) {
  var file = input.files && input.files[0];
  if (!file) return;
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
    showToast("कृपया केवल PDF फ़ाइल चुनें");
    return;
  }
  if (file.size > MAX_PDF_BYTES) {
    showToast("अधिकतम साइज 100 MB (1,02,400 KB) तक अनुमन्य है");
    return;
  }
  state.tempEbookPdfBlob = file;
  state.tempEbookPdfName = file.name;
  state.tempEbookPdfSizeKb = Math.round(file.size / 1024);
  if (file.size <= 750 * 1024) {
    var reader = new FileReader();
    reader.onload = function(ev) { state.tempEbookPdfData = ev.target.result; };
    reader.readAsDataURL(file);
  } else {
    state.tempEbookPdfData = "";
  }
  var lbl = document.getElementById("pdf-file-status");
  if (lbl) lbl.textContent = "✅ चुना गया: " + file.name + " (" + state.tempEbookPdfSizeKb + " KB)";
  showToast("PDF फ़ाइल (" + state.tempEbookPdfSizeKb + " KB) तैयार है 📖");
}

window.kcFilterAdminListInPlace = function(val, containerId, countId) {
  var box = document.getElementById(containerId);
  if (!box) return;
  var q = String(val || "").trim();
  var items = box.querySelectorAll(".admin-list-item");
  var vis = 0;
  for (var i = 0; i < items.length; i++) {
    var el = items[i];
    var hay = el.textContent || "";
    var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
    el.style.display = ok ? "" : "none";
    if (ok) vis++;
  }
  var cEl = countId ? document.getElementById(countId) : null;
  if (cEl) cEl.textContent = vis + " / " + items.length;
};

function renderAdminStudio() {
  var body = document.getElementById("admin-body"); if (!body) return;
  if (!state.adminUnlocked) {
    body.innerHTML =
      "<div class=\"auth-gate-box\" style=\"text-align:center;\">" +
      "<div style=\"font-size:42px; margin-bottom:6px;\">👑</div>" +
      "<h3 class=\"font-royal\" style=\"font-size:24px; margin:0 0 6px; color:var(--primary);\">एडमिन खाता एवं पिन प्रवेश</h3>" +
      "<p style=\"font-size:12.5px; color:var(--text-muted); margin:0 0 12px;\">Google लॉगिन से, या ईमेल-पासवर्ड अथवा पिन से सीधे खोलें।</p>" +
      "<button class=\"google-auth-btn\" onclick=\"signInWithGoogle('admin')\"><span>🔐</span><span>एडमिन खाता लॉगिन करें</span></button>" +
      "<div class=\"auth-divider\">— या एडमिन ईमेल व पासवर्ड से लॉगिन करें —</div>" +
      "<div id=\"adm-auth-feedback\" style=\"display:none; padding:10px 12px; border-radius:11px; border:1px solid; font-size:12.5px; font-weight:600; margin-bottom:10px; line-height:1.5; text-align:left;\"></div>" +
      "<div class=\"field\" style=\"text-align:left;\"><label>एडमिन ईमेल</label><input id=\"adm-login-email\" type=\"email\" value=\"" + esc(state.settings.adminEmail || "") + "\" placeholder=\"आपका एडमिन ईमेल\" /></div>" +
      "<div class=\"field\" style=\"text-align:left;\"><label>पासवर्ड</label><input id=\"adm-login-pass\" type=\"password\" placeholder=\"खाता पासवर्ड\" onkeydown=\"if(event.key==='Enter') signInAdminEmailPass()\" />" +
      "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-top:7px; font-size:12.5px;\"><label style=\"display:inline-flex; align-items:center; gap:6px; margin:0; color:var(--text); font-weight:600; cursor:pointer;\"><input type=\"checkbox\" style=\"width:auto; margin:0;\" onchange=\"togglePasswordVisibility('adm-login-pass', this)\" /> पासवर्ड दिखाएँ</label><button type=\"button\" class=\"sm-btn\" onclick=\"sendForgotPasswordReset('adm-login-email', 'adm-auth-feedback')\">🔑 फॉरगेट पासवर्ड</button></div></div>" +
      "<div style=\"margin-bottom:14px;\"><button type=\"button\" class=\"action-btn gold\" style=\"width:100%;\" onclick=\"signInAdminEmailPass()\">ईमेल-पासवर्ड से एडमिन लॉगिन</button></div>" +
      "<div class=\"auth-divider\">— या त्वरित पिन से खोलें —</div>" +
      "<input id=\"admin-pin-input\" type=\"password\" inputmode=\"numeric\" placeholder=\"पिन लिखें...\" style=\"max-width:220px; text-align:center; font-size:20px; letter-spacing:6px; padding:10px; border-radius:12px; border:1.5px solid var(--gold); background:var(--bg); color:var(--text); margin-bottom:12px;\" onkeydown=\"if(event.key==='Enter') unlockAdmin()\" />" +
      "<div><button type=\"button\" class=\"action-btn primary\" onclick=\"unlockAdmin()\">पिन से स्टूडियो खोलें →</button></div>" +
      "</div>";
    return;
  }

  var sahityaIds = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
  var contentHtml = "";

  if (state.adminTab === "sahitya_pick") {
    var sahityaPoetsArr = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
    var qPtAdm = String(state._admSahityaPoetQ || "").trim();
    var qPmAdm = String(state._admSahityaPoemQ || "").trim();

    window.kcBuildAdmSahityaPoetsListHtml = function(qStr) {
      var arrP = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
      var normSp = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
      var spSet = {};
      arrP.forEach(function(nm) { var k = normSp(nm); if (k) spSet[k] = true; });
      var qClean = String(qStr || "").trim();
      var list = (typeof getAllPoetObjects === "function" ? getAllPoetObjects() : (state.poets || [])).filter(function(pt) {
        if (!pt || !pt.name) return false;
        if (typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(pt)) return false;
        if (!qClean) return true;
        var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.mainGenres || "");
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, qClean) : (hay.toLowerCase().indexOf(qClean.toLowerCase()) !== -1);
      }).sort(function(a, b) {
        var as = spSet[normSp(a.name)] ? 1 : 0;
        var bs = spSet[normSp(b.name)] ? 1 : 0;
        if (as !== bs) return bs - as;
        return String(a.name || "").localeCompare(String(b.name || ""), "hi");
      });
      if (!list.length) return "<div class=\"empty-box\" style=\"padding:12px;\">इस खोज से कोई कवि नहीं मिला।</div>";
      return list.map(function(pt) {
        var isSel = !!spSet[normSp(pt.name)];
        var pCnt = (typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(pt, null).length : 0;
        return "<div class=\"admin-list-item\">" +
          "<div class=\"admin-item-info\">" +
            "<div class=\"admin-item-title\">✒️ " + esc(pt.name) + " <span class=\"mini-badge\">📜 " + pCnt + " रचनाएँ</span>" + (isSel ? " <span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">✦ चयनित</span>" : "") + "</div>" +
            "<div class=\"admin-item-sub\">📍 " + esc(pt.city || "भारत") + "</div>" +
          "</div>" +
          "<div class=\"admin-item-btns\">" +
            "<button type=\"button\" class=\"" + (isSel ? "sm-btn del" : "btn-approve") + "\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); renderAdminStudio();}\">" + (isSel ? "✕ हटाएँ" : "✒️ + शामिल करें") + "</button>" +
          "</div>" +
        "</div>";
      }).join("");
    };

    window.kcBuildAdmSahityaPoemsListHtml = function(qStr) {
      var sIds = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
      var qClean = String(qStr || "").trim();
      var list = (state.poems || []).filter(function(p) {
        if (!p || !p.id) return false;
        if (!qClean) return true;
        var hay = (p.title || "") + " " + (p.poet || "") + " " + (p.genre || "");
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, qClean) : (hay.toLowerCase().indexOf(qClean.toLowerCase()) !== -1);
      });
      if (!list.length) return "<div class=\"empty-box\" style=\"padding:12px;\">इस खोज से कोई रचना नहीं मिली।</div>";
      return list.slice(0, 120).map(function(p) {
        var picked = sIds.indexOf(p.id) !== -1;
        return "<div class=\"admin-list-item\">" +
          "<div class=\"admin-item-info\">" +
            "<div class=\"admin-item-title\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title) + " <span class=\"mini-badge\">" + esc(p.genre || "काव्य") + "</span></div>" +
            "<div class=\"admin-item-sub\">✒️ " + esc(p.poet) + " • " + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(String(p.content || "").replace(/\n+/g, " ").slice(0, 85), p.language) : String(p.content || "").replace(/\n+/g, " ").slice(0, 85)) + "</div>" +
          "</div>" +
          "<div class=\"admin-item-btns\">" +
            "<button type=\"button\" class=\"" + (picked ? "sm-btn del" : "btn-approve") + "\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(p.id) + "')); renderAdminStudio();\">" + (picked ? "✓ चयनित (हटाएँ)" : "+ जोड़ें") + "</button>" +
          "</div>" +
        "</div>";
      }).join("");
    };

    window.kcFilterAdmSahityaPoetsInPlace = function(val) {
      state._admSahityaPoetQ = String(val || "");
      var box = document.getElementById("adm-sahitya-poets-list");
      if (box) box.innerHTML = window.kcBuildAdmSahityaPoetsListHtml(state._admSahityaPoetQ);
    };

    window.kcFilterAdmSahityaPoemsInPlace = function(val) {
      state._admSahityaPoemQ = String(val || "");
      var box = document.getElementById("adm-sahitya-poems-list");
      if (box) box.innerHTML = window.kcBuildAdmSahityaPoemsListHtml(state._admSahityaPoemQ);
    };

    contentHtml =
      "<div class=\"form-box\" style=\"margin-bottom:14px; border:1.5px solid var(--gold);\">" +
        "<h4 class=\"section-title\">👑 चौपाल साहित्य में कवि शामिल करें (" + sahityaPoetsArr.length + " चयनित)</h4>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:9px;\">जिस कवि को आप यहाँ से चुन लेंगे, उनकी <strong>सभी पुरानी व आने वाली हर नई रचना स्वतः होम (चौपाल साहित्य)</strong> में दिखने लगेगी।</div>" +
        (sahityaPoetsArr.length
          ? ("<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;\">" +
              sahityaPoetsArr.map(function(nm) {
                return "<span class=\"mini-badge\" style=\"background:#15803D; color:#FFF; padding:4px 9px;\">✒️ " + esc(nm) + " <button type=\"button\" style=\"background:none;border:none;color:#FEF08A;font-weight:900;cursor:pointer;margin-left:3px;\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(nm) + "')); renderAdminStudio();}\">✕</button></span>";
              }).join("") +
            "</div>")
          : "") +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" value=\"" + esc(qPtAdm) + "\" placeholder=\"कवि का नाम या शहर खोजें...\" oninput=\"kcFilterAdmSahityaPoetsInPlace(this.value)\" /></div>" +
        "<div id=\"adm-sahitya-poets-list\" style=\"max-height:310px; overflow-y:auto;\">" + window.kcBuildAdmSahityaPoetsListHtml(qPtAdm) + "</div>" +
      "</div>" +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">📜 व्यक्तिगत रचनाएँ चुनें (" + sahityaIds.length + " चयनित)</h4>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:9px;\">किसी अन्य कवि की केवल एक विशेष रचना चुनना हो तो यहाँ से जोड़ें या हटाएँ।</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" value=\"" + esc(qPmAdm) + "\" placeholder=\"रचना का शीर्षक या कवि खोजें...\" oninput=\"kcFilterAdmSahityaPoemsInPlace(this.value)\" /></div>" +
        "<div id=\"adm-sahitya-poems-list\" style=\"max-height:320px; overflow-y:auto;\">" + window.kcBuildAdmSahityaPoemsListHtml(qPmAdm) + "</div>" +
      "</div>";
  } else if (state.adminTab === "approvals") {
    var pPoems = state.pendingPoems || [];
    var pPoets = state.pendingPoets || [];
    contentHtml =
      "<div id=\"kc-admin-ugc-reports-box\" style=\"margin-bottom:14px;\"><div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;\"><h4 class=\"section-title\" style=\"margin:0;color:#D9264E;\">🚩 उपयोगकर्ता UGC रिपोर्ट्स (24 घंटे मॉडरेशन)</h4><button type=\"button\" class=\"sm-btn\" onclick=\"if(typeof kcLoadAdminUgcReports==='function')kcLoadAdminUgcReports(true)\">🔄 रिपोर्ट्स लोड करें</button></div><div id=\"kc-admin-ugc-reports-list\" style=\"font-size:12.5px;color:var(--text-muted);\">रिपोर्ट देखने हेतु ऊपर क्लिक करें या स्वतः लोड की प्रतीक्षा करें…</div></div>" +
      "<h4 class=\"section-title\">✅ लंबित प्रविष्टियाँ (" + (pPoems.length + pPoets.length) + ")</h4>" +
      (pPoems.map(function(pp) {
        return "<div class=\"pending-card\">" +
          "<div class=\"admin-item-title\">📜 " + esc(pp.title) + " <span class=\"mini-badge\">" + esc(pp.genre || "काव्य") + "</span></div>" +
          "<div class=\"pending-meta\"><span>✒️ " + esc(pp.poet) + "</span><span>📧 " + esc(pp.ownerEmail || "") + "</span></div>" +
          "<div class=\"pending-poem-preview\">" + esc(pp.content) + "</div>" +
          "<div class=\"pending-actions\">" +
            "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"openAdminSubmissionPreview('poem', dec('" + arg(pp.id) + "'))\">👁️ प्रिव्यू व शिल्प-समीक्षा</button>" +
            "<button type=\"button\" class=\"btn-approve\" onclick=\"approvePendingPoem(dec('" + arg(pp.id) + "'))\">✅ प्रकाशित करें</button>" +
            "<button type=\"button\" class=\"btn-reject\" onclick=\"rejectPendingPoem(dec('" + arg(pp.id) + "'))\">✕ अस्वीकृत</button>" +
          "</div></div>";
      }).join("")) +
      (pPoets.map(function(pt) {
        return "<div class=\"pending-card\">" +
          "<div class=\"admin-item-title\">✒️ कवि प्रोफ़ाइल: " + esc(pt.name) + "</div>" +
          "<div class=\"pending-meta\"><span>📍 " + esc(pt.city || "") + "</span><span>📧 " + esc(pt.ownerEmail || "") + "</span></div>" +
          "<div class=\"pending-actions\">" +
            "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"openAdminSubmissionPreview('poet', dec('" + arg(pt.id) + "'))\">👁️ पूर्ण प्रिव्यू</button>" +
            "<button type=\"button\" class=\"btn-approve\" onclick=\"approvePendingPoet(dec('" + arg(pt.id) + "'))\">✅ स्वीकृत करें</button>" +
            "<button type=\"button\" class=\"btn-reject\" onclick=\"rejectPendingPoet(dec('" + arg(pt.id) + "'))\">✕ अस्वीकृत</button>" +
          "</div></div>";
      }).join("")) +
      ((!pPoems.length && !pPoets.length) ? "<div class=\"empty-box\">अभी कोई लंबित प्रविष्टि नहीं है ✓</div>" : "");
  } else if (state.adminTab === "messages") {
    contentHtml = "<h4 class=\"section-title\">✉️ सदस्य संवाद एवं संदेश (" + state.messages.length + ")</h4>" +
      (state.messages.length ? state.messages.map(function(m) {
        return "<div class=\"msg-bubble-card\">" +
          "<div style=\"display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;\"><strong>" + esc(m.senderName || m.senderEmail) + "</strong><span class=\"mini-badge\">" + esc(m.subject || "संदेश") + "</span></div>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:6px;\">" + esc(m.senderEmail || "") + " • " + formatTimeHi(m.createdAt) + "</div>" +
          "<div class=\"comment-body\">" + esc(m.body || m.message || m.text || "") + "</div>" +
          (m.adminReply ? ("<div class=\"admin-reply-box\"><strong>एडमिन उत्तर:</strong> " + esc(m.adminReply) + "</div>") : "") +
          "<div class=\"field\" style=\"margin-top:9px; margin-bottom:6px;\"><textarea id=\"reply-in-" + esc(m.id) + "\" placeholder=\"सदस्य को उत्तर लिखें...\" style=\"min-height:60px;\">" + esc(m.adminReply || "") + "</textarea></div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"replyToMemberMessage(dec('" + arg(m.id) + "'))\">💬 उत्तर भेजें</button>" +
            "<button type=\"button\" class=\"sm-btn del\" onclick=\"deleteMemberMessage(dec('" + arg(m.id) + "'))\">🗑️ हटाएँ</button>" +
          "</div>" +
        "</div>";
      }).join("") : "<div class=\"empty-box\">अभी कोई संदेश प्राप्त नहीं हुआ है।</div>");
  } else if (state.adminTab === "bhav_vault") {
    contentHtml = (typeof window.kcRenderAdminBhavVaultPanelHTML === "function")
      ? window.kcRenderAdminBhavVaultPanelHTML()
      : "<div class=\"empty-box\">भाव-चित्र कोष मॉड्यूल लोड हो रहा है…</div>";
    setTimeout(function() { if (typeof window.kcLoadAdminVaultCategory === "function") window.kcLoadAdminVaultCategory(window._kcAdminVaultCat || "__ALL__"); }, 30);
  } else if (state.adminTab === "poems") {
    var ep = state.editingPoemId ? state.poems.find(function(x) { return x.id === state.editingPoemId; }) : null;
    var poetNames = getAllPoetObjects().map(function(x) { return x.name; });
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (ep ? "✏️ रचना संपादित करें" : "➕ नई रचना प्रकाशित करें") + "</h4>" +
        "<div class=\"field\"><label>रचना का शीर्षक *</label><input id=\"f-poem-title\" value=\"" + esc(ep ? ep.title : "") + "\" placeholder=\"शीर्षक लिखें...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>कवि का नाम *</label><input id=\"f-poem-poet\" list=\"poet-datalist\" value=\"" + esc(ep ? ep.poet : "") + "\" placeholder=\"कवि चुनें या लिखें...\" /><datalist id=\"poet-datalist\">" + poetNames.map(function(n) { return "<option value=\"" + esc(n) + "\"></option>"; }).join("") + "</datalist></div>" +
          "<div class=\"field\"><label>विधा *</label><select id=\"f-poem-genre\">" + getAllGenres().map(function(g) { return "<option value=\"" + esc(g) + "\" " + (ep && ep.genre === g ? "selected" : "") + ">" + esc(g) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>रचना का मुख्य भाव (स्वतः भाव-चित्र हेतु)</label><select id=\"f-poem-mood\" onchange=\"if(window.kcOnPoemMoodChangedSyncGallery)kcOnPoemMoodChangedSyncGallery('adm',this.value)\">" + MOOD_OPTIONS.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + (ep && ep.mood === m.id ? "selected" : "") + ">" + esc(m.label) + "</option>"; }).join("") + "</select></div>" +
          "<div class=\"field\"><label>🌐 रचना की भाषा *</label><select id=\"f-poem-lang\">" + (typeof window.kcBuildPoemLanguageOptionsHTML === "function" ? window.kcBuildPoemLanguageOptionsHTML(ep ? (ep.language || "हिन्दी") : "हिन्दी") : "<option value=\"हिन्दी\">हिन्दी</option>") + "</select></div>" +
        "</div>" +
        "<div style=\"margin:6px 0 9px; padding:8px 11px; border-radius:11px; background:var(--gold-soft); border:1.5px dashed var(--gold); font-size:12.5px; font-weight:700; color:var(--primary);\">⚠️ विशेष निर्देश: मात्रापतन को ( ' ) चिन्ह से अवश्य दर्शाएँ। कविता बॉक्स में केवल कविता लिखें, शब्दार्थ नीचे अलग बॉक्स में दें।</div>" +
        "<div class=\"field\"><label>✍️ कविता फ़ॉन्ट शैली</label><select id=\"f-poem-font\">" + [["yatra","✨ यात्रा वन (सारस्वत काव्य लिपि)"],["tiro","📜 तिरो साहित्यिक (क्लासिक)"],["sahitya","📖 साहित्य ग्रंथ"],["rozha","🪔 रोज़ा भव्य"],["modern","🖋️ आधुनिक सुस्पष्ट"]].map(function(f) { var curF = (ep && ep.fontStyle) || "yatra"; return "<option value=\"" + f[0] + "\" " + (curF === f[0] ? "selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select></div>" +
        "<div class=\"field\"><label>संपूर्ण रचना *</label><textarea id=\"f-poem-content\" style=\"min-height:130px;\" placeholder=\"यहाँ केवल कविता लिखें (मात्रापतन को ' चिन्ह से दर्शाएँ)...\">" + esc(ep ? ep.content : "") + "</textarea></div>" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin:-4px 0 8px; padding:7px 10px; border-radius:11px; background:rgba(198,146,44,0.10); border:1px solid rgba(198,146,44,0.42);\">" +
          "<span style=\"font-size:12px; font-weight:700; color:var(--primary);\">🪔 पञ्चमाक्षर व चन्द्रबिन्दु नियम स्वतः लागू होगा</span>" +
          "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); font-weight:800;\" onclick=\"kcPreviewAndApplyFormOrthography('adm')\">✨ पञ्चमाक्षर देखें</button>" +
            "<button type=\"button\" class=\"sm-btn\" style=\"border-color:#B45309; color:#B45309; font-weight:800;\" onclick=\"kcRefreshFormSpellingPanel('adm', true)\">🔍 वर्तनी जाँचें</button>" +
          "</div>" +
        "</div>" +
        "<details id=\"kc-form-spell-panel-adm\" class=\"kc-folder-card\" data-kc-no-i18n=\"1\" style=\"margin:0 0 10px; padding:0;\" ontoggle=\"if(this.open && window.kcRefreshFormSpellingPanel)kcRefreshFormSpellingPanel('adm', false)\">" +
          "<summary class=\"kc-folder-sum\" style=\"padding:8px 11px;\"><span class=\"kc-folder-sum-title\" style=\"font-size:13px;\">✍️ वर्तनी अशुद्धि एवं सुधार सुझाव</span><span class=\"kc-folder-sum-meta\"><span id=\"kc-form-spell-cnt-adm\">जाँचें</span><span class=\"kc-folder-chev\">▾</span></span></summary>" +
          "<div class=\"kc-folder-body\" id=\"kc-form-spell-inner-adm\" style=\"font-size:12.5px;\">खोलने पर रचना की वर्तनी स्वतः जाँची जाएगी।</div>" +
        "</details>" +
        "<div class=\"field\"><label>📖 कठिन शब्दों के अर्थ (वैकल्पिक — कविता से पृथक दिखेगा)</label><textarea id=\"f-poem-glossary\" style=\"min-height:68px;\" placeholder=\"जैसे: ललाट = मस्तक • अजेय = जिसे जीता न जा सके (कविता के नीचे अलग शब्दकोश बॉक्स में दिखेगा)\">" + esc(ep ? (ep.glossary || "") : "") + "</textarea></div>" +
        (typeof window.kcRenderBhavGalleryPickerHtml === "function" ? window.kcRenderBhavGalleryPickerHtml("adm", ep ? window.kcGetPermanentCoverUrl(ep) : "", ep ? (ep.coverQuote || "") : "") : "") +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn primary\" onclick=\"savePoemForm()\">" + (ep ? "अपडेट करें" : "प्रकाशित करें") + "</button>" +
          (ep ? ("<button type=\"button\" class=\"action-btn\" onclick=\"state.editingPoemId=null; state.tempAdminPoemCover=''; renderAdminStudio()\">रद्द करें</button>") : "") +
        "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">प्रकाशित रचनाएँ</h4><span id=\"adm-poems-cnt\" class=\"mini-badge\">" + state.poems.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"रचना का शीर्षक, कवि या विधा खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-poems-list','adm-poems-cnt')\" /></div>" +
      "<div id=\"adm-poems-list\">" + state.poems.map(function(p) {
        var isPicked = sahityaIds.indexOf(p.id) !== -1;
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(p.title) + " <span class=\"mini-badge\">" + esc(p.genre) + "</span>" + (isPicked ? " <span class=\"mini-badge\">✦ चौपाल साहित्य</span>" : "") + "</div><div class=\"admin-item-sub\">✒️ " + esc(p.poet) + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"" + (isPicked ? "sm-btn del" : "sm-btn") + "\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(p.id) + "')); renderAdminStudio();\">" + (isPicked ? "चौपाल साहित्य से हटाएँ" : "+ चौपाल साहित्य") + "</button><button type=\"button\" class=\"sm-btn\" onclick=\"editPoem(dec('" + arg(p.id) + "'))\">संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deletePoem(dec('" + arg(p.id) + "'))\">हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "poets") {
    var ept = state.editingPoetId ? state.poets.find(function(x) { return x.id === state.editingPoetId; }) : null;
    var curPtPhoto = state.tempPoetPhoto || (ept ? ept.photo : "");
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (ept ? "✏️ कवि प्रोफ़ाइल संपादित करें" : "➕ नई कवि प्रोफ़ाइल जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>कवि चित्र अपलोड करें</label><div class=\"photo-preview-row\"><div class=\"photo-preview-thumb\" id=\"adm-poet-photo-prev\">" + (curPtPhoto ? ("<img src=\"" + curPtPhoto + "\">") : "✒️") + "</div><div style=\"flex:1;\"><input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempPoetPhoto', 'adm-poet-photo-prev', 360)\" />" + (curPtPhoto ? ("<button type=\"button\" class=\"sm-btn del\" style=\"margin-top:6px;\" onclick=\"state.tempPoetPhoto=''; state.tempPoetPhotoCleared=true; var _prv=document.getElementById('adm-poet-photo-prev'); if(_prv)_prv.innerHTML='✒️'; showToast('चित्र हटाने हेतु चिह्नित — नीचे अपडेट/सहेजें दबाएँ');\">चित्र हटाएँ</button>") : "") + "</div></div></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>सदस्य / कवि का नाम *</label><input id=\"f-poet-name\" value=\"" + esc(ept ? ept.name : "") + "\" placeholder=\"पूरा नाम...\" /></div>" +
          "<div class=\"field\"><label>प्रोफ़ाइल प्रकार</label><select id=\"f-poet-type\"><option value=\"poet\" " + (!(ept && window.kcIsReaderProfile(ept)) ? "selected" : "") + ">✒️ रचनाकार / कवि</option><option value=\"reader\" " + ((ept && window.kcIsReaderProfile(ept)) ? "selected" : "") + ">📖 पाठक / श्रोता</option></select></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>लॉगिन ईमेल (ऑटो-सिंक हेतु)</label><input id=\"f-poet-email\" type=\"email\" value=\"" + esc(ept ? (ept.ownerEmail || ept.email || "") : "") + "\" placeholder=\"जैसे: name@gmail.com\" /></div>" +
          "<div class=\"field\"><label>मोबाइल नम्बर 🔒</label><input id=\"f-poet-mobile\" type=\"tel\" value=\"" + esc(ept ? (ept.mobile || "") : "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>जन्म तिथि</label><input id=\"f-poet-birth\" value=\"" + esc(ept ? ept.birth : "") + "\" placeholder=\"जैसे: 11 जनवरी 1987\" /></div>" +
          "<div class=\"field\"><label>पुण्यतिथि (यदि दिवंगत हों)</label><input id=\"f-poet-death\" value=\"" + esc(ept ? ept.death : "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
        "</div>" +
        buildLocationCascadeHTML("adm-birth", "जन्म स्थान", ept ? ept.birthPlace : "", ept ? ept.birthPlaceObj : null) +
        buildLocationCascadeHTML("adm-curr", "वर्तमान निवास स्थान", ept ? ept.city : "", ept ? ept.cityObj : null) +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>शिक्षा</label><input id=\"f-poet-edu\" value=\"" + esc(ept ? ept.education : "") + "\" placeholder=\"जैसे: एम.ए., पीएच.डी.\" /></div>" +
          "<div class=\"field\"><label>व्यवसाय / साहित्यिक भूमिका</label><input id=\"f-poet-occ\" value=\"" + esc(ept ? ept.occupation : "") + "\" placeholder=\"जैसे: कवि एवं गीतकार\" /></div>" +
        "</div>" +
        buildMultiGenreSelectorHTML("adm-poet", ept ? ept.mainGenres : "") +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>प्रकाशित कृतियाँ</label><input id=\"f-poet-pubs\" value=\"" + esc(ept ? ept.publications : "") + "\" /></div>" +
          "<div class=\"field\"><label>सम्मान एवं पुरस्कार</label><input id=\"f-poet-awards\" value=\"" + esc(ept ? ept.awards : "") + "\" /></div>" +
        "</div>" +
        "<div class=\"field\"><label>प्रतिनिधि पंक्तियाँ / दोहा</label><textarea id=\"f-poet-quote\" style=\"min-height:64px;\">" + esc(ept ? ept.quote : "") + "</textarea></div>" +
        "<div class=\"field\"><label>विशेष साहित्यिक परिचय</label><textarea id=\"f-poet-special\" placeholder=\"परिचय लिखें...\">" + esc(ept ? (ept.special || ept.bio || "") : "") + "</textarea></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-poet-hide-views\" style=\"width:auto;\" " + (ept && ept.hideViews ? "checked" : "") + " /> पाठक दृश्य संख्या (Views) छिपाएँ</label></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"savePoetForm()\">" + (ept ? "अपडेट करें" : "सहेजें") + "</button>" + (ept ? ("<button type=\"button\" class=\"action-btn\" onclick=\"state.editingPoetId=null; state.tempPoetPhoto=''; renderAdminStudio()\">रद्द करें</button>") : "") + "</div>" +
        (ept ? (
          "<div style=\"margin-top:12px; padding:11px 12px; border-radius:14px; background:rgba(198,146,44,0.12); border:1.5px solid var(--gold);\">" +
            "<div style=\"font-size:13px; font-weight:800; color:var(--primary); margin-bottom:4px;\">🔗 पुरानी मुख्य कवि प्रोफ़ाइल से जोड़ें / मर्ज करें (एडमिन विशेष)</div>" +
            "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">यदि <strong>" + esc(ept.name) + "</strong> किसी पहले से मौजूद कवि की डुप्लिकेट/नई लॉगिन प्रोफ़ाइल है, तो नीचे उनकी <strong>मुख्य पुरानी प्रोफ़ाइल</strong> चुनें — इनका ईमेल व रचनाएँ मुख्य प्रोफ़ाइल से जुड़ जाएँगी और यह डुप्लिकेट प्रोफ़ाइल हट जाएगी।</div>" +
            "<div style=\"display:flex; gap:7px; flex-wrap:wrap; align-items:center;\">" +
              "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 14px; font-size:12.5px;\" onclick=\"kcOpenAdminMergePoetModal(dec('" + arg(ept.id) + "'))\">🔗 मुख्य प्रोफ़ाइल चुनें व मर्ज करें</button>" +
            "</div>" +
          "</div>"
        ) : "") +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">सभी कवि व पंजीकृत सदस्य</h4><span id=\"adm-poets-cnt\" class=\"mini-badge\">" + (function(){ var s={}; (state.poets||[]).forEach(function(p){ if(p&&p.ownerEmail)s[String(p.ownerEmail).toLowerCase().trim()]=1; if(p&&Array.isArray(p.linkedEmails))p.linkedEmails.forEach(function(l){if(l)s[String(l).toLowerCase().trim()]=1;}); }); var ul=(state.socialUsers||[]).filter(function(u){ var e=String((u&&u.email)||"").toLowerCase().trim(); return e&&!s[e]; }).length; return (state.poets||[]).length + ul; })() + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"कवि का नाम या शहर खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-poets-list','adm-poets-cnt')\" /></div>" +
      "<div id=\"adm-poets-list\">" + state.poets.map(function(pt) {
        var normPp = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
        var inCs = Array.isArray(state.chaupalSahityaPoets) && state.chaupalSahityaPoets.some(function(x) { return normPp(x) === normPp(pt.name); });
        var alreadyAdmPt = (typeof window.isPoetAlreadyAdmin === "function") && window.isPoetAlreadyAdmin(pt);
        // [v187 SINGLE-OWNER ADMIN PROMOTE/DEMOTE]: Rendered directly per-poet in 01d (zero 03 monkey-patch, never breaks with socialUsers!)
        var admToggleBtnHtml = alreadyAdmPt
          ? ("<button type=\"button\" class=\"sm-btn del\" onclick=\"if(typeof removeAdminByPoet==='function')removeAdminByPoet(dec('" + arg(pt.id) + "'), dec('" + arg(pt.name) + "'))\">👑 एडमिन हटाएँ</button>")
          : ("<button type=\"button\" class=\"sm-btn\" onclick=\"if(typeof quickPromotePoetToAdminNow==='function')quickPromotePoetToAdminNow(dec('" + arg(pt.id) + "'), dec('" + arg(pt.name) + "')); else startPromotePoetToAdmin(dec('" + arg(pt.id) + "'))\">👑 एडमिन बनाएँ</button>");
        var isRdAdm = (typeof window.kcIsReaderProfile === "function") && window.kcIsReaderProfile(pt);
        var roleBadgeAdm = isRdAdm ? " <span class=\"mini-badge\" style=\"background:rgba(180,83,9,0.16);color:#92400E;\">📖 पाठक</span>" : " <span class=\"mini-badge\" style=\"background:rgba(123,22,32,0.12);color:var(--primary);\">✒️ रचनाकार</span>";
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(pt.name) + roleBadgeAdm + (inCs ? " <span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">📖 चौपाल साहित्य</span>" : "") + "</div><div class=\"admin-item-sub\">📍 " + esc(pt.city || "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"" + (inCs ? "sm-btn del" : "btn-approve") + "\" style=\"padding:5px 9px;font-size:11.5px;\" onclick=\"if(typeof toggleChaupalSahityaPoet==='function'){toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); renderAdminStudio();}\">" + (inCs ? "📖 ✓ हटाएँ" : "📖 + साहित्य") + "</button>" + admToggleBtnHtml + "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"kcOpenAdminMergePoetModal(dec('" + arg(pt.id) + "'))\">🔗 मर्ज</button><button type=\"button\" class=\"sm-btn\" onclick=\"editPoet(dec('" + arg(pt.id) + "'))\">संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deletePoet(dec('" + arg(pt.id) + "'))\">हटाएँ</button></div></div>";
      }).join("") + (function() {
        var poetEmSet = {};
        (state.poets || []).forEach(function(pt) {
          if (pt && pt.ownerEmail) poetEmSet[String(pt.ownerEmail).toLowerCase().trim()] = true;
          if (pt && Array.isArray(pt.linkedEmails)) pt.linkedEmails.forEach(function(le) { if (le) poetEmSet[String(le).toLowerCase().trim()] = true; });
        });
        var unlinkedUsers = (state.socialUsers || []).filter(function(u) {
          var emU = String((u && u.email) || "").toLowerCase().trim();
          return emU && !poetEmSet[emU];
        });
        if (!unlinkedUsers.length) return "";
        return unlinkedUsers.map(function(u) {
          var emU = String(u.email || "").toLowerCase().trim();
          var nmU = String(u.name || emU.split("@")[0]).trim();
          return "<div class=\"admin-list-item\" style=\"border:1.5px dashed var(--gold); background:rgba(247,220,139,0.10);\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">👤 " + esc(nmU) + " <span class=\"mini-badge\" style=\"background:#FEF3C7; color:#92400E;\">पंजीकृत सदस्य (प्रोफ़ाइल अधूरी)</span></div><div class=\"admin-item-sub\">📧 " + esc(emU) + (u.city ? (" • 📍 " + esc(u.city)) : "") + "</div></div><div style=\"display:flex; gap:5px; flex-wrap:wrap;\"><button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#7B1620,#B45309); color:#FFF9EC; border-color:var(--gold); font-weight:800;\" onclick=\"kcOpenAdminLinkUserToPoetModal(dec('" + arg(emU) + "'), dec('" + arg(nmU) + "'))\">🔗 पुरानी प्रोफ़ाइल से जोड़ें</button><button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); font-weight:800;\" onclick=\"if(window.kcPromoteSocialUserToPoet){kcPromoteSocialUserToPoet(dec('" + arg(emU) + "'), dec('" + arg(nmU) + "'), dec('" + arg(u.city || "") + "')); setTimeout(renderAdminStudio, 400);}\">✅ नई कवि प्रोफ़ाइल बनाएँ</button></div></div>";
        }).join("");
      })() + "</div>";
  } else if (state.adminTab === "admins") {
    var ead = state.editingAdminId ? state.admins.find(function(x) { return x.id === state.editingAdminId; }) : null;
    var curAdmPhoto = state.tempAdminPhoto || (ead ? ead.photo : "");
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (ead ? "✏️ एडमिन प्रोफ़ाइल संपादित करें" : "➕ नया एडमिन सदस्य जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>एडमिन चित्र अपलोड करें</label><div class=\"photo-preview-row\"><div class=\"photo-preview-thumb\" id=\"adm-member-photo-prev\">" + (curAdmPhoto ? ("<img src=\"" + curAdmPhoto + "\">") : "👑") + "</div><div style=\"flex:1;\"><input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempAdminPhoto', 'adm-member-photo-prev', 360)\" />" + (curAdmPhoto ? ("<button type=\"button\" class=\"sm-btn del\" style=\"margin-top:6px;\" onclick=\"state.tempAdminPhoto=''; state.tempAdminPhotoCleared=true; var _aprv=document.getElementById('adm-member-photo-prev'); if(_aprv)_aprv.innerHTML='👑'; showToast('चित्र हटाने हेतु चिह्नित — नीचे अपडेट/सहेजें दबाएँ');\">चित्र हटाएँ</button>") : "") + "</div></div></div>" +
        "<div class=\"field\"><label>नाम *</label><input id=\"f-adm-name\" value=\"" + esc(ead ? ead.name : "") + "\" placeholder=\"पूरा नाम...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>पद / दायित्व *</label><input id=\"f-adm-desig\" value=\"" + esc(ead ? ead.designation : "") + "\" placeholder=\"जैसे: संयोजक / संचालक\" /></div>" +
          "<div class=\"field\"><label>एडमिन ईमेल (लॉगिन हेतु)</label><input id=\"f-adm-email\" type=\"email\" value=\"" + esc(ead ? (ead.ownerEmail || "") : "") + "\" placeholder=\"email@example.com\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>शहर</label><input id=\"f-adm-city\" list=\"city-datalist\" value=\"" + esc(ead ? ead.city : "") + "\" /></div>" +
          "<div class=\"field\"><label>कार्यक्षेत्र / भूमिका</label><input id=\"f-adm-role\" value=\"" + esc(ead ? (ead.role || "") : "") + "\" /></div>" +
        "</div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveAdminMemberForm()\">" + (ead ? "अपडेट करें" : "सहेजें") + "</button>" + (ead ? ("<button type=\"button\" class=\"action-btn\" onclick=\"state.editingAdminId=null; state.tempAdminPhoto=''; state.tempAdminPhotoCleared=false; renderAdminStudio()\">रद्द करें</button>") : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">एडमिन मण्डल</h4><span id=\"adm-admins-cnt\" class=\"mini-badge\">" + state.admins.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"एडमिन का नाम, पद या शहर खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-admins-list','adm-admins-cnt')\" /></div>" +
      "<div id=\"adm-admins-list\">" + state.admins.map(function(a) {
        var _ap = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(null, a, a.ownerEmail || "") : (a.photo || ""); return "<div class=\"admin-list-item\"><div class=\"admin-item-info\" style=\"display:flex;align-items:center;gap:10px;\"><div style=\"width:38px;height:38px;border-radius:11px;overflow:hidden;border:1.5px solid var(--gold);background:linear-gradient(135deg,#7B1620,#C6922C);color:#FFF7E6;display:grid;place-items:center;font-weight:800;flex-shrink:0;\">" + (_ap ? ("<img src=\"" + _ap + "\" style=\"width:100%;height:100%;object-fit:cover;\" />") : esc(initials(a.name))) + "</div><div style=\"min-width:0;\"><div class=\"admin-item-title\">" + esc(a.name) + "</div><div class=\"admin-item-sub\">" + esc(a.designation) + " • " + esc(a.city || "") + "</div></div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"sm-btn\" onclick=\"editAdminMember(dec('" + arg(a.id) + "'))\">संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deleteAdminMember(dec('" + arg(a.id) + "'))\">हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "ebooks") {
    var eeb = state.editingEbookId ? state.ebooks.find(function(x) { return x.id === state.editingEbookId; }) : null;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (eeb ? "✏️ पुस्तक विवरण संपादित करें" : "📚 नई पुस्तक / पीडीएफ ई-बुक जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>पुस्तक का शीर्षक *</label><input id=\"f-eb-title\" value=\"" + esc(eeb ? (eeb.title || "") : "") + "\" placeholder=\"पुस्तक का नाम...\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>लेखक / संपादक *</label><input id=\"f-eb-author\" value=\"" + esc(eeb ? (eeb.author || "") : "") + "\" placeholder=\"लेखक या संपादक का नाम...\" /></div>" +
          "<div class=\"field\"><label>श्रेणी</label><select id=\"f-eb-cat\">" + EBOOK_CATEGORY_OPTIONS.map(function(c) { return "<option value=\"" + esc(c) + "\" " + (eeb && eeb.category === c ? "selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        "<div class=\"field\"><label>PDF फ़ाइल अपलोड करें (अधिकतम 100 MB" + (eeb ? " — नया PDF बदलने हेतु वैकल्पिक" : "") + ")</label><input type=\"file\" accept=\"application/pdf,.pdf\" onchange=\"handlePdfUpload(this)\" /><div id=\"pdf-file-status\" style=\"font-size:12px; color:var(--primary); margin-top:4px;\">" + (eeb && (eeb.hasUniversalPdf || eeb.hasLocalPdf) ? "✅ वर्तमान PDF सुरक्षित है" : "") + "</div></div>" +
        "<div class=\"field\"><label>या PDF / Drive वेब लिंक (वैकल्पिक)</label><input id=\"f-eb-link\" value=\"" + esc(eeb ? (eeb.link || "") : "") + "\" placeholder=\"https://...\" /></div>" +
        "<div class=\"field\"><label>विवरण</label><textarea id=\"f-eb-desc\">" + esc(eeb ? (eeb.description || "") : "") + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveEbookForm()\">" + (eeb ? "💾 पुस्तक अपडेट करें" : "📚 पुस्तक जोड़ें") + "</button>" + (eeb ? "<button type=\"button\" class=\"action-btn\" onclick=\"state.editingEbookId=null; renderAdminStudio()\">रद्द करें</button>" : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">पुस्तक लाइब्रेरी</h4><span id=\"adm-ebooks-cnt\" class=\"mini-badge\">" + state.ebooks.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"पुस्तक या लेखक खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-ebooks-list','adm-ebooks-cnt')\" /></div>" +
      "<div id=\"adm-ebooks-list\">" + state.ebooks.map(function(b) {
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(b.title) + "</div><div class=\"admin-item-sub\">" + esc(b.author) + (b.category ? (" • " + esc(b.category)) : "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"sm-btn\" onclick=\"closeModal('admin-modal'); openPdfReader(dec('" + arg(b.id) + "'))\">📖 पढ़ें</button><button type=\"button\" class=\"sm-btn\" onclick=\"editEbook(dec('" + arg(b.id) + "'))\">✏️ एडिट</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deleteEbook(dec('" + arg(b.id) + "'))\">🗑️ हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "events") {
    var eev = state.editingEventId ? state.events.find(function(x) { return x.id === state.editingEventId; }) : null;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (eev ? "✏️ कार्यक्रम संपादित करें" : "📅 नया कार्यक्रम जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>कार्यक्रम का नाम *</label><input id=\"f-evt-title\" value=\"" + esc(eev ? eev.title : "") + "\" placeholder=\"जैसे: मासिक काव्य गोष्ठी...\" /></div>" +
        "<div class=\"two-fields\"><div class=\"field\"><label>तिथि</label><input id=\"f-evt-date\" value=\"" + esc(eev ? (eev.date || "") : "") + "\" placeholder=\"जैसे: 15 दिसम्बर 2026\" /></div><div class=\"field\"><label>समय</label><input id=\"f-evt-time\" value=\"" + esc(eev ? (eev.time || "") : "") + "\" placeholder=\"जैसे: रात्रि 8:00 बजे\" /></div></div>" +
        "<div class=\"field\"><label>विवरण</label><textarea id=\"f-evt-desc\">" + esc(eev ? (eev.description || "") : "") + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveEventForm()\">" + (eev ? "💾 कार्यक्रम अपडेट करें" : "📅 कार्यक्रम जोड़ें") + "</button>" + (eev ? "<button type=\"button\" class=\"action-btn\" onclick=\"state.editingEventId=null; renderAdminStudio()\">रद्द करें</button>" : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">आगामी व विगत कार्यक्रम</h4><span id=\"adm-events-cnt\" class=\"mini-badge\">" + state.events.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"कार्यक्रम खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-events-list','adm-events-cnt')\" /></div>" +
      "<div id=\"adm-events-list\">" + state.events.map(function(ev) {
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(ev.title) + "</div><div class=\"admin-item-sub\">" + esc(ev.date || "") + " • " + esc(ev.time || "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"sm-btn\" onclick=\"editEvent(dec('" + arg(ev.id) + "'))\">✏️ संपादित</button><button type=\"button\" class=\"sm-btn del\" onclick=\"deleteEvent(dec('" + arg(ev.id) + "'))\">🗑️ हटाएँ</button></div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "videos") {
    var evd = state.editingVideoId ? state.videos.find(function(x) { return x.id === state.editingVideoId; }) : null;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">" + (evd ? "✏️ वीडियो संपादित करें" : "🎬 नया वीडियो / YouTube / Facebook लिंक जोड़ें") + "</h4>" +
        "<div class=\"field\"><label>शीर्षक *</label><input id=\"f-vid-title\" value=\"" + esc(evd ? (evd.title || "") : "") + "\" placeholder=\"जैसे: काव्य चौपाल सजीव गोष्ठी...\" /></div>" +
        "<div class=\"field\"><label>YouTube / Facebook वीडियो-रील / Drive / MP4 लिंक</label><input id=\"f-vid-url\" type=\"url\" value=\"" + esc(evd ? (evd.url || "") : "") + "\" placeholder=\"https://youtu.be/... या https://www.facebook.com/.../videos/... या /reel/...\" /></div>" +
        "<div class=\"field\"><label>या फ़ोन गैलरी से सीधा वीडियो फ़ाइल अपलोड करें (वैकल्पिक)</label><input id=\"f-vid-file\" type=\"file\" accept=\"video/*\" onchange=\"kcHandleAdminVideoFilePick(this)\" /><div id=\"f-vid-file-status\" style=\"font-size:11.5px; color:var(--primary); margin-top:4px;\">" + (state.tempAdminVideoFile ? ("✅ फ़ाइल चयनित: " + esc(state.tempAdminVideoFile.name)) : "") + "</div></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>कवि / प्रस्तुतकर्ता</label><input id=\"f-vid-poet\" value=\"" + esc(evd ? (evd.lowerThirdPoet || "") : "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
          "<div class=\"field\"><label>श्रेणी</label><select id=\"f-vid-cat\">" +
            ["वीडियो", "📺 यूट्यूब वीडियो", "📘 फेसबुक वीडियो", "🎙️ स्टूडियो रिकॉर्डिंग", "सजीव प्रसारण संग्रह", "कवि सम्मेलन", "चौपाल कार्यशाला"].map(function(ct) {
              return "<option value=\"" + esc(ct) + "\" " + (evd && evd.category === ct ? "selected" : "") + ">" + esc(ct) + "</option>";
            }).join("") +
          "</select></div>" +
        "</div>" +
        "<div class=\"field\"><label>विवरण</label><textarea id=\"f-vid-desc\">" + esc(evd ? (evd.description || evd.desc || "") : "") + "</textarea></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-vid-islive\" style=\"width:auto;\" " + (evd && evd.isLive ? "checked" : "") + " /> 🔴 इसे ‘अभी लाइव’ के रूप में होम पर दिखाएँ</label></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"saveVideoForm()\">" + (evd ? "💾 वीडियो अपडेट करें" : "🎬 वीडियो जोड़ें") + "</button>" + (evd ? "<button type=\"button\" class=\"action-btn\" onclick=\"state.editingVideoId=null; state.tempAdminVideoFile=null; renderAdminStudio()\">रद्द करें</button>" : "") + "</div>" +
      "</div>" +
      "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;\"><h4 class=\"section-title\" style=\"margin:0;\">वीडियो व लाइव संग्रह</h4><span id=\"adm-videos-cnt\" class=\"mini-badge\">" + state.videos.length + "</span></div>" +
      "<div class=\"search-box\" style=\"margin:7px 0 9px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"वीडियो शीर्षक या कवि खोजें…\" oninput=\"kcFilterAdminListInPlace(this.value,'adm-videos-list','adm-videos-cnt')\" /></div>" +
      "<div id=\"adm-videos-list\">" + state.videos.map(function(v) {
        var isFbV = window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(v.url || "");
        var isYtV = typeof extractYouTubeId === "function" && !!extractYouTubeId(v.url || "");
        var isDlV = !isYtV && !isFbV && (v.hasLocalBlob || v.cloudMode === "storage" || v.cloudMode === "firestore_chunks" || (v.url && (v.url.indexOf("firebasestorage") !== -1 || /\.(mp4|webm|ogg|m4v)(\?|$)/i.test(v.url))));
        var tagTxt = v.isLive ? "🔴 LIVE" : (isFbV ? "📘 Facebook" : (isYtV ? "📺 YouTube" : "🎬 वीडियो"));
        return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + tagTxt + " • " + esc(v.title) + "</div><div class=\"admin-item-sub\">" + esc(v.lowerThirdPoet ? (v.lowerThirdPoet + " • ") : "") + esc((v.url || v.category || "").slice(0, 80)) + "</div></div><div class=\"admin-item-btns\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"closeModal('admin-modal'); openVideoPlayer(dec('" + arg(v.id) + "'))\">▶ चलाएँ</button>" +
          (isDlV ? ("<button type=\"button\" class=\"sm-btn\" onclick=\"kcs16DownloadVideoById('" + arg(v.id) + "')\">⬇️ सेव</button>") : "") +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"editVideo(dec('" + arg(v.id) + "'))\">✏️ एडिट</button>" +
          "<button type=\"button\" class=\"sm-btn del\" onclick=\"deleteVideo(dec('" + arg(v.id) + "'))\">🗑️ हटाएँ</button>" +
        "</div></div>";
      }).join("") + "</div>";
  } else if (state.adminTab === "competition") {
    var c = state.competition || DEFAULT_COMPETITION;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">🏆 प्रतियोगिता विवरण</h4>" +
        "<div class=\"field\"><label>शीर्षक</label><input id=\"f-cmp-title\" value=\"" + esc(c.title) + "\" /></div>" +
        "<div class=\"two-fields\"><div class=\"field\"><label>प्रथम पुरस्कार</label><input id=\"f-cmp-p1\" value=\"" + esc(c.prize1) + "\" /></div><div class=\"field\"><label>द्वितीय पुरस्कार</label><input id=\"f-cmp-p2\" value=\"" + esc(c.prize2) + "\" /></div></div>" +
        "<div class=\"field\"><label>तृतीय पुरस्कार</label><input id=\"f-cmp-p3\" value=\"" + esc(c.prize3) + "\" /></div>" +
        "<button type=\"button\" class=\"action-btn primary\" onclick=\"saveCompetitionForm()\">प्रतियोगिता सहेजें</button>" +
      "</div>";
  } else if (state.adminTab === "settings") {
    var s = state.settings || DEFAULT_SETTINGS;
    contentHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\">⚙️ मंच सेटिंग्स</h4>" +
        "<div class=\"field\"><label>मंच लोगो अपलोड करें</label><div class=\"photo-preview-row\"><div class=\"photo-preview-thumb\" id=\"adm-logo-prev\">" + (s.logo ? ("<img src=\"" + esc(s.logo) + "\">") : "का") + "</div><div style=\"flex:1;\"><input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempLogoData', 'adm-logo-prev', 256, true)\" /></div></div></div>" +
        "<div class=\"field\"><label>ऐप का नाम</label><input id=\"f-set-name\" value=\"" + esc(s.appName) + "\" /></div>" +
        "<div class=\"field\"><label>स्मार्ट शेयर लिंक (ऐप वालों के लिए सीधे वही रचना/स्वर-सभा, नए यूज़र के लिए सीधा Google Play Store)</label><input id=\"f-set-app-url\" type=\"url\" value=\"" + esc((s.appShareUrl && (typeof window.kcIsDeadLegacyShareUrl !== "function" || !window.kcIsDeadLegacyShareUrl(s.appShareUrl)) && String(s.appShareUrl).indexOf("play.google.com") === -1) ? s.appShareUrl : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open") + "\" placeholder=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>मुख्य एडमिन ईमेल</label><input id=\"f-set-adm-email\" type=\"email\" value=\"" + esc(s.adminEmail || "") + "\" /></div>" +
          "<div class=\"field\"><label>एडमिन पिन 🔒 <span style=\"color:var(--text-muted);font-size:11px;\">(गोपनीय — बदलने हेतु नया पिन लिखें)</span></label><input id=\"f-set-pin\" type=\"password\" inputmode=\"numeric\" value=\"\" placeholder=\"वर्तमान पिन सुरक्षित है (नया पिन लिखें)\" /></div>" +
        "</div>" +
        "<div class=\"field\" style=\"padding:10px 12px; border-radius:12px; background:var(--gold-soft); border:1.5px solid var(--gold);\"><label style=\"margin:0 0 3px;\">✨ काव्य चौपाल न्यूरो-AI v14.0 एवं काव्य-दृष्टि कवर इंजन</label><div style=\"font-size:12px; color:var(--text);\">100% मुफ़्त • असीमित • बिना किसी API Key सीमा के स्वतः सक्रिय ✓</div></div>" +
        "<div class=\"field\"><label>Firebase Web Push VAPID Key (बंद ऐप पर भी कॉल व नोटिफिकेशन हेतु)</label><input id=\"f-set-fcm-vapid\" value=\"" + esc(s.fcmVapidKey || "") + "\" placeholder=\"Firebase Console > Project Settings > Cloud Messaging > Web Push Key\" /></div>" +
        "<div class=\"field\" style=\"padding:11px 12px; border-radius:14px; background:rgba(21,128,61,0.08); border:1.5px solid #16A34A;\">" +
          "<label style=\"color:#15803D;\">🚀 लाइफटाइम फ्री पुश सर्वर URL (Cloudflare Worker — ₹0 चार्ज, बिना Blaze प्लान)</label>" +
          "<input id=\"f-set-push-webhook\" value=\"" + esc(s.pushWebhookUrl || "") + "\" placeholder=\"https://kavya-chaupal-push.yourname.workers.dev\" />" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:5px; line-height:1.45;\">यहाँ एक बार अपना मुफ़्त Cloudflare Worker URL सेव करते ही सभी यूज़र्स के बंद फ़ोन में व्हाट्सऐप जैसी कॉल घंटी व नोटिफिकेशन चालू हो जाएँगे।</div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcTestFreePushServer()\">🧪 फ्री पुश सर्वर टेस्ट करें</button>" +
          "</div>" +
        "</div>" +
        "<div class=\"field\" style=\"padding:12px; border-radius:14px; background:rgba(204,132,12,0.10); border:1.5px solid var(--gold);\">" +
          "<label style=\"color:var(--primary);\">☁️ मल्टी-GB फ्री क्लाउड स्टोरेज वॉल्ट (25 GB Cloudinary — बिना कार्ड • या 10 GB Cloudflare R2)</label>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">यहाँ एक बार मुफ़्त Cloudinary विवरण सेव करते ही सभी <strong>वीडियो, PDF पुस्तकें, स्वर-सभा रिकॉर्डिंग व कस्टम कवर</strong> सीधे 25 GB फ्री CDN पर सेव होंगे — Firebase का 1 GB स्टोरेज केवल कविताओं के टेक्स्ट (5 लाख+ रचनाएँ) के लिए बचा रहेगा!</div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Cloudinary #1 Cloud Name (25 GB)</label><input id=\"f-set-cld-name\" value=\"" + esc(s.cloudinaryCloudName || "") + "\" placeholder=\"जैसे: kavyachaupal\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Preset #1 (Unsigned)</label><input id=\"f-set-cld-preset\" value=\"" + esc(s.cloudinaryUploadPreset || "") + "\" placeholder=\"जैसे: kc_free_media\" /></div>" +
          "</div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">बैकअप Cloudinary #2 (+25 GB वैकल्पिक)</label><input id=\"f-set-cld-name2\" value=\"" + esc(s.cloudinaryBackupName || "") + "\" placeholder=\"खाता #1 भरने पर स्वतः चलेगा\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Preset #2 (Unsigned)</label><input id=\"f-set-cld-preset2\" value=\"" + esc(s.cloudinaryBackupPreset || "") + "\" placeholder=\"वैकल्पिक\" /></div>" +
          "</div>" +
          "<label style=\"display:flex; align-items:center; gap:7px; font-size:12px; color:var(--text); margin:6px 0 8px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-set-r2-enabled\" " + (s.r2MediaEnabled ? "checked" : "") + " style=\"width:auto;\" /> <span>Cloudflare R2 (10 GB फ्री) इस्तेमाल करें (यदि Worker में <code>KC_MEDIA_BUCKET</code> जुड़ा हो)</span></label>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcTestFreeMediaVault()\">🧪 फ्री स्टोरेज जाँचें</button>" +
            "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 12px; font-size:12px; border-color:var(--gold);\" onclick=\"kcReclaimFirestoreBloat()\">🧹 पुराना Firestore स्टोरेज खाली करें</button>" +
          "</div>" +
          "<div id=\"kc-storage-diag-result\" style=\"display:none; margin-top:10px; padding:10px 12px; border-radius:12px; background:var(--bg); border:1.5px solid var(--gold);\"></div>" +
        "</div>" +
        "<div class=\"field\" style=\"padding:12px; border-radius:14px; background:rgba(123,22,32,0.06); border:1.5px solid var(--gold);\">" +
          "<label style=\"color:var(--primary);\">🎨 लाइफटाइम फ़्री AI भाव-चित्र इंजन (अधिकतम क्षमता • बिना कार्ड)</label>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">Cloudflare (10,000/दिन) के साथ <strong>Hugging Face फ़्री FLUX टोकन</strong> व <strong>AI Horde फ़्री बैकअप</strong> जोड़ें (कॉमा से कई फ़्री टोकन जोड़ सकते हैं)। एक बार चित्र बनते ही स्थायी सेव हो जाता है — दोबारा कोटा नहीं कटता।</div>" +
          "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Hugging Face फ़्री Token(s) (बिना कार्ड — कई टोकन कॉमा से जोड़ें)</label><input id=\"f-set-hf-tokens\" value=\"" + esc(s.hfApiTokens || "") + "\" placeholder=\"hf_xxxx1, hf_xxxx2 (वैकल्पिक — असीमित बैकअप हेतु)\" /></div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">Groq फ़्री Key (14,400 हिंदी दृश्य-विश्लेषण/दिन)</label><input id=\"f-set-groq-key\" value=\"" + esc(s.groqApiKey || "") + "\" placeholder=\"gsk_xxxx (वैकल्पिक)\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">AI Horde फ़्री Key (खाली होने पर भी फ़्री चलता है)</label><input id=\"f-set-horde-key\" value=\"" + esc(s.hordeApiKey || "") + "\" placeholder=\"0000000000 (स्वतः फ़्री)\" /></div>" +
          "</div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:4px;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcAdminBatchGenerateBhavArt(15)\">✨ 15 पुरानी कविताओं के स्थायी AI चित्र बनाएँ</button>" +
            "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 12px; font-size:12px; border-color:var(--gold); font-weight:800;\" onclick=\"kcAdminOptimizeHeavyCovers(250)\">⚡ पुराने भारी कवर हल्के करें (~35 KB)</button>" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcStopAdminBatchBhavArt()\">⏹️ रोकें</button>" +
          "</div>" +
          "<div id=\"kc-ai-batch-status\" style=\"display:none; margin-top:8px; padding:8px 10px; border-radius:10px; background:var(--bg); border:1px solid var(--gold); font-size:12px; line-height:1.5;\"></div>" +
        "</div>" +
        (function() {
          var _rc = (typeof window.kcGetRemoteConfig === "function") ? window.kcGetRemoteConfig() : {};
          return "<div style=\"margin:12px 0; padding:12px; border-radius:13px; border:1.5px solid var(--gold); background:rgba(123,22,32,0.06);\">" +
            "<div style=\"font-weight:800; color:var(--primary); font-size:13.5px; margin-bottom:4px;\">📡 लाइव रिमोट कंट्रोल (बिना .AAB / APK अपडेट तुरंत लागू)</div>" +
            "<div style=\"font-size:11.5px; color:var(--text-muted); margin-bottom:9px; line-height:1.45;\">100% Google Play सुरक्षित — यहाँ से आप सभी यूज़र्स के फ़ोन पर होम सूचना पट्टी, सेक्शन, फ़ीचर स्विच और आधिकारिक Play In-App Update तुरंत नियंत्रित कर सकते हैं।</div>" +
            "<label style=\"display:flex; align-items:center; gap:7px; font-size:12.5px; font-weight:700; margin-bottom:7px; cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-notice-active\" " + (_rc.noticeActive ? "checked" : "") + " /> 📢 होम पर लाइव सूचना बैनर दिखाएँ</label>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">सूचना शीर्षक</label><input id=\"f-rc-notice-title\" value=\"" + esc(_rc.noticeTitle || "") + "\" placeholder=\"उदा. आज रात 8 बजे विशेष काव्य-गोष्ठी\" /></div>" +
            "<div class=\"field\" style=\"margin-bottom:6px;\"><label style=\"font-size:11.5px;\">सूचना संदेश</label><input id=\"f-rc-notice-text\" value=\"" + esc(_rc.noticeText || "") + "\" placeholder=\"संक्षिप्त संदेश जो सभी यूज़र्स को होम पर दिखेगा\" /></div>" +
            "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:6px;\">" +
              "<div class=\"field\" style=\"margin:0;\"><label style=\"font-size:11.5px;\">बैनर रंग</label><select id=\"f-rc-notice-tone\"><option value=\"gold\" " + (_rc.noticeTone === "gold" ? "selected" : "") + ">🪔 शाही स्वर्ण</option><option value=\"info\" " + (_rc.noticeTone === "info" ? "selected" : "") + ">ℹ️ नीला सूचना</option><option value=\"warn\" " + (_rc.noticeTone === "warn" ? "selected" : "") + ">⚠️ लाल चेतावनी</option></select></div>" +
              "<div class=\"field\" style=\"margin:0;\"><label style=\"font-size:11.5px;\">बटन क्रिया</label><select id=\"f-rc-notice-cta-act\"><option value=\"none\" " + (_rc.noticeCtaAction === "none" ? "selected" : "") + ">कोई बटन नहीं</option><option value=\"swarsabha\" " + (_rc.noticeCtaAction === "swarsabha" ? "selected" : "") + ">🪔 स्वर-सभा खोलें</option><option value=\"studio\" " + (_rc.noticeCtaAction === "studio" ? "selected" : "") + ">🎙️ स्टूडियो खोलें</option><option value=\"kosh\" " + (_rc.noticeCtaAction === "kosh" ? "selected" : "") + ">📚 काव्य कोष</option><option value=\"events\" " + (_rc.noticeCtaAction === "events" ? "selected" : "") + ">📅 कार्यक्रम</option><option value=\"competition\" " + (_rc.noticeCtaAction === "competition" ? "selected" : "") + ">🏆 प्रतियोगिता</option><option value=\"play_update\" " + (_rc.noticeCtaAction === "play_update" ? "selected" : "") + ">▶️ Play Store अपडेट</option></select></div>" +
            "</div>" +
            "<div class=\"field\" style=\"margin-bottom:8px;\"><label style=\"font-size:11.5px;\">बटन लेबल (वैकल्पिक)</label><input id=\"f-rc-notice-cta-lbl\" value=\"" + esc(_rc.noticeCtaLabel || "") + "\" placeholder=\"उदा. अभी जुड़ें\" /></div>" +
            "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px; font-size:12px;\">" +
              "<label style=\"display:flex;align-items:center;gap:6px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-story-bar\" " + (_rc.showStoryBar !== false ? "checked" : "") + " /> स्टोरी पट्टी</label>" +
              "<label style=\"display:flex;align-items:center;gap:6px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-spotlight\" " + (_rc.showSpotlight !== false ? "checked" : "") + " /> स्पॉटलाइट कार्ड</label>" +
              "<label style=\"display:flex;align-items:center;gap:6px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-carousel\" " + (_rc.showCineCarousel !== false ? "checked" : "") + " /> सिनेमैटिक कैरोसेल</label>" +
              "<label style=\"display:flex;align-items:center;gap:6px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-en-ss\" " + (_rc.enableSwarSabha !== false ? "checked" : "") + " /> 🪔 स्वर-सभा चालू</label>" +
              "<label style=\"display:flex;align-items:center;gap:6px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-en-studio\" " + (_rc.enableStudio !== false ? "checked" : "") + " /> 🎙️ स्टूडियो चालू</label>" +
              "<label style=\"display:flex;align-items:center;gap:6px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-en-social\" " + (_rc.enableSocialCall !== false ? "checked" : "") + " /> 📞 सोशल कॉल चालू</label>" +
            "</div>" +
            "<div class=\"field\" style=\"margin-bottom:7px;\"><label style=\"font-size:11.5px;\">🔧 रखरखाव सूचना (खाली = बंद)</label><input id=\"f-rc-maint\" value=\"" + esc(_rc.maintenanceBanner || "") + "\" placeholder=\"यदि किसी फ़ीचर में सुधार चल रहा हो तो यहाँ लिखें\" /></div>" +
            "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:7px; align-items:end;\">" +
              "<label style=\"display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;\"><input type=\"checkbox\" id=\"f-rc-play-rec\" " + (_rc.playUpdateRecommended ? "checked" : "") + " /> ▶️ Play Flexible अपडेट सुझाएँ</label>" +
              "<div class=\"field\" style=\"margin:0;\"><label style=\"font-size:11px;\">अनिवार्य न्यूनतम Play VersionCode (0=बंद)</label><input id=\"f-rc-play-minvc\" type=\"number\" min=\"0\" value=\"" + Number(_rc.minPlayVersionCode || 0) + "\" /></div>" +
            "</div>" +
          "</div>";
        })() +
        "<button type=\"button\" class=\"action-btn primary\" onclick=\"saveSettingsForm()\">सेटिंग्स सहेजें</button>" +
      "</div>";
  }

  var _pendCnt = (state.pendingPoems ? state.pendingPoems.length : 0) + (state.pendingPoets ? state.pendingPoets.length : 0);
  body.innerHTML =
    "<div class=\"kc-dropdown-hub-bar\" style=\"margin-bottom:12px;\">" +
      "<div class=\"kc-dropdown-hub-row\">" +
        "<span style=\"font-size:12.5px; font-weight:800; color:var(--primary);\">👑 एडमिन विभाग:</span>" +
        "<select id=\"kc-admin-tab-dropdown\" class=\"kc-dropdown-hub-select\" onchange=\"setAdminTab(this.value)\">" +
          "<optgroup label=\"📁 स्वीकृति एवं सदस्य संवाद\">" +
            "<option value=\"approvals\" " + (state.adminTab === "approvals" ? "selected" : "") + ">✅ लंबित स्वीकृतियाँ (" + _pendCnt + ")</option>" +
            "<option value=\"messages\" " + (state.adminTab === "messages" ? "selected" : "") + ">✉️ सदस्य संदेश व उत्तर</option>" +
          "</optgroup>" +
          "<optgroup label=\"📁 साहित्य एवं सदस्य प्रबंधन\">" +
            "<option value=\"sahitya_pick\" " + (state.adminTab === "sahitya_pick" ? "selected" : "") + ">📖 चौपाल चयनित साहित्य (" + sahityaIds.length + ")</option>" +
            "<option value=\"poems\" " + (state.adminTab === "poems" ? "selected" : "") + ">📜 सभी रचनाएँ संपादन</option>" +
            "<option value=\"poets\" " + (state.adminTab === "poets" ? "selected" : "") + ">✒️ कवि डायरेक्टरी प्रबंधन</option>" +
            "<option value=\"admins\" " + (state.adminTab === "admins" ? "selected" : "") + ">👑 एडमिन मण्डल</option>" +
          "</optgroup>" +
          "<optgroup label=\"📁 मंच, मीडिया एवं आयोजन\">" +
            "<option value=\"videos\" " + (state.adminTab === "videos" ? "selected" : "") + ">🎬 वीडियो व लाइव गैलरी</option>" +
            "<option value=\"events\" " + (state.adminTab === "events" ? "selected" : "") + ">📅 आगामी कार्यक्रम</option>" +
            "<option value=\"bhav_vault\" " + (state.adminTab === "bhav_vault" ? "selected" : "") + ">🖼️ स्थायी भाव-चित्र कोष (अपलोड पैनल)</option>" +
            "<option value=\"ebooks\" " + (state.adminTab === "ebooks" ? "selected" : "") + ">📚 ई-पुस्तक लाइब्रेरी</option>" +
            "<option value=\"competition\" " + (state.adminTab === "competition" ? "selected" : "") + ">🏆 काव्यपाठ प्रतियोगिता</option>" +
          "</optgroup>" +
          "<optgroup label=\"📁 लाइव निगरानी एवं ऐप सेटिंग्स\">" +
            "<option value=\"monitor\" " + (state.adminTab === "monitor" ? "selected" : "") + ">📊 लाइव निगरानी व विज़िटर</option>" +
            "<option value=\"settings\" " + (state.adminTab === "settings" ? "selected" : "") + ">⚙️ ऐप सेटिंग्स व स्टोरेज</option>" +
          "</optgroup>" +
        "</select>" +
      "</div>" +
      "<div class=\"admin-tabs\" style=\"padding-bottom:2px; margin-bottom:0; border-bottom:none;\">" +
        (_pendCnt > 0 || state.adminTab === "approvals" ? ("<button class=\"admin-tab-btn " + (state.adminTab === "approvals" ? "active" : "") + "\" onclick=\"setAdminTab('approvals')\">✅ स्वीकृतियाँ (" + _pendCnt + ")</button>") : "") +
        "<button class=\"admin-tab-btn " + (state.adminTab === "sahitya_pick" ? "active" : "") + "\" onclick=\"setAdminTab('sahitya_pick')\">📖 साहित्य (" + sahityaIds.length + ")</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "poems" ? "active" : "") + "\" onclick=\"setAdminTab('poems')\">📜 रचनाएँ</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "bhav_vault" ? "active" : "") + "\" onclick=\"setAdminTab('bhav_vault')\">🖼️ भाव-चित्र कोष</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "poets" ? "active" : "") + "\" onclick=\"setAdminTab('poets')\">✒️ कवि</button>" +
        "<button class=\"admin-tab-btn " + (state.adminTab === "settings" ? "active" : "") + "\" onclick=\"setAdminTab('settings')\">⚙️ सेटिंग्स</button>" +
      "</div>" +
    "</div>" + contentHtml;
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderAdminStudio:after", { tab: state.adminTab });
}

function replyToMemberMessage(id) {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह अधिकार केवल एडमिन मण्डल को है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var m = state.messages.find(function(x) { return x.id === id; });
  if (!m) return;
  var rep = ((document.getElementById("reply-in-" + id) || { value: "" }).value || "").trim();
  if (!rep) { showToast("कृपया उत्तर लिखें"); return; }
  m.adminReply = rep;
  m.repliedAt = Date.now();
  cloudSaveDoc("messages", id, m).then(function() {
    var repTgts = (m.senderEmail && typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: m.senderEmail, name: m.senderName || "" }) : (m.senderEmail ? [m.senderEmail] : []);
    pushNotification(
      "एडमिन टीम का उत्तर प्राप्त हुआ 👑",
      "विषय (" + m.subject + "): " + (rep.length > 65 ? (rep.slice(0, 62) + "…") : rep),
      "reply",
      id,
      repTgts
    );
    renderAll();
    renderAdminStudio();
    showToast("उत्तर भेज दिया गया ✓");
  });
}

function deleteMemberMessage(id) {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह अधिकार केवल एडमिन मण्डल को है"); return; }
  var _doDelMsg = function() {
    state.messages = state.messages.filter(function(x) { return x.id !== id; });
    cloudDeleteDoc("messages", id).then(function() { renderAll(); renderAdminStudio(); showToast("संदेश हटाया गया"); });
  };
  if (typeof window.kcConfirmAction === "function") {
    window.kcConfirmAction("🗑️ संदेश हटाएँ", "क्या आप इस सदस्य संदेश को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", _doDelMsg);
  } else { _doDelMsg(); }
}

function kcPersistUploadedCoverToWorkerKv(poemId, dataUrl, poemObj) {
  if (!poemId || !dataUrl || String(dataUrl).indexOf("data:image/") !== 0) return Promise.resolve("");
  var wBase = (typeof window.kcGetWorkerBaseForBhavArt === "function")
    ? window.kcGetWorkerBaseForBhavArt()
    : ((typeof kcGetEdgeBaseUrl === "function") ? kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev");
  // [v165 AUTHED COVER PERSIST]: Attach verified Firebase ID token (with auto-refresh retry on 401/403!)
  var postPersist = function(forceRef) {
    if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return Promise.resolve({ status: 401, json: null });
    return auth.currentUser.getIdToken(!!forceRef).then(function(tok) {
      if (!tok) return { status: 401, json: null };
      return fetch(wBase + "/bhav-art/persist", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
        body: JSON.stringify({ poemId: poemId, dataUrl: dataUrl, idToken: tok })
      }).then(function(r) {
        return r.json().catch(function() { return null; }).then(function(j) { return { status: r.status, ok: r.ok, json: j }; });
      }).catch(function() { return { status: 0, ok: false, json: null }; });
    }).catch(function() { return { status: 0, ok: false, json: null }; });
  };
  return postPersist(false).then(function(res1) {
    if (res1 && (res1.status === 401 || res1.status === 403)) return postPersist(true).then(function(r2) { return r2 && r2.ok ? r2.json : null; });
    return res1 && res1.ok ? res1.json : null;
  })
    .then(function(j) {
      if (j && j.ok && j.url && j.url.indexOf("http") === 0) {
        if (poemObj) {
          poemObj.customCover = j.url;
          poemObj.aiBhavImage = j.url;
          poemObj.bhavImage = j.url;
          poemObj.thumbCover = "";
          poemObj.coverLocked = true;
          // [v211 PARTIAL COVER MERGE]: Persist cover fields only so live views/daad counters are never touched!
          var _covPatch01d = { id: poemId, customCover: j.url, aiBhavImage: j.url, bhavImage: j.url, thumbCover: "", coverLocked: true, updatedAt: Date.now(), createdAt: poemObj.createdAt || 0, ownerEmail: poemObj.ownerEmail || "" };
          cloudSaveDoc("poems", poemId, _covPatch01d).then(function() { try { renderAll(); } catch (eRa) {} }).catch(function() {});
          if (typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") {
            setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(poemObj, j.url); }, 300);
          }
        }
        return j.url;
      }
      return "";
    }).catch(function() { return ""; });
}

function savePoemForm() {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  try {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var tEl = document.getElementById("f-poem-title"); var pEl = document.getElementById("f-poem-poet");
    var gEl = document.getElementById("f-poem-genre"); var mEl = document.getElementById("f-poem-mood");
    var cEl = document.getElementById("f-poem-content");
    var title = tEl ? tEl.value.trim() : ""; var poet = pEl ? pEl.value.trim() : "";
    var genre = (gEl ? gEl.value.trim() : "") || "कविता";
    var mood = (mEl ? mEl.value.trim() : "") || detectPoemMood(cEl ? cEl.value : "");
    var content = cEl ? cEl.value.trim() : "";
    if (!title || !poet || !content) { showToast("शीर्षक, कवि और रचना भरें"); return; }
    var _admLang = ((document.getElementById("f-poem-lang") || { value: "" }).value || "हिन्दी").trim();
    var _admGloss = ((document.getElementById("f-poem-glossary") || { value: "" }).value || "").trim();
    var _admQuote = ((document.getElementById("kc-cover-quote-adm") || { value: "" }).value || "").trim();
    if (typeof window.kcNormalizePoetryOrthographyHi === "function") {
      title = window.kcNormalizePoetryOrthographyHi(title, _admLang, false);
      content = window.kcNormalizePoetryOrthographyHi(content, _admLang, false);
      _admGloss = window.kcNormalizePoetryOrthographyHi(_admGloss, _admLang, false);
      _admQuote = window.kcNormalizePoetryOrthographyHi(_admQuote, _admLang, false);
    }
    var id = state.editingPoemId || ("poem_" + Date.now());
    var ex = (state.poems || []).find(function(x) { return x && x.id === id; });
    var pickedAdmCov = String(state.tempAdminPoemCover || "").trim();
    if (pickedAdmCov.indexOf("blob:") === 0) pickedAdmCov = "";
    var clearedAdmCov = !!state.tempAdminPoemCoverCleared && !pickedAdmCov;
    var pickedAdmIsData = pickedAdmCov.indexOf("data:image/") === 0;
    // STRICTLY read permanent HTTPS/uploaded cover — NEVER temporary disk blob: URL!
    var _exPermCov = ex ? window.kcGetPermanentCoverUrl(ex) : "";
    var keepCustomCover = !clearedAdmCov && !!(pickedAdmCov || _exPermCov);
    var _finalAdmUrl = clearedAdmCov ? "" : (pickedAdmCov || _exPermCov || "");
    var autoImg = "";
    try {
      autoImg = _finalAdmUrl ? (pickedAdmIsData ? "" : _finalAdmUrl) : generateAutoBhavImage({ id: id, title: title, poet: poet, genre: genre, mood: mood, content: content });
    } catch (eImg) { autoImg = ""; }

    // [v136 POET-EMAIL AUTO-LINK]: Automatically bind matched poet ownerEmail on Admin-published poems so they ALWAYS appear on Poet Profile & मेरा कॉर्नर!
    var _matchedPtAdm = (Array.isArray(state.poets) && poet) ? state.poets.find(function(x) { return x && x.name && (typeof window.kcNormPoetMatchStr === "function" ? window.kcNormPoetMatchStr(x.name) === window.kcNormPoetMatchStr(poet) : x.name.trim() === poet); }) : null;
    if (_matchedPtAdm && _matchedPtAdm.profileType === "reader") {
      // [v233 ADMIN-PUBLISH READER->POET SYNC]: Auto-promote matched Reader profile when Admin publishes their poem!
      _matchedPtAdm.profileType = "poet";
      if (!_matchedPtAdm.occupation || _matchedPtAdm.occupation === "साहित्य प्रेमी पाठक" || _matchedPtAdm.occupation === "काव्य रसिक / श्रोता") _matchedPtAdm.occupation = "कवि";
      _matchedPtAdm.updatedAt = Date.now();
      cloudSaveDoc("poets", _matchedPtAdm.id, _matchedPtAdm);
    }
    var origOwnerEmail = (ex && (ex.ownerEmail || ex.email || ex.authorEmail)) || (_matchedPtAdm && (_matchedPtAdm.ownerEmail || _matchedPtAdm.email)) || "";
    var origOwnerUid = (ex && ex.ownerUid) || "";
    var item = Object.assign({}, ex || {}, {
      customCover: clearedAdmCov ? "" : (_finalAdmUrl || ""),
      aiBhavImage: clearedAdmCov ? "" : ((_finalAdmUrl && _finalAdmUrl.indexOf("data:image/") !== 0) ? _finalAdmUrl : ((ex && ex.aiBhavImage && String(ex.aiBhavImage).indexOf("blob:") !== 0) ? ex.aiBhavImage : "")),
      thumbCover: (clearedAdmCov || (pickedAdmCov && pickedAdmCov !== _exPermCov)) ? "" : ((ex && ex.thumbCover) || ""),
      _coverExplicitlyCleared: clearedAdmCov,
      isCustomUploadedCover: clearedAdmCov ? false : !!(pickedAdmCov || (ex && ex.isCustomUploadedCover) || _exPermCov),
      coverLocked: clearedAdmCov ? false : !!_finalAdmUrl,
      id: id,
      title: title,
      poet: poet,
      genre: genre,
      language: ((document.getElementById("f-poem-lang") || { value: "" }).value || (ex && ex.language) || "हिन्दी").trim(),
      mood: mood,
      fontStyle: ((document.getElementById("f-poem-font") || { value: "" }).value || (ex && ex.fontStyle) || "yatra"),
      bhavImage: clearedAdmCov ? autoImg : (autoImg || (ex && ex.bhavImage && String(ex.bhavImage).indexOf("blob:") !== 0 ? ex.bhavImage : "") || ""),
      content: content,
      glossary: _admGloss,
      coverQuote: _admQuote,
      ownerEmail: origOwnerEmail,
      ownerUid: origOwnerUid,
      views: Number((ex && ex.views) || 0),
      daad: (ex && ex.daad) || { wah: 0, tali: 0, phool: 0 },
      createdAt: ex ? ex.createdAt : Date.now(),
      updatedAt: Date.now()
    });
    if (ex) state.poems = state.poems.map(function(x) { return x && x.id === id ? item : x; }); else state.poems.unshift(item);

    // INSTANT OPTIMISTIC UPDATE (Zero freeze / zero dead Update button!)
    state.editingPoemId = null;
    state.tempAdminPoemCover = "";
    state.tempAdminPoemCoverCleared = false;
    closeModal("admin-modal");
    try { renderAll(); } catch (eR) {}
    try { if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab(); } catch (eK) {}
    try { openReader(id); } catch (eRd) {}

    cloudSaveDoc("poems", id, item).then(function(okCloud) {
      if (!ex) {
        pushNotification("📜 नई रचना प्रकाशित: “" + title + "”", poet + " (" + genre + " • " + mood + ")", "poem", id, "");
      } else {
        var edOwnerEms = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(item) : (kcResolvePoemOwnerEmail(item) ? [kcResolvePoemOwnerEmail(item)] : []);
        if (edOwnerEms.length) {
          pushNotification("✏️ आपकी रचना में एडमिन संशोधन: “" + title + "”", "एडमिन मण्डल द्वारा आपकी रचना अद्यतन की गई है — देखने के लिए टैप करें।", "admin_edit", id, edOwnerEms);
        }
      }
      if (pickedAdmCov && pickedAdmCov.indexOf("data:image/") === 0) {
        var _ab = (typeof window.kcDataUrlToBlob === "function") ? window.kcDataUrlToBlob(pickedAdmCov) : null;
        var _upP = (_ab && typeof window.kcUploadToFreeMediaVault === "function")
          ? window.kcUploadToFreeMediaVault(_ab, "kavya_chaupal/covers", id + ".jpg").catch(function() { return null; })
          : Promise.resolve(null);
        _upP.then(function(r) {
          if (r && r.url) { item.customCover = r.url; item.bhavImage = r.url; item.aiBhavImage = r.url; item.thumbCover = ""; cloudSaveDoc("poems", id, item).catch(function() {}); if (typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(item, r.url); }, 300); }
          else { kcPersistUploadedCoverToWorkerKv(id, pickedAdmCov, item); }
        });
      } else if (pickedAdmCov && pickedAdmCov.indexOf("https://") === 0 && typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") {
        setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(item, pickedAdmCov); }, 350);
      } else if (!keepCustomCover) {
        if (typeof window.kcQueueAutoBhavCoverForNewPoem === "function") window.kcQueueAutoBhavCoverForNewPoem(id);
        else if (typeof window.kcGenerateTrueAiBhavCover === "function") setTimeout(function() { window.kcGenerateTrueAiBhavCover(id, { silent: true }); }, 350);
      }
      try { renderAll(); } catch (eR2) {}
      showToast(okCloud
        ? (ex ? "रचना अपडेट हुई ✓" : "रचना प्रकाशित हुई ✨")
        : "ऑफ़लाइन सहेजा गया — नेटवर्क आते ही प्रकाशित होगा");
    });
  } catch (errSp) {
    console.error("savePoemForm error:", errSp);
    showToast("⚠️ अपडेट त्रुटि: " + String((errSp && errSp.message) || "कृपया पुनः प्रयास करें"));
  }
}
function editPoem(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  state.adminTab = "poems";
  state.editingPoemId = id;
  state.tempAdminPoemCover = ""; state.tempAdminPoemCoverCleared = false;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deletePoem(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  var _p = (state.poems || []).find(function(x) { return x && x.id === id; });
  var _t = _p && _p.title ? ("“" + _p.title + "”") : "इस रचना";
  window.kcConfirmAction("🗑️ रचना हटाएँ", "क्या आप " + _t + " को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    state.poems = (state.poems || []).filter(function(x) { return x && x.id !== id; });
    if (Array.isArray(state.favorites)) state.favorites = state.favorites.filter(function(x) { return x !== id; });
    if (Array.isArray(state.chaupalSahityaIds)) state.chaupalSahityaIds = state.chaupalSahityaIds.filter(function(x) { return x !== id; });
    renderAll();
    if (typeof renderKavyaKoshTab === "function") try { renderKavyaKoshTab(); } catch (e) {}
    if (typeof renderAdminStudio === "function" && document.getElementById("admin-modal") && document.getElementById("admin-modal").classList.contains("open")) renderAdminStudio();
    cloudDeleteDoc("poems", id).then(function(okDel) {
      if (okDel === false) {
        if (typeof showToast === "function") showToast("⚠️ क्लाउड से हटाने में त्रुटि — कृपया एडमिन लॉगिन व इंटरनेट जाँचकर पुनः प्रयास करें");
        return;
      }
      if (typeof showToast === "function") showToast("🗑️ रचना स्थायी रूप से हटाई गई ✓");
      renderAll();
    }).catch(function() { if (typeof showToast === "function") showToast("⚠️ क्लाउड से हटाने में त्रुटि"); });
  });
}

function syncPoetToLinkedAdmin(poetObj) {
  if (!poetObj) return;
  var pName = (poetObj.name || "").trim();
  var pEmail = (poetObj.ownerEmail || "").toLowerCase().trim();
  var bioSummary = [
    poetObj.occupation ? ("भूमिका: " + poetObj.occupation) : "",
    poetObj.mainGenres ? ("मुख्य विधा: " + poetObj.mainGenres) : "",
    poetObj.special || poetObj.bio || ""
  ].filter(Boolean).join(" • ");

  state.admins.forEach(function(adm) {
    var admEmail = (adm.ownerEmail || "").toLowerCase().trim();
    var pNormS = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr(pName) : pName.toLowerCase();
    var aNormS = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr(adm.name || "") : String(adm.name || "").trim().toLowerCase();
    var emConflictS = !!(pEmail && admEmail && admEmail !== pEmail);
    var isMatch = !emConflictS && (
      (adm.linkedPoetId && adm.linkedPoetId === poetObj.id && (!pNormS || !aNormS || pNormS === aNormS || (pEmail && admEmail === pEmail))) ||
      (pEmail && admEmail && admEmail === pEmail) ||
      (pNormS && aNormS && pNormS === aNormS)
    );
    if (isMatch) {
      adm.name = pName || adm.name;
      adm.city = poetObj.city || adm.city || "";
      if (poetObj.photo) adm.photo = poetObj.photo;
      if (bioSummary && !adm.bio) adm.bio = bioSummary;
      if (pEmail) adm.ownerEmail = pEmail;
      ["quote", "mainGenres", "education", "publications", "awards", "birth", "birthPlace", "occupation", "special"].forEach(function(fk) {
        if (poetObj[fk]) adm[fk] = poetObj[fk];
      });
      adm.linkedPoetId = poetObj.id;
      cloudSaveDoc("admins", adm.id, adm);
    }
  });
}

function savePoetForm() {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var nEl = document.getElementById("f-poet-name");
  var name = nEl ? nEl.value.trim() : ""; if (!name) { showToast("कवि का नाम लिखें"); return; }
  var id = state.editingPoetId || ("poet_" + Date.now());
  var ex = state.poets.find(function(x) { return x.id === id; }) || {};
  var oldName = ex.name || "";
  var birthLoc = readLocationCascadeValue("adm-birth");
  var currLoc = readLocationCascadeValue("adm-curr");
  var photoCleared = !!state.tempPoetPhotoCleared;
  var finalPhoto = photoCleared ? "" : (state.tempPoetPhoto || ex.photo || "");
  var item = Object.assign({}, ex, {
    id: id, name: name, profileType: ((document.getElementById("f-poet-type") && document.getElementById("f-poet-type").value === "reader" && !(typeof window.kcGetPoemsForAuthor === "function" && window.kcGetPoemsForAuthor(ex, null).length > 0)) ? "reader" : "poet"), ownerEmail: (document.getElementById("f-poet-email") ? document.getElementById("f-poet-email").value.trim().toLowerCase() : (ex.ownerEmail || "")),
    mobile: (document.getElementById("f-poet-mobile") ? (document.getElementById("f-poet-mobile").value.trim() || ex.mobile || "") : (ex.mobile || "")),
    birth: (document.getElementById("f-poet-birth") || { value: "" }).value.trim(),
    death: (document.getElementById("f-poet-death") || { value: "" }).value.trim(),
    birthPlace: birthLoc.formatted || ex.birthPlace || "",
    birthPlaceObj: (birthLoc.obj && birthLoc.obj.city) ? birthLoc.obj : (ex.birthPlaceObj || null),
    city: currLoc.formatted || ex.city || "",
    cityObj: (currLoc.obj && currLoc.obj.city) ? currLoc.obj : (ex.cityObj || null),
    education: (document.getElementById("f-poet-edu") || { value: "" }).value.trim(),
    occupation: (document.getElementById("f-poet-occ") || { value: "" }).value.trim(),
    mainGenres: readMultiGenreSelectorValue("adm-poet"),
    publications: (document.getElementById("f-poet-pubs") || { value: "" }).value.trim(),
    awards: (document.getElementById("f-poet-awards") || { value: "" }).value.trim(),
    quote: (document.getElementById("f-poet-quote") || { value: "" }).value.trim(),
    special: (document.getElementById("f-poet-special") || { value: "" }).value.trim(),
    photo: finalPhoto,
    _photoExplicitlyCleared: photoCleared,
    bio: ex.bio || "",
    views: Number(ex.views || 0),
    joinedAt: Number(ex.joinedAt || ex.createdAt || Date.now()),
    createdAt: Number(ex.createdAt || Date.now()),
    hideViews: !!((document.getElementById("f-poet-hide-views") || { checked: false }).checked),
    updatedAt: Date.now()
  });
  if (!item.mobile) delete item.mobile;
  var existed = state.poets.some(function(x) { return x.id === id; });
  if (existed) {
    state.poets = state.poets.map(function(x) { return x.id === id ? item : x; });
    if (oldName && oldName !== name) {
      state.poems.forEach(function(pm) {
        if ((pm.poet || "").trim() === oldName.trim()) {
          pm.poet = name;
          cloudSaveDoc("poems", pm.id, pm);
        }
      });
    }
  } else {
    state.poets.push(item);
  }
  syncPoetToLinkedAdmin(item);
  if (typeof window.kcInvalidateRankingCache === "function") window.kcInvalidateRankingCache();
  cloudSaveDoc("poets", id, item).then(function() {
    state.editingPoetId = null;
    state.tempPoetPhoto = "";
    state.tempPoetPhotoCleared = false;
    var pdv = document.getElementById("poet-detail-view");
    if (pdv && pdv.style.display !== "none" && typeof renderPoetDetail === "function") {
      try { renderPoetDetail(name); } catch (e) {}
    }
    if (existed) {
      var ptNotifEms = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(item) : (item.ownerEmail ? [item.ownerEmail] : []);
      if (ptNotifEms.length) {
        pushNotification("✏️ आपकी कवि प्रोफ़ाइल अद्यतन हुई", "एडमिन मण्डल ने आपकी कवि प्रोफ़ाइल संपादित की है — देखने के लिए टैप करें।", "poet_profile", item.name, ptNotifEms);
      }
    }
    renderAll();
    renderAdminStudio();
    showToast("कवि परिचय व चित्र (व संबद्ध एडमिन प्रोफ़ाइल) सहेजे गए ✨");
  });
}
function editPoet(id) {
  state.adminTab = "poets";
  state.editingPoetId = id;
  state.tempPoetPhoto = "";
  state.tempPoetPhotoCleared = false;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
  // [v165 ADMIN 1-READ MOBILE HYDRATE]: Public catalog strips mobile; load this poet's confidential mobile for Admin Edit (1 read)!
  var exEditP = (state.poets || []).find(function(x) { return x && x.id === id; });
  if (exEditP && !exEditP.mobile && window.kcIsUserVerifiedAdmin && window.kcIsUserVerifiedAdmin() && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
    db.collection(ROOT_COL).doc("poets").collection("items").doc(id).get().then(function(snE) {
      var dE = snE && snE.exists ? snE.data() : null;
      if (dE && dE.mobile) {
        exEditP.mobile = dE.mobile;
        var mInp = document.getElementById("f-poet-mobile");
        if (mInp && state.editingPoetId === id && !mInp.value.trim()) mInp.value = dE.mobile;
      }
    }).catch(function() {});
  }
}

// ==================== v77 ADMIN PROFILE LINK & DUPLICATE MERGE ENGINE (ADMIN-ONLY) ====================
window.kcOpenAdminLinkUserToPoetModal = function(memberEmail, memberName) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) {
    showToast("🔒 यह सुविधा केवल सत्यापित एडमिन के लिए है");
    return;
  }
  var em = String(memberEmail || "").toLowerCase().trim();
  if (!em) { showToast("ईमेल उपलब्ध नहीं है"); return; }
  var old = document.getElementById("kc-adm-link-poet-modal");
  if (old) old.remove();

  var ov = document.createElement("div");
  ov.id = "kc-adm-link-poet-modal";
  ov.className = "modal-overlay open";
  ov.style.zIndex = "999996";
  ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
  ov.innerHTML =
    "<div class=\"modal-sheet\" style=\"max-width:560px;\">" +
      "<div class=\"modal-head\">" +
        "<h3 class=\"modal-title\">🔗 पुरानी मुख्य प्रोफ़ाइल से जोड़ें</h3>" +
        "<button type=\"button\" class=\"close-btn\" onclick=\"document.getElementById('kc-adm-link-poet-modal').remove()\">✕</button>" +
      "</div>" +
      "<div class=\"modal-body\" style=\"text-align:left;\">" +
        "<div style=\"padding:9px 11px; border-radius:12px; background:var(--gold-soft); border:1px solid var(--gold); font-size:12.5px; margin-bottom:10px;\">" +
          "<strong>सदस्य:</strong> " + esc(memberName || em) + "<br/><strong>लॉगिन ईमेल:</strong> " + esc(em) +
        "</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input id=\"kc-adm-link-search\" type=\"search\" placeholder=\"मुख्य कवि का नाम या शहर खोजें (हिंदी या English)…\" autocomplete=\"off\" /></div>" +
        "<div id=\"kc-adm-link-list\" style=\"max-height:52vh; overflow-y:auto;\"></div>" +
      "</div>" +
    "</div>";
  document.body.appendChild(ov);

  var inp = document.getElementById("kc-adm-link-search");
  var listBox = document.getElementById("kc-adm-link-list");
  var renderMatches = function() {
    var q = String((inp && inp.value) || "").trim();
    var pts = (state.poets || []).filter(function(pt) {
      if (!pt || !pt.id) return false;
      if (!q) return true;
      var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.ownerEmail || "") + " " + (pt.email || "");
      return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
    }).slice(0, 60);
    if (!pts.length) { listBox.innerHTML = "<div class=\"empty-box\">कोई मिलान कवि प्रोफ़ाइल नहीं मिली।</div>"; return; }
    listBox.innerHTML = pts.map(function(pt) {
      var curEm = pt.ownerEmail || pt.email || "";
      return "<div class=\"admin-list-item\" style=\"margin-bottom:7px;\">" +
        "<div class=\"admin-item-info\">" +
          "<div class=\"admin-item-title\">✒️ " + esc(pt.name) + "</div>" +
          "<div class=\"admin-item-sub\">" + (pt.city ? ("📍 " + esc(pt.city) + " • ") : "") + (curEm ? ("📧 " + esc(curEm)) : "🔓 अभी कोई ईमेल लिंक नहीं") + "</div>" +
        "</div>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#7B1620,#B45309); color:#FFF9EC; border-color:var(--gold); font-weight:800;\" onclick=\"kcAdminLinkEmailToMainPoet(dec('" + arg(em) + "'), dec('" + arg(pt.id) + "'))\">🔗 जोड़ें</button>" +
      "</div>";
    }).join("");
  };
  if (inp) { inp.addEventListener("input", renderMatches); renderMatches(); setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60); }
};

window.kcAdminLinkEmailToMainPoet = function(memberEmail, targetPoetId) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) return;
  var em = String(memberEmail || "").toLowerCase().trim();
  var pt = (state.poets || []).find(function(x) { return x && x.id === targetPoetId; });
  if (!em || !pt) { showToast("प्रोफ़ाइल या ईमेल नहीं मिला"); return; }

  window.kcConfirmAction(
    "🔗 प्रोफ़ाइल लिंक पुष्टि",
    "क्या आप ईमेल “" + em + "” को मुख्य कवि प्रोफ़ाइल “" + pt.name + "” से स्थायी रूप से जोड़ना चाहते हैं?",
    "🔗 हाँ, लिंक करें",
    function() {
      var linked = Array.isArray(pt.linkedEmails) ? pt.linkedEmails.map(function(x) { return String(x || "").toLowerCase().trim(); }).filter(Boolean) : [];
      if (!pt.ownerEmail) {
        pt.ownerEmail = em;
      } else if (String(pt.ownerEmail).toLowerCase().trim() !== em && linked.indexOf(em) === -1) {
        linked.push(em);
      }
      pt.linkedEmails = linked;
      pt.updatedAt = Date.now();

      // [v167 AUTO-DEDUPE ON LINK]: If this email had hastily created a second poet profile, merge ALL its details & poems into `pt` and remove the duplicate!
      var saves = [];
      var dupPoets = (state.poets || []).filter(function(other) {
        if (!other || !other.id || other.id === pt.id) return false;
        var oEm = String(other.ownerEmail || other.email || "").toLowerCase().trim();
        var oLinks = Array.isArray(other.linkedEmails) ? other.linkedEmails.map(function(x) { return String(x || "").toLowerCase().trim(); }) : [];
        return (oEm === em || oLinks.indexOf(em) !== -1);
      });
      dupPoets.forEach(function(dup) {
        if (typeof window.kcMergePoetProfileData === "function") {
          var mergedP = window.kcMergePoetProfileData(pt, dup);
          Object.assign(pt, mergedP);
        }
        var dNmLow = String(dup.name || "").trim().toLowerCase();
        (state.poems || []).forEach(function(pm) {
          if (!pm || !pm.id) return;
          var pmEm = String(pm.ownerEmail || pm.email || "").toLowerCase().trim();
          var pmNm = String(pm.poet || "").trim().toLowerCase();
          if (pmEm === em || (dNmLow && pmNm === dNmLow && pmNm !== String(pt.name || "").trim().toLowerCase())) {
            pm.poet = pt.name;
            if (pt.ownerEmail) pm.ownerEmail = pt.ownerEmail;
            pm.updatedAt = Date.now();
            saves.push(cloudSaveDoc("poems", pm.id, pm));
          }
        });
        state.poets = (state.poets || []).filter(function(x) { return x && x.id !== dup.id; });
        saves.push(cloudDeleteDoc("poets", dup.id));
      });

      saves.unshift(cloudSaveDoc("poets", pt.id, pt));
      var su = (state.socialUsers || []).find(function(u) { return u && String(u.email || "").toLowerCase().trim() === em; });
      if (su && su.id) {
        su.name = pt.name || su.name;
        if (pt.photo) su.photo = pt.photo;
        if (pt.city) su.city = pt.city;
        su.linkedPoetId = pt.id;
        su.updatedAt = Date.now();
        saves.push(cloudSaveDoc("social_users", su.id, su));
      }
      if (typeof syncPoetToLinkedAdmin === "function") syncPoetToLinkedAdmin(pt);
      Promise.all(saves).then(function() {
        if (typeof window.reconcileAllPoetAdminLinks === "function") window.reconcileAllPoetAdminLinks(true);
        var m = document.getElementById("kc-adm-link-poet-modal");
        if (m) m.remove();
        var lnkNotifEms = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(pt) : [em];
        if (lnkNotifEms.indexOf(em) === -1) lnkNotifEms.push(em);
        pushNotification("🔗 आपकी कवि प्रोफ़ाइल लिंक हुई", "एडमिन मण्डल ने आपका ईमेल मुख्य प्रोफ़ाइल “" + pt.name + "” से जोड़ दिया है।", "poet_profile", pt.name, lnkNotifEms);
        renderAll();
        renderAdminStudio();
        showToast("✅ ईमेल (" + em + ") को “" + pt.name + "” से लिंक व सभी विवरण एकीकृत कर दिए गए ✓");
      });
    }
  );
};

window.kcOpenAdminMergePoetModal = function(sourcePoetId) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) {
    showToast("🔒 यह सुविधा केवल सत्यापित एडमिन के लिए है");
    return;
  }
  var src = (state.poets || []).find(function(x) { return x && x.id === sourcePoetId; });
  if (!src) { showToast("स्रोत प्रोफ़ाइल नहीं मिली"); return; }
  var old = document.getElementById("kc-adm-merge-poet-modal");
  if (old) old.remove();

  var srcEm = String(src.ownerEmail || src.email || "").toLowerCase().trim();
  var ov = document.createElement("div");
  ov.id = "kc-adm-merge-poet-modal";
  ov.className = "modal-overlay open";
  ov.style.zIndex = "999996";
  ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
  ov.innerHTML =
    "<div class=\"modal-sheet\" style=\"max-width:560px;\">" +
      "<div class=\"modal-head\">" +
        "<h3 class=\"modal-title\">🔗 डुप्लिकेट प्रोफ़ाइल को मुख्य प्रोफ़ाइल में मर्ज करें</h3>" +
        "<button type=\"button\" class=\"close-btn\" onclick=\"document.getElementById('kc-adm-merge-poet-modal').remove()\">✕</button>" +
      "</div>" +
      "<div class=\"modal-body\" style=\"text-align:left;\">" +
        "<div style=\"padding:9px 11px; border-radius:12px; background:rgba(185,28,28,0.09); border:1px solid #FCA5A5; font-size:12.5px; margin-bottom:10px;\">" +
          "<strong>मर्ज होने वाली (डुप्लिकेट) प्रोफ़ाइल:</strong> " + esc(src.name) +
          (srcEm ? ("<br/><strong>लॉगिन ईमेल:</strong> " + esc(srcEm)) : "") +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-top:4px;\">नीचे वह <strong>मुख्य पुरानी प्रोफ़ाइल</strong> चुनें जिसमें इसका ईमेल और सारी रचनाएँ जोड़कर इसे मिलाना है:</div>" +
        "</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:9px;\"><span class=\"search-icon\">🔍</span><input id=\"kc-adm-merge-search\" type=\"search\" placeholder=\"मुख्य कवि का नाम या शहर खोजें (हिंदी या English)…\" autocomplete=\"off\" /></div>" +
        "<div id=\"kc-adm-merge-list\" style=\"max-height:50vh; overflow-y:auto;\"></div>" +
      "</div>" +
    "</div>";
  document.body.appendChild(ov);

  var inp = document.getElementById("kc-adm-merge-search");
  var listBox = document.getElementById("kc-adm-merge-list");
  var renderMatches = function() {
    var q = String((inp && inp.value) || "").trim();
    var pts = (state.poets || []).filter(function(pt) {
      if (!pt || !pt.id || pt.id === src.id) return false;
      if (!q) return true;
      var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.ownerEmail || "") + " " + (pt.email || "");
      return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
    }).slice(0, 60);
    if (!pts.length) { listBox.innerHTML = "<div class=\"empty-box\">कोई अन्य कवि प्रोफ़ाइल नहीं मिली।</div>"; return; }
    listBox.innerHTML = pts.map(function(pt) {
      var curEm = pt.ownerEmail || pt.email || "";
      return "<div class=\"admin-list-item\" style=\"margin-bottom:7px;\">" +
        "<div class=\"admin-item-info\">" +
          "<div class=\"admin-item-title\">✒️ " + esc(pt.name) + "</div>" +
          "<div class=\"admin-item-sub\">" + (pt.city ? ("📍 " + esc(pt.city) + " • ") : "") + (curEm ? ("📧 " + esc(curEm)) : "🔓 बिना ईमेल वाली पुरानी प्रोफ़ाइल") + "</div>" +
        "</div>" +
        "<button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#7B1620,#B45309); color:#FFF9EC; border-color:var(--gold); font-weight:800;\" onclick=\"kcAdminExecuteMergePoet(dec('" + arg(src.id) + "'), dec('" + arg(pt.id) + "'))\">🔗 इसमें मर्ज करें</button>" +
      "</div>";
    }).join("");
  };
  if (inp) { inp.addEventListener("input", renderMatches); renderMatches(); setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60); }
};

window.kcAdminExecuteMergePoet = function(sourcePoetId, targetPoetId) {
  if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) return;
  if (!sourcePoetId || !targetPoetId || sourcePoetId === targetPoetId) return;
  var src = (state.poets || []).find(function(x) { return x && x.id === sourcePoetId; });
  var tgt = (state.poets || []).find(function(x) { return x && x.id === targetPoetId; });
  if (!src || !tgt) { showToast("प्रोफ़ाइल नहीं मिली"); return; }

  window.kcConfirmAction(
    "🔗 प्रोफ़ाइल मर्ज की अंतिम पुष्टि",
    "क्या आप “" + src.name + "” का ईमेल, डेटा और सारी रचनाएँ मुख्य प्रोफ़ाइल “" + tgt.name + "” में जोड़कर डुप्लिकेट प्रोफ़ाइल “" + src.name + "” को हटाना चाहते हैं?",
    "🔗 हाँ, मर्ज करें",
    function() {
      var allEmails = [];
      var pushEm = function(e) { var c = String(e || "").toLowerCase().trim(); if (c && allEmails.indexOf(c) === -1) allEmails.push(c); };
      pushEm(tgt.ownerEmail); pushEm(tgt.email);
      if (Array.isArray(tgt.linkedEmails)) tgt.linkedEmails.forEach(pushEm);
      pushEm(src.ownerEmail); pushEm(src.email);
      if (Array.isArray(src.linkedEmails)) src.linkedEmails.forEach(pushEm);

      if (allEmails.length) {
        tgt.ownerEmail = tgt.ownerEmail ? String(tgt.ownerEmail).toLowerCase().trim() : allEmails[0];
        tgt.linkedEmails = allEmails.filter(function(x) { return x !== tgt.ownerEmail; });
      }
      // [v167 COMPLETE 18-FIELD MERGE]: Preserve main profile fields & fill EVERY missing detail from duplicate (never drop quote/genres/books/awards!)
      ["mobile", "photo", "city", "birth", "death", "birthPlace", "education", "occupation", "mainGenres", "publications", "awards", "quote", "special", "bio", "socialLink"].forEach(function(fk) {
        if ((!tgt[fk] || !String(tgt[fk]).trim()) && src[fk] && String(src[fk]).trim()) tgt[fk] = src[fk];
      });
      if (!tgt.birthPlaceObj && src.birthPlaceObj) tgt.birthPlaceObj = src.birthPlaceObj;
      if (!tgt.cityObj && src.cityObj) tgt.cityObj = src.cityObj;
      tgt.views = Number(tgt.views || 0) + Number(src.views || 0);
      tgt.updatedAt = Date.now();

      var jobs = [cloudSaveDoc("poets", tgt.id, tgt)];
      var srcNmLow = String(src.name || "").trim().toLowerCase();
      var srcEmLow = String(src.ownerEmail || src.email || "").toLowerCase().trim();

      // Re-assign all poems under duplicate name/email to target main profile!
      (state.poems || []).forEach(function(pm) {
        if (!pm || !pm.id) return;
        var pmPoetLow = String(pm.poet || "").trim().toLowerCase();
        var pmEmLow = String(pm.ownerEmail || pm.email || "").toLowerCase().trim();
        if ((srcNmLow && pmPoetLow === srcNmLow) || (srcEmLow && pmEmLow === srcEmLow)) {
          pm.poet = tgt.name;
          if (tgt.ownerEmail) pm.ownerEmail = tgt.ownerEmail;
          pm.updatedAt = Date.now();
          jobs.push(cloudSaveDoc("poems", pm.id, pm));
        }
      });

      // Also re-assign any pending poems under duplicate name/email to target main profile!
      (state.pendingPoems || []).forEach(function(ppm) {
        if (!ppm || !ppm.id) return;
        var ppmPoetLow = String(ppm.poet || "").trim().toLowerCase();
        var ppmEmLow = String(ppm.ownerEmail || ppm.email || "").toLowerCase().trim();
        if ((srcNmLow && ppmPoetLow === srcNmLow) || (srcEmLow && ppmEmLow === srcEmLow)) {
          ppm.poet = tgt.name;
          if (tgt.ownerEmail) ppm.ownerEmail = tgt.ownerEmail;
          ppm.updatedAt = Date.now();
          jobs.push(cloudSaveDoc("pending_poems", ppm.id, ppm));
        }
      });

      // Sync social_users for every linked email to show main profile name & photo
      allEmails.forEach(function(emItem) {
        var su = (state.socialUsers || []).find(function(u) { return u && String(u.email || "").toLowerCase().trim() === emItem; });
        if (su && su.id) {
          su.name = tgt.name || su.name;
          if (tgt.photo) su.photo = tgt.photo;
          if (tgt.city) su.city = tgt.city;
          su.linkedPoetId = tgt.id;
          su.updatedAt = Date.now();
          jobs.push(cloudSaveDoc("social_users", su.id, su));
        }
      });

      // Migrate any followers of the duplicate poet onto the main target poet using REAL follows schema!
      var tgtTKey = (tgt.ownerEmail && String(tgt.ownerEmail).trim())
        ? ("em:" + String(tgt.ownerEmail).toLowerCase().trim())
        : ("id:" + tgt.id);
      (state.follows || []).forEach(function(fl) {
        if (!fl || !fl.id) return;
        var flTid = String(fl.targetPoetId || "").trim();
        var flTnm = String(fl.targetPoetName || fl.poetName || "").trim().toLowerCase();
        var flTem = String(fl.targetEmail || "").trim().toLowerCase();
        if ((flTid && flTid === src.id) || (srcNmLow && flTnm === srcNmLow) || (srcEmLow && flTem === srcEmLow)) {
          fl.targetPoetId = tgt.id;
          fl.targetPoetName = tgt.name;
          if (tgt.ownerEmail) fl.targetEmail = String(tgt.ownerEmail).toLowerCase().trim();
          fl.targetKey = tgtTKey;
          jobs.push(cloudSaveDoc("follows", fl.id, fl));
        }
      });

      // Preserve Chaupal Sahitya featured badge if duplicate poet was featured
      if (Array.isArray(state.chaupalSahityaPoets)) {
        var normCS = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(x) { return String(x || "").trim().toLowerCase(); };
        var srcWasCS = state.chaupalSahityaPoets.some(function(x) { return normCS(x) === normCS(src.name); });
        if (srcWasCS) {
          state.chaupalSahityaPoets = state.chaupalSahityaPoets.filter(function(x) { return normCS(x) !== normCS(src.name); });
          if (!state.chaupalSahityaPoets.some(function(x) { return normCS(x) === normCS(tgt.name); })) state.chaupalSahityaPoets.push(tgt.name);
          if (state.settings) { state.settings.chaupalSahityaPoets = state.chaupalSahityaPoets.slice(); jobs.push(cloudSaveDoc("settings", "settings", state.settings)); }
        }
      }
      if (typeof syncPoetToLinkedAdmin === "function") syncPoetToLinkedAdmin(tgt);
      state.poets = (state.poets || []).filter(function(x) { return x && x.id !== src.id; });
      if (state.editingPoetId === src.id) state.editingPoetId = null;
      jobs.push(cloudDeleteDoc("poets", src.id));

      Promise.all(jobs).then(function() {
        var m = document.getElementById("kc-adm-merge-poet-modal");
        if (m) m.remove();
        if (allEmails.length) {
          pushNotification("🔗 आपकी प्रोफ़ाइल व रचनाएँ एकीकृत हुईं", "एडमिन मण्डल ने आपकी सभी रचनाएँ व विवरण मुख्य प्रोफ़ाइल “" + tgt.name + "” में सुरक्षित एकीकृत कर दिए हैं।", "poet_profile", tgt.name, allEmails);
        }
        renderAll();
        renderAdminStudio();
        showToast("✅ “" + src.name + "” को मुख्य प्रोफ़ाइल “" + tgt.name + "” में सफलतापूर्वक मर्ज कर दिया गया ✨");
      });
    }
  );
};

function deletePoet(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  window.kcConfirmAction("🗑️ कवि प्रोफ़ाइल हटाएँ", "क्या आप इस कवि प्रोफ़ाइल को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    state.poets = (state.poets || []).filter(function(x) { return x && x.id !== id; });
    cloudDeleteDoc("poets", id).then(function() { renderAll(); renderAdminStudio(); if (typeof showToast === "function") showToast("🗑️ कवि प्रोफ़ाइल हटाई गई ✓"); });
  });
}

function saveAdminMemberForm() {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var nEl = document.getElementById("f-adm-name"); var dEl = document.getElementById("f-adm-desig");
  var name = nEl ? nEl.value.trim() : ""; var designation = dEl ? dEl.value.trim() : "";
  if (!name || !designation) { showToast("नाम और पद लिखें"); return; }
  var id = state.editingAdminId || ("admin_" + Date.now());
  var ex = state.admins.find(function(x) { return x.id === id; }) || {};
  var linkedPt = getLinkedPoetForAdmin(Object.assign({}, ex, { name: name }));
  var emailVal = ((document.getElementById("f-adm-email") || { value: "" }).value || ex.ownerEmail || (linkedPt && linkedPt.ownerEmail) || "").trim().toLowerCase();
  var item = Object.assign({}, ex, {
    id: id,
    name: name,
    designation: designation,
    ownerEmail: emailVal,
    linkedPoetId: (linkedPt && linkedPt.id) || ex.linkedPoetId || "",
    city: (document.getElementById("f-adm-city") || { value: "" }).value.trim() || (linkedPt && linkedPt.city) || "",
    role: (document.getElementById("f-adm-role") || { value: "" }).value.trim(),
    photo: state.tempAdminPhotoCleared ? "" : (state.tempAdminPhoto || ex.photo || (linkedPt && linkedPt.photo) || ""),
    _photoExplicitlyCleared: !!state.tempAdminPhotoCleared,
    bio: ex.bio || (linkedPt && (linkedPt.special || linkedPt.bio)) || "",
    order: ex.order || (state.admins.length + 1),
    updatedAt: Date.now()
  });
  syncAdminToLinkedPoet(item, true);
  var existed = state.admins.some(function(x) { return x.id === id; });
  if (existed) state.admins = state.admins.map(function(x) { return x.id === id ? item : x; }); else state.admins.push(item);
  if (typeof window.kcInvalidateRankingCache === "function") window.kcInvalidateRankingCache();
  cloudSaveDoc("admins", id, item).then(function() {
    if (existed) {
      var admNotifEms = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(item) : (item.ownerEmail ? [item.ownerEmail] : []);
      if (admNotifEms.length) pushNotification("👑 आपकी एडमिन प्रोफ़ाइल अद्यतन हुई", "एडमिन मण्डल द्वारा आपकी प्रोफ़ाइल (" + item.name + ") अद्यतन की गई है।", "poet_profile", item.name, admNotifEms);
    }
    state.editingAdminId = null; state.tempAdminPhoto = ""; state.tempAdminPhotoCleared = false; renderAll(); renderAdminStudio(); showToast("एडमिन व कवि प्रोफ़ाइल दोनों सिंक होकर सहेजी गईं 👑");
  });
}
function editAdminMember(id) {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह अधिकार केवल एडमिन मण्डल को है"); return; }
  state.adminTab = "admins";
  state.editingAdminId = id;
  state.tempAdminPhoto = "";
  state.tempAdminPhotoCleared = false;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deleteAdminMember(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  window.kcConfirmAction("🗑️ एडमिन सदस्य हटाएँ", "क्या आप इस सदस्य को एडमिन मण्डल से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    state.admins = (state.admins || []).filter(function(x) { return x && x.id !== id; });
    cloudDeleteDoc("admins", id).then(function() { renderAll(); renderAdminStudio(); if (typeof showToast === "function") showToast("🗑️ एडमिन सदस्य हटाया गया ✓"); });
  });
}

function saveEventForm() {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var title = (document.getElementById("f-evt-title") || { value: "" }).value.trim(); if (!title) { showToast("कार्यक्रम का नाम लिखें"); return; }
  var id = state.editingEventId || ("evt_" + Date.now());
  var ex = state.events.find(function(x) { return x.id === id; });
  var item = Object.assign({}, ex || {}, {
    id: id,
    title: title,
    date: (document.getElementById("f-evt-date") || { value: "" }).value.trim(),
    time: (document.getElementById("f-evt-time") || { value: "" }).value.trim(),
    status: (ex && ex.status) || "आगामी",
    description: (document.getElementById("f-evt-desc") || { value: "" }).value.trim(),
    createdAt: ex ? ex.createdAt : Date.now(),
    updatedAt: Date.now()
  });
  if (ex) state.events = state.events.map(function(x) { return x.id === id ? item : x; }); else state.events.unshift(item);
  state.editingEventId = null;
  cloudSaveDoc("events", id, item).then(function() {
    if (!ex) pushNotification("📅 नया कार्यक्रम: “" + title + "”", [item.date, item.time].filter(Boolean).join(" • ") || "विवरण देखने हेतु टैप करें", "event", id, "");
    renderAll(); renderAdminStudio(); showToast(ex ? "कार्यक्रम अपडेट हो गया 📅" : "कार्यक्रम सहेजा गया 📅");
  });
}
function editEvent(id) {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह अधिकार केवल एडमिन मण्डल को है"); return; }
  state.adminTab = "events";
  state.editingEventId = id;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deleteEvent(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  window.kcConfirmAction("🗑️ कार्यक्रम हटाएँ", "क्या आप इस कार्यक्रम को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
  state.events = state.events.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("events", id).then(function() { renderAll(); renderAdminStudio(); showToast("कार्यक्रम हटाया गया"); });
  });
}

function kcCaptureThumbFromVideoFile(fileBlob) {
  return new Promise(function(resolve) {
    try {
      var u = URL.createObjectURL(fileBlob);
      var v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.preload = "metadata"; v.src = u;
      var done = false;
      var finish = function(out) {
        if (done) return; done = true;
        try { URL.revokeObjectURL(u); } catch (e) {}
        resolve(out);
      };
      setTimeout(function() { finish({ thumb: "", orientation: "horizontal", duration: "" }); }, 4500);
      v.onloadeddata = function() {
        try { v.currentTime = Math.min(1.0, (v.duration && isFinite(v.duration)) ? v.duration * 0.15 : 0); } catch (e) {}
      };
      v.onseeked = function() {
        try {
          var vw = v.videoWidth || 640, vh = v.videoHeight || 360;
          var c = document.createElement("canvas");
          var scale = Math.min(1, 480 / Math.max(vw, vh));
          c.width = Math.max(160, Math.round(vw * scale));
          c.height = Math.max(160, Math.round(vh * scale));
          c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
          var dur = (v.duration && isFinite(v.duration)) ? (Math.floor(v.duration / 60) + ":" + String(Math.floor(v.duration % 60)).padStart(2, "0")) : "";
          finish({ thumb: c.toDataURL("image/jpeg", 0.78), orientation: vh > vw ? "vertical" : "horizontal", duration: dur });
        } catch (e) { finish({ thumb: "", orientation: "horizontal", duration: "" }); }
      };
      v.onerror = function() { finish({ thumb: "", orientation: "horizontal", duration: "" }); };
    } catch (e) { resolve({ thumb: "", orientation: "horizontal", duration: "" }); }
  });
}

function kcHandleAdminVideoFilePick(inp) {
  var f = inp && inp.files && inp.files[0];
  state.tempAdminVideoFile = f || null;
  var stEl = document.getElementById("f-vid-file-status");
  if (stEl) stEl.textContent = f ? ("✅ फ़ाइल चयनित: " + f.name + " (" + (f.size / 1048576).toFixed(1) + " MB)") : "";
}

function saveVideoForm() {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var title = (document.getElementById("f-vid-title") || { value: "" }).value.trim();
  var url = (document.getElementById("f-vid-url") || { value: "" }).value.trim();
  var desc = (document.getElementById("f-vid-desc") || { value: "" }).value.trim();
  var poet = (document.getElementById("f-vid-poet") || { value: "" }).value.trim();
  var cat = ((document.getElementById("f-vid-cat") || { value: "वीडियो" }).value || "वीडियो").trim();
  var isLive = !!((document.getElementById("f-vid-islive") || { checked: false }).checked);
  var pickedFile = state.tempAdminVideoFile || null;
  var id = state.editingVideoId || ("vid_" + Date.now());
  var ex = state.videos.find(function(x) { return x.id === id; });

  if (!title) { showToast("कृपया वीडियो का शीर्षक लिखें"); return; }
  if (!url && !pickedFile && !(ex && (ex.hasLocalBlob || ex.cloudMode === "firestore_chunks" || ex.cloudMode === "storage"))) {
    showToast("कृपया YouTube / Facebook लिंक भरें या फ़ोन से वीडियो फ़ाइल चुनें");
    return;
  }

  var finalizeSave = function(extraMeta) {
    var me = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
    var isFb = window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(url);
    var ytId = (typeof extractYouTubeId === "function") ? extractYouTubeId(url) : "";
    var autoCat = cat;
    if (!ex && cat === "वीडियो") {
      if (isFb) autoCat = "📘 फेसबुक वीडियो";
      else if (ytId) autoCat = "📺 यूट्यूब वीडियो";
      else if (pickedFile) autoCat = "🎬 अपलोडेड वीडियो";
    }
    var item = Object.assign({}, ex || {}, {
      id: id,
      title: title,
      url: url || (ex && ex.url) || "",
      desc: desc,
      description: desc,
      lowerThirdPoet: poet || (ex && ex.lowerThirdPoet) || "",
      category: autoCat,
      isLive: isLive,
      date: (ex && ex.date) || new Date().toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" }),
      ownerEmail: (ex && ex.ownerEmail) || me,
      views: Number((ex && ex.views) || 0),
      likes: Number((ex && ex.likes) || 0),
      createdAt: ex ? ex.createdAt : Date.now(),
      updatedAt: Date.now()
    }, extraMeta || {});
    if (ytId && !item.thumb) item.thumb = "https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg";

    if (ex) state.videos = state.videos.map(function(x) { return x.id === id ? item : x; });
    else state.videos.unshift(item);

    state.editingVideoId = null;
    state.tempAdminVideoFile = null;
    try { renderAll(); } catch (eRv) {}
    try { if (typeof renderVideosPane === "function") renderVideosPane(); } catch (eVp) {}
    try { renderAdminStudio(); } catch (eRa) {}
    showToast(ex ? "⏳ वीडियो अपडेट हो रहा है…" : "⏳ वीडियो जोड़ा जा रहा है…");
    cloudSaveDoc("videos", id, item).then(function(okV) {
      if (okV && (!ex || (isLive && !(ex && ex.isLive)))) {
        pushNotification(isLive ? ("🔴 लाइव शुरू: " + title) : ("🎬 नया वीडियो: “" + title + "”"), (item.lowerThirdPoet || "काव्य चौपाल") + " • " + autoCat, isLive ? "live_broadcast" : "video", id, "");
      }
      try { renderAll(); } catch (eRv2) {}
      try { if (typeof renderVideosPane === "function") renderVideosPane(); } catch (eVp2) {}
      showToast(okV ? (ex ? "✅ वीडियो क्लाउड पर अपडेट हो गया ✨" : "✅ वीडियो प्रकाशित हो गया 🎬") : "💾 वीडियो सहेजा गया — क्लाउड सिंक कतार में ✓");
    });

    if (pickedFile && typeof window.saveVideoBlobToDB === "function") {
      window.saveVideoBlobToDB(id, pickedFile).then(function() {
        if (typeof window.uploadVideoToCloudMultiLayer === "function") {
          showToast("☁️ वीडियो क्लाउड पर अपलोड हो रहा है…");
          return window.uploadVideoToCloudMultiLayer(id, pickedFile).then(function(res) {
            if (res && res.mode === "storage" && res.url) {
              item.url = res.url; item.cloudMode = "storage";
            } else if (res && (res.mode === "firestore_chunks" || res.mode === "chunks")) {
              item.cloudMode = "firestore_chunks"; item.chunkCount = res.totalChunks || res.chunkCount || 0;
            }
            cloudSaveDoc("videos", id, item);
            if (typeof renderVideosPane === "function") renderVideosPane();
            showToast("☁️ वीडियो क्लाउड सिंक पूर्ण — अब हर फ़ोन पर चलेगा ✨");
          });
        }
      });
    }
  };

  if (pickedFile) {
    showToast("⏳ वीडियो तैयार हो रहा है…");
    kcCaptureThumbFromVideoFile(pickedFile).then(function(meta) {
      finalizeSave({
        thumb: (meta && meta.thumb) || (ex && ex.thumb) || "",
        orientation: (meta && meta.orientation) || "horizontal",
        duration: (meta && meta.duration) || "",
        hasLocalBlob: true,
        cloudMode: "syncing",
        mimeType: pickedFile.type || "video/mp4"
      });
    });
  } else if (window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(url)) {
    showToast("📘 Facebook वीडियो लिंक जाँचा जा रहा है…");
    window.kcResolveFacebookMetaViaWorker(url).then(function(fbMeta) {
      var extra = { orientation: window.kcIsFacebookReelUrl(url) ? "vertical" : "horizontal" };
      if (fbMeta && fbMeta.ok) {
        if (fbMeta.resolvedUrl) extra.fbResolvedUrl = fbMeta.resolvedUrl;
        if (fbMeta.thumb && !(ex && ex.thumb)) extra.thumb = fbMeta.thumb;
        if (fbMeta.isReel) extra.orientation = "vertical";
      }
      finalizeSave(extra);
    });
  } else {
    finalizeSave(null);
  }
}

function editVideo(id) {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह अधिकार केवल एडमिन मण्डल को है"); return; }
  state.adminTab = "videos";
  state.editingVideoId = id;
  state.tempAdminVideoFile = null;
  var am = document.getElementById("admin-modal");
  if (am && !am.classList.contains("open")) {
    state.adminUnlocked = true;
    am.classList.add("open");
  }
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}

function deleteVideo(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  var _v = (state.videos || []).find(function(x) { return x && x.id === id; });
  var _vt = _v && _v.title ? ("“" + _v.title + "”") : "इस वीडियो";
  window.kcConfirmAction("🗑️ वीडियो हटाएँ", "क्या आप " + _vt + " को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
  state.videos = state.videos.filter(function(x) { return x.id !== id; });
  if (typeof window.deleteVideoBlobFromDB === "function") { try { window.deleteVideoBlobFromDB(id); } catch (e) {} }
  if (window.db && typeof ROOT_COL !== "undefined") {
    try {
      db.collection(ROOT_COL).doc("video_chunks").collection(id).get().then(function(snap) {
        if (snap && !snap.empty) snap.forEach(function(d) { d.ref.delete().catch(function() {}); });
      }).catch(function() {});
    } catch (e) {}
  }
  cloudDeleteDoc("videos", id).then(function() {
    renderAll();
    if (typeof renderVideosPane === "function") renderVideosPane();
    if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
    var am = document.getElementById("admin-modal");
    if (am && am.classList.contains("open")) renderAdminStudio();
    showToast("🗑️ वीडियो हटाया गया");
  });
  });
}

function saveCompetitionForm() {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  state.competition = Object.assign({}, state.competition, {
    title: (document.getElementById("f-cmp-title") || { value: state.competition.title }).value.trim() || state.competition.title,
    prize1: (document.getElementById("f-cmp-p1") || { value: "" }).value.trim(),
    prize2: (document.getElementById("f-cmp-p2") || { value: "" }).value.trim(),
    prize3: (document.getElementById("f-cmp-p3") || { value: "" }).value.trim()
  });
  cloudSaveDoc("competition", "competition", state.competition).then(function() { renderAll(); showToast("प्रतियोगिता अपडेट हुई 🏆"); });
}

function dataUrlToBlob(dataUrl) {
  try {
    var sD = String(dataUrl || "");
    var bPos = sD.indexOf(";base64,");
    var hdr = bPos !== -1 ? sD.slice(0, bPos + 7) : sD.split(",")[0];
    var payloadB64 = bPos !== -1 ? sD.slice(bPos + 8) : (sD.indexOf(",") !== -1 ? sD.slice(sD.lastIndexOf(",") + 1) : "");
    var mimeMatch = (hdr || "").match(/:(.*?);/);
    var mime = (mimeMatch && mimeMatch[1]) || "application/pdf";
    var raw = atob(payloadB64);
    var arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return new Blob([arr], { type: mime });
  } catch (e) {
    return null;
  }
}

function uploadPdfToCloudStorage(id, pdfPayload, fileName) {
  if (!storage || !pdfPayload) return Promise.resolve("");
  var blobToUpload = null;
  if (pdfPayload instanceof Blob) {
    blobToUpload = pdfPayload;
  } else if (typeof pdfPayload === "string" && pdfPayload.indexOf("data:") === 0) {
    blobToUpload = dataUrlToBlob(pdfPayload);
  }
  if (!blobToUpload) return Promise.resolve("");
  try {
    var safeName = (fileName || (id + ".pdf")).replace(/[^a-zA-Z0-9_.-]/g, "_");
    if (!storage && typeof window.kcEnsureFirebaseStorage === "function") storage = window.kcEnsureFirebaseStorage(); var ref = storage.ref().child("kavya_chaupal_pdfs/" + id + "_" + safeName);
    return ref.put(blobToUpload, { contentType: "application/pdf" }).then(function(snap) {
      return snap.ref.getDownloadURL();
    }).catch(function(err) {
      console.warn("PDF Storage upload fallback:", err);
      return "";
    });
  } catch (e) {
    return Promise.resolve("");
  }
}

/* [v218 FINAL SEAL]: Retired legacy saveEbookForm() — single canonical owner: 03-push-pdf-master.js */
function editEbook(id) {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह अधिकार केवल एडमिन मण्डल को है"); return; }
  state.adminTab = "ebooks";
  state.editingEbookId = id;
  renderAdminStudio();
  var ab = document.getElementById("admin-body"); if (ab) ab.scrollTop = 0;
}
function deleteEbook(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  window.kcConfirmAction("🗑️ ई-पुस्तक हटाएँ", "क्या आप इस पुस्तक को लाइब्रेरी से स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
  state.ebooks = state.ebooks.filter(function(x) { return x.id !== id; });
  // [v187 PDF CHUNK + IDB CLEANUP]: Delete real subcollection ebooks/items/{id}/pdf_chunks + legacy pdf_chunks/{id} + local IndexedDB copy!
  if (window.db && typeof ROOT_COL !== "undefined") {
    try {
      db.collection(ROOT_COL).doc("ebooks").collection("items").doc(id).collection("pdf_chunks").get().then(function(snap) {
        if (snap && !snap.empty) snap.forEach(function(d) { d.ref.delete().catch(function() {}); });
      }).catch(function() {});
      db.collection(ROOT_COL).doc("pdf_chunks").collection(id).get().then(function(snap) {
        if (snap && !snap.empty) snap.forEach(function(d) { d.ref.delete().catch(function() {}); });
      }).catch(function() {});
    } catch (e) {}
  }
  try { deletePdfFromIndexedDb(id); } catch (eIdbDel) {}
  cloudDeleteDoc("ebooks", id).then(function() { renderAll(); renderAdminStudio(); showToast("🗑️ पुस्तक हटाई गई"); });
  });
}

function syncConferenceConfigFromSettings() {
  try {
    if (window.chaupalSocialState && state && state.settings) {
      chaupalSocialState.forceTurnRelay = !!state.settings.forceTurnRelay;
    }
  } catch (e) {}
}

function saveSettingsForm() {
  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) { showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है"); return; }
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  try {
    if (!state.settings || typeof state.settings !== "object") {
      state.settings = Object.assign({}, typeof DEFAULT_SETTINGS !== "undefined" ? DEFAULT_SETTINGS : {});
    }
    var readVal = function(id, fallback) {
      var el = document.getElementById(id);
      return el ? String(el.value || "").trim() : fallback;
    };
    var readChk = function(id, fallback) {
      var el = document.getElementById(id);
      return el ? Boolean(el.checked) : Boolean(fallback);
    };

    state.settings.appName = readVal("f-set-name", state.settings.appName || "काव्य चौपाल") || "काव्य चौपाल";
    var _rawShareIn = readVal("f-set-app-url", state.settings.appShareUrl || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open") || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
    state.settings.appShareUrl = ((typeof window.kcIsDeadLegacyShareUrl === "function" && window.kcIsDeadLegacyShareUrl(_rawShareIn)) || _rawShareIn.indexOf("play.google.com") !== -1) ? "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open" : _rawShareIn;
    state.settings.adminEmail = readVal("f-set-adm-email", state.settings.adminEmail || "").toLowerCase();
    var _newPinInput = (document.getElementById("f-set-pin") ? document.getElementById("f-set-pin").value.trim() : "");
    if (_newPinInput) state.settings.adminPin = _newPinInput;
    state.settings.geminiApiKey = readVal("f-set-gemini-key", state.settings.geminiApiKey || "");
    state.settings.hfApiTokens = readVal("f-set-hf-tokens", state.settings.hfApiTokens || "");
    state.settings.groqApiKey = readVal("f-set-groq-key", state.settings.groqApiKey || "");
    state.settings.hordeApiKey = readVal("f-set-horde-key", state.settings.hordeApiKey || "");
    state.settings.fcmVapidKey = readVal("f-set-fcm-vapid", state.settings.fcmVapidKey || "");
    state.settings.pushWebhookUrl = readVal("f-set-push-webhook", state.settings.pushWebhookUrl || "");
    state.settings.cloudinaryCloudName = readVal("f-set-cld-name", state.settings.cloudinaryCloudName || "");
    state.settings.cloudinaryUploadPreset = readVal("f-set-cld-preset", state.settings.cloudinaryUploadPreset || "");
    state.settings.cloudinaryBackupName = readVal("f-set-cld-name2", state.settings.cloudinaryBackupName || "");
    state.settings.cloudinaryBackupPreset = readVal("f-set-cld-preset2", state.settings.cloudinaryBackupPreset || "");
    state.settings.r2MediaEnabled = readChk("f-set-r2-enabled", state.settings.r2MediaEnabled);
    state.settings.sfuEnabled = readChk("f-set-sfu-enabled", state.settings.sfuEnabled);
    state.settings.sfuProvider = readVal("f-set-sfu-provider", state.settings.sfuProvider || "auto-sfu-mesh") || "auto-sfu-mesh";
    state.settings.sfuEndpoint = readVal("f-set-sfu-url", state.settings.sfuEndpoint || "");
    state.settings.sfuTokenEndpoint = readVal("f-set-sfu-token-url", state.settings.sfuTokenEndpoint || "");
    state.settings.sfuApiKey = readVal("f-set-sfu-key", state.settings.sfuApiKey || "");
    state.settings.customTurnUrl = readVal("f-set-turn-url", state.settings.customTurnUrl || "");
    state.settings.customTurnUsername = readVal("f-set-turn-user", state.settings.customTurnUsername || "");
    state.settings.customTurnCredential = readVal("f-set-turn-pass", state.settings.customTurnCredential || "");
    state.settings.forceTurnRelay = readChk("f-set-force-relay", state.settings.forceTurnRelay);
    var prevRc = (state.settings.remoteConfig && typeof state.settings.remoteConfig === "object") ? state.settings.remoteConfig : {};
    state.settings.remoteConfig = {
      noticeActive: readChk("f-rc-notice-active", prevRc.noticeActive),
      noticeTitle: readVal("f-rc-notice-title", prevRc.noticeTitle || ""),
      noticeText: readVal("f-rc-notice-text", prevRc.noticeText || ""),
      noticeTone: readVal("f-rc-notice-tone", prevRc.noticeTone || "gold") || "gold",
      noticeCtaAction: readVal("f-rc-notice-cta-act", prevRc.noticeCtaAction || "none") || "none",
      noticeCtaLabel: readVal("f-rc-notice-cta-lbl", prevRc.noticeCtaLabel || ""),
      showStoryBar: readChk("f-rc-story-bar", prevRc.showStoryBar !== false),
      showSpotlight: readChk("f-rc-spotlight", prevRc.showSpotlight !== false),
      showCineCarousel: readChk("f-rc-carousel", prevRc.showCineCarousel !== false),
      enableSwarSabha: readChk("f-rc-en-ss", prevRc.enableSwarSabha !== false),
      enableStudio: readChk("f-rc-en-studio", prevRc.enableStudio !== false),
      enableSocialCall: readChk("f-rc-en-social", prevRc.enableSocialCall !== false),
      maintenanceBanner: readVal("f-rc-maint", prevRc.maintenanceBanner || ""),
      playUpdateRecommended: readChk("f-rc-play-rec", !!prevRc.playUpdateRecommended),
      minPlayVersionCode: Math.max(0, parseInt(readVal("f-rc-play-minvc", String(prevRc.minPlayVersionCode || 0)), 10) || 0),
      updatedAt: Date.now()
    };
    if (typeof window.kcApplyRemoteConfigNow === "function") window.kcApplyRemoteConfigNow();
    if (state.tempLogoData) {
      state.settings.logo = state.tempLogoData;
      state.tempLogoData = "";
    }
    state.settings.updatedAt = Date.now();

    syncConferenceConfigFromSettings();

    // [v160 SECRET-PRESERVE]: Strip undefined & blank server-side secret keys so Admin saving title/logo NEVER wipes hidden API keys!
    var cleanSettings = state.settings; try { cleanSettings = JSON.parse(JSON.stringify(state.settings)); } catch (e) {}
    ["geminiApiKey", "groqApiKey", "hfApiTokens", "hordeApiKey", "sfuApiKey", "adminPin"].forEach(function(sk) {
      if (cleanSettings && Object.prototype.hasOwnProperty.call(cleanSettings, sk) && String(cleanSettings[sk] || "").trim() === "") delete cleanSettings[sk];
    });
    if (typeof saveLocalCache === "function") saveLocalCache();

    cloudSaveDoc("settings", "settings", cleanSettings).then(function(ok) {
      if (typeof renderAll === "function") renderAll();
      if (typeof renderAdminStudio === "function") renderAdminStudio();
      if (ok) {
        showToast("✅ मंच सेटिंग्स सफलतापूर्वक सहेजी गईं ✨");
      } else {
        showToast("⚠️ सेटिंग्स फ़ोन में सहेजी गईं, पर क्लाउड सिंक विफल रहा — इंटरनेट जाँचें");
      }
    }).catch(function() {
      showToast("⚠️ सेटिंग्स सहेजने में त्रुटि आई — कृपया पुनः प्रयास करें");
    });
  } catch (err) {
    showToast("⚠️ सेटिंग्स सहेजते समय त्रुटि: " + ((err && err.message) || "अज्ञात"));
  }
}

function openSubmitModal(tab, profileTypeOpt) {
  if (!document.getElementById("submit-modal").classList.contains("open")) pushAppView("submit");
  state.submitTab = tab || "poem";
  state._submitProfileTypeDraft = (profileTypeOpt === "reader" || profileTypeOpt === "poet") ? profileTypeOpt : "";
  state._submitProfileFormDraft = null;
  state.submitSuccessMsg = "";
  state.tempPublicPoetPhoto = "";
  state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;
  document.getElementById("submit-modal").classList.add("open");
  if (state.currentUser && state.currentUser.email && !getPoetByEmail(state.currentUser.email)) {
    kcFetchOwnPendingProfileFromCloud(state.currentUser.email);
  }
  renderSubmitModal();
}
function setSubmitTab(tab) { state.submitTab = tab; renderSubmitModal(); }
window.kcSetProfileFormType = function(nextType) {
  var cleanT = (nextType === "reader") ? "reader" : "poet";
  var curEm = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
  var exProf = curEm ? ((typeof getPoetByEmail === "function" ? getPoetByEmail(curEm) : null) || (typeof getPendingPoetByEmail === "function" ? getPendingPoetByEmail(curEm) : null)) : null;
  var myPubCnt = (exProf && typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(exProf, null).length : 0;
  if (cleanT === "reader" && myPubCnt > 0) {
    showToast("ℹ️ आपकी " + myPubCnt + " प्रकाशित रचनाएँ मंच पर हैं, इसलिए आपकी प्रोफ़ाइल ‘रचनाकार’ ही रहेगी।");
    return;
  }
  // Preserve typed values smoothly when toggling between Reader & Creator
  var rv = function(id) { var el = document.getElementById(id); return el ? String(el.value || "") : ""; };
  var curLocDr = (typeof readLocationCascadeValue === "function") ? readLocationCascadeValue("sub-curr") : { formatted: "", obj: null };
  state._submitProfileFormDraft = {
    name: rv("sub-poet-name"),
    birth: rv("sub-poet-birth"),
    city: curLocDr.formatted || "",
    cityObj: curLocDr.obj || null,
    mobile: rv("sub-poet-mobile"),
    special: rv("sub-poet-special"),
    mainGenres: (typeof readMultiGenreSelectorValue === "function") ? readMultiGenreSelectorValue("sub-poet") : "",
    hideViews: !!((document.getElementById("sub-poet-hide-views") || { checked: false }).checked)
  };
  state._submitProfileTypeDraft = cleanT;
  renderSubmitModal();
};
function setAuthMode(mode) { state.authMode = mode; renderSubmitModal(); }
function isMobileOrWebView() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ""); }

function formatAuthErrorHi(err) {
  var code = (err && err.code) || "";
  if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
    return "ईमेल या पासवर्ड ग़लत है। ‘पासवर्ड दिखाएँ’ पर टिक करके जाँचें या ‘फॉरगेट पासवर्ड’ का उपयोग करें।";
  }
  if (code === "auth/user-not-found") {
    return "इस ईमेल से कोई खाता नहीं मिला। नया खाता बनाने के लिए ‘नया खाता बनाएँ’ टैब चुनें।";
  }
  if (code === "auth/invalid-email") {
    return "कृपया सही ईमेल पता लिखें।";
  }
  if (code === "auth/email-already-in-use") {
    return "यह ईमेल पहले से पंजीकृत है। कृपया ‘लॉगिन करें’ टैब से प्रवेश करें।";
  }
  if (code === "auth/weak-password") {
    return "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।";
  }
  if (code === "auth/too-many-requests") {
    return "बहुत अधिक प्रयास किए गए हैं। कृपया कुछ देर बाद प्रयास करें या पासवर्ड रीसेट करें।";
  }
  if (code === "auth/network-request-failed") {
    return "इंटरनेट कनेक्शन में समस्या है। नेटवर्क जाँचकर पुनः प्रयास करें।";
  }
  if (code === "auth/unauthorized-domain") {
    return "यह डोमेन Firebase Authorized Domains में जुड़ा नहीं है (Firebase Console -> Auth -> Settings में डोमेन जोड़ें)।";
  }
  if (code === "auth/operation-not-allowed") {
    return "Firebase Console में यह लॉगिन माध्यम (Google / Email) सक्षम नहीं है।";
  }
  if (code === "auth/popup-closed-by-user") {
    return "Google लॉगिन विंडो बीच में बंद कर दी गई।";
  }
  return (err && err.message) ? err.message : "लॉगिन प्रक्रिया पूरी नहीं हो सकी।";
}

function setAuthFeedbackMsg(boxId, msg, isSuccess) {
  var box = document.getElementById(boxId);
  if (!box) return;
  if (!msg) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  box.style.display = "block";
  box.style.background = isSuccess ? "rgba(22, 163, 74, 0.14)" : "rgba(217, 38, 78, 0.12)";
  box.style.borderColor = isSuccess ? "#16A34A" : "rgba(217, 38, 78, 0.45)";
  box.style.color = isSuccess ? "#15803D" : "#B91C1C";
  if (document.documentElement.getAttribute("data-theme") === "night") {
    box.style.color = isSuccess ? "#86EFAC" : "#FCA5A5";
  }
  box.innerHTML = esc(msg);
}

function togglePasswordVisibility(inputId, checkboxEl) {
  var inp = document.getElementById(inputId);
  if (!inp) return;
  inp.type = (checkboxEl && checkboxEl.checked) ? "text" : "password";
}

function sendForgotPasswordReset(emailInputId, feedbackBoxId) {
  if (!auth) {
    var m0 = "Firebase Auth उपलब्ध नहीं है।";
    showToast(m0);
    setAuthFeedbackMsg(feedbackBoxId, m0, false);
    return;
  }
  var email = ((document.getElementById(emailInputId) || { value: "" }).value || "").trim().toLowerCase();
  if (!email) {
    var m1 = "पासवर्ड रीसेट लिंक भेजने के लिए पहले ऊपर अपना ईमेल पता लिखें।";
    showToast(m1);
    setAuthFeedbackMsg(feedbackBoxId, m1, false);
    return;
  }
  setAuthFeedbackMsg(feedbackBoxId, "पासवर्ड रीसेट लिंक भेजा जा रहा है...", true);
  auth.sendPasswordResetEmail(email).then(function() {
    var okMsg = email + " पर पासवर्ड रीसेट लिंक भेज दिया गया है। अपना Inbox व Spam फ़ोल्डर देखें।";
    showToast("रीसेट लिंक भेजा गया ✓");
    setAuthFeedbackMsg(feedbackBoxId, okMsg, true);
  }).catch(function(err) {
    var hiErr = formatAuthErrorHi(err);
    showToast(hiErr);
    setAuthFeedbackMsg(feedbackBoxId, hiErr, false);
  });
}

/* [v217 ZERO-OVERWRITE]: Retired legacy signInWithGoogle() — single canonical owner: 11-auth-ota-admin-back.js */
function submitEmailAuthForm() {
  var fbId = "member-auth-feedback";
  if (!auth) {
    var m0 = "Firebase Auth उपलब्ध नहीं है।";
    showToast(m0);
    setAuthFeedbackMsg(fbId, m0, false);
    return;
  }
  var email = ((document.getElementById("auth-email-in") || { value: "" }).value || "").trim().toLowerCase();
  var pass = ((document.getElementById("auth-pass-in") || { value: "" }).value || "").trim();
  if (!email) {
    var m1 = "कृपया अपना ईमेल पता लिखें।";
    showToast(m1);
    setAuthFeedbackMsg(fbId, m1, false);
    return;
  }
  if (!pass || pass.length < 6) {
    var m2 = "कृपया कम से कम 6 अक्षरों का पासवर्ड लिखें।";
    showToast(m2);
    setAuthFeedbackMsg(fbId, m2, false);
    return;
  }
  setAuthFeedbackMsg(fbId, "सत्यापन किया जा रहा है...", true);
  var p = (state.authMode === "signup") ? auth.createUserWithEmailAndPassword(email, pass) : auth.signInWithEmailAndPassword(email, pass);
  p.then(function() {
    setAuthFeedbackMsg(fbId, "", true);
    showToast("लॉगिन सफल ✓");
  }).catch(function(err) {
    var hiErr = formatAuthErrorHi(err);
    showToast(hiErr);
    setAuthFeedbackMsg(fbId, hiErr, false);
  });
}

function signInAdminEmailPass() {
  var fbId = "adm-auth-feedback";
  if (!auth) {
    var m0 = "Firebase Auth उपलब्ध नहीं है।";
    showToast(m0);
    setAuthFeedbackMsg(fbId, m0, false);
    return;
  }
  var email = ((document.getElementById("adm-login-email") || { value: "" }).value || "").trim().toLowerCase();
  var pass = ((document.getElementById("adm-login-pass") || { value: "" }).value || "").trim();
  if (!email || !pass) {
    var m1 = "कृपया एडमिन ईमेल और पासवर्ड दोनों लिखें।";
    showToast(m1);
    setAuthFeedbackMsg(fbId, m1, false);
    return;
  }
  setAuthFeedbackMsg(fbId, "एडमिन विवरण जाँचा जा रहा है...", true);
  auth.signInWithEmailAndPassword(email, pass).then(function(res) {
    var signedIn = ((res.user && res.user.email) || "").toLowerCase().trim();
    var isAllowedAdm = (typeof window.isVerifiedAdminEmail === "function")
      ? window.isVerifiedAdminEmail(signedIn)
      : (!state.settings.adminEmail || signedIn === state.settings.adminEmail.toLowerCase().trim());
    if (!isAllowedAdm) {
      var m2 = "यह ईमेल (" + signedIn + ") पंजीकृत एडमिन ईमेल नहीं है।";
      showToast(m2);
      setAuthFeedbackMsg(fbId, m2, false);
      return;
    }
    state.adminUnlocked = true;
    setAuthFeedbackMsg(fbId, "", true);
    renderAdminStudio();
    showToast("एडमिन लॉगिन सफल 👑");
  }).catch(function(err) {
    var hiErr = formatAuthErrorHi(err);
    showToast(hiErr);
    setAuthFeedbackMsg(fbId, hiErr, false);
  });
}

function signOutAccount() {
  // [v25.32] Cleanly end any active call, Swar-Sabha room, and private real-time listeners on logout!
  try {
    if (window.chaupalSocialState && chaupalSocialState.activeCallSession && typeof window.stopChaupalCallSession === "function") {
      window.stopChaupalCallSession(false);
    }
    if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
    if (window.incomingCallsUnsub) { try { window.incomingCallsUnsub(); } catch (e) {} window.incomingCallsUnsub = null; }
    if (typeof incomingCallsUnsub !== "undefined" && incomingCallsUnsub) { try { incomingCallsUnsub(); } catch (e) {} incomingCallsUnsub = null; }
    if (window.__KC_SS_ACTIVE_ROOM_ID__) {
      if (typeof window.ssLeaveRoomNowConfirmed === "function") window.ssLeaveRoomNowConfirmed();
      else if (typeof window.ssCloseOrLeave === "function") window.ssCloseOrLeave();
    }
    if (typeof _kcSocialUnsubs !== "undefined" && Array.isArray(_kcSocialUnsubs) && _kcSocialUnsubs.length) {
      _kcSocialUnsubs.forEach(function(fn) { try { if (typeof fn === "function") fn(); } catch (e) {} });
      _kcSocialUnsubs = [];
    }
  } catch (e) {}
  window.__KC_EXPLICIT_LOGOUT__ = true;
  try { localStorage.removeItem("kc_inapp_user_session"); localStorage.removeItem("kc_instant_auth_session_v1"); localStorage.removeItem("kc_own_profile_by_email_v1"); } catch (e) {}
  try {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication && typeof window.Capacitor.Plugins.FirebaseAuthentication.signOut === "function") {
      window.Capacitor.Plugins.FirebaseAuthentication.signOut().catch(function() {});
    }
  } catch (e) {}
  try {
    var _tkLogout = "";
    if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") {
      _tkLogout = String(window.KCNativeNotify.getFcmToken() || "").trim();
    }
    if (_tkLogout.length > 15 && window.db && typeof ROOT_COL !== "undefined") {
      var _tkDocId = "tk_" + _tkLogout.slice(0, 28).replace(/[^a-zA-Z0-9_-]/g, "");
      db.collection(ROOT_COL).doc("fcm_tokens").collection("items").doc(_tkDocId).set({ email: "", ownerEmail: "", updatedAt: Date.now() }, { merge: true }).catch(function() {});
    }
    if (window.KCNativeNotify && typeof window.KCNativeNotify.setLoggedInEmail === "function") window.KCNativeNotify.setLoggedInEmail("");
    localStorage.removeItem("kc_fcm_bound_email");
    localStorage.removeItem("kc_fs_fcm_saved_v1");
    localStorage.removeItem("kc_kv_fcm_sig_v1");
    localStorage.removeItem("kc_web_fcm_saved_v1");
    if (typeof window.kcResetTokenSyncGuard === "function") window.kcResetTokenSyncGuard();
  } catch (e) {}
  if (auth) { auth.signOut().catch(function() {}); }
  state.currentUser = null;
  state.adminUnlocked = false;
  state._adminUnlockedByPin = false;
  state.submitSuccessMsg = "";
  // [v168 SHARED-DEVICE LOGOUT WIPE]: Clear private Admin queues, messages & hydrated confidential mobile numbers on logout!
  state.messages = [];
  state.pendingPoems = [];
  state.pendingPoets = [];
  window._kcPrivMobFetched = {};
  if (Array.isArray(state.poets)) { state.poets.forEach(function(p) { if (p && p.mobile) delete p.mobile; }); }
  if (Array.isArray(state.admins)) { state.admins.forEach(function(a) { if (a && a.mobile) delete a.mobile; }); }
  if (typeof saveLocalCache === "function") { try { saveLocalCache(true); } catch (e) {} }
  renderAll();
  var sm = document.getElementById("submit-modal"); if (sm && sm.classList.contains("open")) renderSubmitModal();
  var am = document.getElementById("admin-modal"); if (am && am.classList.contains("open")) renderAdminStudio();
  showToast("लॉगआउट हो गया ✓");
}

function renderSubmitModal() {
  var body = document.getElementById("submit-body"); if (!body) return;
  if (state.submitSuccessMsg) {
    var lastPoem = state.lastPublishedPoemId ? state.poems.find(function(x) { return x.id === state.lastPublishedPoemId; }) : null;
    body.innerHTML =
      "<div class=\"submit-success-box\">" +
        "<div style=\"font-size:44px;\">🙏✨</div>" +
        "<h3 class=\"font-royal\" style=\"color:var(--primary);\">प्रविष्टि सहेजी गई!</h3>" +
        "<p class=\"font-literary\">" + esc(state.submitSuccessMsg) + "</p>" +
        (function(){ if (!lastPoem) return ""; var _lpc = lastPoem.customCover || lastPoem.aiBhavImage || lastPoem.bhavImage || ""; if ((!_lpc || String(_lpc).indexOf("data:image/svg+xml") === 0) && typeof kcGetOrCreatePoemCover === "function") { _lpc = kcGetOrCreatePoemCover(lastPoem, false, true); } if (!_lpc) return ""; var _lLines = (typeof window.kcGetPoemPosterLines === "function") ? window.kcGetPoemPosterLines(lastPoem) : String(lastPoem.content || "").split(/\r?\n/).map(function(s){return s.trim();}).filter(Boolean).slice(0, 2); var _lPt = (typeof getAllPoetObjects === "function") ? getAllPoetObjects().find(function(x){return x && x.name === lastPoem.poet;}) : null; var _lPtImg = (_lPt && _lPt.photo) ? _lPt.photo : ""; var _lAvHtml = _lPtImg ? ("<img src=\"" + esc(_lPtImg) + "\" alt=\"\" style=\"width:22px;height:22px;border-radius:50%;object-fit:cover;border:1.5px solid #FDE047;\" />") : ("<span style=\"width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FFE8A3;font-size:10px;font-weight:800;border:1.5px solid #FDE047;\">" + esc(String(lastPoem.poet || "क").charAt(0)) + "</span>"); var _lQHtml = _lLines.length ? ("<div style=\"font-family:'Tiro Devanagari Hindi',serif;font-size:11px;line-height:1.45;color:#FFF8E7;text-shadow:0 1px 5px #000;margin:4px auto 6px;padding:4px 8px;border-radius:9px;background:rgba(16,5,9,0.62);border:1px solid rgba(247,220,139,0.34);max-width:94%;\">" + _lLines.map(function(ln, idx){return "<div>" + (idx===0?"“":"") + esc(ln) + (idx===_lLines.length-1?"”":"") + "</div>";}).join("") + "</div>") : ""; return "<div style=\"margin:12px auto;\"><div style=\"font-size:12px; color:var(--primary); font-weight:700; margin-bottom:6px;\">🎨 आपकी रचना का फ़ाइनल भाव-चित्र:</div>" + "<div class=\"kc-reader-real-cover-box\" style=\"max-width:225px; margin:0 auto;\">" + "<img class=\"reader-bhav-img\" data-kc-poem-id=\"" + esc(lastPoem.id) + "\" src=\"" + esc(_lpc) + "\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'" + esc(lastPoem.id) + "')\" />" + "<div class=\"kc-reader-real-cover-scrim\"></div>" + "<div class=\"kc-reader-real-cover-caption\">" + "<div class=\"kc-reader-real-cover-title\" style=\"font-size:15px;\">" + esc(lastPoem.title || "") + "</div>" + _lQHtml + "<div style=\"display:inline-flex;align-items:center;gap:5px;padding:2.5px 9px 2.5px 3.5px;border-radius:999px;background:rgba(16,5,9,0.86);border:1px solid rgba(247,220,139,0.75);color:#FEF08A;font-size:10.5px;font-weight:800;\">" + _lAvHtml + "<span>" + esc(lastPoem.poet || "काव्य चौपाल") + "</span></div>" + "</div>" + "</div></div>"; })() +
        "<div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\">" +
          (lastPoem ? ("<button class=\"action-btn gold\" onclick=\"closeModal(\'submit-modal\'); openReader(dec(\'" + arg(lastPoem.id) + "\'))\">📜 रचना व भाव-चित्र देखें</button>") : "") +
          "<button class=\"action-btn primary\" onclick=\"closeModal(\'submit-modal\'); openMyCorner()\">🏛️ मेरा कॉर्नर खोलें</button>" +
        "</div>" +
      "</div>";
    return;
  }
  if (!state.currentUser || !state.currentUser.email) {
    var isSignup = state.authMode === "signup";
    body.innerHTML =
      "<div class=\"auth-gate-box\">" +
      "<div style=\"text-align:center; margin-bottom:10px;\"><div style=\"font-size:36px;\">🔐</div><h4 class=\"font-royal\" style=\"font-size:21px; color:var(--primary); margin:4px 0;\">सदस्य एवं रचनाकार लॉगिन</h4><p style=\"font-size:12.5px; color:var(--text-muted); margin:0;\">आपका निजी कॉर्नर, कवि चित्र और रचनाएँ आपके ईमेल खाते से जुड़ेंगी।</p></div>" +
      "<button class=\"google-auth-btn\" onclick=\"signInWithGoogle(\'poet\')\"><span>🔐</span><span>ईमेल व पासवर्ड से लॉगिन करें</span></button>" +
      "<div class=\"auth-divider\">— या ईमेल व पासवर्ड —</div>" +
      "<div class=\"admin-tabs\" style=\"justify-content:center; margin-bottom:10px;\"><button class=\"admin-tab-btn " + (!isSignup ? "active" : "") + "\" onclick=\"setAuthMode(\'login\')\">लॉगिन करें</button><button class=\"admin-tab-btn " + (isSignup ? "active" : "") + "\" onclick=\"setAuthMode(\'signup\')\">नया खाता बनाएँ</button></div>" +
      "<div id=\"member-auth-feedback\" style=\"display:none; padding:10px 12px; border-radius:11px; border:1px solid; font-size:12.5px; font-weight:600; margin-bottom:10px; line-height:1.5;\"></div>" + "<div class=\"field\"><label>ईमेल *</label><input id=\"auth-email-in\" type=\"email\" placeholder=\"उदाहरण: name@gmail.com\" /></div>" + "<div class=\"field\"><label>पासवर्ड (6+ अक्षर) *</label><input id=\"auth-pass-in\" type=\"password\" placeholder=\"पासवर्ड लिखें\" onkeydown=\"if(event.key==='Enter') submitEmailAuthForm()\" />" + "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-top:7px; font-size:12.5px;\"><label style=\"display:inline-flex; align-items:center; gap:6px; margin:0; color:var(--text); font-weight:600; cursor:pointer;\"><input type=\"checkbox\" style=\"width:auto; margin:0;\" onchange=\"togglePasswordVisibility('auth-pass-in', this)\" /> पासवर्ड दिखाएँ</label><button type=\"button\" class=\"sm-btn\" onclick=\"sendForgotPasswordReset('auth-email-in', 'member-auth-feedback')\">🔑 फॉरगेट पासवर्ड</button></div></div>" + "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%;\" onclick=\"submitEmailAuthForm()\">" + (isSignup ? "खाता बनाकर आगे बढ़ें" : "लॉगिन करके आगे बढ़ें") + "</button>" + "</div>";
    return;
  }
  var userEmail = state.currentUser.email;
  var pubPoet = getPoetByEmail(userEmail);
  var pendPoet = getPendingPoetByEmail(userEmail);
  var activePoetObj = pendPoet || pubPoet;
  var genres = getAllGenres();
  var hdrHtml = "<div class=\"account-chip-bar\"><div class=\"account-user-info\"><span>✅</span><div><div class=\"account-email-txt\">" + esc(userEmail) + "</div><div style=\"font-size:11px; color:var(--text-muted);\">" + (activePoetObj ? ("सदस्य: <strong>" + esc(activePoetObj.name) + "</strong>") : "प्रोफ़ाइल अभी नहीं बनी") + "</div></div></div><div style=\"display:flex; gap:6px;\"><button class=\"sm-btn\" onclick=\"closeModal(\'submit-modal\'); openMyCorner()\">🏛️ मेरा कॉर्नर</button><button class=\"sm-btn del\" onclick=\"signOutAccount()\">लॉगआउट</button></div></div>";

  var formHtml = "";
  if (state.submitTab === "poem") {
    var autoMemberNm = (activePoetObj && activePoetObj.name) || (state.currentUser && (state.currentUser.displayName || state.currentUser.name)) || userEmail.split("@")[0];
    {
      var editingPendObj = state.editingMyPendingPoemId ? state.pendingPoems.find(function(x) { return x.id === state.editingMyPendingPoemId; }) : null;
      var editingOwnObj = editingPendObj || (state.editingMyPoemId ? state.poems.find(function(x) { return x.id === state.editingMyPoemId; }) : null);
      var quickInlineProfileFields = (!activePoetObj)
        ? ("<div style=\"padding:9px 11px; border-radius:12px; background:var(--gold-soft); border:1.5px solid var(--gold); margin-bottom:10px;\">" +
            "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">✨ रचना के साथ आपकी कवि प्रोफ़ाइल स्वतः बन जाएगी (या ‘प्रोफ़ाइल व चित्र’ टैब से फ़ोटो जोड़ें):</div>" +
            "<div class=\"two-fields\">" +
              "<div class=\"field\" style=\"margin:0;\"><label>कवि का नाम *</label><input id=\"sub-poem-poet-name\" value=\"" + esc(autoMemberNm) + "\" placeholder=\"आपका साहित्यिक नाम\" /></div>" +
              "<div class=\"field\" style=\"margin:0;\"><label>शहर / स्थान</label><input id=\"sub-poem-poet-city\" value=\"\" placeholder=\"जैसे: लखनऊ, उत्तर प्रदेश\" /></div>" +
            "</div>" +
          "</div>")
        : "";
      formHtml =
        "<div class=\"form-box\">" +
          "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">" + (editingPendObj ? ("✏️ समीक्षाधीन रचना संपादित करें (“" + esc(editingPendObj.title) + "”)") : (editingOwnObj ? ("✏️ अपनी रचना संपादित करें (“" + esc(editingOwnObj.title) + "”)") : ("📜 नई रचना पोस्ट करें (" + esc(autoMemberNm) + ")"))) + "</h4>" +
          quickInlineProfileFields +
          "<div class=\"field\"><label>रचना का शीर्षक *</label><input id=\"sub-poem-title\" value=\"" + esc(editingOwnObj ? editingOwnObj.title : "") + "\" placeholder=\"जैसे: साँझ का दीपक\" /></div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\"><label>विधा चुनें (काव्य एवं गद्य ड्रॉप-डाउन) *</label><select id=\"sub-poem-genre\">" + genres.map(function(g) { return "<option value=\"" + esc(g) + "\" " + ((editingOwnObj && editingOwnObj.genre === g) ? "selected" : "") + ">" + esc(g) + "</option>"; }).join("") + "</select></div>" +
            "<div class=\"field\"><label>मुख्य भाव चुनें (स्वतः भाव चित्र हेतु) *</label><select id=\"sub-poem-mood\" onchange=\"if(window.kcOnPoemMoodChangedSyncGallery)kcOnPoemMoodChangedSyncGallery('sub',this.value)\">" + MOOD_OPTIONS.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + ((editingOwnObj && editingOwnObj.mood === m.id) ? "selected" : "") + ">" + esc(m.label) + "</option>"; }).join("") + "</select></div>" +
            "<div class=\"field\"><label>🌐 रचना की भाषा चुनें *</label><select id=\"sub-poem-lang\">" + (typeof window.kcBuildPoemLanguageOptionsHTML === "function" ? window.kcBuildPoemLanguageOptionsHTML(editingOwnObj ? (editingOwnObj.language || "हिन्दी") : "हिन्दी") : "<option value=\"हिन्दी\">हिन्दी</option>") + "</select></div>" +
            "<div class=\"field\"><label>✍️ कविता फ़ॉन्ट शैली चुनें</label><select id=\"sub-poem-font\">" + [["yatra","✨ यात्रा वन (सारस्वत काव्य लिपि)"],["tiro","📜 तिरो साहित्यिक (क्लासिक)"],["sahitya","📖 साहित्य ग्रंथ"],["rozha","🪔 रोज़ा भव्य"],["modern","🖋️ आधुनिक सुस्पष्ट"]].map(function(f) { var curF = (editingOwnObj && editingOwnObj.fontStyle) || "yatra"; return "<option value=\"" + f[0] + "\" " + (curF === f[0] ? "selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select></div>" +
          "</div>" +
          "<div style=\"margin:6px 0 10px; padding:9px 12px; border-radius:12px; background:var(--gold-soft); border:1.5px dashed var(--gold); font-size:12.5px; font-weight:700; color:var(--primary); line-height:1.55;\">⚠️ महत्वपूर्ण निर्देश: मात्रापतन को ( ' ) चिन्ह से अवश्य दर्शाएँ।<br/><span style=\"font-weight:500; font-size:11.5px; color:var(--text-muted);\">कविता बॉक्स में केवल रचना की पंक्तियाँ लिखें — कठिन शब्दों के अर्थ नीचे दिए अलग बॉक्स में लिखें ताकि छंद व मात्रा-गणना त्रुटिहीन रहे।</span></div>" +
          "<div class=\"field\"><label>संपूर्ण रचना (केवल कविता की पंक्तियाँ) *</label><textarea id=\"sub-poem-content\" style=\"min-height:135px;\" placeholder=\"अपनी कविता, गीत, ग़ज़ल, दोहा, कहानी या लेख यहाँ लिखें (मात्रापतन को ' चिन्ह से दर्शाएँ)...\">" + esc(editingOwnObj ? editingOwnObj.content : "") + "</textarea></div>" +
          "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin:-4px 0 8px; padding:7px 10px; border-radius:11px; background:rgba(198,146,44,0.10); border:1px solid rgba(198,146,44,0.42);\">" +
            "<span style=\"font-size:12px; font-weight:700; color:var(--primary);\">🪔 पारम्परिक पञ्चमाक्षर व चन्द्रबिन्दु स्वतः लागू होगा</span>" +
            "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
              "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); font-weight:800;\" onclick=\"kcPreviewAndApplyFormOrthography('sub')\">✨ पञ्चमाक्षर देखें</button>" +
              "<button type=\"button\" class=\"sm-btn\" style=\"border-color:#B45309; color:#B45309; font-weight:800;\" onclick=\"kcRefreshFormSpellingPanel('sub', true)\">🔍 वर्तनी जाँचें</button>" +
            "</div>" +
          "</div>" +
          "<details id=\"kc-form-spell-panel-sub\" class=\"kc-folder-card\" data-kc-no-i18n=\"1\" style=\"margin:0 0 10px; padding:0;\" ontoggle=\"if(this.open && window.kcRefreshFormSpellingPanel)kcRefreshFormSpellingPanel('sub', false)\">" +
            "<summary class=\"kc-folder-sum\" style=\"padding:8px 11px;\"><span class=\"kc-folder-sum-title\" style=\"font-size:13px;\">✍️ वर्तनी अशुद्धि एवं सुधार सुझाव</span><span class=\"kc-folder-sum-meta\"><span id=\"kc-form-spell-cnt-sub\">जाँचें</span><span class=\"kc-folder-chev\">▾</span></span></summary>" +
            "<div class=\"kc-folder-body\" id=\"kc-form-spell-inner-sub\" style=\"font-size:12.5px;\">खोलने पर आपकी रचना की वर्तनी स्वतः जाँची जाएगी।</div>" +
          "</details>" +
          "<div class=\"field\"><label>📖 कठिन शब्दों के अर्थ (वैकल्पिक — कविता से पृथक दिखेगा)</label><textarea id=\"sub-poem-glossary\" style=\"min-height:70px;\" placeholder=\"जैसे: ललाट = मस्तक • प्लावन = प्रवाह • अजेय = जिसे जीता न जा सके (कविता के नीचे अलग शब्दार्थ बॉक्स में दिखेगा)\">" + esc(editingOwnObj ? (editingOwnObj.glossary || "") : "") + "</textarea></div>" +
          (typeof window.kcRenderBhavGalleryPickerHtml === "function" ? window.kcRenderBhavGalleryPickerHtml("sub", editingOwnObj ? (editingOwnObj.customCover || editingOwnObj.aiBhavImage || "") : "", editingOwnObj ? (editingOwnObj.coverQuote || "") : "") : "") +
          "<div style=\"font-size:12px; color:var(--text-muted); margin-bottom:10px; line-height:1.55;\">✨ आपकी रचना व संपादन <strong>बिना प्रतीक्षा सीधे काव्य चौपाल पर प्रकाशित</strong> होंगे और चुने हुए भाव के अनुसार सुंदर <strong>भाव चित्र</strong> स्वतः बन जाएगा।<br/>🛡️ प्रकाशन कर आप काव्य चौपाल की <a href=\"https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/terms\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary);font-weight:700;\">सामुदायिक शर्तों</a> व मौलिक साहित्य मानकों से सहमति जताते हैं।</div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"flex:1;\" onclick=\"submitPublicPoem()\">" + (editingOwnObj ? "💾 रचना सीधे अपडेट करें" : "🚀 रचना सीधे प्रकाशित करें व भाव चित्र बनाएँ") + "</button>" +
            (editingOwnObj ? "<button type=\"button\" class=\"sm-btn\" onclick=\"state.editingMyPoemId=null; state.editingMyPendingPoemId=null; state.tempPublicPoemCover=''; renderSubmitModal()\">रद्द करें</button>" : "") +
          "</div>" +
        "</div>";
    }
  } else {
    var curPhoto = state.tempPublicPoetPhoto || (activePoetObj ? activePoetObj.photo : "");
    var myPubCntF = (activePoetObj && typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(activePoetObj, null).length : 0;
    var defaultPType = activePoetObj ? (window.kcIsReaderProfile(activePoetObj, myPubCntF) ? "reader" : "poet") : "poet";
    var selectedPType = (state._submitProfileTypeDraft === "reader" || state._submitProfileTypeDraft === "poet") ? state._submitProfileTypeDraft : defaultPType;
    if (myPubCntF > 0) selectedPType = "poet";
    var isReaderMode = (selectedPType === "reader");
    var draftP = state._submitProfileFormDraft || {};
    var rolePool = isReaderMode ? (typeof READER_ROLE_OPTIONS !== "undefined" ? READER_ROLE_OPTIONS : ["साहित्य प्रेमी पाठक"]) : ROLE_OPTIONS;
    var rawCurRole = (activePoetObj && activePoetObj.occupation) || "";
    // [v261 PRESERVE CUSTOM OCCUPATION]: Never reset a poet's custom occupation (e.g. "कवि एवं संस्थापक — काव्य चौपाल") back to "कवि"!
    var curRole = rawCurRole || rolePool[0];
    var valName = draftP.name || (activePoetObj ? activePoetObj.name : ((state.currentUser && state.currentUser.displayName) || ""));
    var valBirth = draftP.birth || (activePoetObj ? (activePoetObj.birth || "") : "");
    var valMob = draftP.mobile || (activePoetObj ? (activePoetObj.mobile || "") : "");
    var valGenres = draftP.mainGenres || (activePoetObj ? (activePoetObj.mainGenres || "") : "");
    var valSpecial = draftP.special || (activePoetObj ? (activePoetObj.special || activePoetObj.bio || "") : "");
    var valHideViews = (typeof draftP.hideViews === "boolean") ? draftP.hideViews : !!(activePoetObj && activePoetObj.hideViews);
    var claimBoxHtml = (!activePoetObj) ? (
      "<div class=\"my-profile-card\" style=\"font-size:12.5px; line-height:1.6;\">" +
        "<div style=\"font-weight:800; color:var(--primary); margin-bottom:3px;\">🛡️ अपनी सदस्य श्रेणी चुनकर सुरक्षित प्रोफ़ाइल बनाएँ</div>" +
        "<div style=\"color:var(--text-muted);\">आप <b>रचनाकार / कवि</b> या <b>पाठक / श्रोता</b> के रूप में अपनी पृथक प्रोफ़ाइल बना सकते हैं। पाठक प्रोफ़ाइल कवि सूची से अलग रहती है और बाद में कभी भी रचनाकार में बदली जा सकती है।</div>" +
      "</div>"
    ) : "";
    var typeChooserHtml =
      "<input type=\"hidden\" id=\"sub-poet-profile-type\" value=\"" + selectedPType + "\" />" +
      "<div style=\"margin-bottom:12px;\">" +
        "<label style=\"display:block; font-size:12.5px; font-weight:800; color:var(--primary); margin-bottom:6px;\">👤 प्रोफ़ाइल का प्रकार चुनें *</label>" +
        "<div style=\"display:grid; grid-template-columns:1fr 1fr; gap:8px;\">" +
          "<button type=\"button\" onclick=\"kcSetProfileFormType('poet')\" style=\"text-align:left; padding:10px 11px; border-radius:13px; cursor:pointer; border:2px solid " + (!isReaderMode ? "var(--primary)" : "var(--border)") + "; background:" + (!isReaderMode ? "linear-gradient(135deg,rgba(123,22,32,0.12),rgba(198,146,44,0.16))" : "var(--bg-elevated)") + ";\">" +
            "<div style=\"font-size:13.5px; font-weight:800; color:var(--primary);\">✒️ रचनाकार / कवि" + (!isReaderMode ? " ✓" : "") + "</div>" +
            "<div style=\"font-size:11px; color:var(--text-muted); margin-top:2px; line-height:1.35;\">रचनाएँ प्रकाशित करें, साहित्यिक परिचय व कृतियाँ जोड़ें</div>" +
          "</button>" +
          "<button type=\"button\" onclick=\"kcSetProfileFormType('reader')\" style=\"text-align:left; padding:10px 11px; border-radius:13px; cursor:pointer; border:2px solid " + (isReaderMode ? "#B45309" : "var(--border)") + "; background:" + (isReaderMode ? "linear-gradient(135deg,rgba(180,83,9,0.14),rgba(247,220,139,0.22))" : "var(--bg-elevated)") + "; opacity:" + (myPubCntF > 0 ? "0.58" : "1") + ";\">" +
            "<div style=\"font-size:13.5px; font-weight:800; color:#92400E;\">📖 पाठक / श्रोता" + (isReaderMode ? " ✓" : "") + "</div>" +
            "<div style=\"font-size:11px; color:var(--text-muted); margin-top:2px; line-height:1.35;\">सरल पाठक प्रोफ़ाइल — पढ़ें, फ़ॉलो करें व स्वर-सभा जुड़ें</div>" +
          "</button>" +
        "</div>" +
      "</div>";
    var poetExtraFieldsHtml = isReaderMode ? "" : (
      "<div class=\"two-fields\">" +
        "<div class=\"field\"><label>मृत्यु तिथि (वैकल्पिक — दिवंगत हेतु)</label><input id=\"sub-poet-death\" value=\"" + esc(activePoetObj ? (activePoetObj.death || "") : "") + "\" placeholder=\"जीवित हों तो खाली छोड़ें\" /></div>" +
        "<div class=\"field\"><label>शिक्षा</label><input id=\"sub-poet-edu\" value=\"" + esc(activePoetObj ? (activePoetObj.education || "") : "") + "\" /></div>" +
      "</div>" +
      buildLocationCascadeHTML("sub-birth", "🏡 जन्म स्थान (देश • प्रदेश • शहर)", activePoetObj ? (activePoetObj.birthPlace || "") : "", activePoetObj ? activePoetObj.birthPlaceObj : null)
    );
    var poetBottomFieldsHtml = isReaderMode ? "" : (
      "<div class=\"field\"><label>प्रकाशित कृतियाँ</label><input id=\"sub-poet-pubs\" value=\"" + esc(activePoetObj ? (activePoetObj.publications || "") : "") + "\" /></div>" +
      "<div class=\"field\"><label>प्रमुख सम्मान</label><input id=\"sub-poet-awards\" value=\"" + esc(activePoetObj ? (activePoetObj.awards || "") : "") + "\" /></div>" +
      "<div class=\"field\"><label>काव्य-मुद्रा / चुनिंदा पंक्तियाँ</label><textarea id=\"sub-poet-quote\" style=\"min-height:58px;\">" + esc(activePoetObj ? (activePoetObj.quote || "") : "") + "</textarea></div>"
    );
    var genreBoxHtml = buildMultiGenreSelectorHTML("sub-poet", valGenres);
    if (isReaderMode) genreBoxHtml = genreBoxHtml.replace("मुख्य विधाएँ", "❤️ पसन्दीदा साहित्य विधाएँ");
    formHtml =
      claimBoxHtml +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">" + (isReaderMode ? "📖 " : "✒️ ") + (activePoetObj ? (isReaderMode ? "मेरी पाठक प्रोफ़ाइल संपादित करें" : "मेरी रचनाकार प्रोफ़ाइल व चित्र संपादित करें") : (isReaderMode ? "नई पाठक प्रोफ़ाइल बनाएँ" : "नई रचनाकार प्रोफ़ाइल बनाएँ")) + "</h4>" +
        typeChooserHtml +
        "<div class=\"field\"><label>🖼️ " + (isReaderMode ? "प्रोफ़ाइल चित्र (वैकल्पिक)" : "कवि चित्र (अपना फ़ोटो अपलोड करें)") + "</label>" +
          "<input type=\"file\" accept=\"image/*\" onchange=\"handleImageUpload(this, 'tempPublicPoetPhoto', 'pub-poet-photo-prev', 320)\" />" +
          "<div class=\"photo-preview-row\">" +
            "<div class=\"photo-preview-thumb\" id=\"pub-poet-photo-prev\">" + ((!state.tempPublicPoetPhotoCleared && curPhoto) ? ("<img src=\"" + curPhoto + "\">") : (isReaderMode ? "📖" : "✒️")) + "</div>" +
            "<div style=\"flex:1;\"><span style=\"font-size:12px; color:var(--text-muted); display:block;\">" + (isReaderMode ? "यह चित्र आपकी पाठक प्रोफ़ाइल, स्वर-सभा व संवाद में दिखेगा।" : "यह चित्र आपकी प्रोफ़ाइल, कवि सूची और आपके निजी कॉर्नर में दिखेगा।") + "</span>" + ((!state.tempPublicPoetPhotoCleared && curPhoto) ? "<button type=\"button\" class=\"sm-btn del\" style=\"margin-top:6px;\" onclick=\"state.tempPublicPoetPhoto=''; state.tempPublicPoetPhotoCleared=true; var _p=document.getElementById('pub-poet-photo-prev'); if(_p)_p.innerHTML='" + (isReaderMode ? "📖" : "✒️") + "'; showToast('चित्र हटाने हेतु चिह्नित — नीचे सहेजें दबाएँ');\">🗑️ चित्र हटाएँ</button>" : "") + "</div>" +
          "</div>" +
        "</div>" +
        "<div class=\"field\"><label>" + (isReaderMode ? "आपका पूरा नाम *" : "नाम एवं उपनाम *") + "</label><input id=\"sub-poet-name\" value=\"" + esc(valName) + "\" placeholder=\"" + (isReaderMode ? "जैसे: अनुराग शर्मा" : "जैसे: राहुल द्विवेदी 'स्मित'") + "\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>" + (isReaderMode ? "पाठक श्रेणी" : "भूमिका / परिचय श्रेणी (ड्रॉप-डाउन)") + "</label><select id=\"sub-poet-occ\">" + (rolePool.indexOf(curRole) === -1 ? [curRole].concat(rolePool) : rolePool).map(function(r) { return "<option value=\"" + esc(r) + "\" " + (curRole === r ? "selected" : "") + ">" + esc(r) + "</option>"; }).join("") + "</select></div>" +
          "<div class=\"field\"><label>जन्म तिथि / वर्ष (वैकल्पिक)</label><input id=\"sub-poet-birth\" value=\"" + esc(valBirth) + "\" placeholder=\"जैसे: 11 जनवरी 1987\" /></div>" +
        "</div>" +
        poetExtraFieldsHtml +
        buildLocationCascadeHTML("sub-curr", "📍 वर्तमान स्थान (देश • प्रदेश • शहर) *", draftP.city || (activePoetObj ? (activePoetObj.city || "") : ""), draftP.cityObj || (activePoetObj ? activePoetObj.cityObj : null)) +
        "<div class=\"field\"><label>मोबाइल नम्बर 🔒 (गोपनीय — केवल एडमिन को दिखेगा)</label><input id=\"sub-poet-mobile\" type=\"tel\" value=\"" + esc(valMob) + "\" placeholder=\"आपका मोबाइल नंबर\" /></div>" +
        genreBoxHtml +
        poetBottomFieldsHtml +
        "<div class=\"field\"><label>" + (isReaderMode ? "साहित्यिक रुचि / संक्षिप्त परिचय" : "विशेष / संक्षिप्त परिचय") + "</label><textarea id=\"sub-poet-special\" style=\"min-height:64px;\" placeholder=\"" + (isReaderMode ? "जैसे: गीत, ग़ज़ल और दोहा सुनना व पढ़ना पसन्द है…" : "अपना संक्षिप्त साहित्यिक परिचय लिखें…") + "\">" + esc(valSpecial) + "</textarea></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer; color:var(--text);\"><input type=\"checkbox\" id=\"sub-poet-hide-views\" " + (valHideViews ? "checked" : "") + " style=\"width:auto; margin:0;\" /><span>👁️ मेरी प्रोफ़ाइल की ‘देखे जाने की संख्या’ (Views) छिपाएँ</span></label></div>" +
        "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%;\" onclick=\"submitPublicPoet()\">" + (isReaderMode ? "💾 पाठक प्रोफ़ाइल सहेजें" : "💾 रचनाकार प्रोफ़ाइल व चित्र सहेजें") + "</button>" +
      "</div>";
  }
  body.innerHTML = hdrHtml + "<div class=\"admin-tabs\" style=\"justify-content:center;\"><button class=\"admin-tab-btn " + (state.submitTab === "poem" ? "active" : "") + "\" onclick=\"setSubmitTab('poem')\">📜 रचना लिखें</button><button class=\"admin-tab-btn " + (state.submitTab === "poet" ? "active" : "") + "\" onclick=\"setSubmitTab('poet')\">✒️ " + (activePoetObj ? "प्रोफ़ाइल व चित्र" : "नई प्रोफ़ाइल बनाएँ") + "</button></div>" + formHtml;
}

/* [v25.29] Removed shadowed duplicate editMyOwnPoem (active definition below) */

/* [v25.29] Removed shadowed duplicate editMyPendingPoem (active definition below) */

/* [v25.29] Removed shadowed duplicate submitPublicPoem (active definition below) */

/* [v25.29] Removed shadowed duplicate submitPublicPoet (active definition below) */

window.kcIsPoemOwnedByCurrentUser = function(pm) {
  if (!pm) return false;
  var em = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
  if (!em) return false;
  var pEm = String(pm.ownerEmail || pm.email || pm.authorEmail || "").toLowerCase().trim();
  if (pEm && pEm === em) return true;
  if (Array.isArray(pm.linkedEmails) && pm.linkedEmails.some(function(x) { return String(x || "").toLowerCase().trim() === em; })) return true;
  var prof = (typeof getPoetByEmail === "function" ? getPoetByEmail(em) : null) || (typeof getPendingPoetByEmail === "function" ? getPendingPoetByEmail(em) : null);
  if (prof) {
    var primEm = String(prof.ownerEmail || prof.email || "").toLowerCase().trim();
    if (pEm && primEm && pEm === primEm) return true;
    var normN = function(s) { return String(s || "").trim().replace(/\s+/g, " ").replace(/['"‘’“”]/g, "'").replace(/डॉ\./g, "डॉ०").toLowerCase(); };
    if (prof.name && pm.poet && normN(prof.name) === normN(pm.poet)) return true;
  }
  return false;
};

function editMyOwnPoem(poemId) {
  var pm = state.poems.find(function(x) { return x.id === poemId; });
  if (!pm) { showToast("रचना नहीं मिली"); return; }
  var isMine = window.kcIsPoemOwnedByCurrentUser(pm);
  if (!isMine && !window.kcIsUserVerifiedAdmin()) {
    showToast("आप केवल अपनी स्वयं की रचना संपादित कर सकते हैं");
    return;
  }
  state.editingMyPendingPoemId = null;
  state.editingMyPoemId = poemId;
  state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;
  state.submitTab = "poem";
  state.submitSuccessMsg = "";
  var sm = document.getElementById("submit-modal");
  if (sm && !sm.classList.contains("open")) pushAppView("submit");
  if (sm) sm.classList.add("open");
  renderSubmitModal();
}

function editMyPendingPoem(pendId) {
  var pm = state.pendingPoems.find(function(x) { return x.id === pendId; });
  if (!pm) { showToast("समीक्षाधीन रचना नहीं मिली"); return; }
  if (!window.kcIsPoemOwnedByCurrentUser(pm) && !window.kcIsUserVerifiedAdmin()) {
    showToast("आप केवल अपनी समीक्षाधीन रचना संपादित कर सकते हैं");
    return;
  }
  state.editingMyPoemId = null;
  state.editingMyPendingPoemId = pendId;
  state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;
  state.submitTab = "poem";
  state.submitSuccessMsg = "";
  var sm = document.getElementById("submit-modal");
  if (sm && !sm.classList.contains("open")) pushAppView("submit");
  if (sm) sm.classList.add("open");
  renderSubmitModal();
}

// [v123 POET FULL SOVEREIGNTY]: Poet can delete their OWN published poem anytime (strictly ownership-verified!)
function deleteMyOwnPoem(poemId) {
  var pm = (state.poems || []).find(function(x) { return x && x.id === poemId; });
  if (!pm) { showToast("रचना नहीं मिली"); return; }
  if (!window.kcIsPoemOwnedByCurrentUser(pm) && !window.kcIsUserVerifiedAdmin()) {
    showToast("आप केवल अपनी स्वयं की रचना हटा सकते हैं 🔒");
    return;
  }
  var _t = pm.title ? ("“" + pm.title + "”") : "अपनी इस रचना";
  window.kcConfirmAction("🗑️ अपनी रचना हटाएँ", "क्या आप " + _t + " को स्थायी रूप से हटाना चाहते हैं? हटाने के बाद यह पुनः प्राप्त नहीं होगी।", "🗑️ हाँ, हटाएँ", function() {
    if (typeof window.kcClearRecentLocalSave === "function") window.kcClearRecentLocalSave("poems", poemId);
    state.poems = (state.poems || []).filter(function(x) { return x && x.id !== poemId; });
    if (Array.isArray(state.favorites)) state.favorites = state.favorites.filter(function(x) { return x !== poemId; });
    if (Array.isArray(state.chaupalSahityaIds)) state.chaupalSahityaIds = state.chaupalSahityaIds.filter(function(x) { return x !== poemId; });
    saveLocalCache(true);
    try { if (state.currentReaderPoemId === poemId) closeModal("reader-modal"); } catch (eCl) {}
    renderAll();
    if (typeof renderKavyaKoshTab === "function") try { renderKavyaKoshTab(); } catch (e) {}
    if (typeof renderMyCorner === "function") try { renderMyCorner(); } catch (e) {}
    var delJob = window.kcTryDeleteOwnPoemViaWorker(poemId).then(function(wOk) {
      if (wOk) return true;
      return db ? db.collection(ROOT_COL).doc("poems").collection("items").doc(poemId).delete().then(function() {
        if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems", poemId);
        return true;
      }).catch(function() { return false; }) : false;
    });
    delJob.then(function(ok) {
      showToast(ok ? "🗑️ आपकी रचना स्थायी रूप से हटाई गई ✓" : "⚠️ क्लाउड से हटाने में नेटवर्क त्रुटि — कृपया पुनः प्रयास करें");
      renderAll();
      if (typeof renderMyCorner === "function") try { renderMyCorner(); } catch (e) {}
    });
  });
}
window.deleteMyOwnPoem = deleteMyOwnPoem;

function deleteMyPendingPoem(pendId) {
  var pm = (state.pendingPoems || []).find(function(x) { return x && x.id === pendId; });
  if (!pm) { showToast("समीक्षाधीन रचना नहीं मिली"); return; }
  if (!window.kcIsPoemOwnedByCurrentUser(pm) && !window.kcIsUserVerifiedAdmin()) {
    showToast("आप केवल अपनी समीक्षाधीन रचना हटा सकते हैं 🔒");
    return;
  }
  var _t = pm.title ? ("“" + pm.title + "”") : "इस समीक्षाधीन रचना";
  window.kcConfirmAction("🗑️ समीक्षाधीन रचना हटाएँ", "क्या आप " + _t + " को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() {
    if (typeof window.kcClearRecentLocalSave === "function") window.kcClearRecentLocalSave("pending_poems", pendId);
    state.pendingPoems = (state.pendingPoems || []).filter(function(x) { return x && x.id !== pendId; });
    saveLocalCache(true);
    renderAll();
    if (typeof renderMyCorner === "function") try { renderMyCorner(); } catch (e) {}
    var delJob = (typeof window.kcTryDeleteOwnPendingViaWorker === "function" ? window.kcTryDeleteOwnPendingViaWorker("pending_poems", pendId) : Promise.resolve(false)).then(function(wOk) {
      if (wOk) return true;
      return db ? db.collection(ROOT_COL).doc("pending_poems").collection("items").doc(pendId).delete().then(function() { return true; }).catch(function() { return false; }) : false;
    });
    delJob.then(function(ok) {
      showToast(ok ? "🗑️ समीक्षाधीन रचना हटाई गई ✓" : "⚠️ हटाने में त्रुटि");
      renderAll();
    });
  });
}
window.deleteMyPendingPoem = deleteMyPendingPoem;

/* [v217 ZERO-OVERWRITE]: Retired legacy submitPublicPoem() — single canonical owner: 04b-chhand-mukt-riddles-jayanti.js */

/* [v217 ZERO-OVERWRITE]: Retired legacy submitPublicPoet() — single canonical owner: 04b-chhand-mukt-riddles-jayanti.js */

function openAdminSubmissionPreview(kind, id) {
  var body = document.getElementById("admin-preview-body");
  var titleEl = document.getElementById("admin-preview-title");
  if (!body) return;
  if (kind === "poem") {
    var p = state.pendingPoems.find(function(x) { return x.id === id; });
    if (!p) return;
    if (titleEl) titleEl.textContent = "👁️ रचना का पूर्ण प्रिव्यू";
    var genres = getAllGenres();
    var autoImg = p.bhavImage || generateAutoBhavImage(p);
    body.innerHTML =
      "<div class=\"reader-paper\" style=\"margin-bottom:14px;\">" +
        "<div style=\"display:flex; justify-content:center; gap:6px; flex-wrap:wrap;\">" +
          "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
          (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
        "</div>" +
        "<h2 class=\"reader-poem-title\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title) + "</h2>" +
        "<div style=\"font-weight:700; color:var(--primary); margin-bottom:10px;\">✒️ " + esc(p.poet) + (p.ownerEmail ? (" (" + esc(p.ownerEmail) + ")") : "") + "</div>" +
        (autoImg ? ("<img class=\"reader-bhav-img\" src=\"" + autoImg + "\" alt=\"भाव चित्र प्रिव्यू\" />") : "") +
        "<div class=\"reader-text\" style=\"font-size:17px;\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.content, p.language) : p.content) + "</div>" +
      "</div>" +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">✏️ स्वीकृति से पूर्व सुधार (वैकल्पिक)</h4>" +
        "<div class=\"field\"><label>शीर्षक</label><input id=\"prev-edit-ptitle\" value=\"" + esc(p.title) + "\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>विधा</label><select id=\"prev-edit-pgenre\">" + genres.map(function(g) { return "<option value=\"" + esc(g) + "\" " + (p.genre === g ? "selected" : "") + ">" + esc(g) + "</option>"; }).join("") + "</select></div>" +
          "<div class=\"field\"><label>भाव</label><select id=\"prev-edit-pmood\">" + MOOD_OPTIONS.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + (p.mood === m.id ? "selected" : "") + ">" + esc(m.label) + "</option>"; }).join("") + "</select></div>" +
        "</div>" +
        "<div class=\"field\"><label>रचना पाठ</label><textarea id=\"prev-edit-pcontent\" style=\"min-height:130px;\">" + esc(p.content) + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button class=\"sm-btn\" onclick=\"savePreviewPendingPoem(dec(\'" + arg(p.id) + "\'))\">💾 प्रिव्यू अपडेट करें</button>" +
          "<button class=\"btn-approve\" onclick=\"savePreviewPendingPoem(dec(\'" + arg(p.id) + "\'), true)\">✅ सहेजें व प्रकाशित करें</button>" +
          "<button class=\"btn-reject\" onclick=\"closeModal(\'admin-preview-modal\'); rejectPendingPoem(dec(\'" + arg(p.id) + "\'))\">❌ अस्वीकार करें</button>" +
        "</div>" +
      "</div>";
  } else {
    var pt = state.pendingPoets.find(function(x) { return x.id === id; });
    if (!pt) return;
    if (titleEl) titleEl.textContent = "👁️ कवि परिचय का पूर्ण प्रिव्यू";
    var _pdPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
    var av = _pdPh ? ("<img src=\"" + _pdPh + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
    body.innerHTML =
      "<div class=\"profile-hero\">" +
        "<div class=\"profile-top\">" +
          "<div class=\"avatar-lg\">" + av + "</div>" +
          "<div>" +
            "<h2 class=\"profile-name\">" + esc(pt.name) + "</h2>" +
            (pt.occupation ? ("<div class=\"profile-sub\" style=\"color:#FCE29A; font-weight:600;\">" + esc(pt.occupation) + "</div>") : "") +
            "<div class=\"profile-sub\">📍 " + esc(pt.city || "") + "</div>" +
            (pt.ownerEmail ? ("<div style=\"font-size:11.5px; color:rgba(255,248,234,0.8); margin-top:3px;\">✉️ " + esc(pt.ownerEmail) + "</div>") : "") +
          "</div>" +
        "</div>" +
        (pt.quote ? ("<div class=\"profile-quote\">“" + esc(pt.quote) + "”</div>") : "") +
      "</div>" +
      renderStructuredBioCard(pt, "सदस्य का संपूर्ण विवरण प्रिव्यू", true) +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-bottom:8px;\">✏️ स्वीकृति से पूर्व सुधार (वैकल्पिक)</h4>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>नाम</label><input id=\"prev-edit-ptname\" value=\"" + esc(pt.name) + "\" /></div>" +
          "<div class=\"field\"><label>स्थान</label><input id=\"prev-edit-ptcity\" value=\"" + esc(pt.city || "") + "\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>भूमिका</label><input id=\"prev-edit-ptocc\" value=\"" + esc(pt.occupation || "") + "\" /></div>" +
          "<div class=\"field\"><label>मुख्य विधा</label><input id=\"prev-edit-ptgen\" value=\"" + esc(pt.mainGenres || "") + "\" /></div>" +
        "</div>" +
        "<div class=\"field\"><label>विशेष / परिचय</label><textarea id=\"prev-edit-ptspec\" style=\"min-height:68px;\">" + esc(pt.special || pt.bio || "") + "</textarea></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button class=\"sm-btn\" onclick=\"savePreviewPendingPoet(dec(\'" + arg(pt.id) + "\'))\">💾 प्रिव्यू अपडेट करें</button>" +
          "<button class=\"btn-approve\" onclick=\"savePreviewPendingPoet(dec(\'" + arg(pt.id) + "\'), true)\">✅ सहेजें व प्रकाशित करें</button>" +
          "<button class=\"btn-reject\" onclick=\"closeModal(\'admin-preview-modal\'); rejectPendingPoet(dec(\'" + arg(pt.id) + "\'))\">❌ अस्वीकार करें</button>" +
        "</div>" +
      "</div>";
  }
  if (!document.getElementById("admin-preview-modal").classList.contains("open")) pushAppView("admprev");
  document.getElementById("admin-preview-modal").classList.add("open");
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("openAdminSubmissionPreview:after", { kind: kind, id: id });
}

window.openAdminSubmissionPreview = openAdminSubmissionPreview;
window.previewPendingSubmission = openAdminSubmissionPreview;
function savePreviewPendingPoem(id, andApprove) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var p = state.pendingPoems.find(function(x) { return x.id === id; });
  if (!p) return;
  p.title = ((document.getElementById("prev-edit-ptitle") || { value: p.title }).value || "").trim() || p.title;
  p.genre = ((document.getElementById("prev-edit-pgenre") || { value: p.genre }).value || "").trim() || p.genre;
  p.mood = ((document.getElementById("prev-edit-pmood") || { value: p.mood }).value || "").trim() || p.mood;
  p.content = ((document.getElementById("prev-edit-pcontent") || { value: p.content }).value || "").trim() || p.content;
  p.bhavImage = generateAutoBhavImage(p);
  cloudSaveDoc("pending_poems", id, p).then(function() {
    if (andApprove) {
      closeModal("admin-preview-modal");
      approvePendingPoem(id);
    } else {
      openAdminSubmissionPreview("poem", id);
      renderAdminStudio();
      showToast("प्रिव्यू अपडेट हुआ ✓");
    }
  });
}

function savePreviewPendingPoet(id, andApprove) {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
  var pt = state.pendingPoets.find(function(x) { return x.id === id; });
  if (!pt) return;
  pt.name = ((document.getElementById("prev-edit-ptname") || { value: pt.name }).value || "").trim() || pt.name;
  pt.city = ((document.getElementById("prev-edit-ptcity") || { value: pt.city }).value || "").trim() || pt.city;
  pt.occupation = ((document.getElementById("prev-edit-ptocc") || { value: pt.occupation }).value || "").trim();
  pt.mainGenres = ((document.getElementById("prev-edit-ptgen") || { value: pt.mainGenres }).value || "").trim();
  pt.special = ((document.getElementById("prev-edit-ptspec") || { value: pt.special }).value || "").trim();
  cloudSaveDoc("pending_poets", id, pt).then(function() {
    if (andApprove) {
      closeModal("admin-preview-modal");
      approvePendingPoet(id);
    } else {
      openAdminSubmissionPreview("poet", id);
      renderAdminStudio();
      showToast("प्रिव्यू अपडेट हुआ ✓");
    }
  });
}

function approvePendingPoem(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  var p = state.pendingPoems.find(function(x) { return x.id === id; }); if (!p) return;
  var exPub = p.targetPublishedId ? state.poems.find(function(x) { return x.id === p.targetPublishedId; }) : null;
  var newId = exPub ? exPub.id : ("poem_" + Date.now());
  var _pCov = window.kcGetPermanentCoverUrl(p);
  var _exCov = exPub ? window.kcGetPermanentCoverUrl(exPub) : "";
  var _lockedCov = _pCov || _exCov || "";
  var _lockedIsData = _lockedCov.indexOf("data:image/") === 0;
  var autoImg = (_lockedCov && !_lockedIsData) ? _lockedCov : (p.bhavImage || generateAutoBhavImage(p));
  var _appLang = p.language || (exPub && exPub.language) || "हिन्दी";
  var _normAp = function(s) { return (typeof window.kcNormalizePoetryOrthographyHi === "function") ? window.kcNormalizePoetryOrthographyHi(s, _appLang, false) : s; };
  var pub = Object.assign({}, exPub || {}, {
    id: newId,
    title: _normAp(p.title),
    poet: p.poet,
    genre: p.genre || "कविता",
    language: p.language || (exPub && exPub.language) || "हिन्दी",
    mood: p.mood || detectPoemMood(p.content),
    fontStyle: p.fontStyle || (exPub && exPub.fontStyle) || "yatra",
    customCover: _lockedCov,
    aiBhavImage: (_lockedCov && !_lockedIsData) ? _lockedCov : ((exPub && exPub.aiBhavImage) || ""),
    thumbCover: (_lockedCov && _exCov && _lockedCov !== _exCov) ? "" : ((exPub && exPub.thumbCover) || ""),
    isCustomUploadedCover: !!(_lockedCov || p.isCustomUploadedCover || (exPub && exPub.isCustomUploadedCover)),
    coverLocked: !!_lockedCov,
    coverQuote: _normAp(p.coverQuote || (exPub && exPub.coverQuote) || ""),
    bhavImage: autoImg,
    content: _normAp(p.content),
    glossary: _normAp(p.glossary || (exPub && exPub.glossary) || ""),
    ownerEmail: p.ownerEmail || (exPub && exPub.ownerEmail) || "",
    views: Number((exPub && exPub.views) || 0),
    daad: (exPub && exPub.daad) || {},
    createdAt: exPub ? exPub.createdAt : Date.now(),
    updatedAt: Date.now()
  });
  if (exPub) {
    state.poems = state.poems.map(function(x) { return x.id === newId ? pub : x; });
  } else {
    state.poems.unshift(pub);
  }
  var _appPtMatch = (Array.isArray(state.poets) && pub.poet) ? state.poets.find(function(x) { return x && ((pub.ownerEmail && String(x.ownerEmail || x.email || "").toLowerCase().trim() === String(pub.ownerEmail).toLowerCase().trim()) || (typeof window.kcNormPoetMatchStr === "function" ? window.kcNormPoetMatchStr(x.name) === window.kcNormPoetMatchStr(pub.poet) : x.name.trim() === pub.poet.trim())); }) : null;
  var _appJobs = [cloudSaveDoc("poems", newId, pub), cloudDeleteDoc("pending_poems", id)];
  if (_appPtMatch && _appPtMatch.profileType === "reader") {
    _appPtMatch.profileType = "poet";
    if (!_appPtMatch.occupation || _appPtMatch.occupation === "साहित्य प्रेमी पाठक" || _appPtMatch.occupation === "काव्य रसिक / श्रोता") _appPtMatch.occupation = "कवि";
    _appPtMatch.updatedAt = Date.now();
    _appJobs.push(cloudSaveDoc("poets", _appPtMatch.id, _appPtMatch));
  }
  state.pendingPoems = state.pendingPoems.filter(function(x) { return x.id !== id; });
  Promise.all(_appJobs).then(function() {
    var appPoemTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(pub) : (pub.ownerEmail ? [pub.ownerEmail] : []);
    if (appPoemTgts.length) {
      pushNotification("✅ आपकी रचना स्वीकृत व प्रकाशित: “" + pub.title + "”", "आपकी रचना काव्य चौपाल पर प्रकाशित हो चुकी है — पढ़ने के लिए टैप करें।", "poem", newId, appPoemTgts);
    }
    if (!exPub) {
      pushNotification("📜 नई रचना प्रकाशित: “" + pub.title + "”", pub.poet + " (" + (pub.genre || "काव्य") + ")", "poem", newId, "");
    }
    if (_lockedCov && _lockedIsData) { setTimeout(function() { kcPersistUploadedCoverToWorkerKv(newId, _lockedCov, pub); }, 250); }
    else if (_lockedCov && _lockedCov.indexOf("https://") === 0 && typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") { setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(pub, _lockedCov); }, 350); }
    else if (!_lockedCov && typeof window.kcGenerateTrueAiBhavCover === "function") { setTimeout(function() { window.kcGenerateTrueAiBhavCover(newId, { silent: true }); }, 400); }
    renderAll(); renderAdminStudio(); showToast("रचना प्रकाशित हुई ✅");
  });
}
function rejectPendingPoem(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  state.pendingPoems = state.pendingPoems.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("pending_poems", id).then(function() { renderAll(); renderAdminStudio(); showToast("अस्वीकृत"); });
}

function approvePendingPoet(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  var pt = state.pendingPoets.find(function(x) { return x.id === id; }); if (!pt) return;
  var _ptEmAp = String(pt.ownerEmail || pt.email || "").toLowerCase().trim();
  var existing = (pt.targetPoetId && state.poets.find(function(x) { return x && x.id === pt.targetPoetId; }))
    || (_ptEmAp && state.poets.find(function(x) { return x && String(x.ownerEmail || x.email || "").toLowerCase().trim() === _ptEmAp; }))
    || state.poets.find(function(x) { return x && String(x.name || "").trim() === String(pt.name || "").trim(); });
  var tid = existing ? existing.id : ("poet_" + Date.now());
  var pub = {
    id: tid,
    name: pt.name,
    profileType: (pt.profileType === "reader" || pt.profileType === "poet") ? pt.profileType : ((existing && existing.profileType) || "poet"),
    ownerEmail: (pt.ownerEmail || (existing && existing.ownerEmail) || "").toLowerCase().trim(),
    mobile: pt.mobile || (existing && existing.mobile) || "",
    birth: pt.birth || (existing && existing.birth) || "",
    death: pt.death || (existing && existing.death) || "",
    birthPlace: pt.birthPlace || (existing && existing.birthPlace) || "",
    birthPlaceObj: pt.birthPlaceObj || (existing && existing.birthPlaceObj) || null,
    city: pt.city || (existing && existing.city) || "",
    cityObj: pt.cityObj || (existing && existing.cityObj) || null,
    education: pt.education || (existing && existing.education) || "",
    occupation: pt.occupation || (existing && existing.occupation) || "",
    mainGenres: pt.mainGenres || (existing && existing.mainGenres) || "",
    publications: pt.publications || (existing && existing.publications) || "",
    awards: pt.awards || (existing && existing.awards) || "",
    quote: pt.quote || (existing && existing.quote) || "",
    special: pt.special || (existing && existing.special) || "",
    photo: pt._photoExplicitlyCleared ? "" : (pt.photo || (existing && existing.photo) || ""),
    _photoExplicitlyCleared: !!pt._photoExplicitlyCleared,
    bio: pt.bio || (existing && existing.bio) || "",
    views: Number((existing && existing.views) || pt.views || 0),
    joinedAt: Number((existing && (existing.joinedAt || existing.createdAt)) || pt.joinedAt || pt.submittedAt || Date.now()),
    createdAt: Number((existing && existing.createdAt) || pt.createdAt || pt.submittedAt || Date.now()),
    updatedAt: Date.now(),
    hideViews: !!(pt.hideViews !== undefined ? pt.hideViews : (existing && existing.hideViews))
  };
  if (existing) state.poets = state.poets.map(function(x) { return x.id === tid ? pub : x; }); else state.poets.push(pub);
  state.pendingPoets = state.pendingPoets.filter(function(x) { return x.id !== id; });
  if (typeof window.kcInvalidateRankingCache === "function") window.kcInvalidateRankingCache();
  syncPoetToLinkedAdmin(pub);
  Promise.all([cloudSaveDoc("poets", tid, pub), cloudDeleteDoc("pending_poets", id)]).then(function() {
    var appPoetTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(pub) : (pub.ownerEmail ? [pub.ownerEmail] : []);
    if (appPoetTgts.length) {
      pushNotification("आपकी कवि प्रोफ़ाइल स्वीकृत हुई ✅", pub.name + " जी, आपकी प्रोफ़ाइल व चित्र काव्य चौपाल पर प्रकाशित हो चुके हैं।", "poet_profile", pub.name, appPoetTgts);
    }
    renderAll(); renderAdminStudio(); showToast("कवि प्रोफ़ाइल प्रकाशित हुई ✅");
  });
}
function rejectPendingPoet(id) {
  if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }
  state.pendingPoets = state.pendingPoets.filter(function(x) { return x.id !== id; });
  cloudDeleteDoc("pending_poets", id).then(function() { renderAll(); renderAdminStudio(); showToast("अस्वीकृत"); });
}

var HINDI_RIDDLES = [
  { q: "“रहिमन पानी राखिए, बिन पानी सब सून। पानी गए न ऊबरै, _____ मानुस चून॥”", opts: ["मोती", "हीरा", "सोना", "काया"], ans: 0, note: "रहीम दास जी का प्रसिद्ध दोहा: 'मोती, मानुस, चून'।" },
  { q: "‘दोहा’ छंद के विषम चरणों में कितनी मात्राएँ होती हैं?", opts: ["11 मात्राएँ", "13 मात्राएँ", "16 मात्राएँ", "12 मात्राएँ"], ans: 1, note: "दोहा के विषम चरणों में 13 और सम चरणों में 11 मात्राएँ होती हैं।" }
];
/* [v217 ZERO-OVERWRITE]: Retired legacy renderDailyRiddle() — single canonical owner: 04b-chhand-mukt-riddles-jayanti.js */
function answerDailyRiddle(idx) { state.riddleAnswered = idx; renderDailyRiddle(); }
/* [v217 ZERO-OVERWRITE]: Retired legacy nextDailyRiddle() — single canonical owner: 04b-chhand-mukt-riddles-jayanti.js */

var chhandHubTab = "ganak";
var openDropTapIds = {};
var filterChhandId = "";

var MATRIK_CHHAND_DATA = [
  {
    id: "m_doha",
    name: "दोहा (अर्द्धसम मात्रिक)",
    sub: "विषम चरण 13 + सम चरण 11 = 24 मात्रा • अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २)",
    def: "दोहा अर्द्धसम मात्रिक छंद है। इसके विषम चरणों (प्रथम व तृतीय) में 13-13 और सम चरणों (द्वितीय व चतुर्थ) में 11-11 मात्राएँ होती हैं। दल के भीतर 13 और 11 पर यति होती है।",
    rule: "• विषम चरण (1 व 3): 13-13 मात्राएँ; सम चरण (2 व 4): 11-11 मात्राएँ।\n• मापनी/लय: सम चरण के अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २) और दोनों दलों में समतुकांतता (तुक)।",
    workLabel: "मात्रा गणना उदाहरण (13 + 11)",
    workText: "रहिमन धागा प्रेम का, मत तोरौ चटकाय।\nर(1)हि(1)म(1)न(1) धा(2)गा(2) प्रे(2)म(1) का(2) = 13 • म(1)त(1) तो(2)रौ(2) च(1)ट(1)का(2)य(1) = 11",
    moreEx: [
      "बड़ा हुआ तो क्या हुआ, जैसे पेड़ खजूर।\nपंथी को छाया नहीं, फल लागैं अति दूर।।",
      "ऐसी बानी बोलिए, मन का आपा खोय।\nऔरन को सीतल करै, आपहुँ सीतल होय॥"
    ]
  },
  {
    id: "m_soratha",
    name: "सोरठा (अर्द्धसम मात्रिक)",
    sub: "विषम चरण 11 + सम चरण 13 = 24 मात्रा • दोहा का प्रतिलोम रूप",
    def: "सोरठा अर्द्धसम मात्रिक छंद है जो दोहा का उलटा रूप माना जाता है। इसके विषम चरणों (1 व 3) में 11-11 और सम चरणों (2 व 4) में 13-13 मात्राएँ होती हैं।",
    rule: "• विषम चरण (1 व 3): 11-11 मात्राएँ; सम चरण (2 व 4): 13-13 मात्राएँ।\n• दोहा से मुख्य अंतर: दोहा में 13+11 होता है जबकि सोरठा में 11+13; प्रायः विषम चरणों के अंत में तुक मिलती है।",
    workLabel: "मात्रा गणना उदाहरण (11 + 13)",
    workText: "जो सुमिरत सिधि होइ, गन नायक करिबर बदन।\nजो(2) सु(1)मि(1)र(1)त(1) सि(1)धि(1) हो(2)इ(1) = 11 • ग(1)न(1) ना(2)य(1)क(1) क(1)रि(1)ब(1)र(1) ब(1)द(1)न(1) = 13",
    moreEx: [
      "मूक होइ वाचाल, पंगु चढ़इ गिरिवर गहन।\nजासु कृपा सु दयाल, द्रवहु सकल कलिमल दहन॥"
    ]
  },
  {
    id: "m_chaupai",
    name: "चौपाई (सम मात्रिक)",
    sub: "प्रत्येक चरण में 16 मात्राएँ • अंत में जगण (१ २ १) व तगण (२ २ १) से बचाव",
    def: "चौपाई सम मात्रिक छंद है जिसके प्रत्येक चरण में 16-16 मात्राएँ होती हैं और चरणांत में यति होती है। एक चौपाई में 4 चरण (2 तुकांत दल) होते हैं।",
    rule: "• प्रत्येक चरण में ठीक 16 मात्राएँ (दो-दो चरण प्रायः समान तुकांत होते हैं)।\n• शास्त्रीय विधान: चरणांत में जगण (१ २ १) या तगण (२ २ १) से बचें।",
    workLabel: "मात्रा गणना उदाहरण (16 मात्रा)",
    workText: "बंदउँ गुरु पद पदुम परागा।\nबं(2)द(1)उँ(1) गु(1)रु(1) प(1)द(1) प(1)दु(1)म(1) प(1)रा(2)गा(2) = 16",
    moreEx: [
      "सुरुचि सुबास सरस अनुरागा।",
      "मंगल भवन अमंगल हारी। द्रवहु सुदसरथ अजिर बिहारी।।"
    ]
  },
  {
    id: "m_chaupai_hindi",
    name: "हिंदी चौपाई (सम मात्रिक)",
    sub: "15 मात्रा प्रति चरण • अंत में गुरु-लघु (२ १)",
    def: "आधुनिक हिंदी छंद-शास्त्र में 15 मात्राओं वाली 'हिंदी चौपाई' का भी विधान मिलता है, जिसके चरणांत में प्रायः गुरु-लघु (२ १) आता है।",
    rule: "• प्रत्येक चरण में 15 मात्राएँ।\n• चरणांत में प्रायः गुरु-लघु (२ १) की लय।",
    workLabel: "मात्रा गणना उदाहरण (15 मात्रा)",
    workText: "करहु कृपा रघुनायक जान।\nहरहु सकल दुख दीन निदान॥",
    moreEx: ["सफल करहु मम जीवन गान।"]
  },
  {
    id: "m_arill",
    name: "अरिल्ल (सम मात्रिक)",
    sub: "16 मात्रा प्रति चरण • 11 पर यति व जगणांत/भगणांत लय",
    def: "अरिल्ल 16 मात्राओं का सम मात्रिक छंद है जिसमें 11 मात्राओं पर यति और चरणांत में जगण (१ २ १) या भगण (२ १ १) की लय मिलती है।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ (11 मात्रा पर यति)।\n• चरणांत में जगण (१ २ १) या भगण (२ १ १) का प्रयोग।",
    workLabel: "मात्रा गणना उदाहरण (16 मात्रा)",
    workText: "प्रात समय रघुबर उठि जाई।\n16 मात्रा • 11 मात्रा पर यति",
    moreEx: ["सकल लोक में कीर्ति छवाई।"]
  },
  {
    id: "m_rola",
    name: "रोला (सम मात्रिक)",
    sub: "24 मात्राएँ • 11 व 13 पर यति",
    def: "रोला सम मात्रिक छंद है जिसकी प्रत्येक पंक्ति में 24-24 मात्राएँ होती हैं तथा 11वीं और 13वीं मात्रा पर यति होती है।",
    rule: "• प्रत्येक पंक्ति में कुल 24 मात्राएँ (11 + 13 पर यति)।\n• दो-दो पंक्तियों की तुक मिलना आवश्यक।",
    workLabel: "मात्रा गणना उदाहरण (11 + 13 = 24)",
    workText: "नीलांबर परिधान, हरित पट पर सुंदर है।\nनी(2)लां(2)ब(1)र(1) प(1)रि(1)धा(2)न(1) = 11 • ह(1)रि(1)त(1) प(1)ट(1) प(1)र(1) सुं(2)द(1)र(1) है(2) = 13",
    moreEx: ["सूर्य-चंद्र युग मुकुट, मेखला रत्नाकर है।"]
  },
  {
    id: "m_gitika",
    name: "गीतिका (सम मात्रिक)",
    sub: "26 मात्राएँ • 14 व 12 पर यति • अंत में लघु-गुरु (१ २)",
    def: "गीतिका सम मात्रिक छंद है जिसमें प्रत्येक चरण में 26 मात्राएँ होती हैं और 14 तथा 12 मात्राओं पर यति होती है। अंत में लघु-गुरु (१ २) होता है।",
    rule: "• प्रत्येक चरण में 26 मात्राएँ (14 + 12 पर यति)।\n• चरणांत में लघु-गुरु (१ २) का विधान।",
    workLabel: "मात्रा गणना उदाहरण (14 + 12 = 26)",
    workText: "हे प्रभो आनंददाता, ज्ञान हमको दीजिए।\n14 मात्रा + 12 मात्रा = 26 मात्रा",
    moreEx: ["शीघ्र सारे दुर्गुणों को, दूर हमसे कीजिए।"]
  },
  {
    id: "m_sargitika",
    name: "सरसी / कबीर छंद (27 मात्रा • सम मात्रिक)",
    sub: "27 मात्रा • 16 + 11 पर यति • अंत में गुरु-लघु (२ १)",
    def: "सरसी (कबीर / सुमंदर) 27 मात्राओं का सम मात्रिक छंद है जिसमें 16 और 11 मात्राओं पर यति तथा चरणांत में गुरु-लघु (२ १) का विधान होता है। (सूक्ष्म अंतर: सार छंद 28 मात्रा व अंत २२ का होता है।)",
    rule: "• प्रत्येक चरण में 27 मात्राएँ (16 + 11 पर यति)।\n• चरणांत में गुरु-लघु (२ १) अनिवार्य।",
    workLabel: "मात्रा गणना उदाहरण (16 + 11 = 27)",
    workText: "सत्य अहिंसा करुणा का पथ, लाता नित्य प्रकाश।\nप्रेम सुधा रस बरसे जग में, मन में उगे हुलास॥\n16 मात्रा + 11 मात्रा = 27 मात्रा",
    moreEx: ["नव विहान की स्वर्ण किरण से, होता मधुर विकास।"]
  },
  {
    id: "m_harigitika",
    name: "हरिगीतिका (सम मात्रिक)",
    sub: "28 मात्राएँ • 16 व 12 पर यति • अंत में लघु-गुरु (१ २)",
    def: "हरिगीतिका सम मात्रिक छंद है जिसके प्रत्येक चरण में 28 मात्राएँ होती हैं और 16 व 12 मात्राओं पर यति होती है। अंत में लघु-गुरु (१ २) होता है।",
    rule: "• प्रत्येक चरण में 28 मात्राएँ (16 + 12 पर यति)।\n• चरणांत में लघु-गुरु (१ २) का विधान।",
    workLabel: "मात्रा गणना उदाहरण (16 + 12 = 28)",
    workText: "कहते हुए यूँ उत्तरा के नेत्र जल से भर गए।\n16 मात्रा पर प्रथम यति + 12 मात्रा पर द्वितीय यति = 28 मात्रा",
    moreEx: ["हरि शरण प्राणी जे भये कहु, है तिन्हे भव भीतिका।"]
  },
  {
    id: "m_ullala",
    name: "उल्लाला (अर्द्धसम मात्रिक)",
    sub: "15 + 13 = 28 मात्रा (या 13 + 13 = 26 मात्रा)",
    def: "उल्लाला अर्द्धसम मात्रिक छंद है जिसके विषम चरण में 15 और सम चरण में 13 मात्राएँ (कुल 28) होती हैं; कुछ ग्रंथों में 13+13 (26) का भेद भी मिलता है।",
    rule: "• विषम चरण: 15 मात्रा; सम चरण: 13 मात्रा (कुल 28)।\n• अथवा सम मात्रिक रूप में 13 + 13 = 26 मात्रा।",
    workLabel: "मात्रा गणना उदाहरण (15 + 13 = 28)",
    workText: "करते अभिषेक पयोद हैं, बलिहारी इस वेष की।\n15 मात्रा + 13 मात्रा = 28 मात्रा",
    moreEx: ["हे शरणदायिनी देवि तू, करती सब का त्राण है।"]
  },
  {
    id: "m_barvai",
    name: "बरवै (अर्द्धसम मात्रिक)",
    sub: "12 + 7 = 19 मात्रा • सम चरणांत में जगण (१ २ १)",
    def: "बरवै अर्द्धसम मात्रिक छंद है जिसके विषम चरणों (1 व 3) में 12-12 और सम चरणों (2 व 4) में 7-7 मात्राएँ होती हैं।",
    rule: "• विषम चरण (1, 3): 12 मात्राएँ; सम चरण (2, 4): 7 मात्राएँ।\n• सम चरणांत में प्रायः जगण (१ २ १) आता है।",
    workLabel: "मात्रा गणना उदाहरण (12 + 7)",
    workText: "वाम अंग सिव सोभित, सिवा उदार।\nसरद सुवारिद में जनु, तड़ित बिहार॥",
    moreEx: ["चंपक हरवा अँग मिलि, अधिक सुहाय।\nजानि परै सिय हियरे, जब कुम्हिलाय॥"]
  },
  {
    id: "m_kundaliya",
    name: "कुण्डलिया (विषम संयुक्त मात्रिक)",
    sub: "6 चरण • दोहा (13+11) + रोला (24×4)",
    def: "कुण्डलिया विषम मात्रिक छंद है जो दोहा और रोला के मेल से बनता है। इसमें 6 चरण होते हैं और दोहे का अंतिम चरण रोले का प्रथम चरण बनता है।",
    rule: "• आरंभ की 2 पंक्तियाँ दोहा (13+11), अंतिम 4 पंक्तियाँ रोला (24 मात्रा)।\n• जिस शब्द से शुरू हो, उसी से समाप्त हो।",
    workLabel: "संरचना उदाहरण (दोहा-रोला मेल)",
    workText: "लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥\nतहाँ बचावै अंग, झपटि कुत्ता कँह मारै।\nदुश्मन दावागीर, होयँ तिनहूँ को झारै॥\nकह गिरिधर कविराय, सुनो हो धूर के’ बाठी।\nसब हथियार न छाँड़ि, हाथ महँ लीजै लाठी॥",
    moreEx: ["लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥"]
  },
  {
    id: "m_chhappay",
    name: "छप्पय (विषम संयुक्त मात्रिक)",
    sub: "6 चरण • 4 रोला (24) + 2 उल्लाला (28 या 15+13)",
    def: "छप्पय विषम मात्रिक छंद है जो रोला और उल्लाला के संयोग से बनता है। कुण्डलिया से इसका मुख्य अंतर यह है कि इसमें रोला के बाद उल्लाला जुड़ता है।",
    rule: "• प्रथम 4 पंक्तियाँ रोला (24 मात्रा) की और अंतिम 2 पंक्तियाँ उल्लाला की।",
    workLabel: "संरचना उदाहरण (रोला + उल्लाला)",
    workText: "नीलाम्बर परिधान हरित पट पर सुन्दर है,\nसूर्य-चन्द्र युग मुकुट मेखला रत्नाकर है।\nनदियाँ प्रेम प्रवाह फूल तारे मण्डन हैं,\nबन्दीजन खगवृन्द शेषफन सिंहासन है।\nकरते अभिषेक पयोद हैं, बलिहारी इस वेष की।\nहे मातृभूमि! तू सत्य ही, सगुण मूर्ति सर्वेश की॥",
    moreEx: ["करते अभिषेक पयोद हैं, बलिहारी इस वेष की।\nहे मातृभूमि! तू सत्य ही, सगुण मूर्ति सर्वेश की॥"]
  }
  ,{
    id: "m_panchchamar",
    name: "पञ्चचामर छंद (सम मात्रिक / वर्णिक लय)",
    sub: "24 मात्रा • मापनी: १२१२ १२१२ १२१२ १२१२ (जगण-रगण-जगण-रगण-जगण-गुरु)",
    def: "पञ्चचामर अत्यंत ओजस्वी और गेय छंद है। इसके प्रत्येक चरण में 16 वर्ण (24 मात्राएँ) होते हैं और मापनी 'लघु-गुरु (१ २)' के एकांतर क्रम '१२१२ १२१२ १२१२ १२१२' पर चलती है।",
    rule: "• कुल मात्राएँ: 24 मात्रा प्रति चरण (16 वर्ण)।\n• मापनी: १२१२ १२१२ १२१२ १२१२ (8 बार लघु-गुरु का नियमित क्रम)।",
    workLabel: "मापनी व लय उदाहरण (१२१२ × 4)",
    workText: "प्रचण्ड दण्ड मण्डितं, सुशोभितं जगत्पतिम्।\n१ २ १ २  १ २ १ २  १ २ १ २  १ २ १ २ = 24 मात्रा",
    moreEx: ["नमो नमो महेश्वरं, परात्परं चिदम्बरम्।"]
  },
  {
    id: "m_padpadakulak",
    name: "पदपादाकुलक / पादाकुलक (सम मात्रिक)",
    sub: "प्रत्येक चरण में 16 मात्राएँ • मापनी: ४ + ४ + ४ + ४ चौकल",
    def: "पादाकुलक 16 मात्राओं का सम मात्रिक छंद है जिसमें चार-चार मात्राओं की चार चौकलों (4+4+4+4) की मधुर संगीतात्मक गति होती है।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ (4 + 4 + 4 + 4 चौकल यति)।\n• चौपाई से सूक्ष्म अंतर: इसमें चौकल-चौकल की स्पष्ट ताल-गति प्रमुख होती है।",
    workLabel: "मापनी उदाहरण (4 + 4 + 4 + 4)",
    workText: "जय जय भारत देश महाना।\nसत्य सनातन धर्म निधाना॥",
    moreEx: ["करुणा सागर रूप सुहाना।"]
  },
  {
    id: "m_vidhata",
    name: "विधाता छंद (सम मात्रिक)",
    sub: "प्रत्येक चरण में 20 मात्राएँ • 10 + 10 पर यति • अंत में दो गुरु (२ २)",
    def: "विधाता 20 मात्राओं का लयबद्ध सम मात्रिक छंद है जिसमें 10 और 10 मात्राओं पर यति होती है तथा चरण के अंत में दो गुरु (२ २) आते हैं।",
    rule: "• प्रत्येक चरण में 20 मात्राएँ (10 + 10 पर यति)।\n• चरणांत में दो गुरु (२ २) का विधान।",
    workLabel: "मात्रा व यति उदाहरण (10 + 10 = 20)",
    workText: "जग के पालनहार विधाता, करुणा सागर दीनदयाला।\n10 मात्रा + 10 मात्रा = 20 मात्रा (अंत में २ २)",
    moreEx: ["मन मंदिर में दीप जला दो, मिट जाए सब तिमिर कसाला।"]
  },
  {
    id: "m_tomar",
    name: "तोमर छंद (सम मात्रिक)",
    sub: "प्रत्येक चरण में 12 मात्राएँ • अंत में गुरु-लघु (२ १)",
    def: "तोमर 12 मात्राओं का लघु व ओजपूर्ण सम मात्रिक छंद है, जिसके प्रत्येक चरण में 12 मात्राएँ और अंत में गुरु-लघु (२ १) का विन्यास होता है।",
    rule: "• प्रत्येक चरण में 12 मात्राएँ।\n• चरणांत में गुरु-लघु (२ १) अनिवार्य।",
    workLabel: "मात्रा गणना उदाहरण (12 मात्रा)",
    workText: "तब चले बाण कराल।\nत(1)ब(1) च(1)ले(2) बा(2)ण(1) क(1)रा(2)ल(1) = 12 मात्रा (अंत में २ १)",
    moreEx: ["तब उठे बाण विशाल।"]
  },
  {
    id: "m_manav",
    name: "मानव / हीर छंद (सम मात्रिक)",
    sub: "मानव: 14 मात्रा (8+6 यति, अंत २१) • हीर: 23 मात्रा (6+6+6+5, अंत २११)",
    def: "मानव छंद के प्रत्येक चरण में 14 मात्राएँ (8+6 पर यति, अंत में गुरु-लघु २१) तथा हीर छंद के प्रत्येक चरण में 23 मात्राएँ (6+6+6+5 यति, अंत में भगण २११) होती हैं।",
    rule: "• मानव छंद: 14 मात्रा (8 + 6 यति, अंत में २ १)।\n• हीर छंद: 23 मात्रा (6 + 6 + 6 + 5 यति, अंत में २ १ १)।",
    workLabel: "मापनी उदाहरण",
    workText: "नेह दीप उर, ज्योति जगा।\nप्रेम भाव भर, गीत सुना॥",
    moreEx: ["सत्य पंथ पर, कदम बढ़ा।"]
  },
  {
    id: "m_chaupaiya",
    name: "चौपैया छंद (30 मात्रा • सम मात्रिक)",
    sub: "प्रत्येक चरण में 30 मात्राएँ • 10 + 8 + 12 पर यति • अंत में गुरु (२)",
    def: "चौपैया 30 मात्राओं का दीर्घ सम मात्रिक छंद है जिसमें 10, 8 और 12 मात्राओं पर यति होती है तथा चरण के अंत में गुरु (२) का विधान रहता है।",
    rule: "• प्रत्येक चरण में 30 मात्राएँ (10 + 8 + 12 पर यति)।\n• चरणांत में गुरु (२) होना आवश्यक है।",
    workLabel: "मापनी उदाहरण (10 + 8 + 12 = 30)",
    workText: "पावन भारत माँ, सदा सुहावन, उर में नव दीप जले।\nकरुणा के सागर, दया निधाना, मन के सब शोक हरे॥",
    moreEx: ["मंगल के दाता, सुखद विधाता, सबके दुख दूर करे।"]
  },
  {
    id: "m_ghazal_hazaj",
    name: "बह्र-ए-हज़ज मुसम्मन सालिम (उर्दू / हिंदी ग़ज़ल बहर)",
    sub: "मापनी: १२२२ १२२२ १२२२ १२२२ (मफ़ाईलुन × 4 = 28 मात्रा)",
    def: "ग़ज़ल की सर्वाधिक प्रचलित और मधुर बहरों में से एक 'बह्र-ए-हज़ज मुसम्मन सालिम' में चार बार 'मफ़ाईलुन (१२२२)' की आवृत्ति होती है।",
    rule: "• मापनी: १२२२  १२२२  १२२२  १२२२ (मफ़ाईलुन मफ़ाईलुन मफ़ाईलुन मफ़ाईलुन)।\n• कुल 16 वर्ण व 28 मात्राएँ प्रति मिसरा।",
    workLabel: "मापनी उदाहरण (१२२२ × 4)",
    workText: "तुम्हारी याद के दीपक जलाकर रात भर बैठे।\n१ २ २ २  १ २ २ २  १ २ २ २  १ २ २ २ = 28 मात्रा",
    moreEx: ["सितारों से तुम्हारी बात करने को तरसते हैं।"]
  },
  {
    id: "m_ghazal_ramal",
    name: "बह्र-ए-रमल मुसम्मन महज़ूफ़ (उर्दू / हिंदी ग़ज़ल बहर)",
    sub: "मापनी: २१२२ २१२२ २१२२ २१२ (फ़ाइलातुन × 3 + फ़ाइलुन = 26 मात्रा)",
    def: "ग़ज़ल की अत्यंत लोकप्रिय बहर 'रमल मुसम्मन महज़ूफ़' की मापनी '२१२२ २१२२ २१२२ २१२' होती है।",
    rule: "• मापनी: २१२२  २१२२  २१२२  २१२ (फ़ाइलातुन फ़ाइलातुन फ़ाइलातुन फ़ाइलुन)।\n• कुल 15 वर्ण व 26 मात्राएँ प्रति मिसरा।",
    workLabel: "मापनी उदाहरण (२१२२ × 3 + २१२)",
    workText: "ज़िंदगी की राह में हर मोड़ पर तुम साथ हो।\n२ १ २ २  २ १ २ २  २ १ २ २  २ १ २ = 26 मात्रा",
    moreEx: ["धूप हो या छाँव हो हर हाल में विश्वास हो।"]
  },
  {
    id: "m_ghazal_mutaqarib",
    name: "बह्र-ए-मुतक़ारिब मुसम्मन सालिम (उर्दू / हिंदी ग़ज़ल बहर)",
    sub: "मापनी: १२२ १२२ १२२ १२२ (फ़ऊलुन × 4 = 20 मात्रा)",
    def: "ओज व लयपूर्ण छोटी बहर 'मुतक़ारिब मुसम्मन सालिम' में चार बार 'फ़ऊलुन (१२२)' की आवृत्ति होती है।",
    rule: "• मापनी: १२२  १२२  १२२  १२२ (फ़ऊलुन फ़ऊलुन फ़ऊलुन फ़ऊलुन)।\n• कुल 12 वर्ण व 20 मात्राएँ प्रति मिसरा।",
    workLabel: "मापनी उदाहरण (१२२ × 4)",
    workText: "चलो दीप बनकर जलाएँ उजाला।\n१ २ २  १ २ २  १ २ २  १ २ २ = 20 मात्रा",
    moreEx: ["मिटेगा अँधेरा, खिलेगा सवेरा।"]
  }
  ,{
    id: "m_roopmala",
    maapniType: "maapni_mukt",
    name: "रूपमाला / मदन छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)",
    sub: "24 मात्रा • 14 + 10 पर यति • आदि व अंत में गुरु-लघु (२ १)",
    def: "रूपमाला (मदन) 24 मात्राओं का सम मात्रिक छंद है जिसमें 14 और 10 मात्राओं पर यति तथा चरण के प्रारंभ व अंत में गुरु-लघु (२ १) का विधान रहता है।",
    rule: "• प्रत्येक चरण में 24 मात्राएँ (14 + 10 पर यति)।\n• प्रारंभ व अंत में गुरु-लघु (२ १) का विधान।",
    workLabel: "मात्रा व यति उदाहरण (14 + 10 = 24)",
    workText: "देह दलदल में फँसे हैं, साधना के पाँव।\n14 मात्रा + 10 मात्रा = 24 मात्रा",
    moreEx: ["दूर काफ़ी दूर लगता, साँवरे का गाँव।"]
  },
  {
    id: "m_muktamani",
    maapniType: "maapni_mukt",
    name: "मुक्तामणि छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)",
    sub: "25 मात्रा • 13 + 12 पर यति • अंत में दो गुरु (२ २)",
    def: "मुक्तामणि 25 मात्राओं का सम मात्रिक छंद है जिसमें 13 और 12 मात्राओं पर यति (13 पर लघु-गुरु १२ और अंत में दो गुरु २२) होती है।",
    rule: "• प्रत्येक चरण में 25 मात्राएँ (13 + 12 पर यति)।\n• अंत में दो गुरु (२ २) अनिवार्य।",
    workLabel: "मात्रा व यति उदाहरण (13 + 12 = 25)",
    workText: "विनयशील संवाद में, भीतर बड़ा घमण्डी।\n13 मात्रा + 12 मात्रा = 25 मात्रा",
    moreEx: ["सत्य मार्ग पर चल रहा, बनकर वही अखंडी।"]
  },
  {
    id: "m_gaganangana",
    maapniType: "maapni_mukt",
    name: "गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)",
    sub: "25 मात्रा • 16 + 9 पर यति • अंत में रगण (२ १ २)",
    def: "गगनांगना 25 मात्राओं का सम मात्रिक छंद है जिसमें 16 और 9 मात्राओं पर यति तथा चरणांत में रगण (२ १ २) होता है।",
    rule: "• प्रत्येक चरण में 25 मात्राएँ (16 + 9 पर यति)।\n• चरणांत में गुरु-लघु-गुरु (२ १ २) का विन्यास।",
    workLabel: "मात्रा व यति उदाहरण (16 + 9 = 25)",
    workText: "कब आओगी फिर आँगन की, तुलसी बूझती।\n16 मात्रा + 9 मात्रा = 25 मात्रा",
    moreEx: ["किस-किस को कैसे समझाऊँ, युक्ति न सूझती।"]
  },
  {
    id: "m_tatank",
    maapniType: "maapni_mukt",
    name: "ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)",
    sub: "30 मात्रा • 16 + 14 पर यति • अंत में तीन गुरु (२ २ २)",
    def: "ताटंक 30 मात्राओं का ओजपूर्ण सम मात्रिक छंद है जिसमें 16 और 14 मात्राओं पर यति और अंत में तीन गुरु (२ २ २) आते हैं।",
    rule: "• प्रत्येक चरण में 30 मात्राएँ (16 + 14 पर यति)।\n• चरणांत में तीन गुरु (२ २ २) अनिवार्य।",
    workLabel: "मात्रा व यति उदाहरण (16 + 14 = 30)",
    workText: "तिनके-तिनके बीन-बीन जब, पर्ण कुटी बन पायेगी।\n16 मात्रा + 14 मात्रा = 30 मात्रा (अंत में २२२)",
    moreEx: ["तो छल से कोई सूर्पणखा, आग लगाने आयेगी।"]
  },
  {
    id: "m_kukubh_lavani",
    maapniType: "maapni_mukt",
    name: "कुकुभ एवं लावणी छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)",
    sub: "30 मात्रा • 16 + 14 पर यति • कुकुभ अंत में २२, लावणी अंत स्वैच्छिक",
    def: "30 मात्राओं (16 + 14 यति) के चरणांत में यदि दो गुरु (२ २) हों तो 'कुकुभ छंद' और अंत की मात्रा स्वैच्छिक हो तो लोकप्रसिद्ध 'लावणी छंद' बनता है।",
    rule: "• प्रत्येक चरण में 30 मात्राएँ (16 + 14 पर यति)।\n• कुकुभ: चरणांत में दो गुरु (२ २); लावणी: चरणांत स्वैच्छिक।",
    workLabel: "मात्रा व यति उदाहरण (16 + 14 = 30)",
    workText: "भारत माता के चरणों में, जीवन सुमन चढ़ाएँ हम।\n16 मात्रा + 14 मात्रा = 30 मात्रा",
    moreEx: ["जन-जन के मन में नवचेतन, का नवदीप जलाएँ हम।"]
  },
  {
    id: "m_veer_aalha",
    maapniType: "maapni_mukt",
    name: "वीर / आल्हा छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा)",
    sub: "31 मात्रा • 16 + 15 पर यति • अंत में गुरु-लघु (२ १)",
    def: "वीर या आल्हा 31 मात्राओं का अत्यधिक ओजस्वी और वीररस प्रधान सम मात्रिक छंद है जिसमें 16 और 15 मात्राओं पर यति तथा अंत में गुरु-लघु (२ १) होता है।",
    rule: "• प्रत्येक चरण में 31 मात्राएँ (16 + 15 पर यति)।\n• चरणांत में गुरु-लघु (२ १) अनिवार्य।",
    workLabel: "मात्रा व यति उदाहरण (16 + 15 = 31)",
    workText: "सुमिरि भवानी जगदंबा को, श्री शारद के चरन मनाय।\n16 मात्रा + 15 मात्रा = 31 मात्रा",
    moreEx: ["आदि शारदा तुमको ध्यावौं, माता कंठ विराजौ आय।"]
  },
  {
    id: "m_dohi",
    maapniType: "maapni_mukt",
    name: "दोही छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 15 + 11)",
    sub: "विषम चरण 15 + सम चरण 11 = 26 मात्रा",
    def: "दोही दोहे का एक विशिष्ट प्रकार है जिसके विषम चरणों (1 व 3) में 15-15 और सम चरणों (2 व 4) में 11-11 मात्राएँ होती हैं।",
    rule: "• विषम चरण: 15 मात्रा; सम चरण: 11 मात्रा (कुल 26 मात्रा)।\n• सम चरणांत में गुरु-लघु (२ १) और तुक।",
    workLabel: "मात्रा उदाहरण (15 + 11 = 26)",
    workText: "प्रिय पतिया लिख-लिख थक चुकी, मिला न उत्तर कोय।\n15 मात्रा + 11 मात्रा = 26 मात्रा",
    moreEx: ["सखि! सोचो अब मैं क्या करूँ, सूझे राह न कोय।"]
  },
  {
    id: "m_shrigitika",
    maapniType: "maapni_yukt",
    name: "श्रीगीतिका छंद (मापनी-युक्त मात्रिक • 28 मात्रा)",
    sub: "मापनी: २२१२ २२१२ २२१२ २२१२ (28 मात्रा • 16+12 यति)",
    def: "श्रीगीतिका 28 मात्राओं का मापनी-युक्त छंद है जिसमें '२२१२' की चार नियमित आवृत्तियाँ होती हैं।",
    rule: "• मापनी: २२१२  २२१२  २२१२  २२१२ = 28 मात्रा (16 + 12 यति)।\n• हरिगीतिका (११२१२ × 4) और श्रीगीतिका (२२१२ × 4) के मेल से मिश्रितगीतिका बनती है।",
    workLabel: "मापनी उदाहरण (२२१२ × 4)",
    workText: "संसार के कल्याण का नवदीप नित जलता रहे।\n२ २ १ २  २ २ १ २  २ २ १ २  २ २ १ २ = 28 मात्रा",
    moreEx: ["आनंद का पीयूष ही हर प्राण में ढलता रहे।"]
  },
  {
    id: "m_paddhari",
    maapniType: "maapni_yukt",
    name: "पद्धरि छंद (मापनी-युक्त मात्रिक • 16 मात्रा)",
    sub: "मापनी: ४ + ४ + ४ + ४ चौकल (अंत में गुरु-लघु २१ या जगण १२१)",
    def: "पद्धरि 16 मात्राओं का मापनी-युक्त छंद है जिसमें चार-चार मात्राओं की चार चौकलों की नियमित चाल और चरणांत में गुरु-लघु (२ १) या जगण (१ २ १) होता है।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ (4 + 4 + 4 + 4 चौकल)।\n• चरणांत में गुरु-लघु (२ १) या जगण (१ २ १) की मधुर लय।",
    workLabel: "मापनी उदाहरण (4+4+4+4 = 16)",
    workText: "कर अपने भावों को विशाल,\nजो देखे वो होए निहाल।\n4 + 4 + 4 + 4 = 16 मात्रा",
    moreEx: ["कर अपने भावों को विशाल, जो देखे वो होए निहाल।"]
  }
  ,{
    id: "m_vijat",
    maapniType: "maapni_yukt",
    maapniPattern: "12221222",
    maapniLabel: "१२२२  १२२२ (दो यमातागा • 14 मात्रा)",
    name: "विजात छंद (मापनी-युक्त मात्रिक • 14 मात्रा)",
    sub: "मापनी: १२२२ १२२२ • 1 व 8 लघु, अंत में २२२",
    def: "विजात छंद के प्रत्येक चरण में 14 मात्राएँ होती हैं। इसकी मौलिक मापनी दो यमातागा (१२२२ १२२२) होती है; 1 व 8वीं मात्रा लघु और अंत में २२२ रहता है।",
    rule: "• मापनी: १२२२  १२२२ (कुल 14 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-हज़ज मुरब्बा सालिम।",
    workLabel: "मापनी उदाहरण (१२२२ × 2)",
    workText: "क़लम वह ही अमर होगी,\nकहन जिसकी प्रखर होगी।",
    moreEx: ["तुम्हारे नाम की माला, तुम्हारे नाम की हाला।"]
  },
  {
    id: "m_sindhu",
    maapniType: "maapni_yukt",
    maapniPattern: "122212221222",
    maapniLabel: "१२२२  १२२२  १२२२ (तीन यमातागा • 21 मात्रा)",
    name: "सिन्धु छंद (मापनी-युक्त मात्रिक • 21 मात्रा)",
    sub: "मापनी: १२२२ १२२२ १२२२ • 1, 8 व 15 लघु",
    def: "सिन्धु छंद के प्रत्येक चरण में 21 मात्राएँ होती हैं। इसमें तीन बार '१२२२' (तीन यमातागा / मुफ़ाईलुन × 3) की आवृत्ति होती है।",
    rule: "• मापनी: १२२२  १२२२  १२२२ (कुल 21 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-हज़ज मुसद्दस सालिम।",
    workLabel: "मापनी उदाहरण (१२२२ × 3)",
    workText: "पुरानी जब कहानी याद आती है,\nकिसी की याद आकर दिल दुखाती है।",
    moreEx: ["लखौ त्रय लोक महिमा सिन्धु की भारी।"]
  },
  {
    id: "m_dwividhata",
    maapniType: "maapni_yukt",
    maapniPattern: "12221222122212221222122212221222",
    maapniLabel: "१२२२ × 8 (आठ यमातागा • 56 मात्रा)",
    name: "द्विविधाता छंद (मापनी-युक्त दीर्घ मात्रिक • 56 मात्रा)",
    sub: "मापनी: १२२२ × 8 (आठ यमातागा)",
    def: "आठ बार '१२२२' (आठ यमातागा) की आवृत्ति से दीर्घ व भव्य द्विविधाता छंद बनता है।",
    rule: "• मापनी: १२२२ की 8 आवृत्तियाँ (कुल 56 मात्राएँ)।",
    workLabel: "मापनी उदाहरण",
    workText: "न जाने क्यों निठुर-सा रुष्ट रहता हूँ बहारों से, बहारें हैं बड़ी सहमी बिचारी तुम नहीं हो प्रिय!",
    moreEx: ["धुआँ है राख है केवल, न गंधाक्षत न रोली है।"]
  },
  {
    id: "m_manoram",
    maapniType: "maapni_yukt",
    maapniPattern: "21222122",
    maapniLabel: "२१२२  २१२२ (दो राजभागा • 14 मात्रा)",
    name: "मनोरम छंद (मापनी-युक्त मात्रिक • 14 मात्रा)",
    sub: "मापनी: २१२२ २१२२ • 3 व 10वीं मात्रा लघु",
    def: "मनोरम छंद के प्रत्येक चरण में 14 मात्राएँ तथा दो राजभागा (२१२२ २१२२) की मापनी होती है।",
    rule: "• मापनी: २१२२  २१२२ (14 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रमल मुरब्बा सालिम।",
    workLabel: "मापनी उदाहरण (२१२२ × 2)",
    workText: "मैं चलो सपने सजा दूँ,\nतुम कहो तो गीत गा दूँ।",
    moreEx: ["उलझनें पूजालयों में, शांति है शौचालयों में।"]
  },
  {
    id: "m_sardd_manoram",
    maapniType: "maapni_yukt",
    maapniPattern: "212221222122",
    maapniLabel: "२१२२  २१२२  २१२२ (तीन राजभागा • 21 मात्रा)",
    name: "सार्द्ध मनोरम / लौकिक छंद (मापनी-युक्त • 21 मात्रा)",
    sub: "मापनी: २१२२ २१२२ २१२२ (तीन राजभागा)",
    def: "तीन बार '२१२२' (तीन राजभागा / फ़ाइलातुन × 3) की आवृत्ति से सार्द्ध मनोरम या लौकिक छंद बनता है।",
    rule: "• मापनी: २१२२  २१२२  २१२२ (21 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रमल मुसद्दस सालिम।",
    workLabel: "मापनी उदाहरण (२१२२ × 3)",
    workText: "दर्द से रिश्ता हुआ अपना पुराना,\nक्या बिगाड़ेगा हमारा ये ज़माना।",
    moreEx: ["ये’ अँधेरे ढूँढ ही लेते हैं मुझ को।"]
  },
  {
    id: "m_dwimanoram",
    maapniType: "maapni_yukt",
    maapniPattern: "2122212221222122",
    maapniLabel: "२१२२  २१२२  २१२२  २१२२ (चार राजभागा • 28 मात्रा)",
    name: "द्विमनोरम / माधव मालती छंद (मापनी-युक्त • 28 मात्रा)",
    sub: "मापनी: २१२२ × 4 (28 मात्राएँ)",
    def: "चार बार '२१२२' (चार राजभागा / फ़ाइलातुन × 4) की आवृत्ति से द्विमनोरम (माधव मालती) छंद बनता है।",
    rule: "• मापनी: २१२२  २१२२  २१२२  २१२२ (28 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रमल मुसम्मन सालिम।",
    workLabel: "मापनी उदाहरण (२१२२ × 4)",
    workText: "दान लेना तुम कभी मत दान देना तुम हमेशा,\nमान लेना तुम कभी मत मान देना तुम हमेशा।",
    moreEx: ["कल अचानक नींद जो टूटी तो’ मैं क्या देखता हूँ।"]
  },
  {
    id: "m_madhumalati",
    maapniType: "maapni_yukt",
    maapniPattern: "22122212",
    maapniLabel: "२२१२  २२१२ (दो ताराजगा • 14 मात्रा)",
    name: "मधुमालती छंद (मापनी-युक्त • 14 मात्रा)",
    sub: "मापनी: २२१२ २२१२ (दो ताराजगा)",
    def: "दो बार '२२१२' (ताराजगा × 2 / मुस्तफ़इलुन × 2) की आवृत्ति से मधुमालती छंद (14 मात्रा) बनता है।",
    rule: "• मापनी: २२१२  २२१२ (14 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रजज़ मुरब्बा सालिम।",
    workLabel: "मापनी उदाहरण",
    workText: "माँ-बाप की सेवा करो,\nइस फ़र्ज़ से तुम मत डरो।",
    moreEx: ["ये’ नस्ले-नौ है साहिबो।"]
  },
  {
    id: "m_sardd_madhumalati",
    maapniType: "maapni_yukt",
    maapniPattern: "221222122212",
    maapniLabel: "२२१२  २२१२  २२१२ (तीन ताराजगा • 21 मात्रा)",
    name: "सार्द्ध मधुमालती छंद (मापनी-युक्त • 21 मात्रा)",
    sub: "मापनी: २२१२ × 3 (21 मात्राएँ)",
    def: "तीन बार '२२१२' (तीन ताराजगा / मुस्तफ़इलुन × 3) से सार्द्ध मधुमालती छंद बनता है।",
    rule: "• मापनी: २२१२  २२१२  २२१२ (21 मात्राएँ)।\n• उर्दू समतुल्य: बह्र-ए-रजज़ मुसद्दस सालिम।",
    workLabel: "मापनी उदाहरण",
    workText: "भगवान के घर न्याय में क्यों देर है,\nजन्मांतरण का न्याय भी अंधेर है।",
    moreEx: ["मैं वह नदी हूँ थम गया जिस का सफ़र।"]
  },
  {
    id: "m_vachik_vimoha",
    maapniType: "maapni_yukt",
    maapniPattern: "212212",
    maapniLabel: "२१२  २१२ (दो राजभा • 10 मात्रा)",
    name: "वाचिक विमोहा छंद (मापनी-युक्त वाचिक • 10 मात्रा)",
    sub: "मापनी: २१२ २१२ (दो राजभा)",
    def: "दो राजभा (२१२ २१२) की आवृत्ति से वाचिक विमोहा छंद बनता है।",
    rule: "• मापनी: २१२  २१२ (उर्दू: बह्र-ए-मुतदारिक मुरब्बा सालिम)।",
    workLabel: "उदाहरण",
    workText: "पीर सहती नदी,\nमस्त बहती नदी।",
    moreEx: []
  },
  {
    id: "m_vachik_mahalakshmi",
    maapniType: "maapni_yukt",
    maapniPattern: "212212212",
    maapniLabel: "२१२  २१२  २१२ (तीन राजभा • 15 मात्रा)",
    name: "वाचिक महालक्ष्मी छंद (मापनी-युक्त वाचिक • 15 मात्रा)",
    sub: "मापनी: २१२ २१२ २१२ (तीन राजभा)",
    def: "तीन राजभा (२१२ × 3) की आवृत्ति से वाचिक महालक्ष्मी छंद बनता है।",
    rule: "• मापनी: २१२  २१२  २१२ (उर्दू: बह्र-ए-मुतदारिक मुसद्दस सालिम)।",
    workLabel: "उदाहरण",
    workText: "ज़िंदगी की न टूटे लड़ी,\nप्यार कर ले घड़ी दो घड़ी।",
    moreEx: []
  },
  {
    id: "m_vachik_sragvini",
    maapniType: "maapni_yukt",
    maapniPattern: "212212212212",
    maapniLabel: "२१२  २१२  २१२  २१२ (चार राजभा • 20 मात्रा)",
    name: "वाचिक स्रग्विणी छंद (मापनी-युक्त वाचिक • 20 मात्रा)",
    sub: "मापनी: २१२ × 4 (चार राजभा)",
    def: "वर्णवृत्त स्रग्विणी में जब गुरु (2) के स्थान पर दो लघु (11) की वाचिक छूट ली जाती है तो वाचिक स्रग्विणी (२१२ × 4) बनता है।",
    rule: "• मापनी: २१२  २१२  २१२  २१२ (उर्दू: बह्र-ए-मुतदारिक मुसम्मन सालिम)।",
    workLabel: "उदाहरण",
    workText: "बात फिर से वही क्यों सुनाने लगे,\nभूलने में जिसे थे ज़माने लगे।",
    moreEx: []
  },
  {
    id: "m_vachik_gangodak",
    maapniType: "maapni_yukt",
    maapniPattern: "212212212212212212212212",
    maapniLabel: "२१२ × 8 (आठ राजभा • 40 मात्रा)",
    name: "वाचिक गंगोदक छंद (मापनी-युक्त वाचिक • 40 मात्रा)",
    sub: "मापनी: २१२ × 8 (आठ राजभा)",
    def: "आठ राजभा (२१२ × 8) की आवृत्ति से वाचिक गंगोदक छंद बनता है।",
    rule: "• मापनी: २१२ की 8 आवृत्तियाँ (40 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "तुमने’ मंदिर रचा तुमने’ मस्जिद रची, खींच दी बीच में एक दीवार भी।",
    moreEx: []
  },
  {
    id: "m_vachik_somraji",
    maapniType: "maapni_yukt",
    maapniPattern: "122122",
    maapniLabel: "१२२  १२२ (दो यमाता • 10 मात्रा)",
    name: "वाचिक सोमराजी छंद (मापनी-युक्त वाचिक • 10 मात्रा)",
    sub: "मापनी: १२२ १२२ (दो यमाता)",
    def: "दो यमाता (१२२ १२२) की आवृत्ति से वाचिक सोमराजी छंद बनता है।",
    rule: "• मापनी: १२२  १२२ (उर्दू: बह्र-ए-मुतक़ारिब मुरब्बा सालिम)।",
    workLabel: "उदाहरण",
    workText: "लगे खूब मेले,\nमगर हम अकेले।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_somraji",
    maapniType: "maapni_yukt",
    maapniPattern: "122122122",
    maapniLabel: "१२२  १२२  १२२ (तीन यमाता • 15 मात्रा)",
    name: "वाचिक सार्द्ध सोमराजी छंद (मापनी-युक्त वाचिक • 15 मात्रा)",
    sub: "मापनी: १२२ × 3 (तीन यमाता)",
    def: "तीन यमाता (१२२ × 3) की आवृत्ति से वाचिक सार्द्ध सोमराजी छंद बनता है।",
    rule: "• मापनी: १२२  १२२  १२२ (उर्दू: बह्र-ए-मुतक़ारिब मुसद्दस सालिम)।",
    workLabel: "उदाहरण",
    workText: "सँभलकर सदा वह चला है,\nवही फिर गया क्यों छला है।",
    moreEx: []
  },
  {
    id: "m_vachik_bhujangprayat",
    maapniType: "maapni_yukt",
    maapniPattern: "122122122122",
    maapniLabel: "१२२  १२२  १२२  १२२ (चार यमाता • 20 मात्रा)",
    name: "वाचिक भुजंगप्रयात छंद (मापनी-युक्त वाचिक • 20 मात्रा)",
    sub: "मापनी: १२२ × 4 (चार यमाता)",
    def: "चार यमाता (१२२ × 4) की वाचिक आवृत्ति से वाचिक भुजंगप्रयात छंद बनता है।",
    rule: "• मापनी: १२२  १२२  १२२  १२२ (उर्दू: बह्र-ए-मुतक़ारिब मुसम्मन सालिम)।",
    workLabel: "उदाहरण",
    workText: "ये' दरवाज़ा’ खोलें तो' खुलता नहीं है,\nइसे तोड़ने का जतन कर रहा हूँ।",
    moreEx: []
  },
  {
    id: "m_vachik_mahabhujangprayat",
    maapniType: "maapni_yukt",
    maapniPattern: "122122122122122122122122",
    maapniLabel: "१२२ × 8 (आठ यमाता • 40 मात्रा)",
    name: "वाचिक महाभुजंगप्रयात छंद (मापनी-युक्त वाचिक • 40 मात्रा)",
    sub: "मापनी: १२२ × 8 (आठ यमाता)",
    def: "आठ यमाता (१२२ × 8) की आवृत्ति से वाचिक महाभुजंगप्रयात छंद बनता है।",
    rule: "• मापनी: १२२ की 8 आवृत्तियाँ (40 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "दया के सहारे तुम्हारे खड़े हैं, तुम्हीं तो सुनोगी हमारी कहानी।",
    moreEx: []
  },
  {
    id: "m_vachik_sanyut",
    maapniType: "maapni_yukt",
    maapniPattern: "1121211212",
    maapniLabel: "११२१२  ११२१२ (दो सलगालगा • 14 मात्रा)",
    name: "वाचिक संयुत / संयुक्ता छंद (मापनी-युक्त वाचिक • 14 मात्रा)",
    sub: "मापनी: ११२१२ × 2 (दो सलगालगा)",
    def: "दो सलगालगा (११२१२ ११२१२) की आवृत्ति से वाचिक संयुत छंद बनता है।",
    rule: "• मापनी: ११२१२  ११२१२ (14 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "मत व्यर्थ में घुटते रहो,\nमन की कहो, खुलकर कहो।",
    moreEx: []
  },
  {
    id: "m_vachik_manhans",
    maapniType: "maapni_yukt",
    maapniPattern: "112121121211212",
    maapniLabel: "११२१२  ११२१२  ११२१२ (तीन सलगालगा • 21 मात्रा)",
    name: "वाचिक मनहंस छंद (मापनी-युक्त वाचिक • 21 मात्रा)",
    sub: "मापनी: ११२१२ × 3 (तीन सलगालगा)",
    def: "तीन सलगालगा (११२१२ × 3) की आवृत्ति से वाचिक मनहंस छंद बनता है।",
    rule: "• मापनी: ११२१२  ११२१२  ११२१२ (21 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "चितचोर मोहन की कला सब ओर है,\nवह चोर है जिसने कहा वह चोर है।",
    moreEx: []
  },
  {
    id: "m_vachik_munishekhar",
    maapniType: "maapni_yukt",
    maapniPattern: "11212112121121211212",
    maapniLabel: "११२१२ × 4 (चार सलगालगा • 28 मात्रा)",
    name: "वाचिक मुनिशेखर छंद (मापनी-युक्त • बह्र-ए-कामिल समतुल्य)",
    sub: "मापनी: ११२१२ × 4 (28 मात्राएँ)",
    def: "चार सलगालगा (११२१२ × 4 / मुतफ़ाइलुन × 4) की आवृत्ति से वाचिक मुनिशेखर छंद बनता है।",
    rule: "• मापनी: ११२१२  ११२१२  ११२१२  ११२१२ (28 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "जब नव्यता तज सभ्यता भरने लगी अँगड़ाइयाँ,\nतम ओढ़नी कर ओट तब हिलने लगीं परछाइयाँ।",
    moreEx: []
  },
  {
    id: "m_vachik_jajabhga",
    maapniType: "maapni_yukt",
    maapniPattern: "1211212112",
    maapniLabel: "१२११२  १२११२ (दो जभानलगा • 14 मात्रा)",
    name: "वाचिक जजभगा छंद (मापनी-युक्त वाचिक • 14 मात्रा)",
    sub: "मापनी: १२११२ × 2",
    def: "दो जभानलगा (१२११२ × 2) की आवृत्ति से वाचिक जजभगा छंद बनता है।",
    rule: "• मापनी: १२११२  १२११२ (14 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "यही इस देश का सपना,\nअमर गणतन्त्र हो अपना।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_jajabhga",
    maapniType: "maapni_yukt",
    maapniPattern: "121121211212112",
    maapniLabel: "१२११२ × 3 (तीन जभानलगा • 21 मात्रा)",
    name: "वाचिक सार्द्ध जजभगा छंद (मापनी-युक्त वाचिक • 21 मात्रा)",
    sub: "मापनी: १२११२ × 3",
    def: "तीन जभानलगा (१२११२ × 3) की आवृत्ति से वाचिक सार्द्ध जजभगा बनता है।",
    rule: "• मापनी: १२११२  १२११२  १२११२ (21 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "तुम्हें अपना बनाकर क्या मिला हमको,\nसदा सिसके लगाकर कंठ से गम को।",
    moreEx: []
  },
  {
    id: "m_vachik_dwijajabhga",
    maapniType: "maapni_yukt",
    maapniPattern: "12112121121211212112",
    maapniLabel: "१२११२ × 4 (चार जभानलगा • 28 मात्रा)",
    name: "वाचिक द्विजजभगा छंद (मापनी-युक्त • बह्र-ए-वाफ़िर समतुल्य)",
    sub: "मापनी: १२११२ × 4 (28 मात्राएँ)",
    def: "चार जभानलगा (१२११२ × 4) की आवृत्ति से वाचिक द्विजजभगा छंद बनता है।",
    rule: "• मापनी: १२११२ की 4 आवृत्तियाँ (उर्दू: बह्र-ए-वाफ़िर)।",
    workLabel: "उदाहरण",
    workText: "यहाँ हर द्वार पर दिखता लगा अभिमान का पहरा,\nचलो उस गाँव को जिसमें खुला हर द्वार का टटरा।",
    moreEx: []
  },
  {
    id: "m_vachik_jatarga",
    maapniType: "maapni_yukt",
    maapniPattern: "1212212122",
    maapniLabel: "१२१२२  १२१२२ (दो जभानगागा • 16 मात्रा)",
    name: "वाचिक जतरगा छंद (मापनी-युक्त वाचिक • 16 मात्रा)",
    sub: "मापनी: १२१२२ × 2",
    def: "दो जभानगागा (१२१२२ × 2) की आवृत्ति से वाचिक जतरगा छंद बनता है।",
    rule: "• मापनी: १२१२२  १२१२२ (16 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "दया करो हे दयालु भगवन,\nशरण में’ आए हैं’ हम तुम्हारी।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_jatarga",
    maapniType: "maapni_yukt",
    maapniPattern: "121221212212122",
    maapniLabel: "१२१२२ × 3 (तीन जभानगागा • 24 मात्रा)",
    name: "वाचिक सार्द्धजतरगा छंद (मापनी-युक्त वाचिक • 24 मात्रा)",
    sub: "मापनी: १२१२२ × 3",
    def: "तीन जभानगागा (१२१२२ × 3) की आवृत्ति से वाचिक सार्द्धजतरगा छंद बनता है।",
    rule: "• मापनी: १२१२२  १२१२२  १२१२२ (24 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "समीप आकर रहे सदा हैं वही तो’ छलते,\nबने हितैषी जो’ आसतीनों में’ नाग पलते।",
    moreEx: []
  },
  {
    id: "m_vachik_dwijatarga",
    maapniType: "maapni_yukt",
    maapniPattern: "12122121221212212122",
    maapniLabel: "१२१२२ × 4 (चार जभानगागा • 32 मात्रा)",
    name: "वाचिक द्विजतरगा छंद (मापनी-युक्त वाचिक • 32 मात्रा)",
    sub: "मापनी: १२१२२ × 4",
    def: "चार जभानगागा (१२१२२ × 4) की आवृत्ति से वाचिक द्विजतरगा छंद बनता है।",
    rule: "• मापनी: १२१२२ की 4 आवृत्तियाँ (32 मात्राएँ)।",
    workLabel: "उदाहरण (राहुल द्विवेदी 'स्मित')",
    workText: "समय की' भट्ठी में' तप बनी जो, हमारे’ गीतों की’ सर्जना है।\nसुरों में' शब्दों में' जो घुली है व्यथित मनुजता की' वेदना है।",
    moreEx: []
  },
  {
    id: "m_vachik_manavak",
    maapniType: "maapni_yukt",
    maapniPattern: "21122112",
    maapniLabel: "२११२  २११२ (दो भानसगा • 12 मात्रा)",
    name: "वाचिक माणवक छंद (मापनी-युक्त वाचिक • 12 मात्रा)",
    sub: "मापनी: २११२ × 2",
    def: "दो भानसगा (२११२ × 2) की आवृत्ति से वाचिक माणवक छंद बनता है।",
    rule: "• मापनी: २११२  २११२ (12 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "कष्ट सखे व्यर्थ सहो,\nव्यस्त रहो मस्त रहो।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_manavak",
    maapniType: "maapni_yukt",
    maapniPattern: "211221122112",
    maapniLabel: "२११२ × 3 (तीन भानसगा • 18 मात्रा)",
    name: "वाचिक सार्द्धमाणवक छंद (मापनी-युक्त वाचिक • 18 मात्रा)",
    sub: "मापनी: २११२ × 3",
    def: "तीन भानसगा (२११२ × 3) से वाचिक सार्द्धमाणवक छंद बनता है।",
    rule: "• मापनी: २११२  २११२  २११२ (18 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "मीत ठहर ठाँव उसी प्रीति जहाँ,\nप्रीति रहित स्वर्ग मिले जा न वहाँ।",
    moreEx: []
  },
  {
    id: "m_saras",
    maapniType: "maapni_yukt",
    maapniPattern: "2112211221122112",
    maapniLabel: "२११२ × 4 (चार भानसगा • 24 मात्रा • 12+12 यति)",
    name: "सारस छंद (मापनी-युक्त मात्रिक • 24 मात्रा)",
    sub: "मापनी: २११२ × 4 • 12+12 यति",
    def: "सारस छंद में 24 मात्राएँ (12, 12 पर यति) तथा चार भानसगा (२११२ × 4) की नियमित लय होती है।",
    rule: "• मापनी: २११२  २११२  २११२  २११२ (24 मात्राएँ, 12+12 यति)।",
    workLabel: "उदाहरण",
    workText: "काव्य रचें मीत सरस शिल्प सधा भाव भरा,\nधार लिये बात कहें मर्म भरा व्यंग्य खरा।",
    moreEx: ["भानु कला राशि कला, गादि भला सारस है।"]
  },
  {
    id: "m_vachik_pramanika",
    maapniType: "maapni_yukt",
    maapniPattern: "12121212",
    maapniLabel: "१२१२  १२१२ (दो जभानगा • 12 मात्रा)",
    name: "वाचिक प्रमाणिका छंद (मापनी-युक्त वाचिक • 12 मात्रा)",
    sub: "मापनी: १२१२ × 2",
    def: "दो जभानगा (१२१२ × 2) की आवृत्ति से वाचिक प्रमाणिका छंद बनता है।",
    rule: "• मापनी: १२१२  १२१२ (12 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "चलो खुशी उधार लें,\nनसीब यूँ सँवार लें।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_pramanika",
    maapniType: "maapni_yukt",
    maapniPattern: "121212121212",
    maapniLabel: "१२१२ × 3 (तीन जभानगा • 18 मात्रा)",
    name: "वाचिक सार्द्धप्रमाणिका छंद (मापनी-युक्त वाचिक • 18 मात्रा)",
    sub: "मापनी: १२१२ × 3",
    def: "तीन जभानगा (१२१२ × 3) की आवृत्ति से वाचिक सार्द्धप्रमाणिका बनता है।",
    rule: "• मापनी: १२१२  १२१२  १२१२ (18 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "गले लगा लिया स-प्रेम जो मिला,\nगया न जाने’ कौन तोड़ सिलसिला।",
    moreEx: []
  },
  {
    id: "m_vachik_mallika",
    maapniType: "maapni_yukt",
    maapniPattern: "21212121",
    maapniLabel: "२१२१  २१२१ (दो राजभाल • 12 मात्रा)",
    name: "वाचिक मल्लिका छंद (मापनी-युक्त वाचिक • 12 मात्रा)",
    sub: "मापनी: २१२१ × 2",
    def: "दो राजभाल (२१२१ × 2) की आवृत्ति से वाचिक मल्लिका छंद बनता है।",
    rule: "• मापनी: २१२१  २१२१ (12 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "दंभ राग द्वेष त्याग,\nमीत छेड़ प्रेम राग।",
    moreEx: []
  },
  {
    id: "m_vachik_sardd_mallika",
    maapniType: "maapni_yukt",
    maapniPattern: "212121212121",
    maapniLabel: "२१२१ × 3 (तीन राजभाल • 18 मात्रा)",
    name: "वाचिक सार्द्धमल्लिका छंद (मापनी-युक्त वाचिक • 18 मात्रा)",
    sub: "मापनी: २१२१ × 3",
    def: "तीन राजभाल (२१२१ × 3) से वाचिक सार्द्धमल्लिका छंद बनता है।",
    rule: "• मापनी: २१२१  २१२१  २१२१ (18 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "मल्लिका के’ बाद जोड़ गालगाल,\nमापनी से’ गीतिका बने रसाल।",
    moreEx: []
  },
  {
    id: "m_vachik_chanchala",
    maapniType: "maapni_yukt",
    maapniPattern: "2121212121212121",
    maapniLabel: "२१२१ × 4 (चार राजभाल • 24 मात्रा)",
    name: "वाचिक चंचला छंद (मापनी-युक्त वाचिक • 24 मात्रा)",
    sub: "मापनी: २१२१ × 4",
    def: "चार राजभाल (२१२१ × 4) की आवृत्ति से वाचिक चंचला छंद बनता है।",
    rule: "• मापनी: २१२१  २१२१  २१२१  २१२१ (24 मात्राएँ)।",
    workLabel: "उदाहरण",
    workText: "क्यों दवा नशा बनी, यही बना बड़ा सवाल,\nघर कुटुम्ब छोड़ लोग, फेसबुक रहे सँभाल।",
    moreEx: []
  },
  {
    id: "m_hakali",
    maapniType: "maapni_mukt",
    name: "हाकलि छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)",
    sub: "14 मात्रा • तीन चौकल + एक द्विकल (4+4+4+2)",
    def: "हाकलि सम मात्रिक छंद है जिसके प्रत्येक चरण में 14 मात्राएँ (तीन चौकल के बाद एक द्विकल) होती हैं।",
    rule: "• प्रत्येक चरण में 14 मात्राएँ (4 + 4 + 4 + 2)।",
    workLabel: "मात्रा विधान",
    workText: "तीन चौकल (4+4+4) + द्विकल (2) = 14 मात्रा।",
    moreEx: []
  },
  {
    id: "m_shringar",
    maapniType: "maapni_mukt",
    name: "श्रृंगार छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)",
    sub: "16 मात्रा • आदि में 3+2 और अंत में 2+3",
    def: "श्रृंगार 16 मात्राओं का सम मात्रिक छंद है जिसके आदि में त्रिकल-द्विकल (3+2) और अंत में द्विकल-त्रिकल (2+3) आते हैं।",
    rule: "• प्रत्येक चरण में 16 मात्राएँ; आदि में 3+2 व अंत में 2+3।",
    workLabel: "उदाहरण",
    workText: "भागना लिख मनुजा के भाग्य,\nभागना क्या होता वैराग्य।",
    moreEx: []
  },
  {
    id: "m_shakti",
    maapniType: "maapni_mukt",
    name: "शक्ति छंद (सम मात्रिक • 18 मात्रा)",
    sub: "18 मात्रा • 1, 6, 11, 16 लघु • अंत में 12",
    def: "शक्ति छंद के चार चरणों में 18-18 मात्राएँ, अंत में 12 तथा 1, 6, 11, 16वीं मात्रा पर लघु अनिवार्य होता है।",
    rule: "• 18 मात्रा प्रति चरण; अंत में लघु-गुरु (१ २)।",
    workLabel: "उदाहरण",
    workText: "चलाचल चलाचल अकेले निडर,\nचलेंगे हजारों, चलेगा जिधर।",
    moreEx: []
  },
  {
    id: "m_sagun",
    maapniType: "maapni_mukt",
    name: "सगुण छंद (सम मात्रिक • 19 मात्रा)",
    sub: "19 मात्रा • 1, 6, 11, 16, 19 लघु • अंत में 121",
    def: "सगुण छंद के प्रत्येक चरण में 19 मात्राएँ होती हैं; आदि में 1, अंत में 121 तथा 1, 6, 11, 16, 19वीं मात्रा लघु होती है।",
    rule: "• 19 मात्रा प्रति चरण; अंत में जगण (१ २ १)।",
    workLabel: "उदाहरण",
    workText: "सगुण पञ्च चारौ जुगन वन्दनीय,\nअहो मीत, प्यारे भजौ मातु सीय।",
    moreEx: []
  },
  {
    id: "m_shastra",
    maapniType: "maapni_mukt",
    name: "शास्त्र छंद (सम मात्रिक • 20 मात्रा)",
    sub: "20 मात्रा • 1, 8, 15, 20 लघु • अंत में 21",
    def: "शास्त्र छंद के प्रत्येक चरण में 20 मात्राएँ होती हैं, अंत में 21 तथा 1, 8, 15, 20वीं मात्रा लघु होती है।",
    rule: "• 20 मात्रा प्रति चरण; अंत में गुरु-लघु (२ १)।",
    workLabel: "उदाहरण",
    workText: "मुनीके लोक लहिये शास्त्र आनंद,\nसदा चित लाय भजिये नन्द के नन्द।",
    moreEx: []
  },
  {
    id: "m_radhika",
    maapniType: "maapni_mukt",
    name: "राधिका छंद (सम मात्रिक • 22 मात्रा)",
    sub: "22 मात्रा • 13 + 9 पर यति",
    def: "राधिका 22 मात्राओं का मधुर सम मात्रिक छंद है जिसमें 13 और 9 मात्राओं पर यति तथा यति के पहले व बाद में त्रिकल आता है।",
    rule: "• 22 मात्रा प्रति चरण (13 + 9 पर यति)।",
    workLabel: "उदाहरण",
    workText: "मन में रहता है काम, राम वाणी में।",
    moreEx: []
  },
  {
    id: "m_kundal_udiyana",
    maapniType: "maapni_mukt",
    name: "कुण्डल एवं उड़ियाना छंद (सम मात्रिक • 22 मात्रा)",
    sub: "22 मात्रा • 12 + 10 पर यति • कुण्डल अंत २२, उड़ियाना अंत २",
    def: "12 व 10 की यति से 22 मात्राओं के अंत में यदि दो गुरु (२२) हों तो कुण्डल और एक गुरु (२) हो तो उड़ियाना छंद कहलाता है।",
    rule: "• 22 मात्रा प्रति चरण (12 + 10 यति)।",
    workLabel: "मात्रा विधान",
    workText: "12 मात्रा + 10 मात्रा = 22 मात्रा (कुण्डल अंत २२ / उड़ियाना अंत २)।",
    moreEx: []
  },
  {
    id: "m_bihari",
    maapniType: "maapni_mukt",
    name: "बिहारी छंद (सम मात्रिक • 22 मात्रा)",
    sub: "22 मात्रा • 14 + 8 पर यति • 5, 6, 11, 12, 17, 18 लघु",
    def: "बिहारी छंद के प्रत्येक चरण में 14+8=22 मात्राएँ होती हैं तथा 5, 6, 11, 12, 17, 18वीं मात्रा लघु होती है।",
    rule: "• 22 मात्रा प्रति चरण (14 + 8 यति)।",
    workLabel: "उदाहरण",
    workText: "लाचार बड़ा आज पड़ा हाथ बढ़ाओ,\nहे श्याम फँसी नाव इसे पार लगाओ।",
    moreEx: []
  },
  {
    id: "m_digpal",
    maapniType: "maapni_mukt",
    name: "दिगपाल / मृदुगति छंद (सम मात्रिक • 24 मात्रा)",
    sub: "24 मात्रा • 12 + 12 पर यति • 5, 8, 17, 20 लघु",
    def: "दिगपाल (मृदुगति) 24 मात्राओं का सम मात्रिक छंद है जिसमें 12-12 मात्राओं पर यति होती है।",
    rule: "• 24 मात्रा प्रति चरण (12 + 12 यति)।",
    workLabel: "उदाहरण",
    workText: "सविता विराज दोई, दिक्पाल छन्द सोई,\nसो बुद्धि मंत प्राणी, जो राम शरण होई।",
    moreEx: []
  },
  {
    id: "m_shuddh_geeta",
    maapniType: "maapni_mukt",
    name: "शुद्ध गीता छंद (सम मात्रिक • 27 मात्रा)",
    sub: "27 मात्रा • 14 + 13 पर यति • 3, 10, 17, 24, 27 लघु",
    def: "शुद्ध गीता छंद के प्रत्येक चरण में 27 मात्राएँ (14 व 13 पर यति), आदि में 21 तथा 3, 10, 17, 24, 27वीं मात्रा लघु होती है।",
    rule: "• 27 मात्रा प्रति चरण (14 + 13 यति)।",
    workLabel: "उदाहरण",
    workText: "मत्त चौदा और तेरा, शुद्ध गीता ग्वाल धार,\nध्याय श्री राधा रमण को, जन्म अपनों ले सुधार।",
    moreEx: []
  },
  {
    id: "m_tribhangi",
    maapniType: "maapni_mukt",
    name: "त्रिभंगी छंद (सम मात्रिक • 32 मात्रा)",
    sub: "32 मात्रा • 10 + 8 + 8 + 6 पर यति • अंत में गुरु (२)",
    def: "त्रिभंगी 32 मात्राओं का ओजपूर्ण सम मात्रिक छंद है जिसमें 10, 8, 8 और 6 मात्राओं पर यति तथा चरणांत में गुरु (२) होता है।",
    rule: "• 32 मात्रा प्रति चरण (10 + 8 + 8 + 6 यति, अंत में गुरु २)।",
    workLabel: "मात्रा विधान",
    workText: "10 + 8 + 8 + 6 = 32 मात्रा (चरणांत में गुरु २)।",
    moreEx: []
  }
];

var VARNIK_CHHAND_CATALOG = [
  {
    id: "v_shailsuta",
    name: "शैलसुता छंद (वर्णिक)",
    varnaCount: 37,
    matraSum: 51,
    pattern12: "1111212112121121211212112121121211212",
    laghuGuruStr: "लल + ललगा × 7",
    ganaFormula: "लघु(ल) + लघु(ल) + [लघु(ल) + लघु(ल) + यगण(लगागा) + लघु(ल)] × 7",
    sub: "37 वर्ण • लल + ललगा × 7",
    def: "शैलसुता एक दीर्घ लयबद्ध वर्णिक छंद है जिसमें प्रारंभ के दो लघु वर्णों (लल) के पश्चात् सात बार 'ललगा' आवृत्ति का विधान मिलता है।",
    rule: "• वर्णिक विधान: लल + (ललगा × 7) = 37 वर्ण।\n• प्रत्येक आवृत्ति में लघु-लघु-लघु-गुरु-लघु की छंद-लय गति देती है।",
    distinction: "अन्य दीर्घ छंदों से इसका भेद 37 वर्णों की संख्या और 'लल + (ललगा × 7)' के आवर्ती क्रम से होता है।",
    example: "नवल सुधा बहे, मधु गीत हो, नव प्रीत हो, सुख दीप हो, नव राग हो, शुभ भोर हो, जन मीत हो।\nसरस कला खिले, नव गीत हो, मधु प्रीत हो, हर दीप हो, जन राग हो, नव भोर हो, सुख मीत हो॥"
  },
  {
    id: "v_motanak_22_112",
    name: "मोटनक छंद (वर्णिक • 22+112×3)",
    varnaCount: 11,
    matraSum: 16,
    pattern12: "22112112112",
    laghuGuruStr: "गागा + सगण × 3 (22 112 112 112)",
    ganaFormula: "गुरु(गा) + गुरु(गा) + सगण(ललगा) × 3",
    sub: "11 वर्ण • 22 112 112 112",
    def: "इस वर्णिक विधान में प्रारंभ में दो गुरु (गागा) और उसके बाद तीन सगण (ललगा × 3) का क्रम आता है।",
    rule: "• वर्णिक विधान: 22 112 112 112 (11 वर्ण)।\n• सगण (ललगा) की त्रिगुण आवृत्ति से छंद में स्पष्ट उठान आता है।",
    distinction: "जहाँ 'मोटनक (221 121 121 12)' में तगण व जगण आते हैं, वहीं इस रूप में प्रारंभ में दो गुरु और तीन सगण होते हैं।",
    example: "आशा नव दीप जले मन में।\nगूँजे मधु गीत सुहावन में॥"
  },
  {
    id: "v_vam_varnik",
    name: "वाम छंद (वर्णिक)",
    varnaCount: 24,
    matraSum: 33,
    pattern12: "121121121121121121121122",
    laghuGuruStr: "लगाल × 7 + लगागा",
    ganaFormula: "जगण(लगाल) × 7 + यगण(लगागा) + गुरु(गा)",
    sub: "24 वर्ण • लगाल × 7 + लगागा",
    def: "वाम वर्णिक छंद में सात बार 'लगाल' (जगण) और अंत में 'लगागा' का क्रम होता है (कुल 24 वर्ण)।",
    rule: "• वर्णिक विधान: (लगाल × 7) + लगागा = 24 वर्ण।\n• सात जगणों के बाद अंत में गुरु-युक्त समापन इसकी पहचान है।",
    distinction: "मुक्तहरा (लगाल × 8) के अंतिम चरण में लघु वर्ण आता है, जबकि वाम के अंत में 'लगागा' होता है।",
    example: "सदा मन मंदिर में सुख दीप जले, मधु गीत सुहावन गाए।\nअरे जग जीवन में करुणा रस घोल, नया युग प्रेम सजाए॥"
  },
  {
    id: "v_muktahara",
    name: "मुक्तहरा छंद / सवैया (वर्णिक)",
    varnaCount: 24,
    matraSum: 32,
    pattern12: "121121121121121121121121",
    laghuGuruStr: "लगाल × 8",
    ganaFormula: "जगण(लगाल) × 8",
    sub: "24 वर्ण • लगाल × 8",
    def: "मुक्तहरा छंद में आठ बार 'लगाल' (जगण) का सम गण-क्रम आता है, जिससे प्रत्येक चरण में 24 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: जगण (लगाल) × 8 = 24 वर्ण।\n• आठ सम जगणों की संतुलित आवृत्ति से छंद में प्रवाहमय गति बनती है।",
    distinction: "आभार (गागाल × 8) और गंगोदक (गालगा × 8) भी 24 वर्ण के हैं, पर उनके गण क्रमशः तगण और रगण पर आधारित हैं।",
    example: "सदा मन मंदिर में सुख दीप जले, मधु गीत सुहावन गाव।\nअरे जग जीवन में करुणा रस घोल, नया युग प्रेम सजाव॥"
  },
  {
    id: "v_abhar_varnik",
    name: "आभार छंद (वर्णिक)",
    varnaCount: 24,
    matraSum: 40,
    pattern12: "221221221221221221221221",
    laghuGuruStr: "गागाल × 8",
    ganaFormula: "तगण(गागाल) × 8",
    sub: "24 वर्ण • गागाल × 8",
    def: "आभार वर्णिक छंद में आठ तगणों (गागाल) का क्रम होता है, जिसके फलस्वरूप प्रत्येक चरण में 24 वर्ण बनते हैं।",
    rule: "• वर्णिक विधान: तगण (गागाल) × 8 = 24 वर्ण।\n• गुरु-गुरु-लघु की आवृत्ति से ओज व दृढ़ता का भाव उभरता है।",
    distinction: "24 वर्णों में जहाँ मुक्तहरा में जगण और गंगोदक में रगण आता है, वहाँ आभार में तगण आता है।",
    example: "आभार, सद्भाव, सम्मान, उत्थान, आलोक, संदेश, आकाश, उल्लास।\nसंगीत, सौन्दर्य, संस्कार, आनंद, संकल्प, संयोग, साकार, विश्वास॥"
  },
  {
    id: "v_gangodak",
    name: "गंगोदक छंद (वर्णिक)",
    varnaCount: 24,
    matraSum: 40,
    pattern12: "212212212212212212212212",
    laghuGuruStr: "गालगा × 8",
    ganaFormula: "रगण(गालगा) × 8",
    sub: "24 वर्ण • गालगा × 8",
    def: "गंगोदक वर्णिक छंद में आठ रगणों (गालगा) का क्रम आता है (कुल 24 वर्ण)।",
    rule: "• वर्णिक विधान: रगण (गालगा) × 8 = 24 वर्ण।\n• गुरु-लघु-गुरु की तरंग-लय से प्रवाहपूर्ण गति उत्पन्न होती है।",
    distinction: "अन्य 24-वर्णिक छंदों से इसका भेद आठ रगणों (गालगा) के नियमित क्रम से होता है।",
    example: "नीर में जान है, गीत में तान है, प्रेम ही प्राण है, देश की शान है।\nद्वेष ही दूर हो, शोक भी चूर हो, शांति की धार हो, सत्य का मान है॥"
  },
  {
    id: "v_chakor_varnik",
    name: "चकोर छंद / सवैया (वर्णिक)",
    varnaCount: 23,
    matraSum: 31,
    pattern12: "21121121121121121121121",
    laghuGuruStr: "गालल × 7 + गाल (भानस × 7 + गाल)",
    ganaFormula: "भगण(भानस) × 7 + गाल(गाल)",
    sub: "23 वर्ण • गालल × 7 + गाल",
    def: "चकोर सवैया/वर्णिक छंद में सात भगणों (गालल / भानस) के पश्चात् अंत में 'गाल' आता है (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (भगण × 7) + गाल = 23 वर्ण।\n• अंतिम चरणांत में गुरु-लघु (गाल) का विधान है।",
    distinction: "मत्तगयंद/मालती में अंत में 'गागा' आता है, जबकि चकोर में अंत में 'गाल' और मदिरा में केवल 'गा' रहता है।",
    example: "पावन रात सुहावन भावन, नेह चकोर सुधा रस पान।\nज्योति जले उर मंदिर में नित, नूतन गीत सुहावन गान॥"
  },
  {
    id: "v_mattagayand_malati",
    name: "मत्तगयंद / मालती सवैया (वर्णिक)",
    varnaCount: 23,
    matraSum: 32,
    pattern12: "21121121121121121121122",
    laghuGuruStr: "गालल × 7 + गागा",
    ganaFormula: "भगण(भानस) × 7 + गुरु-गुरु(गागा)",
    sub: "23 वर्ण • गालल × 7 + गागा",
    def: "मत्तगयंद (मालती) सवैया वर्णिक छंद के प्रत्येक चरण में सात भगण और अंत में दो गुरु (गागा) होते हैं (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (भगण × 7) + गागा = 23 वर्ण।\n• सवैयों में यह सर्वाधिक प्रचलित व सुमधुर छंद है।",
    distinction: "चकोर (अंत में गाल) व मदिरा (22 वर्ण, अंत में गा) से इसका अंतर 23 वर्ण और अंत में दो गुरु (गागा) से होता है।",
    example: "या लकुटी अरु कामरिया पर, राज तिहूँ पुर को तजि डारौं।\nआठहु सिद्धि नवो निधि को सुख, नन्द कि गाइ चराइ बिसारौं॥"
  },
  {
    id: "v_sumukhi_varnik",
    name: "सुमुखि छंद (वर्णिक)",
    varnaCount: 23,
    matraSum: 31,
    pattern12: "12112112112112112112112",
    laghuGuruStr: "लगाल × 7 + लगा",
    ganaFormula: "जगण(लगाल) × 7 + लगा",
    sub: "23 वर्ण • लगाल × 7 + लगा",
    def: "सुमुखि वर्णिक छंद में सात बार 'लगाल' (जगण) और अंत में 'लगा' का क्रम आता है (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (लगाल × 7) + लगा = 23 वर्ण।\n• अंत में लघु-गुरु (लगा) का समापन विधान है।",
    distinction: "सर्वगामी (गागाल × 7 + गागा) के विपरीत इसमें जगण और अंत में लघु-गुरु (लगा) का प्रयोग होता है।",
    example: "सुधा रस पान करो मन से, मधु गीत सुहावन गावन रे।\nखिला नव फूल बयार बही, ऋतुराज सुहावन आवन रे॥"
  },
  {
    id: "v_sarvagami",
    name: "सर्वगामी छंद (वर्णिक)",
    varnaCount: 23,
    matraSum: 39,
    pattern12: "22122122122122122122122",
    laghuGuruStr: "गागाल × 7 + गागा",
    ganaFormula: "तगण(गागाल) × 7 + गागा",
    sub: "23 वर्ण • गागाल × 7 + गागा",
    def: "सर्वगामी वर्णिक छंद में सात तगणों (गागाल) के पश्चात् अंत में दो गुरु (गागा) आते हैं (कुल 23 वर्ण)।",
    rule: "• वर्णिक विधान: (गागाल × 7) + गागा = 23 वर्ण।\n• गुरु-बहुल लय से छंद में गंभीरता व ओज आता है।",
    distinction: "मत्तगयंद में भगण होते हैं, जबकि सर्वगामी में तगण का क्रम रहता है।",
    example: "आनंद की ज्योति जागे सदा, साधना गीत गावे सदा देश में ही।\nसद्भाव की राह साधी रहे, भावना दीप बाजे सदा वेश में ही॥"
  },
  {
    id: "v_madira_savaiya",
    name: "मदिरा सवैया छंद (वर्णिक)",
    varnaCount: 22,
    matraSum: 30,
    pattern12: "2112112112112112112112",
    laghuGuruStr: "गालल × 7 + गा",
    ganaFormula: "भगण(भानस) × 7 + गुरु(गा)",
    sub: "22 वर्ण • गालल × 7 + गा",
    def: "मदिरा सवैया (मत्तगयंद से एक वर्ण कम, 22 वर्ण) में सात भगण और अंत में एक गुरु (गा) वर्ण होता है।",
    rule: "• वर्णिक विधान: (भगण × 7) + गा = 22 वर्ण।\n• सात भगणों के बाद अंतिम एक गुरु वर्ण मदिरा सवैया की पहचान है।",
    distinction: "मत्तगयंद में 23 वर्ण और अंत में दो गुरु (गागा) होते हैं, जबकि मदिरा में 22 वर्ण और अंत में एक गुरु (गा) होता है।",
    example: "कोमल भाव भरे मन में जब, गीत सुहावन नित्य जगे।\nपावन नेह सुधा रस घोलत, प्राण सभी नव पंख लगे॥"
  },
  {
    id: "v_mandarmala",
    name: "मन्दारमाला छंद (वर्णिक)",
    varnaCount: 22,
    matraSum: 37,
    pattern12: "2212212212212212212212",
    laghuGuruStr: "गागाल × 7 + गा",
    ganaFormula: "तगण(गागाल) × 7 + गुरु(गा)",
    sub: "22 वर्ण • गागाल × 7 + गा",
    def: "मन्दारमाला वर्णिक छंद में सात तगणों (गागाल) के पश्चात् अंत में एक गुरु (गा) आता है (कुल 22 वर्ण)।",
    rule: "• वर्णिक विधान: (गागाल × 7) + गा = 22 वर्ण।\n• सात तगणों के साथ अंतिम गुरु वर्ण इसका विधान है।",
    distinction: "मदिरा सवैया (22 वर्ण) में भगण होते हैं, पर मन्दारमाला में तगण का क्रम आता है।",
    example: "आनंद की ज्योति जागे सदा, साधना गीत गावे सदा देश में।\nसद्भाव की राह साधी रहे, भावना दीप बाजे सदा वेश में॥"
  },
  {
    id: "v_manhans",
    name: "मनहंस छंद (वर्णिक)",
    varnaCount: 18,
    matraSum: 24,
    pattern12: "111212111212111212",
    laghuGuruStr: "ललगालगा × 3",
    ganaFormula: "[नगण(ललल) + यगण(लगागा)] × 3",
    sub: "18 वर्ण • ललगालगा × 3",
    def: "मनहंस वर्णिक छंद में 'ललगालगा' का छः-वर्णीय समूह तीन बार आता है, जिससे कुल 18 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: (ललगालगा) × 3 = 18 वर्ण।\n• लघु व गुरु के सुव्यवस्थित आवर्तन से स्वाभाविक लय बनती है।",
    distinction: "18 वर्णों के इस रूप में 6-6 वर्णों के तीन समान खंड स्पष्ट दिखाई देते हैं।",
    example: "नवल प्रात में विहग गा रहे, मधुर गीत से।\nसुमन फूल से पवन डोलती, सरस प्रीत से॥"
  },
  {
    id: "v_vasanti",
    name: "वासन्ती छंद (वर्णिक)",
    varnaCount: 14,
    matraSum: 24,
    pattern12: "22222111122222",
    laghuGuruStr: "गागागा गागाल, ललल गागागा गागा",
    ganaFormula: "मगण(गागागा) + तगण(गागाल) + नगण(ललल) + मगण(गागागा) + गागा",
    sub: "14 वर्ण • गागागा गागाल, ललल गागागा गागा",
    def: "वासन्ती वर्णिक छंद 14 वर्णों का विधान है, जिसमें मगण, तगण, नगण, मगण और अंत में दो गुरु का सुमधुर संयोजन आता है।",
    rule: "• वर्णिक विधान: गागागा गागाल, ललल गागागा गागा = 14 वर्ण।\n• वसंत ऋतु की माधुर्य-लय के अनुकूल इसका चरण-गठन है।",
    distinction: "वसंततिलका (14 वर्ण • त, भ, ज, ज, गु, गु) से इसका गण-क्रम (म, त, न, म, गु, गु) भिन्न है।",
    example: "आया मीठा फागुन, सरसों फूली सारी।\nगाती मीठी कोयल, कलिका जूही प्यारी॥"
  },
  {
    id: "v_maya_varnik",
    name: "माया छंद (वर्णिक)",
    varnaCount: 13,
    matraSum: 22,
    pattern12: "2222211221122",
    laghuGuruStr: "गागागा गागाल, लगागा ललगा गा",
    ganaFormula: "मगण(गागागा) + तगण(गागाल) + यगण(लगागा) + सगण(ललगा) + गा",
    sub: "13 वर्ण • माया गण-विधान",
    def: "माया वर्णिक छंद में 13 वर्णों का विधान है जिसमें प्रारंभ में दीर्घ गण (मगण, तगण) और उत्तरार्ध में यगण, सगण व गुरु का संतुलन रहता है।",
    rule: "• वर्णिक विधान: 13 वर्ण।\n• प्रारंभ की गुरु-लय के बाद लघु-गुरु का संतुलित प्रवाह आता है।",
    distinction: "राधा छंद भी 13 वर्णों का है, पर उसका गण-क्रम माया छंद से अलग है।",
    example: "माया भारी है जग की, सत्य न भूलो।\nआशा की बाती उर में, नित्य जला लो॥"
  },
  {
    id: "v_sundari_drutavilambit",
    name: "सुंदरी / द्रुतविलम्बित छंद (वर्णिक)",
    varnaCount: 12,
    matraSum: 16,
    pattern12: "111211211212",
    laghuGuruStr: "ललल गालल गालल गालगा",
    ganaFormula: "नगण(ललल) + भगण(भानस) + भगण(भानस) + रगण(रगण)",
    sub: "12 वर्ण • न, भ, भ, र",
    def: "द्रुतविलम्बित (सुंदरी) 12 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसके प्रत्येक चरण में नगण, भगण, भगण और रगण आते हैं।",
    rule: "• कुल 12 वर्ण प्रति चरण।\n• गण क्रम: नगण + भगण + भगण + रगण।",
    distinction: "भुजंगप्रयात (12 वर्ण) में चार यगण आते हैं, जबकि द्रुतविलम्बित में न, भ, भ, र गण आते हैं।",
    example: "दिवस बीत गया, रजनी ढली।\nमधु बयार बही, कलिका खिली॥"
  },
  {
    id: "v_vanmali_varnik",
    name: "वनमाली छंद (वर्णिक)",
    varnaCount: 12,
    matraSum: 18,
    pattern12: "221211221211",
    laghuGuruStr: "गागाल गालल गागाल गालल",
    ganaFormula: "तगण(गागाल) + भगण(भानस) + तगण(गागाल) + भगण(भानस)",
    sub: "12 वर्ण • त, भ, त, भ",
    def: "वनमाली वर्णिक छंद में 12 वर्ण होते हैं और गण-क्रम तगण, भगण, तगण तथा भगण का सम रूप आता है।",
    rule: "• वर्णिक विधान: गागाल गालल गागाल गालल = 12 वर्ण।\n• तगण व भगण के एकांतर क्रम से छंद की लय सधती है।",
    distinction: "12 वर्णों में भुजंगप्रयात (यगण × 4) और द्रुतविलम्बित (न, भ, भ, र) से इसका गण-क्रम स्पष्टतः भिन्न है।",
    example: "आशा जगे मन, गाता सुहावन।\nशोभा बढ़े बन, भाता सुपावन॥"
  },
  {
    id: "v_shail_varnik",
    name: "शैल छंद (वर्णिक)",
    varnaCount: 12,
    matraSum: 19,
    pattern12: "122122122121",
    laghuGuruStr: "लगागा × 3 + लगाल",
    ganaFormula: "यगण(लगागा) × 3 + जगण(लगाल)",
    sub: "12 वर्ण • लगागा × 3 + लगाल",
    def: "शैल वर्णिक छंद में 12 वर्ण होते हैं, जिनमें तीन यगण (लगागा × 3) के बाद अंत में एक जगण (लगाल) आता है।",
    rule: "• वर्णिक विधान: (लगागा × 3) + लगाल = 12 वर्ण।\n• तीन यगण के पश्चात् अंत में जगण इसका विशिष्ट भेद है।",
    distinction: "भुजंगप्रयात में चौथा गण भी यगण आता है, जबकि शैल छंद में अंतिम गण जगण आता है।",
    example: "सदा शैल ऊँचा खड़ा शानदार।\nसदा देश ऊँचा रहे मानदार॥"
  },
  {
    id: "v_upendravajra",
    name: "उपेंद्रवज्रा छंद (सम वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 17,
    pattern12: "12122112122",
    laghuGuruStr: "लगाल गागाल, लगाल गागा",
    ganaFormula: "जगण(लगाल) + तगण(गागाल) + जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • ज, त, ज, गु, गु",
    def: "उपेंद्रवज्रा 11 वर्णों का सम वर्णिक छंद है जिसका पहला गण जगण, दूसरा तगण, तीसरा जगण और अंत में दो गुरु होते हैं।",
    rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: जगण + तगण + जगण + गुरु + गुरु।",
    distinction: "इंद्रवज्रा और उपेंद्रवज्रा दोनों 11 वर्ण के हैं, पर इंद्रवज्रा का प्रारंभ तगण और उपेंद्रवज्रा का प्रारंभ जगण से होता है।",
    example: "त्वमेव माता च पिता त्वमेव,\nत्वमेव बन्धुश्च सखा त्वमेव।।"
  },
  {
    id: "v_indravajra",
    name: "इंद्रवज्रा छंद (सम वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 18,
    pattern12: "22122112122",
    laghuGuruStr: "221 221 121 22",
    ganaFormula: "तगण(गागाल) + तगण(गागाल) + जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • त, त, ज, गु, गु",
    def: "इंद्रवज्रा 11 वर्णों का सम वर्णिक छंद है जिसके प्रत्येक चरण में दो तगण, एक जगण और अंत में दो गुरु आते हैं।",
    rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: तगण + तगण + जगण + गुरु + गुरु।",
    distinction: "प्रारंभ तगण से होने के कारण यह उपेंद्रवज्रा (प्रारंभ जगण) से भिन्न है; दोनों के मिश्रण से 'उपजाति' बनती है।",
    example: "स्यात् पावकः शीतलतामुपेयात्,\nरेतः पिपासुर्लभते कदाचित्।।"
  },
  {
    id: "v_motanak_221_121",
    name: "मोटनक छंद (वर्णिक • 221 121 121 12)",
    varnaCount: 11,
    matraSum: 16,
    pattern12: "22112112112",
    laghuGuruStr: "221 121 121 12",
    ganaFormula: "तगण(गागाल) + जगण(लगाल) + जगण(लगाल) + लघु-गुरु(लगा)",
    sub: "11 वर्ण • 221 121 121 12",
    def: "मोटनक वर्णिक छंद में 11 वर्णों के अंतर्गत तगण, दो जगण और अंत में लघु-गुरु का क्रम आता है।",
    rule: "• वर्णिक विधान: 221 121 121 12 (11 वर्ण)।\n• तगण के बाद दो जगणों और अंत में लघु-गुरु की लय बनती है।",
    distinction: "अन्य 11-वर्णिक छंदों से इसका भेद तगण व द्विजगण के साथ लघु-गुरु समापन से होता है।",
    example: "गाता मन गीत सुहावन है।\nआता नव प्रात सुहावन है॥"
  },
  {
    id: "v_dodhak_varnik",
    name: "दोधक छंद (वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 16,
    pattern12: "21121121122",
    laghuGuruStr: "भानस × 3 + गागा",
    ganaFormula: "भगण(भानस) × 3 + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • भ, भ, भ, गु, गु",
    def: "दोधक 11 वर्णों का सम वर्णिक छंद है जिसके प्रत्येक चरण में तीन भगण और अंत में दो गुरु आते हैं।",
    rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: भगण × 3 + गुरु + गुरु।",
    distinction: "तीन भगणों के साथ अंत में दो गुरु होने से यह इंद्रवज्रा व उपेंद्रवज्रा से स्पष्टतः भिन्न है।",
    example: "कोमल भाव, सुधीर विचार,\nप्रीति सुधा झरती हर बार।।"
  },
  {
    id: "v_vighavankmala",
    name: "विघवंकमाला छंद (वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 19,
    pattern12: "22122122122",
    laghuGuruStr: "221 221 221 22",
    ganaFormula: "तगण(गागाल) × 3 + गुरु-गुरु(गागा)",
    sub: "11 वर्ण • 221 221 221 22",
    def: "विघवंकमाला वर्णिक छंद में 11 वर्ण होते हैं, जिनमें तीन तगण और अंत में दो गुरु आते हैं।",
    rule: "• वर्णिक विधान: तगण × 3 + गुरु-गुरु = 11 वर्ण।\n• तगण की त्रिगुण आवृत्ति से छंद में दृढ़ लय बनती है।",
    distinction: "इंद्रवज्रा में तीसरा गण जगण होता है, जबकि विघवंकमाला में तीनों गण तगण होते हैं।",
    example: "आशा जगाएँ सदा देश में ही।\nगाथा सुनाएँ सदा वेश में ही॥"
  },
  {
    id: "v_anandvardhak",
    name: "आनन्दवर्धक छंद (वर्णिक • 11 वर्ण)",
    varnaCount: 11,
    matraSum: 19,
    pattern12: "21222122212",
    laghuGuruStr: "2122 2122 212",
    ganaFormula: "रगण + गुरु (2122) + रगण + गुरु (2122) + रगण(212)",
    sub: "11 वर्ण • 2122 2122 212",
    def: "आनन्दवर्धक वर्णिक छंद में 11 वर्णों का '2122 2122 212' समूह आता है जो आह्लाद व रसात्मकता का भाव देता है।",
    rule: "• वर्णिक विधान: 2122 2122 212 (11 वर्ण)।\n• गुरु-लघु-गुरु-गुरु के आवर्त से मधुर गति बनती है।",
    distinction: "11 वर्णों के अन्य छंदों से इसका भेद '2122 2122 212' वर्ण-विन्यास से होता है।",
    example: "प्रीति की गंगा बहे आनंद में।\nज्योति की धारा बहे श्री छंद में॥"
  },
  {
    id: "v_samyut_varnik",
    name: "संयुत छंद (वर्णिक • 10 वर्ण)",
    varnaCount: 10,
    matraSum: 14,
    pattern12: "1121211212",
    laghuGuruStr: "11212 11212",
    ganaFormula: "सगण + लगा (11212) × 2",
    sub: "10 वर्ण • 11212 11212",
    def: "संयुत वर्णिक छंद में 10 वर्ण होते हैं जो '11212' के दो समान संयोजनों से मिलकर बनते हैं।",
    rule: "• वर्णिक विधान: 11212 + 11212 = 10 वर्ण।\n• दो समान पंच-वर्णीय खंडों से छंद को समरूपता मिलती है।",
    distinction: "मयूरी और बाला (10 वर्ण) से इसका अंतर 11212 के द्वि-खंड विन्यास में निहित है।",
    example: "नव प्रात है, मधु गीत है।\nमन में सजी नव प्रीत है॥"
  },
  {
    id: "v_mayuri_varnik",
    name: "मयूरी छंद (वर्णिक • 10 वर्ण)",
    varnaCount: 10,
    matraSum: 16,
    pattern12: "2121212122",
    laghuGuruStr: "21 21 21 21 22",
    ganaFormula: "गुरु-लघु(२१) × 4 + गुरु-गुरु(२२)",
    sub: "10 वर्ण • 21 21 21 21 22",
    def: "मयूरी वर्णिक छंद में चार बार गुरु-लघु (२१) और अंत में दो गुरु (२२) आते हैं (कुल 10 वर्ण)।",
    rule: "• वर्णिक विधान: (२१ × 4) + २२ = 10 वर्ण।\n• अंत में दो गुरु वर्णों से छंद को विराम मिलता है।",
    distinction: "चार बार २१ के बाद अंत में २२ आना मयूरी की प्रमुख विशेषता है।",
    example: "नाचता मयूर बाग में है।\nगूँजता सुहाग राग में है॥"
  },
  {
    id: "v_bala_varnik",
    name: "बाला / छंद बाला (वर्णिक • 10 वर्ण)",
    varnaCount: 10,
    matraSum: 17,
    pattern12: "2122122122",
    laghuGuruStr: "212 212 212 2",
    ganaFormula: "रगण(गालगा) × 3 + गुरु(गा)",
    sub: "10 वर्ण • 212 212 212 2",
    def: "बाला (छंद बाला) वर्णिक छंद में 10 वर्ण होते हैं जिनमें तीन रगण और अंत में एक गुरु का विधान है।",
    rule: "• वर्णिक विधान: (रगण × 3) + गुरु = 10 वर्ण।\n• तीन रगणों के पश्चात् अंत में गुरु वर्ण आता है।",
    distinction: "महालक्ष्मी छंद में 9 वर्ण (रगण × 3) होते हैं, जबकि बाला में अंत में एक गुरु जुड़कर 10 वर्ण होते हैं।",
    example: "गीत गाती बहारें यहाँ हैं।\nप्रीत लाती फुहारें यहाँ हैं॥"
  },
  {
    id: "v_subhodar",
    name: "सुभोदर छंद (वर्णिक • 9 वर्ण)",
    varnaCount: 9,
    matraSum: 12,
    pattern12: "211211211",
    laghuGuruStr: "211 211 211",
    ganaFormula: "भगण(भानस) × 3",
    sub: "9 वर्ण • 211 211 211",
    def: "सुभोदर वर्णिक छंद के प्रत्येक चरण में तीन भगण आते हैं, जिससे कुल 9 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: भगण × 3 = 9 वर्ण।\n• तीन भगणों की सम लय से छंद को स्पष्टता मिलती है।",
    distinction: "महालक्ष्मी छंद (9 वर्ण) में रगण × 3 आता है, जबकि सुभोदर में भगण × 3 आता है।",
    example: "पावन भाव जगे मन।\nगावन गीत सुहावन॥"
  },
  {
    id: "v_mahalakshmi_varnik",
    name: "महालक्ष्मी छंद (वर्णिक • 9 वर्ण)",
    varnaCount: 9,
    matraSum: 15,
    pattern12: "212212212",
    laghuGuruStr: "212 212 212",
    ganaFormula: "रगण(गालगा) × 3",
    sub: "9 वर्ण • 212 212 212",
    def: "महालक्ष्मी वर्णिक छंद में 9 वर्ण होते हैं और प्रत्येक चरण में तीन रगण का क्रम आता है।",
    rule: "• वर्णिक विधान: रगण × 3 = 9 वर्ण।\n• तीन रगणों के क्रम से श्री व समृद्धि की लय उभरती है।",
    distinction: "सुभोदर (9 वर्ण) में भगण × 3 और महालक्ष्मी (9 वर्ण) में रगण × 3 का भेद है।",
    example: "शांति की ज्योति जागे सदा।\nकीर्ति की गूँज छाए सदा॥"
  },
  {
    id: "v_manavak",
    name: "माणवक छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "21122112",
    laghuGuruStr: "2112 2112",
    ganaFormula: "भगण + गुरु (2112) × 2",
    sub: "8 वर्ण • 2112 2112",
    def: "माणवक वर्णिक छंद में 8 वर्णों का '2112 2112' विधान आता है, जहाँ प्रारंभ व अंत में गुरु और बीच में दो लघु वर्ण होते हैं।",
    rule: "• वर्णिक विधान: 2112 + 2112 = 8 वर्ण।\n• 4-4 वर्णों के दो सम संतुलित खंडों में छंद विभाजित है।",
    distinction: "प्रमाणिका (1212 × 4) और मल्लिका (2121 × 4) से इसका विन्यास '2112 2112' के कारण भिन्न है।",
    example: "कोमल सी बात कहे।\nपावन सी धार बहे॥"
  },
  {
    id: "v_narichika",
    name: "नारिचिका छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 13,
    pattern12: "22121212",
    laghuGuruStr: "221 212 12",
    ganaFormula: "तगण(गागाल) + रगण(गालगा) + लघु-गुरु(लगा)",
    sub: "8 वर्ण • 221 212 12",
    def: "नारिचिका वर्णिक छंद में 8 वर्ण होते हैं, जिनमें तगण, रगण और अंत में लघु-गुरु आता है।",
    rule: "• वर्णिक विधान: 221 212 12 = 8 वर्ण।\n• तगण व रगण के साथ लघु-गुरु अंत इसका नियम है।",
    distinction: "अन्य 8-वर्णिक छंदों (प्रमाणिका, मल्लिका, माणवक, ईश) से यह '221 212 12' क्रम से अलग पहचाना जाता है।",
    example: "नारी बनी सदा महा।\nगाती सदा सुधा कथा॥"
  },
  {
    id: "v_mallika_varnik",
    name: "मल्लिका छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "21212121",
    laghuGuruStr: "21 21 21 21",
    ganaFormula: "गुरु-लघु(२१) × 4",
    sub: "8 वर्ण • 21 21 21 21",
    def: "मल्लिका वर्णिक छंद में चार बार गुरु-लघु (२१ × 4) का क्रम आता है, जिससे कुल 8 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: गुरु-लघु (२१) × 4 = 8 वर्ण।\n• प्रत्येक युग्म में पहले गुरु और फिर लघु वर्ण आता है।",
    distinction: "प्रमाणिका में पहले लघु और फिर गुरु (१२ × 4) आता है, जबकि मल्लिका में पहले गुरु और फिर लघु (२१ × 4) आता है।",
    example: "गीत गात रात आव।\nदीप प्रात साथ लाव॥"
  },
  {
    id: "v_ish_chhand",
    name: "ईश छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "11212122",
    laghuGuruStr: "112 121 22",
    ganaFormula: "सगण(ललगा) + जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "8 वर्ण • 112 121 22",
    def: "ईश वर्णिक छंद में 8 वर्णों के अंतर्गत सगण, जगण और अंत में दो गुरु आते हैं।",
    rule: "• वर्णिक विधान: 112 121 22 = 8 वर्ण।\n• अंत में दो गुरु वर्णों से छंद पूर्ण होता है।",
    distinction: "8 वर्णों में यह '112 121 22' के विशिष्ट गण-क्रम के कारण पहचाना जाता है।",
    example: "हरि नाम लो सदा ही।\nसुख धाम हो यहीं ही॥"
  },
  {
    id: "v_pramanika_varnik",
    name: "प्रमाणिका छंद (वर्णिक • 8 वर्ण)",
    varnaCount: 8,
    matraSum: 12,
    pattern12: "12121212",
    laghuGuruStr: "12 12 12 12",
    ganaFormula: "लघु-गुरु(१२) × 4",
    sub: "8 वर्ण • 12 12 12 12",
    def: "प्रमाणिका वर्णिक छंद के प्रत्येक चरण में चार बार लघु-गुरु (१२ × 4) का क्रम आता है (कुल 8 वर्ण)।",
    rule: "• वर्णिक विधान: लघु-गुरु (१२) × 4 = 8 वर्ण।\n• प्रत्येक चरण में आठ वर्ण निश्चित होते हैं।",
    distinction: "मल्लिका (२१ × 4) में गुरु पहले आता है, जबकि प्रमाणिका (१२ × 4) में लघु पहले और गुरु बाद में आता है।",
    example: "सदा जगे, न भै धरे।\nदया भरे, व्यथा हरे॥"
  },
  {
    id: "v_bhakti_varnik",
    name: "भक्ति छंद (वर्णिक • 7 वर्ण)",
    varnaCount: 7,
    matraSum: 12,
    pattern12: "2211222",
    laghuGuruStr: "221 1222",
    ganaFormula: "तगण(गागाल) + लगा + गागा",
    sub: "7 वर्ण • 221 1222",
    def: "भक्ति वर्णिक छंद में 7 वर्ण होते हैं जिनमें प्रारंभ में तगण और उसके बाद '1222' का क्रम आता है।",
    rule: "• वर्णिक विधान: 221 + 1222 = 7 वर्ण।\n• सात वर्णों में भक्ति भाव की लय सधती है।",
    distinction: "समानिका (7 वर्ण • 2121212) से इसका क्रम भिन्न है।",
    example: "भक्ती रस पी गाएँ।\nमुक्ती पथ को पाएँ॥"
  },
  {
    id: "v_samanika_varnik",
    name: "समानिका छंद (वर्णिक • 7 वर्ण)",
    varnaCount: 7,
    matraSum: 11,
    pattern12: "2121212",
    laghuGuruStr: "21 21 21 2",
    ganaFormula: "गुरु-लघु(२१) × 3 + गुरु(गा)",
    sub: "7 वर्ण • 21 21 21 2",
    def: "समानिका वर्णिक छंद में तीन बार गुरु-लघु (२१ × 3) और अंत में एक गुरु आता है (कुल 7 वर्ण)।",
    rule: "• वर्णिक विधान: (२१ × 3) + गा = 7 वर्ण।\n• सात वर्णों के सम-लय विधान से यह छंद बनता है।",
    distinction: "भक्ति छंद (7 वर्ण • 221 1222) से इसका गण-विन्यास स्पष्टतः भिन्न है।",
    example: "गीत गात रात है।\nप्रीत साथ बात है॥"
  },
  {
    id: "v_vimoha_varnik",
    name: "विमोहा छंद (वर्णिक • 6 वर्ण)",
    varnaCount: 6,
    matraSum: 10,
    pattern12: "212212",
    laghuGuruStr: "212 212",
    ganaFormula: "रगण(गालगा) × 2",
    sub: "6 वर्ण • 212 212",
    def: "विमोहा वर्णिक छंद में दो रगण आते हैं, जिससे कुल 6 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: रगण × 2 = 6 वर्ण।\n• दो रगणों के संतुलन से छंद की गति बनती है।",
    distinction: "सोमराजी (यगण × 2) और तिलका (सगण × 2) से यह दो रगणों के कारण भिन्न है।",
    example: "मोह जावे टला।\nज्ञान पावे कला॥"
  },
  {
    id: "v_somraji_varnik",
    name: "सोमराजी छंद (वर्णिक • 6 वर्ण)",
    varnaCount: 6,
    matraSum: 10,
    pattern12: "122122",
    laghuGuruStr: "122 122",
    ganaFormula: "यगण(लगागा) × 2",
    sub: "6 वर्ण • 122 122",
    def: "सोमराजी वर्णिक छंद में दो यगण का क्रम आता है (कुल 6 वर्ण)।",
    rule: "• वर्णिक विधान: यगण × 2 = 6 वर्ण।\n• दो यगणों से लघु-गुरु-गुरु की आवृत्ति बनती है।",
    distinction: "6 वर्णों में विमोहा (रगण × 2) और तिलका (सगण × 2) से इसका भेद दो यगणों से होता है।",
    example: "सुधा सी बहेगी।\nकथा ये कहेगी॥"
  },
  {
    id: "v_tilaka_varnik",
    name: "तिलका छंद (वर्णिक • 6 वर्ण)",
    varnaCount: 6,
    matraSum: 8,
    pattern12: "112112",
    laghuGuruStr: "112 112",
    ganaFormula: "सगण(ललगा) × 2",
    sub: "6 वर्ण • 112 112",
    def: "तिलका वर्णिक छंद के प्रत्येक चरण में दो सगण आते हैं, जिससे कुल 6 वर्ण होते हैं।",
    rule: "• वर्णिक विधान: सगण × 2 = 6 वर्ण।\n• दो लघु और एक गुरु की द्विवृत्ति से छंद सधता है।",
    distinction: "विमोहा व सोमराजी से तिलका का भेद दो सगणों से होता है।",
    example: "नव भाल सजे।\nमधु गीत गुँजे॥"
  },
  {
    id: "v_yashoda_varnik",
    name: "यशोदा छंद (वर्णिक • 5 वर्ण)",
    varnaCount: 5,
    matraSum: 8,
    pattern12: "12122",
    laghuGuruStr: "121 22",
    ganaFormula: "जगण(लगाल) + गुरु-गुरु(गागा)",
    sub: "5 वर्ण • 121 22",
    def: "यशोदा वर्णिक छंद में 5 वर्ण होते हैं, जिनमें प्रारंभ में जगण और अंत में दो गुरु आते हैं।",
    rule: "• वर्णिक विधान: जगण + गागा = 5 वर्ण।\n• जगण के पश्चात् दो गुरु वर्णों से समापन होता है।",
    distinction: "रति छंद (5 वर्ण • 112 12) से यशोदा का अंतर जगण व दो गुरु के क्रम से होता है।",
    example: "दया करो माँ।\nकृपा धरो माँ॥"
  },
  {
    id: "v_rati_varnik",
    name: "रति छंद (वर्णिक • 5 वर्ण)",
    varnaCount: 5,
    matraSum: 7,
    pattern12: "11212",
    laghuGuruStr: "112 12",
    ganaFormula: "सगण(ललगा) + लघु-गुरु(लगा)",
    sub: "5 वर्ण • 112 12",
    def: "रति वर्णिक छंद में 5 वर्ण होते हैं, जिनमें सगण के पश्चात् अंत में लघु-गुरु आता है।",
    rule: "• वर्णिक विधान: सगण + लगा = 5 वर्ण।\n• पाँच वर्णों में सगण व लघु-गुरु का कोमल विन्यास है।",
    distinction: "यशोदा छंद (121 22) से इसका भेद सगण व लघु-गुरु अंत से होता है।",
    example: "रति राग है।\nसुख भाग है॥"
  },
  {
    id: "v_sudhi_varnik",
    name: "सुधि छंद (वर्णिक • 4 वर्ण)",
    varnaCount: 4,
    matraSum: 6,
    pattern12: "1212",
    laghuGuruStr: "12 12",
    ganaFormula: "लघु-गुरु(लगा) × 2",
    sub: "4 वर्ण • 12 12",
    def: "सुधि वर्णिक छंद में 4 वर्णों का '12 12' (लघु-गुरु × 2) लघु संयोजन आता है।",
    rule: "• वर्णिक विधान: लगा × 2 = 4 वर्ण।\n• दो बार लघु-गुरु की सम लय बनती है।",
    distinction: "4 वर्णों के इस संक्षिप्त वर्णिक छंद में दो लघु-गुरु युग्म होते हैं।",
    example: "सुधा बहे।\nकथा कहे॥"
  }
  ,{
    id: "v_vanshastha",
    name: "वंशस्थ छंद (सम वर्णिक • 12 वर्ण)",
    varnaCount: 12,
    matraSum: 18,
    pattern12: "121221121212",
    laghuGuruStr: "जगण + तगण + जगण + रगण (१२१ २२१ १२१ २१२)",
    ganaFormula: "जगण(१२१) + तगण(२२१) + जगण(१२१) + रगण(२१२)",
    sub: "12 वर्ण • मापनी: १२१ २२१ १२१ २१२",
    def: "वंशस्थ 12 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसके प्रत्येक चरण में जगण, तगण, जगण और रगण का क्रम होता है।",
    rule: "• वर्णिक मापनी: १२१ २२१ १२१ २१२ (ज-त-ज-र = 12 वर्ण)।\n• द्रुतविलम्बित (न-भ-भ-र) व भुजंगप्रयात (य×4) से इसका भेद गण-क्रम से होता है।",
    distinction: "12 वर्णों में ज-त-ज-र क्रम केवल वंशस्थ में होता है।",
    example: "दिनान्त था थे दिननाथ डूबते,\nसधेनु आते गृह ग्वाल बाल थे।।"
  },
  {
    id: "v_totak",
    name: "तोटक छंद (सम वर्णिक • 12 वर्ण)",
    varnaCount: 12,
    matraSum: 16,
    pattern12: "112112112112",
    laghuGuruStr: "सगण × 4 (११२ ११२ ११२ ११२)",
    ganaFormula: "सगण(११२) + सगण(११२) + सगण(११२) + सगण(११२)",
    sub: "12 वर्ण • मापनी: ११२ × 4",
    def: "तोटक 12 वर्णों का प्रवाहमय सम वर्णिक छंद है जिसमें चारों गण 'सगण (लघु-लघु-गुरु = ११२)' होते हैं।",
    rule: "• वर्णिक मापनी: ११२ ११२ ११२ ११२ (सगण × 4 = 12 वर्ण)।",
    distinction: "चारों सगणों की एकसमान गति इसे भुजंगप्रयात (१२२ × 4) से अलग करती है।",
    example: "जय राम रमा रमणं शमनं,\nभव ताप भयाकुल पाहि जनम्।।"
  },
  {
    id: "v_shardulvikridit",
    name: "शार्दूलविक्रीडित छंद (सम वर्णिक • 19 वर्ण)",
    varnaCount: 19,
    matraSum: 30,
    pattern12: "2221121211122212212",
    laghuGuruStr: "म-स-ज-स-त-त-ग (२२२ ११२ १२१ ११२ २२१ २२१ २)",
    ganaFormula: "मगण(२२२) + सगण(११२) + जगण(१२१) + सगण(११२) + तगण(२२१) + तगण(२२१) + गुरु(२)",
    sub: "19 वर्ण • 12 व 7 पर यति • म-स-ज-स-त-त-ग",
    def: "शार्दूलविक्रीडित संस्कृत व हिंदी का अत्यंत ओजस्वी और भव्य 19 वर्णों वाला सम वर्णिक छंद है, जिसमें 12 और 7 वर्णों पर यति होती है।",
    rule: "• वर्णिक मापनी: २२२ ११२ १२१ ११२ २२१ २२१ २ (19 वर्ण, 12+7 यति)।",
    distinction: "19 वर्णों की भव्य चाल और म-स-ज-स-त-त-ग गण-क्रम इसकी विशिष्ट पहचान है।",
    example: "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता,\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना।।"
  },
  {
    id: "v_sragdhara",
    name: "स्रग्धरा छंद (सम वर्णिक • 21 वर्ण)",
    varnaCount: 21,
    matraSum: 33,
    pattern12: "222212211111122122122",
    laghuGuruStr: "म-र-भ-न-य-य-य (7-7-7 पर यति)",
    ganaFormula: "मगण(२२२) + रगण(२१२) + भगण(२११) + नगण(१११) + यगण(१२२) × 3",
    sub: "21 वर्ण • 7 + 7 + 7 पर यति • म-र-भ-न-य-य-य",
    def: "स्रग्धरा 21 वर्णों का राजसी सम वर्णिक छंद है जिसमें सात-सात वर्णों पर तीन यतियाँ (7+7+7) और म-र-भ-न-य-य-य गण-क्रम होता है।",
    rule: "• वर्णिक मापनी: २२२ २१२ २११ १११ १२२ १२२ १२२ (21 वर्ण, 7+7+7 यति)।",
    distinction: "21 वर्णों में 7-7-7 की त्रि-यति और अंत में तीन यगण इसे अद्वितीय बनाते हैं।",
    example: "या सृष्टिः स्रष्टुराद्या वहति विधिहुतं या हविर्या च होत्री।\nये द्वे कालं विधत्तः श्रुतिविषयगुणा या स्थिता व्याप्य विश्वम्॥"
  },
  {
    id: "v_harini",
    name: "हरिणी छंद (सम वर्णिक • 17 वर्ण)",
    varnaCount: 17,
    matraSum: 25,
    pattern12: "11111222221211212",
    laghuGuruStr: "न-स-म-र-स-ल-ग (6 + 4 + 7 पर यति)",
    ganaFormula: "नगण(१११) + सगण(११२) + मगण(२२२) + रगण(२१२) + सगण(११२) + लघु(१) + गुरु(२)",
    sub: "17 वर्ण • 6 + 4 + 7 पर यति",
    def: "हरिणी 17 वर्णों का सम वर्णिक छंद है जिसमें 6, 4 और 7 वर्णों पर यति होती है।",
    rule: "• वर्णिक मापनी: १११ ११२ २२२ २१२ ११२ १ २ (17 वर्ण, 6+4+7 यति)।",
    distinction: "17 वर्णों के मन्दाक्रान्ता (4+6+7) और शिखरिणी (6+11) से इसका भेद यति व गण-क्रम से होता है।",
    example: "नवल जलदा छाया देती, सुधा बरसा रही।\nमधुर मुरली तानें गाती, व्यथा हरती रही॥"
  },
  {
    id: "v_prithvi",
    name: "पृथ्वी छंद (सम वर्णिक • 17 वर्ण)",
    varnaCount: 17,
    matraSum: 24,
    pattern12: "12111212111212212",
    laghuGuruStr: "ज-स-ज-स-य-ल-ग (8 + 9 पर यति)",
    ganaFormula: "जगण(१२१) + सगण(११२) + जगण(१२१) + सगण(११२) + यगण(१२२) + लघु(१) + गुरु(२)",
    sub: "17 वर्ण • 8 + 9 पर यति • ज-स-ज-स-य-ल-ग",
    def: "पृथ्वी 17 वर्णों का सम वर्णिक छंद है जिसके प्रत्येक चरण में ज-स-ज-स-य-ल-ग गण-क्रम तथा 8 व 9 वर्णों पर यति होती है।",
    rule: "• वर्णिक मापनी: १२१ ११२ १२१ ११२ १२२ १ २ (17 वर्ण, 8+9 यति)।",
    distinction: "17 वर्णों में 8+9 की यति और ज-स-ज-स-य-ल-ग गण इसे अन्य 17-वर्णी छंदों से भिन्न बनाते हैं।",
    example: "सुधा मधुर बोल लो, नयन प्रेम से खोल लो।\nसदा सरल भाव से, हृदय सत्य से तोल लो॥"
  }
];

function buildVarnikCatalogItem(item) {
  return {
    id: item.id,
    name: item.name,
    sub: item.sub,
    def: item.def + "\n• गण-विधान: " + item.ganaFormula + "\n• सूक्ष्म अंतर: " + item.distinction,
    rule: "• लगावली: " + item.laghuGuruStr + "\n• गण-क्रम: " + item.ganaFormula + "\n• कुल वर्ण: " + item.varnaCount,
    workLabel: "शास्त्रीय वर्णिक उदाहरण (" + item.varnaCount + " वर्ण • " + item.laghuGuruStr + ")",
    workText: item.example,
    moreEx: [item.example]
  };
}

var VARNIK_CHHAND_DATA = [
  { id: "v_savaiya_matt", name: "मत्तगयंद सवैया (वर्णिक • 23 वर्ण)", sub: "7 भगण (भानस) + 1 गुरु-गुरु (गागा) = 23 वर्ण", def: "मत्तगयंद सवैया में सात भगण (भानस × 7) और अंत में दो गुरु (गागा) आते हैं (कुल 23 वर्ण)।\n• सूक्ष्म अंतर: मदिरा सवैया (22 वर्ण, अंत में 1 गुरु) और चकोर सवैया (23 वर्ण, अंत में गाल) से इसका भेद अंतिम वर्ण-विधान से होता है।", rule: "• कुल वर्ण: 23 प्रति चरण।\n• गण सूत्र: भगण(भानस) × 7 + गुरु-गुरु(गागा)।", workLabel: "गण-वर्ण उदाहरण (23 वर्ण)", workText: "या लकुटी अरु कामरिया पर, राज तिहुँ पुर को तजि डारौं।\nभगण × 7 + गुरु-गुरु = 23 वर्ण", moreEx: ["धूरि भरे अति सोहत स्यामजू, तैसी बनी सिर सुंदर चोटी।"] },
  { id: "v_kavitta", name: "मनहरण कवित्त / घनाक्षरी (वर्णिक • 31 वर्ण)", sub: "16 व 15 वर्ण पर यति • अंत में गुरु", def: "मनहरण कवित्त (घनाक्षरी) में प्रत्येक चरण में 31 वर्ण होते हैं और 16 तथा 15 वर्णों पर यति होती है। चरणांत में प्रायः गुरु वर्ण आता है।", rule: "• कुल वर्ण: 31 प्रति चरण (16 + 15 पर यति)।\n• प्रायः चरणांत गुरु होता है।", workLabel: "वर्ण-यति उदाहरण (31 वर्ण)", workText: "प्यारी गोपिका के संग खेलत हैं रास रंग, मुरली की मधुर तान सुनावत हैं।\n16 वर्ण + 15 वर्ण = 31 वर्ण", moreEx: ["किसको पुकारे यहाँ रोकर अरण्य बीच, चोहे जो करो शरण्य तिहारे हैं।"] },
  { id: "v_vasanttilaka", name: "वसंततिलका (सम वर्णिक • 14 वर्ण)", sub: "तगण, भगण, जगण, जगण, गुरु, गुरु (14 वर्ण)", def: "वसंततिलका सम वर्णिक छंद है जिसके प्रत्येक चरण में 14 वर्ण होते हैं।", rule: "• कुल वर्ण: 14 प्रति चरण।\n• गण क्रम: तगण + भगण + जगण + जगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (14 वर्ण)", workText: "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता।\nत + भ + ज + ज + गु + गु = 14 वर्ण", moreEx: ["नान्या स्पृहा रघुपते हृदयेऽस्मदीये सत्यं वदामि च भवानखिलान्तरात्मा।"] },
  { id: "v_indravajra", name: "इंद्रवज्रा (सम वर्णिक • 11 वर्ण)", sub: "तगण, तगण, जगण, गुरु, गुरु (11 वर्ण)", def: "इंद्रवज्रा 11 वर्णों का सम वर्णिक छंद है। उपेंद्रवज्रा से इसका बारीक अंतर पहले वर्ण का है: इंद्रवज्रा गुरु (तगण) से शुरू होता है जबकि उपेंद्रवज्रा लघु (जगण) से।", rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: तगण + तगण + जगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (11 वर्ण)", workText: "स्यात् पावकः शीतलतामुपेयात्।\nत + त + ज + गु + गु = 11 वर्ण", moreEx: ["विद्या ददाति विनयं विनयाद्याति पात्रताम्।"] },
  { id: "v_upendravajra", name: "उपेंद्रवज्रा (सम वर्णिक • 11 वर्ण)", sub: "जगण, तगण, जगण, गुरु, गुरु (11 वर्ण)", def: "उपेंद्रवज्रा भी 11 वर्णों का सम वर्णिक छंद है, पर इसका आरंभ जगण से होता है। इंद्रवज्रा और उपेंद्रवज्रा के चरण मिलाने से 'उपजाति' छंद बनता है।", rule: "• कुल 11 वर्ण प्रति चरण।\n• गण क्रम: जगण + तगण + जगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (11 वर्ण)", workText: "त्वमेव माता च पिता त्वमेव।\nज + त + ज + गु + गु = 11 वर्ण", moreEx: ["त्वमेव विद्या द्रविणं त्वमेव।"] },
  { id: "v_bhujangaprayat", name: "भुजंगप्रयात / भुजंगी (सम वर्णिक • 12 वर्ण)", sub: "4 यगण (लगागा × 4 = 12 वर्ण)", def: "भुजंगप्रयात (भुजंगी) सम वर्णिक छंद है जिसके प्रत्येक चरण में 4 यगण आते हैं (कुल 12 वर्ण)।", rule: "• कुल 12 वर्ण प्रति चरण।\n• गण क्रम: यगण (लगागा) × 4।", workLabel: "गण सूत्र उदाहरण (12 वर्ण)", workText: "नमामीशमीशान निर्वाणरूपं।\nयगण × 4 = 12 वर्ण", moreEx: ["विभुं व्यापकं ब्रह्मवेदस्वरूपम्।"] },
  { id: "v_malini", name: "मालिनी (सम वर्णिक • 15 वर्ण)", sub: "नगण, नगण, मगण, यगण, यगण (15 वर्ण • 8 व 7 पर यति)", def: "मालिनी 15 वर्णों का सम वर्णिक छंद है जिसमें 8 और 7 वर्णों पर यति होती है।", rule: "• कुल 15 वर्ण प्रति चरण (8 + 7 पर यति)।\n• गण क्रम: नगण + नगण + मगण + यगण + यगण।", workLabel: "गण सूत्र उदाहरण (15 वर्ण)", workText: "न + न + म + य + य = 15 वर्ण", moreEx: ["प्रियतम करुणा के, नेह से हैं नहाए।"] },
  { id: "v_shikharini", name: "शिखरिणी (सम वर्णिक • 17 वर्ण)", sub: "यगण, मगण, नगण, सगण, भगण, लघु, गुरु (17 वर्ण • 6 व 11 पर यति)", def: "शिखरिणी 17 वर्णों का सम वर्णिक छंद है जिसमें 6 और 11 वर्णों पर यति होती है।", rule: "• कुल 17 वर्ण प्रति चरण (6 + 11 पर यति)।\n• गण क्रम: यगण + मगण + नगण + सगण + भगण + लघु + गुरु।", workLabel: "गण सूत्र उदाहरण (17 वर्ण)", workText: "य + म + न + स + भ + ल + गु = 17 वर्ण", moreEx: ["अहो वा किं कुर्यां, कथमिह मया जीवितमिदम्।"] },
  { id: "v_mandakranta", name: "मन्दाक्रान्ता (सम वर्णिक • 17 वर्ण)", sub: "मगण, भगण, नगण, तगण, तगण, गुरु, गुरु (17 वर्ण • 4, 6, 7 पर यति)", def: "मन्दाक्रान्ता भी 17 वर्णों का छंद है, पर शिखरिणी से इसका गण-क्रम (म, भ, न, त, त, गु, गु) और यति (4, 6, 7) भिन्न होते हैं।", rule: "• कुल 17 वर्ण प्रति चरण (4, 6, 7 पर यति)।\n• गण क्रम: मगण + भगण + नगण + तगण + तगण + गुरु + गुरु।", workLabel: "गण सूत्र उदाहरण (17 वर्ण)", workText: "म + भ + न + त + त + गु + गु = 17 वर्ण", moreEx: ["कश्चित्कान्ताविरहगुरुणा स्वाधिकारात्प्रमत्तः।"] }
].concat(VARNIK_CHHAND_CATALOG.map(buildVarnikCatalogItem));

function getChhandCatalogIndex() {
  var all = [];
  (MATRIK_CHHAND_DATA || []).forEach(function(m) {
    all.push(Object.assign({}, m, { category: "मात्रिक" }));
  });
  (VARNIK_CHHAND_DATA || []).forEach(function(v) {
    all.push(Object.assign({}, v, { category: "वर्णिक" }));
  });
  return all;
}

function getFilteredDropTapList(list) {
  if (!filterChhandId) return list;
  var matched = list.filter(function(item) { return item.id === filterChhandId; });
  return matched.length ? matched : list;
}

function openChhandInCatalog(chhandId, tabKind) {
  if (!chhandId) return;
  chhandHubTab = tabKind || (chhandId.indexOf("m_") === 0 ? "matrik" : "varnik");
  openDropTapIds[chhandId] = true;
  filterChhandId = chhandId;
  openManchSub("matra");
  renderMatraPane();
}

function clearChhandCatalogFilter() {
  filterChhandId = "";
  renderMatraPane();
}

function setChhandHubTab(subTab) {
  chhandHubTab = subTab || "ganak";
  filterChhandId = "";
  renderMatraPane();
}

function renderDropTapList(list) {
  var items = getFilteredDropTapList(list || []);
  var filterBar = filterChhandId
    ? "<div class=\"active-filter-bar show\" style=\"margin-bottom:10px;\"><span>🎯 चयनित छंद की शास्त्रीय व्याख्या व उदाहरण दिखाया जा रहा है</span><button type=\"button\" class=\"clear-filter-btn\" onclick=\"clearChhandCatalogFilter()\">सभी छंद देखें</button></div>"
    : "";
  return filterBar + items.map(function(item) {
    var isOpen = !!openDropTapIds[item.id];
    var moreHtml = (item.moreEx && item.moreEx.length)
      ? "<div style=\"margin-top:8px; font-size:12.5px; color:var(--text-muted);\"><strong>अतिरिक्त उदाहरण:</strong><div class=\"chhand-example-box\">" + esc(item.moreEx.join("\n• ")) + "</div></div>"
      : "";
    return "<div class=\"chhand-guide-card\" style=\"margin-bottom:10px;\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer;\" onclick=\"openDropTapIds[dec('" + arg(item.id) + "')]=!openDropTapIds[dec('" + arg(item.id) + "')]; renderMatraPane()\">" +
        "<div style=\"min-width:0; flex:1;\">" +
          "<div style=\"font-family:'Yatra One',serif; font-size:17px; color:var(--primary);\">" + esc(item.name) + "</div>" +
          "<div style=\"font-size:12px; color:var(--text-muted); margin-top:2px;\">" + esc(item.sub || "") + "</div>" +
        "</div>" +
        "<span class=\"mini-badge\">" + (isOpen ? "छुपाएँ ▲" : "देखें ▼") + "</span>" +
      "</div>" +
      (isOpen ? (
        "<div style=\"margin-top:12px; padding-top:10px; border-top:1px dashed var(--border); font-size:13.5px; line-height:1.7;\">" +
          "<div style=\"white-space:pre-line;\">" + esc(item.def || "") + "</div>" +
          (item.rule ? "<div style=\"margin-top:8px; background:var(--bg); padding:9px 11px; border-radius:10px; white-space:pre-line; font-size:13px;\"><strong>शास्त्रीय विधान व नियम:</strong>\n" + esc(item.rule) + "</div>" : "") +
          (item.workText ? "<div style=\"margin-top:8px;\"><strong>" + esc(item.workLabel || "उदाहरण") + ":</strong><div class=\"chhand-example-box\">" + esc(item.workText) + "</div></div>" : "") +
          moreHtml +
        "</div>"
      ) : "") +
    "</div>";
  }).join("");
}

/* ================= PROSODY ENGINE (मात्रिक: मात्रा/कल/मापनी • वर्णिक: गण/वर्ण) ================= */
/* [v217 ZERO-OVERWRITE]: Retired legacy analyzeHindiWord() — single canonical owner: 04a-chhand-core-catalog.js */

/* [v217 ZERO-OVERWRITE]: Retired legacy analyzeHindiLine() — single canonical owner: 04a-chhand-core-catalog.js */

function splitCharanMatras(line) {
  var parts = String(line || "").split(/[,।॥;]+/).map(function(s) { return s.trim(); }).filter(Boolean);
  if (parts.length >= 2) {
    return parts.map(function(p) {
      var an = analyzeHindiLine(p);
      return { text: p, total: an.total, tokens: an.tokens };
    });
  }
  var fullAn = analyzeHindiLine(line);
  return [{ text: String(line || "").trim(), total: fullAn.total, tokens: fullAn.tokens }];
}

function getLineRhymeEnding(line) {
  var cleaned = String(line || "").replace(/[।॥,.!?;:"'‘’“”\-—]+$/g, "").trim();
  if (!cleaned) return { word: "", key: "" };
  var words = cleaned.split(/\s+/);
  var lastWord = words[words.length - 1] || "";
  var toks = analyzeHindiWord(lastWord);
  var tail = toks.slice(-2).map(function(t) { return t.text; }).join("");
  return { word: lastWord, key: tail };
}

function computeVarnikGanaFormula(tokens) {
  var GANA_MAP = {
    "122": "यगण (लगागा)",
    "222": "मगण (गागागा)",
    "221": "तगण (गागाल)",
    "212": "रगण (गालगा)",
    "121": "जगण (लगाल)",
    "211": "भगण (भानस)",
    "111": "नगण (ललल)",
    "112": "सगण (ललगा)"
  };
  var wStr = tokens.map(function(t) { return String(t.weight); }).join("");
  var ganas = [];
  for (var i = 0; i + 3 <= wStr.length; i += 3) {
    var trip = wStr.slice(i, i + 3);
    ganas.push(GANA_MAP[trip] || trip);
  }
  var rem = wStr.slice(Math.floor(wStr.length / 3) * 3);
  if (rem) {
    ganas.push(rem.split("").map(function(c) { return c === "2" ? "गुरु (गा)" : "लघु (ल)"; }).join(" + "));
  }
  return { count: tokens.length, wStr: wStr, ganaStr: ganas.join(" • ") };
}

function detectVarnikChhandMatch(lineStats) {
  if (!lineStats || !lineStats.length) return null;
  var first = lineStats[0];
  var vCount = first.tokens.length;
  var sameVarna = lineStats.every(function(st) { return Math.abs(st.tokens.length - vCount) <= 1; });
  if (!sameVarna) return null;
  var w = first.tokens.map(function(t) { return String(t.weight); }).join("");

  for (var i = 0; i < VARNIK_CHHAND_CATALOG.length; i++) {
    var cat = VARNIK_CHHAND_CATALOG[i];
    if (cat.pattern12 === w) {
      return {
        id: cat.id,
        category: "varnik",
        name: cat.name,
        status: cat.sub,
        reason: cat.def + "\n• गण-क्रम: " + cat.ganaFormula,
        distinction: cat.distinction
      };
    }
  }

  // मुक्त वर्णिक (घनाक्षरी / कवित्त) — गण-क्रम नहीं, केवल वर्ण-संख्या (31/32/33) व पदांत देखा जाता है
  if (vCount === 31 && lineStats.every(function(st) { return st.tokens.length === 31 && st.tokens[30].weight === 2; })) {
    return {
      id: "v_manharan_kavitt",
      category: "varnik",
      name: "मनहरण कवित्त / घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)",
      status: "31 वर्ण • 16+15 यति • अंत गुरु (गा)",
      reason: "प्रत्येक चरण में ठीक 31 वर्ण (16 व 15 पर यति) तथा अंतिम वर्ण गुरु (गा) है।",
      distinction: "मनहरण कवित्त मुक्त वर्णिक छंद है जिसमें गण-क्रम के बजाय वर्ण-संख्या व यति प्रमुख है।"
    };
  }
  if (vCount === 32 && lineStats.every(function(st) { return st.tokens.length === 32 && st.lastTwoW === "21"; })) {
    return {
      id: "v_manharan_kavitt",
      category: "varnik",
      name: "रूप घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      status: "32 वर्ण • 16+16 यति • अंत गुरु-लघु (गा ल)",
      reason: "प्रत्येक चरण में 32 वर्ण (16+16 यति) तथा अंत में गुरु-लघु (२ १) है।",
      distinction: "मनहरण (31 वर्ण) से 1 वर्ण अधिक और अंत में गुरु-लघु।"
    };
  }
  if (vCount === 33 && lineStats.every(function(st) { return st.tokens.length === 33; })) {
    return {
      id: "v_manharan_kavitt",
      category: "varnik",
      name: "देव घनाक्षरी (मुक्त वर्णिक • 33 वर्ण)",
      status: "33 वर्ण • 8+8+8+9 यति • अंत तीन लघु",
      reason: "प्रत्येक चरण में 33 वर्ण हैं।",
      distinction: "घनाक्षरी का 33-वर्णी रूप।"
    };
  }
  // अन्य वर्णवृत्त छंदों में केवल सटीक गण-क्रम (pattern12) मिलने पर ही पहचान होगी — वर्ण-संख्या से अनुमान नहीं!
  return null;
}

function detectChhandFromLines(linesArr) {
  if (!linesArr || !linesArr.length) {
    return {
      id: "",
      category: "matrik",
      statusLabel: "प्रतीक्षा",
      name: "पंक्ति लिखें",
      reason: "मात्रिक छंदों में मात्रा/कल/मापनी और वर्णिक छंदों में वर्ण/गण-क्रम की जाँच हेतु ऊपर पंक्तियाँ लिखें।",
      caution: "दोहा, सोरठा, बरवै, उल्लाला आदि में चरणों के बीच अल्पविराम (,) लगाने से चरण-वार सटीक जाँच होती है।"
    };
  }

  var lineStats = linesArr.map(function(ln) {
    var an = analyzeHindiLine(ln);
    var chObjs = splitCharanMatras(ln);
    var chTotals = chObjs.map(function(c) { return c.total; });
    var lastTwoW = an.tokens.slice(-2).map(function(t) { return t.weight; }).join("");
    return { text: ln, total: an.total, tokens: an.tokens, charanObjs: chObjs, charans: chTotals, lastTwoW: lastTwoW };
  });

  var isDohaDal = function(st) { return st.charans.length === 2 && st.charans[0] === 13 && st.charans[1] === 11; };
  var isSorathaDal = function(st) { return st.charans.length === 2 && st.charans[0] === 11 && st.charans[1] === 13; };
  var isBarvaiDal = function(st) { return st.charans.length === 2 && st.charans[0] === 12 && st.charans[1] === 7; };
  var isUllalaDal = function(st) { return st.charans.length === 2 && st.charans[0] === 15 && st.charans[1] === 13; };

  if (linesArr.length === 6) {
    var firstTwoDoha = lineStats.slice(0, 2).every(isDohaDal);
    var lastFour24 = lineStats.slice(2, 6).every(function(st) { return st.total === 24; });
    if (firstTwoDoha && lastFour24) {
      return {
        id: "m_kundaliya",
        category: "matrik",
        statusLabel: "6 चरण • दोहा + रोला",
        name: "कुण्डलिया छंद (विषम संयुक्त मात्रिक)",
        reason: "प्रारंभ के 2 दल दोहा (13+11) और अंतिम 4 पंक्तियाँ रोला (24 मात्रा) के विधान में हैं।",
        caution: "कुण्डलिया में जिस शब्द से छंद शुरू होता है, उसी शब्द से समापन और दूसरे चरण की तीसरे चरण में पुनरावृत्ति आवश्यक है।"
      };
    }
    var firstFour24 = lineStats.slice(0, 4).every(function(st) { return st.total === 24; });
    var lastTwo28 = lineStats.slice(4, 6).every(function(st) { return st.total === 28 || isUllalaDal(st); });
    if (firstFour24 && lastTwo28) {
      return {
        id: "m_chhappay",
        category: "matrik",
        statusLabel: "6 चरण • रोला + उल्लाला",
        name: "छप्पय छंद (विषम संयुक्त मात्रिक)",
        reason: "प्रारंभ की 4 पंक्तियाँ रोला (24 मात्रा) तथा अंतिम 2 पंक्तियाँ उल्लाला (28 मात्रा) के विधान में हैं।",
        caution: "चरणांत की लय और यति का मिलान अवश्य देखें।"
      };
    }
  }

  if (lineStats.every(isDohaDal)) {
    return {
      id: "m_doha",
      category: "matrik",
      statusLabel: linesArr.length >= 2 ? "पूर्ण दोहा (13 + 11)" : "दोहा दल (13 + 11)",
      name: "दोहा छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 13 और सम चरण में 11 मात्राएँ (कुल 24 मात्रा प्रति दल) पूर्णतः शुद्ध हैं।",
      caution: "दोहा के सम चरण के अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २) तथा समतुकांतता (तुक) का ध्यान रखें।"
    };
  }
  if (lineStats.every(isSorathaDal)) {
    return {
      id: "m_soratha",
      category: "matrik",
      statusLabel: linesArr.length >= 2 ? "पूर्ण सोरठा (11 + 13)" : "सोरठा दल (11 + 13)",
      name: "सोरठा छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 11 और सम चरण में 13 मात्राएँ (कुल 24 मात्रा प्रति दल) पूर्णतः शुद्ध हैं।",
      caution: "सोरठा में प्रायः विषम चरणों (11 मात्रा वाले भाग) के अंत में तुक मिलती है।"
    };
  }
  if (lineStats.every(isBarvaiDal)) {
    return {
      id: "m_barvai",
      category: "matrik",
      statusLabel: "बरवै विधान (12 + 7)",
      name: "बरवै छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 12 और सम चरण में 7 मात्राएँ (कुल 19 मात्रा) पूर्णतः शुद्ध हैं।",
      caution: "सम चरण के अंत में प्रायः जगण (१ २ १) की लय आती है।"
    };
  }
  if (lineStats.every(isUllalaDal)) {
    return {
      id: "m_ullala",
      category: "matrik",
      statusLabel: "उल्लाला विधान (15 + 13)",
      name: "उल्लाला छंद (अर्द्धसम मात्रिक)",
      reason: "विषम चरण में 15 और सम चरण में 13 मात्राएँ (कुल 28 मात्रा) प्राप्त हुई हैं।",
      caution: "चरणांत की लय और तुक का मिलान अवश्य देखें।"
    };
  }

  var varnikMatch = detectVarnikChhandMatch(lineStats);
  if (varnikMatch) {
    return {
      id: varnikMatch.id,
      category: "varnik",
      statusLabel: varnikMatch.status,
      name: varnikMatch.name,
      reason: varnikMatch.reason,
      caution: "वर्णिक छंद में मात्राओं की गणना नहीं होती; वर्णों की संख्या व गण-क्रम (यमाताराजभानसलगा) देखा जाता है।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 15; })) {
    var all15GuruLaghu = lineStats.every(function(st) { return st.lastTwoW === "21"; });
    if (all15GuruLaghu) {
      return {
        id: "m_chaupai_hindi",
        category: "matrik",
        statusLabel: "15 मात्रा • अंत में गुरु-लघु (२ १)",
        name: "हिंदी चौपाई (15 मात्रा सम मात्रिक)",
        reason: "प्रत्येक चरण में 15 मात्राएँ हैं और अंत में गुरु-लघु (२ १) का विधान है।",
        caution: "चौपाई (16 मात्रा) व हिंदी चौपाई (15 मात्रा) के मात्रा-भेद का ध्यान रखें।"
      };
    }
    return {
      id: "m_chaupai_hindi",
      category: "matrik",
      statusLabel: "15 मात्रा प्रति चरण",
      name: "15 मात्रिक छंद विधान",
      reason: "प्रत्येक चरण में ठीक 15 मात्राएँ प्राप्त हुई हैं।",
      caution: "तुकांतता और लय का मिलान स्वयं भी अवश्य जाँचें।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 16; })) {
    var all16GuruGuru = lineStats.every(function(st) { return st.lastTwoW === "22"; });
    var all16GuruLaghu = lineStats.every(function(st) { return st.lastTwoW === "21"; });
    var all16LaghuGuru = lineStats.every(function(st) { return st.lastTwoW === "12"; });
    var chName16 = "चौपाई छंद (सम मात्रिक)";
    var chStatus16 = "16 मात्रा प्रति चरण";
    var chReason16 = "प्रत्येक चरण में ठीक 16-16 मात्राएँ हैं।";
    var chCaution16 = "चौपाई के प्रत्येक चरण में 16 मात्राएँ होती हैं और चरणांत में जगण (१ २ १) या तगण (२ २ १) से बचने का विधान माना जाता है।";
    if (all16GuruGuru) {
      chName16 = "16 मात्रिक छंद (अंत में दो गुरु • २ २)";
      chStatus16 = "16 मात्रा • अंत में दो गुरु (२ २)";
      chReason16 = "प्रत्येक चरण में 16 मात्राएँ हैं तथा चरणांत में दो गुरु (२ २) प्राप्त हुए हैं।";
      chCaution16 = "चरणांत की मापनी/लय और तुक का मिलान अवश्य देखें।";
    } else if (all16GuruLaghu || all16LaghuGuru) {
      chName16 = "चौपाई छंद (16 मात्रा सम मात्रिक)";
      chStatus16 = "16 मात्रा • संतुलित चरणांत";
      chReason16 = "प्रत्येक चरण में ठीक 16-16 मात्राएँ और चरणांत में संतुलित लघु-गुरु क्रम है।";
      chCaution16 = "दो-दो चरणों में तुक का मिलान अवश्य देखें।";
    }
    return { id: "m_chaupai", category: "matrik", statusLabel: chStatus16, name: chName16, reason: chReason16, caution: chCaution16 };
  }

  if (lineStats.every(function(st) { return st.total === 24; })) {
    var has11_13 = lineStats.every(function(st) { return st.charans.length === 2 && st.charans[0] === 11 && st.charans[1] === 13; });
    if (has11_13) {
      return {
        id: "m_rola",
        category: "matrik",
        statusLabel: "24 मात्रा • 11 + 13 यति",
        name: "रोला छंद (सम मात्रिक)",
        reason: "प्रत्येक पंक्ति में 11 और 13 मात्राओं पर यति के साथ कुल 24 मात्राएँ हैं।",
        caution: "रोला में दो-दो पंक्तियों की तुक मिलना आवश्यक है।"
      };
    }
    return {
      id: "m_rola",
      category: "matrik",
      statusLabel: "24 मात्रा संरचना",
      name: "दोहा / रोला (24 मात्रिक संरचना)",
      reason: "प्रत्येक पंक्ति में कुल 24 मात्राएँ हैं। यदि 13+11 पर विराम है तो दोहा-दल, और 11+13 पर यति है तो रोला है।",
      caution: "यति या चरण-विभाजन स्पष्ट करने के लिए अल्पविराम (,) का प्रयोग करें।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 26; })) {
    var all26LaghuGuru = lineStats.every(function(st) { return st.lastTwoW === "12"; });
    return {
      id: "m_gitika",
      category: "matrik",
      statusLabel: all26LaghuGuru ? "26 मात्रा • गीतिका विधान" : "26 मात्रा संरचना",
      name: all26LaghuGuru ? "गीतिका छंद (सम मात्रिक)" : "गीतिका / उल्लाला (26 मात्रा संरचना)",
      reason: "प्रत्येक चरण में कुल 26 मात्राएँ प्राप्त हुई हैं" + (all26LaghuGuru ? " और अंत में लघु-गुरु (१ २) है।" : "।"),
      caution: "गीतिका में 14 और 12 मात्राओं पर यति तथा अंत में लघु-गुरु (१ २) की लय देखी जाती है।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 27; })) {
    return {
      id: "m_sargitika",
      category: "matrik",
      statusLabel: "27 मात्रा • सार विधान",
      name: "सार छंद (सम मात्रिक • 27 मात्रा)",
      reason: "प्रत्येक चरण में 27 मात्राएँ प्राप्त हुई हैं (16 + 11 पर यति का विधान)।",
      caution: "सार छंद के चरणांत में प्रायः गुरु-लघु (२ १) की लय आती है।"
    };
  }

  if (lineStats.every(function(st) { return st.total === 28; })) {
    var all28LaghuGuru = lineStats.every(function(st) { return st.lastTwoW === "12"; });
    return {
      id: "m_harigitika",
      category: "matrik",
      statusLabel: all28LaghuGuru ? "28 मात्रा • हरिगीतिका विधान" : "28 मात्रा संरचना",
      name: all28LaghuGuru ? "हरिगीतिका छंद (सम मात्रिक)" : "हरिगीतिका / उल्लाला (28 मात्रा संरचना)",
      reason: "प्रत्येक पंक्ति में कुल 28 मात्राएँ प्राप्त हुई हैं" + (all28LaghuGuru ? " और अंत में लघु-गुरु (१ २) है।" : "।"),
      caution: "हरिगीतिका में 16+12 पर यति (अंत में लघु-गुरु) और उल्लाला में 15+13 का विधान होता है।"
    };
  }

  var nearestId = getSuggestedTargetChhand(lineStats);
  var labelMap = {
    doha: "संभावित छंद: दोहा (13 + 11) — मात्रा अंतर",
    soratha: "संभावित छंद: सोरठा (11 + 13) — मात्रा अंतर",
    chaupai: "संभावित छंद: चौपाई (16 मात्रा) — मात्रा अंतर",
    rola: "संभावित छंद: रोला (24 मात्रा) — मात्रा अंतर",
    gitika: "संभावित छंद: गीतिका (26 मात्रा) — मात्रा अंतर",
    harigitika: "संभावित छंद: हरिगीतिका (28 मात्रा) — मात्रा अंतर",
    barvai: "संभावित छंद: बरवै (12 + 7) — मात्रा अंतर"
  };

  return {
    id: "",
    category: "matrik",
    statusLabel: "मात्रा सुधार अपेक्षित",
    name: labelMap[nearestId] || "मात्रिक / वर्णिक काव्य पंक्तियाँ (जाँच पूर्ण)",
    reason: "दी गई पंक्तियों की मात्राएँ या चरण-विभाजन किसी एक मानक छंद से पूर्णतः मेल नहीं खा रहे। नीचे ‘रचना में त्रुटि व सुधार सुझाव’ में सटीक विवरण देखें।",
    caution: "मात्रिक छंद में मात्राएँ/कल/मापनी और वर्णिक छंद में वर्ण व गण-क्रम नीचे दिया गया है।"
  };
}

function getSuggestedTargetChhand(lineStats) {
  var targetId = (typeof state !== "undefined" && state.matraTargetChhand) ? state.matraTargetChhand : "auto";
  if (targetId && targetId !== "auto") return targetId;
  if (!lineStats || !lineStats.length) return "";
  var avg = lineStats.reduce(function(s, x) { return s + x.total; }, 0) / lineStats.length;
  var commaLines = lineStats.filter(function(x) { return x.charans.length === 2; });
  if (commaLines.length > 0 && Math.abs(avg - 24) <= 4) {
    var avgC1 = commaLines.reduce(function(s, x) { return s + x.charans[0]; }, 0) / commaLines.length;
    return (avgC1 <= 11.8) ? "soratha" : "doha";
  }
  if (Math.abs(avg - 16) <= 3) return "chaupai";
  if (Math.abs(avg - 24) <= 3) return "rola";
  if (Math.abs(avg - 26) <= 3) return "gitika";
  if (Math.abs(avg - 28) <= 3) return "harigitika";
  if (commaLines.length > 0 && Math.abs(avg - 19) <= 3) return "barvai";
  return "";
}

function buildChhandImprovementSuggestions(linesArr) {
  if (!linesArr || !linesArr.length) return [];
  var tips = [];

  var lineStats = linesArr.map(function(ln) {
    var an = analyzeHindiLine(ln);
    var chObjs = splitCharanMatras(ln);
    var ch = chObjs.map(function(c) { return c.total; });
    return { text: ln, total: an.total, tokens: an.tokens, charanObjs: chObjs, charans: ch };
  });

  var targetId = getSuggestedTargetChhand(lineStats);

  lineStats.forEach(function(st, idx) {
    var pNo = idx + 1;
    var lastThree = st.tokens.slice(-3).map(function(t) { return t.weight; }).join("");

    if (targetId === "doha") {
      if (st.charans.length < 2) {
        tips.push("पंक्ति " + pNo + ": दोहा के विषम (13 मात्रा) व सम (11 मात्रा) चरण स्पष्ट करने हेतु बीच में अल्पविराम (,) लगाएँ।");
      } else {
        var d1 = st.charans[0] - 13;
        var d2 = st.charans[1] - 11;
        if (d1 !== 0) {
          tips.push("पंक्ति " + pNo + " — प्रथम चरण (“" + st.charanObjs[0].text + "”): दोहा में 13 मात्राएँ होनी चाहिए, अभी " + st.charans[0] + " हैं (" + (d1 > 0 ? (d1 + " मात्रा कम करें") : (Math.abs(d1) + " मात्रा बढ़ाएँ")) + ")।");
        }
        if (d2 !== 0) {
          tips.push("पंक्ति " + pNo + " — द्वितीय चरण (“" + st.charanObjs[1].text + "”): दोहा में 11 मात्राएँ होनी चाहिए, अभी " + st.charans[1] + " हैं (" + (d2 > 0 ? (d2 + " मात्रा कम करें") : (Math.abs(d2) + " मात्रा बढ़ाएँ")) + ")।");
        }
      }
    } else if (targetId === "soratha") {
      if (st.charans.length < 2) {
        tips.push("पंक्ति " + pNo + ": सोरठा में प्रथम (11 मात्रा) व द्वितीय (13 मात्रा) चरण अलग करने हेतु अल्पविराम (,) लगाएँ।");
      } else {
        var s1 = st.charans[0] - 11;
        var s2 = st.charans[1] - 13;
        if (s1 !== 0) tips.push("पंक्ति " + pNo + " — प्रथम चरण (“" + st.charanObjs[0].text + "”): सोरठा में 11 मात्राएँ होनी चाहिए, अभी " + st.charans[0] + " हैं (" + (s1 > 0 ? (s1 + " मात्रा कम करें") : (Math.abs(s1) + " मात्रा बढ़ाएँ")) + ")।");
        if (s2 !== 0) tips.push("पंक्ति " + pNo + " — द्वितीय चरण (“" + st.charanObjs[1].text + "”): सोरठा में 13 मात्राएँ होनी चाहिए, अभी " + st.charans[1] + " हैं (" + (s2 > 0 ? (s2 + " मात्रा कम करें") : (Math.abs(s2) + " मात्रा बढ़ाएँ")) + ")।");
      }
    } else if (targetId === "chaupai") {
      var diffC = st.total - 16;
      if (diffC !== 0) {
        tips.push("पंक्ति " + pNo + ": चौपाई के प्रत्येक चरण में 16 मात्राएँ होनी चाहिए, अभी " + st.total + " हैं (" + (diffC > 0 ? (diffC + " मात्रा कम करें") : (Math.abs(diffC) + " मात्रा बढ़ाएँ")) + ")।");
      }
      if (lastThree === "121" || lastThree === "221") {
        tips.push("पंक्ति " + pNo + ": चौपाई के चरणांत में जगण (१ २ १) या तगण (२ २ १) आने से लय में खटक आ सकती है; अंत में गुरु या सम-लय रखें।");
      }
    } else if (targetId === "rola") {
      var diffR = st.total - 24;
      if (diffR !== 0) tips.push("पंक्ति " + pNo + ": रोला में कुल 24 मात्राएँ (11 + 13 पर यति) होनी चाहिए, अभी " + st.total + " हैं (" + (diffR > 0 ? (diffR + " मात्रा कम करें") : (Math.abs(diffR) + " मात्रा बढ़ाएँ")) + ")।");
    } else if (targetId === "gitika") {
      var diffG = st.total - 26;
      if (diffG !== 0) tips.push("पंक्ति " + pNo + ": गीतिका में कुल 26 मात्राएँ (14 + 12 पर यति) होनी चाहिए, अभी " + st.total + " हैं (" + (diffG > 0 ? (diffG + " मात्रा कम करें") : (Math.abs(diffG) + " मात्रा बढ़ाएँ")) + ")।");
    } else if (targetId === "harigitika") {
      var diffH = st.total - 28;
      if (diffH !== 0) tips.push("पंक्ति " + pNo + ": हरिगीतिका में कुल 28 मात्राएँ (16 + 12 पर यति) होनी चाहिए, अभी " + st.total + " हैं (" + (diffH > 0 ? (diffH + " मात्रा कम करें") : (Math.abs(diffH) + " मात्रा बढ़ाएँ")) + ")।");
    } else if (targetId === "barvai") {
      if (st.charans.length < 2) {
        tips.push("पंक्ति " + pNo + ": बरवै में 12 + 7 मात्राओं के बीच अल्पविराम (,) लगाएँ।");
      } else {
        if (st.charans[0] !== 12) tips.push("पंक्ति " + pNo + " — प्रथम चरण: बरवै में 12 मात्राएँ होनी चाहिए, अभी " + st.charans[0] + " हैं।");
        if (st.charans[1] !== 7) tips.push("पंक्ति " + pNo + " — द्वितीय चरण: बरवै में 7 मात्राएँ होनी चाहिए, अभी " + st.charans[1] + " हैं।");
      }
    }
  });

  for (var k = 0; k + 1 < linesArr.length; k += 2) {
    var r1 = getLineRhymeEnding(linesArr[k]);
    var r2 = getLineRhymeEnding(linesArr[k + 1]);
    if (r1.word && r2.word) {
      if (window.KC_AROOZ_API && typeof window.KC_AROOZ_API.compareQafiya === "function") {
        var cmpLeg = window.KC_AROOZ_API.compareQafiya(r1.word, r2.word, { isUrdu: false });
        if (!cmpLeg.ok) {
          tips.push("तुक (अंत्यानुप्रास) जाँच: पंक्ति " + (k + 1) + " (“" + r1.word + "”) व पंक्ति " + (k + 2) + " (“" + r2.word + "”) — " + cmpLeg.reason + "।");
        }
      } else if (r1.key && r2.key && r1.word.slice(-1) !== r2.word.slice(-1)) {
        tips.push("तुक (अंत्यानुप्रास) जाँच: पंक्ति " + (k + 1) + " (“" + r1.word + "”) और पंक्ति " + (k + 2) + " (“" + r2.word + "”) के अंतिम वर्ण में तुक नहीं मिल रही।");
      }
    }
  }

  return tips;
}

/* [v217 ZERO-OVERWRITE]: Retired legacy updateMatraResultsOnly() — single canonical owner: 04a-chhand-core-catalog.js */

/* [v217 ZERO-OVERWRITE]: Retired legacy renderMatraPane() — single canonical owner: 04a-chhand-core-catalog.js */

var DEVANAGARI_LETTERS = ["अ","आ","इ","ई","उ","ऊ","ए","ऐ","ओ","औ","क","ख","ग","घ","च","छ","ज","झ","ट","ठ","ड","ढ","त","थ","द","ध","न","प","फ","ब","भ","म","य","र","ल","व","श","ष","स","ह"];
function getFirstHindiLetter(str) {
  var s = String(str || "");
  var skipChars = " \t\n“\"\'‘’(\[—\-✦❖*0-9०-९.।॥,";
  while (s.length && skipChars.indexOf(s.charAt(0)) !== -1) {
    s = s.slice(1);
  }
  return s ? s.charAt(0) : "";
}
function renderAntakshariPane() {
  var box = document.getElementById("manch-antakshari"); if (!box) return;
  var sel = state.antakshariLetter || "क";
  var matched = state.poems.filter(function(p) { return getFirstHindiLetter(p.content) === sel || getFirstHindiLetter(p.title) === sel; });
  box.innerHTML = "<div class=\"section-head\" style=\"margin-top:0;\"><h2 class=\"section-title\">🔤 काव्य-अंताक्षरी</h2><span class=\"section-hint\">अक्षर चुनें</span></div><div class=\"akshara-grid\">" + DEVANAGARI_LETTERS.map(function(ch) {
    return "<button class=\"ak-btn " + (sel === ch ? "active" : "has-poems") + "\" onclick=\"state.antakshariLetter=\'" + ch + "\'; renderAntakshariPane()\">" + ch + "</button>";
  }).join("") + "</div><h3 class=\"section-title\">✦ ‘" + esc(sel) + "’ अक्षर से रचनाएँ (" + matched.length + ")</h3>" + (matched.length ? ("<div class=\"cards-grid two-col\">" + matched.map(poemCardHTML).join("") + "</div>") : ("<div class=\"empty-box\">‘" + esc(sel) + "’ से कोई रचना नहीं मिली।</div>"));
}

function drawCertificateCanvas(triggerDownload) {
  var canvas = document.getElementById("cert-canvas"); if (!canvas) return;
  var ctx = canvas.getContext("2d"); var W = 1400, H = 1000;
  var title = (state.certTitle || "चौपाल गौरव सम्मान-पत्र").trim();
  var recipient = (state.certName || "सम्मानित रचनाकार").trim();
  var award = (state.certAward || "विशिष्ट काव्य सम्मान").trim();
  var reason = (state.certReason || "").trim();
  var dateStr = (state.certDate || "").trim();
  var signStr = (state.certSign || "राहुल द्विवेदी 'स्मित'").trim();

  var loadLogo = function(src) {
    return new Promise(function(resolve) {
      var target = String(src || "").trim() || window.KC_LOGO_FALLBACK_DATA_URL || "";
      if (!target) return resolve(null);
      var retried = false;
      var img = new Image();
      if (target.indexOf("data:") !== 0) img.crossOrigin = "anonymous";
      img.onload = function() { resolve(img); };
      img.onerror = function() {
        if (!retried && window.KC_LOGO_FALLBACK_DATA_URL && target !== window.KC_LOGO_FALLBACK_DATA_URL) {
          retried = true;
          img.crossOrigin = null;
          img.src = window.KC_LOGO_FALLBACK_DATA_URL;
          return;
        }
        resolve(null);
      };
      img.src = target;
    });
  };

  loadLogo(state.settings.logo || "").then(function(logoImg) {
    var bgGrad = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 920);
    bgGrad.addColorStop(0, "#FFFDF7");
    bgGrad.addColorStop(0.65, "#FBF0D8");
    bgGrad.addColorStop(1, "#EED19B");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#6B111B"; ctx.lineWidth = 14; ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.strokeStyle = "#C6922C"; ctx.lineWidth = 5; ctx.strokeRect(54, 54, W - 108, H - 108);
    ctx.strokeStyle = "#8C5A12"; ctx.lineWidth = 1.8; ctx.strokeRect(68, 68, W - 136, H - 136);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    var yCur = 148;

    if (logoImg) {
      var sz = 104;
      ctx.save();
      ctx.beginPath(); ctx.arc(W / 2, 128, sz / 2, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
      ctx.drawImage(logoImg, W / 2 - sz / 2, 128 - sz / 2, sz, sz);
      ctx.restore();
      ctx.strokeStyle = "#C6922C"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, 128, sz / 2 + 2, 0, Math.PI * 2); ctx.stroke();
      yCur = 228;
    }

    ctx.fillStyle = "#6B111B"; ctx.font = "700 44px 'Yatra One', serif";
    ctx.fillText(state.settings.appName || "काव्य चौपाल", W / 2, yCur);
    ctx.fillStyle = "#8C5A12"; ctx.font = "600 21px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("हिंदी साहित्य, छंद एवं सृजन का गरिमामय डिजिटल मंच", W / 2, yCur + 32);

    var divY = yCur + 56;
    ctx.fillStyle = "#5B1118"; ctx.font = "700 52px 'Yatra One', serif";
    ctx.fillText(title, W / 2, divY + 66);

    ctx.fillStyle = "#4A2C1D"; ctx.font = "600 25px 'Noto Serif Devanagari', serif";
    ctx.fillText("यह सारस्वत सम्मान-पत्र सादर समर्पित किया जाता है", W / 2, divY + 114);

    var nameY = divY + 188;
    ctx.fillStyle = "#6B111B"; ctx.font = "700 60px 'Yatra One', serif";
    ctx.fillText(recipient, W / 2, nameY + 4);

    ctx.fillStyle = "#8C5A12"; ctx.font = "700 28px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(award, W / 2, nameY + 68);

    ctx.fillStyle = "#26140D"; ctx.font = "500 25px 'Noto Serif Devanagari', serif";
    var words = reason.split(" ");
    var linesOut = []; var cur = "";
    words.forEach(function(w) {
      var test = cur ? (cur + " " + w) : w;
      if (ctx.measureText(test).width > W - 280) { if (cur) linesOut.push(cur); cur = w; }
      else { cur = test; }
    });
    if (cur) linesOut.push(cur);
    linesOut.slice(0, 3).forEach(function(ln, idx) {
      ctx.fillText(ln, W / 2, nameY + 118 + idx * 38);
    });

    var footY = H - 115;
    ctx.textAlign = "left";
    ctx.fillStyle = "#4A2C1D"; ctx.font = "700 23px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText("दिनांक: " + dateStr, 115, footY);

    ctx.textAlign = "right";
    ctx.fillStyle = "#6B111B"; ctx.font = "700 23px 'Noto Sans Devanagari', sans-serif";
    ctx.fillText(signStr, W - 115, footY);

    var url = canvas.toDataURL("image/png");
    var img = document.getElementById("cert-preview-img");
    if (img) img.src = url;
    if (triggerDownload) {
      if (typeof window.kcDownloadImageDataUrl === "function") {
        window.kcDownloadImageDataUrl(url, "kavya-chaupal-samman-" + Date.now() + ".png", "काव्य चौपाल — सारस्वत सम्मान-पत्र", "काव्य चौपाल सम्मान-पत्र");
      } else {
        var a = document.createElement("a");
        a.download = "kavya-chaupal-samman-" + Date.now() + ".png"; a.href = url; a.click();
        showToast("सारस्वत सम्मान-पत्र (HD PNG) डाउनलोड हुआ 🏅");
      }
    }
  });
}

/* Outdated Pollinations / API-key AI block replaced by KC_NEXTGEN_AI_V14 & KC_ART_ENGINE_V14 below */
var aiStudioTab = "qa";
var aiChatHistory = [];
var aiLastImageUrl = "";
var aiLastImagePrompt = "";
var aiBusy = false;

function injectPWAManifest() {
  try {
    if (document.querySelector('link[rel="manifest"]')) return;
    var manifest = { name: "काव्य चौपाल", short_name: "काव्य चौपाल", start_url: ".", display: "standalone", background_color: "#2B070D", theme_color: "#5B1118" };
    var blob = new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" });
    var link = document.createElement("link"); link.rel = "manifest"; link.href = URL.createObjectURL(blob); document.head.appendChild(link);
  } catch (e) {}
}

var navDepth = 0, ignoreNextPop = false;
function pushAppView(tag) { if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return; try { navDepth += 1; window.history.pushState({ kcView: tag, depth: navDepth }, "", "#" + tag + "-" + navDepth); } catch (e) {} }
function syncBackAfterUiClose() { if (navDepth > 0) { navDepth -= 1; } /* [v25.13] Never auto-trigger browser history back on UI close */ }
function handleSystemBackStep() {
  if (ignoreNextPop) { ignoreNextPop = false; return; }
  var splash = document.getElementById("splash-screen"); if (splash && !splash.classList.contains("hide")) { dismissSplash(true); return; }
  var modalIds = ["kc-notif-wizard-modal", "shabdakosh-modal", "video-editor-modal", "chhand-admin-editor-modal", "kc-daily-admin-modal", "ai-modal", "admin-preview-modal", "bhav-modal", "admin-modal", "submit-modal", "video-modal", "pdf-modal", "notif-modal", "reader-modal"];
  for (var i = 0; i < modalIds.length; i++) {
    var m = document.getElementById(modalIds[i]); if (m && m.classList.contains("open")) { closeModal(modalIds[i], true); return; }
  }
  if (state.activeTab === "poets" && state.activePoetName) { closePoetDetail(true); return; }
  if (state.activeTab === "admins" && state.activeAdminId) { closeAdminDetail(true); return; }
  if (state.activeTab !== "poems") { switchTab("poems", true); return; }
}
function initSmartBackNavigation() { window.addEventListener("popstate", handleSystemBackStep); }

// [v103] NEVER stamp legacy purple text-posters onto loaded poems at boot — preserve saved permanent covers cleanly!

var KC_VIEW_STATE_KEY = "kavya_chaupal_view_state_v1";
var KC_SPLASH_SEEN_KEY = "kavya_chaupal_splash_seen_v1";

function persistCurrentViewState() {
  try {
    sessionStorage.setItem(KC_VIEW_STATE_KEY, JSON.stringify({
      activeTab: state.activeTab,
      manchSub: state.manchSub,
      cornerSubTab: state.cornerSubTab,
      activePoetName: state.activePoetName,
      activeAdminId: state.activeAdminId
    }));
  } catch (e) {}
}

function restoreCurrentViewStateOnRefresh() {
  try {
    var raw = sessionStorage.getItem(KC_VIEW_STATE_KEY);
    if (!raw) return false;
    var v = JSON.parse(raw);
    if (!v) return false;
    if (v.activeTab) state.activeTab = v.activeTab;
    if (v.manchSub) state.manchSub = v.manchSub;
    if (v.cornerSubTab) state.cornerSubTab = v.cornerSubTab;
    if (v.activePoetName) state.activePoetName = v.activePoetName;
    if (v.activeAdminId) state.activeAdminId = v.activeAdminId;

    document.querySelectorAll(".tab-view").forEach(function(sec) { sec.classList.remove("active"); });
    var targetSec = document.getElementById("tab-" + state.activeTab);
    if (targetSec) targetSec.classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === state.activeTab); });

    if (state.activeTab === "poets") {
      var pList = document.getElementById("poets-list-view");
      var pDet = document.getElementById("poet-detail-view");
      if (state.activePoetName) {
        if (pList) pList.style.display = "none";
        if (pDet) pDet.style.display = "block";
      } else {
        if (pList) pList.style.display = "block";
        if (pDet) pDet.style.display = "none";
      }
    }
    if (state.activeTab === "admins") {
      var aList = document.getElementById("admins-list-view");
      var aDet = document.getElementById("admin-detail-view");
      if (state.activeAdminId) {
        if (aList) aList.style.display = "none";
        if (aDet) aDet.style.display = "block";
      } else {
        if (aList) aList.style.display = "block";
        if (aDet) aDet.style.display = "none";
      }
    }
    if (state.activeTab === "manch") {
      setManchSub(state.manchSub || "events");
    }
    return true;
  } catch (e) {
    return false;
  }
}

applyTheme(window.kcSafeGetLS(THEME_KEY, "light") || "light");
// [v26.05] 0ms Instant Persistent Login Hydration (Zero re-login delay on app reopen!)
(function kcHydrateInstantLoginAtBoot() {
  try {
    var rawSess = localStorage.getItem("kc_instant_auth_session_v1") || "";
    if (!rawSess || rawSess.indexOf("{") !== 0) return;
    var u = JSON.parse(rawSess);
    if (u && u.email && !state.currentUser) {
      var cleanEm = String(u.email).toLowerCase().trim();
      state.currentUser = {
        uid: u.uid || "",
        email: cleanEm,
        displayName: u.displayName || u.name || "",
        name: u.name || u.displayName || "",
        photoURL: u.photoURL || u.photo || "",
        photo: u.photo || u.photoURL || "",
        restoredFromInstantCache: true
      };
      if (u.isAdmin) state.adminUnlocked = true;
    }
  } catch (e) {}
})();

var isLaunchingForCall = false;
try {
  if (window.KCNativeNotify && typeof window.KCNativeNotify.hasPendingCallAction === "function" && window.KCNativeNotify.hasPendingCallAction()) {
    isLaunchingForCall = true;
  }
  if (location.search && /callRoom=|answer_call/i.test(location.search)) isLaunchingForCall = true;
} catch (e) {}

var hadSessionSplash = false;
try { hadSessionSplash = (sessionStorage.getItem(KC_SPLASH_SEEN_KEY) === "1"); } catch (e) {}
var restoredView = restoreCurrentViewStateOnRefresh();
if (isLaunchingForCall || hadSessionSplash || restoredView) {
  var spEl = document.getElementById("splash-screen");
  if (spEl) {
    spEl.classList.add("hide");
    if (isLaunchingForCall) spEl.style.display = "none";
  }
} else {
  try { sessionStorage.setItem(KC_SPLASH_SEEN_KEY, "1"); } catch (e) {}
  initSplashParticles();
  startSplashTimer();
}
// v26.05 TURBO SINGLE-PASS BOOT: Defer DOM build until all script wrappers finish parsing (ZERO 4x duplicate renders!)
initSmartBackNavigation();
window.isLaunchingForCall = isLaunchingForCall;
if (isLaunchingForCall) {
  try { initFirebaseSync(); } catch (e) {}
  setTimeout(function() {
    try { if (!(window.kcIsMediaBusy && window.kcIsMediaBusy())) window.renderAll(); } catch (e) {}
  }, 900);
} else {
  try { initFirebaseSync(); } catch (e) {}
  setTimeout(function() { try { injectPWAManifest(); } catch (e) {} }, 600);
}
window.addEventListener("beforeunload", function() {
  persistCurrentViewState();
});


(function kcV2605EmotiveBhavStudioAndCorePolish() {
  var LOGO_SRC = window.KC_LOGO_FALLBACK_DATA_URL || "./icon-512.png";
  var escFn = window.kcEsc;

  // 1. Upgraded 5-Style Bhav Card Studio (Colored Pencil Sketch + Realistic Cinematic + Royal Themes)
  window.renderBhavStudio = function() {
    var body = document.getElementById("bhav-studio-body");
    var p = (window.state && state.poems || []).find(function(x) { return x.id === state.bhavPoemId; });
    if (!body || !p) return;
    if (!state.bhavTheme) state.bhavTheme = "colored_pencil";
    var themes = [
      { id: "colored_pencil", name: "🎨 कलर्ड पेंसिल स्केच" },
      { id: "cinematic_real", name: "🎬 रियलिस्टिक सिनेमैटिक" },
      { id: "royal_crimson",  name: "🪔 भव्य सिंदूरी मखमल" },
      { id: "parchment",      name: "📜 प्राचीन पाण्डुलिपि" },
      { id: "night_mehfil",   name: "🌙 रात्रि चाँदनी" }
    ];
    body.innerHTML =
      '<div class="field"><label>1. कला शैली चुनें (जीवंत स्केच / सिनेमैटिक)</label>' +
      '<div class="theme-cards-row">' +
      themes.map(function(t) {
        return '<button type="button" class="theme-opt ' + (state.bhavTheme === t.id ? "active" : "") + '" onclick="state.bhavTheme=\'' + t.id + '\'; renderBhavStudio();">' + t.name + '</button>';
      }).join("") +
      '</div></div>' +
      '<div class="field"><label>2. कार्ड पर दर्शित काव्य पंक्तियाँ</label>' +
      '<textarea style="min-height:84px;" oninput="state.bhavCustomText=this.value; drawBhavCardCanvas(false)">' + escFn(state.bhavCustomText || p.content || "") + '</textarea></div>' +
      '<img id="bhav-preview-img" class="studio-preview-img" alt="भाव-चित्र पूर्वावलोकन" />' +
      '<div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">' +
        '<button type="button" class="action-btn gold" onclick="drawBhavCardCanvas(true)">⬇️ 1080×1080 HD गैलरी में सेव</button>' +
        '<button type="button" class="action-btn primary" onclick="kcShareCurrentBhavCard()">📲 कार्ड शेयर करें</button>' +
      '</div>';
    drawBhavCardCanvas(false);
  };

  function loadImgSafe(url, cb) {
    if (!url) { cb(null); return; }
    var im = new Image();
    im.crossOrigin = "anonymous";
    var done = false;
    var fin = function(res) { if (!done) { done = true; cb(res); } };
    im.onload = function() { fin(im); };
    im.onerror = function() { fin(null); };
    setTimeout(function() { fin(null); }, 2600);
    im.src = url;
  }

  window.drawBhavCardCanvas = function(triggerDownload) {
    var st = window.state || {};
    var poems = Array.isArray(st.poems) ? st.poems : [];
    var p = poems.find(function(x) { return x.id === st.bhavPoemId; }) || poems[0];
    if (!p) return;

    var canvas = document.getElementById("bhav-canvas") || document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var poetStr = String(p.poet || "काव्य चौपाल").trim();
    var titleStr = String((typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title || "काव्य चौपाल", p.language) : (p.title || "काव्य चौपाल"))).trim();
    var _bhavSrcTxt = st.bhavCustomText || (typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.content || "", p.language) : (p.content || ""));
  var linesRaw = String(_bhavSrcTxt || "").split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 6);
    var themeId = st.bhavTheme || "colored_pencil";

    var ptObj = (typeof getAllPoetObjects === "function") ? getAllPoetObjects().find(function(x) { return x && x.name === poetStr; }) : null;
    var poetPhotoUrl = (ptObj && ptObj.photo) ? ptObj.photo : "";
    var realVis = (typeof window.kcGetRealVisualForPoem === "function") ? window.kcGetRealVisualForPoem(p) : null;
    var bgPhotoUrl = (realVis && realVis.isPhoto && realVis.url) ? realVis.url : "";

    var paintAll = function(bgImg, poetImg, logoImg) {
      var isPencil = (themeId === "colored_pencil");
      var isCine = (themeId === "cinematic_real");
      var pals = {
        colored_pencil: { c1: "#FBF3E4", c2: "#E7CFA4", border: "#8C4A08", title: "#5E1019", body: "#23120B", badge: "#7B1620", light: true },
        cinematic_real: { c1: "#3E0A12", c2: "#160409", border: "#F7DC8B", title: "#FFF4CC", body: "#FFFDF7", badge: "#FDE047", light: false },
        royal_crimson:  { c1: "#6B0F1A", c2: "#24050B", border: "#F7DC8B", title: "#FFE8A3", body: "#FFF9EC", badge: "#F7DC8B", light: false },
        parchment:      { c1: "#FDF5E4", c2: "#E6C285", border: "#8C4A08", title: "#6B111A", body: "#24120B", badge: "#7B1620", light: true },
        night_mehfil:   { c1: "#182246", c2: "#080B18", border: "#E8C068", title: "#FCE29A", body: "#F6EFE2", badge: "#E8C068", light: false }
      };
      var pal = pals[themeId] || pals.colored_pencil;

      // 1. Background Base
      var g = ctx.createLinearGradient(0, 0, 1080, 1080);
      g.addColorStop(0, pal.c1);
      g.addColorStop(1, pal.c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1080);

      // 2. Real Emotive Artwork Layer (Cinematic or Colored-Pencil Sketch Treatment!)
      if (bgImg && bgImg.naturalWidth > 0) {
        ctx.save();
        var ir = bgImg.naturalWidth / bgImg.naturalHeight;
        var sx = 0, sy = 0, sw = bgImg.naturalWidth, sh = bgImg.naturalHeight;
        if (ir > 1) { sw = sh; sx = (bgImg.naturalWidth - sw) * 0.5; }
        else { sh = sw; sy = (bgImg.naturalHeight - sh) * 0.5; }
        if (isPencil) {
          try { ctx.filter = "contrast(1.22) saturate(1.38) brightness(1.14) sepia(0.18)"; } catch (ef) {}
          ctx.globalAlpha = 0.58;
          ctx.drawImage(bgImg, sx, sy, sw, sh, 44, 44, 992, 992);
          ctx.globalAlpha = 1.0;
          try { ctx.filter = "none"; } catch (ef2) {}
          // Fine-art Colored-Pencil cross-hatch paper grain texture!
          ctx.strokeStyle = "rgba(120, 68, 22, 0.08)";
          ctx.lineWidth = 1.2;
          for (var d = -1080; d < 2160; d += 14) {
            ctx.beginPath(); ctx.moveTo(d, 44); ctx.lineTo(d + 540, 1036); ctx.stroke();
          }
          var pScrim = ctx.createLinearGradient(0, 140, 0, 1040);
          pScrim.addColorStop(0, "rgba(253,245,228,0.58)");
          pScrim.addColorStop(0.45, "rgba(253,245,228,0.72)");
          pScrim.addColorStop(1, "rgba(244,226,192,0.92)");
          ctx.fillStyle = pScrim;
          ctx.fillRect(44, 44, 992, 992);
        } else {
          try { ctx.filter = isCine ? "contrast(1.12) saturate(1.18) brightness(0.92)" : "brightness(0.75) saturate(1.1)"; } catch (ef3) {}
          ctx.globalAlpha = isCine ? 0.88 : 0.42;
          ctx.drawImage(bgImg, sx, sy, sw, sh, 44, 44, 992, 992);
          ctx.globalAlpha = 1.0;
          try { ctx.filter = "none"; } catch (ef4) {}
          var dScrim = ctx.createLinearGradient(0, 44, 0, 1036);
          dScrim.addColorStop(0, "rgba(18,4,8,0.52)");
          dScrim.addColorStop(0.5, "rgba(18,4,8,0.62)");
          dScrim.addColorStop(1, "rgba(12,3,6,0.90)");
          ctx.fillStyle = dScrim;
          ctx.fillRect(44, 44, 992, 992);
        }
        ctx.restore();
      }

      // 3. Royal Double Frame
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 9;
      ctx.strokeRect(32, 32, 1016, 1016);
      ctx.lineWidth = 2.5;
      ctx.strokeRect(50, 50, 980, 980);

      // 4. Top Kavya Chaupal Logo & Header
      if (logoImg && logoImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(540, 112, 42, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logoImg, 498, 70, 84, 84);
        ctx.restore();
        ctx.strokeStyle = pal.border;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(540, 112, 42, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.textAlign = "center";
      ctx.fillStyle = pal.title;
      ctx.font = "bold 28px 'Yatra One', 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("काव्य चौपाल", 540, 192);

      // 5. Poem Title
      ctx.font = "bold 46px 'Yatra One', 'Noto Sans Devanagari', sans-serif";
      ctx.fillText(titleStr.slice(0, 34), 540, 266);

      // Decorative Divider
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(220, 294); ctx.lineTo(860, 294); ctx.stroke();

      // 6. Poem Verses Centered Clearly
      ctx.fillStyle = pal.body;
      ctx.font = "600 37px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
      var startY = 368;
      var stepY = 76;
      linesRaw.forEach(function(ln, idx) {
        ctx.fillText(ln.slice(0, 42), 540, startY + idx * stepY);
      });

      // 7. Bottom Poet Mini Circular Portrait + Poet Name Bar
      var barY = 868;
      ctx.save();
      ctx.fillStyle = pal.light ? "rgba(123, 22, 32, 0.92)" : "rgba(16, 4, 8, 0.84)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(170, barY, 740, 96, 48);
      else ctx.rect(170, barY, 740, 96);
      ctx.fill();
      ctx.strokeStyle = "#F7DC8B";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Mini circular poet portrait inside bar
      var avCx = 224, avCy = barY + 48, avR = 36;
      if (poetImg && poetImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath(); ctx.arc(avCx, avCy, avR, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(poetImg, avCx - avR, avCy - avR, avR * 2, avR * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = "#C6922C";
        ctx.beginPath(); ctx.arc(avCx, avCy, avR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2B070D";
        ctx.font = "bold 34px 'Yatra One', serif";
        ctx.fillText(poetStr.charAt(0) || "क", avCx, avCy + 12);
      }
      ctx.strokeStyle = "#FDE047"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(avCx, avCy, avR, 0, Math.PI * 2); ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#FFE8A3";
      ctx.font = "bold 32px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✒️ " + poetStr.slice(0, 26), 280, barY + 58);
      ctx.restore();

      // 8. Footer Brand Strip
      ctx.textAlign = "center";
      ctx.fillStyle = pal.title;
      ctx.font = "bold 22px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText("✦ काव्य चौपाल • साहित्य का सारस्वत उत्सव ✦", 540, 1012);

      var url = canvas.toDataURL("image/png", 0.95);
      var img = document.getElementById("bhav-preview-img");
      if (img && url) img.src = url;
      if (triggerDownload && url) {
        if (typeof window.kcDownloadImageDataUrl === "function") {
          window.kcDownloadImageDataUrl(url, "kavya-chaupal-bhav-" + (p.id || Date.now()) + ".png", titleStr + " — " + poetStr, "✒️ " + poetStr);
        } else {
          var a = document.createElement("a");
          a.download = "kavya-chaupal-bhav-" + (p.id || Date.now()) + ".png";
          a.href = url;
          a.click();
        }
      }
    };

    // Paint immediately offline-first, then upgrade asynchronously once real photos load!
    loadImgSafe(LOGO_SRC, function(logoImg) {
      paintAll(null, null, logoImg);
      if (bgPhotoUrl || poetPhotoUrl) {
        loadImgSafe(bgPhotoUrl, function(bgImg) {
          loadImgSafe(poetPhotoUrl, function(poetImg) {
            if (bgImg || poetImg) paintAll(bgImg, poetImg, logoImg);
          });
        });
      }
    });
  };
})();
