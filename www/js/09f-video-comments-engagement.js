/* KAVYA CHAUPAL v2.0.0 — MODULE JS 09F: VIDEO VIEWS, LIKES & THREADED COMMENTS */
(function() {
  "use strict";

  var VID_LIKE_KEY = "kc_video_likes_v1640";
  var CMT_LIKE_KEY = "kc_comment_likes_v1640";
  var activeReplyTargetId = "";

  function vEsc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function vToast(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  function getMyActorId() {
    if (typeof state !== "undefined" && state.currentUser && state.currentUser.email) {
      return state.currentUser.email.toLowerCase().trim();
    }
    var g = "";
    try {
      g = localStorage.getItem("kc_guest_actor_id") || "";
      if (!g) {
        g = "guest_" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem("kc_guest_actor_id", g);
      }
    } catch (e) { g = "guest_local"; }
    return g;
  }

  function getMyDisplayName() {
    if (typeof getCurrentMemberIdentity === "function") {
      var id = getCurrentMemberIdentity();
      if (id && id.name) return id.name;
    }
    return "काव्य प्रेमी";
  }

  function formatRelTimeHi(ts) {
    if (!ts) return "";
    var diffSec = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000));
    if (diffSec < 60) return "अभी";
    if (diffSec < 3600) return Math.floor(diffSec / 60) + " मिनट पहले";
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + " घंटे पहले";
    try { return new Date(ts).toLocaleDateString("hi-IN", { day: "numeric", month: "short" }); } catch (e) { return ""; }
  }

  function loadJsonSet(key) {
    try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { return {}; }
  }
  function saveJsonSet(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  /* =========================================================================
     1. THREADED COMMENTS WITH LIKE & REPLY (FOR BOTH POEMS AND VIDEOS)
     ========================================================================= */
  window.kcToggleCommentLike = function(commentId, targetType, targetId) {
    if (!commentId || typeof state === "undefined") return;
    var c = (state.comments || []).find(function(x) { return x.id === commentId; });
    if (!c) return;
    var actor = getMyActorId();
    var localLikes = loadJsonSet(CMT_LIKE_KEY);
    var likedBy = Array.isArray(c.likedBy) ? c.likedBy.slice() : [];
    var already = (likedBy.indexOf(actor) !== -1) || !!localLikes[commentId];

    var deltaC = already ? -1 : 1;
    if (already) {
      likedBy = likedBy.filter(function(u) { return u !== actor; });
      delete localLikes[commentId];
      c.likes = Math.max(0, Number(c.likes || likedBy.length) - 1);
    } else {
      likedBy.push(actor);
      localLikes[commentId] = true;
      c.likes = Math.max(likedBy.length, Number(c.likes || 0) + 1);
    }
    c.likedBy = likedBy;
    saveJsonSet(CMT_LIKE_KEY, localLikes);
    if (typeof saveLocalCache === "function") saveLocalCache();
    // [v202 ATOMIC COMMENT LIKE]: Never overwrite full comment doc — use FieldValue.increment + arrayUnion/arrayRemove!
    if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined" && typeof firebase !== "undefined" && firebase.firestore && firebase.firestore.FieldValue) {
      var fv = firebase.firestore.FieldValue;
      db.collection(ROOT_COL).doc("comments").collection("items").doc(c.id).set({
        likes: fv.increment(deltaC),
        likedBy: already ? fv.arrayRemove(actor) : fv.arrayUnion(actor)
      }, { merge: true }).catch(function() {});
    }
    if (!already && typeof pushNotification === "function") {
      window._kcNotifiedCmtLikeMap = window._kcNotifiedCmtLikeMap || {};
      if (!window._kcNotifiedCmtLikeMap[c.id]) {
        window._kcNotifiedCmtLikeMap[c.id] = true;
        try {
          var myEmCl = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
          var cOwnerEm = String(c.authorEmail || "").toLowerCase().trim();
          if (cOwnerEm && cOwnerEm !== myEmCl) {
            var likerC = getMyDisplayName();
            var cTgtId = (targetType === "video") ? ("vid:" + targetId) : targetId;
            var cSnip = String(c.text || "").trim();
            if (cSnip.length > 52) cSnip = cSnip.slice(0, 50) + "…";
            pushNotification("❤️ आपकी टिप्पणी को पसंद किया गया", likerC + " ने आपकी टिप्पणी (“" + cSnip + "”) को पसंद किया।", "like", cTgtId, [cOwnerEm]);
          }
        } catch (eCln) {}
      }
    }
    if (targetType === "video") {
      kcRenderVideoEngagementBox(targetId);
    } else {
      kcEnhancePoemCommentsInReader(targetId);
    }
  };

  window.kcOpenReplyInput = function(commentId, targetType, targetId) {
    activeReplyTargetId = (activeReplyTargetId === commentId) ? "" : commentId;
    if (targetType === "video") {
      kcRenderVideoEngagementBox(targetId);
    } else {
      kcEnhancePoemCommentsInReader(targetId);
    }
  };

  // [v234 END-TO-END COMMENT & REPLY NOTIFICATIONS]: Dispatches targeted in-app + FCM push notifications to poet & parent commenter (zero self-notify, zero global spam!)
  function kcDispatchCommentNotification(isReply, targetType, targetId, authorName, txt, parentCmt) {
    try {
      if (typeof pushNotification !== "function") return;
      var myEm = String((window.state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
      var previewTxt = authorName + ": " + (txt.length > 72 ? (txt.slice(0, 70) + "…") : txt);
      if (targetType === "video") {
        var vidObj = (window.state && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && x.id === targetId; }) : null;
        var vidTitle = (vidObj && vidObj.title) ? vidObj.title : "काव्य चौपाल वीडियो";
        var vidKey = "vid:" + targetId;
        var parentEmV = (isReply && parentCmt && parentCmt.authorEmail) ? String(parentCmt.authorEmail).toLowerCase().trim() : "";
        if (isReply && parentEmV && parentEmV !== myEm) {
          pushNotification("↩️ वीडियो टिप्पणी पर प्रत्युत्तर: “" + vidTitle + "”", previewTxt, "comment_reply", vidKey, [parentEmV]);
        }
        var vidOwnerEms = (vidObj && typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(vidObj) : ((vidObj && (vidObj.ownerEmail || vidObj.email)) ? [String(vidObj.ownerEmail || vidObj.email).toLowerCase().trim()] : []);
        vidOwnerEms = vidOwnerEms.filter(function(e) { return e && e !== myEm && e !== parentEmV; });
        if (vidOwnerEms.length) {
          pushNotification(isReply ? ("💬 वीडियो पर टिप्पणी-प्रत्युत्तर: “" + vidTitle + "”") : ("💬 वीडियो पर नई टिप्पणी: “" + vidTitle + "”"), previewTxt, isReply ? "comment_reply" : "comment", vidKey, vidOwnerEms);
        }
        return;
      }
      var poemObj = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === targetId; }) : null;
      if (!poemObj) return;
      var pTitle = poemObj.title || "रचना";
      var ownerEms = (typeof window.kcResolvePoemOwnerEmails === "function")
        ? window.kcResolvePoemOwnerEmails(poemObj)
        : ((typeof window.kcResolvePoemOwnerEmail === "function" && window.kcResolvePoemOwnerEmail(poemObj)) ? [window.kcResolvePoemOwnerEmail(poemObj)] : []);
      if (isReply) {
        var parentEm = (parentCmt && parentCmt.authorEmail) ? String(parentCmt.authorEmail).toLowerCase().trim() : "";
        if (parentEm && parentEm !== myEm) {
          pushNotification("↩️ आपकी टिप्पणी पर प्रत्युत्तर: “" + pTitle + "”", previewTxt, "comment_reply", targetId, [parentEm]);
        }
        var remOwners = ownerEms.filter(function(e) { return e && e !== myEm && e !== parentEm; });
        if (remOwners.length) {
          pushNotification("💬 आपकी रचना पर टिप्पणी-प्रत्युत्तर: “" + pTitle + "”", previewTxt, "comment_reply", targetId, remOwners);
        }
      } else {
        var targets = ownerEms.filter(function(e) { return e && e !== myEm; });
        if (targets.length) {
          pushNotification("💬 रचना पर नई टिप्पणी: “" + pTitle + "”", previewTxt, "comment", targetId, targets);
        }
      }
    } catch (eNotif) {}
  }

  window.kcSubmitCommentReply = function(parentId, targetType, targetId) {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var inp = document.getElementById("kc-reply-inp-" + parentId);
    var txt = inp ? inp.value.trim() : "";
    if (!txt) { vToast("कृपया प्रत्युत्तर लिखें"); return; }
    var dispNm = getMyDisplayName();
    var parentCmt = (state.comments || []).find(function(x) { return x && x.id === parentId; }) || null;
    var poemRef = (targetType !== "video" && state.poems) ? state.poems.find(function(x) { return x && x.id === targetId; }) : null;
    var id = "cmt_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    var item = {
      id: id,
      poemId: targetType === "video" ? ("vid:" + targetId) : targetId,
      poemTitle: poemRef ? (poemRef.title || "") : "",
      parentId: parentId,
      author: dispNm,
      authorName: dispNm,
      authorEmail: (state.currentUser && state.currentUser.email) || "",
      text: txt,
      likes: 0,
      likedBy: [],
      createdAt: Date.now()
    };
    if (!Array.isArray(state.comments)) state.comments = [];
    state.comments.unshift(item);
    activeReplyTargetId = "";
    if (targetType !== "video" && typeof recordPoemView === "function") { try { recordPoemView(targetId, "interact"); } catch (eV) {} }
    var saveP = (typeof cloudSaveDoc === "function") ? Promise.resolve(cloudSaveDoc("comments", id, item)) : Promise.resolve(true);
    saveP.then(function() {
      kcDispatchCommentNotification(true, targetType, targetId, dispNm, txt, parentCmt);
    });
    vToast("↩️ प्रत्युत्तर प्रकाशित हुआ ✓");
    if (targetType === "video") {
      kcRenderVideoEngagementBox(targetId);
    } else {
      kcEnhancePoemCommentsInReader(targetId);
    }
  };

  window.kcPostRichComment = function(targetType, targetId, inputId) {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var inp = document.getElementById(inputId);
    var txt = inp ? inp.value.trim() : "";
    if (!txt) { vToast("कृपया टिप्पणी लिखें"); return; }
    var dispNm = getMyDisplayName();
    var poemRef = (targetType !== "video" && state.poems) ? state.poems.find(function(x) { return x && x.id === targetId; }) : null;
    var id = "cmt_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    var item = {
      id: id,
      poemId: targetType === "video" ? ("vid:" + targetId) : targetId,
      poemTitle: poemRef ? (poemRef.title || "") : "",
      parentId: "",
      author: dispNm,
      authorName: dispNm,
      authorEmail: (state.currentUser && state.currentUser.email) || "",
      text: txt,
      likes: 0,
      likedBy: [],
      createdAt: Date.now()
    };
    if (!Array.isArray(state.comments)) state.comments = [];
    state.comments.unshift(item);
    if (inp) inp.value = "";
    if (targetType !== "video" && typeof recordPoemView === "function") { try { recordPoemView(targetId, "interact"); } catch (eV) {} }
    var saveP = (typeof cloudSaveDoc === "function") ? Promise.resolve(cloudSaveDoc("comments", id, item)) : Promise.resolve(true);
    saveP.then(function() {
      kcDispatchCommentNotification(false, targetType, targetId, dispNm, txt, null);
    });
    vToast("💬 टिप्पणी सहेजी गई ✓");
    if (targetType === "video") {
      kcRenderVideoEngagementBox(targetId);
    } else {
      kcEnhancePoemCommentsInReader(targetId);
    }
  };

  window.kcDeleteRichComment = function(commentId, targetType, targetId) {
    if (!commentId) return;
    // [v202 COMMENT DELETE AUTH & CONFIRM]: Enforce isAdmin || isAuthor & kcConfirmAction!
    var cObj = (state.comments || []).find(function(x) { return x && x.id === commentId; });
    var isAdmC = (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) || !!(state && state.adminUnlocked);
    var curEmC = (state && state.currentUser && state.currentUser.email) ? String(state.currentUser.email).toLowerCase().trim() : "";
    var isAuthC = !!(cObj && cObj.authorEmail && curEmC && String(cObj.authorEmail).toLowerCase().trim() === curEmC);
    if (!isAdmC && !isAuthC) { vToast("🔒 आप केवल अपनी स्वयं की टिप्पणी हटा सकते हैं"); return; }
    var _doDelRich = function() {
      var delIds = (state.comments || []).filter(function(x) {
        return x && (x.id === commentId || x.parentId === commentId);
      }).map(function(x) { return x.id; });
      if (delIds.indexOf(commentId) === -1) delIds.push(commentId);
      state.comments = (state.comments || []).filter(function(x) {
        return x && x.id !== commentId && x.parentId !== commentId;
      });
      if (typeof cloudDeleteDoc === "function") {
        delIds.forEach(function(cid) { cloudDeleteDoc("comments", cid); });
      }
      vToast("टिप्पणी हटाई गई");
      if (targetType === "video") {
        kcRenderVideoEngagementBox(targetId);
      } else {
        kcEnhancePoemCommentsInReader(targetId);
      }
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ टिप्पणी हटाएँ", "क्या आप इस टिप्पणी (व इसके प्रत्युत्तर) को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", _doDelRich);
    } else { _doDelRich(); }
  };

  function buildThreadedCommentsHTML(targetType, targetId, inputId) {
    var key = targetType === "video" ? ("vid:" + targetId) : targetId;
    var _blk09 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var all = (state.comments || []).filter(function(c) { return c && c.poemId === key && (!_blk09.length || _blk09.indexOf(String(c.author || c.authorName || "").trim()) === -1); });
    var roots = all.filter(function(c) { return !c.parentId; });
    var actor = getMyActorId();
    var localLikes = loadJsonSet(CMT_LIKE_KEY);
    var isAdmin = !!(state && state.adminUnlocked) || (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin());

    var renderOne = function(c, isReply) {
      var likedBy = Array.isArray(c.likedBy) ? c.likedBy : [];
      var isLiked = (likedBy.indexOf(actor) !== -1) || !!localLikes[c.id];
      var likeCnt = Math.max(Number(c.likes || 0), likedBy.length);
      var canDel = isAdmin || (c.authorEmail && state.currentUser && c.authorEmail.toLowerCase() === (state.currentUser.email || "").toLowerCase());
      var replies = isReply ? [] : all.filter(function(r) { return r.parentId === c.id; }).sort(function(a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });

      return '<div class="kc-cmt-v1640-item">' +
        '<div class="comment-head">' +
          '<span class="comment-author">' + (isReply ? "↳ " : "") + vEsc(c.author || c.authorName || "पाठक") + '</span>' +
          '<span class="comment-time">' + vEsc(formatRelTimeHi(c.createdAt)) + '</span>' +
        '</div>' +
        '<div class="comment-body">' + vEsc(c.text) + '</div>' +
        '<div class="kc-cmt-v1640-actions">' +
          '<button type="button" class="kc-cmt-act-btn ' + (isLiked ? "liked" : "") + '" onclick="kcToggleCommentLike(kcSafeDec(\'' + kcSafeArg(c.id) + '\'),\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'))">' +
            (isLiked ? "❤️" : "🤍") + ' पसंद' + (likeCnt ? ' (' + likeCnt + ')' : '') +
          '</button>' +
          (!isReply
            ? '<button type="button" class="kc-cmt-act-btn" onclick="kcOpenReplyInput(kcSafeDec(\'' + kcSafeArg(c.id) + '\'),\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'))">↩️ उत्तर दें' + (replies.length ? ' (' + replies.length + ')' : '') + '</button>'
            : '') +
          '<button type="button" class="kc-cmt-act-btn" style="color:#D9264E;" onclick="if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'comment\', kcSafeDec(\'' + kcSafeArg(c.id || '') + '\'), kcSafeDec(\'' + kcSafeArg((c.text || '').slice(0, 60)) + '\'), kcSafeDec(\'' + kcSafeArg(c.author || c.authorName || '') + '\'))">🚩 रिपोर्ट</button>' +
          (canDel
            ? '<button type="button" class="kc-cmt-act-btn" style="color:#DC2626;" onclick="kcDeleteRichComment(kcSafeDec(\'' + kcSafeArg(c.id) + '\'),\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'))">🗑️ हटाएँ</button>'
            : '') +
        '</div>' +
        (!isReply && activeReplyTargetId === c.id
          ? '<div class="kc-cmt-reply-box">' +
              '<input id="kc-reply-inp-' + vEsc(c.id) + '" type="text" placeholder="@' + vEsc(c.author || c.authorName || "पाठक") + ' को प्रत्युत्तर लिखें..." onkeydown="if(event.key===\'Enter\')kcSubmitCommentReply(kcSafeDec(\'' + kcSafeArg(c.id) + '\'),\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'))" style="flex:1; padding:7px 10px; border-radius:10px; border:1px solid var(--gold); background:var(--bg-elevated); color:var(--text); font-family:inherit; font-size:12.5px;" />' +
              '<button type="button" class="sm-btn" style="background:var(--primary); color:#FFF9EC;" onclick="kcSubmitCommentReply(kcSafeDec(\'' + kcSafeArg(c.id) + '\'),\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'))">भेजें</button>' +
            '</div>'
          : '') +
        (replies.length
          ? '<div class="kc-cmt-replies-wrap">' + replies.map(function(r) { return renderOne(r, true); }).join("") + '</div>'
          : '') +
      '</div>';
    };

    return '<div style="margin-top:14px; text-align:left;">' +
      '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">' +
        '<strong style="color:var(--primary); font-size:14px;">💬 टिप्पणियाँ एवं प्रत्युत्तर (' + all.length + ')</strong>' +
      '</div>' +
      '<div style="display:flex; gap:6px; margin-bottom:10px;">' +
        '<input id="' + inputId + '" type="text" placeholder="अपनी दाद, भाव या टिप्पणी लिखें..." onkeydown="if(event.key===\'Enter\')kcPostRichComment(\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'),\'' + inputId + '\')" style="flex:1; padding:8px 11px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg-elevated); color:var(--text); font-family:inherit; font-size:13px;" />' +
        '<button type="button" class="action-btn primary" style="padding:8px 13px; font-size:12.5px;" onclick="kcPostRichComment(\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'),\'' + inputId + '\')">भेजें</button>' +
      '</div>' +
      (roots.length
        ? roots.map(function(c) { return renderOne(c, false); }).join("")
        : '<div style="font-size:12.5px; color:var(--text-muted); padding:6px 2px;">अभी कोई टिप्पणी नहीं है — प्रथम दाद आप दें।</div>') +
    '</div>';
  }

  // [v254 LIVE PER-POEM / PER-VIDEO FIRESTORE COMMENT SYNC]:
  // Guarantees 100% live comment visibility on every phone (even if Edge cache is still propagating or commenter was guest!),
  // throttled to max 1 query per 25s per target so scrolling/re-renders cost 0 extra reads, and NEVER wipes active typing!
  var _kcLiveCmtSyncAt = {};
  function kcIsTypingInsideEl(el) {
    try {
      var ae = document.activeElement;
      return !!(el && ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA") && el.contains(ae));
    } catch (e) { return false; }
  }
  function kcSyncLiveCommentsForTarget(targetType, targetId, forceNow) {
    try {
      if (!targetId || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
      var key = targetType === "video" ? ("vid:" + targetId) : String(targetId);
      var nowT = Date.now();
      if (!forceNow && _kcLiveCmtSyncAt[key] && (nowT - _kcLiveCmtSyncAt[key]) < 25000) return;
      _kcLiveCmtSyncAt[key] = nowT;
      db.collection(ROOT_COL).doc("comments").collection("items").where("poemId", "==", key).get().then(function(snap) {
        if (!snap || snap.empty) return;
        var delMap = window.__KC_DELETED_COMMENT_IDS__ || {};
        var fresh = [];
        snap.forEach(function(dc) {
          if (delMap[dc.id]) return;
          var obj = Object.assign({ id: dc.id }, dc.data() || {});
          obj._kcLiveFetchedAt = nowT;
          fresh.push(obj);
        });
        if (!fresh.length) return;
        if (!Array.isArray(state.comments)) state.comments = [];
        var byId = {};
        var prevForKey = state.comments.filter(function(c) { return c && c.poemId === key; }).map(function(c) { return c.id + ":" + (c.likes || 0); }).sort().join("|");
        fresh.forEach(function(c) { byId[c.id] = c; });
        state.comments.forEach(function(c) {
          if (!c || !c.id || delMap[c.id]) return;
          if (!byId[c.id]) byId[c.id] = c;
        });
        state.comments = Object.keys(byId).map(function(k) { return byId[k]; }).sort(function(a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
        var nextForKey = state.comments.filter(function(c) { return c && c.poemId === key; }).map(function(c) { return c.id + ":" + (c.likes || 0); }).sort().join("|");
        if (nextForKey !== prevForKey) {
          if (targetType === "video") {
            var vh = document.getElementById("kc-video-eng-v1640");
            if (vh && !kcIsTypingInsideEl(vh) && window.__kcActiveVideoModalId === targetId) kcRenderVideoEngagementBox(targetId, true);
          } else {
            var rh = document.getElementById("kc-rich-poem-comments-holder");
            if (rh && !kcIsTypingInsideEl(rh) && state.currentReaderPoemId === targetId) kcEnhancePoemCommentsInReader(targetId, true);
          }
        }
      }).catch(function() {});
    } catch (eSync) {}
  }

  function kcEnhancePoemCommentsInReader(poemId, skipLivePull) {
    var bodyEl = document.getElementById("reader-body");
    if (!bodyEl || !poemId) return;
    /* [v202 DEDUPE]: Removed duplicate reading-time badge (08 already renders reading time inside .kc-royal-paper) */
    var oldSec = bodyEl.querySelector(".comments-section");
    var holder = document.getElementById("kc-rich-poem-comments-holder");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "kc-rich-poem-comments-holder";
      if (oldSec && oldSec.parentNode) {
        oldSec.style.display = "none";
        oldSec.parentNode.insertBefore(holder, oldSec.nextSibling);
      } else {
        bodyEl.appendChild(holder);
      }
    }
    if (kcIsTypingInsideEl(holder)) return;
    var prevInp = document.getElementById("kc-rich-poem-cmt-inp");
    var savedDraft = prevInp ? prevInp.value : "";
    holder.innerHTML = buildThreadedCommentsHTML("poem", poemId, "kc-rich-poem-cmt-inp");
    if (savedDraft) {
      var newInp = document.getElementById("kc-rich-poem-cmt-inp");
      if (newInp && !newInp.value) newInp.value = savedDraft;
    }
    if (!skipLivePull) kcSyncLiveCommentsForTarget("poem", poemId, false);
  }
  window.kcRefreshPoemCommentsInReader = kcEnhancePoemCommentsInReader;

  /* =========================================================================
     2. VIDEO VIEWS COUNTER, LIKES, SHARE & COMMENTS
     ========================================================================= */
  function recordVideoViewCount(videoId) {
    if (typeof window.recordVideoViewUnified === "function") {
      window.recordVideoViewUnified(videoId, "click");
      return;
    }
    if (!videoId || typeof state === "undefined") return;
    var v = (state.videos || []).find(function(x) { return x.id === videoId; });
    if (!v) return;
    v.views = Number(v.views || 0) + 1;
    if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      db.collection(ROOT_COL).doc("videos").collection("items").doc(videoId)
        .set({ views: firebase.firestore.FieldValue.increment(1) }, { merge: true }).catch(function() {});
    }
  }

  window.kcToggleVideoLike = function(videoId) {
    if (!videoId || typeof state === "undefined") return;
    var v = (state.videos || []).find(function(x) { return x.id === videoId; });
    if (!v) return;
    var localV = loadJsonSet(VID_LIKE_KEY);
    var wasLikedV = !!localV[videoId];
    var deltaV = wasLikedV ? -1 : 1;
    if (wasLikedV) {
      delete localV[videoId];
      v.likes = Math.max(0, Number(v.likes || 1) - 1);
    } else {
      localV[videoId] = true;
      v.likes = Number(v.likes || 0) + 1;
    }
    saveJsonSet(VID_LIKE_KEY, localV);
    if (typeof saveLocalCache === "function") saveLocalCache();
    // [v202 ATOMIC VIDEO LIKE]: Increment likes atomically via FieldValue.increment (NEVER overwrite live views via cloudSaveDoc!)
    if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined" && typeof firebase !== "undefined" && firebase.firestore && firebase.firestore.FieldValue) {
      db.collection(ROOT_COL).doc("videos").collection("items").doc(videoId)
        .set({ likes: firebase.firestore.FieldValue.increment(deltaV) }, { merge: true }).catch(function() {});
    }
    if (!wasLikedV && typeof pushNotification === "function") {
      window._kcNotifiedVidLikeMap = window._kcNotifiedVidLikeMap || {};
      if (!window._kcNotifiedVidLikeMap[videoId]) {
        window._kcNotifiedVidLikeMap[videoId] = true;
        try {
          var myEmV9 = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
          var vOwners9 = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(v) : (v.ownerEmail ? [String(v.ownerEmail).toLowerCase().trim()] : []);
          vOwners9 = vOwners9.filter(function(e) { return e && e !== myEmV9; });
          if (vOwners9.length) {
            pushNotification("❤️ आपके वीडियो को पसंद किया गया", getMyDisplayName() + " ने आपका वीडियो “" + (v.title || "वीडियो") + "” पसंद किया।", "like", "vid:" + videoId, vOwners9);
          }
        } catch (eV9n) {}
      }
    }
    kcRenderVideoEngagementBox(videoId);
  };

  window.kcShareVideoLink = function(videoId) {
    var v = (state.videos || []).find(function(x) { return x.id === videoId; });
    if (!v) return;
    var deepUrl = (typeof window.kcBuildDeepLink === "function")
      ? window.kcBuildDeepLink("video", v.id, { t: v.title || "काव्य चौपाल वीडियो", sub: v.lowerThirdPoet || v.category || "" })
      : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open?type=video&id=" + encodeURIComponent(v.id || "");
    var txt = "🎬 *" + (v.title || "काव्य चौपाल प्रस्तुति") + "*\n🪔 काव्य चौपाल ऐप में सीधे देखने (या इंस्टॉल करने) के लिए क्लिक करें:\n" + deepUrl;
    if (navigator.share) {
      navigator.share({ title: (v.title || "काव्य चौपाल") + " — काव्य चौपाल", text: txt, url: deepUrl }).catch(function() {
        window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
      });
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
    }
  };

  function kcRenderVideoEngagementBox(videoId, skipLivePull) {
    var modalBody = document.getElementById("video-modal-body");
    if (!modalBody || !videoId) return;
    window.__kcActiveVideoModalId = videoId;
    var v = (state.videos || []).find(function(x) { return x.id === videoId; });
    if (!v) return;
    var localV = loadJsonSet(VID_LIKE_KEY);
    var liked = !!localV[videoId];
    var holder = document.getElementById("kc-video-eng-v1640");
    if (!holder) {
      holder = document.createElement("div");
      holder.id = "kc-video-eng-v1640";
      modalBody.appendChild(holder);
    }
    if (kcIsTypingInsideEl(holder)) return;
    var prevVInp = document.getElementById("kc-rich-vid-cmt-inp");
    var savedVDraft = prevVInp ? prevVInp.value : "";
    holder.innerHTML =
      '<div class="kc-vid-stats-bar">' +
        '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
          '<span class="kc-vid-card-views-pill">👁️ ' + Number(v.views || 1) + ' बार देखा गया</span>' +
          '<span class="kc-vid-card-views-pill">❤️ ' + Number(v.likes || 0) + ' पसंद</span>' +
        '</div>' +
        '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
          '<button type="button" class="action-btn ' + (liked ? "gold" : "") + '" style="padding:6px 11px; font-size:12px;" onclick="kcToggleVideoLike(kcSafeDec(\'' + kcSafeArg(videoId) + '\'))">' + (liked ? "❤️ पसंद किया" : "🤍 पसंद करें") + '</button>' +
          '<button type="button" class="action-btn" style="padding:6px 11px; font-size:12px;" onclick="kcShareVideoLink(kcSafeDec(\'' + kcSafeArg(videoId) + '\'))">🔗 साझा करें</button>' +
          '<button type=\"button\" class=\"action-btn\" style=\"padding:6px 10px; font-size:12px; color:#D9264E; border-color:rgba(217,38,78,0.4);\" onclick=\"if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'video\', kcSafeDec(\'' + kcSafeArg(videoId) + '\'), kcSafeDec(\'' + kcSafeArg(v.title || '') + '\'), kcSafeDec(\'' + kcSafeArg(v.lowerThirdPoet || v.poet || v.author || '') + '\'))\">🚩 रिपोर्ट</button>' +
        '</div>' +
      '</div>' +
      buildThreadedCommentsHTML("video", videoId, "kc-rich-vid-cmt-inp");
    if (savedVDraft) {
      var newVInp = document.getElementById("kc-rich-vid-cmt-inp");
      if (newVInp && !newVInp.value) newVInp.value = savedVDraft;
    }
    if (!skipLivePull) kcSyncLiveCommentsForTarget("video", videoId, false);
  }
  window.kcRenderVideoEngagementBox = kcRenderVideoEngagementBox;

  function kcInjectViewsOnVideoCards() {
    var pane = document.getElementById("manch-videos");
    if (!pane || !Array.isArray(state.videos)) return;
    var cards = pane.querySelectorAll(".video-card");
    cards.forEach(function(card, idx) {
      if (card.querySelector(".kc-vid-card-views-pill")) return;
      var vidAttr = card.getAttribute("data-vid-id") || card.getAttribute("data-kc-imp-id") || "";
      if (!vidAttr) return;
      var v = state.videos.find(function(x) { return x && x.id === vidAttr; });
      if (!v) return;
      card.setAttribute("data-kc-imp-type", "video");
      card.setAttribute("data-kc-imp-id", v.id);
      var vb = card.querySelector(".video-body");
      if (vb) {
        var row = document.createElement("div");
        row.style.cssText = "display:flex; gap:6px; flex-wrap:wrap; margin-top:7px;";
        row.innerHTML =
          '<span class="kc-vid-card-views-pill" data-kc-views-vid="' + esc(v.id) + '">👁️ ' + kcFormatViewsCompact(v.views || 0) + ' दृश्य</span>' +
          '<span class="kc-vid-card-views-pill">❤️ ' + Number(v.likes || 0) + ' पसंद</span>';
        vb.appendChild(row);
      }
    });
  }

  /* [v202 CLEANUP]: Removed retired dead v22 Swar-Sabha archive block (archivedSabhas/initSwarSabhaArchiveSync/injectSwarSabhaArchiveInLobby) */

  function injectSwarSabhaArchiveInLobby() {
    if (window.__KC_SWARSABHA_PRO_V2200__) return;
    var body = document.getElementById("ss-body");
    if (!body || !document.getElementById("ss-create-title")) return; // only in lobby view
    var box = document.getElementById("kc-ss-archive-section");
    if (!box) {
      box = document.createElement("div");
      box.id = "kc-ss-archive-section";
      box.className = "ss-mandap-card";
      body.appendChild(box);
    }
    if (!archivedSabhas.length) {
      box.innerHTML =
        '<div class="font-royal" style="font-size:18px; color:#FCE49C; margin-bottom:4px;">📜 विगत स्वर-सभाएँ (अभिलेखागार)</div>' +
        '<div style="font-size:12px; color:rgba(255,249,236,0.75);">समाप्त हुई स्वर-सभाओं का विवरण, पिन की गई कविताएँ एवं यूट्यूब रिप्ले यहाँ स्वतः सुरक्षित रहेंगे।</div>';
      return;
    }
    box.innerHTML =
      '<div class="font-royal" style="font-size:18px; color:#FCE49C; margin-bottom:8px;">📜 विगत स्वर-सभाएँ (अभिलेखागार • ' + archivedSabhas.length + ')</div>' +
      archivedSabhas.map(function(ar) {
        var durMin = (ar.endedAt && ar.createdAt) ? Math.max(1, Math.round((ar.endedAt - ar.createdAt) / 60000)) : 0;
        return '<div class="ss-archive-card">' +
          '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">' +
            '<div>' +
              '<div style="font-weight:700; color:#FFE8A3; font-size:14.5px;">🪔 ' + vEsc(ar.title || "स्वर-सभा") + '</div>' +
              '<div style="font-size:11.5px; color:rgba(255,249,236,0.8); margin-top:2px;">सूत्रधार: ' + vEsc(ar.hostName || "काव्य चौपाल") + (durMin ? ' • अवधि: ' + durMin + ' मिनट' : '') + ' • ' + vEsc(formatRelTimeHi(ar.endedAt || ar.createdAt)) + '</div>' +
            '</div>' +
            (ar.youtubeId
              ? '<a href="https://www.youtube.com/watch?v=' + vEsc(ar.youtubeId) + '" target="_blank" rel="noopener" class="ss-hdr-pill" style="text-decoration:none; background:rgba(220,38,38,0.85);">▶ पुनः सुनें</a>'
              : '<span class="ss-role-tag">सम्पन्न</span>') +
          '</div>' +
          (ar.pinnedText ? '<div style="margin-top:6px; font-size:12px; color:#FCE49C; border-left:2px solid #F7DC8B; padding-left:8px;">📜 ' + vEsc(ar.pinnedTitle || "काव्य-पट्ट") + '</div>' : '') +
        '</div>';
      }).join("");
  }

  /* =========================================================================
     SAFE WRAPPERS (NO CORE FUNCTIONS BROKEN)
     ========================================================================= */
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openReader:after", "reader_comments_enhance", function(ctx) {
      var pid = ctx && ctx.poemId;
      if (pid) setTimeout(function() { kcEnhancePoemCommentsInReader(pid); }, 70);
    }, 70);
  }

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openVideoPlayer:after", "09f_video_engagement_box", function(ctx) {
      var vid = ctx && ctx.videoId;
      if (!vid) return;
      if (ctx && ctx.isLiveFallback) recordVideoViewCount(vid);
      setTimeout(function() { kcRenderVideoEngagementBox(vid); }, 80);
    }, 20);
    window.KC_LIFECYCLE.register("renderVideosPane:after", "09f_video_views_pills", function() {
      setTimeout(kcInjectViewsOnVideoCards, 60);
    }, 20);
  }

  /* Legacy v22 openSwarSabhaLobby wrapper retired cleanly in v78 */

  setTimeout(function() {
    kcInjectViewsOnVideoCards();
  }, 800);
})();
