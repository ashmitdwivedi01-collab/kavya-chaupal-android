/* KAVYA CHAUPAL v1.0.0 — MODULE JS 00: BOOT GUARDS, ZERO-BLINK DOM DIFFING & FREE CLOUD MEDIA VAULT */
window.KC_LOGO_FALLBACK_DATA_URL = "data:image/jpeg;base64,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";
(function() {
  try {
    var keep = {
      "__KC_OTA_BOOTED__": true,
      "__KC_CAP_BACK_REGISTERED__": true,
      "__KC_BACK_HANDLE__": true,
      "__KC_POPSTATE_FN__": true
    };
    Object.keys(window).forEach(function(k) {
      if ((k.indexOf("__KC_") === 0 || k.indexOf("__kc") === 0) && !keep[k]) {
        try { delete window[k]; } catch (e) { window[k] = false; }
      }
    });
  } catch (e) {}
  window.kcIsMediaBusy = function() {
    var ssOv = document.getElementById("kc-ss24-overlay");
    var ssFullscreenOpen = !!(ssOv && ssOv.classList.contains("open") && !ssOv.classList.contains("minimized"));
    return !!((window.chaupalStudioState && (chaupalStudioState.isRecording || chaupalStudioState.isLiveOnApp)) ||
              (window.chaupalSocialState && chaupalSocialState.activeCallSession) ||
              ssFullscreenOpen);
  };

  // Strict detector for Gmail / Google / OAuth provider avatars — NEVER allowed as a poet/admin portrait!
  window.kcSafeArg = function(s) {
    return encodeURIComponent(String(s == null ? "" : s))
      .replace(/'/g, "%27")
      .replace(/"/g, "%22");
  };
  window.kcSafeDec = function(s) {
    try { return decodeURIComponent(String(s == null ? "" : s)); } catch (e) { return String(s == null ? "" : s); }
  };
  window.kcResolveImageToDataUrl = function(urlOrData) {
    if (!urlOrData) return Promise.resolve("");
    var s = String(urlOrData);
    if (s.indexOf("data:image") === 0) return Promise.resolve(s);
    if (s.indexOf("http") === 0 && typeof fetch === "function") {
      return fetch(s).then(function(r) { return r.ok ? r.blob() : null; }).then(function(b) {
        if (!b) return "";
        return new Promise(function(res) {
          var fr = new FileReader();
          fr.onload = function() { res(String(fr.result || "")); };
          fr.onerror = function() { res(""); };
          fr.readAsDataURL(b);
        });
      }).catch(function() { return ""; });
    }
    return Promise.resolve("");
  };
  window.kcDownloadPoemCoverById = function(poemId) {
    var p = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    var coverUrl = (p && (p.customCover || p.bhavImage)) || "";
    if ((!coverUrl || coverUrl.indexOf("data:image/svg+xml") === 0) && p && typeof window.kcGetOrCreatePoemCover === "function") {
      try { coverUrl = window.kcGetOrCreatePoemCover(p, true) || coverUrl; } catch (e) {}
    }
    if (!coverUrl) {
      var img = document.querySelector("#reader-body .reader-bhav-img");
      if (img && img.src) coverUrl = img.src;
    }
    if (!coverUrl) { if (typeof showToast === "function") showToast("⚠️ कवर चित्र उपलब्ध नहीं है"); return; }
    var fname = "kavya-cover-" + String(poemId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "_") + ".jpg";
    var ttl = (p && p.title) ? (p.title + " — काव्य कवर") : "काव्य चौपाल कवर";
    var sub = (p && p.poet) ? ("✒️ " + p.poet) : "काव्य चौपाल";
    window.kcResolveImageToDataUrl(coverUrl).then(function(dUrl) {
      if (dUrl && typeof window.kcDownloadImageDataUrl === "function") {
        window.kcDownloadImageDataUrl(dUrl, fname, ttl, sub);
      } else if (coverUrl.indexOf("http") === 0) {
        window.open(coverUrl, "_blank", "noopener");
      }
    });
  };
  window.kcSharePoemCoverById = function(poemId) {
    var p = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    var coverUrl = (p && (p.customCover || p.bhavImage)) || "";
    if ((!coverUrl || coverUrl.indexOf("data:image/svg+xml") === 0) && p && typeof window.kcGetOrCreatePoemCover === "function") {
      try { coverUrl = window.kcGetOrCreatePoemCover(p, true) || coverUrl; } catch (e) {}
    }
    if (!coverUrl) {
      var img = document.querySelector("#reader-body .reader-bhav-img");
      if (img && img.src) coverUrl = img.src;
    }
    if (!coverUrl) { if (typeof showToast === "function") showToast("⚠️ शेयर करने हेतु कवर तैयार नहीं है"); return; }
    var appLnk = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("poem", poemId, { t: (p && p.title) || "", sub: (p && p.poet) || "" }) : ((typeof window.kcGetAppShareUrl === "function") ? window.kcGetAppShareUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open");
    var shareTxt = (p ? ("*" + p.title + "* — " + p.poet + "\n") : "") + "🪔 काव्य चौपाल ऐप पर पढ़ें व जुड़ें:\n" + appLnk;
    var fname = "kavya-cover-" + String(poemId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "_") + ".jpg";
    window.kcResolveImageToDataUrl(coverUrl).then(function(dUrl) {
      if (dUrl && typeof window.kcShareImageCardWithText === "function") {
        window.kcShareImageCardWithText(dUrl, fname, (p && p.title) || "काव्य चौपाल", shareTxt);
      } else if (typeof window.kcShareImageCardWithText === "function") {
        window.kcShareImageCardWithText("", fname, (p && p.title) || "काव्य चौपाल", shareTxt);
      }
    });
  };
  window.kcCopyTextUniversal = function(text, okMsg) {
    var txt = String(text || "");
    if (!txt) return;
    var msg = okMsg || "कॉपी हो गया 📋";
    var fallbackCopy = function() {
      try {
        var ta = document.createElement("textarea");
        ta.value = txt;
        ta.style.cssText = "position:fixed;opacity:0;top:0;left:0;";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        ta.remove();
        if (typeof showToast === "function") showToast(msg);
      } catch (e) {
        if (typeof showToast === "function") showToast("⚠️ कॉपी करने में त्रुटि");
      }
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(txt).then(function() {
        if (typeof showToast === "function") showToast(msg);
      }).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };
  // [v26.05] Multi-GB Free Cloud Storage Vault (Cloudinary 25 GB No-Card + Cloudflare R2 10 GB)
  window.kcGetFreeVaultConfig = function() {
    var st = (window.state && state.settings) || {};
    var cldName = String(st.cloudinaryCloudName || "").trim();
    var cldPreset = String(st.cloudinaryUploadPreset || "").trim();
    var cldName2 = String(st.cloudinaryBackupName || "").trim();
    var cldPreset2 = String(st.cloudinaryBackupPreset || "").trim();
    var r2On = !!st.r2MediaEnabled;
    var workerUrl = String(st.pushWebhookUrl || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").trim().replace(/\/+$/, "");
    return { cldName: cldName, cldPreset: cldPreset, cldName2: cldName2, cldPreset2: cldPreset2, r2On: r2On, workerUrl: workerUrl };
  };

  window.kcUploadToFreeMediaVault = function(blobOrFile, folder, fileName, onProgress) {
    var cfg = window.kcGetFreeVaultConfig();
    if (!blobOrFile) return Promise.reject(new Error("no_file"));
    var safeFolder = String(folder || "kavya_chaupal").replace(/[^a-zA-Z0-9_/-]/g, "");
    var safeFile = String(fileName || ("media_" + Date.now())).replace(/[^a-zA-Z0-9._-]/g, "_");
    var isPdf = /\.pdf$/i.test(safeFile) || String(blobOrFile.type || "").indexOf("pdf") !== -1;

    var tryCloudinaryAccount = function(cName, cPreset, tag) {
      if (!cName || !cPreset) return Promise.reject(new Error("cld_not_configured"));
      return new Promise(function(resolve, reject) {
        var resType = isPdf ? "raw" : "auto";
        var endpoint = "https://api.cloudinary.com/v1_1/" + encodeURIComponent(cName) + "/" + resType + "/upload";
        var fd = new FormData();
        fd.append("file", blobOrFile, safeFile);
        fd.append("upload_preset", cPreset);
        fd.append("folder", safeFolder);
        var xhr = new XMLHttpRequest();
        xhr.open("POST", endpoint, true);
        xhr.timeout = 180000;
        if (xhr.upload && typeof onProgress === "function") {
          xhr.upload.onprogress = function(ev) {
            if (ev && ev.lengthComputable && ev.total > 0) {
              onProgress(Math.min(96, Math.max(5, Math.round((ev.loaded / ev.total) * 95))));
            }
          };
        }
        xhr.onload = function() {
          try {
            var res = JSON.parse(xhr.responseText || "{}");
            if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
              if (typeof onProgress === "function") onProgress(100);
              resolve({ ok: true, mode: "storage", provider: "cloudinary", url: res.secure_url, mime: blobOrFile.type || "", size: blobOrFile.size || 0 });
            } else {
              reject(new Error((res && res.error && res.error.message) || ("cloudinary_http_" + xhr.status)));
            }
          } catch (e) { reject(e); }
        };
        xhr.onerror = function() { reject(new Error("cloudinary_network_error")); };
        xhr.ontimeout = function() { reject(new Error("cloudinary_timeout")); };
        xhr.send(fd);
      });
    };

    var tryR2Worker = function() {
      if (!cfg.r2On || !cfg.workerUrl) return Promise.reject(new Error("r2_not_enabled"));
      return new Promise(function(resolve, reject) {
        var ep = cfg.workerUrl + "/media/upload?folder=" + encodeURIComponent(safeFolder) + "&name=" + encodeURIComponent(safeFile);
        var xhr = new XMLHttpRequest();
        xhr.open("POST", ep, true);
        xhr.timeout = 180000;
        xhr.setRequestHeader("Content-Type", blobOrFile.type || (isPdf ? "application/pdf" : "application/octet-stream"));
        if (xhr.upload && typeof onProgress === "function") {
          xhr.upload.onprogress = function(ev) {
            if (ev && ev.lengthComputable && ev.total > 0) {
              onProgress(Math.min(96, Math.max(5, Math.round((ev.loaded / ev.total) * 95))));
            }
          };
        }
        xhr.onload = function() {
          try {
            var res = JSON.parse(xhr.responseText || "{}");
            if (xhr.status >= 200 && xhr.status < 300 && res.ok && res.url) {
              if (typeof onProgress === "function") onProgress(100);
              resolve({ ok: true, mode: "storage", provider: "r2", url: res.url, mime: blobOrFile.type || "", size: blobOrFile.size || 0 });
            } else {
              reject(new Error((res && res.error) || ("r2_http_" + xhr.status)));
            }
          } catch (e) { reject(e); }
        };
        xhr.onerror = function() { reject(new Error("r2_network_error")); };
        xhr.ontimeout = function() { reject(new Error("r2_timeout")); };
        xhr.send(blobOrFile);
      });
    };

    // Priority: R2 (10 GB + UNLIMITED free views/bandwidth!) -> Cloudinary #1 (25 GB) -> Cloudinary #2 Backup (25 GB)
    return tryR2Worker()
      .catch(function() { return tryCloudinaryAccount(cfg.cldName, cfg.cldPreset, "cloudinary_1"); })
      .catch(function() { return tryCloudinaryAccount(cfg.cldName2, cfg.cldPreset2, "cloudinary_2"); });
  };

  window.kcTestFreeMediaVault = function() {
    var cldNameEl = document.getElementById("f-set-cld-name");
    var cldPreEl = document.getElementById("f-set-cld-preset");
    var cldName2El = document.getElementById("f-set-cld-name2");
    var cldPre2El = document.getElementById("f-set-cld-preset2");
    var r2ChkEl = document.getElementById("f-set-r2-enabled");
    var cldName = cldNameEl ? cldNameEl.value.trim() : ((window.state && state.settings && state.settings.cloudinaryCloudName) || "");
    var cldPre = cldPreEl ? cldPreEl.value.trim() : ((window.state && state.settings && state.settings.cloudinaryUploadPreset) || "");
    var cldName2 = cldName2El ? cldName2El.value.trim() : ((window.state && state.settings && state.settings.cloudinaryBackupName) || "");
    var cldPre2 = cldPre2El ? cldPre2El.value.trim() : ((window.state && state.settings && state.settings.cloudinaryBackupPreset) || "");
    var r2On = r2ChkEl ? !!r2ChkEl.checked : !!(window.state && state.settings && state.settings.r2MediaEnabled);
    if (window.state && state.settings) {
      state.settings.cloudinaryCloudName = cldName;
      state.settings.cloudinaryUploadPreset = cldPre;
      state.settings.cloudinaryBackupName = cldName2;
      state.settings.cloudinaryBackupPreset = cldPre2;
      state.settings.r2MediaEnabled = r2On;
    }
    if (!cldName && !cldName2 && !r2On) {
      if (typeof showToast === "function") showToast("⚠️ पहले ऊपर Cloudinary Cloud Name + Preset भरें या R2 चुनें");
      return;
    }
    if (typeof showToast === "function") showToast("🧪 फ्री मल्टी-GB स्टोरेज कनेक्शन जाँचा जा रहा है…");
    var pngBytes = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,1,0,0,0,1,8,6,0,0,0,31,21,196,137,0,0,0,10,73,68,65,84,120,156,99,0,1,0,0,5,0,1,13,10,45,180,0,0,0,0,73,69,78,68,174,66,96,130]);
    var tinyBlob = new Blob([pngBytes], { type: "image/png" });
    window.kcUploadToFreeMediaVault(tinyBlob, "kavya_chaupal/test", "ping.png").then(function(res) {
      if (typeof showToast === "function") showToast("🎉 100% सफल! " + (res.provider === "r2" ? "Cloudflare R2 (10 GB फ्री)" : "Cloudinary (25 GB फ्री)") + " सक्रिय है ✓");
    }).catch(function(err) {
      if (typeof showToast === "function") showToast("⚠️ स्टोरेज जाँच विफल: " + String((err && err.message) || "कृपया नाम व Unsigned Preset जाँचें"));
    });
  };

  window.kcReclaimFirestoreBloat = function() {
    if (!window.db || typeof ROOT_COL === "undefined" || !window.state || !Array.isArray(state.poems)) {
      if (typeof showToast === "function") showToast("⚠️ क्लाउड डेटाबेस उपलब्ध नहीं है");
      return;
    }
    var targets = state.poems.filter(function(p) {
      return p && p.id && !p.isCustomUploadedCover && !p.customCover && typeof p.bhavImage === "string" && p.bhavImage.indexOf("data:image") === 0;
    });
    if (!targets.length) {
      if (typeof showToast === "function") showToast("✅ Firestore पहले से हल्का और साफ़ है (0 अनावश्यक ऑटो-कवर) ✓");
      return;
    }
    if (!confirm(targets.length + " रचनाओं से भारी ऑटो-जनरेटेड कवर कॉपी हटाकर Firestore स्टोरेज खाली करें? (कविताएँ व कवर स्क्रीन पर पहले जैसे ही दिखते रहेंगे!)")) return;
    if (typeof showToast === "function") showToast("🧹 " + targets.length + " रचनाओं का क्लाउड स्टोरेज हल्का किया जा रहा है…");
    var totalChars = 0;
    var done = 0;
    var colRef = db.collection(ROOT_COL).doc("poems").collection("items");
    var chain = Promise.resolve();
    targets.forEach(function(p) {
      totalChars += String(p.bhavImage || "").length;
      chain = chain.then(function() {
        return colRef.doc(p.id).set({ bhavImage: "" }, { merge: true }).then(function() {
          p.bhavImage = "";
          done++;
        }).catch(function() {});
      });
    });
    chain.then(function() {
      var savedMb = (totalChars / (1024 * 1024)).toFixed(2);
      if (typeof saveLocalCache === "function") try { saveLocalCache(); } catch (e) {}
      if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems");
      if (typeof showToast === "function") showToast("🎉 पूर्ण! " + done + " रचनाओं से लगभग " + savedMb + " MB Firestore स्टोरेज खाली हो गया ✓");
    });
  };

  window.kcBlurActiveField = function() {
    try {
      var ae = document.activeElement;
      if (ae && ae !== document.body && typeof ae.blur === "function") ae.blur();
    } catch (e) {}
  };
  window.kcIsFacebookVideoUrl = function(rawUrl) {
    var s = String(rawUrl || "").trim().toLowerCase();
    return s.indexOf("facebook.com/") !== -1 || s.indexOf("fb.watch/") !== -1 || s.indexOf("fb.com/") !== -1;
  };
  window.kcIsFacebookReelUrl = function(rawUrl) {
    var s = String(rawUrl || "").trim().toLowerCase();
    return s.indexOf("/reel/") !== -1 || s.indexOf("/reels/") !== -1 || s.indexOf("/share/r/") !== -1;
  };
  window.kcNormalizeFacebookUrl = function(rawUrl) {
    var s = String(rawUrl || "").trim();
    if (!s) return "";
    s = s.replace(/^(https?:\/\/)(?:m|mbasic|touch)\.facebook\.com/i, "$1www.facebook.com");
    return s;
  };
  window.kcResolveFacebookMetaViaWorker = function(rawUrl) {
    var clean = window.kcNormalizeFacebookUrl(rawUrl);
    if (!window.kcIsFacebookVideoUrl(clean)) return Promise.resolve(null);
    var base = ((window.state && state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
    return fetch(base + "/resolve-fb?url=" + encodeURIComponent(clean), { cache: "no-store" })
      .then(function(r) { return r.ok ? r.json() : null; })
      .catch(function() { return null; });
  };
  window.kcSafeGetLS = function(k, defVal) {
    try { var v = localStorage.getItem(k); return v === null ? defVal : v; } catch (e) { return defVal; }
  };
  window.kcSafeSetLS = function(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  };
  window._kcActiveVideoModalBlobUrl = "";
  window.kcSetVideoModalBlobUrl = function(url) {
    try {
      if (window._kcActiveVideoModalBlobUrl && window._kcActiveVideoModalBlobUrl !== url) {
        URL.revokeObjectURL(window._kcActiveVideoModalBlobUrl);
      }
    } catch (e) {}
    window._kcActiveVideoModalBlobUrl = url || "";
    return url || "";
  };
  window.kcRevokeVideoModalBlobUrl = function() {
    try {
      if (window._kcActiveVideoModalBlobUrl) {
        URL.revokeObjectURL(window._kcActiveVideoModalBlobUrl);
      }
    } catch (e) {}
    window._kcActiveVideoModalBlobUrl = "";
  };
  window.kcIsEmailAvatarUrl = function(src) {
    if (!src || typeof src !== "string") return false;
    var s = src.trim().toLowerCase();
    if (!s || s.indexOf("data:") === 0) return false;
    return /(?:googleusercontent\.com|ggpht\.com|gravatar\.com|graph\.facebook\.com|lh[3-6]\.google\.com)/i.test(s);
  };

  // Ultra-fast FNV-1a 32-bit string signature for zero-blink DOM diffing
  window.kcFastHash = function(str) {
    var s = String(str || "");
    var h = 2166136261;
    var len = s.length;
    var step = len > 8000 ? 4 : 1;
    for (var i = 0; i < len; i += step) {
      h ^= s.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return len + ":" + h.toString(36);
  };

  // Track every horizontal rail scrollLeft continuously so NO re-render can EVER snap a rail back to Poem #1!
  window._kcRailScrollPositions = window._kcRailScrollPositions || {};
  document.addEventListener("scroll", function(ev) {
    var t = ev && ev.target;
    if (!t || t === document || t === window || !t.classList) return;
    if (t.classList.contains("kc-vidha-rail") || t.classList.contains("kc-cine-rail") || t.classList.contains("h-scroll")) {
      var rk = t.id || (t.className + ":" + (t.getAttribute("data-kc-rail-key") || ""));
      if (rk) window._kcRailScrollPositions[rk] = t.scrollLeft || 0;
    }
  }, { capture: true, passive: true });

  // Zero-blink DOM writer that ALSO preserves exact scrollLeft of all horizontal rails inside `el`!
  window.kcSetHtmlIfChanged = function(el, htmlStr) {
    if (!el) return false;
    var str = String(htmlStr || "");
    var sig = window.kcFastHash(str);
    if (el.getAttribute("data-kc-sig") === sig && el.childNodes.length > 0) {
      return false;
    }
    var savedScrolls = {};
    try {
      var oldRails = el.querySelectorAll(".kc-vidha-rail, .kc-cine-rail, .h-scroll");
      for (var i = 0; i < oldRails.length; i++) {
        var r = oldRails[i];
        var key = r.id || ("__idx_" + i);
        savedScrolls[key] = r.scrollLeft || 0;
        if (r.id) window._kcRailScrollPositions[r.id] = r.scrollLeft || 0;
      }
    } catch (e) {}

    el.setAttribute("data-kc-sig", sig);
    el.innerHTML = str;

    try {
      var newRails = el.querySelectorAll(".kc-vidha-rail, .kc-cine-rail, .h-scroll");
      for (var j = 0; j < newRails.length; j++) {
        var nr = newRails[j];
        var nKey = nr.id || ("__idx_" + j);
        var targetLeft = (savedScrolls[nKey] !== undefined)
          ? savedScrolls[nKey]
          : (nr.id && window._kcRailScrollPositions[nr.id] !== undefined ? window._kcRailScrollPositions[nr.id] : 0);
        if (targetLeft > 0) {
          var prevBeh = nr.style.scrollBehavior;
          nr.style.scrollBehavior = "auto";
          nr.scrollLeft = targetLeft;
          nr.style.scrollBehavior = prevBeh || "";
        }
      }
    } catch (e) {}
    return true;
  };

  // Global Teardown before any live bundle refresh so ZERO zombie timers or Firestore listeners survive!
  window.kcTeardownBeforeOtaSwap = function() {
    try {
      var maxId = setTimeout(function() {}, 0);
      for (var i = 1; i <= maxId; i++) {
        try { clearTimeout(i); } catch (e) {}
        try { clearInterval(i); } catch (e) {}
      }
    } catch (e) {}
    try {
      if (Array.isArray(window.__KC_GLOBAL_UNSUBS__)) {
        window.__KC_GLOBAL_UNSUBS__.forEach(function(fn) { try { if (typeof fn === "function") fn(); } catch (e) {} });
        window.__KC_GLOBAL_UNSUBS__ = [];
      }
    } catch (e) {}
    try {
      ["kc-ss24-overlay", "kc-swarsabha-overlay"].forEach(function(ovId) {
        var el = document.getElementById(ovId);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      });
    } catch (e) {}
  };

  // Unconditional Studio Fullscreen/Chrome Cleanup — PREVENTS screen freeze when navigating Back or switching tabs!
  window.kcExitAllStudioOverlaysAndChrome = function(stopIdleCam) {
    try { document.body.classList.remove("kc-studio-fs-active"); } catch (e) {}
    try { document.body.style.overflow = ""; } catch (e) {}
    try {
      var bn = document.querySelector(".bottom-nav");
      if (bn) bn.style.display = "";
    } catch (e) {}
    try {
      if (window.chaupalStudioState) {
        chaupalStudioState.liveFullscreen = false;
        chaupalStudioState.guestFullscreen = false;
        chaupalStudioState.cleanFocus = false;
        chaupalStudioState.liveStageDrawer = "";
      }
      var stg = document.getElementById("kcs18-stage");
      if (stg) stg.classList.remove("stage-fullscreen", "focus-clean");
      var gstg = document.getElementById("kcs18-guest-stage");
      if (gstg) gstg.classList.remove("stage-fullscreen");
    } catch (e) {}
    try {
      if (typeof window.kcSyncStudioOrientationPolicy === "function") window.kcSyncStudioOrientationPolicy();
    } catch (e) {}
    try {
      if (stopIdleCam && typeof window.kcStopIdleStudioIfAway === "function") window.kcStopIdleStudioIfAway();
    } catch (e) {}
  };

  // Fast Firestore collection fingerprint so identical background replays trigger ZERO renders
  window.kcCollectionFingerprint = function(list) {
    if (!Array.isArray(list)) return "0";
    var parts = [list.length];
    var lim = Math.min(list.length, 220);
    for (var i = 0; i < lim; i++) {
      var x = list[i];
      if (!x) continue;
      var phLen = typeof x.photo === "string" ? x.photo.length : 0;
      // [v25.13] Exclude `views` from structural fingerprint so live view increments NEVER rebuild DOM or reset horizontal rails!
      parts.push(
        (x.id || "") + "|" +
        (x.updatedAt || x.createdAt || x.lastActiveAt || x.submittedAt || 0) + "|" +
        (x.name || x.title || "").slice(0, 18) + "|" +
        (x.ownerEmail || x.email || "").slice(0, 20) + "|" +
        phLen
      );
    }
    return window.kcFastHash(parts.join("~"));
  };
})();

// ================= v26.05 UNIVERSAL SMART DEEP-LINK BUILDER & PLAY STORE COMPLIANCE HELPERS =================
(function kcInitSmartDeepLinkHelpersV2605() {
  window.KC_DEEP_LINK_BASE = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
  window.KC_LEGAL_BASE = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
  window.KC_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.kavyachaupal.app";

  window.kcIsDeadLegacyShareUrl = function(u) {
    var s = String(u || "").trim().toLowerCase();
    if (!s) return true;
    return s.indexOf("kavya-chaupal.web.app") !== -1 || /localhost|127\.0\.0\.1|^file:|^capacitor:/i.test(s);
  };

  window.kcBuildDeepLink = function(type, id, meta) {
    var base = window.KC_DEEP_LINK_BASE;
    try {
      var custom = (window.state && state.settings && state.settings.appShareUrl) ? String(state.settings.appShareUrl).trim() : "";
      if (custom && custom.indexOf("https://") === 0 && !window.kcIsDeadLegacyShareUrl(custom) && custom.indexOf("play.google.com") === -1) {
        base = custom.replace(/\/+$/, "");
        if (base.indexOf("/open") === -1 && base.indexOf("?") === -1) {
          if (base.indexOf("workers.dev") !== -1) base = base + "/open";
        }
      }
    } catch (e) {}
    var m = (meta && typeof meta === "object") ? meta : {};
    var t = String(type || "app").trim().toLowerCase();
    var params = [];
    params.push("type=" + encodeURIComponent(t));
    if (id !== undefined && id !== null && String(id).trim()) {
      params.push("id=" + encodeURIComponent(String(id).trim()));
    }
    if (m.m || m.mode) params.push("m=" + encodeURIComponent(String(m.m || m.mode).trim()));
    if (m.t || m.title) params.push("t=" + encodeURIComponent(String(m.t || m.title).trim().slice(0, 80)));
    if (m.sub) params.push("sub=" + encodeURIComponent(String(m.sub).trim().slice(0, 50)));
    var sep = base.indexOf("?") !== -1 ? "&" : "?";
    return base + sep + params.join("&");
  };

  window.kcShareEntityLink = function(type, id, title, subtitle, mode, customLead) {
    var url = window.kcBuildDeepLink(type, id, { t: title || "", sub: subtitle || "", m: mode || "" });
    var lead = customLead || ("🪔 *" + (title || "काव्य चौपाल") + "*" + (subtitle ? ("\n✒️ " + subtitle) : ""));
    var fullText = lead + "\n\n📲 काव्य चौपाल ऐप में सीधे खोलें (या इंस्टॉल करें):\n" + url;
    if (navigator.share) {
      navigator.share({ title: (title || "काव्य चौपाल") + " — काव्य चौपाल", text: fullText, url: url }).catch(function() {
        window.open("https://wa.me/?text=" + encodeURIComponent(fullText), "_blank");
      });
    } else {
      window.open("https://wa.me/?text=" + encodeURIComponent(fullText), "_blank");
    }
  };
})();
