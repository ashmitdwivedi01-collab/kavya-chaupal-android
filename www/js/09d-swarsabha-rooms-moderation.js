/* KAVYA CHAUPAL v2.0.0 — MODULE JS 09D: SWAR-SABHA LOBBY, JOIN, MEHFIL SFX & MODERATION ENGINE */
"use strict";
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
    var skipInAppConfPause = !!arguments[1];
    var activeCall = !!onPhoneCall;
    // [v145 NESTED CALL-OVER-CALL SHIELD]: If Swar-Sabha is paused for an active In-App Call or Studio session,
    // a GSM call ending MUST resume ONLY the In-App Call and NEVER prematurely wake Swar-Sabha underneath!
    if (ssState.activeRoomId && (activeCall || !ssState._pausedForInAppCall)) {
      ssState.onPhoneCall = activeCall;
      var amSpkG = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      if (activeCall) {
        // [v138 CALL-MINIMIZE & AUDIO-ISOLATION]: Auto-minimize Swar-Sabha overlay while on GSM/In-App call & cut all audio in/out!
        try {
          var ovCallM = document.getElementById("kc-ss24-overlay");
          if (ovCallM && ovCallM.classList.contains("open") && !ovCallM.classList.contains("minimized")) {
            ssState._autoMinimizedForCall = true;
            ssState.minimized = true;
            ovCallM.classList.add("minimized");
          }
        } catch (eMinC) {}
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
        ssState._wasUnmutedBeforePhoneCall = false;
        if (ssState._autoMinimizedForCall) {
          ssState._autoMinimizedForCall = false;
          try {
            var ovCallR = document.getElementById("kc-ss24-overlay");
            if (ovCallR && ovCallR.classList.contains("open") && ovCallR.classList.contains("minimized")) {
              ssState.minimized = false;
              ovCallR.classList.remove("minimized");
            }
          } catch (eMinR) {}
        }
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
        // [v202 GSM MIC RECOVERY DELAY]: Wait 400ms so Android AudioManager finishes releasing MODE_IN_CALL before re-opening mic!
        if (amSpkG) {
          setTimeout(function() {
            if (!ssState.activeRoomId || ssState.onPhoneCall || ssState.acquiringMic) return;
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
          }, 400);
        }
        ssToast("📞 फ़ोन कॉल समाप्त — सभा की आवाज़ पुनः चालू है (माइक सुरक्षित रूप से बन्द है, बोलने हेतु खोलें)");
        renderSwarSabhaRoom();
      }
    }
    try {
      var csG = window.chaupalSocialState;
      if (!skipInAppConfPause && csG && csG.activeCallSession && csG.activeCallSession.roomId) {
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

  // [v138 IN-APP CALL <-> SWAR-SABHA COORDINATION]:
  // If user answers/starts a Kavya Chaupal call while in Swar-Sabha: minimize & pause Swar-Sabha (0 double audio!);
  // when the in-app call ends: restore foreground service + Swar-Sabha audio seamlessly (mic stays safely OFF)!
  window.kcPauseSwarSabhaForInAppCall = function(isPaused) {
    if (!ssState.activeRoomId) return;
    if (isPaused) {
      ssState._pausedForInAppCall = true;
      window.kcOnNativePhoneCallState(true, true);
    } else if (ssState._pausedForInAppCall) {
      ssState._pausedForInAppCall = false;
      try {
        if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") {
          var _tRes = (ssState.activeRoom && ssState.activeRoom.title) ? ("स्वर-सभा • " + ssState.activeRoom.title) : "काव्य चौपाल स्वर-सभा";
          window.KCAndroidAudio.startOngoingCall(_tRes, false);
        }
        if (typeof ssSyncNativeSessionMeta === "function") ssSyncNativeSessionMeta();
      } catch (eInRes) {}
      window.kcOnNativePhoneCallState(false, true);
    }
  };

  document.addEventListener("visibilitychange", function() {
    if (!ssState.activeRoomId || document.visibilityState !== "visible") return;
    ssAcquireWakeLockAndMediaSession(ssState.activeRoom);
    ssPollRoomStateFromEdgeNow(true);
    if (ssState.onPhoneCall && !ssState._pausedForInAppCall && window.KCAndroidAudio && typeof window.KCAndroidAudio.isCellularCallActiveNow === "function") {
      try { if (!window.KCAndroidAudio.isCellularCallActiveNow()) window.kcOnNativePhoneCallState(false); } catch (eVisC) {}
    }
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

  window.ssRefreshLiveRoomsNow = function(forceFresh) {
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
    // [v128 SEALED EDGE LOBBY]: Routine homepage checks hit 15s Edge RAM/KV cache (0 Firestore reads!); ?fresh=1 ONLY on explicit refresh!
    var lobUrl = ssGetWorkerBaseUrl() + "/swarsabha/lobby" + (forceFresh === true ? "?fresh=1" : "");
    fetch(lobUrl, { method: "GET", cache: "no-store" })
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
    // [v122 MASTER ARCH — ZERO-FIRESTORE-READ EDGE LOBBY]:
    // Homepage uses 100% FREE Cloudflare Edge /swarsabha/lobby (0 Firestore reads even at 1,000+ homepage users!)
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/status", { method: "GET" }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if (j && j.ts) ssSyncServerClock(j.ts); }).catch(function(){});
    } catch (eCk) {}
    setTimeout(function() { if (typeof window.ssRefreshLiveRoomsNow === "function") window.ssRefreshLiveRoomsNow(); }, 900);
    if (!window._kcSsEdgeLobbyTimer) {
      window._kcSsEdgeLobbyTimer = setInterval(function() {
        if (document.visibilityState !== "visible" || ssState.activeRoomId) return;
        if (typeof window.ssRefreshLiveRoomsNow === "function") window.ssRefreshLiveRoomsNow();
      }, 60000);
    }
    window.addEventListener("online", function() {
      setTimeout(window.ssRefreshLiveRoomsNow, 600);
      if (ssState.activeRoomId) {
        ssState._lastRoomPollAt = 0;
        var rIdOn = ssState.activeRoomId;
        var mPidOn = ssState.myPeerId;
        var _amSpkOn = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
        if (_amSpkOn && db && mPidOn) {
          db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(rIdOn)
            .collection("participants").doc(mPidOn)
            .set({ present: true, leftAt: 0, lastSeen: ssServerNow(), role: ssState.myRole, muted: ssState.muted }, { merge: true }).catch(function() {});
          ssPublishSelfToStageSpeakersMap(false);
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
    // [v135 X-SPACES TRUE-MINIMIZE SHIELD]:
    // On Native Android (Capacitor), minimizing the app to check WhatsApp/Notes/Poems MUST NEVER fire /sfu/room/leave!
    // Native KavyaOngoingCallService.onTaskRemoved() handles true Recents swipe-close exclusively;
    // Web browsers still use pagehide/beforeunload (skipping ev.persisted bfcache minimizes).
    var _kcSendSwarSabhaUnloadBeacon = function(ev) {
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setSwarSabhaSession === "function") return;
      if (ev && ev.persisted) return;
      if (!ssState.activeRoomId || !ssState.myPeerId) return;
      var _bkKey = ssState.activeRoomId + "|" + ssState.joinEpoch;
      if (ssState._unloadBeaconSentKey === _bkKey) return;
      ssState._unloadBeaconSentKey = _bkKey;
      try {
        var _isStgPh = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
        var _hSecLv = (ssState.hostSecrets && ssState.hostSecrets[ssState.activeRoomId]) || ssState.hostSecret || "";
        var _pTokLv = (ssState.peerLeaveTokens && ssState.peerLeaveTokens[ssState.activeRoomId]) || ssState.peerLeaveToken || "";
        var payloadL = JSON.stringify({ roomId: ssState.activeRoomId, peerId: ssState.myPeerId, listenerOnly: !_isStgPh, idToken: ssState._cachedIdToken || "", hostSecret: _hSecLv, peerLeaveToken: _pTokLv });
        if (navigator.sendBeacon) navigator.sendBeacon(ssGetWorkerBaseUrl() + "/sfu/room/leave", new Blob([payloadL], { type: "text/plain" }));
      } catch (eLv) {}
    };
    window.addEventListener("pagehide", _kcSendSwarSabhaUnloadBeacon);
    window.addEventListener("beforeunload", _kcSendSwarSabhaUnloadBeacon);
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
        '<button type="button" class="action-btn gold" style="padding:8px 14px; font-size:12.5px;">' + ((ssState.activeRoomId === r.id) ? "🔊 सजीव सभा में लौटें →" : (amHost ? "👑 सूत्रधार जुड़ें →" : "🎧 सभा में जुड़ें →")) + '</button>' +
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
        var _clTokP = (typeof window.ssGetFreshIdTokenP === "function") ? window.ssGetFreshIdTokenP(false) : Promise.resolve("");
        _clTokP.then(function(idTokCl) {
          fetch(base + "/swarsabha/cleanup-expired", { method: "POST", headers: idTokCl ? { "Authorization": "Bearer " + idTokCl } : {} }).catch(function() {});
        });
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
    if (typeof window.kcIsRemoteFeatureEnabled === "function" && !window.kcIsRemoteFeatureEnabled("enableSwarSabha")) return;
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

    var ckptRecHtml = "";
    if (ssState.recRecoveryCkpt && ssState.recRecoveryCkpt.blob && ssState.recRecoveryCkpt.blob.size > 400) {
      var ckR = ssState.recRecoveryCkpt;
      if (!ckR._blobUrl) { try { ckR._blobUrl = URL.createObjectURL(ckR.blob); } catch (eCu) {} }
      ckptRecHtml =
        '<div class="ss-mandap-card" style="border:2px solid #86EFAC; background:rgba(21,128,61,0.28);">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:5px;">' +
            '<strong style="font-size:14px; color:#BBF7D0;">🛡️ अधूरी रिकॉर्डिंग सुरक्षित मिली (' + ssFmtSec(ckR.durSec || 0) + ')</strong>' +
            '<button type="button" class="ss-hdr-pill" onclick="ssClearRecordingCheckpointUI()">✕ हटाएँ</button>' +
          '</div>' +
          '<div style="font-size:12px; color:#ECFDF5; margin-bottom:6px;">🪔 ' + ssEsc(ckR.title || "काव्य चौपाल स्वर-सभा") + ' — पिछला सत्र अचानक बंद होने से पहले सेव की गई रिकॉर्डिंग।</div>' +
          (ckR._blobUrl ? '<audio class="ss-replay-audio" controls onplay="kcPauseOtherReplayAudios(this)" src="' + ssEsc(ckR._blobUrl) + '"></audio>' : '') +
          '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;">' +
            '<button type="button" class="ss-hdr-pill gold" onclick="ssDownloadRecordingCheckpoint()">⬇️ रिकवर व डाउनलोड करें</button>' +
          '</div>' +
        '</div>';
    }
    var justEndedHtml = ckptRecHtml;
    if (ssState.lastEndedReplay) {
      var lr = ssState.lastEndedReplay;
      // [v202 PRESERVE CHECKPOINT BANNER]: Append replay card so crash-recovery ckptRecHtml is NEVER overwritten!
      justEndedHtml +=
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
          var isEmergencyAdmEnd = !isOwnerOrAdm && ssIsAppAdmin();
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
                (isOwnerOrAdm ? '<button type="button" class="ss-hdr-pill danger" onclick="ssForceEndRoomFromLobby(kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">⏹️ समाप्त</button>' : (isEmergencyAdmEnd ? '<button type="button" class="ss-hdr-pill danger" onclick="ssConfirmEndSabhaDialog(kcSafeDec(\'' + kcSafeArg(r.id) + '\'))">⏹️ समाप्त (एडमिन)</button>' : '')) +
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
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px;"><div class="font-royal" style="font-size:19px; color:#FCE49C;">🔴 सजीव स्वर-सभाएँ (' + ssState.rooms.length + ')</div><button type="button" class="ss-hdr-pill" onclick="window.ssRefreshLiveRoomsNow(true); if(typeof showToast===\'function\')showToast(\'🔄 सजीव सभाएँ रिफ़्रेश हो रही हैं…\')">🔄 रिफ़्रेश</button></div>' +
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
    var _crTokP = (typeof window.ssGetFreshIdTokenP === "function") ? window.ssGetFreshIdTokenP(false) : Promise.resolve("");
    var workerCreateP = _crTokP.then(function(idTokCr) {
      var hdrCr = { "Content-Type": "application/json" };
      if (idTokCr) hdrCr["Authorization"] = "Bearer " + idTokCr;
      return fetch(ssGetWorkerBaseUrl() + "/sfu/room/create", {
        method: "POST",
        headers: hdrCr,
        body: JSON.stringify({ roomId: roomId, roomDoc: roomDoc, idToken: idTokCr })
      });
    }).then(function(r) {
      if (!r.ok) _createErrNote = "Worker HTTP " + r.status;
      return r.json().catch(function() { return null; });
    }).then(function(j) {
      if (j && j.ok) {
        if (j.hostSecret) {
          ssState.hostSecret = String(j.hostSecret);
          if (!ssState.hostSecrets) ssState.hostSecrets = {};
          ssState.hostSecrets[roomId] = String(j.hostSecret);
        }
        if (j.peerLeaveToken) {
          ssState.peerLeaveToken = String(j.peerLeaveToken);
          if (!ssState.peerLeaveTokens) ssState.peerLeaveTokens = {};
          ssState.peerLeaveTokens[roomId] = String(j.peerLeaveToken);
        }
        if (j.hostSecret || j.peerLeaveToken) ssSyncNativeSessionMeta();
      }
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
    if (ssState._lsSyncTimer) { clearTimeout(ssState._lsSyncTimer); ssState._lsSyncTimer = null; }
    ssState._lastLsSyncSig = "";
    ssState._pendingLsSyncPayload = null;
  }

  function ssSyncNativeSessionMeta() {
    try {
      if (window.KCAndroidAudio && (typeof window.KCAndroidAudio.setSwarSabhaSessionWithToken === "function" || typeof window.KCAndroidAudio.setSwarSabhaSession === "function")) {
        if (ssState.activeRoomId && ssState.myPeerId) {
          var _isStgNat = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
          var _tokNat = (ssState.peerLeaveTokens && ssState.peerLeaveTokens[ssState.activeRoomId]) || ssState.peerLeaveToken || (ssState.hostSecrets && ssState.hostSecrets[ssState.activeRoomId]) || ssState.hostSecret || "";
          var _idTokNat = ssState._cachedIdToken || "";
          if (typeof window.KCAndroidAudio.setSwarSabhaSessionAuthed === "function") {
            window.KCAndroidAudio.setSwarSabhaSessionAuthed(ssState.activeRoomId, ssState.myPeerId, ssGetWorkerBaseUrl(), !_isStgNat, _idTokNat, _tokNat);
            if (!_idTokNat && typeof window.ssGetFreshIdTokenP === "function") {
              var _ridSyncN = ssState.activeRoomId, _pidSyncN = ssState.myPeerId, _isStgSyncN = _isStgNat, _tokSyncN = _tokNat;
              window.ssGetFreshIdTokenP(false).then(function(freshTok) {
                if (freshTok && ssState.activeRoomId === _ridSyncN && ssState.myPeerId === _pidSyncN && window.KCAndroidAudio && typeof window.KCAndroidAudio.setSwarSabhaSessionAuthed === "function") {
                  window.KCAndroidAudio.setSwarSabhaSessionAuthed(_ridSyncN, _pidSyncN, ssGetWorkerBaseUrl(), !_isStgSyncN, freshTok, _tokSyncN);
                }
              }).catch(function() {});
            }
          } else if (typeof window.KCAndroidAudio.setSwarSabhaSessionWithToken === "function") {
            window.KCAndroidAudio.setSwarSabhaSessionWithToken(ssState.activeRoomId, ssState.myPeerId, ssGetWorkerBaseUrl(), !_isStgNat, _tokNat);
          } else {
            window.KCAndroidAudio.setSwarSabhaSession(ssState.activeRoomId, ssState.myPeerId, ssGetWorkerBaseUrl(), !_isStgNat);
          }
        } else if (typeof window.KCAndroidAudio.clearSwarSabhaSession === "function") {
          window.KCAndroidAudio.clearSwarSabhaSession();
        }
      }
    } catch (eNatM) {}
  }
  window.ssSyncNativeSessionMeta = ssSyncNativeSessionMeta;

  window.joinSwarSabhaRoom = function(roomId, forcedRole, preloadedRoom) {
    if (!db || !roomId) return;
    try { if (typeof window.kcStopIdleStudioIfAway === "function") window.kcStopIdleStudioIfAway(); } catch (eStC2) {}
    ensureSwarSabhaDOM();

    // [v135 ZERO-DISCONNECT RE-EXPAND]: If user is ALREADY live in this exact room (e.g. minimized via लघु/Back
    // to search a poem in Kavya Chaupal and then tapped the Home live banner or room card), simply EXPAND cleanly!
    // NEVER close SFU, NEVER drop audio, and NEVER demote their Speaker/Co-Host role!
    if (ssState.activeRoomId && ssState.activeRoomId === roomId && ssState.activeRoom && (!forcedRole || forcedRole === ssState.myRole)) {
      var ovRe = document.getElementById("kc-ss24-overlay");
      if (ovRe) { ovRe.classList.add("open"); ovRe.classList.remove("minimized"); }
      ssState.minimized = false;
      renderSwarSabhaRoom();
      return;
    }

    // Cleanly leave any DIFFERENT active room before entering the new one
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

      // [v134 STRICT NATURAL ROLE LAW]: ONLY the exact Room Creator (Host) enters directly on Stage.
      // Every other member — including any Speaker or Co-Host who clicked Leave or closed the app — ALWAYS rejoins cleanly as "listener"!
      // They move to Stage ONLY when Host/Co-Host brings them up or they accept a fresh Stage Invite.
      var resolvedRole = isHost ? "host" : "listener";
      if (!isHost && roomData && Array.isArray(roomData.cohostPeerIds) && roomData.cohostPeerIds.indexOf(me.peerId) !== -1) {
        roomData = Object.assign({}, roomData, {
          cohostPeerIds: roomData.cohostPeerIds.filter(function(x) { return x !== me.peerId; })
        });
      }

      ssState.myPeerId = me.peerId;
      ssState.activeRoomId = roomId;
      window.__KC_SS_ACTIVE_ROOM_ID__ = roomId;
      ssState.activeRoom = roomData;
      ssState.myRole = resolvedRole;
      // [Default Mic OFF Rule] Everyone (Host, Co-Host, Speaker, Listener) starts with mic OFF — unmute only when speaking!
      ssState.muted = true;
      ssState.stageInvite = null;
      ssState.handRaised = false;
      ssState._wroteParticipantDoc = false;
      ssState.onPhoneCall = false;
      ssState.participants = {};
      ssState.chatMsgs = [];
      ssState.seenReactIds = {};
      ssState.edgeReactInitDone = false;
      ssState._recentRemovedPeers = {};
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
          cohostApprovedByHostPeerId: "",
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
          ssSyncNativeSessionMeta();
        } catch (eBgA) {}
        if (isInitialSpeaker) {
          ssState._wroteParticipantDoc = true;
          roomRef.collection("participants").doc(me.peerId).set(myPartObj).catch(function(errJ) {
            if (typeof window.kcReportCloudHealth === "function") window.kcReportCloudHealth("firestore", false, errJ && errJ.code);
          });
          ssPublishSelfToStageSpeakersMap(false);
        } else {
          // [v122 ZERO-COST 1000-LISTENER SCALE]:
          // Listeners 1-99 write 1 single Firestore join doc (global across cities!) + FREE Edge RAM ping;
          // Listeners 100-1000+ use 100% FREE Cloudflare Edge + SFU (0 Firestore writes, 0 Firestore reads!)
          try {
            fetch(ssGetWorkerBaseUrl() + "/sfu/room/listener", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ roomId: roomId, peerId: me.peerId, name: me.name || "श्रोता", handRaised: false })
            }).catch(function() {});
          } catch (eLsP) {}
          var _wasPrevStageHere = false;
          try { _wasPrevStageHere = (localStorage.getItem("kc_ss_last_stage_room") === roomId) || !!(roomData && roomData.stageSpeakers && roomData.stageSpeakers[me.peerId]); } catch (eLsSt) {}
          if (Number((roomData && roomData.listenerCount) || 0) < 100 || _wasPrevStageHere) {
            ssState._wroteParticipantDoc = true;
            roomRef.collection("participants").doc(me.peerId).set(myPartObj).catch(function() {});
          }
          if (_wasPrevStageHere) { try { localStorage.removeItem("kc_ss_last_stage_room"); } catch (eLsSt2) {} }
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
            var _mTokP = (typeof window.ssGetFreshIdTokenP === "function") ? window.ssGetFreshIdTokenP(false) : Promise.resolve("");
            _mTokP.then(function(idTokM) {
              var hdrM = { "Content-Type": "application/json" };
              if (idTokM) hdrM["Authorization"] = "Bearer " + idTokM;
              return fetch(ssGetWorkerBaseUrl() + "/sfu/meter", {
                method: "POST",
                headers: hdrM,
                body: JSON.stringify({ sessionId: ssState.sfuSessionId || "", activeRemoteTracks: estRemoteTracks, minutes: 0.75 })
              });
            }).then(function(rM) { return rM && rM.ok ? rM.json() : null; }).then(function(jM) {
              if (jM && jM.sfuQuotaGuarded) {
                ssState.sfuFailedUntilMs = Date.now() + 3600000;
                ssCloseSfuSession(true);
                syncWebRTCPeers();
                ssToast("🛡️ मासिक 900 GB मुफ़्त सीमा पूर्ण — बिलिंग से बचाव हेतु ₹0 फ़्री मोड सक्रिय ✓");
              }
            }).catch(function() {});
          }
          // 3) [v122 MASTER ARCH — ALIGNED 3-MIN ZERO-FANOUT SPEAKER HEARTBEAT]:
          //    - Every 90s: 100% FREE Edge RAM ping (`/sfu/room/speaker`, heartbeatOnly:true -> 0 KV writes & 0 Firestore writes!)
          //    - Every 3 min (hbTickCount % 4 === 0): 1 tiny `participants/{myPeerId}` lastSeen touch (< half of 7-min 420s stale limit; NO roomRef fan-out!)
          var amStgHb = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
          if (amStgHb && ssState.myPeerId && !ssState.endedRoomIds[roomId]) {
            var hbNow = ssServerNow();
            if (ssState.hbTickCount % 2 === 0) {
              var pCurHb = (ssState.participants && ssState.participants[ssState.myPeerId]) || {};
              var meHb = ssGetMyIdentity();
              try {
                var _hbSec = (ssState.hostSecrets && ssState.hostSecrets[roomId]) || ssState.hostSecret || "";
                var _hbBody = {
                  hostSecret: _hbSec,
                  roomId: roomId,
                  peerId: ssState.myPeerId,
                  remove: false,
                  heartbeatOnly: true,
                  speaker: {
                    peerId: ssState.myPeerId,
                    name: pCurHb.name || meHb.name || "वाचक",
                    email: pCurHb.email || meHb.email || "",
                    photo: (pCurHb.photo && pCurHb.photo.length < 35000) ? pCurHb.photo : "",
                    role: ssState.myRole,
                    muted: !!ssState.muted,
                    onPhoneCall: !!ssState.onPhoneCall,
                    handRaised: !!ssState.handRaised,
                    sfuCapable: true,
                    sfuActive: !!ssState.sfuActive,
                    sfuSessionId: ssState.sfuSessionId || "",
                    sfuTrackName: ssState.sfuLocalPublished ? (ssState.sfuLocalTrackName || "") : "",
                    present: true,
                    leftAt: 0,
                    lastSeen: hbNow
                  }
                };
                /* 45-min token refresh hoisted below for ALL roles (Speakers + Listeners) */
                if (typeof window.ssAuthedWorkerPost === "function") {
                  window.ssAuthedWorkerPost("/sfu/room/speaker", _hbBody, _hbSec).catch(function() {});
                }
              } catch (eHbE) {}
            }
            if (ssState.hbTickCount % 4 === 0) {
              // [v118 STRICT ROLE OWNERSHIP]: Heartbeat NEVER overwrites `role` (prevents demoted speakers bouncing back to stage!)
              roomRef.collection("participants").doc(ssState.myPeerId).set({
                present: true,
                leftAt: 0,
                muted: !!ssState.muted,
                lastSeen: hbNow
              }, { merge: true }).catch(function(errHb) {
                if (typeof window.kcReportCloudHealth === "function") window.kcReportCloudHealth("firestore", false, errHb && errHb.code);
              });
              // [v122 ZERO-FANOUT]: Update stageSpeakers ONLY once every 10 min (not 45s!) — Edge RAM already carries 90s freshness!
              if (ssState.hbTickCount % 12 === 0) {
                var stgHbPatch = {};
                stgHbPatch["stageSpeakers." + ssState.myPeerId + ".lastSeen"] = hbNow;
                stgHbPatch["stageSpeakers." + ssState.myPeerId + ".muted"] = !!ssState.muted;
                stgHbPatch["stageSpeakers." + ssState.myPeerId + ".present"] = true;
                roomRef.update(stgHbPatch).catch(function() {});
              }
            }
          }
          // [v221 PROACTIVE 45-MIN TOKEN REFRESH]: Keep Firebase ID token fresh across multi-hour Sabhas for BOTH Speakers & Listeners!
          if (ssState.hbTickCount % 60 === 0 && typeof window.ssGetFreshIdTokenP === "function") {
            window.ssGetFreshIdTokenP(true).catch(function() {});
          }
          // 4) [v224 MARATHON CO-HOST KEEPALIVE FAILOVER]: Host refreshes Firestore every ~20m & KV every ~60m; if Host drops >25m, Co-Host takes over keepalive so 3–6 hour Sabhas NEVER vanish from Lobby!
          var _canMarathonKeepalive = (ssState.myRole === "host") || (ssState.myRole === "cohost" && (!ssState.activeRoom || !ssState.activeRoom.updatedAt || (ssServerNow() - Number(ssState.activeRoom.updatedAt)) > 1500000));
          if (_canMarathonKeepalive && !ssState.endedRoomIds[roomId] && (ssState.hbTickCount % 26 === 0)) {
            roomRef.set({ updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
          }
          if (_canMarathonKeepalive && !ssState.endedRoomIds[roomId] && (ssState.hbTickCount % 80 === 0)) {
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
            // [v202 ZERO-RECORDING-CUTOFF GUARD]: Ignore own active:false write while Host is finalizing audio recording!
            if (ssState._endingRoomId === roomId) return;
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
          // [v158 EXACT LISTENER SYNC]: Accept Host's fresher listenersSyncedAt count/list (goes UP or DOWN cleanly — never frozen at stale max!)
          if (_prevRmEdge && _prevRmEdge.id === rd.id) {
            var _newLsTs = Number(rd.listenersSyncedAt || 0);
            var _oldLsTs = Number(_prevRmEdge.listenersSyncedAt || 0);
            if (!_newLsTs && _oldLsTs && Array.isArray(_prevRmEdge.listenersPreview)) {
              rd.listenerCount = Number(_prevRmEdge.listenerCount || 0);
              rd.listenersPreview = _prevRmEdge.listenersPreview;
              rd.listenersSyncedAt = _oldLsTs;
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
              var spMaxAgeR = (spObj.role === "host") ? 10800000 : (spObj.onPhoneCall ? 1200000 : 300000);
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

          if (rd.netMode && SS_NET_PROFILES[rd.netMode] && !ssState._localNetModeOverride && ssState.netMode !== rd.netMode) {
            ssState.netMode = rd.netMode;
            if (ssState.sfuActive && ssState.sfuPc) applySenderBitrate(ssState.sfuPc);
            Object.keys(ssState.peers || {}).forEach(function(pRn) { if (ssState.peers[pRn] && ssState.peers[pRn].pc) applySenderBitrate(ssState.peers[pRn].pc); });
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
          // Shield quick rejoin against stale local-cache leave snapshot
          if ((Date.now() - ssState.joinedAtMs) < 4500 && (mine.present === false || (mine.joinNonce && ssState.activeJoinNonce && mine.joinNonce !== ssState.activeJoinNonce))) {
            return;
          }
          var nowS = ssServerNow();
          var amRoomHostS = isHost || ssIsUserHostOfRoom(ssState.activeRoom, me);
          var prevRole = ssState.myRole;
          var _hostPidAuth = (ssState.activeRoom && ssState.activeRoom.hostPeerId) || "";
          var _myCoAllowed = ssIsUserCohostOfRoom(ssState.activeRoom, me) || Boolean(_hostPidAuth && mine.cohostApprovedByHostPeerId === _hostPidAuth);
          var rawMineRole = mine.role || "listener";
          // [v134 ZERO-STALE-AUTO-ESCALATION SHIELD]: A rejoined Listener can NEVER be pulled onto Stage by a stale doc from an older session!
          var _isStaleOldSessionDoc = Boolean(mine.joinNonce && ssState.activeJoinNonce && mine.joinNonce !== ssState.activeJoinNonce);
          var _hasFreshRoleChange = Boolean(Number(mine.roleChangedAt || 0) >= ((ssState.joinedAtServerMs || 0) - 2000));
          if (!amRoomHostS && prevRole === "listener" && (rawMineRole === "speaker" || rawMineRole === "cohost") && _isStaleOldSessionDoc && !_hasFreshRoleChange) {
            rawMineRole = "listener";
            roomRef.collection("participants").doc(ssState.myPeerId).set({
              role: "listener", joinNonce: ssState.activeJoinNonce, cohostApprovedByHostPeerId: "", muted: true, present: true, leftAt: 0, lastSeen: nowS
            }, { merge: true }).catch(function() {});
          }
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
          if (prevRole !== nextRole) ssSyncNativeSessionMeta();

          if (nextRole === "listener" && mine.stageInviteRole && (!mine.stageInviteAt || (nowS - Number(mine.stageInviteAt) < 120000))) {
            var isNewInv = !ssState.stageInvite || Number(ssState.stageInvite.at || 0) !== Number(mine.stageInviteAt || 0);
            ssState.stageInvite = { role: mine.stageInviteRole, by: mine.stageInviteBy || "सूत्रधार", at: Number(mine.stageInviteAt || nowS) };
            if (isNewInv) ssToast("📩 " + ssState.stageInvite.by + " ने आपको मंच पर आमन्त्रित किया है — ऊपर स्वीकार करें!");
          } else {
            ssState.stageInvite = null;
          }

          if (prevRole === "listener" && (nextRole === "speaker" || nextRole === "cohost")) {
            // [v172 RACE-SAFE PROMOTE]: Guard async mic acquisition against mid-flight demote or room leave!
            ssState.engineMode = "speaker";
            ssState._stagePromotedAtMs = Date.now();
            var _promEpoch0 = ssState.joinEpoch;
            var _promRoom0 = ssState.activeRoomId;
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
              if (_promEpoch0 !== ssState.joinEpoch || ssState.activeRoomId !== _promRoom0 || ssState.engineMode !== "speaker" || ssState.myRole === "listener") {
                releaseMicStream();
                return;
              }
              ssState.myMediaSessionId = "ms_" + Date.now();
              roomRef.collection("participants").doc(ssState.myPeerId).set({ mediaSessionId: ssState.myMediaSessionId, muted: true, forceMuted: false, stageInviteRole: "", present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
              setLocalMicMute(true);
              ssPublishSelfToStageSpeakersMap(false);
              Object.keys(ssState.peers).forEach(closePeerConnection);
              syncWebRTCPeers();
              if (ssState.sfuActive) ssSyncSfuTracks();
            }).catch(function() {
              ssState.acquiringMic = false;
              if (_promEpoch0 !== ssState.joinEpoch || ssState.activeRoomId !== _promRoom0) return;
              // [v183 HYBRID-STATE GUARD]: Mark _needsSpeakerEscalation so tapping "खोलें" later completes full speaker escalation!
              ssState._needsSpeakerEscalation = true;
              ssState.engineMode = "listener";
              ssState.muted = true;
              ssPrepareAndroidAudioForListener();
              ssToast("⚠️ माइक्रोफ़ोन अनुमति नहीं मिली — सुनने की आवाज़ चालू है, बोलने हेतु ‘खोलें’ दबाएँ");
              syncWebRTCPeers();
              renderSwarSabhaRoom();
            });
          } else if ((prevRole === "speaker" || prevRole === "cohost") && nextRole === "listener") {
            // [v172 ZERO-SILENCE DEMOTE]: Cleanly release mic, unpublish SFU, AND reconnect P2P listener audio!
            ssState.engineMode = "listener";
            ssState.acquiringMic = false;
            ssPublishSelfToStageSpeakersMap(true);
            releaseMicStream();
            ssPrepareAndroidAudioForListener();
            ssState.muted = true;
            ssState.myMediaSessionId = "ms_" + Date.now();
            roomRef.collection("participants").doc(ssState.myPeerId).set({ mediaSessionId: ssState.myMediaSessionId, muted: true, sfuTrackName: "", present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
            Object.keys(ssState.peers).forEach(closePeerConnection);
            syncWebRTCPeers();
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
        // [v221 ZERO-1HR-PARTICIPANT-CUTOFF]: Filter `present == true` so departed listeners from Hour 1 NEVER fill the 150-doc window and hide newly joined Hour-2 speakers!
        ssState.unsubParts = roomRef.collection("participants").where("present", "==", true).limit(150).onSnapshot(function(snap) {
          if (myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          var map = {};
          var leftMap = {};
          var listenerMap = {};
          var kickedMap = (ssState.activeRoom && ssState.activeRoom.kickedPeers) || {};
          var now = ssServerNow();
          if (!ssState._recentRemovedPeers) ssState._recentRemovedPeers = {};
          if (typeof snap.docChanges === "function") {
            snap.docChanges().forEach(function(chP) {
              if (chP && chP.doc && chP.doc.id) {
                if (chP.type === "removed") ssState._recentRemovedPeers[chP.doc.id] = now;
                else if (chP.type === "added" || chP.type === "modified") delete ssState._recentRemovedPeers[chP.doc.id];
              }
            });
          }
          Object.keys(ssState._recentRemovedPeers).forEach(function(rpId) {
            if ((now - Number(ssState._recentRemovedPeers[rpId] || 0)) < 12000) leftMap[rpId] = true;
            else delete ssState._recentRemovedPeers[rpId];
          });
          snap.forEach(function(d) {
            var pd = Object.assign({ peerId: d.id }, d.data() || {});
            var hasLeft = (pd.present === false) || (pd.present !== true && Number(pd.leftAt || 0) > 0 && Number(pd.leftAt || 0) >= Number(pd.joinedAt || 0));
            if (hasLeft || kickedMap[d.id]) { leftMap[d.id] = true; return; }
            var isSpkRow = (pd.role === "host" || pd.role === "cohost" || pd.role === "speaker");
            if (!isSpkRow) listenerMap[d.id] = true;
            var hasLiveAud = !!(ssState.remoteStreams && ssState.remoteStreams[d.id]);
            var isNonHostSpk = (isSpkRow && pd.role !== "host" && d.id !== ssState.myPeerId);
            var hasSfuSubU = !!(ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[d.id]);
            var maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1200000 : 300000) : 10800000;
            var isGhostLs247 = (!isSpkRow && d.id !== ssState.myPeerId && Number(pd.lastSeen || 0) > 0 && (now - Number(pd.lastSeen || 0)) > 1800000);
            var notAncient = !isGhostLs247 && (hasLiveAud || hasSfuSubU || !isNonHostSpk || !ssIsPeerTrulyStale(d.id, pd.lastSeen, maxAgeMs));
            if (notAncient) {
              var _authCoList = (ssState.activeRoom && Array.isArray(ssState.activeRoom.cohostPeerIds)) ? ssState.activeRoom.cohostPeerIds : [];
              if (ssState.activeRoom && ssState.activeRoom.hostPeerId === d.id) {
                pd.role = "host";
              } else if (_authCoList.indexOf(d.id) !== -1 && pd.role === "cohost") {
                // Authorized active Co-Host stays Co-Host (if they rejoined as listener, NEVER force them back onto stage!)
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
              var spMaxAge2 = (sp.role === "host" || spId === ssState.myPeerId) ? 10800000 : (sp.onPhoneCall ? 1200000 : 300000);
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
          // [v158 UNIFIED LISTENER BROADCAST]: Host (or Co-Host if Host silent >25s) mirrors exact listenerCount + top 30 listeners (with avatar & handRaised)
          // to BOTH shared Cloudflare KV (/sfu/room/meta) AND Firestore room doc (1.5s first-change / 10s burst trailing debounce -> quota-safe!)
          var _canMirrorLs = (ssState.myRole === "host") || (ssState.myRole === "cohost" && (!ssState.activeRoom || !ssState.activeRoom.listenersSyncedAt || (ssServerNow() - Number(ssState.activeRoom.listenersSyncedAt)) > 25000));
          if (_canMirrorLs && !ssState.endedRoomIds[roomId]) {
            var lsListH = Object.keys(map).map(function(k) { return map[k]; })
              .filter(function(p) { return p && p.role !== "host" && p.role !== "cohost" && p.role !== "speaker"; })
              .sort(function(a, b) { return String(a.peerId || "").localeCompare(String(b.peerId || "")); });
            var lsCntH = lsListH.length;
            var lsPrev = lsListH.slice(0, 30).map(function(x) {
              var lpObj = { peerId: x.peerId, name: x.name || "श्रोता", handRaised: !!x.handRaised };
              if (x.photo && /^https?:\/\//i.test(String(x.photo))) lpObj.photo = String(x.photo).slice(0, 260);
              return lpObj;
            });
            var lsSigNow = lsCntH + "|" + lsPrev.map(function(x) { return x.peerId + ":" + x.name + ":" + (x.handRaised ? 1 : 0); }).join(",");
            if (lsSigNow !== ssState._lastLsSyncSig) {
              ssState._pendingLsSyncPayload = { listenerCount: lsCntH, listenersPreview: lsPrev, sig: lsSigNow };
              if (!ssState._lsSyncTimer) {
                var waitLsMs = (!ssState._lastLsSyncAt || (Date.now() - ssState._lastLsSyncAt) > 25000) ? 2000 : 25000;
                ssState._lsSyncTimer = setTimeout(function() {
                  ssState._lsSyncTimer = null;
                  var payL = ssState._pendingLsSyncPayload;
                  if (!payL || ssState.activeRoomId !== roomId || ssState.endedRoomIds[roomId]) return;
                  var syncTsL = ssServerNow();
                  ssState._lastLsSyncAt = Date.now();
                  ssState._lastLsSyncSig = payL.sig;
                  if (ssState.activeRoom) {
                    ssState.activeRoom.listenerCount = payL.listenerCount;
                    ssState.activeRoom.listenersPreview = payL.listenersPreview;
                    ssState.activeRoom.listenersSyncedAt = syncTsL;
                  }
                  ssSyncRoomMetaToEdge({ listenerCount: payL.listenerCount, listenersPreview: payL.listenersPreview, listenersSyncedAt: syncTsL });
                  if (roomRef) {
                    roomRef.set({ listenerCount: payL.listenerCount, listenersPreview: payL.listenersPreview, listenersSyncedAt: syncTsL }, { merge: true }).catch(function() {});
                  }
                }, waitLsMs);
              }
            }
          }
          syncWebRTCPeers();
          if (ssState.sfuActive) ssSyncSfuTracks();
          renderSwarSabhaRoom();
        }, function() {});
        };

        ssState.reactInitDone = false;
        ssState.edgeReactInitDone = false;
        ssState.seenReactIds = {};
        ssState.unreadChatCount = 0;
        ssState.lastReadChatCount = 0;

        // Lazy-Attachable Chat Listener (Speakers keep it live; Listeners attach ONLY when Chat drawer is open -> 95% fewer reads!)
        ssState._attachChatListenerNow = function() {
          if (ssState.unsubChat || myEpoch !== ssState.joinEpoch || ssState.activeRoomId !== roomId) return;
          ssState.unsubChat = roomRef.collection("chat").orderBy("createdAt", "desc").limit(40).onSnapshot(function(snap) {
            if (myEpoch !== ssState.joinEpoch) return;
            var msgs = [];
            snap.forEach(function(d) { var md = Object.assign({ id: d.id }, d.data() || {}); msgs.push(md); if (md.peerId && md.createdAt && (Date.now() - Number(md.createdAt)) < 60000 && typeof ssMarkPeerAliveNow === "function") ssMarkPeerAliveNow(md.peerId); });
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
                if (rd.peerId && typeof ssMarkPeerAliveNow === "function") ssMarkPeerAliveNow(rd.peerId);
                if (rd.kind === "sfx" && rd.sfxId) ssPlayRealSfxFile(rd.sfxId, false, rd.sfxUrl || "");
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
        if (ssState.engineMode === "listener" || ssState.myRole === "host" || ssState.myRole === "cohost") ssPollRoomStateFromEdgeNow(true);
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

  // ==================== REAL RECORDED MEHFIL SOUND EFFECTS (100% REAL AUDIO — ZERO FAKE SYNTH — PERMANENT CLOUD SYNC!) ====================
  // [v279 PERMANENT CLOUD REAL SFX — ZERO ARTIFICIAL SYNTH]:
  //   1. Uploaded real clips persist permanently to Cloudflare R2 + Firestore (`studio_music/items/kc_sfx_<id>`, zero extra boot reads via Edge /catalog/extra!)
  //   2. Zero Base64 localStorage bloat (uses instant ephemeral URL.createObjectURL + tiny HTTPS URL cache `kc_ss_custom_sfx_r2_v1`)
  //   3. Zero artificial/synthetic white-noise sound anywhere; preserves CORS-safe captureStream(), sequential .m4a->.mp3 fallback, and rapid-tap AbortError guard!
  var SS_REAL_SFX_BASE = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/";
  var SS_REAL_SFX_LIST = [
    { id: "clap",  emoji: "👏", label: "असली तालियाँ",    file: "sfx_clap.m4a" },
    { id: "laugh", emoji: "😂", label: "असली हँसी",       file: "sfx_laugh.m4a" },
    { id: "wah",   emoji: "🙌", label: "वाह-वाह / दाद",   file: "sfx_wah.m4a" },
    { id: "cheer", emoji: "🎉", label: "मंच उत्साह",      file: "sfx_cheer.m4a" }
  ];
  var _ssSfxAudioEl = null;
  var _ssSfxPlaySeq = 0;

  var _ssLocalSfxUrls = {};
  var _ssRemoteSfxUrls = {};
  function ssPruneLegacyBase64SfxLS(sfxIdOrNull) {
    try {
      var raw = localStorage.getItem("kc_ss_custom_sfx_v1");
      if (!raw) return;
      var saved = JSON.parse(raw) || {};
      var changed = false;
      Object.keys(saved).forEach(function(k) {
        if ((sfxIdOrNull && k === sfxIdOrNull) || _ssRemoteSfxUrls[k]) {
          delete saved[k];
          changed = true;
        }
      });
      if (!Object.keys(saved).length) localStorage.removeItem("kc_ss_custom_sfx_v1");
      else if (changed) localStorage.setItem("kc_ss_custom_sfx_v1", JSON.stringify(saved));
    } catch (ePr) {}
  }

  function ssLoadLocalSfxFromLS() {
    try {
      var savedR2 = JSON.parse(localStorage.getItem("kc_ss_custom_sfx_r2_v1") || "{}") || {};
      Object.keys(savedR2).forEach(function(k) { if (typeof savedR2[k] === "string" && /^https:\/\//i.test(savedR2[k])) _ssRemoteSfxUrls[k] = savedR2[k]; });
      var saved = JSON.parse(localStorage.getItem("kc_ss_custom_sfx_v1") || "{}") || {};
      Object.keys(saved).forEach(function(k) {
        if (!_ssRemoteSfxUrls[k] && typeof saved[k] === "string" && saved[k].length > 30) _ssLocalSfxUrls[k] = saved[k];
      });
      ssPruneLegacyBase64SfxLS(null);
    } catch (e) {}
  }
  ssLoadLocalSfxFromLS();

  window.kcApplyCloudSwarSabhaSfx = function(list) {
    if (!Array.isArray(list) || !list.length) return;
    var updated = false;
    var sr2 = {};
    try { sr2 = JSON.parse(localStorage.getItem("kc_ss_custom_sfx_r2_v1") || "{}") || {}; } catch (e0) { sr2 = {}; }
    list.forEach(function(doc) {
      if (!doc || !doc.url || !/^https:\/\//i.test(String(doc.url))) return;
      var sid = String(doc.sfxId || String(doc.id || "").replace(/^kc_sfx_/, "")).trim();
      if (!sid) return;
      if (_ssRemoteSfxUrls[sid] !== doc.url) {
        _ssRemoteSfxUrls[sid] = String(doc.url).trim();
        sr2[sid] = _ssRemoteSfxUrls[sid];
        updated = true;
      }
    });
    if (updated) {
      try { localStorage.setItem("kc_ss_custom_sfx_r2_v1", JSON.stringify(sr2)); } catch (e1) {}
      ssPruneLegacyBase64SfxLS(null);
      if (ssState && ssState.openDrawer === "sfx" && typeof renderSwarSabhaDrawer === "function") {
        try { renderSwarSabhaDrawer(true); } catch (eDr) {}
      }
    }
  };
  if (Array.isArray(window.__KC_PENDING_CLOUD_SFX__) && window.__KC_PENDING_CLOUD_SFX__.length) {
    try { window.kcApplyCloudSwarSabhaSfx(window.__KC_PENDING_CLOUD_SFX__); } catch (ePSfx) {}
    window.__KC_PENDING_CLOUD_SFX__ = null;
  }

  window.ssStopActiveSfxNow = function() {
    _ssSfxPlaySeq++;
    try {
      if (_ssSfxAudioEl) {
        _ssSfxAudioEl.onerror = null;
        if (!_ssSfxAudioEl.paused) { _ssSfxAudioEl.pause(); _ssSfxAudioEl.currentTime = 0; }
      }
    } catch (eStS) {}
  };

  window.ssUploadRealSfxClip = function(sfxId, input) {
    var f = input && input.files && input.files[0];
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { ssToast("⚠️ कृपया 8 MB से छोटी क्लिप चुनें"); return; }
    var item = SS_REAL_SFX_LIST.find(function(x) { return x.id === sfxId; }) || { id: sfxId, label: "साउंड इफ़ेक्ट" };
    // Instant zero-copy Blob URL in RAM (zero Base64 stall, zero 5MB localStorage overflow!)
    try {
      var prevLoc = _ssLocalSfxUrls[sfxId];
      if (typeof prevLoc === "string" && prevLoc.indexOf("blob:") === 0) URL.revokeObjectURL(prevLoc);
      _ssLocalSfxUrls[sfxId] = URL.createObjectURL(f);
    } catch (eObjU) {}
    try { input.value = ""; } catch (eClrIn) {}
    ssPlayRealSfxFile(sfxId, true);
    renderSwarSabhaDrawer(true);

    // [v221 GLOBAL CUSTOM SFX CLOUD SHARE] + [v226 CANONICAL VAULT FIX]: Mirror custom clip via window.kcUploadToFreeMediaVault() + permanent Firestore sync!
    if (typeof window.kcUploadToFreeMediaVault === "function") {
      ssToast("☁️ असली साउंड क्लिप स्थायी क्लाउड में सहेजी जा रही है…");
      var extSfx = (f.name && /\.(mp3|m4a|ogg|wav|webm)$/i.test(f.name)) ? f.name.match(/\.(mp3|m4a|ogg|wav|webm)$/i)[1].toLowerCase() : "m4a";
      window.kcUploadToFreeMediaVault(f, "kavya_chaupal/sfx", "sfx_" + sfxId + "_" + Date.now() + "." + extSfx).then(function(upRes) {
        var r2Url = (upRes && typeof upRes === "object") ? String(upRes.url || "") : String(upRes || "");
        if (r2Url && /^https:\/\//i.test(r2Url)) {
          _ssRemoteSfxUrls[sfxId] = r2Url;
          try {
            var sr2 = JSON.parse(localStorage.getItem("kc_ss_custom_sfx_r2_v1") || "{}") || {};
            sr2[sfxId] = r2Url;
            localStorage.setItem("kc_ss_custom_sfx_r2_v1", JSON.stringify(sr2));
          } catch (eR2s) {}
          ssPruneLegacyBase64SfxLS(sfxId);
          var docId = "kc_sfx_" + sfxId;
          var sfxRec = { id: docId, kind: "sfx", sfxId: sfxId, name: item.label, url: r2Url, mime: f.type || "audio/mpeg", updatedAt: Date.now(), createdAt: Date.now() };
          var _usedCloudSaveSfx = (typeof window.cloudSaveDoc === "function");
          var persistP = _usedCloudSaveSfx
            ? window.cloudSaveDoc("studio_music", docId, sfxRec)
            : ((typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined")
                ? db.collection(ROOT_COL).doc("studio_music").collection("items").doc(docId).set(sfxRec, { merge: true }).then(function() { return true; })
                : Promise.resolve(false));
          persistP.then(function(savedOk) {
            // [v282 ZERO-REBUILD EDGE UPSERT]: cloudSaveDoc already upserts KV in-place; only upsert directly if fallback db.set ran (NEVER blank-purge /catalog/extra!)
            if (!_usedCloudSaveSfx && savedOk !== false && typeof window.kcPurgeEdgeCatalog === "function") {
              window.kcPurgeEdgeCatalog("studio_music", "", sfxRec);
            }
            renderSwarSabhaDrawer(true);
            ssToast(savedOk !== false
              ? "✅ असली क्लिप स्थायी क्लाउड में सहेजी गई — अपडेट व सभी फ़ोनों पर सदा उपलब्ध रहेगी ✓"
              : "✅ क्लिप क्लाउड URL में सहेजी गई (सभी के लिए स्थायी सिंक हेतु एडमिन लॉगिन रखें)");
          }).catch(function() {
            renderSwarSabhaDrawer(true);
            ssToast("✅ क्लिप क्लाउड URL में जुड़ गई ✓");
          });
        } else {
          ssToast("⚠️ क्लाउड अपलोड हेतु लॉगिन आवश्यक है — अभी यह क्लिप केवल इस सत्र में चलेगी");
        }
      }).catch(function() { ssToast("⚠️ क्लाउड अपलोड विफल — अभी यह क्लिप केवल इस सत्र में चलेगी"); });
    } else {
      ssToast("✓ असली साउंड क्लिप इस सत्र के लिए लोड हो गई");
    }
  };

  function ssPlayRealSfxFile(sfxId, isLocalTrigger, remoteSfxUrl) {
    try {
      if (!ssState.sfxEnabled || ssState.speakerAudioMuted || ssState.onPhoneCall) return;
      var nowMs = Date.now();
      if (!isLocalTrigger && (nowMs - (ssState.lastSfxAt || 0) < 1200)) return;
      ssState.lastSfxAt = nowMs;
      var item = SS_REAL_SFX_LIST.find(function(x) { return x.id === sfxId; });
      if (!item) return;
      if (!_ssSfxAudioEl) {
        _ssSfxAudioEl = new Audio();
        _ssSfxAudioEl.preload = "auto";
      }
      // [v277 RAPID-TAP RACE & ABORTERROR GUARD]: Sequence token ensures a cancelled prior tap NEVER triggers stale onerror over the new tap!
      var mySeq = ++_ssSfxPlaySeq;
      var isStaleSfx = function(err) { return mySeq !== _ssSfxPlaySeq || !!(err && err.name === "AbortError"); };
      _ssSfxAudioEl.onerror = null;
      try { _ssSfxAudioEl.pause(); _ssSfxAudioEl.currentTime = 0; } catch (e) {}
      ssState._liveMusicVoiceHoldUntil = Math.max(ssState._liveMusicVoiceHoldUntil || 0, nowMs + 2600);
      ssApplyDynamicRoomMusicVolume();
      var onPlayOk = function() {
        if (mySeq !== _ssSfxPlaySeq) return;
        if (ssState.isRecording && typeof window.kcTapSfxIntoSwarSabhaRec === "function") window.kcTapSfxIntoSwarSabhaRec(_ssSfxAudioEl);
      };
      var onPlayBlocked = function() {
        if (mySeq !== _ssSfxPlaySeq) return;
        if (!isLocalTrigger) {
          ssState.audioUnlockNeeded = true;
          var barS = document.getElementById("ss24-autoplay-bar");
          if (barS) barS.classList.add("show");
        }
      };
      var notifyMissingRealClip = function() {
        if (mySeq !== _ssSfxPlaySeq) return;
        if (isLocalTrigger) {
          ssToast("ℹ️ ‘" + item.label + "’ के लिए 📁 बटन से अपनी असली क्लिप चुनें — वह क्लाउड में स्थायी सेव हो जाएगी ✓");
        }
      };
      // [v276 CORS-SAFE RECORDING CAPTURE & SEQUENTIAL REAL-AUDIO CHAIN]: Keep crossOrigin="anonymous" on HTTPS Worker/R2 URLs so captureStream() records real audio (ZERO artificial synth!)
      var cleanRemoteUrl = (typeof remoteSfxUrl === "string" && /^https:\/\//i.test(remoteSfxUrl.trim())) ? remoteSfxUrl.trim() : "";
      var localData = _ssLocalSfxUrls[sfxId] || "";
      var ownCloudUrl = _ssRemoteSfxUrls[sfxId] || "";
      var playHttpsWithCorsFallback = function(urlToPlay, onExhausted) {
        var retriedNoCors = false;
        _ssSfxAudioEl.crossOrigin = "anonymous";
        _ssSfxAudioEl.volume = 0.92;
        var handleFail = function(err) {
          if (isStaleSfx(err)) return;
          if (err && err.name === "NotAllowedError") { onPlayBlocked(); return; }
          if (!retriedNoCors) {
            retriedNoCors = true;
            _ssSfxAudioEl.removeAttribute("crossorigin");
            _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; if (!isStaleSfx(null)) onExhausted(); };
            _ssSfxAudioEl.src = urlToPlay;
            _ssSfxAudioEl.play().then(onPlayOk).catch(function(e2) { if (isStaleSfx(e2)) return; if (e2 && e2.name === "NotAllowedError") onPlayBlocked(); else onExhausted(); });
            return;
          }
          onExhausted();
        };
        _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; handleFail(null); };
        _ssSfxAudioEl.src = urlToPlay;
        _ssSfxAudioEl.play().then(onPlayOk).catch(handleFail);
      };
      if (isLocalTrigger && localData) {
        _ssSfxAudioEl.removeAttribute("crossorigin");
        _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; if (ownCloudUrl) playHttpsWithCorsFallback(ownCloudUrl, notifyMissingRealClip); else notifyMissingRealClip(); };
        _ssSfxAudioEl.volume = 0.92;
        _ssSfxAudioEl.src = localData;
        _ssSfxAudioEl.play().then(onPlayOk).catch(function(e) { if (isStaleSfx(e)) return; if (e && e.name === "NotAllowedError") onPlayBlocked(); else if (ownCloudUrl) playHttpsWithCorsFallback(ownCloudUrl, notifyMissingRealClip); else notifyMissingRealClip(); });
        return;
      }
      if (cleanRemoteUrl) {
        playHttpsWithCorsFallback(cleanRemoteUrl, function() {
          if (isStaleSfx(null)) return;
          if (localData) {
            _ssSfxAudioEl.removeAttribute("crossorigin");
            _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; notifyMissingRealClip(); };
            _ssSfxAudioEl.src = localData;
            _ssSfxAudioEl.play().then(onPlayOk).catch(function(eL) { if (isStaleSfx(eL)) return; if (eL && eL.name === "NotAllowedError") onPlayBlocked(); else notifyMissingRealClip(); });
          } else if (ownCloudUrl && ownCloudUrl !== cleanRemoteUrl) {
            playHttpsWithCorsFallback(ownCloudUrl, notifyMissingRealClip);
          } else {
            notifyMissingRealClip();
          }
        });
        return;
      }
      if (ownCloudUrl) {
        playHttpsWithCorsFallback(ownCloudUrl, function() {
          if (isStaleSfx(null)) return;
          if (localData) {
            _ssSfxAudioEl.removeAttribute("crossorigin");
            _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; notifyMissingRealClip(); };
            _ssSfxAudioEl.src = localData;
            _ssSfxAudioEl.play().then(onPlayOk).catch(function(eL2) { if (isStaleSfx(eL2)) return; if (eL2 && eL2.name === "NotAllowedError") onPlayBlocked(); else notifyMissingRealClip(); });
          } else {
            notifyMissingRealClip();
          }
        });
        return;
      }
      if (localData) {
        _ssSfxAudioEl.removeAttribute("crossorigin");
        _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; notifyMissingRealClip(); };
        _ssSfxAudioEl.volume = 0.92;
        _ssSfxAudioEl.src = localData;
        _ssSfxAudioEl.play().then(onPlayOk).catch(function(e) { if (isStaleSfx(e)) return; if (e && e.name === "NotAllowedError") onPlayBlocked(); else notifyMissingRealClip(); });
        return;
      }
      var m4aUrl = SS_REAL_SFX_BASE + encodeURIComponent(item.file);
      var mp3Url = item.file.endsWith(".m4a") ? (SS_REAL_SFX_BASE + encodeURIComponent(item.file.replace(/\.m4a$/, ".mp3"))) : "";
      var triedMp3 = false;
      _ssSfxAudioEl.crossOrigin = "anonymous";
      _ssSfxAudioEl.volume = 0.92;
      var tryMp3OrNotify = function(err) {
        if (isStaleSfx(err)) return;
        if (err && err.name === "NotAllowedError") { onPlayBlocked(); return; }
        if (!triedMp3 && mp3Url) {
          triedMp3 = true;
          _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; notifyMissingRealClip(); };
          _ssSfxAudioEl.src = mp3Url;
          _ssSfxAudioEl.play().then(onPlayOk).catch(function(e2) { if (isStaleSfx(e2)) return; if (e2 && e2.name === "NotAllowedError") onPlayBlocked(); else notifyMissingRealClip(); });
          return;
        }
        notifyMissingRealClip();
      };
      _ssSfxAudioEl.onerror = function() { _ssSfxAudioEl.onerror = null; tryMp3OrNotify(null); };
      _ssSfxAudioEl.src = m4aUrl;
      _ssSfxAudioEl.play().then(onPlayOk).catch(tryMp3OrNotify);
    } catch (e) {}
  }

  window.ssSendRealSfx = function(sfxId) {
    var item = SS_REAL_SFX_LIST.find(function(x) { return x.id === sfxId; });
    if (!item) return;
    var me = ssGetMyIdentity();
    var sharedSfxUrl = _ssRemoteSfxUrls[item.id] || "";
    ssPlayRealSfxFile(item.id, true, sharedSfxUrl);
    spawnSwarSabhaDaad(item.emoji, item.label, me.name);
    if (!ssState.activeRoomId) return;
    var docId = "sfx_" + Date.now() + "_" + Math.floor(Math.random() * 9999);
    ssState.seenReactIds[docId] = true;
    try {
      fetch(ssGetWorkerBaseUrl() + "/sfu/room/daad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: ssState.activeRoomId, id: docId, kind: "sfx", sfxId: item.id, emoji: item.emoji, label: item.label, from: me.name, sfxUrl: sharedSfxUrl })
      }).catch(function() {});
    } catch (eSfxE) {}
    if (db) {
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("reactions").doc(docId)
        .set({ kind: "sfx", sfxId: item.id, emoji: item.emoji, label: item.label, from: me.name, peerId: me.peerId, sfxUrl: sharedSfxUrl, createdAt: ssServerNow() })
        .catch(function() {});
    }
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
      var _micEpoch = ssState.joinEpoch;
      var _micRoom = ssState.activeRoomId;
      ssState.acquiringMic = true;
      ssPrepareAndroidAudioForSpeaker().then(function() { return acquireRawMicStream(); }).then(function() {
        ssState.acquiringMic = false;
        if (_micEpoch !== ssState.joinEpoch || ssState.activeRoomId !== _micRoom || ssState.myRole === "listener") {
          releaseMicStream();
          return;
        }
        // [v183 HYBRID-STATE RECOVERY]: Complete full Speaker Engine escalation if mic permission was previously denied on promotion!
        var neededEsc = (ssState.engineMode !== "speaker" || !!ssState._needsSpeakerEscalation);
        ssState.engineMode = "speaker";
        ssState._needsSpeakerEscalation = false;
        ssState._lastLocalUnmuteAt = ssServerNow();
        if (neededEsc) {
          ssState._stagePromotedAtMs = Date.now();
          ssState.myMediaSessionId = "ms_" + Date.now();
          ssSyncNativeSessionMeta();
          if (typeof ssState._escalateToSpeakerListeners === "function") {
            ssState._escalateToSpeakerListeners(ssState.myRole === "cohost" || ssState.myRole === "host");
          }
          if (db && ssState.activeRoomId && ssState.myPeerId) {
            db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
              .collection("participants").doc(ssState.myPeerId)
              .set({ mediaSessionId: ssState.myMediaSessionId, muted: false, forceMuted: false, present: true, leftAt: 0, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
          }
          Object.keys(ssState.peers).forEach(closePeerConnection);
        }
        setLocalMicMute(false);
        ssPublishSelfToStageSpeakersMap(false);
        syncWebRTCPeers();
        if (ssState.sfuActive) ssSyncSfuTracks();
        renderSwarSabhaRoom();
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
    var _meRh = ssGetMyIdentity();
    var _safeRhPhoto = (_meRh && _meRh.photo && _meRh.photo.length < 35000) ? _meRh.photo : "";
    ssState._wroteParticipantDoc = true;
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("participants").doc(ssState.myPeerId)
      .set({
        peerId: ssState.myPeerId,
        name: (_meRh && _meRh.name) || "श्रोता",
        email: (_meRh && _meRh.email) || "",
        photo: _safeRhPhoto,
        role: ssState.myRole || "listener",
        muted: !!ssState.muted,
        handRaised: ssState.handRaised,
        handRaisedAt: ssState.handRaised ? nowH : 0,
        present: true,
        leftAt: 0,
        lastSeen: nowH
      }, { merge: true }).catch(function() {});
    try { var _mHr = ssGetMyIdentity(); fetch(ssGetWorkerBaseUrl() + "/sfu/room/listener", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roomId: ssState.activeRoomId, peerId: ssState.myPeerId, name: (_mHr && _mHr.name) || "श्रोता", handRaised: !!ssState.handRaised }) }).catch(function() {}); } catch (eHrE) {}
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
    var _accEpoch = ssState.joinEpoch;
    var _accRoom = ssState.activeRoomId;
    ssState.engineMode = "speaker";
    ssState.acquiringMic = true;
    ssState.muted = true; // ALWAYS start mic OFF when joining stage!
    ssPrepareAndroidAudioForSpeaker().then(function() { return acquireRawMicStream(); }).then(function() {
      ssState.acquiringMic = false;
      if (_accEpoch !== ssState.joinEpoch || ssState.activeRoomId !== _accRoom || ssState.engineMode !== "speaker") {
        releaseMicStream();
        return "__STAGE_ABORTED__";
      }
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
      ssState._wroteParticipantDoc = true;
      ssSyncNativeSessionMeta();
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
    }).then(function(stepRes) {
      if (stepRes === "__STAGE_ABORTED__" || _accEpoch !== ssState.joinEpoch || ssState.activeRoomId !== _accRoom || ssState.engineMode !== "speaker") return;
      if (typeof ssState._escalateToSpeakerListeners === "function") ssState._escalateToSpeakerListeners(targetRole === "cohost");
      setLocalMicMute(true);
      ssPublishSelfToStageSpeakersMap(false);
      Object.keys(ssState.peers).forEach(closePeerConnection);
      syncWebRTCPeers();
      if (ssState.sfuActive) ssSyncSfuTracks();
      renderSwarSabhaRoom();
      ssToast("🎙️ आप मंच पर जुड़ गए हैं — माइक अभी बंद है, बोलने के लिए खोलें ✓");
    }).catch(function() {
      if (_accEpoch !== ssState.joinEpoch || ssState.activeRoomId !== _accRoom) { ssState.acquiringMic = false; return; }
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
    ssSyncNativeSessionMeta();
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
      if (ssState._explicitLeftIds) delete ssState._explicitLeftIds[targetPeerId];
      if (ssState.participants && ssState.participants[targetPeerId]) {
        var _oldR0 = ssState.participants[targetPeerId].role;
        ssState.participants[targetPeerId]._prevRoleWasStage = (_oldR0 === "speaker" || _oldR0 === "cohost");
        ssState.participants[targetPeerId].role = newRole;
        ssState.participants[targetPeerId].stageInviteRole = "";
        ssState.participants[targetPeerId].stageInviteAt = 0;
      }
      // [v118 INSTANT STAGE SYNC ACROSS ALL PHONES]: Preserve live mic state on Speaker <-> Co-Host switch; always start muted from Listener!
      var curPtPr = (ssState.participants && ssState.participants[targetPeerId]) || {};
      var prevStgPr = (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[targetPeerId]) || {};
      var _wasStagePrev = (prevStgPr.role === "speaker" || prevStgPr.role === "cohost" || curPtPr._prevRoleWasStage === true);
      var _keepStageMuted = _wasStagePrev ? !!(curPtPr.muted !== undefined ? curPtPr.muted : prevStgPr.muted) : true;
      var coAppPr = (newRole === "cohost" && ssState.activeRoom && ssState.activeRoom.hostPeerId) ? ssState.activeRoom.hostPeerId : "";
      var nextStgRec = Object.assign({}, prevStgPr, {
        peerId: targetPeerId,
        name: curPtPr.name || prevStgPr.name || "वाचक",
        email: curPtPr.email || prevStgPr.email || "",
        photo: (curPtPr.photo && curPtPr.photo.length < 35000) ? curPtPr.photo : (prevStgPr.photo || ""),
        role: newRole,
        muted: _keepStageMuted,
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
        var _ridPr = ssState.activeRoomId, _hSecPr = (ssState.hostSecrets && ssState.hostSecrets[_ridPr]) || ssState.hostSecret || "";
        var _tkPrP = (typeof window.ssGetFreshIdTokenP === "function") ? window.ssGetFreshIdTokenP(false) : Promise.resolve("");
        _tkPrP.then(function(idTokPr) {
          var hdrsPr = { "Content-Type": "application/json" };
          if (idTokPr) hdrsPr["Authorization"] = "Bearer " + idTokPr;
          if (_hSecPr) hdrsPr["X-KC-Host-Secret"] = _hSecPr;
          fetch(ssGetWorkerBaseUrl() + "/sfu/room/speaker", {
            method: "POST",
            headers: hdrsPr,
            body: JSON.stringify({ roomId: _ridPr, peerId: targetPeerId, remove: false, speaker: nextStgRec, hostSecret: _hSecPr })
          }).catch(function() {});
        });
      } catch (ePrE) {}
    }
    renderSwarSabhaRoom();
    var _prevPtR = (ssState.participants && ssState.participants[targetPeerId]) || {};
    var _keepPayMuted = (newRole === "listener") ? true : (typeof _keepStageMuted === "boolean" ? _keepStageMuted : (_prevPtR.muted !== undefined ? !!_prevPtR.muted : true));
    var rolePayload = {
      role: newRole, roleChangedAt: ssServerNow(), handRaised: false, stageInviteRole: "", stageInviteAt: 0, present: true, leftAt: 0,
      forceMuted: (newRole === "listener"), muted: _keepPayMuted,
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
        try { fetch(ssGetWorkerBaseUrl() + "/sfu/room/listener", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roomId: ssState.activeRoomId, peerId: targetPeerId, handRaised: false }) }).catch(function() {}); } catch (eDnE) {}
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
            '<div style="font-size:11.5px; color:rgba(255,249,236,0.75);">वर्तमान भूमिका: ' + (isTargetHost ? "सूत्रधार" : (isTargetCo ? "सह-सूत्रधार" : (isTargetSpeaker ? "काव्य-वाचक" : "श्रोता"))) + (isTargetListener ? ' • <span style="color:#86EFAC;">🎧 श्रोता-कक्ष</span>' : (p.sfuActive ? ' • <span style="color:#86EFAC;">SFU सजीव ✓</span>' : ' • <span style="color:#FDE047;">बैकअप ऑडियो</span>')) + '</div>' +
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
            mime: rec.mime || (rec.blob && rec.blob.type) || "audio/webm",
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
      audioMime: (clip && clip.mime) || (/\.mp3(?:$|\?)/i.test((clip && clip.audioUrl) || "") ? "audio/mpeg" : (/\.m4a(?:$|\?)/i.test((clip && clip.audioUrl) || "") ? "audio/mp4" : "audio/webm"))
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
      audioMime: (clip && clip.mime) || (/\.mp3(?:$|\?)/i.test((clip && clip.audioUrl) || "") ? "audio/mpeg" : (/\.m4a(?:$|\?)/i.test((clip && clip.audioUrl) || "") ? "audio/mp4" : "audio/webm"))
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

  window.ssConfirmEndSabhaDialog = function(lobbyRoomId) {
    var me = ssGetMyIdentity();
    var targetRoomId = lobbyRoomId || ssState.activeRoomId;
    var targetRoom = lobbyRoomId
      ? ((ssState.rooms || []).find(function(x) { return x && x.id === lobbyRoomId; }) || (ssState.activeRoom && ssState.activeRoom.id === lobbyRoomId ? ssState.activeRoom : null))
      : ssState.activeRoom;
    if (!targetRoomId || !targetRoom || !ssCanEndRoom(targetRoom, me)) {
      ssToast("केवल इस सभा के सूत्रधार या सत्यापित एडमिन ही सभा समाप्त कर सकते हैं");
      return;
    }
    var isCreatorNow = ssIsExactRoomCreator(targetRoom, me);
    var endActionCall = (lobbyRoomId && lobbyRoomId !== ssState.activeRoomId)
      ? ("ssForceEndRoomFromLobby(kcSafeDec('" + kcSafeArg(targetRoomId) + "'), true)")
      : "ssEndSabhaForAll()";
    ssCloseActionSheet();
    var ov = document.createElement("div");
    ov.id = "ss-action-sheet-ov";
    ov.onclick = function(ev) { if (ev.target === ov) ssCloseActionSheet(); };
    ov.innerHTML =
      '<div class="ss-action-sheet-card">' +
        '<div class="font-royal" style="font-size:20px; color:#FEF08A; margin-bottom:6px;">' + (isCreatorNow ? '🪔 स्वर-सभा समाप्त करें?' : '👑 आपातकालीन एडमिन समाप्ति?') + '</div>' +
        '<div style="font-size:12.5px; color:rgba(255,249,236,0.85); margin-bottom:13px;">' +
          (isCreatorNow
            ? ('यह सभा सभी प्रतिभागियों के लिए समाप्त हो जाएगी' + (ssState.isRecording && !lobbyRoomId ? ' और आपकी पूरी ऑडियो रिकॉर्डिंग रिप्ले व डाउनलोड के लिए सहेजी जाएगी।' : '।'))
            : ('आप एडमिन अधिकार से <strong>' + ssEsc(targetRoom.hostName || 'सूत्रधार') + '</strong> की सभा “' + ssEsc(targetRoom.title || 'स्वर-सभा') + '” को सभी प्रतिभागियों के लिए बंद करने जा रहे हैं। क्या आप सुनिश्चित हैं?')) +
        '</div>' +
        '<button type="button" class="ss-sheet-btn danger" style="justify-content:center;" onclick="' + endActionCall + '">' + (isCreatorNow ? '⏹️ हाँ, सभा समाप्त करें व सहेजें' : '⏹️ हाँ, सभा समाप्त करें (एडमिन)') + '</button>' +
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
    if (!ssCanEndRoom(roomObj, me)) return;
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
        patch.audioMime = recRes.mime || (recRes.blob && recRes.blob.type) || "audio/webm";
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
    }).finally(function() {
      if (ssState._endingRoomId === roomId) ssState._endingRoomId = "";
    });
  };

  window.ssForceEndRoomFromLobby = function(roomId, confirmedByAdmin) {
    ssCloseActionSheet();
    if (!db || !roomId) return;
    var r = ssState.rooms.find(function(x) { return x && x.id === roomId; });
    if (!r) return;
    var meLb = ssGetMyIdentity();
    if (!ssCanEndRoom(r, meLb)) { ssToast("केवल सभा के सूत्रधार या सत्यापित एडमिन ही इसे समाप्त कर सकते हैं"); return; }
    if (!ssIsExactRoomCreator(r, meLb) && !confirmedByAdmin) { window.ssConfirmEndSabhaDialog(roomId); return; }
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
      var _arMime = ar.audioMime || (/\.mp3(?:$|\?)/i.test(ar.audioUrl || "") ? "audio/mpeg" : (/\.m4a(?:$|\?)/i.test(ar.audioUrl || "") ? "audio/mp4" : blob.type));
      downloadSsAudioBlob(blob, ar.title || "swarsabha", _arMime);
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
    ssState._localNetModeOverride = true;
    // [v183 SFU BITRATE + ROOM SYNC]: Apply immediately to BOTH active SFU publisher & P2P peers!
    if (ssState.sfuActive && ssState.sfuPc) applySenderBitrate(ssState.sfuPc);
    Object.keys(ssState.peers || {}).forEach(function(pid) {
      if (ssState.peers[pid] && ssState.peers[pid].pc) applySenderBitrate(ssState.peers[pid].pc);
    });
    if (ssState.activeRoomId && ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) {
      if (ssState.activeRoom) ssState.activeRoom.netMode = modeKey;
      ssSyncRoomMetaToEdge({ netMode: modeKey });
      if (db) {
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
          .set({ netMode: modeKey, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
      }
    }
    ssToast("📶 ध्वनि गुणवत्ता: " + SS_NET_PROFILES[modeKey].label);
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
    ssState._edgeChatCount = Math.max(Number(ssState._edgeChatCount || 0) + 1, ssState.chatMsgs.length);
    ssState._edgeLastReadChatCount = ssState._edgeChatCount;
    ssSyncRoomMetaToEdge({ incChat: true, lastChatAt: msgObj.createdAt });
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
      .collection("chat").doc(msgId)
      .set({ from: me.name, peerId: me.peerId, text: txt, createdAt: msgObj.createdAt }).catch(function() {});
  };

  var SS_READ_SPEEDS = [0.3, 0.5, 0.7, 0.9, 1.2, 1.6];
  var _ssReadRunning = false;
  var _ssReadLastSpeed = 0.5;

  function ssStopReadAutoScroll() {
    _ssReadRunning = false;
    ssState._readScrollHoldPaused = false;
    ssState.myReadScrollSpeed = 0;
    if (ssState.myReadScrollRaf) { try { cancelAnimationFrame(ssState.myReadScrollRaf); } catch (e) {} ssState.myReadScrollRaf = null; }
    ssState.myReadScrollLastTs = 0;
    var sb = document.getElementById("ss-read-scroll-btn");
    if (sb) { sb.classList.remove("muted"); sb.classList.add("active-gold"); sb.textContent = "▶️ चलाएँ"; }
  }
  window.ssStopReadAutoScroll = ssStopReadAutoScroll;

  // [v183 HOLD-TO-PAUSE + EXPANDABLE READ PAD]: Brief touch pauses scroll only while finger is down (never breaks recitation!)
  window.ssPauseReadScrollHold = function(holding) {
    ssState._readScrollHoldPaused = !!holding;
    if (!holding) {
      var elH = document.getElementById("ss-read-view-box");
      if (elH) ssState.myReadScrollY = elH.scrollTop;
      ssState.myReadScrollLastTs = 0;
    }
  };
  window.ssToggleReadExpand = function() {
    ssState.readPadExpanded = !ssState.readPadExpanded;
    renderSwarSabhaDrawer(true);
  };
  window.ssDownloadRecordingCheckpoint = function() {
    var ck = ssState.recRecoveryCkpt;
    if (!ck || !ck.blob) { ssToast("कोई रिकवरी रिकॉर्डिंग उपलब्ध नहीं है"); return; }
    ssToast("🔄 अधूरी रिकॉर्डिंग MP3 में तैयार की जा रही है…");
    ssMergeAudioBlobsToMp3([ck.blob], Number(ck.durSec || 10)).then(function(res) {
      var bOut = (res && res.blob) || ck.blob;
      var ext = (res && res.mime === "audio/mpeg") ? ".mp3" : ".webm";
      var fn = "kavya-chaupal-recovered-" + Date.now() + ext;
      var url = URL.createObjectURL(bOut);
      var a = document.createElement("a");
      a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function() { try { URL.revokeObjectURL(url); } catch (eRv) {} }, 60000);
      ssToast("✅ रिकवर रिकॉर्डिंग डाउनलोड शुरू ✓");
    }).catch(function() { ssToast("⚠️ डाउनलोड में त्रुटि"); });
  };
  window.ssClearRecordingCheckpointUI = function() {
    ssClearRecordingCheckpointIdb().then(function() {
      ssState._forceLobbyRerender = true;
      renderSwarSabhaLobby();
      ssToast("अधूरी रिकॉर्डिंग हटाई गई");
    });
  };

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
        if (ssState._readScrollHoldPaused) {
          ssState.myReadScrollLastTs = ts;
          ssState.myReadScrollY = el.scrollTop;
        } else if (!ssState.myReadScrollLastTs) {
          ssState.myReadScrollLastTs = ts;
          ssState.myReadScrollY = el.scrollTop;
        } else {
          var dt = Math.min(50, Math.max(0, ts - ssState.myReadScrollLastTs));
          ssState.myReadScrollLastTs = ts;
          // [v273 LINE-HEIGHT-NORMALIZED SWAR-SABHA READ PAD]: Identical 0.55 lines/sec standard across all font sizes!
          var lhSs = (Number(ssState.myReadFontSize || 16) * 1.85);
          ssState.myReadScrollY += (dt / 1000) * lhSs * 0.55 * ssState.myReadScrollSpeed;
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
    if (ssState.onPhoneCall || ssState.localMusicMuted || ssState.speakerAudioMuted) {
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
    // [v136 VELVET LIVE MUSIC-POETRY COORDINATION]: 750ms voice-hold + smooth glide ramp (fast dip / gentle swell)
    // eliminates abrupt 220ms volume pumping between poetry lines even when recording is OFF!
    var _nowDynV = Date.now();
    var _rawVoiceNow = !!(ssState.anySpeakingNow || (ssState._localSpeakingUntilMs && _nowDynV < ssState._localSpeakingUntilMs));
    if (_rawVoiceNow) ssState._liveMusicVoiceHoldUntil = _nowDynV + 750;
    var _speakingVoiceNow = _rawVoiceNow || (_nowDynV < (ssState._liveMusicVoiceHoldUntil || 0));
    var _amSpkD = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var _bareUnmutedD = !!(_amSpkD && !ssState.muted && !ssIsHeadsetActiveNow() && !ssState.useEarpiece);
    var playVol = _bareUnmutedD
      ? (_speakingVoiceNow ? 0.012 : Math.min(0.040, baseVol * 0.22))
      : (_speakingVoiceNow ? (baseVol * 0.28) : baseVol);
    var targetVol = Math.max(0.012, Math.min(0.60, playVol));
    var curElVol = (typeof el.volume === "number" && isFinite(el.volume)) ? el.volume : targetVol;
    var glideAlpha = (targetVol < curElVol) ? 0.48 : 0.14;
    var smoothVol = curElVol + (targetVol - curElVol) * glideAlpha;
    if (Math.abs(smoothVol - targetVol) < 0.008) smoothVol = targetVol;
    el.volume = Math.max(0.012, Math.min(0.60, smoothVol));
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
    if (ssState.onPhoneCall || ssState.localMusicMuted || ssState.speakerAudioMuted) {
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
      ssState._musVolSyncTmr = setTimeout(function() { ssBroadcastRoomMusic(updRm); }, 1200);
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
    var pickedP = (ssState.myReadPoemId && window.state && Array.isArray(state.poems))
      ? state.poems.find(function(x) { return x && x.id === ssState.myReadPoemId; })
      : null;
    var pinT = (pickedP && pickedP.title) ? pickedP.title : "काव्य-पट्ट (मंच प्रस्तुति)";
    var pinPt = (pickedP && pickedP.poet) ? pickedP.poet : (me.name || "");
    var pinBody = txt.slice(0, 2400);
    // [v183 EDGE-SYNCED READ-PAD PIN]: Mirror ssSavePinnedPoem so ALL Listeners receive it immediately via Edge!
    if (ssState.activeRoom) {
      ssState.activeRoom.pinnedTitle = pinT;
      ssState.activeRoom.pinnedPoet = pinPt;
      ssState.activeRoom.pinnedText = pinBody;
    }
    ssSyncRoomMetaToEdge({ pinnedTitle: pinT, pinnedPoet: pinPt, pinnedText: pinBody });
    renderSwarSabhaRoom();
    db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId).set({
      pinnedTitle: pinT,
      pinnedPoet: pinPt,
      pinnedText: pinBody,
      updatedAt: ssServerNow()
    }, { merge: true }).then(function() {
      ssToast("📜 कविता पूरे मंच व सभी श्रोताओं पर प्रदर्शित हो गई ✓");
      renderSwarSabhaRoom();
    }).catch(function() { ssToast("काव्य-पट्ट सेव करने में त्रुटि"); });
  };

  window.ssToggleDrawer = function(which) {
    var next = (ssState.openDrawer === which) ? "" : (which || "");
    ssState.openDrawer = next;
    if (next === "chat") {
      if (typeof ssState._attachChatListenerNow === "function") ssState._attachChatListenerNow();
      ssState.lastReadChatCount = ssState.chatMsgs.length;
      ssState._edgeLastReadChatCount = Math.max(Number(ssState._edgeLastReadChatCount || 0), Number(ssState._edgeChatCount || 0));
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
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.clearSwarSabhaSession === "function") window.KCAndroidAudio.clearSwarSabhaSession(); } catch (e) {}
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.stopOngoingCall === "function") window.KCAndroidAudio.stopOngoingCall(); } catch (e) {}
    try { if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") window.KCAndroidAudio.exitCallAudioMode(); } catch (e) {}
    if (typeof window.ssStopActiveSfxNow === "function") window.ssStopActiveSfxNow();
    if (typeof window.ssStopBuiltinTanpura === "function") window.ssStopBuiltinTanpura(true);
    if (typeof window.kcStopRealMusicNow === "function") { try { window.kcStopRealMusicNow(); } catch (eMsStop) {} }
    Object.keys(ssState.recSources || {}).forEach(removeClonedTrackFromRecBus);
    if (ssState.recAnchorOsc) { try { ssState.recAnchorOsc.stop(); ssState.recAnchorOsc.disconnect(); } catch (eOsc) {} ssState.recAnchorOsc = null; }
    if (ssState.recAnchorGain) { try { ssState.recAnchorGain.disconnect(); } catch (eAg) {} ssState.recAnchorGain = null; }
    if (ssState.recAudioCtx) { try { ssState.recAudioCtx.close(); } catch (eRc) {} ssState.recAudioCtx = null; ssState.recMixDest = null; ssState.recAnalyser = null; }
    ssCloseActionSheet();

    var _wasStageLeaving = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var _wasCohostLeaving = (ssState.myRole === "cohost");
    if (_wasStageLeaving && ssState.myRole !== "host" && roomId) {
      try { localStorage.setItem("kc_ss_last_stage_room", roomId); } catch (eLsLv) {}
    }
    var _lsCntLeaving = Number((roomMeta && roomMeta.listenerCount) || 0);
    var _isPureEdgeListener = (!_wasStageLeaving && _lsCntLeaving >= 100 && !ssState.handRaised && !ssState._wroteParticipantDoc);
    if (db && roomId && myPid && !_isPureEdgeListener) {
      // Single atomic KV cleanup happens in POST /sfu/room/leave below (avoids 2ms double-write race on Cloudflare KV!).
      if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[myPid]) {
        delete ssState.activeRoom.stageSpeakers[myPid];
      }
      // [v134 CLEAN COHOST EXIT]: If a Co-Host leaves, also remove them from cohostPeerIds so rejoining returns as Listener!
      if (_wasCohostLeaving && roomMeta && Array.isArray(roomMeta.cohostPeerIds) && roomMeta.cohostPeerIds.indexOf(myPid) !== -1) {
        var nextCoLv = roomMeta.cohostPeerIds.filter(function(x) { return x !== myPid; });
        roomMeta.cohostPeerIds = nextCoLv;
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).set({ cohostPeerIds: nextCoLv, updatedAt: ssServerNow() }, { merge: true }).catch(function() {});
      }
      if (_wasStageLeaving && window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.delete) {
        var delSelfSp = {}; delSelfSp["stageSpeakers." + myPid] = firebase.firestore.FieldValue.delete();
        db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId).update(delSelfSp).catch(function() {});
      }
      // Mark present:false & leftAt cleanly so EVERY phone hides left user immediately!
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(roomId)
        .collection("participants").doc(myPid).set({
          present: false,
          leftAt: ssServerNow(),
          role: "listener",
          cohostApprovedByHostPeerId: "",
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
        var _hSecEx = (ssState.hostSecrets && ssState.hostSecrets[roomId]) || ssState.hostSecret || "";
        var _pTokEx = (ssState.peerLeaveTokens && ssState.peerLeaveTokens[roomId]) || ssState.peerLeaveToken || "";
        fetch(ssGetWorkerBaseUrl() + "/sfu/room/leave", {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify({ roomId: roomId, peerId: myPid, listenerOnly: !_wasStageLeaving, idToken: ssState._cachedIdToken || "", hostSecret: _hSecEx, peerLeaveToken: _pTokEx })
        }).catch(function() {});
      } catch (eLvW) {}
    }

    ssState.activeRoomId = "";
    window.__KC_SS_ACTIVE_ROOM_ID__ = "";
    ssState.activeRoom = null;
    ssState.myRole = "listener";
    ssState.engineMode = "listener";
    ssState.onPhoneCall = false;
    ssState._pausedForInAppCall = false;
    ssState._autoMinimizedForCall = false;
    ssState._wasUnmutedBeforePhoneCall = false;
    ssState._noCallHealStrikes = 0;
    window._kcStudioPausedSwarSabha = false;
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
    ssState._edgeChatCount = 0;
    ssState._edgeLastReadChatCount = -1;
    ssState._needsSpeakerEscalation = false;
    ssState._localNetModeOverride = false;
    ssState.readPadExpanded = false;
    ssState.mySelfDoc = null;
    ssState.raisedHandsMap = {};
    ssState._attachChatListenerNow = null;
    ssState._escalateToSpeakerListeners = null;
    ssState.muted = true;
    ssState.handRaised = false;
    ssState._wroteParticipantDoc = false;
    ssState.stageInvite = null;
    ssState.participants = {};
    ssState.openDrawer = "";

    var ov = document.getElementById("kc-ss24-overlay");
    if (ov) {
      ov.classList.remove("minimized");
      if (!keepOverlayOpen) ov.classList.remove("open");
    }
  }

