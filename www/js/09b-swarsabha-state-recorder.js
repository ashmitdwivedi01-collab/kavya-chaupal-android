/* KAVYA CHAUPAL v2.0.0 — MODULE JS 09B: SWAR-SABHA STATE, IDENTITY, AUDIO HEADROOM & WEBM RECORDER */
  "use strict";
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
    recSegments: [],
    recRecoveryCkpt: null,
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
    edgeReactInitDone: false,
    unreadChatCount: 0,
    lastReadChatCount: 0,
    _edgeChatCount: 0,
    _edgeLastReadChatCount: -1,
    readPadExpanded: false,
    _readScrollHoldPaused: false,
    _needsSpeakerEscalation: false,
    _localNetModeOverride: false,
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

  // [v183 CREATOR-2ND-PHONE + EMERGENCY ADMIN END]:
  // - ssIsUserHostOfRoom stays device-locked so a 2nd phone or visiting Admin NEVER hijacks Host seat!
  // - ssIsExactRoomCreator matches exact hostPeerId OR exact hostEmail so Host can end a stuck Sabha from a 2nd phone.
  // - ssCanEndRoom adds explicit emergency App/Master Admin authority (always behind explicit confirmation).
  function ssIsExactRoomCreator(room, me) {
    if (!room || !me) return false;
    if (room.hostPeerId && room.hostPeerId === me.peerId) return true;
    if (room.hostEmail && me.email && room.hostEmail.toLowerCase().trim() === me.email.toLowerCase().trim()) return true;
    return false;
  }
  function ssCanEndRoom(room, me) {
    return ssIsExactRoomCreator(room, me) || ssIsAppAdmin();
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
        var _mtSt = String(blob.type || "").toLowerCase();
        var ext = (_mtSt.indexOf("mpeg") !== -1 || _mtSt.indexOf("mp3") !== -1) ? "mp3" : (_mtSt.indexOf("mp4") !== -1 || _mtSt.indexOf("m4a") !== -1 ? "m4a" : "webm");
        var ref = storage.ref().child("swarsabha_recordings/" + roomId + "." + ext);
        var settled = false;
        var guard = setTimeout(function() { if (!settled) { settled = true; reject(new Error("timeout")); } }, 55000);
        var task = ref.put(blob, { contentType: blob.type || (ext === "mp3" ? "audio/mpeg" : (ext === "m4a" ? "audio/mp4" : "audio/webm")) });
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
      var _mtFv = String(blob.type || "").toLowerCase();
      var extA = (_mtFv.indexOf("mpeg") !== -1 || _mtFv.indexOf("mp3") !== -1) ? "mp3" : (_mtFv.indexOf("mp4") !== -1 || _mtFv.indexOf("m4a") !== -1 ? "m4a" : "webm");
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
            var _uInf = String(roomObj.audioUrl || "");
            var _infMime = roomObj.audioMime || (/\.mp3(?:$|\?)/i.test(_uInf) ? "audio/mpeg" : (/\.m4a(?:$|\?)/i.test(_uInf) ? "audio/mp4" : "audio/webm"));
            var blob = new Blob([u8], { type: _infMime });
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
    // [v136 PURE MP3 DOWNLOAD]: Auto-convert legacy .webm clips to pure 128kbps .mp3 before saving to Music/KavyaChaupal!
    var rawMt = String(mime || blob.type || "").toLowerCase();
    if (rawMt.indexOf("mpeg") === -1 && rawMt.indexOf("mp3") === -1 && blob.size <= 18 * 1024 * 1024 && window.lamejs && !blob._kcMp3Tried) {
      ssToast("🎵 क्रिस्टल-क्लियर MP3 तैयार किया जा रहा है…");
      kcEncodeAudioBlobToMp3(blob).then(function(mp3B) {
        if (mp3B && mp3B.size > 400) {
          mp3B._kcMp3Tried = true;
          downloadSsAudioBlob(mp3B, title, "audio/mpeg");
        } else {
          blob._kcMp3Tried = true;
          downloadSsAudioBlob(blob, title, mime);
        }
      });
      return;
    }
    var mLow = String(mime || blob.type || "").toLowerCase();
    var ext = (mLow.indexOf("mpeg") !== -1 || mLow.indexOf("mp3") !== -1) ? "mp3" : ((mLow.indexOf("mp4") !== -1 || mLow.indexOf("m4a") !== -1) ? "m4a" : "webm");
    var safeFile = "swarsabha_" + String(title || "recording").replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 24) + "_" + Date.now() + "." + ext;
    var finalMime = (ext === "mp3") ? "audio/mpeg" : ((ext === "m4a") ? "audio/mp4" : (String(mime || blob.type || "audio/mp4").split(";")[0].trim().toLowerCase() || "audio/mp4"));

    var triggerShareOrAnchorFallback = function() {
      var isCapF = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
      if (isCapF && typeof File !== "undefined" && navigator.share) {
        try {
          var fObjF = new File([blob], safeFile, { type: finalMime });
          if (!navigator.canShare || navigator.canShare({ files: [fObjF] })) {
            navigator.share({ files: [fObjF], title: title || "काव्य चौपाल स्वर-सभा रिकॉर्डिंग" }).then(function() {
              ssToast("✅ रिकॉर्डिंग साझा / सेव हो गई ✨");
            }).catch(function() {});
            return;
          }
        } catch (eShF) {}
      }
      var urlF = URL.createObjectURL(blob);
      var aF = document.createElement("a");
      aF.href = urlF; aF.download = safeFile; aF.style.display = "none";
      document.body.appendChild(aF);
      aF.click();
      setTimeout(function() {
        try { document.body.removeChild(aF); } catch (eRmF) {}
        try { URL.revokeObjectURL(urlF); } catch (eRvF) {}
      }, 2000);
      ssToast("⬇️ स्वर-सभा ऑडियो डाउनलोड हो रहा है ✓");
    };

    // [v153 LOW-RAM SAFE]: Cap single-shot JNI Base64 bridge at <=8MB; larger files or bridge errors cleanly fall through to Share/Download!
    if (blob.size <= 8 * 1024 * 1024 && window.KCAndroidMedia && typeof window.KCAndroidMedia.saveAudioBase64 === "function") {
      blobToDataUrl(blob).then(function(dUrl) {
        var res = window.KCAndroidMedia.saveAudioBase64(dUrl, safeFile, finalMime);
        if (res && String(res).indexOf("OK:") === 0) {
          ssToast("✅ क्रिस्टल-क्लियर " + ext.toUpperCase() + " ऑडियो (" + ((ext === "mp3" || ext === "m4a") ? "Music/KavyaChaupal" : "Downloads/KavyaChaupal") + ") में सेव हो गया ✨");
        } else {
          triggerShareOrAnchorFallback();
        }
      }).catch(function() { triggerShareOrAnchorFallback(); });
      return;
    }

    triggerShareOrAnchorFallback();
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
          '<div style="min-width:0; flex:1; cursor:pointer;" onclick="var _ovM=document.getElementById(\'kc-ss24-overlay\'); if(_ovM && _ovM.classList.contains(\'minimized\')) ssToggleMinimize();">' +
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
    }).catch(function() {
      // [v132 ALL-OEM MIC FALLBACK]: Budget/strict Android devices (Tecno/Infinix/Vivo/Samsung/MIUI) that reject advanced constraints
      return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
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
  // [v132 ANTI-VANISHING SINGLE-SOURCE LIVENESS]:
  // [v183 BALANCED GHOST TIMEOUT]: Normal drop/crash = 5 min (300,000ms: safely >3x 90s Edge ping & >1.6x 3-min Firestore heartbeat);
  // GSM phone call (`onPhoneCall === true`) = 20 min (1,200,000ms) so speakers return seamlessly after a call without ghost tiles lingering 30 min!
  var SS_SPEAKER_STALE_MS = 300000;
  var SS_PHONE_CALL_STALE_MS = 1200000;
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
  function ssMarkPeerAliveNow(pid) {
    if (!pid) return;
    if (!ssState._peerLocalObs) ssState._peerLocalObs = {};
    var nowSrvA = ssServerNow();
    ssState._peerLocalObs[pid] = { lastVal: nowSrvA, seenAtLoc: Date.now() };
    if (ssState.participants && ssState.participants[pid]) {
      ssState.participants[pid].lastSeen = nowSrvA;
    }
    if (ssState.activeRoom && ssState.activeRoom.stageSpeakers && ssState.activeRoom.stageSpeakers[pid]) {
      ssState.activeRoom.stageSpeakers[pid].lastSeen = nowSrvA;
    }
  }
  function ssIsPeerTrulyStale(pid, remoteLastSeen, maxAgeMs) {
    if (!pid || pid === ssState.myPeerId) return false;
    var rTs = Number(remoteLastSeen || 0);
    if (!rTs) return false;
    ssTouchPeerLocalObs(pid, rTs);
    var effLimit = Math.max(SS_SPEAKER_STALE_MS, Number(maxAgeMs || 0));
    var obs = ssState._peerLocalObs && ssState._peerLocalObs[pid];
    var locIdleMs = obs ? (Date.now() - obs.seenAtLoc) : 0;
    // Require BOTH server-clock age AND local-device continuous idle observation (>= 30 min) before declaring a speaker dead!
    if (locIdleMs < effLimit) return false;
    return (ssServerNow() - rTs) > effLimit;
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
    if ((ssState.speakerAudioMuted || ssState.onPhoneCall) && typeof window.ssStopActiveSfxNow === "function") window.ssStopActiveSfxNow();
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
        var _ridRemB = ssState.activeRoomId, _pidRemB = ssState.myPeerId;
        var _hSecB = (ssState.hostSecrets && ssState.hostSecrets[_ridRemB]) || ssState.hostSecret || "";
        if (typeof window.ssAuthedWorkerPost === "function") {
          window.ssAuthedWorkerPost("/sfu/room/speaker", { roomId: _ridRemB, peerId: _pidRemB, remove: true, hostSecret: _hSecB }, _hSecB).catch(function() {});
        }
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
    // Dual-path reliable sync: Auto-refreshing 401/403-safe Worker /sfu/room/speaker (immune to 1-hour Firebase token expiry!) + Firestore direct
    try {
      var _ridSpB = ssState.activeRoomId, _pidSpB = ssState.myPeerId;
      var _hSecSpB = (ssState.hostSecrets && ssState.hostSecrets[_ridSpB]) || ssState.hostSecret || "";
      var _spPostP = (typeof window.ssAuthedWorkerPost === "function")
        ? window.ssAuthedWorkerPost("/sfu/room/speaker", { roomId: _ridSpB, peerId: _pidSpB, remove: false, speaker: rec, hostSecret: _hSecSpB }, _hSecSpB)
        : Promise.resolve(null);
      _spPostP.then(function(rS) {
        if (rS && rS.ok) return rS.json().catch(function() { return null; });
        // [v225 TRANSIENT PUBLISH RETRY]: Retry once after 2.5s if Edge speaker publish failed so Listeners NEVER miss a speaker SFU track!
        setTimeout(function() {
          if (ssState.activeRoomId === _ridSpB && ssState.myPeerId === _pidSpB && typeof window.ssAuthedWorkerPost === "function") {
            window.ssAuthedWorkerPost("/sfu/room/speaker", { roomId: _ridSpB, peerId: _pidSpB, remove: false, speaker: rec, hostSecret: _hSecSpB }, _hSecSpB).catch(function() {});
          }
        }, 2500);
        return null;
      }).then(function(jS) {
        if (jS && jS.peerLeaveToken) {
          ssState.peerLeaveToken = String(jS.peerLeaveToken);
          if (!ssState.peerLeaveTokens) ssState.peerLeaveTokens = {};
          ssState.peerLeaveTokens[_ridSpB] = String(jS.peerLeaveToken);
          if (typeof window.ssSyncNativeSessionMeta === "function") window.ssSyncNativeSessionMeta();
        }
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
        // [v136 EQUAL STUDIO CLARITY FOR EVERY POET]: Same 85Hz highpass + +2.5dB @ 2.6kHz Hindi clarity EQ for remote speakers too!
        try {
          var rHp = ctx.createBiquadFilter();
          rHp.type = "highpass"; rHp.frequency.value = 85; rHp.Q.value = 0.7;
          var rPres = ctx.createBiquadFilter();
          rPres.type = "peaking"; rPres.frequency.value = 2600; rPres.Q.value = 0.9; rPres.gain.value = 2.5;
          src.connect(rHp); rHp.connect(rPres); rPres.connect(gNode);
          extraNodes.push(rHp, rPres);
        } catch (eREq) {
          src.connect(gNode);
        }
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

  window.kcTapSfxIntoSwarSabhaRec = function(audioEl) {
    if (!ssState.isRecording || !audioEl) return;
    try {
      if (ssState.recAudioCtx && ssState.recAudioCtx.state === "suspended") {
        ssState.recAudioCtx.resume().catch(function() {});
      }
      var capFn = (typeof audioEl.captureStream === "function")
        ? function() { return audioEl.captureStream(); }
        : ((typeof audioEl.mozCaptureStream === "function") ? function() { return audioEl.mozCaptureStream(); } : null);
      if (!capFn) return;
      var sfxSt = audioEl._kcSfxCapturedStream || capFn();
      if (sfxSt && sfxSt.getAudioTracks && sfxSt.getAudioTracks().some(function(t) { return t && t.readyState === "live"; })) {
        audioEl._kcSfxCapturedStream = sfxSt;
        addClonedTrackToRecBus("__sfx__", sfxSt);
        if (ssState.recGains && ssState.recGains.__sfx__) {
          try { ssState.recGains.__sfx__.gain.value = 0.85; } catch (eSg) {}
        }
      }
    } catch (eSfxTap) {}
  };

  function removeClonedTrackFromRecBus(key) {
    if (ssState.recExtraNodes && Array.isArray(ssState.recExtraNodes[key])) { ssState.recExtraNodes[key].forEach(function(nd) { try { nd.disconnect(); } catch (eN) {} }); delete ssState.recExtraNodes[key]; }
    if (ssState.recSources[key]) { try { ssState.recSources[key].disconnect(); } catch (e) {} delete ssState.recSources[key]; }
    if (ssState.recGains && ssState.recGains[key]) { try { ssState.recGains[key].disconnect(); } catch (e) {} delete ssState.recGains[key]; }
    if (ssState.recClonedTracks[key]) { try { ssState.recClonedTracks[key].stop(); } catch (e) {} delete ssState.recClonedTracks[key]; }
  }

  function pickBestAudioRecMime() {
    if (typeof MediaRecorder === "undefined") return "";
    // [v136 PURE AUDIO PRIORITY]: Prefer native AAC-LC (.m4a) first so Android NEVER treats audio recordings as video files!
    var cands = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
    for (var i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (e) {}
    }
    return "";
  }

  // [v183 RECORDING CRASH CHECKPOINT (IndexedDB every 60s)]: Protects 30-60 min Goshthis against WebView crash/OOM!
  var SS_REC_CKPT_DB = "kc_swarsabha_rec_ckpt_v1";
  function ssOpenRecCkptDb() {
    return new Promise(function(resolve) {
      try {
        if (typeof indexedDB === "undefined") { resolve(null); return; }
        var req = indexedDB.open(SS_REC_CKPT_DB, 1);
        req.onupgradeneeded = function(ev) {
          var idb = ev.target && ev.target.result;
          if (idb && !idb.objectStoreNames.contains("ckpts")) idb.createObjectStore("ckpts", { keyPath: "id" });
        };
        req.onsuccess = function() { resolve(req.result || null); };
        req.onerror = function() { resolve(null); };
      } catch (eDb) { resolve(null); }
    });
  }
  function ssSaveRecordingCheckpointIdb(blob, mime, durSec) {
    if (!blob || blob.size < 400) return Promise.resolve(false);
    return ssOpenRecCkptDb().then(function(idb) {
      if (!idb) return false;
      return new Promise(function(resolve) {
        try {
          var tx = idb.transaction("ckpts", "readwrite");
          tx.objectStore("ckpts").put({
            id: "latest",
            roomId: ssState.activeRoomId || "rec_ckpt",
            title: (ssState.activeRoom && ssState.activeRoom.title) || "काव्य चौपाल स्वर-सभा",
            mime: mime || blob.type || "audio/webm",
            durSec: Number(durSec || 0),
            savedAt: Date.now(),
            blob: blob
          });
          tx.oncomplete = function() { resolve(true); };
          tx.onerror = function() { resolve(false); };
        } catch (eTx) { resolve(false); }
      });
    });
  }
  function ssLoadRecordingCheckpointIdb() {
    return ssOpenRecCkptDb().then(function(idb) {
      if (!idb) return null;
      return new Promise(function(resolve) {
        try {
          var tx = idb.transaction("ckpts", "readonly");
          var rq = tx.objectStore("ckpts").get("latest");
          rq.onsuccess = function() {
            var rec = rq.result || null;
            resolve(rec && rec.blob && rec.blob.size > 400 ? rec : null);
          };
          rq.onerror = function() { resolve(null); };
        } catch (eLd) { resolve(null); };
      });
    });
  }
  function ssClearRecordingCheckpointIdb() {
    ssState.recRecoveryCkpt = null;
    return ssOpenRecCkptDb().then(function(idb) {
      if (!idb) return;
      try {
        var tx = idb.transaction("ckpts", "readwrite");
        tx.objectStore("ckpts").delete("latest");
      } catch (eCl) {}
    });
  }
  function ssHydrateRecordingCheckpointOnBoot() {
    ssLoadRecordingCheckpointIdb().then(function(rec) {
      if (rec && !ssState.isRecording && Number(rec.durSec || 0) >= 8) {
        ssState.recRecoveryCkpt = rec;
        if (typeof renderSwarSabhaLobby === "function" && !ssState.activeRoomId) renderSwarSabhaLobby();
      }
    }).catch(function() {});
  }
  setTimeout(ssHydrateRecordingCheckpointOnBoot, 1200);

  // [v183 GAPLESS MULTI-SEGMENT MERGE]: Decodes & stitches direct-fallback + multi-speaker mixer segments cleanly into one continuous MP3!
  function ssMergeAudioBlobsToMp3(blobsArr, totalDurSec) {
    var list = (blobsArr || []).filter(function(b) { return b && b.size > 400; });
    if (!list.length) return Promise.resolve(null);
    if (list.length === 1) {
      var b0 = list[0];
      var isWm = String(b0.type || "").toLowerCase().indexOf("webm") !== -1;
      var p0 = isWm ? kcFinalizeWebmBlob(b0, Math.max(1000, totalDurSec * 1000)).catch(function() { return b0; }) : Promise.resolve(b0);
      return p0.then(function(fx) {
        var baseB = fx || b0;
        return kcEncodeAudioBlobToMp3(baseB).then(function(mp3) {
          return (mp3 && mp3.size > 400) ? { blob: mp3, mime: "audio/mpeg", durSec: totalDurSec } : { blob: baseB, mime: baseB.type || "audio/webm", durSec: totalDurSec };
        });
      }).catch(function() { return { blob: b0, mime: b0.type || "audio/webm", durSec: totalDurSec }; });
    }
    // [v202 ZERO-ANR ASYNC MULTI-SEGMENT MP3]: Cap at <=10MB / <=10min & yield every 40 frames via setTimeout(0)!
    var totalBytesSeg = list.reduce(function(acc, b) { return acc + Number((b && b.size) || 0); }, 0);
    var AudioCtxM = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxM || typeof window.lamejs === "undefined" || totalBytesSeg > 10 * 1024 * 1024 || Number(totalDurSec || 0) > 630) {
      var lastB = list[list.length - 1];
      var isLastWm = String(lastB.type || "").toLowerCase().indexOf("webm") !== -1;
      var finP = isLastWm ? kcFinalizeWebmBlob(lastB, Math.max(1000, totalDurSec * 1000)).catch(function() { return lastB; }) : Promise.resolve(lastB);
      return finP.then(function(fxL) {
        var bestL = fxL || lastB;
        return { blob: bestL, mime: bestL.type || "audio/webm", durSec: totalDurSec };
      }).catch(function() { return { blob: lastB, mime: lastB.type || "audio/webm", durSec: totalDurSec }; });
    }
    var decCtx = null;
    try { decCtx = new AudioCtxM(); } catch (eC) { decCtx = null; }
    if (!decCtx) return ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec);
    return Promise.all(list.map(function(bl) {
      return bl.arrayBuffer().then(function(ab) { return decCtx.decodeAudioData(ab.slice(0)); }).catch(function() { return null; });
    })).then(function(bufs) {
      var valid = bufs.filter(function(x) { return x && x.length > 0; });
      try { decCtx.close(); } catch (eClM) {}
      if (!valid.length) return ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec);
      var sr = valid[0].sampleRate || 44100;
      var totalLen = valid.reduce(function(acc, b) { return acc + b.length; }, 0);
      if (totalLen > sr * 630) return ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec);
      var pcm = new Int16Array(totalLen);
      var offset = 0;
      valid.forEach(function(abuf) {
        var ch0 = abuf.getChannelData(0);
        var ch1 = abuf.numberOfChannels > 1 ? abuf.getChannelData(1) : null;
        for (var i = 0; i < ch0.length; i++) {
          var s = ch1 ? ((ch0[i] + ch1[i]) * 0.5) : ch0[i];
          if (s > 1) s = 1; else if (s < -1) s = -1;
          pcm[offset++] = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
        }
      });
      return new Promise(function(resolveEnc) {
        try {
          var enc = new window.lamejs.Mp3Encoder(1, sr, 96);
          var mp3Parts = [];
          var posM = 0;
          var stepMergeEnc = function() {
            try {
              var frames = 0;
              while (posM < pcm.length && frames < 40) {
                var buf = enc.encodeBuffer(pcm.subarray(posM, posM + 1152));
                if (buf && buf.length > 0) mp3Parts.push(new Uint8Array(buf));
                posM += 1152;
                frames++;
              }
              if (posM < pcm.length) { setTimeout(stepMergeEnc, 0); return; }
              var fl = enc.flush();
              if (fl && fl.length > 0) mp3Parts.push(new Uint8Array(fl));
              var mergedMp3 = new Blob(mp3Parts, { type: "audio/mpeg" });
              if (mergedMp3.size > 400) { resolveEnc({ blob: mergedMp3, mime: "audio/mpeg", durSec: totalDurSec }); return; }
              resolveEnc(ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec));
            } catch (eSm) {
              resolveEnc(ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec));
            }
          };
          setTimeout(stepMergeEnc, 0);
        } catch (eInM) {
          resolveEnc(ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec));
        }
      });
    }).catch(function() {
      try { if (decCtx) decCtx.close(); } catch (eClE) {}
      return ssMergeAudioBlobsToMp3([list[list.length - 1]], totalDurSec);
    });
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
    ssState.recSegments = [];
    ssState._lastRecCkptAtSec = 0;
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
      // [v183 MULTI-SPEAKER RECOVERY FROM DIRECT FALLBACK]: If a remote speaker or BG music joins while in direct-mic fallback,
      // preserve the direct segment and seamlessly upgrade MediaRecorder back onto the multi-speaker mixer bus!
      if (ssState.recUsedDirectFallback && ssState.mediaRecorder && ssState.recMixDest) {
        var remNowR = Object.keys(ssState.remoteStreams || {}).length;
        var hasBgNowR = !!(ssState.recSources && ssState.recSources.__bgmusic__);
        if (remNowR > 0 || hasBgNowR) {
          try {
            var curDirectMr = ssState.mediaRecorder;
            var curDirectMime = curDirectMr.mimeType || pickBestAudioRecMime() || "audio/webm";
            curDirectMr.ondataavailable = null;
            curDirectMr.onstop = null;
            try { if (curDirectMr.state === "recording") curDirectMr.stop(); } catch (eStD) {}
            if (ssState.recChunks && ssState.recChunks.length) {
              ssState.recSegments.push(new Blob(ssState.recChunks.slice(), { type: curDirectMime }));
            }
            ssState.recChunks = [];
            if (ssState.localRawStream) addClonedTrackToRecBus("__local__", ssState.localRawStream);
            Object.keys(ssState.remoteStreams || {}).forEach(function(rPidM) {
              if (ssState.remoteStreams[rPidM]) addClonedTrackToRecBus(rPidM, ssState.remoteStreams[rPidM]);
            });
            var mixMime2 = pickBestAudioRecMime();
            var mOpts2 = { audioBitsPerSecond: (mixMime2 && mixMime2.indexOf("mp4") !== -1) ? 128000 : 96000 };
            if (mixMime2) mOpts2.mimeType = mixMime2;
            var mixMr2 = new MediaRecorder(ssState.recMixDest.stream, mOpts2);
            mixMr2.ondataavailable = function(evM) { if (evM && evM.data && evM.data.size > 0) ssState.recChunks.push(evM.data); };
            mixMr2.start(1000);
            ssState.mediaRecorder = mixMr2;
            ssState.recUsedDirectFallback = false;
            ssState.recHasSignal = true;
          } catch (eUpM) {}
        }
      }
      // [v183 60s CRASH CHECKPOINT]: Persist current recording snapshot to IndexedDB every 60s (protects 30-60 min sessions!)
      if (ssState.recElapsedSec >= 60 && (ssState.recElapsedSec - (ssState._lastRecCkptAtSec || 0)) >= 60 && ssState.recChunks && ssState.recChunks.length) {
        ssState._lastRecCkptAtSec = ssState.recElapsedSec;
        try {
          var ckMime = (ssState.mediaRecorder && ssState.mediaRecorder.mimeType) || "audio/webm";
          var ckBlob = new Blob(ssState.recChunks.slice(), { type: ckMime });
          ssSaveRecordingCheckpointIdb(ckBlob, ckMime, ssState.recElapsedSec);
        } catch (eCkS) {}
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
        if (ssState.anySpeakingNow) ssState._voiceSidechainHoldUntil = Math.max(ssState._voiceSidechainHoldUntil || 0, nowSc + 720);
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
        if (bgElSc && !bgElSc.paused && ssState.onPhoneCall) { bgElSc.volume = 0; }
        else if (bgElSc && !bgElSc.paused && !ssState.localMusicMuted && !ssState.speakerAudioMuted) {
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


  // [v136 CRYSTAL-CLEAR 128 KBPS PURE MP3 ENCODER (100% OFFLINE ON-DEVICE)]:
  // Converts recordings <= 20 min (<= 18 MB) into true audio/mpeg (.mp3) saved in Music/KavyaChaupal!
  // For 1-2 hr full Sammelans (>18 MB), safely keeps pure AAC .m4a (zero mobile RAM OOM!).
  function kcEncodeAudioBlobToMp3(blob) {
    return new Promise(function(resolve) {
      try {
        if (!blob || blob.size < 200) { resolve(null); return; }
        var curType = String(blob.type || "").toLowerCase();
        if (curType.indexOf("mpeg") !== -1 || curType.indexOf("mp3") !== -1) { resolve(blob); return; }
        // [v137 ZERO-FREEZE ASYNC CHUNKED MP3]: Cap auto-MP3 at <=10MB (~10 min) & yield every 40 frames (0 UI freeze / 0 ANR!)
        if (blob.size > 10 * 1024 * 1024) { resolve(null); return; }
        if (!window.lamejs || typeof window.lamejs.Mp3Encoder !== "function") { resolve(null); return; }
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { resolve(null); return; }
        var fr = new FileReader();
        fr.onload = function() {
          var decCtx = null;
          try {
            decCtx = new AC();
            decCtx.decodeAudioData(fr.result, function(ab) {
              try {
                var sr = ab.sampleRate || 44100;
                var ch0 = ab.getChannelData(0);
                var nLen = ch0.length;
                if (!nLen || nLen > sr * 630) { try { decCtx.close(); } catch (e0) {} resolve(null); return; }
                var pcm = new Int16Array(nLen);
                if (ab.numberOfChannels > 1) {
                  var ch1 = ab.getChannelData(1);
                  for (var i = 0; i < nLen; i++) {
                    var s = Math.max(-1, Math.min(1, (ch0[i] + ch1[i]) * 0.5));
                    pcm[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7FFF);
                  }
                } else {
                  for (var j = 0; j < nLen; j++) {
                    var s1 = Math.max(-1, Math.min(1, ch0[j]));
                    pcm[j] = s1 < 0 ? Math.round(s1 * 0x8000) : Math.round(s1 * 0x7FFF);
                  }
                }
                var enc = new window.lamejs.Mp3Encoder(1, sr, 128);
                var mp3Parts = [];
                var blk = 1152;
                var posK = 0;
                var stepEnc = function() {
                  try {
                    var frames = 0;
                    while (posK < pcm.length && frames < 40) {
                      var buf = enc.encodeBuffer(pcm.subarray(posK, posK + blk));
                      if (buf && buf.length > 0) mp3Parts.push(new Uint8Array(buf));
                      posK += blk;
                      frames++;
                    }
                    if (posK < pcm.length) {
                      setTimeout(stepEnc, 0);
                      return;
                    }
                    var tail = enc.flush();
                    if (tail && tail.length > 0) mp3Parts.push(new Uint8Array(tail));
                    try { decCtx.close(); } catch (e1) {}
                    if (!mp3Parts.length) { resolve(null); return; }
                    resolve(new Blob(mp3Parts, { type: "audio/mpeg" }));
                  } catch (eStep) {
                    try { if (decCtx) decCtx.close(); } catch (e2s) {}
                    resolve(null);
                  }
                };
                setTimeout(stepEnc, 0);
              } catch (eEnc) {
                try { if (decCtx) decCtx.close(); } catch (e2) {}
                resolve(null);
              }
            }, function() {
              try { if (decCtx) decCtx.close(); } catch (e3) {}
              resolve(null);
            });
          } catch (eDc) {
            try { if (decCtx) decCtx.close(); } catch (e4) {}
            resolve(null);
          }
        };
        fr.onerror = function() { resolve(null); };
        fr.readAsArrayBuffer(blob);
      } catch (eTop) { resolve(null); }
    });
  }
  window.kcEncodeAudioBlobToMp3 = kcEncodeAudioBlobToMp3;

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
        var allSegs = (Array.isArray(ssState.recSegments) ? ssState.recSegments.slice() : []);
        ssState.recSegments = [];
        if (rawBlob && rawBlob.size > 400) allSegs.push(rawBlob);
        ssClearRecordingCheckpointIdb();
        if (!allSegs.length) { resolve(null); return; }
        ssMergeAudioBlobsToMp3(allSegs, dur).then(function(mergedRes) {
          resolve(mergedRes || (rawBlob ? { blob: rawBlob, mime: mime, durSec: dur } : null));
        }).catch(function() {
          resolve(rawBlob ? { blob: rawBlob, mime: mime, durSec: dur } : null);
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

