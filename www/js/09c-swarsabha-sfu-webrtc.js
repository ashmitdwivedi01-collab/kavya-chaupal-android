/* KAVYA CHAUPAL v2.0.0 — MODULE JS 09C: SWAR-SABHA CLOUDFLARE SFU, WEBRTC, EDGE POLL & GSM RECOVERY */
"use strict";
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
    // [v225 ZERO HYBRID SPLIT-BRAIN]: If remote peer hit SFU circuit-breaker (`sfuActive === false`), IMMEDIATELY allow P2P Star-Relay so that user NEVER sits in silence while SFU users hear!
    if (remotePeer.sfuActive === false) remSfuCap = false;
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
      aud.srcObject = (stream.getTracks && stream.getTracks().length === 1 && stream.getAudioTracks()[0] === aTr) ? stream : new MediaStream([aTr]);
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
        bgElU.play().then(function() { window.__kcRoomMusicNeedsUnlock = false; ssApplyDynamicRoomMusicVolume(); }).catch(function() {});
      } else if (bgElU) {
        ssApplyDynamicRoomMusicVolume();
      } else {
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

  // [v194 AUTHED SWAR-SABHA WORKER HELPER]: Attaches Authorization: Bearer <idToken> + private hostSecret on all privileged SFU room calls!
  function ssGetFreshIdTokenP(forceRef) {
    if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") return Promise.resolve(ssState._cachedIdToken || "");
    return auth.currentUser.getIdToken(!!forceRef).then(function(tk) { if (tk) ssState._cachedIdToken = tk; return tk || ""; }).catch(function() { return ssState._cachedIdToken || ""; });
  }
  window.ssGetFreshIdTokenP = ssGetFreshIdTokenP;
  // [v221 1-HOUR TOKEN-EXPIRY AUTO-RETRY HELPER]: Automatically force-refreshes expired 60-min Firebase ID tokens on 401/403!
  window.ssAuthedWorkerPost = function(path, bodyObj, hSec) {
    var doSend = function(forceRef) {
      return ssGetFreshIdTokenP(forceRef).then(function(idTok) {
        var hdrs = { "Content-Type": "application/json" };
        if (idTok) hdrs["Authorization"] = "Bearer " + idTok;
        if (hSec) hdrs["X-KC-Host-Secret"] = hSec;
        return fetch(ssGetWorkerBaseUrl() + path, {
          method: "POST",
          headers: hdrs,
          body: JSON.stringify(bodyObj || {})
        });
      });
    };
    return doSend(false).then(function(r1) {
      if (r1 && (r1.status === 401 || r1.status === 403)) return doSend(true);
      return r1;
    });
  };

  function ssCallWorkerEndRoomNow(roomId) {
    if (!roomId) return Promise.resolve(false);
    var myPid = ssState.myPeerId || ssGetMyIdentity().peerId;
    var hSec = (ssState.hostSecrets && ssState.hostSecrets[roomId]) || ssState.hostSecret || "";
    var sendEnd = function(forceRef) {
      return ssGetFreshIdTokenP(forceRef).then(function(idTok) {
        var hdrs = Object.assign({ "Content-Type": "application/json" }, idTok ? { Authorization: "Bearer " + idTok } : {});
        if (hSec) hdrs["X-KC-Host-Secret"] = hSec;
        return fetch(ssGetWorkerBaseUrl() + "/sfu/room/end", {
          method: "POST",
          headers: hdrs,
          body: JSON.stringify({ roomId: roomId, peerId: myPid, idToken: idTok, hostSecret: hSec })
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
    var ridM = ssState.activeRoomId;
    var hSec = (ssState.hostSecrets && ssState.hostSecrets[ridM]) || ssState.hostSecret || "";
    try {
      window.ssAuthedWorkerPost("/sfu/room/meta", { roomId: ridM, patch: patchObj, hostSecret: hSec }, hSec).catch(function() {});
    } catch (eMe) {}
  }

  function ssRemoveTargetFromEdgeSpeakers(targetPeerId) {
    if (!ssState.activeRoomId || !targetPeerId) return;
    var ridS = ssState.activeRoomId;
    var hSec = (ssState.hostSecrets && ssState.hostSecrets[ridS]) || ssState.hostSecret || "";
    if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[targetPeerId]) {
      delete ssState.activeRoom.stageSpeakers[targetPeerId];
    }
    try {
      window.ssAuthedWorkerPost("/sfu/room/speaker", { roomId: ridS, peerId: targetPeerId, remove: true, hostSecret: hSec }, hSec).catch(function() {});
    } catch (eRmSp) {}
  }

  function ssPurgeEdgeLobbyNow() {
    try {
      ssGetFreshIdTokenP(false).then(function(idTok) {
        if (!idTok) return;
        fetch(ssGetWorkerBaseUrl() + "/swarsabha/lobby-purge", {
          method: "POST",
          headers: { "Authorization": "Bearer " + idTok }
        }).catch(function() {});
      });
    } catch (e) {}
  }

  function ssSfuApiCall(path, bodyObj, timeoutMs) {
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var tId = ctrl ? setTimeout(function() { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 9500) : null;
    var sfuHdrs = { "Content-Type": "application/json" };
    if (ssState._cachedIdToken) sfuHdrs["Authorization"] = "Bearer " + ssState._cachedIdToken;
    var opts = {
      method: "POST",
      headers: sfuHdrs,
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
    ssState._sfuPeerLastBytes = {};
    ssState._sfuPeerZeroStrikes = {};
    ssState._sfuPeerRepullCount = {};
    ssState._lastSfuInBytes = null;
    ssState._sfuZeroByteStrikes = 0;
    ssState._sfuLastOutBytes = null;
    ssState._sfuOutZeroStrikes = 0;
    ssState._sfuByteCheckInFlight = false;
    ssState.sfuOpQueue = Promise.resolve();
    var _amSpkCl = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    if (clearFirestoreFields && _amSpkCl && db && ssState.activeRoomId && ssState.myPeerId) {
      if (ssState.participants && ssState.participants[ssState.myPeerId]) {
        ssState.participants[ssState.myPeerId].sfuActive = false;
        ssState.participants[ssState.myPeerId].sfuCapable = false;
      }
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("participants").doc(ssState.myPeerId)
        .set({ sfuActive: false, sfuCapable: false, sfuSessionId: "", sfuTrackName: "" }, { merge: true }).catch(function() {});
      ssPublishSelfToStageSpeakersMap(false);
    } else if (clearFirestoreFields && !_amSpkCl && ssState.sfuFailedUntilMs > Date.now() && db && ssState.activeRoomId && ssState.myPeerId) {
      // [v225 FALLBACK BROADCAST]: Only on genuine 3-strike SFU circuit-breaker fallback (0 writes on normal joins/leaves!), notify Host so P2P Star-Relay connects immediately!
      if (ssState.participants && ssState.participants[ssState.myPeerId]) {
        ssState.participants[ssState.myPeerId].sfuActive = false;
        ssState.participants[ssState.myPeerId].sfuCapable = false;
      }
      db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
        .collection("participants").doc(ssState.myPeerId)
        .set({ sfuActive: false, sfuCapable: false, sfuSessionId: "", sfuTrackName: "", present: true, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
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
      ssState.sfuSessionCreatedAt = Date.now();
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

      // [v129 ZERO-LISTENER-SFU-WRITE]: Only Stage Speakers publish SFU tracks -> Listeners NEVER write sfuSessionId to Firestore!
      if (ssState.activeRoomId && ssState.myPeerId) {
        if (ssState.participants && ssState.participants[ssState.myPeerId]) {
          ssState.participants[ssState.myPeerId].sfuActive = true;
          ssState.participants[ssState.myPeerId].sfuSessionId = ssState.sfuSessionId;
        }
        var _amSpkSfu = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
        if (_amSpkSfu && db) {
          db.collection(ROOT_COL).doc(SS_COL).collection("items").doc(ssState.activeRoomId)
            .collection("participants").doc(ssState.myPeerId)
            .set({ sfuActive: true, sfuSessionId: ssState.sfuSessionId, lastSeen: ssServerNow() }, { merge: true }).catch(function() {});
        }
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

  // [v225 FRESHEST-SFU-MERGE]: Merges activeRoom.stageSpeakers + ssState.participants per-peer so a stale participant doc NEVER overwrites a freshly rebuilt sfuSessionId/sfuTrackName!
  function ssMergeAuthoritativeSpeakers() {
    var out = {};
    var stg = (ssState.activeRoom && ssState.activeRoom.stageSpeakers && typeof ssState.activeRoom.stageSpeakers === "object") ? ssState.activeRoom.stageSpeakers : {};
    var pts = (ssState.participants && typeof ssState.participants === "object") ? ssState.participants : {};
    var allIds = {};
    Object.keys(stg).forEach(function(k) { allIds[k] = true; });
    Object.keys(pts).forEach(function(k) { allIds[k] = true; });
    Object.keys(allIds).forEach(function(pid) {
      var a = stg[pid], b = pts[pid];
      if (a && !b) { out[pid] = a; return; }
      if (b && !a) { out[pid] = b; return; }
      var aHasSfu = !!(a.sfuActive && a.sfuSessionId && a.sfuTrackName);
      var bHasSfu = !!(b.sfuActive && b.sfuSessionId && b.sfuTrackName);
      var aTs = Number(a.lastSeen || 0), bTs = Number(b.lastSeen || 0);
      if (aHasSfu && !bHasSfu && (bTs - aTs) < 15000) { out[pid] = Object.assign({}, b, a); return; }
      if (bHasSfu && !aHasSfu && (aTs - bTs) < 15000) { out[pid] = Object.assign({}, a, b); return; }
      out[pid] = (aTs > bTs) ? Object.assign({}, b, a) : Object.assign({}, a, b);
    });
    return out;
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
        // [v221 ZERO-1HR-SLOT-STARVATION]: Filter out stale/left/kicked ghosts & sort Host first then freshest lastSeen descending so late-joining speakers after 1 hour ALWAYS get subscribed!
        var desired = {};
        var parts = ssMergeAuthoritativeSpeakers();
        var _kickedB = (ssState.activeRoom && ssState.activeRoom.kickedPeers) || {};
        var _hostPidB = (ssState.activeRoom && ssState.activeRoom.hostPeerId) || "";
        var eligiblePids = Object.keys(parts).filter(function(pid) {
          var p = parts[pid];
          if (!p || pid === ssState.myPeerId || p.present === false || _kickedB[pid]) return false;
          if ((ssState._explicitLeftIds && ssState._explicitLeftIds[pid]) || (ssState._explicitListenerIds && ssState._explicitListenerIds[pid])) return false;
          var isSpk = (p.role === "host" || p.role === "cohost" || p.role === "speaker");
          if (!isSpk || !p.sfuActive || !p.sfuSessionId || !p.sfuTrackName) return false;
          var isHostP = (pid === _hostPidB || p.role === "host");
          var hasLiveP = !!(ssState.remoteStreams && ssState.remoteStreams[pid]);
          if (!isHostP && !hasLiveP && ssIsPeerTrulyStale(pid, p.lastSeen, p.onPhoneCall ? 1200000 : 300000)) return false;
          return true;
        });
        eligiblePids.sort(function(a, b) {
          var pa = parts[a], pb = parts[b];
          var ha = (a === _hostPidB || (pa && pa.role === "host")) ? 1 : 0;
          var hb = (b === _hostPidB || (pb && pb.role === "host")) ? 1 : 0;
          if (ha !== hb) return hb - ha;
          return Number((pb && pb.lastSeen) || 0) - Number((pa && pa.lastSeen) || 0);
        });
        var spkCount = 0;
        eligiblePids.forEach(function(pid) {
          if (spkCount >= SS_MAX_STAGE_SPEAKERS) return;
          var p = parts[pid];
          spkCount++;
          desired[pid] = {
            peerId: pid,
            sessionId: String(p.sfuSessionId),
            trackName: String(p.sfuTrackName),
            key: String(p.sfuSessionId) + "|" + String(p.sfuTrackName)
          };
        });

        var toCloseMids = [];
        Object.keys(ssState.sfuRemoteSubs || {}).forEach(function(rpid) {
          var sub = ssState.sfuRemoteSubs[rpid];
          if (!desired[rpid] || !sub || desired[rpid].key !== sub.key) {
            if (sub && sub.mid) {
              toCloseMids.push({ mid: String(sub.mid) });
              delete ssState.sfuMidToPeerId[String(sub.mid)];
              try {
                var _trClose = pc && pc.getTransceivers && pc.getTransceivers().find(function(x) { return String(x.mid) === String(sub.mid); });
                if (_trClose && typeof _trClose.stop === "function") _trClose.stop();
              } catch (eTrSt) {}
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
                    key: matchObj.key,
                    subscribedAt: Date.now()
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
              // [v221 1-HOUR STALE SFU SESSION SELF-HEAL]: If local Cloudflare SFU session expired (404/410) or hit >24 bloated m-lines or repeated failures on an old session (>10 min), rebuild fresh SFU session immediately so newly joined speakers after 1 hour are ALWAYS heard!
              var _stErr = Number((batchErr && batchErr.sfuStatus) || 0);
              var _nowBe = Date.now();
              var _sessAgeBe = ssState.sfuSessionCreatedAt ? (_nowBe - ssState.sfuSessionCreatedAt) : 0;
              var _trCntBe = (pc && typeof pc.getTransceivers === "function") ? pc.getTransceivers().length : 0;
              var _canHealRb = (!_nowBe || !ssState._sfuPullHealAt || (_nowBe - ssState._sfuPullHealAt) > 30000);
              if ((_stErr === 404 || _stErr === 410 || _trCntBe >= 24) && _canHealRb && myEpoch === ssState.joinEpoch && ssState.activeRoomId) {
                ssState._sfuPullHealAt = _nowBe;
                ssRebuildSfuSession();
                return;
              }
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
                var nextFailCnt = prevB.count + 1;
                ssState.sfuTrackFailMap[badIt.key] = { count: nextFailCnt, nextTryAt: _nowBe + Math.min(8000, 2200 * nextFailCnt) };
                if (nextFailCnt >= 3 && _sessAgeBe > 600000 && _canHealRb && myEpoch === ssState.joinEpoch && ssState.activeRoomId) {
                  ssState._sfuPullHealAt = _nowBe;
                  ssRebuildSfuSession();
                  return;
                }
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
    var _isModEng = (ssState.myRole === "host" || ssState.myRole === "cohost");
    var _pollCadenceMs = _isListenerEng
      ? (_curLsCnt >= 500 ? 28000 : (_curLsCnt >= 200 ? 20000 : (_curLsCnt >= 60 ? 12000 : 6000)))
      : (_isModEng ? 12000 : 45000);
    if (!forceImmediate && ssState._lastRoomPollAt && (nowP - ssState._lastRoomPollAt) < _pollCadenceMs) return;
    ssState._lastRoomPollAt = nowP;
    ssState._roomPollInFlight = nowP;
    var pollRoomId = ssState.activeRoomId;
    var pollEpoch = ssState.joinEpoch;
    var _myNmP = "";
    try { var _mIdP = ssGetMyIdentity(); _myNmP = (_mIdP && _mIdP.name) || ""; } catch (eNmP) {}
    var pidQs = _isListenerEng && ssState.myPeerId
      ? ("&pid=" + encodeURIComponent(ssState.myPeerId) + (_myNmP ? ("&pname=" + encodeURIComponent(_myNmP.slice(0, 40))) : "") + "&hr=" + (ssState.handRaised ? "1" : "0"))
      : "";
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
          // [v202 ZERO-RECORDING-CUTOFF GUARD]: Never abort Host audio finalization when Host is ending this room!
          if (ssState._endingRoomId === pollRoomId) return;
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
          if (Array.isArray(jS.listenersPreview)) {
            var prevLpSig = JSON.stringify((ssState.activeRoom.listenersPreview || []).map(function(x){ return x && (x.peerId + ":" + (x.name || "") + ":" + (x.handRaised ? 1 : 0)); }));
            var nextLpSig = JSON.stringify(jS.listenersPreview.map(function(x){ return x && (x.peerId + ":" + (x.name || "") + ":" + (x.handRaised ? 1 : 0)); }));
            ssState.activeRoom.listenersPreview = jS.listenersPreview;
            if (jS.listenersSyncedAt) ssState.activeRoom.listenersSyncedAt = Number(jS.listenersSyncedAt);
            if (prevLpSig !== nextLpSig) uiDirtySrv = true;
            // [v158 SYNCED LISTENER PRUNE]: Keep non-moderator ssState.participants strictly aligned with authoritative listenersPreview!
            var liveLsMap = {};
            var stgMapS = (jS.stageSpeakers && typeof jS.stageSpeakers === "object") ? jS.stageSpeakers : {};
            jS.listenersPreview.forEach(function(lpE) {
              if (!lpE || !lpE.peerId || stgMapS[lpE.peerId]) return;
              liveLsMap[lpE.peerId] = true;
              if (lpE.peerId === ssState.myPeerId) return;
              if (ssState._explicitLeftIds && ssState._explicitLeftIds[lpE.peerId]) return;
              var exL = ssState.participants[lpE.peerId];
              if (!exL) {
                ssState.participants[lpE.peerId] = { peerId: lpE.peerId, name: lpE.name || "श्रोता", photo: lpE.photo || "", role: "listener", handRaised: !!lpE.handRaised, present: true, lastSeen: Number(lpE.lastSeen || ssServerNow()) };
                uiDirtySrv = true;
              } else if (exL.role === "listener") {
                if (lpE.name && lpE.name !== "श्रोता" && exL.name !== lpE.name) { exL.name = lpE.name; uiDirtySrv = true; }
                if (lpE.photo && !exL.photo) { exL.photo = lpE.photo; uiDirtySrv = true; }
                if (typeof lpE.handRaised === "boolean" && !!exL.handRaised !== !!lpE.handRaised) { exL.handRaised = !!lpE.handRaised; uiDirtySrv = true; }
              }
            });
            if (!ssState.unsubParts) {
              Object.keys(ssState.participants || {}).forEach(function(pKeyL) {
                if (pKeyL === ssState.myPeerId) return;
                var pObjL = ssState.participants[pKeyL];
                if (pObjL && pObjL.role === "listener" && !liveLsMap[pKeyL]) {
                  delete ssState.participants[pKeyL];
                  uiDirtySrv = true;
                }
              });
            }
          }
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
            if (jS.netMode && SS_NET_PROFILES[jS.netMode] && ssState.activeRoom.netMode !== jS.netMode) {
              ssState.activeRoom.netMode = jS.netMode;
              if (!ssState._localNetModeOverride && ssState.netMode !== jS.netMode) {
                ssState.netMode = jS.netMode;
                if (ssState.sfuActive && ssState.sfuPc) applySenderBitrate(ssState.sfuPc);
                Object.keys(ssState.peers || {}).forEach(function(pNm) { if (ssState.peers[pNm] && ssState.peers[pNm].pc) applySenderBitrate(ssState.peers[pNm].pc); });
                uiDirtySrv = true;
              }
            }
            // [v183 LISTENER UNREAD CHAT BADGE]: Track Edge chatCount at 0 Firestore reads & 0 KV writes!
            if (typeof jS.chatCount === "number" && jS.chatCount >= 0) {
              ssState._edgeChatCount = jS.chatCount;
              if (ssState._edgeLastReadChatCount < 0) {
                ssState._edgeLastReadChatCount = jS.chatCount;
              } else if (ssState.openDrawer === "chat") {
                ssState._edgeLastReadChatCount = Math.max(ssState._edgeLastReadChatCount, jS.chatCount);
                if (ssState.unreadChatCount !== 0) { ssState.unreadChatCount = 0; renderSwarSabhaFooter(); }
              } else {
                var nextUnrL = Math.max(0, jS.chatCount - ssState._edgeLastReadChatCount);
                if (nextUnrL !== ssState.unreadChatCount) {
                  ssState.unreadChatCount = nextUnrL;
                  renderSwarSabhaFooter();
                }
              }
            }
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
        if (_isListenerEng && Array.isArray(jS.recentDaads)) {
          // [v221 ZERO-STALE-SFX-ON-JOIN]: First Edge poll snapshots existing Daad/SFX IDs without replaying stale applause!
          if (!ssState.edgeReactInitDone) {
            jS.recentDaads.forEach(function(rd0) { if (rd0 && rd0.id) ssState.seenReactIds[rd0.id] = true; });
            ssState.edgeReactInitDone = true;
          } else if (jS.recentDaads.length) {
            jS.recentDaads.forEach(function(rdE) {
              if (!rdE || !rdE.id || ssState.seenReactIds[rdE.id]) return;
              ssState.seenReactIds[rdE.id] = true;
              if (rdE.kind === "sfx" && rdE.sfxId) ssPlayRealSfxFile(rdE.sfxId, false, rdE.sfxUrl || "");
              spawnSwarSabhaDaad(rdE.emoji || "👏", rdE.label || "", rdE.from || "");
            });
          }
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
            var spMaxAgeS = (sp.role === "host") ? 10800000 : (sp.onPhoneCall ? 1200000 : 300000);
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
              // [v133 NATURAL-LEAVE FIX]: In Android WebView WebRTC, remote SFU MediaStream.active stays true even AFTER
              // the speaker clicked Leave or swiped the app closed (until receiver closes the transceiver)!
              // Therefore 4 consecutive Edge misses (~24s) MUST prune the departed speaker & close their SFU subscription cleanly!
              ssState._edgeMissCount[exId] = (ssState._edgeMissCount[exId] || 0) + 1;
              if (ssState._edgeMissCount[exId] >= 4) {
                delete ssState.participants[exId];
                delete ssState._edgeMissCount[exId];
                ssDisposeRemoteAudioEl(exId);
                removeClonedTrackFromRecBus(exId);
                if (ssState.remoteStreams && ssState.remoteStreams[exId]) delete ssState.remoteStreams[exId];
                uiDirtySrv = true;
                audioChangedSrv = true;
              }
            });
          }
          if (audioChangedSrv) { syncWebRTCPeers(); if (ssState.sfuActive) ssSyncSfuTracks(); }
        }
        if (uiDirtySrv) renderSwarSabhaRoom();
      }).catch(function() { ssState._roomPollInFlight = 0; });
  }

  function startAudioHealthAndVadLoops() {
    if (ssState.vadTimer) clearInterval(ssState.vadTimer);
    ssState._vadInFlight = 0;
    ssState.vadTimer = setInterval(function() {
      if (!ssState.activeRoomId) return;
      // [v202 VAD GETSTATS OVERLAP GUARD]: Prevent stacking concurrent getStats() calls on slow phones (2s stale reset)!
      var _nowVad = Date.now();
      if (ssState._vadInFlight && (_nowVad - ssState._vadInFlight) < 2000) return;
      ssState._vadInFlight = _nowVad;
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
      if (!pcs.length) { ssState._vadInFlight = 0; updateUi(); return; }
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
      })).then(function() { ssState._vadInFlight = 0; updateUi(); }, function() { ssState._vadInFlight = 0; });
    }, 220);

    if (ssState.healthTimer) clearInterval(ssState.healthTimer);
    ssState.healthTimer = setInterval(function() {
      if (!ssState.activeRoomId) return;
      var now = Date.now();
      // 0. [v139 ZERO-STUCK-CALL SELF-HEAL]: If Android AudioManager confirms NO cellular call is active, NEVER stay stuck on 📞 कॉल पर!
      if (ssState.onPhoneCall && !ssState._pausedForInAppCall && window.KCAndroidAudio && typeof window.KCAndroidAudio.isCellularCallActiveNow === "function") {
        try {
          if (!window.KCAndroidAudio.isCellularCallActiveNow()) {
            ssState._noCallHealStrikes = (ssState._noCallHealStrikes || 0) + 1;
            if (ssState._noCallHealStrikes >= 2) {
              ssState._noCallHealStrikes = 0;
              if (typeof window.kcOnNativePhoneCallState === "function") window.kcOnNativePhoneCallState(false);
            }
          } else { ssState._noCallHealStrikes = 0; }
        } catch (eHc) {}
      } else { ssState._noCallHealStrikes = 0; }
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
        var _swLim = gp.onPhoneCall ? 1200000 : 300000;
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
      // 2C. [v117 SFU AUDIO SELF-HEALER] + [v132 15s GRACE ANTI-THRASH SHIELD]:
      // Never tear down a freshly-subscribed (<15s) or muted speaker's SFU subscription in a 3s loop!
      if (ssState.sfuActive && ssState.sfuRemoteSubs) {
        var needSfuHeal = false;
        Object.keys(ssState.sfuRemoteSubs).forEach(function(hPid) {
          var subObjH = ssState.sfuRemoteSubs[hPid];
          var subAgeMs = (subObjH && subObjH.subscribedAt) ? (now - Number(subObjH.subscribedAt)) : 20000;
          if (subAgeMs < 15000) return; // 15s handshake/ontrack grace window (prevents 2-second appear/vanish ping-pong!)
          var stH = ssState.remoteStreams && ssState.remoteStreams[hPid];
          var liveH = !!(stH && stH.getAudioTracks && stH.getAudioTracks().some(function(t) { return t && t.readyState === "live"; }));
          if (!liveH) {
            if (subObjH && subObjH.mid) delete ssState.sfuMidToPeerId[String(subObjH.mid)];
            delete ssState.sfuRemoteSubs[hPid];
            delete ssState.remoteStreams[hPid];
            ssDisposeRemoteAudioEl(hPid);
            needSfuHeal = true;
          } else {
            var elH = document.getElementById("ss-rem-aud-" + hPid);
            var liveTrH = stH.getAudioTracks().find(function(t) { return t && t.readyState === "live"; });
            if (!elH || !elH.srcObject || (liveTrH && elH.getAttribute("data-tid") !== liveTrH.id)) attachRemoteAudioElement(hPid, stH);
          }
        });
        if (needSfuHeal) ssSyncSfuTracks();
        // [v224 MARATHON ZERO-BYTE SILENT-STALL WATCHDOG] + [v225 PER-SPEAKER & OUTBOUND AUDIO PARITY WATCHDOG]:
        // Guarantees that if Speaker X is audible to anyone, Speaker X is audible to EVERY listener & speaker — heals single silent tracks in 12s without cutting other speakers, AND heals silent outbound speaker mic!
        var _sIcsWb = (ssState.sfuPc && ssState.sfuPc.iceConnectionState) || "";
        var _amUnmutedSpkW = !!((ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker") && !ssState.muted && !ssState.onPhoneCall && ssState.sfuLocalPublished);
        var _unmutedSubIds = Object.keys(ssState.sfuRemoteSubs).filter(function(rIdW) {
          var subW = ssState.sfuRemoteSubs[rIdW];
          var pW = ssState.participants && ssState.participants[rIdW];
          return !!(subW && subW.subscribedAt && (now - Number(subW.subscribedAt)) >= 12000 && pW && !pW.muted && !pW.onPhoneCall);
        });
        if ((_unmutedSubIds.length > 0 || _amUnmutedSpkW) && !ssState.onPhoneCall && (_sIcsWb === "connected" || _sIcsWb === "completed") && (typeof navigator === "undefined" || navigator.onLine !== false) && ssState.sfuPc && typeof ssState.sfuPc.getStats === "function" && !ssState._sfuByteCheckInFlight) {
          ssState._sfuByteCheckInFlight = true;
          var _pcSnapW = ssState.sfuPc;
          _pcSnapW.getStats().then(function(stW) {
            ssState._sfuByteCheckInFlight = false;
            if (!stW || ssState.sfuPc !== _pcSnapW) return;
            var byPeerBytes = {};
            var totInBytes = 0;
            var outSentBytes = 0;
            var hasOutRep = false;
            stW.forEach(function(repW) {
              if (!repW || repW.kind !== "audio") return;
              if (repW.type === "inbound-rtp") {
                var bR = Number(repW.bytesReceived || 0);
                totInBytes += bR;
                var rPidStat = "";
                if (repW.mid != null && ssState.sfuMidToPeerId[String(repW.mid)]) {
                  rPidStat = ssState.sfuMidToPeerId[String(repW.mid)];
                } else if (repW.trackIdentifier && typeof _pcSnapW.getTransceivers === "function") {
                  var trSt = _pcSnapW.getTransceivers().find(function(x) { return x && x.receiver && x.receiver.track && x.receiver.track.id === repW.trackIdentifier; });
                  if (trSt && trSt.mid != null && ssState.sfuMidToPeerId[String(trSt.mid)]) rPidStat = ssState.sfuMidToPeerId[String(trSt.mid)];
                }
                if (rPidStat) byPeerBytes[rPidStat] = (byPeerBytes[rPidStat] || 0) + bR;
              } else if (repW.type === "outbound-rtp") {
                hasOutRep = true;
                outSentBytes += Number(repW.bytesSent || 0);
              }
            });
            // A) Per-Speaker Silent Inbound Track Auto-Healer (re-pulls ONLY the silent speaker after 12s, full SFU rebuild if still silent on 2nd cycle!)
            if (!ssState._sfuPeerLastBytes) ssState._sfuPeerLastBytes = {};
            if (!ssState._sfuPeerZeroStrikes) ssState._sfuPeerZeroStrikes = {};
            if (!ssState._sfuPeerRepullCount) ssState._sfuPeerRepullCount = {};
            var repulledAnyPeer = false;
            var needFullSfuRebuild = false;
            _unmutedSubIds.forEach(function(rIdChk) {
              var curB = Number(byPeerBytes[rIdChk] || 0);
              var prevB = ssState._sfuPeerLastBytes[rIdChk];
              if (typeof prevB === "number" && curB === prevB) {
                ssState._sfuPeerZeroStrikes[rIdChk] = (ssState._sfuPeerZeroStrikes[rIdChk] || 0) + 1;
                if (ssState._sfuPeerZeroStrikes[rIdChk] >= 4) {
                  ssState._sfuPeerZeroStrikes[rIdChk] = 0;
                  var repCnt = (ssState._sfuPeerRepullCount[rIdChk] || 0) + 1;
                  ssState._sfuPeerRepullCount[rIdChk] = repCnt;
                  if (repCnt >= 2) {
                    ssState._sfuPeerRepullCount[rIdChk] = 0;
                    needFullSfuRebuild = true;
                  } else {
                    var subDead = ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[rIdChk];
                    if (subDead) {
                      if (subDead.mid) {
                        var deadMidStr = String(subDead.mid);
                        delete ssState.sfuMidToPeerId[deadMidStr];
                        try { var _trD = _pcSnapW.getTransceivers && _pcSnapW.getTransceivers().find(function(x) { return String(x.mid) === deadMidStr; }); if (_trD && typeof _trD.stop === "function") _trD.stop(); } catch (eTd) {}
                        ssSfuApiCall("/sfu/tracks/close", { sessionId: ssState.sfuSessionId, tracks: [{ mid: deadMidStr }], force: true }).catch(function() {});
                      }
                      if (subDead.key && ssState.sfuTrackFailMap) delete ssState.sfuTrackFailMap[subDead.key];
                      delete ssState.sfuRemoteSubs[rIdChk];
                      delete ssState.remoteStreams[rIdChk];
                      ssDisposeRemoteAudioEl(rIdChk);
                      repulledAnyPeer = true;
                    }
                  }
                }
              } else {
                ssState._sfuPeerLastBytes[rIdChk] = curB;
                ssState._sfuPeerZeroStrikes[rIdChk] = 0;
                if (curB > 0) ssState._sfuPeerRepullCount[rIdChk] = 0;
              }
            });
            // B) Unmuted Speaker Outbound Audio Watchdog (heals silent mic/publisher track in 12s!)
            if (_amUnmutedSpkW) {
              if (typeof ssState._sfuLastOutBytes === "number" && (!hasOutRep || outSentBytes === ssState._sfuLastOutBytes)) {
                ssState._sfuOutZeroStrikes = (ssState._sfuOutZeroStrikes || 0) + 1;
                if (ssState._sfuOutZeroStrikes >= 4) {
                  ssState._sfuOutZeroStrikes = 0;
                  needFullSfuRebuild = true;
                }
              } else {
                ssState._sfuOutZeroStrikes = 0;
                ssState._sfuLastOutBytes = outSentBytes;
              }
            } else {
              ssState._sfuOutZeroStrikes = 0;
            }
            // C) Aggregate Total-Bytes Guard (fallback for full SFU stall)
            if (_unmutedSubIds.length > 0 && typeof ssState._lastSfuInBytes === "number" && totInBytes === ssState._lastSfuInBytes) {
              ssState._sfuZeroByteStrikes = (ssState._sfuZeroByteStrikes || 0) + 1;
              if (ssState._sfuZeroByteStrikes >= 8) { ssState._sfuZeroByteStrikes = 0; needFullSfuRebuild = true; }
            } else {
              ssState._sfuZeroByteStrikes = 0;
              ssState._lastSfuInBytes = totInBytes;
            }
            if (needFullSfuRebuild && (!ssState._sfuZeroByteHealAt || (Date.now() - ssState._sfuZeroByteHealAt) > 45000)) {
              ssState._sfuZeroByteHealAt = Date.now();
              ssRebuildSfuSession();
            } else if (repulledAnyPeer) {
              ssSyncSfuTracks();
            }
          }).catch(function() { ssState._sfuByteCheckInFlight = false; });
        } else {
          ssState._sfuZeroByteStrikes = 0;
          ssState._sfuOutZeroStrikes = 0;
        }
      }
      // Bound seenReactIds cleanly in multi-hour marathon Sabhas (0 unbounded memory growth!)
      if (ssState.seenReactIds) {
        var _rkList = Object.keys(ssState.seenReactIds);
        if (_rkList.length > 250) {
          for (var _ri = 0; _ri < _rkList.length - 120; _ri++) delete ssState.seenReactIds[_rkList[_ri]];
        }
      }
      // Keep autoplay unlock bar visible if room music was blocked on initial Listener join
      if (window.__kcRoomMusicNeedsUnlock && !ssState.localMusicMuted && !ssState.speakerAudioMuted && !ssState.onPhoneCall && ssState.activeRoom && ssState.activeRoom.roomMusic && ssState.activeRoom.roomMusic.playing) {
        var _abM = document.getElementById("ss24-autoplay-bar");
        if (_abM && !_abM.classList.contains("show")) _abM.classList.add("show");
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
          var mergedSpk = ssMergeAuthoritativeSpeakers();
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

