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
  // [v202 BOOT TIMER RESET & CLOUD DIARY SYNC]: Never show running timer on fresh boot when no interval exists!
  kcEng.recitationRunning = false;
  var _kcDiaryCloudLoadedFor = "";
  function kcLoadCloudDiaryCollectionsOnce() {
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    var uEmD = "";
    try { uEmD = String((state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim(); } catch (eD) {}
    if (!uEmD || _kcDiaryCloudLoadedFor === uEmD) return;
    _kcDiaryCloudLoadedFor = uEmD;
    var docKey = "eng_" + uEmD.replace(/[^a-z0-9]/g, "_");
    db.collection(ROOT_COL).doc("engagement").collection("items").doc(docKey).get().then(function(snap) {
      if (!snap || !snap.exists) return;
      var cd = snap.data() || {};
      if (cd.diaryCollections && typeof cd.diaryCollections === "object") {
        var mergedCols = Object.assign({}, kcEng.diaryCollections || {});
        Object.keys(cd.diaryCollections).forEach(function(colK) {
          var cloudArr = Array.isArray(cd.diaryCollections[colK]) ? cd.diaryCollections[colK] : [];
          var localArr = Array.isArray(mergedCols[colK]) ? mergedCols[colK] : [];
          mergedCols[colK] = Array.from(new Set(localArr.concat(cloudArr)));
        });
        kcEng.diaryCollections = mergedCols;
        try { localStorage.setItem(ENG_STORAGE_KEY, JSON.stringify(Object.assign({}, kcEng, { recitations: kcStripHeavyRecitations(kcEng.recitations) }))); } catch (eLs) {}
        kcRenderNextGenClubPanel();
      }
    }).catch(function() {});
  }

  // [v189 ZERO-1MB-CRASH & ZERO-PUBLIC-OVERWRITE]: Strip Base64 dataUrl from localStorage/Firestore & NEVER write shared guest doc when logged out!
  function kcStripHeavyRecitations(recMap) {
    var slim = {};
    if (!recMap || typeof recMap !== "object") return slim;
    Object.keys(recMap).forEach(function(k) {
      var r = recMap[k];
      if (!r || typeof r !== "object") return;
      var copy = {
        reciterName: r.reciterName || "",
        reciterEmail: r.reciterEmail || "",
        savedAt: Number(r.savedAt || 0)
      };
      if (r.audioUrl && String(r.audioUrl).indexOf("http") === 0) copy.audioUrl = String(r.audioUrl);
      slim[k] = copy;
    });
    return slim;
  }

  function saveEngState() {
    var slimRecs = kcStripHeavyRecitations(kcEng.recitations);
    try {
      var lsCopy = Object.assign({}, kcEng, { recitations: slimRecs });
      localStorage.setItem(ENG_STORAGE_KEY, JSON.stringify(lsCopy));
    } catch (e) {}
    if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      var uEmail = "";
      try { uEmail = String((state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim(); } catch (e) {}
      if (!uEmail) return;
      var docKey = "eng_" + uEmail.replace(/[^a-z0-9]/g, "_");
      db.collection(ROOT_COL).doc("engagement").collection("items").doc(docKey).set({
        ownerEmail: uEmail,
        diaryCollections: kcEng.diaryCollections,
        recitations: slimRecs,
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

  var escH = window.kcEsc;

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
      if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return Promise.resolve({ savedCloud: false, tooLarge: false, payload: recPayload });
      // [v202 HONEST >740KB RECITATION RESULT]: Report savedCloud:false, tooLarge:true when inline fallback exceeds Firestore limit!
      if (!isHttp && String(finalAudioUrl || "").length > 740000) {
        return Promise.resolve({ savedCloud: false, tooLarge: true, payload: recPayload });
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
        // [v188 ZERO-REBUILD RECITATION SYNC]: Pass pObj so Worker upserts KV in-place (0 Firestore catalog rebuild reads!)
        try { if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems", "", pObj || null); } catch (eP) {}
        try { if (typeof window.renderAll === "function") window.renderAll(); } catch (eR) {}
        return { savedCloud: true, tooLarge: false, payload: recPayload };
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

  var _voiceMicStream = null;
  var _voiceCancelOnStop = false;

  // [v189 READER-CLOSE MIC CLEANUP]: Immediately stop active recorder & release mic hardware if reader-modal closes!
  window.kcStopActiveVoiceRecitationNow = function() {
    _voiceCancelOnStop = true;
    try {
      if (_voiceRecorder && _voiceRecorder.state !== "inactive") _voiceRecorder.stop();
    } catch (e) {}
    try {
      if (_voiceMicStream && _voiceMicStream.getTracks) {
        _voiceMicStream.getTracks().forEach(function(t) { try { t.stop(); } catch (eT) {} });
      }
    } catch (e) {}
    _voiceRecorder = null;
    _voiceMicStream = null;
    _voiceRecordingPoemId = null;
  };

  window.kcToggleVoiceRecitation = function(poemId) {
    if (!poemId) return;
    if (_voiceRecorder && _voiceRecorder.state === "recording") {
      _voiceCancelOnStop = false;
      try { _voiceRecorder.stop(); } catch (e) {}
      return;
    }
    // [v189 VOICE RECITATION AUTH GUARD]: Only logged-in poem author or verified Admin may record/overwrite public cloud recitation!
    var meV = kcGetReciterIdentity();
    if (!meV || !meV.email) {
      if (typeof showToast === "function") showToast("🔐 स्वर-पाठ रिकॉर्ड करने हेतु कृपया पहले लॉगिन करें");
      return;
    }
    var pubRecChk = _publicRecitationsCache[poemId] || null;
    if (!kcCanUserManageRecitation(poemId, pubRecChk)) {
      if (typeof showToast === "function") showToast("🔒 केवल इस रचना के कवि या सत्यापित एडमिन ही सार्वजनिक स्वर-पाठ रिकॉर्ड कर सकते हैं");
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
      _voiceMicStream = stream;
      _voiceCancelOnStop = false;
      _voiceRecorder = rec;
      rec.ondataavailable = function(ev) {
        if (ev.data && ev.data.size > 0) _voiceChunks.push(ev.data);
      };
      rec.onstop = function() {
        try { stream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
        _voiceMicStream = null;
        _voiceRecorder = null;
        if (_voiceCancelOnStop) { _voiceCancelOnStop = false; _voiceChunks = []; return; }
        var blob = new Blob(_voiceChunks, { type: (rec && rec.mimeType) || chosenMime || "audio/webm" });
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
          kcSavePublicRecitationCloud(poemId, blob, dUrl).then(function(saveRes) {
            if (typeof showToast === "function") {
              if (saveRes && saveRes.tooLarge) {
                showToast("⚠️ ऑडियो फ़ाइल >740KB है और क्लाउड अपलोड उपलब्ध नहीं — यह स्वर-पाठ केवल आपके इस फ़ोन में सुरक्षित है");
              } else if (saveRes && saveRes.savedCloud === false) {
                showToast("⚠️ क्लाउड से सम्पर्क नहीं — स्वर-पाठ अभी केवल इस डिवाइस में सहेजा गया है");
              } else {
                showToast("🎙️ स्वर-पाठ प्रकाशित हुआ — अब सभी पाठक आपकी धुन सुन सकेंगे ✓");
              }
            }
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
    var _doDelRecit = function() {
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
          db.collection(ROOT_COL).doc("poems").collection("items").doc(pObj.id).set({ hasRecitation: false, recitationUrl: "" }, { merge: true }).then(function() {
            if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems", "", pObj);
          }).catch(function() {});
        }
      }
    }
    if (typeof showToast === "function") showToast("स्वर-पाठ हटाया गया");
    kcRefreshReaderEngagementBox(poemId);
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ स्वर-पाठ हटाएँ", "क्या आप इस कविता का स्वर-पाठ स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", _doDelRecit);
    } else { _doDelRecit(); }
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
      var poemPaper = document.getElementById("kc-royal-reader-paper") || bodyEl.querySelector(".reader-paper") || bodyEl.firstChild;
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
      // [v189 SINGLE AUDIO PLAYER]: Top bar already renders the <audio> player — keep bottom box compact with manage/delete controls only!
      (bestAudioSrc
        ? "<div style=\"margin-bottom:10px; padding:8px 11px; border-radius:12px; background:rgba(204,132,12,0.11); border:1px solid rgba(204,132,12,0.45); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;\">" +
            "<span style=\"font-size:12px; font-weight:700; color:var(--primary);\">🎧 स्वर-पाठ शीर्ष पर उपलब्ध है • स्वर: " + escH(reciterLabel) + "</span>" +
            (canDeleteRec ? "<button type=\"button\" class=\"sm-btn del\" onclick=\"kcDeleteVoiceRecitation(kcSafeDec('" + kcSafeArg(poemId) + "'))\">🗑️ स्वर-पाठ हटाएँ</button>" : "") +
          "</div>"
        : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap; align-items:center;\">" +
        (kcCanUserManageRecitation(poemId, pubRec)
          ? ("<button type=\"button\" class=\"action-btn " + (isRec ? "danger" : "primary") + "\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"kcToggleVoiceRecitation(kcSafeDec('" + kcSafeArg(poemId) + "'))\">" +
              (isRec ? "⏹️ रिकॉर्डिंग रोकें व प्रकाशित करें" : (bestAudioSrc ? "🎙️ नया स्वर-पाठ रिकॉर्ड करें" : "🎙️ स्वर-पाठ रिकॉर्ड कर सुनाएँ")) +
            "</button>")
          : "") +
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
    // [v202 PRESERVE DIARY INPUT FOCUS]: Skip clobbering while user is actively typing a new collection name!
    var _exDiaryInp = document.getElementById("kc-new-diary-col-input");
    if (_exDiaryInp && document.activeElement === _exDiaryInp) return;
    var _savedDiaryDraft = _exDiaryInp ? _exDiaryInp.value : "";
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
    if (_savedDiaryDraft) {
      var _restInp = document.getElementById("kc-new-diary-col-input");
      if (_restInp) _restInp.value = _savedDiaryDraft;
    }
  }

  // [v171 KC_LIFECYCLE] Register reader engagement & club panel cleanly without monkey-patching!
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openReader:after", "reader_engagement_box", function(ctx) {
      var pid = ctx && ctx.poemId;
      // [v202 POEM-SWITCH RECORDER GUARD]: Stop any active recording belonging to a previous poem so audio never bleeds!
      if (pid && _voiceRecorder && _voiceRecorder.state === "recording" && _voiceRecordingPoemId && _voiceRecordingPoemId !== pid) {
        window.kcStopActiveVoiceRecitationNow();
      }
      if (pid) setTimeout(function() { kcRefreshReaderEngagementBox(pid); }, 40);
    }, 60);
    window.KC_LIFECYCLE.register("renderAll:after", "nextgen_club_panel", function(ctx) {
      if (!window.kcIsMediaBusy() && ctx && ctx.tab === "poems") kcRenderNextGenClubPanel();
    }, 40);
  }

  setTimeout(function() {
    try { kcRenderNextGenClubPanel(); kcLoadCloudDiaryCollectionsOnce(); } catch (e) {}
    try {
      if (typeof auth !== "undefined" && auth && typeof auth.onAuthStateChanged === "function") {
        auth.onAuthStateChanged(function(u) { if (u && u.email) kcLoadCloudDiaryCollectionsOnce(); });
      }
    } catch (eAuD) {}
  }, 500);
})();

