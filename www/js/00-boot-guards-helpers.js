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
  // ==================== [v171 ARCHITECTURAL CORE] PRIORITY-ORDERED CRASH-ISOLATED LIFECYCLE BUS ====================
  // Eliminates stacked window.* monkey-patch chains (renderAll, openReader, renderPoetsDirectory, renderPoetDetail, switchTab, etc.)
  window.KC_LIFECYCLE = (function() {
    var listeners = {};
    var seq = 0;
    // [v201 EXPLICIT APP TIMER REGISTRY]: Tracks app-owned timers so OTA teardown NEVER kills Firebase Auth / Firestore WebChannel timers!
    var appTimeouts = {};
    var appIntervals = {};
    function sortEntries(arr) {
      arr.sort(function(a, b) { return (a.priority - b.priority) || (a.seq - b.seq); });
    }
    return {
      register: function(evt, id, fn, priority) {
        if (!evt || typeof fn !== "function") return;
        if (!listeners[evt]) listeners[evt] = [];
        var key = String(id || ("hook_" + (++seq)));
        var pr = (typeof priority === "number") ? priority : 50;
        var arr = listeners[evt];
        for (var i = 0; i < arr.length; i++) {
          if (arr[i].id === key) {
            arr[i].fn = fn;
            arr[i].priority = pr;
            sortEntries(arr);
            return;
          }
        }
        arr.push({ id: key, fn: fn, priority: pr, seq: ++seq });
        sortEntries(arr);
      },
      off: function(evt, id) {
        if (!evt || !listeners[evt]) return;
        listeners[evt] = listeners[evt].filter(function(x) { return x.id !== id; });
      },
      trackTimeout: function(fn, ms) {
        var id = setTimeout(function() { delete appTimeouts[id]; try { if (typeof fn === "function") fn(); } catch (eT) {} }, ms);
        appTimeouts[id] = true;
        return id;
      },
      trackInterval: function(fn, ms) {
        var id = setInterval(fn, ms);
        appIntervals[id] = true;
        return id;
      },
      untrackTimer: function(id) {
        if (id == null) return;
        if (appTimeouts[id]) { clearTimeout(id); delete appTimeouts[id]; }
        if (appIntervals[id]) { clearInterval(id); delete appIntervals[id]; }
      },
      clearAppTimers: function() {
        Object.keys(appTimeouts).forEach(function(k) { try { clearTimeout(Number(k)); } catch (e) {} delete appTimeouts[k]; });
        Object.keys(appIntervals).forEach(function(k) { try { clearInterval(Number(k)); } catch (e) {} delete appIntervals[k]; });
      },
      on: function(evt, fn, priority) {
        if (!evt || typeof fn !== "function") return;
        if (!listeners[evt]) listeners[evt] = [];
        var arr = listeners[evt];
        for (var i = 0; i < arr.length; i++) { if (arr[i].fn === fn) return; }
        arr.push({ id: "anon_" + (++seq), fn: fn, priority: (typeof priority === "number") ? priority : 50, seq: seq });
        sortEntries(arr);
      },
      emit: function(evt, payload) {
        var arr = listeners[evt];
        if (!arr || !arr.length) return;
        var snap = arr.slice();
        for (var i = 0; i < snap.length; i++) {
          try { snap[i].fn(payload); } catch (e) { try { console.warn("KC_LIFECYCLE[" + evt + ":" + snap[i].id + "] isolated error:", e); } catch (e2) {} }
        }
      },
      // [v213 PIPELINE BUS]: Priority-ordered, crash-isolated value transform pipeline (eliminates ALL window.* wrapper chains!)
      pipe: function(evt, initialVal, ctx) {
        var arr = listeners[evt];
        var val = initialVal;
        if (!arr || !arr.length) return val;
        var snap = arr.slice();
        for (var i = 0; i < snap.length; i++) {
          try {
            var next = snap[i].fn(val, ctx);
            if (next !== undefined) val = next;
          } catch (e) { try { console.warn("KC_LIFECYCLE.pipe[" + evt + ":" + snap[i].id + "] isolated error:", e); } catch (e2) {} }
        }
        return val;
      },
      list: function(evt) {
        return (listeners[evt] || []).map(function(x) { return x.id + "@" + x.priority; });
      },
      safeRun: function(fn, fallbackVal) {
        try { return typeof fn === "function" ? fn() : fallbackVal; }
        catch (e) { return fallbackVal; }
      }
    };
  })();

  window.kcIsMediaBusy = function() {
    var ssOv = document.getElementById("kc-ss24-overlay");
    var ssFullscreenOpen = !!(ssOv && ssOv.classList.contains("open") && !ssOv.classList.contains("minimized"));
    var callOv = document.getElementById("kc-persistent-call-overlay");
    var callFullscreenOpen = !!(window.chaupalSocialState && chaupalSocialState.activeCallSession &&
                                callOv && callOv.classList.contains("open") && !callOv.classList.contains("minimized"));
    return !!((window.chaupalStudioState && (chaupalStudioState.isRecording || chaupalStudioState.isLiveOnApp)) ||
              callFullscreenOpen ||
              ssFullscreenOpen);
  };

  // Strict detector for Gmail / Google / OAuth provider avatars — NEVER allowed as a poet/admin portrait!
  // [v216 SINGLE-OWNER HTML ESCAPER]: Canonical HTML entity escaper shared across ALL 26 modules!
  // [v217 ZERO-MONKEY-PATCH NAV TRANSACTION]: Replaces dynamic global wrapping in 11-auth-ota-admin-back.js!
  window.kcNavTxn = function(fnName, skipPush, fn) {
    if (typeof window._kcNavTxnHandler === "function") return window._kcNavTxnHandler(fnName, !!skipPush, fn);
    return fn();
  };

  window.kcEsc = function(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function(c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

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
    if ((s.indexOf("http") === 0 || s.indexOf("blob:") === 0) && typeof fetch === "function") {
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
  function kcLoadCorsImageForCover(src, timeoutMs) {
    return new Promise(function(resolve) {
      if (!src) { resolve(null); return; }
      var done = false;
      var finish = function(img) {
        if (done) return;
        done = true;
        resolve(img || null);
      };
      var timer = setTimeout(function() { finish(null); }, timeoutMs || 5500);
      var tryLoadImg = function(url, useCors) {
        return new Promise(function(res2) {
          var im = new Image();
          if (useCors) im.crossOrigin = "anonymous";
          im.referrerPolicy = "no-referrer";
          im.onload = function() { res2(im); };
          im.onerror = function() { res2(null); };
          im.src = url;
        });
      };
      if (src.indexOf("data:") === 0 || src.indexOf("blob:") === 0) {
        tryLoadImg(src, false).then(function(im) { clearTimeout(timer); finish(im); });
        return;
      }
      tryLoadImg(src, true).then(function(im) {
        if (im) { clearTimeout(timer); finish(im); return; }
        if (typeof fetch === "function") {
          fetch(src, { mode: "cors", credentials: "omit" }).then(function(r) {
            if (!r.ok) throw new Error("fetch_fail");
            return r.blob();
          }).then(function(blob) {
            var bUrl = URL.createObjectURL(blob);
            return tryLoadImg(bUrl, false).then(function(im2) {
              setTimeout(function() { try { URL.revokeObjectURL(bUrl); } catch (e) {} }, 2500);
              return im2;
            });
          }).then(function(im2) {
            clearTimeout(timer);
            finish(im2);
          }).catch(function() {
            clearTimeout(timer);
            finish(null);
          });
        } else {
          clearTimeout(timer);
          finish(null);
        }
      });
    });
  }

  function kcCoverRoundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Universal Smart Mukhda / Custom Cover-Quote Line Resolver (1, 2, or 3 balanced lines — NEVER bleeds into antara!)
  window.kcGetPoemPosterLines = function(poemOrText, customQuote) {
    var cq = "";
    var raw = "";
    if (poemOrText && typeof poemOrText === "object") {
      cq = (typeof customQuote === "string" && customQuote.trim()) ? customQuote : (poemOrText.coverQuote || "");
      raw = poemOrText.content || "";
    } else {
      cq = (typeof customQuote === "string") ? customQuote : "";
      raw = String(poemOrText || "");
    }
    var cleanLines = function(s) {
      return String(s || "")
        .replace(/[\u200B\uFEFF]/g, "")
        .replace(/\r\n/g, "\n").replace(/\r/g, "\n")
        .split("\n")
        .map(function(l) { return l.replace(/^[\s\u00A0]+|[\s\u00A0]+$/g, ""); })
        .filter(Boolean);
    };
    var customArr = cleanLines(cq);
    if (customArr.length) return customArr.slice(0, 3);

    var normRaw = String(raw || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
    if (!normRaw) return [];
    var blocks = normRaw.replace(/[\u200B\uFEFF]/g, "").split(/\n[ \t\u00A0]*\n+/);
    var firstBlock = cleanLines(blocks[0]);
    if (!firstBlock.length) return cleanLines(normRaw).slice(0, 2);
    // Respect exact stanza break before first blank line: 1 line -> 1, 2 -> 2, 3 -> 3, 4+ -> cap at 2 for clean balance
    return firstBlock.length <= 3 ? firstBlock : firstBlock.slice(0, 2);
  };

  window.kcCompositeRealPhotoCoverToDataUrl = function(poem) {
    if (!poem) return Promise.resolve("");
    var photoUrl = "";
    if (poem.customCover && poem.customCover.indexOf("data:image/svg+xml") !== 0) {
      photoUrl = poem.customCover;
    } else if (poem.isCustomUploadedCover && poem.bhavImage && poem.bhavImage.indexOf("data:image/svg+xml") !== 0) {
      photoUrl = poem.bhavImage;
    }
    if (!photoUrl) {
      var vis = (typeof window.kcGetRealVisualForPoem === "function") ? window.kcGetRealVisualForPoem(poem) : null;
      photoUrl = (vis && vis.url) ? vis.url : "";
    }
    if (!photoUrl) {
      var domPhoto = document.querySelector("#reader-body .kc-reader-real-cover-box img.reader-bhav-img");
      var domCandidate = domPhoto ? (domPhoto.getAttribute("data-kc-hd-src") || domPhoto.src || "") : "";
      if (domCandidate && domCandidate.indexOf("data:image/svg+xml") !== 0 && domCandidate.indexOf("data:image/gif") !== 0) photoUrl = domCandidate;
    }
    if (!photoUrl) return Promise.resolve("");

    var poetObj = (typeof window.getAllPoetObjects === "function")
      ? (window.getAllPoetObjects() || []).find(function(x) { return x && x.name === poem.poet; })
      : null;
    var poetPhotoUrl = (poetObj && poetObj.photo && poetObj.photo.indexOf("data:image/svg+xml") !== 0) ? poetObj.photo : "";

    return Promise.all([
      kcLoadCorsImageForCover(photoUrl, 15000),
      poetPhotoUrl ? kcLoadCorsImageForCover(poetPhotoUrl, 5000) : Promise.resolve(null)
    ]).then(function(res) {
      var bgImg = res[0];
      var ptImg = res[1];
      if (!bgImg || !bgImg.naturalWidth) return "";

      var W = 900, H = 1200;
      var cvs = document.createElement("canvas");
      cvs.width = W;
      cvs.height = H;
      var ctx = cvs.getContext("2d");

      // 1. Full-bleed photorealistic cover (aspect-fill crop matching on-screen cover!)
      var iw = bgImg.naturalWidth || W;
      var ih = bgImg.naturalHeight || H;
      var scale = Math.max(W / iw, H / ih);
      var dw = iw * scale;
      var dh = ih * scale;
      var dx = (W - dw) / 2;
      var dy = (H - dh) * 0.25;
      ctx.drawImage(bgImg, dx, dy, dw, dh);

      // 2. Smooth Cinematic Scrim
      var topGr = ctx.createLinearGradient(0, 0, 0, 210);
      topGr.addColorStop(0, "rgba(14, 5, 9, 0.56)");
      topGr.addColorStop(1, "rgba(14, 5, 9, 0)");
      ctx.fillStyle = topGr;
      ctx.fillRect(0, 0, W, 210);

      var botGr = ctx.createLinearGradient(0, H * 0.44, 0, H);
      botGr.addColorStop(0, "rgba(12, 4, 8, 0)");
      botGr.addColorStop(0.36, "rgba(12, 4, 8, 0.48)");
      botGr.addColorStop(0.68, "rgba(12, 4, 8, 0.84)");
      botGr.addColorStop(1, "rgba(10, 3, 6, 0.96)");
      ctx.fillStyle = botGr;
      ctx.fillRect(0, H * 0.44, W, H * 0.56);

      // 3. Subtle Golden Hairline Border
      ctx.strokeStyle = "rgba(247, 220, 139, 0.72)";
      ctx.lineWidth = 4;
      kcCoverRoundRect(ctx, 20, 20, W - 40, H - 40, 28);
      ctx.stroke();

      // 4. Top-Center Clean Brand Crest
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(16, 5, 9, 0.62)";
      kcCoverRoundRect(ctx, W / 2 - 124, 42, 248, 44, 22);
      ctx.fill();
      ctx.strokeStyle = "rgba(247, 220, 139, 0.7)";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.font = "700 22px 'Yatra One', 'Noto Serif Devanagari', serif";
      ctx.fillText("✦ काव्य चौपाल ✦", W / 2, 65);

      // 5 & 6. Smart Mukhda / Custom Quote Lines (1, 2, or 3 balanced lines) + Dynamically Positioned Title
      var pLines = window.kcGetPoemPosterLines(poem).map(function(ln) {
        return ln.length > 46 ? (ln.slice(0, 44) + "…") : ln;
      });
      var lCnt = pLines.length;
      var qBoxH = lCnt >= 3 ? 144 : (lCnt === 2 ? 114 : (lCnt === 1 ? 74 : 0));
      var qBoxX = 52, qBoxW = W - 104;
      var qBoxY = qBoxH ? (H - 114 - qBoxH) : (H - 122);
      var ruleY = qBoxY - 24;
      var titleY = ruleY - 40;

      var titleTxt = String(poem.title || "काव्य रचना").trim();
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.88)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = "#FFFDF7";
      var tSize = titleTxt.length > 26 ? 38 : (titleTxt.length > 18 ? 44 : 50);
      ctx.font = "700 " + tSize + "px 'Yatra One', 'Rozha One', 'Noto Serif Devanagari', serif";
      ctx.fillText(titleTxt.slice(0, 38), W / 2, titleY, W - 96);
      ctx.restore();

      var ruleG = ctx.createLinearGradient(W / 2 - 140, 0, W / 2 + 140, 0);
      ruleG.addColorStop(0, "rgba(247,220,139,0)");
      ruleG.addColorStop(0.5, "#F7DC8B");
      ruleG.addColorStop(1, "rgba(247,220,139,0)");
      ctx.strokeStyle = ruleG;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 140, ruleY);
      ctx.lineTo(W / 2 + 140, ruleY);
      ctx.stroke();

      if (lCnt > 0) {
        ctx.fillStyle = "rgba(18, 6, 10, 0.72)";
        kcCoverRoundRect(ctx, qBoxX, qBoxY, qBoxW, qBoxH, 20);
        ctx.fill();
        ctx.strokeStyle = "rgba(247, 220, 139, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "#FFF8E7";
        ctx.textAlign = "center";
        var maxLnLen = pLines.reduce(function(mx, s) { return Math.max(mx, s.length); }, 0);
        var qFontPx = (lCnt >= 3) ? (maxLnLen > 34 ? 22 : 25) : (maxLnLen > 34 ? 24 : 28);
        ctx.font = "600 " + qFontPx + "px 'Tiro Devanagari Hindi', 'Noto Serif Devanagari', serif";
        var maxTW = qBoxW - 36;
        if (lCnt === 1) {
          ctx.fillText("“" + pLines[0] + "”", W / 2, qBoxY + qBoxH / 2 + 1, maxTW);
        } else if (lCnt === 2) {
          ctx.fillText("“" + pLines[0], W / 2, qBoxY + 38, maxTW);
          ctx.fillText(pLines[1] + "”", W / 2, qBoxY + 78, maxTW);
        } else {
          ctx.fillText("“" + pLines[0], W / 2, qBoxY + 34, maxTW);
          ctx.fillText(pLines[1], W / 2, qBoxY + 72, maxTW);
          ctx.fillText(pLines[2] + "”", W / 2, qBoxY + 110, maxTW);
        }
      }

      // 7. Bottom-Center Poet Portrait Pill
      var poetName = String(poem.poet || "काव्य चौपाल").trim();
      ctx.font = "700 25px 'Noto Sans Devanagari', sans-serif";
      var nameW = ctx.measureText(poetName).width;
      var pillW = Math.min(W - 120, Math.max(240, nameW + 106));
      var pillH = 62;
      var pillX = (W - pillW) / 2;
      var pillY = H - 98;

      ctx.fillStyle = "rgba(16, 5, 9, 0.88)";
      kcCoverRoundRect(ctx, pillX, pillY, pillW, pillH, 31);
      ctx.fill();
      ctx.strokeStyle = "#F7DC8B";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      var avCx = pillX + 34, avCy = pillY + pillH / 2, avR = 23;
      if (ptImg && ptImg.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
        ctx.clip();
        var ps = Math.max((avR * 2) / ptImg.naturalWidth, (avR * 2) / ptImg.naturalHeight);
        var pw = ptImg.naturalWidth * ps, ph = ptImg.naturalHeight * ps;
        ctx.drawImage(ptImg, avCx - pw / 2, avCy - ph / 2, pw, ph);
        ctx.restore();
      } else {
        ctx.fillStyle = "#7B1620";
        ctx.beginPath();
        ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FEF08A";
        ctx.font = "700 22px 'Yatra One', serif";
        ctx.textAlign = "center";
        ctx.fillText(poetName.charAt(0) || "क", avCx, avCy + 2);
      }
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.textAlign = "left";
      ctx.font = "700 25px 'Noto Sans Devanagari', sans-serif";
      ctx.fillText(poetName.slice(0, 28), pillX + 70, pillY + pillH / 2 + 1, Math.max(120, pillW - 86));

      try {
        return cvs.toDataURL("image/jpeg", 0.94);
      } catch (e) {
        return "";
      }
    }).catch(function() { return ""; });
  };

  window.kcDownloadPoemCoverById = function(poemId) {
    var p = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    if (!p) { if (typeof showToast === "function") showToast("⚠️ रचना उपलब्ध नहीं है"); return; }
    if (typeof showToast === "function") showToast("🎨 HD सिनेमाई भाव-चित्र तैयार हो रहा है…");
    var fname = "kavya-cover-" + String(poemId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "_") + ".jpg";
    var ttl = (p.title ? (p.title + " — काव्य कवर") : "काव्य चौपाल कवर");
    var sub = p.poet ? ("✒️ " + p.poet) : "काव्य चौपाल";

    window.kcCompositeRealPhotoCoverToDataUrl(p).then(function(hdDataUrl) {
      if (hdDataUrl) {
        if (typeof window.kcDownloadImageDataUrl === "function") {
          window.kcDownloadImageDataUrl(hdDataUrl, fname, ttl, sub);
        }
        return;
      }
      var coverUrl = (typeof window.kcGetCachedAiBhavForPoem === "function" ? window.kcGetCachedAiBhavForPoem(p) : "") || p.customCover || p.aiBhavImage || p.bhavImage || "";
      if ((!coverUrl || coverUrl.indexOf("data:image/svg+xml") === 0) && typeof window.kcGetOrCreatePoemCover === "function") {
        try { coverUrl = window.kcGetOrCreatePoemCover(p, true) || coverUrl; } catch (e) {}
      }
      if (!coverUrl) { if (typeof showToast === "function") showToast("⚠️ कवर चित्र उपलब्ध नहीं है"); return; }
      window.kcResolveImageToDataUrl(coverUrl).then(function(dUrl) {
        if (dUrl && typeof window.kcDownloadImageDataUrl === "function") {
          window.kcDownloadImageDataUrl(dUrl, fname, ttl, sub);
        } else if (coverUrl.indexOf("http") === 0) {
          window.open(coverUrl, "_blank", "noopener");
        } else if (typeof showToast === "function") {
          showToast("⚠️ कवर डाउनलोड नहीं हो सका — कृपया पुनः प्रयास करें");
        }
      }).catch(function() { if (typeof showToast === "function") showToast("⚠️ कवर डाउनलोड में नेटवर्क त्रुटि"); });
    }).catch(function() { if (typeof showToast === "function") showToast("⚠️ HD कवर तैयार करने में त्रुटि"); });
  };

  window.kcSharePoemCoverById = function(poemId) {
    var p = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    if (!p) { if (typeof showToast === "function") showToast("⚠️ शेयर करने हेतु रचना तैयार नहीं है"); return; }
    if (typeof showToast === "function") showToast("📲 HD सिनेमाई भाव-चित्र साझा हेतु तैयार हो रहा है…");
    var appLnk = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("poem", poemId, { t: p.title || "", sub: p.poet || "" }) : ((typeof window.kcGetAppShareUrl === "function") ? window.kcGetAppShareUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open");
    var shareTxt = "*" + (p.title || "काव्य रचना") + "* — " + (p.poet || "काव्य चौपाल") + "\n🪔 काव्य चौपाल ऐप पर पढ़ें व जुड़ें:\n" + appLnk;
    var fname = "kavya-cover-" + String(poemId || Date.now()).replace(/[^a-zA-Z0-9_-]/g, "_") + ".jpg";

    window.kcCompositeRealPhotoCoverToDataUrl(p).then(function(hdDataUrl) {
      if (hdDataUrl && typeof window.kcShareImageCardWithText === "function") {
        window.kcShareImageCardWithText(hdDataUrl, fname, p.title || "काव्य चौपाल", shareTxt);
        return;
      }
      var coverUrl = (typeof window.kcGetCachedAiBhavForPoem === "function" ? window.kcGetCachedAiBhavForPoem(p) : "") || p.customCover || p.aiBhavImage || p.bhavImage || "";
      if ((!coverUrl || coverUrl.indexOf("data:image/svg+xml") === 0) && typeof window.kcGetOrCreatePoemCover === "function") {
        try { coverUrl = window.kcGetOrCreatePoemCover(p, true) || coverUrl; } catch (e) {}
      }
      if (!coverUrl) { if (typeof showToast === "function") showToast("⚠️ शेयर करने हेतु कवर तैयार नहीं है"); return; }
      window.kcResolveImageToDataUrl(coverUrl).then(function(dUrl) {
        if (dUrl && typeof window.kcShareImageCardWithText === "function") {
          window.kcShareImageCardWithText(dUrl, fname, p.title || "काव्य चौपाल", shareTxt);
        } else if (typeof showToast === "function") {
          showToast("⚠️ शेयर कार्ड तैयार नहीं हो सका — कृपया पुनः प्रयास करें");
        }
      }).catch(function() { if (typeof showToast === "function") showToast("⚠️ शेयर करने में नेटवर्क त्रुटि"); });
    }).catch(function() { if (typeof showToast === "function") showToast("⚠️ HD शेयर कार्ड तैयार करने में त्रुटि"); });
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
      var tokR2P = (window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function")
        ? auth.currentUser.getIdToken(false).catch(function() { return ""; })
        : Promise.resolve("");
      return tokR2P.then(function(idTokR2) {
        return new Promise(function(resolve, reject) {
          var ep = cfg.workerUrl + "/media/upload?folder=" + encodeURIComponent(safeFolder) + "&name=" + encodeURIComponent(safeFile);
          var xhr = new XMLHttpRequest();
          xhr.open("POST", ep, true);
          xhr.timeout = 180000;
          if (idTokR2) xhr.setRequestHeader("Authorization", "Bearer " + idTokR2);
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
    if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) {
      if (typeof showToast === "function") showToast("🔒 यह कार्य केवल सत्यापित एडमिन के लिए अनुमत है");
      return;
    }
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
    if (!window.__kcPurgeConfirmed && typeof window.kcConfirmAction === "function") { window.kcConfirmAction("🧹 क्लाउड स्टोरेज सफ़ाई", targets.length + " रचनाओं से भारी ऑटो-जनरेटेड कवर कॉपी हटाकर Firestore स्टोरेज खाली करें? (कविताएँ व कवर स्क्रीन पर पहले जैसे ही दिखते रहेंगे!)", "✅ हाँ, साफ़ करें", function() { window.__kcPurgeConfirmed = true; try { window.kcReclaimFirestoreBloat(); } finally { window.__kcPurgeConfirmed = false; } }); return; }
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

  // [v166 ZERO-BLACK-FLASH SYNC]: Sync ancestor _kcLastActualHtml after lazy-img hydration so renderAll() NEVER wipes loaded cards back to blank!
  var _kcSyncCacheSet = [];
  var _kcSyncCacheRaf = null;
  window.kcSyncHtmlCacheForNode = function(node) {
    try {
      var cur = node;
      while (cur && cur.nodeType === 1) {
        if (cur._kcLastActualHtml !== undefined) {
          if (_kcSyncCacheSet.indexOf(cur) === -1) _kcSyncCacheSet.push(cur);
          break;
        }
        cur = cur.parentNode;
      }
      if (_kcSyncCacheSet.length && !_kcSyncCacheRaf) {
        _kcSyncCacheRaf = setTimeout(function() {
          _kcSyncCacheRaf = null;
          var list = _kcSyncCacheSet.slice();
          _kcSyncCacheSet.length = 0;
          for (var i = 0; i < list.length; i++) {
            try { if (list[i] && list[i].isConnected) list[i]._kcLastActualHtml = list[i].innerHTML; } catch (eSc) {}
          }
        }, 45);
      }
    } catch (eSn) {}
  };

  // Zero-blink DOM writer that ALSO preserves exact scrollLeft of all horizontal rails inside `el`!
  window.kcSetHtmlIfChanged = function(el, htmlStr) {
    if (!el) return false;
    var str = String(htmlStr || "");
    var sig = window.kcFastHash(str);
    if (el.getAttribute("data-kc-sig") === sig && el._kcLastActualHtml === el.innerHTML && el.childNodes.length > 0) {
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
    el._kcLastActualHtml = el.innerHTML;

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

  window.kcTrackTimeout = function(fn, ms) { return (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.trackTimeout === "function") ? window.KC_LIFECYCLE.trackTimeout(fn, ms) : setTimeout(fn, ms); };
  window.kcTrackInterval = function(fn, ms) { return (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.trackInterval === "function") ? window.KC_LIFECYCLE.trackInterval(fn, ms) : setInterval(fn, ms); };
  window.kcUntrackTimer = function(id) { if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.untrackTimer === "function") window.KC_LIFECYCLE.untrackTimer(id); };

  // [v201 SAFE APP-OWNED TEARDOWN]: Clears ONLY app-tracked timers & unsubs — NEVER kills Firebase Auth / Firestore internal timers!
  window.kcTeardownBeforeOtaSwap = function() {
    try {
      if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.clearAppTimers === "function") window.KC_LIFECYCLE.clearAppTimers();
    } catch (e) {}
    try {
      if (typeof window.kcFlushBatchedAnalyticsNow === "function") window.kcFlushBatchedAnalyticsNow();
      if (typeof window.kcScheduleSocialLiveDetach === "function") window.kcScheduleSocialLiveDetach();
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


  // [v62 Universal Smart Hindi + Hinglish/Roman Search Engine]
  // Fixes Unicode NFC precomposed nukta (U+0958-U+095F), Panchamakshar<->Anusvara, श्रृ<->शृ,
  // Chandrabindu<->Anusvara, ZWJ/ZWNJ, multi-word queries AND Roman/Hinglish typing (e.g. "rahul", "ghazal", "doha")!
  window.kcNormSearchHi = function(s) {
    var out = String(s || "");
    try { if (out.normalize) out = out.normalize("NFC"); } catch (e) {}
    return out
      .replace(/[\u200B-\u200F\uFEFF\u00AD]/g, "")
      .replace(/\u0958/g, "क").replace(/\u0959/g, "ख").replace(/\u095A/g, "ग")
      .replace(/\u095B/g, "ज").replace(/\u095C/g, "ड").replace(/\u095D/g, "ढ")
      .replace(/\u095E/g, "फ").replace(/\u095F/g, "य")
      .replace(/\u093C/g, "")
      .replace(/श्रृ/g, "शृ")
      .replace(/ङ्(?=[कखगघ])/g, "ं").replace(/ञ्(?=[चछजझ])/g, "ं")
      .replace(/ण्(?=[टठडढ])/g, "ं").replace(/न्(?=[तथदध])/g, "ं")
      .replace(/म्(?=[पफबभ])/g, "ं")
      .replace(/\u0901/g, "\u0902")
      .replace(/[\u00A0\s]+/g, " ")
      .replace(/[‘’'"“”.,।॥,:;|\/\\\-–—_()\[\]{}!?~^*]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  };

  var _KC_DEVA_CON = {
    "क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n",
    "ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n",
    "प":"p","फ":"f","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h"
  };
  var _KC_DEVA_VOW = {
    "अ":"a","आ":"a","इ":"i","ई":"i","उ":"u","ऊ":"u","ऋ":"ri","ए":"e","ऐ":"ai","ओ":"o","औ":"au"
  };
  var _KC_DEVA_MAT = {
    "ा":"a","ि":"i","ी":"i","ु":"u","ू":"u","ृ":"ri","े":"e","ै":"ai","ो":"o","ौ":"au"
  };
  window.kcDevaToRoman = function(normStr) {
    var s = String(normStr || "");
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (_KC_DEVA_CON[ch]) {
        out += _KC_DEVA_CON[ch];
        var nx = s.charAt(i + 1);
        if (nx === "्") { i++; }
        else if (_KC_DEVA_MAT[nx]) { out += _KC_DEVA_MAT[nx]; i++; }
        else if (nx && nx !== " " && nx !== "ं" && nx !== "ः") { out += "a"; }
      } else if (_KC_DEVA_VOW[ch]) {
        out += _KC_DEVA_VOW[ch];
      } else if (ch === "ं") {
        out += "n";
      } else if (ch === "ः") {
        out += "h";
      } else {
        out += ch;
      }
    }
    return out;
  };
  function kcFoldPhoneticLatin(str) {
    return String(str || "").toLowerCase()
      .replace(/lucknow/g, "lakhno").replace(/ck/g, "k").replace(/c(?!h)/g, "k").replace(/ow/g, "o").replace(/au/g, "o")
      .replace(/aa/g, "a").replace(/ee/g, "i").replace(/oo/g, "u")
      .replace(/ph/g, "f").replace(/gh/g, "g").replace(/kh/g, "k")
      .replace(/sh/g, "s").replace(/chh/g, "ch").replace(/bh/g, "b")
      .replace(/dh/g, "d").replace(/th/g, "t").replace(/jh/g, "j")
      .replace(/w/g, "v").replace(/z/g, "j").replace(/q/g, "k")
      .replace(/m(?=[bpvf])/g, "n")
      .replace(/(.)\1+/g, "$1");
  }
  function kcStripMedialSchwa(str) {
    return String(str || "").replace(/([bcdfghjklmnpqrstvwxyz])a(?=[bcdfghjklmnpqrstvwxyz])/g, "$1");
  }

  window.kcSmartHindiMatch = function(haystack, query) {
    var qNorm = window.kcNormSearchHi(query);
    if (!qNorm) return true;
    var hNorm = window.kcNormSearchHi(haystack);
    if (!hNorm) return false;
    if (hNorm.indexOf(qNorm) !== -1) return true;
    var words = qNorm.split(" ").filter(Boolean);
    if (words.length > 1) {
      var allHit = true;
      for (var i = 0; i < words.length; i++) {
        if (hNorm.indexOf(words[i]) === -1) { allHit = false; break; }
      }
      if (allHit) return true;
    }
    // Hinglish / Romanized Hindi smart fallback (handles medial schwa deletion: "chandni", "ghazal", "lucknow", "rahul smit"!)
    if (/^[a-z0-9\s]+$/.test(qNorm) && /[ऀ-ॿ]/.test(hNorm)) {
      var hRom = kcFoldPhoneticLatin(window.kcDevaToRoman(hNorm));
      var qFold = kcFoldPhoneticLatin(qNorm);
      var hSkel = kcStripMedialSchwa(hRom);
      var qSkel = kcStripMedialSchwa(qFold);
      if (hRom.indexOf(qFold) !== -1 || (qSkel.length >= 3 && hSkel.indexOf(qSkel) !== -1)) return true;
      var qws = qFold.split(" ").filter(Boolean);
      if (qws.length > 1) {
        var allR = true;
        for (var j = 0; j < qws.length; j++) {
          var qw = qws[j], qwsK = kcStripMedialSchwa(qw);
          if (hRom.indexOf(qw) === -1 && !(qwsK.length >= 3 && hSkel.indexOf(qwsK) !== -1)) { allR = false; break; }
        }
        if (allR) return true;
      }
    }
    return false;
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
      var covSig = String(x.customCover || x.aiBhavImage || (typeof x.bhavImage === "string" && x.bhavImage.indexOf("http") === 0 ? x.bhavImage : "") || "").slice(-28) + ":" + String(x.thumbCover || "").slice(-18);
      // [v25.13] Exclude `views` from structural fingerprint so live view increments NEVER rebuild DOM or reset horizontal rails!
      // [v1.0.2] Include cover URL suffix so server-saved permanent covers ALWAYS hydrate immediately!
      parts.push(
        (x.id || "") + "|" +
        (x.updatedAt || x.createdAt || x.lastActiveAt || x.submittedAt || 0) + "|" +
        (x.name || x.title || "").slice(0, 18) + "|" +
        (x.ownerEmail || x.email || "").slice(0, 20) + "|" +
        phLen + "|" + covSig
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

  // [v299 ZERO-LEGACY-GOOGLE-SHARE]: Rejects old Drive/Sites/Docs/Forms/GitHub/WordPress/WebApp URLs so EVERY share routes through smart App/Play Store gateway!
  window.kcIsDeadLegacyShareUrl = function(u) {
    var s = String(u || "").trim().toLowerCase();
    if (!s) return true;
    return s.indexOf("kavya-chaupal.web.app") !== -1 || s.indexOf("kavya-chaupal.firebaseapp.com") !== -1
      || /(?:drive|docs|sites)\.google\.com|forms\.gle|goo\.gl|github\.io|github\.com|wordpress\.com|blogspot\.com/i.test(s)
      || /localhost|127\.0\.0\.1|^file:|^capacitor:/i.test(s);
  };

  window.kcBuildDeepLink = function(type, id, meta) {
    var base = window.KC_DEEP_LINK_BASE;
    try {
      var custom = (window.state && state.settings && state.settings.appShareUrl) ? String(state.settings.appShareUrl).trim() : "";
      if (custom && custom.indexOf("https://") === 0 && !window.kcIsDeadLegacyShareUrl(custom) && custom.indexOf("play.google.com") === -1 && (custom.indexOf("workers.dev") !== -1 || custom.indexOf("/open") !== -1)) {
        base = custom.replace(/\/+$/, "");
        if (base.indexOf("/open") === -1 && base.indexOf("?") === -1) base = base + "/open";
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


/* ==================== v1.0.0 ROCK-SOLID IN-APP CONFIRM MODAL (WORKS 100% ON ANDROID WEBVIEW) ==================== */
window.kcConfirmAction = function(title, message, confirmLabel, onConfirm) {
  var old = document.getElementById("kc-inapp-confirm-modal");
  if (old) old.remove();
  var escFn = window.kcEsc;
  var ov = document.createElement("div");
  ov.id = "kc-inapp-confirm-modal";
  ov.className = "modal-overlay open";
  ov.style.zIndex = "999998";
  ov.innerHTML =
    "<div class=\"modal-sheet\" style=\"max-width:420px;\">" +
      "<div class=\"modal-head\">" +
        "<h3 class=\"modal-title\">" + escFn(title || "पुष्टि करें") + "</h3>" +
        "<button type=\"button\" class=\"close-btn\" data-kc-cfm-no=\"1\">✕</button>" +
      "</div>" +
      "<div class=\"modal-body\" style=\"text-align:left;\">" +
        "<div style=\"font-size:14px; line-height:1.68; color:var(--text); white-space:pre-line; margin-bottom:16px;\">" + escFn(message || "क्या आप यह कार्य करना चाहते हैं?") + "</div>" +
        "<div style=\"display:flex; gap:9px; justify-content:flex-end; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:9px 15px;\" data-kc-cfm-no=\"1\">रद्द करें</button>" +
          "<button type=\"button\" class=\"action-btn danger\" style=\"padding:9px 16px; background:#DC2626; color:#FFF; border-color:#FCA5A5;\" data-kc-cfm-yes=\"1\">" + escFn(confirmLabel || "🗑️ हाँ, हटाएँ") + "</button>" +
        "</div>" +
      "</div>" +
    "</div>";
  ov.addEventListener("click", function(ev) { if (ev.target === ov) ov.remove(); });
  ov.querySelectorAll("[data-kc-cfm-no]").forEach(function(b) {
    b.addEventListener("click", function() { ov.remove(); });
  });
  var yesBtn = ov.querySelector("[data-kc-cfm-yes]");
  if (yesBtn) {
    yesBtn.addEventListener("click", function() {
      ov.remove();
      try { if (typeof onConfirm === "function") onConfirm(); } catch (e) {}
    });
  }
  document.body.appendChild(ov);
};

// [v122 MASTER ARCH — LIVE SYSTEM HEALTH & QUOTA VISIBILITY]
window.__KC_SYSTEM_HEALTH__ = window.__KC_SYSTEM_HEALTH__ || {
  firestoreOk: true,
  firestoreErr: "",
  firestoreErrAt: 0,
  firestoreQuotaHit: false,
  workerOk: true,
  workerErrAt: 0
};
window.kcReportCloudHealth = function(layer, ok, errCode) {
  try {
    var h = window.__KC_SYSTEM_HEALTH__;
    if (layer === "firestore") {
      if (ok) {
        h.firestoreOk = true;
        h.firestoreErr = "";
        h.firestoreQuotaHit = false;
      } else {
        var c = String(errCode || "error").toLowerCase();
        h.firestoreOk = false;
        h.firestoreErr = c;
        h.firestoreErrAt = Date.now();
        if (c.indexOf("resource-exhausted") !== -1 || c.indexOf("429") !== -1) h.firestoreQuotaHit = true;
      }
    } else if (layer === "worker") {
      h.workerOk = !!ok;
      if (!ok) h.workerErrAt = Date.now();
    }
  } catch (e) {}
};
