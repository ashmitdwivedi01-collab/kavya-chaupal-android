/* KAVYA CHAUPAL v1.0.0 — MODULE JS 02: CHAUPAL STUDIO PRO (10 GPU FRAMES, TELEPROMPTER, MULTI-GUEST & LIVE) */
(function() {
  "use strict";
  if (window.__KC_STUDIO_PRO_V1810__) return;
  window.__KC_STUDIO_PRO_V1810__ = true;
  window.KC_STUDIO_ULTRA_V16 = true;
  window.KC_STUDIO_ULTRA_VERSION = "1.0.0";

  var VIDEO_DB_NAME = "KavyaChaupalVideoDB";
  var VIDEO_STORE = "recordings";

  var STUDIO_SETUPS = [
    { id: "solo_poet",  label: "🎙️ एकल काव्य पाठ",      ori: "vertical",   layout: "solo",  frame: "royal_gold",    filter: "natural",      ring: false, fit: "fill" },
    { id: "ghazal",     label: "🌙 शब-ए-ग़ज़ल महफ़िल",    ori: "vertical",   layout: "solo",  frame: "mehfil_night",  filter: "warm_mehfil",  ring: true,  fit: "fill" },
    { id: "interview",  label: "🤝 साक्षात्कार (युगल)", ori: "horizontal", layout: "split", frame: "tv_news",       filter: "natural",      ring: false, fit: "fill" },
    { id: "sammelan",   label: "🏛️ कवि सम्मेलन (4)",   ori: "horizontal", layout: "grid",  frame: "kavi_sammelan", filter: "warm_mehfil",  ring: false, fit: "fill" },
    { id: "youtube_hd", label: "📺 YouTube 16:9",        ori: "horizontal", layout: "solo",  frame: "tv_news",       filter: "cinema_royal", ring: false, fit: "fill" },
    { id: "reels_pro",  label: "📱 रील / शॉर्ट्स",        ori: "vertical",   layout: "solo",  frame: "lotus_grace",   filter: "studio_hd",  ring: true,  fit: "fill" }
  ];

  var STUDIO_FRAMES = [
    { id: "royal_gold",    label: "🪔 भव्य स्वर्ण मंच", badge: "👑 काव्य चौपाल मंच" },
    { id: "deepotsav",     label: "🪔 दीपोत्सव महामंच",   badge: "🪔 दीपोत्सव काव्य संध्या" },
    { id: "tv_news",       label: "📺 टीवी ब्रॉडकास्ट",   badge: "📺 काव्य चौपाल LIVE TV" },
    { id: "kavi_sammelan", label: "🏛️ कवि सम्मेलन मंच",   badge: "🏛️ अखिल भारतीय कवि सम्मेलन" },
    { id: "manuscript",    label: "📜 स्वर्ण पांडुलिपि",  badge: "📜 साहित्यिक पांडुलिपि" },
    { id: "mehfil_night",  label: "🌙 शब-ए-ग़ज़ल",        badge: "🌙 शब-ए-ग़ज़ल महफ़िल" },
    { id: "lotus_grace",   label: "🪷 कमल साहित्य मंच",  badge: "🪷 काव्य चौपाल साहित्य" },
    { id: "tiranga_pride", label: "🇮🇳 राष्ट्र वंदना",    badge: "🇮🇳 राष्ट्र वंदना मंच" },
    { id: "cinema_bars",   label: "🎬 2.39:1 सिनेमास्कोप", badge: "" },
    { id: "clean",         label: "🎯 शुद्ध क्लियर",      badge: "" }
  ];

  var STUDIO_LAYOUTS = [
    { id: "solo",  label: "👤 एकल मंच" },
    { id: "split", label: "🤝 युगल (2)" },
    { id: "trio",  label: "🎭 त्रिवेणी (3)" },
    { id: "grid",  label: "🏛️ चौपाल (4)" },
    { id: "pip",   label: "🖼️ PiP इनसेट" }
  ];

  var STUDIO_FILTERS = [
    { id: "natural",      label: "📷 मूल स्टॉक कैमरा",        css: "none", beauty: 0.0 },
    { id: "studio_hd",    label: "✨ रील्स पोर्ट्रेट HD",       css: "contrast(1.04) saturate(1.06)", beauty: 0.30 },
    { id: "beauty_glow",  label: "🌸 सौम्य फेस-ग्लो",         css: "brightness(1.03) contrast(1.02) saturate(1.05)", beauty: 0.50 },
    { id: "soft_glam",    label: "✨ मखमली निखार",             css: "brightness(1.04) contrast(1.01) saturate(1.06) sepia(0.04)", beauty: 0.65 },
    { id: "warm_mehfil",  label: "🪔 स्वर्ण महफ़िल",          css: "brightness(1.02) contrast(1.04) saturate(1.10) sepia(0.08)", beauty: 0.25 },
    { id: "cinema_royal", label: "🎬 भव्य सिनेमा",            css: "contrast(1.08) saturate(1.10) sepia(0.04)", beauty: 0.20 },
    { id: "classic_bw",   label: "🎞️ क्लासिक B&W",            css: "grayscale(1) contrast(1.12)", beauty: 0.0 }
  ];

  var MUSIC_DB_NAME = "KavyaChaupalMusicDB";
  var MUSIC_STORE = "tracks";
  var STUDIO_MUSIC_MODES = [
    { id: "off", label: "🔇 संगीत बंद" }
  ];

  function safeEsc(s) {
    if (typeof esc === "function") return esc(s);
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeArg(s) {
    if (typeof arg === "function") return arg(s);
    return encodeURIComponent(String(s || "")).replace(/'/g, "%27");
  }
  function toast(m) {
    if (typeof showToast === "function") showToast(m);
  }
  function fmtSec(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    var mm = (m < 10 ? "0" : "") + m;
    var ss = (s < 10 ? "0" : "") + s;
    return h > 0 ? (h + ":" + mm + ":" + ss) : (mm + ":" + ss);
  }
  function genId(prefix) {
    return (prefix || "kcs") + "_" + Date.now() + "_" + Math.floor(1000 + Math.random() * 9000);
  }

  /* ---------------- 0. STRICT PORTRAIT APP LOCK (AUTO-ROTATE ONLY INSIDE STUDIO!) ---------------- */
  function setNativeAppOrientationMode(mode) {
    try {
      if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setMode === "function") {
        window.KCAndroidOrientation.setMode(mode);
      }
    } catch (e) {}
    try {
      if (screen.orientation) {
        if (mode === "portrait" && screen.orientation.lock) {
          screen.orientation.lock("portrait").catch(function() {});
        } else if (mode === "landscape" && screen.orientation.lock) {
          screen.orientation.lock("landscape").catch(function() {});
        } else if (mode === "sensor" && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      }
    } catch (e) {}
  }

  function isStudioCurrentlyVisible() {
    if (typeof state === "undefined" || !state) return false;
    return (state.activeTab === "manch" && state.manchSub === "studio");
  }

  function syncFullscreenChrome(isFs) {
    try {
      document.body.classList.toggle("kc-studio-fs-active", !!isFs);
      var bn = document.querySelector(".bottom-nav");
      if (bn) bn.style.display = isFs ? "none" : "";
    } catch (e) {}
  }

  function syncOrientationPolicyForCurrentScreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement || document.body.classList.contains("kc-vid-fs-open") || window.__KC_NATIVE_CUSTOM_FS_ACTIVE__) return;
    if (!isStudioCurrentlyVisible()) {
      if (window.chaupalStudioState && chaupalStudioState.liveFullscreen) {
        chaupalStudioState.liveFullscreen = false;
      }
      syncFullscreenChrome(false);
      setNativeAppOrientationMode("portrait");
      return;
    }
    var st = ensureStudioState();
    syncFullscreenChrome(!!st.liveFullscreen);

    // CLEAN, EXACT RULE:
    // - Vertical mode (9:16): STRICTLY PORTRAIT LOCKED (rotation is NEVER needed in vertical recording!)
    // - Horizontal mode (16:9): LANDSCAPE LOCKED (rotates phone screen sideways for true wide-angle horizontal!)
    if (st.orientation === "horizontal") {
      setNativeAppOrientationMode("landscape");
    } else {
      setNativeAppOrientationMode("portrait");
    }
  }
  window.kcSyncStudioOrientationPolicy = syncOrientationPolicyForCurrentScreen;

  setNativeAppOrientationMode("portrait");
  setTimeout(syncOrientationPolicyForCurrentScreen, 600);

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("switchTab:after", "studio_orientation_sync", function() {
      setTimeout(syncOrientationPolicyForCurrentScreen, 50);
    }, 20);
  }
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("setManchSub:after", "02_studio_orientation_sync", function() {
      setTimeout(syncOrientationPolicyForCurrentScreen, 50);
    }, 10);
  }

  var studioWakeLock = null;
  function acquireStudioWakeLock() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request && !studioWakeLock) {
        navigator.wakeLock.request("screen").then(function(wl) {
          studioWakeLock = wl;
          wl.addEventListener("release", function() { studioWakeLock = null; });
        }).catch(function() {});
      }
    } catch (e) {}
  }
  function releaseStudioWakeLock() {
    try {
      if (studioWakeLock) { studioWakeLock.release().catch(function() {}); studioWakeLock = null; }
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", function() {
    try {
      var stV = window.chaupalStudioState;
      if (!document.hidden && stV && (stV.isRecording || stV.isLiveOnApp)) {
        acquireStudioWakeLock();
        if (typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioCtx.state === "suspended") {
          mgAudioCtx.resume().catch(function() {});
        }
      }
    } catch (e) {}
  });

  /* ---------------- 1. OWNER & ADMIN COMPATIBILITY ---------------- */
  function getCurrentOwnerInfo() {
    var uid = "", email = "", name = "काव्य चौपाल कवि";
    try {
      if (typeof state !== "undefined" && state && state.currentUser) {
        uid = state.currentUser.uid || "";
        email = (state.currentUser.email || "").toLowerCase().trim();
        name = state.currentUser.displayName || name;
      }
      if (typeof getCurrentMemberIdentity === "function") {
        var me = getCurrentMemberIdentity();
        if (me) {
          if (me.name) name = me.name;
          if (me.email) email = me.email.toLowerCase().trim();
        }
      }
    } catch (e) {}
    return { uid: uid, email: email, name: name };
  }

  function isCurrentUserAdmin() {
    try {
      if (typeof state !== "undefined" && state) {
        if (state.adminUnlocked || state.isAdmin) return true;
        var owner = getCurrentOwnerInfo();
        if (owner.email && typeof MASTER_UNRESTRICTED_ADMIN_EMAIL !== "undefined" && owner.email === String(MASTER_UNRESTRICTED_ADMIN_EMAIL).toLowerCase().trim()) {
          return true;
        }
        if (owner.email && state.settings && state.settings.adminEmail && owner.email === state.settings.adminEmail.toLowerCase().trim()) {
          return true;
        }
        if (owner.email && Array.isArray(state.admins)) {
          var foundAdm = state.admins.some(function(a) {
            return a && a.ownerEmail && a.ownerEmail.toLowerCase().trim() === owner.email;
          });
          if (foundAdm) return true;
        }
      }
      if (owner.email && typeof window.isVerifiedAdminEmail === "function" && window.isVerifiedAdminEmail(owner.email)) return true;
      if (window.state && state.currentUser && state.currentUser.isAdmin) return true;
      if (typeof isAdmin === "function" && isAdmin()) return true;
    } catch (e) {}
    return false;
  }

  function canManageVideo(v) {
    if (!v) return false;
    if (isCurrentUserAdmin()) return true;
    var owner = getCurrentOwnerInfo();
    if (v.ownerUid && owner.uid && v.ownerUid === owner.uid) return true;
    if (v.ownerEmail && owner.email && v.ownerEmail.toLowerCase().trim() === owner.email) return true;
    if (v.isLocalBroadcasterOwned && !v.ownerUid && !v.ownerEmail) return true;
    return false;
  }
  window.isCurrentUserAdmin = isCurrentUserAdmin;
  window.canManageVideo = canManageVideo;

  

  

  /* ---------------- 2. COMPLETE STUDIO PRO v18.10 STATE ---------------- */
  function ensureStudioState() {
    var st = window.chaupalStudioState;
    if (!st || !st._v2100) {
      var owner = getCurrentOwnerInfo();
      st = {
        _v2100: true,
        subMode: "record",
        dockTab: "beauty",
        liveFrameSubTab: "filter",
        activeSetup: "solo_poet",
        orientation: "vertical",
        autoOrient: false,
        facingMode: "user",
        mirrorFront: true,
        fitMode: "fill",
        cleanFocus: false,
        liveStageDrawer: "",
        userZoom: 1.0,
        frameTheme: "royal_gold",
        burnFrameInVideo: true,
        showBrandLogo: (function(){ try { return localStorage.getItem("kc_studio_show_logo_v1") === "1"; } catch (e) { return false; } })(),
        layoutMode: "solo",
        spotlightId: "host",
        liveFullscreen: false,
        ringLight: false,
        showGrid: false,
        showLowerThird: true,
        cleanScreenHud: false,
        lowerThirdStyle: "royal",
        activeFilter: "natural", beautyLevel: 0, ringLightMode: "daylight",
        countdownSec: 3,
        qualityMode: "hd",
        nativeRecQuality: (function(){ try { return localStorage.getItem("kc_studio_native_rec_q_v1") || "auto_max"; } catch (e) { return "auto_max"; } })(),

        lowerThirdPoet: owner.name || "काव्य चौपाल कवि",
        lowerThirdCity: "लखनऊ",
        lowerThirdPoem: "स्वरचित काव्य पाठ",
        stagePoemId: "",
        stagePoemVisible: false,
        stagePoemTitle: "",
        stagePoemText: "",

        activeMusic: "off",
        musicVolume: 0.34,
        audioPreset: 0,
        antiGlare: true,
        portraitBokeh: 0,
        musicAutoDuck: true,
        voiceNoiseGate: true,
        customMusicName: "",

        showTeleprompter: false,
        tpMode: "stanza",
        tpStanzaIdx: 0,
        tpPoemLang: "हिन्दी",
        showCaptionBar: false,
        tpScrolling: false,
        tpSpeed: 0.6,
        tpFontSize: 17,
        teleprompterText: "साँझ की मैं देहरी पर प्राण देकर जा रहा था,\nरात्रि के सूने प्रहर में प्राण लेकर आ गये तुम।\n\nशब्द जहाँ संवाद बनें, और भाव जहाँ उत्सव…\nकाव्य चौपाल के सजीव मंच से आप सभी का हार्दिक अभिनंदन!",

        isCameraReady: false,
        camResLabel: "",
        camNaturalW: 0,
        camNaturalH: 0,
        micMuted: false,
        isRecording: false,
        isPaused: false,
        recElapsedSec: 0,
        lastRecordedBlob: null,
        lastRecordedUrl: "",
        lastRecordedMime: "video/webm",
        lastRecordedDur: 0,
        lastRecordedOri: "vertical",
        lastRecordedThumb: "",
        reviewOpen: false,

        isLiveOnApp: false,
        liveElapsedSec: 0,
        liveBroadcastId: "",
        liveTitle: "काव्य चौपाल — सजीव काव्य प्रसारण",
        liveSourceMode: "rtmp",
        liveStreamUrl: "",
        autoRecordLive: true,
        pendingEndChoice: false,
        viewerCount: 0,
        liveComments: [],

        guestRoomCode: "KC-LIVE-" + Math.floor(100000 + Math.random() * 900000),
        isGuestRoomOpen: false,
        guestPeers: {},
        joinedAsGuestRoom: "",
        guestJoinStatus: "",
        guestCamMuted: false,
        guestFullscreen: false,
        guestHostName: "संचालक",
        guestRoomMeta: null,
        guestMeshPeers: {},
        openStudioRooms: [],

        vidFilter: "all"
      };
      window.chaupalStudioState = st;
    }
    return st;
  }

  /* ---------------- 3. INDEXEDDB + CLOUD VIDEO STORAGE ---------------- */
  function openVideoDB() {
    return new Promise(function(resolve, reject) {
      if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
      var req = indexedDB.open(VIDEO_DB_NAME, 1);
      req.onupgradeneeded = function(e) {
        var idb = e.target.result;
        if (!idb.objectStoreNames.contains(VIDEO_STORE)) {
          idb.createObjectStore(VIDEO_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = function(e) { resolve(e.target.result); };
      req.onerror = function(e) { reject(e.target.error); };
    });
  }

  function saveVideoBlobToDB(id, blob) {
    if (!id || !blob) return Promise.resolve(false);
    return openVideoDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(VIDEO_STORE, "readwrite");
        tx.objectStore(VIDEO_STORE).put({ id: id, blob: blob, savedAt: Date.now() });
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      });
    }).catch(function() { return false; });
  }

  function getVideoBlobFromDB(id) {
    if (!id) return Promise.resolve(null);
    return openVideoDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(VIDEO_STORE, "readonly");
        var req = tx.objectStore(VIDEO_STORE).get(id);
        req.onsuccess = function() { resolve(req.result && req.result.blob ? req.result.blob : null); };
        req.onerror = function() { resolve(null); };
      });
    }).catch(function() { return null; });
  }

  function deleteVideoBlobFromDB(id) {
    if (!id) return Promise.resolve(false);
    return openVideoDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(VIDEO_STORE, "readwrite");
        tx.objectStore(VIDEO_STORE).delete(id);
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      });
    }).catch(function() { return false; });
  }

  function setUploadBanner(text, pct) {
    var box = document.getElementById("kcs16-upload-banner");
    var txt = document.getElementById("kcs16-upload-text");
    var fill = document.getElementById("kcs16-upload-fill");
    var rvBox = document.getElementById("kcs18-review-prog-wrap");
    var rvTxt = document.getElementById("kcs18-review-prog-txt");
    var rvFill = document.getElementById("kcs18-review-prog-fill");
    if (!text) {
      if (box) box.classList.remove("show");
      if (rvBox) rvBox.style.display = "none";
      return;
    }
    var wPct = (typeof pct === "number") ? (Math.max(4, Math.min(100, pct)) + "%") : "";
    if (box) {
      box.classList.add("show");
      if (txt) txt.textContent = text;
      if (fill && wPct) fill.style.width = wPct;
    }
    if (rvBox) {
      rvBox.style.display = "block";
      if (rvTxt) rvTxt.textContent = text;
      if (rvFill && wPct) rvFill.style.width = wPct;
    }
  }

  function blobToBase64Raw(blob) {
    return new Promise(function(resolve, reject) {
      var fr = new FileReader();
      fr.onload = function() {
        var r = String(fr.result || "");
        var bIdx = r.indexOf(";base64,");
        resolve(bIdx !== -1 ? r.slice(bIdx + 8) : (r.indexOf(",") !== -1 ? r.slice(r.lastIndexOf(",") + 1) : r));
      };
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
  }

  function base64ChunksToBlob(chunksArr, mime) {
    try {
      var full = chunksArr.join("").replace(/\s+/g, "");
      var bin = atob(full);
      var len = bin.length;
      var u8 = new Uint8Array(len);
      for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
      return new Blob([u8], { type: mime || "video/webm" });
    } catch (e) {
      return null;
    }
  }

  function uploadBlobToFirestoreChunks(recId, blob) {
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") {
      return Promise.reject(new Error("Firestore unavailable"));
    }
    if (blob.size > 26 * 1024 * 1024) {
      return Promise.reject(new Error("फ़ाइल 26 MB से बड़ी है — फ़ोन में सेव कर YouTube पर अपलोड करें"));
    }
    setUploadBanner("☁️ सभी फ़ोन के लिए वीडियो क्लाउड सिंक शुरू…", 8);
    return blobToBase64Raw(blob).then(function(b64) {
      var chunkSize = 540000;
      var total = Math.ceil(b64.length / chunkSize);
      var colRef = db.collection(ROOT_COL).doc("video_chunks").collection(recId);
      var chain = Promise.resolve();
      for (var i = 0; i < total; i++) {
        (function(idx) {
          var slice = b64.slice(idx * chunkSize, (idx + 1) * chunkSize);
          chain = chain.then(function() {
            setUploadBanner("☁️ क्लाउड सिंक (" + (idx + 1) + "/" + total + ")…", 10 + Math.round(((idx + 1) / total) * 84));
            return colRef.doc("c_" + String(idx).padStart(4, "0")).set({ i: idx, d: slice });
          });
        })(i);
      }
      return chain.then(function() {
        return colRef.doc("_meta").set({ total: total, mime: blob.type || "video/webm", size: blob.size, createdAt: Date.now() });
      }).then(function() {
        setUploadBanner("✓ क्लाउड सिंक पूर्ण!", 100);
        setTimeout(function() { setUploadBanner("", 0); }, 1600);
        return { mode: "firestore_chunks", totalChunks: total, mime: blob.type || "video/webm", size: blob.size };
      });
    });
  }

  function downloadVideoBlobFromFirestoreChunks(recId, fallbackMime) {
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return Promise.resolve(null);
    var colRef = db.collection(ROOT_COL).doc("video_chunks").collection(recId);
    return colRef.get().then(function(snap) {
      if (!snap || snap.empty) return null;
      var mime = fallbackMime || "video/webm";
      var pieces = [];
      snap.forEach(function(d) {
        var dt = d.data() || {};
        if (d.id === "_meta") { if (dt.mime) mime = dt.mime; return; }
        if (typeof dt.i === "number" && typeof dt.d === "string") pieces.push(dt);
      });
      if (!pieces.length) return null;
      pieces.sort(function(a, b) { return a.i - b.i; });
      return base64ChunksToBlob(pieces.map(function(p) { return p.d; }), mime);
    }).catch(function() { return null; });
  }

  function uploadVideoToCloudMultiLayer(recId, blob) {
    if (!blob) return Promise.resolve({ mode: "local" });
    var tryStorage = function() {
      // [v186 STORAGE LAZY-INIT ORDER]: Call kcEnsureFirebaseStorage() BEFORE checking !storage!
      var stg = (typeof storage !== "undefined" && storage)
        ? storage
        : (typeof window.kcEnsureFirebaseStorage === "function" ? window.kcEnsureFirebaseStorage() : null);
      if (stg && typeof storage !== "undefined") { try { storage = stg; } catch (eStA) {} }
      if (!stg) return Promise.reject(new Error("no_storage"));
      return new Promise(function(resolve, reject) {
        var ext = (blob.type || "").indexOf("mp4") !== -1 ? "mp4" : "webm";
        var ref = stg.ref().child("kavya_chaupal_videos/" + recId + "." + ext);
        var task = ref.put(blob, { contentType: blob.type || "video/webm" });
        var settled = false;
        var lastMovedBytes = -1;
        var guard = null;
        var armStallGuard = function() {
          if (guard) clearTimeout(guard);
          guard = setTimeout(function() {
            if (!settled) { settled = true; try { task.cancel(); } catch (e) {} reject(new Error("upload_stalled")); }
          }, 60000);
        };
        armStallGuard();
        task.on("state_changed", function(sp) {
          if (sp && sp.bytesTransferred > lastMovedBytes) {
            lastMovedBytes = sp.bytesTransferred;
            armStallGuard();
          }
          if (sp.totalBytes > 0) {
            var p = Math.round((sp.bytesTransferred / sp.totalBytes) * 95);
            setUploadBanner("☁️ HD क्लाउड अपलोड (" + p + "%)…", p);
          }
        }, function(err) {
          clearTimeout(guard);
          if (!settled) { settled = true; reject(err); }
        }, function() {
          clearTimeout(guard);
          ref.getDownloadURL().then(function(url) {
            if (!settled) {
              settled = true;
              setUploadBanner("✓ HD क्लाउड अपलोड पूर्ण!", 100);
              setTimeout(function() { setUploadBanner("", 0); }, 1500);
              resolve({ mode: "storage", url: url, mime: blob.type || "video/webm", size: blob.size });
            }
          }).catch(function(e) { if (!settled) { settled = true; reject(e); } });
        });
      });
    };
    var tryFreeVault = function() {
      if (typeof window.kcUploadToFreeMediaVault !== "function") return Promise.reject(new Error("no_vault"));
      var extV = (blob.type || "").indexOf("mp4") !== -1 ? "mp4" : "webm";
      return window.kcUploadToFreeMediaVault(blob, "kavya_chaupal/videos", recId + "." + extV, function(pct) {
        setUploadBanner("☁️ फ्री मल्टी-GB क्लाउड अपलोड (" + pct + "%)…", pct);
      }).then(function(res) {
        setUploadBanner("✓ HD वीडियो फ्री क्लाउड पर सेव हुआ!", 100);
        setTimeout(function() { setUploadBanner("", 0); }, 1500);
        return res;
      });
    };
    return tryFreeVault().catch(function() {
      return tryStorage();
    }).catch(function() {
      return uploadBlobToFirestoreChunks(recId, blob);
    }).catch(function(err) {
      setUploadBanner("", 0);
      return { mode: "local", error: err && err.message ? err.message : "" };
    });
  }

  function blobSliceToBase64(sliceBlob) {
    return new Promise(function(resolve, reject) {
      var fr = new FileReader();
      fr.onload = function() {
        var r = String(fr.result || "");
        var bIdx = r.indexOf(";base64,");
        resolve(bIdx !== -1 ? r.slice(bIdx + 8) : (r.indexOf(",") !== -1 ? r.slice(r.lastIndexOf(",") + 1) : r));
      };
      fr.onerror = reject;
      fr.readAsDataURL(sliceBlob);
    });
  }

  var _kcVideoSaveBusy = false;
  function triggerBlobDownload(blob, fileName, autoShareAfterSave) {
    if (!blob) { toast("⚠️ वीडियो डेटा उपलब्ध नहीं है"); return Promise.resolve(false); }
    if (_kcVideoSaveBusy) { toast("⏳ पिछला वीडियो सेव हो रहा है — कृपया प्रतीक्षा करें…"); return Promise.resolve(false); }
    // CRITICAL ANDROID MEDIASTORE FIX: ALWAYS strip `;codecs=...` so MediaStore indexes clean bare MIME (`video/mp4` / `video/webm`)!
    var rawMime = String(blob.type || "video/mp4");
    var bareMime = rawMime.split(";")[0].trim().toLowerCase();
    if (bareMime !== "video/mp4" && bareMime !== "video/webm") {
      bareMime = rawMime.indexOf("mp4") !== -1 ? "video/mp4" : "video/webm";
    }
    var ext = (bareMime === "video/mp4") ? "mp4" : "webm";
    var baseName = String(fileName || ("kavya_chaupal_" + Date.now())).replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[^a-zA-Z0-9._-]/g, "_");
    var safeName = baseName + "." + ext;

    // PATH 1: Native Android Chunked MediaStore Gallery Saver (Saves directly to Movies/KavyaChaupal!)
    if (window.KCAndroidMedia &&
        typeof window.KCAndroidMedia.beginVideoSave === "function" &&
        typeof window.KCAndroidMedia.appendVideoChunk === "function" &&
        typeof window.KCAndroidMedia.finishVideoSave === "function") {
      try {
        var initRes = String(window.KCAndroidMedia.beginVideoSave(safeName, bareMime) || "");
        if (initRes.indexOf("OK:") === 0) {
          var handle = initRes.slice(3);
          var chunkBytes = 256 * 1024; // 256KB safe JNI chunk (zero OOM even for 100MB+ videos!)
          var totalSize = blob.size;
          var offset = 0;
          toast("⏳ वीडियो फ़ोन की गैलरी में सेव हो रहा है…");
          setUploadBanner("⬇️ फ़ोन गैलरी में सेव हो रहा है (0%)…", 6);

          _kcVideoSaveBusy = true;
          var pumpNext = function() {
            if (offset >= totalSize) {
              var finRes = String(window.KCAndroidMedia.finishVideoSave(handle) || "");
              _kcVideoSaveBusy = false;
              setUploadBanner("", 0);
              if (finRes.indexOf("OK:") === 0) {
                var savedUri = finRes.slice(3);
                toast("✅ " + ext.toUpperCase() + " वीडियो गैलरी (Movies/KavyaChaupal) में सेव हो गया ✨");
                if (autoShareAfterSave && savedUri.indexOf("content://") === 0 && typeof window.KCAndroidMedia.shareMediaUri === "function") {
                  window.KCAndroidMedia.shareMediaUri(savedUri, bareMime, "काव्य चौपाल प्रस्तुति");
                }
                return Promise.resolve(true);
              }
              toast("⚠️ गैलरी सेव त्रुटि: " + finRes.slice(0, 50));
              return Promise.resolve(false);
            }
            var end = Math.min(totalSize, offset + chunkBytes);
            var slice = blob.slice(offset, end);
            return blobSliceToBase64(slice).then(function(b64) {
              var appRes = String(window.KCAndroidMedia.appendVideoChunk(handle, b64) || "");
              if (appRes.indexOf("OK") !== 0) {
                throw new Error(appRes || "chunk_write_failed");
              }
              offset = end;
              var pct = Math.min(98, Math.round((offset / Math.max(1, totalSize)) * 100));
              setUploadBanner("⬇️ फ़ोन गैलरी में सेव हो रहा है (" + pct + "%)…", pct);
              // Yield 16ms to Android UI thread between every 256KB chunk -> ZERO freeze / ZERO ANR even on 5-min videos!
              return new Promise(function(resY) { setTimeout(resY, 16); }).then(pumpNext);
            });
          };

          return pumpNext().catch(function(err) {
            _kcVideoSaveBusy = false;
            try { if (window.KCAndroidMedia.cancelVideoSave) window.KCAndroidMedia.cancelVideoSave(handle); } catch (e) {}
            setUploadBanner("", 0);
            toast("⚠️ सेव त्रुटि — कृपया ‘सीधे शेयर करें’ आज़माएँ (" + (err && err.message ? err.message.slice(0, 32) : "") + ")");
            return false;
          });
        }
      } catch (e) {}
    }

    // PATH 2: Android Capacitor WebView fallback -> Open Native Share/Save Sheet with real video File (NEVER fake download!)
    var isCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    if (isCap) {
      if (typeof File !== "undefined" && navigator.share) {
        try {
          var fObj = new File([blob], safeName, { type: bareMime });
          if (!navigator.canShare || navigator.canShare({ files: [fObj] })) {
            return navigator.share({
              files: [fObj],
              title: "काव्य चौपाल स्टूडियो वीडियो"
            }).then(function() {
              toast("✅ वीडियो साझा / सेव हो गया ✨");
              return true;
            }).catch(function(err) {
              if (err && err.name === "AbortError") return false;
              toast("ℹ️ सीधे गैलरी (Movies/KavyaChaupal) में सेव करने हेतु ऐप का नवीनतम संस्करण अपडेट करें।");
              return false;
            });
          }
        } catch (e) {}
      }
      toast("ℹ️ सीधे फ़ोन गैलरी में वीडियो सेव करने हेतु ऐप का नवीनतम संस्करण अपडेट करें (वीडियो ऐप में सुरक्षित है)।");
      return Promise.resolve(false);
    }

    // PATH 3: Standard Web / Desktop Browser Download
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = safeName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      try { document.body.removeChild(a); } catch (e) {}
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 2200);
    toast("⬇️ वीडियो डाउनलोड हो रहा है ✓");
    return Promise.resolve(true);
  }

  

  

  /* ---------------- 4. 100% REAL ACOUSTIC BUNDLED + MP3/M4A STUDIO MUSIC LIBRARY (ZERO ROBOTIC OSCILLATORS!) ---------------- */
  var studioRealAudioEl = null;
  var studioMusicLibrary = []; // Local persistent tracks from IndexedDB
  var studioCloudMusic = [];   // Official real acoustic MP3/WAV tracks uploaded by Admin via Firestore
  var studioMusicLoopOn = true;
  var activeMusicTrackId = "";

  // 9 Official Studio-Quality Real Acoustic Tracks bundled offline inside www/audio/ (0ms load, 0 quota!)
  var STUDIO_OFFICIAL_BUNDLED_MUSIC = [
    { id: "kc_dhun_literary",  name: "🪔 सारस्वत साहित्यिक वातावरण", mood: "गीत, कविता व काव्यपाठ",    url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/literary_atmosphere.m4a", isBundled: true },
    { id: "kc_dhun_chand",     name: "🌙 चाँद महफ़िल",               mood: "ग़ज़ल, शेर व संध्या गोष्ठी", url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/chand_mehfil.m4a",        isBundled: true },
    { id: "kc_dhun_bansuri1",  name: "🪈 गोधूलि बाँसुरी (भाग 1)",   mood: "प्रेम, संवेदना व गीत",      url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/twilight_bansuri_1.m4a",  isBundled: true },
    { id: "kc_dhun_bansuri2",  name: "🪈 गोधूलि बाँसुरी (भाग 2)",   mood: "मधुर आलाप व नवगीत",         url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/twilight_bansuri_2.m4a",  isBundled: true },
    { id: "kc_dhun_sitar",     name: "🌧️ सावन संध्या सितार",         mood: "विरह, स्मृति व शृंगार",     url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/rainy_evening_sitar.m4a", isBundled: true },
    { id: "kc_dhun_subah",     name: "🌅 सुबह का स्वर",              mood: "भक्ति, वंदना व प्रेरणा",     url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/subah_ka_swar.m4a",       isBundled: true },
    { id: "kc_dhun_kaal",      name: "⏳ काल की आवाज़",              mood: "चिन्तन, दर्शन व गम्भीर काव्य", url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/kaal_ki_awaaz.m4a",    isBundled: true },
    { id: "kc_dhun_veer1",     name: "🔥 वीर रस व ओज (भाग 1)",       mood: "राष्ट्रभक्ति, शौर्य व ललकार", url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/veer_ras_1.m4a",       isBundled: true },
    { id: "kc_dhun_veer2",     name: "🥁 वीर रस व ओज (भाग 2)",       mood: "रणभेरी, क्रान्ति व हुंकार",  url: "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/veer_ras_2.m4a",        isBundled: true }
  ];

  function openMusicDB() {
    return new Promise(function(resolve, reject) {
      if (!window.indexedDB) { reject(new Error("no_idb")); return; }
      var req = indexedDB.open(MUSIC_DB_NAME, 1);
      req.onupgradeneeded = function(ev) {
        var idb = ev.target.result;
        if (!idb.objectStoreNames.contains(MUSIC_STORE)) {
          idb.createObjectStore(MUSIC_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error); };
    });
  }

  function loadAllSavedMusicTracks() {
    return openMusicDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(MUSIC_STORE, "readonly");
        var req = tx.objectStore(MUSIC_STORE).getAll();
        req.onsuccess = function() {
          var arr = Array.isArray(req.result) ? req.result : [];
          arr.sort(function(a, b) { return Number(b.savedAt || 0) - Number(a.savedAt || 0); });
          studioMusicLibrary = arr;
          resolve(arr);
        };
        req.onerror = function() { resolve([]); };
      });
    }).catch(function() { return []; });
  }

  function saveLocalMusicTrackToDB(name, fileBlob) {
    var rec = {
      id: "trk_" + Date.now() + "_" + Math.floor(100 + Math.random() * 900),
      name: String(name || "काव्यपाठ धुन").replace(/\.[a-z0-9]{2,5}$/i, "").slice(0, 48),
      blob: fileBlob,
      mime: fileBlob.type || "audio/mpeg",
      savedAt: Date.now()
    };
    return openMusicDB().then(function(idb) {
      return new Promise(function(resolve, reject) {
        var tx = idb.transaction(MUSIC_STORE, "readwrite");
        tx.objectStore(MUSIC_STORE).put(rec);
        tx.oncomplete = function() { resolve(rec); };
        tx.onerror = function() { reject(tx.error); };
      });
    });
  }

  function deleteLocalMusicTrackFromDB(trackId) {
    return openMusicDB().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(MUSIC_STORE, "readwrite");
        tx.objectStore(MUSIC_STORE).delete(trackId);
        tx.oncomplete = function() { resolve(true); };
        tx.onerror = function() { resolve(false); };
      });
    }).catch(function() { return false; });
  }

  var _kcStudioMusicSyncedOnce = false;
  window.kcApplyEdgeStudioMusic = function(list) {
    try {
      _kcStudioMusicSyncedOnce = true;
      var raw = (Array.isArray(list) ? list : []).filter(function(x) { return x && x.url; });
      var sfxDocs = raw.filter(function(x) { return x.kind === "sfx" || String(x.id || "").indexOf("kc_sfx_") === 0; });
      if (sfxDocs.length) {
        if (typeof window.kcApplyCloudSwarSabhaSfx === "function") {
          try { window.kcApplyCloudSwarSabhaSfx(sfxDocs); } catch (eSfxC) {}
        } else {
          window.__KC_PENDING_CLOUD_SFX__ = sfxDocs;
        }
      }
      var arr = raw.filter(function(x) { return x.kind !== "sfx" && String(x.id || "").indexOf("kc_sfx_") !== 0; });
      arr.sort(function(a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
      studioCloudMusic = arr;
      var st = ensureStudioState();
      var dbEl = document.getElementById("kcs18-dock-body");
      if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
    } catch (e) {}
  };
  function syncCloudOfficialMusic(forceNow) {
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    if (!forceNow && (_kcStudioMusicSyncedOnce || studioCloudMusic.length)) return;
    _kcStudioMusicSyncedOnce = true;
    db.collection(ROOT_COL).doc("studio_music").collection("items").get().then(function(snap) {
      var raw = [];
      snap.forEach(function(d) {
        var o = Object.assign({ id: d.id }, d.data() || {});
        if (o && o.url) raw.push(o);
      });
      var sfxDocs = raw.filter(function(x) { return x.kind === "sfx" || String(x.id || "").indexOf("kc_sfx_") === 0; });
      if (sfxDocs.length && typeof window.kcApplyCloudSwarSabhaSfx === "function") {
        try { window.kcApplyCloudSwarSabhaSfx(sfxDocs); } catch (eSfxC2) {}
      }
      var arr = raw.filter(function(x) { return x.kind !== "sfx" && String(x.id || "").indexOf("kc_sfx_") !== 0; });
      arr.sort(function(a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
      if (arr.length) {
        studioCloudMusic = arr;
        var st = ensureStudioState();
        var dbEl = document.getElementById("kcs18-dock-body");
        if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
        syncLiveStageDrawerInPlace();
      }
    }).catch(function() {});
  }
  window.kcSyncOfficialStudioMusicNow = syncCloudOfficialMusic;

  window.kcGetAllRealMusicTracks = function() {
    var bnd = STUDIO_OFFICIAL_BUNDLED_MUSIC.map(function(t) { return { id: t.id, name: t.name, mood: t.mood, url: t.url, isBundled: true, isCloud: false }; });
    var cld = (studioCloudMusic || []).map(function(t) { return { id: t.id, name: t.name || "आधिकारिक मंच धुन", mood: "क्लाउड आधिकारिक धुन", url: t.url, isBundled: false, isCloud: true }; });
    var loc = (studioMusicLibrary || []).map(function(t) { return { id: t.id, name: t.name || "निजी MP3 धुन", mood: "आपकी सहेजी गई धुन", isBundled: false, isCloud: false }; });
    return bnd.concat(cld).concat(loc);
  };
  function kcNotifyRealMusicStateChanged() {
    try { if (typeof window.kcOnSwarSabhaMusicStateChanged === "function") window.kcOnSwarSabhaMusicStateChanged(); } catch (e) {}
    try {
      var stM = ensureStudioState();
      var dbM = document.getElementById("kcs18-dock-body");
      if (dbM && stM.dockTab === "audio") dbM.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace();
    } catch (e2) {}
  }

  window.kcGetRealMusicAudioElement = function() { return studioRealAudioEl; };
  window.kcGetActiveRealMusicId = function() {
    if (!activeMusicTrackId) return "";
    if (!studioRealAudioEl) return "";
    return (!studioRealAudioEl.paused || studioRealAudioEl._kcLoadingPlay) ? activeMusicTrackId : "";
  };
  window.kcPlayRealMusicById = function(id) { playRealMusicTrackById(id); };
  window.kcPlaySyncedMusicByMeta = function(meta) {
    if (!meta || !meta.playing) { stopAmbientMusic(); return; }
    var st = ensureStudioState();
    var targetVol = Math.max(0.02, Math.min(0.60, Number(meta.volume || 0.22)));
    var tid = String(meta.trackId || "").trim();
    var tUrl = String(meta.trackUrl || "").trim();
    var known = tid ? (STUDIO_OFFICIAL_BUNDLED_MUSIC.find(function(x) { return x && x.id === tid; }) || studioCloudMusic.find(function(x) { return x && x.id === tid; })) : null;
    if (!tUrl && known && known.url) tUrl = known.url;
    if (!tUrl || !/^https?:\/\//i.test(tUrl)) {
      if (tid) playRealMusicTrackById(tid);
      return;
    }
    var el = ensureRealAudioEl();
    var samePlaying = (el.getAttribute("data-kc-src") === tUrl && !el.paused);
    el.loop = true;
    el.volume = targetVol;
    if (samePlaying) {
      activeMusicTrackId = tid || activeMusicTrackId;
      st.activeMusic = activeMusicTrackId;
      st.customMusicName = meta.trackName || (known && known.name) || "महफ़िल धुन";
      return;
    }
    try { el.pause(); } catch (eP) {}
    el.crossOrigin = "anonymous";
    if (el.getAttribute("data-kc-src") !== tUrl) {
      el.setAttribute("data-kc-src", tUrl);
      el.src = tUrl;
      try { el.load(); } catch (eLd) {}
    }
    el._kcLoadingPlay = true;
    activeMusicTrackId = tid || "room_synced_music";
    st.activeMusic = activeMusicTrackId;
    st.customMusicName = meta.trackName || (known && known.name) || "महफ़िल धुन";
    kcNotifyRealMusicStateChanged();
    var trySeek = function() {
      try {
        if (meta.startedAt && el.duration && isFinite(el.duration) && el.duration > 5) {
          var elapsed = Math.max(0, (Date.now() - Number(meta.startedAt)) / 1000);
          el.currentTime = elapsed % el.duration;
        }
      } catch (eSk) {}
    };
    if (el.readyState >= 1) trySeek();
    else el.addEventListener("loadedmetadata", function _onLm() { el.removeEventListener("loadedmetadata", _onLm); trySeek(); });
    el.play().then(function() {
      el._kcLoadingPlay = false;
      window.__kcRoomMusicNeedsUnlock = false;
      kcNotifyRealMusicStateChanged();
      if (typeof window.kcTapBgMusicIntoSwarSabhaRec === "function") window.kcTapBgMusicIntoSwarSabhaRec(el);
    }).catch(function() {
      el._kcLoadingPlay = false;
      window.__kcRoomMusicNeedsUnlock = true;
      // [v224 LISTENER MUSIC AUTOPLAY PROMPT]: Surface 1-tap unlock bar if Swar-Sabha room is open so Listener hears music immediately!
      try {
        if (window.__KC_SS_ACTIVE_ROOM_ID__) {
          var ssBar = document.getElementById("ss24-autoplay-bar");
          if (ssBar) ssBar.classList.add("show");
        }
      } catch (eSb) {}
    });
  };
  window.kcStopRealMusicNow = function() { stopAmbientMusic(); };
  window.kcSetRealMusicVolume = function(v) {
    var st = ensureStudioState();
    st.musicVolume = Math.max(0.02, Math.min(0.60, parseFloat(v) || 0.18));
    if (studioRealAudioEl) studioRealAudioEl.volume = st.musicVolume;
    var pct = Math.round(st.musicVolume * 100) + "%";
    var lbl = document.getElementById("kcs18-mus-vol-pct");
    if (lbl) lbl.textContent = pct;
    var ssLbl = document.getElementById("ss-mus-vol-pct");
    if (ssLbl) ssLbl.textContent = pct;
  };

  function ensureRealAudioEl() {
    if (!studioRealAudioEl) {
      studioRealAudioEl = new Audio();
      studioRealAudioEl.crossOrigin = "anonymous";
      studioRealAudioEl.preload = "auto";
      studioRealAudioEl.loop = true;
      studioRealAudioEl.addEventListener("play", function() {
        studioRealAudioEl._kcLoadingPlay = false;
        kcNotifyRealMusicStateChanged();
      });
      studioRealAudioEl.addEventListener("pause", function() {
        studioRealAudioEl._kcLoadingPlay = false;
        kcNotifyRealMusicStateChanged();
      });
      studioRealAudioEl.addEventListener("ended", function() {
        studioRealAudioEl._kcLoadingPlay = false;
        if (!studioRealAudioEl.loop) {
          activeMusicTrackId = "";
          ensureStudioState().activeMusic = "off";
        }
        kcNotifyRealMusicStateChanged();
      });
    }
    return studioRealAudioEl;
  }

  function stopAmbientMusic() {
    activeMusicTrackId = "";
    var st = ensureStudioState();
    st.activeMusic = "off";
    if (studioRealAudioEl) {
      studioRealAudioEl._kcLoadingPlay = false;
      try { studioRealAudioEl.pause(); studioRealAudioEl.currentTime = 0; } catch (e) {}
    }
    kcNotifyRealMusicStateChanged();
  }

  function playRealMusicTrackById(trackId) {
    var st = ensureStudioState();
    if (!trackId || trackId === "off") {
      stopAmbientMusic();
      return;
    }
    var bndRec = STUDIO_OFFICIAL_BUNDLED_MUSIC.find(function(x) { return x && x.id === trackId; });
    var locRec = studioMusicLibrary.find(function(x) { return x && x.id === trackId; });
    var cldRec = studioCloudMusic.find(function(x) { return x && x.id === trackId; });
    var target = bndRec || locRec || cldRec;
    if (!target) {
      toast("यह संगीत ट्रैक उपलब्ध नहीं है");
      return;
    }

    var el = ensureRealAudioEl();
    try { el.pause(); } catch (e) {}
    if (el._kcObjUrl) {
      try { URL.revokeObjectURL(el._kcObjUrl); } catch (e) {}
      el._kcObjUrl = "";
    }

    var nextSrc = "";
    if (bndRec && bndRec.url) {
      el.crossOrigin = "anonymous";
      nextSrc = bndRec.url;
    } else if (locRec && locRec.blob) {
      el.removeAttribute("crossorigin");
      nextSrc = URL.createObjectURL(locRec.blob);
      el._kcObjUrl = nextSrc;
    } else if (cldRec && cldRec.url) {
      el.crossOrigin = "anonymous";
      nextSrc = cldRec.url;
    }

    if (el.getAttribute("data-kc-src") === nextSrc && el.readyState >= 1) {
      try { el.currentTime = 0; } catch (eCt) {}
    } else {
      el.setAttribute("data-kc-src", nextSrc);
      el.src = nextSrc;
      try { el.load(); } catch (eLd) {}
    }

    el.loop = !!studioMusicLoopOn;
    el.volume = Math.max(0.02, Math.min(0.60, Number(st.musicVolume || 0.18)));
    el._kcLoadingPlay = true;
    activeMusicTrackId = trackId;
    st.activeMusic = trackId;
    st.customMusicName = target.name || "काव्यपाठ धुन";
    kcNotifyRealMusicStateChanged();

    el.play().then(function() {
      el._kcLoadingPlay = false;
      if (mgAudioCtx && (st.isRecording || st.isLiveOnApp)) {
        try { syncMultiGuestAudioSources(); } catch (eSm) {}
      }
      if (typeof window.kcTapBgMusicIntoSwarSabhaRec === "function") {
        try { window.kcTapBgMusicIntoSwarSabhaRec(el); } catch (eSsM) {}
      }
      kcNotifyRealMusicStateChanged();
      toast("🎵 असली संगीत चालू: " + (target.name || "धुन") + " ✓");
    }).catch(function() {
      el._kcLoadingPlay = false;
      activeMusicTrackId = "";
      st.activeMusic = "off";
      kcNotifyRealMusicStateChanged();
      toast("⚠️ ऑडियो चलाने में त्रुटि — कृपया पुनः टैप करें");
    });
  }

  function startAmbientMusic(modeOrId) {
    if (!modeOrId || modeOrId === "off") {
      stopAmbientMusic();
      return;
    }
    playRealMusicTrackById(modeOrId);
  }

  window.kcs16LoadCustomMusic = function(input) {
    var f = input && input.files && input.files[0];
    if (!f) return;
    if (f.size > 35 * 1024 * 1024) {
      toast("⚠️ कृपया 35 MB से छोटी MP3/WAV/M4A फ़ाइल चुनें");
      return;
    }
    saveLocalMusicTrackToDB(f.name, f).then(function(savedRec) {
      return loadAllSavedMusicTracks().then(function() {
        playRealMusicTrackById(savedRec.id);
        var st = ensureStudioState();
        var dbEl = document.getElementById("kcs18-dock-body");
        if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
        toast("✅ असली MP3 धुन स्थायी रूप से लाइब्रेरी में सेव हुई: " + savedRec.name);
      });
    }).catch(function() {
      // Fallback temporary playback if IndexedDB quota is full
      var el = ensureRealAudioEl();
      if (el._kcObjUrl) { try { URL.revokeObjectURL(el._kcObjUrl); } catch (e) {} el._kcObjUrl = ""; }
      var tmpMu = URL.createObjectURL(f);
      el._kcObjUrl = tmpMu;
      el.src = tmpMu;
      el.loop = !!studioMusicLoopOn;
      el.volume = Math.max(0.05, Math.min(1.0, Number(ensureStudioState().musicVolume || 0.35)));
      el.play().catch(function() {});
      ensureStudioState().activeMusic = "temp";
      ensureStudioState().customMusicName = f.name;
      toast("🎵 असली MP3 धुन चालू: " + f.name);
    });
  };

  window.kcs16DeleteMusicTrack = function(trackId) {
    trackId = window.kcSafeDec(trackId || "");
    if (!trackId) return;
    if (activeMusicTrackId === trackId) stopAmbientMusic();
    deleteLocalMusicTrackFromDB(trackId).then(function() {
      return loadAllSavedMusicTracks();
    }).then(function() {
      var st = ensureStudioState();
      var dbEl = document.getElementById("kcs18-dock-body");
      if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
      toast("🗑️ संगीत ट्रैक हटाया गया");
    });
  };

  window.kcs16AddCloudMusicLink = function() {
    var nEl = document.getElementById("kcs18-cloud-mus-name");
    var uEl = document.getElementById("kcs18-cloud-mus-url");
    var nm = nEl ? nEl.value.trim() : "";
    var u = uEl ? uEl.value.trim() : "";
    if (!nm || !u || u.indexOf("http") !== 0) {
      toast("कृपया धुन का नाम और सीधा https://... MP3 लिंक दर्ज करें");
      return;
    }
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") {
      toast("इंटरनेट कनेक्शन आवश्यक है");
      return;
    }
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var id = "cmus_" + Date.now();
    var newRec = { id: id, name: nm, url: u, createdAt: Date.now() };
    db.collection(ROOT_COL).doc("studio_music").collection("items").doc(id).set(newRec).then(function() {
      studioCloudMusic = [newRec].concat((studioCloudMusic || []).filter(function(x) { return x && x.id !== id; }));
      if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("studio_music", "", newRec);
      if (nEl) nEl.value = "";
      if (uEl) uEl.value = "";
      var st = ensureStudioState();
      var dbEl = document.getElementById("kcs18-dock-body");
      if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
      toast("✅ आधिकारिक MP3 धुन सभी कवियों के लिए जुड़ गई ✨");
    }).catch(function() { toast("⚠️ क्लाउड सेव त्रुटि"); });
  };

  window.kcs16AdminUploadCloudMusicFile = function(input) {
    var f = input && input.files && input.files[0];
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) { toast("⚠️ कृपया 25 MB से छोटी MP3/WAV/M4A फ़ाइल चुनें"); return; }
    if (typeof window.kcUploadToFreeMediaVault !== "function") { toast("⚠️ क्लाउड मीडिया वॉल्ट उपलब्ध नहीं है"); return; }
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") { toast("इंटरनेट कनेक्शन आवश्यक है"); return; }
    var nameInp = document.getElementById("kcs18-cloud-mus-name");
    var customNm = nameInp ? nameInp.value.trim() : "";
    var cleanNm = (customNm || String(f.name || "काव्य मंच धुन").replace(/\.[a-z0-9]{2,5}$/i, "")).slice(0, 52);
    toast("⏳ आधिकारिक MP3 धुन क्लाउड पर अपलोड हो रही है (सभी कवियों के लिए)…");
    var extM = (String(f.name || "").match(/\.([a-z0-9]{2,5})$/i) || ["", "mp3"])[1].toLowerCase();
    window.kcUploadToFreeMediaVault(f, "kavya_chaupal/music", "dhun_" + Date.now() + "." + extM).then(function(r) {
      if (!r || !r.url) throw new Error("upload_failed");
      var id = "cmus_" + Date.now();
      var newRec = { id: id, name: cleanNm, url: r.url, mime: f.type || "audio/mpeg", createdAt: Date.now() };
      return db.collection(ROOT_COL).doc("studio_music").collection("items").doc(id).set(newRec).then(function() {
        studioCloudMusic = [newRec].concat((studioCloudMusic || []).filter(function(x) { return x && x.id !== id; }));
        if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("studio_music", "", newRec);
        if (nameInp) nameInp.value = "";
        try { input.value = ""; } catch (e) {}
        var st = ensureStudioState();
        var dbEl = document.getElementById("kcs18-dock-body");
        if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
        syncLiveStageDrawerInPlace();
        toast("✅ आधिकारिक MP3 धुन अपलोड हो गई — अब सभी कवियों को तुरंत दिखेगी ✨");
      });
    }).catch(function(err) {
      try { input.value = ""; } catch (e) {}
      toast("⚠️ क्लाउड अपलोड विफल — कृपया सेटिंग्स में R2 या Cloudinary चालू जाँचें या सीधा MP3 लिंक डालें");
    });
  };

  window.kcs16DeleteCloudMusicTrack = function(trackId) {
    var cleanId = window.kcSafeDec(trackId || "");
    if (!cleanId || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    if (typeof window.kcConfirmAction === "function" && !window.__kcBypassMusCfm) { window.kcConfirmAction("🗑️ धुन हटाएँ", "क्या आप इस आधिकारिक धुन को स्थायी रूप से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", function() { window.__kcBypassMusCfm = true; try { window.kcs16DeleteCloudMusicTrack(trackId); } finally { window.__kcBypassMusCfm = false; } }); return; }
    if (activeMusicTrackId === cleanId) stopAmbientMusic();
    var _usedCloudDelMus = (typeof window.cloudDeleteDoc === "function");
    var delMusP = _usedCloudDelMus
      ? window.cloudDeleteDoc("studio_music", cleanId).then(function(okD) { if (okD === false) throw new Error("delete_failed"); })
      : db.collection(ROOT_COL).doc("studio_music").collection("items").doc(cleanId).delete();
    delMusP.then(function() {
      studioCloudMusic = (studioCloudMusic || []).filter(function(x) { return x && x.id !== cleanId; });
      if (!_usedCloudDelMus && typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("studio_music", cleanId);
      var st = ensureStudioState();
      var dbEl = document.getElementById("kcs18-dock-body");
      if (dbEl && st.dockTab === "audio") dbEl.innerHTML = buildDockBodyHTML();
      toast("🗑️ आधिकारिक धुन हटाई गई");
    }).catch(function() { toast("⚠️ हटाने में त्रुटि"); });
  };

  // Expose real music player to Reader (`🎶 महफ़िल धुन`) so ZERO robotic audio exists anywhere in the app!
  window.kcPlayOrStopRealLibraryMusicForReader = function() {
    if (studioRealAudioEl && !studioRealAudioEl.paused) {
      stopAmbientMusic();
      return { playing: false, name: "" };
    }
    var first = STUDIO_OFFICIAL_BUNDLED_MUSIC[0] || studioCloudMusic[0] || studioMusicLibrary[0] || null;
    if (first) {
      playRealMusicTrackById(first.id);
      return { playing: true, name: first.name || "सारस्वत साहित्यिक वातावरण" };
    }
    return { playing: false, needsUpload: true };
  };

  // Load saved local & cloud real MP3 library on boot
  loadAllSavedMusicTracks();
  // [v128 ZERO-BOOT-READ]: studio_music arrives at 0 Firestore reads via Edge /catalog/extra (on-demand sync in Studio/Music drawer only!)

/* ---------------- 5. ZERO-FREEZE NATIVE HARDWARE CAMERA, ANTI-ZOOM & RECORDING ENGINE ---------------- */
  var hostCamStream = null;
  var studioRecorder = null;
  var recChunks = [];
  var recTimerInt = null;
  var recStartMs = 0;
  var recAccumulatedMs = 0;
  var recStopCallback = null;
  var countdownTimer = null;
  var countdownCancelCb = null;

  var vuAudioCtx = null;
  var vuAnalyser = null;
  var vuData = null;
  var vuTimerInt = null;

  var viewerClientUnsubs = [];
  var viewerClientPc = null;
  var viewerClientPeerRef = null;
  var viewerActiveBroadcastId = "";
  var viewerLiveIceQueue = [];
  var hostLivePeers = {};
  var hostLiveIceQueues = {};
  var hostLiveIceUnsubs = {};
  var hostLiveDiscTimers = {};
  var hostLiveUnsubs = [];
  var liveTimerInt = null;
  var liveHeartbeatInt = null;
  var liveStartMs = 0;
  var liveRelayInt = null;
  var hostGuestRoomUnsub = null;
  var guestClientPc = null;
  var guestClientIceQueue = [];
  var guestClientUnsubs = [];
  var guestClientReturnStream = null;
  var guestClientId = "";

  function getStudioIceConfig() {
    if (typeof getRtcIceConfig === "function") return getRtcIceConfig();
    return {
      iceServers: [
        { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
        { urls: "stun:stun.cloudflare.com:3478" },
        {
          urls: ["turn:openrelay.metered.ca:80", "turn:openrelay.metered.ca:443", "turn:openrelay.metered.ca:443?transport=tcp"],
          username: "openrelayproject",
          credential: "openrelayproject"
        }
      ],
      iceCandidatePoolSize: 1
    };
  }

  function optimizeSdpForUltraSmooth(sdp, audioBps) {
    if (!sdp) return sdp;
    try {
      var bps = audioBps || 36000;
      return String(sdp).replace(/(a=fmtp:\d+ .*minptime=\d+)/g, "$1;useinbandfec=1;maxaveragebitrate=" + bps);
    } catch (e) { return sdp; }
  }

  function spawnFloatingDaad(label) {
    var stage = document.getElementById("kcs18-stage");
    if (!stage) return;
    var el = document.createElement("div");
    el.textContent = label || "👏 वाह!";
    el.style.cssText =
      "position:absolute;bottom:76px;left:" + (18 + Math.floor(Math.random() * 60)) + "%;z-index:15;" +
      "color:#FEF08A;font-size:17px;font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,0.85);" +
      "pointer-events:none;transition:transform 1.8s ease-out, opacity 1.8s ease-out;transform:translateY(0);opacity:1;";
    stage.appendChild(el);
    requestAnimationFrame(function() { el.style.transform = "translateY(-190px)"; el.style.opacity = "0"; });
    setTimeout(function() { try { el.remove(); } catch (e) {} }, 1850);
  }

  var vuCurrentLevel = 0;
  var vuLastActiveMs = 0;
  var vuTimeData = null;

  function updateVuPillVisuals(stateKind, ratio) {
    var pill = document.getElementById("kcs18-vu-pill");
    var fill = document.getElementById("kcs18-vu-fill");
    var lbl = document.getElementById("kcs18-vu-lbl");
    var chkFill = document.getElementById("kcs18-chk-vu-fill");
    var safeR = Math.max(0.05, Math.min(1, Number(ratio || 0.05)));
    if (fill) fill.style.transform = "scaleX(" + safeR.toFixed(2) + ")";
    if (chkFill) chkFill.style.transform = "scaleX(" + safeR.toFixed(2) + ")";
    if (pill) {
      pill.classList.toggle("vu-muted", stateKind === "muted");
      pill.classList.toggle("vu-err", stateKind === "err");
      pill.classList.toggle("vu-live", stateKind === "live");
    }
    if (lbl) {
      if (stateKind === "muted") lbl.textContent = "म्यूट";
      else if (stateKind === "err") lbl.textContent = "नो माइक";
      else if (safeR > 0.24) lbl.textContent = "लाइव";
      else lbl.textContent = "OK";
    }
  }

  function stopMicVuMeter() {
    if (vuTimerInt) { clearInterval(vuTimerInt); vuTimerInt = null; }
    if (vuAudioCtx) { try { vuAudioCtx.close(); } catch (e) {} vuAudioCtx = null; vuAnalyser = null; vuData = null; vuTimeData = null; }
    vuCurrentLevel = 0;
    updateVuPillVisuals("err", 0.05);
  }

  function startLightweightMicVu(stream) {
    stopMicVuMeter();
    // [Zero-Freeze Stop Fix] NEVER create a 2nd AudioContext when mgAudioCtx already holds the hardware mic track!
    if (typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioCtx.state !== "closed") return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      var aTr = (stream && stream.getAudioTracks) ? stream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; }) : null;
      if (!AC || !aTr) {
        updateVuPillVisuals("err", 0.05);
        return;
      }
      vuAudioCtx = new AC();
      if (vuAudioCtx.state === "suspended") vuAudioCtx.resume().catch(function() {});
      var src = vuAudioCtx.createMediaStreamSource(new MediaStream([aTr]));
      vuAnalyser = vuAudioCtx.createAnalyser();
      vuAnalyser.fftSize = 256;
      vuAnalyser.smoothingTimeConstant = 0.65;
      src.connect(vuAnalyser);
      vuData = new Uint8Array(vuAnalyser.frequencyBinCount);
      vuTimeData = new Uint8Array(vuAnalyser.fftSize);
      if (vuTimerInt) clearInterval(vuTimerInt);
      vuTimerInt = setInterval(function() {
        var stNow = ensureStudioState();
        // [Zero-Freeze Single-AudioContext] When mgAudioCtx is active during recording, mgDuckTimer updates VU bar directly!
        if (stNow.isRecording && typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioSources && mgAudioSources.__host__) return;
        var liveTr = kcGetLiveHostMicTrack();
        if (!liveTr) {
          vuCurrentLevel = 0;
          updateVuPillVisuals("err", 0.05);
          return;
        }
        if (stNow.micMuted || !liveTr.enabled) {
          vuCurrentLevel = 0;
          updateVuPillVisuals("muted", 0.05);
          return;
        }
        if (liveTr.muted) {
          vuCurrentLevel = 0;
          updateVuPillVisuals("err", 0.05);
          return;
        }
        if (vuAudioCtx && vuAudioCtx.state === "suspended") vuAudioCtx.resume().catch(function() {});
        if (!vuAnalyser || !vuTimeData) return;
        vuAnalyser.getByteTimeDomainData(vuTimeData);
        var sqSum = 0;
        for (var i = 0; i < vuTimeData.length; i++) {
          var vNorm = (vuTimeData[i] - 128) / 128;
          sqSum += vNorm * vNorm;
        }
        var rms = Math.sqrt(sqSum / vuTimeData.length);
        var ratio = Math.min(1, Math.max(0.08, rms * 5.2));
        vuCurrentLevel = ratio;
        if (rms > 0.004) vuLastActiveMs = Date.now();
        updateVuPillVisuals("live", ratio);
      }, 180);
    } catch (e) {}
  }

  window.kcCloseMicCheckSheet = function() {
    var ex = document.getElementById("kcs18-mic-check-ov");
    if (ex) ex.remove();
  };

  function kcShowPreRecMicCheckSheet(reasonCode, skipCountdown) {
    window.kcCloseMicCheckSheet();
    var ov = document.createElement("div");
    ov.id = "kcs18-mic-check-ov";
    ov.onclick = function(ev) { if (ev.target === ov) window.kcCloseMicCheckSheet(); };
    var isMutedCase = (reasonCode === "muted");
    var titleTxt = isMutedCase ? "🔇 माइक अभी बंद (Mute) है!" : "⚠️ माइक्रोफ़ोन सिग्नल जाँच चेतावनी";
    var bodyTxt = isMutedCase
      ? "रिकॉर्डिंग शुरू करने से पहले ध्यान दें: आपका माइक म्यूट है। बिना अनम्यूट किए वीडियो में आपकी आवाज़ रिकॉर्ड नहीं होगी।"
      : "माइक्रोफ़ोन से लाइव ऑडियो ट्रैक सक्रिय नहीं मिला (या किसी अन्य कॉल/ऐप ने माइक रोक रखा है)। कृपया नीचे से माइक पुनः जाँचें।";
    ov.innerHTML =
      '<div class="kcs18-mic-chk-card">' +
        '<div style="font-size:16px; font-weight:900; color:#FEF08A; margin-bottom:6px;">' + titleTxt + '</div>' +
        '<div style="font-size:12.5px; color:#FFF9EC; line-height:1.55; margin-bottom:10px;">' + bodyTxt + '</div>' +
        '<div style="display:flex; align-items:center; gap:8px; padding:8px 10px; border-radius:10px; background:rgba(255,255,255,0.08); border:1px solid rgba(247,220,139,0.4); margin-bottom:12px;">' +
          '<span style="font-size:12px; font-weight:800; color:#FDE047;">🎙️ लाइव सिग्नल:</span>' +
          '<span class="kcs18-vu-bar" style="flex:1; height:10px;"><span id="kcs18-chk-vu-fill" style="display:block;width:100%;height:100%;background:linear-gradient(90deg,#4ADE80,#FACC15,#EF4444);transform-origin:left center;transform:scaleX(0.06);transition:transform 0.08s linear;"></span></span>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:7px;">' +
          (isMutedCase
            ? '<button type="button" class="action-btn gold" style="width:100%;" onclick="kcUnmuteAndStartStudioRec(' + (skipCountdown ? 'true' : 'false') + ')">🎙️ माइक चालू कर रिकॉर्डिंग शुरू करें</button>'
            : '<button type="button" class="action-btn gold" style="width:100%;" onclick="kcRetryMicAndStartStudioRec(' + (skipCountdown ? 'true' : 'false') + ')">🔄 माइक पुनः जाँचें व रिकॉर्डिंग शुरू करें</button>') +
          '<button type="button" class="action-btn" style="width:100%; border-color:rgba(247,220,139,0.5); color:#FFF9EC;" onclick="kcForceRecWithoutMicCheck(' + (skipCountdown ? 'true' : 'false') + ')">🔇 बिना आवाज़ के ही रिकॉर्ड करें</button>' +
          '<button type="button" class="sm-btn" style="width:100%; color:#FCA5A5; border-color:#FCA5A5;" onclick="kcCloseMicCheckSheet()">रद्द करें</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
  }

  window.kcUnmuteAndStartStudioRec = function(skipCountdown) {
    window.kcCloseMicCheckSheet();
    var st = ensureStudioState();
    st.micMuted = false;
    if (hostCamStream) hostCamStream.getAudioTracks().forEach(function(t) { if (t.readyState === "live") t.enabled = true; });
    syncMultiGuestAudioSources();
    syncStageHudInPlace();
    beginHardwareRecording(!!skipCountdown, true);
  };
  window.kcRetryMicAndStartStudioRec = function(skipCountdown) {
    window.kcCloseMicCheckSheet();
    beginHardwareRecording(!!skipCountdown, false);
  };
  window.kcForceRecWithoutMicCheck = function(skipCountdown) {
    window.kcCloseMicCheckSheet();
    beginHardwareRecording(!!skipCountdown, true);
  };
  window.kcTapStudioVuPill = function() {
    var st = ensureStudioState();
    if (st.micMuted) {
      window.kcs16Action("toggleMic");
      return;
    }
    if (vuAudioCtx && vuAudioCtx.state === "suspended") vuAudioCtx.resume().catch(function() {});
    var tr = kcGetLiveHostMicTrack();
    if (!tr || tr.muted) {
      toast("⚠️ माइक सिग्नल बंद है — नया माइक जोड़ा जा रहा है…");
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function(aSt) {
          if (hostCamStream && aSt && aSt.getAudioTracks().length) {
            hostCamStream.getAudioTracks().forEach(function(ot) { if (ot.readyState !== "live") { try { hostCamStream.removeTrack(ot); } catch (e) {} } });
            aSt.getAudioTracks().forEach(function(nt) { hostCamStream.addTrack(nt); });
            startLightweightMicVu(hostCamStream);
            syncMultiGuestAudioSources();
            toast("🎙️ माइक-ऑडियो पुनः जुड़ गया — अब बोलकर मीटर जाँचें ✓");
          }
        }).catch(function() { toast("⚠️ माइक्रोफ़ोन अनुमति जाँचें"); });
      }
      return;
    }
    toast("🎙️ माइक सिग्नल सक्रिय है (" + Math.round(vuCurrentLevel * 100) + "%) — बोलने पर हरा मीटर हिलेगा ✓");
  };

  function getActiveFilterCss() {
    var st = ensureStudioState();
    var f = STUDIO_FILTERS.find(function(x) { return x.id === st.activeFilter; }) || STUDIO_FILTERS[0];
    var parts = [];
    if (f && f.css && f.css !== "none") parts.push(f.css);
    var bLvl = (typeof st.beautyLevel === "number") ? st.beautyLevel : 0;
    if (bLvl > 0 && st.activeFilter !== "classic_bw") {
      var bf = Math.max(0, Math.min(1, bLvl / 100));
      // Real visible cosmetic Soft-Beauty curve: brightens & warms complexion while softening harsh pore contrast!
      var br = (1 + bf * 0.14).toFixed(3);
      var ct = (1 - bf * 0.08).toFixed(3);
      var sa = (1 + bf * 0.14).toFixed(3);
      var sp = (bf * 0.045).toFixed(3);
      parts.push("brightness(" + br + ") contrast(" + ct + ") saturate(" + sa + ") sepia(" + sp + ")");
    }
    if (st.antiGlare !== false && st.activeFilter !== "classic_bw") parts.push("contrast(1.09) saturate(1.08)");
    if (st.ringLight) parts.push("brightness(1.10) contrast(1.03)");
    return parts.length ? parts.join(" ") : "none";
  }

  function applyVideoElementVisuals() {
    var st = ensureStudioState();
    var vEl = document.getElementById("kcs18-live-video");
    var tile = vEl ? vEl.parentNode : null;
    if (!vEl) return;

    var mir = (st.facingMode === "user" && st.mirrorFront) ? -1 : 1;
    var zUser = Math.max(1.0, Math.min(2.2, Number(st.userZoom || 1.0)));
    var isSolo = (st.layoutMode === "solo" && Object.keys(st.guestPeers || {}).length === 0);
    var mode = st.fitMode || "fill";
    var useContain = isSolo && (mode === "wide");
    var isBalanced = isSolo && (mode === "balanced");
    // [v186 REAL BALANCED FIT MODE]: Subtle 1.08x safe portrait framing centered on upper face/shoulders (distinct from fill & wide!)
    var effScale = isBalanced ? Math.min(2.35, zUser * 1.08) : zUser;

    if (tile) {
      tile.classList.toggle("smart-wide-framed", useContain);
      tile.classList.toggle("balanced-framed", isBalanced);
    }
    vEl.style.objectFit = useContain ? "contain" : "cover";
    vEl.style.objectPosition = isBalanced ? "center 22%" : "center center";
    vEl.style.transform = "scaleX(" + mir + ") scale(" + effScale.toFixed(2) + ") translateZ(0)";
    vEl.style.filter = getActiveFilterCss();
    // [v287 WEB STUDIO LIVE BOKEH PREVIEW CUE]: Subtle optical vignette + badge so user immediately sees Bokeh state on preview!
    if (tile) {
      var bkLvl = Number(st.portraitBokeh || 0);
      var vig = tile.querySelector(".kc-bokeh-vig-cue");
      if (bkLvl > 0 && st.isCameraReady) {
        if (!vig) {
          vig = document.createElement("div");
          vig.className = "kc-bokeh-vig-cue";
          vig.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:1;transition:opacity 0.2s ease;";
          tile.appendChild(vig);
        }
        vig.style.background = bkLvl >= 2
          ? "radial-gradient(ellipse 46% 52% at 50% 46%, rgba(0,0,0,0) 48%, rgba(12,4,8,0.52) 100%)"
          : "radial-gradient(ellipse 52% 58% at 50% 46%, rgba(0,0,0,0) 54%, rgba(12,4,8,0.32) 100%)";
        vig.style.opacity = "1";
      } else if (vig) {
        vig.style.opacity = "0";
      }
    }
  }

  function bindStreamsToStageGrid() {
    var st = ensureStudioState();
    var vEl = document.getElementById("kcs18-live-video");
    var ph = document.getElementById("kcs18-cam-placeholder");
    if (vEl) {
      if (hostCamStream) {
        if (vEl.srcObject !== hostCamStream) vEl.srcObject = hostCamStream;
        vEl.muted = true;
        vEl.defaultMuted = true;
        vEl.playsInline = true;
        vEl.onloadedmetadata = function() {
          st.camNaturalW = vEl.videoWidth || 0;
          st.camNaturalH = vEl.videoHeight || 0;
          if (st.camNaturalW && st.camNaturalH) {
            st.camResLabel = st.camNaturalW + "×" + st.camNaturalH + " • 30fps";
          }
          applyVideoElementVisuals();
          syncStageHudInPlace();
        };
        vEl.play().catch(function() {});
        applyVideoElementVisuals();
        if (ph) ph.style.display = "none";
      } else if (ph) {
        ph.style.display = "flex";
      }
    }

    Object.keys(st.guestPeers || {}).forEach(function(gid) {
      var gp = st.guestPeers[gid];
      if (!gp || !gp.stream) return;
      var gv = document.getElementById("kcs18-guest-vid-" + gid);
      if (gv) {
        if (gv.srcObject !== gp.stream) gv.srcObject = gp.stream;
        gv.muted = !!gp.muted;
        gv.playsInline = true;
        gv.play().catch(function() {});
      }
    });
  }

  var _lastCamStartMs = 0;
  var _camStartInFlight = false;
  var _camStartPromise = null;

  function getUserMediaWithTimeout(constraints, ms) {
    return new Promise(function(resolve, reject) {
      var settled = false;
      var tId = setTimeout(function() {
        if (!settled) { settled = true; reject(new Error("camera_timeout")); }
      }, ms || 5000);
      navigator.mediaDevices.getUserMedia(constraints).then(function(s) {
        clearTimeout(tId);
        if (!settled) { settled = true; resolve(s); }
        else { try { s.getTracks().forEach(function(tr) { tr.stop(); }); } catch (e) {} }
      }).catch(function(err) {
        clearTimeout(tId);
        if (!settled) { settled = true; reject(err); }
      });
    });
  }

  function startStudioCamera(silent) {
    var st = ensureStudioState();
    // [v157 CAM-INFLIGHT FIX]: Return actual opening promise instead of resolving prematurely to null!
    if (_camStartInFlight && _camStartPromise) return _camStartPromise;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("⚠️ इस डिवाइस/WebView में कैमरा API उपलब्ध नहीं है");
      return Promise.reject(new Error("no_media"));
    }

    _camStartInFlight = true;
    _lastCamStartMs = Date.now();

    // Instant visual feedback on button so tap NEVER feels dead
    var startBtn = document.querySelector("#kcs18-hud-bottom .kcs18-shutter-btn.is-gold");
    if (startBtn) { startBtn.textContent = "⏳ कैमरा खुल रहा है…"; startBtn.disabled = true; }
    if (!silent) toast("🎥 कैमरा शुरू हो रहा है…");

    var isHoriz = (st.orientation === "horizontal");
    var isSd = (st.qualityMode === "sd");
    var isHd = (st.qualityMode === "hd");
    var facing = st.facingMode || "user";
    var _isMultiLiveNow = !!(st.isGuestRoomOpen || st.joinedAsGuestRoom || (st.isLiveOnApp && Object.keys(st.guestPeers || {}).length > 0));
    // [Broadcast Clean-Voice Fix] Keep echoCancellation/AGC OFF in Solo mode (so Android NEVER crushes voice when music plays),
    // while enabling noiseSuppression: true to kill steady hiss/fan/static (सरसराहट) right at the mic!
    var audCfg = _isMultiLiveNow
      ? { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
      : { echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 };

    // ANDROID WEBVIEW ZERO-ZOOM FULL-SENSOR CONSTRAINTS:
    // On Android Camera2, passing aspectRatio: 9/16 or width < height forces software center-crop (2.5x-3x zoom!).
    // Requesting native uncropped 4:3 sensor (width >= height, NO aspectRatio lock) delivers true wide-angle full-FOV portrait!
    var tgtW = isHoriz ? (isHd ? 1920 : (isSd ? 854 : 1280)) : (isHd ? 1920 : (isSd ? 640 : 1280));
    var tgtH = isHoriz ? (isHd ? 1080 : (isSd ? 480 : 720)) : (isHd ? 1080 : (isSd ? 480 : 720));

    var attempts = [
      { video: { facingMode: { ideal: facing }, width: { ideal: tgtW }, height: { ideal: tgtH }, frameRate: { ideal: 30, max: 30 } }, audio: audCfg },
      { video: { facingMode: { ideal: facing }, width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: audCfg },
      { video: { facingMode: { ideal: facing } }, audio: audCfg },
      { video: { facingMode: facing }, audio: true },
      { video: true, audio: true },
      { video: true, audio: false }
    ];

    if (hostCamStream) {
      try { hostCamStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      hostCamStream = null;
    }

    var tryIdx = 0;
    var runAttempt = function() {
      var curC = attempts[tryIdx];
      var tMs = (tryIdx < 2) ? 2000 : 3200;
      return getUserMediaWithTimeout(curC, tMs).catch(function(err) {
        if (err && err.name === "NotAllowedError") throw err;
        tryIdx += 1;
        if (tryIdx >= attempts.length) throw err;
        return runAttempt();
      });
    };

    _camStartPromise = runAttempt().then(function(stream) {
      _camStartInFlight = false;
      _camStartPromise = null;
      _lastCamStartMs = Date.now();
      hostCamStream = stream;
      if (st.micMuted) stream.getAudioTracks().forEach(function(t) { t.enabled = false; });
      st.isCameraReady = true;
      var vt = stream.getVideoTracks()[0];
      // Explicitly reset hardware optical/digital zoom to minimum wide-angle (1.0x) if supported
      try {
        if (vt && typeof vt.getCapabilities === "function" && typeof vt.applyConstraints === "function") {
          var caps = vt.getCapabilities() || {};
          if (caps.zoom && typeof caps.zoom.min === "number") {
            vt.applyConstraints({ advanced: [{ zoom: caps.zoom.min }] }).catch(function() {});
          }
        }
      } catch (eZoom) {}
      var s = (vt && vt.getSettings) ? vt.getSettings() : {};
      st.camNaturalW = s.width || 0;
      st.camNaturalH = s.height || 0;
      st.camResLabel = (s.width && s.height)
        ? (s.width + "×" + s.height + (s.frameRate ? (" • " + Math.round(s.frameRate) + "fps") : ""))
        : (isHoriz ? "16:9 HD" : "9:16 HD");

      bindStreamsToStageGrid();
      syncStageHudInPlace();
      try {
        if (typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioCtx.state !== "closed") {
          if (mgAudioCtx.state === "suspended") mgAudioCtx.resume().catch(function() {});
          syncMultiGuestAudioSources();
        } else {
          startLightweightMicVu(stream);
        }
      } catch (e) {}
      try { syncOrientationPolicyForCurrentScreen(); } catch (e) {}
      if (!silent) {
        var noAud = !stream.getAudioTracks().length;
        toast(noAud ? "🎥 कैमरा खुला (माइक व्यस्त था — वीडियो सक्रिय) ✓" : ("🎥 हार्डवेयर HD कैमरा तैयार (" + st.camResLabel + ") ✓"));
      }
      return stream;
    }).catch(function(err) {
      _camStartInFlight = false;
      _camStartPromise = null;
      st.isCameraReady = false;
      if (startBtn) { startBtn.textContent = "🎥 अल्ट्रा-HD कैमरा शुरू करें"; startBtn.disabled = false; }
      var eName = String((err && err.name) || (err && err.message) || "");
      if (!silent) {
        if (/NotAllowed|Permission/i.test(eName)) {
          toast("⚠️ कैमरा अनुमति बंद है: फ़ोन Settings → Apps → काव्य चौपाल → Permissions में Camera व Mic Allow करें।");
        } else {
          toast("⚠️ कैमरा शुरू नहीं हो सका (" + (eName.slice(0, 40) || "पुनः प्रयास करें") + ")");
        }
      }
      syncStageHudInPlace();
      throw err;
    });
    return _camStartPromise;
  }

  function cancelStudioCountdown() {
    if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
    var ovC = document.getElementById("kcs18-countdown");
    if (ovC) ovC.classList.remove("show");
    var cbC = countdownCancelCb;
    countdownCancelCb = null;
    if (typeof cbC === "function") { try { cbC(); } catch (eCc0) {} }
  }

  function stopStudioCamera() {
    if (_studioBokehBuf) { _studioBokehBuf.width = 1; _studioBokehBuf.height = 1; _studioBokehBuf = null; }
    if (_studioSharpBuf) { _studioSharpBuf.width = 1; _studioSharpBuf.height = 1; _studioSharpBuf = null; }
    cancelStudioCountdown();
    stopMicVuMeter();
    stopAmbientMusic();
    if (hostCamStream) {
      try { hostCamStream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
      hostCamStream = null;
    }
    var st = ensureStudioState();
    st.isCameraReady = false;
    if (!st.isRecording && !st.isLiveOnApp) stopMultiGuestMixer(true);
    if (!st.isGuestRoomOpen && !st.joinedAsGuestRoom) kcExitStudioGuestCallAudio();
    bindStreamsToStageGrid();
  }

  function captureVideoSnapshotDataUrl(maxW) {
    try {
      var st = ensureStudioState();
      var isH = (st.orientation === "horizontal");
      var w = Math.min(maxW || 540, isH ? 960 : 540);
      var h = isH ? Math.round(w * 9 / 16) : Math.round(w * 16 / 9);
      var vEl = document.getElementById("kcs18-live-video");
      if (!vEl || vEl.readyState < 2 || !vEl.videoWidth || !vEl.videoHeight) return "";
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      // Reuse active compositor canvas when live/recording so we NEVER thrash mgOverlayCanvas size cache!
      if (mgCanvas && mgTimerInt && mgCanvas.width > 0 && mgCanvas.height > 0) {
        ctx.drawImage(mgCanvas, 0, 0, w, h);
      } else {
        drawCoverRectSafe(ctx, vEl, 0, 0, w, h, (st.facingMode === "user" && st.mirrorFront), "");
        if ((st.burnFrameInVideo !== false && ((st.frameTheme && st.frameTheme !== "clean") || st.showLowerThird)) || (st.showBrandLogo && !st.cleanScreenHud) || (st.showCaptionBar && !st.cleanScreenHud)) {
          var ovC = ensureCachedBroadcastOverlay(w, h, st);
          if (ovC) ctx.drawImage(ovC, 0, 0);
        }
      }
      return c.toDataURL("image/jpeg", 0.84);
    } catch (e) { return ""; }
  }

  function pickFastHardwareMime() {
    if (typeof MediaRecorder === "undefined") return "";
    // PRIORITY #1: Standard MP4 (H.264 + AAC) -> 100% playable in Mi/Android Gallery, WhatsApp, Instagram & YouTube!
    var list = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.4D401E,mp4a.40.2",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4;codecs=h264,aac",
      "video/mp4",
      "video/webm;codecs=h264,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];
    for (var i = 0; i < list.length; i++) {
      try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return "";
  }

  function runCountdown(sec, onDone, onCancel) {
    var n = Number(sec || 0);
    if (n <= 0) { onDone(); return; }
    var ov = document.getElementById("kcs18-countdown");
    var numEl = document.getElementById("kcs18-count-num");
    if (!ov || !numEl) { onDone(); return; }
    if (countdownTimer) clearInterval(countdownTimer);
    countdownCancelCb = (typeof onCancel === "function") ? onCancel : null;
    ov.classList.add("show");
    numEl.textContent = String(n);
    countdownTimer = setInterval(function() {
      n -= 1;
      if (n <= 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        countdownCancelCb = null;
        ov.classList.remove("show");
        onDone();
      } else {
        numEl.textContent = String(n);
      }
    }, 900);
  }

  var recTotalBytes = 0;
  var recLastChunkMs = 0;

  function beginHardwareRecording(skipCountdown, bypassMicPrompt) {
    var st = ensureStudioState();
    if (st.isRecording || countdownTimer) return;

    // [Phase-3 Mandatory Pre-Recording Mic Check]
    if (!bypassMicPrompt && st.micMuted) {
      kcShowPreRecMicCheckSheet("muted", !!skipCountdown);
      return;
    }
    // [v271 GESTURE-SYNCHRONOUS AUDIO UNLOCK]: If BG music or guests are active, ensure & resume mgAudioCtx inside the direct click gesture BEFORE 3s countdown!
    try {
      var _needMixOnTap = !!(Object.keys(st.guestPeers || {}).length > 0 || (studioRealAudioEl && !studioRealAudioEl.paused && typeof studioRealAudioEl.captureStream === "function"));
      if (_needMixOnTap && !mgAudioCtx) {
        var _ACtap = window.AudioContext || window.webkitAudioContext;
        if (_ACtap) {
          mgAudioCtx = new _ACtap();
          mgAudioDest = mgAudioCtx.createMediaStreamDestination();
        }
      }
      if (typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioCtx.state === "suspended") {
        mgAudioCtx.resume().catch(function() {});
      }
    } catch (eUnlA) {}

    var ensureReadyThenRecord = function() {
      var prep = (st.isCameraReady && hostCamStream && hostCamStream.active) ? Promise.resolve(hostCamStream) : startStudioCamera(true);
      prep.then(function() {
        // Prune any dead/ended audio tracks FIRST so index 0 is ALWAYS a live mic track!
        if (hostCamStream) {
          hostCamStream.getAudioTracks().forEach(function(t) {
            if (t.readyState !== "live") { try { hostCamStream.removeTrack(t); } catch (eRm) {} }
          });
        }
        var hasLiveMic = !!(hostCamStream && hostCamStream.getAudioTracks().some(function(t) { return t.readyState === "live"; }));
        if (hasLiveMic || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return hostCamStream;
        var _recMulti = !!(st.isLiveOnApp && Object.keys(st.guestPeers || {}).length > 0);
        return navigator.mediaDevices.getUserMedia({ audio: _recMulti ? { echoCancellation: true, noiseSuppression: true, autoGainControl: true } : { echoCancellation: false, noiseSuppression: true, autoGainControl: false } })
          .then(function(aSt) {
            if (hostCamStream && aSt && aSt.getAudioTracks().length) {
              aSt.getAudioTracks().forEach(function(tr) { hostCamStream.addTrack(tr); });
              try { startLightweightMicVu(hostCamStream); } catch (eVu) {}
            }
            return hostCamStream;
          }).catch(function() { return hostCamStream; });
      }).then(function() {
        var liveMic = kcGetLiveHostMicTrack();
        if (!bypassMicPrompt && (!liveMic || liveMic.muted)) {
          kcShowPreRecMicCheckSheet("no_mic", !!skipCountdown);
          return Promise.reject(new Error("__MIC_CHECK_PAUSED__"));
        }
        try {
          if (hostCamStream) hostCamStream.getAudioTracks().forEach(function(t) { if (t.readyState === "live") t.enabled = !st.micMuted; });
          if (vuAudioCtx && vuAudioCtx.state === "suspended") vuAudioCtx.resume().catch(function() {});
        } catch (eAud) {}
        var resP = (typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioCtx.state === "suspended")
          ? mgAudioCtx.resume().catch(function() {}) : Promise.resolve();
        return resP;
      }).then(function() {
        var startActualRecorder = function() {
          // [Zero-Freeze Single-AudioContext] Close secondary VU AudioContext before starting MediaRecorder so Android NEVER deadlocks two AudioContexts on the same mic!
          stopMicVuMeter();
          var stream = getActiveBroadcastOutputStream();
          if (!stream || !stream.getVideoTracks().length) {
            try { if (hostCamStream) startLightweightMicVu(hostCamStream); } catch (eV0) {}
            toast("कैमरा स्ट्रीम उपलब्ध नहीं है");
            return;
          }
          // [v144 STUDIO <-> SWAR-SABHA MIC ISOLATION]: Pause live Swar-Sabha ONLY once camera/mic stream is verified & recording starts!
          if (window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
            window._kcStudioPausedSwarSabha = true;
            window.kcPauseSwarSabhaForInAppCall(true);
          }
          // [v269 ZERO-MIC-CONTENTION]: Never re-open vuAudioCtx while MediaRecorder records direct mic (prevents Android WebView silent audio!)
          var mime = pickFastHardwareMime();
          // Mobile-optimal crisp HD bitrates -> lean hardware MediaCodec pipeline with ZERO freeze!
          var bps = (st.qualityMode === "sd") ? 950000 : ((st.qualityMode === "hd") ? 1850000 : 1350000);
          var aBps = 128000;
          var opts = { videoBitsPerSecond: bps, audioBitsPerSecond: aBps };
          if (mime) opts.mimeType = mime;

          recChunks = [];
          recTotalBytes = 0;
          recLastChunkMs = Date.now();
          try { studioRecorder = new MediaRecorder(stream, opts); }
          catch (e1) {
            try { studioRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
            catch (e2) { studioRecorder = new MediaRecorder(stream); }
          }

          st.lastRecordedMime = (studioRecorder && studioRecorder.mimeType) || mime || "video/webm";
          st.lastRecordedOri = st.orientation;
          st.lastRecordedThumb = "";

          var finalized = false;
          var finalizeRecordedBlob = function(fromErr) {
            if (finalized) return;
            finalized = true;
            if (recStopWatchdog) { clearTimeout(recStopWatchdog); recStopWatchdog = null; }
            activeFinalizeFn = null;
            if (recTimerInt) { clearInterval(recTimerInt); recTimerInt = null; }
            var totalMs = recAccumulatedMs + (st.isPaused ? 0 : (Date.now() - recStartMs));
            var durSec = Math.max(1, Math.round(totalMs / 1000));
            st.isRecording = false;
            st.isPaused = false;
            st.tpScrolling = false;
            st.liveStageDrawer = "";
            // Pause background music cleanly & restore user volume so review/next playback is NEVER stuck at 5%!
            try {
              if (studioRealAudioEl) {
                if (!studioRealAudioEl.paused) studioRealAudioEl.pause();
                studioRealAudioEl.volume = Math.max(0.02, Math.min(0.60, Number(st.musicVolume || 0.18)));
              }
            } catch (eMp) {}
            if (!st.isLiveOnApp) {
              stopMultiGuestMixer(false);
              // Suspend persistent mgAudioCtx during review (ZERO dual-AudioContext deadlock with vuAudioCtx!)
              if (mgAudioCtx && mgAudioCtx.state === "running") {
                try { mgAudioCtx.suspend().catch(function() {}); } catch (eSusp) {}
              }
              releaseStudioWakeLock();
              if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
                window._kcStudioPausedSwarSabha = false;
                setTimeout(function() { window.kcPauseSwarSabhaForInAppCall(false); }, 220);
              }
            }
            // Only start lightweight VU if mgAudioCtx is NOT present
            if (!mgAudioCtx && hostCamStream && hostCamStream.active) {
              try { startLightweightMicVu(hostCamStream); } catch (eVr) {}
            }
            st.recElapsedSec = 0;

            var rawMime = String(st.lastRecordedMime || "video/mp4");
            var bareMime = rawMime.split(";")[0].trim().toLowerCase() || "video/mp4";
            st.lastRecordedMime = bareMime;
            var blob = new Blob(recChunks, { type: bareMime });
            recChunks = [];
            recTotalBytes = 0;
            if (blob.size < 512) {
              syncStageHudInPlace();
              syncTpInPlace();
              syncLiveStageDrawerInPlace();
              toast("⚠️ रिकॉर्डिंग डेटा खाली रह गया — कृपया पुनः प्रयास करें");
              return;
            }
            var finishWithFinalBlob = function(finalBlob) {
              var useBlob = finalBlob || blob;
              if (st.lastRecordedUrl) { try { URL.revokeObjectURL(st.lastRecordedUrl); } catch (e) {} }
              st.lastRecordedBlob = useBlob;
              st.lastRecordedUrl = URL.createObjectURL(useBlob);
              st.lastRecordedDur = durSec;

              // Update stage HUD, teleprompter & drawers IN-PLACE (NEVER destroy/rebuild #kcs18-live-video DOM on Stop!)
              if (st.liveFullscreen) {
                st.liveFullscreen = false;
                st.cleanFocus = false;
                syncFullscreenChrome(false);
                var stgEl = document.getElementById("kcs18-stage");
                if (stgEl) { stgEl.classList.remove("stage-fullscreen", "focus-clean"); }
              }
              syncOrientationPolicyForCurrentScreen();
              syncStageHudInPlace();
              syncTpInPlace();
              syncLiveStageDrawerInPlace();

              var cb = recStopCallback;
              recStopCallback = null;
              if (typeof cb === "function") cb(useBlob, durSec);
              else {
                st.reviewOpen = true;
                // Yield 120ms so Android MediaCodec finishes flushing cleanly before opening top-layer Review Overlay -> ZERO FREEZE!
                var fmtTag = bareMime.indexOf("mp4") !== -1 ? "MP4 HD" : "WEBM HD";
                var szStr = (useBlob.size / (1024 * 1024)).toFixed(1);
                setTimeout(function() {
                  openStudioReviewOverlay();
                  toast((fromErr ? "🛡️ वीडियो सुरक्षित बचाया गया — " : "🎬 ") + fmtTag + " तैयार (" + fmtSec(durSec) + " • " + szStr + " MB) ✓");
                }, 120);
              }
            };
            if (bareMime.indexOf("webm") !== -1 && typeof window.kcFinalizeWebmBlob === "function") {
              window.kcFinalizeWebmBlob(blob, Math.max(1000, durSec * 1000)).then(finishWithFinalBlob).catch(function() { finishWithFinalBlob(blob); });
            } else {
              finishWithFinalBlob(blob);
            }
          };
          activeFinalizeFn = finalizeRecordedBlob;

          studioRecorder.ondataavailable = function(ev) {
            if (ev && ev.data && ev.data.size > 0) {
              recChunks.push(ev.data);
              recTotalBytes += ev.data.size;
              recLastChunkMs = Date.now();
            }
          };
          studioRecorder.onerror = function() {
            if (recChunks.length > 0) finalizeRecordedBlob(true);
            else {
              if (recStopWatchdog) { clearTimeout(recStopWatchdog); recStopWatchdog = null; }
              activeFinalizeFn = null;
              if (recTimerInt) { clearInterval(recTimerInt); recTimerInt = null; }
              st.isRecording = false;
              st.isPaused = false;
              if (!mgAudioCtx && hostCamStream && hostCamStream.active) { try { startLightweightMicVu(hostCamStream); } catch (eVe) {} }
              syncStageHudInPlace();
              toast("⚠️ रिकॉर्डर बाधित हुआ — कृपया पुनः प्रयास करें");
            }
          };
          studioRecorder.onstop = function() { finalizeRecordedBlob(false); };

          // 3000ms incremental timeslice (NO forced synchronous muxer flush stalls, NO Camera FGS/PiP lockup!)
          try { studioRecorder.start(3000); } catch (eStart) { studioRecorder.start(); }
          st.isRecording = true;
          st.isPaused = false;
          st.reviewOpen = false;
          recAccumulatedMs = 0;
          recStartMs = Date.now();
          st.recElapsedSec = 0;

          if (recTimerInt) clearInterval(recTimerInt);
          recTimerInt = setInterval(function() {
            if (!st.isRecording || st.isPaused) return;
            st.recElapsedSec = Math.floor((recAccumulatedMs + (Date.now() - recStartMs)) / 1000);
            var mbStr = recTotalBytes > 0 ? (" • " + (recTotalBytes / (1024 * 1024)).toFixed(1) + "MB") : "";
            var txtEl = document.getElementById("kcs18-status-text");
            if (txtEl) txtEl.textContent = "REC • " + fmtSec(st.recElapsedSec) + mbStr;
          }, 1000);

          acquireStudioWakeLock();
          syncOrientationPolicyForCurrentScreen();
          syncStageHudInPlace();
          toast(st.micMuted ? "⏺️ रिकॉर्डिंग शुरू (माइक म्यूट)" : "🎙️ माइक-ऑडियो सत्यापित ✓ • HD रिकॉर्डिंग शुरू!");
        };

        if (skipCountdown) startActualRecorder();
        else runCountdown(st.countdownSec, startActualRecorder);
      }).catch(function(err) {
        if (err && err.message === "__MIC_CHECK_PAUSED__") return;
      });
    };

    ensureReadyThenRecord();
  }

  function pauseResumeRecording() {
    var st = ensureStudioState();
    if (!studioRecorder || !st.isRecording) return;
    try {
      if (!st.isPaused && studioRecorder.state === "recording") {
        studioRecorder.pause();
        recAccumulatedMs += (Date.now() - recStartMs);
        st.isPaused = true;
        toast("⏸️ रिकॉर्डिंग रुकी");
      } else if (st.isPaused && studioRecorder.state === "paused") {
        studioRecorder.resume();
        recStartMs = Date.now();
        st.isPaused = false;
        toast("▶️ रिकॉर्डिंग जारी");
      }
      syncStageHudInPlace();
    } catch (e) { toast("इस डिवाइस पर पॉज़ समर्थित नहीं है"); }
  }

  var recStopWatchdog = null;
  var activeFinalizeFn = null;

  function openStudioReviewOverlay() {
    var st = ensureStudioState();
    if (!st.lastRecordedUrl) return;
    closeStudioReviewOverlay(true);
    // Gently pause live camera preview while Review modal is open -> 100% dedicated hardware decoder for recorded video playback!
    try {
      var lv = document.getElementById("kcs18-live-video");
      if (lv && !lv.paused) lv.pause();
    } catch (eLv) {}
    var szMb = st.lastRecordedBlob ? (st.lastRecordedBlob.size / (1024 * 1024)).toFixed(1) : "0";
    var ov = document.createElement("div");
    ov.id = "kcs18-review-overlay";
    ov.innerHTML =
      "<div class=\"kcs16-review-card\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;\">" +
          "<div class=\"font-royal\" style=\"font-size:18px; color:var(--primary);\">🎬 HD रिकॉर्डिंग तैयार (" + fmtSec(st.lastRecordedDur) + " • " + szMb + " MB)</div>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"kcs16Action('closeReview')\">✕ बंद करें</button>" +
        "</div>" +
        "<video id=\"kcs18-review-video-el\" class=\"kcs16-review-video\" src=\"" + safeEsc(st.lastRecordedUrl) + "\" controls playsinline preload=\"metadata\"></video>" +
        "<div class=\"field\" style=\"margin-bottom:9px;\"><label>वीडियो शीर्षक</label><input id=\"kcs18-pub-title\" value=\"" + safeEsc(st.lowerThirdPoem || "काव्य चौपाल प्रस्तुति") + "\" /></div>" +
        "<div id=\"kcs18-review-prog-wrap\" style=\"display:none; margin-bottom:9px; padding:8px 10px; border-radius:10px; background:rgba(91,17,24,0.14); border:1px solid var(--gold);\">" +
          "<div id=\"kcs18-review-prog-txt\" style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:5px;\"></div>" +
          "<div class=\"kcs16-prog-track\"><div id=\"kcs18-review-prog-fill\" style=\"height:100%; width:6%; background:linear-gradient(90deg,#C6922C,#F6DA86); transition:width 0.12s linear;\"></div></div>" +
        "</div>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap; justify-content:center;\">" +
          "<button type=\"button\" class=\"action-btn primary\" onclick=\"kcs16Action('publishRec')\">☁️ वीडियो गैलरी में प्रकाशित करें</button>" +
          "<button type=\"button\" class=\"action-btn gold\" onclick=\"kcs16Action('downloadRec')\">⬇️ फ़ोन में सेव</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"border-color:var(--gold);\" onclick=\"kcs16Action('shareRec')\">📤 सीधे शेयर करें</button>" +
          "<button type=\"button\" class=\"action-btn\" onclick=\"kcs16Action('retakeRec')\">🔄 नया टेक</button>" +
        "</div>" +
      "</div>";
    document.body.appendChild(ov);
  }
  window.openStudioReviewOverlay = openStudioReviewOverlay;

  function closeStudioReviewOverlay(keepPaused) {
    var ex = document.getElementById("kcs18-review-overlay");
    if (ex) {
      try {
        var rv = ex.querySelector("video");
        if (rv) { rv.pause(); rv.removeAttribute("src"); rv.load(); }
      } catch (eRv) {}
      ex.remove();
    }
    if (!keepPaused) {
      // Instantly resume live camera preview + keep single-AudioContext VU meter alive without any DOM rebuild!
      try {
        var lv = document.getElementById("kcs18-live-video");
        if (lv && hostCamStream && hostCamStream.active) {
          if (lv.srcObject !== hostCamStream) lv.srcObject = hostCamStream;
          lv.play().catch(function() {});
        }
        if (typeof mgAudioCtx !== "undefined" && mgAudioCtx && mgAudioCtx.state !== "closed") {
          if (mgAudioCtx.state === "suspended") mgAudioCtx.resume().catch(function() {});
          syncMultiGuestAudioSources();
        } else if (hostCamStream && hostCamStream.active) {
          startLightweightMicVu(hostCamStream);
        }
      } catch (eLv2) {}
    }
  }
  window.closeStudioReviewOverlay = closeStudioReviewOverlay;

  function stopStudioRecording(onDone) {
    var st = ensureStudioState();
    if (!st.isLiveOnApp) releaseStudioWakeLock();
    recStopCallback = onDone || null;
    if (studioRecorder && (studioRecorder.state === "recording" || studioRecorder.state === "paused")) {
      // Immediate visual feedback so Stop button NEVER feels frozen while MediaCodec flushes final frame!
      var stopBtn = document.querySelector("#kcs18-hud-bottom .kcs18-shutter-btn");
      if (stopBtn) { stopBtn.textContent = "⏳ तैयार हो रहा है…"; stopBtn.disabled = true; }
      // Stop canvas push loop first so encoder immediately receives EOS without waiting for new frames!
      mgRunning = false;
      if (mgTimerInt) { clearTimeout(mgTimerInt); clearInterval(mgTimerInt); mgTimerInt = null; }
      if (recStopWatchdog) clearTimeout(recStopWatchdog);
      recStopWatchdog = setTimeout(function() {
        recStopWatchdog = null;
        if (typeof activeFinalizeFn === "function") activeFinalizeFn(true);
      }, 2800);
      try { studioRecorder.stop(); } catch (e) {
        if (typeof activeFinalizeFn === "function") activeFinalizeFn(true);
      }
    } else if (typeof onDone === "function") {
      onDone(st.lastRecordedBlob, st.lastRecordedDur || 0);
    }
  }

  function publishRecordedBlobToApp(blob, durSec, customTitle) {
    if (!blob) { toast("कोई रिकॉर्डेड वीडियो उपलब्ध नहीं है"); return Promise.resolve(null); }
    var st = ensureStudioState();
    var owner = getCurrentOwnerInfo();
    var recId = genId("vid_kcs18");
    var title = (customTitle || st.lowerThirdPoem || st.liveTitle || "काव्य चौपाल स्टूडियो प्रस्तुति").trim();
    var vObj = {
      id: recId, title: title, url: "",
      category: st.isLiveOnApp ? "सजीव प्रसारण संग्रह" : "🎬 स्टूडियो रिकॉर्डिंग",
      date: new Date().toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" }),
      duration: fmtSec(durSec || st.lastRecordedDur || 0),
      orientation: st.lastRecordedOri || st.orientation,
      thumb: st.lastRecordedThumb || captureVideoSnapshotDataUrl(480),
      lowerThirdPoet: st.lowerThirdPoet || owner.name,
      lowerThirdCity: st.lowerThirdCity || "",
      lowerThirdPoem: st.lowerThirdPoem || title,
      frameTheme: st.frameTheme || "royal_gold",
      frameBaked: !!(st.burnFrameInVideo !== false),
      ownerUid: owner.uid, ownerEmail: owner.email,
      isLocalBroadcasterOwned: true, hasLocalBlob: true,
      cloudMode: "syncing", mimeType: blob.type || "video/webm",
      isLive: false, createdAt: Date.now()
    };
    if (typeof state !== "undefined" && Array.isArray(state.videos)) state.videos.unshift(vObj);
    var saveIdbP = (blob.size <= 38 * 1024 * 1024) ? saveVideoBlobToDB(recId, blob) : Promise.resolve();
    return saveIdbP.then(function() {
      if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", recId, vObj);
      if (typeof renderVideosPane === "function") renderVideosPane();
      toast("✅ वीडियो लोकल सेव हुआ — क्लाउड अपलोड शुरू…");
      return uploadVideoToCloudMultiLayer(recId, blob).then(function(res) {
        if (res && res.mode === "storage" && res.url) {
          vObj.url = res.url;
          vObj.cloudMode = "storage";
          toast("☁️ वीडियो क्लाउड पर प्रकाशित — अब सभी फ़ोन पर चलेगा ✨");
        } else if (res && (res.mode === "firestore_chunks" || res.mode === "chunks")) {
          vObj.cloudMode = "firestore_chunks";
          vObj.chunkCount = res.totalChunks || res.chunkCount || 0;
          toast("☁️ वीडियो क्लाउड सिंक पूर्ण — अब सभी फ़ोन पर चलेगा ✨");
        } else {
          vObj.cloudMode = "local";
          toast("📱 वीडियो इस फ़ोन में सुरक्षित है — वीडियो प्लेयर से कभी भी चलाएँ या सेव करें ✓");
        }
        if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", recId, vObj);
        if (typeof renderVideosPane === "function") renderVideosPane();
        return vObj;
      });
    });
  }

  /* ---------------- 6. PRO MULTI-GUEST LIVE STUDIO ENGINE (HOST + 3 GUESTS FULL MESH + PROGRAM MIXER) ---------------- */
  var mgCanvas = null;
  var mgCtx = null;
  var mgTimerInt = null;
  var mgRunning = false;
  var mgAudioCtx = null;
  var mgAudioDest = null;
  var mgAudioSources = {};
  var mgProgramStream = null;
  var guestRoomMetaUnsub = null;
  var guestRoomRosterUnsub = null;
  var guestLiveChatUnsub = null;
  var openRoomsUnsub = null;

  var _kcSyncMetaTimer = null;
  function syncHostRoomMetaToFirestore() {
    var st = ensureStudioState();
    if (!st.isGuestRoomOpen || !st.guestRoomCode || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    if (_kcSyncMetaTimer) clearTimeout(_kcSyncMetaTimer);
    _kcSyncMetaTimer = setTimeout(function() { _kcSyncMetaTimer = null; _kcSyncHostRoomMetaNow(); }, 350);
  }
  function _kcSyncHostRoomMetaNow() {
    var st = ensureStudioState();
    if (!st.isGuestRoomOpen || !st.guestRoomCode || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.guestRoomCode).set({
      roomCode: st.guestRoomCode,
      hostName: st.lowerThirdPoet || getCurrentOwnerInfo().name || "संचालक",
      hostCity: st.lowerThirdCity || "",
      title: st.liveTitle || st.lowerThirdPoem || "काव्य चौपाल लाइव मंच",
      layoutMode: st.layoutMode || "split",
      orientation: st.orientation || "vertical",
      frameTheme: st.frameTheme || "royal_gold",
      showLowerThird: !!st.showLowerThird,
      lowerThirdPoem: st.lowerThirdPoem || "",
      stagePoemVisible: !!st.stagePoemVisible,
      stagePoemTitle: st.stagePoemTitle || "",
      stagePoemText: st.stagePoemText || "",
      isLiveOnApp: !!st.isLiveOnApp,
      liveBroadcastId: st.liveBroadcastId || "",
      viewerCount: Number(st.viewerCount || 0),
      active: true,
      updatedAt: Date.now()
    }, { merge: true }).catch(function() {});
  }

  // Lightweight Multi-Guest Program Compositor — ONLY runs when >=1 Guest is connected during Recording or Live!
  // Keeps Solo mode 100% pure hardware-direct with ZERO canvas overhead!
  var mgDuckTimer = null;
  var mgBgRmsAvg = 0.16;
  var mgLastSpeechMs = 0;
  var mgNoiseFloor = 0.012;

  function kcGetLiveHostMicTrack() {
    if (!hostCamStream) return null;
    var trs = hostCamStream.getAudioTracks ? hostCamStream.getAudioTracks() : [];
    for (var i = 0; i < trs.length; i++) {
      if (trs[i] && trs[i].readyState === "live") return trs[i];
    }
    return null;
  }

  function stopMultiGuestMixer(fullShutdown) {
    mgRunning = false;
    if (mgTimerInt) { clearTimeout(mgTimerInt); clearInterval(mgTimerInt); mgTimerInt = null; }
    if (mgDuckTimer) { clearInterval(mgDuckTimer); mgDuckTimer = null; }
    try { var _stRVol = ensureStudioState(); if (studioRealAudioEl) studioRealAudioEl.volume = Math.max(0.02, Math.min(0.60, Number(_stRVol.musicVolume || 0.18))); } catch (eRv) {}
    // CRITICAL AUDIO FIX: Never stop hostCamStream's live camera/mic tracks OR mgAudioDest tracks between takes!
    if (mgProgramStream) {
      var hostTrackIds = {};
      if (hostCamStream && hostCamStream.getTracks) {
        hostCamStream.getTracks().forEach(function(ht) { if (ht && ht.id) hostTrackIds[ht.id] = true; });
      }
      var destTrackIds = {};
      if (mgAudioDest && mgAudioDest.stream && mgAudioDest.stream.getTracks) {
        mgAudioDest.stream.getTracks().forEach(function(dt) { if (dt && dt.id) destTrackIds[dt.id] = true; });
      }
      try {
        mgProgramStream.getTracks().forEach(function(t) {
          if (!t) return;
          if (hostTrackIds[t.id]) return;
          if (!fullShutdown && destTrackIds[t.id]) return;
          t.stop();
        });
      } catch (e) {}
      mgProgramStream = null;
    }
    if (!fullShutdown) return;
    Object.keys(mgAudioSources).forEach(function(k) {
      var n = mgAudioSources[k];
      if (!n) return;
      ["src", "hp", "lp", "eq", "gate", "gain", "analyser", "comp"].forEach(function(f) {
        try { if (n[f]) n[f].disconnect(); } catch (e) {}
      });
    });
    mgAudioSources = {};
    if (mgAudioCtx) {
      try { mgAudioCtx.close(); } catch (e) {}
      mgAudioCtx = null;
      mgAudioDest = null;
    }
  }

  var _kcStudioIsMobileUA = /Android|iPhone|iPad|Mobile/i.test((typeof navigator !== "undefined" && navigator.userAgent) || "");

  function drawCoverRectSafe(ctx, vidEl, x, y, w, h, mirrorX, labelText, isHostTile, isFullCanvasSolo) {
    var st = ensureStudioState();
    var hasVid = !!(vidEl && vidEl.readyState >= 2 && vidEl.videoWidth > 0 && vidEl.videoHeight > 0);
    ctx.save();
    if (!isFullCanvasSolo) {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
    }
    if (!hasVid) {
      ctx.fillStyle = "#1B0509";
      ctx.fillRect(x, y, w, h);
    } else {
      var vw = vidEl.videoWidth, vh = vidEl.videoHeight;
      var vr = vw / vh, dr = w / h;
      var sx = 0, sy = 0, sw = vw, sh = vh;
      if (vr > dr) { sw = vh * dr; sx = (vw - sw) * 0.5; }
      else { sh = vw / dr; sy = (vh - sh) * 0.5; }
      if (isHostTile && st.userZoom && st.userZoom > 1.01) {
        var z = Math.min(2.2, Math.max(1.0, Number(st.userZoom)));
        var nsw = sw / z, nsh = sh / z;
        sx += (sw - nsw) * 0.5;
        sy += (sh - nsh) * 0.5;
        sw = nsw; sh = nsh;
      }
      if (isHostTile) {
        if (!_kcStudioIsMobileUA) {
          var filtCss = getActiveFilterCss();
          if (filtCss && filtCss !== "none") { try { ctx.filter = filtCss; } catch (ef) {} }
        } else if (st.activeFilter === "classic_bw") {
          try { ctx.filter = "grayscale(1) contrast(1.10)"; } catch (efBw) {}
        }
      }
      var useWebBokeh = !!(isHostTile && Number(st.portraitBokeh || 0) > 0 && w >= 120 && h >= 120);
      if (mirrorX) { ctx.translate(x + w, y); ctx.scale(-1, 1); }
      var dx0 = mirrorX ? 0 : x, dy0 = mirrorX ? 0 : y;
      if (useWebBokeh) {
        // [v284 WEB CINEMA BOKEH]: 1/6x downscale blur + feathered head/shoulders sharp poet cutout (0ms heavy filter stall!)
        var bkDiv = (Number(st.portraitBokeh) >= 2) ? 11 : 7;
        var bw = Math.max(24, Math.round(w / bkDiv)), bh = Math.max(24, Math.round(h / bkDiv));
        if (!_studioBokehBuf) _studioBokehBuf = document.createElement("canvas");
        if (_studioBokehBuf.width !== bw || _studioBokehBuf.height !== bh) { _studioBokehBuf.width = bw; _studioBokehBuf.height = bh; }
        var bctx = _studioBokehBuf.getContext("2d");
        bctx.imageSmoothingEnabled = true;
        bctx.drawImage(vidEl, sx, sy, sw, sh, 0, 0, bw, bh);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(_studioBokehBuf, 0, 0, bw, bh, dx0, dy0, w, h);
        if (!_studioSharpBuf) _studioSharpBuf = document.createElement("canvas");
        if (_studioSharpBuf.width !== w || _studioSharpBuf.height !== h) { _studioSharpBuf.width = w; _studioSharpBuf.height = h; }
        var sctx = _studioSharpBuf.getContext("2d");
        sctx.globalCompositeOperation = "source-over"; sctx.clearRect(0, 0, w, h);
        sctx.drawImage(vidEl, sx, sy, sw, sh, 0, 0, w, h);
        sctx.globalCompositeOperation = "destination-in";
        var mg = sctx.createRadialGradient(w * 0.50, h * 0.48, Math.min(w, h) * 0.22, w * 0.50, h * 0.52, Math.max(w, h) * 0.46);
        mg.addColorStop(0, "rgba(0,0,0,1)"); mg.addColorStop(0.58, "rgba(0,0,0,0.96)"); mg.addColorStop(1, "rgba(0,0,0,0)");
        sctx.fillStyle = mg; sctx.fillRect(0, 0, w, h);
        ctx.drawImage(_studioSharpBuf, dx0, dy0, w, h);
      } else {
        ctx.drawImage(vidEl, sx, sy, sw, sh, dx0, dy0, w, h);
      }
      if (!_kcStudioIsMobileUA || st.activeFilter === "classic_bw") { try { ctx.filter = "none"; } catch (ef2) {} }
    }
    ctx.restore();
    if (labelText) {
      ctx.save();
      ctx.font = "700 " + Math.max(13, Math.round(Math.min(w, h) * 0.045)) + "px 'Noto Sans Devanagari', sans-serif";
      var tw = Math.min(w - 20, ctx.measureText(labelText).width + 22);
      ctx.fillStyle = "rgba(14, 5, 9, 0.82)";
      ctx.fillRect(x + 8, y + h - 34, tw, 26);
      ctx.fillStyle = "#FEF08A";
      ctx.fillText(labelText, x + 16, y + h - 16);
      ctx.restore();
    }
  }

  function syncMultiGuestAudioSources() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!mgAudioCtx) {
        mgAudioCtx = new AC();
        mgAudioDest = mgAudioCtx.createMediaStreamDestination();
      }
      if (!mgAudioDest._kcKeepAliveSink) {
        try {
          var _kaGain = mgAudioCtx.createGain();
          _kaGain.gain.value = 0.0;
          _kaGain.connect(mgAudioCtx.destination);
          mgAudioDest._kcKeepAliveSink = _kaGain;
        } catch (eKa) {}
      }
      if (mgAudioCtx.state === "suspended") mgAudioCtx.resume().catch(function() {});
      var st = ensureStudioState();

      // Host mic Studio Clean-Voice Chain:
      // Highpass (115Hz: cuts fan/AC rumble) -> Lowpass (7.8kHz: cuts mic hiss/सरसराहट) -> Clarity EQ (+2.5dB @ 2.8kHz)
      // -> Pre-Gate Analyser -> Smooth Adaptive Noise Gate (-17dB in pauses) -> Controlled Gain (1.65x) -> Broadcast Compressor -> Mix Dest
      var liveMicTr = kcGetLiveHostMicTrack();
      if (liveMicTr && mgAudioSources.__host__ && mgAudioSources.__host__.trackId !== liveMicTr.id) {
        var oldH = mgAudioSources.__host__;
        ["src", "hp", "lp", "eq", "gate", "gain", "analyser", "comp"].forEach(function(f) { try { if (oldH[f]) oldH[f].disconnect(); } catch (e) {} });
        delete mgAudioSources.__host__;
      }
      if (liveMicTr && !mgAudioSources.__host__) {
        var hSrc = mgAudioCtx.createMediaStreamSource(new MediaStream([liveMicTr]));
        var hHp = mgAudioCtx.createBiquadFilter();
        hHp.type = "highpass"; hHp.frequency.value = 115; hHp.Q.value = 0.8;
        var hLp = mgAudioCtx.createBiquadFilter();
        hLp.type = "lowpass"; hLp.frequency.value = 7800; hLp.Q.value = 0.7;
        var hEq = mgAudioCtx.createBiquadFilter();
        hEq.type = "peaking"; hEq.frequency.value = 2800; hEq.Q.value = 1.0; hEq.gain.value = 2.5;
        var hAn = mgAudioCtx.createAnalyser();
        hAn.fftSize = 256;
        // [v210 WEB STUDIO MASTER LIMITER & HYSTERESIS NOISE GATE]: Prevents voice+music clipping & fan-noise gate lock!
        if (!mgAudioDest._kcMasterLim) {
          var mLim = mgAudioCtx.createDynamicsCompressor();
          mLim.threshold.value = -2.5; mLim.knee.value = 4; mLim.ratio.value = 12; mLim.attack.value = 0.002; mLim.release.value = 0.08;
          mLim.connect(mgAudioDest);
          if (mgAudioDest._kcKeepAliveSink) mLim.connect(mgAudioDest._kcKeepAliveSink);
          mgAudioDest._kcMasterLim = mLim;
        }
        var hGate = mgAudioCtx.createGain();
        hGate.gain.value = (st.voiceNoiseGate !== false) ? 0.45 : 1.0;
        var hGain = mgAudioCtx.createGain();
        hGain.gain.value = st.micMuted ? 0 : 1.35;
        var hComp = mgAudioCtx.createDynamicsCompressor();
        hComp.threshold.value = -19; hComp.knee.value = 14; hComp.ratio.value = 3.2; hComp.attack.value = 0.006; hComp.release.value = 0.14;
        hSrc.connect(hHp); hHp.connect(hLp); hLp.connect(hEq); hEq.connect(hAn); hAn.connect(hGate); hGate.connect(hGain); hGain.connect(hComp); hComp.connect(mgAudioDest._kcMasterLim);
        mgAudioSources.__host__ = { trackId: liveMicTr.id, src: hSrc, hp: hHp, lp: hLp, eq: hEq, analyser: hAn, gate: hGate, gain: hGain, comp: hComp };
        mgNoiseFloor = 0.010;
      } else if (mgAudioSources.__host__) {
        mgAudioSources.__host__.gain.gain.value = st.micMuted ? 0 : 1.35;
      }

      // Background Music Chain with persistent captureStream reuse + Vocal Pocket EQ (-4.5dB @ 2.2kHz) + Auto-Ducking!
      var musPlayingNow = !!(studioRealAudioEl && !studioRealAudioEl.paused && typeof studioRealAudioEl.captureStream === "function");
      if (musPlayingNow) {
        var needBgConnect = !mgAudioSources.__bgmusic__;
        if (mgAudioSources.__bgmusic__ && mgAudioSources.__bgmusic__.track && mgAudioSources.__bgmusic__.track.readyState !== "live") {
          var oldM = mgAudioSources.__bgmusic__;
          ["src", "eq", "analyser", "gain"].forEach(function(f) { try { if (oldM[f]) oldM[f].disconnect(); } catch (e) {} });
          delete mgAudioSources.__bgmusic__;
          needBgConnect = true;
        }
        if (needBgConnect) {
          try {
            var bgSt = studioRealAudioEl._kcCapturedStream;
            var bgLiveTr = (bgSt && bgSt.getAudioTracks) ? bgSt.getAudioTracks().find(function(t) { return t && t.readyState === "live"; }) : null;
            if (!bgLiveTr) {
              bgSt = studioRealAudioEl.captureStream();
              studioRealAudioEl._kcCapturedStream = bgSt;
              bgLiveTr = (bgSt && bgSt.getAudioTracks) ? bgSt.getAudioTracks().find(function(t) { return t && t.readyState === "live"; }) : null;
            }
            if (bgLiveTr) {
              var mSrc = mgAudioCtx.createMediaStreamSource(new MediaStream([bgLiveTr]));
              var mEq = mgAudioCtx.createBiquadFilter();
              mEq.type = "peaking"; mEq.frequency.value = 2200; mEq.Q.value = 0.85; mEq.gain.value = -4.5;
              var mAn = mgAudioCtx.createAnalyser();
              mAn.fftSize = 256;
              var mGain = mgAudioCtx.createGain();
              mGain.gain.value = Math.max(0.02, Math.min(0.28, Number(st.musicVolume || 0.18) * 0.42));
              mSrc.connect(mEq); mEq.connect(mAn); mAn.connect(mGain); mGain.connect(mgAudioDest._kcMasterLim || mgAudioDest);
              mgAudioSources.__bgmusic__ = { track: bgLiveTr, src: mSrc, eq: mEq, analyser: mAn, gain: mGain };
              mgBgRmsAvg = 0.16;
            }
          } catch (eBgM) {}
        }
      } else if (mgAudioSources.__bgmusic__) {
        try { mgAudioSources.__bgmusic__.gain.gain.setTargetAtTime(0, mgAudioCtx.currentTime, 0.06); } catch (e) {}
      }

      // Single Lightweight 50ms DSP Loop: Adaptive Vocal Noise Gate + Music Auto-Ducking + Live HUD VU Meter!
      if ((mgAudioSources.__host__ || mgAudioSources.__bgmusic__) && !mgDuckTimer) {
        var _vBuf = new Uint8Array(128);
        var _mBuf = new Uint8Array(128);
        var _vuTick = 0;
        mgDuckTimer = setInterval(function() {
          try {
            if (!mgAudioCtx) return;
            var curS = ensureStudioState();
            var nowT = mgAudioCtx.currentTime;
            var nowMs = Date.now();
            _vuTick++;

            // 1. Measure band-limited poet vocal energy & run Adaptive Smooth Noise Gate (eliminates hiss/rustling in pauses!)
            var isVoiceOpen = false;
            var isSpeakingDuck = false;
            var hNode = mgAudioSources.__host__;
            if (!curS.micMuted && hNode && hNode.analyser) {
              hNode.analyser.getByteTimeDomainData(_vBuf);
              var vSum = 0;
              for (var vi = 0; vi < _vBuf.length; vi++) { var vv = (_vBuf[vi] - 128) / 128; vSum += vv * vv; }
              var vRms = Math.sqrt(vSum / _vBuf.length);

              // [v210 FAN-PROOF ADAPTIVE NOISE FLOOR & -24dB HYSTERESIS GATE]: Minimum-statistics window adapts cleanly from quiet studio to loud ceiling fan (0.003..0.085)!
              if (!hNode._minStatCur || vRms < hNode._minStatCur) hNode._minStatCur = vRms;
              if (!hNode._minStatAt) { hNode._minStatAt = nowMs; hNode._minStatPrev = vRms; mgNoiseFloor = Math.max(0.003, Math.min(0.085, vRms)); }
              else if ((nowMs - hNode._minStatAt) >= 700) {
                var _wEst = Math.max(0.003, Math.min(0.085, Math.min(hNode._minStatCur, hNode._minStatPrev || hNode._minStatCur)));
                mgNoiseFloor = mgNoiseFloor * 0.55 + _wEst * 0.45;
                hNode._minStatPrev = hNode._minStatCur; hNode._minStatCur = 1.0; hNode._minStatAt = nowMs;
              } else if (vRms < mgNoiseFloor) {
                mgNoiseFloor = Math.max(0.003, mgNoiseFloor * 0.88 + vRms * 0.12);
              }
              var openThresh = Math.max(0.015, mgNoiseFloor * 2.15);
              var closeThresh = openThresh * 0.72;
              if (vRms > openThresh || ((nowMs - mgLastSpeechMs) < 340 && vRms > closeThresh)) mgLastSpeechMs = nowMs;
              isVoiceOpen = (nowMs - mgLastSpeechMs) < 340;
              isSpeakingDuck = (nowMs - mgLastSpeechMs) < 440;

              if (hNode.gate) {
                if (curS.voiceNoiseGate !== false) {
                  // [v268 NON-SILENCING SOFT EXPANDER]: Gentle -7dB pause floor (0.45) so soft poetry voices are NEVER muted!
                  hNode.gate.gain.setTargetAtTime(isVoiceOpen ? 1.0 : 0.45, nowT, isVoiceOpen ? 0.012 : 0.21);
                } else {
                  hNode.gate.gain.setTargetAtTime(1.0, nowT, 0.03);
                }
              }
              // Update HUD VU bar every ~150ms (3rd tick) to keep DOM untouched & silky smooth
              if (_vuTick % 3 === 0) {
                vuCurrentLevel = Math.min(1, Math.max(0.08, vRms * 5.2));
                updateVuPillVisuals("live", vuCurrentLevel);
              }
            } else if (curS.micMuted && _vuTick % 3 === 0) {
              updateVuPillVisuals("muted", 0.05);
            }

            // 2. Music Auto-Leveling & Auto-Ducking (works whether music started BEFORE or MID-RECORDING!)
            var mNode = mgAudioSources.__bgmusic__;
            if (mNode) {
              var playing = !!(studioRealAudioEl && !studioRealAudioEl.paused);
              if (!playing) {
                mNode.gain.gain.setTargetAtTime(0, nowT, 0.06);
              } else {
                if (mNode.analyser) {
                  mNode.analyser.getByteTimeDomainData(_mBuf);
                  var mSum = 0;
                  for (var mi = 0; mi < _mBuf.length; mi++) { var mv = (_mBuf[mi] - 128) / 128; mSum += mv * mv; }
                  var rawMRms = Math.sqrt(mSum / _mBuf.length);
                  if (rawMRms > 0.008) mgBgRmsAvg = mgBgRmsAvg * 0.90 + rawMRms * 0.10;
                }
                var userVol = Math.max(0.02, Math.min(0.60, Number(curS.musicVolume || 0.18)));
                // [v210 WEB ANTI-BLEED SPEAKER SHIELD]: Keep local speaker whisper-low (0.05) during active Solo Rec/Live so speaker music NEVER echoes back into mic, while mGain restores full clean studio volume in recording!
                var activeSoloRec = !!(curS.isRecording || curS.isLiveOnApp);
                var hasEarbudsWeb = false;
                try { hasEarbudsWeb = !!(window.KCAndroidAudio && typeof window.KCAndroidAudio.isHeadsetConnected === "function" && window.KCAndroidAudio.isHeadsetConnected()); } catch (eEbW) {}
                var wantElVol = (activeSoloRec && !hasEarbudsWeb) ? Math.min(userVol, 0.05) : userVol;
                if (studioRealAudioEl && Math.abs((studioRealAudioEl.volume || 0) - wantElVol) > 0.01) {
                  try { studioRealAudioEl.volume = wantElVol; } catch (eEv) {}
                }
                var duckNow = (curS.musicAutoDuck !== false) && isSpeakingDuck;
                var targetRms = userVol * (duckNow ? 0.075 : 0.20);
                var desiredGain = Math.max(0.012, Math.min(5.0, targetRms / Math.max(0.004, mgBgRmsAvg)));
                mNode.gain.gain.setTargetAtTime(desiredGain, nowT, duckNow ? 0.05 : 0.42);
              }
            }
          } catch (eDuck) {}
        }, 50);
      }

      // Guest audio sources
      var activeIds = {};
      Object.keys(st.guestPeers || {}).forEach(function(gid) {
        var gp = st.guestPeers[gid];
        if (!gp || !gp.stream || !gp.stream.getAudioTracks().length) return;
        activeIds[gid] = true;
        if (!mgAudioSources[gid]) {
          var gSrc = mgAudioCtx.createMediaStreamSource(gp.stream);
          var gGain = mgAudioCtx.createGain();
          gGain.gain.value = gp.muted ? 0 : 1.0;
          gSrc.connect(gGain); gGain.connect(mgAudioDest._kcMasterLim || mgAudioDest);
          mgAudioSources[gid] = { src: gSrc, gain: gGain };
        } else {
          mgAudioSources[gid].gain.gain.value = gp.muted ? 0 : 1.0;
        }
      });
      Object.keys(mgAudioSources).forEach(function(k) {
        if (k !== "__host__" && k !== "__bgmusic__" && !activeIds[k]) {
          try { mgAudioSources[k].src.disconnect(); } catch (e) {}
          try { mgAudioSources[k].gain.disconnect(); } catch (e) {}
          delete mgAudioSources[k];
        }
      });
    } catch (e) {}
  }

  var mgOverlayCanvas = null;
  var _studioBokehBuf = null, _studioSharpBuf = null;
  var mgOverlaySig = "";

  function drawOverlayRoundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Pre-renders active Royal Frame (ALL 10 themes!) + Top Badge + Lower-Third Nameplate ONCE onto transparent offscreen canvas (0ms per frame!)
  function ensureCachedBroadcastOverlay(W, H, st) {
    var frId = st.frameTheme || "royal_gold";
    var showBrandLogoNow = !!(st.showBrandLogo && !st.cleanScreenHud);
    var drawFrameNow = (st.burnFrameInVideo !== false && !st.cleanScreenHud && frId && frId !== "clean");
    var _capTxtOvl = (st.showCaptionBar && !st.cleanScreenHud) ? kcGetActiveTpCaptionText(st) : "";
    var sig = [W, H, drawFrameNow ? frId : "clean", showBrandLogoNow ? 1 : 0, st.showLowerThird ? 1 : 0, st.lowerThirdStyle || "royal", st.lowerThirdPoet || "", st.lowerThirdCity || "", st.lowerThirdPoem || "", st.stagePoemVisible ? 1 : 0, st.stagePoemTitle || "", _capTxtOvl, st.activeFilter || "", st.beautyLevel || 0, st.ringLight ? 1 : 0].join("|");
    if (mgOverlayCanvas && mgOverlaySig === sig) return mgOverlayCanvas;

    if (!mgOverlayCanvas) mgOverlayCanvas = document.createElement("canvas");
    mgOverlayCanvas.width = W;
    mgOverlayCanvas.height = H;
    mgOverlaySig = sig;
    var oc = mgOverlayCanvas.getContext("2d");
    oc.clearRect(0, 0, W, H);

    // Pre-bake color tint, beauty+ portrait glow & ring light ONCE into cached overlay (0ms per frame during recording!)
    if (_kcStudioIsMobileUA && st.activeFilter && st.activeFilter !== "natural") {
      var tintMap = {
        studio_hd: "rgba(255,244,230,0.05)",
        beauty_glow: "rgba(255,232,218,0.09)",
        soft_glam: "rgba(255,226,204,0.11)",
        warm_mehfil: "rgba(255,196,110,0.11)",
        cinema_royal: "rgba(235,180,95,0.08)"
      };
      var tCol = tintMap[st.activeFilter] || "";
      if (tCol) { oc.fillStyle = tCol; oc.fillRect(0, 0, W, H); }
    }
    if (typeof st.beautyLevel === "number" && st.beautyLevel >= 10 && st.activeFilter !== "classic_bw") {
      var bRatio = Math.max(0, Math.min(1, st.beautyLevel / 100));
      var bgRad = oc.createRadialGradient(W * 0.5, H * 0.42, Math.min(W, H) * 0.08, W * 0.5, H * 0.46, Math.max(W, H) * 0.68);
      bgRad.addColorStop(0, "rgba(255, 242, 230, " + (bRatio * 0.14).toFixed(3) + ")");
      bgRad.addColorStop(1, "rgba(255, 238, 224, " + (bRatio * 0.04).toFixed(3) + ")");
      oc.fillStyle = bgRad;
      oc.fillRect(0, 0, W, H);
    }
    if (st.ringLight) {
      var rg = oc.createRadialGradient(W * 0.5, H * 0.42, Math.min(W, H) * 0.12, W * 0.5, H * 0.45, Math.max(W, H) * 0.72);
      rg.addColorStop(0, "rgba(255, 248, 232, 0.14)");
      rg.addColorStop(1, "rgba(255, 248, 232, 0.0)");
      oc.fillStyle = rg;
      oc.fillRect(0, 0, W, H);
    }

    var frObj = STUDIO_FRAMES.find(function(x) { return x.id === frId; }) || STUDIO_FRAMES[0];
    var minS = Math.min(W, H);
    var pad = Math.round(minS * 0.024);

    // 1. Paint exact selected Broadcast Frame Theme (ONLY when burnFrameInVideo is ON!)
    var _frPaintId = drawFrameNow ? frId : "clean";
    if (_frPaintId === "royal_gold") {
      oc.strokeStyle = "rgba(247, 220, 139, 0.92)";
      oc.lineWidth = 5;
      drawOverlayRoundRect(oc, pad, pad, W - pad * 2, H - pad * 2, 18);
      oc.stroke();
      oc.strokeStyle = "rgba(123, 22, 32, 0.72)";
      oc.lineWidth = 3;
      drawOverlayRoundRect(oc, pad + 6, pad + 6, W - (pad + 6) * 2, H - (pad + 6) * 2, 14);
      oc.stroke();
    } else if (_frPaintId === "deepotsav") {
      oc.strokeStyle = "#F59E0B";
      oc.lineWidth = 6;
      drawOverlayRoundRect(oc, pad, pad, W - pad * 2, H - pad * 2, 20);
      oc.stroke();
      oc.strokeStyle = "#FEF08A";
      oc.lineWidth = 2;
      drawOverlayRoundRect(oc, pad + 7, pad + 7, W - (pad + 7) * 2, H - (pad + 7) * 2, 15);
      oc.stroke();
    } else if (_frPaintId === "tv_news") {
      oc.strokeStyle = "#7B1620";
      oc.lineWidth = 14;
      oc.strokeRect(7, 7, W - 14, H - 14);
      oc.strokeStyle = "#F7DC8B";
      oc.lineWidth = 3;
      oc.strokeRect(15, 15, W - 30, H - 30);
    } else if (_frPaintId === "kavi_sammelan") {
      oc.strokeStyle = "#F7DC8B";
      oc.lineWidth = 6;
      drawOverlayRoundRect(oc, pad, pad, W - pad * 2, H - pad * 2, 18);
      oc.stroke();
      var topV = oc.createLinearGradient(0, 0, 0, H * 0.14);
      topV.addColorStop(0, "rgba(107, 17, 28, 0.72)"); topV.addColorStop(1, "rgba(107, 17, 28, 0)");
      oc.fillStyle = topV; oc.fillRect(pad, pad, W - pad * 2, H * 0.14);
    } else if (_frPaintId === "manuscript") {
      oc.save();
      oc.strokeStyle = "rgba(247, 220, 139, 0.9)";
      oc.lineWidth = 4;
      oc.setLineDash([12, 7]);
      drawOverlayRoundRect(oc, pad + 2, pad + 2, W - (pad + 2) * 2, H - (pad + 2) * 2, 12);
      oc.stroke();
      oc.restore();
    } else if (_frPaintId === "mehfil_night") {
      oc.strokeStyle = "rgba(196, 181, 253, 0.88)";
      oc.lineWidth = 5;
      drawOverlayRoundRect(oc, pad, pad, W - pad * 2, H - pad * 2, 22);
      oc.stroke();
      oc.strokeStyle = "rgba(253, 224, 71, 0.58)";
      oc.lineWidth = 2;
      drawOverlayRoundRect(oc, pad + 7, pad + 7, W - (pad + 7) * 2, H - (pad + 7) * 2, 17);
      oc.stroke();
    } else if (_frPaintId === "lotus_grace") {
      oc.strokeStyle = "rgba(251, 182, 206, 0.92)";
      oc.lineWidth = 6;
      drawOverlayRoundRect(oc, pad, pad, W - pad * 2, H - pad * 2, 24);
      oc.stroke();
      oc.strokeStyle = "rgba(247, 220, 139, 0.55)";
      oc.lineWidth = 2.5;
      drawOverlayRoundRect(oc, pad + 7, pad + 7, W - (pad + 7) * 2, H - (pad + 7) * 2, 19);
      oc.stroke();
    } else if (_frPaintId === "tiranga_pride") {
      var th = 10;
      oc.fillStyle = "#FF9933"; oc.fillRect(0, 0, W / 3, th); oc.fillRect(0, H - th, W / 3, th);
      oc.fillStyle = "#FFFFFF"; oc.fillRect(W / 3, 0, W / 3, th); oc.fillRect(W / 3, H - th, W / 3, th);
      oc.fillStyle = "#138808"; oc.fillRect((W * 2) / 3, 0, W / 3, th); oc.fillRect((W * 2) / 3, H - th, W / 3, th);
    } else if (_frPaintId === "cinema_bars") {
      var barH = Math.round(H * 0.095);
      oc.fillStyle = "rgba(6, 2, 4, 0.92)";
      oc.fillRect(0, 0, W, barH);
      oc.fillRect(0, H - barH, W, barH);
      oc.strokeStyle = "rgba(247, 220, 139, 0.65)"; oc.lineWidth = 2;
      oc.beginPath(); oc.moveTo(0, barH); oc.lineTo(W, barH); oc.moveTo(0, H - barH); oc.lineTo(W, H - barH); oc.stroke();
    }

    // Golden Ornamental Corners for Royal Gold / Deepotsav / Kavi Sammelan
    if (_frPaintId === "royal_gold" || _frPaintId === "deepotsav" || _frPaintId === "kavi_sammelan") {
      var cl = 26, cp = pad - 2;
      oc.strokeStyle = "#FEF08A"; oc.lineWidth = 5;
      oc.beginPath();
      oc.moveTo(cp, cp + cl); oc.lineTo(cp, cp); oc.lineTo(cp + cl, cp);
      oc.moveTo(W - cp - cl, cp); oc.lineTo(W - cp, cp); oc.lineTo(W - cp, cp + cl);
      oc.moveTo(cp, H - cp - cl); oc.lineTo(cp, H - cp); oc.lineTo(cp + cl, H - cp);
      oc.moveTo(W - cp - cl, H - cp); oc.lineTo(W - cp, H - cp); oc.lineTo(W - cp, H - cp - cl);
      oc.stroke();
    }

    // 2. [v222 OPTIONAL KAVYA CHAUPAL LOGO ONLY — ZERO THEME-NAME TAG IN VIDEO!]
    if (showBrandLogoNow) {
      var brandLabel = "🪔 काव्य चौपाल";
      oc.font = "800 " + Math.round(minS * 0.030) + "px 'Noto Sans Devanagari', sans-serif";
      var bw = Math.min(W - 44, oc.measureText(brandLabel).width + 28);
      var bh = Math.round(minS * 0.058);
      var bx = W - bw - pad - 14;
      var by = pad + 16;
      oc.fillStyle = "rgba(43, 7, 13, 0.84)";
      drawOverlayRoundRect(oc, bx, by, bw, bh, bh / 2);
      oc.fill();
      oc.strokeStyle = "#F7DC8B"; oc.lineWidth = 1.8; oc.stroke();
      oc.fillStyle = "#FEF08A";
      oc.textAlign = "center"; oc.textBaseline = "middle";
      oc.fillText(brandLabel, bx + bw / 2, by + bh / 2 + 1);
    }

    // 3. Branded Poet Nameplate (Lower Third)
    if (st.showLowerThird && (st.lowerThirdPoet || st.lowerThirdPoem)) {
      var ltW = W - (pad + 18) * 2;
      var ltH = Math.round(minS * 0.135);
      var ltX = pad + 18;
      var ltY = H - ltH - (frId === "cinema_bars" ? Math.round(H * 0.11) : (pad + 22));
      var ltGrad = oc.createLinearGradient(ltX, ltY, ltX + ltW, ltY);
      if (st.lowerThirdStyle === "tv") {
        ltGrad.addColorStop(0, "rgba(153, 27, 27, 0.94)");
        ltGrad.addColorStop(1, "rgba(30, 27, 75, 0.88)");
      } else {
        ltGrad.addColorStop(0, "rgba(74, 12, 20, 0.92)");
        ltGrad.addColorStop(1, "rgba(22, 5, 9, 0.82)");
      }
      oc.fillStyle = ltGrad;
      drawOverlayRoundRect(oc, ltX, ltY, ltW, ltH, 14);
      oc.fill();
      oc.fillStyle = "#FDE047";
      oc.fillRect(ltX, ltY + 4, 6, ltH - 8);

      oc.textAlign = "left"; oc.textBaseline = "alphabetic";
      var poetLine = String(st.lowerThirdPoet || "काव्य चौपाल कवि") + (st.lowerThirdCity ? (" • " + st.lowerThirdCity) : "");
      oc.fillStyle = "#FEF08A";
      oc.font = "800 " + Math.round(minS * 0.041) + "px 'Noto Sans Devanagari', sans-serif";
      oc.fillText(poetLine.slice(0, 44), ltX + 18, ltY + Math.round(ltH * 0.45));
      oc.fillStyle = "#FFFDF7";
      oc.font = "600 " + Math.round(minS * 0.032) + "px 'Noto Sans Devanagari', sans-serif";
      oc.fillText(String(st.lowerThirdPoem || "स्वरचित काव्य पाठ").slice(0, 52), ltX + 18, ltY + Math.round(ltH * 0.82));
    }

    // 4. [v273 OPTIONAL ZERO-QUOTA ACTIVE-STANZA CAPTION BAR (OFF BY DEFAULT)]: Pure Devanagari synced strictly to active stanza!
    if (_capTxtOvl) {
      var capLines = _capTxtOvl.split(/\n+/).map(function(l) { return l.trim(); }).filter(Boolean).slice(0, 2);
      if (capLines.length) {
        var capFs = Math.round(minS * 0.036);
        var capLh = Math.round(capFs * 1.42);
        var capPadX = Math.round(minS * 0.038), capPadY = Math.round(minS * 0.022);
        var maxCapW = W - (pad + 22) * 2;
        oc.font = "700 " + capFs + "px 'Yatra One', 'Noto Serif Devanagari', serif";
        var measW = 0;
        capLines.forEach(function(cl) { measW = Math.max(measW, oc.measureText(cl).width); });
        var capW = Math.min(maxCapW, Math.max(Math.round(minS * 0.44), Math.round(measW + capPadX * 2)));
        var capH = capLines.length * capLh + capPadY * 2;
        var capX = Math.round((W - capW) / 2);
        var ltReserve = (st.showLowerThird && (st.lowerThirdPoet || st.lowerThirdPoem)) ? (Math.round(minS * 0.135) + 14) : 0;
        var baseBot = (frId === "cinema_bars" ? Math.round(H * 0.11) : (pad + 22)) + ltReserve;
        var capY = Math.max(pad + 60, H - capH - baseBot);
        oc.fillStyle = "rgba(18, 4, 9, 0.84)";
        drawOverlayRoundRect(oc, capX, capY, capW, capH, 14);
        oc.fill();
        oc.strokeStyle = "rgba(247, 220, 139, 0.82)";
        oc.lineWidth = 2;
        oc.stroke();
        oc.fillStyle = "#FFFDF7";
        oc.textAlign = "center";
        oc.textBaseline = "middle";
        for (var ci = 0; ci < capLines.length; ci++) {
          oc.fillText(capLines[ci], W / 2, capY + capPadY + capLh * (ci + 0.5), capW - capPadX * 2);
        }
      }
    }

    return mgOverlayCanvas;
  }

  function getActiveBroadcastOutputStream() {
    var st = ensureStudioState();
    var gIds = Object.keys(st.guestPeers || {});
    var _hasBgMusMix0 = !!(studioRealAudioEl && !studioRealAudioEl.paused && typeof studioRealAudioEl.captureStream === "function");
    var wantBurnFrame = ((st.burnFrameInVideo !== false) && ((st.frameTheme && st.frameTheme !== "clean") || !!st.showLowerThird || !!st.stagePoemVisible)) || !!(st.showBrandLogo && !st.cleanScreenHud) || !!(st.showCaptionBar && !st.cleanScreenHud);
    // [v247 REAL VISUAL FX IN RECORDED VIDEO]: Never bypass compositor when user enabled Beauty, Filter, Ring-Light, or Zoom!
    var wantVisualFx = (st.activeFilter && st.activeFilter !== "natural") || (typeof st.beautyLevel === "number" && st.beautyLevel > 0 && st.activeFilter !== "classic_bw") || !!st.ringLight || Number(st.portraitBokeh || 0) > 0 || (st.userZoom && st.userZoom > 1.01);

    // [v268 GUARANTEED DIRECT-MIC AUDIO]: Solo recordings without BG music/guests use direct hardware mic track (prevents Android WebView WebAudio silent recording bug!)
    var useStudioAudioDsp = _hasBgMusMix0 || gIds.length > 0;
    // [TRUE ZERO-CANVAS HARDWARE-DIRECT PATH] When solo & frame-burn & visual-fx are OFF -> 100% pure hardware Camera2 video + direct mic audio!
    if (gIds.length === 0 && !wantBurnFrame && !wantVisualFx) {
      if (!useStudioAudioDsp) {
        stopMultiGuestMixer(false);
        return hostCamStream;
      }
      // Solo Direct Video + Background Music Mix Bus (ZERO Canvas overhead!)
      syncMultiGuestAudioSources();
      var directMix = new MediaStream();
      if (hostCamStream && hostCamStream.getVideoTracks().length) directMix.addTrack(hostCamStream.getVideoTracks()[0]);
      var ctxRunning0 = !!(mgAudioCtx && mgAudioCtx.state === "running");
      var destAud0 = (ctxRunning0 && mgAudioDest && mgAudioDest.stream) ? mgAudioDest.stream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; }) : null;
      var rawMic0 = kcGetLiveHostMicTrack();
      if (destAud0) directMix.addTrack(destAud0);
      else if (rawMic0) directMix.addTrack(rawMic0);
      return directMix;
    }

    // ULTRA-LEAN 20FPS MOBILE-SAFE COMPOSITOR (ONLY 2 GPU BLITS/FRAME + captureStream(0) single timer!)
    var isH = (st.orientation === "horizontal");
    var qm = st.qualityMode || "auto";
    // [v223 EXACT SELECTED RESOLUTION]: Honor exact selected resolution tier on BOTH mobile & desktop (720p -> 720x1280, Compact -> 540x960, 480p -> 480x854)!
    var W = isH ? (qm === "sd" ? 854 : (qm === "hd" ? 1280 : 960)) : (qm === "sd" ? 480 : (qm === "hd" ? 720 : 540));
    var H = isH ? (qm === "sd" ? 480 : (qm === "hd" ? 720 : 540)) : (qm === "sd" ? 854 : (qm === "hd" ? 1280 : 960));
    if (!mgCanvas) {
      mgCanvas = document.createElement("canvas");
      mgCtx = mgCanvas.getContext("2d", { alpha: false, desynchronized: true }) || mgCanvas.getContext("2d", { alpha: false });
    }
    if (mgCanvas.width !== W || mgCanvas.height !== H) {
      mgCanvas.width = W; mgCanvas.height = H;
      mgOverlaySig = "";
    }

    var drawFrame = function() {
      var s = ensureStudioState();
      var hostEl = document.getElementById("kcs18-live-video");
      var gKeys = Object.keys(s.guestPeers || {});
      var isSoloFast = (gKeys.length === 0 || (s.layoutMode || "solo") === "solo");

      if (isSoloFast) {
        // FAST SOLO PATH: Exactly 2 GPU calls (drawImage video + drawImage cached frame/logo overlay) -> ZERO redundant fills/clips!
        drawCoverRectSafe(mgCtx, hostEl, 0, 0, W, H, (s.facingMode === "user" && s.mirrorFront), "", true, true);
        if (s.burnFrameInVideo !== false || (s.showBrandLogo && !s.cleanScreenHud)) {
          var ovSolo = ensureCachedBroadcastOverlay(W, H, s);
          if (ovSolo) mgCtx.drawImage(ovSolo, 0, 0);
        } else if ((s.showCaptionBar && !s.cleanScreenHud) || (s.activeFilter && s.activeFilter !== "natural") || (typeof s.beautyLevel === "number" && s.beautyLevel > 0 && s.activeFilter !== "classic_bw") || !!s.ringLight) {
          var ovSoloFx = ensureCachedBroadcastOverlay(W, H, s);
          if (ovSoloFx) mgCtx.drawImage(ovSoloFx, 0, 0);
        }
        return;
      }

      var peers = gKeys.map(function(id) {
        return {
          id: id,
          name: "🎤 " + (s.guestPeers[id].name || "अतिथि"),
          vidEl: document.getElementById("kcs18-guest-vid-" + id),
          mirror: false
        };
      });
      var list = [{ id: "host", name: "👑 " + (s.lowerThirdPoet || "संचालक"), vidEl: hostEl, mirror: (s.facingMode === "user" && s.mirrorFront) }].concat(peers);
      var cnt = list.length;
      var ly = s.layoutMode || (cnt === 2 ? "split" : (cnt === 3 ? "trio" : "grid"));

      mgCtx.fillStyle = "#120306";
      mgCtx.fillRect(0, 0, W, H);

      if (cnt === 1 || ly === "solo") {
        drawCoverRectSafe(mgCtx, list[0].vidEl, 0, 0, W, H, list[0].mirror, "", true, true);
      } else if (ly === "pip") {
        drawCoverRectSafe(mgCtx, list[0].vidEl, 0, 0, W, H, list[0].mirror, list[0].name, true);
        var pw = Math.round(W * 0.34), ph = Math.round(H * 0.28);
        var px = W - pw - 16, py = 24;
        drawCoverRectSafe(mgCtx, list[1].vidEl, px, py, pw, ph, false, list[1].name);
        mgCtx.strokeStyle = "#F7DC8B"; mgCtx.lineWidth = 3; mgCtx.strokeRect(px, py, pw, ph);
      } else if (cnt === 2 || ly === "split") {
        if (isH) {
          var hw = Math.floor(W / 2);
          drawCoverRectSafe(mgCtx, list[0].vidEl, 0, 0, hw - 2, H, list[0].mirror, list[0].name, true);
          drawCoverRectSafe(mgCtx, list[1].vidEl, hw + 2, 0, W - hw - 2, H, false, list[1].name);
          mgCtx.fillStyle = "#F7DC8B"; mgCtx.fillRect(hw - 2, 0, 4, H);
        } else {
          var hh = Math.floor(H / 2);
          drawCoverRectSafe(mgCtx, list[0].vidEl, 0, 0, W, hh - 2, list[0].mirror, list[0].name, true);
          drawCoverRectSafe(mgCtx, list[1].vidEl, 0, hh + 2, W, H - hh - 2, false, list[1].name);
          mgCtx.fillStyle = "#F7DC8B"; mgCtx.fillRect(0, hh - 2, W, 4);
        }
      } else if (cnt === 3 || ly === "trio") {
        var topH = Math.floor(H * 0.52);
        var botH = H - topH - 3;
        var halfW = Math.floor(W / 2);
        drawCoverRectSafe(mgCtx, list[0].vidEl, 0, 0, W, topH, list[0].mirror, list[0].name, true);
        drawCoverRectSafe(mgCtx, list[1].vidEl, 0, topH + 3, halfW - 2, botH, false, list[1].name);
        drawCoverRectSafe(mgCtx, (list[2] || list[1]).vidEl, halfW + 2, topH + 3, W - halfW - 2, botH, false, (list[2] || list[1]).name);
        mgCtx.fillStyle = "#F7DC8B"; mgCtx.fillRect(0, topH, W, 3); mgCtx.fillRect(halfW - 2, topH, 4, botH + 3);
      } else {
        var gw = Math.floor(W / 2), gh = Math.floor(H / 2);
        for (var i = 0; i < Math.min(4, cnt); i++) {
          drawCoverRectSafe(mgCtx, list[i].vidEl, (i % 2) * gw, Math.floor(i / 2) * gh, gw - 2, gh - 2, list[i].mirror, list[i].name);
        }
        mgCtx.fillStyle = "#F7DC8B"; mgCtx.fillRect(gw - 2, 0, 4, H); mgCtx.fillRect(0, gh - 2, W, 4);
      }

      // Single fast GPU blit of cached Royal Frame + Optional Logo + Poet Nameplate + Visual FX!
      if (s.burnFrameInVideo !== false || (s.showBrandLogo && !s.cleanScreenHud) || (s.showCaptionBar && !s.cleanScreenHud) || (s.activeFilter && s.activeFilter !== "natural") || (typeof s.beautyLevel === "number" && s.beautyLevel > 0 && s.activeFilter !== "classic_bw") || !!s.ringLight) {
        var ovC = ensureCachedBroadcastOverlay(W, H, s);
        if (ovC) mgCtx.drawImage(ovC, 0, 0);
      }
    };

    var _hasBgMusMix = !!(studioRealAudioEl && !studioRealAudioEl.paused && typeof studioRealAudioEl.captureStream === "function");
    var _useCanvasDspAud = gIds.length > 0 || _hasBgMusMix;
    if (_useCanvasDspAud) syncMultiGuestAudioSources();

    var _canvasPushTrack = null;
    if (!mgProgramStream || !mgProgramStream.active) {
      var out = new MediaStream();
      try { drawFrame(); } catch (eInitF) {}
      var vSt = null;
      if (mgCanvas.captureStream) {
        try {
          var testSt = mgCanvas.captureStream(0);
          var tTr = testSt && testSt.getVideoTracks ? testSt.getVideoTracks()[0] : null;
          if (tTr && typeof tTr.requestFrame === "function") {
            vSt = testSt;
            _canvasPushTrack = tTr;
            try { _canvasPushTrack.requestFrame(); } catch (eRf0) {}
          } else {
            if (tTr) { try { tTr.stop(); } catch (eStp) {} }
            vSt = mgCanvas.captureStream(_kcStudioIsMobileUA ? 20 : 24);
          }
        } catch (eCs) {
          vSt = mgCanvas.captureStream(_kcStudioIsMobileUA ? 20 : 24);
        }
      }
      if (vSt && vSt.getVideoTracks().length) out.addTrack(vSt.getVideoTracks()[0]);
      else if (hostCamStream && hostCamStream.getVideoTracks().length) out.addTrack(hostCamStream.getVideoTracks()[0]);
      var ctxRunningC = !!(mgAudioCtx && mgAudioCtx.state === "running");
      var destAudTr = (ctxRunningC && mgAudioDest && mgAudioDest.stream) ? mgAudioDest.stream.getAudioTracks().find(function(t) { return t && t.readyState === "live"; }) : null;
      var rawMicTr = kcGetLiveHostMicTrack();
      if (_useCanvasDspAud && destAudTr) {
        out.addTrack(destAudTr);
      } else if (rawMicTr) {
        out.addTrack(rawMicTr);
      } else if (destAudTr) {
        out.addTrack(destAudTr);
      }
      mgProgramStream = out;
    } else {
      var exVt = mgProgramStream.getVideoTracks ? mgProgramStream.getVideoTracks()[0] : null;
      if (exVt && typeof exVt.requestFrame === "function") _canvasPushTrack = exVt;
    }

    if (!mgTimerInt) {
      mgRunning = true;
      var frameBudgetMs = _kcStudioIsMobileUA ? 50 : 42;
      var scheduleNextFrame = function() {
        if (!mgRunning) { mgTimerInt = null; return; }
        var t0 = Date.now();
        try {
          var curSt = ensureStudioState();
          if (!document.hidden && !curSt.isPaused) {
            drawFrame();
            if (_canvasPushTrack && _canvasPushTrack.readyState === "live") {
              _canvasPushTrack.requestFrame();
            }
          }
        } catch (eDraw) {}
        if (!mgRunning) { mgTimerInt = null; return; }
        var elapsed = Date.now() - t0;
        var nextDelay = Math.max(22, frameBudgetMs - elapsed);
        mgTimerInt = setTimeout(scheduleNextFrame, nextDelay);
      };
      mgTimerInt = setTimeout(scheduleNextFrame, frameBudgetMs);
    }
    return mgProgramStream;
  }

  function refreshLiveViewersWithCurrentStream() {
    var st = ensureStudioState();
    if (!st.isLiveOnApp) return;
    var activeOut = getActiveBroadcastOutputStream();
    if (!activeOut) return;
    var vTr = activeOut.getVideoTracks()[0] || null;
    var aTr = activeOut.getAudioTracks()[0] || null;
    Object.keys(hostLivePeers || {}).forEach(function(pid) {
      var pc = hostLivePeers[pid];
      if (!pc || !pc.getSenders) return;
      pc.getSenders().forEach(function(s) {
        if (s.track && s.track.kind === "video" && vTr) s.replaceTrack(vTr).catch(function() {});
        if (s.track && s.track.kind === "audio" && aTr) s.replaceTrack(aTr).catch(function() {});
      });
    });
  }

  function replaceTrackOnAllStudioPeers(newStream) {
    if (!newStream) return;
    var vTr = newStream.getVideoTracks()[0] || null;
    var aTr = newStream.getAudioTracks()[0] || null;
    var st = ensureStudioState();
    var allPcs = [];
    Object.keys(st.guestPeers || {}).forEach(function(gid) { if (st.guestPeers[gid] && st.guestPeers[gid].pc) allPcs.push(st.guestPeers[gid].pc); });
    if (guestClientPc) allPcs.push(guestClientPc);
    Object.keys(st.guestMeshPeers || {}).forEach(function(mid) { if (st.guestMeshPeers[mid] && st.guestMeshPeers[mid].pc) allPcs.push(st.guestMeshPeers[mid].pc); });
    allPcs.forEach(function(pc) {
      if (!pc || !pc.getSenders) return;
      pc.getSenders().forEach(function(s) {
        if (s.track && s.track.kind === "video" && vTr) s.replaceTrack(vTr).catch(function() {});
        if (s.track && s.track.kind === "audio" && aTr) s.replaceTrack(aTr).catch(function() {});
      });
    });
    if (st.isLiveOnApp) refreshLiveViewersWithCurrentStream();
  }

  function updateGuestLayoutAuto() {
    var st = ensureStudioState();
    var gIds = Object.keys(st.guestPeers || {});
    var total = 1 + gIds.length;
    if (total === 2 && st.layoutMode === "solo") st.layoutMode = "split";
    else if (total === 3 && (st.layoutMode === "solo" || st.layoutMode === "split")) st.layoutMode = "trio";
    else if (total >= 4) st.layoutMode = "grid";
    syncHostRoomMetaToFirestore();
  }

  function kcEnterStudioGuestCallAudio() {
    try {
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.enterCallAudioMode === "function") {
        var rt = window.KCAndroidAudio.enterCallAudioMode(true);
        if (typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
          window.KCAndroidAudio.setBareLoudspeakerGuard(rt === "speaker" ? 1 : 0);
        }
      }
    } catch (eMgA) {}
  }

  function kcExitStudioGuestCallAudio() {
    try {
      // Zero side-effect guard: NEVER release call audio mode if Swar-Sabha or Chaupal Call is currently active!
      if (window.__KC_SS_ACTIVE_ROOM_ID__) return;
      if (window.chaupalSocialState && chaupalSocialState.activeCallSession) return;
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setBareLoudspeakerGuard === "function") {
        window.KCAndroidAudio.setBareLoudspeakerGuard(0);
      }
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.exitCallAudioMode === "function") {
        window.KCAndroidAudio.exitCallAudioMode();
      }
    } catch (eMgE) {}
  }

  function closeHostGuestRoom(silent) {
    var st = ensureStudioState();
    if (hostGuestRoomUnsub) { try { hostGuestRoomUnsub(); } catch (e) {} hostGuestRoomUnsub = null; }
    if (st.isGuestRoomOpen && st.guestRoomCode && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.guestRoomCode)
        .set({ active: false, updatedAt: Date.now() }, { merge: true }).catch(function() {});
    }
    Object.keys(st.guestPeers || {}).forEach(function(gid) {
      var gp = st.guestPeers[gid];
      if (gp) {
        try { if (gp.iceUnsub) gp.iceUnsub(); } catch (e) {}
        try { if (gp.pc) gp.pc.close(); } catch (e) {}
      }
      delete st.guestPeers[gid];
    });
    stopMultiGuestMixer();
    st.isGuestRoomOpen = false;
    if (!silent) kcExitStudioGuestCallAudio();
    st.spotlightId = "host";
    if (!silent) { renderStudioPane(); toast("अतिथि रूम बंद किया गया"); }
  }

  function removeHostGuestPeer(guestId) {
    var st = ensureStudioState();
    var gp = st.guestPeers && st.guestPeers[guestId];
    if (!gp) return;
    try { if (gp.iceUnsub) gp.iceUnsub(); } catch (e) {}
    try { if (gp.pc) gp.pc.close(); } catch (e) {}
    delete st.guestPeers[guestId];
    if (st.spotlightId === guestId) st.spotlightId = "host";
    syncMultiGuestAudioSources();
    if (Object.keys(st.guestPeers).length === 0) stopMultiGuestMixer();
    refreshLiveViewersWithCurrentStream();
    updateGuestLayoutAuto();
    renderStudioPane();
  }

  // [v186 REAL MULTI-GUEST ICE RESTART]: Sends real createOffer({ iceRestart: true }) SDP over Firestore (max 2 safe attempts, zero infinite loop!)
  function kcTriggerStudioIceRestart(pc, retryState, sendOfferFn) {
    if (!pc || pc.signalingState === "closed" || typeof sendOfferFn !== "function") return;
    var nowR = Date.now();
    retryState.iceRestartCount = Number(retryState.iceRestartCount || 0);
    if (retryState.iceRestartCount >= 2) return;
    if (retryState._iceRestartInFlight || (nowR - Number(retryState._lastIceRestartAt || 0)) < 3500) return;
    retryState.iceRestartCount += 1;
    retryState._iceRestartInFlight = true;
    retryState._lastIceRestartAt = nowR;
    try { if (typeof pc.restartIce === "function") pc.restartIce(); } catch (eRi) {}
    pc.createOffer({ iceRestart: true, offerToReceiveAudio: true, offerToReceiveVideo: true }).then(function(off) {
      off.sdp = optimizeSdpForUltraSmooth(off.sdp, 36000);
      return pc.setLocalDescription(off).then(function() { return off; });
    }).then(function(off) {
      return sendOfferFn(off);
    }).catch(function() {}).finally(function() {
      retryState._iceRestartInFlight = false;
    });
  }

  function acceptIncomingStudioGuest(roomRef, guestId, data) {
    var st = ensureStudioState();
    var pc = new RTCPeerConnection(getStudioIceConfig());
    var guestDocRef = roomRef.collection("guests").doc(guestId);
    var peerRec = { id: guestId, name: data.name || "अतिथि कवि", muted: false, pc: pc, stream: new MediaStream(), iceUnsub: null, state: "connecting" };
    st.guestPeers[guestId] = peerRec;

    if (hostCamStream) {
      hostCamStream.getTracks().forEach(function(tr) { try { pc.addTrack(tr, hostCamStream); } catch (e) {} });
    }
    pc.ontrack = function(ev) {
      if (ev.track) {
        if (!peerRec.stream.getTracks().some(function(x) { return x.id === ev.track.id; })) {
          peerRec.stream.addTrack(ev.track);
        }
        peerRec.state = "connected";
        syncMultiGuestAudioSources();
        updateGuestLayoutAuto();
        renderStudioPane();
        setTimeout(refreshLiveViewersWithCurrentStream, 450);
      }
    };
    pc.onicecandidate = function(ev) {
      if (ev.candidate) guestDocRef.collection("hostCandidates").add(ev.candidate.toJSON()).catch(function() {});
    };
    pc.onconnectionstatechange = function() {
      var cs = pc.connectionState || "";
      if (cs === "connected") {
        peerRec.state = "connected";
        peerRec.iceRestartCount = 0;
        syncMultiGuestAudioSources();
        updateGuestLayoutAuto();
        renderStudioPane();
        setTimeout(refreshLiveViewersWithCurrentStream, 400);
        toast("🎉 " + peerRec.name + " लाइव मंच पर जुड़ गए!");
      }
      else if (cs === "failed") {
        kcTriggerStudioIceRestart(pc, peerRec, function(off) {
          return guestDocRef.set({ hostRestartOffer: { type: off.type, sdp: off.sdp, at: Date.now() } }, { merge: true });
        });
      }
      else if (cs === "closed") removeHostGuestPeer(guestId);
    };

    pc.setRemoteDescription(new RTCSessionDescription(data.offer)).then(function() { return pc.createAnswer(); }).then(function(ans) {
      ans.sdp = optimizeSdpForUltraSmooth(ans.sdp, 36000);
      return pc.setLocalDescription(ans).then(function() { return ans; });
    }).then(function(ans) {
      return guestDocRef.set({ answer: { type: ans.type, sdp: ans.sdp }, status: "connected", answeredAt: Date.now() }, { merge: true });
    }).then(function() {
      peerRec.iceUnsub = guestDocRef.collection("guestCandidates").onSnapshot(function(snap) {
        snap.docChanges().forEach(function(c) { if (c.type === "added") { var cand = c.doc.data(); if (cand) pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function() {}); } });
      });
    }).catch(function() { removeHostGuestPeer(guestId); });
  }

  function openHostGuestRoom() {
    var st = ensureStudioState();
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") { toast("लाइव अतिथि रूम के लिए इंटरनेट आवश्यक है"); return; }
    closeHostGuestRoom(true);
    st.isGuestRoomOpen = true;
    // CRITICAL HARDWARE AEC ORDER: Enter Android MODE_IN_COMMUNICATION BEFORE opening/re-opening mic with echoCancellation:true!
    kcEnterStudioGuestCallAudio();
    var hasAecAlready = !!(st.isCameraReady && hostCamStream && hostCamStream.getAudioTracks && hostCamStream.getAudioTracks().some(function(t) {
      try { return t && t.readyState === "live" && t.getSettings && t.getSettings().echoCancellation === true; } catch (eS) { return false; }
    }));
    var prep = hasAecAlready ? Promise.resolve() : startStudioCamera(true);
    prep.then(function() {
      if (st.layoutMode === "solo") st.layoutMode = "split";
      var roomRef = db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.guestRoomCode);
      syncHostRoomMetaToFirestore();

      hostGuestRoomUnsub = roomRef.collection("guests").onSnapshot(function(snap) {
        snap.docChanges().forEach(function(chg) {
          var gid = chg.doc.id;
          var data = chg.doc.data() || {};
          if (chg.type === "removed" || data.status === "left" || data.status === "kicked") { removeHostGuestPeer(gid); return; }
          if (st.guestPeers[gid]) {
            var gRec = st.guestPeers[gid];
            gRec.muted = !!(data.selfMuted || data.forceMuted);
            var gv = document.getElementById("kcs18-guest-vid-" + gid);
            if (gv) gv.muted = !!gRec.muted;
            syncMultiGuestAudioSources();
            if (data.guestNeedsRestartAt && Number(data.guestNeedsRestartAt || 0) > Number(gRec._handledGuestNeedAt || 0) && gRec.pc && gRec.pc.signalingState !== "closed") {
              gRec._handledGuestNeedAt = Number(data.guestNeedsRestartAt || Date.now());
              kcTriggerStudioIceRestart(gRec.pc, gRec, function(offH) {
                return chg.doc.ref.set({ hostRestartOffer: { type: offH.type, sdp: offH.sdp, at: Date.now() } }, { merge: true });
              });
            } else if (data.hostRestartAnswer && Number(data.hostRestartAnswer.at || 0) > Number(gRec._appliedHostAnsAt || 0) && gRec.pc && gRec.pc.signalingState === "have-local-offer") {
              gRec._appliedHostAnsAt = Number(data.hostRestartAnswer.at || Date.now());
              gRec.pc.setRemoteDescription(new RTCSessionDescription({ type: data.hostRestartAnswer.type, sdp: data.hostRestartAnswer.sdp })).catch(function() {});
            } else if (data.offer && Number(data.restartAt || 0) > Number(gRec._appliedGuestRestartAt || 0) && gRec.pc && gRec.pc.signalingState !== "closed") {
              gRec._appliedGuestRestartAt = Number(data.restartAt || Date.now());
              gRec.pc.setRemoteDescription(new RTCSessionDescription({ type: data.offer.type, sdp: data.offer.sdp })).then(function() {
                return gRec.pc.createAnswer();
              }).then(function(ansR) {
                ansR.sdp = optimizeSdpForUltraSmooth(ansR.sdp, 36000);
                return gRec.pc.setLocalDescription(ansR).then(function() {
                  return chg.doc.ref.set({ answer: { type: ansR.type, sdp: ansR.sdp, at: Date.now() }, answeredAt: Date.now() }, { merge: true });
                });
              }).catch(function() {});
            }
          }
          if (data.offer && !st.guestPeers[gid]) {
            if (Object.keys(st.guestPeers).length >= 3) { chg.doc.ref.set({ status: "room_full" }, { merge: true }).catch(function() {}); return; }
            acceptIncomingStudioGuest(roomRef, gid, data);
          }
        });
      });
      toast("🤝 मल्टी-गेस्ट रूम तैयार: " + st.guestRoomCode + " (3 अतिथि जुड़ सकते हैं)");
      renderStudioPane();
    }).catch(function() {
      st.isGuestRoomOpen = false;
      kcExitStudioGuestCallAudio();
      renderStudioPane();
    });
  }

  // ---- GUEST-TO-GUEST FULL MESH (So Guest 1 ALSO sees & hears Guest 2 & Guest 3 live!) ----
  function closeGuestMeshPeer(otherGid) {
    var st = ensureStudioState();
    var mp = st.guestMeshPeers && st.guestMeshPeers[otherGid];
    if (!mp) return;
    try { if (mp.unsub) mp.unsub(); } catch (e) {}
    try { if (mp.pc) mp.pc.close(); } catch (e) {}
    delete st.guestMeshPeers[otherGid];
  }

  function ensureGuestToGuestPeer(roomRef, otherGid, otherName) {
    var st = ensureStudioState();
    if (!otherGid || otherGid === guestClientId || !hostCamStream) return;
    if (st.guestMeshPeers[otherGid]) {
      st.guestMeshPeers[otherGid].name = otherName || st.guestMeshPeers[otherGid].name;
      return;
    }

    var pairId = (guestClientId < otherGid) ? (guestClientId + "__" + otherGid) : (otherGid + "__" + guestClientId);
    var polite = guestClientId < otherGid;
    var pc = new RTCPeerConnection(getStudioIceConfig());
    var meshRef = roomRef.collection("mesh").doc(pairId);

    var entry = { id: otherGid, name: otherName || "अतिथि कवि", muted: false, pc: pc, stream: new MediaStream(), unsub: null, appliedOfferAt: 0, appliedAnswerAt: 0, iceQueue: [], seenCands: {} };
    st.guestMeshPeers[otherGid] = entry;

    hostCamStream.getTracks().forEach(function(tr) { try { pc.addTrack(tr, hostCamStream); } catch (e) {} });

    pc.ontrack = function(ev) {
      if (ev.track) {
        if (!entry.stream.getTracks().some(function(x) { return x.id === ev.track.id; })) entry.stream.addTrack(ev.track);
        renderStudioPane();
      }
    };
    pc.onicecandidate = function(ev) {
      if (!ev.candidate) return;
      var field = (guestClientId < otherGid) ? "candsA" : "candsB";
      var key = "c_" + Date.now() + "_" + Math.floor(Math.random() * 9999);
      var patch = {}; patch[field] = {}; patch[field][key] = ev.candidate.toJSON();
      meshRef.set(patch, { merge: true }).catch(function() {});
    };
    pc.onconnectionstatechange = function() {
      if (pc.connectionState === "connected") { entry.iceRestartCount = 0; }
      else if (pc.connectionState === "failed") {
        if (guestClientId < otherGid) {
          kcTriggerStudioIceRestart(pc, entry, function(off) {
            return meshRef.set({ offer: { from: guestClientId, type: off.type, sdp: off.sdp, at: Date.now() } }, { merge: true });
          });
        }
      }
    };

    entry.unsub = meshRef.onSnapshot(function(snap) {
      if (!snap.exists || !st.guestMeshPeers[otherGid]) return;
      var d = snap.data() || {};
      if (d.offer && d.offer.from === otherGid && Number(d.offer.at || 0) > entry.appliedOfferAt) {
        entry.appliedOfferAt = Number(d.offer.at || 0);
        var _rbM = (pc.signalingState !== "stable" && guestClientId > otherGid) ? pc.setLocalDescription({ type: "rollback" }).catch(function() {}) : Promise.resolve();
        _rbM.then(function() { return pc.setRemoteDescription(new RTCSessionDescription({ type: d.offer.type, sdp: d.offer.sdp })); }).then(function() {
          return pc.createAnswer();
        }).then(function(ans) {
          ans.sdp = optimizeSdpForUltraSmooth(ans.sdp, 36000);
          return pc.setLocalDescription(ans);
        }).then(function() {
          return meshRef.set({ answer: { from: guestClientId, type: pc.localDescription.type, sdp: pc.localDescription.sdp, at: Date.now() } }, { merge: true });
        }).then(function() {
          while (entry.iceQueue.length) { pc.addIceCandidate(new RTCIceCandidate(entry.iceQueue.shift())).catch(function() {}); }
        }).catch(function() {});
      }
      if (d.answer && d.answer.from === otherGid && pc.signalingState === "have-local-offer" && Number(d.answer.at || 0) > entry.appliedAnswerAt) {
        entry.appliedAnswerAt = Number(d.answer.at || 0);
        pc.setRemoteDescription(new RTCSessionDescription({ type: d.answer.type, sdp: d.answer.sdp })).then(function() {
          while (entry.iceQueue.length) { pc.addIceCandidate(new RTCIceCandidate(entry.iceQueue.shift())).catch(function() {}); }
        }).catch(function() {});
      }
      var remField = (guestClientId < otherGid) ? "candsB" : "candsA";
      var remCands = d[remField] || {};
      Object.keys(remCands).forEach(function(ck) {
        if (entry.seenCands[ck]) return;
        entry.seenCands[ck] = true;
        if (!remCands[ck]) return;
        if (pc.remoteDescription && pc.remoteDescription.type) pc.addIceCandidate(new RTCIceCandidate(remCands[ck])).catch(function() {});
        else entry.iceQueue.push(remCands[ck]);
      });
    });

    if (!polite) {
      setTimeout(function() {
        if (!st.guestMeshPeers[otherGid] || pc.signalingState !== "stable" || pc.localDescription) return;
        pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true }).then(function(off) {
          off.sdp = optimizeSdpForUltraSmooth(off.sdp, 36000);
          return pc.setLocalDescription(off);
        }).then(function() {
          return meshRef.set({ offer: { from: guestClientId, type: pc.localDescription.type, sdp: pc.localDescription.sdp, at: Date.now() } }, { merge: true });
        }).catch(function() {});
      }, 300);
    }
  }

  function startOpenRoomsWatcher() {
    if (openRoomsUnsub || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    openRoomsUnsub = db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").where("active", "==", true).onSnapshot(function(snap) {
      var list = [];
      var now = Date.now();
      snap.forEach(function(d) {
        var rd = Object.assign({ id: d.id }, d.data() || {});
        if (rd.active && (!rd.updatedAt || (now - Number(rd.updatedAt) < 10800000))) list.push(rd);
      });
      list.sort(function(a, b) { return Number(b.updatedAt || 0) - Number(a.updatedAt || 0); });
      var st = ensureStudioState();
      st.openStudioRooms = list;
      if (st.subMode === "guest" && !st.joinedAsGuestRoom) renderStudioPane();
    }, function() {});
    window.__KC_GLOBAL_UNSUBS__ = window.__KC_GLOBAL_UNSUBS__ || [];
    window.__KC_GLOBAL_UNSUBS__.push(function() {
      if (openRoomsUnsub) { try { openRoomsUnsub(); } catch (e) {} openRoomsUnsub = null; }
    });
  }

  function leaveStudioRoomAsGuest(silent) {
    var st = ensureStudioState();
    guestClientUnsubs.forEach(function(u) { try { u(); } catch (e) {} });
    guestClientUnsubs = [];
    guestClientIceQueue = [];
    if (guestRoomMetaUnsub) { try { guestRoomMetaUnsub(); } catch (e) {} guestRoomMetaUnsub = null; }
    if (guestRoomRosterUnsub) { try { guestRoomRosterUnsub(); } catch (e) {} guestRoomRosterUnsub = null; }
    if (guestLiveChatUnsub) { try { guestLiveChatUnsub(); } catch (e) {} guestLiveChatUnsub = null; }
    Object.keys(st.guestMeshPeers || {}).forEach(closeGuestMeshPeer);
    st.guestMeshPeers = {};
    if (guestClientPc) { try { guestClientPc.close(); } catch (e) {} guestClientPc = null; }
    if (st.joinedAsGuestRoom && guestClientId && typeof db !== "undefined" && db) {
      db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.joinedAsGuestRoom)
        .collection("guests").doc(guestClientId).set({ status: "left" }, { merge: true }).catch(function() {});
    }
    st.joinedAsGuestRoom = "";
    st.guestJoinStatus = "";
    st.guestRoomMeta = null;
    st.guestCamMuted = false;
    st.guestFullscreen = false;
    syncFullscreenChrome(false);
    guestClientReturnStream = null;
    guestClientId = "";
    if (!silent) { kcExitStudioGuestCallAudio(); stopStudioCamera(); toast("आप अतिथि मंच से बाहर आ गए"); renderStudioPane(); }
  }

  function bindGuestStageStreams() {
    var st = ensureStudioState();
    // 1. Host live video + audio
    var hv = document.getElementById("kcs18-guest-return-vid");
    if (hv && guestClientReturnStream) {
      if (hv.srcObject !== guestClientReturnStream) hv.srcObject = guestClientReturnStream;
      hv.muted = false; hv.volume = 1.0; hv.playsInline = true;
      hv.play().catch(function() {
        var ub = document.getElementById("kcs18-guest-unmute-pill");
        if (ub) ub.style.display = "inline-flex";
      });
    }
    // 2. Guest's OWN self-view HD camera (mirrored, muted locally to avoid echo!)
    var sv = document.getElementById("kcs18-guest-self-vid");
    if (sv && hostCamStream) {
      if (sv.srcObject !== hostCamStream) sv.srcObject = hostCamStream;
      sv.muted = true; sv.defaultMuted = true; sv.playsInline = true;
      var mir = (st.facingMode === "user" && st.mirrorFront) ? -1 : 1;
      sv.style.transform = "scaleX(" + mir + ") translateZ(0)";
      sv.style.objectFit = "cover";
      sv.play().catch(function() {});
    }
    // 3. Other connected Guests (Mesh video + audio!)
    Object.keys(st.guestMeshPeers || {}).forEach(function(oid) {
      var mp = st.guestMeshPeers[oid];
      if (!mp || !mp.stream) return;
      var ov = document.getElementById("kcs18-gmesh-vid-" + oid);
      if (ov) {
        if (ov.srcObject !== mp.stream) ov.srcObject = mp.stream;
        ov.muted = false; ov.volume = 1.0; ov.playsInline = true;
        ov.play().catch(function() {});
      }
    });
  }

  window.kcs16UnlockGuestAudio = function() {
    var ub = document.getElementById("kcs18-guest-unmute-pill");
    if (ub) ub.style.display = "none";
    var box = document.getElementById("kcs18-guest-stage");
    if (box) {
      box.querySelectorAll("video").forEach(function(v) {
        if (v.id === "kcs18-guest-self-vid") return;
        v.muted = false; v.volume = 1.0;
        if (v.srcObject) v.play().catch(function() {});
      });
    }
    toast("🔊 मंच की आवाज़ चालू हो गई ✓");
  };

  window.kcs16QuickJoinRoomCode = function(code) {
    var st = ensureStudioState();
    st.guestRoomCode = String(code || "").trim().toUpperCase();
    var cIn = document.getElementById("kcs18-join-code");
    if (cIn) cIn.value = st.guestRoomCode;
    joinGuestRoomFromForm(st.guestRoomCode);
  };

  function joinGuestRoomFromForm(explicitCode) {
    var st = ensureStudioState();
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") { toast("इंटरनेट कनेक्शन आवश्यक है"); return; }
    var codeIn = document.getElementById("kcs18-join-code");
    var nameIn = document.getElementById("kcs18-join-name");
    var code = String(explicitCode || (codeIn ? codeIn.value : st.guestRoomCode) || "").trim().toUpperCase();
    var nm = (nameIn ? nameIn.value.trim() : "") || st.lowerThirdPoet || getCurrentOwnerInfo().name || "अतिथि कवि";
    if (!code) { toast("कृपया रूम कोड दर्ज करें"); return; }

    leaveStudioRoomAsGuest(true);
    st.joinedAsGuestRoom = code;
    st.guestRoomCode = code;
    st.guestJoinStatus = "🎥 कैमरा व माइक तैयार हो रहे हैं…";
    renderStudioPane();

    // Enter Android MODE_IN_COMMUNICATION BEFORE startStudioCamera(true) so Guest mic opens inside Hardware AEC!
    kcEnterStudioGuestCallAudio();
    startStudioCamera(true).then(function(stream) {
      guestClientId = genId("gst");
      var roomRef = db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(code);
      var gDocRef = roomRef.collection("guests").doc(guestClientId);
      var pc = new RTCPeerConnection(getStudioIceConfig());
      guestClientPc = pc;
      guestClientReturnStream = new MediaStream();
      stream.getTracks().forEach(function(tr) { try { pc.addTrack(tr, stream); } catch (e) {} });

      pc.ontrack = function(ev) {
        if (ev.track) {
          if (!guestClientReturnStream.getTracks().some(function(x) { return x.id === ev.track.id; })) {
            guestClientReturnStream.addTrack(ev.track);
          }
          bindGuestStageStreams();
        }
      };
      pc.onicecandidate = function(ev) { if (ev.candidate) gDocRef.collection("guestCandidates").add(ev.candidate.toJSON()).catch(function() {}); };
      var guestRetryState = { iceRestartCount: 0, _iceRestartInFlight: false, _lastIceRestartAt: 0, _appliedHostRestAt: 0, _appliedAnsAt: 0 };
      pc.onconnectionstatechange = function() {
        var cs = pc.connectionState || "";
        if (cs === "connected") { guestRetryState.iceRestartCount = 0; st.guestJoinStatus = "🟢 लाइव मंच से जुड़ गए! आप व सभी वक्ता स्क्रीन पर लाइव हैं ✓"; renderStudioPane(); }
        else if (cs === "failed") {
          // [v201 ZERO-GLARE ICE RESTART]: Host is sole offerer — Guest signals guestNeedsRestartAt instead of colliding offers!
          if (guestRetryState.iceRestartCount < 2 && (Date.now() - Number(guestRetryState._lastIceRestartAt || 0)) >= 3500) {
            guestRetryState.iceRestartCount += 1;
            guestRetryState._lastIceRestartAt = Date.now();
            gDocRef.set({ guestNeedsRestartAt: guestRetryState._lastIceRestartAt }, { merge: true }).catch(function() {});
          }
        }
      };

      // Subscribe to Host Room Metadata (layout, frame, orientation, pinned poem, live chat!)
      var subscribedBroadcastId = "";
      guestRoomMetaUnsub = roomRef.onSnapshot(function(doc) {
        if (!doc.exists) return;
        var md = doc.data() || {};
        if (md.active === false) {
          toast("संचालक ने अतिथि मंच समाप्त कर दिया है");
          leaveStudioRoomAsGuest(false);
          return;
        }
        st.guestRoomMeta = md;
        st.guestHostName = md.hostName || "संचालक";
        if (md.liveBroadcastId && md.liveBroadcastId !== subscribedBroadcastId) {
          subscribedBroadcastId = md.liveBroadcastId;
          if (guestLiveChatUnsub) { try { guestLiveChatUnsub(); } catch (e) {} }
          guestLiveChatUnsub = db.collection(ROOT_COL).doc("studio_live_chat").collection(subscribedBroadcastId)
            .orderBy("createdAt", "desc").limit(25).onSnapshot(function(snap) {
              var arr = []; snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data())); });
              st.liveComments = arr.reverse();
              renderLiveChatPanelInPlace();
            });
        }
        renderStudioPane();
      });

      // Subscribe to Other Guests Roster -> Full Guest<->Guest WebRTC Mesh!
      guestRoomRosterUnsub = roomRef.collection("guests").onSnapshot(function(snap) {
        var aliveOthers = {};
        snap.forEach(function(d) {
          var gid = d.id;
          var gd = d.data() || {};
          if (gid === guestClientId) return;
          if (gd.status === "left" || gd.status === "kicked") return;
          aliveOthers[gid] = gd;
          ensureGuestToGuestPeer(roomRef, gid, gd.name || "अतिथि कवि");
        });
        Object.keys(st.guestMeshPeers || {}).forEach(function(oid) {
          if (!aliveOthers[oid]) { closeGuestMeshPeer(oid); renderStudioPane(); }
        });
      });

      st.guestJoinStatus = "📡 संचालक के मंच से जुड़ रहे हैं…";
      renderStudioPane();
      return pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true }).then(function(off) {
        off.sdp = optimizeSdpForUltraSmooth(off.sdp, 36000);
        return pc.setLocalDescription(off).then(function() {
          return gDocRef.set({ name: nm, offer: { type: off.type, sdp: off.sdp }, status: "joining", selfMuted: !!st.micMuted, joinedAt: Date.now() });
        });
      }).then(function() {
        var u1 = gDocRef.onSnapshot(function(snap) {
          var d = snap.data() || {};
          if (d.status === "kicked") { toast("संचालक ने आपको मंच से हटाया"); leaveStudioRoomAsGuest(false); return; }
          if (d.status === "room_full") { toast("रूम में अधिकतम 3 अतिथि जुड़ चुके हैं"); leaveStudioRoomAsGuest(false); return; }
          if (d.forceMuted && !st.micMuted) {
            st.micMuted = true;
            if (hostCamStream) hostCamStream.getAudioTracks().forEach(function(t) { t.enabled = false; });
            toast("🔇 संचालक ने आपका माइक म्यूट किया है");
            renderStudioPane();
          }
          if (d.hostRestartOffer && Number(d.hostRestartOffer.at || 0) > guestRetryState._appliedHostRestAt && pc.signalingState !== "closed") {
            guestRetryState._appliedHostRestAt = Number(d.hostRestartOffer.at || Date.now());
            var _rbG = (pc.signalingState !== "stable") ? pc.setLocalDescription({ type: "rollback" }).catch(function() {}) : Promise.resolve();
            _rbG.then(function() { return pc.setRemoteDescription(new RTCSessionDescription({ type: d.hostRestartOffer.type, sdp: d.hostRestartOffer.sdp })); }).then(function() {
              return pc.createAnswer();
            }).then(function(ansH) {
              ansH.sdp = optimizeSdpForUltraSmooth(ansH.sdp, 36000);
              return pc.setLocalDescription(ansH).then(function() {
                return gDocRef.set({ hostRestartAnswer: { type: ansH.type, sdp: ansH.sdp, at: Date.now() } }, { merge: true });
              });
            }).catch(function() {});
          }
          var ansAtG = Number((d.answer && d.answer.at) || d.answeredAt || 1);
          if (d.answer && pc.signalingState === "have-local-offer" && ansAtG > guestRetryState._appliedAnsAt) {
            guestRetryState._appliedAnsAt = ansAtG;
            pc.setRemoteDescription(new RTCSessionDescription(d.answer)).then(function() {
              var qG = guestClientIceQueue.slice();
              guestClientIceQueue = [];
              qG.forEach(function(qc) { pc.addIceCandidate(new RTCIceCandidate(qc)).catch(function() {}); });
            }).catch(function() {});
          }
        });
        var u2 = gDocRef.collection("hostCandidates").onSnapshot(function(snap) {
          snap.docChanges().forEach(function(c) {
            if (c.type === "added") {
              var cand = c.doc.data();
              if (!cand) return;
              if (pc.remoteDescription && pc.remoteDescription.type) pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function() {});
              else guestClientIceQueue.push(cand);
            }
          });
        });
        guestClientUnsubs.push(u1, u2);
      });
    }).catch(function(err) {
      st.joinedAsGuestRoom = "";
      kcExitStudioGuestCallAudio();
      st.guestJoinStatus = "⚠️ जुड़ने में त्रुटि: " + (err && err.message ? err.message : "कैमरा अनुमति जाँचें");
      renderStudioPane();
    });
  }

/* ---------------- 7. SECRET TELEPROMPTER ENGINE ---------------- */
  var tpRafId = null;
  var tpLastTs = 0;
  var tpFloatY = 0;
  var tpLastAppliedTop = -1;
  var tpTouchHolding = false;
  var tpTouchResumeAt = 0;
  var KC_TP_SPEEDS = [0.25, 0.4, 0.6, 0.8, 1.0, 1.25, 1.5, 2.0];

  // [v273 SCIENTIFIC 2-MODE TELEPROMPTER ENGINE]: Stanza-by-Stanza (Repetition/Commentary Safe) + Line-Height-Normalized Scroll + Optional Active-Stanza Caption Bar!
  function kcSplitTextIntoTpStanzas(rawText, poemLang) {
    var clean = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!clean) return [];
    if (typeof window.kcFormatPoemDisplayText === "function") clean = window.kcFormatPoemDisplayText(clean, poemLang || "हिन्दी");
    var rawBlocks = clean.split(/\n\s*\n+/);
    var out = [];
    for (var bi = 0; bi < rawBlocks.length; bi++) {
      var lines = rawBlocks[bi].split("\n").map(function(l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) continue;
      for (var j = 0; j < lines.length; j += 2) out.push(lines.slice(j, j + 2).join("\n"));
    }
    return out;
  }

  function kcGetActiveTpCaptionText(st) {
    if (!st || !st.showCaptionBar || st.cleanScreenHud) return "";
    var list = kcSplitTextIntoTpStanzas(st.teleprompterText, st.tpPoemLang);
    if (!list.length) return "";
    var idx = Math.max(0, Math.min(list.length - 1, Number(st.tpStanzaIdx || 0)));
    return list[idx] || "";
  }

  function syncCaptionBarInPlace() {
    var st = ensureStudioState();
    var capEl = document.getElementById("kcs18-caption-bar");
    var txt = kcGetActiveTpCaptionText(st);
    if (capEl) {
      capEl.textContent = txt;
      capEl.classList.toggle("show", !!txt);
      capEl.classList.toggle("no-lt", !(st.showLowerThird && (st.lowerThirdPoet || st.lowerThirdPoem)));
    }
    var cBtn = document.getElementById("kcs18-tp-cap-btn");
    if (cBtn) {
      cBtn.classList.toggle("on", !!st.showCaptionBar);
      cBtn.textContent = st.showCaptionBar ? "💬 पट्टी:ON" : "💬 पट्टी";
    }
    mgOverlaySig = "";
  }

  function bindTpTouchGuard(sc) {
    if (!sc || sc._kcTpTouchBound) return;
    sc._kcTpTouchBound = true;
    var downY = 0, downAt = 0;
    var onDown = function(ev) {
      tpTouchHolding = true;
      downY = (ev && ev.touches && ev.touches[0]) ? ev.touches[0].clientY : ((ev && typeof ev.clientY === "number") ? ev.clientY : 0);
      downAt = Date.now();
    };
    var onUp = function(ev) {
      tpTouchHolding = false;
      var upY = (ev && ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0].clientY : ((ev && typeof ev.clientY === "number") ? ev.clientY : downY);
      var isTap = (Math.abs(upY - downY) < 8 && (Date.now() - downAt) < 260);
      var st = ensureStudioState();
      if (isTap && st.tpMode === "scroll" && !(ev && ev.target && ev.target.closest && ev.target.closest("button"))) {
        st.tpScrolling = !st.tpScrolling;
        tpLastTs = 0; tpLastAppliedTop = -1;
        if (st.tpScrolling && !tpRafId) tpRafId = requestAnimationFrame(stepTeleprompter);
        syncTpInPlace();
      }
      tpFloatY = sc.scrollTop;
      tpLastAppliedTop = sc.scrollTop;
      tpLastTs = 0;
      tpTouchResumeAt = Date.now() + 260;
    };
    sc.addEventListener("touchstart", onDown, { passive: true });
    sc.addEventListener("touchend", onUp, { passive: true });
    sc.addEventListener("touchcancel", function() { tpTouchHolding = false; }, { passive: true });
    sc.addEventListener("pointerdown", function(ev) { if (ev && ev.pointerType === "touch") return; onDown(ev); }, { passive: true });
    sc.addEventListener("pointerup", function(ev) { if (ev && ev.pointerType === "touch") return; onUp(ev); }, { passive: true });
  }

  function stepTeleprompter(ts) {
    var st = ensureStudioState();
    if (!st.showTeleprompter || !st.tpScrolling || st.tpMode !== "scroll") { tpRafId = null; tpLastTs = 0; return; }
    var sc = document.getElementById("kcs18-tp-scroll");
    if (sc) {
      bindTpTouchGuard(sc);
      if (tpTouchHolding || Date.now() < tpTouchResumeAt) {
        tpFloatY = sc.scrollTop;
        tpLastAppliedTop = sc.scrollTop;
        tpLastTs = ts;
        tpRafId = requestAnimationFrame(stepTeleprompter);
        return;
      }
      if (!tpLastTs) {
        tpLastTs = ts;
        tpFloatY = sc.scrollTop;
        tpLastAppliedTop = sc.scrollTop;
      } else {
        if (tpLastAppliedTop >= 0 && Math.abs(sc.scrollTop - tpLastAppliedTop) > 6) {
          tpFloatY = sc.scrollTop;
        }
        var elapsedTp = ts - tpLastTs;
        if (st.isRecording && elapsedTp < 32) {
          tpRafId = requestAnimationFrame(stepTeleprompter);
          return;
        }
        var dt = Math.min(64, Math.max(0, elapsedTp));
        tpLastTs = ts;
        var spd = Math.max(0.2, Math.min(2.5, Number(st.tpSpeed || 0.6)));
        var lhPx = Math.max(22, Number(st.tpFontSize || 17) * 1.82);
        tpFloatY += (dt / 1000) * lhPx * 0.55 * spd;
        var maxScroll = Math.max(0, sc.scrollHeight - sc.clientHeight);
        if (maxScroll <= 1) {
          tpRafId = requestAnimationFrame(stepTeleprompter);
          return;
        }
        if (tpFloatY >= maxScroll - 0.5) {
          sc.scrollTop = maxScroll;
          tpFloatY = maxScroll;
          tpLastAppliedTop = sc.scrollTop;
          st.tpScrolling = false; syncTpInPlace(); tpRafId = null; tpLastTs = 0; return;
        }
        sc.scrollTop = tpFloatY;
        tpLastAppliedTop = sc.scrollTop;
      }
    }
    tpRafId = requestAnimationFrame(stepTeleprompter);
  }

  function syncTpInPlace() {
    var st = ensureStudioState();
    var box = document.getElementById("kcs18-tp-box");
    if (box) box.classList.toggle("open", !!st.showTeleprompter);
    var isStanza = (st.tpMode !== "scroll");
    var mBtn = document.getElementById("kcs18-tp-mode");
    if (mBtn) {
      mBtn.textContent = isStanza ? "📖 बंद" : "📜 स्क्रॉल";
      mBtn.classList.toggle("on", isStanza);
    }
    var sc = document.getElementById("kcs18-tp-scroll");
    if (sc) {
      bindTpTouchGuard(sc);
      sc.style.fontSize = (st.tpFontSize || 17) + "px";
      if (isStanza) {
        var stanzas = kcSplitTextIntoTpStanzas(st.teleprompterText, st.tpPoemLang);
        if (!stanzas.length) {
          sc.innerHTML = "<div style=\"opacity:0.75;\">✏️ एडिट से कविता जोड़ें</div>";
        } else {
          var idx = Math.max(0, Math.min(stanzas.length - 1, Number(st.tpStanzaIdx || 0)));
          st.tpStanzaIdx = idx;
          var curTxt = stanzas[idx];
          var nxtTxt = (idx + 1 < stanzas.length) ? stanzas[idx + 1] : "";
          sc.innerHTML =
            "<div style=\"padding:7px 9px;border-radius:9px;background:rgba(247,220,139,0.14);border-left:3px solid #FDE047;color:#FFFDF7;font-weight:700;margin-bottom:6px;cursor:pointer;\" onclick=\"kcs16Action('tpStep',1)\" title=\"अगला बंद लाने हेतु टैप करें\">" + safeEsc(curTxt) + "</div>" +
            (nxtTxt ? ("<div style=\"opacity:0.55;font-size:0.84em;padding:3px 6px;color:#F7DC8B;\">अगला: " + safeEsc(nxtTxt) + "</div>") : "<div style=\"opacity:0.55;font-size:0.84em;padding:3px 6px;color:#F7DC8B;\">✦ अन्तिम बंद ✦</div>") +
            "<div style=\"display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:5px;padding-top:5px;border-top:1px dashed rgba(247,220,139,0.28);font-size:11px;color:#FDE68A;\">" +
              "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('tpStep',-1)\" " + (idx <= 0 ? "disabled" : "") + ">◀ पिछला</button>" +
              "<span>बंद " + (idx + 1) + " / " + stanzas.length + " • टैप = अगला</span>" +
              "<button type=\"button\" class=\"kcs18-tp-btn on\" onclick=\"kcs16Action('tpStep',1)\" " + (idx >= stanzas.length - 1 ? "disabled" : "") + ">अगला ▶</button>" +
            "</div>";
          sc.scrollTop = 0;
        }
      } else {
        var dispScrollTxt = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(st.teleprompterText || "", st.tpPoemLang || "हिन्दी") : (st.teleprompterText || "");
        if (sc.getAttribute("data-tp-mode") !== "scroll" || sc.textContent !== dispScrollTxt) {
          sc.textContent = dispScrollTxt;
          sc.scrollTop = 0;
          tpFloatY = 0; tpLastAppliedTop = 0; tpLastTs = 0;
        }
      }
      sc.setAttribute("data-tp-mode", isStanza ? "stanza" : "scroll");
    }
    var pBtn = document.getElementById("kcs18-tp-play");
    if (pBtn) {
      pBtn.style.display = isStanza ? "none" : "";
      pBtn.textContent = st.tpScrolling ? "⏸️ रोकें" : "▶️ चलाएँ";
      pBtn.classList.toggle("on", !!st.tpScrolling);
    }
    var sBtn = document.getElementById("kcs18-tp-spd");
    if (sBtn) {
      sBtn.style.display = isStanza ? "none" : "";
      sBtn.textContent = (st.tpSpeed || 0.6) + "x";
    }
    document.querySelectorAll(".kcs18-tp-spd-step").forEach(function(elS) { elS.style.display = isStanza ? "none" : ""; });
    syncCaptionBarInPlace();
  }

  /* ---------------- 8. LIVE BROADCAST ENGINE ---------------- */
  function renderLiveChatPanelInPlace() {
    var st = ensureStudioState();
    var list = st.liveComments || [];
    var htmlStr = list.length
      ? list.map(function(c) { return "<div style=\"margin-bottom:5px;\"><strong style=\"color:var(--primary);\">" + safeEsc(c.author || "श्रोता") + ":</strong> " + safeEsc(c.text || "") + "</div>"; }).join("")
      : "<div style=\"color:var(--text-muted); font-size:12px;\">अभी कोई लाइव टिप्पणी नहीं — दर्शकों के संदेश यहाँ दिखेंगे।</div>";
    ["kcs16-viewer-chat-list", "kcs18-host-chat-list"].forEach(function(cid) {
      var el = document.getElementById(cid);
      if (el) { el.innerHTML = htmlStr; el.scrollTop = el.scrollHeight; }
    });
  }

  function sendStudioStageDaad(daadText) {
    var txt = daadText || "👏 वाह! वाह!";
    spawnFloatingDaad(txt);
    var st = ensureStudioState();
    var bId = st.liveBroadcastId || viewerActiveBroadcastId;
    if (bId && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      var owner = getCurrentOwnerInfo();
      db.collection(ROOT_COL).doc("studio_live_chat").collection(bId).add({
        author: owner.name || "श्रोता",
        text: txt,
        isDaad: true,
        kind: "daad",
        createdAt: Date.now()
      }).catch(function() {});
    }
    toast(txt + " दाद भेजी गई!");
  }

  function cleanupHostLiveRtc() {
    hostLiveUnsubs.forEach(function(u) { try { u(); } catch (e) {} });
    hostLiveUnsubs = [];
    Object.keys(hostLivePeers).forEach(function(pid) { try { hostLivePeers[pid].close(); } catch (e) {} });
    Object.keys(hostLiveDiscTimers || {}).forEach(function(k) { try { clearTimeout(hostLiveDiscTimers[k]); } catch (e) {} });
    hostLiveDiscTimers = {};
    Object.keys(hostLiveIceUnsubs || {}).forEach(function(kI) { try { if (hostLiveIceUnsubs[kI]) hostLiveIceUnsubs[kI](); } catch (eI) {} });
    hostLiveIceUnsubs = {};
    hostLivePeers = {};
    hostLiveIceQueues = {};
    if (liveTimerInt) { clearInterval(liveTimerInt); liveTimerInt = null; }
    if (liveHeartbeatInt) { clearInterval(liveHeartbeatInt); liveHeartbeatInt = null; }
    if (liveRelayInt) { clearInterval(liveRelayInt); liveRelayInt = null; }
  }

  function startStudioLiveBroadcast(notifyMembersOnStart) {
    var st = ensureStudioState();
    if (st.isLiveOnApp) return Promise.resolve(true);
    var needCam = (st.liveSourceMode === "app");
    if (!needCam && !String(st.liveStreamUrl || "").trim()) { toast("कृपया बाहरी लाइव स्ट्रीम / प्रसारण लिंक दर्ज करें"); return Promise.resolve(false); }
    if (needCam && window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
      window._kcStudioPausedSwarSabha = true;
      window.kcPauseSwarSabhaForInAppCall(true);
    }

    var prep = (needCam && (!st.isCameraReady || !hostCamStream)) ? startStudioCamera(true) : Promise.resolve(hostCamStream);
    return prep.then(function() {
      if (needCam && !hostCamStream) {
        toast("⚠️ कैमरा उपलब्ध नहीं हुआ — लाइव प्रसारण शुरू नहीं हुआ");
        if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
          window._kcStudioPausedSwarSabha = false;
          window.kcPauseSwarSabhaForInAppCall(false);
        }
        return false;
      }
      if (needCam && Number(st.countdownSec || 0) > 0) {
        return new Promise(function(resCd) { runCountdown(Number(st.countdownSec), function() { resCd(true); }, function() { resCd(false); }); });
      }
      return true;
    }).then(function(goOk) {
      if (!goOk) {
        if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
          window._kcStudioPausedSwarSabha = false;
          window.kcPauseSwarSabhaForInAppCall(false);
        }
        return false;
      }
      var bId = genId("live_kcs18");
      var owner = getCurrentOwnerInfo();
      var startNow = Date.now();
      st.liveBroadcastId = bId; st.isLiveOnApp = true; st.pendingEndChoice = false; st.liveElapsedSec = 0; liveStartMs = startNow;
      var liveRec = {
        id: bId, broadcastId: bId,
        title: st.liveTitle || "काव्य चौपाल — सजीव काव्य प्रसारण",
        url: needCam ? "" : String(st.liveStreamUrl || "").trim(),
        category: "🔴 LIVE • " + (st.liveSourceMode === "vmix" ? "स्टूडियो लाइव प्रसारण" : (st.liveSourceMode === "external" ? "YouTube / FB लाइव" : "चौपाल HD लाइव")),
        date: "अभी सजीव (LIVE)", orientation: (st.liveSourceMode === "vmix" ? "horizontal" : st.orientation), thumb: captureVideoSnapshotDataUrl(480),
        ownerUid: owner.uid, ownerEmail: owner.email, liveSourceMode: st.liveSourceMode || "app", isLive: true, createdAt: startNow, updatedAt: startNow, heartbeatAt: needCam ? startNow : 0
      };
      if (typeof state !== "undefined" && Array.isArray(state.videos)) state.videos.unshift(liveRec);
      if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", bId, liveRec);

      if (needCam && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined" && hostCamStream) {
        // [v186 P2P VIEWER CAP & STALE CLEANUP]: Cap direct outbound video peers at 6 so Host phone never overheats/freezes; viewers 7+ auto-use live_relay!
        var MAX_LIVE_RTC_PEERS = 6;
        hostLiveDiscTimers = {};
        var capHintShown = false;
        var dropLiveViewerPeer = function(vPid) {
          if (hostLiveDiscTimers[vPid]) { clearTimeout(hostLiveDiscTimers[vPid]); delete hostLiveDiscTimers[vPid]; }
          if (hostLiveIceUnsubs[vPid]) { try { hostLiveIceUnsubs[vPid](); } catch (eDrU) {} delete hostLiveIceUnsubs[vPid]; }
          if (hostLivePeers[vPid]) { try { hostLivePeers[vPid].close(); } catch (eDrP) {} delete hostLivePeers[vPid]; }
          delete hostLiveIceQueues[vPid];
        };
        var bDocRef = db.collection(ROOT_COL).doc("studio_live_viewers").collection("broadcasts").doc(bId);
        var uPeers = bDocRef.collection("peers").onSnapshot(function(snap) {
          st.viewerCount = snap.size;
          var vp = document.getElementById("kcs18-viewer-pill");
          if (vp) { vp.style.display = "inline-flex"; vp.textContent = "👁️ " + st.viewerCount; }
          snap.docChanges().forEach(function(chg) {
            var pid = chg.doc.id;
            if (chg.type === "removed") {
              dropLiveViewerPeer(pid);
              return;
            }
            if (chg.type !== "added") return;
            var pd = chg.doc.data() || {};
            if (!pd.offer || hostLivePeers[pid] || !hostCamStream) return;
            var pRef = bDocRef.collection("peers").doc(pid);
            var activeRtcCnt = Object.keys(hostLivePeers).length;
            if (activeRtcCnt >= MAX_LIVE_RTC_PEERS) {
              pRef.set({ relayOnly: true, reason: "p2p_cap_6", updatedAt: Date.now() }, { merge: true }).catch(function() {});
              if (!capHintShown) {
                capHintShown = true;
                toast("📢 6+ दर्शक जुड़े — अतिरिक्त दर्शक रिले फ़ीड पर हैं। बड़े कार्यक्रम हेतु 🔴 1-क्लिक YouTube/FB लाइव चलाएँ!");
              }
              return;
            }
            var pc = new RTCPeerConnection(getStudioIceConfig());
            hostLivePeers[pid] = pc;
            // [v156 ICE CANDIDATE QUEUE]: Buffer early viewer ICE candidates until remoteDescription is set!
            hostLiveIceQueues[pid] = [];
            var liveOut = getActiveBroadcastOutputStream() || hostCamStream;
            liveOut.getTracks().forEach(function(tr) { pc.addTrack(tr, liveOut); });
            pc.onicecandidate = function(ev) { if (ev.candidate) pRef.collection("hostCandidates").add(ev.candidate.toJSON()).catch(function() {}); };
            pc.onconnectionstatechange = function() {
              var pcs = pc.connectionState || "";
              if (pcs === "connected") {
                if (hostLiveDiscTimers[pid]) { clearTimeout(hostLiveDiscTimers[pid]); delete hostLiveDiscTimers[pid]; }
              } else if (pcs === "disconnected") {
                if (!hostLiveDiscTimers[pid]) {
                  hostLiveDiscTimers[pid] = setTimeout(function() {
                    delete hostLiveDiscTimers[pid];
                    if (hostLivePeers[pid] === pc && (pc.connectionState === "disconnected" || pc.connectionState === "failed")) {
                      dropLiveViewerPeer(pid);
                    }
                  }, 8000);
                }
              } else if (pcs === "failed" || pcs === "closed") {
                dropLiveViewerPeer(pid);
              }
            };
            pc.setRemoteDescription(new RTCSessionDescription(pd.offer)).then(function() {
              var qList = hostLiveIceQueues[pid] || [];
              hostLiveIceQueues[pid] = [];
              qList.forEach(function(qc) { pc.addIceCandidate(new RTCIceCandidate(qc)).catch(function() {}); });
              return pc.createAnswer();
            }).then(function(ans) {
              ans.sdp = optimizeSdpForUltraSmooth(ans.sdp, 36000);
              return pc.setLocalDescription(ans).then(function() { return pRef.set({ answer: { type: ans.type, sdp: ans.sdp } }, { merge: true }); });
            }).catch(function() {});
            var uVc = pRef.collection("viewerCandidates").onSnapshot(function(cs) {
              cs.docChanges().forEach(function(cc) {
                if (cc.type === "added") {
                  var c = cc.doc.data();
                  if (!c) return;
                  if (pc.remoteDescription && pc.remoteDescription.type) pc.addIceCandidate(new RTCIceCandidate(c)).catch(function() {});
                  else if (hostLiveIceQueues[pid]) hostLiveIceQueues[pid].push(c);
                }
              });
            });
            if (hostLiveIceUnsubs[pid]) { try { hostLiveIceUnsubs[pid](); } catch (ePrevVc) {} }
            hostLiveIceUnsubs[pid] = uVc;
          });
        });
        hostLiveUnsubs.push(uPeers);
        var uChat = db.collection(ROOT_COL).doc("studio_live_chat").collection(bId).orderBy("createdAt", "desc").limit(30).onSnapshot(function(snap) {
          var arr = []; snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data())); });
          st.liveComments = arr.reverse(); renderLiveChatPanelInPlace();
        });
        hostLiveUnsubs.push(uChat);
        var _lrTickV160 = 0;
        var pushLiveRelayFrame = function(forceFirst) {
          if (!st.isLiveOnApp || !db) return;
          _lrTickV160++;
          // [v160 QUOTA-SMART LIVE RELAY] + [v242 ZERO-IDLE-RELAY-WRITE]: 0 writes at 0 viewers, 20s cadence for 1-6 WebRTC viewers, 10s for 7+ relay viewers!
          if (!forceFirst && !st.viewerCount) return;
          if (!forceFirst && st.viewerCount <= MAX_LIVE_RTC_PEERS && (_lrTickV160 % 2 !== 0)) return;
          var snapImg = captureVideoSnapshotDataUrl(360);
          if (snapImg) db.collection(ROOT_COL).doc("live_relay").set({ active: true, broadcastId: bId, frameData: snapImg, updatedAt: Date.now() }, { merge: true }).catch(function() {});
        };
        setTimeout(function() { pushLiveRelayFrame(true); }, 800);
        if (liveRelayInt) clearInterval(liveRelayInt);
        liveRelayInt = setInterval(function() { pushLiveRelayFrame(false); }, 10000);
        if (liveHeartbeatInt) clearInterval(liveHeartbeatInt);
        liveHeartbeatInt = setInterval(function() {
          if (!st.isLiveOnApp || !db || !bId) return;
          var hbNow = Date.now();
          db.collection(ROOT_COL).doc("videos").collection("items").doc(bId).set({ isLive: true, heartbeatAt: hbNow, updatedAt: hbNow }, { merge: true }).catch(function() {});
        }, 60000);
        if (st.autoRecordLive && !st.isRecording) beginHardwareRecording(true);
      }

      if (liveTimerInt) clearInterval(liveTimerInt);
      liveTimerInt = setInterval(function() {
        if (!st.isLiveOnApp) return;
        st.liveElapsedSec = Math.floor((Date.now() - liveStartMs) / 1000);
        var txtEl = document.getElementById("kcs18-status-text");
        if (txtEl) txtEl.textContent = "LIVE • " + fmtSec(st.liveElapsedSec);
      }, 1000);

      // [v264 UNIVERSAL LIVE BROADCAST NOTIFICATION]: Notify members on EVERY Studio Live start (App HD, vMix/OBS, External & Emergency)!
      if (typeof pushNotification === "function") {
        var liveNotifT = notifyMembersOnStart ? "🚨 त्वरित सुरक्षित लाइव शुरू!" : ("🔴 सजीव प्रसारण शुरू: " + (liveRec.title || "काव्य चौपाल लाइव"));
        var liveNotifB = (owner.name || "काव्य चौपाल") + " अभी लाइव हैं — तुरंत जुड़ें!";
        pushNotification(liveNotifT, liveNotifB, "live_broadcast", bId, "");
      }
      syncHostRoomMetaToFirestore();
      acquireStudioWakeLock();
      if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
      if (typeof renderVideosPane === "function") renderVideosPane();
      renderStudioPane();
      toast("🔴 अल्ट्रा-HD सजीव प्रसारण शुरू ✓");
      return true;
    }).catch(function() {
      if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
        window._kcStudioPausedSwarSabha = false;
        window.kcPauseSwarSabhaForInAppCall(false);
      }
      return false;
    });
  }

  function requestEndStudioLive() {
    var st = ensureStudioState();
    if (!st.isLiveOnApp) return;
    st.pendingEndChoice = true;
    renderStudioPane();
  }


  /* ---------------- ULTRA-SIMPLE 1-CLICK LIVE ENGINE (FB Graph LIVE_NOW + YT Auto-Start + Emergency Safe Live) ---------------- */
  var KC_RTMP_PREFS_KEY = "kc_rtmp_local_prefs_v1";
  var KC_FB_GRAPH_VER = "v21.0";
  var KC_DEFAULT_YT_RTMP = "rtmps://a.rtmps.youtube.com/live2/";
  var KC_DEFAULT_FB_RTMP = "rtmps://live-api-s.facebook.com:443/rtmp/";

  function kcLoadRtmpPrefs() {
    var def = {
      livePreset: "fb",       // "fb" | "yt" | "both"
      ytEnabled: false,
      ytUrl: KC_DEFAULT_YT_RTMP,
      ytKey: "",
      fbEnabled: true,
      fbMode: "auto",         // "auto" (Graph LIVE_NOW 1-click!) | "key" (Persistent Stream Key)
      fbUrl: KC_DEFAULT_FB_RTMP,
      fbKey: "",
      fbPageId: "",
      fbPageToken: "",
      fbPageName: "",
      fbPrivacy: "EVERYONE",
      customEnabled: false,
      customUrl: "",
      customKey: "",
      quality: "720p",
      sendTeleprompter: true,
      publicWatchUrl: "",
      announceInApp: true,
      editFb: false,
      editYt: false
    };
    try {
      var saved = JSON.parse(localStorage.getItem(KC_RTMP_PREFS_KEY) || "{}") || {};
      var merged = Object.assign(def, saved);
      // Infer preset seamlessly for users upgrading from previous build
      if (!saved.livePreset) {
        if (merged.fbEnabled && merged.ytEnabled) merged.livePreset = "both";
        else if (merged.ytEnabled && !merged.fbEnabled) merged.livePreset = "yt";
        else merged.livePreset = "fb";
      }
      if (merged.livePreset === "fb") { merged.fbEnabled = true; merged.ytEnabled = false; }
      else if (merged.livePreset === "yt") { merged.fbEnabled = false; merged.ytEnabled = true; }
      else if (merged.livePreset === "both") { merged.fbEnabled = true; merged.ytEnabled = true; }
      return merged;
    } catch (e) { return def; }
  }

  function kcSaveRtmpPrefs(p) {
    try {
      // Strictly device-local storage ONLY — NEVER uploaded to Firestore / cloud!
      localStorage.setItem(KC_RTMP_PREFS_KEY, JSON.stringify({
        livePreset: String(p.livePreset || "fb"),
        ytEnabled: !!p.ytEnabled,
        ytUrl: String(p.ytUrl || KC_DEFAULT_YT_RTMP).trim(),
        ytKey: String(p.ytKey || "").trim(),
        fbEnabled: !!p.fbEnabled,
        fbMode: (p.fbMode === "key") ? "key" : "auto",
        fbUrl: String(p.fbUrl || KC_DEFAULT_FB_RTMP).trim(),
        fbKey: String(p.fbKey || "").trim(),
        fbPageId: String(p.fbPageId || "").trim(),
        fbPageToken: String(p.fbPageToken || "").trim(),
        fbPageName: String(p.fbPageName || "").trim(),
        fbPrivacy: String(p.fbPrivacy || "EVERYONE"),
        customEnabled: !!p.customEnabled,
        customUrl: String(p.customUrl || "").trim(),
        customKey: String(p.customKey || "").trim(),
        quality: String(p.quality || "720p"),
        sendTeleprompter: p.sendTeleprompter !== false,
        publicWatchUrl: String(p.publicWatchUrl || "").trim(),
        announceInApp: p.announceInApp !== false
      }));
    } catch (e) {}
  }

  function kcRefreshRtmpDockUi() {
    var dLS = document.getElementById("kcs18-dock-body");
    if (dLS && ensureStudioState().dockTab === "livecfg") {
      dLS.innerHTML = buildDockBodyHTML();
    }
  }

  window.kcSetRtmpPreset = function(preset) {
    var p = kcLoadRtmpPrefs();
    p.livePreset = (preset === "yt" || preset === "both") ? preset : "fb";
    p.fbEnabled = (p.livePreset === "fb" || p.livePreset === "both");
    p.ytEnabled = (p.livePreset === "yt" || p.livePreset === "both");
    kcSaveRtmpPrefs(p);
    kcRefreshRtmpDockUi();
  };

  window.kcSetFbLiveMode = function(mode) {
    var p = kcLoadRtmpPrefs();
    p.fbMode = (mode === "key") ? "key" : "auto";
    kcSaveRtmpPrefs(p);
    window._kcEditFbCfg = true;
    kcRefreshRtmpDockUi();
  };

  window.kcToggleRtmpEdit = function(which) {
    if (which === "fb") window._kcEditFbCfg = !window._kcEditFbCfg;
    if (which === "yt") window._kcEditYtCfg = !window._kcEditYtCfg;
    kcRefreshRtmpDockUi();
  };

  window.kcUpdateRtmpField = function(field, val) {
    var p = kcLoadRtmpPrefs();
    p[field] = val;
    kcSaveRtmpPrefs(p);
    // Only re-render when toggling checkboxes/visibility — NEVER rebuild on text input (zero keyboard focus loss!)
    if (field === "ytEnabled" || field === "fbEnabled" || field === "customEnabled" || field === "showKeys") {
      if (field === "showKeys") window._kcRtmpShowKeys = !!val;
      kcRefreshRtmpDockUi();
    }
  };

  window.kcSplitRtmpUrlAndKey = function(fullUrl) {
    var s = String(fullUrl || "").trim();
    if (!/^rtmps?:\/\/.+/i.test(s)) return null;
    var rtmpIdx = s.indexOf("/rtmp/");
    if (rtmpIdx !== -1) {
      return { serverUrl: s.slice(0, rtmpIdx + 6), streamKey: s.slice(rtmpIdx + 6) };
    }
    var m = s.match(/^(rtmps?:\/\/[^\/]+\/[^\/]+\/)(.+)$/i);
    if (m) return { serverUrl: m[1], streamKey: m[2] };
    return null;
  };

  window.kcValidateRtmpTarget = function(url, key, label) {
    var u = String(url || "").trim();
    var k = String(key || "").trim();
    if (!u || !/^rtmps?:\/\/.+/i.test(u)) return label + " का सर्वर पता rtmp:// या rtmps:// से शुरू होना चाहिए।";
    var hasPathKey = /^rtmps?:\/\/[^\/]+\/[^\/]+\/.+/i.test(u.replace(/\/+$/, ""));
    if (!k && !hasPathKey) return label + " की Stream Key दर्ज करें।";
    return "";
  };

  // Verify Facebook Page ID + Token in 1 tap (so user knows it works BEFORE an emergency!)
  window.kcVerifyFbLiveToken = function() {
    var p = kcLoadRtmpPrefs();
    if (!p.fbPageId || !p.fbPageToken) {
      toast("⚠️ पहले Page ID और Page Access Token भरें।");
      return;
    }
    var stEl = document.getElementById("kc-fb-verify-status");
    if (stEl) { stEl.style.color = "var(--primary)"; stEl.textContent = "⏳ जाँच हो रही है…"; }
    var u = "https://graph.facebook.com/" + KC_FB_GRAPH_VER + "/" + encodeURIComponent(p.fbPageId) +
      "?fields=id,name&access_token=" + encodeURIComponent(p.fbPageToken);
    fetch(u).then(function(r) { return r.json().then(function(j) { return { ok: r.ok, j: j }; }); })
      .then(function(res) {
        if (res.ok && res.j && res.j.id) {
          p.fbPageName = String(res.j.name || "Facebook Page");
          kcSaveRtmpPrefs(p);
          window._kcEditFbCfg = false;
          toast("✅ Facebook पेज जुड़ गया: " + p.fbPageName + " (1-क्लिक लाइव तैयार ✓)");
          kcRefreshRtmpDockUi();
        } else {
          var errM = (res.j && res.j.error && res.j.error.message) || "अमान्य Page ID या Token";
          if (stEl) { stEl.style.color = "#DC2626"; stEl.textContent = "⚠️ " + errM; }
          toast("⚠️ Facebook सत्यापन विफल: " + errM);
        }
      }).catch(function() {
        if (stEl) { stEl.style.color = "#DC2626"; stEl.textContent = "⚠️ इंटरनेट या नेटवर्क त्रुटि।"; }
        toast("⚠️ नेटवर्क त्रुटि — कृपया पुनः प्रयास करें।");
      });
  };

  // TRUE 1-CLICK FACEBOOK GRAPH API LIVE_NOW CREATOR (Zero need to open Facebook Producer!)
  window.kcFbAutoCreateLiveVideo = function(title, description, prefs) {
    var p = prefs || kcLoadRtmpPrefs();
    var body = new URLSearchParams();
    body.set("status", "LIVE_NOW");
    body.set("title", String(title || "काव्य चौपाल — सजीव प्रसारण").slice(0, 120));
    body.set("description", String(description || "काव्य चौपाल ऐप से सीधा सजीव प्रसारण 🪔").slice(0, 400));
    body.set("access_token", String(p.fbPageToken || "").trim());
    // [v186 FB 15s ABORT TIMEOUT]: Never hang indefinitely on slow/blocked Graph API!
    var endpoint = "https://graph.facebook.com/" + KC_FB_GRAPH_VER + "/" + encodeURIComponent(String(p.fbPageId || "").trim()) + "/live_videos";
    var acFb = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var tmFb = acFb ? setTimeout(function() { try { acFb.abort(); } catch (eAbF) {} }, 15000) : null;
    var fbOpts = { method: "POST", body: body };
    if (acFb) fbOpts.signal = acFb.signal;
    return fetch(endpoint, fbOpts)
      .then(function(r) {
        if (tmFb) clearTimeout(tmFb);
        return r.json().catch(function() { return null; }).then(function(j) { return { ok: r.ok, j: j }; });
      }, function(netErr) {
        if (tmFb) clearTimeout(tmFb);
        if (netErr && netErr.name === "AbortError") throw new Error("Facebook API समय-सीमा (15s) समाप्त — नेटवर्क जाँचें");
        throw netErr;
      })
      .then(function(res) {
        if (!res.ok || !res.j || (!res.j.secure_stream_url && !res.j.stream_url)) {
          var em = (res.j && res.j.error && res.j.error.message) || "Facebook LIVE_NOW बनाने में समस्या";
          throw new Error(em);
        }
        var rawStream = String(res.j.secure_stream_url || res.j.stream_url || "");
        var split = window.kcSplitRtmpUrlAndKey(rawStream);
        if (!split) throw new Error("Facebook स्ट्रीम पता सही नहीं मिला।");
        var watchUrl = res.j.permalink_url
          ? (String(res.j.permalink_url).indexOf("http") === 0 ? String(res.j.permalink_url) : ("https://www.facebook.com" + res.j.permalink_url))
          : ("https://www.facebook.com/" + res.j.id);
        return {
          liveVideoId: String(res.j.id || ""),
          serverUrl: split.serverUrl,
          streamKey: split.streamKey,
          watchUrl: watchUrl
        };
      });
  };

  function kcFbAutoEndLiveVideo(liveVideoId) {
    if (!liveVideoId) return;
    var p = kcLoadRtmpPrefs();
    if (!p.fbPageToken) return;
    var body = new URLSearchParams();
    body.set("end_live_video", "true");
    body.set("access_token", String(p.fbPageToken || "").trim());
    fetch("https://graph.facebook.com/" + KC_FB_GRAPH_VER + "/" + encodeURIComponent(liveVideoId), { method: "POST", body: body })
      .catch(function() {});
  }

  function kcLaunchNativeRtmpWithTargets(targets, liveTitle, p, watchUrlOverride, camOverride) {
    var st = ensureStudioState();
    try { if (typeof stopStudioCamera === "function") stopStudioCamera(); } catch (e) {}

    var finalWatch = String(watchUrlOverride || p.publicWatchUrl || "").trim();
    if (p.announceInApp !== false) {
      var owner = getCurrentOwnerInfo();
      var rtmpPlats = (targets || []).map(function(t) { return t && t.label; }).filter(Boolean).join(" + ") || "YouTube / Facebook";
      var hasWatchUrl = !!(finalWatch && /^https?:\/\//i.test(finalWatch));
      var bId = hasWatchUrl ? genId("rtmp_live") : "";
      if (hasWatchUrl) {
        window._kcActiveRtmpAnnounceId = bId;
        var liveRec = {
          id: bId, broadcastId: bId, title: liveTitle, url: finalWatch,
          category: "🔴 LIVE • " + rtmpPlats, date: "अभी सजीव (LIVE)",
          orientation: st.orientation || "vertical", thumb: "",
          ownerUid: owner.uid, ownerEmail: owner.email, isLive: true, createdAt: Date.now()
        };
        if (typeof state !== "undefined" && Array.isArray(state.videos)) state.videos.unshift(liveRec);
        if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", bId, liveRec);
      }
      if (typeof pushNotification === "function") {
        pushNotification("🔴 लाइव शुरू: " + liveTitle, (owner.name || "काव्य चौपाल") + " (" + rtmpPlats + ") अभी सीधा लाइव हैं — तुरंत जुड़ें!", "live_broadcast", bId, "");
      }
    }

    var allRealTracks = (typeof window.kcGetAllRealMusicTracks === "function" ? window.kcGetAllRealMusicTracks() : [])
      .filter(function(t) { return t && t.url && /^https?:\/\//i.test(t.url); })
      .map(function(t) { return { id: t.id, name: t.name, url: t.url }; });
    var activeMusId = (typeof window.kcGetActiveRealMusicId === "function") ? window.kcGetActiveRealMusicId() : "";
    if (!activeMusId && st.activeMusic && st.activeMusic !== "off") activeMusId = String(st.activeMusic);
    var activeMusObj = activeMusId ? allRealTracks.find(function(t) { return t.id === activeMusId; }) : null;
    try { if (typeof window.kcStopRealMusicNow === "function") window.kcStopRealMusicNow(); } catch (eMs) {}

    var cfg = {
      title: liveTitle,
      orientation: st.orientation === "horizontal" ? "horizontal" : "vertical",
      quality: p.quality || "720p",
      countdownSec: Number(st.countdownSec != null ? st.countdownSec : 3),
      filterMode: kcMapFilterToGpuMode(st.activeFilter),
      beautyLevel: (typeof st.beautyLevel === "number") ? st.beautyLevel : 0,
      autoLight: !!st.autoLight,
      mirrorFront: st.mirrorFront !== false,
      camera: camOverride || ((st.facingMode === "environment") ? "back" : "front"),
      teleprompterText: p.sendTeleprompter ? (typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(String(st.teleprompterText || ""), st.tpPoemLang || "हिन्दी") : String(st.teleprompterText || "")) : "",
      tpMode: st.tpMode === "scroll" ? "scroll" : "stanza",
      showTeleprompter: Boolean(st.showTeleprompter && p.sendTeleprompter),
      tpOnlyMyPoems: Boolean(st.tpOnlyMyPoems),
      audioPreset: Number(st.audioPreset || 0),
      dehazeLevel: (st.antiGlare === false) ? 0.0 : 0.75,
      bokehLevel: (Number(st.portraitBokeh || 0) >= 2) ? 1.0 : (Number(st.portraitBokeh || 0) === 1 ? 0.55 : 0.0),
      showCaptionBar: Boolean(st.showCaptionBar && !st.cleanScreenHud),
      frameTheme: (st.cleanScreenHud || st.burnFrameInVideo === false) ? "clean" : (st.frameTheme || "royal_gold"),
      showLogo: Boolean(st.showBrandLogo && !st.cleanScreenHud),
      showLowerThird: (!st.cleanScreenHud && st.showLowerThird !== false),
      lowerThirdStyle: st.lowerThirdStyle || "royal",
      lowerThirdPoet: st.lowerThirdPoet || getCurrentOwnerInfo().name || "काव्य चौपाल",
      lowerThirdCity: st.lowerThirdCity || "",
      lowerThirdPoem: st.lowerThirdPoem || liveTitle,
      stagePoemVisible: !!st.stagePoemVisible,
      stagePoemTitle: st.stagePoemTitle || "",
      stagePoemText: st.stagePoemText || "",
      activeMusicId: activeMusObj ? activeMusObj.id : "",
      activeMusicName: activeMusObj ? activeMusObj.name : "",
      activeMusicUrl: activeMusObj ? activeMusObj.url : "",
      musicVolume: Number(st.musicVolume || 0.34),
      musicAutoDuck: st.musicAutoDuck !== false,
      musicTracks: allRealTracks,
      poemsList: kcBuildCompactPoemsForNativeTp(),
      targets: targets
    };
    setTimeout(function() {
      if (window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.kcPauseSwarSabhaForInAppCall === "function") { window._kcStudioPausedSwarSabha = true; window.kcPauseSwarSabhaForInAppCall(true); }
      try { window.KCAndroidRtmpLive.startBroadcast(JSON.stringify(cfg)); }
      catch (ex) {
        if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
          window._kcStudioPausedSwarSabha = false;
          window.kcPauseSwarSabhaForInAppCall(false);
        }
        toast("⚠️ नेटिव लाइव खोलने में त्रुटि");
      }
    }, 180);
  }

  window.kcStartNativeRtmpLiveNow = function(opts) {
    if (window._kcRtmpStartingNow) return;
    var o = opts || {};
    var st = ensureStudioState();
    var p = kcLoadRtmpPrefs();
    var hasNative = !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.startBroadcast === "function" && window.KCAndroidRtmpLive.isAvailable());
    if (!hasNative) {
      if (o.allowInAppFallback) {
        st.subMode = "live"; st.liveSourceMode = "app"; st.autoRecordLive = true; st.dockTab = "livecfg";
        renderStudioPane();
        setTimeout(function() { startStudioLiveBroadcast(); }, 180);
        return;
      }
      toast("ℹ️ सीधा YouTube/FB हार्डवेयर RTMP लाइव Android APK में चलता है। ब्राउज़र में '🎥 ऐप कैमरा लाइव' चुनें।");
      return;
    }

    var targets = [];
    var needFbAutoApi = false;

    if (p.ytEnabled) {
      var ey = window.kcValidateRtmpTarget(p.ytUrl, p.ytKey, "YouTube Live");
      if (ey) {
        if (!o.allowInAppFallback) { window._kcEditYtCfg = true; kcRefreshRtmpDockUi(); toast("⚠️ " + ey); return; }
      } else {
        targets.push({ id: "youtube", label: "YouTube", serverUrl: p.ytUrl || KC_DEFAULT_YT_RTMP, streamKey: p.ytKey });
      }
    }

    if (p.fbEnabled) {
      if (p.fbMode === "auto" && p.fbPageId && p.fbPageToken) {
        needFbAutoApi = true;
      } else if (p.fbKey || (p.fbUrl && /^rtmps?:\/\/[^\/]+\/[^\/]+\/.+/i.test(String(p.fbUrl).replace(/\/+$/, "")))) {
        targets.push({ id: "facebook", label: "Facebook", serverUrl: p.fbUrl || KC_DEFAULT_FB_RTMP, streamKey: p.fbKey });
      } else if (!o.allowInAppFallback) {
        window._kcEditFbCfg = true;
        kcRefreshRtmpDockUi();
        toast("⚠️ Facebook लाइव के लिए 1 बार Page Token या Stream Key जोड़ें (या नीचे ‘🚨 आपातकालीन लाइव’ दबाएँ)।");
        return;
      }
    }

    if (p.customEnabled && p.customUrl) {
      var ec = window.kcValidateRtmpTarget(p.customUrl, p.customKey, "कस्टम RTMP");
      if (!ec) targets.push({ id: "custom", label: "RTMP", serverUrl: p.customUrl, streamKey: p.customKey });
    }

    if (!needFbAutoApi && !targets.length) {
      if (o.allowInAppFallback) {
        st.subMode = "live"; st.liveSourceMode = "app"; st.autoRecordLive = true; st.dockTab = "livecfg";
        renderStudioPane();
        setTimeout(function() { startStudioLiveBroadcast(); }, 180);
        toast("🚨 बिना सेटअप के त्वरित इन-ऐप लाइव + ऑटो-रिकॉर्डिंग शुरू!");
        return;
      }
      toast("⚠️ पहले कम-से-कम एक प्लेटफ़ॉर्म सेट करें (या ‘🚨 आपातकालीन लाइव’ दबाएँ)।");
      return;
    }

    var liveTitle = String(o.title || st.liveTitle || "काव्य चौपाल — सजीव प्रसारण").trim();
    if (!needFbAutoApi) {
      kcLaunchNativeRtmpWithTargets(targets, liveTitle, p, "", o.camera || "");
      return;
    }

    // Call Facebook Graph API LIVE_NOW -> Goes LIVE automatically with ZERO Producer clicks!
    window._kcRtmpStartingNow = true;
    toast("🔴 Facebook ऑटो-लाइव बनाया जा रहा है (2–3 सेकंड)…");
    window.kcFbAutoCreateLiveVideo(liveTitle, o.description || "काव्य चौपाल ऐप से सीधा सजीव प्रसारण 🪔", p)
      .then(function(fbRes) {
        window._kcRtmpStartingNow = false;
        window._kcActiveFbLiveVideoId = fbRes.liveVideoId || "";
        window._kcActiveFbLiveWatchUrl = fbRes.watchUrl || "";
        try { sessionStorage.setItem("kc_active_fb_live_id", window._kcActiveFbLiveVideoId); } catch (e) {}
        targets.unshift({ id: "facebook", label: "Facebook LIVE", serverUrl: fbRes.serverUrl, streamKey: fbRes.streamKey });
        toast("🚀 Facebook LIVE तैयार — कैमरा शुरू हो रहा है!");
        kcLaunchNativeRtmpWithTargets(targets, liveTitle, p, fbRes.watchUrl, o.camera || "");
      })
      .catch(function(err) {
        window._kcRtmpStartingNow = false;
        var em = (err && err.message) ? String(err.message).slice(0, 90) : "अज्ञात त्रुटि";
        if (targets.length) {
          toast("⚠️ Facebook API त्रुटि (" + em + ") — YouTube लाइव शुरू कर रहे हैं!");
          kcLaunchNativeRtmpWithTargets(targets, liveTitle, p, "", o.camera || "");
        } else if (o.allowInAppFallback) {
          toast("⚠️ Facebook त्रुटि — तुरंत इन-ऐप सुरक्षित लाइव + रिकॉर्डिंग शुरू!");
          st.subMode = "live"; st.liveSourceMode = "app"; st.autoRecordLive = true; st.dockTab = "livecfg";
          renderStudioPane();
          setTimeout(function() { startStudioLiveBroadcast(); }, 180);
        } else {
          window._kcEditFbCfg = true;
          kcRefreshRtmpDockUi();
          toast("⚠️ Facebook ऑटो-लाइव विफल: " + em);
        }
      })
      .finally(function() { window._kcRtmpStartingNow = false; });
  };

  // ZERO-SETUP EMERGENCY / INSTANT SAFE LIVE (1 tap from anywhere in the app!)
  window.kcEmergencyInstantLiveNow = function() {
    if (!window.state || !state.currentUser || !state.currentUser.email) {
      toast("🔒 लाइव शुरू करने के लिए कृपया पहले लॉगिन करें");
      return;
    }
    var st = ensureStudioState();
    var p = kcLoadRtmpPrefs();
    var owner = getCurrentOwnerInfo();
    var emTitle = "🚨 त्वरित / सुरक्षित लाइव — " + (owner.name || "काव्य चौपाल");
    var hasNative = !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.startBroadcast === "function" && window.KCAndroidRtmpLive.isAvailable());
    var hasFbAuto = !!(p.fbEnabled && p.fbMode === "auto" && p.fbPageId && p.fbPageToken);
    var hasAnyKey = !!((p.fbEnabled && p.fbKey) || (p.ytEnabled && p.ytKey));

    // If Android APK + 1-click FB/YT already configured -> go straight live without even opening Studio UI!
    if (hasNative && (hasFbAuto || hasAnyKey)) {
      window.kcStartNativeRtmpLiveNow({
        allowInAppFallback: true,
        title: emTitle,
        description: "काव्य चौपाल आपातकालीन / त्वरित सुरक्षित लाइव प्रसारण।"
      });
      return;
    }

    // [v156 NO-FALSE-ALERT LIVE]: Start camera & broadcast FIRST; notify members ONLY once stream genuinely begins!
    try { if (typeof openManchSub === "function") openManchSub("studio"); } catch (e) {}
    st.subMode = "live";
    st.liveSourceMode = "app";
    st.dockTab = "livecfg";
    st.autoRecordLive = true;
    st.liveTitle = emTitle;
    renderStudioPane();
    setTimeout(function() {
      if (!st.isLiveOnApp) startStudioLiveBroadcast(true);
    }, 280);
    toast("⏳ सुरक्षित लाइव व कैमरा तैयार हो रहा है…");
  };

  var _kcCachedDevVidCaps = null;
  function kcGetDeviceVideoCaps() {
    if (_kcCachedDevVidCaps) return _kcCachedDevVidCaps;
    if (window.chaupalStudioState && (chaupalStudioState.isCameraReady || chaupalStudioState.isRecording)) return null;
    try {
      if (window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.getVideoCapabilities === "function") {
        var raw = window.KCAndroidRtmpLive.getVideoCapabilities();
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.ok) { _kcCachedDevVidCaps = parsed; return parsed; }
        }
      }
    } catch (e) {}
    return null;
  }
  function kcTierRank(t) { return ({ "480p": 1, "720p": 2, "1080p": 3, "2k": 4, "1440p": 4, "4k": 5, "8k": 6 })[String(t || "").toLowerCase()] || 0; }
  function kcTierLabel(t) {
    var s = String(t || "").toLowerCase();
    return s === "8k" ? "8K UHD" : (s === "4k" ? "4K UHD" : ((s === "2k" || s === "1440p") ? "2K QHD" : (s === "1080p" ? "1080p HD" : (s === "720p" ? "720p HD" : "480p"))));
  }
  function kcNativeRecBtnLabel(q) {
    var k = String(q || "auto_max").toLowerCase();
    if (k === "8k") return "🎞️ 8K रिकॉर्ड";
    if (k === "4k") return "✨ 4K रिकॉर्ड";
    if (k === "2k" || k === "1440p") return "💎 2K रिकॉर्ड";
    if (k === "1080p") return "📺 1080p रिकॉर्ड";
    if (k === "720p") return "⚡ 720p रिकॉर्ड";
    if (k === "480p") return "💾 480p रिकॉर्ड";
    return "👑 मैक्स HD रिकॉर्ड";
  }
  // [v284 FULL UNTRUNCATED NATIVE POEM LIST + MY-POEMS PRIORITY] + [v290 CANONICAL kcIsPoemOwnedByMe PARITY]: Exact 100% parity with Web Studio's My-Poems filter!
  function kcBuildCompactPoemsForNativeTp() {
    try {
      var list = (window.state && Array.isArray(state.poems)) ? state.poems : [];
      var curUid = String((window.state && state.currentUser && state.currentUser.uid) || "").trim();
      var isMine = function(pm) {
        if (!pm) return false;
        if (typeof kcIsPoemOwnedByMe === "function" && kcIsPoemOwnedByMe(pm)) return true;
        return !!(curUid && pm.ownerUid && String(pm.ownerUid).trim() === curUid);
      };
      var myP = [], othP = [];
      for (var i = 0; i < list.length; i++) { var pm = list[i]; if (!pm || !pm.title || !pm.content) continue; (isMine(pm) ? myP : othP).push(pm); }
      return myP.concat(othP).slice(0, 250).map(function(pm) {
        var _pLng = (pm && pm.language) || "हिन्दी", _pTtl = String(pm.title || ""), _pCnt = String(pm.content || "");
        if (typeof window.kcFormatPoemDisplayText === "function") { _pTtl = window.kcFormatPoemDisplayText(_pTtl, _pLng); _pCnt = window.kcFormatPoemDisplayText(_pCnt, _pLng); }
        return { title: _pTtl.slice(0, 120), poet: String(pm.poet || "").slice(0, 80), content: _pCnt.slice(0, 16000), mine: isMine(pm) };
      }).filter(function(x) { return x.title && x.content; });
    } catch (e) { return []; }
  }

  function kcMapFilterToGpuMode(filterId) {
    var f = String(filterId || "");
    if (f === "studio_hd") return 0;
    if (f === "beauty_glow" || f === "soft_glam") return 1;
    if (f === "warm_mehfil" || f === "cinema_royal") return 2;
    return 3;
  }

  function kcIsStudioMultiGuestActive(stObj) {
    var s = stObj || ensureStudioState();
    return !!(s.isGuestRoomOpen || Object.keys(s.guestPeers || {}).length > 0 || (s.layoutMode && s.layoutMode !== "solo"));
  }
  window.kcIsStudioMultiGuestActive = kcIsStudioMultiGuestActive;

  window.kcStartNativeHdLocalRecordNow = function(qualOverride) {
    // [v186 MULTI-GUEST SAFE RECORDING]: Never kill connected guests via solo native camera recorder!
    if (kcIsStudioMultiGuestActive(ensureStudioState())) {
      toast("🤝 मल्टी-गेस्ट मंच सक्रिय — सभी अतिथियों की संयुक्त वेब HD रिकॉर्डिंग शुरू हो रही है ✓");
      if (typeof window.kcs16Action === "function") window.kcs16Action("startRec");
      return;
    }
    var hasNative = !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.startBroadcast === "function" && window.KCAndroidRtmpLive.isAvailable());
    if (!hasNative) {
      toast("ℹ️ 1080p नेटिव हार्डवेयर रिकॉर्डिंग Android APK में चलती है — वेब रिकॉर्डर शुरू हो रहा है!");
      beginHardwareRecording(false, false);
      return;
    }
    var st = ensureStudioState();
    var p = kcLoadRtmpPrefs();
    // [v284 MUSIC-HANDOFF-BEFORE-STOP]: Capture active studio music track BEFORE stopping web audio so Native Recorder continues it seamlessly!
    var allRealTracks = (typeof window.kcGetAllRealMusicTracks === "function" ? window.kcGetAllRealMusicTracks() : [])
      .filter(function(t) { return t && t.url && /^https?:\/\//i.test(t.url); })
      .map(function(t) { return { id: t.id, name: t.name, url: t.url }; });
    var activeMusId = (typeof window.kcGetActiveRealMusicId === "function") ? window.kcGetActiveRealMusicId() : "";
    if (!activeMusId && st.activeMusic && st.activeMusic !== "off") activeMusId = String(st.activeMusic);
    var activeMusObj = activeMusId ? allRealTracks.find(function(t) { return t.id === activeMusId; }) : null;
    try { if (typeof stopStudioCamera === "function") stopStudioCamera(); } catch (e) {}
    try { if (typeof window.kcStopRealMusicNow === "function") window.kcStopRealMusicNow(); } catch (eMs) {}
    var cfg = {
      mode: "local_record",
      title: String(st.lowerThirdPoem || st.liveTitle || "काव्य चौपाल स्टूडियो HD").trim(),
      orientation: st.orientation === "horizontal" ? "horizontal" : "vertical",
      quality: qualOverride || st.nativeRecQuality || "auto_max",
      countdownSec: Number(st.countdownSec != null ? st.countdownSec : 3),
      filterMode: kcMapFilterToGpuMode(st.activeFilter),
      beautyLevel: (typeof st.beautyLevel === "number") ? st.beautyLevel : 0,
      autoLight: !!st.autoLight,
      mirrorFront: st.mirrorFront !== false,
      camera: (st.facingMode === "environment") ? "back" : "front",
      teleprompterText: (typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(String(st.teleprompterText || ""), st.tpPoemLang || "हिन्दी") : String(st.teleprompterText || "")),
      tpMode: st.tpMode === "scroll" ? "scroll" : "stanza",
      showTeleprompter: Boolean(st.showTeleprompter),
      tpOnlyMyPoems: Boolean(st.tpOnlyMyPoems),
      audioPreset: Number(st.audioPreset || 0),
      dehazeLevel: (st.antiGlare === false) ? 0.0 : 0.75,
      bokehLevel: (Number(st.portraitBokeh || 0) >= 2) ? 1.0 : (Number(st.portraitBokeh || 0) === 1 ? 0.55 : 0.0),
      showCaptionBar: Boolean(st.showCaptionBar && !st.cleanScreenHud),
      frameTheme: (st.cleanScreenHud || st.burnFrameInVideo === false) ? "clean" : (st.frameTheme || "royal_gold"),
      showLogo: Boolean(st.showBrandLogo && !st.cleanScreenHud),
      showLowerThird: (!st.cleanScreenHud && st.showLowerThird !== false),
      lowerThirdStyle: st.lowerThirdStyle || "royal",
      lowerThirdPoet: st.lowerThirdPoet || getCurrentOwnerInfo().name || "काव्य चौपाल",
      lowerThirdCity: st.lowerThirdCity || "",
      lowerThirdPoem: st.lowerThirdPoem || "स्वरचित काव्य पाठ",
      stagePoemVisible: !!st.stagePoemVisible,
      stagePoemTitle: st.stagePoemTitle || "",
      stagePoemText: st.stagePoemText || "",
      activeMusicId: activeMusObj ? activeMusObj.id : "",
      activeMusicName: activeMusObj ? activeMusObj.name : "",
      activeMusicUrl: activeMusObj ? activeMusObj.url : "",
      musicVolume: Number(st.musicVolume || 0.34),
      musicAutoDuck: st.musicAutoDuck !== false,
      musicTracks: allRealTracks,
      poemsList: kcBuildCompactPoemsForNativeTp(),
      targets: []
    };
    setTimeout(function() {
      if (window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.kcPauseSwarSabhaForInAppCall === "function") { window._kcStudioPausedSwarSabha = true; window.kcPauseSwarSabhaForInAppCall(true); }
      try { window.KCAndroidRtmpLive.startBroadcast(JSON.stringify(cfg)); }
      catch (ex) {
        if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
          window._kcStudioPausedSwarSabha = false;
          window.kcPauseSwarSabhaForInAppCall(false);
        }
        toast("⚠️ 1080p स्टूडियो रिकॉर्डर खोलने में त्रुटि");
      }
    }, 180);
  };

  window.kcOnNativeRtmpEvent = function(rawJson) {
    try {
      if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
        window._kcStudioPausedSwarSabha = false;
        setTimeout(function() { window.kcPauseSwarSabhaForInAppCall(false); }, 250);
      }
      var res = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
      if (!res) return;
      var dur = Number(res.durationSec || 0);
      var mb = (Number(res.bytesSent || 0) / (1024 * 1024)).toFixed(1);
      if (res.mode === "local_record") {
        if (!res.galleryName && Number(res.bytesSent || 0) <= 0) { renderStudioPane(); return; }
        var gPath = res.galleryName || "Movies/KavyaChaupal";
        var qTag = res.qualityBadge || "HD";
        var resStr = (res.width && res.height) ? (" " + res.width + "×" + res.height) : "";
        var rMsg = "✅ " + qTag + resStr + " वीडियो गैलरी में सेव (" + Math.floor(dur / 60) + "m " + (dur % 60) + "s • " + mb + " MB • " + gPath + ")";
        window._kcLastRtmpSummary = rMsg;
        toast(rMsg);
        renderStudioPane();
        return;
      }
      // [v242 ZERO-GHOST-RTMP-BANNER]: Always clean up FB Live & In-App announcement even if user backs out from Ready Preview (dur=0)!
      var fbVid = window._kcActiveFbLiveVideoId || "";
      try { if (!fbVid) fbVid = sessionStorage.getItem("kc_active_fb_live_id") || ""; } catch (e) {}
      if (fbVid) {
        kcFbAutoEndLiveVideo(fbVid);
        window._kcActiveFbLiveVideoId = "";
        try { sessionStorage.removeItem("kc_active_fb_live_id"); } catch (e) {}
      }
      if (window._kcActiveRtmpAnnounceId) {
        var oldId = window._kcActiveRtmpAnnounceId;
        window._kcActiveRtmpAnnounceId = "";
        if (typeof state !== "undefined" && Array.isArray(state.videos)) {
          var idx = state.videos.findIndex(function(v) { return v && v.id === oldId; });
          if (idx !== -1) state.videos.splice(idx, 1);
        }
        if (typeof cloudDeleteDoc === "function") cloudDeleteDoc("videos", oldId);
        if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
        if (typeof renderVideosPane === "function") renderVideosPane();
      }
      if (!res.userEnded && dur <= 0 && Number(res.bytesSent || 0) <= 0) { renderStudioPane(); return; }
      var msg = "🔴 लाइव समाप्त (" + Math.floor(dur / 60) + "m " + (dur % 60) + "s • " + mb + " MB)";
      window._kcLastRtmpSummary = msg;
      toast(msg);
      renderStudioPane();
    } catch (e) {}
  };

  function buildNativeRtmpDockHtml() {
    var p = kcLoadRtmpPrefs();
    var hasNative = !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.isAvailable === "function" && window.KCAndroidRtmpLive.isAvailable());
    var inpType = window._kcRtmpShowKeys ? "text" : "password";

    var fbAutoReady = !!(p.fbPageId && p.fbPageToken);
    var fbKeyReady = !!(p.fbKey);
    var fbReady = (p.fbMode === "auto") ? fbAutoReady : fbKeyReady;
    var showFbForm = p.fbEnabled && (!fbReady || !!window._kcEditFbCfg);

    var ytReady = !!(p.ytKey);
    var showYtForm = p.ytEnabled && (!ytReady || !!window._kcEditYtCfg);

    var presetBtn = function(id, lbl) {
      var act = (p.livePreset === id);
      return "<button type=\"button\" class=\"kcs18-chip " + (act ? "active" : "") + "\" style=\"flex:1; justify-content:center; padding:8px 6px; font-size:12px; font-weight:800;\" onclick=\"kcSetRtmpPreset('" + id + "')\">" + lbl + "</button>";
    };

    var fbCardHtml = !p.fbEnabled ? "" : (
      "<div style=\"padding:10px 11px; border-radius:13px; border:1.5px solid " + (fbReady ? "#16A34A" : "var(--gold)") + "; background:" + (fbReady ? "rgba(21,128,61,0.08)" : "var(--bg)") + "; margin-bottom:8px;\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:" + (showFbForm ? "8px" : "0") + ";\">" +
          "<strong style=\"font-size:12.5px; color:" + (fbReady ? "#15803D" : "var(--primary)") + ";\">" +
            (fbReady
              ? (p.fbMode === "auto"
                  ? ("✅ Facebook 1-क्लिक तैयार" + (p.fbPageName ? (" • " + safeEsc(p.fbPageName)) : ""))
                  : "✅ Facebook Stream Key सेव है")
              : "📘 Facebook सेटअप (केवल 1 बार)") +
          "</strong>" +
          (fbReady
            ? "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 8px; font-size:11px;\" onclick=\"kcToggleRtmpEdit('fb')\">" + (showFbForm ? "छुपाएँ" : "बदलें") + "</button>"
            : "") +
        "</div>" +
        (showFbForm
          ? ("<div style=\"display:flex; gap:5px; margin-bottom:7px;\">" +
               "<button type=\"button\" class=\"kcs18-chip " + (p.fbMode !== "key" ? "active" : "") + "\" style=\"flex:1;justify-content:center;font-size:11px;padding:5px 6px;\" onclick=\"kcSetFbLiveMode('auto')\">⚡ बिना FB खोले ऑटो-LIVE</button>" +
               "<button type=\"button\" class=\"kcs18-chip " + (p.fbMode === "key" ? "active" : "") + "\" style=\"flex:1;justify-content:center;font-size:11px;padding:5px 6px;\" onclick=\"kcSetFbLiveMode('key')\">🔑 केवल Stream Key</button>" +
             "</div>" +
             (p.fbMode !== "key"
               ? ("<div style=\"font-size:11px; color:var(--text-muted); margin-bottom:6px; line-height:1.45;\">1 बार <strong>Page ID</strong> व <strong>Page Access Token</strong> डालें — फिर हर बार <strong>सीधे 1 बटन दबाते ही Facebook LIVE</strong> हो जाएगा, Facebook खोलने की भी ज़रूरत नहीं! (₹0 फ्री, केवल इसी फ़ोन में सुरक्षित)</div>" +
                  "<input style=\"margin-bottom:6px; font-size:12px;\" value=\"" + safeEsc(p.fbPageId) + "\" placeholder=\"Facebook Page ID (जैसे: 102938475610293)\" oninput=\"kcUpdateRtmpField('fbPageId',this.value)\" />" +
                  "<input type=\"" + inpType + "\" style=\"margin-bottom:6px; font-size:12px;\" value=\"" + safeEsc(p.fbPageToken) + "\" placeholder=\"Never-expiring Page Access Token पेस्ट करें…\" oninput=\"kcUpdateRtmpField('fbPageToken',this.value)\" />" +
                  "<div style=\"display:flex; gap:6px; align-items:center; flex-wrap:wrap;\">" +
                    "<button type=\"button\" class=\"sm-btn\" style=\"border-color:#16A34A; color:#15803D; font-weight:800;\" onclick=\"kcVerifyFbLiveToken()\">🧪 टोकन जांचें व सेव करें</button>" +
                    "<button type=\"button\" class=\"sm-btn\" style=\"font-size:10.5px;\" onclick=\"window.open('https://developers.facebook.com/tools/explorer/','_blank')\">Token पाएँ ↗</button>" +
                    "<span id=\"kc-fb-verify-status\" style=\"font-size:11px; font-weight:700;\"></span>" +
                  "</div>")
               : ("<input type=\"" + inpType + "\" style=\"margin-bottom:5px; font-size:12px;\" value=\"" + safeEsc(p.fbKey) + "\" placeholder=\"Facebook Persistent Stream Key पेस्ट करें…\" oninput=\"kcUpdateRtmpField('fbKey',this.value)\" />" +
                  "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; font-size:10.5px; color:var(--text-muted);\">" +
                    "<span>नोट: Key मोड में FB स्क्रीन पर ‘Go live’ दबाना होता है।</span>" +
                    "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 7px; font-size:10.5px;\" onclick=\"window.open('https://www.facebook.com/live/create','_blank')\">FB से Key लें ↗</button>" +
                  "</div>")))
          : "") +
      "</div>"
    );

    var ytCardHtml = !p.ytEnabled ? "" : (
      "<div style=\"padding:10px 11px; border-radius:13px; border:1.5px solid " + (ytReady ? "#16A34A" : "var(--gold)") + "; background:" + (ytReady ? "rgba(21,128,61,0.08)" : "var(--bg)") + "; margin-bottom:8px;\">" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:" + (showYtForm ? "7px" : "0") + ";\">" +
          "<strong style=\"font-size:12.5px; color:" + (ytReady ? "#15803D" : "var(--primary)") + ";\">" +
            (ytReady ? "✅ YouTube 1-क्लिक तैयार (Auto-Start)" : "▶️ YouTube सेटअप (केवल 1 बार)") +
          "</strong>" +
          (ytReady
            ? "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 8px; font-size:11px;\" onclick=\"kcToggleRtmpEdit('yt')\">" + (showYtForm ? "छुपाएँ" : "बदलें") + "</button>"
            : "") +
        "</div>" +
        (showYtForm
          ? ("<input type=\"" + inpType + "\" style=\"margin-bottom:5px; font-size:12px;\" value=\"" + safeEsc(p.ytKey) + "\" placeholder=\"YouTube Stream Key पेस्ट करें…\" oninput=\"kcUpdateRtmpField('ytKey',this.value)\" />" +
             "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; font-size:10.5px; color:var(--text-muted);\">" +
               "<span>1 बार YouTube Studio में ‘Auto-start’ व ‘Auto-stop’ ON कर दें।</span>" +
               "<button type=\"button\" class=\"sm-btn\" style=\"padding:2px 7px; font-size:10.5px;\" onclick=\"window.open('https://studio.youtube.com/channel/UC/livestreaming','_blank')\">YT Studio ↗</button>" +
             "</div>")
          : "") +
      "</div>"
    );

    var watchPrevHtml = window._kcActiveFbLiveWatchUrl
      ? ("<div style=\"margin-bottom:8px; font-size:11.5px;\"><a href=\"" + safeEsc(window._kcActiveFbLiveWatchUrl) + "\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--primary); font-weight:800;\">📘 पिछला Facebook लाइव देखें / साझा करें ↗</a></div>")
      : "";

    return "" +
      (window._kcLastRtmpSummary ? ("<div style=\"margin-bottom:8px; padding:6px 10px; border-radius:10px; background:var(--gold-soft); font-size:11.5px; font-weight:800; color:var(--primary);\">" + safeEsc(window._kcLastRtmpSummary) + "</div>") : "") +
      watchPrevHtml +
      // 1. Big Clear Target Selector (Only 1 tap!)
      "<div style=\"display:flex; gap:6px; margin-bottom:9px;\">" +
        presetBtn("fb", "📘 Facebook") +
        presetBtn("yt", "▶️ YouTube") +
        presetBtn("both", "🔥 दोनों") +
      "</div>" +
      // 2. Clean Ready Cards (Forms auto-collapse once configured!)
      fbCardHtml +
      ytCardHtml +
      // 3. HUGE Primary 1-Click Live Button + Emergency Safe Live Fallback!
      "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%; justify-content:center; padding:13px 14px; font-size:15px; border-radius:14px; margin-top:2px; background:linear-gradient(135deg,#DC2626,#991B1B); border:2px solid #FCA5A5; box-shadow:0 6px 18px rgba(185,28,28,0.32);\" onclick=\"kcStartNativeRtmpLiveNow()\">🔴 1-क्लिक लाइव शुरू करें</button>" +
      "<button type=\"button\" class=\"action-btn\" style=\"width:100%; justify-content:center; padding:9px 12px; font-size:12.5px; border-radius:12px; margin-top:7px; border:1.5px dashed var(--gold); background:var(--gold-soft); color:var(--primary); font-weight:800;\" onclick=\"kcEmergencyInstantLiveNow()\">🚨 आपातकालीन त्वरित लाइव (बिना सेटअप • ऑटो-सेव • ₹0 फ्री)</button>" +
      (!hasNative
        ? "<div style=\"font-size:10.5px; color:#B45309; margin-top:6px; text-align:center;\">ℹ️ सीधा FB/YT RTMP लाइव Android APK में सक्रिय होता है; ब्राउज़र में तुरंत इन-ऐप लाइव चलेगा।</div>"
        : "") +
      // 4. ALL Technical URLs, Bitrate, Custom RTMP & Watch Link neatly tucked inside collapsed Advanced drawer!
      "<details style=\"margin-top:10px; padding:8px 10px; border-radius:12px; border:1px solid var(--border); background:var(--bg);\">" +
        "<summary style=\"cursor:pointer; font-size:12px; font-weight:800; color:var(--primary);\">⚙️ एडवांस सेटिंग्स (आकार, क्वालिटी, सर्वर URL, कस्टम RTMP)</summary>" +
        "<div style=\"margin-top:9px;\">" +
          "<div class=\"two-fields\" style=\"margin-bottom:7px;\">" +
            "<div class=\"field\" style=\"margin:0;\"><label>क्वालिटी व बिटरेट</label><select onchange=\"kcUpdateRtmpField('quality',this.value)\">" +
              "<option value=\"480p\" " + (p.quality === "480p" ? "selected" : "") + ">📶 480p स्मूद (1.8 Mbps)</option>" +
              "<option value=\"720p\" " + (p.quality === "720p" ? "selected" : "") + ">⚡ 720p TV HD (3.2 Mbps • अनुशंसित)</option>" +
              "<option value=\"1080p\" " + (p.quality === "1080p" ? "selected" : "") + ">✨ 1080p Full TV HD (4.5 Mbps • High Profile)</option>" +
            "</select></div>" +
            "<div class=\"field\" style=\"margin:0;\"><label>ओरिएंटेशन (आकार)</label><select onchange=\"kcs16Action('orientation',this.value)\">" +
              "<option value=\"vertical\" " + (ensureStudioState().orientation !== "horizontal" ? "selected" : "") + ">📱 वर्टिकल 9:16</option>" +
              "<option value=\"horizontal\" " + (ensureStudioState().orientation === "horizontal" ? "selected" : "") + ">📺 हॉरिज़ॉन्टल 16:9</option>" +
            "</select></div>" +
          "</div>" +
          "<div style=\"display:flex; gap:10px; flex-wrap:wrap; margin-bottom:7px; font-size:11.5px;\">" +
            "<label style=\"display:inline-flex;align-items:center;gap:5px;cursor:pointer;margin:0;\"><input type=\"checkbox\" style=\"width:auto;margin:0;\" " + (window._kcRtmpShowKeys ? "checked" : "") + " onchange=\"kcUpdateRtmpField('showKeys',this.checked)\" /> 👁️ Key/Token दिखाएँ</label>" +
            "<label style=\"display:inline-flex;align-items:center;gap:5px;cursor:pointer;margin:0;\"><input type=\"checkbox\" style=\"width:auto;margin:0;\" " + (p.sendTeleprompter ? "checked" : "") + " onchange=\"kcUpdateRtmpField('sendTeleprompter',this.checked)\" /> 📜 टेलीप्रॉम्प्टर</label>" +
            "<label style=\"display:inline-flex;align-items:center;gap:5px;cursor:pointer;margin:0;\"><input type=\"checkbox\" style=\"width:auto;margin:0;\" " + (p.announceInApp !== false ? "checked" : "") + " onchange=\"kcUpdateRtmpField('announceInApp',this.checked)\" /> 🔔 ऐप सूचना भेजें</label>" +
          "</div>" +
          "<div class=\"field\" style=\"margin-bottom:6px;\"><label>Facebook सर्वर URL (डिफ़ॉल्ट सही है)</label><input style=\"font-size:11.5px;\" value=\"" + safeEsc(p.fbUrl) + "\" oninput=\"kcUpdateRtmpField('fbUrl',this.value)\" /></div>" +
          "<div class=\"field\" style=\"margin-bottom:6px;\"><label>YouTube सर्वर URL (डिफ़ॉल्ट सही है)</label><input style=\"font-size:11.5px;\" value=\"" + safeEsc(p.ytUrl) + "\" oninput=\"kcUpdateRtmpField('ytUrl',this.value)\" /></div>" +
          "<div class=\"field\" style=\"margin-bottom:6px;\"><label>ऐप दर्शकों हेतु वॉच लिंक (वैकल्पिक)</label><input style=\"font-size:11.5px;\" value=\"" + safeEsc(p.publicWatchUrl) + "\" placeholder=\"https://youtube.com/live/...\" oninput=\"kcUpdateRtmpField('publicWatchUrl',this.value)\" /></div>" +
          "<label style=\"display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-weight:700; font-size:11.5px; margin-top:3px;\"><input type=\"checkbox\" style=\"width:auto;margin:0;\" " + (p.customEnabled ? "checked" : "") + " onchange=\"kcUpdateRtmpField('customEnabled',this.checked)\" /> 🔗 कस्टम RTMP / Restream सर्वर</label>" +
          (p.customEnabled
            ? "<input style=\"margin:6px 0 5px;font-size:11.5px;\" value=\"" + safeEsc(p.customUrl) + "\" placeholder=\"rtmps://...\" oninput=\"kcUpdateRtmpField('customUrl',this.value)\" />" +
              "<input type=\"" + inpType + "\" style=\"font-size:12px;\" value=\"" + safeEsc(p.customKey) + "\" placeholder=\"कस्टम Stream Key…\" oninput=\"kcUpdateRtmpField('customKey',this.value)\" />"
            : "") +
        "</div>" +
      "</details>";
  }

  function finalizeStudioLive(saveToGallery) {
    var st = ensureStudioState();
    var bId = st.liveBroadcastId; var dur = st.liveElapsedSec || 1;
    var extUrlSaved = String(st.liveStreamUrl || "").trim();
    st.isLiveOnApp = false; st.pendingEndChoice = false; st.liveBroadcastId = ""; st.liveElapsedSec = 0;
    cleanupHostLiveRtc(); releaseStudioWakeLock(); syncHostRoomMetaToFirestore();
    if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      db.collection(ROOT_COL).doc("live_relay").set({ active: false, updatedAt: Date.now() }, { merge: true }).catch(function() {});
    }
    var finishCleanup = function(blob, recDur) {
      // [v186 PRESERVE EXTERNAL/VMIX LIVE IN GALLERY]: When saveToGallery is true & no local blob exists but valid external liveStreamUrl exists, archive bId instead of deleting it!
      var keepExternalAsVod = Boolean(saveToGallery && !blob && bId && extUrlSaved && /^https?:\/\//i.test(extUrlSaved));
      if (keepExternalAsVod && typeof state !== "undefined" && Array.isArray(state.videos)) {
        var exIdx = state.videos.findIndex(function(v) { return v && v.id === bId; });
        var endTs = Date.now();
        var archivedVod = Object.assign({}, (exIdx !== -1 ? state.videos[exIdx] : {}), {
          id: bId,
          broadcastId: bId,
          title: (exIdx !== -1 && state.videos[exIdx].title) || st.liveTitle || "सजीव प्रसारण संग्रह",
          url: extUrlSaved,
          isLive: false,
          category: "सजीव प्रसारण संग्रह",
          date: new Date(endTs).toLocaleDateString("hi-IN"),
          endedAt: endTs,
          updatedAt: endTs
        });
        if (exIdx !== -1) state.videos[exIdx] = archivedVod;
        else state.videos.unshift(archivedVod);
        if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", bId, archivedVod);
        toast("✅ सजीव प्रसारण वीडियो गैलरी में स्थायी रूप से सहेजा गया ✓");
      } else {
        if (bId && typeof state !== "undefined" && Array.isArray(state.videos)) {
          var idx = state.videos.findIndex(function(v) { return v && v.id === bId; });
          if (idx !== -1) state.videos.splice(idx, 1);
          if (typeof cloudDeleteDoc === "function") cloudDeleteDoc("videos", bId);
        }
        if (saveToGallery && blob) publishRecordedBlobToApp(blob, recDur || dur, st.liveTitle || "सजीव प्रसारण संग्रह");
        else toast("🔴 सजीव प्रसारण समाप्त हुआ");
      }
      if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
      if (typeof renderVideosPane === "function") renderVideosPane();
      renderStudioPane();
      if (window._kcStudioPausedSwarSabha && typeof window.kcPauseSwarSabhaForInAppCall === "function") {
        window._kcStudioPausedSwarSabha = false;
        setTimeout(function() { window.kcPauseSwarSabhaForInAppCall(false); }, 220);
      }
    };
    if (st.isRecording) stopStudioRecording(finishCleanup);
    else finishCleanup(null, dur);
  }

  /* ---------------- 9. STUDIO PRO v18.10 UI RENDERER ---------------- */
  function buildSpeakersGridHTML() {
    var st = ensureStudioState();
    var gIds = Object.keys(st.guestPeers || {});
    var layout = st.layoutMode || "solo";
    var tiles = [];

    var hostTile =
      "<div class=\"kcs18-speaker-tile kcs18-tile-0\">" +
        "<video id=\"kcs18-live-video\" autoplay muted playsinline></video>" +
        "<div id=\"kcs18-cam-placeholder\" onclick=\"kcs16Action('startCam')\" style=\"cursor:pointer; display:" + (st.isCameraReady ? "none" : "flex") + ";\">" +
          "<div style=\"font-size:40px; margin-bottom:6px;\">🎥</div>" +
          "<div class=\"font-royal\" style=\"font-size:19px; color:#FEF08A;\">काव्य चौपाल स्टूडियो प्रो</div>" +
          "<div style=\"font-size:12px; opacity:0.85; margin-top:4px;\">नीचे बटन दबाकर ज़ीरो-फ़्रीज़ HD कैमरा शुरू करें</div>" +
        "</div>" +
        (layout !== "solo" ? ("<span class=\"kcs18-tile-label\">👑 " + safeEsc(st.lowerThirdPoet || "संचालक") + "</span>") : "") +
      "</div>";

    if (layout === "solo") {
      tiles.push(hostTile);
    } else {
      var targetSlots = layout === "split" ? 2 : (layout === "trio" ? 3 : (layout === "grid" ? 4 : 2));
      tiles.push(hostTile);
      for (var i = 0; i < targetSlots - 1; i++) {
        var gid = gIds[i];
        var pipCls = (layout === "pip") ? " kcs18-tile-pip" : "";
        if (gid && st.guestPeers[gid]) {
          var gp = st.guestPeers[gid];
          tiles.push(
            "<div class=\"kcs18-speaker-tile" + pipCls + "\">" +
              "<video id=\"kcs18-guest-vid-" + safeEsc(gid) + "\" autoplay playsinline></video>" +
              "<span class=\"kcs18-tile-label\">🎤 " + safeEsc(gp.name || "अतिथि") + (gp.muted ? " 🔇" : "") + "</span>" +
            "</div>"
          );
        } else {
          tiles.push(
            "<div class=\"kcs18-speaker-tile" + pipCls + "\" style=\"cursor:pointer;\" onclick=\"kcs16Action('dock','guests')\">" +
              "<div class=\"kcs18-guest-empty-slot\">" +
                "<div style=\"font-size:24px; margin-bottom:4px;\">🤝</div>" +
                "<div>अतिथि स्लॉट #" + (i + 1) + "</div>" +
                "<div style=\"font-size:10.5px; opacity:0.8; margin-top:2px;\">अतिथि जोड़ने हेतु टैप करें</div>" +
              "</div>" +
            "</div>"
          );
        }
      }
    }
    return "<div id=\"kcs18-speakers-grid\" class=\"layout-" + layout + "\">" + tiles.join("") + "</div>";
  }

  function buildBottomControlsHTML() {
    var st = ensureStudioState();
    var isMultiGuestNow = kcIsStudioMultiGuestActive(st);
    var hasNativeHdRec = !isMultiGuestNow && !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.startBroadcast === "function" && window.KCAndroidRtmpLive.isAvailable());
    var chosenNatQ = st.nativeRecQuality || "auto_max";
    if (!st.isCameraReady && st.subMode === "record") {
      return (hasNativeHdRec
        ? "<button type=\"button\" class=\"kcs18-shutter-btn\" onclick=\"kcStartNativeHdLocalRecordNow(state && window.chaupalStudioState ? chaupalStudioState.nativeRecQuality : 'auto_max')\">" + kcNativeRecBtnLabel(chosenNatQ) + "</button>" +
          "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('startCam')\">🎥 प्रीव्यू</button>"
        : "<button type=\"button\" class=\"kcs18-shutter-btn is-gold\" onclick=\"kcs16Action('startCam')\">🎥 अल्ट्रा-HD कैमरा खोलें</button>");
    }
    if (!st.isCameraReady && st.liveSourceMode === "app") {
      return "<button type=\"button\" class=\"kcs18-shutter-btn is-gold\" onclick=\"kcs16Action('startCam')\">🎥 अल्ट्रा-HD कैमरा शुरू करें</button>";
    }
    if (st.subMode === "live") {
      if (!st.isLiveOnApp) {
        return "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('cycleCountdown')\">⏱️ " + (st.countdownSec || 0) + "s</button>" +
               "<button type=\"button\" class=\"kcs18-shutter-btn\" onclick=\"kcs16Action('goLive')\">🔴 अभी लाइव जाएँ</button>" +
               "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('switchCam')\">🔄 कैमरा</button>" +
               "<button type=\"button\" class=\"kcs18-ctrl-btn " + (st.micMuted ? "danger" : "") + "\" onclick=\"kcs16Action('toggleMic')\">" + (st.micMuted ? "🔇 म्यूट" : "🎙️ माइक") + "</button>";
      }
      return "<button type=\"button\" class=\"kcs18-shutter-btn\" onclick=\"kcs16Action('askEndLive')\">⏹️ लाइव समाप्त</button>" +
             "<button type=\"button\" class=\"kcs18-ctrl-btn " + (st.micMuted ? "danger" : "") + "\" onclick=\"kcs16Action('toggleMic')\">" + (st.micMuted ? "🔇 अनम्यूट" : "🎙️ म्यूट") + "</button>" +
             "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('snapshot')\">📸 फ़ोटो</button>";
    }
    if (!st.isRecording) {
      var hasNat1080 = !isMultiGuestNow && !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.startBroadcast === "function" && window.KCAndroidRtmpLive.isAvailable());
      return "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('cycleCountdown')\">⏱️ " + (st.countdownSec || 0) + "s</button>" +
             (hasNat1080
               ? "<button type=\"button\" class=\"kcs18-shutter-btn\" onclick=\"kcStartNativeHdLocalRecordNow(window.chaupalStudioState ? chaupalStudioState.nativeRecQuality : 'auto_max')\">" + kcNativeRecBtnLabel(chosenNatQ) + "</button>"
               : "<button type=\"button\" class=\"kcs18-shutter-btn\" onclick=\"kcs16Action('startRec')\">" + (isMultiGuestNow ? "⏺️ मल्टी-गेस्ट रिकॉर्ड शुरू" : "⏺️ रिकॉर्डिंग शुरू करें") + "</button>") +
             "<button type=\"button\" class=\"kcs18-ctrl-btn " + (st.micMuted ? "danger" : "") + "\" onclick=\"kcs16Action('toggleMic')\">" + (st.micMuted ? "🔇 म्यूट" : "🎙️ माइक") + "</button>";
    }
    return "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('pauseRec')\">" + (st.isPaused ? "▶️ जारी" : "⏸️ रोकें") + "</button>" +
           "<button type=\"button\" class=\"kcs18-shutter-btn\" onclick=\"kcs16Action('stopRec')\">⏹️ पूर्ण करें व देखें</button>" +
           "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('snapshot')\">📸 फ़ोटो</button>";
  }

  function syncStageHudInPlace() {
    var st = ensureStudioState();
    var pill = document.getElementById("kcs18-status-pill");
    var txt = document.getElementById("kcs18-status-text");
    var dot = document.getElementById("kcs18-status-dot");
    if (pill && txt && dot) {
      if (st.isLiveOnApp) {
        pill.className = "kcs18-pill live-on"; dot.className = "kcs18-dot red";
        txt.textContent = "LIVE • " + fmtSec(st.liveElapsedSec);
      } else if (st.isRecording) {
        pill.className = "kcs18-pill rec-on"; dot.className = "kcs18-dot " + (st.isPaused ? "amber" : "red");
        txt.textContent = (st.isPaused ? "PAUSED • " : "REC • ") + fmtSec(st.recElapsedSec);
      } else {
        pill.className = "kcs18-pill"; dot.className = "kcs18-dot";
        var _hasNatTop = !!(window.KCAndroidRtmpLive && typeof window.KCAndroidRtmpLive.startBroadcast === "function" && window.KCAndroidRtmpLive.isAvailable());
        var _nQShort = { auto_max: "मैक्स HD", "8k": "8K UHD", "4k": "4K UHD", "2k": "2K QHD", "1440p": "2K QHD", "1080p": "1080p HD", "720p": "720p HD", "480p": "480p" }[st.nativeRecQuality || "auto_max"] || "मैक्स HD";
        txt.textContent = st.isCameraReady
          ? (_hasNatTop && st.subMode === "record"
              ? _nQShort
              : ((st.orientation === "horizontal" ? "16:9 " : "9:16 ") + (st.camResLabel || "HD")))
          : (_hasNatTop && st.subMode === "record" ? _nQShort : "स्टूडियो तैयार");
      }
    }
    var bBar = document.getElementById("kcs18-hud-bottom");
    if (bBar) {
      var sig = [st.isCameraReady ? 1 : 0, st.subMode, st.liveSourceMode, st.isRecording ? 1 : 0, st.isPaused ? 1 : 0, st.isLiveOnApp ? 1 : 0, st.micMuted ? 1 : 0, st.countdownSec, st.nativeRecQuality || "auto_max"].join("|");
      if (bBar.getAttribute("data-sig") !== sig) {
        bBar.setAttribute("data-sig", sig);
        bBar.innerHTML = buildBottomControlsHTML();
      }
    }
    var stgH = document.getElementById("kcs18-stage");
    if (stgH) {
      stgH.classList.toggle("stage-fullscreen", !!st.liveFullscreen);
      stgH.classList.toggle("focus-clean", !!(st.liveFullscreen && st.cleanFocus));
      stgH.classList.toggle("clean-hud-mode", !!st.cleanScreenHud);
    }
    var fsB = document.getElementById("kcs18-fs-btn");
    if (fsB) fsB.textContent = st.liveFullscreen ? "↙ छोटा" : "⛶ फुल";
    var fcB = document.getElementById("kcs18-focus-btn");
    if (fcB) {
      fcB.style.display = st.liveFullscreen ? "inline-flex" : "none";
      fcB.textContent = st.cleanFocus ? "👁️ टूल्स" : "🎯 फोकस";
    }
  }


  function buildLiveStageDrawerHTML() {
    var st = ensureStudioState();
    var mode = st.liveStageDrawer || "";
    if (!mode) return "";
    if (mode === "frames") {
      var subT = st.liveFrameSubTab || "filter";
      var curBL = (typeof st.beautyLevel === "number") ? st.beautyLevel : 0;
      var subTabsHtml =
        "<div class=\"kcs18-ld-subtabs\">" +
          "<button type=\"button\" class=\"kcs18-ld-subtab " + (subT === "filter" ? "active" : "") + "\" onclick=\"kcs16Action('liveFrameSubTab','filter')\">✨ फ़िल्टर व निखार</button>" +
          "<button type=\"button\" class=\"kcs18-ld-subtab " + (subT === "frame" ? "active" : "") + "\" onclick=\"kcs16Action('liveFrameSubTab','frame')\">🖼️ 10 फ़्रेम</button>" +
          "<button type=\"button\" class=\"kcs18-ld-subtab " + (subT === "tools" ? "active" : "") + "\" onclick=\"kcs16Action('liveFrameSubTab','tools')\">⚙️ टूल्स</button>" +
          "<button type=\"button\" class=\"kcs18-ld-subtab\" style=\"margin-left:auto; padding:3px 8px;\" onclick=\"kcs16Action('liveDrawer','')\">✕</button>" +
        "</div>";
      if (subT === "frame") {
        return subTabsHtml +
          "<div class=\"kcs18-ld-hscroll\">" +
            STUDIO_FRAMES.map(function(fr) {
              return "<button type=\"button\" class=\"kcs18-ld-btn " + (st.frameTheme === fr.id ? "active" : "") + "\" onclick=\"kcs16Action('frame','" + fr.id + "')\">" + safeEsc(fr.label) + "</button>";
            }).join("") +
          "</div>";
      }
      if (subT === "tools") {
        return subTabsHtml +
          "<div class=\"kcs18-ld-hscroll\">" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.showBrandLogo ? "active" : "") + "\" onclick=\"kcs16Action('toggleLogo')\">🪔 लोगो: " + (st.showBrandLogo ? "ON ✓" : "OFF") + "</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.burnFrameInVideo !== false ? "active" : "") + "\" onclick=\"kcs16Action('toggleBurnFrame')\">🎬 फ़्रेम सेव: " + (st.burnFrameInVideo !== false ? "ON" : "OFF") + "</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.cleanScreenHud ? "active" : "") + "\" onclick=\"kcs16Action('toggleCleanHud')\">🎯 साफ़ स्क्रीन</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.showLowerThird ? "active" : "") + "\" onclick=\"kcs16Action('toggleLowerThird')\">🏷️ नाम-पट्टी</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (Number(st.portraitBokeh || 0) > 0 ? "active" : "") + "\" onclick=\"kcs16Action('cycleBokeh')\">🎬 बोकेह</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.antiGlare !== false ? "active" : "") + "\" onclick=\"kcs16Action('toggleAntiGlare')\">🌤️ चमक-रोधी</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.ringLight ? "active" : "") + "\" onclick=\"kcs16Action('toggleRingLight')\">☀️ लाइट</button>" +
            "<button type=\"button\" class=\"kcs18-ld-btn " + (st.mirrorFront ? "active" : "") + "\" onclick=\"kcs16Action('toggleMirror')\">🪞 मिरर</button>" +
          "</div>";
      }
      return subTabsHtml +
        "<div style=\"display:flex; align-items:center; gap:7px; margin-bottom:6px; padding:3px 7px; border-radius:9px; background:rgba(255,255,255,0.08);\">" +
          "<span style=\"font-size:11px; font-weight:800; color:#FEF08A; white-space:nowrap;\">🌸 निखार <span id=\"kcs18-ld-b-val\">" + curBL + "%</span></span>" +
          "<input type=\"range\" min=\"0\" max=\"100\" step=\"5\" value=\"" + curBL + "\" style=\"flex:1; accent-color:#F7DC8B; height:18px;\" oninput=\"kcSetBeautyLevelV2605(this.value); var _lv=document.getElementById('kcs18-ld-b-val'); if(_lv)_lv.textContent=this.value+'%';\" />" +
        "</div>" +
        "<div class=\"kcs18-ld-hscroll\">" +
          STUDIO_FILTERS.map(function(f) {
            return "<button type=\"button\" class=\"kcs18-ld-btn " + (st.activeFilter === f.id ? "active" : "") + "\" onclick=\"kcs16Action('filter','" + f.id + "')\">" + safeEsc(f.label) + "</button>";
          }).join("") +
        "</div>";
    }
    if (mode === "music") {
      if (!studioCloudMusic.length) syncCloudOfficialMusic(false);
      var allTr = STUDIO_OFFICIAL_BUNDLED_MUSIC.map(function(t) { return { id: t.id, name: t.name, isBundled: true, isCloud: false }; })
        .concat(studioCloudMusic.map(function(t) { return { id: t.id, name: t.name, isBundled: false, isCloud: true }; }))
        .concat(studioMusicLibrary.map(function(t) { return { id: t.id, name: t.name, isBundled: false, isCloud: false }; }));
      return "" +
        "<div class=\"kcs18-ld-subtabs\">" +
          "<strong style=\"font-size:11.5px; color:#FEF08A;\">🎵 काव्यपाठ संगीत (स्वाइप करें →)</strong>" +
          "<button type=\"button\" class=\"kcs18-ld-subtab\" style=\"margin-left:auto; padding:3px 8px;\" onclick=\"kcs16Action('liveDrawer','')\">✕</button>" +
        "</div>" +
        "<div class=\"kcs18-ld-hscroll\">" +
          (activeMusicTrackId ? "<button type=\"button\" class=\"kcs18-ld-btn\" style=\"background:#B91C1C;border-color:#FCA5A5;\" onclick=\"kcs16Action('music','off')\">⏹️ बंद करें</button>" : "") +
          allTr.map(function(tr) {
            var isP = (activeMusicTrackId === tr.id && studioRealAudioEl && !studioRealAudioEl.paused);
            return "<button type=\"button\" class=\"kcs18-ld-btn " + (isP ? "active" : "") + "\" onclick=\"kcs16Action('music','" + safeArg(isP ? "off" : tr.id) + "')\">" + (isP ? "⏸️ " : "▶️ ") + safeEsc(tr.name.slice(0, 34)) + "</button>";
          }).join("") +
          "<label class=\"kcs18-ld-btn active\" style=\"cursor:pointer;\">📁 फ़ोन से MP3<input type=\"file\" accept=\"audio/*\" style=\"display:none;\" onchange=\"kcs16LoadCustomMusic(this)\" /></label>" +
        "</div>";
    }
    return "";
  }

  function syncLiveStageDrawerInPlace() {
    var st = ensureStudioState();
    var dr = document.getElementById("kcs18-live-drawer");
    if (!dr) return;
    dr.classList.toggle("open", !!st.liveStageDrawer);
    dr.innerHTML = buildLiveStageDrawerHTML();
  }

  window.kcStopIdleStudioIfAway = function() {
    var st = ensureStudioState();
    if (!st.isRecording && !st.isLiveOnApp && !st.isGuestRoomOpen && !st.joinedAsGuestRoom) {
      cancelStudioCountdown();
      closeStudioReviewOverlay(true);
      stopMultiGuestMixer(true);
      stopStudioCamera();
      if (openRoomsUnsub) { try { openRoomsUnsub(); } catch (eOr) {} openRoomsUnsub = null; }
    }
  };


  function kcIsPoemOwnedByMe(p) {
    if (!p || !window.state || !state.currentUser || !state.currentUser.email) return false;
    var myEm = String(state.currentUser.email || "").toLowerCase().trim();
    var pEm = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
    if (myEm && pEm && myEm === pEm) return true;
    var myPt = (typeof getPoetByEmail === "function") ? getPoetByEmail(myEm) : null;
    var myNm = String((myPt && myPt.name) || state.currentUser.displayName || "").trim().toLowerCase();
    var pNm = String(p.poet || "").trim().toLowerCase();
    return !!(myNm && pNm && myNm === pNm);
  }

  function kcGetStudioPoemSearchHaystack(p, poetByEmail) {
    var parts = [p.title || "", p.poet || "", p.genre || "", p.mood || "", p.content || ""];
    var em = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
    if (em && poetByEmail && poetByEmail[em]) {
      parts.push(poetByEmail[em].name || "", poetByEmail[em].city || "");
    }
    return parts.join(" ");
  }

  function kcFilterStudioPoemsArray(poemsArr, queryStr, onlyMine) {
    var seen = {};
    var baseList = (Array.isArray(poemsArr) ? poemsArr : []).filter(function(p) {
      if (!p || !p.id || seen[p.id]) return false;
      seen[p.id] = true;
      return true;
    });
    if (onlyMine) baseList = baseList.filter(kcIsPoemOwnedByMe);
    var qRaw = String(queryStr || "").trim();
    if (!qRaw) return { items: baseList, isPartial: false, totalBase: baseList.length };

    var poetByEmail = {};
    try {
      ((window.state && state.poets) || []).forEach(function(pt) {
        var em = String((pt && (pt.ownerEmail || pt.email)) || "").toLowerCase().trim();
        if (em) poetByEmail[em] = pt;
      });
    } catch (e) {}

    var matchFn = (typeof window.kcSmartHindiMatch === "function")
      ? window.kcSmartHindiMatch
      : function(h, q) { return String(h || "").toLowerCase().indexOf(String(q || "").toLowerCase()) !== -1; };

    var exact = baseList.filter(function(p) {
      return matchFn(kcGetStudioPoemSearchHaystack(p, poetByEmail), qRaw);
    });
    if (exact.length) return { items: exact, isPartial: false, totalBase: baseList.length };

    // Soft multi-word fallback: if user typed full name (e.g. "धीरज श्रीवास्तव") & middle/surname differs, match any >=2-char token!
    var qNorm = (typeof window.kcNormSearchHi === "function") ? window.kcNormSearchHi(qRaw) : qRaw.toLowerCase();
    var tokens = qNorm.split(" ").filter(function(w) { return w && w.length >= 2; });
    if (tokens.length >= 2) {
      var soft = baseList.filter(function(p) {
        var hNorm = (typeof window.kcNormSearchHi === "function") ? window.kcNormSearchHi(kcGetStudioPoemSearchHaystack(p, poetByEmail)) : "";
        return tokens.some(function(tk) { return hNorm.indexOf(tk) !== -1; });
      });
      if (soft.length) return { items: soft, isPartial: true, totalBase: baseList.length };
    }
    return { items: [], isPartial: false, totalBase: baseList.length };
  }

  function kcBuildStudioPoemOptionsHtml(poemsArr, queryStr, onlyMine, selectedId, placeholderText, clearValue) {
    var totalAll = Array.isArray(poemsArr) ? poemsArr.length : 0;
    var res = kcFilterStudioPoemsArray(poemsArr, queryStr, onlyMine);
    var list = res.items;
    var q = String(queryStr || "").trim();
    var titleCounts = {};
    list.forEach(function(p) {
      var tk = String(p.title || "रचना").trim();
      titleCounts[tk] = (titleCounts[tk] || 0) + 1;
    });
    var myItems = [];
    var otherItems = [];
    list.forEach(function(p) {
      if (kcIsPoemOwnedByMe(p)) myItems.push(p);
      else otherItems.push(p);
    });
    var fmtOpt = function(p) {
      var ttl = String(p.title || "रचना").trim();
      var poet = String(p.poet || "").trim();
      var extra = "";
      if (titleCounts[ttl] > 1) {
        var fl = String(p.content || "").split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean)[0] || "";
        if (fl) extra = " (“" + fl.slice(0, 22) + "…”)";
      }
      var lbl = ttl + extra + (poet ? (" — " + poet) : "");
      var selAttr = (selectedId && selectedId === p.id) ? " selected" : "";
      return "<option value=\"" + safeEsc(p.id) + "\"" + selAttr + ">" + safeEsc(lbl) + "</option>";
    };
    var dynPlaceholder = placeholderText;
    if (!clearValue && (q || onlyMine)) {
      dynPlaceholder = list.length
        ? ("✅ " + list.length + (res.isPartial ? " मिलती-जुलती रचनाएँ" : " रचनाएँ मिलीं") + " — चुनें…")
        : ("❌ “" + q.slice(0, 20) + "” की कोई रचना नहीं मिली (कुल " + totalAll + ")");
    }
    var headOpt = "<option value=\"" + safeEsc(clearValue || "") + "\"" + (!selectedId ? " selected" : "") + ">" + safeEsc(dynPlaceholder || ("— रचना चुनें (कुल " + list.length + ") —")) + "</option>";
    if (!list.length) {
      return headOpt + "<option value=\"\" disabled>कोई मिलान रचना नहीं मिली — अन्य नाम/शीर्षक खोजें</option>";
    }
    if (myItems.length && otherItems.length) {
      return headOpt +
        "<optgroup label=\"⭐ मेरी रचनाएँ (" + myItems.length + ")\">" + myItems.map(fmtOpt).join("") + "</optgroup>" +
        "<optgroup label=\"📜 समस्त काव्य कोष (" + otherItems.length + ")\">" + otherItems.map(fmtOpt).join("") + "</optgroup>";
    }
    return headOpt + list.map(fmtOpt).join("");
  }
  window.kcBuildStudioPoemOptionsHtml = kcBuildStudioPoemOptionsHtml;

  function kcRenderStudioTpLiveHitsHTML(poemsArr, queryStr, onlyMine, isFsEditor) {
    var q = String(queryStr || "").trim();
    if (!q && !onlyMine) return "";
    var res = kcFilterStudioPoemsArray(poemsArr, q, onlyMine);
    if (!res.items.length) {
      return "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:11.5px; color:#FCA5A5; background:rgba(127,29,29,0.28); border:1px solid rgba(252,165,165,0.45); border-radius:9px; padding:6px 9px; margin:4px 0;\">" +
        "<span>❌ “" + safeEsc(q) + "” से कोई रचना नहीं मिली</span>" +
        "<button type=\"button\" onclick=\"kcCloseStudioTpHits(true)\" style=\"border:1px solid #FCA5A5; background:rgba(127,29,29,0.75); color:#FFF; border-radius:7px; padding:2px 8px; font-size:11px; font-weight:800; cursor:pointer; flex-shrink:0;\">✕ बंद</button>" +
      "</div>";
    }
    var showItems = res.items.slice(0, 40);
    return "<div style=\"border-radius:10px; background:rgba(24,6,10,0.92); border:1.5px solid rgba(247,220,139,0.72); margin:4px 0; overflow:hidden;\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; padding:5px 8px; background:rgba(91,17,24,0.92); border-bottom:1px solid rgba(247,220,139,0.35);\">" +
        "<span style=\"font-size:11px; color:#FDE047; font-weight:800;\">✅ " + res.items.length + (res.isPartial ? " मिलती-जुलती रचनाएँ" : " रचनाएँ मिलीं") + " — टैप कर चुनें</span>" +
        "<button type=\"button\" onclick=\"kcCloseStudioTpHits(false)\" style=\"border:1px solid rgba(247,220,139,0.75); background:rgba(0,0,0,0.45); color:#FEF08A; border-radius:7px; padding:2px 8px; font-size:11px; font-weight:800; cursor:pointer; flex-shrink:0;\">✕ बंद</button>" +
      "</div>" +
      "<div style=\"display:flex; flex-direction:column; gap:4px; max-height:140px; overflow-y:auto; padding:5px; -webkit-overflow-scrolling:touch;\">" +
        showItems.map(function(p) {
          var clickJs = isFsEditor
            ? ("kcLoadPoemIntoTpEditor(kcSafeDec('" + safeArg(p.id) + "'))")
            : ("kcs16LoadPoemTo('tp', kcSafeDec('" + safeArg(p.id) + "'))");
          return "<button type=\"button\" onclick=\"" + clickJs + "\" style=\"text-align:left; padding:7px 9px; border-radius:8px; border:1px solid rgba(247,220,139,0.38); background:rgba(255,253,247,0.12); color:#FFFDF7; font-family:inherit; font-size:12px; cursor:pointer; width:100%;\">" +
            "<strong style=\"color:#FEF08A;\">📜 " + safeEsc(p.title || "रचना") + "</strong>" +
            (p.poet ? (" <span style=\"color:#E5E7EB; font-size:11px;\">— ✒️ " + safeEsc(p.poet) + "</span>") : "") +
          "</button>";
        }).join("") +
      "</div>" +
    "</div>";
  }
  window.kcRenderStudioTpLiveHitsHTML = kcRenderStudioTpLiveHitsHTML;

  window.kcCloseStudioTpHits = function(clearQuery) {
    var st = ensureStudioState();
    var fsHits = document.getElementById("kcs18-tp-live-hits");
    if (fsHits) fsHits.innerHTML = "";
    var dockHits = document.getElementById("kcs18-dock-tp-hits");
    if (dockHits) dockHits.innerHTML = "";
    if (clearQuery) {
      st.tpPoemSearch = "";
      st.tpOnlyMyPoems = false;
      document.querySelectorAll(".kc-tp-search-inp").forEach(function(inp) { inp.value = ""; });
      window.kcFilterStudioTpPoems("", false);
    }
  };

  window.kcFilterStudioTpPoems = function(queryVal, toggleMine) {
    var st = ensureStudioState();
    if (typeof queryVal === "string") st.tpPoemSearch = queryVal;
    if (toggleMine === true) st.tpOnlyMyPoems = !st.tpOnlyMyPoems;
    var allP = (typeof state !== "undefined" && Array.isArray(state.poems)) ? state.poems : [];
    var q = st.tpPoemSearch || "";
    var mine = !!st.tpOnlyMyPoems;
    var tpSel = document.getElementById("kcs18-dock-tp-sel");
    if (tpSel) tpSel.innerHTML = kcBuildStudioPoemOptionsHtml(allP, q, mine, "", "— रचना चुनें (सभी " + allP.length + ") —", "");
    var stgSel = document.getElementById("kcs18-dock-stage-sel");
    if (stgSel) stgSel.innerHTML = kcBuildStudioPoemOptionsHtml(allP, q, mine, st.stagePoemVisible ? st.stagePoemId : "", "✕ मंच से रचना हटाएँ (कुछ न दिखाएँ)", "__CLEAR__");
    var gSel = document.getElementById("kcs18-guest-tp-sel");
    if (gSel) gSel.innerHTML = kcBuildStudioPoemOptionsHtml(allP, q, mine, "", "— रचना चुनें (सभी " + allP.length + ") —", "");
    var fsSel = document.getElementById("kcs18-tp-poem-sel");
    if (fsSel) fsSel.innerHTML = kcBuildStudioPoemOptionsHtml(allP, q, mine, "", "📜 सहेजी हुई रचना लोड करें (सभी " + allP.length + ")…", "");
    var fsHits = document.getElementById("kcs18-tp-live-hits");
    if (fsHits) fsHits.innerHTML = kcRenderStudioTpLiveHitsHTML(allP, q, mine, true);
    var dockHits = document.getElementById("kcs18-dock-tp-hits");
    if (dockHits) dockHits.innerHTML = kcRenderStudioTpLiveHitsHTML(allP, q, mine, false);
    document.querySelectorAll(".kc-tp-mine-btn").forEach(function(b) {
      b.classList.toggle("active", mine);
      b.classList.toggle("on", mine);
      b.textContent = mine ? "⭐ केवल मेरी रचनाएँ: ON" : "⭐ मेरी रचनाएँ छाँटें";
    });
  };

  function buildDockBodyHTML() {
    var st = ensureStudioState();
    var tab = st.dockTab || "beauty";
    var poemsList = (typeof state !== "undefined" && Array.isArray(state.poems)) ? state.poems : [];

    if (tab === "beauty") {
      var curB0 = (typeof st.beautyLevel === "number") ? st.beautyLevel : 0;
      return "" +
        "<div style=\"display:flex; align-items:center; gap:8px; padding:6px 10px; border-radius:11px; background:var(--bg); border:1px solid var(--gold); margin-bottom:8px;\">" +
          "<span style=\"font-size:11.5px; font-weight:800; color:var(--primary); white-space:nowrap;\">🌸 फेस निखार: <span id=\"kcs18-beauty-lbl\">" + curB0 + "%</span></span>" +
          "<input type=\"range\" min=\"0\" max=\"100\" step=\"5\" value=\"" + curB0 + "\" style=\"flex:1; accent-color:var(--primary);\" oninput=\"kcSetBeautyLevelV2605(this.value)\" />" +
          "<button type=\"button\" class=\"kcs18-chip\" style=\"padding:3px 8px; font-size:11px;\" onclick=\"kcSetBeautyLevelV2605(0)\">मूल</button>" +
        "</div>" +
        "<div style=\"font-size:11.5px; font-weight:800; color:var(--primary); margin-bottom:4px;\">✨ कैमरा लुक व फ़िल्टर (दाएँ-बाएँ स्वाइप करें →)</div>" +
        "<div class=\"kcs18-hstrip\" style=\"margin-bottom:8px;\">" +
          STUDIO_FILTERS.map(function(f) {
            return "<button type=\"button\" class=\"kcs18-chip " + (st.activeFilter === f.id ? "active" : "") + "\" onclick=\"kcs16Action('filter','" + f.id + "')\">" + safeEsc(f.label) + "</button>";
          }).join("") +
        "</div>" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:4px;\">" +
          "<span style=\"font-size:11.5px; font-weight:800; color:var(--primary);\">👑 10 भव्य फ़्रेम (स्वाइप करें →)</span>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.burnFrameInVideo !== false ? "active" : "") + "\" style=\"padding:3px 8px; font-size:10.5px;\" onclick=\"kcs16Action('toggleBurnFrame')\">🎬 फ़्रेम सेव: " + (st.burnFrameInVideo !== false ? "ON ✓" : "OFF") + "</button>" +
        "</div>" +
        "<div class=\"kcs18-hstrip\" style=\"margin-bottom:8px;\">" +
          STUDIO_FRAMES.map(function(fr) {
            return "<button type=\"button\" class=\"kcs18-chip " + (st.frameTheme === fr.id ? "active" : "") + "\" onclick=\"kcs16Action('frame','" + fr.id + "')\">" + safeEsc(fr.label) + "</button>";
          }).join("") +
        "</div>" +
        "<div class=\"kcs18-hstrip\">" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.showBrandLogo ? "active" : "") + "\" onclick=\"kcs16Action('toggleLogo')\">🪔 काव्य चौपाल लोगो: " + (st.showBrandLogo ? "ON ✓" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (Number(st.portraitBokeh || 0) > 0 ? "active" : "") + "\" onclick=\"kcs16Action('cycleBokeh')\">🎬 बोकेह: " + (Number(st.portraitBokeh || 0) >= 2 ? "सिनेमा+" : (Number(st.portraitBokeh || 0) === 1 ? "सौम्य" : "बन्द")) + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.antiGlare !== false ? "active" : "") + "\" onclick=\"kcs16Action('toggleAntiGlare')\">🌤️ चमक-रोधी: " + (st.antiGlare !== false ? "ON" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.ringLight ? "active" : "") + "\" onclick=\"kcs16Action('toggleRingLight')\">☀️ फेस लाइट: " + (st.ringLight ? "ON" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.cleanScreenHud ? "active" : "") + "\" onclick=\"kcs16Action('toggleCleanHud')\">🎯 साफ़ स्क्रीन: " + (st.cleanScreenHud ? "ON ✓" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.mirrorFront ? "active" : "") + "\" onclick=\"kcs16Action('toggleMirror')\">🪞 मिरर: " + (st.mirrorFront ? "ON" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.showLowerThird ? "active" : "") + "\" onclick=\"kcs16Action('toggleLowerThird')\">🏷️ नाम-पट्टी: " + (st.showLowerThird ? "ON" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.orientation === "vertical" ? "active" : "") + "\" onclick=\"kcs16Action('ori','vertical')\">📱 9:16</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.orientation === "horizontal" ? "active" : "") + "\" onclick=\"kcs16Action('ori','horizontal')\">📺 16:9</button>" +
        "</div>";
    }

    if (tab === "look") {
      var zStr = Number(st.userZoom || 1.0).toFixed(1);
      var devCaps = kcGetDeviceVideoCaps();
      var curNQ = st.nativeRecQuality || "auto_max";
      var curCamIsBack = (st.facingMode === "environment");
      var curCamMax = devCaps ? (curCamIsBack ? devCaps.backTier : devCaps.frontTier) : "";
      var backCapTxt = devCaps ? (kcTierLabel(devCaps.backTier) + (devCaps.backMaxW ? (" (" + devCaps.backMaxW + "×" + devCaps.backMaxH + ")") : "")) : "";
      var frontCapTxt = devCaps ? (kcTierLabel(devCaps.frontTier) + (devCaps.frontMaxW ? (" (" + devCaps.frontMaxW + "×" + devCaps.frontMaxH + ")") : "")) : "";
      var natQItems = [
        { id: "auto_max", lbl: "👑 ऑटो मैक्स (8K/4K/2K/1080p)" },
        { id: "8k", lbl: "🎞️ 8K UHD" },
        { id: "4k", lbl: "✨ 4K UHD (36M)" },
        { id: "2k", lbl: "💎 2K QHD (24M)" },
        { id: "1080p", lbl: "📺 1080p TV (18M)" },
        { id: "720p", lbl: "⚡ 720p HD (10M)" },
        { id: "480p", lbl: "💾 480p तेज़ (5M)" }
      ];
      var natQCardHtml =
        "<div style=\"padding:9px 10px; border-radius:13px; background:linear-gradient(135deg,rgba(123,22,32,0.08),rgba(198,146,44,0.12)); border:1.5px solid var(--gold); margin-bottom:10px;\">" +
          "<div style=\"font-size:12.5px; font-weight:800; color:var(--primary); margin-bottom:4px;\">🎬 रिकॉर्डिंग गुणवत्ता (नेटिव कैमरा • 8K / 4K / 1080p)</div>" +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-bottom:7px; line-height:1.45;\">" +
            (devCaps
              ? ("📱 आपका फ़ोन — <strong>बैक कैमरा:</strong> " + backCapTxt + " • <strong>फ्रंट कैमरा:</strong> " + frontCapTxt + "<br/>💡 दोनों कैमरे अपनी वास्तविक अधिकतम क्षमता (1080p / 2K / 4K) पर ऑटो-ट्यून होते हैं।")
              : "ℹ️ वास्तविक 8K/4K आपके फ़ोन के कैमरा सेंसर व हार्डवेयर चिप पर निर्भर करता है — अनुपलब्ध होने पर ऐप बिना हैंग हुए अधिकतम 1080p TV-Master (18 Mbps) रिकॉर्ड करेगा।") +
          "</div>" +
          "<div class=\"kcs18-chip-row\">" +
            natQItems.map(function(qi) {
              var unsupported = devCaps && qi.id !== "auto_max" && (kcTierRank(qi.id) > kcTierRank(curCamMax));
              var badge = unsupported ? " (कैमरा सीमित)" : "";
              return "<button type=\"button\" class=\"kcs18-chip " + (curNQ === qi.id ? "active" : "") + "\" style=\"" + (unsupported ? "opacity:0.65;" : "") + "\" onclick=\"kcs16Action('nativeRecQuality','" + qi.id + "')\">" + qi.lbl + badge + "</button>";
            }).join("") +
          "</div>" +
        "</div>";
      return natQCardHtml +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🎛️ वैकल्पिक स्टूडियो सेटअप (1-टैप प्रीसेट)</div>" +
        "<div class=\"kcs18-chip-row\" style=\"margin-bottom:10px;\">" +
          STUDIO_SETUPS.map(function(sp) {
            return "<button type=\"button\" class=\"kcs18-chip " + (st.activeSetup === sp.id ? "active" : "") + "\" onclick=\"kcs16Action('setup','" + sp.id + "')\">" + safeEsc(sp.label) + "</button>";
          }).join("") +
        "</div>" +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🖼️ फ़्रेमिंग व ज़ूम (ज़ीरो जबरन ज़ूम)</div>" +
        "<div class=\"kcs18-chip-row\" style=\"margin-bottom:7px;\">" +
          "<button type=\"button\" class=\"kcs18-chip " + ((st.fitMode || "fill") === "fill" ? "active" : "") + "\" onclick=\"kcs16Action('fitMode','fill')\">📱 फुल स्क्रीन फ़िट</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.fitMode === "balanced" ? "active" : "") + "\" onclick=\"kcs16Action('fitMode','balanced')\">🎬 संतुलित व्यू</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.fitMode === "wide" ? "active" : "") + "\" onclick=\"kcs16Action('fitMode','wide')\">📐 पूरा वाइड</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.orientation === "vertical" ? "active" : "") + "\" onclick=\"kcs16Action('ori','vertical')\">📱 9:16 वर्टिकल</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.orientation === "horizontal" ? "active" : "") + "\" onclick=\"kcs16Action('ori','horizontal')\">📺 16:9 हॉरिज़ॉन्टल</button>" +
          "<label class=\"kcs18-chip\" style=\"border-color:var(--gold); cursor:pointer; display:inline-flex; align-items:center; gap:4px;\">📱 फ़ोन मूल कैमरा (HD)<input type=\"file\" accept=\"video/*\" capture=\"user\" style=\"display:none;\" onchange=\"kcs16HandleNativeVideoCapture(this)\" /></label>" +
        "</div>" +
        "<div style=\"display:flex; align-items:center; gap:8px; padding:6px 10px; border-radius:11px; background:var(--bg); border:1px solid var(--border); margin-bottom:10px;\">" +
          "<span style=\"font-size:11.5px; font-weight:800; color:var(--primary); white-space:nowrap;\">🔎 ज़ूम: <span id=\"kcs18-zoom-lbl\">" + zStr + "x</span></span>" +
          "<input type=\"range\" min=\"1\" max=\"2.2\" step=\"0.1\" value=\"" + zStr + "\" style=\"flex:1; accent-color:var(--primary);\" oninput=\"kcs16Action('setZoom', this.value)\" />" +
          "<button type=\"button\" class=\"kcs18-chip\" style=\"padding:3px 8px; font-size:11px;\" onclick=\"kcs16Action('setZoom','1.0')\">↺ 1x</button>" +
        "</div>" +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">👁️ वेब प्रीव्यू गुणवत्ता</div>" +
        "<div class=\"kcs18-chip-row\">" +
          "<button type=\"button\" class=\"kcs18-chip " + ((st.qualityMode === "saver" || st.qualityMode === "auto") ? "active" : "") + "\" onclick=\"kcs16Action('quality','saver')\">👁️ प्रीव्यू: कॉम्पैक्ट</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.qualityMode === "hd" ? "active" : "") + "\" onclick=\"kcs16Action('quality','hd')\">👁️ प्रीव्यू: 720p</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.qualityMode === "sd" ? "active" : "") + "\" onclick=\"kcs16Action('quality','sd')\">👁️ प्रीव्यू: 480p</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.autoOrient ? "active" : "") + "\" onclick=\"kcs16Action('toggleAutoOri')\">🔄 ऑटो-रोटेट: " + (st.autoOrient ? "ON" : "OFF") + "</button>" +
        "</div>";
    }

    if (tab === "guests") {
      var gKeys = Object.keys(st.guestPeers || {});
      var guestsHtml = gKeys.length
        ? gKeys.map(function(gid) {
            var gp = st.guestPeers[gid];
            return "<div class=\"kcs18-guest-row\">" +
              "<div><strong style=\"font-size:13px;\">🎤 " + safeEsc(gp.name || "अतिथि") + "</strong> <span style=\"font-size:11px; color:var(--text-muted);\">(" + (gp.state === "connected" ? "🟢 लाइव" : "🟡 जुड़ रहे…") + ")</span></div>" +
              "<div style=\"display:flex; gap:5px;\">" +
                "<button type=\"button\" class=\"kcs18-chip\" style=\"padding:4px 8px;\" onclick=\"kcs16Action('muteGuest','" + safeArg(gid) + "')\">" + (gp.muted ? "🔊 अनम्यूट" : "🔇 म्यूट") + "</button>" +
                "<button type=\"button\" class=\"kcs18-chip\" style=\"padding:4px 8px; border-color:#DC2626; color:#DC2626;\" onclick=\"kcs16Action('kickGuest','" + safeArg(gid) + "')\">✕ हटाएँ</button>" +
              "</div>" +
            "</div>";
          }).join("")
        : "<div style=\"font-size:12px; color:var(--text-muted); margin-top:6px;\">अभी कोई अतिथि नहीं जुड़ा है — ऊपर से रूम खोलें और निमंत्रण भेजें।</div>";

      return "" +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🖥️ स्क्रीन लेआउट — अतिथि को स्क्रीन पर सेट करें (5 मोड)</div>" +
        "<div class=\"kcs18-chip-row\" style=\"margin-bottom:10px;\">" +
          STUDIO_LAYOUTS.map(function(ly) {
            return "<button type=\"button\" class=\"kcs18-chip " + (st.layoutMode === ly.id ? "active" : "") + "\" onclick=\"kcs16Action('layout','" + ly.id + "')\">" + safeEsc(ly.label) + "</button>";
          }).join("") +
        "</div>" +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🤝 मल्टी-गेस्ट लाइव रूम (होस्ट + 3 लाइव अतिथि)</div>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap; align-items:center; margin-bottom:8px;\">" +
          (!st.isGuestRoomOpen
            ? "<button type=\"button\" class=\"action-btn primary\" style=\"padding:8px 13px; font-size:12px;\" onclick=\"kcs16Action('openGuestRoom')\">✨ अतिथि रूम खोलें</button>"
            : "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px; border-color:#DC2626; color:#DC2626;\" onclick=\"kcs16Action('closeGuestRoom')\">⏹️ रूम बंद करें</button>") +
          "<span class=\"kcs18-pill\" style=\"background:#7B1620;\">कोड: " + safeEsc(st.guestRoomCode) + "</span>" +
          "<button type=\"button\" class=\"kcs18-chip\" onclick=\"kcs16Action('copyGuestInvite')\">📋 कोड कॉपी</button>" +
          "<button type=\"button\" class=\"kcs18-chip\" style=\"border-color:#15803D; color:#15803D;\" onclick=\"kcs16Action('waGuestInvite')\">📲 WhatsApp निमंत्रण</button>" +
        "</div>" +
        guestsHtml;
    }

    if (tab === "audio") {
      if (!studioCloudMusic.length) syncCloudOfficialMusic(false);
      var allTracks = STUDIO_OFFICIAL_BUNDLED_MUSIC.map(function(t) { return { id: t.id, name: t.name, mood: t.mood, isBundled: true, isCloud: false }; })
        .concat(studioCloudMusic.map(function(t) { return { id: t.id, name: t.name, mood: "आधिकारिक क्लाउड मंच धुन", isBundled: false, isCloud: true }; }))
        .concat(studioMusicLibrary.map(function(t) { return { id: t.id, name: t.name, mood: "आपकी सहेजी गई असली धुन", isBundled: false, isCloud: false }; }));

      var tracksListHtml = allTracks.length
        ? allTracks.map(function(tr) {
            var isPlay = (activeMusicTrackId === tr.id && studioRealAudioEl && !studioRealAudioEl.paused);
            return "<div class=\"kcs18-guest-row\" style=\"margin-top:6px;\">" +
              "<div style=\"min-width:0; flex:1;\"><strong style=\"font-size:12.5px; color:var(--text);\">" + (tr.isBundled ? "" : (tr.isCloud ? "☁️ " : "🎵 ")) + safeEsc(tr.name) + "</strong>" +
                "<div style=\"font-size:10.5px; color:var(--text-muted);\">" + (tr.isBundled ? ("✨ " + safeEsc(tr.mood) + " • ऑफ़लाइन HD ऑडियो") : safeEsc(tr.mood || "")) + "</div>" +
              "</div>" +
              "<div style=\"display:flex; gap:5px; flex-shrink:0;\">" +
                "<button type=\"button\" class=\"kcs18-chip " + (isPlay ? "active" : "") + "\" style=\"padding:5px 10px;\" onclick=\"kcs16Action('music','" + safeArg(isPlay ? "off" : tr.id) + "')\">" + (isPlay ? "⏹️ रोकें" : "▶️ चलाएँ") + "</button>" +
                (tr.isBundled ? "" : ((!tr.isCloud)
                  ? "<button type=\"button\" class=\"kcs18-chip\" style=\"padding:5px 8px; border-color:#DC2626; color:#DC2626;\" onclick=\"kcs16DeleteMusicTrack('" + safeArg(tr.id) + "')\">🗑️</button>"
                  : (isCurrentUserAdmin() ? "<button type=\"button\" class=\"kcs18-chip\" style=\"padding:5px 8px; border-color:#DC2626; color:#DC2626;\" onclick=\"kcs16DeleteCloudMusicTrack('" + safeArg(tr.id) + "')\">🗑️</button>" : ""))) +
              "</div>" +
            "</div>";
          }).join("")
        : "<div style=\"font-size:12px; color:var(--text-muted); padding:10px 11px; border-radius:11px; background:var(--bg); border:1px dashed var(--border); margin-bottom:8px; line-height:1.55;\">🎵 <strong>केवल असली वाद्य संगीत (शून्य नकली/रोबोटिक आवाज़):</strong> ऊपर <strong>📁 फ़ोन से असली MP3 / धुन जोड़ें</strong> दबाकर अपनी वास्तविक बाँसुरी, सितार, ग़ज़ल या Suno AI की धुन चुनें — वह स्थायी रूप से यहीं सुरक्षित हो जाएगी।</div>";

      var adminCloudAddHtml = isCurrentUserAdmin()
        ? ("<div style=\"margin-top:11px; padding-top:9px; border-top:1px dashed var(--border);\">" +
            "<div style=\"font-size:11.5px; font-weight:800; color:var(--primary); margin-bottom:6px;\">👑 एडमिन: सभी कवियों के लिए असली MP3 / Suno धुन क्लाउड पर जोड़ें</div>" +
            "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-bottom:7px;\">" +
              "<label class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px; cursor:pointer; margin:0;\">" +
                "📤 फ़ोन से आधिकारिक MP3 अपलोड करें (सभी कवियों को दिखेगी)" +
                "<input type=\"file\" accept=\"audio/*\" style=\"display:none;\" onchange=\"kcs16AdminUploadCloudMusicFile(this)\" />" +
              "</label>" +
            "</div>" +
            "<div class=\"two-fields\" style=\"margin-bottom:6px;\">" +
              "<input id=\"kcs18-cloud-mus-name\" type=\"text\" placeholder=\"धुन का नाम (जैसे: संध्या बाँसुरी आलाप)\" style=\"padding:7px 9px; border-radius:9px; border:1px solid var(--border); background:var(--bg); color:var(--text); font-size:12px;\" />" +
              "<input id=\"kcs18-cloud-mus-url\" type=\"url\" placeholder=\"वैकल्पिक: सीधा https://.../dhun.mp3 लिंक\" style=\"padding:7px 9px; border-radius:9px; border:1px solid var(--border); background:var(--bg); color:var(--text); font-size:12px;\" />" +
            "</div>" +
            "<button type=\"button\" class=\"kcs18-chip active\" onclick=\"kcs16AddCloudMusicLink()\">➕ लिंक से जोड़ें</button>" +
          "</div>")
        : "";

      return "" +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:7px;\">🎵 वास्तविक काव्यपाठ संगीत लाइब्रेरी (100% असली MP3/WAV • शून्य रोबोटिक टोन)</div>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-bottom:9px;\">" +
          "<label class=\"action-btn primary\" style=\"padding:8px 13px; font-size:12px; cursor:pointer; margin:0;\">" +
            "📁 फ़ोन से असली MP3 / धुन जोड़ें (स्थायी सेव)" +
            "<input type=\"file\" accept=\"audio/*\" style=\"display:none;\" onchange=\"kcs16LoadCustomMusic(this)\" />" +
          "</label>" +
          "<button type=\"button\" class=\"kcs18-chip " + (studioMusicLoopOn ? "active" : "") + "\" onclick=\"kcs16Action('toggleMusicLoop')\">🔁 लूप: " + (studioMusicLoopOn ? "ON" : "OFF") + "</button>" +
          (activeMusicTrackId ? "<button type=\"button\" class=\"kcs18-chip\" style=\"border-color:#DC2626; color:#DC2626;\" onclick=\"kcs16Action('music','off')\">⏹️ संगीत बंद</button>" : "") +
        "</div>" +
        "<div style=\"display:flex; align-items:center; gap:8px; padding:7px 10px; border-radius:11px; background:var(--bg); border:1px solid var(--border); margin-bottom:8px; flex-wrap:wrap;\">" +
          "<span style=\"font-size:12px; font-weight:700; color:var(--primary);\">🔊 संगीत स्तर (<span id=\"kcs18-mus-vol-pct\">" + Math.round((st.musicVolume || 0.18) * 100) + "%</span>):</span>" +
          "<input type=\"range\" min=\"0.02\" max=\"0.60\" step=\"0.02\" value=\"" + Number(st.musicVolume || 0.18).toFixed(2) + "\" style=\"flex:1; min-width:110px; accent-color:var(--primary);\" oninput=\"kcs16Action('musicVol', this.value)\" />" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.musicAutoDuck !== false ? "active" : "") + "\" style=\"padding:4px 9px; font-size:11px;\" onclick=\"kcs16Action('toggleAutoDuck')\">🎚️ ऑटो-डकिंग: " + (st.musicAutoDuck !== false ? "ON" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.voiceNoiseGate !== false ? "active" : "") + "\" style=\"padding:4px 9px; font-size:11px;\" onclick=\"kcs16Action('toggleNoiseGate')\">🎙️ शोर-रोधी: " + (st.voiceNoiseGate !== false ? "ON" : "OFF") + "</button>" +
        "</div>" +
        "<div style=\"font-size:11px; color:var(--text-muted); margin:-3px 0 8px 2px;\">💡 शोर-रोधी (Noise Gate + सरसराहट फ़िल्टर) व ऑटो-डकिंग सक्रिय है: विराम में बैकग्राउंड शोर दब जाएगा और बोलते ही संगीत स्वतः धीमा होगा।</div>" +
        tracksListHtml +
        adminCloudAddHtml;
    }

    if (tab === "tp") {
      return "" +
        "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">📜 सीक्रेट टेलीप्रॉम्प्टर, मंच कविता कार्ड व नाम-पट्टी</div>" +
        (poemsList.length
          ? "<div style=\"display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:7px;\">" +
              "<input type=\"search\" class=\"kc-tp-search-inp\" value=\"" + safeEsc(st.tpPoemSearch || "") + "\" placeholder=\"🔍 रचना या कवि का नाम खोजें (कुल " + poemsList.length + ")…\" oninput=\"kcFilterStudioTpPoems(this.value, false)\" onchange=\"kcFilterStudioTpPoems(this.value, false)\" oncompositionend=\"kcFilterStudioTpPoems(this.value, false)\" style=\"flex:1; min-width:140px; padding:7px 10px; border-radius:10px; border:1.5px solid var(--gold); background:var(--bg); color:var(--text); font-family:inherit; font-size:12.5px;\" />" +
              "<button type=\"button\" class=\"kcs18-chip\" title=\"खोज साफ़ व बंद करें\" style=\"padding:6px 9px;\" onclick=\"kcCloseStudioTpHits(true)\">✕</button>" +
              "<button type=\"button\" class=\"kcs18-chip kc-tp-mine-btn " + (st.tpOnlyMyPoems ? "active" : "") + "\" onclick=\"kcFilterStudioTpPoems(null, true)\">" + (st.tpOnlyMyPoems ? "⭐ केवल मेरी रचनाएँ: ON" : "⭐ मेरी रचनाएँ छाँटें") + "</button>" +
            "</div>" +
            "<div id=\"kcs18-dock-tp-hits\">" + kcRenderStudioTpLiveHitsHTML(poemsList, st.tpPoemSearch || "", !!st.tpOnlyMyPoems, false) + "</div>" +
            "<div class=\"two-fields\" style=\"margin-bottom:8px;\">" +
              "<div class=\"field\" style=\"margin:0;\"><label>टेलीप्रॉम्प्टर में कविता लोड करें (" + poemsList.length + ")</label><select id=\"kcs18-dock-tp-sel\" onchange=\"kcs16LoadPoemTo('tp', this.value)\">" +
                kcBuildStudioPoemOptionsHtml(poemsList, st.tpPoemSearch || "", !!st.tpOnlyMyPoems, "", "— रचना चुनें (सभी " + poemsList.length + ") —", "") +
              "</select></div>" +
              "<div class=\"field\" style=\"margin:0;\"><label>मंच स्क्रीन पर कविता कार्ड</label><select id=\"kcs18-dock-stage-sel\" onchange=\"kcs16LoadPoemTo('stage', this.value)\">" +
                kcBuildStudioPoemOptionsHtml(poemsList, st.tpPoemSearch || "", !!st.tpOnlyMyPoems, st.stagePoemVisible ? st.stagePoemId : "", "✕ मंच से रचना हटाएँ (कुछ न दिखाएँ)", "__CLEAR__") +
              "</select></div>" +
            "</div>"
          : "") +
        "<div class=\"kcs18-chip-row\" style=\"margin-bottom:8px;\">" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.showLowerThird ? "active" : "") + "\" onclick=\"kcs16Action('toggleLowerThird')\">🏷️ नाम-पट्टी: " + (st.showLowerThird ? "ON" : "OFF") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.lowerThirdStyle === "tv" ? "active" : "") + "\" onclick=\"kcs16Action('toggleLtStyle')\">📺 पट्टी स्टाइल: " + (st.lowerThirdStyle === "tv" ? "TV न्यूज़" : "स्वर्णिम आभा") + "</button>" +
          "<button type=\"button\" class=\"kcs18-chip " + (st.stagePoemVisible ? "active" : "") + "\" onclick=\"kcs16Action('toggleStagePoem')\">📌 मंच कविता कार्ड: " + (st.stagePoemVisible ? "ON" : "OFF") + "</button>" +
          ((st.stagePoemVisible || st.stagePoemText) ? "<button type=\"button\" class=\"kcs18-chip\" style=\"border-color:#DC2626; color:#DC2626; font-weight:800;\" onclick=\"kcs16Action('clearStagePoem')\">🗑️ स्क्रीन से रचना हटाएँ</button>" : "") +
        "</div>" +
        "<div class=\"field\" style=\"margin-bottom:8px;\"><label>टेलीप्रॉम्प्टर पाठ (वीडियो में नहीं दिखेगा)</label><textarea rows=\"3\" oninput=\"kcs16UpdateText('teleprompterText', this.value)\">" + safeEsc(st.teleprompterText) + "</textarea></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\" style=\"margin:0;\"><label>कवि का नाम</label><input value=\"" + safeEsc(st.lowerThirdPoet) + "\" oninput=\"kcs16UpdateText('lowerThirdPoet', this.value)\" /></div>" +
          "<div class=\"field\" style=\"margin:0;\"><label>प्रस्तुति / शीर्षक</label><input value=\"" + safeEsc(st.lowerThirdPoem) + "\" oninput=\"kcs16UpdateText('lowerThirdPoem', this.value)\" /></div>" +
        "</div>";
    }

    return "" +
      "<div style=\"font-size:12.5px; font-weight:800; color:var(--primary); margin-bottom:6px;\">📡 ऐप व सोशल मीडिया लाइव प्रसारण केंद्र</div>" +
      "<div class=\"kcs18-chip-row\" style=\"margin-bottom:9px;\">" +
        "<button type=\"button\" class=\"kcs18-chip " + (st.liveSourceMode === "rtmp" ? "active" : "") + "\" onclick=\"kcs16Action('liveSrc','rtmp')\">🔴 1-क्लिक लाइव</button>" +
        "<button type=\"button\" class=\"kcs18-chip " + (st.liveSourceMode === "app" ? "active" : "") + "\" onclick=\"kcs16Action('liveSrc','app')\">🎥 ऐप कैमरा लाइव</button>" +
        "<button type=\"button\" class=\"kcs18-chip " + (st.liveSourceMode === "external" ? "active" : "") + "\" onclick=\"kcs16Action('liveSrc','external')\">▶️ लिंक जोड़ें</button>" +
        "<button type=\"button\" class=\"kcs18-chip " + (st.liveSourceMode === "vmix" ? "active" : "") + "\" onclick=\"kcs16Action('liveSrc','vmix')\">🎛️ vMix / OBS</button>" +
      "</div>" +
      "<div class=\"field\" style=\"margin-bottom:8px;\"><label>लाइव प्रसारण शीर्षक</label><input value=\"" + safeEsc(st.liveTitle) + "\" oninput=\"kcs16UpdateText('liveTitle', this.value)\" /></div>" +
      (st.liveSourceMode === "rtmp"
        ? buildNativeRtmpDockHtml()
        : (st.liveSourceMode === "vmix"
        ? ("<div style=\"padding:10px 11px; border-radius:13px; background:linear-gradient(135deg,rgba(123,22,32,0.10),rgba(198,146,44,0.14)); border:1.5px solid var(--gold); margin-bottom:9px;\">" +
             "<div style=\"font-size:12.5px; font-weight:800; color:var(--primary); margin-bottom:5px;\">🎛️ vMix / OBS लैपटॉप कनेक्ट गाइड (16:9 HD + ऑटो-सेव)</div>" +
             "<ol style=\"margin:0 0 8px 16px; padding:0; font-size:11.5px; color:var(--text); line-height:1.55;\">" +
               "<li>लैपटॉप के <strong>vMix</strong> (Stream ⚙️) या <strong>OBS</strong> (Settings → Stream) से <strong>YouTube Live</strong> (या Facebook Live / HLS .m3u8) शुरू या शेड्यूल करें।</li>" +
               "<li>YouTube / Facebook लाइव का <strong>Share लिंक</strong> कॉपी कर नीचे बॉक्स में पेस्ट करें।</li>" +
               "<li>नीचे <strong>🔴 vMix / OBS लाइव ऐप में चलाएँ</strong> दबाएँ — सभी सदस्यों को नोटिफिकेशन जाएगा, ऐप में 16:9 HD प्लेयर चलेगा और समाप्ति पर वीडियो स्वतः <strong>🎬 गैलरी</strong> में सेव होगा।</li>" +
             "</ol>" +
             "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;\">" +
               "<button type=\"button\" class=\"kcs18-chip\" onclick=\"kcs16Action('pasteVmixUrl')\">📋 क्लिपबोर्ड से पेस्ट करें</button>" +
               "<button type=\"button\" class=\"kcs18-chip\" onclick=\"kcs16Action('copyVmixPreset')\">⚙️ vMix/OBS HD सेटिंग्स कॉपी</button>" +
               "<button type=\"button\" class=\"kcs18-chip\" onclick=\"window.open('https://studio.youtube.com/channel/UC/livestreaming','_blank')\">▶️ YouTube Studio ↗</button>" +
             "</div>" +
             "<div class=\"field\" style=\"margin-bottom:0;\"><label>vMix / OBS से चल रहा YouTube / FB / HLS (.m3u8) लाइव लिंक *</label><input id=\"kcs18-vmix-url-inp\" value=\"" + safeEsc(st.liveStreamUrl) + "\" placeholder=\"https://youtube.com/live/... या https://.../stream.m3u8\" oninput=\"kcs16UpdateText('liveStreamUrl', this.value)\" /></div>" +
           "</div>")
        : (st.liveSourceMode === "external"
        ? ("<div class=\"field\" style=\"margin-bottom:8px;\"><label>YouTube / Facebook लाइव URL पेस्ट करें</label><input value=\"" + safeEsc(st.liveStreamUrl) + "\" placeholder=\"https://youtube.com/live/... या https://facebook.com/...\" oninput=\"kcs16UpdateText('liveStreamUrl', this.value)\" /></div>" +
           "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:9px;\">" +
             "<button type=\"button\" class=\"kcs18-chip\" onclick=\"window.open('https://studio.youtube.com/channel/UC/livestreaming','_blank')\">▶️ YouTube Live खोलें</button>" +
             "<button type=\"button\" class=\"kcs18-chip\" onclick=\"window.open('https://www.facebook.com/live/producer','_blank')\">📘 Facebook Live खोलें</button>" +
           "</div>" +
           "<div style=\"font-size:11px; color:var(--text-muted); margin-bottom:9px; line-height:1.5;\">💡 किसी भी चल रहे YouTube/Facebook लाइव का लिंक ऊपर डालें और नीचे <strong>🔴 ऐप में लाइव प्रकाशित करें</strong> दबाएँ।</div>")
        : "<div style=\"font-size:11px; color:var(--text-muted); margin-bottom:8px; line-height:1.5;\">🎥 <strong>सीधा ऐप लाइव:</strong> बिना किसी बाहरी ऐप के सीधे काव्य चौपाल में HD लाइव जाएँ (रिकॉर्डिंग स्वतः सेव होगी)। सोशल मीडिया पर भी साझा करने हेतु नीचे <strong>📲 लाइव शेयर</strong> दबाएँ।</div>")) +
      "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-bottom:9px;\">" +
        (!st.isLiveOnApp
          ? "<button type=\"button\" class=\"action-btn primary\" style=\"flex:1; padding:9px 13px; font-size:13px;\" onclick=\"kcs16Action('goLive')\">" + (st.liveSourceMode === "app" ? "🔴 अभी ऐप पर लाइव जाएँ" : (st.liveSourceMode === "vmix" ? "🔴 vMix / OBS लाइव ऐप में चलाएँ" : "🔴 ऐप में लाइव प्रकाशित करें")) + "</button>"
          : "<button type=\"button\" class=\"action-btn\" style=\"flex:1; background:#B91C1C; color:#FFF; border-color:#FCA5A5; padding:9px 13px; font-size:13px;\" onclick=\"kcs16Action('askEndLive')\">⏹️ लाइव समाप्त करें</button>") +
        "<button type=\"button\" class=\"action-btn gold\" style=\"padding:9px 12px; font-size:12.5px;\" onclick=\"if(typeof kcShareEntityLink==='function'){kcShareEntityLink('video', (window.chaupalStudioState&&chaupalStudioState.liveBroadcastId)||'', (window.chaupalStudioState&&chaupalStudioState.liveTitle)||'काव्य चौपाल सजीव प्रसारण', '🔴 अभी लाइव जुड़ें');}\">📲 लाइव शेयर</button>" +
      "</div>" +
      (st.isLiveOnApp
        ? "<div class=\"kcs18-daad-bar\">" +
            "<button type=\"button\" class=\"kcs18-chip\" onclick=\"sendStudioStageDaad('👏 वाह! वाह!')\">👏 वाह!</button>" +
            "<button type=\"button\" class=\"kcs18-chip\" onclick=\"sendStudioStageDaad('🌹 अद्भुत प्रस्तुति!')\">🌹 अद्भुत</button>" +
            "<button type=\"button\" class=\"kcs18-chip\" onclick=\"sendStudioStageDaad('🪔 सादर नमन')\">🪔 नमन</button>" +
          "</div>" +
          "<div style=\"margin-top:8px;\"><div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:4px;\">💬 सजीव दर्शक संदेश</div><div id=\"kcs18-host-chat-list\" class=\"kcs16-viewer-chat-box\"></div></div>"
        : ""));
  }

  function renderStudioPane() {
    var box = document.getElementById("manch-studio");
    if (!box) return;
    var st = ensureStudioState();
    syncOrientationPolicyForCurrentScreen();

    var topbarHtml =
      "<div class=\"kcs18-topbar\">" +
        "<div class=\"kcs18-topbar-row\">" +
          "<div>" +
            "<div style=\"font-size:10.5px; color:#FCE49C; font-weight:800; letter-spacing:0.5px;\">KC-STUDIO PRO • हार्डवेयर HD • 10 अनुपम फ़्रेम • मल्टी-गेस्ट</div>" +
            "<div class=\"font-royal\" style=\"font-size:21px; color:#FFF4CC;\">🎙️ चौपाल स्टूडियो प्रो</div>" +
          "</div>" +
          "<div style=\"display:flex; gap:6px; align-items:center;\">" +
            "<button type=\"button\" class=\"sm-btn\" style=\"background:linear-gradient(135deg,#DC2626,#991B1B); color:#FFF; border-color:#FCA5A5; font-weight:800;\" onclick=\"kcEmergencyInstantLiveNow()\">🚨 त्वरित लाइव</button>" +
            "<button type=\"button\" class=\"sm-btn\" style=\"background:rgba(255,255,255,0.16); color:#FFF9EC; border-color:rgba(247,220,139,0.55);\" onclick=\"openManchSub('videos')\">🎬 गैलरी</button>" +
          "</div>" +
        "</div>" +
        "<div class=\"kcs18-mode-bar\">" +
          "<button type=\"button\" class=\"kcs18-mode-btn " + (st.subMode === "record" ? "active" : "") + "\" onclick=\"kcs16Action('subMode','record')\">🎬 सिनेमा रिकॉर्ड</button>" +
          "<button type=\"button\" class=\"kcs18-mode-btn " + (st.subMode === "live" ? "active" : "") + "\" onclick=\"kcs16Action('subMode','live')\">🔴 अल्ट्रा HD लाइव</button>" +
          "<button type=\"button\" class=\"kcs18-mode-btn " + (st.subMode === "guest" ? "active" : "") + "\" onclick=\"kcs16Action('subMode','guest')\">🤝 अतिथि जुड़ें</button>" +
        "</div>" +
        (st.subMode === "record"
          ? ("<div class=\"kcs18-chip-row\" id=\"kcs18-top-q-bar\" style=\"margin-top:6px; justify-content:center; gap:4px;\">" +
              [["auto_max","👑 मैक्स"],["8k","8K"],["4k","4K"],["2k","2K"],["1080p","1080p"],["720p","720p"]].map(function(qi) {
                var qOn = (st.nativeRecQuality || "auto_max") === qi[0];
                return "<button type=\"button\" data-kc-nq=\"" + qi[0] + "\" class=\"kcs18-chip " + (qOn ? "active" : "") + "\" style=\"padding:3px 9px; font-size:11px; border-color:rgba(247,220,139,0.6);\" onclick=\"kcs16Action('nativeRecQuality','" + qi[0] + "')\">" + qi[1] + "</button>";
              }).join("") +
            "</div>")
          : "") +

      "</div>";

    if (st.subMode !== "guest" && openRoomsUnsub) {
      try { openRoomsUnsub(); } catch (eOr2) {}
      openRoomsUnsub = null;
    }
    if (st.subMode === "guest") {
      startOpenRoomsWatcher();

      if (st.joinedAsGuestRoom) {
        var meta = st.guestRoomMeta || {};
        var meshIds = Object.keys(st.guestMeshPeers || {});
        var totalSpk = 2 + meshIds.length; // Host + Me + Other Guests
        var gOri = (meta.orientation === "horizontal") ? "ori-horizontal" : "ori-vertical";
        var gLayout = meta.layoutMode || (totalSpk === 2 ? "split" : (totalSpk === 3 ? "trio" : "grid"));
        if (gLayout === "solo") gLayout = (totalSpk === 2 ? "split" : (totalSpk === 3 ? "trio" : "grid"));
        var gFrame = meta.frameTheme || "royal_gold";
        var gFrameObj = STUDIO_FRAMES.find(function(fr) { return fr.id === gFrame; }) || STUDIO_FRAMES[0];
        var myGuestName = st.lowerThirdPoet || getCurrentOwnerInfo().name || "आप";

        // Build ALL Live Speaker Tiles on Guest Stage (Host + Self + Every Other Guest!)
        var gTiles = [];
        gTiles.push(
          "<div class=\"kcs18-speaker-tile kcs18-tile-0\">" +
            "<video id=\"kcs18-guest-return-vid\" autoplay playsinline style=\"width:100%; height:100%; object-fit:cover;\"></video>" +
            "<span class=\"kcs18-tile-label\">👑 " + safeEsc(meta.hostName || st.guestHostName || "संचालक") + "</span>" +
          "</div>"
        );
        var selfPipCls = (gLayout === "pip") ? " kcs18-tile-pip" : "";
        gTiles.push(
          "<div class=\"kcs18-speaker-tile" + selfPipCls + "\">" +
            "<video id=\"kcs18-guest-self-vid\" autoplay muted playsinline style=\"width:100%; height:100%; object-fit:cover;\"></video>" +
            (st.guestCamMuted ? "<div style=\"position:absolute;inset:0;background:rgba(15,4,8,0.88);display:grid;place-items:center;color:#FEF08A;font-size:13px;font-weight:800;\">🚫 कैमरा बंद</div>" : "") +
            "<span class=\"kcs18-tile-label\">🎤 " + safeEsc(myGuestName) + " (आप)" + (st.micMuted ? " 🔇" : "") + "</span>" +
          "</div>"
        );
        meshIds.forEach(function(oid) {
          var mp = st.guestMeshPeers[oid];
          if (!mp) return;
          gTiles.push(
            "<div class=\"kcs18-speaker-tile\">" +
              "<video id=\"kcs18-gmesh-vid-" + safeEsc(oid) + "\" autoplay playsinline style=\"width:100%; height:100%; object-fit:cover;\"></video>" +
              "<span class=\"kcs18-tile-label\">🎤 " + safeEsc(mp.name || "अतिथि कवि") + "</span>" +
            "</div>"
          );
        });

        var gPoemsList = (typeof state !== "undefined" && Array.isArray(state.poems)) ? state.poems : [];

        box.innerHTML =
          "<div class=\"kcs18-shell\">" +
            (!st.guestFullscreen ? topbarHtml : "") +
            "<div id=\"kcs18-guest-stage\" class=\"" + gOri + " " + (st.guestFullscreen ? "stage-fullscreen" : "") + "\">" +
              "<div id=\"kcs18-guest-grid\" class=\"layout-" + safeEsc(gLayout) + "\">" + gTiles.join("") + "</div>" +
              "<div class=\"kcs18-frame-layer frame-" + safeEsc(gFrame) + "\">" +
                "<span class=\"kcs18-corner tl\"></span><span class=\"kcs18-corner tr\"></span><span class=\"kcs18-corner bl\"></span><span class=\"kcs18-corner br\"></span>" +
              "</div>" +
              "<div class=\"kcs18-hud-top\">" +
                "<div style=\"display:flex; align-items:center; gap:5px; flex-wrap:wrap;\">" +
                  "<span class=\"kcs18-pill " + (meta.isLiveOnApp ? "live-on" : "") + "\"><span class=\"kcs18-dot " + (meta.isLiveOnApp ? "red" : "") + "\"></span><span>" + (meta.isLiveOnApp ? ("🔴 LIVE • 👁️ " + (meta.viewerCount || 0)) : ("🤝 मंच • " + totalSpk + "/4 वक्ता")) + "</span></span>" +
                  "<button type=\"button\" id=\"kcs18-guest-unmute-pill\" class=\"kcs18-pill\" style=\"display:none; background:#B45309; cursor:pointer;\" onclick=\"kcs16UnlockGuestAudio()\">🔊 आवाज़ चालू करें</button>" +
                "</div>" +
                "<button type=\"button\" class=\"kcs18-pill\" style=\"cursor:pointer;\" onclick=\"kcs16Action('toggleGuestFs')\">" + (st.guestFullscreen ? "↙ छोटा" : "⛶ फुल") + "</button>" +
              "</div>" +
              "<div id=\"kcs18-tp-box\" class=\"" + (st.showTeleprompter ? "open" : "") + "\" style=\"right:12px;\">" +
                "<div class=\"kcs18-tp-head\">" +
                  "<span>🔒 टेलीप्रॉम्प्टर</span>" +
                  "<div style=\"display:flex; gap:4px; flex-wrap:wrap;\">" +
                    "<button type=\"button\" id=\"kcs18-tp-mode\" class=\"kcs18-tp-btn " + (st.tpMode !== "scroll" ? "on" : "") + "\" onclick=\"kcs16Action('tpMode')\">" + (st.tpMode !== "scroll" ? "📖 बंद" : "📜 स्क्रॉल") + "</button>" +
                    "<button type=\"button\" id=\"kcs18-tp-play\" class=\"kcs18-tp-btn " + (st.tpScrolling ? "on" : "") + "\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" onclick=\"kcs16Action('tpPlay')\">" + (st.tpScrolling ? "⏸️ रोकें" : "▶️ चलाएँ") + "</button>" +
                    "<button type=\"button\" class=\"kcs18-tp-btn kcs18-tp-spd-step\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" title=\"गति धीमी करें\" onclick=\"kcs16Action('tpSpeedStep',-1)\">−</button>" +
                    "<button type=\"button\" id=\"kcs18-tp-spd\" class=\"kcs18-tp-btn\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" onclick=\"kcs16Action('tpSpeed')\">" + (st.tpSpeed || 0.6) + "x</button>" +
                    "<button type=\"button\" class=\"kcs18-tp-btn kcs18-tp-spd-step\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" title=\"गति बढ़ाएँ\" onclick=\"kcs16Action('tpSpeedStep',1)\">+</button>" +
                    "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('tpFont',-2)\">A-</button>" +
                    "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('tpFont',2)\">A+</button>" +
                    "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcToggleStudioTpEditor()\">✏️</button>" +
                    "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('toggleTp')\">✕</button>" +
                  "</div>" +
                "</div>" +
                "<div id=\"kcs18-tp-scroll\" style=\"font-size:" + (st.tpFontSize || 17) + "px;\"></div>" +
              "</div>" +
              (meta.stagePoemVisible && meta.stagePoemText
                ? "<div id=\"kcs18-stage-poem-card\" class=\"show\" style=\"right:12px;\"><div style=\"font-size:12px; font-weight:800; color:#FEF08A; margin-bottom:4px;\">✦ " + safeEsc(meta.stagePoemTitle || "मंच काव्य प्रस्तुति") + "</div><div style=\"font-size:12px; line-height:1.55; white-space:pre-line;\">" + safeEsc(meta.stagePoemText) + "</div></div>"
                : "") +
              "<div class=\"kcs18-hud-bottom\">" +
                "<button type=\"button\" class=\"kcs18-ctrl-btn " + (st.micMuted ? "danger" : "") + "\" onclick=\"kcs16Action('toggleMic')\">" + (st.micMuted ? "🔇 अनम्यूट" : "🎙️ माइक") + "</button>" +
                "<button type=\"button\" class=\"kcs18-ctrl-btn " + (st.guestCamMuted ? "danger" : "") + "\" onclick=\"kcs16Action('toggleGuestCam')\">" + (st.guestCamMuted ? "🚫 कैमरा" : "📷 कैमरा") + "</button>" +
                "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('switchCam')\">🔄 पलटें</button>" +
                "<button type=\"button\" class=\"kcs18-ctrl-btn\" onclick=\"kcs16Action('toggleTp')\">📜 पाठ</button>" +
                "<button type=\"button\" class=\"kcs18-ctrl-btn danger\" onclick=\"kcs16Action('leaveGuest')\">⏹️ बाहर</button>" +
              "</div>" +
            "</div>" +
            (!st.guestFullscreen
              ? "<div class=\"kcs18-panel\">" +
                  "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🟢 " + safeEsc(st.guestJoinStatus || ("लाइव मंच सक्रिय • रूम " + st.joinedAsGuestRoom)) + "</div>" +
                  (gPoemsList.length
                    ? "<div class=\"field\" style=\"margin-bottom:8px;\"><label>📜 अपने टेलीप्रॉम्प्टर में रचना लोड करें (कुल " + gPoemsList.length + " — केवल आपको दिखेगी)</label>" +
                        "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;\">" +
                          "<input type=\"search\" value=\"" + safeEsc(st.tpPoemSearch || "") + "\" placeholder=\"🔍 रचना या कवि खोजें…\" oninput=\"kcFilterStudioTpPoems(this.value, false)\" style=\"flex:1; min-width:140px; padding:7px 10px; border-radius:10px; border:1.5px solid var(--gold); background:var(--bg); color:var(--text); font-family:inherit; font-size:12.5px;\" />" +
                          "<button type=\"button\" class=\"kcs18-chip kc-tp-mine-btn " + (st.tpOnlyMyPoems ? "active" : "") + "\" onclick=\"kcFilterStudioTpPoems(null, true)\">" + (st.tpOnlyMyPoems ? "⭐ मेरी: ON" : "⭐ मेरी रचनाएँ") + "</button>" +
                        "</div>" +
                        "<select id=\"kcs18-guest-tp-sel\" onchange=\"kcs16LoadPoemTo('tp', this.value)\">" +
                          kcBuildStudioPoemOptionsHtml(gPoemsList, st.tpPoemSearch || "", !!st.tpOnlyMyPoems, "", "— रचना चुनें (सभी " + gPoemsList.length + ") —", "") +
                        "</select></div>"
                    : "") +
                  (meta.isLiveOnApp
                    ? "<div style=\"margin-top:6px;\"><div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:4px;\">💬 सजीव दर्शक संवाद</div><div id=\"kcs18-host-chat-list\" class=\"kcs16-viewer-chat-box\"></div></div>"
                    : "") +
                "</div>"
              : "") +
          "</div>";

        bindGuestStageStreams();
        syncTpInPlace();
        if (meta.isLiveOnApp) renderLiveChatPanelInPlace();
        return;
      }

      // Guest Lobby (Before Joining — shows Open Active Rooms for 1-Tap Join + Manual Room Code!)
      var openRoomsHtml = (st.openStudioRooms && st.openStudioRooms.length)
        ? ("<div style=\"margin-bottom:11px;\">" +
            "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:6px;\">🟢 अभी खुले लाइव मंच (1-टैप में जुड़ें)</div>" +
            st.openStudioRooms.map(function(rm) {
              return "<div class=\"kcs18-open-room-row\">" +
                "<div style=\"min-width:0; flex:1;\">" +
                  "<div style=\"font-size:13.5px; font-weight:800; color:var(--primary);\">🎙️ " + safeEsc(rm.title || "काव्य चौपाल लाइव मंच") + "</div>" +
                  "<div style=\"font-size:11.5px; color:var(--text-muted);\">संचालक: " + safeEsc(rm.hostName || "कवि") + " • कोड: <strong>" + safeEsc(rm.roomCode || rm.id) + "</strong></div>" +
                "</div>" +
                "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 13px; font-size:12px;\" onclick=\"kcs16QuickJoinRoomCode('" + safeEsc(rm.roomCode || rm.id) + "')\">🎥 जुड़ें →</button>" +
              "</div>";
            }).join("") +
          "</div>")
        : "";

      box.innerHTML =
        "<div class=\"kcs18-shell\">" +
          topbarHtml +
          "<div class=\"kcs18-panel\">" +
            "<h3 class=\"section-title\" style=\"margin:0 0 6px;\">🤝 अतिथि कवि के रूप में लाइव मंच से जुड़ें</h3>" +
            "<div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:10px;\">संचालक का रूम कोड डालें या ऊपर खुले मंच पर टैप करें — आपको मंच पर संचालक, स्वयं आपका लाइव कैमरा और अन्य सभी अतिथि एक साथ पूरे ब्रॉडकास्ट फ़्रेम में दिखेंगे।</div>" +
            openRoomsHtml +
            "<div class=\"two-fields\" style=\"margin-bottom:9px;\">" +
              "<div class=\"field\" style=\"margin:0;\"><label>रूम कोड</label><input id=\"kcs18-join-code\" value=\"" + safeEsc(st.guestRoomCode) + "\" placeholder=\"KC-LIVE-123456\" /></div>" +
              "<div class=\"field\" style=\"margin:0;\"><label>आपका नाम</label><input id=\"kcs18-join-name\" value=\"" + safeEsc(st.lowerThirdPoet || getCurrentOwnerInfo().name) + "\" /></div>" +
            "</div>" +
            "<button type=\"button\" class=\"action-btn primary\" onclick=\"kcs16JoinGuestFromForm()\">🎥 लाइव मंच पर जुड़ें</button>" +
            (st.guestJoinStatus ? ("<div style=\"margin-top:9px; padding:9px 11px; border-radius:11px; background:var(--gold-soft); border:1px solid var(--gold); font-size:12.5px; font-weight:700;\">" + safeEsc(st.guestJoinStatus) + "</div>") : "") +
          "</div>" +
        "</div>";
      return;
    }

    var endChoiceHtml = st.pendingEndChoice
      ? "<div class=\"kcs16-review-card\" style=\"border-color:#DC2626;\">" +
          "<div class=\"font-royal\" style=\"font-size:18px; color:var(--primary); margin-bottom:6px;\">🔴 सजीव प्रसारण समाप्त करें?</div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn primary\" onclick=\"kcs16Action('endLivePublish')\">☁️ गैलरी में सहेजें व समाप्त करें</button>" +
            "<button type=\"button\" class=\"action-btn\" onclick=\"kcs16Action('endLiveDiscard')\">⏹️ बिना सहेजे समाप्त करें</button>" +
            "<button type=\"button\" class=\"sm-btn\" onclick=\"kcs16Action('cancelEndLive')\">रद्द करें</button>" +
          "</div>" +
        "</div>"
      : "";

    var reviewHtml = "";
    if (st.reviewOpen && st.lastRecordedUrl) {
      setTimeout(openStudioReviewOverlay, 40);
    }

    var oriCls = (st.orientation === "horizontal") ? "ori-horizontal" : "ori-vertical";
    var fsCls = st.liveFullscreen ? "stage-fullscreen" : "";
    var rlCls = st.ringLight ? "ring-light-on" : "";
    var fcCls = ((st.liveFullscreen && st.cleanFocus) ? "focus-clean " : "") + (st.cleanScreenHud ? "clean-hud-mode" : "");
    var curFrameObj = STUDIO_FRAMES.find(function(fr) { return fr.id === st.frameTheme; }) || STUDIO_FRAMES[0];
    var gCnt = Object.keys(st.guestPeers || {}).length;

    box.innerHTML =
      "<div class=\"kcs18-shell\">" +
        topbarHtml +
        "<div id=\"kcs16-upload-banner\"><div id=\"kcs16-upload-text\" style=\"font-size:12.5px; font-weight:700;\"></div><div class=\"kcs16-prog-track\"><div id=\"kcs16-upload-fill\"></div></div></div>" +
        endChoiceHtml +
        reviewHtml +
        "<div id=\"kcs18-stage\" class=\"" + oriCls + " " + fsCls + " " + rlCls + " " + fcCls + "\">" +
          buildSpeakersGridHTML() +
          "<div id=\"kcs18-frame-layer\" class=\"kcs18-frame-layer frame-" + safeEsc(st.frameTheme || "royal_gold") + "\">" +
            "<span class=\"kcs18-corner tl\"></span><span class=\"kcs18-corner tr\"></span><span class=\"kcs18-corner bl\"></span><span class=\"kcs18-corner br\"></span>" +
            "<span id=\"kcs18-brand-logo-pill\" class=\"kcs18-brand-logo-pill\" style=\"display:" + (st.showBrandLogo && !st.cleanScreenHud ? "inline-flex" : "none") + ";\">🪔 काव्य चौपाल</span>" +
          "</div>" +
          "<div id=\"kcs18-grid-guide\" class=\"kcs18-grid-guide " + (st.showGrid ? "show" : "") + "\"><span></span><span></span><span></span><span></span></div>" +
          "<div class=\"kcs18-hud-top\">" +
            "<div style=\"display:flex; align-items:center; gap:5px;\">" +
              "<span id=\"kcs18-status-pill\" class=\"kcs18-pill\"><span id=\"kcs18-status-dot\" class=\"kcs18-dot\"></span><span id=\"kcs18-status-text\">स्टूडियो तैयार</span></span>" +
              "<span id=\"kcs18-viewer-pill\" class=\"kcs18-pill\" style=\"display:" + (st.isLiveOnApp ? "inline-flex" : "none") + ";\">👁️ " + (st.viewerCount || 0) + "</span>" +
            "</div>" +
            "<div style=\"display:flex; align-items:center; gap:5px;\">" +
              "<button type=\"button\" id=\"kcs18-vu-pill\" class=\"kcs18-pill kcs18-vu-pill " + (st.micMuted ? "vu-muted" : "vu-live") + "\" title=\"माइक सिग्नल जाँच / अनम्यूट\" onclick=\"kcTapStudioVuPill()\">🎙️ <span class=\"kcs18-vu-bar\"><span id=\"kcs18-vu-fill\"></span></span> <span id=\"kcs18-vu-lbl\">" + (st.micMuted ? "म्यूट" : "OK") + "</span></button>" +
              "<button type=\"button\" id=\"kcs18-focus-btn\" class=\"kcs18-pill\" style=\"cursor:pointer; display:" + (st.liveFullscreen ? "inline-flex" : "none") + ";\" onclick=\"kcs16Action('toggleCleanFocus')\">" + (st.cleanFocus ? "👁️ टूल्स" : "🎯 फोकस") + "</button>" +
              "<button type=\"button\" id=\"kcs18-fs-btn\" class=\"kcs18-pill\" style=\"cursor:pointer;\" onclick=\"kcs16Action('toggleFullscreen')\">" + (st.liveFullscreen ? "↙ छोटा" : "⛶ फुल") + "</button>" +
            "</div>" +
          "</div>" +
          "<div class=\"kcs18-rail\">" +
            "<button type=\"button\" class=\"kcs18-rail-btn " + (st.liveStageDrawer === "frames" ? "active" : "") + "\" title=\"सभी 10 भव्य फ़्रेम चुनें (रिकॉर्डिंग में भी लाइव!)\" onclick=\"kcs16Action('liveDrawer','frames')\">🎨</button>" +
            "<button type=\"button\" class=\"kcs18-rail-btn " + (st.showTeleprompter ? "active" : "") + "\" title=\"सीक्रेट टेलीप्रॉम्प्टर\" onclick=\"kcs16Action('toggleTp')\">📜</button>" +
            "<button type=\"button\" class=\"kcs18-rail-btn " + (st.showLowerThird ? "active" : "") + "\" title=\"कवि नाम-पट्टी ON/OFF\" onclick=\"kcs16Action('toggleLowerThird')\">🏷️</button>" +
            "<button type=\"button\" class=\"kcs18-rail-btn " + (st.liveStageDrawer === "music" || activeMusicTrackId ? "active" : "") + "\" title=\"संगीत चुनें / चलाएँ\" onclick=\"kcs16Action('liveDrawer','music')\">🎵</button>" +
            "<button type=\"button\" class=\"kcs18-rail-btn " + (st.micMuted ? "active" : "") + "\" title=\"माइक म्यूट/अनम्यूट\" onclick=\"kcs16Action('toggleMic')\">" + (st.micMuted ? "🔇" : "🎙️") + "</button>" +
            "<button type=\"button\" class=\"kcs18-rail-btn " + (st.ringLight ? "active" : "") + "\" title=\"फेस लाइट\" onclick=\"kcs16Action('toggleRingLight')\">☀️</button>" +
            "<button type=\"button\" class=\"kcs18-rail-btn\" title=\"कैमरा पलटें\" onclick=\"kcs16Action('switchCam')\">🔄</button>" +
            (!st.isRecording && !st.isLiveOnApp
              ? ("<button type=\"button\" class=\"kcs18-rail-btn " + (st.orientation === "horizontal" ? "active" : "") + "\" title=\"9:16 वर्टिकल / 16:9 हॉरिज़ॉन्टल\" onclick=\"kcs16Action('ori','" + (st.orientation === "horizontal" ? "vertical" : "horizontal") + "')\">" + (st.orientation === "horizontal" ? "📺" : "📱") + "</button>")
              : "") +
          "</div>" +
          "<div id=\"kcs18-live-drawer\" class=\"" + (st.liveStageDrawer ? "open" : "") + "\">" + buildLiveStageDrawerHTML() + "</div>" +
          "<div id=\"kcs18-tp-box\" class=\"" + (st.showTeleprompter ? "open" : "") + "\">" +
            "<div class=\"kcs18-tp-head\">" +
              "<span>🔒 टेलीप्रॉम्प्टर</span>" +
              "<div style=\"display:flex; gap:4px; flex-wrap:wrap;\">" +
                "<button type=\"button\" id=\"kcs18-tp-mode\" class=\"kcs18-tp-btn " + (st.tpMode !== "scroll" ? "on" : "") + "\" onclick=\"kcs16Action('tpMode')\">" + (st.tpMode !== "scroll" ? "📖 बंद" : "📜 स्क्रॉल") + "</button>" +
                "<button type=\"button\" id=\"kcs18-tp-cap-btn\" class=\"kcs18-tp-btn " + (st.showCaptionBar ? "on" : "") + "\" title=\"वीडियो पर सक्रिय बंद काव्य-पट्टी (वैकल्पिक)\" onclick=\"kcs16Action('toggleCaptionBar')\">" + (st.showCaptionBar ? "💬 पट्टी:ON" : "💬 पट्टी") + "</button>" +
                "<button type=\"button\" id=\"kcs18-tp-play\" class=\"kcs18-tp-btn " + (st.tpScrolling ? "on" : "") + "\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" onclick=\"kcs16Action('tpPlay')\">" + (st.tpScrolling ? "⏸️ रोकें" : "▶️ चलाएँ") + "</button>" +
                "<button type=\"button\" class=\"kcs18-tp-btn kcs18-tp-spd-step\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" title=\"गति धीमी करें\" onclick=\"kcs16Action('tpSpeedStep',-1)\">−</button>" +
                "<button type=\"button\" id=\"kcs18-tp-spd\" class=\"kcs18-tp-btn\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" onclick=\"kcs16Action('tpSpeed')\">" + (st.tpSpeed || 0.6) + "x</button>" +
                "<button type=\"button\" class=\"kcs18-tp-btn kcs18-tp-spd-step\" style=\"" + (st.tpMode !== "scroll" ? "display:none;" : "") + "\" title=\"गति बढ़ाएँ\" onclick=\"kcs16Action('tpSpeedStep',1)\">+</button>" +
                "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('tpFont',-2)\">A-</button>" +
                "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('tpFont',2)\">A+</button>" +
                "<button type=\"button\" id=\"kcs18-tp-edit-btn\" class=\"kcs18-tp-btn\" onclick=\"kcToggleStudioTpEditor()\">✏️</button>" +
                "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('tpReset')\">↺</button>" +
                "<button type=\"button\" class=\"kcs18-tp-btn\" onclick=\"kcs16Action('toggleTp')\">✕</button>" +
              "</div>" +
            "</div>" +
            "<div id=\"kcs18-tp-scroll\" style=\"font-size:" + (st.tpFontSize || 17) + "px;\"></div>" +
          "</div>" +
          "<div id=\"kcs18-caption-bar\" class=\"kcs18-caption-bar " + (st.showCaptionBar && !st.cleanScreenHud ? "show" : "") + " " + (!(st.showLowerThird && (st.lowerThirdPoet || st.lowerThirdPoem)) ? "no-lt" : "") + "\">" + safeEsc(kcGetActiveTpCaptionText(st)) + "</div>" +
          "<div id=\"kcs18-stage-poem-card\" class=\"" + (st.stagePoemVisible && st.stagePoemText ? "show" : "") + "\">" +
            "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:5px;\">" +
              "<span style=\"font-size:12px; font-weight:800; color:#FEF08A;\">✦ " + safeEsc(st.stagePoemTitle || "काव्य प्रस्तुति") + "</span>" +
              "<button type=\"button\" style=\"border:1px solid #FCA5A5; background:#B91C1C; color:#FFF; border-radius:999px; padding:2px 9px; font-size:10.5px; font-weight:800; cursor:pointer; flex-shrink:0;\" onclick=\"kcs16Action('clearStagePoem')\">✕ हटाएँ</button>" +
            "</div>" +
            "<div style=\"font-size:12px; line-height:1.55; white-space:pre-line;\">" + safeEsc(st.stagePoemText) + "</div>" +
          "</div>" +
          "<div class=\"kcs18-lower-third " + (st.showLowerThird ? "show" : "") + " " + (st.lowerThirdStyle === "tv" ? "lt-tv" : "") + "\">" +
            "<div style=\"font-size:13px; font-weight:800; color:#FEF08A; line-height:1.2;\">" + safeEsc(st.lowerThirdPoet) + (st.lowerThirdCity ? (" • " + safeEsc(st.lowerThirdCity)) : "") + "</div>" +
            "<div style=\"font-size:11.5px; color:#FFF9EC; opacity:0.92;\">" + safeEsc(st.lowerThirdPoem) + "</div>" +
          "</div>" +
          "<div id=\"kcs18-countdown\">" +
            "<div class=\"kcs18-count-num\" id=\"kcs18-count-num\">3</div>" +
            "<div style=\"margin-top:10px; font-size:13.5px; font-weight:700;\">तैयार हो जाइए… काव्य चौपाल स्टूडियो</div>" +
            "<button type=\"button\" class=\"kcs18-ctrl-btn\" style=\"margin-top:10px;\" onclick=\"kcs16Action('cancelCountdown')\">रद्द करें</button>" +
          "</div>" +
          "<div class=\"kcs18-hud-bottom\" id=\"kcs18-hud-bottom\">" + buildBottomControlsHTML() + "</div>" +
        "</div>" +
        "<div class=\"kcs18-dock-bar\">" +
          "<select id=\"kcs18-dock-select\" class=\"kcs18-dock-select\" onchange=\"kcs16Action('dock', this.value)\">" +
            "<option value=\"beauty\" " + ((st.dockTab || "beauty") === "beauty" ? "selected" : "") + ">✨ ब्यूटी, फ़िल्टर व 10 फ़्रेम</option>" +
            "<option value=\"look\" " + (st.dockTab === "look" ? "selected" : "") + ">🎬 वीडियो क्वालिटी (4K/1080p) व सेटअप</option>" +
            "<option value=\"audio\" " + (st.dockTab === "audio" ? "selected" : "") + ">🎵 असली काव्यपाठ संगीत (MP3)</option>" +
            "<option value=\"tp\" " + (st.dockTab === "tp" ? "selected" : "") + ">📜 नाम-पट्टी व सीक्रेट टेलीप्रॉम्प्टर</option>" +
            "<option value=\"livecfg\" " + (st.dockTab === "livecfg" ? "selected" : "") + ">📡 YouTube / FB / ऐप लाइव</option>" +
            "<option value=\"guests\" " + (st.dockTab === "guests" ? "selected" : "") + ">🤝 मल्टी-गेस्ट मंच (" + (gCnt + 1) + "/4 वक्ता)</option>" +
          "</select>" +
          "<button type=\"button\" class=\"kcs18-dock-tab " + (st.liveStageDrawer === "frames" ? "active" : "") + "\" style=\"flex:0 0 auto; padding:9px 11px; white-space:nowrap;\" onclick=\"kcs16Action('liveDrawer','frames')\">🎨 लाइव</button>" +
        "</div>" +
        "<div class=\"kcs18-panel\" id=\"kcs18-dock-body\">" + buildDockBodyHTML() + "</div>" +
      "</div>";

    bindStreamsToStageGrid();
    syncStageHudInPlace();
    syncTpInPlace();
    if (st.isLiveOnApp) renderLiveChatPanelInPlace();
  }

  /* ---------------- 10. STUDIO ACTION DISPATCHER ---------------- */
  window.kcs16UpdateText = function(field, val) {
    var st = ensureStudioState();
    st[field] = String(val || "");
    if (field === "teleprompterText") { st.tpStanzaIdx = 0; syncTpInPlace(); }
    if (field === "lowerThirdPoet" || field === "lowerThirdPoem") {
      var lt = document.querySelector(".kcs18-lower-third");
      if (lt) {
        lt.innerHTML = "<div style=\"font-size:13px; font-weight:800; color:#FEF08A; line-height:1.2;\">" + safeEsc(st.lowerThirdPoet) + (st.lowerThirdCity ? (" • " + safeEsc(st.lowerThirdCity)) : "") + "</div><div style=\"font-size:11.5px; color:#FFF9EC; opacity:0.92;\">" + safeEsc(st.lowerThirdPoem) + "</div>";
      }
    }
  };

  window.kcs16LoadPoemTo = function(target, poemId) {
    var st = ensureStudioState();
    if (target === "stage" && (!poemId || poemId === "__CLEAR__")) {
      st.stagePoemId = "";
      st.stagePoemTitle = "";
      st.stagePoemText = "";
      st.stagePoemVisible = false;
      renderStudioPane();
      toast("✓ मंच स्क्रीन से रचना हटा दी गई");
      return;
    }
    if (!poemId || typeof state === "undefined" || !Array.isArray(state.poems)) return;
    var p = state.poems.find(function(x) { return x && x.id === poemId; });
    if (!p) return;
    if (target === "stage") {
      st.stagePoemId = p.id || "";
      st.stagePoemTitle = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.title || "कविता", p.language) : (p.title || "कविता");
      var _stPText = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.content || "", p.language) : (p.content || "");
    st.stagePoemText = String(_stPText).split(/\n+/).slice(0, 8).join("\n");
      st.stagePoemVisible = true;
      renderStudioPane();
      toast("📌 कविता मंच स्क्रीन पर लग गई — हटाने हेतु ‘✕ हटाएँ’ दबाएँ ✓");
    } else {
      st.teleprompterText = "✦ " + (p.title || "कविता") + " ✦\n\n" + (p.content || "");
      st.lowerThirdPoem = p.title || st.lowerThirdPoem;
      if (p.poet) st.lowerThirdPoet = p.poet;
      st.showTeleprompter = true;
      st.tpScrolling = false;
      st.tpPoemSearch = "";
      tpFloatY = 0; tpLastAppliedTop = 0; tpLastTs = 0;
      if (typeof window.kcCloseStudioTpHits === "function") window.kcCloseStudioTpHits(false);
      if (typeof window.kcToggleStudioTpEditor === "function") window.kcToggleStudioTpEditor(false);
      renderStudioPane();
      toast("📜 ‘" + (p.title || "रचना") + "’ टेलीप्रॉम्प्टर में लोड हो गई ✓");
    }
  };


  window.kcs16HandleNativeVideoCapture = function(input) {
    var f = input && input.files && input.files[0];
    if (!f) return;
    var st = ensureStudioState();
    if (st.lastRecordedUrl) { try { URL.revokeObjectURL(st.lastRecordedUrl); } catch (e) {} }
    st.lastRecordedBlob = f;
    st.lastRecordedUrl = URL.createObjectURL(f);
    st.lastRecordedMime = f.type || "video/mp4";
    st.lastRecordedOri = st.orientation || "vertical";
    st.lastRecordedDur = 0;
    st.reviewOpen = true;
    openStudioReviewOverlay();
    toast("🎬 फ़ोन के मूल कैमरे से रिकॉर्डेड HD वीडियो तैयार है ✓");
  };

  window.kcs16JoinGuestFromForm = joinGuestRoomFromForm;

  function _kcs16ActionCore(act, val) {
    var st = ensureStudioState();
    if (act === "subMode") { st.subMode = val || "record"; if (st.subMode !== "guest" && openRoomsUnsub) { try { openRoomsUnsub(); } catch (eOr3) {} openRoomsUnsub = null; } if (val === "live") { st.dockTab = "livecfg"; if (!st.liveSourceMode) st.liveSourceMode = "rtmp"; } renderStudioPane(); return; }
    if (act === "dock") {
      st.dockTab = val || "beauty";
      var dbEl = document.getElementById("kcs18-dock-body");
      if (dbEl) dbEl.innerHTML = buildDockBodyHTML();
      var dSel = document.getElementById("kcs18-dock-select");
      if (dSel && dSel.value !== st.dockTab) dSel.value = st.dockTab;
      if (st.dockTab === "livecfg" && st.isLiveOnApp) renderLiveChatPanelInPlace();
      return;
    }
    if (act === "liveFrameSubTab") {
      st.liveFrameSubTab = val || "filter";
      syncLiveStageDrawerInPlace();
      return;
    }
    if (act === "setup") {
      var sp = STUDIO_SETUPS.find(function(x) { return x.id === val; });
      if (!sp) return;
      st.activeSetup = sp.id; st.layoutMode = sp.layout; st.frameTheme = sp.frame;
      st.activeFilter = sp.filter; st.ringLight = !!sp.ring; st.fitMode = sp.fit || "smart"; st.userZoom = 1.0;
      var spFlt = STUDIO_FILTERS.find(function(x) { return x.id === sp.filter; });
      st.beautyLevel = (spFlt && spFlt.beauty > 0) ? Math.round(spFlt.beauty * 100) : 0;
      if (!st.isRecording && !st.isLiveOnApp && st.orientation !== sp.ori) {
        st.orientation = sp.ori;
        syncOrientationPolicyForCurrentScreen();
        if (st.isCameraReady) setTimeout(function() { startStudioCamera(true).catch(function() {}); }, 220);
      }
      renderStudioPane();
      toast("🎛️ स्टूडियो सेटअप लागू: " + sp.label + " ✓");
      return;
    }
    if (act === "startCam") { startStudioCamera(false); return; }
    if (act === "switchCam") {
      if (st.isRecording) { toast("रिकॉर्डिंग रोककर कैमरा पलटें"); return; }
      st.facingMode = (st.facingMode === "user") ? "environment" : "user";
      startStudioCamera(true).then(function(ns) { replaceTrackOnAllStudioPeers(ns); if (st.subMode === "guest") bindGuestStageStreams(); toast(st.facingMode === "user" ? "🤳 फ्रंट कैमरा सक्रिय" : "📷 बैक कैमरा सक्रिय"); syncStageHudInPlace(); }).catch(function() {});
      return;
    }
    if (act === "toggleMic") {
      st.micMuted = !st.micMuted;
      if (hostCamStream) hostCamStream.getAudioTracks().forEach(function(t) { t.enabled = !st.micMuted; });
      syncMultiGuestAudioSources();
      if (st.joinedAsGuestRoom && guestClientId && typeof db !== "undefined" && db) {
        db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.joinedAsGuestRoom).collection("guests").doc(guestClientId).set({ selfMuted: !!st.micMuted, forceMuted: false }, { merge: true }).catch(function() {});
      }
      if (st.subMode === "guest" && st.joinedAsGuestRoom) renderStudioPane();
      else syncStageHudInPlace();
      toast(st.micMuted ? "🔇 माइक म्यूट" : "🎙️ माइक चालू");
      return;
    }
    if (act === "toggleGuestCam") {
      st.guestCamMuted = !st.guestCamMuted;
      if (hostCamStream) hostCamStream.getVideoTracks().forEach(function(t) { t.enabled = !st.guestCamMuted; });
      renderStudioPane();
      toast(st.guestCamMuted ? "🚫 कैमरा बंद" : "📷 कैमरा चालू");
      return;
    }
    if (act === "toggleGuestFs") {
      st.guestFullscreen = !st.guestFullscreen;
      syncFullscreenChrome(st.guestFullscreen);
      renderStudioPane();
      return;
    }
    if (act === "fitMode") {
      st.fitMode = (val === "balanced" || val === "wide") ? val : "fill";
      if (st.fitMode === "wide") st.userZoom = 1.0;
      applyVideoElementVisuals();
      var dFt = document.getElementById("kcs18-dock-body");
      if (dFt && st.dockTab === "look") dFt.innerHTML = buildDockBodyHTML();
      toast(st.fitMode === "fill" ? "📱 फुल स्क्रीन फ़िट सक्रिय ✓" : (st.fitMode === "balanced" ? "🎬 संतुलित व्यू सक्रिय ✓" : "📐 पूरा वाइड व्यू सक्रिय ✓"));
      return;
    }
    if (act === "cycleFit") {
      var orderF = ["fill", "balanced", "wide"];
      window.kcs16Action("fitMode", orderF[(orderF.indexOf(st.fitMode || "fill") + 1) % orderF.length]);
      return;
    }
    if (act === "liveDrawer") {
      st.liveStageDrawer = (st.liveStageDrawer === val) ? "" : (val || "");
      syncLiveStageDrawerInPlace();
      return;
    }
    if (act === "cycleFrame") {
      var curI = STUDIO_FRAMES.findIndex(function(x) { return x.id === st.frameTheme; });
      var nextObj = STUDIO_FRAMES[(curI + 1) % STUDIO_FRAMES.length];
      window.kcs16Action("frame", nextObj.id);
      return;
    }
    if (act === "pasteVmixUrl") {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function(t) {
          var cleanU = String(t || "").trim();
          if (!cleanU) { toast("क्लिपबोर्ड खाली है — पहले लाइव लिंक कॉपी करें"); return; }
          window.kcs16UpdateText("liveStreamUrl", cleanU);
          var elV = document.getElementById("kcs18-vmix-url-inp"); if (elV) elV.value = cleanU;
          toast("📋 लाइव लिंक पेस्ट हो गया ✓");
        }).catch(function() { toast("नीचे बॉक्स में लॉन्ग-प्रेस कर पेस्ट करें"); });
      } else { toast("नीचे बॉक्स में लॉन्ग-प्रेस कर पेस्ट करें"); }
      return;
    }
    if (act === "copyVmixPreset") {
      var txtV = "vMix / OBS Optimal Settings (Kavya Chaupal 16:9 HD):\nResolution: 1920x1080\nFPS: 30\nBitrate: 4500 Kbps (CBR)\nKeyframe: 2 sec\nAudio: AAC 128 Kbps 48kHz";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txtV).then(function() { toast("📋 vMix / OBS HD सेटिंग्स कॉपी हो गईं ✓"); }).catch(function() { toast("1920x1080 • 30fps • 4500 Kbps • Keyframe 2s"); });
      } else { toast("1920x1080 • 30fps • 4500 Kbps • Keyframe 2s"); }
      return;
    }
    if (act === "toggleCleanHud") {
      st.cleanScreenHud = !st.cleanScreenHud;
      if (st.cleanScreenHud) { st.showLowerThird = false; st.burnFrameInVideo = false; }
      else { st.showLowerThird = true; }
      var stgCh = document.getElementById("kcs18-stage");
      if (stgCh) stgCh.classList.toggle("clean-hud-mode", !!st.cleanScreenHud);
      var lpCh = document.getElementById("kcs18-brand-logo-pill");
      if (lpCh) lpCh.style.display = (st.showBrandLogo && !st.cleanScreenHud) ? "inline-flex" : "none";
      var ltCh = document.querySelector(".kcs18-lower-third");
      if (ltCh) ltCh.classList.toggle("show", !!st.showLowerThird);
      syncCaptionBarInPlace();
      var dCh = document.getElementById("kcs18-dock-body");
      if (dCh && (st.dockTab === "beauty" || st.dockTab === "look")) dCh.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace();
      toast(st.cleanScreenHud ? "🎯 100% साफ़ स्क्रीन चालू — मंच बैज, फ़्रेम व पट्टी छिपा दी गई ✓" : "👑 मंच बैज व नाम-पट्टी पुनः चालू ✓");
      return;
    }
    if (act === "toggleCleanFocus") {
      st.cleanFocus = !st.cleanFocus;
      var stgFc = document.getElementById("kcs18-stage");
      if (stgFc) stgFc.classList.toggle("focus-clean", !!(st.liveFullscreen && st.cleanFocus));
      renderStudioPane();
      toast(st.cleanFocus ? "🎯 डिस्ट्रैक्शन-फ़्री फोकस व्यू चालू ✓" : "👁️ सभी स्टूडियो टूल्स वापस दिख रहे हैं");
      return;
    }
    if (act === "setZoom") {
      var zv = Math.max(1.0, Math.min(2.2, parseFloat(val) || 1.0));
      st.userZoom = zv;
      var zL = document.getElementById("kcs18-zoom-lbl");
      if (zL) zL.textContent = zv.toFixed(1) + "x";
      applyVideoElementVisuals();
      return;
    }
    if (act === "toggleLogo") {
      st.showBrandLogo = !st.showBrandLogo;
      try { localStorage.setItem("kc_studio_show_logo_v1", st.showBrandLogo ? "1" : "0"); } catch (eLg) {}
      var lp = document.getElementById("kcs18-brand-logo-pill");
      if (lp) lp.style.display = (st.showBrandLogo && !st.cleanScreenHud) ? "inline-flex" : "none";
      var dLg = document.getElementById("kcs18-dock-body");
      if (dLg && (st.dockTab === "beauty" || st.dockTab === "look")) dLg.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace();
      toast(st.showBrandLogo ? "🪔 काव्य चौपाल लोगो वीडियो में जोड़ा गया ✓" : "🎯 काव्य चौपाल लोगो हटाया गया — शुद्ध साफ़ वीडियो ✓");
      return;
    }
    if (act === "toggleBurnFrame") {
      st.burnFrameInVideo = (st.burnFrameInVideo === false);
      var dBf = document.getElementById("kcs18-dock-body");
      if (dBf && (st.dockTab === "look" || st.dockTab === "beauty")) dBf.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace();
      toast(st.burnFrameInVideo ? "🎨 चुना हुआ भव्य फ़्रेम व नाम-पट्टी अब रिकॉर्डेड वीडियो में भी सेव होंगे ✓" : "🎯 शुद्ध बिना-फ़्रेम रॉ कैमरा रिकॉर्डिंग सक्रिय");
      return;
    }
    if (act === "frame") {
      st.frameTheme = val || "royal_gold";
      var fl = document.getElementById("kcs18-frame-layer");
      var fObj = STUDIO_FRAMES.find(function(x) { return x.id === st.frameTheme; }) || STUDIO_FRAMES[0];
      if (fl) {
        fl.className = "kcs18-frame-layer frame-" + st.frameTheme;
        // [v222 ZERO-THEME-TAG]: Never display or burn the frame theme name permanently on top of the video!
      }
      // Zero-rebuild 0.1ms in-place active chip toggle (ELIMINATES frame-switch freeze completely!)
      document.querySelectorAll("#kcs18-dock-body .kcs18-chip[onclick*=\"'frame'\"], #kcs18-live-drawer .kcs18-ld-btn[onclick*=\"'frame'\"]").forEach(function(btn) {
        var oc = btn.getAttribute("onclick") || "";
        btn.classList.toggle("active", oc.indexOf("'" + st.frameTheme + "'") !== -1);
      });
      syncHostRoomMetaToFirestore();
      toast("फ़्रेम थीम: " + fObj.label + " ✓");
      return;
    }
    if (act === "layout") {
      st.layoutMode = val || "solo";
      syncHostRoomMetaToFirestore();
      renderStudioPane();
      var lObj = STUDIO_LAYOUTS.find(function(x) { return x.id === st.layoutMode; });
      toast("🖥️ स्क्रीन लेआउट: " + (lObj ? lObj.label : st.layoutMode) + " ✓");
      return;
    }
    if (act === "ori" || act === "orientation") {
      if (st.isRecording || st.isLiveOnApp) { toast("रिकॉर्डिंग/लाइव के बीच ओरिएंटेशन नहीं बदला जा सकता"); return; }
      st.orientation = (val === "horizontal") ? "horizontal" : "vertical";
      syncOrientationPolicyForCurrentScreen();
      renderStudioPane();
      if (st.isCameraReady) {
        var _vtO = (hostCamStream && hostCamStream.getVideoTracks) ? hostCamStream.getVideoTracks()[0] : null;
        var _iH = (st.orientation === "horizontal");
        var _oW = _iH ? (st.qualityMode === "hd" ? 1280 : 854) : (st.qualityMode === "hd" ? 1280 : (st.qualityMode === "sd" ? 640 : 960));
        var _oH = _iH ? (st.qualityMode === "hd" ? 720 : 480) : (st.qualityMode === "hd" ? 960 : (st.qualityMode === "sd" ? 480 : 720));
        if (_vtO && _vtO.readyState === "live" && typeof _vtO.applyConstraints === "function") {
          _vtO.applyConstraints({ width: { ideal: _oW }, height: { ideal: _oH }, frameRate: { ideal: 30 } }).then(function() {
            var _sO = _vtO.getSettings ? _vtO.getSettings() : {};
            if (_sO.width && _sO.height) { st.camNaturalW = _sO.width; st.camNaturalH = _sO.height; st.camResLabel = _sO.width + "×" + _sO.height + " • 30fps"; }
            bindStreamsToStageGrid(); applyVideoElementVisuals(); syncStageHudInPlace();
          }).catch(function() { startStudioCamera(true).catch(function() {}); });
        } else { startStudioCamera(true).catch(function() {}); }
      }
      toast(st.orientation === "horizontal" ? "📺 16:9 हॉरिज़ॉन्टल वाइड मोड (स्क्रीन आड़ी हुई) ✓" : "📱 9:16 वर्टिकल मोड (पोर्ट्रेट लॉक) ✓");
      return;
    }
    if (act === "nativeRecQuality") {
      var validNQ = { auto_max: 1, "8k": 1, "4k": 1, "2k": 1, "1440p": 1, "1080p": 1, "720p": 1, "480p": 1 };
      st.nativeRecQuality = validNQ[val] ? val : "auto_max";
      try { localStorage.setItem("kc_studio_native_rec_q_v1", st.nativeRecQuality); } catch (e) {}
      document.querySelectorAll("[data-kc-nq]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-kc-nq") === st.nativeRecQuality);
      });
      document.querySelectorAll("#kcs18-dock-body .kcs18-chip[onclick*=\"'nativeRecQuality'\"]").forEach(function(b) {
        var oc = b.getAttribute("onclick") || "";
        b.classList.toggle("active", oc.indexOf("'" + st.nativeRecQuality + "'") !== -1);
      });
      syncStageHudInPlace();
      var dc = kcGetDeviceVideoCaps();
      var curMax = dc ? ((st.facingMode === "environment") ? dc.backTier : dc.frontTier) : "";
      if (dc && st.nativeRecQuality !== "auto_max" && kcTierRank(st.nativeRecQuality) > kcTierRank(curMax)) {
        toast("ℹ️ इस कैमरे में " + kcTierLabel(st.nativeRecQuality) + " हार्डवेयर नहीं — रिकॉर्डिंग अधिकतम " + kcTierLabel(curMax) + " पर चलेगी" + (st.facingMode === "environment" ? "" : " (बैक कैमरा आज़माएँ)"));
      } else {
        toast("✅ रिकॉर्डिंग गुणवत्ता सेट: " + kcNativeRecBtnLabel(st.nativeRecQuality) + " ✓");
      }
      return;
    }
    if (act === "quality") {
      st.qualityMode = (val === "sd" || val === "hd" || val === "saver") ? val : "saver";
      var dQ = document.getElementById("kcs18-dock-body");
      if (dQ) dQ.innerHTML = buildDockBodyHTML();
      var isH = (st.orientation === "horizontal");
      var qW = isH ? (st.qualityMode === "hd" ? 1280 : (st.qualityMode === "sd" ? 854 : 1024)) : (st.qualityMode === "hd" ? 1280 : (st.qualityMode === "sd" ? 640 : 960));
      var qH = isH ? (st.qualityMode === "hd" ? 720 : (st.qualityMode === "sd" ? 480 : 576)) : (st.qualityMode === "hd" ? 960 : (st.qualityMode === "sd" ? 480 : 720));
      var vtQ = (hostCamStream && hostCamStream.getVideoTracks) ? hostCamStream.getVideoTracks()[0] : null;
      if (st.isCameraReady && !st.isRecording && vtQ && vtQ.readyState === "live" && typeof vtQ.applyConstraints === "function") {
        st.camResLabel = qW + "×" + qH + " • 30fps";
        syncStageHudInPlace();
        vtQ.applyConstraints({ width: { ideal: qW }, height: { ideal: qH }, frameRate: { ideal: 30 } }).then(function() {
          var sQ = vtQ.getSettings ? vtQ.getSettings() : {};
          if (sQ.width && sQ.height) {
            st.camNaturalW = sQ.width;
            st.camNaturalH = sQ.height;
            st.camResLabel = sQ.width + "×" + sQ.height + (sQ.frameRate ? (" • " + Math.round(sQ.frameRate) + "fps") : "");
          }
          applyVideoElementVisuals();
          syncStageHudInPlace();
        }).catch(function() {
          startStudioCamera(true).catch(function() {});
        });
      } else {
        syncStageHudInPlace();
      }
      toast(st.qualityMode === "hd" ? "✨ अल्ट्रा HD 720p तुरंत सक्रिय ✓" : (st.qualityMode === "sd" ? "⚡ 480p तेज़ तुरंत सक्रिय ✓" : "💾 कॉम्पैक्ट HD तुरंत सक्रिय ✓"));
      return;
    }
    if (act === "toggleAutoOri") {
      st.autoOrient = !st.autoOrient;
      syncOrientationPolicyForCurrentScreen();
      var dA = document.getElementById("kcs18-dock-body");
      if (dA) dA.innerHTML = buildDockBodyHTML();
      toast(st.autoOrient ? "🔄 केवल स्टूडियो ऑटो-रोटेट चालू ✓" : "🔒 स्टूडियो पोर्ट्रेट लॉक");
      return;
    }
    if (act === "toggleMirror") {
      st.mirrorFront = !st.mirrorFront; applyVideoElementVisuals();
      var dM = document.getElementById("kcs18-dock-body"); if (dM) dM.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace(); return;
    }
    if (act === "toggleRingLight") {
      st.ringLight = !st.ringLight;
      var stgR = document.getElementById("kcs18-stage"); if (stgR) stgR.classList.toggle("ring-light-on", st.ringLight);
      var dR = document.getElementById("kcs18-dock-body"); if (dR && (st.dockTab === "look" || st.dockTab === "beauty")) dR.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace();
      toast(st.ringLight ? "☀️ फेस लाइट रिंग चालू ✓" : "फेस लाइट रिंग बंद"); return;
    }
    if (act === "cycleBokeh") { st.portraitBokeh = (Number(st.portraitBokeh || 0) + 1) % 3; applyVideoElementVisuals(); var dBk = document.getElementById("kcs18-dock-body"); if (dBk && st.dockTab === "beauty") dBk.innerHTML = buildDockBodyHTML(); syncLiveStageDrawerInPlace(); toast(st.portraitBokeh >= 2 ? "🎥 सिनेमा पोर्ट्रेट बोकेह+ चालू (पृष्ठभूमि ब्लर) ✓" : (st.portraitBokeh === 1 ? "🎬 सौम्य पोर्ट्रेट बोकेह चालू ✓" : "🎬 पोर्ट्रेट बोकेह बन्द")); return; }
    if (act === "toggleAntiGlare") { st.antiGlare = (st.antiGlare === false); applyVideoElementVisuals(); var dAg = document.getElementById("kcs18-dock-body"); if (dAg && st.dockTab === "beauty") dAg.innerHTML = buildDockBodyHTML(); syncLiveStageDrawerInPlace(); toast(st.antiGlare ? "🌤️ सूरज चमक-रोधी व क्लैरिटी चालू ✓" : "🌤️ चमक-रोधी बन्द"); return; }
    if (act === "toggleGrid") { st.showGrid = !st.showGrid; var gEl = document.getElementById("kcs18-grid-guide"); if (gEl) gEl.classList.toggle("show", st.showGrid); return; }
    if (act === "toggleLowerThird") {
      st.showLowerThird = !st.showLowerThird;
      var ltEl = document.querySelector(".kcs18-lower-third"); if (ltEl) ltEl.classList.toggle("show", st.showLowerThird); syncCaptionBarInPlace();
      document.querySelectorAll(".kcs18-rail-btn[onclick*='toggleLowerThird']").forEach(function(b) { b.classList.toggle("active", !!st.showLowerThird); });
      var dL = document.getElementById("kcs18-dock-body"); if (dL && (st.dockTab === "tp" || st.dockTab === "beauty")) dL.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace(); return;
    }
    if (act === "toggleLtStyle") {
      st.lowerThirdStyle = (st.lowerThirdStyle === "tv") ? "royal" : "tv";
      var ltS = document.querySelector(".kcs18-lower-third"); if (ltS) ltS.classList.toggle("lt-tv", st.lowerThirdStyle === "tv");
      var dLs = document.getElementById("kcs18-dock-body"); if (dLs && st.dockTab === "tp") dLs.innerHTML = buildDockBodyHTML(); return;
    }
    if (act === "clearStagePoem") {
      st.stagePoemId = "";
      st.stagePoemTitle = "";
      st.stagePoemText = "";
      st.stagePoemVisible = false;
      renderStudioPane();
      toast("✓ मंच स्क्रीन से रचना हटा दी गई");
      return;
    }
    if (act === "toggleStagePoem") {
      if (!st.stagePoemText) { toast("पहले ऊपर ड्रॉपडाउन से कोई रचना चुनें"); return; }
      st.stagePoemVisible = !st.stagePoemVisible;
      var spC = document.getElementById("kcs18-stage-poem-card"); if (spC) spC.classList.toggle("show", !!(st.stagePoemVisible && st.stagePoemText));
      var dSp = document.getElementById("kcs18-dock-body"); if (dSp && st.dockTab === "tp") dSp.innerHTML = buildDockBodyHTML(); return;
    }
    if (act === "filter") {
      st.activeFilter = val || "natural";
      var fSel = STUDIO_FILTERS.find(function(x) { return x.id === st.activeFilter; });
      if (st.activeFilter === "natural" || st.activeFilter === "classic_bw") {
        if (typeof window.kcSetBeautyLevelV2605 === "function") window.kcSetBeautyLevelV2605(0);
        else st.beautyLevel = 0;
      } else if (fSel && fSel.beauty > 0 && (!st.beautyLevel || st.beautyLevel === 0)) {
        var autoB = Math.round(fSel.beauty * 100);
        if (typeof window.kcSetBeautyLevelV2605 === "function") window.kcSetBeautyLevelV2605(autoB);
        else st.beautyLevel = autoB;
      }
      applyVideoElementVisuals();
      document.querySelectorAll("#kcs18-dock-body .kcs18-chip[onclick*=\"'filter'\"], #kcs18-live-drawer .kcs18-ld-btn[onclick*=\"'filter'\"]").forEach(function(btn) {
        var oc = btn.getAttribute("onclick") || "";
        btn.classList.toggle("active", oc.indexOf("'" + st.activeFilter + "'") !== -1);
      });
      return;
    }
    if (act === "music") {
      var decodedId = window.kcSafeDec(val || "off");
      startAmbientMusic(decodedId);
      var dMu = document.getElementById("kcs18-dock-body");
      if (dMu && st.dockTab === "audio") dMu.innerHTML = buildDockBodyHTML();
      syncLiveStageDrawerInPlace();
      return;
    }
    if (act === "toggleMusicLoop") {
      studioMusicLoopOn = !studioMusicLoopOn;
      if (studioRealAudioEl) studioRealAudioEl.loop = !!studioMusicLoopOn;
      var dLp = document.getElementById("kcs18-dock-body");
      if (dLp && st.dockTab === "audio") dLp.innerHTML = buildDockBodyHTML();
      return;
    }
    if (act === "musicVol") {
      st.musicVolume = Math.max(0.02, Math.min(0.60, parseFloat(val) || 0.18));
      if (studioRealAudioEl) studioRealAudioEl.volume = st.musicVolume;
      var lblV = document.getElementById("kcs18-mus-vol-pct");
      if (lblV) lblV.textContent = Math.round(st.musicVolume * 100) + "%";
      return;
    }
    if (act === "toggleAutoDuck") {
      st.musicAutoDuck = (st.musicAutoDuck === false) ? true : false;
      var dDk = document.getElementById("kcs18-dock-body");
      if (dDk && st.dockTab === "audio") dDk.innerHTML = buildDockBodyHTML();
      toast(st.musicAutoDuck ? "🎚️ ऑटो-डकिंग चालू — बोलते समय संगीत स्वतः धीमा होगा ✓" : "🎚️ ऑटो-डकिंग बंद");
      return;
    }
    if (act === "toggleNoiseGate") {
      st.voiceNoiseGate = (st.voiceNoiseGate === false) ? true : false;
      var dNg = document.getElementById("kcs18-dock-body");
      if (dNg && st.dockTab === "audio") dNg.innerHTML = buildDockBodyHTML();
      toast(st.voiceNoiseGate ? "🎙️ शोर-रोधी (Noise Gate) चालू — सरसराहट व बाहरी शोर कम होगा ✓" : "🎙️ शोर-रोधी बंद (रॉ माइक)");
      return;
    }
    if (act === "cycleCountdown") {
      var cArr = [0, 3, 5];
      st.countdownSec = cArr[(cArr.indexOf(Number(st.countdownSec || 0)) + 1) % cArr.length];
      syncStageHudInPlace(); toast(st.countdownSec ? ("⏱️ काउंटडाउन: " + st.countdownSec + " सेकंड") : "⏱️ तुरंत रिकॉर्डिंग (0s)"); return;
    }
    if (act === "cancelCountdown") { cancelStudioCountdown(); return; }
    if (act === "toggleFullscreen") {
      st.liveFullscreen = !st.liveFullscreen;
      if (!st.liveFullscreen) { st.cleanFocus = false; st.liveStageDrawer = ""; }
      syncFullscreenChrome(st.liveFullscreen);
      syncOrientationPolicyForCurrentScreen();
      renderStudioPane();
      setTimeout(function() {
        applyVideoElementVisuals();
        window.scrollTo(0, 0);
      }, 80);
      toast(st.liveFullscreen ? "⛶ फुल स्क्रीन फोकस मोड — ‘🎯 फोकस’ या ‘⏺️ रिकॉर्डिंग’ दबाएँ ✓" : "↙ सामान्य स्टूडियो व्यू");
      return;
    }
    if (act === "toggleTp") { st.showTeleprompter = !st.showTeleprompter; if (!st.showTeleprompter) st.tpScrolling = false; syncTpInPlace(); return; }
    if (act === "tpMode") { st.tpMode = (st.tpMode === "scroll") ? "stanza" : "scroll"; st.tpScrolling = false; tpLastTs = 0; syncTpInPlace(); toast(st.tpMode === "stanza" ? "📖 बंद-दर-बंद मोड — दोहराव व व्याख्या में पाठ स्थिर रहेगा ✓" : "📜 मानकीकृत ऑटो-स्क्रॉल मोड — 1 टैप से तुरंत रोकें/चलाएँ ✓"); return; }
    if (act === "tpStep") { var stz = kcSplitTextIntoTpStanzas(st.teleprompterText, st.tpPoemLang); if (stz.length) { st.tpStanzaIdx = Math.max(0, Math.min(stz.length - 1, Number(st.tpStanzaIdx || 0) + (Number(val) || 1))); syncTpInPlace(); } return; }
    if (act === "toggleCaptionBar") { st.showCaptionBar = !st.showCaptionBar; if (st.showCaptionBar && st.tpMode === "scroll") { st.tpMode = "stanza"; st.tpScrolling = false; } syncTpInPlace(); var _recNoCanv = !!(st.isRecording && !mgTimerInt); toast(st.showCaptionBar ? (_recNoCanv ? "💬 काव्य-पट्टी स्क्रीन पर चालू — वीडियो में जोड़ने हेतु अगली रिकॉर्डिंग से पहले चालू रखें" : "💬 सक्रिय बंद काव्य-पट्टी चालू — वीडियो में शुद्ध पंक्तियाँ दिखेंगी ✓") : "💬 काव्य-पट्टी बंद (स्वच्छ वीडियो)"); return; }
    if (act === "tpPlay") { st.tpScrolling = !st.tpScrolling; tpLastTs = 0; tpLastAppliedTop = -1; if (st.tpScrolling && !tpRafId) tpRafId = requestAnimationFrame(stepTeleprompter); syncTpInPlace(); return; }
    if (act === "tpSpeed") { var curIdx = KC_TP_SPEEDS.indexOf(Number(st.tpSpeed)); st.tpSpeed = KC_TP_SPEEDS[(curIdx + 1) % KC_TP_SPEEDS.length]; syncTpInPlace(); toast("टेलीप्रॉम्प्टर गति: " + st.tpSpeed + "x"); return; }
    if (act === "tpSpeedStep") { var stepDir = Number(val) || 1; var curSp = Number(st.tpSpeed || 0.6); var ci = 0; for (var si = 0; si < KC_TP_SPEEDS.length; si++) { if (Math.abs(KC_TP_SPEEDS[si] - curSp) < Math.abs(KC_TP_SPEEDS[ci] - curSp)) ci = si; } var ni = Math.max(0, Math.min(KC_TP_SPEEDS.length - 1, ci + stepDir)); st.tpSpeed = KC_TP_SPEEDS[ni]; syncTpInPlace(); toast("टेलीप्रॉम्प्टर गति: " + st.tpSpeed + "x"); return; }
    if (act === "tpFont") { st.tpFontSize = Math.max(13, Math.min(28, (st.tpFontSize || 17) + Number(val || 0))); syncTpInPlace(); return; }
    if (act === "tpReset") { st.tpStanzaIdx = 0; tpFloatY = 0; tpLastAppliedTop = 0; tpLastTs = 0; var sc = document.getElementById("kcs18-tp-scroll"); if (sc) sc.scrollTop = 0; syncTpInPlace(); return; }
    if (act === "snapshot") {
      var pic = captureVideoSnapshotDataUrl(1080);
      if (!pic) { toast("कैमरा चालू करें"); return; }
      if (typeof window.kcDownloadImageDataUrl === "function") {
        window.kcDownloadImageDataUrl(pic, "kavya_chaupal_photo_" + Date.now() + ".jpg", "काव्य चौपाल स्टूडियो फ़ोटो", "काव्य चौपाल स्टूडियो");
      } else {
        var a = document.createElement("a"); a.href = pic; a.download = "kavya_chaupal_photo_" + Date.now() + ".jpg";
        document.body.appendChild(a); a.click(); setTimeout(function() { try { a.remove(); } catch (e) {} }, 400);
        toast("📸 HD स्नैपशॉट सेव हो गया ✓");
      }
      return;
    }
    if (act === "startRec") { beginHardwareRecording(false); return; }
    if (act === "pauseRec") { pauseResumeRecording(); return; }
    if (act === "stopRec") { stopStudioRecording(); return; }
    if (act === "closeReview") { st.reviewOpen = false; closeStudioReviewOverlay(false); syncStageHudInPlace(); return; }
    if (act === "retakeRec") { st.reviewOpen = false; closeStudioReviewOverlay(false); if (st.lastRecordedUrl) { try { URL.revokeObjectURL(st.lastRecordedUrl); } catch (eRtU) {} st.lastRecordedUrl = ""; } st.lastRecordedBlob = null; syncStageHudInPlace(); setTimeout(function() { beginHardwareRecording(false); }, 180); return; }
    if (act === "downloadRec") {
      if (!st.lastRecordedBlob) { toast("रिकॉर्डेड फ़ाइल उपलब्ध नहीं है"); return; }
      var ext = (st.lastRecordedMime || "").indexOf("mp4") !== -1 ? "mp4" : "webm";
      triggerBlobDownload(st.lastRecordedBlob, "kavya_chaupal_" + Date.now() + "." + ext); return;
    }
    if (act === "shareRec") {
      if (!st.lastRecordedBlob) { toast("रिकॉर्डेड फ़ाइल उपलब्ध नहीं है"); return; }
      var bareS = String(st.lastRecordedMime || st.lastRecordedBlob.type || "video/mp4").split(";")[0].trim();
      var extS = bareS.indexOf("mp4") !== -1 ? "mp4" : "webm";
      if (window.KCAndroidMedia && typeof window.KCAndroidMedia.shareMediaUri === "function") {
        triggerBlobDownload(st.lastRecordedBlob, "kavya_chaupal_" + Date.now() + "." + extS, true);
        return;
      }
      try {
        var fileObj = new File([st.lastRecordedBlob], "kavya_chaupal_" + Date.now() + "." + extS, { type: bareS });
        if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
          navigator.share({ files: [fileObj], title: st.lowerThirdPoem || "काव्य चौपाल प्रस्तुति" }).catch(function() {}); return;
        }
      } catch (e) {}
      triggerBlobDownload(st.lastRecordedBlob, "kavya_chaupal_" + Date.now() + "." + extS, false);
      return;
    }
    if (act === "publishRec") {
      var tIn = document.getElementById("kcs18-pub-title");
      var pubT = (tIn ? tIn.value.trim() : "") || st.lowerThirdPoem || "काव्य चौपाल प्रस्तुति";
      st.reviewOpen = false; closeStudioReviewOverlay(false); syncStageHudInPlace();
      publishRecordedBlobToApp(st.lastRecordedBlob, st.lastRecordedDur, pubT); return;
    }
    if (act === "openGuestRoom") { openHostGuestRoom(); return; }
    if (act === "closeGuestRoom") { closeHostGuestRoom(false); return; }
    if (act === "leaveGuest") { leaveStudioRoomAsGuest(false); return; }
    if (act === "muteGuest") {
      var gidM = window.kcSafeDec(val || "");
      var gpM = st.guestPeers && st.guestPeers[gidM];
      if (gpM) { gpM.muted = !gpM.muted; var gvM = document.getElementById("kcs18-guest-vid-" + gidM); if (gvM) gvM.muted = !!gpM.muted; syncMultiGuestAudioSources(); if (typeof db !== "undefined" && db && st.guestRoomCode) { db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.guestRoomCode).collection("guests").doc(gidM).set({ forceMuted: !!gpM.muted }, { merge: true }).catch(function() {}); } renderStudioPane(); }
      return;
    }
    if (act === "kickGuest") {
      var gidK = window.kcSafeDec(val || "");
      if (typeof db !== "undefined" && db && st.guestRoomCode) {
        db.collection(ROOT_COL).doc("studio_rooms").collection("rooms").doc(st.guestRoomCode).collection("guests").doc(gidK).set({ status: "kicked" }, { merge: true }).catch(function() {});
      }
      removeHostGuestPeer(gidK); toast("अतिथि को मंच से हटाया गया"); return;
    }
    if (act === "copyGuestInvite") {
      var txtI = "काव्य चौपाल लाइव स्टूडियो अतिथि कोड: " + st.guestRoomCode + " (ऐप में मंच → चौपाल स्टूडियो → अतिथि जुड़ें खोलकर यह कोड डालें)";
      if (typeof window.kcCopyTextUniversal === "function") window.kcCopyTextUniversal(txtI, "📋 अतिथि कोड कॉपी हो गया ✓");
      else { try { navigator.clipboard.writeText(txtI).catch(function() {}); } catch (e) {} toast("📋 अतिथि कोड कॉपी हो गया ✓"); }
      return;
    }
    if (act === "waGuestInvite") {
      var appU = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("studio", st.guestRoomCode, { t: st.lowerThirdPoem || "काव्य चौपाल लाइव स्टूडियो", sub: st.lowerThirdPoet || "अतिथि निमंत्रण" }) : window.kcGetAppShareUrl(); var msgW = "🎙️ *काव्य चौपाल लाइव मंच पर अतिथि रूप में जुड़ें!*\nरूम कोड: *" + st.guestRoomCode + "*\n\n📱 काव्य चौपाल ऐप खोलें → मंच → चौपाल स्टूडियो → अतिथि जुड़ें:\n" + appU;
      window.open("https://wa.me/?text=" + encodeURIComponent(msgW), "_blank"); return;
    }
    if (act === "liveSrc") { st.liveSourceMode = val || "app"; var dLS = document.getElementById("kcs18-dock-body"); if (dLS) dLS.innerHTML = buildDockBodyHTML(); syncStageHudInPlace(); return; }
    if (act === "goLive") { startStudioLiveBroadcast(); return; }
    if (act === "askEndLive") { requestEndStudioLive(); return; }
    if (act === "cancelEndLive") { st.pendingEndChoice = false; renderStudioPane(); return; }
    if (act === "endLivePublish") { finalizeStudioLive(true); return; }
    if (act === "endLiveDiscard") { finalizeStudioLive(false); return; }
  }
  window.kcs16Action = function(act, val) {
    var pre = (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.pipe === "function")
      ? window.KC_LIFECYCLE.pipe("kcs16Action:before", { handled: false, act: act, val: val }, null)
      : { handled: false };
    if (pre && pre.handled) return;
    var r = _kcs16ActionCore(act, val);
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") {
      window.KC_LIFECYCLE.emit("kcs16Action:after", { act: act, val: val });
    }
    return r;
  };

  /* ---------------- 14. LIVE VIEWER ENGINE & UPGRADED VIDEO GALLERY ---------------- */
  function cleanupViewerLiveRtc() {
    viewerClientUnsubs.forEach(function(u) { try { u(); } catch (e) {} });
    viewerClientUnsubs = [];
    viewerLiveIceQueue = [];
    if (viewerClientPeerRef) { try { viewerClientPeerRef.delete().catch(function() {}); } catch (eVpD) {} viewerClientPeerRef = null; }
    if (window.__KC_VIEWER_LIVE_TMR__) { clearTimeout(window.__KC_VIEWER_LIVE_TMR__); window.__KC_VIEWER_LIVE_TMR__ = null; }
    window.__KC_VIEWER_LIVE_BID__ = "";
    if (viewerClientPc) { try { viewerClientPc.close(); } catch (e) {} viewerClientPc = null; }
    viewerActiveBroadcastId = "";
  }

  function connectViewerToLiveStream(broadcastId) {
    var targetBid = broadcastId || viewerActiveBroadcastId || "";
    if (!targetBid && window.state && Array.isArray(state.videos)) {
      var liveV = state.videos.find(function(v) { return v && v.isLive && v.broadcastId; });
      if (liveV) targetBid = liveV.broadcastId;
    }
    cleanupViewerLiveRtc();
    if (!targetBid || typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") return;
    broadcastId = targetBid;
    viewerActiveBroadcastId = targetBid;
    window.__KC_VIEWER_LIVE_BID__ = targetBid;
    // [v156 ENABLE RELAY FROM HOME]: Always start live_relay fallback even when opened straight from Home banner!
    if (typeof window.kcEnsureLiveRelaySync === "function") window.kcEnsureLiveRelaySync(true);

    // [v156 NO-INFINITE-BLACK-SCREEN]: If neither WebRTC nor live_relay arrives in 14s, show honest offline/retry/end controls!
    window.__KC_VIEWER_LIVE_TMR__ = setTimeout(function() {
      window.__KC_VIEWER_LIVE_TMR__ = null;
      var vElT = document.getElementById("viewer-live-rtc-video");
      var imgElT = document.getElementById("viewer-live-relay-img");
      var phElT = document.getElementById("viewer-live-rtc-placeholder");
      var hasVidT = !!(vElT && vElT.style.display !== "none");
      var hasImgT = !!(imgElT && imgElT.style.display !== "none" && imgElT.getAttribute("src"));
      if (hasVidT || hasImgT || !phElT) return;
      var liveObjT = (window.state && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && (x.id === broadcastId || x.broadcastId === broadcastId); }) : null;
      var myEmT = (window.state && state.currentUser && state.currentUser.email) ? String(state.currentUser.email).toLowerCase().trim() : "";
      var canEndT = !!((typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()) || (myEmT && liveObjT && liveObjT.ownerEmail && String(liveObjT.ownerEmail).toLowerCase().trim() === myEmT) || ensureStudioState().isLiveOnApp);
      var encBidT = encodeURIComponent(broadcastId).replace(/'/g, "%27");
      phElT.innerHTML =
        "<div style=\"font-size:32px; margin-bottom:8px;\">📡</div>" +
        "<div class=\"font-royal\" style=\"font-size:17px; color:#FDE68A;\">प्रसारण अभी उपलब्ध नहीं है या समाप्त हो चुका है</div>" +
        "<div style=\"font-size:12px; opacity:0.85; margin:6px 0 12px; line-height:1.45;\">प्रसारक का कैमरा/नेटवर्क बन्द हो सकता है या पिछला लाइव बिना समाप्त किए बन्द कर दिया गया है।</div>" +
        "<div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 14px; font-size:12px;\" onclick=\"connectViewerToLiveStream(decodeURIComponent('" + encBidT + "'))\">🔄 पुनः जुड़ें</button>" +
          (canEndT ? ("<button type=\"button\" class=\"action-btn danger\" style=\"padding:7px 14px; font-size:12px;\" onclick=\"kcEndGhostLiveBroadcast(decodeURIComponent('" + encBidT + "'))\">⏹️ यह लाइव हटाएँ</button>") : "") +
        "</div>";
    }, 14000);

    var peerId = genId("vwr");
    var bDocRef = db.collection(ROOT_COL).doc("studio_live_viewers").collection("broadcasts").doc(broadcastId);
    var peerRef = bDocRef.collection("peers").doc(peerId);
    viewerClientPeerRef = peerRef;
    var pc = new RTCPeerConnection(getStudioIceConfig());
    viewerClientPc = pc;
    var remoteStream = new MediaStream();

    pc.ontrack = function(ev) {
      if (ev.track) {
        if (window.__KC_VIEWER_LIVE_TMR__) { clearTimeout(window.__KC_VIEWER_LIVE_TMR__); window.__KC_VIEWER_LIVE_TMR__ = null; }
        remoteStream.addTrack(ev.track);
        var vEl = document.getElementById("viewer-live-rtc-video");
        var imgEl = document.getElementById("viewer-live-relay-img");
        var phEl = document.getElementById("viewer-live-rtc-placeholder");
        if (vEl) {
          vEl.srcObject = remoteStream;
          vEl.style.display = "block";
          if (imgEl) imgEl.style.display = "none";
          if (phEl) phEl.style.display = "none";
          vEl.play().catch(function() {
            vEl.muted = true;
            vEl.play().catch(function() {});
            var unm = document.getElementById("kcs16-unmute-btn");
            if (unm) unm.style.display = "inline-flex";
          });
        }
      }
    };

    pc.onicecandidate = function(ev) {
      if (ev.candidate) {
        peerRef.collection("viewerCandidates").add(ev.candidate.toJSON()).catch(function() {});
      }
    };

    pc.onconnectionstatechange = function() {
      if (pc.connectionState === "failed") {
        try { pc.restartIce(); } catch (e) {}
      }
    };

    pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true }).then(function(offer) {
      offer.sdp = optimizeSdpForUltraSmooth(offer.sdp, 36000);
      return pc.setLocalDescription(offer).then(function() { return offer; });
    }).then(function(offer) {
      return peerRef.set({ offer: { type: offer.type, sdp: offer.sdp }, joinedAt: Date.now() });
    }).then(function() {
      var u1 = peerRef.onSnapshot(function(snap) {
        var d = snap.data() || {};
        if (d.relayOnly) {
          if (window.__KC_VIEWER_LIVE_TMR__) { clearTimeout(window.__KC_VIEWER_LIVE_TMR__); window.__KC_VIEWER_LIVE_TMR__ = null; }
          try { pc.close(); } catch (eClR) {}
          var phR = document.getElementById("viewer-live-rtc-placeholder");
          var imgR = document.getElementById("viewer-live-relay-img");
          if (imgR) imgR.style.display = "block";
          if (phR) phR.innerHTML = "<div style=\"font-size:13px; color:#FEF08A;\">📡 सजीव रिले फ़ीड सक्रिय (अधिक दर्शक मोड)</div>";
          return;
        }
        if (d.answer && pc.signalingState === "have-local-offer") {
          pc.setRemoteDescription(new RTCSessionDescription(d.answer)).then(function() {
            var qV = viewerLiveIceQueue.slice();
            viewerLiveIceQueue = [];
            qV.forEach(function(qc) { pc.addIceCandidate(new RTCIceCandidate(qc)).catch(function() {}); });
          }).catch(function() {});
        }
      });
      var u2 = peerRef.collection("hostCandidates").onSnapshot(function(snap) {
        snap.docChanges().forEach(function(c) {
          if (c.type === "added") {
            var cand = c.doc.data();
            if (!cand) return;
            if (pc.remoteDescription && pc.remoteDescription.type) pc.addIceCandidate(new RTCIceCandidate(cand)).catch(function() {});
            else viewerLiveIceQueue.push(cand);
          }
        });
      });
      var u3 = db.collection(ROOT_COL).doc("studio_live_chat").collection(broadcastId)
        .orderBy("createdAt", "desc").limit(30).onSnapshot(function(snap) {
          var list = [];
          snap.forEach(function(doc) { list.push(Object.assign({ id: doc.id }, doc.data())); });
          ensureStudioState().liveComments = list.reverse();
          renderLiveChatPanelInPlace();
        });
      viewerClientUnsubs.push(u1, u2, u3);
    }).catch(function() {});
  }

  /* [v25.28] Consolidated into unified sendStudioStageDaad above */

  window.kcs16SendLiveComment = function() {
    var inp = document.getElementById("kcs16-viewer-chat-in");
    var txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    inp.value = "";
    var st = ensureStudioState();
    var bId = st.liveBroadcastId || viewerActiveBroadcastId;
    if (bId && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
      db.collection(ROOT_COL).doc("studio_live_chat").collection(bId).add({
        author: getCurrentOwnerInfo().name || "साहित्य प्रेमी",
        text: txt,
        kind: "chat",
        createdAt: Date.now()
      }).catch(function() {});
    }
  };

  function unmuteViewerLiveVideo() {
    var vEl = document.getElementById("viewer-live-rtc-video");
    if (vEl) {
      vEl.muted = false;
      vEl.volume = 1.0;
      vEl.play().catch(function() {});
    }
    var btn = document.getElementById("kcs16-unmute-btn");
    if (btn) btn.style.display = "none";
    toast("🔊 लाइव ऑडियो चालू ✓");
  }

  function toggleViewerLiveFullscreen() {
    var wrap = document.getElementById("kcs16-viewer-stage-wrap");
    if (!wrap) return;
    var isVertLive = wrap.classList.contains("ori-vertical");
    try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isVertLive); } catch (e) {}
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setVideoFullscreen === "function") window.KCAndroidOrientation.setVideoFullscreen("exit"); } catch (e) {}
    } else if (wrap.requestFullscreen) {
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setVideoFullscreen === "function") window.KCAndroidOrientation.setVideoFullscreen(isVertLive ? "portrait" : "landscape"); } catch (e) {}
      wrap.requestFullscreen().catch(function() {});
    }
  }

  function openVideoPlayer(id) {
    var st = ensureStudioState();
    var vids = (typeof state !== "undefined" && Array.isArray(state.videos)) ? state.videos : [];
    var v = vids.find(function(x) { return x && x.id === id; });
    if (!v && (id === "live_broadcast_current" || st.isLiveOnApp)) {
      v = {
        id: st.liveBroadcastId || "live_broadcast_current",
        broadcastId: st.liveBroadcastId || "live_broadcast_current",
        title: st.liveTitle || "काव्य चौपाल — सजीव काव्य प्रसारण",
        url: st.liveSourceMode === "app" ? "" : (st.liveStreamUrl || ""),
        orientation: st.orientation,
        lowerThirdPoet: st.lowerThirdPoet,
        lowerThirdCity: st.lowerThirdCity,
        lowerThirdPoem: st.lowerThirdPoem,
        isLive: true
      };
    }
    if (!v) return;

    var modal = document.getElementById("video-modal");
    var body = document.getElementById("video-modal-body");
    var titleEl = document.getElementById("video-modal-title");
    if (!modal || !body) return;
    if (titleEl) titleEl.textContent = v.title || "🎬 काव्य चौपाल वीडियो";

    var rawUrl = String(v.url || "").trim();
    var ytId = typeof extractYouTubeId === "function" ? extractYouTubeId(rawUrl) : "";
    var isAppLive = !!(v.isLive && !rawUrl);
    var oriCls = (v.orientation === "vertical") ? "ori-vertical" : "ori-horizontal";

    var playerHtml = "";
    if (isAppLive) {
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(v.orientation === "vertical"); } catch (eLvO) {}
      var bId = v.broadcastId || v.id;
      playerHtml =
        "<div id=\"kcs16-viewer-stage-wrap\" class=\"kcs16-viewer-wrap " + oriCls + "\">" +
          "<video id=\"viewer-live-rtc-video\" autoplay playsinline style=\"width:100%; height:100%; object-fit:contain; display:none; background:#000;\"></video>" +
          "<img id=\"viewer-live-relay-img\" alt=\"Live\" style=\"width:100%; height:100%; object-fit:contain; display:none;\" />" +
          "<div id=\"viewer-live-rtc-placeholder\" style=\"padding:24px; text-align:center; color:#FCE49C;\">" +
            "<div style=\"font-size:32px; margin-bottom:8px;\">🔴</div>" +
            "<div class=\"font-royal\" style=\"font-size:18px;\">अल्ट्रा-HD सजीव प्रसारण से जुड़ रहे हैं…</div>" +
            "<div style=\"font-size:12px; opacity:0.8; margin-top:4px;\">कम नेटवर्क में भी बिना अटकाव स्ट्रीम प्रारंभ हो रही है</div>" +
          "</div>" +
        "</div>" +
        "<div style=\"display:flex; justify-content:center; gap:7px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<button type=\"button\" id=\"kcs16-unmute-btn\" class=\"action-btn gold\" style=\"display:none; padding:7px 12px; font-size:12px;\" onclick=\"unmuteViewerLiveVideo()\">🔊 आवाज़ चालू करें</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"toggleViewerLiveFullscreen()\">⛶ फ़ुल स्क्रीन</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 11px; font-size:12px;\" onclick=\"sendStudioStageDaad('👏 वाह! वाह!')\">👏 वाह!</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 11px; font-size:12px;\" onclick=\"sendStudioStageDaad('🌹 अद्भुत!')\">🌹 अद्भुत</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:7px 11px; font-size:12px;\" onclick=\"sendStudioStageDaad('❤️ शानदार')\">❤️ शानदार</button>" +
        "</div>" +
        "<div style=\"margin-top:8px;\">" +
          "<div style=\"font-size:12px; font-weight:700; color:var(--primary); margin-bottom:5px;\">💬 सजीव मंच संवाद</div>" +
          "<div id=\"kcs16-viewer-chat-list\" class=\"kcs16-viewer-chat-box\"></div>" +
          "<div style=\"display:flex; gap:6px;\">" +
            "<input id=\"kcs16-viewer-chat-in\" type=\"text\" placeholder=\"कवि को दाद या संदेश लिखें…\" style=\"flex:1; padding:9px 11px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text); font-family:inherit;\" onkeydown=\"if(event.key==='Enter'){kcs16SendLiveComment();}\" />" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:9px 14px; font-size:12.5px;\" onclick=\"kcs16SendLiveComment()\">भेजें</button>" +
          "</div>" +
        "</div>";
      body.innerHTML = playerHtml;
      if (!modal.classList.contains("open") && typeof pushAppView === "function") { try { pushAppView("video"); } catch (ePv) {} }
      modal.classList.add("open");
      connectViewerToLiveStream(bId);
      return;
    }

    if (ytId) {
      playerHtml = "<div class=\"yt-embed-box\"><iframe src=\"https://www.youtube.com/embed/" + safeEsc(ytId) + "?autoplay=1&rel=0&playsinline=1&enablejsapi=1\" referrerpolicy=\"strict-origin-when-cross-origin\" allow=\"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen\" allowfullscreen></iframe></div>";
    } else if (rawUrl && (rawUrl.indexOf("firebasestorage.googleapis.com") !== -1 || /\.(mp4|webm|ogg)(\?|$)/i.test(rawUrl) || rawUrl.indexOf("blob:") === 0)) {
      playerHtml = "<div class=\"kcs16-viewer-wrap " + oriCls + "\"><video id=\"kcs16-vod-player\" src=\"" + safeEsc(rawUrl) + "\" controls autoplay playsinline style=\"width:100%; height:100%; max-height:66vh; background:#000;\"></video></div>";
    } else if (v.hasLocalBlob || v.cloudMode === "firestore_chunks") {
      playerHtml = "<div class=\"kcs16-viewer-wrap " + oriCls + "\"><video id=\"kcs16-vod-player\" controls autoplay playsinline style=\"width:100%; height:100%; max-height:66vh; background:#000;\"></video></div>" +
        "<div id=\"kcs16-vod-loading\" style=\"text-align:center; font-size:12px; color:var(--text-muted); margin-bottom:8px;\">⏳ वीडियो लोड हो रहा है…</div>";
    } else if (rawUrl) {
      playerHtml = "<div style=\"text-align:center; padding:18px;\"><a class=\"action-btn primary\" href=\"" + safeEsc(rawUrl) + "\" target=\"_blank\" rel=\"noopener\">📺 बाहरी वीडियो / लाइव खोलें ↗</a></div>";
    }

    body.innerHTML =
      playerHtml +
      (v.lowerThirdPoet ? ("<div style=\"font-size:13px; font-weight:700; color:var(--primary); margin-bottom:4px;\">✒️ " + safeEsc(v.lowerThirdPoet) + (v.lowerThirdCity ? (" • " + safeEsc(v.lowerThirdCity)) : "") + "</div>") : "") +
      (v.description ? ("<p style=\"font-size:13.5px; color:var(--text-muted); margin:4px 0 12px;\">" + safeEsc(v.description) + "</p>") : "") +
      "<div style=\"display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:8px;\">" +
        ((v.hasLocalBlob || v.cloudMode === "firestore_chunks" || (rawUrl && !ytId && !(window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(rawUrl)) && /^https?:\/\//i.test(rawUrl)))
          ? ("<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 14px; font-size:12.5px;\" onclick=\"kcs16DownloadVideoById('" + safeArg(v.id) + "')\">⬇️ फ़ोन में डाउनलोड करें</button>")
          : "") +
        (canManageVideo(v) ? ("<button type=\"button\" class=\"action-btn danger\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"kcs16DeleteVideo('" + safeArg(v.id) + "')\">🗑️ हटाएँ</button>") : "") +
      "</div>";

    if (!modal.classList.contains("open") && typeof pushAppView === "function") { try { pushAppView("video"); } catch (ePvV) {} }
    modal.classList.add("open");

    if (!ytId && !rawUrl && (v.hasLocalBlob || v.cloudMode === "firestore_chunks")) {
      var loadBlob = getVideoBlobFromDB(v.id).then(function(b) {
        if (b) return b;
        return downloadVideoBlobFromFirestoreChunks(v.id, v.mimeType).then(function(cb) {
          if (cb) saveVideoBlobToDB(v.id, cb);
          return cb;
        });
      });
      loadBlob.then(function(blob) {
        var ld = document.getElementById("kcs16-vod-loading");
        var vp = document.getElementById("kcs16-vod-player");
        if (blob && vp) {
          if (ld) ld.style.display = "none";
          vp.src = window.kcSetVideoModalBlobUrl(URL.createObjectURL(blob));
          vp.play().catch(function() {});
        } else if (ld) {
          ld.textContent = "यह रिकॉर्डिंग इस डिवाइस पर उपलब्ध नहीं मिली।";
        }
      });
    }
  }

  function closeVideoModal(fromPop) {
    // [v189 AUTO-EXIT VIDEO FULLSCREEN]: Ensure .kc-vid-fs-active & landscape lock never stick on modal close!
    if (document.querySelector(".kc-vid-fs-active") && typeof window.kcExitModalVideoFullscreen === "function") {
      try { window.kcExitModalVideoFullscreen(); } catch (eVfs) {}
    } else if (document.fullscreenElement || document.webkitFullscreenElement || window.__KC_NATIVE_CUSTOM_FS_ACTIVE__) {
      try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function() {}); } catch (eVfs2) {}
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setVideoFullscreen === "function") window.KCAndroidOrientation.setVideoFullscreen("exit"); } catch (eVfs3) {}
    }
    cleanupViewerLiveRtc();
    if (typeof window.kcEnsureLiveRelaySync === "function") {
      window.kcEnsureLiveRelaySync(false);
    }
    if (typeof window.kcRevokeVideoModalBlobUrl === "function") window.kcRevokeVideoModalBlobUrl();
    var b = document.getElementById("video-modal-body");
    if (b) b.innerHTML = "";
    if (typeof closeModal === "function") closeModal("video-modal", fromPop);
    else {
      var m = document.getElementById("video-modal");
      if (m) m.classList.remove("open");
    }
  }


  window.kcs16RetryCloudUploadById = function(encId) {
    var id = window.kcSafeDec(encId || "");
    var v = (typeof state !== "undefined" && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && x.id === id; }) : null;
    if (!v) return;
    toast("☁️ वीडियो क्लाउड पर अपलोड हो रहा है…");
    getVideoBlobFromDB(id).then(function(blob) {
      if (!blob) { toast("⚠️ लोकल वीडियो डेटा नहीं मिला"); return; }
      return uploadVideoToCloudMultiLayer(id, blob).then(function(res) {
        if (res && res.mode === "storage" && res.url) {
          v.url = res.url; v.cloudMode = "storage";
          if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", id, v);
          toast("☁️ वीडियो क्लाउड पर सफलतापूर्वक प्रकाशित हो गया ✨");
          if (typeof renderVideosPane === "function") renderVideosPane();
        } else if (res && (res.mode === "firestore_chunks" || res.mode === "chunks")) {
          v.cloudMode = "firestore_chunks"; v.chunkCount = res.totalChunks || res.chunkCount || 0;
          if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", id, v);
          toast("☁️ वीडियो क्लाउड सिंक पूर्ण — अब सभी फ़ोन पर चलेगा ✨");
          if (typeof renderVideosPane === "function") renderVideosPane();
        } else {
          toast("⚠️ क्लाउड अपलोड नहीं हो सका (फ़ाइल बड़ी हो सकती है — पहले फ़ोन गैलरी में सेव करें)");
        }
      });
    });
  };

  window.kcs16DownloadVideoById = function(encId) {
    var id = window.kcSafeDec(encId || "");
    var v = (typeof state !== "undefined" && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && x.id === id; }) : null;
    if (!v) return;
    var rawUrl = String(v.url || "").trim();
    var isYt = (typeof extractYouTubeId === "function") && !!extractYouTubeId(rawUrl);
    var isFb = window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(rawUrl);
    if (isYt || isFb) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(rawUrl).catch(function() {});
      }
      toast(isFb ? "📘 Facebook वीडियो लिंक कॉपी हुआ — बाहरी ऐप में खुल रहा है ↗" : "📺 YouTube वीडियो लिंक कॉपी हुआ — YouTube में खुल रहा है ↗");
      window.open(rawUrl, "_blank", "noopener");
      return;
    }
    var safeTitle = String(v.title || ("kavya_chaupal_" + id)).replace(/[^a-zA-Z0-9\u0900-\u097F_-]+/g, "_").slice(0, 42) || ("kavya_chaupal_" + id);
    toast("⏳ वीडियो फ़ोन की गैलरी में सेव करने हेतु तैयार हो रहा है…");
    getVideoBlobFromDB(id).then(function(b) {
      if (b) return b;
      if (rawUrl && rawUrl.indexOf("http") === 0) {
        return fetch(rawUrl).then(function(r) { return r.ok ? r.blob() : null; }).catch(function() { return null; });
      }
      return null;
    }).then(function(b) {
      if (b) return b;
      return downloadVideoBlobFromFirestoreChunks(id, v.mimeType).then(function(cb) {
        if (cb) saveVideoBlobToDB(id, cb);
        return cb;
      });
    }).then(function(blob) {
      if (blob && blob.size > 0) {
        var ext = (blob.type || "").indexOf("mp4") !== -1 ? "mp4" : "webm";
        triggerBlobDownload(blob, safeTitle + "." + ext);
      } else if (rawUrl && rawUrl.indexOf("http") === 0) {
        toast("↗ सीधा डाउनलोड लिंक खोला जा रहा है…");
        window.open(rawUrl, "_blank", "noopener");
      } else {
        toast("⚠️ इस वीडियो की फ़ाइल अभी उपलब्ध नहीं मिली (यदि यह दूसरे फ़ोन की लोकल रिकॉर्डिंग है तो पहले क्लाउड सिंक करें)");
      }
    });
  };

  window.kcs16DeleteVideo = function(encId) {
    var id = window.kcSafeDec(encId || "");
    if (!id) return;
    if (typeof window.deleteVideo === "function") {
      if (typeof closeVideoModal === "function") closeVideoModal();
      window.deleteVideo(id);
      return;
    }
    var _v = (window.state && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && x.id === id; }) : null;
    var _msg = "क्या आप " + (_v && _v.title ? ("“" + _v.title + "”") : "इस वीडियो") + " को स्थायी रूप से हटाना चाहते हैं?";
    var doDel = function() {
      if (typeof state !== "undefined" && Array.isArray(state.videos)) {
        state.videos = state.videos.filter(function(x) { return x && x.id !== id; });
      }
      deleteVideoBlobFromDB(id);
      if (typeof cloudDeleteDoc === "function") cloudDeleteDoc("videos", id);
      if (typeof closeVideoModal === "function") closeVideoModal();
      renderVideosPane();
      if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
      toast("🗑️ वीडियो स्थायी रूप से हटाया गया ✓");
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ वीडियो हटाएँ", _msg, "🗑️ हाँ, हटाएँ", doDel);
    } else {
      doDel();
    }
  };

  window.kcCopyVideoLink = function(encId) {
    var id = window.kcSafeDec(encId || "");
    var v = (typeof state !== "undefined" && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && x.id === id; }) : null;
    if (!v) return;
    var link = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("video", v.id, { t: v.title || "काव्य चौपाल वीडियो", sub: v.lowerThirdPoet || v.category || "" }) : (String(v.url || "").trim() || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function() { toast("🔗 वीडियो लिंक कॉपी हो गया ✓"); }).catch(function() { toast("🔗 " + link); });
    } else {
      toast("🔗 " + link);
    }
  };

  var _kcPubVidFile = null;
  window.kcHandlePublicVideoFilePick = function(inp) {
    var f = inp && inp.files && inp.files[0];
    _kcPubVidFile = f || null;
    var stEl = document.getElementById("ve-file-status");
    if (stEl) stEl.textContent = f ? ("✅ चयनित वीडियो: " + f.name + " (" + (f.size / 1048576).toFixed(1) + " MB)") : "";
  };

  window.openVideoEditorModal = function(encId) {
    var id = encId ? window.kcSafeDec(encId) : "";
    var isAdm = isCurrentUserAdmin();
    var owner = getCurrentOwnerInfo();
    if (!owner.email && !isAdm) {
      toast("🔐 वीडियो जोड़ने के लिए कृपया पहले लॉगिन करें");
      if (typeof openSubmitModal === "function") openSubmitModal("poet");
      return;
    }
    var ex = id ? ((state.videos || []).find(function(x) { return x && x.id === id; }) || null) : null;
    if (ex && !canManageVideo(ex)) {
      toast("आप केवल अपना वीडियो संपादित कर सकते हैं");
      return;
    }
    _kcPubVidFile = null;
    var tEl = document.getElementById("video-editor-title");
    var bEl = document.getElementById("video-editor-body");
    var mEl = document.getElementById("video-editor-modal");
    if (!bEl || !mEl) return;
    if (tEl) tEl.textContent = ex ? "✏️ वीडियो संपादित करें" : "➕ नया वीडियो / YouTube / Facebook जोड़ें";

    var defPoet = (ex && ex.lowerThirdPoet) || owner.name || "";
    var curCat = (ex && ex.category) || "वीडियो";
    bEl.innerHTML =
      '<div class="form-box">' +
        '<div style="font-size:12px; color:var(--text-muted); margin-bottom:10px; line-height:1.5;">आप <strong>YouTube लिंक</strong>, <strong>Facebook वीडियो / रील लिंक</strong>, <strong>Google Drive / MP4 लिंक</strong> या सीधे अपने <strong>फ़ोन की गैलरी से वीडियो</strong> अपलोड कर सकते हैं।</div>' +
        '<input type="hidden" id="ve-id" value="' + safeEsc(ex ? ex.id : "") + '" />' +
        '<div class="field"><label>वीडियो का शीर्षक *</label><input id="ve-title" value="' + safeEsc(ex ? (ex.title || "") : "") + '" placeholder="जैसे: मेरी नई कविता / साँझ की ग़ज़ल..." /></div>' +
        '<div class="field"><label>📺 YouTube या 📘 Facebook वीडियो / रील लिंक (वैकल्पिक यदि नीचे फ़ाइल चुन रहे हैं)</label><input id="ve-url" type="url" value="' + safeEsc(ex ? (ex.url || "") : "") + '" placeholder="https://youtu.be/... या https://www.facebook.com/.../videos/... या /reel/..." /></div>' +
        '<div class="field"><label>📱 या फ़ोन गैलरी से वीडियो फ़ाइल चुनें (क्लाउड पर सेव होगा)</label><input id="ve-file" type="file" accept="video/*" onchange="kcHandlePublicVideoFilePick(this)" /><div id="ve-file-status" style="font-size:11.5px; color:var(--primary); margin-top:4px;"></div></div>' +
        '<div class="two-fields">' +
          '<div class="field"><label>कवि / प्रस्तुतकर्ता नाम</label><input id="ve-poet" value="' + safeEsc(defPoet) + '" placeholder="आपका नाम..." /></div>' +
          '<div class="field"><label>श्रेणी</label><select id="ve-cat">' +
            ["वीडियो", "📺 यूट्यूब वीडियो", "📘 फेसबुक वीडियो", "🎙️ स्टूडियो रिकॉर्डिंग", "कवि सम्मेलन", "काव्य पाठ", "चौपाल कार्यशाला"].map(function(ct) {
              return '<option value="' + safeEsc(ct) + '"' + (curCat === ct ? ' selected' : '') + '>' + safeEsc(ct) + '</option>';
            }).join("") +
          '</select></div>' +
        '</div>' +
        '<div class="field"><label>संक्षिप्त विवरण (वैकल्पिक)</label><textarea id="ve-desc" style="min-height:70px;" placeholder="वीडियो के बारे में दो शब्द लिखें...">' + safeEsc(ex ? (ex.description || ex.desc || "") : "") + '</textarea></div>' +
        (isAdm ? ('<div class="field"><label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer;"><input type="checkbox" id="ve-islive" style="width:auto;" ' + (ex && ex.isLive ? 'checked' : '') + ' /> 🔴 इसे ‘अभी लाइव’ के रूप में दिखाएँ (केवल एडमिन)</label></div>') : '') +
        '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">' +
          '<button type="button" class="action-btn primary" style="flex:1;" onclick="kcSaveVideoFromModal()">' + (ex ? '💾 बदलाव सहेजें' : '🚀 वीडियो प्रकाशित करें') + '</button>' +
          '<button type="button" class="action-btn" onclick="closeModal(\'video-editor-modal\')">रद्द करें</button>' +
        '</div>' +
      '</div>';

    if (!mEl.classList.contains("open") && typeof pushAppView === "function") {
      try { pushAppView("video-editor"); } catch (e) {}
    }
    mEl.classList.add("open");
  };

  window.kcSaveVideoFromModal = function() {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var idVal = ((document.getElementById("ve-id") || { value: "" }).value || "").trim();
    var title = ((document.getElementById("ve-title") || { value: "" }).value || "").trim();
    var url = ((document.getElementById("ve-url") || { value: "" }).value || "").trim();
    var poet = ((document.getElementById("ve-poet") || { value: "" }).value || "").trim();
    var cat = ((document.getElementById("ve-cat") || { value: "वीडियो" }).value || "वीडियो").trim();
    var desc = ((document.getElementById("ve-desc") || { value: "" }).value || "").trim();
    var isLive = isCurrentUserAdmin() && !!((document.getElementById("ve-islive") || { checked: false }).checked);
    var ex = idVal ? ((state.videos || []).find(function(x) { return x && x.id === idVal; }) || null) : null;
    var picked = _kcPubVidFile;

    if (!title) { toast("कृपया वीडियो का शीर्षक लिखें"); return; }
    if (!url && !picked && !(ex && (ex.hasLocalBlob || ex.cloudMode === "storage" || ex.cloudMode === "firestore_chunks"))) {
      toast("कृपया YouTube / Facebook लिंक भरें या फ़ोन से वीडियो चुनें");
      return;
    }

    var id = ex ? ex.id : ("vid_" + Date.now());
    var owner = getCurrentOwnerInfo();
    var doSave = function(extraMeta) {
      var isFb = window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(url);
      var ytId = (typeof extractYouTubeId === "function") ? extractYouTubeId(url) : "";
      var finalCat = cat;
      if (!ex && cat === "वीडियो") {
        if (isFb) finalCat = "📘 फेसबुक वीडियो";
        else if (ytId) finalCat = "📺 यूट्यूब वीडियो";
        else if (picked) finalCat = "🎬 अपलोडेड वीडियो";
      }
      var vObj = Object.assign({}, ex || {}, {
        id: id,
        title: title,
        url: url || (ex && ex.url) || "",
        desc: desc,
        description: desc,
        lowerThirdPoet: poet || (ex && ex.lowerThirdPoet) || owner.name || "",
        category: finalCat,
        isLive: isLive,
        date: (ex && ex.date) || new Date().toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" }),
        ownerUid: (ex && ex.ownerUid) || owner.uid || "",
        ownerEmail: (ex && ex.ownerEmail) || owner.email || "",
        views: Number((ex && ex.views) || 0),
        likes: Number((ex && ex.likes) || 0),
        createdAt: ex ? ex.createdAt : Date.now(),
        updatedAt: Date.now()
      }, extraMeta || {});
      if (ytId && !vObj.thumb) vObj.thumb = "https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg";

      if (ex) state.videos = state.videos.map(function(x) { return x && x.id === id ? vObj : x; });
      else state.videos.unshift(vObj);

      _kcPubVidFile = null;
      if (typeof closeModal === "function") closeModal("video-editor-modal");
      if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", id, vObj);
      renderVideosPane();
      if (typeof renderAll === "function") renderAll();
      if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
      if (!ex && typeof pushNotification === "function") {
        pushNotification("🎬 नया वीडियो: “" + title + "”", (vObj.lowerThirdPoet || "काव्य चौपाल") + " • " + finalCat, "video", id, "");
      }
      toast(ex ? "💾 वीडियो अपडेट हो गया ✨" : "🎉 वीडियो गैलरी में प्रकाशित हो गया ✨");

      if (picked) {
        saveVideoBlobToDB(id, picked).then(function() {
          toast("☁️ वीडियो क्लाउड पर अपलोड हो रहा है ताकि हर फ़ोन में चले…");
          return uploadVideoToCloudMultiLayer(id, picked).then(function(res) {
            if (res && res.mode === "storage" && res.url) {
              vObj.url = res.url; vObj.cloudMode = "storage";
            } else if (res && (res.mode === "firestore_chunks" || res.mode === "chunks")) {
              vObj.cloudMode = "firestore_chunks"; vObj.chunkCount = res.totalChunks || res.chunkCount || 0;
            }
            if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", id, vObj);
            renderVideosPane();
            toast("☁️ वीडियो क्लाउड सिंक पूर्ण ✨");
          });
        });
      }
    };

    if (picked && typeof kcCaptureThumbFromVideoFile === "function") {
      toast("⏳ वीडियो तैयार हो रहा है…");
      kcCaptureThumbFromVideoFile(picked).then(function(meta) {
        doSave({
          thumb: (meta && meta.thumb) || (ex && ex.thumb) || "",
          orientation: (meta && meta.orientation) || "horizontal",
          duration: (meta && meta.duration) || "",
          hasLocalBlob: true,
          cloudMode: "syncing",
          mimeType: picked.type || "video/mp4"
        });
      });
    } else if (window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(url)) {
      toast("📘 Facebook वीडियो लिंक जाँचा जा रहा है…");
      window.kcResolveFacebookMetaViaWorker(url).then(function(fbMeta) {
        var extra = { orientation: window.kcIsFacebookReelUrl(url) ? "vertical" : "horizontal" };
        if (fbMeta && fbMeta.ok) {
          if (fbMeta.resolvedUrl) extra.fbResolvedUrl = fbMeta.resolvedUrl;
          if (fbMeta.thumb && !(ex && ex.thumb)) extra.thumb = fbMeta.thumb;
          if (fbMeta.isReel) extra.orientation = "vertical";
        }
        doSave(extra);
      });
    } else {
      doSave(null);
    }
  };

  function renderVideosPane() {
    var box = document.getElementById("manch-videos");
    if (!box) return;
    var st = ensureStudioState();
    var vids = (typeof state !== "undefined" && Array.isArray(state.videos)) ? state.videos : [];
    var flt = st.videoGalleryFilter || "all";

    var isFbFn = function(u) { return window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(u || ""); };
    var isYtFn = function(u) { return typeof extractYouTubeId === "function" && !!extractYouTubeId(u || ""); };

    var _blkVid = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var filtered = vids.filter(function(v) {
      if (!v) return false;
      if (_blkVid.length && ((v.lowerThirdPoet && _blkVid.indexOf(String(v.lowerThirdPoet).trim()) !== -1) || (v.poet && _blkVid.indexOf(String(v.poet).trim()) !== -1) || (v.author && _blkVid.indexOf(String(v.author).trim()) !== -1))) return false;
      if (flt === "live") return !!v.isLive;
      if (flt === "recorded") return !v.isLive && (v.hasLocalBlob || v.cloudMode === "storage" || v.cloudMode === "firestore_chunks" || (v.category || "").indexOf("रिकॉर्डिंग") !== -1 || (v.category || "").indexOf("अपलोडेड") !== -1);
      if (flt === "youtube") return isYtFn(v.url);
      if (flt === "facebook") return isFbFn(v.url);
      return true;
    });

    var fbCount = vids.filter(function(v) { return v && isFbFn(v.url); }).length;
    var ytCount = vids.filter(function(v) { return v && isYtFn(v.url); }).length;

    box.innerHTML =
      "<div class=\"submit-cta-bar\" style=\"margin-bottom:12px;\">" +
        "<div class=\"submit-cta-text\">" +
          "<div class=\"submit-cta-title\">🎙️ चौपाल वीडियो गैलरी एवं स्टूडियो प्रो</div>" +
          "<div class=\"submit-cta-sub\">सभी सदस्य यहाँ अपना वीडियो, YouTube या Facebook वीडियो/रील जोड़ सकते हैं या स्टूडियो से अल्ट्रा-HD रिकॉर्ड कर सकते हैं।</div>" +
        "</div>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"padding:9px 13px; font-size:12.5px;\" onclick=\"openVideoEditorModal('')\">➕ वीडियो / FB / YT जोड़ें</button>" +
          "<button type=\"button\" class=\"action-btn primary\" style=\"padding:9px 13px; font-size:12.5px;\" onclick=\"openManchSub('studio')\">🎬 स्टूडियो खोलें →</button>" +
        "</div>" +
      "</div>" +
      "<div class=\"search-box\" style=\"margin:0 0 10px; display:flex; align-items:center; gap:6px;\"><span class=\"search-icon\">🔍</span><input type=\"search\" style=\"flex:1; min-width:0;\" placeholder=\"वीडियो शीर्षक, कवि या श्रेणी खोजें…\" oninput=\"if(typeof kcFilterGridCardsInPlace==='function')kcFilterGridCardsInPlace(this.value,'manch-videos-grid','.video-card','manch-videos-cnt','')\" /><span id=\"manch-videos-cnt\" style=\"font-size:11px; color:var(--text-muted); font-weight:700; padding-right:8px; white-space:nowrap;\">" + filtered.length + "</span></div>" +
      "<div class=\"kcs16-chip-row\" style=\"margin-bottom:12px;\">" +
        "<button type=\"button\" class=\"kcs16-chip " + (flt === "all" ? "active" : "") + "\" onclick=\"kcs16SetVidFilter('all')\">🎬 सभी (" + vids.length + ")</button>" +
        "<button type=\"button\" class=\"kcs16-chip " + (flt === "live" ? "active" : "") + "\" onclick=\"kcs16SetVidFilter('live')\">🔴 अभी लाइव</button>" +
        "<button type=\"button\" class=\"kcs16-chip " + (flt === "recorded" ? "active" : "") + "\" onclick=\"kcs16SetVidFilter('recorded')\">🎙️ स्टूडियो / अपलोड</button>" +
        "<button type=\"button\" class=\"kcs16-chip " + (flt === "youtube" ? "active" : "") + "\" onclick=\"kcs16SetVidFilter('youtube')\">📺 यूट्यूब (" + ytCount + ")</button>" +
        "<button type=\"button\" class=\"kcs16-chip " + (flt === "facebook" ? "active" : "") + "\" onclick=\"kcs16SetVidFilter('facebook')\">📘 फेसबुक (" + fbCount + ")</button>" +
      "</div>" +
      (filtered.length
        ? ("<div id=\"manch-videos-grid\" class=\"cards-grid two-col\">" + filtered.map(function(v) {
            var ytId = typeof extractYouTubeId === "function" ? extractYouTubeId(v.url || "") : "";
            var isFb = isFbFn(v.url);
            var isFbReel = isFb && (v.orientation === "vertical" || (window.kcIsFacebookReelUrl && window.kcIsFacebookReelUrl(v.fbResolvedUrl || v.url || "")));
            var canManage = canManageVideo(v);
            var isSaveableFile = !ytId && !isFb && (v.hasLocalBlob || v.cloudMode === "storage" || v.cloudMode === "firestore_chunks" || (v.url && (v.url.indexOf("firebasestorage") !== -1 || /\.(mp4|webm|ogg|m4v)(\?|$)/i.test(v.url))));
            var thumb = v.thumb || (ytId ? ("https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg") : "");
            var platBadge = v.isLive
              ? "<span style=\"position:absolute;top:8px;left:8px;padding:3px 9px;border-radius:99px;background:#DC2626;color:#fff;font-size:10.5px;font-weight:800;\">● LIVE</span>"
              : (isFb
                ? ("<span style=\"position:absolute;top:8px;left:8px;padding:3px 9px;border-radius:99px;background:#1877F2;color:#fff;font-size:10.5px;font-weight:800;\">" + (isFbReel ? "📘 FB रील" : "📘 Facebook") + "</span>")
                : (ytId ? "<span style=\"position:absolute;top:8px;left:8px;padding:3px 9px;border-radius:99px;background:rgba(185,28,28,0.92);color:#fff;font-size:10.5px;font-weight:800;\">📺 YouTube</span>" : ""));
            var fallbackThumb = isFb
              ? "<div style=\"width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:linear-gradient(145deg,#1877F2,#0C3E8C);color:#FFF;font-weight:800;\"><span style=\"font-size:30px;\">📘</span><span style=\"font-size:12px;\">" + (isFbReel ? "Facebook रील" : "Facebook वीडियो") + "</span></div>"
              : "<div style=\"width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(145deg,#5B1118,#1B060A);color:#F7DC8B;font-size:32px;\">🎬</div>";
            return "<article class=\"video-card\" data-vid-id=\"" + safeEsc(v.id) + "\" data-kc-search=\"" + safeEsc((v.title || "") + " " + (v.lowerThirdPoet || "") + " " + (v.category || "") + " " + (v.description || "")) + "\" onclick=\"openVideoPlayer(dec('" + safeArg(v.id) + "'))\">" +
              "<div class=\"video-thumb-wrap\">" +
                (thumb ? ("<img src=\"" + safeEsc(thumb) + "\" alt=\"" + safeEsc(v.title) + "\" loading=\"lazy\" decoding=\"async\" onerror=\"this.style.display='none'\">") : fallbackThumb) +
                "<div class=\"play-overlay\"><div class=\"play-circle\">" + (v.isLive ? "🔴" : "▶") + "</div></div>" +
                platBadge +
                (v.duration ? ("<span style=\"position:absolute;bottom:8px;right:8px;padding:2px 8px;border-radius:8px;background:rgba(0,0,0,0.78);color:#FFE6A3;font-size:11px;font-weight:700;\">" + safeEsc(v.duration) + "</span>") : "") +
              "</div>" +
              "<div class=\"video-body\">" +
                "<h3 class=\"poem-card-title\" style=\"font-size:16.5px; margin:0 0 4px;\">" + safeEsc(v.title || "काव्य प्रस्तुति") + "</h3>" +
                "<div style=\"font-size:12px; color:var(--text-muted); display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap;\">" +
                  "<span>" + safeEsc(v.lowerThirdPoet || v.category || "काव्य चौपाल") + "</span>" +
                  "<span>" + safeEsc(v.date || "") + "</span>" +
                "</div>" +
                "<div class=\"kc-vid-card-actions\" onclick=\"event.stopPropagation()\">" +
                  (isSaveableFile
                    ? ("<button type=\"button\" class=\"kc-vid-act-btn save\" onclick=\"event.stopPropagation(); kcs16DownloadVideoById('" + safeArg(v.id) + "')\">⬇️ सेव</button>")
                    : ("<button type=\"button\" class=\"kc-vid-act-btn save\" onclick=\"event.stopPropagation(); kcCopyVideoLink('" + safeArg(v.id) + "')\">🔗 लिंक सेव</button>")) +
                  (canManage ? ("<button type=\"button\" class=\"kc-vid-act-btn\" onclick=\"event.stopPropagation(); openVideoEditorModal('" + safeArg(v.id) + "')\">✏️ एडिट</button>") : "") +
                  (canManage ? ("<button type=\"button\" class=\"kc-vid-act-btn del\" onclick=\"event.stopPropagation(); kcs16DeleteVideo('" + safeArg(v.id) + "')\">🗑️ हटाएँ</button>") : "") +
                "</div>" +
              "</div>" +
            "</article>";
          }).join("") + "</div>")
        : "<div class=\"empty-box\">इस श्रेणी में अभी कोई वीडियो नहीं है — ऊपर ‘➕ वीडियो / FB / YT जोड़ें’ या ‘🎬 स्टूडियो खोलें’ से नया वीडियो जोड़ें!</div>");
    // Silent background warmup of Facebook links so tapping plays instantly without wait!
    try {
      if (typeof window.kcResolveFacebookMetaViaWorker === "function") {
        window._kcFbWarmCache = window._kcFbWarmCache || {};
        filtered.filter(function(v) { return v && isFbFn(v.url) && !window._kcFbWarmCache[v.url]; }).slice(0, 4).forEach(function(v) {
          window._kcFbWarmCache[v.url] = { pending: true };
          window.kcResolveFacebookMetaViaWorker(v.url).then(function(meta) {
            if (meta && meta.ok) {
              window._kcFbWarmCache[v.url] = meta;
              if (meta.resolvedUrl && !v.fbResolvedUrl) v.fbResolvedUrl = meta.resolvedUrl;
              if (meta.directUrl) v._fbDirectUrl = meta.directUrl;
              if (meta.thumb && !v.thumb) v.thumb = meta.thumb;
            }
          }).catch(function() {});
        });
      }
    } catch (eWarm) {}
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderVideosPane:after");
  }

  window.kcs16SetVidFilter = function(f) {
    ensureStudioState().videoGalleryFilter = f || "all";
    renderVideosPane();
  };

  

  

  /* ---------------- 15. STUDIO-ONLY AUTO-ORIENTATION & COMPATIBILITY EXPORTS ---------------- */
  function openChaupalStudioNow() {
    ensureStudioState();
    renderStudioPane();
  }

  // [v156 GHOST-LIVE CLEANUP]: Allows Admin or Broadcast Owner to end any stale/abandoned live banner immediately!
  window.kcEndGhostLiveBroadcast = function(videoId) {
    var targetId = String(videoId || "").trim();
    var vids = (window.state && Array.isArray(state.videos)) ? state.videos : [];
    var targetObj = targetId ? vids.find(function(x) { return x && (x.id === targetId || x.broadcastId === targetId); }) : vids.find(function(x) { return x && x.isLive === true; });
    if (!targetObj) {
      if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
      return;
    }
    var isAdm = (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin());
    var myEm = (window.state && state.currentUser && state.currentUser.email) ? String(state.currentUser.email).toLowerCase().trim() : "";
    var isOwner = !!(myEm && targetObj.ownerEmail && String(targetObj.ownerEmail).toLowerCase().trim() === myEm);
    if (!isAdm && !isOwner) {
      toast("🔒 यह लाइव प्रसारण केवल प्रसारक अथवा एडमिन मण्डल समाप्त कर सकते हैं");
      return;
    }
    var doEndGhost = function() {
      var realId = targetObj.id;
      if (window.state && Array.isArray(state.videos)) {
        state.videos = state.videos.filter(function(x) { return x && x.id !== realId; });
      }
      if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
        db.collection(ROOT_COL).doc("live_relay").set({ active: false, updatedAt: Date.now() }, { merge: true }).catch(function() {});
      }
      var endP = isAdm && typeof cloudDeleteDoc === "function"
        ? cloudDeleteDoc("videos", realId)
        : (typeof cloudSaveDoc === "function" ? cloudSaveDoc("videos", realId, Object.assign({}, targetObj, { isLive: false, date: "समाप्त लाइव", updatedAt: Date.now() })) : Promise.resolve(false));
      endP.then(function() {
        try { if (typeof closeVideoModal === "function") closeVideoModal(); } catch (eCv) {}
        if (typeof renderActiveLiveBroadcastBanner === "function") renderActiveLiveBroadcastBanner();
        if (typeof renderVideosPane === "function") renderVideosPane();
        toast("⏹️ पुराना / निष्क्रिय लाइव प्रसारण समाप्त कर दिया गया ✓");
      }).catch(function() {
        toast("⚠️ लाइव हटाने में नेटवर्क त्रुटि — पुनः प्रयास करें");
      });
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("⏹️ लाइव प्रसारण समाप्त करें", "क्या आप “" + (targetObj.title || "सजीव प्रसारण") + "” को सभी दर्शकों की होम स्क्रीन से समाप्त कर हटाना चाहते हैं?", "हाँ, समाप्त करें", doEndGhost);
    } else {
      doEndGhost();
    }
  };

  function toggleFallbackLive(videoId) {
    var st = ensureStudioState();
    if (st.isLiveOnApp) {
      if (typeof openManchSub === "function") openManchSub("studio");
      st.subMode = "live";
      requestEndStudioLive();
      return;
    }
    if (videoId && videoId !== "live_broadcast_current") {
      window.kcEndGhostLiveBroadcast(videoId);
      return;
    }
    var activeGhost = (window.state && Array.isArray(state.videos)) ? state.videos.find(function(x) { return x && x.isLive === true; }) : null;
    if (activeGhost && activeGhost.id) {
      window.kcEndGhostLiveBroadcast(activeGhost.id);
      return;
    }
    if (typeof openManchSub === "function") openManchSub("studio");
    st.subMode = "live";
    renderStudioPane();
  }

  // [v156 HOST UNLOAD CLEANUP]: If host closes tab/app unexpectedly while live, attempt to clear live_relay & isLive flag!
  if (!window._kcs18LiveUnloadBound) {
    window._kcs18LiveUnloadBound = true;
    var kcCleanupHostLiveOnUnload = function() {
      if (viewerClientPeerRef) { try { viewerClientPeerRef.delete().catch(function() {}); } catch (eVpU) {} viewerClientPeerRef = null; }
      var stU = window.chaupalStudioState;
      if (!stU || !stU.isLiveOnApp || !stU.liveBroadcastId) return;
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.moveAppToBackground === "function") return;
      try {
        if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined") {
          db.collection(ROOT_COL).doc("live_relay").set({ active: false, updatedAt: Date.now() }, { merge: true }).catch(function() {});
          db.collection(ROOT_COL).doc("videos").collection("items").doc(stU.liveBroadcastId).set({ isLive: false, updatedAt: Date.now() }, { merge: true }).catch(function() {});
        }
      } catch (eU) {}
    };
    window.addEventListener("pagehide", kcCleanupHostLiveOnUnload);
  }

  if (!window._kcs1810OriBound) {
    window._kcs1810OriBound = true;
    var _oriTimer1810 = null;
    var handleStudioOnlyRotate = function() {
      if (!isStudioCurrentlyVisible()) {
        setNativeAppOrientationMode("portrait");
        return;
      }
      applyVideoElementVisuals();
    };
    window.addEventListener("orientationchange", function() { setTimeout(handleStudioOnlyRotate, 260); });
    window.addEventListener("resize", handleStudioOnlyRotate);
  }

  window.getVideoBlobFromDB = getVideoBlobFromDB;
  window.saveVideoBlobToDB = saveVideoBlobToDB;
  window.deleteVideoBlobFromDB = deleteVideoBlobFromDB;
  window.uploadVideoToCloudMultiLayer = uploadVideoToCloudMultiLayer;
  window.kcTriggerVideoBlobDownload = triggerBlobDownload;
  window.kcApplyStudioVisuals = applyVideoElementVisuals;
  window.openChaupalStudioNow = openChaupalStudioNow;
  window.renderStudioPane = renderStudioPane;
  window.renderVideosPane = renderVideosPane;
  window.kcOpenStudioLiveVideoPlayer = openVideoPlayer;
  window.closeVideoModal = closeVideoModal;
  window.toggleFallbackLive = toggleFallbackLive;
  window.sendStudioStageDaad = sendStudioStageDaad;
  window.connectViewerToLiveStream = connectViewerToLiveStream;
  window.toggleViewerLiveFullscreen = toggleViewerLiveFullscreen;
  window.unmuteViewerLiveVideo = unmuteViewerLiveVideo;

  ensureStudioState();
})();

(function kcV2605StudioRingLightBeautyAndVideoEng() {
  var _camSwitchLock = false;

  function syncRealRingLightOverlay() {
    var st = window.chaupalStudioState || {};
    var on = !!st.ringLight;
    var mode = st.ringLightMode || "daylight";
    // Remove any legacy fullscreen-blocking fixed overlay
    var legacyOv = document.getElementById("kc-real-ring-light-ov");
    if (legacyOv) legacyOv.remove();

    var stage = document.getElementById("kcs18-stage");
    var glow = document.getElementById("kc-stage-ring-glow");
    if (!on || !stage) {
      if (glow) glow.remove();
      if (typeof window.kcApplyStudioVisuals === "function") window.kcApplyStudioVisuals();
      return;
    }
    if (!glow || glow.parentNode !== stage) {
      if (glow) glow.remove();
      glow = document.createElement("div");
      glow.id = "kc-stage-ring-glow";
      stage.appendChild(glow);
    }
    // Gentle in-stage luminous fill (z-index: 4 -> ABOVE video, BELOW frame & all buttons -> ZERO cutoff, ZERO freeze!)
    var colors = {
      daylight: { edge: "rgba(255,255,255,0.48)", wash: "rgba(255,255,255,0.06)" },
      warm:     { edge: "rgba(255,226,162,0.52)", wash: "rgba(255,232,185,0.08)" },
      rose:     { edge: "rgba(255,196,220,0.48)", wash: "rgba(255,214,230,0.07)" }
    };
    var c = colors[mode] || colors.daylight;
    glow.style.boxShadow = "inset 0 0 26px 8px " + c.edge;
    glow.style.background = "radial-gradient(circle at 50% 42%, " + c.wash + " 0%, transparent 68%)";

    // Update rail button state in-place without rebuilding stage DOM!
    var vEl = document.getElementById("kcs18-live-video");
    if (vEl && typeof window.kcApplyStudioVisuals === "function") {
      window.kcApplyStudioVisuals();
    }
  }

  window.kcCycleRingLightV2605 = function() {
    var st = window.chaupalStudioState;
    if (!st) return;
    if (!st.ringLight) {
      st.ringLight = true;
      st.ringLightMode = "daylight";
      if (typeof showToast === "function") showToast("☀️ रिंग लाइट: डेलाइट (सॉफ़्ट ग्लो)");
    } else if (st.ringLightMode === "daylight") {
      st.ringLightMode = "warm";
      if (typeof showToast === "function") showToast("🕯️ रिंग लाइट: वार्म गोल्डन");
    } else if (st.ringLightMode === "warm") {
      st.ringLightMode = "rose";
      if (typeof showToast === "function") showToast("🌸 रिंग लाइट: सॉफ्ट रोज़");
    } else {
      st.ringLight = false;
      if (typeof showToast === "function") showToast("रिंग लाइट बंद");
    }
    var stg = document.getElementById("kcs18-stage");
    if (stg) stg.classList.toggle("ring-light-on", !!st.ringLight);
    document.querySelectorAll(".kcs18-rail-btn[onclick*='toggleRingLight'], #kcs18-dock-body .kcs18-chip[onclick*='toggleRingLight'], #kcs18-live-drawer .kcs18-ld-btn[onclick*='toggleRingLight']").forEach(function(b) {
      b.classList.toggle("active", !!st.ringLight);
      if (b.classList.contains("kcs18-chip")) b.textContent = "☀️ फेस लाइट: " + (st.ringLight ? "ON" : "OFF");
    });
    syncRealRingLightOverlay();
  };

  // In-Fullscreen Teleprompter Editor + Quick Poem Loader (NO need to exit Fullscreen!)
  window.kcToggleStudioTpEditor = function(forceOpen) {
    var st = window.chaupalStudioState;
    var box = document.getElementById("kcs18-tp-box");
    var sc = document.getElementById("kcs18-tp-scroll");
    if (!st || !box || !sc) return;
    var existing = document.getElementById("kcs18-tp-editor-wrap");
    var openNow = (typeof forceOpen === "boolean") ? forceOpen : !existing;
    if (!openNow) {
      if (existing) existing.remove();
      box.classList.remove("editor-open");
      sc.style.display = "block";
      return;
    }
    if (st.tpScrolling && typeof window.kcs16Action === "function") {
      window.kcs16Action("tpPlay");
    }
    box.classList.add("editor-open");
    sc.style.display = "none";
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "kcs18-tp-editor-wrap";
      var poems = (window.state && Array.isArray(state.poems)) ? state.poems : [];
      var escFn = window.kcEsc;
      var _fsMine = !!(st && st.tpOnlyMyPoems);
      var _fsQ = (st && st.tpPoemSearch) || "";
      var opts = (typeof window.kcBuildStudioPoemOptionsHtml === "function")
        ? window.kcBuildStudioPoemOptionsHtml(poems, _fsQ, _fsMine, "", "📜 सहेजी हुई रचना लोड करें (सभी " + poems.length + ")…", "")
        : ('<option value="">📜 सहेजी हुई रचना लोड करें (सभी ' + poems.length + ')…</option>' + poems.map(function(p) { return '<option value="' + escFn(p.id) + '">' + escFn((p.title || "रचना") + (p.poet ? (" — " + p.poet) : "")) + '</option>'; }).join(""));
      var initHits = (typeof window.kcRenderStudioTpLiveHitsHTML === "function")
        ? window.kcRenderStudioTpLiveHitsHTML(poems, _fsQ, _fsMine, true) : "";
      existing.innerHTML =
        (poems.length
          ? '<div style="display:flex; gap:5px; align-items:center;">' +
              '<input type="search" class="kc-tp-search-inp" value="' + escFn(_fsQ) + '" placeholder="🔍 रचना या कवि का नाम खोजें (कुल ' + poems.length + ')…" oninput="kcFilterStudioTpPoems(this.value, false)" onchange="kcFilterStudioTpPoems(this.value, false)" oncompositionend="kcFilterStudioTpPoems(this.value, false)" style="flex:1; min-width:100px; padding:6px 9px; border-radius:8px; border:1px solid #F7DC8B; background:#FFFDF7; color:#24100A; font-family:inherit; font-size:12.5px;" />' +
              '<button type="button" class="kcs18-tp-btn" title="खोज साफ़ व बंद करें" onclick="kcCloseStudioTpHits(true)">✕</button>' +
              '<button type="button" class="kcs18-tp-btn kc-tp-mine-btn ' + (_fsMine ? 'on' : '') + '" onclick="kcFilterStudioTpPoems(null, true)">' + (_fsMine ? '⭐ मेरी: ON' : '⭐ मेरी') + '</button>' +
            '</div>' +
            '<div id="kcs18-tp-live-hits">' + initHits + '</div>' +
            '<select id="kcs18-tp-poem-sel" onchange="kcLoadPoemIntoTpEditor(this.value)">' + opts + '</select>'
          : '') +
        '<textarea id="kcs18-tp-edit-area" placeholder="यहाँ अपनी कविता या पाठ लिखें / पेस्ट करें…"></textarea>' +
        '<div style="display:flex; gap:6px; justify-content:flex-end; flex-wrap:wrap;">' +
          '<button type="button" class="kcs18-tp-btn" onclick="kcToggleStudioTpEditor(false)">रद्द करें</button>' +
          '<button type="button" class="kcs18-tp-btn on" onclick="kcSaveStudioTpEditor()">✅ सहेजें व पढ़े</button>' +
        '</div>';
      box.appendChild(existing);
    }
    var ta = document.getElementById("kcs18-tp-edit-area");
    if (ta) {
      ta.value = st.teleprompterText || "";
      setTimeout(function() { try { ta.focus(); } catch (e) {} }, 40);
    }
  };

  window.kcLoadPoemIntoTpEditor = function(poemId) {
    if (!poemId || !window.state || !Array.isArray(state.poems)) return;
    var p = state.poems.find(function(x) { return x && x.id === poemId; });
    if (!p) return;
    var txt = (p.title ? ("✦ " + p.title + " ✦\n\n") : "") + (p.content || "");
    var st = window.chaupalStudioState;
    if (st) {
      st.teleprompterText = txt;
      st.tpPoemLang = p.language || "हिन्दी";
      st.tpStanzaIdx = 0;
      st.showTeleprompter = true;
      st.tpScrolling = false;
      st.tpPoemSearch = "";
      if (p.title) st.lowerThirdPoem = p.title;
      if (p.poet) st.lowerThirdPoet = p.poet;
    }
    var ta = document.getElementById("kcs18-tp-edit-area");
    if (ta) ta.value = txt;
    var sc = document.getElementById("kcs18-tp-scroll");
    if (sc) {
      sc.textContent = txt;
      sc.scrollTop = 0;
    }
    if (typeof window.kcs16Action === "function") window.kcs16Action("tpReset");
    // Update on-screen lower-third poet & title immediately
    if (st && typeof window.kcs16UpdateText === "function") {
      if (p.poet) window.kcs16UpdateText("lowerThirdPoet", p.poet);
      if (p.title) window.kcs16UpdateText("lowerThirdPoem", p.title);
    }
    var dockTa = document.querySelector("#kcs18-dock-body textarea");
    if (dockTa && st && st.dockTab === "tp") dockTa.value = txt;
    // Immediately close search list AND editor so the selected poem is visible on the teleprompter ready to read!
    if (typeof window.kcCloseStudioTpHits === "function") window.kcCloseStudioTpHits(false);
    if (typeof window.kcToggleStudioTpEditor === "function") window.kcToggleStudioTpEditor(false);
    if (typeof showToast === "function") showToast("📜 ‘" + (p.title || "रचना") + "’ टेलीप्रॉम्प्टर में लोड हो गई ✓");
  };

  window.kcSaveStudioTpEditor = function() {
    var st = window.chaupalStudioState;
    var ta = document.getElementById("kcs18-tp-edit-area");
    var sc = document.getElementById("kcs18-tp-scroll");
    if (st && ta) {
      st.teleprompterText = ta.value;
      st.tpPoemLang = /[\u0600-\u06FF]/.test(st.teleprompterText || "") ? "उर्दू" : "हिन्दी";
      st.tpStanzaIdx = 0;
      if (sc) {
        sc.textContent = st.teleprompterText || "";
        sc.scrollTop = 0;
      }
      if (typeof window.kcs16Action === "function") window.kcs16Action("tpReset");
      var dockTa = document.querySelector("#kcs18-dock-body textarea");
      if (dockTa && st.dockTab === "tp") dockTa.value = st.teleprompterText;
    }
    window.kcToggleStudioTpEditor(false);
    if (typeof showToast === "function") showToast("✅ टेलीप्रॉम्प्टर पाठ अपडेट हो गया");
  };

  window.kcSetBeautyLevelV2605 = function(val) {
    var st = window.chaupalStudioState;
    if (!st) return;
    st.beautyLevel = Math.max(0, Math.min(100, Number(val) || 0));
    var lbl = document.getElementById("kcs18-beauty-lbl");
    if (lbl) lbl.textContent = st.beautyLevel + "%";
    var ldLbl = document.getElementById("kcs18-ld-b-val");
    if (ldLbl) ldLbl.textContent = st.beautyLevel + "%";
    document.querySelectorAll("input[type='range'][oninput*='kcSetBeautyLevelV2605']").forEach(function(rng) {
      if (Number(rng.value) !== st.beautyLevel) rng.value = String(st.beautyLevel);
    });
    if (typeof window.kcApplyStudioVisuals === "function") {
      window.kcApplyStudioVisuals();
    }
  };

  // Hook kcs16Action cleanly via KC_LIFECYCLE (ZERO window.kcs16Action monkey-patching!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("kcs16Action:before", "02_ring_and_cam_debounce", function(ctx) {
      if (!ctx) return ctx;
      if (ctx.act === "toggleRingLight") { window.kcCycleRingLightV2605(); ctx.handled = true; return ctx; }
      if (ctx.act === "switchCam") {
        if (_camSwitchLock) { if (typeof showToast === "function") showToast("⏳ कैमरा बदल रहा है…"); ctx.handled = true; return ctx; }
        _camSwitchLock = true;
        setTimeout(function() { _camSwitchLock = false; }, 1600);
      }
      return ctx;
    }, 10);
    window.KC_LIFECYCLE.register("kcs16Action:after", "02_ring_overlay_sync", function(ctx) {
      if (!ctx) return;
      if (ctx.act === "stopCam" || ctx.act === "switchMode") {
        if (window.chaupalStudioState && !window.chaupalStudioState.isCameraReady) {
          var glow = document.getElementById("kc-stage-ring-glow");
          if (glow) glow.remove();
        }
      }
      if (ctx.act === "toggleFs" || ctx.act === "toggleFullscreen") {
        setTimeout(syncRealRingLightOverlay, 120);
      }
    }, 10);
  }

  // Exact Video ID engagement bar on Video Gallery cards (works accurately under EVERY filter!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderVideosPane:after", "02_video_card_engagement", function() {
      try {
        var box = document.getElementById("manch-videos");
        if (!box) return;
        var vids = (window.state && Array.isArray(state.videos)) ? state.videos : [];
        var likesMap = (window.state && state.videoLikes) || {};
        var cmtsMap = (window.state && state.videoComments) || {};
        var escFn = window.kcEsc;
        var argFn = typeof arg === "function" ? arg : function(s) { return encodeURIComponent(String(s || "")); };
        box.querySelectorAll(".video-card, .kcs16-vid-card").forEach(function(card) {
          if (card.querySelector("[data-kc-vidcard-eng='1']")) return;
          var vidId = card.getAttribute("data-vid-id") || "";
          if (!vidId) return;
          var vidObj = vids.find(function(x) { return x && String(x.id) === String(vidId); });
          var lk = likesMap[vidId] || { liked: false, count: Number((vidObj && vidObj.likes) || 0) };
          var cCnt = Array.isArray(cmtsMap[vidId]) ? cmtsMap[vidId].length : 0;
          var encId = argFn(vidId);
          var bar = document.createElement("div");
          bar.setAttribute("data-kc-vidcard-eng", "1");
          bar.className = "kc-vid-card-actions";
          bar.style.padding = "8px 12px";
          bar.innerHTML =
            '<button type="button" class="kc-vid-act-btn ' + (lk.liked ? "save" : "") + '" onclick="event.stopPropagation(); kcToggleVideoLikeV2605(dec(\'' + encId + '\'), this)">' + (lk.liked ? "❤️" : "🤍") + ' लाइक (' + (lk.count || 0) + ')</button>' +
            '<button type="button" class="kc-vid-act-btn" onclick="event.stopPropagation(); if(typeof kcSpawnQuickDaadEmoji===\'function\')kcSpawnQuickDaadEmoji(\'👏\'); else if(typeof burstCelebration===\'function\')burstCelebration(\'👏\'); if(typeof showToast===\'function\')showToast(\'👏 प्रस्तुति को दाद दी गई!\')">👏 दाद</button>' +
            '<button type="button" class="kc-vid-act-btn" onclick="event.stopPropagation(); if(typeof openVideoPlayer===\'function\')openVideoPlayer(dec(\'' + encId + '\'))">💬 टिप्पणी (' + cCnt + ')</button>';
          card.appendChild(bar);
        });
      } catch (e) {}
    }, 10);
  }

  window.kcSpawnQuickDaadEmoji = function(ch) {
    try {
      var layer = document.getElementById("dad-burst-layer") || document.body;
      for (var i = 0; i < 4; i++) {
        var sp = document.createElement("div");
        sp.className = "dad-float";
        sp.textContent = ch || "👏";
        sp.style.left = (20 + Math.random() * 60) + "%";
        sp.style.bottom = (14 + Math.random() * 14) + "%";
        layer.appendChild(sp);
        setTimeout(function(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }, 1900, sp);
      }
    } catch (e) {}
  };

  window.kcToggleVideoLikeV2605 = function(vidId, btnEl) {
    window.state = window.state || {};
    window.state.videoLikes = window.state.videoLikes || {};
    var vArrL = (window.state && Array.isArray(state.videos)) ? state.videos : [];
    var vObjL = vArrL.find(function(x) { return x && String(x.id) === String(vidId); });
    var cur = window.state.videoLikes[vidId] || { liked: false, count: Number((vObjL && vObjL.likes) || 0) };
    var baseCount = Math.max(Number(cur.count || 0), Number((vObjL && vObjL.likes) || 0));
    var nextLiked = !cur.liked;
    var deltaL = nextLiked ? 1 : -1;
    var nextCount = Math.max(0, baseCount + deltaL);
    window.state.videoLikes[vidId] = { liked: nextLiked, count: nextCount };
    if (vObjL) vObjL.likes = nextCount;
    if (btnEl) {
      btnEl.classList.toggle("save", nextLiked);
      btnEl.textContent = (nextLiked ? "❤️" : "🤍") + " लाइक (" + nextCount + ")";
    }
    try {
      if (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined" && vidId && typeof firebase !== "undefined" && firebase.firestore && firebase.firestore.FieldValue) {
        db.collection(ROOT_COL).doc("videos").collection("items").doc(String(vidId)).set({ likes: firebase.firestore.FieldValue.increment(deltaL) }, { merge: true }).catch(function() {});
      }
    } catch (eVlC) {}
    if (nextLiked && vObjL && typeof pushNotification === "function") {
      window._kcNotifiedVidLikeMap = window._kcNotifiedVidLikeMap || {};
      if (!window._kcNotifiedVidLikeMap[vidId]) {
        window._kcNotifiedVidLikeMap[vidId] = true;
        try {
          var myEmVl = String((state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
          var vOwners = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(vObjL) : (vObjL.ownerEmail ? [String(vObjL.ownerEmail).toLowerCase().trim()] : []);
          vOwners = vOwners.filter(function(e) { return e && e !== myEmVl; });
          if (vOwners.length) {
            var likerV = (typeof getCurrentMemberIdentity === "function" && getCurrentMemberIdentity() && getCurrentMemberIdentity().name) || (state.currentUser && state.currentUser.displayName) || "एक दर्शक";
            pushNotification("❤️ आपके वीडियो को पसंद किया गया", likerV + " ने आपका वीडियो “" + (vObjL.title || "वीडियो") + "” पसंद किया।", "like", "vid:" + vidId, vOwners);
          }
        } catch (eVln) {}
      }
    }
    if (typeof saveLocalCache === "function") { try { saveLocalCache(); } catch (e) {} }
    if (typeof showToast === "function") showToast(nextLiked ? "❤️ वीडियो पसंद किया गया" : "लाइक हटाया गया");
  };
})();
