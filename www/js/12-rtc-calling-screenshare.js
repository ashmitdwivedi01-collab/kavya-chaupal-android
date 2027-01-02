/* KAVYA CHAUPAL v1.0.0 — MODULE JS 12: KC-RTC HYPERNOVA MULTI-PARTY AUDIO/VIDEO CALLING & HD SCREEN SHARE */
(function() {
  if (window.__KC_RTC_HYPERNOVA_V1696__) return;
  window.__KC_RTC_HYPERNOVA_V1696__ = true;

  var _masterLoopId = null;
  var _rafStageSyncPending = false;
  var _audioUnlocked = false;
  var _lastParamSigByPeer = {};
  var _lastRecoverTsByPeer = {};

  // Screen & Stage Share State
  var ssState = {
    mode: "", // "system", "poem", "image", "text"
    active: false,
    canvas: null,
    ctx: null,
    stream: null,
    rafId: null,
    timerId: null,
    title: "",
    lines: [],
    scrollOffset: 0,
    imageEl: null,
    showCameraPip: true
  };

  // ==================== 1. ZERO-CHURN AUDIO/VIDEO UNLOCK & PLAYBACK ====================
  function ensureCallMediaPlaying() {
    // v26.05 FIX: Do NOT create WebAudio AudioContext during calls — keeps Android hardware AEC 100% intact!

    try {
      var locEl = document.getElementById("local-rtc-video");
      if (locEl && locEl.srcObject && locEl.paused) locEl.play().catch(function() {});

      var anyPausedAudio = false;
      document.querySelectorAll("audio[id^='remote-rtc-audio-']").forEach(function(aud) {
        if (aud.muted) aud.muted = false;
        if (aud.volume !== 1) aud.volume = 1;
        if (aud.srcObject && aud.paused) {
          anyPausedAudio = true;
          aud.play().then(function() {
            var b = document.getElementById("kc-call-autoplay-banner");
            if (b) b.classList.remove("show");
          }).catch(function() {});
        }
      });
      if (!anyPausedAudio) {
        var bClr = document.getElementById("kc-call-autoplay-banner");
        if (bClr) bClr.classList.remove("show");
      }

      document.querySelectorAll("video[id^='remote-rtc-video-']").forEach(function(vid) {
        if (vid.srcObject && vid.paused) vid.play().catch(function() {});
      });
    } catch (e) {}
  }

  if (!_audioUnlocked) {
    _audioUnlocked = true;
    ["pointerdown", "touchstart", "click"].forEach(function(ev) {
      document.addEventListener(ev, function() {
        if (window.chaupalSocialState && chaupalSocialState.activeCallSession) {
          ensureCallMediaPlaying();
        }
      }, { passive: true });
    });
  }

  // ==================== 2. SMOOTH CALL STAGE PLAYBACK HOOKS (ZERO MONKEY-PATCHING) ====================
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("callStage:synced", "12_ensure_media_playing_sync", function() { ensureCallMediaPlaying(); }, 10);
    window.KC_LIFECYCLE.register("callStage:mediaAttached", "12_ensure_media_playing_attach", function() { ensureCallMediaPlaying(); }, 10);
  }

  // ==================== 3. ZERO-CHURN ADAPTIVE BITRATE + LOW-BANDWIDTH VOICE SHIELD ====================
  window.tuneRtpSenders = function(pc, peerEm) {
    try {
      if (!pc || pc.signalingState === "closed" || !pc.getSenders) return;
      var cs = window.chaupalSocialState || {};
      var peerCount = Object.keys(cs.peerConnections || {}).length + 1;
      var mode = cs.networkMode || "auto";
      var stInfo = peerEm && cs.peerNetStats ? cs.peerNetStats[peerEm] : null;
      var loss = stInfo ? Number(stInfo.lossPct || 0) : 0;
      var rtt = stInfo ? Number(stInfo.rttMs || 0) : 0;
      var isWeak = (mode === "low_data" || loss > 8 || rtt > 340);
      var isVeryWeak = (loss > 18 || rtt > 550);
      var isSharing = !!cs.isScreenSharing;

      // Audio: always crystal clear Opus speech, prioritized over video on weak networks
      var maxAud = isVeryWeak ? 18000 : (isWeak ? 24000 : (mode === "uhd" ? 48000 : 32000));

      // Video: smoothly adapt to peer count & network so conference NEVER freezes
      var maxVid = 380000;
      var maxFps = 24;
      var scaleDown = 1.0;

      scaleDown = 1.0;
      if (isSharing) {
        maxVid = isWeak ? 320000 : 750000;
        maxFps = isWeak ? 12 : 20;
      } else if (isVeryWeak) {
        maxVid = 160000;
        maxFps = 15;
      } else if (isWeak) {
        maxVid = peerCount >= 4 ? 200000 : 240000;
        maxFps = 18;
      } else if (mode === "uhd") {
        maxVid = peerCount >= 4 ? 420000 : 850000;
        maxFps = peerCount >= 4 ? 22 : 28;
      } else if (peerCount >= 7) {
        // [v115 7-10+ Member Mesh Shield]: Keep total 9-stream upload under ~1 Mbps on 4G so ALL 10 members stay smooth!
        maxVid = 115000;
        maxFps = 15;
        scaleDown = 2.0;
      } else if (peerCount >= 5) {
        maxVid = 165000;
        maxFps = 15;
        scaleDown = 1.5;
      } else {
        maxVid = peerCount >= 3 ? 300000 : 480000;
        maxFps = peerCount >= 4 ? 20 : 24;
      }

      var sigKey = (peerEm || "all") + "|" + maxAud + "|" + maxVid + "|" + maxFps + "|" + scaleDown + "|" + (isSharing ? "S" : "C");
      if (_lastParamSigByPeer[peerEm || "all"] === sigKey) return; // Zero redundant setParameters churn!
      _lastParamSigByPeer[peerEm || "all"] = sigKey;

      pc.getSenders().forEach(function(sender) {
        if (!sender || !sender.track) return;
        try {
          if (sender.track.kind === "audio") {
            try { sender.track.contentHint = "speech"; } catch (e) {}
          } else if (sender.track.kind === "video") {
            try { sender.track.contentHint = isSharing ? "detail" : "motion"; } catch (e) {}
          }
          if (!sender.getParameters || !sender.setParameters) return;
          var params = sender.getParameters();
          if (!params.encodings || !params.encodings.length) params.encodings = [{}];
          if (sender.track.kind === "audio") {
            params.encodings[0].maxBitrate = maxAud;
          } else if (sender.track.kind === "video") {
            params.encodings[0].maxBitrate = maxVid;
            params.encodings[0].maxFramerate = maxFps;
            if (scaleDown > 1.05) params.encodings[0].scaleResolutionDownBy = scaleDown;
            else if (params.encodings[0].scaleResolutionDownBy) delete params.encodings[0].scaleResolutionDownBy;
            params.degradationPreference = isSharing ? "maintain-resolution" : "maintain-framerate";
          }
          sender.setParameters(params).catch(function() {
            // [v116] Fallback: if Android WebView rejects degradationPreference or fractional scaleResolutionDownBy,
            // ALWAYS retry with pure maxBitrate + maxFramerate so 5-10 member 4G bandwidth cap never fails silently!
            try {
              var pSafe = sender.getParameters();
              if (!pSafe.encodings || !pSafe.encodings.length) pSafe.encodings = [{}];
              if (sender.track && sender.track.kind === "audio") {
                pSafe.encodings[0].maxBitrate = maxAud;
              } else if (sender.track && sender.track.kind === "video") {
                pSafe.encodings[0].maxBitrate = maxVid;
                pSafe.encodings[0].maxFramerate = maxFps;
                if (pSafe.encodings[0].scaleResolutionDownBy) delete pSafe.encodings[0].scaleResolutionDownBy;
                if (pSafe.degradationPreference) delete pSafe.degradationPreference;
              }
              sender.setParameters(pSafe).catch(function() {});
            } catch (eSpFb) {}
          });
        } catch (e) {}
      });
    } catch (e) {}
  };

  // ==================== 4. SINGLE UNIFIED CONFERENCE HEALTH & QUALITY ENGINE ====================
  function runUnifiedConferenceHealthTick() {
    var cs = window.chaupalSocialState;
    if (!cs || !cs.activeCallSession || !cs.activeCallSession.roomId) return;
    var roomId = cs.activeCallSession.roomId;
    var pcs = cs.peerConnections || {};
    var metas = cs.peerMeta || {};
    var now = Date.now();

    Object.keys(pcs).forEach(function(peerEm) {
      var pc = pcs[peerEm];
      var meta = metas[peerEm] || {};
      if (!pc || pc.signalingState === "closed") return;

      var cState = pc.connectionState || "";
      var iState = pc.iceConnectionState || "";
      var isHealthy = (cState === "connected" || iState === "connected" || iState === "completed");
      var isBroken = (cState === "failed" || cState === "disconnected" || iState === "failed" || iState === "disconnected");

      // Sync any missing incoming receiver tracks without churn
      var rStream = cs.remoteStreams && cs.remoteStreams[peerEm];
      if (rStream && pc.getReceivers) {
        var addedTrack = false;
        pc.getReceivers().forEach(function(rcv) {
          var tr = rcv && rcv.track;
          if (!tr || tr.readyState === "ended") return;
          if (!rStream.getTracks().some(function(ex) { return ex.id === tr.id; })) {
            rStream.addTrack(tr);
            addedTrack = true;
          }
        });
        if (addedTrack && typeof window.attachMediaStreamsToStage === "function") {
          try { window.attachMediaStreamsToStage(); } catch (e) {}
        }
      }

      if (isHealthy) {
        meta.iceRetryCount = 0;
        // Sample lightweight RTT & Packet Loss for adaptive bitrate
        // [v203 PER-PEER STATS OVERLAP GUARD]: Never stack concurrent pc.getStats() on slow Android devices!
        if (typeof pc.getStats === "function" && !meta._statsInFlight) {
          meta._statsInFlight = true;
          pc.getStats().then(function(report) {
            meta._statsInFlight = false;
            if (!report) return;
            var rttMs = 0, lostDelta = 0, recvDelta = 0, vidFramesDecoded = -1;
            report.forEach(function(st) {
              if (st.type === "candidate-pair" && (st.state === "succeeded" || st.nominated) && typeof st.currentRoundTripTime === "number" && st.currentRoundTripTime > 0) {
                rttMs = Math.round(st.currentRoundTripTime * 1000);
              }
              // [v191 SEPARATE AUDIO/VIDEO PACKET-LOSS TRACKING]: Audio & Video inbound-rtp counters MUST NOT overwrite each other!
              if (st.type === "inbound-rtp" && st.kind === "audio") {
                var lA = Number(st.packetsLost || 0), rA = Number(st.packetsReceived || 0);
                if (meta._hPrevRecvAudio != null) {
                  lostDelta += Math.max(0, lA - Number(meta._hPrevLostAudio || 0));
                  recvDelta += Math.max(0, rA - Number(meta._hPrevRecvAudio || 0));
                }
                meta._hPrevLostAudio = lA;
                meta._hPrevRecvAudio = rA;
                if (typeof st.audioLevel === "number") {
                  if (!cs.peerSpeaking) cs.peerSpeaking = {};
                  cs.peerSpeaking[peerEm] = (st.audioLevel > 0.02);
                }
              } else if (st.type === "inbound-rtp" && st.kind === "video") {
                var lV = Number(st.packetsLost || 0), rV = Number(st.packetsReceived || 0);
                if (meta._hPrevRecvVideo != null) {
                  lostDelta += Math.max(0, lV - Number(meta._hPrevLostVideo || 0));
                  recvDelta += Math.max(0, rV - Number(meta._hPrevRecvVideo || 0));
                }
                meta._hPrevLostVideo = lV;
                meta._hPrevRecvVideo = rV;
                if (typeof st.framesDecoded === "number") {
                  vidFramesDecoded = st.framesDecoded;
                }
              }
            });
            if (vidFramesDecoded >= 0) {
              var prevF = Number(meta._hPrevVidFrames != null ? meta._hPrevVidFrames : -1);
              if (prevF >= 0 && vidFramesDecoded === prevF) {
                meta._vidFreezeStrikes = Number(meta._vidFreezeStrikes || 0) + 1;
              } else {
                meta._vidFreezeStrikes = 0;
              }
              meta._hPrevVidFrames = vidFramesDecoded;
            }
            var lossPct = (lostDelta + recvDelta) > 0 ? Math.round((lostDelta / (lostDelta + recvDelta)) * 100) : 0;
            if (!cs.peerNetStats) cs.peerNetStats = {};
            cs.peerNetStats[peerEm] = { rttMs: rttMs, lossPct: lossPct, updatedAt: now, source: "rtc12" };
            window.tuneRtpSenders(pc, peerEm);
            var badge = document.getElementById("kc-tile-net-" + (typeof safeConfPeerKey === "function" ? safeConfPeerKey(peerEm) : peerEm));
            if (badge && rttMs > 0) badge.textContent = (rttMs < 180 ? "🟢 " : "🟡 ") + rttMs + "ms";
          }).catch(function() { meta._statsInFlight = false; });
        }

        try {
          var pKey = (typeof safeConfPeerKey === "function") ? safeConfPeerKey(peerEm) : "";
          var remVid = pKey ? document.getElementById("remote-rtc-video-" + pKey) : null;
          var partsList = (cs.activeCallSession && cs.activeCallSession.participants) || [];
          var pObj = partsList.find(function(x) { return x && String(x.email || "").toLowerCase().trim() === peerEm; });
          var activeCallKind = String((cs.activeCallSession && cs.activeCallSession.type) || cs.callType || "").toLowerCase();
          var expectVideo = (activeCallKind === "video" && cs.networkMode !== "audio_only" && !(pObj && pObj.videoMuted));
          var hasZeroFrames = !!(remVid && remVid.videoWidth === 0);
          var isSurfaceFrozen = Number(meta._vidFreezeStrikes || 0) >= 2;
          var hasNoLiveVidTrack = !(rStream && rStream.getVideoTracks().some(function(t) { return t.readyState === "live" && t.enabled && !t.muted; }));
          if (expectVideo && (hasZeroFrames || hasNoLiveVidTrack || isSurfaceFrozen)) {
            if (remVid && rStream && (hasZeroFrames || (isSurfaceFrozen && Number(meta._vidFreezeStrikes) === 2))) {
              var liveVt = rStream.getVideoTracks().find(function(t) { return t && t.readyState === "live"; });
              if (liveVt) {
                try {
                  remVid.srcObject = null;
                  remVid.srcObject = new MediaStream([liveVt]);
                  remVid.play().catch(function() {});
                } catch (eUnf) {}
              }
            }
            if (!meta._zeroFrameSince) meta._zeroFrameSince = now;
            // [v122 ANTI-STORM CAP]: 25s cooldown + max 3 automatic ICE restarts per peer (kills 6,300 writes/hr storm!)
            if ((now - meta._zeroFrameSince > 8000 || Number(meta._vidFreezeStrikes || 0) >= 4) && (now - (meta._lastVidKickAt || 0) > 25000) && Number(meta._vidKickCount || 0) < 3) {
              meta._lastVidKickAt = now;
              meta._vidKickCount = Number(meta._vidKickCount || 0) + 1;
              meta._vidFreezeStrikes = 0;
              if (typeof window.attachAllLocalTracksToPeer === "function") window.attachAllLocalTracksToPeer(pc, peerEm);
              if (typeof window.attachMediaStreamsToStage === "function") window.attachMediaStreamsToStage();
              if (typeof window.kcRequestOrSendPairOffer === "function") window.kcRequestOrSendPairOffer(roomId, peerEm, true, false);
            }
          } else {
            meta._zeroFrameSince = 0;
            meta._vidKickCount = 0;
          }
        } catch (e) {}
        return;
      }

      // Recover broken or stalled peer cleanly (rate-limited to avoid signaling storms)
      var lastRec = _lastRecoverTsByPeer[peerEm] || 0;
      var stalled = (iState === "new" || iState === "checking" || cState === "connecting") && (now - Number(meta.createdAt || now) > 6000);
      if ((isBroken || stalled) && (now - lastRec > 4500) && Number(meta.iceRetryCount || 0) < 10) {
        _lastRecoverTsByPeer[peerEm] = now;
        meta.createdAt = now;
        if (typeof window.kcRecoverPeerConnection === "function") {
          try { window.kcRecoverPeerConnection(roomId, peerEm); } catch (e) {}
        }
      }
    });

    // Ensure every connected room participant has a peer connection
    var parts = Array.isArray(cs.activeCallSession.participants) ? cs.activeCallSession.participants : [];
    var myEm = "";
    try {
      var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
      myEm = String((meObj && meObj.email) || (window.state && state.currentUser && state.currentUser.email) || "").trim().toLowerCase();
    } catch (e) {}

    if (myEm && typeof window.createOrGetPerfectPeer === "function") {
      for (var i = 0; i < parts.length; i++) {
        var pt = parts[i] || {};
        var pe = String(pt.email || "").trim().toLowerCase();
        if (!pe || pe === myEm) continue;
        if ((pt.status === "connected" || pt.status === "accepted") && !pcs[pe]) {
          try { window.createOrGetPerfectPeer(roomId, pe, pt.name || pe, pt.sessionId || "", false, false); } catch (e) {}
        }
      }
    }

    ensureCallMediaPlaying();
  }

  if (_masterLoopId) clearInterval(_masterLoopId);
  _masterLoopId = setInterval(runUnifiedConferenceHealthTick, 3500);

  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible" && window.chaupalSocialState && chaupalSocialState.activeCallSession) {
      ensureCallMediaPlaying();
      setTimeout(runUnifiedConferenceHealthTick, 350);
    }
  });
  window.addEventListener("online", function() {
    if (window.chaupalSocialState && chaupalSocialState.activeCallSession) {
      setTimeout(runUnifiedConferenceHealthTick, 400);
    }
  });

  // ==================== 5. REBUILT HD SCREEN & STAGE SHARE HUB (SYSTEM + POEM + IMAGE + CAMERA PiP) ====================
  function removeShareFloatingBar() {
    var b = document.getElementById("kc-ss-live-bar");
    if (b) b.remove();
  }

  function showShareFloatingBar(labelText) {
    removeShareFloatingBar();
    var bar = document.createElement("div");
    bar.id = "kc-ss-live-bar";
    bar.className = "kc-ss-live-bar";
    bar.innerHTML =
      '<span>🖥️ ' + labelText + '</span>' +
      (ssState.mode === "poem"
        ? '<button type="button" id="kc-ss-up" style="border:none;background:#FEF08A;color:#260B06;border-radius:999px;padding:2px 8px;font-weight:900;cursor:pointer;">▲</button>' +
          '<button type="button" id="kc-ss-dn" style="border:none;background:#FEF08A;color:#260B06;border-radius:999px;padding:2px 8px;font-weight:900;cursor:pointer;">▼</button>'
        : '') +
      '<button type="button" id="kc-ss-stop-now" style="border:none;background:#DC2626;color:#FFF;border-radius:999px;padding:3px 10px;font-weight:800;cursor:pointer;">रोकें ✕</button>';
    document.body.appendChild(bar);
    var upBtn = bar.querySelector("#kc-ss-up");
    var dnBtn = bar.querySelector("#kc-ss-dn");
    var stBtn = bar.querySelector("#kc-ss-stop-now");
    if (upBtn) upBtn.onclick = function() { ssState.scrollOffset = Math.max(0, ssState.scrollOffset - 3); };
    if (dnBtn) dnBtn.onclick = function() { ssState.scrollOffset = Math.min(Math.max(0, ssState.lines.length - 6), ssState.scrollOffset + 3); };
    if (stBtn) stBtn.onclick = function() { stopAllScreenShare(true); };
  }

  function pushVideoTrackSmoothlyToAllPeers(newStream, isSharingFlag) {
    if (isSharingFlag && _callBokeh.active) window.kcStopCallPortraitBokeh(true);
    var cs = window.chaupalSocialState;
    if (!cs || !cs.activeCallSession) return;
    var roomId = cs.activeCallSession.roomId;
    var meObj = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
    var myEm = String((meObj && meObj.email) || (window.state && state.currentUser && state.currentUser.email) || "").trim().toLowerCase();

    cs.isScreenSharing = !!isSharingFlag;
    window.localScreenStream = isSharingFlag ? newStream : null;
    _lastParamSigByPeer = {}; // Force clean bitrate re-tune for detail vs motion

    var targetTrack = isSharingFlag
      ? (newStream && newStream.getVideoTracks ? newStream.getVideoTracks()[0] : null)
      : (window.localMediaStream && localMediaStream.getVideoTracks ? localMediaStream.getVideoTracks()[0] : null);

    Object.keys(cs.peerConnections || {}).forEach(function(pe) {
      var pc = cs.peerConnections[pe];
      if (!pc || pc.signalingState === "closed") return;
      var senders = pc.getSenders ? pc.getSenders() : [];
      var vidSender = senders.find(function(s) { return s.track && s.track.kind === "video"; });
      if (vidSender && targetTrack && typeof vidSender.replaceTrack === "function") {
        // Zero-renegotiation seamless track swap (no flicker, no audio drop!)
        vidSender.replaceTrack(targetTrack).then(function() {
          window.tuneRtpSenders(pc, pe);
        }).catch(function() {
          if (typeof window.attachAllLocalTracksToPeer === "function") window.attachAllLocalTracksToPeer(pc, pe);
          if (typeof window.kcRequestOrSendPairOffer === "function") window.kcRequestOrSendPairOffer(roomId, pe, false, false);
        });
      } else if (vidSender && !targetTrack) {
        // [v191 AUDIO-CALL SCREEN-SHARE CLEAN STOP]: Clear stopped share frame via replaceTrack(null) so remote never freezes on stale frame!
        var detachFallback = function() {
          try { if (typeof pc.removeTrack === "function") pc.removeTrack(vidSender); } catch (eRmT) {}
          if (typeof window.kcRequestOrSendPairOffer === "function") window.kcRequestOrSendPairOffer(roomId, pe, false, false);
        };
        if (typeof vidSender.replaceTrack === "function") {
          vidSender.replaceTrack(null).catch(detachFallback);
        } else {
          detachFallback();
        }
      } else {
        if (typeof window.attachAllLocalTracksToPeer === "function") window.attachAllLocalTracksToPeer(pc, pe);
        if (typeof window.kcRequestOrSendPairOffer === "function") window.kcRequestOrSendPairOffer(roomId, pe, false, false);
      }
    });

    if (myEm && typeof window.kcWriteAtomicPeerState === "function") {
      try { window.kcWriteAtomicPeerState(roomId, myEm, { videoMuted: !isSharingFlag && (!targetTrack || !!window.isVideoMuted) }); } catch (e) {}
    }
    if (typeof window.syncPersistentCallStageDOM === "function") window.syncPersistentCallStageDOM();
    if (typeof window.attachMediaStreamsToStage === "function") window.attachMediaStreamsToStage();
  }

  function stopAllScreenShare(showMsg) {
    if (ssState.timerId) { clearInterval(ssState.timerId); ssState.timerId = null; }
    if (ssState.rafId) { cancelAnimationFrame(ssState.rafId); ssState.rafId = null; }
    if (ssState.stream) {
      try { ssState.stream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      ssState.stream = null;
    }
    ssState.active = false;
    ssState.mode = "";
    ssState.canvas = null;
    ssState.ctx = null;
    ssState.imageEl = null;
    removeShareFloatingBar();
    pushVideoTrackSmoothlyToAllPeers(null, false);
    if (showMsg && typeof window.showToast === "function") {
      var hasCamBack = !!(window.localMediaStream && localMediaStream.getVideoTracks && localMediaStream.getVideoTracks().length > 0);
      window.showToast(hasCamBack ? "🖥️ स्क्रीन शेयर बंद — कैमरा वापस चालू ✓" : "🖥️ स्क्रीन शेयर बंद ✓");
    }
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    var words = String(text || "").split(/\s+/);
    var out = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? (line + " " + words[i]) : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
    return out;
  }

  function startHdStageCanvasShare(mode, payload) {
    stopAllScreenShare(false);
    var canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    var ctx = canvas.getContext("2d");
    if (!ctx || typeof canvas.captureStream !== "function") {
      if (typeof window.showToast === "function") window.showToast("⚠️ इस डिवाइस पर स्टेज शेयर समर्थित नहीं है");
      return;
    }

    ssState.active = true;
    ssState.mode = mode;
    ssState.canvas = canvas;
    ssState.ctx = ctx;
    ssState.title = (payload && payload.title) || "काव्य चौपाल प्रस्तुति";
    ssState.scrollOffset = 0;
    // [v203 OFFSCREEN IMAGE DOWNSCALE]: Downscale multi-megapixel share image ONCE (max 720x1000) instead of every 120ms!
    var _rawImg12 = (payload && payload.imageEl) || null;
    if (_rawImg12 && (_rawImg12.naturalWidth > 720 || _rawImg12.naturalHeight > 1000)) {
      try {
        var _sc12 = Math.min(720 / (_rawImg12.naturalWidth || 720), 1000 / (_rawImg12.naturalHeight || 1000));
        var _offC = document.createElement("canvas");
        _offC.width = Math.max(1, Math.round(_rawImg12.naturalWidth * _sc12));
        _offC.height = Math.max(1, Math.round(_rawImg12.naturalHeight * _sc12));
        _offC.getContext("2d").drawImage(_rawImg12, 0, 0, _offC.width, _offC.height);
        ssState.imageEl = _offC;
      } catch (eScI) { ssState.imageEl = _rawImg12; }
    } else {
      ssState.imageEl = _rawImg12;
    }
    ssState.showCameraPip = (payload && payload.showCameraPip !== false);

    // Pre-wrap lines for crisp poem/text presentation
    ctx.font = "600 30px sans-serif";
    var rawLines = String((payload && payload.content) || "").split(/\n+/);
    var wrapped = [];
    rawLines.forEach(function(rl) {
      var t = rl.trim();
      if (!t) { wrapped.push(""); return; }
      wrapCanvasText(ctx, t, 600).forEach(function(wl) { wrapped.push(wl); });
    });
    ssState.lines = wrapped;

    var renderHdFrame = function() {
      if (!ssState.active || !ssState.ctx || document.hidden === true) return;
      var w = canvas.width, h = canvas.height;
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#24060B");
      g.addColorStop(0.5, "#3E0C15");
      g.addColorStop(1, "#140407");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Royal double gold frame
      ctx.strokeStyle = "#F7DC8B";
      ctx.lineWidth = 5;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.strokeStyle = "rgba(247, 220, 139, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, w - 60, h - 60);

      // Header band
      ctx.fillStyle = "rgba(247, 220, 139, 0.14)";
      ctx.fillRect(34, 34, w - 68, 76);
      ctx.textAlign = "center";
      ctx.fillStyle = "#F7DC8B";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("✦ काव्य चौपाल • लाइव प्रेज़ेंटेशन ✦", w / 2, 82);

      if (mode === "image" && ssState.imageEl) {
        var img = ssState.imageEl;
        var boxX = 44, boxY = 132, boxW = w - 88, boxH = h - 290;
        var iw = img.naturalWidth || img.width || boxW;
        var ih = img.naturalHeight || img.height || boxH;
        var scale = Math.min(boxW / (iw || 1), boxH / (ih || 1));
        var dw = Math.round(iw * scale);
        var dh = Math.round(ih * scale);
        var dx = boxX + Math.round((boxW - dw) / 2);
        var dy = boxY + Math.round((boxH - dh) / 2);
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = "#FFFBEB";
        ctx.font = "bold 36px sans-serif";
        ctx.fillText(String(ssState.title || "").slice(0, 30), w / 2, 174, w - 96);

        ctx.fillStyle = "#FEF3C7";
        ctx.font = "600 30px sans-serif";
        var y = 244;
        var startIdx = ssState.scrollOffset || 0;
        for (var i = startIdx; i < ssState.lines.length; i++) {
          ctx.fillText(ssState.lines[i], w / 2, y, w - 96);
          y += 50;
          if (y > h - 220) break;
        }
      }

      // Optional Camera Picture-in-Picture in bottom-right corner
      if (ssState.showCameraPip) {
        var locVid = document.getElementById("local-rtc-video");
        if (locVid && locVid.readyState >= 2 && locVid.videoWidth > 0 && locVid.videoHeight > 0) {
          try {
            var pipW = 164, pipH = 216, pipX = w - pipW - 38, pipY = h - pipH - 86;
            ctx.save();
            ctx.fillStyle = "#000";
            ctx.fillRect(pipX - 3, pipY - 3, pipW + 6, pipH + 6);
            ctx.drawImage(locVid, pipX, pipY, pipW, pipH);
            ctx.strokeStyle = "#F7DC8B";
            ctx.lineWidth = 3;
            ctx.strokeRect(pipX, pipY, pipW, pipH);
            ctx.restore();
          } catch (e) {}
        }
      }

      // Footer
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(247, 220, 139, 0.85)";
      ctx.font = "600 20px sans-serif";
      ctx.fillText("🔴 LIVE • HD स्टेज शेयर", 44, h - 46);
      ctx.textAlign = "right";
      ctx.fillText(new Date().toLocaleTimeString("hi-IN"), w - 44, h - 46);
    };

    renderHdFrame();
    var stream = canvas.captureStream(18);
    ssState.stream = stream;
    if (ssState.timerId) clearInterval(ssState.timerId);
    ssState.timerId = setInterval(renderHdFrame, 120); // Smooth ~8-18fps update without heating CPU

    pushVideoTrackSmoothlyToAllPeers(stream, true);
    showShareFloatingBar(mode === "image" ? "चित्र शेयर लाइव" : "कविता/स्टेज शेयर लाइव");
    if (typeof window.showToast === "function") {
      window.showToast("🖥️ HD स्टेज शेयर सभी प्रतिभागियों को दिख रहा है ✓");
    }
  }

  function openScreenShareHubModal() {
    var old = document.getElementById("kc-ss-hub-overlay");
    if (old) old.remove();

    var ov = document.createElement("div");
    ov.id = "kc-ss-hub-overlay";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };

    var canSystemShare = !!(navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === "function");
    var allPoemsSs = (window.state && Array.isArray(state.poems)) ? state.poems : [];
    var buildSsPoemOpts = function(qRaw) {
      var q = String(qRaw || "").trim();
      var list = q ? allPoemsSs.filter(function(p) {
        if (!p) return false;
        var hay = String(p.title || "") + " " + String(p.poet || "") + " " + String(p.genre || "");
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
      }) : allPoemsSs;
      return '<option value="">— कविता चुनें (' + list.length + ') —</option>' + list.slice(0, 120).map(function(p) {
        var safeT = String(p.title || "रचना").replace(/[<>&"]/g, "");
        var safeP = String(p.poet || "").replace(/[<>&"]/g, "");
        return '<option value="' + encodeURIComponent(p.id) + '">' + safeT + (safeP ? (' (' + safeP + ')') : '') + '</option>';
      }).join("");
    };
    var poemOpts = buildSsPoemOpts("");

    ov.innerHTML =
      '<div class="kc-ss-hub-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
          '<strong style="font-size:15.5px;color:#7B1620;">🖥️ स्क्रीन एवं HD स्टेज शेयर हब</strong>' +
          '<button type="button" id="kc-ss-hub-close" style="border:none;background:#FDE68A;color:#451A03;border-radius:999px;width:30px;height:30px;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        (canSystemShare
          ? '<button type="button" id="kc-ss-opt-system" class="kc-ss-opt-btn">' +
              '<div class="kc-ss-opt-ico">🖥️</div>' +
              '<div><div style="font-size:13.5px;font-weight:800;">पूरी स्क्रीन लाइव शेयर करें</div><div style="font-size:11.5px;color:#6B3E1E;">सीधे सिस्टम/ब्राउज़र स्क्रीन कैप्चर (HD)</div></div>' +
            '</button>'
          : '') +
        '<label class="kc-ss-opt-btn" style="box-sizing:border-box;">' +
          '<div class="kc-ss-opt-ico">🖼️</div>' +
          '<div><div style="font-size:13.5px;font-weight:800;">फ़ोन से चित्र / स्लाइड / पोस्टर शेयर करें</div><div style="font-size:11.5px;color:#6B3E1E;">गैलरी से कोई भी फ़ोटो HD में सबको दिखाएँ</div></div>' +
          '<input type="file" id="kc-ss-file-inp" accept="image/*" style="display:none;" />' +
        '</label>' +
        '<div style="padding:10px 12px;border-radius:14px;background:#FFFDF7;border:1.5px solid rgba(217,119,6,0.35);margin-bottom:8px;">' +
          '<div style="font-size:13px;font-weight:800;color:#7B1620;margin-bottom:6px;">📜 कविता लाइव स्क्रीन पर शेयर करें (कुल ' + allPoemsSs.length + ')</div>' +
          '<input type="search" id="kc-ss-poem-search" placeholder="🔍 कविता या कवि का नाम खोजें…" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid #D97706;background:#FFF;font-size:12.5px;margin-bottom:6px;" />' +
          '<div style="display:flex;gap:6px;">' +
            '<select id="kc-ss-poem-sel" style="flex:1;padding:8px;border-radius:10px;border:1px solid #D97706;background:#FFF;font-size:12.5px;">' + poemOpts + '</select>' +
            '<button type="button" id="kc-ss-poem-go" style="padding:8px 13px;border-radius:10px;border:none;background:#7B1620;color:#FFF8EB;font-size:12px;font-weight:800;cursor:pointer;">शेयर करें</button>' +
          '</div>' +
        '</div>' +
        '<div style="padding:10px 12px;border-radius:14px;background:#FFFDF7;border:1.5px solid rgba(217,119,6,0.35);">' +
          '<div style="font-size:13px;font-weight:800;color:#7B1620;margin-bottom:6px;">✍️ तुरंत पंक्तियाँ / सूचना बोर्ड शेयर करें</div>' +
          '<textarea id="kc-ss-custom-txt" rows="3" placeholder="यहाँ कविता की पंक्तियाँ या संदेश लिखें..." style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #D97706;font-family:inherit;font-size:12.5px;margin-bottom:7px;"></textarea>' +
          '<button type="button" id="kc-ss-custom-go" style="width:100%;padding:9px;border-radius:10px;border:none;background:linear-gradient(135deg,#991B1B,#D97706);color:#FFFBEB;font-size:13px;font-weight:800;cursor:pointer;">लाइव बोर्ड शेयर करें ✓</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);

    var closeB = ov.querySelector("#kc-ss-hub-close");
    if (closeB) closeB.onclick = function() { ov.remove(); };

    var sysB = ov.querySelector("#kc-ss-opt-system");
    if (sysB) {
      sysB.onclick = async function() {
        ov.remove();
        try {
          var s = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: { ideal: 24, max: 30 } },
            audio: false
          });
          if (!s) return;
          ssState.active = true;
          ssState.mode = "system";
          ssState.stream = s;
          var tr = s.getVideoTracks()[0];
          if (tr) {
            try { tr.contentHint = "detail"; } catch (e) {}
            tr.onended = function() { if (ssState.active) stopAllScreenShare(true); };
          }
          pushVideoTrackSmoothlyToAllPeers(s, true);
          showShareFloatingBar("पूरी स्क्रीन शेयर लाइव");
          if (typeof window.showToast === "function") window.showToast("🖥️ आपकी स्क्रीन सभी को HD में दिख रही है ✓");
        } catch (e) {
          if (typeof window.showToast === "function") window.showToast("स्क्रीन शेयर अनुमति रद्द की गई");
        }
      };
    }

    var fileInp = ov.querySelector("#kc-ss-file-inp");
    if (fileInp) {
      fileInp.onchange = function() {
        var f = fileInp.files && fileInp.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function(ev) {
          var img = new Image();
          img.onload = function() {
            ov.remove();
            startHdStageCanvasShare("image", { title: f.name, imageEl: img, showCameraPip: true });
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(f);
      };
    }

    var poemSearchInp = ov.querySelector("#kc-ss-poem-search");
    if (poemSearchInp) {
      poemSearchInp.oninput = function() {
        var selP = ov.querySelector("#kc-ss-poem-sel");
        if (selP) {
          selP.innerHTML = buildSsPoemOpts(poemSearchInp.value);
          if (poemSearchInp.value.trim() && selP.options.length > 1) selP.selectedIndex = 1;
        }
      };
    }
    var poemGo = ov.querySelector("#kc-ss-poem-go");
    if (poemGo) {
      poemGo.onclick = function() {
        var sel = ov.querySelector("#kc-ss-poem-sel");
        var enc = sel ? sel.value : "";
        if (!enc) { if (typeof window.showToast === "function") window.showToast("कृपया एक कविता चुनें"); return; }
        var pid = window.kcSafeDec(enc);
        var pObj = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === pid; }) : null;
        if (!pObj) return;
        ov.remove();
        startHdStageCanvasShare("poem", { title: pObj.title || "कविता", content: pObj.content || "", showCameraPip: true });
      };
    }

    var customGo = ov.querySelector("#kc-ss-custom-go");
    if (customGo) {
      customGo.onclick = function() {
        var ta = ov.querySelector("#kc-ss-custom-txt");
        var txt = ta ? ta.value.trim() : "";
        if (!txt) { if (typeof window.showToast === "function") window.showToast("कृपया कुछ पंक्तियाँ लिखें"); return; }
        ov.remove();
        startHdStageCanvasShare("poem", { title: "काव्य चौपाल • लाइव बोर्ड", content: txt, showCameraPip: true });
      };
    }
  }

  window.toggleCallScreenShare = function() {
    var cs = window.chaupalSocialState;
    if (!cs || !cs.activeCallSession || !cs.activeCallSession.roomId) {
      if (typeof window.showToast === "function") window.showToast("सक्रिय कॉल में स्क्रीन शेयर करें");
      return;
    }
    if (cs.isScreenSharing || ssState.active) {
      stopAllScreenShare(true);
      return;
    }
    openScreenShareHubModal();
  };
  window.openOrToggleScreenShare = window.toggleCallScreenShare;


  /* ============================================================================
     [v106] CONFERENCE AUDIO & VIDEO CALL RECORDER (ISOLATED ZERO-INTERFERENCE)
     Records local mic + all remote conference participants (Audio WebM or Video WebM)
     and saves directly to device without ever interrupting live WebRTC tracks!
     ============================================================================ */
  var callRecState = {
    active: false,
    epoch: 0,
    isVideo: false,
    mr: null,
    chunks: [],
    ctx: null,
    dest: null,
    recComp: null,
    anchorOsc: null,
    anchorGain: null,
    vTrack: null,
    sources: {},
    canvas: null,
    cctx: null,
    drawTimer: null,
    syncTimer: null,
    uiTimer: null,
    startedAt: 0
  };

  function kcFmtCallRecSec(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function kcUpdateCallRecBtnUI() {
    var btn = document.getElementById("kc-btn-callrec");
    if (!btn) return;
    if (callRecState.active) {
      var elSec = Math.floor((Date.now() - callRecState.startedAt) / 1000);
      btn.textContent = "⏹️ REC " + kcFmtCallRecSec(elSec);
      btn.style.background = "#DC2626";
      btn.style.borderColor = "#FCA5A5";
      btn.style.color = "#FFFFFF";
    } else {
      btn.textContent = "⏺️ रिकॉर्ड";
      btn.style.background = "";
      btn.style.borderColor = "";
      btn.style.color = "";
    }
  }

  function kcAttachCallAudioStreamsToRecMix() {
    if (!callRecState.active || !callRecState.ctx || !callRecState.dest) return;
    var cs = window.chaupalSocialState;
    if (!cs) return;
    var bindOne = function(key, strm, gainVal) {
      if (!strm || !strm.getAudioTracks) return;
      var aTr = strm.getAudioTracks().find(function(t) { return t && t.readyState === "live"; });
      if (!aTr) return;
      if (callRecState.sources[key] && callRecState.sources[key].tid === aTr.id) {
        try { if (callRecState.sources[key].gain) callRecState.sources[key].gain.gain.value = gainVal; } catch (eGu) {}
        return;
      }
      if (callRecState.sources[key]) {
        try { callRecState.sources[key].src.disconnect(); } catch (eD) {}
        try { callRecState.sources[key].gain.disconnect(); } catch (eG) {}
      }
      try {
        var src = callRecState.ctx.createMediaStreamSource(new MediaStream([aTr]));
        var gn = callRecState.ctx.createGain();
        gn.gain.value = gainVal;
        src.connect(gn);
        gn.connect(callRecState.recComp || callRecState.dest);
        callRecState.sources[key] = { tid: aTr.id, src: src, gain: gn };
      } catch (eB) {}
    };
    var locSt = (typeof window.localMediaStream !== "undefined" && window.localMediaStream) ? window.localMediaStream : (cs.localStream || null);
    if (locSt) bindOne("__local__", locSt, (typeof window.isAudioMuted !== "undefined" && window.isAudioMuted) ? 0 : 1.25);
    var rems = cs.remoteStreams || {};
    var activeRemKeys = {};
    Object.keys(rems).forEach(function(em) {
      var rk = "rem_" + em;
      activeRemKeys[rk] = true;
      bindOne(rk, rems[em], 1.15);
    });
    // [v116] Disconnect & prune audio sources for peers who left the conference mid-recording!
    Object.keys(callRecState.sources || {}).forEach(function(sk) {
      if (sk.indexOf("rem_") === 0 && !activeRemKeys[sk]) {
        try { callRecState.sources[sk].src.disconnect(); } catch (eD1) {}
        try { callRecState.sources[sk].gain.disconnect(); } catch (eG1) {}
        delete callRecState.sources[sk];
      }
    });
  }
  window.kcSyncCallRecMuteNow = function() { if (callRecState.active) kcAttachCallAudioStreamsToRecMix(); };

  function kcExtractCleanBase64(dUrl) {
    var s = String(dUrl || "");
    var bIdx = s.indexOf(";base64,");
    if (bIdx !== -1) return s.slice(bIdx + 8);
    var cIdx = s.lastIndexOf(",");
    return cIdx !== -1 ? s.slice(cIdx + 1) : s;
  }

  function kcSliceToBase64Async(sliceBlob) {
    return new Promise(function(resolve, reject) {
      var fr = new FileReader();
      fr.onload = function() { resolve(kcExtractCleanBase64(fr.result)); };
      fr.onerror = reject;
      fr.readAsDataURL(sliceBlob);
    });
  }

  function kcSaveConferenceRecordingBlob(blob, isVideo) {
    if (!blob || blob.size < 200) {
      if (typeof window.showToast === "function") window.showToast("⚠️ रिकॉर्डिंग बहुत छोटी थी");
      return;
    }
    // [v144 PURE MP3 AUDIO CALL RECORDING]: Convert <=10MB audio call recordings to crystal-clear 128kbps .mp3 saved in Music/KavyaChaupal!
    var rawMtC = String(blob.type || "").toLowerCase();
    if (!isVideo && rawMtC.indexOf("mpeg") === -1 && rawMtC.indexOf("mp3") === -1 && blob.size <= 10 * 1024 * 1024 && typeof window.kcEncodeAudioBlobToMp3 === "function" && !blob._kcCallMp3Tried) {
      if (typeof window.showToast === "function") window.showToast("🎵 कॉल ऑडियो MP3 में तैयार हो रहा है…");
      window.kcEncodeAudioBlobToMp3(blob).then(function(mp3B) {
        if (mp3B && mp3B.size > 400) { mp3B._kcCallMp3Tried = true; kcSaveConferenceRecordingBlob(mp3B, false); }
        else { blob._kcCallMp3Tried = true; kcSaveConferenceRecordingBlob(blob, false); }
      }).catch(function() { blob._kcCallMp3Tried = true; kcSaveConferenceRecordingBlob(blob, false); });
      return;
    }
    var bareMime = String(blob.type || (isVideo ? "video/mp4" : "audio/mp4")).split(";")[0].trim().toLowerCase() || (isVideo ? "video/mp4" : "audio/mp4");
    var ext = (!isVideo && (bareMime.indexOf("mpeg") !== -1 || bareMime.indexOf("mp3") !== -1))
      ? "mp3"
      : ((bareMime.indexOf("mp4") !== -1 || bareMime.indexOf("m4a") !== -1) ? (isVideo ? "mp4" : "m4a") : "webm");
    if (ext === "mp3") bareMime = "audio/mpeg";
    var fname = "kavya_call_" + (isVideo ? "video_" : "audio_") + Date.now() + "." + ext;

    var triggerFallbackDownload = function() {
      var isCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
      if (isCap && typeof File !== "undefined" && navigator.share) {
        try {
          var fObj = new File([blob], fname, { type: bareMime });
          if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
            navigator.share({ files: [fObj], title: "काव्य चौपाल कॉन्फ्रेंस रिकॉर्डिंग" }).catch(function() {});
            return;
          }
        } catch (eSh) {}
      }
      var u = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = u; a.download = fname; a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(function() {
        try { document.body.removeChild(a); } catch (eR) {}
        try { URL.revokeObjectURL(u); } catch (eU) {}
      }, 2500);
      if (typeof window.showToast === "function") window.showToast("⬇️ कॉन्फ्रेंस रिकॉर्डिंग डाउनलोड हो रही है ✓");
    };

    // [v153 LOW-RAM SAFE]: Cap single-shot JNI Base64 bridge at <=8MB; larger files fall through cleanly to triggerFallbackDownload()!
    if (!isVideo && blob.size <= 8 * 1024 * 1024 && window.KCAndroidMedia && typeof window.KCAndroidMedia.saveAudioBase64 === "function") {
      kcSliceToBase64Async(blob).then(function(cleanB64) {
        var res = window.KCAndroidMedia.saveAudioBase64("data:" + bareMime + ";base64," + cleanB64, fname, bareMime);
        if (res && String(res).indexOf("OK:") === 0) {
          var _audDir = (ext === "mp3" || ext === "m4a") ? "Music/KavyaChaupal" : "Downloads/KavyaChaupal";
          if (typeof window.showToast === "function") window.showToast("✅ ऑडियो कॉल रिकॉर्डिंग (" + ext.toUpperCase() + " • " + _audDir + ") में सेव हो गई ✨");
          return;
        }
        triggerFallbackDownload();
      }).catch(function() { triggerFallbackDownload(); });
      return;
    }

    // [v109] Zero-OOM, Comma-Immune 256KB Binary-Slice Chunked MediaStore Gallery Saver (fixes codecs=vp8,opus bit-shift!)
    if (isVideo && window.KCAndroidMedia && typeof window.KCAndroidMedia.beginVideoSave === "function" && typeof window.KCAndroidMedia.appendVideoChunk === "function" && typeof window.KCAndroidMedia.finishVideoSave === "function") {
      try {
        var hRaw = String(window.KCAndroidMedia.beginVideoSave(fname, bareMime) || "");
        if (hRaw.indexOf("OK:") === 0) {
          var h = hRaw.slice(3);
          var chunkBytes = 256 * 1024; // Exact 256KB binary slices -> zero Base64 padding misalignment & zero OOM!
          var totalSz = blob.size;
          var off = 0;
          var pumpNext = function() {
            if (off >= totalSz) {
              var finRes = String(window.KCAndroidMedia.finishVideoSave(h) || "");
              if (finRes.indexOf("OK:") === 0) {
                if (typeof window.showToast === "function") window.showToast("✅ वीडियो कॉल रिकॉर्डिंग गैलरी (Movies/KavyaChaupal) में सेव हो गई ✨");
                return;
              }
              triggerFallbackDownload();
              return;
            }
            var end = Math.min(totalSz, off + chunkBytes);
            kcSliceToBase64Async(blob.slice(off, end)).then(function(b64Part) {
              var stC = String(window.KCAndroidMedia.appendVideoChunk(h, b64Part) || "");
              if (stC.indexOf("OK") !== 0) {
                try { window.KCAndroidMedia.cancelVideoSave(h); } catch (eCc) {}
                triggerFallbackDownload();
                return;
              }
              off = end;
              setTimeout(pumpNext, 16);
            }).catch(function() {
              try { window.KCAndroidMedia.cancelVideoSave(h); } catch (eCc2) {}
              triggerFallbackDownload();
            });
          };
          pumpNext();
          return;
        }
      } catch (eSvV) {}
    }
    triggerFallbackDownload();
  }

  function kcStopConferenceCallRecording(silent) {
    if (!callRecState.active) return;
    callRecState.active = false;
    callRecState.epoch = (callRecState.epoch || 0) + 1;
    if (callRecState.drawTimer) { clearTimeout(callRecState.drawTimer); clearInterval(callRecState.drawTimer); callRecState.drawTimer = null; }
    if (callRecState.syncTimer) { clearInterval(callRecState.syncTimer); callRecState.syncTimer = null; }
    if (callRecState.uiTimer) { clearInterval(callRecState.uiTimer); callRecState.uiTimer = null; }
    var mr = callRecState.mr;
    var wasVid = callRecState.isVideo;
    callRecState.mr = null;
    kcUpdateCallRecBtnUI();

    // [v203 GUARANTEED RECORDING FINALIZE & 25MB OOM GUARD]: Never hang if WebView misses mr.onstop, and skip 3x-RAM WebM rewrite >25MB!
    var done = false;
    var safetyStopTmr = null;
    var finalize = function() {
      if (done) return;
      done = true;
      if (safetyStopTmr) { clearTimeout(safetyStopTmr); safetyStopTmr = null; }
      Object.keys(callRecState.sources || {}).forEach(function(k) {
        try { callRecState.sources[k].src.disconnect(); } catch (e1) {}
        try { callRecState.sources[k].gain.disconnect(); } catch (e2) {}
      });
      callRecState.sources = {};
      if (callRecState.vTrack) { try { callRecState.vTrack.stop(); } catch (eVt) {} callRecState.vTrack = null; }
      if (callRecState.anchorOsc) { try { callRecState.anchorOsc.stop(); callRecState.anchorOsc.disconnect(); } catch (eAo) {} callRecState.anchorOsc = null; }
      if (callRecState.anchorGain) { try { callRecState.anchorGain.disconnect(); } catch (eAg) {} callRecState.anchorGain = null; }
      if (callRecState.recComp) { try { callRecState.recComp.disconnect(); } catch (eRc) {} callRecState.recComp = null; }
      if (callRecState.ctx) { try { callRecState.ctx.close(); } catch (eC) {} callRecState.ctx = null; callRecState.dest = null; }
      callRecState.canvas = null; callRecState.cctx = null;
      var chunks = callRecState.chunks || [];
      callRecState.chunks = [];
      if (!chunks.length) return;
      var mime = (mr && mr.mimeType) || (wasVid ? "video/webm" : "audio/webm");
      var rawBlob = new Blob(chunks, { type: mime });
      var durMs = Math.max(1000, Date.now() - (callRecState.startedAt || Date.now()));
      var isWebmRec = (String(mime || "").toLowerCase().indexOf("webm") !== -1);
      if (isWebmRec && rawBlob.size <= 25 * 1024 * 1024 && typeof window.kcFinalizeWebmBlob === "function") {
        window.kcFinalizeWebmBlob(rawBlob, durMs).then(function(fb) {
          kcSaveConferenceRecordingBlob(fb || rawBlob, wasVid);
        }).catch(function() {
          kcSaveConferenceRecordingBlob(rawBlob, wasVid);
        });
      } else {
        kcSaveConferenceRecordingBlob(rawBlob, wasVid);
      }
    };

    if (mr && mr.state !== "inactive") {
      mr.onstop = finalize;
      safetyStopTmr = setTimeout(finalize, 1800);
      try { mr.stop(); } catch (eSt) { finalize(); }
    } else {
      finalize();
    }
    if (!silent && typeof window.showToast === "function") {
      window.showToast("⏹️ कॉन्फ्रेंस रिकॉर्डिंग रोकी गई — सेव हो रही है…");
    }
  }

  window.kcToggleConferenceCallRecording = function() {
    if (callRecState.active) {
      kcStopConferenceCallRecording(false);
      return;
    }
    var cs = window.chaupalSocialState;
    if (!cs || !cs.activeCallSession || !cs.activeCallSession.roomId) {
      if (typeof window.showToast === "function") window.showToast("⚠️ सक्रिय कॉन्फ्रेंस कॉल में रिकॉर्डिंग शुरू करें");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      if (typeof window.showToast === "function") window.showToast("⚠️ इस डिवाइस में कॉल रिकॉर्डिंग समर्थित नहीं है");
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      // [v112 LIP-SYNC LOCK]: Interactive low-latency AudioContext (~20ms instead of ~350ms playback buffer!)
      var ctx;
      try { ctx = new AC({ latencyHint: "interactive" }); }
      catch (eAcI) { ctx = new AC(); }
      var resP = (ctx.state === "suspended" && typeof ctx.resume === "function") ? ctx.resume().catch(function() {}) : Promise.resolve();
      var dest = ctx.createMediaStreamDestination();
      var recComp = null;
      try {
        recComp = ctx.createDynamicsCompressor();
        recComp.threshold.value = -12;
        recComp.knee.value = 18;
        recComp.ratio.value = 3;
        recComp.attack.value = 0.005;
        recComp.release.value = 0.20;
        recComp.connect(dest);
      } catch (eCmpC) { recComp = null; }
      callRecState.recComp = recComp;
      // Continuous inaudible 1Hz clock anchor -> MediaRecorder NEVER stalls when mic is muted/quiet!
      try {
        var aOsc = ctx.createOscillator();
        var aGain = ctx.createGain();
        aOsc.frequency.value = 1;
        aGain.gain.value = 0.00001;
        aOsc.connect(aGain);
        aGain.connect(dest);
        aOsc.start();
        callRecState.anchorOsc = aOsc;
        callRecState.anchorGain = aGain;
      } catch (eAnc) {}
      callRecState.ctx = ctx;
      callRecState.dest = dest;
      callRecState.vTrack = null;
      callRecState.sources = {};
      callRecState.chunks = [];
      callRecState.active = true;
      callRecState.epoch = (callRecState.epoch || 0) + 1;
      var myRecEpoch = callRecState.epoch;
      callRecState.startedAt = Date.now();

      // [v191 CALL-REC VIDEO MODE FIX]: activeCallSession stores `.type` ("video"/"audio")!
      var callMode = String((cs.activeCallSession && (cs.activeCallSession.type || cs.activeCallSession.callType)) || cs.callType || "audio").toLowerCase();
      var liveVideos = Array.prototype.filter.call(document.querySelectorAll("#kc-call-video-grid video"), function(v) {
        return v && v.srcObject && v.readyState >= 2 && v.videoWidth > 0;
      });
      var wantVideo = (callMode === "video" || liveVideos.length > 0);
      callRecState.isVideo = wantVideo;

      kcAttachCallAudioStreamsToRecMix();

      var outStream = new MediaStream();
      var audTr = dest.stream.getAudioTracks()[0];
      if (audTr) outStream.addTrack(audTr);

      var pushTrackRef = null;
      var drawCallGrid = null;
      if (wantVideo) {
        var isMobRec = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || "");
        var CW = isMobRec ? 540 : 720, CH = isMobRec ? 960 : 1280, HDR_H = isMobRec ? 52 : 66;
        var cv = document.createElement("canvas");
        cv.width = CW; cv.height = CH;
        var cctx = cv.getContext("2d", { alpha: false, desynchronized: true }) || cv.getContext("2d", { alpha: false });
        callRecState.canvas = cv;
        callRecState.cctx = cctx;
        var drawVidCover = function(vEl, dx, dy, dw, dh) {
          var vw = vEl.videoWidth || dw, vh = vEl.videoHeight || dh;
          var vr = vw / Math.max(1, vh), dr = dw / Math.max(1, dh);
          var sx = 0, sy = 0, sw = vw, sh = vh;
          if (vr > dr) { sw = vh * dr; sx = (vw - sw) * 0.5; }
          else { sh = vw / dr; sy = (vh - sh) * 0.5; }
          cctx.save();
          if (vEl.id === "local-rtc-video" && vEl.classList && vEl.classList.contains("mirror-cam")) {
            cctx.translate(dx + dw, dy);
            cctx.scale(-1, 1);
            cctx.drawImage(vEl, sx, sy, sw, sh, 0, 0, dw, dh);
          } else {
            cctx.drawImage(vEl, sx, sy, sw, sh, dx, dy, dw, dh);
          }
          cctx.restore();
        };
        // [v115 ZERO-TAINT CORS-SAFE AVATAR CACHE]: NEVER draw an untrusted cross-origin DOM <img> directly onto captureStream() canvas!
        var _recSafeAvMap = {};
        var kcGetSafeCorsAvatar = function(rawUrl) {
          var u = String(rawUrl || "").trim();
          if (!u) return null;
          if (_recSafeAvMap[u]) return _recSafeAvMap[u].ok ? _recSafeAvMap[u].img : null;
          var entry = { ok: false, img: null };
          _recSafeAvMap[u] = entry;
          var isLocalSafe = (u.indexOf("data:") === 0 || u.indexOf("blob:") === 0 || u.indexOf(location.origin) === 0);
          var im = new Image();
          if (!isLocalSafe) im.crossOrigin = "anonymous";
          im.onload = function() {
            try {
              var pr = document.createElement("canvas"); pr.width = 2; pr.height = 2;
              var px = pr.getContext("2d");
              px.drawImage(im, 0, 0, 2, 2);
              px.getImageData(0, 0, 1, 1); // Proves origin-clean (zero taint!)
              entry.img = im;
              entry.ok = true;
            } catch (eTaint) {
              entry.ok = false;
            }
          };
          im.onerror = function() { entry.ok = false; };
          im.src = u;
          return null;
        };
        var drawTileSlot = function(tileEl, dx, dy, dw, dh, denseGrid) {
          var vEl = tileEl ? tileEl.querySelector("video") : null;
          var isAvMode = !!(tileEl && tileEl.classList && tileEl.classList.contains("audio-avatar-mode"));
          var lblNode = tileEl ? tileEl.querySelector(".kc-tile-label") : null;
          var dispName = (lblNode && lblNode.textContent) ? lblNode.textContent.trim() : "सदस्य";
          var isSpkTile = !!(tileEl && tileEl.classList && tileEl.classList.contains("speaking-now"));
          var canDrawVid = !!(vEl && !isAvMode && vEl.srcObject && vEl.readyState >= 2 && vEl.videoWidth > 0 && vEl.videoHeight > 0);
          if (canDrawVid) {
            drawVidCover(vEl, dx, dy, dw, dh);
          } else {
            var rg = cctx.createRadialGradient(dx + dw * 0.5, dy + dh * 0.40, 8, dx + dw * 0.5, dy + dh * 0.48, Math.max(dw, dh) * 0.68);
            rg.addColorStop(0, "#4B141D");
            rg.addColorStop(1, "#18050A");
            cctx.fillStyle = rg;
            cctx.fillRect(dx, dy, dw, dh);
            var avR = Math.max(16, Math.round(Math.min(dw, dh) * (denseGrid ? 0.21 : 0.16)));
            var cx = dx + dw * 0.5, cy = dy + dh * (denseGrid ? 0.38 : 0.42);
            cctx.save();
            cctx.beginPath(); cctx.arc(cx, cy, avR, 0, Math.PI * 2); cctx.closePath();
            cctx.fillStyle = "#7B1620"; cctx.fill();
            var avDom = tileEl ? tileEl.querySelector(".kc-audio-avatar-circle img") : null;
            var safeAv = (avDom && avDom.src) ? kcGetSafeCorsAvatar(avDom.src) : null;
            if (safeAv) {
              try {
                cctx.clip();
                cctx.drawImage(safeAv, cx - avR, cy - avR, avR * 2, avR * 2);
              } catch (eAvImg) {}
            } else {
              cctx.fillStyle = "#FEF08A";
              cctx.font = "bold " + Math.max(14, Math.round(avR * 0.9)) + "px sans-serif";
              cctx.textAlign = "center";
              cctx.textBaseline = "middle";
              cctx.fillText(dispName.charAt(0) || "क", cx, cy + 1);
              cctx.textBaseline = "alphabetic";
            }
            cctx.restore();
            cctx.strokeStyle = isSpkTile ? "#4ADE80" : "#F7DC8B";
            cctx.lineWidth = isSpkTile ? 3.5 : 2;
            cctx.beginPath(); cctx.arc(cx, cy, avR, 0, Math.PI * 2); cctx.stroke();
            if (!denseGrid) {
              var subNode = tileEl ? tileEl.querySelector(".kc-tile-substatus") : null;
              var subTxt = (subNode && subNode.textContent) ? subNode.textContent.trim() : "🎙️ ऑडियो जुड़े";
              cctx.fillStyle = "#FEF08A";
              cctx.font = "bold " + (isMobRec ? 13 : 17) + "px sans-serif";
              cctx.textAlign = "center";
              cctx.fillText(dispName.slice(0, 20), cx, cy + avR + (isMobRec ? 20 : 26));
              cctx.fillStyle = "#E2E8F0";
              cctx.font = (isMobRec ? 11 : 14) + "px sans-serif";
              cctx.fillText(subTxt.slice(0, 22), cx, cy + avR + (isMobRec ? 36 : 46));
            }
          }
          var pillH = denseGrid ? (isMobRec ? 18 : 22) : (isMobRec ? 24 : 30);
          var fSz = denseGrid ? (isMobRec ? 10 : 12) : (isMobRec ? 12 : 15);
          cctx.fillStyle = "rgba(12,3,6,0.74)";
          cctx.fillRect(dx + 4, dy + dh - pillH - 4, dw - 8, pillH);
          cctx.fillStyle = "#FFFDF7";
          cctx.font = "bold " + fSz + "px sans-serif";
          cctx.textAlign = "left";
          cctx.fillText(dispName.slice(0, denseGrid ? 13 : 20), dx + 9, dy + dh - (denseGrid ? 9 : 11));
          cctx.strokeStyle = isSpkTile ? "#4ADE80" : "rgba(247,220,139,0.45)";
          cctx.lineWidth = isSpkTile ? 3 : 1.5;
          cctx.strokeRect(dx + 1, dy + 1, dw - 2, dh - 2);
        };
        drawCallGrid = function() {
          if (!callRecState.active || !cctx) return;
          cctx.fillStyle = "#120306";
          cctx.fillRect(0, 0, CW, CH);
          // [v115] Supports 1 to 12 conference participants seamlessly (1x1, 1x2, 2+1, 2x2, 2x3, 3x3, 3x4)!
          var tiles = Array.prototype.slice.call(document.querySelectorAll("#kc-call-video-grid .kc-video-tile")).slice(0, 12);
          var cnt = tiles.length;
          var bodyY = HDR_H + 4, bodyH = CH - bodyY;
          if (cnt === 0) {
            cctx.fillStyle = "#FEF08A";
            cctx.font = "bold " + (isMobRec ? 20 : 26) + "px sans-serif";
            cctx.textAlign = "center";
            cctx.fillText("🎙️ काव्य चौपाल कॉन्फ़्रेंस ऑडियो सक्रिय", CW / 2, CH * 0.48);
          } else if (cnt === 1) {
            drawTileSlot(tiles[0], 0, bodyY, CW, bodyH, false);
          } else if (cnt === 2) {
            var h2 = Math.floor((bodyH - 4) / 2);
            drawTileSlot(tiles[0], 0, bodyY, CW, h2, false);
            drawTileSlot(tiles[1], 0, bodyY + h2 + 4, CW, bodyH - h2 - 4, false);
          } else if (cnt === 3) {
            var w2t = Math.floor((CW - 4) / 2), h2t = Math.floor((bodyH - 4) / 2);
            drawTileSlot(tiles[0], 0, bodyY, w2t, h2t, false);
            drawTileSlot(tiles[1], w2t + 4, bodyY, CW - w2t - 4, h2t, false);
            drawTileSlot(tiles[2], 0, bodyY + h2t + 4, CW, bodyH - h2t - 4, false);
          } else {
            var cols = (cnt <= 6) ? 2 : 3;
            var rows = Math.ceil(cnt / cols);
            var gap = 4;
            var cellW = Math.floor((CW - gap * (cols - 1)) / cols);
            var cellH = Math.floor((bodyH - gap * (rows - 1)) / rows);
            var isDense = (cnt >= 5);
            for (var vi = 0; vi < cnt; vi++) {
              var rIdx = Math.floor(vi / cols), cIdx = vi % cols;
              var isLastRow = (rIdx === rows - 1);
              var remInLast = cnt - (rows - 1) * cols;
              var gx, gw;
              if (isLastRow && remInLast < cols) {
                gw = Math.floor((CW - gap * (remInLast - 1)) / remInLast);
                gx = cIdx * (gw + gap);
              } else {
                gw = cellW;
                gx = cIdx * (cellW + gap);
              }
              var gy = bodyY + rIdx * (cellH + gap);
              drawTileSlot(tiles[vi], gx, gy, gw, cellH, isDense);
            }
          }
          cctx.fillStyle = "rgba(18,3,6,0.84)";
          cctx.fillRect(0, 0, CW, HDR_H);
          cctx.fillStyle = "#FEF08A";
          cctx.font = "bold " + (isMobRec ? 18 : 24) + "px sans-serif";
          cctx.textAlign = "center";
          cctx.fillText("🪔 काव्य चौपाल • लाइव कॉन्फ्रेंस (" + cnt + " सदस्य)", CW / 2, Math.round(HDR_H * 0.65));
          if (pushTrackRef && pushTrackRef.readyState === "live") {
            try { pushTrackRef.requestFrame(); } catch (eRfC) {}
          }
        };
        if (cv.captureStream) {
          var vSt = null;
          try {
            var testZero = cv.captureStream(0);
            var zTr = testZero && testZero.getVideoTracks ? testZero.getVideoTracks()[0] : null;
            if (zTr && typeof zTr.requestFrame === "function") {
              vSt = testZero;
              pushTrackRef = zTr;
            } else {
              if (zTr) { try { zTr.stop(); } catch (eZ) {} }
              vSt = cv.captureStream(20);
            }
          } catch (eCs0) {
            vSt = cv.captureStream(20);
          }
          var vTr = vSt && vSt.getVideoTracks ? vSt.getVideoTracks()[0] : null;
          if (vTr) { callRecState.vTrack = vTr; outStream.addTrack(vTr); }
        }
        drawCallGrid();
      }

      // Start MediaRecorder ONLY after AudioContext is running & Frame 0 is ready -> zero A/V start offset!
      resP.then(function() {
        if (!callRecState.active || callRecState.epoch !== myRecEpoch) return;
        callRecState.startedAt = Date.now();
        if (wantVideo && drawCallGrid) {
          var frameBudget = 50;
          var stepDraw = function() {
            if (!callRecState.active) { callRecState.drawTimer = null; return; }
            var t0 = Date.now();
            try { drawCallGrid(); } catch (eDg) {}
            if (!callRecState.active) { callRecState.drawTimer = null; return; }
            var waitMs = Math.max(20, frameBudget - (Date.now() - t0));
            callRecState.drawTimer = setTimeout(stepDraw, waitMs);
          };
          drawCallGrid();
          callRecState.drawTimer = setTimeout(stepDraw, frameBudget);
        }
        // PRIORITY #1: Native MP4 (H.264 + AAC) for 100% Mi/Android Gallery & WhatsApp playback, with finalized WebM fallback!
        var cands = wantVideo
          ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=h264,aac", "video/mp4", "video/webm;codecs=h264,opus", "video/webm;codecs=vp8,opus", "video/webm"]
          : ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
        var mime = "";
        for (var ci = 0; ci < cands.length; ci++) {
          try { if (MediaRecorder.isTypeSupported(cands[ci])) { mime = cands[ci]; break; } } catch (eM) {}
        }
        var opts = wantVideo ? { videoBitsPerSecond: 1650000, audioBitsPerSecond: 96000 } : { audioBitsPerSecond: 96000 };
        if (mime) opts.mimeType = mime;
        var mr;
        try { mr = new MediaRecorder(outStream, opts); }
        catch (eMr1) { mr = mime ? new MediaRecorder(outStream, { mimeType: mime }) : new MediaRecorder(outStream); }
        mr.ondataavailable = function(ev) { if (ev && ev.data && ev.data.size > 0) callRecState.chunks.push(ev.data); };
        mr.onerror = function() { if (callRecState.active) kcStopConferenceCallRecording(true); };
        mr.start(1000);
        callRecState.mr = mr;

        callRecState.syncTimer = setInterval(kcAttachCallAudioStreamsToRecMix, 600);
        callRecState.uiTimer = setInterval(kcUpdateCallRecBtnUI, 1000);
        kcUpdateCallRecBtnUI();
        if (typeof window.showToast === "function") {
          window.showToast(wantVideo ? "⏺️ कॉन्फ्रेंस वीडियो रिकॉर्डिंग शुरू ✓" : "⏺️ कॉन्फ्रेंस ऑडियो रिकॉर्डिंग शुरू ✓");
        }
      }).catch(function() {
        if (callRecState.epoch !== myRecEpoch) return;
        callRecState.active = false;
        if (callRecState.drawTimer) { clearTimeout(callRecState.drawTimer); clearInterval(callRecState.drawTimer); callRecState.drawTimer = null; }
        if (callRecState.syncTimer) { clearInterval(callRecState.syncTimer); callRecState.syncTimer = null; }
        if (callRecState.uiTimer) { clearInterval(callRecState.uiTimer); callRecState.uiTimer = null; }
        if (callRecState.vTrack) { try { callRecState.vTrack.stop(); } catch (eV1) {} callRecState.vTrack = null; }
        if (callRecState.anchorOsc) { try { callRecState.anchorOsc.stop(); callRecState.anchorOsc.disconnect(); } catch (eA1) {} callRecState.anchorOsc = null; }
        if (callRecState.anchorGain) { try { callRecState.anchorGain.disconnect(); } catch (eA2) {} callRecState.anchorGain = null; }
        if (callRecState.ctx) { try { callRecState.ctx.close(); } catch (eC1) {} callRecState.ctx = null; callRecState.dest = null; }
        kcUpdateCallRecBtnUI();
        if (typeof window.showToast === "function") window.showToast("⚠️ रिकॉर्डिंग शुरू नहीं हो सकी");
      });
    } catch (eStart) {
      callRecState.active = false;
      kcUpdateCallRecBtnUI();
      if (typeof window.showToast === "function") window.showToast("⚠️ रिकॉर्डिंग शुरू नहीं हो सकी");
    }
  };

  // [v284 LIVE CONFERENCE CINEMA PORTRAIT BOKEH + ANTI-GLARE]: Real-time 15fps downscaled bokeh + sharp poet head/shoulders cutout pushed to ALL conference peers!
  var _callBokeh = { active: false, timer: null, srcVid: null, outC: null, blurC: null, sharpC: null, rawTrack: null, outStream: null };
  function kcUpdateCallBokehBtnUI() {
    var b = document.getElementById("kc-btn-bokeh");
    if (!b) return;
    b.classList.toggle("active-accent", !!_callBokeh.active);
    b.textContent = _callBokeh.active ? "🎥 बोकेह: ON" : "🎬 बोकेह";
  }
  window.kcStopCallPortraitBokeh = function(silent) {
    var wasOn = _callBokeh.active;
    _callBokeh.active = false;
    if (_callBokeh.timer) { clearInterval(_callBokeh.timer); _callBokeh.timer = null; }
    window.localBokehStream = null;
    if (_callBokeh.outStream) {
      try { _callBokeh.outStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e1) {}
      _callBokeh.outStream = null;
    }
    if (_callBokeh.srcVid) {
      try { _callBokeh.srcVid.pause(); _callBokeh.srcVid.srcObject = null; if (_callBokeh.srcVid.parentNode) _callBokeh.srcVid.parentNode.removeChild(_callBokeh.srcVid); } catch (e2) {}
      _callBokeh.srcVid = null;
    }
    _callBokeh.outC = null; _callBokeh.blurC = null; _callBokeh.sharpC = null;
    var rawT = _callBokeh.rawTrack;
    _callBokeh.rawTrack = null;
    if (wasOn && rawT && rawT.readyState === "live" && window.chaupalSocialState && chaupalSocialState.activeCallSession && !chaupalSocialState.isScreenSharing) {
      Object.keys(chaupalSocialState.peerConnections || {}).forEach(function(pe) {
        var pc = chaupalSocialState.peerConnections[pe];
        if (!pc || pc.signalingState === "closed") return;
        var s = (pc.getSenders ? pc.getSenders() : []).find(function(x) { return x && x.track && x.track.kind === "video"; })
          || (pc.getTransceivers ? (pc.getTransceivers().find(function(tr) { return tr && tr.sender && tr.receiver && tr.receiver.track && tr.receiver.track.kind === "video"; }) || {}).sender : null);
        if (s && typeof s.replaceTrack === "function") s.replaceTrack(rawT).catch(function() {});
      });
      var locV = document.getElementById("local-rtc-video");
      if (locV && window.localMediaStream) { locV.srcObject = window.localMediaStream; locV.play().catch(function() {}); }
    }
    kcUpdateCallBokehBtnUI();
    if (wasOn && !silent && typeof window.showToast === "function") window.showToast("🎬 कॉन्फ़्रेंस पोर्ट्रेट बोकेह बन्द");
  };
  window.kcToggleCallPortraitBokeh = function() {
    if (_callBokeh.active) { window.kcStopCallPortraitBokeh(false); return; }
    var cs = window.chaupalSocialState;
    if (!cs || !cs.activeCallSession) return;
    if (cs.isScreenSharing) { if (typeof window.showToast === "function") window.showToast("पहले स्क्रीन शेयर बन्द करें"); return; }
    if (typeof window.isVideoMuted !== "undefined" && window.isVideoMuted) {
      if (typeof window.showToast === "function") window.showToast("पहले 📷 वीडियो चालू करें");
      return;
    }
    var locSt = (typeof window.localMediaStream !== "undefined" && window.localMediaStream) ? window.localMediaStream : null;
    var rawT = (locSt && locSt.getVideoTracks) ? locSt.getVideoTracks().find(function(t) { return t && t.readyState === "live" && t.enabled !== false; }) : null;
    if (!rawT) { if (typeof window.showToast === "function") window.showToast("पहले 📷 वीडियो चालू करें"); return; }
    try {
      var oc = document.createElement("canvas"); oc.width = 480; oc.height = 640;
      var bc = document.createElement("canvas"); bc.width = 56; bc.height = 76;
      var sc = document.createElement("canvas"); sc.width = 480; sc.height = 640;
      var octx = oc.getContext("2d", { alpha: false });
      var bctx = bc.getContext("2d", { alpha: false });
      var sctx = sc.getContext("2d");
      if (!octx || !bctx || !sctx || typeof oc.captureStream !== "function") {
        if (typeof window.showToast === "function") window.showToast("⚠️ इस ब्राउज़र में बोकेह उपलब्ध नहीं है");
        return;
      }
      // [v286 ZERO-BLACK-FRAME DOM-ATTACHED BOKEH SOURCE] + [v288 ZERO-ORPHAN-DOM]: Only append <video> after capability check passes!
      var sv = document.createElement("video");
      sv.muted = true; sv.defaultMuted = true; sv.playsInline = true; sv.autoplay = true;
      sv.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0.001;pointer-events:none;";
      if (document.body) document.body.appendChild(sv);
      sv.srcObject = new MediaStream([rawT]);
      sv.play().catch(function() {});
      _callBokeh.active = true; _callBokeh.srcVid = sv; _callBokeh.outC = oc; _callBokeh.blurC = bc; _callBokeh.sharpC = sc; _callBokeh.rawTrack = rawT;
      var drawBokehFromEl = function(srcEl) {
        if (!srcEl || srcEl.readyState < 2 || !srcEl.videoWidth || !srcEl.videoHeight) return false;
        try {
          // [v287 EXACT NATIVE ASPECT CONFERENCE BOKEH]: Preserves 16:9 / 9:16 / 4:3 camera ratio with even encoder dimensions (zero face stretch!)
          var vw = srcEl.videoWidth, vh = srcEl.videoHeight;
          var maxS = 640;
          var scRatio = maxS / Math.max(vw, vh);
          var W = Math.max(160, (Math.round(vw * scRatio) & ~1));
          var H = Math.max(160, (Math.round(vh * scRatio) & ~1));
          if (oc.width !== W || oc.height !== H) {
            oc.width = W; oc.height = H;
            sc.width = W; sc.height = H;
            bc.width = Math.max(24, Math.round(W / 9));
            bc.height = Math.max(24, Math.round(H / 9));
          }
          bctx.imageSmoothingEnabled = true;
          bctx.drawImage(srcEl, 0, 0, vw, vh, 0, 0, bc.width, bc.height);
          octx.imageSmoothingEnabled = true;
          octx.drawImage(bc, 0, 0, bc.width, bc.height, 0, 0, W, H);
          sctx.globalCompositeOperation = "source-over"; sctx.clearRect(0, 0, W, H);
          sctx.drawImage(srcEl, 0, 0, vw, vh, 0, 0, W, H);
          sctx.globalCompositeOperation = "destination-in";
          var mg = sctx.createRadialGradient(W * 0.50, H * 0.48, Math.min(W, H) * 0.22, W * 0.50, H * 0.52, Math.max(W, H) * 0.46);
          mg.addColorStop(0, "rgba(0,0,0,1)"); mg.addColorStop(0.58, "rgba(0,0,0,0.96)"); mg.addColorStop(1, "rgba(0,0,0,0)");
          sctx.fillStyle = mg; sctx.fillRect(0, 0, W, H);
          octx.drawImage(sc, 0, 0, W, H);
          return true;
        } catch (eBkDr) { return false; }
      };
      var drawBokehFrame = function() {
        if (!_callBokeh.active) return;
        if (_callBokeh.rawTrack && _callBokeh.rawTrack.readyState !== "live") { window.kcStopCallPortraitBokeh(true); return; }
        if (document.hidden) return;
        drawBokehFromEl(sv);
      };
      var preLocV = document.getElementById("local-rtc-video");
      if (!drawBokehFromEl(sv) && preLocV) drawBokehFromEl(preLocV);
      _callBokeh.timer = setInterval(drawBokehFrame, 66);
      var outSt = oc.captureStream(15);
      _callBokeh.outStream = outSt;
      window.localBokehStream = outSt;
      var bokehTr = outSt.getVideoTracks()[0];
      if (!bokehTr) { window.kcStopCallPortraitBokeh(true); return; }
      Object.keys(cs.peerConnections || {}).forEach(function(pe) {
        var pc = cs.peerConnections[pe];
        if (!pc || pc.signalingState === "closed") return;
        var s = (pc.getSenders ? pc.getSenders() : []).find(function(x) { return x && x.track && x.track.kind === "video"; })
          || (pc.getTransceivers ? (pc.getTransceivers().find(function(tr) { return tr && tr.sender && tr.receiver && tr.receiver.track && tr.receiver.track.kind === "video"; }) || {}).sender : null);
        if (s && typeof s.replaceTrack === "function") s.replaceTrack(bokehTr).catch(function() {});
      });
      var locV = document.getElementById("local-rtc-video");
      if (locV) { locV.srcObject = outSt; locV.play().catch(function() {}); }
      kcUpdateCallBokehBtnUI();
      if (typeof window.showToast === "function") window.showToast("🎥 कॉन्फ़्रेंस सिनेमा पोर्ट्रेट बोकेह चालू ✓");
    } catch (eBk) {
      window.kcStopCallPortraitBokeh(true);
    }
  };

  // Auto-clean on call end/leave via KC_LIFECYCLE (ZERO dynamic global wrapping!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("callSession:ending", "12_cleanup_rec_and_screenshare", function() {
      if (_callBokeh.active) window.kcStopCallPortraitBokeh(true);
      if (callRecState.active) kcStopConferenceCallRecording(true);
      if (ssState.active) stopAllScreenShare(false);
      _lastParamSigByPeer = {};
      _lastRecoverTsByPeer = {};
    }, 10);
  }
})();
