/* KAVYA CHAUPAL v1.0.0 — MODULE JS 04: HINDI CHHAND, MATRA, 12 GHANAKSHARI, DIRECT EDIT, RIDDLES, JAYANTI & v13.60 ENGINE */
/* ============================================================================
   KAVYA CHAUPAL v12.44 —
   1. ZERO-ERROR PROSODY ENGINE (DP 11->2 + MATRA-PATAN ' + TASKEEN + ALIF-VASL + PADANTA GURU)
   2. VERIFIED MASTER EXAMPLES + AUTO MATHEMATICAL CRAFT BREAKDOWN FOR EVERY CHHAND & BAHAR
   3. STEP-BY-STEP GEET & GHAZAL PATHSHALA + ALL VIDHAS (संक्षिप्त से विस्तार)
   4. DEEP CRAFT EVALUATION DASHBOARD (शिल्प स्कोर • विशेषताएँ • कमियाँ व सुधार-मार्ग)
   ============================================================================ */
(function() {
  /* ---------------- A. HOME (`चौपाल साहित्य` ONLY) + SEPARATE `काव्य कोष` TAB ---------------- */
  var kavyaKoshSubMode = "poems";

  window.openKavyaKoshTab = function(subMode) {
    kavyaKoshSubMode = subMode || "poems";
    switchTab("kosh");
    renderKavyaKoshTab();
  };

  window.setKavyaKoshSubMode = function(subMode) {
    kavyaKoshSubMode = subMode || "poems";
    renderKavyaKoshTab();
  };

  window.renderKavyaKoshTab = function() {
    if (typeof window.reconcileAllPoetAdminLinks === "function") window.reconcileAllPoetAdminLinks();
    var poemsPane = document.getElementById("kosh-poems-pane");
    var poetsPane = document.getElementById("kosh-poets-pane");
    var btnPoems = document.getElementById("kosh-mode-poems-btn");
    var btnPoets = document.getElementById("kosh-mode-poets-btn");
    if (btnPoems) btnPoems.classList.toggle("active", kavyaKoshSubMode === "poems");
    if (btnPoets) btnPoets.classList.toggle("active", kavyaKoshSubMode === "poets");
    if (poemsPane) poemsPane.style.display = (kavyaKoshSubMode === "poems") ? "block" : "none";
    if (poetsPane) poetsPane.style.display = (kavyaKoshSubMode === "poets") ? "block" : "none";

    var gSel = document.getElementById("kosh-genre-select");
    if (gSel) {
      var prevG = gSel.value || "सभी";
      var genres = ["सभी"].concat(getAllGenres());
      var _gSig = genres.join("|");
      if (gSel.getAttribute("data-opts-sig") !== _gSig) {
        gSel.setAttribute("data-opts-sig", _gSig);
        gSel.innerHTML = genres.map(function(g) {
          return "<option value=\"" + esc(g) + "\" " + (prevG === g ? "selected" : "") + ">" + (g === "सभी" ? "❖ सभी विधाएँ" : esc(g)) + "</option>";
        }).join("");
      }
    }
    var pSel = document.getElementById("kosh-poet-select");
    if (pSel) {
      var prevP = pSel.value || "सभी";
      var allP = getAllPoetObjects().filter(function(pt) { return !(typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(pt)); });
      var _pSig = allP.length + ":" + allP.map(function(x) { return x.name; }).join("|");
      if (pSel.getAttribute("data-opts-sig") !== _pSig) {
        pSel.setAttribute("data-opts-sig", _pSig);
        pSel.innerHTML = "<option value=\"सभी\">✒️ सभी रचनाकार (" + allP.length + ")</option>" +
          allP.map(function(pt) {
            return "<option value=\"" + esc(pt.name) + "\" " + (prevP === pt.name ? "selected" : "") + ">" + esc(pt.name) + "</option>";
          }).join("");
      }
    }

    var lSel = document.getElementById("kosh-lang-select");
    if (lSel) {
      var prevL = lSel.value || "सभी";
      var langsCatalog = Array.isArray(window.KC_POEM_LANGUAGES) ? window.KC_POEM_LANGUAGES : [{ id: "हिन्दी", labelHi: "हिन्दी", labelEn: "Hindi" }];
      var _lSig = (window.kcGetAppLanguage ? window.kcGetAppLanguage() : "hi") + ":" + langsCatalog.map(function(x) { return x.id; }).join("|");
      if (lSel.getAttribute("data-opts-sig") !== _lSig) {
        lSel.setAttribute("data-opts-sig", _lSig);
        lSel.innerHTML = "<option value=\"सभी\">🌐 सभी भाषाएँ</option>" +
          langsCatalog.map(function(lc) {
            var lDisp = (window.kcGetAppLanguage && window.kcGetAppLanguage() === "en") ? lc.labelEn : lc.labelHi;
            return "<option value=\"" + esc(lc.id) + "\" " + (prevL === lc.id ? "selected" : "") + ">" + esc(lDisp) + "</option>";
          }).join("");
      }
    }
    var pGrid = document.getElementById("kosh-poems-grid");
    var pCnt = document.getElementById("kosh-poems-count");
    if (pGrid) {
      var qPoem = ((document.getElementById("kosh-poem-search") || { value: "" }).value || "").toLowerCase().trim();
      var selG = gSel ? gSel.value : "सभी";
      var selP = pSel ? pSel.value : "सभी";
      var selL = lSel ? lSel.value : "सभी";
      var _blkKk = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
      var _seenKoshId = {};
      var allPoems = (state.poems || []).filter(function(p) {
        if (!p || !p.id || _seenKoshId[p.id]) return false;
        _seenKoshId[p.id] = true;
        if (_blkKk.length && p.poet && _blkKk.indexOf(String(p.poet).trim()) !== -1) return false;
        if (selG && selG !== "सभी" && p.genre !== selG) return false;
        if (selP && selP !== "सभी" && p.poet !== selP) return false;
        if (selL && selL !== "सभी" && (p.language || "हिन्दी") !== selL) return false;
        if (qPoem && !(typeof window.kcSmartHindiMatch === "function" ? window.kcSmartHindiMatch((p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.mood || "") + " " + (p.content || ""), qPoem) : ((p.title + " " + p.poet + " " + p.genre + " " + (p.mood || "") + " " + p.content).toLowerCase().indexOf(qPoem) !== -1))) return false;
        return true;
      });
      if (pCnt) pCnt.textContent = allPoems.length + " रचनाएँ";
      if (kavyaKoshSubMode === "poems") {
        if (!allPoems.length) {
          var isStillBootSyncing = (!window.__kcCloudCollectionsLoaded || !window.__kcCloudCollectionsLoaded.poems) && !qPoem && selG === "सभी" && selP === "सभी";
          window.kcSetHtmlIfChanged(pGrid, isStillBootSyncing
            ? "<div class=\"empty-box\" style=\"grid-column:1/-1; padding:26px 14px;\"><div style=\"font-size:22px; margin-bottom:6px;\">⏳</div><div style=\"font-weight:700; color:var(--primary);\">काव्य कोष लोड हो रहा है…</div><div style=\"font-size:12px; color:var(--text-muted); margin-top:4px;\">कृपया एक क्षण प्रतीक्षा करें</div></div>"
            : "<div class=\"empty-box\" style=\"grid-column:1/-1;\">इस खोज से कोई रचना नहीं मिली।</div>");
        } else {
          // ULTRA-FAST PAGINATED KAVYA KOSH: Render first 20 poems in <15ms (ZERO 189-card freeze!), auto-append 24 on scroll!
          var _kThumbCnt = 0; for (var _ti = 0; _ti < allPoems.length; _ti++) { if (allPoems[_ti] && allPoems[_ti].thumbCover) _kThumbCnt++; }
          var kSig = allPoems.length + "|" + _kThumbCnt + "|" + selG + "|" + selP + "|" + selL + "|" + qPoem + "|" + (allPoems[0] ? allPoems[0].id : "") + "|" + (allPoems[allPoems.length - 1] ? allPoems[allPoems.length - 1].id : "");
          window._kcKoshList = allPoems;
          if (window._kcKoshSig !== kSig || !pGrid.children.length || pGrid.querySelector(".empty-box")) {
            window._kcKoshSig = kSig;
            window._kcKoshRendered = Math.min(16, allPoems.length);
            var batchHtml = allPoems.slice(0, window._kcKoshRendered).map(poemCardHTML).join("");
            if (window._kcKoshRendered < allPoems.length) {
              batchHtml += "<div id=\"kc-kosh-more-wrap\" style=\"grid-column:1/-1; text-align:center; padding:12px 0;\"><button type=\"button\" class=\"action-btn gold\" style=\"padding:9px 20px; font-size:13px; border-radius:99px;\" onclick=\"window.kcLoadMoreKoshPoems()\">📜 और रचनाएँ देखें (" + window._kcKoshRendered + " / " + allPoems.length + ")</button></div>";
            }
            pGrid.innerHTML = batchHtml;
            if (typeof window.kcPreloadTopPoemCovers === "function") window.kcPreloadTopPoemCovers(allPoems.slice(0, 8));
            if (typeof window.kcEnhancePosterFramesWithRealVisuals === "function") requestAnimationFrame(window.kcEnhancePosterFramesWithRealVisuals);
            if (typeof window.kcAttachKoshScrollObserver === "function") window.kcAttachKoshScrollObserver();
          } else if (typeof window.kcEnhancePosterFramesWithRealVisuals === "function") {
            requestAnimationFrame(window.kcEnhancePosterFramesWithRealVisuals);
          }
        }
      }
    }

    var ptGrid = document.getElementById("kosh-poets-grid");
    var ptCnt = document.getElementById("kosh-poets-count");
    if (ptGrid) {
      var qPoet = ((document.getElementById("kosh-poet-search") || { value: "" }).value || "").toLowerCase().trim();
      var _blkKkPt = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
      var _pCntByNorm = {};
      var _normFn = (typeof window.kcNormPoetMatchStr === "function")
        ? window.kcNormPoetMatchStr
        : function(s) { return String(s || "").trim().toLowerCase(); };
      (state.poems || []).forEach(function(pm) {
        if (!pm) return;
        var k = _normFn(pm.poet);
        if (k) _pCntByNorm[k] = (_pCntByNorm[k] || 0) + 1;
      });
      var _kkCountCache = {};
      var getKoshPoemCnt = function(pt) {
        var key = String((pt && (pt.id || pt.name)) || "");
        if (_kkCountCache[key] !== undefined) return _kkCountCache[key];
        var c = _pCntByNorm[_normFn(pt.name)] || 0;
        if (c < 1 && typeof window.kcGetPoemsForAuthor === "function") {
          var lAdm = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(pt) : null;
          c = window.kcGetPoemsForAuthor(pt, lAdm).length;
        }
        _kkCountCache[key] = c;
        return c;
      };
      var _allSearchPoets = getAllPoetObjects().slice();
      if (qPoet && Array.isArray(state.socialUsers)) {
        var _knownEmK = {};
        _allSearchPoets.forEach(function(x) { if (x && x.ownerEmail) _knownEmK[String(x.ownerEmail).toLowerCase().trim()] = true; });
        state.socialUsers.forEach(function(su) {
          var sem = String((su && su.email) || "").toLowerCase().trim();
          if (sem && !_knownEmK[sem]) {
            _knownEmK[sem] = true;
            _allSearchPoets.push({
              id: su.id || ("su_" + sem),
              ownerEmail: sem,
              name: su.name || sem.split("@")[0],
              city: su.city || "",
              occupation: "पंजीकृत सदस्य",
              photo: su.photo || "",
              _fromSocialUser: true
            });
          }
        });
      }
      var poetsList = _allSearchPoets.filter(function(pt) {
        if (!pt || !pt.name) return false;
        if (_blkKkPt.length && _blkKkPt.indexOf(String(pt.name).trim()) !== -1) return false;
        if (!qPoet && getKoshPoemCnt(pt) < 1) return false;
        if (!qPoet && typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(pt, getKoshPoemCnt(pt))) return false;
        if (!qPoet) return true;
        return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch((pt.name || "") + " " + (pt.city || "") + " " + (pt.mainGenres || "") + " " + (pt.occupation || ""), qPoet) : (((pt.name || "") + " " + (pt.city || "") + " " + (pt.mainGenres || "") + " " + (pt.occupation || "")).toLowerCase().indexOf(qPoet) !== -1);
      });
      poetsList.sort(function(a, b) {
        var aAct = (typeof isPersonCurrentlyActive === "function" && isPersonCurrentlyActive(a)) ? 1 : 0;
        var bAct = (typeof isPersonCurrentlyActive === "function" && isPersonCurrentlyActive(b)) ? 1 : 0;
        if (aAct !== bAct) return bAct - aAct;
        return String(a.name || "").trim().localeCompare(String(b.name || "").trim(), "hi");
      });
      if (ptCnt) ptCnt.textContent = poetsList.length + " प्रकाशित कवि";
      if (kavyaKoshSubMode !== "poets") return;
      var _kkPoetsHtml = poetsList.length
        ? poetsList.map(function(pt) {
            var count = getKoshPoemCnt(pt);
            var isRdKk = (typeof window.kcIsReaderProfile === "function") && window.kcIsReaderProfile(pt, count);
            var _ptPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
            var av = _ptPh ? ("<img src=\"" + esc(_ptPh) + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
            return "<div class=\"person-card\" onclick=\"openPoetProfile(dec('" + arg(pt.name) + "'))\">" +
              "<div class=\"avatar-md\">" + av + "</div>" +
              "<div class=\"person-info\">" +
                "<h4 class=\"person-name\">" + esc(pt.name) + (isRdKk ? " <span class=\"mini-badge\" style=\"background:rgba(204,132,12,0.14); color:#92400E; font-weight:800;\">📖 पाठक</span>" : "") + "</h4>" +
                "<div class=\"person-role\">" + esc(pt.occupation || pt.mainGenres || (isRdKk ? "साहित्य प्रेमी पाठक" : "काव्य चौपाल रचनाकार")) + "</div>" +
                "<div class=\"person-meta\">" +
                  (pt.city ? ("<span>📍 " + esc(pt.city) + "</span>") : "") +
                  (!isRdKk ? ("<span class=\"mini-badge\">📜 " + count + " रचनाएँ</span>") : "") +
                "</div>" +
              "</div>" +
            "</div>";
          }).join("")
        : "<div class=\"empty-box\" style=\"grid-column:1/-1;\">कोई रचनाकार नहीं मिला।</div>";
      window.kcSetHtmlIfChanged(ptGrid, _kkPoetsHtml);
    }
    if (window.KC_LIFECYCLE) window.KC_LIFECYCLE.emit("renderKavyaKoshTab:after", { mode: kavyaKoshSubMode });
  };

  window.kcLoadMoreKoshPoems = function() {
    var pGrid = document.getElementById("kosh-poems-grid");
    var list = window._kcKoshList || [];
    if (!pGrid || !list.length) return;
    var cur = Number(window._kcKoshRendered || 0);
    if (cur >= list.length) return;
    var nextEnd = Math.min(list.length, cur + 24);
    var oldBtnWrap = document.getElementById("kc-kosh-more-wrap");
    if (oldBtnWrap && oldBtnWrap.parentNode) oldBtnWrap.parentNode.removeChild(oldBtnWrap);
    var fragHtml = list.slice(cur, nextEnd).map(poemCardHTML).join("");
    if (nextEnd < list.length) {
      fragHtml += "<div id=\"kc-kosh-more-wrap\" style=\"grid-column:1/-1; text-align:center; padding:12px 0;\"><button type=\"button\" class=\"action-btn gold\" style=\"padding:9px 20px; font-size:13px; border-radius:99px;\" onclick=\"window.kcLoadMoreKoshPoems()\">📜 और रचनाएँ देखें (" + nextEnd + " / " + list.length + ")</button></div>";
    }
    pGrid.insertAdjacentHTML("beforeend", fragHtml);
    window._kcKoshRendered = nextEnd;
    if (typeof window.kcPreloadTopPoemCovers === "function") {
      window.kcPreloadTopPoemCovers(list.slice(nextEnd, Math.min(list.length, nextEnd + 6)));
    }
    if (typeof window.kcEnhancePosterFramesWithRealVisuals === "function") {
      requestAnimationFrame(window.kcEnhancePosterFramesWithRealVisuals);
    }
    if (typeof window.kcAttachKoshScrollObserver === "function") window.kcAttachKoshScrollObserver();
  };

  window.kcAttachKoshScrollObserver = function() {
    if (typeof IntersectionObserver !== "function") return;
    if (window._kcKoshIO) { try { window._kcKoshIO.disconnect(); } catch (e) {} }
    var sentinel = document.getElementById("kc-kosh-more-wrap");
    if (!sentinel) return;
    window._kcKoshIO = new IntersectionObserver(function(entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          window.kcLoadMoreKoshPoems();
          break;
        }
      }
    }, { rootMargin: "320px 0px" });
    window._kcKoshIO.observe(sentinel);
  };

  window.renderDarbarMetricsStrip = function() {
    var el = document.getElementById("kc-darbar-metrics-strip");
    if (!el) return;
    var sahityaPoets = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
    var sahityaIds = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
    var sahityaList = (sahityaPoets.length || sahityaIds.length)
      ? (typeof getChaupalSahityaPoems === "function" ? getChaupalSahityaPoems() : [])
      : [];
    el.innerHTML =
      "<div class=\"kc-metric-pill\" onclick=\"openChaupalSahityaCorner()\">" +
        "<div class=\"kc-metric-num\">" + sahityaList.length + "</div>" +
        "<div class=\"kc-metric-lbl\">चौपाल साहित्य</div>" +
      "</div>" +
      "<div class=\"kc-metric-pill\" onclick=\"openKavyaKoshTab('poems')\">" +
        "<div class=\"kc-metric-num\">" + (state.poems || []).length + "</div>" +
        "<div class=\"kc-metric-lbl\">काव्य कोष</div>" +
      "</div>" +
      "<div class=\"kc-metric-pill\" onclick=\"openKavyaKoshTab('poets')\">" +
        "<div class=\"kc-metric-num\">" + getAllPoetObjects().filter(function(x) { return !(typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(x)); }).length + "</div>" +
        "<div class=\"kc-metric-lbl\">रचनाकार</div>" +
      "</div>" +
      "<div class=\"kc-metric-pill\" onclick=\"openManchSub('events')\">" +
        "<div class=\"kc-metric-num\">" + (state.events || []).length + "</div>" +
        "<div class=\"kc-metric-lbl\">कार्यक्रम</div>" +
      "</div>";
  };

  /* [v171 SINGLE-OWNER SHELVES]: Canonical window.renderPoemsGrid (buildGenreWiseHorizontalShelves using getChaupalSahityaPoems) lives in 10-telemetry-ranking-shelves.js */

  /* ---------------- B. ZERO-ERROR PROSODY ENGINE v12.44 ---------------- */
  var GURU_SWAR_SET = new Set(["आ", "ई", "ऊ", "ए", "ऐ", "ओ", "औ", "अं", "अः"]);
  var GURU_MATRA_SET = new Set(["ा", "ी", "ू", "े", "ै", "ो", "ौ", "ं", "ः", "ॄ"]);
  var DROPPABLE_VOWELS_SET = new Set(["आ", "ई", "ऊ", "ए", "ओ", "ा", "ी", "ू", "े", "ो"]);
  var ALL_SIGNS_SET = new Set(["ा", "ि", "ी", "ु", "ू", "ृ", "ॄ", "े", "ै", "ो", "ौ", "ं", "ः", "ँ", "़", "्", "ॅ", "ॉ"]);
  var PATAN_MARKERS_SET = new Set(["'", "’", "~", "⌄", "ˇ"]);
  var SOFT_CONJUNCT_FIRST = new Set(["म", "न", "ल", "र"]);
  var STANDALONE_SWAR_SET = new Set(["अ", "आ", "इ", "ई", "उ", "ऊ", "ए", "ऐ", "ओ", "औ"]);
  var SPECIAL_DROP_WORDS = new Set([
    "कोई", "मेरा", "तेरा", "मेरी", "तेरी", "मेरे", "तेरे", "हमारा", "तुम्हारा", "हमारी", "तुम्हारी",
    "नहीं", "यहाँ", "वहाँ", "जहाँ", "कहाँ", "हूँ", "हैं", "है", "मैं", "में", "यों", "यूँ", "क्यों",
    "को", "के", "की", "से", "ने", "तो", "वो", "ये", "जो", "ही", "भी", "या", "पे", "सो", "दो", "हो", "जा", "आ", "खा", "गा", "ले", "दे", "ए", "ओ"
  ]);

  var AWADHI_SOFT_NASAL_V47 = new Set([
    "नहिं", "दुहुं", "कहिं", "जहिं", "तहिं", "तिहिं", "जिहिं", "पहिं", "महिं", "बहिं", "रहिं", "सहिं", "लहिं",
    "आहिं", "होहिं", "जाहिं", "पावहिं", "करहिं", "धरहिं", "भरहिं", "हरहिं", "तरहिं", "सुनहिं", "कहहिं",
    "मुनिहिं", "तेहिं", "जेहिं", "केहिं", "एहिं", "ओहिं", "मोहिं", "तोहिं", "सोहिं", "कोहिं"
  ]);
  function stripPairedQuotesV47(rawW) {
    var s = String(rawW || "").trim();
    if (s.length >= 2 && ((s.charAt(0) === "‘" && s.charAt(s.length - 1) === "’") || (s.charAt(0) === "'" && s.charAt(s.length - 1) === "'") || (s.charAt(0) === "’" && s.charAt(s.length - 1) === "’"))) {
      s = s.slice(1, -1);
    }
    return s.replace(/^[‘'’~⌄ˇ]+/, "");
  }
  function analyzeHindiWordV44(rawWord, wordIdx) {
    var w = stripPairedQuotesV47(rawWord);
    var isAwadhiSoftNasal = AWADHI_SOFT_NASAL_V47.has(w.replace(/['’‘~⌄ˇ]/g, ""));
    if (!w) return [];
    var chars = Array.from(w);
    var tokens = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.charCodeAt(0);
      if ((code >= 0x0904 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F)) {
        var txt = ch;
        var hasHalant = false;
        var hasGuru = GURU_SWAR_SET.has(ch);
        var hasDroppableSign = DROPPABLE_VOWELS_SET.has(ch);
        var hasAiAuAm = (ch === "ऐ" || ch === "औ" || ch === "अं" || ch === "अः");
        var patanMarked = false;
        var startsSwar = STANDALONE_SWAR_SET.has(ch);
        while (i + 1 < chars.length && (ALL_SIGNS_SET.has(chars[i + 1]) || PATAN_MARKERS_SET.has(chars[i + 1]))) {
          i++;
          var sCh = chars[i];
          if (PATAN_MARKERS_SET.has(sCh)) {
            patanMarked = true;
          } else {
            txt += sCh;
            if (sCh === "्") {
              hasHalant = true;
            } else if (GURU_MATRA_SET.has(sCh)) {
              if (sCh === "ं" && isAwadhiSoftNasal && (txt.indexOf("ि") !== -1 || txt.indexOf("ु") !== -1)) {
                // अवधी/ब्रज 'नहिं/दुहुं' में ह्रस्व पर अनुस्वार चंद्रबिंदु (लघु 1) होता है
              } else {
                hasGuru = true;
                if (DROPPABLE_VOWELS_SET.has(sCh)) hasDroppableSign = true;
                if (sCh === "ै" || sCh === "ौ" || sCh === "ं" || sCh === "ः") hasAiAuAm = true;
              }
            }
          }
        }
        if (hasHalant) {
          var nextCh = (i + 1 < chars.length) ? chars[i + 1] : "";
          var isSoftH = (SOFT_CONJUNCT_FIRST.has(ch) && nextCh === "ह");
          if (tokens.length > 0) {
            tokens[tokens.length - 1].text += txt;
            if (!isSoftH && tokens[tokens.length - 1].weight === 1 && !tokens[tokens.length - 1].patanApplied) {
              tokens[tokens.length - 1].weight = 2;
              tokens[tokens.length - 1].canDrop = false;
            }
          } else {
            tokens.push({ text: txt, weight: 0, pendingInitial: true, wordIdx: wordIdx, canDrop: false, patanApplied: false, startsSwar: false });
          }
        } else {
          var wt = patanMarked ? 1 : (hasGuru ? 2 : 1);
          if (tokens.length > 0 && tokens[tokens.length - 1].pendingInitial) {
            tokens[tokens.length - 1].text += txt + (patanMarked ? "'" : "");
            tokens[tokens.length - 1].weight = wt;
            tokens[tokens.length - 1].patanApplied = patanMarked;
            tokens[tokens.length - 1].canDrop = (wt === 2 && hasDroppableSign && !hasAiAuAm);
            delete tokens[tokens.length - 1].pendingInitial;
          } else {
            tokens.push({
              text: txt + (patanMarked ? "'" : ""),
              weight: wt,
              wordIdx: wordIdx,
              canDrop: (wt === 2 && hasDroppableSign && !hasAiAuAm),
              patanApplied: patanMarked,
              startsSwar: startsSwar
            });
          }
        }
      }
    }
    var cleanWord = w.replace(/['’‘~⌄ˇ]/g, "");
    tokens.forEach(function(t, idx) {
      if (t.pendingInitial) { t.weight = 1; delete t.pendingInitial; }
      if (t.weight === 2) {
        if (SPECIAL_DROP_WORDS.has(cleanWord)) t.canDrop = true;
        else if (idx !== tokens.length - 1) t.canDrop = false;
      }
    });
    return tokens;
  }

  window.analyzeHindiWord = function(w) { return analyzeHindiWordV44(w, 0); };
  window.analyzeHindiLine = function(line) {
    var cleanedLn = String(line || "").trim().replace(/(?:^|\s)l{1,2}(?=\s|$)/g, " ");
    var rawWords = cleanedLn.split(/[\s,।॥;!?“”"()\-—\.]+/).filter(Boolean);
    var tokens = [];
    rawWords.forEach(function(w, wi) {
      analyzeHindiWordV44(w, wi).forEach(function(t) { tokens.push(t); });
    });
    var total = tokens.reduce(function(sum, t) { return sum + t.weight; }, 0);
    return { tokens: tokens, total: total };
  };

  function matchMaapniDPV44(tokens, pattern, allowSoftPatan, maxSoftPatan, allowUrduVasl) {
    var n = tokens.length;
    var m = pattern.length;
    var maxSP = typeof maxSoftPatan === "number" ? maxSoftPatan : 5;
    var dp = [];
    for (var i = 0; i <= n; i++) dp[i] = new Array(m + 1).fill(null);
    dp[0][0] = { cost: 0, sp: 0, path: [] };

    for (var r = 0; r <= n; r++) {
      for (var c = 0; c < m; c++) {
        var cur = dp[r][c];
        if (!cur) continue;
        var tgt = pattern[c];
        if (tgt === "1") {
          if (r < n) {
            if (tokens[r].weight === 1) {
              var cand1 = { cost: cur.cost, sp: cur.sp, path: cur.path.concat([[r, r + 1, "1", false]]) };
              if (!dp[r + 1][c + 1] || cand1.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = cand1;
            } else if (allowSoftPatan && tokens[r].weight === 2 && tokens[r].canDrop && cur.sp < maxSP) {
              var candDrop = { cost: cur.cost + 25, sp: cur.sp + 1, path: cur.path.concat([[r, r + 1, "1", true]]) };
              if (!dp[r + 1][c + 1] || candDrop.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = candDrop;
            }
          }
        } else if (tgt === "2") {
          if (r < n && tokens[r].weight === 2) {
            var cand2 = { cost: cur.cost, sp: cur.sp, path: cur.path.concat([[r, r + 1, "2", false]]) };
            if (!dp[r + 1][c + 1] || cand2.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = cand2;
          }
          if (r + 1 < n && tokens[r].weight === 1 && tokens[r + 1].weight === 1) {
            var sameWord = (tokens[r].wordIdx === tokens[r + 1].wordIdx);
            var mCost = sameWord ? 2 : 5;
            var candMerge = { cost: cur.cost + mCost, sp: cur.sp, path: cur.path.concat([[r, r + 2, "2", false]]) };
            if (!dp[r + 2][c + 1] || candMerge.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candMerge;
          }
          // Soft matra-patan + adjacent laghu merge (तस्कीन-ए-औसत, e.g. ने' + न -> 2, ग़ + तो' -> 2)
          if (allowSoftPatan && r + 1 < n && cur.sp < maxSP) {
            if (tokens[r].weight === 2 && tokens[r].canDrop && tokens[r + 1].weight === 1) {
              var candT1 = { cost: cur.cost + 28, sp: cur.sp + 1, path: cur.path.concat([[r, r + 2, "2", true]]) };
              if (!dp[r + 2][c + 1] || candT1.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candT1;
            } else if (tokens[r].weight === 1 && tokens[r + 1].weight === 2 && tokens[r + 1].canDrop) {
              var candT2 = { cost: cur.cost + 28, sp: cur.sp + 1, path: cur.path.concat([[r, r + 2, "2", true]]) };
              if (!dp[r + 2][c + 1] || candT2.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candT2;
            }
          }
          // Urdu Alif-Vasl across word boundary
          if (allowUrduVasl && r + 1 < n && tokens[r].weight === 1 && tokens[r].wordIdx !== tokens[r + 1].wordIdx && tokens[r + 1].startsSwar && tokens[r + 1].weight === 2) {
            var candV1 = { cost: cur.cost + 22, sp: cur.sp, path: cur.path.concat([[r, r + 2, "2*", false]]) };
            if (!dp[r + 2][c + 1] || candV1.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candV1;
          }
          if (allowUrduVasl && r + 2 < n && tokens[r].weight === 1 && tokens[r].wordIdx !== tokens[r + 1].wordIdx && tokens[r + 1].startsSwar && tokens[r + 1].weight === 1 && tokens[r + 2].weight === 1 && tokens[r + 1].wordIdx === tokens[r + 2].wordIdx) {
            var candV2 = { cost: cur.cost + 22, sp: cur.sp, path: cur.path.concat([[r, r + 3, "2*", false]]) };
            if (!dp[r + 3][c + 1] || candV2.cost < dp[r + 3][c + 1].cost) dp[r + 3][c + 1] = candV2;
          }
        }
      }
    }
    if (dp[n][m]) return dp[n][m];
    if (allowUrduVasl && n >= 2 && tokens[n - 1].weight === 1 && tokens[n - 2].weight === 2 && tokens[n - 1].wordIdx === tokens[n - 2].wordIdx) {
      if (dp[n - 1][m] && pattern[m - 1] === "2") {
        var prev = dp[n - 1][m];
        var lastSt = prev.path[prev.path.length - 1];
        return { cost: prev.cost + 20, sp: prev.sp, path: prev.path.slice(0, -1).concat([[lastSt[0], n, "2+1*", false]]) };
      }
    }
    return null;
  }

  function formatGroupedPath(tokens, path, groupSizes) {
    if (!path || !path.length) return "";
    var out = [];
    var idx = 0;
    var gSizes = (groupSizes && groupSizes.length) ? groupSizes : [];
    if (!gSizes.length) {
      for (var k = 0; k < path.length; k += 4) gSizes.push(Math.min(4, path.length - k));
    }
    gSizes.forEach(function(sz) {
      var chunk = [];
      for (var u = 0; u < sz && idx < path.length; u++, idx++) {
        var step = path[idx];
        var segTxt = "";
        for (var t = step[0]; t < step[1]; t++) segTxt += tokens[t].text;
        if (step[3]) segTxt += "'";
        chunk.push(segTxt + "(" + step[2] + ")");
      }
      if (chunk.length) out.push(chunk.join(" "));
    });
    return out.join("  /  ");
  }

  /* ---------------- C. COMPLETE TUKANT (रदीफ़ / पदांत एवं क़ाफ़िया / समांत) ENGINE ---------------- */
  var MATRA_TO_VOWEL = { "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "े": "ए", "ै": "ऐ", "ो": "ओ", "ौ": "औ", "ॅ": "ए", "ॉ": "ओ" };
  var SWAR_SET = new Set(["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ"]);
  var NASAL_SET = new Set(["ं", "ँ"]);
  var GRAM_SUFFIXES = ["वाला", "वाली", "वाले", "एगा", "एगी", "ेंगे", "कर", "पन", "दार", "वान", "हीन", "ता", "ती", "ते", "ना", "नी", "ने", "या", "यी", "ये", "ओं", "यों"];

  function cleanTukantWords(line) {
    return String(line || "").trim()
      .replace(/[।॥,;:!?"“”‘’'~⌄ˇ()\[\]\-—\.]+/g, " ")
      .split(/\s+/)
      .map(function(w) { return w.trim(); })
      .filter(Boolean);
  }

  function stripNuktaV44(s) {
    return String(s || "").replace(/़/g, "")
      .replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग")
      .replace(/ज़/g, "ज").replace(/फ़/g, "फ").replace(/ड़/g, "ड").replace(/ढ़/g, "ढ");
  }

  function wordToPhonemesV44(word) {
    var chars = Array.from(String(word || ""));
    var units = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.charCodeAt(0);
      if (SWAR_SET.has(ch)) {
        var nas = "";
        if (i + 1 < chars.length && NASAL_SET.has(chars[i + 1])) { nas = chars[i + 1]; i++; }
        units.push(["V", ch, nas]);
      } else if ((code >= 0x0915 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F)) {
        var cons = ch;
        if (i + 1 < chars.length && chars[i + 1] === "़") { cons += "़"; i++; }
        if (i + 1 < chars.length && chars[i + 1] === "्") {
          i++;
          units.push(["C_HALF", cons, ""]);
        } else {
          var vow = "अ";
          if (i + 1 < chars.length && MATRA_TO_VOWEL[chars[i + 1]]) { vow = MATRA_TO_VOWEL[chars[i + 1]]; i++; }
          var nas2 = "";
          if (i + 1 < chars.length && NASAL_SET.has(chars[i + 1])) { nas2 = chars[i + 1]; i++; }
          units.push(["C", cons, ""]);
          units.push(["V", vow, nas2]);
        }
      }
    }
    if (units.length >= 3 && units[units.length - 1][0] === "V" && units[units.length - 1][1] === "अ" && units[units.length - 1][2] === "" && units[units.length - 2][0] === "C") {
      if (!(units.length >= 3 && units[units.length - 3][0] === "C_HALF")) units.pop();
    }
    return units;
  }

  function compareQafiyaPairV44(w1, w2, isUrduMode) {
    if (!w1 || !w2) return { status: "missing", msg: "तुकांत (समांत) शब्द अपूर्ण है।" };
    if (window.KC_AROOZ_API && typeof window.KC_AROOZ_API.compareQafiya === "function") {
      var _pV44 = window.KC_AROOZ_API.compareQafiya(w1, w2, { isUrdu: !!isUrduMode });
      if (_pV44.dosh === "eeta") return { status: "duplicate", msg: _pV44.reason };
      if (_pV44.ok) return { status: "ok", msg: _pV44.reason };
      return { status: _pV44.dosh || "mismatch", msg: _pV44.reason };
    }
    if (w1 === w2) return { status: "duplicate", msg: "क़ाफ़िया पुनरावृत्ति दोष (ईता): ‘" + w1 + "’ शब्द ही दोहराया गया है। क़ाफ़िया में समान ध्वनि वाले भिन्न शब्द रखें।" };
    var p1 = wordToPhonemesV44(w1), p2 = wordToPhonemesV44(w2);
    if (p1.length && p2.length) {
      var l1 = p1[p1.length - 1], l2 = p2[p2.length - 1];
      if (l1[0] === "V" && l2[0] === "V") {
        if (l1[1] === l2[1] && Boolean(l1[2]) !== Boolean(l2[2])) {
          return { status: "nasal_error", msg: "अनुनासिक/अनुस्वार तुक दोष: ‘" + w1 + "’ और ‘" + w2 + "’ में अनुस्वार/चंद्रबिंदु (ं/ँ) का अंतर है।" };
        }
        var slKey = l1[1] + "|" + l2[1];
        if (slKey === "इ|ई" || slKey === "ई|इ" || slKey === "उ|ऊ" || slKey === "ऊ|उ" || slKey === "अ|आ" || slKey === "आ|अ") {
          return { status: "vowel_len_error", msg: "ह्रस्व-दीर्घ स्वर दोष: ‘" + w1 + "’ (" + l1[1] + ") और ‘" + w2 + "’ (" + l2[1] + ") की अंतिम स्वर-मात्रा असमान है।" };
        }
      }
    }
    for (var si = 0; si < GRAM_SUFFIXES.length; si++) {
      var suf = GRAM_SUFFIXES[si];
      if (w1.endsWith(suf) && w2.endsWith(suf) && w1.length > suf.length && w2.length > suf.length) {
        var sp1 = wordToPhonemesV44(w1.slice(0, w1.length - suf.length));
        var sp2 = wordToPhonemesV44(w2.slice(0, w2.length - suf.length));
        if (sp1.length && sp2.length) {
          var su1 = sp1[sp1.length - 1], su2 = sp2[sp2.length - 1];
          if (!(su1[0] === su2[0] && stripNuktaV44(su1[1]) === stripNuktaV44(su2[1]) && su1[2] === su2[2])) {
            return { status: "eeta_suffix_error", msg: "ईता / प्रत्यय-मात्र क़ाफ़िया दोष: ‘" + w1 + "’ और ‘" + w2 + "’ में केवल ‘" + suf + "’ प्रत्यय मिल रहा है, जबकि पूर्व ध्वनि (‘" + su1[1] + "’ बनाम ‘" + su2[1] + "’) भिन्न है।" };
          }
        }
        break;
      }
    }
    var mExact = 0, mNN = 0, minL = Math.min(p1.length, p2.length);
    for (var k = 1; k <= minL; k++) {
      var u1 = p1[p1.length - k], u2 = p2[p2.length - k];
      if (u1[0] === u2[0] && u1[1] === u2[1] && u1[2] === u2[2]) { mExact++; mNN++; }
      else if (u1[0] === u2[0] && stripNuktaV44(u1[1]) === stripNuktaV44(u2[1]) && u1[2] === u2[2]) { mNN++; }
      else break;
    }
    if (mNN >= 2) {
      if (mExact < mNN && isUrduMode) return { status: "nukta_warn", msg: "नुक़्ता भेद सुझाव (ग़ज़ल): ‘" + w1 + "’ और ‘" + w2 + "’ में नुक़्ते (क़/ख़/ग़/ज़/फ़) की एकरूपता रखें।" };
      return { status: "ok", msg: "शुद्ध समांत/क़ाफ़िया (‘" + w1 + "’ / ‘" + w2 + "’)" };
    }
    if (mNN === 1) {
      var lu = p1[p1.length - 1];
      if (lu[0] === "V" && ["आ", "ई", "ऊ", "ए", "ऐ", "ओ", "औ"].indexOf(lu[1]) !== -1) {
        if (isUrduMode) return { status: "ok_vowel_only", msg: "स्वर-समांत क़ाफ़िया (‘" + w1 + "’ / ‘" + w2 + "’ — ग़ज़ल में मान्य)" };
        return { status: "vowel_only_hindi", msg: "केवल स्वर-समांत (‘" + w1 + "’ / ‘" + w2 + "’ में केवल ‘" + lu[1] + "’ स्वर मिल रहा है) — हिंदी गीतिका/छंद में व्यंजन सहित पूर्ण समांत श्रेष्ठ है।" };
      }
      return { status: "vowel_before_ravi_error", msg: "क़ाफ़िया दोष (अलामत-ए-क़ाफ़िया भंग): ‘" + w1 + "’ और ‘" + w2 + "’ का केवल अंतिम व्यंजन (‘" + lu[1] + "’) मिल रहा है, उससे पहले का स्वर भिन्न है।" };
    }
    return { status: "mismatch", msg: "तुकांत (क़ाफ़िया/समांत) दोष: ‘" + w1 + "’ और ‘" + w2 + "’ में तुक नहीं मिल रहा है।" };
  }

  function linesSeemRhyming(wlA, wlB, isUrdu) {
    if (!wlA.length || !wlB.length) return false;
    var k = 1;
    while (k <= Math.min(wlA.length, wlB.length) - 1 && wlA[wlA.length - k] === wlB[wlB.length - k]) k++;
    var radLen = k - 1;
    var qa = wlA[wlA.length - radLen - 1] || "", qb = wlB[wlB.length - radLen - 1] || "";
    var st = compareQafiyaPairV44(qa, qb, isUrdu).status;
    return st === "ok" || st === "ok_vowel_only" || st === "vowel_only_hindi" || st === "nukta_warn";
  }

  function analyzeTukantGroup(wlines, idxs, isUrdu, groupLabel) {
    if (idxs.length < 2) return { radeef: "", qafiyas: [], issues: [] };
    var a0 = wlines[idxs[0]] || [], a1 = wlines[idxs[1]] || [];
    var radWords = [], k = 1;
    while (k <= Math.min(a0.length, a1.length) - 1) {
      if (a0[a0.length - k] === a1[a1.length - k]) { radWords.unshift(a0[a0.length - k]); k++; }
      else break;
    }
    var radeefStr = radWords.join(" "), radLen = radWords.length;
    var issues = [], qafiyas = [], anchorQ = "";
    idxs.forEach(function(li, pos) {
      var wl = wlines[li] || [];
      var qWord = "";
      if (radLen > 0) {
        var actualRad = wl.length >= radLen ? wl.slice(wl.length - radLen).join(" ") : wl.join(" ");
        if (actualRad !== radeefStr) {
          issues.push("पंक्ति " + (li + 1) + " में रदीफ़ (पदांत) दोष: अपेक्षित ‘" + radeefStr + "’ के स्थान पर ‘" + (actualRad || "रिक्त") + "’ है — रदीफ़ अक्षरशः समान होनी चाहिए।");
        }
        qWord = wl.length > radLen ? wl[wl.length - radLen - 1] : "";
      } else {
        qWord = wl.length ? wl[wl.length - 1] : "";
      }
      qafiyas.push({ lineNo: li + 1, word: qWord });
      if (pos === 0) anchorQ = qWord;
      else {
        var cmp = compareQafiyaPairV44(anchorQ, qWord, isUrdu);
        if (cmp.status !== "ok" && cmp.status !== "ok_vowel_only") {
          issues.push((groupLabel ? (groupLabel + " — ") : "") + "पंक्ति " + (li + 1) + " (‘" + (qWord || "—") + "’): " + cmp.msg);
        }
      }
    });
    var seenQ = {};
    qafiyas.forEach(function(qObj) {
      if (!qObj.word) return;
      if (seenQ[qObj.word] && seenQ[qObj.word] !== qObj.lineNo) {
        var dm = "पंक्ति " + seenQ[qObj.word] + " व " + qObj.lineNo + " में क़ाफ़िया शब्द ‘" + qObj.word + "’ दोहराया गया है — पुनरावृत्ति से बचें।";
        if (!issues.some(function(x) { return x.indexOf(qObj.word) !== -1 && x.indexOf("पुनरावृत्ति") !== -1; })) issues.push(dm);
      } else seenQ[qObj.word] = qObj.lineNo;
    });
    return { radeef: radeefStr, qafiyas: qafiyas, issues: issues };
  }

  function analyzeTukantFull(lines, targetMode, detectedVidhaName) {
    var wlines = lines.map(cleanTukantWords);
    var n = wlines.length;
    if (n < 2) return { scheme: "एकल पंक्ति (तुकांत जाँच हेतु कम से कम 2 पंक्तियाँ लिखें)", radeef: "—", qafiyas: [], issues: [], isChecked: false };
    var isUrdu = (targetMode === "v_ghazal" || targetMode === "v_qata" || detectedVidhaName === "ग़ज़ल" || detectedVidhaName === "क़ता");
    var scheme = "", allIssues = [], allQafiyas = [], mainRadeef = "";

    if (targetMode === "v_ghazal" || targetMode === "v_geetika_vidha") {
      var gIdxs = [0, 1];
      for (var gi = 3; gi < n; gi += 2) gIdxs.push(gi);
      scheme = (targetMode === "v_ghazal" ? "ग़ज़ल विधान (मतला 1-2 + प्रत्येक शेर का दूसरा मिसरा)" : "गीतिका विधा विधान (मुखड़ा 1-2 + प्रत्येक युग्म की दूसरी पंक्ति)");
      var gr = analyzeTukantGroup(wlines, gIdxs, isUrdu, "");
      mainRadeef = gr.radeef; allQafiyas = gr.qafiyas; allIssues = gr.issues;
    } else if (targetMode === "v_muktak") {
      scheme = "मुक्तक विधान (AABA — पंक्ति 1, 2 व 4 तुकांत; पंक्ति 3 अतुकांत)";
      if (n !== 4) allIssues.push("मुक्तक में ठीक 4 पंक्तियाँ होती हैं (अभी " + n + " पंक्तियाँ हैं)।");
      var mr = analyzeTukantGroup(wlines, n >= 4 ? [0, 1, 3] : [0, 1], false, "");
      mainRadeef = mr.radeef; allQafiyas = mr.qafiyas; allIssues = allIssues.concat(mr.issues);
      if (n === 4 && linesSeemRhyming(wlines[0], wlines[2], false)) allIssues.push("मुक्तक सुझाव: पंक्ति 3 में भी पंक्ति 1 जैसा तुक आ गया है—श्रेष्ठ मुक्तक (AABA) में तीसरी पंक्ति अतुकांत रहती है।");
    } else if (targetMode === "v_qata") {
      scheme = "क़ता विधान (ABCB — पंक्ति 2 व 4 तुकांत)";
      if (n !== 4) allIssues.push("क़ता में ठीक 4 मिसरे (2 शेर) होते हैं।");
      var qr = analyzeTukantGroup(wlines, n >= 4 ? [1, 3] : [0, 1], true, "");
      mainRadeef = qr.radeef; allQafiyas = qr.qafiyas; allIssues = allIssues.concat(qr.issues);
    } else if (targetMode === "m_soratha" && n === 4) {
      scheme = "सोरठा तुकांत (विषम चरण 1 व 3 तुकांत)";
      var sr = analyzeTukantGroup(wlines, [0, 2], false, "");
      mainRadeef = sr.radeef; allQafiyas = sr.qafiyas; allIssues = sr.issues;
    } else if ((targetMode === "m_doha" || targetMode === "m_barvai") && n === 4) {
      scheme = "अर्द्धसम तुकांत (सम चरण 2 व 4 तुकांत)";
      var dr = analyzeTukantGroup(wlines, [1, 3], false, "");
      mainRadeef = dr.radeef; allQafiyas = dr.qafiyas; allIssues = dr.issues;
    } else if (n === 2) {
      scheme = "युग्म / शेर / दोहा-दल तुकांत (पंक्ति 1 व 2)";
      var r2 = analyzeTukantGroup(wlines, [0, 1], isUrdu, "");
      mainRadeef = r2.radeef; allQafiyas = r2.qafiyas; allIssues = r2.issues;
    } else if (n === 4) {
      var r01 = linesSeemRhyming(wlines[0], wlines[1], isUrdu);
      var r03 = linesSeemRhyming(wlines[0], wlines[3], isUrdu);
      var r23 = linesSeemRhyming(wlines[2], wlines[3], isUrdu);
      var r13 = linesSeemRhyming(wlines[1], wlines[3], isUrdu);
      var r02 = linesSeemRhyming(wlines[0], wlines[2], isUrdu);
      if (r01 && r03 && !r02) {
        scheme = "AABA तुक-विधान (मुक्तक / ग़ज़ल-गीतिका आरंभ: पंक्ति 1, 2 व 4)";
        var rA = analyzeTukantGroup(wlines, [0, 1, 3], isUrdu, "");
        mainRadeef = rA.radeef; allQafiyas = rA.qafiyas; allIssues = rA.issues;
      } else if (r01 && r23) {
        scheme = "AABB युग्म तुक-विधान (पंक्ति 1-2 तथा पंक्ति 3-4)";
        var g1 = analyzeTukantGroup(wlines, [0, 1], isUrdu, "युग्म 1");
        var g2 = analyzeTukantGroup(wlines, [2, 3], isUrdu, "युग्म 2");
        mainRadeef = [g1.radeef, g2.radeef].filter(Boolean).join(" / ");
        allQafiyas = g1.qafiyas.concat(g2.qafiyas); allIssues = g1.issues.concat(g2.issues);
      } else if (r13 && !r01) {
        scheme = "ABCB तुक-विधान (क़ता / 4-पंक्ति अर्द्धसम: पंक्ति 2 व 4)";
        var rAb = analyzeTukantGroup(wlines, [1, 3], isUrdu, "");
        mainRadeef = rAb.radeef; allQafiyas = rAb.qafiyas; allIssues = rAb.issues;
      } else if (r02 && r13) {
        scheme = "ABAB एकांतर तुक-विधान (1-3 तथा 2-4)";
        var e1 = analyzeTukantGroup(wlines, [0, 2], isUrdu, "दल 1-3");
        var e2 = analyzeTukantGroup(wlines, [1, 3], isUrdu, "दल 2-4");
        mainRadeef = [e1.radeef, e2.radeef].filter(Boolean).join(" / ");
        allQafiyas = e1.qafiyas.concat(e2.qafiyas); allIssues = e1.issues.concat(e2.issues);
      } else {
        scheme = "चतुष्पदी तुकांत जाँच (पंक्ति 1, 2 व 4)";
        var rDef = analyzeTukantGroup(wlines, [0, 1, 3], isUrdu, "");
        mainRadeef = rDef.radeef; allQafiyas = rDef.qafiyas; allIssues = rDef.issues;
      }
    } else {
      var isPairwise = (n % 2 === 0) && linesSeemRhyming(wlines[2], wlines[3], isUrdu) && !linesSeemRhyming(wlines[0], wlines[3], isUrdu);
      if (isPairwise) {
        scheme = "क्रमिक युग्म तुकांत (AABBCC...)";
        for (var pi = 0; pi < n; pi += 2) {
          var gp = analyzeTukantGroup(wlines, [pi, pi + 1], isUrdu, "युग्म " + ((pi / 2) + 1));
          allQafiyas = allQafiyas.concat(gp.qafiyas); allIssues = allIssues.concat(gp.issues);
          if (!mainRadeef && gp.radeef) mainRadeef = gp.radeef;
        }
      } else {
        var ghIdxs = [0, 1];
        for (var k2 = 3; k2 < n; k2 += 2) ghIdxs.push(k2);
        scheme = "ग़ज़ल / गीतिका युग्म तुकांत (पंक्ति 1, 2, 4, 6...)";
        var rGh = analyzeTukantGroup(wlines, ghIdxs, isUrdu, "");
        mainRadeef = rGh.radeef; allQafiyas = rGh.qafiyas; allIssues = rGh.issues;
      }
    }
    return { scheme: scheme, radeef: mainRadeef || "ग़ैर-मुरद्दफ़ (बिना रदीफ़ / सीधा तुकांत)", qafiyas: allQafiyas, issues: allIssues, isChecked: true };
  }

  /* ---------------- D. ADD CLASSICAL VARNIK PILLARS & VERIFIED EXAMPLES BANK ---------------- */
  var EXTRA_CLASSICAL_VARNIK = [
    {
      id: "v_bhujangprayat_pure", name: "भुजंगप्रयात छंद (शुद्ध वर्णिक • 12 वर्ण)", varnaCount: 12,
      ganaFormula: "यगण × 4 (यमाता × 4)", laghuGuruStr: "ल गा गा • ल गा गा • ल गा गा • ल गा गा",
      pattern12: "122122122122",
      def: "भुजंगप्रयात 12 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसमें चार यगण (१२२ × 4) होते हैं।",
      distinction: "शुद्ध वर्णिक में 12 वर्ण निश्चित होते हैं (11→2 की छूट नहीं); छूट लेने पर यह 'वाचिक भुजंगप्रयात' बन जाता है।",
      example: "नमामीशमीशान निर्वाणरूपं,\nविभुं व्यापकं ब्रह्मवेदस्वरूपम्।",
      poet: "गोस्वामी तुलसीदास (रुद्राष्टकम्)",
      extraExamples: [{ text: "सदा सत्य की साधना प्राण में हो,\nदया प्रेम ही सर्वदा ध्यान में हो।", poet: "मानक हिंदी उदाहरण" }]
    },
    {
      id: "v_sragvini_pure", name: "स्रग्विणी छंद (शुद्ध वर्णिक • 12 वर्ण)", varnaCount: 12,
      ganaFormula: "रगण × 4 (राजभा × 4)", laghuGuruStr: "गा ल गा • गा ल गा • गा ल गा • गा ल गा",
      pattern12: "212212212212",
      def: "स्रग्विणी 12 वर्णों का सम वर्णिक छंद है जिसमें चार रगण (२१२ × 4) आते हैं।",
      distinction: "प्रत्येक चरण में ठीक 12 वर्ण व २१२ की चार आवृत्तियाँ।",
      example: "मातु तूँ ज्ञान दे मान दे दान दे,\nप्रेम दे नेम दे क्षेम दे प्राण दे।",
      poet: "मानक हिंदी उदाहरण",
      extraExamples: [{ text: "नीर में जान है, गीत में तान है,\nप्रेम ही प्राण है, देश की शान है।", poet: "मानक हिंदी स्रग्विणी" }]
    },
    {
      id: "v_vasantatilaka", name: "वसंततिलका छंद (शुद्ध वर्णिक • 14 वर्ण)", varnaCount: 14,
      ganaFormula: "तगण + भगण + जगण + जगण + गा + गा", laghuGuruStr: "गा गा ल • गा ल ल • ल गा ल • ल गा ल • गा गा",
      pattern12: "22121112112122",
      def: "वसंततिलका 14 वर्णों का अत्यंत भव्य व लोकप्रिय सम वर्णिक छंद है (त-भ-ज-ज-गा-गा, 8 व 6 वर्ण पर यति)।",
      distinction: "अंत में दो गुरु (गा गा) तथा आदि में तगण-भगण (२२१ २११)।",
      example: "निन्दन्तु नीतिनिपुणा यदि वा स्तुवन्तु,\nलक्ष्मीः समाविशतु गच्छतु वा यथेष्टम्।\nअद्यैव वा मरणमस्तु युगान्तरे वा,\nन्याय्यात्पथः प्रविचलन्ति पदं न धीराः॥",
      poet: "महाकवि भर्तृहरि (नीतिशतकम्)",
      extraExamples: [{ text: "संताप को विपुल देखत दुःखिता हो,\nधीरे कहें मधुर बैन विनीत राधा॥", poet: "हिंदी वसंततिलका मानक (14 वर्ण)" }]
    },
    {
      id: "v_malini", name: "मालिनी छंद (शुद्ध वर्णिक • 15 वर्ण)", varnaCount: 15,
      ganaFormula: "नगण + नगण + मगण + यगण + यगण (8 + 7 यति)", laghuGuruStr: "ल ल ल • ल ल ल • गा गा गा • ल गा गा • ल गा गा",
      pattern12: "111111222122122",
      def: "मालिनी 15 वर्णों का मधुर सम वर्णिक छंद है—प्रारंभ में लगातार 6 लघु (नगण + नगण), फिर मगण और दो यगण तथा 8 व 7 पर यति।",
      distinction: "आरंभ के 6 लगातार लघु वर्ण (१११ १११) इसकी अचूक पहचान हैं।",
      example: "अतुलितबलधामं हेमशैलाभदेहं,\nदनुजवनकृशानुं ज्ञानिनामग्रगण्यम्।",
      poet: "गोस्वामी तुलसीदास (रामचरितमानस)",
      extraExamples: [{ text: "सकलगुणनिधानं वानराणामधीशं,\nरघुपति प्रियभक्तं वातजातं नमामि।", poet: "गोस्वामी तुलसीदास" }]
    },
    {
      id: "v_panchchamar_pure", name: "पञ्चचामर छंद (शुद्ध वर्णिक • 16 वर्ण)", varnaCount: 16,
      ganaFormula: "जगण + रगण + जगण + रगण + जगण + गा (ल गा × 8)", laghuGuruStr: "ल गा ल गा • ल गा ल गा • ल गा ल गा • ल गा ल गा",
      pattern12: "1212121212121212",
      def: "पञ्चचामर 16 वर्णों का ओजस्वी सम वर्णिक छंद है जिसमें लघु-गुरु (ल गा) की आठ नियमित आवृत्तियाँ होती हैं।",
      distinction: "शिवताण्डव स्तोत्र इसी छंद में रचित है।",
      example: "जटाटवीगलज्जलप्रवाहपावितस्थले,\nगलेऽवलम्ब्य लम्बितां भुजङ्गतुङ्गमालिकाम्।",
      poet: "शिवताण्डव स्तोत्रम्",
      extraExamples: [{ text: "ख़ुशी भरा जहान हो, तने वितान प्रेम का,\nबढ़े उजास सत्य का, असत्य को भगाइए।", poet: "दीपशिखा सागर" }]
    },
    {
      id: "v_shikharini", name: "शिखरिणी छंद (शुद्ध वर्णिक • 17 वर्ण)", varnaCount: 17,
      ganaFormula: "यगण + मगण + नगण + सगण + भगण + ल + गा (6 + 11 यति)", laghuGuruStr: "ल गा गा • गा गा गा • ल ल ल • ल ल गा • गा ल ल • ल गा",
      pattern12: "12222211111221112",
      def: "शिखरिणी 17 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसमें 6 और 11 वर्ण पर यति होती है।",
      distinction: "प्रथम वर्ण लघु के बाद लगातार पाँच गुरु (१२२२२२) इसकी विशेष पहचान है।",
      example: "रसैः रुद्रैश्छिन्ना यमनसभलागः शिखरिणी।",
      poet: "शास्त्रीय लक्षण-श्लोक",
      extraExamples: [{ text: "शिवः शक्त्या युक्तो यदि भवति शक्तः प्रभवितुं,\nन चेदेवं देवो न खलु कुशलः स्पन्दितुमपि।", poet: "आदि शंकराचार्य (सौन्दर्यलहरी)" }]
    },
    {
      id: "v_mandakranta", name: "मन्दाक्रान्ता छंद (शुद्ध वर्णिक • 17 वर्ण)", varnaCount: 17,
      ganaFormula: "मगण + भगण + नगण + तगण + तगण + गा + गा (4 + 6 + 7 यति)", laghuGuruStr: "गा गा गा • गा ल ल • ल ल ल • गा गा ल • गा गा ल • गा गा",
      pattern12: "22221111122122122",
      def: "मन्दाक्रान्ता 17 वर्णों का धीर-गंभीर सम वर्णिक छंद है—महाकवि कालिदास का संपूर्ण 'मेघदूतम्' इसी छंद में है (4, 6 व 7 पर यति)।",
      distinction: "आरंभ में लगातार चार गुरु (२२२२) और फिर पाँच लघु (१११११)।",
      example: "कश्चित्कान्ताविरहगुरुणा स्वाधिकारात्प्रमत्तः,\nशापेनास्तंगमितमहिमा वर्षभोग्येण भर्तुः।",
      poet: "महाकवि कालिदास (मेघदूतम्)",
      extraExamples: [{ text: "तस्मिन्नद्रौ कतिचिदबलाविप्रयुक्तः स कामी,\nनीत्वा मासान् कनकवलयभ्रंशरिक्तप्रकोष्ठः।", poet: "महाकवि कालिदास (मेघदूतम्)" }]
    },
    {
      id: "v_manharan_kavitt", name: "मनहरण कवित्त / घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)", varnaCount: 31,
      ganaFormula: "31 वर्ण • 16 + 15 पर यति • अंतिम वर्ण गुरु (गा)", laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+7 यति • पदांत गुरु (२)",
      pattern12: "",
      def: "मनहरण कवित्त (घनाक्षरी) हिंदी काव्य का सर्वाधिक ओजस्वी मुक्त वर्णिक छंद है। प्रत्येक चरण में ठीक 31 वर्ण (16 व 15 पर यति) तथा अंतिम वर्ण गुरु होता है।",
      distinction: "इसमें गण-क्रम की बाध्यता नहीं होती, केवल 31 वर्ण, 16+15 यति और पदांत गुरु अनिवार्य हैं।",
      example: "साजि चतुरंग सैन अंग में उमंग धारि, सरजा सिवाजी जंग जीतन चलत हैं।\nभूषन भनत नाद बिहद नगारन के, नदी नद मद गैबरन के रलत हैं॥",
      poet: "महाकवि भूषण",
      extraExamples: [{ text: "ऊँचे घोर मन्दर के अन्दर रहन वारी, ऊँचे घोर मन्दर के अन्दर रहाती हैं।\nकन्द मूल भोग करैं कन्द मूल भोग करैं, तीन बेर खातीं ते वे तीन बेर खाती हैं॥", poet: "महाकवि भूषण" }]
    },
    {
      id: "v_vidyunmala", name: "विद्युन्माला छंद (शुद्ध वर्णिक • 8 वर्ण)", varnaCount: 8,
      ganaFormula: "मगण + मगण + गा + गा (4 + 4 यति)", laghuGuruStr: "गा गा गा • गा गा गा • गा गा",
      pattern12: "22222222",
      def: "विद्युन्माला 8 वर्णों का प्रसिद्ध सम वर्णिक छंद है जिसमें सभी आठ वर्ण गुरु (गा) होते हैं और 4-4 वर्ण पर यति होती है।",
      distinction: "सभी आठों वर्ण गुरु (२२२२ २२२२) • समतुल्य उर्दू बह्र: बह्र-ए-मुतदारिक मुसम्मन मक़्तूअ (फ़ेलुन × 4)।",
      example: "आओ प्यारे, गाओ गाना,\nप्यारा न्यारा, मेरा नाना।",
      poet: "शास्त्रीय विद्युन्माला उदाहरण"
    },
    {
      id: "v_champakmala", name: "चम्पकमाला / रुक्मवती छंद (शुद्ध वर्णिक • 10 वर्ण)", varnaCount: 10,
      ganaFormula: "भगण + मगण + सगण + गा (5 + 5 यति)", laghuGuruStr: "गा ल ल • गा गा गा • ल ल गा • गा",
      pattern12: "2112221122",
      def: "चम्पकमाला (रुक्मवती) 10 वर्णों का मधुर सम वर्णिक छंद है—प्रत्येक चरण में भगण, मगण, सगण और एक गुरु तथा 5-5 पर यति होती है।",
      distinction: "10 वर्णों में 5+5 यति व २ ११ २२ २ ११ २२ लय इसकी स्पष्ट पहचान है।",
      example: "सुन्दर शोभा, पावन बेला,\nअम्बर फैला, चाँद अकेला।",
      poet: "शास्त्रीय चम्पकमाला उदाहरण"
    },
    {
      id: "v_rathoddhata", name: "रथोद्धता छंद (शुद्ध वर्णिक • 11 वर्ण)", varnaCount: 11,
      ganaFormula: "रगण + नगण + रगण + ल + गा", laghuGuruStr: "गा ल गा • ल ल ल • गा ल गा • ल गा",
      pattern12: "21211121212",
      def: "रथोद्धता 11 वर्णों का ओजस्वी संस्कृत-हिन्दी सम वर्णिक छंद है—प्रत्येक चरण में रगण, नगण, रगण तथा अंत में लघु-गुरु होते हैं।",
      distinction: "आदि रगण (२१२) के बाद नगण (१११) और फिर रगण (२१२) + १२।",
      example: "रात्परैर्नरलगै रथोद्धता।",
      poet: "शास्त्रीय लक्षण-श्लोक"
    },
    {
      id: "v_swagata", name: "स्वागता छंद (शुद्ध वर्णिक • 11 वर्ण)", varnaCount: 11,
      ganaFormula: "रगण + नगण + भगण + गा + गा", laghuGuruStr: "गा ल गा • ल ल ल • गा ल ल • गा गा",
      pattern12: "21211121122",
      def: "स्वागता 11 वर्णों का ललित सम वर्णिक छंद है—रगण, नगण, भगण और अंत में दो गुरु (गा गा)।",
      distinction: "रथोद्धता से अंतर केवल 9वें व 10वें वर्ण में है (स्वागता का अंत २११२२ होता है)।",
      example: "स्वागतेति रनभाद्गुरुयुग्मम्।",
      poet: "शास्त्रीय लक्षण-श्लोक"
    },
    {
      id: "v_shalini", name: "शालिनी छंद (शुद्ध वर्णिक • 11 वर्ण)", varnaCount: 11,
      ganaFormula: "मगण + तगण + तगण + गा + गा (4 + 7 यति)", laghuGuruStr: "गा गा गा • गा गा ल • गा गा ल • गा गा",
      pattern12: "22222122122",
      def: "शालिनी 11 वर्णों का अत्यंत गरिमामय सम वर्णिक छंद है—प्रारंभ में पाँच गुरु (मगण + तगण), फिर तगण और दो गुरु तथा 4 व 7 वर्ण पर यति होती है।",
      distinction: "आरंभ के लगातार 5 गुरु वर्ण (२२२२२) और 4+7 यति इसकी अचूक पहचान हैं।",
      example: "मात्तौ गौ चेच्छालिनी वेदलोकैः।",
      poet: "शास्त्रीय लक्षण-श्लोक"
    },
    {
      id: "v_tamaras", name: "तामरस छंद (शुद्ध वर्णिक • 12 वर्ण)", varnaCount: 12,
      ganaFormula: "नगण + जगण + जगण + यगण", laghuGuruStr: "ल ल ल • ल गा ल • ल गा ल • ल गा गा",
      pattern12: "111121121122",
      def: "तामरस 12 वर्णों का कोमल सम वर्णिक छंद है—नगण, दो जगण और अंत में यगण।",
      distinction: "आरंभ में चार लघु वर्ण (११११) और अंत में यगण (१२२)।",
      example: "इह वद तामरसं नजजाद्यः।",
      poet: "शास्त्रीय लक्षण-श्लोक"
    },
    {
      id: "v_praharsini", name: "प्रहर्षिणी छंद (शुद्ध वर्णिक • 13 वर्ण)", varnaCount: 13,
      ganaFormula: "मगण + नगण + जगण + रगण + गा (3 + 10 यति)", laghuGuruStr: "गा गा गा • ल ल ल • ल गा ल • गा ल गा • गा",
      pattern12: "2221111212122",
      def: "प्रहर्षिणी 13 वर्णों का प्रफुल्ल सम वर्णिक छंद है—मगण, नगण, जगण, रगण और अंत में गुरु तथा 3 व 10 पर यति होती है।",
      distinction: "प्रथम तीन गुरु (२२२) पर यति और उसके तुरंत बाद चार लघु (११११)।",
      example: "म्नाौ ज्रौ गस्त्रिदशयतिः प्रहर्षिणीयम्।",
      poet: "शास्त्रीय लक्षण-श्लोक"
    },
    {
      id: "v_ruchira", name: "रुचिरा छंद (शुद्ध वर्णिक • 13 वर्ण)", varnaCount: 13,
      ganaFormula: "जगण + भगण + सगण + जगण + गा (4 + 9 यति)", laghuGuruStr: "ल गा ल • गा ल ल • ल ल गा • ल गा ल • गा",
      pattern12: "1212111121212",
      def: "रुचिरा 13 वर्णों का चपल-सुन्दर सम वर्णिक छंद है—जगण, भगण, सगण, जगण और गुरु तथा 4 व 9 वर्ण पर यति होती है।",
      distinction: "प्रहर्षिणी से भिन्न, इसका आरंभ जगण (१२१) से होता है और मध्य में चार लघु आते हैं।",
      example: "जभौ सजौ गिति रुचिरा चतुर्ग्रहैः।",
      poet: "शास्त्रीय लक्षण-श्लोक"
    },
    {
      id: "v_kirit_savaiya", name: "किरीट सवैया (शुद्ध वर्णिक • 24 वर्ण)", varnaCount: 24,
      ganaFormula: "भगण × 8 (भानस × 8 = 24 वर्ण)", laghuGuruStr: "गा ल ल × 8 (२११ × 8)",
      pattern12: "211211211211211211211211",
      def: "किरीट सवैया 24 वर्णों का अत्यंत प्रसिद्ध सवैया भेद है जिसमें आठों गण भगण (२११) होते हैं।",
      distinction: "मत्तगयन्द (7 भगण + 2 गुरु = 23 वर्ण) के स्थान पर इसमें पूरे 8 भगण (24 वर्ण) होते हैं।",
      example: "कानन दै अँगुरी रहिबो जबही मुरली धुनि मंद बजैहै।",
      poet: "किरीट सवैया मानक विधान"
    },
    {
      id: "v_durmil_savaiya", name: "दुर्मिल सवैया (शुद्ध वर्णिक • 24 वर्ण)", varnaCount: 24,
      ganaFormula: "सगण × 8 (सलगा × 8 = 24 वर्ण)", laghuGuruStr: "ल ल गा × 8 (११२ × 8)",
      pattern12: "112112112112112112112112",
      def: "दुर्मिल सवैया 24 वर्णों का अत्यंत गेय सवैया भेद है जिसमें आठों गण सगण (११२) होते हैं।",
      distinction: "पुर तें निकसी रघुबीर बधू — गोस्वामी तुलसीदास का कालजयी दुर्मिल सवैया।",
      example: "पुर तें निकसी रघुबीर बधू, धरि धीर दए मग में डग द्वै।\nझलकी भरि भाल कनी जल की, पुट सूखि गए मधुराधर वै॥",
      poet: "गोस्वामी तुलसीदास (कवितावली)"
    },
    {
      id: "v_arbind_savaiya", name: "अरविन्द / लवंगलता सवैया (शुद्ध वर्णिक • 25 वर्ण)", varnaCount: 25,
      ganaFormula: "भगण × 8 + ल (25 वर्ण)", laghuGuruStr: "गा ल ल × 8 + ल",
      pattern12: "2112112112112112112112111",
      def: "अरविन्द सवैया 25 वर्णों का सवैया भेद है जिसमें 8 भगण (२११) के बाद एक लघु वर्ण (ल) आता है।",
      distinction: "किरीट सवैया (24 वर्ण) के अंत में एक लघु वर्ण जुड़ने से 25 वर्ण का अरविन्द सवैया बनता है।",
      example: "कानन पावन जीवन मोहन सावन कोमल नूतन सुन्दरहि,\nगावत नाचत खेलत डोलत बोलत शीतल कोमल मानसहि।",
      poet: "शास्त्रीय सवैया विधान"
    }
  ];

  if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) {
    EXTRA_CLASSICAL_VARNIK.forEach(function(item) {
      if (!window.VARNIK_CHHAND_CATALOG.some(function(x) { return x.id === item.id; })) {
        window.VARNIK_CHHAND_CATALOG.unshift(item);
      }
    });
  }

  /* ---------------- E. UNIVERSAL MAAPNI & URDU BAHAR REGISTRY WITH VERIFIED EXAMPLES ---------------- */
  var UNIVERSAL_MAAPNI_METERS = [
    // ===== आचार्य ओम नीरव प्रमाणित 17 मापनीयुक्त मात्रिक छंद (14 से 28 मात्रा) =====
    { id: "m_madhumalati", hindiName: "मधुमालती छंद (मापनी-युक्त मात्रिक • 14 मात्रा)", urduName: "बह्र-ए-रजज़ मुरब्बा सालिम", arkan: "गागालगा × 2 • मुस्तफ़इलुन × 2", pattern: "22122212", display: "२२१२  २२१२", groups: [4,4], matra: 14, isCore17: true,
      rule: "प्रत्येक चरण में 14 मात्राएँ; अंत में 212 वाचिक भार तथा 5वीं व 12वीं मात्रा पर लघु (1) अनिवार्य।",
      primaryEx: { text: "होंगे सफल, धीरज धरो,\nकुछ हम करें, कुछ तुम करो।\nसंताप में, अब मत जलो,\nकुछ हम चलें, कुछ तुम चलो।", poet: "आचार्य ओम नीरव" },
      extraEx: [{ text: "माँ-बाप की सेवा करो,\nइस फ़र्ज़ से तुम मत डरो।", poet: "साधना प्रधान" }]
    },
    { id: "m_vijat", hindiName: "विजात छंद (मापनी-युक्त मात्रिक • 14 मात्रा)", urduName: "बह्र-ए-हज़ज मुरब्बा सालिम", arkan: "लगागागा × 2 • मुफ़ाईलुन × 2", pattern: "12221222", display: "१२२२  १२२२", groups: [4,4], matra: 14, isCore17: true,
      rule: "प्रत्येक चरण में 14 मात्राएँ; अंत में 222 वाचिक भार तथा 1ली व 8वीं मात्रा पर लघु (1) अनिवार्य।",
      primaryEx: { text: "तुम्हारे नाम की माला,\nतुम्हारे नाम की हाला।\nहुआ जीवन तुम्हारा है,\nतुम्हारा ही सहारा है।", poet: "आचार्य ओम नीरव" },
      extraEx: [{ text: "क़लम वह ही अमर होगी,\nकहन जिसकी प्रखर होगी।", poet: "साधना प्रधान" }]
    },
    { id: "m_manoram", hindiName: "मनोरम छंद (मापनी-युक्त मात्रिक • 14 मात्रा)", urduName: "बह्र-ए-रमल मुरब्बा सालिम", arkan: "गालगागा × 2 • फ़ाइलातुन × 2", pattern: "21222122", display: "२१२२  २१२२", groups: [4,4], matra: 14, isCore17: true,
      rule: "प्रत्येक चरण में 14 मात्राएँ; आदि में 2, अंत में 211 या 122 तथा 3री व 10वीं मात्रा पर लघु (1) अनिवार्य।",
      primaryEx: { text: "उलझनें पूजालयों में,\nशांति है शौचालयों में।\nशान्ति के इस धाम आयें,\nउलझनों से मुक्ति पायें।", poet: "आचार्य ओम नीरव" },
      extraEx: [{ text: "मैं चलो सपने सजा दूँ,\nतुम कहो तो गीत गा दूँ।", poet: "मनन सिंह" }]
    },
    { id: "m_shakti", hindiName: "शक्ति छंद (मापनी-युक्त मात्रिक • 18 मात्रा)", urduName: "बह्र-ए-मुतक़ारिब मुसम्मन मक़्सूर", arkan: "लगागा × 3 + लगा • फ़ऊलुन × 3 + फ़अल", pattern: "12212212212", display: "१२२  १२२  १२२  १२", groups: [3,3,3,2], matra: 18, isCore17: true,
      rule: "18 मात्राओं के चार चरण; अंत में वाचिक भार 12 तथा 1, 6, 11 व 16वीं मात्रा पर लघु (1) अनिवार्य।",
      primaryEx: { text: "चलाचल चलाचल अकेले निडर,\nचलेंगे हजारों, चलेगा जिधर।\nदया-प्रेम की ज्योति उर में जला,\nटलेगी स्वयं पंथ की हर बला।", poet: "मानक शक्ति छंद उदाहरण" },
      extraEx: [{ text: "न जी भर के देखा न कुछ बात की,\nबड़ी आरज़ू थी मुलाक़ात की।", poet: "बशीर बद्र (समतुल्य उर्दू बह्र)" }]
    },
    { id: "m_anandvardhak_maapni", hindiName: "पीयूष वर्ष / आनंद वर्धक छंद (मापनी-युक्त मात्रिक • 19 मात्रा)", urduName: "बह्र-ए-रमल मुसद्दस महज़ूफ़", arkan: "गालगागा × 2 + गालगा • फ़ाइलातुन × 2 + फ़ाइलुन", pattern: "21222122212", display: "२१२२  २१२२  २१२", groups: [4,4,3], matra: 19, isCore17: true,
      rule: "10+9 = 19 मात्राओं के चार चरण; अंत में 12 तथा 3, 10 व 17वीं मात्रा पर लघु (1) अनिवार्य। यदि यति अनिवार्य न हो और अंत में 2 = 11 की छूट हो तो यही ‘आनंदवर्धक’ कहलाता है।",
      primaryEx: { text: "लोग कैसे, गन्दगी फैला रहे,\nनालियों में छोड़ जो मैला रहे।\nनालियों पर शौच जिनके शिशु करें,\nरोग से मारें सभी को खुद मरें।", poet: "आचार्य ओम नीरव" },
      extraEx: [{ text: "फ़िक्र का नामो-निशाँ तक था नहीं,\nक्या मज़े थे माँ तुम्हारी गोद में।", poet: "मानक ग़ज़ल उदाहरण" }]
    },
    { id: "m_sumeru", hindiName: "सुमेरु छंद (मापनी-युक्त मात्रिक • 19 मात्रा)", urduName: "बह्र-ए-हज़ज मुसद्दस महज़ूफ़", arkan: "लगागागा × 2 + लगागा • मुफ़ाईलुन × 2 + फ़ऊलुन", pattern: "12221222122", display: "१२२२  १२२२  १२२", groups: [4,4,3], matra: 19, isCore17: true,
      rule: "12+7 या 10+9 = 19 मात्राएँ; आदि में लघु (1), अंत में 221, 212, 121, 222 वर्जित तथा 1, 8, 15वीं मात्रा लघु (1) अनिवार्य।",
      primaryEx: { text: "लहै रवि लोक सोभा, यह सुमेरू,\nकहूँ अवतार पर, ग्रह केर फेरू।\nसदा जम फंद सों’, रही हौं अभीता,\nभजौ जो मीत हिय सों, राम सीता।", poet: "शास्त्रीय सुमेरु छंद उदाहरण" },
      extraEx: [{ text: "तसब्बर राम का शामो शहर हो,\nखयाले जानकी नक़्शे जिगर है।", poet: "सुमेरु युग्म उदाहरण" }, { text: "हवा के साथ उड़ कर भी मिला क्या,\nकिसी तिनके से आलम सर हुआ क्या।", poet: "मानक उर्दू बह्र उदाहरण" }]
    },
    { id: "m_sagun", hindiName: "सगुण छंद (मापनी-युक्त मात्रिक • 19 मात्रा)", urduName: "बह्र-ए-मुतक़ारिब मुसम्मन मक़्बूज़ (फ़ऊलुन × 3 + फ़ऊल)", arkan: "लगागा × 3 + लगाल • फ़ऊलुन × 3 + फ़ऊल", pattern: "122122122121", display: "१२२  १२२  १२२  १२१", groups: [3,3,3,3], matra: 19, isCore17: true,
      rule: "प्रत्येक चरण में 19 मात्राएँ; आदि में 1, अंत में 121 तथा 1, 6, 11, 16 व 19वीं मात्रा लघु (1) अनिवार्य।",
      primaryEx: { text: "सगुण पञ्च चारौ जुगन वन्दनीय,\nअहो मीत, प्यारे भजौ मातु सीय।\nलहौ आदि माता चरण जो ललाम,\nसुखी हो मिलै अंत में राम धाम।", poet: "शास्त्रीय सगुण छंद उदाहरण" },
      extraEx: [{ text: "भजौ राम प्यारे सदा प्रेम धार,\nकरो सत्य सेवा मिले सुख अपार।", poet: "मानक अभ्यास उदाहरण" }]
    },
    { id: "m_shastra", hindiName: "शास्त्र छंद (मापनी-युक्त मात्रिक • 20 मात्रा)", urduName: "मुफ़ाईलुन × 2 + मुफ़ाईलु", arkan: "लगागागा × 2 + लगागाल • मुफ़ाईलुन × 2 + मुफ़ाईलु", pattern: "122212221221", display: "१२२२  १२२२  १२२१", groups: [4,4,4], matra: 20, isCore17: true,
      rule: "प्रत्येक चरण में 20 मात्राएँ; अंत में 21 तथा 1, 8, 15 व 20वीं मात्राएँ लघु (1) अनिवार्य।",
      primaryEx: { text: "मुनीके लोक लहिये शास्त्र आनंद,\nसदा चित लाय भजिये नन्द के नन्द।\nसुलभ है मार प्यारे ना लगै दाम,\nकहौ नित कृष्ण राधा और बलराम।", poet: "शास्त्रीय शास्त्र छंद उदाहरण" },
      extraEx: [{ text: "सुखद जीवन बनै नित सत्य के संग,\nहृदय में जागता शुभ प्रेम का रंग।", poet: "मानक अभ्यास उदाहरण" }]
    },
    { id: "m_sindhu", hindiName: "सिन्धु छंद (मापनी-युक्त मात्रिक • 21 मात्रा)", urduName: "बह्र-ए-हज़ज मुसद्दस सालिम", arkan: "लगागागा × 3 • मुफ़ाईलुन × 3", pattern: "122212221222", display: "१२२२  १२२२  १२२२", groups: [4,4,4], matra: 21, isCore17: true,
      rule: "प्रत्येक चरण में 21 मात्राएँ तथा 1, 8 व 15वीं मात्रा पर लघु (1) अनिवार्य।",
      primaryEx: { text: "लखौ त्रय लोक महिमा सिन्धु की भारी,\nतऊ पुनि गर्व के कारण भयो खारी।\nलहे प्रभुता सदा जो शील को धारै,\nदया हरि सों तरै कुल आपनो तारै।", poet: "शास्त्रीय सिन्धु छंद उदाहरण" },
      extraEx: [{ text: "पुरानी जब कहानी याद आती है,\nकिसी की याद आकर दिल दुखाती है।", poet: "सुनील त्रिपाठी" }, { text: "हवाओं ने सुनाया है नया क़िस्सा,\nबहारों ने सजाया है नया रस्ता।", poet: "मानक हज़ज मुसद्दस सालिम उदाहरण" }]
    },
    { id: "m_bihari", hindiName: "बिहारी छंद (मापनी-युक्त मात्रिक • 22 मात्रा • 14+8 यति)", urduName: "बह्र-ए-हज़ज मुसम्मन अख़रब मक्फ़ूफ़ महज़ूफ़", arkan: "गागाल लगागाल लगागाल लगागा • मफ़ऊलु मुफ़ाईलु मुफ़ाईलु फ़ऊलुन", pattern: "22112211221122", display: "२२१  १२२१  १२२१  १२२", groups: [3,4,4,3], matra: 22, isCore17: true,
      rule: "प्रत्येक चरण में 14+8 = 22 मात्राएँ; 14 व 8 पर यति तथा 5, 6, 11, 12, 17, 18वीं मात्रा लघु (1) अनिवार्य।",
      primaryEx: { text: "लाचार बड़ा आज पड़ा हाथ बढ़ाओ,\nहे श्याम फँसी नाव इसे पार लगाओ।\nकोई न पिता मात सखा बन्धु न वामा,\nहे श्याम दयाधाम खड़ा द्वार सुदामा।", poet: "शास्त्रीय बिहारी छंद उदाहरण" },
      extraEx: [{ text: "बाज़ीचा-ए-अत्फ़ाल है दुनिया मिरे आगे,\nहोता है शब-ओ-रोज़ तमाशा मिरे आगे।", poet: "मिर्ज़ा ग़ालिब (समतुल्य उर्दू बह्र)" }]
    },
    { id: "m_digpal", hindiName: "दिगपाल / मृदुगति छंद (मापनी-युक्त मात्रिक • 24 मात्रा • 12+12 यति)", urduName: "बह्र-ए-मुज़ारे मुसम्मन मक्फ़ूफ़ मुख़न्नक़ मक़्सूर", arkan: "(गागाल गालगागा) × 2 • (मफ़ऊलु फ़ाइलातुन) × 2", pattern: "22121222212122", display: "२२१  २१२२  २२१  २१२२", groups: [3,4,3,4], matra: 24, isCore17: true,
      rule: "प्रत्येक चरण में 24 मात्राएँ; 12, 12 पर यति; आदि में समकल तथा 5, 8, 17 व 20वीं मात्रा अनिवार्यतः लघु (1)।",
      primaryEx: { text: "सविता विराज दोई, दिक्पाल छन्द सोई।\nसो बुद्धि मंत प्राणी, जो राम शरण होई॥\nरे मान बात मेरी, मायाहि त्यागि दीजै।\nसब काम छाँड़ि मीता, इक राम नाम लीजै॥", poet: "शास्त्रीय दिगपाल छंद उदाहरण" },
      extraEx: [{ text: "सारे जहाँ से अच्छा हिन्दोसिताँ हमारा,\nहम बुलबुलें हैं इसकी यह गुलसिताँ हमारा।", poet: "अल्लामा इक़बाल (समतुल्य उर्दू बह्र)" }]
    },
    { id: "m_saras", hindiName: "सारस छंद (मापनी-युक्त मात्रिक • 24 मात्रा • 12+12 यति)", urduName: "फ़ाइलतुन × 4 / मुफ़्तअलुन × 4", arkan: "गाललगा × 4 • फ़ाइलतुन × 4 / मुफ़्तअलुन × 4", pattern: "2112211221122112", display: "२११२  २११२  २११२  २११२", groups: [4,4,4,4], matra: 24, isCore17: true,
      rule: "प्रत्येक चरण में 24 मात्राएँ; 12, 12 पर यति; आदि में विषम कल तथा 3, 4, 9, 10, 15, 16, 21 व 22वीं मात्राएँ अनिवार्यतः लघु (1)।",
      primaryEx: { text: "भानु कला राशि कला, गादि भला सारस है।\nराम भजत ताप भजत, शांत लहत मानस है॥\nशोक हरण पद्म चरण, होय शरण भक्ति सजौ।\nराम भजौ राम भजौ, राम भजौ राम भजौ॥", poet: "शास्त्रीय सारस छंद उदाहरण" },
      extraEx: [{ text: "काव्य रचें मीत सरस शिल्प सधा भाव भरा,\nधार लिये बात कहें मर्म भरा व्यंग्य खरा।", poet: "आधुनिक सारस उदाहरण" }]
    },
    { id: "m_gitika", hindiName: "गीतिका छंद (मापनी-युक्त मात्रिक • 26 मात्रा • 14+12 यति)", urduName: "बह्र-ए-रमल मुसम्मन महज़ूफ़", arkan: "गालगागा × 3 + गालगा • फ़ाइलातुन × 3 + फ़ाइलुन", pattern: "212221222122212", display: "२१२२  २१२२  २१२२  २१२", groups: [4,4,4,3], matra: 26, isCore17: true,
      rule: "26 मात्राओं का मात्रिक छंद; 14, 12 या 12, 14 पर यति तथा 3, 10, 17 व 24वीं मात्राएँ अनिवार्यतः लघु (1) — ‘गीतिका विधा’ से भिन्न।",
      primaryEx: { text: "रत्न रवि कल धारि कइ लग, अंत रचिये गीतिका।\nक्यों बिसारे श्याम सुन्दर, यह धरी अनरीति का॥\nपाय के नर जन्म प्यारे, कृष्ण के गुण गाइये।\nपाद पंकज हीय में धरि, जन्म को फल पाइये॥", poet: "शास्त्रीय गीतिका छंद उदाहरण" },
      extraEx: [
        { text: "हे प्रभो आनंददाता ज्ञान हमको दीजिए,\nशीघ्र सारे दुर्गुणों को दूर हमसे कीजिए।", poet: "पं. रामनरेश त्रिपाठी" },
        { text: "हो गई है पीर पर्वत-सी पिघलनी चाहिए,\nइस हिमालय से कोई गंगा निकलनी चाहिए।", poet: "दुष्यंत कुमार (समतुल्य ग़ज़ल)" }
      ]
    },
    { id: "m_geeta", hindiName: "गीता छंद (मापनी-युक्त मात्रिक • 26 मात्रा • 14+12 यति)", urduName: "मुस्तफ़इलुन × 3 + मफ़ऊलु", arkan: "गागालगा × 3 + गागाल • मुस्तफ़इलुन × 3 + मफ़ऊलु", pattern: "221222122212221", display: "२२१२  २२१२  २२१२  २२१", groups: [4,4,4,3], matra: 26, isCore17: true,
      rule: "प्रत्येक चरण में 26 मात्राएँ; 14, 12 पर यति; आदि में समकल, अंत में 21 तथा 5, 12, 19 व 26वीं मात्राएँ अनिवार्यतः लघु (1)।",
      primaryEx: { text: "कृष्णारजुन गीता भुवन, रवि सम प्रकट सानंद।\nजाके सुने नर पावहीं, संतत अमित आनंद।\nदुहुं लोक में कल्याण कर, यह मेट भव को शूल।\nतातें कहौं प्यारे कवौं, उपदेश हरि ना भूल॥", poet: "शास्त्रीय गीता छंद उदाहरण" },
      extraEx: [{ text: "मंगल करन शुभ ज्ञानमय, निज सत्य पथ को धार,\nमन के तिमिर को दूर कर, जीवन बना साकार।", poet: "मानक अभ्यास उदाहरण" }]
    },
    { id: "m_shuddh_geeta", hindiName: "शुद्ध गीता छंद (मापनी-युक्त मात्रिक • 27 मात्रा • 14+13 यति)", urduName: "फ़ाइलातुन × 3 + फ़ाइलात", arkan: "गालगागा × 3 + गालगाल • फ़ाइलातुन × 3 + फ़ाइलात", pattern: "2122212221222121", display: "२१२२  २१२२  २१२२  २१२१", groups: [4,4,4,4], matra: 27, isCore17: true,
      rule: "प्रत्येक चरण में 27 मात्राएँ; 14, 13 पर यति; आदि में 21 तथा 3, 10, 17, 24 व 27वीं मात्राएँ लघु (1) अनिवार्य।",
      primaryEx: { text: "मत्त चौदा और तेरा, शुद्ध गीता ग्वाल धार।\nध्याय श्री राधा रमण को, जन्म अपनों ले सुधार॥\nपाय के नर देह प्यारे, व्यर्थ माया में न भूल।\nहो रहो शरणै हरी के, तौ मिटै भव जन्म शूल॥", poet: "शास्त्रीय शुद्ध गीता उदाहरण" },
      extraEx: [{ text: "राम जी का नाम प्यारा, गीत गाते ध्यान धार,\nसत्य सेवा प्रेम वाणी, नित्य गाते प्राण तार।", poet: "मानक शुद्ध गीता उदाहरण" }]
    },
    { id: "m_vachik_munishekhar", hindiName: "हरिगीतिका (मुतफ़ाइलुन × 4) / वाचिक मुनिशेखर (28 मात्रा • 16+12 यति)", urduName: "बह्र-ए-कामिल मुसम्मन सालिम", arkan: "ललगालगा × 4 • मुतफ़ाइलुन × 4", pattern: "11212112121121211212", display: "११२१२  ११२१२  ११२१२  ११२१२", groups: [5,5,5,5], matra: 28, isCore17: true,
      rule: "11212 (मुतफ़ाइलुन) की चार आवृत्तियों से शुद्ध हरिगीतिका बनती है (28 मात्रा, 16+12 यति; 5, 12, 19, 26वीं मात्रा लघु)।",
      primaryEx: { text: "जब नव्यता तज सभ्यता भरने लगी अँगड़ाइयाँ,\nतम ओढ़नी कर ओट तब हिलने लगीं परछाइयाँ।", poet: "मानक हरिगीतिका उदाहरण" },
      extraEx: [{ text: "ये चमन ही अपना वुजूद है इसे छोड़ने की भी सोच मत,\nनहीं तो बताएँगे कल को क्या यहाँ गुल न थे कि महक न थी।", poet: "बह्र-ए-कामिल उदाहरण" }]
    },
    { id: "m_shrigitika", hindiName: "हरिगीतिका / श्रीगीतिका / मिश्रितगीतिका (मापनी-युक्त • 28 मात्रा • 16+12 यति)", urduName: "बह्र-ए-रजज़ मुसम्मन सालिम", arkan: "गागालगा × 4 • मुस्तफ़इलुन × 4 (या ११२१२ संग मिश्रित)", pattern: "2212221222122212", display: "२२१२  २२१२  २२१२  २२१२", groups: [4,4,4,4], matra: 28, isCore17: true,
      rule: "28 मात्रा, 16+12 यति; क्रम 2+3+4+3+4+3+4+3+2; चौकल 4 में जगण (121) वर्जित; 5, 12, 19, 26वीं मात्रा लघु। 11212×4 = हरिगीतिका, 2212×4 = श्रीगीतिका तथा दोनों का स्वैच्छिक मिश्रण = मिश्रितगीतिका।",
      primaryEx: { text: "ये दारिका परिचारिका, करि, पालिबी करुणामयी।\nअपराध क्षमियो बोलि पठये, बहुत हौं ढीठी दयी॥\nपुनि भानु कुल भूषण सकल, सन मान विधि समधी किये।\nकहि जात नहिं विनती परस्पर, प्रेम परिपूरण हिये॥", poet: "गोस्वामी तुलसीदास" },
      extraEx: [{ text: "आकर सवेरे बाग़ को मेरे सजातीं तितलियाँ,\nचारों तरफ़ उड़ती हुई मन को लुभातीं तितलियाँ।", poet: "बसंत शर्मा" }]
    },
    { id: "m_vidhata", hindiName: "विधाता छंद (मापनी-युक्त मात्रिक • 28 मात्रा • 14+14 यति)", urduName: "बह्र-ए-हज़ज मुसम्मन सालिम", arkan: "लगागागा × 4 • मुफ़ाईलुन × 4", pattern: "1222122212221222", display: "१२२२  १२२२  १२२२  १२२२", groups: [4,4,4,4], matra: 28, isCore17: true,
      rule: "प्रत्येक चरण में 28 मात्राएँ; 14, 14 मात्रा पर यति तथा 1, 8, 15 व 22वीं मात्राएँ लघु (1) अनिवार्य।",
      primaryEx: { text: "ग़ज़ल हो या भजन कीर्तन, सभी में प्राण भर देता,\nअमर लय ताल से गुंजित, समूची सृष्टि कर देता।\nभले हो छंद या सृष्टा, बड़ा प्यारा ‘विधाता’ है,\nसुहानी कल्पना जैसी, धरा सुन्दर सजाता है।", poet: "आचार्य ओम नीरव" },
      extraEx: [
        { text: "बहारों फूल बरसाओ मिरा महबूब आया है,\nहवाओ रागिनी गाओ मिरा महबूब आया है।", poet: "हसरत जयपुरी" },
        { text: "हज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले,\nबहुत निकले मिरे अरमान लेकिन फिर भी कम निकले।", poet: "मिर्ज़ा ग़ालिब" }
      ]
    },
    // ===== अन्य वाचिक एवं दीर्घ मापनी-युक्त छंद =====
    { id: "m_dwividhata", hindiName: "द्विविधाता छंद (मापनी-युक्त • 56 मात्रा)", urduName: "बह्र-ए-हज़ज मुसम्मन मुज़ाइफ़", arkan: "मफ़ाईलुन × 8 / लगागागा × 8", pattern: "12221222122212221222122212221222", display: "१२२२ × 8", groups: [4,4,4,4,4,4,4,4], matra: 56, rule: "आठ बार १२२२ (56 मात्राएँ)।",
      primaryEx: { text: "न जाने क्यों निठुर-सा रुष्ट रहता हूँ बहारों से, बहारें हैं बड़ी सहमी बिचारी तुम नहीं हो प्रिय!\nधुआँ है राख है केवल न गंधाक्षत न रोली है, चली ऋतुराज की आती सवारी तुम नहीं हो प्रिय!", poet: "मानक द्विविधाता उदाहरण" },
      extraEx: [{ text: "बहारों फूल बरसाओ मिरा महबूब आया है, हवाओ रागिनी गाओ मिरा महबूब आया है।", poet: "द्विगुण विधाता अभ्यास" }]
    },
    { id: "m_dwimanoram", hindiName: "द्विमनोरम / माधव मालती छंद (मापनी-युक्त • 28 मात्रा)", urduName: "बह्र-ए-रमल मुसम्मन सालिम", arkan: "फ़ाइलातुन × 4 / गालगागा × 4", pattern: "2122212221222122", display: "२१२२  २१२२  २१२२  २१२२", groups: [4,4,4,4], matra: 28, rule: "चार बार २१२२ (28 मात्राएँ)।",
      primaryEx: { text: "दान लेना तुम कभी मत दान देना तुम हमेशा,\nमान लेना तुम कभी मत मान देना तुम हमेशा।", poet: "दिनेश कुशभुवनपुरी" },
      extraEx: [{ text: "कल अचानक नींद जो टूटी तो’ मैं क्या देखता हूँ,\nरात की शह पर कई तारे शरारत कर रहे हैं।", poet: "मानक ग़ज़ल उदाहरण" }]
    },
    { id: "m_sardd_manoram", hindiName: "सार्द्ध मनोरम / लौकिक छंद (मापनी-युक्त • 21 मात्रा)", urduName: "बह्र-ए-रमल मुसद्दस सालिम", arkan: "फ़ाइलातुन × 3 / गालगागा × 3", pattern: "212221222122", display: "२१२२  २१२२  २१२२", groups: [4,4,4], matra: 21, rule: "तीन बार २१२२ (21 मात्राएँ)।",
      primaryEx: { text: "ये’ अँधेरे ढूँढ ही लेते हैं मुझ को,\nइन की’ आँखों में ग़ज़ब की रौशनी है।", poet: "मानक ग़ज़ल उदाहरण" },
      extraEx: [{ text: "दर्द से रिश्ता हुआ अपना पुराना,\nक्या बिगाड़ेगा हमारा ये ज़माना।", poet: "प्रदीप कश्यप" }]
    },
    { id: "m_sardd_madhumalati", hindiName: "सार्द्ध मधुमालती छंद (मापनी-युक्त • 21 मात्रा)", urduName: "बह्र-ए-रजज़ मुसद्दस सालिम", arkan: "मुस्तफ़इलुन × 3 / गागालगा × 3", pattern: "221222122212", display: "२२१२  २२१२  २२१२", groups: [4,4,4], matra: 21, rule: "तीन बार २२१२ (21 मात्राएँ)।",
      primaryEx: { text: "भगवान के घर न्याय में क्यों देर है,\nजन्मांतरण का न्याय भी अंधेर है।", poet: "मानक शिल्प उदाहरण" },
      extraEx: [{ text: "मैं वह नदी हूँ थम गया जिस का सफ़र,\nसागर बिना सूनी रही मेरी डगर।", poet: "मानक उदाहरण" }]
    },
    { id: "m_vachik_sragvini", hindiName: "वाचिक स्रग्विणी छंद (मापनी-युक्त • 20 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुसम्मन सालिम", arkan: "फ़ाइलुन × 4 / राजभा × 4", pattern: "212212212212", display: "२१२  २१२  २१२  २१२", groups: [3,3,3,3], matra: 20, rule: "चार बार २१२ (20 मात्राएँ)।",
      primaryEx: { text: "बात फिर से वही क्यों सुनाने लगे,\nभूलने में जिसे थे ज़माने लगे।", poet: "बृजेश सिंह" },
      extraEx: [{ text: "अब उजालों में भी सूझता कुछ नहीं,\nआप रुख़सत हुए छिन गयी रौशनी।", poet: "मानक ग़ज़ल उदाहरण" }]
    },
    { id: "m_vachik_mahalakshmi", hindiName: "वाचिक महालक्ष्मी छंद (मापनी-युक्त • 15 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुसद्दस सालिम", arkan: "फ़ाइलुन × 3 / राजभा × 3", pattern: "212212212", display: "२१२  २१२  २१२", groups: [3,3,3], matra: 15, rule: "तीन बार २१२ (15 मात्राएँ)।",
      primaryEx: { text: "ज़िंदगी की न टूटे लड़ी,\nप्यार कर ले घड़ी दो घड़ी।", poet: "संतोषानंद" },
      extraEx: [{ text: "धूप में छाँव बनकर रहो,\nप्रेम की बात सबसे कहो।", poet: "मानक उदाहरण" }]
    },
    { id: "m_vachik_vimoha", hindiName: "वाचिक विमोहा छंद (मापनी-युक्त • 10 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुरब्बा सालिम", arkan: "फ़ाइलुन × 2 / राजभा × 2", pattern: "212212", display: "२१२  २१२", groups: [3,3], matra: 10, rule: "दो बार २१२ (10 मात्राएँ)।",
      primaryEx: { text: "पीर सहती नदी,\nमस्त बहती नदी।", poet: "मानक वाचिक उदाहरण" },
      extraEx: [{ text: "गीत गाती हवा,\nमुस्कुराती दवा।", poet: "मानक उदाहरण" }]
    },
    { id: "m_vachik_bhujangprayat", hindiName: "वाचिक भुजंगप्रयात छंद (मापनी-युक्त • 20 मात्रा)", urduName: "बह्र-ए-मुतक़ारिब मुसम्मन सालिम", arkan: "फ़ऊलुन × 4 / यमाता × 4", pattern: "122122122122", display: "१२२  १२२  १२२  १२२", groups: [3,3,3,3], matra: 20, rule: "चार बार १२२ (20 मात्राएँ)।",
      primaryEx: { text: "सितारों से आगे जहाँ और भी हैं,\nअभी इश्क़ के इम्तिहाँ और भी हैं।", poet: "अल्लामा इक़बाल" },
      extraEx: [{ text: "ये' दरवाज़ा’ खोलें तो' खुलता नहीं है,\nइसे तोड़ने का जतन कर रहा हूँ।", poet: "दुष्यंत कुमार" }]
    },
    { id: "m_vachik_sardd_somraji", hindiName: "वाचिक सार्द्ध सोमराजी छंद (मापनी-युक्त • 15 मात्रा)", urduName: "बह्र-ए-मुतक़ारिब मुसद्दस सालिम", arkan: "फ़ऊलुन × 3 / यमाता × 3", pattern: "122122122", display: "१२२  १२२  १२२", groups: [3,3,3], matra: 15, rule: "तीन बार १२२ (15 मात्राएँ)।",
      primaryEx: { text: "सँभलकर सदा वह चला है,\nवही फिर गया क्यों छला है।", poet: "मानक वाचिक उदाहरण" },
      extraEx: [{ text: "चमन में खिली चाँदनी है,\nबहारों भरी रागिनी है।", poet: "मानक उदाहरण" }]
    },
    { id: "m_vachik_somraji", hindiName: "वाचिक सोमराजी छंद (मापनी-युक्त • 10 मात्रा)", urduName: "बह्र-ए-मुतक़ारिब मुरब्बा सालिम", arkan: "फ़ऊलुन × 2 / यमाता × 2", pattern: "122122", display: "१२२  १२२", groups: [3,3], matra: 10, rule: "दो बार १२२ (10 मात्राएँ)।",
      primaryEx: { text: "लगे खूब मेले,\nमगर हम अकेले।", poet: "मानक वाचिक उदाहरण" },
      extraEx: [{ text: "जला दीप प्यारा,\nचमकता सितारा।", poet: "मानक उदाहरण" }]
    },
    { id: "m_vachik_dwijajabhga", hindiName: "वाचिक द्विजजभगा छंद (मापनी-युक्त • 28 मात्रा)", urduName: "बह्र-ए-वाफ़िर मुसम्मन सालिम", arkan: "मफ़ाइलतुन × 4 / जभानलगा × 4", pattern: "12112121121211212112", display: "१२११२  १२११२  १२११२  १२११२", groups: [5,5,5,5], matra: 28, rule: "चार बार १२११२ (28 मात्राएँ)।",
      primaryEx: { text: "यहाँ हर द्वार पर दिखता लगा अभिमान का पहरा,\nचलो उस गाँव को जिसमें खुला हर द्वार का टटरा।", poet: "मानक वाचिक उदाहरण" },
      extraEx: [{ text: "सवेरे धूप जब निकली हँसा आँगन नया मेरा,\nमिटा तम रात का सारा सजा जीवन नया मेरा।", poet: "मानक उदाहरण" }]
    },
    { id: "m_vachik_dwijatarga", hindiName: "वाचिक द्विजतरगा छंद (मापनी-युक्त • 32 मात्रा)", urduName: "मुफ़ाइलातुन × 4", arkan: "जभानगागा × 4", pattern: "12122121221212212122", display: "१२१२२  १२१२२  १२१२२  १२१२२", groups: [5,5,5,5], matra: 32, rule: "चार बार १२१२२ (32 मात्राएँ)।",
      primaryEx: { text: "समय की' भट्ठी में' तप बनी जो, हमारे’ गीतों की’ सर्जना है,\nसुरों में' शब्दों में' जो घुली है, व्यथित मनुजता की' वेदना है।", poet: "राहुल द्विवेदी ‘स्मित’" },
      extraEx: [{ text: "दया करो हे दयालु भगवन, शरण में’ आए हैं’ हम तुम्हारी,\nमिटा दो’ मन का तिमिर हमारा, कृपा रहे नित्य ही तुम्हारी।", poet: "मानक उदाहरण" }]
    },
    { id: "m_panchchamar", hindiName: "वाचिक पञ्चचामर छंद (मापनी-युक्त • 24 मात्रा)", urduName: "बह्र-ए-हज़ज मुसम्मन मक़्बूज़", arkan: "मुफ़ाइलुन × 4 / जभानगा × 4", pattern: "1212121212121212", display: "१२१२  १२१२  १२१२  १२१२", groups: [4,4,4,4], matra: 24, rule: "चार बार १२१२ (24 मात्राएँ)।",
      primaryEx: { text: "ख़ुशी भरा जहान हो, तने वितान प्रेम का,\nबढ़े उजास सत्य का, असत्य को भगाइए।", poet: "दीपशिखा सागर" },
      extraEx: [{ text: "हमारी ओर देखकर यों मुस्कुराया मत करो,\nतुम्हें तो लुत्फ़ आ गया हमारे ग़म बहक गए।", poet: "मानक ग़ज़ल उदाहरण" }]
    },
    { id: "m_vachik_chanchala", hindiName: "वाचिक चंचला छंद (मापनी-युक्त • 24 मात्रा)", urduName: "राजभाल × 4", arkan: "राजभाल × 4", pattern: "2121212121212121", display: "२१२१  २१२१  २१२१  २१२१", groups: [4,4,4,4], matra: 24, rule: "चार बार २१२१ (24 मात्राएँ)।",
      primaryEx: { text: "क्यों दवा नशा बनी, यही बना बड़ा सवाल,\nघर कुटुम्ब छोड़ लोग, फेसबुक रहे सँभाल।", poet: "मानक वाचिक उदाहरण" },
      extraEx: [{ text: "नेह दीप आज बाल, पाप ताप दूर टाल,\nसत्य राह नित्य साध, प्रेम गीत आज गात।", poet: "मानक वाचिक उदाहरण" }]
    },
    // ===== [v247] अतिरिक्त प्रामाणिक मापनी-युक्त हिंदी छंद ↔ समतुल्य उर्दू बहरें =====
    { id: "m_vachik_totak", hindiName: "वाचिक तोटक छंद (मापनी-युक्त • 16 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुसम्मन मख़बून", arkan: "सलगा × 4 • फ़इलुन × 4", pattern: "112112112112", display: "११२  ११२  ११२  ११२", groups: [3,3,3,3], matra: 16, rule: "चार बार ११२ (16 मात्राएँ) — संस्कृत तोटक का वाचिक मात्रिक रूप।",
      primaryEx: { text: "मृदु गान सुना मन मोहत है,\nनव जीवन ज्योति जगावत है।", poet: "मानक वाचिक तोटक उदाहरण" }
    },
    { id: "m_vachik_vidyunmala", hindiName: "वाचिक विद्युन्माला / चपला छंद (मापनी-युक्त • 16 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुसम्मन मक़्तूअ", arkan: "गागा × 4 • फ़ेलुन × 4", pattern: "22222222", display: "२२  २२  २२  २२", groups: [2,2,2,2], matra: 16, urduOnlyAllGuru: true, rule: "आठ गुरु / चार फ़ेलुन (16 मात्राएँ) — विद्युन्माला वर्णवृत्त का समतुल्य वाचिक रूप।",
      primaryEx: { text: "आओ प्यारे गाओ गाना,\nप्यारा न्यारा मेरा नाना।", poet: "मानक विद्युन्माला उदाहरण" }
    },
    { id: "m_chandramani", hindiName: "चन्द्रमणि / त्रोटक छंद (मापनी-युक्त • 12 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुसद्दस मख़बून", arkan: "सलगा × 3 • फ़इलुन × 3", pattern: "112112112", display: "११२  ११२  ११२", groups: [3,3,3], matra: 12, rule: "तीन बार ११२ (12 मात्राएँ)।",
      primaryEx: { text: "मन में मृदु राग जगे,\nनव नेह प्रदीप लगे।", poet: "मानक चन्द्रमणि उदाहरण" }
    },
    { id: "m_madhavi", hindiName: "माधवी छंद (मापनी-युक्त • 16 मात्रा)", urduName: "बह्र-ए-रमल मुसद्दस अबतर", arkan: "गालगागा × 2 + गा • फ़ाइलातुन × 2 + फ़ा", pattern: "212221222", display: "२१२२  २१२२  २", groups: [4,4,1], matra: 16, rule: "दो बार २१२२ तथा अंत में गुरु (16 मात्राएँ)।",
      primaryEx: { text: "चाँदनी में ज़िन्दगी में शाम,\nरोशनी में आशिकी में नाम।", poet: "मानक माधवी उदाहरण" }
    },
    { id: "m_lalita", hindiName: "ललिता छंद (मापनी-युक्त • 23 मात्रा)", urduName: "बह्र-ए-रमल मुसम्मन अबतर", arkan: "गालगागा × 3 + गा • फ़ाइलातुन × 3 + फ़ा", pattern: "2122212221222", display: "२१२२  २१२२  २१२२  २", groups: [4,4,4,1], matra: 23, rule: "तीन बार २१२२ तथा अंत में गुरु (23 मात्राएँ)।",
      primaryEx: { text: "आदमी की हर कहानी भूल कर देखा,\nआज हमने इश्क़ को पहचान कर देखा।", poet: "मानक ललिता उदाहरण" }
    },
    { id: "m_vilas_chhand", hindiName: "विलास छंद (मापनी-युक्त • 25 मात्रा)", urduName: "बह्र-ए-रमल मुसम्मन मक़्तूअ", arkan: "गालगागा × 3 + गागा • फ़ाइलातुन × 3 + फ़ेलुन", pattern: "21222122212222", display: "२१२२  २१२२  २१२२  २२", groups: [4,4,4,2], matra: 25, rule: "तीन बार २१२२ तथा अंत में दो गुरु (25 मात्राएँ)।",
      primaryEx: { text: "आसमाँ में आदमी में चाँदनी में सपना,\nकारवाँ में बेख़ुदी में रोशनी में अपना।", poet: "मानक विलास उदाहरण" }
    },
    { id: "m_nishani_maapni", hindiName: "निशानी छंद (मापनी-युक्त • 23 मात्रा)", urduName: "बह्र-ए-हज़ज मुसम्मन अबतर", arkan: "लगागागा × 3 + गा • मफ़ाईलुन × 3 + फ़ा", pattern: "1222122212222", display: "१२२२  १२२२  १२२२  २", groups: [4,4,4,1], matra: 23, rule: "तीन बार १२२२ तथा अंत में गुरु (23 मात्राएँ)।",
      primaryEx: { text: "ज़माने में ज़माने में ज़माने में शाम,\nख़यालों में ख़यालों में ख़यालों में नाम।", poet: "मानक निशानी उदाहरण" }
    },
    { id: "m_hem_chhand", hindiName: "हेम / सुप्रिया छंद (मापनी-युक्त • 25 मात्रा)", urduName: "बह्र-ए-हज़ज मुसम्मन मक़्तूअ", arkan: "लगागागा × 3 + गागा • मफ़ाईलुन × 3 + फ़ेलुन", pattern: "12221222122222", display: "१२२२  १२२२  १२२२  २२", groups: [4,4,4,2], matra: 25, rule: "तीन बार १२२२ तथा अंत में दो गुरु (25 मात्राएँ)।",
      primaryEx: { text: "ज़माने में ज़माने में ज़माने में सपना,\nख़यालों में ख़यालों में ख़यालों में अपना।", poet: "मानक हेम उदाहरण" }
    },
    { id: "m_chanchari", hindiName: "चञ्चरी / विलासिनी छंद (मापनी-युक्त • 26 मात्रा)", urduName: "बह्र-ए-हज़ज मुसम्मन महज़ूफ़", arkan: "लगागागा × 3 + लगागा • मफ़ाईलुन × 3 + फ़ऊलुन", pattern: "122212221222122", display: "१२२२  १२२२  १२२२  १२२", groups: [4,4,4,3], matra: 26, rule: "तीन बार १२२२ तथा अंत में १२२ (26 मात्राएँ)।",
      primaryEx: { text: "ज़माने में ज़माने में ज़माने में सफ़र है,\nख़यालों में ख़यालों में ख़यालों में नज़र है।", poet: "मानक चञ्चरी उदाहरण" }
    },
    { id: "m_geetmala", hindiName: "गीतमाला छंद (मापनी-युक्त • 24 मात्रा)", urduName: "बह्र-ए-मदीद मुसम्मन सालिम", arkan: "(गालगागा • गालगा) × 2 • (फ़ाइलातुन फ़ाइलुन) × 2", pattern: "21222122122212", display: "२१२२  २१२  २१२२  २१२", groups: [4,3,4,3], matra: 24, rule: "२१२२ २१२ की दो आवृत्तियाँ (24 मात्राएँ)।",
      primaryEx: { text: "आदमी में चाँदनी ज़िन्दगी में चाँदनी,\nबेख़ुदी में रोशनी आशिकी में रोशनी।", poet: "मानक गीतमाला उदाहरण" }
    },
    { id: "m_vasantika", hindiName: "वासन्तिका छंद (मापनी-युक्त • 24 मात्रा)", urduName: "बह्र-ए-तवील मुसम्मन सालिम", arkan: "(लगागा • लगागागा) × 2 • (फ़ऊलुन मफ़ाईलुन) × 2", pattern: "12212221221222", display: "१२२  १२२२  १२२  १२२२", groups: [3,4,3,4], matra: 24, rule: "१२२ १२२२ की दो आवृत्तियाँ (24 मात्राएँ)।",
      primaryEx: { text: "सफ़र में ज़माने में हवा में कहानी है,\nशहर में ख़यालों में नज़र में जवानी है।", poet: "मानक वासन्तिका उदाहरण" }
    },
    { id: "m_deepika", hindiName: "दीपिका छंद (मापनी-युक्त • 24 मात्रा)", urduName: "बह्र-ए-बसीत मुसम्मन सालिम", arkan: "(गागालगा • गालगा) × 2 • (मुस्तफ़इलुन फ़ाइलुन) × 2", pattern: "22122122212212", display: "२२१२  २१२  २२१२  २१२", groups: [4,3,4,3], matra: 24, rule: "२२१२ २१२ की दो आवृत्तियाँ (24 मात्राएँ)।",
      primaryEx: { text: "आँखें हसीं आसमाँ यादें हसीं आसमाँ,\nबातें नहीं कारवाँ साँसें नहीं कारवाँ।", poet: "मानक दीपिका उदाहरण" }
    },
    // ===== मुरक़्क़ब एवं मुज़ाहिफ़ उर्दू बहरें =====
    { id: "ub_ramal_makhbun", hindiName: "मिश्रित मापनी (२१२२ ११२२ ११२२ २२)", urduName: "बह्र-ए-रमल मुसम्मन मख़बून महज़ूफ़", arkan: "फ़ाइलातुन • फ़इलातुन × 2 + फ़ेलुन", pattern: "21221122112222", display: "२१२२  ११२२  ११२२  २२", groups: [4,4,4,2], matra: 23, rule: "उर्दू ग़ज़ल की सर्वाधिक लोकप्रिय मख़बून बहर।",
      primaryEx: { text: "हमको मालूम है जन्नत की हक़ीक़त लेकिन,\nदिल के ख़ुश रखने को ग़ालिब ये ख़याल अच्छा है।", poet: "मिर्ज़ा ग़ालिब" },
      extraEx: [{ text: "इश्क़ पर ज़ोर नहीं है ये वो आतिश ग़ालिब,\nकि लगाए न लगे और बुझाए न बने।", poet: "मिर्ज़ा ग़ालिब" }]
    },
    { id: "ub_mujtas", hindiName: "मिश्रित मापनी (१२१२ ११२२ १२१२ २२)", urduName: "बह्र-ए-मुजतस मुसम्मन मख़बून महज़ूफ़", arkan: "मुफ़ाइलुन • फ़इलातुन • मुफ़ाइलुन • फ़ेलुन", pattern: "12121122121222", display: "१२१२  ११२२  १२१२  २२", groups: [4,4,4,2], matra: 22, rule: "अत्यंत गेय व लोकप्रिय मुरक़्क़ब ग़ज़ल बहर।",
      primaryEx: { text: "कभी तो इश्क़ नदी में उतर के भी देखो,\nनदी किनारे ही पानी को छपछपाना क्या।", poet: "मानक ग़ज़ल उदाहरण" },
      extraEx: [{ text: "बना के ताजमहल एक दौलतमंद ने तो,\nहमारी मोहब्बतों का मज़ाक़ उड़ाया है।", poet: "साहिर लुधियानवी शैली" }]
    },
    { id: "ub_khafif", hindiName: "मिश्रित मापनी (२१२२ १२१२ २२)", urduName: "बह्र-ए-ख़फ़ीफ़ मुसद्दस मख़बून", arkan: "फ़ाइलातुन • मुफ़ाइलुन • फ़ेलुन", pattern: "2122121222", display: "२१२२  १२१२  २२", groups: [4,4,2], matra: 17, rule: "छोटी व अत्यंत प्रभावशाली ग़ज़ल बहर।",
      primaryEx: { text: "दिल-ए-नादाँ तुझे हुआ क्या है,\nआख़िर इस दर्द की दवा क्या है।", poet: "मिर्ज़ा ग़ालिब" },
      extraEx: [{ text: "प्यास को प्यार करना था केवल,\nएक अक्षर बदल न पाये हम।", poet: "मानक ग़ज़ल उदाहरण" }]
    },
    { id: "ub_hazaj_akhrab", hindiName: "मिश्रित मापनी (२२१ १२२२ २२१ १२२२)", urduName: "बह्र-ए-हज़ज मुसम्मन अख़रब मक्फ़ूफ़ मुख़न्नक़ सालिम", arkan: "(मफ़ऊलु • मफ़ाईलुन) × 2", pattern: "22112222211222", display: "२२१  १२२२  २२१  १२२२", groups: [3,4,3,4], matra: 24, rule: "अत्यंत प्रसिद्ध संगीतमय ग़ज़ल बहर।",
      primaryEx: { text: "हंगामा है क्यों बरपा थोड़ी सी जो पी ली है,\nडाका तो नहीं डाला चोरी तो नहीं की है।", poet: "अकबर इलाहाबादी" },
      extraEx: [{ text: "सूरज में लगे धब्बा फ़ितरत के करिश्मे हैं,\nबुत हमको कहें काफ़िर अल्लाह की मर्ज़ी है।", poet: "अकबर इलाहाबादी" }]
    },
    { id: "ub_hazaj_ashtar_maqbuz", hindiName: "मिश्रित मापनी (२१२ १२१२ १२१२ १२१२)", urduName: "बह्र-ए-हज़ज मुसम्मन अशतर मक़्बूज़", arkan: "फ़ाइलुन • मुफ़ाइलुन × 3", pattern: "212121212121212", display: "२१२  १२१२  १२१२  १२१२", groups: [3,4,4,4], matra: 23, rule: "अशतर व मक़्बूज़ अरकान से सजी बहर।",
      primaryEx: { text: "क्या अजीब खेल है ग़रीब के नसीब का,\nकाम आ रहा न कोई दूर या क़रीब का।", poet: "मानक ग़ज़ल उदाहरण" },
      extraEx: [{ text: "राह के अँधेरों में चराग़ इक जलाइए,\nप्यार के तराने इस जहान को सुनाइए।", poet: "मानक उदाहरण" }]
    },
    { id: "ub_muzare_akhrab", hindiName: "मिश्रित मापनी (२२१ २१२१ १२२१ २१२)", urduName: "बह्र-ए-मुज़ारे मुसम्मन अख़रब मक्फ़ूफ़ महज़ूफ़", arkan: "मफ़ऊलु • फ़ाइलातु • मफ़ाईलु • फ़ाइलुन", pattern: "22121211221212", display: "२२१  २१२१  १२२१  २१२", groups: [3,4,4,3], matra: 22, rule: "उर्दू ग़ज़ल की श्रेष्ठ दार्शनिक बहर।",
      primaryEx: { text: "दिल में किसी के राह किए जा रहा हूँ मैं,\nकितना हसीन जुर्म किए जा रहा हूँ मैं।", poet: "जिगर मुरादाबादी" },
      extraEx: [{ text: "आँखों में आँसुओं का समंदर लिए हुए,\nहम घूमते रहे हैं ख़ुदा के दिए हुए।", poet: "मानक उदाहरण" }]
    },
    { id: "ub_ramal_mashkul_dugun", hindiName: "मिश्रित मापनी (११२१ २१२२ ११२१ २१२२)", urduName: "बह्र-ए-रमल मुसम्मन मशकूल सालिम मज़ाइफ़", arkan: "(फ़इलातु • फ़ाइलातुन) × 2", pattern: "1121212211212122", display: "११२१  २१२२  ११२१  २१२२", groups: [4,4,4,4], matra: 24, rule: "अत्यंत गेय दोगुन बहर।",
      primaryEx: { text: "वो जो शब जवाँ थी हमसे उसे माँग ला दुबारा,\nउसी रात की क़सम है वही गीत गा दुबारा।", poet: "मानक ग़ज़ल उदाहरण" },
      extraEx: [{ text: "ये न थी हमारी क़िस्मत कि विसाल-ए-यार होता,\nअगर और जीते रहते यही इंतिज़ार होता।", poet: "मिर्ज़ा ग़ालिब" }]
    },
    { id: "ub_mir_bahr_30", hindiName: "मीर बहर (उर्दू विशेष • 30 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुज़ाहिफ़ (मीर बहर 30)", arkan: "फ़ेलुन × 7 + फ़ा", pattern: "222222222222222", display: "२२  २२  २२  २२  २२  २२  २२  २", groups: [2,2,2,2,2,2,2,1], matra: 30, urduOnlyAllGuru: true, rule: "मीर तक़ी मीर की विश्वप्रसिद्ध उर्दू बहर (हिंदी मापनीयुक्त छंद में केवल-गुरु मापनी प्रामाणिक नहीं मानी जाती)।",
      primaryEx: { text: "पत्ता-पत्ता बूटा-बूटा हाल हमारा जाने है,\nजाने न जाने गुल ही न जाने बाग़ तो सारा जाने है।", poet: "मीर तक़ी मीर" },
      extraEx: [{ text: "कैसे-कैसे सपने हमने आँखों में पाले हैं,\nसूरज जैसे उजले-उजले गीत नए ढाले हैं।", poet: "मानक उदाहरण" }]
    },
    { id: "ub_mir_bahr", hindiName: "मीर बहर (उर्दू विशेष • 32 मात्रा)", urduName: "बह्र-ए-मुतदारिक मुसम्मन मुज़ाहिफ़ (मीर बहर 32)", arkan: "फ़ेलुन × 8", pattern: "2222222222222222", display: "२२  २२  २२  २२  २२  २२  २२  २२", groups: [2,2,2,2,2,2,2,2], matra: 32, urduOnlyAllGuru: true, rule: "सोलह गुरु (32 मात्रा) की उर्दू मीर बहर।",
      primaryEx: { text: "कैसे-कैसे सपने हमने आँखों में अपनी पाले थे,\nसूरज जैसे उजले-उजले जीवन के सारे हाले थे।", poet: "मानक उदाहरण" },
      extraEx: [{ text: "पत्ता-पत्ता बूटा-बूटा हाल हमारा जाने है,\nजाने न जाने गुल ही न जाने बाग़ तो सारा जाने है।", poet: "मीर तक़ी मीर (30-मात्रा रूप)" }]
    }
  ];
  window.KC_UNIVERSAL_MAAPNI_METERS = UNIVERSAL_MAAPNI_METERS;

  // [v247 BIDIRECTIONAL HINDI CHHAND <-> URDU BAHAR BRIDGE + PATHSHALA AUTO-SYNC]:
  if (Array.isArray(window.MATRIK_CHHAND_DATA)) {
    UNIVERSAL_MAAPNI_METERS.forEach(function(um) {
      if (!um || !um.id || um.id.indexOf("ub_") === 0) return;
      if (!window.MATRIK_CHHAND_DATA.some(function(x) { return x && x.id === um.id; })) {
        window.MATRIK_CHHAND_DATA.push({
          id: um.id,
          name: um.hindiName,
          sub: (um.display || "") + " • " + (um.matra || "") + " मात्रा • उर्दू समतुल्य: " + (um.urduName || ""),
          maapniType: "maapni_yukt",
          maapniLabel: (um.display || "") + "  (" + (um.arkan || "") + ")",
          maapniPattern: um.pattern || "",
          def: (um.hindiName || "") + " — समतुल्य उर्दू बह्र: " + (um.urduName || "") + "।",
          rule: um.rule || "",
          workText: (um.primaryEx && um.primaryEx.text) || "",
          poet: (um.primaryEx && um.primaryEx.poet) || ""
        });
      }
    });
    var _extraMukt247 = [
      { id: "m_mahiya", name: "माहिया छंद (अर्द्धसम मात्रिक • 12, 10, 12 मात्रा)", sub: "3 पंक्तियाँ • पंक्ति 1 व 3 समतुकांत (12 मात्रा), मध्य पंक्ति 10 मात्रा", maapniType: "maapni_mukt", def: "पंजाब से हिन्दी में आया अत्यंत लोकप्रिय त्रिपदी छंद—पहली और तीसरी पंक्ति 12-12 मात्रा (समतुकांत) तथा बीच की दूसरी पंक्ति 10 मात्रा की होती है।", rule: "3 पंक्तियाँ: 12 + 10 + 12 = 34 मात्राएँ • पंक्ति 1 व 3 में तुक अनिवार्य।", workText: "आँगन में दीप जले,\nनव भोर सुहानी,\nसपने हर रोज़ खिले।", poet: "मानक माहिया छंद" },
      { id: "m_upagiti", name: "उपगीति छंद (आर्या-वर्ग • 12, 15, 12, 15 = 54 मात्रा)", sub: "अर्द्धसम मात्रिक • चारों चरणों में 12, 15, 12, 15 मात्रा", maapniType: "maapni_mukt", def: "आर्या जाति का मधुर भेद—प्रथम व तृतीय चरण 12-12 तथा द्वितीय व चतुर्थ चरण 15-15 मात्राओं के होते हैं।", rule: "12 + 15 (27) तथा 12 + 15 (27) = कुल 54 मात्राएँ।", workText: "मन में दीप जलाओ,\nदूर करो अब मन का तिमिर,\nप्रेम सुधा बरसाओ,\nसुन्दर जीवन पाओ सहज।", poet: "आचार्य पिंगल विधान" },
      { id: "m_geeti", name: "गीति छंद (आर्या-वर्ग • 12, 18, 12, 18 = 60 मात्रा)", sub: "अर्द्धसम मात्रिक • चारों चरणों में 12, 18, 12, 18 मात्रा", maapniType: "maapni_mukt", def: "आर्या जाति का विस्तारित रूप—प्रथम व तृतीय चरण 12-12 तथा द्वितीय व चतुर्थ चरण 18-18 मात्राओं के होते हैं।", rule: "12 + 18 (30) तथा 12 + 18 (30) = कुल 60 मात्राएँ।", workText: "मन में दीप जलाओ,\nदूर करो अब मन का तिमिर घना,\nप्रेम सुधा बरसाओ,\nजग में सदा हो यह मधुर उजास।", poet: "आचार्य पिंगल विधान" },
      { id: "m_udgiti", name: "उद्गीति छंद (आर्या-वर्ग • 12, 15, 12, 18 = 57 मात्रा)", sub: "विषम-अर्द्धसम मात्रिक • आर्या का विपर्यस्त रूप (12, 15, 12, 18)", maapniType: "maapni_mukt", def: "आर्या का उलटा जाति छंद—द्वितीय चरण 15 और चतुर्थ चरण 18 मात्रा का होता है।", rule: "12 + 15 (27) तथा 12 + 18 (30) = कुल 57 मात्राएँ।", workText: "मन में दीप जलाओ,\nदूर करो अब मन का तिमिर,\nप्रेम सुधा बरसाओ,\nजग में सदा हो यह मधुर उजास।", poet: "आचार्य पिंगल विधान" },
      { id: "m_arya", name: "आर्या छंद (अर्द्धसम मात्रिक • 12, 18, 12, 15 = 57 मात्रा)", sub: "शास्त्रीय जाति छंद • प्रथम अर्धाली 30 (12+18) व द्वितीय अर्धाली 27 (12+15)", maapniType: "maapni_mukt", def: "आचार्य पिंगल व केदारभट्ट का प्रसिद्ध जाति छंद—प्रथम व तृतीय पाद 12-12, द्वितीय 18 तथा चतुर्थ पाद 15 मात्रा का होता है।", rule: "12 + 18 (30) तथा 12 + 15 (27) = कुल 57 मात्राएँ।", workText: "यस्याः पादे प्रथमे द्वादशमात्रास्तथा तृतीयेऽपि।\nअष्टादश द्वितीये चतुर्थके पञ्चदश साऽऽर्या॥", poet: "शास्त्रीय लक्षण-श्लोक" },
      { id: "m_ahir", name: "अहीर / आभीर छंद (मापनी-मुक्त सम मात्रिक • 11 मात्रा)", sub: "11 मात्रा प्रति चरण • चरणांत जगण (१ २ १) अनिवार्य", maapniType: "maapni_mukt", def: "11 मात्राओं का लघु व प्रवाहमय सम मात्रिक छंद जिसके प्रत्येक चरण के अंत में जगण (१ २ १) होता है।", rule: "प्रत्येक चरण में 11 मात्राएँ तथा अंत में जगण (१२१) अनिवार्य।", workText: "जगत में सुख अपार,\nकरे हर मन विचार।", poet: "मानक अहीर छंद विधान" }
    ];
    _extraMukt247.forEach(function(em) {
      if (!window.MATRIK_CHHAND_DATA.some(function(x) { return x && x.id === em.id; })) window.MATRIK_CHHAND_DATA.push(em);
    });
  }

  window.kcLookupChhandBaharPair = function(patternOrId) {
    var key = String(patternOrId || "").trim();
    if (!key) return null;
    var isPat = /^[12]{6,}$/.test(key);
    var mList = Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS) ? window.KC_UNIVERSAL_MAAPNI_METERS : [];
    var vList = Array.isArray(window.VARNIK_CHHAND_CATALOG) ? window.VARNIK_CHHAND_CATALOG : [];
    var bList = Array.isArray(window.KC_AROOZ_BAHARS_182) ? window.KC_AROOZ_BAHARS_182 : [];
    var mHit = null, vHit = null, bHit = null;
    if (isPat) {
      mHit = mList.find(function(x) { return x && x.pattern === key && x.id && x.id.indexOf("ub_") !== 0; }) || mList.find(function(x) { return x && x.pattern === key; });
      vHit = vList.find(function(x) { return x && x.pattern12 === key && !x.isMuktVarnik; });
      bHit = bList.find(function(x) { return x && x.pattern === key; });
    } else {
      mHit = mList.find(function(x) { return x && x.id === key; });
      vHit = vList.find(function(x) { return x && x.id === key; });
      bHit = bList.find(function(x) { return x && x.id === key; });
      var pat = (mHit && mHit.pattern) || (vHit && vHit.pattern12) || (bHit && bHit.pattern) || "";
      if (pat) {
        if (!mHit) mHit = mList.find(function(x) { return x && x.pattern === pat && x.id && x.id.indexOf("ub_") !== 0; });
        if (!vHit) vHit = vList.find(function(x) { return x && x.pattern12 === pat && !x.isMuktVarnik; });
        if (!bHit) bHit = bList.find(function(x) { return x && x.pattern === pat; });
      }
    }
    var hindiLabel = "";
    if (mHit && mHit.id && mHit.id.indexOf("ub_") !== 0) {
      hindiLabel = mHit.hindiName + (mHit.display ? (" • मापनी: " + mHit.display) : "");
    } else if (vHit && vHit.name) {
      hindiLabel = vHit.name + (vHit.ganaFormula ? (" • " + vHit.ganaFormula) : "");
    }
    var urduLabel = "";
    if (bHit && bHit.name) {
      urduLabel = bHit.name + (bHit.arkan ? (" (" + bHit.arkan + ")") : "");
    } else if (mHit && mHit.urduName) {
      urduLabel = mHit.urduName + (mHit.arkan ? (" (" + mHit.arkan + ")") : "");
    }
    if (!hindiLabel && !urduLabel) return null;
    return { hindiLabel: hindiLabel, urduLabel: urduLabel, maapniMeter: mHit || null, varnikChhand: vHit || null, urduBahar: bHit || null };
  };


  // Supplemental verified extra examples for Matrik Chhands that lacked them
  var MATRIK_VERIFIED_EXTRAS = {
    "m_doha": [
      { text: "रहिमन पानी राखिए, बिन पानी सब सून।\nपानी गए न ऊबरै, मोती मानुस चून॥", poet: "रहीम दास" },
      { text: "ऐसी बानी बोलिए, मन का आपा खोय।\nऔरन को शीतल करै, आपहुँ शीतल होय॥", poet: "संत कबीरदास" }
    ],
    "m_soratha": [
      { text: "जो सुमिरत सिधि होइ, गननायक करिवर बदन।\nकरउ अनुग्रह सोइ, बुद्धि रासि सुभ गुन सदन॥", poet: "गोस्वामी तुलसीदास" },
      { text: "नील सरोरुह स्याम, तरुन अरुन बारिज नयन।\nकरउ सु मम उर धाम, सदा छीरसागर सयन॥", poet: "गोस्वामी तुलसीदास" }
    ],
    "m_chaupai": [
      { text: "मंगल भवन अमंगल हारी,\nद्रवहु सुदसरथ अजिर बिहारी।\nदीन दयाल बिरिदु संभारी,\nहरहु नाथ मम संकट भारी॥", poet: "गोस्वामी तुलसीदास" },
      { text: "जय हनुमान ज्ञान गुन सागर,\nजय कपीस तिहुँ लोक उजागर।", poet: "गोस्वामी तुलसीदास" }
    ],
    "m_rola": [
      { text: "को पापिहि पंचत्व प्राप्त सुनि जमगन धावत,\nबनि बनि बावन बीर बढ़त चौचंद मचावत।", poet: "भारतेन्दु हरिश्चंद्र" },
      { text: "नीलाम्बर परिधान हरित पट पर सुन्दर है,\nसूर्य-चन्द्र युग मुकुट मेखला रत्नाकर है।", poet: "मैथिलीशरण गुप्त" }
    ],
    "m_gitika": [
      { text: "हे प्रभो आनंददाता ज्ञान हमको दीजिए,\nशीघ्र सारे दुर्गुणों को दूर हमसे कीजिए।\nलीजिए हमको शरण में हम सदाचारी बनें,\nब्रह्मचारी धर्मरक्षक वीर व्रतधारी बनें॥", poet: "पं. रामनरेश त्रिपाठी" },
      { text: "साधना के दीप जलते हों हृदय के द्वार पर,\nप्रेम की सरिता बहे नित स्नेह के संसार पर।", poet: "मानक हिंदी उदाहरण" }
    ],
    "m_harigitika": [
      { text: "श्रीरामचन्द्र कृपालु भजु मन हरण भवभय दारुणं,\nनवकंज लोचन कंज मुख कर कंज पद कंजारुणं।", poet: "गोस्वामी तुलसीदास (समतुल्य 28-मात्रा प्रवाह)" },
      { text: "कहती हुई यों उत्तरा के नेत्र जल से भर गए,\nहिम के कणों से पूर्ण मानो हो गए पंकज नए।", poet: "मैथिलीशरण गुप्त (जयद्रथ वध)" }
    ],
    "m_barvai": [
      { text: "चंपक हरवा अँग मिलि, अधिक सुहाय।\nजानि परै सिय हियरे, जब कुम्हिलाय॥", poet: "रहीम दास (बरवै नायिका भेद)" },
      { text: "वाम अंग सिव सोभित, सिवा उदार।\nसरद सुवारिद में जनु, तड़ित बिहार॥", poet: "गोस्वामी तुलसीदास" }
    ],
    "m_kundaliya": [
      { text: "लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥\nतहाँ बचावै अंग, झपटि कुत्ता कँह मारै।\nदुश्मन दावागीर, होयँ तिनहूँ को झारै॥\nकह गिरिधर कविराय, सुनो हो धूर के बाठी।\nसब हथियार न छाँड़ि, हाथ महँ लीजै लाठी॥", poet: "गिरिधर कविराय" }
    ],
    "m_chhappay": [
      { text: "नीलाम्बर परिधान हरित पट पर सुन्दर है,\nसूर्य-चन्द्र युग मुकुट मेखला रत्नाकर है।\nनदियाँ प्रेम प्रवाह फूल तारे मण्डन हैं,\nबन्दीजन खगवृन्द शेषफन सिंहासन है।\nकरते अभिषेक पयोद हैं, बलिहारी इस वेष की।\nहे मातृभूमि! तू सत्य ही, सगुण मूर्ति सर्वेश की॥", poet: "मैथिलीशरण गुप्त" }
    ],
    "m_ullala": [
      { text: "करते अभिषेक पयोद हैं, बलिहारी इस वेष की।\nहे मातृभूमि! तू सत्य ही, सगुण मूर्ति सर्वेश की॥", poet: "मैथिलीशरण गुप्त" },
      { text: "हे शरणदायिनी देवि तू, करती सब का त्राण है।\nहे मातृभूमि संतान हम, तू जननी तू प्राण है॥", poet: "मैथिलीशरण गुप्त" }
    ],
    "m_veer_aalha": [
      { text: "बारह बरिस कुकरिया जीयै, औ तेरह लौ जियै सियार।\nबरिस अठारह क्षत्री जीयै, आगे जीवन को धिक्कार॥", poet: "जगनिक (परमाल रासो)" }
    ]
  };

  /* ---------------- F. STEP-BY-STEP GEET & GHAZAL PATHSHALA + ALL VIDHAS ---------------- */
  var GEET_PATHSHALA_MODULES = [
    { id: "gp_1", title: "अध्याय 1: गीत क्या है? — अर्थ एवं 5 प्राणतत्त्व", sub: "गेयता, भावान्विति, संक्षिप्तता, संगीतात्मकता व आत्मनिष्ठता", body: "हृदय की कोमल, सघन अनुभूति जब मधुर संगीतात्मक लय, मुखड़े (स्थाई) और अंतरों में ढलकर प्रवाहित होती है, तो वह ‘गीत’ कहलाती है।\n• 1. गेयता (संगीतात्मकता): गीत का सबसे बड़ा प्राण है—उसे गाया या गुनगुनाया जा सके।\n• 2. भावान्विति (एक ही केंद्रीय भाव): पूरे गीत में आरंभ से अंत तक एक ही संवेदना (प्रेम, विरह, प्रकृति, देशभक्ति या दर्शन) एक सूत्र में बंधी रहती है।\n• 3. संक्षिप्तता व कोमल शब्द-चयन: कठिन, कर्कश संयुक्ताक्षरों के बजाय मधुर, प्रवाहमय शब्द।\n• 4. आत्मनिष्ठता: कवि की निजी अनुभूति जब लोक-अनुभूति बन जाए।\n• 5. टेक-लौटाव (सम): प्रत्येक अंतरे के समापन पर भाव व तुक पुनः मुखड़े से जुड़ता है।" },
    { id: "gp_2", title: "अध्याय 2: गीत की संपूर्ण स्थापत्य संरचना (4 अंग)", sub: "स्थाई (मुखड़ा) • संचारी (उठान) • अंतरा • टेक-लौटाव (सम)", body: "① स्थाई / मुखड़ा / टेक: गीत की शुरुआती 2 (या 4) पंक्तियाँ जो पूरे गीत का केंद्रीय भाव व लय तय करती हैं।\n② अंतरा (बंद): सामान्यतः एक गीत में 3 या 4 अंतरे होते हैं। हर अंतरा मुखड़े के भाव को नए बिंबों व गहराई से आगे बढ़ाता है।\n③ संचारी / उठान: अंतरे की वे पंक्तियाँ जो भाव को चरम (उठान) पर ले जाती हैं।\n④ सम / टेक-लौटाव: अंतरे की अंतिम पंक्ति जो ठीक मुखड़े की मात्रा, लय और तुक से मिलकर मुखड़े पर वापस लौटती है (यही गीत को पूर्ण बनाती है)।" },
    { id: "gp_3", title: "अध्याय 3: गीत के 7 प्रमुख प्रकार (भेद)", sub: "प्रणय, विरह, प्रकृति/ऋतु, लोकगीत, राष्ट्रगीत, भक्ति व नवगीत", body: "1. प्रणय व विरह गीत (जैसे नीरज, बच्चन, रमानाथ अवस्थी)\n2. छायावादी व रहस्यवादी गीत (महादेवी वर्मा, जयशंकर प्रसाद, पंत)\n3. राष्ट्रभक्ति व प्रयाण गीत (सोहनलाल द्विवेदी, दिनकर, श्याम नारायण पाण्डेय)\n4. प्रकृति व ऋतुगीत (सावन, वसंत, फागुन, वर्षा गीत)\n5. भक्ति व प्रार्थना गीत (मीराबाई, सूरदास, तुलसीदास)\n6. लोकगीत (अवधी, भोजपुरी, ब्रज, बुंदेली कजरी, चैती, सोहर)\n7. नवगीत (समकालीन यथार्थ व ताज़े लोकबिंबों से सजे आधुनिक गीत)।" },
    { id: "gp_4", title: "अध्याय 4: अच्छा गीत लिखने के 6 व्यावहारिक चरण (Step-by-Step)", sub: "शुरुआती रचनाकारों हेतु क्रमवार अभ्यास विधि", body: "चरण 1 — विषय व भाव तय करें: तय करें कि गीत किस रस/भाव (प्रेम, पीड़ा, आशा, प्रकृति, देशभक्ति) का है।\nचरण 2 — मुखड़ा (टेक) गढ़ें: 2 ऐसी मधुर, लयबद्ध पंक्तियाँ लिखें जिन्हें गुनगुनाते ही धुन फूट पड़े और उनकी मात्रा-संख्या नोट कर लें।\nचरण 3 — मापनी या मात्रा-भार स्थिर करें: हर अंतरे की पंक्तियों का मात्रा-भार एक समान रखें ताकि गाते समय लय न टूटे।\nचरण 4 — पहले अंतरे में भाव का विस्तार करें: मुखड़े में जो बीज है, अंतरे में उसका चित्र/बिंब खोलें।\nचरण 5 — अंतरे की अंतिम पंक्ति को मुखड़े से जोड़ें: अंतरे की आखिरी पंक्ति का तुक व मात्राभार मुखड़े से पूरी तरह मिलाएँ।\nचरण 6 — सस्वर पाठ (गाकर जाँचें): लिखने के बाद ज़ोर से गुनगुनाएँ—जहाँ जीभ अटके या साँस टूटे, वहीं शब्द को सरल व मधुर बनाएँ।" },
    { id: "gp_5", title: "अध्याय 5: गीत लेखन के 5 सामान्य दोष व उनसे बचाव", sub: "मात्रा-असंतुलन, विषय-भटकाव, कठोर शब्द व तुक-बेलगाम होना", body: "① मुखड़े से अंतरे का न जुड़ना (भाव या तुक टूटना)।\n② अलग-अलग अंतरों में मात्रा-भार बदल जाना (पहला अंतरा 16 मात्रा, दूसरा 22 मात्रा — इससे धुन टूट जाती है)।\n③ एक ही गीत में दो विपरीत विषयों को ठूँसना।\n④ भरती के शब्द (केवल तुक मिलाने के लिए निरर्थक शब्द रखना)।\n⑤ अगेय व कर्कश शब्दों की अधिकता।" },
    { id: "gp_6", title: "अध्याय 6: मानक संपूर्ण गीत उदाहरण (श्रेष्ठ कवियों के)", sub: "गोपाल दास ‘नीरज’ व महादेवी वर्मा के कालजयी गीत", body: "【उदाहरण 1 — गोपाल दास ‘नीरज’ (प्रणय व दर्शन गीत)】\n(मुखड़ा — 16+14 मात्रा लय)\nस्वप्न झरे फूल से, मीत चुभे शूल से,\nलुट गए सिंगार सभी बाग़ के बबूल से,\nऔर हम खड़े-खड़े बहार देखते रहे,\nकारवाँ गुज़र गया, गुबार देखते रहे!\n\n(अंतरा)\nनींद भी खुली न थी कि हाय धूप ढल गई,\nपाँव जब तलक उठे कि ज़िंदगी फिसल गई,\nपात-पात झर गए कि शाख़-शाख़ जल गई,\nचाह तो निकल सकी न, पर उमर निकल गई,\nगीत अश्क़ बन गए, छंद हो दफ़न गए,\nसाथ के सभी दिए धुआँ-धुआँ पहन गए,\nऔर हम झुके-झुके मोड़ पर रुके-रुके,\nउम्र के चढ़ाव का उतार देखते रहे,\nकारवाँ गुज़र गया, गुबार देखते रहे!\n\n【उदाहरण 2 — हरिवंशराय बच्चन (प्रेरणा गीत)】\nजो बीत गई सो बात गई!\nजीवन में एक सितारा था, माना वह बेहद प्यारा था,\nवह डूब गया तो डूब गया, अम्बर के आनन को देखो,\nकितने इसके तारे टूटे, कितने इसके प्यारे छूटे,\nजो छूट गए फिर कहाँ मिले, पर बोलो टूटे तारों पर,\nकब अम्बर शोक मनाता है! जो बीत गई सो बात गई!" },
    { id: "gp_7", title: "अध्याय 7: गीत का छांदस नियम — मुखड़ा-पूरक, स्वतंत्र अन्तरा एवं विभाजित चरण शिल्प", sub: "मुखड़ा व पूरक समान • अन्तरे की पंक्तियाँ भिन्न किन्तु सभी अन्तरों में एकसमान • 16-14 विभाजित अर्धाली", body: "गीत में छंद और तुकांत का नियम एकल-छंद (दोहा/चौपाई/ग़ज़ल) से व्यापक व लचीला होता है:\n① मुखड़ा व पूरक पंक्ति (सम नियम): मुखड़े की पंक्तियाँ तथा प्रत्येक अन्तरे की समापन (पूरक) पंक्ति एक ही मात्रा-भार/मापनी और एक ही तुक (तुकांतता) में बँधी होती हैं।\n② अन्तरे की शेष पंक्तियों का स्वतंत्र नियम: अन्तरे की आरंभिक पंक्तियाँ मुखड़े के छंद से भिन्न मात्रा या मापनी में भी हो सकती हैं—शर्त केवल इतनी है कि वही छांदस व तुकांत नियम गीत के आरंभ से अंत तक सभी अन्तरों में एकसमान निभाया जाए।\n③ विभाजित चरण / अर्धाली विन्यास (जैसे 16+14 लावणी): यदि सम्पूर्ण गीत 16-14 (30 मात्रा) के लावणी/कुकुभ/ताटंक या 16-12 (28 मात्रा) के सार आदि छंद पर है, और कवि मुखड़े व पूरक पंक्ति में 30 मात्रा एक पंक्ति में लिखे तथा अन्तरों में 16 व 14 मात्रा की अर्धालियों को अलग-अलग पंक्तियों में रखे (16, 14, 16, 14 + 30), तो यह पूर्णतः शुद्ध व कलात्मक गीत-शिल्प है—इसे मात्रा-दोष नहीं माना जाता।\n④ गीत की तुकांत व्यवस्था: मुखड़ा व सभी अन्तरों की पूरक पंक्तियाँ परस्पर तुकांत (A) होती हैं। प्रत्येक अन्तरे की भीतर की पंक्तियों का अपना स्वतंत्र तुकांत क्रम (BB, BBB, BB-CC, BCBC या विभाजित चरण में सम-अर्धाली X-B-Y-B) होता है, जो सभी अन्तरों में एकरूप रहता है।" }
  ];

  var GHAZAL_PATHSHALA_MODULES = [
    { id: "gz_1", title: "अध्याय 1: ग़ज़ल क्या है? — अर्थ, परंपरा व शिल्प-सौंदर्य", sub: "स्वतंत्र शेरों की माला जो एक बहर, क़ाफ़िया व रदीफ़ में गुँथी हो", body: "ग़ज़ल अरबी-फ़ारसी से उर्दू और हिंदी में आई विश्व की सर्वाधिक लोकप्रिय शिल्पबद्ध काव्य विधा है। इसका शाब्दिक अर्थ 'प्रेयसी से संवेदनशील संवाद' है, परंतु आधुनिक ग़ज़ल जीवन, दर्शन, समाज, राजनीति, प्रेम और मानवीय पीड़ा के हर रंग को व्यक्त करती है।\n• विशेषता: ग़ज़ल का हर शेर अर्थ में पूर्ण व स्वतंत्र (अपने आप में एक मुकम्मल कविता) होता है, पर सभी शेर एक ही बहर (मापनी), समान क़ाफ़िया और समान रदीफ़ से बँधे होते हैं।" },
    { id: "gz_2", title: "अध्याय 2: ग़ज़ल के 10 अनिवार्य अंग (शिल्प-शब्दावली)", sub: "मिसरा, शेर, मतला, हुस्न-ए-मतला, मक़्ता, क़ाफ़िया, रदीफ़, ज़मीन, बह्र", body: "1. मिसरा: ग़ज़ल की एक पंक्ति (पहली पंक्ति = मिसरा-ए-ऊला, दूसरी = मिसरा-ए-सानी)।\n2. शेर: दो मिसरों का एक स्वतंत्र युग्म। एक पूर्ण ग़ज़ल में कम से कम 5 शेर (10 मिसरे) होने चाहिए।\n3. मतला: ग़ज़ल का पहला शेर जिसके दोनों मिसरों में क़ाफ़िया व रदीफ़ हो।\n4. हुस्न-ए-मतला (मतला-ए-सानी): मतले के बाद दूसरा शेर जिसके भी दोनों मिसरों में क़ाफ़िया-रदीफ़ हो।\n5. मक़्ता: ग़ज़ल का अंतिम शेर जिसमें शायर अपना उपनाम (तख़ल्लुस) सार्थक रूप से पिरोता है।\n6. बहर (वज़्न/मापनी): सभी मिसरों का एकसमान लयात्मक मात्राक्रम।\n7. रदीफ़ (पदांत): क़ाफ़िया के बाद प्रत्येक तुकांत मिसरे के अंत में अक्षरशः दोहराए जाने वाले शब्द।\n8. क़ाफ़िया (समांत): रदीफ़ से ठीक पहले आने वाले समान ध्वनि वाले तुकांत शब्द।\n9. ज़मीन: बहर + क़ाफ़िया + रदीफ़ का संयुक्त ढाँचा।\n10. शाह-बेत (हासिल-ए-ग़ज़ल): पूरी ग़ज़ल का सर्वश्रेष्ठ, सबसे यादगार शेर।" },
    { id: "gz_3", title: "अध्याय 3: ग़ज़ल लिखने के 6 व्यावहारिक चरण (Step-by-Step)", sub: "शुरुआत से मुकम्मल ग़ज़ल तक का सटीक मार्ग", body: "चरण 1 — बहर (मापनी) चुनें: शुरुआत में सरल व गेय बहर चुनें—जैसे बह्र-ए-हज़ज (१२२२×4), बह्र-ए-रमल महज़ूफ़ (२१२२×3+२१२) या बह्र-ए-मुतक़ारिब (१२२×4)।\nचरण 2 — ज़मीन (क़ाफ़िया + रदीफ़) तय करें: पहले 7–8 शुद्ध क़ाफ़िये (जैसे रात/बात/साथ/बरसात/मुलाक़ात) और एक स्वाभाविक रदीफ़ (जैसे 'चाहिए' या 'याद है') काग़ज़ पर लिख लें।\nचरण 3 — मतला गढ़ें: पहले शेर के दोनों मिसरों को उसी बहर, क़ाफ़िया और रदीफ़ में बाँधें।\nचरण 4 — आगे के शेर कहें: प्रत्येक शेर के पहले मिसरे (ऊला) में बात उठाएँ (रदीफ़-क़ाफ़िया नहीं) और दूसरे मिसरे (सानी) में क़ाफ़िया-रदीफ़ के साथ मर्मस्पर्शी निष्कर्ष (चोट) दें।\nचरण 5 — तक़्तीअ व तुकांत जाँचें: इस ऐप के ‘⚖️ गणक व सुधारक’ में पूरी ग़ज़ल डालकर हर मिसरे की बहर, मात्रा-पतन, रदीफ़ और क़ाफ़िया दोष की जाँच करें।\nचरण 6 — मक़्ता रचें: अंतिम शेर में अपना तख़ल्लुस स्वाभाविक रूप से लाएँ।" },
    { id: "gz_4", title: "अध्याय 4: ग़ज़ल के 7 गंभीर दोष (जिनसे हर शायर को बचना चाहिए)", sub: "शुतुरगुर्बा, तनाफ़ुर, ईता, दो-लख़्त शेर, रदीफ़-भंग, नुक़्ता व बह्र-भंग", body: "① बह्र-भंग (ख़ारिज-अज़-बह्र): किसी मिसरे में मात्रा कम-ज़्यादा होना या वज़्न टूटना।\n② रदीफ़-भंग: रदीफ़ में वर्तनी या लिंग/वचन बदलना (जैसे ‘चाहिए’ की जगह ‘चाहिये’ या ‘आता है’ की जगह ‘आती है’)।\n③ ईता दोष (क़ाफ़िया दोष): एक ही क़ाफ़िया शब्द दोहराना, या केवल ‘ता/ना/दार’ प्रत्यय मिलाना (जैसे ‘रोता/गाता’ दोष है; ‘रोता/सोता’ शुद्ध है)।\n④ दो-लख़्त शेर: शेर के पहले और दूसरे मिसरे में अर्थ का संबंध न जुड़ना।\n⑤ शुतुरगुर्बा दोष: एक ही शेर में ‘तू’ और ‘आप’ या ‘हम’ और ‘मैं’ का बेमेल व्याकरणिक प्रयोग।\n⑥ तनाफ़ुर दोष: ऐसे शब्दों को पास-पास रखना जिनका उच्चारण कठिन हो।\n⑦ नुक़्ता अशुद्धि: ग़ज़ल में क़, ख़, ग़, ज़, फ़ के सही उच्चारण व नुक़्ते की अनदेखी।" },
    { id: "gz_5", title: "अध्याय 5: ‘गीतिका (विधा)’ बनाम ‘ग़ज़ल’ (2 समानताएँ व 7 भिन्नताएँ)", sub: "काव्य चौपाल का प्रामाणिक तुलनात्मक विश्लेषण", body: "【समानताएँ】\n1. दोनों में मुखड़ा/मतला, युग्म/शेर, तुकान्तता और कहन की अवधारणा एक जैसी है।\n2. दोनों शिल्पबद्ध, अनुशासित और लयात्मक काव्य विधाएँ हैं।\n\n【7 प्रमुख भिन्नताएँ】\n1. लय आधार: गीतिका हिंदी मात्रिक/वर्णिक छंदों पर (संख्या हज़ारों में); ग़ज़ल उर्दू बहरों पर (संख्या सीमित)।\n2. भाषा संस्कार: गीतिका में हिंदी की प्रधानता; ग़ज़ल में उर्दू की प्रधानता।\n3. व्याकरण: गीतिका में हिंदी व्याकरण अनिवार्य; ग़ज़ल में उर्दू व्याकरण अनिवार्य।\n4. वस्ल व पुच्छ-लोप: गीतिका में अलिफ़-वस्ल और हर्फ़-ए-ख़ारिज अमान्य; ग़ज़ल में मान्य।\n5. स्वर-समांत: गीतिका में केवल स्वर-समांत पचनीय मात्र (व्यंजन सहित श्रेष्ठ); ग़ज़ल में केवल स्वर-समांत भी मान्य/अनुकरणीय।\n6. नुक़्ता: गीतिका में अधोबिंदु (नुक़्ता) अनिवार्य नहीं; ग़ज़ल में अनिवार्य।\n7. आँगन: गीतिका में आँगन हिंदी का है जिसमें उर्दू शब्द अतिथि हैं; ग़ज़ल में आँगन उर्दू का है।" },
    { id: "gz_6", title: "अध्याय 6: मानक संपूर्ण ग़ज़ल उदाहरण (तक़्तीअ सहित)", sub: "दुष्यंत कुमार एवं मिर्ज़ा ग़ालिब की कालजयी ग़ज़लें", body: "【उदाहरण 1 — दुष्यंत कुमार (बह्र-ए-रमल मुसम्मन महज़ूफ़: २१२२ २१२२ २१२२ २१२)】\nहो गई है पीर पर्वत-सी पिघलनी चाहिए,\nइस हिमालय से कोई गंगा निकलनी चाहिए।  (मतला • क़ाफ़िया: पिघलनी/निकलनी • रदीफ़: चाहिए)\n\nआज यह दीवार पर्दों की तरह हिलने लगी,\nशर्त लेकिन थी कि ये बुनियाद हिलनी चाहिए।\n\nसिर्फ़ हंगामा खड़ा करना मेरा मक़सद नहीं,\nसारी कोशिश है कि ये सूरत बदलनी चाहिए।\n\nमेरे सीने में नहीं तो तेरे सीने में सही,\nहो कहीं भी आग, लेकिन आग जलनी चाहिए।\n\n【उदाहरण 2 — मिर्ज़ा ग़ालिब (बह्र-ए-हज़ज मुसम्मन सालिम: १२२२ × 4)】\nहज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले,\nबहुत निकले मिरे अरमान लेकिन फिर भी कम निकले।  (मतला • क़ाफ़िया: दम/कम • रदीफ़: निकले)\n\nनिकलना ख़ुल्द से आदम का सुनते आए हैं लेकिन,\nबहुत बे-आबरू होकर तिरे कूचे से हम निकले।" }
  ];

  var OTHER_PADYA_VIDHAS = [
    { id: "vp_geetika_vidha", name: "गीतिका (विधा) — [‘गीतिका छंद’ से भिन्न]", sub: "हिंदी की स्वतंत्र मुखड़ा-युग्म गेय विधा • किसी भी हिंदी छंद/मापनी पर आधारित", simpleDef: "हिंदी भाषा, हिंदी व्याकरण और हिंदी छंद-परंपरा (मात्रिक, वर्णिक या वाचिक) पर आधारित मुखड़ा व युग्मों की अनुशासित, गेय काव्य विधा।", structure: "1 मुखड़ा (दोनों पंक्तियाँ तुकांत) + आगे के युग्म (प्रत्येक युग्म की दूसरी पंक्ति मुखड़े के समांत व पदांत से मिलती है)। यह किसी भी हिंदी छंद (विधाता, गीतिका छंद, हरिगीतिका, सारस, वाचिक भुजंगप्रयात आदि) पर लिखी जा सकती है।", rules: "• हिंदी भाषा और हिंदी व्याकरण की प्रधानता।\n• अलिफ़-वस्ल और पुच्छ-लोप (हर्फ़-ए-ख़ारिज) मान्य नहीं हैं।\n• नुक़्ता अनिवार्य नहीं • व्यंजन सहित पूर्ण समांत श्रेष्ठ है।", example: "समय की' भट्ठी में' तप बनी जो, हमारे’ गीतों की’ सर्जना है।\nसुरों में' शब्दों में' जो घुली है, व्यथित मनुजता की' वेदना है। — राहुल द्विवेदी ‘स्मित’" },
    { id: "vp_navgeet", name: "नवगीत (विधा)", sub: "लोक-लय + आधुनिक यथार्थ व ताज़े जीवंत बिंब", simpleDef: "पारंपरिक गीत की लोक-लय को जीवित रखते हुए आधुनिक जीवन के यथार्थ, पीड़ा और ताज़े बिंबों को अभिव्यक्त करने वाली समकालीन विधा।", structure: "मुखड़ा (टेक) + 2 या 3 सघन बिंब-प्रधान अंतरे।", rules: "• घिसी-पिटी उपमाओं के स्थान पर नवीन, जीवंत व लोकधर्मी बिंब।\n• लयात्मकता के साथ समकालीन यथार्थ की पैनी दृष्टि।", example: "पाँव में छाले लिए, धूप का जंगल चला,\nशाम की चौपाल पर, दीप आशा का जला।" },
    { id: "vp_muktak", name: "मुक्तक (विधा)", sub: "4 पंक्तियाँ • AABA तुक-विधान (1, 2 व 4 तुकांत; 3 अतुकांत)", simpleDef: "चार पंक्तियों की ऐसी स्वतंत्र और आत्मनिर्भर रचना जो किसी पूर्व संदर्भ के बिना पूरा भाव या मार्मिक चोट दे दे।", structure: "4 पंक्तियाँ • समान मात्राभार/लय • पंक्ति 1, 2 और 4 तुकांत (AABA) तथा पंक्ति 3 अतुकांत।", rules: "• पहली दो पंक्तियाँ पृष्ठभूमि, तीसरी मोड़ और चौथी पंक्ति में मार्मिक निष्कर्ष।", example: "कोई दीवाना कहता है, कोई पागल समझता है (A)\nमगर धरती की बेचैनी को बस बादल समझता है (A)\nमैं तुझसे दूर कैसा हूँ, तू मुझसे दूर कैसी है (B)\nये तेरा दिल समझता है या मेरा दिल समझता है (A)" },
    { id: "vp_qata", name: "क़ता (विधा)", sub: "4 मिसरे (2 शेर) • ABCB तुक-विधान (पंक्ति 2 व 4 तुकांत)", simpleDef: "चार मिसरों की एक ही बहर में बँधी रचना जिसमें चारों पंक्तियाँ मिलकर एक ही विचार को पूरा करती हैं।", structure: "4 मिसरे • समान बहर • पंक्ति 2 और 4 में क़ाफ़िया-रदीफ़ (ABCB); पंक्ति 1 व 3 अतुकांत।", rules: "• चारों मिसरे अर्थ की दृष्टि से एक सूत्र में जुड़े हों; मतला अनिवार्य नहीं।", example: "रौशनी की तलाश में निकला (A)\nहर अँधेरे से जा टकराया (B)\nजब हृदय में ही दीप जलने लगा (C)\nतब सवेरा स्वयं चला आया (B)" },
    { id: "vp_nazm", name: "नज़्म (विधा)", sub: "एक केंद्रीय विषय व शीर्षक पर क्रमिक विकास • पाबंद, मुअर्रा व आज़ाद", simpleDef: "किसी एक विषय, विचार या कथा पर शीर्षक सहित क्रमिक रूप से लिखी गई सुसंगठित काव्य विधा।", structure: "तीन भेद: (1) पाबंद नज़्म (बहर व क़ाफ़िया सहित), (2) मुअर्रा नज़्म (बहर में पर बिना क़ाफ़िया), (3) आज़ाद नज़्म (मुक्त पंक्तियाँ, आंतरिक लय सहित)।", rules: "• एक स्पष्ट शीर्षक और आरंभ से अंत तक एक ही विषय का क्रमिक विस्तार।", example: "फ़ैज़ अहमद फ़ैज़ — ‘मुझसे पहली सी मुहब्बत मिरे महबूब न माँग’।" },
    { id: "vp_kavita", name: "कविता / अतुकांत मुक्तछंद (विधा)", sub: "आंतरिक लय, बिंब, प्रतीक व संवेदना की स्वतंत्र अभिव्यक्ति", simpleDef: "मात्राओं या तुक के बाहरी बंधन से मुक्त होकर आंतरिक लय, बिंब, व्यंजना और संवेदना पर आधारित कलात्मक काव्य रचना।", structure: "लघु या दीर्घ अतुकांत पंक्तियाँ जिनमें भावानुकूल विराम व आंतरिक संगीत होता है।", rules: "• केवल गद्य को तोड़कर लिखना कविता नहीं—बिंब, प्रतीक, व्यंजना और मर्मस्पर्शी भाव अनिवार्य हैं।", example: "वह तोड़ती पत्थर; देखा मैंने उसे इलाहाबाद के पथ पर — सूर्यकांत त्रिपाठी ‘निराला’" },
    { id: "vp_haiku", name: "हाइकु, तांका व सेदोका (लघु वर्णिक विधाएँ)", sub: "हाइकु (5-7-5 = 17 वर्ण) • तांका (5-7-5-7-7 = 31 वर्ण)", simpleDef: "अल्प शब्दों में प्रकृति या जीवन का सूक्ष्म बिंब खींचने वाली लघु वर्णिक काव्य विधाएँ।", structure: "• हाइकु: 3 पंक्तियाँ (5 + 7 + 5 = 17 वर्ण) • तांका: 5 पंक्तियाँ (5+7+5+7+7 = 31 वर्ण) • सेदोका: 6 पंक्तियाँ (5+7+7+5+7+7 = 38 वर्ण)।", rules: "• मात्राएँ नहीं, केवल पूर्ण वर्ण (अक्षर) गिने जाते हैं; आधा व्यंजन नहीं गिना जाता।", example: "सूरज उगा (5) / फूलों ने मुस्कान दी (7) / भोर जाग उठी (5)" }
  ];

  var GADYA_VIDHAS = [
    { id: "vg_kahani", name: "कहानी", sub: "कथानक, पात्र, संवाद, देशकाल, भाषा व उद्देश्य", body: "जीवन के किसी मार्मिक प्रसंग, द्वंद्व या संवेदना का रोचक कथात्मक चित्रण। इसके 6 तत्व हैं—कथानक, पात्र-चरित्र, कथोपकथन (संवाद), देशकाल-वातावरण, भाषा-शैली और उद्देश्य।" },
    { id: "vg_laghukatha", name: "लघुकथा", sub: "संक्षिप्त आकार • तीक्ष्ण अंत व गहरा सामाजिक संदेश", body: "कम से कम शब्दों में जीवन की किसी विसंगति या मानवीय सत्य पर सीधा प्रहार करने वाली आधुनिक गद्य विधा।" },
    { id: "vg_nibandh", name: "निबंध / साहित्यिक लेख", sub: "विषय का तार्किक, विचारात्मक व सुव्यवस्थित विवेचन", body: "किसी विषय पर लेखक के विचारों, अनुभवों और विश्लेषण की क्रमबद्ध प्रस्तुति (प्रस्तावना, विस्तार और उपसंहार)।" },
    { id: "vg_sansmaran", name: "संस्मरण एवं रेखाचित्र", sub: "स्मृति के आधार पर व्यक्ति या घटना का सजीव चित्रण", body: "लेखक द्वारा अपने जीवन में मिले किसी विशिष्ट व्यक्ति, स्थान या घटना का स्मृति के आधार पर आत्मीय शब्द-चित्र।" },
    { id: "vg_vyangya", name: "व्यंग्य", sub: "हास्य या तीखे कटाक्ष से सामाजिक विसंगतियों पर प्रहार", body: "समाज या व्यवस्था के पाखंड पर बुद्धिगत कटाक्ष के माध्यम से सुधार का संकेत देने वाली सशक्त गद्य विधा।" },
    { id: "vg_samiksha", name: "आलोचना / पुस्तक समीक्षा", sub: "कृति के गुण-दोष व शिल्प का निष्पक्ष मूल्यांकन", body: "किसी साहित्यिक कृति के भावपक्ष, कलापक्ष, भाषा-शिल्प और सामाजिक प्रासंगिकता का प्रामाणिक विवेचन।" }
  ];

  var VIDHA_COMPARISONS = [
    { id: "vc_chhand_vidha", title: "1. ‘छंद’ और ‘विधा’ में मूल अंतर", sub: "छंद = शिल्प/मापन का पैमाना • विधा = काव्य का संपूर्ण रूप/प्रकार", body: "• छंद (Meter): किसी पंक्ति में मात्राओं, वर्णों, यति और लय का गणितीय अनुशासन है (जैसे दोहा, चौपाई, विधाता छंद, गीतिका छंद, भुजंगप्रयात, बह्र-ए-हज़ज)।\n• विधा (Genre): रचना के संपूर्ण स्वरूप, भाव-संरचना और प्रस्तुति की शैली है (जैसे गीत, ग़ज़ल, गीतिका विधा, नवगीत, मुक्तक, नज़्म, क़ता, कविता, कहानी)।\n• उदाहरण: एक ही ‘विधाता छंद (१२२२×4)’ में कोई रचनाकार ‘ग़ज़ल’ भी लिख सकता है, ‘गीतिका विधा’ भी, ‘मुक्तक’ भी और ‘गीत’ भी!" },
    { id: "vc_geetika_diff", title: "2. ‘गीतिका छंद’ बनाम ‘गीतिका विधा’ — दोनों अलग-अलग हैं", sub: "एक 26-मात्रा का छंद है, दूसरी स्वतंत्र हिंदी काव्य-विधा", body: "• गीतिका छंद: 26 मात्राओं (14+12 यति, मापनी २१२२ २१२२ २१२२ २१२, अंत १ २) का एक निश्चित मात्रिक छंद है। जैसे— ‘हे प्रभो आनंददाता ज्ञान हमको दीजिए’।\n• गीतिका विधा: मुखड़ा और युग्मों वाली स्वतंत्र हिंदी काव्य-विधा है जो किसी भी हिंदी मात्रिक, वर्णिक या वाचिक छंद पर लिखी जा सकती है।" },
    { id: "vc_muktak_qata", title: "3. ‘मुक्तक’ बनाम ‘क़ता’", sub: "AABA (1, 2, 4 तुकांत) बनाम ABCB (2, 4 तुकांत)", body: "• मुक्तक: हिंदी की 4-पंक्ति रचना जिसमें 1, 2 और 4 पंक्तियाँ तुकांत (AABA) और तीसरी अतुकांत होती है।\n• क़ता: उर्दू की 4-मिसरों (2 शेरों) की रचना जिसमें केवल दूसरे और चौथे मिसरे में क़ाफ़िया-रदीफ़ (ABCB) होता है।" },
    { id: "vc_ghazal_nazm", title: "4. ‘ग़ज़ल’ बनाम ‘नज़्म’ और ‘गीत’ बनाम ‘नवगीत’", sub: "स्वतंत्र शेर बनाम एकसूत्र विषय • पारंपरिक लय बनाम यथार्थ बिंब", body: "• ग़ज़ल बनाम नज़्म: ग़ज़ल के हर शेर का विषय स्वतंत्र होता है, जबकि नज़्म का एक शीर्षक व एक ही केंद्रीय कथ्य आरंभ से अंत तक चलता है।\n• गीत बनाम नवगीत: गीत में पारंपरिक संगीतमय भावात्मकता प्रमुख है, जबकि नवगीत लोक-लय के भीतर समकालीन यथार्थ और नवीन ताज़े बिंबों को व्यक्त करता है।" }
  ];

  var MATRIK_THEORY_TOPICS = [
    { id: "mt_0", title: "मापनीयुक्त मात्रिक छंद की 4 आधारभूत विशेषताएँ (आचार्य ओम नीरव)", sub: "वाचिक मापनी, यति-तुकांत, सुनिश्चित लय व केवल-गुरु (22×4) अमान्यता", body: "(क) मापनीयुक्त मात्रिक छंदों में ‘वाचिक मापनी’ प्रयुक्त होती है जिसमें उच्चारण के अनुरूप ‘वाचिक भार’ का प्रयोग किया जाता है—अर्थात् लय को ध्यान में रखते हुए मापनी के किसी भी गुरु (2) के स्थान पर दो लघु (11) का प्रयोग किया जा सकता है। विशेष: मापनीयुक्त वर्णिक छंदों में ‘वर्णिक मापनी’ प्रयुक्त होती है जिसमें किसी गुरु (2) के स्थान पर दो लघु (11) प्रयोग करने की छूट कदापि नहीं होती।\n(ख) इन छंदों की मापनी समझ लेने के बाद केवल यति और तुकांत ही समझना शेष रह जाता है, अन्य कुछ समझने की आवश्यकता नहीं रहती।\n(ग) ‘मापनीमुक्त छंदों’ की तुलना में ‘मापनीयुक्त छंदों’ की लय साधना अधिक सरल होता है क्योंकि एक मापनी से केवल एक ही सुनिश्चित लय बनती है।\n(घ) केवल गुरु स्वरों पर आधारित मापनी (जैसे 22 22 22 22) प्रामाणिक नहीं है क्योंकि इससे एक से अधिक लय बन जाती हैं तथा स्वरक (रुक्न) 121 को भी 22 मानना पड़ जाता है जो स्वरकों के मूल सिद्धांत के विरुद्ध है। अतः हाकलि/मानव, चौपाई, पदपादाकुलक/राधेश्यामी, लावणी, विष्णुपद, सार आदि छंदों को ‘मापनीमुक्त छंदों’ के वर्ग में सम्मिलित किया गया है।" },
    { id: "mt_1", title: "मात्रा गणना के आधारभूत नियम (लघु 1 व गुरु 2)", sub: "ह्रस्व, दीर्घ, अनुस्वार, चंद्रबिंदु, संयुक्ताक्षर व म्ह/न्ह/ल्ह अपवाद", body: "• लघु (1 मात्रा): अ, इ, उ, ऋ तथा चंद्रबिंदु (ँ) वाले ह्रस्व अक्षर (जैसे: हँस = 1+1 = 2) तथा अवधी/ब्रज के ‘नहिं’, ‘दुहुं’ (1+1 = 2)।\n• गुरु (2 मात्रा): आ, ई, ऊ, ए, ऐ, ओ, औ, अनुस्वार (ं) और विसर्ग (ः) वाले अक्षर।\n• संयुक्ताक्षर नियम: आधे व्यंजन से ठीक पहले वाला लघु अक्षर गुरु (2) हो जाता है (सत्य = सत्(2)+य(1) = 3), पर शब्द के प्रारंभ में आधा अक्षर भार नहीं बढ़ाता (प्रेम = 2+1 = 3)।\n• म्ह / न्ह / ल्ह अपवाद: ‘तुम्हें (12)’, ‘तुम्हारी (122)’, ‘जिन्हें (12)’, ‘कन्हैया (122)’, ‘मल्हार (121)’ में पूर्ववर्ती अक्षर लघु (1) ही रहता है।" },
    { id: "mt_2", title: "17 प्रमुख मापनीयुक्त मात्रिक छंद (मात्रा क्रम 14 से 28)", sub: "मधुमालती से विधाता तक की संपूर्ण सूची", body: "• 14 मात्रा: (1) मधुमालती (२२१२×2), (2) विजात (१२२२×2), (3) मनोरम (२१२२×2)\n• 18 मात्रा: (4) शक्ति (१२२×3+१२)\n• 19 मात्रा: (5) पीयूष वर्ष / आनंद वर्धक (२१२२×2+२१२), (6) सुमेरु (१२२२×2+१२२), (7) सगुण (१२२×3+१२१)\n• 20 मात्रा: (8) शास्त्र (१२२२×2+१२२१)\n• 21 मात्रा: (9) सिन्धु (१२२२×3)\n• 22 मात्रा: (10) बिहारी (२२१ १२२१ १२२१ १२२)\n• 24 मात्रा: (11) दिगपाल / मृदुगति (२२१ २१२२ × 2), (12) सारस (२११२×4)\n• 26 मात्रा: (13) गीतिका (२१२२×3+२१२), (14) गीता (२२१२×3+२२१)\n• 27 मात्रा: (15) शुद्ध गीता (२१२२×3+२१२१)\n• 28 मात्रा: (16) हरिगीतिका (११२१२×4) / श्रीगीतिका (२२१२×4) / मिश्रितगीतिका, (17) विधाता (१२२२×4)।" },
    { id: "mt_3", title: "वाचिक छंद क्या हैं? (मौलिक एवं मिश्रित मापनी)", sub: "वर्णवृत्त में गुरु (2) के स्थान पर 11 की उच्चारण-छूट", body: "• लयात्मक मात्राक्रम को ‘मापनी’ कहते हैं। जब किसी वर्णवृत्त में उच्चारणानुसार गुरु (2) के स्थान पर दो लघु (11) की छूट ली जाती है, तो वह ‘वाचिक छंद’ कहलाता है (जैसे स्रग्विणी → वाचिक स्रग्विणी, भुजंगप्रयात → वाचिक भुजंगप्रयात)।\n• मौलिक मापनी: एक ही स्वरक की 2, 3, 4 या 8 आवृत्तियाँ। मिश्रित मापनी: भिन्न स्वरकों के संयोग से बनी मापनी।" },
    { id: "mt_4", title: "स्पष्टता: ‘गीतिका छंद’ और ‘गीतिका विधा’ अलग-अलग हैं", sub: "दोनों को कभी एक न मानें", body: "• गीतिका छंद: 26 मात्राओं का मापनीयुक्त सम मात्रिक छंद (14+12 यति, मापनी २१२२ २१२२ २१२२ २१२, 3, 10, 17, 24वीं मात्रा लघु)।\n• गीतिका विधा: हिंदी की स्वतंत्र गेय काव्य-विधा (मुखड़ा + युग्म) जो किसी भी हिंदी छंद पर लिखी जा सकती है।" }
  ];

  var VARNIK_THEORY_TOPICS = [
    { id: "vt_1", title: "गण-सूत्र ‘यमाताराजभानसलगा’ (8 शास्त्रीय गण)", sub: "तीन-तीन वर्णों के समूह से वर्णवृत्त की रचना", body: "• यगण (यमाता) = १ २ २ • मगण (मातारा) = २ २ २ • तगण (ताराज) = २ २ १ • रगण (राजभा) = २ १ २ • जगण (जभान) = १ २ १ • भगण (भानस) = २ १ १ • नगण (नसल) = १ १ १ • सगण (सलगा) = १ १ २। (ल = लघु 1, गा = गुरु 2)" },
    { id: "vt_2", title: "शुद्ध वर्णिक छंद में ‘11 → 2’ की छूट नहीं होती (+ पादांत गुरु विकल्प)", sub: "वर्णवृत्त बनाम वाचिक छंद का अंतर", body: "• शुद्ध वर्णवृत्त में प्रत्येक चरण की वर्ण-संख्या और गण-क्रम अक्षरशः निश्चित होता है; इसमें 2 की जगह 11 नहीं रख सकते।\n• पादांत गुरु विकल्प: शास्त्रीय वर्णवृत्त में चरण के अंतिम लघु वर्ण को आवश्यकतानुसार गुरु (गा) माना जा सकता है।" },
    { id: "vt_3", title: "घनाक्षरी / कवित्त परिवार — परिभाषा, नियम एवं 12 शास्त्रीय भेद (30 से 33 वर्ण)", sub: "मुक्त वर्णिक छंद • आधे अक्षर की गणना नहीं • पद-सानुप्रास व यति विधान", body: "परिभाषा: घनाक्षरी वर्णवृत्ति का अत्यंत लोकप्रिय मुक्तक (मुक्त वर्णिक) छंद है। इसमें प्रत्येक चरण में 30 से 33 वर्ण होते हैं, चार चरण (पद) होते हैं और चारों चरण समतुकांत होते हैं। वर्णिक छंदों में आधे (हलंत/संयुक्त) अक्षर की गणना नहीं होती।\n• पद-सानुप्रास: जब चरण की प्रत्येक 8-8 वर्ण की यति पर अन्त्यानुप्रास की भाँति आंतरिक तुक/अनुप्रास आए, तो उसे ‘पद सानुप्रास’ कहते हैं (जैसे विजया, कृपाण व हरिहरण घनाक्षरी में)।\n\n【वर्ण-संख्या के आधार पर 12 प्रमुख भेद】\n• 30 वर्ण: (1) सूर घनाक्षरी — 8, 8, 8, 6 यति (अंत लघु/गुरु स्वैच्छिक)\n• 31 वर्ण (16, 15 या 8, 8, 8, 7 यति):\n  (2) मनहरण घनाक्षरी — अंत गुरु (२) अनिवार्य (१२ श्रेष्ठ)\n  (3) जनहरण घनाक्षरी — प्रथम 30 वर्ण लघु + 31वाँ अंतिम वर्ण गुरु (२)\n  (4) कलाधर घनाक्षरी — गुरु-लघु (२१) की 15 आवृत्ति + अंत गुरु (२)\n• 32 वर्ण (16, 16 या 8, 8, 8, 8 यति):\n  (5) रूप घनाक्षरी — अंत गुरु-लघु (२ १)\n  (6) जलहरण घनाक्षरी — अंत दो लघु (१ १)\n  (7) मदन घनाक्षरी — अंत दो गुरु (२ २)\n  (8) डमरू घनाक्षरी — सभी 32 वर्ण लघु (बिना मात्रा के)\n  (9) विजया घनाक्षरी — अंत लघु-गुरु (१ २) या नगण (१ १ १) + पद सानुप्रास\n  (10) कृपाण घनाक्षरी — अंत गुरु-लघु (२ १) + पद सानुप्रास\n  (11) हरिहरण घनाक्षरी — अंत दो लघु (१ १) + पद सानुप्रास\n• 33 वर्ण: (12) देव घनाक्षरी — 8, 8, 8, 9 यति, अंत तीन लघु / नगण (१ १ १)।" }
  ];

  var URDU_AROOZ_TOPICS = [
    { id: "ua_1", title: "इल्म-ए-अरूज़ का आधार — उच्चारण (तलफ़्फ़ुज़)", sub: "मुतहर्रिक (1) और साकिन सहित हर्फ़ (2)", body: "उर्दू काव्यशास्त्र में बहर (वज़्न) की गणना उच्चारण (तलफ़्फ़ुज़) पर आधारित होती है। 1 = लघु (मुतहर्रिक) और 2 = गुरु (दीर्घ या साकिन सहित)।" },
    { id: "ua_2", title: "सबब, वतद और 8 मूल रुक्न (अफ़ाईल)", sub: "जिनसे सभी 19 मूल बहरें बनती हैं", body: "• सबब-ए-ख़फ़ीफ़ = 2 • सबब-ए-सक़ील = 11 • वतद-ए-मजमूआ = 12 • वतद-ए-मफ़रूक़ = 21।\n• 8 मूल रुक्न: फ़ऊलुन (122), फ़ाइलुन (212), मफ़ाईलुन (1222), फ़ाइलातुन (2122), मुस्तफ़इलुन (2212), मफ़ऊलातु (2221), मफ़ाइलतुन (12112), मुतफ़ाइलुन (11212)।" },
    { id: "ua_3", title: "सालिम, मुरक़्क़ब और मुज़ाहिफ़ बहरें (आवृत्ति भेद)", sub: "मुरब्बा (2), मुसद्दस (3), मुसम्मन (4), मुज़ाइफ़ (8)", body: "• 19 मूल बहरें: 7 मुफ़रद (एक रुक्न की आवृत्ति) और 12 मुरक़्क़ब (दो भिन्न रुक्नों का मेल)।\n• आवृत्ति भेद: मुरब्बा (2 बार), मुसद्दस (3 बार), मुसम्मन (4 बार), मुज़ाइफ़ (8 बार)।" },
    { id: "ua_4", title: "अलिफ़-वस्ल और हर्फ़-ए-ख़ारिज (पुच्छ-लोप)", sub: "उर्दू तक़्तीअ की विशेष छूटें", body: "• अलिफ़-वस्ल: दो शब्दों को मिलाकर उच्चारण करना (जैसे ‘आख़िर इस’ = आ-ख़ि-रिस, ‘ख़याल अच्छा’ = ख़-या-लच्-छा)।\n• हर्फ़-ए-ख़ारिज: मिसरे के अंत में अतिरिक्त साकिन अक्षर का वज़्न में समाहित होना।" }
  ];

  var URDU_PATAN_TOPICS = [
    { id: "up_1", title: "नियम 1: किन स्वरों का मात्रा-पतन मान्य है? (चिह्न: ' या ’)", sub: "केवल आ, ई, ऊ, ए, ओ (ा, ी, ू, े, ो)", body: "उच्चारण के प्रवाह में केवल दीर्घ स्वर आ, ई, ऊ, ए, ओ को गिराकर लघु (1) पढ़ा जा सकता है। इस ऐप में अक्षर के बाद ' या ’ लगाने पर वह तुरंत 1 गिना जाएगा।" },
    { id: "up_2", title: "नियम 2: किन अक्षरों का मात्रा-पतन वर्जित है?", sub: "ऐ, औ, अनुस्वार व संयुक्ताक्षर-गुरु का पतन नहीं होता", body: "• ‘ऐ’ (ै), ‘औ’ (ौ) और अनुस्वारयुक्त दीर्घ अक्षर का मात्रा-पतन वर्जित है (‘है/हैं/मैं/यों’ अपवाद हैं)।\n• संयुक्ताक्षर से बने गुरु (जैसे ‘सच्चा’ में सच्=2) को कभी लघु नहीं किया जा सकता।" },
    { id: "up_3", title: "नियम 3: स्थान नियम, विशेष शब्द व तस्कीन-ए-औसत", sub: "अंतिम अक्षर • कोई/मेरा/तेरा • ने'+न → 2", body: "• सामान्यतः शब्द के अंतिम दीर्घ स्वर का मात्रा-पतन होता है, मध्य का नहीं।\n• विशेष अपवाद: कोई, मेरा, तेरा, मेरी, तेरी, है, हैं, मैं, यों, यूँ।\n• तस्कीन-ए-औसत: मात्रा-पतन के बाद लघु + लघु मिलकर गुरु (2) बन सकते हैं (जैसे ‘जाने' न’ = जा(2) ने'न(2))।" },
    { id: "up_4", title: "नियम 4: ‘म्ह’, ‘न्ह’, ‘ल्ह’ महाप्राण अपवाद", sub: "तुम्हें (12), तुम्हारा (122), जिन्हें (12), मल्हार (121)", body: "‘म्ह’, ‘न्ह’, ‘ल्ह’ महाप्राण ध्वनियाँ हैं, अतः इनके पहले आने वाले ह्रस्व अक्षर पर संयुक्ताक्षर का गुरु भार नहीं पड़ता।" }
  ];

  var URDU_TUKANT_TOPICS = [
    { id: "ut_1", title: "रदीफ़ (पदांत) के अनिवार्य नियम", sub: "अक्षरशः समान पुनरावृत्ति • ग़ैर-मुरद्दफ़ ग़ज़ल", body: "• रदीफ़ मतला के दोनों मिसरों तथा शेष शेरों के दूसरे मिसरे के अंत में अक्षरशः दोहराई जाती है।\n• एक मात्रा या वर्तनी का भी अंतर (‘चाहिए’ बनाम ‘चाहिये’) रदीफ़ भंग दोष है।" },
    { id: "ut_2", title: "क़ाफ़िया (समांत), हर्फ़-ए-रवी और अलामत-ए-क़ाफ़िया", sub: "शुद्ध क़ाफ़िया कैसे जाँचें?", body: "• रदीफ़ से ठीक पहले आने वाले समान ध्वनि वाले तुकांत शब्द क़ाफ़िया हैं।\n• केवल अंतिम व्यंजन मिलना और पूर्व स्वर भिन्न होना (‘रात’ बनाम ‘मीत’) अशुद्ध क़ाफ़िया (अलामत भंग दोष) है।" },
    { id: "ut_3", title: "क़ाफ़िया के 5 प्रमुख दोष (एब-ए-क़ाफ़िया)", sub: "पुनरावृत्ति, ईता (प्रत्यय दोष), ह्रस्व-दीर्घ, अनुनासिक, नुक़्ता", body: "① पुनरावृत्ति दोष: एक ही क़ाफ़िया शब्द दोबारा आना।\n② ईता-ए-जली (प्रत्यय-मात्र दोष): केवल ‘ता/ना/दार’ प्रत्यय मिलना जबकि पूर्व ध्वनि भिन्न हो (‘रोता/गाता’ दोष है; ‘रोता/सोता’ शुद्ध है)।\n③ ह्रस्व-दीर्घ दोष: ‘मोती (ई)’ के साथ ‘ज्योति (इ)’ अशुद्ध है।\n④ अनुनासिक दोष: ‘कहाँ’ के साथ ‘कहा’ अशुद्ध है।\n⑤ नुक़्ता दोष: ग़ज़ल में ‘सज़ा’ और ‘सजा’ का मेल दोषपूर्ण माना जाता है।" }
  ];

  /* ---------------- G. DEEP CRAFT EVALUATION & 5-DIMENSIONAL DIAGNOSTIC ENGINE ---------------- */
  function findWordBoundarySplitAtMatra(tokens, targetMatra) {
    var sum = 0;
    for (var i = 0; i < tokens.length - 1; i++) {
      sum += tokens[i].weight;
      if (sum === targetMatra && tokens[i].wordIdx !== tokens[i + 1].wordIdx) return i + 1;
    }
    return -1;
  }

  function detectArddhasamOrSamMatrik(lineAnalyses) {
    if (!lineAnalyses.length) return null;
    var n = lineAnalyses.length;
    var lastThreeOf = function(la) { return (la.rawSeq || "").slice(-3); };
    var firstTwoOf = function(la) { return (la.rawSeq || "").slice(0, 2); };

    // 0. Check Admin-added Custom Maapni-Mukt rules first (exact matra + optional yati/ending)
    if (Array.isArray(window.KC_CUSTOM_MUKT_RULES) && window.KC_CUSTOM_MUKT_RULES.length) {
      for (var ci = 0; ci < window.KC_CUSTOM_MUKT_RULES.length; ci++) {
        var cr = window.KC_CUSTOM_MUKT_RULES[ci];
        if (!cr || !cr.matra) continue;
        var crMetaStr = String((cr.id || "") + " " + (cr.name || "") + " " + (cr.subType || ""));
        if (/m_kundaliya|m_chhappay|m_kundalini|m_doha|m_soratha|m_barvai|m_ullala|m_dohi|कुण्डलिया|कुंडलिया|छप्पय|कुण्डलिनी|दोहा|सोरठा|बरवै|उल्लाला|विषम|अर्द्धसम|अर्धसम/i.test(crMetaStr)) continue;
        var allTot = lineAnalyses.every(function(la) { return la.total === cr.matra; });
        if (!allTot) continue;
        var yOk = true;
        if (cr.yatiFirst > 0) {
          yOk = lineAnalyses.every(function(la) {
            return (la.charans.length >= 2 && la.charans[0].total === cr.yatiFirst) || findWordBoundarySplitAtMatra(la.tokens, cr.yatiFirst) !== -1;
          });
        }
        var eOk = true;
        if (cr.endSeq) {
          if (cr.endSeq.indexOf("!") === 0) {
            var forb = cr.endSeq.slice(1);
            eOk = lineAnalyses.every(function(la) { return (la.rawSeq || "").slice(-forb.length) !== forb; });
          } else {
            eOk = lineAnalyses.every(function(la) { return (la.rawSeq || "").slice(-cr.endSeq.length) === cr.endSeq; });
          }
        }
        if (yOk && eOk) {
          return { id: cr.id, name: cr.name, mode: "मापनी-मुक्त मात्रिक छंद (एडमिन संपादित)", formula: cr.formula || (cr.matra + " मात्रा"), note: cr.def || "" };
        }
      }
    }

    // 1. विषम मात्रिक: कुण्डलिया (6 चरण: 2 दल दोहा + 4 चरण रोला) एवं छप्पय (6 चरण: 4 रोला + 2 उल्लाला)
    if (n === 6) {
      var f2Doha = lineAnalyses.slice(0, 2).every(function(la) {
        return (la.charans.length === 2 && la.charans[0].total === 13 && la.charans[1].total === 11) || (la.total === 24 && findWordBoundarySplitAtMatra(la.tokens, 13) !== -1);
      });
      var l4Rola = lineAnalyses.slice(2, 6).every(function(la) { return la.total === 24; });
      if (f2Doha && l4Rola) return { id: "m_kundaliya", name: "कुण्डलिया छंद (विषम मात्रिक • 6 चरण • दोहा + रोला)", mode: "मापनी-मुक्त विषम मात्रिक", formula: "2 दल दोहा (13+11) + 4 चरण रोला (11+13 = 24 मात्रा)", note: "प्रथम व अंतिम शब्द एक समान तथा दोहे का चौथा चरण रोले के प्रथम चरण में दोहराया जाता है।" };
      var f4Rola = lineAnalyses.slice(0, 4).every(function(la) { return la.total === 24; });
      var l2Ull = lineAnalyses.slice(4, 6).every(function(la) { return la.total === 28 || la.total === 26; });
      if (f4Rola && l2Ull) return { id: "m_chhappay", name: "छप्पय छंद (विषम मात्रिक • 6 चरण • रोला + उल्लाला)", mode: "मापनी-मुक्त विषम मात्रिक", formula: "4 चरण रोला (24) + 2 दल उल्लाला (28/26)", note: "रोला व उल्लाला के संयोग से निर्मित 6 चरणों का छंद।" };
    }

    // 2. विषम मात्रिक: कुण्डलिनी (4 चरण: 2 दल दोहा 13+11 + 2 चरण अर्धरोला 11+13)
    if (n === 4) {
      var f2D = lineAnalyses.slice(0, 2).every(function(la) {
        return (la.charans.length === 2 && la.charans[0].total === 13 && la.charans[1].total === 11) || (la.total === 24 && findWordBoundarySplitAtMatra(la.tokens, 13) !== -1 && la.lastTwoW === "21");
      });
      var l2R = lineAnalyses.slice(2, 4).every(function(la) {
        return (la.charans.length === 2 && la.charans[0].total === 11 && la.charans[1].total === 13) || (la.total === 24 && findWordBoundarySplitAtMatra(la.tokens, 11) !== -1 && la.lastTwoW === "22");
      });
      if (f2D && l2R) {
        return { id: "m_kundalini", name: "कुण्डलिनी छंद (विषम मात्रिक • 4 चरण • दोहा + अर्धरोला)", mode: "मापनी-मुक्त विषम मात्रिक", formula: "2 दल दोहा (13+11) + 2 चरण अर्धरोला (11+13 = 24 मात्रा)", note: "दोहा के चौथे चरण से अर्धरोला का प्रारंभ होता है (पुनरावृत्ति); पुनरागमन ऐच्छिक है।" };
      }
      if (lineAnalyses[0].total === 13 && lineAnalyses[1].total === 11 && lineAnalyses[2].total === 13 && lineAnalyses[3].total === 11) {
        return { id: "m_doha", name: "दोहा छंद (अर्द्धसम मात्रिक • 13, 11, 13, 11)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "विषम चरण 13 + सम चरण 11 = 24 मात्रा (सम अंत २१)", note: "चार चरणों में लिखा गया शुद्ध दोहा छंद।" };
      }
      if (lineAnalyses[0].total === 11 && lineAnalyses[1].total === 13 && lineAnalyses[2].total === 11 && lineAnalyses[3].total === 13) {
        return { id: "m_soratha", name: "सोरठा छंद (अर्द्धसम मात्रिक • 11, 13, 11, 13)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "विषम चरण 11 + सम चरण 13 = 24 मात्रा (विषम अंत २१)", note: "दोहा का उलटा छंद—विषम चरणों (1 व 3) में तुक।" };
      }
      if (lineAnalyses[0].total === 12 && lineAnalyses[1].total === 7 && lineAnalyses[2].total === 12 && lineAnalyses[3].total === 7) {
        return { id: "m_barvai", name: "बरवै छंद (अर्द्धसम मात्रिक • 12, 7, 12, 7)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "विषम चरण 12 + सम चरण 7 = 19 मात्रा", note: "अवधी व हिंदी का प्रसिद्ध अर्द्धसम मात्रिक छंद।" };
      }
    }

    // 3. अर्द्धसम मात्रिक (2-पंक्ति दल रूप)
    var allDoha = lineAnalyses.every(function(la) {
      return (la.charans.length === 2 && la.charans[0].total === 13 && la.charans[1].total === 11) ||
        (la.total === 24 && findWordBoundarySplitAtMatra(la.tokens, 13) !== -1 && la.lastTwoW === "21");
    });
    if (allDoha) return { id: "m_doha", name: "दोहा छंद (अर्द्धसम मात्रिक • 13 + 11)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "विषम चरण 13 + सम चरण 11 = 24 मात्रा (सम अंत २१)", note: "दोहा के विषम चरणों में 13 और सम चरणों में 11 मात्राएँ होती हैं।" };
    if (lineAnalyses.every(function(la) { return (la.charans.length === 2 && la.charans[0].total === 11 && la.charans[1].total === 13); })) {
      return { id: "m_soratha", name: "सोरठा छंद (अर्द्धसम मात्रिक • 11 + 13)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "विषम 11 + सम 13 = 24 मात्रा", note: "दोहा का उलटा छंद—प्रथम अर्द्धाली में तुक।" };
    }
    if (lineAnalyses.every(function(la) { return (la.charans.length === 2 && la.charans[0].total === 12 && la.charans[1].total === 7) || (la.total === 19 && findWordBoundarySplitAtMatra(la.tokens, 12) !== -1); })) {
      return { id: "m_barvai", name: "बरवै छंद (अर्द्धसम मात्रिक • 12 + 7)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "विषम 12 + सम 7 = 19 मात्रा", note: "अवधी व हिंदी का मधुर अर्द्धसम मात्रिक छंद।" };
    }
    if (lineAnalyses.every(function(la) { return (la.charans.length === 2 && la.charans[0].total === 15 && la.charans[1].total === 13); })) {
      return { id: "m_ullala", name: "उल्लाला छंद (अर्द्धसम मात्रिक • 15 + 13)", mode: "मापनी-मुक्त अर्द्धसम मात्रिक", formula: "15 + 13 = 28 मात्रा", note: "प्रत्येक दल में 15 व 13 पर यति।" };
    }
    if (n === 3 && lineAnalyses[0].tokens.length === 5 && lineAnalyses[1].tokens.length === 7 && lineAnalyses[2].tokens.length === 5) {
      return { id: "v_haiku", name: "हाइकु (वर्णिक लघु विधा • 5 + 7 + 5 वर्ण)", mode: "वर्ण-संख्या विधान (17 वर्ण)", formula: "5 + 7 + 5 = 17 वर्ण", note: "तीन पंक्तियों व 17 वर्णों की बिंब-प्रधान विधा।" };
    }
    if (n === 5 && lineAnalyses[0].tokens.length === 5 && lineAnalyses[1].tokens.length === 7 && lineAnalyses[2].tokens.length === 5 && lineAnalyses[3].tokens.length === 7 && lineAnalyses[4].tokens.length === 7) {
      return { id: "v_tanka", name: "तांका (वर्णिक लघु विधा • 5 + 7 + 5 + 7 + 7 वर्ण)", mode: "वर्ण-संख्या विधान (31 वर्ण)", formula: "5 + 7 + 5 + 7 + 7 = 31 वर्ण", note: "पाँच पंक्तियों व 31 वर्णों की भाव-संवेदना प्रधान लघु काव्य विधा।" };
    }

    // 4. मापनी-मुक्त सम मात्रिक छंद (केवल प्रामाणिक मापनीमुक्त छंद — हरिगीतिका/गीतिका/शक्ति/बिहारी यहाँ नहीं!)
    var t0 = lineAnalyses[0].total;
    if (!lineAnalyses.every(function(la) { return la.total === t0; })) return null;

    if (t0 === 12 && lineAnalyses.every(function(la) { return la.lastTwoW === "21"; })) {
      return { id: "m_tomar", name: "तोमर छंद (मापनी-मुक्त सम मात्रिक • 12 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "12 मात्रा • अंत २ १", note: "12 मात्राओं का सम मात्रिक छंद।" };
    }
    if (t0 === 14) {
      return { id: "m_hakali", name: "हाकलि / मानव छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "14 मात्रा (तीन चौकल + द्विकल: 4+4+4+2)", note: "प्रत्येक चरण में 14 मात्राएँ; तीन चौकल अनिवार्य न हों तो मानव छंद।" };
    }
    if (t0 === 15) {
      return { id: "m_chaupai_hindi", name: "चौपई / जयकरी छंद (मापनी-मुक्त सम मात्रिक • 15 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "15 मात्रा • अंत २१ (गाल) अनिवार्य", note: "चौपाई से 1 मात्रा कम (15 मात्रा) व अंत में २१ अनिवार्य।" };
    }
    if (t0 === 16) {
      var allEnd21 = lineAnalyses.every(function(la) { return la.lastTwoW === "21"; });
      if (allEnd21) {
        return { id: "m_shringar", name: "श्रृंगार छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "16 मात्रा • आदि 3+2 व अंत 2+3", note: "16 मात्रा का श्रृंगार छंद (अंत में 2+3) — चौपाई में अंत 21 वर्जित है।" };
      }
      return { id: "m_chaupai", name: "चौपाई / पदपादाकुलक छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "16 मात्रा • अंत में २१ (गाल) वर्जित", note: "प्रत्येक चरण में 16 मात्राएँ; आदि में द्विकल व 16-मात्रा प्रवाह होने पर पदपादाकुलक।" };
    }
    if (t0 === 22) {
      var isRaas = lineAnalyses.every(function(la) { return (la.charans.length === 3 && la.charans[0].total === 8 && la.charans[1].total === 8 && la.charans[2].total === 6) || lastThreeOf(la) === "112"; });
      if (isRaas) return { id: "m_raas", name: "रास छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "22 मात्रा (8, 8, 6 पर यति • अंत ११२)", note: "चौपाई + 6 = 22 मात्रा का रास छंद।" };
      var isRadhika = lineAnalyses.every(function(la) { return (la.charans.length === 2 && la.charans[0].total === 13 && la.charans[1].total === 9) || findWordBoundarySplitAtMatra(la.tokens, 13) !== -1; });
      if (isRadhika) return { id: "m_radhika", name: "राधिका छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "22 मात्रा (13, 9 पर यति • यति से पहले व बाद में त्रिकल)", note: "13+9 यति वाला 22-मात्रा सम मात्रिक छंद।" };
      var isKundal = lineAnalyses.every(function(la) { return la.lastTwoW === "22"; });
      return { id: "m_kundal_udiyana", name: isKundal ? "कुण्डल छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)" : "उड़ियाना / कुण्डल छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "22 मात्रा (12, 10 पर यति • अंत २२ = कुण्डल / अंत २ = उड़ियाना)", note: "12+10 यति वाला 22-मात्रा सम मात्रिक छंद।" };
    }
    if (t0 === 23) {
      return { id: "m_nishchal", name: "निश्चल छंद (मापनी-मुक्त सम मात्रिक • 23 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "23 मात्रा (16, 7 पर यति • चरणांत २१ गाल)", note: "चौपाई + 7 = 23 मात्रा का निश्चल छंद।" };
    }
    if (t0 === 24) {
      var isRoopmala = lineAnalyses.every(function(la) {
        return ((la.charans.length === 2 && la.charans[0].total === 14 && la.charans[1].total === 10) || (firstTwoOf(la) === "21" && la.lastTwoW === "21"));
      });
      if (isRoopmala) return { id: "m_roopmala", name: "रूपमाला / मदन छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "24 मात्रा (14, 10 पर यति • आदि व अंत २१ गाल)", note: "14+10 यति तथा आदि-अंत में 21 वाला सम मात्रिक छंद।" };
      return { id: "m_rola", name: "रोला छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "24 मात्रा (11, 13 पर यति • पहले पद 4+4+3 / 3+3+2+3)", note: "24 मात्राओं का प्रसिद्ध सम मात्रिक छंद।" };
    }
    if (t0 === 25) {
      var isGag = lineAnalyses.every(function(la) { return lastThreeOf(la) === "212" || (la.charans.length >= 2 && la.charans[la.charans.length - 1].total === 9); });
      if (isGag) return { id: "m_gaganangana", name: "गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "25 मात्रा (16, 9 पर यति • चरणांत २१२ गालगा)", note: "चौपाई + 9 = 25 मात्रा का गगनांगना छंद।" };
      return { id: "m_muktamani", name: "मुक्तामणि छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "25 मात्रा (13, 12 पर यति • चरणांत २२ गागा)", note: "दोहा के दो चरणों के अंत में 1 लघु जोड़ने से मुक्तामणि बनता है।" };
    }
    if (t0 === 26) {
      var isShankar = lineAnalyses.every(function(la) { return la.lastTwoW === "21"; });
      if (isShankar) return { id: "m_shankar", name: "शंकर छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "26 मात्रा (16, 10 पर यति • चरणांत २१ गाल)", note: "चौपाई + 10 = 26 मात्रा का शंकर छंद (अंत २१) — गीतिका छंद से भिन्न।" };
      return { id: "m_vishnupad", name: "विष्णुपद छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "26 मात्रा (16, 10 पर यति • चरणांत २ गा)", note: "चौपाई + 10 = 26 मात्रा का विष्णुपद छंद (अंत २) — गीतिका छंद से भिन्न।" };
    }
    if (t0 === 27) {
      return { id: "m_sarsi", name: "सरसी / कबीर / सुमंदर छंद (मापनी-मुक्त सम मात्रिक • 27 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "27 मात्रा (16, 11 पर यति • चरणांत २१ अनिवार्य)", note: "चौपाई + दोहा का सम चरण (16+11 = 27 मात्रा) — सार छंद (28 मात्रा) से भिन्न।" };
    }
    if (t0 === 28) {
      // हरिगीतिका को मापनी-मुक्त से पूर्णतः हटाकर केवल मापनी-युक्त में रखा गया है — 28 मात्रा मापनी-मुक्त = सार छंद!
      return { id: "m_saar", name: "सार छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "28 मात्रा (16, 12 पर यति • चरणांत २२ गागा)", note: "चौपाई + 12 = 28 मात्रा का सार छंद (सरसी 27 मात्रा व हरिगीतिका मापनी-युक्त से भिन्न)।" };
    }
    if (t0 === 30) {
      var isTatank = lineAnalyses.every(function(la) { return lastThreeOf(la) === "222"; });
      var isKukubh = lineAnalyses.every(function(la) { return la.lastTwoW === "22"; });
      return { id: "m_kukubh_lavani", name: isTatank ? "ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)" : (isKukubh ? "कुकुभ / लावणी छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)" : "लावणी छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)"), mode: "मापनी-मुक्त सम मात्रिक", formula: "30 मात्रा (16, 14 पर यति • अंत २२२ ताटंक / २२ कुकुभ / मुक्त लावणी)", note: "चौपाई + 14 = 30 मात्रा का सम मात्रिक छंद।" };
    }
    if (t0 === 31) {
      return { id: "m_veer_aalha", name: "बीर / आल्ह छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "31 मात्रा (16, 15 पर यति • चरणांत २१ गाल)", note: "चौपाई + 15 = 31 मात्रा का ओजस्वी सम मात्रिक छंद।" };
    }
    if (t0 === 32) {
      var isRadhe = lineAnalyses.every(function(la) { return (la.charans.length === 2 && la.charans[0].total === 16 && la.charans[1].total === 16); });
      if (isRadhe) return { id: "m_padpadakulak", name: "राधेश्यामी / मत्तसवैया छंद (मापनी-मुक्त सम मात्रिक • 32 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "32 मात्रा (16 + 16 यति • पदपादाकुलक का द्विगुण)", note: "पदपादाकुलक का द्विगुण (16+16 = 32 मात्रा) सम मात्रिक छंद।" };
      return { id: "m_tribhangi", name: "त्रिभंगी छंद (मापनी-मुक्त सम मात्रिक • 32 मात्रा)", mode: "मापनी-मुक्त सम मात्रिक", formula: "32 मात्रा (10, 8, 8, 6 पर यति • चरणांत २ गा)", note: "32 मात्राओं का चार यतियों वाला त्रिभंगी छंद।" };
    }
    return null;
  }

  function findBestUniversalMaapniMatch(lineAnalyses, allowSoftPatan, allowUrduVasl) {
    if (!lineAnalyses.length) return null;
    var best = null;
    for (var i = 0; i < UNIVERSAL_MAAPNI_METERS.length; i++) {
      var meter = UNIVERSAL_MAAPNI_METERS[i];
      if (meter.urduOnlyAllGuru && !allowUrduVasl) continue;
      var totalCost = meter.urduOnlyAllGuru ? 120 : 0, totalSoftDrops = 0, paths = [], ok = true;
      for (var li = 0; li < lineAnalyses.length; li++) {
        var res = matchMaapniDPV44(lineAnalyses[li].tokens, meter.pattern, allowSoftPatan, 5, allowUrduVasl);
        if (!res) { ok = false; break; }
        totalCost += res.cost; totalSoftDrops += res.sp; paths.push(res.path);
      }
      if (ok && (!best || totalCost < best.totalCost)) {
        best = { meter: meter, totalCost: totalCost, totalSoftDrops: totalSoftDrops, paths: paths };
      }
    }
    return best;
  }

  function detectAlankarAndPoeticStrengths(lines, lineAnalyses, isExactVerified, detectedChhand, tukantRes) {
    var strengths = [];
    if (isExactVerified) {
      strengths.push("सटीक छंद/मापनी अनुशासन: रचना ‘" + detectedChhand + "’ के शास्त्रीय विधान पर सटीक बैठती है।");
    }
    // Check balanced matra flow across lines
    if (lineAnalyses.length >= 2) {
      var totals = lineAnalyses.map(function(x) { return x.total; });
      var minM = Math.min.apply(null, totals), maxM = Math.max.apply(null, totals);
      if (maxM - minM <= 1) {
        strengths.push("संतुलित लय व मात्रा-भार: सभी पंक्तियों में " + (minM === maxM ? ("एकसमान " + minM) : (minM + "–" + maxM)) + " मात्राओं का सहज प्रवाह है।");
      }
    }
    if (tukantRes && tukantRes.isChecked && tukantRes.issues.length === 0) {
      strengths.push("शुद्ध तुकांत-योजना: रदीफ़ (‘" + tukantRes.radeef + "’) और क़ाफ़िया (समांत) बिना किसी दोष के पूर्णतः शुद्ध हैं।");
    }
    // Detect Anupras Alankar (repeated initial consonants in adjacent words)
    var anuprasHits = [];
    lines.forEach(function(ln) {
      var ws = cleanTukantWords(ln);
      for (var i = 0; i < ws.length - 1; i++) {
        var c1 = ws[i].charAt(0), c2 = ws[i + 1].charAt(0);
        if (c1 && c1 === c2 && ((c1.charCodeAt(0) >= 0x0915 && c1.charCodeAt(0) <= 0x0939) || (c1.charCodeAt(0) >= 0x0958 && c1.charCodeAt(0) <= 0x095F))) {
          anuprasHits.push(ws[i] + " " + ws[i + 1]);
          break;
        }
      }
    });
    if (anuprasHits.length) {
      strengths.push("अनुप्रास एवं नाद-सौंदर्य: रचना में ‘" + anuprasHits.slice(0, 2).join("’, ‘") + "’ जैसे सुंदर ध्वनि-सौंदर्य का प्रयोग है।");
    }
    // Mood / Rasa detection
    if (typeof detectPoemMood === "function") {
      var mood = detectPoemMood(lines.join("\n"), "");
      if (mood) strengths.push("स्पष्ट भाव-संवेदना (रस): रचना में ‘" + mood + "’ का सघन व प्रभावशाली भाव उभरता है।");
    }
    return strengths;
  }

  function runTargetSpecificDiagnostics(targetKey, lineAnalyses, lines) {
    var matrikTips = [], maapniTips = [], varnikTips = [], vidhaTips = [];
    if (!targetKey || targetKey === "auto") return { matrikTips: matrikTips, maapniTips: maapniTips, varnikTips: varnikTips, vidhaTips: vidhaTips };

    var tgtMeter = UNIVERSAL_MAAPNI_METERS.find(function(m) { return m.id === targetKey; });
    if (tgtMeter) {
      lineAnalyses.forEach(function(la, idx) {
        var res = matchMaapniDPV44(la.tokens, tgtMeter.pattern, true, 5, true);
        if (res) {
          la.matchedPath = res.path; la.matchedGroups = tgtMeter.groups;
          var drops = res.path.filter(function(st) { return st[3]; }).map(function(st) { return la.tokens[st[0]].text + "'"; });
          if (drops.length) maapniTips.push("पंक्ति " + (idx + 1) + ": ‘" + tgtMeter.display + "’ बैठाने हेतु " + drops.join(", ") + " पर मात्रा-पतन (') आवश्यक है।");
        } else {
          var diff = la.total - tgtMeter.matra;
          maapniTips.push("पंक्ति " + (idx + 1) + " (‘" + la.total + " मात्रा’) लक्षित ‘" + tgtMeter.display + "’ (" + tgtMeter.matra + " मात्रा) पर नहीं बैठी" +
            (diff > 0 ? (" — " + diff + " मात्रा अधिक है; शब्द संक्षिप्त करें या दीर्घ स्वर पर ' लगाएँ।")
              : (diff < 0 ? (" — " + Math.abs(diff) + " मात्रा कम है; सार्थक शब्द जोड़ें।")
                : (" — कुल मात्रा समान है पर लघु-गुरु का क्रम भटका हुआ है।"))));
        }
      });
      return { matrikTips: matrikTips, maapniTips: maapniTips, varnikTips: varnikTips, vidhaTips: vidhaTips };
    }

    var tgtVarnik = Array.isArray(window.VARNIK_CHHAND_CATALOG)
      ? window.VARNIK_CHHAND_CATALOG.find(function(vc) { return vc.id === targetKey; })
      : null;
    if (tgtVarnik) {
      lineAnalyses.forEach(function(la, idx) {
        var vDiff = la.tokens.length - tgtVarnik.varnaCount;
        if (vDiff !== 0) {
          varnikTips.push("पंक्ति " + (idx + 1) + " में " + la.tokens.length + " वर्ण हैं, जबकि " + tgtVarnik.name + " में ठीक " + tgtVarnik.varnaCount + " वर्ण होने चाहिए (" + (vDiff > 0 ? (vDiff + " वर्ण घटाएँ") : (Math.abs(vDiff) + " वर्ण बढ़ाएँ")) + ")।");
        } else if (tgtVarnik.pattern12 === "ANUSHTUP_8") {
          // [v190 SAFE ANUSHTUP_8 & UPAJATI_11 DIAGNOSTICS]: Never index la.tokens past 8 or compare against literal "ANUSHTUP_8"!
          var badA = [];
          var exp7A = (idx % 2 === 0) ? "2" : "1";
          if (la.tokens[4] && la.rawSeq[4] !== "1") badA.push("वर्ण 5 (‘" + la.tokens[4].text + "’: अपेक्षित लघु ल)");
          if (la.tokens[5] && la.rawSeq[5] !== "2") badA.push("वर्ण 6 (‘" + la.tokens[5].text + "’: अपेक्षित गुरु गा)");
          if (la.tokens[6] && la.rawSeq[6] !== exp7A) badA.push("वर्ण 7 (‘" + la.tokens[6].text + "’: अपेक्षित " + (exp7A === "2" ? "गुरु गा (विषम पाद)" : "लघु ल (सम पाद)") + ")");
          if (badA.length) varnikTips.push("पाद " + (idx + 1) + " (अनुष्टुप् नियम): " + badA.join(", ") + "।");
        } else if (tgtVarnik.pattern12 === "UPAJATI_11") {
          var restUp = "2122112122";
          var badU = [];
          for (var cu = 1; cu < Math.min(11, la.tokens.length); cu++) {
            var expUp = restUp[cu - 1];
            var isLastUp = (cu === 10 && expUp === "2");
            if (la.rawSeq[cu] !== expUp && !isLastUp) {
              badU.push("वर्ण " + (cu + 1) + " (‘" + la.tokens[cu].text + "’: अपेक्षित " + (expUp === "2" ? "गुरु गा" : "लघु ल") + ")");
            }
          }
          if (badU.length) varnikTips.push("पंक्ति " + (idx + 1) + " (उपजाति क्रम): " + badU.slice(0, 4).join(", ") + "।");
        } else if (tgtVarnik.pattern12) {
          var badPos = [];
          for (var c = 0; c < Math.min(tgtVarnik.pattern12.length, la.tokens.length); c++) {
            var isLastPadanta = (c === tgtVarnik.pattern12.length - 1 && tgtVarnik.pattern12[c] === "2");
            if (la.rawSeq[c] !== tgtVarnik.pattern12[c] && !isLastPadanta) {
              badPos.push("वर्ण " + (c + 1) + " (‘" + la.tokens[c].text + "’: अपेक्षित " + (tgtVarnik.pattern12[c] === "2" ? "गुरु गा" : "लघु ल") + ")");
            }
          }
          if (badPos.length) varnikTips.push("पंक्ति " + (idx + 1) + " में गण-क्रम दोष: " + badPos.slice(0, 4).join(", ") + " — शुद्ध वर्णिक में 11 को 2 नहीं पढ़ा जाता।");
        }
      });
      return { matrikTips: matrikTips, maapniTips: maapniTips, varnikTips: varnikTips, vidhaTips: vidhaTips };
    }

    if (targetKey === "m_doha" || targetKey === "doha") {
      lineAnalyses.forEach(function(la, idx) {
        if (lineAnalyses.length === 4) {
          var exp = (idx % 2 === 0) ? 13 : 11;
          if (la.total !== exp) matrikTips.push("चरण " + (idx + 1) + " में " + la.total + " मात्राएँ हैं — दोहा में " + exp + " होनी चाहिए (" + (la.total > exp ? ((la.total - exp) + " घटाएँ") : ((exp - la.total) + " बढ़ाएँ")) + ")।");
          // [v184 CLASSICAL DOHA 21 LAW]: सम चरण के अंत में केवल गुरु-लघु (२ १) ही शास्त्रसम्मत है; लघु-गुरु (१ २) दोष है!
          if (idx % 2 === 1 && la.lastTwoW !== "21") {
            matrikTips.push(la.lastTwoW === "12"
              ? ("सम चरण " + (idx + 1) + " के अंत में लघु-गुरु (१ २) है — शास्त्रीय दोहा नियम के अनुसार सम चरण का अंत केवल गुरु-लघु (२ १) होना चाहिए।")
              : ("सम चरण " + (idx + 1) + " के अंत में गुरु-लघु (२ १) रखें।"));
          }
        } else {
          if (la.charans.length === 2) {
            if (la.charans[0].total !== 13) matrikTips.push("पंक्ति " + (idx + 1) + " के प्रथम चरण में " + la.charans[0].total + " मात्राएँ हैं (दोहा हेतु 13 करें)।");
            if (la.charans[1].total !== 11) matrikTips.push("पंक्ति " + (idx + 1) + " के द्वितीय चरण में " + la.charans[1].total + " मात्राएँ हैं (दोहा हेतु 11 करें)।");
          } else if (la.total !== 24) {
            matrikTips.push("पंक्ति " + (idx + 1) + " में कुल " + la.total + " मात्राएँ हैं (दोहा दल में 13+11 = 24 मात्राएँ व मध्य में अल्पविराम रखें)।");
          }
          if (la.lastTwoW !== "21") {
            matrikTips.push(la.lastTwoW === "12"
              ? ("पंक्ति " + (idx + 1) + " (सम चरण) के अंत में लघु-गुरु (१ २) है — शास्त्रीय दोहा नियम के अनुसार अंत केवल गुरु-लघु (२ १) होना चाहिए।")
              : ("पंक्ति " + (idx + 1) + " (सम चरण) के अंत में गुरु-लघु (२ १) अपेक्षित है।"));
          }
        }
      });
    } else if (targetKey === "m_chaupai" || targetKey === "chaupai") {
      lineAnalyses.forEach(function(la, idx) {
        if (la.total !== 16) matrikTips.push("पंक्ति " + (idx + 1) + " में " + la.total + " मात्राएँ हैं — चौपाई में ठीक 16 मात्राएँ होनी चाहिए।");
        var l3 = la.rawSeq.slice(-3);
        if (l3 === "121" || l3 === "221") matrikTips.push("पंक्ति " + (idx + 1) + " के पदांत में जगण (१२१) या तगण (२२१) है—चौपाई के अंत में ये वर्जित हैं।");
      });
    } else if (targetKey === "m_soratha" || targetKey === "soratha") {
      lineAnalyses.forEach(function(la, idx) {
        if (la.charans.length === 2) {
          if (la.charans[0].total !== 11) matrikTips.push("पंक्ति " + (idx + 1) + " का विषम चरण " + la.charans[0].total + " मात्रा का है (सोरठा में 11 करें)।");
          if (la.charans[1].total !== 13) matrikTips.push("पंक्ति " + (idx + 1) + " का सम चरण " + la.charans[1].total + " मात्रा का है (सोरठा में 13 करें)।");
        } else if (la.total !== 24 && la.total !== 11 && la.total !== 13) matrikTips.push("पंक्ति " + (idx + 1) + " में " + la.total + " मात्राएँ हैं (सोरठा में 11 + 13 = 24 मात्राएँ होती हैं)।");
      });
    } else if (targetKey === "m_rola" || targetKey === "rola") {
      lineAnalyses.forEach(function(la, idx) {
        if (la.total !== 24) matrikTips.push("पंक्ति " + (idx + 1) + " में " + la.total + " मात्राएँ हैं — रोला में 24 मात्राएँ (11 + 13 यति) होनी चाहिए।");
      });
    } else if (targetKey === "m_barvai" || targetKey === "barvai") {
      lineAnalyses.forEach(function(la, idx) {
        if (la.charans.length === 2) {
          if (la.charans[0].total !== 12) matrikTips.push("पंक्ति " + (idx + 1) + " का विषम चरण " + la.charans[0].total + " मात्रा का है (बरवै में 12 करें)।");
          if (la.charans[1].total !== 7) matrikTips.push("पंक्ति " + (idx + 1) + " का सम चरण " + la.charans[1].total + " मात्रा का है (बरवै में 7 करें)।");
        } else if (la.total !== 19) matrikTips.push("पंक्ति " + (idx + 1) + " में " + la.total + " मात्राएँ हैं (बरवै दल में 12 + 7 = 19 मात्राएँ)।");
      });
    } else if (targetKey === "m_kundaliya") {
      if (lines.length !== 6) vidhaTips.push("कुण्डलिया में ठीक 6 चरण/पंक्तियाँ होती हैं (2 दल दोहा + 4 चरण रोला)।");
      if (lines.length >= 2) {
        var firstW = cleanTukantWords(lines[0])[0] || "";
        var lastWords = cleanTukantWords(lines[lines.length - 1]);
        var lastW = lastWords[lastWords.length - 1] || "";
        if (firstW && lastW && firstW !== lastW) {
          vidhaTips.push("कुण्डलिया अनिवार्य नियम: रचना ‘" + firstW + "’ शब्द से शुरू हुई है, अतः समापन भी ‘" + firstW + "’ शब्द पर होना चाहिए (अभी अंत में ‘" + lastW + "’ है)।");
        }
      }
    } else if (targetKey === "v_ghazal") {
      if (lines.length < 10) vidhaTips.push("ग़ज़ल विधा में कम से कम 5 शेर (10 मिसरे) होने चाहिए (अभी " + lines.length + " पंक्तियाँ हैं)।");
      if (lines.length % 2 !== 0) vidhaTips.push("ग़ज़ल में पंक्तियों की संख्या सम (2, 4, 6, 8, 10...) होनी चाहिए ताकि हर शेर पूर्ण हो।");
    } else if (targetKey === "v_geetika_vidha") {
      if (lines.length < 6) vidhaTips.push("गीतिका विधा में कम से कम 1 मुखड़ा + 2 युग्म (6 पंक्तियाँ) होना आदर्श है।");
    } else if (targetKey === "v_geet") {
      if (lines.length < 4) vidhaTips.push("गीत विधा में कम से कम 1 मुखड़ा (स्थाई) व 1–2 अंतरे होना अपेक्षित है; प्रत्येक अंतरे के अंत में भाव व तुक मुखड़े से जुड़ना चाहिए।");
    } else if (targetKey === "v_haiku") {
      if (lines.length !== 3) vidhaTips.push("हाइकु में ठीक 3 पंक्तियाँ (5 + 7 + 5 = 17 वर्ण) होनी चाहिए।");
      else [5, 7, 5].forEach(function(ev, i) {
        if (lineAnalyses[i].tokens.length !== ev) varnikTips.push("पंक्ति " + (i + 1) + " में " + lineAnalyses[i].tokens.length + " वर्ण हैं — हाइकु हेतु ठीक " + ev + " वर्ण रखें।");
      });
    } else if (targetKey === "v_tanka") {
      if (lines.length !== 5) vidhaTips.push("तांका में ठीक 5 पंक्तियाँ (5 + 7 + 5 + 7 + 7 = 31 वर्ण) होनी चाहिए।");
      else [5, 7, 5, 7, 7].forEach(function(ev, i) {
        if (lineAnalyses[i].tokens.length !== ev) varnikTips.push("पंक्ति " + (i + 1) + " में " + lineAnalyses[i].tokens.length + " वर्ण हैं — तांका हेतु ठीक " + ev + " वर्ण रखें।");
      });
    }
    return { matrikTips: matrikTips, maapniTips: maapniTips, varnikTips: varnikTips, vidhaTips: vidhaTips };
  }

  /* [v212 CLEAN ARCH]: Retired dead v12.44 analyzeFullPoemOrText (canonical v13.60 scientific orchestrator lives below) */

  /* [v201 CLEANUP]: Removed dead v12.44 buildPoemAnalysisHTML block (referenced undefined isUrdu; active unified renderer lives in v12.46/v13.60 below) */

  /* ---------------- H. AUTO MATHEMATICAL CRAFT PROOF RENDERER FOR EVERY EXAMPLE ---------------- */
  window.testExampleInGanak = function(txt, targetId) {
    state.matraInput = txt || "";
    var _ALIAS_2579 = {
      "m_sargitika": "m_sarsi",
      "m_harigitika": "m_vachik_munishekhar",
      "m_tatank": "m_kukubh_lavani",
      "m_ghazal_hazaj": "rb_hazaj_musamman_salim",
      "m_ghazal_ramal": "rb_ramal_musamman_mahzoof",
      "m_ghazal_mutaqarib": "rb_mutaqarib_musamman_salim"
    };
    var tid = _ALIAS_2579[targetId] || targetId || "auto";
    state.matraTargetChhand = tid;
    if (tid && tid !== "auto") {
      var isUrTid = (tid === "v_ghazal" || tid === "v_qata" || tid === "v_rubai" || tid === "v_masnavi" || tid === "v_nazm" || tid === "v_qasida" || tid === "v_marsiya" || tid.indexOf("rb_") === 0 || tid.indexOf("ub_") === 0);
      if (isUrTid && state.matraProsodyPillar === "hindi") state.matraProsodyPillar = "urdu";
      else if (!isUrTid && state.matraProsodyPillar === "urdu") state.matraProsodyPillar = "hindi";
    }
    chhandHubTab = "ganak";
    renderMatraPane();
    var box = document.getElementById("manch-matra");
    if (box) box.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("उदाहरण गणक में खुल गया है ⚖️");
  };

  function buildAutoCraftBreakdownHTML(exText, meterPattern, meterGroups, isVarnik) {
    var lns = String(exText || "").split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
    if (!lns.length) return "";
    var rows = lns.slice(0, 2).map(function(ln, idx) {
      var an = window.analyzeHindiLine(ln);
      var toks = an.tokens;
      var detail = "";
      if (meterPattern) {
        var r = matchMaapniDPV44(toks, meterPattern, true, 5, true);
        if (r) detail = "<strong>मापनी विभाजन:</strong> " + esc(formatGroupedPath(toks, r.path, meterGroups));
      }
      if (!detail && isVarnik) {
        var vInfo = (typeof computeVarnikGanaFormula === "function") ? computeVarnikGanaFormula(toks) : { ganaStr: "" };
        var lg = toks.map(function(t) { return t.weight >= 2 ? "गा" : "ल"; }).join(" ");
        detail = "<strong>" + toks.length + " वर्ण:</strong> " + esc(lg) + (vInfo.ganaStr ? (" • " + esc(vInfo.ganaStr)) : "");
      }
      if (!detail) {
        var charans = (typeof splitCharanMatras === "function") ? splitCharanMatras(ln) : [];
        var cTxt = charans.length > 1 ? (" (" + charans.map(function(c) { return c.total; }).join(" + ") + ")") : "";
        var perSyl = toks.map(function(t) { return t.text + "(" + t.weight + ")"; }).join(" ");
        detail = "<strong>" + an.total + " मात्रा" + esc(cTxt) + ":</strong> " + esc(perSyl);
      }
      return "<div style=\"margin-top:4px;\"><span style=\"color:var(--primary); font-weight:700;\">पं." + (idx + 1) + ":</span> " + detail + "</div>";
    }).join("");
    return "<div class=\"kc-craft-box\"><strong>📐 शिल्प-सत्यापित गणना (स्वतः जाँचित):</strong>" + rows + "</div>";
  }

  /* ---------------- I. STRICTLY SCOPED 5-TAB PATHSHALA ("संक्षिप्त से विस्तार") ---------------- */
  var pathshalaSubState = {
    matrikSub: "maapni_yukt",
    varnikSub: "varnavritt",
    urduSub: "bahar",
    urduBaharGroup: "सभी",
    vidhaSub: "geet" // "geet" | "ghazal" | "padya" | "gadya" | "compare"
  };

  window.setPathshalaSub = function(key, val) {
    pathshalaSubState[key] = val;
    filterChhandId = "";
    renderMatraPane();
  };

  window.togglePathshalaAcc = function(accId) {
    var isCurrentlyOpen = !!openDropTapIds[accId];
    if (isCurrentlyOpen) {
      openDropTapIds[accId] = false;
      if (filterChhandId && filterChhandId === accId) {
        filterChhandId = "";
      }
    } else {
      openDropTapIds[accId] = true;
    }
    renderMatraPane();
  };

  window.clearPathshalaDropdownFilter = function() {
    if (filterChhandId) {
      openDropTapIds[filterChhandId] = false;
    }
    filterChhandId = "";
    renderMatraPane();
  };

  window.pathshalaSubState_setUGrp = function(g) {
    var decG = g || "सभी";
    try { decG = decodeURIComponent(decG); } catch (e) {}
    pathshalaSubState.urduBaharGroup = decG || "सभी";
    filterChhandId = "";
    renderMatraPane();
  };

  function renderCompactAccordionCard(id, title, sub, bodyHtml) {
    var isOpen = !!openDropTapIds[id];
    return "<div class=\"kc-acc-item " + (isOpen ? "is-open" : "") + "\">" +
      "<div class=\"kc-acc-head\" onclick=\"togglePathshalaAcc(dec('" + arg(id) + "'))\">" +
        "<div style=\"min-width:0; flex:1;\">" +
          "<div class=\"kc-acc-title\">" + esc(title) + "</div>" +
          (sub ? ("<div class=\"kc-acc-sub\">" + esc(sub) + "</div>") : "") +
        "</div>" +
        "<span class=\"mini-badge\" style=\"flex-shrink:0;\">" + (isOpen ? "बंद करें ▲" : "विस्तार ▼") + "</span>" +
      "</div>" +
      (isOpen ? ("<div class=\"kc-acc-body\">" + bodyHtml + "</div>") : "") +
    "</div>";
  }

  // Synchronize all 17 आचार्य ओम नीरव मापनीयुक्त मात्रिक छंद into MATRIK_CHHAND_DATA & enforce मापनी-मुक्त for all-guru meters!
  if (Array.isArray(window.MATRIK_CHHAND_DATA)) {
    var CORE17_IDS = new Set([
      "m_madhumalati", "m_vijat", "m_manoram", "m_shakti", "m_anandvardhak_maapni", "m_sumeru",
      "m_sagun", "m_shastra", "m_sindhu", "m_bihari", "m_digpal", "m_saras",
      "m_gitika", "m_geeta", "m_shuddh_geeta", "m_harigitika", "m_shrigitika", "m_vachik_munishekhar", "m_vidhata"
    ]);
    var MUKT_FORCED_IDS = new Set([
      "m_hakali", "m_manav", "m_chaupai", "m_chaupai_hindi", "m_padpadakulak", "m_kukubh_lavani", "m_sargitika", "m_doha", "m_soratha", "m_rola", "m_roopmala", "m_barvai", "m_ullala", "m_kundaliya", "m_chhappay", "m_veer_aalha"
    ]);
    // Insert any missing Core-17 chhands (पीयूष वर्ष/आनंद वर्धक, सुमेरु, गीता) into MATRIK_CHHAND_DATA!
    var MISSING_CORE17_DEFS = [
      { id: "m_anandvardhak_maapni", name: "पीयूष वर्ष / आनंद वर्धक छंद (मापनी-युक्त मात्रिक • 19 मात्रा)", sub: "10+9 यति • २१२२ २१२२ २१२", maapniType: "maapni_yukt", maapniLabel: "२१२२  २१२२  २१२  (गालगागा × 2 + गालगा • फ़ाइलातुन × 2 + फ़ाइलुन)", maapniPattern: "21222122212", def: "10+9 = 19 मात्राओं के चार चरण; अंत में 12 तथा 3, 10, 17वीं मात्रा पर लघु (1) अनिवार्य। यति अनिवार्य न होने व अंत में 2=11 की छूट पर ‘आनंदवर्धक’ कहलाता है।", rule: "10+9 = 19 मात्रा • 3, 10, 17वीं मात्रा लघु • अंत 12", workText: "लोग कैसे, गन्दगी फैला रहे,\nनालियों में छोड़ जो मैला रहे।\nनालियों पर शौच जिनके शिशु करें,\nरोग से मारें सभी को खुद मरें।" },
      { id: "m_sumeru", name: "सुमेरु छंद (मापनी-युक्त मात्रिक • 19 मात्रा)", sub: "12+7 या 10+9 यति • १२२२ १२२२ १२२", maapniType: "maapni_yukt", maapniLabel: "१२२२  १२२२  १२२  (लगागागा × 2 + लगागा • मुफ़ाईलुन × 2 + फ़ऊलुन)", maapniPattern: "12221222122", def: "प्रत्येक चरण में 12+7 या 10+9 = 19 मात्राएँ; आदि में लघु (1), अंत में 221, 212, 121, 222 वर्जित तथा 1, 8, 15वीं मात्रा लघु।", rule: "12+7 या 10+9 = 19 मात्रा • 1, 8, 15वीं मात्रा लघु", workText: "लहै रवि लोक सोभा, यह सुमेरू,\nकहूँ अवतार पर, ग्रह केर फेरू।\nसदा जम फंद सों’, रही हौं अभीता,\nभजौ जो मीत हिय सों, राम सीता।" },
      { id: "m_geeta", name: "गीता छंद (मापनी-युक्त मात्रिक • 26 मात्रा)", sub: "14+12 यति • २२१२ २२१२ २२१२ २२१", maapniType: "maapni_yukt", maapniLabel: "२२१२  २२१२  २२१२  २२१  (गागालगा × 3 + गागाल • मुस्तफ़इलुन × 3 + मफ़ऊलु)", maapniPattern: "221222122212221", def: "प्रत्येक चरण में 26 मात्राएँ; 14, 12 पर यति; आदि में समकल, अंत में 21 तथा 5, 12, 19, 26वीं मात्राएँ अनिवार्यतः लघु (1)।", rule: "14+12 = 26 मात्रा • 5, 12, 19, 26वीं मात्रा लघु • अंत 21", workText: "कृष्णारजुन गीता भुवन, रवि सम प्रकट सानंद।\nजाके सुने नर पावहीं, संतत अमित आनंद।\nदुहुं लोक में कल्याण कर, यह मेट भव को शूल।\nतातें कहौं प्यारे कवौं, उपदेश हरि ना भूल॥" }
    ];
    MISSING_CORE17_DEFS.forEach(function(defObj) {
      if (!window.MATRIK_CHHAND_DATA.some(function(x) { return x.id === defObj.id; })) {
        window.MATRIK_CHHAND_DATA.push(defObj);
      }
    });
    window.MATRIK_CHHAND_DATA.forEach(function(item) {
      var um = UNIVERSAL_MAAPNI_METERS.find(function(u) { return u.id === item.id; });
      if (um && um.isCore17) {
        item.name = um.hindiName;
        item.sub = um.matra + " मात्रा • " + um.display;
        item.maapniType = "maapni_yukt";
        item.maapniLabel = um.display + "  (" + um.arkan + ")";
        item.maapniPattern = um.pattern;
        item.def = um.rule;
        item.rule = "मापनी: " + um.display + "\n" + um.arkan + "\n" + um.rule;
      } else if (item.id === "m_harigitika") {
        item.name = "हरिगीतिका / श्रीगीतिका / मिश्रितगीतिका (मापनी-युक्त • 28 मात्रा)";
        item.sub = "16+12 यति • ११२१२×4 / २२१२×4 • 5, 12, 19, 26 लघु";
        item.maapniType = "maapni_yukt";
        item.maapniLabel = "२२१२×4 (श्रीगीतिका) / ११२१२×4 (हरिगीतिका) / स्वैच्छिक मिश्रण (मिश्रितगीतिका)";
        item.maapniPattern = "2212221222122212";
        item.def = "28 मात्रा, 16+12 यति; 2+3+4+3+4+3+4+3+2 क्रम; चौकल 4 में जगण (121) वर्जित; 5, 12, 19, 26वीं मात्रा लघु। 11212×4 से हरिगीतिका, 2212×4 से श्रीगीतिका व दोनों के मिश्रण से मिश्रितगीतिका बनती है।";
        item.workText = "ये दारिका परिचारिका, करि, पालिबी करुणामयी।\nअपराध क्षमियो बोलि पठये, बहुत हौं ढीठी दयी॥\nपुनि भानु कुल भूषण सकल, सन मान विधि समधी किये।\nकहि जात नहिं विनती परस्पर, प्रेम परिपूरण हिये॥";
      } else if (MUKT_FORCED_IDS.has(item.id)) {
        item.maapniType = "maapni_mukt";
      } else if (CORE17_IDS.has(item.id) || item.id === "m_panchchamar" || item.id === "m_paddhari") {
        item.maapniType = "maapni_yukt";
      } else if (!item.maapniType) {
        item.maapniType = "maapni_mukt";
      }
    });
  }

  function renderGanakPaneHTML(navHtml) {
    var tgt = state.matraTargetChhand || "auto";
    return navHtml +
      "<div class=\"form-box\" id=\"kc-ganak-v46-box\" style=\"margin-bottom:12px;\">" +
        "<div class=\"section-head\" style=\"margin-top:0;\"><h3 class=\"section-title\">⚖️ छंद, मापनी, बह्र एवं तुकांत सुधारक</h3><span class=\"section-hint\">विशेषताएँ + सुधार</span></div>" +
        "<div class=\"field\" style=\"margin-bottom:8px;\">" +
          "<label style=\"display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;\"><span>जाँच व सुधार का लक्ष्य</span><span id=\"kc-target-filter-cnt\" style=\"font-size:11px;color:var(--text-muted);font-weight:700;\"></span></label>" +
          "<button type=\"button\" id=\"kc-target-picker-trigger\" class=\"kc-target-picker-trigger\" onclick=\"kcOpenChhandPickerModal()\">" +
            "<span class=\"kc-target-picker-main\">" +
              "<div id=\"kc-target-selected-lbl\" class=\"kc-target-picker-title\">✨ स्मार्ट स्वतः पहचान</div>" +
              "<div id=\"kc-target-selected-sub\" class=\"kc-target-picker-sub\">किसी भी छन्द, मापनी या 191 उर्दू बह्र में तुरंत खोजें</div>" +
            "</span>" +
            "<span class=\"kc-target-picker-cta\">🔎 चुनें ▾</span>" +
          "</button>" +
          "<select id=\"matra-target-select\" style=\"display:none;\" aria-hidden=\"true\" onchange=\"kcOnMatraTargetSelectChange(this.value)\">" +
            "<option value=\"auto\" " + (tgt === "auto" ? "selected" : "") + ">✨ स्वतः सटीक पहचान, विशेषताएँ व सर्वांगीण सुझाव</option>" +
            "<optgroup label=\"🎯 17 मापनीयुक्त मात्रिक छंद (14 से 28 मात्रा)\">" +
              "<option value=\"m_madhumalati\" " + (tgt === "m_madhumalati" ? "selected" : "") + ">1. मधुमालती (२२१२×2 • 14 मात्रा)</option>" +
              "<option value=\"m_vijat\" " + (tgt === "m_vijat" ? "selected" : "") + ">2. विजात (१२२२×2 • 14 मात्रा)</option>" +
              "<option value=\"m_manoram\" " + (tgt === "m_manoram" ? "selected" : "") + ">3. मनोरम (२१२२×2 • 14 मात्रा)</option>" +
              "<option value=\"m_shakti\" " + (tgt === "m_shakti" ? "selected" : "") + ">4. शक्ति (१२२×3+१२ • 18 मात्रा)</option>" +
              "<option value=\"m_anandvardhak_maapni\" " + (tgt === "m_anandvardhak_maapni" ? "selected" : "") + ">5. पीयूष वर्ष / आनंद वर्धक (२१२२×2+२१२ • 19 मात्रा)</option>" +
              "<option value=\"m_sumeru\" " + (tgt === "m_sumeru" ? "selected" : "") + ">6. सुमेरु (१२२२×2+१२२ • 19 मात्रा)</option>" +
              "<option value=\"m_sagun\" " + (tgt === "m_sagun" ? "selected" : "") + ">7. सगुण (१२२×3+१२१ • 19 मात्रा)</option>" +
              "<option value=\"m_shastra\" " + (tgt === "m_shastra" ? "selected" : "") + ">8. शास्त्र (१२२२×2+१२२१ • 20 मात्रा)</option>" +
              "<option value=\"m_sindhu\" " + (tgt === "m_sindhu" ? "selected" : "") + ">9. सिन्धु (१२२२×3 • 21 मात्रा)</option>" +
              "<option value=\"m_bihari\" " + (tgt === "m_bihari" ? "selected" : "") + ">10. बिहारी (२२१ १२२१ १२२१ १२२ • 22 मात्रा)</option>" +
              "<option value=\"m_digpal\" " + (tgt === "m_digpal" ? "selected" : "") + ">11. दिगपाल / मृदुगति (२२१ २१२२ × 2 • 24 मात्रा)</option>" +
              "<option value=\"m_saras\" " + (tgt === "m_saras" ? "selected" : "") + ">12. सारस (२११२×4 • 24 मात्रा)</option>" +
              "<option value=\"m_gitika\" " + (tgt === "m_gitika" ? "selected" : "") + ">13. गीतिका (२१२२×3+२१२ • 26 मात्रा)</option>" +
              "<option value=\"m_geeta\" " + (tgt === "m_geeta" ? "selected" : "") + ">14. गीता (२२१२×3+२२१ • 26 मात्रा)</option>" +
              "<option value=\"m_shuddh_geeta\" " + (tgt === "m_shuddh_geeta" ? "selected" : "") + ">15. शुद्ध गीता (२१२२×3+२१२१ • 27 मात्रा)</option>" +
              "<option value=\"m_shrigitika\" " + (tgt === "m_shrigitika" ? "selected" : "") + ">16. हरिगीतिका / श्रीगीतिका / मिश्रितगीतिका (२२१२×4 • 28 मात्रा)</option>" +
              "<option value=\"m_vachik_munishekhar\" " + (tgt === "m_vachik_munishekhar" ? "selected" : "") + ">16b. शुद्ध हरिगीतिका / मुनिशेखर (११२१२×4 • 28 मात्रा)</option>" +
              "<option value=\"m_vidhata\" " + (tgt === "m_vidhata" ? "selected" : "") + ">17. विधाता (१२२२×4 • 28 मात्रा)</option>" +
            "</optgroup>" +
            "<optgroup label=\"🎯 अन्य वाचिक छंद\">" +
              "<option value=\"m_panchchamar\" " + (tgt === "m_panchchamar" ? "selected" : "") + ">वाचिक पञ्चचामर (१२१२×4 • 24 मात्रा)</option>" +
              "<option value=\"m_vachik_bhujangprayat\" " + (tgt === "m_vachik_bhujangprayat" ? "selected" : "") + ">वाचिक भुजंगप्रयात (१२२×4 • 20 मात्रा)</option>" +
              "<option value=\"m_vachik_sragvini\" " + (tgt === "m_vachik_sragvini" ? "selected" : "") + ">वाचिक स्रग्विणी (२१२×4 • 20 मात्रा)</option>" +
              "<option value=\"m_vachik_dwijatarga\" " + (tgt === "m_vachik_dwijatarga" ? "selected" : "") + ">वाचिक द्विजतरगा (१२१२२×4 • 32 मात्रा)</option>" +
              "<option value=\"m_vachik_chanchala\" " + (tgt === "m_vachik_chanchala" ? "selected" : "") + ">वाचिक चंचला (२१२१×4 • 24 मात्रा)</option>" +
              "<option value=\"m_vachik_totak\" " + (tgt === "m_vachik_totak" ? "selected" : "") + ">वाचिक तोटक (११२×4 • 16 मात्रा)</option>" +
              "<option value=\"m_vachik_vidyunmala\" " + (tgt === "m_vachik_vidyunmala" ? "selected" : "") + ">वाचिक विद्युन्माला (२२×4 • 16 मात्रा)</option>" +
              "<option value=\"m_chandramani\" " + (tgt === "m_chandramani" ? "selected" : "") + ">चन्द्रमणि / त्रोटक (११२×3 • 12 मात्रा)</option>" +
              "<option value=\"m_madhavi\" " + (tgt === "m_madhavi" ? "selected" : "") + ">माधवी (२१२२×2+२ • 16 मात्रा)</option>" +
              "<option value=\"m_lalita\" " + (tgt === "m_lalita" ? "selected" : "") + ">ललिता (२१२२×3+२ • 23 मात्रा)</option>" +
              "<option value=\"m_vilas_chhand\" " + (tgt === "m_vilas_chhand" ? "selected" : "") + ">विलास (२१२२×3+२२ • 25 मात्रा)</option>" +
              "<option value=\"m_nishani_maapni\" " + (tgt === "m_nishani_maapni" ? "selected" : "") + ">निशानी (१२२२×3+२ • 23 मात्रा)</option>" +
              "<option value=\"m_hem_chhand\" " + (tgt === "m_hem_chhand" ? "selected" : "") + ">हेम / सुप्रिया (१२२२×3+२२ • 25 मात्रा)</option>" +
              "<option value=\"m_chanchari\" " + (tgt === "m_chanchari" ? "selected" : "") + ">चञ्चरी (१२२२×3+१२२ • 26 मात्रा)</option>" +
              "<option value=\"m_geetmala\" " + (tgt === "m_geetmala" ? "selected" : "") + ">गीतमाला (२१२२ २१२ × 2 • 24 मात्रा)</option>" +
              "<option value=\"m_vasantika\" " + (tgt === "m_vasantika" ? "selected" : "") + ">वासन्तिका (१२२ १२२२ × 2 • 24 मात्रा)</option>" +
              "<option value=\"m_deepika\" " + (tgt === "m_deepika" ? "selected" : "") + ">दीपिका (२२१२ २१२ × 2 • 24 मात्रा)</option>" +
              "<option value=\"m_dwimanoram\" " + (tgt === "m_dwimanoram" ? "selected" : "") + ">द्विमनोरम / माधव मालती (२१२२×4 • 28 मात्रा)</option>" +
              "<option value=\"m_sardd_manoram\" " + (tgt === "m_sardd_manoram" ? "selected" : "") + ">सार्द्ध मनोरम / लौकिक (२१२२×3 • 21 मात्रा)</option>" +
              "<option value=\"m_sardd_madhumalati\" " + (tgt === "m_sardd_madhumalati" ? "selected" : "") + ">सार्द्ध मधुमालती (२२१२×3 • 21 मात्रा)</option>" +
              "<option value=\"m_vachik_dwijajabhga\" " + (tgt === "m_vachik_dwijajabhga" ? "selected" : "") + ">वाचिक द्विजजभगा (१२११२×4 • 28 मात्रा)</option>" +
            "</optgroup>" +
            "<optgroup label=\"🌊 मापनी-मुक्त मात्रिक छंद\">" +
              "<option value=\"m_doha\" " + (tgt === "m_doha" ? "selected" : "") + ">दोहा छंद (13 + 11 मात्रा)</option>" +
              "<option value=\"m_soratha\" " + (tgt === "m_soratha" ? "selected" : "") + ">सोरठा छंद (11 + 13 मात्रा)</option>" +
              "<option value=\"m_chaupai\" " + (tgt === "m_chaupai" ? "selected" : "") + ">चौपाई छंद (16 मात्रा)</option>" +
              "<option value=\"m_rola\" " + (tgt === "m_rola" ? "selected" : "") + ">रोला छंद (24 मात्रा • 11+13 यति)</option>" +
              "<option value=\"m_barvai\" " + (tgt === "m_barvai" ? "selected" : "") + ">बरवै छंद (12 + 7 मात्रा)</option>" +
              "<option value=\"m_kundaliya\" " + (tgt === "m_kundaliya" ? "selected" : "") + ">कुण्डलिया छंद (6 चरण: दोहा + रोला)</option>" +
              "<option value=\"m_chhappay\" " + (tgt === "m_chhappay" ? "selected" : "") + ">छप्पय छंद (6 चरण: रोला + उल्लाला)</option>" +
              "<option value=\"m_ullala\" " + (tgt === "m_ullala" ? "selected" : "") + ">उल्लाला छंद (15 + 13 = 28 मात्रा)</option>" +
              "<option value=\"m_mahiya\" " + (tgt === "m_mahiya" ? "selected" : "") + ">माहिया छंद (3 पंक्तियाँ • 12, 10, 12 मात्रा)</option>" +
              "<option value=\"m_arya\" " + (tgt === "m_arya" ? "selected" : "") + ">आर्या छंद (12, 18, 12, 15 = 57 मात्रा)</option>" +
              "<option value=\"m_upagiti\" " + (tgt === "m_upagiti" ? "selected" : "") + ">उपगीति छंद (12, 15, 12, 15 = 54 मात्रा)</option>" +
              "<option value=\"m_geeti\" " + (tgt === "m_geeti" ? "selected" : "") + ">गीति छंद (12, 18, 12, 18 = 60 मात्रा)</option>" +
              "<option value=\"m_udgiti\" " + (tgt === "m_udgiti" ? "selected" : "") + ">उद्गीति छंद (12, 15, 12, 18 = 57 मात्रा)</option>" +
              "<option value=\"m_veer_aalha\" " + (tgt === "m_veer_aalha" ? "selected" : "") + ">वीर / आल्हा छंद (16 + 15 = 31 मात्रा)</option>" +
              "<option value=\"m_saar\" " + (tgt === "m_saar" ? "selected" : "") + ">सार छंद (16 + 12 = 28 मात्रा)</option>" +
              "<option value=\"m_sarsi\" " + (tgt === "m_sarsi" ? "selected" : "") + ">सरसी / कबीर छंद (16 + 11 = 27 मात्रा)</option>" +
              "<option value=\"m_tatank\" " + (tgt === "m_tatank" ? "selected" : "") + ">ताटंक / लावणी छंद (16 + 14 = 30 मात्रा)</option>" +
            "</optgroup>" +
            /* [v184 SINGLE-OWNER BAHAR OPTGROUP]: Canonical Urdu Bahars optgroup owned exclusively by 05-arooz (0 duplicates!) */
            "<optgroup label=\"🔤 शुद्ध वर्णिक छंद\">" +
              (window.VARNIK_CHHAND_CATALOG || []).filter(function(vc) {
                return vc && vc.id && !vc.isMuktVarnik && (vc.pattern12 || Number(vc.varnaCount || 0) < 30);
              }).map(function(vc) {
                var vNm = String(vc.name || "");
                var lbl = vNm.indexOf("वर्ण") !== -1 ? vNm : (vNm + " (" + vc.varnaCount + " वर्ण)");
                return "<option value=\"" + esc(vc.id) + "\" " + (tgt === vc.id ? "selected" : "") + ">" + esc(lbl) + "</option>";
              }).join("") +
            "</optgroup>" +
            "<optgroup label=\"🇮🇳 हिंदी काव्य विधाएँ (पृथक हिंदी व्यवस्था)\" data-pillar=\"hindi\">" +
              "<option value=\"v_geet\" " + (tgt === "v_geet" ? "selected" : "") + ">गीत विधा (मुखड़ा + अंतरे + टेक-लौटाव)</option>" +
              "<option value=\"v_navgeet\" " + (tgt === "v_navgeet" ? "selected" : "") + ">नवगीत विधा (मुखड़ा + अंतरे + पूर्व-मात्रा समांत)</option>" +
              "<option value=\"v_geetika_vidha\" " + (tgt === "v_geetika_vidha" ? "selected" : "") + ">गीतिका विधा (मुखड़ा + युग्म + हिंदी समांत)</option>" +
              "<option value=\"v_muktak\" " + (tgt === "v_muktak" ? "selected" : "") + ">मुक्तक विधा (4 पंक्तियाँ • AABA तुक)</option>" +
              "<option value=\"v_haiku\" " + (tgt === "v_haiku" ? "selected" : "") + ">हाइकु विधा (5 + 7 + 5 वर्ण)</option>" +
              "<option value=\"v_tanka\" " + (tgt === "v_tanka" ? "selected" : "") + ">तांका विधा (5 + 7 + 5 + 7 + 7 वर्ण)</option>" +
              "<option value=\"v_sedoka\" " + (tgt === "v_sedoka" ? "selected" : "") + ">सेदोका विधा (5 + 7 + 7 + 5 + 7 + 7 वर्ण)</option>" +
              "<option value=\"v_gadyakavya\" " + (tgt === "v_gadyakavya" ? "selected" : "") + ">गद्यकाव्य / गद्यगीत (काव्यात्मक गद्य, बिंब व भाव-लय)</option>" +
            "</optgroup>" +
            "<optgroup label=\"🕌 उर्दू काव्य विधाएँ (पृथक अरूज़ व्यवस्था)\" data-pillar=\"urdu\">" +
              "<option value=\"v_ghazal\" " + (tgt === "v_ghazal" ? "selected" : "") + ">ग़ज़ल विधा (मतला + रदीफ़-क़ाफ़िया + बहर + नुक़्ता)</option>" +
              "<option value=\"v_qata\" " + (tgt === "v_qata" ? "selected" : "") + ">क़ता विधा (4 मिसरे • ABCB सम-तुक)</option>" +
              "<option value=\"v_rubai\" " + (tgt === "v_rubai" ? "selected" : "") + ">रुबाई विधा (4 मिसरे AABA • हज़ज अख़रब 24 वज़्न)</option>" +
              "<option value=\"v_masnavi\" " + (tgt === "v_masnavi" ? "selected" : "") + ">मसनवी विधा (युग्म-शेर AABBCC • प्रबंधात्मक बहर)</option>" +
              "<option value=\"v_nazm\" " + (tgt === "v_nazm" ? "selected" : "") + ">नज़्म विधा (पाबंद / आज़ाद / मुअर्रा • एकल विषय)</option>" +
              "<option value=\"v_qasida\" " + (tgt === "v_qasida" ? "selected" : "") + ">क़सीदा विधा (तश्बीब + गुरेज़ + मद्ह • मतला विधान)</option>" +
              "<option value=\"v_marsiya\" " + (tgt === "v_marsiya" ? "selected" : "") + ">मर्सिया विधा (शोककाव्य • मुसद्दस 6-पंक्ति बंद)</option>" +
            "</optgroup>" +
          "</select>" +
        "</div>" +
        "<div style=\"margin-bottom:8px;\"><span class=\"kc-patan-legend\">✂️ मात्रा-पतन चिह्न: <code>'</code> या <code>’</code> = <strong>1</strong> लघु • मापनी-युक्त में <code>1+1→2</code></span></div>" +
        "<textarea id=\"matra-textarea-input\" style=\"width:100%; min-height:105px; padding:10px; border-radius:11px; border:1.5px solid var(--border); background:var(--bg); color:var(--text); font-family:inherit; font-size:14.5px; line-height:1.65;\" placeholder=\"यहाँ अपनी कविता, छंद, गीत, गीतिका या ग़ज़ल की पंक्तियाँ लिखें...\" oninput=\"state.matraInput=this.value; updateMatraResultsOnly()\">" + esc(state.matraInput || "") + "</textarea>" +
      "</div>" +
      "<div id=\"matra-results-container\"></div>";
  }

  function renderMatrikTabHTML(navHtml) {
    var _hasShriG = (window.MATRIK_CHHAND_DATA || []).some(function(x) { return x && x.id === "m_shrigitika"; });
    var _seenMIds = {};
    var mAll = (window.MATRIK_CHHAND_DATA || []).filter(function(x) {
      if (!x || !x.id || _seenMIds[x.id]) return false;
      if (x.id === "m_ghazal_hazaj" || x.id === "m_ghazal_ramal" || x.id === "m_ghazal_mutaqarib") return false;
      if (_hasShriG && x.id === "m_harigitika") return false;
      _seenMIds[x.id] = true;
      return true;
    });
    var mYukt = mAll.filter(function(x) { return x.maapniType === "maapni_yukt"; });
    var mMukt = mAll.filter(function(x) { return x.maapniType !== "maapni_yukt"; });
    var sub = pathshalaSubState.matrikSub || "maapni_yukt";

    var subBar = "<div class=\"kc-subpills-bar\">" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "maapni_yukt" ? "active" : "") + "\" onclick=\"setPathshalaSub('matrikSub','maapni_yukt')\">🎯 मापनी-युक्त व वाचिक (" + mYukt.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "maapni_mukt" ? "active" : "") + "\" onclick=\"setPathshalaSub('matrikSub','maapni_mukt')\">🌊 मापनी-मुक्त (" + mMukt.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "theory" ? "active" : "") + "\" onclick=\"setPathshalaSub('matrikSub','theory')\">📘 सिद्धांत व नियम (" + MATRIK_THEORY_TOPICS.length + ")</button>" +
    "</div>";

    if (sub === "theory") {
      return navHtml + "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div style=\"font-size:12.5px; color:var(--text-muted);\">किसी भी नियम पर टैप करके विस्तृत विवरण खोलें:</div></div>" +
        MATRIK_THEORY_TOPICS.map(function(t) {
          return renderCompactAccordionCard(t.id, t.title, t.sub, "<div style=\"white-space:pre-line;\">" + esc(t.body) + "</div>");
        }).join("");
    }

    var _extractMatraNum = function(item) {
      var s = String((item && (item.sub || item.name || item.rule)) || "");
      var mN = s.match(/(\d+)\s*मात्रा/);
      return mN ? parseInt(mN[1], 10) : 999;
    };
    var list = ((sub === "maapni_yukt") ? mYukt : mMukt).slice().sort(function(a, b) {
      var ma = _extractMatraNum(a), mb = _extractMatraNum(b);
      if (ma !== mb) return ma - mb;
      return String(a.name || "").localeCompare(String(b.name || ""), "hi");
    });
    window._kcPathshalaCatalog_matrik = list.map(function(m) { return { id: m.id, label: m.name, sub: m.sub || "" }; });
    var filtered = filterChhandId ? list.filter(function(x) { return x.id === filterChhandId; }) : list;
    return navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div class=\"kc-pathshala-search-row\">" +
          "<input id=\"kc-pathshala-search-matrik\" type=\"search\" placeholder=\"🔍 छन्द या मात्रा खोजें (" + list.length + " छन्द: दोहा, गीतिका, 28)…\" oninput=\"kcFilterPathshalaList('matrik', this.value)\" />" +
          "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);background:var(--gold-soft);color:var(--primary);font-weight:800;white-space:nowrap;padding:7px 11px;\" onclick=\"kcOpenPathshalaPickerModal('matrik', '📐 मात्रिक व वाचिक छन्द सूची')\">📋 सूची (" + list.length + ")</button>" +
        "</div>" +
        "<div id=\"kc-pathshala-cnt-matrik\" style=\"font-size:11px;color:var(--text-muted);margin-top:5px;display:flex;justify-content:space-between;align-items:center;gap:6px;\"><span>मात्रा-क्रम (छोटे से बड़े छन्द) में व्यवस्थित</span>" +
          (filterChhandId ? "<button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary); padding:3px 9px; font-size:11px;\" onclick=\"clearPathshalaDropdownFilter()\">✕ सभी देखें</button>" : "") +
        "</div>" +
      "</div>" +
      filtered.map(function(m) {
        var univ = UNIVERSAL_MAAPNI_METERS.find(function(u) { return u.id === m.id; });
        var primaryTxt = (univ && univ.primaryEx) ? univ.primaryEx.text : (m.workText || "");
        var primaryPoet = (univ && univ.primaryEx) ? univ.primaryEx.poet : (m.poet || "");
        var cleanPrimaryForCalc = primaryTxt.split("\n").filter(function(l) { return l.trim() && l.indexOf("(1)") === -1 && l.indexOf("=") === -1 && l.indexOf("चरण विधान") === -1 && l.indexOf("मात्रा का") === -1; }).join("\n");
        var extraList = [];
        if (univ && Array.isArray(univ.extraEx)) extraList = extraList.concat(univ.extraEx);
        if (MATRIK_VERIFIED_EXTRAS[m.id]) extraList = extraList.concat(MATRIK_VERIFIED_EXTRAS[m.id]);
        if (!extraList.length && Array.isArray(m.moreEx) && m.moreEx.length) {
          m.moreEx.forEach(function(mx) { if (mx && mx.trim()) extraList.push({ text: mx.trim(), poet: "अतिरिक्त मानक उदाहरण" }); });
        }

        var body = "<div><strong>परिभाषा:</strong> " + esc(m.def || "") + "</div>" +
          (m.maapniLabel ? ("<div style=\"margin-top:6px;\"><span class=\"kc-maapni-code\">" + esc(m.maapniLabel) + "</span></div>") : "") +
          (m.rule ? ("<div style=\"margin-top:6px; white-space:pre-line;\"><strong>नियम:</strong>\n" + esc(m.rule) + "</div>") : "") +
          (primaryTxt ? (
            "<div class=\"chhand-example-box\"><strong>प्रमुख उदाहरण (शिल्प सहित):</strong>\n" + esc(cleanPrimaryForCalc || primaryTxt) +
            (primaryPoet ? ("<span class=\"kc-poet-credit\">— " + esc(primaryPoet) + "</span>") : "") +
            (cleanPrimaryForCalc ? ("<button type=\"button\" class=\"kc-try-btn\" onclick=\"testExampleInGanak(dec('" + arg(cleanPrimaryForCalc) + "'), dec('" + arg(m.id) + "'))\">⚖️ गणक में लाइव जाँचें</button>") : "") +
            "</div>" +
            (cleanPrimaryForCalc ? buildAutoCraftBreakdownHTML(cleanPrimaryForCalc, (univ && univ.pattern) || m.maapniPattern || "", (univ && univ.groups) || null, false) : "")
          ) : "") +
          (extraList.length ? (
            "<div style=\"margin-top:9px;\"><strong style=\"font-size:12.5px; color:var(--primary);\">📚 अतिरिक्त संपूर्ण मानक उदाहरण (" + extraList.length + "):</strong>" +
            extraList.slice(0, 3).map(function(ex) {
              return "<div class=\"kc-extra-ex-card\">" + esc(ex.text) +
                (ex.poet ? ("<span class=\"kc-poet-credit\">— " + esc(ex.poet) + "</span>") : "") +
                "<button type=\"button\" class=\"kc-try-btn\" onclick=\"testExampleInGanak(dec('" + arg(ex.text) + "'), dec('" + arg(m.id) + "'))\">⚖️ गणक में जाँचें</button>" +
              "</div>";
            }).join("") + "</div>"
          ) : "");
        return renderCompactAccordionCard(m.id, m.name, m.sub, body);
      }).join("");
  }

  function renderVarnikTabHTML(navHtml) {
    var allV = window.VARNIK_CHHAND_CATALOG || [];
    var isMuktFn = function(x) { return !!x.isMuktVarnik || (!x.pattern12 && x.varnaCount >= 30); };
    var muktV = allV.filter(isMuktFn);
    var vrittV = allV.filter(function(x) { return !isMuktFn(x); });
    var sub = pathshalaSubState.varnikSub || "varnavritt";

    var subBar = "<div class=\"kc-subpills-bar\">" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "varnavritt" ? "active" : "") + "\" onclick=\"setPathshalaSub('varnikSub','varnavritt')\">📌 वर्णवृत्त (" + vrittV.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "mukt_varnik" ? "active" : "") + "\" onclick=\"setPathshalaSub('varnikSub','mukt_varnik')\">📜 मुक्त वर्णिक / घनाक्षरी (" + muktV.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "theory" ? "active" : "") + "\" onclick=\"setPathshalaSub('varnikSub','theory')\">📘 गण-सूत्र नियम (" + VARNIK_THEORY_TOPICS.length + ")</button>" +
    "</div>";

    if (sub === "theory") {
      return navHtml + "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div style=\"font-size:12.5px; color:var(--text-muted);\">वर्णिक शास्त्र के नियम देखने हेतु शीर्षक पर टैप करें:</div></div>" +
        VARNIK_THEORY_TOPICS.map(function(t) {
          return renderCompactAccordionCard(t.id, t.title, t.sub, "<div style=\"white-space:pre-line;\">" + esc(t.body) + "</div>");
        }).join("");
    }

    var list = ((sub === "mukt_varnik") ? muktV : vrittV).slice().sort(function(a, b) {
      var va = Number(a.varnaCount || 999), vb = Number(b.varnaCount || 999);
      if (va !== vb) return va - vb;
      return String(a.name || "").localeCompare(String(b.name || ""), "hi");
    });
    window._kcPathshalaCatalog_varnik = list.map(function(c) { var cn = String(c.name || ""); var cl = cn.indexOf("वर्ण") !== -1 ? cn : (cn + " (" + c.varnaCount + " वर्ण)"); return { id: c.id, label: cl, sub: c.ganaFormula || "" }; });
    var filtered = filterChhandId ? list.filter(function(x) { return x.id === filterChhandId; }) : list;
    return navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div class=\"kc-pathshala-search-row\">" +
          "<input id=\"kc-pathshala-search-varnik\" type=\"search\" placeholder=\"🔍 वर्णिक छन्द या वर्ण-संख्या खोजें (" + list.length + " छन्द: सवैया, घनाक्षरी, 31)…\" oninput=\"kcFilterPathshalaList('varnik', this.value)\" />" +
          "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);background:var(--gold-soft);color:var(--primary);font-weight:800;white-space:nowrap;padding:7px 11px;\" onclick=\"kcOpenPathshalaPickerModal('varnik', '🔤 वर्णिक छन्द सूची')\">📋 सूची (" + list.length + ")</button>" +
        "</div>" +
        "<div id=\"kc-pathshala-cnt-varnik\" style=\"font-size:11px;color:var(--text-muted);margin-top:5px;display:flex;justify-content:space-between;align-items:center;gap:6px;\"><span>वर्ण-संख्या क्रम में व्यवस्थित</span>" +
          (filterChhandId ? "<button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary); padding:3px 9px; font-size:11px;\" onclick=\"clearPathshalaDropdownFilter()\">✕ सभी देखें</button>" : "") +
        "</div>" +
      "</div>" +
      filtered.map(function(c) {
        var extraEx = Array.isArray(c.extraExamples) ? c.extraExamples : [];
        var vDistTxt = c.distinction || c.rule || "";
        var vExTxt = c.example || c.workText || "";
        var body = "<div><strong>वर्ण व गण-विधान:</strong> " + esc(c.ganaFormula || "") + "</div>" +
          "<div style=\"margin-top:5px;\"><span class=\"kc-maapni-code\">" + esc(c.laghuGuruStr || "") + "</span></div>" +
          "<div style=\"margin-top:6px;\"><strong>परिभाषा:</strong> " + esc(c.def || "") + "</div>" +
          (c.yati ? ("<div style=\"margin-top:5px; font-size:12.5px;\"><strong>यति विधान:</strong> " + esc(c.yati) + "</div>") : "") +
          (vDistTxt ? ("<div style=\"margin-top:5px; font-size:12.5px; color:var(--text-muted); white-space:pre-line;\"><strong>विशेष पहचान व नियम:</strong> " + esc(vDistTxt) + "</div>") : "") +
          (vExTxt ? (
            "<div class=\"chhand-example-box\"><strong>प्रमुख उदाहरण (वर्ण व गण-व्यवस्था सहित):</strong>\n" + esc(vExTxt) +
            (c.poet ? ("<span class=\"kc-poet-credit\">— " + esc(c.poet) + "</span>") : "") +
            "<button type=\"button\" class=\"kc-try-btn\" onclick=\"testExampleInGanak(dec('" + arg(vExTxt) + "'), dec('" + arg(c.id) + "'))\">⚖️ गणक में लाइव जाँचें</button>" +
            "</div>" +
            buildAutoCraftBreakdownHTML(vExTxt, "", null, true)
          ) : "") +
          (extraEx.length ? (
            "<div style=\"margin-top:9px;\"><strong style=\"font-size:12.5px; color:var(--primary);\">📚 अतिरिक्त संपूर्ण मानक उदाहरण:</strong>" +
            extraEx.map(function(ex) {
              return "<div class=\"kc-extra-ex-card\">" + esc(ex.text) +
                (ex.poet ? ("<span class=\"kc-poet-credit\">— " + esc(ex.poet) + "</span>") : "") +
                "<button type=\"button\" class=\"kc-try-btn\" onclick=\"testExampleInGanak(dec('" + arg(ex.text) + "'), dec('" + arg(c.id) + "'))\">⚖️ गणक में जाँचें</button>" +
              "</div>";
            }).join("") + "</div>"
          ) : "");
        return renderCompactAccordionCard(c.id, c.name, c.varnaCount + " वर्ण • " + (c.ganaFormula || ""), body);
      }).join("");
  }

  function renderUrduTabHTML(navHtml) {
    var sub = pathshalaSubState.urduSub || "bahar";
    var subBar = "<div class=\"kc-subpills-bar\">" +
      "<button type=\"button\" data-urdu-sub=\"bahar\" class=\"kc-subpill " + (sub === "bahar" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','bahar')\">📜 बहर कोष (" + UNIVERSAL_MAAPNI_METERS.length + ")</button>" +
      "<button type=\"button\" data-urdu-sub=\"arooz\" class=\"kc-subpill " + (sub === "arooz" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','arooz')\">📖 इल्म-ए-अरूज़</button>" +
      "<button type=\"button\" data-urdu-sub=\"patan\" class=\"kc-subpill " + (sub === "patan" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','patan')\">✂️ मात्रा-पतन नियम</button>" +
      "<button type=\"button\" data-urdu-sub=\"tukant\" class=\"kc-subpill " + (sub === "tukant" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','tukant')\">🔗 रदीफ़ व क़ाफ़िया</button>" +
    "</div>";

    if (sub === "arooz" || sub === "patan" || sub === "tukant") {
      var bank = sub === "arooz" ? URDU_AROOZ_TOPICS : (sub === "patan" ? URDU_PATAN_TOPICS : URDU_TUKANT_TOPICS);
      return navHtml + "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div style=\"font-size:12.5px; color:var(--text-muted);\">विस्तार से पढ़ने के लिए किसी भी विषय पर टैप करें:</div></div>" +
        bank.map(function(t) {
          return renderCompactAccordionCard(t.id, t.title, t.sub, "<div style=\"white-space:pre-line;\">" + esc(t.body) + "</div>");
        }).join("");
    }

    var grp = pathshalaSubState.urduBaharGroup || "सभी";
    var list = UNIVERSAL_MAAPNI_METERS.filter(function(b) {
      var isSalim = b.urduName.indexOf("सालिम") !== -1 && b.urduName.indexOf("अख़रब") === -1 && b.urduName.indexOf("अशतर") === -1 && b.urduName.indexOf("मशकूल") === -1;
      if (grp === "सालिम" && !isSalim) return false;
      if (grp === "मुरक़्क़ब/मुज़ाहिफ़" && isSalim) return false;
      return true;
    });
    window._kcPathshalaCatalog_urdu = list.map(function(b) { return { id: b.id, label: b.urduName, sub: (b.display || "") + (b.arkan ? (" • " + b.arkan) : "") }; });
    var filtered = filterChhandId ? list.filter(function(b) { return b.id === filterChhandId; }) : list;

    return navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;\">" +
          ["सभी", "सालिम", "मुरक़्क़ब/मुज़ाहिफ़"].map(function(g) {
            return "<button type=\"button\" class=\"sm-btn\" style=\"" + (grp === g ? "background:var(--primary); color:#F7DC8B; border-color:var(--gold);" : "") + "\" onclick=\"pathshalaSubState_setUGrp('" + encodeURIComponent(g).replace(/'/g, "%27") + "')\">" + esc(g) + "</button>";
          }).join("") +
        "</div>" +
        "<div class=\"kc-pathshala-search-row\">" +
          "<input id=\"kc-pathshala-search-urdu\" type=\"search\" placeholder=\"🔍 उर्दू बह्र या अर्कान खोजें (" + list.length + " बहरें: रमल, हज़ज, २१२२)…\" oninput=\"kcFilterPathshalaList('urdu', this.value)\" />" +
          "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);background:var(--gold-soft);color:var(--primary);font-weight:800;white-space:nowrap;padding:7px 11px;\" onclick=\"kcOpenPathshalaPickerModal('urdu', '🕌 उर्दू बह्र सूची')\">📋 सूची (" + list.length + ")</button>" +
        "</div>" +
        "<div id=\"kc-pathshala-cnt-urdu\" style=\"font-size:11px;color:var(--text-muted);margin-top:5px;display:flex;justify-content:space-between;align-items:center;gap:6px;\"><span>उर्दू अरूज़ बहर क्रम में व्यवस्थित</span>" +
          (filterChhandId ? "<button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary); padding:3px 9px; font-size:11px;\" onclick=\"clearPathshalaDropdownFilter()\">✕ सभी देखें</button>" : "") +
        "</div>" +
      "</div>" +
      filtered.map(function(b) {
        var pEx = b.primaryEx || null;
        var exArr = Array.isArray(b.extraEx) ? b.extraEx : [];
        var body = "<div class=\"kc-maapni-code\">" + esc(b.display) + "</div>" +
          "<div style=\"margin-top:6px;\"><strong>अरकान:</strong> " + esc(b.arkan) + " • <strong>मात्रा भार:</strong> " + b.matra + "</div>" +
          "<div style=\"margin-top:5px;\"><strong>हिंदी समतुल्य छंद:</strong> " + esc(b.hindiName) + "</div>" +
          "<div style=\"margin-top:5px;\"><strong>परिचय:</strong> " + esc(b.rule) + "</div>" +
          (pEx ? (
            "<div class=\"chhand-example-box\"><strong>प्रमुख मानक शेर (तक़्तीअ सहित):</strong>\n" + esc(pEx.text) +
            "<span class=\"kc-poet-credit\">— " + esc(pEx.poet) + "</span>" +
            "<button type=\"button\" class=\"kc-try-btn\" onclick=\"testExampleInGanak(dec('" + arg(pEx.text) + "'), dec('" + arg(b.id) + "'))\">⚖️ गणक में लाइव जाँचें</button>" +
            "</div>" +
            buildAutoCraftBreakdownHTML(pEx.text, b.pattern, b.groups, false)
          ) : "") +
          (exArr.length ? (
            "<div style=\"margin-top:9px;\"><strong style=\"font-size:12.5px; color:var(--primary);\">📚 अतिरिक्त संपूर्ण मानक उदाहरण (" + exArr.length + "):</strong>" +
            exArr.map(function(ex) {
              return "<div class=\"kc-extra-ex-card\">" + esc(ex.text) +
                "<span class=\"kc-poet-credit\">— " + esc(ex.poet) + "</span>" +
                "<button type=\"button\" class=\"kc-try-btn\" onclick=\"testExampleInGanak(dec('" + arg(ex.text) + "'), dec('" + arg(b.id) + "'))\">⚖️ गणक में जाँचें</button>" +
              "</div>";
            }).join("") + "</div>"
          ) : "");
        return renderCompactAccordionCard(b.id, b.urduName, b.display + " • " + b.arkan, body);
      }).join("");
  }

  function renderVidhaTabHTML(navHtml) {
    var sub = pathshalaSubState.vidhaSub || "geet";
    var subBar = "<div class=\"kc-subpills-bar\">" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "geet" ? "active" : "") + "\" onclick=\"setPathshalaSub('vidhaSub','geet')\">🎵 गीत पाठशाला (" + GEET_PATHSHALA_MODULES.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "ghazal" ? "active" : "") + "\" onclick=\"setPathshalaSub('vidhaSub','ghazal')\">🕌 ग़ज़ल पाठशाला (" + GHAZAL_PATHSHALA_MODULES.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "padya" ? "active" : "") + "\" onclick=\"setPathshalaSub('vidhaSub','padya')\">📜 अन्य पद्य विधाएँ (" + OTHER_PADYA_VIDHAS.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "gadya" ? "active" : "") + "\" onclick=\"setPathshalaSub('vidhaSub','gadya')\">📝 गद्य विधाएँ (" + GADYA_VIDHAS.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "compare" ? "active" : "") + "\" onclick=\"setPathshalaSub('vidhaSub','compare')\">⚖️ छंद बनाम विधा (" + VIDHA_COMPARISONS.length + ")</button>" +
    "</div>";

    if (sub === "geet" || sub === "ghazal") {
      var mods = (sub === "geet") ? GEET_PATHSHALA_MODULES : GHAZAL_PATHSHALA_MODULES;
      var filteredM = filterChhandId ? mods.filter(function(m) { return m.id === filterChhandId; }) : mods;
      return navHtml +
        "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
          "<div class=\"field\" style=\"margin-bottom:0;\">" +
            "<select onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
              "<option value=\"\">— " + (sub === "geet" ? "गीत सीखने के क्रमवार अध्याय चुनें" : "ग़ज़ल सीखने के क्रमवार अध्याय चुनें") + " (" + mods.length + ") —</option>" +
              mods.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + (filterChhandId === m.id ? "selected" : "") + ">" + esc(m.title) + "</option>"; }).join("") +
            "</select>" +
          (filterChhandId ? "<div style=\"margin-top:7px; display:flex; justify-content:flex-end;\"><button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary);\" onclick=\"clearPathshalaDropdownFilter()\">✕ फ़िल्टर बंद करें (सभी देखें)</button></div>" : "") +
          "</div>" +
        "</div>" +
        filteredM.map(function(m) {
          return renderCompactAccordionCard(m.id, m.title, m.sub, "<div style=\"white-space:pre-line;\">" + esc(m.body) + "</div>");
        }).join("");
    }

    if (sub === "compare") {
      return navHtml + "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div style=\"font-size:12.5px; color:var(--text-muted);\">गीतिका छंद बनाम गीतिका विधा, छंद बनाम विधा व अन्य तुलनाएँ खोलकर पढ़ें:</div></div>" +
        VIDHA_COMPARISONS.map(function(c) {
          return renderCompactAccordionCard(c.id, c.title, c.sub, "<div style=\"white-space:pre-line;\">" + esc(c.body) + "</div>");
        }).join("");
    }

    if (sub === "gadya") {
      var gFiltered = filterChhandId ? GADYA_VIDHAS.filter(function(g) { return g.id === filterChhandId; }) : GADYA_VIDHAS;
      return navHtml + "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div class=\"field\" style=\"margin-bottom:0;\">" +
          "<select onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
            "<option value=\"\">— सीधे गद्य विधा चुनें (" + GADYA_VIDHAS.length + ") —</option>" +
            GADYA_VIDHAS.map(function(g) { return "<option value=\"" + esc(g.id) + "\" " + (filterChhandId === g.id ? "selected" : "") + ">" + esc(g.name) + "</option>"; }).join("") +
          "</select>" +
          (filterChhandId ? "<div style=\"margin-top:7px; display:flex; justify-content:flex-end;\"><button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary);\" onclick=\"clearPathshalaDropdownFilter()\">✕ फ़िल्टर बंद करें (सभी देखें)</button></div>" : "") +
        "</div></div>" +
        gFiltered.map(function(g) {
          return renderCompactAccordionCard(g.id, g.name, g.sub, "<div style=\"white-space:pre-line;\">" + esc(g.body) + "</div>");
        }).join("");
    }

    var pFiltered = filterChhandId ? OTHER_PADYA_VIDHAS.filter(function(v) { return v.id === filterChhandId; }) : OTHER_PADYA_VIDHAS;
    return navHtml + "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
      "<div class=\"field\" style=\"margin-bottom:0;\">" +
        "<select onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
          "<option value=\"\">— सीधे पद्य विधा चुनें (" + OTHER_PADYA_VIDHAS.length + ") —</option>" +
          OTHER_PADYA_VIDHAS.map(function(v) { return "<option value=\"" + esc(v.id) + "\" " + (filterChhandId === v.id ? "selected" : "") + ">" + esc(v.name) + "</option>"; }).join("") +
        "</select>" +
        (filterChhandId ? "<div style=\"margin-top:7px; display:flex; justify-content:flex-end;\"><button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary);\" onclick=\"clearPathshalaDropdownFilter()\">✕ फ़िल्टर बंद करें (सभी देखें)</button></div>" : "") +
      "</div></div>" +
      pFiltered.map(function(v) {
        var body = "<div><strong>सरल परिभाषा:</strong> " + esc(v.simpleDef) + "</div>" +
          "<div style=\"margin-top:7px; padding:8px 10px; border-radius:10px; background:var(--gold-soft);\"><strong>📐 संरचना:</strong> " + esc(v.structure) + "</div>" +
          "<div style=\"margin-top:7px; white-space:pre-line;\"><strong>✅ प्रमुख नियम:</strong>\n" + esc(v.rules) + "</div>" +
          "<div class=\"chhand-example-box\"><strong>उदाहरण:</strong>\n" + esc(v.example) + "</div>";
        return renderCompactAccordionCard(v.id, v.name, v.sub, body);
      }).join("");
  }

  window.kcGetChhandHubState = function() {
    return { tab: chhandHubTab, urduSub: pathshalaSubState.urduSub || "bahar" };
  };

  // [v184 QUICK TARGET FILTER] + [v236 UNIFIED SCHOLARLY CHHAND & 185-BAHAR SEARCHABLE PICKER]:
  // Zero conflict with 13-prosody pillar switcher; searches ALL Hindi Chhands/Vidhas + ALL 185 Urdu Bahars in <2ms!
  function kcMatchesChhandQuery(hayText, qRaw) {
    var q = String(qRaw || "").trim();
    if (!q) return true;
    var hay = String(hayText || "");
    if (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1) return true;
    var devToAsc = function(s) { return String(s || "").replace(/[०-९]/g, function(d) { return String(d.charCodeAt(0) - 2406); }); };
    if (devToAsc(hay).toLowerCase().indexOf(devToAsc(q).toLowerCase()) !== -1) return true;
    if (typeof window.kcSmartHindiMatch === "function" && window.kcSmartHindiMatch(hay, q)) return true;
    return false;
  }

  function kcCollectAllPickerCatalog() {
    var sel = document.getElementById("matra-target-select");
    var groups = [];
    var autoText = "✨ स्मार्ट स्वतः पहचान (हिन्दी छन्द • गीत • गद्यकाव्य • ग़ज़ल)";
    if (sel) {
      var autoOp = sel.querySelector('option[value="auto"]');
      if (autoOp && autoOp.textContent) autoText = autoOp.textContent;
      var ogSources = (Array.isArray(sel._kcAllOptgroups2555) && sel._kcAllOptgroups2555.length)
        ? sel._kcAllOptgroups2555.map(function(x) { return x && x.node; }).filter(Boolean)
        : Array.prototype.slice.call(sel.querySelectorAll("optgroup"));
      var liveCustomOg = sel.querySelector('optgroup[data-kc-custom-grp="1"]');
      if (liveCustomOg) {
        ogSources = ogSources.filter(function(og) { return og && og.getAttribute("data-kc-custom-grp") !== "1"; });
        ogSources.push(liveCustomOg);
      }
      var seenOgLabels = {};
      ogSources.forEach(function(og) {
        if (!og || seenOgLabels[og.label]) return;
        seenOgLabels[og.label] = true;
        var pAttr = og.getAttribute("data-pillar") || (/उर्दू|बहरें|बह्र|अरूज़|ग़ज़ल/.test(og.label || "") ? "urdu" : "hindi");
        // [v255 DOM FIX]: <optgroup> has NO .options property in HTML DOM — use querySelectorAll("option")!
        var ogOpts = og.querySelectorAll ? og.querySelectorAll("option") : (og.children || []);
        var opts = [];
        for (var j = 0; j < ogOpts.length; j++) {
          var o = ogOpts[j];
          if (o && o.value) opts.push({ value: o.value, text: o.textContent || o.label || o.value, extra: "" });
        }
        if (opts.length) {
          groups.push({ id: og.id || "", label: og.label || "", pillar: pAttr, options: opts });
        }
      });
    }
    // Enrich Urdu Bahars group with ALL 185 authoritative Bahars from KC_AROOZ_API.BAHARS (never capped at 35!)
    var aroozBahars = (window.KC_AROOZ_API && Array.isArray(window.KC_AROOZ_API.BAHARS)) ? window.KC_AROOZ_API.BAHARS : [];
    if (aroozBahars.length) {
      var bIdx = groups.findIndex(function(g) { return g.id === "kc-arooz-optgroup-2541" || String(g.label || "").indexOf("प्रमुख बहरें") !== -1; });
      var fullBaharOpts = aroozBahars.map(function(b) {
        return {
          value: b.id,
          text: (b.name || b.id) + " (" + (b.display || "") + ")",
          extra: (b.fam || "") + " " + (b.arkan || "") + " " + (b.pattern || "")
        };
      });
      var bGroupObj = {
        id: "kc-arooz-optgroup-2541",
        label: "🕌 सम्पूर्ण उर्दू अरूज़ बहर कोष (" + fullBaharOpts.length + " प्रमाणित बहरें)",
        pillar: "urdu",
        options: fullBaharOpts
      };
      if (bIdx >= 0) groups[bIdx] = bGroupObj;
      else groups.push(bGroupObj);
    }
    return { autoText: autoText, groups: groups };
  }

  window.kcSyncChhandPickerUI = function() {
    var sel = document.getElementById("matra-target-select");
    var lbl = document.getElementById("kc-target-selected-lbl");
    var sub = document.getElementById("kc-target-selected-sub");
    var cntEl = document.getElementById("kc-target-filter-cnt");
    if (!sel || !lbl) return;
    var curVal = (window.state && state.matraTargetChhand) ? state.matraTargetChhand : (sel.value || "auto");
    var pil = (window.state && state.matraProsodyPillar) || "auto";
    var chosenText = "";
    var chosenSub = "";
    if (curVal === "auto") {
      var autoOp = sel.querySelector('option[value="auto"]');
      chosenText = (autoOp && autoOp.textContent) ? autoOp.textContent.split("(")[0].trim() : "✨ स्मार्ट स्वतः पहचान";
      chosenSub = pil === "hindi"
        ? "पृथक हिन्दी छन्दशास्त्र व विधा पहचान सक्रिय"
        : (pil === "urdu" ? "191 उर्दू बहर व अरूज़ तक़्तीअ सक्रिय" : "हिन्दी छन्द, गीत, गद्यकाव्य व 191 उर्दू बह्र में स्वतः पहचान");
    } else {
      var optEl = sel.querySelector('option[value="' + curVal.replace(/"/g, "") + '"]');
      if (optEl) {
        var fullT = optEl.textContent || curVal;
        var pPos = fullT.indexOf("(");
        chosenText = (pPos > 0) ? fullT.slice(0, pPos).trim() : fullT;
        chosenSub = (pPos > 0) ? fullT.slice(pPos).replace(/^\(|\)$/g, "").trim() : "विशेष चयनित लक्ष्य छन्द";
      } else if (curVal.indexOf("rb_") === 0 && window.KC_AROOZ_API && window.KC_AROOZ_API.BAHAR_BY_ID && window.KC_AROOZ_API.BAHAR_BY_ID[curVal]) {
        var bObj = window.KC_AROOZ_API.BAHAR_BY_ID[curVal];
        chosenText = bObj.name || curVal;
        chosenSub = (bObj.display || "") + (bObj.arkan ? (" • " + bObj.arkan) : "");
      } else {
        chosenText = curVal;
        chosenSub = "चयनित लक्ष्य छन्द";
      }
    }
    lbl.textContent = chosenText;
    if (sub) sub.textContent = chosenSub;
    if (cntEl) {
      var cat = kcCollectAllPickerCatalog();
      var tot = 0;
      cat.groups.forEach(function(g) {
        if (pil === "auto" || g.pillar === pil) tot += g.options.length;
      });
      cntEl.textContent = tot + "+ छन्द व बह्र उपलब्ध";
    }
  };

  window.kcOnMatraTargetSelectChange = function(val) {
    var chosen = val || "auto";
    var sel = document.getElementById("matra-target-select");
    if (sel) {
      if (chosen !== "auto" && !sel.querySelector('option[value="' + chosen.replace(/"/g, "") + '"]')) {
        if (chosen.indexOf("rb_") === 0 && window.KC_AROOZ_API && window.KC_AROOZ_API.BAHAR_BY_ID && window.KC_AROOZ_API.BAHAR_BY_ID[chosen]) {
          var bSel = window.KC_AROOZ_API.BAHAR_BY_ID[chosen];
          var oNew = document.createElement("option");
          oNew.value = bSel.id;
          oNew.textContent = (bSel.name || bSel.id) + " (" + (bSel.display || "") + ")";
          var rg = document.getElementById("kc-arooz-optgroup-2541") || sel;
          rg.appendChild(oNew);
        }
      }
      sel.value = chosen;
    }
    if (typeof state !== "undefined") state.matraTargetChhand = chosen;
    window.kcSyncChhandPickerUI();
    if (typeof updateMatraResultsOnly === "function") updateMatraResultsOnly(true);
    if (typeof window.kcRefreshLiveRuknBar2542 === "function") window.kcRefreshLiveRuknBar2542();
  };

  window.kcFilterMatraTargetSelect = function(rawQ) {
    var inpModal = document.getElementById("kc-target-filter-input");
    if (inpModal) {
      if (inpModal.value !== String(rawQ || "")) inpModal.value = String(rawQ || "");
      inpModal.dispatchEvent(new Event("input"));
    }
  };

  window.kcOpenChhandPickerModal = function() {
    var sel = document.getElementById("matra-target-select");
    if (!sel) return;
    var old = document.getElementById("kc-chhand-picker-modal");
    if (old) old.remove();
    var pil = (window.state && state.matraProsodyPillar) || "auto";
    var curVal = (typeof state !== "undefined" && state.matraTargetChhand) ? state.matraTargetChhand : (sel.value || "auto");
    var catalog = kcCollectAllPickerCatalog();

    var ov = document.createElement("div");
    ov.id = "kc-chhand-picker-modal";
    ov.className = "modal-overlay open";
    ov.style.zIndex = "999996";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };

    var sheet = document.createElement("div");
    sheet.className = "modal-sheet";
    sheet.style.cssText = "max-width:620px;max-height:86vh;display:flex;flex-direction:column;";
    var head = document.createElement("div");
    head.className = "modal-head";
    var hTitle = document.createElement("h3");
    hTitle.className = "modal-title";
    hTitle.textContent = pil === "hindi" ? "🇮🇳 हिन्दी छन्द व विधा चुनें" : (pil === "urdu" ? "🕌 उर्दू अरूज़ व 191 बहर चुनें" : "🔎 छन्द, मापनी व 191 बह्र चुनें");
    var xBtn = document.createElement("button");
    xBtn.type = "button";
    xBtn.className = "close-btn";
    xBtn.textContent = "✕";
    xBtn.onclick = function() { ov.remove(); };
    head.appendChild(hTitle);
    head.appendChild(xBtn);

    var topBar = document.createElement("div");
    topBar.style.cssText = "padding:10px 12px;border-bottom:1px solid var(--border);background:var(--bg-elevated);";
    var inp = document.createElement("input");
    inp.id = "kc-target-filter-input";
    inp.type = "search";
    inp.placeholder = "🔍 नाम, मात्रा, वर्ण या रुकन खोजें (दोहा, 28, घनाक्षरी, रमल, २१२२)…";
    inp.style.cssText = "width:100%;padding:9px 12px;border-radius:11px;border:1.5px solid var(--gold);background:var(--bg);color:var(--text);font-family:inherit;font-size:13px;margin-bottom:8px;";
    var catBox = document.createElement("div");
    catBox.id = "kc-cp-cats";
    catBox.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;";
    var statLine = document.createElement("div");
    statLine.style.cssText = "font-size:11px;color:var(--text-muted);margin-top:6px;font-weight:700;";
    topBar.appendChild(inp);
    topBar.appendChild(catBox);
    topBar.appendChild(statLine);

    var listBox = document.createElement("div");
    listBox.id = "kc-cp-list";
    listBox.style.cssText = "flex:1;overflow-y:auto;padding:10px 12px;";

    sheet.appendChild(head);
    sheet.appendChild(topBar);
    sheet.appendChild(listBox);
    ov.appendChild(sheet);
    document.body.appendChild(ov);

    var allCats = [
      { id: "all", lbl: "सभी", pil: "both" },
      { id: "maapni", lbl: "🎯 17 मापनी", pil: "hindi" },
      { id: "mukt", lbl: "🌊 मात्रिक", pil: "hindi" },
      { id: "varnik", lbl: "🔤 वर्णिक", pil: "hindi" },
      { id: "ghanakshari", lbl: "📜 घनाक्षरी", pil: "hindi" },
      { id: "bahar", lbl: "🕌 उर्दू बह्र", pil: "urdu" },
      { id: "vidha", lbl: "🎭 विधा", pil: "both" }
    ];
    var cats = allCats.filter(function(c) { return pil === "auto" || c.pil === "both" || c.pil === pil; });
    var activeCat = "all";
    var classifyGroup = function(lbl) {
      var s = String(lbl || "");
      if (s.indexOf("घनाक्षरी") !== -1) return "ghanakshari";
      if (s.indexOf("17 मापनी") !== -1 || s.indexOf("वाचिक") !== -1) return "maapni";
      if (s.indexOf("मात्रिक") !== -1) return "mukt";
      if (s.indexOf("वर्णिक") !== -1) return "varnik";
      if (s.indexOf("बहर") !== -1 || s.indexOf("बह्र") !== -1) return "bahar";
      if (s.indexOf("विधा") !== -1) return "vidha";
      return "mukt";
    };
    var pickItem = function(chosen) {
      ov.remove();
      window.kcOnMatraTargetSelectChange(chosen);
    };
    var makeRowBtn = function(val, txt, subTxt, isActive) {
      var b = document.createElement("button");
      b.type = "button";
      b.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;padding:8px 11px;margin-bottom:5px;border-radius:10px;border:1.5px solid " + (isActive ? "var(--gold)" : "var(--border)") + ";background:" + (isActive ? "var(--gold-soft)" : "var(--bg)") + ";color:var(--text);font-family:inherit;cursor:pointer;";
      var leftW = document.createElement("div");
      leftW.style.cssText = "flex:1;min-width:0;";
      var tDiv = document.createElement("div");
      tDiv.style.cssText = "font-size:12.5px;font-weight:" + (isActive ? "800" : "700") + ";color:" + (isActive ? "var(--primary)" : "var(--text)") + ";line-height:1.35;";
      tDiv.textContent = txt;
      leftW.appendChild(tDiv);
      if (subTxt) {
        var sDiv = document.createElement("div");
        sDiv.style.cssText = "font-size:11px;color:var(--text-muted);margin-top:1px;line-height:1.3;";
        sDiv.textContent = subTxt;
        leftW.appendChild(sDiv);
      }
      var spR = document.createElement("span");
      spR.textContent = isActive ? "✓" : "›";
      spR.style.cssText = "flex-shrink:0;font-weight:800;color:" + (isActive ? "var(--primary)" : "var(--text-muted)") + ";";
      b.appendChild(leftW);
      b.appendChild(spR);
      b.onclick = function() { pickItem(val); };
      return b;
    };
    var paint = function() {
      catBox.innerHTML = "";
      cats.forEach(function(c) {
        var on = (activeCat === c.id);
        var cb = document.createElement("button");
        cb.type = "button";
        cb.className = "sm-btn";
        cb.textContent = c.lbl;
        cb.style.cssText = "padding:4px 10px;font-size:11.5px;border-radius:999px;" + (on ? "background:var(--primary);color:#FFF9EC;border-color:var(--primary);font-weight:800;" : "");
        cb.onclick = function() { activeCat = c.id; paint(); };
        catBox.appendChild(cb);
      });
      var q = String(inp.value || "").trim();
      listBox.innerHTML = "";
      var rendered = 0;
      if (activeCat === "all" && (!q || kcMatchesChhandQuery(catalog.autoText + " स्वतः auto", q))) {
        listBox.appendChild(makeRowBtn("auto", catalog.autoText, "रचना लिखते ही स्वचालित शास्त्रीय पहचान व सुधार", curVal === "auto"));
        rendered += 1;
      }
      var capPerGroup = q ? 120 : 40;
      catalog.groups.forEach(function(grp) {
        if (pil !== "auto" && grp.pillar !== pil) return;
        var gCat = classifyGroup(grp.label);
        if (activeCat !== "all" && activeCat !== gCat) return;
        var rows = grp.options.filter(function(o) {
          return kcMatchesChhandQuery(o.text + " " + grp.label + " " + (o.extra || "") + " " + o.value, q);
        });
        if (!rows.length) return;
        var hdr = document.createElement("div");
        hdr.style.cssText = "font-size:11.5px;font-weight:800;color:var(--primary);margin:9px 0 5px;padding-bottom:3px;border-bottom:1px dashed var(--border);";
        hdr.textContent = grp.label + " (" + rows.length + ")";
        listBox.appendChild(hdr);
        var showRows = (activeCat === "all" && !q) ? rows.slice(0, capPerGroup) : rows;
        showRows.forEach(function(o) {
          var pIdx = o.text.indexOf("(");
          var mainT = (pIdx > 0) ? o.text.slice(0, pIdx).trim() : o.text;
          var subT = (pIdx > 0) ? o.text.slice(pIdx).replace(/^\(|\)$/g, "").trim() : (o.extra || "");
          listBox.appendChild(makeRowBtn(o.value, mainT, subT, o.value === curVal));
          rendered += 1;
        });
        if (rows.length > showRows.length) {
          var moreBtn = document.createElement("button");
          moreBtn.type = "button";
          moreBtn.className = "sm-btn";
          moreBtn.style.cssText = "width:100%;margin:4px 0 8px;border-color:var(--gold);color:var(--primary);font-weight:700;";
          moreBtn.textContent = "➕ शेष " + (rows.length - showRows.length) + " और देखें (या ऊपर नाम लिखकर खोजें)";
          moreBtn.onclick = function() { activeCat = gCat; paint(); };
          listBox.appendChild(moreBtn);
        }
      });
      statLine.textContent = q ? ("🔎 खोज परिणाम: " + rendered + " विकल्प मिले") : ("कुल प्रदर्शित: " + rendered + " • नाम, मात्रा या रुकन लिखते ही तुरंत फ़िल्टर होगा");
      if (!rendered) {
        var emp = document.createElement("div");
        emp.className = "empty-box";
        emp.textContent = "इस खोज से कोई छन्द या बह्र नहीं मिला। कृपया अन्य शब्द या मात्रा संख्या लिखें।";
        listBox.appendChild(emp);
      }
    };
    paint();
    inp.addEventListener("input", paint);
    setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60);
  };

  window.kcOpenPathshalaPickerModal = function(tabKey, modalTitle) {
    var items = window["_kcPathshalaCatalog_" + tabKey] || [];
    if (!items.length) return;
    var old = document.getElementById("kc-pathshala-picker-modal");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "kc-pathshala-picker-modal";
    ov.className = "modal-overlay open";
    ov.style.zIndex = "999996";
    ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
    var sheet = document.createElement("div");
    sheet.className = "modal-sheet";
    sheet.style.cssText = "max-width:580px;max-height:84vh;display:flex;flex-direction:column;";
    var head = document.createElement("div");
    head.className = "modal-head";
    var hT = document.createElement("h3");
    hT.className = "modal-title";
    hT.textContent = modalTitle || "📋 छन्द सूची";
    var xB = document.createElement("button");
    xB.type = "button"; xB.className = "close-btn"; xB.textContent = "✕";
    xB.onclick = function() { ov.remove(); };
    head.appendChild(hT); head.appendChild(xB);
    var topB = document.createElement("div");
    topB.style.cssText = "padding:10px 12px;border-bottom:1px solid var(--border);background:var(--bg-elevated);";
    var inp = document.createElement("input");
    inp.type = "search";
    inp.placeholder = "🔍 नाम या मात्रा/वर्ण लिखकर खोजें…";
    inp.style.cssText = "width:100%;padding:8px 11px;border-radius:11px;border:1.5px solid var(--gold);background:var(--bg);color:var(--text);font-family:inherit;font-size:13px;";
    topB.appendChild(inp);
    var lBox = document.createElement("div");
    lBox.style.cssText = "flex:1;overflow-y:auto;padding:10px 12px;";
    sheet.appendChild(head); sheet.appendChild(topB); sheet.appendChild(lBox);
    ov.appendChild(sheet); document.body.appendChild(ov);
    var paintP = function() {
      var q = String(inp.value || "").trim();
      lBox.innerHTML = "";
      var matched = items.filter(function(it) { return kcMatchesChhandQuery((it.label || "") + " " + (it.sub || ""), q); });
      if (!matched.length) {
        var em = document.createElement("div"); em.className = "empty-box"; em.textContent = "कोई छन्द नहीं मिला।"; lBox.appendChild(em); return;
      }
      matched.forEach(function(it) {
        var isA = (filterChhandId === it.id);
        var b = document.createElement("button");
        b.type = "button";
        b.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;padding:8px 11px;margin-bottom:5px;border-radius:10px;border:1.5px solid " + (isA ? "var(--gold)" : "var(--border)") + ";background:" + (isA ? "var(--gold-soft)" : "var(--bg)") + ";color:var(--text);font-family:inherit;cursor:pointer;";
        var lw = document.createElement("div");
        lw.style.cssText = "flex:1;min-width:0;";
        var td = document.createElement("div");
        td.style.cssText = "font-size:12.5px;font-weight:700;color:" + (isA ? "var(--primary)" : "var(--text)") + ";";
        td.textContent = it.label;
        lw.appendChild(td);
        if (it.sub) {
          var sd = document.createElement("div");
          sd.style.cssText = "font-size:11px;color:var(--text-muted);margin-top:1px;";
          sd.textContent = it.sub;
          lw.appendChild(sd);
        }
        var sr = document.createElement("span"); sr.textContent = isA ? "✓" : "›";
        b.appendChild(lw); b.appendChild(sr);
        b.onclick = function() {
          if (filterChhandId && filterChhandId !== it.id) openDropTapIds[filterChhandId] = false;
          filterChhandId = it.id;
          openDropTapIds[it.id] = true;
          ov.remove();
          renderMatraPane();
        };
        lBox.appendChild(b);
      });
    };
    paintP();
    inp.addEventListener("input", paintP);
    setTimeout(function() { try { inp.focus(); } catch (e) {} }, 60);
  };

  window.kcFilterPathshalaList = function(tabKey, rawQ) {
    var box = document.getElementById("manch-matra");
    if (!box) return;
    var q = String(rawQ || "").trim();
    var cards = box.querySelectorAll(".kc-acc-item");
    var vis = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var match = kcMatchesChhandQuery(card.textContent || "", q);
      card.style.display = match ? "" : "none";
      if (match) vis += 1;
    }
    var cntEl = document.getElementById("kc-pathshala-cnt-" + tabKey);
    if (cntEl && cntEl.firstElementChild) {
      cntEl.firstElementChild.textContent = q ? ("🔎 " + vis + " / " + cards.length + " परिणाम मिले") : (tabKey === "varnik" ? "वर्ण-संख्या क्रम में व्यवस्थित" : (tabKey === "urdu" ? "उर्दू अरूज़ बहर क्रम में व्यवस्थित" : "मात्रा-क्रम (छोटे से बड़े छन्द) में व्यवस्थित"));
    }
  };

  window.renderMatraPane = function() {
    var box = document.getElementById("manch-matra");
    if (!box) return;
    var navHtml = "<div class=\"chhand-subnav\">" +
      "<button type=\"button\" data-chhand-tab=\"ganak\" class=\"chhand-subbtn " + (chhandHubTab === "ganak" ? "active" : "") + "\" onclick=\"setChhandHubTab('ganak')\">⚖️ गणक व सुधारक</button>" +
      "<button type=\"button\" data-chhand-tab=\"matrik\" class=\"chhand-subbtn " + (chhandHubTab === "matrik" ? "active" : "") + "\" onclick=\"setChhandHubTab('matrik')\">📐 मात्रिक व वाचिक</button>" +
      "<button type=\"button\" data-chhand-tab=\"varnik\" class=\"chhand-subbtn " + (chhandHubTab === "varnik" ? "active" : "") + "\" onclick=\"setChhandHubTab('varnik')\">🔤 वर्णिक छंद</button>" +
      "<button type=\"button\" data-chhand-tab=\"urdu\" class=\"chhand-subbtn " + (chhandHubTab === "urdu" ? "active" : "") + "\" onclick=\"setChhandHubTab('urdu')\">🕌 उर्दू काव्यशास्त्र</button>" +
      "<button type=\"button\" data-chhand-tab=\"vidha\" class=\"chhand-subbtn " + (chhandHubTab === "vidha" ? "active" : "") + "\" onclick=\"setChhandHubTab('vidha')\">🎭 विधा पाठशाला</button>" +
    "</div>";

    // [v212 SINGLE-OWNER CANONICAL renderMatraPane]: Zero 10x monkey-patching — all extensions hook via KC_LIFECYCLE!
    var _savedTgt = (window.state && state.matraTargetChhand) || "auto";
    if (chhandHubTab === "matrik") {
      box.innerHTML = renderMatrikTabHTML(navHtml);
    } else if (chhandHubTab === "varnik") {
      box.innerHTML = renderVarnikTabHTML(navHtml);
    } else if (chhandHubTab === "urdu") {
      box.innerHTML = renderUrduTabHTML(navHtml);
    } else if (chhandHubTab === "vidha") {
      box.innerHTML = renderVidhaTabHTML(navHtml);
    } else {
      if (!document.getElementById("kc-ganak-v46-box")) box.innerHTML = "";
      var existingTa = document.getElementById("matra-textarea-input");
      var existingRes = document.getElementById("matra-results-container");
      if (!existingTa || !existingRes || !document.getElementById("matra-target-select")) {
        box.innerHTML = renderGanakPaneHTML(navHtml);
      } else {
        var oldNav = box.querySelector(".chhand-subnav");
        if (oldNav) oldNav.outerHTML = navHtml;
        if (existingTa.value !== (state.matraInput || "")) existingTa.value = state.matraInput || "";
      }
      var fb = box.querySelector(".form-box");
      if (fb && !fb.id) fb.id = "kc-ganak-v46-box";
      updateMatraResultsOnly();
    }
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") {
      window.KC_LIFECYCLE.emit("renderMatraPane:after", { box: box, tab: chhandHubTab, savedTarget: _savedTgt });
      if (typeof window.kcSyncChhandPickerUI === "function") window.kcSyncChhandPickerUI();
    }
  };

  var _kcDebMatraTimer04 = null;
  function _runUpdateMatraResultsCore() {
    var resBox = document.getElementById("matra-results-container");
    if (!resBox) return;
    var inputTxt = (state.matraInput || "").trim();
    if (!inputTxt) {
      resBox.innerHTML = "<div class=\"empty-box\">ऊपर कोई भी काव्य पंक्ति, छंद, गीत, गीतिका या ग़ज़ल लिखें—तुरंत शिल्प स्कोर, विशेषताएँ, कमियाँ और सटीक सुधार सुझाव यहाँ दिखेंगे।</div>";
      return;
    }
    resBox.innerHTML = window.buildPoemAnalysisHTML(inputTxt, "", state.matraTargetChhand || "auto");
  }
  window.updateMatraResultsOnly = function(immediate) {
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("updateMatraResultsOnly:before", { immediate: !!immediate });
    if (immediate) {
      if (_kcDebMatraTimer04) { clearTimeout(_kcDebMatraTimer04); _kcDebMatraTimer04 = null; }
      _runUpdateMatraResultsCore();
      return;
    }
    if (_kcDebMatraTimer04) clearTimeout(_kcDebMatraTimer04);
    _kcDebMatraTimer04 = setTimeout(function() { _kcDebMatraTimer04 = null; _runUpdateMatraResultsCore(); }, 160);
  };

  // [v171 KC_LIFECYCLE] Poem Reader Chhand Craft Inspector toggle
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openReader:after", "reader_chhand_panel", function(ctx) {
      var p = (ctx && ctx.poem) || (state.poems || []).find(function(x) { return x.id === (ctx && ctx.poemId); });
      var body = document.getElementById("reader-body");
      if (!p || !body || body.querySelector("#kc-reader-chhand-panel")) return;
      var panel = document.createElement("div");
      panel.id = "kc-reader-chhand-panel";
      panel.style.marginTop = "14px";
      panel.innerHTML =
        "<button type=\"button\" class=\"action-btn gold\" style=\"width:100%; justify-content:center;\" onclick=\"window.kcToggleLazyReaderChhand(dec('" + arg(p.id) + "'))\">📐 शिल्प-समीक्षा (विशेषताएँ, छंद, तुकांत व सुधार) देखें / छिपाएँ</button>" +
        "<div id=\"kc-reader-chhand-content\" data-loaded=\"0\" style=\"display:none;\"></div>";
      var paper = body.querySelector(".reader-paper") || body.querySelector("#kc-royal-reader-paper");
      if (paper) paper.insertAdjacentElement("afterend", panel);
      else body.appendChild(panel);
    }, 20);
  }

  // [v201 + v213 UNIFIED ADMIN SUBMISSION PREVIEW HOOK]: Single KC_LIFECYCLE hook injects Craft/Prosody report (ZERO monkey-patching!)
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openAdminSubmissionPreview:after", "04_admin_craft_diag", function(ctx) {
      if (!ctx || ctx.kind !== "poem") return;
      var item = (state.pendingPoems || []).find(function(x) { return x.id === ctx.id; });
      var body = document.getElementById("admin-preview-body");
      if (!item || !body || body.querySelector("#kc-admin-craft-diag")) return;
      var wrap = document.createElement("div");
      wrap.id = "kc-admin-craft-diag";
      wrap.style.marginTop = "12px";
      if (typeof window.buildPoemAnalysisHTML === "function") {
        wrap.innerHTML = window.buildPoemAnalysisHTML(item.content || "", item.genre || "", "auto", { title: item.title || "", poet: item.poet || "" });
      }
      body.appendChild(wrap);
    }, 20);
  }

  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAll:after", "darbar_metrics_strip", function(ctx) {
      if (window.kcIsMediaBusy()) return;
      if (ctx && ctx.tab === "poems") renderDarbarMetricsStrip();
    }, 20);
  }

  /* [v26.05] Eliminated duplicate mid-parse renderPoemsGrid/renderKavyaKoshTab (single unified boot pass runs after s36!) */
})();

/* ============================================================================
   KAVYA CHAUPAL v12.46 —
   1. उच्चारण-आधारित लघु-गुरु एवं वज़्न इंजन (पटल=प+टल=12, अनवरत=अन+व+रत=212)
   2. अचूक प्री-पार्सर (शीर्षक, ---- रेखा, 🙏 कवि नाम 🙏 व खंड-लेबल स्वतः पृथक)
   3. विधा-विशेष संरचना एवं तुकांत पहचान (गीत, ग़ज़ल, गीतिका विधा, छांदस कविता, मुक्तक, छंद)
   4. प्रमुख छंद पहचान (Dominant Meter: 40/42 पंक्तियाँ सटीक होने पर 2 पंक्तियों का सटीक सुधार)
   5. गणक यूआई स्वच्छता सुधार (अतिरिक्त वर्णिक ड्रॉपडाउन हटाकर स्वच्छ गणक प्रपत्र)
   ============================================================================ */
(function() {
  /* ---------------- 1. PRONUNCIATION-BASED SYLLABIFICATION ENGINE (उच्चारण आधारित लघु-गुरु) ---------------- */
  var GURU_SWAR_46 = new Set(["आ", "ई", "ऊ", "ए", "ऐ", "ओ", "औ", "अं", "अः"]);
  var GURU_MATRA_46 = new Set(["ा", "ी", "ू", "े", "ै", "ो", "ौ", "ं", "ः", "ॄ"]);
  var DROPPABLE_46 = new Set(["आ", "ई", "ऊ", "ए", "ओ", "ा", "ी", "ू", "े", "ो"]);
  var ALL_SIGNS_46 = new Set(["ा", "ि", "ी", "ु", "ू", "ृ", "ॄ", "े", "ै", "ो", "ौ", "ं", "ः", "ँ", "़", "्", "ॅ", "ॉ"]);
  var PATAN_MARKS_46 = new Set(["'", "’", "~", "⌄", "ˇ"]);
  var SOFT_H_46 = new Set(["म", "न", "ल"]);
  var STANDALONE_SWAR_46 = new Set(["अ", "आ", "इ", "ई", "उ", "ऊ", "ए", "ऐ", "ओ", "औ"]);
  var LAGHU_MATRA_46 = new Set(["ि", "ु", "ृ"]);
  var SPECIAL_DROP_46 = new Set([
    "कोई", "मेरा", "तेरा", "मेरी", "तेरी", "मेरे", "तेरे", "हमारा", "तुम्हारा", "हमारी", "तुम्हारी",
    "नहीं", "यहाँ", "वहाँ", "जहाँ", "कहाँ", "हूँ", "हैं", "है", "मैं", "में", "यों", "यूँ", "क्यों",
    "को", "के", "की", "से", "ने", "तो", "वो", "ये", "जो", "ही", "भी", "या", "पे", "सो", "दो", "हो", "जा", "आ", "खा", "गा", "ले", "दे", "ए", "ओ"
  ]);
  var TRUE_PREFIX_2_46 = new Set([
    "अन", "अप", "उप", "अव", "अध", "पर", "नव", "मन", "तन", "जन", "धन", "वन",
    "जग", "नग", "हिम", "हर", "बर", "बद", "हम", "दम", "कम", "सब", "नभ", "जल",
    "थल", "बल", "फल", "रस", "यश", "पथ", "रथ", "चिर", "निर", "दुर", "पुर", "सुर",
    "बच", "सच", "मत", "सत", "हित", "मित", "नित", "अज", "गज", "रज", "दस", "बस"
  ]);

  var AWADHI_SOFT_NASAL_46 = new Set([
    "नहिं", "दुहुं", "कहिं", "जहिं", "तहिं", "तिहिं", "जिहिं", "पहिं", "महिं", "बहिं", "रहिं", "सहिं", "लहिं",
    "आहिं", "होहिं", "जाहिं", "पावहिं", "करहिं", "धरहिं", "भरहिं", "हरहिं", "तरहिं", "सुनहिं", "कहहिं",
    "मुनिहिं", "तेहिं", "जेहिं", "केहिं", "एहिं", "ओहिं", "मोहिं", "तोहिं", "सोहिं", "कोहिं"
  ]);
  function stripPairedQuotes46(rawW) {
    var s = String(rawW || "").trim();
    if (s.length >= 2 && ((s.charAt(0) === "‘" && s.charAt(s.length - 1) === "’") || (s.charAt(0) === "'" && s.charAt(s.length - 1) === "'") || (s.charAt(0) === "’" && s.charAt(s.length - 1) === "’"))) {
      s = s.slice(1, -1);
    }
    return s.replace(/^[‘'’~⌄ˇ]+/, "");
  }
  // [v257 SCHOLARLY 4-TIER OVERLONG SAKIN ENGINE]: Single canonical owner shared across 04a, 04c & 05!
  // Distinguishes Urdu-Hindustani CVVC+CV (रास्ता 212, दोस्ती 212, काश्मीर 2121) from Sanskrit Tatsam (आत्मा 22, सूर्य 21),
  // Homorganic Panchamakshar (स्वाङ्ग 21, शान्ति 21), Aspirated म्ह/न्ह/ल्ह, Geminates & Word-Final CVVC+C (दोस्त 21)!
  var OVERLONG_TATSAM_EXCLUDE_46 = /(?:[आा]त्म|[आा]स्था|शास्त्र|शाश्वत|भास्कर|[आा]प्त|तात्काल|तात्पर्य|साप्ताह|[आा]श्चर्य|पाश्चात्य|वास्तव|वास्तु|[आा]स्तिक|राष्ट्र|तीक्ष्ण|सूक्ष्म|ग्रीष्म|भीष्म|दीक्षा|शिक्षा|राक्षस|साक्षी|लक्ष्मी|आज्ञा|संज्ञा|मोक्ष|ब्राह्म|गार्हस्थ्य)/;

  function kcIsHomorganicPancham46(c, nextC) {
    return (c === "ङ" && /[कखगघङ]/.test(nextC)) ||
           (c === "ञ" && /[चछजझञ]/.test(nextC)) ||
           (c === "ण" && /[टठडढण]/.test(nextC)) ||
           (c === "न" && /[तथदधन]/.test(nextC)) ||
           (c === "म" && /[पफबभम]/.test(nextC));
  }

  window.kcGetOverlongSakinInfo = function(rawWord) {
    var w = stripPairedQuotes46(rawWord).replace(/[\u093C'’‘~⌄ˇ]/g, "")
      .replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग")
      .replace(/ज़/g, "ज").replace(/ड़/g, "ड").replace(/ढ़/g, "ढ").replace(/फ़/g, "फ");
    var empty = { hasOverlong: false, delta: 0, positions: [], sakinList: [] };
    if (!w || OVERLONG_TATSAM_EXCLUDE_46.test(w)) return empty;

    var chars = Array.from(w);
    var syls = [];
    var i = 0;
    while (i < chars.length) {
      var ch = chars[i];
      var code = ch.charCodeAt(0);
      if (STANDALONE_SWAR_46.has(ch) || ch === "ऋ" || (code >= 0x0915 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F)) {
        var hasHal = false, openLong = false, hasNasalOrVis = false, hasAnyVowel = STANDALONE_SWAR_46.has(ch) || ch === "ऋ";
        if (ch === "आ" || ch === "ई" || ch === "ऊ" || ch === "ए" || ch === "ओ") openLong = true;
        while (i + 1 < chars.length && ALL_SIGNS_46.has(chars[i + 1])) {
          i++;
          var sg = chars[i];
          if (sg === "्") { hasHal = true; }
          else if (sg === "ा" || sg === "ी" || sg === "ू" || sg === "े" || sg === "ो") { openLong = true; hasAnyVowel = true; }
          else if (sg === "ै" || sg === "ौ" || sg === "ि" || sg === "ु" || sg === "ृ" || sg === "ॄ" || sg === "ॅ" || sg === "ॉ") { openLong = false; hasAnyVowel = true; }
          else if (sg === "ं" || sg === "ः") { hasNasalOrVis = true; }
        }
        syls.push({ c: ch, hal: hasHal, openLong: (openLong && !hasNasalOrVis && !hasHal), hasVowel: hasAnyVowel });
      }
      i++;
    }

    var positions = [], sakinList = [];
    for (var k = 1; k < syls.length - 1; k++) {
      var prev = syls[k - 1], cur = syls[k], nxt = syls[k + 1];
      if (!cur.hal || !prev.openLong || nxt.hal) continue;
      if ((SOFT_H_46.has(cur.c) && nxt.c === "ह") || cur.c === "र") continue;
      if (kcIsHomorganicPancham46(cur.c, nxt.c)) continue;
      if (/^[यरलव]$/.test(nxt.c) || cur.c === nxt.c) continue;
      if ((cur.c === "क" && nxt.c === "ष") || (cur.c === "ज" && nxt.c === "ञ")) continue;
      if (cur.c === "ष" && /[टठणम]/.test(nxt.c)) continue;
      var nextIsFinalBare = (k + 1 === syls.length - 1 && !nxt.hasVowel);
      if (nextIsFinalBare) continue;
      positions.push({ afterSylIdx: k - 1, sakinCharIdx: k, sakinText: cur.c + "्", nextC: nxt.c });
      sakinList.push(cur.c + "्");
    }
    return { hasOverlong: positions.length > 0, delta: positions.length, positions: positions, sakinList: sakinList };
  };

  function parseOrthographicWordV46(rawWord, wordIdx) {
    var w = stripPairedQuotes46(rawWord);
    var isAwadhiSoftNasal46 = AWADHI_SOFT_NASAL_46.has(w.replace(/['’‘~⌄ˇ]/g, ""));
    if (!w) return [];
    var chars = Array.from(w);
    var tokens = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var code = ch.charCodeAt(0);
      if ((code >= 0x0904 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F)) {
        var txt = ch;
        var hasHalant = false;
        var hasGuru = GURU_SWAR_46.has(ch);
        var hasDroppable = DROPPABLE_46.has(ch);
        var hasAiAuAm = (ch === "ऐ" || ch === "औ" || ch === "अं" || ch === "अः");
        var hasExplicitLaghu = (ch === "इ" || ch === "उ" || ch === "ऋ");
        var hasNasal = false;
        var patanMarked = false;
        var startsSwar = STANDALONE_SWAR_46.has(ch);
        while (i + 1 < chars.length && (ALL_SIGNS_46.has(chars[i + 1]) || PATAN_MARKS_46.has(chars[i + 1]))) {
          i++;
          var s = chars[i];
          if (PATAN_MARKS_46.has(s)) {
            patanMarked = true;
          } else {
            txt += s;
            if (s === "्") {
              hasHalant = true;
            } else if (GURU_MATRA_46.has(s)) {
              if (s === "ं" && isAwadhiSoftNasal46 && hasExplicitLaghu) {
                hasNasal = true;
              } else {
                hasGuru = true;
                if (DROPPABLE_46.has(s)) hasDroppable = true;
                if (s === "ै" || s === "ौ" || s === "ं" || s === "ः") hasAiAuAm = true;
                if (s === "ं") hasNasal = true;
              }
            } else if (LAGHU_MATRA_46.has(s)) {
              hasExplicitLaghu = true;
            } else if (s === "ँ") {
              hasNasal = true;
            }
          }
        }
        if (hasHalant) {
          var nextCh = (i + 1 < chars.length) ? chars[i + 1] : "";
          var isSoftH = (SOFT_H_46.has(ch) && nextCh === "ह");
          if (tokens.length > 0) {
            var prevTok46 = tokens[tokens.length - 1];
            if (prevTok46.weight === 2 && prevTok46.canDrop && !prevTok46.closedByHalant) {
              prevTok46.openLongBeforeHalant = true;
              prevTok46.halantSakinTxt = txt;
            } else if (prevTok46.closedByHalant) {
              prevTok46.openLongBeforeHalant = false;
              prevTok46.halantSakinTxt = "";
            }
            prevTok46.text += txt;
            prevTok46.closedByHalant = true;
            if (!isSoftH && prevTok46.weight === 1 && !prevTok46.patanApplied) {
              prevTok46.weight = 2;
              prevTok46.canDrop = false;
            }
          } else {
            tokens.push({ text: txt, weight: 0, pendingInitial: true, wordIdx: wordIdx, canDrop: false, patanApplied: false, startsSwar: false, bareSchwa: false, afterHalant: false, closedByHalant: false });
          }
        } else {
          var wt = patanMarked ? 1 : (hasGuru ? 2 : 1);
          var afterHal = (tokens.length > 0 && tokens[tokens.length - 1].closedByHalant);
          if (tokens.length > 0 && tokens[tokens.length - 1].pendingInitial) {
            tokens[tokens.length - 1].text += txt + (patanMarked ? "'" : "");
            tokens[tokens.length - 1].weight = wt;
            tokens[tokens.length - 1].patanApplied = patanMarked;
            tokens[tokens.length - 1].canDrop = (wt === 2 && hasDroppable && !hasAiAuAm);
            tokens[tokens.length - 1].bareSchwa = false;
            tokens[tokens.length - 1].afterHalant = true;
            delete tokens[tokens.length - 1].pendingInitial;
          } else {
            var isBare = (wt === 1 && !startsSwar && !hasExplicitLaghu && !hasNasal && !afterHal && !patanMarked);
            tokens.push({
              text: txt + (patanMarked ? "'" : ""),
              weight: wt,
              wordIdx: wordIdx,
              canDrop: (wt === 2 && hasDroppable && !hasAiAuAm),
              patanApplied: patanMarked,
              startsSwar: startsSwar,
              bareSchwa: isBare,
              afterHalant: afterHal,
              closedByHalant: false
            });
          }
        }
      }
    }
    var cleanW = w.replace(/['’‘~⌄ˇ]/g, "");
    tokens.forEach(function(t, idx) {
      if (t.pendingInitial) { t.weight = 1; delete t.pendingInitial; }
      if (t.weight === 2) {
        if (SPECIAL_DROP_46.has(cleanW)) t.canDrop = true;
        else if (idx !== tokens.length - 1) t.canDrop = false;
      }
    });
    return tokens;
  }

  function syllabifyPronunciationWordV46(rawWord, wordIdx) {
    var toks = parseOrthographicWordV46(rawWord, wordIdx);
    if (toks.length <= 1) return toks;
    var segs = toks.map(function(t) { return Object.assign({}, t); });

    function mergeAt(arr, idx) {
      var a = arr[idx], b = arr[idx + 1];
      var merged = {
        text: a.text + b.text,
        weight: 2,
        wordIdx: a.wordIdx,
        canDrop: false,
        patanApplied: false,
        startsSwar: a.startsSwar,
        bareSchwa: false,
        pronouncedMerge: true,
        partA: a.text,
        partB: b.text
      };
      return arr.slice(0, idx).concat([merged], arr.slice(idx + 2));
    }

    // Step A: Final schwa deletion (पटल -> प टल [12], भारत -> भा रत [22], मधुर -> म धुर [12])
    if (segs.length >= 2 && segs[segs.length - 1].bareSchwa && segs[segs.length - 2].weight === 1) {
      segs = mergeAt(segs, segs.length - 2);
    }

    // Step B: Medial & compound laghu runs (अनवरत -> अन व रत [212], सरलता -> स रल ता [122], हिमपति -> हिम प ति [211])
    var i = 0;
    while (i < segs.length) {
      if (segs[i].weight === 1) {
        var j = i;
        while (j < segs.length && segs[j].weight === 1) j++;
        var runLen = j - i;
        var atEnd = (j === segs.length);
        if (!atEnd && runLen >= 2) {
          if (runLen === 2) {
            if (segs[i + 1].bareSchwa) { segs = mergeAt(segs, i); continue; }
          } else if (runLen === 3) {
            var first2 = segs[i].text + segs[i + 1].text;
            var isParam = (first2 === "पर" && segs[i + 2].text === "म");
            if (segs[i + 1].bareSchwa && !isParam && (TRUE_PREFIX_2_46.has(first2) || !segs[i + 2].bareSchwa)) {
              segs = mergeAt(segs, i); continue;
            } else if (segs[i + 2].bareSchwa) {
              segs = mergeAt(segs, i + 1); continue;
            }
          } else {
            if (segs[i + 1].bareSchwa) { segs = mergeAt(segs, i); continue; }
          }
        } else if (atEnd && runLen >= 3) {
          if (segs[i + 1].bareSchwa) { segs = mergeAt(segs, i); continue; }
        }
      }
      i++;
    }

    var cleanW = String(rawWord || "").trim().replace(/['’‘~⌄ˇ]/g, "");
    segs.forEach(function(t, idx) {
      if (t.weight === 2) {
        if (SPECIAL_DROP_46.has(cleanW)) t.canDrop = true;
        else if (idx !== segs.length - 1) t.canDrop = false;
      }
    });
    return segs;
  }

  function analyzeLineOrthographicV46(line) {
    var rawWords = String(line || "").trim().replace(/(?:^|\s)l{1,2}(?=\s|$)/g, " ").split(/[\s,।॥;!?“”"()\-—\.]+/).filter(Boolean);
    var tokens = [], altTokens = [], overlongWords = [], altDeltaSum = 0;
    rawWords.forEach(function(w, wi) {
      var wToks = parseOrthographicWordV46(w, wi);
      var wSum = wToks.reduce(function(s, t) { return s + t.weight; }, 0);
      var ov = window.kcGetOverlongSakinInfo(w);
      wToks.forEach(function(t) { tokens.push(t); });
      if (ov && ov.hasOverlong) {
        var used = 0;
        wToks.forEach(function(t) {
          var tCopy = Object.assign({}, t);
          if (used < ov.delta && t.openLongBeforeHalant && t.halantSakinTxt) {
            var normSak = String(t.halantSakinTxt).replace(/\u093C/g, "").replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग").replace(/ज़/g, "ज").replace(/ड़/g, "ड").replace(/ढ़/g, "ढ").replace(/फ़/g, "फ");
            if (normSak === ov.sakinList[used]) {
              var sakLen = t.halantSakinTxt.length;
              var baseP = t.text.slice(0, t.text.length - sakLen);
              if (baseP) {
                t.isOverlongEligibleHost = true;
                tCopy.text = baseP;
                altTokens.push(tCopy);
                altTokens.push({ text: t.halantSakinTxt, weight: 1, wordIdx: wi, canDrop: false, patanApplied: false, startsSwar: false, bareSchwa: false, afterHalant: false, closedByHalant: true, isOverlongSakin: true });
                used++;
                return;
              }
            }
          }
          altTokens.push(tCopy);
        });
        altDeltaSum += used;
        if (used > 0) {
          overlongWords.push({ word: w, baseMatra: wSum, altMatra: wSum + used, delta: used, sakinList: ov.sakinList });
        }
      } else {
        wToks.forEach(function(t) { altTokens.push(t); });
      }
    });
    var total = tokens.reduce(function(s, t) { return s + t.weight; }, 0);
    return {
      tokens: tokens,
      total: total,
      overlongAltTokens: altDeltaSum > 0 ? altTokens : tokens,
      overlongAltTotal: total + altDeltaSum,
      overlongDelta: altDeltaSum,
      overlongWords: overlongWords
    };
  }

  function analyzeLinePronunciationV46(line) {
    var rawWords = String(line || "").trim().replace(/(?:^|\s)l{1,2}(?=\s|$)/g, " ").split(/[\s,।॥;!?“”"()\-—\.]+/).filter(Boolean);
    var tokens = [];
    rawWords.forEach(function(w, wi) {
      syllabifyPronunciationWordV46(w, wi).forEach(function(t) { tokens.push(t); });
    });
    var total = tokens.reduce(function(s, t) { return s + t.weight; }, 0);
    return { tokens: tokens, total: total };
  }

  // Expose pronunciation-based line analyzer globally
  window.analyzeHindiLinePronunciation = analyzeLinePronunciationV46;
  window.analyzeHindiLineOrthographic = analyzeLineOrthographicV46;

  function matchMaapniDPV46(tokens, pattern, allowSoftPatan, maxSoftPatan, allowUrduVasl) {
    var n = tokens.length, m = pattern.length;
    var maxSP = typeof maxSoftPatan === "number" ? maxSoftPatan : 5;
    var dp = [];
    for (var i = 0; i <= n; i++) dp[i] = new Array(m + 1).fill(null);
    dp[0][0] = { cost: 0, sp: 0, path: [] };

    for (var r = 0; r <= n; r++) {
      for (var c = 0; c < m; c++) {
        var cur = dp[r][c];
        if (!cur) continue;
        var tgt = pattern[c];
        if (tgt === "1") {
          if (r < n) {
            if (tokens[r].weight === 1) {
              var cand1 = { cost: cur.cost, sp: cur.sp, path: cur.path.concat([[r, r + 1, "1", false, null]]) };
              if (!dp[r + 1][c + 1] || cand1.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = cand1;
            } else if (allowSoftPatan && tokens[r].weight === 2 && tokens[r].canDrop && cur.sp < maxSP) {
              var candD = { cost: cur.cost + 25, sp: cur.sp + 1, path: cur.path.concat([[r, r + 1, "1", true, null]]) };
              if (!dp[r + 1][c + 1] || candD.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = candD;
            }
          }
          // Urdu Alif-Vasl / Izafat split across pronouncedMerge + vowel-initial word (आख़िर इस -> ख़ि(1) रिस(2), शब-ओ -> श(1) बो(2))
          if (allowUrduVasl && r + 1 < n && c + 1 < m && pattern[c + 1] === "2" && tokens[r].pronouncedMerge && tokens[r].wordIdx !== tokens[r + 1].wordIdx && tokens[r + 1].startsSwar && tokens[r + 1].weight === 2) {
            var lblA = tokens[r].partA;
            var lblB = tokens[r].partB + tokens[r + 1].text;
            var candV = { cost: cur.cost + 18, sp: cur.sp, path: cur.path.concat([[r, r + 1, "1", false, lblA], [r + 1, r + 2, "2*", false, lblB]]) };
            if (!dp[r + 2][c + 2] || candV.cost < dp[r + 2][c + 2].cost) dp[r + 2][c + 2] = candV;
          }
        } else if (tgt === "2") {
          if (r < n && tokens[r].weight === 2) {
            var cand2 = { cost: cur.cost, sp: cur.sp, path: cur.path.concat([[r, r + 1, "2", false, null]]) };
            if (!dp[r + 1][c + 1] || cand2.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = cand2;
          }
          if (r + 1 < n && tokens[r].weight === 1 && tokens[r + 1].weight === 1) {
            var mCost = (tokens[r].wordIdx === tokens[r + 1].wordIdx) ? 2 : 5;
            var candM = { cost: cur.cost + mCost, sp: cur.sp, path: cur.path.concat([[r, r + 2, "2", false, null]]) };
            if (!dp[r + 2][c + 1] || candM.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candM;
          }
          if (allowSoftPatan && r + 1 < n && cur.sp < maxSP) {
            if (tokens[r].weight === 2 && tokens[r].canDrop && tokens[r + 1].weight === 1) {
              var candT1 = { cost: cur.cost + 28, sp: cur.sp + 1, path: cur.path.concat([[r, r + 2, "2", true, null]]) };
              if (!dp[r + 2][c + 1] || candT1.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candT1;
            } else if (tokens[r].weight === 1 && tokens[r + 1].weight === 2 && tokens[r + 1].canDrop) {
              var candT2 = { cost: cur.cost + 28, sp: cur.sp + 1, path: cur.path.concat([[r, r + 2, "2", true, null]]) };
              if (!dp[r + 2][c + 1] || candT2.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candT2;
            }
          }
          if (allowUrduVasl && r + 1 < n && tokens[r].weight === 1 && tokens[r].wordIdx !== tokens[r + 1].wordIdx && tokens[r + 1].startsSwar && tokens[r + 1].weight === 2) {
            var candV1 = { cost: cur.cost + 22, sp: cur.sp, path: cur.path.concat([[r, r + 2, "2*", false, null]]) };
            if (!dp[r + 2][c + 1] || candV1.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = candV1;
          }
        }
      }
    }
    if (dp[n][m]) return dp[n][m];
    if (allowUrduVasl && n >= 2 && tokens[n - 1].weight === 1 && tokens[n - 2].weight === 2 && tokens[n - 1].wordIdx === tokens[n - 2].wordIdx) {
      if (dp[n - 1][m] && pattern[m - 1] === "2") {
        var prev = dp[n - 1][m];
        var lastSt = prev.path[prev.path.length - 1];
        return { cost: prev.cost + 20, sp: prev.sp, path: prev.path.slice(0, -1).concat([[lastSt[0], n, "2+1*", false, null]]) };
      }
    }
    return null;
  }

  function formatPathV46(tokens, path, groupSizes) {
    if (!path || !path.length) return "";
    var out = [], idx = 0;
    var gSizes = (groupSizes && groupSizes.length) ? groupSizes : [];
    if (!gSizes.length) {
      for (var k = 0; k < path.length; k += 4) gSizes.push(Math.min(4, path.length - k));
    }
    gSizes.forEach(function(sz) {
      var chunk = [];
      for (var u = 0; u < sz && idx < path.length; u++, idx++) {
        var st = path[idx];
        var seg = st[4] ? st[4] : "";
        if (!seg) {
          for (var t = st[0]; t < st[1]; t++) seg += tokens[t].text;
        }
        if (st[3]) seg += "'";
        chunk.push(seg + "(" + st[2] + ")");
      }
      if (chunk.length) out.push(chunk.join(" "));
    });
    return out.join("  /  ");
  }

  /* ---------------- 2. BULLETPROOF PRE-PARSER (शीर्षक, ---- रेखा, 🙏 कवि नाम 🙏) ---------------- */
  var SEP_LINE_46 = /^[\s\-–—=_*~•✦❖।॥\.]+$/;
  var META_PREFIX_46 = /^(?:[-–—~©•*]|कवि\s*[:：\-—]|कवयित्री\s*[:：\-—]|रचनाकार\s*[:：\-—]|लेखक\s*[:：\-—]|शायर\s*[:：\-—]|प्रस्तुति\s*[:：\-—]|साभार\s*[:：\-—]|द्वारा\s*[:：\-—]|शीर्षक\s*[:：\-—]|विषय\s*[:：\-—]|विधा\s*[:：\-—]|छंद\s*[:：\-—]|बह्र\s*[:：\-—]|मापनी\s*[:：\-—])/;
  var STANZA_LABEL_46 = /^[\(\[\{✦❖*]*\s*(?:मुखड़ा|स्थाई|अंतरा(?:\s*[0-9०-९]+)?|मतला|मक़्ता|शेर(?:\s*[0-9०-९]+)?|दोहा|सोरठा|चौपाई|रोला|कवित्त|घनाक्षरी|सवैया|ग़ज़ल|गीत|नवगीत|गीतिका|मुक्तक|क़ता|हाइकु|तांका|कुण्डलिया|छप्पय|स्वरचित|अज्ञात)\s*[\)\]\}:：\-—।!]*$/;
  var EMOJI_EDGE_46 = /^[\s\uD800-\uDBFF\uDC00-\uDFFF\u2602-\u27BF•*—–\-~©]|[\uD800-\uDBFF\uDC00-\uDFFF\u2602-\u27BF©]\s*$/;
  var STRIP_DECOR_46 = /[\uD800-\uDBFF\uDC00-\uDFFF\u2602-\u27BF•*—–\-~©।॥\(\)\[\]]+/g;

  function cleanWords46(line) {
    return String(line || "").trim()
      .replace(/(?:^|\s)l{1,2}(?=\s|$)/g, " ")
      .replace(/[\uD800-\uDBFF\uDC00-\uDFFF\u2602-\u27BF।॥,;:!?"“”‘’'~⌄ˇ()\[\]\-—\.]+/g, " ")
      .split(/\s+/).map(function(w) { return w.trim(); }).filter(Boolean);
  }

  function normLineForRepeat46(line) {
    return cleanWords46(line).join(" ");
  }

  /* Tukant Helpers */
  var MATRA_TO_V_46 = { "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "े": "ए", "ै": "ऐ", "ो": "ओ", "ौ": "औ", "ॅ": "ए", "ॉ": "ओ" };
  var SWAR_46 = new Set(["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ"]);
  var NASAL_46 = new Set(["ं", "ँ"]);
  var GRAM_SUF_46 = ["वाला", "वाली", "वाले", "एगा", "एगी", "ेंगे", "कर", "पन", "दार", "वान", "हीन", "ता", "ती", "ते", "ना", "नी", "ने", "या", "यी", "ये", "ओं", "यों"];

  function stripNukta46(s) {
    return String(s || "").replace(/़/g, "")
      .replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग")
      .replace(/ज़/g, "ज").replace(/फ़/g, "फ").replace(/ड़/g, "ड").replace(/ढ़/g, "ढ");
  }

  function wordPhonemes46(word) {
    var chars = Array.from(String(word || ""));
    var units = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i], code = ch.charCodeAt(0);
      if (SWAR_46.has(ch)) {
        var nas = "";
        if (i + 1 < chars.length && NASAL_46.has(chars[i + 1])) { nas = chars[i + 1]; i++; }
        units.push(["V", ch, nas]);
      } else if ((code >= 0x0915 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F)) {
        var cons = ch;
        if (i + 1 < chars.length && chars[i + 1] === "़") { cons += "़"; i++; }
        if (i + 1 < chars.length && chars[i + 1] === "्") { i++; units.push(["C_HALF", cons, ""]); }
        else {
          var vow = "अ";
          if (i + 1 < chars.length && MATRA_TO_V_46[chars[i + 1]]) { vow = MATRA_TO_V_46[chars[i + 1]]; i++; }
          var nas2 = "";
          if (i + 1 < chars.length && NASAL_46.has(chars[i + 1])) { nas2 = chars[i + 1]; i++; }
          units.push(["C", cons, ""]);
          units.push(["V", vow, nas2]);
        }
      }
    }
    if (units.length >= 3 && units[units.length - 1][0] === "V" && units[units.length - 1][1] === "अ" && units[units.length - 1][2] === "" && units[units.length - 2][0] === "C") {
      if (!(units.length >= 3 && units[units.length - 3][0] === "C_HALF")) units.pop();
    }
    return units;
  }

  function compareQafiya46(w1, w2, isUrdu) {
    if (!w1 || !w2) return { status: "missing", msg: "तुकांत शब्द अपूर्ण है।" };
    if (window.KC_AROOZ_API && typeof window.KC_AROOZ_API.compareQafiya === "function") {
      var _pV46 = window.KC_AROOZ_API.compareQafiya(w1, w2, { isUrdu: !!isUrdu });
      if (_pV46.dosh === "eeta") return { status: "duplicate", msg: _pV46.reason };
      if (_pV46.ok) return { status: "ok", msg: _pV46.reason };
      return { status: _pV46.dosh || "mismatch", msg: _pV46.reason };
    }
    if (w1 === w2) return { status: "duplicate", msg: "क़ाफ़िया पुनरावृत्ति दोष (ईता): ‘" + w1 + "’ शब्द ही दोहराया गया है।" };
    var p1 = wordPhonemes46(w1), p2 = wordPhonemes46(w2);
    if (p1.length && p2.length) {
      var l1 = p1[p1.length - 1], l2 = p2[p2.length - 1];
      if (l1[0] === "V" && l2[0] === "V") {
        if (l1[1] === l2[1] && Boolean(l1[2]) !== Boolean(l2[2])) {
          return { status: "nasal_error", msg: "अनुनासिक/अनुस्वार तुक दोष: ‘" + w1 + "’ व ‘" + w2 + "’ में अनुस्वार/चंद्रबिंदु (ं/ँ) का अंतर है।" };
        }
        var sl = l1[1] + "|" + l2[1];
        if (sl === "इ|ई" || sl === "ई|इ" || sl === "उ|ऊ" || sl === "ऊ|उ" || sl === "अ|आ" || sl === "आ|अ") {
          return { status: "vowel_len_error", msg: "ह्रस्व-दीर्घ स्वर दोष: ‘" + w1 + "’ व ‘" + w2 + "’ की अंतिम स्वर-मात्रा असमान है।" };
        }
      }
    }
    for (var si = 0; si < GRAM_SUF_46.length; si++) {
      var suf = GRAM_SUF_46[si];
      if (w1.endsWith(suf) && w2.endsWith(suf) && w1.length > suf.length && w2.length > suf.length) {
        var sp1 = wordPhonemes46(w1.slice(0, w1.length - suf.length));
        var sp2 = wordPhonemes46(w2.slice(0, w2.length - suf.length));
        if (sp1.length && sp2.length) {
          var su1 = sp1[sp1.length - 1], su2 = sp2[sp2.length - 1];
          if (!(su1[0] === su2[0] && stripNukta46(su1[1]) === stripNukta46(su2[1]) && su1[2] === su2[2])) {
            return { status: "eeta_suffix_error", msg: "ईता / प्रत्यय-मात्र क़ाफ़िया दोष: ‘" + w1 + "’ व ‘" + w2 + "’ में केवल ‘" + suf + "’ प्रत्यय मिल रहा है।" };
          }
        }
        break;
      }
    }
    var mExact = 0, mNN = 0, minL = Math.min(p1.length, p2.length);
    for (var k = 1; k <= minL; k++) {
      var u1 = p1[p1.length - k], u2 = p2[p2.length - k];
      if (u1[0] === u2[0] && u1[1] === u2[1] && u1[2] === u2[2]) { mExact++; mNN++; }
      else if (u1[0] === u2[0] && stripNukta46(u1[1]) === stripNukta46(u2[1]) && u1[2] === u2[2]) { mNN++; }
      else break;
    }
    if (mNN >= 2) {
      if (mExact < mNN && isUrdu) return { status: "nukta_warn", msg: "नुक़्ता भेद सुझाव (ग़ज़ल): ‘" + w1 + "’ व ‘" + w2 + "’ में नुक़्ते की एकरूपता रखें।" };
      return { status: "ok", msg: "शुद्ध समांत (‘" + w1 + "’ / ‘" + w2 + "’)" };
    }
    if (mNN === 1) {
      var lu = p1[p1.length - 1];
      if (lu[0] === "V" && ["आ", "ई", "ऊ", "ए", "ऐ", "ओ", "औ"].indexOf(lu[1]) !== -1) {
        return isUrdu
          ? { status: "ok_vowel_only", msg: "स्वर-समांत क़ाफ़िया (ग़ज़ल में मान्य)" }
          : { status: "vowel_only_hindi", msg: "केवल स्वर-समांत (‘" + w1 + "’ / ‘" + w2 + "’) — हिंदी छंद/गीतिका में व्यंजन सहित समांत श्रेष्ठ है।" };
      }
      return { status: "vowel_before_ravi_error", msg: "अलामत-ए-क़ाफ़िया भंग: ‘" + w1 + "’ व ‘" + w2 + "’ का केवल अंतिम व्यंजन मिल रहा है, पूर्व स्वर भिन्न है।" };
    }
    return { status: "mismatch", msg: "तुकांत दोष: ‘" + w1 + "’ और ‘" + w2 + "’ में तुक नहीं मिल रहा है।" };
  }

  function linesRhyme46(wlA, wlB, isUrdu) {
    if (!wlA.length || !wlB.length) return false;
    var k = 1;
    while (k <= Math.min(wlA.length, wlB.length) - 1 && wlA[wlA.length - k] === wlB[wlB.length - k]) k++;
    var radLen = k - 1;
    var qa = wlA[wlA.length - radLen - 1] || "", qb = wlB[wlB.length - radLen - 1] || "";
    if (!qa || !qb) return false;
    if (qa === qb) return true;
    var st = compareQafiya46(qa, qb, isUrdu).status;
    return st === "ok" || st === "ok_vowel_only" || st === "vowel_only_hindi" || st === "nukta_warn";
  }

  function extractPoetryAndMetaV46(rawText, metaHints) {
    var hints = metaHints || {};
    var knownTitle = String(hints.title || "").trim();
    var knownPoet = String(hints.poet || "").trim();
    var rawLines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    var excluded = [];
    var tagged = [];

    rawLines.forEach(function(rl) {
      var t = rl.trim();
      if (!t) { tagged.push(["BLANK", ""]); return; }
      if (SEP_LINE_46.test(t)) {
        excluded.push({ line: t, reason: "विभाजक रेखा" });
        tagged.push(["SEP", t]);
      } else if (META_PREFIX_46.test(t)) {
        excluded.push({ line: t, reason: "कवि का नाम / शीर्षक / संदर्भ" });
        tagged.push(["META", t]);
      } else if (STANZA_LABEL_46.test(t)) {
        excluded.push({ line: t, reason: "खंड / विधा लेबल" });
        tagged.push(["META", t]);
      } else {
        tagged.push(["POEM", t]);
      }
    });

    function getPoemIdxs() {
      var arr = [];
      tagged.forEach(function(x, i) { if (x[0] === "POEM") arr.push(i); });
      return arr;
    }

    var pIdxs = getPoemIdxs();
    if (pIdxs.length >= 3) {
      var matras = pIdxs.map(function(i) { return analyzeLinePronunciationV46(tagged[i][1]).total; }).sort(function(a, b) { return a - b; });
      var minM = matras[0] || 0;
      var medM = matras[Math.floor(matras.length / 2)] || 1;
      var maxM = matras[matras.length - 1] || 0;
      var activeTgtPre = String(hints.target || (window.state && state.matraTargetChhand) || "").toLowerCase();
      var hasInternalBlankSep = false;
      for (var bi = pIdxs[0] + 1; bi < pIdxs[pIdxs.length - 1]; bi++) {
        if (tagged[bi][0] === "BLANK" || tagged[bi][0] === "SEP") { hasInternalBlankSep = true; break; }
      }
      // [v184 SHORT-FORM POETRY SHIELD]: Protect 3-line Haiku (5-7-5), 5-line Tanka, and contiguous short-line Geet from title/poet stripping!
      var isShortFormPoetry = (activeTgtPre === "v_haiku" || activeTgtPre === "v_tanka") ||
        (!hasInternalBlankSep && ((pIdxs.length === 3 && medM <= 15) || (pIdxs.length === 5 && medM <= 16) || (maxM <= 16 && minM >= 4 && (maxM - minM) <= 8)));

      // 1. Strip up to 2 trailing poet-name / signature / city lines (even with emojis like 🙏 शैलेन्द्र सागर 🙏!)
      for (var pass = 0; pass < 2; pass++) {
        pIdxs = getPoemIdxs();
        if (pIdxs.length < 3) break;
        var lastI = pIdxs[pIdxs.length - 1];
        var lastTxt = tagged[lastI][1];
        var cleanLast = lastTxt.replace(STRIP_DECOR_46, "").trim();
        var lastWords = cleanLast.split(/\s+/).filter(Boolean);
        var lastM = analyzeLinePronunciationV46(lastTxt).total;
        var hasEmojiEdge = EMOJI_EDGE_46.test(lastTxt);
        var hasPenQuote = /['‘’].+['‘’]/.test(lastTxt);
        var prevIsBreak = lastI > 0 && (tagged[lastI - 1][0] === "BLANK" || tagged[lastI - 1][0] === "SEP" || tagged[lastI - 1][0] === "META");
        var matchesPoet = Boolean(knownPoet && cleanLast && (cleanLast === knownPoet || cleanLast.indexOf(knownPoet) !== -1 || knownPoet.indexOf(cleanLast) !== -1));
        var endsVerse = /[।॥?!]$/.test(lastTxt);
        var prevLineWords = cleanWords46(tagged[pIdxs[pIdxs.length - 2]][1]);
        var lastLineWords = cleanWords46(lastTxt);
        var rhymesWithPrev = linesRhyme46(prevLineWords, lastLineWords, false);

        if (matchesPoet || (!endsVerse && lastWords.length <= 4 && !rhymesWithPrev && (
          hasEmojiEdge ||
          (hasPenQuote && lastM < medM * 0.85) ||
          (!isShortFormPoetry && prevIsBreak && lastM < medM * 0.72) ||
          (!isShortFormPoetry && pIdxs.length >= 5 && lastWords.length <= 3 && lastM < medM * 0.65)
        ))) {
          excluded.push({ line: lastTxt, reason: "कवि का नाम (मात्रा-गणना से स्वतः पृथक)" });
          tagged[lastI] = ["META", lastTxt];
        } else {
          break;
        }
      }

      // 2. Strip leading title line ONLY when it is genuinely a standalone title (NEVER strip Haiku/Tanka/short-Geet or real Mukhda!)
      pIdxs = getPoemIdxs();
      if (pIdxs.length >= 3) {
        var firstI = pIdxs[0];
        var firstTxt = tagged[firstI][1];
        var cleanFirst = firstTxt.replace(STRIP_DECOR_46, "").trim();
        var firstWords = cleanFirst.split(/\s+/).filter(Boolean);
        var firstM = analyzeLinePronunciationV46(firstTxt).total;
        var nextIsBreak = (firstI + 1 < tagged.length && (tagged[firstI + 1][0] === "BLANK" || tagged[firstI + 1][0] === "SEP" || tagged[firstI + 1][0] === "META"));
        var firstNorm = cleanWords46(firstTxt).join(" ");
        var titleNorm = cleanWords46(knownTitle).join(" ");
        var secondWords = cleanWords46(tagged[pIdxs[1]][1]);
        var rhymesWithSecond = linesRhyme46(cleanWords46(firstTxt), secondWords, false);
        var repeatsLaterAsTek = pIdxs.slice(1).some(function(pi) {
          var pn = cleanWords46(tagged[pi][1]).join(" ");
          return pn && firstNorm && pn === firstNorm;
        });
        var isFullVerseLine = (/[।॥?!]$/.test(firstTxt) && firstM >= medM * 0.72) || rhymesWithSecond || repeatsLaterAsTek || (!nextIsBreak && firstM >= medM * 0.78);
        var exactTitleMatch = Boolean(titleNorm && firstNorm && firstNorm === titleNorm && !isFullVerseLine && (nextIsBreak || (!isShortFormPoetry && firstWords.length <= 4)));

        if (!isFullVerseLine && (exactTitleMatch || (!isShortFormPoetry && !/[।॥?!]$/.test(firstTxt) && firstWords.length <= 5 && (
          (nextIsBreak && firstM < medM * 0.78) ||
          (nextIsBreak && firstWords.length <= 2 && firstM < medM * 0.58) ||
          (pIdxs.length >= 5 && firstWords.length <= 2 && firstM < medM * 0.55)
        )))) {
          excluded.push({ line: firstTxt, reason: "शीर्षक पंक्ति (मात्रा-गणना से स्वतः पृथक)" });
          tagged[firstI] = ["META", firstTxt];
        }
      }
    }

    var cleanLines = [], origLineIndices = [], stanzas = [], stanzaLineIdxs = [];
    var curSt = [], curIdxs = [];
    tagged.forEach(function(it, rawIdx) {
      if (it[0] === "POEM") {
        var gIdx = cleanLines.length;
        cleanLines.push(it[1]);
        origLineIndices.push(rawIdx);
        curSt.push(it[1]);
        curIdxs.push(gIdx);
      } else if (it[0] === "BLANK" || it[0] === "SEP") {
        if (curSt.length) {
          stanzas.push(curSt);
          stanzaLineIdxs.push(curIdxs);
          curSt = []; curIdxs = [];
        }
      }
    });
    if (curSt.length) { stanzas.push(curSt); stanzaLineIdxs.push(curIdxs); }
    return { lines: cleanLines, origLineIndices: origLineIndices, stanzas: stanzas, stanzaLineIdxs: stanzaLineIdxs, excluded: excluded };
  }
  window.kcExtractPoetryAndMetaV46 = extractPoetryAndMetaV46;

  /* ---------------- 3. STRUCTURAL VIDHA & TUKANT CLASSIFIER (गीत / ग़ज़ल / गीतिका / छांदस / मुक्तक / छंद) ---------------- */
  function checkGroupTukant46(wlines, idxs, isUrdu, label, allowDuplicate) {
    if (idxs.length < 2) return { radeef: "", qafiyas: [], issues: [] };
    var a0 = wlines[idxs[0]] || [], a1 = wlines[idxs[1]] || [];
    var radWords = [], k = 1;
    while (k <= Math.min(a0.length, a1.length) - 1) {
      if (a0[a0.length - k] === a1[a1.length - k]) { radWords.unshift(a0[a0.length - k]); k++; }
      else break;
    }
    var radeefStr = radWords.join(" "), radLen = radWords.length;
    var issues = [], qafiyas = [], anchorQ = "";

    idxs.forEach(function(li, pos) {
      var wl = wlines[li] || [];
      var qWord = "";
      if (radLen > 0) {
        var actualRad = wl.length >= radLen ? wl.slice(wl.length - radLen).join(" ") : wl.join(" ");
        if (actualRad !== radeefStr) {
          issues.push((label ? (label + " • ") : "") + "पंक्ति " + (li + 1) + " में पदांत/रदीफ़ दोष: अपेक्षित ‘" + radeefStr + "’ के स्थान पर ‘" + (actualRad || "रिक्त") + "’ है।");
        }
        qWord = wl.length > radLen ? wl[wl.length - radLen - 1] : "";
      } else {
        qWord = wl.length ? wl[wl.length - 1] : "";
      }
      qafiyas.push({ lineNo: li + 1, word: qWord });
      if (pos === 0) anchorQ = qWord;
      else {
        var cmp = compareQafiya46(anchorQ, qWord, isUrdu);
        if (allowDuplicate && cmp.status === "duplicate") return;
        if (cmp.status !== "ok" && cmp.status !== "ok_vowel_only") {
          issues.push((label ? (label + " • ") : "") + "पंक्ति " + (li + 1) + " (‘" + (qWord || "—") + "’): " + cmp.msg);
        }
      }
    });

    if (!allowDuplicate) {
      var seen = {};
      qafiyas.forEach(function(q) {
        if (!q.word) return;
        if (seen[q.word] && seen[q.word] !== q.lineNo) {
          var dm = "पंक्ति " + seen[q.word] + " व " + q.lineNo + " में तुकांत शब्द ‘" + q.word + "’ दोहराया गया है।";
          if (!issues.some(function(x) { return x.indexOf(q.word) !== -1 && x.indexOf("दोहराया") !== -1; })) issues.push(dm);
        } else seen[q.word] = q.lineNo;
      });
    }
    return { radeef: radeefStr, qafiyas: qafiyas, issues: issues };
  }

  function classifyVidhaAndTukantV46(lines, stanzaLineIdxs, prosodySystem, chhandKey, explicitGenre, tgt) {
    var wlines = lines.map(cleanWords46);
    var n = wlines.length;
    var explicitNorm = String(explicitGenre || "").trim();
    var isGenericExplicit = (!explicitNorm || explicitNorm === "कविता");

    if (n < 2) {
      return {
        vidha: explicitNorm || "एकल पंक्ति / काव्य अभ्यास",
        tukant: { scheme: "एकल पंक्ति (तुकांत हेतु कम से कम 2 पंक्तियाँ लिखें)", radeef: "—", qafiyas: [], issues: [], isChecked: false, isOptional: false }
      };
    }

    // 1. Haiku / Tanka / Atukant / Pure Sanskrit Varnavritt
    if (chhandKey === "v_haiku" || explicitNorm === "हाइकु") {
      return {
        vidha: n === 5 ? "तांका (लघु वर्णिक विधा)" : "हाइकु (लघु वर्णिक विधा)",
        tukant: { scheme: "तुकांत-मुक्त वर्णिक विधा (तुक अनिवार्य नहीं)", radeef: "अनिवार्य नहीं", qafiyas: [], issues: [], isChecked: true, isOptional: true }
      };
    }
    if (prosodySystem === "varnik_vritt" && !linesRhyme46(wlines[0], wlines[1], false) && (n < 4 || !linesRhyme46(wlines[1], wlines[3], false))) {
      return {
        vidha: "शास्त्रीय वर्णवृत्त (छंदबद्ध पद्य)",
        tukant: { scheme: "शास्त्रीय संस्कृत/हिंदी वर्णवृत्त (तुकांत वैकल्पिक • गण-क्रम प्रमुख)", radeef: "वैकल्पिक", qafiyas: [], issues: [], isChecked: true, isOptional: true }
      };
    }

    // 2. Soratha (सोरठा) — विषम चरण (प्रथम अर्द्धाली / पंक्ति 1 व 3) तुकांत
    if (chhandKey === "m_soratha") {
      if (n === 2) {
        var h0 = cleanWords46(lines[0].split(/[,;।॥]/)[0] || "");
        var h1 = cleanWords46(lines[1].split(/[,;।॥]/)[0] || "");
        var sr2 = checkGroupTukant46([h0, h1], [0, 1], false, "सोरठा विषम चरण (प्रथम अर्द्धाली)", false);
        return { vidha: "छंद (सोरठा)", tukant: { scheme: "सोरठा तुक-विधान (विषम चरण — प्रथम अर्द्धाली तुकांत, पदांत अतुकांत)", radeef: sr2.radeef || "सीधा तुकांत", qafiyas: sr2.qafiyas, issues: sr2.issues, isChecked: true, isOptional: false } };
      }
      if (n === 4) {
        var sr4 = checkGroupTukant46(wlines, [0, 2], false, "सोरठा विषम चरण (1 व 3)", false);
        return { vidha: "छंद (सोरठा — 4 चरण)", tukant: { scheme: "सोरठा तुक-विधान (चरण 1 व 3 तुकांत; चरण 2 व 4 अतुकांत)", radeef: sr4.radeef || "सीधा तुकांत", qafiyas: sr4.qafiyas, issues: sr4.issues, isChecked: true, isOptional: false } };
      }
    }

    // 3. Doha / Barvai / Ullala
    if (chhandKey === "m_doha" || chhandKey === "m_barvai" || chhandKey === "m_ullala") {
      if (n === 4) {
        var dr4 = checkGroupTukant46(wlines, [1, 3], false, "सम चरण (2 व 4)", false);
        return { vidha: "छंद (4-चरण अर्द्धसम)", tukant: { scheme: "अर्द्धसम छंद तुक-विधान (चरण 2 व 4 तुकांत • ABCB)", radeef: dr4.radeef || "सीधा तुकांत", qafiyas: dr4.qafiyas, issues: dr4.issues, isChecked: true, isOptional: false } };
      }
      var dr2 = checkGroupTukant46(wlines, [0, 1], false, "दल 1-2", false);
      return { vidha: "छंद (अर्द्धसम मात्रिक)", tukant: { scheme: "अर्द्धसम छंद तुक-विधान (दोनों दलों के सम चरणांत तुकांत • AA)", radeef: dr2.radeef || "सीधा तुकांत", qafiyas: dr2.qafiyas, issues: dr2.issues, isChecked: true, isOptional: false } };
    }

    // 4. Kundaliya / Chhappay (6 lines)
    if (chhandKey === "m_kundaliya" && n === 6) {
      var k1 = checkGroupTukant46(wlines, [0, 1], false, "दोहा (1-2)", false);
      var k2 = checkGroupTukant46(wlines, [2, 3], false, "रोला युग्म 1 (3-4)", false);
      var k3 = checkGroupTukant46(wlines, [4, 5], false, "रोला युग्म 2 (5-6)", false);
      return { vidha: "छंद (कुण्डलिया)", tukant: { scheme: "कुण्डलिया तुक-विधान (दोहा 1-2, रोला 3-4 व 5-6)", radeef: [k1.radeef, k2.radeef, k3.radeef].filter(Boolean).join(" / ") || "सीधा तुकांत", qafiyas: k1.qafiyas.concat(k2.qafiyas, k3.qafiyas), issues: k1.issues.concat(k2.issues, k3.issues), isChecked: true, isOptional: false } };
    }
    if (chhandKey === "m_chhappay" && n === 6) {
      var c1 = checkGroupTukant46(wlines, [0, 1], false, "रोला 1-2", false);
      var c2 = checkGroupTukant46(wlines, [2, 3], false, "रोला 3-4", false);
      var c3 = checkGroupTukant46(wlines, [4, 5], false, "उल्लाला 5-6", false);
      return { vidha: "छंद (छप्पय)", tukant: { scheme: "छप्पय तुक-विधान (रोला 1-2, 3-4 तथा उल्लाला 5-6)", radeef: [c1.radeef, c2.radeef, c3.radeef].filter(Boolean).join(" / ") || "सीधा तुकांत", qafiyas: c1.qafiyas.concat(c2.qafiyas, c3.qafiyas), issues: c1.issues.concat(c2.issues, c3.issues), isChecked: true, isOptional: false } };
    }

    // 4B. STRICT STRUCTURAL DOHA / MUKTAK / GHAZAL GUARD BEFORE GEET!
    // Never misclassify Doha as Ghazal/Geet, Muktak as Geet, or Ghazal as Geet!
    var _avgLineMatras46 = 0;
    try {
      if (typeof analyzeLineOrthographicV46 === "function") {
        var _mVals = lines.map(function(ln) { return Number((analyzeLineOrthographicV46(ln) || {}).total || 0); });
        _avgLineMatras46 = _mVals.reduce(function(a, b) { return a + b; }, 0) / Math.max(1, _mVals.length);
        // Structural Doha guard (2 lines of ~22-26 matras with comma pause, OR 4 lines of ~13/11/13/11)
        if (isGenericExplicit && n === 2 && _mVals[0] >= 22 && _mVals[0] <= 26 && _mVals[1] >= 22 && _mVals[1] <= 26 && lines[0].indexOf(",") !== -1 && lines[1].indexOf(",") !== -1 && linesRhyme46(wlines[0], wlines[1], false)) {
          var _drAuto = checkGroupTukant46(wlines, [0, 1], false, "दोहा दल 1-2", false);
          return { vidha: "छंद (दोहा • 13+11 अर्द्धसम मात्रिक)", tukant: { scheme: "दोहा तुक-विधान (सम चरणांत 2 व 4 तुकांत • AA)", radeef: _drAuto.radeef || "सीधा तुकांत", qafiyas: _drAuto.qafiyas, issues: _drAuto.issues, isChecked: true, isOptional: false } };
        }
        if (isGenericExplicit && n === 4 && _mVals[0] >= 12 && _mVals[0] <= 14 && _mVals[1] >= 10 && _mVals[1] <= 12 && _mVals[2] >= 12 && _mVals[2] <= 14 && _mVals[3] >= 10 && _mVals[3] <= 12 && linesRhyme46(wlines[1], wlines[3], false) && !linesRhyme46(wlines[0], wlines[1], false)) {
          var _drAuto4 = checkGroupTukant46(wlines, [1, 3], false, "दोहा सम चरण (2 व 4)", false);
          return { vidha: "छंद (दोहा • 4 चरण 13-11-13-11)", tukant: { scheme: "दोहा तुक-विधान (चरण 2 व 4 तुकांत • ABCB)", radeef: _drAuto4.radeef || "सीधा तुकांत", qafiyas: _drAuto4.qafiyas, issues: _drAuto4.issues, isChecked: true, isOptional: false } };
        }
      }
    } catch (eDohaGuard) {}

    // Multi-Muktak Collection guard (8, 12, 16... lines grouped in independent 4-line AABA stanzas -> NEVER Geet!)
    if (stanzaLineIdxs.length >= 2 && stanzaLineIdxs.every(function(st) { return st.length === 4; }) && explicitNorm !== "गीत" && explicitNorm !== "नवगीत" && tgt !== "v_geet") {
      var allIndepMuktak = stanzaLineIdxs.every(function(st) {
        return linesRhyme46(wlines[st[0]], wlines[st[1]], false) &&
               linesRhyme46(wlines[st[0]], wlines[st[3]], false) &&
               !linesRhyme46(wlines[st[0]], wlines[st[2]], false);
      });
      var differentMuktakRhymes = !linesRhyme46(wlines[stanzaLineIdxs[0][0]], wlines[stanzaLineIdxs[1][0]], false);
      if (allIndepMuktak && differentMuktakRhymes) {
        var mAllQ = [], mAllIss = [];
        stanzaLineIdxs.forEach(function(st, idxM) {
          var mRes = checkGroupTukant46(wlines, [st[0], st[1], st[3]], false, "मुक्तक " + (idxM + 1) + " (AABA)", false);
          mAllQ = mAllQ.concat(mRes.qafiyas);
          mAllIss = mAllIss.concat(mRes.issues);
        });
        return {
          vidha: "मुक्तक संग्रह (" + stanzaLineIdxs.length + " स्वतंत्र मुक्तक • AABA)",
          tukant: { scheme: "प्रत्येक मुक्तक में पंक्ति 1, 2 व 4 समतुकांत; पंक्ति 3 अतुकांत (AABA)", radeef: "स्वतंत्र मुक्तक तुकांत", qafiyas: mAllQ.slice(0, 12), issues: mAllIss, isChecked: true, isOptional: false }
        };
      }
    }

    // Pure Ghazal structural detection BEFORE Geet: even lines >= 6 (or >= 4 explicit Ghazal) with AA BA CA DA...
    var _isPureGhazalStruct = false;
    if (n >= 6 && n % 2 === 0 && linesRhyme46(wlines[0], wlines[1], true)) {
      var _ghEvenHits = 0, _ghOddNonHits = 0, _ghTotalCouplets = Math.floor(n / 2) - 1;
      for (var _gi = 2; _gi + 1 < n; _gi += 2) {
        if (linesRhyme46(wlines[0], wlines[_gi + 1], true)) _ghEvenHits++;
        if (!linesRhyme46(wlines[0], wlines[_gi], true)) _ghOddNonHits++;
      }
      if (_ghTotalCouplets >= 2 && _ghEvenHits >= Math.ceil(_ghTotalCouplets * 0.75) && _ghOddNonHits >= Math.ceil(_ghTotalCouplets * 0.75)) {
        _isPureGhazalStruct = true;
      }
    }

    // 5. STRUCTURAL GEET DETECTION (गीत / नवगीत) — STRICT!
    //    ONLY triggers if NOT a pure Ghazal, NOT a single 4-line Muktak, and genuinely has Tek repeat OR Mukhda + Antara with internal rhyme!
    var mukhdaIdxs = (stanzaLineIdxs.length >= 2 && stanzaLineIdxs[0].length <= 4) ? stanzaLineIdxs[0] : [0, 1];
    var tekIdx = mukhdaIdxs[mukhdaIdxs.length - 1];
    var mukhdaNormSet = new Set(mukhdaIdxs.map(function(i) { return normLineForRepeat46(lines[i]); }));
    var hasTekRepeat = false;
    for (var ri = mukhdaIdxs.length; ri < n; ri++) {
      if (mukhdaNormSet.has(normLineForRepeat46(lines[ri]))) { hasTekRepeat = true; break; }
    }
    var hasAntaraAndPurak = false;
    if (!_isPureGhazalStruct && n >= 6 && stanzaLineIdxs.length >= 2) {
      var nonMukhdaStanzas = stanzaLineIdxs.slice(1);
      var has4LineOr3LineAntara = nonMukhdaStanzas.some(function(st) { return st.length >= 3; });
      var hasInternalAntaraRhyme = nonMukhdaStanzas.some(function(st) {
        if (st.length < 3) return false;
        return linesRhyme46(wlines[st[0]], wlines[st[1]], false) && !linesRhyme46(wlines[st[0]], wlines[tekIdx], false);
      });
      var hasPurakMatch = nonMukhdaStanzas.some(function(st) {
        var lastL = st[st.length - 1];
        return !mukhdaNormSet.has(normLineForRepeat46(lines[lastL])) && linesRhyme46(wlines[tekIdx], wlines[lastL], false);
      });
      if (has4LineOr3LineAntara && hasInternalAntaraRhyme && hasPurakMatch) hasAntaraAndPurak = true;
    }

    var isGeetStruct = !_isPureGhazalStruct && n >= 5 && (tgt === "v_geet" || explicitNorm === "गीत" || explicitNorm === "नवगीत" || hasTekRepeat || hasAntaraAndPurak);
    if (isGeetStruct && (stanzaLineIdxs.length >= 2 || hasTekRepeat)) {
      var geetIssues = [], geetQ = [], tekRad = "";
      if (mukhdaIdxs.length >= 2) {
        var mg = checkGroupTukant46(wlines, mukhdaIdxs, false, "मुखड़ा (टेक)", true);
        tekRad = mg.radeef; geetQ = geetQ.concat(mg.qafiyas); geetIssues = geetIssues.concat(mg.issues);
      } else {
        geetQ.push({ lineNo: tekIdx + 1, word: wlines[tekIdx][wlines[tekIdx].length - 1] || "" });
      }
      var antaraNum = 0;
      for (var si = 1; si < stanzaLineIdxs.length; si++) {
        var st = stanzaLineIdxs[si];
        var isExactTekStanza = st.every(function(li) { return mukhdaNormSet.has(normLineForRepeat46(lines[li])); });
        if (isExactTekStanza) continue;
        if (st.length === 2) {
          var secondRhymesTek = linesRhyme46(wlines[tekIdx], wlines[st[1]], false);
          var pairRhymesSelf = linesRhyme46(wlines[st[0]], wlines[st[1]], false);
          if (secondRhymesTek && !pairRhymesSelf) {
            var pk = checkGroupTukant46(wlines, [tekIdx, st[1]], false, "पूरक पंक्ति → टेक", true);
            geetQ.push({ lineNo: st[1] + 1, word: wlines[st[1]][wlines[st[1]].length - 1] || "" });
            geetIssues = geetIssues.concat(pk.issues);
          } else {
            var p2 = checkGroupTukant46(wlines, st, false, "अंतरा युग्म (पं." + (st[0] + 1) + "-" + (st[1] + 1) + ")", true);
            geetQ = geetQ.concat(p2.qafiyas); geetIssues = geetIssues.concat(p2.issues);
          }
        } else if (st.length === 4) {
          antaraNum++;
          var lbl = "अंतरा " + antaraNum;
          var r01 = linesRhyme46(wlines[st[0]], wlines[st[1]], false);
          var r23 = linesRhyme46(wlines[st[2]], wlines[st[3]], false);
          var r13 = linesRhyme46(wlines[st[1]], wlines[st[3]], false);
          var r02 = linesRhyme46(wlines[st[0]], wlines[st[2]], false);
          var r03 = linesRhyme46(wlines[st[0]], wlines[st[3]], false);
          if (r01 && r23) {
            var gA = checkGroupTukant46(wlines, [st[0], st[1]], false, lbl + " (2-2 तुक)", true);
            var gB = checkGroupTukant46(wlines, [st[2], st[3]], false, lbl + " (2-2 तुक)", true);
            geetQ = geetQ.concat(gA.qafiyas, gB.qafiyas); geetIssues = geetIssues.concat(gA.issues, gB.issues);
          } else if (r01 && r03) {
            var gAaba = checkGroupTukant46(wlines, [st[0], st[1], st[3]], false, lbl + " (1-2-4 तुक)", true);
            geetQ = geetQ.concat(gAaba.qafiyas); geetIssues = geetIssues.concat(gAaba.issues);
          } else if (r13 && !r02) {
            var gAbcb = checkGroupTukant46(wlines, [st[1], st[3]], false, lbl + " (2-4 तुक)", true);
            geetQ = geetQ.concat(gAbcb.qafiyas); geetIssues = geetIssues.concat(gAbcb.issues);
          } else if (r02 && r13) {
            var gE1 = checkGroupTukant46(wlines, [st[0], st[2]], false, lbl + " (1-3 तुक)", true);
            var gE2 = checkGroupTukant46(wlines, [st[1], st[3]], false, lbl + " (2-4 तुक)", true);
            geetQ = geetQ.concat(gE1.qafiyas, gE2.qafiyas); geetIssues = geetIssues.concat(gE1.issues, gE2.issues);
          } else if (linesRhyme46(wlines[tekIdx], wlines[st[3]], false)) {
            var gTek = checkGroupTukant46(wlines, [tekIdx, st[3]], false, lbl + " (पूरक → टेक)", true);
            geetQ = geetQ.concat(gTek.qafiyas); geetIssues = geetIssues.concat(gTek.issues);
          } else {
            var gDef = checkGroupTukant46(wlines, [st[0], st[1]], false, lbl, true);
            geetIssues = geetIssues.concat(gDef.issues);
          }
        } else if (st.length >= 3) {
          antaraNum++;
          var lastL = st[st.length - 1];
          var intIdxs = st.slice(0, -1);
          if (intIdxs.length >= 2) {
            var ig = checkGroupTukant46(wlines, intIdxs.slice(0, 2), false, "अंतरा " + antaraNum + " (आंतरिक तुक)", true);
            geetQ = geetQ.concat(ig.qafiyas); geetIssues = geetIssues.concat(ig.issues);
          }
          var tk = checkGroupTukant46(wlines, [tekIdx, lastL], false, "अंतरा " + antaraNum + " (पूरक पंक्ति → टेक)", true);
          geetQ.push({ lineNo: lastL + 1, word: wlines[lastL][wlines[lastL].length - 1] || "" });
          geetIssues = geetIssues.concat(tk.issues);
        }
      }
      var vidhaLabel = (explicitNorm === "नवगीत") ? "नवगीत (संरचना-सत्यापित)" : (isGenericExplicit ? "गीत (मुखड़ा • अंतरा • पूरक पंक्ति संरचना)" : (explicitNorm + " (गीत संरचना)"));
      return {
        vidha: vidhaLabel,
        tukant: {
          scheme: "गीत तुक-विधान (मुखड़ा/टेक + अंतरे + पूरक पंक्ति टेक से संबद्ध)",
          radeef: tekRad || "टेक-आधारित गीत तुकांत",
          qafiyas: geetQ.slice(0, 12),
          issues: geetIssues,
          isChecked: true, isOptional: false
        }
      };
    }

    // 6. Muktak (4 lines AABA) vs Qata (4 lines ABCB) vs 4-line Chhand (AAAA / AABB)
    if (n === 4) {
      var r01_4 = linesRhyme46(wlines[0], wlines[1], false);
      var r03_4 = linesRhyme46(wlines[0], wlines[3], false);
      var r02_4 = linesRhyme46(wlines[0], wlines[2], false);
      var r23_4 = linesRhyme46(wlines[2], wlines[3], false);
      var r13_4 = linesRhyme46(wlines[1], wlines[3], false);

      if (tgt === "v_muktak" || explicitNorm === "मुक्तक" || (r01_4 && r03_4 && !r02_4 && !r23_4 && tgt !== "v_ghazal" && tgt !== "v_geetika_vidha")) {
        var mr = checkGroupTukant46(wlines, [0, 1, 3], false, "मुक्तक (AABA)", false);
        if (r02_4) mr.issues.push("मुक्तक सुझाव: पंक्ति 3 भी तुकांत हो गई है—श्रेष्ठ मुक्तक (AABA) में तीसरी पंक्ति अतुकांत रहती है।");
        return { vidha: "मुक्तक (4 पंक्तियाँ • AABA)", tukant: { scheme: "मुक्तक तुक-विधान (पंक्ति 1, 2 व 4 तुकांत; पंक्ति 3 अतुकांत)", radeef: mr.radeef || "सीधा तुकांत", qafiyas: mr.qafiyas, issues: mr.issues, isChecked: true, isOptional: false } };
      }
      if (tgt === "v_qata" || explicitNorm === "क़ता" || (r13_4 && !r01_4 && !r02_4 && !r23_4)) {
        var qr = checkGroupTukant46(wlines, [1, 3], true, "क़ता (ABCB)", false);
        return { vidha: "क़ता (4 मिसरे • ABCB)", tukant: { scheme: "क़ता तुक-विधान (मिसरा 2 व 4 तुकांत; 1 व 3 अतुकांत)", radeef: qr.radeef || "ग़ैर-मुरद्दफ़", qafiyas: qr.qafiyas, issues: qr.issues, isChecked: true, isOptional: false } };
      }
      if (r01_4 && r02_4 && r03_4) {
        var a4 = checkGroupTukant46(wlines, [0, 1, 2, 3], false, "4-चरण छंद (AAAA)", false);
        return { vidha: isGenericExplicit ? "छंद / चतुष्पदी (AAAA)" : explicitNorm, tukant: { scheme: "छंद तुक-विधान (चारों पंक्तियाँ तुकांत • AAAA)", radeef: a4.radeef || "सीधा तुकांत", qafiyas: a4.qafiyas, issues: a4.issues, isChecked: true, isOptional: false } };
      }
      if (r01_4 && r23_4 && !r03_4) {
        var b1 = checkGroupTukant46(wlines, [0, 1], false, "चरण-युग्म 1 (1-2)", false);
        var b2 = checkGroupTukant46(wlines, [2, 3], false, "चरण-युग्म 2 (3-4)", false);
        return { vidha: isGenericExplicit ? "छंद / छांदस कविता (2-2 तुकांत • AABB)" : explicitNorm, tukant: { scheme: "छंद / छांदस कविता तुक-विधान (2-2 पंक्तियों में पृथक तुकांत • AABB)", radeef: [b1.radeef, b2.radeef].filter(Boolean).join(" / ") || "सीधा तुकांत", qafiyas: b1.qafiyas.concat(b2.qafiyas), issues: b1.issues.concat(b2.issues), isChecked: true, isOptional: false } };
      }
    }

    // 7. GHAZAL / GEETIKA VIDHA (AA BA CA DA...) vs CHHANDAS KAVITA (AA BB CC DD...)
    var isUrduGh = (prosodySystem === "urdu_bahar" || tgt === "v_ghazal" || explicitNorm === "ग़ज़ल");
    var isGeetikaV = (tgt === "v_geetika_vidha" || explicitNorm === "गीतिका" || explicitNorm === "गीतिका (विधा)");

    if (n >= 4 && n % 2 === 0 && !isUrduGh && !isGeetikaV) {
      var pairMatchCnt = 0, totalPairs = Math.floor(n / 2), ghazalSecondMatches = 0;
      for (var pi = 0; pi + 1 < n; pi += 2) {
        if (linesRhyme46(wlines[pi], wlines[pi + 1], false)) pairMatchCnt++;
        if (pi >= 2 && linesRhyme46(wlines[0], wlines[pi + 1], false)) ghazalSecondMatches++;
      }
      // Chhandas Kavita: consecutive pairs rhyme with each other (AA BB CC...), NOT returning to line 1!
      if (pairMatchCnt >= Math.ceil(totalPairs * 0.7) && ghazalSecondMatches === 0) {
        var chIssues = [], chQ = [], chRad = "";
        for (var p2i = 0; p2i + 1 < n; p2i += 2) {
          var gp = checkGroupTukant46(wlines, [p2i, p2i + 1], false, "युग्म " + ((p2i / 2) + 1), false);
          chQ = chQ.concat(gp.qafiyas); chIssues = chIssues.concat(gp.issues);
          if (!chRad && gp.radeef) chRad = gp.radeef;
        }
        return {
          vidha: isGenericExplicit ? "छांदस कविता (2-2 पंक्ति समान तुकांत • AABBCC...)" : explicitNorm,
          tukant: { scheme: "छांदस कविता तुक-विधान (प्रत्येक दो पंक्तियों में पृथक समान तुकांत: AA BB CC...)", radeef: chRad || "सीधा तुकांत", qafiyas: chQ.slice(0, 12), issues: chIssues, isChecked: true, isOptional: false }
        };
      }
    }

    // Check Ghazal / Geetika Vidha (AA BA CA DA...)
    var ghPatternMatch = _isPureGhazalStruct || (n >= 6 && linesRhyme46(wlines[0], wlines[1], isUrduGh) && linesRhyme46(wlines[0], wlines[3], isUrduGh) && !linesRhyme46(wlines[0], wlines[2], isUrduGh));
    if (isUrduGh || isGeetikaV || ghPatternMatch) {
      var gIdxs = [0, 1];
      for (var gi = 3; gi < n; gi += 2) gIdxs.push(gi);
      var gr = checkGroupTukant46(wlines, gIdxs, isUrduGh, "", false);
      var ghVidha = isUrduGh ? "ग़ज़ल (मतला + स्वतंत्र शेर)" : (isGeetikaV ? "गीतिका (विधा — मुखड़ा + युग्म)" : (prosodySystem === "urdu_bahar" ? "ग़ज़ल" : "गीतिका (विधा) / ग़ज़ल"));
      return {
        vidha: ghVidha,
        tukant: {
          scheme: isUrduGh ? "ग़ज़ल तुक-विधान (मतला 1-2 तथा प्रत्येक शेर का दूसरा मिसरा: AA BA CA...)" : "गीतिका विधा तुक-विधान (मुखड़ा 1-2 तथा प्रत्येक युग्म की दूसरी पंक्ति: AA BA CA...)",
          radeef: gr.radeef || (isUrduGh ? "ग़ैर-मुरद्दफ़ (बिना रदीफ़)" : "सीधा समांत"),
          qafiyas: gr.qafiyas,
          issues: gr.issues,
          isChecked: true, isOptional: false
        }
      };
    }

    // 2-line couplet / sher
    if (n === 2) {
      var r2 = checkGroupTukant46(wlines, [0, 1], isUrduGh, "पंक्ति 1-2", false);
      return {
        vidha: isGenericExplicit ? (prosodySystem === "urdu_bahar" ? "शेर / मतला" : "द्विपदी / छंद दल") : explicitNorm,
        tukant: { scheme: "द्विपदी / मतला / युग्म तुकांत (AA)", radeef: r2.radeef || "सीधा तुकांत", qafiyas: r2.qafiyas, issues: r2.issues, isChecked: true, isOptional: false }
      };
    }

    // Pairwise fallback
    var fbIssues = [], fbQ = [], fbRad = "";
    for (var fi = 0; fi + 1 < n; fi += 2) {
      var fg = checkGroupTukant46(wlines, [fi, fi + 1], false, "युग्म " + ((fi / 2) + 1), false);
      fbQ = fbQ.concat(fg.qafiyas); fbIssues = fbIssues.concat(fg.issues);
      if (!fbRad && fg.radeef) fbRad = fg.radeef;
    }
    return {
      vidha: explicitNorm || "कविता / छंदबद्ध रचना",
      tukant: { scheme: "युग्म तुकांत जाँच (AABB...)", radeef: fbRad || "सीधा तुकांत", qafiyas: fbQ.slice(0, 12), issues: fbIssues, isChecked: true, isOptional: false }
    };
  }

  /* ---------------- 4. DOMINANT MATRIK CHHAND DETECTOR (NO FALSE FAIL ON 40/42 LINES!) ---------------- */
  var MATRIK_BY_COUNT_46 = {
    12: { id: "m_tomar", name: "तोमर छंद (मापनी-मुक्त सम मात्रिक • 12 मात्रा)", formula: "12 मात्रा • अंत २ १" },
    14: { id: "m_hakali", name: "हाकलि / मानव छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)", formula: "14 मात्रा (4+4+4+2)" },
    15: { id: "m_chaupai_hindi", name: "चौपई / जयकरी छंद (मापनी-मुक्त सम मात्रिक • 15 मात्रा)", formula: "15 मात्रा • अंत २ १ अनिवार्य" },
    16: { id: "m_padpadakulak", name: "चौपाई / पदपादाकुलक (मापनी-मुक्त सम मात्रिक • 16 मात्रा)", formula: "16 मात्रा प्रति पंक्ति (अंत २१ वर्जित; 16-मात्रा लय)" },
    22: { id: "m_radhika", name: "राधिका / कुण्डल / रास छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", formula: "22 मात्रा (13+9 / 12+10 / 8+8+6 यति)" },
    23: { id: "m_nishchal", name: "निश्चल छंद (मापनी-मुक्त सम मात्रिक • 23 मात्रा)", formula: "23 मात्रा (16+7 यति • अंत २ १)" },
    24: { id: "m_rola", name: "रोला / रूपमाला छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)", formula: "24 मात्रा (11+13 रोला / 14+10 रूपमाला)" },
    25: { id: "m_muktamani", name: "मुक्तामणि / गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)", formula: "25 मात्रा (13+12 मुक्तामणि / 16+9 गगनांगना)" },
    26: { id: "m_vishnupad", name: "विष्णुपद / शंकर छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)", formula: "26 मात्रा (16+10 यति • अंत २ विष्णुपद / अंत २१ शंकर)" },
    27: { id: "m_sarsi", name: "सरसी / कबीर / सुमंदर छंद (मापनी-मुक्त सम मात्रिक • 27 मात्रा)", formula: "27 मात्रा (16+11 यति • अंत २ १ अनिवार्य)" },
    28: { id: "m_saar", name: "सार छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा)", formula: "28 मात्रा (16+12 यति • अंत २ २ गागा)" },
    30: { id: "m_kukubh_lavani", name: "लावणी / कुकुभ / ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)", formula: "30 मात्रा (16+14 यति)" },
    31: { id: "m_veer_aalha", name: "बीर / आल्ह छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा)", formula: "31 मात्रा (16+15 यति • अंत २ १)" },
    32: { id: "m_tribhangi", name: "त्रिभंगी / राधेश्यामी छंद (मापनी-मुक्त सम मात्रिक • 32 मात्रा)", formula: "32 मात्रा (10+8+8+6 त्रिभंगी / 16+16 राधेश्यामी)" }
  };

  function detectDominantMatrik46(lineAnalyses) {
    if (lineAnalyses.length < 3) return null;
    var freq = {};
    lineAnalyses.forEach(function(la) { freq[la.total] = (freq[la.total] || 0) + 1; });
    var bestM = 0, bestCnt = 0;
    Object.keys(freq).forEach(function(k) {
      if (freq[k] > bestCnt) { bestCnt = freq[k]; bestM = parseInt(k, 10); }
    });
    if (bestCnt / lineAnalyses.length >= 0.72 && MATRIK_BY_COUNT_46[bestM]) {
      var info = MATRIK_BY_COUNT_46[bestM];
      var offTips = [];
      lineAnalyses.forEach(function(la, idx) {
        if (la.total !== bestM) {
          var diff = la.total - bestM;
          offTips.push("पंक्ति " + (idx + 1) + " (“" + la.line.slice(0, 26) + (la.line.length > 26 ? "…" : "") + "”) में " + la.total + " मात्राएँ हैं जबकि शेष रचना " + bestM + " मात्रा पर है (" + (diff > 0 ? (diff + " मात्रा घटाएँ") : (Math.abs(diff) + " मात्रा बढ़ाएँ")) + ")।");
        }
      });
      return {
        id: info.id,
        name: info.name + " (" + bestCnt + "/" + lineAnalyses.length + " पंक्तियाँ सटीक)",
        formula: info.formula,
        bestMatra: bestM,
        matchRatio: bestCnt / lineAnalyses.length,
        offTips: offTips
      };
    }
    return null;
  }

  /* [v212 CLEAN ARCH]: Retired dead v12.46 analyzeFullPoemOrText & buildPoemAnalysisHTML (superseded by canonical v13.60 orchestrator) */

  /* ---------------- 6. FIX READER & ADMIN PREVIEW TO PASS KNOWN TITLE & POET HINTS ---------------- */
  window.kcToggleLazyReaderChhand = function(poemId) {
    var contentDiv = document.getElementById("kc-reader-chhand-content");
    if (!contentDiv) return;
    if (contentDiv.style.display !== "none") {
      contentDiv.style.display = "none";
      return;
    }
    contentDiv.style.display = "block";
    if (contentDiv.getAttribute("data-loaded") === "1") return;
    var p = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    if (p && typeof window.buildPoemAnalysisHTML === "function") {
      contentDiv.innerHTML = window.buildPoemAnalysisHTML(p.content || "", p.genre || "", "auto", { title: p.title || "", poet: p.poet || "" });
      contentDiv.setAttribute("data-loaded", "1");
    }
  };

  /* [v213 CLEAN ARCH]: Redundant v46 openAdminSubmissionPreview double-render removed (04_admin_craft_diag already passes title/poet hints!) */

  /* [v212 CLEAN ARCH]: #kc-ganak-v46-box stamping integrated directly into canonical renderMatraPane */

  if (typeof updateMatraResultsOnly === "function") updateMatraResultsOnly();
})();
