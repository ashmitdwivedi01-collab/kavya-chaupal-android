/* KAVYA CHAUPAL v1.0.0 — MODULE JS 09: SWAR-SABHA PRO AUDIO MANDAP, DIARY, VOICE RECITATION & THREADED COMMENTS */
(function() {
  "use strict";

  var ENG_STORAGE_KEY = "kc_nextgen_engagement_v1620";
  var defaultEngState = {
    diaryCollections: {
      "प्रेम व श्रृंगार": [],
      "दोहा व छंद": [],
      "प्रेरणा व गीत": []
    },
    activeDiaryCol: "प्रेम व श्रृंगार",
    recitations: {},
    streakDays: 1,
    lastVisitDay: "",
    readPoemIds: [],
    stageRole: "संचालक (Host)",
    stageGuestName: "",
    recitationTimerSec: 180,
    recitationRunning: false,
    pollQuestion: "आज की चौपाल गोष्ठी की प्रमुख विधा क्या हो?",
    pollOptions: {
      "गीत व नवगीत": 3,
      "दोहा व छंद": 4,
      "ग़ज़ल व मुक्तक": 2
    },
    userVotedOption: ""
  };

  var kcEng = Object.assign({}, defaultEngState);
  try {
    var saved = JSON.parse(localStorage.getItem(ENG_STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      kcEng = Object.assign({}, defaultEngState, saved, {
        diaryCollections: Object.assign({}, defaultEngState.diaryCollections, saved.diaryCollections || {}),
        recitations: Object.assign({}, defaultEngState.recitations, saved.recitations || {}),
        pollOptions: Object.assign({}, defaultEngState.pollOptions, saved.pollOptions || {})
      });
    }
  } catch (e) {}

  function saveEngState() {
    try {
      localStorage.setItem(ENG_STORAGE_KEY, JSON.stringify(kcEng));
    } catch (e) {}
    if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      var uEmail = "";
      try { uEmail = (state && state.currentUser && state.currentUser.email) || ""; } catch (e) {}
      var docKey = uEmail ? ("eng_" + uEmail.toLowerCase().trim().replace(/[^a-z0-9]/g, "_")) : "eng_public_shared";
      db.collection(ROOT_COL).doc("engagement").collection("items").doc(docKey).set({
        ownerEmail: uEmail || "public",
        diaryCollections: kcEng.diaryCollections,
        recitations: kcEng.recitations,
        pollQuestion: kcEng.pollQuestion,
        pollOptions: kcEng.pollOptions,
        updatedAt: Date.now()
      }, { merge: true }).catch(function() {});
    }
  }

  // Update daily streak safely
  (function initStreak() {
    var todayKey = new Date().toISOString().slice(0, 10);
    if (!kcEng.lastVisitDay) {
      kcEng.lastVisitDay = todayKey;
      kcEng.streakDays = 1;
      saveEngState();
    } else if (kcEng.lastVisitDay !== todayKey) {
      var prev = new Date(kcEng.lastVisitDay + "T00:00:00");
      var curr = new Date(todayKey + "T00:00:00");
      var diffDays = Math.round((curr - prev) / 86400000);
      kcEng.streakDays = (diffDays === 1) ? ((kcEng.streakDays || 1) + 1) : 1;
      kcEng.lastVisitDay = todayKey;
      saveEngState();
    }
  })();

  function escH(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // 1. PUBLIC + PERSONAL VOICE RECITATION RECORDER FOR ANY POEM (Visible to ALL readers!)
  var _voiceRecorder = null;
  var _voiceChunks = [];
  var _voiceRecordingPoemId = "";
  var _publicRecitationsCache = {};
  var _publicRecitInFlight = {};

  function kcGetReciterIdentity() {
    var em = "", nm = "रचनाकार";
    try {
      if (window.state && state.currentUser && state.currentUser.email) {
        em = String(state.currentUser.email).toLowerCase().trim();
        nm = String(state.currentUser.name || "").trim() || nm;
        if (typeof getPoetByEmail === "function") {
          var po = getPoetByEmail(em);
          if (po && po.name) nm = po.name;
        }
      }
    } catch (e) {}
    return { email: em, name: nm };
  }

  function kcCanUserManageRecitation(poemId, pubRec) {
    try {
      if (window.state && state.adminUnlocked) return true;
      if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
      var me = kcGetReciterIdentity();
      if (!me.email) return false;
      if (pubRec && pubRec.reciterEmail && String(pubRec.reciterEmail).toLowerCase().trim() === me.email) return true;
      var pm = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
      if (pm && pm.ownerEmail && String(pm.ownerEmail).toLowerCase().trim() === me.email) return true;
    } catch (e) {}
    return false;
  }

  var _publicRecitMissAt = {};
  function kcFetchPublicRecitationForPoem(poemId) {
    if (!poemId) return Promise.resolve(null);
    if (_publicRecitationsCache[poemId]) return Promise.resolve(_publicRecitationsCache[poemId]);
    if (_publicRecitMissAt[poemId] && (Date.now() - _publicRecitMissAt[poemId]) < 25000) return Promise.resolve(null);
    if (_publicRecitInFlight[poemId]) return _publicRecitInFlight[poemId];
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return Promise.resolve(null);
    var pr = db.collection(ROOT_COL).doc("poem_recitations").collection("items").doc(poemId).get().then(function(doc) {
      var val = (doc && doc.exists) ? (doc.data() || null) : null;
      if (val && (val.audioUrl || val.dataUrl)) {
        _publicRecitationsCache[poemId] = val;
        delete _publicRecitMissAt[poemId];
        return val;
      }
      _publicRecitMissAt[poemId] = Date.now();
      return null;
    }).catch(function() { return null; }).finally(function() {
      delete _publicRecitInFlight[poemId];
    });
    _publicRecitInFlight[poemId] = pr;
    return pr;
  }

  function kcSavePublicRecitationCloud(poemId, blob, fallbackDataUrl) {
    var me = kcGetReciterIdentity();
    var pObj = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    var writeFs = function(finalAudioUrl, isHttp) {
      var recPayload = {
        poemId: poemId,
        poemTitle: (pObj && pObj.title) || "",
        reciterName: me.name || (pObj && pObj.poet) || "रचनाकार",
        reciterEmail: me.email || "",
        audioUrl: isHttp ? finalAudioUrl : "",
        dataUrl: isHttp ? "" : finalAudioUrl,
        mime: (blob && blob.type) || "audio/webm",
        savedAt: Date.now()
      };
      _publicRecitationsCache[poemId] = recPayload;
      if (pObj) {
        pObj.hasRecitation = true;
        if (isHttp) pObj.recitationUrl = finalAudioUrl;
      }
      if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return Promise.resolve(recPayload);
      // Firestore doc limit guard (~720KB max for inline dataUrl)
      if (!isHttp && String(finalAudioUrl || "").length > 740000) {
        if (typeof showToast === "function") showToast("⚠️ रिकॉर्डिंग 1.5 मिनट से बड़ी है — छोटे स्वर-पाठ क्लाउड पर स्वतः सभी को दिखते हैं");
        return Promise.resolve(recPayload);
      }
      var jobs = [
        db.collection(ROOT_COL).doc("poem_recitations").collection("items").doc(poemId).set(recPayload, { merge: true }).catch(function() {})
      ];
      if (pObj && pObj.id) {
        var patchObj = { hasRecitation: true, reciterName: recPayload.reciterName, recitationUpdatedAt: Date.now() };
        if (isHttp) patchObj.recitationUrl = finalAudioUrl;
        pObj.reciterName = recPayload.reciterName;
        jobs.push(db.collection(ROOT_COL).doc("poems").collection("items").doc(pObj.id).set(patchObj, { merge: true }).catch(function() {}));
      }
      return Promise.all(jobs).then(function() {
        try { if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems"); } catch (eP) {}
        try { if (typeof window.renderAll === "function") window.renderAll(); } catch (eR) {}
        return recPayload;
      });
    };

    if (blob && typeof window.kcUploadToFreeMediaVault === "function") {
      var extA = (blob.type && blob.type.indexOf("mp4") !== -1) ? "m4a" : "webm";
      return window.kcUploadToFreeMediaVault(blob, "kavya_chaupal/recitations", "recit_" + poemId + "_" + Date.now() + "." + extA)
        .then(function(r) {
          if (r && r.url) return writeFs(r.url, true);
          return writeFs(fallbackDataUrl, false);
        })
        .catch(function() { return writeFs(fallbackDataUrl, false); });
    }
    return writeFs(fallbackDataUrl, false);
  }

  window.kcToggleVoiceRecitation = function(poemId) {
    if (!poemId) return;
    if (_voiceRecorder && _voiceRecorder.state === "recording") {
      try { _voiceRecorder.stop(); } catch (e) {}
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      if (typeof showToast === "function") showToast("इस ब्राउज़र में वॉइस रिकॉर्डिंग उपलब्ध नहीं है");
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function(stream) {
      var aTracks = stream.getAudioTracks ? stream.getAudioTracks() : [];
      if (!aTracks.length || aTracks[0].readyState !== "live") {
        try { stream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
        if (typeof showToast === "function") showToast("⚠️ माइक्रोफ़ोन ऑडियो सिग्नल नहीं मिला — कृपया अनुमति जाँचें");
        return;
      }
      _voiceChunks = [];
      _voiceRecordingPoemId = poemId;
      var rec = null;
      var mimePrefs = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
      var chosenMime = "";
      for (var mi = 0; mi < mimePrefs.length; mi++) {
        try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mimePrefs[mi])) { chosenMime = mimePrefs[mi]; break; } } catch (e) {}
      }
      try {
        rec = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime, audioBitsPerSecond: 24000 }) : new MediaRecorder(stream);
      } catch (e) {
        rec = new MediaRecorder(stream);
      }
      _voiceRecorder = rec;
      rec.ondataavailable = function(ev) {
        if (ev.data && ev.data.size > 0) _voiceChunks.push(ev.data);
      };
      rec.onstop = function() {
        try { stream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
        var blob = new Blob(_voiceChunks, { type: (rec && rec.mimeType) || chosenMime || "audio/webm" });
        _voiceRecorder = null;
        if (!blob || blob.size < 400) {
          if (typeof showToast === "function") showToast("⚠️ आवाज़ रिकॉर्ड नहीं हो सकी — कृपया पुनः प्रयास करें");
          kcRefreshReaderEngagementBox(poemId);
          return;
        }
        if (typeof showToast === "function") showToast("⏳ स्वर-पाठ क्लाउड पर सहेजा जा रहा है ताकि सभी पाठक सुन सकें…");
        var reader = new FileReader();
        reader.onload = function() {
          var dUrl = reader.result;
          var me = kcGetReciterIdentity();
          kcEng.recitations[poemId] = {
            dataUrl: dUrl,
            reciterName: me.name,
            reciterEmail: me.email,
            savedAt: Date.now()
          };
          saveEngState();
          kcSavePublicRecitationCloud(poemId, blob, dUrl).then(function() {
            if (typeof showToast === "function") showToast("🎙️ स्वर-पाठ प्रकाशित हुआ — अब सभी पाठक आपकी धुन सुन सकेंगे ✓");
            kcRefreshReaderEngagementBox(poemId);
          });
        };
        reader.readAsDataURL(blob);
      };
      rec.start(500);
      if (typeof showToast === "function") showToast("🎙️ स्वर-पाठ रिकॉर्डिंग शुरू... रोकने के लिए पुनः दबाएँ");
      kcRefreshReaderEngagementBox(poemId);
    }).catch(function() {
      if (typeof showToast === "function") showToast("माइक्रोफ़ोन अनुमति दें");
    });
  };

  window.kcDeleteVoiceRecitation = function(poemId) {
    if (!poemId) return;
    var pubRec = _publicRecitationsCache[poemId] || null;
    if (kcEng.recitations[poemId]) {
      delete kcEng.recitations[poemId];
      saveEngState();
    }
    if (kcCanUserManageRecitation(poemId, pubRec)) {
      _publicRecitationsCache[poemId] = null;
      var pObj = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
      if (pObj) { pObj.hasRecitation = false; pObj.recitationUrl = ""; }
      if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
        db.collection(ROOT_COL).doc("poem_recitations").collection("items").doc(poemId).delete().catch(function() {});
        if (pObj && pObj.id) {
          db.collection(ROOT_COL).doc("poems").collection("items").doc(pObj.id).set({ hasRecitation: false, recitationUrl: "" }, { merge: true }).catch(function() {});
        }
      }
    }
    if (typeof showToast === "function") showToast("स्वर-पाठ हटाया गया");
    kcRefreshReaderEngagementBox(poemId);
  };

  // 2. PERSONAL KAVYA DIARY BOOKMARKS
  window.kcToggleDiaryBookmark = function(poemId) {
    if (!poemId) return;
    var col = kcEng.activeDiaryCol || "प्रेम व श्रृंगार";
    if (!Array.isArray(kcEng.diaryCollections[col])) kcEng.diaryCollections[col] = [];
    var idx = kcEng.diaryCollections[col].indexOf(poemId);
    if (idx === -1) {
      kcEng.diaryCollections[col].push(poemId);
      if (typeof showToast === "function") showToast("📖 डायरी संग्रह (" + col + ") में जोड़ा गया ✓");
    } else {
      kcEng.diaryCollections[col].splice(idx, 1);
      if (typeof showToast === "function") showToast("डायरी संग्रह से हटाया गया");
    }
    saveEngState();
    kcRefreshReaderEngagementBox(poemId);
  };

  window.kcCreateDiaryCollection = function() {
    var inp = document.getElementById("kc-new-diary-col-input");
    var nm = inp ? inp.value.trim() : "";
    if (!nm) return;
    if (!kcEng.diaryCollections[nm]) kcEng.diaryCollections[nm] = [];
    kcEng.activeDiaryCol = nm;
    if (inp) inp.value = "";
    saveEngState();
    kcRenderNextGenClubPanel();
    if (typeof showToast === "function") showToast("✦ नया संग्रह “" + nm + "” बना ✓");
  };

  // 3. LIVE SABHA STAGE ROLE & 3-MIN RECITATION TIMER
  var _recitInterval = null;
  window.kcSetStageRole = function(roleVal) {
    kcEng.stageRole = roleVal || "संचालक (Host)";
    saveEngState();
    kcRenderNextGenClubPanel();
    if (typeof showToast === "function") showToast("मंच भूमिका: " + kcEng.stageRole);
  };

  window.kcToggleRecitationTimer = function() {
    if (kcEng.recitationRunning) {
      kcEng.recitationRunning = false;
      if (_recitInterval) { clearInterval(_recitInterval); _recitInterval = null; }
      saveEngState();
      kcUpdateTimerDisplay();
      return;
    }
    if (!kcEng.recitationTimerSec || kcEng.recitationTimerSec <= 0) {
      kcEng.recitationTimerSec = 180;
    }
    kcEng.recitationRunning = true;
    saveEngState();
    if (_recitInterval) clearInterval(_recitInterval);
    _recitInterval = setInterval(function() {
      if (!kcEng.recitationRunning) {
        clearInterval(_recitInterval);
        _recitInterval = null;
        return;
      }
      if (kcEng.recitationTimerSec > 0) {
        kcEng.recitationTimerSec -= 1;
        kcUpdateTimerDisplay();
      } else {
        kcEng.recitationRunning = false;
        clearInterval(_recitInterval);
        _recitInterval = null;
        saveEngState();
        kcUpdateTimerDisplay();
        if (typeof showToast === "function") showToast("⏱️ 3 मिनट काव्यपाठ समय पूर्ण!");
      }
    }, 1000);
    kcUpdateTimerDisplay();
  };

  window.kcResetRecitationTimer = function() {
    kcEng.recitationRunning = false;
    if (_recitInterval) { clearInterval(_recitInterval); _recitInterval = null; }
    kcEng.recitationTimerSec = 180;
    saveEngState();
    kcUpdateTimerDisplay();
  };

  function kcUpdateTimerDisplay() {
    var el = document.getElementById("kc-recit-timer-val");
    if (!el) return;
    var s = Math.max(0, Number(kcEng.recitationTimerSec || 0));
    var mm = String(Math.floor(s / 60)).padStart(2, "0");
    var ss = String(s % 60).padStart(2, "0");
    el.textContent = mm + ":" + ss;
  }

  // 4. MEHFIL POLL VOTING
  window.kcVoteMehfilPoll = function(optKey) {
    if (!optKey || !kcEng.pollOptions.hasOwnProperty(optKey)) return;
    if (kcEng.userVotedOption && kcEng.pollOptions[kcEng.userVotedOption] > 0) {
      kcEng.pollOptions[kcEng.userVotedOption] -= 1;
    }
    kcEng.pollOptions[optKey] = Number(kcEng.pollOptions[optKey] || 0) + 1;
    kcEng.userVotedOption = optKey;
    saveEngState();
    kcRenderNextGenClubPanel();
    if (typeof showToast === "function") showToast("मत दर्ज हुआ: " + optKey + " ✓");
  };

  // Inject TOP-OF-READER Public Audio Player (immediately visible to ALL readers!) + Bottom Recitation/Diary Box
  function kcRefreshReaderEngagementBox(poemId) {
    var bodyEl = document.getElementById("reader-body");
    if (!bodyEl || !poemId) return;
    var existing = document.getElementById("kc-reader-eng-box");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var existingTop = document.getElementById("kc-reader-top-recit-bar");
    if (existingTop && existingTop.parentNode) existingTop.parentNode.removeChild(existingTop);

    var pObjEng = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    var pubRec = _publicRecitationsCache[poemId] || null;
    var locRec = kcEng.recitations[poemId] || null;
    var bestAudioSrc = (pubRec && (pubRec.audioUrl || pubRec.dataUrl)) ||
      (pObjEng && pObjEng.recitationUrl) ||
      (locRec && (locRec.audioUrl || locRec.dataUrl)) || "";
    var reciterLabel = (pubRec && pubRec.reciterName) || (pObjEng && (pObjEng.reciterName || pObjEng.poet)) || (locRec && locRec.reciterName) || "रचनाकार";
    var canDeleteRec = !!(locRec || (pubRec && kcCanUserManageRecitation(poemId, pubRec)));
    if (!pubRec) {
      kcFetchPublicRecitationForPoem(poemId).then(function(fetched) {
        if (fetched && (fetched.audioUrl || fetched.dataUrl) && window.state && state.currentReaderPoemId === poemId) {
          kcRefreshReaderEngagementBox(poemId);
        }
      });
    }

    if (bestAudioSrc) {
      var topBar = document.createElement("div");
      topBar.id = "kc-reader-top-recit-bar";
      topBar.style.cssText = "margin:0 0 12px; padding:10px 12px; border-radius:14px; background:linear-gradient(135deg,rgba(123,22,32,0.12),rgba(198,146,44,0.16)); border:1.5px solid var(--gold); text-align:left;";
      topBar.innerHTML =
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; flex-wrap:wrap;\">" +
          "<strong style=\"font-size:13px; color:var(--primary);\">🎧 इस कविता का स्वर-पाठ सुनें</strong>" +
          "<span style=\"font-size:11.5px; color:var(--text-muted); font-weight:700;\">स्वर: " + escH(reciterLabel) + "</span>" +
        "</div>" +
        "<audio controls preload=\"metadata\" src=\"" + escH(bestAudioSrc) + "\" style=\"width:100%; height:38px;\"></audio>";
      var poemPaper = bodyEl.querySelector(".reader-paper") || bodyEl.firstChild;
      if (poemPaper && poemPaper.parentNode) poemPaper.parentNode.insertBefore(topBar, poemPaper);
      else bodyEl.insertBefore(topBar, bodyEl.firstChild);
    }

    var col = kcEng.activeDiaryCol || "प्रेम व श्रृंगार";
    var inDiary = Array.isArray(kcEng.diaryCollections[col]) && kcEng.diaryCollections[col].indexOf(poemId) !== -1;
    var isRec = !!(_voiceRecorder && _voiceRecorder.state === "recording" && _voiceRecordingPoemId === poemId);

    var box = document.createElement("div");
    box.id = "kc-reader-eng-box";
    box.style.cssText = "margin-top:14px; padding:12px 14px; border-radius:16px; background:var(--bg-elevated); border:1.5px solid var(--gold); box-shadow:var(--shadow); text-align:left;";
    box.innerHTML =
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:8px;\">" +
        "<strong style=\"color:var(--primary); font-size:13.5px;\">🎙️ कविता का स्वर-पाठ व 📖 काव्य-डायरी</strong>" +
        "<span style=\"font-size:11.5px; color:var(--text-muted);\">संग्रह: " + escH(col) + "</span>" +
      "</div>" +
      (bestAudioSrc
        ? "<div style=\"margin-bottom:10px; padding:9px 11px; border-radius:12px; background:rgba(204,132,12,0.11); border:1px solid rgba(204,132,12,0.45);\">" +
            "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🎧 स्वर-पाठ सुनें • स्वर: " + escH(reciterLabel) + "</div>" +
            "<div style=\"display:flex; align-items:center; gap:8px; flex-wrap:wrap;\">" +
              "<audio controls preload=\"metadata\" src=\"" + escH(bestAudioSrc) + "\" style=\"flex:1; min-width:200px; height:36px;\"></audio>" +
              (canDeleteRec ? "<button type=\"button\" class=\"sm-btn del\" onclick=\"kcDeleteVoiceRecitation(kcSafeDec('" + kcSafeArg(poemId) + "'))\">हटाएँ</button>" : "") +
            "</div>" +
          "</div>"
        : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap; align-items:center;\">" +
        "<button type=\"button\" class=\"action-btn " + (isRec ? "danger" : "primary") + "\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcToggleVoiceRecitation(kcSafeDec('" + kcSafeArg(poemId) + "'))\">" +
          (isRec ? "⏹️ रिकॉर्डिंग रोकें व प्रकाशित करें" : (bestAudioSrc ? "🎙️ नया स्वर-पाठ रिकॉर्ड करें" : "🎙️ स्वर-पाठ रिकॉर्ड कर सुनाएँ")) +
        "</button>" +
        "<button type=\"button\" class=\"action-btn " + (inDiary ? "gold" : "") + "\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcToggleDiaryBookmark(kcSafeDec('" + kcSafeArg(poemId) + "'))\">" +
          (inDiary ? "✓ डायरी में सहेजी गई" : "+ डायरी में सहेजें") +
        "</button>" +
      "</div>";

    var cmtAnchor = document.getElementById("kc-rich-poem-comments-holder") || bodyEl.querySelector(".comments-section");
    if (cmtAnchor && cmtAnchor.parentNode) {
      cmtAnchor.parentNode.insertBefore(box, cmtAnchor);
    } else {
      bodyEl.appendChild(box);
    }
  }

  // Render Next-Gen Club Panel (Streak, Stage Roles + 3-Min Timer, Diary Collections, Live Mehfil Poll)
  window.kcSelectDiaryCol = function(col) {
    kcEng.activeDiaryCol = col || "";
    saveEngState();
    kcRenderNextGenClubPanel();
  };
  window.kcRenderNextGenClubPanel = kcRenderNextGenClubPanel;

  function kcRenderNextGenClubPanel() {
    var homeSec = document.getElementById("tab-poems");
    if (!homeSec) return;
    var hostDiv = document.getElementById("kc-nextgen-club-panel");
    if (!hostDiv) {
      hostDiv = document.createElement("div");
      hostDiv.id = "kc-nextgen-club-panel";
      hostDiv.style.cssText = "margin:14px 0 16px;";
      var jayantiWrap = document.getElementById("daily-jayanti-wrap");
      if (jayantiWrap && jayantiWrap.parentNode) {
        jayantiWrap.parentNode.insertBefore(hostDiv, jayantiWrap.nextSibling);
      } else {
        homeSec.appendChild(hostDiv);
      }
    }

    var cols = Object.keys(kcEng.diaryCollections || {});
    var curCol = kcEng.activeDiaryCol || cols[0] || "प्रेम व श्रृंगार";
    var savedIds = kcEng.diaryCollections[curCol] || [];
    var allPoems = (typeof state !== "undefined" && Array.isArray(state.poems)) ? state.poems : [];
    var savedPoems = allPoems.filter(function(p) { return savedIds.indexOf(p.id) !== -1; });

    var pollEntries = Object.keys(kcEng.pollOptions || {});
    var totalVotes = pollEntries.reduce(function(acc, k) { return acc + Number(kcEng.pollOptions[k] || 0); }, 0) || 1;

    hostDiv.innerHTML =
      "<div style=\"background:var(--bg-elevated); border:1.5px solid var(--gold); border-radius:20px; padding:14px 15px; box-shadow:var(--shadow);\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<div><span class=\"font-royal\" style=\"font-size:17px; color:var(--primary);\">✦ चौपाल विशेष प्रकोष्ठ — स्ट्रीक, मंच व डायरी</span></div>" +
          "<span style=\"padding:4px 11px; border-radius:999px; background:var(--gold-soft); border:1px solid var(--gold); font-size:12px; font-weight:800; color:var(--primary);\">🔥 " + Number(kcEng.streakDays || 1) + " दिन काव्य-यात्रा</span>" +
        "</div>" +
        "<div style=\"display:grid; grid-template-columns:1fr; gap:10px;\">" +
          "<div style=\"background:var(--bg); border:1px solid var(--border); border-radius:14px; padding:11px 12px;\">" +
            "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;\">" +
              "<strong style=\"font-size:13px; color:var(--primary);\">🎭 मंच भूमिका व 3-मिनट पाठ टाइमर</strong>" +
              "<span id=\"kc-recit-timer-val\" style=\"font-family:monospace; font-size:15px; font-weight:800; color:#B45309;\">" +
                String(Math.floor((kcEng.recitationTimerSec || 180) / 60)).padStart(2, "0") + ":" + String((kcEng.recitationTimerSec || 180) % 60).padStart(2, "0") +
              "</span>" +
            "</div>" +
            "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; align-items:center;\">" +
              "<select onchange=\"kcSetStageRole(this.value)\" style=\"padding:6px 10px; border-radius:10px; border:1px solid var(--border); background:var(--bg-elevated); color:var(--text); font-family:inherit; font-size:12px; font-weight:700;\">" +
                ["संचालक (Host)", "अध्यक्ष", "मुख्य अतिथि", "पाठक / श्रोता"].map(function(r) {
                  return "<option value=\"" + escH(r) + "\" " + (kcEng.stageRole === r ? "selected" : "") + ">" + escH(r) + "</option>";
                }).join("") +
              "</select>" +
              "<button type=\"button\" class=\"sm-btn\" style=\"background:var(--primary); color:#FFF9EC;\" onclick=\"kcToggleRecitationTimer()\">" + (kcEng.recitationRunning ? "⏸️ रोकें" : "▶ 3-मिनट शुरू") + "</button>" +
              "<button type=\"button\" class=\"sm-btn\" onclick=\"kcResetRecitationTimer()\">↺ रीसेट</button>" +
            "</div>" +
          "</div>" +
          "<div style=\"background:var(--bg); border:1px solid var(--border); border-radius:14px; padding:11px 12px;\">" +
            "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; margin-bottom:6px;\">" +
              "<strong style=\"font-size:13px; color:var(--primary);\">📖 व्यक्तिगत काव्य-डायरी (" + savedPoems.length + " रचनाएँ)</strong>" +
              "<div style=\"display:flex; gap:4px; flex-wrap:wrap;\">" +
                cols.map(function(c) {
                  return "<button type=\"button\" class=\"kc-subpill " + (c === curCol ? "active" : "") + "\" style=\"padding:3px 9px; font-size:11px;\" onclick=\"kcSelectDiaryCol(kcSafeDec('" + kcSafeArg(c) + "'))\">" + escH(c) + "</button>";
                }).join("") +
              "</div>" +
            "</div>" +
            "<div style=\"display:flex; gap:6px; margin-bottom:7px;\">" +
              "<input id=\"kc-new-diary-col-input\" type=\"text\" placeholder=\"नया संग्रह नाम...\" style=\"flex:1; padding:5px 9px; border-radius:9px; border:1px solid var(--border); background:var(--bg-elevated); color:var(--text); font-family:inherit; font-size:12px;\" />" +
              "<button type=\"button\" class=\"sm-btn\" onclick=\"kcCreateDiaryCollection()\">+ जोड़ें</button>" +
            "</div>" +
            (savedPoems.length
              ? "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" + savedPoems.slice(0, 6).map(function(sp) {
                  return "<button type=\"button\" class=\"sm-btn\" onclick=\"if(typeof openReader==='function')openReader(kcSafeDec('" + kcSafeArg(sp.id) + "'))\">📜 " + escH(sp.title || "रचना") + "</button>";
                }).join("") + "</div>"
              : "<div style=\"font-size:12px; color:var(--text-muted);\">किसी भी रचना को खोलकर “+ डायरी में सहेजें” दबाएँ।</div>") +
          "</div>" +
          "<div style=\"background:var(--bg); border:1px solid var(--border); border-radius:14px; padding:11px 12px;\">" +
            "<strong style=\"font-size:13px; color:var(--primary); display:block; margin-bottom:6px;\">🗳️ महफ़िल मतदान: " + escH(kcEng.pollQuestion) + "</strong>" +
            pollEntries.map(function(opt) {
              var cnt = Number(kcEng.pollOptions[opt] || 0);
              var pct = Math.round((cnt / totalVotes) * 100);
              var voted = kcEng.userVotedOption === opt;
              return "<button type=\"button\" onclick=\"kcVoteMehfilPoll(kcSafeDec('" + kcSafeArg(opt) + "'))\" style=\"width:100%; display:flex; justify-content:space-between; align-items:center; padding:6px 10px; margin-bottom:5px; border-radius:10px; border:1px solid " + (voted ? "var(--gold)" : "var(--border)") + "; background:" + (voted ? "var(--gold-soft)" : "var(--bg-elevated)") + "; color:var(--text); font-family:inherit; font-size:12px; font-weight:700; cursor:pointer;\">" +
                "<span>" + (voted ? "✓ " : "") + escH(opt) + "</span>" +
                "<span>" + cnt + " मत (" + pct + "%)</span>" +
              "</button>";
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>";
  }

  // Wrap openPoemReader & renderAll safely without touching core v15.30 or KC-RTC Nexus functions
  var origOpenReader = window.openReader;
  if (typeof origOpenReader === "function") {
    window.openReader = function(poemId) {
      origOpenReader.apply(this, arguments);
      setTimeout(function() { kcRefreshReaderEngagementBox(poemId); }, 40);
    };
  }

  var origRenderAll = window.renderAll;
  if (typeof origRenderAll === "function") {
    window.renderAll = function() {
      origRenderAll.apply(this, arguments);
      if (!window.kcIsMediaBusy() && window.state && state.activeTab === "poems") {
        try { kcRenderNextGenClubPanel(); } catch (e) {}
      }
    };
  }

  setTimeout(function() {
    try { kcRenderNextGenClubPanel(); } catch (e) {}
  }, 500);
})();

(function() {
  "use strict";
  if (window.__KC_SWARSABHA_PRO_V2400__) return;
  window.__KC_SWARSABHA_PRO_V2400__ = true;
  window.__KC_SWARSABHA_PRO_V2220__ = true;
  window.__KC_SWARSABHA_PRO_V2200__ = true; // suppresses legacy v16.40 archive injector

  var SS_COL = "swarsabha_rooms";
  var SS_AUDIO_CHUNKS_COL = "swarsabha_audio_chunks";
  var SS_REC_DB_NAME = "KavyaChaupalSwarSabhaAudioDB";
  var SS_REC_STORE = "recordings";

  var SS_NET_PROFILES = {
    "2g": { label: "कम-नेट स्पष्ट (24 kbps)", bps: 24000 },
    "3g": { label: "संतुलित 4G (36 kbps)", bps: 36000 },
    "hd": { label: "स्टूडियो HD (64 kbps)", bps: 64000 }
  };

  var ssState = {
    rooms: [],
    archivedRooms: [],
    activeRoomId: "",
    activeRoom: null,
    participants: {},
    chatMsgs: [],
    myPeerId: "",
    myRole: "listener", // "host" | "cohost" | "speaker" | "listener"
    engineMode: "listener", // "speaker" (Full-Duplex SFU + AEC) | "listener" (Receive-Only Edge Broadcast Engine)
    muted: true,
    speakerAudioMuted: false,
    useEarpiece: false,
    localMusicMuted: false,
    activeRoomMusicSig: "",
    anySpeakingNow: false,
    myMediaSessionId: "ms_" + Date.now(),
    handRaised: false,
    netMode: "3g",
    minimized: false,
    openDrawer: "",
    joinEpoch: 0,
    joinedAtMs: 0,
    creatingRoom: false,

    // DIRECT RAW MIC STREAM FOR WEBRTC (ZERO WebAudio AudioContext in live send path -> 100% loud & clear on Android!)
    localRawStream: null,
    acquiringMic: false,
    audioUnlockNeeded: false,
    pinDraftTitle: "",
    pinDraftPoet: "",
    playAudioCtx: null,
    playMasterGain: null,
    playSources: {},
    vadAudioCtx: null,
    vadAnalyser: null,
    vadCloneTrack: null,

    // Separate Isolated Recording Bus (uses ONLY cloned tracks -> NEVER mutes <audio> speaker playback!)
    recAudioCtx: null,
    recMixDest: null,
    recClonedTracks: {},
    recSources: {},
    mediaRecorder: null,
    recChunks: [],
    isRecording: false,
    recStartMs: 0,
    recElapsedSec: 0,
    recTimerInt: null,
    lastEndedReplay: null,

    // WebRTC Mesh & Health
    peers: {},
    remoteStreams: {},
    peerAudioOk: {},
    unsubRoom: null,
    unsubParts: null,
    unsubSelf: null,
    unsubHands: null,
    unsubChat: null,
    unsubReact: null,
    mySelfDoc: null,
    raisedHandsMap: {},
    heartbeatTimer: null,
    vadTimer: null,
    healthTimer: null,
    timerInterval: null,
    seenReactIds: {},
    reactInitDone: false,
    unreadChatCount: 0,
    lastReadChatCount: 0,
    tanpuraOn: false,
    tanpuraNodes: null,
    tanpuraVol: 0.16,
    lastMuteAllAt: 0,
    replayUrlsById: {},
    stageInvite: null,
    sfxEnabled: true,
    lastSfxAt: 0,
    myReadPoemId: "",
    myReadPoemText: "",
    myReadPoemSearch: "",
    myReadOnlyMine: false,
    myReadMode: "read", // "read" | "edit"
    myReadFontSize: 16,
    myReadScrollSpeed: 0,
    myReadScrollRaf: null,
    myReadScrollY: 0,
    myReadScrollLastTs: 0,
    lastLeftRoom: null,
    endedRoomIds: (function(){ var m={}; try{ var r=JSON.parse(localStorage.getItem('kc_ss_ended_rooms_v1')||'{}'); var now=Date.now(); Object.keys(r||{}).forEach(function(k){ if(now-Number(r[k]||0)<86400000) m[k]=r[k]; }); }catch(e){} return m; })(),
    remoteVadAnalysers: {},
    activeSpeakingNames: [],
    recordedClips: [],
    seenRaisedHandIds: {},
    wakeLock: null,
    cloudSyncStatusById: {},
    hostToolsOpen: false,
    readPickerOpen: false,
    recGains: {},
    recAnchorOsc: null,
    recAnchorGain: null,
    recAnalyser: null,
    recHasSignal: false,
    sfuActive: false,
    sfuSessionId: "",
    sfuPc: null,
    sfuLocalMid: "",
    sfuLocalTrackName: "",
    sfuLocalPublished: false,
    sfuRemoteSubs: {},
    sfuMidToPeerId: {},
    sfuOpQueue: Promise.resolve(),
    sfuFailedUntilMs: 0,
    sfuDisconnectedSince: 0,
    sfuCheckingSince: 0,
    sfuTrackFailMap: {},
    sfuRetryPullTimer: null,
    sfuBootingUntilMs: 0,
    sfuRetryCount: 0,
    activeJoinNonce: "",
    hbTickCount: 0,
    serverClockOffsetMs: 0,
    netReconnecting: false,
    _explicitLeftIds: {},
    _explicitListenerIds: {}
  };

  function ssEsc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ssToast(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  function ssSyncServerClock(serverTs) {
    var sTs = Number(serverTs || 0);
    if (sTs > 1700000000000) {
      var prevOff = Number(ssState.serverClockOffsetMs || 0);
      var nextOff = sTs - Date.now();
      var deltaOff = nextOff - prevOff;
      ssState.serverClockOffsetMs = nextOff;
      // [v120 CLOCK-INVARIANT FLOOR]: Shift join/unmute floors by deltaOff so a fast phone clock NEVER blocks Host/Admin Mute-All!
      if (Math.abs(deltaOff) > 1500) {
        if (ssState.joinedAtServerMs) ssState.joinedAtServerMs += deltaOff;
        if (ssState._lastLocalUnmuteAt) ssState._lastLocalUnmuteAt += deltaOff;
        if (ssState.lastMuteAllAt && ssState.lastMuteAllAt > (sTs + 2000)) ssState.lastMuteAllAt = sTs;
      }
    }
  }
  function ssServerNow() {
    return Date.now() + (ssState.serverClockOffsetMs || 0);
  }

  function ssFmtSec(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    var mm = (m < 10 ? "0" : "") + m;
    var ss = (s < 10 ? "0" : "") + s;
    return h > 0 ? (h + ":" + mm + ":" + ss) : (mm + ":" + ss);
  }

  function ssIsAppAdmin() {
    try {
      if (typeof window.isCurrentUserAdmin === "function" && window.isCurrentUserAdmin()) return true;
      if (typeof window.isMainOrMasterAdmin === "function" && window.isMainOrMasterAdmin()) return true;
      if (window.state && (state.adminUnlocked || state.isAdmin)) return true;
      if (window.state && state.currentUser && state.currentUser.isAdmin) return true;
      var em = "";
      if (window.state && state.currentUser && state.currentUser.email) em = String(state.currentUser.email).toLowerCase().trim();
      else if (window.firebase && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.email) em = String(firebase.auth().currentUser.email).toLowerCase().trim();
      if (em) {
        if (typeof window.isVerifiedAdminEmail === "function" && window.isVerifiedAdminEmail(em)) return true;
        if (typeof MASTER_UNRESTRICTED_ADMIN_EMAIL !== "undefined" && em === String(MASTER_UNRESTRICTED_ADMIN_EMAIL).toLowerCase().trim()) return true;
        if (window.state && state.settings && state.settings.adminEmail && em === String(state.settings.adminEmail).toLowerCase().trim()) return true;
        if (window.state && Array.isArray(state.admins) && state.admins.some(function(a) {
          return a && ((a.ownerEmail && String(a.ownerEmail).toLowerCase().trim() === em) || (a.email && String(a.email).toLowerCase().trim() === em));
        })) return true;
      }
    } catch (e) {}
    return false;
  }

  function ssCanDeleteArchive(ar, me) {
    if (ssIsAppAdmin()) return true;
    if (!ar || !me) return false;
    if (ssIsUserHostOfRoom(ar, me)) return true;
    if (ar.hostEmail && me.email && String(ar.hostEmail).toLowerCase().trim() === String(me.email).toLowerCase().trim()) return true;
    return false;
  }

  // Persistent per-device tag so even testing on 2 phones with the SAME email NEVER causes peerId collision or kicks Host out!
  function ssGetDeviceTag() {
    var tag = "";
    try {
      tag = localStorage.getItem("kc_ss_dev_tag_v2") || "";
      if (!tag) {
        tag = "d" + Math.random().toString(36).slice(2, 8);
        localStorage.setItem("kc_ss_dev_tag_v2", tag);
      }
    } catch (e) { tag = "d" + String(Date.now()).slice(-6); }
    return tag;
  }

  function ssGetMyIdentity() {
    var devTag = ssGetDeviceTag();
    var idObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    if (idObj && idObj.email) {
      var em = idObj.email.toLowerCase().trim();
      var pt = (typeof getPoetByEmail === "function") ? getPoetByEmail(em, idObj.name) : null;
      var adm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, idObj.name) : null;
      var realPhoto = (typeof window.kcResolveBestMemberPhoto === "function")
        ? window.kcResolveBestMemberPhoto(pt, adm, em)
        : ((pt && pt.photo && !(typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(pt.photo))) ? pt.photo : "");
      return {
        peerId: "u_" + em.replace(/[^a-z0-9]/g, "_").slice(0, 28) + "_" + devTag,
        deviceTag: devTag,
        name: (pt && pt.name) || (adm && adm.name) || idObj.name || "काव्य प्रेमी",
        email: em,
        photo: realPhoto || ""
      };
    }
    return { peerId: "g_" + devTag, deviceTag: devTag, name: "अतिथि श्रोता", email: "", photo: "" };
  }

  // STRICT device-aware Host check:
  // - Exact hostPeerId match ALWAYS makes this device the Host (even on rejoin!)
  // - Legacy rooms without hostDeviceTag fall back to hostEmail match.
  // - Second phone with same email (different deviceTag) joins cleanly as Listener/Speaker without hijacking Host!
  function ssIsUserHostOfRoom(room, me) {
    if (!room || !me) return false;
    if (room.hostPeerId && room.hostPeerId === me.peerId) return true;
    if (!room.hostDeviceTag && room.hostEmail && me.email && room.hostEmail.toLowerCase().trim() === me.email) return true;
    return false;
  }

  // STRICT Creator-Only End Permission: ONLY the exact person who started this Sabha can end it!
  function ssIsExactRoomCreator(room, me) {
    if (!room || !me) return false;
    if (room.hostPeerId && room.hostPeerId === me.peerId) return true;
    if (!room.hostPeerId && room.hostEmail && me.email && room.hostEmail.toLowerCase().trim() === me.email) return true;
    return false;
  }

  function ssIsUserCohostOfRoom(room, me) {
    if (!room || !me) return false;
    if (Array.isArray(room.cohostPeerIds) && room.cohostPeerIds.indexOf(me.peerId) !== -1) return true;
    return false;
  }

  function ssCanModerateRoom(room, me) {
    return ssIsUserHostOfRoom(room, me) || ssIsUserCohostOfRoom(room, me);
  }
  // [v119] App Admin ALWAYS has global mute authority (Mute All + Mute Any Speaker) in any room without hijacking Host seating!
  function ssCanMuteRoom(room, me) {
    return ssCanModerateRoom(room, me) || ssIsAppAdmin();
  }

  function ssResolveAvatarForParticipant(p) {
    if (!p) return "";
    if (p.photo && !(typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(p.photo))) return p.photo;
    if (typeof window.kcResolveBestMemberPhoto === "function") {
      var found = window.kcResolveBestMemberPhoto({ name: p.name, ownerEmail: p.email || "" }, null, p.email || "");
      if (found) return found;
    }
    return "";
  }

  function ssGetIceConfig() {
    if (typeof getRtcIceConfig === "function") return getRtcIceConfig();
    return {
      iceServers: [
        { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
        { urls: "stun:stun.cloudflare.com:3478" },
        {
          urls: [
            "turn:openrelay.metered.ca:80",
            "turn:openrelay.metered.ca:443",
            "turn:openrelay.metered.ca:443?transport=tcp",
            "turns:openrelay.metered.ca:443?transport=tcp"
          ],
          username: "openrelayproject",
          credential: "openrelayproject"
        }
      ],
      iceCandidatePoolSize: 6
    };
  }

  // SAFE Opus Voice SDP Optimizer (ZERO duplicate params, preserves Chrome fmtp cleanly!)
  function ssOptimizeVoiceSdp(sdp, netKey) {
    if (!sdp) return sdp;
    try {
      var prof = SS_NET_PROFILES[netKey] || SS_NET_PROFILES["3g"];
      var opusMatch = String(sdp).match(/a=rtpmap:(\d+)\s+opus\/48000/i);
      var pt = opusMatch ? opusMatch[1] : "";
      if (!pt) return sdp;
      var lineRe = new RegExp("(a=fmtp:" + pt + "\\s+[^\\r\\n]+)", "g");
      return String(sdp).replace(lineRe, function(line) {
        var out = line;
        if (!/useinbandfec=/i.test(out)) out += ";useinbandfec=1";
        // [v95] Disable Opus DTX (usedtx=0) so soft poetry syllables & pauses NEVER stutter/chop in live SFU or WebM recording!
        if (/usedtx=\d+/i.test(out)) out = out.replace(/usedtx=\d+/i, "usedtx=0");
        else out += ";usedtx=0";
        if (/maxaveragebitrate=\d+/i.test(out)) {
          out = out.replace(/maxaveragebitrate=\d+/i, "maxaveragebitrate=" + prof.bps);
        } else {
          out += ";maxaveragebitrate=" + prof.bps;
        }
        return out;
      });
    } catch (e) { return sdp; }
  }

  function applySenderBitrate(pc) {
    try {
      var prof = SS_NET_PROFILES[ssState.netMode] || SS_NET_PROFILES["3g"];
      pc.getSenders().forEach(function(sender) {
        if (sender.track && sender.track.kind === "audio" && sender.getParameters) {
          var p = sender.getParameters();
          if (!p.encodings || !p.encodings.length) p.encodings = [{}];
          p.encodings[0].maxBitrate = prof.bps;
          sender.setParameters(p).catch(function() {});
        }
      });
    } catch (e) {}
  }

  // ==================== 1. RECORDING INDEXEDDB + CLOUD ARCHIVE STORAGE ====================
  function openSsRecDB() {
    return new Promise(function(resolve, reject) {
      if (!window.indexedDB) { reject(new Error("no_idb")); return; }
      var req = indexedDB.open(SS_REC_DB_NAME, 1);
      req.onupgradeneeded = function(ev) {
        var idb = ev.target.result;
        if (!idb.objectStoreNames.contains(SS_REC_STORE)) idb.createObjectStore(SS_REC_STORE, { keyPath: "id" });
      };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error); };
    });
  }

  function saveSsRecToDB(roomId, blob, meta) {
    if (!roomId || !blob) return Promise.resolve(false);
    return openSsRecDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(SS_REC_STORE, "readwrite");
        tx.objectStore(SS_REC_STORE).put(Object.assign({ id: roomId, blob: blob, mime: blob.type || "audio/webm", savedAt: Date.now() }, meta || {}));
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      });
    }).catch(function() { return false; });
  }

  function getSsRecFromDB(roomId) {
    if (!roomId) return Promise.resolve(null);
    return openSsRecDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(SS_REC_STORE, "readonly");
        var req = tx.objectStore(SS_REC_STORE).get(roomId);
        req.onsuccess = function() { resolve(req.result || null); };
        req.onerror = function() { resolve(null); };
      });
    }).catch(function() { return null; });
  }

  function deleteSsRecFromDB(roomId) {
    if (!roomId) return Promise.resolve(false);
    return openSsRecDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(SS_REC_STORE, "readwrite");
        tx.objectStore(SS_REC_STORE).delete(roomId);
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      });
    }).catch(function() { return false; });
  }

  function blobToDataUrl(blob) {
    return new Promise(function(resolve, reject) {
      var fr = new FileReader();
      fr.onload = function() { resolve(String(fr.result || "")); };
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
  }

  function uploadSsRecordingToCloud(roomId, blob) {
    if (!blob || !roomId || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") {
      return Promise.resolve({ mode: "local" });
    }
    var tryStorage = function() {
      return new Promise(function(resolve, reject) {
        if ((typeof storage === "undefined" || !storage) && typeof window.kcEnsureFirebaseStorage === "function") {
          try { storage = window.kcEnsureFirebaseStorage(); } catch (eStI) {}
        }
        if (typeof storage === "undefined" || !storage) { reject(new Error("no_storage")); return; }
        var ext = (blob.type || "").indexOf("mp4") !== -1 ? "m4a" : "webm";
        var ref = storage.ref().child("swarsabha_recordings/" + roomId + "." + ext);
        var settled = false;
        var guard = setTimeout(function() { if (!settled) { settled = true; reject(new Error("timeout")); } }, 55000);
        var task = ref.put(blob, { contentType: blob.type || "audio/webm" });
        task.on("state_changed", null, function(err) {
          clearTimeout(guard);
          if (!settled) { settled = true; reject(err); }
        }, function() {
          clearTimeout(guard);
          ref.getDownloadURL().then(function(url) {
            if (!settled) { settled = true; resolve({ mode: "storage", url: url }); }
          }).catch(function(e) { if (!settled) { settled = true; reject(e); } });
        });
      });
    };

    var tryChunks = function() {
      if (blob.size > 18 * 1024 * 1024) return Promise.resolve({ mode: "local" });
      return blobToDataUrl(blob).then(function(dataUrl) {
        var b64Pos = dataUrl.indexOf(";base64,");
        var _lc09 = dataUrl.lastIndexOf(","); var b64 = b64Pos !== -1 ? dataUrl.slice(b64Pos + 8) : (_lc09 !== -1 ? dataUrl.slice(_lc09 + 1) : dataUrl);
        var chunkSize = 420000;
        var total = Math.ceil(b64.length / chunkSize);
        var colRef = db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(roomId);
        var p = Promise.resolve();
        for (var i = 0; i < total; i++) {
          (function(idx) {
            p = p.then(function() {
              return colRef.doc("c_" + String(idx).padStart(4, "0")).set({
                index: idx, data: b64.slice(idx * chunkSize, (idx + 1) * chunkSize)
              });
            });
          })(i);
        }
        return p.then(function() { return { mode: "chunks", chunkCount: total }; });
      });
    };

    var tryFreeVaultSs = function() {
      if (typeof window.kcUploadToFreeMediaVault !== "function") return Promise.reject(new Error("no_vault"));
      var extA = (blob.type || "").indexOf("mp4") !== -1 ? "m4a" : "webm";
      return window.kcUploadToFreeMediaVault(blob, "kavya_chaupal/swarsabha", roomId + "." + extA);
    };
    return tryFreeVaultSs().catch(function() { return tryStorage(); }).catch(function() { return tryChunks(); }).catch(function() { return { mode: "local" }; });
  }

  function fetchSsRecordingBlob(roomObj) {
    if (!roomObj || !roomObj.id) return Promise.resolve(null);
    var _durHintMs = Number(roomObj.audioDurationSec || roomObj.durSec || 0) * 1000;
    return getSsRecFromDB(roomObj.id).then(function(localRec) {
      if (localRec && localRec.blob) return kcFinalizeWebmBlob(localRec.blob, _durHintMs);
      if (roomObj.audioUrl) {
        return fetch(roomObj.audioUrl).then(function(r) { return r.blob(); }).then(function(b) {
          return kcFinalizeWebmBlob(b, _durHintMs).then(function(fb) {
            saveSsRecToDB(roomObj.id, fb || b, { title: roomObj.title });
            return fb || b;
          });
        }).catch(function() { return null; });
      }
      if (roomObj.audioChunkCount > 0 && typeof db !== "undefined" && db) {
        return db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(roomObj.id).get().then(function(snap) {
          if (snap.empty) return null;
          var parts = [];
          snap.forEach(function(d) { parts.push(d.data() || {}); });
          parts.sort(function(a, b) { return Number(a.index || 0) - Number(b.index || 0); });
          try {
            var fullB64 = parts.map(function(x) { return x.data || ""; }).join("").replace(/\s+/g, "");
            var bin = atob(fullB64);
            var u8 = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            var blob = new Blob([u8], { type: roomObj.audioMime || "audio/webm" });
            return kcFinalizeWebmBlob(blob, _durHintMs).then(function(fbChunk) {
              var finalB = fbChunk || blob;
              saveSsRecToDB(roomObj.id, finalB, { title: roomObj.title });
              return finalB;
            });
          } catch (eB64) { return null; }
        }).catch(function() { return null; });
      }
      return null;
    });
  }

  function downloadSsAudioBlob(blob, title, mime) {
    if (!blob) { ssToast("इस स्वर-सभा की ऑडियो रिकॉर्डिंग उपलब्ध नहीं है"); return; }
    var ext = ((mime || blob.type || "").indexOf("mp4") !== -1 || (mime || blob.type || "").indexOf("m4a") !== -1) ? "m4a" : "webm";
    var safeFile = "swarsabha_" + String(title || "recording").replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 24) + "_" + Date.now() + "." + ext;
    var finalMime = String(mime || blob.type || "audio/mp4").split(";")[0].trim().toLowerCase() || "audio/mp4";

    // Direct Android MediaStore save (Music/KavyaChaupal) for <=10MB blobs (zero OOM!)
    if (blob.size <= 10 * 1024 * 1024 && window.KCAndroidMedia && typeof window.KCAndroidMedia.saveAudioBase64 === "function") {
      blobToDataUrl(blob).then(function(dUrl) {
        var res = window.KCAndroidMedia.saveAudioBase64(dUrl, safeFile, finalMime);
        if (res && String(res).indexOf("OK:") === 0) {
          ssToast("✅ स्वर-सभा रिकॉर्डिंग फ़ोन (" + (ext === "m4a" ? "Music/KavyaChaupal" : "Downloads/KavyaChaupal") + ") में सेव हो गई ✨");
        } else {
          ssToast("⚠️ सेव त्रुटि — साझा करें विकल्प आज़माएँ");
        }
      }).catch(function() { ssToast("⚠️ सेव त्रुटि — कृपया पुनः प्रयास करें"); });
      return;
    }

    var isCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    if (isCap && typeof File !== "undefined" && navigator.share) {
      try {
        var fObj = new File([blob], safeFile, { type: finalMime });
        if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
          navigator.share({ files: [fObj], title: title || "काव्य चौपाल स्वर-सभा रिकॉर्डिंग" }).then(function() {
            ssToast("✅ रिकॉर्डिंग साझा / सेव हो गई ✨");
          }).catch(function() {});
          return;
        }
      } catch (e) {}
    }

    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = safeFile; a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      try { document.body.removeChild(a); } catch (e) {}
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 2000);
    ssToast("⬇️ स्वर-सभा ऑडियो डाउनलोड हो रहा है ✓");
  }

  // ==================== 2. PERSISTENT DOM + DIRECT RAW AUDIO + CLONE-BASED RECORDER ====================
  function ensureSwarSabhaDOM() {
    try {
      var legacyOv = document.getElementById("kc-swarsabha-overlay");
      if (legacyOv && legacyOv.parentNode) legacyOv.parentNode.removeChild(legacyOv);
    } catch (e) {}
    if (!document.getElementById("kc-ss24-overlay")) {
      var ov = document.createElement("div");
      ov.id = "kc-ss24-overlay";
      ov.innerHTML =
        '<div class="ss-header">' +
          '<div style="min-width:0; flex:1;">' +
            '<div class="ss-brand-title">' +
              '<span>🪔 स्वर-सभा</span>' +
              '<span id="ss24-hdr-live-pill" class="ss-live-pulse" style="display:none;"><span class="ss-live-dot"></span>सजीव</span>' +
              '<span id="ss24-sfu-pill" class="ss-hdr-pill" style="display:none; padding:2px 7px; font-size:10px; background:rgba(21,128,61,0.45); border-color:#86EFAC; color:#DCFCE7;">⚡ SFU</span>' +
              '<span id="ss24-hdr-rec-pill" class="ss-rec-pill" style="display:none;">⏺️ REC</span>' +
            '</div>' +
            '<div id="ss24-hdr-sub" style="font-size:11.5px; color:#FCE49C; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">सजीव काव्य ऑडियो मंच • रिकॉर्डिंग व रिप्ले सहित</div>' +
          '</div>' +
          '<div class="ss-hdr-btns" id="ss24-hdr-btns-wrap">' +
            '<button type="button" id="ss24-mini-btn" class="ss-hdr-pill" onclick="ssToggleMinimize()">लघु करें</button>' +
            '<button type="button" id="ss24-close-btn" class="ss-hdr-pill danger" onclick="ssCloseOrLeave()">✕ बाहर</button>' +
          '</div>' +
        '</div>' +
        '<div id="ss24-autoplay-bar" class="ss-autoplay-bar" onclick="ssUnlockAllRemoteAudio()">🔊 ध्वनि सुनने के लिए यहाँ स्पर्श करें (अधिक स्पष्ट स्वर हेतु)</div>' +
        '<div id="kc-ss24-audio-pool" style="position:absolute; width:1px; height:1px; opacity:0.01; pointer-events:none; overflow:hidden;"></div>' +
        '<div id="ss24-body" class="ss-body"></div>' +
        '<div id="ss24-drawer" class="ss-drawer"></div>' +
        '<div id="ss24-footer-dock" class="ss-footer-dock" style="display:none;"></div>' +
        '<div id="ss24-daad-stage"></div>';
      ov.addEventListener("touchstart", function() { ssState._touchActiveUntil = Date.now() + 320; }, { passive: true });
      ov.addEventListener("touchend", function() {
        ssState._touchActiveUntil = 0;
        if (ssState._deferredRoomRender) { ssState._deferredRoomRender = false; setTimeout(renderSwarSabhaRoom, 60); }
      }, { passive: true });
      ov.addEventListener("touchcancel", function() { ssState._touchActiveUntil = 0; }, { passive: true });
      document.body.appendChild(ov);
    }
  }

  // DIRECT RAW MIC ACQUISITION (IDENTICAL TO CHAUPAL SOCIAL CALLING — 100% LOUD & CLEAR ON ANDROID!)
  function acquireRawMicStream() {
    if (ssState.localRawStream && ssState.localRawStream.active && ssState.localRawStream.getAudioTracks().some(function(t) { return t.readyState === "live"; })) {
      return Promise.resolve(ssState.localRawStream);
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject(new Error("माइक्रोफ़ोन उपलब्ध नहीं है"));
    }
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") window.KCAndroidAudio.enterCallAudioMode(!ssState.useEarpiece); } catch (e) {}
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") { var _ssT = (ssState && ssState.activeRoom && ssState.activeRoom.title) ? ("स्वर-सभा • " + ssState.activeRoom.title) : "काव्य चौपाल स्वर-सभा"; window.KCAndroidAudio.startOngoingCall(_ssT, false); } } catch (e) {}
    return navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: true },
        channelCount: { ideal: 1 }
      },
      video: false
    }).catch(function() {
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    }).then(function(raw) {
      ssState.localRawStream = raw;
      // Immediately honor ssState.muted so mic stays OFF by default when coming on stage!
      try { raw.getAudioTracks().forEach(function(t) { t.enabled = !ssState.muted; }); } catch (eM) {}
      // [v111] If recording/star-mixer is active (e.g. mic recovered after GSM phone call), immediately re-wire fresh mic into recBus!
      if (ssState.isRecording || ssIsHostStarMixerActive()) {
        try { addClonedTrackToRecBus("__local__", raw); } catch (eReRec) {}
      }
      // CRITICAL ANDROID CHROMIUM HARDWARE AEC3 FIX:
      // Rebuild remote <audio> elements AFTER getUserMedia is live so Android binds every remote AudioTrack INSIDE the AEC reference loop!
      setTimeout(function() {
        ssRebuildRemoteAudioPoolInCurrentMode();
        ssSyncSpeakerDuckVolume();
      }, 140);
      // Passive read-only VAD on existing track WITHOUT cloning (preserves Android hardware AEC!)
      try {
        // v26.05 FIX: Keep Android hardware AEC pure by skipping WebAudio VAD on native Android WebView
        var AC = (!window.KCAndroidAudio) ? (window.AudioContext || window.webkitAudioContext) : null;
        if (AC && raw.getAudioTracks().length) {
          if (!ssState.vadAudioCtx) ssState.vadAudioCtx = new AC();
          if (ssState.vadAudioCtx.state === "suspended") ssState.vadAudioCtx.resume().catch(function() {});
          ssState.vadCloneTrack = null;
          var vSrc = ssState.vadAudioCtx.createMediaStreamSource(new MediaStream([raw.getAudioTracks()[0]]));
          var an = ssState.vadAudioCtx.createAnalyser();
          an.fftSize = 128;
          vSrc.connect(an);
          ssState.vadAnalyser = an;
        }
      } catch (e) {}
      if (ssState.isRecording || ssIsHostStarMixerActive()) addClonedTrackToRecBus("__local__", raw);
      if (ssState.sfuActive) ssSyncSfuTracks();
      return raw;
    });
  }

  function releaseMicStream() {
    removeClonedTrackFromRecBus("__local__");
    if (ssState.vadCloneTrack) { try { ssState.vadCloneTrack.stop(); } catch (e) {} ssState.vadCloneTrack = null; }
    ssState.vadAnalyser = null;
    if (ssState.localRawStream) {
      try { ssState.localRawStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      ssState.localRawStream = null;
    }
  }

  function ssPauseResumeRemoteAudioPool(doPause) {
    try {
      var poolP = document.getElementById("kc-ss24-audio-pool");
      if (!poolP) return;
      poolP.querySelectorAll("audio").forEach(function(a) {
        if (doPause) { try { a.muted = true; a.pause(); } catch (e) {} }
        else if (a.srcObject && !ssState.speakerAudioMuted) { try { a.muted = false; a.volume = ssComputeSafeRemoteVolume(); a.play().catch(function() {}); } catch (e2) {} }
      });
    } catch (eP) {}
  }

  // [v118 CLOCK-SKEW-IMMUNE PEER LIVENESS TRACKER]:
  // Tracks each peer's activity on THIS device's own monotonic clock so a 5-minute clock skew
  // between two phones can NEVER hide or ghost-delete a live speaker on Host's screen!
  function ssTouchPeerLocalObs(pid, remoteLastSeen) {
    if (!pid) return;
    if (!ssState._peerLocalObs) ssState._peerLocalObs = {};
    var prev = ssState._peerLocalObs[pid];
    var nowLoc = Date.now();
    var rTs = Number(remoteLastSeen || 0);
    if (!prev || rTs !== prev.lastVal) {
      ssState._peerLocalObs[pid] = { lastVal: rTs, seenAtLoc: nowLoc };
    }
  }
  function ssIsPeerTrulyStale(pid, remoteLastSeen, maxAgeMs) {
    if (!pid || pid === ssState.myPeerId) return false;
    var rTs = Number(remoteLastSeen || 0);
    if (!rTs) return false;
    ssTouchPeerLocalObs(pid, rTs);
    var obs = ssState._peerLocalObs && ssState._peerLocalObs[pid];
    var locIdleMs = obs ? (Date.now() - obs.seenAtLoc) : 0;
    // Require BOTH server-clock age AND local-device idle observation (>300s) before declaring a speaker dead!
    var minLocGrace = Math.max(300000, maxAgeMs || 240000);
    if (locIdleMs < minLocGrace) return false;
    return (ssServerNow() - rTs) > (maxAgeMs || 240000);
  }

  function ssIsHeadsetActiveNow() {
    try {
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.isHeadsetConnected === "function") {
        return !!window.KCAndroidAudio.isHeadsetConnected();
      }
    } catch (eH) {}
    return false;
  }

  function ssComputeSafeRemoteVolume() {
    if (ssState.speakerAudioMuted) return 0;
    // [v120 SMOOTH 12-SPEAKER HEADROOM LIMITER]: Full 1.0 for 1-2 speakers; smooth glide (fast attack / gentle release)
    // for 3-12 simultaneous open-mic speakers -> zero Android clipping AND zero 220ms volume step-pumping!
    var actRem = Number(ssState._activeRemoteSpeakingCount || 0);
    var rawTgt = (actRem >= 9) ? 0.62 : ((actRem >= 5) ? 0.72 : ((actRem >= 3) ? 0.85 : 1.0));
    var curSm = (typeof ssState._smoothedRemoteVol === "number") ? ssState._smoothedRemoteVol : 1.0;
    if (actRem < 3 && Math.abs(curSm - 1.0) < 0.015) { ssState._smoothedRemoteVol = 1.0; return 1.0; }
    var alpha = (rawTgt < curSm) ? 0.45 : 0.14;
    var nextSm = curSm + (rawTgt - curSm) * alpha;
    if (Math.abs(nextSm - rawTgt) < 0.015) nextSm = rawTgt;
    ssState._smoothedRemoteVol = Math.max(0.55, Math.min(1.0, nextSm));
    return ssState._smoothedRemoteVol;
  }

  window.ssToggleAudioOutputRoute = function() {
    ssState.useEarpiece = !ssState.useEarpiece;
    var wantSpk = !ssState.useEarpiece;
    try {
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") {
        window.KCAndroidAudio.enterCallAudioMode(wantSpk);
      }
    } catch (eRt) {}
    setTimeout(function() {
      ssRebuildRemoteAudioPoolInCurrentMode();
      ssSyncSpeakerDuckVolume();
    }, 180);
    renderSwarSabhaRoom();
    ssToast(ssState.useEarpiece ? "👂 कान (ईयरपीस) मोड चालू — 0% इको ✓" : "🔊 लाउडस्पीकर मोड चालू");
  };

  function ssRebuildRemoteAudioPoolInCurrentMode() {
    // CRITICAL ANDROID HARDWARE AEC FIX:
    // Re-creating <audio> elements AFTER enterCallAudioMode(true) forces Android Chromium
    // to bind fresh VOICE_COMMUNICATION AudioTracks inside the hardware AEC reference loop!
    try {
      var poolR = document.getElementById("kc-ss24-audio-pool");
      if (poolR) {
        poolR.querySelectorAll("audio").forEach(function(a) {
          try { a.pause(); a.srcObject = null; } catch (eA) {}
        });
        poolR.innerHTML = "";
      }
      Object.keys(ssState.remoteStreams || {}).forEach(function(rpid) {
        if (ssState.remoteStreams[rpid]) attachRemoteAudioElement(rpid, ssState.remoteStreams[rpid]);
      });
    } catch (eRb) {}
  }

  function ssPrepareAndroidAudioForSpeaker() {
    ssPauseResumeRemoteAudioPool(true);
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") window.KCAndroidAudio.enterCallAudioMode(!ssState.useEarpiece); } catch (e) {}
    return new Promise(function(res) {
      setTimeout(res, 180);
    });
  }

  function ssPrepareAndroidAudioForListener() {
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") window.KCAndroidAudio.exitCallAudioMode(); } catch (e) {}
    setTimeout(function() {
      ssRebuildRemoteAudioPoolInCurrentMode();
      ssSyncSpeakerDuckVolume();
    }, 150);
  }

  function ssSyncSpeakerDuckVolume() {
    var amSpk = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var bareSpkUnmuted = !!(amSpk && !ssState.muted && !ssIsHeadsetActiveNow() && !ssState.useEarpiece);
    var localSpeakingNow = !!(ssState._localSpeakingUntilMs && Date.now() < ssState._localSpeakingUntilMs);
    var hwLvl = bareSpkUnmuted ? (localSpeakingNow ? 2 : 1) : 0;
    try {
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
        window.KCAndroidAudio.setBareLoudspeakerGuard(hwLvl);
      }
    } catch (eHwG) {}
    var tgtVol = ssComputeSafeRemoteVolume();
    var pool = document.getElementById("kc-ss24-audio-pool");
    if (pool) {
      pool.querySelectorAll("audio").forEach(function(a) {
        a.muted = !!ssState.speakerAudioMuted;
        a.volume = tgtVol;
      });
    }
    ssApplyDynamicRoomMusicVolume();
  }

  // Authoritative X-Spaces Room-Level stageSpeakers Map (keeps ALL 12 stage speakers synced across 500+ listeners!)
  function ssPublishSelfToStageSpeakersMap(removeFlag) {
    if (!db || !ssState.activeRoomId || !ssState.myPeerId) return;
    var roomRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    var amSpk = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var keyPath = "stageSpeakers." + ssState.myPeerId;
    if (removeFlag || !amSpk) {
      if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[ssState.myPeerId]) {
        delete ssState.activeRoom.stageSpeakers[ssState.myPeerId];
      }
      try {
        fetch(ssGetWorkerBaseUrl() + "/sfu/room/speaker", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomId: ssState.activeRoomId, peerId: ssState.myPeerId, remove: true })
        }).catch(function() {});
      } catch (eWrRem) {}
      if (window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.delete) {
        var delPatch = {};
        delPatch[keyPath] = firebase.firestore.FieldValue.delete();
        roomRef.update(delPatch).catch(function() {});
      }
      return;
    }
    var me = ssGetMyIdentity();
    var pCur = (ssState.participants && ssState.participants[ssState.myPeerId]) || {};
    var rec = {
      peerId: ssState.myPeerId,
      name: pCur.name || me.name || "वाचक",
      email: pCur.email || me.email || "",
      photo: (pCur.photo && pCur.photo.length < 35000) ? pCur.photo : "",
      role: ssState.myRole,
      muted: !!ssState.muted,
      onPhoneCall: !!ssState.onPhoneCall,
      handRaised: !!ssState.handRaised,
      sfuCapable: true,
      sfuActive: !!ssState.sfuActive,
      sfuSessionId: ssState.sfuSessionId || "",
      sfuTrackName: ssState.sfuLocalPublished ? (ssState.sfuLocalTrackName || "") : "",
      mediaSessionId: ssState.myMediaSessionId || "",
      starMixReady: true,
      cohostApprovedByHostPeerId: (ssState.myRole === "cohost" && ssState.activeRoom && ssState.activeRoom.hostPeerId) ? ssState.activeRoom.hostPeerId : "",
      present: true,
      leftAt: 0,
      lastSeen: ssServerNow()
    };
    if (ssState.activeRoom) {
      if (!ssState.activeRoom.stageSpeakers || typeof ssState.activeRoom.stageSpeakers !== "object") ssState.activeRoom.stageSpeakers = {};
      ssState.activeRoom.stageSpeakers[ssState.myPeerId] = rec;
    }
    // Dual-path reliable sync: Worker /sfu/room/speaker (0ms Edge cache update + immune to Firestore WebChannel stalls!) + Firestore direct
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/speaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: ssState.activeRoomId, peerId: ssState.myPeerId, remove: false, speaker: rec })
      }).catch(function() {});
    } catch (eWrSp) {}
    var upd = {};
    upd[keyPath] = rec;
    roomRef.update(upd).catch(function() {
      var fallbackObj = { stageSpeakers: {} };
      fallbackObj.stageSpeakers[ssState.myPeerId] = rec;
      roomRef.set(fallbackObj, { merge: true }).catch(function() {});
    });
  }

  function setLocalMicMute(isMuted) {
    ssState.muted = !!isMuted;
    if (ssState.participants && ssState.myPeerId && ssState.participants[ssState.myPeerId]) {
      ssState.participants[ssState.myPeerId].muted = ssState.muted;
      ssState.participants[ssState.myPeerId].lastSeen = ssServerNow();
    }
    try {
      var selfTile = ssState.myPeerId ? document.getElementById("ss-tile-" + ssState.myPeerId) : null;
      if (selfTile) {
        var mb = selfTile.querySelector(".ss-mic-badge");
        if (mb && !ssState.onPhoneCall) mb.textContent = ssState.muted ? "🔇" : "🎙️";
        var th = selfTile.querySelector(".ss-self-tap-hint");
        if (th) {
          th.style.color = ssState.muted ? "#FCA5A5" : "#86EFAC";
          th.textContent = ssState.muted ? "🔇 टैप: खोलें" : "🎙️ टैप: म्यूट";
        }
      }
    } catch (eTileM) {}
    if (ssState.localRawStream) {
      ssState.localRawStream.getAudioTracks().forEach(function(t) { t.enabled = !ssState.muted; });
    }
    if (ssState.recAudioCtx && ssState.recAudioCtx.state === "suspended") {
      ssState.recAudioCtx.resume().catch(function() {});
    }
    if (ssState.recGains && ssState.recGains.__local__) {
      try { ssState.recGains.__local__.gain.value = ssState.muted ? 0 : 1.75; } catch (eG) {}
    }
    if ((ssState.isRecording || ssIsHostStarMixerActive()) && !ssState.muted && ssState.localRawStream && !ssState.recSources.__local__) {
      addClonedTrackToRecBus("__local__", ssState.localRawStream);
    }
    ssSyncSpeakerDuckVolume();
    if (ssState.activeRoomId && ssState.myPeerId && db) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("participants").doc(ssState.myPeerId)
        .set({ muted: ssState.muted, forceMuted: false, present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
      ssPublishSelfToStageSpeakersMap(false);
    }
    renderSwarSabhaFooter();
  }

  // DIRECT ZERO-SILENCE MIXING RECORDING BUS (NO silent track.clone() on Android WebView + Clock Anchor + BG Music Tap!)
  function ensureRecAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ssState.recAudioCtx || ssState.recAudioCtx.state === "closed") {
      try { ssState.recAudioCtx = new AC({ latencyHint: "playback" }); }
      catch (eAcOpt) { ssState.recAudioCtx = new AC(); }
      ssState.recMixDest = ssState.recAudioCtx.createMediaStreamDestination();
      ssState.recAnalyser = ssState.recAudioCtx.createAnalyser();
      try {
        var comp = ssState.recAudioCtx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 24;
        comp.ratio.value = 2.5;
        comp.attack.value = 0.008;
        comp.release.value = 0.25;
        comp.connect(ssState.recMixDest);
        comp.connect(ssState.recAnalyser);
        ssState.recMasterComp = comp;
      } catch (eCmp) { ssState.recMasterComp = null; }
      ssState.recAnalyser.fftSize = 256;
      try {
        var osc = ssState.recAudioCtx.createOscillator();
        var ag = ssState.recAudioCtx.createGain();
        osc.frequency.value = 30;
        ag.gain.value = 0.00005;
        osc.connect(ag);
        ag.connect(ssState.recMixDest);
        osc.start();
        ssState.recAnchorOsc = osc;
        ssState.recAnchorGain = ag;
      } catch (eAnc) {}
    }
    if (ssState.recAudioCtx.state === "suspended") ssState.recAudioCtx.resume().catch(function() {});
    return ssState.recAudioCtx;
  }

  function ssIsHostStarMixerActive() {
    if (ssState.myRole !== "host") return false;
    var parts = ssState.participants || {};
    return Object.keys(parts).some(function(pid) {
      var p = parts[pid];
      if (!p || pid === ssState.myPeerId || p.role !== "listener" || !p.starMixReady) return false;
      // Only use P2P Star-Mixer if this listener is NOT connected via Cloudflare Global SFU!
      if (ssState.sfuActive && p.sfuActive) return false;
      return true;
    });
  }

  function ssEnsureHostStarMixPopulated() {
    if (!ssIsHostStarMixerActive() && !ssState.isRecording) return null;
    var ctx = ensureRecAudioCtx();
    if (!ctx || !ssState.recMixDest) return null;
    if (ssState.localRawStream && !ssState.recSources.__local__) addClonedTrackToRecBus("__local__", ssState.localRawStream);
    Object.keys(ssState.remoteStreams || {}).forEach(function(pid) {
      var rp = ssState.participants && ssState.participants[pid];
      if (rp && (rp.role === "host" || rp.role === "cohost" || rp.role === "speaker") && ssState.remoteStreams[pid] && !ssState.recSources[pid]) {
        addClonedTrackToRecBus(pid, ssState.remoteStreams[pid]);
      }
    });
    return ssState.recMixDest.stream;
  }

  function addClonedTrackToRecBus(key, stream) {
    if ((!ssState.isRecording && !ssIsHostStarMixerActive()) || !stream) return;
    var aTr = stream.getAudioTracks ? stream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; }) : null;
    if (!aTr) return;
    try {
      var ctx = ensureRecAudioCtx();
      if (!ctx || !ssState.recMixDest) return;
      if (ctx.state === "suspended") ctx.resume().catch(function() {});
      if (ssState.recGains && ssState.recGains[key]) {
        try { ssState.recGains[key].disconnect(); } catch (eDg) {}
        delete ssState.recGains[key];
      }
      var src = (key !== "__local__" && key !== "__bgmusic__" && ssState.remoteVadAnalysers && ssState.remoteVadAnalysers[key] && ssState.remoteVadAnalysers[key].tid === aTr.id && ssState.remoteVadAnalysers[key].src)
        ? ssState.remoteVadAnalysers[key].src
        : null;
      if (!src) {
        if (ssState.recSources[key]) { try { ssState.recSources[key].disconnect(); } catch (eDs) {} }
        src = ctx.createMediaStreamSource(new MediaStream([aTr]));
      }
      if (ssState.recExtraNodes && Array.isArray(ssState.recExtraNodes[key])) {
        ssState.recExtraNodes[key].forEach(function(nd) { try { nd.disconnect(); } catch (eNd) {} });
        delete ssState.recExtraNodes[key];
      }
      ssState.recExtraNodes = ssState.recExtraNodes || {};
      var extraNodes = [];
      var gNode = ctx.createGain();
      // [v112 STUDIO-GRADE VOICE-FIRST MIXING]:
      // Local voice: 85Hz highpass + +2.5dB @ 2.6kHz Hindi clarity presence + 1.75x gain -> recMasterComp
      // Music: -6.5dB @ 1.8kHz Vocal-Pocket EQ + 4.8kHz warm lowpass + real-time RMS auto-leveler (starts at 0.08, NEVER 0.65!) -> bypasses comp!
      gNode.gain.value = (key === "__local__") ? (ssState.muted ? 0 : 1.75) : ((key === "__bgmusic__") ? 0.08 : 1.50);
      if (key === "__bgmusic__") {
        try {
          var bgAn = ctx.createAnalyser();
          bgAn.fftSize = 256;
          src.connect(bgAn);
          ssState.recBgMusicAnalyser = bgAn;
          extraNodes.push(bgAn);
        } catch (eBgA) {}
        try {
          var bgPocket = ctx.createBiquadFilter();
          bgPocket.type = "peaking"; bgPocket.frequency.value = 1800; bgPocket.Q.value = 0.65; bgPocket.gain.value = -6.5;
          var bgWarm = ctx.createBiquadFilter();
          bgWarm.type = "lowpass"; bgWarm.frequency.value = 4800; bgWarm.Q.value = 0.7;
          src.connect(bgPocket); bgPocket.connect(bgWarm); bgWarm.connect(gNode);
          extraNodes.push(bgPocket, bgWarm);
        } catch (eBgEq) {
          src.connect(gNode);
        }
        gNode.connect(ssState.recMixDest);
      } else if (key === "__local__") {
        try {
          var lvAn = ctx.createAnalyser();
          lvAn.fftSize = 256;
          src.connect(lvAn);
          ssState.recLocalVoiceAnalyser = lvAn;
          extraNodes.push(lvAn);
        } catch (eLvA) {}
        try {
          var vHp = ctx.createBiquadFilter();
          vHp.type = "highpass"; vHp.frequency.value = 85; vHp.Q.value = 0.7;
          var vPres = ctx.createBiquadFilter();
          vPres.type = "peaking"; vPres.frequency.value = 2600; vPres.Q.value = 0.9; vPres.gain.value = 2.5;
          src.connect(vHp); vHp.connect(vPres); vPres.connect(gNode);
          extraNodes.push(vHp, vPres);
        } catch (eVEq) {
          src.connect(gNode);
        }
        if (ssState.recMasterComp) {
          gNode.connect(ssState.recMasterComp);
        } else {
          gNode.connect(ssState.recMixDest);
          if (ssState.recAnalyser) { try { gNode.connect(ssState.recAnalyser); } catch (eAn) {} }
        }
      } else {
        src.connect(gNode);
        if (ssState.recMasterComp) {
          gNode.connect(ssState.recMasterComp);
        } else {
          gNode.connect(ssState.recMixDest);
          if (ssState.recAnalyser) { try { gNode.connect(ssState.recAnalyser); } catch (eAn2) {} }
        }
      }
      if (extraNodes.length) ssState.recExtraNodes[key] = extraNodes;
      ssState.recSources[key] = src;
      ssState.recGains[key] = gNode;
      // Also wire local analyser into vadAnalyser so local speaking ring works even on Android!
      if (key === "__local__" && !ssState.vadAnalyser && ssState.recAnalyser) {
        ssState.vadAnalyser = ssState.recAnalyser;
      }
    } catch (e) {}
  }

  window.kcTapBgMusicIntoSwarSabhaRec = function(audioEl) {
    if (!ssState.isRecording || !audioEl) return;
    try {
      // NEVER use createMediaElementSource() on disposable recAudioCtx (closing recAudioCtx would permanently silence <audio>!).
      // Always use non-destructive captureStream() — if audio is still buffering, retry automatically once 'playing' fires!
      var capFn = (typeof audioEl.captureStream === "function")
        ? function() { return audioEl.captureStream(); }
        : ((typeof audioEl.mozCaptureStream === "function") ? function() { return audioEl.mozCaptureStream(); } : null);
      if (!capFn) return;
      var tryBind = function() {
        if (!ssState.isRecording || !audioEl) return false;
        try {
          var bgSt = audioEl._kcCapturedStream || capFn();
          if (bgSt && bgSt.getAudioTracks && bgSt.getAudioTracks().some(function(t) { return t && t.readyState === "live"; })) {
            audioEl._kcCapturedStream = bgSt;
            addClonedTrackToRecBus("__bgmusic__", bgSt);
            return true;
          }
        } catch (eCap) {}
        return false;
      };
      if (!tryBind() && !audioEl._kcPendingRecTapBound) {
        audioEl._kcPendingRecTapBound = true;
        var onPlayRetry = function() {
          audioEl._kcPendingRecTapBound = false;
          audioEl.removeEventListener("playing", onPlayRetry);
          tryBind();
        };
        audioEl.addEventListener("playing", onPlayRetry);
      }
    } catch (eTap) {}
  };

  function removeClonedTrackFromRecBus(key) {
    if (ssState.recExtraNodes && Array.isArray(ssState.recExtraNodes[key])) { ssState.recExtraNodes[key].forEach(function(nd) { try { nd.disconnect(); } catch (eN) {} }); delete ssState.recExtraNodes[key]; }
    if (ssState.recSources[key]) { try { ssState.recSources[key].disconnect(); } catch (e) {} delete ssState.recSources[key]; }
    if (ssState.recGains && ssState.recGains[key]) { try { ssState.recGains[key].disconnect(); } catch (e) {} delete ssState.recGains[key]; }
    if (ssState.recClonedTracks[key]) { try { ssState.recClonedTracks[key].stop(); } catch (e) {} delete ssState.recClonedTracks[key]; }
  }

  function pickBestAudioRecMime() {
    if (typeof MediaRecorder === "undefined") return "";
    var cands = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4;codecs=mp4a.40.2", "audio/mp4"];
    for (var i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (e) {}
    }
    return "";
  }

  function startSabhaAudioRecording() {
    if (ssState.isRecording || typeof MediaRecorder === "undefined") return;
    var ctx = ensureRecAudioCtx();
    if (!ctx || !ssState.recMixDest) return;
    ssState.isRecording = true;
    ssState.recHasSignal = false;
    ssState.recUsedDirectFallback = false;
    ssState._recSilentTicks = 0;

    if (ssState.localRawStream) addClonedTrackToRecBus("__local__", ssState.localRawStream);
    Object.keys(ssState.remoteStreams || {}).forEach(function(pid) {
      if (ssState.remoteStreams[pid]) addClonedTrackToRecBus(pid, ssState.remoteStreams[pid]);
    });
    if (typeof window.kcGetRealMusicAudioElement === "function") {
      var bgEl = window.kcGetRealMusicAudioElement();
      if (bgEl && !bgEl.paused) window.kcTapBgMusicIntoSwarSabhaRec(bgEl);
    }

    var mime = pickBestAudioRecMime();
    ssState.recChunks = [];
    try {
      var recBps = (mime && mime.indexOf("mp4") !== -1) ? 128000 : 96000;
      var opts = { audioBitsPerSecond: recBps };
      if (mime) opts.mimeType = mime;
      ssState.mediaRecorder = new MediaRecorder(ssState.recMixDest.stream, opts);
    } catch (e1) {
      try { ssState.mediaRecorder = new MediaRecorder(ssState.recMixDest.stream); }
      catch (e2) { ssState.mediaRecorder = null; ssState.isRecording = false; return; }
    }
    ssState.mediaRecorder.ondataavailable = function(ev) {
      if (ev && ev.data && ev.data.size > 0) ssState.recChunks.push(ev.data);
    };
    ssState.mediaRecorder.start(1000);
    ssState.recStartMs = Date.now();
    ssState.recElapsedSec = 0;
    var _recSigBuf = new Uint8Array(128);
    if (ssState.recTimerInt) clearInterval(ssState.recTimerInt);
    ssState.recTimerInt = setInterval(function() {
      if (!ssState.isRecording) return;
      if (ssState.recAudioCtx && ssState.recAudioCtx.state === "suspended") ssState.recAudioCtx.resume().catch(function() {});
      ssState.recElapsedSec = Math.floor((Date.now() - ssState.recStartMs) / 1000);
      var liveSig = false;
      if (ssState.recAnalyser) {
        try {
          ssState.recAnalyser.getByteTimeDomainData(_recSigBuf);
          var peak = 0;
          for (var si = 0; si < _recSigBuf.length; si++) { var d = Math.abs(_recSigBuf[si] - 128); if (d > peak) peak = d; }
          if (peak > 2) { liveSig = true; ssState.recHasSignal = true; }
        } catch (ePk) {}
      }
      if (!liveSig && !ssState.muted && ssState.localRawStream && ssState.mediaRecorder && !ssState.recUsedDirectFallback) {
        ssState._recSilentTicks = (ssState._recSilentTicks || 0) + 1;
        var remCntRec = Object.keys(ssState.remoteStreams || {}).length;
        var otherStgCnt = Object.keys(ssState.participants || {}).filter(function(pidR) { var pR = ssState.participants[pidR]; return pidR !== ssState.myPeerId && pR && (pR.role === "host" || pR.role === "cohost" || pR.role === "speaker"); }).length;
        var hasBgRecBus = !!(ssState.recSources && ssState.recSources.__bgmusic__);
        if (ssState._recSilentTicks === 7 && remCntRec === 0 && otherStgCnt === 0 && !ssState.recHasSignal && !hasBgRecBus) {
          try {
            var directMime = pickBestAudioRecMime();
            var dOpts = { audioBitsPerSecond: 96000 };
            if (directMime) dOpts.mimeType = directMime;
            var oldMr = ssState.mediaRecorder;
            oldMr.ondataavailable = null;
            oldMr.onstop = null;
            try { if (oldMr.state === "recording") oldMr.stop(); } catch (eSm) {}
            // Clear pre-speech silent WebAudio chunks so direct MediaRecorder writes a 100% valid standalone header!
            ssState.recChunks = [];
            var newMr = new MediaRecorder(ssState.localRawStream, dOpts);
            newMr.ondataavailable = function(ev2) { if (ev2 && ev2.data && ev2.data.size > 0) ssState.recChunks.push(ev2.data); };
            newMr.start(1000);
            ssState.mediaRecorder = newMr;
            ssState.recUsedDirectFallback = true;
            ssState.recHasSignal = true;
          } catch (eFbRec) {}
        }
      } else if (liveSig) {
        ssState._recSilentTicks = 0;
      }
      var rp = document.getElementById("ss24-hdr-rec-pill");
      if (rp) {
        rp.style.display = "inline-flex";
        var remLive = Object.keys(ssState.remoteStreams || {}).length > 0;
        if (ssState.muted && !remLive) {
          rp.textContent = "🔇 REC " + ssFmtSec(ssState.recElapsedSec) + " (माइक बंद)";
        } else {
          rp.textContent = ((liveSig || ssState.recUsedDirectFallback) ? "🟢 REC " : "⏺️ REC ") + ssFmtSec(ssState.recElapsedSec);
        }
      }
    }, 1000);
    // [v112] Pro Real-Time 60ms RMS-Normalized Sidechain Voice-Over-Music Ducking + Anti-AEC Loudspeaker Shield
    if (ssState.recSidechainInt) clearInterval(ssState.recSidechainInt);
    var _scVoiceBuf = new Uint8Array(256);
    var _scBgBuf = new Uint8Array(256);
    ssState._voiceSidechainHoldUntil = 0;
    ssState._bgRawRmsAvg = 0.20;
    ssState.recSidechainInt = setInterval(function() {
      if (!ssState.isRecording) return;
      try {
        var nowSc = Date.now();
        var localSpk = false;
        if (!ssState.muted && ssState.recLocalVoiceAnalyser) {
          ssState.recLocalVoiceAnalyser.getByteTimeDomainData(_scVoiceBuf);
          var sumSq = 0;
          for (var vi = 0; vi < _scVoiceBuf.length; vi++) {
            var nv = (_scVoiceBuf[vi] - 128) / 128;
            sumSq += nv * nv;
          }
          var vRms = Math.sqrt(sumSq / _scVoiceBuf.length);
          if (vRms > 0.012) {
            localSpk = true;
            ssState._localSpeakingUntilMs = nowSc + 650;
            ssState._voiceSidechainHoldUntil = nowSc + 720;
          }
        }
        if (ssState.recBgMusicAnalyser) {
          ssState.recBgMusicAnalyser.getByteTimeDomainData(_scBgBuf);
          var bSq = 0;
          for (var bi = 0; bi < _scBgBuf.length; bi++) {
            var bv = (_scBgBuf[bi] - 128) / 128;
            bSq += bv * bv;
          }
          var bRms = Math.sqrt(bSq / _scBgBuf.length);
          if (bRms > 0.008) {
            ssState._bgRawRmsAvg = (ssState._bgRawRmsAvg || 0.20) * 0.88 + bRms * 0.12;
          }
        }
        var voiceActive = localSpk || !!ssState.anySpeakingNow || (nowSc < (ssState._voiceSidechainHoldUntil || 0));
        var bgNode = ssState.recGains && ssState.recGains.__bgmusic__;
        if (bgNode && ssState.recAudioCtx) {
          var rmSc = ssState.activeRoom && ssState.activeRoom.roomMusic;
          var volScale = (rmSc && typeof rmSc.volume === "number") ? Math.max(0.45, Math.min(1.4, Number(rmSc.volume) / 0.22)) : 1.0;
          // Auto-normalized target music RMS: works identically whether captureStream() is pre-volume OR post-volume!
          // Speaking: ~0.011 RMS (-39dBFS velvet carpet, 20dB below voice); Pause: ~0.036 RMS (-29dBFS warm musical lift)
          var targetRms = (voiceActive ? 0.011 : 0.036) * volScale;
          var tgtG = Math.max(0.018, Math.min(0.85, targetRms / Math.max(0.025, ssState._bgRawRmsAvg || 0.20)));
          if (bgNode.gain && typeof bgNode.gain.setTargetAtTime === "function") {
            bgNode.gain.setTargetAtTime(tgtG, ssState.recAudioCtx.currentTime, voiceActive ? 0.038 : 0.42);
          } else {
            bgNode.gain.value = tgtG;
          }
        }
        // [v112 ANTI-AEC VOICE PRESERVATION]: When unmuted on bare loudspeaker (no headphones), keep speaker music
        // whisper-quiet (0.012 speaking / 0.040 pause) so Android Hardware AEC3/NS/AGC NEVER shreds the poet's voice!
        var bgElSc = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
        if (bgElSc && !bgElSc.paused && !ssState.localMusicMuted && !ssState.speakerAudioMuted) {
          var rmEl = ssState.activeRoom && ssState.activeRoom.roomMusic;
          var baseElV = (rmEl && typeof rmEl.volume === "number") ? Math.max(0.04, Math.min(0.60, Number(rmEl.volume))) : 0.22;
          var amSpkSc = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
          var bareUnmutedSpk = !!(amSpkSc && !ssState.muted && !ssIsHeadsetActiveNow() && !ssState.useEarpiece);
          var wantElV = bareUnmutedSpk
            ? (voiceActive ? 0.012 : Math.min(0.040, baseElV * 0.22))
            : (voiceActive ? Math.max(0.025, baseElV * 0.30) : baseElV);
          bgElSc.volume = bgElSc.volume * 0.60 + wantElV * 0.40;
        }
      } catch (eSc) {}
    }, 60);
    var rp0 = document.getElementById("ss24-hdr-rec-pill");
    if (rp0) { rp0.style.display = "inline-flex"; rp0.textContent = "⏺️ REC 00:00"; }
  }


  // [v95] Complete Spec-Compliant Pure-JS WebM/Matroska Finalizer:
  // Patches exact Info.Duration (0x4489), exact Cluster sizes, SeekHead, Matroska Cues & exact Segment size!
  function kcFinalizeWebmBlob(blob, fallbackDurMs) {
    if (!blob || typeof blob.arrayBuffer !== "function") return Promise.resolve(blob);
    return blob.arrayBuffer().then(function(ab) {
      try {
        var u8 = new Uint8Array(ab);
        var n = u8.length;
        if (n < 64 || u8[0] !== 0x1a || u8[1] !== 0x45 || u8[2] !== 0xdf || u8[3] !== 0xa3) return blob;
        var readVint = function(buf, pos) {
          if (pos >= buf.length) return null;
          var b0 = buf[pos], mask = 0x80, len = 1;
          while (len <= 8 && (b0 & mask) === 0) { mask >>= 1; len++; }
          if (len > 8 || pos + len > buf.length) return null;
          var val = b0 & (mask - 1);
          for (var k = 1; k < len; k++) val = val * 256 + buf[pos + k];
          var maxU = Math.pow(2, 7 * len) - 1;
          return { val: val, len: len, unk: (val === maxU) };
        };
        var encVint = function(val, forceLen) {
          var len = forceLen || 1;
          if (!forceLen) { while (len < 8 && val >= (Math.pow(2, 7 * len) - 1)) len++; }
          var out = new Uint8Array(len);
          var tmp = val;
          for (var k = len - 1; k >= 0; k--) { out[k] = tmp & 0xff; tmp = Math.floor(tmp / 256); }
          out[0] |= (0x80 >> (len - 1));
          return out;
        };
        var encUint = function(val) {
          if (val <= 0) return new Uint8Array([0]);
          var arr = [], tmp = val;
          while (tmp > 0) { arr.unshift(tmp & 0xff); tmp = Math.floor(tmp / 256); }
          return new Uint8Array(arr);
        };
        var concatU8 = function(list) {
          var tot = 0;
          for (var ci = 0; ci < list.length; ci++) tot += list[ci].length;
          var res = new Uint8Array(tot), off = 0;
          for (var cj = 0; cj < list.length; cj++) { res.set(list[cj], off); off += list[cj].length; }
          return res;
        };
        var find4 = function(buf, a, b, c, d, from, to) {
          var end = Math.min(buf.length - 4, to != null ? to : (buf.length - 4));
          for (var i = from; i <= end; i++) {
            if (buf[i] === a && buf[i + 1] === b && buf[i + 2] === c && buf[i + 3] === d) return i;
          }
          return -1;
        };
        var segPos = find4(u8, 0x18, 0x53, 0x80, 0x67, 4, 256);
        if (segPos === -1) return blob;
        var segV = readVint(u8, segPos + 4);
        if (!segV) return blob;
        var segBodyStart = segPos + 4 + segV.len;
        var infoPos = find4(u8, 0x15, 0x49, 0xa9, 0x66, segBodyStart, segBodyStart + 4096);
        if (infoPos === -1) return blob;
        var infoV = readVint(u8, infoPos + 4);
        if (!infoV || infoV.unk || infoV.val <= 0 || infoV.val > 2048) return blob;
        var infoBodyStart = infoPos + 4 + infoV.len;
        var infoBodyEnd = infoBodyStart + infoV.val;
        var timecodeScale = 1000000, hasDur = false, p = infoBodyStart;
        while (p + 2 < infoBodyEnd) {
          var b = u8[p];
          var idLen = (b & 0x80) ? 1 : ((b & 0x40) ? 2 : ((b & 0x20) ? 3 : ((b & 0x10) ? 4 : 0)));
          if (!idLen || p + idLen >= infoBodyEnd) break;
          var sv = readVint(u8, p + idLen);
          if (!sv) break;
          var ds = p + idLen + sv.len, de = ds + sv.val;
          if (de > infoBodyEnd) break;
          if (idLen === 3 && u8[p] === 0x2a && u8[p + 1] === 0xd7 && u8[p + 2] === 0xb1 && sv.val <= 4) {
            var ts = 0; for (var ti = 0; ti < sv.val; ti++) ts = ts * 256 + u8[ds + ti];
            if (ts > 0) timecodeScale = ts;
          }
          if (idLen === 2 && u8[p] === 0x44 && u8[p + 1] === 0x89 && (sv.val === 4 || sv.val === 8)) hasDur = true;
          p = de;
        }
        var firstCluster = find4(u8, 0x1f, 0x43, 0xb6, 0x75, infoBodyEnd, n - 4);
        if (firstCluster === -1) return blob;
        var existingCues = -1, _ecScan = firstCluster;
        while (_ecScan < n - 8) {
          var _ecHit = find4(u8, 0x1c, 0x53, 0xbb, 0x6b, _ecScan, n - 8);
          if (_ecHit === -1) break;
          var _ecV = readVint(u8, _ecHit + 4);
          if (_ecV && !_ecV.unk && _ecV.val > 4 && (_ecHit + 4 + _ecV.len + _ecV.val) <= n && u8[_ecHit + 4 + _ecV.len] === 0xbb) {
            existingCues = _ecHit;
            break;
          }
          _ecScan = _ecHit + 4;
        }
        if (hasDur && existingCues !== -1 && !segV.unk) return blob;
        var mediaEnd = (existingCues !== -1) ? existingCues : n;
        var clusters = [], cpos = firstCluster;
        while (cpos < mediaEnd - 4) {
          var idx = find4(u8, 0x1f, 0x43, 0xb6, 0x75, cpos, mediaEnd - 4);
          if (idx === -1) break;
          var cv = readVint(u8, idx + 4);
          if (!cv) { cpos = idx + 4; continue; }
          var cBody = idx + 4 + cv.len;
          if (cBody + 3 <= mediaEnd && u8[cBody] === 0xe7) {
            var tv = readVint(u8, cBody + 1);
            if (tv && tv.val >= 1 && tv.val <= 8 && cBody + 1 + tv.len + tv.val <= mediaEnd) {
              var tc = 0; for (var k = 0; k < tv.val; k++) tc = tc * 256 + u8[cBody + 1 + tv.len + k];
              clusters.push({ pos: idx, vlen: cv.len, unk: cv.unk, body: cBody, tc: tc, end: mediaEnd });
              cpos = cBody + 1 + tv.len + tv.val;
              continue;
            }
          }
          cpos = idx + 4;
        }
        if (!clusters.length) return blob;
        for (var ci2 = 0; ci2 < clusters.length - 1; ci2++) clusters[ci2].end = clusters[ci2 + 1].pos;
        var lastC = clusters[clusters.length - 1], lastMaxRel = 0, bp = lastC.body;
        var tvL = readVint(u8, bp + 1);
        if (tvL) {
          bp = bp + 1 + tvL.len + tvL.val;
          while (bp + 6 < lastC.end && (u8[bp] === 0xa3 || u8[bp] === 0xa0)) {
            var isGrp = (u8[bp] === 0xa0);
            var bv = readVint(u8, bp + 1);
            if (!bv) break;
            var bStart = bp + 1 + bv.len;
            if (bStart + bv.val > lastC.end) break;
            if (!isGrp && bv.val >= 4) {
              var relTc = (u8[bStart + 1] << 8) | u8[bStart + 2];
              if (relTc >= 0x8000) relTc -= 0x10000;
              if (relTc > lastMaxRel) lastMaxRel = relTc;
            } else if (isGrp && bv.val >= 6 && u8[bStart] === 0xa1) {
              var gv = readVint(u8, bStart + 1);
              if (gv && gv.val >= 4 && (bStart + 1 + gv.len + 3) <= lastC.end) {
                var gRel = (u8[bStart + 1 + gv.len + 1] << 8) | u8[bStart + 1 + gv.len + 2];
                if (gRel >= 0x8000) gRel -= 0x10000;
                if (gRel > lastMaxRel) lastMaxRel = gRel;
              }
            }
            bp = bStart + bv.val;
          }
        }
        var realTicks = lastC.tc + lastMaxRel + 60;
        var fbTicks = (fallbackDurMs && fallbackDurMs > 0) ? ((fallbackDurMs * 1000000) / timecodeScale) : 0;
        if (fbTicks > 0 && (realTicks < 200 || (fbTicks > 3000 && realTicks < fbTicks * 0.25))) realTicks = fbTicks;
        var work = new Uint8Array(u8);
        for (var cl = 0; cl < clusters.length; cl++) {
          var cObj = clusters[cl];
          if (cObj.unk && cObj.vlen === 8) work.set(encVint(cObj.end - cObj.body, 8), cObj.pos + 4);
        }
        var infoBodyBytes = work.subarray(infoBodyStart, infoBodyEnd), newInfoBody = infoBodyBytes;
        if (!hasDur) {
          var durEl = new Uint8Array(11);
          durEl[0] = 0x44; durEl[1] = 0x89; durEl[2] = 0x88;
          new DataView(durEl.buffer).setFloat64(3, realTicks, false);
          newInfoBody = concatU8([infoBodyBytes, durEl]);
        }
        var newInfoEl = concatU8([new Uint8Array([0x15, 0x49, 0xa9, 0x66]), encVint(newInfoBody.length), newInfoBody]);
        var midPayload = work.subarray(infoBodyEnd, mediaEnd);
        var tracksRelInMid = find4(midPayload, 0x16, 0x54, 0xae, 0x6b, 0, Math.min(midPayload.length - 4, 2048));
        var buildSeekEntry = function(idBytes, posVal) {
          var idEl = concatU8([new Uint8Array([0x53, 0xab, 0x84]), idBytes]);
          var pB = encUint(posVal);
          var posEl = concatU8([new Uint8Array([0x53, 0xac]), encVint(pB.length), pB]);
          var bodyS = concatU8([idEl, posEl]);
          return concatU8([new Uint8Array([0x4d, 0xbb]), encVint(bodyS.length), bodyS]);
        };
        var buildSeekHead = function(shLenGuess) {
          var infoRel = shLenGuess;
          var tracksRel = (tracksRelInMid >= 0) ? (shLenGuess + newInfoEl.length + tracksRelInMid) : 0;
          var cuesRel = shLenGuess + newInfoEl.length + midPayload.length;
          var entries = [buildSeekEntry(new Uint8Array([0x15, 0x49, 0xa9, 0x66]), infoRel)];
          if (tracksRelInMid >= 0) entries.push(buildSeekEntry(new Uint8Array([0x16, 0x54, 0xae, 0x6b]), tracksRel));
          entries.push(buildSeekEntry(new Uint8Array([0x1c, 0x53, 0xbb, 0x6b]), cuesRel));
          var shBody = concatU8(entries);
          return concatU8([new Uint8Array([0x11, 0x4d, 0x9b, 0x74]), encVint(shBody.length), shBody]);
        };
        var shLen = 0, seekHeadEl = new Uint8Array(0);
        for (var it = 0; it < 4; it++) { seekHeadEl = buildSeekHead(shLen); if (seekHeadEl.length === shLen) break; shLen = seekHeadEl.length; }
        var shiftBeforeMid = seekHeadEl.length + newInfoEl.length - (infoBodyEnd - segBodyStart);
        // Detect primary Video TrackNumber (TrackType=1) if present in Tracks so 2-track video+audio WebMs seek cleanly too!
        var cueTrackNo = 1;
        if (tracksRelInMid >= 0) {
          var trSearchEnd = Math.min(midPayload.length - 6, tracksRelInMid + 512);
          var lastTrNo = 1;
          for (var tkP = tracksRelInMid; tkP < trSearchEnd; tkP++) {
            if (midPayload[tkP] === 0xd7 && midPayload[tkP + 1] === 0x81) lastTrNo = midPayload[tkP + 2] || 1;
            if (midPayload[tkP] === 0x83 && midPayload[tkP + 1] === 0x81 && midPayload[tkP + 2] === 0x01) { cueTrackNo = lastTrNo; break; }
          }
        }
        var cueParts = [];
        for (var cq = 0; cq < clusters.length; cq++) {
          var cRel = (clusters[cq].pos - segBodyStart) + shiftBeforeMid;
          var ctB = encUint(clusters[cq].tc), cTimeEl = concatU8([new Uint8Array([0xb3]), encVint(ctB.length), ctB]);
          var cpB = encUint(cRel), cPosEl = concatU8([new Uint8Array([0xf1]), encVint(cpB.length), cpB]);
          var ctpBody = concatU8([new Uint8Array([0xf7, 0x81, cueTrackNo]), cPosEl]);
          var ctpEl = concatU8([new Uint8Array([0xb7]), encVint(ctpBody.length), ctpBody]);
          var cpBody = concatU8([cTimeEl, ctpEl]);
          cueParts.push(concatU8([new Uint8Array([0xbb]), encVint(cpBody.length), cpBody]));
        }
        var cuesBody = concatU8(cueParts);
        var cuesEl = concatU8([new Uint8Array([0x1c, 0x53, 0xbb, 0x6b]), encVint(cuesBody.length), cuesBody]);
        var segBodyTotal = seekHeadEl.length + newInfoEl.length + midPayload.length + cuesEl.length;
        var segHdr = concatU8([new Uint8Array([0x18, 0x53, 0x80, 0x67]), encVint(segBodyTotal, segV.len === 8 ? 8 : undefined)]);
        var finalU8 = concatU8([work.subarray(0, segPos), segHdr, seekHeadEl, newInfoEl, midPayload, cuesEl]);
        return new Blob([finalU8], { type: blob.type || "audio/webm" });
      } catch (eWf) { return blob; }
    }).catch(function() { return blob; });
  }

  window.kcFinalizeWebmBlob = kcFinalizeWebmBlob;

  function stopSabhaAudioRecordingAsync() {
    return new Promise(function(resolve) {
      if (ssState.recTimerInt) { clearInterval(ssState.recTimerInt); ssState.recTimerInt = null; }
      if (ssState.recSidechainInt) { clearInterval(ssState.recSidechainInt); ssState.recSidechainInt = null; }
      ssState.recLocalVoiceAnalyser = null;
      ssState.recBgMusicAnalyser = null;
      var rp = document.getElementById("ss24-hdr-rec-pill");
      if (rp) rp.style.display = "none";
      if (!ssState.isRecording || !ssState.mediaRecorder) {
        ssState.isRecording = false;
        Object.keys(ssState.recSources || {}).forEach(removeClonedTrackFromRecBus);
        Object.keys(ssState.recClonedTracks || {}).forEach(removeClonedTrackFromRecBus);
        resolve(null);
        return;
      }
      var mr = ssState.mediaRecorder;
      var dur = Math.max(1, Math.round((Date.now() - ssState.recStartMs) / 1000));
      var mime = mr.mimeType || "audio/webm";
      ssState.isRecording = false;
      ssState.mediaRecorder = null;
      var done = false;
      var finish = function() {
        if (done) return;
        done = true;
        Object.keys(ssState.recSources || {}).forEach(removeClonedTrackFromRecBus);
        Object.keys(ssState.recClonedTracks || {}).forEach(removeClonedTrackFromRecBus);
        if (!ssIsHostStarMixerActive()) {
          if (ssState.recAnchorOsc) { try { ssState.recAnchorOsc.stop(); ssState.recAnchorOsc.disconnect(); } catch (eO) {} ssState.recAnchorOsc = null; }
          if (ssState.recAnchorGain) { try { ssState.recAnchorGain.disconnect(); } catch (eA) {} ssState.recAnchorGain = null; }
          if (ssState.recMasterComp) { try { ssState.recMasterComp.disconnect(); } catch (eC) {} ssState.recMasterComp = null; }
    if (ssState.recAudioCtx) { try { ssState.recAudioCtx.close(); } catch (eRc) {} ssState.recAudioCtx = null; ssState.recMixDest = null; ssState.recAnalyser = null; }
        }
        var rawBlob = ssState.recChunks.length ? new Blob(ssState.recChunks, { type: mime }) : null;
        ssState.recChunks = [];
        if (!rawBlob) { resolve(null); return; }
        kcFinalizeWebmBlob(rawBlob, Math.max(1000, dur * 1000)).then(function(fixedBlob) {
          resolve({ blob: fixedBlob || rawBlob, mime: mime, durSec: dur });
        }).catch(function() {
          resolve({ blob: rawBlob, mime: mime, durSec: dur });
        });
      };
      mr.onstop = finish;
      setTimeout(finish, 1800);
      try {
        if (mr.state === "recording" || mr.state === "paused") mr.stop();
        else finish();
      } catch (e) { finish(); }
    });
  }

  function playSoftTempleBell() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var isTempCtx = !ssState.vadAudioCtx || ssState.vadAudioCtx.state === "closed";
      var ctx = isTempCtx ? new AC() : ssState.vadAudioCtx;
      if (ctx.state === "suspended") ctx.resume().catch(function() {});
      var now = ctx.currentTime;
      [528, 1056].forEach(function(freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine"; osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.06 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 1.65);
      });
      if (isTempCtx) {
        setTimeout(function() {
          try { if (ctx && ctx.state !== "closed") ctx.close().catch(function() {}); } catch (e) {}
        }, 2100);
      }
    } catch (e) {}
  }

  window.ssStopBuiltinTanpura = function(silent) {
    if (ssState.tanpuraNodes) {
      try { ssState.tanpuraNodes.oscs.forEach(function(o) { try { o.stop(); o.disconnect(); } catch (e) {} }); } catch (e) {}
      try { ssState.tanpuraNodes.gain.disconnect(); } catch (e) {}
      try { if (ssState.tanpuraNodes.ctx && ssState.tanpuraNodes.ctx.state !== "closed") ssState.tanpuraNodes.ctx.close().catch(function() {}); } catch (e) {}
      ssState.tanpuraNodes = null;
    }
    ssState.tanpuraOn = false;
    if (!silent) {
      renderSwarSabhaFooter();
      if (ssState.openDrawer === "music") renderSwarSabhaDrawer(true);
    }
  };

  window.ssToggleBuiltinTanpura = function() {
    if (ssState.tanpuraOn) {
      window.ssStopBuiltinTanpura(false);
      ssToast("🔇 शास्त्रीय तानपूरा धुन बंद");
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { ssToast("इस डिवाइस में वेब-ऑडियो उपलब्ध नहीं है"); return; }
      var ctx = new AC();
      if (ctx.state === "suspended") ctx.resume().catch(function() {});
      var master = ctx.createGain();
      master.gain.value = Number(ssState.tanpuraVol || 0.16);
      var filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = 620;
      filt.connect(master);
      master.connect(ctx.destination);
      // Warm Indian Classical Sa-Pa-Sa tanpura chord (C3 - G3 - C4)
      var freqs = [130.81, 196.0, 261.63];
      var oscs = freqs.map(function(fr, idx) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = idx === 1 ? "triangle" : "sine";
        o.frequency.value = fr;
        g.gain.value = idx === 0 ? 0.45 : (idx === 1 ? 0.25 : 0.30);
        o.connect(g);
        g.connect(filt);
        o.start();
        return o;
      });
      ssState.tanpuraNodes = { ctx: ctx, gain: master, oscs: oscs };
      ssState.tanpuraOn = true;
      ssToast("🪕 शास्त्रीय तानपूरा महफ़िल धुन चालू ✓");
      renderSwarSabhaFooter();
      if (ssState.openDrawer === "music") renderSwarSabhaDrawer(true);
    } catch (e) {
      ssToast("धुन प्रारंभ करने में त्रुटि");
    }
  };

  window.ssSetTanpuraVol = function(val) {
    var v = Math.max(0.03, Math.min(0.45, parseFloat(val) || 0.16));
    ssState.tanpuraVol = v;
    if (ssState.tanpuraNodes && ssState.tanpuraNodes.gain) {
      ssState.tanpuraNodes.gain.gain.value = v;
    }
  };

  window.ssPlayMp3Track = function() {
    if (typeof window.kcPlayOrStopRealLibraryMusicForReader === "function") {
      var r = window.kcPlayOrStopRealLibraryMusicForReader();
      if (r.needsUpload) {
        ssToast("नीचे '📁 फ़ोन से MP3 चुनें' बटन से अपनी धुन जोड़ें");
      } else {
        ssToast(r.playing ? ("🎵 MP3 संगीत चालू: " + r.name) : "🔇 MP3 संगीत बंद");
      }
      renderSwarSabhaFooter();
      if (ssState.openDrawer === "music") renderSwarSabhaDrawer(true);
    }
  };

  window.ssToggleTanpura = function() {
    window.ssToggleDrawer("music");
  };

  // ==================== 3. ROCK-SOLID MULTI-SPEAKER WEBRTC MESH + UNIFIED WEBAUDIO MIXER (v24.20) ====================
  function getPairId(a, b) { return (a < b) ? (a + "__" + b) : (b + "__" + a); }

  function ssGetActiveStarHostPeer() {
    var parts = ssState.participants || {};
    var hostPid = (ssState.activeRoom && ssState.activeRoom.hostPeerId) || "";
    var hp = hostPid ? parts[hostPid] : null;
    if (hp && hp.role === "host" && hp.starMixReady) return hp;
    var found = Object.keys(parts).map(function(k) { return parts[k]; }).find(function(p) {
      return p && p.role === "host" && p.starMixReady;
    });
    return found || null;
  }

  function shouldConnectWebRTCWith(remotePeer) {
    if (!remotePeer || remotePeer.peerId === ssState.myPeerId) return false;
    var room = ssState.activeRoom;
    if (!room) return false;
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var remoteIsSpeaker = (remotePeer.role === "host" || remotePeer.role === "cohost" || remotePeer.role === "speaker");
    if (room.youtubeId) return amSpeaker && remoteIsSpeaker;

    // [ZERO DOUBLE-VOICE RULE]: If THIS phone uses SFU (active or booting) AND remote peer is SFU-capable, NEVER open a redundant P2P connection!
    // Legacy v1.0.0 phones (sfuCapable !== true && !sfuActive) still get automatic P2P backward compatibility.
    var mySfuReadyOrBoot = !!(ssState.sfuActive || (ssState.sfuBootingUntilMs && Date.now() < ssState.sfuBootingUntilMs));
    var remSfuCap = !!(remotePeer.sfuActive || remotePeer.sfuCapable);
    if (mySfuReadyOrBoot && remSfuCap) return false;

    // [100% FREE Hybrid Host-Mixed Star Relay Fallback for legacy v1.0.0 peers]:
    // 1. Speakers <-> Speakers ALWAYS connect directly (ultra-low latency, echo-free!)
    if (amSpeaker && remoteIsSpeaker) return true;
    var starHost = ssGetActiveStarHostPeer();
    if (starHost) {
      // 2. New Listener connects ONLY to the Star-Mix Host (1 mixed broadcast stream instead of N speaker streams!)
      if (!amSpeaker) return remotePeer.peerId === starHost.peerId;
      // 3. Co-Host / Speaker skips new starMixReady Listeners (Host relays their voice in the mix!),
      //    while keeping direct audio for legacy v1.0.0 Listeners (100% backward compatible!)
      if (ssState.myRole !== "host" && !remoteIsSpeaker && remotePeer.starMixReady) return false;
    }
    return amSpeaker || remoteIsSpeaker;
  }

  function ensureSsPlayMixer() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ssState.playAudioCtx || ssState.playAudioCtx.state === "closed") {
        ssState.playAudioCtx = new AC();
        ssState.playMasterGain = ssState.playAudioCtx.createGain();
        ssState.playMasterGain.gain.value = ssState.speakerAudioMuted ? 0 : 1.0;
        ssState.playMasterGain.connect(ssState.playAudioCtx.destination);
      }
      if (ssState.playAudioCtx.state === "suspended") {
        ssState.playAudioCtx.resume().catch(function() {});
      }
      return ssState.playAudioCtx;
    } catch (e) { return null; }
  }

  function attachRemoteAudioElement(remotePeerId, stream) {
    var pool = document.getElementById("kc-ss24-audio-pool");
    if (!pool || !stream) return;
    var aTr = stream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; });
    if (!aTr) return;

    var elId = "ss-rem-aud-" + remotePeerId;
    var aud = document.getElementById(elId);
    if (!aud) {
      aud = document.createElement("audio");
      aud.id = elId;
      aud.autoplay = true;
      aud.playsInline = true;
      aud.setAttribute("autoplay", "true");
      aud.setAttribute("playsinline", "true");
      pool.appendChild(aud);
    }

    var curId = aud.getAttribute("data-tid") || "";
    if (!aud.srcObject || curId !== aTr.id) {
      aud.setAttribute("data-tid", aTr.id);
      aud.srcObject = new MediaStream([aTr]);
      // Re-trigger playback the exact millisecond RTP audio packets unmute on Android WebView!
      aTr.onunmute = function() {
        try {
          aud.muted = !!ssState.speakerAudioMuted;
          aud.volume = ssComputeSafeRemoteVolume();
          if (aud.paused) aud.play().catch(function() {});
          ssState.peerAudioOk[remotePeerId] = true;
          var dU = document.getElementById("ss-aud-dot-" + remotePeerId);
          if (dU) dU.textContent = "🟢";
        } catch (eU) {}
      };
    }

    // [v50 CRITICAL ANDROID AUDIO FIX]: NEVER touch remote WebRTC tracks with AudioContext for VAD!
    // Remote speaking detection now runs via zero-interference WebRTC pc.getStats() audioLevel!

    aud.muted = !!ssState.speakerAudioMuted;
    aud.volume = ssComputeSafeRemoteVolume();
    if (aud.paused) {
      aud.play().then(function() {
        ssState.peerAudioOk[remotePeerId] = true;
        ssState.audioUnlockNeeded = false;
        var barOk = document.getElementById("ss24-autoplay-bar");
        if (barOk) barOk.classList.remove("show");
        var dot = document.getElementById("ss-aud-dot-" + remotePeerId);
        if (dot) dot.textContent = "🟢";
      }).catch(function() {
        ssState.audioUnlockNeeded = true;
        var bar = document.getElementById("ss24-autoplay-bar");
        if (bar) bar.classList.add("show");
      });
    } else {
      ssState.peerAudioOk[remotePeerId] = true;
      var dot2 = document.getElementById("ss-aud-dot-" + remotePeerId);
      if (dot2) dot2.textContent = "🟢";
    }
  }

  window.ssUnlockAllRemoteAudio = function() {
    ssState.audioUnlockNeeded = false;
    if (ssState.vadAudioCtx && ssState.vadAudioCtx.state === "suspended") ssState.vadAudioCtx.resume().catch(function() {});
    if (ssState.recAudioCtx && ssState.recAudioCtx.state === "suspended") ssState.recAudioCtx.resume().catch(function() {});
    var bar = document.getElementById("ss24-autoplay-bar");
    if (bar) bar.classList.remove("show");
    ssSyncSpeakerDuckVolume();
    var pool = document.getElementById("kc-ss24-audio-pool");
    if (pool) {
      pool.querySelectorAll("audio").forEach(function(a) {
        if (a.srcObject && a.paused) a.play().catch(function() {});
      });
    }
    if (ssState.activeRoom && ssState.activeRoom.roomMusic && ssState.activeRoom.roomMusic.playing && !ssState.localMusicMuted && !ssState.speakerAudioMuted) {
      var bgElU = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
      if (bgElU && bgElU.paused) {
        bgElU.play().then(function() { window.__kcRoomMusicNeedsUnlock = false; }).catch(function() {});
      } else if (!bgElU) {
        ssState.activeRoomMusicSig = "";
        ssApplySyncedRoomMusic(ssState.activeRoom.roomMusic);
      }
    }
  };

  window.ssToggleSpeakerAudio = function() {
    ssState.speakerAudioMuted = !ssState.speakerAudioMuted;
    window.ssUnlockAllRemoteAudio();
    renderSwarSabhaFooter();
    ssToast(ssState.speakerAudioMuted ? "🔇 सभा की आवाज़ बंद (स्पीकर म्यूट)" : "🔊 सभा की आवाज़ चालू ✓");
  };

  window.ssResyncAllAudioPeers = function() {
    if (!ssState.activeRoomId) return;
    ssState.sfuTrackFailMap = {};
    ssState._lastRoomPollAt = 0;
    ssPollRoomStateFromEdgeNow(true);
    if (!ssState.onPhoneCall) window.ssUnlockAllRemoteAudio();
    if (ssState.sfuActive) {
      ssRebuildSfuSession();
    } else {
      ssState.sfuFailedUntilMs = 0;
      ssInitSfuSession(ssState.joinEpoch);
    }
    Object.keys(ssState.peers).forEach(closePeerConnection);
    syncWebRTCPeers();
    ssToast("↻ Cloudflare SFU व सभी प्रतिभागियों का ऑडियो री-सिंक किया जा रहा है…");
  };

  function ssDisposeRemoteAudioEl(remotePeerId) {
    try {
      var aud = document.getElementById("ss-rem-aud-" + remotePeerId);
      if (aud) {
        try { aud.pause(); } catch (eP) {}
        try { aud.srcObject = null; } catch (eS) {}
        if (aud.parentNode) aud.parentNode.removeChild(aud);
      }
    } catch (eD) {}
  }

  function closePeerConnection(remotePeerId) {
    var entry = ssState.peers[remotePeerId];
    if (entry) {
      try { if (entry.unsubSig) entry.unsubSig(); } catch (e) {}
      try { if (entry.unsubIce) entry.unsubIce(); } catch (e) {}
      try { if (entry.pc) entry.pc.close(); } catch (e) {}
      delete ssState.peers[remotePeerId];
    }
    if (ssState.playSources[remotePeerId]) {
      try { ssState.playSources[remotePeerId].src.disconnect(); } catch (e) {}
      try { ssState.playSources[remotePeerId].gain.disconnect(); } catch (e) {}
      delete ssState.playSources[remotePeerId];
    }
    // CRITICAL BUG FIX: NEVER destroy an active Cloudflare SFU audio stream when closing a legacy P2P connection!
    if (ssState.sfuActive && ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[remotePeerId]) {
      return;
    }
    removeClonedTrackFromRecBus(remotePeerId);
    if (ssState.remoteVadAnalysers && ssState.remoteVadAnalysers[remotePeerId]) {
      try { if (ssState.remoteVadAnalysers[remotePeerId].src) ssState.remoteVadAnalysers[remotePeerId].src.disconnect(); } catch (eRvC) {}
      delete ssState.remoteVadAnalysers[remotePeerId];
    }
    delete ssState.remoteStreams[remotePeerId];
    delete ssState.peerAudioOk[remotePeerId];
    ssDisposeRemoteAudioEl(remotePeerId);
  }

  function ssEnsureLocalMicTrackOnPc(pc, remotePeerId) {
    if (!pc || pc.signalingState === "closed") return false;
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    if (!amSpeaker || !ssState.localRawStream) return false;

    var sendStream = ssState.localRawStream;
    var rPeer = remotePeerId && ssState.participants ? ssState.participants[remotePeerId] : null;
    if (ssState.myRole === "host" && rPeer && rPeer.role === "listener" && rPeer.starMixReady) {
      var mixSt = ssEnsureHostStarMixPopulated();
      if (mixSt && mixSt.getAudioTracks().some(function(t) { return t && t.readyState === "live"; })) {
        sendStream = mixSt;
      }
    }

    var locTr = sendStream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; });
    if (!locTr) return false;
    var senders = pc.getSenders ? pc.getSenders() : [];
    var existing = senders.find(function(s) { return s.track && s.track.kind === "audio"; });
    if (existing) {
      if (existing.track !== locTr && existing.replaceTrack) {
        existing.replaceTrack(locTr).catch(function() {});
      }
      return false;
    }
    try {
      pc.addTrack(locTr, sendStream);
      return true;
    } catch (e) { return false; }
  }

  function ssRequestOrSendOffer(remotePeerId, iceRestartFlag) {
    var entry = ssState.peers[remotePeerId];
    if (!entry || !db || !ssState.activeRoomId) return;
    if (entry.isOfferer) {
      ssSendFreshOffer(remotePeerId, !!iceRestartFlag);
    } else {
      entry.lastOfferSentAt = Date.now();
      entry.sigDocRef.set({
        renegReqAt: Date.now(),
        renegFrom: ssState.myPeerId
      }, { merge: true }).catch(function() {});
    }
  }

  function ssSendFreshOffer(remotePeerId, iceRestartFlag) {
    var entry = ssState.peers[remotePeerId];
    if (!entry || !entry.isOfferer || !db || !ssState.activeRoomId) return;
    var pc = entry.pc;
    if (!pc || pc.signalingState === "closed" || entry.makingOffer) return;

    entry.makingOffer = true;
    entry.lastOfferSentAt = Date.now();
    var newOfferId = "off_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    entry.currentOfferId = newOfferId;

    ssEnsureLocalMicTrackOnPc(pc, remotePeerId);
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var hasAnyAudioTrans = (pc.getTransceivers ? pc.getTransceivers().some(function(tr) { return tr.receiver && tr.receiver.track && tr.receiver.track.kind === "audio"; }) : false);
    if (!amSpeaker && !hasAnyAudioTrans && pc.addTransceiver) {
      try { pc.addTransceiver("audio", { direction: "recvonly" }); } catch (e) {}
    }

    var pReset = (pc.signalingState !== "stable")
      ? pc.setLocalDescription({ type: "rollback" }).catch(function() {})
      : Promise.resolve();

    pReset.then(function() {
      return pc.createOffer({ offerToReceiveAudio: true, iceRestart: !!iceRestartFlag });
    }).then(function(off) {
      off.sdp = ssOptimizeVoiceSdp(off.sdp, ssState.netMode);
      return pc.setLocalDescription(off);
    }).then(function() {
      applySenderBitrate(pc);
      return entry.sigDocRef.set({
        offerId: newOfferId,
        offerFrom: ssState.myPeerId,
        offerAt: Date.now(),
        offer: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
        answer: null,
        updatedAt: Date.now()
      }, { merge: true });
    }).catch(function() {}).finally(function() {
      entry.makingOffer = false;
    });
  }

  function ensurePeerConnection(remotePeerId, remoteMetaSig) {
    if (!db || !ssState.activeRoomId || !remotePeerId || remotePeerId === ssState.myPeerId) return;
    var existing = ssState.peers[remotePeerId];
    if (existing) {
      if (remoteMetaSig && existing.remoteMetaSig && existing.remoteMetaSig !== remoteMetaSig) {
        closePeerConnection(remotePeerId);
      } else {
        if (ssEnsureLocalMicTrackOnPc(existing.pc, remotePeerId)) {
          ssRequestOrSendOffer(remotePeerId, false);
        }
        return;
      }
    }

    var pairId = getPairId(ssState.myPeerId, remotePeerId);
    var isOfferer = (ssState.myPeerId < remotePeerId);
    var pc = new RTCPeerConnection(ssGetIceConfig());
    var sigDocRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("signals").doc(pairId);

    var entry = {
      pc: pc,
      isOfferer: isOfferer,
      sigDocRef: sigDocRef,
      remoteMetaSig: remoteMetaSig || "",
      makingOffer: false,
      currentOfferId: "",
      appliedOfferId: "",
      appliedAnswerId: "",
      lastRenegHandled: Date.now() - 500,
      lastOfferSentAt: 0,
      iceQueue: [],
      seenCandIds: {},
      unsubSig: null,
      unsubIce: null
    };
    ssState.peers[remotePeerId] = entry;

    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    ssEnsureLocalMicTrackOnPc(pc, remotePeerId);
    if (!amSpeaker && isOfferer && pc.addTransceiver) {
      try { pc.addTransceiver("audio", { direction: "recvonly" }); } catch (e) {}
    }

    var remoteStream = new MediaStream();
    ssState.remoteStreams[remotePeerId] = remoteStream;

    pc.ontrack = function(ev) {
      var strm = (ev.streams && ev.streams[0]) ? ev.streams[0] : remoteStream;
      if (ev.track && strm === remoteStream && !remoteStream.getTracks().some(function(x) { return x.id === ev.track.id; })) {
        remoteStream.addTrack(ev.track);
      }
      ssState.remoteStreams[remotePeerId] = strm;
      attachRemoteAudioElement(remotePeerId, strm);
      if (ssState.isRecording || ssIsHostStarMixerActive()) addClonedTrackToRecBus(remotePeerId, strm);
    };

    pc.onicecandidate = function(ev) {
      if (!ev.candidate || !ssState.activeRoomId) return;
      sigDocRef.collection("ice").add({
        from: ssState.myPeerId,
        oid: entry.currentOfferId || entry.appliedOfferId || "",
        cand: ev.candidate.toJSON(),
        at: Date.now()
      }).catch(function() {});
    };

    pc.oniceconnectionstatechange = function() {
      var ics = pc.iceConnectionState || "";
      if (ics === "connected" || ics === "completed") {
        ssState.peerAudioOk[remotePeerId] = true;
        var dotOk = document.getElementById("ss-aud-dot-" + remotePeerId);
        if (dotOk) dotOk.textContent = "🟢";
        var strm = ssState.remoteStreams[remotePeerId];
        if (strm && strm.getAudioTracks().length) attachRemoteAudioElement(remotePeerId, strm);
      } else if (ics === "failed") {
        ssRequestOrSendOffer(remotePeerId, true);
      }
    };

    entry.unsubSig = sigDocRef.onSnapshot(function(snap) {
      if (!snap.exists || !ssState.peers[remotePeerId] || pc.signalingState === "closed") return;
      var d = snap.data() || {};
      var oid = d.offerId || "";

      if (entry.isOfferer && d.renegReqAt && d.renegFrom === remotePeerId && Number(d.renegReqAt) > entry.lastRenegHandled) {
        entry.lastRenegHandled = Number(d.renegReqAt);
        ssSendFreshOffer(remotePeerId, false);
        return;
      }

      if (!entry.isOfferer && d.offer && d.offerFrom === remotePeerId && oid && oid !== entry.appliedOfferId) {
        // [v49 Clock-Skew-Safe Offer Gate]: NEVER reject a live peer's offer over a 2-second phone clock difference!
        // Only treat an offer as stale if it is >3 minutes old (abs diff) OR is the pre-existing doc from before we connected.
        var oAt = Number(d.offerAt || 0);
        if (oAt && Math.abs(Date.now() - oAt) > 180000) {
          if (!entry.requestedFreshForOldOid || entry.requestedFreshForOldOid !== oid) {
            entry.requestedFreshForOldOid = oid;
            ssRequestOrSendOffer(remotePeerId, false);
          }
          return;
        }
        entry.appliedOfferId = oid;
        entry.currentOfferId = oid;
        var pPrep = (pc.signalingState !== "stable") ? pc.setLocalDescription({ type: "rollback" }).catch(function() {}) : Promise.resolve();
        pPrep.then(function() {
          return pc.setRemoteDescription(new RTCSessionDescription(d.offer));
        }).then(function() {
          ssEnsureLocalMicTrackOnPc(pc, remotePeerId);
          return pc.createAnswer();
        }).then(function(ans) {
          ans.sdp = ssOptimizeVoiceSdp(ans.sdp, ssState.netMode);
          return pc.setLocalDescription(ans);
        }).then(function() {
          applySenderBitrate(pc);
          return sigDocRef.set({
            answerOfferId: oid,
            answerFrom: ssState.myPeerId,
            answer: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
            answeredAt: Date.now()
          }, { merge: true });
        }).then(function() {
          while (entry.iceQueue.length) {
            pc.addIceCandidate(new RTCIceCandidate(entry.iceQueue.shift())).catch(function() {});
          }
        }).catch(function() {});
      }

      if (entry.isOfferer && d.answer && d.answerFrom === remotePeerId && d.answerOfferId === entry.currentOfferId && oid !== entry.appliedAnswerId) {
        if (pc.signalingState === "have-local-offer") {
          entry.appliedAnswerId = oid;
          pc.setRemoteDescription(new RTCSessionDescription(d.answer)).then(function() {
            while (entry.iceQueue.length) {
              pc.addIceCandidate(new RTCIceCandidate(entry.iceQueue.shift())).catch(function() {});
            }
          }).catch(function() {});
        }
      }
    }, function() {});

    entry.unsubIce = sigDocRef.collection("ice").onSnapshot(function(snap) {
      if (!ssState.peers[remotePeerId] || pc.signalingState === "closed") return;
      snap.docChanges().forEach(function(chg) {
        if (chg.type !== "added") return;
        var cid = chg.doc.id;
        if (entry.seenCandIds[cid]) return;
        entry.seenCandIds[cid] = true;
        var cd = chg.doc.data() || {};
        if (!cd.cand || cd.from !== remotePeerId) return;
        if (cd.at && Math.abs(Date.now() - Number(cd.at)) > 180000) return;
        var activeOid = entry.currentOfferId || entry.appliedOfferId;
        if (cd.oid && activeOid && cd.oid !== activeOid) return;
        if (pc.remoteDescription && pc.remoteDescription.type) {
          pc.addIceCandidate(new RTCIceCandidate(cd.cand)).catch(function() {});
        } else {
          entry.iceQueue.push(cd.cand);
        }
      });
    }, function() {});

    if (isOfferer) {
      ssSendFreshOffer(remotePeerId, false);
      setTimeout(function() {
        var e2 = ssState.peers[remotePeerId];
        if (!e2 || !e2.pc || e2.pc.signalingState === "closed") return;
        var ics2 = e2.pc.iceConnectionState || "";
        if (ics2 !== "connected" && ics2 !== "completed" && !e2.appliedAnswerId) {
          ssSendFreshOffer(remotePeerId, false);
        }
      }, 1400);
    } else {
      setTimeout(function() {
        var e3 = ssState.peers[remotePeerId];
        if (!e3 || !e3.pc || e3.pc.signalingState === "closed") return;
        var ics3 = e3.pc.iceConnectionState || "";
        if (ics3 !== "connected" && ics3 !== "completed" && !e3.appliedOfferId) {
          ssRequestOrSendOffer(remotePeerId, false);
        }
      }, 1100);
    }
  }


  // ==================== 3B. CLOUDFLARE REALTIME GLOBAL SFU ENGINE (SCALES TO THOUSANDS!) ====================
  var SS_MAX_STAGE_SPEAKERS = 12;

  function ssGetWorkerBaseUrl() {
    var cur = (window.state && state.settings && state.settings.pushWebhookUrl) ? String(state.settings.pushWebhookUrl).trim() : "";
    if (!/^https:\/\//i.test(cur)) cur = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    return cur.replace(/\/+$/, "");
  }

  function ssCallWorkerEndRoomNow(roomId) {
    if (!roomId) return Promise.resolve(false);
    var myPid = ssState.myPeerId || ssGetMyIdentity().peerId;
    var sendEnd = function(forceRef) {
      var tokP = (window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function")
        ? auth.currentUser.getIdToken(!!forceRef).catch(function() { return ""; })
        : Promise.resolve("");
      return tokP.then(function(idTok) {
        return fetch(ssGetWorkerBaseUrl() + "/sfu/room/end", {
          method: "POST",
          headers: Object.assign({ "Content-Type": "application/json" }, idTok ? { Authorization: "Bearer " + idTok } : {}),
          body: JSON.stringify({ roomId: roomId, peerId: myPid, idToken: idTok })
        }).then(function(r) { return { ok: r.ok, status: r.status }; }).catch(function() { return { ok: false, status: 0 }; });
      });
    };
    return sendEnd(false).then(function(res1) {
      if (res1 && res1.ok) return true;
      if (res1 && (res1.status === 401 || res1.status === 403)) return sendEnd(true).then(function(res2) { return !!(res2 && res2.ok); });
      return false;
    });
  }

  function ssSyncRoomMetaToEdge(patchObj) {
    if (!ssState.activeRoomId || !patchObj || typeof patchObj !== "object") return;
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: ssState.activeRoomId, patch: patchObj })
      }).catch(function() {});
    } catch (eMe) {}
  }

  function ssRemoveTargetFromEdgeSpeakers(targetPeerId) {
    if (!ssState.activeRoomId || !targetPeerId) return;
    if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[targetPeerId]) {
      delete ssState.activeRoom.stageSpeakers[targetPeerId];
    }
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/speaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: ssState.activeRoomId, peerId: targetPeerId, remove: true })
      }).catch(function() {});
    } catch (eRmSp) {}
  }

  function ssPurgeEdgeLobbyNow() {
    try {
      fetch(ssGetWorkerBaseUrl() + "/swarsabha/lobby-purge", { method: "POST" }).catch(function() {});
    } catch (e) {}
  }

  function ssSfuApiCall(path, bodyObj, timeoutMs) {
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var tId = ctrl ? setTimeout(function() { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 9500) : null;
    var opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyObj || {})
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(ssGetWorkerBaseUrl() + path, opts).then(function(r) {
      if (tId) clearTimeout(tId);
      return r.json().catch(function() { return { ok: false }; }).then(function(d) {
        if (!r.ok || !d || d.ok === false) {
          var err = new Error((d && (d.errorDescription || d.error)) || ("SFU HTTP " + r.status));
          err.sfuStatus = r.status;
          err.sfuQuotaGuarded = !!(d && d.sfuQuotaGuarded);
          throw err;
        }
        return d;
      });
    }, function(err) {
      if (tId) clearTimeout(tId);
      throw err;
    });
  }

  function ssEnqueueSfuOp(fn) {
    ssState.sfuOpQueue = (ssState.sfuOpQueue || Promise.resolve()).then(function() {
      return fn();
    }).catch(function(err) {
      try { console.warn("SFU op handled:", err && err.message ? err.message : err); } catch (e) {}
    });
    return ssState.sfuOpQueue;
  }

  function ssCloseSfuSession(clearFirestoreFields) {
    if (ssState.sfuRetryPullTimer) { clearTimeout(ssState.sfuRetryPullTimer); ssState.sfuRetryPullTimer = null; }
    var oldSubs = ssState.sfuRemoteSubs || {};
    Object.keys(oldSubs).forEach(function(rpid) {
      if (!ssState.peers[rpid]) {
        if (ssState.remoteVadAnalysers && ssState.remoteVadAnalysers[rpid]) {
          try { if (ssState.remoteVadAnalysers[rpid].src) ssState.remoteVadAnalysers[rpid].src.disconnect(); } catch (e) {}
          delete ssState.remoteVadAnalysers[rpid];
        }
        removeClonedTrackFromRecBus(rpid);
        delete ssState.remoteStreams[rpid];
        delete ssState.peerAudioOk[rpid];
        ssDisposeRemoteAudioEl(rpid);
      }
    });
    if (ssState.sfuPc) {
      try { ssState.sfuPc.oniceconnectionstatechange = null; ssState.sfuPc.onconnectionstatechange = null; ssState.sfuPc.ontrack = null; ssState.sfuPc.close(); } catch (e) {}
      ssState.sfuPc = null;
    }
    ssState.sfuActive = false;
    ssState.sfuSessionId = "";
    ssState.sfuLocalMid = "";
    ssState.sfuLocalTrackName = "";
    ssState.sfuLocalPublished = false;
    ssState.sfuRemoteSubs = {};
    ssState.sfuMidToPeerId = {};
    ssState.sfuDisconnectedSince = 0;
    ssState.sfuCheckingSince = 0;
    ssState.sfuTrackFailMap = {};
    ssState.sfuOpQueue = Promise.resolve();
    if (clearFirestoreFields && db && ssState.activeRoomId && ssState.myPeerId) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("participants").doc(ssState.myPeerId)
        .set({ sfuActive: false, sfuSessionId: "", sfuTrackName: "" }, { merge: true }).catch(function() {});
    }
  }

  function ssInitSfuSession(myEpoch) {
    if (!ssState.activeRoomId || myEpoch !== ssState.joinEpoch) return Promise.resolve(false);
    if (ssState.sfuFailedUntilMs && Date.now() < ssState.sfuFailedUntilMs) return Promise.resolve(false);
    if (ssState.sfuActive && ssState.sfuPc && ssState.sfuPc.signalingState !== "closed") return Promise.resolve(true);

    ssCloseSfuSession(false);
    ssState.sfuBootingUntilMs = Date.now() + 2200;
    return ssSfuApiCall("/sfu/sessions/new", {}, 8500).then(function(res) {
      if (myEpoch !== ssState.joinEpoch || !ssState.activeRoomId || !res || !res.sessionId) return false;
      var pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.cloudflare.com:3478" },
          { urls: "stun:stun.l.google.com:19302" }
        ],
        bundlePolicy: "max-bundle"
      });
      ssState.sfuPc = pc;
      ssState.sfuSessionId = String(res.sessionId);
      ssState.sfuActive = true;
      ssState.sfuBootingUntilMs = 0;
      ssState.sfuRetryCount = 0;
      ssState.sfuDisconnectedSince = 0;

      pc.ontrack = function(ev) {
        if (!ev || !ev.track || ev.track.kind !== "audio") return;
        var mid = (ev.transceiver && ev.transceiver.mid != null) ? String(ev.transceiver.mid) : "";
        var rpid = mid ? ssState.sfuMidToPeerId[mid] : "";
        if (!rpid) {
          // Only fallback-assign if EXACTLY 1 unassigned sub exists (prevents Speaker B audio mapping onto Speaker C!)
          var unass = Object.keys(ssState.sfuRemoteSubs || {}).filter(function(sk) { return !ssState.remoteStreams[sk]; });
          if (unass.length === 1) rpid = unass[0];
        }
        if (!rpid || rpid === ssState.myPeerId) return;
        // CRITICAL MULTI-SPEAKER FIX: Cloudflare SFU bundles multiple speakers into one ev.streams[0]!
        // ALWAYS isolate each speaker into its own 1-track MediaStream([ev.track]) so Speaker 1 NEVER plays twice & Speakers 2-5 are NEVER silenced!
        var strm = new MediaStream([ev.track]);
        ssState.remoteStreams[rpid] = strm;
        attachRemoteAudioElement(rpid, strm);
        if (ssState.isRecording) addClonedTrackToRecBus(rpid, strm);
      };

      pc.oniceconnectionstatechange = function() {
        if (!ssState.sfuPc || ssState.sfuPc !== pc) return;
        var ics = pc.iceConnectionState || "";
        if (ics === "connected" || ics === "completed") {
          ssState.sfuDisconnectedSince = 0;
          ssState.sfuCheckingSince = 0;
          ssState.sfuRebuildStreak = 0;
          Object.keys(ssState.sfuRemoteSubs || {}).forEach(function(rpid) {
            ssState.peerAudioOk[rpid] = true;
            var d = document.getElementById("ss-aud-dot-" + rpid);
            if (d) d.textContent = "🟢";
            if (ssState.remoteStreams[rpid]) attachRemoteAudioElement(rpid, ssState.remoteStreams[rpid]);
          });
          // [v118] 220ms post-ICE audio verification: guarantees freshly-connected Android WebView <audio> starts playing!
          setTimeout(function() {
            if (!ssState.activeRoomId || ssState.onPhoneCall) return;
            var pC = document.getElementById("kc-ss24-audio-pool");
            var anyStuck = false;
            if (pC) {
              pC.querySelectorAll("audio").forEach(function(a) {
                if (a.srcObject && a.paused && !ssState.speakerAudioMuted) anyStuck = true;
              });
            }
            if (anyStuck) ssRebuildRemoteAudioPoolInCurrentMode();
            else if (!ssState.speakerAudioMuted) window.ssUnlockAllRemoteAudio();
          }, 220);
          var badge = document.getElementById("ss24-sfu-pill");
          if (badge) { badge.style.display = "inline-flex"; badge.textContent = ssState.engineMode === "speaker" ? "🎙️ मंच इंजन (SFU)" : "🎧 श्रोता इंजन (SFU)"; }
        } else if (ics === "failed") {
          ssRebuildSfuSession();
        } else if (ics === "disconnected") {
          if (!ssState.sfuDisconnectedSince) ssState.sfuDisconnectedSince = Date.now();
        } else if (ics === "checking") {
          if (!ssState.sfuCheckingSince) ssState.sfuCheckingSince = Date.now();
        }
      };

      pc.onconnectionstatechange = function() {
        if (!ssState.sfuPc || ssState.sfuPc !== pc) return;
        var cs = pc.connectionState || "";
        if (cs === "connected") {
          ssState.sfuDisconnectedSince = 0;
          ssState.sfuCheckingSince = 0;
        } else if (cs === "failed") {
          ssRebuildSfuSession();
        } else if (cs === "disconnected") {
          if (!ssState.sfuDisconnectedSince) ssState.sfuDisconnectedSince = Date.now();
        }
      };

      // Advertise SFU session readiness to participant doc (so other SFU users skip P2P immediately!)
      if (db && ssState.activeRoomId && ssState.myPeerId) {
        if (ssState.participants && ssState.participants[ssState.myPeerId]) {
          ssState.participants[ssState.myPeerId].sfuActive = true;
          ssState.participants[ssState.myPeerId].sfuSessionId = ssState.sfuSessionId;
        }
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
          .collection("participants").doc(ssState.myPeerId)
          .set({ sfuActive: true, sfuSessionId: ssState.sfuSessionId, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
      }

      // Close redundant P2P connections with other SFU-capable peers & start SFU track sync!
      syncWebRTCPeers();
      ssSyncSfuTracks();
      renderSwarSabhaRoom();
      return true;
    }).catch(function(err) {
      ssState.sfuFailedUntilMs = Date.now() + ((err && err.sfuQuotaGuarded) ? 3600000 : 30000);
      ssCloseSfuSession(false);
      syncWebRTCPeers();
      if (err && err.sfuQuotaGuarded) ssToast("🛡️ मुफ़्त 900 GB सीमा सुरक्षित — स्वर-सभा स्वतः ₹0 फ़्री मोड में चालू है ✓");
      try { console.warn("Cloudflare SFU unavailable, seamless P2P fallback active:", err && err.message); } catch (e) {}
      return false;
    });
  }

  function ssRebuildSfuSession() {
    var ep = ssState.joinEpoch;
    if (!ssState.activeRoomId) return;
    var nowRb = Date.now();
    if (!ssState.sfuLastRebuildAt || (nowRb - ssState.sfuLastRebuildAt) > 45000) {
      ssState.sfuRebuildStreak = 1;
    } else {
      ssState.sfuRebuildStreak = (ssState.sfuRebuildStreak || 0) + 1;
    }
    ssState.sfuLastRebuildAt = nowRb;
    // Circuit-breaker: if ISP/Wi-Fi blocks UDP to Cloudflare SFU (3 rapid failures in 45s), cleanly switch to P2P TURN-443 TCP fallback for 3 min instead of looping!
    if (ssState.sfuRebuildStreak >= 3) {
      ssState.sfuRebuildStreak = 0;
      ssState.sfuFailedUntilMs = nowRb + 180000;
      ssCloseSfuSession(true);
      syncWebRTCPeers();
      ssToast("🔄 नेटवर्क के अनुकूल बैकअप ऑडियो मोड स्वतः सक्रिय ✓");
      return;
    }
    ssCloseSfuSession(false);
    setTimeout(function() {
      if (ep === ssState.joinEpoch && ssState.activeRoomId) {
        ssInitSfuSession(ep);
      }
    }, 800);
  }

  function ssSyncSfuTracks() {
    if (!ssState.sfuActive || !ssState.sfuPc || !ssState.sfuSessionId || !ssState.activeRoomId) return;
    var myEpoch = ssState.joinEpoch;
    ssEnqueueSfuOp(function() {
      if (!ssState.sfuActive || !ssState.sfuPc || ssState.sfuPc.signalingState === "closed" || myEpoch !== ssState.joinEpoch) return;
      var pc = ssState.sfuPc;
      var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      var locTr = (amSpeaker && ssState.localRawStream && ssState.localRawStream.getAudioTracks)
        ? ssState.localRawStream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; })
        : null;

      // STEP A: Publish or Unpublish Local Speaker Track
      var stepA = Promise.resolve();
      if (amSpeaker && locTr && !ssState.sfuLocalPublished) {
        stepA = (function() {
          if (pc.signalingState !== "stable") { try { pc.setLocalDescription({ type: "rollback" }).catch(function() {}); } catch (eRb) {} return Promise.resolve(); }
          var tName = "kc_mic_" + ssState.myPeerId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) + "_" + Date.now().toString(36);
          var tr = pc.addTransceiver(locTr, { direction: "sendonly" });
          return pc.createOffer().then(function(off) {
            off.sdp = ssOptimizeVoiceSdp(off.sdp, ssState.netMode);
            return pc.setLocalDescription(off);
          }).then(function() {
            var mid = String(tr.mid != null ? tr.mid : "0");
            return ssSfuApiCall("/sfu/tracks/new", {
              sessionId: ssState.sfuSessionId,
              sessionDescription: { type: "offer", sdp: pc.localDescription.sdp },
              tracks: [{ location: "local", mid: mid, trackName: tName }]
            }).then(function(resp) {
              if (Array.isArray(resp && resp.tracks) && resp.tracks[0] && resp.tracks[0].errorCode) throw new Error("sfu_pub_" + resp.tracks[0].errorCode);
              if (!resp || !resp.sessionDescription || !resp.sessionDescription.sdp) throw new Error("missing_sfu_answer");
              return pc.setRemoteDescription(new RTCSessionDescription(resp.sessionDescription)).then(function() {
                applySenderBitrate(pc);
                ssState.sfuLocalMid = mid;
                ssState.sfuLocalTrackName = tName;
                ssState.sfuLocalPublished = true;
                if (ssState.participants && ssState.participants[ssState.myPeerId]) {
                  ssState.participants[ssState.myPeerId].sfuSessionId = ssState.sfuSessionId;
                  ssState.participants[ssState.myPeerId].sfuTrackName = tName;
                  ssState.participants[ssState.myPeerId].sfuActive = true;
                }
                if (db && ssState.activeRoomId && ssState.myPeerId) {
                  db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
                    .collection("participants").doc(ssState.myPeerId)
                    .set({ sfuActive: true, sfuSessionId: ssState.sfuSessionId, sfuTrackName: tName, present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
                  ssPublishSelfToStageSpeakersMap(false);
                }
              });
            });
          }).catch(function(pubErr) {
            try { if (tr && typeof tr.stop === "function") tr.stop(); } catch (eSt) {}
            try { console.warn("SFU local publish retry scheduled:", pubErr && pubErr.message); } catch (eLg) {}
            if (myEpoch === ssState.joinEpoch && ssState.activeRoomId) ssRebuildSfuSession();
          });
        })();
      } else if ((!amSpeaker || !locTr) && ssState.sfuLocalPublished && ssState.sfuLocalMid) {
        stepA = (function() {
          var closeMid = ssState.sfuLocalMid;
          try {
            var trStop = pc.getTransceivers ? pc.getTransceivers().find(function(x) { return String(x.mid) === String(closeMid); }) : null;
            if (trStop && trStop.sender && trStop.sender.replaceTrack) trStop.sender.replaceTrack(null).catch(function() {});
          } catch (eRt0) {}
          ssState.sfuLocalMid = "";
          ssState.sfuLocalTrackName = "";
          ssState.sfuLocalPublished = false;
          if (db && ssState.activeRoomId && ssState.myPeerId) {
            db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
              .collection("participants").doc(ssState.myPeerId)
              .set({ sfuTrackName: "" }, { merge: true }).catch(function() {});
          }
          return ssSfuApiCall("/sfu/tracks/close", {
            sessionId: ssState.sfuSessionId,
            tracks: [{ mid: closeMid }],
            force: true
          }).catch(function() {});
        })();
      } else if (amSpeaker && locTr && ssState.sfuLocalPublished && ssState.sfuLocalMid) {
        // Hot-swap mic track cleanly if user re-acquired mic without renegotiating!
        try {
          var trMatch = pc.getTransceivers ? pc.getTransceivers().find(function(x) { return String(x.mid) === String(ssState.sfuLocalMid); }) : null;
          if (trMatch && trMatch.sender && trMatch.sender.track !== locTr && trMatch.sender.replaceTrack) {
            trMatch.sender.replaceTrack(locTr).catch(function() {});
          }
        } catch (eSw) {}
      }

      // STEP B: Close Stale Remote Subscriptions & Pull New SFU Speakers
      return stepA.then(function() {
        if (!ssState.sfuActive || !ssState.sfuPc || ssState.sfuPc.signalingState === "closed" || myEpoch !== ssState.joinEpoch) return;
        var desired = {};
        var parts = Object.assign({}, (ssState.activeRoom && ssState.activeRoom.stageSpeakers) || {}, ssState.participants || {});
        var spkCount = 0;
        Object.keys(parts).forEach(function(pid) {
          var p = parts[pid];
          if (!p || pid === ssState.myPeerId) return;
          var isSpk = (p.role === "host" || p.role === "cohost" || p.role === "speaker");
          if (isSpk && p.sfuActive && p.sfuSessionId && p.sfuTrackName && spkCount < SS_MAX_STAGE_SPEAKERS) {
            spkCount++;
            desired[pid] = {
              peerId: pid,
              sessionId: String(p.sfuSessionId),
              trackName: String(p.sfuTrackName),
              key: String(p.sfuSessionId) + "|" + String(p.sfuTrackName)
            };
          }
        });

        var toCloseMids = [];
        Object.keys(ssState.sfuRemoteSubs || {}).forEach(function(rpid) {
          var sub = ssState.sfuRemoteSubs[rpid];
          if (!desired[rpid] || !sub || desired[rpid].key !== sub.key) {
            if (sub && sub.mid) {
              toCloseMids.push({ mid: String(sub.mid) });
              delete ssState.sfuMidToPeerId[String(sub.mid)];
            }
            delete ssState.sfuRemoteSubs[rpid];
            if (!ssState.peers[rpid]) {
              if (ssState.remoteVadAnalysers && ssState.remoteVadAnalysers[rpid]) {
                try { if (ssState.remoteVadAnalysers[rpid].src) ssState.remoteVadAnalysers[rpid].src.disconnect(); } catch (e) {}
                delete ssState.remoteVadAnalysers[rpid];
              }
              removeClonedTrackFromRecBus(rpid);
              delete ssState.remoteStreams[rpid];
              delete ssState.peerAudioOk[rpid];
              ssDisposeRemoteAudioEl(rpid);
            }
          }
        });

        var closeP = toCloseMids.length
          ? ssSfuApiCall("/sfu/tracks/close", { sessionId: ssState.sfuSessionId, tracks: toCloseMids, force: true }).catch(function() {})
          : Promise.resolve();

        return closeP.then(function() {
          if (!ssState.sfuActive || !ssState.sfuPc || myEpoch !== ssState.joinEpoch) return;
          var toPull = [];
          var nowPull = Date.now();
          Object.keys(desired).forEach(function(rpid) {
            if (ssState.sfuRemoteSubs[rpid]) return;
            var fk = desired[rpid].key;
            var fEntry = ssState.sfuTrackFailMap && ssState.sfuTrackFailMap[fk];
            if (fEntry && nowPull < fEntry.nextTryAt) return;
            toPull.push(desired[rpid]);
          });
          if (!toPull.length) return;

          // [v118 FAULT-ISOLATED 12-SPEAKER PULL]: Try batch first; if HTTP error poisons the batch (>1 speaker),
          // automatically pull each speaker 1-by-1 so 1 bad/connecting speaker NEVER silences the other 11 speakers!
          var pullListSafely = function(listItems, allowSplit) {
            if (!listItems.length || !ssState.sfuActive || !ssState.sfuPc || myEpoch !== ssState.joinEpoch) return Promise.resolve();
            var reqTracks = listItems.map(function(x) {
              return { location: "remote", sessionId: x.sessionId, trackName: x.trackName };
            });
            return ssSfuApiCall("/sfu/tracks/new", {
              sessionId: ssState.sfuSessionId,
              tracks: reqTracks
            }).then(function(resp) {
              if (!resp || !ssState.sfuPc || myEpoch !== ssState.joinEpoch) return;
              var hadMissing = false;
              var addedThisPull = [];
              var respTracks = Array.isArray(resp.tracks) ? resp.tracks : [];
              for (var i = 0; i < respTracks.length; i++) {
                var rt = respTracks[i];
                if (!rt) continue;
                var matchObj = listItems.find(function(x) { return (x.sessionId === rt.sessionId || !rt.sessionId) && x.trackName === rt.trackName; });
                if (rt.errorCode) {
                  hadMissing = true;
                  if (matchObj) {
                    if (!ssState.sfuTrackFailMap) ssState.sfuTrackFailMap = {};
                    var prevF = ssState.sfuTrackFailMap[matchObj.key] || { count: 0, nextTryAt: 0 };
                    var nextCnt = prevF.count + 1;
                    var backoffArr = [2000, 4000, 6000, 8000];
                    ssState.sfuTrackFailMap[matchObj.key] = { count: nextCnt, nextTryAt: Date.now() + (backoffArr[Math.min(nextCnt - 1, 3)] || 8000) };
                  }
                  continue;
                }
                if (matchObj && rt.mid != null) {
                  if (ssState.sfuTrackFailMap && ssState.sfuTrackFailMap[matchObj.key]) delete ssState.sfuTrackFailMap[matchObj.key];
                  var midStr = String(rt.mid);
                  ssState.sfuMidToPeerId[midStr] = matchObj.peerId;
                  ssState.sfuRemoteSubs[matchObj.peerId] = {
                    sessionId: matchObj.sessionId,
                    trackName: matchObj.trackName,
                    mid: midStr,
                    key: matchObj.key
                  };
                  if (ssState.peers && ssState.peers[matchObj.peerId]) closePeerConnection(matchObj.peerId);
                  addedThisPull.push({ peerId: matchObj.peerId, mid: midStr });
                }
              }
              var renegP = Promise.resolve();
              if (resp.requiresImmediateRenegotiation && resp.sessionDescription && resp.sessionDescription.sdp) {
                var prepB = (pc.signalingState !== "stable") ? pc.setLocalDescription({ type: "rollback" }).catch(function() {}) : Promise.resolve();
                renegP = prepB.then(function() {
                  return pc.setRemoteDescription(new RTCSessionDescription(resp.sessionDescription));
                }).then(function() {
                  return pc.createAnswer();
                }).then(function(ans) {
                  return pc.setLocalDescription(ans);
                }).then(function() {
                  return ssSfuApiCall("/sfu/renegotiate", {
                    sessionId: ssState.sfuSessionId,
                    sessionDescription: { type: "answer", sdp: pc.localDescription.sdp }
                  });
                });
              }
              return renegP.then(function() {
                try {
                  if (pc && typeof pc.getTransceivers === "function") {
                    pc.getTransceivers().forEach(function(trItem) {
                      var midK = (trItem && trItem.mid != null) ? String(trItem.mid) : "";
                      var rpidM = midK ? ssState.sfuMidToPeerId[midK] : "";
                      var rTr = trItem && trItem.receiver && trItem.receiver.track;
                      if (rpidM && rTr && rTr.kind === "audio" && rTr.readyState === "live") {
                        var stM = new MediaStream([rTr]);
                        ssState.remoteStreams[rpidM] = stM;
                        attachRemoteAudioElement(rpidM, stM);
                        if (ssState.isRecording) addClonedTrackToRecBus(rpidM, stM);
                      }
                    });
                  }
                } catch (eBind) {}
                var sIcsNow = (pc && pc.iceConnectionState) || "";
                if (sIcsNow === "connected" || sIcsNow === "completed") {
                  Object.keys(ssState.sfuRemoteSubs || {}).forEach(function(rpidOk) {
                    ssState.peerAudioOk[rpidOk] = true;
                  });
                }
                if (hadMissing && !ssState.sfuRetryPullTimer) {
                  ssState.sfuRetryCount = Math.min(10, (ssState.sfuRetryCount || 0) + 1);
                  var delayMs = Math.min(7500, 1500 * Math.min(5, ssState.sfuRetryCount));
                  ssState.sfuRetryPullTimer = setTimeout(function() {
                    ssState.sfuRetryPullTimer = null;
                    ssSyncSfuTracks();
                  }, delayMs);
                } else if (!hadMissing) {
                  ssState.sfuRetryCount = 0;
                }
              }).catch(function(renegErr) {
                addedThisPull.forEach(function(a) {
                  if (ssState.sfuRemoteSubs[a.peerId] && ssState.sfuRemoteSubs[a.peerId].mid === a.mid) delete ssState.sfuRemoteSubs[a.peerId];
                  if (ssState.sfuMidToPeerId[a.mid] === a.peerId) delete ssState.sfuMidToPeerId[a.mid];
                });
                try { console.warn("SFU Step B renegotiation rolled back:", renegErr && renegErr.message); } catch (eLgB) {}
                if (pc && pc.signalingState !== "stable" && myEpoch === ssState.joinEpoch && ssState.activeRoomId) {
                  ssRebuildSfuSession();
                }
              });
            }).catch(function(batchErr) {
              if (allowSplit && listItems.length > 1) {
                var seqP = Promise.resolve();
                listItems.forEach(function(singleIt) {
                  seqP = seqP.then(function() { return pullListSafely([singleIt], false); });
                });
                return seqP;
              }
              if (listItems.length === 1) {
                var badIt = listItems[0];
                if (!ssState.sfuTrackFailMap) ssState.sfuTrackFailMap = {};
                var prevB = ssState.sfuTrackFailMap[badIt.key] || { count: 0, nextTryAt: 0 };
                ssState.sfuTrackFailMap[badIt.key] = { count: prevB.count + 1, nextTryAt: Date.now() + Math.min(8000, 2200 * (prevB.count + 1)) };
              }
              try { console.warn("SFU single pull isolated:", batchErr && batchErr.message); } catch (eSg) {}
            });
          };
          return pullListSafely(toPull, true);
        });
      });
    });
  }

  function syncWebRTCPeers() {
    if (ssState.acquiringMic) return;
    var desired = {};
    Object.keys(ssState.participants).forEach(function(pid) {
      var p = ssState.participants[pid];
      if (shouldConnectWebRTCWith(p)) {
        desired[pid] = (p.role || "listener") + "|" + (p.mediaSessionId || "");
      }
    });
    Object.keys(ssState.peers).forEach(function(pid) { if (!desired[pid]) closePeerConnection(pid); });
    Object.keys(desired).forEach(function(pid) { ensurePeerConnection(pid, desired[pid]); });
    if (ssState.sfuActive) ssSyncSfuTracks();
  }

  function ssPollRoomStateFromEdgeNow(forceImmediate) {
    if (!ssState.activeRoomId) return;
    var nowP = Date.now();
    if (ssState._roomPollInFlight && (nowP - ssState._roomPollInFlight) < 5000) return;
    var _curLsCnt = Number((ssState.activeRoom && ssState.activeRoom.listenerCount) || 0);
    var _isListenerEng = (ssState.engineMode === "listener");
    var _pollCadenceMs = _isListenerEng
      ? (_curLsCnt >= 500 ? 28000 : (_curLsCnt >= 200 ? 20000 : (_curLsCnt >= 60 ? 12000 : 6000)))
      : 45000;
    if (!forceImmediate && ssState._lastRoomPollAt && (nowP - ssState._lastRoomPollAt) < _pollCadenceMs) return;
    ssState._lastRoomPollAt = nowP;
    ssState._roomPollInFlight = nowP;
    var pollRoomId = ssState.activeRoomId;
    var pollEpoch = ssState.joinEpoch;
    var pidQs = _isListenerEng && ssState.myPeerId ? ("&pid=" + encodeURIComponent(ssState.myPeerId)) : "";
    fetch(ssGetWorkerBaseUrl() + "/sfu/room/state?roomId=" + encodeURIComponent(pollRoomId) + pidQs, { method: "GET" })
      .then(function(rS) { return rS.ok ? rS.json() : null; })
      .then(function(jS) {
        ssState._roomPollInFlight = 0;
        if (!jS || !jS.ok || pollEpoch !== ssState.joinEpoch || ssState.activeRoomId !== pollRoomId) return;
        if (jS.ts) ssSyncServerClock(jS.ts);
        var _pollAgeMs = Date.now() - (ssState.joinedAtMs || 0);
        var _confirmedEnded = (jS.exists === true && (jS.active === false || jS.status === "ended" || jS.endedAt)) || (jS.exists === false && _pollAgeMs > 25000);
        if (jS.kickedPeers && ssState.myPeerId && jS.kickedPeers[ssState.myPeerId] && ssState.myRole !== "host") {
          ssToast("🚫 सूत्रधार ने आपको स्वर-सभा से हटा दिया है");
          leaveSwarSabhaRoom(false);
          return;
        }
        if (jS.muteAllAt && Number(jS.muteAllAt) > (ssState.lastMuteAllAt || 0)) {
          var _eMaTs = Number(jS.muteAllAt);
          ssState.lastMuteAllAt = _eMaTs;
          var _eMaFresh = (_eMaTs > (ssState.joinedAtServerMs || 0)) && (!ssState._lastLocalUnmuteAt || _eMaTs > ssState._lastLocalUnmuteAt);
          var _eMaNotSelf = (!jS.muteAllBy || jS.muteAllBy !== ssState.myPeerId);
          var _eMaTargetMe = (ssState.myRole === "speaker" || ssState.myRole === "cohost" || (ssState.myRole === "host" && !!jS.muteAllByAdmin));
          if (_eMaFresh && _eMaNotSelf && _eMaTargetMe && !ssState.muted) {
            setLocalMicMute(true);
            ssToast(jS.muteAllByAdmin ? "🔇 एडमिन ने मंच के सभी वाचकों को मौन किया है" : "🔇 सूत्रधार ने मंच के सभी वाचकों को मौन किया है");
          }
        }
        if (_confirmedEnded) {
          var wasM = !!ssState.minimized;
          ssMarkRoomEndedPersistent(pollRoomId, Date.now());
          ssState.rooms = (ssState.rooms || []).filter(function(x) { return x && x.id !== pollRoomId; });
          renderSwarSabhaHomeBanner();
          ssToast("🪔 यह स्वर-सभा समाप्त हो चुकी है");
          leaveSwarSabhaRoom(!wasM);
          if (!wasM) { renderSwarSabhaLobby(); kcLoadSwarSabhaArchiveOnDemand(true); }
          return;
        }
        var uiDirtySrv = false;
        if (ssState.activeRoom) {
          if (typeof jS.listenerCount === "number" && jS.listenerCount !== Number(ssState.activeRoom.listenerCount || 0)) {
            ssState.activeRoom.listenerCount = jS.listenerCount;
            uiDirtySrv = true;
          }
          if (Array.isArray(jS.listenersPreview)) ssState.activeRoom.listenersPreview = jS.listenersPreview;
          if (_isListenerEng) {
            if (jS.pinnedText !== undefined && jS.pinnedText !== ssState.activeRoom.pinnedText) {
              ssState.activeRoom.pinnedTitle = jS.pinnedTitle || "";
              ssState.activeRoom.pinnedPoet = jS.pinnedPoet || "";
              ssState.activeRoom.pinnedText = jS.pinnedText || "";
              uiDirtySrv = true;
            }
            if (jS.timerEndAt !== undefined && Number(jS.timerEndAt || 0) !== Number(ssState.activeRoom.timerEndAt || 0)) {
              ssState.activeRoom.timerEndAt = Number(jS.timerEndAt || 0);
              syncRecitationTimerUI();
              uiDirtySrv = true;
            }
            if (jS.allowRequests !== undefined) ssState.activeRoom.allowRequests = jS.allowRequests !== false;
            if (jS.youtubeId !== undefined && String(jS.youtubeId || "") !== String(ssState.activeRoom.youtubeId || "")) {
              ssState.activeRoom.youtubeId = String(jS.youtubeId || "");
              uiDirtySrv = true;
            }
            if (jS.roomMusic !== undefined) {
              var prevMsSig = JSON.stringify(ssState.activeRoom.roomMusic || null);
              var nextMsSig = JSON.stringify(jS.roomMusic || null);
              if (prevMsSig !== nextMsSig) {
                ssState.activeRoom.roomMusic = jS.roomMusic;
                ssApplySyncedRoomMusic(jS.roomMusic);
                uiDirtySrv = true;
              }
            }
            if (Array.isArray(jS.clips)) {
              var prevClSig = JSON.stringify(Array.isArray(ssState.activeRoom.clips) ? ssState.activeRoom.clips : []);
              var nextClSig = JSON.stringify(jS.clips);
              if (nextClSig !== prevClSig) { ssState.activeRoom.clips = jS.clips; uiDirtySrv = true; }
            }
          }
        }
        if (_isListenerEng && Array.isArray(jS.recentDaads) && jS.recentDaads.length) {
          jS.recentDaads.forEach(function(rdE) {
            if (!rdE || !rdE.id || ssState.seenReactIds[rdE.id]) return;
            ssState.seenReactIds[rdE.id] = true;
            if (rdE.kind === "sfx" && rdE.sfxId) ssPlayRealSfxFile(rdE.sfxId, false);
            spawnSwarSabhaDaad(rdE.emoji || "👏", rdE.label || "", rdE.from || "");
          });
        }
        // [v117 SINGLE-SOURCE-OF-TRUTH SHIELD]:
        // Host/Co-Host/Speakers ALREADY have strongly-consistent real-time Firestore `unsubRoom`/`unsubParts`!
        // NEVER let eventually-consistent Cloudflare Edge KV overwrite stageSpeakers, muted icons or SFU track IDs on Speaker Engine!
        if (_isListenerEng && jS.stageSpeakers && typeof jS.stageSpeakers === "object") {
          if (ssState.activeRoom) {
            ssState.activeRoom.stageSpeakers = jS.stageSpeakers;
            if (Array.isArray(jS.cohostPeerIds)) ssState.activeRoom.cohostPeerIds = jS.cohostPeerIds;
          }
          var audioChangedSrv = false;
          var nowSrv = ssServerNow();
          if (!ssState._edgeMissCount) ssState._edgeMissCount = {};
          Object.keys(jS.stageSpeakers).forEach(function(spId) {
            ssState._edgeMissCount[spId] = 0;
            if (spId === ssState.myPeerId) return;
            if ((ssState._explicitLeftIds && ssState._explicitLeftIds[spId]) || (ssState._explicitListenerIds && ssState._explicitListenerIds[spId])) return;
            var sp = jS.stageSpeakers[spId];
            if (!sp || !sp.peerId || sp.present === false) return;
            var hasLiveAudS = !!(ssState.remoteStreams && ssState.remoteStreams[spId]);
            var spMaxAgeS = (sp.role === "host") ? 10800000 : (sp.onPhoneCall ? 600000 : 240000);
            if (!hasLiveAudS && ssIsPeerTrulyStale(spId, sp.lastSeen, spMaxAgeS)) return;
            var cur = ssState.participants[spId];
            // Monotonic timestamp guard: stale Edge KV replica NEVER rolls back newer state or kills a live SFU track!
            if (cur && Number(cur.lastSeen || 0) > 0 && Number(sp.lastSeen || 0) > 0 && Number(sp.lastSeen) < Number(cur.lastSeen)) return;
            var trackChg = !cur || cur.sfuTrackName !== sp.sfuTrackName || cur.sfuSessionId !== sp.sfuSessionId || cur.role !== sp.role;
            var justUnmutedSrv = !!(cur && cur.muted && !sp.muted);
            if (justUnmutedSrv && ssState.sfuTrackFailMap && sp.sfuSessionId && sp.sfuTrackName) {
              delete ssState.sfuTrackFailMap[String(sp.sfuSessionId) + "|" + String(sp.sfuTrackName)];
            }
            var _coArrSrv = Array.isArray(jS.cohostPeerIds) ? jS.cohostPeerIds : [];
            var _coOkSrv = (_coArrSrv.indexOf(spId) !== -1) || Boolean(jS.hostPeerId && sp.cohostApprovedByHostPeerId === jS.hostPeerId);
            if (sp.role === "cohost" && !_coOkSrv) sp = Object.assign({}, sp, { role: "speaker" });
            if (trackChg || !!cur.muted !== !!sp.muted || !!cur.handRaised !== !!sp.handRaised || !!cur.onPhoneCall !== !!sp.onPhoneCall) {
              ssState.participants[spId] = Object.assign({}, cur || {}, sp);
              uiDirtySrv = true;
              if (trackChg || (justUnmutedSrv && (!ssState.sfuRemoteSubs || !ssState.sfuRemoteSubs[spId]))) audioChangedSrv = true;
            }
          });
          // [v94 ANTI-FLICKER SHIELD]
          // 1) Host/Co-Host/Speakers have live strongly-consistent Firestore `unsubParts` — NEVER let eventually-consistent Edge KV delete an active speaker!
          // 2) Listeners only prune a missing speaker if kicked OR (no live WebRTC audio AND missing across 4 consecutive Edge polls)!
          if (_isListenerEng) {
            Object.keys(ssState.participants || {}).forEach(function(exId) {
              if (exId === ssState.myPeerId || jS.stageSpeakers[exId]) { ssState._edgeMissCount[exId] = 0; return; }
              var exP = ssState.participants[exId];
              var exIsSpk = exP && (exP.role === "host" || exP.role === "cohost" || exP.role === "speaker");
              if (!exIsSpk) return;
              var isKickedE = !!(jS.kickedPeers && jS.kickedPeers[exId]);
              var hasLiveTrackE = !!(ssState.remoteStreams && ssState.remoteStreams[exId] && ssState.remoteStreams[exId].active);
              if (isKickedE) {
                delete ssState.participants[exId];
                delete ssState._edgeMissCount[exId];
                uiDirtySrv = true;
                audioChangedSrv = true;
                return;
              }
              if (hasLiveTrackE) { ssState._edgeMissCount[exId] = 0; return; }
              ssState._edgeMissCount[exId] = (ssState._edgeMissCount[exId] || 0) + 1;
              if (ssState._edgeMissCount[exId] >= 4) {
                delete ssState.participants[exId];
                delete ssState._edgeMissCount[exId];
                uiDirtySrv = true;
                audioChangedSrv = true;
              }
            });
          }
          if (audioChangedSrv) syncWebRTCPeers();
        }
        if (uiDirtySrv) renderSwarSabhaRoom();
      }).catch(function() { ssState._roomPollInFlight = 0; });
  }

  function startAudioHealthAndVadLoops() {
    if (ssState.vadTimer) clearInterval(ssState.vadTimer);
    ssState.vadTimer = setInterval(function() {
      if (!ssState.activeRoomId) return;
      var activeMap = {};
      var updateUi = function() {
        var speakingNow = [];
        var parts = ssState.participants || {};
        Object.keys(parts).forEach(function(pid) {
          var p = parts[pid];
          if (!p) return;
          var isSpk = !!activeMap[pid] && !p.muted;
          var tile = document.getElementById("ss-tile-" + pid);
          if (tile) tile.classList.toggle("speaking", isSpk);
          if (isSpk && p.name) speakingNow.push(p.name);
        });
        var remSpkCntV = Object.keys(activeMap).filter(function(kV) { return kV !== ssState.myPeerId && activeMap[kV]; }).length;
        ssState._activeRemoteSpeakingCount = remSpkCntV;
        ssState.anySpeakingNow = speakingNow.length > 0;
        ssSyncSpeakerDuckVolume();
      };
      // Zero-interference native WebRTC getStats() audioLevel across SFU + P2P!
      var pcs = [];
      if (ssState.sfuActive && ssState.sfuPc && ssState.sfuPc.signalingState !== "closed") {
        pcs.push({ kind: "sfu", pc: ssState.sfuPc });
      }
      Object.keys(ssState.peers || {}).forEach(function(rpid) {
        var e = ssState.peers[rpid];
        if (e && e.pc && e.pc.signalingState !== "closed") pcs.push({ kind: "p2p", pid: rpid, pc: e.pc });
      });
      if (!pcs.length) { updateUi(); return; }
      Promise.all(pcs.map(function(item) {
        return item.pc.getStats().then(function(stats) {
          if (!stats) return;
          stats.forEach(function(rep) {
            if (!rep) return;
            var locThr = (!ssIsHeadsetActiveNow() && !ssState.useEarpiece) ? 0.032 : 0.020;
            if (rep.type === "media-source" && rep.kind === "audio" && !ssState.muted && Number(rep.audioLevel || 0) > locThr) {
              activeMap[ssState.myPeerId] = true;
              ssState._localSpeakingUntilMs = Date.now() + 500;
            }
            if (rep.type === "inbound-rtp" && rep.kind === "audio" && Number(rep.audioLevel || 0) > 0.02) {
              var tid = "";
              if (item.kind === "p2p") {
                tid = item.pid;
              } else if (rep.mid != null && ssState.sfuMidToPeerId[String(rep.mid)]) {
                tid = ssState.sfuMidToPeerId[String(rep.mid)];
              } else if (rep.trackIdentifier && item.pc && typeof item.pc.getTransceivers === "function") {
                var trV = item.pc.getTransceivers().find(function(x) { return x && x.receiver && x.receiver.track && x.receiver.track.id === rep.trackIdentifier; });
                if (trV && trV.mid != null && ssState.sfuMidToPeerId[String(trV.mid)]) tid = ssState.sfuMidToPeerId[String(trV.mid)];
              }
              if (tid) activeMap[tid] = true;
            }
          });
        }).catch(function() {});
      })).then(updateUi);
    }, 220);

    if (ssState.healthTimer) clearInterval(ssState.healthTimer);
    ssState.healthTimer = setInterval(function() {
      if (!ssState.activeRoomId) return;
      var now = Date.now();
      // 1. Auto-resume any remote <audio> paused by Android OS (ONLY when NOT on an active GSM cellular call!)
      if (!ssState.speakerAudioMuted && !ssState.onPhoneCall) {
        var pPoolH = document.getElementById("kc-ss24-audio-pool");
        if (pPoolH) {
          pPoolH.querySelectorAll("audio").forEach(function(a) {
            if (a.srcObject && a.paused) a.play().catch(function() {});
          });
        }
      }
      // 2. Auto-recover dead speaker mic track (ONLY after GSM cellular call ends — never steal mic mid-call!)
      var amSpkH = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      if (amSpkH && !ssState.onPhoneCall && !ssState.acquiringMic && ssState.localRawStream) {
        var hasLiveMic = ssState.localRawStream.getAudioTracks && ssState.localRawStream.getAudioTracks().some(function(t) { return t && t.readyState === "live"; });
        if (!hasLiveMic) {
          ssState.localRawStream = null;
          ssState.acquiringMic = true;
          acquireRawMicStream().then(function() {
            ssState.acquiringMic = false;
            if (ssState.sfuActive) ssSyncSfuTracks();
            syncWebRTCPeers();
          }).catch(function() { ssState.acquiringMic = false; });
        }
      }
      // 2B. [v117 SAFE GHOST SWEEP]: Only prune non-host speakers after 240s (>5 missed 45s heartbeats)
      // AND ONLY if they have NO active SFU subscription AND NO live remote audio stream (prevents live speakers vanishing!)
      var _sweptGhost = false;
      var _srvNowSw = ssServerNow();
      Object.keys(ssState.participants || {}).forEach(function(gPid) {
        if (gPid === ssState.myPeerId) return;
        var gp = ssState.participants[gPid];
        if (!gp || (gp.role !== "speaker" && gp.role !== "cohost")) return;
        var hasSubSw = !!(ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[gPid]);
        var hasStmSw = !!(ssState.remoteStreams && ssState.remoteStreams[gPid] && ssState.remoteStreams[gPid].getAudioTracks && ssState.remoteStreams[gPid].getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
        if (hasSubSw || hasStmSw) return;
        var _swLim = gp.onPhoneCall ? 600000 : 240000;
        if (ssIsPeerTrulyStale(gPid, gp.lastSeen, _swLim)) {
          delete ssState.participants[gPid];
          ssDisposeRemoteAudioEl(gPid);
          removeClonedTrackFromRecBus(gPid);
          _sweptGhost = true;
          if (ssState.myRole === "host" && db && ssState.activeRoomId) {
            if (ssState.activeRoom && ssState.activeRoom.stageSpeakers) delete ssState.activeRoom.stageSpeakers[gPid];
            ssSyncRoomMetaToEdge({ removeSpeakerPeerId: gPid });
            if (window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.delete) {
              var _delG = {}; _delG["stageSpeakers." + gPid] = firebase.firestore.FieldValue.delete();
              db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId).update(_delG).catch(function() {});
            }
          }
        }
      });
      if (_sweptGhost) renderSwarSabhaRoom();
      // 2C. [v117 SFU AUDIO SELF-HEALER]: If any subscribed speaker's audio track died/ended or <audio> detached, force immediate clean re-pull!
      if (ssState.sfuActive && ssState.sfuRemoteSubs) {
        var needSfuHeal = false;
        Object.keys(ssState.sfuRemoteSubs).forEach(function(hPid) {
          var stH = ssState.remoteStreams && ssState.remoteStreams[hPid];
          var liveH = !!(stH && stH.getAudioTracks && stH.getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
          if (!liveH) {
            var oldSubH = ssState.sfuRemoteSubs[hPid];
            if (oldSubH && oldSubH.mid) delete ssState.sfuMidToPeerId[String(oldSubH.mid)];
            delete ssState.sfuRemoteSubs[hPid];
            delete ssState.remoteStreams[hPid];
            ssDisposeRemoteAudioEl(hPid);
            needSfuHeal = true;
          } else {
            var elH = document.getElementById("ss-rem-aud-" + hPid);
            if (!elH || elH.srcObject !== stH) attachRemoteAudioElement(hPid, stH);
          }
        });
        if (needSfuHeal) ssSyncSfuTracks();
      }
      // 3. Live Network Reconnection Banner
      var sIcsCheck = (ssState.sfuPc && ssState.sfuPc.iceConnectionState) || "";
      var isNetBad = (typeof navigator !== "undefined" && navigator.onLine === false) || (ssState.sfuActive && (sIcsCheck === "disconnected" || sIcsCheck === "failed"));
      if (isNetBad !== !!ssState.netReconnecting) {
        ssState.netReconnecting = isNetBad;
        var nb = document.getElementById("ss-net-reconn-bar");
        if (nb) nb.style.display = isNetBad ? "flex" : "none";
      }
      if (!ssState.sfuActive && ssState.sfuFailedUntilMs && now >= ssState.sfuFailedUntilMs && (typeof navigator === "undefined" || navigator.onLine !== false)) {
        ssState.sfuFailedUntilMs = 0;
        ssInitSfuSession(ssState.joinEpoch);
      }
      ssPollRoomStateFromEdgeNow(false);
      if (ssState.sfuActive && ssState.sfuPc) {
        var sIcs = ssState.sfuPc.iceConnectionState || "";
        if (sIcs === "new" || sIcs === "connected" || sIcs === "completed") {
          if (sIcs === "connected" || sIcs === "completed") {
            ssState.sfuDisconnectedSince = 0;
            ssState.sfuCheckingSince = 0;
          }
          // Self-heal BOTH local speaker publish (if missed/retried) AND any eligible remote SFU speaker (even while ICE is still "new"!)
          var amSpkHt = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
          var hasLiveLocHt = !!(amSpkHt && ssState.localRawStream && ssState.localRawStream.getAudioTracks && ssState.localRawStream.getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
          var needsPub = !!(hasLiveLocHt && !ssState.sfuLocalPublished && !ssState.acquiringMic);
          var mergedSpk = Object.assign({}, (ssState.activeRoom && ssState.activeRoom.stageSpeakers) || {}, ssState.participants || {});
          var needsPull = Object.keys(mergedSpk).some(function(k) {
            var p = mergedSpk[k];
            if (!p || k === ssState.myPeerId || !(p.role === "host" || p.role === "cohost" || p.role === "speaker") || !p.sfuActive || !p.sfuSessionId || !p.sfuTrackName) return false;
            var fkH = String(p.sfuSessionId) + "|" + String(p.sfuTrackName);
            if (ssState.sfuRemoteSubs[k] && ssState.sfuRemoteSubs[k].key === fkH) return false;
            var feH = ssState.sfuTrackFailMap && ssState.sfuTrackFailMap[fkH];
            if (feH && now < feH.nextTryAt) return false;
            return true;
          });
          if (needsPub || needsPull) ssSyncSfuTracks();
        } else if (sIcs === "checking") {
          if (!ssState.sfuCheckingSince) ssState.sfuCheckingSince = now;
          var hasAnyTracks = ssState.sfuLocalPublished || Object.keys(ssState.sfuRemoteSubs || {}).length > 0;
          if (hasAnyTracks && (now - ssState.sfuCheckingSince) > 14000) {
            ssRebuildSfuSession();
          }
        } else if (sIcs === "disconnected" || sIcs === "failed" || sIcs === "closed") {
          if (!ssState.sfuDisconnectedSince) ssState.sfuDisconnectedSince = now;
          if ((now - ssState.sfuDisconnectedSince) > 8000 || sIcs === "closed") {
            ssRebuildSfuSession();
          }
        }
      }
      Object.keys(ssState.peers).forEach(function(pid) {
        var e = ssState.peers[pid];
        if (!e || !e.pc) return;
        var ics = e.pc.iceConnectionState || "";
        if (ics === "connected" || ics === "completed") {
          e.disconnectedSince = 0;
          if (ssState.remoteStreams[pid]) attachRemoteAudioElement(pid, ssState.remoteStreams[pid]);
          return;
        }
        if (ics === "disconnected" || ics === "failed" || ics === "closed") {
          if (!e.disconnectedSince) e.disconnectedSince = now;
          // After 8s of stuck disconnected/failed peer (e.g. 1-hour NAT/TURN expiry), rebuild fresh PeerConnection!
          if ((now - e.disconnectedSince) > 8000 || ics === "closed") {
            var pMeta = ssState.participants && ssState.participants[pid];
            closePeerConnection(pid);
            if (pMeta && shouldConnectWebRTCWith(pMeta)) {
              ensurePeerConnection(pid, (pMeta.role || "listener") + "|" + (pMeta.mediaSessionId || ""));
            }
            return;
          }
        }
        if (!e.makingOffer && (now - (e.lastOfferSentAt || 0) > 4500)) {
          ssRequestOrSendOffer(pid, ics === "failed" || ics === "disconnected");
        }
      });
    }, 3000);
  }

  // ==================== 4. LIVE ROOMS + ARCHIVE SYNC, HOME BANNER & LOBBY ====================
  var SS_SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  var SS_ONE_DAY_MS = 24 * 60 * 60 * 1000;

  function ssAcquireWakeLockAndMediaSession(roomData) {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request && !ssState.wakeLock) {
        navigator.wakeLock.request("screen").then(function(wl) {
          ssState.wakeLock = wl;
          wl.addEventListener("release", function() { ssState.wakeLock = null; });
        }).catch(function() {});
      }
    } catch (e) {}
    try {
      if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: (roomData && roomData.title) || "काव्य चौपाल — सजीव स्वर-सभा",
          artist: (roomData && roomData.hostName) ? ("सूत्रधार: " + roomData.hostName) : "काव्य चौपाल",
          album: "सजीव स्वर-सभा",
          artwork: [{ src: "./icon-512.png", sizes: "512x512", type: "image/png" }]
        });
        navigator.mediaSession.playbackState = "playing";
        navigator.mediaSession.setActionHandler("play", function() { window.ssUnlockAllRemoteAudio(); });
        navigator.mediaSession.setActionHandler("pause", function() {
          if (!ssState.speakerAudioMuted) window.ssToggleSpeakerAudio();
        });
      }
    } catch (eMs) {}
  }

  function ssReleaseWakeLockAndMediaSession() {
    try {
      if (ssState.wakeLock) { ssState.wakeLock.release().catch(function() {}); ssState.wakeLock = null; }
    } catch (e) {}
    try {
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "none";
    } catch (eMs2) {}
  }


  // [v107] Unified Native Android GSM / Cellular Phone Call Interruption & Seamless Recovery Handler
  window.kcOnNativePhoneCallState = function(onPhoneCall) {
    var activeCall = !!onPhoneCall;
    if (ssState.activeRoomId) {
      ssState.onPhoneCall = activeCall;
      var amSpkG = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      if (activeCall) {
        if (amSpkG && !ssState.muted) {
          ssState._wasUnmutedBeforePhoneCall = true;
          setLocalMicMute(true);
        }
        ssPauseResumeRemoteAudioPool(true);
        try {
          var bgG = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
          if (bgG && !bgG.paused) bgG.volume = 0;
        } catch (eBgG) {}
        if (ssState.participants && ssState.participants[ssState.myPeerId]) {
          ssState.participants[ssState.myPeerId].onPhoneCall = true;
          ssState.participants[ssState.myPeerId].muted = true;
        }
        if (amSpkG && db && ssState.myPeerId) {
          db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
            .collection("participants").doc(ssState.myPeerId)
            .set({ onPhoneCall: true, muted: true, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
          ssPublishSelfToStageSpeakersMap(false);
        }
        renderSwarSabhaRoom();
      } else {
        if (ssState.participants && ssState.participants[ssState.myPeerId]) {
          ssState.participants[ssState.myPeerId].onPhoneCall = false;
        }
        if (amSpkG && db && ssState.myPeerId) {
          db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
            .collection("participants").doc(ssState.myPeerId)
            .set({ onPhoneCall: false, present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
          ssPublishSelfToStageSpeakersMap(false);
        }
        // [v118 X-SPACES GSM CALL RECOVERY]:
        // Android MODE_IN_CALL invalidates existing WebView AudioTracks! We MUST re-assert audio routing,
        // destroy & REBUILD remote <audio> elements, verify SFU ICE/tracks, and recover mic cleanly!
        try {
          if (amSpkG) {
            if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") {
              window.KCAndroidAudio.enterCallAudioMode(!ssState.useEarpiece);
            }
          } else {
            if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") {
              window.KCAndroidAudio.exitCallAudioMode();
            }
          }
        } catch (eRtG) {}
        var recoverRemoteAudioAfterGsm = function() {
          if (!ssState.activeRoomId || ssState.onPhoneCall) return;
          ssRebuildRemoteAudioPoolInCurrentMode();
          window.ssUnlockAllRemoteAudio();
          ssSyncSpeakerDuckVolume();
          ssApplyDynamicRoomMusicVolume();
          // If SFU ICE dropped or remote audio tracks died during GSM call, rebuild SFU immediately!
          if (ssState.sfuActive && ssState.sfuPc) {
            var icsG = ssState.sfuPc.iceConnectionState || "";
            var anyDeadRemG = Object.keys(ssState.sfuRemoteSubs || {}).some(function(rG) {
              var sG = ssState.remoteStreams && ssState.remoteStreams[rG];
              return !(sG && sG.getAudioTracks && sG.getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
            });
            if (icsG === "failed" || icsG === "disconnected" || icsG === "closed" || anyDeadRemG) {
              ssRebuildSfuSession();
            } else {
              ssSyncSfuTracks();
            }
          }
        };
        setTimeout(recoverRemoteAudioAfterGsm, 260);
        setTimeout(function() {
          if (!ssState.activeRoomId || ssState.onPhoneCall) return;
          ssRebuildRemoteAudioPoolInCurrentMode();
          window.ssUnlockAllRemoteAudio();
        }, 950);
        if (amSpkG && !ssState.acquiringMic) {
          var micOkG = !!(ssState.localRawStream && ssState.localRawStream.getAudioTracks && ssState.localRawStream.getAudioTracks().some(function(t) { return t && t.readyState === "live" && !t.muted; }));
          if (!micOkG) {
            ssState.localRawStream = null;
            ssState.acquiringMic = true;
            acquireRawMicStream().then(function() {
              ssState.acquiringMic = false;
              setLocalMicMute(true);
              if (ssState.sfuActive) ssSyncSfuTracks();
              syncWebRTCPeers();
            }).catch(function() { ssState.acquiringMic = false; });
          }
        }
        ssToast("📞 फ़ोन कॉल समाप्त — सभा की आवाज़ पुनः चालू है (माइक सुरक्षित रूप से बन्द है, बोलने हेतु खोलें)");
        renderSwarSabhaRoom();
      }
    }
    try {
      var csG = window.chaupalSocialState;
      if (csG && csG.activeCallSession && csG.activeCallSession.roomId) {
        if (activeCall) {
          if (typeof window.isAudioMuted !== "undefined" && !window.isAudioMuted && typeof window.toggleCallAudioMute === "function") {
            window.toggleCallAudioMute();
          }
          document.querySelectorAll("audio[id^='remote-rtc-audio-']").forEach(function(aEl) {
            try { aEl.muted = true; aEl.pause(); } catch (eM1) {}
          });
        } else {
          document.querySelectorAll("audio[id^='remote-rtc-audio-']").forEach(function(aEl) {
            try { aEl.muted = false; aEl.volume = 1.0; if (aEl.paused) aEl.play().catch(function() {}); } catch (eM2) {}
          });
          if (typeof window.showToast === "function") window.showToast("📞 फ़ोन कॉल समाप्त — आप पुनः कॉन्फ़्रेंस कॉल में हैं (माइक बन्द है)");
        }
      }
    } catch (eConfG) {}
  };

  document.addEventListener("visibilitychange", function() {
    if (!ssState.activeRoomId || document.visibilityState !== "visible") return;
    ssAcquireWakeLockAndMediaSession(ssState.activeRoom);
    ssPollRoomStateFromEdgeNow(true);
    if (!ssState.onPhoneCall) window.ssUnlockAllRemoteAudio();
    if (ssState.recAudioCtx && ssState.recAudioCtx.state === "suspended") {
      ssState.recAudioCtx.resume().catch(function() {});
    }
    // ZERO-LISTENER-WRITE RULE: Only Stage Speakers touch Firestore participants on app resume (Listeners use Edge!)
    var amSpkVis = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    if (amSpkVis && db && ssState.activeRoomId && ssState.myPeerId) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("participants").doc(ssState.myPeerId)
        .set({ lastSeen: ssServerNow(), present: true, leftAt: 0, muted: ssState.muted }, { merge: true }).catch(function() {});
    }
  });

  window.ssRefreshLiveRoomsNow = function() {
    var applyRooms = function(rawList) {
      var liveNow = [], tNow = Date.now();
      (rawList || []).forEach(function(d) {
        if (!d || !d.id || ssState.endedRoomIds[d.id]) return;
        if (d.active === true && !d.endedAt && d.status !== "ended" && (!d.updatedAt || (tNow - Number(d.updatedAt) < 10800000))) {
          liveNow.push(d);
        }
      });
      liveNow.sort(function(a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
      ssState.rooms = liveNow;
      renderSwarSabhaHomeBanner();
      var ov = document.getElementById("kc-ss24-overlay");
      if (ov && ov.classList.contains("open") && !ssState.activeRoomId && !window.__KC_SS_ACTIVE_ROOM_ID__) renderSwarSabhaLobby();
    };
    // Hit 12s Cloudflare Edge Cache first (scales to 10,000+ viewers with near-zero Firestore reads!)
    fetch(ssGetWorkerBaseUrl() + "/swarsabha/lobby?fresh=1", { method: "GET", cache: "no-store" })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(j) {
        if (j && j.ok && Array.isArray(j.rooms)) {
          if (j.ts) ssSyncServerClock(j.ts);
          ssState._kvLobbyRooms = { list: j.rooms.slice(), ts: Date.now() };
          applyRooms(j.rooms);
          return;
        }
        throw new Error("edge_lobby_fallback");
      })
      .catch(function() {
        if (!db || typeof ROOT_COL === "undefined") return;
        db.collection(ROOT_COL).doc(SS_COL).collection("items").where("active", "==", true).get().then(function(snap) {
          var arr = [];
          snap.forEach(function(doc) { arr.push(Object.assign({ id: doc.id }, doc.data() || {})); });
          applyRooms(arr);
        }).catch(function() {});
      });
  };

  function ssMarkRoomEndedPersistent(roomId, ts) {
    if (!roomId) return;
    ssState.endedRoomIds[roomId] = Number(ts || Date.now());
    try { localStorage.setItem("kc_ss_ended_rooms_v1", JSON.stringify(ssState.endedRoomIds)); } catch (e) {}
  }

  function ssWriteRoomEndedReliable(roomDocRef, patchObj, triesLeft) {
    if (!roomDocRef) return Promise.resolve();
    var left = typeof triesLeft === "number" ? triesLeft : 3;
    return roomDocRef.set(patchObj, { merge: true }).catch(function() {
      if (left <= 1) return;
      return new Promise(function(res) { setTimeout(res, 1500); }).then(function() {
        return ssWriteRoomEndedReliable(roomDocRef, patchObj, left - 1);
      });
    });
  }

  function initSwarSabhaRoomsSync() {
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/status", { method: "GET" }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if (j && j.ts) ssSyncServerClock(j.ts); }).catch(function(){});
    } catch (eCk) {}
    if (!db) return;
    window.__KC_GLOBAL_UNSUBS__ = window.__KC_GLOBAL_UNSUBS__ || [];
    var _unsubRooms = db.collection(ROOT_COL).doc(SS_COL).collection("items").where("active", "==", true).onSnapshot(function(snap) {
      var activeList = [];
      var now = Date.now();
      snap.forEach(function(doc) {
        var d = Object.assign({ id: doc.id }, doc.data() || {});
        if (ssState.endedRoomIds[d.id]) return;
        if (d.active === true && !d.endedAt && d.status !== "ended" && (!d.updatedAt || (now - Number(d.updatedAt) < 10800000))) {
          activeList.push(d);
        }
      });
      if (ssState._justCreatedRoom && ssState._justCreatedRoom.doc && (now - ssState._justCreatedRoom.ts) < 90000) {
        var jc = ssState._justCreatedRoom.doc;
        if (!ssState.endedRoomIds[jc.id] && !activeList.some(function(x) { return x && x.id === jc.id; })) {
          activeList.push(jc);
        }
      }
      // Explicitly prune any room that Firestore just reported as "removed" (ended) so ended rooms disappear at 0ms!
      var removedIdsNow = {};
      try {
        if (typeof snap.docChanges === "function") {
          snap.docChanges().forEach(function(chg) {
            if (chg && chg.type === "removed" && chg.doc && chg.doc.id) {
              removedIdsNow[chg.doc.id] = true;
            }
          });
        }
      } catch (eRmC) {}
      if (ssState._kvLobbyRooms && Array.isArray(ssState._kvLobbyRooms.list)) {
        if (Object.keys(removedIdsNow).length) {
          ssState._kvLobbyRooms.list = ssState._kvLobbyRooms.list.filter(function(kr) { return kr && kr.id && !removedIdsNow[kr.id]; });
        }
        var isFromCache = !!(snap.metadata && snap.metadata.fromCache);
        if ((isFromCache || !Object.keys(removedIdsNow).length) && (now - ssState._kvLobbyRooms.ts) < 25000) {
          ssState._kvLobbyRooms.list.forEach(function(kr) {
            if (kr && kr.id && kr.active === true && !kr.endedAt && !removedIdsNow[kr.id] && !ssState.endedRoomIds[kr.id] && !activeList.some(function(x) { return x && x.id === kr.id; })) {
              activeList.push(kr);
            }
          });
        }
      }
      activeList.sort(function(a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
      ssState.rooms = activeList;

      renderSwarSabhaHomeBanner();
      var ov = document.getElementById("kc-ss24-overlay");
      if (ov && ov.classList.contains("open") && !ssState.activeRoomId && !window.__KC_SS_ACTIVE_ROOM_ID__) renderSwarSabhaLobby();
    }, function() {});
    window.__KC_GLOBAL_UNSUBS__.push(_unsubRooms);
    window.addEventListener("online", function() {
      setTimeout(window.ssRefreshLiveRoomsNow, 600);
      if (ssState.activeRoomId) {
        ssState._lastRoomPollAt = 0;
        var rIdOn = ssState.activeRoomId;
        var mPidOn = ssState.myPeerId;
        if (db && mPidOn) {
          db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(rIdOn)
            .collection("participants").doc(mPidOn)
            .set({ present: true, leftAt: 0, lastSeen: ssServerNow(), role: ssState.myRole, muted: ssState.muted }, { merge: true }).catch(function() {});
          if (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker") {
            ssPublishSelfToStageSpeakersMap(false);
          }
        }
        var curIcs = (ssState.sfuPc && ssState.sfuPc.iceConnectionState) || "";
        if (!ssState.sfuActive || curIcs !== "connected") {
          ssState.sfuFailedUntilMs = 0;
          ssRebuildSfuSession();
        }
        ssToast("🟢 नेटवर्क पुनः जुड़ा — आपकी आवाज़ व मंच पुनः सजीव ✓");
      }
    });
    /* Unified visibilitychange handled cleanly above (no duplicate audio unlock) */
    window.addEventListener("pagehide", function() {
      if (ssState.activeRoomId && ssState.myPeerId) {
        try {
          var payloadL = JSON.stringify({ roomId: ssState.activeRoomId, peerId: ssState.myPeerId });
          if (navigator.sendBeacon) navigator.sendBeacon(ssGetWorkerBaseUrl() + "/sfu/room/leave", new Blob([payloadL], { type: "text/plain" }));
        } catch (eLv) {}
      }
    });
  }

  function renderSwarSabhaHomeBanner() {
    var box = document.getElementById("kc-swarsabha-live-banner");
    if (!box) return;
    var cleanRooms = (ssState.rooms || []).filter(function(rm) {
      return rm && rm.id && rm.active === true && !rm.endedAt && rm.status !== "ended" && !ssState.endedRoomIds[rm.id];
    });
    if (!cleanRooms.length) { box.innerHTML = ""; return; }
    var r = cleanRooms[0];
    var me = ssGetMyIdentity();
    var amHost = ssIsUserHostOfRoom(r, me);
    box.innerHTML =
      '<div class="ss-live-home-strip" onclick="joinSwarSabhaRoom(kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">' +
        '<div style="flex:1; min-width:190px;">' +
          '<div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:3px;">' +
            '<span class="ss-live-pulse"><span class="ss-live-dot"></span>स्वर-सभा सजीव है</span>' +
            (r.recordingEnabled ? '<span class="ss-rec-pill">⏺️ REC</span>' : '') +
            '<span style="font-size:11px; color:#FCE49C; font-weight:700;">' + (r.youtubeId ? "🌐 महा-सभा" : "🎙️ सजीव स्वर-सभा") + '</span>' +
          '</div>' +
          '<div class="font-royal" style="font-size:18px; color:#FFE8A3;">🪔 ' + ssEsc(r.title || "काव्य चौपाल स्वर-सभा") + '</div>' +
          '<div style="font-size:12px; color:rgba(255,249,236,0.88);">सूत्रधार: ' + ssEsc(r.hostName || "काव्य चौपाल") + '</div>' +
        '</div>' +
        '<button type="button" class="action-btn gold" style="padding:8px 14px; font-size:12.5px;">' + (amHost ? "👑 सूत्रधार जुड़ें →" : "🎧 सभा में जुड़ें →") + '</button>' +
      '</div>';
  }

  var _kcSsArchiveFetchedAt = 0;
  var _kcSsRetentionRanAt = 0;

  function kcFormatArchiveExpiryMeta(ar) {
    var baseTs = Number(ar.endedAt || ar.createdAt || 0);
    if (!baseTs) return { expAt: 0, remMs: 0, label: "", urgent: false, expired: false };
    var expAt = Number(ar.audioExpiresAt || (baseTs + SS_SEVEN_DAYS_MS));
    var remMs = expAt - Date.now();
    if (remMs <= 0) return { expAt: expAt, remMs: 0, label: "अवधि समाप्त (हटाई जा रही है)", urgent: true, expired: true };
    var hrs = Math.ceil(remMs / 3600000);
    if (hrs <= 24) return { expAt: expAt, remMs: remMs, label: "⚠️ केवल " + hrs + " घंटे शेष — अभी डाउनलोड करें!", urgent: true, expired: false };
    var days = Math.ceil(remMs / 86400000);
    return { expAt: expAt, remMs: remMs, label: "⏳ " + days + " दिन शेष (7-दिवसीय संग्रह)", urgent: false, expired: false };
  }

  function kcCheckSwarSabhaArchiveRetention(endedList) {
    if (!db || !Array.isArray(endedList) || !endedList.length) return;
    var nowMs = Date.now();
    if (_kcSsRetentionRanAt && (nowMs - _kcSsRetentionRanAt) < 120000) return;
    var me = ssGetMyIdentity();
    var isAdm = ssIsAppAdmin();
    if (!me.email && !isAdm) return;
    _kcSsRetentionRanAt = nowMs;

    var needsServerSweep = false;
    endedList.forEach(function(ar) {
      if (!ar || !ar.id) return;
      var hasRec = !!(ar.hasRecording || ar.audioUrl || ar.audioChunkCount > 0);
      if (!hasRec || ar.audioExpiredDeletedAt) return;
      var meta = kcFormatArchiveExpiryMeta(ar);
      var canManage = isAdm || ssIsUserHostOfRoom(ar, me);

      if (!meta.expired && meta.remMs <= SS_ONE_DAY_MS && !ar.audioWarningSent && canManage) {
        ar.audioWarningSent = true;
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ar.id).set({
          audioWarningSent: true,
          audioWarningSentAt: nowMs,
          audioExpiresAt: meta.expAt
        }, { merge: true }).catch(function() {});
        if (typeof pushNotification === "function") {
          var targetEm = String(ar.hostEmail || "").toLowerCase().trim();
          pushNotification(
            "⏳ स्वर-सभा रिकॉर्डिंग 24 घंटे में स्वतः हटेगी",
            "“" + (ar.title || "स्वर-सभा") + "” की ऑडियो रिकॉर्डिंग 7 दिन पूरे होने पर कल हट जाएगी — अभी टैप कर डाउनलोड कर लें।",
            "swar_sabha_archive",
            ar.id,
            targetEm
          );
        }
      }

      if (meta.expired && canManage) {
        needsServerSweep = true;
        ar.hasRecording = false;
        ar.audioUrl = "";
        ar.audioChunkCount = 0;
        ar.audioExpiredDeletedAt = nowMs;
        deleteSsRecFromDB(ar.id);
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ar.id).set({
          hasRecording: false,
          audioUrl: "",
          audioChunkCount: 0,
          audioExpiredDeletedAt: nowMs
        }, { merge: true }).catch(function() {});
        db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(ar.id).get().then(function(sn) {
          if (sn && !sn.empty) sn.docs.forEach(function(d) { d.ref.delete().catch(function() {}); });
        }).catch(function() {});
      }
    });

    if (needsServerSweep && typeof fetch === "function") {
      try {
        var base = ((window.state && state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
        fetch(base + "/swarsabha/cleanup-expired", { method: "POST" }).catch(function() {});
      } catch (eSw) {}
    }
  }

  function kcLoadSwarSabhaArchiveOnDemand(forceNow) {
    if (!db || typeof ROOT_COL === "undefined") return;
    var nowMs = Date.now();
    if (!forceNow && _kcSsArchiveFetchedAt && (nowMs - _kcSsArchiveFetchedAt) < 90000) return;
    _kcSsArchiveFetchedAt = nowMs;
    db.collection(ROOT_COL).doc(SS_COL).collection("items").where("active", "==", false).limit(25).get().then(function(snap) {
      var ended = [];
      snap.forEach(function(doc) {
        var d = Object.assign({ id: doc.id }, doc.data() || {});
        if (d.active === false || d.endedAt) ended.push(d);
      });
      ended.sort(function(a, b) { return Number(b.endedAt || b.createdAt || 0) - Number(a.endedAt || a.createdAt || 0); });
      ssState.archivedRooms = ended.slice(0, 25);
      kcCheckSwarSabhaArchiveRetention(ssState.archivedRooms);
      var ov = document.getElementById("kc-ss24-overlay");
      if (ov && ov.classList.contains("open") && !ssState.activeRoomId) renderSwarSabhaLobby();
    }).catch(function() {});
  }

  window.openSwarSabhaLobby = function(focusSection) {
    try { if (typeof window.kcStopIdleStudioIfAway === "function") window.kcStopIdleStudioIfAway(); } catch (eStC) {}
    ensureSwarSabhaDOM();
    var ov = document.getElementById("kc-ss24-overlay");
    ov.classList.add("open");
    ov.classList.remove("minimized");
    ssState.minimized = false;
    if (ssState.activeRoomId) renderSwarSabhaRoom();
    else {
      ssState._forceLobbyRerender = true;
      renderSwarSabhaLobby();
      kcLoadSwarSabhaArchiveOnDemand(focusSection === "archive");
      window.ssRefreshLiveRoomsNow();
      if (focusSection === "archive") {
        setTimeout(function() {
          var arEl = document.getElementById("ss24-archive-section");
          if (arEl && arEl.scrollIntoView) arEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 260);
      }
    }
  };

  window.kcPauseOtherReplayAudios = function(activeEl) {
    try {
      document.querySelectorAll("audio.ss-replay-audio").forEach(function(a) {
        if (a !== activeEl && !a.paused) { try { a.pause(); } catch (e) {} }
      });
    } catch (eAll) {}
  };

  function renderSwarSabhaLobby() {
    var body = document.getElementById("ss24-body");
    var dock = document.getElementById("ss24-footer-dock");
    var drawer = document.getElementById("ss24-drawer");
    var livePill = document.getElementById("ss24-hdr-live-pill");
    var recPill = document.getElementById("ss24-hdr-rec-pill");
    var sub = document.getElementById("ss24-hdr-sub");
    var hdrBtns = document.getElementById("ss24-hdr-btns-wrap");
    if (dock) dock.style.display = "none";
    if (drawer) drawer.classList.remove("open");
    if (livePill) livePill.style.display = "none";
    var sfuPillL = document.getElementById("ss24-sfu-pill");
    if (sfuPillL) sfuPillL.style.display = "none";
    if (recPill) recPill.style.display = "none";
    if (sub) sub.textContent = "काव्य चौपाल का सजीव काव्य ऑडियो मंच • रिकॉर्डिंग, रिप्ले व डाउनलोड सहित";
    if (hdrBtns) {
      var _lHdr = '<button type="button" id="ss24-close-btn" class="ss-hdr-pill danger" onclick="ssCloseOrLeave()">✕ बंद करें</button>';
      if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(hdrBtns, _lHdr);
      else hdrBtns.innerHTML = _lHdr;
    }

    var me = ssGetMyIdentity();
    var canAdminEnd = ssIsAppAdmin();

    var justEndedHtml = "";
    if (ssState.lastEndedReplay) {
      var lr = ssState.lastEndedReplay;
      justEndedHtml =
        '<div class="ss-mandap-card" style="border:2px solid #FDE047; background:rgba(123,22,32,0.45);">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">' +
            '<strong style="font-size:15px; color:#FEF08A;">🎉 स्वर-सभा रिकॉर्डिंग तैयार! (' + ssFmtSec(lr.durSec) + ')</strong>' +
            '<button type="button" class="ss-hdr-pill" onclick="ssDismissJustEndedReplay()">✕</button>' +
          '</div>' +
          '<div style="font-size:12.5px; color:#FFF9EC; margin-bottom:6px;">🪔 ' + ssEsc(lr.title) + '</div>' +
          (lr.blobUrl ? '<audio class="ss-replay-audio" controls onplay="kcPauseOtherReplayAudios(this)" src="' + ssEsc(lr.blobUrl) + '"></audio>' : '') +
          '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:9px;">' +
            '<button type="button" class="ss-hdr-pill gold" onclick="ssDownloadArchiveById(kcSafeDec(\'' + kcSafeArg(lr.roomId) + '\'))">⬇️ ऑडियो डाउनलोड करें</button>' +
            '<button type="button" class="ss-hdr-pill" style="background:rgba(21,128,61,0.55); border-color:#86EFAC;" onclick="ssShareSpaceLink(kcSafeDec(\'' + kcSafeArg(lr.title || '') + '\'), kcSafeDec(\'' + kcSafeArg(lr.hostName || '') + '\'), true)">📲 WhatsApp शेयर</button>' +
          '</div>' +
        '</div>';
    }

    var roomsHTML = ssState.rooms.length
      ? ssState.rooms.map(function(r) {
          var isOwnerOrAdm = ssIsExactRoomCreator(r, me);
          return '<div class="ss-archive-card" style="border-color:#F7DC8B;">' +
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
              '<div style="flex:1; min-width:170px; cursor:pointer;" onclick="joinSwarSabhaRoom(kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">' +
                '<div style="display:flex; align-items:center; gap:6px; margin-bottom:4px; flex-wrap:wrap;">' +
                  '<span class="ss-live-pulse"><span class="ss-live-dot"></span>सजीव</span>' +
                  (r.recordingEnabled ? '<span class="ss-rec-pill">⏺️ REC</span>' : '') +
                '</div>' +
                '<div class="font-royal" style="font-size:18px; color:#FCE49C;">🪔 ' + ssEsc(r.title) + '</div>' +
                '<div style="font-size:12px; color:rgba(255,249,236,0.85);">सूत्रधार: ' + ssEsc(r.hostName) + (r.createdAt && typeof window.kcFormatDateTime === "function" ? (' • 🕒 आरम्भ: ' + ssEsc(window.kcFormatDateTime(r.createdAt, true))) : '') + '</div>' +
              '</div>' +
              '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                (function() {
                  var wasJustLeft = !!(ssState.lastLeftRoom && ssState.lastLeftRoom.id === r.id);
                  var btnLbl = ssIsUserHostOfRoom(r, me) ? "👑 मंच खोलें" : (wasJustLeft ? "🔄 पुनः जुड़ें" : "🎧 जुड़ें");
                  return '<button type="button" class="action-btn gold" style="padding:7px 13px; font-size:12px;" onclick="joinSwarSabhaRoom(kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">' + btnLbl + '</button>';
                })() +
                '<button type="button" class="ss-hdr-pill" style="background:rgba(21,128,61,0.5); border-color:#86EFAC;" onclick="ssShareSpaceLink(kcSafeDec(\'' + kcSafeArg(r.title || '') + '\'), kcSafeDec(\'' + kcSafeArg(r.hostName || '') + '\'), false, kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">📲 शेयर</button>' +
                (isOwnerOrAdm ? '<button type="button" class="ss-hdr-pill danger" onclick="ssForceEndRoomFromLobby(kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">⏹️ समाप्त</button>' : '') +
              '</div>' +
            '</div>' +
          '</div>';
        }).join("")
      : '<div style="text-align:center; padding:14px 8px; font-size:12.5px; color:rgba(255,249,236,0.82);">अभी कोई स्वर-सभा सजीव नहीं है — नीचे से नई स्वर-सभा आरम्भ करें 🪔</div>';

    var archiveHTML = ssState.archivedRooms.length
      ? ssState.archivedRooms.map(function(ar) {
          var rawDurMins = (ar.endedAt && ar.createdAt) ? Math.max(1, Math.round((ar.endedAt - ar.createdAt) / 60000)) : 0;
          var durTxt = ar.audioDurationSec
            ? ssFmtSec(ar.audioDurationSec)
            : (rawDurMins > 0 && rawDurMins <= 240 ? (rawDurMins + " मिनट") : "सम्पन्न सभा");
          var canDel = ssCanDeleteArchive(ar, me) || canAdminEnd;
          var clipsArr = (!ar.audioExpiredDeletedAt && Array.isArray(ar.clips)) ? ar.clips.filter(function(c) { return c && c.clipId; }) : [];
          var hasRec = !!(!ar.audioExpiredDeletedAt && (ar.hasRecording || ar.audioUrl || ar.audioChunkCount > 0 || ssState.replayUrlsById[ar.id] || clipsArr.length > 0));
          var clipsHtml = clipsArr.length
            ? ('<div style="margin-top:8px; padding-top:7px; border-top:1px dashed rgba(247,220,139,0.28);">' +
                '<div style="font-size:11px; font-weight:800; color:#FDE047; margin-bottom:5px;">🎙️ रिकॉर्ड किए गए काव्यपाठ (' + clipsArr.length + '):</div>' +
                clipsArr.map(function(cl) {
                  var cPlayUrl = ssState.replayUrlsById[cl.clipId] || "";
                  return '<div style="padding:6px 8px; border-radius:10px; background:rgba(255,255,255,0.06); margin-bottom:5px;">' +
                    '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
                      '<span style="font-size:12px; font-weight:700; color:#FFF9EC;">🎵 ' + ssEsc(cl.title || "काव्यपाठ") + '</span>' +
                      '<div style="display:flex; gap:4px;">' +
                        '<button type="button" class="ss-hdr-pill gold" style="padding:3px 8px; font-size:11px;" onclick="ssPlayClipById(kcSafeDec(\'' + kcSafeArg(ar.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">▶️ सुनें</button>' +
                        '<button type="button" class="ss-hdr-pill" style="padding:3px 8px; font-size:11px;" onclick="ssDownloadClipById(kcSafeDec(\'' + kcSafeArg(ar.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">⬇️</button>' +
                        (canDel ? '<button type="button" class="ss-hdr-pill danger" style="padding:3px 7px; font-size:11px;" onclick="ssDeleteClipById(kcSafeDec(\'' + kcSafeArg(ar.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">🗑️</button>' : '') +
                      '</div>' +
                    '</div>' +
                    (cPlayUrl ? '<audio class="ss-replay-audio" controls onplay="kcPauseOtherReplayAudios(this)" src="' + ssEsc(cPlayUrl) + '" style="margin-top:5px;"></audio>' : '') +
                  '</div>';
                }).join("") +
              '</div>')
            : '';
          var isShownInJustEnded = !!(ssState.lastEndedReplay && ssState.lastEndedReplay.roomId === ar.id && ssState.lastEndedReplay.blobUrl);
          var activeAudioUrl = isShownInJustEnded ? "" : (ssState.replayUrlsById[ar.id] || "");
          var expMeta = hasRec ? kcFormatArchiveExpiryMeta(ar) : null;
          var syncSt = ssState.cloudSyncStatusById[ar.id] || (ar.audioUrl || ar.audioChunkCount > 0 ? "☁️ क्लाउड सुरक्षित ✓" : "");
          return '<div class="ss-archive-card">' +
            '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">' +
              '<div style="flex:1; min-width:170px;">' +
                '<div style="font-weight:800; color:#FFE8A3; font-size:14.5px;">🪔 ' + ssEsc(ar.title || "स्वर-सभा") + '</div>' +
                '<div style="font-size:11.5px; color:rgba(255,249,236,0.82); margin-top:2px;">सूत्रधार: ' + ssEsc(ar.hostName || "काव्य चौपाल") + (durTxt ? (" • अवधि: " + durTxt) : "") + (syncSt ? (' • <span style="color:#86EFAC;font-weight:700;">' + ssEsc(syncSt) + '</span>') : '') + '</div>' +
                (function() {
                  var _aSt = Number(ar.createdAt || 0), _aEn = Number(ar.endedAt || 0);
                  var _aDt = (_aSt && typeof window.kcFormatDateOnly === "function") ? window.kcFormatDateOnly(_aSt, false) : ((_aEn && typeof window.kcFormatDateOnly === "function") ? window.kcFormatDateOnly(_aEn, false) : "");
                  if (!_aDt) return "";
                  var _t1 = (_aSt && typeof window.kcFormatTimeOnly === "function") ? window.kcFormatTimeOnly(_aSt) : "";
                  var _t2 = (_aEn && typeof window.kcFormatTimeOnly === "function") ? window.kcFormatTimeOnly(_aEn) : "";
                  var _tr = (_t1 && _t2 && _t1 !== _t2) ? (" • " + _t1 + " – " + _t2) : (_t1 ? (" • " + _t1) : "");
                  return '<div style="font-size:11px; color:rgba(252,228,156,0.85); margin-top:2px;">📅 ' + ssEsc(_aDt + _tr) + '</div>';
                })() +
                (expMeta && expMeta.label ? ('<div class="ss-exp-pill ' + (expMeta.urgent ? 'urgent' : '') + '">' + ssEsc(expMeta.label) + '</div>') : '') +
                (ar.audioExpiredDeletedAt ? '<div style="font-size:11px; color:#FCA5A5; margin-top:3px;">🗑️ 7-दिवसीय अवधि पूर्ण होने पर ऑडियो स्वतः हटा दिया गया</div>' : '') +
              '</div>' +
              '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
                (hasRec ? '<button type="button" class="ss-hdr-pill gold" onclick="ssPlayArchiveById(kcSafeDec(\'' + kcSafeArg(ar.id) + '\'))">▶️ पुनः सुनें</button>' : '') +
                (hasRec ? '<button type="button" class="ss-hdr-pill" onclick="ssDownloadArchiveById(kcSafeDec(\'' + kcSafeArg(ar.id) + '\'))">⬇️ डाउनलोड</button>' : '') +
                (ar.youtubeId ? '<a href="https://www.youtube.com/watch?v=' + ssEsc(ar.youtubeId) + '" target="_blank" rel="noopener" class="ss-hdr-pill" style="text-decoration:none; background:#DC2626;">▶ YouTube</a>' : '') +
                '<button type="button" class="ss-hdr-pill" style="background:rgba(21,128,61,0.45); border-color:#86EFAC;" onclick="ssShareSpaceLink(kcSafeDec(\'' + kcSafeArg(ar.title || '') + '\'), kcSafeDec(\'' + kcSafeArg(ar.hostName || '') + '\'), true)">📲</button>' +
                (canDel ? '<button type="button" class="ss-hdr-pill danger" onclick="ssDeleteArchivedSabha(kcSafeDec(\'' + kcSafeArg(ar.id) + '\'))">🗑️</button>' : '') +
              '</div>' +
            '</div>' +
            (activeAudioUrl ? '<audio class="ss-replay-audio" controls onplay="kcPauseOtherReplayAudios(this)" src="' + ssEsc(activeAudioUrl) + '"></audio>' : '') +
            clipsHtml +
            (!hasRec && !ar.youtubeId ? '<div style="font-size:11px; color:rgba(255,249,236,0.62); margin-top:5px;">(बिना ऑडियो रिकॉर्डिंग वाली विगत सभा)</div>' : '') +
          '</div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.75);">समाप्त हुई स्वर-सभाओं की ऑडियो रिकॉर्डिंग, रिप्ले प्लेयर और डाउनलोड बटन यहाँ स्वतः सुरक्षित रहेंगे।</div>';

    var _inRoomDom = !!body.querySelector("#ss-slot-top");
    var _lobbyPlayingAud = !_inRoomDom && Array.prototype.some.call(body.querySelectorAll("audio.ss-replay-audio"), function(a) { return a && !a.paused && !a.ended; });
    if (_lobbyPlayingAud && !ssState._forceLobbyRerender) return;
    ssState._forceLobbyRerender = false;
    body.innerHTML =
      justEndedHtml +
      '<div class="ss-mandap-card">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px;"><div class="font-royal" style="font-size:19px; color:#FCE49C;">🔴 सजीव स्वर-सभाएँ (' + ssState.rooms.length + ')</div><button type="button" class="ss-hdr-pill" onclick="window.ssRefreshLiveRoomsNow(); if(typeof showToast===\'function\')showToast(\'🔄 सजीव सभाएँ रिफ़्रेश हो रही हैं…\')">🔄 रिफ़्रेश</button></div>' +
        roomsHTML +
      '</div>' +
      (function() {
        var myLiveRoom = (ssState.rooms || []).find(function(rm) {
          return rm && rm.active === true && !rm.endedAt && !ssState.endedRoomIds[rm.id] && ssIsUserHostOfRoom(rm, me);
        });
        if (myLiveRoom) {
          return '<div class="ss-mandap-card" style="border-color:#FDE047; background:rgba(180,83,9,0.22);">' +
            '<div style="font-size:13px; font-weight:800; color:#FEF08A; margin-bottom:4px;">👑 आपकी एक स्वर-सभा पहले से सजीव है</div>' +
            '<div style="font-size:12px; color:rgba(255,249,236,0.88); line-height:1.45;">एक समय में एक सूत्रधार की एक ही स्वर-सभा सजीव रह सकती है। कृपया ऊपर से <strong>‘👑 मंच खोलें’</strong> दबाएँ या नई सभा बनाने से पहले वर्तमान सभा को <strong>‘⏹️ समाप्त’</strong> करें।</div>' +
          '</div>';
        }
        return '<div class="ss-mandap-card">' +
          '<div class="font-royal" style="font-size:19px; color:#FCE49C; margin-bottom:6px;">🎙️ नई स्वर-सभा आरम्भ करें</div>' +
          '<div class="field" style="margin-bottom:9px;">' +
            '<label style="color:#FCE49C;">सभा का शीर्षक / विषय</label>' +
            '<input id="ss-create-title" type="text" value="काव्य चौपाल — साप्ताहिक स्वर-सभा" placeholder="जैसे: वसंत काव्य गोष्ठी..." style="background:rgba(0,0,0,0.35); color:#FFF9EC; border-color:rgba(247,220,139,0.5);" />' +
          '</div>' +
          '<div class="field" style="margin-bottom:9px;">' +
            '<label style="color:#FCE49C;">ध्वनि गुणवत्ता</label>' +
            '<select id="ss-create-net" style="background:#26080D !important; color:#FFF9EC !important; border-color:rgba(247,220,139,0.5);">' +
              '<option value="2g">📶 कम-नेट (24k)</option>' +
              '<option value="3g" selected>📶 संतुलित 4G (36k)</option>' +
              '<option value="hd">📶 स्टूडियो HD (64k)</option>' +
            '</select>' +
          '</div>' +
          '<label style="display:flex; align-items:center; gap:8px; padding:8px 10px; border-radius:11px; background:rgba(250,204,21,0.12); border:1px solid rgba(247,220,139,0.45); font-size:12.5px; font-weight:700; color:#FEF08A; margin-bottom:10px; cursor:pointer;">' +
            '<input type="checkbox" id="ss-create-record" checked style="width:18px; height:18px; accent-color:#D97706;" />' +
            '<span>⏺️ स्वर-सभा रिकॉर्ड करें (समाप्ति के बाद रिप्ले व डाउनलोड हेतु)</span>' +
          '</label>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:space-between;">' +
            '<span style="font-size:12px; color:#FCE49C;">सूत्रधार: <strong>' + ssEsc(me.name) + '</strong></span>' +
            '<button type="button" class="action-btn gold" style="padding:10px 18px; font-size:13.5px;" onclick="createAndStartSwarSabha()">🪔 स्वर-सभा आरम्भ करें</button>' +
          '</div>' +
        '</div>';
      })() +
      '<div id="ss24-archive-section" class="ss-mandap-card">' +
        '<div class="font-royal" style="font-size:19px; color:#FCE49C; margin-bottom:8px;">📜 विगत स्वर-सभाएँ — रिप्ले व डाउनलोड (' + ssState.archivedRooms.length + ')</div>' +
        '<div style="font-size:11px; color:#FDE68A; margin:-4px 0 8px;">ℹ️ ऑडियो रिकॉर्डिंग 7 दिन तक क्लाउड पर सुरक्षित रहती है; हटने से 24 घंटे पहले आपको स्वतः नोटिफिकेशन मिलेगा।</div>' +
        archiveHTML +
      '</div>';
  }

  // ==================== 5. ZERO-KICK CREATE & JOIN (PERMANENT HOST ON STAGE!) ====================
  window.createAndStartSwarSabha = function() {
    if (ssState.creatingRoom && ssState.creatingRoomAt && (Date.now() - ssState.creatingRoomAt) < 12000) {
      ssToast("⏳ स्वर-सभा मंच तैयार हो रहा है, कृपया प्रतीक्षा करें…");
      return;
    }
    ssState.creatingRoom = true;
    ssState.creatingRoomAt = Date.now();
    // Always release Video Studio camera/mic BEFORE opening Swar-Sabha mic!
    try { if (typeof window.kcStopIdleStudioIfAway === "function") window.kcStopIdleStudioIfAway(); } catch (eStR) {}

    var titleEl = document.getElementById("ss-create-title");
    var netEl = document.getElementById("ss-create-net");
    var ytEl = document.getElementById("ss-create-yt");
    var recEl = document.getElementById("ss-create-record");
    var title = (titleEl && titleEl.value.trim()) || "काव्य चौपाल — स्वर-सभा";
    ssState.netMode = (netEl && netEl.value) || "3g";
    var rawYt = (ytEl && ytEl.value.trim()) || "";
    var ytId = (typeof extractYouTubeId === "function") ? extractYouTubeId(rawYt) : "";
    if (!ytId && /^[A-Za-z0-9_-]{11}$/.test(rawYt)) ytId = rawYt;
    var enableRec = recEl ? !!recEl.checked : true;

    var me = ssGetMyIdentity();
    // Anti-spam guard: 1 active Swar-Sabha per creator at a time!
    var existingMine = (ssState.rooms || []).find(function(rm) {
      return rm && rm.active === true && !rm.endedAt && !ssState.endedRoomIds[rm.id] && ssIsUserHostOfRoom(rm, me);
    });
    if (existingMine) {
      ssState.creatingRoom = false;
      ssToast("🪔 आपकी एक स्वर-सभा पहले से सजीव है — उसी मंच पर लौट रहे हैं");
      joinSwarSabhaRoom(existingMine.id, "host", existingMine);
      return;
    }
    var roomId = "ss_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    // Keep roomDoc lightweight (<20KB) so Firestore writes instantaneously without stalls!
    var safeHostPhoto = (me.photo && me.photo.length < 35000) ? me.photo : "";
    var initNowC = ssServerNow();
    var initStageSpk = {};
    initStageSpk[me.peerId] = {
      peerId: me.peerId, name: me.name || "सूत्रधार", email: me.email || "",
      photo: safeHostPhoto, role: "host", muted: true, handRaised: false,
      sfuCapable: true, sfuActive: false, sfuSessionId: "", sfuTrackName: "",
      present: true, leftAt: 0, lastSeen: initNowC
    };
    var roomDoc = {
      id: roomId,
      title: title,
      hostPeerId: me.peerId,
      hostDeviceTag: me.deviceTag,
      hostEmail: me.email || "",
      hostName: me.name,
      hostPhoto: safeHostPhoto,
      cohostPeerIds: [],
      kickedPeers: {},
      stageSpeakers: initStageSpk,
      allowRequests: true,
      recordingEnabled: enableRec,
      youtubeId: ytId,
      netMode: ssState.netMode,
      pinnedTitle: "",
      pinnedPoet: "",
      pinnedText: "",
      timerEndAt: 0,
      muteAllAt: 0,
      active: true,
      status: "live",
      endedAt: 0,
      createdAt: initNowC,
      updatedAt: initNowC
    };

    ssState.muted = true;
    if (enableRec) { try { ensureRecAudioCtx(); } catch (eRw) {} }
    ssToast("🎙️ स्वर-सभा मंच तैयार हो रहा है…");

    // 1. Acquire mic with 6s safety timeout (never hangs if Studio/OS briefly held mic!)
    var micPromise = Promise.race([
      acquireRawMicStream().then(function() { return true; }),
      new Promise(function(resolve) { setTimeout(function() { resolve(false); }, 6000); })
    ]).catch(function() { return false; });

    // 2. Fast First-Success Create Race: resolves the EXACT millisecond EITHER Worker (/sfu/room/create) OR Firestore ({ merge: true }) succeeds!
    var _createErrNote = "";
    var workerCreateP = fetch(ssGetWorkerBaseUrl() + "/sfu/room/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId: roomId, roomDoc: roomDoc })
    }).then(function(r) {
      if (!r.ok) _createErrNote = "Worker HTTP " + r.status;
      return r.json().catch(function() { return null; });
    }).then(function(j) {
      if (j && !j.ok && j.error) _createErrNote = String(j.error) + (j.fsStatus ? (" (" + j.fsStatus + ")") : "");
      return !!(j && j.ok);
    }).catch(function(eW) { _createErrNote = (eW && eW.message) || "worker_offline"; return false; });

    var fsCreateP = db
      ? Promise.race([
          db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).set(roomDoc, { merge: true }).then(function() { return true; }).catch(function() { return false; }),
          new Promise(function(resolve) { setTimeout(function() { resolve(false); }, 5000); })
        ])
      : Promise.resolve(false);

    var firstCreateOkP = new Promise(function(resolve) {
      var settled = false, doneCnt = 0;
      var onOne = function(ok) {
        doneCnt++;
        if (!settled && ok) { settled = true; resolve(true); }
        else if (!settled && doneCnt >= 2) { settled = true; resolve(false); }
      };
      workerCreateP.then(onOne, function() { onOne(false); });
      fsCreateP.then(onOne, function() { onOne(false); });
    });

    micPromise.then(function(micOk) {
      return firstCreateOkP.then(function(createdOk) {
        ssState.creatingRoom = false;
        ssState.creatingRoomAt = 0;
        if (!createdOk) {
          ssToast("⚠️ सभा निर्माण त्रुटि" + (_createErrNote ? (" (" + _createErrNote + ")") : "") + " — कृपया पुनः प्रयास करें");
          return;
        }
        delete ssState.endedRoomIds[roomId];
        try { localStorage.setItem("kc_ss_ended_rooms_v1", JSON.stringify(ssState.endedRoomIds)); } catch (eLsE) {}
        ssState._justCreatedRoom = { doc: roomDoc, ts: Date.now() };
        ssState.rooms = [roomDoc].concat((ssState.rooms || []).filter(function(x) { return x && x.id !== roomId; }));
        ssPurgeEdgeLobbyNow();
        renderSwarSabhaHomeBanner();
        if (typeof pushNotification === "function") {
          pushNotification("🪔 स्वर-सभा सजीव आरम्भ!", me.name + " ने “" + title + "” आरम्भ की है। अभी जुड़ें!", "swar_sabha", roomId, "");
        }
        if (!micOk) ssToast("ℹ️ माइक अनुमति या री-सिंक हेतु मंच पर ‘🔇 माइक खोलें’ दबाएँ");
        joinSwarSabhaRoom(roomId, "host", roomDoc);
      });
    }).catch(function(err) {
      ssState.creatingRoom = false;
      ssState.creatingRoomAt = 0;
      ssToast("⚠️ सभा शुरू करने में त्रुटि: " + (err && err.message ? err.message : "पुनः प्रयास करें"));
    });
  };

  function cleanupListenersOnly() {
    if (ssState.unsubRoom) { try { ssState.unsubRoom(); } catch (e) {} ssState.unsubRoom = null; }
    if (ssState.unsubParts) { try { ssState.unsubParts(); } catch (e) {} ssState.unsubParts = null; }
    if (ssState.unsubSelf) { try { ssState.unsubSelf(); } catch (e) {} ssState.unsubSelf = null; }
    if (ssState.unsubHands) { try { ssState.unsubHands(); } catch (e) {} ssState.unsubHands = null; }
    if (ssState.unsubChat) { try { ssState.unsubChat(); } catch (e) {} ssState.unsubChat = null; }
    if (ssState.unsubReact) { try { ssState.unsubReact(); } catch (e) {} ssState.unsubReact = null; }
    if (ssState.heartbeatTimer) { clearInterval(ssState.heartbeatTimer); ssState.heartbeatTimer = null; }
    if (ssState.vadTimer) { clearInterval(ssState.vadTimer); ssState.vadTimer = null; }
    if (ssState.healthTimer) { clearInterval(ssState.healthTimer); ssState.healthTimer = null; }
    if (ssState.timerInterval) { clearInterval(ssState.timerInterval); ssState.timerInterval = null; }
  }

  window.joinSwarSabhaRoom = function(roomId, forcedRole, preloadedRoom) {
    if (!db || !roomId) return;
    try { if (typeof window.kcStopIdleStudioIfAway === "function") window.kcStopIdleStudioIfAway(); } catch (eStC2) {}
    ensureSwarSabhaDOM();

    // Always clean up old listeners & old room cleanly (even if rejoining same room!)
    if (ssState.activeRoomId && ssState.activeRoomId !== roomId) {
      leaveSwarSabhaRoom(true);
    } else {
      cleanupListenersOnly();
      ssCloseSfuSession(false);
      Object.keys(ssState.peers).forEach(closePeerConnection);
    }

    var myEpoch = ++ssState.joinEpoch;
    var me = ssGetMyIdentity();
    var roomRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId);
    var cachedRoom = preloadedRoom || ssState.rooms.find(function(x) { return x && x.id === roomId; }) || null;

    var proceedJoin = function(roomData) {
      if (myEpoch !== ssState.joinEpoch) return;
      if (!roomData || roomData.active === false) {
        ssToast("यह स्वर-सभा समाप्त हो चुकी है 🪔");
        renderSwarSabhaLobby();
        return;
      }
      var isHost = ssIsUserHostOfRoom(roomData, me) || forcedRole === "host";
      var isCo = ssIsUserCohostOfRoom(roomData, me);
      if (!isHost && !ssIsAppAdmin() && roomData.kickedPeers && roomData.kickedPeers[me.peerId]) {
        ssToast("🚫 सूत्रधार द्वारा आपको इस स्वर-सभा से हटा दिया गया है");
        return;
      }

      var ov = document.getElementById("kc-ss24-overlay");
      ov.classList.add("open");
      ov.classList.remove("minimized");
      ssState.minimized = false;

      var _existingStageRec = (roomData && roomData.stageSpeakers && roomData.stageSpeakers[me.peerId]) || null;
      var _rejoinStageRole = (_existingStageRec && _existingStageRec.present !== false && (_existingStageRec.role === "speaker" || _existingStageRec.role === "cohost")) ? (_existingStageRec.role === "cohost" && !isCo ? "speaker" : _existingStageRec.role) : "";
      var resolvedRole = isHost ? "host" : (isCo ? "cohost" : (forcedRole || _rejoinStageRole || "listener"));

      ssState.myPeerId = me.peerId;
      ssState.activeRoomId = roomId;
      window.__KC_SS_ACTIVE_ROOM_ID__ = roomId;
      ssState.activeRoom = roomData;
      ssState.myRole = resolvedRole;
      // [Default Mic OFF Rule] Everyone (Host, Co-Host, Speaker, Listener) starts with mic OFF — unmute only when speaking!
      ssState.muted = true;
      ssState.stageInvite = null;
      ssState.handRaised = false;
      ssState.onPhoneCall = false;
      ssState.participants = {};
      ssState.chatMsgs = [];
      ssState.seenReactIds = {};
      ssState.joinedAtMs = Date.now();
      ssState.joinedAtServerMs = ssServerNow();
      ssState._lastLocalUnmuteAt = 0;
      ssState._activeRemoteSpeakingCount = 0;
      ssState._smoothedRemoteVol = 1.0;
      ssState.lastMuteAllAt = Math.max(Number(roomData.muteAllAt || 0), ssState.joinedAtServerMs);
      if (roomData.netMode) ssState.netMode = roomData.netMode;

      var registerAndSubscribe = function() {
        if (myEpoch !== ssState.joinEpoch) return;
        var safePartPhoto = (me.photo && me.photo.length < 35000) ? me.photo : "";
        var joinNowMs = ssServerNow();
        ssState._explicitLeftIds = {};
        ssState._explicitListenerIds = {};
        ssState.activeJoinNonce = "jn_" + joinNowMs + "_" + Math.random().toString(36).slice(2, 6);
        ssState.hbTickCount = 0;
        var isInitialSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
        ssState.engineMode = isInitialSpeaker ? "speaker" : "listener";
        ssState._lastRoomPollAt = 0; // Trigger immediate initial edge sync for Listener Engine!
        // DUAL-ENGINE AUDIO ISOLATION:
        // - Speaker Engine: Hardware AEC Voice Communication mode (zero echo!)
        // - Listener Engine: Pure crisp full-volume Media Audio mode (like YouTube / X Spaces listeners!)
        if (isInitialSpeaker) {
          try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") window.KCAndroidAudio.enterCallAudioMode(true); } catch (eAec0) {}
        } else {
          try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") window.KCAndroidAudio.exitCallAudioMode(); } catch (eAudL) {}
        }
        var myPartObj = {
          peerId: me.peerId,
          name: me.name,
          email: me.email || "",
          photo: safePartPhoto,
          role: ssState.myRole,
          muted: ssState.muted,
          handRaised: false,
          sfuCapable: true,
          starMixReady: true,
          mediaSessionId: (ssState.myMediaSessionId = "ms_" + joinNowMs),
          joinNonce: ssState.activeJoinNonce,
          joinedAt: joinNowMs,
          present: true,
          leftAt: 0,
          stageInviteRole: "",
          forceMuted: false,
          forceMutedAt: 0,
          lastSeen: joinNowMs
        };
        try { var poolClr = document.getElementById("kc-ss24-audio-pool"); if (poolClr) poolClr.innerHTML = ""; } catch (eClr) {}
        ssState.remoteStreams = {};
        ssState.peerAudioOk = {};
        ssState.seenRaisedHandIds = {};
        if (ssState.lastLeftRoom && ssState.lastLeftRoom.id === roomId) ssState.lastLeftRoom = null;

        ssState.participants[me.peerId] = myPartObj;
        // Instant 0ms stage population for Listeners & Speakers from roomData.stageSpeakers!
        if (roomData && roomData.stageSpeakers && typeof roomData.stageSpeakers === "object") {
          Object.keys(roomData.stageSpeakers).forEach(function(spId0) {
            var sp0 = roomData.stageSpeakers[spId0];
            if (sp0 && sp0.peerId && sp0.present !== false && spId0 !== me.peerId) {
              ssState.participants[spId0] = Object.assign({}, sp0);
            }
          });
        }
        ssAcquireWakeLockAndMediaSession(roomData);
        try {
          if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") {
            window.KCAndroidAudio.startOngoingCall("स्वर-सभा • " + (roomData.title || "काव्य चौपाल"), false);
          }
        } catch (eBgA) {}
        roomRef.collection("participants").doc(me.peerId).set(myPartObj).catch(function() {});
        if (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker") {
          ssPublishSelfToStageSpeakersMap(false);
        }
        // Rejoin race guard: confirm present:true & leftAt:0 after 1.4s for stage speakers or recent rejoiners (saves 50% join writes at 1,000 listeners!)
        var _myJoinNonce = ssState.activeJoinNonce;
        var _needRejoinConfirm = isInitialSpeaker || Boolean(ssState.lastLeftRoom && ssState.lastLeftRoom.id === roomId);
        if (_needRejoinConfirm) {
          setTimeout(function() {
            if (myEpoch === ssState.joinEpoch && ssState.activeRoomId === roomId && ssState.activeJoinNonce === _myJoinNonce && db) {
              roomRef.collection("participants").doc(me.peerId).set({ present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
            }
          }, 1400);
        }
        // [v118] Sync Cloudflare server clock immediately on EVERY role (including Host!) + reset local peer liveness map
        ssState._peerLocalObs = {};
        fetch(ssGetWorkerBaseUrl() + "/sfu/status", { method: "GET", cache: "no-store" }).then(function(rCk) { return rCk.ok ? rCk.json() : null; }).then(function(jCk) { if (jCk && jCk.ts) ssSyncServerClock(jCk.ts); }).catch(function() {});
        // Connect immediately to Cloudflare Global Realtime SFU (falls back to Star-Relay P2P automatically if needed!)
        ssInitSfuSession(myEpoch);

        if (ssState.myRole === "host" && roomData.recordingEnabled && !ssState.isRecording) {
          startSabhaAudioRecording();
        }

        if (ssState.heartbeatTimer) clearInterval(ssState.heartbeatTimer);
        ssState.heartbeatTimer = setInterval(function() {
          if (!ssState.activeRoomId || !db || myEpoch !== ssState.joinEpoch) return;
          ssState.hbTickCount = (ssState.hbTickCount || 0) + 1;
          // TRUE DUAL-ENGINE ZERO-QUOTA-EXPLOSION:
          // 1) ZERO periodic Firestore writes from Listeners OR Speakers!
          // 2) Host-only centralized /sfu/meter once every 60s (60 Worker calls/hr instead of 72,000!)
          if (ssState.myRole === "host" && ssState.sfuActive && ssState.sfuSessionId) {
            var allP = Object.keys(ssState.participants || {}).map(function(k) { return ssState.participants[k]; }).filter(Boolean);
            var spkCntM = Math.max(1, allP.filter(function(x) { return x.role === "host" || x.role === "cohost" || x.role === "speaker"; }).length);
            var audCntM = Math.max(1, Math.max(allP.length, Number((ssState.activeRoom && ssState.activeRoom.listenerCount) || 0) + spkCntM));
            var estRemoteTracks = Math.max(1, (audCntM - 1) * spkCntM);
            fetch(ssGetWorkerBaseUrl() + "/sfu/meter", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ activeRemoteTracks: estRemoteTracks, minutes: 0.75 })
            }).then(function(rM) { return rM.ok ? rM.json() : null; }).then(function(jM) {
              if (jM && jM.sfuQuotaGuarded) {
                ssState.sfuFailedUntilMs = Date.now() + 3600000;
                ssCloseSfuSession(true);
                syncWebRTCPeers();
                ssToast("🛡️ मासिक 900 GB मुफ़्त सीमा पूर्ण — बिलिंग से बचाव हेतु ₹0 फ़्री मोड सक्रिय ✓");
              }
            }).catch(function() {});
          }
          // 3) Stage-Speaker-Only 45s `participants/{myPeerId}.lastSeen` keepalive (Listeners still do ZERO periodic writes!):
          //    Ensures older Play Store v1.0.0 tester phones NEVER time out the Host/Speakers ("0 मंच पर") or reconnect!
          var amStgHb = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
          if (amStgHb && ssState.myPeerId && !ssState.endedRoomIds[roomId]) {
            var hbNow = ssServerNow();
            // [v118 STRICT ROLE OWNERSHIP]: Heartbeat NEVER overwrites `role` (prevents demoted speakers bouncing back to stage!)
            roomRef.collection("participants").doc(ssState.myPeerId).set({
              present: true,
              leftAt: 0,
              muted: !!ssState.muted,
              lastSeen: hbNow
            }, { merge: true }).catch(function() {});
            // [v117 CRITICAL FIX]: Keep stageSpeakers.{myPeerId}.lastSeen fresh too so speakers NEVER expire/vanish on other phones!
            var stgHbPatch = {};
            stgHbPatch["stageSpeakers." + ssState.myPeerId + ".lastSeen"] = hbNow;
            stgHbPatch["stageSpeakers." + ssState.myPeerId + ".muted"] = !!ssState.muted;
            stgHbPatch["stageSpeakers." + ssState.myPeerId + ".present"] = true;
            roomRef.update(stgHbPatch).catch(function() {});
            if (ssState.hbTickCount % 2 === 0) ssPublishSelfToStageSpeakersMap(false);
          }
          // 4) Host-only ~3-minute Firestore room keepalive touch + 60-minute KV index keepalive (1 KV write/hr -> supports 6+ hr Kavi Sammelans!)
          if (ssState.myRole === "host" && !ssState.endedRoomIds[roomId] && (ssState.hbTickCount % 4 === 0)) {
            roomRef.set({ updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
          }
          if (ssState.myRole === "host" && !ssState.endedRoomIds[roomId] && (ssState.hbTickCount % 80 === 0)) {
            ssSyncRoomMetaToEdge({ keepalive: true });
          }
        }, 45000);

        // ENGINE A HELPER: Speaker/Moderator Real-Time Room Listener (Listeners use Cloudflare Edge Broadcast instead -> 98% fewer Firestore reads!)
        var attachSpeakerRoomListener = function() {
          if (ssState.unsubRoom || myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          ssState.unsubRoom = roomRef.onSnapshot(function(doc) {
          if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          var ageMs = Date.now() - ssState.joinedAtMs;
          if (!doc.exists) {
            if (ageMs < 15000 || (doc.metadata && doc.metadata.fromCache)) return;
            // Verify with authoritative Cloudflare Worker before EVER kicking Host/Speaker out!
            fetch(ssGetWorkerBaseUrl() + "/sfu/room/state?roomId=" + encodeURIComponent(roomId), { method: "GET" })
              .then(function(rV) { return rV.ok ? rV.json() : null; })
              .then(function(jV) {
                if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
                if (jV && jV.ok && (jV.exists === false || jV.active === false || jV.status === "ended")) {
                  ssToast("🪔 यह स्वर-सभा समाप्त हो चुकी है");
                  leaveSwarSabhaRoom(true);
                  renderSwarSabhaLobby();
                }
              }).catch(function() {});
            return;
          }
          var rd = Object.assign({ id: doc.id }, doc.data() || {});
          if (rd.active === false || rd.status === "ended" || rd.endedAt) {
            var wasMin = !!ssState.minimized;
            ssMarkRoomEndedPersistent(roomId, Date.now());
            ssState.rooms = (ssState.rooms || []).filter(function(x) { return x && x.id !== roomId; });
            renderSwarSabhaHomeBanner();
            ssToast("🪔 यह स्वर-सभा ससम्मान सम्पन्न हो चुकी है");
            leaveSwarSabhaRoom(!wasMin);
            if (!wasMin) {
              renderSwarSabhaLobby();
              kcLoadSwarSabhaArchiveOnDemand(true);
            }
            return;
          }
          var _prevRmEdge = ssState.activeRoom;
          if (_prevRmEdge && _prevRmEdge.id === rd.id) {
            rd.listenerCount = Math.max(Number(rd.listenerCount || 0), Number(_prevRmEdge.listenerCount || 0));
            if ((!Array.isArray(rd.listenersPreview) || !rd.listenersPreview.length) && Array.isArray(_prevRmEdge.listenersPreview) && _prevRmEdge.listenersPreview.length) {
              rd.listenersPreview = _prevRmEdge.listenersPreview;
            }
          }
          ssState.activeRoom = rd;
          if (rd.netMode) ssState.netMode = rd.netMode;
          if (rd.roomMusic !== undefined) ssApplySyncedRoomMusic(rd.roomMusic);
          if (rd.stageSpeakers && typeof rd.stageSpeakers === "object") {
            var stChanged = false;
            Object.keys(rd.stageSpeakers).forEach(function(spId) {
              if (spId === ssState.myPeerId) return; // NEVER overwrite own live muted/role from room doc!
              if ((ssState._explicitLeftIds && ssState._explicitLeftIds[spId]) || (ssState._explicitListenerIds && ssState._explicitListenerIds[spId]) || (rd.kickedPeers && rd.kickedPeers[spId])) return;
              var spObj = rd.stageSpeakers[spId];
              if (!spObj || !spObj.peerId) return;
              var spMaxAgeR = (spObj.role === "host") ? 10800000 : (spObj.onPhoneCall ? 600000 : 240000);
              var spHasLive = !!((ssState.remoteStreams && ssState.remoteStreams[spId]) || (ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[spId]));
              var spStale = !spHasLive && ssIsPeerTrulyStale(spId, spObj.lastSeen, spMaxAgeR);
              if (!spStale && spObj.present !== false) {
                var curP = ssState.participants[spId];
                // Monotonic timestamp guard: never roll back fresher participant doc data with stale stageSpeakers!
                if (curP && Number(curP.lastSeen || 0) > 0 && Number(spObj.lastSeen || 0) > 0 && Number(spObj.lastSeen) < Number(curP.lastSeen)) return;
                var spAudioChanged = !curP || curP.sfuTrackName !== spObj.sfuTrackName || curP.sfuSessionId !== spObj.sfuSessionId || curP.role !== spObj.role;
                var justUnmutedR = !!(curP && curP.muted && !spObj.muted);
                if (justUnmutedR && ssState.sfuTrackFailMap && spObj.sfuSessionId && spObj.sfuTrackName) {
                  delete ssState.sfuTrackFailMap[String(spObj.sfuSessionId) + "|" + String(spObj.sfuTrackName)];
                }
                var _coOkR = (Array.isArray(rd.cohostPeerIds) && rd.cohostPeerIds.indexOf(spId) !== -1) || Boolean(rd.hostPeerId && spObj.cohostApprovedByHostPeerId === rd.hostPeerId);
                if (spObj.role === "cohost" && !_coOkR) spObj = Object.assign({}, spObj, { role: "speaker" });
                if (spAudioChanged || !!curP.muted !== !!spObj.muted || !!curP.handRaised !== !!spObj.handRaised || !!curP.onPhoneCall !== !!spObj.onPhoneCall) {
                  ssState.participants[spId] = Object.assign({}, curP || {}, spObj);
                  if (spAudioChanged || (justUnmutedR && (!ssState.sfuRemoteSubs || !ssState.sfuRemoteSubs[spId]))) stChanged = true;
                }
              }
            });
            var _fromCacheR = !!(doc.metadata && doc.metadata.fromCache);
            Object.keys(ssState.participants || {}).forEach(function(exIdR) {
              if (exIdR === ssState.myPeerId) return;
              var exPR = ssState.participants[exIdR];
              var isKickedR = !!(rd.kickedPeers && rd.kickedPeers[exIdR]);
              var isStgExR = exPR && (exPR.role === "host" || exPR.role === "cohost" || exPR.role === "speaker");
              var missingInFsStage = (!ssState.unsubParts && !_fromCacheR && isStgExR && !rd.stageSpeakers[exIdR] && exIdR !== rd.hostPeerId);
              if (isKickedR || missingInFsStage) {
                delete ssState.participants[exIdR];
                if (ssState._explicitLeftIds && isKickedR) ssState._explicitLeftIds[exIdR] = true;
                ssDisposeRemoteAudioEl(exIdR);
                removeClonedTrackFromRecBus(exIdR);
                delete ssState.remoteStreams[exIdR];
                stChanged = true;
              }
            });
            if (stChanged) { syncWebRTCPeers(); if (ssState.sfuActive) ssSyncSfuTracks(); }
          }

          if (!ssIsUserHostOfRoom(rd, me) && !ssIsAppAdmin() && rd.kickedPeers && rd.kickedPeers[me.peerId]) {
            ssToast("🚫 सूत्रधार ने आपको स्वर-सभा से हटा दिया है");
            leaveSwarSabhaRoom(false);
            return;
          }

          if (rd.muteAllAt && Number(rd.muteAllAt) > (ssState.lastMuteAllAt || 0)) {
            var _rMaTs = Number(rd.muteAllAt);
            ssState.lastMuteAllAt = _rMaTs;
            var _rMaFresh = (_rMaTs > (ssState.joinedAtServerMs || 0)) && (!ssState._lastLocalUnmuteAt || _rMaTs > ssState._lastLocalUnmuteAt);
            var _rMaNotSelf = (!rd.muteAllBy || rd.muteAllBy !== ssState.myPeerId);
            var _rMaTargetMe = (ssState.myRole === "speaker" || ssState.myRole === "cohost" || (ssState.myRole === "host" && !!rd.muteAllByAdmin));
            if (_rMaFresh && _rMaNotSelf && _rMaTargetMe && !ssState.muted) {
              setLocalMicMute(true);
              ssToast(rd.muteAllByAdmin ? "🔇 एडमिन ने सभी वाचकों को मौन किया है" : "🔇 सूत्रधार ने सभी वाचकों को मौन किया है");
            }
          }

          renderSwarSabhaRoom();
          syncRecitationTimerUI();
        }, function() {});
        };

        ssState.mySelfDoc = myPartObj;
        ssState.raisedHandsMap = {};

        // Dedicated 1-Doc Self Listener: guarantees instant role promotion, invites & mute even for Listener #999 in a 1,000-person room!
        ssState.unsubSelf = roomRef.collection("participants").doc(me.peerId).onSnapshot(function(selfSnap) {
          if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          if (!selfSnap.exists) {
            if ((Date.now() - ssState.joinedAtMs) > 5000 && !isHost && !ssIsAppAdmin()) {
              roomRef.get().then(function(rChk) {
                if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
                var rdK = rChk.exists ? (rChk.data() || {}) : null;
                if (!rdK || rdK.active === false || (rdK.kickedPeers && rdK.kickedPeers[me.peerId])) {
                  ssToast(rdK && rdK.kickedPeers && rdK.kickedPeers[me.peerId] ? "🚫 सूत्रधार ने आपको स्वर-सभा से हटा दिया है" : "🪔 यह स्वर-सभा समाप्त हो चुकी है");
                  leaveSwarSabhaRoom(false);
                }
              }).catch(function() {});
            }
            return;
          }
          var mine = Object.assign({ peerId: me.peerId }, selfSnap.data() || {});
          if (mine.kicked === true && !isHost && !ssIsAppAdmin()) {
            ssToast("🚫 सूत्रधार ने आपको स्वर-सभा से हटा दिया है");
            leaveSwarSabhaRoom(false);
            return;
          }
          // Shield quick rejoin against stale local-cache leave snapshot (prevents false Co-Host demotion!)
          if ((Date.now() - ssState.joinedAtMs) < 4500 && (mine.present === false || (mine.joinNonce && ssState.activeJoinNonce && mine.joinNonce !== ssState.activeJoinNonce))) {
            return;
          }
          var nowS = ssServerNow();
          var amRoomHostS = isHost || ssIsUserHostOfRoom(ssState.activeRoom, me);
          var prevRole = ssState.myRole;
          var _hostPidAuth = (ssState.activeRoom && ssState.activeRoom.hostPeerId) || "";
          var _myCoAllowed = ssIsUserCohostOfRoom(ssState.activeRoom, me) || Boolean(_hostPidAuth && mine.cohostApprovedByHostPeerId === _hostPidAuth);
          var rawMineRole = mine.role || "listener";
          if (rawMineRole === "listener" && (prevRole === "speaker" || prevRole === "cohost") && selfSnap.metadata && selfSnap.metadata.fromCache && ssState._stagePromotedAtMs && (Date.now() - ssState._stagePromotedAtMs) < 5000) {
            return;
          }
          if (rawMineRole === "cohost" && !_myCoAllowed) rawMineRole = (prevRole === "speaker" || prevRole === "cohost") ? "speaker" : "listener";
          if (rawMineRole === "cohost" && _myCoAllowed && ssState.activeRoom) {
            if (!Array.isArray(ssState.activeRoom.cohostPeerIds)) ssState.activeRoom.cohostPeerIds = [];
            if (ssState.activeRoom.cohostPeerIds.indexOf(me.peerId) === -1) ssState.activeRoom.cohostPeerIds.push(me.peerId);
          }
          var nextRole = amRoomHostS ? "host" : rawMineRole;
          if (amRoomHostS && mine.role !== "host") {
            mine.role = "host";
            roomRef.collection("participants").doc(ssState.myPeerId).set({ role: "host", muted: ssState.muted, present: true, leftAt: 0, lastSeen: nowS }, { merge: true }).catch(function() {});
          }
          mine.muted = !!ssState.muted;
          ssState.mySelfDoc = mine;
          ssState.participants[ssState.myPeerId] = mine;
          ssState.myRole = nextRole;
          ssState.handRaised = !!mine.handRaised;

          if (nextRole === "listener" && mine.stageInviteRole && (!mine.stageInviteAt || (nowS - Number(mine.stageInviteAt) < 120000))) {
            var isNewInv = !ssState.stageInvite || Number(ssState.stageInvite.at || 0) !== Number(mine.stageInviteAt || 0);
            ssState.stageInvite = { role: mine.stageInviteRole, by: mine.stageInviteBy || "सूत्रधार", at: Number(mine.stageInviteAt || nowS) };
            if (isNewInv) ssToast("📩 " + ssState.stageInvite.by + " ने आपको मंच पर आमन्त्रित किया है — ऊपर स्वीकार करें!");
          } else {
            ssState.stageInvite = null;
          }

          if (prevRole === "listener" && (nextRole === "speaker" || nextRole === "cohost")) {
            // SEAMLESS ENGINE ESCALATION: Listener Broadcast Engine -> Speaker Full-Duplex AEC Engine!
            ssState.engineMode = "speaker";
            if (typeof attachSpeakerRoomListener === "function") attachSpeakerRoomListener();
            if (typeof attachSpeakerChatAndReactListeners === "function") attachSpeakerChatAndReactListeners();
            if (nextRole === "cohost" && typeof attachModeratorParticipantListeners === "function") attachModeratorParticipantListeners();
            ssState.muted = true;
            ssToast(nextRole === "cohost" ? "👑 आप सह-सूत्रधार के रूप में मंच इंजन पर जुड़ गए हैं (माइक बंद है — बोलने हेतु खोलें)" : "🎙️ आप मंच इंजन पर आ गए हैं (माइक बंद है — बोलने हेतु खोलें)");
            ssState.acquiringMic = true;
            ssPrepareAndroidAudioForSpeaker().then(function() {
              return acquireRawMicStream();
            }).then(function() {
              ssState.acquiringMic = false;
              ssState.myMediaSessionId = "ms_" + Date.now();
              roomRef.collection("participants").doc(ssState.myPeerId).set({ mediaSessionId: ssState.myMediaSessionId, muted: true, forceMuted: false, stageInviteRole: "", present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
              setLocalMicMute(true);
              ssPublishSelfToStageSpeakersMap(false);
              Object.keys(ssState.peers).forEach(closePeerConnection);
              syncWebRTCPeers();
              if (ssState.sfuActive) ssSyncSfuTracks();
            }).catch(function() {
              ssState.acquiringMic = false;
              ssState.engineMode = "listener";
              ssState.muted = true;
              ssPrepareAndroidAudioForListener();
              ssToast("⚠️ माइक्रोफ़ोन अनुमति नहीं मिली — सुनने की आवाज़ चालू है, बोलने हेतु ‘खोलें’ दबाएँ");
              syncWebRTCPeers();
              renderSwarSabhaRoom();
            });
          } else if ((prevRole === "speaker" || prevRole === "cohost") && nextRole === "listener") {
            // SEAMLESS ENGINE DE-ESCALATION: Speaker Engine -> Listener Broadcast Engine (crisp Media Audio)!
            ssState.engineMode = "listener";
            ssPublishSelfToStageSpeakersMap(true);
            releaseMicStream();
            ssPrepareAndroidAudioForListener();
            ssState.muted = true;
            ssState.myMediaSessionId = "ms_" + Date.now();
            roomRef.collection("participants").doc(ssState.myPeerId).set({ mediaSessionId: ssState.myMediaSessionId, muted: true, sfuTrackName: "", present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
            Object.keys(ssState.peers).forEach(closePeerConnection);
            if (ssState.sfuActive) ssSyncSfuTracks();
            if (ssState.unsubRoom) { try { ssState.unsubRoom(); } catch (e) {} ssState.unsubRoom = null; }
            if (ssState.unsubParts) { try { ssState.unsubParts(); } catch (e) {} ssState.unsubParts = null; }
            if (ssState.unsubHands) { try { ssState.unsubHands(); } catch (e) {} ssState.unsubHands = null; }
            if (ssState.unsubReact) { try { ssState.unsubReact(); } catch (e) {} ssState.unsubReact = null; }
            if (ssState.openDrawer !== "chat" && ssState.unsubChat) { try { ssState.unsubChat(); } catch (e) {} ssState.unsubChat = null; }
            ssState._lastRoomPollAt = 0;
            ssToast("🎧 आप अब श्रोता इंजन में हैं");
          } else if (prevRole === "speaker" && nextRole === "cohost") {
            ssPublishSelfToStageSpeakersMap(false);
            if (typeof attachModeratorParticipantListeners === "function") attachModeratorParticipantListeners();
            ssToast("👑 आपको सह-सूत्रधार (Co-Host) बनाया गया है!");
          } else if (prevRole === "cohost" && nextRole === "speaker") {
            if (ssState.unsubParts) { try { ssState.unsubParts(); } catch (eUp) {} ssState.unsubParts = null; }
            if (ssState.unsubHands) { try { ssState.unsubHands(); } catch (eUh) {} ssState.unsubHands = null; }
            ssPublishSelfToStageSpeakersMap(false);
            ssToast("🎙️ अब आप मञ्च पर काव्य-वाचक हैं");
          }

          var fmAt = Number(mine.forceMutedAt || 0);
          var unmAt = Number(ssState._lastLocalUnmuteAt || 0);
          var fmAfterJoin = (fmAt > (ssState.joinedAtServerMs || 0));
          var fmCanTargetMe = (ssState.myRole !== "host" || !!mine.forceMutedByAdmin);
          if (mine.forceMuted && !ssState.muted && fmCanTargetMe && fmAfterJoin && (!unmAt || fmAt > unmAt)) {
            setLocalMicMute(true);
            ssToast(mine.forceMutedByAdmin ? "🔇 एडमिन ने आपका माइक मौन किया है" : "🔇 सूत्रधार ने आपका माइक मौन किया है");
          }
          renderSwarSabhaRoom();
        }, function() {});

        // MODERATOR-ONLY PARTICIPANT & HANDS LISTENERS (Listeners NEVER open participants.onSnapshot -> 98% Firestore read savings!)
        var attachModeratorParticipantListeners = function() {
          if (ssState.unsubParts || myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          ssState.unsubHands = roomRef.collection("participants").where("handRaised", "==", true).limit(30).onSnapshot(function(hSnap) {
          if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          var prevHMap = ssState.raisedHandsMap || {};
          var hMap = {};
          hSnap.forEach(function(hd) {
            var hpd = Object.assign({ peerId: hd.id }, hd.data() || {});
            var hLeft = (hpd.present === false) || (hpd.present !== true && Number(hpd.leftAt || 0) > 0 && Number(hpd.leftAt || 0) >= Number(hpd.joinedAt || 0));
            if (!hLeft && hpd.handRaised) {
              hMap[hd.id] = hpd;
              if (!ssState.participants[hd.id]) ssState.participants[hd.id] = hpd;
              else { ssState.participants[hd.id].handRaised = true; ssState.participants[hd.id].handRaisedAt = hpd.handRaisedAt || ssState.participants[hd.id].handRaisedAt || 0; }
            }
          });
          // Clear lowered or denied hands immediately so NO stale ✋ stays stuck in queue or footer!
          Object.keys(prevHMap).forEach(function(oldHk) {
            if (!hMap[oldHk]) {
              if (ssState.participants[oldHk]) ssState.participants[oldHk].handRaised = false;
              if (ssState.seenRaisedHandIds && ssState.seenRaisedHandIds[oldHk]) delete ssState.seenRaisedHandIds[oldHk];
            }
          });
          ssState.raisedHandsMap = hMap;
          if (ssCanModerateRoom(ssState.activeRoom, me)) {
            Object.keys(hMap).forEach(function(hk) {
              var ptH = hMap[hk];
              if (ptH && ptH.role === "listener" && !ssState.seenRaisedHandIds[hk]) {
                ssState.seenRaisedHandIds[hk] = true;
                if ((Date.now() - ssState.joinedAtMs) > 2500) {
                  ssToast("✋ " + (ptH.name || "एक श्रोता") + " ने कविता पाठ हेतु हाथ उठाया है!");
                }
              }
            });
          }
          if (ssState.openDrawer === "hands") updateSwarSabhaHandsListInPlace();
          renderSwarSabhaFooter();
        }, function() {});

        // Participants Listener — ALWAYS keeps Host on Stage & heals stale Firestore roles!
        ssState.unsubParts = roomRef.collection("participants").limit(150).onSnapshot(function(snap) {
          if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          var map = {};
          var leftMap = {};
          var listenerMap = {};
          var kickedMap = (ssState.activeRoom && ssState.activeRoom.kickedPeers) || {};
          var now = ssServerNow();
          snap.forEach(function(d) {
            var pd = Object.assign({ peerId: d.id }, d.data() || {});
            var hasLeft = (pd.present === false) || (pd.present !== true && Number(pd.leftAt || 0) > 0 && Number(pd.leftAt || 0) >= Number(pd.joinedAt || 0));
            if (hasLeft || kickedMap[d.id]) { leftMap[d.id] = true; return; }
            var isSpkRow = (pd.role === "host" || pd.role === "cohost" || pd.role === "speaker");
            if (!isSpkRow) listenerMap[d.id] = true;
            var hasLiveAud = !!(ssState.remoteStreams && ssState.remoteStreams[d.id]);
            var isNonHostSpk = (isSpkRow && pd.role !== "host" && d.id !== ssState.myPeerId);
            var hasSfuSubU = !!(ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[d.id]);
            var maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 600000 : 240000) : 10800000;
            var notAncient = hasLiveAud || hasSfuSubU || !isNonHostSpk || !ssIsPeerTrulyStale(d.id, pd.lastSeen, maxAgeMs);
            if (notAncient) {
              var _authCoList = (ssState.activeRoom && Array.isArray(ssState.activeRoom.cohostPeerIds)) ? ssState.activeRoom.cohostPeerIds : [];
              if (ssState.activeRoom && ssState.activeRoom.hostPeerId === d.id) {
                pd.role = "host";
              } else if (_authCoList.indexOf(d.id) !== -1) {
                if (pd.role === "listener") pd.role = "cohost";
              } else if (pd.role === "cohost") {
                var _hPidU = (ssState.activeRoom && ssState.activeRoom.hostPeerId) || "";
                if (_hPidU && pd.cohostApprovedByHostPeerId === _hPidU) {
                  if (ssState.activeRoom) {
                    if (!Array.isArray(ssState.activeRoom.cohostPeerIds)) ssState.activeRoom.cohostPeerIds = [];
                    if (ssState.activeRoom.cohostPeerIds.indexOf(d.id) === -1) ssState.activeRoom.cohostPeerIds.push(d.id);
                  }
                } else {
                  // STRICT ANTI-HIJACK: Old v1.0.0 admin clients self-wrote role:"cohost" without Host approval -> demote cleanly after 10s race guard!
                  var _coDocAge = Math.abs(now - Number(pd.lastSeen || pd.joinedAt || 0));
                  if (_coDocAge > 10000) {
                    pd.role = "listener";
                    if (ssState.myRole === "host") {
                      roomRef.collection("participants").doc(d.id).set({ role: "listener", muted: true }, { merge: true }).catch(function() {});
                    }
                  }
                }
              }
              map[d.id] = pd;
            }
          });
          ssState._explicitLeftIds = leftMap;
          ssState._explicitListenerIds = listenerMap;
          // Merge authoritative room.stageSpeakers ONLY for non-left, non-kicked, non-demoted speakers!
          if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && typeof ssState.activeRoom.stageSpeakers === "object") {
            Object.keys(ssState.activeRoom.stageSpeakers).forEach(function(spId) {
              if (leftMap[spId] || listenerMap[spId] || kickedMap[spId]) return;
              var sp = ssState.activeRoom.stageSpeakers[spId];
              if (!sp || !sp.peerId || sp.present === false) return;
              var hasLiveAud2 = !!(ssState.remoteStreams && ssState.remoteStreams[spId]);
              var spMaxAge2 = (sp.role === "host" || spId === ssState.myPeerId) ? 10800000 : (sp.onPhoneCall ? 600000 : 240000);
              if (!hasLiveAud2 && ssIsPeerTrulyStale(spId, sp.lastSeen, spMaxAge2)) return;
              var exP2 = map[spId];
              map[spId] = (exP2 && Number(exP2.lastSeen || 0) >= Number(sp.lastSeen || 0)) ? Object.assign({}, sp, exP2) : Object.assign({}, exP2 || {}, sp);
            });
          }

          // Merge Moderator raised-hands query results (ensures Listener #151-#1000+ raised hands ALWAYS appear!)
          if (ssState.raisedHandsMap && typeof ssState.raisedHandsMap === "object") {
            Object.keys(ssState.raisedHandsMap).forEach(function(hk) {
              if (!leftMap[hk] && !kickedMap[hk] && !map[hk] && ssState.raisedHandsMap[hk]) {
                map[hk] = ssState.raisedHandsMap[hk];
              }
            });
          }
          // Keep self cleanly in local map WITHOUT writing to Firestore (prevents >150-user write storm!)
          var amRoomHost = isHost || ssIsUserHostOfRoom(ssState.activeRoom, me);
          var selfRec = map[ssState.myPeerId] || ssState.mySelfDoc || Object.assign({}, myPartObj, { role: amRoomHost ? "host" : ssState.myRole, muted: ssState.muted, handRaised: ssState.handRaised, present: true, leftAt: 0 });
          if (amRoomHost && selfRec.role !== "host") selfRec.role = "host";
          selfRec.muted = !!ssState.muted;
          map[ssState.myPeerId] = selfRec;

          if (ssCanModerateRoom(ssState.activeRoom, me)) {
            Object.keys(map).forEach(function(k) {
              var ptH = map[k];
              if (ptH && ptH.handRaised && ptH.role === "listener" && !ssState.seenRaisedHandIds[k]) {
                ssState.seenRaisedHandIds[k] = true;
                if ((Date.now() - ssState.joinedAtMs) > 2500) {
                  ssToast("✋ " + (ptH.name || "एक श्रोता") + " ने कविता पाठ हेतु हाथ उठाया है!");
                }
              } else if (ptH && !ptH.handRaised && ssState.seenRaisedHandIds[k]) {
                delete ssState.seenRaisedHandIds[k];
              }
            });
          }
          // Smart email deduplication: if same user rejoined with a new deviceTag/session, hide stale older ghost!
          var byEmailBest = {};
          Object.keys(map).forEach(function(k) {
            var p = map[k];
            var emK = String((p && p.email) || "").toLowerCase().trim();
            if (!emK || k === ssState.myPeerId) return;
            var prevK = byEmailBest[emK];
            if (!prevK) { byEmailBest[emK] = k; return; }
            var pPrev = map[prevK];
            var tsCur = Number(p.lastSeen || p.joinedAt || 0);
            var tsPrev = Number(pPrev.lastSeen || pPrev.joinedAt || 0);
            if (Math.abs(tsCur - tsPrev) > 12000) {
              if (tsCur > tsPrev) { delete map[prevK]; byEmailBest[emK] = k; }
              else { delete map[k]; }
            }
          });
          ssState.participants = map;
          // Host mirrors compact listenerCount + top 24 listener names onto room doc (debounced 18s) for Edge Broadcast!
          if (ssState.myRole === "host" && !ssState.endedRoomIds[roomId]) {
            var lsListH = Object.keys(map).map(function(k) { return map[k]; }).filter(function(p) { return p && p.role !== "host" && p.role !== "cohost" && p.role !== "speaker"; });
            var lsCntH = lsListH.length;
            var nowLsM = Date.now();
            if (lsCntH !== Number((ssState.activeRoom && ssState.activeRoom.listenerCount) || -1) && (!ssState._lastLsSyncAt || (nowLsM - ssState._lastLsSyncAt) > 18000)) {
              ssState._lastLsSyncAt = nowLsM;
              var lsPrev = lsListH.slice(0, 24).map(function(x) { return { peerId: x.peerId, name: x.name || "श्रोता" }; });
              ssSyncRoomMetaToEdge({ listenerCount: lsCntH, listenersPreview: lsPrev });
              roomRef.set({ listenerCount: lsCntH, listenersPreview: lsPrev }, { merge: true }).catch(function() {});
            }
          }
          syncWebRTCPeers();
          if (ssState.sfuActive) ssSyncSfuTracks();
          renderSwarSabhaRoom();
        }, function() {});
        };

        ssState.reactInitDone = false;
        ssState.seenReactIds = {};
        ssState.unreadChatCount = 0;
        ssState.lastReadChatCount = 0;

        // Lazy-Attachable Chat Listener (Speakers keep it live; Listeners attach ONLY when Chat drawer is open -> 95% fewer reads!)
        ssState._attachChatListenerNow = function() {
          if (ssState.unsubChat || myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          ssState.unsubChat = roomRef.collection("chat").orderBy("createdAt", "desc").limit(40).onSnapshot(function(snap) {
            if (myEpoch !== ssState.joinEpoch) return;
            var msgs = [];
            snap.forEach(function(d) { msgs.push(Object.assign({ id: d.id }, d.data() || {})); });
            msgs.sort(function(a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
            ssState.chatMsgs = msgs.slice(-50);
            if (ssState.openDrawer === "chat") {
              ssState.lastReadChatCount = ssState.chatMsgs.length;
              ssState.unreadChatCount = 0;
              updateSwarSabhaChatListInPlace();
            } else {
              ssState.unreadChatCount = Math.max(0, ssState.chatMsgs.length - (ssState.lastReadChatCount || 0));
              renderSwarSabhaFooter();
            }
          }, function() {});
        };

        var attachSpeakerChatAndReactListeners = function() {
          ssState._attachChatListenerNow();
          if (ssState.unsubReact || myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          ssState.unsubReact = roomRef.collection("reactions").orderBy("createdAt", "desc").limit(15).onSnapshot(function(snap) {
            if (myEpoch !== ssState.joinEpoch) return;
            if (!ssState.reactInitDone) {
              snap.forEach(function(d) { ssState.seenReactIds[d.id] = true; });
              ssState.reactInitDone = true;
              return;
            }
            snap.docChanges().forEach(function(chg) {
              if (chg.type === "added") {
                if (ssState.seenReactIds[chg.doc.id]) return;
                ssState.seenReactIds[chg.doc.id] = true;
                var rd = chg.doc.data() || {};
                if (rd.kind === "sfx" && rd.sfxId) ssPlayRealSfxFile(rd.sfxId, false);
                spawnSwarSabhaDaad(rd.emoji || "👏", rd.label || "", rd.from || "");
              }
            });
          }, function() {});
        };

        ssState._escalateToSpeakerListeners = function(asCohost) {
          attachSpeakerRoomListener();
          attachSpeakerChatAndReactListeners();
          if (asCohost || isHost || isCo || ssCanModerateRoom(ssState.activeRoom, me)) attachModeratorParticipantListeners();
        };

        // BOOT THE CORRECT ENGINE FOR THIS USER'S ROLE:
        if (ssState.engineMode === "speaker") {
          ssState._escalateToSpeakerListeners(isHost || isCo);
        }

        startAudioHealthAndVadLoops();
        if (ssState.engineMode === "listener") ssPollRoomStateFromEdgeNow(true);
        if (roomData && roomData.roomMusic && roomData.roomMusic.playing) ssApplySyncedRoomMusic(roomData.roomMusic);
        if (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker") {
          setLocalMicMute(true);
          ssToast("🎙️ मंच तैयार है — माइक अभी बंद है, बोलने के लिए ‘🔇 माइक खोलें’ दबाएँ");
        }
        renderSwarSabhaRoom();
      };

      if (resolvedRole === "host" || resolvedRole === "cohost" || resolvedRole === "speaker") {
        acquireRawMicStream().then(registerAndSubscribe).catch(function() {
          ssToast("⚠️ माइक्रोफ़ोन अनुमति दें — अभी मंच पर म्यूट रूप में जुड़े हैं");
          ssState.muted = true;
          registerAndSubscribe();
        });
      } else {
        registerAndSubscribe();
      }
    };

    if (cachedRoom) {
      proceedJoin(cachedRoom);
    } else {
      // KV-FIRST DEEP-LINK / WHATSAPP / NOTIFICATION JOIN (30ms, works even if Firestore hits 429!)
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/state?roomId=" + encodeURIComponent(roomId), { method: "GET", cache: "no-store" })
        .then(function(rJ) { return rJ.ok ? rJ.json().catch(function() { return null; }) : null; })
        .then(function(jJ) {
          if (jJ && jJ.ok && jJ.exists && jJ.active !== false) {
            proceedJoin(Object.assign({ id: roomId }, jJ));
            return;
          }
          if (jJ && jJ.ok && jJ.exists && jJ.active === false) {
            proceedJoin(null);
            return;
          }
          return roomRef.get().then(function(doc) {
            proceedJoin(doc.exists ? Object.assign({ id: doc.id }, doc.data() || {}) : null);
          });
        }).catch(function() {
          roomRef.get().then(function(doc) {
            proceedJoin(doc.exists ? Object.assign({ id: doc.id }, doc.data() || {}) : null);
          }).catch(function() { ssToast("सभा से जुड़ने में त्रुटि — कृपया पुनः प्रयास करें"); });
        });
    }
  };
  window.ssJoinRoomById = window.joinSwarSabhaRoom;

  // ==================== REAL RECORDED MEHFIL SOUND EFFECTS (100% REAL AUDIO — ZERO FAKE SYNTH/TOY BEEPS!) ====================
  var SS_REAL_SFX_BASE = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/";
  var SS_REAL_SFX_LIST = [
    { id: "clap",  emoji: "👏", label: "असली तालियाँ",    file: "sfx_clap.m4a" },
    { id: "laugh", emoji: "😂", label: "असली हँसी",       file: "sfx_laugh.m4a" },
    { id: "wah",   emoji: "🙌", label: "वाह-वाह / दाद",   file: "sfx_wah.m4a" },
    { id: "cheer", emoji: "🎉", label: "मंच उत्साह",      file: "sfx_cheer.m4a" }
  ];
  var _ssSfxAudioEl = null;

  var _ssLocalSfxUrls = {};
  function ssLoadLocalSfxFromLS() {
    try {
      var saved = JSON.parse(localStorage.getItem("kc_ss_custom_sfx_v1") || "{}") || {};
      Object.keys(saved).forEach(function(k) { if (typeof saved[k] === "string" && saved[k].length > 30) _ssLocalSfxUrls[k] = saved[k]; });
    } catch (e) {}
  }
  ssLoadLocalSfxFromLS();

  window.ssUploadRealSfxClip = function(sfxId, input) {
    var f = input && input.files && input.files[0];
    if (!f) return;
    if (f.size > 1500000) { ssToast("⚠️ कृपया 1.5 MB से छोटी (2–5 सेकंड की) क्लिप चुनें"); return; }
    var rdr = new FileReader();
    rdr.onload = function() {
      var dataUrl = String(rdr.result || "");
      if (!dataUrl) return;
      _ssLocalSfxUrls[sfxId] = dataUrl;
      try {
        var saved = JSON.parse(localStorage.getItem("kc_ss_custom_sfx_v1") || "{}") || {};
        saved[sfxId] = dataUrl;
        localStorage.setItem("kc_ss_custom_sfx_v1", JSON.stringify(saved));
      } catch (e) {}
      try { input.value = ""; } catch (e) {}
      ssToast("✅ असली साउंड क्लिप सहेजी गई — अब चलाकर जाँचें ✓");
      ssPlayRealSfxFile(sfxId, true);
      renderSwarSabhaDrawer(true);
    };
    rdr.readAsDataURL(f);
  };

  function ssPlayRealSfxFile(sfxId, isLocalTrigger) {
    try {
      if (!ssState.sfxEnabled || ssState.speakerAudioMuted) return;
      var nowMs = Date.now();
      if (!isLocalTrigger && (nowMs - (ssState.lastSfxAt || 0) < 1200)) return;
      ssState.lastSfxAt = nowMs;
      var item = SS_REAL_SFX_LIST.find(function(x) { return x.id === sfxId; });
      if (!item) return;
      if (!_ssSfxAudioEl) {
        _ssSfxAudioEl = new Audio();
        _ssSfxAudioEl.preload = "auto";
      }
      try { _ssSfxAudioEl.pause(); _ssSfxAudioEl.currentTime = 0; } catch (e) {}
      var localData = _ssLocalSfxUrls[sfxId] || "";
      if (localData) {
        _ssSfxAudioEl.removeAttribute("crossorigin");
        _ssSfxAudioEl.onerror = null;
        _ssSfxAudioEl.volume = 0.85;
        _ssSfxAudioEl.src = localData;
        _ssSfxAudioEl.play().catch(function() {});
        return;
      }
      _ssSfxAudioEl.crossOrigin = "anonymous";
      var triedMp3 = false;
      _ssSfxAudioEl.onerror = function() {
        if (!triedMp3 && item.file.endsWith(".m4a")) {
          triedMp3 = true;
          _ssSfxAudioEl.src = SS_REAL_SFX_BASE + encodeURIComponent(item.file.replace(/\.m4a$/, ".mp3"));
          _ssSfxAudioEl.play().catch(function() {});
          return;
        }
        if (isLocalTrigger) {
          ssToast("ℹ️ ‘" + item.label + "’ के लिए नीचे 📁 बटन से अपनी असली क्लिप चुनें (या audio-library में जोड़ें)");
        }
      };
      _ssSfxAudioEl.volume = 0.85;
      _ssSfxAudioEl.src = SS_REAL_SFX_BASE + encodeURIComponent(item.file);
      _ssSfxAudioEl.play().catch(function() {});
    } catch (e) {}
  }

  window.ssSendRealSfx = function(sfxId) {
    var item = SS_REAL_SFX_LIST.find(function(x) { return x.id === sfxId; });
    if (!item) return;
    var me = ssGetMyIdentity();
    ssPlayRealSfxFile(item.id, true);
    spawnSwarSabhaDaad(item.emoji, item.label, me.name);
    if (!db || !ssState.activeRoomId) return;
    var docId = "sfx_" + Date.now() + "_" + Math.floor(Math.random() * 9999);
    ssState.seenReactIds[docId] = true;
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/daad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: ssState.activeRoomId, id: docId, kind: "sfx", sfxId: item.id, emoji: item.emoji, label: item.label, from: me.name })
      }).catch(function() {});
    } catch (eSfxE) {}
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("reactions").doc(docId)
      .set({ kind: "sfx", sfxId: item.id, emoji: item.emoji, label: item.label, from: me.name, peerId: me.peerId, createdAt: ssServerNow() })
      .catch(function() {});
  };

  window.ssToggleReactionSfx = function() {
    ssState.sfxEnabled = !ssState.sfxEnabled;
    ssToast(ssState.sfxEnabled ? "🔊 साउंड इफ़ेक्ट्स चालू ✓" : "🔇 साउंड इफ़ेक्ट्स बंद");
    renderSwarSabhaRoom();
  };

  function spawnSwarSabhaDaad(emoji, label, fromName) {
    var stage = document.getElementById("ss24-daad-stage") || document.getElementById("dad-burst-layer");
    if (!stage) return;
    // Launch 3 celebratory floating emojis
    for (var i = 0; i < 3; i++) {
      (function(idx) {
        setTimeout(function() {
          var emEl = document.createElement("div");
          emEl.className = "ss-daad-emoji-pop";
          emEl.textContent = emoji || "👏";
          emEl.style.left = (14 + Math.random() * 68) + "%";
          stage.appendChild(emEl);
          setTimeout(function() { if (emEl.parentNode) emEl.parentNode.removeChild(emEl); }, 2100);
        }, idx * 120);
      })(i);
    }
    // Launch golden sender Daad banner pill so everyone clearly sees who applauded!
    if (label || fromName) {
      var pill = document.createElement("div");
      pill.className = "ss-daad-pill";
      pill.textContent = (emoji || "👏") + " " + (label || "वाह") + (fromName ? (" • " + String(fromName).slice(0, 22)) : "");
      pill.style.left = (10 + Math.random() * 32) + "%";
      stage.appendChild(pill);
      setTimeout(function() { if (pill.parentNode) pill.parentNode.removeChild(pill); }, 2400);
    }
  }

  window.ssSendDaad = function(emoji, label) {
    var me = ssGetMyIdentity();
    spawnSwarSabhaDaad(emoji, label, me.name);
    if (!ssState.activeRoomId) return;
    var docId = "r_" + Date.now() + "_" + Math.floor(Math.random() * 9999);
    ssState.seenReactIds[docId] = true;
    // Broadcast to ALL 500+ Edge Listeners at ZERO Firestore cost!
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/daad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: ssState.activeRoomId, id: docId, emoji: emoji, label: label || "", from: me.name })
      }).catch(function() {});
    } catch (eEd) {}
    // Also push to Firestore reactions for real-time Stage Speakers (skipped for mass listeners when >60 audience -> 0 Firestore write flood!)
    if (db && (ssState.engineMode === "speaker" || Number((ssState.activeRoom && ssState.activeRoom.listenerCount) || 0) < 60)) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("reactions").doc(docId)
        .set({ emoji: emoji, label: label || "", from: me.name, peerId: me.peerId, createdAt: ssServerNow() }).catch(function() {});
    }
  };

  window.ssToggleMic = function() {
    if (ssState.acquiringMic) return;
    try { if (ssState.recAudioCtx && ssState.recAudioCtx.state === "suspended") ssState.recAudioCtx.resume().catch(function() {}); } catch (eR0) {}
    var canSpeak = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    if (!canSpeak) { ssToast("बोलने के लिए पहले ‘✋ वाचन अनुमति’ दबाएँ"); return; }
    var wantUnmute = !!ssState.muted;
    if (wantUnmute) ssState._lastLocalUnmuteAt = ssServerNow();
    var liveMicTr = (ssState.localRawStream && ssState.localRawStream.active && ssState.localRawStream.getAudioTracks)
      ? ssState.localRawStream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; })
      : null;
    if (!liveMicTr) {
      ssState.acquiringMic = true;
      ssPrepareAndroidAudioForSpeaker().then(function() { return acquireRawMicStream(); }).then(function() {
        ssState.acquiringMic = false;
        ssState._lastLocalUnmuteAt = ssServerNow();
        setLocalMicMute(false);
        syncWebRTCPeers();
        if (ssState.sfuActive) ssSyncSfuTracks();
        ssToast("🎙️ आपका स्वर सजीव है");
      }).catch(function() {
        ssState.acquiringMic = false;
        ssToast("⚠️ कृपया माइक्रोफ़ोन अनुमति दें");
      });
      return;
    }
    setLocalMicMute(!wantUnmute);
    if (wantUnmute) {
      try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") window.KCAndroidAudio.enterCallAudioMode(!ssState.useEarpiece); } catch (eEm) {}
      if (ssState.sfuActive) {
        var uIcs = (ssState.sfuPc && ssState.sfuPc.iceConnectionState) || "";
        if (!ssState.sfuPc || uIcs === "failed" || uIcs === "disconnected" || uIcs === "closed") {
          ssRebuildSfuSession();
        } else if (!ssState.sfuLocalPublished) {
          ssSyncSfuTracks();
        } else if (ssState.sfuPc && ssState.sfuLocalMid && typeof ssState.sfuPc.getTransceivers === "function") {
          try {
            var trS = ssState.sfuPc.getTransceivers().find(function(x) { return String(x.mid) === String(ssState.sfuLocalMid); });
            if (trS && trS.sender && trS.sender.track !== liveMicTr && trS.sender.replaceTrack) {
              trS.sender.replaceTrack(liveMicTr).catch(function() {});
            }
          } catch (eRt) {}
        }
      }
      Object.keys(ssState.peers || {}).forEach(function(rpid) {
        var pe = ssState.peers[rpid];
        if (pe && pe.pc) ssEnsureLocalMicTrackOnPc(pe.pc, rpid);
      });
    }
    ssToast(ssState.muted ? "🔇 माइक मौन किया गया" : "🎙️ आपका स्वर सजीव है");
  };

  window.ssToggleRaiseHand = function() {
    if (!db || !ssState.activeRoomId) return;
    var _amAlreadyOnStage = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    if (!_amAlreadyOnStage && ssState.activeRoom && ssState.activeRoom.allowRequests === false) {
      ssToast("🔒 सूत्रधार ने अभी नए श्रोता अनुरोध बंद रखे हैं");
      return;
    }
    ssState.handRaised = !ssState.handRaised;
    var nowH = ssServerNow();
    if (ssState.participants && ssState.participants[ssState.myPeerId]) {
      ssState.participants[ssState.myPeerId].handRaised = ssState.handRaised;
      ssState.participants[ssState.myPeerId].handRaisedAt = ssState.handRaised ? nowH : 0;
    }
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("participants").doc(ssState.myPeerId)
      .set({ handRaised: ssState.handRaised, handRaisedAt: ssState.handRaised ? nowH : 0, present: true, leftAt: 0, lastSeen: nowH }, { merge: true }).catch(function() {});
    if (_amAlreadyOnStage) ssPublishSelfToStageSpeakersMap(false);
    ssToast(ssState.handRaised ? "✋ हाथ उठाया गया — सूत्रधार को तुरंत सूचना मिली ✓" : "✋ हाथ नीचे किया गया");
    renderSwarSabhaRoom();
  };

  // ==================== 6. KAVYA CHAUPAL SWAR-SABHA MODERATION, INVITATION & STEP-DOWN ACTIONS ====================
  window.ssInviteToStage = function(targetPeerId, inviteRole) {
    if (!db || !ssState.activeRoomId || !targetPeerId) return;
    if (!ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    var roleToSend = (inviteRole === "cohost") ? "cohost" : "speaker";
    var me = ssGetMyIdentity();
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("participants").doc(targetPeerId)
      .set({
        stageInviteRole: roleToSend,
        stageInviteBy: me.name || "सूत्रधार",
        stageInviteAt: ssServerNow(),
        handRaised: false
      }, { merge: true }).then(function() {
        ssToast(roleToSend === "cohost" ? "📩 सह-सूत्रधार आमन्त्रण भेजा गया (स्वीकार करते ही मंच पर आएँगे) ✓" : "📩 मंच पर बोलने का आमन्त्रण भेजा गया ✓");
        ssCloseActionSheet();
      }).catch(function() { ssToast("⚠️ आमन्त्रण भेजने में त्रुटि"); });
  };

  window.ssAcceptStageInvite = function() {
    if (!db || !ssState.activeRoomId || !ssState.stageInvite) return;
    var targetRole = (ssState.stageInvite.role === "cohost") ? "cohost" : "speaker";
    ssState.stageInvite = null;
    var roomRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    ssState.engineMode = "speaker";
    ssState.acquiringMic = true;
    ssState.muted = true; // ALWAYS start mic OFF when joining stage!
    ssPrepareAndroidAudioForSpeaker().then(function() { return acquireRawMicStream(); }).then(function() {
      ssState.acquiringMic = false;
      ssState.myRole = targetRole;
      ssState._stagePromotedAtMs = Date.now();
      if (targetRole === "cohost") {
        var coList = Array.isArray(ssState.activeRoom && ssState.activeRoom.cohostPeerIds)
          ? ssState.activeRoom.cohostPeerIds.slice() : [];
        if (coList.indexOf(ssState.myPeerId) === -1) coList.push(ssState.myPeerId);
        if (ssState.activeRoom) ssState.activeRoom.cohostPeerIds = coList;
        ssSyncRoomMetaToEdge({ cohostPeerIds: coList });
        roomRef.set({ cohostPeerIds: coList, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
      }
      ssState.handRaised = false;
      ssState.myMediaSessionId = "ms_" + Date.now();
      return roomRef.collection("participants").doc(ssState.myPeerId).set({
        role: targetRole,
        cohostApprovedByHostPeerId: (targetRole === "cohost" && ssState.activeRoom && ssState.activeRoom.hostPeerId) ? ssState.activeRoom.hostPeerId : "",
        muted: true,
        forceMuted: false,
        handRaised: false,
        stageInviteRole: "",
        mediaSessionId: ssState.myMediaSessionId,
        present: true,
        leftAt: 0,
        lastSeen: ssServerNow()
      }, { merge: true });
    }).then(function() {
      if (typeof ssState._escalateToSpeakerListeners === "function") ssState._escalateToSpeakerListeners(targetRole === "cohost");
      setLocalMicMute(true);
      ssPublishSelfToStageSpeakersMap(false);
      Object.keys(ssState.peers).forEach(closePeerConnection);
      syncWebRTCPeers();
      if (ssState.sfuActive) ssSyncSfuTracks();
      renderSwarSabhaRoom();
      ssToast("🎙️ आप मंच पर जुड़ गए हैं — माइक अभी बंद है, बोलने के लिए खोलें ✓");
    }).catch(function() {
      ssState.acquiringMic = false;
      ssState.engineMode = "listener";
      ssState._lastRoomPollAt = 0;
      ssPrepareAndroidAudioForListener();
      ssToast("⚠️ कृपया माइक्रोफ़ोन अनुमति दें ताकि आप मंच पर बोल सकें");
    });
  };

  window.ssDeclineStageInvite = function() {
    ssState.stageInvite = null;
    if (db && ssState.activeRoomId && ssState.myPeerId) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("participants").doc(ssState.myPeerId)
        .set({ stageInviteRole: "", handRaised: false }, { merge: true }).catch(function() {});
    }
    ssToast("आमन्त्रण विनम्रता से अस्वीकार किया गया — आप श्रोता-कक्ष में बने हैं");
    renderSwarSabhaRoom();
  };

  window.ssStepDownToListener = function() {
    if (!db || !ssState.activeRoomId || !ssState.myPeerId) return;
    if (ssState.myRole === "host") {
      ssToast("आप इस सभा के मुख्य सूत्रधार हैं — बोलना न हो तो माइक बंद रख सकते हैं");
      return;
    }
    if (ssState.myRole === "listener") return;
    var roomRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    if (ssState.myRole === "cohost" && ssState.activeRoom && Array.isArray(ssState.activeRoom.cohostPeerIds)) {
      var nextCo = ssState.activeRoom.cohostPeerIds.filter(function(x) { return x !== ssState.myPeerId; });
      ssState.activeRoom.cohostPeerIds = nextCo;
      ssSyncRoomMetaToEdge({ cohostPeerIds: nextCo });
      roomRef.set({ cohostPeerIds: nextCo, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
    }
    releaseMicStream();
    ssState.myRole = "listener";
    ssState.engineMode = "listener";
    ssState.useEarpiece = false;
    ssState.muted = true;
    ssState.handRaised = false;
    ssState.stageInvite = null;
    ssState.myMediaSessionId = "ms_" + Date.now();
    ssPublishSelfToStageSpeakersMap(true);
    if (ssState.sfuActive) ssSyncSfuTracks();
    ssPrepareAndroidAudioForListener();
    if (ssState.unsubRoom) { try { ssState.unsubRoom(); } catch (e) {} ssState.unsubRoom = null; }
    if (ssState.unsubParts) { try { ssState.unsubParts(); } catch (e) {} ssState.unsubParts = null; }
    if (ssState.unsubHands) { try { ssState.unsubHands(); } catch (e) {} ssState.unsubHands = null; }
    if (ssState.unsubReact) { try { ssState.unsubReact(); } catch (e) {} ssState.unsubReact = null; }
    ssState._lastRoomPollAt = 0;
    Object.keys(ssState.peers).forEach(closePeerConnection);
    roomRef.collection("participants").doc(ssState.myPeerId).set({
      role: "listener",
      muted: true,
      handRaised: false,
      stageInviteRole: "",
      sfuTrackName: "",
      mediaSessionId: ssState.myMediaSessionId,
      present: true,
      leftAt: 0,
      lastSeen: ssServerNow()
    }, { merge: true }).then(function() {
      syncWebRTCPeers();
      renderSwarSabhaRoom();
      ssCloseActionSheet();
      ssToast("🎧 आप मंच से उतरकर श्रोता-कक्ष में आ गए हैं ✓");
    }).catch(function() {});
  };

  window.ssSetParticipantRole = function(targetPeerId, newRole) {
    if (!db || !ssState.activeRoomId || !targetPeerId) return;
    if (!ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    var roomRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    if ((newRole === "speaker" || newRole === "cohost") && ssState.participants) {
      var curSpkCnt = Object.keys(ssState.participants).filter(function(k) { var x = ssState.participants[k]; return x && k !== targetPeerId && (x.role === "host" || x.role === "cohost" || x.role === "speaker"); }).length;
      if (curSpkCnt >= SS_MAX_STAGE_SPEAKERS) { ssToast("⚠️ एक समय में मंच पर अधिकतम " + SS_MAX_STAGE_SPEAKERS + " वाचक ही रह सकते हैं (श्रोता असीमित हैं)"); return; }
    }
    var coList = Array.isArray(ssState.activeRoom && ssState.activeRoom.cohostPeerIds)
      ? ssState.activeRoom.cohostPeerIds.slice() : [];
    if (newRole === "cohost" && !ssIsUserHostOfRoom(ssState.activeRoom, ssGetMyIdentity())) {
      ssToast("केवल मुख्य सूत्रधार ही सह-सूत्रधार नियुक्त कर सकते हैं");
      return;
    }
    if (newRole === "cohost") {
      if (coList.indexOf(targetPeerId) === -1) coList.push(targetPeerId);
    } else {
      coList = coList.filter(function(x) { return x !== targetPeerId; });
    }
    if (ssState.activeRoom) ssState.activeRoom.cohostPeerIds = coList;
    var metaSyncP = { cohostPeerIds: coList };
    if (newRole === "listener") metaSyncP.removeSpeakerPeerId = targetPeerId;
    ssSyncRoomMetaToEdge(metaSyncP);
    roomRef.set({ cohostPeerIds: coList, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
    // [v117 INSTANT ATOMIC ROLE TRANSITION]: Close sheet & update local UI immediately (zero stuck overlay / zero unresponsive buttons!)
    ssCloseActionSheet();
    if (!ssState._explicitListenerIds) ssState._explicitListenerIds = {};
    if (newRole === "listener") {
      ssState._explicitListenerIds[targetPeerId] = true;
      ssRemoveTargetFromEdgeSpeakers(targetPeerId);
      if (ssState.activeRoom && ssState.activeRoom.stageSpeakers) delete ssState.activeRoom.stageSpeakers[targetPeerId];
      if (ssState.participants && ssState.participants[targetPeerId]) {
        ssState.participants[targetPeerId].role = "listener";
        ssState.participants[targetPeerId].muted = true;
        ssState.participants[targetPeerId].stageInviteRole = "";
        ssState.participants[targetPeerId].stageInviteAt = 0;
      }
      if (window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.delete) {
        var delSp = {}; delSp["stageSpeakers." + targetPeerId] = firebase.firestore.FieldValue.delete();
        roomRef.update(delSp).catch(function() {});
      }
      syncWebRTCPeers();
      if (ssState.sfuActive) ssSyncSfuTracks();
    } else {
      delete ssState._explicitListenerIds[targetPeerId];
      if (ssState.participants && ssState.participants[targetPeerId]) {
        ssState.participants[targetPeerId].role = newRole;
        ssState.participants[targetPeerId].stageInviteRole = "";
        ssState.participants[targetPeerId].stageInviteAt = 0;
      }
      // [v118 INSTANT STAGE SYNC ACROSS ALL PHONES]: Immediately publish promoted speaker into stageSpeakers + Edge
      var curPtPr = (ssState.participants && ssState.participants[targetPeerId]) || {};
      var prevStgPr = (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[targetPeerId]) || {};
      var coAppPr = (newRole === "cohost" && ssState.activeRoom && ssState.activeRoom.hostPeerId) ? ssState.activeRoom.hostPeerId : "";
      var nextStgRec = Object.assign({}, prevStgPr, {
        peerId: targetPeerId,
        name: curPtPr.name || prevStgPr.name || "वाचक",
        email: curPtPr.email || prevStgPr.email || "",
        photo: (curPtPr.photo && curPtPr.photo.length < 35000) ? curPtPr.photo : (prevStgPr.photo || ""),
        role: newRole,
        muted: true,
        handRaised: false,
        sfuCapable: true,
        sfuActive: !!curPtPr.sfuActive,
        sfuSessionId: curPtPr.sfuSessionId || prevStgPr.sfuSessionId || "",
        sfuTrackName: curPtPr.sfuTrackName || prevStgPr.sfuTrackName || "",
        cohostApprovedByHostPeerId: coAppPr,
        present: true,
        leftAt: 0,
        lastSeen: ssServerNow()
      });
      if (ssState.activeRoom) {
        if (!ssState.activeRoom.stageSpeakers || typeof ssState.activeRoom.stageSpeakers !== "object") ssState.activeRoom.stageSpeakers = {};
        ssState.activeRoom.stageSpeakers[targetPeerId] = nextStgRec;
      }
      var updSpPatch = {};
      updSpPatch["stageSpeakers." + targetPeerId] = nextStgRec;
      roomRef.update(updSpPatch).catch(function() {
        var fbSp = { stageSpeakers: {} }; fbSp.stageSpeakers[targetPeerId] = nextStgRec;
        roomRef.set(fbSp, { merge: true }).catch(function() {});
      });
      try {
        fetch(ssGetWorkerBaseUrl() + "/sfu/room/speaker", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomId: ssState.activeRoomId, peerId: targetPeerId, remove: false, speaker: nextStgRec })
        }).catch(function() {});
      } catch (ePrE) {}
    }
    renderSwarSabhaRoom();
    var rolePayload = {
      role: newRole, handRaised: false, stageInviteRole: "", stageInviteAt: 0, present: true, leftAt: 0,
      forceMuted: (newRole === "listener"), muted: true,
      cohostApprovedByHostPeerId: (newRole === "cohost" && ssState.activeRoom && ssState.activeRoom.hostPeerId) ? ssState.activeRoom.hostPeerId : ""
    };
    roomRef.collection("participants").doc(targetPeerId).set(rolePayload, { merge: true }).then(function() {
      ssToast(newRole === "cohost" ? "👑 सह-सूत्रधार (Co-Host) बनाया गया ✓" : (newRole === "speaker" ? "🎙️ काव्य-वाचक बनाया गया ✓" : "🎧 श्रोता-कक्ष में भेजा गया ✓"));
    }).catch(function() {});
  };

  window.ssDenyHandRequest = function(targetPeerId) {
    if (!db || !ssState.activeRoomId || !targetPeerId) return;
    if (ssState.participants && ssState.participants[targetPeerId]) ssState.participants[targetPeerId].handRaised = false;
    if (ssState.raisedHandsMap && ssState.raisedHandsMap[targetPeerId]) delete ssState.raisedHandsMap[targetPeerId];
    if (ssState.seenRaisedHandIds && ssState.seenRaisedHandIds[targetPeerId]) delete ssState.seenRaisedHandIds[targetPeerId];
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("participants").doc(targetPeerId)
      .set({ handRaised: false, handRaisedAt: 0 }, { merge: true }).then(function() {
        ssToast("अनुरोध अस्वीकार किया गया");
        if (ssState.openDrawer === "hands") updateSwarSabhaHandsListInPlace();
        renderSwarSabhaFooter();
      }).catch(function() {});
  };

  window.ssMuteParticipant = function(targetPeerId) {
    if (!db || !ssState.activeRoomId || !targetPeerId) return;
    var meM = ssGetMyIdentity();
    if (!ssCanMuteRoom(ssState.activeRoom, meM)) return;
    var isAdmAct = ssIsAppAdmin() && !ssIsUserHostOfRoom(ssState.activeRoom, meM);
    ssCloseActionSheet();
    var rRefM = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    if (ssState.participants && ssState.participants[targetPeerId]) {
      ssState.participants[targetPeerId].muted = true;
    }
    if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[targetPeerId]) {
      ssState.activeRoom.stageSpeakers[targetPeerId].muted = true;
      var mPatch = {}; mPatch["stageSpeakers." + targetPeerId + ".muted"] = true;
      rRefM.update(mPatch).catch(function() {});
    }
    renderSwarSabhaRoom();
    rRefM.collection("participants").doc(targetPeerId)
      .set({ forceMuted: true, forceMutedAt: ssServerNow(), forceMutedByAdmin: isAdmAct, muted: true }, { merge: true }).then(function() {
        ssToast("🔇 प्रतिभागी का माइक मौन किया गया ✓");
      }).catch(function() {});
  };

  window.ssMuteAllSpeakers = function() {
    if (!db || !ssState.activeRoomId) return;
    var meAll = ssGetMyIdentity();
    if (!ssCanMuteRoom(ssState.activeRoom, meAll)) return;
    var isAdmAll = ssIsAppAdmin() && !ssIsUserHostOfRoom(ssState.activeRoom, meAll);
    var muteTsAll = ssServerNow();
    ssState.lastMuteAllAt = muteTsAll;
    var rRefA = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    // 1. Broadcast room-level muteAllAt + muteAllBy to Firestore & Cloudflare Edge
    ssSyncRoomMetaToEdge({ muteAllAt: muteTsAll, muteAllBy: meAll.peerId, muteAllByAdmin: isAdmAll });
    rRefA.set({ muteAllAt: muteTsAll, muteAllBy: meAll.peerId, muteAllByAdmin: isAdmAll }, { merge: true }).catch(function() {});
    // 2. Atomically mute all other stage speakers in stageSpeakers + participant docs as instant 100% failsafe!
    var stgMutePatch = {};
    var mutedCnt = 0;
    var allSpkMap = Object.assign({}, (ssState.activeRoom && ssState.activeRoom.stageSpeakers) || {}, ssState.participants || {});
    Object.keys(allSpkMap).forEach(function(pidA) {
      if (!pidA || pidA === ssState.myPeerId) return;
      var pA = allSpkMap[pidA];
      if (!pA || (pA.role !== "host" && pA.role !== "cohost" && pA.role !== "speaker")) return;
      if (pA.role === "host" && !isAdmAll) return;
      mutedCnt++;
      if (ssState.participants && ssState.participants[pidA]) ssState.participants[pidA].muted = true;
      if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[pidA]) {
        ssState.activeRoom.stageSpeakers[pidA].muted = true;
        stgMutePatch["stageSpeakers." + pidA + ".muted"] = true;
      }
      rRefA.collection("participants").doc(pidA)
        .set({ forceMuted: true, forceMutedAt: muteTsAll, forceMutedByAdmin: isAdmAll, muted: true }, { merge: true }).catch(function() {});
    });
    if (Object.keys(stgMutePatch).length) rRefA.update(stgMutePatch).catch(function() {});
    renderSwarSabhaRoom();
    ssToast("🔇 मंच के सभी वाचकों" + (mutedCnt ? (" (" + mutedCnt + ")") : "") + " को मौन किया गया ✓");
  };

  window.ssToggleAllowRequests = function() {
    if (!db || !ssState.activeRoomId || !ssState.activeRoom || !ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    var nextVal = !(ssState.activeRoom.allowRequests !== false);
    ssSyncRoomMetaToEdge({ allowRequests: nextVal });
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .set({ allowRequests: nextVal }, { merge: true }).then(function() {
        ssToast(nextVal ? "✋ श्रोताओं के वाचन अनुरोध चालू किए गए ✓" : "🔒 वाचन अनुरोध बंद किए गए");
      }).catch(function() {});
  };

  window.ssRemoveParticipant = function(targetPeerId) {
    if (!db || !ssState.activeRoomId || !targetPeerId || !ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    if (ssState.activeRoom && ssState.activeRoom.hostPeerId === targetPeerId) { ssToast("मुख्य सूत्रधार को हटाया नहीं जा सकता"); return; }
    var roomRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId);
    var kickedPatch = {}; kickedPatch[targetPeerId] = true;
    var coList = Array.isArray(ssState.activeRoom && ssState.activeRoom.cohostPeerIds)
      ? ssState.activeRoom.cohostPeerIds.filter(function(x) { return x !== targetPeerId; }) : [];
    if (ssState.activeRoom) {
      ssState.activeRoom.cohostPeerIds = coList;
      if (!ssState.activeRoom.kickedPeers) ssState.activeRoom.kickedPeers = {};
      ssState.activeRoom.kickedPeers[targetPeerId] = true;
    }
    ssSyncRoomMetaToEdge({ cohostPeerIds: coList, kickedPeers: kickedPatch, removeSpeakerPeerId: targetPeerId });
    ssRemoveTargetFromEdgeSpeakers(targetPeerId);
    if (ssState.participants && ssState.participants[targetPeerId]) delete ssState.participants[targetPeerId];
    roomRef.set({ kickedPeers: kickedPatch, cohostPeerIds: coList, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
    if (window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.delete) {
      var delKickSp = {}; delKickSp["stageSpeakers." + targetPeerId] = firebase.firestore.FieldValue.delete();
      roomRef.update(delKickSp).catch(function() {});
    }
    syncWebRTCPeers();
    if (ssState._explicitLeftIds) ssState._explicitLeftIds[targetPeerId] = true;
    roomRef.collection("participants").doc(targetPeerId).set({ kicked: true, present: false, leftAt: ssServerNow(), role: "listener", muted: true, sfuTrackName: "" }, { merge: true }).then(function() {
      setTimeout(function() { roomRef.collection("participants").doc(targetPeerId).delete().catch(function() {}); }, 900);
    }).catch(function() {
      roomRef.collection("participants").doc(targetPeerId).delete().catch(function() {});
    });
    closePeerConnection(targetPeerId);
    ssCloseActionSheet();
    ssToast("🚫 प्रतिभागी को स्वर-सभा से हटा दिया गया ✓");
  };

  window.ssCloseActionSheet = function() {
    document.querySelectorAll("#ss-action-sheet-ov").forEach(function(el) { try { el.remove(); } catch (e) {} });
  };

  window.ssOpenMemberControlSheet = function(targetPeerId) {
    var p = ssState.participants[targetPeerId];
    if (!p) return;
    var me = ssGetMyIdentity();
    var canMod = ssCanModerateRoom(ssState.activeRoom, me);
    var canMuteAny = ssCanMuteRoom(ssState.activeRoom, me);
    var amHostOrAdm = ssIsUserHostOfRoom(ssState.activeRoom, me);
    if (targetPeerId === ssState.myPeerId) {
      ssCloseActionSheet();
      var canSpkSelf = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      var ovS = document.createElement("div");
      ovS.id = "ss-action-sheet-ov";
      ovS.onclick = function(ev) { if (ev.target === ovS) ssCloseActionSheet(); };
      var selfBtns = "";
      if (canSpkSelf) {
        selfBtns += '<button type="button" class="ss-sheet-btn gold" onclick="ssCloseActionSheet(); ssToggleMic()">' + (ssState.muted ? '🎙️ माइक खोलें (बोलना शुरू करें)' : '🔇 माइक बंद करें (पाठ समाप्त)') + '</button>';
        if (ssState.myRole !== "host") {
          selfBtns += '<button type="button" class="ss-sheet-btn" onclick="ssStepDownToListener()">🎧 मंच से उतरें (श्रोता बनें)</button>';
        }
      } else {
        selfBtns += '<button type="button" class="ss-sheet-btn gold" onclick="ssCloseActionSheet(); ssToggleRaiseHand()">' + (ssState.handRaised ? '✕ बोलने का अनुरोध वापस लें' : '✋ मंच पर बोलने हेतु हाथ उठाएँ') + '</button>';
      }
      selfBtns += '<button type="button" class="ss-sheet-btn" onclick="ssCloseActionSheet(); ssToggleDrawer(\'read\')">📖 कविता खोलकर पढ़ें / पेस्ट करें</button>';
      selfBtns += '<button type="button" class="ss-sheet-btn danger" onclick="ssCloseActionSheet(); ssCloseOrLeave()">🚪 स्वर-सभा से बाहर निकलें (Leave)</button>';
      selfBtns += '<button type="button" class="ss-sheet-btn" style="justify-content:center; opacity:0.8;" onclick="ssCloseActionSheet()">बंद करें</button>';
      ovS.innerHTML =
        '<div class="ss-action-sheet-card">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">' +
            '<div><div style="font-size:16px; font-weight:800; color:#FEF08A;">' + ssEsc(p.name) + ' (आप)</div>' +
            '<div style="font-size:11.5px; color:rgba(255,249,236,0.75);">अपनी भूमिका व माइक नियंत्रण</div></div>' +
            '<button type="button" class="ss-hdr-pill" onclick="ssCloseActionSheet()">✕</button>' +
          '</div>' + selfBtns +
        '</div>';
      document.body.appendChild(ovS);
      return;
    }
    ssCloseActionSheet();
    var ov = document.createElement("div");
    ov.id = "ss-action-sheet-ov";
    ov.onclick = function(ev) { if (ev.target === ov) ssCloseActionSheet(); };

    var isTargetHost = (p.role === "host");
    var isTargetCo = (p.role === "cohost");
    var isTargetSpeaker = (p.role === "speaker");
    var isTargetListener = !isTargetHost && !isTargetCo && !isTargetSpeaker;

    var btns = "";
    if (canMod && !isTargetHost) {
      if (isTargetListener) {
        btns += '<button type="button" class="ss-sheet-btn gold" onclick="ssSetParticipantRole(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'),\'speaker\')">🎙️ सीधे मंच पर लाएँ (तुरंत वाचक • माइक बंद रहेगा)</button>';
        btns += '<button type="button" class="ss-sheet-btn" onclick="ssInviteToStage(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'),\'speaker\')">📩 आमन्त्रण भेजें (सहमति से आएँ)</button>';
      }
      if (amHostOrAdm) {
        btns += isTargetCo
          ? '<button type="button" class="ss-sheet-btn" onclick="ssSetParticipantRole(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'),\'speaker\')">👤 सह-सूत्रधार पद हटाएँ (केवल वाचक रखें)</button>'
          : '<button type="button" class="ss-sheet-btn" style="border-color:#D8B4FE; color:#F3E8FF;" onclick="ssSetParticipantRole(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'),\'cohost\')">👑 सीधे सह-सूत्रधार (Co-Host) बनाएँ</button>';
      }
      if (!isTargetListener) {
        btns += '<button type="button" class="ss-sheet-btn" onclick="ssMuteParticipant(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'))">🔇 इनका माइक मौन करें</button>';
        btns += '<button type="button" class="ss-sheet-btn" onclick="ssSetParticipantRole(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'),\'listener\')">🎧 मंच से उतारें (श्रोता-कक्ष में भेजें)</button>';
      }
      btns += '<button type="button" class="ss-sheet-btn danger" onclick="ssRemoveParticipant(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'))">🚫 स्वर-सभा से हटाएँ (Remove & Block)</button>';
    } else if (canMuteAny && !isTargetListener) {
      btns += '<button type="button" class="ss-sheet-btn gold" onclick="ssMuteParticipant(kcSafeDec(\'' + kcSafeArg(p.peerId) + '\'))">🔇 इनका माइक मौन करें (एडमिन अधिकार)</button>';
    }
    if (p.name && typeof window.openPoetProfile === "function") {
      btns += '<button type="button" class="ss-sheet-btn" onclick="ssCloseActionSheet(); ssToggleMinimize(); openPoetProfile(kcSafeDec(\'' + kcSafeArg(p.name || '') + '\'))">👤 कवि प्रोफ़ाइल देखें</button>';
    }
    btns += '<button type="button" class="ss-sheet-btn danger" onclick="ssCloseActionSheet(); if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'swarsabha_user\', kcSafeDec(\'' + kcSafeArg(p.peerId || '') + '\'), kcSafeDec(\'' + kcSafeArg((ssState.activeRoom && ssState.activeRoom.title) || 'स्वर-सभा') + '\'), kcSafeDec(\'' + kcSafeArg(p.name || '') + '\'))">🚩 इस सदस्य की रिपोर्ट / ब्लॉक करें</button>';
    btns += '<button type="button" class="ss-sheet-btn" style="justify-content:center; opacity:0.8;" onclick="ssCloseActionSheet()">रद्द करें</button>';

    ov.innerHTML =
      '<div class="ss-action-sheet-card">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:16px; font-weight:800; color:#FEF08A;">' + ssEsc(p.name) + '</div>' +
            '<div style="font-size:11.5px; color:rgba(255,249,236,0.75);">वर्तमान भूमिका: ' + (isTargetHost ? "सूत्रधार" : (isTargetCo ? "सह-सूत्रधार" : (isTargetSpeaker ? "काव्य-वाचक" : "श्रोता"))) + (!p.sfuActive ? ' • <span style="color:#FDE047;">पुराना ऐप वर्ज़न</span>' : ' • <span style="color:#86EFAC;">नया SFU ✓</span>') + '</div>' +
          '</div>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssCloseActionSheet()">✕</button>' +
        '</div>' +
        btns +
      '</div>';
    document.body.appendChild(ov);
  };

  window.ssToggleRecordingManual = function() {
    if (!ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) {
      ssToast("केवल सूत्रधार या सह-सूत्रधार रिकॉर्डिंग नियंत्रित कर सकते हैं");
      return;
    }
    if (ssState.isRecording) {
      var rid = ssState.activeRoomId;
      var rObj = ssState.activeRoom || {};
      var hadRealSignal = !!ssState.recHasSignal;
      stopSabhaAudioRecordingAsync().then(function(rec) {
        if (rec && rec.blob && rec.blob.size > 600 && rid) {
          if (!hadRealSignal) {
            ssToast("⚠️ चेतावनी: रिकॉर्डिंग में ध्वनि सिग्नल बहुत कम था — सुनिश्चित करें कि बोलते समय माइक चालू (🎙️) हो");
          }
          var clipNum = (Array.isArray(rObj.clips) ? rObj.clips.length : 0) + 1;
          var clipId = rid + "__clip_" + Date.now();
          var clipTitle = "काव्यपाठ रिकॉर्डिंग #" + clipNum + " (" + ssFmtSec(rec.durSec) + ")";
          var localUrl = URL.createObjectURL(rec.blob);
          ssState.replayUrlsById[clipId] = localUrl;
          var clipMeta = {
            clipId: clipId,
            title: clipTitle,
            durSec: rec.durSec,
            mime: rec.mime || "audio/webm",
            sizeBytes: rec.blob.size,
            savedAt: Date.now(),
            audioUrl: "",
            audioChunkCount: 0
          };
          var existingClips = Array.isArray(rObj.clips) ? rObj.clips.slice() : [];
          existingClips.push(clipMeta);
          if (ssState.activeRoom) {
            ssState.activeRoom.clips = existingClips;
            ssState.activeRoom.hasRecording = true;
          }
          saveSsRecToDB(clipId, rec.blob, { title: clipTitle, roomId: rid });
          ssToast("⏹️ " + clipTitle + " सहेजी गई — क्लाउड पर अपलोड हो रही है…");
          var roomDocRef = db && db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(rid);
          ssSyncRoomMetaToEdge({ clips: existingClips });
          if (roomDocRef) {
            roomDocRef.set({
              hasRecording: true,
              clips: existingClips,
              audioExpiresAt: Date.now() + SS_SEVEN_DAYS_MS,
              updatedAt: ssServerNow()
            }, { merge: true }).catch(function() {});
          }
          uploadSsRecordingToCloud(clipId, rec.blob).then(function(upRes) {
            if (upRes && (upRes.url || upRes.chunkCount > 0)) {
              clipMeta.audioUrl = upRes.url || "";
              clipMeta.audioChunkCount = upRes.chunkCount || 0;
              clipMeta.audioCloudMode = upRes.mode || "cloud";
              var latestClips = (ssState.activeRoom && Array.isArray(ssState.activeRoom.clips)) ? ssState.activeRoom.clips.slice() : existingClips;
              var cIdx = latestClips.findIndex(function(c) { return c && c.clipId === clipId; });
              if (cIdx !== -1) latestClips[cIdx] = clipMeta;
              if (ssState.activeRoomId === rid) ssSyncRoomMetaToEdge({ clips: latestClips });
              if (roomDocRef) {
                var cPatch = {
                  hasRecording: true,
                  clips: latestClips,
                  audioExpiresAt: Date.now() + SS_SEVEN_DAYS_MS,
                  updatedAt: Date.now()
                };
                if (!rObj.audioUrl && upRes.url) {
                  cPatch.audioUrl = upRes.url;
                  cPatch.audioDurationSec = rec.durSec;
                }
                roomDocRef.set(cPatch, { merge: true }).catch(function() {});
              }
              ssToast("☁️ " + clipTitle + " क्लाउड पर सुरक्षित (विगत स्वर-सभा में उपलब्ध) ✓");
              renderSwarSabhaRoom();
            }
          });
        } else {
          ssToast("⚠️ रिकॉर्डिंग बहुत छोटी थी या ऑडियो नहीं मिला");
        }
        renderSwarSabhaRoom();
      });
    } else {
      try { var _uCtx = ensureRecAudioCtx(); if (_uCtx && _uCtx.state === "suspended") _uCtx.resume().catch(function() {}); } catch (eUc) {}
      var anyOtherSpeaking = Object.keys(ssState.participants || {}).some(function(pid) {
        var p = ssState.participants[pid];
        return p && pid !== ssState.myPeerId && (p.role === "host" || p.role === "cohost" || p.role === "speaker") && !p.muted;
      });
      var amSpkNow = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      if (amSpkNow && ssState.muted && !anyOtherSpeaking) {
        ssCloseActionSheet();
        var shR = document.createElement("div");
        shR.id = "ss-action-sheet-ov";
        shR.onclick = function(ev) { if (ev.target === shR) ssCloseActionSheet(); };
        shR.innerHTML =
          '<div class="ss-action-sheet-card">' +
            '<div class="font-royal" style="font-size:19px; color:#FEF08A; margin-bottom:6px;">🎙️ आपका माइक अभी बंद है</div>' +
            '<div style="font-size:12px; color:rgba(255,249,236,0.85); margin-bottom:12px; line-height:1.5;">मंच पर अभी कोई अन्य वक्ता भी अनम्यूट नहीं है। आपकी सहमति के बिना माइक चालू नहीं किया जाता — चुनें:</div>' +
            '<button type="button" class="ss-sheet-btn gold" style="justify-content:center;" onclick="ssStartRecWithChoice(true)">🎙️ माइक चालू कर रिकॉर्ड शुरू करें</button>' +
            '<button type="button" class="ss-sheet-btn" style="justify-content:center;" onclick="ssStartRecWithChoice(false)">⏺️ माइक बंद रखकर मंच रिकॉर्ड करें</button>' +
            '<button type="button" class="ss-sheet-btn" style="justify-content:center; opacity:0.8;" onclick="ssCloseActionSheet()">रद्द करें</button>' +
          '</div>';
        document.body.appendChild(shR);
        return;
      }
      startSabhaAudioRecording();
      ssToast("⏺️ काव्यपाठ ऑडियो रिकॉर्डिंग शुरू ✓");
      renderSwarSabhaRoom();
    }
  };

  window.ssStartRecWithChoice = function(unmuteMe) {
    ssCloseActionSheet();
    try { var _uCtx2 = ensureRecAudioCtx(); if (_uCtx2 && _uCtx2.state === "suspended") _uCtx2.resume().catch(function() {}); } catch (eUc2) {}
    if (unmuteMe) setLocalMicMute(false);
    startSabhaAudioRecording();
    ssToast(unmuteMe ? "🎙️ माइक चालू व रिकॉर्डिंग शुरू — अब काव्यपाठ करें ✓" : "⏺️ मंच रिकॉर्डिंग शुरू (आपका माइक बंद है) ✓");
    renderSwarSabhaRoom();
  };

  window.ssPlayClipById = function(roomId, clipId) {
    try { if (typeof window.kcStopRealMusicNow === "function") window.kcStopRealMusicNow(); } catch (ePm) {}
    var roomObj = (ssState.activeRoom && ssState.activeRoom.id === roomId)
      ? ssState.activeRoom
      : (ssState.archivedRooms || []).find(function(x) { return x && x.id === roomId; });
    var clip = roomObj && Array.isArray(roomObj.clips) ? roomObj.clips.find(function(c) { return c && c.clipId === clipId; }) : null;
    if (ssState.replayUrlsById[clipId]) {
      if (ssState.activeRoomId === roomId) renderSwarSabhaRoom(); else renderSwarSabhaLobby();
      return;
    }
    ssToast("⏳ रिकॉर्डेड काव्यपाठ लोड हो रहा है…");
    var proxyDoc = {
      id: clipId,
      title: (clip && clip.title) || "काव्यपाठ रिकॉर्डिंग",
      audioUrl: (clip && clip.audioUrl) || "",
      audioChunkCount: (clip && clip.audioChunkCount) || 0,
      durSec: (clip && clip.durSec) || 0,
      audioMime: (clip && clip.mime) || "audio/webm"
    };
    fetchSsRecordingBlob(proxyDoc).then(function(blob) {
      if (!blob) { ssToast("⚠️ यह क्लिप अभी उपलब्ध नहीं है"); return; }
      ssState.replayUrlsById[clipId] = URL.createObjectURL(blob);
      ssState._forceClipsRerender = true;
      ssState._forceLobbyRerender = true;
      if (ssState.activeRoomId === roomId) renderSwarSabhaRoom(); else renderSwarSabhaLobby();
      ssToast("▶️ रिकॉर्डेड काव्यपाठ चालू ✓");
    });
  };

  window.ssDeleteClipById = function(roomId, clipId) {
    if (!roomId || !clipId) return;
    var roomObj = (ssState.activeRoom && ssState.activeRoom.id === roomId)
      ? ssState.activeRoom
      : (ssState.archivedRooms || []).find(function(x) { return x && x.id === roomId; });
    if (!roomObj) return;
    var me = ssGetMyIdentity();
    if (!ssIsUserHostOfRoom(roomObj, me) && !ssCanModerateRoom(roomObj, me) && !ssIsAppAdmin()) {
      ssToast("केवल सूत्रधार या एडमिन रिकॉर्डिंग हटा सकते हैं");
      return;
    }
    var doDel = function() {
      var nextClips = (Array.isArray(roomObj.clips) ? roomObj.clips : []).filter(function(c) { return c && c.clipId !== clipId; });
      roomObj.clips = nextClips;
      if (ssState.replayUrlsById[clipId]) { try { URL.revokeObjectURL(ssState.replayUrlsById[clipId]); } catch (e) {} delete ssState.replayUrlsById[clipId]; }
      if (typeof deleteSsRecFromDB === "function") { try { deleteSsRecFromDB(clipId); } catch (eDb) {} }
      if (ssState.activeRoomId === roomId) ssSyncRoomMetaToEdge({ clips: nextClips });
      if (db && typeof ROOT_COL !== "undefined") {
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).set({
          clips: nextClips,
          hasRecording: !!(nextClips.length || roomObj.audioUrl || Number(roomObj.audioChunkCount || 0) > 0),
          updatedAt: ssServerNow()
        }, { merge: true }).catch(function() {});
        // Clean up orphaned audio chunks for this clip so Firestore 1GB free storage never bloats!
        db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(clipId).get().then(function(snapC) {
          if (snapC && !snapC.empty) snapC.docs.forEach(function(dc) { dc.ref.delete().catch(function() {}); });
        }).catch(function() {});
      }
      ssState._forceClipsRerender = true;
      ssState._forceLobbyRerender = true;
      if (ssState.activeRoomId === roomId) renderSwarSabhaRoom(); else renderSwarSabhaLobby();
      ssToast("🗑️ रिकॉर्डेड काव्यपाठ हटा दिया गया ✓");
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ क्लिप हटाएँ", "क्या आप इस रिकॉर्डेड ऑडियो क्लिप को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", doDel);
    } else {
      doDel();
    }
  };

  window.ssDownloadClipById = function(roomId, clipId) {
    var roomObj = (ssState.activeRoom && ssState.activeRoom.id === roomId)
      ? ssState.activeRoom
      : (ssState.archivedRooms || []).find(function(x) { return x && x.id === roomId; });
    var clip = roomObj && Array.isArray(roomObj.clips) ? roomObj.clips.find(function(c) { return c && c.clipId === clipId; }) : null;
    ssToast("⏳ डाउनलोड हेतु तैयार हो रहा है…");
    var proxyDoc = {
      id: clipId,
      title: (clip && clip.title) || "kavyapaath",
      audioUrl: (clip && clip.audioUrl) || "",
      audioChunkCount: (clip && clip.audioChunkCount) || 0,
      durSec: (clip && clip.durSec) || 0,
      audioMime: (clip && clip.mime) || "audio/webm"
    };
    fetchSsRecordingBlob(proxyDoc).then(function(blob) {
      if (!blob) { ssToast("⚠️ डाउनलोड के लिए ऑडियो उपलब्ध नहीं मिला"); return; }
      downloadSsAudioBlob(blob, proxyDoc.title, proxyDoc.audioMime || blob.type);
    });
  };

  window.ssShareSpaceLink = function(title, hostName, isReplay, roomId) {
    var rid = String(roomId || ssState.activeRoomId || (ssState.activeRoom && ssState.activeRoom.id) || "").trim();
    var t = title || (ssState.activeRoom && ssState.activeRoom.title) || "काव्य चौपाल स्वर-सभा";
    var h = hostName || (ssState.activeRoom && ssState.activeRoom.hostName) || "काव्य चौपाल";
    var appUrl = (typeof window.kcBuildDeepLink === "function")
      ? window.kcBuildDeepLink("swarsabha", rid, { t: t, sub: h, m: isReplay ? "replay" : "live" })
      : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open?type=swarsabha";
    var msg = isReplay
      ? ("🎧 *काव्य चौपाल स्वर-सभा रिप्ले*\n🪔 " + t + "\nसूत्रधार: " + h + "\n\nसीधे ऐप में रिकॉर्डिंग सुनने (या ऐप इंस्टॉल करने) के लिए क्लिक करें:\n" + appUrl)
      : ("🔴 *सजीव स्वर-सभा चल रही है!*\n🪔 " + t + "\nसूत्रधार: " + h + "\n\nसीधे लाइव स्वर-सभा में जुड़ने (या ऐप इंस्टॉल करने) के लिए क्लिक करें:\n" + appUrl);
    if (navigator.share) {
      navigator.share({ title: t + " — काव्य चौपाल स्वर-सभा", text: msg, url: appUrl }).catch(function() {
        window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
      });
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
    }
  };

  window.ssConfirmEndSabhaDialog = function() {
    var me = ssGetMyIdentity();
    if (!ssState.activeRoomId || !ssIsExactRoomCreator(ssState.activeRoom, me)) {
      ssToast("केवल इस सभा को आरम्भ करने वाले सूत्रधार ही सभा समाप्त कर सकते हैं");
      return;
    }
    ssCloseActionSheet();
    var ov = document.createElement("div");
    ov.id = "ss-action-sheet-ov";
    ov.onclick = function(ev) { if (ev.target === ov) ssCloseActionSheet(); };
    ov.innerHTML =
      '<div class="ss-action-sheet-card">' +
        '<div class="font-royal" style="font-size:20px; color:#FEF08A; margin-bottom:6px;">🪔 स्वर-सभा समाप्त करें?</div>' +
        '<div style="font-size:12.5px; color:rgba(255,249,236,0.85); margin-bottom:13px;">यह सभा सभी प्रतिभागियों के लिए समाप्त हो जाएगी' + (ssState.isRecording ? ' और आपकी पूरी ऑडियो रिकॉर्डिंग रिप्ले व डाउनलोड के लिए सहेजी जाएगी।' : '।') + '</div>' +
        '<button type="button" class="ss-sheet-btn danger" style="justify-content:center;" onclick="ssEndSabhaForAll()">⏹️ हाँ, सभा समाप्त करें व सहेजें</button>' +
        '<button type="button" class="ss-sheet-btn" style="justify-content:center;" onclick="ssCloseActionSheet()">रद्द करें (सभा जारी रखें)</button>' +
      '</div>';
    document.body.appendChild(ov);
  };

  window.ssEndSabhaForAll = function() {
    ssCloseActionSheet();
    var roomId = ssState.activeRoomId;
    var roomObj = ssState.activeRoom;
    var me = ssGetMyIdentity();
    if (!db || !roomId) return;
    if (!ssIsExactRoomCreator(roomObj, me)) return;
    if (ssState._endingRoomId === roomId) return;
    ssState._endingRoomId = roomId;

    var endNow = ssServerNow();
    // STEP 1 (0ms INSTANT CLOSE): End room in Firestore FIRST so ALL participants close instantaneously!
    if (ssState._justCreatedRoom && ssState._justCreatedRoom.doc && ssState._justCreatedRoom.doc.id === roomId) ssState._justCreatedRoom = null;
    ssMarkRoomEndedPersistent(roomId, endNow);
    ssState.rooms = (ssState.rooms || []).filter(function(x) { return x && x.id !== roomId; });
    renderSwarSabhaHomeBanner();
    var roomDocRef = db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId);
    if (ssState.heartbeatTimer) { clearInterval(ssState.heartbeatTimer); ssState.heartbeatTimer = null; }
    ssWriteRoomEndedReliable(roomDocRef, { active: false, status: "ended", endedAt: endNow, updatedAt: endNow, stageSpeakers: {} }, 3);
    ssCallWorkerEndRoomNow(roomId);
    ssPurgeEdgeLobbyNow();
    ssToast(ssState.isRecording ? "⏹️ सभा समाप्त — ऑडियो रिकॉर्डिंग सुरक्षित सहेजी जा रही है…" : "🪔 स्वर-सभा समाप्त की जा रही है…");

    stopSabhaAudioRecordingAsync().then(function(recRes) {
      var savedClips = (roomObj && Array.isArray(roomObj.clips)) ? roomObj.clips.filter(function(c) { return c && c.clipId; }) : [];
      var patch = { active: false, status: "ended", endedAt: endNow, updatedAt: Date.now() };
      if (savedClips.length) {
        patch.clips = savedClips;
        patch.hasRecording = true;
        patch.audioExpiresAt = endNow + SS_SEVEN_DAYS_MS;
      }
      var finishUI = function(hasAudio) {
        var optArch = Object.assign({}, roomObj || { id: roomId, title: "काव्य चौपाल स्वर-सभा", hostName: me.name }, patch);
        ssState.archivedRooms = [optArch].concat((ssState.archivedRooms || []).filter(function(x) { return x && x.id !== roomId; })).slice(0, 25);
        leaveSwarSabhaRoom(true);
        renderSwarSabhaLobby();
        kcLoadSwarSabhaArchiveOnDemand(true);
        ssToast((hasAudio || savedClips.length)
          ? ("✅ स्वर-सभा समाप्त — " + (savedClips.length ? (savedClips.length + " रिकॉर्डेड काव्यपाठ ") : "ऑडियो रिप्ले ") + "विगत सभा में उपलब्ध ✨")
          : "🪔 स्वर-सभा ससम्मान सम्पन्न हुई");
      };

      if (recRes && recRes.blob && recRes.blob.size > 600) {
        if (ssState.replayUrlsById[roomId]) { try { URL.revokeObjectURL(ssState.replayUrlsById[roomId]); } catch (e) {} }
        var bUrl = URL.createObjectURL(recRes.blob);
        ssState.replayUrlsById[roomId] = bUrl;
        ssState.lastEndedReplay = {
          roomId: roomId,
          title: (roomObj && roomObj.title) || "काव्य चौपाल स्वर-सभा",
          hostName: (roomObj && roomObj.hostName) || me.name,
          durSec: recRes.durSec,
          blobUrl: bUrl,
          blob: recRes.blob,
          mime: recRes.mime
        };
        patch.hasRecording = true;
        patch.audioDurationSec = recRes.durSec;
        patch.audioMime = recRes.mime;
        patch.audioSizeBytes = recRes.blob.size;
        patch.audioExpiresAt = endNow + SS_SEVEN_DAYS_MS;
        patch.audioWarningSent = false;
        ssState.cloudSyncStatusById[roomId] = "⏳ क्लाउड सिंक हो रहा है…";
        return saveSsRecToDB(roomId, recRes.blob, { title: (roomObj && roomObj.title) || "स्वर-सभा" }).then(function() {
          var _endWriteP = Promise.race([roomDocRef.set(patch, { merge: true }).catch(function(){}), new Promise(function(rT){ setTimeout(rT, 5000); })]);
          return _endWriteP.then(function() {
            finishUI(true);
            uploadSsRecordingToCloud(roomId, recRes.blob).then(function(upRes) {
              if (upRes && (upRes.url || upRes.chunkCount > 0)) {
                var cPatch = {
                  hasRecording: true,
                  audioCloudMode: upRes.mode || "cloud",
                  audioExpiresAt: endNow + SS_SEVEN_DAYS_MS,
                  audioWarningSent: false,
                  updatedAt: Date.now()
                };
                if (upRes.url) cPatch.audioUrl = upRes.url;
                if (upRes.chunkCount) cPatch.audioChunkCount = upRes.chunkCount;
                ssState.cloudSyncStatusById[roomId] = "☁️ क्लाउड सुरक्षित ✓";
                roomDocRef.set(cPatch, { merge: true }).then(function() {
                  kcLoadSwarSabhaArchiveOnDemand(true);
                }).catch(function() {});
                ssToast("☁️ स्वर-सभा रिकॉर्डिंग क्लाउड में सुरक्षित हो गई (7 दिन तक उपलब्ध) ✓");
              } else {
                ssState.cloudSyncStatusById[roomId] = "📱 फ़ोन में सुरक्षित";
                renderSwarSabhaLobby();
              }
            });
          });
        });
      }
      return Promise.race([roomDocRef.set(patch, { merge: true }).catch(function(){}), new Promise(function(rT){ setTimeout(rT, 5000); })]).then(function() { finishUI(false); });
    }).catch(function() {
      roomDocRef.set({ active: false, status: "ended", endedAt: endNow, updatedAt: Date.now() }, { merge: true }).catch(function() {});
      leaveSwarSabhaRoom(true);
      renderSwarSabhaLobby();
    });
  };

  window.ssForceEndRoomFromLobby = function(roomId) {
    if (!db || !roomId) return;
    var r = ssState.rooms.find(function(x) { return x && x.id === roomId; });
    if (!r) return;
    if (!ssIsExactRoomCreator(r, ssGetMyIdentity())) { ssToast("केवल सभा शुरू करने वाले सूत्रधार ही इसे समाप्त कर सकते हैं"); return; }
    if (ssState._justCreatedRoom && ssState._justCreatedRoom.doc && ssState._justCreatedRoom.doc.id === roomId) ssState._justCreatedRoom = null;
    ssMarkRoomEndedPersistent(roomId, Date.now());
    ssState.rooms = (ssState.rooms || []).filter(function(x) { return x && x.id !== roomId; });
    renderSwarSabhaHomeBanner();
    ssState._forceLobbyRerender = true;
    renderSwarSabhaLobby();
    ssCallWorkerEndRoomNow(roomId);
    ssWriteRoomEndedReliable(db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId),
      { active: false, status: "ended", endedAt: ssServerNow(), updatedAt: ssServerNow(), stageSpeakers: {} }, 3).then(function() {
        ssToast("🪔 स्वर-सभा समाप्त कर दी गई ✓");
      }).catch(function() {});
  };

  window.ssDismissJustEndedReplay = function() { ssState.lastEndedReplay = null; ssState._forceLobbyRerender = true; renderSwarSabhaLobby(); };

  window.ssPlayArchiveById = function(roomId) {
    var playLoadedArchive = function(ar) {
      if (!ar) { ssToast("⚠️ इस सभा की रिकॉर्डिंग उपलब्ध नहीं मिली"); return; }
      if (ssState.replayUrlsById[roomId]) { renderSwarSabhaLobby(); return; }
      // If full-room recording is absent but recorded clips exist, play the first clip seamlessly!
      var hasMainAud = !!(ar.audioUrl || Number(ar.audioChunkCount || 0) > 0 || (ssState.lastEndedReplay && ssState.lastEndedReplay.roomId === roomId));
      var firstClip = (!hasMainAud && Array.isArray(ar.clips)) ? ar.clips.find(function(c) { return c && c.clipId && (c.audioUrl || Number(c.audioChunkCount || 0) > 0); }) : null;
      if (firstClip && typeof window.ssPlayClipById === "function") {
        window.ssPlayClipById(roomId, firstClip.clipId);
        return;
      }
      ssToast("⏳ ऑडियो रिकॉर्डिंग लोड हो रही है…");
      fetchSsRecordingBlob(ar).then(function(blob) {
        if (!blob) { ssToast("⚠️ इस सभा की रिकॉर्डिंग इस डिवाइस या क्लाउड पर उपलब्ध नहीं है"); return; }
        if (ssState.replayUrlsById[roomId]) { try { URL.revokeObjectURL(ssState.replayUrlsById[roomId]); } catch (e) {} }
        ssState.replayUrlsById[roomId] = URL.createObjectURL(blob);
        ssState._forceLobbyRerender = true;
        renderSwarSabhaLobby();
        ssToast("▶️ स्वर-सभा रिप्ले चालू ✓");
      });
    };
    var ar = ssState.archivedRooms.find(function(x) { return x && x.id === roomId; });
    if (!ar && ssState.lastEndedReplay && ssState.lastEndedReplay.roomId === roomId) ar = { id: roomId, title: ssState.lastEndedReplay.title };
    if (ar) { playLoadedArchive(ar); return; }
    // Cold-boot WhatsApp deep-link recovery: fetch single archived room directly if archivedRooms list has not finished loading yet!
    if (db && typeof ROOT_COL !== "undefined" && roomId) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).get().then(function(sn) {
        if (sn && sn.exists) {
          var fetched = Object.assign({ id: sn.id }, sn.data() || {});
          if (!ssState.archivedRooms.some(function(x) { return x && x.id === fetched.id; })) {
            ssState.archivedRooms = [fetched].concat(ssState.archivedRooms || []);
          }
          playLoadedArchive(fetched);
        } else {
          ssToast("⚠️ इस स्वर-सभा की रिकॉर्डिंग उपलब्ध नहीं है");
        }
      }).catch(function() { ssToast("⚠️ रिकॉर्डिंग लोड करने में त्रुटि"); });
    }
  };

  window.ssDownloadArchiveById = function(roomId) {
    var ar = ssState.archivedRooms.find(function(x) { return x && x.id === roomId; });
    if (!ar && ssState.lastEndedReplay && ssState.lastEndedReplay.roomId === roomId) {
      downloadSsAudioBlob(ssState.lastEndedReplay.blob, ssState.lastEndedReplay.title, ssState.lastEndedReplay.mime);
      return;
    }
    if (!ar) return;
    ssToast("⏳ डाउनलोड हेतु ऑडियो तैयार हो रहा है…");
    fetchSsRecordingBlob(ar).then(function(blob) {
      if (!blob) { ssToast("⚠️ इस सभा की रिकॉर्डिंग उपलब्ध नहीं है"); return; }
      downloadSsAudioBlob(blob, ar.title || "swarsabha", ar.audioMime || blob.type);
    });
  };

  window.ssDeleteArchivedSabha = function(roomId) {
    if (!roomId) return;
    var me = ssGetMyIdentity();
    var ar = ssState.archivedRooms.find(function(x) { return x && x.id === roomId; });
    if (ar && !ssCanDeleteArchive(ar, me)) {
      ssToast("⚠️ केवल इस सभा के सूत्रधार या एडमिन ही रिकॉर्डिंग हटा सकते हैं");
      return;
    }
    var titleTxt = (ar && ar.title) ? ("“" + ar.title + "”") : "इस स्वर-सभा रिकॉर्डिंग";
    var performDelete = function() {
      ssState.archivedRooms = (ssState.archivedRooms || []).filter(function(x) { return x && x.id !== roomId; });
      if (ssState.lastEndedReplay && ssState.lastEndedReplay.roomId === roomId) {
        ssState.lastEndedReplay = null;
      }
      if (ssState.replayUrlsById[roomId]) {
        try { URL.revokeObjectURL(ssState.replayUrlsById[roomId]); } catch (e) {}
        delete ssState.replayUrlsById[roomId];
      }
      deleteSsRecFromDB(roomId);
      renderSwarSabhaLobby();

      if (db && typeof ROOT_COL !== "undefined") {
        var tasks = [];
        var delRoomP = (typeof window.cloudDeleteDoc === "function")
          ? window.cloudDeleteDoc(SS_COL, roomId).then(function(okD) { if (okD === false) throw new Error("क्लाउड से डिलीट नहीं हो सका"); })
          : db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).delete();
        tasks.push(delRoomP);
        try {
          var chunkColIds = [roomId];
          if (ar && Array.isArray(ar.clips)) {
            ar.clips.forEach(function(cl) {
              if (cl && cl.clipId) {
                chunkColIds.push(cl.clipId);
                deleteSsRecFromDB(cl.clipId);
              }
            });
          }
          chunkColIds.forEach(function(cidDel) {
            tasks.push(
              db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(cidDel).get().then(function(snap) {
                if (snap && !snap.empty) {
                  return Promise.all(snap.docs.map(function(d) { return d.ref.delete().catch(function() {}); }));
                }
              }).catch(function() {})
            );
          });
        } catch (ec) {}
        Promise.all(tasks).then(function() {
          ssToast("🗑️ स्वर-सभा रिकॉर्डिंग स्थायी रूप से हटा दी गई ✓");
          renderSwarSabhaLobby();
        }).catch(function(err) {
          ssToast("⚠️ क्लाउड से हटाने में समस्या: " + ((err && err.message) || "कृपया पुनः प्रयास करें"));
        });
      } else {
        ssToast("🗑️ स्वर-सभा रिकॉर्डिंग हटा दी गई ✓");
      }
    };

    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ स्वर-सभा रिकॉर्डिंग हटाएँ", "क्या आप " + titleTxt + " को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", performDelete);
    } else {
      performDelete();
    }
  };

  // ==================== 7. TIMER, PINNED POEM, CHAT, NET MODE & LEAVE ====================
  window.ssChangeNetMode = function(modeKey) {
    if (!SS_NET_PROFILES[modeKey]) return;
    ssState.netMode = modeKey;
    Object.keys(ssState.peers).forEach(function(pid) { applySenderBitrate(ssState.peers[pid].pc); });
    ssToast("📶 ध्वनि गति: " + SS_NET_PROFILES[modeKey].label);
    renderSwarSabhaRoom();
  };

  window.ssStart3MinBellTimer = function() {
    if (!db || !ssState.activeRoomId || !ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    var endAt = ssServerNow() + 180000;
    ssSyncRoomMetaToEdge({ timerEndAt: endAt });
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .set({ timerEndAt: endAt }, { merge: true }).catch(function() {});
    playSoftTempleBell();
    ssToast("⏱️ 3 मिनट काव्य-पाठ चक्र आरम्भ!");
  };

  function syncRecitationTimerUI() {
    if (ssState.timerInterval) { clearInterval(ssState.timerInterval); ssState.timerInterval = null; }
    var room = ssState.activeRoom;
    if (!room || !room.timerEndAt || room.timerEndAt <= ssServerNow()) return;
    var bellRung = false;
    ssState.timerInterval = setInterval(function() {
      var el = document.getElementById("ss-bell-timer-badge");
      if (!ssState.activeRoom || !ssState.activeRoom.timerEndAt) { clearInterval(ssState.timerInterval); ssState.timerInterval = null; return; }
      var rem = Math.max(0, Math.ceil((ssState.activeRoom.timerEndAt - ssServerNow()) / 1000));
      if (el) el.textContent = "⏱️ " + ssFmtSec(rem);
      if (rem === 0 && !bellRung) {
        bellRung = true; playSoftTempleBell(); ssToast("🔔 3 मिनट काव्य-पाठ समय पूर्ण!");
        clearInterval(ssState.timerInterval); ssState.timerInterval = null;
      }
    }, 500);
  }

  window.ssFilterPinPoemsInPlace = function(rawQ) {
    var sel = document.getElementById("ss-pin-poem-select");
    var cntEl = document.getElementById("ss-pin-poem-cnt");
    if (!sel) return;
    var q = String(rawQ || "").trim();
    var allP = (window.state && Array.isArray(state.poems)) ? state.poems : [];
    var filtered = !q ? allP : allP.filter(function(p) {
      if (!p) return false;
      var hay = (p.title || "") + " " + (p.poet || "") + " " + (p.genre || "");
      return (typeof window.kcSmartHindiMatch === "function")
        ? window.kcSmartHindiMatch(hay, q)
        : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
    });
    sel.innerHTML = '<option value="">— ' + (q ? ('मिलती कविताएँ (' + filtered.length + ') चुनें') : ('ऐप की कोई कविता चुनें (' + allP.length + ')')) + ' —</option>' +
      filtered.map(function(p) {
        return '<option value="' + ssEsc(p.id) + '">' + ssEsc(p.title) + ' — ' + ssEsc(p.poet) + (p.genre ? (' (' + ssEsc(p.genre) + ')') : '') + '</option>';
      }).join("");
    if (cntEl) cntEl.textContent = String(filtered.length);
  };

  window.ssOnPinPoemSelected = function(poemId) {
    var customTxt = document.getElementById("ss-pin-custom-text");
    var prevInfo = document.getElementById("ss-pin-sel-info");
    if (!poemId) {
      ssState.pinDraftTitle = "";
      ssState.pinDraftPoet = "";
      if (prevInfo) prevInfo.textContent = "";
      return;
    }
    var found = (state && Array.isArray(state.poems)) ? state.poems.find(function(p) { return p && p.id === poemId; }) : null;
    if (!found) return;
    ssState.pinDraftTitle = found.title || "";
    ssState.pinDraftPoet = found.poet || "";
    if (customTxt) customTxt.value = found.content || "";
    if (prevInfo) prevInfo.textContent = "✅ चयनित: " + (found.title || "") + (found.poet ? (" — " + found.poet) : "") + " (अब नीचे 'मंच पर पिन करें' दबाएँ)";
  };

  window.ssSavePinnedPoem = function() {
    if (!db || !ssState.activeRoomId) return;
    var sel = document.getElementById("ss-pin-poem-select");
    var customTxt = document.getElementById("ss-pin-custom-text");
    var t = ssState.pinDraftTitle || "", pt = ssState.pinDraftPoet || "", txt = "";
    if (sel && sel.value) {
      var found = (state && Array.isArray(state.poems)) ? state.poems.find(function(p) { return p && p.id === sel.value; }) : null;
      if (found) { t = found.title || t; pt = found.poet || pt; txt = found.content || ""; }
    }
    if (customTxt && customTxt.value.trim()) {
      txt = customTxt.value.trim();
      if (!t) t = "गोष्ठी विषय / काव्य-पट्ट";
    }
    if (!txt) {
      ssToast("⚠️ कृपया सूची से कोई कविता चुनें या नीचे पंक्तियाँ/विषय लिखें");
      return;
    }
    if (ssState.activeRoom) {
      ssState.activeRoom.pinnedTitle = t;
      ssState.activeRoom.pinnedPoet = pt;
      ssState.activeRoom.pinnedText = txt;
    }
    ssSyncRoomMetaToEdge({ pinnedTitle: t, pinnedPoet: pt, pinnedText: txt });
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .set({ pinnedTitle: t, pinnedPoet: pt, pinnedText: txt, updatedAt: ssServerNow() }, { merge: true }).then(function() {
        ssToast("📜 काव्य-पट्ट मंच पर सबसे ऊपर प्रदर्शित हुआ ✓");
        ssToggleDrawer("");
        renderSwarSabhaRoom();
        var bEl = document.getElementById("ss24-body");
        if (bEl) bEl.scrollTop = 0;
      }).catch(function() { ssToast("काव्य-पट्ट सेव करने में त्रुटि"); });
  };

  window.ssClearPinnedPoem = function() {
    if (!db || !ssState.activeRoomId) return;
    if (ssState.activeRoom) {
      ssState.activeRoom.pinnedTitle = "";
      ssState.activeRoom.pinnedPoet = "";
      ssState.activeRoom.pinnedText = "";
    }
    ssSyncRoomMetaToEdge({ pinnedTitle: "", pinnedPoet: "", pinnedText: "" });
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .set({ pinnedTitle: "", pinnedPoet: "", pinnedText: "", updatedAt: ssServerNow() }, { merge: true }).then(function() {
        ssToast("काव्य-पट्ट हटाया गया");
        renderSwarSabhaRoom();
      }).catch(function() {});
  };

  window.ssSendChatMsg = function() {
    var inp = document.getElementById("ss-chat-input");
    var txt = inp ? inp.value.trim() : "";
    if (!txt) { ssToast("कृपया पहले कोई संदेश लिखें"); return; }
    if (!db || !ssState.activeRoomId) return;
    var me = ssGetMyIdentity();
    inp.value = "";
    var msgId = "m_" + Date.now() + "_" + Math.floor(Math.random() * 9999);
    var msgObj = { id: msgId, from: me.name, peerId: me.peerId, text: txt, createdAt: ssServerNow() };
    ssState.chatMsgs.push(msgObj);
    ssState.lastReadChatCount = ssState.chatMsgs.length;
    updateSwarSabhaChatListInPlace();
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("chat").doc(msgId)
      .set({ from: me.name, peerId: me.peerId, text: txt, createdAt: msgObj.createdAt }).catch(function() {});
  };

  var SS_READ_SPEEDS = [0.3, 0.5, 0.7, 0.9, 1.2, 1.6];
  var _ssReadRunning = false;
  var _ssReadLastSpeed = 0.5;

  function ssStopReadAutoScroll() {
    _ssReadRunning = false;
    ssState.myReadScrollSpeed = 0;
    if (ssState.myReadScrollRaf) { try { cancelAnimationFrame(ssState.myReadScrollRaf); } catch (e) {} ssState.myReadScrollRaf = null; }
    ssState.myReadScrollLastTs = 0;
    var sb = document.getElementById("ss-read-scroll-btn");
    if (sb) { sb.classList.remove("muted"); sb.classList.add("active-gold"); sb.textContent = "▶️ चलाएँ"; }
  }
  window.ssStopReadAutoScroll = ssStopReadAutoScroll;

  window.ssResetReadScroll = function() {
    ssStopReadAutoScroll();
    var el = document.getElementById("ss-read-view-box");
    if (el) { el.scrollTop = 0; ssState.myReadScrollY = 0; }
  };

  window.ssStepReadSpeed = function(dir) {
    var cur = _ssReadLastSpeed || 0.5;
    var idx = 1;
    for (var i = 0; i < SS_READ_SPEEDS.length; i++) {
      if (Math.abs(SS_READ_SPEEDS[i] - cur) < Math.abs(SS_READ_SPEEDS[idx] - cur)) idx = i;
    }
    var nextIdx = Math.max(0, Math.min(SS_READ_SPEEDS.length - 1, idx + (Number(dir) || 1)));
    _ssReadLastSpeed = SS_READ_SPEEDS[nextIdx];
    if (_ssReadRunning) ssState.myReadScrollSpeed = _ssReadLastSpeed;
    var lbl = document.getElementById("ss-read-spd-lbl");
    if (lbl) lbl.textContent = _ssReadLastSpeed + "x";
  };

  window.ssToggleReadAutoScroll = function() {
    if (_ssReadRunning) {
      ssStopReadAutoScroll();
      return;
    }
    var viewEl = document.getElementById("ss-read-view-box");
    if (!viewEl) {
      ssState.myReadMode = "read";
      renderSwarSabhaDrawer(true);
      viewEl = document.getElementById("ss-read-view-box");
    }
    if (!viewEl) return;
    _ssReadRunning = true;
    ssState.myReadScrollSpeed = _ssReadLastSpeed || 0.5;
    ssState.myReadScrollY = viewEl.scrollTop;
    ssState.myReadScrollLastTs = 0;
    var sb = document.getElementById("ss-read-scroll-btn");
    if (sb) { sb.classList.remove("active-gold"); sb.classList.add("muted"); sb.textContent = "⏹️ रोकें"; }
    var lbl = document.getElementById("ss-read-spd-lbl");
    if (lbl) lbl.textContent = ssState.myReadScrollSpeed + "x";
    if (!ssState.myReadScrollRaf) {
      var stepRead = function(ts) {
        var el = document.getElementById("ss-read-view-box");
        if (!el || !_ssReadRunning || !ssState.myReadScrollSpeed || ssState.openDrawer !== "read") { ssStopReadAutoScroll(); return; }
        if (!ssState.myReadScrollLastTs) { ssState.myReadScrollLastTs = ts; ssState.myReadScrollY = el.scrollTop; }
        else {
          var dt = Math.min(50, Math.max(0, ts - ssState.myReadScrollLastTs));
          ssState.myReadScrollLastTs = ts;
          ssState.myReadScrollY += dt * 0.020 * ssState.myReadScrollSpeed;
          var maxS = Math.max(0, el.scrollHeight - el.clientHeight);
          if (ssState.myReadScrollY >= maxS - 0.5) { el.scrollTop = maxS; ssStopReadAutoScroll(); return; }
          el.scrollTop = ssState.myReadScrollY;
        }
        ssState.myReadScrollRaf = requestAnimationFrame(stepRead);
      };
      ssState.myReadScrollRaf = requestAnimationFrame(stepRead);
    }
  };

  window.ssToggleReadPicker = function() {
    ssState.readPickerOpen = !ssState.readPickerOpen;
    renderSwarSabhaDrawer(true);
  };

  window.ssToggleHostTools = function() {
    ssState.hostToolsOpen = !ssState.hostToolsOpen;
    renderSwarSabhaRoom();
  };

  window.ssUpdateLiveVideoLink = function() {
    if (!db || !ssState.activeRoomId || !ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    var inp = document.getElementById("ss-live-yt-inp");
    var raw = inp ? inp.value.trim() : "";
    var ytId = (typeof extractYouTubeId === "function") ? extractYouTubeId(raw) : "";
    if (!ytId && /^[A-Za-z0-9_-]{11}$/.test(raw)) ytId = raw;
    if (ssState.activeRoom) { ssState.activeRoom.youtubeId = ytId; ssState.activeRoom.socialLiveUrl = raw; }
    ssSyncRoomMetaToEdge({ youtubeId: ytId });
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId).set({
      youtubeId: ytId,
      socialLiveUrl: raw,
      updatedAt: ssServerNow()
    }, { merge: true }).then(function() {
      ssToast(raw ? "📡 लाइव सोशल मीडिया लिंक सभा से जुड़ गया ✓" : "लाइव लिंक हटाया गया");
      renderSwarSabhaDrawer(true);
    }).catch(function() {});
  };

  function ssApplyDynamicRoomMusicVolume() {
    var rm = ssState.activeRoom && ssState.activeRoom.roomMusic;
    var el = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
    if (!el) return;
    if (ssState.localMusicMuted || ssState.speakerAudioMuted) {
      el.volume = 0;
      if (ssState.recGains && ssState.recGains.__bgmusic__ && !ssState.recSidechainInt) {
        try { ssState.recGains.__bgmusic__.gain.value = (rm && rm.playing) ? (ssState.anySpeakingNow ? 0.05 : 0.15) : 0; } catch (eRg) {}
      }
      return;
    }
    // [v113] While 60ms real-time sidechain auto-leveler is active, let it smoothly own BOTH el.volume & recGains.__bgmusic__ (zero 220ms volume pumping!)
    if (ssState.recSidechainInt) return;
    var baseVol = (rm && typeof rm.volume === "number")
      ? Math.max(0.02, Math.min(0.60, Number(rm.volume)))
      : ((window.chaupalStudioState && Number(window.chaupalStudioState.musicVolume)) || 0.22);
    // [v112] Anti-AEC Voice Preservation: Unmuted speaker on bare loudspeaker gets whisper-soft local music (0.012/0.040)
    // so Android Hardware AEC/NS/AGC NEVER shreds vocal clarity; listeners & headset users hear full rich music!
    var _speakingVoiceNow = !!(ssState.anySpeakingNow || (ssState._localSpeakingUntilMs && Date.now() < ssState._localSpeakingUntilMs));
    var _amSpkD = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var _bareUnmutedD = !!(_amSpkD && !ssState.muted && !ssIsHeadsetActiveNow() && !ssState.useEarpiece);
    var playVol = _bareUnmutedD
      ? (_speakingVoiceNow ? 0.012 : Math.min(0.040, baseVol * 0.22))
      : (_speakingVoiceNow ? (baseVol * 0.30) : baseVol);
    var clampedVol = Math.max(0.012, Math.min(0.60, playVol));
    el.volume = clampedVol;
    if (ssState.recGains && ssState.recGains.__bgmusic__) {
      try { ssState.recGains.__bgmusic__.gain.value = _speakingVoiceNow ? 0.05 : 0.15; } catch (eRg2) {}
    }
  }

  function ssApplySyncedRoomMusic(rm) {
    if (!ssState.activeRoomId) return;
    if (!rm || !rm.playing || (!rm.trackId && !rm.trackUrl)) {
      if (ssState.activeRoomMusicSig) {
        ssState.activeRoomMusicSig = "";
        if (typeof window.kcStopRealMusicNow === "function") window.kcStopRealMusicNow();
      }
      return;
    }
    if (ssState.localMusicMuted || ssState.speakerAudioMuted) {
      var elM = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
      if (elM && !elM.paused) elM.volume = 0;
      return;
    }
    var sig = String(rm.trackId || "") + "|" + String(rm.trackUrl || "") + "|" + String(rm.startedAt || 0);
    if (ssState.activeRoomMusicSig !== sig) {
      ssState.activeRoomMusicSig = sig;
      if (typeof window.kcPlaySyncedMusicByMeta === "function") {
        window.kcPlaySyncedMusicByMeta(rm);
      } else if (rm.trackId && typeof window.kcPlayRealMusicById === "function") {
        window.kcPlayRealMusicById(rm.trackId);
      }
    }
    setTimeout(ssApplyDynamicRoomMusicVolume, 120);
    if (ssState.isRecording && typeof window.kcGetRealMusicAudioElement === "function") {
      var bgElR = window.kcGetRealMusicAudioElement();
      if (bgElR) setTimeout(function() { window.kcTapBgMusicIntoSwarSabhaRec(bgElR); }, 350);
    }
  }

  function ssBroadcastRoomMusic(roomMusicObj) {
    if (!ssState.activeRoomId) return;
    if (ssState.activeRoom) ssState.activeRoom.roomMusic = roomMusicObj;
    ssSyncRoomMetaToEdge({ roomMusic: roomMusicObj });
    if (db) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .set({ roomMusic: roomMusicObj, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
    }
  }

  window.ssToggleLocalMusicMute = function() {
    ssState.localMusicMuted = !ssState.localMusicMuted;
    var el = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
    if (ssState.localMusicMuted) {
      if (el) el.volume = 0;
      ssToast("🔇 बैकग्राउंड संगीत केवल आपके फ़ोन पर बंद है");
    } else {
      ssState.activeRoomMusicSig = "";
      if (ssState.activeRoom && ssState.activeRoom.roomMusic) ssApplySyncedRoomMusic(ssState.activeRoom.roomMusic);
      ssToast("🎵 सभा का बैकग्राउंड संगीत चालू ✓");
    }
    renderSwarSabhaRoom();
    if (ssState.openDrawer === "music") renderSwarSabhaDrawer(true);
  };

  window.ssSetRoomMusicVolume = function(val) {
    var v = Math.max(0.04, Math.min(0.60, parseFloat(val) || 0.22));
    if (typeof window.kcSetRealMusicVolume === "function") window.kcSetRealMusicVolume(v);
    var amSpkVol = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var curRm = ssState.activeRoom && ssState.activeRoom.roomMusic;
    if (amSpkVol && curRm && curRm.playing) {
      var updRm = Object.assign({}, curRm, { volume: v });
      ssState.activeRoom.roomMusic = updRm;
      clearTimeout(ssState._musVolSyncTmr);
      ssState._musVolSyncTmr = setTimeout(function() { ssBroadcastRoomMusic(updRm); }, 380);
    }
    ssApplyDynamicRoomMusicVolume();
  };

  window.ssToggleRealMusic = function(trackId) {
    if (!trackId) return;
    var amSpkM = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    if (!amSpkM) {
      ssToast("🎵 सभा का संगीत मंच के सूत्रधार या वाचक ही बदल सकते हैं");
      return;
    }
    var curRm = ssState.activeRoom && ssState.activeRoom.roomMusic;
    var curId = (curRm && curRm.playing && curRm.trackId) ? curRm.trackId : ((typeof window.kcGetActiveRealMusicId === "function") ? window.kcGetActiveRealMusicId() : "");
    if (curId && curId === trackId) {
      window.ssStopRealMusic();
      return;
    }
    var allTr = (typeof window.kcGetAllRealMusicTracks === "function") ? window.kcGetAllRealMusicTracks() : [];
    var trObj = allTr.find(function(x) { return x && x.id === trackId; }) || { id: trackId, name: "महफ़िल धुन", url: "" };
    var me = ssGetMyIdentity();
    var vol = (window.chaupalStudioState && Number(window.chaupalStudioState.musicVolume)) || 0.22;
    ssState.localMusicMuted = false;
    if (trObj.url && /^https?:\/\//i.test(trObj.url)) {
      var nextRm = {
        trackId: trObj.id,
        trackName: trObj.name || "महफ़िल धुन",
        trackUrl: trObj.url,
        playing: true,
        volume: vol,
        startedAt: ssServerNow(),
        startedBy: me.name || "सूत्रधार",
        startedByPeerId: me.peerId
      };
      ssBroadcastRoomMusic(nextRm);
      ssApplySyncedRoomMusic(nextRm);
      ssToast("🎵 ‘" + (trObj.name || "धुन") + "’ पूरी स्वर-सभा (सभी श्रोताओं व रिकॉर्डिंग) में शुरू ✓");
    } else {
      if (typeof window.kcPlayRealMusicById === "function") window.kcPlayRealMusicById(trackId);
      setTimeout(function() {
        var bgEl = (typeof window.kcGetRealMusicAudioElement === "function") ? window.kcGetRealMusicAudioElement() : null;
        if (bgEl && ssState.isRecording) window.kcTapBgMusicIntoSwarSabhaRec(bgEl);
      }, 300);
      ssToast("🎵 निजी MP3 चालू (सभी श्रोताओं के लिए ऊपर की 9 आधिकारिक धुनें चुनें)");
    }
    renderSwarSabhaRoom();
    renderSwarSabhaDrawer(true);
    renderSwarSabhaFooter();
  };

  window.ssStopRealMusic = function() {
    var amSpkM = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    ssState.activeRoomMusicSig = "";
    if (typeof window.kcStopRealMusicNow === "function") window.kcStopRealMusicNow();
    if (amSpkM && ssState.activeRoomId) {
      ssBroadcastRoomMusic({ trackId: "", trackName: "", trackUrl: "", playing: false, volume: 0.22, startedAt: 0, startedBy: "" });
      ssToast("⏹️ पूरी स्वर-सभा का बैकग्राउंड संगीत बंद कर दिया गया");
    }
    renderSwarSabhaRoom();
    renderSwarSabhaDrawer(true);
    renderSwarSabhaFooter();
  };

  window.kcOnSwarSabhaMusicStateChanged = function() {
    if (!ssState.activeRoomId) return;
    if (ssState.openDrawer === "music") renderSwarSabhaDrawer(true);
    renderSwarSabhaFooter();
  };

  window.ssSetReadMode = function(mode) {
    ssStopReadAutoScroll();
    ssState.myReadMode = (mode === "edit") ? "edit" : "read";
    renderSwarSabhaDrawer(true);
  };

  window.ssAdjustReadFont = function(delta) {
    ssState.myReadFontSize = Math.max(13, Math.min(26, Number(ssState.myReadFontSize || 16) + Number(delta || 0)));
    var v = document.getElementById("ss-read-view-box");
    var p = document.getElementById("ss-read-poem-pad");
    if (v) v.style.fontSize = ssState.myReadFontSize + "px";
    if (p) p.style.fontSize = ssState.myReadFontSize + "px";
  };

  function ssGetFilteredReadPoems() {
    var allP = (window.state && Array.isArray(state.poems)) ? state.poems : [];
    var qR = String(ssState.myReadPoemSearch || "").trim();
    var me = ssGetMyIdentity();
    var myEm = String(me.email || "").toLowerCase().trim();
    var normNm = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(s) { return String(s || "").trim().toLowerCase(); };
    var myNm = normNm(me.name);
    return allP.filter(function(p) {
      if (!p || !p.id) return false;
      if (ssState.myReadOnlyMine) {
        var pEm = String(p.ownerEmail || p.email || "").toLowerCase().trim();
        var pNm = normNm(p.poet);
        if (!((myEm && pEm && myEm === pEm) || (myNm && pNm && (pNm === myNm || pNm.indexOf(myNm + " ") === 0)))) return false;
      }
      if (!qR) return true;
      var hay = (p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.content || "");
      return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, qR) : (hay.toLowerCase().indexOf(qR.toLowerCase()) !== -1);
    });
  }

  function ssBuildReadHitsHtml(list, qR) {
    if (!qR && !ssState.myReadOnlyMine) return "";
    if (!list.length) {
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:9px;background:rgba(127,29,29,0.3);color:#FCA5A5;font-size:11.5px;margin-bottom:6px;">' +
        '<span>❌ कोई मिलान रचना नहीं मिली</span><button type="button" class="ss-hdr-pill" onclick="window.ssClearReadSearch()">✕ बंद</button></div>';
    }
    return '<div style="border-radius:10px;background:rgba(16,4,8,0.92);border:1px solid rgba(247,220,139,0.65);margin-bottom:7px;overflow:hidden;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px;background:rgba(91,17,24,0.9);font-size:11px;color:#FDE047;font-weight:800;">' +
        '<span>✅ ' + list.length + ' रचनाएँ मिलीं — टैप कर पढ़ें</span>' +
        '<button type="button" class="ss-hdr-pill" style="padding:2px 7px;font-size:10.5px;" onclick="window.ssClearReadSearch()">✕ बंद</button>' +
      '</div>' +
      '<div style="max-height:125px;overflow-y:auto;padding:5px;display:flex;flex-direction:column;gap:4px;">' +
        list.slice(0, 35).map(function(p) {
          return '<button type="button" onclick="window.ssPickReadPoem(kcSafeDec(\'' + kcSafeArg(p.id) + '\'))" style="text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(247,220,139,0.35);background:rgba(255,253,247,0.1);color:#FFFDF7;font-family:inherit;font-size:12px;cursor:pointer;">' +
            '<strong style="color:#FEF08A;">📜 ' + ssEsc(p.title) + '</strong> <span style="font-size:11px;color:#E5E7EB;">— ' + ssEsc(p.poet) + '</span></button>';
        }).join("") +
      '</div></div>';
  }

  window.ssClearReadSearch = function() {
    ssState.myReadPoemSearch = "";
    ssState.myReadOnlyMine = false;
    renderSwarSabhaDrawer(true);
  };

  window.ssToggleReadOnlyMine = function() {
    ssState.myReadOnlyMine = !ssState.myReadOnlyMine;
    renderSwarSabhaDrawer(true);
  };

  window.ssFilterReadPoems = function(val) {
    ssState.myReadPoemSearch = String(val || "");
    var list = ssGetFilteredReadPoems();
    var hitsBox = document.getElementById("ss-read-hits-box");
    if (hitsBox) hitsBox.innerHTML = ssBuildReadHitsHtml(list, ssState.myReadPoemSearch.trim());
    var sel = document.getElementById("ss-read-poem-sel");
    if (sel) {
      var qR = ssState.myReadPoemSearch.trim();
      sel.innerHTML = '<option value="">' + (qR ? (list.length ? ('✅ ' + list.length + ' रचनाएँ मिलीं — चुनें') : '❌ कोई रचना नहीं मिली') : ('— ऐप से रचना चुनें (कुल ' + list.length + ') —')) + '</option>' +
        list.slice(0, 120).map(function(p) { return '<option value="' + ssEsc(p.id) + '"' + (ssState.myReadPoemId === p.id ? ' selected' : '') + '>' + ssEsc(p.title) + ' — ' + ssEsc(p.poet) + '</option>'; }).join("");
    }
  };

  window.ssPickReadPoem = function(pid) {
    if (!pid) return;
    ssState.myReadPoemId = pid;
    var pm = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === pid; }) : null;
    if (pm) {
      ssState.myReadPoemText = "✦ " + (pm.title || "") + " (" + (pm.poet || "") + ") ✦\n\n" + (pm.content || "");
      ssState.myReadPoemSearch = "";
      ssState.myReadMode = "read";
      ssState.readPickerOpen = false;
      renderSwarSabhaDrawer(true);
      ssToast("📖 ‘" + (pm.title || "रचना") + "’ पठन पटल में लोड हो गई ✓");
    }
  };

  window.ssUpdateReadPad = function(val) { ssState.myReadPoemText = String(val || ""); };
  window.ssClearReadPad = function() {
    ssStopReadAutoScroll();
    ssState.myReadPoemId = ""; ssState.myReadPoemText = "";
    renderSwarSabhaDrawer(true);
  };
  window.ssCopyReadPad = function() {
    var t = ssState.myReadPoemText || "";
    if (!t) { ssToast("पठन पटल खाली है"); return; }
    if (typeof window.kcCopyTextUniversal === "function") {
      window.kcCopyTextUniversal(t, "📋 कविता कॉपी हो गई ✓");
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function() { ssToast("📋 कविता कॉपी हो गई ✓"); }).catch(function() {});
    }
  };
  window.ssPasteReadPad = function() {
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function(txt) {
        if (!txt || !txt.trim()) { ssToast("क्लिपबोर्ड खाली है — लिखें मोड में सीधे पेस्ट करें"); ssSetReadMode("edit"); return; }
        ssState.myReadPoemId = "";
        ssState.myReadPoemText = txt.trim();
        ssState.myReadMode = "read";
        renderSwarSabhaDrawer(true);
        ssToast("📋 कविता पेस्ट हो गई — अब आराम से पढ़कर सुनाएँ ✓");
      }).catch(function() {
        ssSetReadMode("edit");
        ssToast("✏️ बॉक्स में लंबा दबाकर Paste चुनें");
      });
    } else {
      ssSetReadMode("edit");
      ssToast("✏️ बॉक्स में लंबा दबाकर Paste चुनें");
    }
  };
  window.ssPinReadPadToStage = function() {
    if (!db || !ssState.activeRoomId || !ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) return;
    var txt = String(ssState.myReadPoemText || "").trim();
    if (!txt) { ssToast("पहले कोई कविता चुनें या पेस्ट करें"); return; }
    var me = ssGetMyIdentity();
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId).set({
      pinnedTitle: "काव्य-पट्ट (मंच प्रस्तुति)",
      pinnedPoet: me.name || "",
      pinnedText: txt.slice(0, 2400),
      updatedAt: Date.now()
    }, { merge: true }).then(function() { ssToast("📜 कविता पूरे मंच पर प्रदर्शित हो गई ✓"); }).catch(function() {});
  };

  window.ssToggleDrawer = function(which) {
    var next = (ssState.openDrawer === which) ? "" : (which || "");
    ssState.openDrawer = next;
    if (next === "chat") {
      if (typeof ssState._attachChatListenerNow === "function") ssState._attachChatListenerNow();
      ssState.lastReadChatCount = ssState.chatMsgs.length;
      ssState.unreadChatCount = 0;
    } else if (ssState.engineMode === "listener" && ssState.unsubChat) {
      try { ssState.unsubChat(); } catch (eUc) {}
      ssState.unsubChat = null;
    }
    renderSwarSabhaDrawer(true);
    renderSwarSabhaFooter();
  };

  window.ssToggleMinimize = function() {
    var ov = document.getElementById("kc-ss24-overlay");
    if (!ov) return;
    ssState.minimized = !ssState.minimized;
    ov.classList.toggle("minimized", ssState.minimized);
    if (ssState.minimized) {
      ssStopReadAutoScroll();
      ssState.openDrawer = "";
      if (ssState.engineMode === "listener" && ssState.unsubChat) { try { ssState.unsubChat(); } catch (eMc) {} ssState.unsubChat = null; }
      var dr = document.getElementById("ss24-drawer");
      if (dr) dr.classList.remove("open");
      window.ssUnlockAllRemoteAudio();
      ssToast("🎧 स्वर-सभा बैकग्राउंड में चालू है — आप ऐप में कविताएँ पढ़ सकते हैं ✓");
    }
    renderSwarSabhaRoom();
  };

  window.ssLeaveRoomNowConfirmed = function() {
    ssCloseActionSheet();
    if (ssState.activeRoomId) {
      leaveSwarSabhaRoom(false);
      ssToast("🚪 आप स्वर-सभा से बाहर निकल आए हैं");
    }
  };

  window.ssCloseOrLeave = function() {
    if (!ssState.activeRoomId) {
      var ov = document.getElementById("kc-ss24-overlay");
      if (ov) ov.classList.remove("open");
      return;
    }
    var me = ssGetMyIdentity();
    var amRoomCreator = ssIsExactRoomCreator(ssState.activeRoom, me);
    if (amRoomCreator) {
      ssCloseActionSheet();
      var sh = document.createElement("div");
      sh.id = "ss-action-sheet-ov";
      sh.onclick = function(ev) { if (ev.target === sh) ssCloseActionSheet(); };
      sh.innerHTML =
        '<div class="ss-action-sheet-card">' +
          '<div class="font-royal" style="font-size:19px; color:#FEF08A; margin-bottom:6px;">🪔 स्वर-सभा विकल्प चुनें</div>' +
          '<div style="font-size:12px; color:rgba(255,249,236,0.82); margin-bottom:11px;">आप इस सभा के सूत्रधार हैं — चुनें कि आप क्या करना चाहते हैं:</div>' +
          '<button type="button" class="ss-sheet-btn danger" style="justify-content:center;" onclick="ssConfirmEndSabhaDialog()">⏹️ पूरी सभा सबके लिए समाप्त करें</button>' +
          '<button type="button" class="ss-sheet-btn gold" style="justify-content:center;" onclick="ssCloseActionSheet(); ssToggleMinimize()">🔽 लघु करें (बैकग्राउंड में चालू रखें)</button>' +
          '<button type="button" class="ss-sheet-btn" style="justify-content:center;" onclick="ssLeaveRoomNowConfirmed()">🚪 केवल मैं बाहर निकलूँ (सभा चलती रहे)</button>' +
          '<button type="button" class="ss-sheet-btn" style="justify-content:center; opacity:0.8;" onclick="ssCloseActionSheet()">रद्द करें</button>' +
        '</div>';
      document.body.appendChild(sh);
      return;
    }
    leaveSwarSabhaRoom(false);
    ssToast("🚪 आप स्वर-सभा से बाहर निकल आए हैं");
  };

  function leaveSwarSabhaRoom(keepOverlayOpen) {
    ssState.joinEpoch += 1;
    ssStopReadAutoScroll();
    var roomId = ssState.activeRoomId;
    var roomMeta = ssState.activeRoom;
    var myPid = ssState.myPeerId;
    if (roomId && roomMeta && roomMeta.active !== false && !ssState.endedRoomIds[roomId]) {
      ssState.lastLeftRoom = { id: roomId, title: roomMeta.title || "स्वर-सभा", hostName: roomMeta.hostName || "", leftAt: Date.now() };
    }
    cleanupListenersOnly();
    if (ssState.recSidechainInt) { clearInterval(ssState.recSidechainInt); ssState.recSidechainInt = null; }
    ssState.recLocalVoiceAnalyser = null;
    ssState.recBgMusicAnalyser = null;
    if (ssState.isRecording) stopSabhaAudioRecordingAsync();

    ssCloseSfuSession(false);
    Object.keys(ssState.peers).forEach(closePeerConnection);
    ssState.remoteStreams = {};
    ssState.peerAudioOk = {};
    try { var pPool = document.getElementById("kc-ss24-audio-pool"); if (pPool) { pPool.querySelectorAll("audio").forEach(function(a){ try{ a.pause(); a.srcObject = null; }catch(eA){} }); pPool.innerHTML = ""; } } catch (ePl) {}
    try { var bAud = document.getElementById("ss24-body"); if (bAud) bAud.querySelectorAll("audio.ss-replay-audio").forEach(function(a){ try{ a.pause(); }catch(eRa){} }); } catch (ePl2) {}
    ssState._forceLobbyRerender = true;
    releaseMicStream();
    ssReleaseWakeLockAndMediaSession();
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.stopOngoingCall === "function") window.KCAndroidAudio.stopOngoingCall(); } catch (e) {}
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") window.KCAndroidAudio.exitCallAudioMode(); } catch (e) {}
    if (typeof window.ssStopBuiltinTanpura === "function") window.ssStopBuiltinTanpura(true);
    if (typeof window.kcStopRealMusicNow === "function") { try { window.kcStopRealMusicNow(); } catch (eMsStop) {} }
    Object.keys(ssState.recSources || {}).forEach(removeClonedTrackFromRecBus);
    if (ssState.recAnchorOsc) { try { ssState.recAnchorOsc.stop(); ssState.recAnchorOsc.disconnect(); } catch (eOsc) {} ssState.recAnchorOsc = null; }
    if (ssState.recAnchorGain) { try { ssState.recAnchorGain.disconnect(); } catch (eAg) {} ssState.recAnchorGain = null; }
    if (ssState.recAudioCtx) { try { ssState.recAudioCtx.close(); } catch (eRc) {} ssState.recAudioCtx = null; ssState.recMixDest = null; ssState.recAnalyser = null; }
    ssCloseActionSheet();

    if (db && roomId && myPid) {
      // Single atomic KV cleanup happens in POST /sfu/room/leave below (avoids 2ms double-write race on Cloudflare KV!).
      // Only remove self from local room object + Firestore participants immediately:
      if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[myPid]) {
        delete ssState.activeRoom.stageSpeakers[myPid];
      }
      if (window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.delete) {
        var delSelfSp = {}; delSelfSp["stageSpeakers." + myPid] = firebase.firestore.FieldValue.delete();
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).update(delSelfSp).catch(function() {});
      }
      // Mark present:false & leftAt cleanly so EVERY phone hides left user immediately!
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId)
        .collection("participants").doc(myPid).set({
          present: false,
          leftAt: ssServerNow(),
          role: "listener",
          muted: true,
          handRaised: false,
          stageInviteRole: "",
          sfuActive: false,
          sfuSessionId: "",
          sfuTrackName: ""
        }, { merge: true }).catch(function() {});
    }

    if (roomId && myPid) {
      try {
        fetch(ssGetWorkerBaseUrl() + "/sfu/room/leave", {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify({ roomId: roomId, peerId: myPid })
        }).catch(function() {});
      } catch (eLvW) {}
    }

    ssState.activeRoomId = "";
    window.__KC_SS_ACTIVE_ROOM_ID__ = "";
    ssState.activeRoom = null;
    ssState.myRole = "listener";
    ssState.engineMode = "listener";
    ssState.onPhoneCall = false;
    if (ssState._musVolSyncTmr) { clearTimeout(ssState._musVolSyncTmr); ssState._musVolSyncTmr = null; }
    ssState.useEarpiece = false;
    ssState.speakerAudioMuted = false;
    ssState.audioUnlockNeeded = false;
    ssState.netReconnecting = false;
    ssState.acquiringMic = false;
    ssState.hostToolsOpen = false;
    ssState.minimized = false;
    ssState.localMusicMuted = false;
    ssState.activeRoomMusicSig = "";
    ssState.anySpeakingNow = false;
    ssState._localSpeakingUntilMs = 0;
    ssState.lastMuteAllAt = 0;
    ssState.sfuRebuildStreak = 0;
    ssState.sfuLastRebuildAt = 0;
    ssState._endingRoomId = "";
    ssState._edgeMissCount = {};
    ssState.chatMsgs = [];
    ssState.unreadChatCount = 0;
    ssState.lastReadChatCount = 0;
    ssState.mySelfDoc = null;
    ssState.raisedHandsMap = {};
    ssState._attachChatListenerNow = null;
    ssState._escalateToSpeakerListeners = null;
    ssState.muted = true;
    ssState.handRaised = false;
    ssState.stageInvite = null;
    ssState.participants = {};
    ssState.openDrawer = "";

    var ov = document.getElementById("kc-ss24-overlay");
    if (ov) {
      ov.classList.remove("minimized");
      if (!keepOverlayOpen) ov.classList.remove("open");
    }
  }

  // ==================== 8. LIVE ROOM RENDERER ====================
  function renderSwarSabhaRoom() {
    if (ssState._touchActiveUntil && Date.now() < ssState._touchActiveUntil) {
      ssState._deferredRoomRender = true;
      return;
    }
    var room = ssState.activeRoom;
    var body = document.getElementById("ss24-body");
    var livePill = document.getElementById("ss24-hdr-live-pill");
    var sub = document.getElementById("ss24-hdr-sub");
    var hdrBtns = document.getElementById("ss24-hdr-btns-wrap");
    if (!room || !body) return;

    var ovSync = document.getElementById("kc-ss24-overlay");
    if (ovSync) ssState.minimized = ovSync.classList.contains("minimized");
    var me = ssGetMyIdentity();
    var amHostOrAdm = ssIsExactRoomCreator(room, me);
    var canMod = ssCanModerateRoom(room, me);
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");

    if (livePill) livePill.style.display = "inline-flex";
    var sfuPill = document.getElementById("ss24-sfu-pill");
    if (sfuPill) {
      sfuPill.style.display = ssState.sfuActive ? "inline-flex" : "none";
      if (ssState.sfuActive) {
        var sSt = (ssState.sfuPc && ssState.sfuPc.iceConnectionState) || "";
        sfuPill.textContent = (sSt === "connected" || sSt === "completed") ? (ssState.engineMode === "speaker" ? "🎙️ मंच इंजन (SFU)" : "🎧 श्रोता इंजन (SFU)") : "🔄 जुड़ रहा है…";
      }
    }
    if (hdrBtns) {
      var _miniQuickBtn = ssState.minimized
        ? (amSpeaker
            ? '<button type="button" class="ss-hdr-pill ' + (ssState.muted ? '' : 'gold') + '" onclick="ssToggleMic()">' + (ssState.muted ? '🔇' : '🎙️') + '</button>'
            : '<button type="button" class="ss-hdr-pill ' + (ssState.speakerAudioMuted ? '' : 'gold') + '" onclick="ssToggleSpeakerAudio()">' + (ssState.speakerAudioMuted ? '🔇' : '🔊') + '</button>')
        : '';
      var _amSpkHdr = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      var _earBtn = (!ssState.minimized && _amSpkHdr && window.KCAndroidAudio)
        ? ('<button type="button" class="ss-hdr-pill ' + (ssState.useEarpiece ? "gold" : "") + '" onclick="ssToggleAudioOutputRoute()">' + (ssState.useEarpiece ? "👂 कान" : "🔊 स्पीकर") + '</button>')
        : '';
      var _hdrHtml =
        _miniQuickBtn +
        _earBtn +
        '<button type="button" id="ss24-mini-btn" class="ss-hdr-pill" onclick="ssToggleMinimize()">' + (ssState.minimized ? "⛶ विस्तार" : "लघु") + '</button>' +
        '<button type="button" id="ss24-close-btn" class="ss-hdr-pill danger" onclick="ssCloseOrLeave()">🚪 बाहर</button>' +
        (!ssState.minimized && amHostOrAdm ? '<button type="button" class="ss-hdr-pill" style="background:#991B1B;border-color:#FCA5A5;color:#FFF;" onclick="ssConfirmEndSabhaDialog()">⏹️ समाप्त</button>' : '');
      if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(hdrBtns, _hdrHtml);
      else hdrBtns.innerHTML = _hdrHtml;
    }

    var allParts = Object.keys(ssState.participants).map(function(k) { return ssState.participants[k]; });
    var roleRank = { host: 1, cohost: 2, speaker: 3, listener: 4 };
    var speakers = allParts.filter(function(p) { return p.role === "host" || p.role === "cohost" || p.role === "speaker"; })
      .sort(function(a, b) { return ((roleRank[a.role] || 9) - (roleRank[b.role] || 9)) || String(a.peerId || "").localeCompare(String(b.peerId || "")); });
    var listeners = allParts.filter(function(p) { return p.role !== "host" && p.role !== "cohost" && p.role !== "speaker"; });
    if (!ssState.unsubParts && room && Array.isArray(room.listenersPreview) && room.listenersPreview.length > listeners.length) {
      var seenLs = {}; listeners.forEach(function(x) { if (x && x.peerId) seenLs[x.peerId] = true; });
      room.listenersPreview.forEach(function(lp) { if (lp && lp.peerId && !seenLs[lp.peerId]) { seenLs[lp.peerId] = true; listeners.push({ peerId: lp.peerId, name: lp.name || "श्रोता", role: "listener" }); } });
    }
    var displayListenerCount = Math.max(listeners.length, Number((room && room.listenerCount) || 0));
    var raisedHands = allParts.filter(function(p) { return p && p.handRaised; });

    if (sub) sub.textContent = room.title + " • " + speakers.length + " मंच पर • " + displayListenerCount + " श्रोता";

    var timerText = "⏱️ 03:00";
    if (room.timerEndAt && room.timerEndAt > ssServerNow()) {
      timerText = "⏱️ " + ssFmtSec(Math.ceil((room.timerEndAt - ssServerNow()) / 1000));
    }

    var ytBridgeHTML = "";
    if (room.youtubeId && !amSpeaker) {
      ytBridgeHTML =
        '<div class="ss-yt-audio-bridge">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:7px;">' +
            '<strong style="font-size:12.5px; color:#FCE49C;">🌐 महा-सभा सजीव ध्वनि-प्रवाह</strong>' +
            '<a href="https://www.youtube.com/watch?v=' + ssEsc(room.youtubeId) + '" target="_blank" rel="noopener" class="ss-hdr-pill" style="text-decoration:none;">↗ यूट्यूब</a>' +
          '</div>' +
          '<div style="position:relative; width:100%; height:62px; border-radius:11px; overflow:hidden; border:1px solid rgba(247,220,139,0.45); background:#090406;">' +
            '<iframe src="https://www.youtube.com/embed/' + ssEsc(room.youtubeId) + '?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media" style="width:100%; height:100%; border:0;"></iframe>' +
          '</div>' +
        '</div>';
    }

    var roomMusicBannerHTML = "";
    if (room.roomMusic && room.roomMusic.playing && room.roomMusic.trackName) {
      roomMusicBannerHTML =
        '<div class="ss-mandap-card" style="padding:8px 11px; border-color:rgba(253,224,71,0.65); background:linear-gradient(135deg,rgba(123,22,32,0.55),rgba(180,83,9,0.28)); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
          '<div style="font-size:12px; color:#FEF08A; font-weight:800;">🎵 सभा संगीत सजीव: ' + ssEsc(room.roomMusic.trackName) + (room.roomMusic.startedBy ? (' <span style="font-weight:600; opacity:0.85;">(' + ssEsc(room.roomMusic.startedBy) + ')</span>') : '') + '</div>' +
          '<div style="display:flex; gap:5px;">' +
            '<button type="button" class="ss-hdr-pill" onclick="ssToggleLocalMusicMute()">' + (ssState.localMusicMuted ? "🔊 मेरे लिए चालू" : "🔇 मेरे लिए बंद") + '</button>' +
            (amSpeaker ? '<button type="button" class="ss-hdr-pill danger" onclick="ssStopRealMusic()">⏹️ सबके लिए बंद</button>' : '') +
          '</div>' +
        '</div>';
    }

    var pinnedHTML = "";
    if (room.pinnedText) {
      pinnedHTML =
        '<div class="ss-pinned-poem">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
            '<strong data-kc-no-i18n="1" style="color:#7B1620; font-size:13.5px;">📜 ' + ssEsc(room.pinnedTitle || "काव्य-पट्ट") + (room.pinnedPoet ? " — " + ssEsc(room.pinnedPoet) : "") + '</strong>' +
            (canMod ? '<button type="button" class="sm-btn del" onclick="ssClearPinnedPoem()">✕ हटाएँ</button>' : '') +
          '</div>' +
          '<div class="ss-pinned-poem-text">' + ssEsc(room.pinnedText) + '</div>' +
        '</div>';
    }

    var hostModBar = ssState.hostToolsOpen
      ? (canMod
          ? '<div class="ss-host-bar" style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(247,220,139,0.28);">' +
              '<button type="button" class="ss-hdr-pill" onclick="ssMuteAllSpeakers()">🔇 सबको मौन</button>' +
              '<button type="button" class="ss-hdr-pill" onclick="ssToggleAllowRequests()">' + (room.allowRequests !== false ? "✋ अनुरोध: ON" : "🔒 अनुरोध: OFF") + '</button>' +
              (canMod ? '<button type="button" class="ss-hdr-pill ' + (ssState.isRecording ? "danger" : "gold") + '" onclick="ssToggleRecordingManual()">' + (ssState.isRecording ? "⏹️ REC रोकें" : "⏺️ रिकॉर्ड शुरू") + '</button>' : '') +
              '<button type="button" class="ss-hdr-pill" onclick="ssResyncAllAudioPeers()">↻ सिंक</button>' +
              '<button type="button" class="ss-hdr-pill" onclick="ssToggleReactionSfx()">' + (ssState.sfxEnabled ? "🔔 ध्वनि: ON" : "🔕 ध्वनि: OFF") + '</button>' +
              '<select onchange="ssChangeNetMode(this.value)" class="kc-net-select-pill">' +
                '<option value="2g" ' + (ssState.netMode === "2g" ? "selected" : "") + '>📶 24k</option>' +
                '<option value="3g" ' + (ssState.netMode === "3g" ? "selected" : "") + '>📶 36k</option>' +
                '<option value="hd" ' + (ssState.netMode === "hd" ? "selected" : "") + '>📶 HD</option>' +
              '</select>' +
            '</div>'
          : '<div class="ss-host-bar" style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(247,220,139,0.28);">' +
              (ssCanMuteRoom(room, me) ? '<button type="button" class="ss-hdr-pill danger" onclick="ssMuteAllSpeakers()">🔇 सबको मौन (एडमिन)</button>' : '') +
              '<button type="button" class="ss-hdr-pill gold" onclick="ssUnlockAllRemoteAudio()">🔊 आवाज़ अनलॉक</button>' +
              '<button type="button" class="ss-hdr-pill" onclick="ssResyncAllAudioPeers()">↻ सिंक</button>' +
              '<button type="button" class="ss-hdr-pill" onclick="ssToggleReactionSfx()">' + (ssState.sfxEnabled ? "🔔 ध्वनि: ON" : "🔕 ध्वनि: OFF") + '</button>' +
            '</div>')
      : '';

    var speakersHTML = speakers.length
      ? speakers.map(function(sp) {
          var roleLabel = sp.role === "host" ? "👑 सूत्रधार" : (sp.role === "cohost" ? "⭐ सह-सूत्रधार" : "🎙️ वाचक");
          var roleCls = sp.role === "host" ? "host" : (sp.role === "cohost" ? "cohost" : "");
          var avUrl = ssResolveAvatarForParticipant(sp);
          var av = avUrl ? '<img src="' + ssEsc(avUrl) + '" alt="" />' : ssEsc((sp.name || "क").trim().slice(0, 2));
          var effMutedSp = (sp.peerId === ssState.myPeerId) ? !!ssState.muted : !!sp.muted;
          var tapHint = (sp.peerId === ssState.myPeerId)
            ? ('<div class="ss-self-tap-hint" style="font-size:9.5px; font-weight:800; color:' + (effMutedSp ? '#FCA5A5' : '#86EFAC') + '; margin-top:2px;">' + (effMutedSp ? '🔇 टैप: खोलें' : '🎙️ टैप: म्यूट') + '</div>')
            : ((canMod && sp.role !== "host") ? '<div style="font-size:9.5px; color:#FDE047; margin-top:2px;">⚙️ नियंत्रण</div>' : '');
          return '<div id="ss-tile-' + ssEsc(sp.peerId) + '" class="ss-avatar-tile" onclick="ssOpenMemberControlSheet(kcSafeDec(\'' + kcSafeArg(sp.peerId) + '\'))">' +
            (sp.onPhoneCall ? '<span style="position:absolute;top:5px;left:5px;background:#D97706;color:#FFFDF7;font-size:9px;font-weight:900;padding:1px 6px;border-radius:99px;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,0.45);">📞 कॉल पर</span>' : (sp.handRaised ? '<span style="position:absolute;top:5px;left:5px;background:#F59E0B;color:#240509;font-size:10px;font-weight:900;padding:1px 6px;border-radius:99px;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,0.4);">✋</span>' : '')) +
            '<span class="ss-mic-badge">' + (sp.onPhoneCall ? "📞" : (effMutedSp ? "🔇" : "🎙️")) + '</span>' +
            '<div class="ss-avatar-ring">' + av + '</div>' +
            '<span class="ss-role-tag ' + roleCls + '">' + roleLabel + '</span>' +
            '<div class="ss-tile-name">' + ssEsc(sp.name) + '</div>' +
            tapHint +
          '</div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.75);">मंच सक्रिय हो रहा है…</div>';

    var listenersHTML = listeners.length
      ? listeners.map(function(ls) {
          var lPhoto = ssResolveAvatarForParticipant(ls);
          var lAv = lPhoto
            ? '<img src="' + ssEsc(lPhoto) + '" alt="" referrerpolicy="no-referrer" style="width:24px;height:24px;border-radius:50%;object-fit:cover;border:1.5px solid #F7DC8B;flex-shrink:0;" />'
            : '<span style="width:24px;height:24px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FEF08A;font-size:10px;font-weight:800;border:1.5px solid #F7DC8B;flex-shrink:0;">' + ssEsc((ls.name || "श").trim().slice(0, 1)) + '</span>';
          var invBadge = (ls.stageInviteRole && (!ls.stageInviteAt || (ssServerNow() - Number(ls.stageInviteAt) < 120000)))
            ? '<span style="font-size:9.5px; background:rgba(250,204,21,0.22); color:#FDE047; padding:1px 5px; border-radius:99px;">📩 आमन्त्रित</span>'
            : '';
          return '<div class="ss-listener-chip ' + (ls.handRaised ? "hand-up" : "") + '" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;" onclick="ssOpenMemberControlSheet(kcSafeDec(\'' + kcSafeArg(ls.peerId) + '\'))">' +
            lAv +
            '<span style="font-weight:700;">' + ssEsc(ls.name) + '</span>' +
            (ls.handRaised ? '<span title="बोलने का अनुरोध">✋</span>' : '') +
            invBadge +
            (canMod ? '<span style="font-size:10px; color:#FDE047;">▾</span>' : '') +
          '</div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.72);">श्रोता जुड़ रहे हैं — ऊपर ‘📲 निमंत्रण’ से लिंक साझा करें।</div>';

    var inviteBannerHTML = "";
    if (!amSpeaker && ssState.stageInvite && ssState.stageInvite.role) {
      inviteBannerHTML =
        '<div class="ss-mandap-card" style="border:2px solid #FDE047; background:linear-gradient(135deg,rgba(180,83,9,0.52),rgba(123,22,32,0.72));">' +
          '<div style="font-size:13.5px; font-weight:900; color:#FEF08A; margin-bottom:4px;">📩 मंच पर आमन्त्रण प्राप्त हुआ!</div>' +
          '<div style="font-size:12px; color:#FFF9EC; margin-bottom:9px; line-height:1.45;"><strong>' + ssEsc(ssState.stageInvite.by || "सूत्रधार") + '</strong> ने आपको ' + (ssState.stageInvite.role === "cohost" ? "सह-सूत्रधार (Co-Host)" : "काव्य-वाचक (Speaker)") + ' के रूप में मंच पर आमन्त्रित किया है। मंच पर आपका माइक पहले बंद रहेगा।</div>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
            '<button type="button" class="ss-ctrl-btn active-gold" style="flex:1;" onclick="ssAcceptStageInvite()">✅ स्वीकार करें (मंच पर आएँ)</button>' +
            '<button type="button" class="ss-ctrl-btn muted" onclick="ssDeclineStageInvite()">✕ अभी नहीं</button>' +
          '</div>' +
        '</div>';
    }

    var hostPresentOnStage = !!(room && room.hostPeerId && ssState.participants && ssState.participants[room.hostPeerId]);
    var hostOfflineBannerHTML = (!hostPresentOnStage && room && room.hostPeerId && room.hostPeerId !== ssState.myPeerId && (Date.now() - ssState.joinedAtMs > 4500))
      ? '<div class="ss-mandap-card" style="padding:8px 11px; border-color:rgba(250,204,21,0.75); background:rgba(180,83,9,0.28); font-size:12px; color:#FEF08A; line-height:1.45;">⏳ <strong>सूत्रधार (' + ssEsc(room.hostName || "Host") + ') का नेटवर्क अस्थायी रूप से कटा है</strong> — सभा Cloudflare SFU पर निर्बाध चालू है। सह-सूत्रधार संचालन जारी रख सकते हैं और सूत्रधार लौटते ही स्वतः मंच संभाल लेंगे।</div>'
      : '';
    var netReconnBannerHTML = '<div id="ss-net-reconn-bar" style="display:' + (ssState.netReconnecting ? 'flex' : 'none') + '; align-items:center; justify-content:space-between; gap:8px; padding:8px 11px; margin-bottom:8px; border-radius:12px; background:rgba(185,28,28,0.42); border:1.5px solid #FCA5A5; color:#FEF2F2; font-size:12px; font-weight:700;"><span>🔄 नेटवर्क अस्थिर — ऑडियो स्वतः पुनः जोड़ा जा रहा है…</span><button type="button" class="ss-hdr-pill gold" onclick="ssResyncAllAudioPeers()">↻ अभी जोड़ें</button></div>';

    // [v95] Persistent 4-slot DOM Architecture inside #ss24-body (ZERO pinned-poem scroll jump & ZERO <audio> playback cutoff!)
    var _savedBodyScrollTop = body.scrollTop || 0;
    var slotTop = document.getElementById("ss-slot-top");
    var slotPinned = document.getElementById("ss-slot-pinned");
    var slotStage = document.getElementById("ss-slot-stage");
    var slotClips = document.getElementById("ss-slot-clips");
    if (!slotTop || !slotPinned || !slotStage || !slotClips || slotTop.parentNode !== body) {
      body.innerHTML =
        '<div id="ss-slot-top"></div>' +
        '<div id="ss-slot-pinned"></div>' +
        '<div id="ss-slot-stage"></div>' +
        '<div id="ss-slot-clips"></div>';
      slotTop = document.getElementById("ss-slot-top");
      slotPinned = document.getElementById("ss-slot-pinned");
      slotStage = document.getElementById("ss-slot-stage");
      slotClips = document.getElementById("ss-slot-clips");
    }

    var _existingTimerBadge = document.getElementById("ss-bell-timer-badge");
    var _stableTimerText = (_existingTimerBadge && room.timerEndAt && room.timerEndAt > ssServerNow()) ? _existingTimerBadge.textContent : timerText;
    var _roomStartMeta = (room.createdAt && typeof window.kcFormatDateTime === "function") ? ('<div style="font-size:11px; color:rgba(252,228,156,0.82); margin-top:2px;">🕒 आरम्भ: ' + ssEsc(window.kcFormatDateTime(room.createdAt, true)) + '</div>') : '';
    var _topHtml = netReconnBannerHTML + hostOfflineBannerHTML + inviteBannerHTML +
      '<div class="ss-mandap-card" style="padding:9px 11px;">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
          '<div style="flex:1; min-width:140px;"><div class="font-royal" style="font-size:17px; color:#FCE49C;">🪔 ' + ssEsc(room.title) + '</div>' + _roomStartMeta + '</div>' +
          '<div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">' +
            '<span id="ss-bell-timer-badge" class="ss-hdr-pill" style="background:rgba(250,204,21,0.18); color:#FDE047; padding:4px 8px;">' + _stableTimerText + '</span>' +
            (canMod ? '<button type="button" class="ss-hdr-pill" style="padding:4px 8px;" onclick="ssStart3MinBellTimer()">🔔 3-मि</button>' : '') +
            '<button type="button" class="ss-hdr-pill" style="background:rgba(21,128,61,0.48); border-color:#86EFAC; padding:4px 8px;" onclick="ssShareSpaceLink()">📲 शेयर</button>' +
            '<button type="button" class="ss-hdr-pill ' + (ssState.hostToolsOpen ? 'gold' : '') + '" style="padding:4px 8px;" onclick="ssToggleHostTools()">⚙️ ' + (ssState.hostToolsOpen ? 'बंद' : 'सेटअप') + '</button>' +
          '</div>' +
        '</div>' +
        hostModBar +
      '</div>' +
      ytBridgeHTML +
      roomMusicBannerHTML;

    var _stageHtml =
      '<div class="ss-mandap-card">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">🎙️ काव्य-मंच (सूत्रधार, सह-सूत्रधार व वाचक • ' + speakers.length + ')</strong>' +
          (canMod && raisedHands.length ? '<button type="button" class="ss-hdr-pill gold" onclick="ssToggleDrawer(\'hands\')">✋ ' + raisedHands.length + ' अनुरोध</button>' : '') +
        '</div>' +
        (canMod ? '<div style="font-size:11px; color:rgba(255,249,236,0.72); margin-top:3px;">किसी भी प्रतिभागी पर टैप कर उन्हें सह-सूत्रधार बनाएँ, मौन करें या सभा से हटाएँ।</div>' : '') +
        '<div class="ss-stage-grid">' + speakersHTML + '</div>' +
      '</div>' +
      '<div class="ss-mandap-card">' +
        '<strong style="font-size:13px; color:#FCE49C;">🎧 श्रोता-वृन्द (' + displayListenerCount + ')</strong>' +
        '<div class="ss-listeners-wrap">' + listenersHTML + '</div>' +
      '</div>';

    var _clipsHtml = (function() {
      var rClips = (room && Array.isArray(room.clips)) ? room.clips.filter(function(c) { return c && c.clipId; }) : [];
      if (!rClips.length) return '';
      return '<div class="ss-mandap-card" style="border-color:rgba(250,204,21,0.55);">' +
        '<strong style="font-size:13px; color:#FDE047;">🎙️ इस सभा के रिकॉर्डेड काव्यपाठ (' + rClips.length + ')</strong>' +
        '<div style="margin-top:6px;">' +
          rClips.map(function(cl) {
            var cUrl = ssState.replayUrlsById[cl.clipId] || "";
            return '<div style="padding:6px 8px; border-radius:10px; background:rgba(255,255,255,0.07); margin-bottom:5px;">' +
              '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
                '<span style="font-size:12px; font-weight:700; color:#FFF9EC;">🎵 ' + ssEsc(cl.title || "काव्यपाठ") + (cl.audioUrl || cl.audioChunkCount > 0 ? ' <span style="color:#86EFAC;font-size:10px;">☁️</span>' : '') + '</span>' +
                '<div style="display:flex; gap:4px;">' +
                  '<button type="button" class="ss-hdr-pill gold" style="padding:3px 8px; font-size:11px;" onclick="ssPlayClipById(kcSafeDec(\'' + kcSafeArg(room.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">▶️ सुनें</button>' +
                  '<button type="button" class="ss-hdr-pill" style="padding:3px 8px; font-size:11px;" onclick="ssDownloadClipById(kcSafeDec(\'' + kcSafeArg(room.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">⬇️</button>' +
                  (canMod ? '<button type="button" class="ss-hdr-pill danger" style="padding:3px 7px; font-size:11px;" onclick="ssDeleteClipById(kcSafeDec(\'' + kcSafeArg(room.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">🗑️</button>' : '') +
                '</div>' +
              '</div>' +
              (cUrl ? '<audio class="ss-replay-audio" controls onplay="kcPauseOtherReplayAudios(this)" src="' + ssEsc(cUrl) + '" style="margin-top:5px;"></audio>' : '') +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';
    })();

    // [v118 ZERO-CHURN SEMANTIC DIFF]: Compare semantic HTML hash ONLY (ignores 220ms live `.speaking` class toggles so buttons NEVER get destroyed mid-tap!)
    var _setSlot = function(el, html) {
      if (!el) return;
      var sH = String(html || "");
      var sigH = (typeof window.kcFastHash === "function") ? window.kcFastHash(sH) : String(sH.length + ":" + sH.slice(0, 64));
      if (el.getAttribute("data-kc-sem-sig") === sigH && el.childNodes.length > 0) return;
      el.setAttribute("data-kc-sem-sig", sigH);
      el.innerHTML = sH;
    };
    _setSlot(slotTop, _topHtml);
    var _pinSig = String(room.pinnedTitle || "") + "|" + String(room.pinnedPoet || "") + "|" + String(room.pinnedText || "") + "|" + (canMod ? "1" : "0");
    if (slotPinned.getAttribute("data-pin-sig") !== _pinSig) {
      slotPinned.setAttribute("data-pin-sig", _pinSig);
      slotPinned.innerHTML = pinnedHTML;
    }
    _setSlot(slotStage, _stageHtml);
    var _hasPlayingClipAud = Array.prototype.some.call(slotClips.querySelectorAll("audio"), function(a) { return a && !a.paused && !a.ended; });
    if (!_hasPlayingClipAud || ssState._forceClipsRerender) {
      ssState._forceClipsRerender = false;
      _setSlot(slotClips, _clipsHtml);
    }
    if (_savedBodyScrollTop > 0 && Math.abs(body.scrollTop - _savedBodyScrollTop) > 4) {
      body.scrollTop = _savedBodyScrollTop;
    }

    renderSwarSabhaFooter();
    if (ssState.openDrawer === "hands") updateSwarSabhaHandsListInPlace();
  }

  function updateSwarSabhaHandsListInPlace() {
    var box = document.getElementById("ss24-hands-list");
    if (!box) return;
    var hands = Object.keys(ssState.participants).map(function(k) { return ssState.participants[k]; })
      .filter(function(p) { return p && p.handRaised; })
      .sort(function(a, b) { return Number(a.handRaisedAt || 0) - Number(b.handRaisedAt || 0); });
    var ttl = document.getElementById("ss24-hands-title");
    if (ttl) ttl.textContent = "✋ वाचन अनुमति कतार (" + hands.length + ")";
    var hHtml = hands.length
      ? hands.map(function(h, hIdx) {
          return '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; padding:8px 10px; border-radius:11px; background:rgba(255,255,255,0.08); margin-bottom:6px;">' +
            '<strong style="font-size:13px;"><span style="color:#FDE047;">#' + (hIdx + 1) + '</span> ✋ ' + ssEsc(h.name) + ' <span style="font-size:10px;opacity:0.8;">(' + (h.role === "listener" ? "श्रोता" : "मंच पर") + ')</span></strong>' +
            '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
              (h.role === "listener"
                ? '<button type="button" class="ss-hdr-pill gold" onclick="ssSetParticipantRole(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'),\'speaker\')">🎙️ मंच पर लाएँ</button>'
                : '<button type="button" class="ss-hdr-pill gold" onclick="ssDenyHandRequest(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'))">✅ बारी दी</button>') +
              (h.role === "listener"
                ? '<button type="button" class="ss-hdr-pill" style="border-color:#86EFAC;" onclick="ssInviteToStage(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'),\'speaker\')">📩 आमन्त्रण</button>'
                : '') +
              '<button type="button" class="ss-hdr-pill danger" onclick="ssDenyHandRequest(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'))">✕</button>' +
            '</div>' +
          '</div>';
        }).join("")
      : '<div style="font-size:12.5px; color:rgba(255,249,236,0.78); padding:6px 0;">अभी किसी श्रोता ने बोलने हेतु हाथ नहीं उठाया है।</div>';
    if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(box, hHtml);
    else box.innerHTML = hHtml;
  }

  function updateSwarSabhaChatListInPlace() {
    var listEl = document.getElementById("ss24-chat-list");
    if (!listEl) {
      if (ssState.openDrawer === "chat") renderSwarSabhaDrawer(true);
      return;
    }
    var _blkSs1 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var _visSs1 = ssState.chatMsgs.filter(function(m) { return !!m && (!_blkSs1.length || _blkSs1.indexOf(String(m.from || "").trim()) === -1); });
    listEl.innerHTML = _visSs1.length
      ? _visSs1.map(function(m) {
          return '<div class="ss-chat-msg" style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;"><span><strong style="color:#FCE49C;">' + ssEsc(m.from) + ':</strong> ' + ssEsc(m.text) + '</span><button type="button" style="background:none;border:none;color:#FCA5A5;font-size:11px;cursor:pointer;flex-shrink:0;padding:0 3px;" title="रिपोर्ट" onclick="if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'swarsabha_chat\', kcSafeDec(\'' + kcSafeArg(m.id || '') + '\'), kcSafeDec(\'' + kcSafeArg((m.text || '').slice(0, 60)) + '\'), kcSafeDec(\'' + kcSafeArg(m.from || '') + '\'))">🚩</button></div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.7); padding:6px 0;">सभा-संवाद आरम्भ करें…</div>';
    listEl.scrollTop = listEl.scrollHeight;
  }
  window.kcRefreshSwarSabhaChatAfterBlock = updateSwarSabhaChatListInPlace;

  function renderSwarSabhaFooter() {
    var dock = document.getElementById("ss24-footer-dock");
    if (!dock || !ssState.activeRoomId) return;
    dock.style.display = "block";
    var me = ssGetMyIdentity();
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var amHostOrAdm = ssIsUserHostOfRoom(ssState.activeRoom, me) || ssIsAppAdmin();
    var canMod = ssCanModerateRoom(ssState.activeRoom, me);
    var handsCnt = Object.keys(ssState.participants).filter(function(k) {
      var p = ssState.participants[k]; return p && p.handRaised;
    }).length;
    var unreadTxt = (ssState.unreadChatCount > 0 && ssState.openDrawer !== "chat") ? (' (' + ssState.unreadChatCount + ')') : '';
    var hasPinned = !!(ssState.activeRoom && ssState.activeRoom.pinnedText);

    var canStepDown = (ssState.myRole === "speaker" || ssState.myRole === "cohost");
    var isRealMusicOn = !!(typeof window.kcGetActiveRealMusicId === "function" && window.kcGetActiveRealMusicId());
    var footerHtml =
      '<div class="ss-react-row">' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'👏\',\'वाह-वाह\')">👏 वाह</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'🙏\',\'नमन\')">🙏 नमन</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'🌹\',\'अद्भुत\')">🌹 अद्भुत</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'🪔\',\'ज्योतिर्मय\')">🪔 दीप</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'✨\',\'अति-उत्तम\')">✨ उत्तम</button>' +
      '</div>' +
      '<div class="ss-ctrl-row-clean ' + (amSpeaker ? "has-7" : "") + '">' +
        (amSpeaker
          ? ('<button type="button" class="ss-ctrl-btn ' + (ssState.muted ? "muted" : "active-gold") + '" onclick="ssToggleMic()"><span class="ss-cb-ic">' + (ssState.muted ? "🔇" : "🎙️") + '</span><span class="ss-cb-lbl">' + (ssState.muted ? "खोलें" : "चालू") + '</span></button>' +
             '<button type="button" class="ss-ctrl-btn ' + (ssState.handRaised ? "active-gold" : "") + '" title="बोलने हेतु हाथ उठाएँ" onclick="ssToggleRaiseHand()"><span class="ss-cb-ic">✋</span><span class="ss-cb-lbl">' + (ssState.handRaised ? "उठा" : "हाथ") + '</span></button>')
          : '<button type="button" class="ss-ctrl-btn ' + (ssState.handRaised ? "active-gold" : "") + '" onclick="ssToggleRaiseHand()"><span class="ss-cb-ic">✋</span><span class="ss-cb-lbl">' + (ssState.handRaised ? "उठा" : "बोलें") + '</span></button>') +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.speakerAudioMuted ? "muted" : "") + '" title="आवाज़" onclick="ssToggleSpeakerAudio()"><span class="ss-cb-ic">' + (ssState.speakerAudioMuted ? "🔇" : "🔊") + '</span><span class="ss-cb-lbl">' + (ssState.speakerAudioMuted ? "मौन" : "आवाज़") + '</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "read" ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'read\')"><span class="ss-cb-ic">📖</span><span class="ss-cb-lbl">कविता</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "chat" || ssState.unreadChatCount > 0 ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'chat\')"><span class="ss-cb-ic">💬</span><span class="ss-cb-lbl">संवाद' + unreadTxt + '</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "music" || isRealMusicOn ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'music\')"><span class="ss-cb-ic">🎵</span><span class="ss-cb-lbl">' + (isRealMusicOn ? "ON" : "संगीत") + '</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "more" || ssState.openDrawer === "hands" || ssState.openDrawer === "pin" || ssState.openDrawer === "sfx" || (canMod && handsCnt > 0) ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'more\')"><span class="ss-cb-ic">⋯</span><span class="ss-cb-lbl">' + (canMod && handsCnt > 0 ? ('कतार ' + handsCnt) : 'और') + '</span></button>' +
      '</div>';

    // CRITICAL FIX: Zero-blink DOM diff so heartbeats NEVER destroy buttons mid-tap!
    if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(dock, footerHtml);
    else dock.innerHTML = footerHtml;

    if (ssState.openDrawer === "hands") updateSwarSabhaHandsListInPlace();
  }

  function renderSwarSabhaDrawer(forceRebuild) {
    var drawer = document.getElementById("ss24-drawer");
    if (!drawer) return;
    if (!ssState.openDrawer) {
      ssStopReadAutoScroll();
      drawer.classList.remove("open");
      drawer.removeAttribute("data-drawer-mode");
      return;
    }
    drawer.classList.add("open");
    var curMode = drawer.getAttribute("data-drawer-mode") || "";
    var me = ssGetMyIdentity();
    var canMod = ssCanModerateRoom(ssState.activeRoom, me);
    var canStepDown = (ssState.myRole === "speaker" || ssState.myRole === "cohost");

    if (ssState.openDrawer === "more") {
      drawer.setAttribute("data-drawer-mode", "more");
      var amHostOrAdmM = ssIsExactRoomCreator(ssState.activeRoom, me);
      var handsCntM = Object.keys(ssState.participants).filter(function(k) {
        var p = ssState.participants[k]; return p && p.handRaised;
      }).length;
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">✨ मंच उपकरण एवं सभा नियंत्रण</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-bottom:10px;">' +
            (canMod ? '<button type="button" class="ss-ctrl-btn ' + (handsCntM > 0 ? 'active-gold' : '') + '" onclick="ssToggleDrawer(\'hands\')">✋ वाचन कतार (' + handsCntM + ')</button>' : '') +
            (canMod ? '<button type="button" class="ss-ctrl-btn" onclick="ssToggleDrawer(\'pin\')">📜 मंच काव्य-पट्ट</button>' : '') +
            '<button type="button" class="ss-ctrl-btn" onclick="ssToggleDrawer(\'sfx\')">🎭 महफ़िल साउंड</button>' +
            (canStepDown ? '<button type="button" class="ss-ctrl-btn" onclick="ssStepDownToListener()">🎧 श्रोता बनें</button>' : '') +
            '<button type="button" class="ss-ctrl-btn" onclick="ssResyncAllAudioPeers()">↻ ऑडियो सिंक</button>' +
            '<button type="button" class="ss-ctrl-btn" style="border-color:#86EFAC;" onclick="ssShareSpaceLink()">📲 सभा लिंक शेयर</button>' +
            '<button type="button" class="ss-ctrl-btn" onclick="ssToggleMinimize()">🔽 लघु करें</button>' +
          '</div>' +
          '<div style="display:flex; gap:7px; flex-wrap:wrap; padding-top:8px; border-top:1px dashed rgba(247,220,139,0.28);">' +
            '<button type="button" class="ss-ctrl-btn muted" style="flex:1;" onclick="ssLeaveRoomNowConfirmed()">🚪 सभा से बाहर निकलें</button>' +
            (amHostOrAdmM ? '<button type="button" class="ss-ctrl-btn" style="flex:1; background:#991B1B; border-color:#FCA5A5; color:#FFF;" onclick="ssConfirmEndSabhaDialog()">⏹️ सभा समाप्त करें</button>' : '') +
          '</div>' +
          '<div style="font-size:11px; color:rgba(255,249,236,0.72); margin-top:8px; line-height:1.45;">ℹ️ स्वर-सभा केवल ऑडियो मंच है। YouTube / Facebook पर वीडियो लाइव जाने हेतु <strong>मंच → चौपाल स्टूडियो → 🔴 1-क्लिक लाइव</strong> उपयोग करें।</div>' +
        '</div>';
    } else if (ssState.openDrawer === "chat") {
      if (!forceRebuild && curMode === "chat" && document.getElementById("ss24-chat-list")) {
        updateSwarSabhaChatListInPlace();
        return;
      }
      drawer.setAttribute("data-drawer-mode", "chat");
      var _blkSs2 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
      var _visSs2 = ssState.chatMsgs.filter(function(m) { return !!m && (!_blkSs2.length || _blkSs2.indexOf(String(m.from || "").trim()) === -1); });
      var listHTML = _visSs2.length
        ? _visSs2.map(function(m) {
            return '<div class="ss-chat-msg" style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;"><span><strong style="color:#FCE49C;">' + ssEsc(m.from) + ':</strong> ' + ssEsc(m.text) + '</span><button type="button" style="background:none;border:none;color:#FCA5A5;font-size:11px;cursor:pointer;flex-shrink:0;padding:0 3px;" title="रिपोर्ट" onclick="if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'swarsabha_chat\', kcSafeDec(\'' + kcSafeArg(m.id || '') + '\'), kcSafeDec(\'' + kcSafeArg((m.text || '').slice(0, 60)) + '\'), kcSafeDec(\'' + kcSafeArg(m.from || '') + '\'))">🚩</button></div>';
          }).join("")
        : '<div style="font-size:12px; color:rgba(255,249,236,0.7); padding:6px 0;">सभा-संवाद आरम्भ करें…</div>';
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">💬 सजीव सभा-संवाद (' + ssState.chatMsgs.length + ')</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div id="ss24-chat-list" style="max-height:175px; overflow-y:auto; margin-bottom:8px; padding-right:4px;">' + listHTML + '</div>' +
          '<div style="display:flex; gap:6px;">' +
            '<input id="ss-chat-input" type="text" placeholder="दाद या संदेश लिखें..." onkeydown="if(event.key===\'Enter\')ssSendChatMsg()" style="flex:1; padding:8px 11px; border-radius:11px; border:1.5px solid rgba(247,220,139,0.55); background:rgba(255,255,255,0.10); color:#FFF9EC; font-family:inherit; font-size:13px;" />' +
            '<button type="button" class="ss-ctrl-btn active-gold" style="padding:8px 14px;" onclick="ssSendChatMsg()">भेजें</button>' +
          '</div>' +
        '</div>';
      var cl = document.getElementById("ss24-chat-list");
      if (cl) cl.scrollTop = cl.scrollHeight;
    } else if (ssState.openDrawer === "hands") {
      drawer.setAttribute("data-drawer-mode", "hands");
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong id="ss24-hands-title" style="font-size:13.5px; color:#FCE49C;">✋ वाचन अनुमति कतार</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll"><div id="ss24-hands-list"></div></div>';
      updateSwarSabhaHandsListInPlace();
    } else if (ssState.openDrawer === "pin") {
      if (!forceRebuild && curMode === "pin") return;
      drawer.setAttribute("data-drawer-mode", "pin");
      var poems = (state && Array.isArray(state.poems)) ? state.poems : [];
      var curPinTxt = (ssState.activeRoom && ssState.activeRoom.pinnedText) ? ssState.activeRoom.pinnedText : "";
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">📜 मंच पर काव्य-पट्ट (' + poems.length + ' रचनाएँ)</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div style="display:flex; align-items:center; gap:6px; margin-bottom:6px;">' +
            '<input id="ss-pin-poem-search" type="search" placeholder="🔍 कविता का शीर्षक, कवि या विधा खोजें…" oninput="ssFilterPinPoemsInPlace(this.value)" style="flex:1; padding:8px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.55); background:rgba(0,0,0,0.42); color:#FFF9EC; font-family:inherit; font-size:12.5px;" />' +
            '<span id="ss-pin-poem-cnt" style="font-size:11px; font-weight:800; color:#FDE047; white-space:nowrap;">' + poems.length + '</span>' +
          '</div>' +
          '<select id="ss-pin-poem-select" onchange="ssOnPinPoemSelected(this.value)" style="width:100%; padding:8px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.55); background:#24080D; color:#FFF9EC; font-family:inherit; font-size:12.5px; margin-bottom:6px;">' +
            '<option value="">— ऐप की कोई कविता चुनें (' + poems.length + ') —</option>' +
            poems.map(function(p) { return '<option value="' + ssEsc(p.id) + '">' + ssEsc(p.title) + ' — ' + ssEsc(p.poet) + (p.genre ? (' (' + ssEsc(p.genre) + ')') : '') + '</option>'; }).join("") +
          '</select>' +
          '<div id="ss-pin-sel-info" style="font-size:11.5px; color:#86EFAC; font-weight:700; margin-bottom:6px;"></div>' +
          '<textarea id="ss-pin-custom-text" placeholder="या गोष्ठी का विषय / चुनिंदा पंक्तियाँ यहाँ लिखें..." style="width:100%; min-height:74px; padding:8px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.5); background:rgba(255,255,255,0.10); color:#FFF9EC; font-family:inherit; font-size:13px; margin-bottom:8px;">' + ssEsc(curPinTxt) + '</textarea>' +
          '<div style="display:flex; gap:7px; flex-wrap:wrap;">' +
            '<button type="button" class="ss-ctrl-btn active-gold" onclick="ssSavePinnedPoem()">📜 मंच पर पिन करें</button>' +
            '<button type="button" class="ss-ctrl-btn muted" onclick="ssClearPinnedPoem(); ssToggleDrawer(\'\')">🗑️ पट्ट हटाएँ</button>' +
          '</div>' +
        '</div>';
    } else if (ssState.openDrawer === "read") {
      if (!forceRebuild && curMode === "read") return;
      drawer.setAttribute("data-drawer-mode", "read");
      var filtP = ssGetFilteredReadPoems();
      var qR = String(ssState.myReadPoemSearch || "").trim();
      var hasPoemLoaded = !!String(ssState.myReadPoemText || "").trim();
      var isEditM = (ssState.myReadMode === "edit" || !hasPoemLoaded);
      var showPicker = !hasPoemLoaded || isEditM || !!ssState.readPickerOpen || !!qR || !!ssState.myReadOnlyMine;
      var fsPx = Number(ssState.myReadFontSize || 16);
      var spdShow = _ssReadLastSpeed || 0.5;
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13px; color:#FCE49C;">📖 काव्य-पठन पटल</strong>' +
          '<div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">' +
            (hasPoemLoaded ? '<button type="button" class="ss-hdr-pill ' + (showPicker && !isEditM ? 'gold' : '') + '" onclick="window.ssToggleReadPicker()">🔍 चुनें</button>' : '') +
            '<button type="button" class="ss-hdr-pill ' + (!isEditM ? 'gold' : '') + '" onclick="window.ssSetReadMode(\'read\')">📖 पढ़ें</button>' +
            '<button type="button" class="ss-hdr-pill ' + (isEditM ? 'gold' : '') + '" onclick="window.ssSetReadMode(\'edit\')">✏️ लिखें</button>' +
            '<button type="button" class="ss-hdr-pill" onclick="window.ssAdjustReadFont(-1.5)">अ−</button>' +
            '<button type="button" class="ss-hdr-pill" onclick="window.ssAdjustReadFont(1.5)">अ+</button>' +
            '<button type="button" class="ss-hdr-pill danger" onclick="ssToggleDrawer(\'\')">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          (showPicker
            ? ('<div style="display:flex; gap:5px; margin-bottom:6px; align-items:center;">' +
                '<input type="search" value="' + ssEsc(ssState.myReadPoemSearch || "") + '" placeholder="🔍 रचना या कवि खोजें..." oninput="window.ssFilterReadPoems(this.value)" style="flex:1; min-width:110px; padding:7px 10px; border-radius:10px; border:1px solid rgba(247,220,139,0.5); background:rgba(255,255,255,0.1); color:#FFF9EC; font-size:12.5px;" />' +
                '<button type="button" class="ss-hdr-pill ' + (ssState.myReadOnlyMine ? 'gold' : '') + '" onclick="window.ssToggleReadOnlyMine()">⭐ मेरी</button>' +
              '</div>' +
              '<div id="ss-read-hits-box">' + ssBuildReadHitsHtml(filtP, qR) + '</div>' +
              '<select id="ss-read-poem-sel" onchange="window.ssPickReadPoem(this.value)" style="width:100%; padding:7px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.55); background:#24080D; color:#FFF9EC; font-family:inherit; font-size:12.5px; margin-bottom:7px;">' +
                '<option value="">— ऐप से रचना चुनें (कुल ' + filtP.length + ') —</option>' +
                filtP.slice(0, 120).map(function(p) { return '<option value="' + ssEsc(p.id) + '"' + (ssState.myReadPoemId === p.id ? ' selected' : '') + '>' + ssEsc(p.title) + ' — ' + ssEsc(p.poet) + '</option>'; }).join("") +
              '</select>')
            : '') +
          (isEditM
            ? '<textarea id="ss-read-poem-pad" oninput="window.ssUpdateReadPad(this.value)" placeholder="यहाँ अपनी कोई भी कविता लिखें या कॉपी-पेस्ट करके ‘📖 पढ़ें’ दबाएँ..." style="width:100%; min-height:145px; max-height:220px; padding:10px 12px; border-radius:12px; border:1.5px solid rgba(247,220,139,0.6); background:rgba(16,4,8,0.78); color:#FFFDF7; font-family:\'Noto Serif Devanagari\',serif; font-size:' + fsPx + 'px; line-height:1.75; resize:vertical;">' + ssEsc(ssState.myReadPoemText || "") + '</textarea>'
            : '<div id="ss-read-view-box" ontouchstart="if(window.ssStopReadAutoScroll)window.ssStopReadAutoScroll()" style="width:100%; min-height:185px; max-height:34dvh; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:12px 14px 54px; border-radius:12px; border:1.5px solid rgba(247,220,139,0.7); background:rgba(16,4,8,0.88); color:#FFFDF7; font-family:\'Noto Serif Devanagari\',serif; font-size:' + fsPx + 'px; line-height:1.85; white-space:pre-line; text-align:center;">' + ssEsc(ssState.myReadPoemText || "") + '</div>') +
          (!isEditM
            ? ('<div class="ss-tp-bar">' +
                '<button type="button" id="ss-read-scroll-btn" class="ss-ctrl-btn ' + (_ssReadRunning ? 'muted' : 'active-gold') + '" style="padding:6px 12px; font-size:12px;" onclick="window.ssToggleReadAutoScroll()">' + (_ssReadRunning ? '⏹️ रोकें' : '▶️ चलाएँ') + '</button>' +
                '<button type="button" class="ss-hdr-pill" onclick="window.ssStepReadSpeed(-1)">🐢 −</button>' +
                '<span id="ss-read-spd-lbl" style="font-size:12px; font-weight:800; color:#FEF08A; min-width:34px; text-align:center;">' + spdShow + 'x</span>' +
                '<button type="button" class="ss-hdr-pill" onclick="window.ssStepReadSpeed(1)">⚡ +</button>' +
                '<button type="button" class="ss-hdr-pill" onclick="window.ssResetReadScroll()">↺ ऊपर</button>' +
                (canMod ? '<button type="button" class="ss-hdr-pill" style="border-color:#86EFAC; margin-left:auto;" onclick="window.ssPinReadPadToStage()">📜 मंच पट्ट</button>' : '') +
              '</div>')
            : '') +
          '<div style="display:flex; gap:6px; margin-top:7px; flex-wrap:wrap;">' +
            '<button type="button" class="ss-hdr-pill gold" onclick="window.ssPasteReadPad()">📋 पेस्ट करें</button>' +
            '<button type="button" class="ss-hdr-pill" onclick="window.ssCopyReadPad()">📋 कॉपी</button>' +
            '<button type="button" class="ss-hdr-pill danger" onclick="window.ssClearReadPad()">🗑️ साफ़</button>' +
          '</div>' +
        '</div>';
    } else if (ssState.openDrawer === "sfx") {
      if (!forceRebuild && curMode === "sfx") return;
      drawer.setAttribute("data-drawer-mode", "sfx");
      var sfxBtns = SS_REAL_SFX_LIST.map(function(s) {
        var hasLoc = !!_ssLocalSfxUrls[s.id];
        return '<div style="display:inline-flex; align-items:center; gap:3px;">' +
          '<button type="button" class="ss-ctrl-btn active-gold" onclick="ssSendRealSfx(\'' + s.id + '\')">' + s.emoji + ' ' + ssEsc(s.label) + (hasLoc ? ' ✓' : '') + '</button>' +
          '<label class="ss-hdr-pill" title="फ़ोन से असली क्लिप चुनें" style="cursor:pointer; padding:6px 8px;">📁<input type="file" accept="audio/*" style="display:none;" onchange="ssUploadRealSfxClip(\'' + s.id + '\', this)" /></label>' +
        '</div>';
      }).join("");
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">🎭 महफ़िल साउंड इफ़ेक्ट्स</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">' + sfxBtns + '</div>' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:11.5px; color:rgba(255,249,236,0.8);">' +
            '<span>केवल असली रिकॉर्डेड ऑडियो</span>' +
            '<button type="button" class="ss-hdr-pill" onclick="ssToggleReactionSfx(); renderSwarSabhaDrawer(true);">' + (ssState.sfxEnabled ? "🔊 साउंड: ON" : "🔇 साउंड: OFF") + '</button>' +
          '</div>' +
        '</div>';
    } else if (ssState.openDrawer === "music") {
      if (!forceRebuild && curMode === "music") return;
      drawer.setAttribute("data-drawer-mode", "music");
      if (typeof window.kcSyncOfficialStudioMusicNow === "function") window.kcSyncOfficialStudioMusicNow(false);
      var realTracks = (typeof window.kcGetAllRealMusicTracks === "function") ? window.kcGetAllRealMusicTracks() : [];
      var activeId = (typeof window.kcGetActiveRealMusicId === "function") ? window.kcGetActiveRealMusicId() : "";
      var curVol = (window.chaupalStudioState && Number(window.chaupalStudioState.musicVolume)) || 0.18;
      var volPct = Math.round(curVol * 100);
      var amSpkDr = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      var rmDr = ssState.activeRoom && ssState.activeRoom.roomMusic;
      var sharedActiveId = (rmDr && rmDr.playing && rmDr.trackId) ? rmDr.trackId : activeId;
      var trackBtns = realTracks.length
        ? realTracks.map(function(tr) {
            var isP = !!(sharedActiveId && sharedActiveId === tr.id);
            return '<button type="button" class="ss-ctrl-btn ' + (isP ? 'muted' : 'active-gold') + '" onclick="ssToggleRealMusic(kcSafeDec(\'' + kcSafeArg(tr.id) + '\'))">' + (isP ? '⏹️ ' : '▶️ ') + ssEsc(String(tr.name || 'धुन').slice(0, 38)) + '</button>';
          }).join("")
        : '<div style="font-size:12px; color:rgba(255,249,236,0.82); margin-bottom:6px;">असली बाँसुरी, सितार या MP3 धुन चुनें:</div>';
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13px; color:#FCE49C;">🎵 साझा सभा संगीत (सबको सुनाई व रिकॉर्ड होगा)</strong>' +
          '<div style="display:flex; gap:5px; align-items:center;">' +
            (sharedActiveId && amSpkDr ? '<button type="button" class="ss-hdr-pill danger" onclick="ssStopRealMusic()">⏹️ बंद करें</button>' : '') +
            '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          (amSpkDr
            ? ('<div style="font-size:11px; color:#86EFAC; margin-bottom:7px;">✨ कोई भी धुन चलाएँ — सभी जुड़ने वाले श्रोताओं को सुनाई देगी, काव्यपाठ के समय स्वतः धीमी होगी और रिकॉर्डिंग में भी सेव होगी।</div>' +
               '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-bottom:9px;">' +
                 trackBtns +
                 '<label class="ss-ctrl-btn" style="cursor:pointer; display:inline-flex; align-items:center;">📁 फ़ोन से MP3 चुनें<input type="file" accept="audio/*" style="display:none;" onchange="if(typeof kcs16LoadCustomMusic===\'function\'){kcs16LoadCustomMusic(this);setTimeout(function(){window.renderSwarSabhaDrawer(true);},450);}" /></label>' +
               '</div>')
            : ('<div style="font-size:12px; color:#FEF08A; margin-bottom:8px;">' + (rmDr && rmDr.playing ? ('🎵 अभी सभा में बज रहा है: <strong>' + ssEsc(rmDr.trackName || "महफ़िल धुन") + '</strong>') : 'अभी सभा में कोई बैकग्राउंड संगीत नहीं बज रहा है (सूत्रधार या वाचक चला सकते हैं)।') + '</div>' +
               '<button type="button" class="ss-ctrl-btn ' + (ssState.localMusicMuted ? 'muted' : 'active-gold') + '" style="margin-bottom:8px;" onclick="ssToggleLocalMusicMute()">' + (ssState.localMusicMuted ? '🔊 मेरे फ़ोन पर संगीत चालू करें' : '🔇 केवल मेरे फ़ोन पर संगीत बंद करें') + '</button>')) +
          '<div style="display:flex; align-items:center; gap:9px; font-size:12px; color:#FCE49C;">' +
            '<span>🔊 धुन वॉल्यूम (<span id="ss-mus-vol-pct">' + volPct + '%</span>):</span>' +
            '<input type="range" min="0.04" max="0.60" step="0.02" value="' + curVol.toFixed(2) + '" oninput="ssSetRoomMusicVolume(this.value)" style="flex:1;" />' +
          '</div>' +
        '</div>';
    }
  }
  window.renderSwarSabhaDrawer = renderSwarSabhaDrawer;
  window.renderSwarSabhaFooter = renderSwarSabhaFooter;

  document.addEventListener("click", function(ev) {
    if (!ssState.activeRoomId || (!ssState.audioUnlockNeeded && !window.__kcRoomMusicNeedsUnlock)) return;
    var tg = ev && ev.target ? (ev.target.tagName || "").toUpperCase() : "";
    if (tg === "SELECT" || tg === "OPTION" || tg === "INPUT" || tg === "TEXTAREA" || tg === "LABEL") return;
    window.ssUnlockAllRemoteAudio();
  }, { passive: true });

  setTimeout(function() {
    ensureSwarSabhaDOM();
    initSwarSabhaRoomsSync();
  }, 550);
})();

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
    if (typeof cloudSaveDoc === "function") {
      cloudSaveDoc("comments", c.id, c);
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

  window.kcSubmitCommentReply = function(parentId, targetType, targetId) {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var inp = document.getElementById("kc-reply-inp-" + parentId);
    var txt = inp ? inp.value.trim() : "";
    if (!txt) { vToast("कृपया प्रत्युत्तर लिखें"); return; }
    var id = "cmt_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    var item = {
      id: id,
      poemId: targetType === "video" ? ("vid:" + targetId) : targetId,
      parentId: parentId,
      author: getMyDisplayName(),
      authorEmail: (state.currentUser && state.currentUser.email) || "",
      text: txt,
      likes: 0,
      likedBy: [],
      createdAt: Date.now()
    };
    state.comments.unshift(item);
    activeReplyTargetId = "";
    if (typeof cloudSaveDoc === "function") cloudSaveDoc("comments", id, item);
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
    var id = "cmt_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    var item = {
      id: id,
      poemId: targetType === "video" ? ("vid:" + targetId) : targetId,
      parentId: "",
      author: getMyDisplayName(),
      authorEmail: (state.currentUser && state.currentUser.email) || "",
      text: txt,
      likes: 0,
      likedBy: [],
      createdAt: Date.now()
    };
    state.comments.unshift(item);
    if (inp) inp.value = "";
    if (typeof cloudSaveDoc === "function") cloudSaveDoc("comments", id, item);
    vToast("💬 टिप्पणी सहेजी गई ✓");
    if (targetType === "video") {
      kcRenderVideoEngagementBox(targetId);
    } else {
      kcEnhancePoemCommentsInReader(targetId);
    }
  };

  window.kcDeleteRichComment = function(commentId, targetType, targetId) {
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
          '<span class="comment-author">' + (isReply ? "↳ " : "") + vEsc(c.author || "पाठक") + '</span>' +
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
              '<input id="kc-reply-inp-' + vEsc(c.id) + '" type="text" placeholder="@' + vEsc(c.author || "पाठक") + ' को प्रत्युत्तर लिखें..." onkeydown="if(event.key===\'Enter\')kcSubmitCommentReply(\'' + vEsc(c.id) + '\',\'' + targetType + '\',\'' + vEsc(targetId) + '\')" style="flex:1; padding:7px 10px; border-radius:10px; border:1px solid var(--gold); background:var(--bg-elevated); color:var(--text); font-family:inherit; font-size:12.5px;" />' +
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
        '<input id="' + inputId + '" type="text" placeholder="अपनी दाद, भाव या टिप्पणी लिखें..." onkeydown="if(event.key===\'Enter\')kcPostRichComment(\'' + targetType + '\',\'' + vEsc(targetId) + '\',\'' + inputId + '\')" style="flex:1; padding:8px 11px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg-elevated); color:var(--text); font-family:inherit; font-size:13px;" />' +
        '<button type="button" class="action-btn primary" style="padding:8px 13px; font-size:12.5px;" onclick="kcPostRichComment(\'' + targetType + '\',kcSafeDec(\'' + kcSafeArg(targetId) + '\'),\'' + inputId + '\')">भेजें</button>' +
      '</div>' +
      (roots.length
        ? roots.map(function(c) { return renderOne(c, false); }).join("")
        : '<div style="font-size:12.5px; color:var(--text-muted); padding:6px 2px;">अभी कोई टिप्पणी नहीं है — प्रथम दाद आप दें।</div>') +
    '</div>';
  }

  function kcEnhancePoemCommentsInReader(poemId) {
    var bodyEl = document.getElementById("reader-body");
    if (!bodyEl || !poemId) return;
    // Also add reading time badge if not present
    var poem = (state.poems || []).find(function(p) { return p.id === poemId; });
    if (poem && !document.getElementById("kc-read-time-pill")) {
      var words = String(poem.content || "").trim().split(/\s+/).filter(Boolean).length;
      var mins = Math.max(1, Math.round(words / 110));
      var paper = bodyEl.querySelector(".kc-royal-paper, .reader-paper");
      if (paper) {
        var pill = document.createElement("div");
        pill.id = "kc-read-time-pill";
        pill.style.cssText = "text-align:center; font-size:11.5px; color:var(--text-muted); margin-bottom:6px;";
        pill.textContent = "⏱️ अनुमानित पाठ-समय: " + mins + " मिनट • " + words + " शब्द";
        paper.insertBefore(pill, paper.firstChild);
      }
    }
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
    holder.innerHTML = buildThreadedCommentsHTML("poem", poemId, "kc-rich-poem-cmt-inp");
  }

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
    if (localV[videoId]) {
      delete localV[videoId];
      v.likes = Math.max(0, Number(v.likes || 1) - 1);
    } else {
      localV[videoId] = true;
      v.likes = Number(v.likes || 0) + 1;
    }
    saveJsonSet(VID_LIKE_KEY, localV);
    if (typeof saveLocalCache === "function") saveLocalCache();
    if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", videoId, v);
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

  function kcRenderVideoEngagementBox(videoId) {
    var modalBody = document.getElementById("video-modal-body");
    if (!modalBody || !videoId) return;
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
  }
  window.kcRenderVideoEngagementBox = kcRenderVideoEngagementBox;

  function kcInjectViewsOnVideoCards() {
    var pane = document.getElementById("manch-videos");
    if (!pane || !Array.isArray(state.videos)) return;
    var cards = pane.querySelectorAll(".video-card");
    cards.forEach(function(card, idx) {
      if (card.querySelector(".kc-vid-card-views-pill")) return;
      var vidAttr = card.getAttribute("data-vid-id") || "";
      var v = vidAttr ? state.videos.find(function(x) { return x && x.id === vidAttr; }) : state.videos[idx];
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

  /* =========================================================================
     3. SWAR-SABHA ARCHIVE (विगत स्वर-सभाएँ अभिलेखागार)
     ========================================================================= */
  var archivedSabhas = [];
  function initSwarSabhaArchiveSync() {
    /* [v25.29] Retired: Swar-Sabha v24 loads archivedRooms cleanly on-demand with 0 boot reads */
  }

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
  var _origOpenReader1640 = window.openReader;
  if (typeof _origOpenReader1640 === "function") {
    window.openReader = function(poemId) {
      _origOpenReader1640.apply(this, arguments);
      setTimeout(function() { kcEnhancePoemCommentsInReader(poemId); }, 70);
    };
    window.openPoemReader = window.openReader;
  }

  var _origOpenVideoPlayer = window.openVideoPlayer;
  if (typeof _origOpenVideoPlayer === "function") {
    window.openVideoPlayer = function(videoId) {
      recordVideoViewCount(videoId);
      _origOpenVideoPlayer.apply(this, arguments);
      setTimeout(function() { kcRenderVideoEngagementBox(videoId); }, 80);
    };
  }

  var _origRenderVideosPane = window.renderVideosPane;
  if (typeof _origRenderVideosPane === "function") {
    window.renderVideosPane = function() {
      _origRenderVideosPane.apply(this, arguments);
      setTimeout(kcInjectViewsOnVideoCards, 60);
    };
  }

  /* Legacy v22 openSwarSabhaLobby wrapper retired cleanly in v78 */

  setTimeout(function() {
    kcInjectViewsOnVideoCards();
  }, 800);
})();
