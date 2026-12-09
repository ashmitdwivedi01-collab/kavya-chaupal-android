/* KAVYA CHAUPAL v25.94 — MODULE JS 11: UNIFIED AUTH/OTA/APK UPDATER, ADMIN DESIGNATION BARS, BACK SHIELD & 60FPS RENDER COORDINATOR */
(function() {
  if (window.__KC_UNIFIED_V1682__) return;
  window.__KC_UNIFIED_V1682__ = true;

  window.KC_APP_VERSION = window.KC_APP_VERSION || "25.94";
  window.KC_BUILD_EPOCH = window.KC_BUILD_EPOCH || 1800200000000;
  window.KC_REQUIRED_NATIVE_REV = window.KC_REQUIRED_NATIVE_REV || 2594;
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
    var savedEpochFlag = parseInt(window.kcSafeGetLS("kc_applied_bundle_epoch", "0"), 10);
    if (savedEpochFlag > window.KC_BUILD_EPOCH && !window.__KC_OTA_BOOTED__) {
      loadOtaBundleFromIdb().then(function(rec) {
        if (rec && rec.epoch > window.KC_BUILD_EPOCH && rec.html && rec.html.length > 300000 && rec.html.indexOf("<!DOCTYPE html>") !== -1 && rec.html.indexOf("KC_BUILD_EPOCH") !== -1 && rec.html.toLowerCase().indexOf("</html>") !== -1) {
          try { Object.keys(window).forEach(function(k) { if (k.indexOf("__KC_") === 0 && k !== "__KC_OTA_BOOTED__") { try { delete window[k]; } catch (e) { window[k] = false; } } }); } catch (e) {}
          if (typeof window.kcTeardownBeforeOtaSwap === "function") window.kcTeardownBeforeOtaSwap();
          window.__KC_OTA_BOOTED__ = true;
          document.open();
          document.write(rec.html);
          document.close();
        }
      });
    }
  } catch (e) {}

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
  var FOUNDER_EMAILS = ["ashmitdwivedi01@gmail.com", "rahuldwivedismit@gmail.com"];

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

    // 1. Direct email match across all email fields
    var direct = state.poets.find(function(pt) { return recordMatchesEmail(pt, em); });
    if (direct) return direct;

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

    // 3. Founder / Primary Admin email alias (links ashmitdwivedi01@gmail.com & rahuldwivedismit@gmail.com to Founder poet profile)
    if (isFounderAliasEmail(em)) {
      var fPt = findFounderPoetRecord();
      if (fPt) return fPt;
    }

    // 4. Safe unclaimed exact-name match (ONLY if poet record has no ownerEmail yet!)
    var fbKey = normNameKey(fallbackName);
    if (fbKey && fbKey.length >= 3) {
      var unclaimed = state.poets.find(function(pt) {
        if (!pt || (pt.ownerEmail && normEm(pt.ownerEmail))) return false;
        return normNameKey(pt.name) === fbKey;
      });
      if (unclaimed) return unclaimed;
    }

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

    var fbKey = normNameKey(fallbackName);
    if (fbKey && fbKey.length >= 3) {
      var unclaimedAdm = state.admins.find(function(a) {
        if (!a || (a.ownerEmail && normEm(a.ownerEmail))) return false;
        return normNameKey(a.name) === fbKey;
      });
      if (unclaimedAdm) return unclaimedAdm;
    }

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
          pt.photo = dataUrl;
          pt.ownerEmail = pt.ownerEmail || em;
          if (typeof cloudSaveDoc === "function") cloudSaveDoc("poets", pt.id, pt);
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
        if (typeof showToast === "function") showToast("✅ आपका असली कवि चित्र सभी जगह सिंक हो गया ✨");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(f);
  };

  window.kcClaimUnclaimedPoetProfile = function(poetId) {
    var em = getActiveEmail();
    if (!em || !poetId || !window.state || !Array.isArray(state.poets)) return;
    var pt = state.poets.find(function(x) { return x && x.id === poetId; });
    if (!pt) return;
    if (pt.ownerEmail && normEm(pt.ownerEmail) && normEm(pt.ownerEmail) !== em) {
      if (typeof showToast === "function") showToast("⚠️ यह प्रोफ़ाइल किसी अन्य ईमेल से पहले से जुड़ी है");
      return;
    }
    pt.ownerEmail = em;
    if (typeof window.cloudSaveDoc === "function") {
      window.cloudSaveDoc("poets", pt.id, pt);
      var ptNorm = String(pt.name || "").trim().replace(/\s+/g, " ").toLowerCase();
      (state.poems || []).forEach(function(pm) {
        if (pm && pm.id && !pm.ownerEmail && String(pm.poet || "").trim().replace(/\s+/g, " ").toLowerCase() === ptNorm) {
          pm.ownerEmail = em;
          window.cloudSaveDoc("poems", pm.id, pm);
        }
      });
    }
    if (typeof window.kcFetchMyPoemsDirectlyFromFirestore === "function") {
      window.kcFetchMyPoemsDirectlyFromFirestore(em, pt.name || "");
    }
    applyResolvedProfileToSession(em, pt.name || "", pt.photo || "", true);
    if (typeof showToast === "function") showToast("✅ आपकी प्रोफ़ाइल (" + pt.name + ") ईमेल से स्थायी रूप से सिंक हो गई ✨");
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
    if (poetsFromCloud && !_autoHealedEmails[norm] && (info.poet || info.admin) && window.db && typeof ROOT_COL !== "undefined") {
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
    var jobs = [
      rootRef.doc("poets").collection("items").get().then(function(snap) {
        if (!snap.empty && window.state) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          arr.sort(function(a, b) { return (a.name || "").localeCompare(b.name || "", "hi"); });
          if (arr.length) state.poets = arr;
        }
      }).catch(function() {}),
      rootRef.doc("pending_poets").collection("items").get().then(function(snap) {
        if (!snap.empty && window.state) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          state.pendingPoets = arr;
        }
      }).catch(function() {}),
      rootRef.doc("admins").collection("items").get().then(function(snap) {
        if (!snap.empty && window.state) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          if (typeof window.kcSortAdminsHierarchically === "function") arr = window.kcSortAdminsHierarchically(arr);
          else arr.sort(function(a, b) { return (Number(a.order) || 99) - (Number(b.order) || 99); });
          if (arr.length) state.admins = arr;
        }
      }).catch(function() {}),
      rootRef.doc("social_users").collection("items").get().then(function(snap) {
        if (!snap.empty && window.state) {
          var arr = [];
          snap.forEach(function(d) { arr.push(Object.assign({ id: d.id }, d.data() || {})); });
          if (arr.length) state.socialUsers = arr;
        }
      }).catch(function() {})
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

  var _origRenderTopAccBar = window.renderTopAccountBar;
  if (typeof _origRenderTopAccBar === "function") {
    window.renderTopAccountBar = function() {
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
      return _origRenderTopAccBar.apply(this, arguments);
    };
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
                  setMsg("⚠️ Google लॉगिन में कुंजी/SHA-1 मिलान त्रुटि (" + shortErr + ")। GitHub में नई google-services.json और v16.91 की build-apk.yml से APK बिल्ड करें।", false);
                } else if (/default_web_client_id|not initialized|not configured|provider/i.test(rawMsg)) {
                  setMsg("⚠️ GitHub रिपॉजिटरी में पुरानी google-services.json लगी हुई है (" + shortErr + ")। Firebase से नई डाउनलोड की गई google-services.json को GitHub के मुख्य फ़ोल्डर में बदलें।", false);
                } else {
                  setMsg("⚠️ Google लॉगिन त्रुटि: " + (shortErr || "पुनः प्रयास करें") + " — नीचे ईमेल व पासवर्ड से तुरंत लॉगिन करें।", false);
                }
              });
              return;
            }

            // PATH 2: Older APK (before installing v16.89 APK) — never bounce out to broken Chrome redirect
            if (isCapNative()) {
              setMsg("ℹ️ ऐप के अंदर सीधे Google लॉगिन के लिए एक बार नया v25.25 APK इंस्टॉल करें। अभी तुरंत प्रवेश के लिए नीचे ईमेल व पासवर्ड का उपयोग करें।", false);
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
      if (typeof window.kcRefreshCloudCatalogNow === "function") window.kcRefreshCloudCatalogNow(true);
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
    ["kc-header-refresh-v1681", "kc-header-refresh-v1678", "kc-top-header-refresh-btn"].forEach(function(oldId) {
      var oldEl = document.getElementById(oldId);
      if (oldEl) oldEl.remove();
    });
    if (document.getElementById("kc-header-refresh-v1682")) return;
    var actions = document.querySelector(".header-actions");
    if (!actions) return;
    var btn = document.createElement("button");
    btn.id = "kc-header-refresh-v1682";
    btn.type = "button";
    btn.className = "icon-btn";
    btn.title = "रिफ्रेश करें";
    btn.setAttribute("aria-label", "रिफ्रेश करें");
    btn.innerHTML = "↻";
    btn.onclick = function() { smoothInPlaceRefresh(true); };
    actions.insertBefore(btn, actions.firstChild);
  }

  var _origRenderHomePushBanner = window.renderHomePushSetupBanner;
  window.renderHomePushSetupBanner = function() {
    var host = document.getElementById("kc-home-push-banner");
    var granted = false;
    try { granted = (localStorage.getItem(NOTIF_GRANT_KEY) === "1"); } catch (e) {}
    if (isCapNative() || granted) {
      if (host) host.innerHTML = "";
      return;
    }
    if (typeof _origRenderHomePushBanner === "function") {
      try { return _origRenderHomePushBanner.apply(this, arguments); } catch (e) {}
    }
  };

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
    var escFn = typeof esc === "function" ? esc : function(s) { return String(s || "").replace(/[&<>"']/g, function(c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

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
        if (likedMap[v.id]) {
          delete likedMap[v.id];
          v.likes = Math.max(0, Number(v.likes || 1) - 1);
        } else {
          likedMap[v.id] = true;
          v.likes = Number(v.likes || 0) + 1;
        }
        try { localStorage.setItem(likedKey, JSON.stringify(likedMap)); } catch (e) {}
        if (typeof saveLocalCache === "function") saveLocalCache();
        if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", v.id, v);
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
        if (typeof showToast === "function") showToast("💬 टिप्पणी सहेजी गई ✓");
        renderFallbackVideoEngagement(v);
      };
    }
  }

  var _prevOpenVideoPlayer = window.openVideoPlayer;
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
      if (typeof _prevOpenVideoPlayer === "function") {
        _prevOpenVideoPlayer.apply(this, arguments);
      }
      if (v) {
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

    var escFn = typeof esc === "function" ? esc : function(s) { return String(s || "").replace(/[&<>"']/g, function(c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
    var argFn = typeof kcSafeArg === "function" ? kcSafeArg : (typeof arg === "function" ? arg : function(s) { return encodeURIComponent(String(s || "")).replace(/'/g, "%27"); });

    var playerHtml = "";
    if (ytId) {
      playerHtml =
        '<div class="yt-embed-box">' +
          '<iframe src="https://www.youtube.com/embed/' + escFn(ytId) + '?rel=0&playsinline=1&enablejsapi=1" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>' +
        '</div>' +
        '<div style="text-align:right; margin:-6px 0 10px;">' +
          '<a href="https://www.youtube.com/watch?v=' + escFn(ytId) + '" target="_blank" rel="noopener" style="font-size:11.5px; color:var(--primary); font-weight:700; text-decoration:underline;">📺 यदि वीडियो न चले तो YouTube ऐप में देखें ↗</a>' +
        '</div>';
    } else if (isFb) {
      var fbSrc = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(fbPlayUrl) + "&show_text=false&t=0";
      var fbBoxCls = isFbReel ? "fb-reel-embed-box" : "yt-embed-box";
      playerHtml =
        '<div class="' + fbBoxCls + '"><iframe id="kc-fb-vid-iframe" src="' + fbSrc + '" scrolling="no" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen" allowfullscreen></iframe></div>' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin:-4px 0 10px;">' +
          '<span style="font-size:11px; color:var(--text-muted);">📘 Facebook ' + (isFbReel ? 'रील' : 'वीडियो') + ' प्लेयर</span>' +
          '<a id="kc-fb-vid-ext-lnk" href="' + escFn(fbPlayUrl) + '" target="_blank" rel="noopener" style="font-size:11.5px; color:var(--primary); font-weight:700; text-decoration:underline;">📺 यदि वीडियो न चले तो Facebook में देखें ↗</a>' +
        '</div>';
    } else if (driveId) {
      playerHtml =
        '<div class="yt-embed-box"><iframe src="https://drive.google.com/file/d/' + escFn(driveId) + '/preview" allow="autoplay; fullscreen" allowfullscreen></iframe></div>';
    } else if (isPlayableDirect) {
      playerHtml =
        '<div class="kc-vod-clean-wrap">' +
          '<video id="kcs16-vod-player" src="' + escFn(rawUrl) + '" poster="' + escFn(posterAttr) + '" controls playsinline webkit-playsinline preload="metadata" style="width:100%; max-height:62vh; display:block; background:#000;"></video>' +
        '</div>' +
        '<div id="kcs16-vod-loading" style="display:none; text-align:center; font-size:12px; color:var(--text-muted); margin-bottom:8px;"></div>';
    } else if (needsChunkOrIdb) {
      playerHtml =
        '<div class="kc-vod-clean-wrap">' +
          '<div id="kcs16-vod-loading" style="padding:26px 14px; text-align:center; color:#FDE68A; font-size:13px; font-weight:700;">⏳ वीडियो लोड हो रहा है, कृपया प्रतीक्षा करें…</div>' +
          '<video id="kcs16-vod-player" poster="' + escFn(posterAttr) + '" controls playsinline webkit-playsinline preload="metadata" style="display:none; width:100%; max-height:62vh; background:#000;"></video>' +
        '</div>';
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
    modal.classList.add("open");
    if (typeof window.kcRenderVideoEngagementBox === "function") window.kcRenderVideoEngagementBox(v.id);
    else renderFallbackVideoEngagement(v);

    if (isFb && !v.fbResolvedUrl && (/fb\.watch\/|\/share\/[vr]\//i.test(rawUrl)) && typeof window.kcResolveFacebookMetaViaWorker === "function") {
      window.kcResolveFacebookMetaViaWorker(rawUrl).then(function(fbMeta) {
        if (fbMeta && fbMeta.ok && fbMeta.resolvedUrl && fbMeta.resolvedUrl !== rawUrl) {
          v.fbResolvedUrl = fbMeta.resolvedUrl;
          if (fbMeta.thumb && !v.thumb) v.thumb = fbMeta.thumb;
          if (fbMeta.isReel) v.orientation = "vertical";
          if (typeof cloudSaveDoc === "function") cloudSaveDoc("videos", v.id, v);
          var ifr = document.getElementById("kc-fb-vid-iframe");
          if (ifr) {
            ifr.src = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(fbMeta.resolvedUrl) + "&show_text=false&t=0";
            if (fbMeta.isReel && ifr.parentElement) ifr.parentElement.className = "fb-reel-embed-box";
          }
          var extLnk = document.getElementById("kc-fb-vid-ext-lnk");
          if (extLnk) extLnk.href = fbMeta.resolvedUrl;
        }
      }).catch(function() {});
    }

    var vpEl = document.getElementById("kcs16-vod-player");
    var ldEl = document.getElementById("kcs16-vod-loading");
    if (vpEl && isPlayableDirect) {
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
      verEl.textContent = "v" + window.KC_APP_VERSION + (instInfo.supportsInAppApk ? " (इन-ऐप ऑटो-अपडेटर सक्रिय ✓)" : "");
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
        '<div style="font-size:13px;color:#FFF5E1;line-height:1.55;margin-bottom:14px;">' + String(msg || "अपडेट तैयार हो रहा है…") + '</div>' +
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
      curt.innerHTML = "<div style='font-size:48px;margin-bottom:10px;'>🪔</div><div style='font-size:20px;font-weight:800;'>काव्य चौपाल v" + upd.version + " इंस्टॉल हो रहा है…</div><div style='font-size:12.5px;color:#FDE68A;margin-top:8px;'>पुरानी फ़ाइल नई से बदलकर ऐप ताज़ा शुरू होगा</div>";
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
            setTimeout(function() {
              try { Object.keys(window).forEach(function(k) { if (k.indexOf("__KC_") === 0 && k !== "__KC_OTA_BOOTED__") { try { delete window[k]; } catch (e) { window[k] = false; } } }); } catch (e) {}
              if (typeof window.kcTeardownBeforeOtaSwap === "function") window.kcTeardownBeforeOtaSwap();
              window.__KC_OTA_BOOTED__ = true;
              document.open();
              document.write(validHtml);
              document.close();
            }, 120);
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

  function resolveFreshIndexUrl() {
    var apiUrl = "https://api.github.com/repos/ashmitdwivedi01-collab/kavya-chaupal-android/commits/main?path=www/index.html&per_page=1";
    return fetch(apiUrl, { cache: "no-store" })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(data) {
        var sha = (data && data.sha) ? data.sha : (Array.isArray(data) && data[0] && data[0].sha ? data[0].sha : "");
        if (sha && /^[a-f0-9]{7,40}$/i.test(sha)) {
          return "https://raw.githubusercontent.com/ashmitdwivedi01-collab/kavya-chaupal-android/" + sha + "/www/index.html";
        }
        return "https://raw.githubusercontent.com/ashmitdwivedi01-collab/kavya-chaupal-android/main/www/index.html?t=" + Date.now();
      })
      .catch(function() {
        return "https://raw.githubusercontent.com/ashmitdwivedi01-collab/kavya-chaupal-android/main/www/index.html?t=" + Date.now();
      });
  }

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
      '<span>' + (needsNativeApk ? '🚀 नया APK अपडेट v' : '✨ नया अपडेट v') + remoteVer + ' आ गया है</span>' +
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
            '<div class="font-royal" style="font-size:20px;color:var(--primary,#7B1620);margin-bottom:6px;">काव्य चौपाल नया APK v' + remoteVer + ' तैयार है!</div>' +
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

  /* ==================== [v25.94] HYBRID AUTO-UPDATER: DIRECT MINOR OTA + IN-APP MAJOR APK ==================== */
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
      '<span>✨ नया सुधार v' + verStr + ' सीधे तैयार है (अगली बार खुलते ही स्वतः लागू होगा)</span>' +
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
                try { Object.keys(window).forEach(function(k) { if (k.indexOf("__KC_") === 0 && k !== "__KC_OTA_BOOTED__") { try { delete window[k]; } catch (e) { window[k] = false; } } }); } catch (e) {}
                if (typeof window.kcTeardownBeforeOtaSwap === "function") window.kcTeardownBeforeOtaSwap();
                window.__KC_OTA_BOOTED__ = true;
                document.open();
                document.write(htmlTxt);
                document.close();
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

  // ==================== 6. NATIVE WHATSAPP-GRADE CALL RINGING & FCM PUSH ENGINE (v25.16) ====================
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

    // Anti-loop shield: non-forced saves throttled to 10 min; forced saves still have 3s safety debounce!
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
      try { localStorage.setItem("kc_fcm_bound_email", finalEm); } catch (e) {}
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

      var postToWorker = function(bodyObj) {
        return fetch(whUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-KC-App": "kavya-chaupal-v25-79" },
          body: JSON.stringify(bodyObj)
        }).then(function(r) {
          return r.json().catch(function() { return null; });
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
        var payload = {
          type: "incoming_call",
          roomId: "test_call_demo",
          callerName: "काव्य चौपाल लाइव टेस्ट कॉल",
          callerEmail: myEm || "",
          callType: "audio",
          targetEmails: myEm ? [myEm] : [],
          tokens: myTk ? [myTk] : []
        };
        return fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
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
          setTimeout(function() { window.kcHandleNativeAction(_retryCopy); }, 200);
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
          setTimeout(function() { attemptJoin(triesLeft - 1); }, 400);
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
            if (roomObj.status === "ended" || roomObj.status === "declined") {
              closePreConnectingStage("यह कॉल समाप्त हो चुकी है");
              return;
            }
            if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
            if (typeof window.openChaupalSocial === "function") window.openChaupalSocial();
            if (typeof window.rejoinActiveRoomSession === "function") {
              window.rejoinActiveRoomSession(roomObj, callType !== "video");
            }
          } else if (triesLeft > 0) {
            setTimeout(function() { attemptJoin(triesLeft - 1); }, 400);
          } else {
            closePreConnectingStage("कॉल कक्ष उपलब्ध नहीं है या समाप्त हो चुका है");
          }
        }).catch(function() {
          if (triesLeft > 0) setTimeout(function() { attemptJoin(triesLeft - 1); }, 400);
          else closePreConnectingStage("नेटवर्क त्रुटि — कॉल जोड़ी नहीं जा सकी");
        });
      };
      attemptJoin(16);
      return;
    }

    if (act === "decline_call") {
      try { if (window.KCNativeNotify && window.KCNativeNotify.stopIncomingCallRing) window.KCNativeNotify.stopIncomingCallRing(); } catch (e) {}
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

    if (act === "open_notif") {
      var nt = String(data.notifType || "");
      var tid = String(data.targetId || "").trim();
      if (nt === "app_update" || tid.indexOf("app_update_") === 0) {
        if (typeof window.switchTab === "function") window.switchTab("about");
        setTimeout(function() { checkForAppUpdate(true); }, 350);
      } else if ((nt === "social_chat" || nt === "chat") && typeof window.openChaupalSocial === "function") {
        window.openChaupalSocial("chat");
      } else if (nt === "swar_sabha" && typeof window.openSwarSabhaLobby === "function") {
        window.openSwarSabhaLobby();
      } else if ((nt === "poem" || nt === "comment" || nt === "daad") && tid && typeof window.openReader === "function") {
        setTimeout(function() { window.openReader(tid); }, 220);
      } else if ((nt === "video" || tid.indexOf("vid_") === 0) && typeof window.openManchSub === "function") {
        window.openManchSub("videos");
        if (tid && typeof window.openVideoPlayer === "function") setTimeout(function() { window.openVideoPlayer(tid); }, 260);
      } else if ((nt === "ebook" || tid.indexOf("eb_") === 0) && typeof window.openManchSub === "function") {
        window.openManchSub("ebooks");
        if (tid && typeof window.openPdfReader === "function") setTimeout(function() { window.openPdfReader(tid); }, 260);
      } else if (nt === "event" && typeof window.openManchSub === "function") {
        window.openManchSub("events");
      } else if (nt === "competition" && typeof window.openManchSub === "function") {
        window.openManchSub("competition");
      } else if (nt === "reply" && typeof window.openMyCorner === "function") {
        window.openMyCorner("messages");
      } else if (nt === "approval" && typeof window.openAdminStudio === "function") {
        window.openAdminStudio();
        if (window.state && state.adminUnlocked && typeof window.setAdminTab === "function") setAdminTab("approvals");
      } else if (nt === "call" && typeof window.openChaupalSocial === "function") {
        window.openChaupalSocial("call");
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
    var allGood = st.postNotifications && st.fullScreenIntent && st.batteryUnrestricted && hasToken && !!boundEm;

    var pill = function(ok, yesTxt, noTxt) {
      return "<span style=\"padding:2px 8px; border-radius:999px; font-size:11px; font-weight:800; " +
        (ok ? "background:rgba(22,163,74,0.16); color:#15803D; border:1px solid rgba(22,163,74,0.45);" : "background:rgba(217,119,6,0.16); color:#B45309; border:1px solid rgba(217,119,6,0.48);") +
        "\">" + (ok ? yesTxt : noTxt) + "</span>";
    };

    if (!st.nativeBridge && isCapNative()) {
      return "<div class=\"kc-alert-status-card\" style=\"border-color:#D97706;\">" +
        "<div style=\"font-weight:800; font-size:14px; color:var(--primary); margin-bottom:5px;\">📞 व्हाट्सऐप जैसी बंद-ऐप कॉल घंटी (v25.25 APK आवश्यक)</div>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); line-height:1.55;\">बंद ऐप में फ़ोन की असली रिंगटोन व लॉक-स्क्रीन कॉल स्क्रीन चलाने के लिए कृपया नया <strong>v25.25 APK</strong> इंस्टॉल करें।</div>" +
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
        "<div class=\"kc-status-row\">" +
          "<span>🔋 बैकग्राउंड बैटरी छूट" + (isMi ? " (Mi/Redmi ज़रूरी)" : "") + "</span>" +
          "<div style=\"display:flex; align-items:center; gap:6px;\">" + pill(st.batteryUnrestricted, "छूट प्राप्त ✓", "रोक लगी है") +
            (!st.batteryUnrestricted ? "<button type=\"button\" class=\"sm-btn\" onclick=\"KCNativeNotify.requestBatteryUnrestricted()\">छूट दें →</button>" : "") +
          "</div>" +
        "</div>"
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
        "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcLoadRegisteredPushDevices()\">📋 जुड़े फ़ोन जाँचें</button>" +(st.nativeBridge && window.KCNativeNotify && typeof window.KCNativeNotify.forceRefreshFcmToken === "function" ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcForceRefreshMyFcmToken()\">🔄 नया टोकन बनाएँ</button>" : "") +(kcIsMasterAdminNow() ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"kcCleanupGuestTokensNow()\">🧹 Guest टोकन साफ़ करें</button>" : "") +
        (st.nativeBridge ? "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12px;\" onclick=\"KCNativeNotify.openAutostartSettings()\">⚡ ऑटो-स्टार्ट सेटिंग</button>" : "") +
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
    fetch(whUrl + "/admin/cleanup-guests", { method: "POST" })
      .then(function(r) { return r.json(); })
      .then(function(res) {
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

  window.kcSendTestRingToEmail = function(targetEmail) {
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
    if (!box) return;
    if (!window.db || typeof ROOT_COL === "undefined") {
      box.innerHTML = "<div style=\"font-size:12px; color:#B91C1C;\">Firestore उपलब्ध नहीं है।</div>";
      return;
    }
    box.innerHTML = "<div style=\"font-size:12px; color:var(--text-muted);\">⏳ पंजीकृत फ़ोन लोड हो रहे हैं...</div>";
    db.collection(ROOT_COL).doc("fcm_tokens").collection("items").get().then(function(snap) {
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
        var safeEm = em.replace(/'/g, "");
        return "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 8px; border-radius:9px; background:var(--bg); border:1px solid var(--border); margin-top:5px; font-size:11.5px;\">" +
          "<div style=\"min-width:0; overflow:hidden; text-overflow:ellipsis;\"><strong>" + esc(nm) + "</strong><br/><span style=\"color:var(--text-muted);\">" + esc(em) + " • v" + esc(ver) + "</span></div>" +
          (em !== "guest" ? "<button type=\"button\" class=\"sm-btn\" onclick=\"kcSendTestRingToEmail('" + safeEm + "')\">📞 टेस्ट रिंग</button>" : "<span style=\"color:#B45309;\">लॉगिन बाकी</span>") +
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
        if (data.type === "call_ended" || data.type === "call_cancelled" || data.type === "call_answered") {
          if (typeof window.hideIncomingCallOverlay === "function") window.hideIncomingCallOverlay();
          return;
        }
        var myNowEm = kcResolveCurrentLoginEmail("");
        if (data.excludeEmail && myNowEm && normEm(data.excludeEmail) === myNowEm) return;
        var t = (notif && notif.title) || data.title || "काव्य चौपाल";
        var b = (notif && notif.body) || data.body || "";
        var ch = (data.type === "social_chat") ? "kc_chat_messages_v3" : "kc_high_alerts_v3";
        sendNativeNotification(t, b, [280, 140, 280], ch);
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

  function sendNativeNotification(title, body, vibratePattern, channelId) {
    try { if (navigator.vibrate) navigator.vibrate(vibratePattern || [250, 120, 250]); } catch (e) {}
    if (isCapNative() && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) {
      var LN = window.Capacitor.Plugins.LocalNotifications;
      var idNum = (_notifSeq++) % 2000000000;
      LN.schedule({
        notifications: [{
          id: idNum,
          title: title || "काव्य चौपाल",
          body: body || "नई सूचना प्राप्त हुई है।",
          channelId: channelId || "kc_high_alerts_v3",
          schedule: { at: new Date(Date.now() + 150) },
          smallIcon: "ic_launcher"
        }]
      }).catch(function() {});
      return true;
    }
    return false;
  }

  function checkRingingCallsNow() {
    if (document.visibilityState === "hidden") return;
    if (window.chaupalSocialState && chaupalSocialState.activeCallSession) return;
    var me = getActiveEmail();
    if (!window.db || !me || typeof ROOT_COL === "undefined") return;
    db.collection(ROOT_COL).doc("live_calls").collection("rooms")
      .where("status", "in", ["ringing", "connected"])
      .get()
      .then(function(snap) {
        var nowTs = Date.now();
        var ringingDoc = null;
        snap.forEach(function(doc) {
          var d = Object.assign({ id: doc.id }, doc.data() || {});
          var created = Number(d.createdAt || d.updatedAt || 0);
          if (created && (nowTs - created) > 600000) return;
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

  var _origRenderNotifModal = window.renderNotificationsModal;
  if (typeof _origRenderNotifModal === "function") {
    window.renderNotificationsModal = function() {
      var r = _origRenderNotifModal.apply(this, arguments);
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
      return r;
    };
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
    updateAboutCardUI(null, "सक्रिय", null, false);
    if (typeof window.kcBindUnifiedBackSystem === "function") window.kcBindUnifiedBackSystem();
    registerNativeFcmToken();
    kcPollNativePendingAction();
    checkRingingCallsNow();
  }, 220);
  try { kcPollNativePendingAction(); } catch (e) {}

  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible") {
      window.kcSyncNativeFcmTokenNow();
      kcPollNativePendingAction();
      checkRingingCallsNow();
      if ((Date.now() - _kcLastAutoUpdCheckAt) > 900000) {
        setTimeout(function() { checkForAppUpdate(false); }, 1200);
      }
    }
  });

  // [v25.29] Zero-waste safety interval (5 min; only polls calls if real-time listener is absent)
  setTimeout(function() { checkForAppUpdate(false); window.kcSyncNativeFcmTokenNow(); }, 2200);
  setInterval(function() {
    if (document.visibilityState !== "visible") return;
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

  // 1. Deep Hindi-Aware Name Normalizer (handles डॉ०/डॉ., पं०, quotes, nukta \u093C, brackets, honorifics)
  function kcNormHindiName(str) {
    return String(str || "")
      .normalize("NFC")
      .replace(/\u093C/g, "") // strip Hindi nukta (ज़ -> ज, ड़ -> ड, फ़ -> फ)
      .replace(/['‘’"“”`~()\[\]{}।.,:;!?—–-]/g, " ")
      .replace(/०/g, " ")
      .replace(/(?:^|\s)(?:डॉ|डा|पं|प्रो|आचार्य|श्री|श्रीमती|सुश्री|वरिष्ठ|गीतकार|कवि|कवयित्री|नवगीतकार)(?=\s|$)/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function kcNameTokens(str) {
    return kcNormHindiName(str).split(" ").filter(function(t) { return t.length >= 2; });
  }

  function kcNamesMatchStrong(nameA, nameB) {
    var a = kcNormHindiName(nameA);
    var b = kcNormHindiName(nameB);
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) !== -1 || b.indexOf(a) !== -1)) return true;
    var ta = kcNameTokens(nameA);
    var tb = kcNameTokens(nameB);
    if (ta.length >= 2 && tb.length >= 2) {
      var hits = 0;
      for (var i = 0; i < ta.length; i++) {
        if (tb.indexOf(ta[i]) !== -1) hits++;
      }
      if (hits >= 2) return true;
    }
    return false;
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

  function kcEmailMatchesObj(obj, em) {
    if (!obj || !em) return false;
    var list = [obj.ownerEmail, obj.email, obj.userEmail, obj.contactEmail];
    for (var i = 0; i < list.length; i++) {
      if (kcNormEmail(list[i]) === em) return true;
    }
    return false;
  }

  // Upgrade global normalizePersonMatchKey for entire app consistency
  window.normalizePersonMatchKey = kcNormHindiName;

  // 2. Smart Poet <-> Admin Linking (ALWAYS prefers matching record that HAS a real photo!)
  window.getLinkedPoetForAdmin = function(a) {
    if (!a || !window.state) return null;
    var aEmail = kcNormEmail(a.ownerEmail || a.email);
    var allPoets = (state.poets || []).concat(state.pendingPoets || []);
    var candidates = [];

    for (var i = 0; i < allPoets.length; i++) {
      var pt = allPoets[i];
      if (!pt) continue;
      var score = 0;
      if (a.linkedPoetId && pt.id === a.linkedPoetId) score += 100;
      if (aEmail && kcEmailMatchesObj(pt, aEmail)) score += 90;
      if (kcNormHindiName(a.name) && kcNormHindiName(a.name) === kcNormHindiName(pt.name)) score += 80;
      else if (kcNamesMatchStrong(a.name, pt.name)) score += 60;
      if (score > 0) {
        if (kcPickPhotoFromObj(pt)) score += 35; // Strongly prefer the record WITH real portrait!
        if (pt.bio || pt.special || pt.quote) score += 10;
        candidates.push({ pt: pt, score: score });
      }
    }

    if (!candidates.length) return null;
    candidates.sort(function(x, y) { return y.score - x.score; });
    return candidates[0].pt;
  };

  window.getLinkedAdminForPoet = function(pt) {
    if (!pt || !window.state) return null;
    var pEmail = kcNormEmail(pt.ownerEmail || pt.email);
    var admins = state.admins || [];
    var candidates = [];
    for (var i = 0; i < admins.length; i++) {
      var a = admins[i];
      if (!a) continue;
      var score = 0;
      if (a.linkedPoetId && a.linkedPoetId === pt.id) score += 100;
      if (pEmail && kcEmailMatchesObj(a, pEmail)) score += 90;
      if (kcNormHindiName(pt.name) && kcNormHindiName(pt.name) === kcNormHindiName(a.name)) score += 80;
      else if (kcNamesMatchStrong(pt.name, a.name)) score += 60;
      if (score > 0) {
        if (kcPickPhotoFromObj(a)) score += 35;
        candidates.push({ adm: a, score: score });
      }
    }
    if (!candidates.length) return null;
    candidates.sort(function(x, y) { return y.score - x.score; });
    return candidates[0].adm;
  };

  // 3. Universal Deep Photo Resolver (scans ALL matching poets, pendingPoets, admins & socialUsers!)
  window.kcResolveBestMemberPhoto = function(poetObj, adminObj, email) {
    var direct = kcPickPhotoFromObj(poetObj) || kcPickPhotoFromObj(adminObj);
    if (direct) return direct;

    var em = kcNormEmail(email || (poetObj && (poetObj.ownerEmail || poetObj.email)) || (adminObj && (adminObj.ownerEmail || adminObj.email)));
    var refName = (adminObj && adminObj.name) || (poetObj && poetObj.name) || "";

    // Check ALL pools for ANY matching record that actually has a real photo
    var pools = [
      (window.state && state.poets) || [],
      (window.state && state.admins) || [],
      (window.state && state.pendingPoets) || [],
      (window.state && state.socialUsers) || []
    ];

    for (var p = 0; p < pools.length; p++) {
      var arr = pools[p];
      for (var i = 0; i < arr.length; i++) {
        var rec = arr[i];
        if (!rec) continue;
        var ph = kcPickPhotoFromObj(rec);
        if (!ph) continue;
        if (em && kcEmailMatchesObj(rec, em)) return ph;
        if (refName && kcNamesMatchStrong(refName, rec.name || rec.displayName || "")) return ph;
      }
    }

    // STRICT: NEVER return Google/Gmail email photoURL; only real uploaded poet/admin portraits!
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

  // Strengthen reconciliation: sync photos, emails, linkedPoetId & always enforce Founder-first order!
  var _prevReconcile83 = window.reconcileAllPoetAdminLinks;
  var _kcLastReconcileSig = "";
  window.reconcileAllPoetAdminLinks = function(forceRun) {
    if (!forceRun && window.state) {
      var aLen = (state.admins && state.admins.length) || 0;
      var pLen = (state.poets && state.poets.length) || 0;
      var aTop = aLen ? ((state.admins[0] && (state.admins[0].updatedAt || state.admins[0].id)) || "") : "";
      var pTop = pLen ? ((state.poets[0] && (state.poets[0].updatedAt || state.poets[0].id)) || "") : "";
      var sigR = aLen + ":" + pLen + ":" + aTop + ":" + pTop;
      if (sigR === _kcLastReconcileSig) return;
      _kcLastReconcileSig = sigR;
    }
    if (window.state && Array.isArray(state.admins) && state.admins.length) {
      state.admins = window.kcSortAdminsHierarchically(state.admins);
    }
    if (typeof _prevReconcile83 === "function") {
      try { _prevReconcile83(); } catch (e) {}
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
      if (pt) {
        if (!a.linkedPoetId && pt.id && pt.id.indexOf("auto_") !== 0) a.linkedPoetId = pt.id;
        if (pt.ownerEmail && !a.ownerEmail) a.ownerEmail = pt.ownerEmail;
        if (a.ownerEmail && !pt.ownerEmail) pt.ownerEmail = a.ownerEmail;
        if (pt.city && !a.city) a.city = pt.city;
        if (a.city && !pt.city) pt.city = a.city;
      }
    });
  };

  // 5. Dynamic Designation Bars Renderer (Auto-creates a bar for every designation / new पद!)
  function kcEsc(s) {
    return typeof esc === "function"
      ? esc(s)
      : String(s == null ? "" : s).replace(/[&<>"']/g, function(m) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m];
        });
  }
  function kcArg(s) {
    return typeof arg === "function" ? arg(s) : encodeURIComponent(String(s == null ? "" : s));
  }
  function kcInit(s) {
    return typeof initials === "function" ? initials(s) : String(s || "क").trim().slice(0, 2);
  }

  function kcBuildAdminMemberCardHTML(a) {
    var lPt = window.getLinkedPoetForAdmin(a);
    var photoSrc = window.kcResolveBestMemberPhoto(lPt, a, a.ownerEmail || (lPt && lPt.ownerEmail) || "");
    var isActAdm = (typeof isPersonCurrentlyActive === "function") && (isPersonCurrentlyActive(a) || (lPt && isPersonCurrentlyActive(lPt)));
    var isOpen = (_openAdminMemberId === a.id);
    var cityTxt = a.city || (lPt && lPt.city) || "";
    var poetProfileName = (lPt && lPt.name) || a.name;
    var targetEmail = (typeof resolveTargetEmailForPerson === "function")
      ? resolveTargetEmailForPerson(a.ownerEmail || (lPt && lPt.ownerEmail) || "", poetProfileName)
      : (a.ownerEmail || (lPt && lPt.ownerEmail) || "");

    var poemsCnt = (window.state && Array.isArray(state.poems))
      ? state.poems.filter(function(p) {
          return kcNamesMatchStrong(p.poet, poetProfileName) || kcNamesMatchStrong(p.poet, a.name);
        }).length
      : 0;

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
          "<div class=\"kc-poet-link-box\">" +
            "<div style=\"font-size:11.5px; font-weight:800; color:var(--gold); margin-bottom:5px;\">✒️ संबद्ध कवि प्रोफ़ाइल विवरण</div>" +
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
        var ph = window.kcResolveBestMemberPhoto(lPt, m, m.ownerEmail || (lPt && lPt.ownerEmail) || "");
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

  window.onAdminAccordionSearch = function(val) {
    _adminSearchQuery = String(val || "");
    window.renderAdminsInAboutTab();
    window.renderAdminsDirectory();
    var inp = document.getElementById("kc-about-admin-search") || document.getElementById("admin-search");
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
    }
  };

  window.renderAdminsInAboutTab = function() {
    var host = document.getElementById("about-admins-section");
    if (!host) return;
    window.reconcileAllPoetAdminLinks();
    var q = _adminSearchQuery.trim().toLowerCase();
    var list = window.kcSortAdminsHierarchically((window.state && state.admins) || []).filter(function(a) {
      return !q || ((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || "")).toLowerCase().indexOf(q) !== -1;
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
          "<input id=\"kc-about-admin-search\" value=\"" + kcEsc(_adminSearchQuery) + "\" type=\"text\" placeholder=\"नाम, पद या शहर खोजें...\" oninput=\"onAdminAccordionSearch(this.value)\" />" +
        "</div>" +
        kcBuildDesignationBarsHTML(list, _adminSearchQuery) +
      "</div>";
  };

  window.renderAdminsDirectory = function() {
    var grid = document.getElementById("admins-dir-grid");
    if (!grid) return;
    window.reconcileAllPoetAdminLinks();
    var qEl = document.getElementById("admin-search");
    var q = ((qEl ? qEl.value : "") || _adminSearchQuery).trim().toLowerCase();
    var list = window.kcSortAdminsHierarchically((window.state && state.admins) || []).filter(function(a) {
      return !q || ((a.name || "") + " " + (a.designation || "") + " " + (a.city || "") + " " + (a.role || "")).toLowerCase().indexOf(q) !== -1;
    });
    var cntEl = document.getElementById("admins-dir-count");
    if (cntEl) cntEl.textContent = list.length + " सदस्य • पद अनुसार";
    grid.className = "kc-desig-groups-wrap";
    window.kcSetHtmlIfChanged(grid, kcBuildDesignationBarsHTML(list, q));
  };

  window.openAdminDetail = function(id) {
    _openAdminMemberId = id;
    var adm = (window.state && state.admins || []).find(function(x) { return x && x.id === id; });
    if (adm) {
      var k = String(adm.designation || "प्रबन्धकीय सदस्य").trim().replace(/\s+/g, " ").toLowerCase();
      _openDesigKeys[k] = true;
    }
    window.renderAdminsInAboutTab();
    window.renderAdminsDirectory();
  };

  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)
})();

(function() {
  if (window.__KC_BACK_PHOTO_SHIELD_V1685__) return;
  window.__KC_BACK_PHOTO_SHIELD_V1685__ = true;

  var _tabStack = [];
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

  // Track tab navigation stack whenever switchTab runs
  var _origSwitchTab85 = window.switchTab;
  if (typeof _origSwitchTab85 === "function") {
    window.switchTab = function(tabName, fromPop) {
      var prevTab = (window.state && state.activeTab) ? state.activeTab : "poems";
      if (!fromPop && prevTab && tabName && prevTab !== tabName) {
        if (_tabStack[_tabStack.length - 1] !== prevTab) {
          _tabStack.push(prevTab);
          if (_tabStack.length > 20) _tabStack.shift();
        }
      }
      // Inside native Android app, avoid mutating browser history to prevent popstate/back conflicts
      return _origSwitchTab85.call(this, tabName, isCapNative() ? true : fromPop);
    };
  }

  // Inside native Android app, neutralize buggy history.pushState/history.back loops that freeze back navigation
  if (isCapNative()) {
    window.pushAppView = function() {};
    window.syncBackAfterUiClose = function() {};
  }

  // Unified, z-index-aware back action covering EVERY sheet, overlay, modal, sub-view, and tab
  window.kcPerformUnifiedBack = function() {
    var now = Date.now();
    if (now - _lastBackRunTs < 180) return; // debounce duplicate native/popstate trigger
    _lastBackRunTs = now;

    // 0. Studio In-Stage Live Drawer or Fullscreen Mode -> close/exit cleanly first!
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

    // 0a. High-priority full-screen sheets (APK Update modals & HD Save/Share sheet) -> close cleanly first
    var autoApkOv = document.getElementById("kc-auto-apk-modal-2554");
    if (autoApkOv) { autoApkOv.remove(); return; }
    var apkUpdOv = document.getElementById("kc-apk-upd-modal");
    if (apkUpdOv) { apkUpdOv.remove(); return; }
    var wmpOv = document.getElementById("kc-word-meaning-popover");
    if (wmpOv) { if (typeof window.kcCloseWordMeaningPopover === "function") window.kcCloseWordMeaningPopover(); else wmpOv.remove(); return; }
    var hdSaveOv = document.getElementById("kc-hd-save-sheet");
    if (hdSaveOv) { hdSaveOv.remove(); return; }

    // 0b. Screen Share Hub popup -> close cleanly first
    var ssHubOv = document.getElementById("kc-ss-hub-overlay");
    if (ssHubOv) { ssHubOv.remove(); return; }

    // 0c. Fullscreen active call stage -> close open drawer first, else minimize call cleanly
    var callOv = document.getElementById("kc-persistent-call-overlay");
    if (callOv && callOv.classList.contains("open") && !callOv.classList.contains("minimized")) {
      if (window.chaupalSocialState && (chaupalSocialState.isInviteDrawerOpen || chaupalSocialState.isChatDrawerOpen || chaupalSocialState.isStageDrawerOpen)) {
        chaupalSocialState.isInviteDrawerOpen = false;
        chaupalSocialState.isChatDrawerOpen = false;
        chaupalSocialState.isStageDrawerOpen = false;
        if (typeof window.syncPersistentCallStageDOM === "function") window.syncPersistentCallStageDOM();
        return;
      }
      if (typeof window.toggleCallMinimizeMode === "function") {
        try { window.toggleCallMinimizeMode(); return; } catch (e) {}
      }
    }

    // 1. In-app login sheet or Swar-Sabha member action sheet
    var ssActSheet = document.getElementById("ss-action-sheet-ov");
    if (ssActSheet) { ssActSheet.remove(); return; }
    var authSheet = document.getElementById("kc-inapp-auth-sheet");
    if (authSheet) { authSheet.remove(); return; }

    // 2. Splash screen (if manually replayed)
    var splash = document.getElementById("splash-screen");
    if (splash && !splash.classList.contains("hide")) {
      if (typeof window.dismissSplash === "function") window.dismissSplash(true);
      else splash.classList.add("hide");
      return;
    }

    // 3. Swar-Sabha v24.00 fullscreen overlay / inner drawer
    var ssOv = document.getElementById("kc-ss24-overlay") || document.getElementById("kc-swarsabha-overlay");
    if (ssOv && ssOv.classList.contains("open") && !ssOv.classList.contains("minimized")) {
      var ssDr = document.getElementById("ss24-drawer") || document.getElementById("ss-drawer");
      if (ssDr && ssDr.classList.contains("open")) {
        if (typeof window.ssToggleDrawer === "function") window.ssToggleDrawer("");
        else ssDr.classList.remove("open");
        return;
      }
      // If inside a live room: minimize cleanly; if in Lobby: close cleanly!
      if (window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.ssToggleMinimize === "function") {
        try { window.ssToggleMinimize(); return; } catch (e) {}
      }
      if (typeof window.ssCloseOrLeave === "function") {
        try { window.ssCloseOrLeave(); return; } catch (e) {}
      }
      ssOv.classList.remove("open");
      return;
    }

    // 4. Open modals — pick the HIGHEST z-index open modal first (never closes modal underneath!)
    var openModals = Array.prototype.slice.call(document.querySelectorAll(".modal-overlay.open"));
    if (openModals.length) {
      openModals.sort(function(a, b) {
        var za = parseInt(window.getComputedStyle(a).zIndex, 10) || 100;
        var zb = parseInt(window.getComputedStyle(b).zIndex, 10) || 100;
        return za - zb;
      });
      var topModal = openModals[openModals.length - 1];
      var mId = topModal.id || "";
      if (mId === "kc-notif-wizard-modal" && typeof window.kcDismissNotifWizard === "function") {
        window.kcDismissNotifWizard(false);
      } else if (mId === "video-modal" && typeof window.closeVideoModal === "function") {
        window.closeVideoModal(true);
      } else if (mId && typeof window.closeModal === "function") {
        window.closeModal(mId, true);
      } else {
        topModal.classList.remove("open");
      }
      return;
    }

    // 5. Home filter drawer (<details open>)
    var fltDrawer = document.getElementById("home-filter-drawer");
    if (fltDrawer && fltDrawer.hasAttribute("open")) {
      fltDrawer.removeAttribute("open");
      var fltBtn = document.getElementById("kc-inline-filter-btn");
      if (fltBtn) fltBtn.classList.remove("is-open");
      return;
    }

    // 6. Poet detail sub-view
    var poetDet = document.getElementById("poet-detail-view");
    if (window.state && state.activeTab === "poets" && (state.activePoetName || isVisibleEl(poetDet))) {
      if (typeof window.closePoetDetail === "function") window.closePoetDetail(true);
      else if (poetDet) {
        poetDet.style.display = "none";
        var pl = document.getElementById("poets-list-view");
        if (pl) pl.style.display = "block";
        state.activePoetName = null;
      }
      return;
    }

    // 7. Admin detail sub-view
    var admDet = document.getElementById("admin-detail-view");
    if (window.state && state.activeTab === "admins" && (state.activeAdminId || isVisibleEl(admDet))) {
      if (typeof window.closeAdminDetail === "function") window.closeAdminDetail(true);
      else if (admDet) {
        admDet.style.display = "none";
        var al = document.getElementById("admins-list-view");
        if (al) al.style.display = "block";
        state.activeAdminId = null;
      }
      return;
    }

    // 8. Manch Studio sub-pane -> return to Manch Events
    if (window.state && state.activeTab === "manch" && state.manchSub && state.manchSub !== "events") {
      if (typeof window.setManchSub === "function") {
        window.setManchSub("events");
        return;
      }
    }

    // 9. Navigate back through visited tab stack, or return to Home ("poems")
    if (window.state && state.activeTab && state.activeTab !== "poems") {
      var prev = _tabStack.pop();
      while (prev === state.activeTab && _tabStack.length) {
        prev = _tabStack.pop();
      }
      var targetTab = prev || "poems";
      if (typeof window.switchTab === "function") {
        window.switchTab(targetTab, true);
        return;
      }
    }

    // 10. On Home tab: double-tap Back within 2 seconds to exit app cleanly
    if (isCapNative() && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
      if (now - _lastExitTapTs < 2000) {
        try { window.Capacitor.Plugins.App.exitApp(); } catch (e) {}
      } else {
        _lastExitTapTs = now;
        if (typeof window.showToast === "function") {
          window.showToast("बाहर निकलने के लिए एक बार और बैक दबाएँ");
        }
      }
    }
  };

  // Keep global dispatcher ALWAYS pointing to the latest document's kcPerformUnifiedBack (survives OTA document.write!)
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

    // B. Cordova/WebView backbutton fallback
    document.addEventListener("backbutton", function(ev) {
      try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e) {}
      if (typeof window.__KC_LIVE_BACK_FN__ === "function") {
        window.__KC_LIVE_BACK_FN__();
      }
    }, false);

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
  var _origCloudSave85 = window.cloudSaveDoc;
  if (typeof _origCloudSave85 === "function") {
    window.cloudSaveDoc = function(section, id, data) {
      try {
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
          if (rescued) {
            data.photo = rescued;
          }
        }
      } catch (e) {}
      return _origCloudSave85.apply(this, arguments);
    };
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
    var canvasFallback = (typeof window.kcGetOrCreatePoemCover === "function") ? window.kcGetOrCreatePoemCover(poem, false) : (poem.bhavImage || "");

    // 1. Respect manually uploaded custom cover first
    if (hasCustomUploadedCover(poem)) {
      var cu = (poem.customCover && !broken(poem.customCover)) ? poem.customCover : poem.bhavImage;
      return { url: cu, label: poem.mood || poem.genre || "काव्य चित्र", isPhoto: false, fallback: canvasFallback };
    }

    // [v25.11] Clear only retired/off-topic Unsplash cover locks so fresh theme-matched covers sync cleanly!
    try {
      var _oldLk = lockedCovers && lockedCovers[String(poem.id || "")];
      if (_oldLk && /(?:1604422548224|1518020382113|1519689680058|1529156069898|1544005313|1507003211169|1508672019048|1511632765486)/.test(String(_oldLk))) {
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
    return { url: u, label: poem.mood || "", isPhoto: false, fallback: canvasFallback };
  }

  function escSimple(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Enforce 100% IDENTICAL cover visual inside Reader Modal (matches Home & Kosh cards pixel-for-pixel!)
  function syncExactCoverInReader(poemId) {
    if (!window.state || !Array.isArray(state.poems)) return;
    var pid = poemId || state.currentReaderPoemId;
    if (!pid) return;
    var p = state.poems.find(function(x) { return x && x.id === pid; });
    if (!p) return;

    var rb = document.getElementById("reader-body");
    if (!rb) return;
    var vis = resolveExactCardVisualForPoem(p);
    if (!vis.url) return;

    // 1. Update mini thumbnail in the collapsible cover accordion
    rb.querySelectorAll("img.kc-reader-cover-mini-thumb").forEach(function(th) {
      if (th.getAttribute("src") !== vis.url) {
        th.referrerPolicy = "no-referrer";
        th.src = vis.url;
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
          cap.innerHTML =
            "<div class=\"kc-reader-real-cover-title\">" + escSimple(p.title || "") + "</div>" +
            (vis.label ? ("<span class=\"kc-reader-real-cover-chip\">" + escSimple(vis.label) + "</span>") : "");
          box.appendChild(scrim);
          box.appendChild(cap);
        }
      }
      fullImg.referrerPolicy = "no-referrer";
      if (fullImg.getAttribute("src") !== vis.url) {
        fullImg.src = vis.url;
      }
      fullImg.onerror = function() {
        if (vis.fallback && this.src !== vis.fallback) {
          this.src = vis.fallback;
          var b = this.closest(".kc-reader-real-cover-box");
          if (b) {
            var sc = b.querySelector(".kc-reader-real-cover-scrim");
            var cp = b.querySelector(".kc-reader-real-cover-caption");
            if (sc) sc.style.display = "none";
            if (cp) cp.style.display = "none";
          }
        }
      };
    }
  }

  var _origOpenReader19 = window.openReader;
  if (typeof _origOpenReader19 === "function") {
    window.openReader = function(poemId) {
      var pid = poemId;
      try { if (typeof pid === "string" && pid.indexOf("%") !== -1) pid = decodeURIComponent(pid); } catch (e) {}
      var res = _origOpenReader19.call(this, pid);
      syncExactCoverInReader(pid);
      requestAnimationFrame(function() { syncExactCoverInReader(pid); });
      return res;
    };
    window.openPoemReader = window.openReader;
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

  var _rawRenderAll = window.renderAll;
  function runCoalescedRenderAll(forceImmediate) {
    _rafRenderPending = false;
    if (window.kcIsMediaBusy && window.kcIsMediaBusy()) return;
    if (!forceImmediate && typeof isUserTypingInForm === "function" && isUserTypingInForm()) return;
    if (!forceImmediate && _isScrollingNow) {
      _deferredAfterScroll = true;
      return;
    }
    if (typeof _rawRenderAll === "function") {
      try { _rawRenderAll.call(window); } catch (e) {}
    }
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

  if (typeof _rawRenderAll === "function") {
    window.kcRenderAllImmediate = function() {
      _isScrollingNow = false;
      _deferredAfterScroll = false;
      runCoalescedRenderAll(true);
    };
    window.renderAll = function() {
      scheduleSmoothRenderAll();
    };
  }

  // [v25.94] SINGLE UNIFIED TURBO FIRST-PAINT: Render active Home Page ONCE right after all scripts finish parsing!
  requestAnimationFrame(function() {
    try {
      if (typeof window.reconcileAllPoetAdminLinks === "function") window.reconcileAllPoetAdminLinks();
      if (typeof window.kcRenderAllImmediate === "function") window.kcRenderAllImmediate();
      else if (typeof window.renderAll === "function") window.renderAll();
    } catch (e) {}
  });
})();


(function kcV2594CompleteFix() {
  const LOGO_SRC = 'data:image/png;base64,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';
  const escFn = typeof esc === "function" ? esc : (s => String(s || "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])));

  // A. Admin PDF / Ebook Delete Function
  window.kcDeletePdfOrEbookV2594 = function(bookId, bookTitle) {
    const id = String(bookId || "").trim();
    if (!id) return;
    window.state = window.state || {};
    window.state.ebooks = Array.isArray(window.state.ebooks) ? window.state.ebooks : [];
    const beforeLen = window.state.ebooks.length;
    window.state.ebooks = window.state.ebooks.filter(function(b) { return String(b.id) !== id; });
    if (window.state.ebooks.length === beforeLen) {
      if (typeof showToast === "function") showToast("⚠️ पीडीएफ/पुस्तक नहीं मिली");
      return;
    }
    if (typeof saveLocalCache === "function") {
      try { saveLocalCache(); } catch (_) {}
    }
    if (typeof cloudDeleteDoc === "function") {
      try { cloudDeleteDoc("ebooks", id); } catch (_) {}
    }
    if (typeof renderEbooksPane === "function") {
      try { renderEbooksPane(); } catch (_) {}
    }
    if (typeof renderAdminStudio === "function") {
      try { renderAdminStudio(); } catch (_) {}
    }
    if (typeof showToast === "function") showToast("🗑️ '" + (bookTitle || "PDF") + "' हटा दी गई");
  };

  // Wrap renderEbooksPane so every PDF/book card has an Admin/Manage Delete button
  if (typeof window.renderEbooksPane === "function" && !window.renderEbooksPane._kc2594Wrapped) {
    const origRenderEbooks = window.renderEbooksPane;
    window.renderEbooksPane = function() {
      origRenderEbooks.apply(this, arguments);
      try {
        const box = document.getElementById("manch-ebooks");
        const st = window.state || {};
        const books = Array.isArray(st.ebooks) ? st.ebooks : [];
        if (!box || !books.length) return;
        const cards = box.querySelectorAll(".ebook-card");
        cards.forEach(function(card, i) {
          const bk = books[i];
          if (!bk || card.querySelector("[data-kc-del-pdf='1']")) return;
          const info = card.querySelector(".ebook-info") || card;
          const delWrap = document.createElement("div");
          delWrap.setAttribute("data-kc-del-pdf", "1");
          delWrap.style.marginTop = "8px";
          delWrap.innerHTML = `<button type="button" class="sm-btn del" onclick="event.stopPropagation(); kcDeletePdfOrEbookV2594('${escFn(bk.id)}', '${escFn(bk.title || "PDF")}')">🗑️ पीडीएफ हटाएँ (Admin)</button>`;
          info.appendChild(delWrap);
        });
      } catch (e) {}
    };
    window.renderEbooksPane._kc2594Wrapped = true;
  }

  // B. Enforce logo across header, splash, and about screens
  function kcRefreshAllLogosV2594() {
    const wrap = document.getElementById("hdr-logo-wrap");
    if (wrap) {
      wrap.style.display = "grid";
      wrap.style.visibility = "visible";
      wrap.style.opacity = "1";
      let img = document.getElementById("kc-hdr-logo-img") || wrap.querySelector("img");
      if (!img) {
        img = document.createElement("img");
        img.id = "kc-hdr-logo-img";
        img.alt = "काव्य चौपाल लोगो";
        wrap.innerHTML = "";
        wrap.appendChild(img);
      }
      img.src = LOGO_SRC;
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "cover";
      img.style.borderRadius = "50%";
      img.style.display = "block";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", kcRefreshAllLogosV2594);
  } else {
    kcRefreshAllLogosV2594();
  }
  setTimeout(kcRefreshAllLogosV2594, 400);
  setTimeout(kcRefreshAllLogosV2594, 1500);
})();
