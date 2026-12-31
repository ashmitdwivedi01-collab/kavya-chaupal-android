/* KAVYA CHAUPAL v1.0.0 — MODULE JS 11: UNIFIED AUTH/OTA/APK UPDATER, ADMIN DESIGNATION BARS, BACK SHIELD & 60FPS RENDER COORDINATOR */
(function() {
  if (window.__KC_UNIFIED_V1682__) return;
  window.__KC_UNIFIED_V1682__ = true;

  window.KC_APP_VERSION = window.KC_APP_VERSION || "1.0.0";
  window.KC_BUILD_EPOCH = window.KC_BUILD_EPOCH || 1801400000000;
  window.KC_REQUIRED_NATIVE_REV = window.KC_REQUIRED_NATIVE_REV || 100;
  window.KC_APK_RELEASE_URL = "https://github.com/ashmitdwivedi01-collab/kavya-chaupal-android/releases/download/latest-apk/KavyaChaupal-latest.apk";

  var OFFICIAL_LOGO_URI = (typeof DEFAULT_SETTINGS !== "undefined" && DEFAULT_SETTINGS.logo) ? DEFAULT_SETTINGS.logo : "";
  var NOTIF_GRANT_KEY = "kc_native_notif_granted_v1";
  var OTA_DB_NAME = "kc_ota_store_db_v1";
  var OTA_STORE_NAME = "bundles";
  var _notifSeq = 3000;
  var _lastCallAlertId = "";
  var _pendingRemoteUpdate = null;

  // ==================== 0. INDEXEDDB PERSISTENT FORWARD-ONLY OTA ENGINE ====================
  function openOtaDb() {
    return new Promise(function(resolve, reject) {
      if (!window.indexedDB) { reject(new Error("no_idb")); return; }
      var req = indexedDB.open(OTA_DB_NAME, 1);
      req.onupgradeneeded = function(ev) {
        var idb = ev.target.result;
        if (!idb.objectStoreNames.contains(OTA_STORE_NAME)) {
          idb.createObjectStore(OTA_STORE_NAME);
        }
      };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error); };
    });
  }

  function saveOtaBundleToIdb(htmlStr, epochNum, verStr) {
    return openOtaDb().then(function(idb) {
      return new Promise(function(resolve, reject) {
        var tx = idb.transaction(OTA_STORE_NAME, "readwrite");
        tx.objectStore(OTA_STORE_NAME).put({
          html: htmlStr,
          epoch: epochNum,
          version: verStr || "",
          savedAt: Date.now()
        }, "latest");
        tx.oncomplete = function() {
          try {
            localStorage.setItem("kc_applied_bundle_epoch", String(epochNum));
            localStorage.setItem("kc_applied_bundle_ver", String(verStr || ""));
          } catch (e) {}
          resolve(true);
        };
        tx.onerror = function() { reject(tx.error); };
      });
    });
  }

  function loadOtaBundleFromIdb() {
    return openOtaDb().then(function(idb) {
      return new Promise(function(resolve) {
        var tx = idb.transaction(OTA_STORE_NAME, "readonly");
        var req = tx.objectStore(OTA_STORE_NAME).get("latest");
        req.onsuccess = function() { resolve(req.result || null); };
        req.onerror = function() { resolve(null); };
      });
    }).catch(function() { return null; });
  }

  try {
    localStorage.removeItem("kc_applied_bundle_html");
    localStorage.removeItem("kc_ready_update_html");
    localStorage.removeItem("kc_live_bundle_v2");
    localStorage.removeItem("kc_live_bundle_html_v1");
    localStorage.removeItem("kc_live_bundle_ver_v1");
    // [v189 PLAY STORE BOOT OTA GUARD]: Never execute OTA document.write() on Play Store builds!
    var savedEpochFlag = parseInt(window.kcSafeGetLS("kc_applied_bundle_epoch", "0"), 10);
    if (!window.KC_PLAY_STORE_BUILD && savedEpochFlag > window.KC_BUILD_EPOCH && !window.__KC_OTA_BOOTED__) {
      loadOtaBundleFromIdb().then(function(rec) {
        if (rec && rec.epoch > window.KC_BUILD_EPOCH && rec.html && rec.html.length > 300000 && rec.html.indexOf("<!DOCTYPE html>") !== -1 && rec.html.indexOf("KC_BUILD_EPOCH") !== -1 && rec.html.toLowerCase().indexOf("</html>") !== -1) {
          kcSwapLiveOtaHtml(rec.html);
        }
      });
    }
  } catch (e) {}

  function kcSwapLiveOtaHtml(htmlStr) {
    try { Object.keys(window).forEach(function(k) { if (k.indexOf("__KC_") === 0 && k !== "__KC_OTA_BOOTED__") { try { delete window[k]; } catch (e) { window[k] = false; } } }); } catch (e) {}
    if (typeof window.kcTeardownBeforeOtaSwap === "function") window.kcTeardownBeforeOtaSwap();
    window.__KC_OTA_BOOTED__ = true;
    document.open();
    document.write(htmlStr);
    document.close();
  }

  function isCapNative() {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }

  function normEm(v) {
    return String(v || "").trim().toLowerCase();
  }

  function isUsableMemberPhoto(p) {
    if (!p || typeof p !== "string") return false;
    var s = p.trim();
    if (!s) return false;
    if (typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(s)) return false;
    if (typeof window.kcIsAppLogoOrEmpty === "function" && window.kcIsAppLogoOrEmpty(s)) return false;
    if (OFFICIAL_LOGO_URI && s.length === OFFICIAL_LOGO_URI.length && s === OFFICIAL_LOGO_URI) return false;
    return true;
  }

  function getActiveEmail() {
    try {
      if (window.firebase && firebase.auth) {
        var fu = firebase.auth().currentUser;
        if (fu && fu.email) return normEm(fu.email);
      }
    } catch (e) {}
    try {
      if (window.state && state.currentUser && state.currentUser.email && state.currentUser.firebaseVerified) {
        return normEm(state.currentUser.email);
      }
    } catch (e) {}
    return "";
  }

  // Purge any legacy unverified passwordless localStorage session immediately for security
  try { localStorage.removeItem("kc_inapp_user_session"); } catch (e) {}

  // ==================== 1. COMPLETE MULTI-STAGE EMAIL -> PROFILE & PHOTO SYNC ====================
  var FOUNDER_EMAILS = ["ashmitdwivedi01@gmail.com"];

  function isFounderAliasEmail(em) {
    var norm = normEm(em);
    if (!norm) return false;
    if (FOUNDER_EMAILS.indexOf(norm) !== -1) return true;
    if (window.state && state.settings && normEm(state.settings.adminEmail) === norm) return true;
    return false;
  }

  function recordMatchesEmail(rec, em) {
    if (!rec || !em) return false;
    var cands = [rec.ownerEmail, rec.email, rec.userEmail, rec.contactEmail, rec.gmail, rec.loginEmail];
    for (var i = 0; i < cands.length; i++) {
      if (normEm(cands[i]) === em) return true;
    }
    if (Array.isArray(rec.linkedEmails)) {
      for (var j = 0; j < rec.linkedEmails.length; j++) {
        if (normEm(rec.linkedEmails[j]) === em) return true;
      }
    }
    return false;
  }

  function normNameKey(n) {
    return String(n || "").toLowerCase().replace(/['"’‘।.,\-_\(\)\[\]]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function findFounderAdminRecord() {
    if (!window.state || !Array.isArray(state.admins)) return null;
    return state.admins.find(function(a) {
      if (!a) return false;
      if (a.id === "admin_rahul") return true;
      for (var i = 0; i < FOUNDER_EMAILS.length; i++) {
        if (recordMatchesEmail(a, FOUNDER_EMAILS[i])) return true;
      }
      var des = String(a.designation || "");
      var nm = String(a.name || "");
      return /संस्थापक/.test(des) || (nm.indexOf("राहुल") !== -1 && nm.indexOf("द्विवेदी") !== -1);
    }) || null;
  }

  function findFounderPoetRecord() {
    if (!window.state || !Array.isArray(state.poets)) return null;
    var fAdm = findFounderAdminRecord();
    if (fAdm && typeof window.getLinkedPoetForAdmin === "function") {
      var lpt = window.getLinkedPoetForAdmin(fAdm);
      if (lpt) return lpt;
    }
    return state.poets.find(function(pt) {
      if (!pt) return false;
      if (pt.id === "poet_rahul") return true;
      for (var i = 0; i < FOUNDER_EMAILS.length; i++) {
        if (recordMatchesEmail(pt, FOUNDER_EMAILS[i])) return true;
      }
      var nm = String(pt.name || "");
      return (nm.indexOf("राहुल") !== -1 && nm.indexOf("द्विवेदी") !== -1);
    }) || null;
  }

  // Smart multi-stage poet lookup: Exact Email -> Linked Admin -> Founder Alias -> Safe Unclaimed Name Match
  window.getPoetByEmail = function(email, fallbackName) {
    var em = normEm(email);
    if (!em || !window.state || !Array.isArray(state.poets)) return null;

    // 1. [v168 RICHEST MERGED PROFILE]: Pick the richest matching poet (never an empty duplicate!) & merge any linked duplicate/admin details!
    var directMatches = state.poets.filter(function(pt) { return recordMatchesEmail(pt, em); });
    if (directMatches.length) {
      if (directMatches.length > 1) {
        directMatches.sort(function(a, b) {
          var uA = Number(a.updatedAt || 0), uB = Number(b.updatedAt || 0);
          if (uA !== uB) return uB - uA;
          var sFn = window.kcProfileRichnessScore;
          return sFn ? (sFn(b) - sFn(a)) : 0;
        });
      }
      var bestPt = directMatches[0];
      if (typeof window.kcMergePoetProfileData === "function") {
        for (var di = 1; di < directMatches.length; di++) {
          bestPt = window.kcMergePoetProfileData(bestPt, directMatches[di]);
        }
        var lAdmE = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(bestPt) : null;
        if (lAdmE) bestPt = window.kcMergePoetProfileData(bestPt, lAdmE);
      }
      return bestPt;
    }

    // 2. Match via Admin record linked to this email (admin.linkedPoetId / name link)
    if (Array.isArray(state.admins)) {
      var directAdm = state.admins.find(function(a) { return recordMatchesEmail(a, em); });
      if (directAdm) {
        if (directAdm.linkedPoetId) {
          var byId = state.poets.find(function(pt) { return pt && pt.id === directAdm.linkedPoetId; });
          if (byId) return byId;
        }
        if (typeof window.getLinkedPoetForAdmin === "function") {
          var byAdmLink = window.getLinkedPoetForAdmin(directAdm);
          if (byAdmLink) return byAdmLink;
        }
      }
    }

    // 3. Founder / Primary Admin email alias (links ashmitdwivedi01@gmail.com to Founder poet profile)
    if (isFounderAliasEmail(em)) {
      var fPt = findFounderPoetRecord();
      if (fPt) return fPt;
    }

    // Strict Security: NEVER auto-match an unclaimed poet profile by display name!
    return null;
  };

  window.getAdminByEmail = function(email, fallbackName) {
    var em = normEm(email);
    if (!em || !window.state || !Array.isArray(state.admins)) return null;

    var direct = state.admins.find(function(a) { return recordMatchesEmail(a, em); });
    if (direct) return direct;

    // Match via linked Poet record
    if (Array.isArray(state.poets)) {
      var pt = state.poets.find(function(x) { return recordMatchesEmail(x, em); });
      if (pt && typeof window.getLinkedAdminForPoet === "function") {
        var linkedAdm = window.getLinkedAdminForPoet(pt);
        if (linkedAdm) return linkedAdm;
      }
    }

    if (isFounderAliasEmail(em)) {
      var fAdm = findFounderAdminRecord();
      if (fAdm) return fAdm;
    }

    // Strict Security: NEVER auto-match an admin profile by display name!
    return null;
  };

  // Expose 1-tap profile claimer for My Corner (lets a user bind their email to their own unclaimed poet profile in 1 click)

  window.kcQuickUploadMyPortrait = function(input) {
    var f = input && input.files && input.files[0];
    if (!f || !window.state || !state.currentUser || !state.currentUser.email) return;
    var em = String(state.currentUser.email || "").toLowerCase().trim();
    var reader = new FileReader();
    reader.onload = function(ev) {
      var img = new Image();
      img.onload = function() {
        var maxSide = 360;
        var w = img.width, h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w > h) { h = Math.round(h * maxSide / w); w = maxSide; }
          else { w = Math.round(w * maxSide / h); h = maxSide; }
        }
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        var dataUrl = c.toDataURL("image/jpeg", 0.84);
        var pt = typeof getPoetByEmail === "function" ? getPoetByEmail(em, state.currentUser.displayName) : null;
        var adm = typeof getAdminByEmail === "function" ? getAdminByEmail(em, (pt && pt.name) || state.currentUser.displayName) : null;
        if (pt && pt.id && pt.id.indexOf("auto_") !== 0) {
          // [v169 LIVE-STATE AVATAR SYNC]: Update live state.poets entry so renderMyCorner()/renderAll() immediately show the newly uploaded photo!
          var livePtAv = (state.poets || []).find(function(x) { return x && x.id === pt.id; }) || pt;
          livePtAv.photo = dataUrl;
          livePtAv.ownerEmail = livePtAv.ownerEmail || em;
          if (typeof cloudSaveDoc === "function") cloudSaveDoc("poets", livePtAv.id, livePtAv);
        }
        if (adm && adm.id) {
          adm.photo = dataUrl;
          adm.ownerEmail = adm.ownerEmail || em;
          if (typeof cloudSaveDoc === "function") cloudSaveDoc("admins", adm.id, adm);
        }
        state.currentUser.photo = dataUrl;
        state.currentUser.photoURL = dataUrl;
        if (typeof saveLocalCache === "function") saveLocalCache();
        if (typeof renderTopAccountBar === "function") renderTopAccountBar();
        if (typeof renderMyCorner === "function") renderMyCorner();
        if (typeof renderAll === "function") renderAll();
        try { input.value = ""; } catch (eIv) {}
        if (typeof showToast === "function") showToast("✅ आपका असली कवि चित्र सभी जगह सिंक हो गया ✨");
      };
      img.onerror = function() {
        try { input.value = ""; } catch (eIv2) {}
        if (typeof showToast === "function") showToast("⚠️ चित्र पढ़ा नहीं जा सका — कृपया वैध JPG/PNG फ़ाइल चुनें");
      };
      img.src = ev.target.result;
    };
    reader.onerror = function() {
      try { input.value = ""; } catch (eIv3) {}
      if (typeof showToast === "function") showToast("⚠️ फ़ाइल पढ़ने में त्रुटि आई — पुनः प्रयास करें");
    };
    reader.readAsDataURL(f);
  };

  window.kcClaimUnclaimedPoetProfile = function(poetId) {
    var em = getActiveEmail();
    if (!em || !poetId || !window.state || !Array.isArray(state.poets)) return;
    if (!isVerifiedAdminEmail(em)) {
      if (typeof showToast === "function") showToast("🔒 सुरक्षा हेतु पुरानी प्रोफ़ाइल लिंक करने का अधिकार केवल एडमिन मण्डल के पास है");
      return;
    }
    var pt = state.poets.find(function(x) { return x && x.id === poetId; });
    if (!pt) return;
    if (pt.ownerEmail && normEm(pt.ownerEmail) && normEm(pt.ownerEmail) !== em) {
      if (typeof showToast === "function") showToast("⚠️ यह प्रोफ़ाइल किसी अन्य ईमेल से पहले से जुड़ी है");
      return;
    }
    pt.ownerEmail = em;
    if (typeof window.cloudSaveDoc === "function") {
      window.cloudSaveDoc("poets", pt.id, pt);
    }
    applyResolvedProfileToSession(em, pt.name || "", pt.photo || "", true);
    if (typeof showToast === "function") showToast("✅ प्रोफ़ाइल (" + pt.name + ") एडमिन द्वारा लिंक की गई ✨");
  };

  function resolveFullMemberProfile(em, fallbackName, fallbackPhoto) {
    var norm = normEm(em);
    if (typeof window.reconcileAllPoetAdminLinks === "function") {
      try { window.reconcileAllPoetAdminLinks(); } catch (e) {}
    }
    var pt = window.getPoetByEmail(norm, fallbackName);
    if (!pt && window.state && Array.isArray(state.pendingPoets)) {
      pt = state.pendingPoets.find(function(x) { return recordMatchesEmail(x, norm); }) || null;
    }
    var adm = window.getAdminByEmail(norm, (pt && pt.name) || fallbackName);
    // Cross-link if only one was found
    if (adm && !pt && typeof window.getLinkedPoetForAdmin === "function") {
      pt = window.getLinkedPoetForAdmin(adm) || null;
    }
    if (pt && !adm && typeof window.getLinkedAdminForPoet === "function") {
      adm = window.getLinkedAdminForPoet(pt) || null;
    }

    var su = (window.state && Array.isArray(state.socialUsers))
      ? (state.socialUsers.find(function(u) { return recordMatchesEmail(u, norm); }) || null)
      : null;

    var bestName = (pt && pt.name) || (adm && adm.name) || (su && (su.name || su.displayName)) || fallbackName || (norm ? norm.split("@")[0] : "");
    var bestCity = (pt && pt.city) || (adm && adm.city) || "";
    var bestPhoto = "";
    var resolvedBest = (typeof window.kcResolveBestMemberPhoto === "function")
      ? window.kcResolveBestMemberPhoto(pt, adm, norm)
      : "";
    var photoCands = [
      resolvedBest,
      pt && (pt.photo || pt.image || pt.avatar),
      adm && (adm.photo || adm.image || adm.avatar),
      su && (su.photo || su.avatar)
    ];
    for (var i = 0; i < photoCands.length; i++) {
      if (isUsableMemberPhoto(photoCands[i])) {
        bestPhoto = photoCands[i];
        break;
      }
    }
    return { poet: pt, admin: adm, social: su, name: bestName, city: bestCity, photo: bestPhoto };
  }

  function isVerifiedAdminEmail(em) {
    var norm = normEm(em);
    if (!norm) return false;
    if (isFounderAliasEmail(norm)) return true;
    if (window.state && Array.isArray(state.admins)) {
      return state.admins.some(function(a) { return recordMatchesEmail(a, norm); });
    }
    return false;
  }

  window.isVerifiedAdminEmail = isVerifiedAdminEmail;

  var _autoHealedEmails = {};

  function applyResolvedProfileToSession(em, fallbackName, fallbackPhoto, shouldRender, fbUid, isPassiveSnapshot) {
    var norm = normEm(em);
    if (!norm) return null;
    var fbUser = (window.firebase && firebase.auth) ? firebase.auth().currentUser : null;
    if (!fbUser || normEm(fbUser.email) !== norm) {
      return null;
    }

    var info = resolveFullMemberProfile(norm, fallbackName || fbUser.displayName || "", fallbackPhoto || fbUser.photoURL || "");
    var finalName = info.name || fbUser.displayName || norm.split("@")[0];
    var finalPhoto = info.photo || "";
    var isAdminUser = isVerifiedAdminEmail(norm);

    // Safe email-field-only merge AFTER real Firestore poets collection has loaded (NEVER touches photo!)
    var poetsFromCloud = !!(window.__kcCloudCollectionsLoaded && window.__kcCloudCollectionsLoaded.poets);
    if (poetsFromCloud && !_autoHealedEmails[norm] && isFounderAliasEmail(norm) && (info.poet || info.admin) && window.db && typeof ROOT_COL !== "undefined") {
      _autoHealedEmails[norm] = true;
      try {
        var rRef = db.collection(ROOT_COL);
        if (info.poet && info.poet.id && info.poet.id.indexOf("auto_") !== 0 && !recordMatchesEmail(info.poet, norm)) {
          var pPatch = {};
          if (!info.poet.ownerEmail) {
            info.poet.ownerEmail = norm;
            pPatch.ownerEmail = norm;
          } else {
            if (!Array.isArray(info.poet.linkedEmails)) info.poet.linkedEmails = [];
            if (info.poet.linkedEmails.indexOf(norm) === -1) info.poet.linkedEmails.push(norm);
            pPatch.linkedEmails = info.poet.linkedEmails;
          }
          rRef.doc("poets").collection("items").doc(info.poet.id).set(pPatch, { merge: true }).catch(function() {});
        }
        if (info.admin && info.admin.id && !recordMatchesEmail(info.admin, norm)) {
          var aPatch = {};
          if (!info.admin.ownerEmail) {
            info.admin.ownerEmail = norm;
            aPatch.ownerEmail = norm;
          } else {
            if (!Array.isArray(info.admin.linkedEmails)) info.admin.linkedEmails = [];
            if (info.admin.linkedEmails.indexOf(norm) === -1) info.admin.linkedEmails.push(norm);
            aPatch.linkedEmails = info.admin.linkedEmails;
          }
          rRef.doc("admins").collection("items").doc(info.admin.id).set(aPatch, { merge: true }).catch(function() {});
        }
      } catch (e) {}
    }

    var clean = {
      uid: fbUid || fbUser.uid,
      name: finalName,
      displayName: finalName,
      email: norm,
      role: isAdminUser ? "admin" : "user",
      photo: finalPhoto,
      photoURL: finalPhoto,
      city: info.city || "",
      firebaseVerified: true,
      signedInAt: Date.now()
    };

    if (window.state) {
      state.currentUser = clean;
      state.adminUnlocked = isAdminUser || !!state._adminUnlockedByPin;

      if (window.chaupalStudioState) {
        var curLt = String(chaupalStudioState.lowerThirdPoet || "");
        if (!curLt || curLt === "काव्य चौपाल कवि" || curLt === fbUser.displayName || curLt === norm.split("@")[0]) {
          chaupalStudioState.lowerThirdPoet = finalName;
        }
        if (info.city && (!chaupalStudioState.lowerThirdCity || chaupalStudioState.lowerThirdCity === "लखनऊ")) {
          chaupalStudioState.lowerThirdCity = info.city.split(",")[0].trim();
        }
      }

      if (typeof window.reconcileAllPoetAdminLinks === "function") {
        try { window.reconcileAllPoetAdminLinks(); } catch (e) {}
      }

      // CRITICAL: Only run full presence/call registration on explicit login/auth restore — NEVER on passive snapshot refreshes!
      if (!isPassiveSnapshot) {
        if (typeof window.syncLinkedProfilesForCurrentUser === "function") {
          try { window.syncLinkedProfilesForCurrentUser(clean); } catch (e) {}
        }
        if (typeof saveLocalCache === "function") { try { saveLocalCache(); } catch (e) {} }
      }

      if (shouldRender !== false) {
        if (typeof renderTopAccountBar === "function") { try { renderTopAccountBar(); } catch (e) {} }
        if (state.activeTab === "corner" && typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
        if (!isPassiveSnapshot && typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
      }
    }
    return clean;
  }

  window.kcRefreshLoggedInProfileNow = function(isPassive) {
    var em = getActiveEmail();
    if (!em) return;
    applyResolvedProfileToSession(em, "", "", true, "", isPassive !== false);
  };

  function fetchProfileDirectlyFromFirestore(email) {
    var em = normEm(email);
    if (!em || !window.db || typeof ROOT_COL === "undefined") return;
    if (window.state && Array.isArray(state.poets) && state.poets.length > 5 && Array.isArray(state.admins) && state.admins.length > 2) {
      applyResolvedProfileToSession(em, "", "", true, "", true);
      return;
    }
    var rootRef = db.collection(ROOT_COL);
    var mergeById = function(targetKey, snap) {
      if (!snap || snap.empty || !window.state) return;
      var cur = Array.isArray(state[targetKey]) ? state[targetKey].slice() : [];
      snap.forEach(function(d) {
        var obj = Object.assign({ id: d.id }, d.data() || {});
        var idx = cur.findIndex(function(x) { return x && x.id === obj.id; });
        if (idx >= 0) cur[idx] = Object.assign({}, cur[idx], obj);
        else cur.push(obj);
      });
      state[targetKey] = cur;
    };
    // ZERO-QUOTA-BURN TARGETED LOOKUP: Reads max 3 docs per collection (~4 reads total instead of scanning 600+ docs!)
    var jobs = [
      rootRef.doc("poets").collection("items").where("ownerEmail", "==", em).limit(3).get().then(function(s) { mergeById("poets", s); }).catch(function() {}),
      rootRef.doc("poets").collection("items").where("linkedEmails", "array-contains", em).limit(3).get().then(function(s) { mergeById("poets", s); }).catch(function() {}),
      rootRef.doc("pending_poets").collection("items").where("ownerEmail", "==", em).limit(3).get().then(function(s) { mergeById("pendingPoets", s); }).catch(function() {}),
      rootRef.doc("admins").collection("items").where("ownerEmail", "==", em).limit(3).get().then(function(s) { mergeById("admins", s); }).catch(function() {}),
      rootRef.doc("admins").collection("items").where("linkedEmails", "array-contains", em).limit(3).get().then(function(s) { mergeById("admins", s); }).catch(function() {}),
      rootRef.doc("social_users").collection("items").where("email", "==", em).limit(3).get().then(function(s) { mergeById("socialUsers", s); }).catch(function() {})
    ];
    Promise.all(jobs).then(function() {
      if (typeof window.reconcileAllPoetAdminLinks === "function") {
        try { window.reconcileAllPoetAdminLinks(); } catch (e) {}
      }
      window.__kcCloudCollectionsLoaded = window.__kcCloudCollectionsLoaded || {};
      if (window.state && Array.isArray(state.poets) && state.poets.length) window.__kcCloudCollectionsLoaded.poets = true;
      if (window.state && Array.isArray(state.admins) && state.admins.length) window.__kcCloudCollectionsLoaded.admins = true;
      if (getActiveEmail() === em) {
        applyResolvedProfileToSession(em, "", "", true, "", true);
      }
      if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
    });
  }

  var _authResolvedOnce = false;
  function restoreInAppSession() {
    var fbUser = (window.firebase && firebase.auth) ? firebase.auth().currentUser : null;
    if (fbUser && fbUser.email) {
      applyResolvedProfileToSession(fbUser.email, fbUser.displayName || "", fbUser.photoURL || "", true, fbUser.uid);
      if (typeof window.listenForIncomingCalls === "function") {
        try { window.listenForIncomingCalls(normEm(fbUser.email)); } catch (e) {}
      }
      registerNativeFcmToken(normEm(fbUser.email));
      fetchProfileDirectlyFromFirestore(fbUser.email);
    } else if (_authResolvedOnce && window.state && state.currentUser && !state.currentUser.firebaseVerified) {
      state.currentUser = null;
      if (!state._adminUnlockedByPin) state.adminUnlocked = false;
      if (typeof saveLocalCache === "function") { try { saveLocalCache(); } catch (e) {} }
      if (typeof renderTopAccountBar === "function") { try { renderTopAccountBar(); } catch (e) {} }
    }
  }

  function bindSecureAuthWatcher() {
    if (!window.firebase || !firebase.auth || window.__KC_SECURE_AUTH_WATCHER__) return;
    window.__KC_SECURE_AUTH_WATCHER__ = true;
    try {
      firebase.auth().onAuthStateChanged(function(fbUser) {
        _authResolvedOnce = true;
        if (fbUser && fbUser.email) {
          window.__KC_EXPLICIT_LOGOUT__ = false;
          var em = normEm(fbUser.email);
          applyResolvedProfileToSession(em, fbUser.displayName || "", fbUser.photoURL || "", true, fbUser.uid);
          try {
            var curU = (window.state && state.currentUser) || {};
            localStorage.setItem("kc_instant_auth_session_v1", JSON.stringify({
              uid: fbUser.uid || curU.uid || "",
              email: em,
              displayName: curU.displayName || curU.name || fbUser.displayName || "",
              name: curU.name || curU.displayName || fbUser.displayName || "",
              photoURL: curU.photo || curU.photoURL || "",
              isAdmin: !!(window.state && state.adminUnlocked),
              savedAt: Date.now()
            }));
          } catch (e) {}
          if (typeof window.listenForIncomingCalls === "function") {
            try { window.listenForIncomingCalls(em); } catch (e) {}
          }
          registerNativeFcmToken(em);
          fetchProfileDirectlyFromFirestore(em);
        } else if (window.state) {
          var hasInst = false;
          try { hasInst = !!localStorage.getItem("kc_instant_auth_session_v1"); } catch (e) {}
          if (window.__KC_EXPLICIT_LOGOUT__ || !hasInst) {
            state.currentUser = null;
            if (!state._adminUnlockedByPin) state.adminUnlocked = false;
            if (typeof saveLocalCache === "function") { try { saveLocalCache(); } catch (e) {} }
            if (typeof renderAll === "function") { try { renderAll(); } catch (e) {} }
          }
        }
      });
    } catch (e) {}
  }

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderTopAccountBar:before", "11_resolve_profile_session", function() {
      if (window.state && state.currentUser && state.currentUser.email) {
        var em = normEm(state.currentUser.email);
        var info = resolveFullMemberProfile(em, state.currentUser.displayName || state.currentUser.name || "", state.currentUser.photoURL || state.currentUser.photo || "");
        if (info.name && info.name !== state.currentUser.displayName) {
          state.currentUser.name = info.name;
          state.currentUser.displayName = info.name;
        }
        if (info.photo && info.photo !== state.currentUser.photoURL) {
          state.currentUser.photo = info.photo;
          state.currentUser.photoURL = info.photo;
        }
      }
    }, 10);
  }

  // ==================== 2. SECURE IN-APP AUTH SHEET (NATIVE GOOGLE SIGN-IN + EMAIL/PASSWORD) ====================
  function openInAppAuthSheet(mode) {
    try {
      var existing = document.getElementById("kc-inapp-auth-sheet");
      if (existing) existing.remove();

      var authTab = (mode === "signup") ? "signup" : "login";
      var draftEmail = "";
      var draftName = "";

      var sheet = document.createElement("div");
      sheet.id = "kc-inapp-auth-sheet";
      sheet.style.cssText =
        "position:fixed;inset:0;z-index:999999;background:rgba(15,6,2,0.78);" +
        "display:flex;align-items:flex-end;justify-content:center;padding:12px;";

      // Append FIRST so DOM is live before querying or binding events
      document.body.appendChild(sheet);

      sheet.onclick = function(ev) {
        if (ev && ev.target === sheet) sheet.remove();
      };

      function finishVerifiedLogin(u, fallbackNm) {
        var verifiedEm = normEm(u.email);
        var cleanProfile = applyResolvedProfileToSession(verifiedEm, fallbackNm || u.displayName || "", u.photoURL || "", true, u.uid);
        if (typeof window.listenForIncomingCalls === "function") {
          try { window.listenForIncomingCalls(verifiedEm); } catch (e) {}
        }
        registerNativeFcmToken(verifiedEm);
        fetchProfileDirectlyFromFirestore(verifiedEm);
        sheet.remove();
        var sm = document.getElementById("submit-modal");
        if (sm && sm.classList.contains("open") && typeof renderSubmitModal === "function") {
          try { renderSubmitModal(); } catch (e) {}
        }
        var am = document.getElementById("admin-modal");
        if (am && am.classList.contains("open") && typeof renderAdminStudio === "function") {
          try { renderAdminStudio(); } catch (e) {}
        }
        if (typeof showToast === "function") {
          showToast("✅ " + ((cleanProfile && cleanProfile.displayName) || verifiedEm) + " — सुरक्षित लॉगिन सफल!");
        }
      }

      function renderSheetInner() {
        var isSignup = (authTab === "signup");
        var escAttr = function(v) {
          return String(v || "").replace(/[&<>"']/g, function(ch) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
          });
        };

        sheet.innerHTML =
          '<div style="width:100%;max-width:440px;background:#FFF8EB;color:#270E04;border-radius:22px;padding:16px;border:2px solid #D97706;box-shadow:0 20px 50px rgba(0,0,0,0.45);max-height:92vh;overflow-y:auto;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:11px;">' +
              '<div style="display:flex;align-items:center;gap:8px;">' +
                '<img src="' + OFFICIAL_LOGO_URI + '" style="width:28px;height:28px;border-radius:8px;object-fit:cover;" />' +
                '<span style="font-size:15px;font-weight:900;color:#7C2D12;">काव्य चौपाल — सुरक्षित लॉगिन</span>' +
              '</div>' +
              '<button type="button" id="kc-close-auth-sheet" style="border:none;background:#FDE68A;color:#451A03;border-radius:999px;width:30px;height:30px;font-weight:800;cursor:pointer;">✕</button>' +
            '</div>' +
            '<button type="button" id="kc-google-direct-btn" style="width:100%;display:flex;align-items:center;justify-content:center;gap:9px;padding:11px 14px;margin-bottom:10px;border-radius:12px;border:1.5px solid #D97706;background:#FFFFFF;color:#1F2937;font-size:13.5px;font-weight:800;cursor:pointer;box-shadow:0 3px 10px rgba(124,45,18,0.12);">' +
              '<span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#F3F4F6;font-weight:900;color:#EA4335;font-size:14px;">G</span>' +
              '<span>Google से सीधे लॉगिन करें</span>' +
            '</button>' +
            '<div style="display:flex;align-items:center;gap:8px;margin:8px 0 10px;color:#854D0E;font-size:11.5px;font-weight:700;">' +
              '<span style="flex:1;height:1px;background:rgba(217,119,6,0.35);"></span>' +
              '<span>या ईमेल व पासवर्ड से</span>' +
              '<span style="flex:1;height:1px;background:rgba(217,119,6,0.35);"></span>' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:10px;">' +
              '<button type="button" id="kc-tab-login" style="flex:1;padding:8px;border-radius:10px;border:1.5px solid #D97706;font-size:12.5px;font-weight:800;cursor:pointer;background:' + (!isSignup ? '#7C2D12;color:#FFF8EB;' : '#FFFDF7;color:#7C2D12;') + '">🔐 लॉगिन करें</button>' +
              '<button type="button" id="kc-tab-signup" style="flex:1;padding:8px;border-radius:10px;border:1.5px solid #D97706;font-size:12.5px;font-weight:800;cursor:pointer;background:' + (isSignup ? '#7C2D12;color:#FFF8EB;' : '#FFFDF7;color:#7C2D12;') + '">✨ नया खाता बनाएँ</button>' +
            '</div>' +
            '<div id="kc-auth-sheet-msg" style="display:none;padding:9px 11px;border-radius:10px;font-size:12px;font-weight:700;margin-bottom:9px;line-height:1.45;"></div>' +
            (isSignup
              ? '<input id="kc-auth-name" type="text" value="' + escAttr(draftName) + '" placeholder="आपका पूरा नाम *" style="width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:8px;border-radius:11px;border:1.5px solid #D97706;background:#FFFFFF;color:#270E04;font-size:13px;" />'
              : '') +
            '<input id="kc-auth-email" type="email" autocomplete="email" value="' + escAttr(draftEmail) + '" placeholder="आपका ईमेल पता (जैसे: name@gmail.com) *" style="width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:8px;border-radius:11px;border:1.5px solid #D97706;background:#FFFFFF;color:#270E04;font-size:13px;" />' +
            '<input id="kc-auth-pass" type="password" autocomplete="' + (isSignup ? 'new-password' : 'current-password') + '" placeholder="पासवर्ड (कम से कम 6 अक्षर) *" style="width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:8px;border-radius:11px;border:1.5px solid #D97706;background:#FFFFFF;color:#270E04;font-size:13px;" />' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-size:12px;flex-wrap:wrap;">' +
              '<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;color:#451A03;font-weight:600;">' +
                '<input type="checkbox" id="kc-auth-show-pass" style="width:auto;margin:0;" /> पासवर्ड दिखाएँ' +
              '</label>' +
              (!isSignup ? '<button type="button" id="kc-auth-reset-btn" style="border:none;background:none;color:#991B1B;font-size:12px;font-weight:800;text-decoration:underline;cursor:pointer;padding:0;">🔑 पासवर्ड सेट / रीसेट करें</button>' : '') +
            '</div>' +
            '<button type="button" id="kc-auth-submit-btn" style="width:100%;padding:11px;border-radius:12px;border:none;background:linear-gradient(135deg,#991B1B,#D97706);color:#FFFBEB;font-size:13.5px;font-weight:800;cursor:pointer;">' +
              (isSignup ? 'नया खाता बनाएँ व प्रवेश करें ✓' : 'सत्यापित लॉगिन करें ✓') +
            '</button>' +
          '</div>';

        var msgBox = sheet.querySelector("#kc-auth-sheet-msg");
        var closeBtn = sheet.querySelector("#kc-close-auth-sheet");
        var googleBtn = sheet.querySelector("#kc-google-direct-btn");
        var tabLogin = sheet.querySelector("#kc-tab-login");
        var tabSignup = sheet.querySelector("#kc-tab-signup");
        var nameInp = sheet.querySelector("#kc-auth-name");
        var emailInp = sheet.querySelector("#kc-auth-email");
        var passInp = sheet.querySelector("#kc-auth-pass");
        var spChk = sheet.querySelector("#kc-auth-show-pass");
        var rstBtn = sheet.querySelector("#kc-auth-reset-btn");
        var subBtn = sheet.querySelector("#kc-auth-submit-btn");

        function setMsg(txt, ok) {
          if (!msgBox) return;
          msgBox.style.display = txt ? "block" : "none";
          msgBox.style.background = ok ? "rgba(22,163,74,0.12)" : "rgba(220,38,38,0.12)";
          msgBox.style.border = ok ? "1px solid #16A34A" : "1px solid #DC2626";
          msgBox.style.color = ok ? "#166534" : "#991B1B";
          msgBox.textContent = txt || "";
        }

        function saveDrafts() {
          if (emailInp) draftEmail = emailInp.value || "";
          if (nameInp) draftName = nameInp.value || "";
        }

        if (closeBtn) closeBtn.onclick = function() { sheet.remove(); };
        if (tabLogin) tabLogin.onclick = function() { saveDrafts(); authTab = "login"; renderSheetInner(); };
        if (tabSignup) tabSignup.onclick = function() { saveDrafts(); authTab = "signup"; renderSheetInner(); };

        if (spChk && passInp) {
          spChk.onchange = function() {
            passInp.type = spChk.checked ? "text" : "password";
          };
        }

        // DIRECT VERIFIED GOOGLE SIGN-IN (Native In-App Picker on Android APK, Popup/Redirect on Web)
        if (googleBtn) {
          googleBtn.onclick = function() {
            if (!window.firebase || !firebase.auth) {
              setMsg("Firebase Auth उपलब्ध नहीं है। इंटरनेट कनेक्शन जाँचें।", false);
              return;
            }
            var nativeFbAuth = (isCapNative() && window.Capacitor && window.Capacitor.Plugins)
              ? window.Capacitor.Plugins.FirebaseAuthentication
              : null;

            // PATH 1: True Native Android Google Sign-In (stays 100% INSIDE the app, ZERO Chrome browser!)
            if (nativeFbAuth && typeof nativeFbAuth.signInWithGoogle === "function") {
              googleBtn.disabled = true;
              setMsg("Google खाता सूची खोली जा रही है...", true);
              var runNativeGoogle = function() {
                return nativeFbAuth.signInWithGoogle({ useCredentialManager: false, skipNativeAuth: true }).catch(function(e1) {
                  var m1 = String((e1 && (e1.message || e1.code)) || "");
                  if (/cancel|dismiss|12501|aborted/i.test(m1)) return Promise.reject(e1);
                  return nativeFbAuth.signInWithGoogle({ skipNativeAuth: true }).catch(function(e2) {
                    var m2 = String((e2 && (e2.message || e2.code)) || "");
                    return Promise.reject(new Error(m1 || m2 || "google_signin_failed"));
                  });
                });
              };
              runNativeGoogle().then(function(res) {
                var cred = res && res.credential ? res.credential : {};
                var idTk = cred.idToken || "";
                var accTk = cred.accessToken || "";
                if (!idTk && !accTk) {
                  googleBtn.disabled = false;
                  setMsg("Google टोकन प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।", false);
                  return;
                }
                setMsg("Google खाता सत्यापित किया जा रहा है...", true);
                var fbCred = firebase.auth.GoogleAuthProvider.credential(idTk || null, accTk || null);
                return firebase.auth().signInWithCredential(fbCred).then(function(userCred) {
                  var u = userCred && userCred.user;
                  if (u && u.email) {
                    finishVerifiedLogin(u, (res && res.user && res.user.displayName) || u.displayName || "");
                  } else {
                    googleBtn.disabled = false;
                    setMsg("खाता सत्यापित नहीं हो सका। कृपया पुनः प्रयास करें।", false);
                  }
                });
              }).catch(function(err) {
                googleBtn.disabled = false;
                var rawMsg = String((err && (err.message || err.code)) || "");
                var shortErr = rawMsg.slice(0, 140);
                if (/cancel|dismiss|12501|aborted/i.test(rawMsg)) {
                  setMsg("Google लॉगिन रद्द किया गया।", false);
                } else if (/10:|DEVELOPER_ERROR|ApiException: 10/i.test(rawMsg)) {
                  setMsg("⚠️ इस समय Google लॉगिन उपलब्ध नहीं हो सका। कृपया नीचे ईमेल व पासवर्ड से लॉगिन करें या थोड़ी देर बाद पुनः प्रयास करें।", false);
                } else if (/default_web_client_id|not initialized|not configured|provider/i.test(rawMsg)) {
                  setMsg("⚠️ Google साइन-इन अभी प्रारंभ नहीं हो सका। कृपया तुरंत प्रवेश के लिए नीचे ईमेल व पासवर्ड का उपयोग करें।", false);
                } else {
                  setMsg("⚠️ Google लॉगिन त्रुटि: " + (shortErr || "पुनः प्रयास करें") + " — नीचे ईमेल व पासवर्ड से तुरंत लॉगिन करें।", false);
                }
              });
              return;
            }

            // PATH 2: Legacy native WebView fallback — never bounce out to broken Chrome redirect
            if (isCapNative()) {
              setMsg("ℹ️ ऐप के अंदर सीधे Google लॉगिन के लिए कृपया ऐप का नवीनतम संस्करण अपडेट करें। अभी तुरंत प्रवेश के लिए नीचे ईमेल व पासवर्ड का उपयोग करें।", false);
              return;
            }

            // PATH 3: Web Browser / PWA — real Firebase Google Popup (with Redirect fallback)
            googleBtn.disabled = true;
            setMsg("Google लॉगिन खोला जा रहा है...", true);
            var provider = new firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: "select_account" });
            firebase.auth().signInWithPopup(provider).then(function(cred) {
              var u = cred && cred.user;
              if (u && u.email) {
                finishVerifiedLogin(u, u.displayName || "");
              } else {
                googleBtn.disabled = false;
                setMsg("Google लॉगिन पूर्ण नहीं हुआ।", false);
              }
            }).catch(function(err) {
              var code = (err && err.code) || "";
              if ((code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") && firebase.auth().signInWithRedirect) {
                setMsg("Google लॉगिन पेज पर जा रहे हैं...", true);
                firebase.auth().signInWithRedirect(provider).catch(function(e2) {
                  googleBtn.disabled = false;
                  setMsg((typeof formatAuthErrorHi === "function") ? formatAuthErrorHi(e2) : ((e2 && e2.message) || "Google लॉगिन विफल"), false);
                });
                return;
              }
              googleBtn.disabled = false;
              setMsg((typeof formatAuthErrorHi === "function") ? formatAuthErrorHi(err) : ((err && err.message) || "Google लॉगिन विफल"), false);
            });
          };
        }

        if (rstBtn) {
          rstBtn.onclick = function() {
            var em = normEm(emailInp ? emailInp.value : "");
            if (!em || em.indexOf("@") === -1) {
              setMsg("कृपया पहले ऊपर अपना ईमेल पता लिखें, फिर ‘पासवर्ड सेट / रीसेट करें’ दबाएँ।", false);
              if (emailInp) emailInp.focus();
              return;
            }
            if (!window.firebase || !firebase.auth) {
              setMsg("Firebase Auth उपलब्ध नहीं है। इंटरनेट कनेक्शन जाँचें।", false);
              return;
            }
            setMsg("पासवर्ड सेट/रीसेट लिंक भेजा जा रहा है...", true);
            firebase.auth().sendPasswordResetEmail(em).then(function() {
              setMsg("✅ " + em + " पर पासवर्ड सेट/रीसेट लिंक भेज दिया गया है। अपना Gmail (Inbox या Spam) खोलकर पासवर्ड सेट करें और यहाँ लॉगिन करें।", true);
            }).catch(function(err) {
              var hi = (typeof formatAuthErrorHi === "function") ? formatAuthErrorHi(err) : ((err && err.message) || "त्रुटि");
              setMsg(hi, false);
            });
          };
        }

        function doSubmit() {
          if (!window.firebase || !firebase.auth) {
            setMsg("Firebase Auth उपलब्ध नहीं है। इंटरनेट कनेक्शन जाँचें।", false);
            return;
          }
          var em = normEm(emailInp ? emailInp.value : "");
          var pw = String(passInp ? passInp.value : "").trim();
          var nm = isSignup ? String(nameInp ? nameInp.value : "").trim() : "";

          if (!em || em.indexOf("@") === -1) { setMsg("कृपया सही ईमेल पता लिखें।", false); if (emailInp) emailInp.focus(); return; }
          if (!pw || pw.length < 6) { setMsg("कृपया कम से कम 6 अक्षरों का पासवर्ड लिखें।", false); if (passInp) passInp.focus(); return; }
          if (isSignup && !nm) { setMsg("कृपया अपना पूरा नाम लिखें।", false); if (nameInp) nameInp.focus(); return; }

          if (subBtn) subBtn.disabled = true;
          setMsg(isSignup ? "नया सुरक्षित खाता बनाया जा रहा है..." : "ईमेल व पासवर्ड सत्यापित हो रहे हैं...", true);

          var authObj = firebase.auth();
          var prom = isSignup
            ? authObj.createUserWithEmailAndPassword(em, pw).then(function(cred) {
                if (cred && cred.user && nm && typeof cred.user.updateProfile === "function") {
                  return cred.user.updateProfile({ displayName: nm }).then(function() { return cred; }).catch(function() { return cred; });
                }
                return cred;
              })
            : authObj.signInWithEmailAndPassword(em, pw);

          prom.then(function(cred) {
            var u = cred && cred.user;
            if (!u || !u.email) {
              if (subBtn) subBtn.disabled = false;
              setMsg("लॉगिन सत्यापित नहीं हो सका। कृपया पुनः प्रयास करें।", false);
              return;
            }
            finishVerifiedLogin(u, nm || u.displayName || "");
          }).catch(function(err) {
            if (subBtn) subBtn.disabled = false;
            var hi = (typeof formatAuthErrorHi === "function") ? formatAuthErrorHi(err) : ((err && err.message) || "लॉगिन विफल");
            if (err && (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password")) {
              hi += " यदि पहले Google से जुड़े थे, तो ऊपर ‘Google से सीधे लॉगिन करें’ या ‘पासवर्ड सेट / रीसेट करें’ चुनें।";
            }
            setMsg(hi, false);
          });
        }

        if (subBtn) subBtn.onclick = doSubmit;
        if (passInp) passInp.onkeydown = function(ev) { if (ev && ev.key === "Enter") doSubmit(); };
        if (emailInp) emailInp.onkeydown = function(ev) { if (ev && ev.key === "Enter" && passInp) passInp.focus(); };
      }

      renderSheetInner();
    } catch (e) {
      if (typeof showToast === "function") showToast("⚠️ लॉगिन विंडो खोलने में त्रुटि: " + ((e && e.message) || ""));
    }
  }

  function patchAllSignInHandlers() {
    window.signInWithGoogle = function() { openInAppAuthSheet("login"); };
    window.handleGoogleLogin = function() { openInAppAuthSheet("login"); };
    window.loginWithGoogle = function() { openInAppAuthSheet("login"); };
    window.openInAppAuthSheet = openInAppAuthSheet;
    bindSecureAuthWatcher();
  }

  // ==================== 3. CLEAN HEADER ICON REFRESH + SMOOTH REFRESH + CLEAN HOME ====================
  function smoothInPlaceRefresh(showMsg) {
    if (showMsg !== false && typeof showToast === "function") showToast("↻ ताज़ा किया जा रहा है...");
    var me = getActiveEmail();
    if (me) fetchProfileDirectlyFromFirestore(me);
    try {
      // [v160 ZERO-REBUILD-STORM]: Pull-to-refresh revalidates against Worker Edge/KV (0 Firestore reads instead of 800-read ?fresh=1 storm!)
      if (typeof window.kcRefreshCloudCatalogNow === "function") window.kcRefreshCloudCatalogNow(false);
      else if (typeof loadFromFirebase === "function") loadFromFirebase(true);
      else if (typeof syncAllData === "function") syncAllData();
    } catch (e) {}
    try {
      if (me && typeof window.listenForIncomingCalls === "function") window.listenForIncomingCalls(me);
      checkRingingCallsNow();
    } catch (e) {}
    try { if (typeof renderAll === "function") renderAll(); } catch (e) {}
  }
  window.kcRefreshApp = function() { smoothInPlaceRefresh(true); };

  function ensureCleanHeaderRefreshIcon() {
    // [Ideal 4-Icon Header] Keep top header spacious (Search, Notif, Admin, Profile); Refresh lives inside Profile Menu Sheet!
    ["kc-header-refresh-v1682", "kc-header-refresh-v1681", "kc-header-refresh-v1678", "kc-top-header-refresh-btn"].forEach(function(oldId) {
      var oldEl = document.getElementById(oldId);
      if (oldEl) oldEl.remove();
    });
  }
  window.kcManualRefreshAppNow = function() { smoothInPlaceRefresh(true); };

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderHomePushSetupBanner:shouldHide", "11_native_or_granted_hide", function(prevHide) {
      if (prevHide) return true;
      var granted = false;
      try { granted = (localStorage.getItem(NOTIF_GRANT_KEY) === "1"); } catch (e) {}
      return !!(isCapNative() || granted);
    }, 10);
  }

  var ptrStartY = 0, ptrActive = false, ptrPill = null;
  function kcShouldBlockPullToRefresh(targetEl) {
    try {
      if (document.body.classList.contains("kc-studio-fs-active")) return true;
      var ssOv = document.getElementById("kc-ss24-overlay");
      if (ssOv && ssOv.classList.contains("open") && !ssOv.classList.contains("minimized")) return true;
      var callOv = document.getElementById("kc-persistent-call-overlay");
      if (callOv && callOv.classList.contains("open") && !callOv.classList.contains("minimized")) return true;
      if (document.querySelector(".modal-overlay.open")) return true;
      if (document.getElementById("ss-action-sheet-ov") || document.getElementById("kc-inapp-auth-sheet")) return true;
      if (targetEl && targetEl.closest && targetEl.closest("select, input, textarea, .ss-drawer, #ss24-drawer, #kcs18-live-drawer, .modal-sheet")) return true;
    } catch (e) {}
    return false;
  }
  document.addEventListener("touchstart", function(e) {
    if (!e.touches || !e.touches.length) return;
    if (kcShouldBlockPullToRefresh(e.target)) {
      ptrActive = false;
      return;
    }
    if ((window.scrollY || document.documentElement.scrollTop || 0) <= 2) {
      ptrStartY = e.touches[0].clientY;
      ptrActive = true;
    } else {
      ptrActive = false;
    }
  }, { passive: true });

  document.addEventListener("touchmove", function(e) {
    if (!ptrActive || !e.touches || !e.touches.length) return;
    var dy = e.touches[0].clientY - ptrStartY;
    if (dy > 30) {
      if (!ptrPill) {
        ptrPill = document.createElement("div");
        ptrPill.style.cssText =
          "position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9999;" +
          "padding:5px 13px;border-radius:999px;background:#2B0705;color:#FEF08A;" +
          "border:1px solid #F59E0B;font-size:11.5px;font-weight:800;pointer-events:none;";
        document.body.appendChild(ptrPill);
      }
      ptrPill.style.display = "block";
      ptrPill.textContent = dy > 110 ? "↻ छोड़ें — स्मूद रिफ्रेश" : "↓ नीचे खींचें";
    }
  }, { passive: true });

  document.addEventListener("touchend", function(e) {
    if (!ptrActive) return;
    ptrActive = false;
    if (ptrPill) ptrPill.style.display = "none";
    var endY = (e.changedTouches && e.changedTouches.length) ? e.changedTouches[0].clientY : ptrStartY;
    if (endY - ptrStartY > 110) smoothInPlaceRefresh(true);
  }, { passive: true });

  // ==================== 4. VIDEO PLAYBACK + GUARANTEED LIKES & COMMENTS ====================
  window.extractYouTubeId = function(url) {
    if (!url || typeof url !== "string") return "";
    var s = url.trim();
    var m1 = s.match(/(?:youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/);
    if (m1 && m1[1]) return m1[1];
    var m2 = s.match(/[?&]v=([A-Za-z0-9_-]{11})/);
    if (m2 && m2[1]) return m2[1];
    return "";
  };

  function extractDriveFileId(url) {
    if (!url || typeof url !== "string") return "";
    var m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([A-Za-z0-9_-]{15,})/);
    return (m && m[1]) ? m[1] : "";
  }

  function renderFallbackVideoEngagement(v) {
    var holder = document.getElementById("kc-video-eng-v1640");
    if (!holder || !v) return;
    var likedKey = "kc_video_likes_v1640";
    var likedMap = {};
    try { likedMap = JSON.parse(localStorage.getItem(likedKey) || "{}"); } catch (e) {}
    var isLiked = !!likedMap[v.id];
    var cKey = "vid:" + v.id;
    var cmts = (window.state && Array.isArray(state.comments))
      ? state.comments.filter(function(c) { return c && c.poemId === cKey; })
      : [];
    var escFn = window.kcEsc;

    holder.innerHTML =
      '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
        '<div style="display:flex; gap:8px; font-size:12.5px; font-weight:700;">' +
          '<span>👁️ ' + Number(v.views || 1) + ' दृश्य</span>' +
          '<span>❤️ ' + Number(v.likes || 0) + ' पसंद</span>' +
        '</div>' +
        '<div style="display:flex; gap:6px;">' +
          '<button type="button" id="kc-fb-vid-like-btn" class="action-btn ' + (isLiked ? 'gold' : '') + '" style="padding:6px 12px; font-size:12px;">' + (isLiked ? '❤️ पसंद किया' : '🤍 पसंद करें') + '</button>' +
          '<button type="button" id="kc-fb-vid-share-btn" class="action-btn" style="padding:6px 11px; font-size:12px;">🔗 साझा करें</button>' +
        '</div>' +
      '</div>' +
      '<div style="font-size:13px; font-weight:800; color:var(--primary); margin-bottom:6px;">💬 टिप्पणियाँ (' + cmts.length + ')</div>' +
      '<div style="display:flex; gap:6px; margin-bottom:10px;">' +
        '<input id="kc-fb-vid-cmt-inp" type="text" placeholder="इस वीडियो पर अपनी टिप्पणी लिखें..." style="flex:1; padding:8px 11px; border-radius:10px; border:1px solid var(--gold); background:var(--bg); color:var(--text); font-family:inherit; font-size:12.5px;" />' +
        '<button type="button" id="kc-fb-vid-cmt-btn" class="action-btn primary" style="padding:8px 13px; font-size:12px;">भेजें</button>' +
      '</div>' +
      '<div>' + (cmts.length ? cmts.map(function(c) {
        return '<div style="padding:8px 10px; border-radius:10px; background:var(--bg); border:1px solid var(--border); margin-bottom:6px;">' +
          '<div style="font-size:12px; font-weight:800; color:var(--primary);">' + escFn(c.author || "पाठक") + '</div>' +
          '<div style="font-size:13px; margin-top:2px;">' + escFn(c.text || "") + '</div>' +
        '</div>';
      }).join("") : '<div style="font-size:12px; color:var(--text-muted);">अभी कोई टिप्पणी नहीं है — पहली टिप्पणी लिखें।</div>') + '</div>';

    var likeBtn = document.getElementById("kc-fb-vid-like-btn");
    if (likeBtn) {
      likeBtn.onclick = function() {
        var delta = 1;
        if (likedMap[v.id]) {
          delete likedMap[v.id];
          delta = -1;
          v.likes = Math.max(0, Number(v.likes || 1) - 1);
        } else {
          likedMap[v.id] = true;
          delta = 1;
          v.likes = Number(v.likes || 0) + 1;
        }
        try { localStorage.setItem(likedKey, JSON.stringify(likedMap)); } catch (e) {}
        if (typeof saveLocalCache === "function") saveLocalCache();
        // [v189 ATOMIC VIDEO LIKE]: Increment only `likes` via Firestore FieldValue.increment (never overwrite entire video doc!)
        if (window.db && typeof ROOT_COL !== "undefined") {
          var likeVal = (window.firebase && firebase.firestore && firebase.firestore.FieldValue && typeof firebase.firestore.FieldValue.increment === "function")
            ? firebase.firestore.FieldValue.increment(delta)
            : v.likes;
          db.collection(ROOT_COL).doc("videos").collection("items").doc(v.id).set({ likes: likeVal }, { merge: true }).catch(function() {});
        }
        if (delta > 0 && typeof pushNotification === "function") {
          window._kcNotifiedVidLikeMap = window._kcNotifiedVidLikeMap || {};
          if (!window._kcNotifiedVidLikeMap[v.id]) {
            window._kcNotifiedVidLikeMap[v.id] = true;
            var myEmFb = getActiveEmail();
            var vOwnFb = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(v) : (v.ownerEmail ? [normEm(v.ownerEmail)] : []);
            vOwnFb = vOwnFb.filter(function(e) { return e && e !== myEmFb; });
            if (vOwnFb.length) pushNotification("❤️ आपके वीडियो को पसंद किया गया", ((state.currentUser && (state.currentUser.displayName || state.currentUser.name)) || "एक दर्शक") + " ने आपका वीडियो “" + (v.title || "वीडियो") + "” पसंद किया।", "like", "vid:" + v.id, vOwnFb);
          }
        }
        renderFallbackVideoEngagement(v);
      };
    }

    var shareBtn = document.getElementById("kc-fb-vid-share-btn");
    if (shareBtn) {
      shareBtn.onclick = function() {
        if (typeof window.kcShareVideoLink === "function") window.kcShareVideoLink(v.id);
      };
    }

    var cmtBtn = document.getElementById("kc-fb-vid-cmt-btn");
    if (cmtBtn) {
      cmtBtn.onclick = function() {
        var inp = document.getElementById("kc-fb-vid-cmt-inp");
        var txt = inp ? inp.value.trim() : "";
        if (!txt) { if (typeof showToast === "function") showToast("कृपया टिप्पणी लिखें"); return; }
        var cid = "cmt_" + Date.now() + "_" + Math.floor(Math.random() * 999);
        var authorNm = (window.state && state.currentUser && (state.currentUser.displayName || state.currentUser.name)) || "काव्य प्रेमी";
        var item = {
          id: cid,
          poemId: cKey,
          parentId: "",
          author: authorNm,
          authorEmail: getActiveEmail(),
          text: txt,
          likes: 0,
          likedBy: [],
          createdAt: Date.now()
        };
        if (window.state && Array.isArray(state.comments)) state.comments.unshift(item);
        if (typeof saveLocalCache === "function") saveLocalCache();
        if (typeof cloudSaveDoc === "function") cloudSaveDoc("comments", cid, item);
        if (typeof pushNotification === "function") {
          var myEmFbc = getActiveEmail();
          var vOwnFbc = (typeof window.kcResolvePoemOwnerEmails === "function") ? window.kcResolvePoemOwnerEmails(v) : (v.ownerEmail ? [normEm(v.ownerEmail)] : []);
          vOwnFbc = vOwnFbc.filter(function(e) { return e && e !== myEmFbc; });
          if (vOwnFbc.length) pushNotification("💬 वीडियो पर नई टिप्पणी: “" + (v.title || "वीडियो") + "”", authorNm + ": " + txt.slice(0, 72), "comment", "vid:" + v.id, vOwnFbc);
        }
        if (typeof showToast === "function") showToast("💬 टिप्पणी सहेजी गई ✓");
        renderFallbackVideoEngagement(v);
      };
    }
  }

  // [v213 SINGLE-OWNER UNIVERSAL VIDEO PLAYER]: Delegates app-native WebRTC live streams to kcOpenStudioLiveVideoPlayer!
  window.openVideoPlayer = function(id) {
    var vidIdKey = id;
    try {
      if (typeof vidIdKey === "string" && vidIdKey.indexOf("%") !== -1) {
        vidIdKey = decodeURIComponent(vidIdKey);
      }
    } catch (e) {}

    var vids = (window.state && Array.isArray(state.videos)) ? state.videos : [];
    var v = vids.find(function(x) { return x && x.id === vidIdKey; });

    if (!v || (v.isLive && !String(v.url || "").trim())) {
      if (typeof window.kcOpenStudioLiveVideoPlayer === "function") {
        window.kcOpenStudioLiveVideoPlayer.apply(this, arguments);
      }
      if (v) {
        if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("openVideoPlayer:after", { videoId: v.id, isLiveFallback: true });
        setTimeout(function() {
          var mb = document.getElementById("video-modal-body");
          if (mb && !document.getElementById("kc-video-eng-v1640")) {
            var d = document.createElement("div");
            d.id = "kc-video-eng-v1640";
            mb.appendChild(d);
          }
          if (typeof window.kcRenderVideoEngagementBox === "function") window.kcRenderVideoEngagementBox(v.id);
          else renderFallbackVideoEngagement(v);
        }, 180);
      }
      return;
    }

    var modal = document.getElementById("video-modal");
    var body = document.getElementById("video-modal-body");
    var titleEl = document.getElementById("video-modal-title");
    if (!modal || !body) return;
    if (titleEl) titleEl.textContent = v.title || "🎬 काव्य चौपाल वीडियो";

    try {
      if (typeof window.recordVideoViewUnified === "function") {
        window.recordVideoViewUnified(v.id, "click");
      } else {
        v.views = Number(v.views || 0) + 1;
      }
    } catch (e) {}

    var rawUrl = String(v.url || "").trim();
    var ytId = window.extractYouTubeId(rawUrl);
    var driveId = extractDriveFileId(rawUrl);
    var lowerUrl = rawUrl.toLowerCase();
    var isFb = (window.kcIsFacebookVideoUrl && window.kcIsFacebookVideoUrl(rawUrl)) || lowerUrl.indexOf("facebook.com/") !== -1 || lowerUrl.indexOf("fb.watch/") !== -1 || lowerUrl.indexOf("fb.com/") !== -1;
    var fbPlayUrl = (v.fbResolvedUrl || (window.kcNormalizeFacebookUrl ? window.kcNormalizeFacebookUrl(rawUrl) : rawUrl));
    var isFbReel = isFb && (v.orientation === "vertical" || (window.kcIsFacebookReelUrl && window.kcIsFacebookReelUrl(fbPlayUrl)));
    var isBlobUrl = rawUrl.indexOf("blob:") === 0;
    var isPlayableDirect = rawUrl.indexOf("data:video/") === 0 || rawUrl.indexOf("firebasestorage.googleapis.com") !== -1 || rawUrl.indexOf("res.cloudinary.com/") !== -1 || rawUrl.indexOf("/media/") !== -1 || /\.(mp4|webm|ogg|m4v|m3u8)(\?|$)/i.test(rawUrl);
    var needsChunkOrIdb = isBlobUrl || !!v.hasLocalBlob || v.cloudMode === "firestore_chunks";
    var posterAttr = (v.thumb || (ytId ? ("https://img.youtube.com/vi/" + ytId + "/hqdefault.jpg") : OFFICIAL_LOGO_URI));

    var escFn = window.kcEsc;
    var argFn = typeof kcSafeArg === "function" ? kcSafeArg : (typeof arg === "function" ? arg : function(s) { return encodeURIComponent(String(s || "")).replace(/'/g, "%27"); });

    // Smart Auto-Ratio & Zero-Zoom Fullscreen Engine (Vertical stays Portrait, Horizontal rotates Landscape — ZERO forced zoom!)
    window._kcModalVidIsVertical = false;
    window.kcExitModalVideoFullscreen = function() {
      var stg = document.querySelector(".kc-vid-fs-active");
      if (stg) stg.classList.remove("kc-vid-fs-active", "kc-fs-portrait-iframe");
      var vm = document.getElementById("video-modal");
      if (vm) vm.classList.remove("kc-modal-has-vid-fs");
      document.body.classList.remove("kc-vid-fs-open");
      var eb = document.getElementById("kc-vid-fs-exit-btn");
      if (eb) eb.remove();
      try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function() {}); } catch (e) {}
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setVideoFullscreen === "function") window.KCAndroidOrientation.setVideoFullscreen("exit"); else if (window.KCAndroidOrientation && window.KCAndroidOrientation.setMode) window.KCAndroidOrientation.setMode("portrait"); } catch (e) {}
      try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("portrait").catch(function() {}); } catch (e) {}
    };
    window.kcToggleModalVideoFullscreen = function(stageId) {
      var stg = document.getElementById(stageId || "kc-modal-player-stage");
      if (!stg) return;
      if (stg.classList.contains("kc-vid-fs-active")) {
        window.kcExitModalVideoFullscreen();
        return;
      }
      var isVert = !!window._kcModalVidIsVertical;
      var vChild = stg.querySelector("video");
      if (vChild && vChild.videoWidth > 0 && vChild.videoHeight > 0) {
        isVert = vChild.videoHeight > vChild.videoWidth;
        window._kcModalVidIsVertical = isVert;
      }
      var vm = document.getElementById("video-modal");
      if (vm) vm.classList.add("kc-modal-has-vid-fs");
      document.body.classList.add("kc-vid-fs-open");
      stg.classList.add("kc-vid-fs-active");
      stg.classList.toggle("kc-fs-portrait-iframe", !!(isVert && !vChild));
      var mode = isVert ? "portrait" : "landscape";
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setVideoFullscreen === "function") window.KCAndroidOrientation.setVideoFullscreen(mode); else if (window.KCAndroidOrientation && window.KCAndroidOrientation.setMode) window.KCAndroidOrientation.setMode(mode); } catch (e) {}
      try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock(mode).catch(function() {}); } catch (e) {}
      var oldBtn = document.getElementById("kc-vid-fs-exit-btn");
      if (oldBtn) oldBtn.remove();
      var xBtn = document.createElement("button");
      xBtn.id = "kc-vid-fs-exit-btn";
      xBtn.type = "button";
      xBtn.textContent = "↙ छोटा करें";
      xBtn.onclick = function() { window.kcExitModalVideoFullscreen(); };
      document.body.appendChild(xBtn);
    };

    var isYtShort = !!(ytId && (v.orientation === "vertical" || /youtube\.com\/shorts\//i.test(rawUrl)));
    var playerHtml = "";
    if (ytId) {
      window._kcModalVidIsVertical = isYtShort;
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isYtShort); } catch (e) {}
      var ytBoxCls = isYtShort ? "kc-video-box-vertical" : "yt-embed-box";
      playerHtml =
        '<div id="kc-modal-player-stage" class="' + ytBoxCls + '">' +
          '<iframe src="https://www.youtube.com/embed/' + escFn(ytId) + '?rel=0&playsinline=1&enablejsapi=1" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>' +
        '</div>' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin:-4px 0 10px;">' +
          '<button type="button" class="sm-btn" onclick="kcToggleModalVideoFullscreen(\'kc-modal-player-stage\')">⛶ फुल स्क्रीन (' + (isYtShort ? 'वर्टिकल' : 'हॉरिज़ॉन्टल') + ')</button>' +
          '<a href="https://www.youtube.com/watch?v=' + escFn(ytId) + '" target="_blank" rel="noopener" style="font-size:11.5px; color:var(--primary); font-weight:700; text-decoration:underline;">📺 YouTube ऐप में देखें ↗</a>' +
        '</div>';
    } else if (isFb) {
      var warmMeta = (window._kcFbWarmCache && window._kcFbWarmCache[rawUrl] && window._kcFbWarmCache[rawUrl].ok) ? window._kcFbWarmCache[rawUrl] : null;
      var fastUrl = (warmMeta && warmMeta.resolvedUrl) || v.fbResolvedUrl || fbPlayUrl;
      var isFbVert = isFbReel || !!(warmMeta && warmMeta.isReel);
      window._kcModalVidIsVertical = isFbVert;
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isFbVert); } catch (e) {}
      var directFbMp4 = v._fbDirectUrl || (warmMeta && warmMeta.directUrl) || "";
      var fbBoxCls = isFbVert ? "fb-reel-embed-box" : "yt-embed-box";
      var fbThumbSrc = v.thumb || (warmMeta && warmMeta.thumb) || "";
      var fbIframeSrc = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(fastUrl) + "&show_text=false&autoplay=true&t=0";
      if (directFbMp4) {
        playerHtml =
          '<div id="kc-fb-player-stage" class="' + fbBoxCls + '" style="background:#000;">' +
            '<video id="kc-fb-direct-video" src="' + escFn(directFbMp4) + '" poster="' + escFn(fbThumbSrc) + '" controls autoplay playsinline webkit-playsinline preload="auto" style="width:100%;height:100%;object-fit:contain;background:#000;display:block;"></video>' +
          '</div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin:-4px 0 10px;">' +
            '<button type="button" id="kc-fb-fs-btn" class="sm-btn" onclick="kcToggleModalVideoFullscreen(\'kc-fb-player-stage\')">⛶ फुल स्क्रीन</button>' +
            '<a id="kc-fb-vid-ext-lnk" href="' + escFn(fastUrl) + '" target="_blank" rel="noopener" style="font-size:11.5px; color:var(--primary); font-weight:700; text-decoration:underline;">📘 Facebook ऐप में देखें ↗</a>' +
          '</div>';
      } else {
        playerHtml =
          '<div id="kc-fb-player-stage" class="' + fbBoxCls + '" style="position:relative; background:#0F070A;">' +
            '<div id="kc-fb-fast-loader" style="position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;text-align:center;background:rgba(14,5,9,0.82);color:#FFF8EA;">' +
              (fbThumbSrc ? '<img src="' + escFn(fbThumbSrc) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.28;pointer-events:none;" />' : '') +
              '<div style="position:relative;z-index:1;font-size:28px;">⚡</div>' +
              '<div style="position:relative;z-index:1;font-size:13px;font-weight:800;color:#FEF08A;">Facebook वीडियो लोड हो रहा है…</div>' +
              '<a href="' + escFn(fastUrl) + '" target="_blank" rel="noopener" class="action-btn gold" style="position:relative;z-index:1;padding:6px 13px;font-size:11.5px;text-decoration:none;">📘 सीधे Facebook ऐप में चलाएँ ↗</a>' +
            '</div>' +
            '<iframe id="kc-fb-vid-iframe" loading="eager" src="' + fbIframeSrc + '" scrolling="no" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen" allowfullscreen onload="var l=document.getElementById(\'kc-fb-fast-loader\');if(l)l.style.display=\'none\';"></iframe>' +
          '</div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin:-4px 0 10px;">' +
            '<button type="button" id="kc-fb-fs-btn" class="sm-btn" onclick="kcToggleModalVideoFullscreen(\'kc-fb-player-stage\')">⛶ फुल स्क्रीन</button>' +
            '<a id="kc-fb-vid-ext-lnk" href="' + escFn(fastUrl) + '" target="_blank" rel="noopener" style="font-size:11.5px; color:var(--primary); font-weight:700; text-decoration:underline;">⚡ Facebook ऐप में देखें ↗</a>' +
          '</div>';
      }
    } else if (driveId) {
      var isDrvVert = (v.orientation === "vertical");
      window._kcModalVidIsVertical = isDrvVert;
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isDrvVert); } catch (e) {}
      playerHtml =
        '<div id="kc-modal-player-stage" class="' + (isDrvVert ? "kc-video-box-vertical" : "yt-embed-box") + '"><iframe src="https://drive.google.com/file/d/' + escFn(driveId) + '/preview" allow="autoplay; fullscreen" allowfullscreen></iframe></div>' +
        '<div style="text-align:right; margin:-4px 0 8px;"><button type="button" class="sm-btn" onclick="kcToggleModalVideoFullscreen(\'kc-modal-player-stage\')">⛶ फुल स्क्रीन</button></div>';
    } else if (isPlayableDirect) {
      var isDirVert = (v.orientation === "vertical");
      window._kcModalVidIsVertical = isDirVert;
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isDirVert); } catch (e) {}
      playerHtml =
        '<div id="kc-modal-player-stage" class="' + (isDirVert ? 'kc-video-box-vertical' : 'kc-vod-clean-wrap') + '">' +
          '<video id="kcs16-vod-player" src="' + escFn(rawUrl) + '" poster="' + escFn(posterAttr) + '" controls playsinline webkit-playsinline preload="metadata" style="width:100%; max-height:68vh; display:block; background:#000; object-fit:contain;"></video>' +
        '</div>' +
        '<div style="text-align:right; margin:-4px 0 8px;">' +
          '<button type="button" class="sm-btn" onclick="kcToggleModalVideoFullscreen(\'kc-modal-player-stage\')">⛶ फुल स्क्रीन</button>' +
        '</div>' +
        '<div id="kcs16-vod-loading" style="display:none; text-align:center; font-size:12px; color:var(--text-muted); margin-bottom:8px;"></div>';
    } else if (needsChunkOrIdb) {
      var isChkVert = (v.orientation === "vertical");
      window._kcModalVidIsVertical = isChkVert;
      try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isChkVert); } catch (e) {}
      playerHtml =
        '<div id="kc-modal-player-stage" class="' + (isChkVert ? "kc-video-box-vertical" : "kc-vod-clean-wrap") + '">' +
          '<div id="kcs16-vod-loading" style="padding:26px 14px; text-align:center; color:#FDE68A; font-size:13px; font-weight:700;">⏳ वीडियो लोड हो रहा है, कृपया प्रतीक्षा करें…</div>' +
          '<video id="kcs16-vod-player" poster="' + escFn(posterAttr) + '" controls playsinline webkit-playsinline preload="metadata" style="display:none; width:100%; max-height:62vh; background:#000; object-fit:contain;"></video>' +
        '</div>' +
        '<div style="text-align:right; margin:-4px 0 8px;"><button type="button" class="sm-btn" onclick="kcToggleModalVideoFullscreen(\'kc-modal-player-stage\')">⛶ फुल स्क्रीन</button></div>';
    } else if (rawUrl) {
      playerHtml =
        '<div style="text-align:center; padding:18px; background:var(--bg-elevated); border-radius:14px; border:1px solid var(--gold); margin-bottom:10px;">' +
          '<a class="action-btn primary" href="' + escFn(rawUrl) + '" target="_blank" rel="noopener">📺 वीडियो लिंक खोलें ↗</a>' +
        '</div>';
    } else {
      playerHtml =
        '<div style="text-align:center; padding:18px; background:var(--bg-elevated); border-radius:14px; border:1px solid var(--border); margin-bottom:10px; font-size:13px; color:var(--text-muted);">' +
          '🎬 इस वीडियो का मीडिया स्रोत उपलब्ध नहीं है।' +
        '</div>';
    }

    body.innerHTML =
      playerHtml +
      (v.lowerThirdPoet ? ('<div style="font-size:13px; font-weight:700; color:var(--primary); margin-bottom:4px;">✒️ ' + escFn(v.lowerThirdPoet) + (v.lowerThirdCity ? (' • ' + escFn(v.lowerThirdCity)) : '') + '</div>') : '') +
      ((v.description || v.desc) ? ('<p style="font-size:13.5px; color:var(--text-muted); margin:4px 0 10px; white-space:pre-line;">' + escFn(v.description || v.desc) + '</p>') : '') +
      '<div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin:6px 0 10px;">' +
        ((needsChunkOrIdb || isPlayableDirect) && typeof window.kcs16DownloadVideoById === "function"
          ? ('<button type="button" class="action-btn gold" style="padding:7px 13px; font-size:12px;" onclick="kcs16DownloadVideoById(\'' + argFn(v.id) + '\')">⬇️ फ़ोन गैलरी में सेव</button>')
          : ('<button type="button" class="action-btn gold" style="padding:7px 13px; font-size:12px;" onclick="kcCopyVideoLink(\'' + argFn(v.id) + '\')">🔗 लिंक कॉपी / सेव</button>')) +
        ((needsChunkOrIdb && !rawUrl && v.cloudMode !== "storage" && v.cloudMode !== "firestore_chunks" && typeof window.kcs16RetryCloudUploadById === "function")
          ? ('<button type="button" class="action-btn primary" style="padding:7px 13px; font-size:12px;" onclick="kcs16RetryCloudUploadById(\'' + argFn(v.id) + '\')">☁️ क्लाउड पर सिंक करें</button>')
          : '') +
        ((typeof window.canManageVideo === "function" && window.canManageVideo(v))
          ? ('<button type="button" class="action-btn" style="padding:7px 12px; font-size:12px; border-color:var(--gold);" onclick="closeVideoModal(); openVideoEditorModal(\'' + argFn(v.id) + '\')">✏️ एडिट करें</button>' +
             '<button type="button" class="action-btn danger" style="padding:7px 12px; font-size:12px;" onclick="kcs16DeleteVideo(\'' + argFn(v.id) + '\')">🗑️ हटाएँ</button>')
          : '') +
      '</div>' +
      '<div id="kc-video-eng-v1640"></div>';

    try {
      if (!modal.classList.contains("open") && typeof pushAppView === "function") {
        pushAppView("video");
      }
    } catch (e) {}
    modal.classList.remove("kc-modal-has-vid-fs");
    document.body.classList.remove("kc-vid-fs-open");
    modal.classList.add("open");
    if (typeof window.kcRenderVideoEngagementBox === "function") window.kcRenderVideoEngagementBox(v.id);
    else renderFallbackVideoEngagement(v);
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("openVideoPlayer:after", { videoId: v.id, isLiveFallback: false });

    var kcAutoAdaptVideoBoxRatio = function(vEl, stgEl) {
      if (!vEl || !stgEl) return;
      var applyNat = function() {
        var nw = vEl.videoWidth || 0, nh = vEl.videoHeight || 0;
        if (!nw || !nh) return;
        var isV = nh > nw;
        window._kcModalVidIsVertical = isV;
        try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(isV); } catch (e) {}
        if (!stgEl.classList.contains("kc-vid-fs-active")) {
          stgEl.className = isV ? "kc-video-box-vertical" : "yt-embed-box";
          stgEl.style.aspectRatio = nw + " / " + nh;
        }
        vEl.style.objectFit = "contain";
      };
      vEl.addEventListener("loadedmetadata", applyNat);
      if (vEl.readyState >= 1) applyNat();
    };
    var fbDirEl = document.getElementById("kc-fb-direct-video");
    if (fbDirEl) {
      kcAutoAdaptVideoBoxRatio(fbDirEl, document.getElementById("kc-fb-player-stage"));
      fbDirEl.onerror = function() {
        var stg = document.getElementById("kc-fb-player-stage");
        if (!stg) return;
        var fallUrl = v.fbResolvedUrl || fbPlayUrl;
        stg.innerHTML = '<iframe id="kc-fb-vid-iframe" loading="eager" src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(fallUrl) + '&show_text=false&autoplay=true&t=0" scrolling="no" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen" allowfullscreen></iframe>';
      };
    }
    if (isFb && !fbDirEl && typeof window.kcResolveFacebookMetaViaWorker === "function") {
      window.kcResolveFacebookMetaViaWorker(rawUrl).then(function(fbMeta) {
        if (!fbMeta || !fbMeta.ok) return;
        window._kcFbWarmCache = window._kcFbWarmCache || {};
        window._kcFbWarmCache[rawUrl] = fbMeta;
        if (fbMeta.thumb && !v.thumb) v.thumb = fbMeta.thumb;
        if (fbMeta.isReel) v.orientation = "vertical";
        if (fbMeta.resolvedUrl && fbMeta.resolvedUrl !== v.fbResolvedUrl) {
          v.fbResolvedUrl = fbMeta.resolvedUrl;
          // [v203 ADMIN-ONLY PARTIAL FB META MERGE]: Never overwrite full video doc for regular viewers!
          if (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin() && window.db && typeof ROOT_COL !== "undefined") {
            var fbPatch = { fbResolvedUrl: fbMeta.resolvedUrl, updatedAt: Date.now() };
            if (fbMeta.thumb) fbPatch.thumb = fbMeta.thumb;
            if (fbMeta.isReel) fbPatch.orientation = "vertical";
            db.collection(ROOT_COL).doc("videos").collection("items").doc(v.id).set(fbPatch, { merge: true }).catch(function() {});
          }
        }
        var extLnk = document.getElementById("kc-fb-vid-ext-lnk");
        if (extLnk && fbMeta.resolvedUrl) extLnk.href = fbMeta.resolvedUrl;
        // If direct MP4 stream found & iframe still loading, switch immediately to ultra-fast native <video>!
        var ldr = document.getElementById("kc-fb-fast-loader");
        var stg2 = document.getElementById("kc-fb-player-stage");
        if (fbMeta.directUrl && stg2 && ldr && ldr.style.display !== "none") {
          v._fbDirectUrl = fbMeta.directUrl;
          stg2.innerHTML = '<video id="kc-fb-direct-video" src="' + escFn(fbMeta.directUrl) + '" poster="' + escFn(v.thumb || fbMeta.thumb || "") + '" controls autoplay playsinline webkit-playsinline preload="auto" style="width:100%;height:100%;object-fit:contain;background:#000;display:block;"></video>';
          var dv2 = document.getElementById("kc-fb-direct-video");
          if (dv2) kcAutoAdaptVideoBoxRatio(dv2, stg2);
          if (dv2) dv2.onerror = function() {
            var uF = fbMeta.resolvedUrl || fbPlayUrl;
            stg2.innerHTML = '<iframe id="kc-fb-vid-iframe" loading="eager" src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(uF) + '&show_text=false&autoplay=true&t=0" scrolling="no" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen" allowfullscreen></iframe>';
          };
          return;
        }
        var ifr = document.getElementById("kc-fb-vid-iframe");
        if (ifr && fbMeta.resolvedUrl && (/fb\.watch\/|\/share\/[vr]\//i.test(rawUrl))) {
          var nextSrc = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(fbMeta.resolvedUrl) + "&show_text=false&autoplay=true&t=0";
          if (ifr.src !== nextSrc) ifr.src = nextSrc;
          if (fbMeta.isReel) {
            window._kcModalVidIsVertical = true;
            try { if (window.KCAndroidOrientation && typeof window.KCAndroidOrientation.setFullscreenVideoVertical === "function") window.KCAndroidOrientation.setFullscreenVideoVertical(true); } catch (e) {}
            if (ifr.parentElement) ifr.parentElement.className = "fb-reel-embed-box";
          }
        }
      }).catch(function() {});
    }

    var vpEl = document.getElementById("kcs16-vod-player");
    var ldEl = document.getElementById("kcs16-vod-loading");
    if (vpEl && isPlayableDirect) {
      kcAutoAdaptVideoBoxRatio(vpEl, document.getElementById("kc-modal-player-stage"));
      vpEl.onerror = function() {
        if (ldEl) {
          ldEl.style.display = "block";
          ldEl.innerHTML = '⚠️ यह वीडियो फ़ॉर्मेट इस फ़ोन के इन-ऐप प्लेयर में लोड नहीं हो सका। <a href="' + escFn(rawUrl) + '" target="_blank" rel="noopener" style="color:var(--primary); font-weight:700; text-decoration:underline;">बाहरी प्लेयर में चलाएँ ↗</a>';
        }
      };
    }

    if (needsChunkOrIdb && !ytId && !isFb && !driveId && !isPlayableDirect) {
      var loadFromChunks = function() {
        if (!window.db || typeof ROOT_COL === "undefined") return Promise.resolve(null);
        return db.collection(ROOT_COL).doc("video_chunks").collection(v.id).get().then(function(snap) {
          if (!snap || snap.empty) return null;
          var mime = v.mimeType || "video/mp4";
          var pieces = [];
          snap.forEach(function(d) {
            var dt = d.data() || {};
            if (d.id === "_meta") { if (dt.mime) mime = dt.mime; return; }
            if (typeof dt.i === "number" && typeof dt.d === "string") pieces.push(dt);
          });
          if (!pieces.length) return null;
          pieces.sort(function(a, b) { return a.i - b.i; });
          var byteArrays = pieces.map(function(p) {
            try {
              var bin = atob(String(p.d || "").replace(/\s+/g, ""));
              var arr = new Uint8Array(bin.length);
              for (var k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
              return arr;
            } catch (eChunk) { return new Uint8Array(0); }
          });
          return new Blob(byteArrays, { type: mime });
        }).catch(function() { return null; });
      };

      var blobPromise = (typeof window.getVideoBlobFromDB === "function" ? window.getVideoBlobFromDB(v.id) : Promise.resolve(null))
        .then(function(b) { return b || loadFromChunks(); });

      blobPromise.then(function(blob) {
        if (blob && vpEl) {
          if (ldEl) ldEl.style.display = "none";
          vpEl.style.display = "block";
          kcAutoAdaptVideoBoxRatio(vpEl, document.getElementById("kc-modal-player-stage"));
          vpEl.src = window.kcSetVideoModalBlobUrl(URL.createObjectURL(blob));
          vpEl.load();
          vpEl.play().catch(function() {});
        } else if (ldEl) {
          ldEl.textContent = "⚠️ यह स्थानीय रिकॉर्डिंग क्लाउड पर उपलब्ध नहीं मिली।";
        }
      });
    }
  };
  window.openVideoModal = window.openVideoPlayer;

  // ==================== 5. DUAL IN-APP AUTO-UPDATER (LIVE OTA + NATIVE APK SELF-INSTALLER v25.24) ====================
  function kcGetInstalledNativeInfo() {
    var info = { apkEpoch: window.KC_BUILD_EPOCH || 0, nativeRev: 0, liveEpoch: 0, liveVer: "", canInstallApk: false, supportsInAppApk: false };
    try {
      if (window.KCAppUpdater && typeof window.KCAppUpdater.getInstalledInfo === "function") {
        var parsed = JSON.parse(window.KCAppUpdater.getInstalledInfo() || "{}");
        info = Object.assign(info, parsed);
      }
    } catch (e) {}
    return info;
  }

  function kcIsMasterAdminNow() {
    try {
      if (typeof window.isMainOrMasterAdmin === "function") {
        var me = kcResolveCurrentLoginEmail("");
        if (me && window.isMainOrMasterAdmin(me)) return true;
      }
    } catch (e) {}
    return false;
  }

  function updateAboutCardUI(statusMsg, badgeText, badgeBg, showApplyBtn, nextVer, isNativeApk) {
    var verEl = document.getElementById("kc-about-ver-num");
    var instInfo = kcGetInstalledNativeInfo();
    if (verEl) {
      verEl.textContent = "v" + window.KC_APP_VERSION + (window.KC_PLAY_STORE_BUILD ? " (Google Play संस्करण ✓)" : (instInfo.supportsInAppApk ? " (इन-ऐप ऑटो-अपडेटर सक्रिय ✓)" : ""));
    }
    var hdrBadge = document.getElementById("about-app-ver-badge");
    if (hdrBadge) hdrBadge.textContent = "साहित्यिक परिवार एवं मंच • संस्करण v" + window.KC_APP_VERSION;
    var stEl = document.getElementById("kc-about-upd-status");
    if (stEl && statusMsg) stEl.textContent = statusMsg;
    var bdEl = document.getElementById("kc-about-upd-badge");
    if (bdEl && badgeText) {
      bdEl.textContent = badgeText;
      if (badgeBg) bdEl.style.background = badgeBg;
    }
    var appBtn = document.getElementById("kc-about-apply-btn");
    if (appBtn) {
      appBtn.style.display = showApplyBtn ? "inline-flex" : "none";
      if (nextVer) {
        appBtn.textContent = isNativeApk
          ? ("🚀 पूरा ऐप अपडेट करें (v" + nextVer + ")")
          : ("⬇️ अभी अपडेट करें (v" + nextVer + ")");
      }
    }
    var bcBtn = document.getElementById("kc-about-broadcast-upd-btn");
    if (bcBtn) {
      bcBtn.style.display = kcIsMasterAdminNow() ? "inline-flex" : "none";
    }
  }

  function kcRenderApkProgressModal(pct, msg, isError, isNeedPerm) {
    var ov = document.getElementById("kc-apk-upd-modal");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "kc-apk-upd-modal";
      ov.style.cssText = "position:fixed;inset:0;z-index:9999999;background:rgba(15,5,9,0.88);display:flex;align-items:center;justify-content:center;padding:18px;font-family:'Noto Sans Devanagari',sans-serif;";
      document.body.appendChild(ov);
    }
    var safePct = Math.max(0, Math.min(100, Number(pct || 0)));
    var btnHtml = "";
    if (isNeedPerm) {
      btnHtml =
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;">' +
          '<button type="button" onclick="if(window.KCAppUpdater&&window.KCAppUpdater.openInstallPermissionSettings)window.KCAppUpdater.openInstallPermissionSettings();" style="padding:9px 16px;border-radius:999px;border:none;background:linear-gradient(135deg,#F6DA86,#C6922C);color:#26070B;font-weight:800;font-size:13px;cursor:pointer;">🔓 अनुमति चालू करें</button>' +
          '<button type="button" onclick="var m=document.getElementById(\'kc-apk-upd-modal\');if(m)m.remove();" style="padding:9px 14px;border-radius:999px;border:1px solid rgba(254,240,138,0.5);background:transparent;color:#FEF9C3;font-weight:700;font-size:12.5px;cursor:pointer;">बंद करें</button>' +
        '</div>';
    } else if (isError) {
      btnHtml =
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;">' +
          '<button type="button" onclick="var m=document.getElementById(\'kc-apk-upd-modal\');if(m)m.remove();if(window.kcApplyPendingOtaUpdate)window.kcApplyPendingOtaUpdate();" style="padding:9px 16px;border-radius:999px;border:none;background:linear-gradient(135deg,#F6DA86,#C6922C);color:#26070B;font-weight:800;font-size:13px;cursor:pointer;">🔄 पुनः प्रयास करें</button>' +
          '<button type="button" onclick="var m=document.getElementById(\'kc-apk-upd-modal\');if(m)m.remove();" style="padding:9px 14px;border-radius:999px;border:1px solid rgba(254,240,138,0.5);background:transparent;color:#FEF9C3;font-weight:700;font-size:12.5px;cursor:pointer;">बंद करें</button>' +
        '</div>';
    }
    ov.innerHTML =
      '<div style="width:100%;max-width:390px;background:linear-gradient(155deg,#5B1118,#24070C);color:#FFF9EC;border:2px solid #F7DC8B;border-radius:22px;padding:22px 18px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.65);">' +
        '<div style="font-size:44px;margin-bottom:6px;">' + (isError ? '⚠️' : (isNeedPerm ? '🔓' : '🚀')) + '</div>' +
        '<div style="font-size:19px;font-weight:900;color:#FDE68A;margin-bottom:6px;">काव्य चौपाल इन-ऐप अपडेट</div>' +
        '<div style="font-size:13px;color:#FFF5E1;line-height:1.55;margin-bottom:14px;">' + kcEsc(String(msg || "अपडेट तैयार हो रहा है…")) + '</div>' +
        '<div style="height:10px;border-radius:999px;background:rgba(255,255,255,0.18);overflow:hidden;margin-bottom:6px;">' +
          '<div style="height:100%;width:' + safePct + '%;background:linear-gradient(90deg,#FDE047,#4ADE80);transition:width 0.2s ease;"></div>' +
        '</div>' +
        '<div style="font-size:12px;font-weight:800;color:#FDE047;">' + safePct + '%</div>' +
        btnHtml +
      '</div>';
  }

  window.__kcOnNativeApkProgress = function(status, pct, msg) {
    var pw = document.getElementById("kc-about-apk-prog-wrap");
    var pt = document.getElementById("kc-about-apk-prog-txt");
    var pb = document.getElementById("kc-about-apk-prog-bar");
    if (pw) pw.style.display = "block";
    if (pt && msg) pt.textContent = msg;
    if (pb) pb.style.width = Math.max(4, Math.min(100, Number(pct || 0))) + "%";

    if (status === "downloading" || status === "verifying") {
      kcRenderApkProgressModal(pct, msg || "ऐप अपडेट डाउनलोड हो रहा है…", false, false);
    } else if (status === "need_perm") {
      kcRenderApkProgressModal(100, msg || "एक बार 'Allow from this source' अनुमति चालू करें, वापस आते ही इंस्टॉल शुरू हो जाएगा।", false, true);
    } else if (status === "installing") {
      kcRenderApkProgressModal(100, msg || "पैकेज तैयार है ✓ — अब Android स्क्रीन पर 'Update / इंस्टॉल करें' दबाएँ।", false, false);
      setTimeout(function() {
        var m = document.getElementById("kc-apk-upd-modal");
        if (m) m.remove();
      }, 4500);
    } else if (status === "error") {
      kcRenderApkProgressModal(0, "अपडेट विफल: " + (msg || "इंटरनेट जाँचकर पुनः प्रयास करें"), true, false);
      updateAboutCardUI("⚠️ अपडेट त्रुटि: " + (msg || "पुनः प्रयास करें"), "त्रुटि", "rgba(220,38,38,0.18)", true);
    }
  };

  window.__kcOnNativeUpdateStatus = function(status, msg) {
    if (status === "progress") {
      updateAboutCardUI("⏳ " + (msg || "नई फ़ाइल डाउनलोड व इंस्टॉल हो रही है…"), "इंस्टॉल जारी", "rgba(245,158,11,0.22)", false);
    } else if (status === "error") {
      var c = document.getElementById("kc-upd-curtain");
      if (c) c.remove();
      updateAboutCardUI("⚠️ नेटिव अपडेट विफल: " + (msg || "पुनः प्रयास करें"), "त्रुटि", "rgba(220,38,38,0.18)", true);
      if (typeof showToast === "function") showToast("⚠️ अपडेट त्रुटि: " + (msg || ""));
    }
  };

  function applyOtaNow() {
    if (window.KC_PLAY_STORE_BUILD) {
      try { window.open(window.KC_PLAY_STORE_URL || "https://play.google.com/store/apps/details?id=com.kavyachaupal.app", "_blank"); } catch (e) {}
      return;
    }
    if (!_pendingRemoteUpdate || (!_pendingRemoteUpdate.html && !_pendingRemoteUpdate.downloadUrl && !_pendingRemoteUpdate.apkUrl)) {
      if (typeof showToast === "function") showToast("ℹ️ अभी कोई नया अपडेट लोड नहीं हुआ है");
      return;
    }
    var upd = _pendingRemoteUpdate;
    var barOld = document.getElementById("kc-update-available-bar");
    if (barOld) barOld.remove();

    // MODE A: FULL NATIVE ANDROID APK SELF-UPDATE INSIDE THE APP (ZERO EXTERNAL LINKS!)
    if (upd.mode === "native_apk") {
      if (window.KCAppUpdater && typeof window.KCAppUpdater.downloadAndInstallApk === "function" && upd.apkUrl) {
        updateAboutCardUI("🚀 पूरा ऐप अपडेट v" + upd.version + " ऐप के अंदर डाउनलोड हो रहा है…", "डाउनलोड जारी", "rgba(245,158,11,0.22)", false);
        kcRenderApkProgressModal(3, "काव्य चौपाल v" + upd.version + " डाउनलोड शुरू हो रहा है…", false, false);
        var apkRes = String(window.KCAppUpdater.downloadAndInstallApk(upd.apkUrl, String(upd.version)) || "");
        if (apkRes.indexOf("STARTED") === 0 || apkRes === "BUSY") return;
        kcRenderApkProgressModal(0, "अपडेट प्रारंभ त्रुटि: " + apkRes, true, false);
        return;
      }
      if (typeof showToast === "function") showToast("⚡ लाइव वेब अपडेट लगाया जा रहा है (पूर्ण नेटिव अपडेट के लिए v25.25+ APK आवश्यक है)");
    }

    // MODE B: INSTANT 3-SECOND LIVE OTA WEB UPDATE (NO APK PROMPT NEEDED!)
    updateAboutCardUI("⏳ नया संस्करण v" + upd.version + " पुरानी फ़ाइल बदलकर स्थायी रूप से इंस्टॉल हो रहा है…", "इंस्टॉल जारी...", "rgba(245,158,11,0.22)", false);
    if (typeof showToast === "function") showToast("⏳ नया संस्करण v" + upd.version + " इंस्टॉल हो रहा है…");

    try {
      var curt = document.createElement("div");
      curt.id = "kc-upd-curtain";
      curt.style.cssText = "position:fixed;inset:0;z-index:9999999;background:linear-gradient(160deg,#3E0B14,#14081A);color:#FEF08A;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:sans-serif;text-align:center;padding:24px;";
      curt.innerHTML = "<div style='font-size:48px;margin-bottom:10px;'>🪔</div><div style='font-size:20px;font-weight:800;'>काव्य चौपाल v" + kcEsc(upd.version || "") + " इंस्टॉल हो रहा है…</div><div style='font-size:12.5px;color:#FDE68A;margin-top:8px;'>पुरानी फ़ाइल नई से बदलकर ऐप ताज़ा शुरू होगा</div>";
      document.body.appendChild(curt);
    } catch (e) {}

    if (window.KCAppUpdater && typeof window.KCAppUpdater.installUpdateFromUrl === "function" && upd.downloadUrl) {
      try {
        try { localStorage.removeItem("kc_applied_bundle_epoch"); } catch (e) {}
        var res = String(window.KCAppUpdater.installUpdateFromUrl(upd.downloadUrl, String(upd.epoch), String(upd.version)) || "");
        if (res.indexOf("STARTED") === 0) return;
      } catch (e) {}
    }

    function isValidOtaHtmlPayload(h) {
      return !!(h && typeof h === "string" && h.length >= 300000 && h.indexOf("<!DOCTYPE html>") !== -1 && h.indexOf("KC_BUILD_EPOCH") !== -1 && h.toLowerCase().indexOf("</html>") !== -1);
    }

    var ensureHtmlPromise = isValidOtaHtmlPayload(upd.html)
      ? Promise.resolve(upd.html)
      : fetch(kcGetWorkerOtaBundleUrl(true), { cache: "no-store" })
          .then(function(r) { return r.ok ? r.text() : Promise.reject(r.status); })
          .then(function(txt) {
            if (!isValidOtaHtmlPayload(txt)) throw new Error("invalid_ota_bundle");
            upd.html = txt;
            return txt;
          });

    ensureHtmlPromise
      .then(function(validHtml) {
        return saveOtaBundleToIdb(validHtml, upd.epoch, upd.version)
          .catch(function() {})
          .then(function() {
            setTimeout(function() { kcSwapLiveOtaHtml(validHtml); }, 120);
          });
      })
      .catch(function() {
        var cOld = document.getElementById("kc-upd-curtain");
        if (cOld) cOld.remove();
        updateAboutCardUI("⚠️ अपडेट डाउनलोड पूरा नहीं हो सका। कृपया इंटरनेट जाँचकर पुनः प्रयास करें।", "पुनः प्रयास करें", "rgba(220,38,38,0.18)", true, upd.version, false);
        if (typeof showToast === "function") showToast("⚠️ अपडेट डाउनलोड विफल — कृपया पुनः प्रयास करें");
      });
  }
  window.kcApplyPendingOtaUpdate = applyOtaNow;

  window.kcBroadcastUpdatePushToAll = function() {
    if (!kcIsMasterAdminNow()) {
      if (typeof showToast === "function") showToast("⚠️ यह सुविधा केवल मुख्य एडमिन के लिए है");
      return;
    }
    if (typeof window.kcSendFreePush !== "function") {
      if (typeof showToast === "function") showToast("⚠️ पुश सर्वर तैयार नहीं है");
      return;
    }
    var verTxt = (_pendingRemoteUpdate && _pendingRemoteUpdate.version) ? _pendingRemoteUpdate.version : window.KC_APP_VERSION;
    if (typeof showToast === "function") showToast("📢 सभी सदस्यों को v" + verTxt + " अपडेट सूचना भेजी जा रही है…");
    window.kcSendFreePush({
      type: "app_update",
      title: "✨ काव्य चौपाल नया अपडेट v" + verTxt + " उपलब्ध!",
      body: "ऐप खोलकर एक क्लिक में नया अपडेट सीधे ऐप के अंदर से इंस्टॉल करें (बिना किसी बाहरी लिंक के)।",
      targetId: "app_update_" + verTxt,
      broadcastAll: true
    }).then(function(res) {
      if (res && res.ok) {
        if (typeof showToast === "function") showToast("🎉 सभी सदस्यों के फ़ोन पर अपडेट सूचना भेज दी गई ✓");
      } else {
        if (typeof showToast === "function") showToast("⚠️ अपडेट सूचना भेजने में समस्या आई");
      }
    });
  };

  /* [v203 CLEANUP]: Removed unused dead resolveFreshIndexUrl() */

  function kcFetchLatestApkManifestFast(forceFresh) {
    var workerBase = ((window.state && state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
    var mUrl = workerBase + "/apk-manifest" + (forceFresh ? "?fresh=1&t=" + Date.now() : "");
    return fetch(mUrl, { cache: "no-store" })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(d) {
        if (d && d.ok && (d.nativeRev || d.buildEpoch || d.appVersion)) return d;
        return null;
      })
      .catch(function() { return null; });
  }

  function kcPresentAutoUpdateUI(upd, fromManualClick) {
    var needsNativeApk = (upd.mode === "native_apk");
    var remoteVer = upd.version || "नया";
    var msgTxt = needsNativeApk
      ? ("🚀 नया APK संस्करण v" + remoteVer + " तैयार होकर ऐप तक पहुँच चुका है! किसी बाहरी लिंक के बिना सीधे यहीं से 1 क्लिक में डाउनलोड व इंस्टॉल करें।")
      : ("✨ नया लाइव अपडेट v" + remoteVer + " उपलब्ध है! नीचे 'अभी अपडेट करें' दबाते ही 3 सेकंड में ऐप अपडेट हो जाएगा।");

    updateAboutCardUI(
      msgTxt,
      (needsNativeApk ? "नया APK v" : "नया अपडेट v") + remoteVer,
      "rgba(245,158,11,0.22)",
      true,
      remoteVer,
      needsNativeApk
    );

    if (fromManualClick && typeof showToast === "function") {
      showToast((needsNativeApk ? "🚀 नया APK v" : "✨ नया अपडेट v") + remoteVer + " मिल गया! 'अभी अपडेट करें' दबाएँ");
    }

    var oldBar = document.getElementById("kc-update-available-bar");
    if (oldBar) oldBar.remove();
    var bar = document.createElement("div");
    bar.id = "kc-update-available-bar";
    bar.style.cssText =
      "position:fixed;top:52px;left:10px;right:10px;z-index:9996;" +
      "display:flex;align-items:center;justify-content:space-between;gap:8px;" +
      "padding:9px 13px;border-radius:14px;background:linear-gradient(135deg,#14532D,#166534);color:#FEF9C3;" +
      "border:1.5px solid #FDE047;font-size:12px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.42);";
    bar.innerHTML =
      '<span>' + (needsNativeApk ? '🚀 नया APK अपडेट v' : '✨ नया अपडेट v') + kcEsc(remoteVer) + ' आ गया है</span>' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
        '<button type="button" id="kc-do-update-now" style="padding:5px 11px;border-radius:999px;border:none;background:#FDE047;color:#1F0B04;font-size:11.5px;font-weight:900;cursor:pointer;">⬇️ अभी अपडेट करें</button>' +
        '<button type="button" id="kc-dismiss-upd-bar" style="padding:4px 8px;border-radius:999px;border:1px solid rgba(254,240,138,0.5);background:transparent;color:#FEF9C3;font-size:11px;cursor:pointer;">✕</button>' +
      '</div>';
    document.body.appendChild(bar);
    var _updBtn = bar.querySelector("#kc-do-update-now"); if (_updBtn) _updBtn.onclick = applyOtaNow;
    var _disBtn = bar.querySelector("#kc-dismiss-upd-bar"); if (_disBtn) _disBtn.onclick = function() { bar.remove(); };

    // On brand-new APK release, surface an automatic one-time in-app prompt modal (never interrupts calls/studio!)
    var promptKey = "kc_seen_apk_prompt_" + String(upd.nativeRev || upd.epoch || remoteVer);
    var alreadyPrompted = false;
    try { alreadyPrompted = (localStorage.getItem(promptKey) === "1"); } catch (e) {}
    if (needsNativeApk && !fromManualClick && !alreadyPrompted && !(typeof window.kcIsMediaBusy === "function" && window.kcIsMediaBusy())) {
      try { localStorage.setItem(promptKey, "1"); } catch (e) {}
      if (!document.getElementById("kc-auto-apk-modal-2554")) {
        var ov = document.createElement("div");
        ov.id = "kc-auto-apk-modal-2554";
        ov.style.cssText = "position:fixed;inset:0;z-index:99985;background:rgba(12,4,7,0.78);display:flex;align-items:center;justify-content:center;padding:16px;";
        ov.innerHTML =
          '<div style="width:100%;max-width:390px;background:var(--bg-elevated,#FFFDF7);color:var(--text,#26160D);border:2px solid var(--gold,#C6922C);border-radius:20px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.5);text-align:center;">' +
            '<div style="font-size:36px;margin-bottom:6px;">🚀</div>' +
            '<div class="font-royal" style="font-size:20px;color:var(--primary,#7B1620);margin-bottom:6px;">काव्य चौपाल नया APK v' + kcEsc(remoteVer) + ' तैयार है!</div>' +
            '<div style="font-size:13px;color:var(--text-muted,#6B5342);line-height:1.6;margin-bottom:14px;">नए सुधार व तेज़ प्रदर्शन के साथ ताज़ा APK सीधे ऐप तक पहुँच चुका है। बिना किसी बाहरी लिंक के 1 टैप में अपडेट करें।</div>' +
            '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
              '<button type="button" id="kc-modal-apk-go" class="action-btn primary" style="padding:10px 18px;font-size:13.5px;">⬇️ अभी अपडेट करें</button>' +
              '<button type="button" id="kc-modal-apk-later" class="action-btn" style="padding:10px 14px;font-size:12.5px;">बाद में</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(ov);
        var bGo = ov.querySelector("#kc-modal-apk-go");
        var bLat = ov.querySelector("#kc-modal-apk-later");
        if (bGo) bGo.onclick = function() { ov.remove(); applyOtaNow(); };
        if (bLat) bLat.onclick = function() { ov.remove(); };
      }
    }
  }

  /* ==================== [v26.05] HYBRID AUTO-UPDATER: DIRECT MINOR OTA + IN-APP MAJOR APK ==================== */
  var _kcSilentOtaAttemptedEpoch = 0;

  function kcIsUserIdleForDirectOtaReload() {
    if (typeof window.kcIsMediaBusy === "function" && window.kcIsMediaBusy()) return false;
    if (typeof window.isUserTypingInForm === "function" && window.isUserTypingInForm()) return false;
    if (document.querySelector(".modal-overlay.open")) return false;
    var activeTab = (window.state && state.activeTab) || "poems";
    if (activeTab === "manch" && window.state && state.manchSub === "studio") return false;
    return true;
  }

  function kcShowStagedMinorReadyBar(verStr) {
    var oldBar = document.getElementById("kc-update-available-bar");
    if (oldBar) oldBar.remove();
    var bar = document.createElement("div");
    bar.id = "kc-update-available-bar";
    bar.style.cssText =
      "position:fixed;top:52px;left:10px;right:10px;z-index:9996;" +
      "display:flex;align-items:center;justify-content:space-between;gap:8px;" +
      "padding:8px 13px;border-radius:14px;background:linear-gradient(135deg,#14532D,#166534);color:#FEF9C3;" +
      "border:1.5px solid #FDE047;font-size:12px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.42);";
    bar.innerHTML =
      '<span>✨ नया सुधार v' + kcEsc(verStr || "") + ' सीधे तैयार है (अगली बार खुलते ही स्वतः लागू होगा)</span>' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
        '<button type="button" id="kc-apply-staged-now" style="padding:5px 11px;border-radius:999px;border:none;background:#FDE047;color:#1F0B04;font-size:11.5px;font-weight:900;cursor:pointer;">⚡ अभी लागू करें</button>' +
        '<button type="button" id="kc-dismiss-upd-bar" style="padding:4px 8px;border-radius:999px;border:1px solid rgba(254,240,138,0.5);background:transparent;color:#FEF9C3;font-size:11px;cursor:pointer;">✕</button>' +
      '</div>';
    document.body.appendChild(bar);
    var btn = bar.querySelector("#kc-apply-staged-now");
    if (btn) btn.onclick = function() {
      bar.remove();
      if (window.KCAppUpdater && typeof window.KCAppUpdater.applyStagedLiveNow === "function") {
        window.KCAppUpdater.applyStagedLiveNow();
      } else {
        location.reload();
      }
    };
    var dis = bar.querySelector("#kc-dismiss-upd-bar");
    if (dis) dis.onclick = function() { bar.remove(); };
  }

  window.__kcOnNativeOtaStaged = function(verStr, epochStr) {
    try {
      updateAboutCardUI(
        "✅ नया सुधार v" + verStr + " डाउनलोड होकर तैयार है — सीधे लागू किया जा रहा है।",
        "सुधार तैयार ✓",
        "rgba(34,197,94,0.18)",
        false
      );
      if (kcIsUserIdleForDirectOtaReload()) {
        if (typeof showToast === "function") showToast("✨ नया सुधार v" + verStr + " सीधे लागू हो रहा है…");
        setTimeout(function() {
          if (kcIsUserIdleForDirectOtaReload() && window.KCAppUpdater && typeof window.KCAppUpdater.applyStagedLiveNow === "function") {
            window.KCAppUpdater.applyStagedLiveNow();
          } else {
            kcShowStagedMinorReadyBar(verStr);
          }
        }, 1400);
      } else {
        kcShowStagedMinorReadyBar(verStr);
      }
    } catch (e) {}
  };

  function kcGetWorkerOtaBundleUrl(forceFresh) {
    var workerBase = ((window.state && state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
    return workerBase + "/ota-bundle" + (forceFresh ? "?fresh=1&t=" + Date.now() : "");
  }

  function kcRunDirectMinorOta(upd, fromManualClick) {
    var remoteVer = upd.version || "नया";
    var remoteEpoch = Number(upd.epoch || 0);
    var nativeOtaUrl = upd.downloadUrl || kcGetWorkerOtaBundleUrl(!!fromManualClick);
    var webOtaUrl = kcGetWorkerOtaBundleUrl(!!fromManualClick);

    // Manual click from About -> instant 3-second visible install!
    if (fromManualClick) {
      if (window.KCAppUpdater && typeof window.KCAppUpdater.installUpdateFromUrl === "function" && nativeOtaUrl) {
        applyOtaNow();
        return;
      }
      updateAboutCardUI("⏳ छोटा सुधार v" + remoteVer + " सीधे डाउनलोड व लागू हो रहा है…", "अपडेट जारी...", "rgba(245,158,11,0.22)", false);
      fetch(webOtaUrl, { cache: "no-store" })
        .then(function(r) { return r.ok ? r.text() : Promise.reject(r.status); })
        .then(function(htmlTxt) {
          if (!htmlTxt || htmlTxt.length < 300000 || htmlTxt.indexOf("<!DOCTYPE html>") === -1 || htmlTxt.indexOf("KC_BUILD_EPOCH") === -1 || htmlTxt.toLowerCase().indexOf("</html>") === -1) throw new Error("invalid_or_truncated_bundle");
          upd.html = htmlTxt;
          applyOtaNow();
        })
        .catch(function() {
          kcPresentAutoUpdateUI(upd, true);
        });
      return;
    }

    // Automatic silent background update on app open (never interrupts active calls/studio!)
    if (_kcSilentOtaAttemptedEpoch === remoteEpoch) return;
    if (typeof window.kcIsMediaBusy === "function" && window.kcIsMediaBusy()) return;
    _kcSilentOtaAttemptedEpoch = remoteEpoch;

    // 1. Native Android APK silent staging (zero UI freeze, zero APK install dialog!)
    if (window.KCAppUpdater && typeof window.KCAppUpdater.stageUpdateSilently === "function" && nativeOtaUrl) {
      try {
        try { localStorage.removeItem("kc_applied_bundle_epoch"); } catch (e) {}
        var stRes = String(window.KCAppUpdater.stageUpdateSilently(nativeOtaUrl, String(remoteEpoch), String(remoteVer)) || "");
        if (stRes.indexOf("STARTED") === 0) return;
      } catch (e) {}
    }

    // 2. Web / PWA / Legacy APK direct IndexedDB background staging via CORS-safe Worker /ota-bundle
    fetch(webOtaUrl, { cache: "no-store" })
      .then(function(r) { return r.ok ? r.text() : Promise.reject(r.status); })
      .then(function(htmlTxt) {
        if (!htmlTxt || htmlTxt.length < 300000 || htmlTxt.indexOf("<!DOCTYPE html>") === -1 || htmlTxt.indexOf("KC_BUILD_EPOCH") === -1 || htmlTxt.toLowerCase().indexOf("</html>") === -1) return;
        upd.html = htmlTxt;
        return saveOtaBundleToIdb(htmlTxt, remoteEpoch, remoteVer).then(function() {
          if (kcIsUserIdleForDirectOtaReload()) {
            if (typeof showToast === "function") showToast("✨ नया सुधार v" + remoteVer + " सीधे लागू हो रहा है…");
            setTimeout(function() {
              if (kcIsUserIdleForDirectOtaReload()) {
                kcSwapLiveOtaHtml(htmlTxt);
              } else {
                kcShowStagedMinorReadyBar(remoteVer);
              }
            }, 1400);
          } else {
            kcShowStagedMinorReadyBar(remoteVer);
          }
        });
      })
      .catch(function() {});
  }

  var _kcLastAutoUpdCheckAt = 0;
  function checkForAppUpdate(fromManualClick) {
    _kcLastAutoUpdCheckAt = Date.now();
    if (window.KC_PLAY_STORE_BUILD) {
      if (fromManualClick) {
        updateAboutCardUI("▶️ यह Google Play Store संस्करण है — सभी अपडेट सीधे Play Store से सुरक्षित प्राप्त होते हैं।", "Play Store सुरक्षित ✓", "rgba(34,197,94,0.16)", false);
        try { window.open(window.KC_PLAY_STORE_URL || "https://play.google.com/store/apps/details?id=com.kavyachaupal.app", "_blank"); } catch (e) {}
      }
      return;
    }
    if (fromManualClick) {
      updateAboutCardUI("🔍 सर्वर पर नए सुधार (लाइव OTA) व APK अपडेट की जाँच हो रही है...", "जाँच जारी", "rgba(245,158,11,0.18)", false);
    }
    var instInfo = kcGetInstalledNativeInfo();
    var localNativeRev = Number(instInfo.nativeRev || 0);
    var localEffectiveEpoch = Math.max(
      Number(window.KC_BUILD_EPOCH || 0),
      Number(instInfo.apkEpoch || 0),
      Number(instInfo.liveEpoch || 0)
    );

    // STEP 1 (Ultra-Fast ~350 byte Manifest Check via Cloudflare Edge Worker!)
    kcFetchLatestApkManifestFast(!!fromManualClick).then(function(man) {
      if (man) {
        var mNativeRev = Number(man.nativeRev || 0);
        var mEpoch = Number(man.buildEpoch || 0);
        var mVer = String(man.appVersion || "नया");
        var mApkUrl = String(man.apkUrl || window.KC_APK_RELEASE_URL);
        var mOtaUrl = String(man.otaUrl || kcGetWorkerOtaBundleUrl(!!fromManualClick));

        // ROUTE A — MAJOR / NATIVE UPDATE (Android NativeRev increased -> In-App APK Download & Direct Install!)
        var needsMajorApk = !!(instInfo.supportsInAppApk && mNativeRev > 0 && localNativeRev > 0 && mNativeRev > localNativeRev);
        if (needsMajorApk) {
          _pendingRemoteUpdate = {
            mode: "native_apk",
            html: "",
            epoch: mEpoch,
            version: mVer,
            nativeRev: mNativeRev,
            downloadUrl: mOtaUrl,
            apkUrl: mApkUrl
          };
          kcPresentAutoUpdateUI(_pendingRemoteUpdate, fromManualClick);
          return;
        }

        // ROUTE B — MINOR / FEATURE / UI FIX (Same NativeRev, higher BuildEpoch -> Direct Automatic Live OTA!)
        var needsMinorOta = !!(mEpoch > 0 && mEpoch > localEffectiveEpoch);
        if (needsMinorOta) {
          _pendingRemoteUpdate = {
            mode: "ota",
            html: "",
            epoch: mEpoch,
            version: mVer,
            nativeRev: mNativeRev,
            downloadUrl: mOtaUrl,
            apkUrl: mApkUrl
          };
          kcRunDirectMinorOta(_pendingRemoteUpdate, fromManualClick);
          return;
        }

        // Already on the latest version & epoch!
        _pendingRemoteUpdate = null;
        if (fromManualClick) {
          updateAboutCardUI("✅ आपका ऐप नवीनतम संस्करण (v" + window.KC_APP_VERSION + ") पर है। कोई नया अपडेट लंबित नहीं है।", "नवीनतम ✓", "rgba(34,197,94,0.16)", false);
          if (typeof showToast === "function") showToast("✅ ऐप पहले से नवीनतम वर्ज़न v" + window.KC_APP_VERSION + " पर है");
        }
        return;
      }

      // STEP 2 Fallback (only if Edge Manifest was unreachable): fetch OTA bundle from Worker directly
      var fallbackOtaUrl = kcGetWorkerOtaBundleUrl(!!fromManualClick);
      fetch(fallbackOtaUrl, { cache: "no-store" })
        .then(function(r) { return r.ok ? r.text() : Promise.reject(r.status); })
        .then(function(remoteHtml) {
          if (!remoteHtml || remoteHtml.length < 300000 || remoteHtml.indexOf("<!DOCTYPE html>") === -1 || remoteHtml.indexOf("KC_BUILD_EPOCH") === -1 || remoteHtml.toLowerCase().indexOf("</html>") === -1) {
            if (fromManualClick) updateAboutCardUI("✅ आपका ऐप नवीनतम संस्करण (v" + window.KC_APP_VERSION + ") पर है।", "अद्यतन ✓", "rgba(34,197,94,0.16)", false);
            return;
          }
          var mEp = remoteHtml.match(/KC_BUILD_EPOCH\s*=\s*(\d+)/);
          var mVer2 = remoteHtml.match(/KC_APP_VERSION\s*=\s*["']([^"']+)["']/);
          var mNRev = remoteHtml.match(/KC_REQUIRED_NATIVE_REV\s*=\s*(\d+)/);
          var mApk = remoteHtml.match(/KC_APK_RELEASE_URL\s*=\s*["']([^"']+)["']/);

          var remoteEpoch = mEp ? parseInt(mEp[1], 10) : 0;
          var remoteVer = (mVer2 && mVer2[1]) ? mVer2[1] : "नया";
          var remoteNativeRev = mNRev ? parseInt(mNRev[1], 10) : 0;
          var remoteApkUrl = (mApk && mApk[1]) ? mApk[1] : window.KC_APK_RELEASE_URL;

          var needsNativeApk = !!(instInfo.supportsInAppApk && remoteNativeRev > 0 && localNativeRev > 0 && remoteNativeRev > localNativeRev);
          var needsOtaWeb = !!(remoteEpoch && remoteEpoch > localEffectiveEpoch);

          if (!needsNativeApk && !needsOtaWeb) {
            _pendingRemoteUpdate = null;
            if (fromManualClick) {
              updateAboutCardUI("✅ आपका ऐप नवीनतम संस्करण (v" + window.KC_APP_VERSION + ") पर है। कोई नया अपडेट लंबित नहीं है।", "नवीनतम ✓", "rgba(34,197,94,0.16)", false);
              if (typeof showToast === "function") showToast("✅ ऐप पहले से नवीनतम वर्ज़न v" + window.KC_APP_VERSION + " पर है");
            }
            return;
          }

          _pendingRemoteUpdate = {
            mode: needsNativeApk ? "native_apk" : "ota",
            html: remoteHtml,
            epoch: remoteEpoch,
            version: remoteVer,
            nativeRev: remoteNativeRev,
            downloadUrl: fallbackOtaUrl,
            apkUrl: remoteApkUrl
          };
          if (needsNativeApk) kcPresentAutoUpdateUI(_pendingRemoteUpdate, fromManualClick);
          else kcRunDirectMinorOta(_pendingRemoteUpdate, fromManualClick);
        })
        .catch(function() {
          if (fromManualClick) {
            updateAboutCardUI("⚠️ इंटरनेट कनेक्शन या सर्वर से संपर्क नहीं हो सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।", "नेटवर्क जाँचें", "rgba(220,38,38,0.16)", false);
          }
        });
    });
  }
  window.kcCheckAppUpdateFromAbout = function() { checkForAppUpdate(true); };

  // ==================== 6. NATIVE CALL RINGING & FCM PUSH ENGINE (v25.16) ====================
  var _kcLastTokenWriteAt = 0;
  var _kcLastSavedTokenSig = "";
  var _kcLastNativeEmailSent = "__unset__";

  function kcResolveCurrentLoginEmail(emailOverride) {
    if (emailOverride && String(emailOverride).trim()) {
      return normEm(emailOverride);
    }
    var cand = "";
    try {
      var meId = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
      if (meId && meId.email) cand = meId.email;
    } catch (e) {}
    if (!cand) {
      try { if (window.state && state.currentUser && state.currentUser.email) cand = state.currentUser.email; } catch (e) {}
    }
    if (!cand) {
      try { if (window.auth && auth.currentUser && auth.currentUser.email) cand = auth.currentUser.email; } catch (e) {}
    }
    if (!cand) {
      try {
        var rawCache = localStorage.getItem("kc_instant_auth_session_v1") || localStorage.getItem("kc_auth_session_v1") || localStorage.getItem("kc_saved_user_v1") || "";
        if (rawCache && rawCache.indexOf("{") === 0) {
          var objC = JSON.parse(rawCache);
          if (objC && objC.email) cand = objC.email;
        }
      } catch (e) {}
    }
    return normEm(cand);
  }

  window.kcResetTokenSyncGuard = function() {
    _kcLastSavedTokenSig = "";
    _kcLastNativeEmailSent = "__unset__";
    _kcLastTokenWriteAt = 0;
  };

  function kcSaveFcmTokenToFirestore(tk, emailOverride, forceNow) {
    if (!tk || tk.length < 15) return;
    window.KC_NATIVE_FCM_TOKEN = tk;
    try {
      if (localStorage.getItem("kc_native_fcm_token") !== tk) {
        localStorage.setItem("kc_native_fcm_token", tk);
      }
    } catch (e) {}
    if (!window.db || typeof ROOT_COL === "undefined") return;

    var em = kcResolveCurrentLoginEmail(emailOverride);
    if (!em) return; // [v25.26] NEVER clutter Firestore or burn Writes with useless "guest" tokens!
    var finalEm = em;
    var nowMs = Date.now();
    var tokenSig = tk + "|" + finalEm;

    // [v127 7-DAY PERSISTENT FCM DEDUPE]: Eliminates 2 redundant Firestore writes on every single app launch!
    var _skipFsFcmWrite = false;
    try {
      var _prevFsFcm = JSON.parse(localStorage.getItem("kc_fs_fcm_saved_v1") || "null");
      if (!forceNow && _prevFsFcm && _prevFsFcm.sig === tokenSig && (nowMs - Number(_prevFsFcm.at || 0)) < 7 * 86400000) {
        _skipFsFcmWrite = true;
      }
    } catch (eLsFcm) {}
    if (!forceNow && _kcLastSavedTokenSig === tokenSig && (nowMs - _kcLastTokenWriteAt) < 600000) {
      return;
    }
    if (forceNow && _kcLastSavedTokenSig === tokenSig && (nowMs - _kcLastTokenWriteAt) < 3000) {
      return;
    }
    _kcLastTokenWriteAt = nowMs;
    _kcLastSavedTokenSig = tokenSig;

    if (_kcLastNativeEmailSent !== finalEm) {
      _kcLastNativeEmailSent = finalEm;
      try {
        if (window.KCNativeNotify && typeof window.KCNativeNotify.setLoggedInEmail === "function") {
          window.KCNativeNotify.setLoggedInEmail(em || "");
        }
      } catch (e) {}
    }

    var docId = "tk_" + tk.slice(0, 28).replace(/[^a-zA-Z0-9_-]/g, "");
    var displayName = "";
    try {
      var meId = (typeof getCurrentMemberIdentity === "function") ? getCurrentMemberIdentity() : null;
      displayName = (meId && meId.name) || (window.state && state.currentUser && state.currentUser.displayName) || "";
    } catch (e) {}

    // [v122 FREE CLOUDFLARE KV FCM SYNC]: Syncs ONLY when token/email actually changes (0 wasted KV writes + 0 Firestore reads on calls!)
    try {
      var kvSigNow = finalEm + "|" + tk;
      var kvSigPrev = "";
      try { kvSigPrev = localStorage.getItem("kc_kv_fcm_sig_v1") || ""; } catch (eLsKv) {}
      if (kvSigNow !== kvSigPrev) {
        var kvPushBase = (typeof window.kcGetDefaultPushServerUrl === "function") ? String(window.kcGetDefaultPushServerUrl() || "").replace(/\/+$/, "") : "";
        if (kvPushBase && /^https:\/\//i.test(kvPushBase) && window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function") {
          // [v194 AUTHED FCM REGISTER]: Attach verified Firebase ID token so Worker /fcm/register blocks spoofing!
          auth.currentUser.getIdToken(false).then(function(idTokFcm) {
            if (!idTokFcm) return;
            fetch(kvPushBase + "/fcm/register", {
              method: "POST",
              headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idTokFcm },
              body: JSON.stringify({ email: finalEm, token: tk, name: displayName })
            }).then(function(rK) {
              if (rK && rK.ok) { try { localStorage.setItem("kc_kv_fcm_sig_v1", kvSigNow); } catch (eLsK2) {} }
            }).catch(function() {});
          }).catch(function() {});
        }
      }
    } catch (eKvTk) {}
    if (_skipFsFcmWrite) return;
    db.collection(ROOT_COL).doc("fcm_tokens").collection("items").doc(docId).set({
      token: tk,
      email: finalEm,
      ownerEmail: finalEm,
      name: displayName,
      platform: "android-native",
      nativeCallRingV4: true,
      appVersion: window.KC_APP_VERSION,
      updatedAt: nowMs
    }, { merge: true }).then(function() {
      window.__KC_LAST_TOKEN_SAVED__ = { email: finalEm, at: Date.now() };
      try {
        localStorage.setItem("kc_fcm_bound_email", finalEm);
        localStorage.setItem("kc_fs_fcm_saved_v1", JSON.stringify({ sig: tokenSig, at: nowMs }));
      } catch (e) {}
    }).catch(function(err) {
      _kcLastSavedTokenSig = "";
      window.__KC_LAST_TOKEN_ERR__ = String((err && err.message) || err || "write_failed");
    });

    if (em) {
      var suserId = "suser_" + em.replace(/[^a-zA-Z0-9_@.-]/g, "_");
      db.collection(ROOT_COL).doc("social_users").collection("items").doc(suserId).set({
        id: suserId,
        email: em,
        name: displayName || em.split("@")[0],
        fcmToken: tk,
        fcmUpdatedAt: nowMs,
        updatedAt: nowMs
      }, { merge: true }).catch(function() {});
    }
  }

  window.kcOnNativeFcmToken = function(tk) {
    if (!tk || tk.length <= 15) return;
    var prevLocal = "";
    try { prevLocal = localStorage.getItem("kc_native_fcm_token") || ""; } catch (e) {}
    var changed = (tk !== prevLocal);
    kcSaveFcmTokenToFirestore(tk, "", changed);
  };

  window.kcSyncNativeFcmTokenNow = function(emailOverride, forceNow) {
    var freshTk = "";
    var nativeChanged = false;
    // ALWAYS prefer fresh Native SharedPreferences token FIRST so stale localStorage token NEVER wins!
    if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") {
      try {
        var nTk = window.KCNativeNotify.getFcmToken() || "";
        if (nTk && nTk.length > 15) {
          freshTk = nTk;
          var oldLocal = "";
          try { oldLocal = localStorage.getItem("kc_native_fcm_token") || ""; } catch (e) {}
          if (oldLocal && oldLocal !== nTk) nativeChanged = true;
        }
      } catch (e) {}
    }
    if (!freshTk) freshTk = window.KC_NATIVE_FCM_TOKEN || "";
    if (!freshTk) {
      try { freshTk = localStorage.getItem("kc_native_fcm_token") || ""; } catch (e) {}
    }
    if (freshTk && freshTk.length > 15) {
      kcSaveFcmTokenToFirestore(freshTk, emailOverride, !!(forceNow || nativeChanged));
    }
  };

  window.kcGetDefaultPushServerUrl = function() {
    var cur = (window.state && state.settings && state.settings.pushWebhookUrl) ? String(window.state.settings.pushWebhookUrl).trim() : "";
    if (/^https:\/\//i.test(cur)) return cur;
    return "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
  };

  window.kcSendFreePush = function(payload) {
    try {
      var whUrl = String(window.kcGetDefaultPushServerUrl() || "").replace(/\/+$/, "");
      if (!whUrl || !/^https:\/\//i.test(whUrl)) return Promise.resolve(null);
      var p = Object.assign({}, payload || {});
      var targets = Array.isArray(p.targetEmails)
        ? p.targetEmails.map(function(e) { return String(e || "").trim().toLowerCase(); }).filter(Boolean)
        : [];
      var explicitTokens = Array.isArray(p.tokens)
        ? p.tokens.filter(function(t) { return typeof t === "string" && t.trim().length > 15; })
        : [];

      if (targets.length) p.targetEmails = targets;
      if (explicitTokens.length) p.tokens = explicitTokens.slice(0, 38);
      else delete p.tokens;

      // [v194 AUTHED PUSH DISPATCH]: Always attach Authorization: Bearer <idToken> from auth.currentUser.getIdToken()!
      var postToWorker = function(bodyObj) {
        var tokP = (window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function")
          ? auth.currentUser.getIdToken(false).catch(function() { return ""; })
          : Promise.resolve("");
        return tokP.then(function(idTokP) {
          var hdrs = { "Content-Type": "application/json", "X-KC-App": "kavya-chaupal-v25-79" };
          if (idTokP) hdrs["Authorization"] = "Bearer " + idTokP;
          return fetch(whUrl, {
            method: "POST",
            headers: hdrs,
            body: JSON.stringify(bodyObj)
          }).then(function(r) {
            return r.json().catch(function() { return null; });
          });
        });
      };

      var showCallFeedback = function(res) {
        window.__KC_LAST_PUSH_RESULT__ = { ts: Date.now(), type: p.type || "", targets: targets, res: res };
        if (p.type === "incoming_call" && res && typeof showToast === "function") {
          var sentN = Number(res.sent || 0);
          var delivEms = Array.isArray(res.deliveredEmails) ? res.deliveredEmails : [];
          var missEms = Array.isArray(res.missingEmails) ? res.missingEmails : [];
          if (sentN === 0) {
            var reason = "";
            if (Array.isArray(res.errors) && res.errors.length) {
              reason = "FCM त्रुटि: " + String(res.errors[0].msg || res.errors[0].status || "").slice(0, 90);
            } else if (Array.isArray(res.firestoreErrors) && res.firestoreErrors.length) {
              reason = "Firestore त्रुटि: " + String(res.firestoreErrors[0]).slice(0, 90);
            } else if (res.error) {
              reason = String(res.error).slice(0, 90);
            } else {
              reason = (targets.join(", ") || "अज्ञात") + " का सक्रिय फ़ोन टोकन नहीं मिला (उन्हें 1 बार नया ऐप खोलकर लॉगिन करना होगा)";
            }
            showToast("⚠️ कॉल पुश नहीं गया: " + reason);
          } else if (targets.length > 1) {
            if (missEms.length) {
              showToast("📞 " + delivEms.length + "/" + targets.length + " फ़ोन पर घंटी गई (टोकन बाकी: " + missEms.join(", ") + ")");
            } else {
              showToast("📞 सभी " + targets.length + " सदस्यों के फ़ोन पर कॉल घंटी भेज दी गई ✓");
            }
          }
        }
        return res;
      };

      return postToWorker(p).then(function(res) {
        var needClientFallback = !!(res && Number(res.sent || 0) === 0 && Number(res.matchedTokens || 0) === 0 && targets.length && !explicitTokens.length && window.db && typeof ROOT_COL !== "undefined");
        if (!needClientFallback) return showCallFeedback(res);

        var tSet = {};
        targets.forEach(function(em) { tSet[em] = true; });
        var qFcm = (targets.length && targets.length <= 10)
          ? db.collection(ROOT_COL).doc("fcm_tokens").collection("items").where("email", "in", targets)
          : db.collection(ROOT_COL).doc("fcm_tokens").collection("items").limit(60);
        return qFcm.get().then(function(snap) {
          var fbTokens = [];
          if (snap && snap.forEach) {
            snap.forEach(function(doc) {
              var d = doc.data() || {};
              var dem = String(d.email || d.ownerEmail || d.userEmail || "").trim().toLowerCase();
              var dtk = String(d.token || "").trim();
              if (dem && tSet[dem] && dtk.length > 15 && fbTokens.indexOf(dtk) === -1) fbTokens.push(dtk);
            });
          }
          if (!fbTokens.length) return showCallFeedback(res);
          var retryBody = Object.assign({}, p, { tokens: fbTokens.slice(0, 38) });
          return postToWorker(retryBody).then(showCallFeedback);
        }).catch(function() {
          return showCallFeedback(res);
        });
      }).catch(function(err) {
        window.__KC_LAST_PUSH_RESULT__ = { ts: Date.now(), type: p.type || "", targets: targets, error: String((err && err.message) || err) };
        return null;
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  };

  window.kcTestFreePushServer = function() {
    var inp = document.getElementById("f-set-push-webhook");
    var url = ((inp && inp.value ? inp.value : "") || window.kcGetDefaultPushServerUrl()).trim();
    if (!url || !/^https:\/\//i.test(url)) {
      if (typeof showToast === "function") showToast("कृपया वैध पुश सर्वर URL (https://...) डालें");
      return;
    }
    window.kcSyncNativeFcmTokenNow("", true);
    if (typeof showToast === "function") showToast("🧪 फ्री पुश सर्वर से कॉल घंटी भेजी जा रही है…");
    fetch(url, { method: "GET" })
      .then(function(r) { return r.json(); })
      .then(function(info) {
        if (!info || !info.ok) throw new Error("सर्वर से सही उत्तर नहीं मिला");
        if (!info.configured) {
          if (typeof showToast === "function") showToast("⚠️ सर्वर चालू है, पर Cloudflare में FIREBASE_SA_JSON Secret सेव करना बाकी है!");
          return;
        }
        var myEm = kcResolveCurrentLoginEmail("");
        var myTk = "";
        if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") {
          try { myTk = window.KCNativeNotify.getFcmToken() || ""; } catch (e) {}
        }
        if (!myTk) myTk = window.KC_NATIVE_FCM_TOKEN || "";
        if (!myTk) { try { myTk = localStorage.getItem("kc_native_fcm_token") || ""; } catch (e) {} }
        if (myTk && myTk.length > 15) {
          kcSaveFcmTokenToFirestore(myTk, myEm, true);
        }
        // [v203 AUTHED TEST PUSH]: Require signed-in Firebase ID token so Worker POST / returns 200 instead of 403!
        if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") {
          if (typeof showToast === "function") showToast("🔐 टेस्ट कॉल घंटी भेजने के लिए कृपया पहले लॉगिन करें");
          return;
        }
        var payload = {
          type: "incoming_call",
          roomId: "test_call_demo",
          callerName: "काव्य चौपाल लाइव टेस्ट कॉल",
          callerEmail: myEm || "",
          callType: "audio",
          targetEmails: myEm ? [myEm] : [],
          tokens: myTk ? [myTk] : []
        };
        return auth.currentUser.getIdToken(false).then(function(idTokTest) {
          var hdrT = { "Content-Type": "application/json" };
          if (idTokTest) hdrT["Authorization"] = "Bearer " + idTokTest;
          return fetch(url, {
            method: "POST",
            headers: hdrT,
            body: JSON.stringify(payload)
          });
        }).then(function(r2) { return r2.json(); }).then(function(res2) {
          if (res2 && res2.ok && Number(res2.sent || 0) > 0) {
            if (typeof showToast === "function") showToast("🎉 100% सफल! असली Google FCM पुश भेजा गया — बंद फ़ोन में भी घंटी बजेगी ✓");
          } else {
            var errDetail = (res2 && Array.isArray(res2.errors) && res2.errors.length)
              ? String(res2.errors[0].msg || res2.errors[0].status || "")
              : ((res2 && (res2.note || res2.error)) || "टोकन अमान्य");
            if (/NotRegistered|UNREGISTERED|404/i.test(errDetail) && window.KCNativeNotify && typeof window.KCNativeNotify.forceRefreshFcmToken === "function") {
              window.KCNativeNotify.forceRefreshFcmToken();
              if (typeof showToast === "function") showToast("🔄 पुराना टोकन (404) था — Google से नया ताज़ा टोकन मँगाया गया है! 5 सेकंड बाद पुनः टेस्ट करें।");
            } else {
              if (typeof showToast === "function") showToast("⚠️ Google FCM विफल: " + errDetail.slice(0, 95));
            }
          }
        });
      })
      .catch(function(err) {
        if (typeof showToast === "function") showToast("❌ पुश सर्वर कनेक्ट नहीं हो सका: " + ((err && err.message) || "URL जाँचें"));
      });
  };

  window.kcHandleNativeAction = function(rawPayload) {
    if (!rawPayload) return;
    var data = null;
    try { data = (typeof rawPayload === "string") ? JSON.parse(rawPayload) : rawPayload; } catch (e) { return; }
    if (!data || !data.action) return;

    var act = String(data.action);
    var roomId = String(data.roomId || "").trim();
    var callType = String(data.callType || "audio");

    if (act === "answer_call") {
      try { if (window.KCNativeNotify && window.KCNativeNotify.stopIncomingCallRing) window.KCNativeNotify.stopIncomingCallRing(); } catch (e) {}
      try {
        var spNow = document.getElementById("splash-screen");
        if (spNow) { spNow.classList.add("hide"); spNow.style.display = "none"; }
        if (typeof window.dismissSplash === "function") window.dismissSplash(true);
      } catch (e) {}
      if (roomId === "test_call_demo") {
        if (typeof showToast === "function") showToast("✅ कॉल सफलतापूर्वक उठाई गई!");
        return;
      }
      if (!roomId) {
        setTimeout(checkRingingCallsNow, 250);
        return;
      }
      if (!window.db || typeof ROOT_COL === "undefined") {
        var _dbTries = Number(data._dbTries || 0);
        if (_dbTries < 16) {
          var _retryCopy = Object.assign({}, data, { _dbTries: _dbTries + 1 });
          setTimeout(function() { window.kcHandleNativeAction(_retryCopy); }, 75);
        } else {
          setTimeout(checkRingingCallsNow, 250);
        }
        return;
      }
      try {
        if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
        if (window.chaupalSocialState && !chaupalSocialState.activeCallSession) {
          chaupalSocialState.callType = callType;
          chaupalSocialState.callMode = callType;
          chaupalSocialState.isCallMinimized = false;
          chaupalSocialState.callJoinedAt = Date.now();
          chaupalSocialState.activeCallSession = {
            roomId: roomId,
            type: callType,
            target: String(data.callerName || "काव्य चौपाल कॉल"),
            callerEmail: "",
            participants: [],
            status: "connecting",
            isCaller: false
          };
          if (typeof window.syncPersistentCallStageDOM === "function") window.syncPersistentCallStageDOM();
        }
      } catch (e) {}
      if (typeof showToast === "function") showToast("⚡ कॉल तुरंत जोड़ी जा रही है…");
      var closePreConnectingStage = function(msg) {
        try {
          if (window.chaupalSocialState && chaupalSocialState.activeCallSession && chaupalSocialState.activeCallSession.roomId === roomId && chaupalSocialState.activeCallSession.status === "connecting") {
            if (typeof window.stopChaupalCallSession === "function") window.stopChaupalCallSession(true);
            else {
              chaupalSocialState.activeCallSession = null;
              if (typeof window.syncPersistentCallStageDOM === "function") window.syncPersistentCallStageDOM();
            }
          }
        } catch (e) {}
        if (msg && typeof showToast === "function") showToast(msg);
      };
      var attemptJoin = function(triesLeft) {
        var me = kcResolveCurrentLoginEmail("");
        if (!me && triesLeft > 0) {
          setTimeout(function() { attemptJoin(triesLeft - 1); }, 160);
          return;
        }
        if (!me) {
          closePreConnectingStage("कृपया कॉल जुड़ने हेतु पहले लॉगिन करें");
          return;
        }
        if (window.state && (!state.currentUser || !state.currentUser.email)) {
          state.currentUser = { email: me, displayName: me.split("@")[0], name: me.split("@")[0] };
        }
        db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId).get().then(function(docSnap) {
          if (docSnap && docSnap.exists) {
            var roomObj = Object.assign({ id: docSnap.id }, docSnap.data() || {});
            var rAge = Date.now() - Number(roomObj.createdAt || roomObj.updatedAt || 0);
            if (roomObj.status === "ended" || roomObj.status === "declined" || (roomObj.status === "ringing" && rAge > 55000)) {
              if (typeof window.kcMarkCallRoomDismissed === "function") window.kcMarkCallRoomDismissed(roomId);
              closePreConnectingStage("यह कॉल समाप्त हो चुकी है (मिस्ड कॉल)");
              return;
            }
            if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
            if (typeof window.rejoinActiveRoomSession === "function") {
              window.rejoinActiveRoomSession(roomObj, callType !== "video");
            }
          } else if (triesLeft > 0) {
            setTimeout(function() { attemptJoin(triesLeft - 1); }, 200);
          } else {
            closePreConnectingStage("कॉल कक्ष उपलब्ध नहीं है या समाप्त हो चुका है");
          }
        }).catch(function() {
          if (triesLeft > 0) setTimeout(function() { attemptJoin(triesLeft - 1); }, 200);
          else closePreConnectingStage("नेटवर्क त्रुटि — कॉल जोड़ी नहीं जा सकी");
        });
      };
      attemptJoin(30);
      return;
    }

    if (act === "decline_call") {
      try { if (window.KCNativeNotify && window.KCNativeNotify.stopIncomingCallRing) window.KCNativeNotify.stopIncomingCallRing(); } catch (e) {}
      if (roomId && typeof window.kcMarkCallRoomDismissed === "function") window.kcMarkCallRoomDismissed(roomId);
      if (!roomId || roomId === "test_call_demo" || !window.db || typeof ROOT_COL === "undefined") return;
      var meDec = kcResolveCurrentLoginEmail("");
      if (meDec && typeof window.kcWriteAtomicPeerState === "function") {
        try { window.kcWriteAtomicPeerState(roomId, meDec, { status: "declined" }); } catch (e) {}
      }
      db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId).get().then(function(s) {
        if (!s || !s.exists) return;
        var d = s.data() || {};
        var parts = (typeof kcExtractParticipantsFromRoomDoc === "function") ? kcExtractParticipantsFromRoomDoc(d) : [];
        if (parts.length <= 2) {
          db.collection(ROOT_COL).doc("live_calls").collection("rooms").doc(roomId).set({ status: "declined", updatedAt: Date.now() }, { merge: true }).catch(function() {});
        }
      }).catch(function() {});
      return;
    }

    if (act === "deep_link") {
      if (typeof window.kcRouteDeepLink === "function") {
        window.kcRouteDeepLink(data);
      }
      return;
    }

    if (act === "open_notif") {
      var nt = String(data.notifType || "info");
      var tid = String(data.targetId || "").trim();
      if (typeof window.kcNavigateToNotificationTarget === "function") {
        window.kcNavigateToNotificationTarget(nt, tid);
      } else if (typeof window.openNotificationsModal === "function") {
        window.openNotificationsModal();
      }
    }
  };

  function kcPollNativePendingAction() {
    if (!window.KCNativeNotify || typeof window.KCNativeNotify.consumePendingAction !== "function") return;
    try {
      var raw = window.KCNativeNotify.consumePendingAction();
      if (raw && raw.length > 2) window.kcHandleNativeAction(raw);
    } catch (e) {}
  }

  window.kcGetNativeCallSetupStatus = function() {
    var st = { nativeBridge: false, postNotifications: false, fullScreenIntent: true, batteryUnrestricted: true, fcmToken: window.KC_NATIVE_FCM_TOKEN || "", sdkInt: 0, manufacturer: "" };
    if (window.KCNativeNotify && typeof window.KCNativeNotify.getStatusJson === "function") {
      try {
        var parsed = JSON.parse(window.KCNativeNotify.getStatusJson() || "{}");
        st = Object.assign(st, parsed, { nativeBridge: true });
        if (st.fcmToken && st.fcmToken.length > 15) kcSaveFcmTokenToFirestore(st.fcmToken, "", false);
      } catch (e) {}
    } else if ("Notification" in window) {
      st.postNotifications = (Notification.permission === "granted");
    }
    return st;
  };

  window.kcBuildNativeCallSetupCardHtml = function() {
    var st = window.kcGetNativeCallSetupStatus();
    var boundEm = kcResolveCurrentLoginEmail("");
    var hasToken = !!(st.fcmToken && st.fcmToken.length > 15);
    var isMi = /xiaomi|redmi|poco|mi/i.test(st.manufacturer || "");
    var isPlaySafe = !!(window.KC_PLAY_STORE_BUILD || st.playStoreBuild);
    var allGood = st.postNotifications && st.fullScreenIntent && (isPlaySafe || st.batteryUnrestricted) && hasToken && !!boundEm;

    var pill = function(ok, yesTxt, noTxt) {
      return "<span style=\"padding:2px 8px; border-radius:999px; font-size:11px; font-weight:800; " +
        (ok ? "background:rgba(22,163,74,0.16); color:#15803D; border:1px solid rgba(22,163,74,0.45);" : "background:rgba(217,119,6,0.16); color:#B45309; border:1px solid rgba(217,119,6,0.48);") +
        "\">" + (ok ? yesTxt : noTxt) + "</span>";
    };

    if (!st.nativeBridge && isCapNative()) {
      return "<div class=\"kc-alert-status-card\" style=\"border-color:#D97706;\">" +
        "<div style=\"font-weight:800; font-size:14px; color:var(--primary); margin-bottom:5px;\">📞 व्हाट्सऐप जैसी बंद-ऐप कॉल घंटी (नवीनतम ऐप संस्करण आवश्यक)</div>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); line-height:1.55;\">बंद ऐप में फ़ोन की असली रिंगटोन व लॉक-स्क्रीन कॉल स्क्रीन चलाने के लिए कृपया ऐप का <strong>नवीनतम संस्करण</strong> अपडेट करें।</div>" +
      "</div>";
    }

    return "<div class=\"kc-alert-status-card\" style=\"background:linear-gradient(155deg, var(--bg-elevated), rgba(204,132,12,0.09));\">" +
      "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:8px;\">" +
        "<div style=\"font-family:'Yatra One',serif; font-size:16px; color:var(--primary);\">📞 काव्य चौपाल कॉल व नोटिफिकेशन स्थिति</div>" +
        pill(allGood, "🟢 पूर्ण सक्रिय", "🟠 सेटअप बाकी") +
      "</div>" +
      "<div class=\"kc-status-row\">" +
        "<span>🔔 फ़ोन नोटिफिकेशन अनुमति</span>" +
        "<div style=\"display:flex; align-items:center; gap:6px;\">" + pill(st.postNotifications, "चालू ✓", "बंद") +
          (!st.postNotifications && st.nativeBridge ? "<button type=\"button\" class=\"sm-btn\" onclick=\"KCNativeNotify.requestNotificationPermission(); setTimeout(function(){if(typeof renderNotificationsModal==='function')renderNotificationsModal();},1200);\">चालू करें</button>" : "") +
        "</div>" +
      "</div>" +
      (st.nativeBridge ? (
        "<div class=\"kc-status-row\">" +
          "<span>📲 लॉक-स्क्रीन फुल-स्क्रीन कॉल</span>" +
          "<div style=\"display:flex; align-items:center; gap:6px;\">" + pill(st.fullScreenIntent, "चालू ✓", "अनुमति दें") +
            (!st.fullScreenIntent ? "<button type=\"button\" class=\"sm-btn\" onclick=\"KCNativeNotify.openFullScreenIntentSettings()\">खोलें →</button>" : "") +
          "</div>" +
        "</div>" +
        (!window.KC_PLAY_STORE_BUILD && !st.playStoreBuild ? (
        "<div class=\"kc-status-row\">" +
          "<span>🔋 बैकग्राउंड बैटरी छूट" + (isMi ? " (Mi/Redmi ज़रूरी)" : "") + "</span>" +
          "<div style=\"display:flex; align-items:center; gap:6px;\">" + pill(st.batteryUnrestricted, "छूट प्राप्त ✓", "रोक लगी है") +
            (!st.batteryUnrestricted ? "<button type=\"button\" class=\"sm-btn\" onclick=\"if(window.KCNativeNotify&&KCNativeNotify.requestBatteryUnrestricted)KCNativeNotify.requestBatteryUnrestricted()\">छूट दें →</button>" : "") +
          "</div>" +
        "</div>"
        ) : "")
      ) : "") +
      (st.nativeBridge && st.callChannelMuted ? (
        "<div class=\"kc-status-row\">" +
          "<span style=\"color:#B91C1C; font-weight:700;\">🔇 कॉल रिंगटोन चैनल बंद है</span>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"KCNativeNotify.openChannelSettings('kc_incoming_calls_v4')\">चालू करें →</button>" +
        "</div>"
      ) : "") +
      "<div class=\"kc-status-row\">" +
        "<span>☁️ डिवाइस पुश टोकन (" + (boundEm ? esc(boundEm) : "लॉगिन करें") + ")</span>" +
        pill(hasToken && !!boundEm, "जुड़ा हुआ ✓", hasToken ? "लॉगिन करें" : "प्रतीक्षारत") +
      "</div>" +
      "<div class=\"kc-status-row\">" +
        "<span>⚡ ग्लोबल Edge कैश (ज़ीरो-कोटा मोड)</span>" +
        "<div style=\"display:flex; align-items:center; gap:6px;\">" +
          pill(window.__KC_EDGE_CATALOG_STATUS__ === "edge_live", "सक्रिय (₹0 फ्री) ✓", "फ़ॉलबैक मोड") +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"if(window.kcRefreshCloudCatalogNow){kcRefreshCloudCatalogNow(true).then(function(){if(typeof showToast==='function')showToast('⚡ ताज़ा डेटा सिंक पूर्ण ✓');if(typeof renderNotificationsModal==='function')renderNotificationsModal();});}\">↻ सिंक</button>" +
        "</div>" +
      "</div>" +
      (window.__KC_LAST_TOKEN_ERR__ ? (
        "<div class=\"kc-status-row\">" +
          "<span style=\"color:#B91C1C; font-size:11.5px;\">⚠️ टोकन सेव त्रुटि: " + esc(String(window.__KC_LAST_TOKEN_ERR__).slice(0, 70)) + "</span>" +
        "</div>"
      ) : "") +
      "<div class=\"kc-status-row\">" +
        "<span>🚀 लाइफटाइम फ्री पुश सर्वर</span>" +
        pill(!!window.kcGetDefaultPushServerUrl(), "जुड़ा हुआ (₹0 फ्री) ✓", "URL जाँचें") +
      "</div>" +
      "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:10px;\">" +
        (st.nativeBridge ? "<button type=\"button\" class=\"action-btn primary\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"KCNativeNotify.testIncomingCallRing('काव्य चौपाल टेस्ट कॉल','audio')\">📞 लोकल घंटी जाँचें</button>" : "") +
        "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcTestFreePushServer()\">🚀 क्लाउड FCM रिंग टेस्ट</button>" +
        ((kcIsMasterAdminNow() || isVerifiedAdminEmail(boundEm)) ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcLoadRegisteredPushDevices()\">📋 जुड़े फ़ोन जाँचें</button>" : "") +(st.nativeBridge && window.KCNativeNotify && typeof window.KCNativeNotify.forceRefreshFcmToken === "function" ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcForceRefreshMyFcmToken()\">🔄 नया टोकन बनाएँ</button>" : "") +(kcIsMasterAdminNow() ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcCleanupGuestTokensNow()\">🧹 Guest टोकन साफ़ करें</button>" : "") +
        (st.nativeBridge ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"if(window.KCNativeNotify&&KCNativeNotify.openAutostartSettings)KCNativeNotify.openAutostartSettings()\">" + ((window.KC_PLAY_STORE_BUILD || st.playStoreBuild) ? "⚙️ ऐप सेटिंग्स" : "⚡ ऑटो-स्टार्ट सेटिंग") + "</button>" : "") +
        (st.nativeBridge ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"KCNativeNotify.openChannelSettings('kc_incoming_calls_v4')\">🔊 कॉल रिंगटोन सेटिंग</button>" : "") +
      "</div>" +
      "<div id=\"kc-push-devices-diag-box\" style=\"margin-top:8px;\"></div>" +
    "</div>";
  };


  window.kcForceRefreshMyFcmToken = function() {
    if (window.KCNativeNotify && typeof window.KCNativeNotify.forceRefreshFcmToken === "function") {
      if (typeof window.kcResetTokenSyncGuard === "function") window.kcResetTokenSyncGuard();
      window.KCNativeNotify.forceRefreshFcmToken();
      if (typeof showToast === "function") showToast("🔄 Google से नया ताज़ा पुश टोकन मँगाया जा रहा है… 5 सेकंड रुकें");
    } else {
      window.kcSyncNativeFcmTokenNow("", true);
      if (typeof showToast === "function") showToast("🔄 टोकन पुनः सिंक किया गया ✓");
    }
  };

  window.kcCleanupGuestTokensNow = function() {
    if (typeof showToast === "function") showToast("🧹 पुराने बेकार guest टोकन साफ़ किए जा रहे हैं…");
    var whUrl = String(window.kcGetDefaultPushServerUrl() || "").replace(/\/+$/, "");
    var tokP = (window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function")
      ? auth.currentUser.getIdToken(false).catch(function() { return ""; })
      : Promise.resolve("");
    tokP.then(function(idTok) {
      if (!idTok) {
        if (typeof showToast === "function") showToast("🔒 यह कार्य केवल लॉगिन एडमिन मण्डल के लिए है");
        return null;
      }
      return fetch(whUrl + "/admin/cleanup-guests", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idTok },
        body: JSON.stringify({ idToken: idTok })
      }).then(function(r) { return r.json(); });
    })
      .then(function(res) {
        if (!res) return;
        if (res && res.ok) {
          if (typeof showToast === "function") showToast("🎉 " + Number(res.deletedGuests || 0) + " पुराने guest टोकन हटा दिए गए ✓");
          if (typeof window.kcLoadRegisteredPushDevices === "function") window.kcLoadRegisteredPushDevices();
        } else {
          if (typeof showToast === "function") showToast("⚠️ सफ़ाई विफल — पहले नवीनतम worker.js Deploy करें");
        }
      })
      .catch(function() {
        if (typeof showToast === "function") showToast("⚠️ सर्वर से संपर्क नहीं हो सका");
      });
  };

  function kcIsVerifiedAdminActor11() {
    var curEm = normEm(kcResolveCurrentLoginEmail(""));
    return !!(kcIsMasterAdminNow() || (curEm && isVerifiedAdminEmail(curEm)) || (typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()));
  }

  window.kcSendTestRingToEmail = function(targetEmail) {
    // [v189 ADMIN-ONLY FCM DIAG GUARD]: Block non-admins from sending arbitrary test rings!
    if (!kcIsVerifiedAdminActor11()) {
      if (typeof showToast === "function") showToast("🔒 यह परीक्षण सुविधा केवल सत्यापित एडमिन मण्डल के लिए है");
      return;
    }
    var em = String(targetEmail || "").trim().toLowerCase();
    if (!em) return;
    if (typeof showToast === "function") showToast("📡 " + em + " पर लाइव FCM कॉल रिंग भेजी जा रही है...");
    window.kcSendFreePush({
      type: "incoming_call",
      roomId: "test_call_demo",
      callerName: "काव्य चौपाल लाइव टेस्ट",
      callerEmail: kcResolveCurrentLoginEmail(""),
      callType: "audio",
      targetEmails: [em]
    }).then(function(res) {
      if (res && res.ok && Number(res.sent || 0) > 0) {
        if (typeof showToast === "function") showToast("🎉 " + em + " के " + res.sent + " फ़ोन पर FCM रिंग सफलतापूर्वक भेज दी गई ✓");
      } else {
        var rErr = (res && Array.isArray(res.errors) && res.errors.length)
          ? String(res.errors[0].msg || res.errors[0].status || "").slice(0, 90)
          : ((res && (res.note || res.error)) || "टोकन जाँचें");
        if (typeof showToast === "function") showToast("⚠️ " + em + " पर रिंग विफल: " + rErr);
      }
    });
  };

  window.kcLoadRegisteredPushDevices = function() {
    var box = document.getElementById("kc-push-devices-diag-box");
    if (!kcIsVerifiedAdminActor11()) {
      if (box) box.innerHTML = "<div style=\"font-size:12px; color:#B91C1C;\">🔒 यह निजी डिवाइस सूची केवल सत्यापित एडमिन मण्डल के लिए है।</div>";
      if (typeof showToast === "function") showToast("🔒 यह अधिकार केवल सत्यापित एडमिन मण्डल को है");
      return;
    }
    if (!box) return;
    if (!window.db || typeof ROOT_COL === "undefined") {
      box.innerHTML = "<div style=\"font-size:12px; color:#B91C1C;\">Firestore उपलब्ध नहीं है।</div>";
      return;
    }
    box.innerHTML = "<div style=\"font-size:12px; color:var(--text-muted);\">⏳ पंजीकृत फ़ोन लोड हो रहे हैं...</div>";
    // [v188 BOUNDED ADMIN PUSH DIAG]: Cap fcm_tokens diagnostic read at 100 docs!
    db.collection(ROOT_COL).doc("fcm_tokens").collection("items").limit(100).get().then(function(snap) {
      var list = [];
      snap.forEach(function(d) {
        var x = d.data() || {};
        if (x.token && String(x.token).length > 15) list.push(x);
      });
      list.sort(function(a, b) { return Number(b.updatedAt || 0) - Number(a.updatedAt || 0); });
      if (!list.length) {
        box.innerHTML = "<div style=\"font-size:12px; color:#B45309; padding:8px; border-radius:10px; background:var(--bg);\">अभी कोई फ़ोन पंजीकृत नहीं मिला।</div>";
        return;
      }
      var rows = list.slice(0, 20).map(function(item) {
        var em = String(item.email || "guest").trim().toLowerCase();
        var ver = String(item.appVersion || "—");
        var nm = String(item.name || em);
        return "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 8px; border-radius:9px; background:var(--bg); border:1px solid var(--border); margin-top:5px; font-size:11.5px;\">" +
          "<div style=\"min-width:0; overflow:hidden; text-overflow:ellipsis;\"><strong>" + esc(nm) + "</strong><br/><span style=\"color:var(--text-muted);\">" + esc(em) + " • v" + esc(ver) + "</span></div>" +
          (em !== "guest" ? "<button type=\"button\" class=\"sm-btn\" onclick=\"kcSendTestRingToEmail(kcSafeDec('" + kcSafeArg(em) + "'))\">📞 टेस्ट रिंग</button>" : "<span style=\"color:#B45309;\">लॉगिन बाकी</span>") +
        "</div>";
      }).join("");
      box.innerHTML = "<div style=\"font-size:12px; font-weight:800; color:var(--primary); margin-bottom:4px;\">📱 कुल पंजीकृत फ़ोन: " + list.length + "</div>" + rows;
    }).catch(function(err) {
      box.innerHTML = "<div style=\"font-size:12px; color:#B91C1C;\">त्रुटि: " + esc((err && err.message) || "लोड विफल") + "</div>";
    });
  };

  function registerNativeFcmToken(emailOverride) {
    if (!isCapNative()) return;
    window.kcSyncNativeFcmTokenNow(emailOverride, true);

    if (!window.Capacitor || !window.Capacitor.Plugins) return;
    var Push = window.Capacitor.Plugins.PushNotifications;
    if (!Push) return;

    if (!window.__kcPushListenersBound) {
      window.__kcPushListenersBound = true;
      try {
        if (typeof Push.createChannel === "function") {
          // [v25.25] kc_incoming_calls_v4 is created EXCLUSIVELY by native KavyaNotificationHelper with TYPE_RINGTONE!
          Push.createChannel({
            id: "kc_chat_messages_v3",
            name: "चौपाल सोशल चैट व संदेश",
            description: "सदस्यों के नए चैट संदेश",
            importance: 5,
            visibility: 1,
            vibration: true
          }).catch(function() {});
          Push.createChannel({
            id: "kc_high_alerts_v3",
            name: "काव्य चौपाल सूचनाएँ व स्वर-सभा",
            description: "नई रचना, टिप्पणी और लाइव स्वर-सभा सूचनाएँ",
            importance: 5,
            visibility: 1,
            vibration: true
          }).catch(function() {});
        }
      } catch (e) {}

      Push.addListener("registration", function(tokenObj) {
        var tk = tokenObj && tokenObj.value ? tokenObj.value : "";
        if (tk) kcSaveFcmTokenToFirestore(tk, emailOverride, true);
      });

      Push.addListener("pushNotificationReceived", function(notif) {
        var data = (notif && notif.data) || {};
        if (data.type === "incoming_call") {
          setTimeout(checkRingingCallsNow, 200);
          return;
        }
        if (data.type === "call_ended" || data.type === "call_cancelled" || data.type === "call_answered" || data.type === "call_declined") {
          if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
          if (data.type === "call_declined" && data.roomId && window.chaupalSocialState && chaupalSocialState.activeCallSession && chaupalSocialState.activeCallSession.roomId === data.roomId && chaupalSocialState.activeCallSession.status === "ringing") {
            var pLenDec = Array.isArray(chaupalSocialState.activeCallSession.participants) ? chaupalSocialState.activeCallSession.participants.length : 2;
            if (pLenDec <= 2 && typeof window.stopChaupalCallSession === "function") {
              if (typeof showToast === "function") showToast("📵 कॉल अस्वीकार की गई");
              window.stopChaupalCallSession(true);
            }
          }
          return;
        }
        var myNowEm = kcResolveCurrentLoginEmail("");
        if (data.excludeEmail && myNowEm && normEm(data.excludeEmail) === myNowEm) return;
        var t = (notif && notif.title) || data.title || "काव्य चौपाल";
        var b = (notif && notif.body) || data.body || "";
        var ch = (data.type === "social_chat" || data.type === "social_group") ? "kc_chat_messages_v3" : "kc_high_alerts_v3";
        sendNativeNotification(t, b, [280, 140, 280], ch, { notifType: data.type || "info", targetId: data.targetId || data.notifId || data.callerEmail || "" });
      });

      Push.addListener("pushNotificationActionPerformed", function(act) {
        var data = (act && act.notification && act.notification.data) || {};
        if (data.type === "incoming_call") {
          setTimeout(checkRingingCallsNow, 200);
        } else {
          window.kcHandleNativeAction({ action: "open_notif", notifType: data.type || "info", targetId: data.targetId || data.notifId || "" });
        }
      });
    }

    if (window.KCNativeNotify && typeof window.KCNativeNotify.getFcmToken === "function") {
      try {
        var nativeTkNow = window.KCNativeNotify.getFcmToken();
        if (nativeTkNow && nativeTkNow.length > 15) kcSaveFcmTokenToFirestore(nativeTkNow, emailOverride, true);
      } catch (e) {}
    } else {
      Push.requestPermissions().then(function(res) {
        if (res && res.receive === "granted") Push.register();
      }).catch(function() {});
    }
  }

  var _kcLocalNotifListenerBound = false;
  function bindLocalNotifTapListenerOnce() {
    if (_kcLocalNotifListenerBound) return;
    if (isCapNative() && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) {
      _kcLocalNotifListenerBound = true;
      try {
        window.Capacitor.Plugins.LocalNotifications.addListener("localNotificationActionPerformed", function(ev) {
          var ex = (ev && ev.notification && ev.notification.extra) || {};
          if (ex.notifType || ex.targetId) {
            window.kcHandleNativeAction({ action: "open_notif", notifType: ex.notifType || "info", targetId: ex.targetId || "" });
          }
        });
      } catch (eLn) {}
    }
  }
  bindLocalNotifTapListenerOnce();

  function sendNativeNotification(title, body, vibratePattern, channelId, extraMeta) {
    try { if (navigator.vibrate) navigator.vibrate(vibratePattern || [250, 120, 250]); } catch (e) {}
    if (isCapNative() && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) {
      bindLocalNotifTapListenerOnce();
      var LN = window.Capacitor.Plugins.LocalNotifications;
      var idNum = (_notifSeq++) % 2000000000;
      LN.schedule({
        notifications: [{
          id: idNum,
          title: title || "काव्य चौपाल",
          body: body || "नई सूचना प्राप्त हुई है।",
          channelId: channelId || "kc_high_alerts_v3",
          schedule: { at: new Date(Date.now() + 150) },
          smallIcon: "ic_launcher",
          extra: extraMeta || {}
        }]
      }).catch(function() {});
      return true;
    }
    return false;
  }

  function checkRingingCallsNow() {
    // [v128 ZERO-REDUNDANT-POLL]: Skip completely when real-time incomingCallsUnsub is already active!
    if (window.incomingCallsUnsub) return;
    if (document.visibilityState === "hidden") return;
    if (window.chaupalSocialState && chaupalSocialState.activeCallSession) return;
    var me = getActiveEmail();
    if (!window.db || !me || typeof ROOT_COL === "undefined") return;
    db.collection(ROOT_COL).doc("live_calls").collection("rooms")
      .where("status", "==", "ringing")
      .get()
      .then(function(snap) {
        var nowTs = Date.now();
        var ringingDoc = null;
        snap.forEach(function(doc) {
          var d = Object.assign({ id: doc.id }, doc.data() || {});
          var created = Number(d.updatedAt || d.createdAt || 0);
          // [ZERO GHOST CALL SHIELD] Reject any call invite older than 50 seconds or already locally dismissed!
          if (!created || (nowTs - created) > 50000) return;
          if (typeof window.kcIsCallRoomDismissed === "function" && window.kcIsCallRoomDismissed(d.id, created)) return;
          if (d.status === "ended" || d.status === "declined") return;
          var callee = normEm(d.calleeEmail);
          var caller = normEm(d.callerEmail);
          if (caller === me) return;
          var parts = (typeof window.kcExtractParticipantsFromRoomDoc === "function")
            ? window.kcExtractParticipantsFromRoomDoc(d)
            : (Array.isArray(d.participants) ? d.participants : []);
          var mySt = "", inParts = false;
          for (var i = 0; i < parts.length; i++) {
            var pt = parts[i] || {};
            if (normEm(pt.email) === me) {
              inParts = true;
              mySt = String(pt.status || "");
              break;
            }
          }
          if (!inParts && callee !== me) return;
          if (mySt === "left" || mySt === "declined" || mySt === "removed" || mySt === "connected" || mySt === "accepted") return;
          if (mySt === "ringing" || (d.status === "ringing" && callee === me)) {
            ringingDoc = d;
          }
        });
        if (ringingDoc && typeof window.showIncomingCallOverlay === "function") {
          if (!window.chaupalSocialState) window.chaupalSocialState = {};
          if (!chaupalSocialState.incomingCallDoc || chaupalSocialState.incomingCallDoc.id !== ringingDoc.id) {
            chaupalSocialState.incomingCallDoc = ringingDoc;
            window.showIncomingCallOverlay(ringingDoc);
          }
          if (_lastCallAlertId !== ringingDoc.id) {
            _lastCallAlertId = ringingDoc.id;
            // In foreground, showIncomingCallOverlay already handles UI + WebAudio ringtone cleanly without creating a stuck duplicate OS notification!
            try { if (navigator.vibrate) navigator.vibrate([350, 180, 350]); } catch (e) {}
          }
        }
      }).catch(function() {});
  }

  window.enableDevicePushNotifications = function() {
    try { localStorage.setItem(NOTIF_GRANT_KEY, "1"); } catch (e) {}
    registerNativeFcmToken();
    if (isCapNative()) {
      try {
        if (window.KCNativeNotify && typeof window.KCNativeNotify.requestNotificationPermission === "function") {
          window.KCNativeNotify.requestNotificationPermission();
        }
      } catch (e) {}
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) {
        var LN = window.Capacitor.Plugins.LocalNotifications;
        var done = function() {
          if (typeof showToast === "function") showToast("फ़ोन नोटिफिकेशन अनुमति चालू हो गई है 🔔✓");
          sendNativeNotification("काव्य चौपाल सूचनाएँ सक्रिय 🔔", "अब कॉल, संदेश और नई सूचनाएँ सीधे आपके फ़ोन पर आएँगी।", [250, 120, 250], "kc_high_alerts_v3");
          window.renderHomePushSetupBanner();
          smoothInPlaceRefresh(false);
        };
        if (typeof LN.requestPermissions === "function") LN.requestPermissions().then(done).catch(done);
        else done();
        return;
      }
      window.renderHomePushSetupBanner();
      smoothInPlaceRefresh(false);
      return;
    }
    if ("Notification" in window && typeof Notification.requestPermission === "function") {
      Notification.requestPermission().then(function(perm) {
        if (perm === "granted") {
          if (typeof showToast === "function") showToast("फ़ोन नोटिफिकेशन अनुमति चालू हो गई है 🔔✓");
          try { if (typeof initFcmPushTokenRegistration === "function") initFcmPushTokenRegistration(); } catch (e) {}
        } else if (perm === "denied") {
          if (typeof showToast === "function") showToast("कृपया ब्राउज़र सेटिंग्स में Notifications 'Allow' करें 🔒");
        }
        window.renderHomePushSetupBanner();
        smoothInPlaceRefresh(false);
      }).catch(function() {
        window.renderHomePushSetupBanner();
      });
      return;
    }
    if (typeof showToast === "function") showToast("फ़ोन नोटिफिकेशन अनुमति चालू हो गई है 🔔✓");
    window.renderHomePushSetupBanner();
    smoothInPlaceRefresh(false);
  };

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderNotificationsModal:after", "11_native_call_setup_card", function() {
      var body = document.getElementById("notif-modal-body");
      if (body && typeof window.kcBuildNativeCallSetupCardHtml === "function") {
        var existingCard = document.getElementById("kc-native-call-setup-box");
        var wrapHtml = "<div id=\"kc-native-call-setup-box\">" + window.kcBuildNativeCallSetupCardHtml() + "</div>";
        if (existingCard) {
          existingCard.outerHTML = wrapHtml;
        } else {
          body.insertAdjacentHTML("afterbegin", wrapHtml);
        }
      }
      var granted = false;
      try { granted = (localStorage.getItem(NOTIF_GRANT_KEY) === "1"); } catch (e) {}
      if (body && (granted || isCapNative())) {
        body.querySelectorAll("*").forEach(function(el) {
          if (el.children.length === 0 && el.textContent && el.textContent.indexOf("अभी चालू नहीं") !== -1) {
            el.textContent = "🟢 चालू है";
          }
        });
      }
    }, 20);
  }

  patchAllSignInHandlers();
  restoreInAppSession();
  try {
    if (typeof auth !== "undefined" && auth && typeof auth.onAuthStateChanged === "function") {
      auth.onAuthStateChanged(function(u) {
        if (u && u.email && typeof window.kcSyncNativeFcmTokenNow === "function") {
          setTimeout(function() { window.kcSyncNativeFcmTokenNow(u.email, true); }, 350);
        }
      });
    }
  } catch (e) {}

  setTimeout(function() {
    ensureCleanHeaderRefreshIcon();
    patchAllSignInHandlers();
    restoreInAppSession();
    window.renderHomePushSetupBanner();
    updateAboutCardUI(null, window.KC_PLAY_STORE_BUILD ? "Play Store ✓" : "सक्रिय", null, false);
    if (typeof window.kcBindUnifiedBackSystem === "function") window.kcBindUnifiedBackSystem();
    registerNativeFcmToken();
    kcPollNativePendingAction();
    checkRingingCallsNow();
  }, 60);
  try { kcPollNativePendingAction(); } catch (e) {}

  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible") {
      window.kcSyncNativeFcmTokenNow();
      kcPollNativePendingAction();
      checkRingingCallsNow();
      if (!window.KC_PLAY_STORE_BUILD && typeof _kcLastAutoUpdCheckAt === "number" && (Date.now() - _kcLastAutoUpdCheckAt) > 900000) {
        setTimeout(function() { checkForAppUpdate(false); }, 1200);
      }
    }
  });

  // [v25.29] Zero-waste safety interval (5 min; only polls calls if real-time listener is absent)
  setTimeout(function() { checkForAppUpdate(false); window.kcSyncNativeFcmTokenNow(); }, 2200);
  setInterval(function() {
    if (document.visibilityState !== "visible" || (window.kcIsMediaBusy && window.kcIsMediaBusy())) return;
    window.kcSyncNativeFcmTokenNow();
    if (!window.incomingCallsUnsub) checkRingingCallsNow();
  }, 300000);
})();

(function() {
  if (window.__KC_ADMIN_DESIG_BARS_V1683__) return;
  window.__KC_ADMIN_DESIG_BARS_V1683__ = true;

  var _openDesigKeys = {};
  var _openAdminMemberId = "";
  var _adminSearchQuery = "";
  var _userToggledDesig = false;

  // 1. [v261 STRICT IDENTITY NORMALIZER]: Exact Hindi name match (precomposed nukta + emoji safe; NEVER conflates distinct pen-names like "धीरज श्रीवास्तव" vs "धीरज श्रीवास्तव धैर्य"!)
  function kcNormHindiName(str) {
    var s = String(str || "");
    try { if (s.normalize) s = s.normalize("NFC"); } catch (e) {}
    return s
      .replace(/[\u200B-\u200F\uFEFF\uFE0F]/g, "")
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, " ")
      .replace(/[\u2600-\u27BF]/g, " ")
      .replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग").replace(/ज़/g, "ज")
      .replace(/ड़/g, "ड").replace(/ढ़/g, "ढ").replace(/फ़/g, "फ").replace(/य़/g, "य")
      .replace(/\u093C/g, "")
      .replace(/\([^)]*\)/g, " ")
      .replace(/['‘’"“”`~()\[\]{}।॥.,:;!?—–\-_~*]/g, " ")
      .replace(/०/g, " ")
      .replace(/(?:^|\s)(?:डॉ|डा|पं|पंडित|प्रो|आचार्य|श्री|श्रीमती|सुश्री|वरिष्ठ|गीतकार|कवि|कवयित्री|नवगीतकार|स्व)(?=\s|$)/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function kcNamesMatchStrong(nameA, nameB) {
    var a = kcNormHindiName(nameA);
    var b = kcNormHindiName(nameB);
    return !!(a && b && a === b);
  }

  function kcValidPhoto(src) {
    if (!src || typeof src !== "string") return "";
    var s = src.trim();
    if (!s) return "";
    if (typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(s)) return "";
    if (typeof window.kcIsAppLogoOrEmpty === "function" && window.kcIsAppLogoOrEmpty(s)) return "";
    return s;
  }

  function kcPickPhotoFromObj(obj) {
    if (!obj) return "";
    // STRICT: NEVER pull Google/Gmail OAuth photoURL into poet/admin portraits!
    return kcValidPhoto(obj.photo) || kcValidPhoto(obj.image) || kcValidPhoto(obj.avatar) || "";
  }

  function kcNormEmail(e) {
    return String(e || "").trim().toLowerCase();
  }

  function kcCollectObjEmails(obj) {
    var out = [];
    if (!obj) return out;
    var push = function(v) { var c = kcNormEmail(v); if (c && out.indexOf(c) === -1) out.push(c); };
    push(obj.ownerEmail); push(obj.email); push(obj.userEmail); push(obj.contactEmail); push(obj.gmail); push(obj.loginEmail);
    if (Array.isArray(obj.linkedEmails)) obj.linkedEmails.forEach(push);
    return out;
  }

  function kcEmailMatchesObj(obj, em) {
    var target = kcNormEmail(em);
    if (!obj || !target) return false;
    return kcCollectObjEmails(obj).indexOf(target) !== -1;
  }

  function kcEmailsOverlap(emA, emB) {
    if (!emA.length || !emB.length) return false;
    for (var i = 0; i < emA.length; i++) { if (emB.indexOf(emA[i]) !== -1) return true; }
    return false;
  }

  function kcEmailsConflict(objA, objB) {
    var ea = kcCollectObjEmails(objA), eb = kcCollectObjEmails(objB);
    return ea.length > 0 && eb.length > 0 && !kcEmailsOverlap(ea, eb);
  }

  // Upgrade global normalizePersonMatchKey for entire app consistency
  window.normalizePersonMatchKey = kcNormHindiName;

  // 2. [v261 EMAIL-SAFE EXACT LINKING]: Never link two records with conflicting emails or differing pen-names!
  window.getLinkedPoetForAdmin = function(a) {
    if (!a || !window.state) return null;
    var aEmails = kcCollectObjEmails(a);
    var aNormNm = kcNormHindiName(a.name);
    var allPoets = (state.poets || []).concat(state.pendingPoets || []);
    var candidates = [];

    for (var i = 0; i < allPoets.length; i++) {
      var pt = allPoets[i];
      if (!pt) continue;
      if (kcEmailsConflict(a, pt)) continue;
      var pEmails = kcCollectObjEmails(pt);
      var emMatch = kcEmailsOverlap(aEmails, pEmails);
      var exactNm = !!(aNormNm && aNormNm === kcNormHindiName(pt.name));
      var score = 0;
      if (a.linkedPoetId && pt.id === a.linkedPoetId && (emMatch || exactNm || !aNormNm || !pt.name)) score += 120;
      if (emMatch) score += 100;
      if (exactNm) score += 80;
      if (score > 0) {
        if (kcPickPhotoFromObj(pt)) score += 25;
        if (Number(pt.updatedAt || 0) > 0) score += 8;
        if (pt.bio || pt.special || pt.quote) score += 6;
        candidates.push({ pt: pt, score: score, upd: Number(pt.updatedAt || 0) });
      }
    }

    if (!candidates.length) return null;
    candidates.sort(function(x, y) { return (y.score - x.score) || (y.upd - x.upd); });
    return candidates[0].pt;
  };

  window.getLinkedAdminForPoet = function(pt) {
    if (!pt || !window.state) return null;
    var pEmails = kcCollectObjEmails(pt);
    var pNormNm = kcNormHindiName(pt.name);
    var admins = state.admins || [];
    var candidates = [];
    for (var i = 0; i < admins.length; i++) {
      var a = admins[i];
      if (!a) continue;
      if (kcEmailsConflict(pt, a)) continue;
      var aEmails = kcCollectObjEmails(a);
      var emMatch = kcEmailsOverlap(pEmails, aEmails);
      var exactNm = !!(pNormNm && pNormNm === kcNormHindiName(a.name));
      var score = 0;
      if (a.linkedPoetId && a.linkedPoetId === pt.id && (emMatch || exactNm || !pNormNm || !a.name)) score += 120;
      if (emMatch) score += 100;
      if (exactNm) score += 80;
      if (score > 0) {
        if (kcPickPhotoFromObj(a)) score += 25;
        if (Number(a.updatedAt || 0) > 0) score += 8;
        candidates.push({ adm: a, score: score, upd: Number(a.updatedAt || 0) });
      }
    }
    if (!candidates.length) return null;
    candidates.sort(function(x, y) { return (y.score - x.score) || (y.upd - x.upd); });
    return candidates[0].adm;
  };

  // 3. [v261 STRICT PHOTO RESOLVER]: Zero cross-person photo leaks (checks email overlap first, exact normalized name ONLY when emails do not conflict!)
  window.kcResolveBestMemberPhoto = function(poetObj, adminObj, email) {
    var direct = kcPickPhotoFromObj(poetObj) || kcPickPhotoFromObj(adminObj);
    if (direct) return direct;

    var refEmails = [];
    var addRefEm = function(v) { var c = kcNormEmail(v); if (c && refEmails.indexOf(c) === -1) refEmails.push(c); };
    addRefEm(email);
    kcCollectObjEmails(poetObj).forEach(addRefEm);
    kcCollectObjEmails(adminObj).forEach(addRefEm);
    var refName = (poetObj && poetObj.name) || (adminObj && adminObj.name) || "";
    var refNormNm = kcNormHindiName(refName);

    var pools = [
      (window.state && state.poets) || [],
      (window.state && state.admins) || [],
      (window.state && state.pendingPoets) || [],
      (window.state && state.socialUsers) || []
    ];

    // Pass 1: Exact Email Match (highest authority)
    if (refEmails.length) {
      for (var p1 = 0; p1 < pools.length; p1++) {
        var arr1 = pools[p1];
        for (var i1 = 0; i1 < arr1.length; i1++) {
          var r1 = arr1[i1];
          if (!r1) continue;
          var ph1 = kcPickPhotoFromObj(r1);
          if (ph1 && kcEmailsOverlap(refEmails, kcCollectObjEmails(r1))) return ph1;
        }
      }
    }

    // Pass 2: Exact Normalized Name Match ONLY when emails do NOT conflict!
    if (refNormNm) {
      for (var p2 = 0; p2 < pools.length; p2++) {
        var arr2 = pools[p2];
        for (var i2 = 0; i2 < arr2.length; i2++) {
          var r2 = arr2[i2];
          if (!r2) continue;
          var ph2 = kcPickPhotoFromObj(r2);
          if (!ph2) continue;
          var r2Ems = kcCollectObjEmails(r2);
          if (refEmails.length && r2Ems.length && !kcEmailsOverlap(refEmails, r2Ems)) continue;
          if (kcNormHindiName(r2.name || r2.displayName || "") === refNormNm) return ph2;
        }
      }
    }

    return "";
  };

  // 4. Hierarchical Designation Priority & Admin Sorting (Founder ALWAYS #1!)
  function kcGetDesignationPriority(desigText, adminObj) {
    var d = String(desigText || "").trim().toLowerCase();
    var id = String((adminObj && adminObj.id) || "").toLowerCase();
    if (d.indexOf("संस्थापक") !== -1 || d.indexOf("founder") !== -1 || id === "admin_rahul") return 1;
    if (d.indexOf("मुख्य संरक्षक") !== -1 || d.indexOf("संरक्षक") !== -1 || d.indexOf("अध्यक्ष") !== -1) return 2;
    if (d.indexOf("मुख्य संयोजक") !== -1 || d.indexOf("उपाध्यक्ष") !== -1 || d.indexOf("महासचिव") !== -1) return 3;
    if (d.indexOf("वरिष्ठ मार्गदर्शक") !== -1 || d.indexOf("मार्गदर्शक") !== -1) return 4;
    if (d.indexOf("संचालक") !== -1 || d.indexOf("संयोजिका") !== -1 || d.indexOf("संयोजक") !== -1) return 5;
    if (d.indexOf("एडमिन") !== -1 || d.indexOf("प्रबन्धक") !== -1 || d.indexOf("सचिव") !== -1) return 6;
    return 10;
  }

  function kcGetDesignationIcon(desigText) {
    var d = String(desigText || "").trim().toLowerCase();
    if (d.indexOf("संस्थापक") !== -1 || d.indexOf("अध्यक्ष") !== -1 || d.indexOf("संरक्षक") !== -1) return "👑";
    if (d.indexOf("मार्गदर्शक") !== -1) return "🌟";
    if (d.indexOf("संयोजिका") !== -1 || d.indexOf("संयोजक") !== -1 || d.indexOf("संचालक") !== -1) return "🎭";
    if (d.indexOf("एडमिन") !== -1 || d.indexOf("प्रबन्धक") !== -1) return "🛡️";
    return "🪔";
  }

  window.kcSortAdminsHierarchically = function(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.slice().sort(function(a, b) {
      var pa = kcGetDesignationPriority(a && a.designation, a);
      var pb = kcGetDesignationPriority(b && b.designation, b);
      if (pa !== pb) return pa - pb;
      var oa = Number((a && a.order) || 999);
      var ob = Number((b && b.order) || 999);
      if (oa !== ob) return oa - ob;
      return String((a && a.name) || "").localeCompare(String((b && b.name) || ""), "hi");
    });
  };

  // [v171 SINGLE-OWNER PROFILE]: Canonical Founder-first bidirectional Admin <-> Poet reconciler!
  var _kcLastReconcileSig = "";
  window.reconcileAllPoetAdminLinks = function(forceRun) {
    if (!forceRun && window.state) {
      // [v263 ALL-INDEX RECONCILE SIG]: Track max updatedAt & photo count across ALL admins/poets, not just index [0]!
      var aArr = state.admins || [], pArr = state.poets || [];
      var aMaxU = 0, pMaxU = 0, aPhC = 0, pPhC = 0;
      for (var ri = 0; ri < aArr.length; ri++) {
        var ax = aArr[ri]; if (!ax) continue;
        var au = Number(ax.updatedAt || 0); if (au > aMaxU) aMaxU = au;
        if (ax.photo) aPhC++;
      }
      for (var rj = 0; rj < pArr.length; rj++) {
        var px = pArr[rj]; if (!px) continue;
        var pu = Number(px.updatedAt || 0); if (pu > pMaxU) pMaxU = pu;
        if (px.photo) pPhC++;
      }
      var sigR = aArr.length + ":" + pArr.length + ":" + aMaxU + ":" + pMaxU + ":" + aPhC + ":" + pPhC;
      if (sigR === _kcLastReconcileSig) return;
      _kcLastReconcileSig = sigR;
    }
    if (window.state && Array.isArray(state.admins) && state.admins.length) {
      state.admins = window.kcSortAdminsHierarchically(state.admins);
    }
    if (!window.state || !Array.isArray(state.admins)) return;
    state.admins.forEach(function(a) {
      if (!a) return;
      var pt = window.getLinkedPoetForAdmin(a);
      var bestPhoto = window.kcResolveBestMemberPhoto(pt, a, a.ownerEmail || (pt && pt.ownerEmail) || "");
      if (bestPhoto) {
        if (!kcPickPhotoFromObj(a)) a.photo = bestPhoto;
        if (pt && !kcPickPhotoFromObj(pt)) pt.photo = bestPhoto;
      }
      if (pt && !kcEmailsConflict(a, pt)) {
        if (pt.id && pt.id.indexOf("auto_") !== 0 && (!a.linkedPoetId || a.linkedPoetId !== pt.id)) a.linkedPoetId = pt.id;
        if (pt.ownerEmail && !a.ownerEmail) a.ownerEmail = pt.ownerEmail;
        if (a.ownerEmail && !pt.ownerEmail) pt.ownerEmail = a.ownerEmail;
        if (pt.city && !a.city) a.city = pt.city;
        if (a.city && !pt.city) pt.city = a.city;
        // [v167 FULL BIDIRECTIONAL PROFILE SYNC]: Sync all literary details across Admin <-> Poet in memory (0 extra Firestore writes!)
        ["quote", "mainGenres", "education", "publications", "awards", "birth", "birthPlace", "occupation", "special", "bio"].forEach(function(fk) {
          if (pt[fk] && !a[fk]) a[fk] = pt[fk];
          if (a[fk] && !pt[fk]) pt[fk] = a[fk];
        });
        if (a.designation && !pt.occupation) pt.occupation = a.designation;
        if (a.role && !pt.special) pt.special = a.role;
      }
    });
  };

  // 5. Dynamic Designation Bars Renderer (Auto-creates a bar for every designation / new पद!)
  var kcEsc = window.kcEsc;
  function kcArg(s) {
    return typeof arg === "function" ? arg(s) : encodeURIComponent(String(s == null ? "" : s));
  }
  function kcInit(s) {
    return typeof initials === "function" ? initials(s) : String(s || "क").trim().slice(0, 2);
  }

  function kcBuildAdminMemberCardHTML(a) {
    var lPt = window.getLinkedPoetForAdmin(a);
    var photoSrc = window.kcResolveBestMemberPhoto(lPt, a, a.ownerEmail || (lPt && lPt.ownerEmail) || "") || (a.photo && String(a.photo).indexOf("icon-512") === -1 ? a.photo : "") || (lPt && lPt.photo && String(lPt.photo).indexOf("icon-512") === -1 ? lPt.photo : "");
    var isActAdm = (typeof isPersonCurrentlyActive === "function") && (isPersonCurrentlyActive(a) || (lPt && isPersonCurrentlyActive(lPt)));
    var isOpen = (_openAdminMemberId === a.id);
    var cityTxt = a.city || (lPt && lPt.city) || "";
    var poetProfileName = (lPt && lPt.name) || a.name;
    var targetEmail = (typeof resolveTargetEmailForPerson === "function")
      ? resolveTargetEmailForPerson(a.ownerEmail || (lPt && lPt.ownerEmail) || "", poetProfileName)
      : (a.ownerEmail || (lPt && lPt.ownerEmail) || "");

    var poemsCnt = (typeof window.kcGetPoemsForAuthor === "function")
      ? window.kcGetPoemsForAuthor(lPt || poetProfileName, a).length
      : ((window.state && Array.isArray(state.poems)) ? state.poems.filter(function(p) { return kcNamesMatchStrong(p.poet, poetProfileName) || kcNamesMatchStrong(p.poet, a.name); }).length : 0);

    var expandedHtml = "";
    if (isOpen) {
      var adminRoleTxt = a.role || "";
      var adminBioTxt = a.bio || "";
      var poetQuote = (lPt && lPt.quote) || a.quote || "";
      var poetGenres = (lPt && lPt.mainGenres) || a.mainGenres || "";
      var poetEdu = (lPt && lPt.education) || a.education || "";
      var poetPub = (lPt && lPt.publications) || a.publications || "";
      var poetAwards = (lPt && lPt.awards) || a.awards || "";
      var poetSpecial = (lPt && lPt.special) || "";
      var poetBio = (lPt && lPt.bio) || "";

      expandedHtml =
        "<div class=\"kc-admin-strip-body\">" +
          "<div class=\"kc-admin-extra-box\">" +
            "<div class=\"kc-admin-extra-hdr\">👑 एडमिन पद एवं अतिरिक्त दायित्व विवरण</div>" +
            "<div style=\"font-size:12.5px; margin-bottom:4px;\"><strong>पद:</strong> " + kcEsc(a.designation || "प्रबन्धकीय सदस्य") + "</div>" +
            (adminRoleTxt ? ("<div style=\"font-size:12.5px; margin-bottom:4px; line-height:1.5;\"><strong>🎯 कार्यक्षेत्र / दायित्व:</strong> " + kcEsc(adminRoleTxt) + "</div>") : "") +
            (adminBioTxt ? ("<div class=\"font-literary\" style=\"font-size:13px; line-height:1.6; white-space:pre-line;\">" + kcEsc(adminBioTxt) + "</div>") : "") +
          "</div>" +
          // [v189 BALANCED ADMIN CARD DOM]: Restore missing opening wrapper div so .kc-admin-strip-body & .kc-admin-strip-card never break!
          "<div class=\"kc-admin-poet-box\">" +
            (poetQuote ? ("<div style=\"padding:7px 10px; border-radius:10px; background:var(--gold-soft); border-left:3px solid var(--gold); font-family:'Noto Serif Devanagari', serif; font-size:13px; font-style:italic; margin-bottom:7px; white-space:pre-line;\">“" + kcEsc(poetQuote) + "”</div>") : "") +
            (poetGenres ? ("<div style=\"font-size:12.5px; margin-bottom:4px;\"><strong>✍️ मुख्य विधाएँ:</strong> " + kcEsc(poetGenres) + "</div>") : "") +
            (poetEdu ? ("<div style=\"font-size:12.5px; margin-bottom:4px;\"><strong>🎓 शिक्षा:</strong> " + kcEsc(poetEdu) + "</div>") : "") +
            (poetPub ? ("<div style=\"font-size:12.5px; margin-bottom:4px;\"><strong>📚 प्रकाशन:</strong> " + kcEsc(poetPub) + "</div>") : "") +
            (poetAwards ? ("<div style=\"font-size:12.5px; margin-bottom:4px;\"><strong>🏆 सम्मान:</strong> " + kcEsc(poetAwards) + "</div>") : "") +
            (poetSpecial && poetSpecial !== adminRoleTxt ? ("<div style=\"font-size:12.5px; margin-bottom:4px;\"><strong>✨ विशेष:</strong> " + kcEsc(poetSpecial) + "</div>") : "") +
            (poetBio && poetBio !== adminBioTxt ? ("<div class=\"font-literary\" style=\"font-size:12.5px; color:var(--text-muted); line-height:1.55;\">" + kcEsc(poetBio) + "</div>") : "") +
            (!poetQuote && !poetGenres && !poetEdu && !poetPub && !poetAwards && !poetSpecial && !poetBio
              ? "<div style=\"font-size:12px; color:var(--text-muted);\">नीचे बटन से इनकी पूर्ण कवि प्रोफ़ाइल और प्रकाशित रचनाएँ देखें।</div>"
              : "") +
          "</div>" +
          "<div style=\"display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px;\" onclick=\"openPoetProfile(dec('" + kcArg(poetProfileName) + "'))\">✒️ पूरी कवि प्रोफ़ाइल व रचनाएँ (" + poemsCnt + ") →</button>" +
            (targetEmail ? ("<button type=\"button\" class=\"action-btn gold\" style=\"padding:7px 11px; font-size:12px;\" onclick=\"openDirectChatWithPerson(dec('" + kcArg(targetEmail) + "'), dec('" + kcArg(poetProfileName) + "'))\">💬 चैट</button>") : "") +
            (targetEmail ? ("<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"startDirectCallWithPerson('audio', dec('" + kcArg(targetEmail) + "'), dec('" + kcArg(poetProfileName) + "'))\">🎙️ कॉल</button>") : "") +
          "</div>" +
        "</div>";
    }

    return "<div class=\"kc-admin-strip-card " + (isOpen ? "is-open" : "") + "\">" +
      "<div class=\"kc-admin-strip-head\" onclick=\"kcToggleAdminMemberCard(dec('" + kcArg(a.id) + "'))\">" +
        "<div class=\"kc-admin-strip-av\">" +
          (photoSrc ? ("<img src=\"" + photoSrc + "\" alt=\"" + kcEsc(a.name) + "\" />") : kcEsc(kcInit(a.name))) +
          (isActAdm ? "<span title=\"सक्रिय\" style=\"position:absolute; right:1px; bottom:1px; width:11px; height:11px; border-radius:50%; background:#2563EB; border:2px solid #fff;\"></span>" : "") +
        "</div>" +
        "<div class=\"kc-admin-strip-meta\">" +
          "<div class=\"kc-admin-strip-name\">" +
            "<span>" + kcEsc(a.name) + "</span>" +
            ((typeof activeBlueDotHTML === "function") ? activeBlueDotHTML(isActAdm, "सक्रिय") : "") +
          "</div>" +
          "<div class=\"kc-admin-strip-desig\">👑 " + kcEsc(a.designation || "प्रबन्धकीय सदस्य") + "</div>" +
          (cityTxt ? ("<div class=\"kc-admin-strip-city\">📍 " + kcEsc(cityTxt) + (poemsCnt ? (" • 📜 " + poemsCnt + " रचनाएँ") : "") + "</div>") : "") +
        "</div>" +
        "<div class=\"kc-admin-strip-chev\" title=\"प्रोफ़ाइल व एडमिन विवरण खोलें\">▾</div>" +
      "</div>" +
      expandedHtml +
    "</div>";
  }

  function kcBuildDesignationBarsHTML(adminsList, queryStr) {
    if (!adminsList || !adminsList.length) {
      return "<div class=\"empty-box\">कोई एडमिन सदस्य नहीं मिला।</div>";
    }

    // Group dynamically by designation (any new designation automatically creates a new bar!)
    var groupMap = {};
    var groups = [];
    for (var i = 0; i < adminsList.length; i++) {
      var a = adminsList[i];
      if (!a) continue;
      var rawDesig = String(a.designation || "प्रबन्धकीय सदस्य").trim() || "प्रबन्धकीय सदस्य";
      var key = rawDesig.replace(/\s+/g, " ").toLowerCase();
      if (!groupMap[key]) {
        groupMap[key] = {
          key: key,
          label: rawDesig,
          priority: kcGetDesignationPriority(rawDesig, a),
          minOrder: Number(a.order || 999),
          icon: kcGetDesignationIcon(rawDesig),
          members: []
        };
        groups.push(groupMap[key]);
      }
      groupMap[key].members.push(a);
      var pVal = kcGetDesignationPriority(rawDesig, a);
      if (pVal < groupMap[key].priority) groupMap[key].priority = pVal;
      var oVal = Number(a.order || 999);
      if (oVal < groupMap[key].minOrder) groupMap[key].minOrder = oVal;
    }

    // Sort designation bars: Founder (#1) ALWAYS at the very top!
    groups.sort(function(x, y) {
      if (x.priority !== y.priority) return x.priority - y.priority;
      if (x.minOrder !== y.minOrder) return x.minOrder - y.minOrder;
      return x.label.localeCompare(y.label, "hi");
    });

    // By default, keep the top Founder bar expanded on first view
    if (!_userToggledDesig && groups.length) {
      _openDesigKeys[groups[0].key] = true;
    }

    var isSearching = !!(queryStr && queryStr.trim());

    return "<div class=\"kc-desig-groups-wrap\">" + groups.map(function(g) {
      var isFounder = (g.priority === 1);
      var isBarOpen = isSearching || !!_openDesigKeys[g.key];

      // Mini preview avatars in the bar header
      var miniAvsHtml = "<div class=\"kc-desig-mini-avs\">" + g.members.slice(0, 3).map(function(m) {
        var lPt = window.getLinkedPoetForAdmin(m);
        var ph = window.kcResolveBestMemberPhoto(lPt, m, m.ownerEmail || (lPt && lPt.ownerEmail) || "") || (m.photo && String(m.photo).indexOf("icon-512") === -1 ? m.photo : "") || (lPt && lPt.photo && String(lPt.photo).indexOf("icon-512") === -1 ? lPt.photo : "");
        return "<div class=\"kc-desig-mini-av\">" + (ph ? ("<img src=\"" + ph + "\" alt=\"\" />") : kcEsc(kcInit(m.name))) + "</div>";
      }).join("") + "</div>";

      var bodyHtml = isBarOpen
        ? ("<div class=\"kc-desig-bar-body\">" + g.members.map(kcBuildAdminMemberCardHTML).join("") + "</div>")
        : "";

      return "<div class=\"kc-desig-bar-box " + (isFounder ? "is-founder " : "") + (isBarOpen ? "is-open" : "") + "\">" +
        "<div class=\"kc-desig-bar-head\" onclick=\"kcToggleDesignationBar(dec('" + kcArg(g.key) + "'))\">" +
          "<div class=\"kc-desig-bar-left\">" +
            "<div class=\"kc-desig-bar-ico\">" + g.icon + "</div>" +
            "<div style=\"min-width:0;\">" +
              "<div class=\"kc-desig-bar-title\">" + kcEsc(g.label) + "</div>" +
              "<div class=\"kc-desig-bar-sub\">" + (isBarOpen ? "प्रोफ़ाइल व विवरण देखें" : "सभी सदस्यों को देखने हेतु खोलें") + "</div>" +
            "</div>" +
          "</div>" +
          "<div class=\"kc-desig-bar-right\">" +
            miniAvsHtml +
            "<span class=\"kc-desig-count-pill\">" + g.members.length + "</span>" +
            "<div class=\"kc-desig-chev\">▾</div>" +
          "</div>" +
        "</div>" +
        bodyHtml +
      "</div>";
    }).join("") + "</div>";
  }

  window.kcToggleDesignationBar = function(key) {
    _userToggledDesig = true;
    _openDesigKeys[key] = !_openDesigKeys[key];
    window.renderAdminsInAboutTab();
    window.renderAdminsDirectory();
  };

  window.kcToggleAdminMemberCard = function(adminId) {
    _openAdminMemberId = (_openAdminMemberId === adminId) ? "" : adminId;
    window.renderAdminsInAboutTab();
    window.renderAdminsDirectory();
  };
  window.toggleAdminStripAccordion = window.kcToggleAdminMemberCard;

  // [v202 ZERO-FOCUS-HIJACK ADMIN SEARCH]: Updates only #kc-about-admin-list & #admins-dir-grid in-place without rebuilding search inputs!
  window.onAdminAccordionSearch = function(val, srcInputId) {
    _adminSearchQuery = String(val || "");
    var q = _adminSearchQuery.trim().toLowerCase();
    var list = window.kcSortAdminsHierarchically((window.state && state.admins) || []).filter(function(a) {
      return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || ""), q) : (((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || "")).toLowerCase().indexOf(q) !== -1));
    });
    var aboutList = document.getElementById("kc-about-admin-list");
    if (aboutList) window.kcSetHtmlIfChanged(aboutList, kcBuildDesignationBarsHTML(list, _adminSearchQuery));
    else window.renderAdminsInAboutTab();
    window.renderAdminsDirectory();
    var activeId = srcInputId || (document.activeElement && document.activeElement.id) || "";
    if (activeId === "admin-search" || activeId === "kc-about-admin-search") {
      var keepInp = document.getElementById(activeId);
      if (keepInp && document.activeElement !== keepInp) { try { keepInp.focus(); } catch (e) {} }
    }
  };

  window.renderAdminsInAboutTab = function() {
    var host = document.getElementById("about-admins-section");
    if (!host) return;
    window.reconcileAllPoetAdminLinks();
    var q = _adminSearchQuery.trim().toLowerCase();
    var list = window.kcSortAdminsHierarchically((window.state && state.admins) || []).filter(function(a) {
      return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || ""), q) : (((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || "")).toLowerCase().indexOf(q) !== -1));
    });

    var uniqueDesigs = {};
    list.forEach(function(a) {
      var k = String((a && a.designation) || "प्रबन्धकीय सदस्य").trim().toLowerCase();
      uniqueDesigs[k] = true;
    });
    var barCnt = Object.keys(uniqueDesigs).length;

    host.innerHTML =
      "<div class=\"about-card\" id=\"about-admins-card\">" +
        "<div class=\"section-head\" style=\"margin-top:0;\">" +
          "<h3 class=\"section-title\">👑 प्रबन्धकीय एवं एडमिन मण्डल</h3>" +
          "<span class=\"section-hint\">" + barCnt + " पद • " + list.length + " सदस्य</span>" +
        "</div>" +
        "<div style=\"font-size:12px; color:var(--text-muted); margin-bottom:9px;\">पद के अनुसार बार खोलें — हर सदस्य की कवि प्रोफ़ाइल और अतिरिक्त एडमिन विवरण यहीं उपलब्ध हैं।</div>" +
        "<div class=\"search-box\" style=\"margin-bottom:11px;\">" +
          "<span class=\"search-icon\">🔍</span>" +
          "<input id=\"kc-about-admin-search\" value=\"" + kcEsc(_adminSearchQuery) + "\" type=\"text\" placeholder=\"नाम, पद या शहर खोजें...\" oninput=\"onAdminAccordionSearch(this.value, this.id)\" />" +
        "</div>" +
        "<div id=\"kc-about-admin-list\">" + kcBuildDesignationBarsHTML(list, _adminSearchQuery) + "</div>" +
      "</div>";
  };

  window.renderAdminsDirectory = function() {
    var grid = document.getElementById("admins-dir-grid");
    if (!grid) return;
    window.reconcileAllPoetAdminLinks();
    var qEl = document.getElementById("admin-search");
    var q = ((qEl ? qEl.value : "") || _adminSearchQuery).trim().toLowerCase();
    var list = window.kcSortAdminsHierarchically((window.state && state.admins) || []).filter(function(a) {
      return !q || (typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || ""), q) : (((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || "")).toLowerCase().indexOf(q) !== -1));
    });
    var cntEl = document.getElementById("admins-dir-count");
    if (cntEl) cntEl.textContent = list.length + " सदस्य • पद अनुसार";
    grid.className = "kc-desig-groups-wrap";
    window.kcSetHtmlIfChanged(grid, kcBuildDesignationBarsHTML(list, q));
  };

  window.openAdminDetail = function(id) {
    return window.kcNavTxn("openAdminDetail", false, function() {
      if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("openAdminDetail:before", { id: id });
      _openAdminMemberId = id;
      var adm = (window.state && state.admins || []).find(function(x) { return x && x.id === id; });
      if (adm) {
        var k = String(adm.designation || "प्रबन्धकीय सदस्य").trim().replace(/\s+/g, " ").toLowerCase();
        _openDesigKeys[k] = true;
      }
      window.renderAdminsInAboutTab();
      window.renderAdminsDirectory();
    });
  };

  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)
})();

(function() {
  if (window.__KC_BACK_PHOTO_SHIELD_V1685__) return;
  window.__KC_BACK_PHOTO_SHIELD_V1685__ = true;

  var _kcPageStack = [];
  var _kcRestoringBack = false;
  var _kcNavTxnDepth = 0;
  var _lastExitTapTs = 0;
  var _lastBackRunTs = 0;

  function isCapNative() {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }

  function isVisibleEl(el) {
    if (!el) return false;
    try {
      var cs = window.getComputedStyle(el);
      return cs && cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0";
    } catch (e) {
      return el.style && el.style.display !== "none";
    }
  }

  function kcCaptureCurrentPageSnap() {
    var st = window.state || {};
    var tab = st.activeTab || "poems";
    return {
      tab: tab,
      manchView: (tab === "manch") ? (st.manchView || "hub") : "hub",
      manchSub: (tab === "manch" && st.manchView === "detail") ? (st.manchSub || "studio") : "",
      poetName: (tab === "poets") ? String(st.activePoetName || "") : "",
      adminId: (tab === "admins") ? String(st.activeAdminId || "") : "",
      koshSub: (tab === "kosh") ? (st.koshSubTab || "poems") : "",
      cornerSub: (tab === "corner") ? (st.cornerSubTab || "poems") : ""
    };
  }

  function kcSnapsEqual(a, b) {
    if (!a || !b) return false;
    return a.tab === b.tab &&
      a.manchView === b.manchView &&
      a.manchSub === b.manchSub &&
      a.poetName === b.poetName &&
      a.adminId === b.adminId &&
      a.koshSub === b.koshSub &&
      a.cornerSub === b.cornerSub;
  }

  function kcPushPageSnapshot(snap) {
    if (_kcRestoringBack || !snap || !snap.tab) return;
    var top = _kcPageStack.length ? _kcPageStack[_kcPageStack.length - 1] : null;
    if (top && kcSnapsEqual(top, snap)) return;
    _kcPageStack.push(snap);
    if (_kcPageStack.length > 40) _kcPageStack.shift();
  }

  // [v217 ZERO-MONKEY-PATCH NAV HANDLER]: Registered cleanly on window._kcNavTxnHandler (ZERO dynamic global wrapping!)
  window._kcNavTxnHandler = function(fnName, skipPush, fn) {
    if (_kcRestoringBack || skipPush) return fn();
    var isOuter = (_kcNavTxnDepth === 0);
    var prevSnap = isOuter ? kcCaptureCurrentPageSnap() : null;
    _kcNavTxnDepth += 1;
    try {
      return fn();
    } finally {
      _kcNavTxnDepth -= 1;
      if (isOuter && prevSnap) {
        var nextSnap = kcCaptureCurrentPageSnap();
        if (!kcSnapsEqual(prevSnap, nextSnap)) kcPushPageSnapshot(prevSnap);
      }
    }
  };

  function kcRestorePageSnapshot(snap) {
    if (!snap || !snap.tab) return;
    _kcRestoringBack = true;
    try {
      var rawSwitch = window.switchTab;
      if (snap.tab === "manch") {
        window.__kcOpeningManchDirectSub = (snap.manchView === "detail");
        window.__kcPreserveManchSub = snap.manchSub || "";
        if (typeof rawSwitch === "function") rawSwitch("manch", true);
        window.__kcOpeningManchDirectSub = false;
        window.__kcPreserveManchSub = "";
        if (snap.manchView === "detail" && snap.manchSub) {
          if (typeof window.setManchSub === "function") {
            window.setManchSub(snap.manchSub);
          }
        } else if (typeof window.kcCloseManchSection === "function") {
          window.kcCloseManchSection();
        }
      } else if (snap.tab === "poets") {
        if (snap.poetName) {
          if (typeof window.openPoetProfile === "function") {
            window.openPoetProfile(snap.poetName);
          }
        } else {
          if (typeof rawSwitch === "function") rawSwitch("poets", true);
          if (typeof window.closePoetDetail === "function") {
            window.closePoetDetail(true);
          }
        }
      } else if (snap.tab === "admins") {
        if (typeof rawSwitch === "function") rawSwitch("admins", true);
        if (snap.adminId && typeof window.openAdminDetail === "function") {
          window.openAdminDetail(snap.adminId);
        } else if (typeof window.closeAdminDetail === "function") {
          window.closeAdminDetail(true);
        }
      } else if (snap.tab === "kosh") {
        if (typeof rawSwitch === "function") rawSwitch("kosh", true);
        if (snap.koshSub && typeof window.setKavyaKoshSubMode === "function") {
          window.setKavyaKoshSubMode(snap.koshSub);
        }
      } else if (snap.tab === "corner") {
        if (snap.cornerSub && window.state) state.cornerSubTab = snap.cornerSub;
        if (typeof rawSwitch === "function") rawSwitch("corner", true);
      } else {
        if (typeof rawSwitch === "function") rawSwitch(snap.tab, true);
      }
      if (typeof window.syncActiveTabAttr === "function") { try { window.syncActiveTabAttr(); } catch (e) {} }
    } finally {
      _kcRestoringBack = false;
    }
  }

  window.kcPerformUnifiedBack = function() {
    var now = Date.now();
    if (now - _lastBackRunTs < 180) return;
    _lastBackRunTs = now;

    if (document.querySelector(".kc-vid-fs-active") && typeof window.kcExitModalVideoFullscreen === "function") {
      window.kcExitModalVideoFullscreen();
      return;
    }
    var tpHitsEl = document.getElementById("kcs18-tp-live-hits");
    if (tpHitsEl && tpHitsEl.innerHTML && tpHitsEl.innerHTML.trim() && typeof window.kcCloseStudioTpHits === "function") {
      try { window.kcCloseStudioTpHits(false); return; } catch (e) {}
    }
    if (document.getElementById("kcs18-tp-editor-wrap") && typeof window.kcToggleStudioTpEditor === "function") {
      try { window.kcToggleStudioTpEditor(false); return; } catch (e) {}
    }
    if ((document.getElementById("kcs18-review-overlay") || (window.chaupalStudioState && chaupalStudioState.reviewOpen)) && typeof window.kcs16Action === "function") {
      try { window.kcs16Action("closeReview"); return; } catch (e) {}
    }
    if (window.chaupalStudioState && chaupalStudioState.liveStageDrawer && typeof window.kcs16Action === "function") {
      try { window.kcs16Action("liveDrawer", ""); return; } catch (e) {}
    }
    if (window.chaupalStudioState && chaupalStudioState.guestFullscreen && typeof window.kcs16Action === "function") {
      try { window.kcs16Action("toggleGuestFs"); return; } catch (e) {}
    }
    if (window.chaupalStudioState && chaupalStudioState.liveFullscreen && typeof window.kcs16Action === "function") {
      try { window.kcs16Action("toggleFullscreen"); return; } catch (e) {}
    }
    if (document.body.classList.contains("kc-studio-fs-active") && typeof window.kcExitAllStudioOverlaysAndChrome === "function") {
      window.kcExitAllStudioOverlaysAndChrome(false);
    }

    var topDynamicIds = [
      "kcs18-mic-check-ov",
      "kc-inapp-confirm-modal",
      "kc-global-search-modal",
      "kc-inapp-policy-modal",
      "kc-play-safety-modal",
      "kc-auto-apk-modal-2554",
      "kc-apk-upd-modal",
      "kc-shabdakosh-add-modal",
      "kc-word-meaning-popover",
      "kc-hd-save-sheet",
      "kc-ss-hub-overlay",
      "ss-action-sheet-ov",
      "kc-inapp-auth-sheet"
    ];
    // [v203 CLEAN UNIFIED BACK-MODAL CLOSE]: Use dedicated closers, sync body.kc-modal-open & remove duplicate branches!
    for (var ti = 0; ti < topDynamicIds.length; ti++) {
      var dId = topDynamicIds[ti];
      var dEl = document.getElementById(dId);
      if (dEl) {
        if (dId === "kc-word-meaning-popover" && typeof window.kcCloseWordMeaningPopover === "function") {
          window.kcCloseWordMeaningPopover();
        } else if (dId === "kc-global-search-modal" && typeof window.kcCloseGlobalSearchModal === "function") {
          window.kcCloseGlobalSearchModal();
        } else if (dId === "ss-action-sheet-ov" && typeof window.ssCloseActionSheet === "function") {
          window.ssCloseActionSheet();
        } else {
          dEl.remove();
        }
        try { if (typeof window.kcSyncModalOpenClass === "function") window.kcSyncModalOpenClass(); else document.body.classList.toggle("kc-modal-open", !!document.querySelector(".modal-overlay.open")); } catch (eSm) {}
        return;
      }
    }

    var callOv = document.getElementById("kc-persistent-call-overlay");
    if (callOv && callOv.classList.contains("open") && !callOv.classList.contains("minimized")) {
      if (window.chaupalSocialState && (chaupalSocialState.isInviteDrawerOpen || chaupalSocialState.isChatDrawerOpen || chaupalSocialState.isStageDrawerOpen)) {
        chaupalSocialState.isInviteDrawerOpen = false;
        chaupalSocialState.isChatDrawerOpen = false;
        chaupalSocialState.isStageDrawerOpen = false;
        if (typeof window.kcSyncDrawerStates === "function") window.kcSyncDrawerStates();
        else document.querySelectorAll("#kc-call-invite-drawer, #kc-call-chat-drawer, #kc-call-stage-drawer").forEach(function(drC) { drC.classList.remove("open"); });
        if (typeof window.syncPersistentCallStageDOM === "function") window.syncPersistentCallStageDOM();
        return;
      }
      if (typeof window.toggleCallMinimizeMode === "function") {
        try { window.toggleCallMinimizeMode(); return; } catch (e) {}
      }
    }

    var splash = document.getElementById("splash-screen");
    if (splash && !splash.classList.contains("hide")) {
      if (typeof window.dismissSplash === "function") window.dismissSplash(true);
      else splash.classList.add("hide");
      return;
    }

    var ssOv = document.getElementById("kc-ss24-overlay") || document.getElementById("kc-swarsabha-overlay");
    if (ssOv && ssOv.classList.contains("open") && !ssOv.classList.contains("minimized")) {
      var ssDr = document.getElementById("ss24-drawer") || document.getElementById("ss-drawer");
      if (ssDr && ssDr.classList.contains("open")) {
        if (typeof window.ssToggleDrawer === "function") window.ssToggleDrawer("");
        else ssDr.classList.remove("open");
        return;
      }
      if (window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.ssToggleMinimize === "function") {
        try { window.ssToggleMinimize(); return; } catch (e) {}
      }
      if (typeof window.ssCloseOrLeave === "function") {
        try { window.ssCloseOrLeave(); return; } catch (e) {}
      }
      ssOv.classList.remove("open");
      return;
    }

    var openModals = Array.prototype.slice.call(document.querySelectorAll(".modal-overlay.open"));
    if (openModals.length) {
      openModals.sort(function(a, b) {
        var za = parseInt(window.getComputedStyle(a).zIndex, 10) || 100;
        var zb = parseInt(window.getComputedStyle(b).zIndex, 10) || 100;
        return za - zb;
      });
      var topModal = openModals[openModals.length - 1];
      var mId = topModal.id || "";
      if (mId === "kc-daily-special-sheet" && typeof window.kcCloseDailySpecialSheet === "function") {
        window.kcCloseDailySpecialSheet();
      } else if (mId === "kc-native-menu-sheet" && typeof window.kcCloseNativeMenuSheet === "function") {
        window.kcCloseNativeMenuSheet();
      } else if (mId === "kc-notif-wizard-modal" && typeof window.kcDismissNotifWizard === "function") {
        window.kcDismissNotifWizard(false);
      } else if (mId === "video-modal" && typeof window.closeVideoModal === "function") {
        window.closeVideoModal(true);
      } else if (mId === "kc-sahitya-poet-modal") {
        if (typeof window.kcCloseSahityaPoetModal === "function") window.kcCloseSahityaPoetModal(true);
        else topModal.remove();
      } else if (mId === "kc-shabdakosh-add-modal" || mId === "kc-chhand-picker-modal" || mId === "kc-pathshala-picker-modal") {
        topModal.remove();
      } else if (mId && typeof window.closeModal === "function") {
        if (mId === "reader-modal" && typeof window.kcStopActiveVoiceRecitationNow === "function") window.kcStopActiveVoiceRecitationNow();
        window.closeModal(mId, true);
      } else {
        if (mId === "reader-modal" && typeof window.kcStopActiveVoiceRecitationNow === "function") window.kcStopActiveVoiceRecitationNow();
        topModal.classList.remove("open");
      }
      return;
    }

    var fltDrawer = document.getElementById("home-filter-drawer");
    if (fltDrawer && fltDrawer.hasAttribute("open")) {
      fltDrawer.removeAttribute("open");
      var fltBtn = document.getElementById("kc-inline-filter-btn");
      if (fltBtn) fltBtn.classList.remove("is-open");
      return;
    }

    var curSnap = kcCaptureCurrentPageSnap();
    while (_kcPageStack.length) {
      var prevSnap = _kcPageStack.pop();
      if (!kcSnapsEqual(prevSnap, curSnap)) {
        kcRestorePageSnapshot(prevSnap);
        return;
      }
    }

    if (window.state && state.activeTab === "manch" && state.manchView === "detail") {
      kcRestorePageSnapshot({ tab: "manch", manchView: "hub", manchSub: "", poetName: "", adminId: "", koshSub: "", cornerSub: "" });
      return;
    }
    var poetDet = document.getElementById("poet-detail-view");
    if (window.state && state.activeTab === "poets" && (state.activePoetName || isVisibleEl(poetDet))) {
      kcRestorePageSnapshot({ tab: "poets", manchView: "hub", manchSub: "", poetName: "", adminId: "", koshSub: "", cornerSub: "" });
      return;
    }
    var admDet = document.getElementById("admin-detail-view");
    if (window.state && state.activeTab === "admins" && (state.activeAdminId || isVisibleEl(admDet))) {
      kcRestorePageSnapshot({ tab: "admins", manchView: "hub", manchSub: "", poetName: "", adminId: "", koshSub: "", cornerSub: "" });
      return;
    }
    if (window.state && state.activeTab && state.activeTab !== "poems") {
      kcRestorePageSnapshot({ tab: "poems", manchView: "hub", manchSub: "", poetName: "", adminId: "", koshSub: "", cornerSub: "" });
      return;
    }

    // [v135 ZERO-ACCIDENTAL-KILL BACK SHIELD]: NEVER exitApp() while user is live in Swar-Sabha or an active Call!
    // Pressing Back on Home tab while minimized simply re-expands the live room/call (or moves app to background cleanly).
    if (window.__KC_SS_ACTIVE_ROOM_ID__) {
      var ssOvB = document.getElementById("kc-ss24-overlay");
      if (ssOvB && ssOvB.classList.contains("minimized") && typeof window.ssToggleMinimize === "function") {
        try { window.ssToggleMinimize(); return; } catch (eSsB) {}
      }
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.moveAppToBackground === "function") {
        try { window.KCAndroidAudio.moveAppToBackground(); return; } catch (eBgB) {}
      }
      if (typeof window.showToast === "function") window.showToast("🎙️ स्वर-सभा सजीव है — बाहर निकलने हेतु ‘🚪 बाहर’ दबाएँ");
      return;
    }
    if (window.chaupalSocialState && chaupalSocialState.activeCallSession) {
      var callOvB = document.getElementById("kc-persistent-call-overlay");
      // [v189 CORRECT CALL RESTORE FN]: Use canonical window.toggleCallMinimizeMode() to restore minimized call!
      if (callOvB && callOvB.classList.contains("minimized") && typeof window.toggleCallMinimizeMode === "function") {
        try { window.toggleCallMinimizeMode(); return; } catch (eClB) {}
      }
      if (window.KCAndroidAudio && typeof window.KCAndroidAudio.moveAppToBackground === "function") {
        try { window.KCAndroidAudio.moveAppToBackground(); return; } catch (eBgC) {}
      }
      return;
    }

    if (now - _lastExitTapTs < 2500) {
      if (isCapNative() && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
        try { window.Capacitor.Plugins.App.exitApp(); } catch (e) {}
      }
    } else {
      _lastExitTapTs = now;
      if (typeof window.showToast === "function") {
        window.showToast("बाहर निकलने के लिए एक बार और बैक दबाएँ");
      }
    }
  };

  // Keep global dispatcher ALWAYS pointing to the latest document's kcPerformUnifiedBack (survives live bundle refresh!)
  window.__KC_LIVE_BACK_FN__ = window.kcPerformUnifiedBack;

  window.kcBindUnifiedBackSystem = function() {
    // A. Deduplicated popstate handler (browser / webview fallback)
    if (window.__KC_POPSTATE_FN__) {
      try { window.removeEventListener("popstate", window.__KC_POPSTATE_FN__); } catch (e) {}
    }
    if (typeof window.handleSystemBackStep === "function") {
      try { window.removeEventListener("popstate", window.handleSystemBackStep); } catch (e) {}
    }
    window.__KC_POPSTATE_FN__ = function() {
      if (typeof window.__KC_LIVE_BACK_FN__ === "function") {
        window.__KC_LIVE_BACK_FN__();
      }
    };
    window.addEventListener("popstate", window.__KC_POPSTATE_FN__);

    // B. [v189 DEDUPLICATED BACKBUTTON LISTENER]: Remove stale listener before adding single stable handler!
    if (window.__KC_DOC_BACKBUTTON_FN__) {
      try { document.removeEventListener("backbutton", window.__KC_DOC_BACKBUTTON_FN__, false); } catch (e) {}
    }
    window.__KC_DOC_BACKBUTTON_FN__ = function(ev) {
      try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e) {}
      if (typeof window.__KC_LIVE_BACK_FN__ === "function") {
        window.__KC_LIVE_BACK_FN__();
      }
    };
    document.addEventListener("backbutton", window.__KC_DOC_BACKBUTTON_FN__, false);

    // C. Capacitor native Android App.addListener("backButton") — cleanly remove stale handle & bind live dispatcher
    if (isCapNative() && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      var AppPlugin = window.Capacitor.Plugins.App;
      var attachNativeListener = function() {
        try {
          var p = AppPlugin.addListener("backButton", function() {
            if (typeof window.__KC_LIVE_BACK_FN__ === "function") {
              window.__KC_LIVE_BACK_FN__();
            }
          });
          window.__KC_CAP_BACK_REGISTERED__ = true;
          if (p && typeof p.then === "function") {
            p.then(function(handle) { window.__KC_BACK_HANDLE__ = handle; }).catch(function() {});
          } else {
            window.__KC_BACK_HANDLE__ = p;
          }
        } catch (e) {}
      };

      if (window.__KC_BACK_HANDLE__ && typeof window.__KC_BACK_HANDLE__.remove === "function") {
        try {
          var rem = window.__KC_BACK_HANDLE__.remove();
          window.__KC_BACK_HANDLE__ = null;
          if (rem && typeof rem.then === "function") {
            rem.then(attachNativeListener).catch(attachNativeListener);
          } else {
            attachNativeListener();
          }
        } catch (e) {
          attachNativeListener();
        }
      } else if (!window.__KC_CAP_BACK_REGISTERED__) {
        attachNativeListener();
      } else {
        // Already registered with a stable delegator; also ensure no old static callback from v16.82 remains
        if (typeof AppPlugin.removeAllListeners === "function") {
          try {
            var rAll = AppPlugin.removeAllListeners();
            if (rAll && typeof rAll.then === "function") {
              rAll.then(attachNativeListener).catch(attachNativeListener);
            } else {
              attachNativeListener();
            }
          } catch (e) {
            attachNativeListener();
          }
        }
      }
    }
  };

  // ==================== PERMANENT PHOTO PROTECTION SHIELD ====================
  // Prevents any background sync or edit from accidentally wiping a saved poet/admin portrait with empty string!
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("cloudSaveDoc:before", "11_photo_protection_shield", function(ctx) {
      if (!ctx) return;
      var section = ctx.section, id = ctx.id, data = ctx.data;
      if ((section === "poets" || section === "admins") && data && !data.photo && !data._photoExplicitlyCleared) {
        var existingList = (window.state && (section === "poets" ? state.poets : state.admins)) || [];
        var prevRec = existingList.find(function(x) { return x && x.id === id; });
        var rescued = (prevRec && prevRec.photo) || "";
        if (!rescued && typeof window.kcResolveBestMemberPhoto === "function") {
          rescued = window.kcResolveBestMemberPhoto(
            section === "poets" ? data : null,
            section === "admins" ? data : null,
            data.ownerEmail || data.email || ""
          );
        }
        if (rescued) data.photo = rescued;
      }
    }, 10);
  }

  // Bind immediately and re-verify after boot
  window.kcBindUnifiedBackSystem();
  setTimeout(window.kcBindUnifiedBackSystem, 700);
})();

(function() {
  if (window.__KC_SMOOTH_COVER_V1900__) return;
  window.__KC_SMOOTH_COVER_V1900__ = true;

  var LOCK_KEY = "kc_locked_poem_covers_v1900";
  var lockedCovers = {};
  try {
    var savedMap = JSON.parse(sessionStorage.getItem(LOCK_KEY) || "{}");
    if (savedMap && typeof savedMap === "object") lockedCovers = savedMap;
  } catch (e) {}

  function persistLockedCovers() {
    try { sessionStorage.setItem(LOCK_KEY, JSON.stringify(lockedCovers)); } catch (e) {}
  }

  function hasCustomUploadedCover(poem) {
    if (!poem) return false;
    var broken = typeof window.kcIsBrokenExternalImage === "function" ? window.kcIsBrokenExternalImage : function() { return false; };
    if (poem.customCover && !broken(poem.customCover)) return true;
    if (poem.isCustomUploadedCover && poem.bhavImage && !broken(poem.bhavImage)) return true;
    return false;
  }

  function resolveExactCardVisualForPoem(poem) {
    if (!poem) return { url: "", label: "", isPhoto: false, fallback: "" };
    var broken = typeof window.kcIsBrokenExternalImage === "function" ? window.kcIsBrokenExternalImage : function() { return false; };
    var canvasFallback = (typeof window.kcGetOrCreatePoemCover === "function") ? window.kcGetOrCreatePoemCover(poem, false, true) : (poem.bhavImage || "");

    // 1. Respect permanent https:// cover FIRST (uploaded or saved AI cover — NEVER let stale data:image/ beat https://!)
    if (hasCustomUploadedCover(poem)) {
      var permHttps = (typeof window.kcGetCachedAiBhavForPoem === "function") ? window.kcGetCachedAiBhavForPoem(poem) : "";
      var cu = permHttps || ((poem.customCover && !broken(poem.customCover)) ? poem.customCover : poem.bhavImage);
      var isSvgBaked = String(cu || "").indexOf("data:image/svg+xml") === 0;
      return { url: cu, label: poem.mood || poem.genre || "काव्य चित्र", isPhoto: !isSvgBaked, isCustomCover: true, fallback: canvasFallback };
    }

    // Purge ALL legacy generic Unsplash stock photo locks so mismatched vans/Taj Mahal never linger in cache!
    try {
      var _oldLk = lockedCovers && lockedCovers[String(poem.id || "")];
      if (_oldLk && (String(_oldLk).indexOf("images.unsplash.com") !== -1 || String(_oldLk).indexOf("data:image/svg+xml") === 0)) {
        delete lockedCovers[String(poem.id || "")];
        persistLockedCovers();
      }
    } catch (e) {}
    // 2. Use the EXACT photorealistic visual shown on Home/Kosh cards (via kcGetRealVisualForPoem)!
    if (typeof window.kcGetRealVisualForPoem === "function") {
      try {
        var vis = window.kcGetRealVisualForPoem(poem);
        if (vis && vis.url && !broken(vis.url)) {
          lockedCovers[String(poem.id || "")] = vis.url;
          persistLockedCovers();
          return { url: vis.url, label: vis.label || poem.mood || "", isPhoto: true, fallback: canvasFallback };
        }
      } catch (e) {}
    }

    // 3. Fallback to locked session cover or generated cinematic canvas
    var pid = String(poem.id || "");
    var u = (pid && lockedCovers[pid]) || canvasFallback;
    return { url: u, label: poem.mood || "", isPhoto: true, isPureArtFallback: true, fallback: canvasFallback };
  }

  function escSimple(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Enforce 100% IDENTICAL cover visual inside Reader Modal (matches Home & Kosh cards pixel-for-pixel!)
  window.kcSyncExactCoverInReader = syncExactCoverInReader;
  function syncExactCoverInReader(poemId) {
    if (!window.state || !Array.isArray(state.poems)) return;
    var pid = poemId || state.currentReaderPoemId;
    if (!pid) return;
    var p = state.poems.find(function(x) { return x && x.id === pid; });
    if (!p) return;

    var rb = document.getElementById("reader-body");
    if (!rb) return;
    var vis = resolveExactCardVisualForPoem(p);
    if ((!vis.isPhoto || vis.isPureArtFallback) && !vis.isCustomCover && window.__kcWorkerAiBhavEnabled && typeof window.kcGenerateTrueAiBhavCover === "function" && rb.dataset.aiReqFor !== String(p.id || "")) {
      rb.dataset.aiReqFor = String(p.id || "");
      // [v103 ZERO-REGEN LAW] Opening an existing poem in Reader ONLY fetches already-saved permanent covers (cacheOnly: true)!
      window.kcGenerateTrueAiBhavCover(p.id, { silent: true, cacheOnly: true });
    }
    if (!vis.url) return;

    // 1. [v179 ZERO-WASTE MINI-THUMB]: Keep mini-thumb on instant 0ms blob or ~30KB thumbCover (never pull 1.5MB HD for a 44px thumb!)
    var fastMiniU = (typeof window.kcGetCardCoverUrlForPoem === "function") ? window.kcGetCardCoverUrlForPoem(p) : vis.url;
    var fastMiniFinal = (typeof window.kcGetInstantBlobCoverIfReady === "function" && window.kcGetInstantBlobCoverIfReady(fastMiniU)) || fastMiniU || vis.url;
    rb.querySelectorAll("img.kc-reader-cover-mini-thumb").forEach(function(th) {
      if (th.getAttribute("src") !== fastMiniFinal) {
        th.referrerPolicy = "no-referrer";
        th.src = fastMiniFinal;
        th.onerror = function() { if (vis.fallback && this.src !== vis.fallback) this.src = vis.fallback; };
      }
    });

    // 2. Update main cover image inside Reader (with clean title + mood overlay when photorealistic!)
    var fullImg = rb.querySelector("img.reader-bhav-img");
    if (fullImg) {
      if (vis.isPhoto) {
        var box = fullImg.closest(".kc-reader-real-cover-box");
        if (!box) {
          box = document.createElement("div");
          box.className = "kc-reader-real-cover-box";
          fullImg.parentNode.insertBefore(box, fullImg);
          box.appendChild(fullImg);
          var scrim = document.createElement("div");
          scrim.className = "kc-reader-real-cover-scrim";
          var cap = document.createElement("div");
          cap.className = "kc-reader-real-cover-caption";
    var _fmtPCont = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.content || "", p.language) : (p.content || "");
          var _cLines = (typeof window.kcGetPoemPosterLines === "function") ? window.kcGetPoemPosterLines(Object.assign({}, p, { content: _fmtPCont })) : String(_fmtPCont || "").split(/\r?\n/).map(function(s){return s.trim();}).filter(Boolean).slice(0, 2);
          var _ptObj = (typeof getAllPoetObjects === "function") ? getAllPoetObjects().find(function(x){return x && x.name === p.poet;}) : null;
          var _ptImg = (_ptObj && _ptObj.photo) ? _ptObj.photo : "";
          var _ptAvHtml = _ptImg
            ? ("<img src=\"" + escSimple(_ptImg) + "\" alt=\"\" style=\"width:24px;height:24px;border-radius:50%;object-fit:cover;border:1.5px solid #FDE047;\" />")
            : ("<span style=\"width:24px;height:24px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FFE8A3;font-size:11px;font-weight:800;border:1.5px solid #FDE047;\">" + escSimple(String(p.poet || "क").charAt(0)) + "</span>");
          var _cQuoteHtml = _cLines.length
            ? ("<div style=\"font-family:'Tiro Devanagari Hindi',serif;font-size:" + (_cLines.length >= 3 ? "11px" : "12px") + ";line-height:1.45;color:#FFF8E7;text-shadow:0 1px 6px #000;margin:5px auto 7px;padding:5px 9px;border-radius:10px;background:rgba(16,5,9,0.58);border:1px solid rgba(247,220,139,0.34);max-width:94%;\">" +
                _cLines.map(function(ln, idx) {
                  return "<div style=\"white-space:normal;word-break:keep-all;\">" + (idx === 0 ? "“" : "") + escSimple(ln) + (idx === _cLines.length - 1 ? "”" : "") + "</div>";
                }).join("") +
              "</div>")
            : "";
          cap.innerHTML =
            "<div class=\"kc-reader-real-cover-title\">" + escSimple(p.title || "") + "</div>" +
            _cQuoteHtml +
            "<div style=\"display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:999px;background:rgba(16,5,9,0.84);border:1px solid rgba(247,220,139,0.75);color:#FEF08A;font-size:11px;font-weight:800;\">" + _ptAvHtml + "<span>" + escSimple(p.poet || "काव्य चौपाल") + "</span></div>";
          box.appendChild(scrim);
          box.appendChild(cap);
        }
      }
      fullImg.referrerPolicy = "no-referrer";
      var accDetails = fullImg.closest ? fullImg.closest("details.kc-reader-cover-accordion") : null;
      if (accDetails && !accDetails.open && String(vis.url || "").indexOf("http") === 0) {
        // [v179 ZERO-WASTE READER]: Accordion is collapsed — keep full HD in data-kc-hd-src until user expands!
        fullImg.setAttribute("data-kc-hd-src", vis.url);
      } else if (fullImg.getAttribute("src") !== vis.url) {
        fullImg.removeAttribute("data-kc-hd-src");
        fullImg.src = vis.url;
      }
      fullImg.onerror = function() {
        if (vis.fallback && this.src !== vis.fallback) {
          this.src = vis.fallback;
        }
      };
    }
  }

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openReader:after", "reader_exact_cover_sync", function(ctx) {
      var pid = ctx && ctx.poemId;
      if (!pid) return;
      syncExactCoverInReader(pid);
      requestAnimationFrame(function() { syncExactCoverInReader(pid); });
    }, 90);
  }

  // ==================== UNIFIED rAF-COALESCED SMOOTH RENDER COORDINATOR ====================
  var _rafRenderPending = false;
  var _isScrollingNow = false;
  var _scrollEndTimer = null;
  var _deferredAfterScroll = false;

  document.addEventListener("scroll", function() {
    if (window.__kcProgrammaticScrollAt && (Date.now() - window.__kcProgrammaticScrollAt) < 220) return;
    _isScrollingNow = true;
    if (_scrollEndTimer) clearTimeout(_scrollEndTimer);
    _scrollEndTimer = setTimeout(function() {
      _isScrollingNow = false;
      if (_deferredAfterScroll) {
        _deferredAfterScroll = false;
        scheduleSmoothRenderAll();
      }
    }, 90);
  }, { capture: true, passive: true });

  function runCoalescedRenderAll(forceImmediate) {
    _rafRenderPending = false;
    if (window.kcIsMediaBusy && window.kcIsMediaBusy()) return;
    if (!forceImmediate && typeof isUserTypingInForm === "function" && isUserTypingInForm()) return;
    if (!forceImmediate && _isScrollingNow) {
      _deferredAfterScroll = true;
      return;
    }
    if (typeof window.kcRunRenderAllCore === "function") {
      try { window.kcRunRenderAllCore(); } catch (e) { try { console.warn("renderAll isolated recovery:", e); } catch (e2) {} }
    }
    try {
      if (window.state && state.activeTab === "poems") {
        var pgChk = document.getElementById("poems-grid");
        if (pgChk && (!pgChk.children.length || pgChk.querySelector(".kc-boot-skel")) && Array.isArray(state.poems) && state.poems.length) {
          if (typeof window.renderPoemsGrid === "function") window.renderPoemsGrid();
        }
        var dmChk = document.getElementById("kc-darbar-metrics-strip");
        if (dmChk && !dmChk.children.length && typeof window.renderDarbarMetricsStrip === "function") {
          window.renderDarbarMetricsStrip();
        }
      }
    } catch (eIso) {}
    var rm = document.getElementById("reader-modal");
    if (rm && rm.classList.contains("open")) {
      syncExactCoverInReader();
    }
  }

  function scheduleSmoothRenderAll() {
    if (_rafRenderPending) return;
    _rafRenderPending = true;
    if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(function() { runCoalescedRenderAll(false); });
    else setTimeout(function() { runCoalescedRenderAll(false); }, 16);
  }

  window.kcRenderAllImmediate = function() {
    _isScrollingNow = false;
    _deferredAfterScroll = false;
    runCoalescedRenderAll(true);
  };
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAll:schedule", "11_raf_coalesced_render", function() {
      scheduleSmoothRenderAll();
      return true;
    }, 10);
  }

  // [v26.05] SINGLE UNIFIED TURBO FIRST-PAINT: Render active Home Page ONCE right after all scripts finish parsing!
  var kcRunBootPaintSafe = function() {
    try {
      if (typeof window.reconcileAllPoetAdminLinks === "function") window.reconcileAllPoetAdminLinks();
      if (typeof window.kcRenderAllImmediate === "function") window.kcRenderAllImmediate();
      else if (typeof window.renderAll === "function") window.renderAll();
      if (typeof window.kcMarkFirstPaintReady === "function") window.kcMarkFirstPaintReady();
    } catch (e) {}
  };
  requestAnimationFrame(kcRunBootPaintSafe);
  // Self-healing boot watchdog: guarantees Home & Chaupal Sahitya NEVER stay blank/skeleton!
  [450, 1400].forEach(function(msW) {
    setTimeout(function() {
      try {
        var pg = document.getElementById("poems-grid");
        var curT = (window.state && state.activeTab) || "poems";
        if (curT === "poems" && pg && (pg.querySelector(".kc-boot-skel") || !pg.children.length)) {
          kcRunBootPaintSafe();
          if (typeof window.renderPoemsGrid === "function") window.renderPoemsGrid();
          if (typeof window.renderDarbarMetricsStrip === "function") window.renderDarbarMetricsStrip();
        }
      } catch (eW) {}
    }, msW);
  });
})();

// ================= v26.05 UNIVERSAL SMART DEEP-LINK ROUTER (APP LINKS + CUSTOM SCHEME + WEB) =================
(function kcInitDeepLinkRouterV2605() {
  var _lastRoutedKey = "";
  var _lastRoutedTs = 0;

  function dismissSplashFast() {
    try {
      var sp = document.getElementById("splash-screen");
      if (sp) { sp.classList.add("hide"); sp.style.display = "none"; }
      if (typeof window.dismissSplash === "function") window.dismissSplash(true);
    } catch (e) {}
  }

  function parseDeepLinkInput(input) {
    var out = { dlType: "", dlId: "", dlMode: "", dlTitle: "", url: "" };
    if (!input) return out;
    if (typeof input === "object") {
      out.dlType = String(input.dlType || input.type || "").trim().toLowerCase();
      out.dlId = String(input.dlId || input.id || input.roomId || input.targetId || "").trim();
      out.dlMode = String(input.dlMode || input.mode || input.m || "").trim().toLowerCase();
      out.dlTitle = String(input.dlTitle || input.title || input.t || "").trim();
      out.url = String(input.url || "").trim();
    } else if (typeof input === "string") {
      out.url = input.trim();
    }
    if (out.url && (!out.dlType || !out.dlId)) {
      try {
        var norm = out.url.replace(/^kavyachaupal:\/\//i, "https://kavyachaupal.local/");
        var u = new URL(norm);
        var sp = u.searchParams;
        if (!out.dlType) out.dlType = String(sp.get("type") || sp.get("kind") || "").trim().toLowerCase();
        if (!out.dlId) out.dlId = String(sp.get("id") || sp.get("roomId") || sp.get("poemId") || "").trim();
        if (!out.dlMode) out.dlMode = String(sp.get("m") || sp.get("mode") || "").trim().toLowerCase();
        if (!out.dlTitle) out.dlTitle = String(sp.get("t") || sp.get("title") || "").trim();
        var p = u.pathname || "";
        if (!out.dlType) {
          if (p.indexOf("/p/") === 0) { out.dlType = "poem"; out.dlId = decodeURIComponent(p.slice(3)); }
          else if (p.indexOf("/s/") === 0) { out.dlType = "swarsabha"; out.dlId = decodeURIComponent(p.slice(3)); }
          else if (p.indexOf("/poet/") === 0) { out.dlType = "poet"; out.dlId = decodeURIComponent(p.slice(6)); }
          else if (p.indexOf("/v/") === 0) { out.dlType = "video"; out.dlId = decodeURIComponent(p.slice(3)); }
          else if (p.indexOf("/b/") === 0) { out.dlType = "ebook"; out.dlId = decodeURIComponent(p.slice(3)); }
          else if (p.indexOf("/e/") === 0) { out.dlType = "event"; out.dlId = decodeURIComponent(p.slice(3)); }
        }
      } catch (e) {}
    }
    return out;
  }

  function fetchDocDirect(col, id) {
    return new Promise(function(resolve) {
      try {
        if (!window.db || typeof ROOT_COL === "undefined" || !id) { resolve(null); return; }
        db.collection(ROOT_COL).doc(col).collection("items").doc(id).get().then(function(snap) {
          if (snap && snap.exists) resolve(Object.assign({ id: snap.id }, snap.data() || {}));
          else resolve(null);
        }).catch(function() { resolve(null); });
      } catch (e) { resolve(null); }
    });
  }

  window.kcRouteDeepLink = function(rawInput, retryCount) {
    var dl = parseDeepLinkInput(rawInput);
    var tries = Number(retryCount || 0);
    if (!dl.dlType || dl.dlType === "app") return;

    var key = dl.dlType + "|" + dl.dlId + "|" + dl.dlMode;
    if (tries === 0 && key === _lastRoutedKey && (Date.now() - _lastRoutedTs) < 2500) return;
    if (tries === 0) { _lastRoutedKey = key; _lastRoutedTs = Date.now(); }

    dismissSplashFast();

    // Wait briefly for core state & UI functions during cold boot
    if (!window.state || typeof window.switchTab !== "function") {
      if (tries < 20) setTimeout(function() { window.kcRouteDeepLink(dl, tries + 1); }, 250);
      return;
    }

    if (dl.dlType === "poem" && dl.dlId) {
      var foundP = (state.poems || []).find(function(x) { return x && String(x.id) === String(dl.dlId); });
      if (foundP && typeof window.openReader === "function") {
        window.openReader(foundP.id);
        return;
      }
      if (tries < 12) {
        setTimeout(function() { window.kcRouteDeepLink(dl, tries + 1); }, 350);
      } else {
        fetchDocDirect("poems", dl.dlId).then(function(doc) {
          if (doc) {
            state.poems = state.poems || [];
            if (!state.poems.some(function(x) { return x && x.id === doc.id; })) state.poems.unshift(doc);
            if (typeof window.openReader === "function") window.openReader(doc.id);
          } else if (typeof showToast === "function") {
            showToast("यह कविता उपलब्ध नहीं है या हटा दी गई है");
          }
        });
      }
      return;
    }

    if (dl.dlType === "swarsabha") {
      if (typeof window.openSwarSabhaLobby !== "function") {
        if (tries < 16) setTimeout(function() { window.kcRouteDeepLink(dl, tries + 1); }, 300);
        return;
      }
      window.openSwarSabhaLobby();
      if (!dl.dlId) return;
      if (dl.dlMode === "replay") {
        setTimeout(function() {
          if (typeof window.ssPlayArchiveById === "function") window.ssPlayArchiveById(dl.dlId);
        }, 700);
        return;
      }
      // KV-FIRST DEEP LINK CHECK (30ms, works even if Firestore is slow or 429!)
      var dlWBase = ((window.state && state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev").replace(/\/+$/, "");
      var fallbackFsDeepLink = function() {
        if (window.db && typeof ROOT_COL !== "undefined") {
          db.collection(ROOT_COL).doc("swarsabha_rooms").collection("items").doc(dl.dlId).get().then(function(snap) {
            if (snap && snap.exists) {
              var rd = snap.data() || {};
              if (rd.active === false || rd.status === "ended") {
                if (typeof showToast === "function") showToast("🎧 यह स्वर-सभा समाप्त हो चुकी है — रिप्ले खोला जा रहा है");
                if (typeof window.ssPlayArchiveById === "function") setTimeout(function() { window.ssPlayArchiveById(dl.dlId); }, 450);
              } else if (typeof window.joinSwarSabhaRoom === "function") {
                window.joinSwarSabhaRoom(dl.dlId);
              }
            } else if (typeof window.joinSwarSabhaRoom === "function") {
              window.joinSwarSabhaRoom(dl.dlId);
            }
          }).catch(function() {
            if (typeof window.joinSwarSabhaRoom === "function") window.joinSwarSabhaRoom(dl.dlId);
          });
        } else if (typeof window.joinSwarSabhaRoom === "function") {
          setTimeout(function() { window.joinSwarSabhaRoom(dl.dlId); }, 450);
        }
      };
      fetch(dlWBase + "/sfu/room/state?roomId=" + encodeURIComponent(dl.dlId), { method: "GET", cache: "no-store" })
        .then(function(rD) { return rD.ok ? rD.json().catch(function() { return null; }) : null; })
        .then(function(jD) {
          if (jD && jD.ok && jD.exists) {
            if (jD.active === false || jD.status === "ended") {
              if (typeof showToast === "function") showToast("🎧 यह स्वर-सभा समाप्त हो चुकी है — रिप्ले खोला जा रहा है");
              if (typeof window.ssPlayArchiveById === "function") setTimeout(function() { window.ssPlayArchiveById(dl.dlId); }, 450);
            } else if (typeof window.joinSwarSabhaRoom === "function") {
              window.joinSwarSabhaRoom(dl.dlId, undefined, Object.assign({ id: dl.dlId }, jD));
            }
            return;
          }
          fallbackFsDeepLink();
        }).catch(fallbackFsDeepLink);
      return;
    }

    if (dl.dlType === "poet" && dl.dlId) {
      var hasPoetNow = (state.poets || []).some(function(pt) { return pt && (String(pt.name || "").trim() === String(dl.dlId).trim() || String(pt.id || "") === String(dl.dlId)); });
      if (typeof window.openPoetProfile === "function" && (hasPoetNow || tries >= 10)) {
        window.openPoetProfile(dl.dlId);
      } else if (tries < 12) {
        setTimeout(function() { window.kcRouteDeepLink(dl, tries + 1); }, 320);
      }
      return;
    }

    if (dl.dlType === "video") {
      if (typeof window.openManchSub === "function") window.openManchSub("videos");
      if (!dl.dlId) return;
      var foundV = (state.videos || []).find(function(x) { return x && String(x.id) === String(dl.dlId); });
      if (foundV && typeof window.openVideoPlayer === "function") {
        setTimeout(function() { window.openVideoPlayer(foundV.id); }, 220);
      } else if (tries < 10) {
        setTimeout(function() { window.kcRouteDeepLink(dl, tries + 1); }, 350);
      } else {
        fetchDocDirect("videos", dl.dlId).then(function(doc) {
          if (doc) {
            state.videos = state.videos || [];
            if (!state.videos.some(function(x) { return x && x.id === doc.id; })) state.videos.unshift(doc);
            if (typeof window.openVideoPlayer === "function") window.openVideoPlayer(doc.id);
          }
        });
      }
      return;
    }

    if (dl.dlType === "ebook") {
      if (typeof window.openManchSub === "function") window.openManchSub("ebooks");
      if (!dl.dlId) return;
      var foundB = (state.ebooks || []).find(function(x) { return x && String(x.id) === String(dl.dlId); });
      if (foundB && typeof window.openPdfReader === "function") {
        setTimeout(function() { window.openPdfReader(foundB.id); }, 250);
      } else if (tries < 10) {
        setTimeout(function() { window.kcRouteDeepLink(dl, tries + 1); }, 350);
      } else {
        fetchDocDirect("ebooks", dl.dlId).then(function(doc) {
          if (doc) {
            state.ebooks = state.ebooks || [];
            if (!state.ebooks.some(function(x) { return x && x.id === doc.id; })) state.ebooks.unshift(doc);
            if (typeof window.openPdfReader === "function") window.openPdfReader(doc.id);
          }
        });
      }
      return;
    }

    if (dl.dlType === "event") {
      if (typeof window.openManchSub === "function") window.openManchSub("events");
      return;
    }

    if (dl.dlType === "competition") {
      if (typeof window.openManchSub === "function") window.openManchSub("competition");
      return;
    }

    if (dl.dlType === "studio") {
      if (typeof window.openChaupalStudioNow === "function") window.openChaupalStudioNow();
      else if (typeof window.openManchSub === "function") window.openManchSub("studio");
      if (dl.dlId) {
        setTimeout(function() {
          if (window.chaupalStudioState) {
            window.chaupalStudioState.mode = "guest";
            window.chaupalStudioState.guestJoinCode = dl.dlId;
            if (typeof window.renderStudioPane === "function") window.renderStudioPane();
            if (typeof showToast === "function") showToast("🎙️ अतिथि रूम कोड (" + dl.dlId + ") तैयार है — 'जुड़ें' दबाएँ");
          }
        }, 450);
      }
      return;
    }

    if (dl.dlType === "jayanti") {
      if (typeof window.switchTab === "function") window.switchTab("poems");
      setTimeout(function() {
        if (typeof window.kcOpenDailySpecialSheet === "function") {
          window.kcOpenDailySpecialSheet("jayanti");
          return;
        }
        var el = document.getElementById("daily-jayanti-wrap");
        if (el) {
          var folder = document.getElementById("kc-home-daily-folder");
          if (folder) folder.open = true;
          var sub = document.getElementById("kc-sub-jayanti");
          if (sub) sub.open = true;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 420);
      return;
    }
  };

  // Handle direct Web/PWA deep links from URL query params on load
  function checkBrowserQueryDeepLink() {
    try {
      if (window.location && window.location.search && window.location.search.indexOf("type=") !== -1) {
        window.kcRouteDeepLink(window.location.href, 0);
      }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function() { setTimeout(checkBrowserQueryDeepLink, 450); });
  else setTimeout(checkBrowserQueryDeepLink, 450);
})();
