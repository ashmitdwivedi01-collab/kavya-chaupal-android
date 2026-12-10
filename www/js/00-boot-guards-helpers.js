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
