/* KAVYA CHAUPAL v2.0.0 — MODULE JS 01C: KC-RTC CALLING, CONFERENCE SIGNALING & CHAUPAL SOCIAL */
var MY_CALL_SESSION_ID = "v153_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);

var chaupalSocialState = {
  subTab: "call",
  selectedPeerEmail: "",
  selectedConfEmails: [],
  selectedConfInit: false,
  selectedGroupId: "",
  callMode: "video",
  callType: "video",
  networkMode: "auto", // auto | uhd | low_data | audio_only
  layoutMode: "grid",  // grid | speaker
  conferenceMode: true,
  livePlatform: "YouTube Live",
  liveStreamKey: "",
  isLiveActive: false,
  activeCallSession: null,
  ongoingConferenceDoc: null,
  incomingCallDoc: null,
  isCallFullscreen: true,
  isCallMinimized: false,
  isInviteDrawerOpen: false,
  isChatDrawerOpen: false,
  isStageDrawerOpen: false,
  spotlightPeerKey: "",
  activeSpeakerTileKey: "",
  cameraFacingMode: "user",
  isScreenSharing: false,
  isHandRaised: false,
  sharedPoemData: null,
  sharedPoemFontSize: 16,
  unreadCallChat: 0,
  callChatMsgs: [],
  peerConnections: {},
  peerMeta: {},
  pairUnsubs: {},
  remoteStreams: {},
  peerStatuses: {},
  peerNetStats: {},
  peerSpeaking: {},
  processedReactions: {},
  callJoinedAt: 0,
  lastMuteAllAt: 0,
  autoplayBlocked: false
};

var rtcPeerConn = null;
var localMediaStream = null;
var localScreenStream = null;
var remoteMediaStream = null;
var callSignalingUnsub = null;
var calleeCandidatesUnsub = null;
var callerCandidatesUnsub = null;
var callChatUnsub = null;
var callReactUnsub = null;
var incomingCallsUnsub = null;
var ringToneTimer = null;
var ringBackTimer = null;
var _ringToneAudioCtx = null;
var _ringBackAudioCtx = null;
var isAudioMuted = false;
var isVideoMuted = false;
var _callTimerInterval = null;
var _callHealthWatchdogId = null;
var _callHeartbeatTimer = null;
var _callVadTimer = null;
var _callAudioCtx = null;
var _callLocalVad = null;
var _callWakeLock = null;
var _ringTimeoutId = null;

function normConfEmail(em) {
  return String(em || "").toLowerCase().trim();
}

function safeConfPeerKey(em) {
  return normConfEmail(em).replace(/[^a-zA-Z0-9]/g, "_");
}

function getConfRoomRef(roomId) {
  if (!db || !roomId) return null;
  return db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId);
}

function getPairDocId(em1, em2) {
  var a = normConfEmail(em1);
  var b = normConfEmail(em2);
  return (a < b) ? (safeConfPeerKey(a) + "__" + safeConfPeerKey(b)) : (safeConfPeerKey(b) + "__" + safeConfPeerKey(a));
}

function getActiveCallStorageKey(myEmail) {
  return "kc_active_call_room_" + normConfEmail(myEmail || "guest");
}

function persistActiveCallRoomId(roomId, myEmail) {
  var me = normConfEmail(myEmail || ((state.currentUser && state.currentUser.email) || ""));
  if (!me) return;
  try {
    if (roomId) localStorage.setItem(getActiveCallStorageKey(me), String(roomId));
    else localStorage.removeItem(getActiveCallStorageKey(me));
  } catch (e) {}
}

function getPersistedActiveCallRoomId(myEmail) {
  var me = normConfEmail(myEmail || ((state.currentUser && state.currentUser.email) || ""));
  if (!me) return "";
  try { return String(localStorage.getItem(getActiveCallStorageKey(me)) || "").trim(); } catch (e) { return ""; }
}

/* ---------------- 1. KC-RTC NEXUS FAST MULTI-STUN + TURN HYBRID ICE CONFIG ---------------- */
function getRtcIceConfig() {
  var servers = [
    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] },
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
  ];
  var forceRelay = false;
  try {
    if (state && state.settings) {
      if (state.settings.customTurnUrl) {
        var turnEntry = { urls: state.settings.customTurnUrl.trim() };
        if (state.settings.customTurnUsername) turnEntry.username = state.settings.customTurnUsername.trim();
        if (state.settings.customTurnCredential) turnEntry.credential = state.settings.customTurnCredential.trim();
        servers.unshift(turnEntry);
      }
      if (state.settings.forceTurnRelay) forceRelay = true;
    }
  } catch (e) {}
  return {
    iceServers: servers,
    iceCandidatePoolSize: 4,
    bundlePolicy: "max-bundle",
    rtcpMuxPolicy: "require",
    iceTransportPolicy: forceRelay ? "relay" : "all"
  };
}

function kcOptimizeSdpForVoice(sdpStr) {
  try {
    if (!sdpStr) return sdpStr;
    var lines = String(sdpStr).split("\r\n");
    var opusPayload = "";
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^a=rtpmap:(\d+)\s+opus\/48000/i);
      if (m && m[1]) { opusPayload = m[1]; break; }
    }
    if (!opusPayload) return sdpStr;
    var netMode = chaupalSocialState.networkMode || "auto";
    var targetAudioBps = (netMode === "low_data") ? 22000 : ((netMode === "uhd") ? 48000 : 32000);
    var fmtpPrefix = "a=fmtp:" + opusPayload + " ";
    var patched = false;
    for (var j = 0; j < lines.length; j++) {
      if (lines[j].indexOf(fmtpPrefix) === 0) {
        var cur = lines[j];
        if (cur.indexOf("useinbandfec=") === -1) cur += ";useinbandfec=1";
        // [v24.20] Disabled DTX so continuous multi-party mic audio never drops on Android
        if (cur.indexOf("maxaveragebitrate=") === -1) cur += ";maxaveragebitrate=" + targetAudioBps;
        lines[j] = cur;
        patched = true;
      }
    }
    if (!patched) {
      for (var k = 0; k < lines.length; k++) {
        if (lines[k] === "a=rtpmap:" + opusPayload + " opus/48000/2") {
          lines.splice(k + 1, 0, fmtpPrefix + "minptime=10;useinbandfec=1;maxaveragebitrate=" + targetAudioBps);
          break;
        }
      }
    }
    return lines.join("\r\n");
  } catch (e) {
    return sdpStr;
  }
}

/* ---------------- 2. RINGTONE, RINGBACK & CALL WAKE-LOCK ---------------- */
function startRingtoneSynth() {
  stopRingtoneSynth();
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    _ringToneAudioCtx = ctx;
    var playPulse = function() {
      if (!chaupalSocialState.incomingCallDoc) { stopRingtoneSynth(); return; }
      try {
        if (ctx.state === "suspended") ctx.resume().catch(function() {});
        var o1 = ctx.createOscillator();
        var o2 = ctx.createOscillator();
        var g = ctx.createGain();
        o1.type = "sine"; o2.type = "triangle";
        o1.frequency.setValueAtTime(587.33, ctx.currentTime);
        o2.frequency.setValueAtTime(880, ctx.currentTime);
        g.gain.setValueAtTime(0.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.65);
        o1.connect(g); o2.connect(g); g.connect(ctx.destination);
        o1.start(); o2.start();
        o1.stop(ctx.currentTime + 0.68); o2.stop(ctx.currentTime + 0.68);
        if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
      } catch (e) {}
    };
    if (ringToneTimer) clearInterval(ringToneTimer);
    playPulse();
    ringToneTimer = setInterval(playPulse, 2100);
  } catch (e) {}
}

function stopRingtoneSynth() {
  if (ringToneTimer) {
    clearInterval(ringToneTimer);
    ringToneTimer = null;
  }
  if (_ringToneAudioCtx) {
    try { _ringToneAudioCtx.close().catch(function() {}); } catch (e) {}
    _ringToneAudioCtx = null;
  }
}

function startOutgoingRingbackSynth() {
  stopOutgoingRingbackSynth();
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    _ringBackAudioCtx = ctx;
    var playTone = function() {
      var cs = chaupalSocialState.activeCallSession;
      if (!cs || cs.status === "connected") { stopOutgoingRingbackSynth(); return; }
      try {
        if (ctx.state === "suspended") ctx.resume().catch(function() {});
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        g.gain.setValueAtTime(0.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.95);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 1.0);
      } catch (e) {}
    };
    if (ringBackTimer) clearInterval(ringBackTimer);
    playTone();
    ringBackTimer = setInterval(playTone, 2800);
  } catch (e) {}
}

function stopOutgoingRingbackSynth() {
  if (ringBackTimer) {
    clearInterval(ringBackTimer);
    ringBackTimer = null;
  }
  if (_ringBackAudioCtx) {
    try { _ringBackAudioCtx.close().catch(function() {}); } catch (e) {}
    _ringBackAudioCtx = null;
  }
}

function kcRequestCallWakeLock() {
  try {
    if (navigator.wakeLock && navigator.wakeLock.request && !_callWakeLock) {
      navigator.wakeLock.request("screen").then(function(wl) {
        _callWakeLock = wl;
        wl.addEventListener("release", function() { _callWakeLock = null; });
      }).catch(function() {});
    }
  } catch (e) {}
}

function kcReleaseCallWakeLock() {
  try {
    if (_callWakeLock) { _callWakeLock.release().catch(function() {}); _callWakeLock = null; }
  } catch (e) {}
}

/* ---------------- 3. ROOM PARTICIPANTS & ATOMIC STATE ---------------- */
function kcExtractParticipantsFromRoomDoc(d) {
  if (!d) return [];
  var map = {};
  if (Array.isArray(d.participants)) {
    d.participants.forEach(function(p) {
      var em = normConfEmail(p && p.email);
      if (em) map[em] = Object.assign({}, p, { email: em });
    });
  }
  if (d.peerMap && typeof d.peerMap === "object") {
    Object.keys(d.peerMap).forEach(function(k) {
      var p = d.peerMap[k];
      var em = normConfEmail(p && p.email);
      if (!em) return;
      var prev = map[em];
      if (!prev || Number(p.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
        map[em] = Object.assign({}, prev || {}, p, { email: em });
      }
    });
  }
  return Object.keys(map).map(function(em) { return map[em]; });
}

function kcWriteAtomicPeerState(roomId, peerEmail, patchObj) {
  var roomRef = getConfRoomRef(roomId);
  var em = normConfEmail(peerEmail);
  if (!roomRef || !em) return Promise.resolve();
  var key = safeConfPeerKey(em);
  var payload = { peerMap: {} };
  payload.peerMap[key] = Object.assign({ email: em, updatedAt: Date.now() }, patchObj || {});
  return roomRef.set(payload, { merge: true }).catch(function() {});
}

function kcIsHostOrAdminForActiveCall() {
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!myEm) return false;
  if (typeof isMasterAdminEmail === "function" && isMasterAdminEmail(myEm)) return true;
  if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
  if (cs && normConfEmail(cs.callerEmail) === myEm) return true;
  return false;
}

/* ---------------- 4. REMOTE AUDIO / VIDEO PLAYBACK + SMART MULTI-PARTY SPEAKER PRIORITY ---------------- */
function kcShouldStreamRemoteVideo(peerEm) {
  // [v244 MID-CALL VIDEO/SCREEN-SHARE]: Only block remote video when user explicitly selects audio_only mode!
  if (chaupalSocialState.networkMode === "audio_only") {
    return false;
  }
  return true;
}

function unlockCallRemoteAudioPlayback() {
  chaupalSocialState.autoplayBlocked = false;
  try {
    // v26.05 FIX: Never create WebAudio AudioContext on native Android during calls (protects hardware AEC!)
    var AC = (!window.KCAndroidAudio) ? (window.AudioContext || window.webkitAudioContext) : null;
    if (AC) {
      if (!_callAudioCtx || _callAudioCtx.state === "closed") _callAudioCtx = new AC();
      if (_callAudioCtx.state === "suspended") _callAudioCtx.resume().catch(function() {});
    }
  } catch (e) {}

  var allAudios = document.querySelectorAll("#kc-persistent-call-overlay audio.kc-tile-audio-el");
  allAudios.forEach(function(a) {
    try {
      a.muted = false;
      a.volume = 1.0;
      var p = a.play();
      if (p && p.catch) {
        p.catch(function() { chaupalSocialState.autoplayBlocked = true; });
      }
    } catch (e) {}
  });
  attachMediaStreamsToStage();
  showToast("🔊 सभी प्रतिभागियों की ऑडियो व वीडियो सक्रिय कर दी गई ✓");
}

function kcRegisterLocalVad(stream) {
  try {
    // v26.05 FIX: Skip WebAudio VAD on Android WebView so hardware VOICE_COMMUNICATION AEC is never downgraded
    if (window.KCAndroidAudio) return;
    if (!stream || !stream.getAudioTracks().length) return;
    if (_callLocalVad && _callLocalVad.stream === stream) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!_callAudioCtx || _callAudioCtx.state === "closed") _callAudioCtx = new AC();
    if (_callLocalVad) {
      try { if (_callLocalVad.src) _callLocalVad.src.disconnect(); } catch (e) {}
      try { if (_callLocalVad.cloneTrack) _callLocalVad.cloneTrack.stop(); } catch (e) {}
    }
    var rawAudTr = stream.getAudioTracks()[0];
    var srcNode = _callAudioCtx.createMediaStreamSource(new MediaStream([rawAudTr]));
    var analyser = _callAudioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.65;
    srcNode.connect(analyser); // Strictly NOT connected to destination -> zero audio loopback!
    _callLocalVad = { stream: stream, cloneTrack: null, src: srcNode, analyser: analyser, data: new Uint8Array(analyser.frequencyBinCount) };
  } catch (e) {}
}

function kcStartVadLoop() {
  if (_callVadTimer) clearInterval(_callVadTimer);
  _callVadTimer = setInterval(function() {
    var cs = chaupalSocialState.activeCallSession;
    if (!cs) return;
    kcSync1to1BareSpeakerGuard();
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myKey = safeConfPeerKey((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "local");
    var speakingChanged = false;

    var localSpeaking = false;
    if (_callLocalVad && _callLocalVad.analyser && _callLocalVad.data && !isAudioMuted) {
      try {
        if (_callAudioCtx && _callAudioCtx.state === "suspended") _callAudioCtx.resume().catch(function() {});
        _callLocalVad.analyser.getByteFrequencyData(_callLocalVad.data);
        var sum = 0;
        for (var i = 0; i < _callLocalVad.data.length; i++) sum += _callLocalVad.data[i];
        localSpeaking = (sum / _callLocalVad.data.length) > 15;
      } catch (e) {}
    }

    var wasLocal = !!chaupalSocialState.peerSpeaking[myKey];
    if (localSpeaking !== wasLocal) {
      chaupalSocialState.peerSpeaking[myKey] = localSpeaking;
      speakingChanged = true;
    }

    // [v185 VAD LOCAL TILE & REAL AUDIO-LEVEL]: Match real DOM id `kc-tile-local_<myKey>` and use pc.getStats() inbound-rtp audioLevel > 0.02 (ZERO false-speaking on silent peers!)
    var locTile = document.getElementById("kc-tile-local_" + myKey) || document.getElementById("kc-tile-" + myKey);
    if (locTile) locTile.classList.toggle("speaking-now", !!localSpeaking);

    var anySpeakingKey = localSpeaking ? ("local_" + myKey) : "";
    var nowVad = Date.now();
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      var pKey = safeConfPeerKey(pe);
      var tile = document.getElementById("kc-tile-" + pKey);
      var rStream = chaupalSocialState.remoteStreams[pe];
      var audTracks = rStream ? rStream.getAudioTracks() : [];
      var hasLiveAudio = audTracks.some(function(t) { return t.readyState === "live" && t.enabled && !t.muted; });

      if (pc && typeof pc.getStats === "function" && hasLiveAudio) {
        var prevNet = chaupalSocialState.peerNetStats && chaupalSocialState.peerNetStats[pe];
        // [v244 SINGLE-OWNER STATS]: When module 12 Hypernova owns RTT/Loss, 01c reads ONLY audioLevel (zero double packet-loss mixing!)
        var hasFresh12Stats = !!window.__KC_RTC_HYPERNOVA_V1696__ || !!(prevNet && prevNet.source === "rtc12" && (nowVad - Number(prevNet.updatedAt || 0)) < 4500);
        if (!pc._kcVadStatsInFlight) {
          pc._kcVadStatsInFlight = true;
          pc.getStats().then(function(report) {
            pc._kcVadStatsInFlight = false;
            if (!report || !chaupalSocialState.activeCallSession) return;
            var remSpeaking = false;
            var rttMs = 0, lostD = 0, recvD = 0;
            report.forEach(function(st) {
              if (st.type === "inbound-rtp" && st.kind === "audio") {
                if (typeof st.audioLevel === "number") {
                  if (st.audioLevel > 0.02) remSpeaking = true;
                } else if (typeof st.totalAudioEnergy === "number" && typeof st.totalSamplesDuration === "number") {
                  var dE = st.totalAudioEnergy - Number(pc._kcPrevAudE || 0);
                  var dD = st.totalSamplesDuration - Number(pc._kcPrevAudD || 0);
                  pc._kcPrevAudE = st.totalAudioEnergy;
                  pc._kcPrevAudD = st.totalSamplesDuration;
                  if (dD > 0.02 && Math.sqrt(Math.max(0, dE / dD)) > 0.02) remSpeaking = true;
                }
              }
              if (!hasFresh12Stats) {
                if (st.type === "candidate-pair" && (st.state === "succeeded" || st.nominated) && typeof st.currentRoundTripTime === "number" && st.currentRoundTripTime > 0) {
                  rttMs = Math.round(st.currentRoundTripTime * 1000);
                }
                if (st.type === "inbound-rtp" && (st.kind === "audio" || st.kind === "video")) {
                  var l = Number(st.packetsLost || 0), r = Number(st.packetsReceived || 0);
                  lostD += Math.max(0, l - Number(pc._kcVadPrevLost || 0));
                  recvD += Math.max(0, r - Number(pc._kcVadPrevRecv || 0));
                  pc._kcVadPrevLost = l;
                  pc._kcVadPrevRecv = r;
                }
              }
            });
            chaupalSocialState.peerSpeaking[pe] = remSpeaking;
            var tLive = document.getElementById("kc-tile-" + pKey);
            if (tLive) tLive.classList.toggle("speaking-now", remSpeaking);
            if (!hasFresh12Stats) {
              var lossPct = (lostD + recvD) > 0 ? Math.round((lostD / (lostD + recvD)) * 100) : 0;
              if (!chaupalSocialState.peerNetStats) chaupalSocialState.peerNetStats = {};
              chaupalSocialState.peerNetStats[pe] = { rttMs: rttMs, lossPct: lossPct, updatedAt: Date.now(), source: "vad01c" };
              var nBadge = document.getElementById("kc-tile-net-" + pKey);
              if (nBadge && rttMs > 0) nBadge.textContent = (rttMs < 180 ? "🟢 " : "🟡 ") + rttMs + "ms";
            }
          }).catch(function() { pc._kcVadStatsInFlight = false; });
        }
      } else if (!hasLiveAudio) {
        chaupalSocialState.peerSpeaking[pe] = false;
      }

      var isSpk = !!chaupalSocialState.peerSpeaking[pe];
      if (tile) tile.classList.toggle("speaking-now", isSpk);
      if (isSpk && !anySpeakingKey) anySpeakingKey = pKey;

      if (pc && pc.getReceivers) {
        pc.getReceivers().forEach(function(rcv) {
          if (rcv && rcv.track && rcv.track.kind === "video") {
            var wantVid = kcShouldStreamRemoteVideo(pe);
            if (!wantVid && rcv.track.enabled) {
              rcv.track.enabled = false;
            } else if (wantVid && !rcv.track.enabled) {
              rcv.track.enabled = true;
              attachMediaStreamsToStage();
            }
          }
        });
      }
    });

    if (anySpeakingKey && anySpeakingKey !== chaupalSocialState.activeSpeakerTileKey) {
      chaupalSocialState.activeSpeakerTileKey = anySpeakingKey;
      speakingChanged = true;
    }
    if (speakingChanged && chaupalSocialState.layoutMode === "speaker") {
      syncPersistentCallStageDOM();
    }
  }, 900);
}

function kcStopVadLoop() {
  if (_callVadTimer) { clearInterval(_callVadTimer); _callVadTimer = null; }
  if (_callLocalVad && _callLocalVad.src) { try { _callLocalVad.src.disconnect(); } catch (e) {} }
  _callLocalVad = null;
  if (_callAudioCtx) { try { _callAudioCtx.close(); } catch (eAc) {} _callAudioCtx = null; }
  chaupalSocialState.peerSpeaking = {};
}

/* ---------------- 5. PERSISTENT CALL OVERLAY ---------------- */
function ensurePersistentCallOverlay() {
  var ov = document.getElementById("kc-persistent-call-overlay");
  if (ov) return ov;
  ov = document.createElement("div");
  ov.id = "kc-persistent-call-overlay";
  ov.innerHTML =
    "<div class=\"kc-call-header\">" +
      "<div style=\"min-width:0; flex:1;\">" +
        "<div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\">" +
          "<span class=\"live-pill-badge\"><span class=\"live-dot-anim\"></span><span id=\"kc-call-status-pill\">सजीव</span></span>" +
          "<span id=\"kc-call-timer\" style=\"font-family:monospace; font-size:12px; font-weight:700; color:#FCE49C;\">00:00</span>" +
          "<select id=\"kc-call-net-mode\" class=\"kc-net-select-pill\" title=\"नेटवर्क / डेटा मोड\" onchange=\"setLiveCallNetworkMode(this.value)\">" +
            "<option value=\"auto\">⚡ ऑटो HD</option>" +
            "<option value=\"uhd\">💎 हाई-HD</option>" +
            "<option value=\"low_data\">📶 कम डेटा</option>" +
            "<option value=\"audio_only\">🎙️ केवल ऑडियो</option>" +
          "</select>" +
        "</div>" +
        "<div id=\"kc-call-title\" style=\"font-family:'Yatra One',serif; font-size:15.5px; color:#F7DC8B; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">काव्य चौपाल कॉल</div>" +
      "</div>" +
      "<div class=\"kc-call-mini-quick\">" +
        "<button type=\"button\" id=\"kc-mini-mute-btn\" class=\"kc-tile-btn\" onclick=\"toggleCallAudioMute()\">🎙️</button>" +
        (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallPipNow === "function" ? "<button type=\"button\" id=\"kc-btn-native-pip\" class=\"kc-tile-btn\" title=\"फ़्लोटिंग पॉप-अप (WhatsApp जैसा)\" onclick=\"kcTriggerNativeCallPip()\">🪟 पॉप-अप</button>" : "") +
        "<button type=\"button\" class=\"kc-tile-btn danger\" onclick=\"leaveActiveCallSelf()\">लेफ़्ट</button>" +
      "</div>" +
      "<div style=\"display:flex; align-items:center; gap:5px; flex-shrink:0;\">" +
        "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:rgba(204,132,12,0.35); border-color:#F7DC8B; color:#FFE599;\" onclick=\"toggleCallInviteDrawer()\">+ जोड़ें</button>" +
        "<button type=\"button\" id=\"kc-btn-toggle-min\" class=\"kc-tile-btn\" onclick=\"toggleCallMinimizeMode()\">🗕 छोटा</button>" +
      "</div>" +
    "</div>" +
    "<div id=\"kc-call-autoplay-banner\" class=\"kc-call-autoplay-banner\" onclick=\"unlockCallRemoteAudioPlayback()\">" +
      "🔊 ऑडियो/वीडियो चालू करने के लिए यहाँ टैप करें (Tap to Unmute & Play All)" +
    "</div>" +
    "<div id=\"kc-call-ringing-bar\" class=\"kc-call-ringing-bar\"></div>" +
    "<div class=\"kc-call-body\">" +
      "<div id=\"kc-shared-poem-stage\" class=\"kc-shared-poem-stage\"></div>" +
      "<div id=\"kc-call-video-grid\"></div>" +
    "</div>" +
    "<div id=\"kc-call-invite-drawer\" class=\"kc-call-drawer-panel\"></div>" +
    "<div id=\"kc-call-chat-drawer\" class=\"kc-call-drawer-panel\"></div>" +
    "<div id=\"kc-call-stage-drawer\" class=\"kc-call-drawer-panel\"></div>" +
    "<div class=\"kc-call-react-bar\">" +
      "<button type=\"button\" class=\"kc-call-react-btn\" onclick=\"sendLiveCallReaction('👏 वाह!', '👏')\">👏 वाह</button>" +
      "<button type=\"button\" class=\"kc-call-react-btn\" onclick=\"sendLiveCallReaction('🙏 नमन', '🙏')\">🙏 नमन</button>" +
      "<button type=\"button\" class=\"kc-call-react-btn\" onclick=\"sendLiveCallReaction('🌹 अद्भुत', '🌹')\">🌹 अद्भुत</button>" +
      "<button type=\"button\" id=\"kc-btn-hand\" class=\"kc-call-react-btn\" onclick=\"toggleCallRaiseHand()\">✋ हाथ</button>" +
      "<button type=\"button\" id=\"kc-btn-chat-toggle\" class=\"kc-call-react-btn\" onclick=\"toggleCallChatDrawer()\">💬 चैट</button>" +
      "<button type=\"button\" id=\"kc-btn-layout\" class=\"kc-call-react-btn\" onclick=\"toggleCallLayoutMode()\">⊞ ग्रिड</button>" +
      "<button type=\"button\" id=\"kc-btn-muteall\" class=\"kc-call-react-btn\" style=\"display:none; background:rgba(185,28,28,0.45); border-color:#FCA5A5;\" onclick=\"hostMuteAllParticipants()\">🔇 सबको म्यूट</button>" +
    "</div>" +
    "<div class=\"kc-call-controls\">" +
      "<button type=\"button\" id=\"kc-btn-mute\" class=\"call-ctrl-btn\" onclick=\"toggleCallAudioMute()\">🎙️ माइक</button>" +
      "<button type=\"button\" id=\"kc-btn-cam\" class=\"call-ctrl-btn\" onclick=\"toggleCallVideoMute()\">📷 वीडियो</button>" +
      "<button type=\"button\" id=\"kc-btn-speaker\" class=\"call-ctrl-btn\" onclick=\"toggleCallSpeakerphone()\">🔊 स्पीकर</button>" +
      "<button type=\"button\" id=\"kc-btn-flip\" class=\"call-ctrl-btn\" onclick=\"flipCallCameraFacing()\">🔄 फ़्लिप</button>" +
      "<button type=\"button\" id=\"kc-btn-bokeh\" class=\"call-ctrl-btn\" onclick=\"kcToggleCallPortraitBokeh()\">🎬 बोकेह</button>" +
      "<button type=\"button\" id=\"kc-btn-screen\" class=\"call-ctrl-btn\" onclick=\"openOrToggleScreenShare()\">🖥️ स्क्रीन शेयर</button>" +
      "<button type=\"button\" id=\"kc-btn-poemshare\" class=\"call-ctrl-btn\" onclick=\"toggleCallStageDrawer()\">📜 कविता/चित्र</button>" +
      "<button type=\"button\" id=\"kc-btn-callrec\" class=\"call-ctrl-btn\" onclick=\"kcToggleConferenceCallRecording()\">⏺️ रिकॉर्ड</button>" +
      "<button type=\"button\" id=\"kc-btn-leavecall\" class=\"call-ctrl-btn\" style=\"background:rgba(204,132,12,0.32);\" onclick=\"leaveActiveCallSelf()\">🚪 लेफ़्ट</button>" +
      "<button type=\"button\" id=\"kc-btn-endcall\" class=\"call-ctrl-btn hangup\" onclick=\"stopChaupalCallSession()\">📞 समाप्त</button>" +
    "</div>";
  document.body.appendChild(ov);
  return ov;
}


var _kcCallSpeakerOn = true;
function kcSync1to1BareSpeakerGuard() {
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
      var hasHs = (typeof window.KCAndroidAudio.isHeadsetConnected === "function") && !!window.KCAndroidAudio.isHeadsetConnected();
      var lvl = (_kcCallSpeakerOn && !isAudioMuted && !hasHs) ? 1 : 0;
      window.KCAndroidAudio.setBareLoudspeakerGuard(lvl);
    }
  } catch (eG) {}
}
function kcEnterNativeCallAudio(wantSpeaker) {
  _kcCallSpeakerOn = !!wantSpeaker;
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") {
      var modeOut = window.KCAndroidAudio.enterCallAudioMode(_kcCallSpeakerOn);
      if (modeOut === "earpiece" || modeOut === "headset") _kcCallSpeakerOn = false;
      else if (modeOut === "speaker") _kcCallSpeakerOn = true;
    }
    kcSync1to1BareSpeakerGuard();
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") {
      var csNow = window.chaupalSocialState && chaupalSocialState.activeCallSession;
      var peerNm = (csNow && csNow.target) ? String(csNow.target) : "काव्य चौपाल कॉल";
      var isVid = !!(csNow && csNow.type === "video");
      window.KCAndroidAudio.startOngoingCall(peerNm, isVid);
    }
  } catch (e) {}
  var spBtn = document.getElementById("kc-btn-speaker");
  if (spBtn) spBtn.textContent = _kcCallSpeakerOn ? "🔊 स्पीकर" : "🔈 ईयरपीस";
}
function kcExitNativeCallAudio() {
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
      window.KCAndroidAudio.setBareLoudspeakerGuard(0);
    }
    // [v144 CROSS-SYSTEM SHIELD]: Never kill active Swar-Sabha foreground service or audio routing when a 1:1 call exits!
    if (!window.__KC_SS_ACTIVE_ROOM_ID__) {
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.stopOngoingCall === "function") {
        window.KCAndroidAudio.stopOngoingCall();
      }
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") {
        window.KCAndroidAudio.exitCallAudioMode();
      }
    }
  } catch (e) {}
  try { document.body.classList.remove("kc-native-pip-mode"); } catch (e) {}
}
window.kcTriggerNativeCallPip = function() {
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallPipNow === "function") {
      if (window.chaupalSocialState) chaupalSocialState.isCallMinimized = false;
      if (typeof syncPersistentCallStageDOM === "function") syncPersistentCallStageDOM();
      window.KCAndroidAudio.enterCallPipNow();
      return true;
    }
  } catch (e) {}
  if (typeof toggleCallMinimizeMode === "function") toggleCallMinimizeMode();
  return false;
};
window.kcOnNativePipChanged = function(inPip) {
  try {
    var flag = !!inPip;
    document.body.classList.toggle("kc-native-pip-mode", flag);
    var gPip = document.getElementById("kc-call-video-grid");
    if (gPip) gPip.classList.toggle("has-remote-peer", !!gPip.querySelector(".kc-video-tile:not(.is-local)"));
    var ov = document.getElementById("kc-persistent-call-overlay");
    if (ov && window.chaupalSocialState && chaupalSocialState.activeCallSession) {
      ov.classList.add("open");
      if (flag) {
        ov.classList.remove("minimized");
      } else {
        chaupalSocialState.isCallMinimized = false;
        ov.classList.remove("minimized");
        if (typeof syncPersistentCallStageDOM === "function") syncPersistentCallStageDOM();
      }
    }
    document.querySelectorAll("#kc-persistent-call-overlay video, #kc-persistent-call-overlay audio").forEach(function(m) {
      if (m && m.srcObject && m.paused) m.play().catch(function() {});
    });
  } catch (e) {}
};
window.toggleCallSpeakerphone = function() {
  _kcCallSpeakerOn = !_kcCallSpeakerOn;
  var applied = _kcCallSpeakerOn ? "speaker" : "earpiece";
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setSpeakerphone === "function") {
      applied = window.KCAndroidAudio.setSpeakerphone(_kcCallSpeakerOn) || applied;
    }
  } catch (e) {}
  _kcCallSpeakerOn = (applied === "speaker");
  kcSync1to1BareSpeakerGuard();
  setTimeout(function() {
    try {
      document.querySelectorAll("#kc-persistent-call-overlay audio[id^='remote-rtc-audio-']").forEach(function(a) {
        var sObj = a.srcObject;
        if (sObj) { a.pause(); a.srcObject = null; a.srcObject = sObj; a.play().catch(function() {}); }
      });
    } catch (eRb1) {}
  }, 160);
  var spBtn = document.getElementById("kc-btn-speaker");
  if (spBtn) {
    spBtn.textContent = (applied === "headset") ? "🎧 हेडसेट" : (_kcCallSpeakerOn ? "🔊 स्पीकर" : "🔈 ईयरपीस");
  }
  if (typeof showToast === "function") {
    showToast(applied === "headset" ? "🎧 ईयरबड्स / हेडसेट सक्रिय है" : (_kcCallSpeakerOn ? "🔊 लाउडस्पीकर चालू (AEC सक्रिय)" : "🔈 ईयरपीस मोड चालू (शून्य गूँज)"));
  }
};

function startCallTimer() {
  stopCallTimer();
  var started = chaupalSocialState.callJoinedAt || Date.now();
  var upd = function() {
    var el = document.getElementById("kc-call-timer");
    if (!el) return;
    var diff = Math.max(0, Math.floor((Date.now() - started) / 1000));
    var mm = String(Math.floor(diff / 60)).padStart(2, "0");
    var ss = String(diff % 60).padStart(2, "0");
    el.textContent = mm + ":" + ss;
  };
  if (_callTimerInterval) clearInterval(_callTimerInterval);
  upd();
  _callTimerInterval = setInterval(upd, 1000);
}

function stopCallTimer() {
  if (_callTimerInterval) { clearInterval(_callTimerInterval); _callTimerInterval = null; }
}

function toggleCallMinimizeMode() {
  if (!chaupalSocialState.activeCallSession) return;
  chaupalSocialState.isCallMinimized = !chaupalSocialState.isCallMinimized;
  syncPersistentCallStageDOM();
}

function toggleCallFullScreenMode() {
  if (!chaupalSocialState.activeCallSession) return;
  chaupalSocialState.isCallMinimized = false;
  syncPersistentCallStageDOM();
}

function toggleCallLayoutMode() {
  chaupalSocialState.layoutMode = (chaupalSocialState.layoutMode === "speaker") ? "grid" : "speaker";
  syncPersistentCallStageDOM();
  showToast(chaupalSocialState.layoutMode === "speaker" ? "🎤 स्पीकर फ़ोकस लेआउट" : "⊞ ग्रिड लेआउट");
}

function kcSyncDrawerStates() {
  var invEl = document.getElementById("kc-call-invite-drawer");
  var chatEl = document.getElementById("kc-call-chat-drawer");
  var stgEl = document.getElementById("kc-call-stage-drawer");
  if (invEl) invEl.classList.toggle("open", !!chaupalSocialState.isInviteDrawerOpen);
  if (chatEl) chatEl.classList.toggle("open", !!chaupalSocialState.isChatDrawerOpen);
  if (stgEl) stgEl.classList.toggle("open", !!chaupalSocialState.isStageDrawerOpen);
  if (chaupalSocialState.isInviteDrawerOpen) renderCallInviteDrawerContent();
  if (chaupalSocialState.isChatDrawerOpen) renderCallChatDrawerContent();
  if (chaupalSocialState.isStageDrawerOpen) renderCallStageDrawerContent();
}

function toggleCallInviteDrawer() {
  chaupalSocialState.isInviteDrawerOpen = !chaupalSocialState.isInviteDrawerOpen;
  if (chaupalSocialState.isInviteDrawerOpen) {
    chaupalSocialState.isChatDrawerOpen = false;
    chaupalSocialState.isStageDrawerOpen = false;
  }
  kcSyncDrawerStates();
}

function toggleCallChatDrawer() {
  chaupalSocialState.isChatDrawerOpen = !chaupalSocialState.isChatDrawerOpen;
  if (chaupalSocialState.isChatDrawerOpen) {
    chaupalSocialState.isInviteDrawerOpen = false;
    chaupalSocialState.isStageDrawerOpen = false;
    chaupalSocialState.unreadCallChat = 0;
  }
  kcSyncDrawerStates();
  syncPersistentCallStageDOM();
}

/* [v218 FINAL SEAL]: Retired legacy openOrToggleScreenShare() — single canonical owner: 12-rtc-calling-screenshare.js */

function toggleCallStageDrawer() {
  chaupalSocialState.isStageDrawerOpen = !chaupalSocialState.isStageDrawerOpen;
  if (chaupalSocialState.isStageDrawerOpen) {
    chaupalSocialState.isInviteDrawerOpen = false;
    chaupalSocialState.isChatDrawerOpen = false;
  }
  kcSyncDrawerStates();
}

function toggleSpotlightCallTile(tileKey) {
  if (!tileKey) return;
  chaupalSocialState.spotlightPeerKey = (chaupalSocialState.spotlightPeerKey === tileKey) ? "" : tileKey;
  syncPersistentCallStageDOM();
  attachMediaStreamsToStage();
}

window.kcFilterCallStagePoemsInPlace = function(qStr) {
  var sel = document.getElementById("kc-stage-poem-select");
  if (!sel) return;
  var q = String(qStr || "").trim().toLowerCase();
  var allP = (state && Array.isArray(state.poems)) ? state.poems : [];
  var list = q
    ? allP.filter(function(p) { return p && ((String(p.title || "").toLowerCase().indexOf(q) !== -1) || (String(p.poet || "").toLowerCase().indexOf(q) !== -1)); }).slice(0, 80)
    : allP.slice(0, 80);
  sel.innerHTML = "<option value=\"\">— प्रकाशित कविता चुनें (" + list.length + ") —</option>" +
    list.map(function(p) {
      return "<option value=\"" + esc(p.id) + "\">" + esc((p.title || "रचना") + " (" + (p.poet || "") + ")") + "</option>";
    }).join("");
};

function renderCallStageDrawerContent() {
  var box = document.getElementById("kc-call-stage-drawer");
  if (!box) return;
  var poemsList = (state.poems || []).slice(0, 80);
  var optsHtml = "<option value=\"\">— प्रकाशित कविता चुनें (" + poemsList.length + "/" + (state.poems || []).length + ") —</option>" +
    poemsList.map(function(p) {
      return "<option value=\"" + esc(p.id) + "\">" + esc((p.title || "रचना") + " (" + (p.poet || "") + ")") + "</option>";
    }).join("");
  var sp = chaupalSocialState.sharedPoemData;
  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;\">" +
      "<strong style=\"color:#F7DC8B; font-size:13px;\">📜 कॉन्फ्रेंस में कविता, चित्र या स्क्रीन शेयर</strong>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"chaupalSocialState.isStageDrawerOpen=false; kcSyncDrawerStates();\">✕ बंद</button>" +
    "</div>" +
    "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;\">" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:rgba(204,132,12,0.28);\" onclick=\"toggleCallScreenShare()\">" +
        (chaupalSocialState.isScreenSharing ? "🛑 स्क्रीन शेयर रोकें" : "🖥️ लाइव स्क्रीन शेयर करें") +
      "</button>" +
      "<label class=\"kc-tile-btn\" style=\"background:rgba(21,128,61,0.32); border-color:#86EFAC; cursor:pointer;\">" +
        "🖼️ फ़ोन से चित्र/भाव-कार्ड भेजें" +
        "<input type=\"file\" accept=\"image/*\" style=\"display:none;\" onchange=\"shareImageFileToCallStage(this)\" />" +
      "</label>" +
      (sp ? "<button type=\"button\" class=\"kc-tile-btn danger\" onclick=\"clearLiveSharedPoem()\">🗑️ स्टेज हटाएँ</button>" : "") +
    "</div>" +
    "<div style=\"margin-bottom:6px;\">" +
      "<input id=\"kc-stage-poem-search\" type=\"search\" placeholder=\"🔍 कविता या कवि का नाम खोजें (जैसे: वरुण, अनुशासक)…\" oninput=\"kcFilterCallStagePoemsInPlace(this.value)\" style=\"width:100%; padding:7px 10px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid rgba(247,220,139,0.55); font-family:inherit; font-size:12px;\" />" +
    "</div>" +
    "<div style=\"display:flex; gap:6px; margin-bottom:8px;\">" +
      "<select id=\"kc-stage-poem-select\" style=\"flex:1; padding:7px 9px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid #F7DC8B; font-family:inherit; font-size:12px;\">" + optsHtml + "</select>" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:#C6922C; color:#24080D;\" onclick=\"shareSelectedPoemToCall()\">स्टेज पर दिखाएँ</button>" +
    "</div>" +
    "<div style=\"display:flex; gap:6px;\">" +
      "<input id=\"kc-stage-custom-input\" type=\"text\" placeholder=\"या कोई पंक्ति / शेर / दोहा लिखकर तुरंत साझा करें...\" style=\"flex:1; padding:7px 10px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid rgba(247,220,139,0.5); font-family:inherit; font-size:12px;\" />" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"shareCustomLinesToCall()\">साझा</button>" +
    "</div>";
}

function shareImageFileToCallStage(inputEl) {
  var file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) { showToast("सक्रिय कॉल आवश्यक है"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myName = (meObj && meObj.name) || "सदस्य";
  var reader = new FileReader();
  reader.onload = function(ev) {
    var rawDataUrl = ev && ev.target && ev.target.result;
    if (!rawDataUrl) return;
    var img = new Image();
    img.onload = function() {
      var c = document.createElement("canvas");
      var maxDim = 960;
      var w = img.width || 800, h = img.height || 600;
      if (w > maxDim || h > maxDim) {
        if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
        else { w = Math.round(w * maxDim / h); h = maxDim; }
      }
      c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      var compressedUrl = c.toDataURL("image/jpeg", 0.72);
      var payload = {
        title: file.name.replace(/\.[^.]+$/, "") || "साझा चित्र",
        poet: myName,
        image: compressedUrl,
        content: "",
        sharedBy: myName,
        updatedAt: Date.now()
      };
      chaupalSocialState.sharedPoemData = payload;
      var roomRef = getConfRoomRef(cs.roomId);
      if (roomRef) roomRef.set({ sharedPoem: payload }, { merge: true }).catch(function() {});
      chaupalSocialState.isStageDrawerOpen = false;
      kcSyncDrawerStates();
      renderSharedPoemStageDOM();
      showToast("🖼️ चित्र कॉन्फ्रेंस स्टेज पर साझा किया गया ✓");
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
  inputEl.value = "";
}

function shareSelectedPoemToCall() {
  var sel = document.getElementById("kc-stage-poem-select");
  var pid = sel ? sel.value : "";
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) return;
  var pm = (state.poems || []).find(function(x) { return x.id === pid; });
  if (!pm) { showToast("कृपया सूची से रचना चुनें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myName = (meObj && meObj.name) || "सदस्य";
  // [v185 CALL-STAGE PERMANENT COVER]: Resolve real HTTPS permanent cover (never stale SVG/blob!)
  var _permCallCov = (typeof window.kcGetPermanentCoverUrl === "function") ? window.kcGetPermanentCoverUrl(pm) : "";
  var _rawCallCov = String(_permCallCov || pm.customCover || pm.aiBhavImage || pm.bhavImage || "").trim();
  if (_rawCallCov.indexOf("data:image/svg") === 0 || _rawCallCov.indexOf("blob:") === 0) _rawCallCov = "";
  var payload = {
    title: pm.title || "काव्य पाठ",
    poet: pm.poet || myName,
    content: pm.content || "",
    image: _rawCallCov,
    sharedBy: myName,
    updatedAt: Date.now()
  };
  chaupalSocialState.sharedPoemData = payload;
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) roomRef.set({ sharedPoem: payload }, { merge: true }).catch(function() {});
  chaupalSocialState.isStageDrawerOpen = false;
  kcSyncDrawerStates();
  renderSharedPoemStageDOM();
  showToast("📜 रचना कॉन्फ्रेंस में साझा की गई ✓");
}

function shareCustomLinesToCall() {
  var inp = document.getElementById("kc-stage-custom-input");
  var txt = inp ? inp.value.trim() : "";
  var cs = chaupalSocialState.activeCallSession;
  if (!txt || !cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myName = (meObj && meObj.name) || "सदस्य";
  var payload = {
    title: "लाइव काव्य पंक्तियाँ",
    poet: myName,
    content: txt,
    image: "",
    sharedBy: myName,
    updatedAt: Date.now()
  };
  chaupalSocialState.sharedPoemData = payload;
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) roomRef.set({ sharedPoem: payload }, { merge: true }).catch(function() {});
  if (inp) inp.value = "";
  chaupalSocialState.isStageDrawerOpen = false;
  kcSyncDrawerStates();
  renderSharedPoemStageDOM();
}

function clearLiveSharedPoem() {
  var cs = chaupalSocialState.activeCallSession;
  chaupalSocialState.sharedPoemData = null;
  if (cs && cs.roomId) {
    var roomRef = getConfRoomRef(cs.roomId);
    if (roomRef) roomRef.set({ sharedPoem: null }, { merge: true }).catch(function() {});
  }
  renderSharedPoemStageDOM();
}

function adjustSharedPoemFont(delta) {
  chaupalSocialState.sharedPoemFontSize = Math.max(13, Math.min(26, (chaupalSocialState.sharedPoemFontSize || 16) + delta));
  renderSharedPoemStageDOM();
}

function renderSharedPoemStageDOM() {
  var box = document.getElementById("kc-shared-poem-stage");
  if (!box) return;
  var sp = chaupalSocialState.sharedPoemData;
  if (!sp || (!sp.content && !sp.image)) {
    box.classList.remove("open");
    box.innerHTML = "";
    return;
  }
  box.classList.add("open");
  var fs = chaupalSocialState.sharedPoemFontSize || 16;
  var imgHtml = sp.image ? "<img src=\"" + esc(sp.image) + "\" class=\"kc-shared-stage-img\" alt=\"साझा चित्र\" />" : "";
  var txtHtml = sp.content ? "<div class=\"kc-shared-poem-text\" style=\"font-size:" + fs + "px;\">" + esc(sp.content) + "</div>" : "";
  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; border-bottom:1px dashed rgba(123,22,32,0.25); padding-bottom:5px;\">" +
      "<div><strong style=\"color:#7B1620; font-size:13.5px;\">" + esc(sp.title || "साझा प्रस्तुति") + "</strong>" +
      "<span style=\"font-size:11px; color:#6B5342; margin-left:6px;\">• " + esc(sp.poet || sp.sharedBy || "") + "</span></div>" +
      "<div style=\"display:flex; gap:4px;\">" +
        (sp.content ? "<button type=\"button\" class=\"kc-tile-btn\" style=\"color:#24130C; background:rgba(204,132,12,0.2);\" onclick=\"adjustSharedPoemFont(-2)\">A-</button>" +
        "<button type=\"button\" class=\"kc-tile-btn\" style=\"color:#24130C; background:rgba(204,132,12,0.2);\" onclick=\"adjustSharedPoemFont(2)\">A+</button>" : "") +
        "<button type=\"button\" class=\"kc-tile-btn danger\" onclick=\"clearLiveSharedPoem()\">✕</button>" +
      "</div>" +
    "</div>" +
    imgHtml +
    txtHtml;
}

function renderCallChatDrawerContent() {
  var box = document.getElementById("kc-call-chat-drawer");
  if (!box) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var msgs = chaupalSocialState.callChatMsgs || [];
  var listHtml = msgs.length
    ? msgs.map(function(m) {
        var mine = normConfEmail(m.fromEmail) === myEm;
        return "<div class=\"kc-call-chat-msg " + (mine ? "mine" : "") + "\">" +
          "<strong style=\"color:#F7DC8B; font-size:11px;\">" + esc(m.fromName || "सदस्य") + ":</strong> " +
          "<span>" + esc(m.text || "") + "</span>" +
        "</div>";
      }).join("")
    : "<div style=\"font-size:12px; color:#C8B49A; padding:6px;\">कॉल चैट खाली है — नीचे से संदेश भेजें।</div>";

  // [v244 IN-PLACE CALL CHAT]: Update ONLY message scroll list so active typing & keyboard NEVER get wiped!
  var scExisting = document.getElementById("kc-call-chat-scroll");
  if (scExisting && box.contains(scExisting) && document.getElementById("kc-call-chat-input")) {
    scExisting.innerHTML = listHtml;
    scExisting.scrollTop = scExisting.scrollHeight;
    return;
  }
  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;\">" +
      "<strong style=\"color:#F7DC8B; font-size:13px;\">💬 कॉल लाइव चैट</strong>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"chaupalSocialState.isChatDrawerOpen=false; kcSyncDrawerStates();\">✕ बंद</button>" +
    "</div>" +
    "<div id=\"kc-call-chat-scroll\" class=\"kc-call-chat-list\">" + listHtml + "</div>" +
    "<div style=\"display:flex; gap:6px;\">" +
      "<input id=\"kc-call-chat-input\" type=\"text\" placeholder=\"कॉल में संदेश लिखें...\" onkeydown=\"if(event.key==='Enter')sendLiveCallChatMessage()\" style=\"flex:1; padding:7px 10px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid #F7DC8B; font-family:inherit; font-size:12.5px;\" />" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:#C6922C; color:#24080D;\" onclick=\"sendLiveCallChatMessage()\">भेजें</button>" +
    "</div>";
  var sc = document.getElementById("kc-call-chat-scroll");
  if (sc) sc.scrollTop = sc.scrollHeight;
}

function sendLiveCallChatMessage() {
  var inp = document.getElementById("kc-call-chat-input");
  var txt = inp ? inp.value.trim() : "";
  var cs = chaupalSocialState.activeCallSession;
  if (!txt || !cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myName = (meObj && meObj.name) || "सदस्य";
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) {
    roomRef.collection("chat").add({
      fromEmail: myEm,
      fromName: myName,
      text: txt,
      createdAt: Date.now()
    }).catch(function() {});
  }
  if (inp) inp.value = "";
}

function kcSpawnCallReactionBurst(emoji) {
  var layer = document.getElementById("dad-burst-layer");
  if (!layer) return;
  for (var i = 0; i < 6; i++) {
    var sp = document.createElement("div");
    sp.className = "dad-float";
    sp.textContent = emoji || "👏";
    sp.style.left = (18 + Math.random() * 64) + "%";
    sp.style.bottom = (90 + Math.random() * 90) + "px";
    sp.style.animationDelay = (i * 0.08) + "s";
    layer.appendChild(sp);
    setTimeout((function(el) { return function() { if (el && el.parentNode) el.parentNode.removeChild(el); }; })(sp), 2000);
  }
}

function sendLiveCallReaction(label, emoji) {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myName = (meObj && meObj.name) || "सदस्य";
  var rId = "rx_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
  chaupalSocialState.processedReactions[rId] = true;
  kcSpawnCallReactionBurst(emoji);
  showToast(myName + ": " + label);
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) {
    roomRef.collection("reactions").doc(rId).set({
      fromEmail: myEm,
      fromName: myName,
      emoji: emoji,
      label: label,
      createdAt: Date.now()
    }).catch(function() {});
  }
}

function toggleCallRaiseHand() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  chaupalSocialState.isHandRaised = !chaupalSocialState.isHandRaised;
  kcWriteAtomicPeerState(cs.roomId, myEm, { handRaised: chaupalSocialState.isHandRaised });
  syncPersistentCallStageDOM();
  showToast(chaupalSocialState.isHandRaised ? "✋ आपने बोलने के लिए हाथ उठाया" : "✋ हाथ नीचे किया");
}

function hostMuteAllParticipants() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId || !kcIsHostOrAdminForActiveCall()) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var nowTs = Date.now();
  chaupalSocialState.lastMuteAllAt = nowTs;
  var roomRef = getConfRoomRef(cs.roomId);
  if (roomRef) {
    roomRef.set({ muteAllAt: nowTs, muteAllBy: myEm }, { merge: true }).catch(function() {});
  }
  showToast("🔇 सभी अन्य प्रतिभागियों को म्यूट करने का आदेश भेजा गया");
}

function renderCallInviteDrawerContent() {
  var box = document.getElementById("kc-call-invite-drawer");
  if (!box) return;
  var cs = chaupalSocialState.activeCallSession;
  if (!cs) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  var currentMap = {};
  (cs.participants || []).forEach(function(p) {
    var em = normConfEmail(p && p.email);
    if (em && p.status !== "left" && p.status !== "declined" && p.status !== "removed") {
      currentMap[em] = p;
    }
  });

  var candidates = [];
  var seen = {};
  var addCand = function(emRaw, nmRaw) {
    var em = normConfEmail(emRaw);
    if (!em || em === myEm || seen[em]) return;
    seen[em] = true;
    candidates.push({ email: em, name: (nmRaw || em).trim(), inCall: !!currentMap[em] });
  };
  (state.poets || []).forEach(function(pt) { if (pt.ownerEmail) addCand(pt.ownerEmail, pt.name); });
  (state.admins || []).forEach(function(ad) { if (ad.ownerEmail) addCand(ad.ownerEmail, ad.name); });
  (state.socialUsers || []).forEach(function(u) { if (u.email) addCand(u.email, u.name || u.displayName); });

  var optsHtml = "<option value=\"\">— कॉल में जोड़ने के लिए सदस्य चुनें —</option>" +
    candidates.map(function(c) {
      return "<option value=\"" + esc(c.email) + "\" data-name=\"" + esc(c.name) + "\">" +
        esc(c.name + " (" + c.email + ")" + (c.inCall ? " • कॉल में" : "")) +
      "</option>";
    }).join("");

  var quickBtns = candidates.slice(0, 8).map(function(c) {
    return "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:" + (c.inCall ? "rgba(21,128,61,0.35)" : "rgba(255,255,255,0.12)") + ";\" onclick=\"inviteMemberToActiveCall(dec('" + arg(c.email) + "'), dec('" + arg(c.name) + "'))\">" +
      (c.inCall ? "✓ " : "+ ") + esc(c.name) +
    "</button>";
  }).join("");

  box.innerHTML =
    "<div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:7px;\">" +
      "<strong style=\"color:#F7DC8B; font-size:13px;\">➕ कॉन्फ्रेंस में अन्य सदस्यों को जोड़ें (रिंग भेजें)</strong>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"chaupalSocialState.isInviteDrawerOpen=false; kcSyncDrawerStates();\">✕ बंद</button>" +
    "</div>" +
    "<input type=\"search\" placeholder=\"🔍 सदस्य का नाम या शहर खोजें…\" oninput=\"kcFilterSelectOptionsInPlace('active-call-invite-select', this.value)\" style=\"width:100%; padding:7px 10px; border-radius:10px; background:#1B0509; color:#FFF9EC; border:1px solid rgba(247,220,139,0.55); font-size:12px; margin-bottom:6px; box-sizing:border-box;\" />" +
    "<div style=\"display:flex; gap:6px; margin-bottom:8px;\">" +
      "<select id=\"active-call-invite-select\" style=\"flex:1; padding:7px 9px; border-radius:10px; background:#2A0C12; color:#FFF9EC; border:1px solid #F7DC8B; font-family:inherit; font-size:12px;\">" + optsHtml + "</select>" +
      "<button type=\"button\" class=\"kc-tile-btn\" style=\"background:#C6922C; color:#24080D;\" onclick=\"inviteSelectedMemberFromDropdown()\">🔔 घंटी भेजें</button>" +
    "</div>" +
    "<div style=\"display:flex; gap:5px; flex-wrap:wrap;\">" + quickBtns + "</div>";
}

function kcGetAvatarForCallMember(email, name) {
  var em = normConfEmail(email);
  var nm = (name || "").trim();
  var found = null;
  if (em) {
    found = (state.poets || []).find(function(p) { return normConfEmail(p.ownerEmail) === em; }) ||
            (state.admins || []).find(function(a) { return normConfEmail(a.ownerEmail) === em; });
  }
  if (!found && nm) {
    found = (state.poets || []).find(function(p) { return (p.name || "").trim() === nm; }) ||
            (state.admins || []).find(function(a) { return (a.name || "").trim() === nm; });
  }
  var rawPhoto = (found && found.photo) || "";
  if (!rawPhoto && em && state.currentUser && normConfEmail(state.currentUser.email) === em && state.currentUser.photoURL) {
    rawPhoto = state.currentUser.photoURL;
  }
  return { photo: rawPhoto, init: initials(nm || em || "क") };
}

/* ---------------- 6. ZERO-BLINK PERSISTENT STAGE DOM SYNC ---------------- */
var _kcStageSyncRafPending01c = false;
function _kcSyncPersistentCallStageDOMCore() {
  var cs = chaupalSocialState.activeCallSession;
  var ov = document.getElementById("kc-persistent-call-overlay");
  if (!cs) {
    try { document.body.classList.remove("kc-native-pip-mode"); } catch (e) {}
    try { if (!window.__KC_SS_ACTIVE_ROOM_ID__ && window.KCAndroidAudio && typeof window.KCAndroidAudio.stopOngoingCall === "function") window.KCAndroidAudio.stopOngoingCall(); } catch (e) {}
    if (ov) {
      ov.classList.remove("open", "minimized");
      var gEmpty = document.getElementById("kc-call-video-grid");
      if (gEmpty) gEmpty.innerHTML = "";
    }
    return;
  }
  try {
    if (window.KCAndroidAudio && typeof window.KCAndroidAudio.startOngoingCall === "function") {
      window.KCAndroidAudio.startOngoingCall(String(cs.target || "काव्य चौपाल कॉल"), cs.type === "video");
    }
  } catch (e) {}

  ov = ensurePersistentCallOverlay();
  ov.classList.add("open");
  ov.classList.toggle("minimized", !!chaupalSocialState.isCallMinimized);

  var minBtn = document.getElementById("kc-btn-toggle-min");
  if (minBtn) minBtn.textContent = chaupalSocialState.isCallMinimized ? "⛶ बड़ा" : "🗕 छोटा";

  var titleEl = document.getElementById("kc-call-title");
  if (titleEl) titleEl.textContent = cs.target || "काव्य चौपाल कॉल";

  var netSel = document.getElementById("kc-call-net-mode");
  if (netSel && netSel.value !== (chaupalSocialState.networkMode || "auto")) {
    netSel.value = chaupalSocialState.networkMode || "auto";
  }

  var muteBtn = document.getElementById("kc-btn-mute");
  var miniMuteBtn = document.getElementById("kc-mini-mute-btn");
  if (muteBtn) {
    muteBtn.classList.toggle("muted", !!isAudioMuted);
    muteBtn.textContent = isAudioMuted ? "🔇 म्यूट" : "🎙️ माइक";
  }
  if (miniMuteBtn) {
    miniMuteBtn.classList.toggle("muted", !!isAudioMuted);
    miniMuteBtn.textContent = isAudioMuted ? "🔇" : "🎙️";
  }

  var camBtn = document.getElementById("kc-btn-cam");
  if (camBtn) {
    var vidOff = !!isVideoMuted || chaupalSocialState.networkMode === "audio_only";
    camBtn.classList.toggle("muted", vidOff);
    camBtn.textContent = vidOff ? "📷 बंद" : "📷 वीडियो";
  }

  var bkBtn = document.getElementById("kc-btn-bokeh");
  if (bkBtn) {
    var bkOn = !!window.localBokehStream;
    bkBtn.classList.toggle("active-accent", bkOn);
    bkBtn.textContent = bkOn ? "🎥 बोकेह: ON" : "🎬 बोकेह";
  }

  var scrBtn = document.getElementById("kc-btn-screen");
  if (scrBtn) {
    scrBtn.classList.toggle("active-accent", !!chaupalSocialState.isScreenSharing);
    scrBtn.textContent = chaupalSocialState.isScreenSharing ? "🛑 शेयर रोकें" : "🖥️ स्क्रीन शेयर";
  }

  var handBtn = document.getElementById("kc-btn-hand");
  if (handBtn) handBtn.classList.toggle("active-accent", !!chaupalSocialState.isHandRaised);

  var chatBtn = document.getElementById("kc-btn-chat-toggle");
  if (chatBtn) {
    var uc = chaupalSocialState.unreadCallChat || 0;
    chatBtn.textContent = uc > 0 ? ("💬 चैट (" + uc + ")") : "💬 चैट";
    chatBtn.classList.toggle("active-accent", uc > 0 || !!chaupalSocialState.isChatDrawerOpen);
  }

  var layBtn = document.getElementById("kc-btn-layout");
  if (layBtn) {
    layBtn.textContent = (chaupalSocialState.layoutMode === "speaker") ? "🎤 स्पीकर" : "⊞ ग्रिड";
  }

  var muteAllBtn = document.getElementById("kc-btn-muteall");
  if (muteAllBtn) {
    muteAllBtn.style.display = kcIsHostOrAdminForActiveCall() ? "inline-flex" : "none";
  }

  var apBanner = document.getElementById("kc-call-autoplay-banner");
  if (apBanner) apBanner.classList.toggle("show", !!chaupalSocialState.autoplayBlocked);

  renderSharedPoemStageDOM();

  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myName = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm.split("@")[0] || "मैं";

  var rawParts = kcExtractParticipantsFromRoomDoc({ participants: cs.participants || [] });
  var seenEm = {};
  var activeList = [];
  var ringingList = [];

  rawParts.forEach(function(p) {
    var pe = normConfEmail(p && p.email);
    if (!pe || seenEm[pe]) return;
    seenEm[pe] = true;
    var stVal = p.status || (pe === myEm ? "connected" : "ringing");
    if (stVal === "left" || stVal === "declined" || stVal === "removed") return;
    if (pe === myEm || stVal === "connected" || stVal === "accepted") {
      activeList.push(Object.assign({}, p, { email: pe, status: pe === myEm ? "connected" : stVal }));
    } else {
      ringingList.push(Object.assign({}, p, { email: pe, status: stVal }));
    }
  });

  if (!seenEm[myEm] && myEm) {
    activeList.unshift({ email: myEm, name: myName, status: "connected", audioMuted: isAudioMuted, videoMuted: isVideoMuted, handRaised: chaupalSocialState.isHandRaised });
  }

  var _totalCallCount = activeList.length + ringingList.length;
  var _isGroupCallUi = (_totalCallCount >= 3 || (cs.participants && cs.participants.length >= 3));
  var _leaveBtnC = document.getElementById("kc-btn-leavecall");
  var _endBtnC = document.getElementById("kc-btn-endcall");
  var _isHostAdmC = kcIsHostOrAdminForActiveCall();
  if (_leaveBtnC) _leaveBtnC.style.display = _isGroupCallUi ? "inline-flex" : "none";
  if (_endBtnC) {
    _endBtnC.style.display = (!_isGroupCallUi || _isHostAdmC) ? "inline-flex" : "none";
    _endBtnC.textContent = (_isGroupCallUi && _isHostAdmC) ? "📞 सबके लिए समाप्त" : "📞 समाप्त";
  }

  var statusPill = document.getElementById("kc-call-status-pill");
  if (statusPill) {
    var ringTxt = ringingList.length ? (" (" + activeList.length + " जुड़े, " + ringingList.length + " रिंग)") : (" (" + activeList.length + " जुड़े)");
    statusPill.textContent = (ringingList.length && activeList.length <= 1) ? ("रिंग जा रही है" + ringTxt) : ("सजीव" + ringTxt);
  }

  var ringBar = document.getElementById("kc-call-ringing-bar");
  if (ringBar) {
    if (ringingList.length) {
      ringBar.style.display = "flex";
      ringBar.innerHTML = "<span>🔔 घंटी जा रही है:</span>" + ringingList.map(function(rp) {
        return "<span style=\"display:inline-flex; align-items:center; gap:5px; padding:2px 9px; border-radius:999px; background:rgba(255,255,255,0.12); border:1px solid rgba(247,220,139,0.45);\">" +
          esc(rp.name || rp.email) +
          "<button type=\"button\" style=\"background:none; border:none; color:#FCA5A5; font-weight:800; cursor:pointer; padding:0 2px;\" title=\"कैंसिल करें\" onclick=\"removeMemberFromActiveCall(dec('" + arg(rp.email) + "'), dec('" + arg(rp.name || rp.email) + "'))\">✕</button>" +
        "</span>";
      }).join("");
    } else {
      ringBar.style.display = "none";
      ringBar.innerHTML = "";
    }
  }

  var grid = document.getElementById("kc-call-video-grid");
  if (!grid) return;

  var isNarrowMob = (typeof window.innerWidth === "number" && window.innerWidth < 600);
  var cols = activeList.length <= 1 ? "1fr" : ((activeList.length <= 4 || isNarrowMob) ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))");
  grid.style.gridTemplateColumns = cols;

  var desiredKeys = [];
  activeList.forEach(function(pt) {
    var isLoc = (pt.email === myEm);
    var pKey = isLoc ? ("local_" + safeConfPeerKey(myEm)) : safeConfPeerKey(pt.email);
    desiredKeys.push(pKey);

    var tile = document.getElementById("kc-tile-" + pKey);
    if (!tile) {
      tile = document.createElement("div");
      tile.id = "kc-tile-" + pKey;
      tile.className = "kc-video-tile" + (isLoc ? " is-local" : "");

      var vid = document.createElement("video");
      vid.id = isLoc ? "local-rtc-video" : ("remote-rtc-video-" + pKey);
      vid.playsInline = true;
      vid.autoplay = true;
      vid.muted = true;
      vid.defaultMuted = true;
      if (isLoc && !chaupalSocialState.isScreenSharing && chaupalSocialState.cameraFacingMode !== "environment") {
        vid.classList.add("mirror-cam");
      }
      tile.appendChild(vid);

      if (!isLoc) {
        var aud = document.createElement("audio");
        aud.id = "remote-rtc-audio-" + pKey;
        aud.className = "kc-tile-audio-el";
        aud.autoplay = true;
        aud.playsInline = true;
        aud.muted = false;
        tile.appendChild(aud);
      }

      var avInfo = kcGetAvatarForCallMember(pt.email, pt.name);
      var avStage = document.createElement("div");
      avStage.className = "kc-audio-avatar-stage";
      avStage.innerHTML =
        "<div class=\"kc-audio-avatar-circle\">" +
          (avInfo.photo ? "<img src=\"" + esc(avInfo.photo) + "\" alt=\"" + esc(pt.name || "") + "\" />" : esc(avInfo.init)) +
        "</div>" +
        "<div style=\"font-size:12.5px; font-weight:700; color:#F7DC8B;\">" + esc(pt.name || pt.email) + "</div>" +
        "<div class=\"kc-tile-substatus\" style=\"font-size:11px; color:#E2E8F0; opacity:0.9;\">🎙️ ऑडियो कॉल</div>";
      tile.appendChild(avStage);

      var netBadge = document.createElement("span");
      netBadge.className = "kc-tile-net-badge";
      netBadge.id = "kc-tile-net-" + pKey;
      tile.appendChild(netBadge);

      var handBadge = document.createElement("span");
      handBadge.className = "kc-tile-hand-badge";
      handBadge.id = "kc-tile-hand-" + pKey;
      handBadge.textContent = "✋ हाथ उठाया";
      tile.appendChild(handBadge);

      var actBox = document.createElement("div");
      actBox.className = "kc-tile-actions";
      var pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "kc-tile-btn";
      pinBtn.id = "kc-tile-pinbtn-" + pKey;
      pinBtn.textContent = "📌 पिन";
      pinBtn.onclick = (function(tk) { return function(ev) { ev.stopPropagation(); toggleSpotlightCallTile(tk); }; })(pKey);
      actBox.appendChild(pinBtn);

      if (!isLoc) {
        var reconBtn = document.createElement("button");
        reconBtn.type = "button";
        reconBtn.className = "kc-tile-btn";
        reconBtn.title = "कनेक्शन रीफ़्रेश करें";
        reconBtn.textContent = "↻";
        reconBtn.onclick = (function(emAddr) { return function(ev) { ev.stopPropagation(); forceReconnectPeer(emAddr); }; })(pt.email);
        actBox.appendChild(reconBtn);

        if (kcIsHostOrAdminForActiveCall()) {
          var remBtn = document.createElement("button");
          remBtn.type = "button";
          remBtn.className = "kc-tile-btn danger";
          remBtn.title = "कॉल से हटाएँ";
          remBtn.textContent = "✕";
          remBtn.onclick = (function(emAddr, nmLbl) { return function(ev) { ev.stopPropagation(); removeMemberFromActiveCall(emAddr, nmLbl); }; })(pt.email, pt.name || pt.email);
          actBox.appendChild(remBtn);
        }
      }
      tile.appendChild(actBox);

      var lbl = document.createElement("div");
      lbl.className = "kc-tile-label";
      lbl.id = "kc-tile-lbl-" + pKey;
      tile.appendChild(lbl);

      grid.appendChild(tile);
    }

    var isSpot = (chaupalSocialState.spotlightPeerKey === pKey) ||
      (chaupalSocialState.layoutMode === "speaker" && !chaupalSocialState.spotlightPeerKey && chaupalSocialState.activeSpeakerTileKey === pKey && activeList.length > 1);
    tile.classList.toggle("spotlight-peer", !!isSpot);

    var pinB = document.getElementById("kc-tile-pinbtn-" + pKey);
    if (pinB) {
      var pinnedNow = (chaupalSocialState.spotlightPeerKey === pKey);
      pinB.textContent = pinnedNow ? "📍 पिन हटाएँ" : "📌 पिन";
      pinB.classList.toggle("active-accent", pinnedNow);
    }

    var pAudMuted = isLoc ? !!isAudioMuted : !!pt.audioMuted;
    var pVidMuted = isLoc
      ? (!!isVideoMuted && !chaupalSocialState.isScreenSharing)
      : (!!pt.videoMuted || !kcShouldStreamRemoteVideo(pt.email));

    var rStream = chaupalSocialState.remoteStreams[pt.email];
    var pc = chaupalSocialState.peerConnections[pt.email];
    var _remVidDom = document.getElementById("remote-rtc-video-" + pKey);
    var hasLiveRemoteVideo = !!(rStream && rStream.getVideoTracks().some(function(t) {
      return t.readyState === "live" && t.enabled && (!t.muted || (_remVidDom && _remVidDom.videoWidth > 0));
    }));
    var hasLiveRemoteAudio = !!(rStream && rStream.getAudioTracks().some(function(t) { return t.readyState === "live" && !t.muted; }));
    var hasLocalVid = !!(localMediaStream && localMediaStream.getVideoTracks().some(function(t) { return t.readyState === "live" && t.enabled; })) || !!chaupalSocialState.isScreenSharing;

    var showAvatarOnly = isLoc ? (!hasLocalVid || pVidMuted) : (pVidMuted || !hasLiveRemoteVideo);
    tile.classList.toggle("audio-avatar-mode", !!showAvatarOnly);

    var subStEl = tile.querySelector(".kc-tile-substatus");
    var netEl = document.getElementById("kc-tile-net-" + pKey);
    if (isLoc) {
      if (netEl) netEl.textContent = chaupalSocialState.isScreenSharing ? "🖥️ स्क्रीन शेयर" : (showAvatarOnly ? "🎙️ ऑडियो" : "📷 कैमरा लाइव");
      if (subStEl) subStEl.textContent = pAudMuted ? "🔇 माइक म्यूट" : "🎙️ ऑडियो चालू";
    } else {
      var iceSt = (pc && pc.iceConnectionState) || "";
      var connSt = (pc && pc.connectionState) || "";
      var ns = chaupalSocialState.peerNetStats[pt.email] || {};
      var isPeerLive = (connSt === "connected" || iceSt === "connected" || iceSt === "completed" || hasLiveRemoteAudio || hasLiveRemoteVideo);
      if (netEl) {
        if (isPeerLive) {
          netEl.textContent = ns.rttMs ? ("🟢 " + ns.rttMs + "ms") : (hasLiveRemoteVideo ? "🟢 वीडियो लाइव" : "🟢 ऑडियो लाइव");
        } else if (iceSt === "failed" || connSt === "failed") {
          netEl.textContent = "🟠 री-कनेक्ट...";
        } else {
          netEl.textContent = "🟡 जुड़ रहा...";
        }
      }
      if (subStEl) {
        if (isPeerLive) subStEl.textContent = pAudMuted ? "🔇 म्यूट" : "🎙️ जुड़ा हुआ";
        else if (iceSt === "failed" || connSt === "failed") subStEl.textContent = "दोबारा जोड़ा जा रहा है...";
        else subStEl.textContent = "कनेक्ट हो रहा है...";
      }
    }

    var hBadge = document.getElementById("kc-tile-hand-" + pKey);
    var raised = isLoc ? !!chaupalSocialState.isHandRaised : !!pt.handRaised;
    if (hBadge) hBadge.classList.toggle("show", !!raised);

    var lblEl = document.getElementById("kc-tile-lbl-" + pKey);
    if (lblEl) {
      lblEl.textContent = (pt.name || pt.email) + (isLoc ? " (आप)" : "") + (pAudMuted ? " 🔇" : " 🎙️");
    }
  });

  Array.prototype.slice.call(grid.children).forEach(function(ch) {
    var k = (ch.id || "").replace(/^kc-tile-/, "");
    if (desiredKeys.indexOf(k) === -1) grid.removeChild(ch);
  });
  try { grid.classList.toggle("has-remote-peer", !!grid.querySelector(".kc-video-tile:not(.is-local)")); } catch (e) {}

  attachMediaStreamsToStage();
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("callStage:synced");
}
function syncPersistentCallStageDOM() {
  if (_kcStageSyncRafPending01c) return;
  _kcStageSyncRafPending01c = true;
  var run = function() {
    _kcStageSyncRafPending01c = false;
    try { _kcSyncPersistentCallStageDOMCore(); } catch (e) {}
  };
  if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(run);
  else setTimeout(run, 16);
}

function attachMediaStreamsToStage() {
  var locEl = document.getElementById("local-rtc-video");
  var activeLocStream = (chaupalSocialState.isScreenSharing && localScreenStream) ? localScreenStream : (window.localBokehStream || localMediaStream);
  if (locEl && activeLocStream) {
    locEl.muted = true;
    locEl.defaultMuted = true;
    locEl.volume = 0;
    locEl.playsInline = true;
    if (locEl.srcObject !== activeLocStream) {
      locEl.srcObject = activeLocStream;
    }
    if (!chaupalSocialState.isScreenSharing && chaupalSocialState.cameraFacingMode !== "environment") {
      locEl.classList.add("mirror-cam");
    } else {
      locEl.classList.remove("mirror-cam");
    }
    if (locEl.paused) locEl.play().catch(function() {});
  }
  if (localMediaStream) kcRegisterLocalVad(localMediaStream);

  Object.keys(chaupalSocialState.remoteStreams || {}).forEach(function(peerEm) {
    var rStream = chaupalSocialState.remoteStreams[peerEm];
    if (!rStream) return;
    var pKey = safeConfPeerKey(peerEm);
    var vTracks = rStream.getVideoTracks().filter(function(t) { return t && t.readyState === "live"; });
    var aTracks = rStream.getAudioTracks().filter(function(t) { return t && t.readyState === "live"; });

    var remEl = document.getElementById("remote-rtc-video-" + pKey);
    if (remEl && vTracks.length) {
      remEl.muted = true;
      remEl.defaultMuted = true;
      remEl.volume = 0;
      remEl.playsInline = true;
      var curVId = remEl.getAttribute("data-vtrack-id") || "";
      var boundEnded = false;
      try {
        var bTrs = remEl.srcObject && remEl.srcObject.getVideoTracks ? remEl.srcObject.getVideoTracks() : [];
        if (bTrs.length && bTrs[0].readyState !== "live") boundEnded = true;
      } catch (eB) {}
      if (!remEl.srcObject || curVId !== vTracks[0].id || boundEnded) {
        remEl.setAttribute("data-vtrack-id", vTracks[0].id);
        remEl.srcObject = new MediaStream([vTracks[0]]);
      }
      if (remEl.paused) remEl.play().catch(function() {});
    }

    var audEl = document.getElementById("remote-rtc-audio-" + pKey);
    if (audEl && aTracks.length) {
      var aTr = aTracks[0];
      var curAId = audEl.getAttribute("data-atrack-id") || "";
      if (!audEl.srcObject || curAId !== aTr.id) {
        audEl.setAttribute("data-atrack-id", aTr.id);
        audEl.srcObject = new MediaStream([aTr]);
      }
      audEl.playsInline = true;
      audEl.muted = false;
      audEl.volume = 1.0;
      if (audEl.paused) {
        var ap = audEl.play();
        if (ap && ap.then) {
          ap.then(function() {
            chaupalSocialState.autoplayBlocked = false;
            var bOk = document.getElementById("kc-call-autoplay-banner");
            if (bOk) bOk.classList.remove("show");
          }).catch(function() {
            chaupalSocialState.autoplayBlocked = true;
            var b = document.getElementById("kc-call-autoplay-banner");
            if (b) b.classList.add("show");
          });
        }
      }
    }
  });
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("callStage:mediaAttached");
}

/* ---------------- 7. LOCAL MEDIA, CAMERA FLIP, SCREEN SHARE & ADAPTIVE BITRATE ---------------- */
function kcGetVideoConstraintsForMode(facing) {
  var peerCount = Object.keys(chaupalSocialState.peerConnections || {}).length + 1;
  var mode = chaupalSocialState.networkMode || "auto";
  if (mode === "uhd" && peerCount <= 2) {
    return { facingMode: facing || "user", width: { ideal: 1280, max: 1920 }, height: { ideal: 720, max: 1080 }, frameRate: { ideal: 24, max: 30 } };
  }
  if (mode === "low_data" || peerCount >= 4) {
    return { facingMode: facing || "user", width: { ideal: 480, max: 640 }, height: { ideal: 360, max: 480 }, frameRate: { ideal: 15, max: 20 } };
  }
  return { facingMode: facing || "user", width: { ideal: 640, max: 1280 }, height: { ideal: 480, max: 720 }, frameRate: { ideal: 20, max: 24 } };
}

async function setupLocalMedia(callType, facingOverride) {
  var desiredFacing = facingOverride || chaupalSocialState.cameraFacingMode || "user";
  var wantVideo = (callType === "video" && chaupalSocialState.networkMode !== "audio_only");
  try {
    if (!facingOverride && localMediaStream && localMediaStream.active) {
      var hasAudio = localMediaStream.getAudioTracks().some(function(t) { return t.readyState === "live"; });
      var hasVid = localMediaStream.getVideoTracks().some(function(t) { return t.readyState === "live"; });
      if (hasAudio && (!wantVideo || hasVid)) return localMediaStream;
    }

    var audioConstraints = {
      echoCancellation: { ideal: true },
      noiseSuppression: { ideal: true },
      autoGainControl: { ideal: true },
      channelCount: { ideal: 1 }
    };
    var fallbackAudioConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    };

    var freshStream = null;
    try {
      freshStream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video: wantVideo ? kcGetVideoConstraintsForMode(desiredFacing) : false
      });
    } catch (camErr) {
      if (wantVideo) {
        try {
          freshStream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
        } catch (audErr) {
          freshStream = await navigator.mediaDevices.getUserMedia({ audio: fallbackAudioConstraints, video: false });
        }
        isVideoMuted = true;
        showToast("📷 कैमरा उपलब्ध नहीं — ऑडियो मोड में कॉल चालू है 🎙️");
      } else {
        try {
          freshStream = await navigator.mediaDevices.getUserMedia({ audio: fallbackAudioConstraints, video: false });
        } catch (audErr2) {
          throw camErr;
        }
      }
    }
    // v26.05 FIX: Re-assert Android MODE_IN_COMMUNICATION + speaker routing AFTER getUserMedia initializes WebView audio
    try {
      if (typeof kcEnterNativeCallAudio === "function") {
        var wantSpk = (callType === "video") ? true : !!_kcCallSpeakerOn;
        kcEnterNativeCallAudio(wantSpk);
        setTimeout(function() {
          try { if (chaupalSocialState && chaupalSocialState.activeCallSession) kcEnterNativeCallAudio(!!_kcCallSpeakerOn); } catch (e) {}
        }, 350);
      }
    } catch (e) {}

    var oldStream = localMediaStream;
    if (typeof window.kcStopCallPortraitBokeh === "function") { try { window.kcStopCallPortraitBokeh(true); } catch (eBkSm) {} }
    localMediaStream = freshStream;

    localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });
    localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = !isVideoMuted; });

    if (oldStream && oldStream !== freshStream) {
      setTimeout(function() {
        try { oldStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      }, 300);
    }

    kcRegisterLocalVad(localMediaStream);
    attachMediaStreamsToStage();

    var cs = chaupalSocialState.activeCallSession;
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      if (pc && pc.signalingState !== "closed") {
        var beforeCnt = pc.getSenders ? pc.getSenders().filter(function(s) { return !!s.track; }).length : 0;
        attachAllLocalTracksToPeer(pc, pe);
        var afterCnt = pc.getSenders ? pc.getSenders().filter(function(s) { return !!s.track; }).length : 0;
        if ((facingOverride || afterCnt > beforeCnt) && cs && cs.roomId) {
          kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
        }
      }
    });

    return localMediaStream;
  } catch (err) {
    showToast("माइक/कैमरा अनुमति दें या ब्राउज़र सेटिंग जांचें");
    return null;
  }
}

var _kcCallFlipBusy = false;
async function flipCallCameraFacing() {
  if (_kcCallFlipBusy) return;
  if (!localMediaStream) { showToast("कैमरा अभी सक्रिय नहीं है"); return; }
  if (chaupalSocialState.isScreenSharing) {
    showToast("स्क्रीन शेयर बंद करके कैमरा फ़्लिप करें");
    return;
  }
  if (typeof window.kcStopCallPortraitBokeh === "function") { try { window.kcStopCallPortraitBokeh(true); } catch (eBkFl) {} }
  _kcCallFlipBusy = true;
  var prevFacing = chaupalSocialState.cameraFacingMode || "user";
  var nextFacing = (prevFacing === "environment") ? "user" : "environment";
  var cs = chaupalSocialState.activeCallSession;
  try {
    // STEP 1: Release ONLY old video track(s) FIRST while keeping live microphone audio 100% uninterrupted!
    var oldVidTracks = localMediaStream.getVideoTracks ? localMediaStream.getVideoTracks().slice() : [];
    oldVidTracks.forEach(function(vt) {
      try { vt.stop(); } catch (e) {}
      try { localMediaStream.removeTrack(vt); } catch (e) {}
    });
    await new Promise(function(res) { setTimeout(res, 90); });

    // STEP 2: Acquire ONLY the new camera video track (never touch/re-acquire microphone audio!)
    var newVidStream = null;
    var vidAttempts = [
      { video: kcGetVideoConstraintsForMode(nextFacing), audio: false },
      { video: { facingMode: { ideal: nextFacing }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } }, audio: false },
      { video: { facingMode: nextFacing }, audio: false },
      { video: { facingMode: prevFacing }, audio: false },
      { video: true, audio: false }
    ];
    for (var ai = 0; ai < vidAttempts.length; ai++) {
      try {
        newVidStream = await navigator.mediaDevices.getUserMedia(vidAttempts[ai]);
        if (newVidStream && newVidStream.getVideoTracks && newVidStream.getVideoTracks().length) {
          if (ai === 3) nextFacing = prevFacing;
          break;
        }
      } catch (eTry) {}
    }
    var newVidTrack = (newVidStream && newVidStream.getVideoTracks) ? newVidStream.getVideoTracks()[0] : null;
    if (!newVidTrack) {
      showToast("⚠️ दूसरा कैमरा खुल नहीं सका — कृपया पुनः प्रयास करें");
      return;
    }

    chaupalSocialState.cameraFacingMode = nextFacing;
    isVideoMuted = false;
    newVidTrack.enabled = true;
    localMediaStream.addTrack(newVidTrack);

    // STEP 3: Seamlessly swap ONLY the video sender track across ALL conference peers (ZERO audio drop, ZERO SDP glare!)
    var swapJobs = [];
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pc = chaupalSocialState.peerConnections[pe];
      if (!pc || pc.signalingState === "closed") return;
      var senders = pc.getSenders ? pc.getSenders() : [];
      var vidSender = senders.find(function(s) { return s.track && s.track.kind === "video"; })
        || (pc.getTransceivers ? (pc.getTransceivers().find(function(tr) { return tr && tr.sender && tr.receiver && tr.receiver.track && tr.receiver.track.kind === "video"; }) || {}).sender : null);
      if (vidSender && typeof vidSender.replaceTrack === "function") {
        swapJobs.push(
          vidSender.replaceTrack(newVidTrack).then(function() {
            if (typeof window.tuneRtpSenders === "function") window.tuneRtpSenders(pc, pe);
          }).catch(function() {
            attachAllLocalTracksToPeer(pc, pe);
            if (cs && cs.roomId) kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
          })
        );
      } else {
        attachAllLocalTracksToPeer(pc, pe);
        if (cs && cs.roomId) kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
      }
    });
    if (swapJobs.length) await Promise.all(swapJobs);

    // STEP 4: Re-bind local video element cleanly with fresh srcObject & correct mirror state
    var locEl = document.getElementById("local-rtc-video");
    if (locEl) {
      locEl.srcObject = null;
      locEl.srcObject = localMediaStream;
      locEl.classList.toggle("mirror-cam", nextFacing !== "environment");
      locEl.play().catch(function() {});
    }
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
    if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: false });
    attachMediaStreamsToStage();
    syncPersistentCallStageDOM();
    showToast(nextFacing === "environment" ? "📷 बैक कैमरा चालू (सभी को दिख रहा है) ✓" : "🤳 फ्रंट कैमरा चालू ✓");
  } catch (flipErr) {
    showToast("⚠️ कैमरा पलटने में त्रुटि — कृपया पुनः प्रयास करें");
  } finally {
    _kcCallFlipBusy = false;
  }
}

/* [v217 ZERO-OVERWRITE]: Retired legacy toggleCallScreenShare() — single canonical owner: 12-rtc-calling-screenshare.js */

async function setLiveCallNetworkMode(modeVal) {
  chaupalSocialState.networkMode = modeVal || "auto";
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  if (modeVal === "audio_only") {
    isVideoMuted = true;
    if (typeof window.kcStopCallPortraitBokeh === "function") { try { window.kcStopCallPortraitBokeh(true); } catch (eBkA) {} }
    if (localMediaStream) localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = false; });
    if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: true });
    showToast("🎙️ केवल ऑडियो मोड — कम डेटा में स्पष्ट आवाज़");
  } else if (cs && cs.type === "video" && !chaupalSocialState.isScreenSharing) {
    isVideoMuted = false;
    var hasLiveLocVid = !!(localMediaStream && localMediaStream.getVideoTracks().some(function(t) { return t.readyState === "live"; }));
    if (!hasLiveLocVid) {
      await setupLocalMedia("video");
      Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(peN) {
        var pcN = chaupalSocialState.peerConnections[peN];
        if (!pcN || pcN.signalingState === "closed") return;
        var hadVN = !!(pcN.getSenders && pcN.getSenders().some(function(s) { return s && s.track && s.track.kind === "video"; }));
        attachAllLocalTracksToPeer(pcN, peN);
        if (!hadVN && cs && cs.roomId) kcRequestOrSendPairOffer(cs.roomId, peN, false, false);
      });
    } else localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = true; });
    if (cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: false });
    showToast(modeVal === "uhd" ? "💎 हाई-HD वीडियो मोड" : (modeVal === "low_data" ? "📶 कम डेटा मोड सक्रिय" : "⚡ ऑटो HD मोड सक्रिय"));
  }

  Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
    tuneRtpSenders(chaupalSocialState.peerConnections[pe], pe);
  });
  syncPersistentCallStageDOM();
}

/* [v217 ZERO-OVERWRITE]: Retired legacy tuneRtpSenders() — single canonical owner: 12-rtc-calling-screenshare.js */

/* ---------------- 8. KC-RTC NEXUS ZERO-COLLISION MULTI-PARTY MESH ENGINE ---------------- */
function closeSinglePeerConnection(peerEm) {
  var pe = normConfEmail(peerEm);
  if (!pe) return;
  var mObj = chaupalSocialState.peerMeta[pe];
  if (mObj) {
    if (mObj.candFlushTimer) { clearTimeout(mObj.candFlushTimer); mObj.candFlushTimer = null; }
    if (mObj.disconnectTimer) { clearTimeout(mObj.disconnectTimer); mObj.disconnectTimer = null; }
    if (mObj.connectGraceTimer) { clearTimeout(mObj.connectGraceTimer); mObj.connectGraceTimer = null; }
  }
  if (chaupalSocialState.pairUnsubs[pe]) {
    try { chaupalSocialState.pairUnsubs[pe](); } catch (e) {}
    delete chaupalSocialState.pairUnsubs[pe];
  }
  var pc = chaupalSocialState.peerConnections[pe];
  if (pc) {
    try { pc.ontrack = null; pc.onicecandidate = null; pc.oniceconnectionstatechange = null; pc.onconnectionstatechange = null; pc.close(); } catch (e) {}
    delete chaupalSocialState.peerConnections[pe];
  }
  delete chaupalSocialState.peerMeta[pe];
  delete chaupalSocialState.remoteStreams[pe];
  delete chaupalSocialState.peerNetStats[pe];
  delete chaupalSocialState.peerSpeaking[pe];
}

function attachAllLocalTracksToPeer(pc, peerEm) {
  if (!pc || pc.signalingState === "closed" || !localMediaStream) return;
  var senders = pc.getSenders ? pc.getSenders() : [];
  var _bkLocTr = (window.localBokehStream && window.localBokehStream.getVideoTracks) ? window.localBokehStream.getVideoTracks()[0] : null;
  var vidTrack = (chaupalSocialState.isScreenSharing && localScreenStream)
    ? localScreenStream.getVideoTracks()[0]
    : ((_bkLocTr && _bkLocTr.readyState === "live") ? _bkLocTr : localMediaStream.getVideoTracks()[0]);
  var audTrack = localMediaStream.getAudioTracks()[0];
  var tracks = [audTrack, vidTrack].filter(Boolean);

  var addedNewKind = false;
  tracks.forEach(function(tr) {
    var existingSender = senders.find(function(s) { return s.track && s.track.kind === tr.kind; });
    if (existingSender) {
      if (existingSender.track !== tr && existingSender.replaceTrack) {
        existingSender.replaceTrack(tr).catch(function() {});
      }
    } else {
      try {
        var st = (tr === vidTrack && chaupalSocialState.isScreenSharing && localScreenStream) ? localScreenStream : ((tr === vidTrack && window.localBokehStream) ? window.localBokehStream : localMediaStream);
        pc.addTrack(tr, st);
        addedNewKind = true;
      } catch (e) {}
    }
  });
  tuneRtpSenders(pc, peerEm);
  if (addedNewKind && pc.signalingState === "stable" && chaupalSocialState.activeCallSession && chaupalSocialState.activeCallSession.roomId && typeof window.kcRequestOrSendPairOffer === "function") {
    var _mRef = chaupalSocialState.peerMeta && chaupalSocialState.peerMeta[peerEm];
    if (_mRef && !_mRef.offerInFlight && (_mRef.appliedOfferId || _mRef.appliedAnswerForId)) {
      // [v115/v116] Clean in-place SDP renegotiation (skip if offer already in flight -> zero duplicate SDP!)
      window.kcRequestOrSendPairOffer(chaupalSocialState.activeCallSession.roomId, peerEm, false, false);
    }
  }
}

function kcQueueOutgoingIceCandidate(roomId, peerEm, candJson) {
  var m = chaupalSocialState.peerMeta[peerEm];
  if (!m || !candJson) return;
  m.pendingOutCands.push(candJson);
  var flushNow = function() {
    m.candFlushTimer = null;
    if (!m.pendingOutCands.length) return;
    var batch = m.pendingOutCands.splice(0, m.pendingOutCands.length);
    var roomRef = getConfRoomRef(roomId);
    if (!roomRef) return;
    var pairRef = roomRef.collection("pairs").doc(m.pairId);
    var fieldName = m.isOfferer ? "candsFromOfferer" : "candsFromAnswerer";
    var mapPatch = {};
    batch.forEach(function(cj) {
      m.outCandSeq = (m.outCandSeq || 0) + 1;
      var tag = (m.currentOfferId || "o").replace(/[^a-zA-Z0-9_]/g, "");
      mapPatch["c_" + tag + "_" + m.outCandSeq] = cj;
    });
    var docPatch = {};
    docPatch[fieldName] = mapPatch;
    pairRef.set(docPatch, { merge: true }).catch(function() {});
  };
  // [v122 ICE BATCHING]: Bundle ICE candidates into 1-2 writes per peer instead of 12+ writes!
  if (m.candFlushTimer) return;
  m.candFlushTimer = setTimeout(flushNow, (m.outCandSeq || 0) === 0 ? 180 : 450);
}

/* Serialized Offer creation per peer so concurrent triggers never race or drop tracks */
async function kcSendPairOffer(roomId, peerEm, iceRestartFlag, clearPairDoc) {
  var pc = chaupalSocialState.peerConnections[peerEm];
  var m = chaupalSocialState.peerMeta[peerEm];
  var roomRef = getConfRoomRef(roomId);
  if (!pc || !m || !roomRef || !m.isOfferer || pc.signalingState === "closed") return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");

  m.sigQueue = m.sigQueue.then(async function() {
    if (!pc || !m || pc.signalingState === "closed" || chaupalSocialState.peerConnections[peerEm] !== pc) return;
    if (m.offerInFlight) return;
    m.offerInFlight = true;
    m.lastAttemptAt = Date.now();
    try {
      attachAllLocalTracksToPeer(pc, peerEm);
      if (pc.signalingState !== "stable") {
        try { await pc.setLocalDescription({ type: "rollback" }); } catch (e) {}
      }
      var newOfferId = "off_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
      m.currentOfferId = newOfferId;

      var pairRef = roomRef.collection("pairs").doc(m.pairId);
      if (clearPairDoc) {
        m.pendingOutCands = [];
        m.appliedCandKeys = {};
        await pairRef.set({
          answer: null,
          candsFromOfferer: {},
          candsFromAnswerer: {},
          resetAt: Date.now()
        }).catch(function() {});
      }

      var offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
        iceRestart: !!iceRestartFlag
      });
      offer.sdp = kcOptimizeSdpForVoice(offer.sdp);
      await pc.setLocalDescription(offer);
      tuneRtpSenders(pc, peerEm);

      var offerObj = {
        id: newOfferId,
        fromEmail: myEm,
        sessionId: MY_CALL_SESSION_ID,
        type: pc.localDescription.type,
        sdp: pc.localDescription.sdp,
        at: Date.now()
      };
      await pairRef.set({ offer: offerObj, answer: null }, { merge: true });
    } catch (e) {
    } finally {
      m.offerInFlight = false;
    }
  });
  return m.sigQueue;
}

function kcRequestOrSendPairOffer(roomId, peerEm, iceRestartFlag, fullResetFlag) {
  var m = chaupalSocialState.peerMeta[peerEm];
  if (!m) return;
  if (m.isOfferer) {
    kcSendPairOffer(roomId, peerEm, !!iceRestartFlag, !!fullResetFlag);
  } else {
    var roomRef = getConfRoomRef(roomId);
    if (roomRef) {
      m.lastAttemptAt = Date.now();
      var patch = { renegReqAt: Date.now(), renegFromSession: MY_CALL_SESSION_ID };
      if (fullResetFlag) patch.fullResetReqAt = Date.now();
      roomRef.collection("pairs").doc(m.pairId).set(patch, { merge: true }).catch(function() {});
    }
  }
}

function createOrGetPerfectPeer(roomId, peerEmail, peerName, remoteSessionId, forceFreshBuild, clearPairOnOffer, carryRetryCount) {
  var peerEm = normConfEmail(peerEmail);
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!roomId || !peerEm || !myEm || peerEm === myEm) return null;

  var existing = chaupalSocialState.peerConnections[peerEm];
  var meta = chaupalSocialState.peerMeta[peerEm];

  if (existing && (forceFreshBuild || (remoteSessionId && meta && meta.remoteSessionId && meta.remoteSessionId !== remoteSessionId))) {
    closeSinglePeerConnection(peerEm);
    existing = null;
  }

  if (existing && existing.signalingState !== "closed") {
    if (remoteSessionId && meta) meta.remoteSessionId = remoteSessionId;
    if (peerName && meta) meta.name = peerName;
    attachAllLocalTracksToPeer(existing, peerEm);
    return existing;
  }

  var isOfferer = (myEm > peerEm);
  var pairId = getPairDocId(myEm, peerEm);
  var pc = new RTCPeerConnection(getRtcIceConfig());

  var mObj = {
    isOfferer: isOfferer,
    pairId: pairId,
    offerInFlight: false,
    currentOfferId: "",
    appliedOfferId: "",
    appliedAnswerForId: "",
    lastRenegHandled: Date.now() - 1000,
    lastFullResetHandled: Date.now() - 1000,
    remoteSessionId: remoteSessionId || "",
    name: peerName || peerEm,
    createdAt: Date.now(),
    lastAttemptAt: Date.now(),
    iceRetryCount: Math.max(0, Number(carryRetryCount || 0)),
    pendingOutCands: [],
    candFlushTimer: null,
    outCandSeq: 0,
    appliedCandKeys: {},
    queuedInCands: [],
    sigQueue: Promise.resolve(),
    disconnectTimer: null,
    connectGraceTimer: null,
    lastPacketsLost: 0,
    lastPacketsRecv: 0
  };

  chaupalSocialState.peerConnections[peerEm] = pc;
  chaupalSocialState.peerMeta[peerEm] = mObj;
  rtcPeerConn = pc;

  var rStream = new MediaStream();
  chaupalSocialState.remoteStreams[peerEm] = rStream;
  remoteMediaStream = rStream;

  attachAllLocalTracksToPeer(pc, peerEm);

  // Fast 4.5s connect acceleration check if peer stalls during ICE gathering/negotiation
  mObj.connectGraceTimer = setTimeout(function() {
    if (!chaupalSocialState.activeCallSession || pc.signalingState === "closed") return;
    var ok = (pc.connectionState === "connected" || pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed");
    if (!ok) {
      kcRequestOrSendPairOffer(roomId, peerEm, true, false);
    }
  }, 4500);

  pc.ontrack = function(event) {
    var streamToUse = (event.streams && event.streams[0]) || null;
    var addTrackSafe = function(tr) {
      if (!tr) return;
      rStream.getTracks().forEach(function(oldT) {
        if (oldT.kind === tr.kind && oldT.id !== tr.id) {
          try { rStream.removeTrack(oldT); } catch (e) {}
        }
      });
      if (!rStream.getTracks().some(function(x) { return x.id === tr.id; })) {
        rStream.addTrack(tr);
      }
      tr.onunmute = function() {
        attachMediaStreamsToStage();
        syncPersistentCallStageDOM();
      };
      tr.onmute = function() { syncPersistentCallStageDOM(); };
    };
    if (streamToUse) streamToUse.getTracks().forEach(addTrackSafe);
    else if (event.track) addTrackSafe(event.track);

    chaupalSocialState.remoteStreams[peerEm] = rStream;
    chaupalSocialState.peerStatuses[peerEm] = "connected";
    if (chaupalSocialState.activeCallSession) chaupalSocialState.activeCallSession.status = "connected";
    stopOutgoingRingbackSynth();
    attachMediaStreamsToStage();
    syncPersistentCallStageDOM();
  };

  pc.onicecandidate = function(event) {
    if (event.candidate) {
      kcQueueOutgoingIceCandidate(roomId, peerEm, event.candidate.toJSON());
    }
  };

  pc.oniceconnectionstatechange = function() {
    if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
      mObj.iceRetryCount = 0;
      if (mObj.disconnectTimer) { clearTimeout(mObj.disconnectTimer); mObj.disconnectTimer = null; }
      if (mObj.connectGraceTimer) { clearTimeout(mObj.connectGraceTimer); mObj.connectGraceTimer = null; }
      chaupalSocialState.peerStatuses[peerEm] = "connected";
      stopOutgoingRingbackSynth();
      attachMediaStreamsToStage();
      syncPersistentCallStageDOM();
      return;
    }
    if (pc.iceConnectionState === "failed") {
      kcRecoverPeerConnection(roomId, peerEm);
    } else if (pc.iceConnectionState === "disconnected") {
      if (mObj.disconnectTimer) clearTimeout(mObj.disconnectTimer);
      mObj.disconnectTimer = setTimeout(function() {
        if (pc.iceConnectionState === "disconnected" || pc.iceConnectionState === "failed") {
          kcRecoverPeerConnection(roomId, peerEm);
        }
      }, 2500);
    }
    syncPersistentCallStageDOM();
  };

  pc.onconnectionstatechange = function() {
    if (pc.connectionState === "connected") {
      mObj.iceRetryCount = 0;
      if (mObj.connectGraceTimer) { clearTimeout(mObj.connectGraceTimer); mObj.connectGraceTimer = null; }
      chaupalSocialState.peerStatuses[peerEm] = "connected";
      if (chaupalSocialState.activeCallSession) chaupalSocialState.activeCallSession.status = "connected";
      stopOutgoingRingbackSynth();
      attachMediaStreamsToStage();
    } else if (pc.connectionState === "failed") {
      kcRecoverPeerConnection(roomId, peerEm);
    }
    syncPersistentCallStageDOM();
  };

  var roomRef = getConfRoomRef(roomId);
  if (roomRef) {
    var pairRef = roomRef.collection("pairs").doc(pairId);
    if (chaupalSocialState.pairUnsubs[peerEm]) {
      try { chaupalSocialState.pairUnsubs[peerEm](); } catch (e) {}
    }
    chaupalSocialState.pairUnsubs[peerEm] = pairRef.onSnapshot(function(snap) {
      if (!snap.exists || pc.signalingState === "closed") return;
      var pd = snap.data() || {};
      mObj.sigQueue = mObj.sigQueue.then(async function() {
        if (pc.signalingState === "closed" || chaupalSocialState.peerConnections[peerEm] !== pc) return;
        try {
          if (mObj.isOfferer) {
            var ans = pd.answer;
            var ansTargetId = ans && (ans.forOfferId || String(ans.forSeq || ""));
            if (ans && ans.sdp && ansTargetId && ansTargetId === mObj.currentOfferId && mObj.appliedAnswerForId !== ansTargetId) {
              if (pc.signalingState === "have-local-offer") {
                mObj.appliedAnswerForId = ansTargetId;
                await pc.setRemoteDescription(new RTCSessionDescription({ type: "answer", sdp: ans.sdp }));
                while (mObj.queuedInCands.length) {
                  var qc = mObj.queuedInCands.shift();
                  try { await pc.addIceCandidate(new RTCIceCandidate(qc)); } catch (e) {}
                }
                attachMediaStreamsToStage();
                syncPersistentCallStageDOM();
              }
            }
            if (pd.fullResetReqAt && Number(pd.fullResetReqAt) > Number(mObj.lastFullResetHandled || 0)) {
              mObj.lastFullResetHandled = Number(pd.fullResetReqAt);
              mObj.lastRenegHandled = Math.max(Number(mObj.lastRenegHandled || 0), Number(pd.renegReqAt || 0));
              createOrGetPerfectPeer(roomId, peerEm, mObj.name, mObj.remoteSessionId, true, true);
              return;
            }
            if (pd.renegReqAt && Number(pd.renegReqAt) > Number(mObj.lastRenegHandled || 0)) {
              mObj.lastRenegHandled = Number(pd.renegReqAt);
              // [v115 CRITICAL DEADLOCK FIX]: NEVER `await kcSendPairOffer` inside `mObj.sigQueue.then(...)` — kcSendPairOffer chains onto mObj.sigQueue itself!
              kcSendPairOffer(roomId, peerEm, true, false);
            }
            var remCandsA = pd.candsFromAnswerer || {};
            var keysA = Object.keys(remCandsA);
            for (var ia = 0; ia < keysA.length; ia++) {
              var ckA = keysA[ia];
              if (mObj.appliedCandKeys[ckA]) continue;
              mObj.appliedCandKeys[ckA] = true;
              var entryA = remCandsA[ckA];
              var cjA = (entryA && entryA.c) ? entryA.c : entryA;
              if (!cjA) continue;
              if (pc.remoteDescription && pc.remoteDescription.type) {
                try { await pc.addIceCandidate(new RTCIceCandidate(cjA)); } catch (e) {}
              } else {
                mObj.queuedInCands.push(cjA);
              }
            }
          } else {
            var off = pd.offer;
            var offId = off && (off.id || String(off.seq || ""));
            if (off && off.sdp && offId && offId !== mObj.appliedOfferId) {
              mObj.appliedOfferId = offId;
              mObj.currentOfferId = offId;
              mObj.lastAttemptAt = Date.now();
              if (pc.signalingState !== "stable") {
                try { await pc.setLocalDescription({ type: "rollback" }); } catch (e) {}
              }
              await pc.setRemoteDescription(new RTCSessionDescription({ type: "offer", sdp: off.sdp }));
              attachAllLocalTracksToPeer(pc, peerEm);
              var answer = await pc.createAnswer();
              answer.sdp = kcOptimizeSdpForVoice(answer.sdp);
              await pc.setLocalDescription(answer);
              tuneRtpSenders(pc, peerEm);

              await pairRef.set({
                answer: {
                  forOfferId: offId,
                  fromEmail: myEm,
                  sessionId: MY_CALL_SESSION_ID,
                  type: pc.localDescription.type,
                  sdp: pc.localDescription.sdp,
                  at: Date.now()
                }
              }, { merge: true });

              while (mObj.queuedInCands.length) {
                var qc2 = mObj.queuedInCands.shift();
                try { await pc.addIceCandidate(new RTCIceCandidate(qc2)); } catch (e) {}
              }
            }
            var remCandsO = pd.candsFromOfferer || {};
            var keysO = Object.keys(remCandsO);
            for (var io = 0; io < keysO.length; io++) {
              var ckO = keysO[io];
              if (mObj.appliedCandKeys[ckO]) continue;
              mObj.appliedCandKeys[ckO] = true;
              var entryO = remCandsO[ckO];
              var cjO = (entryO && entryO.c) ? entryO.c : entryO;
              if (!cjO) continue;
              if (pc.remoteDescription && pc.remoteDescription.type) {
                try { await pc.addIceCandidate(new RTCIceCandidate(cjO)); } catch (e) {}
              } else {
                mObj.queuedInCands.push(cjO);
              }
            }
          }
        } catch (e) {}
      });
    });

    if (mObj.isOfferer) {
      kcSendPairOffer(roomId, peerEm, false, !!clearPairOnOffer);
    }
  }

  return pc;
}

function kcRecoverPeerConnection(roomId, peerEm) {
  var mObj = chaupalSocialState.peerMeta[peerEm];
  var pc = chaupalSocialState.peerConnections[peerEm];
  if (!mObj || !pc || !chaupalSocialState.activeCallSession) return;
  if (mObj.iceRetryCount >= 10) return;
  mObj.iceRetryCount += 1;
  mObj.lastAttemptAt = Date.now();

  if (mObj.iceRetryCount === 2 || mObj.iceRetryCount === 5 || mObj.iceRetryCount === 8) {
    var savedName = mObj.name;
    var savedSid = mObj.remoteSessionId;
    var wasOfferer = mObj.isOfferer;
    var savedRetries = mObj.iceRetryCount;
    var freshPc = createOrGetPerfectPeer(roomId, peerEm, savedName, savedSid, true, wasOfferer, savedRetries);
    if (freshPc && !wasOfferer) {
      kcRequestOrSendPairOffer(roomId, peerEm, true, true);
    }
    return;
  }

  try { if (pc.restartIce) pc.restartIce(); } catch (e) {}
  kcRequestOrSendPairOffer(roomId, peerEm, true, false);
}

function forceReconnectPeer(peerEmail) {
  var cs = chaupalSocialState.activeCallSession;
  var pe = normConfEmail(peerEmail);
  if (!cs || !cs.roomId || !pe) return;
  var meta = chaupalSocialState.peerMeta[pe];
  var savedName = (meta && meta.name) || pe;
  var savedSid = (meta && meta.remoteSessionId) || "";
  var wasOfferer = !!(meta ? meta.isOfferer : (normConfEmail(state.currentUser && state.currentUser.email) > pe));
  closeSinglePeerConnection(pe);
  var pc = createOrGetPerfectPeer(cs.roomId, pe, savedName, savedSid, true, wasOfferer);
  if (pc && !wasOfferer) {
    kcRequestOrSendPairOffer(cs.roomId, pe, true, true);
  }
  syncPersistentCallStageDOM();
  showToast("↻ " + savedName + " का कनेक्शन रीफ़्रेश किया जा रहा है...");
}

/* ---------------- 9. ROOM SIGNALS, WATCHDOG & INCOMING CALLS ---------------- */
function subscribeConfRoomSignals(roomId, myEmail) {
  var myEm = normConfEmail(myEmail);
  var roomRef = getConfRoomRef(roomId);
  if (!roomRef || !myEm) return;

  if (calleeCandidatesUnsub) { try { calleeCandidatesUnsub(); } catch (e) {} calleeCandidatesUnsub = null; }
  if (callChatUnsub) { try { callChatUnsub(); } catch (e) {} callChatUnsub = null; }
  if (callReactUnsub) { try { callReactUnsub(); } catch (e) {} callReactUnsub = null; }

  var joinFloorTs = (chaupalSocialState.callJoinedAt || Date.now()) - 15000;

  calleeCandidatesUnsub = roomRef.onSnapshot(function(snap) {
    var d = snap.data();
    if (!d) return;
    if (d.status === "ended" || d.status === "declined") {
      showToast(d.status === "declined" ? "📵 कॉल अस्वीकार की गई" : "कॉल समाप्त हुई");
      stopChaupalCallSession(true);
      return;
    }

    chaupalSocialState.sharedPoemData = (d.sharedPoem && (d.sharedPoem.content || d.sharedPoem.image)) ? d.sharedPoem : null;

    if (d.muteAllAt && Number(d.muteAllAt) > (chaupalSocialState.lastMuteAllAt || 0) && Number(d.muteAllAt) > chaupalSocialState.callJoinedAt) {
      chaupalSocialState.lastMuteAllAt = Number(d.muteAllAt);
      if (normConfEmail(d.muteAllBy) !== myEm && !isAudioMuted) {
        isAudioMuted = true;
        if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = false; });
        kcWriteAtomicPeerState(roomId, myEm, { audioMuted: true });
        showToast("🔇 मंच संचालक द्वारा आपका माइक म्यूट किया गया");
      }
    }

    var parts = kcExtractParticipantsFromRoomDoc(d);
    var myEntry = parts.find(function(p) { return normConfEmail(p.email) === myEm; });
    if (myEntry && (myEntry.status === "left" || myEntry.status === "removed")) {
      stopChaupalCallSession(true);
      return;
    }
    if (chaupalSocialState.activeCallSession) {
      chaupalSocialState.activeCallSession.participants = parts;
      if (d.callerEmail) chaupalSocialState.activeCallSession.callerEmail = d.callerEmail;
    }

    var anyConnected = false;
    parts.forEach(function(pt) {
      var pe = normConfEmail(pt.email);
      if (!pe || pe === myEm) return;
      var pSt = pt.status || "ringing";
      chaupalSocialState.peerStatuses[pe] = pSt;
      if (pSt === "connected" || pSt === "accepted") {
        anyConnected = true;
        createOrGetPerfectPeer(roomId, pe, pt.name || pe, pt.sessionId || "", false, false);
      } else if (pSt === "left" || pSt === "declined" || pSt === "removed") {
        closeSinglePeerConnection(pe);
      }
    });

    if (anyConnected && chaupalSocialState.activeCallSession) {
      chaupalSocialState.activeCallSession.status = "connected";
      stopOutgoingRingbackSynth();
      if (_ringTimeoutId) { clearTimeout(_ringTimeoutId); _ringTimeoutId = null; }
      if (_kcOutgoingRingTimeout) { clearTimeout(_kcOutgoingRingTimeout); _kcOutgoingRingTimeout = null; }
    } else if (chaupalSocialState.activeCallSession && chaupalSocialState.activeCallSession.isCaller && chaupalSocialState.activeCallSession.status === "ringing") {
      var remotePartsC = parts.filter(function(p) { var peC = normConfEmail(p && p.email); return peC && peC !== myEm; });
      if (remotePartsC.length && remotePartsC.every(function(p) { return p.status === "declined"; })) {
        showToast("📵 कॉल अस्वीकार की गई");
        stopChaupalCallSession(false, "declined");
        return;
      }
    }
    syncPersistentCallStageDOM();
  });

  // [v188 BOUNDED CALL LISTENERS]: Cap conference chat (50) & reactions (20) so late joiners never read unbounded history!
  callChatUnsub = roomRef.collection("chat").orderBy("createdAt", "desc").limit(50).onSnapshot(function(snap) {
    var list = [];
    snap.forEach(function(doc) { list.push(Object.assign({ id: doc.id }, doc.data() || {})); });
    list.sort(function(a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });
    var prevLen = (chaupalSocialState.callChatMsgs || []).length;
    chaupalSocialState.callChatMsgs = list;
    if (list.length > prevLen && !chaupalSocialState.isChatDrawerOpen) {
      var newest = list[list.length - 1];
      if (newest && normConfEmail(newest.fromEmail) !== myEm) {
        chaupalSocialState.unreadCallChat = (chaupalSocialState.unreadCallChat || 0) + (list.length - prevLen);
        showToast("💬 " + (newest.fromName || "सदस्य") + ": " + String(newest.text || "").slice(0, 48));
      }
    }
    if (chaupalSocialState.isChatDrawerOpen) renderCallChatDrawerContent();
    syncPersistentCallStageDOM();
  });

  callReactUnsub = roomRef.collection("reactions").orderBy("createdAt", "desc").limit(20).onSnapshot(function(snap) {
    snap.docChanges().forEach(function(chg) {
      if (chg.type !== "added") return;
      var rx = chg.doc.data() || {};
      var rxId = chg.doc.id;
      if (chaupalSocialState.processedReactions[rxId]) return;
      chaupalSocialState.processedReactions[rxId] = true;
      if (Number(rx.createdAt || 0) < joinFloorTs) return;
      if (normConfEmail(rx.fromEmail) !== myEm) {
        kcSpawnCallReactionBurst(rx.emoji || "👏");
        showToast((rx.fromName || "सदस्य") + ": " + (rx.label || rx.emoji || "👏"));
      }
    });
  });
}

function startCallHealthWatchdog() {
  stopCallHealthWatchdog();
  kcStartVadLoop();
  _callHealthWatchdogId = setInterval(function() {
    var cs = chaupalSocialState.activeCallSession;
    if (!cs || !cs.roomId) return;
    if (!window.__KC_RTC_HYPERNOVA_V1696__) attachMediaStreamsToStage();
  }, 5000);

  if (_callHeartbeatTimer) clearInterval(_callHeartbeatTimer);
  // [v122 ZERO-QUOTA-BURN]: 5-min caller-only keepalive (WebRTC iceConnectionState tracks live link; cuts call writes by 98%!)
  _callHeartbeatTimer = setInterval(function() {
    if (document.visibilityState !== "visible") return;
    var cs = chaupalSocialState.activeCallSession;
    if (!cs || !cs.roomId || !cs.isCaller) return;
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
    if (myEm) {
      kcWriteAtomicPeerState(cs.roomId, myEm, {
        status: "connected",
        sessionId: MY_CALL_SESSION_ID,
        audioMuted: !!isAudioMuted,
        videoMuted: !!isVideoMuted,
        handRaised: !!chaupalSocialState.isHandRaised,
        heartbeatAt: Date.now()
      });
    }
  }, 300000);
}

function stopCallHealthWatchdog() {
  if (_callHealthWatchdogId) { clearInterval(_callHealthWatchdogId); _callHealthWatchdogId = null; }
  if (_callHeartbeatTimer) { clearInterval(_callHeartbeatTimer); _callHeartbeatTimer = null; }
  kcStopVadLoop();
}

var _kcDismissedCallRooms = {};
var _kcOutgoingRingTimeout = null;
window.kcMarkCallRoomDismissed = function(roomId) {
  if (!roomId) return;
  _kcDismissedCallRooms[String(roomId)] = Date.now();
};
window.kcIsCallRoomDismissed = function(roomId, freshInviteTs) {
  if (!roomId) return false;
  var ts = _kcDismissedCallRooms[String(roomId)] || 0;
  if (!ts || (Date.now() - ts) >= 600000) return false;
  if (freshInviteTs && Number(freshInviteTs) > (ts + 1500)) return false;
  return true;
};

var _kcIncomingCallsBoundEmail = "";
function listenForIncomingCalls(myEmail) {
  var me = normConfEmail(myEmail);
  if (!db || !me) return;
  // [v128 ZERO-DUP-BOOT-SUB]: Never tear down & re-subscribe the exact same email 3x during boot!
  if (incomingCallsUnsub && _kcIncomingCallsBoundEmail === me) return;
  if (incomingCallsUnsub) { try { incomingCallsUnsub(); } catch (e) {} incomingCallsUnsub = null; }
  _kcIncomingCallsBoundEmail = me;

  // [v122 MASTER ARCH — DUAL-SCOPED ZERO-FANOUT CALL LISTENER]:
  // 1) Ringing-only listener (`status == "ringing"`): 100% compatible with v1.0.0/v1.0.1 callers, ZERO reads during ongoing connected calls!
  // 2) Scoped personal listener (`memberEmails array-contains me`): instant mid-call invites & ongoing conference rejoin, ZERO cross-user fan-out!
  // 3) Single Source of Truth: active call lifecycle is owned exclusively by subscribeConfRoomSignals(roomId, me) — NEVER falsely killed here!
  var _ringDocsMap = {};
  var _mineDocsMap = {};
  var processMergedCallDocs = function() {
    var activeRoom = null;
    var ringingRoom = null;
    var nowTs = Date.now();
    var persistedRoomId = getPersistedActiveCallRoomId(me);
    var mergedMap = Object.assign({}, _ringDocsMap, _mineDocsMap);

    Object.keys(mergedMap).forEach(function(docId) {
      var d = mergedMap[docId];
      if (!d || (d.status !== "ringing" && d.status !== "connected")) return;
      var created = Number(d.createdAt || d.updatedAt || 0);
      var updated = Number(d.updatedAt || d.createdAt || 0);
      if (created && (nowTs - created) > 10800000) return;

      var parts = kcExtractParticipantsFromRoomDoc(d);
      var myPart = parts.find(function(p) { return normConfEmail(p.email) === me; });
      var isCallee = normConfEmail(d.calleeEmail) === me;
      var isCaller = normConfEmail(d.callerEmail) === me;
      if (!myPart && !isCallee && !isCaller) return;

      var mySt = myPart ? myPart.status : (isCallee ? (d.status || "ringing") : "connected");
      if (mySt === "left" || mySt === "declined" || mySt === "removed" || mySt === "missed") return;

      if (mySt === "connected" || mySt === "accepted") {
        var hasActivePeer = parts.some(function(p) {
          var pe = normConfEmail(p.email);
          return pe && pe !== me && (p.status === "connected" || p.status === "accepted" || (p.status === "ringing" && (nowTs - Number(p.updatedAt || created || 0)) < 55000));
        });
        if (hasActivePeer && (persistedRoomId === d.id || isCaller || (nowTs - created < 900000))) {
          activeRoom = d;
        }
      } else if (mySt === "ringing" && d.status !== "ended" && d.status !== "declined") {
        // [ZERO GHOST CALL SHIELD] Strict 50s freshness window + never re-ring locally dismissed/ended rooms!
        var inviteTs = Number((myPart && myPart.updatedAt) || updated || created || 0);
        var isFreshInvite = !!(inviteTs && (nowTs - inviteTs) <= 50000);
        if (isFreshInvite && !window.kcIsCallRoomDismissed(d.id, inviteTs)) {
          ringingRoom = d;
        }
      }
    });

    var curCs = chaupalSocialState.activeCallSession;
    if (curCs && curCs.roomId) {
      // Active call room is authoritatively managed by subscribeConfRoomSignals(curCs.roomId, me) — only update banner if matched!
      var matchedDoc = mergedMap[curCs.roomId] || null;
      if (matchedDoc && matchedDoc.status === "ended") {
        stopChaupalCallSession(true);
      }
      return;
    }

    chaupalSocialState.ongoingConferenceDoc = activeRoom || null;

    if (ringingRoom) {
      if (!chaupalSocialState.incomingCallDoc || chaupalSocialState.incomingCallDoc.id !== ringingRoom.id) {
        chaupalSocialState.incomingCallDoc = ringingRoom;
        showIncomingCallOverlay(ringingRoom);
      }
    } else if (chaupalSocialState.incomingCallDoc) {
      chaupalSocialState.incomingCallDoc = null;
      hideIncomingCallOverlay();
    }
    if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
  };

  var roomsCol = db.collection(ROOT_COL).doc("live_calls").collection("rooms");
  var _unsubRing = roomsCol.where("status", "==", "ringing").onSnapshot(function(snap) {
    if (typeof window.kcReportCloudHealth === "function") window.kcReportCloudHealth("firestore", true);
    var nextR = {};
    snap.forEach(function(doc) { nextR[doc.id] = Object.assign({ id: doc.id }, doc.data() || {}); });
    _ringDocsMap = nextR;
    processMergedCallDocs();
  }, function(err) {
    if (typeof window.kcReportCloudHealth === "function") window.kcReportCloudHealth("firestore", false, err && err.code);
  });
  var _unsubMine = roomsCol.where("memberEmails", "array-contains", me).onSnapshot(function(snap) {
    var nextM = {};
    snap.forEach(function(doc) { nextM[doc.id] = Object.assign({ id: doc.id }, doc.data() || {}); });
    _mineDocsMap = nextM;
    processMergedCallDocs();
  }, function() {});

  incomingCallsUnsub = function() {
    _kcIncomingCallsBoundEmail = "";
    try { _unsubRing(); } catch (e1) {}
    try { _unsubMine(); } catch (e2) {}
  };
}

function showIncomingCallOverlay(callDoc) {
  var ov = document.getElementById("global-incoming-call-overlay");
  var card = document.getElementById("global-incoming-call-card");
  if (!ov || !card || !callDoc) return;
  var isVid = (callDoc.callType === "video");
  var callerNm = callDoc.callerName || callDoc.callerEmail || "काव्य चौपाल सदस्य";
  var parts = kcExtractParticipantsFromRoomDoc(callDoc);
  var confBadge = parts.length > 2 ? ("<div style=\"font-size:12px; color:#FDE047; margin-bottom:6px;\">👥 ग्रुप कॉन्फ्रेंस (" + parts.length + " सदस्य)</div>") : "";
  card.innerHTML =
    confBadge +
    "<div style=\"font-size:50px; margin-bottom:8px; animation:ringShake 1.2s infinite;\">" + (isVid ? "📹" : "📞") + "</div>" +
    "<div style=\"font-size:12px; color:#F7DC8B; letter-spacing:1px; margin-bottom:4px;\">इनकमिंग " + (isVid ? "वीडियो" : "ऑडियो") + " कॉल</div>" +
    "<h3 class=\"font-royal\" style=\"font-size:24px; color:#FFF9EC; margin:0 0 6px;\">" + esc(callerNm) + "</h3>" +
    "<div style=\"font-size:13px; color:#E2E8F0; margin-bottom:20px;\">" + esc(callDoc.targetLabel || "काव्य चौपाल लाइव कॉल") + "</div>" +
    "<div style=\"display:flex; gap:12px; justify-content:center; flex-wrap:wrap;\">" +
      "<button type=\"button\" class=\"btn-approve\" style=\"padding:12px 22px; font-size:14px; border-radius:999px;\" onclick=\"acceptIncomingCall(false)\">" + (isVid ? "📹 वीडियो उठाएँ" : "📞 कॉल उठाएँ") + "</button>" +
      (isVid ? "<button type=\"button\" class=\"call-ctrl-btn\" style=\"padding:12px 16px; background:rgba(21,128,61,0.35);\" onclick=\"acceptIncomingCall(true)\">🎙️ ऑडियो में जुड़ें</button>" : "") +
      "<button type=\"button\" class=\"btn-reject\" style=\"padding:12px 20px; font-size:14px; border-radius:999px; background:#DC2626; color:#fff;\" onclick=\"declineIncomingCall()\">✕ काटें</button>" +
    "</div>";
  ov.style.display = "flex";
  startRingtoneSynth();
  if (_ringTimeoutId) clearTimeout(_ringTimeoutId);
  _ringTimeoutId = setTimeout(function() {
    if (chaupalSocialState.incomingCallDoc && chaupalSocialState.incomingCallDoc.id === callDoc.id) {
      declineIncomingCall(true);
    }
  }, 45000);
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("showIncomingCallOverlay:after", { callDoc: callDoc });
}

function hideIncomingCallOverlay() {
  stopRingtoneSynth();
  try { if (window.KCNativeNotify && typeof window.KCNativeNotify.stopIncomingCallRing === "function") window.KCNativeNotify.stopIncomingCallRing(); } catch (e) {}
  if (_ringTimeoutId) { clearTimeout(_ringTimeoutId); _ringTimeoutId = null; }
  var ov = document.getElementById("global-incoming-call-overlay");
  if (ov) ov.style.display = "none";
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("hideIncomingCallOverlay:after");
}

/* ---------------- 10. START, JOIN, ACCEPT, LEAVE & END CALL ---------------- */
async function startChaupalCallSession(callType, label, peerEmail, peerName, extraTargets) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    showToast("⚠️ इंटरनेट कनेक्शन बंद है — कृपया नेटवर्क चालू करके कॉल करें");
    return;
  }
  if (!state.currentUser || !state.currentUser.email) {
    showToast("कॉल करने के लिए कृपया पहले लॉगिन करें");
    return;
  }
  if (chaupalSocialState.activeCallSession) {
    toggleCallFullScreenMode();
    showToast("पहले से एक कॉल सक्रिय है");
    return;
  }
  if (typeof window.kcPauseSwarSabhaForInAppCall === "function") window.kcPauseSwarSabhaForInAppCall(true);
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myName = (meObj && meObj.name) || state.currentUser.displayName || me.split("@")[0];

  var targetList = [];
  var seenTargets = {};
  var pushTarget = function(emVal, nmVal) {
    var cleanEm = normConfEmail(emVal);
    if (!cleanEm || cleanEm === me || seenTargets[cleanEm]) return;
    seenTargets[cleanEm] = true;
    targetList.push({ email: cleanEm, name: (nmVal || cleanEm).trim() });
  };

  if (Array.isArray(extraTargets) && extraTargets.length) {
    extraTargets.forEach(function(item) { if (item && item.email) pushTarget(item.email, item.name); });
  } else {
    var resolvedPeer = (typeof resolveTargetEmailForPerson === "function")
      ? resolveTargetEmailForPerson(peerEmail || chaupalSocialState.selectedPeerEmail || "", peerName || label || "")
      : (peerEmail || chaupalSocialState.selectedPeerEmail || "");
    pushTarget(resolvedPeer, peerName || label || resolvedPeer);
  }
  // [v201 CALL PRIVACY ENFORCEMENT]: Filter out recipients who require explicit approval!
  if (targetList.length && typeof isPeerApprovedByTarget === "function") {
    var blockedCallTargets = [];
    targetList = targetList.filter(function(t) {
      if (isPeerApprovedByTarget(t.email, me)) return true;
      blockedCallTargets.push(t.name || t.email);
      return false;
    });
    if (blockedCallTargets.length && !targetList.length) {
      if (typeof window.kcPauseSwarSabhaForInAppCall === "function") window.kcPauseSwarSabhaForInAppCall(false);
      showToast("🔒 " + blockedCallTargets[0] + " को कॉल करने हेतु पहले अनुमति अनुरोध भेजें");
      return;
    } else if (blockedCallTargets.length) {
      showToast("🔒 अनुमति-आवश्यक सदस्य छोड़े गए: " + blockedCallTargets.slice(0, 2).join(", "));
    }
  }

  isAudioMuted = false;
  isVideoMuted = (callType === "audio" || chaupalSocialState.networkMode === "audio_only");
  chaupalSocialState.isHandRaised = false;
  chaupalSocialState.isScreenSharing = false;
  chaupalSocialState.sharedPoemData = null;
  chaupalSocialState.callChatMsgs = [];
  chaupalSocialState.unreadCallChat = 0;
  chaupalSocialState.processedReactions = {};

  var roomId = "call_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var nowTs = Date.now();
  var peerMap = {};
  peerMap[safeConfPeerKey(me)] = {
    email: me, name: myName, status: "connected", sessionId: MY_CALL_SESSION_ID,
    audioMuted: isAudioMuted, videoMuted: isVideoMuted, handRaised: false, heartbeatAt: nowTs, updatedAt: nowTs
  };
  targetList.forEach(function(t) {
    peerMap[safeConfPeerKey(t.email)] = {
      email: t.email, name: t.name, status: "ringing", sessionId: "",
      audioMuted: false, videoMuted: (callType === "audio"), handRaised: false, updatedAt: nowTs
    };
  });

  var participants = Object.keys(peerMap).map(function(k) { return peerMap[k]; });
  var stageTitle = targetList.length > 1
    ? (label || ((targetList.length + 1) + " सदस्यों की कॉन्फ्रेंस"))
    : ((targetList[0] && targetList[0].name) || label || "चौपाल सदस्य");

  chaupalSocialState.callType = callType;
  chaupalSocialState.callMode = callType;
  chaupalSocialState.isCallMinimized = false;
  chaupalSocialState.isInviteDrawerOpen = false;
  chaupalSocialState.isChatDrawerOpen = false;
  chaupalSocialState.isStageDrawerOpen = false;
  chaupalSocialState.callJoinedAt = nowTs;
  chaupalSocialState.peerStatuses = {};
  targetList.forEach(function(t) { chaupalSocialState.peerStatuses[t.email] = "ringing"; });

  chaupalSocialState.activeCallSession = {
    roomId: roomId,
    type: callType,
    target: stageTitle,
    targetLabel: stageTitle,
    callerEmail: me,
    peerEmail: (targetList[0] && targetList[0].email) || "",
    participants: participants,
    status: "ringing",
    isCaller: true
  };
  persistActiveCallRoomId(roomId, me);
  kcRequestCallWakeLock();
  startCallTimer();
  syncPersistentCallStageDOM();
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();

  kcEnterNativeCallAudio(callType === "video");
  var roomRef = getConfRoomRef(roomId);
  var mediaPromise = setupLocalMedia(callType);
  var roomPromise = roomRef ? roomRef.set({
    callerEmail: me,
    callerName: myName,
    calleeEmail: (targetList[0] && targetList[0].email) || "",
    calleeName: (targetList[0] && targetList[0].name) || "",
    targetLabel: stageTitle,
    callType: callType,
    status: "ringing",
    memberEmails: Object.keys(peerMap).map(function(kM) { return normConfEmail(peerMap[kM] && peerMap[kM].email); }).filter(Boolean),
    participants: participants,
    peerMap: peerMap,
    createdAt: nowTs,
    updatedAt: nowTs
  }) : Promise.resolve();

  var roomWriteErr = null;
  var safeRoomPromise = roomPromise.catch(function(err) {
    roomWriteErr = err || new Error("room_write_failed");
    return null;
  });
  await Promise.all([mediaPromise, safeRoomPromise]);
  // [v25.30] If caller hung up while mic/camera permission dialog was open, abort cleanly WITHOUT ringing receiver!
  if (!chaupalSocialState.activeCallSession || chaupalSocialState.activeCallSession.roomId !== roomId) {
    try { if (roomRef && !roomWriteErr) roomRef.set({ status: "ended", endedAt: Date.now() }, { merge: true }).catch(function() {}); } catch (e) {}
    return;
  }
  if (roomWriteErr) {
    var errCode = String((roomWriteErr && roomWriteErr.code) || "");
    if (typeof window.kcReportCloudHealth === "function") window.kcReportCloudHealth("firestore", false, errCode);
    var errMsg = (errCode.indexOf("resource-exhausted") !== -1)
      ? "⚠️ Firebase का आज का मुफ़्त Write कोटा पूरा हो गया है — दोपहर 1:30 बजे रीसेट होते ही कॉल स्वतः चालू हो जाएगी।"
      : ("⚠️ कॉल रूम सर्वर पर सेव नहीं हो सका: " + String((roomWriteErr && roomWriteErr.message) || errCode || "नेटवर्क जाँचें").slice(0, 80));
    showToast(errMsg);
    stopChaupalCallSession(true);
    return;
  }
  if (!localMediaStream) {
    // [v185 ZERO-GHOST-RING]: Room doc was already written as status:"ringing" — MUST close it on Firestore as "media_failed"!
    stopChaupalCallSession(false, "media_failed");
    return;
  }
  // [v25.28] Dispatch FCM ring ONLY AFTER room doc & local media are 100% confirmed — ZERO phantom rings or race conditions!
  if (typeof window.kcSendFreePush === "function" && targetList.length) {
    try {
      var _cleanEm = function(v) { return String(v || "").trim().toLowerCase(); };
      var expandedTargets = [];
      targetList.forEach(function(t) {
        var rawEm = _cleanEm(t && t.email);
        if (rawEm) expandedTargets.push(rawEm);
        if (typeof window.kcResolvePoemOwnerEmails === "function") {
          window.kcResolvePoemOwnerEmails({ email: rawEm, name: (t && t.name) || "" }).forEach(function(le) { expandedTargets.push(_cleanEm(le)); });
        }
      });
      expandedTargets = expandedTargets.filter(function(v, i, a) { return v && v !== me && a.indexOf(v) === i; });
      if (expandedTargets.length) {
        window.kcSendFreePush({
          type: "incoming_call",
          roomId: roomId,
          callerName: myName,
          callerEmail: me,
          callType: callType,
          targetEmails: expandedTargets
        });
      }
    } catch (pushErr) {}
  }

  startCallHealthWatchdog();
  subscribeConfRoomSignals(roomId, me);
  startOutgoingRingbackSynth();
  if (_kcOutgoingRingTimeout) clearTimeout(_kcOutgoingRingTimeout);
  _kcOutgoingRingTimeout = setTimeout(function() {
    _kcOutgoingRingTimeout = null;
    var actCs = chaupalSocialState.activeCallSession;
    if (!actCs || actCs.roomId !== roomId) return;
    var anyJoined = (actCs.participants || []).some(function(p) {
      var pe = normConfEmail(p && p.email);
      return pe && pe !== me && (p.status === "connected" || p.status === "accepted");
    });
    if (!anyJoined) {
      showToast("📵 कोई उत्तर नहीं मिला — मिस्ड कॉल सूचना भेज दी गई");
      stopChaupalCallSession(false, "missed");
    }
  }, 45000);
  showToast(targetList.length > 1 ? ("📞 " + targetList.length + " सदस्यों को कॉन्फ्रेंस रिंग जा रही है...") : ("📞 " + stageTitle + " को कॉल किया जा रहा है..."));
}

async function rejoinActiveRoomSession(callDoc, audioOnlyAnswer) {
  try { if (window.chaupalSocialState) chaupalSocialState.callJoinedAt = Date.now(); } catch (e) {}
  if (!callDoc || !callDoc.id || !state.currentUser || !state.currentUser.email) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myName = (meObj && meObj.name) || state.currentUser.displayName || me.split("@")[0];
  var cType = audioOnlyAnswer ? "audio" : (callDoc.callType || "video");

  if (typeof window.kcPauseSwarSabhaForInAppCall === "function") window.kcPauseSwarSabhaForInAppCall(true);
  isAudioMuted = false;
  isVideoMuted = (cType === "audio" || chaupalSocialState.networkMode === "audio_only");
  chaupalSocialState.isHandRaised = false;
  chaupalSocialState.isScreenSharing = false;
  chaupalSocialState.callChatMsgs = [];
  chaupalSocialState.unreadCallChat = 0;
  chaupalSocialState.processedReactions = {};

  if (typeof window.kcMarkCallRoomDismissed === "function") window.kcMarkCallRoomDismissed(callDoc.id);
  if (typeof window.kcSendFreePush === "function" && me) {
    var ansSelfTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: me, name: myName }) : [me];
    if (ansSelfTgts.indexOf(me) === -1) ansSelfTgts.unshift(me);
    window.kcSendFreePush({ type: "call_answered", roomId: callDoc.id || "", targetEmails: ansSelfTgts });
  }
  var parts = kcExtractParticipantsFromRoomDoc(callDoc);
  var nowTs = Date.now();
  var myRec = {
    email: me, name: myName, status: "connected", sessionId: MY_CALL_SESSION_ID,
    audioMuted: isAudioMuted, videoMuted: isVideoMuted, handRaised: false, heartbeatAt: nowTs, updatedAt: nowTs
  };
  var idx = parts.findIndex(function(p) { return normConfEmail(p.email) === me; });
  if (idx >= 0) parts[idx] = Object.assign({}, parts[idx], myRec);
  else parts.push(myRec);

  chaupalSocialState.callType = cType;
  chaupalSocialState.callMode = cType;
  chaupalSocialState.isCallMinimized = false;
  chaupalSocialState.callJoinedAt = nowTs;
  chaupalSocialState.ongoingConferenceDoc = null;
  chaupalSocialState.activeCallSession = {
    roomId: callDoc.id,
    type: cType,
    target: callDoc.targetLabel || callDoc.callerName || callDoc.calleeName || "काव्य चौपाल कॉन्फ्रेंस",
    callerEmail: callDoc.callerEmail || "",
    participants: parts,
    status: "connected",
    isCaller: normConfEmail(callDoc.callerEmail) === me
  };
  persistActiveCallRoomId(callDoc.id, me);
  kcRequestCallWakeLock();
  startCallTimer();
  syncPersistentCallStageDOM();
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();

  // [v114 STRICT CAMERA-FIRST JOIN ORDER]: Acquire local Mic+Camera 100% BEFORE writing status:"connected" to Firestore!
  // Prevents early peers from sending SDP offers before receiver's camera track exists (fixes missing video in 3+ person calls!).
  kcEnterNativeCallAudio(cType === "video");
  var stream = await setupLocalMedia(cType);
  if (!stream) {
    stopChaupalCallSession(true);
    return;
  }
  if (!chaupalSocialState.activeCallSession || chaupalSocialState.activeCallSession.roomId !== callDoc.id) return;

  myRec.audioMuted = !!isAudioMuted;
  myRec.videoMuted = !!isVideoMuted || !(stream.getVideoTracks && stream.getVideoTracks().some(function(t) { return t && t.readyState === "live"; }));
  myRec.updatedAt = Date.now();
  myRec.heartbeatAt = myRec.updatedAt;
  var roomRef = getConfRoomRef(callDoc.id);
  if (roomRef) {
    var payload = { status: "connected", updatedAt: Date.now(), peerMap: {} };
    payload.peerMap[safeConfPeerKey(me)] = myRec;
    if (window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.arrayUnion) {
      payload.memberEmails = firebase.firestore.FieldValue.arrayUnion(me);
    }
    await roomRef.set(payload, { merge: true }).catch(function() {});
  }

  startCallHealthWatchdog();
  subscribeConfRoomSignals(callDoc.id, me);

  if (chaupalSocialState.activeCallSession && Array.isArray(chaupalSocialState.activeCallSession.participants) && chaupalSocialState.activeCallSession.participants.length) {
    parts = chaupalSocialState.activeCallSession.participants;
  }

  parts.forEach(function(pt) {
    var pe = normConfEmail(pt.email);
    if (pe && pe !== me && (pt.status === "connected" || pt.status === "accepted")) {
      chaupalSocialState.peerStatuses[pe] = "connected";
      createOrGetPerfectPeer(callDoc.id, pe, pt.name || pe, pt.sessionId || "", false, false);
    }
  });
  attachMediaStreamsToStage();
  syncPersistentCallStageDOM();
}

async function acceptIncomingCall(audioOnlyAnswer) {
  var callDoc = chaupalSocialState.incomingCallDoc;
  hideIncomingCallOverlay();
  if (!callDoc || !db) return;
  chaupalSocialState.incomingCallDoc = null;
  // [v244 SINGLE CALL_ANSWERED PUSH]: rejoinActiveRoomSession() dispatches the single call_answered sync push!
  await rejoinActiveRoomSession(callDoc, !!audioOnlyAnswer);
}

function declineIncomingCall(isMissedTimeout) {
  var callDoc = chaupalSocialState.incomingCallDoc;
  hideIncomingCallOverlay();
  chaupalSocialState.incomingCallDoc = null;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (callDoc && callDoc.id && typeof window.kcMarkCallRoomDismissed === "function") {
    window.kcMarkCallRoomDismissed(callDoc.id);
  }
  if (callDoc && db && me) {
    kcWriteAtomicPeerState(callDoc.id, me, { status: isMissedTimeout ? "missed" : "declined" });
    var parts = kcExtractParticipantsFromRoomDoc(callDoc);
    if (parts.length <= 2) {
      db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(callDoc.id).set({
        status: isMissedTimeout ? "ended" : "declined",
        endedReason: isMissedTimeout ? "missed" : "declined",
        endedAt: Date.now()
      }, { merge: true }).catch(function() {});
    }
    if (typeof window.kcSendFreePush === "function") {
      var cnlSelfTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: me, name: (meObj && meObj.name) || "" }) : [me];
      if (cnlSelfTgts.indexOf(me) === -1) cnlSelfTgts.unshift(me);
      window.kcSendFreePush({ type: "call_cancelled", roomId: callDoc.id || "", targetEmails: cnlSelfTgts });
      if (!isMissedTimeout && parts.length <= 2) {
        var decCallerEm = normConfEmail(callDoc.callerEmail || "");
        var decCallerTgts = (decCallerEm && typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: decCallerEm, name: callDoc.callerName || "" }) : (decCallerEm ? [decCallerEm] : []);
        decCallerTgts = decCallerTgts.filter(function(e) { return e && e !== me; });
        if (decCallerTgts.length) window.kcSendFreePush({ type: "call_declined", roomId: callDoc.id || "", targetEmails: decCallerTgts });
      }
    }
    if (isMissedTimeout) {
      var cNm = callDoc.callerName || callDoc.callerEmail || "काव्य चौपाल सदस्य";
      var cEm = normConfEmail(callDoc.callerEmail || "");
      var kLbl = (callDoc.callType === "video") ? "वीडियो" : "ऑडियो";
      var missDetIdR = "notif_missed_" + String(callDoc.id || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "") + "_" + me.replace(/[^a-zA-Z0-9]/g, "").slice(0, 18);
      pushNotification("📵 मिस्ड " + kLbl + " कॉल: " + cNm, "वापस कॉल या संदेश भेजने के लिए टैप करें।", "missed_call", cEm, me, missDetIdR);
    }
  }
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
}

async function leaveActiveCallSelf() {
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("callSession:ending", { reason: "leave_self" });
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (cs && cs.roomId && db && me) {
    await kcWriteAtomicPeerState(cs.roomId, me, { status: "left" });
  }
  stopChaupalCallSession(true);
  showToast("आप कॉल से बाहर आ गए हैं");
}

function rejoinConferenceCall(roomId) {
  var doc = chaupalSocialState.ongoingConferenceDoc;
  if (doc && (!roomId || doc.id === roomId)) {
    rejoinActiveRoomSession(doc, false);
  } else if (roomId && db) {
    db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId).get().then(function(s) {
      if (s && s.exists) rejoinActiveRoomSession(Object.assign({ id: s.id }, s.data() || {}), false);
    }).catch(function() {});
  }
}

function rejoinLastCallRoom() {
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var rid = getPersistedActiveCallRoomId(me);
  if (rid) rejoinConferenceCall(rid);
  else showToast("कोई पिछला सक्रिय कॉल रूम नहीं मिला");
}

async function inviteMemberToActiveCall(peerEmail, peerName) {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs || !cs.roomId) { showToast("अभी कोई सक्रिय कॉल नहीं चल रही है"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var tEm = normConfEmail(peerEmail);
  var tNm = (peerName || tEm || "सदस्य").trim();
  if (!tEm || tEm === myEm) { showToast("कृपया वैध सदस्य चुनें"); return; }
  // [v244 PRIVACY & MESH CAP ON MID-CALL INVITE]: Enforce target approval & protect phone mesh stability!
  if (typeof isPeerApprovedByTarget === "function" && !isPeerApprovedByTarget(tEm, myEm)) {
    showToast("🔒 " + tNm + " को कॉल करने हेतु पहले अनुमति अनुरोध भेजें");
    return;
  }
  var _maxMeshP = (cs.type === "video") ? 8 : 12;
  var _liveInRoomCnt = (cs.participants || []).filter(function(p) { return p && p.status !== "left" && p.status !== "declined" && p.status !== "removed"; }).length;
  if (_liveInRoomCnt >= _maxMeshP) {
    showToast("⚠️ " + (cs.type === "video" ? "वीडियो कॉन्फ्रेंस में अधिकतम 8" : "ऑडियो कॉल में अधिकतम 12") + " सदस्य जुड़ सकते हैं — बड़े आयोजन हेतु 🎙️ स्वर-सभा उपयोग करें!");
    return;
  }
  chaupalSocialState.peerStatuses[tEm] = "ringing";
  await kcWriteAtomicPeerState(cs.roomId, tEm, {
    email: tEm, name: tNm, status: "ringing", sessionId: "", audioMuted: false, videoMuted: (cs.type === "audio"), handRaised: false
  });
  try { var _rRefInv = getConfRoomRef(cs.roomId); if (_rRefInv && window.firebase && firebase.firestore && firebase.firestore.FieldValue && firebase.firestore.FieldValue.arrayUnion) _rRefInv.set({ memberEmails: firebase.firestore.FieldValue.arrayUnion(tEm) }, { merge: true }).catch(function() {}); } catch (eInvM) {}
  if (typeof window.kcSendFreePush === "function") {
    var inviterNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
    var invTargets = [tEm];
    if (typeof window.kcResolvePoemOwnerEmails === "function") {
      window.kcResolvePoemOwnerEmails({ email: tEm, name: tNm }).forEach(function(pe) {
        if (pe && pe !== myEm && invTargets.indexOf(pe) === -1) invTargets.push(pe);
      });
    }
    window.kcSendFreePush({
      type: "incoming_call",
      roomId: cs.roomId,
      callerName: inviterNm,
      callerEmail: myEm,
      callType: cs.type || "audio",
      targetEmails: invTargets
    });
  }
  syncPersistentCallStageDOM();
  showToast("📨 " + tNm + " के फ़ोन पर कॉल आमंत्रण भेजा गया...");
}

window.kcFilterSelectOptionsInPlace = function(selId, rawQ) {
  var sel = document.getElementById(selId);
  if (!sel) return;
  var q = String(rawQ || "").trim();
  var firstMatch = -1;
  for (var i = 0; i < sel.options.length; i++) {
    var opt = sel.options[i];
    if (!opt.value) { opt.hidden = false; opt.disabled = false; continue; }
    var hay = (opt.textContent || "") + " " + (opt.value || "");
    var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
    opt.hidden = !ok;
    opt.disabled = !ok;
    if (ok && firstMatch === -1) firstMatch = i;
  }
  if (q && firstMatch !== -1) sel.selectedIndex = firstMatch;
};

function inviteSelectedMemberFromDropdown() {
  var sel = document.getElementById("active-call-invite-select");
  if (!sel || !sel.value) { showToast("कृपया सूची से सदस्य चुनें"); return; }
  var em = normConfEmail(sel.value);
  var nm = (sel.options[sel.selectedIndex] && sel.options[sel.selectedIndex].getAttribute("data-name")) || em;
  inviteMemberToActiveCall(em, nm);
}

async function removeMemberFromActiveCall(peerEmail, peerName) {
  var cs = chaupalSocialState.activeCallSession;
  var tEm = normConfEmail(peerEmail);
  if (!cs || !cs.roomId || !tEm) return;
  closeSinglePeerConnection(tEm);
  delete chaupalSocialState.peerStatuses[tEm];
  await kcWriteAtomicPeerState(cs.roomId, tEm, { status: "removed" });
  syncPersistentCallStageDOM();
  showToast((peerName || tEm) + " को कॉल से हटाया गया");
}

function toggleCallAudioMute() {
  isAudioMuted = !isAudioMuted;
  if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });
  kcSync1to1BareSpeakerGuard();
  var cs = chaupalSocialState.activeCallSession;
  var hasLiveAudM = !!(localMediaStream && localMediaStream.getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
  if (!isAudioMuted && !hasLiveAudM && cs && cs.roomId) {
    setupLocalMedia(cs.type || chaupalSocialState.callType || "audio", chaupalSocialState.cameraFacingMode || "user").then(function() {
      if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });
      if (typeof window.kcSyncCallRecMuteNow === "function") window.kcSyncCallRecMuteNow();
    }).catch(function() {});
  }
  if (typeof window.kcSyncCallRecMuteNow === "function") window.kcSyncCallRecMuteNow();
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { audioMuted: isAudioMuted });
  syncPersistentCallStageDOM();
  showToast(isAudioMuted ? "🔇 माइक म्यूट" : "🎙️ माइक चालू");
}

async function toggleCallVideoMute() {
  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  isVideoMuted = !isVideoMuted;
  if (isVideoMuted && typeof window.kcStopCallPortraitBokeh === "function") { try { window.kcStopCallPortraitBokeh(true); } catch (eBkM) {} }
  var hasLiveVidM = !!(localMediaStream && localMediaStream.getVideoTracks().some(function(t) { return t && t.readyState === "live"; }));
  if (!isVideoMuted && !hasLiveVidM) {
    await setupLocalMedia("video", chaupalSocialState.cameraFacingMode || "user");
  } else if (localMediaStream) {
    localMediaStream.getVideoTracks().forEach(function(t) { t.enabled = !isVideoMuted; });
  }
  if (!isVideoMuted && localMediaStream) {
    // [v222 VIDEO CALL MID-CALL RENEGOTIATION]: If a new video track is added to an audio-only PeerConnection, renegotiate SDP so remote immediately receives video!
    Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
      var pcV = chaupalSocialState.peerConnections[pe];
      if (!pcV || pcV.signalingState === "closed") return;
      var hadVidSender = !!(pcV.getSenders && pcV.getSenders().some(function(s) { return s && s.track && s.track.kind === "video"; }));
      attachAllLocalTracksToPeer(pcV, pe);
      if (!hadVidSender && cs && cs.roomId) kcRequestOrSendPairOffer(cs.roomId, pe, false, false);
    });
  }
  if (cs && cs.roomId && myEm) kcWriteAtomicPeerState(cs.roomId, myEm, { videoMuted: isVideoMuted });
  syncPersistentCallStageDOM();
  attachMediaStreamsToStage();
  showToast(isVideoMuted ? "📷 वीडियो बंद" : "📷 वीडियो चालू");
}

function stopChaupalCallSession(skipRemoteUpdate, endReason) {
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("callSession:ending", { reason: endReason || "stop" });
  if (_kcOutgoingRingTimeout) { clearTimeout(_kcOutgoingRingTimeout); _kcOutgoingRingTimeout = null; }
  stopRingtoneSynth();
  stopOutgoingRingbackSynth();
  stopCallTimer();
  stopCallHealthWatchdog();
  kcExitNativeCallAudio();
  kcReleaseCallWakeLock();
  hideIncomingCallOverlay();

  var cs = chaupalSocialState.activeCallSession;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var myNmS = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || (me ? me.split("@")[0] : "सदस्य");
  persistActiveCallRoomId("", me);
  if (cs && cs.roomId && typeof window.kcMarkCallRoomDismissed === "function") {
    window.kcMarkCallRoomDismissed(cs.roomId);
  }

  if (!skipRemoteUpdate && cs && cs.roomId && db) {
    var roomRef = getConfRoomRef(cs.roomId);
    if (roomRef) {
      var parts = cs.participants || [];
      var activeOthers = parts.filter(function(p) {
        var pe = normConfEmail(p && p.email);
        return pe && pe !== me && (p.status === "connected" || p.status === "accepted" || p.status === "ringing");
      });
      var unansweredRinging = parts.filter(function(p) {
        var pe = normConfEmail(p && p.email);
        return pe && pe !== me && (p.status === "ringing" || chaupalSocialState.peerStatuses[pe] === "ringing");
      });
      var _isGroupRoomEnd = (parts.length > 2);
      if ((!_isGroupRoomEnd && activeOthers.length <= 1) || activeOthers.length === 0 || kcIsHostOrAdminForActiveCall()) {
        var isMediaFailEnd = (endReason === "media_failed");
        if (!isMediaFailEnd && typeof window.kcSendFreePush === "function") {
          var endTargets = [];
          parts.forEach(function(p) {
            var em = normConfEmail(p && p.email);
            if (!em || em === me) return;
            var exp = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: em, name: (p && p.name) || "" }) : [em];
            exp.forEach(function(e) { if (e && e !== me && endTargets.indexOf(e) === -1) endTargets.push(e); });
          });
          if (endTargets.length) {
            window.kcSendFreePush({ type: "call_ended", roomId: cs.roomId, targetEmails: endTargets });
          }
        }
        var hadMissed = (!isMediaFailEnd && unansweredRinging.length > 0 && (cs.isCaller || endReason === "missed"));
        roomRef.set({
          status: "ended",
          endedReason: isMediaFailEnd ? "media_failed" : (hadMissed ? "missed" : (endReason || "hangup")),
          endedAt: Date.now()
        }, { merge: true }).catch(function() {});
        if (hadMissed && me) {
          var callKindHi = (cs.type === "video") ? "वीडियो" : "ऑडियो";
          unansweredRinging.forEach(function(up) {
            var uEm = normConfEmail(up && up.email);
            var missTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: uEm, name: (up && up.name) || "" }) : (uEm ? [uEm] : []);
            missTgts = missTgts.filter(function(e) { return e && e !== me; });
            if (missTgts.length) {
              var missDetIdC = "notif_missed_" + String(cs.roomId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "") + "_" + String(uEm || missTgts[0]).replace(/[^a-zA-Z0-9]/g, "").slice(0, 18);
              pushNotification(
                "📵 मिस्ड " + callKindHi + " कॉल: " + myNmS,
                myNmS + " ने आपको " + callKindHi + " कॉल किया था — वापस कॉल/चैट के लिए टैप करें।",
                "missed_call",
                me,
                missTgts,
                missDetIdC
              );
            }
          });
        }
      } else if (me) {
        kcWriteAtomicPeerState(cs.roomId, me, { status: "left" });
      }
    }
  }

  Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) { closeSinglePeerConnection(pe); });
  chaupalSocialState.peerConnections = {};
  chaupalSocialState.peerMeta = {};
  chaupalSocialState.pairUnsubs = {};
  chaupalSocialState.remoteStreams = {};
  chaupalSocialState.peerStatuses = {};
  chaupalSocialState.peerNetStats = {};
  chaupalSocialState.peerSpeaking = {};
  chaupalSocialState.sharedPoemData = null;
  chaupalSocialState.callChatMsgs = [];
  chaupalSocialState.unreadCallChat = 0;
  chaupalSocialState.processedReactions = {};
  chaupalSocialState.isScreenSharing = false;
  chaupalSocialState.isHandRaised = false;
  chaupalSocialState.isInviteDrawerOpen = false;
  chaupalSocialState.isChatDrawerOpen = false;
  chaupalSocialState.isStageDrawerOpen = false;
  chaupalSocialState.spotlightPeerKey = "";
  chaupalSocialState.activeSpeakerTileKey = "";
  chaupalSocialState.autoplayBlocked = false;

  if (calleeCandidatesUnsub) { try { calleeCandidatesUnsub(); } catch (e) {} calleeCandidatesUnsub = null; }
  if (callChatUnsub) { try { callChatUnsub(); } catch (e) {} callChatUnsub = null; }
  if (callReactUnsub) { try { callReactUnsub(); } catch (e) {} callReactUnsub = null; }
  if (callSignalingUnsub) { try { callSignalingUnsub(); } catch (e) {} callSignalingUnsub = null; }
  if (callerCandidatesUnsub) { try { callerCandidatesUnsub(); } catch (e) {} callerCandidatesUnsub = null; }
  if (incomingCallsUnsub && !skipRemoteUpdate) { /* keep listener alive */ }

  if (localMediaStream) {
    try { localMediaStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
    localMediaStream = null;
  }
  if (localScreenStream) {
    try { localScreenStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
    localScreenStream = null;
  }
  remoteMediaStream = null;
  rtcPeerConn = null;
  isAudioMuted = false;
  isVideoMuted = false;
  chaupalSocialState.activeCallSession = null;

  syncPersistentCallStageDOM();
  if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
  if (typeof window.kcPauseSwarSabhaForInAppCall === "function") setTimeout(function() { window.kcPauseSwarSabhaForInAppCall(false); }, 180);
}

window.addEventListener("pagehide", function(ev) {
  if (ev && ev.persisted) return;
  if (window.KCAndroidAudio && typeof window.KCAndroidAudio.moveAppToBackground === "function") return;
  try {
    var cs = chaupalSocialState && chaupalSocialState.activeCallSession;
    if (!cs || !cs.roomId || !cs.isCaller || cs.status !== "ringing") return;
    if (db) getConfRoomRef(cs.roomId).set({ status: "ended", endedReason: "aborted", endedAt: Date.now() }, { merge: true }).catch(function() {});
    var me = normConfEmail((state.currentUser && state.currentUser.email) || "");
    var targets = (cs.participants || []).map(function(p) { return normConfEmail(p && p.email); }).filter(function(e) { return e && e !== me; });
    if (targets.length && navigator.sendBeacon) {
      var wUrl = ((state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
      navigator.sendBeacon(wUrl, new Blob([JSON.stringify({ type: "call_ended", roomId: cs.roomId, targetEmails: targets })], { type: "application/json" }));
    }
  } catch (ePh) {}
});

function renderActiveCallStageHTML() {
  var cs = chaupalSocialState.activeCallSession;
  if (!cs) return "";
  return "<div class=\"call-stage-card\">" +
    "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px;\">" +
      "<div><span class=\"live-pill-badge\"><span class=\"live-dot-anim\"></span>कॉल सक्रिय</span>" +
      "<strong style=\"margin-left:8px; color:#F7DC8B; font-family:'Yatra One',serif;\">" + esc(cs.target || "काव्य चौपाल कॉल") + "</strong></div>" +
      "<button type=\"button\" class=\"kc-tile-btn\" onclick=\"toggleCallFullScreenMode()\">⛶ खोलें</button>" +
    "</div>" +
  "</div>";
}

function toggleSocialLiveBroadcast(activeFlag) {
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var me = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!me || !db) return;
  var plat = (document.getElementById("social-live-platform") && document.getElementById("social-live-platform").value) || chaupalSocialState.livePlatform || "YouTube Live";
  var skey = (document.getElementById("social-live-key") && document.getElementById("social-live-key").value) || chaupalSocialState.liveStreamKey || "";
  var isAct = (typeof activeFlag === "boolean") ? activeFlag : !chaupalSocialState.isLiveActive;
  chaupalSocialState.livePlatform = plat;
  chaupalSocialState.liveStreamKey = skey;
  try { if (skey) localStorage.setItem("kc_local_stream_key_v1", skey); } catch (e) {}
  chaupalSocialState.isLiveActive = isAct;
  // [SECURITY FIX] NEVER write private YouTube/Facebook streamKey into public Firestore!
  db.collection(ROOT_COL).doc("live_broadcast").set({
    active: isAct,
    platform: plat,
    hostEmail: me,
    hostName: (meObj && meObj.name) || me,
    updatedAt: Date.now()
  }, { merge: true }).catch(function() {});
  showToast(isAct ? "🔴 सजीव प्रसारण प्रारंभ!" : "सजीव प्रसारण बंद");
}

function ensureChaupalSocialCollections() {
  if (!Array.isArray(state.socialChats)) state.socialChats = [];
  if (!Array.isArray(state.socialGroups)) state.socialGroups = [];
  if (!Array.isArray(state.socialCallRequests)) state.socialCallRequests = [];
  if (!Array.isArray(state.socialPermissions)) state.socialPermissions = [];
  if (!Array.isArray(state.socialUsers)) state.socialUsers = [];
}

function getMySocialPermissionConfig(myEmail) {
  var me = normConfEmail(myEmail);
  var found = (state.socialPermissions || []).find(function(p) { return normConfEmail(p.ownerEmail) === me; });
  if (found) {
    return Object.assign({ mode: "open", allowGroupAuto: false, allowChat: true, allowCall: true, approvedEmails: [] }, found);
  }
  return { ownerEmail: me, mode: "open", allowGroupAuto: false, allowChat: true, allowCall: true, approvedEmails: [] };
}

function saveMySocialPermissionConfig(cfgOrMode, allowGroupAuto) {
  var cfg = null;
  var fromUiBtn = false;
  if (typeof cfgOrMode === "string") {
    fromUiBtn = true;
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
    if (!myEm) { showToast("कृपया पहले लॉगिन करें"); return; }
    var prev = getMySocialPermissionConfig(myEm);
    cfg = Object.assign({}, prev, {
      ownerEmail: myEm,
      mode: (cfgOrMode === "request") ? "request" : "open",
      allowGroupAuto: !!allowGroupAuto,
      allowChat: true,
      allowCall: true
    });
  } else if (cfgOrMode && typeof cfgOrMode === "object") {
    cfg = cfgOrMode;
  }
  if (!cfg || !cfg.ownerEmail) return;
  var em = normConfEmail(cfg.ownerEmail);
  var prevExisting = getMySocialPermissionConfig(em);
  var id = "perm_" + safeConfPeerKey(em);
  var docObj = {
    id: id,
    ownerEmail: em,
    mode: cfg.mode || prevExisting.mode || "open",
    allowGroupAuto: (typeof cfg.allowGroupAuto === "boolean") ? cfg.allowGroupAuto : !!prevExisting.allowGroupAuto,
    allowChat: cfg.allowChat !== false,
    allowCall: cfg.allowCall !== false,
    approvedEmails: Array.isArray(cfg.approvedEmails) ? cfg.approvedEmails.map(normConfEmail).filter(Boolean) : (prevExisting.approvedEmails || []),
    updatedAt: Date.now()
  };
  var idx = (state.socialPermissions || []).findIndex(function(p) { return normConfEmail(p.ownerEmail) === em; });
  if (idx >= 0) state.socialPermissions[idx] = docObj;
  else state.socialPermissions.push(docObj);
  cloudSaveDoc("social_permissions", id, docObj);
  if (fromUiBtn) {
    showToast("🔒 अनुमति सेटिंग सहेजी गई ✓");
    if (typeof renderChaupalSocial === "function") renderChaupalSocial();
  }
}

function isPeerApprovedByTarget(targetEmail, peerEmail) {
  var tEm = normConfEmail(targetEmail);
  var pEm = normConfEmail(peerEmail);
  if (!tEm || !pEm || tEm === pEm) return true;
  if (isMasterAdminEmail(pEm) || isMasterAdminEmail(tEm)) return true;
  var cfg = getMySocialPermissionConfig(tEm);
  if (cfg.mode !== "request") return true;
  if (Array.isArray(cfg.approvedEmails) && cfg.approvedEmails.indexOf(pEm) !== -1) return true;
  var hasReq = (state.socialCallRequests || []).some(function(r) {
    return r && normConfEmail(r.targetEmail || r.toEmail) === tEm && normConfEmail(r.requesterEmail || r.fromEmail) === pEm && r.status === "approved";
  });
  return !!hasReq;
}

function requestChatOrCallPermission(targetEmail, targetName, reqType) {
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var tEm = normConfEmail(targetEmail);
  if (!tEm || tEm === myEm) return;

  var reqId = "req_" + safeConfPeerKey(myEm) + "__" + safeConfPeerKey(tEm);
  // [v185 UNIFIED PERMISSION SCHEMA]: Write both canonical & legacy keys for 100% cross-version visibility!
  var reqTypeFinal = reqType || "both";
  var reqDoc = {
    id: reqId,
    requesterEmail: myEm,
    requesterName: myNm,
    targetEmail: tEm,
    targetName: (targetName || tEm).trim(),
    reqType: reqTypeFinal,
    fromEmail: myEm,
    fromName: myNm,
    toEmail: tEm,
    callType: reqTypeFinal,
    status: "pending",
    createdAt: Date.now()
  };
  var idx = (state.socialCallRequests || []).findIndex(function(r) { return r.id === reqId; });
  if (idx >= 0) state.socialCallRequests[idx] = reqDoc;
  else state.socialCallRequests.push(reqDoc);
  cloudSaveDoc("social_call_requests", reqId, reqDoc);
  if (typeof pushNotification === "function") {
    var reqTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: tEm }) : [tEm];
    reqTgts = reqTgts.filter(function(e) { return e && e !== myEm; });
    if (reqTgts.length) pushNotification("📞 संवाद/कॉल अनुमति अनुरोध", myNm + " (" + myEm + ") ने आपसे चैट/कॉल की अनुमति मांगी है।", "social_chat", myEm, reqTgts);
  }
  showToast("📨 अनुमति अनुरोध भेजा गया");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function respondToCallRequest(reqId, approveFlag) {
  var r = (state.socialCallRequests || []).find(function(x) { return x.id === reqId; });
  if (!r) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  var rTargetEm = normConfEmail(r.targetEmail || r.toEmail);
  var rReqEm = normConfEmail(r.requesterEmail || r.fromEmail);
  if (rTargetEm !== myEm && !isMasterAdminEmail(myEm)) return;

  r.status = approveFlag ? "approved" : "declined";
  r.respondedAt = Date.now();
  cloudSaveDoc("social_call_requests", r.id, r);

  if (approveFlag && myEm) {
    var cfg = getMySocialPermissionConfig(myEm);
    var list = Array.isArray(cfg.approvedEmails) ? cfg.approvedEmails.slice() : [];
    if (rReqEm && list.indexOf(rReqEm) === -1) list.push(rReqEm);
    saveMySocialPermissionConfig({
      ownerEmail: myEm,
      mode: cfg.mode || "open",
      allowGroupAuto: !!cfg.allowGroupAuto,
      allowChat: cfg.allowChat !== false,
      allowCall: cfg.allowCall !== false,
      approvedEmails: list
    });
  }
  if (typeof pushNotification === "function" && rReqEm) {
    var respTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: rReqEm }) : [rReqEm];
    respTgts = respTgts.filter(function(e) { return e && e !== myEm; });
    if (respTgts.length) pushNotification(
      approveFlag ? "✅ कॉल/चैट अनुमति स्वीकृत" : "❌ अनुरोध अस्वीकृत",
      (myEm) + " ने आपका अनुरोध " + (approveFlag ? "स्वीकार कर लिया है।" : "अस्वीकार किया है।"),
      "social_chat", myEm, respTgts
    );
  }
  showToast(approveFlag ? "अनुमति स्वीकृत ✓" : "अनुरोध अस्वीकृत");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

// [v201 IN-PLACE CHAT APPEND]: Appends sent message directly to active thread without destroying scroll or closing mobile keyboard!
function kcAppendSocialBubbleInPlace(threadId, msgObj) {
  var threadEl = document.getElementById(threadId);
  if (!threadEl || !msgObj) return false;
  var emptyPh = threadEl.querySelector("[data-kc-empty-thread]");
  if (emptyPh) emptyPh.remove();
  var div = document.createElement("div");
  div.className = "social-msg-bubble mine";
  div.innerHTML = "<div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>आप • " + formatTimeHi(msgObj.createdAt) + "</span></div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(msgObj.text) + "</div>";
  threadEl.appendChild(div);
  threadEl.scrollTop = threadEl.scrollHeight;
  return true;
}

window.kcRefreshActiveSocialThreadInPlace = function() {
  if (!window.chaupalSocialState || !window.state) return false;
  var me = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  if (!me || !me.email) return false;
  var _blk = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
  if (chaupalSocialState.subTab === "chat") {
    var dmEl = document.getElementById("kc-social-dm-thread");
    var peerEm = normConfEmail(chaupalSocialState.selectedPeerEmail);
    if (!dmEl || !peerEm) return false;
    var dmMsgs = (state.socialChats || []).filter(function(m) {
      if (!m) return false;
      var isDm = (m.scope === "dm") || (!m.scope && !m.groupId && (m.senderEmail || m.fromEmail) && (m.receiverEmail || m.toEmail));
      if (!isDm) return false;
      var sEm = normConfEmail(m.senderEmail || m.fromEmail);
      var rEm = normConfEmail(m.receiverEmail || m.toEmail);
      var sNm = String(m.senderName || m.fromName || "").trim();
      if (_blk.length && ((sNm && _blk.indexOf(sNm) !== -1) || (sEm && _blk.indexOf(sEm) !== -1))) return false;
      return (sEm === me.email && rEm === peerEm) || (sEm === peerEm && rEm === me.email);
    }).sort(function(a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });
    dmEl.innerHTML = dmMsgs.length ? dmMsgs.map(function(m) {
      var sE = normConfEmail(m.senderEmail || m.fromEmail);
      var sN = m.senderName || m.fromName || sE;
      var mine = (sE === me.email);
      var repB = !mine ? (" <button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट / ब्लॉक\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('social_chat', dec('" + arg(m.id || "") + "'), dec('" + arg((m.text || "").slice(0, 60)) + "'), dec('" + arg(sN || "") + "'))\">🚩</button>") : "";
      return "<div class=\"social-msg-bubble " + (mine ? "mine" : "") + "\"><div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>" + esc(mine ? "आप" : sN) + " • " + formatTimeHi(m.createdAt) + "</span>" + repB + "</div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(m.text) + "</div></div>";
    }).join("") : "<div data-kc-empty-thread=\"1\" style=\"text-align:center; color:var(--text-muted); font-size:13px; padding:16px;\">संवाद शुरू करने के लिए पहला संदेश लिखें।</div>";
    dmEl.scrollTop = dmEl.scrollHeight;
    return true;
  }
  if (chaupalSocialState.subTab === "groups") {
    var grpEl = document.getElementById("kc-social-grp-thread");
    var gid = chaupalSocialState.selectedGroupId || "";
    var curG = (state.socialGroups || []).find(function(x) { return x && x.id === gid; });
    if (!grpEl || !curG) return false;
    var seenG = {}, gMsgs = [];
    var rawG = (state.socialChats || []).filter(function(m) { return m && m.scope === "group" && m.groupId === curG.id; }).concat(Array.isArray(curG.messages) ? curG.messages : []);
    rawG.forEach(function(m) {
      if (!m) return;
      var gE = normConfEmail(m.senderEmail || m.fromEmail), gN = String(m.senderName || m.fromName || "").trim();
      if (_blk.length && ((gN && _blk.indexOf(gN) !== -1) || (gE && _blk.indexOf(gE) !== -1))) return;
      var dk = m.id || (gE + "|" + Number(m.createdAt || 0) + "|" + String(m.text || "").slice(0, 32));
      if (seenG[dk]) return; seenG[dk] = true; gMsgs.push(m);
    });
    gMsgs.sort(function(a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });
    grpEl.innerHTML = gMsgs.length ? gMsgs.map(function(m) {
      var sE = normConfEmail(m.senderEmail || m.fromEmail), sN = m.senderName || m.fromName || sE, mine = (sE === me.email);
      var repB = !mine ? (" <button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट / ब्लॉक\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('social_chat', dec('" + arg(m.id || "") + "'), dec('" + arg((m.text || "").slice(0, 60)) + "'), dec('" + arg(sN || "") + "'))\">🚩</button>") : "";
      return "<div class=\"social-msg-bubble " + (mine ? "mine" : "") + "\"><div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>" + esc(mine ? "आप" : sN) + " • " + formatTimeHi(m.createdAt) + "</span>" + repB + "</div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(m.text) + "</div></div>";
    }).join("") : "<div data-kc-empty-thread=\"1\" style=\"text-align:center; color:var(--text-muted); font-size:13px; padding:16px;\">इस ग्रुप में अभी कोई संदेश नहीं है।</div>";
    grpEl.scrollTop = grpEl.scrollHeight;
    return true;
  }
  return false;
};

function sendSocialDirectChat() {
  var inp = document.getElementById("social-chat-input") || document.getElementById("social-dm-input");
  var txt = inp ? inp.value.trim() : "";
  if (!txt) return;
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var tEm = normConfEmail(chaupalSocialState.selectedPeerEmail);
  if (!tEm) { showToast("कृपया पहले कोई सदस्य चुनें"); return; }
  // [v201 DM PRIVACY FIX]: Strictly verify recipient approval (sender "open" mode MUST NOT bypass recipient "request" mode!)
  if (!isPeerApprovedByTarget(tEm, myEm)) {
    showToast("पहले इस सदस्य से चैट की अनुमति लें");
    return;
  }
  var id = "dm_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var pairParts = (myEm === tEm) ? [myEm] : [myEm, tEm].sort();
  // [v185 UNIFIED DM SCHEMA] + [v201 SCOPED PARTICIPANTS]: Write participants array for private Firestore query scoping!
  var docObj = {
    id: id,
    scope: "dm",
    participants: pairParts,
    senderEmail: myEm,
    senderName: myNm,
    receiverEmail: tEm,
    fromEmail: myEm,
    fromName: myNm,
    toEmail: tEm,
    text: txt,
    createdAt: Date.now()
  };
  state.socialChats.push(docObj);
  cloudSaveDoc("social_chats", id, docObj);
  if (typeof window.kcSendFreePush === "function" && tEm && tEm !== myEm) {
    var dmTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: tEm }) : [tEm];
    dmTgts = dmTgts.filter(function(e) { return e && e !== myEm; });
    if (dmTgts.length) window.kcSendFreePush({
      type: "social_chat",
      targetEmails: dmTgts,
      title: "💬 " + myNm,
      body: txt.slice(0, 140),
      targetId: myEm,
      excludeEmail: myEm
    });
  }
  if (inp) { inp.value = ""; try { inp.focus(); } catch (eF) {} }
  if (!kcAppendSocialBubbleInPlace("kc-social-dm-thread", docObj)) {
    if (typeof renderChaupalSocial === "function") renderChaupalSocial();
  }
}

function createSocialGroup() {
  if (!state.currentUser || !state.currentUser.email) { showToast("कृपया पहले लॉगिन करें"); return; }
  var nameEl = document.getElementById("soc-grp-name") || document.getElementById("social-new-group-name");
  var topicEl = document.getElementById("soc-grp-topic");
  var gName = nameEl ? nameEl.value.trim() : "";
  var gTopic = topicEl ? topicEl.value.trim() : "";
  if (!gName) { showToast("कृपया ग्रुप का नाम लिखें"); return; }
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || state.currentUser.email);
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  var gid = "grp_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var grpDoc = {
    id: gid,
    name: gName,
    topic: gTopic,
    ownerEmail: myEm,
    ownerName: myNm,
    members: [myEm],
    invitedEmails: [],
    messages: [],
    createdAt: Date.now()
  };
  state.socialGroups.unshift(grpDoc);
  chaupalSocialState.selectedGroupId = gid;
  cloudSaveDoc("social_groups", gid, grpDoc);
  if (nameEl) nameEl.value = "";
  if (topicEl) topicEl.value = "";
  showToast("👥 ग्रुप “" + gName + "” तैयार हुआ ✓");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function inviteMemberToSocialGroup(groupId, targetEmail) {
  var targetGid = groupId || (chaupalSocialState && chaupalSocialState.selectedGroupId) || "";
  var g = (state.socialGroups || []).find(function(x) { return x.id === targetGid; });
  var selEl = document.getElementById("soc-grp-invite-sel");
  var tEm = normConfEmail(targetEmail || (selEl ? selEl.value : ""));
  if (!g) { showToast("कृपया पहले कोई ग्रुप चुनें"); return; }
  if (!tEm) { showToast("कृपया सूची से कोई सदस्य चुनें"); return; }
  var inv = Array.isArray(g.invitedEmails) ? g.invitedEmails.map(normConfEmail).filter(Boolean) : [];
  if (Array.isArray(g.invites)) {
    g.invites.forEach(function(le) { var neL = normConfEmail(le); if (neL && inv.indexOf(neL) === -1) inv.push(neL); });
  }
  var mems = Array.isArray(g.members) ? g.members.map(normConfEmail).filter(Boolean) : [];
  if (mems.indexOf(tEm) !== -1) { showToast("यह सदस्य पहले से ग्रुप में हैं"); return; }
  var tCfg = getMySocialPermissionConfig(tEm);
  if (tCfg && tCfg.allowGroupAuto) {
    mems.push(tEm);
    g.members = mems;
    g.invitedEmails = inv.filter(function(e) { return normConfEmail(e) !== tEm; });
    if (Array.isArray(g.invites)) g.invites = g.invites.filter(function(e) { return normConfEmail(e) !== tEm; });
  } else {
    if (inv.indexOf(tEm) === -1) inv.push(tEm);
    g.invitedEmails = inv;
  }
  cloudSaveDoc("social_groups", g.id, g);
  if (typeof pushNotification === "function") {
    var invGrpTgts = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: tEm }) : [tEm];
    if (invGrpTgts.indexOf(tEm) === -1) invGrpTgts.unshift(tEm);
    pushNotification(
      (tCfg && tCfg.allowGroupAuto) ? "👥 ग्रुप में जोड़ा गया" : "👥 ग्रुप आमंत्रण",
      (g.ownerName || g.ownerEmail) + " ने आपको ग्रुप “" + g.name + "” में आमंत्रित किया है।",
      "social_group", g.id, invGrpTgts
    );
  }
  if (selEl) selEl.value = "";
  showToast((tCfg && tCfg.allowGroupAuto) ? "सदस्य ग्रुप में जुड़ गए ✓" : "आमंत्रण भेजा गया ✓");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function respondToGroupInvite(groupId, acceptFlag) {
  var g = (state.socialGroups || []).find(function(x) { return x.id === groupId; });
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!g || !myEm) return;
  g.invitedEmails = (g.invitedEmails || []).filter(function(e) { return normConfEmail(e) !== myEm; });
  if (Array.isArray(g.invites)) g.invites = g.invites.filter(function(e) { return normConfEmail(e) !== myEm; });
  var mems = Array.isArray(g.members) ? g.members.map(normConfEmail).filter(Boolean) : [];
  if (acceptFlag && mems.indexOf(myEm) === -1) mems.push(myEm);
  g.members = mems;
  cloudSaveDoc("social_groups", g.id, g);
  showToast(acceptFlag ? "ग्रुप में जुड़ गए ✓" : "आमंत्रण अस्वीकृत");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function sendSocialGroupMessage(groupId) {
  var targetGid = groupId || (chaupalSocialState && chaupalSocialState.selectedGroupId) || "";
  var g = (state.socialGroups || []).find(function(x) { return x.id === targetGid; });
  var inp = document.getElementById("soc-grp-msg-in") || document.getElementById("social-grp-msg-input");
  var txt = inp ? inp.value.trim() : "";
  if (!g || !txt) return;
  var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
  var myEm = normConfEmail((meObj && meObj.email) || (state.currentUser && state.currentUser.email) || "");
  if (!myEm) { showToast("कृपया पहले लॉगिन करें"); return; }
  var gMemsChk = Array.isArray(g.members) ? g.members.map(normConfEmail).filter(Boolean) : [];
  if (gMemsChk.length && gMemsChk.indexOf(myEm) === -1 && normConfEmail(g.ownerEmail) !== myEm && !isMasterAdminEmail(myEm)) {
    showToast("🔒 इस ग्रुप में संदेश भेजने हेतु पहले ग्रुप सदस्य बनें");
    return;
  }
  var myNm = (meObj && meObj.name) || (state.currentUser && state.currentUser.displayName) || myEm;
  // [v185 UNIFIED GROUP CHAT SCHEMA]: Save in social_chats (zero 1MB social_groups doc bloat!) with both canonical & legacy keys!
  var msgId = "gm_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  var grpDocObj = {
    id: msgId,
    scope: "group",
    groupId: g.id,
    senderEmail: myEm,
    senderName: myNm,
    fromEmail: myEm,
    fromName: myNm,
    text: txt,
    createdAt: Date.now()
  };
  if (!Array.isArray(state.socialChats)) state.socialChats = [];
  state.socialChats.push(grpDocObj);
  cloudSaveDoc("social_chats", msgId, grpDocObj);
  if (typeof window.kcSendFreePush === "function" && Array.isArray(g.members)) {
    var grpTargets = [];
    g.members.forEach(function(m) {
      var em = normConfEmail(m);
      if (!em || em === myEm) return;
      var expG = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails({ email: em }) : [em];
      expG.forEach(function(e) { if (e && e !== myEm && grpTargets.indexOf(e) === -1) grpTargets.push(e); });
    });
    if (grpTargets.length) {
      window.kcSendFreePush({
        type: "social_group",
        targetEmails: grpTargets,
        title: "👥 " + (g.name || "चौपाल ग्रुप") + " — " + myNm,
        body: txt.slice(0, 140),
        targetId: g.id,
        excludeEmail: myEm
      });
    }
  }
  if (inp) { inp.value = ""; try { inp.focus(); } catch (eFg) {} }
  if (!kcAppendSocialBubbleInPlace("kc-social-grp-thread", grpDocObj)) {
    if (typeof renderChaupalSocial === "function") renderChaupalSocial();
  }
}

function openChaupalSocial(subTabOverride) {
  if (typeof window.kcIsRemoteFeatureEnabled === "function" && !window.kcIsRemoteFeatureEnabled("enableSocialCall")) return;
  if (subTabOverride) chaupalSocialState.subTab = subTabOverride;
  if (typeof switchTab === "function") switchTab("social");
  if (typeof renderChaupalSocial === "function") renderChaupalSocial();
}

function renderChaupalSocial() {
  var box = document.getElementById("chaupal-social-body");
  if (!box) return;
  ensureChaupalSocialCollections();
  var me = getCurrentMemberIdentity();
  if (!me) {
    box.innerHTML =
      "<div class=\"auth-gate-box\" style=\"text-align:center;\">" +
        "<div style=\"font-size:44px; margin-bottom:6px;\">🎙️</div>" +
        "<h2 class=\"font-royal\" style=\"font-size:24px; color:var(--primary); margin:0 0 6px;\">चौपाल सोशल — चैट, ग्रुप व कॉल</h2>" +
        "<p class=\"font-literary\" style=\"font-size:14px; color:var(--text-muted); margin:0 0 14px;\">तुरंत लाइव 1-ऑन-1 व ग्रुप चैट, असीमित-सदस्य ऑडियो/वीडियो कॉन्फ्रेंस कॉल, कमज़ोर नेटवर्क अनुकूल मोड और कॉन्फ्रेंस लाइव के लिए लॉगिन करें।</p>" +
        "<button class=\"google-auth-btn\" style=\"max-width:340px; margin:0 auto 10px;\" onclick=\"signInWithGoogle(\'poet\')\"><span>🔐</span><span>ईमेल व पासवर्ड से लॉगिन करें</span></button>" +
        "<div><button class=\"action-btn primary\" onclick=\"openSubmitModal(\'poet\')\">ईमेल से लॉगिन करें →</button></div>" +
      "</div>";
    return;
  }

  var members = getAllCallableMembers(me.email);
  if (!chaupalSocialState.selectedPeerEmail && members.length) {
    chaupalSocialState.selectedPeerEmail = (members[0].email || "").toLowerCase().trim();
  }
  var activePeerEm = (chaupalSocialState.selectedPeerEmail || "").toLowerCase().trim();
  var activePeerObj = members.find(function(pt) { return (pt.email || "").toLowerCase().trim() === activePeerEm; }) || null;
  // [v185 REAL PRIVACY CHECK]: Use real isPeerApprovedByTarget (Master Admin + default mode:"open" stay seamless!)
  var approvedPeer = activePeerEm ? isPeerApprovedByTarget(activePeerEm, me.email) : true;
  if (chaupalSocialState.activeCallSession && Array.isArray(chaupalSocialState.activeCallSession.participants)) {
    var hasRemoteConn = chaupalSocialState.activeCallSession.participants.some(function(ptx) {
      var pe = (ptx.email || "").toLowerCase().trim();
      return pe && pe !== me.email && (ptx.status === "connected" || ptx.status === "accepted");
    });
    if (hasRemoteConn) {
      chaupalSocialState.activeCallSession.status = "connected";
      stopRingtoneSynth();
    }
  }

  var incomingReqs = (state.socialCallRequests || []).filter(function(r) {
    return r && normConfEmail(r.targetEmail || r.toEmail) === me.email && r.status === "pending";
  });
  var myInvites = (state.socialGroups || []).filter(function(g) {
    if (!g) return false;
    var invArr = (Array.isArray(g.invitedEmails) ? g.invitedEmails : []).concat(Array.isArray(g.invites) ? g.invites : []);
    return invArr.some(function(e) { return normConfEmail(e) === me.email; });
  });
  var myGroups = (state.socialGroups || []).filter(function(g) {
    if (!g) return false;
    var memList = Array.isArray(g.members) ? g.members.map(normConfEmail) : [];
    return !memList.length || memList.indexOf(me.email) !== -1 || normConfEmail(g.ownerEmail) === me.email;
  });
  var curGroup = myGroups.find(function(g) { return g.id === chaupalSocialState.selectedGroupId; }) || myGroups[0] || null;
  if (curGroup) chaupalSocialState.selectedGroupId = curGroup.id;

  var permCfg = getMySocialPermissionConfig(me.email);
  var netLabel = chaupalSocialState.networkMode === "uhd"
    ? "✨ Ultra HD (तेज़ वाई-फ़ाई / 5G)"
    : (chaupalSocialState.networkMode === "low_data" ? "📶 पुअर नेटवर्क ऑडियो-स्मूद (कम डेटा)" : "⚡ ऑटो-अडैप्टिव (नेटवर्क अनुसार स्वयं समायोजित)");

  var incomingBannerHtml = "";
  if (chaupalSocialState.incomingCallDoc) {
    var incD = chaupalSocialState.incomingCallDoc;
    incomingBannerHtml =
      "<div class=\"call-stage-card\" style=\"border-color:#4ADE80; background:linear-gradient(155deg, #14532D 0%, #052E16 100%);\">" +
        "<div style=\"font-size:12px; color:#86EFAC; font-weight:700;\">📞 आने वाली " + (incD.callType === "audio" ? "ऑडियो कॉल" : "वीडियो कॉल") + "</div>" +
        "<h4 class=\"font-royal\" style=\"font-size:20px; color:#FFFDF7; margin:6px 0 8px;\">" + esc(incD.callerName || incD.callerEmail || "रचनाकार") + " आपसे जुड़ना चाहते हैं</h4>" +
        "<div style=\"display:flex; gap:10px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"btn-approve\" onclick=\"acceptIncomingCall()\">✅ कॉल स्वीकार करें</button>" +
          "<button type=\"button\" class=\"btn-reject\" onclick=\"declineIncomingCall()\">❌ अस्वीकार करें</button>" +
        "</div>" +
      "</div>";
  }

  var subNavHtml =
    "<div class=\"social-subnav\">" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "chat" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'chat\'; renderChaupalSocial()\">💬 सीधा चैट (सबके लिए लाइव)</button>" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "groups" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'groups\'; renderChaupalSocial()\">👥 ग्रुप व निमंत्रण (" + myInvites.length + ")</button>" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "call" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'call\'; renderChaupalSocial()\">🎥 कॉन्फ्रेंस कॉल (असीमित)</button>" +
      "<button type=\"button\" class=\"social-subbtn " + (chaupalSocialState.subTab === "privacy" ? "active" : "") + "\" onclick=\"chaupalSocialState.subTab=\'privacy\'; renderChaupalSocial()\">🔒 मेरी अनुमतियाँ</button>" +
    "</div>";

  var callStageHtml = chaupalSocialState.activeCallSession
    ? renderActiveCallStageHTML(chaupalSocialState.activeCallSession)
    : "";

  var paneHtml = "";
  if (chaupalSocialState.subTab === "chat") {
    var reqBoxes = incomingReqs.length ? ("<div class=\"form-box\" style=\"border-color:var(--gold);\"><h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">🔔 प्राप्त कॉल / चैट अनुमति अनुरोध</h4>" + incomingReqs.map(function(r) {
      var rDispName = r.requesterName || r.fromName || r.requesterEmail || r.fromEmail || "सदस्य";
      var rKind = r.reqType || r.callType || "both";
      var rSubLbl = (rKind === "audio") ? "ऑडियो कॉल व चैट अनुरोध" : ((rKind === "video") ? "वीडियो कॉल व चैट अनुरोध" : "चैट व कॉल अनुमति अनुरोध");
      return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(rDispName) + "</div><div class=\"admin-item-sub\">" + esc(rSubLbl) + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"btn-approve\" onclick=\"respondToCallRequest(dec(\'" + arg(r.id) + "\'), true)\">✅ अनुमति दें</button><button type=\"button\" class=\"btn-reject\" onclick=\"respondToCallRequest(dec(\'" + arg(r.id) + "\'), false)\">✕ मना करें</button></div></div>";
    }).join("") + "</div>") : "";

    var _blkSoc = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var threadMsgs = (state.socialChats || []).filter(function(m) {
      if (!m) return false;
      var isDmMsg = (m.scope === "dm") || (!m.scope && !m.groupId && (m.senderEmail || m.fromEmail) && (m.receiverEmail || m.toEmail));
      if (!isDmMsg) return false;
      var sEm = normConfEmail(m.senderEmail || m.fromEmail);
      var rEm = normConfEmail(m.receiverEmail || m.toEmail);
      var sNm = String(m.senderName || m.fromName || "").trim();
      if (_blkSoc.length && ((sNm && _blkSoc.indexOf(sNm) !== -1) || (sEm && _blkSoc.indexOf(sEm) !== -1))) return false;
      if (!activePeerEm && isMasterAdminEmail(me.email)) return sEm === me.email;
      if (!activePeerEm) return false;
      return (sEm === me.email && rEm === activePeerEm) || (sEm === activePeerEm && rEm === me.email);
    }).sort(function(a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });

    window.kcFilterSocialChatMembersInPlace = function(val) {
      chaupalSocialState.chatMemberSearch = String(val || "");
      var q = chaupalSocialState.chatMemberSearch.trim();
      var listEl = document.getElementById("kc-soc-chat-member-list");
      var cntEl = document.getElementById("kc-soc-chat-member-cnt");
      if (!listEl) return;
      var items = listEl.querySelectorAll(".kc-soc-member-row");
      var vis = 0;
      for (var i = 0; i < items.length; i++) {
        var hay = items[i].getAttribute("data-hay") || items[i].textContent || "";
        var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
        items[i].style.display = ok ? "flex" : "none";
        if (ok) vis++;
      }
      if (cntEl) cntEl.textContent = vis + " / " + items.length;
    };
    window.kcPickSocialChatPeer = function(emVal) {
      chaupalSocialState.selectedPeerEmail = String(emVal || "").toLowerCase().trim();
      chaupalSocialState.chatPickerOpen = false;
      renderChaupalSocial();
    };
    window.kcToggleSocialChatPicker = function() {
      chaupalSocialState.chatPickerOpen = !chaupalSocialState.chatPickerOpen;
      renderChaupalSocial();
    };
    var chatQ = String(chaupalSocialState.chatMemberSearch || "");
    var showChatList = !!(chaupalSocialState.chatPickerOpen || !activePeerEm || chatQ.trim());
    var sortedChatMembers = members.slice().sort(function(a, b) {
      var aAct = isPersonCurrentlyActive(a) ? 1 : 0;
      var bAct = isPersonCurrentlyActive(b) ? 1 : 0;
      if (aAct !== bAct) return bAct - aAct;
      return String(a.name || "").localeCompare(String(b.name || ""), "hi");
    });
    var chatMemberPickerHtml =
      "<div style=\"margin-bottom:10px;\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; flex-wrap:wrap;\">" +
          "<label style=\"margin:0; font-size:12.5px; font-weight:800; color:var(--primary);\">💬 सदस्य चुनें (चैट व कॉल • <span id=\"kc-soc-chat-member-cnt\">" + sortedChatMembers.length + "</span>)</label>" +
          (activePeerObj ? ("<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"kcToggleSocialChatPicker()\">" + (showChatList ? "▲ सूची समेटें" : "🔍 दूसरा सदस्य खोजें") + "</button>") : "") +
        "</div>" +
        (activePeerObj && !showChatList
          ? ("<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 11px; border-radius:12px; background:var(--gold-soft); border:1.5px solid var(--gold); margin-bottom:6px;\">" +
              "<div style=\"min-width:0;\"><strong style=\"color:var(--primary); font-size:14px;\">👤 " + esc(activePeerObj.name) + "</strong>" + (activePeerObj.city ? (" <span style=\"font-size:11.5px; color:var(--text-muted);\">• " + esc(activePeerObj.city) + "</span>") : "") + "</div>" +
              "<span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">चयनित</span>" +
            "</div>")
          : ("<div class=\"search-box\" style=\"margin:0 0 7px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" value=\"" + esc(chatQ) + "\" placeholder=\"नाम, शहर या ईमेल से सदस्य तुरंत खोजें…\" oninput=\"kcFilterSocialChatMembersInPlace(this.value)\" /></div>" +
             "<div id=\"kc-soc-chat-member-list\" style=\"display:flex; flex-direction:column; gap:5px; max-height:215px; overflow-y:auto; padding:6px; border-radius:12px; border:1px solid var(--border); background:var(--bg);\">" +
               (sortedChatMembers.length ? sortedChatMembers.map(function(pt) {
                 var pem = (pt.email || pt.ownerEmail || "").toLowerCase().trim();
                 var isSel = (pem === activePeerEm);
                 var isAct = isPersonCurrentlyActive(pt);
                 var hay = (pt.name || "") + " " + (pt.city || "") + " " + pem;
                 return "<div class=\"kc-soc-member-row\" data-hay=\"" + esc(hay) + "\" onclick=\"kcPickSocialChatPeer(dec('" + arg(pem) + "'))\" style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 9px; border-radius:10px; cursor:pointer; background:" + (isSel ? "var(--gold-soft)" : "var(--bg-elevated)") + "; border:1px solid " + (isSel ? "var(--gold)" : "var(--border)") + ";\">" +
                   "<div style=\"min-width:0; flex:1;\">" +
                     "<div style=\"font-size:13px; font-weight:800; color:var(--primary); display:flex; align-items:center; gap:5px;\">" + (isAct ? "<span style=\"width:8px;height:8px;border-radius:50%;background:#16A34A;display:inline-block;flex-shrink:0;\"></span>" : "") + "<span>" + esc(pt.name) + "</span></div>" +
                     (pt.city ? ("<div style=\"font-size:11px; color:var(--text-muted);\">📍 " + esc(pt.city) + "</div>") : "") +
                   "</div>" +
                   "<div style=\"display:flex; gap:4px; flex-shrink:0;\" onclick=\"event.stopPropagation()\">" +
                     "<button type=\"button\" class=\"sm-btn\" style=\"padding:4px 8px; font-size:11.5px;\" onclick=\"kcPickSocialChatPeer(dec('" + arg(pem) + "'))\">💬</button>" +
                     "<button type=\"button\" class=\"sm-btn\" style=\"padding:4px 8px; font-size:11.5px;\" onclick=\"startChaupalCallSession('audio', dec('" + arg(pt.name || pem) + "'), dec('" + arg(pem) + "'), dec('" + arg(pt.name || "") + "'))\">🎙️</button>" +
                     "<button type=\"button\" class=\"sm-btn\" style=\"padding:4px 8px; font-size:11.5px;\" onclick=\"startChaupalCallSession('video', dec('" + arg(pt.name || pem) + "'), dec('" + arg(pem) + "'), dec('" + arg(pt.name || "") + "'))\">🎥</button>" +
                   "</div>" +
                 "</div>";
               }).join("") : "<div style=\"padding:10px; font-size:12.5px; color:var(--text-muted);\">कोई सदस्य उपलब्ध नहीं है।</div>") +
             "</div>")) +
      "</div>";

    paneHtml = reqBoxes +
      "<div class=\"form-box\">" +
        chatMemberPickerHtml +
        (activePeerEm && (approvedPeer || isMasterAdminEmail(me.email))
          ? ("<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
               "<span class=\"mini-badge\">" + (isMasterAdminEmail(me.email) ? "👑 मुख्य एडमिन सीधी पहुँच" : "✅ अनुमति स्वीकृत") + "</span>" +
               "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startChaupalCallSession(\'audio\', dec(\'" + arg((activePeerObj && activePeerObj.name) || activePeerEm || "सदस्य") + "\'), dec(\'" + arg(activePeerEm) + "\'), dec(\'" + arg((activePeerObj && activePeerObj.name) || "") + "\'))\">🎙️ ऑडियो कॉल</button>" +
               "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startChaupalCallSession(\'video\', dec(\'" + arg((activePeerObj && activePeerObj.name) || activePeerEm || "सदस्य") + "\'), dec(\'" + arg(activePeerEm) + "\'), dec(\'" + arg((activePeerObj && activePeerObj.name) || "") + "\'))\">🎥 वीडियो कॉल</button>" +
             "</div>" +
             "<div id=\"kc-social-dm-thread\" class=\"social-thread-box\">" +
               (threadMsgs.length ? threadMsgs.map(function(m) {
                 var mSndrEm = normConfEmail(m.senderEmail || m.fromEmail);
                 var mSndrNm = m.senderName || m.fromName || mSndrEm;
                 var mine = (mSndrEm === me.email);
                 var _repDmBtn = !mine ? (" <button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट / ब्लॉक\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('social_chat', dec('" + arg(m.id || "") + "'), dec('" + arg((m.text || "").slice(0, 60)) + "'), dec('" + arg(mSndrNm || "") + "'))\">🚩</button>") : "";
                 return "<div class=\"social-msg-bubble " + (mine ? "mine" : "") + "\"><div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>" + esc(mine ? "आप" : mSndrNm) + " • " + formatTimeHi(m.createdAt) + "</span>" + _repDmBtn + "</div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(m.text) + "</div></div>";
               }).join("") : "<div data-kc-empty-thread=\"1\" style=\"text-align:center; color:var(--text-muted); font-size:13px; padding:16px;\">संवाद शुरू करने के लिए पहला संदेश लिखें।</div>") +
             "</div>" +
             "<div style=\"display:flex; gap:8px;\"><input id=\"social-chat-input\" placeholder=\"संदेश लिखें...\" style=\"flex:1; padding:10px 12px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\" onkeydown=\"if(event.key===\'Enter\') sendSocialDirectChat()\" /><button type=\"button\" class=\"action-btn primary\" onclick=\"sendSocialDirectChat()\">भेजें</button></div>")
          : (activePeerEm
              ? ("<div class=\"my-profile-card\" style=\"text-align:center;\"><div style=\"font-weight:700; color:var(--primary); margin-bottom:5px;\">🔒 चैट व कॉल के लिए अनुमति आवश्यक है</div><div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:10px;\">" + esc((activePeerObj && activePeerObj.name) || activePeerEm) + " को चैट व ऑडियो/वीडियो कॉल अनुरोध भेजें। स्वीकृति मिलते ही चैट व कॉल खुल जाएगी।</div><button type=\"button\" class=\"action-btn primary\" onclick=\"requestChatOrCallPermission(dec(\'" + arg(activePeerEm) + "\'), dec(\'" + arg((activePeerObj && activePeerObj.name) || activePeerEm) + "\'), \'video\')\">📩 चैट व कॉल अनुमति अनुरोध भेजें</button></div>")
              : "")) +
      "</div>";
  } else if (chaupalSocialState.subTab === "groups") {
    var invHtml = myInvites.length ? ("<div class=\"form-box\" style=\"border-color:var(--gold);\"><h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">✉️ ग्रुप में जुड़ने के निमंत्रण</h4>" + myInvites.map(function(g) {
      return "<div class=\"admin-list-item\"><div class=\"admin-item-info\"><div class=\"admin-item-title\">" + esc(g.name) + "</div><div class=\"admin-item-sub\">" + esc(g.topic || "") + " • आमंत्रक: " + esc(g.ownerName || "") + "</div></div><div class=\"admin-item-btns\"><button type=\"button\" class=\"btn-approve\" onclick=\"respondToGroupInvite(dec(\'" + arg(g.id) + "\'), true)\">✅ जुड़ें</button><button type=\"button\" class=\"btn-reject\" onclick=\"respondToGroupInvite(dec(\'" + arg(g.id) + "\'), false)\">✕ अस्वीकार</button></div></div>";
    }).join("") + "</div>") : "";

    var _blkGrp = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var grpMsgs = [];
    if (curGroup) {
      var seenGrpIds = {};
      var rawGrpAll = (state.socialChats || []).filter(function(m) { return m && m.scope === "group" && m.groupId === curGroup.id; })
        .concat(Array.isArray(curGroup.messages) ? curGroup.messages : []);
      rawGrpAll.forEach(function(m) {
        if (!m) return;
        var gEm = normConfEmail(m.senderEmail || m.fromEmail);
        var gNm = String(m.senderName || m.fromName || "").trim();
        if (_blkGrp.length && ((gNm && _blkGrp.indexOf(gNm) !== -1) || (gEm && _blkGrp.indexOf(gEm) !== -1))) return;
        var dedupK = m.id || (gEm + "|" + Number(m.createdAt || 0) + "|" + String(m.text || "").slice(0, 32));
        if (seenGrpIds[dedupK]) return;
        seenGrpIds[dedupK] = true;
        grpMsgs.push(m);
      });
      grpMsgs.sort(function(a, b) { return Number(a.createdAt || 0) - Number(b.createdAt || 0); });
    }
    var grpMemberEmails = (curGroup && Array.isArray(curGroup.members) && curGroup.members.length)
      ? curGroup.members.filter(function(e) { return (e || "").toLowerCase().trim() !== me.email; })
      : members.map(function(m) { return m.email; });

    paneHtml = invHtml +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">➕ नया चौपाल ग्रुप बनाएँ</h4>" +
        "<div class=\"two-fields\"><div class=\"field\"><label>ग्रुप का नाम *</label><input id=\"soc-grp-name\" placeholder=\"जैसे: छंद अभ्यास मंडल\" /></div><div class=\"field\"><label>विषय</label><input id=\"soc-grp-topic\" placeholder=\"जैसे: दोहा व गीत कार्यशाला\" /></div></div>" +
        "<button type=\"button\" class=\"action-btn gold\" onclick=\"createSocialGroup()\">✓ ग्रुप बनाएँ</button>" +
      "</div>" +
      "<div class=\"form-box\">" +
        "<div class=\"field\"><label>सक्रिय ग्रुप चुनें</label><select onchange=\"chaupalSocialState.selectedGroupId=this.value; renderChaupalSocial()\">" + myGroups.map(function(g) {
          return "<option value=\"" + esc(g.id) + "\" " + (curGroup && curGroup.id === g.id ? "selected" : "") + ">" + esc(g.name) + "</option>";
        }).join("") + "</select></div>" +
        (curGroup ? (
          "<div class=\"field\"><label>अनुमति द्वारा सदस्य को ग्रुप में आमंत्रित करें</label>" +
            "<div class=\"search-box\" style=\"margin:0 0 6px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"ग्रुप निमंत्रण हेतु सदस्य खोजें…\" oninput=\"kcFilterSelectOptionsInPlace('soc-grp-invite-sel', this.value)\" /></div>" +
            "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\"><select id=\"soc-grp-invite-sel\" style=\"flex:1; min-width:180px; padding:9px; border-radius:10px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\"><option value=\"\">— सदस्य चुनें —</option>" + members.map(function(pt) {
            var pem = (pt.email || pt.ownerEmail || "").toLowerCase().trim();
            return "<option value=\"" + esc(pem) + "\">" + esc(pt.name) + (pt.city ? (" • " + esc(pt.city)) : "") + "</option>";
          }).join("") + "</select><button type=\"button\" class=\"sm-btn\" onclick=\"inviteMemberToSocialGroup()\">📩 निमंत्रण भेजें</button></div></div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;\">" +
            "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startGroupConferenceCall(\'audio\', dec(\'" + arg(curGroup.id) + "\'))\">🎙️ ग्रुप ऑडियो कॉल (" + (grpMemberEmails.length + 1) + ")</button>" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"startGroupConferenceCall(\'video\', dec(\'" + arg(curGroup.id) + "\'))\">🎥 ग्रुप वीडियो कॉन्फ्रेंस (" + (grpMemberEmails.length + 1) + ")</button>" +
          "</div>" +
          "<div id=\"kc-social-grp-thread\" class=\"social-thread-box\">" +
            (grpMsgs.length ? grpMsgs.map(function(m) {
              var gSndrEm = normConfEmail(m.senderEmail || m.fromEmail);
              var gSndrNm = m.senderName || m.fromName || gSndrEm;
              var mine = (gSndrEm === me.email);
              var _repGrpBtn = !mine ? (" <button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px;font-size:10px;color:#D9264E;\" title=\"रिपोर्ट / ब्लॉक\" onclick=\"if(typeof kcOpenUgcReportModal==='function')kcOpenUgcReportModal('social_chat', dec('" + arg(m.id || "") + "'), dec('" + arg((m.text || "").slice(0, 60)) + "'), dec('" + arg(gSndrNm || "") + "'))\">🚩</button>") : "";
              return "<div class=\"social-msg-bubble " + (mine ? "mine" : "") + "\"><div style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:flex; justify-content:space-between; align-items:center; gap:6px;\"><span>" + esc(mine ? "आप" : gSndrNm) + " • " + formatTimeHi(m.createdAt) + "</span>" + _repGrpBtn + "</div><div class=\"font-literary\" style=\"font-size:14px; margin-top:3px; white-space:pre-line;\">" + esc(m.text) + "</div></div>";
            }).join("") : "<div data-kc-empty-thread=\"1\" style=\"text-align:center; color:var(--text-muted); font-size:13px; padding:16px;\">इस ग्रुप में अभी कोई संदेश नहीं है।</div>") +
          "</div>" +
          "<div style=\"display:flex; gap:8px;\"><input id=\"soc-grp-msg-in\" placeholder=\"ग्रुप में संदेश लिखें...\" style=\"flex:1; padding:10px 12px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text);\" onkeydown=\"if(event.key===\'Enter\') sendSocialGroupMessage()\" /><button type=\"button\" class=\"action-btn primary\" onclick=\"sendSocialGroupMessage()\">भेजें</button></div>"
        ) : "") +
      "</div>";
  } else if (chaupalSocialState.subTab === "call") {
    if (!Array.isArray(chaupalSocialState.selectedConfEmails)) chaupalSocialState.selectedConfEmails = [];
    if (!chaupalSocialState.selectedConfInit && activePeerEm) {
      chaupalSocialState.selectedConfInit = true;
      if (chaupalSocialState.selectedConfEmails.indexOf(activePeerEm) === -1) {
        chaupalSocialState.selectedConfEmails.push(activePeerEm);
      }
    }
    var validMemberEmails = members.map(function(m) { return (m.email || m.ownerEmail || "").toLowerCase().trim(); }).filter(Boolean);
    chaupalSocialState.selectedConfEmails = chaupalSocialState.selectedConfEmails.filter(function(em) { return validMemberEmails.indexOf(em) !== -1; });
    var selCountNow = chaupalSocialState.selectedConfEmails.length;

    window.kcFilterSocialConfMembersInPlace = function(val) {
      var q = String(val || "").trim();
      var wrap = document.getElementById("kc-soc-conf-cb-list");
      var cnt = document.getElementById("kc-soc-conf-match-cnt");
      if (!wrap) return;
      var rows = wrap.querySelectorAll(".kc-soc-conf-row");
      var vis = 0;
      for (var i = 0; i < rows.length; i++) {
        var hay = rows[i].getAttribute("data-hay") || rows[i].textContent || "";
        var ok = !q || ((typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1));
        rows[i].style.display = ok ? "flex" : "none";
        if (ok) vis++;
      }
      if (cnt) cnt.textContent = vis + " / " + rows.length + " सदस्य";
    };
    var checkboxesHtml = members.length
      ? ("<div class=\"search-box\" style=\"margin:0 0 7px; display:flex; align-items:center; gap:6px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" style=\"flex:1; min-width:0;\" placeholder=\"कॉन्फ्रेंस हेतु सदस्य का नाम या शहर खोजें…\" oninput=\"kcFilterSocialConfMembersInPlace(this.value)\" /><span id=\"kc-soc-conf-match-cnt\" style=\"font-size:11px; color:var(--text-muted); font-weight:700; padding-right:8px; white-space:nowrap; flex-shrink:0;\">कुल " + members.length + " सदस्य</span></div>" +
         "<div id=\"kc-soc-conf-cb-list\" style=\"display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto; padding:8px; border-radius:12px; border:1px solid var(--border); background:var(--bg);\">" +
          members.map(function(pt) {
            var pem = (pt.email || pt.ownerEmail || "").toLowerCase().trim();
            var checked = chaupalSocialState.selectedConfEmails.indexOf(pem) !== -1;
            var isActCb = isPersonCurrentlyActive(pt);
            var hayC = (pt.name || "") + " " + (pt.city || "") + " " + pem;
            return "<label class=\"kc-soc-conf-row\" data-hay=\"" + esc(hayC) + "\" style=\"display:flex; align-items:center; gap:8px; cursor:pointer; font-size:13px; color:var(--text); margin:0; padding:3px 2px;\">" +
              "<input type=\"checkbox\" class=\"soc-multi-call-cb\" value=\"" + esc(pem) + "\" data-name=\"" + esc(pt.name || pem) + "\" onchange=\"toggleConfMemberSelection(this.value, this.checked)\" " + (checked ? "checked" : "") + " style=\"width:auto; margin:0;\" />" +
              "<span style=\"display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;\">" + (isActCb ? "<span title=\"सक्रिय\" style=\"width:9px; height:9px; border-radius:50%; background:#2563EB; box-shadow:0 0 7px #2563EB; display:inline-block;\"></span>" : "") + "<strong>" + esc(pt.name) + "</strong>" + (isActCb ? "<span style=\"color:#2563EB; font-size:11px; font-weight:700;\">(सक्रिय)</span>" : "") + (pt.city ? (" • <span style=\"color:var(--text-muted);\">" + esc(pt.city) + "</span>") : "") + "</span>" +
            "</label>";
          }).join("") +
        "</div>")
      : "<div style=\"font-size:12.5px; color:var(--text-muted);\">अन्य लॉगिन सदस्यों के जुड़ते ही वे यहाँ दिखेंगे।</div>";

        var ongoingCardHtml = "";
    if (!chaupalSocialState.activeCallSession && chaupalSocialState.ongoingConferenceDoc && chaupalSocialState.ongoingConferenceDoc.status !== "ended") {
      var oc = chaupalSocialState.ongoingConferenceDoc;
      var ocParts = Array.isArray(oc.participants) ? oc.participants : [];
      var ocConnectedNames = ocParts.filter(function(p) { return p.status === "connected" || p.status === "accepted"; }).map(function(p) { return p.name || p.email; });
      ongoingCardHtml =
        "<div class=\"call-stage-card\" style=\"border-color:#4ADE80; background:linear-gradient(155deg, #1E3A2A 0%, #111D16 100%);\">" +
          "<div style=\"font-size:11.5px; color:#86EFAC; font-weight:700;\">🟢 सक्रिय कॉन्फ्रेंस चल रही है (आप बाहर हैं या दोबारा जुड़ सकते हैं)</div>" +
          "<h4 class=\"font-royal\" style=\"font-size:19px; color:#F7DC8B; margin:6px 0 4px;\">" + esc(oc.targetLabel || "काव्य चौपाल कॉन्फ्रेंस") + "</h4>" +
          "<div style=\"font-size:12.5px; color:#FFF8EA; margin-bottom:10px;\">वर्तमान में जुड़े सदस्य (" + ocConnectedNames.length + "): <strong>" + esc(ocConnectedNames.join(", ") || "सदस्य") + "</strong></div>" +
          "<button type=\"button\" class=\"btn-approve\" style=\"padding:10px 18px; font-size:14px;\" onclick=\"rejoinConferenceCall(dec(\'" + arg(oc.id) + "\'), false)\">🔄 कॉन्फ्रेंस कॉल में दोबारा जुड़ें (Rejoin)</button>" +
        "</div>";
    }

    paneHtml = ongoingCardHtml +
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">📞 कॉन्फ्रेंस में किन सदस्यों को जोड़ना है? (2 या कितने भी सदस्य)</h4>" +
        "<div class=\"field\"><label>एक या अधिक सदस्यों पर टिक करें</label>" + checkboxesHtml + "</div>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"selectAllCallMembers(true)\">☑ सभी चुनें</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"selectAllCallMembers(false)\">☐ साफ़ करें</button>" +
        "</div>" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">📶 नेटवर्क क्वालिटी व स्मूद कॉल मोड</h4>" +
        "<div class=\"field\"><select onchange=\"chaupalSocialState.networkMode=this.value; renderChaupalSocial()\">" +
          "<option value=\"auto\" " + (chaupalSocialState.networkMode === "auto" ? "selected" : "") + ">⚡ ऑटो-अडैप्टिव (कमज़ोर नेटवर्क पर स्वतः स्मूद व ऑडियो-फोकस्ड)</option>" +
          "<option value=\"uhd\" " + (chaupalSocialState.networkMode === "uhd" ? "selected" : "") + ">✨ Ultra HD कॉन्फ्रेंस मोड (मज़बूत इंटरनेट हेतु)</option>" +
          "<option value=\"low_data\" " + (chaupalSocialState.networkMode === "low_data" ? "selected" : "") + ">📶 पुअर नेटवर्क ऑडियो-स्मूद मोड (अत्यंत धीमे इंटरनेट हेतु)</option>" +
        "</select></div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer; color:var(--text);\"><input type=\"checkbox\" " + (chaupalSocialState.conferenceMode ? "checked" : "") + " onchange=\"chaupalSocialState.conferenceMode=this.checked; renderChaupalSocial()\" style=\"width:auto; margin:0;\" /><span>🏛️ कॉन्फ्रेंस मंच लेआउट (सभी प्रतिभागियों का ग्रिड)</span></label></div>" +
        "<div id=\"kc-conf-selected-summary\" style=\"font-size:12px; font-weight:700; color:var(--primary); margin-bottom:8px;\">✅ चुने गए सदस्य: " + selCountNow + "</div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
          "<button type=\"button\" id=\"kc-start-audio-conf-btn\" class=\"action-btn gold\" onclick=\"startMultiPartyCall(\'audio\')\">🎙️ ऑडियो कॉन्फ्रेंस शुरू करें (" + selCountNow + ")</button>" +
          "<button type=\"button\" id=\"kc-start-video-conf-btn\" class=\"action-btn primary\" onclick=\"startMultiPartyCall(\'video\')\">🎥 वीडियो कॉन्फ्रेंस शुरू करें (" + selCountNow + ")</button>" +
        "</div>" +
      "</div>";
  } else {
    paneHtml =
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"font-size:15px; margin-bottom:8px;\">🔒 मेरी कॉल, चैट व ग्रुप अनुमति सेटिंग्स</h4>" +
        "<div class=\"field\"><label>1-ऑन-1 कॉल व चैट अनुमति नियम</label>" +
          "<select id=\"soc-perm-mode-sel\"><option value=\"open\" " + (permCfg.mode === "open" ? "selected" : "") + ">पंजीकृत सदस्यों से सीधी अनुमति (तुरंत कॉल व चैट)</option><option value=\"request\" " + (permCfg.mode === "request" ? "selected" : "") + ">अनुमति अनुरोध अनिवार्य (सुरक्षित)</option></select>" +
        "</div>" +
        "<div class=\"field\"><label style=\"display:inline-flex; align-items:center; gap:7px; cursor:pointer; color:var(--text);\"><input type=\"checkbox\" id=\"soc-perm-grp-cb\" " + (permCfg.allowGroupAuto ? "checked" : "") + " style=\"width:auto; margin:0;\" /><span>ग्रुप निमंत्रण स्वतः स्वीकारें (अन्यथा स्वीकृति/अस्वीकार का विकल्प मिलेगा)</span></label></div>" +
        "<button type=\"button\" class=\"action-btn primary\" onclick=\"saveMySocialPermissionConfig(document.getElementById(\'soc-perm-mode-sel\').value, document.getElementById(\'soc-perm-grp-cb\').checked)\">💾 अनुमति सेटिंग सहेजें</button>" +
      "</div>";
  }

  box.innerHTML =
    incomingBannerHtml +
    "<div class=\"social-hub-hero\">" +
      "<div style=\"font-size:11.5px; color:#F3D47E; letter-spacing:1px;\">🎙️ चौपाल सोशल • असीमित सदस्य कॉन्फ्रेंस व संवाद</div>" +
      "<h2 class=\"profile-name\" style=\"margin-top:3px;\">" + esc(me.name) + "</h2>" +
      "<div class=\"profile-sub\">" + esc(netLabel) + "</div>" +
    "</div>" +
    subNavHtml +
    callStageHtml +
    paneHtml;
  if (chaupalSocialState.activeCallSession) {
    setTimeout(function() { if (typeof attachMediaStreamsToStage === "function") attachMediaStreamsToStage(); }, 30);
  }
  kcSyncLiteConferenceAfterRender();
}


function kcSyncLiteConferenceAfterRender() {
  if (typeof attachMediaStreamsToStage === "function") attachMediaStreamsToStage();
}

function kcUpdateConfCountUi() {
  var cnt = Array.isArray(chaupalSocialState.selectedConfEmails) ? chaupalSocialState.selectedConfEmails.length : 0;
  var sumEl = document.getElementById("kc-conf-selected-summary");
  if (sumEl) sumEl.textContent = "✅ चुने गए सदस्य: " + cnt;
  var aBtn = document.getElementById("kc-start-audio-conf-btn");
  if (aBtn) aBtn.textContent = "🎙️ ऑडियो कॉन्फ्रेंस शुरू करें (" + cnt + ")";
  var vBtn = document.getElementById("kc-start-video-conf-btn");
  if (vBtn) vBtn.textContent = "🎥 वीडियो कॉन्फ्रेंस शुरू करें (" + cnt + ")";
}

function toggleConfMemberSelection(emailVal, isChecked) {
  var em = String(emailVal || "").toLowerCase().trim();
  if (!em) return;
  chaupalSocialState.selectedConfInit = true;
  if (!Array.isArray(chaupalSocialState.selectedConfEmails)) chaupalSocialState.selectedConfEmails = [];
  var idx = chaupalSocialState.selectedConfEmails.indexOf(em);
  if (isChecked) {
    if (idx === -1) chaupalSocialState.selectedConfEmails.push(em);
  } else {
    if (idx !== -1) chaupalSocialState.selectedConfEmails.splice(idx, 1);
  }
  kcUpdateConfCountUi();
}

function selectAllCallMembers(checkedBool) {
  chaupalSocialState.selectedConfInit = true;
  var nextList = [];
  document.querySelectorAll(".soc-multi-call-cb").forEach(function(cb) {
    cb.checked = !!checkedBool;
    if (checkedBool) {
      var em = String(cb.value || "").toLowerCase().trim();
      if (em && nextList.indexOf(em) === -1) nextList.push(em);
    }
  });
  chaupalSocialState.selectedConfEmails = nextList;
  kcUpdateConfCountUi();
}

function startMultiPartyCall(modeType) {
  var me = getCurrentMemberIdentity();
  if (!me) { showToast("कृपया पहले लॉगिन करें"); return; }
  var myEm = String(me.email || "").toLowerCase().trim();
  var members = getAllCallableMembers(myEm);
  var nameByEm = {};
  members.forEach(function(m) {
    var e = String(m.email || "").toLowerCase().trim();
    if (e) nameByEm[e] = m.name || e;
  });

  // Collect from live DOM checkboxes AND persisted state so zero selections are ever lost
  var chosenMap = {};
  var domCbs = document.querySelectorAll(".soc-multi-call-cb");
  if (domCbs.length) {
    domCbs.forEach(function(cb) {
      if (!cb.checked) return;
      var em = String(cb.value || "").toLowerCase().trim();
      if (em && em !== myEm) chosenMap[em] = cb.getAttribute("data-name") || nameByEm[em] || em;
    });
  } else if (Array.isArray(chaupalSocialState.selectedConfEmails)) {
    chaupalSocialState.selectedConfEmails.forEach(function(em) {
      var c = String(em || "").toLowerCase().trim();
      if (c && c !== myEm) chosenMap[c] = nameByEm[c] || c;
    });
  }

  var targets = Object.keys(chosenMap).map(function(em) {
    return { email: em, name: chosenMap[em] };
  });
  if (!targets.length) {
    showToast("कृपया कम से कम एक सदस्य चुनें");
    return;
  }
  var _mCap = ((modeType || "video") === "video") ? 7 : 11;
  if (targets.length > _mCap) {
    targets = targets.slice(0, _mCap);
    showToast("ℹ️ स्मूद कॉल हेतु प्रथम " + _mCap + " सदस्य जोड़े गए (अधिक सदस्यों हेतु 🎙️ स्वर-सभा उपयोग करें)");
  }
  var labelStr = targets.length > 1 ? ((targets.length + 1) + " सदस्यों की कॉन्फ्रेंस") : targets[0].name;
  startChaupalCallSession(modeType || "video", labelStr, targets[0].email, targets[0].name, targets);
}

function startGroupConferenceCall(modeType, groupId) {
  var me = getCurrentMemberIdentity();
  if (!me) { showToast("कृपया पहले लॉगिन करें"); return; }
  var grp = (state.socialGroups || []).find(function(g) { return g.id === groupId; });
  var members = getAllCallableMembers(me.email);
  var rawEmails = (grp && Array.isArray(grp.members) && grp.members.length)
    ? grp.members.filter(function(e) { return (e || "").toLowerCase().trim() !== me.email; })
    : members.map(function(m) { return m.email; });
  var targets = rawEmails.map(function(em) {
    var clean = (em || "").toLowerCase().trim();
    var found = members.find(function(m) { return (m.email || "").toLowerCase().trim() === clean; });
    return { email: clean, name: (found && found.name) || clean };
  }).filter(function(x) { return !!x.email; });
  if (!targets.length) {
    showToast("👥 ग्रुप कॉल के लिए पहले कम से कम एक अन्य सदस्य को ग्रुप में जोड़ें");
    return;
  }
  var _gCap = ((modeType || "video") === "video") ? 7 : 11;
  if (targets.length > _gCap) {
    targets = targets.slice(0, _gCap);
    showToast("ℹ️ स्मूद ग्रुप कॉल हेतु प्रथम " + _gCap + " सदस्य जोड़े गए (अधिक सदस्यों हेतु 🎙️ स्वर-सभा उपयोग करें)");
  }
  var first = targets[0] || { email: "", name: "ग्रुप कॉल" };
  var labelStr = (grp && grp.name) || (targets.length > 1 ? (targets.length + " सदस्यों की ग्रुप कॉल") : first.name);
  startChaupalCallSession(modeType || "video", labelStr, first.email, first.name, targets);
}

/* [v217 ZERO-OVERWRITE]: Retired legacy normalizePersonMatchKey() — single canonical owner: 11-auth-ota-admin-back.js */

/* [v217 ZERO-OVERWRITE]: Retired legacy getLinkedPoetForAdmin() — single canonical owner: 11-auth-ota-admin-back.js */

/* [v217 ZERO-OVERWRITE]: Retired legacy getLinkedAdminForPoet() — single canonical owner: 11-auth-ota-admin-back.js */

function syncAdminToLinkedPoet(admObj, skipAdminSave) {
  if (!admObj) return;
  var aName = (admObj.name || "").trim();
  var aEmail = (admObj.ownerEmail || "").toLowerCase().trim();
  var matchedPoet = getLinkedPoetForAdmin(admObj);
  if (matchedPoet) {
    matchedPoet.name = aName || matchedPoet.name;
    if (admObj.city) matchedPoet.city = admObj.city;
    if (admObj._photoExplicitlyCleared) { matchedPoet.photo = ""; matchedPoet._photoExplicitlyCleared = true; }
    else if (admObj.photo) { matchedPoet.photo = admObj.photo; matchedPoet._photoExplicitlyCleared = false; }
    if (aEmail) matchedPoet.ownerEmail = aEmail;
    if (admObj.designation && !matchedPoet.occupation) matchedPoet.occupation = admObj.designation;
    if ((admObj.role || admObj.bio) && !matchedPoet.special) matchedPoet.special = admObj.role || admObj.bio;
    if (admObj.bio && !matchedPoet.bio) matchedPoet.bio = admObj.bio;
    ["quote", "mainGenres", "education", "publications", "awards", "birth", "birthPlace"].forEach(function(fk) {
      if (admObj[fk] && !matchedPoet[fk]) matchedPoet[fk] = admObj[fk];
      if (matchedPoet[fk] && !admObj[fk]) admObj[fk] = matchedPoet[fk];
    });
    matchedPoet.updatedAt = Date.now();
    admObj.linkedPoetId = matchedPoet.id;
    cloudSaveDoc("poets", matchedPoet.id, matchedPoet);
    if (!skipAdminSave) cloudSaveDoc("admins", admObj.id, admObj);
  } else if (aName) {
    var newPoetId = "poet_" + Date.now();
    var newPoet = {
      id: newPoetId,
      name: aName,
      ownerEmail: aEmail,
      mobile: "",
      birth: "",
      city: admObj.city || "भारत",
      education: "",
      occupation: admObj.designation || "कवि एवं एडमिन मण्डल",
      mainGenres: "गीत, कविता, छंद",
      publications: "",
      awards: "",
      special: admObj.role || admObj.bio || "",
      quote: "",
      socialLink: "",
      photo: admObj.photo || "",
      bio: admObj.bio || "",
      updatedAt: Date.now()
    };
    state.poets.push(newPoet);
    admObj.linkedPoetId = newPoetId;
    cloudSaveDoc("poets", newPoetId, newPoet);
    if (!skipAdminSave) cloudSaveDoc("admins", admObj.id, admObj);
  }
}

/* [v25.29] Removed shadowed duplicate syncPoetToLinkedAdmin (active definition below) */

/* [v171 SINGLE-OWNER PROFILE]: Canonical window.reconcileAllPoetAdminLinks lives in 11-auth-ota-admin-back.js */

function _kcAdmScopePfx(scopePrefix) { return scopePrefix === "about" ? "about-" : ""; }
/* [v217 ZERO-OVERWRITE]: Retired legacy renderAdminsDirectory() — single canonical owner: 11-auth-ota-admin-back.js */
/* [v217 ZERO-OVERWRITE]: Retired legacy openAdminDetail() — single canonical owner: 11-auth-ota-admin-back.js */
function closeAdminDetail(fromPop, scopePrefix) { return window.kcNavTxn("closeAdminDetail", !!fromPop, function() { var sc = scopePrefix || state.activeAdminScope || ""; var pfx = _kcAdmScopePfx(sc); state.activeAdminId = null; state.activeAdminScope = ""; var dv = document.getElementById(pfx + "admin-detail-view"); var lv = document.getElementById(pfx + "admins-list-view"); if (dv) dv.style.display = "none"; if (lv) lv.style.display = "block"; if (!fromPop) syncBackAfterUiClose(); }); }
function renderAdminDetail(id, scopePrefix) {
  var pfx = _kcAdmScopePfx(scopePrefix || state.activeAdminScope || "");
  var a = state.admins.find(function(x) { return x.id === id; }); var c = document.getElementById(pfx + "admin-detail-view"); if (!a || !c) return;
  var linkedPt = getLinkedPoetForAdmin(a);
  // [v263 ZERO-WRITE-ON-VIEW]: Never trigger cloudSaveDoc inside read-only renderAdminDetail!
  var bestAdmPh = (typeof window.kcResolveBestMemberPhoto === "function")
    ? window.kcResolveBestMemberPhoto(linkedPt, a, a.ownerEmail || (linkedPt && linkedPt.ownerEmail) || "")
    : (a.photo || (linkedPt && linkedPt.photo) || "");
  var merged = Object.assign({}, linkedPt || {}, a, {
    photo: bestAdmPh || "",
    city: a.city || (linkedPt && linkedPt.city) || "",
    birth: (linkedPt && linkedPt.birth) || a.birth || "",
    birthPlace: (linkedPt && linkedPt.birthPlace) || a.birthPlace || "",
    education: (linkedPt && linkedPt.education) || a.education || "",
    occupation: a.designation || (linkedPt && linkedPt.occupation) || "",
    mainGenres: (linkedPt && linkedPt.mainGenres) || a.mainGenres || "",
    publications: (linkedPt && linkedPt.publications) || a.publications || "",
    awards: (linkedPt && linkedPt.awards) || a.awards || "",
    special: a.role || (linkedPt && linkedPt.special) || "",
    bio: a.bio || (linkedPt && linkedPt.bio) || "",
    quote: (linkedPt && linkedPt.quote) || a.quote || ""
  });
  var av = merged.photo ? ("<img src=\"" + merged.photo + "\" alt=\"" + esc(merged.name) + "\">") : esc(initials(merged.name));
  var poetPoems = kcGetPoemsForAuthor(linkedPt || a.name, a);
  var poetLinkBtn = linkedPt
    ? ("<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 13px; font-size:12.5px; border-radius:99px; margin-top:8px;\" onclick=\"openPoetProfile(dec('" + arg(linkedPt.name) + "'))\">✒️ कवि कॉर्नर व रचनाएँ देखें (" + poetPoems.length + ")</button>")
    : "";
  c.innerHTML =
    "<button class=\"back-bar\" onclick=\"closeAdminDetail()\">← वापस</button>" +
    "<div class=\"profile-hero\">" +
      "<div class=\"profile-top\">" +
        "<div class=\"avatar-lg\">" + av + "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<h2 class=\"profile-name\">" + esc(merged.name) + "</h2>" +
          "<div class=\"profile-sub\" style=\"color:#FCE29A; font-weight:700;\">👑 " + esc(a.designation || "") + "</div>" +
          "<div class=\"profile-sub\">📍 " + esc(merged.city || "") + "</div>" +
          poetLinkBtn +
          "<div style=\"display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin-top:9px;\">" + buildProfileChatCallButtonsHTML(merged) + "</div>" +
        "</div>" +
      "</div>" +
      (merged.quote ? ("<div class=\"profile-quote\">“" + esc(merged.quote) + "”</div>") : "") +
    "</div>" +
    renderStructuredBioCard(merged, "प्रबन्धकीय एवं साहित्यिक परिचय", false);
}
function renderSocialLinks() {
  var s = state.settings.socials || DEFAULT_SETTINGS.socials;
  var grid = document.getElementById("social-grid"); if (!grid) return;
  var list = [
    { url: s.facebook, cls: "s-fb", title: "फ़ेसबुक पेज", desc: "लाइव कवि सम्मेलन" },
    { url: s.youtube, cls: "s-yt", title: "यूट्यूब चैनल", desc: "काव्य पाठ एवं वीडियो" },
    { url: s.instagram, cls: "s-ig", title: "इंस्टाग्राम", desc: "भाव-चित्र एवं रील्स" },
    { url: s.x, cls: "s-x", title: "एक्स (X)", desc: "दोहे एवं विचार" },
    { url: s.whatsappCommunity, cls: "s-wa", title: "WhatsApp कम्युनिटी", desc: "रचनाकार परिवार" },
    { url: s.whatsappChannel, cls: "s-wac", title: "WhatsApp चैनल", desc: "दैनिक अपडेट" }
  ];
  grid.innerHTML = list.filter(function(i) { return i.url; }).map(function(i) {
    return "<a class=\"social-card\" href=\"" + esc(i.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\"><div class=\"social-icon " + i.cls + "\">✦</div><div><div class=\"social-title\">" + i.title + "</div><div class=\"social-desc\">" + i.desc + "</div></div></a>";
  }).join("");
}

