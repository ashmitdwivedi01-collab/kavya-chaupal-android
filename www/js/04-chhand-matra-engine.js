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
      var allP = getAllPoetObjects();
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
          var kSig = allPoems.length + "|" + selG + "|" + selP + "|" + selL + "|" + qPoem + "|" + (allPoems[0] ? allPoems[0].id : "") + "|" + (allPoems[allPoems.length - 1] ? allPoems[allPoems.length - 1].id : "");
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
            var _ptPh = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : ((pt.photo && !kcIsEmailAvatarUrl(pt.photo)) ? pt.photo : "");
            var av = _ptPh ? ("<img src=\"" + esc(_ptPh) + "\" alt=\"" + esc(pt.name) + "\" loading=\"lazy\" decoding=\"async\">") : esc(initials(pt.name));
            return "<div class=\"person-card\" onclick=\"openPoetProfile(dec('" + arg(pt.name) + "'))\">" +
              "<div class=\"avatar-md\">" + av + "</div>" +
              "<div class=\"person-info\">" +
                "<h4 class=\"person-name\">" + esc(pt.name) + "</h4>" +
                "<div class=\"person-role\">" + esc(pt.occupation || pt.mainGenres || "काव्य चौपाल रचनाकार") + "</div>" +
                "<div class=\"person-meta\">" +
                  (pt.city ? ("<span>📍 " + esc(pt.city) + "</span>") : "") +
                  "<span class=\"mini-badge\">📜 " + count + " रचनाएँ</span>" +
                "</div>" +
              "</div>" +
            "</div>";
          }).join("")
        : "<div class=\"empty-box\" style=\"grid-column:1/-1;\">कोई रचनाकार नहीं मिला।</div>";
      window.kcSetHtmlIfChanged(ptGrid, _kkPoetsHtml);
    }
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
        "<div class=\"kc-metric-num\">" + getAllPoetObjects().length + "</div>" +
        "<div class=\"kc-metric-lbl\">रचनाकार</div>" +
      "</div>" +
      "<div class=\"kc-metric-pill\" onclick=\"openManchSub('events')\">" +
        "<div class=\"kc-metric-num\">" + (state.events || []).length + "</div>" +
        "<div class=\"kc-metric-lbl\">कार्यक्रम</div>" +
      "</div>";
  };

  window.renderPoemsGrid = function() {
    var grid = document.getElementById("poems-grid");
    if (!grid) return;
    var bar = document.getElementById("active-filter-bar");
    var barText = document.getElementById("active-filter-text");
    var selPoets = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
    var ids = Array.isArray(state.chaupalSahityaIds) ? state.chaupalSahityaIds : [];
    var sahityaPoems = (selPoets.length || ids.length)
      ? (typeof getChaupalSahityaPoems === "function" ? getChaupalSahityaPoems() : [])
      : [];

    var filtered = sahityaPoems.filter(function(p) {
      if (state.selectedGenre !== "सभी" && p.genre !== state.selectedGenre) return false;
      if (state.selectedMoodFilter !== "सभी" && (p.mood || detectPoemMood(p.content)) !== state.selectedMoodFilter) return false;
      if (state.selectedPoetFilter !== "सभी" && p.poet !== state.selectedPoetFilter) return false;
      if (state.poemSearch && (p.title + " " + p.poet + " " + p.genre + " " + (p.mood || "") + " " + p.content).toLowerCase().indexOf(state.poemSearch) === -1) return false;
      return true;
    });

    var hasFilter = state.selectedGenre !== "सभी" || state.selectedMoodFilter !== "सभी" || state.selectedPoetFilter !== "सभी" || !!state.poemSearch;
    if (bar) bar.classList.toggle("show", hasFilter);
    if (hasFilter && barText) {
      var parts = [];
      if (state.selectedGenre !== "सभी") parts.push("विधा: <strong>" + esc(state.selectedGenre) + "</strong>");
      if (state.selectedMoodFilter !== "सभी") parts.push("भाव: <strong>" + esc(state.selectedMoodFilter) + "</strong>");
      if (state.selectedPoetFilter !== "सभी") parts.push("कवि: <strong>" + esc(state.selectedPoetFilter) + "</strong>");
      if (state.poemSearch) parts.push("खोज: <strong>“" + esc(state.poemSearch) + "”</strong>");
      barText.innerHTML = parts.join(" • ");
    }

    var lbl = document.getElementById("poems-count-label");
    if (lbl) {
      lbl.innerHTML = "चयनित: " + filtered.length + " • <a href=\"javascript:void(0)\" style=\"color:var(--primary); font-weight:700; text-decoration:underline;\" onclick=\"openKavyaKoshTab('poems')\">अन्य सभी रचनाएँ देखें →</a>";
    }
    if (!sahityaPoems.length) {
      grid.innerHTML = "<div class=\"empty-box\" style=\"grid-column:1/-1;\">होम पृष्ठ पर केवल <strong>‘चौपाल साहित्य’</strong> की चयनित रचनाएँ प्रदर्शित होती हैं।<div style=\"margin-top:10px; display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\"><button class=\"action-btn gold\" onclick=\"openKavyaKoshTab('poems')\">📚 काव्य कोष (सभी रचनाएँ) देखें</button><button class=\"action-btn primary\" onclick=\"openChaupalSahityaCorner()\">📖 चौपाल साहित्य प्रबंध</button></div></div>";
      return;
    }
    if (!filtered.length) {
      grid.innerHTML = "<div class=\"empty-box\" style=\"grid-column:1/-1;\">चौपाल साहित्य की चयनित सूची में इस फ़िल्टर से कोई रचना नहीं मिली।<div style=\"margin-top:10px;\"><button class=\"action-btn gold\" onclick=\"openKavyaKoshTab('poems')\">📚 काव्य कोष में सभी रचनाएँ खोजें</button></div></div>";
      return;
    }
    grid.innerHTML = filtered.map(poemCardHTML).join("");
  };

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
      { text: "लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥\nतहाँ बचावै अंग, झपटि कुत्ता कँह मारै।\nदुश्मन दावागीर, होयँ तिनहूँ को झारै॥\nकह गिरिधर कविराय, सुनो हो धूर के’ बाठी।\nसब हथियार न छाँड़ि, हाथ महँ लीजै लाठी॥", poet: "गिरिधर कविराय" }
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
        } else if (tgtVarnik.pattern12) {
          var badPos = [];
          for (var c = 0; c < tgtVarnik.pattern12.length; c++) {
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
          if (idx % 2 === 1 && la.lastTwoW !== "21" && la.lastTwoW !== "12") matrikTips.push("सम चरण " + (idx + 1) + " के अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २) रखें।");
        } else {
          if (la.charans.length === 2) {
            if (la.charans[0].total !== 13) matrikTips.push("पंक्ति " + (idx + 1) + " के प्रथम चरण में " + la.charans[0].total + " मात्राएँ हैं (दोहा हेतु 13 करें)।");
            if (la.charans[1].total !== 11) matrikTips.push("पंक्ति " + (idx + 1) + " के द्वितीय चरण में " + la.charans[1].total + " मात्राएँ हैं (दोहा हेतु 11 करें)।");
          } else if (la.total !== 24) {
            matrikTips.push("पंक्ति " + (idx + 1) + " में कुल " + la.total + " मात्राएँ हैं (दोहा दल में 13+11 = 24 मात्राएँ व मध्य में अल्पविराम रखें)।");
          }
          if (la.lastTwoW !== "21" && la.lastTwoW !== "12") matrikTips.push("पंक्ति " + (idx + 1) + " के अंत में गुरु-लघु (२ १) या लघु-गुरु (१ २) अपेक्षित है।");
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

  window.analyzeFullPoemOrText = function(rawText, explicitGenre, explicitTarget) {
    var txt = String(rawText || "").trim();
    var lines = txt.split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
    var tgt = explicitTarget || (state.matraTargetChhand || "auto");

    var lineAnalyses = lines.map(function(ln) {
      var an = window.analyzeHindiLine(ln);
      var toks = an.tokens;
      var rawSeq = toks.map(function(t) { return String(t.weight); }).join("");
      var charans = (typeof splitCharanMatras === "function") ? splitCharanMatras(ln) : [{ text: ln, total: an.total, tokens: toks }];
      var vInfo = (typeof computeVarnikGanaFormula === "function") ? computeVarnikGanaFormula(toks) : { count: toks.length, wStr: rawSeq, ganaStr: "" };
      var lastTwoW = toks.slice(-2).map(function(t) { return t.weight; }).join("");
      return { line: ln, total: an.total, tokens: toks, charans: charans, rawSeq: rawSeq, lastTwoW: lastTwoW, vInfo: vInfo, matchedPath: null, matchedGroups: null, autoPatanWords: [] };
    });

    var totalAllMatra = lineAnalyses.reduce(function(acc, x) { return acc + x.total; }, 0);
    var detectedChhand = "", detectedUrduBahar = "", chhandModeLabel = "", maapniFormula = "", chhandNote = "";
    var isExactVerified = false, isVarnikPure = false;
    var matrikIssues = [], maapniIssues = [], varnikIssues = [], vidhaIssues = [];

    if (lineAnalyses.length > 0) {
      // 1. Exact Pure Varnik (supports classical पादांत गुरु विकल्प on final syllable!)
      var exactVarnik = null;
      if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) {
        for (var vi = 0; vi < window.VARNIK_CHHAND_CATALOG.length; vi++) {
          var vc = window.VARNIK_CHHAND_CATALOG[vi];
          if (vc.pattern12 && lineAnalyses.every(function(la) {
            return la.rawSeq === vc.pattern12 || (la.rawSeq.length === vc.pattern12.length && vc.pattern12.slice(-1) === "2" && la.rawSeq.slice(0, -1) === vc.pattern12.slice(0, -1));
          })) { exactVarnik = vc; break; }
        }
      }
      // Also check 31/32/33-varna Mukt Varnik (Manharan Kavitt / Ghanakshari)
      if (!exactVarnik && lineAnalyses.every(function(la) { return la.tokens.length === 31 && la.tokens[30].weight === 2; })) {
        exactVarnik = { id: "v_manharan_kavitt", name: "मनहरण कवित्त / घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)", laghuGuruStr: "31 वर्ण • 16+15 यति • अंत गुरु (२)", ganaFormula: "मुक्त वर्णिक", def: "प्रत्येक चरण में ठीक 31 वर्ण (16 व 15 पर यति) तथा अंतिम वर्ण गुरु (२)।" };
      }

      // 2. Exact Maapni-Yukt / Urdu Bahar (ZERO soft patan needed)
      var exactMaapni = findBestUniversalMaapniMatch(lineAnalyses, false, false);

      // 3. Exact Arddhasam / Sam-Matrik
      var matrikDet = detectArddhasamOrSamMatrik(lineAnalyses);
      var isPriorityArddhasam = matrikDet && (matrikDet.id === "m_doha" || matrikDet.id === "m_soratha" || matrikDet.id === "m_barvai" || matrikDet.id === "m_kundaliya" || matrikDet.id === "m_chhappay" || matrikDet.id === "m_ullala" || matrikDet.id === "v_haiku" || matrikDet.id === "v_tanka");

      if (isPriorityArddhasam) {
        isExactVerified = true;
        detectedChhand = matrikDet.name;
        chhandModeLabel = matrikDet.mode;
        maapniFormula = matrikDet.formula;
        chhandNote = matrikDet.note;
        if (matrikDet.id === "m_kundaliya" && lines.length === 6) {
          var fw = cleanTukantWords(lines[0])[0] || "", lwArr = cleanTukantWords(lines[5]), lw = lwArr[lwArr.length - 1] || "";
          if (fw && lw && fw !== lw) vidhaIssues.push("कुण्डलिया नियम: प्रारंभ शब्द (‘" + fw + "’) और अंतिम शब्द (‘" + lw + "’) एक समान होने चाहिए।");
        }
      } else if (exactMaapni) {
        isExactVerified = true;
        var mt = exactMaapni.meter;
        detectedChhand = (explicitGenre === "ग़ज़ल" || tgt === "v_ghazal" || tgt === "v_qata") ? (mt.urduName + " (उर्दू बह्र)") : mt.hindiName;
        detectedUrduBahar = (explicitGenre === "ग़ज़ल" || tgt === "v_ghazal" || tgt === "v_qata") ? mt.hindiName : mt.urduName;
        chhandModeLabel = "मापनी-युक्त विधान (१+१ → २ संयोग एवं मात्रा-पतन ')";
        maapniFormula = mt.display + "  •  अरकान: " + mt.arkan;
        chhandNote = mt.rule;
        lineAnalyses.forEach(function(la, idx) { la.matchedPath = exactMaapni.paths[idx]; la.matchedGroups = mt.groups; });
      } else if (exactVarnik) {
        isExactVerified = true;
        isVarnikPure = true;
        detectedChhand = exactVarnik.name;
        chhandModeLabel = "शुद्ध वर्णिक छंद (वर्णवृत्त • गण-क्रम)";
        maapniFormula = exactVarnik.laghuGuruStr + " • " + exactVarnik.ganaFormula;
        chhandNote = exactVarnik.def;
      } else if (matrikDet) {
        isExactVerified = true;
        detectedChhand = matrikDet.name;
        chhandModeLabel = matrikDet.mode;
        maapniFormula = matrikDet.formula;
        chhandNote = matrikDet.note;
        if (matrikDet.id === "m_chaupai") {
          lineAnalyses.forEach(function(la, idx) {
            var l3 = la.rawSeq.slice(-3);
            if (l3 === "121" || l3 === "221") matrikIssues.push("पंक्ति " + (idx + 1) + " के पदांत में जगण (१२१) या तगण (२२१) आ गया है—चौपाई में यह वर्जित है।");
          });
        }
      } else {
        // 4. Smart Soft Maapni / Urdu Bahar (with natural Matra-Patan, Taskeen & Alif-Vasl)
        var softMaapni = findBestUniversalMaapniMatch(lineAnalyses, true, false) || findBestUniversalMaapniMatch(lineAnalyses, true, true);
        if (softMaapni) {
          isExactVerified = true;
          var smt = softMaapni.meter;
          detectedChhand = (explicitGenre === "ग़ज़ल" || tgt === "v_ghazal" || smt.id.indexOf("ub_") === 0) ? (smt.urduName + " (मात्रा-पतन / वस्ल सहित)") : (smt.hindiName + " (मात्रा-पतन सहित)");
          detectedUrduBahar = (explicitGenre === "ग़ज़ल" || tgt === "v_ghazal" || smt.id.indexOf("ub_") === 0) ? smt.hindiName : smt.urduName;
          chhandModeLabel = "मापनी-युक्त / अरूज़ विधान (स्वतः मात्रा-पतन व वस्ल समर्थित)";
          maapniFormula = smt.display + "  •  अरकान: " + smt.arkan;
          chhandNote = smt.rule + (softMaapni.totalSoftDrops ? (" (" + softMaapni.totalSoftDrops + " स्थान पर उच्चारणानुसार मात्रा-पतन लागू।)") : "");
          lineAnalyses.forEach(function(la, idx) {
            la.matchedPath = softMaapni.paths[idx]; la.matchedGroups = smt.groups;
            la.autoPatanWords = softMaapni.paths[idx].filter(function(st) { return st[3]; }).map(function(st) { return la.tokens[st[0]].text + "'"; });
          });
        } else {
          var isUrduCtx44 = (explicitGenre === "ग़ज़ल" || explicitGenre === "ग़ज़ल" || explicitGenre === "क़ता" || tgt === "v_ghazal" || tgt === "v_qata");
          var l1Match = findBestUniversalMaapniMatch([lineAnalyses[0]], true, isUrduCtx44);
          if (lineAnalyses.length >= 2 && l1Match) {
            var rMt = l1Match.meter;
            detectedChhand = "पंक्ति 1 का आधार: " + rMt.hindiName + " / " + rMt.urduName + " (आगे की पंक्ति में भटकाव)";
            chhandModeLabel = "मापनी सुधार अपेक्षित";
            maapniFormula = rMt.display + " • " + rMt.arkan;
            chhandNote = "प्रथम पंक्ति ‘" + rMt.display + "’ पर सटीक है, परंतु अन्य पंक्तियों में मात्रा/क्रम भटकाव है।";
            lineAnalyses[0].matchedPath = l1Match.paths[0]; lineAnalyses[0].matchedGroups = rMt.groups;
            for (var li = 1; li < lineAnalyses.length; li++) {
              var lk = matchMaapniDPV44(lineAnalyses[li].tokens, rMt.pattern, true, 5, true);
              if (lk) { lineAnalyses[li].matchedPath = lk.path; lineAnalyses[li].matchedGroups = rMt.groups; }
              else {
                var dm = lineAnalyses[li].total - lineAnalyses[0].total;
                maapniIssues.push("पंक्ति " + (li + 1) + " (‘" + lineAnalyses[li].total + " मात्रा’) प्रथम पंक्ति की मापनी ‘" + rMt.display + "’ से नहीं मिली" +
                  (dm > 0 ? (" — " + dm + " मात्रा अधिक है; अतिरिक्त अक्षर घटाएँ या उपयुक्त दीर्घ स्वर पर ' चिह्न लगाएँ।")
                    : (dm < 0 ? (" — " + Math.abs(dm) + " मात्रा कम है; सार्थक शब्द जोड़ें।")
                      : (" — कुल मात्रा समान है पर लघु-गुरु का स्थान बदला हुआ है।"))));
              }
            }
          } else {
            detectedChhand = "मानक छंद / बह्र पूर्णतः मेल नहीं खाया (मुक्त काव्य या मात्रा संशोधन अपेक्षित)";
            chhandModeLabel = "स्वतंत्र लय / सुधार अपेक्षित";
            maapniFormula = "पंक्ति मात्रा: " + lineAnalyses.map(function(la) { return la.total; }).join(", ");
            chhandNote = "शून्य-त्रुटि नीति के तहत केवल 100% सटीक मेल पर ही छंद/बह्र बताया जाता है। सटीक सुधार हेतु ऊपर लक्ष्य चुनें।";
            if (lineAnalyses.length >= 2) {
              var bM = lineAnalyses[0].total;
              lineAnalyses.forEach(function(la, idx) {
                if (idx > 0 && Math.abs(la.total - bM) > 1) {
                  matrikIssues.push("पंक्ति " + (idx + 1) + " में " + la.total + " मात्राएँ हैं जबकि पंक्ति 1 में " + bM + " मात्राएँ हैं—समान लय हेतु मात्रा संतुलित करें।");
                }
              });
            }
          }
        }
      }
    }

    var detectedVidha = (explicitGenre && explicitGenre.trim()) ? explicitGenre.trim() : "";
    if (!detectedVidha) {
      if (tgt === "v_ghazal") detectedVidha = "ग़ज़ल";
      else if (tgt === "v_geetika_vidha") detectedVidha = "गीतिका (विधा)";
      else if (tgt === "v_geet") detectedVidha = "गीत";
      else if (tgt === "v_muktak") detectedVidha = "मुक्तक";
      else if (tgt === "v_qata") detectedVidha = "क़ता";
      else if (tgt === "v_haiku" || detectedChhand.indexOf("हाइकु") !== -1) detectedVidha = "हाइकु";
      else if (detectedChhand.indexOf("बह्र-") === 0) detectedVidha = "ग़ज़ल";
      else if (lines.length === 4) detectedVidha = "मुक्तक / चतुष्पदी (छंदबद्ध या लयात्मक)";
      else if (lines.length >= 6 && lines.length % 2 === 0 && isExactVerified) detectedVidha = "गीतिका (विधा) / ग़ज़ल / छंदबद्ध रचना";
      else if (isExactVerified) detectedVidha = "छंदबद्ध पद्य (कविता / गीत / गीतिका विधा / ग़ज़ल में प्रयुक्त)";
      else detectedVidha = "कविता / मुक्त रचना";
    }

    var tukantRes = analyzeTukantFull(lines, tgt, detectedVidha);

    if (tgt && tgt !== "auto") {
      var td = runTargetSpecificDiagnostics(tgt, lineAnalyses, lines);
      matrikIssues = matrikIssues.concat(td.matrikTips);
      maapniIssues = maapniIssues.concat(td.maapniTips);
      varnikIssues = varnikIssues.concat(td.varnikTips);
      vidhaIssues = vidhaIssues.concat(td.vidhaTips);
    }

    var allIssueCount = matrikIssues.length + maapniIssues.length + varnikIssues.length + tukantRes.issues.length + vidhaIssues.length;
    var strengths = detectAlankarAndPoeticStrengths(lines, lineAnalyses, isExactVerified, detectedChhand, tukantRes);

    // Compute Transparent Craft Score (0–100)
    var score = isExactVerified ? 95 : 70;
    if (tukantRes.isChecked && tukantRes.issues.length === 0) score = Math.min(100, score + 5);
    score -= (matrikIssues.length * 8 + maapniIssues.length * 10 + varnikIssues.length * 10 + tukantRes.issues.length * 7 + vidhaIssues.length * 5);
    score = Math.max(35, Math.min(100, score));
    var gradeLabel = score >= 92 ? "🏆 उत्कृष्ट • शुद्ध शास्त्रीय शिल्प" : (score >= 76 ? "✨ समर्थ शिल्प • सूक्ष्म सुधार संभव" : "📘 अभ्यास योग्य • शिल्प सुधार अपेक्षित");

    return {
      score: score,
      gradeLabel: gradeLabel,
      isExactVerified: isExactVerified,
      isVarnikPure: isVarnikPure,
      chhandModeLabel: chhandModeLabel,
      detectedChhand: detectedChhand,
      detectedUrduBahar: detectedUrduBahar,
      maapniFormula: maapniFormula,
      chhandNote: chhandNote,
      detectedVidha: detectedVidha,
      totalAllMatra: totalAllMatra,
      lineAnalyses: lineAnalyses,
      tukant: tukantRes,
      strengths: strengths,
      diagnostics: {
        matrik: matrikIssues,
        maapni: maapniIssues,
        varnik: varnikIssues,
        tukant: tukantRes.issues,
        vidha: vidhaIssues,
        totalIssues: allIssueCount
      }
    };
  };

  window.buildPoemAnalysisHTML = function(rawText, explicitGenre, explicitTarget) {
    var res = analyzeFullPoemOrText(rawText, explicitGenre, explicitTarget);
    var d = res.diagnostics;

    // 1. Score & Executive Verdict Banner
    var scoreBanner =
      "<div class=\"kc-score-banner\">" +
        "<div style=\"display:flex; align-items:center; gap:11px; min-width:0; flex:1;\">" +
          "<div class=\"kc-score-ring\">" + res.score + "%</div>" +
          "<div style=\"min-width:0;\">" +
            "<div style=\"font-size:11.5px; color:#FCE49C; font-weight:700;\">शिल्प मूल्यांकन स्तर</div>" +
            "<div class=\"font-royal\" style=\"font-size:18px; color:#FFE9A6; line-height:1.25;\">" + esc(res.gradeLabel) + "</div>" +
            "<div style=\"font-size:11.5px; color:rgba(255,249,236,0.88); margin-top:2px;\">" + res.lineAnalyses.length + " पंक्तियाँ • कुल " + res.totalAllMatra + " मात्राएँ • " + (d.totalIssues ? (d.totalIssues + " सुधार बिंदु") : "शून्य दोष") + "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    // 2. Chhand vs Vidha Card
    var idCardHtml =
      "<div class=\"kc-chhand-grid\" style=\"margin-top:4px;\">" +
        "<div class=\"kc-chhand-stat\">" +
          "<div class=\"kc-chhand-stat-lbl\">📐 छंद / बह्र (शिल्प व मापन)</div>" +
          "<strong style=\"font-size:15px; color:var(--primary);\">" + esc(res.detectedChhand) + "</strong>" +
          (res.detectedUrduBahar ? ("<div style=\"margin-top:3px; font-size:12px; font-weight:700; color:var(--gold);\">" + (isUrdu ? "🕌 अरकान / बहर: " : "🕌 समतुल्य उर्दू बह्र: ") + esc(res.detectedUrduBahar) + "</div>") : "") +
          "<div style=\"margin-top:4px;\"><span class=\"mini-badge\">" + esc(res.chhandModeLabel) + "</span></div>" +
          (res.maapniFormula ? ("<div style=\"margin-top:5px;\"><span class=\"kc-maapni-code\">" + esc(res.maapniFormula) + "</span></div>") : "") +
        "</div>" +
        "<div class=\"kc-chhand-stat\">" +
          "<div class=\"kc-chhand-stat-lbl\">🎭 काव्य विधा (छंद से भिन्न)</div>" +
          "<strong style=\"font-size:15px; color:var(--primary);\">" + esc(res.detectedVidha) + "</strong>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:4px; line-height:1.55;\">छंद मापन-विधान है और विधा रचना का स्वरूप। ‘गीतिका छंद’ (26 मात्रा) और ‘गीतिका विधा’ अलग-अलग हैं।</div>" +
        "</div>" +
      "</div>";

    // 3. Strengths (विशेषताएँ / खूबियाँ) Card
    var strengthsHtml = res.strengths.length
      ? ("<div class=\"kc-strengths-card\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:#15803D;\">🌟 रचना की प्रमुख विशेषताएँ (खूबियाँ)</span><span class=\"mini-badge\">" + res.strengths.length + " गुण</span></div>" +
          "<ul>" + res.strengths.map(function(s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
        "</div>")
      : "";

    // 4. Tukant Summary Card
    var qChips = (res.tukant.qafiyas || []).map(function(q) {
      return "<span class=\"mini-badge\">पं." + q.lineNo + ": " + esc(q.word || "—") + "</span>";
    }).join("");
    var tukantCardHtml =
      "<div class=\"kc-diag-section " + (res.tukant.issues.length ? "has-err" : "all-ok") + "\">" +
        "<div class=\"kc-diag-title\"><span>🔗 तुकांत विश्लेषण (रदीफ़ / पदांत एवं क़ाफ़िया / समांत)</span><span class=\"mini-badge\">" + (res.tukant.issues.length ? (res.tukant.issues.length + " सुझाव") : (res.tukant.isChecked ? "✓ शुद्ध" : "1 पंक्ति")) + "</span></div>" +
        "<div style=\"font-size:12.5px; margin-top:5px; line-height:1.6;\">" +
          "<div><strong>तुक-विधान:</strong> " + esc(res.tukant.scheme) + "</div>" +
          "<div><strong>रदीफ़ (पदांत):</strong> <span style=\"color:var(--primary); font-weight:700;\">" + esc(res.tukant.radeef) + "</span></div>" +
          (qChips ? ("<div class=\"kc-tukant-pills\"><strong>क़ाफ़िया (समांत):</strong> " + qChips + "</div>") : "") +
        "</div>" +
      "</div>";

    // 5. Weaknesses & Exact Fixes (कमियाँ एवं सुधार-मार्ग) Card
    var suggestionGroups = [
      { label: "📐 मात्रिक व यति सुधार", list: d.matrik },
      { label: "🎯 मापनी / बह्र सुधार", list: d.maapni },
      { label: "🔤 वर्णिक एवं गण सुधार", list: d.varnik },
      { label: "🔗 तुकांत (रदीफ़ व क़ाफ़िया) दोष व सुधार", list: d.tukant },
      { label: "🎭 विधा संरचना व व्याकरण सुझाव", list: d.vidha }
    ].filter(function(g) { return g.list && g.list.length > 0; });

    var diagHtml = suggestionGroups.length > 0
      ? ("<div class=\"kc-diag-section has-err\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:#B45309;\">🛠️ कमियाँ एवं सटीक सुधार-मार्ग (" + d.totalIssues + " बिंदु)</span></div>" +
          suggestionGroups.map(function(g) {
            return "<div style=\"margin-top:8px;\"><strong style=\"font-size:12.5px; color:var(--primary);\">" + esc(g.label) + ":</strong>" +
              "<ul class=\"kc-issue-list\">" + g.list.map(function(msg) { return "<li>" + esc(msg) + "</li>"; }).join("") + "</ul></div>";
          }).join("") +
        "</div>")
      : (res.isExactVerified ? "<div class=\"kc-ok-banner\">✅ बधाई! इस रचना में छंद, मापनी, मात्रा और तुकांत की कोई कमी नहीं पाई गई।</div>" : "");

    // 6. Collapsible Line-by-Line Takti / Syllable Breakdown
    var linesDetailHtml = res.lineAnalyses.map(function(la, i) {
      var charanStr = la.charans.length > 1 ? (" (" + la.charans.map(function(c) { return c.total; }).join(" + ") + ")") : "";
      var chips = la.tokens.map(function(sy) {
        return "<span class=\"syl-chip\"><span class=\"syl-wt " + (sy.weight >= 2 ? "guru" : "") + "\">" + (res.isVarnikPure ? (sy.weight >= 2 ? "गा" : "ल") : (sy.weight >= 2 ? "२" : "१")) + "</span><span class=\"syl-ch\">" + esc(sy.text) + "</span></span>";
      }).join("");
      var ruknSplit = la.matchedPath ? formatGroupedPath(la.tokens, la.matchedPath, la.matchedGroups) : "";
      return "<div class=\"kc-line-diag-item\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;\">" +
          "<strong style=\"font-size:13px; color:var(--primary);\">पंक्ति " + (i + 1) + ": " + esc(la.line) + "</strong>" +
          "<span class=\"mini-badge\">" + la.total + " मात्रा" + esc(charanStr) + " • " + la.tokens.length + " वर्ण</span>" +
        "</div>" +
        (chips ? ("<div class=\"syllable-wrap\">" + chips + "</div>") : "") +
        (ruknSplit ? ("<div style=\"font-size:12px; color:var(--primary); margin-top:4px; padding:6px 8px; border-radius:8px; background:var(--gold-soft);\">📐 <strong>सटीक मापनी / तक़्तीअ:</strong> " + esc(ruknSplit) + "</div>") : ("<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:4px;\">📐 <strong>लघु-गुरु क्रम:</strong> <span class=\"kc-maapni-code\">" + esc(la.rawSeq.replace(/(.{4})/g, "$1 ").trim()) + "</span></div>")) +
        (la.vInfo && la.vInfo.ganaStr ? ("<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:3px;\">🔤 <strong>गण-क्रम:</strong> " + esc(la.vInfo.ganaStr) + "</div>") : "") +
      "</div>";
    }).join("");

    return "<div class=\"kc-chhand-report-box\">" +
      scoreBanner +
      idCardHtml +
      strengthsHtml +
      tukantCardHtml +
      diagHtml +
      "<details class=\"kc-details-box\">" +
        "<summary>🔍 पंक्ति-वार अक्षर, मात्रा, गण व तक़्तीअ विस्तार देखें / छिपाएँ (" + res.lineAnalyses.length + " पंक्तियाँ) ▾</summary>" +
        "<div class=\"kc-details-inner\">" + linesDetailHtml + "</div>" +
      "</details>" +
    "</div>";
  };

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
      "m_hakali", "m_manav", "m_chaupai", "m_chaupai_hindi", "m_padpadakulak", "m_kukubh_lavani", "m_sargitika", "m_doha", "m_soratha", "m_rola", "m_barvai", "m_ullala", "m_kundaliya", "m_chhappay", "m_veer_aalha"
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
        "<div class=\"field\" style=\"margin-bottom:9px;\">" +
          "<label>जाँच व सुधार का लक्ष्य (वैकल्पिक — स्वतः पहचान या विशेष छंद/विधा चुनें)</label>" +
          "<select id=\"matra-target-select\" onchange=\"state.matraTargetChhand=this.value; updateMatraResultsOnly(true)\">" +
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
            "</optgroup>" +
            "<optgroup label=\"🌊 मापनी-मुक्त मात्रिक छंद\">" +
              "<option value=\"m_doha\" " + (tgt === "m_doha" ? "selected" : "") + ">दोहा छंद (13 + 11 मात्रा)</option>" +
              "<option value=\"m_soratha\" " + (tgt === "m_soratha" ? "selected" : "") + ">सोरठा छंद (11 + 13 मात्रा)</option>" +
              "<option value=\"m_chaupai\" " + (tgt === "m_chaupai" ? "selected" : "") + ">चौपाई छंद (16 मात्रा)</option>" +
              "<option value=\"m_rola\" " + (tgt === "m_rola" ? "selected" : "") + ">रोला छंद (24 मात्रा • 11+13 यति)</option>" +
              "<option value=\"m_barvai\" " + (tgt === "m_barvai" ? "selected" : "") + ">बरवै छंद (12 + 7 मात्रा)</option>" +
              "<option value=\"m_kundaliya\" " + (tgt === "m_kundaliya" ? "selected" : "") + ">कुण्डलिया छंद (6 चरण: दोहा + रोला)</option>" +
            "</optgroup>" +
            "<optgroup label=\"🕌 प्रचलित उर्दू बहरें\">" +
              "<option value=\"ub_ramal_makhbun\" " + (tgt === "ub_ramal_makhbun" ? "selected" : "") + ">बह्र-ए-रमल मख़बून (२१२२ ११२२ ११२२ २२)</option>" +
              "<option value=\"ub_mujtas\" " + (tgt === "ub_mujtas" ? "selected" : "") + ">बह्र-ए-मुजतस (१२१२ ११२२ १२१२ २२)</option>" +
              "<option value=\"ub_khafif\" " + (tgt === "ub_khafif" ? "selected" : "") + ">बह्र-ए-ख़फ़ीफ़ (२१२२ १२१२ २२)</option>" +
              "<option value=\"m_bihari\" " + (tgt === "m_bihari" ? "selected" : "") + ">बह्र-ए-हज़ज अख़रब / बिहारी (२२१ १२२१ १२२१ १२२)</option>" +
              "<option value=\"ub_muzare_akhrab\" " + (tgt === "ub_muzare_akhrab" ? "selected" : "") + ">बह्र-ए-मुज़ारे अख़रब (२२१ २१२१ १२२१ २१२)</option>" +
              "<option value=\"ub_mir_bahr_30\" " + (tgt === "ub_mir_bahr_30" ? "selected" : "") + ">मीर बहर (२२×7 + २ • 30 मात्रा)</option>" +
            "</optgroup>" +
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
    var mAll = (window.MATRIK_CHHAND_DATA || []).filter(function(x) {
      return x.id !== "m_ghazal_hazaj" && x.id !== "m_ghazal_ramal" && x.id !== "m_ghazal_mutaqarib";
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

    var list = (sub === "maapni_yukt") ? mYukt : mMukt;
    var filtered = filterChhandId ? list.filter(function(x) { return x.id === filterChhandId; }) : list;
    return navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div class=\"field\" style=\"margin-bottom:0;\">" +
          "<select onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
            "<option value=\"\">— सीधे छंद चुनें (" + list.length + " छंद) —</option>" +
            list.map(function(m) { return "<option value=\"" + esc(m.id) + "\" " + (filterChhandId === m.id ? "selected" : "") + ">" + esc(m.name) + "</option>"; }).join("") +
          "</select>" +
          (filterChhandId ? "<div style=\"margin-top:7px; display:flex; justify-content:flex-end;\"><button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary);\" onclick=\"clearPathshalaDropdownFilter()\">✕ फ़िल्टर बंद करें (सभी देखें)</button></div>" : "") +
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

    var list = (sub === "mukt_varnik") ? muktV : vrittV;
    var filtered = filterChhandId ? list.filter(function(x) { return x.id === filterChhandId; }) : list;
    return navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div class=\"field\" style=\"margin-bottom:0;\">" +
          "<select onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
            "<option value=\"\">— सीधे वर्णिक छंद चुनें (" + list.length + " छंद) —</option>" +
            list.map(function(c) { var cn = String(c.name || ""); var cl = cn.indexOf("वर्ण") !== -1 ? cn : (cn + " (" + c.varnaCount + " वर्ण)"); return "<option value=\"" + esc(c.id) + "\" " + (filterChhandId === c.id ? "selected" : "") + ">" + esc(cl) + "</option>"; }).join("") +
          "</select>" +
          (filterChhandId ? "<div style=\"margin-top:7px; display:flex; justify-content:flex-end;\"><button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary);\" onclick=\"clearPathshalaDropdownFilter()\">✕ फ़िल्टर बंद करें (सभी देखें)</button></div>" : "") +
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
      "<button type=\"button\" class=\"kc-subpill " + (sub === "bahar" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','bahar')\">📜 बहर कोष (" + UNIVERSAL_MAAPNI_METERS.length + ")</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "arooz" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','arooz')\">📖 इल्म-ए-अरूज़</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "patan" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','patan')\">✂️ मात्रा-पतन नियम</button>" +
      "<button type=\"button\" class=\"kc-subpill " + (sub === "tukant" ? "active" : "") + "\" onclick=\"setPathshalaSub('urduSub','tukant')\">🔗 रदीफ़ व क़ाफ़िया</button>" +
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
    var filtered = filterChhandId ? list.filter(function(b) { return b.id === filterChhandId; }) : list;

    return navHtml +
      "<div class=\"form-box\" style=\"margin-bottom:10px;\">" + subBar +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;\">" +
          ["सभी", "सालिम", "मुरक़्क़ब/मुज़ाहिफ़"].map(function(g) {
            return "<button type=\"button\" class=\"sm-btn\" style=\"" + (grp === g ? "background:var(--primary); color:#F7DC8B; border-color:var(--gold);" : "") + "\" onclick=\"pathshalaSubState_setUGrp('" + encodeURIComponent(g).replace(/'/g, "%27") + "')\">" + esc(g) + "</button>";
          }).join("") +
        "</div>" +
        "<div class=\"field\" style=\"margin-bottom:0;\">" +
          "<select onchange=\"if(filterChhandId && filterChhandId!==this.value) openDropTapIds[filterChhandId]=false; filterChhandId=this.value; if(this.value) openDropTapIds[this.value]=true; renderMatraPane()\">" +
            "<option value=\"\">— सीधे उर्दू बह्र चुनें (" + list.length + ") —</option>" +
            list.map(function(b) { return "<option value=\"" + esc(b.id) + "\" " + (filterChhandId === b.id ? "selected" : "") + ">" + esc(b.urduName) + " — " + esc(b.display) + "</option>"; }).join("") +
          "</select>" +
          (filterChhandId ? "<div style=\"margin-top:7px; display:flex; justify-content:flex-end;\"><button type=\"button\" class=\"sm-btn\" style=\"background:var(--gold-soft); border-color:var(--gold); color:var(--primary);\" onclick=\"clearPathshalaDropdownFilter()\">✕ फ़िल्टर बंद करें (सभी देखें)</button></div>" : "") +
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

  window.renderMatraPane = function() {
    var box = document.getElementById("manch-matra");
    if (!box) return;
    var navHtml = "<div class=\"chhand-subnav\">" +
      "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "ganak" ? "active" : "") + "\" onclick=\"setChhandHubTab('ganak')\">⚖️ गणक व सुधारक</button>" +
      "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "matrik" ? "active" : "") + "\" onclick=\"setChhandHubTab('matrik')\">📐 मात्रिक व वाचिक</button>" +
      "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "varnik" ? "active" : "") + "\" onclick=\"setChhandHubTab('varnik')\">🔤 वर्णिक छंद</button>" +
      "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "urdu" ? "active" : "") + "\" onclick=\"setChhandHubTab('urdu')\">🕌 उर्दू काव्यशास्त्र</button>" +
      "<button type=\"button\" class=\"chhand-subbtn " + (chhandHubTab === "vidha" ? "active" : "") + "\" onclick=\"setChhandHubTab('vidha')\">🎭 विधा पाठशाला</button>" +
    "</div>";

    if (chhandHubTab === "matrik") { box.innerHTML = renderMatrikTabHTML(navHtml); return; }
    if (chhandHubTab === "varnik") { box.innerHTML = renderVarnikTabHTML(navHtml); return; }
    if (chhandHubTab === "urdu") { box.innerHTML = renderUrduTabHTML(navHtml); return; }
    if (chhandHubTab === "vidha") { box.innerHTML = renderVidhaTabHTML(navHtml); return; }

    var existingTa = document.getElementById("matra-textarea-input");
    var existingRes = document.getElementById("matra-results-container");
    if (!existingTa || !existingRes || !document.getElementById("matra-target-select")) {
      box.innerHTML = renderGanakPaneHTML(navHtml);
    } else {
      var oldNav = box.querySelector(".chhand-subnav");
      if (oldNav) oldNav.outerHTML = navHtml;
      if (existingTa.value !== (state.matraInput || "")) existingTa.value = state.matraInput || "";
    }
    updateMatraResultsOnly();
  };

  window.updateMatraResultsOnly = function() {
    var resBox = document.getElementById("matra-results-container");
    if (!resBox) return;
    var inputTxt = (state.matraInput || "").trim();
    if (!inputTxt) {
      resBox.innerHTML = "<div class=\"empty-box\">ऊपर कोई भी काव्य पंक्ति, छंद, गीत, गीतिका या ग़ज़ल लिखें—तुरंत शिल्प स्कोर, विशेषताएँ, कमियाँ और सटीक सुधार सुझाव यहाँ दिखेंगे।</div>";
      return;
    }
    resBox.innerHTML = buildPoemAnalysisHTML(inputTxt, "", state.matraTargetChhand || "auto");
  };

  // Poem Reader Inspector toggle
  var _prevOpenReaderV44 = window.openReader;
  if (typeof _prevOpenReaderV44 === "function") {
    window.openReader = function(poemId) {
      _prevOpenReaderV44(poemId);
      var p = (state.poems || []).find(function(x) { return x.id === poemId; });
      var body = document.getElementById("reader-body");
      if (!p || !body) return;
      if (!body.querySelector("#kc-reader-chhand-panel")) {
        var panel = document.createElement("div");
        panel.id = "kc-reader-chhand-panel";
        panel.style.marginTop = "14px";
        panel.innerHTML =
          "<button type=\"button\" class=\"action-btn gold\" style=\"width:100%; justify-content:center;\" onclick=\"window.kcToggleLazyReaderChhand(dec('" + arg(p.id) + "'))\">📐 शिल्प-समीक्षा (विशेषताएँ, छंद, तुकांत व सुधार) देखें / छिपाएँ</button>" +
          "<div id=\"kc-reader-chhand-content\" data-loaded=\"0\" style=\"display:none;\"></div>";
        var paper = body.querySelector(".reader-paper");
        if (paper) paper.insertAdjacentElement("afterend", panel);
        else body.appendChild(panel);
      }
    };
  }

  // Also inject Deep Craft Evaluation inside Admin Preview Modal for incoming submitted poems!
  var _prevPreviewSubV44 = window.previewPendingSubmission;
  if (typeof _prevPreviewSubV44 === "function") {
    window.previewPendingSubmission = function(kind, id) {
      _prevPreviewSubV44(kind, id);
      if (kind !== "poem") return;
      var item = (state.pendingPoems || []).find(function(x) { return x.id === id; });
      var body = document.getElementById("admin-preview-body");
      if (!item || !body || body.querySelector("#kc-admin-craft-diag")) return;
      var wrap = document.createElement("div");
      wrap.id = "kc-admin-craft-diag";
      wrap.style.marginTop = "12px";
      wrap.innerHTML = buildPoemAnalysisHTML(item.content || "", item.genre || "", "auto");
      body.appendChild(wrap);
    };
  }

  var _prevRenderAllV44 = window.renderAll;
  if (typeof _prevRenderAllV44 === "function") {
    window.renderAll = function() {
      _prevRenderAllV44();
      if (window.kcIsMediaBusy()) return;
      if (state.activeTab === "poems") renderDarbarMetricsStrip();
    };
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
            tokens[tokens.length - 1].text += txt;
            tokens[tokens.length - 1].closedByHalant = true;
            if (!isSoftH && tokens[tokens.length - 1].weight === 1 && !tokens[tokens.length - 1].patanApplied) {
              tokens[tokens.length - 1].weight = 2;
              tokens[tokens.length - 1].canDrop = false;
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
    var tokens = [];
    rawWords.forEach(function(w, wi) {
      parseOrthographicWordV46(w, wi).forEach(function(t) { tokens.push(t); });
    });
    var total = tokens.reduce(function(s, t) { return s + t.weight; }, 0);
    return { tokens: tokens, total: total };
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
      var medM = matras[Math.floor(matras.length / 2)] || 1;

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
          (prevIsBreak && lastM < medM * 0.72) ||
          (lastWords.length <= 3 && lastM < medM * 0.65)
        ))) {
          excluded.push({ line: lastTxt, reason: "कवि का नाम (मात्रा-गणना से स्वतः पृथक)" });
          tagged[lastI] = ["META", lastTxt];
        } else {
          break;
        }
      }

      // 2. Strip leading title line ONLY when it is genuinely a standalone title (NEVER strip a real Mukhda/verse line!)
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
        var exactTitleMatch = Boolean(titleNorm && firstNorm && firstNorm === titleNorm && !isFullVerseLine && (nextIsBreak || firstWords.length <= 4));

        if (!isFullVerseLine && (exactTitleMatch || (!/[।॥?!]$/.test(firstTxt) && firstWords.length <= 5 && (
          (nextIsBreak && firstM < medM * 0.78) ||
          (firstWords.length <= 2 && firstM < medM * 0.58)
        )))) {
          excluded.push({ line: firstTxt, reason: "शीर्षक पंक्ति (मात्रा-गणना से स्वतः पृथक)" });
          tagged[firstI] = ["META", firstTxt];
        }
      }
    }

    var cleanLines = [], stanzas = [], stanzaLineIdxs = [];
    var curSt = [], curIdxs = [];
    tagged.forEach(function(it) {
      if (it[0] === "POEM") {
        var gIdx = cleanLines.length;
        cleanLines.push(it[1]);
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
    return { lines: cleanLines, stanzas: stanzas, stanzaLineIdxs: stanzaLineIdxs, excluded: excluded };
  }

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

  /* ---------------- 5. MASTER v12.46 OVERRIDE OF `analyzeFullPoemOrText` & `buildPoemAnalysisHTML` ---------------- */
  var _v45Analyze = window.analyzeFullPoemOrText;

  window.analyzeFullPoemOrText = function(rawText, explicitGenre, explicitTarget, metaHints) {
    var pre = extractPoetryAndMetaV46(rawText, metaHints);
    var cleanText = pre.lines.join("\n");
    var tgt = explicitTarget || (state.matraTargetChhand || "auto");

    // Run v12.45 core on the CLEANED text
    var res = _v45Analyze(cleanText, explicitGenre, tgt);
    res.excludedMeta = pre.excluded;
    res.stanzas = pre.stanzas;

    // Attach pronunciation-based tokens (`pronTokens`, `pronSeq`) alongside orthographic tokens (`orthoTokens`) for EVERY line!
    res.lineAnalyses.forEach(function(la) {
      var pr = analyzeLinePronunciationV46(la.line);
      var or = analyzeLineOrthographicV46(la.line);
      la.pronTokens = pr.tokens;
      la.pronSeq = pr.tokens.map(function(t) { return String(t.weight); }).join("");
      la.orthoTokens = or.tokens;
      la.orthoCount = or.tokens.length;
    });

    // First try Dominant Maapni-Yukt Chhand Detection (>=70% lines match any of the 17 मापनीयुक्त छंद / उर्दू बहरें!)
    if (!res.isExactVerified && res.prosodySystem !== "varnik_mukt" && res.prosodySystem !== "varnik_vritt" && Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS) && res.lineAnalyses.length >= 3) {
      var bestDomMp = null;
      for (var mi = 0; mi < window.KC_UNIVERSAL_MAAPNI_METERS.length; mi++) {
        var umt = window.KC_UNIVERSAL_MAAPNI_METERS[mi];
        if (umt.urduOnlyAllGuru) continue;
        var matchedCnt = 0, costSum = 0, pathsArr = [];
        for (var li2 = 0; li2 < res.lineAnalyses.length; li2++) {
          var la2 = res.lineAnalyses[li2];
          var mr2 = matchMaapniDPV46(la2.orthoTokens, umt.pattern, false, 5, false) || matchMaapniDPV46(la2.orthoTokens, umt.pattern, true, 5, false);
          if (mr2) { matchedCnt++; costSum += mr2.cost; pathsArr.push(mr2.path); }
          else pathsArr.push(null);
        }
        if (matchedCnt / res.lineAnalyses.length >= 0.72) {
          if (!bestDomMp || matchedCnt > bestDomMp.matchedCnt || (matchedCnt === bestDomMp.matchedCnt && costSum < bestDomMp.costSum)) {
            bestDomMp = { meter: umt, matchedCnt: matchedCnt, costSum: costSum, paths: pathsArr };
          }
        }
      }
      if (bestDomMp) {
        var bm = bestDomMp.meter;
        var offMaapniTips = [];
        res.lineAnalyses.forEach(function(la3, idx3) {
          if (bestDomMp.paths[idx3]) {
            la3.matchedPath = bestDomMp.paths[idx3];
            la3.matchedGroups = bm.groups;
          } else {
            var df = la3.total - bm.matra;
            offMaapniTips.push("पंक्ति " + (idx3 + 1) + " (“" + la3.line.slice(0, 28) + (la3.line.length > 28 ? "…" : "") + "”) में " + la3.total + " मात्राएँ हैं जबकि ‘" + bm.display + "’ हेतु " + bm.matra + " मात्राएँ अपेक्षित हैं" + (df > 0 ? (" (" + df + " मात्रा घटाएँ)") : (df < 0 ? (" (" + Math.abs(df) + " मात्रा बढ़ाएँ)") : " (लघु-गुरु क्रम संशोधित करें)")) + "।");
          }
        });
        res.isDominantMatch = true;
        res.isExactVerified = (offMaapniTips.length === 0);
        res.detectedChhand = bm.hindiName + " (" + bestDomMp.matchedCnt + "/" + res.lineAnalyses.length + " पंक्तियाँ सटीक)";
        res.detectedUrduBahar = bm.urduName;
        res.chhandModeLabel = "मापनी-युक्त मात्रिक व्यवस्था (प्रमुख मापनी-सत्यापित)";
        res.maapniFormula = bm.display + "  •  " + bm.arkan;
        res.prosodySystem = "matrik_maapni";
        res.prosodySystemBadge = "🎯 प्रणाली 3: मापनी-युक्त मात्रिक / वाचिक व्यवस्था — मात्रा-संख्या + मापनी (1+1→2 संयोग)";
        res.diagnostics.maapni = offMaapniTips;
        res.diagnostics.matrik = [];
      }
    }

    // If still not matched, run Dominant Matrik Detector (e.g. 40/42 lines = 16 मात्रा, 2 lines = 15 मात्रा!)
    if (!res.isExactVerified && !res.isDominantMatch && res.prosodySystem !== "varnik_mukt" && res.prosodySystem !== "varnik_vritt") {
      var dom = detectDominantMatrik46(res.lineAnalyses);
      if (dom) {
        res.isExactVerified = (dom.offTips.length === 0);
        res.isDominantMatch = true;
        res.detectedChhand = dom.name;
        res.chhandModeLabel = "मापनी-मुक्त सम मात्रिक छंद (प्रमुख लय-सत्यापित)";
        res.maapniFormula = dom.formula;
        res.prosodySystem = "matrik_mukt";
        res.prosodySystemBadge = "📐 प्रणाली 2: मापनी-मुक्त मात्रिक व्यवस्था — केवल मात्रा-संख्या, यति एवं चरणांत";
        res.diagnostics.matrik = dom.offTips;
        res.diagnostics.maapni = [];
      }
    }

    // For 16-matra songs (like हिमालय) where all lines are 16 matra and endings have 121 (ललाट/विराट/कपाट),
    // treat as पदपादाकुलक / 16-मात्रा गीत-लय rather than flagging Chaupai जगण errors unless user specifically targeted चौपाई!
    if (tgt === "auto" && res.lineAnalyses.length >= 6 && res.lineAnalyses.every(function(la) { return la.total === 16; })) {
      var has121End = res.lineAnalyses.some(function(la) { return la.rawSeq.slice(-3) === "121"; });
      if (has121End) {
        res.detectedChhand = "पदपादाकुलक / 16-मात्रा सम मात्रिक लय (16 मात्रा प्रति पंक्ति)";
        res.maapniFormula = "16 मात्रा प्रति पंक्ति (8+8 यति • गीत व छांदस काव्य हेतु पूर्णतः शुद्ध)";
        res.diagnostics.matrik = [];
      }
    }

    // Re-run Pronunciation-Aware DP on matched Maapni/Bahar lines so takti respects पटल=12, अनवरत=212!
    if ((res.prosodySystem === "matrik_maapni" || res.prosodySystem === "urdu_bahar") && res.lineAnalyses.length) {
      // If a target meter or matched pattern exists, recompute pronunciation path cleanly
      res.lineAnalyses.forEach(function(la) {
        la.pronFormatted = la.pronTokens.map(function(t) { return t.text + "(" + t.weight + ")"; }).join(" ");
      });
    }

    // Structural Vidha & Tukant Classification (distinguishes गीत vs ग़ज़ल vs गीतिका विधा vs छांदस कविता vs मुक्तक vs 4-चरण छंद!)
    var chKey = tgt !== "auto" ? tgt : "";
    var dc = res.detectedChhand || "";
    if (!chKey) {
      if (dc.indexOf("सोरठा") !== -1) chKey = "m_soratha";
      else if (dc.indexOf("कुण्डलिया") !== -1) chKey = "m_kundaliya";
      else if (dc.indexOf("छप्पय") !== -1) chKey = "m_chhappay";
      else if (dc.indexOf("दोहा") !== -1) chKey = "m_doha";
      else if (dc.indexOf("बरवै") !== -1) chKey = "m_barvai";
      else if (dc.indexOf("उल्लाला") !== -1) chKey = "m_ullala";
      else if (dc.indexOf("हाइकु") !== -1 || dc.indexOf("तांका") !== -1) chKey = "v_haiku";
    }

    var vt = classifyVidhaAndTukantV46(pre.lines, pre.stanzaLineIdxs, res.prosodySystem, chKey, explicitGenre, tgt);
    res.detectedVidha = vt.vidha;
    res.tukant = vt.tukant;
    res.diagnostics.tukant = vt.tukant.issues;
    res.diagnostics.totalIssues = res.diagnostics.matrik.length + res.diagnostics.maapni.length + res.diagnostics.varnik.length + res.diagnostics.tukant.length + res.diagnostics.vidha.length;

    // Recompute Strengths & Fair Craft Score
    var strengths = [];
    if (res.isExactVerified || res.isDominantMatch) {
      strengths.push("सटीक शास्त्रीय अनुशासन: रचना ‘" + res.detectedChhand + "’ के मानकों के अनुरूप है।");
    }
    if (res.detectedVidha.indexOf("गीत") === 0) {
      strengths.push("सशक्त गीत संरचना: मुखड़ा (टेक), अंतरे और पूरक पंक्तियों का टेक-लौटाव सुसंगठित है।");
    }
    if (res.tukant.isChecked && res.tukant.issues.length === 0) {
      strengths.push(res.tukant.isOptional ? "तुक-विधान: इस छंद/विधा में तुकांत वैकल्पिक है, शिल्प पूर्णतः शुद्ध है।" : ("शुद्ध तुकांत-विधान (" + res.tukant.scheme + "): पदांत व समांत दोषरहित हैं।"));
    }
    if (typeof detectPoemMood === "function" && pre.lines.length) {
      strengths.push("स्पष्ट भाव-संवेदना: रचना में ‘" + detectPoemMood(pre.lines.join("\n"), "") + "’ रस का प्रभावशाली निर्वाह है।");
    }
    res.strengths = strengths;

    var sc = res.isExactVerified ? 95 : (res.isDominantMatch ? 90 : 72);
    if (res.tukant.isChecked && res.tukant.issues.length === 0) sc = Math.min(100, sc + 5);
    sc -= (res.diagnostics.matrik.length * 4 + res.diagnostics.maapni.length * 6 + res.diagnostics.varnik.length * 6 + res.diagnostics.tukant.length * 4 + res.diagnostics.vidha.length * 4);
    res.score = Math.max(40, Math.min(100, sc));
    res.gradeLabel = res.score >= 92 ? "🏆 उत्कृष्ट • शुद्ध शास्त्रीय शिल्प" : (res.score >= 76 ? "✨ समर्थ शिल्प • सूक्ष्म सुधार संभव" : "📘 अभ्यास योग्य • शिल्प सुधार अपेक्षित");

    return res;
  };

  window.buildPoemAnalysisHTML = function(rawText, explicitGenre, explicitTarget, metaHints) {
    var res = window.analyzeFullPoemOrText(rawText, explicitGenre, explicitTarget, metaHints);
    var d = res.diagnostics;
    var isVarnikSys = (res.prosodySystem === "varnik_mukt" || res.prosodySystem === "varnik_vritt");

    var excludedBanner = (res.excludedMeta && res.excludedMeta.length)
      ? ("<div style=\"margin-bottom:9px; padding:8px 11px; border-radius:11px; background:var(--gold-soft); border:1px dashed var(--gold); font-size:12px; line-height:1.55;\">" +
          "ℹ️ <strong>मात्रा/वर्ण गणना से स्वतः पृथक की गई पंक्तियाँ (" + res.excludedMeta.length + "):</strong> " +
          res.excludedMeta.map(function(m) { return "“" + esc(m.line) + "” (" + esc(m.reason) + ")"; }).join(" • ") +
        "</div>")
      : "";

    var systemPill = "<div style=\"margin-bottom:9px; padding:7px 11px; border-radius:11px; background:var(--bg); border:1.5px solid var(--gold); font-size:12px; font-weight:700; color:var(--primary);\">" + esc(res.prosodySystemBadge) + "</div>";

    var scoreBanner =
      "<div class=\"kc-score-banner\">" +
        "<div style=\"display:flex; align-items:center; gap:11px; min-width:0; flex:1;\">" +
          "<div class=\"kc-score-ring\">" + res.score + "%</div>" +
          "<div style=\"min-width:0;\">" +
            "<div style=\"font-size:11.5px; color:#FCE49C; font-weight:700;\">शिल्प मूल्यांकन स्तर</div>" +
            "<div class=\"font-royal\" style=\"font-size:18px; color:#FFE9A6; line-height:1.25;\">" + esc(res.gradeLabel) + "</div>" +
            "<div style=\"font-size:11.5px; color:rgba(255,249,236,0.9); margin-top:2px;\">" + res.lineAnalyses.length + " काव्य पंक्तियाँ • " + esc(res.primaryMetricText) + " • " + (d.totalIssues ? (d.totalIssues + " सुधार बिंदु") : "शून्य दोष") + "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    var idCardHtml =
      "<div class=\"kc-chhand-grid\" style=\"margin-top:4px;\">" +
        "<div class=\"kc-chhand-stat\">" +
          "<div class=\"kc-chhand-stat-lbl\">📐 छंद / बह्र (शिल्प व मापन)</div>" +
          "<strong style=\"font-size:15px; color:var(--primary);\">" + esc(res.detectedChhand) + "</strong>" +
          (res.detectedUrduBahar ? ("<div style=\"margin-top:3px; font-size:12px; font-weight:700; color:var(--gold);\">🕌 समतुल्य: " + esc(res.detectedUrduBahar) + "</div>") : "") +
          "<div style=\"margin-top:4px;\"><span class=\"mini-badge\">" + esc(res.chhandModeLabel) + "</span></div>" +
          (res.maapniFormula ? ("<div style=\"margin-top:5px;\"><span class=\"kc-maapni-code\">" + esc(res.maapniFormula) + "</span></div>") : "") +
        "</div>" +
        "<div class=\"kc-chhand-stat\">" +
          "<div class=\"kc-chhand-stat-lbl\">🎭 काव्य विधा (छंद से भिन्न)</div>" +
          "<strong style=\"font-size:15px; color:var(--primary);\">" + esc(res.detectedVidha) + "</strong>" +
          "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:4px; line-height:1.55;\">गीत, ग़ज़ल, गीतिका विधा, छांदस कविता, मुक्तक व छंद के शिल्प व तुकांत नियम पृथक हैं।</div>" +
        "</div>" +
      "</div>";

    var strengthsHtml = res.strengths.length
      ? ("<div class=\"kc-strengths-card\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:#15803D;\">🌟 रचना की प्रमुख विशेषताएँ (खूबियाँ)</span><span class=\"mini-badge\">" + res.strengths.length + " गुण</span></div>" +
          "<ul>" + res.strengths.map(function(s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
        "</div>")
      : "";

    var qChips = (res.tukant.qafiyas || []).map(function(q) {
      return "<span class=\"mini-badge\">पं." + q.lineNo + ": " + esc(q.word || "—") + "</span>";
    }).join("");
    var tukantCardHtml =
      "<div class=\"kc-diag-section " + (res.tukant.issues.length ? "has-err" : "all-ok") + "\">" +
        "<div class=\"kc-diag-title\"><span>🔗 विधा/छंद-अनुकूल तुकांत विश्लेषण</span><span class=\"mini-badge\">" + (res.tukant.issues.length ? (res.tukant.issues.length + " सुझाव") : (res.tukant.isChecked ? "✓ शुद्ध" : "1 पंक्ति")) + "</span></div>" +
        "<div style=\"font-size:12.5px; margin-top:5px; line-height:1.6;\">" +
          "<div><strong>लागू तुक-विधान:</strong> " + esc(res.tukant.scheme) + "</div>" +
          "<div><strong>पदांत / रदीफ़ / टेक:</strong> <span style=\"color:var(--primary); font-weight:700;\">" + esc(res.tukant.radeef) + "</span></div>" +
          (qChips ? ("<div class=\"kc-tukant-pills\"><strong>समांत / क़ाफ़िया:</strong> " + qChips + "</div>") : "") +
        "</div>" +
      "</div>";

    var suggestionGroups = [
      { label: "🔤 वर्णिक (वर्ण-संख्या / गण) सुधार", list: d.varnik },
      { label: "📐 मात्रिक व यति सुधार", list: d.matrik },
      { label: "🎯 मापनी / बह्र सुधार", list: d.maapni },
      { label: "🔗 तुकांत (पदांत व समांत) दोष व सुधार", list: d.tukant },
      { label: "🎭 विधा संरचना व नियम सुझाव", list: d.vidha }
    ].filter(function(g) { return g.list && g.list.length > 0; });

    var diagHtml = suggestionGroups.length > 0
      ? ("<div class=\"kc-diag-section has-err\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:#B45309;\">🛠️ कमियाँ एवं सटीक सुधार-मार्ग (" + d.totalIssues + " बिंदु)</span></div>" +
          suggestionGroups.map(function(g) {
            return "<div style=\"margin-top:8px;\"><strong style=\"font-size:12.5px; color:var(--primary);\">" + esc(g.label) + ":</strong>" +
              "<ul class=\"kc-issue-list\">" + g.list.map(function(msg) { return "<li>" + esc(msg) + "</li>"; }).join("") + "</ul></div>";
          }).join("") +
        "</div>")
      : ((res.isExactVerified || res.isDominantMatch) ? "<div class=\"kc-ok-banner\">✅ बधाई! इस रचना में छंद/बह्र, " + (isVarnikSys ? "वर्ण-विधान" : "उच्चारण-मात्रा विधान") + " और तुकांत की कोई कमी नहीं पाई गई।</div>" : "");

    // Line-by-Line Detail: uses ORTHOGRAPHIC tokens for Varnik, and PRONUNCIATION tokens (पटल=प+टल=12, अनवरत=अन+व+रत=212) for Matrik/Maapni/Urdu!
    var linesDetailHtml = res.lineAnalyses.map(function(la, i) {
      var charanStr = (!isVarnikSys && la.charans.length > 1) ? (" (" + la.charans.map(function(c) { return c.total; }).join(" + ") + ")") : "";
      var badgeTxt = (res.prosodySystem === "varnik_mukt")
        ? (la.orthoCount + " वर्ण (मुक्त वर्णिक)")
        : (res.prosodySystem === "varnik_vritt")
          ? (la.orthoCount + " वर्ण (वर्णवृत्त)")
          : (la.total + " मात्रा" + charanStr + " • " + la.orthoCount + " वर्ण");

      var displayTokens = isVarnikSys ? (la.orthoTokens || la.tokens) : (la.pronTokens || la.tokens);
      var chips = displayTokens.map(function(sy, idx) {
        var topMark = (res.prosodySystem === "varnik_mukt")
          ? String(idx + 1)
          : (res.prosodySystem === "varnik_vritt" ? (sy.weight >= 2 ? "गा" : "ल") : (sy.weight >= 2 ? "२" : "१"));
        return "<span class=\"syl-chip\"><span class=\"syl-wt " + (sy.weight >= 2 && res.prosodySystem !== "varnik_mukt" ? "guru" : "") + "\">" + topMark + "</span><span class=\"syl-ch\">" + esc(sy.text) + "</span></span>";
      }).join("");

      var extraLineInfo = "";
      if (res.prosodySystem === "varnik_vritt" && la.vInfo && la.vInfo.ganaStr) {
        extraLineInfo = "<div style=\"font-size:12px; color:var(--primary); margin-top:4px; padding:5px 8px; border-radius:8px; background:var(--gold-soft);\">🔤 <strong>वर्णिक गण-क्रम:</strong> " + esc(la.vInfo.ganaStr) + "</div>";
      } else if (!isVarnikSys) {
        extraLineInfo = "<div style=\"font-size:11.5px; color:var(--text-muted); margin-top:4px;\">🗣️ <strong>उच्चारण-आधारित लघु-गुरु क्रम:</strong> <span class=\"kc-maapni-code\">" + esc((la.pronSeq || la.rawSeq).replace(/(.{4})/g, "$1 ").trim()) + "</span></div>";
      }

      return "<div class=\"kc-line-diag-item\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;\">" +
          "<strong style=\"font-size:13px; color:var(--primary);\">पंक्ति " + (i + 1) + ": " + esc(la.line) + "</strong>" +
          "<span class=\"mini-badge\">" + esc(badgeTxt) + "</span>" +
        "</div>" +
        (chips ? ("<div class=\"syllable-wrap\">" + chips + "</div>") : "") +
        extraLineInfo +
      "</div>";
    }).join("");

    return "<div class=\"kc-chhand-report-box\">" +
      excludedBanner +
      systemPill +
      scoreBanner +
      idCardHtml +
      strengthsHtml +
      tukantCardHtml +
      diagHtml +
      "<details class=\"kc-details-box\">" +
        "<summary>🔍 पंक्ति-वार " + (isVarnikSys ? "वर्ण व गण" : "उच्चारण-आधारित लघु-गुरु, मात्रा व तक़्तीअ") + " विस्तार देखें / छिपाएँ (" + res.lineAnalyses.length + " पंक्तियाँ) ▾</summary>" +
        "<div class=\"kc-details-inner\">" + linesDetailHtml + "</div>" +
      "</details>" +
    "</div>";
  };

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

  var _prevPreviewSubV46 = window.previewPendingSubmission;
  if (typeof _prevPreviewSubV46 === "function") {
    window.previewPendingSubmission = function(kind, id) {
      _prevPreviewSubV46(kind, id);
      if (kind !== "poem") return;
      var item = (state.pendingPoems || []).find(function(x) { return x.id === id; });
      var body = document.getElementById("admin-preview-body");
      var wrap = body ? body.querySelector("#kc-admin-craft-diag") : null;
      if (item && wrap) {
        wrap.innerHTML = window.buildPoemAnalysisHTML(item.content || "", item.genre || "", "auto", { title: item.title || "", poet: item.poet || "" });
      }
    };
  }

  /* ---------------- 7. FIX GANAKA UI CACHE BUG (SCREENSHOT 6: REMOVE OLD STRAY VARNIK DROPDOWN!) ---------------- */
  var _v44RenderMatraPane = window.renderMatraPane;
  window.renderMatraPane = function() {
    var box = document.getElementById("manch-matra");
    if (box && chhandHubTab === "ganak" && !document.getElementById("kc-ganak-v46-box")) {
      box.innerHTML = ""; // force clean re-render of v12.44+ Ganaka form without legacy Varnik dropdown!
    }
    _v44RenderMatraPane();
    if (box && chhandHubTab === "ganak") {
      var fb = box.querySelector(".form-box");
      if (fb && !fb.id) fb.id = "kc-ganak-v46-box";
    }
  };

  if (typeof updateMatraResultsOnly === "function") updateMatraResultsOnly();
})();

/* ============================================================================
   KAVYA CHAUPAL v12.48 —
   1. 24 मापनी-मुक्त मात्रिक छंद (आचार्य ओम नीरव • भाग-2) + चौपाई-आधारित 12 छंद सूत्र
   2. हरिगीतिका केवल मापनी-युक्त में • सरसी (27) व सार (28) पूर्णतः पृथक
   3. एडमिन हेतु लाइव छंद/बह्र एडिट व नया छंद जोड़ने की व्यवस्था (स्वतः पूरे सिस्टम में अपडेट!)
   ============================================================================ */
(function() {
  var CUSTOM_CHHANDS_LS_KEY = "kavya_chaupal_custom_chhands_v1";

  /* ---------------- 1. 24 MAAPNI-MUKT MATRIK CHHANDS (आचार्य ओम नीरव • भाग-2) ---------------- */
  var MAAPNI_MUKT_24 = [
    {
      id: "m_hakali", name: "हाकलि / मानव छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)", sub: "सम मात्रिक • 14 मात्रा • 4+4+4+2",
      maapniType: "maapni_mukt", muktMatra: 14, muktYati: 0, muktEnd: "",
      def: "इसके प्रत्येक चरण में 14 मात्राएँ होती हैं, तीन चौकल के बाद एक द्विकल (4+4+4+2) होता है। यदि तीन चौकल अनिवार्य न हों तो यही छंद ‘मानव’ कहलाता है। केवल-गुरु (22 22 22 2) मनगढ़ंत मापनी अमान्य होने से यह मापनीमुक्त वर्ग में है।",
      rule: "• 14 मात्रा प्रति चरण (4+4+4+2)\n• कुल 4 चरण, क्रमागत दो-दो चरण तुकांत।",
      workText: "बने बहुत हैं पूजालय,\nअब बनवाओ शौचालय।\nघर की लाज बचाना है,\nशौचालय बनवाना है।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["नेह दीप उर, ज्योति जगा,\nप्रेम भाव भर, गीत सुना।"]
    },
    {
      id: "m_chaupai_hindi", name: "चौपई / जयकरी छंद (मापनी-मुक्त सम मात्रिक • 15 मात्रा)", sub: "सम मात्रिक • 15 मात्रा • अंत २१ (गाल)",
      maapniType: "maapni_mukt", muktMatra: 15, muktYati: 0, muktEnd: "21",
      def: "चौपाई से 1 मात्रा कम (15 मात्रा प्रति चरण), अंत में 21 (गाल) अनिवार्य; कुल 4 चरण, क्रमागत दो-दो चरण तुकांत।",
      rule: "• 15 मात्रा प्रति चरण (चौपाई - 1)\n• चरणांत में २१ (गाल) अनिवार्य।",
      workText: "भोंपू लगा-लगा धनवान,\nफोड़ रहे जनता के कान।\nध्वनि-ताण्डव का अत्याचार,\nकैसा है यह धर्म-प्रचार।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["सुमिरि पवनसुत पावन नाम,\nअपने बस करि राखे राम।"]
    },
    {
      id: "m_chaupai", name: "चौपाई छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)", sub: "सम मात्रिक • 16 मात्रा • अंत २१ वर्जित",
      maapniType: "maapni_mukt", muktMatra: 16, muktYati: 0, muktEnd: "!21",
      def: "प्रत्येक चरण में 16 मात्राएँ, अंत में 21 (गाल) वर्जित; कुल 4 चरण, क्रमागत दो-दो चरण तुकांत। केवल-गुरु (22×4) मापनी अमान्य होने से यह मापनीमुक्त छंद है।",
      rule: "• 16 मात्रा प्रति चरण\n• अंत में २१ (जगण १२१ व तगण २२१) वर्जित।",
      workText: "बिनु पग चलै सुनै बिनु काना,\nकर बिनु करै करम विधि नाना।\nआनन रहित सकल रस भोगी,\nबिनु बानी बकता बड़ जोगी।",
      poet: "गोस्वामी तुलसीदास",
      moreEx: ["मंगल भवन अमंगल हारी,\nद्रवहु सुदसरथ अजिर बिहारी।"]
    },
    {
      id: "m_padpadakulak", name: "पदपादाकुलक (16) / राधेश्यामी / मत्तसवैया (32 मात्रा • मापनी-मुक्त)", sub: "सम मात्रिक • 16 मात्रा (द्विगुण 32 मात्रा)",
      maapniType: "maapni_mukt", muktMatra: 16, muktYati: 0, muktEnd: "",
      def: "पदपादाकुलक में 16 मात्रा प्रति चरण, आदि में द्विकल (2 या 11) अनिवार्य व त्रिकल वर्जित; पहले द्विकल के बाद यदि त्रिकल आए तो उसके बाद एक और त्रिकल आता है। राधेश्यामी या मत्तसवैया इसका द्विगुण (16+16 = 32 मात्रा) होता है।",
      rule: "• पदपादाकुलक: 16 मात्रा • आदि में द्विकल अनिवार्य\n• राधेश्यामी / मत्तसवैया: 32 मात्रा (16+16 यति) • क्रमागत 2-2 चरण तुकांत।",
      workText: "कविता में हो यदि भाव नहीं,\nपढ़ने में आता चाव नहीं।\nहो शिल्प भाव का सम्मेलन,\nतब काव्य बनेगा मनभावन।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["दो चरणों के जिस आसन पर, मैं शैशव में शी करता था,\nशी-शी के स्वर से संचालित, दो दृग मैं निरखा करता था।\nकरता विलम्ब देतीं झिड़की, ले-ले मेरे शैशवी नाम,\nतेरे उस युग-पद-आसन को, मन बार-बार करता प्रणाम।"]
    },
    {
      id: "m_shringar", name: "श्रृंगार छंद (उपजाति सहित • मापनी-मुक्त सम मात्रिक • 16 मात्रा)", sub: "सम मात्रिक • 16 मात्रा • आदि 3+2, अंत 2+3",
      maapniType: "maapni_mukt", muktMatra: 16, muktYati: 0, muktEnd: "21",
      def: "प्रत्येक चरण में 16 मात्राएँ, आदि में क्रमागत त्रिकल-द्विकल (3+2) और अंत में क्रमागत द्विकल-त्रिकल (2+3) आते हैं; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 16 मात्रा प्रति चरण\n• आदि में 3+2 तथा अंत में 2+3 का क्रम।",
      workText: "भागना लिख मनुजा के भाग्य,\nभागना क्या होता वैराग्य।\nदास तुलसी हों चाहे बुद्ध,\nआचरण है यह न्याय विरुद्ध।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_radhika", name: "राधिका छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", sub: "सम मात्रिक • 22 मात्रा • 13, 9 यति",
      maapniType: "maapni_mukt", muktMatra: 22, muktYati: 13, muktEnd: "",
      def: "प्रत्येक चरण में 22 मात्राएँ, 13 व 9 पर यति; यति से पहले और बाद में त्रिकल आता है; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 22 मात्रा (13 + 9 यति)\n• यति से पूर्व व पश्चात् त्रिकल अनिवार्य।",
      workText: "मन में रहता है काम, राम वाणी में,\nहै भारी मायाजाल, सभी प्राणी में।\nलम्पट कपटी वाचाल, पा रहे आदर,\nपुजता अधर्म है ओढ़, धर्म की चादर।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_kundal_udiyana", name: "कुण्डल / उड़ियाना छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", sub: "सम मात्रिक • 22 मात्रा • 12, 10 यति • अंत २२ / २",
      maapniType: "maapni_mukt", muktMatra: 22, muktYati: 12, muktEnd: "2",
      def: "प्रत्येक चरण में 22 मात्राएँ, 12 व 10 पर यति, यति से पहले व बाद में त्रिकल। अंत में 22 (गागा) हो तो कुण्डल, और यदि अंत में एक ही गुरु (2) हो तो उड़ियाना छंद कहलाता है।",
      rule: "• 22 मात्रा (12 + 10 यति)\n• अंत २२ = कुण्डल छंद • अंत २ (एक गुरु) = उड़ियाना छंद।",
      workText: "गहते जो अम्ब पाद, शब्द के पुजारी,\nरचते हैं चारु छंद, रसमय सुखकारी।\nदेती है माँ प्रसाद, मुक्त हस्त ऐसा,\nतुलसी रसखान सूर, पाये हैं जैसा।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["ठुमकि चलत रामचंद्र, बाजत पैंजनियाँ,\nधाय मातु गोद लेत, दशरथ की रनियाँ।\nतन-मन-धन वारि मंजु, बोलतीं बचनियाँ,\nकमल बदन बोल मधुर, मंद सी हँसनियाँ।"]
    },
    {
      id: "m_raas", name: "रास छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)", sub: "सम मात्रिक • 22 मात्रा • 8, 8, 6 यति • अंत ११२",
      maapniType: "maapni_mukt", muktMatra: 22, muktYati: 8, muktEnd: "112",
      def: "प्रत्येक चरण में 22 मात्राएँ (चौपाई + 6), 8, 8, 6 पर यति तथा चरणांत में 112 अनिवार्य; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 22 मात्रा (8 + 8 + 6 यति)\n• अंत में ११२ अनिवार्य।",
      workText: "व्यस्त रहे जो, मस्त रहे वह, सत्य यही,\nकुछ न करे जो, त्रस्त रहे वह, बात सही।\nजो न समय का, मूल्य समझता, मूर्ख बड़ा,\nसब जाते उस, पार मूर्ख इस, पार खड़ा।",
      poet: "मानक रास छंद उदाहरण",
      moreEx: []
    },
    {
      id: "m_nishchal", name: "निश्चल छंद (मापनी-मुक्त सम मात्रिक • 23 मात्रा)", sub: "सम मात्रिक • 23 मात्रा • 16, 7 यति • अंत २१",
      maapniType: "maapni_mukt", muktMatra: 23, muktYati: 16, muktEnd: "21",
      def: "प्रत्येक चरण में 23 मात्राएँ (चौपाई + 7), 16 व 7 पर यति, चरणांत में 21 (गाल) अनिवार्य; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 23 मात्रा (16 + 7 यति)\n• चरणांत में २१ (गाल) अनिवार्य।",
      workText: "बीमारी में चाहे जितना, सह लो क्लेश,\nपर रिश्ते-नाते में देना, मत सन्देश।\nआकर बतियायें, इठलायें, निस्संकोच,\nचैन लूट रोगी का, खायें, बोटी नोच।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_rola", name: "रोला छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)", sub: "सम मात्रिक • 24 मात्रा • 11, 13 यति",
      maapniType: "maapni_mukt", muktMatra: 24, muktYati: 11, muktEnd: "",
      def: "24 मात्रा, 11 व 13 पर यति; यति से पहले 21 (अपवादतः 122) और यति के बाद 12 या 21। पहले पद का कल-क्रम 4+4+3 या 3+3+2+3 तथा दूसरे पद का 3+2+4+4 या 3+2+3+3+2 होता है। विशेष: सोरठा (11,13) की लय रोला से भिन्न होती है।",
      rule: "• 24 मात्रा (11 + 13 यति)\n• प्रथम पद: 4+4+3 / 3+3+2+3 • द्वितीय पद: 3+2+4+4 / 3+2+3+3+2।",
      workText: "नागफनी की बाग़ बनी हो जब अँगनाई,\nघूमे लहू लुहान देश की ही तरुणाई।\nफिर पाँवों में डाल चले जो कविता पायल,\nबोलो मेरे मीत न हो कवि कैसे घायल।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["नीलाम्बर परिधान हरित पट पर सुन्दर है,\nसूर्य-चन्द्र युग मुकुट मेखला रत्नाकर है।"]
    },
    {
      id: "m_roopmala", name: "रूपमाला / मदन छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)", sub: "सम मात्रिक • 24 मात्रा • 14, 10 यति • आदि-अंत २१",
      maapniType: "maapni_mukt", muktMatra: 24, muktYati: 14, muktEnd: "21",
      def: "24 मात्रा, 14 व 10 पर यति, आदि और अंत दोनों में वाचिक भार 21 (गाल) अनिवार्य; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 24 मात्रा (14 + 10 यति)\n• आदि एवं अंत में २१ (गाल) अनिवार्य।",
      workText: "देह दलदल में फँसे हैं, साधना के पाँव,\nदूर काफी दूर लगता, साँवरे का गाँव।\nक्या उबारेंगे कि जिनके, दलदली आधार,\nइसलिए आओ चलें इस, धुंध के उसपार।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_muktamani", name: "मुक्तामणि छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)", sub: "सम मात्रिक • 25 मात्रा • 13, 12 यति • अंत २२",
      maapniType: "maapni_mukt", muktMatra: 25, muktYati: 13, muktEnd: "22",
      def: "25 मात्रा, 13 व 12 पर यति, यति से पहले वाचिक भार 12 (लगा) और चरणांत में 22 (गागा); दोहा के क्रमागत दो चरणों के अंत में 1 लघु बढ़ाने से मुक्तामणि का एक चरण बनता है।",
      rule: "• 25 मात्रा (13 + 12 यति)\n• यति से पहले १२ तथा चरणांत में २२ (गागा)।",
      workText: "विनयशील संवाद में, भीतर बड़ा घमण्डी,\nआज आदमी हो गया, बहुत बड़ा पाखण्डी।\nमेरा क्या सब आपका, बोले जैसे त्यागी,\nदहके ईर्ष्या द्वेष में, बने बड़ा बैरागी।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_gaganangana", name: "गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)", sub: "सम मात्रिक • 25 मात्रा • 16, 9 यति • अंत २१२",
      maapniType: "maapni_mukt", muktMatra: 25, muktYati: 16, muktEnd: "212",
      def: "25 मात्रा (चौपाई + 9), 16 व 9 पर यति, चरणांत में 212 (गालगा) अनिवार्य; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 25 मात्रा (16 + 9 यति)\n• चरणांत में २१२ (गालगा) अनिवार्य।",
      workText: "कब आओगी फिर, आँगन की, तुलसी बूझती।\nकिस-किस को कैसे समझाऊँ, युक्ति न सूझती॥\nअम्बर की बाहों में बदरी, प्रिय तुम क्यों नहीं।\nभारी है जीवन की गठरी, प्रिय तुम क्यों नहीं॥",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_vishnupad", name: "विष्णुपद छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)", sub: "सम मात्रिक • 26 मात्रा • 16, 10 यति • अंत २ (गा)",
      maapniType: "maapni_mukt", muktMatra: 26, muktYati: 16, muktEnd: "2",
      def: "26 मात्रा (चौपाई + 10), 16 व 10 पर यति, अंत में वाचिक भार 2 (गा); कुल 4 चरण, 2-2 चरण तुकांत। (गीतिका छंद 14+12 मापनीयुक्त से भिन्न।)",
      rule: "• 26 मात्रा (16 + 10 यति)\n• चरणांत में वाचिक भार २ (गा)।",
      workText: "अपने से नीचे की सेवा, तीर-पड़ोस बुरा,\nपत्नी क्रोधमुखी यों बोले, ज्यों हर शब्द छुरा।\nबेटा फिरे निठल्लू बेटी, खोये लाज फिरे,\nजले आग बिन वह घरवाला, घर पर गाज गिरे।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_shankar", name: "शंकर छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)", sub: "सम मात्रिक • 26 मात्रा • 16, 10 यति • अंत २१ (गाल)",
      maapniType: "maapni_mukt", muktMatra: 26, muktYati: 16, muktEnd: "21",
      def: "26 मात्रा (चौपाई + 10), 16 व 10 पर यति, चरणांत में 21 (गाल) अनिवार्य; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 26 मात्रा (16 + 10 यति)\n• चरणांत में २१ (गाल) अनिवार्य।",
      workText: "सुरभित फूलों से सम्मोहित, बावरे मत भूल।\nइन फूलों के बीच छिपे हैं, घाव करते शूल॥\nस्निग्ध छुअन या क्रूर चुभन हो, सभी से रख प्रीत।\nआँसू पीकर मुस्काता चल, यही जग की रीत।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_sarsi", name: "सरसी / कबीर / सुमंदर छंद (मापनी-मुक्त सम मात्रिक • 27 मात्रा)", sub: "सम मात्रिक • 27 मात्रा • 16, 11 यति • अंत २१ अनिवार्य",
      maapniType: "maapni_mukt", muktMatra: 27, muktYati: 16, muktEnd: "21",
      def: "27 मात्रा (चौपाई का एक चरण + दोहा का सम चरण = 16+11), 16 व 11 पर यति तथा चरणांत में 21 अनिवार्य। ध्यान दें: सरसी (27 मात्रा) और सार (28 मात्रा) दो अलग छंद हैं।",
      rule: "• 27 मात्रा (16 + 11 यति • चौपाई + 11)\n• चरणांत में २१ अनिवार्य • 2-2 चरण तुकांत।",
      workText: "पहले लय से गान हुआ फिर, बना गान ही छंद,\nगति-यति-लय में छंद प्रवाहित, देता उर आनंद।\nजिसके उर लय-ताल बसी हो, गाये भर-भर तान,\nउसको कोई क्या समझाये, पिंगल छंद विधान।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_saar", name: "सार छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा)", sub: "सम मात्रिक • 28 मात्रा • 16, 12 यति • अंत २२ (गागा)",
      maapniType: "maapni_mukt", muktMatra: 28, muktYati: 16, muktEnd: "22",
      def: "28 मात्रा (चौपाई + 12), 16 व 12 पर यति, अंत में वाचिक भार 22 (गागा); कुल 4 चरण, 2-2 चरण तुकांत। केवल-गुरु (22×4, 22×3) मापनी अमान्य होने से यह मापनीमुक्त छंद है तथा सरसी (27 मात्रा) व हरिगीतिका (मापनीयुक्त 28 मात्रा) से भिन्न है।",
      rule: "• 28 मात्रा (16 + 12 यति • चौपाई + 12)\n• चरणांत में २२ (गागा) अनिवार्य।",
      workText: "कितना सुन्दर कितना भोला, था वह बचपन न्यारा।\nपल में हँसना पल में रोना, लगता कितना प्यारा।\nअब जाने क्या हुआ हँसी के, भीतर रो लेते हैं।\nरोते-रोते भीतर-भीतर, बाहर हँस देते हैं।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_kukubh_lavani", name: "लावणी / कुकुभ / ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा)", sub: "सम मात्रिक • 30 मात्रा • 16, 14 यति • अंत २२२ / २२ / मुक्त",
      maapniType: "maapni_mukt", muktMatra: 30, muktYati: 16, muktEnd: "",
      def: "30 मात्रा (चौपाई + 14), 16 व 14 पर यति; चरणांत में वर्णिक भार 222 होने पर ‘ताटंक’, 22 होने पर ‘कुकुभ’ और कोई प्रतिबंध न होने पर ‘लावणी’ छंद कहलाता है।",
      rule: "• 30 मात्रा (16 + 14 यति)\n• अंत २२२ = ताटंक • अंत २२ = कुकुभ • अंत स्वैच्छिक = लावणी।",
      workText: "तिनके-तिनके बीन-बीन जब, पर्ण कुटी बन पायेगी,\nतो छल से कोई सूर्पणखा, आग लगाने आयेगी।\nकाम अनल चन्दन करने का, संयम बल रखना होगा,\nसीता सी वामा चाहो तो, राम तुम्हें बनना होगा।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_veer_aalha", name: "बीर / आल्ह छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा)", sub: "सम मात्रिक • 31 मात्रा • 16, 15 यति • अंत २१ (गाल)",
      maapniType: "maapni_mukt", muktMatra: 31, muktYati: 16, muktEnd: "21",
      def: "31 मात्रा (चौपाई + 15), 16 व 15 पर यति, चरणांत में वाचिक भार 21 (गाल) अनिवार्य; कुल 4 चरण, 2-2 चरण तुकांत।",
      rule: "• 31 मात्रा (16 + 15 यति)\n• चरणांत में २१ (गाल) अनिवार्य।",
      workText: "विनयशीलता बहुत दिखाते, लेकिन मन में भरा घमण्ड,\nतनिक चोट जो लगे अहम् को, पल में हो जाते उद्दण्ड।\nगुरुवर कहकर टाँग खींचते, देखे कितने ही वाचाल,\nइसीलिये अब नया मंत्र यह, नेकी कर सीवर में डाल।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["बारह बरिस कुकरिया जीयै, औ तेरह लौ जियै सियार।\nबरिस अठारह क्षत्री जीयै, आगे जीवन को धिक्कार॥"]
    },
    {
      id: "m_tribhangi", name: "त्रिभंगी छंद (मापनी-मुक्त सम मात्रिक • 32 मात्रा)", sub: "सम मात्रिक • 32 मात्रा • 10, 8, 8, 6 यति • अंत २ (गा)",
      maapniType: "maapni_mukt", muktMatra: 32, muktYati: 10, muktEnd: "2",
      def: "32 मात्रा, 10, 8, 8, 6 पर यति, चरणांत में 2 (गा); कुल 4 चरण, 2-2 चरण तुकांत। पहली दो या तीन यतियों पर आंतरिक तुकांत से छंद का लालित्य बढ़ जाता है।",
      rule: "• 32 मात्रा (10 + 8 + 8 + 6 यति)\n• चरणांत में २ (गा) • आंतरिक तुकांत अत्यंत सुंदर।",
      workText: "तम से उर डर-डर, खोज न दिनकर, खोज न चिर पथ, ओ राही,\nरच दे नव दिनकर, नव किरणें भर, बना डगर नव, मन चाही।\nसद्भाव भरा मन, ओज भरा तन, फिर काहे को, डरे भला,\nचल-चल अकला चल, चल अकला चल, चल अकला चल, चल अकला।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    },
    {
      id: "m_doha", name: "दोहा छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 13, 11, 13, 11)", sub: "अर्द्धसम मात्रिक • 13+11 = 24 मात्रा • सम अंत २१",
      maapniType: "maapni_mukt", muktMatra: 24, muktYati: 13, muktEnd: "21",
      def: "13, 11, 13, 11 मात्रा के 4 चरण; विषम चरणांत 12 (अपवादतः 122), सम चरणांत 21 अनिवार्य; विषम चरण के प्रारंभ में 121 का स्वतंत्र शब्द वर्जित। विषम कल: 4+4+3+2 या 3+3+2+3+2; सम कल: 4+4+3 या 3+3+2+3। दोहे को 2 या 4 पंक्तियों में लिखा जा सकता है।",
      rule: "• 13 + 11 मात्रा • सम चरण (2 व 4) तुकांत, विषम अतुकांत\n• विषम चरणांत 12/21, सम चरणांत २१ अनिवार्य।",
      workText: "बड़ा हुआ तो क्या हुआ, जैसे पेड़ खजूर।\nपंथी को छाया नहीं, फल लागे अति दूर॥",
      poet: "संत कबीरदास",
      moreEx: ["रहिमन पानी राखिए, बिन पानी सब सून।\nपानी गए न ऊबरै, मोती मानुस चून॥"]
    },
    {
      id: "m_soratha", name: "सोरठा छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 11, 13, 11, 13)", sub: "अर्द्धसम मात्रिक • 11+13 = 24 मात्रा • विषम चरण तुकांत",
      maapniType: "maapni_mukt", muktMatra: 24, muktYati: 11, muktEnd: "",
      def: "दोहा के विषम व सम चरणों को परस्पर बदल देने से सोरठा बनता है—11, 13, 11, 13 मात्रा; विषम चरण (1 व 3) तुकांत व अंत 21 अनिवार्य, सम चरण अतुकांत व अंत 12।",
      rule: "• 11 + 13 मात्रा • विषम चरण (1 व 3) तुकांत\n• विषम चरणांत २१ अनिवार्य; सम चरण के आरंभ में १२१ का स्वतंत्र शब्द वर्जित।",
      workText: "चरण बदल दें आप,\nदोहा में यदि सम-विषम,\nबदलें और न माप,\nबने सोरठा छंद प्रिय।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["जो सुमिरत सिधि होइ, गननायक करिवर बदन।\nकरउ अनुग्रह सोइ, बुद्धि रासि सुभ गुन सदन॥"]
    },
    {
      id: "m_kundaliya", name: "कुण्डलिया छंद (मापनी-मुक्त विषम मात्रिक • 6 चरण • दोहा + रोला)", sub: "विषम मात्रिक • 6 चरण • पुनरावृत्ति एवं पुनरागमन अनिवार्य",
      maapniType: "maapni_mukt", muktMatra: 24, muktYati: 13, muktEnd: "22",
      def: "दोहा (प्रथम 2 दल: 13+11) और रोला (अंतिम 4 चरण: 11+13) के मेल से कुण्डलिया बनता है। दोहे के चौथे चरण से रोले का प्रारंभ (सार्थक पुनरावृत्ति) और प्रारंभिक शब्द से ही छंद का समापन (पुनरागमन) अनिवार्य है।",
      rule: "• कुण्डलिया = दोहा + रोला (6 चरण)\n• आदि व अंत का शब्द समान (वाचिक भार २२ से आरंभ श्रेष्ठ)\n• क्रमागत दो-दो चरण तुकांत।",
      workText: "माता कभी न माँगती, आँचल का प्रतिकार,\nजननी करती पुत्र से, आँचल का व्यापार।\nआँचल का व्यापार, चिता तक करती रहती,\nगर्भ-दूध का क़र्ज़, चुकाने को नित कहती।\nकरे सुता से नेह, बहू से धन का नाता,\nजो ले माँग दहेज़, नहीं वह माता माता।",
      poet: "आचार्य ओम नीरव",
      moreEx: ["लाठी में गुण बहुत हैं, सदा राखिए संग।\nगहरि नदी नारा जहाँ, तहाँ बचावै अंग॥"]
    },
    {
      id: "m_kundalini", name: "कुण्डलिनी छंद (मापनी-मुक्त विषम मात्रिक • 4 चरण • दोहा + अर्धरोला)", sub: "विषम मात्रिक • 4 चरण • आचार्य ओम नीरव सृजित लौकिक छंद",
      maapniType: "maapni_mukt", muktMatra: 24, muktYati: 13, muktEnd: "22",
      def: "दोहा (प्रथम 2 दल: 13+11) और अर्धरोला (अंतिम 2 चरण: 11+13) के मेल से 4 चरणों का कुण्डलिनी छंद बनता है। दोहे के चौथे चरण से अर्धरोला का प्रारंभ (पुनरावृत्ति) अनिवार्य है; प्रारंभिक शब्द से समापन (पुनरागमन) ऐच्छिक है। यह कुण्डलिया का व्यावहारिक सरलीकरण है।",
      rule: "• कुण्डलिनी = दोहा + अर्धरोला (4 चरण)\n• दोहे के चौथे चरण की अर्धरोला के आरंभ में सार्थक पुनरावृत्ति\n• पुनरागमन ऐच्छिक • क्रमागत 2-2 चरण तुकांत।",
      workText: "जननी जनने से हुई, माँ ममता से मान,\nजननी को ही माँ समझ, भूल न कर नादान।\nभूल न कर नादान, देख जननी की करनी,\nकरनी से माँ बने, नहीं तो जननी जननी।",
      poet: "आचार्य ओम नीरव",
      moreEx: []
    }
  ];

  // Merge all 24 Maapni-Mukt chhands into window.MATRIK_CHHAND_DATA and remove conflated/duplicate legacy items!
  if (Array.isArray(window.MATRIK_CHHAND_DATA)) {
    window.MATRIK_CHHAND_DATA = window.MATRIK_CHHAND_DATA.filter(function(item) {
      return item.id !== "m_sargitika" && item.id !== "m_manav" && item.id !== "m_tatank";
    });
    MAAPNI_MUKT_24.forEach(function(def) {
      var idx = window.MATRIK_CHHAND_DATA.findIndex(function(x) { return x.id === def.id; });
      if (idx >= 0) {
        window.MATRIK_CHHAND_DATA[idx] = Object.assign({}, window.MATRIK_CHHAND_DATA[idx], def);
      } else {
        window.MATRIK_CHHAND_DATA.push(Object.assign({}, def));
      }
    });
    // Guarantee हरिगीतिका is NEVER in maapni_mukt!
    window.MATRIK_CHHAND_DATA.forEach(function(item) {
      if (item.id === "m_harigitika" || item.id === "m_shrigitika" || item.id === "m_vachik_munishekhar") {
        item.maapniType = "maapni_yukt";
      }
    });
  }

  /* ---------------- 2. LIVE ADMIN CUSTOM CHHANDS STORE (LOCAL + FIRESTORE) ---------------- */
  window.KC_CUSTOM_MUKT_RULES = [];
  if (!Array.isArray(state.customChhands)) {
    state.customChhands = safeParseJson(window.kcSafeGetLS(CUSTOM_CHHANDS_LS_KEY, "[]"), []);
  }

  function saveCustomChhandsLocal() {
    try { localStorage.setItem(CUSTOM_CHHANDS_LS_KEY, JSON.stringify(state.customChhands || [])); } catch (e) {}
  }

  function formatPatternDisplayHindi(pat) {
    var map = { "1": "१", "2": "२" };
    var p = String(pat || "").replace(/[^12]/g, "");
    var out = "";
    for (var i = 0; i < p.length; i++) {
      if (i > 0 && i % 4 === 0) out += "  ";
      out += map[p[i]] || p[i];
    }
    return out;
  }

  function calcPatternMatra(pat) {
    var s = 0;
    String(pat || "").replace(/[^12]/g, "").split("").forEach(function(c) { s += parseInt(c, 10); });
    return s;
  }

  function calcGroupsFromPattern(pat, yatiStr) {
    var p = String(pat || "").replace(/[^12]/g, "");
    if (!p) return [];
    var gr = [];
    for (var i = 0; i < p.length; i += 4) gr.push(Math.min(4, p.length - i));
    return gr;
  }

  /* ---- Hindi/ASCII Universal Prosody Normalizers (१/२, ल/गा, ।/S, ०-९) ---- */
  function kcToAsciiDigits(str) {
    var dMap = { "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9" };
    return String(str || "").replace(/[०-९]/g, function(ch) { return dMap[ch] || ch; });
  }
  function kcNormalizePattern12(raw) {
    var s = kcToAsciiDigits(raw || "").trim();
    if (!s) return "";
    // Convert Hindi/Sanskrit prosody symbols (गा/गु/ग/S/ऽ -> 2, ल/।/|/I -> 1)
    s = s.replace(/गा|गु/g, "2").replace(/ग|S|ऽ/g, "2").replace(/ल|।|\||I/g, "1");
    return s.replace(/[^12]/g, "");
  }
  function kcParseYatiList(raw) {
    var s = kcToAsciiDigits(raw || "").trim();
    if (!s) return [];
    return s.split(/[,+\-\/\s]+/).map(function(x) { return parseInt(x, 10); }).filter(function(n) { return !isNaN(n) && n > 0; });
  }
  function kcNormalizeEndRule(raw) {
    var s = kcToAsciiDigits(raw || "").trim();
    if (!s) return "";
    // Normalize common Gana names if typed
    s = s.replace(/जगण/g, "121").replace(/तगण/g, "221").replace(/मगण/g, "222").replace(/नगण/g, "111")
         .replace(/रगण/g, "212").replace(/सगण/g, "112").replace(/भगण/g, "211").replace(/यगण/g, "122");
    var parts = s.split(/(?:,|\/|\s+या\s+|\s+अथवा\s+|\s+व\s+|\bor\b)/i).map(function(p) {
      var t = p.trim();
      if (!t) return "";
      var neg = (t.charAt(0) === "!" || /वर्जित|निषिद्ध|नहीं/.test(t));
      var noBang = t.replace(/!/g, "");
      // If explicit digits 1/2 exist inside e.g. "गाल (21)", prefer the explicit 1/2 sequence to avoid doubling!
      var explicitDigits = noBang.replace(/[^12]/g, "");
      var core = explicitDigits ? explicitDigits : kcNormalizePattern12(noBang);
      if (!core) return "";
      return (neg ? "!" : "") + core;
    }).filter(Boolean);
    return parts.join(",");
  }
  window.kcToAsciiDigits = kcToAsciiDigits;
  window.kcNormalizePattern12 = kcNormalizePattern12;
  window.kcParseYatiList = kcParseYatiList;
  window.kcNormalizeEndRule = kcNormalizeEndRule;

  window.KC_CUSTOM_VARNIK_MUKT_RULES = [];

  window.syncCustomChhandsIntoEngine = function() {
    var list = Array.isArray(state.customChhands) ? state.customChhands : [];
    window.KC_CUSTOM_MUKT_RULES = [];
    window.KC_CUSTOM_VARNIK_MUKT_RULES = [];

    list.forEach(function(ch) {
      if (!ch || !ch.id || ch.deleted) return;
      var cat = ch.category || "maapni_mukt";
      var subType = String(ch.subType || "").trim();
      var cleanPat = kcNormalizePattern12(ch.pattern || "");
      var yatiList = kcParseYatiList(ch.yati || "");
      var yatiSum = yatiList.reduce(function(a, b) { return a + b; }, 0);
      var yatiFirst = yatiList.length ? yatiList[0] : 0;
      var normEnd = kcNormalizeEndRule(ch.endRule || "");

      // Auto-derive pattern from verified example first line if pattern was left empty for Maapni-Yukt / Urdu Bahar / Varnavritta!
      if (!cleanPat && ch.example && (cat === "maapni_yukt" || cat === "urdu_bahar" || (cat === "varnik" && subType !== "मुक्त वर्णिक" && !yatiList.length && !ch.varnaCount))) {
        var firstExLine = String(ch.example || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean)[0] || "";
        if (firstExLine && typeof window.analyzeHindiLineOrthographic === "function") {
          var exAn = (cat === "urdu_bahar" && typeof window.analyzeHindiLinePronunciation === "function")
            ? window.analyzeHindiLinePronunciation(firstExLine)
            : window.analyzeHindiLineOrthographic(firstExLine);
          if (exAn && exAn.tokens && exAn.tokens.length >= 4) {
            cleanPat = exAn.tokens.map(function(t) { return t.weight; }).join("");
          }
        }
      }

      var rawNum = parseInt(kcToAsciiDigits(cat === "varnik" ? (ch.varnaCount || ch.matra || "") : (ch.matra || "")), 10) || 0;
      var calcM = rawNum || (cleanPat ? calcPatternMatra(cleanPat) : 0) || yatiSum;
      var dispPat = ch.display || (cleanPat ? formatPatternDisplayHindi(cleanPat) : "");
      var extrasArr = String(ch.extraExample || "").trim()
        ? [{ text: ch.extraExample.trim(), poet: ch.extraPoet || "अतिरिक्त मानक उदाहरण" }]
        : [];

      if (cat === "maapni_yukt" || cat === "urdu_bahar") {
        var uEntry = {
          id: ch.id,
          hindiName: cat === "urdu_bahar" ? (ch.hindiName || ("मिश्रित मापनी (" + dispPat + ")")) : ch.name,
          urduName: cat === "urdu_bahar" ? ch.name : (ch.urduName || ch.arkan || ch.name),
          arkan: ch.arkan || dispPat,
          pattern: cleanPat,
          display: dispPat,
          groups: calcGroupsFromPattern(cleanPat, ch.yati),
          matra: calcM,
          yati: ch.yati || "",
          yatiList: yatiList,
          endRule: normEnd,
          rule: ch.def || ch.rule || "",
          primaryEx: ch.example ? { text: ch.example, poet: ch.poet || "मानक उदाहरण" } : null,
          extraEx: extrasArr,
          isAdminCustom: true
        };
        if (Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS) && cleanPat) {
          var ui = window.KC_UNIVERSAL_MAAPNI_METERS.findIndex(function(x) { return x.id === ch.id; });
          if (ui >= 0) window.KC_UNIVERSAL_MAAPNI_METERS[ui] = Object.assign({}, window.KC_UNIVERSAL_MAAPNI_METERS[ui], uEntry);
          else window.KC_UNIVERSAL_MAAPNI_METERS.unshift(uEntry);
        }
        if (cat === "maapni_yukt" && Array.isArray(window.MATRIK_CHHAND_DATA)) {
          var mObj = {
            id: ch.id, name: ch.name, sub: (calcM ? (calcM + " मात्रा • ") : "") + (dispPat || ch.yati || "मापनी-युक्त"),
            maapniType: "maapni_yukt", maapniLabel: dispPat + (ch.arkan ? ("  (" + ch.arkan + ")") : ""),
            maapniPattern: cleanPat, def: ch.def || "", rule: ch.rule || "",
            workText: ch.example || "", poet: ch.poet || "", moreEx: ch.extraExample ? [ch.extraExample] : [],
            isAdminCustom: true
          };
          var mi = window.MATRIK_CHHAND_DATA.findIndex(function(x) { return x.id === ch.id; });
          if (mi >= 0) window.MATRIK_CHHAND_DATA[mi] = Object.assign({}, window.MATRIK_CHHAND_DATA[mi], mObj);
          else window.MATRIK_CHHAND_DATA.unshift(mObj);
        }
      } else if (cat === "maapni_mukt") {
        var mkObj = {
          id: ch.id, name: ch.name, sub: (subType || "सम मात्रिक") + (calcM ? (" • " + calcM + " मात्रा") : "") + (ch.yati ? (" • " + ch.yati + " यति") : ""),
          maapniType: "maapni_mukt", muktMatra: calcM, muktYati: yatiFirst, muktEnd: normEnd,
          def: ch.def || "", rule: ch.rule || "", workText: ch.example || "", poet: ch.poet || "",
          moreEx: ch.extraExample ? [ch.extraExample] : [], isAdminCustom: true
        };
        if (Array.isArray(window.MATRIK_CHHAND_DATA)) {
          var ki = window.MATRIK_CHHAND_DATA.findIndex(function(x) { return x.id === ch.id; });
          if (ki >= 0) window.MATRIK_CHHAND_DATA[ki] = Object.assign({}, window.MATRIK_CHHAND_DATA[ki], mkObj);
          else window.MATRIK_CHHAND_DATA.unshift(mkObj);
        }
        var isBuiltinOrNonSam = /^(?:m_kundaliya|m_chhappay|m_kundalini|m_doha|m_soratha|m_barvai|m_ullala|m_dohi)$/.test(String(ch.id || "")) ||
          /कुण्डलिया|कुंडलिया|छप्पय|कुण्डलिनी|दोहा|सोरठा|बरवै|उल्लाला|विषम|अर्द्धसम|अर्धसम/i.test(String((ch.name || "") + " " + (subType || "")));
        if (!isBuiltinOrNonSam && (calcM > 0 || yatiList.length >= 2)) {
          window.KC_CUSTOM_MUKT_RULES.push({
            id: ch.id, name: ch.name, subType: subType || "सम मात्रिक",
            matra: calcM || yatiSum, yati: ch.yati || "", yatiList: yatiList, yatiFirst: yatiFirst,
            endSeq: normEnd, endRule: normEnd,
            formula: (calcM || yatiSum) + " मात्रा" + (ch.yati ? (" (" + ch.yati + " यति)") : "") + (normEnd ? (" • अंत " + normEnd) : ""),
            def: ch.def || "", rule: ch.rule || ch.def || "", isAdminCustom: true
          });
        }
      } else if (cat === "varnik") {
        var vcCount = rawNum || (cleanPat ? cleanPat.length : 0) || yatiSum;
        var isMuktV = (subType === "मुक्त वर्णिक" || !cleanPat);
        var vObj = {
          id: ch.id, name: ch.name, varnaCount: vcCount,
          subType: subType || (isMuktV ? "मुक्त वर्णिक" : "वर्णवृत्त"),
          isMuktVarnik: isMuktV,
          yati: ch.yati || "", yatiList: yatiList, endRule: normEnd,
          ganaFormula: ch.arkan || (vcCount + " वर्ण" + (ch.yati ? (" • " + ch.yati + " यति") : "")),
          laghuGuruStr: ch.display || (cleanPat ? cleanPat.replace(/1/g, "ल ").replace(/2/g, "गा ").trim() : (vcCount + " वर्ण • मुक्त वर्णिक")),
          pattern12: isMuktV ? "" : cleanPat,
          def: ch.def || "", distinction: ch.rule || "",
          example: ch.example || "", poet: ch.poet || "",
          extraExamples: extrasArr, isAdminCustom: true
        };
        if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) {
          var vi = window.VARNIK_CHHAND_CATALOG.findIndex(function(x) { return x.id === ch.id; });
          if (vi >= 0) window.VARNIK_CHHAND_CATALOG[vi] = Object.assign({}, window.VARNIK_CHHAND_CATALOG[vi], vObj);
          else window.VARNIK_CHHAND_CATALOG.unshift(vObj);
        }
        if (isMuktV && vcCount > 0) {
          window.KC_CUSTOM_VARNIK_MUKT_RULES.push({
            id: ch.id, name: ch.name, varnaCount: vcCount,
            yati: ch.yati || "", yatiList: yatiList, endRule: normEnd,
            def: ch.def || "", rule: ch.rule || ch.def || "", isAdminCustom: true
          });
        }
      }
    });
    window._kcCustomSyncStamp = Date.now() + "_" + list.length;
  };

  // Sync Firestore custom_chhands collection live!
  if (typeof db !== "undefined" && db) {
    /* [v25.26] custom_chhands synced via Cloudflare Edge /catalog/extra */
  }

  window.syncCustomChhandsIntoEngine();

  /* ---------------- 3. ADMIN CHHAND EDITOR MODAL (EDIT EXISTING / ADD NEW) ---------------- */
  function isAdminAuthorizedForChhandEdit() {
    if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
    return !!(state && (state.adminUnlocked || state.isAdmin));
  }

  window.openChhandAdminEditor = function(editId, defaultCat) {
    if (!isAdminAuthorizedForChhandEdit()) {
      showToast("यह सुविधा केवल एडमिन के लिए उपलब्ध है 👑");
      return;
    }
    var cat = defaultCat || "maapni_mukt";
    var data = { id: "", category: cat, name: "", subType: "सम मात्रिक", matra: "", varnaCount: "", yati: "", pattern: "", arkan: "", endRule: "", def: "", rule: "", example: "", poet: "", extraExample: "", extraPoet: "" };

    if (editId) {
      // Load existing entry from customChhands, MATRIK_CHHAND_DATA, KC_UNIVERSAL_MAAPNI_METERS, or VARNIK_CHHAND_CATALOG
      var cHit = (state.customChhands || []).find(function(x) { return x.id === editId; });
      if (cHit) {
        data = Object.assign(data, cHit);
      } else if (cat === "varnik") {
        var vHit = (window.VARNIK_CHHAND_CATALOG || []).find(function(x) { return x.id === editId; });
        if (vHit) {
          data = Object.assign(data, {
            id: vHit.id, category: "varnik", name: vHit.name || "", varnaCount: vHit.varnaCount || "",
            pattern: vHit.pattern12 || "", arkan: vHit.ganaFormula || "", display: vHit.laghuGuruStr || "",
            def: vHit.def || "", rule: vHit.distinction || vHit.rule || "", example: vHit.example || vHit.workText || "", poet: vHit.poet || "",
            extraExample: (vHit.extraExamples && vHit.extraExamples[0]) ? vHit.extraExamples[0].text : "",
            extraPoet: (vHit.extraExamples && vHit.extraExamples[0]) ? vHit.extraExamples[0].poet : ""
          });
        }
      } else if (cat === "urdu_bahar") {
        var uHit = (window.KC_UNIVERSAL_MAAPNI_METERS || []).find(function(x) { return x.id === editId; });
        if (uHit) {
          data = Object.assign(data, {
            id: uHit.id, category: "urdu_bahar", name: uHit.urduName || "", hindiName: uHit.hindiName || "",
            matra: uHit.matra || "", pattern: uHit.pattern || "", arkan: uHit.arkan || "",
            def: uHit.rule || "", example: uHit.primaryEx ? uHit.primaryEx.text : "", poet: uHit.primaryEx ? uHit.primaryEx.poet : "",
            extraExample: (uHit.extraEx && uHit.extraEx[0]) ? uHit.extraEx[0].text : "",
            extraPoet: (uHit.extraEx && uHit.extraEx[0]) ? uHit.extraEx[0].poet : ""
          });
        }
      } else {
        var mHit = (window.MATRIK_CHHAND_DATA || []).find(function(x) { return x.id === editId; });
        var umHit = (window.KC_UNIVERSAL_MAAPNI_METERS || []).find(function(x) { return x.id === editId; });
        if (mHit || umHit) {
          var resolvedCat = (mHit && mHit.maapniType === "maapni_mukt") ? "maapni_mukt" : "maapni_yukt";
          data = Object.assign(data, {
            id: (mHit && mHit.id) || (umHit && umHit.id),
            category: resolvedCat,
            name: (mHit && mHit.name) || (umHit && umHit.hindiName) || "",
            matra: (mHit && mHit.muktMatra) || (umHit && umHit.matra) || "",
            yati: (mHit && mHit.muktYati) ? String(mHit.muktYati) : "",
            endRule: (mHit && mHit.muktEnd) || "",
            pattern: (umHit && umHit.pattern) || (mHit && mHit.maapniPattern) || "",
            arkan: (umHit && umHit.arkan) || "",
            urduName: (umHit && umHit.urduName) || "",
            def: (mHit && mHit.def) || (umHit && umHit.rule) || "",
            rule: (mHit && mHit.rule) || "",
            example: (umHit && umHit.primaryEx) ? umHit.primaryEx.text : ((mHit && mHit.workText) || ""),
            poet: (umHit && umHit.primaryEx) ? umHit.primaryEx.poet : ((mHit && mHit.poet) || ""),
            extraExample: (umHit && umHit.extraEx && umHit.extraEx[0]) ? umHit.extraEx[0].text : ((mHit && mHit.moreEx && mHit.moreEx[0]) || ""),
            extraPoet: (umHit && umHit.extraEx && umHit.extraEx[0]) ? umHit.extraEx[0].poet : ""
          });
        }
      }
    }

    var titleEl = document.getElementById("chhand-admin-editor-title");
    var bodyEl = document.getElementById("chhand-admin-editor-body");
    if (!bodyEl) return;
    if (titleEl) titleEl.textContent = editId ? "✏️ छंद / बह्र संपादित करें (एडमिन)" : "➕ नया छंद / बह्र जोड़ें (एडमिन)";

    bodyEl.innerHTML =
      "<form onsubmit=\"event.preventDefault(); saveChhandAdminEditor();\">" +
        "<input type=\"hidden\" id=\"ce-id\" value=\"" + esc(data.id) + "\" />" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>श्रेणी (Category) *</label>" +
            "<select id=\"ce-cat\" onchange=\"toggleChhandEditorFields()\">" +
              "<option value=\"maapni_yukt\" " + (data.category === "maapni_yukt" ? "selected" : "") + ">🎯 मापनी-युक्त मात्रिक छंद</option>" +
              "<option value=\"maapni_mukt\" " + (data.category === "maapni_mukt" ? "selected" : "") + ">🌊 मापनी-मुक्त मात्रिक छंद</option>" +
              "<option value=\"varnik\" " + (data.category === "varnik" ? "selected" : "") + ">🔤 वर्णिक छंद (वर्णवृत्त / मुक्त)</option>" +
              "<option value=\"urdu_bahar\" " + (data.category === "urdu_bahar" ? "selected" : "") + ">🕌 उर्दू बह्र</option>" +
            "</select>" +
          "</div>" +
          "<div class=\"field\"><label>उप-प्रकार (सम / अर्द्धसम / विषम)</label>" +
            "<select id=\"ce-subtype\">" +
              ["सम मात्रिक", "अर्द्धसम मात्रिक", "विषम मात्रिक", "वाचिक छंद", "वर्णवृत्त", "मुक्त वर्णिक", "सालिम बह्र", "मुरक़्क़ब/मुज़ाहिफ़ बह्र"].map(function(st) {
                return "<option value=\"" + esc(st) + "\" " + (data.subType === st ? "selected" : "") + ">" + esc(st) + "</option>";
              }).join("") +
            "</select>" +
          "</div>" +
        "</div>" +
        "<div class=\"field\"><label>छंद / बह्र का नाम *</label><input id=\"ce-name\" required value=\"" + esc(data.name) + "\" placeholder=\"जैसे: सार छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा)\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label id=\"ce-count-lbl\">कुल मात्रा / वर्ण संख्या *</label><input id=\"ce-matra\" type=\"number\" min=\"3\" max=\"80\" value=\"" + esc(data.category === "varnik" ? (data.varnaCount || data.matra) : data.matra) + "\" placeholder=\"जैसे: 28\" /></div>" +
          "<div class=\"field\"><label>यति व्यवस्था (अल्पविराम से)</label><input id=\"ce-yati\" value=\"" + esc(data.yati) + "\" placeholder=\"जैसे: 16,12 या 13,11\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>मापनी / गण पैटर्न (केवल 1 और 2 में)</label><input id=\"ce-pattern\" value=\"" + esc(data.pattern) + "\" placeholder=\"1/2 या १/२ या ल/गा में, जैसे: १२२२ १२२२ या 12221222\" /></div>" +
          "<div class=\"field\"><label>चरणांत नियम (मापनी-मुक्त हेतु)</label><input id=\"ce-end\" value=\"" + esc(data.endRule) + "\" placeholder=\"जैसे: 21 या २१ या २२/११ या !121,!221 (वर्जित)\" /></div>" +
        "</div>" +
        "<div class=\"field\"><label>अरकान / गण-सूत्र / समतुल्य नाम</label><input id=\"ce-arkan\" value=\"" + esc(data.arkan) + "\" placeholder=\"जैसे: लगागागा × 4 • मुफ़ाईलुन × 4\" /></div>" +
        "<div class=\"field\"><label>परिभाषा एवं विधान *</label><textarea id=\"ce-def\" required placeholder=\"छंद की संपूर्ण परिभाषा, यति, कल-विधान व विशेषताएँ लिखें...\">" + esc(data.def) + "</textarea></div>" +
        "<div class=\"field\"><label>संक्षिप्त नियम / विशेष टिप्पणी</label><textarea id=\"ce-rule\" style=\"min-height:66px;\" placeholder=\"जैसे: 16+12 यति • चरणांत २२ (गागा) अनिवार्य\">" + esc(data.rule) + "</textarea></div>" +
        "<div class=\"field\"><label>प्रमुख मानक उदाहरण (शिल्प-सत्यापित)</label><textarea id=\"ce-ex\" placeholder=\"मानक छंद उदाहरण की पंक्तियाँ...\">" + esc(data.example) + "</textarea></div>" +
        "<div class=\"field\"><label>प्रमुख उदाहरण के कवि / स्रोत</label><input id=\"ce-poet\" value=\"" + esc(data.poet) + "\" placeholder=\"जैसे: आचार्य ओम नीरव / गोस्वामी तुलसीदास\" /></div>" +
        "<div class=\"field\"><label>अतिरिक्त संपूर्ण मानक उदाहरण (वैकल्पिक)</label><textarea id=\"ce-extra-ex\" style=\"min-height:72px;\" placeholder=\"एक और संपूर्ण उदाहरण...\">" + esc(data.extraExample) + "</textarea></div>" +
        "<div class=\"field\"><label>अतिरिक्त उदाहरण के कवि</label><input id=\"ce-extra-poet\" value=\"" + esc(data.extraPoet) + "\" placeholder=\"रचनाकार का नाम\" /></div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;\">" +
          "<button type=\"submit\" class=\"action-btn primary\" style=\"flex:1;\">💾 सहेजें व पूरे सिस्टम में लागू करें</button>" +
          (editId && (state.customChhands || []).some(function(x) { return x.id === editId; })
            ? ("<button type=\"button\" class=\"action-btn danger\" onclick=\"deleteCustomChhandEntry(dec('" + arg(editId) + "'))\">🗑️ कस्टम बदलाव हटाएँ</button>")
            : "") +
        "</div>" +
      "</form>";

    var modal = document.getElementById("chhand-admin-editor-modal");
    if (modal) modal.classList.add("open");
    toggleChhandEditorFields();
  };

  window.toggleChhandEditorFields = function() {
    var catEl = document.getElementById("ce-cat");
    var lbl = document.getElementById("ce-count-lbl");
    if (!catEl || !lbl) return;
    lbl.textContent = (catEl.value === "varnik") ? "कुल वर्ण संख्या *" : "कुल मात्रा संख्या *";
  };

  window.saveChhandAdminEditor = function() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    if (!isAdminAuthorizedForChhandEdit()) { showToast("केवल एडमिन संपादन कर सकते हैं"); return; }
    var cat = (document.getElementById("ce-cat") || { value: "maapni_mukt" }).value;
    var existingId = ((document.getElementById("ce-id") || { value: "" }).value || "").trim();
    var name = ((document.getElementById("ce-name") || { value: "" }).value || "").trim();
    var def = ((document.getElementById("ce-def") || { value: "" }).value || "").trim();
    if (!name || !def) { showToast("कृपया नाम और परिभाषा अवश्य भरें"); return; }

    var prefix = (cat === "varnik") ? "v_custom_" : (cat === "urdu_bahar" ? "ub_custom_" : "m_custom_");
    var id = existingId || (prefix + Date.now());
    var rawYati = ((document.getElementById("ce-yati") || { value: "" }).value || "").trim();
    var yatiNums = kcParseYatiList(rawYati);
    var yatiTotal = yatiNums.reduce(function(a, b) { return a + b; }, 0);
    var numVal = parseInt(kcToAsciiDigits(((document.getElementById("ce-matra") || { value: "" }).value || "")), 10) || 0;
    var patVal = kcNormalizePattern12(((document.getElementById("ce-pattern") || { value: "" }).value || ""));
    var endVal = kcNormalizeEndRule(((document.getElementById("ce-end") || { value: "" }).value || ""));
    var subVal = (document.getElementById("ce-subtype") || { value: "" }).value;

    var rec = {
      id: id,
      category: cat,
      subType: subVal,
      name: name,
      matra: cat === "varnik" ? 0 : (numVal || calcPatternMatra(patVal) || yatiTotal),
      varnaCount: cat === "varnik" ? (numVal || patVal.length || yatiTotal) : 0,
      yati: kcToAsciiDigits(rawYati),
      pattern: patVal,
      endRule: endVal,
      arkan: ((document.getElementById("ce-arkan") || { value: "" }).value || "").trim(),
      def: def,
      rule: ((document.getElementById("ce-rule") || { value: "" }).value || "").trim(),
      example: ((document.getElementById("ce-ex") || { value: "" }).value || "").trim(),
      poet: ((document.getElementById("ce-poet") || { value: "" }).value || "").trim(),
      extraExample: ((document.getElementById("ce-extra-ex") || { value: "" }).value || "").trim(),
      extraPoet: ((document.getElementById("ce-extra-poet") || { value: "" }).value || "").trim(),
      updatedAt: Date.now()
    };

    if (!Array.isArray(state.customChhands)) state.customChhands = [];
    var idx = state.customChhands.findIndex(function(x) { return x.id === id; });
    if (idx >= 0) state.customChhands[idx] = rec; else state.customChhands.unshift(rec);
    saveCustomChhandsLocal();
    cloudSaveDoc("custom_chhands", id, rec);

    window.syncCustomChhandsIntoEngine();
    closeModal("chhand-admin-editor-modal");
    // Reset Ganaka box so dropdown immediately picks up new/edited chhand!
    var gb = document.getElementById("kc-ganak-v46-box");
    if (gb) gb.id = "";
    if (typeof renderMatraPane === "function") renderMatraPane();
    showToast("“" + name + "” सहेजा गया व संपूर्ण गणक सिस्टम स्वतः अपडेट हो गया ✓");
  };

  window.deleteCustomChhandEntry = function(id) {
    if (!isAdminAuthorizedForChhandEdit()) return;
    state.customChhands = (state.customChhands || []).filter(function(x) { return x.id !== id; });
    saveCustomChhandsLocal();
    cloudDeleteDoc("custom_chhands", id);
    if (id.indexOf("_custom_") !== -1) {
      if (Array.isArray(window.MATRIK_CHHAND_DATA)) window.MATRIK_CHHAND_DATA = window.MATRIK_CHHAND_DATA.filter(function(x) { return x.id !== id; });
      if (Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS)) window.KC_UNIVERSAL_MAAPNI_METERS = window.KC_UNIVERSAL_MAAPNI_METERS.filter(function(x) { return x.id !== id; });
      if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) window.VARNIK_CHHAND_CATALOG = window.VARNIK_CHHAND_CATALOG.filter(function(x) { return x.id !== id; });
    }
    window.syncCustomChhandsIntoEngine();
    closeModal("chhand-admin-editor-modal");
    var gb = document.getElementById("kc-ganak-v46-box");
    if (gb) gb.id = "";
    if (typeof renderMatraPane === "function") renderMatraPane();
    showToast("कस्टम प्रविष्टि हटाई गई ✓");
  };

  /* ---------------- 4. INJECT ADMIN EDIT/ADD BUTTONS + MAAPNI-MUKT THEORY & DROPDOWN INTO UI ---------------- */
  var MUKT_THEORY_EXTRA = [
    {
      id: "mt_mukt_rules",
      title: "मापनीमुक्त मात्रिक छंद की 5 विशेषताएँ (क–च) व कल-विधान (आचार्य ओम नीरव)",
      sub: "द्विकल, त्रिकल, चौकल • लय बनाम कल-प्रतिबंध • सम, अर्द्धसम व विषम भेद",
      body: "(क) इन छंदों की लय को किसी मापनी में बाँधना संभव नहीं है; इनकी लय निर्धारित करने हेतु कलों का प्रयोग होता है:\n• द्विकल (2 मात्रा) = 2 या 11\n• त्रिकल (3 मात्रा) = 21, 12 या 111\n• चौकल (4 मात्रा) = 22, 211, 112, 121 या 1111।\n(ख) कलों के अतिरिक्त आदि-अंत में निश्चित मात्राक्रम (वाचिक भार) देखा जाता है।\n(ग) लय होने पर कलों का प्रतिबंध होना अनिवार्य है, किन्तु कलों का प्रतिबंध पूरा होने पर लय का होना अनिवार्य नहीं। जैसे:\n• अशुद्ध लय (कल पूरे हैं): श्रीरा/म दिव्य/ रूप/ को, लंके/श गया/ जान (4+4+3+2, 4+4+3)\n• शुद्ध दोहा लय: दिव्य/रूप/ श्री/राम/ को, जान/ गया/ लं/केश (3+3+2+3+2, 3+3+2+3)।\n(घ) मापनीमुक्त छंदों में लय सर्वोपरि है जो सस्वर अनुकरण से आती है।\n(च) तीन प्रकार: (1) सम मात्रिक (चौपाई, रोला, सार, सरसी आदि), (2) अर्द्धसम मात्रिक (दोहा, सोरठा, बरवै, उल्लाला), (3) विषम मात्रिक (कुण्डलिया, कुण्डलिनी, छप्पय)।"
    },
    {
      id: "mt_chaupai_family",
      title: "चौपाई आधारित 12 छंदों का स्मरण-सूत्र (15 से 31 मात्रा)",
      sub: "16 मात्रा के चौपाई छंद से जुड़े 12 प्रमुख मापनीमुक्त छंद",
      body: "• चौपाई − 1 = 15 मात्रा का चौपई छंद (अंत २१)\n• चौपाई + 6 = 22 मात्रा का रास छंद (अंत ११२)\n• चौपाई + 7 = 23 मात्रा का निश्चल छंद (अंत २१)\n• चौपाई + 9 = 25 मात्रा का गगनांगना छंद (अंत २१२)\n• चौपाई + 10 = 26 मात्रा का शंकर छंद (अंत २१)\n• चौपाई + 10 = 26 मात्रा का विष्णुपद छंद (अंत २)\n• चौपाई + 11 = 27 मात्रा का सरसी / कबीर छंद (अंत २१)\n• चौपाई + 12 = 28 मात्रा का सार छंद (अंत २२)\n• चौपाई + 14 = 30 मात्रा का ताटंक छंद (अंत २२२)\n• चौपाई + 14 = 30 मात्रा का कुकुभ छंद (अंत २२)\n• चौपाई + 14 = 30 मात्रा का लावणी छंद (अंत स्वैच्छिक)\n• चौपाई + 15 = 31 मात्रा का बीर / आल्ह छंद (अंत २१)।"
    }
  ];

  // Wrap renderMatraPane to:
  // (a) Append Admin "➕ नया छंद / बह्र जोड़ें" toolbar + "✏️ संपादित करें" buttons on EVERY card when admin is unlocked!
  // (b) Append the 2 Maapni-Mukt theory chapters in Theory view!
  // (c) Append all 24 Maapni-Mukt & Admin Custom Chhands into Ganaka target <select>!
  var _v46RenderMatraPane = window.renderMatraPane;
  window.renderMatraPane = function() {
    _v46RenderMatraPane();
    var box = document.getElementById("manch-matra");
    if (!box) return;

    // 1. Dynamically enrich Ganaka target dropdown with all 24 Maapni-Mukt + Custom Admin chhands
    if (chhandHubTab === "ganak") {
      var sel = document.getElementById("matra-target-select");
      if (sel && !sel.dataset.v48Enriched) {
        sel.dataset.v48Enriched = "1";
        var tgt = state.matraTargetChhand || "auto";
        var muktOpt = sel.querySelector('optgroup[label*="मापनी-मुक्त"]');
        if (muktOpt) {
          var muktItems = [
            ["m_ahir", "1. अहीर / आभीर (11 मात्रा • अंत १२१)"],
            ["m_tomar", "2. तोमर (12 मात्रा • अंत २१)"],
            ["m_hakali", "3. हाकलि (14 मात्रा • 4+4+4+2)"],
            ["m_manav", "4. मानव (14 मात्रा • मुक्त कल-क्रम)"],
            ["m_chaupai_hindi", "5. चौपई / जयकरी (15 मात्रा • अंत २१)"],
            ["m_chaupai", "6. चौपाई (16 मात्रा • अंत २१ वर्जित)"],
            ["m_arill", "7. अरिल्ल (16 मात्रा • अंत १२२ / ११)"],
            ["m_paddhari", "8. पद्धरि (16 मात्रा • 4+4+4+4 चौकल • अंत २१/१२१)"],
            ["m_padpadakulak", "9. पदपादाकुलक (16) / राधेश्यामी (32 मात्रा)"],
            ["m_shringar", "10. श्रृंगार छंद (16 मात्रा • आदि 3+2, अंत 2+3)"],
            ["m_radhika", "11. राधिका (22 मात्रा • 13+9 यति)"],
            ["m_kundal_udiyana", "12. कुण्डल / उड़ियाना (22 मात्रा • 12+10 यति)"],
            ["m_raas", "13. रास छंद (22 मात्रा • 11+11 / 8+8+6 • अंत ११२)"],
            ["m_nishchal", "14. निश्चल छंद (23 मात्रा • 16+7 • अंत २१)"],
            ["m_rola", "15. रोला (24 मात्रा • 11+13 यति • AABB)"],
            ["m_roopmala", "16. रूपमाला / मदन (24 मात्रा • 14+10 • अंत २१)"],
            ["m_muktamani", "17. मुक्तामणि (25 मात्रा • 13+12 • अंत २२)"],
            ["m_gaganangana", "18. गगनांगना (25 मात्रा • 16+9 • अंत २१२)"],
            ["m_vishnupad", "19. विष्णुपद (26 मात्रा • 16+10 • अंत २)"],
            ["m_shankar", "20. शंकर छंद (26 मात्रा • 16+10 • अंत २१)"],
            ["m_sarsi", "21. सरसी / कबीर / सुमंदर (27 मात्रा • 16+11 • अंत २१)"],
            ["m_saar", "22. सार छंद (28 मात्रा • 16+12 • अंत २२)"],
            ["m_kukubh_lavani", "23. लावणी / कुकुभ / ताटंक (30 मात्रा • 16+14)"],
            ["m_chaupaiya", "24. चौपैया छंद (30 मात्रा • 10+8+12 • अंत २)"],
            ["m_veer_aalha", "25. बीर / आल्ह (31 मात्रा • 16+15 • अंत २१)"],
            ["m_tribhangi", "26. त्रिभंगी (32 मात्रा • 10+8+8+6 • अंत २)"],
            ["m_doha", "27. दोहा (अर्द्धसम • 13+11 मात्रा)"],
            ["m_soratha", "28. सोरठा (अर्द्धसम • 11+13 मात्रा)"],
            ["m_barvai", "29. बरवै (अर्द्धसम • 12+7 मात्रा)"],
            ["m_dohi", "30. दोही (अर्द्धसम • 15+11 = 26 मात्रा • अंत २१)"],
            ["m_ullala", "31. उल्लाला (अर्द्धसम • 15+13 मात्रा)"],
            ["m_arya", "32. आर्या छंद (अर्द्धसम • 12, 18, 12, 15 = 57 मात्रा)"],
            ["m_kundaliya", "33. कुण्डलिया (विषम • 6 चरण: दोहा + रोला AABB)"],
            ["m_kundalini", "34. कुण्डलिनी (विषम • 4 चरण: दोहा + अर्धरोला)"],
            ["m_chhappay", "35. छप्पय (विषम • 6 चरण: रोला + उल्लाला)"]
          ];
          muktOpt.innerHTML = muktItems.map(function(it) {
            return "<option value=\"" + it[0] + "\" " + (tgt === it[0] ? "selected" : "") + ">" + it[1] + "</option>";
          }).join("");
        }
      }
      if (sel) {
        var tgt2 = state.matraTargetChhand || "auto";
        var oldCg = sel.querySelector('optgroup[data-kc-custom-grp="1"]');
        if (oldCg) oldCg.remove();
        var customNew = (state.customChhands || []).filter(function(c) { return c && c.id && !c.deleted && c.id.indexOf("_custom_") !== -1; });
        if (customNew.length) {
          var cg = document.createElement("optgroup");
          cg.setAttribute("data-kc-custom-grp", "1");
          cg.label = "👑 एडमिन द्वारा जोड़े गए नए छंद / बह्र (" + customNew.length + ")";
          cg.innerHTML = customNew.map(function(c) {
            return "<option value=\"" + esc(c.id) + "\" " + (tgt2 === c.id ? "selected" : "") + ">" + esc(c.name) + "</option>";
          }).join("");
          sel.appendChild(cg);
        }
      }
      return;
    }

    // 2. Append Maapni-Mukt Theory Topics in Matrik -> Theory view
    if (chhandHubTab === "matrik" && box.innerHTML.indexOf("मापनीयुक्त मात्रिक छंद की 4 आधारभूत विशेषताएँ") !== -1 && box.innerHTML.indexOf("mt_mukt_rules") === -1) {
      var extraTheoryHtml = MUKT_THEORY_EXTRA.map(function(t) {
        var isOpen = !!openDropTapIds[t.id];
        return "<div class=\"kc-acc-item " + (isOpen ? "is-open" : "") + "\">" +
          "<div class=\"kc-acc-head\" onclick=\"togglePathshalaAcc('" + t.id + "')\">" +
            "<div style=\"min-width:0; flex:1;\"><div class=\"kc-acc-title\">" + esc(t.title) + "</div><div class=\"kc-acc-sub\">" + esc(t.sub) + "</div></div>" +
            "<span class=\"mini-badge\" style=\"flex-shrink:0;\">" + (isOpen ? "बंद करें ▲" : "विस्तार ▼") + "</span>" +
          "</div>" +
          (isOpen ? ("<div class=\"kc-acc-body\"><div style=\"white-space:pre-line;\">" + esc(t.body) + "</div></div>") : "") +
        "</div>";
      }).join("");
      box.insertAdjacentHTML("beforeend", extraTheoryHtml);
    }

    // 3. Admin Controls: Add New Chhand Toolbar + Edit Button on EVERY Chhand/Bahar Card!
    if (isAdminAuthorizedForChhandEdit() && (chhandHubTab === "matrik" || chhandHubTab === "varnik" || chhandHubTab === "urdu")) {
      var defCat = (chhandHubTab === "varnik") ? "varnik" : (chhandHubTab === "urdu" ? "urdu_bahar" : (box.innerHTML.indexOf("kc-subpill active\" onclick=\"setPathshalaSub('matrikSub','maapni_mukt')\"") !== -1 ? "maapni_mukt" : "maapni_yukt"));
      var fb = box.querySelector(".form-box");
      if (fb && !fb.querySelector(".kc-admin-chhand-bar")) {
        var bar = document.createElement("div");
        bar.className = "kc-admin-chhand-bar";
        bar.style.cssText = "display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-top:9px; padding-top:9px; border-top:1px dashed var(--gold);";
        bar.innerHTML =
          "<span style=\"font-size:12px; font-weight:700; color:var(--primary);\">👑 एडमिन छंद नियंत्रण (तुरंत लाइव अपडेट)</span>" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 12px; font-size:12px;\" onclick=\"openChhandAdminEditor('', '" + defCat + "')\">➕ नया छंद / बह्र जोड़ें</button>";
        fb.appendChild(bar);
      }

      // Attach Edit button inside every opened or visible accordion card
      box.querySelectorAll(".kc-acc-item").forEach(function(card) {
        var head = card.querySelector(".kc-acc-head");
        if (!head) return;
        var oc = head.getAttribute("onclick") || "";
        var mId = oc.match(/dec\('([^']+)'\)/);
        if (!mId) return;
        var itemId = dec(mId[1]);
        // Skip theory cards
        if (itemId.indexOf("mt_") === 0 || itemId.indexOf("vt_") === 0 || itemId.indexOf("ua_") === 0 || itemId.indexOf("up_") === 0 || itemId.indexOf("ut_") === 0) return;
        var itemCat = (chhandHubTab === "varnik") ? "varnik" : (chhandHubTab === "urdu" ? "urdu_bahar" : defCat);

        // Put compact edit icon button right on the card header so admin can edit in 1 tap!
        if (!head.querySelector(".kc-card-admin-edit-btn")) {
          var eBtn = document.createElement("button");
          eBtn.type = "button";
          eBtn.className = "sm-btn kc-card-admin-edit-btn";
          eBtn.style.cssText = "border-color:var(--gold); margin-right:4px; flex-shrink:0;";
          eBtn.textContent = "✏️ एडिट";
          eBtn.onclick = function(ev) {
            ev.stopPropagation();
            openChhandAdminEditor(itemId, itemCat);
          };
          var badge = head.querySelector(".mini-badge");
          if (badge) head.insertBefore(eBtn, badge);
          else head.appendChild(eBtn);
        }
      });
    }
  };
})();

/* ============================================================================
   KAVYA CHAUPAL v12.49 —
   1. रचनाओं व कवि प्रोफ़ाइल का बिना अप्रूवल सीधा प्रकाशन एवं संपादन (Direct Publish/Edit)
   2. एडमिन हेतु प्रत्येक रचना कार्ड, रीडर, कवि कार्ड व कवि प्रोफ़ाइल पर सीधा ✏️ एडिट बटन
   3. काव्य-पहेली (50+ असीमित) एवं साहित्यकार विशेष (55+ असीमित) + ⬅️ पिछली / अगली ➡️ बटन + एडमिन सृजन
   4. कविता पोस्टिंग में मात्रापतन ( ' ) निर्देश + पृथक ‘कठिन शब्दों के अर्थ’ बॉक्स व रीडर प्रदर्शन
   5. रचनाकार द्वारा चयनित विधा को छंद/बह्र/विधा-समीक्षा का मुख्य आधार बनाना
   ============================================================================ */
(function() {
  /* ---------------- 1. DIRECT PUBLISHING & EDITING WITHOUT APPROVAL ---------------- */
  window.submitPublicPoem = function() {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var userEmail = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
    if (!userEmail) { showToast("कृपया पहले लॉगिन करें 🔐"); return; }
    var poetObj = getPoetByEmail(userEmail) || getPendingPoetByEmail(userEmail);
    if (!poetObj) {
      var inlineNm = ((document.getElementById("sub-poem-poet-name") || { value: "" }).value || "").trim();
      var inlineCt = ((document.getElementById("sub-poem-poet-city") || { value: "" }).value || "").trim();
      var autoNm = inlineNm || (state.currentUser && (state.currentUser.displayName || state.currentUser.name)) || userEmail.split("@")[0];
      var _jNow0 = Date.now();
      poetObj = { id: "poet_" + _jNow0, ownerEmail: userEmail, name: autoNm, city: inlineCt || "भारत", occupation: "कवि", photo: "", bio: "", views: 0, joinedAt: _jNow0, createdAt: _jNow0, updatedAt: _jNow0 };
      state.poets.push(poetObj);
      if (typeof window.kcSaveOwnLocalProfileByEmail === "function") window.kcSaveOwnLocalProfileByEmail(userEmail, poetObj);
      saveLocalCache(true);
      cloudSaveDoc("poets", poetObj.id, poetObj);
    }

    var title = ((document.getElementById("sub-poem-title") || { value: "" }).value || "").trim();
    var genre = ((document.getElementById("sub-poem-genre") || { value: "" }).value || "").trim() || "कविता";
    var mood = ((document.getElementById("sub-poem-mood") || { value: "" }).value || "").trim() || detectPoemMood("");
    var content = ((document.getElementById("sub-poem-content") || { value: "" }).value || "").trim();
    var glossary = ((document.getElementById("sub-poem-glossary") || { value: "" }).value || "").trim();
    if (!title || !content) { showToast("कृपया शीर्षक और रचना भरें"); return; }
    var _pubLang = ((document.getElementById("sub-poem-lang") || { value: "" }).value || "हिन्दी").trim();
    var _pubQuote = ((document.getElementById("kc-cover-quote-sub") || { value: "" }).value || "").trim();
    if (typeof window.kcNormalizePoetryOrthographyHi === "function") {
      title = window.kcNormalizePoetryOrthographyHi(title, _pubLang, false);
      content = window.kcNormalizePoetryOrthographyHi(content, _pubLang, false);
      glossary = window.kcNormalizePoetryOrthographyHi(glossary, _pubLang, false);
      _pubQuote = window.kcNormalizePoetryOrthographyHi(_pubQuote, _pubLang, false);
    }

    var existingPendPoem = state.editingMyPendingPoemId ? state.pendingPoems.find(function(x) { return x.id === state.editingMyPendingPoemId; }) : null;
    var targetPubId = existingPendPoem ? (existingPendPoem.targetPublishedId || "") : (state.editingMyPoemId || "");
    var existingPubPoem = targetPubId ? state.poems.find(function(x) { return x.id === targetPubId; }) : null;
    if (existingPubPoem && !(typeof window.kcIsPoemOwnedByCurrentUser === "function" && window.kcIsPoemOwnedByCurrentUser(existingPubPoem)) && !(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin())) {
      showToast("आप केवल अपनी स्वयं की रचना संपादित कर सकते हैं 🔒");
      return;
    }
    var id = existingPubPoem ? existingPubPoem.id : ("poem_" + Date.now());

    var pickedPubCov = String(state.tempPublicPoemCover || "").trim();
    var clearedPubCov = !!state.tempPublicPoemCoverCleared && !pickedPubCov;
    var pickedPubIsData = pickedPubCov.indexOf("data:image/") === 0;
    if (pickedPubCov.indexOf("blob:") === 0) pickedPubCov = "";
    var _exPermPub = (existingPubPoem && typeof window.kcGetPermanentCoverUrl === "function") ? window.kcGetPermanentCoverUrl(existingPubPoem) : ((existingPubPoem && existingPubPoem.customCover && String(existingPubPoem.customCover).indexOf("blob:") !== 0) ? existingPubPoem.customCover : "");
    var keepCustomCover = !clearedPubCov && !!(pickedPubCov || _exPermPub);
    var autoImg = pickedPubCov ? (pickedPubIsData ? "" : pickedPubCov) : (keepCustomCover ? (existingPubPoem.bhavImage || "") : generateAutoBhavImage({ id: id, title: title, poet: poetObj.name, genre: genre, mood: mood, content: content }));
    var item = Object.assign({}, existingPubPoem || {}, {
      fontStyle: ((document.getElementById("sub-poem-font") || { value: "" }).value || (existingPubPoem && existingPubPoem.fontStyle) || "yatra"),
      customCover: clearedPubCov ? "" : (pickedPubCov ? pickedPubCov : (existingPubPoem && existingPubPoem.customCover) || ""),
      aiBhavImage: clearedPubCov ? "" : (pickedPubCov ? (pickedPubIsData ? "" : pickedPubCov) : (existingPubPoem && existingPubPoem.aiBhavImage) || ""),
      isCustomUploadedCover: clearedPubCov ? false : (pickedPubCov ? true : !!(existingPubPoem && existingPubPoem.isCustomUploadedCover)),
      id: id,
      title: title,
      poet: poetObj.name,
      genre: genre,
      language: ((document.getElementById("sub-poem-lang") || { value: "" }).value || (existingPubPoem && existingPubPoem.language) || "हिन्दी").trim(),
      mood: mood,
      bhavImage: autoImg || (existingPubPoem && existingPubPoem.bhavImage) || "",
      content: content,
      glossary: glossary,
      coverQuote: _pubQuote,
      ownerEmail: (existingPubPoem && existingPubPoem.ownerEmail) ? existingPubPoem.ownerEmail : userEmail,
      views: Number((existingPubPoem && existingPubPoem.views) || 0),
      daad: (existingPubPoem && existingPubPoem.daad) || { wah: 0, tali: 0, phool: 0 },
      createdAt: existingPubPoem ? existingPubPoem.createdAt : Date.now(),
      updatedAt: Date.now()
    });

    if (existingPubPoem) {
      state.poems = state.poems.map(function(x) { return x.id === id ? item : x; });
    } else {
      state.poems.unshift(item);
    }

    // If this was previously in pendingPoems, clean it up immediately
    var cleanupPromises = [cloudSaveDoc("poems", id, item)];
    if (existingPendPoem) {
      state.pendingPoems = state.pendingPoems.filter(function(x) { return x.id !== existingPendPoem.id; });
      cleanupPromises.push(cloudDeleteDoc("pending_poems", existingPendPoem.id));
    }

    state.lastPublishedPoemId = id;
    state.editingMyPoemId = null;
    state.editingMyPendingPoemId = null;
    state.tempPublicPoemCover = ""; state.tempPublicPoemCoverCleared = false;

    Promise.all(cleanupPromises).then(function(results) {
      var cloudOk = !!(results && results[0] === true);
      if (cloudOk) {
        if (pickedPubCov && pickedPubCov.indexOf("data:image/") === 0 && typeof window.kcUploadToFreeMediaVault === "function" && typeof window.kcDataUrlToBlob === "function") {
          var _pb = window.kcDataUrlToBlob(pickedPubCov);
          if (_pb) window.kcUploadToFreeMediaVault(_pb, "kavya_chaupal/covers", id + ".jpg").then(function(r){ if(r&&r.url){ item.customCover=r.url; item.bhavImage=r.url; item.aiBhavImage=r.url; item.coverLocked=true; cloudSaveDoc("poems", id, item).catch(function(){}); } else if (typeof kcPersistUploadedCoverToWorkerKv === "function") { kcPersistUploadedCoverToWorkerKv(id, pickedPubCov, item); } }).catch(function(){ if (typeof kcPersistUploadedCoverToWorkerKv === "function") kcPersistUploadedCoverToWorkerKv(id, pickedPubCov, item); });
        } else if (!keepCustomCover) {
          if (typeof window.kcQueueAutoBhavCoverForNewPoem === "function") window.kcQueueAutoBhavCoverForNewPoem(id);
          else if (typeof window.kcGenerateTrueAiBhavCover === "function") setTimeout(function() { window.kcGenerateTrueAiBhavCover(id, { silent: true }); }, 350);
        }
        pushNotification(
          existingPubPoem ? ("रचना अपडेट हुई: “" + title + "”") : ("नई रचना प्रकाशित: “" + title + "”"),
          poetObj.name + " • " + genre + " (" + mood + ")",
          "poem",
          id,
          ""
        );
        state.submitSuccessMsg = existingPubPoem
          ? ("आपकी रचना “" + title + "” सफलतापूर्वक अपडेट हो गई है ✨")
          : ("बधाई! आपकी रचना “" + title + "” काव्य चौपाल पर प्रकाशित हो गई है 🎉");
        showToast(existingPubPoem ? "रचना अपडेट हुई ✓" : "रचना प्रकाशित हुई ✨");
      } else {
        state.submitSuccessMsg = "रचना “" + title + "” सहेज ली गई है — नेटवर्क स्थिर होते ही स्वतः प्रकाशित हो जाएगी।";
        showToast("नेटवर्क धीमा है — रचना स्वतः प्रकाशित हो जाएगी");
        setTimeout(function() { if (typeof window.kcFlushPendingCloudWritesNow === "function") window.kcFlushPendingCloudWritesNow(false); }, 3500);
      }
      renderAll();
      renderSubmitModal();
    });
  };

  window.submitPublicPoet = function() {
    if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var userEmail = (state.currentUser && state.currentUser.email) ? state.currentUser.email.toLowerCase().trim() : "";
    if (!userEmail) { showToast("कृपया पहले लॉगिन करें 🔐"); return; }
    var name = ((document.getElementById("sub-poet-name") || { value: "" }).value || "").trim();
    var birthLoc = readLocationCascadeValue("sub-birth");
    var currLoc = readLocationCascadeValue("sub-curr");
    var city = currLoc.formatted || (currLoc.obj && currLoc.obj.state) || "भारत";
    if (!name) { showToast("कृपया अपना नाम एवं उपनाम लिखें"); return; }

    var existingPub = getPoetByEmail(userEmail);
    var existingPend = getPendingPoetByEmail(userEmail);
    var id = existingPub ? existingPub.id : ("poet_" + Date.now());
    var photoCleared = !!state.tempPublicPoetPhotoCleared;
    var finalPhoto = photoCleared ? "" : (state.tempPublicPoetPhoto || (existingPub && existingPub.photo) || (existingPend && existingPend.photo) || "");

    var item = Object.assign({}, existingPub || {}, {
      id: id,
      ownerEmail: userEmail,
      name: name,
      birthPlace: birthLoc.formatted,
      birthPlaceObj: birthLoc.obj,
      city: city,
      cityObj: currLoc.obj,
      mobile: (((document.getElementById("sub-poet-mobile") || { value: "" }).value || "").trim() || (existingPub && existingPub.mobile) || ""),
      birth: (((document.getElementById("sub-poet-birth") || { value: "" }).value || "").trim() || (existingPub && existingPub.birth) || ""),
      death: (((document.getElementById("sub-poet-death") || { value: "" }).value || "").trim() || (existingPub && existingPub.death) || ""),
      education: (((document.getElementById("sub-poet-edu") || { value: "" }).value || "").trim() || (existingPub && existingPub.education) || ""),
      occupation: (((document.getElementById("sub-poet-occ") || { value: "" }).value || "").trim() || (existingPub && existingPub.occupation) || ""),
      mainGenres: (readMultiGenreSelectorValue("sub-poet") || (existingPub && existingPub.mainGenres) || ""),
      publications: (((document.getElementById("sub-poet-pubs") || { value: "" }).value || "").trim() || (existingPub && existingPub.publications) || ""),
      awards: (((document.getElementById("sub-poet-awards") || { value: "" }).value || "").trim() || (existingPub && existingPub.awards) || ""),
      quote: (((document.getElementById("sub-poet-quote") || { value: "" }).value || "").trim() || (existingPub && existingPub.quote) || ""),
      special: (((document.getElementById("sub-poet-special") || { value: "" }).value || "").trim() || (existingPub && existingPub.special) || ""),
      photo: finalPhoto,
      _photoExplicitlyCleared: photoCleared,
      bio: (existingPub && existingPub.bio) || "",
      views: Number((existingPub && existingPub.views) || 0),
      joinedAt: Number((existingPub && (existingPub.joinedAt || existingPub.createdAt)) || Date.now()),
      createdAt: Number((existingPub && existingPub.createdAt) || Date.now()),
      hideViews: !!((document.getElementById("sub-poet-hide-views") || { checked: false }).checked),
      updatedAt: Date.now()
    });

    if (!item.mobile) delete item.mobile;
    if (existingPub) {
      var oldName = existingPub.name;
      state.poets = state.poets.map(function(x) { return x.id === id ? item : x; });
      if (oldName && oldName !== name) {
        state.poems.forEach(function(pm) {
          if (pm.poet === oldName || pm.ownerEmail === userEmail) {
            pm.poet = name;
            cloudSaveDoc("poems", pm.id, pm);
          }
        });
      }
    } else {
      state.poets.push(item);
      state.poets.sort(function(a, b) { return (a.name || "").localeCompare(b.name || "", "hi"); });
    }

    if (typeof window.kcSaveOwnLocalProfileByEmail === "function") window.kcSaveOwnLocalProfileByEmail(userEmail, item);
    saveLocalCache(true);
    if (typeof syncPoetToLinkedAdmin === "function") {
      try { syncPoetToLinkedAdmin(item); } catch (e) {}
    }
    state.lastPublishedPoemId = "";
    state.tempPublicPoetPhoto = "";
    state.tempPublicPoetPhotoCleared = false;
    state.submitTab = "poem";
    showToast("⏳ प्रोफ़ाइल क्लाउड पर सहेजी जा रही है…");
    if (typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
    renderAll();
    renderSubmitModal();

    cloudSaveDoc("poets", id, item).then(function(okCloud) {
      if (okCloud) {
        if (existingPend) {
          state.pendingPoets = state.pendingPoets.filter(function(x) { return x && x.id !== existingPend.id; });
          cloudDeleteDoc("pending_poets", existingPend.id).then(function(dOk) {
            if (!dOk && typeof window.kcTryDeleteOwnPendingViaWorker === "function") window.kcTryDeleteOwnPendingViaWorker("pending_poets", existingPend.id);
          });
        }
        pushNotification(
          existingPub ? ("कवि प्रोफ़ाइल अपडेट हुई: " + name) : ("नए रचनाकार जुड़े: " + name),
          (item.occupation || "रचनाकार") + " • " + city,
          "info",
          id,
          ""
        );
        state.submitSuccessMsg = name + " जी, आपकी कवि प्रोफ़ाइल क्लाउड पर स्थायी रूप से प्रकाशित हो चुकी है 🎉 अब आप सीधे अपनी रचना पोस्ट कर सकते हैं।";
        showToast("☁️ कवि प्रोफ़ाइल क्लाउड पर प्रकाशित हुई 🎉");
      } else {
        state.submitSuccessMsg = "⚠️ नेटवर्क अस्थिर होने से प्रोफ़ाइल अभी आपके फ़ोन में सहेजी गई है और सिंक कतार में है — आप रचना लिख सकते हैं; इंटरनेट स्थिर होते ही यह एडमिन व सभी को स्वतः दिखेगी।";
        showToast("⚠️ प्रोफ़ाइल फ़ोन में सुरक्षित — क्लाउड सिंक पुनः प्रयास होगा");
        setTimeout(function() { if (typeof window.kcFlushPendingCloudWritesNow === "function") window.kcFlushPendingCloudWritesNow(false); }, 3500);
      }
      var pdv = document.getElementById("poet-detail-view");
      if (pdv && pdv.style.display !== "none" && typeof renderPoetDetail === "function") {
        try { renderPoetDetail(name); } catch (e) {}
      }
      if (typeof renderMyCorner === "function") { try { renderMyCorner(); } catch (e) {} }
      renderAll();
      renderSubmitModal();
    });
  };

  /* ---------------- 2. ADMIN QUICK EDIT ON EVERY POEM & EVERY PROFILE ---------------- */
  function canAdminQuickEdit() {
    if (typeof isCurrentUserAdmin === "function" && isCurrentUserAdmin()) return true;
    return !!(state && (state.adminUnlocked || state.isAdmin));
  }

  window.adminQuickEditPoem = function(poemId) {
    if (!canAdminQuickEdit()) { showToast("यह सुविधा केवल एडमिन के लिए है 👑"); return; }
    state.adminUnlocked = true;
    state.adminTab = "poems";
    state.editingPoemId = poemId;
    state.tempAdminPoemCover = ""; state.tempAdminPoemCoverCleared = false;
    try { closeModal("reader-modal", true); } catch (e) {}
    var am = document.getElementById("admin-modal");
    if (am) am.classList.add("open");
    renderAdminStudio();
    var body = document.getElementById("admin-body");
    if (body) body.scrollTop = 0;
  };

  window.adminQuickEditPoet = function(poetNameOrId) {
    if (!canAdminQuickEdit()) { showToast("यह सुविधा केवल एडमिन के लिए है 👑"); return; }
    var key = String(poetNameOrId || "").trim();
    var normK = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr(key) : key.toLowerCase();
    var cands = (state.poets || []).filter(function(x) {
      if (!x) return false;
      if (x.id === key || (x.name || "").trim() === key) return true;
      var xn = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr(x.name || "") : String(x.name || "").trim().toLowerCase();
      return !!(normK && xn && xn === normK);
    });
    if (cands.length > 1 && typeof window.kcProfileRichnessScore === "function") {
      cands.sort(function(a, b) { return window.kcProfileRichnessScore(b) - window.kcProfileRichnessScore(a); });
    }
    var pt = cands[0] || null;
    if (!pt && key) {
      // Auto-register auto-derived poet so admin can edit & save full profile seamlessly
      pt = { id: "poet_" + Date.now(), name: key, city: "काव्य चौपाल रचनाकार", photo: "", bio: "", views: 0 };
      state.poets.push(pt);
      cloudSaveDoc("poets", pt.id, pt);
    }
    if (!pt) { showToast("कवि प्रोफ़ाइल नहीं मिली"); return; }
    state.adminUnlocked = true;
    var am = document.getElementById("admin-modal");
    if (am) am.classList.add("open");
    if (typeof editPoet === "function") {
      editPoet(pt.id);
    } else {
      state.adminTab = "poets";
      state.editingPoetId = pt.id;
      state.tempPoetPhoto = pt.photo || "";
      renderAdminStudio();
      var body = document.getElementById("admin-body");
      if (body) body.scrollTop = 0;
    }
  };

  // Inject Admin ✏️ एडिट button onto every Poem Card automatically
  var _prevPoemCardV49 = window.poemCard;
  if (typeof _prevPoemCardV49 === "function") {
    window.poemCard = function(p) {
      var html = _prevPoemCardV49(p);
      if (!canAdminQuickEdit() || !p || !p.id) return html;
      var editBtn = "<button type=\"button\" class=\"sm-btn\" style=\"padding:3px 9px; font-size:11px; border-color:var(--gold);\" onclick=\"event.stopPropagation(); adminQuickEditPoem(dec('" + arg(p.id) + "'))\">✏️ एडिट</button>";
      return html.replace("<button type=\"button\" class=\"fav-mini", "<div style=\"display:inline-flex; align-items:center; gap:5px;\">" + editBtn + "<button type=\"button\" class=\"fav-mini").replace("</button>\n    </div>", "</button></div>\n    </div>");
    };
  }

  // Inject Admin ✏️ एडिट button onto Poet Directory & Kavya Kosh Poet Cards
  function injectAdminEditButtonsOnPoetCards(containerId) {
    if (!canAdminQuickEdit()) return;
    var grid = document.getElementById(containerId);
    if (!grid) return;
    grid.querySelectorAll(".person-card").forEach(function(card) {
      if (card.querySelector(".kc-admin-poet-edit-btn")) return;
      var h3 = card.querySelector(".person-name");
      if (!h3) return;
      var nm = (h3.textContent || "").trim();
      if (!nm) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sm-btn kc-admin-poet-edit-btn";
      btn.style.cssText = "padding:3px 9px; font-size:11px; border-color:var(--gold); margin-left:4px;";
      btn.textContent = "✏️ एडिट";
      btn.onclick = function(ev) {
        ev.stopPropagation();
        adminQuickEditPoet(nm);
      };
      var meta = card.querySelector(".person-meta");
      if (meta) meta.appendChild(btn);
      else card.appendChild(btn);
    });
  }

  var _prevRenderPoetsDirV49 = window.renderPoetsDirectory;
  if (typeof _prevRenderPoetsDirV49 === "function") {
    window.renderPoetsDirectory = function() {
      _prevRenderPoetsDirV49();
      injectAdminEditButtonsOnPoetCards("poets-dir-grid");
    };
  }
  var _prevRenderKoshV49 = window.renderKavyaKoshTab;
  if (typeof _prevRenderKoshV49 === "function") {
    window.renderKavyaKoshTab = function() {
      _prevRenderKoshV49();
      injectAdminEditButtonsOnPoetCards("kosh-poets-grid");
    };
  }

  // Inject Admin ✏️ एडिट button inside Poet Detail view
  var _prevRenderPoetDetailV49 = window.renderPoetDetail;
  if (typeof _prevRenderPoetDetailV49 === "function") {
    window.renderPoetDetail = function(poetName) {
      _prevRenderPoetDetailV49(poetName);
      if (!canAdminQuickEdit()) return;
      var det = document.getElementById("poet-detail-view");
      if (!det || det.querySelector(".kc-admin-profile-edit-btn")) return;
      var hero = det.querySelector(".profile-hero");
      if (!hero) return;
      var row = document.createElement("div");
      row.style.cssText = "margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;";
      row.innerHTML = "<button type=\"button\" class=\"action-btn gold kc-admin-profile-edit-btn\" style=\"padding:7px 14px; font-size:12.5px;\" onclick=\"adminQuickEditPoet(dec('" + arg(poetName) + "'))\">👑 एडमिन: यह प्रोफ़ाइल एडिट करें</button>";
      hero.appendChild(row);
    };
  }

  // Inject Glossary Card + Admin ✏️ एडिट Button inside Reader Modal
  var _prevOpenReaderV49 = window.openReader;
  if (typeof _prevOpenReaderV49 === "function") {
    window.openReader = function(poemId) {
      _prevOpenReaderV49(poemId);
      var p = (state.poems || []).find(function(x) { return x.id === poemId; });
      var body = document.getElementById("reader-body");
      if (!p || !body) return;

      // 1. Add Admin quick-edit button inside mehfil-strip
      if (canAdminQuickEdit()) {
        var strip = body.querySelector(".mehfil-strip");
        if (strip && !strip.querySelector(".kc-reader-admin-edit")) {
          var ab = document.createElement("button");
          ab.type = "button";
          ab.className = "action-btn gold kc-reader-admin-edit";
          ab.style.cssText = "padding:5px 12px; font-size:12px; border-radius:99px;";
          ab.textContent = "✏️ रचना एडिट करें (एडमिन)";
          ab.onclick = function() { adminQuickEditPoem(p.id); };
          strip.appendChild(ab);
        }
      }

      // 2. Render dedicated Glossary Box (कठिन शब्दों के अर्थ) completely separate from poem content!
      if (p.glossary && p.glossary.trim() && !body.querySelector("#kc-reader-glossary-card")) {
        var paper = body.querySelector(".reader-paper");
        var textEl = paper ? paper.querySelector(".reader-text") : null;
        var gBox = document.createElement("details");
        gBox.id = "kc-reader-glossary-card";
        gBox.className = "kc-folder-card";
        gBox.style.cssText = "margin:12px 0 8px; text-align:left;";
        gBox.innerHTML =
          "<summary class=\"kc-folder-sum\" style=\"padding:9px 12px;\">" +
            "<span class=\"kc-folder-sum-title\" style=\"font-size:14px;\">📖 कवि द्वारा प्रदत्त शब्दार्थ देखें</span>" +
            "<span class=\"kc-folder-sum-meta\"><span>विकल्प</span><span class=\"kc-folder-chev\">▾</span></span>" +
          "</summary>" +
          "<div class=\"kc-folder-body font-literary\" style=\"font-size:13.5px; line-height:1.72; color:var(--text); white-space:pre-line;\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.glossary.trim(), p.language) : p.glossary.trim()) + "</div>";
        if (textEl) textEl.insertAdjacentElement("afterend", gBox);
        else if (paper) paper.appendChild(gBox);
      }
    };
  }

  /* ---------------- 3. UNLIMITED काव्य-पहेली (50+ BUILT-IN + ADMIN ADD + PREV/NEXT) ---------------- */
  var CUSTOM_RIDDLES_LS = "kavya_chaupal_custom_riddles_v1";
  var BUILTIN_RIDDLES_50 = [
    { q: "“रहिमन पानी राखिए, बिन पानी सब सून। पानी गए न ऊबरै, _____ मानुस चून॥”", opts: ["मोती", "हीरा", "सोना", "काया"], ans: 0, note: "रहीम दास का प्रसिद्ध दोहा: ‘मोती, मानुस, चून’ (श्लेष अलंकार)।" },
    { q: "‘दोहा’ छंद के विषम चरणों (1 व 3) में कितनी मात्राएँ होती हैं?", opts: ["11 मात्राएँ", "13 मात्राएँ", "16 मात्राएँ", "12 मात्राएँ"], ans: 1, note: "दोहा के विषम चरणों में 13 और सम चरणों में 11 मात्राएँ होती हैं।" },
    { q: "दोहा के विषम व सम चरणों को उलटने पर कौन-सा छंद बनता है?", opts: ["रोला", "चौपाई", "सोरठा", "बरवै"], ans: 2, note: "सोरठा (11+13) दोहा (13+11) का ठीक उलटा अर्द्धसम मात्रिक छंद है।" },
    { q: "चौपाई के प्रत्येक चरण में कितनी मात्राएँ होती हैं?", opts: ["14", "15", "16", "18"], ans: 2, note: "चौपाई 16 मात्राओं का सम मात्रिक छंद है; इसके अंत में २१ (गाल) वर्जित है।" },
    { q: "‘कुण्डलिया’ छंद किन दो छंदों के योग से बनता है?", opts: ["दोहा + रोला", "रोला + उल्लाला", "दोहा + चौपाई", "सोरठा + रोला"], ans: 0, note: "कुण्डलिया = 1 दोहा (2 दल) + 1 रोला (4 चरण) = 6 चरण।" },
    { q: "‘छप्पय’ छंद किन दो छंदों के संयोग से निर्मित होता है?", opts: ["दोहा + रोला", "रोला + उल्लाला", "चौपाई + दोहा", "गीतिका + रोला"], ans: 1, note: "छप्पय = 4 चरण रोला (24 मात्रा) + 2 दल उल्लाला (28/26 मात्रा)।" },
    { q: "‘सरसी’ और ‘सार’ छंद की मात्राओं में क्या अंतर है?", opts: ["दोनों 28 मात्रा के हैं", "सरसी 27 और सार 28 मात्रा", "सरसी 28 और सार 27 मात्रा", "सरसी 24 और सार 26 मात्रा"], ans: 1, note: "सरसी (16+11 = 27 मात्रा, अंत २१) तथा सार (16+12 = 28 मात्रा, अंत २२) दो भिन्न छंद हैं।" },
    { q: "‘विधाता छंद’ (बह्र-ए-हज़ज मुसम्मन सालिम) की मापनी क्या है?", opts: ["२१२२ × 4", "१२२२ × 4", "२२१२ × 4", "१२१२ × 4"], ans: 1, note: "विधाता छंद में 28 मात्राएँ (14+14 यति) और मापनी १२२२ × 4 होती है।" },
    { q: "‘गीतिका छंद’ में कुल कितनी मात्राएँ व कहाँ यति होती है?", opts: ["24 (11+13)", "26 (14+12)", "28 (16+12)", "27 (16+11)"], ans: 1, note: "गीतिका छंद 26 मात्रा (14+12 यति, मापनी २१२२×3+२१२) का मापनीयुक्त छंद है।" },
    { q: "‘हरिगीतिका’ (मुतफ़ाइलुन × 4) और ‘श्रीगीतिका’ (मुस्तफ़इलुन × 4) के प्रत्येक चरण में कितनी मात्राएँ होती हैं?", opts: ["26 मात्रा", "27 मात्रा", "28 मात्रा", "30 मात्रा"], ans: 2, note: "दोनों 28 मात्रा (16+12 यति) के मापनीयुक्त मात्रिक छंद हैं।" },
    { q: "“हो गई है पीर पर्वत-सी पिघलनी चाहिए”—इस प्रसिद्ध ग़ज़ल के रचयिता कौन हैं?", opts: ["मिर्ज़ा ग़ालिब", "दुष्यंत कुमार", "निदा फ़ाज़ली", "गोपाल दास ‘नीरज’"], ans: 1, note: "यह दुष्यंत कुमार के प्रसिद्ध संग्रह ‘साये में धूप’ की कालजयी ग़ज़ल है।" },
    { q: "“मैं नीर भरी दुख की बदली”—यह पंक्ति किस कवयित्री की है?", opts: ["सुभद्रा कुमारी चौहान", "मीराबाई", "महादेवी वर्मा", "अनामिका"], ans: 2, note: "आधुनिक मीरा महादेवी वर्मा की प्रसिद्ध छायावादी कविता।" },
    { q: "‘बरवै’ छंद के विषम व सम चरणों में क्रमशः कितनी मात्राएँ होती हैं?", opts: ["13 + 11", "12 + 7", "15 + 13", "11 + 13"], ans: 1, note: "बरवै (12+7 = 19 मात्रा) अवधी का अत्यंत मधुर अर्द्धसम मात्रिक छंद है।" },
    { q: "‘मुक्तक’ की 4 पंक्तियों में कौन-सी पंक्ति अतुकांत रखी जाती है?", opts: ["पहली", "दूसरी", "तीसरी", "चौथी"], ans: 2, note: "मुक्तक (AABA) में 1, 2 व 4 पंक्तियाँ तुकांत तथा तीसरी पंक्ति अतुकांत होती है।" },
    { q: "ग़ज़ल के पहले शेर को, जिसके दोनों मिसरे तुकांत होते हैं, क्या कहते हैं?", opts: ["मक़्ता", "मतला", "क़ता", "तख़ल्लुस"], ans: 1, note: "ग़ज़ल का प्रथम शेर ‘मतला’ कहलाता है; दोनों मिसरों में क़ाफ़िया व रदीफ़ होते हैं।" },
    { q: "ग़ज़ल के अंतिम शेर को, जिसमें शायर अपना उपनाम रखता है, क्या कहते हैं?", opts: ["मतला", "मिसरा-ए-ऊला", "मक़्ता", "हुस्न-ए-मतला"], ans: 2, note: "उपनाम (तख़ल्लुस) युक्त अंतिम शेर ‘मक़्ता’ कहलाता है।" },
    { q: "‘मनहरण घनाक्षरी’ कवित्त के प्रत्येक चरण में कितने वर्ण होते हैं?", opts: ["28 वर्ण", "31 वर्ण", "32 वर्ण", "33 वर्ण"], ans: 1, note: "मनहरण घनाक्षरी में 31 वर्ण (16+15 यति) व चरणांत में गुरु (२) अनिवार्य होता है (अंत में लघु-गुरु १२ श्रेष्ठ माना जाता है)।" },
    { q: "‘हाइकु’ विधा की तीन पंक्तियों का वर्ण-क्रम क्या होता है?", opts: ["5-7-5", "7-5-7", "5-5-7", "6-7-6"], ans: 0, note: "हाइकु जापानी मूल की 17 वर्णों (5+7+5) की बिंब-प्रधान वर्णिक विधा है।" },
    { q: "उच्चारण के आधार पर ‘पटल’ शब्द का लघु-गुरु भार क्या होगा?", opts: ["111", "12", "21", "22"], ans: 1, note: "‘पटल’ को ‘प-टल’ पढ़ा जाता है, अतः इसका वाचिक भार १-२ (12) होता है।" },
    { q: "उच्चारण के आधार पर ‘अनवरत’ शब्द का लघु-गुरु क्रम क्या होगा?", opts: ["1111", "122", "212", "221"], ans: 2, note: "‘अनवरत’ को ‘अन-व-रत’ पढ़ा जाता है, अतः इसका वाचिक भार २-१-२ (212) होता है।" },
    { q: "“बुंदेले हरबोलों के मुँह हमने सुनी कहानी थी”—किसकी रचना है?", opts: ["महादेवी वर्मा", "सुभद्रा कुमारी चौहान", "माखनलाल चतुर्वेदी", "रामधारी सिंह ‘दिनकर’"], ans: 1, note: "सुभद्रा कुमारी चौहान की कालजयी वीर रस कविता ‘झाँसी की रानी’।" },
    { q: "‘रोला’ छंद में कुल कितनी मात्राएँ व किस स्थान पर यति होती है?", opts: ["24 (11+13)", "24 (13+11)", "24 (14+10)", "26 (14+12)"], ans: 0, note: "रोला सम मात्रिक छंद है—24 मात्रा, 11 व 13 पर यति।" },
    { q: "‘रूपमाला / मदन’ छंद में यति कहाँ होती है?", opts: ["11+13", "14+10", "12+12", "16+8"], ans: 1, note: "रूपमाला 24 मात्रा का सम मात्रिक छंद है—14 व 10 पर यति, आदि व अंत में २१।" },
    { q: "‘आल्हा / बीर’ छंद के प्रत्येक चरण में कितनी मात्राएँ होती हैं?", opts: ["28", "30", "31", "32"], ans: 2, note: "बीर/आल्ह छंद में 31 मात्राएँ (16+15 यति, चरणांत २१) होती हैं।" },
    { q: "‘त्रिभंगी’ छंद में 32 मात्राओं की यति व्यवस्था क्या है?", opts: ["16+16", "10+8+8+6", "8+8+8+8", "12+10+10"], ans: 1, note: "त्रिभंगी में 10, 8, 8, 6 पर यति तथा चरणांत में गुरु (२) होता है।" },
    { q: "“कनक-कनक ते सौ गुनी, मादकता अधिकाय”—यहाँ कौन-सा अलंकार है?", opts: ["उपमा", "यमक", "रूपक", "अनुप्रास"], ans: 1, note: "‘कनक’ शब्द दो बार भिन्न अर्थों (सोना व धतूरा) में आया है—अतः यमक अलंकार।" },
    { q: "‘श्रृंगार रस’ का स्थायी भाव क्या है?", opts: ["उत्साह", "शोक", "रति", "विस्मय"], ans: 2, note: "श्रृंगार रस को ‘रसराज’ कहा जाता है और इसका स्थायी भाव ‘रति’ है।" },
    { q: "‘वीर रस’ का स्थायी भाव क्या है?", opts: ["क्रोध", "उत्साह", "भय", "निर्वेद"], ans: 1, note: "वीर रस का स्थायी भाव ‘उत्साह’ है।" },
    { q: "‘शान्त रस’ का स्थायी भाव क्या होता है?", opts: ["निर्वेद (शम)", "जुगुप्सा", "हास", "शोक"], ans: 0, note: "शान्त रस का स्थायी भाव ‘निर्वेद’ या ‘शम’ माना गया है।" },
    { q: "काव्यशास्त्र में छंद के वर्णिक गणों की संख्या कितनी है?", opts: ["6", "7", "8", "10"], ans: 2, note: "आठ गण होते हैं—‘यमाताराजभानसलगा’ सूत्र से य, म, त, र, ज, भ, न, स।" },
    { q: "‘यमाताराजभानसलगा’ सूत्र के अनुसार ‘जगण’ (जभान) का रूप क्या है?", opts: ["122", "121", "212", "112"], ans: 1, note: "ज-भा-न = लघु-गुरु-लघु (१२१)।" },
    { q: "‘यगण’ (यमाता) का लघु-गुरु क्रम क्या होता है?", opts: ["122", "221", "212", "222"], ans: 0, note: "य-मा-ता = लघु-गुरु-गुरु (१२२)।" },
    { q: "“कामायनी” महाकाव्य के रचयिता कौन हैं?", opts: ["निराला", "जयशंकर प्रसाद", "मैथिलीशरण गुप्त", "अयोध्यासिंह उपाध्याय ‘हरिऔध’"], ans: 1, note: "‘कामायनी’ छायावाद के प्रमुख स्तंभ जयशंकर प्रसाद का 15 सर्गों का महाकाव्य है।" },
    { q: "“रश्मिरथी” खंडकाव्य किस कवि की अमर कृति है?", opts: ["रामधारी सिंह ‘दिनकर’", "सूर्यकांत त्रिपाठी ‘निराला’", "हरिवंशराय बच्चन", "सुमित्रानंदन पंत"], ans: 0, note: "राष्ट्रकवि रामधारी सिंह ‘दिनकर’ ने कर्ण के जीवन पर ‘रश्मिरथी’ रचा।" },
    { q: "“साकेत” महाकाव्य के रचयिता कौन हैं?", opts: ["जयशंकर प्रसाद", "मैथिलीशरण गुप्त", "तुलसीदास", "सियारामशरण गुप्त"], ans: 1, note: "राष्ट्रकवि मैथिलीशरण गुप्त ने उर्मिला को केंद्र में रखकर ‘साकेत’ रचा।" },
    { q: "“मधुशाला” किस प्रसिद्ध कवि का काव्य-संग्रह है?", opts: ["गोपाल दास ‘नीरज’", "हरिवंशराय बच्चन", "भगवतीचरण वर्मा", "अज्ञेय"], ans: 1, note: "हरिवंशराय बच्चन की ‘मधुशाला’ (1935) हिंदी साहित्य की सर्वाधिक लोकप्रिय कृतियों में है।" },
    { q: "‘सारस छंद’ (24 मात्रा • 12+12 यति) की मापनी क्या है?", opts: ["२११२ × 4", "१२१२ × 4", "२१२२ × 4", "१२२२ × 4"], ans: 0, note: "सारस छंद में २११२ (गाललगा / फ़ाइलतुन) की चार आवृत्तियाँ होती हैं।" },
    { q: "‘मधुमालती छंद’ (14 मात्रा) की मापनी क्या होती है?", opts: ["१२२२ × 2", "२१२२ × 2", "२२१२ × 2", "१२२ × 3"], ans: 2, note: "मधुमालती में २२१२ × 2 (मुस्तफ़इलुन × 2) मापनी होती है।" },
    { q: "‘विजात छंद’ (14 मात्रा) की मापनी क्या है?", opts: ["१२२२ × 2", "२१२२ × 2", "२२१२ × 2", "२१२ × 2"], ans: 0, note: "विजात छंद (14 मात्रा) की मापनी १२२२ × 2 (मुफ़ाईलुन × 2) होती है।" },
    { q: "‘मनोरम छंद’ (14 मात्रा) की मापनी क्या है?", opts: ["१२२२ × 2", "२१२२ × 2", "२२१२ × 2", "२११२ × 2"], ans: 1, note: "मनोरम छंद (14 मात्रा) की मापनी २१२२ × 2 (फ़ाइलातुन × 2) होती है।" },
    { q: "‘पीयूष वर्ष / आनंद वर्धक’ छंद में कितनी मात्राएँ होती हैं?", opts: ["18 मात्रा", "19 मात्रा (10+9)", "20 मात्रा", "21 मात्रा"], ans: 1, note: "पीयूष वर्ष 19 मात्रा (10+9 यति, मापनी २१२२ २१२२ २१२) का छंद है।" },
    { q: "‘कुण्डलिनी’ छंद (दोहा + अर्धरोला) में कुल कितने चरण होते हैं?", opts: ["4 चरण", "6 चरण", "8 चरण", "2 चरण"], ans: 0, note: "आचार्य ओम नीरव सृजित कुण्डलिनी छंद 4 चरणों (दोहा + अर्धरोला) का होता है।" },
    { q: "‘चौपई / जयकरी’ छंद और ‘चौपाई’ छंद की मात्राओं में कितना अंतर है?", opts: ["चौपई 15, चौपाई 16", "चौपई 16, चौपाई 15", "दोनों 16", "चौपई 14, चौपाई 16"], ans: 0, note: "चौपई 15 मात्रा (अंत २१ अनिवार्य) तथा चौपाई 16 मात्रा (अंत २१ वर्जित) का छंद है।" },
    { q: "“अरे यायावर रहेगा याद” किस साहित्यकार की रचना है?", opts: ["प्रेमचंद", "सच्चिदानंद हीरानंद वात्स्यायन ‘अज्ञेय’", "धर्मवीर भारती", "फणीश्वरनाथ ‘रेणु’"], ans: 1, note: "यह अज्ञेय का प्रसिद्ध यात्रा-वृत्तांत है।" },
    { q: "“पूस की रात” और “ईदगाह” किस कथाकार की अमर कहानियाँ हैं?", opts: ["जयशंकर प्रसाद", "मुंशी प्रेमचंद", "भीष्म साहनी", "अमरकांत"], ans: 1, note: "कथा सम्राट मुंशी प्रेमचंद की विश्वप्रसिद्ध कहानियाँ।" },
    { q: "“चारु चन्द्र की चंचल किरणें खेल रही थीं जल-थल में”—किसकी पंक्ति है?", opts: ["मैथिलीशरण गुप्त", "सुमित्रानंदन पंत", "निराला", "दिनकर"], ans: 0, note: "मैथिलीशरण गुप्त के खंडकाव्य ‘पंचवटी’ की प्रसिद्ध पंक्ति (अनुप्रास अलंकार)।" },
    { q: "‘बिहारी छंद’ (22 मात्रा • 14+8 यति) किस उर्दू बहर के समतुल्य है?", opts: ["बह्र-ए-रमल", "बह्र-ए-हज़ज अख़रब मक्फ़ूफ़ महज़ूफ़", "बह्र-ए-कामिल", "बह्र-ए-ख़फ़ीफ़"], ans: 1, note: "बिहारी छंद की मापनी २२१ १२२१ १२२१ १२२ (मफ़ऊलु मुफ़ाईलु×2 फ़ऊलुन) है।" },
    { q: "‘वाचिक मापनी’ और ‘वर्णिक मापनी’ में मुख्य अंतर क्या है?", opts: ["वाचिक में 2=11 छूट है, वर्णिक में नहीं", "वर्णिक में 2=11 छूट है", "कोई अंतर नहीं", "दोनों में यति नहीं होती"], ans: 0, note: "मापनीयुक्त मात्रिक (वाचिक) में गुरु 2 की जगह 11 मान्य है, वर्णिक मापनी में कदापि नहीं।" },
    { q: "“पुष्प की अभिलाषा” (चाह नहीं मैं सुरबाला के गहनों में गूँथा जाऊँ) किसने लिखी?", opts: ["माखनलाल चतुर्वेदी", "सोहनलाल द्विवेदी", "बालकृष्ण शर्मा ‘नवीन’", "श्यामनारायण पाण्डेय"], ans: 0, note: "एक भारतीय आत्मा पं. माखनलाल चतुर्वेदी की कालजयी देशभक्ति कविता।" },
    { q: "“हज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले”—यह शेर किस बह्र/छंद में है?", opts: ["गीतिका छंद", "विधाता छंद (बह्र-ए-हज़ज मुसम्मन सालिम)", "सारस छंद", "बह्र-ए-ख़फ़ीफ़"], ans: 1, note: "मिर्ज़ा ग़ालिब का यह अमर शेर १२२२ × 4 (विधाता छंद / बह्र-ए-हज़ज) में है।" }
  ];

  if (!Array.isArray(state.customRiddles)) {
    state.customRiddles = safeParseJson(window.kcSafeGetLS(CUSTOM_RIDDLES_LS, "[]"), []);
  }
  function getAllRiddlesV49() {
    return (state.customRiddles || []).concat(BUILTIN_RIDDLES_50);
  }

  window.renderDailyRiddle = function() {
    var wrap = document.getElementById("daily-riddle-wrap"); if (!wrap) return;
    var all = getAllRiddlesV49();
    if (!all.length) { wrap.innerHTML = ""; return; }
    if (typeof state.riddleIdx !== "number" || state.riddleIdx < 0) state.riddleIdx = 0;
    var idxCur = ((state.riddleIdx % all.length) + all.length) % all.length;
    var r = all[idxCur];
    var labels = ["क", "ख", "ग", "घ"];
    wrap.innerHTML =
      "<div class=\"riddle-card\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:8px;\">" +
          "<span class=\"genre-tag\">🧩 काव्य-पहेली (" + (idxCur + 1) + " / " + all.length + ")</span>" +
          "<div style=\"display:inline-flex; gap:5px; align-items:center; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"sm-btn\" onclick=\"prevDailyRiddle()\">⬅️ पिछली</button>" +
            "<button type=\"button\" class=\"sm-btn\" onclick=\"nextDailyRiddle()\">अगली ➡️</button>" +
            (canAdminQuickEdit() ? "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"openAddRiddleModal()\">➕ जोड़ें</button>" : "") +
          "</div>" +
        "</div>" +
        "<div class=\"font-literary\" style=\"font-size:14.5px; font-weight:600; line-height:1.6;\">" + esc(r.q) + "</div>" +
        "<div class=\"riddle-opts\">" +
          r.opts.map(function(opt, idx) {
            var cls = state.riddleAnswered !== null ? (idx === r.ans ? "correct" : (idx === state.riddleAnswered ? "wrong" : "")) : "";
            return "<button type=\"button\" class=\"riddle-opt-btn " + cls + "\" onclick=\"answerDailyRiddle(" + idx + ")\">" + labels[idx] + ". " + esc(opt) + "</button>";
          }).join("") +
        "</div>" +
        (state.riddleAnswered !== null ? ("<div style=\"margin-top:9px; font-size:12.5px; color:var(--primary); font-weight:600; line-height:1.55;\">💡 " + esc(r.note) + "</div>") : "") +
      "</div>";
  };

  window.prevDailyRiddle = function() {
    var all = getAllRiddlesV49();
    state.riddleIdx = (((state.riddleIdx || 0) - 1) + all.length) % all.length;
    state.riddleAnswered = null;
    renderDailyRiddle();
  };
  window.nextDailyRiddle = function() {
    var all = getAllRiddlesV49();
    state.riddleIdx = ((state.riddleIdx || 0) + 1) % all.length;
    state.riddleAnswered = null;
    renderDailyRiddle();
  };

  /* ---------------- 4. UNLIMITED साहित्यकार विशेष (55+ BUILT-IN + ADMIN ADD + PREV/NEXT) ---------------- */
  var CUSTOM_SAHITYAKARS_LS = "kavya_chaupal_custom_sahityakars_v1";
  var BUILTIN_SAHITYAKAR_55 = [
    // जनवरी
    { m: 1, d: 1,  name: "उदय प्रकाश", era: "1952–", note: "साहित्य अकादमी सम्मानित कवि एवं कथाकार", line: "जो चीज़ें बहुत क़रीब से देखी जाती हैं,\nवे अक्सर अपनी असली शक्ल खो देती हैं।" },
    { m: 1, d: 4,  name: "गोपाल दास 'नीरज'", era: "1925–2018", note: "पद्मभूषण महाकवि एवं अमर गीतकार", line: "कारवाँ गुज़र गया, गुबार देखते रहे,\nहम खड़े-खड़े यहाँ, बहार देखते रहे।\nनींद भी खुली न थी कि हाय धूप ढल गई,\nपाँव जब तलक उठे कि ज़िन्दगी फिसल गई।" },
    { m: 1, d: 8,  name: "मोहन राकेश", era: "1925–1972", note: "नई कहानी व आधुनिक हिंदी नाटक के शिखर पुरुष", line: "आषाढ़ का एक दिन फिर मन के आँगन में उतर आया,\nशब्दों की मर्यादा में संवेदना का दीप जलाया।" },
    { m: 1, d: 11, name: "राहुल द्विवेदी 'स्मित'", era: "1987–", note: "कवि एवं संस्थापक — काव्य चौपाल", line: "साँझ की मैं देहरी पर प्राण देकर जा रहा था,\nरात्रि के सूने प्रहर में प्राण लेकर आ गये तुम।\nशब्द जहाँ संवाद बनें, और भाव जहाँ उत्सव हों,\nमौन की उन घाटियों में गान लेकर आ गये तुम।" },
    { m: 1, d: 12, name: "स्वामी विवेकानन्द", era: "1863–1902", note: "युगद्रष्टा दार्शनिक एवं प्रेरक साहित्यकार", line: "उठो, जागो और तब तक मत रुको,\nजब तक लक्ष्य की प्राप्ति न हो जाए।" },
    { m: 1, d: 13, name: "शमशेर बहादुर सिंह", era: "1911–1993", note: "कवियों के कवि • नई कविता के स्तम्भ", line: "बात बोलेगी, हम नहीं,\nभेद खोलेगी बात ही।" },
    { m: 1, d: 14, name: "कैफ़ी आज़मी", era: "1919–2002", note: "प्रगतिशील शायर एवं गीतकार", line: "कर चले हम फ़िदा जान-ओ-तन साथियो,\nअब तुम्हारे हवाले वतन साथियो।" },
    { m: 1, d: 15, name: "राहत इंदौरी", era: "1950–2020", note: "लोकप्रिय शायर एवं मंच-कवि", line: "लगेगी आग तो आएँगे घर कई ज़द में,\nयहाँ पे सिर्फ़ हमारा मकान थोड़ी है।" },
    { m: 1, d: 17, name: "जावेद अख़्तर", era: "1945–", note: "पद्मभूषण शायर एवं गीतकार", line: "किधर जाते हैं सब, कोई नहीं जानता,\nमगर एक दीप उम्मीद का हर रात जलता है।" },
    { m: 1, d: 18, name: "पण्डित जगन्नाथदास 'रत्नाकर'", era: "1866–1932", note: "ब्रजभाषा के श्रेष्ठ आधुनिक महाकवि", line: "भेजे मनभावन के ऊधव के आवन की,\nसुधि ब्रज-गाँवनि मैं पावन जबै लगी।" },
    { m: 1, d: 21, name: "अमृतलाल नागर", era: "1916–1990", note: "लखनऊ के कालजयी उपन्यासकार (मानस का हंस)", line: "बूँद और समुद्र का यह अद्भुत संगम ही जीवन है,\nजहाँ हर व्यक्ति में सम्पूर्ण समाज धड़कता है।" },
    { m: 1, d: 24, name: "डॉ० रामकुमार वर्मा", era: "1905–1990", note: "हिंदी एकांकी के जनक एवं छायावादी कवि", line: "दीपदान की ज्योति में त्याग का अमर संदेश है,\nसंस्कृति की रक्षा में ही मानवता का परिवेश है।" },
    { m: 1, d: 30, name: "जयशंकर प्रसाद", era: "1889–1937", note: "छायावाद के प्रवर्तक • कामायनीकार", line: "हिमाद्रि तुंग श्रृंग से प्रबुद्ध शुद्ध भारती,\nस्वयंप्रभा समुज्ज्वला स्वतंत्रता पुकारती।\nअमर्त्य वीर पुत्र हो, दृढ़-प्रतिज्ञ सोच लो,\nप्रशस्त पुण्य पंथ है, बढ़े चलो, बढ़े चलो!" },
    // फ़रवरी
    { m: 2, d: 1,  name: "रमानाथ अवस्थी", era: "1924–2002", note: "सजल गीतों के अप्रतिम रचनाकार", line: "रात और दिन का यही तो फ़ासला है,\nचाँदनी में भी कोई तन्हा खड़ा है।" },
    { m: 2, d: 4,  name: "पण्डित भीमसेन / साहित्य स्मरण — नीरज प्रसंग", era: "साहित्य स्मरण", note: "भारतीय वाङ्मय एवं काव्य साधना", line: "शब्द जब संवेदना के दीप बन जलते हैं,\nतब अंधेरे पथ स्वयं ही उजियारे में ढलते हैं।" },
    { m: 2, d: 6,  name: "कवि प्रदीप", era: "1915–1998", note: "राष्ट्रकवि एवं दादासाहेब फाल्के सम्मानित गीतकार", line: "ऐ मेरे वतन के लोगो, ज़रा आँख में भर लो पानी,\nजो शहीद हुए हैं उनकी, ज़रा याद करो क़ुरबानी।" },
    { m: 2, d: 13, name: "फ़ैज़ अहमद फ़ैज़", era: "1911–1984", note: "प्रसिद्ध क्रांतिकारी शायर", line: "नहीं निगाह में मंज़िल तो जुस्तजू ही सही,\nनहीं विसाल मयस्सर तो आरज़ू ही सही।" },
    { m: 2, d: 15, name: "बशीर बद्र", era: "1935–", note: "पद्मश्री उर्दू ग़ज़लकार", line: "उजाले अपनी यादों के हमारे साथ रहने दो,\nन जाने किस गली में ज़िंदगी की शाम हो जाए।" },
    { m: 2, d: 17, name: "सूर्यकांत त्रिपाठी 'निराला'", era: "1899–1961", note: "छायावाद के शलाका पुरुष", line: "वर दे, वीणावादिनी वर दे!\nप्रिय स्वतंत्र रव अमृत मंत्र नव भारत में भर दे।\nकाट अंध उर के बंधन स्तर,\nबहा जननि, ज्योतिर्मय निर्झर!" },
    { m: 2, d: 18, name: "कृष्णा सोबती", era: "1925–2019", note: "ज्ञानपीठ सम्मानित कथाकार (ज़िन्दगीनामा)", line: "ज़िन्दगीनामा केवल अक्षरों की कहानी नहीं,\nयह समय और संस्कृति की जीवंत धड़कन है।" },
    { m: 2, d: 22, name: "सोहनलाल द्विवेदी", era: "1906–1988", note: "राष्ट्रीय चेतना के महाकवि", line: "लहरों से डर कर नौका पार नहीं होती,\nकोशिश करने वालों की कभी हार नहीं होती।" },
    { m: 2, d: 24, name: "कविवर रसलीन", era: "1699–1750", note: "रीतिकाल के अमर दोहाकार", line: "अमिय हलाहल मदभरे, सेत स्याम रतनार,\nजियत मरत झुकि झुकि परत, जेहि चितवत इक बार।" },
    // मार्च
    { m: 3, d: 4,  name: "फणीश्वरनाथ 'रेणु'", era: "1921–1977", note: "आंचलिक उपन्यासकार (मैला आँचल)", line: "धरती की सोंधी गंध और लोकजीवन का मर्म ही,\nसच्चे भारतीय साहित्य की आत्मा है।" },
    { m: 3, d: 7,  name: "सच्चिदानंद हीरानंद वात्स्यायन 'अज्ञेय'", era: "1911–1987", note: "ज्ञानपीठ सम्मानित • प्रयोगवाद के प्रवर्तक", line: "यह दीप अकेला स्नेह भरा,\nहै गर्व भरा मदमाता, पर इसको भी पंक्ति को दे दो।" },
    { m: 3, d: 8,  name: "साहिर लुधियानवी", era: "1921–1980", note: "प्रसिद्ध शायर एवं फ़िल्म गीतकार", line: "मैं पल दो पल का शायर हूँ,\nपल दो पल मेरी कहानी है।" },
    { m: 3, d: 10, name: "अदम गोंडवी", era: "1947–2011", note: "जनचेतना के निर्भीक हिंदी ग़ज़लकार", line: "तुम्हारी फ़ाइलों में गाँव का मौसम गुलाबी है,\nमगर ये आँकड़े झूठे हैं ये दावा किताबी है।" },
    { m: 3, d: 18, name: "रफ़ीक शादानी", era: "1934–2010", note: "अवधी व उर्दू के लोक-व्यंग्यकार", line: "हँसी-हँसी में समाज की सच्चाई कह जाना,\nयही तो सच्चे लोककवि की पहचान है।" },
    { m: 3, d: 22, name: "जगदीश गुप्त", era: "1924–2001", note: "नई कविता आंदोलन के प्रमुख स्तम्भ", line: "सच हम नहीं, सच तुम नहीं,\nसच है सतत संघर्ष ही।" },
    { m: 3, d: 26, name: "महादेवी वर्मा", era: "1907–1987", note: "ज्ञानपीठ सम्मानित • आधुनिक मीरा", line: "मैं नीर भरी दुख की बदली!\nपरिचय इतना इतिहास यही,\nउमड़ी कल थी मिट आज चली!" },
    { m: 3, d: 29, name: "भवानीप्रसाद मिश्र", era: "1913–1985", note: "गांधीवादी सहज-कविता के शिल्पी", line: "जी हाँ हुज़ूर, मैं गीत बेचता हूँ,\nमैं तरह-तरह के गीत बेचता हूँ।" },
    // अप्रैल
    { m: 4, d: 1,  name: "केदारनाथ अग्रवाल", era: "1911–2000", note: "प्रगतिवादी काव्यधारा के अमर कवि", line: "बसंती हवा हूँ, सुनो बात मेरी,\nअनोखी हवा हूँ, बड़ी बावली हूँ!" },
    { m: 4, d: 3,  name: "मन्नू भंडारी", era: "1931–2021", note: "हिंदी कथा साहित्य की सशक्त हस्ताक्षर", line: "मौन की दीवारें जब शब्दों से टूटती हैं,\nतभी संवेदना को नया आकाश मिलता है।" },
    { m: 4, d: 4,  name: "माखनलाल चतुर्वेदी", era: "1889–1968", note: "एक भारतीय आत्मा • प्रथम साहित्य अकादमी विजेता", line: "चाह नहीं मैं सुरबाला के गहनों में गूँथा जाऊँ,\nमुझे तोड़ लेना वनमाली, उस पथ पर देना तुम फेंक,\nमातृभूमि पर शीश चढ़ाने, जिस पथ जावें वीर अनेक!" },
    { m: 4, d: 9,  name: "महापण्डित राहुल सांकृत्यायन", era: "1893–1963", note: "हिंदी यात्रा-साहित्य के पितामह", line: "सैर कर दुनिया की ग़ाफ़िल, ज़िन्दगानी फिर कहाँ,\nज़िन्दगानी गर रही तो नौजवानी फिर कहाँ।" },
    { m: 4, d: 15, name: "अयोध्यासिंह उपाध्याय 'हरिऔध'", era: "1865–1947", note: "खड़ी बोली के प्रथम महाकाव्य 'प्रियप्रवास' के रचयिता", line: "दिवस का अवसान समीप था,\nगगन था कुछ लोहित हो चला।\nतरु-शिखा पर थी अब राजती,\nकमलिनी-कुल-वल्लभ की प्रभा।" },
    { m: 4, d: 16, name: "चंद्रभूषण त्रिवेदी 'रमई काका'", era: "1915–1982", note: "अवधी लोककाव्य के अमर हास्य-व्यंग्यकार", line: "अवधी की मिठास और गाँव की चौपाल,\nहर पंक्ति में बसता है जीवन का सुर-ताल।" },
    { m: 4, d: 20, name: "गोपाल सिंह नेपाली", era: "1911–1963", note: "प्रकृति व राष्ट्रप्रेम के ओजस्वी गीतकार", line: "मेरा धन है स्वाधीन कलम,\nलिखता हूँ मैं आज़ाद ग़ज़ल।" },
    { m: 4, d: 28, name: "सुदामा पाण्डेय 'धूमिल'", era: "1936–1975", note: "साठोत्तरी कविता के क्रांतिकारी स्वर", line: "कविता भाषा में आदमी होने की तमीज़ है।" },
    // मई
    { m: 5, d: 7,  name: "गुरुदेव रवीन्द्रनाथ टैगोर", era: "1861–1941", note: "नोबेल पुरस्कार विजेता विश्वकवि", line: "यदि तोर डाक शुने केउ ना आसे,\nतबे एकला चलो रे!" },
    { m: 5, d: 15, name: "आचार्य महावीरप्रसाद द्विवेदी", era: "1864–1938", note: "द्विवेदी युग के प्रवर्तक एवं सरस्वती संपादक", line: "ज्ञान-राशि के संचित कोष का ही नाम साहित्य है।" },
    { m: 5, d: 16, name: "महाकवि रसखान", era: "1548–1628", note: "कृष्णभक्ति के अनुपम सवैयाकार", line: "मानुष हौं तो वही रसखानि, बसौं ब्रज गोकुल गाँव के ग्वारन,\nजो पसु हौं तो कहा बस मेरो, चरौं नित नंद की धेनु मँझारन।" },
    { m: 5, d: 18, name: "उदय प्रताप सिंह", era: "1932–", note: "वरिष्ठ हिंदी गीतकार एवं मंच-कवि", line: "न तेरा है न मेरा है, यह हिन्दुस्तान सबका है,\nनहीं समझी गई ये बात तो नुक़सान सबका है।" },
    { m: 5, d: 20, name: "सुमित्रानंदन पंत", era: "1900–1977", note: "प्रकृति के सुकुमार कवि • प्रथम हिंदी ज्ञानपीठ विजेता", line: "छोड़ द्रुमों की मृदु छाया,\nतोड़ प्रकृति से भी माया,\nबाले! तेरे बाल-जाल में कैसे उलझा दूँ लोचन?" },
    { m: 5, d: 21, name: "शरद जोशी", era: "1931–1991", note: "हिंदी व्यंग्य साहित्य के शिखर पुरुष", line: "व्यंग्य केवल हँसाने की कला नहीं,\nवह समय के सच को आईना दिखाने का साहस है।" },
    { m: 5, d: 29, name: "कन्हैयालाल मिश्र 'प्रभाकर'", era: "1906–1995", note: "श्रेष्ठ ललित निबंधकार एवं पत्रकार", line: "ज़िन्दगी मुस्कुराई तब, जब कलम ने सत्य का हाथ थामा।" },
    // जून
    { m: 6, d: 1,  name: "डॉ० कुँवर बेचैन", era: "1942–2021", note: "गीत व ग़ज़ल के अद्वितीय हस्ताक्षर", line: "नदी की धार से हटकर किनारे पर न जा बैठो,\nभँवर से जूझने का हौसला हर पल नया रखो।" },
    { m: 6, d: 10, name: "अनीता सिन्हा 'बालमन'", era: "1958–", note: "वरिष्ठ बाल साहित्यकार • काव्य चौपाल परिवार", line: "तितली के पर रंग रँगीले, बच्चों का मन पावन है,\nबाल-साहित्य की हर पंक्ति में खुशियों का ही सावन है।" },
    { m: 6, d: 14, name: "संत कबीरदास", era: "1398–1518", note: "निर्गुण भक्तिधारा के युगप्रवर्तक महाकवि", line: "कबिरा खड़ा बाज़ार में, माँगे सबकी ख़ैर,\nना काहू से दोस्ती, ना काहू से बैर।\nपोथी पढ़ि पढ़ि जग मुआ, पंडित भया न कोय,\nढाई आखर प्रेम का, पढ़े सो पंडित होय।" },
    { m: 6, d: 27, name: "बंकिमचंद्र चट्टोपाध्याय", era: "1838–1894", note: "राष्ट्रगीत 'वन्दे मातरम्' के अमर रचयिता", line: "वन्दे मातरम्! सुजलां सुफलां मलयजशीतलाम्,\nशस्यश्यामलां मातरम्!" },
    { m: 6, d: 30, name: "बाबा नागार्जुन", era: "1911–1998", note: "जनचेतना के महाकवि एवं यात्री", line: "कई दिनों तक चूल्हा रोया, चक्की रही उदास,\nकई दिनों तक कानी कुतिया सोई उनके पास।\nदाने आए घर के अंदर कई दिनों के बाद,\nचमक उठी घर भर की आँखें कई दिनों के बाद!" },
    // जुलाई
    { m: 7, d: 1,  name: "डॉ० कुँवर बेचैन स्मरण / डॉ० राही मासूम रज़ा", era: "1927–1992", note: "प्रख्यात कथाकार एवं गीतकार", line: "मैं समय हूँ, जो हर युग की गाथा अपने शब्दों में सँजोता हूँ।" },
    { m: 7, d: 7,  name: "चंद्रधर शर्मा 'गुलेरी'", era: "1883–1922", note: "'उसने कहा था' के अमर कथाकार", line: "तेरी कुड़माई हो गई? — हिंदी कहानी का सबसे मार्मिक स्वर।" },
    { m: 7, d: 10, name: "अशोक चक्रधर", era: "1951–", note: "पद्मश्री हास्य-व्यंग्य कवि एवं भाषाविद्", line: "शब्दों की मुस्कान से जब सत्य निखरता है,\nतब हास्य भी गहन दर्शन बन उभरता है।" },
    { m: 7, d: 14, name: "नामवर सिंह", era: "1926–2019", note: "हिंदी आलोचना के शिखर पुरुष", line: "दूसरी परंपरा की खोज ही साहित्य को जीवंत बनाती है।" },
    { m: 7, d: 19, name: "केदारनाथ सिंह", era: "1934–2018", note: "ज्ञानपीठ सम्मानित हिंदी कवि", line: "जाना कि सबसे ख़तरनाक चीज़ है,\nएक सुंदर शब्द का अनसुना रह जाना।" },
    { m: 7, d: 20, name: "श्याम नारायण पाण्डेय", era: "1907–1991", note: "वीर रस के महाकवि ('हल्दीघाटी' रचयिता)", line: "रणबीच चौकड़ी भर-भर कर, चेतक बन गया निराला था,\nराणाप्रताप के घोड़े से, पड़ गया हवा का पाला था!" },
    { m: 7, d: 24, name: "वसीम बरेलवी", era: "1940–", note: "सुप्रसिद्ध उर्दू व हिंदी मंचीय शायर", line: "उसूलों पे जहाँ आँच आए टकराना ज़रूरी है,\nजो ज़िंदा हों तो फिर ज़िंदा नज़र आना ज़रूरी है।" },
    { m: 7, d: 29, name: "सुरेन्द्र शर्मा", era: "1945–", note: "पद्मश्री हास्य कवि", line: "चार लाइना सुना रया हूँ — जीवन में हँसी का दीप जलाए रखिए।" },
    { m: 7, d: 31, name: "उपन्यास सम्राट मुंशी प्रेमचंद", era: "1880–1936", note: "कथा सम्राट (गोदान, गबन, मानसरोवर)", line: "साहित्य राजनीति के आगे चलने वाली मशाल है,\nजो समाज को सत्य, करुणा और समता का मार्ग दिखाती है।" },
    // अगस्त
    { m: 8, d: 3,  name: "राष्ट्रकवि मैथिलीशरण गुप्त", era: "1886–1964", note: "साकेत व भारत-भारती के अमर रचयिता", line: "नर हो, न निराश करो मन को,\nकुछ काम करो, कुछ काम करो!\nजग में रह कर कुछ नाम करो,\nयह जन्म हुआ किस अर्थ अहो!" },
    { m: 8, d: 5,  name: "शिवमंगल सिंह 'सुमन'", era: "1915–2002", note: "पद्मभूषण ओजस्वी गीतकार", line: "क्या हार में क्या जीत में, किंचित नहीं भयभीत मैं,\nकर्तव्य पथ पर जो भी मिला, यह भी सही वह भी सही!\nवरदान नहीं माँगूँगा, हो कुछ पर हार नहीं मानूँगा!" },
    { m: 8, d: 8,  name: "भीष्म साहनी", era: "1915–2003", note: "पद्मभूषण कथाकार ('तमस' रचयिता)", line: "मानवीय संवेदना ही साहित्य का सबसे बड़ा धर्म है।" },
    { m: 8, d: 15, name: "स्वतंत्रता दिवस विशेष — भारतेंदु व राष्ट्रकाव्य", era: "15 अगस्त", note: "स्वाधीनता काव्य स्मरण", line: "विजयी विश्व तिरंगा प्यारा,\nझण्डा ऊँचा रहे हमारा!" },
    { m: 8, d: 16, name: "सुभद्रा कुमारी चौहान", era: "1904–1948", note: "वीर रस की अमर कवयित्री", line: "बुंदेले हरबोलों के मुँह हमने सुनी कहानी थी,\nखूब लड़ी मर्दानी वह तो झाँसी वाली रानी थी!" },
    { m: 8, d: 18, name: "गुलज़ार", era: "1934–", note: "ज्ञानपीठ व ऑस्कर सम्मानित कवि एवं गीतकार", line: "आपकी आँखों में कुछ महके हुए से राज़ हैं,\nआपसे भी ख़ूबसूरत आपके अंदाज़ हैं।" },
    { m: 8, d: 19, name: "आचार्य हजारीप्रसाद द्विवेदी", era: "1907–1979", note: "पद्मभूषण निबंधकार व साहित्य इतिहासकार", line: "अशोक का वृक्ष आज भी उसी मौज में है,\nजिसमें आज से दो हज़ार वर्ष पहले था।" },
    { m: 8, d: 20, name: "त्रिलोचन शास्त्री", era: "1917–2007", note: "सॉनेट के शिल्पी एवं प्रगतिशील कवि", line: "मुझे जगत जीवन का प्रेमी बना रहा है प्यार तुम्हारा।" },
    { m: 8, d: 22, name: "हरिशंकर परसाई", era: "1924–1995", note: "हिंदी व्यंग्य के युगप्रवर्तक", line: "सच्चा व्यंग्य जीवन से साक्षात्कार करता है और विसंगतियों को उजागर करता है।" },
    { m: 8, d: 28, name: "फ़िराक़ गोरखपुरी", era: "1896–1982", note: "ज्ञानपीठ सम्मानित महान शायर", line: "सर में सौदा भी नहीं, दिल में तमन्ना भी नहीं,\nलेकिन इस तर्क-ए-मोहब्बत का भरोसा भी नहीं।" },
    { m: 8, d: 29, name: "भगवतीचरण वर्मा", era: "1903–1981", note: "पद्मभूषण कवि एवं उपन्यासकार ('चित्रलेखा')", line: "हम दीवानों की क्या हस्ती, हैं आज यहाँ कल वहाँ चले,\nमस्ती का आलम साथ चला, हम धूल उड़ाते जहाँ चले!" },
    { m: 8, d: 30, name: "गीतकार शैलेंद्र", era: "1923–1966", note: "जनमन के अमर हिंदी गीतकार", line: "जीना इसी का नाम है — किसी की मुस्कुराहटों पे हो निसार,\nकिसी का दर्द मिल सके तो ले उधार!" },
    { m: 8, d: 31, name: "अमृता प्रीतम", era: "1919–2005", note: "ज्ञानपीठ सम्मानित कवयित्री एवं कथाकार", line: "अज्ज आखां वारिस शाह नूँ, कित्थों क़ब्रां विच्चों बोल।" },
    // सितम्बर
    { m: 9, d: 1,  name: "दुष्यंत कुमार", era: "1933–1975", note: "हिंदी ग़ज़ल के युगप्रवर्तक महाकवि", line: "हो गई है पीर पर्वत-सी पिघलनी चाहिए,\nइस हिमालय से कोई गंगा निकलनी चाहिए।\nमेरे सीने में नहीं तो तेरे सीने में सही,\nहो कहीं भी आग, लेकिन आग जलनी चाहिए!" },
    { m: 9, d: 4,  name: "सियारामशरण गुप्त", era: "1895–1963", note: "करुणा व गांधीवादी चेतना के कवि", line: "एक फूल की चाह में मानवता का अमर स्पंदन बसता है।" },
    { m: 9, d: 9,  name: "भारतेन्दु हरिश्चन्द्र", era: "1850–1885", note: "आधुनिक हिंदी साहित्य के पितामह", line: "निज भाषा उन्नति अहै, सब उन्नति को मूल,\nबिन निज भाषा-ज्ञान के, मिटत न हिय को सूल।" },
    { m: 9, d: 14, name: "हिंदी दिवस विशेष — राष्ट्रभाषा वंदना", era: "14 सितम्बर", note: "हिंदी भाषा उत्सव", line: "जन-जन की भाषा है हिंदी, भारत की आशा है हिंदी,\nजिसने पूरे देश को जोड़े रखा है, वह मज़बूत धागा है हिंदी!" },
    { m: 9, d: 15, name: "सर्वेश्वरदयाल सक्सेना", era: "1927–1983", note: "तीसरा सप्तक के प्रमुख हिंदी कवि", line: "लीक पर वे चलें जिनके चरण दुर्बल और हारे हैं,\nहमें तो जो हमारी यात्रा से बने ऐसे अनिर्मित पंथ प्यारे हैं।" },
    { m: 9, d: 18, name: "काका हाथरसी", era: "1906–1995", note: "पद्मश्री हास्यरस सम्राट", line: "अंतरपट में खोजिए, छिपा हुआ है खोट,\nमिल जाएगी आपको, बिल्कुल सही रिपोर्ट!" },
    { m: 9, d: 19, name: "कुँवर नारायण", era: "1927–2017", note: "ज्ञानपीठ सम्मानित कवि ('आत्मजयी')", line: "कविता एक खेल है बच्चों के बहाने,\nबाहर भीतर यह घर वह घर सब घर एक कर देने के माने।" },
    { m: 9, d: 23, name: "राष्ट्रकवि रामधारी सिंह 'दिनकर'", era: "1908–1974", note: "ज्ञानपीठ सम्मानित • ओज व पौरुष के महाकवि", line: "सच है, विपत्ति जब आती है, कायर को ही दहलाती है,\nसूरमा नहीं विचलित होते, क्षण एक नहीं धीरज खोते।\nविघ्नों को गले लगाते हैं, काँटों में राह बनाते हैं!" },
    // अक्टूबर
    { m: 10, d: 1,  name: "मजरूह सुल्तानपुरी", era: "1919–2000", note: "दादासाहेब फाल्के सम्मानित शायर", line: "मैं अकेला ही चला था जानिब-ए-मंज़िल मगर,\nलोग साथ आते गए और कारवाँ बनता गया।" },
    { m: 10, d: 4,  name: "आचार्य रामचंद्र शुक्ल", era: "1884–1941", note: "हिंदी साहित्य के इतिहासकार व महाआलोचक", line: "प्रत्येक देश का साहित्य वहाँ की जनता की चित्तवृत्ति का संचित प्रतिबिंब होता है।" },
    { m: 10, d: 10, name: "रामविलास शर्मा", era: "1912–2000", note: "प्रख्यात आलोचक एवं भाषाविद्", line: "जातीय संस्कृति और लोकभाषा की जड़ों में ही साहित्य की शक्ति निहित है।" },
    { m: 10, d: 12, name: "निदा फ़ाज़ली", era: "1938–2016", note: "पद्मश्री शायर एवं दोहाकार", line: "कभी किसी को मुकम्मल जहाँ नहीं मिलता,\nकहीं ज़मीन तो कहीं आसमाँ नहीं मिलता।" },
    { m: 10, d: 15, name: "गोस्वामी तुलसीदास", era: "1532–1623", note: "श्रीरामचरितमानस के अमर महाकवि", line: "सिया राम मय सब जग जानी,\nकरउँ प्रनाम जोरि जुग पानी।\nपरहित सरिस धर्म नहिं भाई,\nपरपीड़ा सम नहिं अधमाई।" },
    { m: 10, d: 20, name: "मीराबाई", era: "1498–1547", note: "कृष्णप्रेम की अमर संत कवयित्री", line: "पायो जी मैंने राम रतन धन पायो,\nवस्तु अमोलिक दी मेरे सतगुरु, किरपा कर अपनायो।" },
    { m: 10, d: 25, name: "महाकवि सूरदास", era: "1478–1583", note: "वात्सल्य रस के सम्राट ('सूरसागर')", line: "मैया मोरी मैं नहिं माखन खायो,\nभोर भयो गैयन के पाछे मधुबन मोहिं पठायो।" },
    // नवम्बर
    { m: 11, d: 5,  name: "ओमप्रकाश 'आदित्य'", era: "1936–2009", note: "छंदबद्ध हास्य-व्यंग्य के लोकप्रिय कवि", line: "इधर भी गधे हैं, उधर भी गधे हैं — व्यंग्य में भी छंद की साधना अद्भुत थी।" },
    { m: 11, d: 9,  name: "अल्लामा इक़बाल", era: "1877–1938", note: "सारे जहाँ से अच्छा के अमर शायर", line: "सारे जहाँ से अच्छा हिन्दोस्ताँ हमारा,\nहम बुलबुलें हैं इसकी ये गुलसिताँ हमारा।" },
    { m: 11, d: 13, name: "गजानन माधव 'मुक्तिबोध'", era: "1917–1964", note: "अँधेरे में व चाँद का मुँह टेढ़ा है के महाकवि", line: "अब अभिव्यक्ति के सारे ख़तरे उठाने ही होंगे,\nतोड़ने होंगे ही मठ और गढ़ सब!" },
    { m: 11, d: 15, name: "महाकवि बिहारी", era: "1595–1663", note: "गागर में सागर भरने वाले सतसईकार", line: "सतसैया के दोहरे, ज्यों नावक के तीर,\nदेखन में छोटे लगें, घाव करें गंभीर।" },
    { m: 11, d: 17, name: "रामावतार त्यागी", era: "1925–1985", note: "समर्पण और राष्ट्रप्रेम के अमर कवि", line: "मन समर्पित, तन समर्पित और यह जीवन समर्पित,\nचाहता हूँ देश की धरती, तुझे कुछ और भी दूँ!" },
    { m: 11, d: 26, name: "मुनव्वर राना", era: "1952–2024", note: "साहित्य अकादमी सम्मानित शायर ('माँ')", line: "किसी को घर मिला हिस्से में या कोई दुकाँ आई,\nमैं घर में सब से छोटा था मेरे हिस्से में माँ आई।" },
    { m: 11, d: 27, name: "हरिवंशराय बच्चन", era: "1907–2003", note: "हालावाद के प्रवर्तक • मधुशाला के रचयिता", line: "मृदु भावों के अंगूरों की आज बना लाया हाला,\nप्रियतम, अपने ही हाथों से आज पिलाऊँगा प्याला।\nअग्निपथ! अग्निपथ! अग्निपथ! तू न थकेगा कभी, तू न थमेगा कभी!" },
    // दिसम्बर
    { m: 12, d: 3,  name: "यशपाल", era: "1903–1976", note: "पद्मभूषण क्रांतिकारी उपन्यासकार ('झूठा सच')", line: "सत्य की खोज ही कथाकार की सबसे बड़ी प्रतिबद्धता है।" },
    { m: 12, d: 4,  name: "रामनरेश त्रिपाठी", era: "1889–1962", note: "स्वच्छंदतावादी हिंदी महाकवि", line: "हे प्रभु आनंददाता ज्ञान हमको दीजिए,\nशीघ्र सारे दुर्गुणों को दूर हमसे कीजिए।" },
    { m: 12, d: 5,  name: "जोश मलीहाबादी", era: "1898–1982", note: "शायर-ए-इंक़लाब (मलीहाबाद, लखनऊ)", line: "काम है मेरा तग़य्युर, नाम है मेरा शबाब,\nमेरा नारा इंक़लाब-ओ-इंक़लाब-ओ-इंक़लाब!" },
    { m: 12, d: 8,  name: "बालकृष्ण शर्मा 'नवीन'", era: "1897–1960", note: "राष्ट्रीय व ओजस्वी काव्यधारा के महाकवि", line: "कवि, कुछ ऐसी तान सुनाओ, जिससे उथल-पुथल मच जाए,\nएक हिलोर इधर से आए, एक हिलोर उधर से आए!" },
    { m: 12, d: 9,  name: "रघुवीर सहाय", era: "1929–1990", note: "साहित्य अकादमी सम्मानित हिंदी कवि", line: "राष्ट्रगीत में भला कौन वह भारत-भाग्य-विधाता है,\nफटा सुथन्ना पहने जिसका गुन हरचरना गाता है।" },
    { m: 12, d: 17, name: "अब्दुर्रहीम ख़ानख़ाना (रहीम)", era: "1556–1627", note: "नीति दोहों के कालजयी महाकवि", line: "रहिमन धागा प्रेम का, मत तोड़ो चटकाय,\nटूटे से फिर ना जुड़े, जुड़े गाँठ परि जाय।\nरहिमन पानी राखिए, बिन पानी सब सून,\nपानी गए न ऊबरै, मोती, मानुष, चून।" },
    { m: 12, d: 25, name: "अटल बिहारी वाजपेयी", era: "1924–2018", note: "भारत रत्न • युगद्रष्टा जनकवि", line: "हार नहीं मानूँगा, रार नई ठानूँगा,\nकाल के कपाल पे लिखता मिटाता हूँ,\nगीत नया गाता हूँ!" },
    { m: 12, d: 25, name: "धर्मवीर भारती", era: "1926–1997", note: "पद्मश्री कवि एवं लेखक ('अंधा युग', 'गुनाहों का देवता')", line: "कनुप्रिया की हर पंक्ति में प्रेम, करुणा और इतिहास का अद्भुत संवाद है।" },
    { m: 12, d: 27, name: "मिर्ज़ा ग़ालिब", era: "1797–1869", note: "उर्दू शायरी के सर्वकालिक सम्राट", line: "हज़ारों ख़्वाहिशें ऐसी कि हर ख़्वाहिश पे दम निकले,\nबहुत निकले मेरे अरमान लेकिन फिर भी कम निकले।" },
    { m: 12, d: 28, name: "बालस्वरूप राही", era: "1936–", note: "हिंदी नवगीत एवं बाल साहित्य के वरिष्ठ कवि", line: "जो निगाहों से बयाँ हो जाए वह एहसास हूँ,\nमैं तुम्हारे गीत का सबसे मधुर मधुमास हूँ।" },
    { m: 12, d: 30, name: "श्रीकृष्ण 'सरल'", era: "1919–2000", note: "क्रांतिकारी महाकाव्यों के अमर रचयिता", line: "मैं अमर शहीदों का चारण, उनके गुण गाया करता हूँ,\nजो कर्ज राष्ट्र ने खाया है, मैं उसे चुकाया करता हूँ।" },
    { m: 12, d: 31, name: "मीर तक़ी 'मीर'", era: "1723–1810", note: "ख़ुदा-ए-सुख़न • उर्दू शायरी के शिखर पुरुष", line: "पत्ता-पत्ता बूटा-बूटा हाल हमारा जाने है,\nजाने न जाने गुल ही न जाने बाग़ तो सारा जाने है।" },
    { m: 12, d: 31, name: "श्रीलाल शुक्ल", era: "1925–2011", note: "ज्ञानपीठ सम्मानित व्यंग्य उपन्यासकार ('राग दरबारी')", line: "राग दरबारी की हर पंक्ति व्यवस्था पर पैना साहित्यिक कटाक्ष है।" }
  ];

  if (!Array.isArray(state.customSahityakars)) {
    state.customSahityakars = safeParseJson(window.kcSafeGetLS(CUSTOM_SAHITYAKARS_LS, "[]"), []);
  }

  // UNIVERSAL HINDI (TRADITIONAL + MODERN) + ENGLISH + NUMERIC DATE MATCHER!
  // Handles "6 दिसम्बर", "6 दिसंबर", "६ दिसम्बर", "06/12/1988", "6 Dec", "1988-12-06", etc.!
  window.kcMatchMonthDay = function(dateStr, targetMonth, targetDay) {
    if (!dateStr) return false;
    var raw = String(dateStr).trim();
    if (!raw) return false;

    // Convert Devanagari digits ०-९ to ASCII 0-9
    var devMap = { "०":"0","१":"1","२":"2","३":"3","४":"4","५":"5","६":"6","७":"7","८":"8","९":"9" };
    var s = raw.replace(/[०-९]/g, function(ch) { return devMap[ch] || ch; }).toLowerCase();

    var monthAliases = [
      ["जनवरी", "january", "jan"],
      ["फ़रवरी", "फरवरी", "february", "feb"],
      ["मार्च", "march", "mar"],
      ["अप्रैल", "अप्रेल", "april", "apr"],
      ["मई", "may"],
      ["जून", "june", "jun"],
      ["जुलाई", "july", "jul"],
      ["अगस्त", "अगश्त", "august", "aug"],
      ["सितंबर", "सितम्बर", "september", "sept", "sep"],
      ["अक्टूबर", "अक्तूबर", "october", "oct"],
      ["नवंबर", "नवम्बर", "november", "nov"],
      ["दिसंबर", "दिसम्बर", "december", "dec"]
    ];

    var aliases = monthAliases[(targetMonth - 1)] || [];
    var dayRe = new RegExp("(^|[^0-9])0?" + String(targetDay) + "([^0-9]|$)");

    // 1. Named month check (Hindi traditional/modern or English)
    for (var i = 0; i < aliases.length; i++) {
      if (s.indexOf(aliases[i]) !== -1) {
        if (dayRe.test(s)) return true;
      }
    }

    // 2. Numeric YYYY-MM-DD (ISO format)
    var isoM = s.match(/(\d{4})[\-\/\.](\d{1,2})[\-\/\.](\d{1,2})/);
    if (isoM) {
      if (parseInt(isoM[2], 10) === targetMonth && parseInt(isoM[3], 10) === targetDay) return true;
    }

    // 3. Numeric DD/MM or DD-MM-YYYY or DD.MM.YYYY (Indian standard)
    var indM = s.match(/(?:^|[^0-9])(\d{1,2})[\-\/\.](\d{1,2})(?:[\-\/\.](\d{2,4}))?(?:[^0-9]|$)/);
    if (indM) {
      if (parseInt(indM[1], 10) === targetDay && parseInt(indM[2], 10) === targetMonth) return true;
    }

    return false;
  };

  function kcPickBestPoetLinesForCard(poetObj) {
    if (!poetObj) return "";
    if (poetObj.quote && String(poetObj.quote).trim().length > 8) {
      return String(poetObj.quote).trim();
    }
    // Pull best 2–4 lines from the poet's own published poem on Kavya Chaupal!
    if (window.state && Array.isArray(state.poems) && poetObj.name) {
      var myPoem = state.poems.find(function(pm) {
        return pm && pm.poet && String(pm.poet).trim() === String(poetObj.name).trim() && pm.content;
      });
      if (myPoem && myPoem.content) {
        var lns = String(myPoem.content).split(/\n+/).map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 4; });
        if (lns.length >= 2) return lns.slice(0, Math.min(4, lns.length)).join("\n");
      }
    }
    return "जन्मदिन के पावन अवसर पर आपकी लेखनी नित्य नए भावों, छंदों व कीर्तिमानों से आलोकित रहे।";
  }

  window.getTodaySahityakarBirthdays = function() {
    var now = new Date();
    var m = now.getMonth() + 1;
    var d = now.getDate();

    var todayPriority = [];
    var seenNames = new Set();

    // 1. Check ALL Kavya Chaupal Member Poets & Admins for TODAY's Birthday / Punyatithi!
    var memberPool = (state.poets || []).concat(state.admins || []);
    memberPool.forEach(function(pt) {
      if (!pt || !pt.name) return;
      var nmKey = String(pt.name).trim();
      if (seenNames.has(nmKey)) return;

      var photoUrl = (typeof window.kcResolveBestMemberPhoto === "function")
        ? window.kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || pt.email || "")
        : ((pt.photo && !(typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(pt.photo))) ? pt.photo : "");

      if (pt.death && window.kcMatchMonthDay(pt.death, m, d)) {
        seenNames.add(nmKey);
        todayPriority.push({
          name: pt.name,
          sub: "पुण्यतिथि पर सादर नमन एवं भावपूर्ण श्रद्धांजलि 🕯️" + ((pt.birth || pt.death) ? (" (" + (pt.birth || "") + " – " + pt.death + ")") : ""),
          line: kcPickBestPoetLinesForCard(pt),
          photo: photoUrl,
          city: pt.city || "",
          isMember: true, isTributeDeath: true, isTodaySpecial: true
        });
      } else if (pt.birth && window.kcMatchMonthDay(pt.birth, m, d)) {
        seenNames.add(nmKey);
        var isLate = !!(pt.death && String(pt.death).trim());
        todayPriority.push({
          name: pt.name,
          sub: isLate
            ? ("जन्म-जयंती पर सादर नमन 🪔 (" + pt.birth + " – " + pt.death + ")")
            : ("काव्य चौपाल परिवार • जन्मदिन की हार्दिक शुभकामनाएँ 🎂" + (pt.city ? (" • " + pt.city) : "")),
          line: kcPickBestPoetLinesForCard(pt),
          photo: photoUrl,
          city: pt.city || "",
          isMember: true, isTributeDeath: isLate, isTodaySpecial: true
        });
      }
    });

    // 2. All custom + 100+ built-in Hindi Literature Greats (today's birthdays FIRST!)
    var fullDb = (state.customSahityakars || []).concat(BUILTIN_SAHITYAKAR_55);
    var others = [];
    fullDb.forEach(function(item) {
      if (!item || !item.name) return;
      var nmKey = String(item.name).trim();
      if (seenNames.has(nmKey)) return;
      seenNames.add(nmKey);
      var isToday = (Number(item.m) === m && Number(item.d) === d);
      var entry = {
        name: item.name,
        sub: (item.note || "साहित्यकार विशेष") + (item.era ? (" • " + item.era) : ""),
        line: item.line || "साहित्य समाज का दीपस्तंभ है।",
        photo: "",
        isMember: false,
        isFeaturedTribute: !isToday,
        isTodaySpecial: isToday
      };
      if (isToday) todayPriority.push(entry);
      else others.push(entry);
    });

    var shift = others.length ? ((m * 31 + d) % others.length) : 0;
    var rotatedOthers = others.slice(shift).concat(others.slice(0, shift));
    return todayPriority.concat(rotatedOthers);
  };

  var _kcTodayBdayCountCache = -1;
  var _kcBdayAutoFlashTimer = null;

  window.kcShareBirthdayWishWhatsApp = function() {
    var list = window.getTodaySahityakarBirthdays();
    if (!list.length) return;
    var cur = list[((jayantiIndex % list.length) + list.length) % list.length] || list[0];
    var appUrl = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink("jayanti", "", { t: cur.name, sub: cur.sub || "" }) : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
    var txt = (cur.isTributeDeath ? "🕯️ भावपूर्ण श्रद्धांजलि — *" : "🎂 जन्मदिन की अनंत मंगलकामनाएँ — *") +
      cur.name + "*\n" + (cur.sub || "") + "\n\n“" + (cur.line || "") + "”\n\n— काव्य चौपाल साहित्य परिवार 🪔\n📱 सीधे काव्य चौपाल ऐप पर जुड़ें:\n" + appUrl;
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  };

  window.renderDailyJayantiCorner = function() {
    var wrap = document.getElementById("daily-jayanti-wrap");
    if (!wrap) return;
    var list = window.getTodaySahityakarBirthdays();
    if (!list.length) { wrap.innerHTML = ""; return; }

    var todaySpecials = list.filter(function(x) { return x && x.isTodaySpecial; });
    if (todaySpecials.length > 0) {
      var df = document.getElementById("kc-home-daily-folder");
      var sf = document.getElementById("kc-sub-jayanti");
      var dfb = document.getElementById("kc-daily-folder-badge");
      var sfl = document.getElementById("kc-sub-jayanti-lbl");
      if (df && !df.dataset.bdayAutoOpened) { df.open = true; df.dataset.bdayAutoOpened = "1"; }
      if (sf && !sf.dataset.bdayAutoOpened) { sf.open = true; sf.dataset.bdayAutoOpened = "1"; }
      if (dfb) dfb.textContent = "🎂 आज जन्मदिन (" + todaySpecials.length + ")";
      if (sfl) sfl.textContent = "🎂 आज का जन्मदिन उत्सव (" + todaySpecials.length + " सदस्य)";
    }
    if (todaySpecials.length > 0 && todaySpecials.length !== _kcTodayBdayCountCache) {
      _kcTodayBdayCountCache = todaySpecials.length;
      jayantiIndex = 0;
      jayantiCardDataUrl = "";
    }

    var idxCur = ((jayantiIndex % list.length) + list.length) % list.length;
    var cur = list[idxCur] || list[0];
    var curTh = window.kcBdayCardTheme || "royal_velvet";

    var pillText = cur.isTributeDeath
      ? "🕯️ पुण्यतिथि / श्रद्धांजलि स्मरण"
      : (cur.isTodaySpecial
          ? (cur.isMember ? "🎂 आज का जन्मदिन विशेष • काव्य चौपाल" : "🪔 आज की साहित्यकार जयंती विशेष")
          : "🪔 साहित्यकार विशेष");
    var btnLabel = jayantiCardDataUrl
      ? "🔄 नया HD कार्ड बनाएँ"
      : (cur.isTributeDeath ? "🕯️ भव्य श्रद्धांजलि कार्ड देखें" : "🎨 भव्य शुभकामना कार्ड देखें");

    var avHtml = cur.photo
      ? ("<div class=\"jayanti-bday-avatar\"><img src=\"" + esc(cur.photo) + "\" alt=\"" + esc(cur.name) + "\" /></div>")
      : (cur.isTributeDeath
          ? "<div class=\"jayanti-bday-avatar kc-tribute-diya\" title=\"सादर श्रद्धांजलि\"><span style=\"font-size:28px;line-height:1;filter:drop-shadow(0 0 8px rgba(250,204,21,0.85));\">🪔</span><span style=\"font-size:8.5px;color:#F7DC8B;font-weight:800;margin-top:2px;letter-spacing:0.4px;\">नमन</span></div>"
          : "<div class=\"jayanti-bday-avatar kc-emblem-crest\" title=\"सारस्वत वन्दन\"><img src=\"./icon-512.png\" alt=\"काव्य चौपाल\" /></div>");

    var BDAY_STYLE_CHIPS = [
      { id: "royal_velvet", lbl: "🪔 सारस्वत लोगो-मंच" },
      { id: "swarna_diya", lbl: "🪔 स्वर्ण पांडुलिपि" },
      { id: "kesariya_utsav", lbl: "🌅 अम्बर-स्वर्ण उत्सव" },
      { id: "chandan_kashi", lbl: "🌼 पुष्प-तोरण उत्सव" },
      { id: "sindoori_shringaar", lbl: "🌺 सिंदूरी साहित्य" },
      { id: "sanjh_mehfil", lbl: "✨ संध्या-दीपोत्सव" }
    ];
    var themeRowHtml = !cur.isTributeDeath
      ? ("<div style=\"margin:8px 0 10px;\">" +
          "<div style=\"font-size:11px; color:#FDE68A; font-weight:700; margin-bottom:5px;\">🎨 पोस्टर स्टाइल चुनें (6 लोगो-थीम राजसी डिज़ाइन):</div>" +
          "<div style=\"display:flex; gap:5px; flex-wrap:wrap;\">" +
            BDAY_STYLE_CHIPS.map(function(tc) {
              var isOn = (curTh === tc.id);
              return "<button type=\"button\" class=\"spot-mini-btn\" style=\"" + (isOn ? "background:#FEF08A;color:#2B070C;font-weight:900;border-color:#FFF;" : "") + "\" onclick=\"kcSetBdayCardTheme('" + tc.id + "')\">" + tc.lbl + "</button>";
            }).join("") +
          "</div>" +
        "</div>")
      : "";

    var cardHtml =
      "<div class=\"jayanti-card " + (cur.isTodaySpecial ? "is-today-bday" : "") + "\">" +
        "<div class=\"jayanti-top\">" +
          "<span class=\"jayanti-pill " + (cur.isTodaySpecial ? "today-glow" : "") + "\">" + pillText + " (" + (idxCur + 1) + " / " + list.length + ")</span>" +
          "<div style=\"display:inline-flex; gap:5px; align-items:center; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"spot-mini-btn\" onclick=\"jayantiIndex=(" + idxCur + "-1+" + list.length + ")%" + list.length + "; jayantiCardDataUrl=''; renderDailyJayantiCorner()\">⬅️ पिछला</button>" +
            "<button type=\"button\" class=\"spot-mini-btn\" onclick=\"jayantiIndex=(" + idxCur + "+1)%" + list.length + "; jayantiCardDataUrl=''; renderDailyJayantiCorner()\">अगला ➡️</button>" +
            (canAdminQuickEdit() ? "<button type=\"button\" class=\"spot-mini-btn\" onclick=\"openAddSahityakarModal()\">➕ जोड़ें</button>" : "") +
          "</div>" +
        "</div>" +
        "<div class=\"jayanti-bday-hero-row\">" +
          avHtml +
          "<div style=\"min-width:0; flex:1;\">" +
            "<h3 class=\"jayanti-name\" style=\"margin:0 0 3px;\">" + esc(cur.name) + "</h3>" +
            "<div class=\"jayanti-sub\" style=\"margin:0;\">" + esc(cur.sub) + "</div>" +
          "</div>" +
        "</div>" +
        "<div class=\"jayanti-quote\">“" + esc(cur.line) + "”</div>" +
        (jayantiCardDataUrl ? ("<img class=\"jayanti-preview-img\" style=\"border-radius:16px; border:2px solid #FDE047; box-shadow:0 12px 30px rgba(0,0,0,0.45);\" src=\"" + jayantiCardDataUrl + "\" alt=\"भव्य शुभकामना कार्ड\" />") : "") +
        themeRowHtml +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"padding:8px 13px; font-size:12.5px;\" onclick=\"showBirthdayCardPreview()\">" + btnLabel + "</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12.5px; border-color:#86EFAC; color:#FEF08A; background:rgba(21,128,61,0.42);\" onclick=\"kcShareBirthdayWishWhatsApp()\">📲 WhatsApp बधाई + लिंक</button>" +
          "<button type=\"button\" class=\"action-btn primary\" style=\"padding:8px 12px; font-size:12.5px;\" onclick=\"kcDownloadBirthdayCardNow()\">⬇️ HD कार्ड सेव करें</button>" +
          "<button type=\"button\" class=\"action-btn\" style=\"padding:8px 12px; font-size:12.5px; border-color:#FDE047; color:#FFFDF7; background:rgba(123,22,32,0.55);\" onclick=\"kcShareBirthdayCardImageNow()\">📤 कार्ड साझा करें</button>" +
          "<button type=\"button\" class=\"sm-btn\" style=\"padding:7px 11px; font-size:12px; border-color:rgba(247,220,139,0.65); color:#FEF08A; background:rgba(0,0,0,0.28);\" onclick=\"kcShareBirthdayEmailNow()\">✉️ ईमेल बधाई</button>" +
        "</div>" +
      "</div>";

    if (typeof window.kcSetHtmlIfChanged === "function") {
      window.kcSetHtmlIfChanged(wrap, cardHtml);
    } else {
      wrap.innerHTML = cardHtml;
    }

    // [v25.13] Manual-only direction control (zero unsolicited auto-jumping while reading!)
  };

// Admin Modals to add UNLIMITED new Riddles & Sahityakars (synced with localStorage + Firestore!)
  window.openAddRiddleModal = function() {
    if (!canAdminQuickEdit()) { showToast("केवल एडमिन नई पहेली जोड़ सकते हैं 👑"); return; }
    var t = document.getElementById("kc-daily-admin-title");
    var b = document.getElementById("kc-daily-admin-body");
    if (!b) return;
    if (t) t.textContent = "🧩 नई काव्य-पहेली जोड़ें (असीमित कोष)";
    b.innerHTML =
      "<form onsubmit=\"event.preventDefault(); saveNewDailyRiddle();\">" +
        "<div class=\"field\"><label>पहेली / प्रश्न *</label><textarea id=\"nr-q\" required placeholder=\"जैसे: ‘सरसी’ छंद के प्रत्येक चरण में कितनी मात्राएँ होती हैं?\"></textarea></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>विकल्प क *</label><input id=\"nr-o0\" required /></div>" +
          "<div class=\"field\"><label>विकल्प ख *</label><input id=\"nr-o1\" required /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>विकल्प ग *</label><input id=\"nr-o2\" required /></div>" +
          "<div class=\"field\"><label>विकल्प घ *</label><input id=\"nr-o3\" required /></div>" +
        "</div>" +
        "<div class=\"field\"><label>सही विकल्प *</label><select id=\"nr-ans\"><option value=\"0\">विकल्प क</option><option value=\"1\">विकल्प ख</option><option value=\"2\">विकल्प ग</option><option value=\"3\">विकल्प घ</option></select></div>" +
        "<div class=\"field\"><label>संक्षिप्त व्याख्या (उत्तर के बाद दिखेगी)</label><input id=\"nr-note\" placeholder=\"सटीक उत्तर का कारण या कवि परिचय...\" /></div>" +
        "<button type=\"submit\" class=\"action-btn primary\" style=\"width:100%;\">💾 पहेली जोड़ें व तुरंत लाइव करें</button>" +
      "</form>";
    document.getElementById("kc-daily-admin-modal").classList.add("open");
  };

  window.saveNewDailyRiddle = function() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var q = (document.getElementById("nr-q") || { value: "" }).value.trim();
    var opts = [0,1,2,3].map(function(i) { return (document.getElementById("nr-o" + i) || { value: "" }).value.trim(); });
    var ans = parseInt((document.getElementById("nr-ans") || { value: "0" }).value, 10) || 0;
    var note = (document.getElementById("nr-note") || { value: "" }).value.trim() || ("सही उत्तर: " + opts[ans]);
    if (!q || opts.some(function(x) { return !x; })) { showToast("प्रश्न व चारों विकल्प भरें"); return; }
    var rec = { id: "rid_" + Date.now(), q: q, opts: opts, ans: ans, note: note, createdAt: Date.now() };
    state.customRiddles.unshift(rec);
    try { localStorage.setItem(CUSTOM_RIDDLES_LS, JSON.stringify(state.customRiddles)); } catch (e) {}
    cloudSaveDoc("custom_riddles", rec.id, rec);
    state.riddleIdx = 0;
    state.riddleAnswered = null;
    closeModal("kc-daily-admin-modal");
    renderDailyRiddle();
    showToast("नई काव्य-पहेली कोष में जुड़ गई ✓");
  };

  window.openAddSahityakarModal = function() {
    if (!canAdminQuickEdit()) { showToast("केवल एडमिन नए साहित्यकार जोड़ सकते हैं 👑"); return; }
    var t = document.getElementById("kc-daily-admin-title");
    var b = document.getElementById("kc-daily-admin-body");
    if (!b) return;
    if (t) t.textContent = "🪔 साहित्यकार विशेष में नई प्रविष्टि जोड़ें";
    b.innerHTML =
      "<form onsubmit=\"event.preventDefault(); saveNewSahityakarEntry();\">" +
        "<div class=\"field\"><label>साहित्यकार का नाम *</label><input id=\"ns-name\" required placeholder=\"जैसे: महाकवि भूषण\" /></div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>जन्म माह (1–12)</label><input id=\"ns-m\" type=\"number\" min=\"1\" max=\"12\" value=\"" + (new Date().getMonth() + 1) + "\" /></div>" +
          "<div class=\"field\"><label>जन्म दिन (1–31)</label><input id=\"ns-d\" type=\"number\" min=\"1\" max=\"31\" value=\"" + new Date().getDate() + "\" /></div>" +
        "</div>" +
        "<div class=\"two-fields\">" +
          "<div class=\"field\"><label>जीवन काल / विशेष</label><input id=\"ns-era\" placeholder=\"जैसे: 1613–1715\" /></div>" +
          "<div class=\"field\"><label>परिचय / उपाधि</label><input id=\"ns-note\" placeholder=\"जैसे: वीर रस के महाकवि\" /></div>" +
        "</div>" +
        "<div class=\"field\"><label>प्रसिद्ध काव्य पंक्ति / सुविचार *</label><textarea id=\"ns-line\" required placeholder=\"साहित्यकार की प्रसिद्ध पंक्तियाँ लिखें...\"></textarea></div>" +
        "<button type=\"submit\" class=\"action-btn primary\" style=\"width:100%;\">💾 साहित्यकार जोड़ें व लाइव करें</button>" +
      "</form>";
    document.getElementById("kc-daily-admin-modal").classList.add("open");
  };

  window.saveNewSahityakarEntry = function() {
  if (typeof window.kcBlurActiveField === "function") window.kcBlurActiveField();
    var name = (document.getElementById("ns-name") || { value: "" }).value.trim();
    var m = parseInt((document.getElementById("ns-m") || { value: "1" }).value, 10) || 1;
    var d = parseInt((document.getElementById("ns-d") || { value: "1" }).value, 10) || 1;
    var era = (document.getElementById("ns-era") || { value: "" }).value.trim();
    var note = (document.getElementById("ns-note") || { value: "" }).value.trim() || "हिंदी साहित्यकार";
    var line = (document.getElementById("ns-line") || { value: "" }).value.trim();
    if (!name || !line) { showToast("नाम और प्रसिद्ध पंक्ति अवश्य भरें"); return; }
    var rec = { id: "sah_" + Date.now(), m: m, d: d, name: name, era: era, note: note, line: line, createdAt: Date.now() };
    state.customSahityakars.unshift(rec);
    try { localStorage.setItem(CUSTOM_SAHITYAKARS_LS, JSON.stringify(state.customSahityakars)); } catch (e) {}
    cloudSaveDoc("custom_sahityakars", rec.id, rec);
    jayantiIndex = 0;
    jayantiCardDataUrl = "";
    closeModal("kc-daily-admin-modal");
    renderDailyJayantiCorner();
    showToast("नए साहित्यकार कोष में जुड़ गए ✓");
  };

  // Live Firestore sync for unlimited custom_riddles & custom_sahityakars
  if (typeof db !== "undefined" && db) {
    /* [v25.26] custom_riddles & custom_sahityakars synced via Cloudflare Edge /catalog/core */
  }

  /* ---------------- 5. INCORPORATE AUTHOR-SELECTED VIDHA INTO REVIEW ENGINE ---------------- */
  var _v46AnalyzeMaster = window.analyzeFullPoemOrText;
  var _v46BuildHtmlMaster = window.buildPoemAnalysisHTML;

  function mapAuthorGenreToReviewTarget(explicitGenre) {
    var g = String(explicitGenre || "").trim();
    if (!g || g === "कविता") return "auto";
    if (g === "ग़ज़ल" || g === "ग़ज़ल") return "v_ghazal";
    if (g === "गीतिका" || g === "गीतिका (विधा)") return "v_geetika_vidha";
    if (g === "गीत" || g === "नवगीत") return "v_geet";
    if (g === "मुक्तक") return "v_muktak";
    if (g === "क़ता" || g === "क़ता") return "v_qata";
    if (g === "दोहा") return "m_doha";
    if (g === "सोरठा") return "m_soratha";
    if (g === "चौपाई") return "m_chaupai";
    if (g === "हाइकु") return "v_haiku";
    return "auto";
  }

  window.analyzeFullPoemOrText = function(rawText, explicitGenre, explicitTarget, metaHints) {
    var effTarget = (explicitTarget && explicitTarget !== "auto")
      ? explicitTarget
      : mapAuthorGenreToReviewTarget(explicitGenre);
    var res = _v46AnalyzeMaster(rawText, explicitGenre, effTarget, metaHints);
    var g = String(explicitGenre || "").trim();
    res.authorSelectedGenre = g;

    if (g && g !== "कविता") {
      // Ensure Urdu Ghazal chosen by author highlights Bahar/Urdu rules cleanly
      if ((g === "ग़ज़ल" || g === "ग़ज़ल") && res.detectedUrduBahar && res.prosodySystem === "matrik_maapni") {
        res.prosodySystem = "urdu_bahar";
        res.prosodySystemBadge = "🕌 प्रणाली 4: उर्दू ग़ज़ल व अरूज़ व्यवस्था (रचनाकार द्वारा चयनित विधा: ग़ज़ल)";
        res.detectedChhand = res.detectedUrduBahar + " • समतुल्य: " + res.detectedChhand;
      }
      // If author explicitly selected गीत / नवगीत, reflect clearly
      if ((g === "गीत" || g === "नवगीत") && res.detectedVidha.indexOf(g) === -1) {
        res.detectedVidha = g + " (चयनित विधा • संरचनात्मक समीक्षा)";
      }
    }
    return res;
  };

  window.buildPoemAnalysisHTML = function(rawText, explicitGenre, explicitTarget, metaHints) {
    var html = _v46BuildHtmlMaster(rawText, explicitGenre, explicitTarget, metaHints);
    var g = String(explicitGenre || "").trim();
    if (g) {
      var badge = "<div style=\"margin-top:5px; font-size:11.5px; color:var(--primary); font-weight:700;\">✍️ रचनाकार द्वारा चयनित विधा: <span class=\"mini-badge\">" + esc(g) + "</span></div>";
      html = html.replace(
        "<div class=\"kc-chhand-stat-lbl\">🎭 काव्य विधा (छंद से भिन्न)</div>",
        "<div class=\"kc-chhand-stat-lbl\">🎭 काव्य विधा (छंद से भिन्न)</div>" + badge
      );
    }
    return html;
  };

  /* [v26.05] Eliminated duplicate mid-parse renderPoemsGrid/renderPoetsDirectory (single unified boot pass runs after s36!) */
})();

/* ============================================================================
   KAVYA CHAUPAL v12.51 — घनाक्षरी छंद के सभी 12 प्रामाणिक प्रकार (30 से 33 वर्ण)
   विविध शास्त्रीय स्रोतों से सत्यापित • पूर्व प्रविष्टियों से मिलान • शून्य दोहराव
   ============================================================================ */
(function() {
  var GHANAKSHARI_12 = [
    {
      id: "v_manharan_kavitt",
      name: "मनहरण घनाक्षरी / कवित्त (मुक्त वर्णिक • 31 वर्ण)",
      varnaCount: 31,
      isMuktVarnik: true,
      ganaFormula: "31 वर्ण प्रति चरण • 16, 15 (या 8, 8, 8, 7) पर यति • चरणांत अनिवार्य गुरु (२)",
      laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+7 (16+15) यति • चरणांत गुरु (२) [१२ श्रेष्ठ]",
      pattern12: "",
      def: "मनहरण घनाक्षरी को घनाक्षरी छंदों का सिरमौर कहा जाता है। यह वर्णवृत्ति का मुक्तक छंद है—इसमें आधे (हलंत/संयुक्त) अक्षर की गणना नहीं होती। प्रत्येक चरण में ठीक 31 वर्ण, 16 व 15 (सहज वाचन हेतु 8, 8, 8, 7) पर यति, चरणांत में गुरु (२) अनिवार्य (लघु-गुरु १२ अति श्रेष्ठ) तथा चारों चरण समतुकांत होते हैं।",
      distinction: "इसमें गण-क्रम की बाध्यता नहीं होती; केवल 31 वर्ण, 16+15 यति, चरणांत गुरु (२) तथा समतुकांतता अनिवार्य हैं। (जनहरण में प्रथम 30 लघु व 31वाँ गुरु होता है।)",
      example: "स्वाभिमानी अभिमानी, दोनों का स्वभाव भिन्न, हँस और बगुले का, भिन्न व्यवहार है।\nअभिमानी के समान, कोई दयनीय नहीं, सबकी दया का पात्र, होता बार-बार है।\nदुर्जन विवेकहीन, दीन है अशिष्ट अति, शूल, धूल के समान, पाता तिरस्कार है।\nसरल स्वभाव, धीर, शुद्ध सुविचार लिए, सज्जन सभी से पाता, प्यार व दुलार है॥",
      poet: "राहुल द्विवेदी 'स्मित'",
      extraExamples: [
        { text: "साजि चतुरंग सैन अंग में उमंग धारि, सरजा सिवाजी जंग जीतन चलत हैं।\nभूषन भनत नाद बिहद नगारन के, नदी नद मद गैबरन के रलत हैं॥", poet: "महाकवि भूषण" },
        { text: "ऊँचे घोर मन्दर के अन्दर रहन वारी, ऊँचे घोर मन्दर के अन्दर रहाती हैं।\nकन्द मूल भोग करैं कन्द मूल भोग करैं, तीन बेर खातीं ते वे तीन बेर खाती हैं॥", poet: "महाकवि भूषण" }
      ]
    },
    {
      id: "v_roop_ghanakshari",
      name: "रूप घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 16, 16 (या 8, 8, 8, 8) पर यति • चरणांत गुरु-लघु (२ १)",
      laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+8 (16+16) यति • चरणांत गुरु-लघु (२ १)",
      pattern12: "",
      def: "रूप घनाक्षरी 32 वर्णों का मुक्त वर्णिक छंद है। इसके प्रत्येक चरण में 16, 16 (या 8, 8, 8, 8) वर्णों पर यति होती है, चरणांत में अनिवार्यतः गुरु-लघु (२ १) रहता है तथा चारों चरण समतुकांत होते हैं। आधे अक्षर की गणना नहीं होती।",
      distinction: "रूप और कृपाण दोनों में 32 वर्ण व अंत २१ होता है, किंतु कृपाण में प्रत्येक यति पर ‘पद सानुप्रास’ अनिवार्य है जबकि रूप घनाक्षरी में नहीं।",
      example: "सोखि लीन्हो नीर कूप सरिता तड़ागन को, पाटल कदम्ब चम्पकादि तरु जारे देत।\nअन्धकार धूरि धार छायो नभ मण्डल लौ, 'चन्द्र' रितुराज को गुमान सब गारे देत।\nबरसा के भीषण अनल अवनीतल पै, लतिका लतानन की सान सब झारे देत।\nझोरे देत लूहन ते तरुवर तोरे देत, ग्रीषम बसन्त पर गजब गुजारे देत॥",
      poet: "चन्द्र शेखर सिंह 'चन्द्र'",
      extraExamples: []
    },
    {
      id: "v_jalharan_ghanakshari",
      name: "जलहरण घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 16, 16 (या 8, 8, 8, 8) पर यति • चरणांत दो लघु (१ १)",
      laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+8 (16+16) यति • चरणांत दो लघु (१ १)",
      pattern12: "",
      def: "जलहरण घनाक्षरी के प्रत्येक चरण में 32 वर्ण होते हैं, 16, 16 (या 8, 8, 8, 8) वर्णों पर यति होती है तथा चरणांत में दो लघु वर्ण (31वाँ व 32वाँ वर्ण = १ १) अनिवार्य रूप से आते हैं। चारों पद समतुकांत होते हैं।",
      distinction: "जलहरण और हरिहरण दोनों में 32 वर्ण व अंत दो लघु (१ १) होता है; अंतर यह है कि हरिहरण में प्रत्येक यति पर ‘पद सानुप्रास’ अनिवार्य है, जलहरण में नहीं।",
      example: "रीझि गये दृग मेरे या उस सिंगार पर, ललित लिलार पर चारु चिकुरारी पर।\nअमल कपोल पर कमल बदन पर, तरल तरैय्यन की रुचिर रवारी पर।\nदास पग पग दूनो देह गति दग दग, जगमग है रही कपूर धूरि सारी पर।\nजैसी छबि मेरे चित चढ़ि आई प्यारी आज, तैसियै तू चढ़ि आई बनिकै अटारी पर?",
      poet: "महाकवि भिखारीदास",
      extraExamples: [
        { text: "भरत सदा ही पूजे पादुका उते सनेम, इते राम सीय बंधु सहित सिधारे बन।\nमिले हनुमान त्यों सुकंठ सों मिताई ठानि, वाली हति दीनों राज्य सुग्रीवहिं जानि जन॥", poet: "पारंपरिक मानक उदाहरण" }
      ]
    },
    {
      id: "v_janharan_ghanakshari",
      name: "जनहरण घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)",
      varnaCount: 31,
      isMuktVarnik: true,
      ganaFormula: "31 वर्ण प्रति चरण • 16, 15 (या 8, 8, 8, 7) यति • प्रथम 30 लघु + 31वाँ गुरु (२)",
      laghuGuruStr: "१×30 + २  •  8, 8, 8, 7 यति • 30 लघु + 1 अंतिम गुरु",
      pattern12: "",
      def: "जनहरण घनाक्षरी 31 वर्णों (16, 15 या 8, 8, 8, 7 यति) का विशिष्ट वर्णिक छंद है। इसके प्रत्येक चरण के प्रथम 30 वर्ण अनिवार्यतः लघु (१) होते हैं और केवल अंतिम 31वाँ वर्ण गुरु (२) होता है। चारों चरण समतुकांत रहते हैं।",
      distinction: "मनहरण घनाक्षरी में आरंभिक 30 वर्णों पर लघु-गुरु का बंधन नहीं होता, जबकि जनहरण में प्रथम 30 के 30 वर्ण लघु होना अनिवार्य है।",
      example: "मत डर मन प्रन कर सत पथ चल, कहन बिगत गत कुगत रहन दे।\nअगनित जरत प्रगति लखि दुरमति, हिय अंधरन जन बकत रहन दे।\nजल पथ गजबत चुप कुछ कह मत, सुनिवत स्वर नित करत रहन दे।\nगिरि रज कण बन हटत बिघन पथ, सुकृत सुरसरित बहत रहन दे॥",
      poet: "ओम प्रकाश बरसैय्याँ",
      extraExamples: []
    },
    {
      id: "v_damaru_ghanakshari",
      name: "डमरू घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 8, 8, 8, 8 (या 16, 16) यति • सभी 32 वर्ण लघु (बिना मात्रा के)",
      laghuGuruStr: "१×32 (सर्व-लघु) • 8+8+8+8 यति • मात्रा-रहित 32 लघु वर्ण",
      pattern12: "",
      def: "डमरू घनाक्षरी के प्रत्येक चरण में 8, 8, 8, 8 (या 16, 16) की यति पर कुल 32 वर्ण होते हैं और सभी 32 के 32 वर्ण लघु (मात्रा-रहित / ह्रस्व) होते हैं। चारों चरणों के अंत में समान तुक होता है। डमरू जैसी त्वरित ध्वनि-लय के कारण इसका यह नाम पड़ा।",
      distinction: "जनहरण में 30 लघु + 1 अंतिम गुरु (31 वर्ण) होता है, जबकि डमरू घनाक्षरी में सभी 32 वर्ण पूर्णतः लघु (बिना दीर्घ मात्रा) होते हैं।",
      example: "प्रणय पवन बह, भरत जगत सब, नगर डगर घर, अतन मदन मद।\nचमक दमक नभ, अमल कमल सर, लहर लहर हर, तन मन गद गद॥",
      poet: "ओम प्रकाश बरसैय्याँ",
      extraExamples: [
        { text: "रहत रजत नग नगर न गज तट, गज खल कल गर गरल तरल धर।\nन गनत गन यश सघन अगन गन, अतन हतन तन लसत नखर कर॥", poet: "पारंपरिक शास्त्रीय उदाहरण" }
      ]
    },
    {
      id: "v_vijaya_ghanakshari",
      name: "विजया घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 8, 8, 8, 8 पर यति • अंत लघु-गुरु (१ २) या नगण (१ १ १) • पद सानुप्रास",
      laghuGuruStr: "8+8+8+8 यति • अंत १ २ या नगण (१ १ १) • पद सानुप्रास अनिवार्य",
      pattern12: "",
      def: "विजया घनाक्षरी के प्रत्येक चरण में 8, 8, 8, 8 वर्णों पर यति होती है, चरणांत में लघु-गुरु (१ २) अथवा नगण (तीन लघु १ १ १) आता है तथा यतियों पर ‘पद सानुप्रास’ (आंतरिक समतुकांतता — प्रत्येक पद की तीनों आंतरिक यति या समस्त 16 यतियाँ समतुकांत) अनिवार्य होता है।",
      distinction: "32 वर्ण के सानुप्रास त्रयी में: विजया का अंत १ २ (या १ १ १), कृपाण का अंत २ १ तथा हरिहरण का अंत १ १ होता है।",
      example: "बजाई कान्ह बाँसुरी, तीनों लोक बस करी, बाँसुरी है रस भरी, छतीसों रागिनी भरी।\nकान ज्यों भनक परी, सुधि बुधि सब हरी, मैं हो गयी हूँ बावरी, कैसे धीर कोई धरी॥",
      poet: "ओंकार नाथ दुखिया",
      extraExamples: []
    },
    {
      id: "v_kripan_ghanakshari",
      name: "कृपाण घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 8, 8, 8, 8 पर यति • अंत गुरु-लघु (२ १) • पद सानुप्रास",
      laghuGuruStr: "8+8+8+8 यति • अंत गुरु-लघु (२ १) • पद सानुप्रास (सभी 16 यति समतुकांत)",
      pattern12: "",
      def: "कृपाण घनाक्षरी के प्रत्येक चरण में 8, 8, 8, 8 वर्णों पर यति, चरणांत में 1 गुरु + 1 लघु (२ १) तथा प्रत्येक यति पर अन्त्यानुप्रास की भाँति अनुप्रास (पद सानुप्रास) अनिवार्य होता है। चारों पदों की सभी 16 यतियाँ समतुकांत रखी जाती हैं।",
      distinction: "जब रूप घनाक्षरी (32 वर्ण, अंत २ १) की प्रत्येक 8-वर्ण यति पर अनिवार्यतः पद सानुप्रास (आंतरिक तुकांत) जोड़ा जाए, तो वही ‘कृपाण घनाक्षरी’ कहलाती है।",
      example: "डायर की जान चाल, रानी झाँसी की बेहाल, नैन हुये लाल लाल, रक्त में आया उबाल।\nसेन को लिया सम्हाल, युद्ध की जला मशाल, ले के कर करवाल, अश्व चढ़ी ले के ढाल॥",
      poet: "ओंकार नाथ दुखिया",
      extraExamples: []
    },
    {
      id: "v_hariharan_ghanakshari",
      name: "हरिहरण घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 8, 8, 8, 8 पर यति • चरणांत दो लघु (१ १) • पद सानुप्रास",
      laghuGuruStr: "8+8+8+8 यति • अंत दो लघु (१ १) • पद सानुप्रास अनिवार्य",
      pattern12: "",
      def: "हरिहरण घनाक्षरी के प्रत्येक चरण में 8, 8, 8, 8 वर्णों पर यति होती है, चरणांत में दो लघु (१ १) अनिवार्य होते हैं तथा प्रत्येक यति पर अन्त्यानुप्रास की भाँति आंतरिक तुक (पद सानुप्रास) निभाया जाता है।",
      distinction: "जब जलहरण घनाक्षरी (32 वर्ण, अंत १ १) में प्रत्येक 8-वर्ण यति पर ‘पद सानुप्रास’ (समतुकांतता) का पालन हो, तब उसे ‘हरिहरण घनाक्षरी’ कहते हैं।",
      example: "कर करतार कर, कर यक तार कर, द्वार पे पसार कर, स्वर ए उचार कर।\nछोड़ घर बार कर, आया हेर हार कर, अब न अबार कर, दृष्टि एक बार कर॥",
      poet: "ओंकार नाथ दुखिया",
      extraExamples: []
    },
    {
      id: "v_sur_ghanakshari",
      name: "सूर घनाक्षरी (मुक्त वर्णिक • 30 वर्ण)",
      varnaCount: 30,
      isMuktVarnik: true,
      ganaFormula: "30 वर्ण प्रति चरण • 8, 8, 8, 6 पर यति • अंत लघु या गुरु स्वैच्छिक",
      laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+6 (16+14) यति • पदांत स्वैच्छिक (लघु/गुरु)",
      pattern12: "",
      def: "सूर घनाक्षरी घनाक्षरी परिवार का सबसे लघु-परिमाण (30 वर्ण) वाला मुक्त वर्णिक छंद है। इसमें प्रत्येक चरण में 8, 8, 8, 6 वर्णों पर यति होती है, चारों पद समतुकांत होते हैं तथा चरणांत में लघु या गुरु कुछ भी रह सकता है।",
      distinction: "अन्य घनाक्षरियों में 31, 32 या 33 वर्ण होते हैं; सूर घनाक्षरी में ठीक 30 वर्ण (8+8+8+6 यति) होते हैं और चरणांत पर लघु-गुरु का बंधन नहीं होता।",
      example: "परसि परमानंद, सींचि के कामना कंद, करहिं प्रगट प्रीति, प्रेम के प्रवाल।\nबचन रचन हास, समन सुख निवास, करहिं फलहिं फल, अभय रसाल॥",
      poet: "महाकवि सूरदास",
      extraExamples: []
    },
    {
      id: "v_dev_ghanakshari",
      name: "देव घनाक्षरी (मुक्त वर्णिक • 33 वर्ण)",
      varnaCount: 33,
      isMuktVarnik: true,
      ganaFormula: "33 वर्ण प्रति चरण • 8, 8, 8, 9 पर यति • चरणांत तीन लघु / नगण (१ १ १)",
      laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+9 यति • चरणांत नगण (१ १ १)",
      pattern12: "",
      def: "देव घनाक्षरी 33 वर्णों (8, 8, 8, 9 पर यति) का प्रसिद्ध मुक्त वर्णिक छंद है। इसके प्रत्येक चरण के अंत में नगण अर्थात तीन लघु (१ १ १) अनिवार्य होते हैं (प्रायः पुनरावृत्त शब्द जैसे ‘चमकि चमकि’, ‘दामिनी दमक’ सुंदर लगते हैं) और चारों चरण समतुकांत होते हैं।",
      distinction: "घनाक्षरी परिवार में सर्वाधिक 33 वर्ण (चौथे खंड में 9 वर्ण) केवल देव घनाक्षरी में होते हैं।",
      example: "झिल्ली झनकारैं पिक, चातक पुकारैं बन, मोरनि गुहारैं उठी, जुगुनू चमकि चमकि।\nघन घहराने अति, दादुर सुहाने बोलैं, पवन प्रबल बहै, बिजुरी दमक दमक॥",
      poet: "पारंपरिक शास्त्रीय उदाहरण",
      extraExamples: []
    },
    {
      id: "v_kaladhar_ghanakshari",
      name: "कलाधर घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)",
      varnaCount: 31,
      isMuktVarnik: true,
      ganaFormula: "31 वर्ण प्रति चरण • 8, 8, 8, 7 यति • गुरु-लघु (२ १) × 15 + अंत 1 गुरु (२)",
      laghuGuruStr: "२१ × 15 + २  •  8+8+8+7 यति • चरणांत गुरु (२)",
      pattern12: "",
      def: "कलाधर घनाक्षरी 31 वर्णों (8, 8, 8, 7 पर यति) का विशिष्ट घनाक्षरी भेद है। इसमें प्रत्येक पद में गुरु-लघु (२ १) का क्रम 15 बार आता है और अंत में 1 गुरु (२) वर्ण होता है। चारों पद समतुकांत होते हैं।",
      distinction: "31 वर्ण के तीनों भेदों में: मनहरण (मुक्त लघु-गुरु, अंत २), जनहरण (30 लघु + 1 गुरु) तथा कलाधर (२१ × 15 + २) अलग-अलग शिल्प रखते हैं।",
      example: "जाय के भरत्थ चित्रकूट राम पास बेगि, हाथ जोरि दीन है सुप्रेम तें बिनैं करी।\nदेखि रघुनाथ भाइ-प्रेम को अपार रूप, नेह भरि बाहु भेंटी पीर सब ही हरी॥",
      poet: "पारंपरिक शास्त्रीय उदाहरण",
      extraExamples: []
    },
    {
      id: "v_madan_ghanakshari",
      name: "मदन घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)",
      varnaCount: 32,
      isMuktVarnik: true,
      ganaFormula: "32 वर्ण प्रति चरण • 16, 16 (या 8, 8, 8, 8) यति • चरणांत दो गुरु (२ २)",
      laghuGuruStr: "मुक्त गण-क्रम • 8+8+8+8 (16+16) यति • चरणांत दो गुरु (२ २)",
      pattern12: "",
      def: "मदन घनाक्षरी 32 वर्णों (16, 16 या 8, 8, 8, 8 पर यति) का मुक्त वर्णिक छंद है। इसके प्रत्येक चरण के अंत में दो गुरु (२ २) अनिवार्य रूप से आते हैं तथा चारों चरण समतुकांत होते हैं।",
      distinction: "32 वर्ण के बिना-सानुप्रास भेदों में: रूप (अंत २ १), जलहरण (अंत १ १) तथा मदन घनाक्षरी (अंत २ २) पदांत के आधार पर भिन्न हैं।",
      example: "श्याम घन छाए नभ, मोर सुर गाए सब, मंद-मंद डोलत है, शीतल समीर आज।\nरास रचै वृंदावन, हर्षित है जन-मन, बाजे मधु बाँसुरी सुहावन शरीर आज॥",
      poet: "मानक उदाहरण",
      extraExamples: []
    }
  ];

  // Merge cleanly into window.VARNIK_CHHAND_CATALOG with ZERO duplicates (update existing by id/name, insert missing)
  if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) {
    GHANAKSHARI_12.forEach(function(item) {
      var idx = window.VARNIK_CHHAND_CATALOG.findIndex(function(x) {
        return x.id === item.id || (x.name && item.name && x.name.split(" (")[0].trim() === item.name.split(" (")[0].trim());
      });
      if (idx >= 0) {
        window.VARNIK_CHHAND_CATALOG[idx] = Object.assign({}, window.VARNIK_CHHAND_CATALOG[idx], item);
      } else {
        window.VARNIK_CHHAND_CATALOG.push(Object.assign({}, item));
      }
    });
    // Final deduplication safety guard by id
    var seenV = {};
    window.VARNIK_CHHAND_CATALOG = window.VARNIK_CHHAND_CATALOG.filter(function(x) {
      if (!x || !x.id || seenV[x.id]) return false;
      seenV[x.id] = true;
      return true;
    });
  }

  // Enrich Ganaka target dropdown with all 12 Ghanakshari types cleanly (no duplicates!)
  var _v48RenderMatraPane = window.renderMatraPane;
  if (typeof _v48RenderMatraPane === "function") {
    window.renderMatraPane = function() {
      _v48RenderMatraPane();
      var sel = document.getElementById("matra-target-select");
      if (sel && !sel.dataset.v51Ghanakshari) {
        sel.dataset.v51Ghanakshari = "1";
        var tgt = state.matraTargetChhand || "auto";
        // Remove standalone duplicate v_manharan_kavitt from any other optgroup before adding clean Ghanakshari optgroup
        var oldOpt = sel.querySelector('option[value="v_manharan_kavitt"]');
        if (oldOpt) oldOpt.remove();
        var ghGrp = document.createElement("optgroup");
        ghGrp.label = "📜 मुक्त वर्णिक / घनाक्षरी परिवार (30–33 वर्ण • 12 भेद)";
        ghGrp.innerHTML = GHANAKSHARI_12.map(function(g, idx) {
          return "<option value=\"" + esc(g.id) + "\" " + (tgt === g.id ? "selected" : "") + ">" + (idx + 1) + ". " + esc(g.name) + "</option>";
        }).join("");
        var varnikOpt = sel.querySelector('optgroup[label*="वर्णिक"]');
        if (varnikOpt && varnikOpt.parentNode) {
          varnikOpt.parentNode.insertBefore(ghGrp, varnikOpt);
        } else {
          sel.appendChild(ghGrp);
        }
      }
    };
  }
})();

/* ============================================================================
   KAVYA CHAUPAL v13.60 — वैज्ञानिक, बहु-विन्यास (Layout-Agnostic) एवं सूक्ष्म-विभेदक
   संपूर्ण छंद एवं विधा विश्लेषक इंजन
   1. यति (,) के साथ या बिना यति, पूर्ण चरण (4 पंक्ति) या विभाजित चरण (8/16 पंक्ति)
      या एक ही पंक्ति में '।' द्वारा पृथक — हर विन्यास में सटीक पहचान!
   2. वर्णिक बनाम मात्रिक का गणितीय स्थिरता परीक्षण (MAD / Consistency Comparator):
      घनाक्षरी में 1–2 वर्ण की त्रुटि होने पर भी 'मुक्त छंद' नहीं कहेगा — सटीक घनाक्षरी
      पहचानकर उसी पंक्ति का सटीक वर्ण-सुधार बताएगा!
   3. सूक्ष्म अंतर विभेदक (Fine-Grained Discriminator):
      • 24 मा.: दोहा (13+11, अंत २१, सम तुक) ≠ सोरठा (11+13, विषम २१ व विषम तुक) ≠ रोला (11+13, अंत २२/११) ≠ रूपमाला (14+10, अंत २१) ≠ दिगपाल/सारस (मापनी)
      • 26 मा.: गीतिका (मापनी 14+12) ≠ विष्णुपद (16+10 अंत २) ≠ शंकर (16+10 अंत २१)
      • 28 मा.: हरिगीतिका (मापनी 16+12) ≠ गीता/शुद्धगीता (मापनी 14+14) ≠ उल्लाला (15+13) ≠ सार (16+12 मापनी-मुक्त)
      • 30 मा.: श्रीगीतिका (मापनी) ≠ ताटंक (अंत २२२) ≠ कुकुभ (अंत २२) ≠ लावणी (16+14 मुक्त अंत)
      • 22 मा.: बिहारी (मापनी) ≠ राधिका (13+9) ≠ कुण्डल (12+10) ≠ रास (11+11)
      • 16 मा.: चौपाई (अंत १२१/२२१ वर्जित) ≠ श्रृंगार (अंत २१) ≠ पदपादाकुलक (मुक्त अंत)
      • 30–33 वर्ण: सभी 12 प्रामाणिक घनाक्षरी भेद + 48+ शुद्ध वर्णवृत्त/सवैया
   ============================================================================ */
(function() {
  /* ---------------- 1. CONSTANTS & TEXT NORMALIZERS ---------------- */
  var SEP_LINE_135 = /^[\s*\-_=~•·✦❖🪔🌹✨─━═\.]{3,}$/;
  var META_PREFIX_135 = /^\s*(?:रचनाकार|कवि|कवयित्री|लेखक|शीर्षक|विषय|विधा|छंद|छन्द|बह्र|बहर|मापनी|रदीफ़|क़ाफ़िया|तख़ल्लुस|संदर्भ|साभार|प्रस्तुति|दिनांक|स्थान)\s*[:：\-—]/;
  var STANZA_LABEL_135 = /^\s*(?:\[|\(|【)?\s*(?:मुखड़ा|स्थाई|स्थायी|टेक|अंतरा|अन्तरा|बंद|बन्द|छंद|पद|चरण|मतला|मक़्ता|मक्ता|शेर|दोहा|रोला|उल्लाला|सोरठा|चौपाई|कवित्त|घनाक्षरी|सवैया|गीत|नवगीत|ग़ज़ल|मुक्तक)\s*[0-9०-९]*\s*(?:\]|\)|】)?\s*[:：\-—]*\s*$/;
  var STRIP_DECOR_135 = /[🙏🌹🪔✨🌸🌺❤️💖💐🎵🎶✍️✒️📜👑⭐🌟🔥❖✦•*~\-_=।॥|]/g;
  var EMOJI_EDGE_135 = /^\s*[🙏🌹🪔✨🌸🌺❤️💖💐🎵🎶✍️✒️📜👑⭐🌟🔥]|[🙏🌹🪔✨🌸🌺❤️💖💐🎵🎶✍️✒️📜👑⭐🌟🔥]\s*$/;

  var SPLIT_MATRIK_CATALOG_135 = [
    { y1: 16, y2: 14, total: 30, id: "m_kukubh_lavani", name: "लावणी / कुकुभ / ताटंक छंद (16 + 14 = 30 मात्रा)", mukt: true },
    { y1: 16, y2: 12, total: 28, id: "m_saar",          name: "सार छंद (16 + 12 = 28 मात्रा)", mukt: true },
    { y1: 16, y2: 11, total: 27, id: "m_sarsi",         name: "सरसी / कबीर / सुमंदर छंद (16 + 11 = 27 मात्रा)", mukt: true },
    { y1: 14, y2: 12, total: 26, id: "m_gitika",        name: "गीतिका छंद (14 + 12 = 26 मात्रा)", mukt: false },
    { y1: 16, y2: 10, total: 26, id: "m_vishnupad",     name: "विष्णुपद / शंकर छंद (16 + 10 = 26 मात्रा)", mukt: true },
    { y1: 16, y2: 9,  total: 25, id: "m_gaganangana",   name: "गगनांगना छंद (16 + 9 = 25 मात्रा)", mukt: true },
    { y1: 13, y2: 12, total: 25, id: "m_muktamani",     name: "मुक्तामणि छंद (13 + 12 = 25 मात्रा)", mukt: true },
    { y1: 11, y2: 13, total: 24, id: "m_rola",          name: "रोला छंद (11 + 13 = 24 मात्रा)", mukt: true },
    { y1: 14, y2: 10, total: 24, id: "m_roopmala",      name: "रूपमाला / मदन छंद (14 + 10 = 24 मात्रा)", mukt: true },
    { y1: 13, y2: 11, total: 24, id: "m_doha",          name: "दोहा छंद (13 + 11 = 24 मात्रा)", mukt: true },
    { y1: 15, y2: 11, total: 26, id: "m_dohi",          name: "दोही छंद (15 + 11 = 26 मात्रा)", mukt: true },
    { y1: 16, y2: 7,  total: 23, id: "m_nishchal",      name: "निश्चल छंद (16 + 7 = 23 मात्रा)", mukt: true },
    { y1: 13, y2: 9,  total: 22, id: "m_radhika",       name: "राधिका छंद (13 + 9 = 22 मात्रा)", mukt: true },
    { y1: 12, y2: 10, total: 22, id: "m_kundal_udiyana",name: "कुण्डल / उड़ियाना छंद (12 + 10 = 22 मात्रा)", mukt: true },
    { y1: 11, y2: 11, total: 22, id: "m_raas",          name: "रास छंद (11 + 11 = 22 मात्रा)", mukt: true },
    { y1: 16, y2: 15, total: 31, id: "m_veer_aalha",    name: "बीर / आल्ह छंद (16 + 15 = 31 मात्रा)", mukt: true },
    { y1: 16, y2: 16, total: 32, id: "m_padpadakulak",  name: "राधेश्यामी / मत्तसवैया / चौपाई युग्म (16 + 16 = 32 मात्रा)", mukt: true },
    { y1: 15, y2: 13, total: 28, id: "m_ullala",        name: "उल्लाला छंद (15 + 13 = 28 मात्रा)", mukt: true },
    { y1: 12, y2: 7,  total: 19, id: "m_barvai",        name: "बरवै छंद (12 + 7 = 19 मात्रा)", mukt: true }
  ];

  var MATRA_NAME_MAP_135 = {
    11: "अहीर / आभीर छंद (मापनी-मुक्त सम मात्रिक • 11 मात्रा)",
    12: "तोमर छंद (मापनी-मुक्त सम मात्रिक • 12 मात्रा • अंत २१)",
    14: "हाकलि / मानव छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)",
    15: "चौपई / जयकरी छंद (मापनी-मुक्त सम मात्रिक • 15 मात्रा)",
    16: "चौपाई / पदपादाकुलक छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)",
    18: "18-मात्रा सम मात्रिक लय",
    19: "बरवै / 19-मात्रा मात्रिक लय",
    20: "20-मात्रा सम मात्रिक लय",
    22: "राधिका / कुण्डल / रास छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)",
    23: "निश्चल छंद (मापनी-मुक्त सम मात्रिक • 23 मात्रा • 16+7 यति)",
    24: "रोला / रूपमाला छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)",
    25: "मुक्तामणि / गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)",
    26: "विष्णुपद / शंकर छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा • 16+10 यति)",
    27: "सरसी / कबीर / सुमंदर छंद (मापनी-मुक्त सम मात्रिक • 27 मात्रा • 16+11 यति)",
    28: "सार छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा • 16+12 यति)",
    30: "लावणी / कुकुभ / ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा • 16+14 यति)",
    31: "बीर / आल्ह छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा • 16+15 यति)",
    32: "राधेश्यामी / त्रिभंगी छंद (मापनी-मुक्त सम मात्रिक • 32 मात्रा)"
  };

  function modalVal135(arr) {
    if (!arr || !arr.length) return 0;
    var freq = {}, orig = {};
    arr.forEach(function(v) {
      var k = String(v);
      freq[k] = (freq[k] || 0) + 1;
      orig[k] = v;
    });
    var bestK = String(arr[0]), bestC = -1;
    Object.keys(freq).forEach(function(k) {
      if (freq[k] > bestC) { bestC = freq[k]; bestK = k; }
    });
    return orig[bestK];
  }

  function madAround135(arr, center) {
    if (!arr || !arr.length) return 99;
    var sum = 0;
    for (var i = 0; i < arr.length; i++) sum += Math.abs(arr[i] - center);
    return sum / arr.length;
  }

  function normalizeLinePunct135(line) {
    var s = String(line || "").trim();
    if (!s) return "";
    // Convert fake ASCII purna-virams typed at end of Hindi lines ("आती है 1", "आती है |", "आती है l", "आती है 11")
    s = s.replace(/([\u0900-\u097F][^\n]*?)\s*(?:11|\|\||ll|II)\s*$/g, "$1॥");
    s = s.replace(/([\u0900-\u097F][^\n]*?)\s+(?:1|\||l|I)\s*$/g, "$1।");
    s = s.replace(/([\u0900-\u097F])(?:1|\|)\s*$/g, "$1।");
    return s.trim();
  }

  function cleanWords135(line) {
    var norm = normalizeLinePunct135(line);
    return norm
      .replace(/(?:^|\s)(?:l{1,2}|I{1,2}|1{1,2}|\|{1,2})(?=\s|$)/g, " ")
      .replace(/[।॥,.;:!?'"‘’“”()\[\]\-—…\/|•*✨🌹🪔🎵🎶🙏❤️💖0-9०-९]/g, " ")
      .trim().split(/\s+/).filter(Boolean);
  }

  function isSameOrNearTek135(lineA, lineB) {
    var wa = cleanWords135(lineA), wb = cleanWords135(lineB);
    if (!wa.length || !wb.length) return false;
    if (wa.join(" ") === wb.join(" ")) return true;
    var minL = Math.min(wa.length, wb.length), maxL = Math.max(wa.length, wb.length);
    if (maxL - minL > 1 || minL < 3) return false;
    var same = 0;
    for (var i = 0; i < minL; i++) { if (wa[i] === wb[i]) same++; }
    return (same / maxL) >= 0.80;
  }

  /* ---------------- 2. PHONETIC HINDI / URDU QAFIYA & RADEEF ENGINE ---------------- */
  var VOWEL_SIGNS_135 = { "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "े": "ए", "ै": "ऐ", "ो": "ओ", "ौ": "औ" };
  var IND_VOWELS_135 = { "अ": "अ", "आ": "आ", "इ": "इ", "ई": "ई", "उ": "उ", "ऊ": "ऊ", "ऋ": "ऋ", "ए": "ए", "ऐ": "ऐ", "ओ": "ओ", "औ": "औ" };

  // STRICT VOWEL PRESERVATION (v92): NEVER collapse short इ/ई or उ/ऊ (prevents दिन/दीन, कुल/कूल, किला/गीला false rhymes!)
  function normVowel135(v) {
    return String(v || "");
  }

  function normTukWord135(w) {
    var s = String(w || "")
      .replace(/क़/g, "क").replace(/ख़/g, "ख").replace(/ग़/g, "ग").replace(/ज़/g, "ज")
      .replace(/ड़/g, "ड").replace(/ढ़/g, "ढ").replace(/फ़/g, "फ").replace(/य़/g, "य")
      .replace(/[^ऀ-ॿ]/g, "").replace(/\u093C/g, "");
    s = s.replace(/ङ्([कखगघ])/g, "ं$1").replace(/ञ्([चछजझ])/g, "ं$1").replace(/ण्([टठडढ])/g, "ं$1").replace(/न्([तथदध])/g, "ं$1").replace(/म्([पफबभ])/g, "ं$1");
    return s.replace(/िये$/, "िए").replace(/यी$/, "ई").replace(/यें$/, "एं").replace(/येँ$/, "एँ").replace(/ये$/, "ए");
  }

  function wordToCV135(word) {
    var s = normTukWord135(word);
    var units = [];
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === "्") {
        if (units.length && units[units.length - 1].v === "अ") {
          units[units.length - 1].v = "";
          units[units.length - 1].halant = true;
        }
        continue;
      }
      if (ch === "ं" || ch === "ँ") {
        if (units.length) units[units.length - 1].nasal = true;
        continue;
      }
      if (VOWEL_SIGNS_135[ch]) {
        if (units.length) units[units.length - 1].v = VOWEL_SIGNS_135[ch];
        continue;
      }
      if (IND_VOWELS_135[ch]) {
        units.push({ c: "", v: IND_VOWELS_135[ch], nasal: false, halant: false });
        continue;
      }
      if (/[\u0915-\u0939\u0958-\u095F]/.test(ch)) {
        units.push({ c: ch, v: "अ", nasal: false, halant: false });
      }
    }
    return units;
  }

  function getQafiyaSig135(word) {
    var units = wordToCV135(word);
    if (!units.length) return { key: "", looseKey: "", vowelEnd: false };
    var last = units[units.length - 1];
    if (last.c && last.v === "अ" && !last.nasal && !last.halant) {
      var qaid135 = "";
      var idxC = units.length - 2;
      if (idxC >= 0 && units[idxC].halant) { qaid135 = units[idxC].c + "्"; idxC--; }
      var prevV = (idxC >= 0 && units[idxC].v) ? (units[idxC].v + (units[idxC].nasal ? "ं" : "")) : "";
      return { key: prevV + "+" + qaid135 + "+" + last.c, looseKey: last.c, vowelEnd: false };
    }
    var endV = last.v + (last.nasal ? "ं" : "");
    var qaidO = "";
    var idxO = units.length - 2;
    if (idxO >= 0 && units[idxO].halant) { qaidO = units[idxO].c + "्"; idxO--; }
    var prevV2 = (idxO >= 0 && units[idxO].v) ? (units[idxO].v + (units[idxO].nasal ? "ं" : "")) : "";
    if (!last.c) return { key: prevV2 + "+" + qaidO + "+" + endV, looseKey: endV, vowelEnd: true };
    return { key: prevV2 + "+" + qaidO + "+" + last.c + "+" + endV, looseKey: last.c + "+" + endV, vowelEnd: true };
  }

  var GRAM_SUF_135 = ["वाला", "वाली", "वाले", "एगा", "एगी", "ेंगे", "कर", "पन", "दार", "वान", "हीन", "ता", "ती", "ते", "ना", "नी", "ने", "ओं", "यों"];

  function compareQafiyaStrict135(q1, q2, opts) {
    var cfg = (opts && typeof opts === "object") ? opts : {};
    var isUrduMode = !!cfg.isUrdu;
    var reqSharedCons = !!cfg.requireSharedCons;
    if (window.KC_AROOZ_API && typeof window.KC_AROOZ_API.compareQafiya === "function") {
      return window.KC_AROOZ_API.compareQafiya(q1, q2, { isUrdu: isUrduMode, requireSharedCons: reqSharedCons });
    }
    var n1 = normTukWord135(q1), n2 = normTukWord135(q2);
    if (!n1 || !n2) return { ok: false, dosh: "missing", ko: 0, reason: "तुकांत शब्द अनुपलब्ध" };
    if (n1 === n2) return { ok: true, dosh: "eeta", ko: 99, reason: "ईता / पुनरुक्ति दोष: ‘" + q1 + "’ दोहराया गया है" };
    var u1 = wordToCV135(n1), u2 = wordToCV135(n2);
    if (!u1.length || !u2.length) return { ok: false, dosh: "mismatch", ko: 0, reason: "तुक-साम्य नहीं मिला" };
    for (var si = 0; si < GRAM_SUF_135.length; si++) {
      var suf = GRAM_SUF_135[si];
      if (n1.length > suf.length && n2.length > suf.length && n1.slice(-suf.length) === suf && n2.slice(-suf.length) === suf) {
        var st1 = wordToCV135(n1.slice(0, n1.length - suf.length)), st2 = wordToCV135(n2.slice(0, n2.length - suf.length));
        if (st1.length && st2.length) {
          var su1 = st1[st1.length - 1], su2 = st2[st2.length - 1];
          if (su1.c && su2.c && su1.v === "अ" && su2.v === "अ" && !su1.nasal && !su2.nasal && !su1.halant && !su2.halant) {
            if (su1.c !== su2.c) {
              return { ok: false, dosh: "eeta_suffix_error", ko: 0, reason: "ईता / प्रत्यय-मात्र दोष: ‘" + q1 + "’ व ‘" + q2 + "’ में केवल ‘" + suf + "’ प्रत्यय मिल रहा है" };
            }
            if (st1.length >= 2 && st2.length >= 2) {
              var sp1 = st1[st1.length - 2], sp2 = st2[st2.length - 2];
              if (!!sp1.halant !== !!sp2.halant || (sp1.halant && sp1.c !== sp2.c)) {
                return { ok: false, dosh: "qaid_dosh", ko: 0, reason: "संयुक्त अक्षर / क़ैद दोष: मूल धातु की हलंत संरचना असमान है" };
              }
              var pv1 = (sp1.halant && st1.length >= 3) ? st1[st1.length - 3] : sp1;
              var pv2 = (sp2.halant && st2.length >= 3) ? st2[st2.length - 3] : sp2;
              if ((pv1.v || "") !== (pv2.v || "")) {
                return { ok: false, dosh: "poorva_matra_dosh", ko: 0, reason: "पूर्व-मात्रा दोष: ‘" + q1 + "’ (पूर्व स्वर ‘" + (pv1.v || "") + "’) बनाम ‘" + q2 + "’ (पूर्व स्वर ‘" + (pv2.v || "") + "’)" };
              }
              if (!!pv1.nasal !== !!pv2.nasal) return { ok: false, dosh: "nasal_dosh", ko: 0, reason: "अनुनासिकता दोष: पूर्व अनुस्वार/चन्द्रबिन्दु असमान है" };
            }
          }
        }
        break;
      }
    }
    var l1 = u1[u1.length - 1], l2 = u2[u2.length - 1];
    var closed1 = !!(l1.c && l1.v === "अ" && !l1.nasal && !l1.halant);
    var closed2 = !!(l2.c && l2.v === "अ" && !l2.nasal && !l2.halant);
    if (closed1 !== closed2) return { ok: false, dosh: "mismatch", ko: 0, reason: "पदांत असमान (स्वरान्त बनाम व्यञ्जनान्त)" };
    if (closed1) {
      if (l1.c !== l2.c) return { ok: false, dosh: "ravi_break", ko: 0, reason: "अंतिम व्यंजन भिन्न (‘" + l1.c + "’ बनाम ‘" + l2.c + "’)" };
      var ic1 = u1.length - 2, ic2 = u2.length - 2;
      var q1c = (ic1 >= 0 && u1[ic1].halant) ? u1[ic1].c : "";
      var q2c = (ic2 >= 0 && u2[ic2].halant) ? u2[ic2].c : "";
      if (q1c !== q2c) {
        return { ok: false, dosh: "qaid_dosh", ko: 0, reason: "संयुक्त अक्षर / क़ैद दोष: समान व्यंजन से पूर्व हलंत संरचना असमान है" };
      }
      if (q1c) ic1--;
      if (q2c) ic2--;
      var vc1 = ic1 >= 0 ? (u1[ic1].v || "") : "", vc2 = ic2 >= 0 ? (u2[ic2].v || "") : "";
      var nc1 = ic1 >= 0 ? !!u1[ic1].nasal : false, nc2 = ic2 >= 0 ? !!u2[ic2].nasal : false;
      if (vc1 !== vc2) return { ok: false, dosh: "poorva_matra_dosh", ko: 0, reason: "पूर्व-मात्रा दोष: ‘" + q1 + "’ (पूर्व स्वर ‘" + vc1 + "’) बनाम ‘" + q2 + "’ (पूर्व स्वर ‘" + vc2 + "’)" };
      if (nc1 !== nc2) return { ok: false, dosh: "nasal_dosh", ko: 0, reason: "अनुनासिकता दोष: अनुस्वार/चन्द्रबिन्दु असमान है" };
      return { ok: true, dosh: "", ko: 1, reason: "शुद्ध व्यञ्जनान्त तुकांत" };
    }
    if (l1.v !== l2.v) return { ok: false, dosh: "matra_tuk_dosh", ko: 0, reason: "अंतिम स्वर-मात्रा असमान (‘" + l1.v + "’ बनाम ‘" + l2.v + "’)" };
    if (l1.nasal !== l2.nasal) return { ok: false, dosh: "nasal_dosh", ko: 0, reason: "अनुनासिकता दोष: चन्द्रबिन्दु/अनुस्वार असमान है" };
    var ko = (l1.c && l1.c === l2.c) ? 1 : 0;
    var isBothMono = (u1.length === 1 && u2.length === 1);
    if (ko === 0 && !isBothMono && (reqSharedCons || (!isUrduMode && l1.c && l2.c))) {
      return { ok: false, dosh: "vyanjan_tuk_dosh", ko: 0, reason: "अंतिम व्यंजन तुक-दोष: ‘" + q1 + "’ (‘" + l1.c + l1.v + "’) व ‘" + q2 + "’ (‘" + l2.c + l2.v + "’) में अंतिम व्यंजन भिन्न है" };
    }
    var io1 = u1.length - 2, io2 = u2.length - 2;
    var q1o = (io1 >= 0 && u1[io1].halant) ? u1[io1].c : "";
    var q2o = (io2 >= 0 && u2[io2].halant) ? u2[io2].c : "";
    if (q1o !== q2o) {
      return { ok: false, dosh: "qaid_dosh", ko: 0, reason: "संयुक्त अक्षर / क़ैद दोष: समान पदांत से पूर्व हलंत संरचना असमान है" };
    }
    if (q1o) io1--;
    if (q2o) io2--;
    if (io1 < 0 && io2 < 0) return { ok: true, dosh: "", ko: ko, reason: "शुद्ध एकाक्षरी स्वरान्त तुकांत" };
    if ((io1 < 0) !== (io2 < 0)) return { ok: false, dosh: "poorva_matra_dosh", ko: 0, reason: "पूर्व-मात्रा संरचना असमान है" };
    var vo1 = u1[io1].v || "", vo2 = u2[io2].v || "";
    if (vo1 !== vo2) {
      var sh1 = (vo1 === "अ" || vo1 === "इ" || vo1 === "उ"), sh2 = (vo2 === "अ" || vo2 === "इ" || vo2 === "उ");
      if (isUrduMode && !reqSharedCons && sh1 && sh2 && (l1.v === "आ" || l1.v === "ई" || l1.v === "ऊ") && (ko === 0 || (l1.v === "आ" && l1.nasal))) {
        return { ok: true, dosh: "", ko: ko, reason: "शुद्ध शास्त्रीय उर्दू स्वरान्त क़ाफ़िया" };
      }
      return { ok: false, dosh: "poorva_matra_dosh", ko: 0, reason: "पूर्व-मात्रा दोष: ‘" + q1 + "’ (पूर्व स्वर ‘" + vo1 + "’) और ‘" + q2 + "’ (पूर्व स्वर ‘" + vo2 + "’) में समान वर्ण ‘" + (ko >= 1 ? (l1.c + l1.v) : l1.v) + "’ से पूर्व की मात्रा असमान है" };
    }
    if (!!u1[io1].nasal !== !!u2[io2].nasal) return { ok: false, dosh: "nasal_dosh", ko: 0, reason: "पूर्व अनुनासिकता दोष" };
    return { ok: true, dosh: "", ko: ko, reason: "शुद्ध तुकांत" };
  }

  function qafiyasRhyme135(q1, q2, opts) {
    var r = compareQafiyaStrict135(q1, q2, opts);
    return !!(r && r.ok);
  }

  function pairRadeefQafiya135(lineA, lineB, opts) {
    var wa = cleanWords135(lineA), wb = cleanWords135(lineB);
    if (!wa.length || !wb.length) return { radeef: "", q1: "", q2: "", rhymes: false };
    var ia = wa.length - 1, ib = wb.length - 1, rad = [];
    while (ia > 0 && ib > 0 && normTukWord135(wa[ia]) === normTukWord135(wb[ib]) && rad.length < 4) {
      rad.unshift(wa[ia]);
      ia--; ib--;
    }
    var q1 = wa[ia] || "", q2 = wb[ib] || "";
    return { radeef: rad.join(" "), q1: q1, q2: q2, rhymes: qafiyasRhyme135(q1, q2, opts) };
  }

  function linesRhyme135(lineA, lineB, opts) {
    if (isSameOrNearTek135(lineA, lineB)) return true;
    return pairRadeefQafiya135(lineA, lineB, opts).rhymes;
  }

  function analyzeRhymeGroup135(lines, idxs, labelPrefix, opts) {
    if (!idxs || !idxs.length) return { radeef: "", qafiyas: [], nonRhyming: [], issues: [] };
    var cfg = (opts && typeof opts === "object") ? opts : {};
    var isUrduGrp = !!cfg.isUrdu;
    var wList = idxs.map(function(i) { return cleanWords135(lines[i]); });
    var radWords = [];
    for (var step = 1; step <= 4; step++) {
      var cands = wList.map(function(ws) { return ws.length > step ? ws[ws.length - step] : ""; }).filter(Boolean);
      if (cands.length < Math.ceil(idxs.length * 0.6)) break;
      var normCands = cands.map(normTukWord135);
      var topNorm = modalVal135(normCands);
      var cnt = normCands.filter(function(w) { return w === topNorm; }).length;
      if (idxs.length >= 2 && cnt >= Math.ceil(idxs.length * 0.6)) {
        var origTop = cands.find(function(w) { return normTukWord135(w) === topNorm; }) || topNorm;
        radWords.unshift(origTop);
      } else break;
    }
    var rLen = radWords.length;
    var normRadStr = radWords.map(normTukWord135).join(" ");
    var qObjs = idxs.map(function(lineIdx, k) {
      var ws = wList[k];
      var matchR = rLen > 0 && ws.length > rLen && ws.slice(ws.length - rLen).map(normTukWord135).join(" ") === normRadStr;
      var qWord = matchR ? ws[ws.length - rLen - 1] : (ws.length ? ws[ws.length - 1] : "");
      return { lineNo: lineIdx + 1, idx: lineIdx, word: qWord, hasRadeef: matchR };
    });

    // Anchor = First two lines (Matla / Pratham Yugm) when they establish a valid rhyme; otherwise modal sig!
    var anchorQ = qObjs[0] ? qObjs[0].word : "";
    var matlaLockedCons = false;
    if (qObjs.length >= 2) {
      var firstPairCmp = compareQafiyaStrict135(qObjs[0].word, qObjs[1].word, { isUrdu: isUrduGrp });
      if (firstPairCmp.ok && firstPairCmp.dosh !== "eeta") {
        anchorQ = qObjs[0].word;
        if ((firstPairCmp.ko || 0) >= 1) matlaLockedCons = true;
      } else {
        var sigs = qObjs.map(function(q) { return getQafiyaSig135(q.word).key; }).filter(Boolean);
        if (sigs.length >= 2) {
          var domSig = modalVal135(sigs);
          var domObj = qObjs.find(function(q) { return getQafiyaSig135(q.word).key === domSig; });
          if (domObj) anchorQ = domObj.word;
        }
      }
    }

    var nonRhyming = [], issues = [], seenNormQ = {};
    var pfx = labelPrefix ? (labelPrefix + " • ") : "";
    qObjs.forEach(function(q, qPos) {
      var rOk = (rLen === 0 || q.hasRadeef);
      var cmp = (qPos === 0 && normTukWord135(q.word) === normTukWord135(anchorQ))
        ? { ok: true, dosh: "", reason: "" }
        : compareQafiyaStrict135(anchorQ, q.word, { isUrdu: isUrduGrp, requireSharedCons: matlaLockedCons });
      var qOk = !!(cmp && cmp.ok);
      var nq = normTukWord135(q.word);
      if (!rOk) {
        nonRhyming.push(q);
        issues.push(pfx + "पंक्ति " + q.lineNo + " — रदीफ़/पदांत दोष: अंत में समान रदीफ़ (‘" + radWords.join(" ") + "’) नहीं आया।");
      } else if (!qOk) {
        nonRhyming.push(q);
        issues.push(pfx + "पंक्ति " + q.lineNo + " (‘" + (q.word || "—") + "’) — " + (cmp.reason || ("समांत ‘" + q.word + "’ प्रमुख तुक ‘" + anchorQ + "’ से नहीं मिला")) + "।");
      } else if (nq && seenNormQ[nq]) {
        issues.push(pfx + "पंक्ति " + q.lineNo + " — ईता / पुनरावृत्ति दोष: तुकांत शब्द ‘" + q.word + "’ पंक्ति " + seenNormQ[nq] + " में पहले आ चुका है।");
      }
      if (nq && !seenNormQ[nq]) seenNormQ[nq] = q.lineNo;
    });
    return {
      radeef: radWords.join(" "),
      qafiyas: qObjs.map(function(q) { return { lineNo: q.lineNo, word: q.word || "—" }; }),
      anchorWord: anchorQ,
      nonRhyming: nonRhyming,
      issues: issues
    };
  }

  /* ---------------- 3. STAGE 0: SMART PRE-PARSER + SUPER-LINE SENTENCE SPLITTER ---------------- */
  function preprocessV135(rawText, metaHints) {
    var hints = metaHints || {};
    var knownTitle = String(hints.title || "").trim();
    var knownPoet = String(hints.poet || "").trim();
    var rawLines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");

    // If user pasted multiple charans on 1–2 single lines separated by '।' / '॥', expand them cleanly!
    var expandedRaw = [];
    rawLines.forEach(function(rl) {
      var t = rl.trim();
      if (!t) { expandedRaw.push(""); return; }
      var orthoV = window.analyzeHindiLineOrthographic(t).tokens.length;
      if (orthoV >= 42 && /[।॥]/.test(t)) {
        var parts = t.replace(/([।॥])\s+/g, "$1\n").split("\n").map(function(x) { return x.trim(); }).filter(Boolean);
        if (parts.length >= 2) {
          parts.forEach(function(p) { expandedRaw.push(p); });
          return;
        }
      }
      expandedRaw.push(t);
    });

    var excluded = [], tagged = [];
    expandedRaw.forEach(function(rl) {
      var t = rl.trim();
      if (!t) { tagged.push(["BLANK", ""]); return; }
      if (SEP_LINE_135.test(t)) {
        excluded.push({ line: t, reason: "विभाजक रेखा" });
        tagged.push(["SEP", t]);
      } else if (META_PREFIX_135.test(t)) {
        excluded.push({ line: t, reason: "कवि का नाम / शीर्षक / संदर्भ" });
        tagged.push(["META", t]);
      } else if (STANZA_LABEL_135.test(t)) {
        excluded.push({ line: t, reason: "खंड / विधा लेबल" });
        tagged.push(["META", t]);
      } else {
        tagged.push(["POEM", normalizeLinePunct135(t)]);
      }
    });

    function getPIdxs() {
      var arr = [];
      tagged.forEach(function(x, i) { if (x[0] === "POEM") arr.push(i); });
      return arr;
    }

    var pIdxs = getPIdxs();
    if (pIdxs.length >= 3) {
      var matras = pIdxs.map(function(i) { return window.analyzeHindiLineOrthographic(tagged[i][1]).total; }).sort(function(a, b) { return a - b; });
      var medM = matras[Math.floor(matras.length / 2)] || 1;

      for (var pass = 0; pass < 2; pass++) {
        pIdxs = getPIdxs();
        if (pIdxs.length < 3) break;
        var lastI = pIdxs[pIdxs.length - 1];
        var lastTxt = tagged[lastI][1];
        var cleanLast = lastTxt.replace(STRIP_DECOR_135, "").trim();
        var lastWords = cleanLast.split(/\s+/).filter(Boolean);
        var lastM = window.analyzeHindiLineOrthographic(lastTxt).total;
        var hasEmoji = EMOJI_EDGE_135.test(lastTxt);
        var hasPenQuote = /['‘’].+['‘’]/.test(lastTxt);
        var prevIsBreak = lastI > 0 && tagged[lastI - 1][0] !== "POEM";
        var matchesPoet = Boolean(knownPoet && cleanLast && (cleanLast === knownPoet || cleanLast.indexOf(knownPoet) !== -1 || knownPoet.indexOf(cleanLast) !== -1));
        var endsVerse = /[।॥?!]$/.test(lastTxt);
        var rhymesPrev = linesRhyme135(tagged[pIdxs[pIdxs.length - 2]][1], lastTxt);

        if (matchesPoet || (!endsVerse && lastWords.length <= 4 && !rhymesPrev && (
          hasEmoji || (hasPenQuote && lastM < medM * 0.85) || (prevIsBreak && lastM < medM * 0.72) || (lastWords.length <= 3 && lastM < medM * 0.62)
        ))) {
          excluded.push({ line: lastTxt, reason: "कवि का नाम (स्वतः पृथक)" });
          tagged[lastI] = ["META", lastTxt];
        } else break;
      }

      pIdxs = getPIdxs();
      if (pIdxs.length >= 3) {
        var firstI = pIdxs[0];
        var firstTxt = tagged[firstI][1];
        var cleanFirst = firstTxt.replace(STRIP_DECOR_135, "").trim();
        var firstWords = cleanFirst.split(/\s+/).filter(Boolean);
        var firstM = window.analyzeHindiLineOrthographic(firstTxt).total;
        var nextIsBreak = (firstI + 1 < tagged.length && tagged[firstI + 1][0] !== "POEM");
        var firstNorm = cleanWords135(firstTxt).join(" ");
        var titleNorm = cleanWords135(knownTitle).join(" ");
        var rhymesSec = linesRhyme135(firstTxt, tagged[pIdxs[1]][1]);
        var repeatsTek = pIdxs.slice(1).some(function(pi) { return isSameOrNearTek135(firstTxt, tagged[pi][1]); });
        var isFullVerse = (/[।॥?!]$/.test(firstTxt) && firstM >= medM * 0.72) || rhymesSec || repeatsTek || (!nextIsBreak && firstM >= medM * 0.78);
        var exactTitle = Boolean(titleNorm && firstNorm && firstNorm === titleNorm && !isFullVerse && (nextIsBreak || firstWords.length <= 4));

        if (!isFullVerse && (exactTitle || (!/[।॥?!]$/.test(firstTxt) && firstWords.length <= 5 && (
          (nextIsBreak && firstM < medM * 0.78) || (firstWords.length <= 2 && firstM < medM * 0.55)
        )))) {
          excluded.push({ line: firstTxt, reason: "शीर्षक पंक्ति (स्वतः पृथक)" });
          tagged[firstI] = ["META", firstTxt];
        }
      }
    }

    var lines = [], stanzas = [], curS = [];
    tagged.forEach(function(it) {
      if (it[0] === "POEM") { lines.push(it[1]); curS.push(it[1]); }
      else if ((it[0] === "BLANK" || it[0] === "SEP") && curS.length) { stanzas.push(curS); curS = []; }
    });
    if (curS.length) stanzas.push(curS);
    return { lines: lines, stanzas: stanzas, excluded: excluded };
  }

  /* ---------------- 4. STAGE 1: TRIPLE LINE MEASUREMENT + WORD-BOUNDARY MAP ---------------- */
  function measureLineV135(line) {
    var ortho = window.analyzeHindiLineOrthographic(line);
    var pron = window.analyzeHindiLinePronunciation(line);
    var wordEndMatras = [], wordEndVarnas = [], wordEndTokenIdxs = [];
    var mAcc = 0, vAcc = 0;
    for (var i = 0; i < ortho.tokens.length; i++) {
      mAcc += ortho.tokens[i].weight;
      vAcc += 1;
      var nextDiff = (i === ortho.tokens.length - 1) || (ortho.tokens[i + 1].wordIdx !== ortho.tokens[i].wordIdx);
      if (nextDiff) {
        wordEndMatras.push(mAcc);
        wordEndVarnas.push(vAcc);
        wordEndTokenIdxs.push(i);
      }
    }
    // [v26.05] Parse explicit internal comma/slash yati positions (ignore trailing comma at end of line)
    var trimmedL = String(line || "").trim();
    var hasPurnaViramEnd = /[।॥|!?]$/.test(trimmedL);
    var bodyForComma = trimmedL.replace(/[,،;\/।॥|!?\s]+$/g, "");
    var commaSegs = bodyForComma.split(/[,،;\/]+/).map(function(s) { return s.trim(); }).filter(Boolean);
    var explicitCommaYatiMatras = [], explicitCommaYatiVarnas = [];
    if (commaSegs.length >= 2) {
      var cmAcc = 0, cvAcc = 0;
      for (var cs = 0; cs < commaSegs.length - 1; cs++) {
        var cAn = window.analyzeHindiLineOrthographic(commaSegs[cs]);
        cmAcc += cAn.total;
        cvAcc += cAn.tokens.length;
        if (cmAcc > 0 && cmAcc < ortho.total) {
          explicitCommaYatiMatras.push(cmAcc);
          explicitCommaYatiVarnas.push(cvAcc);
        }
      }
    }
    return {
      line: line,
      tokens: ortho.tokens,
      orthoTokens: ortho.tokens,
      pronTokens: pron.tokens,
      total: ortho.total,
      orthoMatra: ortho.total,
      pronMatra: pron.total,
      varnaCount: ortho.tokens.length,
      rawSeq: ortho.tokens.map(function(t) { return t.weight; }).join(""),
      pronSeq: pron.tokens.map(function(t) { return t.weight; }).join(""),
      wordEndMatras: wordEndMatras,
      wordEndVarnas: wordEndVarnas,
      wordEndTokenIdxs: wordEndTokenIdxs,
      commaSegs: commaSegs,
      explicitCommaYatiMatras: explicitCommaYatiMatras,
      explicitCommaYatiVarnas: explicitCommaYatiVarnas,
      hasPurnaViramEnd: hasPurnaViramEnd,
      hasExplicitCommaYati: function() { return explicitCommaYatiMatras.length > 0; },
      hasExplicitYatiAtMatra: function(y) { return explicitCommaYatiMatras.indexOf(y) !== -1; },
      hasConflictingCommaYati: function(y) { return explicitCommaYatiMatras.length > 0 && explicitCommaYatiMatras.indexOf(y) === -1; },
      hasStrictYatiAtMatra: function(y) {
        if (explicitCommaYatiMatras.length > 0) return explicitCommaYatiMatras.indexOf(y) !== -1;
        return wordEndMatras.indexOf(y) !== -1;
      },
      yatiScore: function(y) {
        if (explicitCommaYatiMatras.indexOf(y) !== -1) return 2;
        if (explicitCommaYatiMatras.length > 0) return -2;
        return wordEndMatras.indexOf(y) !== -1 ? 1 : -1;
      },
      hasYatiAtMatra: function(y) { return wordEndMatras.indexOf(y) !== -1; },
      hasYatiAtVarna: function(y) { return wordEndVarnas.indexOf(y) !== -1; },
      getFirstHalfTextAtMatra: function(y) {
        var pos = wordEndMatras.indexOf(y);
        if (pos === -1) return "";
        var ws = cleanWords135(line);
        return ws.slice(0, pos + 1).join(" ");
      },
      getSecondHalfTextAtMatra: function(y) {
        var pos = wordEndMatras.indexOf(y);
        if (pos === -1) return "";
        var ws = cleanWords135(line);
        return ws.slice(pos + 1).join(" ");
      },
      getFirstHalfSeqAtMatra: function(y) {
        var pos = wordEndMatras.indexOf(y);
        if (pos === -1) return "";
        var endTok = wordEndTokenIdxs[pos];
        return ortho.tokens.slice(0, endTok + 1).map(function(t) { return t.weight; }).join("");
      },
      matchedPath: null,
      matchedGroups: null,
      geetRole: ""
    };
  }

  // [v26.05] Rola & Sam-Matrik 2-2 Pair (AABB) Rhyme Evaluator (accepts AABB as 100% pure, AAAA as optional!)
  function analyzeRolaPairRhyme135(lines, idxs, labelPrefix) {
    if (!idxs || idxs.length < 2) return { radeef: "", qafiyas: [], issues: [], scheme: "एकल पंक्ति" };
    if (idxs.length === 4) {
      var r01 = linesRhyme135(lines[idxs[0]], lines[idxs[1]]);
      var r23 = linesRhyme135(lines[idxs[2]], lines[idxs[3]]);
      var r02 = linesRhyme135(lines[idxs[0]], lines[idxs[2]]);
      if (r01 && r23 && r02) {
        var gAll = analyzeRhymeGroup135(lines, idxs, labelPrefix || "चतुष्पदी");
        return { radeef: gAll.radeef, qafiyas: gAll.qafiyas, issues: gAll.issues, scheme: "चतुष्पदी समतुकांत (AAAA — वैकल्पिक उत्तम)" };
      }
      var g1 = analyzeRhymeGroup135(lines, [idxs[0], idxs[1]], (labelPrefix ? (labelPrefix + " ") : "") + "युग्म 1 (चरण " + (idxs[0] + 1) + "-" + (idxs[1] + 1) + ")");
      var g2 = analyzeRhymeGroup135(lines, [idxs[2], idxs[3]], (labelPrefix ? (labelPrefix + " ") : "") + "युग्म 2 (चरण " + (idxs[2] + 1) + "-" + (idxs[3] + 1) + ")");
      return {
        radeef: g1.radeef || g2.radeef || "",
        qafiyas: g1.qafiyas.concat(g2.qafiyas),
        issues: g1.issues.concat(g2.issues),
        scheme: "द्वि-द्वि चरण समतुकांत (AABB — चरण " + (idxs[0] + 1) + "-" + (idxs[1] + 1) + " व " + (idxs[2] + 1) + "-" + (idxs[3] + 1) + ")"
      };
    }
    var pairQ = [], pairI = [], fRad = "";
    for (var pi = 0; pi + 1 < idxs.length; pi += 2) {
      var gp = analyzeRhymeGroup135(lines, [idxs[pi], idxs[pi + 1]], (labelPrefix ? (labelPrefix + " ") : "") + "युग्म " + ((pi / 2) + 1));
      if (gp.radeef && !fRad) fRad = gp.radeef;
      pairQ = pairQ.concat(gp.qafiyas);
      pairI = pairI.concat(gp.issues);
    }
    return { radeef: fRad, qafiyas: pairQ, issues: pairI, scheme: "द्वि-द्वि चरण समतुकांत (AABB)" };
  }

  // [v26.05] Deep Kundal Word / Ordered Word-Group Loop Checker (1 to 4 consecutive start words == end words!)
  function normKundalTok135(w) {
    return String(w || "").normalize("NFC").replace(/़/g, "").replace(/[ँं]/g, "ं").replace(/['’‘"“”`()\[\]{}।॥|,.;:!?—–-]/g, "").trim();
  }
  function checkKundalLoop135(firstLine, lastLine) {
    var wS = cleanWords135(firstLine).map(normKundalTok135).filter(Boolean);
    var wE = cleanWords135(lastLine).map(normKundalTok135).filter(Boolean);
    if (!wS.length || !wE.length) return { ok: false, matchedPhrase: "", wordCount: 0, startWord: wS[0] || "", endWord: wE[wE.length - 1] || "" };
    var maxK = Math.min(4, wS.length, wE.length);
    for (var k = maxK; k >= 1; k--) {
      var startSeq = wS.slice(0, k).join(" ");
      var endSeq = wE.slice(wE.length - k).join(" ");
      if (startSeq === endSeq) {
        return { ok: true, matchedPhrase: cleanWords135(firstLine).slice(0, k).join(" "), wordCount: k, startWord: cleanWords135(firstLine)[0], endWord: cleanWords135(lastLine)[cleanWords135(lastLine).length - 1] };
      }
    }
    // Check partial compound suffix match (e.g., first word "कमल" at end of "नीलकमल")
    if (wS[0].length >= 2 && wE[wE.length - 1].length > wS[0].length && wE[wE.length - 1].slice(-wS[0].length) === wS[0]) {
      return { ok: true, partial: true, matchedPhrase: cleanWords135(firstLine)[0], wordCount: 1, startWord: cleanWords135(firstLine)[0], endWord: cleanWords135(lastLine)[cleanWords135(lastLine).length - 1] };
    }
    return { ok: false, matchedPhrase: "", wordCount: 0, startWord: cleanWords135(firstLine)[0] || "", endWord: cleanWords135(lastLine)[cleanWords135(lastLine).length - 1] || "" };
  }
  function checkKundalBridge135(dohaLine2Item, rolaLine3Item) {
    if (!dohaLine2Item || !rolaLine3Item) return { ok: true, expected: "", actual: "" };
    var d2Half = dohaLine2Item.getSecondHalfTextAtMatra(13) || (dohaLine2Item.commaSegs && dohaLine2Item.commaSegs.length >= 2 ? dohaLine2Item.commaSegs[dohaLine2Item.commaSegs.length - 1] : "");
    var r1Half = rolaLine3Item.getFirstHalfTextAtMatra(11) || (rolaLine3Item.commaSegs && rolaLine3Item.commaSegs.length >= 2 ? rolaLine3Item.commaSegs[0] : "");
    if (!d2Half || !r1Half) return { ok: true, expected: d2Half, actual: r1Half };
    var n1 = cleanWords135(d2Half).map(normKundalTok135).filter(Boolean).join(" ");
    var n2 = cleanWords135(r1Half).map(normKundalTok135).filter(Boolean).join(" ");
    var w1 = n1.split(" "), w2 = n2.split(" ");
    var overlap = w1.filter(function(x) { return w2.indexOf(x) !== -1; }).length;
    var ok = (n1 === n2) || (w1.length >= 2 && overlap >= Math.max(2, w1.length - 1));
    return { ok: ok, expected: d2Half, actual: r1Half };
  }

  /* ---------------- 5. STAGE 2: AUTHOR INTENT & TARGET RESOLVER ---------------- */
  function resolveIntentV135(explicitGenre, explicitTarget) {
    var tgt = String(explicitTarget || "auto").trim();
    var g = String(explicitGenre || "").trim();
    var allV = Array.isArray(window.VARNIK_CHHAND_CATALOG) ? window.VARNIK_CHHAND_CATALOG : [];
    var allM = Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS) ? window.KC_UNIVERSAL_MAAPNI_METERS : [];

    var customList = (typeof state !== "undefined" && Array.isArray(state.customChhands))
      ? state.customChhands.filter(function(c) { return c && c.id && !c.deleted; })
      : [];

    if (tgt && tgt !== "auto") {
      var custById = customList.find(function(c) { return c.id === tgt; });
      if (custById && custById.id.indexOf("_custom_") !== -1) {
        return { family: "custom_chhand", targetId: custById.id, vidhaHint: "छंदबद्ध पद्य (" + (custById.name || "").split(" (")[0] + ")", forced: true };
      }
      if (tgt === "v_haiku" || tgt === "v_tanka") return { family: "varnik_laghu", targetId: tgt, vidhaHint: tgt === "v_haiku" ? "हाइकु" : "तांका", forced: true, nonUrduGenre: true };
      if (tgt === "v_geet") return { family: "vidha_geet", targetId: "v_geet", vidhaHint: "गीत", forced: true, nonUrduGenre: true };
      if (tgt === "v_navgeet") return { family: "vidha_geet", targetId: "v_navgeet", vidhaHint: "नवगीत", forced: true, nonUrduGenre: true };
      if (tgt === "v_gadyakavya") return { family: "gadyakavya_vidha", targetId: "v_gadyakavya", vidhaHint: "गद्यकाव्य", forced: true, nonUrduGenre: true };
      if (tgt === "v_ghazal" || tgt.indexOf("rb_") === 0) return { family: "urdu_bahar", targetId: tgt, vidhaHint: "ग़ज़ल", forced: true, nonUrduGenre: false };
      if (tgt === "v_qata") return { family: "urdu_bahar", targetId: "v_qata", vidhaHint: "क़ता", forced: true, nonUrduGenre: false };
      if (tgt === "v_rubai") return { family: "urdu_bahar", targetId: "v_rubai", vidhaHint: "रुबाई", forced: true, nonUrduGenre: false };
      if (tgt === "v_masnavi") return { family: "urdu_bahar", targetId: "v_masnavi", vidhaHint: "मसनवी", forced: true, nonUrduGenre: false };
      if (tgt === "v_nazm") return { family: "urdu_bahar", targetId: "v_nazm", vidhaHint: "नज़्म", forced: true, nonUrduGenre: false };
      if (tgt === "v_qasida") return { family: "urdu_bahar", targetId: "v_qasida", vidhaHint: "क़सीदा", forced: true, nonUrduGenre: false };
      if (tgt === "v_marsiya") return { family: "urdu_bahar", targetId: "v_marsiya", vidhaHint: "मर्सिया", forced: true, nonUrduGenre: false };
      if (tgt === "v_geetika_vidha") return { family: "vidha_geetika", targetId: "v_geetika_vidha", vidhaHint: "गीतिका (विधा)", forced: true, nonUrduGenre: true };
      if (tgt === "v_muktak") return { family: "vidha_muktak", targetId: "v_muktak", vidhaHint: "मुक्तक", forced: true, nonUrduGenre: true };
      var vHit = allV.find(function(x) { return x.id === tgt; });
      if (vHit) {
        var isMuktV = !!vHit.isMuktVarnik || (!vHit.pattern12 && vHit.varnaCount >= 30);
        return { family: isMuktV ? "varnik_mukt" : "varnik_vritt", targetId: tgt, vidhaHint: "", forced: true, nonUrduGenre: true };
      }
      var uHit = allM.find(function(x) { return x.id === tgt; });
      if (uHit) return { family: (uHit.id.indexOf("ub_") === 0 ? "urdu_bahar" : "matrik_maapni"), targetId: tgt, vidhaHint: "", forced: true, nonUrduGenre: uHit.id.indexOf("ub_") !== 0 };
      return { family: "matrik_mukt", targetId: tgt, vidhaHint: "", forced: true, nonUrduGenre: true };
    }

    if (g) {
      if (/घनाक्षरी|कवित्त/.test(g)) {
        var subId = "";
        if (/मनहरण/.test(g)) subId = "v_manharan_kavitt";
        else if (/रूप/.test(g)) subId = "v_roop_ghanakshari";
        else if (/जलहरण/.test(g)) subId = "v_jalharan_ghanakshari";
        else if (/जनहरण/.test(g)) subId = "v_janharan_ghanakshari";
        else if (/डमरू/.test(g)) subId = "v_damaru_ghanakshari";
        else if (/विजया/.test(g)) subId = "v_vijaya_ghanakshari";
        else if (/कृपाण/.test(g)) subId = "v_kripan_ghanakshari";
        else if (/हरिहरण/.test(g)) subId = "v_hariharan_ghanakshari";
        else if (/सूर/.test(g)) subId = "v_sur_ghanakshari";
        else if (/देव/.test(g)) subId = "v_dev_ghanakshari";
        else if (/कलाधर/.test(g)) subId = "v_kaladhar_ghanakshari";
        else if (/मदन/.test(g)) subId = "v_madan_ghanakshari";
        return { family: "varnik_mukt", targetId: subId, vidhaHint: "छंदबद्ध पद्य (" + g + ")", forced: true };
      }
      if (/सवैया|वर्णवृत्त|वर्णिक|अनुष्टुप्|श्लोक|उपजाति|शालिनी|इन्द्रवज्रा|इंद्रवज्रा|उपेन्द्रवज्रा|उपेंद्रवज्रा|भुजंगप्रयात|वसंततिलका|वसन्ततिलका|मालिनी|शार्दूलविक्रीडित|मन्दाक्रान्ता|मंदाक्रांता|शिखरिणी|स्रग्धरा|द्रुतविलम्बित|द्रुतविलंबित|वंशस्थ|दुर्मिल|मत्तगयन्द|मत्तगयंद|किरीट|सुमुखी|चामर|तोणक|दोदक|स्रग्विणी|रथोद्धता|स्वागता/.test(g)) {
        var matchedVId = "";
        if (Array.isArray(window.VARNIK_CHHAND_CATALOG)) {
          var gCleanV = g.replace(/[\s()\-–—]/g, "");
          var hitV = window.VARNIK_CHHAND_CATALOG.find(function(vc) {
            if (!vc || !vc.name || vc.isMuktVarnik) return false;
            var baseNm = String(vc.name).split(/[\s(/]/)[0].trim();
            return baseNm.length >= 3 && gCleanV.indexOf(baseNm) !== -1;
          });
          if (hitV) matchedVId = hitV.id;
        }
        return { family: "varnik_vritt", targetId: matchedVId, vidhaHint: "छंदबद्ध पद्य (" + g + ")", forced: true, nonUrduGenre: true };
      }
      if (/हाइकु/.test(g)) return { family: "varnik_laghu", targetId: "v_haiku", vidhaHint: "हाइकु", forced: true };
      if (/तांका/.test(g)) return { family: "varnik_laghu", targetId: "v_tanka", vidhaHint: "तांका", forced: true };
      if (/दोहा/.test(g)) return { family: "matrik_mukt", targetId: "m_doha", vidhaHint: "छंदबद्ध पद्य (दोहा)", forced: true };
      if (/सोरठा/.test(g)) return { family: "matrik_mukt", targetId: "m_soratha", vidhaHint: "छंदबद्ध पद्य (सोरठा)", forced: true };
      if (/चौपाई/.test(g)) return { family: "matrik_mukt", targetId: "m_chaupai", vidhaHint: "छंदबद्ध पद्य (चौपाई)", forced: true };
      if (/रोला/.test(g)) return { family: "matrik_mukt", targetId: "m_rola", vidhaHint: "छंदबद्ध पद्य (रोला)", forced: true };
      if (/गद्यकाव्य|गद्य\s*काव्य|गद्यगीत|गद्य\s*गीत/.test(g)) return { family: "gadyakavya_vidha", targetId: "v_gadyakavya", vidhaHint: "गद्यकाव्य", forced: true, nonUrduGenre: true };
      if (/रुबाई|रुबाईयाँ|रुबाइयाँ/.test(g)) return { family: "urdu_bahar", targetId: "v_rubai", vidhaHint: "रुबाई", forced: true, nonUrduGenre: false };
      if (/मसनवी/.test(g)) return { family: "urdu_bahar", targetId: "v_masnavi", vidhaHint: "मसनवी", forced: true, nonUrduGenre: false };
      if (/नज़्म|नज़्म|नज्म/.test(g)) return { family: "urdu_bahar", targetId: "v_nazm", vidhaHint: "नज़्म", forced: true, nonUrduGenre: false };
      if (/क़सीदा|क़सीदा|कसीदा/.test(g)) return { family: "urdu_bahar", targetId: "v_qasida", vidhaHint: "क़सीदा", forced: true, nonUrduGenre: false };
      if (/मर्सिया/.test(g)) return { family: "urdu_bahar", targetId: "v_marsiya", vidhaHint: "मर्सिया", forced: true, nonUrduGenre: false };
      if (/कहानी|लघुकथा|निबंध|निबन्ध|आलेख|संस्मरण|समीक्षा|रिपोर्ताज|एकांकी|नाटक|यात्रा\s*वृत्तांत|व्यंग्य\s*लेख|गद्य/.test(g)) return { family: "prose_gadya", targetId: "prose_gadya", vidhaHint: g, forced: true, nonUrduGenre: true };
      if (/कुण्डलिनी|कुंडलिनी/.test(g)) return { family: "matrik_mukt", targetId: "m_kundalini", vidhaHint: "छंदबद्ध पद्य (कुण्डलिनी)", forced: true, nonUrduGenre: true };
      if (/कुण्डलिया|कुंडलिया/.test(g)) return { family: "matrik_mukt", targetId: "m_kundaliya", vidhaHint: "छंदबद्ध पद्य (कुण्डलिया)", forced: true, nonUrduGenre: true };
      if (/छप्पय/.test(g)) return { family: "matrik_mukt", targetId: "m_chhappay", vidhaHint: "छंदबद्ध पद्य (छप्पय)", forced: true, nonUrduGenre: true };
      if (/बरवै/.test(g)) return { family: "matrik_mukt", targetId: "m_barvai", vidhaHint: "छंदबद्ध पद्य (बरवै)", forced: true, nonUrduGenre: true };
      if (/अहीर|आभीर/.test(g)) return { family: "matrik_mukt", targetId: "m_ahir", vidhaHint: "छंदबद्ध पद्य (अहीर)", forced: true, nonUrduGenre: true };
      if (/तोमर/.test(g)) return { family: "matrik_mukt", targetId: "m_tomar", vidhaHint: "छंदबद्ध पद्य (तोमर)", forced: true, nonUrduGenre: true };
      if (/हाकलि/.test(g)) return { family: "matrik_mukt", targetId: "m_hakali", vidhaHint: "छंदबद्ध पद्य (हाकलि)", forced: true, nonUrduGenre: true };
      if (/मानव/.test(g)) return { family: "matrik_mukt", targetId: "m_manav", vidhaHint: "छंदबद्ध पद्य (मानव)", forced: true, nonUrduGenre: true };
      if (/चौपई|जयकरी/.test(g)) return { family: "matrik_mukt", targetId: "m_chaupai_hindi", vidhaHint: "छंदबद्ध पद्य (चौपई)", forced: true, nonUrduGenre: true };
      if (/अरिल्ल/.test(g)) return { family: "matrik_mukt", targetId: "m_arill", vidhaHint: "छंदबद्ध पद्य (अरिल्ल)", forced: true, nonUrduGenre: true };
      if (/श्रृंगार|शृंगार/.test(g)) return { family: "matrik_mukt", targetId: "m_shringar", vidhaHint: "छंदबद्ध पद्य (श्रृंगार)", forced: true, nonUrduGenre: true };
      if (/राधिका/.test(g)) return { family: "matrik_mukt", targetId: "m_radhika", vidhaHint: "छंदबद्ध पद्य (राधिका)", forced: true, nonUrduGenre: true };
      if (/कुण्डल|उड़ियाना/.test(g) && !/कुण्डलिया|कुण्डलिनी/.test(g)) return { family: "matrik_mukt", targetId: "m_kundal_udiyana", vidhaHint: "छंदबद्ध पद्य (कुण्डल)", forced: true, nonUrduGenre: true };
      if (/रास/.test(g)) return { family: "matrik_mukt", targetId: "m_raas", vidhaHint: "छंदबद्ध पद्य (रास)", forced: true, nonUrduGenre: true };
      if (/निश्चल/.test(g)) return { family: "matrik_mukt", targetId: "m_nishchal", vidhaHint: "छंदबद्ध पद्य (निश्चल)", forced: true, nonUrduGenre: true };
      if (/रूपमाला|मदन/.test(g)) return { family: "matrik_mukt", targetId: "m_roopmala", vidhaHint: "छंदबद्ध पद्य (रूपमाला)", forced: true, nonUrduGenre: true };
      if (/मुक्तामणि/.test(g)) return { family: "matrik_mukt", targetId: "m_muktamani", vidhaHint: "छंदबद्ध पद्य (मुक्तामणि)", forced: true, nonUrduGenre: true };
      if (/गगनांगना/.test(g)) return { family: "matrik_mukt", targetId: "m_gaganangana", vidhaHint: "छंदबद्ध पद्य (गगनांगना)", forced: true, nonUrduGenre: true };
      if (/विष्णुपद/.test(g)) return { family: "matrik_mukt", targetId: "m_vishnupad", vidhaHint: "छंदबद्ध पद्य (विष्णुपद)", forced: true, nonUrduGenre: true };
      if (/शंकर/.test(g)) return { family: "matrik_mukt", targetId: "m_shankar", vidhaHint: "छंदबद्ध पद्य (शंकर)", forced: true, nonUrduGenre: true };
      if (/दोही/.test(g)) return { family: "matrik_mukt", targetId: "m_dohi", vidhaHint: "छंदबद्ध पद्य (दोही)", forced: true, nonUrduGenre: true };
      if (/पद्धरि|पद्धरी/.test(g)) return { family: "matrik_mukt", targetId: "m_paddhari", vidhaHint: "छंदबद्ध पद्य (पद्धरि)", forced: true, nonUrduGenre: true };
      if (/चौपैया/.test(g)) return { family: "matrik_mukt", targetId: "m_chaupaiya", vidhaHint: "छंदबद्ध पद्य (चौपैया)", forced: true, nonUrduGenre: true };
      if (/सरसी|सरगीतिका|कबीर|सुमंदर/.test(g)) return { family: "matrik_mukt", targetId: "m_sarsi", vidhaHint: "छंदबद्ध पद्य (सरसी)", forced: true, nonUrduGenre: true };
      if (/सार/.test(g) && !/सारस/.test(g)) return { family: "matrik_mukt", targetId: "m_saar", vidhaHint: "छंदबद्ध पद्य (सार)", forced: true, nonUrduGenre: true };
      if (/वीर|आल्हा|आल्ह/.test(g)) return { family: "matrik_mukt", targetId: "m_veer_aalha", vidhaHint: "छंदबद्ध पद्य (वीर/आल्हा)", forced: true, nonUrduGenre: true };
      if (/त्रिभंगी/.test(g)) return { family: "matrik_mukt", targetId: "m_tribhangi", vidhaHint: "छंदबद्ध पद्य (त्रिभंगी)", forced: true, nonUrduGenre: true };
      if (/आर्या/.test(g)) return { family: "matrik_mukt", targetId: "m_arya", vidhaHint: "छंदबद्ध पद्य (आर्या)", forced: true, nonUrduGenre: true };
      if (/उल्लाला/.test(g)) return { family: "matrik_mukt", targetId: "m_ullala", vidhaHint: "छंदबद्ध पद्य (उल्लाला)", forced: true, nonUrduGenre: true };
      if (/लावणी|कुकुभ|ताटंक/.test(g)) return { family: "matrik_mukt", targetId: "m_kukubh_lavani", vidhaHint: "छंदबद्ध पद्य (" + g + ")", forced: true, nonUrduGenre: true };
      if (/हरिगीतिका/.test(g)) return { family: "matrik_maapni", targetId: (/शुद्ध\s*हरिगीतिका/.test(g) ? "m_vachik_munishekhar" : "m_shrigitika"), vidhaHint: "छंदबद्ध पद्य (हरिगीतिका)", forced: true, nonUrduGenre: true };
      if (/ग़ज़ल|ग़ज़ल|गजल/.test(g)) return { family: "urdu_bahar", targetId: "v_ghazal", vidhaHint: "ग़ज़ल", forced: true };
      if (/क़ता|क़ता|कता/.test(g)) return { family: "urdu_bahar", targetId: "v_qata", vidhaHint: "क़ता", forced: true };
      if (/गीतिका/.test(g) && g.indexOf("छंद") === -1) return { family: "vidha_geetika", targetId: "v_geetika_vidha", vidhaHint: "गीतिका (विधा)", forced: true };
      if (/मुक्तक/.test(g)) return { family: "vidha_muktak", targetId: "v_muktak", vidhaHint: "मुक्तक", forced: true };
      if (/नवगीत/.test(g)) return { family: "vidha_geet", targetId: "v_geet", vidhaHint: "नवगीत", forced: true };
      if (g === "गीत") return { family: "vidha_geet", targetId: "v_geet", vidhaHint: "गीत", forced: true };
      // Dynamic lookup by name across Admin Custom Chhands & all catalogs!
      var gBase = g.split(" (")[0].trim();
      var custByName = customList.find(function(c) {
        var cBase = String(c.name || "").split(" (")[0].trim();
        return cBase && (cBase === gBase || cBase === g || gBase.indexOf(cBase) !== -1 || cBase.indexOf(gBase) !== -1);
      });
      if (custByName && custByName.id.indexOf("_custom_") !== -1) {
        return { family: "custom_chhand", targetId: custByName.id, vidhaHint: "छंदबद्ध पद्य (" + g + ")", forced: true };
      }
      var gNorm2574 = gBase.replace(/छंद|छन्द|सवैया|घनाक्षरी/g, "").replace(/[\s()\-–—]/g, "").trim();
      var vByName = allV.find(function(v) {
        var vBase = String(v.name || "").split(" (")[0].trim();
        if (!vBase) return false;
        if (vBase === gBase || vBase === g) return true;
        var vParts = vBase.split(/[\/]/).map(function(p) { return p.replace(/छंद|छन्द|सवैया|घनाक्षरी/g, "").replace(/[\s()\-–—]/g, "").trim(); }).filter(function(p) { return p.length >= 3; });
        return gNorm2574.length >= 3 && vParts.some(function(vp) { return vp === gNorm2574 || gNorm2574.indexOf(vp) !== -1 || vp.indexOf(gNorm2574) !== -1; });
      });
      if (vByName) {
        return { family: vByName.isMuktVarnik ? "varnik_mukt" : "varnik_vritt", targetId: vByName.id, vidhaHint: "छंदबद्ध पद्य (" + g + ")", forced: true, nonUrduGenre: true };
      }
      var mByName = allM.find(function(m) {
        var hBase = String(m.hindiName || "").split(" (")[0].trim();
        var uBase = String(m.urduName || "").split(" (")[0].trim();
        if ((hBase && hBase === gBase) || (uBase && uBase === gBase)) return true;
        var hParts = hBase.split(/[\/]/).map(function(p) { return p.replace(/छंद|छन्द|वाचिक/g, "").replace(/[\s()\-–—]/g, "").trim(); }).filter(function(p) { return p.length >= 3; });
        return gNorm2574.length >= 3 && hParts.some(function(hp) { return hp === gNorm2574; });
      });
      if (mByName) {
        return { family: (mByName.id.indexOf("ub_") === 0 ? "urdu_bahar" : "matrik_maapni"), targetId: mByName.id, vidhaHint: "छंदबद्ध पद्य (" + g + ")", forced: true, nonUrduGenre: mByName.id.indexOf("ub_") !== 0 };
      }
      return { family: "auto", targetId: "", vidhaHint: g, forced: false, nonUrduGenre: true };
    }
    return { family: "auto", targetId: "", vidhaHint: g || "", forced: false, nonUrduGenre: false };
  }


  /* ---------------- 5B. UNIVERSAL END-RULE CHECKER & CUSTOM CHHAND EVALUATOR (v13.60) ---------------- */
  function checkEndRule135(rawSeq, endRuleStr) {
    var norm = (typeof window.kcNormalizeEndRule === "function") ? window.kcNormalizeEndRule(endRuleStr || "") : String(endRuleStr || "").trim();
    if (!norm) return { checked: false, ok: true, desc: "" };
    var parts = norm.split(",").map(function(x) { return x.trim(); }).filter(Boolean);
    if (!parts.length) return { checked: false, ok: true, desc: "" };
    var req = [], forb = [];
    parts.forEach(function(p) {
      if (p.charAt(0) === "!") forb.push(p.slice(1));
      else req.push(p);
    });
    var ok = true, failReason = "";
    for (var fi = 0; fi < forb.length; fi++) {
      var f = forb[fi];
      if (f && rawSeq.slice(-f.length) === f) {
        ok = false;
        failReason = "चरणांत में ‘" + f + "’ वर्जित है";
        break;
      }
    }
    if (ok && req.length) {
      var anyMatch = req.some(function(r) { return r && rawSeq.slice(-r.length) === r; });
      if (!anyMatch) {
        ok = false;
        failReason = "चरणांत ‘" + req.join("’ या ‘") + "’ होना चाहिए (वर्तमान अंत: ‘" + rawSeq.slice(-Math.max(2, req[0].length)) + "’)";
      }
    }
    return { checked: true, ok: ok, failReason: failReason, req: req, forb: forb };
  }

  function evalCustomChhands135(la, intent) {
    var list = (typeof state !== "undefined" && Array.isArray(state.customChhands))
      ? state.customChhands.filter(function(c) { return c && c.id && !c.deleted && c.id.indexOf("_custom_") !== -1; })
      : [];
    if (!list.length || !la.length) return null;

    var onlyId = (intent.forced && intent.targetId && intent.targetId.indexOf("_custom_") !== -1) ? intent.targetId : "";
    var candsToCheck = onlyId ? list.filter(function(c) { return c.id === onlyId; }) : list;
    if (!candsToCheck.length) return null;

    var n = la.length;
    var lines = la.map(function(x) { return x.line; });
    var ms = la.map(function(x) { return x.orthoMatra; });
    var vcs = la.map(function(x) { return x.varnaCount; });
    var bestOut = null;

    candsToCheck.forEach(function(ch) {
      var isForcedThis = (onlyId === ch.id);
      var cat = ch.category || "maapni_mukt";
      var subType = String(ch.subType || "").trim();
      var cleanPat = (typeof window.kcNormalizePattern12 === "function") ? window.kcNormalizePattern12(ch.pattern || "") : String(ch.pattern || "").replace(/[^12]/g, "");
      var yatiList = (typeof window.kcParseYatiList === "function") ? window.kcParseYatiList(ch.yati || "") : [];
      var yatiSum = yatiList.reduce(function(a, b) { return a + b; }, 0);
      var normEnd = (typeof window.kcNormalizeEndRule === "function") ? window.kcNormalizeEndRule(ch.endRule || "") : String(ch.endRule || "");
      var rawNum = parseInt((typeof window.kcToAsciiDigits === "function") ? window.kcToAsciiDigits(cat === "varnik" ? (ch.varnaCount || ch.matra || "") : (ch.matra || "")) : (ch.matra || ch.varnaCount || ""), 10) || 0;
      var targetMatra = rawNum || (cleanPat ? cleanPat.split("").reduce(function(s, c) { return s + parseInt(c, 10); }, 0) : 0) || yatiSum;
      var targetVarna = rawNum || cleanPat.length || yatiSum;

      var cand = null;

      /* ---- A. CUSTOM MAAPNI-YUKT OR URDU BAHAR ---- */
      if ((cat === "maapni_yukt" || cat === "urdu_bahar") && cleanPat.length >= 4) {
        var isUrdu = (cat === "urdu_bahar");
        var evalItems = la, isSplit = false;
        var okCnt = 0, totalCost = 0, totalDrops = 0, paths = [];
        for (var k = 0; k < la.length; k++) {
          var toks = isUrdu ? la[k].pronTokens : la[k].orthoTokens;
          var r = matchMaapniDP135(toks, cleanPat, true, isUrdu ? 3 : 1, isUrdu);
          if (!r && isUrdu) r = matchMaapniDP135(la[k].orthoTokens, cleanPat, true, 3, true);
          if (r) { okCnt++; totalCost += r.cost; totalDrops += r.sp; paths.push(r.path); }
          else paths.push(null);
        }
        // Try split-2 half-lines if full lines didn't match!
        if (okCnt < la.length && la.length >= 4 && la.length % 2 === 0 && !isUrdu) {
          var merged = [], mOk = 0, mCost = 0, mDrops = 0, mPaths = [];
          for (var sp = 0; sp < la.length; sp += 2) {
            var mi = measureLineV135(la[sp].line + ", " + la[sp + 1].line);
            merged.push(mi);
            var mr = matchMaapniDP135(mi.orthoTokens, cleanPat, true, 1, false);
            if (mr) { mOk++; mCost += mr.cost; mDrops += mr.sp; mPaths.push(mr.path); }
            else mPaths.push(null);
          }
          if (mOk / merged.length > okCnt / la.length) {
            evalItems = merged; okCnt = mOk; totalCost = mCost; totalDrops = mDrops; paths = mPaths; isSplit = true;
          }
        }
        var ratio = okCnt / evalItems.length;
        if (isForcedThis || ratio >= 0.70) {
          var maapniIssues = [];
          var y1 = yatiList.length >= 2 ? yatiList[0] : 0;
          evalItems.forEach(function(item, idx) {
            if (!paths[idx]) {
              var actM = isUrdu ? item.pronMatra : item.orthoMatra;
              var df = actM - targetMatra;
              maapniIssues.push((isSplit ? ("चरण " + (idx + 1)) : ("पंक्ति " + (idx + 1))) + " (‘" + actM + " मात्रा’) कस्टम मापनी ‘" + cleanPat + "’ (" + targetMatra + " मात्रा) पर नहीं बैठी — " + (df > 0 ? (df + " मात्रा अधिक") : (df < 0 ? (Math.abs(df) + " मात्रा कम") : "लघु-गुरु क्रम बदला है")) + "।");
            } else if (y1 > 0 && !isSplit && !item.hasYatiAtMatra(y1)) {
              maapniIssues.push("पंक्ति " + (idx + 1) + " में " + y1 + " मात्रा पर यति भंग हो रही है।");
            }
          });
          var tuk = checkVidhaRhyme135(isSplit ? evalItems.map(function(x) { return x.line; }) : lines, intent.vidhaHint || "");
          var yMatchBonus = (y1 > 0 && !isSplit && evalItems.filter(function(it) { return it.hasYatiAtMatra(y1); }).length >= Math.ceil(evalItems.length * 0.7)) ? 18 : 0;
          var dispH = cleanPat.replace(/1/g, "१").replace(/2/g, "२");
          cand = {
            evidenceScore: Math.round(930 + ratio * 70 - totalDrops * 10 + yMatchBonus),
            evidenceNote: "एडमिन-प्रदत्त कस्टम " + (isUrdu ? "उर्दू बह्र" : "मापनी-युक्त छंद") + " (‘" + ch.name + "’): " + okCnt + "/" + evalItems.length + " " + (isSplit ? "चरण" : "पंक्तियाँ") + " सटीक।",
            prosodySystem: isUrdu ? "urdu_bahar" : "matrik_maapni",
            prosodySystemBadge: isUrdu ? "🕌 प्रणाली 4: उर्दू काव्यशास्त्र (कस्टम बह्र सत्यापित)" : "🎯 प्रणाली 3: मापनी-युक्त मात्रिक व्यवस्था (कस्टम छंद सत्यापित)",
            isVarnikPure: false, isExactVerified: (maapniIssues.length === 0 && tuk.issues.length === 0), isDominantMatch: ratio >= 0.6,
            detectedChhand: ch.name + (isSplit ? " — विभाजित अर्धाली रूप" : ""), detectedUrduBahar: ch.arkan || "",
            chhandModeLabel: isUrdu ? "कस्टम उर्दू बह्र (एडमिन संवर्धित)" : "कस्टम मापनी-युक्त छंद (एडमिन संवर्धित)",
            maapniFormula: dispH + (ch.arkan ? ("  •  " + ch.arkan) : "") + (ch.yati ? ("  •  यति: " + ch.yati) : ""),
            chhandNote: ch.def || ch.rule || "एडमिन द्वारा जोड़ा गया कस्टम मापनी-युक्त छंद।",
            detectedVidha: intent.vidhaHint || ("छंदबद्ध पद्य (" + ch.name.split(" (")[0] + ")"),
            tukant: tuk, varnikIssues: [], matrikIssues: [], maapniIssues: maapniIssues, vidhaIssues: []
          };
        }
      }

      /* ---- B. CUSTOM MAAPNI-MUKT (सम, अर्द्धसम, विषम मात्रिक) ---- */
      else if (cat === "maapni_mukt" && (targetMatra > 0 || yatiList.length >= 2)) {
        var isArddh = /अर्द्धसम/.test(subType) && yatiList.length >= 2;
        var isVisham = /विषम/.test(subType) && yatiList.length >= 3;

        if (isVisham) {
          var vOk = 0, mIssV = [];
          la.forEach(function(it, i) {
            var exp = yatiList[i % yatiList.length];
            if (it.orthoMatra === exp) vOk++;
            else mIssV.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + exp + " अपेक्षित हैं।");
          });
          if (n !== yatiList.length && n % yatiList.length !== 0) {
            mIssV.push(ch.name + " में " + yatiList.length + " पंक्तियों का चक्र अपेक्षित है (अभी " + n + " हैं)।");
          }
          if (isForcedThis || (n % yatiList.length === 0 && vOk / n >= 0.75)) {
            var tukV = checkVidhaRhyme135(lines, intent.vidhaHint || "");
            cand = {
              evidenceScore: Math.round(920 + (vOk / n) * 75 - mIssV.length * 18),
              evidenceNote: "एडमिन कस्टम विषम मात्रिक छंद (‘" + ch.name + "’): मात्रा-क्रम [" + yatiList.join(",") + "] पर " + vOk + "/" + n + " पंक्तियाँ सटीक।",
              prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त विषम मात्रिक व्यवस्था (कस्टम छंद)",
              isVarnikPure: false, isExactVerified: (mIssV.length === 0 && tukV.issues.length === 0), isDominantMatch: true,
              detectedChhand: ch.name, detectedUrduBahar: "", chhandModeLabel: "कस्टम विषम मात्रिक छंद",
              maapniFormula: "मात्रा-क्रम: " + yatiList.join(" + ") + (normEnd ? ("  •  अंत: " + normEnd) : ""),
              chhandNote: ch.def || ch.rule || "एडमिन द्वारा जोड़ा गया कस्टम विषम मात्रिक छंद।",
              detectedVidha: intent.vidhaHint || ("छंदबद्ध पद्य (" + ch.name.split(" (")[0] + ")"),
              tukant: tukV, varnikIssues: [], matrikIssues: mIssV, maapniIssues: [], vidhaIssues: []
            };
          }
        } else if (isArddh) {
          var oM = yatiList[0], eM = yatiList[1], dalSum = oM + eM;
          var sOk = 0, fOk = 0, fYati = 0, endOk = 0, endTotal = 0;
          if (n >= 4 && n % 4 === 0) {
            la.forEach(function(it, k) { if (it.orthoMatra === (k % 2 === 0 ? oM : eM)) sOk++; });
          }
          if (n >= 2 && n % 2 === 0) {
            la.forEach(function(it) {
              if (it.orthoMatra === dalSum) fOk++;
              if (it.hasYatiAtMatra(oM)) fYati++;
            });
          }
          var useSplit = (n >= 4 && n % 4 === 0 && sOk / n >= 0.75);
          var useFull = (!useSplit && n >= 2 && n % 2 === 0 && fOk / n >= 0.75 && (fYati / n >= 0.50 || isForcedThis));
          if (useSplit || useFull || isForcedThis) {
            var isFullD = useFull || (isForcedThis && !useSplit && modalVal135(ms) >= dalSum - 3);
            var mIssA = [];
            la.forEach(function(it, k) {
              var exp = isFullD ? dalSum : (k % 2 === 0 ? oM : eM);
              var df = it.orthoMatra - exp;
              if (df !== 0) mIssA.push("पंक्ति " + (k + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + exp + " अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
              if (isFullD && df === 0 && !it.hasYatiAtMatra(oM)) mIssA.push("पंक्ति " + (k + 1) + " में " + oM + " मात्रा पर यति भंग हो रही है।");
              if (normEnd && (isFullD || k % 2 === 1)) {
                endTotal++;
                var er = checkEndRule135(it.rawSeq, normEnd);
                if (er.ok) endOk++; else mIssA.push("पंक्ति " + (k + 1) + ": " + er.failReason + "।");
              }
            });
            var endBonusA = (endTotal > 0 && endOk === endTotal) ? 25 : (endTotal > 0 && endOk < endTotal ? -30 : 0);
            var tukA = checkVidhaRhyme135(lines, intent.vidhaHint || "");
            cand = {
              evidenceScore: Math.round(915 + (isFullD ? (fOk / n) * 55 + (fYati / n) * 25 : (sOk / n) * 80) + endBonusA),
              evidenceNote: "एडमिन कस्टम अर्द्धसम मात्रिक छंद (‘" + ch.name + "’): " + oM + "+" + eM + " मात्रा" + (normEnd ? (" व अंत नियम (" + normEnd + ")") : "") + " सत्यापित।",
              prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त अर्द्धसम मात्रिक व्यवस्था (कस्टम छंद)",
              isVarnikPure: false, isExactVerified: (mIssA.length === 0 && tukA.issues.length === 0), isDominantMatch: true,
              detectedChhand: ch.name + (isFullD ? " — पूर्ण दल रूप" : " — चरण रूप"), detectedUrduBahar: "",
              chhandModeLabel: "कस्टम अर्द्धसम मात्रिक छंद",
              maapniFormula: "विषम: " + oM + " मात्रा • सम: " + eM + " मात्रा (कुल " + dalSum + ")" + (normEnd ? (" • अंत: " + normEnd) : ""),
              chhandNote: ch.def || ch.rule || "एडमिन द्वारा जोड़ा गया कस्टम अर्द्धसम मात्रिक छंद।",
              detectedVidha: intent.vidhaHint || ("छंदबद्ध पद्य (" + ch.name.split(" (")[0] + ")"),
              tukant: tukA, varnikIssues: [], matrikIssues: mIssA, maapniIssues: [], vidhaIssues: []
            };
          }
        } else {
          // सम मात्रिक (full-line OR split-2 yati halves!)
          var fullEx = ms.filter(function(m) { return m === targetMatra; }).length / n;
          var fullNr = ms.filter(function(m) { return Math.abs(m - targetMatra) <= 1; }).length / n;
          var isSp2 = false, spItems = la, roleMapM = {};
          if (fullEx < 0.70 && yatiList.length === 2 && n >= 4 && n % 2 === 0) {
            var y1m = yatiList[0], y2m = yatiList[1];
            var spOk = 0;
            for (var p = 0; p < n; p += 2) {
              if (la[p].orthoMatra === y1m && la[p + 1].orthoMatra === y2m) spOk++;
            }
            if (spOk / (n / 2) >= 0.75) {
              isSp2 = true;
              spItems = [];
              for (var p2 = 0; p2 < n; p2 += 2) {
                spItems.push(measureLineV135(la[p2].line + ", " + la[p2 + 1].line));
                roleMapM[p2] = "🔹 चरण " + ((p2 / 2) + 1) + " • प्रथम अर्धाली (" + y1m + " मा.)";
                roleMapM[p2 + 1] = "🔹 चरण " + ((p2 / 2) + 1) + " • द्वितीय अर्धाली (" + y2m + " मा.)";
              }
            }
          }
          if (isForcedThis || isSp2 || fullEx >= 0.70 || (fullEx >= 0.50 && fullNr >= 0.85)) {
            var mIssS = [], yOkCnt = 0, eOkCnt = 0;
            var yChk = (!isSp2 && yatiList.length >= 2) ? yatiList[0] : 0;
            if (isSp2) {
              la.forEach(function(it, i) {
                var expH = (i % 2 === 0 ? yatiList[0] : yatiList[1]);
                var df = it.orthoMatra - expH;
                if (df !== 0) mIssS.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + expH + " अपेक्षित हैं।");
              });
            } else {
              la.forEach(function(it, i) {
                var df = it.orthoMatra - targetMatra;
                if (df !== 0) mIssS.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + targetMatra + " मात्राएँ अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
                if (yChk > 0) {
                  if (it.hasYatiAtMatra(yChk)) yOkCnt++;
                  else if (df === 0) mIssS.push("पंक्ति " + (i + 1) + " में " + yChk + " मात्रा पर शब्द-समाप्ति (यति) भंग हो रही है।");
                }
              });
            }
            if (normEnd) {
              spItems.forEach(function(it, i) {
                var er = checkEndRule135(it.rawSeq, normEnd);
                if (er.ok) eOkCnt++;
                else mIssS.push((isSp2 ? ("चरण " + (i + 1)) : ("पंक्ति " + (i + 1))) + ": " + er.failReason + "।");
              });
            }
            // Only win in auto mode if yati & endRule (when specified) actually match >= 60%!
            var yPass = (!yChk || yOkCnt / n >= 0.60);
            var ePass = (!normEnd || eOkCnt / spItems.length >= 0.60);
            if (isForcedThis || (yPass && ePass)) {
              var tukS = checkVidhaRhyme135(isSp2 ? spItems.map(function(x) { return x.line; }) : lines, intent.vidhaHint || "");
              var specificityBonus = (yChk && yOkCnt / n >= 0.75 ? 25 : 0) + (normEnd && eOkCnt === spItems.length ? 30 : 0) + 15;
              cand = {
                evidenceScore: Math.round(875 + (isSp2 ? 75 : fullEx * 70) + specificityBonus - mIssS.length * 14),
                evidenceNote: "एडमिन कस्टम सम मात्रिक छंद (‘" + ch.name + "’): " + targetMatra + " मात्रा" + (ch.yati ? (" • यति " + ch.yati) : "") + (normEnd ? (" • अंत " + normEnd) : "") + " सत्यापित।",
                prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त सम मात्रिक व्यवस्था (कस्टम छंद)",
                isVarnikPure: false, isExactVerified: (mIssS.length === 0 && tukS.issues.length === 0), isDominantMatch: true,
                detectedChhand: ch.name + (isSp2 ? " — विभाजित अर्धाली रूप" : ""), detectedUrduBahar: "",
                chhandModeLabel: "कस्टम मापनी-मुक्त सम मात्रिक छंद",
                maapniFormula: targetMatra + " मात्रा प्रति चरण" + (ch.yati ? ("  •  यति: " + ch.yati) : "") + (normEnd ? ("  •  अंत: " + normEnd) : ""),
                chhandNote: ch.def || ch.rule || "एडमिन द्वारा जोड़ा गया कस्टम सम मात्रिक छंद।",
                detectedVidha: intent.vidhaHint || ("छंदबद्ध पद्य (" + ch.name.split(" (")[0] + ")"),
                tukant: tukS, roleMap: roleMapM, varnikIssues: [], matrikIssues: mIssS, maapniIssues: [], vidhaIssues: []
              };
            }
          }
        }
      }

      /* ---- C. CUSTOM VARNIK (वर्णवृत्त व मुक्त वर्णिक) ---- */
      else if (cat === "varnik" && targetVarna > 0) {
        var isMuktV = (subType === "मुक्त वर्णिक" || !cleanPat);
        if (!isMuktV && cleanPat.length >= 4) {
          var okV = 0, slotSum = 0, vIss = [];
          la.forEach(function(it, idx) {
            var mr = matchVarnavrittaLine135(it, cleanPat);
            if (mr.ok) okV++;
            slotSum += mr.slotAcc;
            if (it.varnaCount !== cleanPat.length) {
              vIss.push("पंक्ति " + (idx + 1) + " में " + it.varnaCount + " वर्ण हैं जबकि " + cleanPat.length + " वर्ण अपेक्षित हैं।");
            } else if (!mr.ok) {
              vIss.push("पंक्ति " + (idx + 1) + " में गण-क्रम भटकाव: " + mr.diffs.slice(0, 3).map(function(d) { return "वर्ण " + d.pos + " (‘" + d.text + "’: " + d.act + "→" + d.exp + ")"; }).join(", ") + "।");
            }
          });
          var avgA = slotSum / n;
          if (isForcedThis || okV === n || (okV / n >= 0.50 && avgA >= 0.88)) {
            var tukVr = checkVidhaRhyme135(lines, intent.vidhaHint || "");
            cand = {
              evidenceScore: Math.round(940 + (okV / n) * 65 + avgA * 15),
              evidenceNote: "एडमिन कस्टम शुद्ध वर्णवृत्त (‘" + ch.name + "’): " + okV + "/" + n + " पंक्तियाँ गण-क्रम (" + cleanPat.length + " वर्ण) पर सटीक।",
              prosodySystem: "varnik_vritt", prosodySystemBadge: "🔤 प्रणाली 1: शुद्ध वर्णवृत्त व्यवस्था (कस्टम छंद सत्यापित)",
              isVarnikPure: true, isExactVerified: (vIss.length === 0), isDominantMatch: okV >= Math.ceil(n * 0.5),
              detectedChhand: ch.name, detectedUrduBahar: "", chhandModeLabel: "कस्टम शुद्ध वर्णवृत्त (वर्ण + गण अनुशासन)",
              maapniFormula: (ch.arkan || (cleanPat.length + " वर्ण")) + "  •  " + cleanPat.replace(/1/g, "१").replace(/2/g, "२"),
              chhandNote: ch.def || ch.rule || "एडमिन द्वारा जोड़ा गया कस्टम शुद्ध वर्णवृत्त छंद।",
              detectedVidha: intent.vidhaHint || ("छंदबद्ध पद्य (" + ch.name.split(" (")[0] + ")"),
              tukant: tukVr, varnikIssues: vIss, matrikIssues: [], maapniIssues: [], vidhaIssues: []
            };
          }
        } else {
          // Custom मुक्त वर्णिक (ANY varnaCount: full-line OR split-2 yati OR split-4!)
          var cLayout = null, cCharans = [], cRole = {}, cVMad = 99, cMMad = 0, cExact = 0;
          var fExV = vcs.filter(function(v) { return v === targetVarna; }).length / n;
          var fNrV = vcs.filter(function(v) { return Math.abs(v - targetVarna) <= 1; }).length / n;
          var vMF = madAround135(vcs, targetVarna), mMF = madAround135(ms, modalVal135(ms));
          if (fExV >= 0.70 || (fExV >= 0.50 && fNrV >= 0.75 && vMF + 0.15 < mMF) || (isForcedThis && modalVal135(vcs) >= targetVarna - 4)) {
            cLayout = "full"; cVMad = vMF; cMMad = mMF; cExact = fExV;
            la.forEach(function(it, idx) {
              cCharans.push({ charanNo: idx + 1, lineIdxs: [idx], tokens: it.tokens, lineText: it.line, closingLineIdx: idx, totalV: it.varnaCount });
              cRole[idx] = "📜 चरण " + (idx + 1) + " (" + it.varnaCount + " वर्ण)";
            });
          } else if (n >= 2 && n % 2 === 0 && (yatiList.length === 2 || isForcedThis)) {
            var y1v = yatiList.length === 2 ? yatiList[0] : Math.ceil(targetVarna / 2);
            var y2v = yatiList.length === 2 ? yatiList[1] : (targetVarna - y1v);
            var pVs = [], pMs = [];
            for (var vp = 0; vp < n; vp += 2) { pVs.push(vcs[vp] + vcs[vp + 1]); pMs.push(ms[vp] + ms[vp + 1]); }
            var spExV = pVs.filter(function(s) { return s === targetVarna; }).length / pVs.length;
            var spNrV = pVs.filter(function(s) { return Math.abs(s - targetVarna) <= 1; }).length / pVs.length;
            var vMS = madAround135(pVs, targetVarna), mMS = madAround135(pMs, modalVal135(pMs));
            if (isForcedThis || (spExV >= 0.50 && spNrV >= 0.75 && (vMS + 0.15 < mMS || spExV === 1))) {
              cLayout = "split2"; cVMad = vMS; cMMad = mMS; cExact = spExV;
              for (var vp2 = 0; vp2 < n; vp2 += 2) {
                var tc = la[vp2].tokens.concat(la[vp2 + 1].tokens);
                cCharans.push({ charanNo: (vp2 / 2) + 1, lineIdxs: [vp2, vp2 + 1], tokens: tc, lineText: la[vp2].line + ", " + la[vp2 + 1].line, closingLineIdx: vp2 + 1, v1: vcs[vp2], v2: vcs[vp2 + 1], totalV: tc.length, expY1: y1v, expY2: y2v });
                cRole[vp2] = "📜 चरण " + ((vp2 / 2) + 1) + " • प्रथम अर्धाली (" + vcs[vp2] + " वर्ण)";
                cRole[vp2 + 1] = "📜 चरण " + ((vp2 / 2) + 1) + " • द्वितीय अर्धाली (" + vcs[vp2 + 1] + " वर्ण)";
              }
            }
          }
          if (cLayout && cCharans.length) {
            var vIssM = [], eOkV = 0;
            cCharans.forEach(function(cc) {
              if (cLayout === "split2") {
                if (cc.v1 !== cc.expY1) vIssM.push("चरण " + cc.charanNo + " • प्रथम अर्धाली (पंक्ति " + (cc.lineIdxs[0] + 1) + ") में " + cc.v1 + " वर्ण हैं जबकि " + cc.expY1 + " अपेक्षित हैं।");
                if (cc.v2 !== cc.expY2) vIssM.push("चरण " + cc.charanNo + " • द्वितीय अर्धाली (पंक्ति " + (cc.lineIdxs[1] + 1) + ") में " + cc.v2 + " वर्ण हैं जबकि " + cc.expY2 + " अपेक्षित हैं।");
              } else {
                if (cc.totalV !== targetVarna) vIssM.push("चरण " + cc.charanNo + " (पंक्ति " + (cc.lineIdxs[0] + 1) + ") में " + cc.totalV + " वर्ण हैं जबकि " + targetVarna + " अपेक्षित हैं।");
                if (yatiList.length >= 2 && cc.totalV === targetVarna && !la[cc.lineIdxs[0]].hasYatiAtVarna(yatiList[0])) {
                  vIssM.push("चरण " + cc.charanNo + " में " + yatiList[0] + "वें वर्ण पर यति भंग हो रही है।");
                }
              }
              if (normEnd) {
                var cSeq = cc.tokens.map(function(t) { return t.weight; }).join("");
                var erV = checkEndRule135(cSeq, normEnd);
                if (erV.ok) eOkV++; else vIssM.push("चरण " + cc.charanNo + ": " + erV.failReason + "।");
              }
            });
            var ePassV = (!normEnd || eOkV / cCharans.length >= 0.60);
            if (isForcedThis || (ePassV && (cVMad <= cMMad || cExact === 1))) {
              var clIdxs = cCharans.map(function(cc) { return cc.closingLineIdx; });
              var tGV = analyzeRhymeGroup135(lines, clIdxs, ch.name);
              var bonusE = (normEnd && eOkV === cCharans.length) ? 28 : 0;
              cand = {
                evidenceScore: Math.round(905 + cExact * 85 - cVMad * 28 + bonusE + (tGV.issues.length === 0 ? 15 : 0)),
                evidenceNote: "एडमिन कस्टम मुक्त वर्णिक छंद (‘" + ch.name + "’): " + targetVarna + " वर्ण (विचलन " + cVMad.toFixed(2) + " बनाम मात्रा " + cMMad.toFixed(2) + ")" + (normEnd ? (" व अंत नियम " + normEnd) : "") + "।",
                prosodySystem: "varnik_mukt", prosodySystemBadge: "🔤 प्रणाली 1: मुक्त वर्णिक व्यवस्था (कस्टम छंद सत्यापित)",
                isVarnikPure: true, isExactVerified: (vIssM.length === 0 && tGV.issues.length === 0), isDominantMatch: true,
                detectedChhand: ch.name + (cLayout === "split2" ? " — विभाजित अर्धाली रूप" : ""), detectedUrduBahar: "",
                chhandModeLabel: "कस्टम मुक्त वर्णिक छंद (केवल वर्ण-संख्या व चरणांत)",
                maapniFormula: targetVarna + " वर्ण प्रति चरण" + (ch.yati ? ("  •  यति: " + ch.yati) : "") + (normEnd ? ("  •  अंत: " + normEnd) : ""),
                chhandNote: ch.def || ch.rule || "एडमिन द्वारा जोड़ा गया कस्टम मुक्त वर्णिक छंद।",
                detectedVidha: intent.vidhaHint || ("छंदबद्ध पद्य (" + ch.name.split(" (")[0] + ")"),
                tukant: { scheme: ch.name + " समतुकांत", radeef: tGV.radeef ? ("‘" + tGV.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: tGV.qafiyas, issues: tGV.issues, isChecked: true, isOptional: false },
                ghanakshariStructure: { layout: cLayout, charans: cCharans, expectedV: targetVarna, meta: { yati: ch.yati || (targetVarna + " वर्ण") } },
                roleMap: cRole, varnikIssues: vIssM, matrikIssues: [], maapniIssues: [], vidhaIssues: []
              };
            }
          }
        }
      }

      if (cand && (!bestOut || cand.evidenceScore > bestOut.evidenceScore)) {
        bestOut = cand;
      }
    });

    return bestOut;
  }

  /* ---------------- 6. CANDIDATE 1A: LAGHU VARNIK (HAIKU / TANKA) ---------------- */
  function evalLaghuVarnik135(la, intent) {
    var n = la.length, vc = la.map(function(x) { return x.varnaCount; });
    var isH = (n === 3 && vc[0] === 5 && vc[1] === 7 && vc[2] === 5);
    var isT = (n === 5 && vc[0] === 5 && vc[1] === 7 && vc[2] === 5 && vc[3] === 7 && vc[4] === 7);
    if (!isH && !isT && intent.family !== "varnik_laghu") return null;

    var isTanka = isT || intent.targetId === "v_tanka" || (intent.family === "varnik_laghu" && n === 5);
    var exp = isTanka ? [5, 7, 5, 7, 7] : [5, 7, 5];
    var varnikIssues = [];
    if (n !== exp.length) varnikIssues.push((isTanka ? "तांका" : "हाइकु") + " में ठीक " + exp.length + " पंक्तियाँ होनी चाहिए (अभी " + n + " हैं)।");
    for (var i = 0; i < Math.min(n, exp.length); i++) {
      var df = vc[i] - exp[i];
      if (df !== 0) varnikIssues.push("पंक्ति " + (i + 1) + " में " + vc[i] + " वर्ण हैं जबकि " + exp[i] + " वर्ण अपेक्षित हैं (" + (df > 0 ? (df + " वर्ण घटाएँ") : (Math.abs(df) + " वर्ण बढ़ाएँ")) + ")।");
    }
    return {
      evidenceScore: (isH || isT) ? 985 : 700,
      evidenceNote: "वर्ण-क्रम [" + vc.join("-") + "] " + (isTanka ? "तांका (5-7-5-7-7)" : "हाइकु (5-7-5)") + " से सटीक मेल खाता है।",
      prosodySystem: "varnik_mukt",
      prosodySystemBadge: "🔤 प्रणाली 1: लघु वर्णिक विधा — केवल शुद्ध वर्ण-संख्या (आधे अक्षर नहीं गिने जाते)",
      isVarnikPure: true, isExactVerified: varnikIssues.length === 0, isDominantMatch: true,
      detectedChhand: isTanka ? "तांका (लघु वर्णिक • 5-7-5-7-7 = 31 वर्ण)" : "हाइकु (लघु वर्णिक • 5-7-5 = 17 वर्ण)",
      detectedUrduBahar: "", chhandModeLabel: "लघु वर्णिक व्यवस्था",
      maapniFormula: exp.join(" + ") + " = " + (isTanka ? "31 वर्ण" : "17 वर्ण"),
      chhandNote: "इसमें केवल वर्ण गिने जाते हैं; मात्रा, गण या तुकांत का बंधन नहीं होता।",
      detectedVidha: isTanka ? "तांका" : "हाइकु",
      tukant: { scheme: "तुकांत वैकल्पिक (वर्णिक लघु विधा)", radeef: "वैकल्पिक", qafiyas: [], issues: [], isChecked: true, isOptional: true },
      varnikIssues: varnikIssues, matrikIssues: [], maapniIssues: [], vidhaIssues: []
    };
  }

  /* ---------------- 7. CANDIDATE 1B: ALL 12 GHANAKSHARIS (LAYOUT-AGNOSTIC + ERROR-TOLERANT!) ---------------- */
  function evalGhanakshari135(la, intent) {
    var n = la.length;
    if (n < 1) return null;
    var vcs = la.map(function(x) { return x.varnaCount; });
    var ms = la.map(function(x) { return x.orthoMatra; });
    var forced = (intent.family === "varnik_mukt");

    var layout = null, charans = [], evidence = 0, evNote = "";

    // VIEW 1: FULL LINES (each line = 1 charan, 30–33 varna, works for 1, 2, 4, 8... lines WITH OR WITHOUT COMMAS!)
    var fullModal = modalVal135(vcs);
    if (fullModal >= 30 && fullModal <= 33) {
      var fExact = vcs.filter(function(v) { return v === fullModal; }).length / n;
      var fNear = vcs.filter(function(v) { return Math.abs(v - fullModal) <= 1; }).length / n;
      var vMadF = madAround135(vcs, fullModal);
      var mModF = modalVal135(ms), mMadF = madAround135(ms, mModF);
      // Accept if exact 100%, OR dominant (>=50% exact & >=75% within ±1) AND varna strictly tighter than matra!
      if (forced || (fExact === 1 && (vMadF < mMadF || mMadF >= 0.45 || fullModal === 31)) || (fExact >= 0.50 && fNear >= 0.75 && vMadF + 0.15 < mMadF)) {
        layout = "full";
        la.forEach(function(item, idx) {
          charans.push({ charanNo: idx + 1, lineIdxs: [idx], tokens: item.tokens, lineText: item.line, closingLineIdx: idx, totalV: item.varnaCount, totalM: item.orthoMatra });
        });
        evidence = Math.round(880 + fExact * 95 - vMadF * 35 + (mMadF > vMadF ? 15 : 0));
        evNote = "पूर्ण-चरण वर्ण स्थिरता: " + Math.round(fExact * 100) + "% सटीक (" + fullModal + " वर्ण • विचलन " + vMadF.toFixed(2) + ") बनाम मात्रा विचलन " + mMadF.toFixed(2) + " → स्पष्ट मुक्त वर्णिक (घनाक्षरी)।";
      }
    }

    // VIEW 2: SPLIT-2 LINES (2 lines = 1 charan, e.g. 16+15, 16+16, 16+14, 16+17 — WITH OR WITHOUT COMMAS, EVEN WITH 1–2 VARNA SLIP!)
    if (!layout && n >= 2 && n % 2 === 0) {
      var oddV = [], evenV = [], pairV = [], pairM = [];
      for (var p = 0; p < n; p += 2) {
        oddV.push(vcs[p]); evenV.push(vcs[p + 1]);
        pairV.push(vcs[p] + vcs[p + 1]);
        pairM.push(ms[p] + ms[p + 1]);
      }
      var oMode = modalVal135(oddV), eMode = modalVal135(evenV), sumMode = modalVal135(pairV);
      var vSumExact = pairV.filter(function(s) { return s === sumMode; }).length / pairV.length;
      var vSumNear = pairV.filter(function(s) { return Math.abs(s - sumMode) <= 1; }).length / pairV.length;
      var vPairExact = pairV.filter(function(s, k) { return oddV[k] === oMode && evenV[k] === eMode; }).length / pairV.length;
      var vLineMad = (madAround135(oddV, oMode) + madAround135(evenV, eMode)) / 2;
      var vCharanMad = madAround135(pairV, sumMode);

      var mOddMode = modalVal135(ms.filter(function(_, k) { return k % 2 === 0; }));
      var mEvenMode = modalVal135(ms.filter(function(_, k) { return k % 2 === 1; }));
      var mLineMad = (madAround135(ms.filter(function(_, k) { return k % 2 === 0; }), mOddMode) + madAround135(ms.filter(function(_, k) { return k % 2 === 1; }), mEvenMode)) / 2;
      var mCharanMad = madAround135(pairM, modalVal135(pairM));

      var isValidSum = (sumMode >= 30 && sumMode <= 33) && (oMode >= 15 && oMode <= 17) && (eMode >= 14 && eMode <= 17);
      var varnaBeatsMatra = (vCharanMad + 0.25 < mCharanMad) || (vLineMad + 0.25 < mLineMad);
      // [v26.05] NEVER merge 2 complete rhyming purna-viram lines (e.g. 26-matra Vishnupad/Gitika with comma yati!) into a 30-varna Ghanakshari!
      var fullMModeChk = modalVal135(ms), fullMMadChk = madAround135(ms, fullMModeChk);
      var looksLikeCompleteMatrikLines = (fullMMadChk <= 0.15 && (
        (n === 2 && linesRhyme135(la[0].line, la[1].line)) ||
        la.every(function(it) { return it.hasPurnaViramEnd && it.hasExplicitCommaYati(); })
      ));
      var autoAccept2 = isValidSum && !looksLikeCompleteMatrikLines && (
        (vPairExact >= 0.75 && varnaBeatsMatra) ||
        (vSumExact >= 0.50 && vSumNear >= 0.75 && varnaBeatsMatra)
      );

      if (autoAccept2 || (forced && sumMode >= 28 && sumMode <= 35 && oMode >= 13 && oMode <= 19)) {
        layout = "split2";
        for (var p2 = 0; p2 < n; p2 += 2) {
          var tC = la[p2].tokens.concat(la[p2 + 1].tokens);
          charans.push({
            charanNo: (p2 / 2) + 1, lineIdxs: [p2, p2 + 1], tokens: tC,
            lineText: la[p2].line + ", " + la[p2 + 1].line, closingLineIdx: p2 + 1,
            v1: vcs[p2], v2: vcs[p2 + 1], totalV: tC.length, totalM: ms[p2] + ms[p2 + 1]
          });
        }
        evidence = Math.round(875 + vPairExact * 60 + vSumExact * 40 - vCharanMad * 30 + (varnaBeatsMatra ? 20 : 0));
        evNote = "अर्धाली वर्ण स्थिरता: " + oMode + "+" + eMode + " = " + sumMode + " वर्ण (विचलन " + vCharanMad.toFixed(2) + ") बनाम मात्रा विचलन " + mCharanMad.toFixed(2) + " → स्पष्ट वर्णिक घनाक्षरी।";
      }
    }

    // VIEW 3: SPLIT-4 LINES (4 lines = 1 charan, e.g. 8+8+8+7 or 8+8+8+8)
    if (!layout && n >= 4 && n % 4 === 0) {
      var qV = [], qM = [];
      for (var q = 0; q < n; q += 4) {
        qV.push(vcs[q] + vcs[q + 1] + vcs[q + 2] + vcs[q + 3]);
        qM.push(ms[q] + ms[q + 1] + ms[q + 2] + ms[q + 3]);
      }
      var qMode = modalVal135(qV);
      var qExact = qV.filter(function(s) { return s === qMode; }).length / qV.length;
      var qNear = qV.filter(function(s) { return Math.abs(s - qMode) <= 1; }).length / qV.length;
      var qVMad = madAround135(qV, qMode), qMMad = madAround135(qM, modalVal135(qM));
      if ((qMode >= 30 && qMode <= 33) && (forced || (qExact >= 0.50 && qNear >= 0.75 && qVMad + 0.15 < qMMad))) {
        layout = "split4";
        for (var q2 = 0; q2 < n; q2 += 4) {
          var tQ = la[q2].tokens.concat(la[q2 + 1].tokens, la[q2 + 2].tokens, la[q2 + 3].tokens);
          charans.push({
            charanNo: (q2 / 4) + 1, lineIdxs: [q2, q2 + 1, q2 + 2, q2 + 3], tokens: tQ,
            lineText: [la[q2].line, la[q2 + 1].line, la[q2 + 2].line, la[q2 + 3].line].join(", "),
            closingLineIdx: q2 + 3, totalV: tQ.length, totalM: qM[q2 / 4]
          });
        }
        evidence = Math.round(870 + qExact * 95 - qVMad * 30);
        evNote = "चतुर्खंड यति वर्ण स्थिरता: " + qMode + " वर्ण प्रति चरण (विचलन " + qVMad.toFixed(2) + ") बनाम मात्रा विचलन " + qMMad.toFixed(2) + "।";
      }
    }

    if (!layout && forced) {
      if (n % 2 === 0 && modalVal135(vcs) <= 20) {
        layout = "split2";
        for (var fp = 0; fp < n; fp += 2) {
          var tf = la[fp].tokens.concat(la[fp + 1].tokens);
          charans.push({ charanNo: (fp / 2) + 1, lineIdxs: [fp, fp + 1], tokens: tf, lineText: la[fp].line + ", " + la[fp + 1].line, closingLineIdx: fp + 1, v1: vcs[fp], v2: vcs[fp + 1], totalV: tf.length });
        }
      } else {
        layout = "full";
        la.forEach(function(item, idx) {
          charans.push({ charanNo: idx + 1, lineIdxs: [idx], tokens: item.tokens, lineText: item.line, closingLineIdx: idx, totalV: item.varnaCount });
        });
      }
      evidence = 750;
      evNote = "रचनाकार द्वारा चयनित घनाक्षरी विधान पर परीक्षण।";
    }
    if (!layout || !charans.length) return null;

    var endW = function(ch, k) { return ch.tokens.slice(Math.max(0, ch.tokens.length - k)).map(function(x) { return x.weight; }).join(""); };
    var hasSanupras = function() {
      var hits = 0;
      charans.forEach(function(ch) {
        var segs = ch.lineText.split(/[,;।॥]/).map(function(s) { return s.trim(); }).filter(Boolean);
        if (segs.length >= 3) {
          var rh = 0;
          for (var si = 1; si < segs.length; si++) { if (linesRhyme135(segs[0], segs[si])) rh++; }
          if (rh >= 2) hits++;
        }
      });
      return hits >= Math.ceil(charans.length * 0.5);
    };

    var charanModalV = modalVal135(charans.map(function(c) { return c.totalV; }));
    var subKey = intent.targetId || "";
    if (!subKey) {
      if (charanModalV <= 30) subKey = "v_sur_ghanakshari";
      else if (charanModalV === 31) {
        var isJan = charans.every(function(c) { return c.tokens.length === 31 && c.tokens[30].weight === 2 && c.tokens.slice(0, 30).every(function(t) { return t.weight === 1; }); });
        var isKal = !isJan && charans.every(function(c) {
          if (c.tokens.length !== 31) return false;
          for (var k = 0; k < 31; k++) { if (c.tokens[k].weight !== (k % 2 === 0 ? 2 : 1)) return false; }
          return true;
        });
        subKey = isJan ? "v_janharan_ghanakshari" : (isKal ? "v_kaladhar_ghanakshari" : "v_manharan_kavitt");
      } else if (charanModalV === 32) {
        var isDam = charans.every(function(c) { return c.tokens.every(function(t) { return t.weight === 1; }); });
        var e21 = charans.filter(function(c) { return endW(c, 2) === "21"; }).length >= Math.ceil(charans.length * 0.6);
        var e11 = charans.filter(function(c) { return endW(c, 2) === "11"; }).length >= Math.ceil(charans.length * 0.6);
        var e22 = charans.filter(function(c) { return endW(c, 2) === "22"; }).length >= Math.ceil(charans.length * 0.6);
        var e12 = charans.filter(function(c) { return endW(c, 2) === "12" || endW(c, 3) === "111"; }).length >= Math.ceil(charans.length * 0.6);
        var san = hasSanupras();
        if (isDam) subKey = "v_damaru_ghanakshari";
        else if (san && e21) subKey = "v_kripan_ghanakshari";
        else if (san && e11) subKey = "v_hariharan_ghanakshari";
        else if (san && e12) subKey = "v_vijaya_ghanakshari";
        else if (e11) subKey = "v_jalharan_ghanakshari";
        else if (e22) subKey = "v_madan_ghanakshari";
        else subKey = "v_roop_ghanakshari";
      } else {
        subKey = "v_dev_ghanakshari";
      }
    }

    var SUB_META = {
      v_sur_ghanakshari:       { v: 30, y1: 16, y2: 14, name: "सूर घनाक्षरी (मुक्त वर्णिक • 30 वर्ण)", yati: "8, 8, 8, 6 (या 16 + 14)", endRule: "free", endDesc: "अंत लघु या गुरु स्वैच्छिक" },
      v_manharan_kavitt:       { v: 31, y1: 16, y2: 15, name: "मनहरण घनाक्षरी / कवित्त (मुक्त वर्णिक • 31 वर्ण)", yati: "16, 15 (या 8, 8, 8, 7)", endRule: "2", endDesc: "चरणांत गुरु (२) अनिवार्य [१२ श्रेष्ठ]" },
      v_janharan_ghanakshari:  { v: 31, y1: 16, y2: 15, name: "जनहरण घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)", yati: "16, 15 (या 8, 8, 8, 7)", endRule: "30L1G", endDesc: "प्रथम 30 लघु + 31वाँ गुरु (२)" },
      v_kaladhar_ghanakshari:  { v: 31, y1: 16, y2: 15, name: "कलाधर घनाक्षरी (मुक्त वर्णिक • 31 वर्ण)", yati: "8, 8, 8, 7", endRule: "21x15+2", endDesc: "गुरु-लघु (२१) × 15 + अंत गुरु (२)" },
      v_roop_ghanakshari:      { v: 32, y1: 16, y2: 16, name: "रूप घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "16, 16 (या 8, 8, 8, 8)", endRule: "21", endDesc: "चरणांत गुरु-लघु (२ १)" },
      v_jalharan_ghanakshari:  { v: 32, y1: 16, y2: 16, name: "जलहरण घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "16, 16 (या 8, 8, 8, 8)", endRule: "11", endDesc: "चरणांत दो लघु (१ १)" },
      v_madan_ghanakshari:     { v: 32, y1: 16, y2: 16, name: "मदन घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "16, 16 (या 8, 8, 8, 8)", endRule: "22", endDesc: "चरणांत दो गुरु (२ २)" },
      v_damaru_ghanakshari:    { v: 32, y1: 16, y2: 16, name: "डमरू घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "8, 8, 8, 8", endRule: "all1", endDesc: "सभी 32 वर्ण लघु (मात्रा-रहित)" },
      v_vijaya_ghanakshari:    { v: 32, y1: 16, y2: 16, name: "विजया घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "8, 8, 8, 8", endRule: "12or111", endDesc: "अंत लघु-गुरु (१२) या नगण (१११) • पद सानुप्रास" },
      v_kripan_ghanakshari:    { v: 32, y1: 16, y2: 16, name: "कृपाण घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "8, 8, 8, 8", endRule: "21", endDesc: "अंत गुरु-लघु (२ १) • पद सानुप्रास" },
      v_hariharan_ghanakshari: { v: 32, y1: 16, y2: 16, name: "हरिहरण घनाक्षरी (मुक्त वर्णिक • 32 वर्ण)", yati: "8, 8, 8, 8", endRule: "11", endDesc: "अंत दो लघु (१ १) • पद सानुप्रास" },
      v_dev_ghanakshari:       { v: 33, y1: 16, y2: 17, name: "देव घनाक्षरी (मुक्त वर्णिक • 33 वर्ण)", yati: "8, 8, 8, 9", endRule: "111", endDesc: "चरणांत तीन लघु / नगण (१ १ १)" }
    };

    var meta = SUB_META[subKey] || SUB_META.v_manharan_kavitt;
    var varnikIssues = [], roleMap = {};

    charans.forEach(function(ch) {
      if (layout === "split2") {
        var d1 = ch.v1 - meta.y1, d2 = ch.v2 - meta.y2;
        if (d1 !== 0) varnikIssues.push("चरण " + ch.charanNo + " • प्रथम अर्धाली (पंक्ति " + (ch.lineIdxs[0] + 1) + ") में " + ch.v1 + " वर्ण हैं जबकि " + meta.y1 + " वर्ण अपेक्षित हैं (" + (d1 > 0 ? (d1 + " वर्ण घटाएँ") : (Math.abs(d1) + " वर्ण बढ़ाएँ")) + ")।");
        if (d2 !== 0) varnikIssues.push("चरण " + ch.charanNo + " • द्वितीय अर्धाली (पंक्ति " + (ch.lineIdxs[1] + 1) + ") में " + ch.v2 + " वर्ण हैं जबकि " + meta.y2 + " वर्ण अपेक्षित हैं (" + (d2 > 0 ? (d2 + " वर्ण घटाएँ") : (Math.abs(d2) + " वर्ण बढ़ाएँ")) + ")।");
        roleMap[ch.lineIdxs[0]] = "📜 चरण " + ch.charanNo + " • प्रथम अर्धाली (" + ch.v1 + " वर्ण)";
        roleMap[ch.lineIdxs[1]] = "📜 चरण " + ch.charanNo + " • द्वितीय अर्धाली (" + ch.v2 + " वर्ण)";
      } else {
        var df = ch.totalV - meta.v;
        if (df !== 0) varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.lineIdxs[0] + 1) + ") में " + ch.totalV + " वर्ण हैं जबकि " + meta.v + " वर्ण अपेक्षित हैं (" + (df > 0 ? (df + " वर्ण घटाएँ") : (Math.abs(df) + " वर्ण बढ़ाएँ")) + ")।");
        if (layout === "full" && df === 0 && !la[ch.lineIdxs[0]].hasYatiAtVarna(meta.y1)) {
          varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.lineIdxs[0] + 1) + ") में " + meta.y1 + "वें वर्ण पर शब्द-समाप्ति (यति) भंग हो रही है — " + meta.y1 + "+" + meta.y2 + " पर स्पष्ट यति श्रेष्ठ है।");
        }
        ch.lineIdxs.forEach(function(li) { roleMap[li] = "📜 चरण " + ch.charanNo + " (" + ch.totalV + " वर्ण)"; });
      }
      var e1 = endW(ch, 1), e2 = endW(ch, 2), e3 = endW(ch, 3);
      var lastTok = ch.tokens[ch.tokens.length - 1];
      if (meta.endRule === "2" && e1 !== "2") varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.closingLineIdx + 1) + ") का अंतिम वर्ण ‘" + (lastTok ? lastTok.text : "") + "’ लघु है — चरणांत में गुरु (२) अनिवार्य है।");
      else if (meta.endRule === "21" && e2 !== "21") varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.closingLineIdx + 1) + ") का चरणांत ‘" + e2 + "’ है — गुरु-लघु (२ १) अनिवार्य है।");
      else if (meta.endRule === "11" && e2 !== "11") varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.closingLineIdx + 1) + ") का चरणांत ‘" + e2 + "’ है — दो लघु (१ १) अनिवार्य हैं।");
      else if (meta.endRule === "22" && e2 !== "22") varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.closingLineIdx + 1) + ") का चरणांत ‘" + e2 + "’ है — दो गुरु (२ २) अनिवार्य हैं।");
      else if (meta.endRule === "111" && e3 !== "111") varnikIssues.push("चरण " + ch.charanNo + " (पंक्ति " + (ch.closingLineIdx + 1) + ") का चरणांत ‘" + e3 + "’ है — देव घनाक्षरी में अंत तीन लघु (१ १ १) अपेक्षित हैं।");
      else if (meta.endRule === "12or111" && e2 !== "12" && e3 !== "111") varnikIssues.push("चरण " + ch.charanNo + " के अंत में लघु-गुरु (१ २) या नगण (१ १ १) अपेक्षित है।");
      else if (meta.endRule === "all1" && ch.tokens.some(function(t) { return t.weight !== 1; })) varnikIssues.push("चरण " + ch.charanNo + " में गुरु वर्ण आ गए हैं — डमरू घनाक्षरी में सभी 32 वर्ण लघु होने चाहिए।");
      else if (meta.endRule === "30L1G" && (ch.tokens.slice(0, -1).some(function(t) { return t.weight !== 1; }) || e1 !== "2")) varnikIssues.push("चरण " + ch.charanNo + " में प्रथम 30 लघु + 31वाँ गुरु होना चाहिए।");
    });

    var lines = la.map(function(x) { return x.line; });
    var closingIdxs = charans.map(function(c) { return c.closingLineIdx; });
    var tGrp = analyzeRhymeGroup135(lines, closingIdxs, "घनाक्षरी चरणांत");
    if (tGrp.issues.length === 0 && closingIdxs.length >= 2) evidence += 18;

    return {
      evidenceScore: evidence,
      evidenceNote: evNote,
      prosodySystem: "varnik_mukt",
      prosodySystemBadge: "🔤 प्रणाली 1: मुक्त वर्णिक व्यवस्था (घनाक्षरी / कवित्त) — शुद्ध वर्ण-संख्या, यति एवं चरणांत (मात्रा/मापनी लागू नहीं)",
      isVarnikPure: true,
      isExactVerified: (varnikIssues.length === 0 && tGrp.issues.length === 0),
      isDominantMatch: true,
      detectedChhand: meta.name + (layout === "split2" ? " — विभाजित अर्धाली रूप" : (layout === "split4" ? " — चतुर्खंड यति रूप" : "")),
      detectedUrduBahar: "",
      chhandModeLabel: "मुक्त वर्णिक छंद (केवल वर्ण-संख्या व चरणांत)",
      maapniFormula: (layout === "split2" ? (meta.y1 + " + " + meta.y2 + " = " + meta.v + " वर्ण प्रति चरण") : (meta.v + " वर्ण प्रति चरण (" + meta.yati + " यति)")) + "  •  " + meta.endDesc,
      chhandNote: "घनाक्षरी मुक्त वर्णिक छंद है—आधे अक्षरों को छोड़कर " + charans.length + " चरणों का वर्ण-प्रवाह, यति (" + meta.yati + ") और चरणांत परखा गया है।",
      detectedVidha: "छंदबद्ध पद्य (" + meta.name.split(" (")[0] + ")",
      tukant: {
        scheme: "घनाक्षरी समतुकांत विधान (AAAA — सभी " + charans.length + " चरणों के पदांत समतुकांत)",
        radeef: tGrp.radeef ? ("‘" + tGrp.radeef + "’") : "ग़ैर-मुरद्दफ़ (स्वतंत्र समतुकांत)",
        qafiyas: tGrp.qafiyas, issues: tGrp.issues, isChecked: true, isOptional: false
      },
      ghanakshariStructure: { layout: layout, charans: charans, expectedV: meta.v, meta: meta },
      roleMap: roleMap,
      varnikIssues: varnikIssues, matrikIssues: [], maapniIssues: [], vidhaIssues: []
    };
  }

  /* ---------------- 8. CANDIDATE 1C: SHUDDH VARNAVRITTA (SAVAIYA & CLASSICAL VARNIK) ---------------- */
  function matchVarnavrittaLine135(laItem, pattern12, lineIdx) {
    if (!pattern12) return { ok: false, diffs: [], slotAcc: 0 };
    // Special classical rule for अनुष्टुप् (8 varnas: 5th=1, 6th=2, 7th=2 in odd / 1 in even)
    if (pattern12 === "ANUSHTUP_8") {
      var toksA = Array.isArray(laItem.tokens) ? laItem.tokens : [];
      var diffsA = [], okA = 0, lenA = Math.min(laItem.varnaCount || 0, toksA.length);
      var exp7 = ((lineIdx || 0) % 2 === 0) ? "2" : "1";
      for (var ai = 0; ai < Math.min(lenA, 8); ai++) {
        var actA = String(toksA[ai].weight);
        if (ai === 4 && actA !== "1") diffsA.push({ pos: 5, text: toksA[ai].text, act: actA, exp: "1" });
        else if (ai === 5 && actA !== "2") diffsA.push({ pos: 6, text: toksA[ai].text, act: actA, exp: "2" });
        else if (ai === 6 && actA !== exp7) diffsA.push({ pos: 7, text: toksA[ai].text, act: actA, exp: exp7 });
        else okA++;
      }
      return { ok: (lenA === 8 && diffsA.length === 0), diffs: diffsA, slotAcc: okA / Math.max(lenA, 8) };
    }
    // Special classical rule for उपजाति (11 varnas: 1st varna can be 1 or 2; rest = 2122112122)
    if (pattern12 === "UPAJATI_11") {
      var toksU = Array.isArray(laItem.tokens) ? laItem.tokens : [];
      var restU = "2122112122";
      var diffsU = [], okU = 0, lenU = Math.min(laItem.varnaCount || 0, toksU.length);
      for (var ui = 0; ui < Math.min(lenU, 11); ui++) {
        var actU = String(toksU[ui].weight);
        if (ui === 0) { okU++; continue; }
        var expU = restU[ui - 1];
        if (actU === expU || (ui === 10 && actU === "1" && expU === "2")) okU++;
        else diffsU.push({ pos: ui + 1, text: laItem.tokens[ui].text, act: actU, exp: expU });
      }
      return { ok: (lenU === 11 && diffsU.length === 0), diffs: diffsU, slotAcc: okU / Math.max(lenU, 11) };
    }
    var minL = Math.min(laItem.varnaCount, pattern12.length);
    var diffs = [], okSlots = 0;
    for (var i = 0; i < minL; i++) {
      var act = String(laItem.tokens[i].weight), exp = pattern12[i];
      if (act === exp || (i === pattern12.length - 1 && act === "1" && exp === "2")) okSlots++;
      else diffs.push({ pos: i + 1, text: laItem.tokens[i].text, act: act, exp: exp });
    }
    var exactLen = (laItem.varnaCount === pattern12.length);
    return { ok: exactLen && diffs.length === 0, diffs: diffs, slotAcc: okSlots / Math.max(laItem.varnaCount, pattern12.length) };
  }

  function evalVarnavritta135(la, intent) {
    var allV = (Array.isArray(window.VARNIK_CHHAND_CATALOG) ? window.VARNIK_CHHAND_CATALOG : [])
      .filter(function(vc) { return vc && vc.pattern12 && vc.pattern12.length >= 4 && !vc.isMuktVarnik; });
    if (!allV.length || la.length < 1 || (!intent.forced && la.length < 2)) return null;
    var cands = intent.targetId ? allV.filter(function(vc) { return vc.id === intent.targetId; }) : allV;
    if (!cands.length) cands = allV;

    var best = null;
    cands.forEach(function(vc) {
      var okCnt = 0, nearV = 0, slotSum = 0;
      la.forEach(function(it, liIdx) {
        var r = matchVarnavrittaLine135(it, vc.pattern12, liIdx);
        if (r.ok) okCnt++;
        if (Math.abs(it.varnaCount - vc.varnaCount) <= 1) nearV++;
        slotSum += r.slotAcc;
      });
      var avgAcc = slotSum / la.length;
      if (!best || okCnt > best.okCnt || (okCnt === best.okCnt && avgAcc > best.avgAcc)) {
        best = { vc: vc, okCnt: okCnt, nearRatio: nearV / la.length, avgAcc: avgAcc };
      }
    });
    if (!best) return null;
    var forced = (intent.family === "varnik_vritt");
    var okR = best.okCnt / la.length;
    if (!forced && !(okR === 1 || (okR >= 0.50 && best.nearRatio >= 0.90 && best.avgAcc >= 0.88))) return null;
    if (forced && !intent.targetId && best.avgAcc < 0.60) return null;

    var vc = best.vc, varnikIssues = [];
    la.forEach(function(item, idx) {
      var vDiff = item.varnaCount - vc.varnaCount;
      if (vDiff !== 0) {
        varnikIssues.push("पंक्ति " + (idx + 1) + " में " + item.varnaCount + " वर्ण हैं जबकि " + vc.name + " में ठीक " + vc.varnaCount + " वर्ण होने चाहिए (" + (vDiff > 0 ? (vDiff + " वर्ण घटाएँ") : (Math.abs(vDiff) + " वर्ण बढ़ाएँ")) + ")।");
      } else {
        var mr = matchVarnavrittaLine135(item, vc.pattern12, idx);
        if (!mr.ok) {
          var badStr = mr.diffs.slice(0, 3).map(function(d) { return "वर्ण " + d.pos + " (‘" + d.text + "’: " + d.act + "→" + d.exp + ")"; }).join(", ");
          varnikIssues.push("पंक्ति " + (idx + 1) + " में गण-क्रम भटकाव: " + badStr + "।");
        }
      }
    });

    var lines = la.map(function(x) { return x.line; });
    var isSavaiya = /सवैया/.test(vc.name) || (vc.varnaCount >= 22 && vc.varnaCount <= 26);
    var tukant = { scheme: "संस्कृत/शास्त्रीय वर्णवृत्त (तुकांत वैकल्पिक)", radeef: "वैकल्पिक", qafiyas: [], issues: [], isChecked: true, isOptional: true };
    if (isSavaiya && lines.length >= 2) {
      var allIdx = lines.map(function(_, i) { return i; });
      var gAll = analyzeRhymeGroup135(lines, allIdx, "सवैया चरणांत");
      if (gAll.issues.length === 0) tukant = { scheme: "सवैया समतुकांत (AAAA)", radeef: gAll.radeef || "स्वतंत्र समतुकांत", qafiyas: gAll.qafiyas, issues: [], isChecked: true, isOptional: false };
      else if (lines.length === 4 && linesRhyme135(lines[0], lines[1]) && linesRhyme135(lines[2], lines[3])) {
        var g1 = analyzeRhymeGroup135(lines, [0, 1], ""), g2 = analyzeRhymeGroup135(lines, [2, 3], "");
        tukant = { scheme: "सवैया युग्म तुकांत (AABB)", radeef: g1.radeef || "युग्म समतुकांत", qafiyas: g1.qafiyas.concat(g2.qafiyas), issues: [], isChecked: true, isOptional: false };
      } else tukant = { scheme: "सवैया समतुकांत (AAAA)", radeef: gAll.radeef || "स्वतंत्र समतुकांत", qafiyas: gAll.qafiyas, issues: gAll.issues, isChecked: true, isOptional: false };
    }

    return {
      evidenceScore: Math.round(910 + okR * 80 + best.avgAcc * 15),
      evidenceNote: "शुद्ध वर्णवृत्त गण-मिलान: " + best.okCnt + "/" + la.length + " पंक्तियाँ 100% सटीक (" + Math.round(best.avgAcc * 100) + "% गण-शुद्धता, बिना 1+1→2 छूट के)।",
      prosodySystem: "varnik_vritt",
      prosodySystemBadge: "🔤 प्रणाली 1: शुद्ध वर्णवृत्त व्यवस्था — निश्चित वर्ण-संख्या एवं गण-क्रम (1+1→2 की छूट नहीं)",
      isVarnikPure: true, isExactVerified: (varnikIssues.length === 0 && tukant.issues.length === 0), isDominantMatch: okR >= 0.5,
      detectedChhand: vc.name, detectedUrduBahar: "", chhandModeLabel: "शुद्ध वर्णवृत्त (वर्ण + गण अनुशासन)",
      maapniFormula: (vc.ganaFormula || (vc.varnaCount + " वर्ण")) + (vc.laghuGuruStr ? ("  •  " + vc.laghuGuruStr) : ""),
      chhandNote: vc.def || "शुद्ध वर्णवृत्त में प्रत्येक चरण की वर्ण-संख्या और गण-क्रम निश्चित होता है।",
      detectedVidha: "छंदबद्ध पद्य (" + vc.name.split(" (")[0] + ")",
      tukant: tukant, varnikIssues: varnikIssues, matrikIssues: [], maapniIssues: [], vidhaIssues: []
    };
  }

  /* ---------------- 9. DP MAAPNI / BAHAR ENGINE ---------------- */
  function matchMaapniDP135(tokens, pattern, allowSoft, maxSoft, allowVasl) {
    var n = tokens.length, m = pattern.length;
    if (!n || !m) return null;
    var maxSP = typeof maxSoft === "number" ? maxSoft : 3;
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
              var c1 = { cost: cur.cost, sp: cur.sp, path: cur.path.concat([[r, r + 1, "1", false]]) };
              if (!dp[r + 1][c + 1] || c1.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = c1;
            } else if (allowSoft && tokens[r].weight === 2 && tokens[r].canDrop !== false && cur.sp < maxSP) {
              var cD = { cost: cur.cost + 24, sp: cur.sp + 1, path: cur.path.concat([[r, r + 1, "1", true]]) };
              if (!dp[r + 1][c + 1] || cD.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = cD;
            }
          }
          if (allowVasl && r + 1 < n && c + 1 < m && pattern[c + 1] === "2" && tokens[r].pronouncedMerge && tokens[r].wordIdx !== tokens[r + 1].wordIdx && tokens[r + 1].startsSwar && tokens[r + 1].weight === 2) {
            var cV = { cost: cur.cost + 4, sp: cur.sp, path: cur.path.concat([[r, r + 2, "12", false]]) };
            if (!dp[r + 2][c + 2] || cV.cost < dp[r + 2][c + 2].cost) dp[r + 2][c + 2] = cV;
          }
        } else {
          if (r < n && tokens[r].weight === 2) {
            var c2 = { cost: cur.cost, sp: cur.sp, path: cur.path.concat([[r, r + 1, "2", false]]) };
            if (!dp[r + 1][c + 1] || c2.cost < dp[r + 1][c + 1].cost) dp[r + 1][c + 1] = c2;
          }
          if (r + 1 < n && tokens[r].weight === 1 && tokens[r + 1].weight === 1) {
            var c11 = { cost: cur.cost + 1, sp: cur.sp, path: cur.path.concat([[r, r + 2, "2", false]]) };
            if (!dp[r + 2][c + 1] || c11.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = c11;
          }
          if (allowSoft && r + 1 < n && cur.sp < maxSP) {
            if (tokens[r].weight === 2 && tokens[r].canDrop !== false && tokens[r + 1].weight === 1) {
              var c21 = { cost: cur.cost + 25, sp: cur.sp + 1, path: cur.path.concat([[r, r + 2, "2", true]]) };
              if (!dp[r + 2][c + 1] || c21.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = c21;
            } else if (tokens[r].weight === 1 && tokens[r + 1].weight === 2 && tokens[r + 1].canDrop !== false) {
              var c12 = { cost: cur.cost + 25, sp: cur.sp + 1, path: cur.path.concat([[r, r + 2, "2", true]]) };
              if (!dp[r + 2][c + 1] || c12.cost < dp[r + 2][c + 1].cost) dp[r + 2][c + 1] = c12;
            }
          }
        }
        if (tgt === "1" && c + 1 < m && pattern[c + 1] === "1" && r < n && tokens[r].weight === 2) {
          var cG11 = { cost: cur.cost + 3, sp: cur.sp, path: cur.path.concat([[r, r + 1, "11", false]]) };
          if (!dp[r + 1][c + 2] || cG11.cost < dp[r + 1][c + 2].cost) dp[r + 1][c + 2] = cG11;
        }
      }
    }
    return dp[n][m];
  }

  function findBestMaapni135(lineItems, opts) {
    var o = opts || {};
    var allM = Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS) ? window.KC_UNIVERSAL_MAAPNI_METERS : [];
    if (!lineItems.length || !allM.length) return null;
    var best = null;
    for (var i = 0; i < allM.length; i++) {
      var m = allM[i];
      if (!m || !m.pattern) continue;
      if (o.onlyId && m.id !== o.onlyId) continue;
      if (!o.isUrdu && !o.onlyId && m.id.indexOf("ub_") === 0) continue;
      var isAllG = !!m.urduOnlyAllGuru || /^2+$/.test(m.pattern);
      if (isAllG && !o.allowAllGuru && !m.isAdminCustom && o.onlyId !== m.id) continue;
      var usePron = (o.preferPron || m.id.indexOf("ub_") === 0);
      var okCnt = 0, totalCost = isAllG ? 200 : 0, totalDrops = 0, paths = [];
      for (var k = 0; k < lineItems.length; k++) {
        var toks = usePron ? lineItems[k].pronTokens : lineItems[k].orthoTokens;
        var r = matchMaapniDP135(toks, m.pattern, !!o.allowSoft, o.maxSoft || 2, !!o.allowUrduVasl);
        if (!r && usePron) r = matchMaapniDP135(lineItems[k].orthoTokens, m.pattern, !!o.allowSoft, o.maxSoft || 2, !!o.allowUrduVasl);
        if (r) { okCnt++; totalCost += r.cost; totalDrops += r.sp; paths.push(r.path); }
        else paths.push(null);
      }
      var ratio = okCnt / lineItems.length;
      if (ratio >= (o.minRatio || 1.0)) {
        var tieB = m.isAdminCustom ? -12 : ((!o.isUrdu && m.isCore17) ? -3 : 0);
        var sk = okCnt * 10000 - (totalCost + tieB);
        if (!best || sk > best.scoreKey) best = { meter: m, okCnt: okCnt, ratio: ratio, totalCost: totalCost, totalDrops: totalDrops, paths: paths, scoreKey: sk };
      }
    }
    return best;
  }

  /* ---------------- 10. CANDIDATE 2: GEET / NAVGEET ARCHITECTURE ---------------- */
  function segmentGeetStanzas135(la, rawStanzas) {
    var n = la.length;
    if (n < 4) return null;
    var totals = la.map(function(x) { return x.orthoMatra; });
    var lines = la.map(function(x) { return x.line; });

    var stanzasIdx = [];
    if (Array.isArray(rawStanzas) && rawStanzas.length >= 2) {
      var cursor = 0;
      for (var si = 0; si < rawStanzas.length; si++) {
        var idxs = [];
        for (var j = 0; j < rawStanzas[si].length && cursor < n; j++) idxs.push(cursor++);
        if (idxs.length) stanzasIdx.push(idxs);
      }
    }
    if (stanzasIdx.length < 2) {
      var m0 = totals[0], mukh = [0], idx = 1;
      while (idx < n && idx < 4 && Math.abs(totals[idx] - m0) <= 1) { mukh.push(idx); idx++; }
      if (idx < n && mukh.length <= 4) {
        var inf = [mukh], curB = [], inBody = false;
        for (var p = idx; p < n; p++) {
          var isMW = Math.abs(totals[p] - m0) <= 1;
          if (!isMW) {
            if (!inBody && curB.length) { inf.push(curB); curB = []; }
            inBody = true; curB.push(p);
          } else { inBody = false; curB.push(p); }
        }
        if (curB.length) inf.push(curB);
        if (inf.length >= 2) stanzasIdx = inf;
      }
    }
    if (stanzasIdx.length < 2) return null;

    var mukhdaIdxs = stanzasIdx[0];
    var mTotals = mukhdaIdxs.map(function(i) { return totals[i]; });
    var mukhdaMatra = modalVal135(mTotals);
    var mukhdaLastMatra = totals[mukhdaIdxs[mukhdaIdxs.length - 1]];
    var mukhdaIsTwoPart = (mukhdaIdxs.length === 2 && Math.abs(mTotals[0] - mTotals[1]) >= 2);

    var matchesTek = function(li) { return mukhdaIdxs.some(function(mi) { return isSameOrNearTek135(lines[mi], lines[li]); }); };
    var rhymesMukhda = function(li) { return mukhdaIdxs.some(function(mi) { return linesRhyme135(lines[mi], lines[li]); }); };
    var matchesMWeight = function(li) { return Math.abs(totals[li] - mukhdaMatra) <= 2 || Math.abs(totals[li] - mukhdaLastMatra) <= 2; };

    var isDetachedPurakTek = function(blk) {
      if (!blk || !blk.length || blk.length > Math.max(3, mukhdaIdxs.length + 1)) return false;
      if (!blk.some(matchesTek) && !blk.some(rhymesMukhda)) return false;
      if (mukhdaIsTwoPart && blk.length === 2) return Math.abs(totals[blk[0]] - mTotals[0]) <= 2 && Math.abs(totals[blk[1]] - mTotals[1]) <= 2;
      return blk.every(matchesMWeight);
    };
    var endsWithPurakOrTek = function(blk) {
      if (!blk || !blk.length) return false;
      var lI = blk[blk.length - 1];
      if (matchesTek(lI)) return true;
      if (mukhdaIsTwoPart && blk.length >= 2) return Math.abs(totals[blk[blk.length - 2]] - mTotals[0]) <= 1 && Math.abs(totals[lI] - mTotals[1]) <= 1 && rhymesMukhda(lI);
      return matchesMWeight(lI) && rhymesMukhda(lI);
    };

    var merged = [], s2 = 1;
    while (s2 < stanzasIdx.length) {
      var cS = stanzasIdx[s2], nS = (s2 + 1 < stanzasIdx.length) ? stanzasIdx[s2 + 1] : null;
      if (nS && !endsWithPurakOrTek(cS) && isDetachedPurakTek(nS)) {
        merged.push({ allIdxs: cS.concat(nS), expBody: cS.slice(), expClose: nS.slice() });
        s2 += 2;
      } else {
        merged.push({ allIdxs: cS.slice(), expBody: null, expClose: null });
        s2 += 1;
      }
    }

    var antaras = [];
    merged.forEach(function(blk, ai) {
      var body = [], purak = [], tekRep = [];
      if (blk.expBody && blk.expClose) {
        body = blk.expBody.slice();
        var cl = blk.expClose.slice();
        while (cl.length > 0 && matchesTek(cl[cl.length - 1])) tekRep.unshift(cl.pop());
        purak = cl;
      } else {
        var aI = blk.allIdxs.slice();
        while (aI.length > 1 && matchesTek(aI[aI.length - 1])) tekRep.unshift(aI.pop());
        if (aI.length >= 2) {
          if (mukhdaIsTwoPart && aI.length >= 4 && Math.abs(totals[aI[aI.length - 2]] - mTotals[0]) <= 1 && Math.abs(totals[aI[aI.length - 1]] - mTotals[1]) <= 1) {
            purak.unshift(aI.pop()); purak.unshift(aI.pop());
          } else {
            var hasDiffEarly = aI.slice(0, -1).some(function(k) { return Math.abs(totals[k] - mukhdaMatra) >= 2; });
            if (hasDiffEarly) {
              while (aI.length > 1 && Math.abs(totals[aI[aI.length - 1]] - mukhdaLastMatra) <= 2 && purak.length < Math.max(2, mukhdaIdxs.length)) purak.unshift(aI.pop());
            } else {
              var lI2 = aI[aI.length - 1];
              if (rhymesMukhda(lI2) || (!tekRep.length && aI.length >= 3)) purak.unshift(aI.pop());
            }
          }
        }
        body = aI;
      }
      if (body.length || purak.length || tekRep.length) antaras.push({ stanzaNo: ai + 1, allIdxs: blk.allIdxs, bodyIdxs: body, purakIdxs: purak, tekRepeatIdxs: tekRep });
    });
    if (!antaras.length) return null;
    return { mukhdaIdxs: mukhdaIdxs, mukhdaMatra: mukhdaMatra, mukhdaLastMatra: mukhdaLastMatra, mukhdaIsTwoPart: mukhdaIsTwoPart, antaras: antaras };
  }

  function evalGeet135(la, pre, intent) {
    var forced = (intent.family === "vidha_geet");
    if (!forced && intent.family !== "auto") return null;
    var seg = segmentGeetStanzas135(la, pre.stanzas);
    if (!seg || !seg.antaras.length) return null;

    var allBody = [], allPurak = [], allTek = [];
    seg.antaras.forEach(function(a) {
      allBody = allBody.concat(a.bodyIdxs); allPurak = allPurak.concat(a.purakIdxs); allTek = allTek.concat(a.tekRepeatIdxs);
    });
    if (!allBody.length) return null;

    var hasDiffBody = allBody.some(function(i) { return Math.abs(la[i].orthoMatra - seg.mukhdaMatra) >= 2; });
    var hasTek = allTek.length > 0;
    var puraksRhyme = seg.antaras.filter(function(a) {
      return a.purakIdxs.length && seg.mukhdaIdxs.some(function(mi) { return linesRhyme135(la[mi].line, la[a.purakIdxs[a.purakIdxs.length - 1]].line); });
    }).length;

    if (!forced && !(seg.antaras.length >= 2 && (hasTek || (hasDiffBody && puraksRhyme >= 1) || (puraksRhyme >= 2 && seg.antaras.every(function(a) { return a.bodyIdxs.length >= 2; }))))) {
      return null;
    }

    var lines = la.map(function(x) { return x.line; });
    var mukhdaPurak = seg.mukhdaIdxs.concat(allPurak);
    var mpItems = mukhdaPurak.map(function(i) { return la[i]; });
    var bodyItems = allBody.map(function(i) { return la[i]; });
    var matrikIssues = [], tukantIssues = [], roleMap = {};

    seg.mukhdaIdxs.forEach(function(idx, k) { roleMap[idx] = "🎵 मुखड़ा (स्थाई) • पंक्ति " + (k + 1); });
    seg.antaras.forEach(function(a) {
      a.purakIdxs.forEach(function(idx, k) { roleMap[idx] = "🔁 अन्तरा " + a.stanzaNo + " • पूरक पंक्ति" + (a.purakIdxs.length > 1 ? (" " + (k + 1)) : ""); });
      a.tekRepeatIdxs.forEach(function(idx) { roleMap[idx] = "🎵 अन्तरा " + a.stanzaNo + " • मुखड़ा टेक पुनरावृत्ति"; });
    });

    var splitHit = null, splitPairs = [];
    var allEvenBodies = seg.antaras.every(function(a) { return a.bodyIdxs.length >= 2 && a.bodyIdxs.length % 2 === 0; });
    var mPosT = seg.mukhdaIdxs.map(function(i) { return la[i].orthoMatra; });
    var tgtSum = seg.mukhdaIsTwoPart ? (mPosT[0] + mPosT[1]) : seg.mukhdaMatra;

    if (allEvenBodies) {
      var fH = [], sH = [];
      seg.antaras.forEach(function(a) {
        for (var j = 0; j < a.bodyIdxs.length; j += 2) {
          var i1 = a.bodyIdxs[j], i2 = a.bodyIdxs[j + 1];
          fH.push(la[i1].orthoMatra); sH.push(la[i2].orthoMatra);
          splitPairs.push({ stanzaNo: a.stanzaNo, pairNo: (j / 2) + 1, i1: i1, i2: i2, t1: la[i1].orthoMatra, t2: la[i2].orthoMatra });
        }
      });
      var y1M = modalVal135(fH), y2M = modalVal135(sH), sM = y1M + y2M;
      var matchCnt = splitPairs.filter(function(pr) { return Math.abs(pr.t1 - y1M) <= 1 && Math.abs(pr.t2 - y2M) <= 1; }).length;
      if (splitPairs.length >= 2 && matchCnt / splitPairs.length >= 0.70 && Math.abs(sM - tgtSum) <= 1) {
        var catH = SPLIT_MATRIK_CATALOG_135.find(function(c) { return c.y1 === y1M && c.y2 === y2M; }) || SPLIT_MATRIK_CATALOG_135.find(function(c) { return c.total === sM; });
        splitHit = { y1: y1M, y2: y2M, total: sM, name: catH ? catH.name : (y1M + "+" + y2M + " = " + sM + " मात्रा छंद"), mukt: catH ? catH.mukt : true };
      }
    }

    var mpMaapni = findBestMaapni135(mpItems, { allowSoft: true, maxSoft: 1, allowAllGuru: false, isUrdu: false });
    var mpExp = splitHit ? splitHit.total : seg.mukhdaMatra;
    var mpIsMukt = splitHit ? splitHit.mukt : !mpMaapni;
    if ([14, 15, 16, 24, 27, 28, 30, 31, 32].indexOf(mpExp) !== -1 && !mpMaapni) mpIsMukt = true;

    if (seg.mukhdaIsTwoPart) {
      seg.antaras.forEach(function(a) {
        if (a.purakIdxs.length === 2) {
          a.purakIdxs.forEach(function(pIdx, pk) {
            var df = la[pIdx].orthoMatra - mPosT[pk];
            if (Math.abs(df) >= 1) matrikIssues.push((roleMap[pIdx] || ("पंक्ति " + (pIdx + 1))) + " में " + la[pIdx].orthoMatra + " मात्राएँ हैं जबकि " + mPosT[pk] + " अपेक्षित हैं।");
          });
        }
      });
    } else {
      var exCnt = mukhdaPurak.filter(function(k) { return la[k].orthoMatra === mpExp; }).length;
      mukhdaPurak.forEach(function(idx) {
        var df = la[idx].orthoMatra - mpExp;
        if (Math.abs(df) >= 2 || (Math.abs(df) === 1 && exCnt >= Math.ceil(mukhdaPurak.length * 0.6))) {
          matrikIssues.push((roleMap[idx] || ("पंक्ति " + (idx + 1))) + " (पंक्ति " + (idx + 1) + ") में " + la[idx].orthoMatra + " मात्राएँ हैं जबकि मुखड़ा/पूरक में " + mpExp + " मात्राएँ अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
        }
      });
    }

    var antaraFormulaDesc = "", antaraMaapni = null;
    if (splitHit) {
      splitPairs.forEach(function(pr) {
        roleMap[pr.i1] = "🔹 अन्तरा " + pr.stanzaNo + " • चरण " + pr.pairNo + " (प्रथम अर्धाली • " + splitHit.y1 + " मा.)";
        roleMap[pr.i2] = "🔹 अन्तरा " + pr.stanzaNo + " • चरण " + pr.pairNo + " (द्वितीय अर्धाली • " + splitHit.y2 + " मा.)";
        if (Math.abs(pr.t1 - splitHit.y1) >= 1) matrikIssues.push("अन्तरा " + pr.stanzaNo + " • पंक्ति " + (pr.i1 + 1) + " में " + pr.t1 + " मात्राएँ हैं जबकि " + splitHit.y1 + " अपेक्षित हैं।");
        if (Math.abs(pr.t2 - splitHit.y2) >= 1) matrikIssues.push("अन्तरा " + pr.stanzaNo + " • पंक्ति " + (pr.i2 + 1) + " में " + pr.t2 + " मात्राएँ हैं जबकि " + splitHit.y2 + " अपेक्षित हैं।");
      });
      antaraFormulaDesc = "अन्तरा अर्धालियाँ: " + splitHit.y1 + " + " + splitHit.y2 + " = " + splitHit.total + " मात्रा";
    } else {
      var maxBL = 0;
      seg.antaras.forEach(function(a) {
        if (a.bodyIdxs.length > maxBL) maxBL = a.bodyIdxs.length;
        a.bodyIdxs.forEach(function(idx, pos) { roleMap[idx] = "🔹 अन्तरा " + a.stanzaNo + " • पंक्ति " + (pos + 1); });
      });
      antaraMaapni = findBestMaapni135(bodyItems, { allowSoft: true, maxSoft: 1, allowAllGuru: false, isUrdu: false });
      var posT = [];
      for (var pos = 0; pos < maxBL; pos++) {
        var cols = [];
        seg.antaras.forEach(function(a) { if (pos < a.bodyIdxs.length) cols.push(la[a.bodyIdxs[pos]].orthoMatra); });
        posT.push(modalVal135(cols));
      }
      var allBV = bodyItems.map(function(x) { return x.orthoMatra; });
      var gBM = modalVal135(allBV);
      var uniR = allBV.filter(function(v) { return v === gBM; }).length / Math.max(1, allBV.length);
      if (uniR >= 0.72) posT = posT.map(function() { return gBM; });
      seg.antaras.forEach(function(a) {
        a.bodyIdxs.forEach(function(idx, pos) {
          var df = la[idx].orthoMatra - posT[pos];
          if (Math.abs(df) >= 2 || (Math.abs(df) === 1 && seg.antaras.length >= 2 && uniR >= 0.75)) {
            matrikIssues.push("अन्तरा " + a.stanzaNo + " • पंक्ति " + (idx + 1) + " में " + la[idx].orthoMatra + " मात्राएँ हैं जबकि अन्तरों के समान क्रम में " + posT[pos] + " मात्राएँ अपेक्षित हैं।");
          }
        });
      });
      var uniqP = Array.from(new Set(posT));
      antaraFormulaDesc = antaraMaapni
        ? ("अन्तरा मापनी: " + antaraMaapni.meter.display + " (" + antaraMaapni.meter.hindiName.split(" (")[0] + ")")
        : (uniqP.length === 1 ? ("अन्तरा नियम: " + (MATRA_NAME_MAP_135[uniqP[0]] || (uniqP[0] + " मात्रा")) + " (सभी अन्तरों में एकसमान)") : ("अन्तरा मात्रा-क्रम: " + posT.join(" + ") + " (सभी अन्तरों में एकसमान)"));
    }

    var mpRIdxs = [];
    if (seg.mukhdaIsTwoPart) {
      mpRIdxs.push(seg.mukhdaIdxs[1]);
      seg.antaras.forEach(function(a) { if (a.purakIdxs.length) mpRIdxs.push(a.purakIdxs[a.purakIdxs.length - 1]); });
    } else {
      var mAnc = seg.mukhdaIdxs[seg.mukhdaIdxs.length - 1];
      seg.mukhdaIdxs.forEach(function(mi) { if (mi === mAnc || linesRhyme135(lines[mi], lines[mAnc])) mpRIdxs.push(mi); });
      allPurak.forEach(function(pi) { mpRIdxs.push(pi); });
    }
    var mpGrp = analyzeRhymeGroup135(lines, mpRIdxs, "मुखड़ा/पूरक");
    seg.antaras.forEach(function(a) {
      if (!a.purakIdxs.length) return;
      var pI = a.purakIdxs[a.purakIdxs.length - 1], mI = seg.mukhdaIdxs[seg.mukhdaIdxs.length - 1];
      if (!seg.mukhdaIdxs.some(function(mi) { return linesRhyme135(lines[mi], lines[pI]); })) {
        var pr = pairRadeefQafiya135(lines[mI], lines[pI]);
        tukantIssues.push("अन्तरा " + a.stanzaNo + " की पूरक पंक्ति (पंक्ति " + (pI + 1) + ": ‘" + (pr.q2 || "—") + "’) का समांत मुखड़े (‘" + (pr.q1 || "—") + "’) से नहीं मिल रहा।");
      }
    });

    var antaraSummaries = [], aCodes = [];
    seg.antaras.forEach(function(a) {
      var b = a.bodyIdxs;
      if (b.length < 2) { antaraSummaries.push({ stanzaNo: a.stanzaNo, code: "—", desc: "एकल पंक्ति", detail: "" }); return; }
      var code = "", desc = "", detail = "";
      if (splitHit && b.length >= 4 && b.length % 2 === 0) {
        var ev = b.filter(function(_, k) { return k % 2 === 1; });
        var od = b.filter(function(_, k) { return k % 2 === 0; });
        var evG = analyzeRhymeGroup135(lines, ev, ""), odG = analyzeRhymeGroup135(lines, od, "");
        var adjOk = true;
        for (var ap = 0; ap < b.length; ap += 2) { if (!linesRhyme135(lines[b[ap]], lines[b[ap + 1]])) { adjOk = false; break; } }
        if (evG.issues.length === 0 && odG.issues.length === 0) { code = "BCBC"; desc = "BCBC (दोनों अर्धालियों में समतुकांत)"; detail = evG.qafiyas.map(function(q) { return q.word; }).join(" / "); }
        else if (evG.issues.length === 0) { code = "XBYB"; desc = "X-B-Y-B (द्वितीय अर्धाली समतुकांत)"; detail = evG.qafiyas.map(function(q) { return q.word; }).join(" / ") + (evG.radeef ? (" • पदांत: " + evG.radeef) : ""); }
        else if (adjOk) { code = "BBCC"; desc = "BB-CC (युग्म तुकांत)"; }
        else { code = "NONE"; desc = "तुक भटकाव"; tukantIssues.push("अन्तरा " + a.stanzaNo + " की सम अर्धालियों (पंक्ति " + (b[1] + 1) + " व " + (b[3] + 1) + ") में समांत एकसमान नहीं मिला।"); }
      } else if (b.length === 2) {
        var pr2 = pairRadeefQafiya135(lines[b[0]], lines[b[1]]);
        if (pr2.rhymes) { code = "BB"; desc = "BB (युग्म समतुकांत)"; detail = pr2.q1 + " / " + pr2.q2; }
        else if (a.purakIdxs.length && linesRhyme135(lines[b[1]], lines[a.purakIdxs[0]])) { code = "XA"; desc = "X-A (पूरक-संलग्न)"; }
        else { code = "NONE"; desc = "अतुकांत"; tukantIssues.push("अन्तरा " + a.stanzaNo + " की पंक्ति " + (b[0] + 1) + " व " + (b[1] + 1) + " में तुकांतता अपेक्षित है।"); }
      } else if (b.length === 3) {
        var r01 = linesRhyme135(lines[b[0]], lines[b[1]]), r12 = linesRhyme135(lines[b[1]], lines[b[2]]), r02 = linesRhyme135(lines[b[0]], lines[b[2]]);
        if (r01 && r12) { code = "BBB"; desc = "BBB (त्रय समतुकांत)"; }
        else if (r01) { code = "BBX"; desc = "BB-X"; }
        else if (r02) { code = "BXB"; desc = "B-X-B"; }
        else if (r12) { code = "XBB"; desc = "X-BB"; }
        else { code = "NONE"; desc = "अतुकांत"; tukantIssues.push("अन्तरा " + a.stanzaNo + " की तीन पंक्तियों में स्पष्ट आंतरिक तुकांतता नहीं मिली।"); }
      } else if (b.length === 4) {
        var p01 = linesRhyme135(lines[b[0]], lines[b[1]]), p23 = linesRhyme135(lines[b[2]], lines[b[3]]), p02 = linesRhyme135(lines[b[0]], lines[b[2]]), p13 = linesRhyme135(lines[b[1]], lines[b[3]]);
        if (p01 && p23 && p02) { code = "BBBB"; desc = "BBBB (चतुष्पदी समतुकांत)"; }
        else if (p01 && p23) { code = "BBCC"; desc = "BB-CC (युग्म तुकांत)"; }
        else if (p02 && p13) { code = "BCBC"; desc = "BCBC (एकांतर तुकांत)"; }
        else if (p13) { var pr13 = pairRadeefQafiya135(lines[b[1]], lines[b[3]]); code = "XBYB"; desc = "X-B-Y-B (सम पंक्ति समतुकांत)"; detail = pr13.q1 + " / " + pr13.q2 + (pr13.radeef ? (" • पदांत: " + pr13.radeef) : ""); }
        else if (p01 && linesRhyme135(lines[b[0]], lines[b[3]])) { code = "BBXB"; desc = "BB-X-B"; }
        else { code = "NONE"; desc = "अतुकांत"; tukantIssues.push("अन्तरा " + a.stanzaNo + " की पंक्तियों (" + (b[0] + 1) + "–" + (b[3] + 1) + ") में नियमित तुकांत क्रम अपेक्षित है।"); }
      } else { code = "MULTI"; desc = "बहु-पंक्ति अन्तरा"; }
      antaraSummaries.push({ stanzaNo: a.stanzaNo, code: code, desc: desc, detail: detail });
      if (code && code !== "NONE" && code !== "MULTI") aCodes.push(code);
    });

    if (aCodes.length >= 2) {
      var domC = modalVal135(aCodes);
      antaraSummaries.forEach(function(as) {
        if (as.code && as.code !== "NONE" && as.code !== "MULTI" && as.code !== domC) {
          var compat = (domC === "XBYB" && as.code === "BCBC") || (domC === "BCBC" && as.code === "XBYB");
          if (!compat) tukantIssues.push("अन्तरा " + as.stanzaNo + " का तुक-क्रम (" + as.desc + ") अन्य अन्तरों (" + domC + ") से भिन्न है।");
        }
      });
    }

    var mpChName = mpMaapni ? (mpMaapni.meter.hindiName.split(" (")[0] + " (मापनी-युक्त)") : (MATRA_NAME_MAP_135[mpExp] || (mpExp + " मात्रा मात्रिक छंद"));
    var detCh, chLbl, mpF, chNote, pSys, pBadge;
    if (splitHit) {
      detCh = splitHit.name + " — अन्तरों में विभाजित अर्धाली विन्यास";
      chLbl = splitHit.mukt ? "गीत शिल्प • मापनी-मुक्त सम मात्रिक (विभाजित चरण सम्मत)" : "गीत शिल्प • मापनी-युक्त मात्रिक (विभाजित चरण सम्मत)";
      mpF = "मुखड़ा व पूरक: " + splitHit.total + " मात्रा (" + splitHit.y1 + "+" + splitHit.y2 + ")  •  अन्तरा: " + splitHit.y1 + " व " + splitHit.y2 + " पृथक पंक्तियों में";
      chNote = "संपूर्ण गीत " + splitHit.y1 + "-" + splitHit.y2 + " (" + splitHit.total + " मात्रा) के छंद पर आधारित है। मुखड़े व पूरक में पूर्ण चरण तथा अन्तरों में " + splitHit.y1 + " व " + splitHit.y2 + " मात्रा की अर्धालियाँ पृथक पंक्तियों में एकसमान हैं।";
      pSys = splitHit.mukt ? "matrik_mukt" : "matrik_maapni";
      pBadge = "🎵 गीत शिल्प व्यवस्था — " + (splitHit.mukt ? "मापनी-मुक्त छंद (विभाजित अर्धाली व मुखड़ा-पूरक नियम)" : "मापनी-युक्त छंद (मुखड़ा-पूरक व अन्तरा नियम)");
    } else if (hasDiffBody) {
      detCh = "द्वि-छंद / स्वतंत्र-अन्तरा गीत शिल्प (" + mpChName + ")";
      chLbl = "गीत शिल्प • मुखड़ा-पूरक एवं स्वतंत्र-अन्तरा नियम";
      mpF = "मुखड़ा व पूरक: " + mpExp + " मात्रा  •  " + antaraFormulaDesc;
      chNote = "गीत के शास्त्रीय नियमानुसार मुखड़े व पूरक पंक्तियों पर एक नियम (" + mpExp + " मात्रा) तथा सभी अन्तरों की शेष पंक्तियों पर आरंभ से अंत तक एकसमान स्वतंत्र छांदस नियम लागू है।";
      pSys = (mpMaapni && antaraMaapni) ? "matrik_maapni" : "matrik_mukt";
      pBadge = "🎵 गीत शिल्प व्यवस्था — मुखड़ा व पूरक एक नियम, सभी अन्तरे अपने एकसमान स्वतंत्र नियम पर";
    } else {
      detCh = mpChName;
      chLbl = mpIsMukt ? "गीत शिल्प • मापनी-मुक्त सम मात्रिक" : "गीत शिल्प • मापनी-युक्त मात्रिक";
      mpF = mpMaapni ? (mpMaapni.meter.display + "  •  " + mpMaapni.meter.arkan) : (mpExp + " मात्रा प्रति पंक्ति (सम मात्रिक गीत लय)");
      chNote = "मुखड़ा, सभी अन्तरे एवं पूरक पंक्तियाँ एकसमान लय व मात्रा-भार में विन्यस्त हैं।";
      pSys = mpIsMukt ? "matrik_mukt" : "matrik_maapni";
      pBadge = "🎵 गीत शिल्प व्यवस्था — एकसमान छंद एवं टेक-लौटाव";
    }

    var domAD = antaraSummaries.length ? modalVal135(antaraSummaries.map(function(x) { return x.desc; })) : "";
    var evScore = 880 + (hasTek ? 45 : 0) + (puraksRhyme >= 2 ? 35 : 0) - (matrikIssues.length * 15 + tukantIssues.length * 12);

    return {
      evidenceScore: evScore,
      evidenceNote: "गीत स्थापत्य सत्यापित: मुखड़ा (" + seg.mukhdaIdxs.length + " पं.) + " + seg.antaras.length + " अन्तरे + पूरक समतुकांत" + (hasTek ? " + टेक पुनरावृत्ति" : "") + "।",
      prosodySystem: pSys, prosodySystemBadge: pBadge, isVarnikPure: false,
      isExactVerified: (matrikIssues.length === 0 && tukantIssues.length === 0), isDominantMatch: true,
      detectedChhand: detCh, detectedUrduBahar: "", chhandModeLabel: chLbl, maapniFormula: mpF, chhandNote: chNote,
      detectedVidha: (intent.vidhaHint === "नवगीत" ? "नवगीत" : "गीत") + " (मुखड़ा + " + seg.antaras.length + " अन्तरे • पूरक टेक-लौटाव)",
      tukant: {
        scheme: "गीत तुकांत विधान (मुखड़ा ↔ पूरक समतुकांत" + (domAD ? (" • अन्तरा: " + domAD) : "") + ")",
        radeef: mpGrp.radeef ? ("‘" + mpGrp.radeef + "’ (मुखड़ा व पूरक समान)") : "ग़ैर-मुरद्दफ़ (स्वतंत्र समतुकांत)",
        qafiyas: mpGrp.qafiyas, issues: tukantIssues, isChecked: true, isOptional: false
      },
      geetStructure: { mukhdaCount: seg.mukhdaIdxs.length, antaraCount: seg.antaras.length, purakCount: allPurak.length, tekRepeatCount: allTek.length, mukhdaRadeef: mpGrp.radeef || "", antaraSummaries: antaraSummaries, antaras: seg.antaras },
      roleMap: roleMap, varnikIssues: [], matrikIssues: matrikIssues, maapniIssues: [], vidhaIssues: []
    };
  }

  /* ---------------- 11. CANDIDATE 3: VISHAM & FINE-GRAINED ARDDHASAM MATRIK ---------------- */
  function evalVishamOrArddhasam135(la, intent) {
    var n = la.length;
    var ms = la.map(function(x) { return x.orthoMatra; });
    var lines = la.map(function(x) { return x.line; });
    var forcedId = (intent.family === "matrik_mukt" ? intent.targetId : "");

    // 1. कुण्डलिया (6 lines of ~24 matra: 2 Doha 13+11 + 4 Rola 11+13 • AABB Rola rhyme • Ordered Word-Group Loop • Middle Bridge)
    var isKund = forcedId === "m_kundaliya" || (n === 6 && ms.filter(function(m) { return Math.abs(m - 24) <= 1; }).length >= 5 && (la[0].hasStrictYatiAtMatra(13) || la[0].rawSeq.slice(-2) === "21") && (la[2].hasStrictYatiAtMatra(11) || la[3].hasStrictYatiAtMatra(11)));
    if (isKund) {
      var mIssK = [];
      if (n !== 6) mIssK.push("कुण्डलिया में ठीक 6 चरण (2 पंक्ति दोहा + 4 पंक्ति रोला) होते हैं (अभी " + n + " हैं)।");
      la.forEach(function(it, i) {
        if (it.orthoMatra !== 24) mIssK.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि 24 अपेक्षित हैं।");
        if (i < 2 && !it.hasStrictYatiAtMatra(13)) mIssK.push("पंक्ति " + (i + 1) + " (दोहा अंश) में 13+11 पर स्पष्ट यति अपेक्षित है।");
        if (i < 2 && it.rawSeq.slice(-2) !== "21") mIssK.push("पंक्ति " + (i + 1) + " (दोहा अंश) का सम चरणांत गुरु-लघु (२ १) होना चाहिए।");
        if (i >= 2 && !it.hasStrictYatiAtMatra(11)) mIssK.push("पंक्ति " + (i + 1) + " (रोला अंश) में 11+13 पर स्पष्ट यति अपेक्षित है।");
      });
      var klK = checkKundalLoop135(lines[0], lines[n - 1]);
      var brK = (n >= 3) ? checkKundalBridge135(la[1], la[2]) : { ok: true };
      var vIssK = [];
      if (!klK.ok) {
        vIssK.push("कुण्डल नियम: कुण्डलिया जिस आरम्भिक शब्द या क्रमबद्ध शब्द-समूह (‘" + klK.startWord + "…’) से प्रारंभ हो, उसी शब्द या क्रमबद्ध शब्द-समूह पर समाप्त होनी चाहिए (अंत: ‘" + klK.endWord + "’)।");
      }
      if (!brK.ok && brK.expected && brK.actual) {
        vIssK.push("मध्य-गूँथन नियम: दोहे का चौथा चरण (‘" + brK.expected + "’) रोले के प्रथम चरण (‘" + brK.actual + "’) में ज्यों-का-त्यों दोहराया जाना चाहिए।");
      }
      var tD = analyzeRhymeGroup135(lines, n >= 2 ? [0, 1] : [0], "दोहा अंश");
      var tR = analyzeRolaPairRhyme135(lines, n >= 6 ? [2, 3, 4, 5] : [], "रोला अंश");
      return {
        evidenceScore: 970 - mIssK.length * 20 - vIssK.length * 15,
        evidenceNote: "विषम मात्रिक कुण्डलिया: प्रथम 2 पंक्ति दोहा (13+11=24) + अंतिम 4 पंक्ति रोला (11+13=24, AABB समतुकांत)" + (klK.ok ? (" + कुण्डल पद (‘" + klK.matchedPhrase + "’) सत्यापित।") : "।"),
        prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त विषम मात्रिक व्यवस्था (दोहा + रोला)",
        isVarnikPure: false, isExactVerified: (n === 6 && mIssK.length === 0 && vIssK.length === 0 && tD.issues.length === 0 && tR.issues.length === 0), isDominantMatch: true,
        detectedChhand: "कुण्डलिया छंद (विषम मात्रिक • 6 चरण • दोहा + रोला)", detectedUrduBahar: "",
        chhandModeLabel: "मापनी-मुक्त विषम मात्रिक छंद", maapniFormula: "प्रथम 2 पंक्ति दोहा (13+11=24) + अंतिम 4 पंक्ति रोला (11+13=24 • AABB समतुकांत)",
        chhandNote: "दोहा व रोला के योग से निर्मित 6 चरणों का विषम मात्रिक छंद—आरम्भ का शब्द या क्रमबद्ध शब्द-समूह अंत में लौटता है, दोहे का चौथा चरण रोले का प्रथम चरण बनता है, और रोला में 2-2 चरण समतुकांत (AABB) होते हैं।", detectedVidha: "छंदबद्ध पद्य (कुण्डलिया)",
        tukant: { scheme: "दोहा युग्म (1-2) + रोला " + tR.scheme, radeef: tR.radeef || tD.radeef || "स्वतंत्र समतुकांत", qafiyas: tD.qafiyas.concat(tR.qafiyas), issues: tD.issues.concat(tR.issues), isChecked: true, isOptional: false },
        varnikIssues: [], matrikIssues: mIssK, maapniIssues: [], vidhaIssues: vIssK
      };
    }

    // 2. छप्पय (6 lines: 4 Rola 24 AABB + 2 Ullala 28/26)
    var isChh = forcedId === "m_chhappay" || (n === 6 && ms.slice(0, 4).filter(function(m) { return Math.abs(m - 24) <= 1; }).length >= 3 && ms.slice(4).every(function(m) { return Math.abs(m - 28) <= 1 || m === 26; }));
    if (isChh) {
      var mIssC = [];
      if (n !== 6) mIssC.push("छप्पय में ठीक 6 चरण (4 रोला + 2 उल्लाला) होते हैं (अभी " + n + " हैं)।");
      la.forEach(function(it, i) {
        if (i < 4 && it.orthoMatra !== 24) mIssC.push("पंक्ति " + (i + 1) + " (रोला अंश) में " + it.orthoMatra + " मात्राएँ हैं जबकि 24 अपेक्षित हैं।");
        if (i < 4 && !it.hasStrictYatiAtMatra(11)) mIssC.push("पंक्ति " + (i + 1) + " (रोला अंश) में 11+13 यति अपेक्षित है।");
        if (i >= 4 && it.orthoMatra !== 28 && it.orthoMatra !== 26) mIssC.push("पंक्ति " + (i + 1) + " (उल्लाला अंश) में " + it.orthoMatra + " मात्राएँ हैं जबकि 28 (या 26) अपेक्षित हैं।");
      });
      var tR2 = analyzeRolaPairRhyme135(lines, n >= 4 ? [0, 1, 2, 3] : [], "रोला अंश");
      var tU2 = analyzeRhymeGroup135(lines, n >= 6 ? [4, 5] : [], "उल्लाला अंश");
      return {
        evidenceScore: 970 - mIssC.length * 20,
        evidenceNote: "विषम मात्रिक छप्पय: प्रथम 4 पंक्ति रोला (11+13=24 • AABB समतुकांत) + अंतिम 2 पंक्ति उल्लाला (15+13=28)।",
        prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त विषम मात्रिक व्यवस्था (रोला + उल्लाला)",
        isVarnikPure: false, isExactVerified: (n === 6 && mIssC.length === 0 && tR2.issues.length === 0 && tU2.issues.length === 0), isDominantMatch: true,
        detectedChhand: "छप्पय छंद (विषम मात्रिक • 6 चरण • रोला + उल्लाला)", detectedUrduBahar: "",
        chhandModeLabel: "मापनी-मुक्त विषम मात्रिक छंद", maapniFormula: "प्रथम 4 पंक्ति रोला (11+13=24 • AABB) + अंतिम 2 पंक्ति उल्लाला (15+13=28)",
        chhandNote: "रोला (2-2 चरण समतुकांत) व उल्लाला के संयोग से निर्मित 6 पंक्तियों का ओजस्वी विषम मात्रिक छंद।", detectedVidha: "छंदबद्ध पद्य (छप्पय)",
        tukant: { scheme: "रोला " + tR2.scheme + " + उल्लाला (5-6)", radeef: tR2.radeef || tU2.radeef || "स्वतंत्र समतुकांत", qafiyas: tR2.qafiyas.concat(tU2.qafiyas), issues: tR2.issues.concat(tU2.issues), isChecked: true, isOptional: false },
        varnikIssues: [], matrikIssues: mIssC, maapniIssues: [], vidhaIssues: []
      };
    }

    // 2B. कुण्डलिनी (4 lines of ~24 matra: 2 Doha 13+11 + 2 Ardhrola 11+13 • Auto-detected via Kundal Loop + Doha/Rola Yati shift!)
    var klAutoKL = (n === 4) ? checkKundalLoop135(lines[0], lines[3]) : { ok: false };
    var isKundaliniAuto = (n === 4 && ms.filter(function(m) { return Math.abs(m - 24) <= 1; }).length >= 3 && la[0].hasStrictYatiAtMatra(13) && la[0].rawSeq.slice(-2) === "21" && la[2].hasStrictYatiAtMatra(11) && klAutoKL.ok);
    var isKundalini = forcedId === "m_kundalini" || isKundaliniAuto;
    if (isKundalini) {
      var mIssKL = [];
      la.forEach(function(it, i) {
        if (it.orthoMatra !== 24) mIssKL.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि 24 अपेक्षित हैं।");
        if (i < 2 && !it.hasStrictYatiAtMatra(13)) mIssKL.push("पंक्ति " + (i + 1) + " (दोहा अंश) में 13+11 पर स्पष्ट यति अपेक्षित है।");
        if (i < 2 && it.rawSeq.slice(-2) !== "21") mIssKL.push("पंक्ति " + (i + 1) + " (दोहा अंश) का सम चरणांत गुरु-लघु (२ १) होना चाहिए।");
        if (i >= 2 && !it.hasStrictYatiAtMatra(11)) mIssKL.push("पंक्ति " + (i + 1) + " (अर्धरोला अंश) में 11+13 पर स्पष्ट यति अपेक्षित है।");
      });
      var klKL = checkKundalLoop135(lines[0], lines[n - 1]);
      var brKL = (n >= 3) ? checkKundalBridge135(la[1], la[2]) : { ok: true };
      var vIssKL = [];
      if (n !== 4) vIssKL.push("कुण्डलिनी में ठीक 4 चरण (2 पंक्ति दोहा + 2 पंक्ति अर्धरोला) होते हैं (अभी " + n + " हैं)।");
      if (!klKL.ok) vIssKL.push("कुण्डल नियम: कुण्डलिनी जिस शब्द या क्रमबद्ध शब्द-समूह (‘" + klKL.startWord + "…’) से प्रारंभ हो, उसी पर समाप्त होनी चाहिए (अंत: ‘" + klKL.endWord + "’)।");
      if (!brKL.ok && brKL.expected && brKL.actual) {
        vIssKL.push("मध्य-गूँथन नियम: दोहे का चौथा चरण (‘" + brKL.expected + "’) अर्धरोले के प्रथम चरण (‘" + brKL.actual + "’) में दोहराया जाना चाहिए।");
      }
      var tDL = analyzeRhymeGroup135(lines, n >= 2 ? [0, 1] : [0], "दोहा अंश");
      var tRL = analyzeRhymeGroup135(lines, n >= 4 ? [2, 3] : [], "अर्धरोला अंश");
      return {
        evidenceScore: 972 - mIssKL.length * 20 - vIssKL.length * 15,
        evidenceNote: "विषम मात्रिक कुण्डलिनी: प्रथम 2 पंक्ति दोहा (13+11=24) + अंतिम 2 पंक्ति अर्धरोला (11+13=24)" + (klKL.ok ? (" + कुण्डल पद (‘" + klKL.matchedPhrase + "’) सत्यापित।") : "।"),
        prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त विषम मात्रिक व्यवस्था (दोहा + अर्धरोला)",
        isVarnikPure: false, isExactVerified: (n === 4 && mIssKL.length === 0 && vIssKL.length === 0 && tDL.issues.length === 0 && tRL.issues.length === 0), isDominantMatch: true,
        detectedChhand: "कुण्डलिनी छंद (विषम मात्रिक • 4 चरण • दोहा + अर्धरोला)", detectedUrduBahar: "",
        chhandModeLabel: "मापनी-मुक्त विषम मात्रिक छंद", maapniFormula: "प्रथम 2 पंक्ति दोहा (13+11=24) + अंतिम 2 पंक्ति अर्धरोला (11+13=24)",
        chhandNote: "दोहा व अर्धरोला के योग से निर्मित 4 चरणों का विषम मात्रिक छंद—प्रारम्भिक शब्द या क्रमबद्ध शब्द-समूह से ही अंत होता है।", detectedVidha: "छंदबद्ध पद्य (कुण्डलिनी)",
        tukant: { scheme: "दोहा युग्म (1-2) + अर्धरोला युग्म (3-4)", radeef: tRL.radeef || tDL.radeef || "स्वतंत्र समतुकांत", qafiyas: tDL.qafiyas.concat(tRL.qafiyas), issues: tDL.issues.concat(tRL.issues), isChecked: true, isOptional: false },
        varnikIssues: [], matrikIssues: mIssKL, maapniIssues: [], vidhaIssues: vIssKL
      };
    }

    // 2C. आर्या छंद (12, 18, 12, 15 = 57 मात्रा • अर्द्धसम मात्रिक — पिंगल व केदारभट्ट)
    var isArya = forcedId === "m_arya" || (n === 4 && ms[0] === 12 && ms[1] === 18 && ms[2] === 12 && ms[3] === 15) || (n === 2 && ms[0] === 30 && ms[1] === 27 && la[0].hasStrictYatiAtMatra(12) && la[1].hasStrictYatiAtMatra(12));
    if (isArya) {
      var mIssA = [];
      var expArya = (n === 2) ? [30, 27] : [12, 18, 12, 15];
      la.forEach(function(it, i) {
        var eA = expArya[i % expArya.length];
        if (it.orthoMatra !== eA) mIssA.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि आर्या में " + eA + " अपेक्षित हैं।");
      });
      return {
        evidenceScore: 960 - mIssA.length * 25,
        evidenceNote: "अर्द्धसम मात्रिक आर्या (जाति छंद): प्रथम व तृतीय पाद 12-12, द्वितीय 18 व चतुर्थ पाद 15 मात्रा (कुल 57 मात्रा)।",
        prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: शास्त्रीय अर्द्धसम मात्रिक व्यवस्था (आर्या जाति छंद)",
        isVarnikPure: false, isExactVerified: mIssA.length === 0, isDominantMatch: true,
        detectedChhand: "आर्या छंद (अर्द्धसम मात्रिक • 12, 18, 12, 15 = 57 मात्रा)", detectedUrduBahar: "",
        chhandModeLabel: "शास्त्रीय अर्द्धसम मात्रिक छंद", maapniFormula: "12 + 18 (प्रथम अर्धाली 30) • 12 + 15 (द्वितीय अर्धाली 27)",
        chhandNote: "आचार्य पिंगल व केदारभट्ट का प्रसिद्ध जाति छंद—प्रथम व तृतीय चरण 12, द्वितीय 18 और चतुर्थ 15 मात्रा।", detectedVidha: "छंदबद्ध पद्य (आर्या)",
        tukant: { scheme: "शास्त्रीय आर्या (तुक वैकल्पिक)", radeef: "—", qafiyas: [], issues: [], isChecked: true, isOptional: true },
        varnikIssues: [], matrikIssues: mIssA, maapniIssues: [], vidhaIssues: []
      };
    }

    // 3. Arddhasam Matrik with Strict Explicit Comma-Yati & Structural Scoring (DOHA, SORTHA, DOHI, BARVAI, ULLALA!)
    var ARDDH = [
      { id: "m_doha",    name: "दोहा छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 13, 11)",   o: 13, e: 11, sum: 24, rhymePos: "even", endCheck: "even21" },
      { id: "m_soratha", name: "सोरठा छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 11, 13)", o: 11, e: 13, sum: 24, rhymePos: "odd",  endCheck: "odd21" },
      { id: "m_dohi",    name: "दोही छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 15, 11)",   o: 15, e: 11, sum: 26, rhymePos: "even", endCheck: "even21" },
      { id: "m_barvai",  name: "बरवै छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 12, 7)",   o: 12, e: 7,  sum: 19, rhymePos: "even", endCheck: "121or21" },
      { id: "m_ullala",  name: "उल्लाला छंद (मापनी-मुक्त अर्द्धसम मात्रिक • 15, 13)", o: 15, e: 13, sum: 28, rhymePos: "even", endCheck: "free" }
    ];

    var bestA = null;
    ARDDH.forEach(function(ad) {
      var isForcedThis = (forcedId === ad.id);
      // Layout 1: Split 4-line (or multiples of 4)
      var splitExact = 0, splitNear = 0;
      if (n >= 4 && n % 4 === 0) {
        la.forEach(function(it, k) {
          var exp = (k % 2 === 0 ? ad.o : ad.e);
          if (it.orthoMatra === exp) splitExact++;
          if (Math.abs(it.orthoMatra - exp) <= 1) splitNear++;
        });
      }
      var isSplitHit = (n >= 4 && n % 4 === 0) && (splitExact / n >= 0.75 || (splitExact / n >= 0.50 && splitNear / n >= 0.90));

      // Layout 2: Full-dal 2-line (or multiples of 2) — RESPECTS EXPLICIT COMMA YATI!
      var fullExact = 0, fullNear = 0, strictYatiHits = 0, explicitCommaMatches = 0, explicitCommaConflicts = 0, endHits = 0, oddHalfRhymeHits = 0, dalRhymeHits = 0;
      if (n >= 2 && n % 2 === 0) {
        la.forEach(function(it) {
          if (it.orthoMatra === ad.sum) fullExact++;
          if (Math.abs(it.orthoMatra - ad.sum) <= 1) fullNear++;
          if (it.hasStrictYatiAtMatra(ad.o)) strictYatiHits++;
          if (it.hasExplicitYatiAtMatra(ad.o)) explicitCommaMatches++;
          if (it.hasConflictingCommaYati(ad.o)) explicitCommaConflicts++;
          if (ad.endCheck === "even21" && it.rawSeq.slice(-2) === "21") endHits++;
          if (ad.endCheck === "odd21" && it.getFirstHalfSeqAtMatra(ad.o).slice(-2) === "21") endHits++;
          if (ad.endCheck === "121or21" && (it.rawSeq.slice(-3) === "121" || it.rawSeq.slice(-2) === "21")) endHits++;
        });
        for (var g = 0; g + 1 < n; g += 2) {
          if (linesRhyme135(lines[g], lines[g + 1])) dalRhymeHits++;
          var h1 = la[g].getFirstHalfTextAtMatra(ad.o), h2 = la[g + 1].getFirstHalfTextAtMatra(ad.o);
          if (h1 && h2 && linesRhyme135(h1, h2)) oddHalfRhymeHits++;
        }
      }
      var isFullHit = (n >= 2 && n % 2 === 0) && (fullExact / n >= 0.75 || (fullExact / n >= 0.50 && fullNear === n));

      // Strict discrimination for full-dal 24, 26 & 28 matra: NEVER steal explicit non-matching comma yati (e.g. 12+12 Vachik Chanchala, 11+13 Rola, 14+10 Roopmala, 16+10 Vishnupad)!
      if (isFullHit && !isForcedThis) {
        if (explicitCommaConflicts > 0 && explicitCommaMatches === 0) isFullHit = false;
        if (ad.id === "m_doha" && (endHits / n < 0.75 || strictYatiHits / n < 0.50)) isFullHit = false;
        if (ad.id === "m_dohi" && (endHits / n < 0.75 || strictYatiHits / n < 0.50)) isFullHit = false;
        if (ad.id === "m_soratha" && !(oddHalfRhymeHits >= Math.ceil((n / 2) * 0.5) && strictYatiHits / n >= 0.50)) isFullHit = false;
        if (ad.id === "m_ullala") {
          var y16u = la.filter(function(it) { return it.hasStrictYatiAtMatra(16); }).length;
          if (strictYatiHits <= y16u || strictYatiHits / n < 0.50) isFullHit = false;
        }
      }
      // Fine discrimination for split-4: Soratha (11,13) MUST rhyme on odd (1-3) OR end odd in 21; else 11,13,11,13 with even rhyme is split Rola!
      if (isSplitHit && ad.id === "m_soratha" && !isForcedThis) {
        var oddRh = 0, evenRh = 0;
        for (var b = 0; b + 3 < n; b += 4) {
          if (linesRhyme135(lines[b], lines[b + 2])) oddRh++;
          if (linesRhyme135(lines[b + 1], lines[b + 3])) evenRh++;
        }
        if (oddRh === 0 && evenRh > 0) isSplitHit = false;
      }

      if (!isSplitHit && !isFullHit && !isForcedThis) return;

      var isFullDal = isFullHit || (isForcedThis && !isSplitHit && modalVal135(ms) >= ad.sum - 3);
      var sc = isFullDal
        ? (845 + (fullExact / n) * 45 + (strictYatiHits / n) * 35 + (explicitCommaMatches > 0 ? 15 : 0) + (endHits / n) * 25 + (ad.rhymePos === "odd" ? (oddHalfRhymeHits > 0 ? 35 : -45) : (dalRhymeHits > 0 ? 15 : 0)))
        : (885 + (splitExact / n) * 75);

      if (!bestA || sc > bestA.sc) {
        bestA = { ad: ad, isFullDal: isFullDal, sc: sc, yatiHits: strictYatiHits, endHits: endHits };
      }
    });

    if (!bestA) return null;
    var ad = bestA.ad, isFullDal = bestA.isFullDal, mIss = [];
    la.forEach(function(it, k) {
      var exp = isFullDal ? ad.sum : (k % 2 === 0 ? ad.o : ad.e);
      var df = it.orthoMatra - exp;
      if (df !== 0) mIss.push("पंक्ति " + (k + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + exp + " मात्राएँ अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
      if (isFullDal && df === 0 && !it.hasStrictYatiAtMatra(ad.o)) {
        mIss.push("पंक्ति " + (k + 1) + " में " + ad.o + " मात्रा पर स्पष्ट यति भंग हो रही है (" + ad.o + "+" + ad.e + " यति अनिवार्य)।");
      }
      if (ad.endCheck === "even21" && (isFullDal || k % 2 === 1) && it.rawSeq.slice(-2) !== "21") {
        mIss.push("पंक्ति " + (k + 1) + " का सम चरणांत ‘" + it.rawSeq.slice(-2) + "’ है — " + ad.name.split(" ")[0] + " के सम चरण के अंत में गुरु-लघु (२ १) अनिवार्य है।");
      }
      if (ad.endCheck === "odd21" && !isFullDal && k % 2 === 0 && it.rawSeq.slice(-2) !== "21") {
        mIss.push("पंक्ति " + (k + 1) + " का विषम चरणांत ‘" + it.rawSeq.slice(-2) + "’ है — सोरठा के विषम चरण के अंत में गुरु-लघु (२ १) अनिवार्य है।");
      }
      if (ad.id === "m_doha") {
        var oddSeq = isFullDal ? it.getFirstHalfSeqAtMatra(13) : (k % 2 === 0 ? it.rawSeq : "");
        if (oddSeq && oddSeq.slice(-3) === "121") {
          mIss.push("पंक्ति " + (k + 1) + " के विषम चरण (13 मात्रा) के अंत में जगण (१ २ १) वर्जित है।");
        }
      }
    });

    var tIdxs = [], allQ = [], allTI = [], firstRad = "";
    if (isFullDal && ad.rhymePos === "odd") {
      var halfLines = la.map(function(it) { return it.getFirstHalfTextAtMatra(ad.o) || it.line; });
      for (var s = 0; s + 1 < n; s += 2) {
        var grS = analyzeRhymeGroup135(halfLines, [s, s + 1], "सोरठा विषम चरण");
        if (grS.radeef && !firstRad) firstRad = grS.radeef;
        allQ = allQ.concat(grS.qafiyas);
        allTI = allTI.concat(grS.issues);
      }
    } else {
      if (isFullDal) { for (var g2 = 0; g2 + 1 < n; g2 += 2) tIdxs.push([g2, g2 + 1]); }
      else { for (var b2 = 0; b2 + 3 < n; b2 += 4) tIdxs.push(ad.rhymePos === "odd" ? [b2, b2 + 2] : [b2 + 1, b2 + 3]); }
      tIdxs.forEach(function(pair, pi) {
        var gr = analyzeRhymeGroup135(lines, pair, tIdxs.length > 1 ? ("छंद " + (pi + 1)) : "");
        if (gr.radeef && !firstRad) firstRad = gr.radeef;
        allQ = allQ.concat(gr.qafiyas); allTI = allTI.concat(gr.issues);
      });
    }

    return {
      evidenceScore: Math.round(bestA.sc),
      evidenceNote: "अर्द्धसम मात्रिक परीक्षण: " + ad.o + "+" + ad.e + " यति, चरणांत (" + (ad.endCheck === "even21" ? "सम २१" : (ad.endCheck === "odd21" ? "विषम २१" : "मानक")) + ") व तुक-स्थान (" + (ad.rhymePos === "odd" ? "विषम चरण" : "सम चरण") + ") सत्यापित।",
      prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त अर्द्धसम मात्रिक व्यवस्था — मात्रा-संख्या, यति एवं चरणांत",
      isVarnikPure: false, isExactVerified: (mIss.length === 0 && allTI.length === 0), isDominantMatch: true,
      detectedChhand: ad.name + (isFullDal ? " — पूर्ण दल रूप" : " — चतुष्पदी चरण रूप"), detectedUrduBahar: "",
      chhandModeLabel: "मापनी-मुक्त अर्द्धसम मात्रिक छंद",
      maapniFormula: "विषम चरण: " + ad.o + " मात्रा  •  सम चरण: " + ad.e + " मात्रा (कुल दल: " + ad.sum + " मात्रा)",
      chhandNote: "अर्द्धसम मात्रिक छंद—यति (" + ad.o + ", " + ad.e + "), चरणांत व तुक के सूक्ष्म अंतर के आधार पर सटीक पहचान।",
      detectedVidha: "छंदबद्ध पद्य (" + ad.name.split(" (")[0] + ")",
      tukant: {
        scheme: ad.rhymePos === "odd" ? "सोरठा तुकांत (विषम चरण 1 व 3 समतुकांत)" : (isFullDal ? "दल तुकांत (प्रत्येक युग्म समतुकांत)" : "अर्द्धसम तुकांत (सम चरण 2 व 4 समतुकांत)"),
        radeef: firstRad ? ("‘" + firstRad + "’") : "ग़ैर-मुरद्दफ़ (स्वतंत्र समतुकांत)",
        qafiyas: allQ, issues: allTI, isChecked: true, isOptional: false
      },
      varnikIssues: [], matrikIssues: mIss, maapniIssues: [], vidhaIssues: []
    };
  }

  /* ---------------- 12. RHYME CLASSIFIER FOR VIDHA & SAM CHHAND ---------------- */
  function checkVidhaRhyme135(lines, vidhaType) {
    var n = lines.length;
    if (n < 2) return { scheme: "एकल पंक्ति", radeef: "—", qafiyas: [], issues: [], isChecked: false, isOptional: false };
    if (vidhaType === "ग़ज़ल" || vidhaType === "गीतिका (विधा)") {
      var idxs = [0, 1];
      for (var i = 3; i < n; i += 2) idxs.push(i);
      var gr = analyzeRhymeGroup135(lines, idxs, "", { isUrdu: vidhaType === "ग़ज़ल" });
      return {
        scheme: vidhaType === "ग़ज़ल" ? "ग़ज़ल विधान (मतला 1-2 + प्रत्येक शेर का सानी मिसरा)" : "गीतिका विधा (मुखड़ा 1-2 + प्रत्येक युग्म की दूसरी पंक्ति)",
        radeef: gr.radeef ? ("‘" + gr.radeef + "’") : "ग़ैर-मुरद्दफ़ (बिना रदीफ़)", qafiyas: gr.qafiyas, issues: gr.issues, isChecked: true, isOptional: false
      };
    }
    if (vidhaType === "मुक्तक") {
      var issM = n !== 4 ? ["मुक्तक में ठीक 4 पंक्तियाँ होती हैं (अभी " + n + " हैं)।"] : [];
      var gM = analyzeRhymeGroup135(lines, n >= 4 ? [0, 1, 3] : [0, 1], "", { isUrdu: false });
      issM = issM.concat(gM.issues);
      if (n === 4 && linesRhyme135(lines[0], lines[2], { isUrdu: false })) issM.push("मुक्तक सुझाव: तीसरी पंक्ति अतुकांत (AABA) रखने पर मुक्तक अधिक प्रभावी होता है।");
      return { scheme: "मुक्तक विधान (AABA — पंक्ति 1, 2 व 4 समतुकांत)", radeef: gM.radeef ? ("‘" + gM.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: gM.qafiyas, issues: issM, isChecked: true, isOptional: false };
    }
    if (vidhaType === "क़ता") {
      var issQ = n !== 4 ? ["क़ता में ठीक 4 मिसरे (2 शेर) होते हैं।"] : [];
      var gQ = analyzeRhymeGroup135(lines, n >= 4 ? [1, 3] : [0, 1], "", { isUrdu: true });
      return { scheme: "क़ता विधान (ABCB — पंक्ति 2 व 4 समतुकांत)", radeef: gQ.radeef ? ("‘" + gQ.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: gQ.qafiyas, issues: issQ.concat(gQ.issues), isChecked: true, isOptional: false };
    }
    if (n === 2) {
      var g2 = analyzeRhymeGroup135(lines, [0, 1], "", { isUrdu: false });
      return { scheme: "युग्म / शेर तुकांत (पंक्ति 1 व 2)", radeef: g2.radeef ? ("‘" + g2.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: g2.qafiyas, issues: g2.issues, isChecked: true, isOptional: false };
    }
    if (n === 4) {
      var r01 = linesRhyme135(lines[0], lines[1], { isUrdu: false }), r02 = linesRhyme135(lines[0], lines[2], { isUrdu: false }), r03 = linesRhyme135(lines[0], lines[3], { isUrdu: false }), r23 = linesRhyme135(lines[2], lines[3], { isUrdu: false }), r13 = linesRhyme135(lines[1], lines[3], { isUrdu: false });
      if (r01 && r02 && r03) { var ga = analyzeRhymeGroup135(lines, [0, 1, 2, 3], "", { isUrdu: false }); return { scheme: "चतुष्पदी समतुकांत (AAAA)", radeef: ga.radeef ? ("‘" + ga.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: ga.qafiyas, issues: ga.issues, isChecked: true, isOptional: false }; }
      if (r01 && r03 && !r02) { var gm = analyzeRhymeGroup135(lines, [0, 1, 3], "", { isUrdu: false }); return { scheme: "मुक्तक तुकांत (AABA — पंक्ति 1, 2 व 4 समतुकांत)", radeef: gm.radeef ? ("‘" + gm.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: gm.qafiyas, issues: gm.issues, isChecked: true, isOptional: false }; }
      if (r01 && r23) { var gp1 = analyzeRhymeGroup135(lines, [0, 1], "युग्म 1", { isUrdu: false }), gp2 = analyzeRhymeGroup135(lines, [2, 3], "युग्म 2", { isUrdu: false }); return { scheme: "युग्म समतुकांत (AABB — 1-2 व 3-4)", radeef: gp1.radeef || "युग्म समतुकांत", qafiyas: gp1.qafiyas.concat(gp2.qafiyas), issues: gp1.issues.concat(gp2.issues), isChecked: true, isOptional: false }; }
      if (r02 && r13) { var gb1 = analyzeRhymeGroup135(lines, [0, 2], "दल 1-3", { isUrdu: false }), gb2 = analyzeRhymeGroup135(lines, [1, 3], "दल 2-4", { isUrdu: false }); return { scheme: "एकांतर तुकांत (ABAB — 1-3 व 2-4)", radeef: gb2.radeef || "एकांतर समतुकांत", qafiyas: gb1.qafiyas.concat(gb2.qafiyas), issues: gb1.issues.concat(gb2.issues), isChecked: true, isOptional: false }; }
      if (r13 && !r01) { var gq = analyzeRhymeGroup135(lines, [1, 3], "", { isUrdu: false }); return { scheme: "सम-चरण तुकांत (ABCB — पंक्ति 2 व 4)", radeef: gq.radeef ? ("‘" + gq.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: gq.qafiyas, issues: gq.issues, isChecked: true, isOptional: false }; }
      if (r01 && !r02 && !r23) {
        // Attempted 4-line AABA Muktak where line 4 broke the Qafiya established by lines 1 & 2 (e.g. मिले / खिले / सवेरा / ढले)!
        var gmErr = analyzeRhymeGroup135(lines, [0, 1, 3], "", { isUrdu: false });
        return { scheme: "मुक्तक तुकांत (AABA — पंक्ति 1, 2 व 4 समतुकांत)", radeef: gmErr.radeef ? ("‘" + gmErr.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: gmErr.qafiyas, issues: gmErr.issues, isChecked: true, isOptional: false };
      }
    }
    if (n >= 6 && n % 2 === 0) {
      var gIdxs = [0, 1];
      for (var gi = 3; gi < n; gi += 2) gIdxs.push(gi);
      var gg = analyzeRhymeGroup135(lines, gIdxs, "");
      if (gg.issues.length === 0 && !linesRhyme135(lines[0], lines[2])) {
        return { scheme: "ग़ज़ल / गीतिका विधान (मतला 1-2 + प्रत्येक सम पंक्ति)", radeef: gg.radeef ? ("‘" + gg.radeef + "’") : "ग़ैर-मुरद्दफ़", qafiyas: gg.qafiyas, issues: [], isChecked: true, isOptional: false };
      }
    }
    var pairAllOk = (n % 2 === 0), pQ = [];
    for (var pi = 0; pi + 1 < n; pi += 2) {
      var gp = analyzeRhymeGroup135(lines, [pi, pi + 1], "");
      if (gp.issues.length > 0) pairAllOk = false;
      pQ = pQ.concat(gp.qafiyas);
    }
    if (pairAllOk && n >= 4) return { scheme: "युग्म समतुकांत (AABB • प्रत्येक दो पंक्तियाँ समतुकांत)", radeef: "युग्म समतुकांत", qafiyas: pQ.slice(0, 8), issues: [], isChecked: true, isOptional: false };
    if (n >= 4 && n % 2 === 0) {
      var evIdxs = [];
      for (var ei = 1; ei < n; ei += 2) evIdxs.push(ei);
      var eg = analyzeRhymeGroup135(lines, evIdxs, "");
      if (eg.issues.length === 0) return { scheme: "सम-पंक्ति समतुकांत (2, 4, 6…)", radeef: eg.radeef ? ("‘" + eg.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: eg.qafiyas.slice(0, 8), issues: [], isChecked: true, isOptional: false };
    }
    return { scheme: "मुक्त / विविध तुकांत क्रम", radeef: "वैकल्पिक", qafiyas: [], issues: [], isChecked: true, isOptional: true };
  }

  /* ---------------- 13. CANDIDATE 4: MAAPNI-YUKT MATRIK & URDU BAHAR (FULL + SPLIT-HALF!) ---------------- */
  function evalMaapniOrUrdu135(la, intent) {
    var lines = la.map(function(x) { return x.line; });
    var isUrduForced = (intent.family === "urdu_bahar");
    var isMaapniForced = (intent.family === "matrik_maapni");
    var isGeetikaVidha = (intent.family === "vidha_geetika");
    var onlyId = (intent.targetId && intent.targetId.indexOf("v_") !== 0) ? intent.targetId : "";

    var evalTargetItems = la, isSplitView = false;
    var hit = findBestMaapni135(la, { onlyId: onlyId, allowSoft: false, allowAllGuru: isUrduForced, allowUrduVasl: isUrduForced, preferPron: isUrduForced, isUrdu: isUrduForced, minRatio: 1.0 })
      || findBestMaapni135(la, { onlyId: onlyId, allowSoft: true, maxSoft: isUrduForced ? 3 : 1, allowAllGuru: isUrduForced, allowUrduVasl: isUrduForced, preferPron: isUrduForced, isUrdu: isUrduForced, minRatio: 1.0 });

    // Check split-2 view (e.g. हरिगीतिका written as 16, 12, 16, 12 or गीतिका written as 14, 12, 14, 12!)
    if (!hit && la.length >= 4 && la.length % 2 === 0 && !isUrduForced) {
      var mergedItems = [];
      for (var p = 0; p < la.length; p += 2) {
        mergedItems.push(measureLineV135(la[p].line + ", " + la[p + 1].line));
      }
      var sHit = findBestMaapni135(mergedItems, { onlyId: onlyId, allowSoft: true, maxSoft: 1, allowAllGuru: false, isUrdu: false, minRatio: 1.0 });
      if (sHit && (sHit.meter.isCore17 || sHit.meter.isAdminCustom)) {
        hit = sHit;
        evalTargetItems = mergedItems;
        isSplitView = true;
      }
    }

    // Dominant match (>=65% lines exact maapni, or forced)
    if (!hit && (isUrduForced || isMaapniForced || isGeetikaVidha || la.length >= 3 || !!onlyId)) {
      hit = findBestMaapni135(la, { onlyId: onlyId, allowSoft: true, maxSoft: isUrduForced ? 3 : 1, allowAllGuru: isUrduForced || !!onlyId, allowUrduVasl: isUrduForced, preferPron: isUrduForced, isUrdu: isUrduForced, minRatio: onlyId ? 0.0 : (isUrduForced || isMaapniForced || isGeetikaVidha ? 0.50 : 0.65) });
    }
    // [v26.05] STRICT TARGET LOCK: If user explicitly selected a target meter in dropdown (`onlyId`), NEVER drop to another chhand!
    if (!hit && onlyId) {
      var allMForce = Array.isArray(window.KC_UNIVERSAL_MAAPNI_METERS) ? window.KC_UNIVERSAL_MAAPNI_METERS : [];
      var fMeter = allMForce.find(function(x) { return x && x.id === onlyId; });
      if (fMeter) {
        hit = { meter: fMeter, okCnt: 0, ratio: 0, totalCost: 9999, totalDrops: 0, paths: la.map(function() { return null; }), scoreKey: 0 };
      }
    }
    if (!hit) return null;

    var m = hit.meter;
    var tuk = checkVidhaRhyme135(isSplitView ? evalTargetItems.map(function(x) { return x.line; }) : lines, intent.vidhaHint || "");
    var isGhazalRhyme = (lines.length >= 6 && lines.length % 2 === 0 && tuk.scheme.indexOf("ग़ज़ल") === 0);
    var isUrduSys = isUrduForced || (!intent.nonUrduGenre && !isGeetikaVidha && !isMaapniForced && isGhazalRhyme && m.id.indexOf("ub_") === 0);

    var maapniIssues = [];
    evalTargetItems.forEach(function(item, idx) {
      if (hit.paths[idx]) {
        if (!isSplitView) { item.matchedPath = hit.paths[idx]; item.matchedGroups = m.groups; }
      } else {
        var actualM = isUrduSys ? item.pronMatra : item.orthoMatra;
        var df = actualM - m.matra;
        maapniIssues.push(
          (isSplitView ? ("चरण " + (idx + 1)) : ("पंक्ति " + (idx + 1))) + " (‘" + actualM + " मात्रा’) मापनी ‘" + m.display + "’ (" + m.matra + " मात्रा) पर नहीं बैठी — " +
          (df > 0 ? (df + " मात्रा अधिक है; अतिरिक्त शब्द घटाएँ या दीर्घ स्वर पर ' लगाएँ।")
            : (df < 0 ? (Math.abs(df) + " मात्रा कम है; सार्थक शब्द जोड़ें।")
              : ("कुल मात्रा समान है पर लघु-गुरु का स्थान बदला हुआ है।")))
        );
      }
    });

    var detVidha = intent.vidhaHint || "";
    if (!detVidha) {
      if (isUrduSys && lines.length === 4 && tuk.scheme.indexOf("ABCB") !== -1) detVidha = "क़ता";
      else if (isUrduSys && (isGhazalRhyme || lines.length >= 4)) detVidha = "ग़ज़ल";
      else if (lines.length === 4 && tuk.scheme.indexOf("AABA") !== -1) detVidha = "मुक्तक";
      else if (isGhazalRhyme) detVidha = "गीतिका (विधा) / ग़ज़ल";
      else detVidha = "छंदबद्ध पद्य (" + m.hindiName.split(" (")[0] + ")";
    }

    var evScore = Math.round(915 + hit.ratio * 75 - hit.totalDrops * 14 - (isSplitView ? 5 : 0) + (hit.ratio === 1 && hit.totalDrops === 0 ? 10 : 0));

    return {
      evidenceScore: evScore,
      evidenceNote: "मापनी/बह्र डी.पी. सत्यापन: " + hit.okCnt + "/" + evalTargetItems.length + " " + (isSplitView ? "चरण" : "पंक्तियाँ") + " ‘" + m.display + "’ पर सटीक (मात्रा-पतन: " + hit.totalDrops + ")।",
      prosodySystem: isUrduSys ? "urdu_bahar" : "matrik_maapni",
      prosodySystemBadge: isUrduSys
        ? "🕌 प्रणाली 4: उर्दू काव्यशास्त्र (इल्म-ए-अरूज़ / बह्र) — उच्चारण (तलफ़्फ़ुज़) आधारित तक़्तीअ"
        : "🎯 प्रणाली 3: मापनी-युक्त मात्रिक / वाचिक व्यवस्था — मात्रा-संख्या + मापनी (1+1→2 संयोग)",
      isVarnikPure: false, isExactVerified: (maapniIssues.length === 0 && tuk.issues.length === 0), isDominantMatch: hit.ratio >= 0.6,
      detectedChhand: (isUrduSys ? m.urduName : m.hindiName) + (isSplitView ? " — विभाजित अर्धाली रूप" : "") + (maapniIssues.length ? (" (" + hit.okCnt + "/" + evalTargetItems.length + " सटीक)") : ""),
      detectedUrduBahar: isUrduSys ? m.hindiName : m.urduName,
      chhandModeLabel: isUrduSys ? "उर्दू बह्र (अरकान एवं वज़्न सत्यापित)" : "मापनी-युक्त मात्रिक छंद (सत्यापित)",
      maapniFormula: m.display + "  •  " + m.arkan,
      chhandNote: m.rule || "मापनी-युक्त व्यवस्था में प्रत्येक पंक्ति निश्चित वाचिक भार व मापनी पर सटीक बैठती है।",
      detectedVidha: detVidha, tukant: tuk, varnikIssues: [], matrikIssues: [], maapniIssues: maapniIssues, vidhaIssues: []
    };
  }

  /* ---------------- 14. CANDIDATE 5: FINE-GRAINED MAAPNI-MUKT SAM MATRIK (FULL + SPLIT-2!) ---------------- */
  function evalMaapniMuktSam135(la, intent) {
    var n = la.length;
    if (n < 1 || (intent.family !== "matrik_mukt" && n < 2)) return null;
    var ms = la.map(function(x) { return x.orthoMatra; });
    var vcs = la.map(function(x) { return x.varnaCount; });
    var lines = la.map(function(x) { return x.line; });
    var forced = (intent.family === "matrik_mukt");

    var TARGET_TO_M = {
      m_ahir: 11, m_tomar: 12, m_hakali: 14, m_manav: 14, m_chaupai_hindi: 15, m_chaupai: 16, m_arill: 16, m_paddhari: 16, m_padpadakulak: 16, m_shringar: 16,
      m_radhika: 22, m_kundal_udiyana: 22, m_raas: 22, m_nishchal: 23, m_rola: 24, m_roopmala: 24,
      m_muktamani: 25, m_gaganangana: 25, m_vishnupad: 26, m_shankar: 26, m_sarsi: 27, m_sargitika: 27, m_saar: 28,
      m_tatank: 30, m_kukubh_lavani: 30, m_chaupaiya: 30, m_veer_aalha: 31, m_tribhangi: 32
    };

    var domM = modalVal135(ms);
    var fullExact = ms.filter(function(m) { return m === domM; }).length / n;
    var fullNear = ms.filter(function(m) { return Math.abs(m - domM) <= 1; }).length / n;
    var mMadFull = madAround135(ms, domM), vMadFull = madAround135(vcs, modalVal135(vcs));

    var isSplit2Matrik = false, splitCat = null, evalItems = la, roleMap = {};
    if (fullExact < 0.70 && n >= 4 && n % 2 === 0) {
      var oMs = ms.filter(function(_, k) { return k % 2 === 0; });
      var eMs = ms.filter(function(_, k) { return k % 2 === 1; });
      var oM = modalVal135(oMs), eM = modalVal135(eMs);
      var altHit = SPLIT_MATRIK_CATALOG_135.find(function(c) {
        if (forced && intent.targetId && c.id === intent.targetId) return (c.y1 === oM && c.y2 === eM);
        return c.y1 === oM && c.y2 === eM && c.id !== "m_doha" && c.id !== "m_barvai" && c.id !== "m_ullala" && c.id !== "m_dohi";
      });
      if (altHit) {
        var oEx = oMs.filter(function(x) { return x === oM; }).length / oMs.length;
        var eEx = eMs.filter(function(x) { return x === eM; }).length / eMs.length;
        var mAltMad = (madAround135(oMs, oM) + madAround135(eMs, eM)) / 2;
        var vAltMad = (madAround135(vcs.filter(function(_, k) { return k % 2 === 0; }), modalVal135(vcs.filter(function(_, k) { return k % 2 === 0; }))) + madAround135(vcs.filter(function(_, k) { return k % 2 === 1; }), modalVal135(vcs.filter(function(_, k) { return k % 2 === 1; })))) / 2;
        if (forced || (oEx >= 0.75 && eEx >= 0.75 && mAltMad <= vAltMad + 0.1)) {
          isSplit2Matrik = true;
          splitCat = altHit;
          evalItems = [];
          for (var p = 0; p < n; p += 2) {
            evalItems.push(measureLineV135(la[p].line + ", " + la[p + 1].line));
            roleMap[p] = "🔹 चरण " + ((p / 2) + 1) + " • प्रथम अर्धाली (" + oM + " मा.)";
            roleMap[p + 1] = "🔹 चरण " + ((p / 2) + 1) + " • द्वितीय अर्धाली (" + eM + " मा.)";
          }
          domM = altHit.total;
        }
      }
    }

    var customRules = Array.isArray(window.KC_CUSTOM_MUKT_RULES) ? window.KC_CUSTOM_MUKT_RULES : [];
    var custHit = customRules.find(function(r) {
      if (!r) return false;
      var rTag = String((r.id || "") + " " + (r.name || "") + " " + (r.subType || ""));
      if (!forced && /m_kundaliya|m_chhappay|m_kundalini|m_doha|m_soratha|m_barvai|m_ullala|m_dohi|कुण्डलिया|कुंडलिया|छप्पय|कुण्डलिनी|दोहा|सोरठा|बरवै|उल्लाला|विषम|अर्द्धसम|अर्धसम/i.test(rTag)) return false;
      return (r.id === intent.targetId || (!forced && r.matra === domM && fullExact >= 0.70));
    });
    var expM = (forced && TARGET_TO_M[intent.targetId]) ? TARGET_TO_M[intent.targetId] : domM;

    if (!forced && !isSplit2Matrik) {
      if (!(fullExact >= 0.65 || (fullExact >= 0.50 && fullNear >= 0.85))) return null;
      if (!MATRA_NAME_MAP_135[expM] && !custHit) return null;
      if (mMadFull > 0.85 && vMadFull < mMadFull) return null;
    }

    var chName = "", formula = "", note = "";
    var matrikIssues = [];
    var countEnd = function(suf) { return evalItems.filter(function(x) { return x.rawSeq.slice(-suf.length) === suf; }).length; };
    var countStrictYati = function(y) { return evalItems.filter(function(x) { return x.hasStrictYatiAtMatra(y); }).length; };
    var sumYatiScore = function(y) { return evalItems.reduce(function(acc, x) { return acc + x.yatiScore(y); }, 0); };
    var en = evalItems.length;
    var reqYati = 0, reqEnd = "", isRolaOrPairRhyme = false;

    if (custHit) {
      expM = custHit.matra || domM; chName = custHit.name;
      formula = expM + " मात्रा प्रति चरण" + (custHit.yati ? (" • यति: " + custHit.yati) : "");
      note = custHit.rule || "कस्टम मापनी-मुक्त मात्रिक छंद।";
    } else if (expM === 11) {
      chName = "अहीर / आभीर छंद (मापनी-मुक्त सम मात्रिक • 11 मात्रा)";
      formula = "11 मात्रा प्रति चरण • चरणांत जगण (१ २ १) अनिवार्य";
      note = "सूक्ष्म भेद: 11 मात्रा एवं पदांत जगण (१२१) से यह तोमर (12 मा.) से भिन्न ‘अहीर छंद’ है।";
      reqEnd = "121"; isRolaOrPairRhyme = true;
    } else if (expM === 12) {
      chName = "तोमर छंद (मापनी-मुक्त सम मात्रिक • 12 मात्रा)";
      formula = "12 मात्रा प्रति चरण • चरणांत गुरु-लघु (२ १) अनिवार्य";
      note = "सूक्ष्म भेद: 12 मात्रा एवं चरणांत २ १ होने से यह शुद्ध ‘तोमर छंद’ है।";
      reqEnd = "21"; isRolaOrPairRhyme = true;
    } else if (expM === 14) {
      var cChaukal = evalItems.filter(function(x) { return x.hasYatiAtMatra(4) && x.hasYatiAtMatra(8) && x.hasYatiAtMatra(12); }).length;
      if (intent.targetId === "m_manav" || (intent.targetId !== "m_hakali" && cChaukal < Math.ceil(en * 0.5))) {
        chName = "मानव छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)";
        formula = "14 मात्रा प्रति चरण (8 + 6 यति • मुक्त कल-क्रम)";
        note = "सूक्ष्म भेद: 14 मात्रा में तीन अनिवार्य चौकल (4+4+4+2) न होने पर यह हाकलि से भिन्न ‘मानव छंद’ कहलाता है।";
      } else {
        chName = "हाकलि छंद (मापनी-मुक्त सम मात्रिक • 14 मात्रा)";
        formula = "14 मात्रा प्रति चरण • तीन चौकल + द्विकल (4+4+4+2)";
        note = "सूक्ष्म भेद: 14 मात्रा में 4+4+4+2 चौकल प्रवाह से यह शुद्ध ‘हाकलि छंद’ है।";
      }
      isRolaOrPairRhyme = true;
    } else if (expM === 15) {
      chName = "चौपई / जयकरी छंद (मापनी-मुक्त सम मात्रिक • 15 मात्रा)";
      formula = "15 मात्रा प्रति चरण • चरणांत गुरु-लघु (२ १) अनिवार्य";
      note = "सूक्ष्म भेद: 15 मात्रा प्रति चरण एवं अंत में गुरु-लघु (२ १) होने से यह 16-मात्रा चौपाई से भिन्न ‘चौपई / जयकरी छंद’ है।";
      reqEnd = "21"; isRolaOrPairRhyme = true;
    } else if (expM === 16) {
      var has121 = evalItems.some(function(x) { return x.rawSeq.slice(-3) === "121" || x.rawSeq.slice(-3) === "221"; });
      var c21 = countEnd("21"), c122 = countEnd("122"), c11 = countEnd("11");
      if (intent.targetId === "m_paddhari") {
        chName = "पद्धरि छंद (सम मात्रिक • 16 मात्रा • 4+4+4+4 चौकल)";
        formula = "4 + 4 + 4 + 4 = 16 मात्रा • चरणांत गुरु-लघु (२ १) या जगण (१ २ १)";
        note = "सूक्ष्म भेद: चार चौकल (4×4) की नियमित चाल और चरणांत २१/१२१ से पद्धरि छंद।";
        reqEnd = "21";
      } else if (intent.targetId === "m_shringar" || (intent.targetId !== "m_chaupai" && intent.targetId !== "m_arill" && intent.targetId !== "m_padpadakulak" && c21 >= Math.ceil(en * 0.75))) {
        chName = "श्रृंगार छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)";
        formula = "16 मात्रा प्रति चरण • आदि 3+2, अंत 2+3 • चरणांत गुरु-लघु (२ १) अनिवार्य";
        note = "सूक्ष्म भेद: 16 मात्रा के चरणांत में गुरु-लघु (२ १) होने से यह चौपाई से भिन्न ‘श्रृंगार छंद’ है।";
        reqEnd = "21";
      } else if (intent.targetId === "m_arill" || (intent.targetId !== "m_chaupai" && intent.targetId !== "m_padpadakulak" && !has121 && c122 >= Math.ceil(en * 0.75))) {
        chName = "अरिल्ल छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)";
        formula = "16 मात्रा प्रति चरण • अंत यगण (१२२) या दो लघु (११) • जगण वर्जित";
        note = "सूक्ष्म भेद: 16 मात्रा में पदांत यगण (१२२) व सानुप्रास प्रवाह से यह ‘अरिल्ल छंद’ है।";
      } else if (intent.targetId === "m_padpadakulak" || (intent.targetId !== "m_chaupai" && has121)) {
        chName = "पदपादाकुलक / पादाकुलक छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)";
        formula = "16 मात्रा प्रति चरण (8 + 8 यति • जगण-निषेध से मुक्त)";
        note = "सूक्ष्म भेद: 16 मात्रा के चरणांत में जगण/तगण (१२१/२२१) आने से यह चौपाई से भिन्न ‘पदपादाकुलक’ छंद है।";
      } else {
        chName = "चौपाई छंद (मापनी-मुक्त सम मात्रिक • 16 मात्रा)";
        formula = "16 मात्रा प्रति चरण • अंत में जगण (१२१) व तगण (२२१) वर्जित • अंत २२/११ श्रेष्ठ";
        note = "सूक्ष्म भेद: 16 मात्रा प्रति चरण तथा जगण/तगण रहित चरणांत (२२/११) से शुद्ध ‘चौपाई छंद’ सिद्ध हुआ।";
        evalItems.forEach(function(it, i) {
          var e3 = it.rawSeq.slice(-3);
          if (e3 === "121" || e3 === "221") matrikIssues.push("पंक्ति " + (i + 1) + " के अंत में " + (e3 === "121" ? "जगण (१२१)" : "तगण (२२१)") + " आया है — शुद्ध चौपाई के पदांत में यह वर्जित है।");
        });
      }
      isRolaOrPairRhyme = true;
    } else if (expM === 22) {
      var s13 = sumYatiScore(13), s12 = sumYatiScore(12), s11 = sumYatiScore(11);
      if (intent.targetId === "m_kundal_udiyana" || (!intent.targetId && s12 > s13 && s12 >= s11)) {
        chName = "कुण्डल / उड़ियाना छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)";
        formula = "12 + 10 = 22 मात्रा • अंत गुरु-गुरु (२२) श्रेष्ठ";
        note = "सूक्ष्म भेद: 22 मात्रा में 12+10 यति होने से यह राधिका (13+9) व रास (11+11) से भिन्न ‘कुण्डल छंद’ है।";
        reqYati = 12;
      } else if (intent.targetId === "m_raas" || (!intent.targetId && s11 > s13 && s11 > s12)) {
        chName = "रास छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)";
        formula = "11 + 11 (या 8+8+6) = 22 मात्रा • अंत ११२ / २१ श्रेष्ठ";
        note = "सूक्ष्म भेद: 22 मात्रा में 11+11 यति होने से यह ‘रास छंद’ है।";
        reqYati = 11;
      } else {
        chName = "राधिका छंद (मापनी-मुक्त सम मात्रिक • 22 मात्रा)";
        formula = "13 + 9 = 22 मात्रा • यति पूर्व व पश्चात त्रिकल • अंत २१ या १२";
        note = "सूक्ष्म भेद: 22 मात्रा में 13+9 यति होने से यह ‘राधिका छंद’ है।";
        reqYati = 13;
      }
      isRolaOrPairRhyme = true;
    } else if (expM === 23) {
      // [v26.05] STRICT निश्चल छंद check: 16+7 यति + चरणांत २१ अनिवार्य!
      var y16N = countStrictYati(16), c21N = countEnd("21");
      if (intent.targetId === "m_nishchal" || (y16N >= Math.ceil(en * 0.5) && c21N >= Math.ceil(en * 0.5))) {
        chName = "निश्चल छंद (मापनी-मुक्त सम मात्रिक • 23 मात्रा • 16+7 यति)";
        formula = "16 + 7 = 23 मात्रा • चरणांत गुरु-लघु (२ १) अनिवार्य • AABB समतुकांत";
        note = "सूक्ष्म भेद: 23 मात्रा में 16+7 यति एवं चरणांत गुरु-लघु (२ १) होने पर ही शुद्ध ‘निश्चल छंद’ सिद्ध होता है।";
        reqYati = 16; reqEnd = "21"; isRolaOrPairRhyme = true;
      } else {
        // Honest 23-matra diagnosis when yati is NOT 16+7 or end is NOT 21 (e.g. 11+12 comma yati with १२ end!)
        var commaHint23 = evalItems[0] && evalItems[0].explicitCommaYatiMatras.length ? (evalItems[0].explicitCommaYatiMatras[0] + "+" + (23 - evalItems[0].explicitCommaYatiMatras[0])) : "अनिश्चित";
        chName = "23-मात्रा सम मात्रिक प्रवाह (निश्चल छंद से भिन्न • यति: " + commaHint23 + ")";
        formula = "23 मात्रा प्रति चरण (निश्चल हेतु 16+7 यति व चरणांत २१ अनिवार्य है)";
        note = "सूक्ष्म भेद: आपकी पंक्तियों का मात्रा-भार 23 है, पर यति (" + commaHint23 + ") और चरणांत (‘" + (evalItems[0] ? evalItems[0].rawSeq.slice(-2) : "") + "’) निश्चल छंद (16+7, अंत २१) से मेल नहीं खाते—अतः इसे निश्चल नहीं कहा गया।";
        matrikIssues.push("यति/चरणांत भेद: 23 मात्रा में मानक ‘निश्चल छंद’ हेतु 16+7 पर यति व अंत में गुरु-लघु (२ १) आवश्यक है; यदि आप 24 मात्रा का रोला/दोहा/वाचिक चंचला लिखना चाहते हैं तो प्रत्येक चरण में 1 मात्रा बढ़ाएँ।");
        isRolaOrPairRhyme = true;
      }
    } else if (expM === 24) {
      var s14 = sumYatiScore(14), s11r = sumYatiScore(11), s12d = sumYatiScore(12), c21r = countEnd("21");
      if (intent.targetId === "m_roopmala" || (intent.targetId !== "m_rola" && (s14 > s11r && s14 >= s12d || (countStrictYati(14) >= Math.ceil(en * 0.5) && c21r >= Math.ceil(en * 0.6))))) {
        chName = "रूपमाला / मदन छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)";
        formula = "14 + 10 = 24 मात्रा • आदि व चरणांत गुरु-लघु (२ १) • AABB समतुकांत";
        note = "सूक्ष्म भेद: 24 मात्रा में 14+10 यति एवं अंत २१ होने से यह रोला (11+13) व दोहा (13+11) से भिन्न ‘रूपमाला छंद’ है।";
        reqYati = 14; reqEnd = "21"; isRolaOrPairRhyme = true;
      } else if (!intent.targetId && s12d > s11r && s12d > s14 && evalItems.some(function(x) { return x.hasExplicitYatiAtMatra(12); })) {
        chName = "दिगपाल / 12+12 सम मात्रिक छंद (24 मात्रा • 12+12 यति)";
        formula = "12 + 12 = 24 मात्रा • सम अर्धाली यति (12+12) • AABB समतुकांत";
        note = "सूक्ष्म भेद: 24 मात्रा में स्पष्ट 12+12 यति होने से यह रोला (11+13), दोहा (13+11) व रूपमाला (14+10) से पृथक ‘दिगपाल / 12+12 मात्रिक’ श्रेणी में है।";
        reqYati = 12; isRolaOrPairRhyme = true;
      } else if (!forced && en < 4 && countStrictYati(11) < en) {
        chName = "24-मात्रा द्विपद / मुक्त लय (रोला हेतु 4 चरण व 11+13 यति अपेक्षित)";
        formula = "24 मात्रा प्रति पंक्ति (पूर्ण रोला छंद हेतु 4 चरण व 11+13 यति अनिवार्य)";
        note = "सूक्ष्म भेद: केवल 2 पंक्तियों और 11+13 यति के अभाव में यह पूर्ण रोला (4 चरण) या कुण्डलिया (6 चरण) नहीं है।";
        reqYati = 0; isRolaOrPairRhyme = true;
      } else {
        chName = "रोला छंद (मापनी-मुक्त सम मात्रिक • 24 मात्रा)";
        formula = "11 + 13 = 24 मात्रा • यति पूर्व २१/१२२ • अंत २२/११ श्रेष्ठ • AABB (2-2 चरण समतुकांत)";
        note = "सूक्ष्म भेद: 24 मात्रा में 11+13 यति तथा 2-2 चरणों में समतुकांत (AABB) होने से यह दोहा (13+11) व रूपमाला (14+10) से भिन्न शुद्ध ‘रोला छंद’ है।";
        reqYati = 11; isRolaOrPairRhyme = true;
      }
    } else if (expM === 25) {
      var s16g = sumYatiScore(16), s13m = sumYatiScore(13);
      if (intent.targetId === "m_gaganangana" || (intent.targetId !== "m_muktamani" && s16g > s13m)) {
        chName = "गगनांगना छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)";
        formula = "16 + 9 = 25 मात्रा • चरणांत रगण (२ १ २) अनिवार्य • AABB समतुकांत";
        note = "सूक्ष्म भेद: 25 मात्रा में 16+9 यति व चरणांत २१२ से ‘गगनांगना छंद’ (मुक्तामणि 13+12 से भिन्न)।";
        reqYati = 16; reqEnd = "212"; isRolaOrPairRhyme = true;
      } else {
        chName = "मुक्तामणि छंद (मापनी-मुक्त सम मात्रिक • 25 मात्रा)";
        formula = "13 + 12 = 25 मात्रा • चरणांत गुरु-गुरु (२ २) अनिवार्य • AABB समतुकांत";
        note = "सूक्ष्म भेद: 25 मात्रा में 13+12 यति व अंत २२ से ‘मुक्तामणि छंद’।";
        reqYati = 13; reqEnd = "22"; isRolaOrPairRhyme = true;
      }
    } else if (expM === 26) {
      var c21s = countEnd("21"), s14g = sumYatiScore(14), s16v = sumYatiScore(16);
      if (!intent.targetId && ((isSplit2Matrik && splitCat && splitCat.y1 === 14 && splitCat.y2 === 12) || (s14g > s16v && evalItems.some(function(x) { return x.hasExplicitYatiAtMatra(14); })))) {
        chName = "गीतिका छंद (14 + 12 = 26 मात्रा • अंत लघु-गुरु १२)";
        formula = "14 + 12 = 26 मात्रा • चरणांत लघु-गुरु (१ २) • AABB समतुकांत";
        note = "सूक्ष्म भेद: 26 मात्रा में 14+12 यति होने से यह विष्णुपद/शंकर (16+10) से भिन्न ‘गीतिका’ की यति-संरचना है (पूर्ण शुद्धता हेतु २१२२×3+२१२ मापनी साधें)।";
        reqYati = 14; reqEnd = "12"; isRolaOrPairRhyme = true;
      } else if (intent.targetId === "m_shankar" || (intent.targetId !== "m_vishnupad" && c21s >= Math.ceil(en * 0.6))) {
        chName = "शंकर छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)";
        formula = "16 + 10 = 26 मात्रा • चरणांत गुरु-लघु (२ १) अनिवार्य • AABB समतुकांत";
        note = "सूक्ष्म भेद: 26 मात्रा (16+10 यति) के अंत में गुरु-लघु (२ १) होने से यह विष्णुपद (अंत गुरु २) व गीतिका (14+12 मापनी-युक्त) से भिन्न ‘शंकर छंद’ है।";
        reqYati = 16; reqEnd = "21"; isRolaOrPairRhyme = true;
      } else {
        chName = "विष्णुपद छंद (मापनी-मुक्त सम मात्रिक • 26 मात्रा)";
        formula = "16 + 10 = 26 मात्रा • चरणांत गुरु (२) अनिवार्य (११२ श्रेष्ठ) • AABB समतुकांत";
        note = "सूक्ष्म भेद: 26 मात्रा (16+10 यति) के अंत में गुरु (२) होने से यह शंकर (अंत २१) व गीतिका (14+12) से भिन्न ‘विष्णुपद छंद’ है।";
        reqYati = 16; reqEnd = "2"; isRolaOrPairRhyme = true;
      }
    } else if (expM === 27) {
      chName = "सरसी / कबीर / सुमंदर छंद (मापनी-मुक्त सम मात्रिक • 27 मात्रा)";
      formula = "16 + 11 = 27 मात्रा • चरणांत गुरु-लघु (२ १) अनिवार्य • AABB समतुकांत";
      note = "सूक्ष्म भेद: 16+11 = 27 मात्रा (चौपाई + दोहा सम चरण) व अंत २१ से शुद्ध ‘सरसी छंद’।";
      reqYati = 16; reqEnd = "21"; isRolaOrPairRhyme = true;
    } else if (expM === 28) {
      chName = "सार / ललितपद छंद (मापनी-मुक्त सम मात्रिक • 28 मात्रा)";
      formula = "16 + 12 = 28 मात्रा • चरणांत दो गुरु (२ २) अनिवार्य • AABB समतुकांत";
      note = "सूक्ष्म भेद: 16+12 = 28 मात्रा में चरणांत दो गुरु (२२) होने से यह हरिगीतिका (अंत १२) व उल्लाला (15+13) से भिन्न ‘सार छंद’ है।";
      reqYati = 16; reqEnd = "22"; isRolaOrPairRhyme = true;
    } else if (expM === 30) {
      var c222 = countEnd("222"), c22k = countEnd("22");
      if (intent.targetId === "m_chaupaiya") {
        chName = "चौपैया छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा • 10+8+12 यति)";
        formula = "10 + 8 + 12 = 30 मात्रा • चरणांत गुरु (२) अनिवार्य";
        note = "सूक्ष्म भेद: 10+8+12 यति व चरणांत गुरु (२) होने से यह लावणी/ताटंक (16+14) से भिन्न ‘चौपैया छंद’ है।";
        reqYati = 10; reqEnd = "2";
      } else if (intent.targetId === "m_tatank" || (intent.targetId !== "m_kukubh_lavani" && c222 >= Math.ceil(en * 0.6))) {
        chName = "ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा • 16+14 यति)";
        formula = "16 + 14 = 30 मात्रा • चरणांत तीन गुरु / मगण (२ २ २) अनिवार्य";
        note = "सूक्ष्म भेद: 16+14 (30 मात्रा) के चरणांत में तीन गुरु (२२२) होने से यह शुद्ध ‘ताटंक छंद’ है।";
        reqYati = 16; reqEnd = "222";
      } else if (c22k >= Math.ceil(en * 0.6)) {
        chName = "कुकुभ छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा • 16+14 यति)";
        formula = "16 + 14 = 30 मात्रा • चरणांत दो गुरु (२ २) अनिवार्य";
        note = "सूक्ष्म भेद: 16+14 (30 मात्रा) के चरणांत में दो गुरु (२२) होने से यह ‘कुकुभ छंद’ है।";
        reqYati = 16; reqEnd = "22";
      } else {
        chName = "लावणी छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा • 16+14 यति)";
        formula = "16 + 14 = 30 मात्रा • मापनी-मुक्त लय • AABB समतुकांत";
        note = "सूक्ष्म भेद: 16+14 (30 मात्रा) का मापनी-मुक्त ‘लावणी छंद’।";
        reqYati = 16;
      }
      isRolaOrPairRhyme = true;
    } else if (expM === 31) {
      chName = "वीर / आल्हा छंद (मापनी-मुक्त सम मात्रिक • 31 मात्रा • 16+15 यति)";
      formula = "16 + 15 = 31 मात्रा • चरणांत गुरु-लघु (२ १) अनिवार्य • AABB समतुकांत";
      note = "सूक्ष्म भेद: 16+15 = 31 मात्रा एवं चरणांत २ १ होने से यह वीर रस का प्रसिद्ध ‘वीर / आल्हा छंद’ है।";
      reqYati = 16; reqEnd = "21"; isRolaOrPairRhyme = true;
    } else if (expM === 32) {
      var s10 = sumYatiScore(10), s16c = sumYatiScore(16);
      if (intent.targetId === "m_tribhangi" || (!intent.targetId && s10 > s16c)) {
        chName = "त्रिभंगी छंद (मापनी-मुक्त सम मात्रिक • 32 मात्रा)";
        formula = "10, 8, 8, 6 = 32 मात्रा • अंत गुरु (२), जगण वर्जित";
        note = "सूक्ष्म भेद: 32 मात्रा में 10+8+8+6 यति व अंत गुरु से ‘त्रिभंगी छंद’।";
        reqYati = 10; reqEnd = "2";
      } else {
        chName = "राधेश्यामी / मत्तसवैया / चौपाई युग्म (मापनी-मुक्त • 32 मात्रा)";
        formula = "16 + 16 = 32 मात्रा (द्वि-चौपाई / पदपादाकुलक युग्म)";
        note = "सूक्ष्म भेद: 16+16 यति वाला 32 मात्रा का सम मात्रिक छंद।";
        reqYati = 16;
      }
      isRolaOrPairRhyme = true;
    } else {
      chName = MATRA_NAME_MAP_135[expM] || (expM + "-मात्रा सम मात्रिक छंद");
      formula = expM + " मात्रा प्रति चरण (मापनी-मुक्त सम मात्रिक)";
      note = "मापनी-मुक्त सम मात्रिक छंद—प्रत्येक चरण में " + expM + " मात्राएँ व सहज यति।";
      isRolaOrPairRhyme = true;
    }

    if (isSplit2Matrik && splitCat) {
      la.forEach(function(it, i) {
        var expHalf = (i % 2 === 0 ? splitCat.y1 : splitCat.y2);
        var df = it.orthoMatra - expHalf;
        if (df !== 0) matrikIssues.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि अर्धाली हेतु " + expHalf + " अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
      });
    } else {
      evalItems.forEach(function(it, i) {
        var df = it.orthoMatra - expM;
        if (df !== 0) {
          matrikIssues.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + expM + " मात्राएँ अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
        } else if (reqYati > 0 && !it.hasStrictYatiAtMatra(reqYati)) {
          matrikIssues.push("पंक्ति " + (i + 1) + " में " + reqYati + " मात्रा पर स्पष्ट यति (" + reqYati + "+" + (expM - reqYati) + ") भंग हो रही है।");
        }
      });
    }
    // Check required charanant strictly across all evaluated charans!
    if (reqEnd) {
      evalItems.forEach(function(it, i) {
        if (it.rawSeq.slice(-reqEnd.length) !== reqEnd) {
          matrikIssues.push((isSplit2Matrik ? ("चरण " + (i + 1)) : ("पंक्ति " + (i + 1))) + " का चरणांत ‘" + it.rawSeq.slice(-reqEnd.length) + "’ है जबकि इस छंद में ‘" + reqEnd + "’ अनिवार्य है।");
        }
      });
    }

    var rhymeLines = isSplit2Matrik ? evalItems.map(function(x) { return x.line; }) : lines;
    var tuk = null;
    var isAuto4LineMuktakShape = (!intent.forced && rhymeLines.length === 4 && linesRhyme135(rhymeLines[0], rhymeLines[1], { isUrdu: false }) && !linesRhyme135(rhymeLines[0], rhymeLines[2], { isUrdu: false }) && !linesRhyme135(rhymeLines[2], rhymeLines[3], { isUrdu: false }));
    if (isRolaOrPairRhyme && !intent.vidhaHint && !isAuto4LineMuktakShape && rhymeLines.length >= 4 && rhymeLines.length % 2 === 0) {
      var idxsPair = rhymeLines.map(function(_, idxR) { return idxR; });
      var rp = analyzeRolaPairRhyme135(rhymeLines, idxsPair, "");
      tuk = { scheme: rp.scheme, radeef: rp.radeef ? ("‘" + rp.radeef + "’") : "द्वि-द्वि चरण समतुकांत", qafiyas: rp.qafiyas, issues: rp.issues, isChecked: true, isOptional: false };
    } else {
      tuk = checkVidhaRhyme135(rhymeLines, intent.vidhaHint || (isAuto4LineMuktakShape ? "मुक्तक" : ""));
    }
    var detVidha = intent.vidhaHint || ((rhymeLines.length === 4 && tuk.scheme.indexOf("AABA") !== -1) ? "मुक्तक" : ("छंदबद्ध पद्य (" + chName.split(" (")[0] + ")"));
    var exactR = isSplit2Matrik ? 1.0 : fullExact;
    var yatiBonus = (reqYati > 0 && countStrictYati(reqYati) === en) ? 20 : 0;
    var endBonus = (reqEnd && countEnd(reqEnd) === en) ? 15 : 0;
    var evScore = Math.round(855 + exactR * 65 + yatiBonus + endBonus - (matrikIssues.length * 16));

    return {
      evidenceScore: evScore,
      evidenceNote: "मात्रा स्थिरता (" + Math.round(exactR * 100) + "% सटीक • " + expM + " मा.)" + (reqYati ? (" + यति (" + reqYati + "+" + (expM - reqYati) + ")") : "") + (reqEnd ? (" + चरणांत (" + reqEnd + ")") : "") + " सूक्ष्म परीक्षण द्वारा प्रमाणित।",
      prosodySystem: "matrik_mukt",
      prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त मात्रिक व्यवस्था — मात्रा-संख्या, यति एवं चरणांत (लघु-गुरु क्रम का बंधन नहीं)",
      isVarnikPure: false, isExactVerified: (matrikIssues.length === 0 && tuk.issues.length === 0), isDominantMatch: true,
      detectedChhand: chName + (isSplit2Matrik ? " — विभाजित अर्धाली रूप" : "") + (!isSplit2Matrik && fullExact < 1 ? (" (" + ms.filter(function(m) { return m === expM; }).length + "/" + n + " पंक्तियाँ सटीक)") : ""),
      detectedUrduBahar: "", chhandModeLabel: "मापनी-मुक्त सम मात्रिक छंद", maapniFormula: formula, chhandNote: note,
      detectedVidha: detVidha, tukant: tuk, roleMap: roleMap, varnikIssues: [], matrikIssues: matrikIssues, maapniIssues: [], vidhaIssues: []
    };
  }

  /* ---------------- 15. MASTER SCIENTIFIC ORCHESTRATOR (COMPETITIVE EVIDENCE SCORING!) ---------------- */
  window.analyzeFullPoemOrText = function(rawText, explicitGenre, explicitTarget, metaHints) {
    if (typeof window.syncCustomChhandsIntoEngine === "function" && typeof state !== "undefined" && Array.isArray(state.customChhands)) {
      var curLen = state.customChhands.length;
      if (window._kcLastSyncedLen !== curLen) {
        window.syncCustomChhandsIntoEngine();
        window._kcLastSyncedLen = curLen;
      }
    }
    var pre = preprocessV135(rawText, metaHints);
    var lines = pre.lines;
    var la = lines.map(measureLineV135);
    var intent = resolveIntentV135(explicitGenre, explicitTarget);

    if (!la.length) {
      return {
        lines: [], lineAnalyses: [], stanzas: [], excludedMeta: pre.excluded,
        prosodySystem: "matrik_mukt", prosodySystemBadge: "रचना प्रविष्ट करें", evidenceNote: "",
        isVarnikPure: false, isExactVerified: false, isDominantMatch: false,
        detectedChhand: "रचना उपलब्ध नहीं", detectedUrduBahar: "", chhandModeLabel: "—",
        maapniFormula: "", chhandNote: "", detectedVidha: explicitGenre || "—",
        explicitAuthorGenre: explicitGenre || "",
        tukant: { scheme: "—", radeef: "—", qafiyas: [], issues: [], isChecked: false, isOptional: false },
        diagnostics: { matrik: [], maapni: [], varnik: [], tukant: [], vidha: [], totalIssues: 0 },
        strengths: [], score: 0, gradeLabel: "—", primaryMetricText: "0 पंक्तियाँ"
      };
    }

    if (intent.family === "gadyakavya_vidha") {
      var joinedGk = lines.join(" ");
      var wordArrGk = joinedGk.split(/\s+/).filter(Boolean);
      var imageryMatches = joinedGk.match(/(?:चाँद|चाँदनी|धूप|छांव|छाँव|नदी|सागर|आकाश|नभ|तारे|दीप|अँधेरा|सन्नाटा|सपने|स्मृति|विरह|मिलन|हृदय|आत्मा|मौन|स्पंदन|झरना|मेघ|वर्षा|किरण|पवन|समीर|पुष्प|कमल|क्षितिज|आँसू|वेदना|करुणा|चेतना|अनुभूति|संवेदना|प्रकृति|गोधूलि|संध्या|प्रभात|अरण्य|क्षितिज)/g) || [];
      var avgWordsPerLine = lines.length ? Math.round((wordArrGk.length / lines.length) * 10) / 10 : 0;
      var gkStrengths = [
        "गद्यकाव्य / गद्यगीत विधा सत्यापित: छंद और तुकांत के बंधन से मुक्त रहकर भाव-सघनता, बिंबात्मकता और आंतरिक लय पर आधारित रचना।",
        "रचना विस्तार: " + lines.length + " काव्यात्मक वाक्य/खंड, कुल " + wordArrGk.length + " शब्द (औसत " + avgWordsPerLine + " शब्द प्रति खंड)।"
      ];
      if (imageryMatches.length >= 2) {
        gkStrengths.push("समृद्ध काव्य-बिंब एवं संवेदना: रचना में " + imageryMatches.length + " काव्यात्मक/प्रकृति-बिंब प्रयुक्त हुए हैं।");
      }
      var gkIssues = [];
      if (wordArrGk.length < 18) {
        gkIssues.push("गद्यकाव्य के भाव-विस्तार हेतु कम से कम 2–3 सघन काव्यात्मक अनुच्छेद/वाक्य रखना अधिक प्रभावी होता है।");
      }
      var gkScore = Math.max(78, Math.min(98, 86 + Math.min(8, imageryMatches.length * 2) - gkIssues.length * 6));
      return {
        lines: lines, lineAnalyses: la, stanzas: pre.stanzas, excludedMeta: pre.excluded,
        evidenceScore: 1000,
        prosodySystem: "gadyakavya_vidha",
        prosodySystemBadge: "🖋️ गद्यकाव्य / गद्यगीत विधा — काव्यात्मक गद्य, बिंब-विधान व आंतरिक भाव-लय (आचार्य दण्डी / रायकृष्ण दास परंपरा)",
        evidenceNote: "गद्यकाव्य में बाह्य मात्रा-छंद या उर्दू बहर का बंधन नहीं होता; इसका प्राणतत्त्व रसमयता, बिंबात्मकता, संक्षिप्तता और आंतरिक लय है।",
        isVarnikPure: false, isExactVerified: gkIssues.length === 0, isDominantMatch: true,
        detectedChhand: "गद्यकाव्य / गद्यगीत (छंद-मुक्त काव्यात्मक गद्य)", detectedUrduBahar: "",
        chhandModeLabel: "गद्यकाव्य • आंतरिक लय, बिंब व रसात्मकता प्रधान",
        maapniFormula: "मात्रा/बहर बंधन से मुक्त • भावानुकूल काव्यात्मक वाक्य-विन्यास",
        chhandNote: "आचार्य दण्डी के ‘गद्यकाव्य’ तथा हिंदी में रायकृष्ण दास (‘साधना’, 1916), वियोगी हरि, अज्ञेय व दिनकर की परंपरा के अनुसार गद्य में कविता जैसी चित्रात्मकता व संवेदना।",
        detectedVidha: "गद्यकाव्य (गद्यगीत)",
        explicitAuthorGenre: explicitGenre || "गद्यकाव्य",
        tukant: { scheme: "गद्यकाव्य (तुकांत वैकल्पिक • आंतरिक अनुप्रास/नाद-सौंदर्य श्रेष्ठ)", radeef: "—", qafiyas: [], issues: [], isChecked: false, isOptional: true },
        diagnostics: { matrik: [], maapni: [], varnik: [], tukant: [], vidha: gkIssues, totalIssues: gkIssues.length },
        strengths: gkStrengths,
        score: gkScore,
        gradeLabel: gkScore >= 92 ? "🏆 उत्कृष्ट • सघन संवेदना व काव्यात्मक गद्य-शिल्प" : "✨ समर्थ गद्यकाव्य • बिंब व नाद-सौंदर्य निखारें",
        primaryMetricText: wordArrGk.length + " शब्द • " + lines.length + " भाव-खंड"
      };
    }

    if (intent.family === "prose_gadya") {
      return {
        lines: lines, lineAnalyses: la, stanzas: pre.stanzas, excludedMeta: pre.excluded,
        evidenceScore: 1000,
        prosodySystem: "prose_gadya",
        prosodySystemBadge: "📖 गद्य साहित्य विधा — छंद/बहर मापन से मुक्त",
        evidenceNote: "यह रचना गद्य विधा (‘" + (intent.vidhaHint || explicitGenre) + "’) में वर्गीकृत है, अतः इस पर छंद या उर्दू बहर का बंधन लागू नहीं होता।",
        isVarnikPure: false, isExactVerified: true, isDominantMatch: true,
        detectedChhand: "गद्य रचना (छंद-मुक्त विधा)", detectedUrduBahar: "",
        chhandModeLabel: "गद्य प्रवाह • विचार, कथ्य व भाषा-शिल्प प्रधान",
        maapniFormula: "", chhandNote: "कहानी, लघुकथा, निबंध, आलेख व संस्मरण गद्य विधाएँ हैं; इनमें छंद/बहर की जाँच अपेक्षित नहीं होती।",
        detectedVidha: intent.vidhaHint || explicitGenre || "गद्य विधा",
        explicitAuthorGenre: explicitGenre || "",
        tukant: { scheme: "गद्य विधा (तुकांत आवश्यक नहीं)", radeef: "—", qafiyas: [], issues: [], isChecked: false, isOptional: true },
        diagnostics: { matrik: [], maapni: [], varnik: [], tukant: [], vidha: [], totalIssues: 0 },
        strengths: ["शुद्ध गद्य विधा (‘" + (intent.vidhaHint || explicitGenre) + "’) के रूप में सही वर्गीकरण — छंद/ग़ज़ल का अनावश्यक आरोपण नहीं।"],
        score: 100, gradeLabel: "📖 गद्य विधा • छंद-बंधन से स्वतंत्र", primaryMetricText: la.length + " अनुच्छेद / पंक्तियाँ"
      };
    }

    var out = null;

    // ROUTE A: EXPLICIT AUTHOR GENRE OR GANAKA DROPDOWN TARGET
    if (intent.forced) {
      if (intent.family === "custom_chhand") out = evalCustomChhands135(la, intent);
      else if (intent.family === "varnik_laghu") out = evalLaghuVarnik135(la, intent);
      else if (intent.family === "varnik_mukt") out = evalGhanakshari135(la, intent);
      else if (intent.family === "varnik_vritt") out = evalVarnavritta135(la, intent);
      else if (intent.family === "vidha_geet") {
        out = evalGeet135(la, pre, intent)
          || evalMaapniOrUrdu135(la, Object.assign({}, intent, { family: "auto" }))
          || evalMaapniMuktSam135(la, Object.assign({}, intent, { family: "auto" }));
        if (out && out.detectedVidha.indexOf("गीत") === -1 && out.detectedVidha.indexOf("नवगीत") === -1) out.detectedVidha = intent.vidhaHint || "गीत";
      } else if (intent.family === "urdu_bahar" || intent.family === "matrik_maapni") {
        out = evalMaapniOrUrdu135(la, intent);
      } else if (intent.family === "vidha_geetika") {
        out = evalMaapniOrUrdu135(la, intent) || evalMaapniMuktSam135(la, Object.assign({}, intent, { family: "auto" }));
      } else if (intent.family === "vidha_muktak") {
        var mCands = [
          evalGhanakshari135(la, Object.assign({}, intent, { family: "auto" })),
          evalVarnavritta135(la, Object.assign({}, intent, { family: "auto" })),
          evalMaapniOrUrdu135(la, intent),
          evalMaapniMuktSam135(la, Object.assign({}, intent, { family: "auto" }))
        ].filter(Boolean).sort(function(a, b) { return (b.evidenceScore || 0) - (a.evidenceScore || 0); });
        out = mCands[0] || null;
        if (out) { out.detectedVidha = "मुक्तक"; out.tukant = checkVidhaRhyme135(lines, "मुक्तक"); }
      } else if (intent.family === "matrik_mukt") {
        out = evalVishamOrArddhasam135(la, intent) || evalMaapniMuktSam135(la, intent);
      }
    }

    // ROUTE B: SCIENTIFIC MULTI-CANDIDATE EVIDENCE COMPETITION (NO BLIND GUESSING!)
    if (!out && !(intent.forced && intent.targetId && intent.targetId !== "auto")) {
      var candidates = [
        evalCustomChhands135(la, intent),
        evalLaghuVarnik135(la, intent),
        evalGhanakshari135(la, intent),
        evalVarnavritta135(la, intent),
        evalGeet135(la, pre, intent),
        evalVishamOrArddhasam135(la, intent),
        evalMaapniOrUrdu135(la, intent),
        evalMaapniMuktSam135(la, intent)
      ].filter(Boolean);

      if (candidates.length) {
        candidates.sort(function(a, b) { return (b.evidenceScore || 0) - (a.evidenceScore || 0); });
        out = candidates[0];
      }
    }

    // ROUTE C: HONEST FALLBACK WHEN NO CLASSICAL CHHAND MEETS EVIDENCE THRESHOLD
    if (!out) {
      var tukF = checkVidhaRhyme135(lines, intent.vidhaHint || "");
      var baseM = modalVal135(la.map(function(x) { return x.orthoMatra; }));
      var baseV = modalVal135(la.map(function(x) { return x.varnaCount; }));
      var matF = [];
      if (la.length >= 2) {
        la.forEach(function(it, i) {
          if (Math.abs(it.orthoMatra - baseM) >= 3) matF.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि प्रमुख मात्रा-भार " + baseM + " है।");
        });
      }
      out = {
        evidenceScore: 0,
        evidenceNote: "वर्ण-क्रम [" + la.map(function(x) { return x.varnaCount; }).join(", ") + "] व मात्रा-क्रम [" + la.map(function(x) { return x.orthoMatra; }).join(", ") + "] किसी एक मानक शास्त्रीय छंद की सीमा में नहीं आए।",
        prosodySystem: "matrik_mukt",
        prosodySystemBadge: "📝 स्वतंत्र / मुक्त छंद लय (मानक शास्त्रीय छंद से भिन्न)",
        isVarnikPure: false, isExactVerified: false, isDominantMatch: false,
        detectedChhand: "मुक्त छंद / स्वतंत्र लय (या शिल्प संशोधन अपेक्षित)", detectedUrduBahar: "",
        chhandModeLabel: "स्वतंत्र लय • मानक छंद लक्ष्य चुनकर सुधारें",
        maapniFormula: "मात्रा: " + la.map(function(x) { return x.orthoMatra; }).join(", ") + "  •  वर्ण: " + la.map(function(x) { return x.varnaCount; }).join(", "),
        chhandNote: "शून्य-भ्रम नीति के तहत बिना ठोस प्रमाण के कोई छंद नहीं थोपा जाता। यदि आप किसी विशेष छंद पर जाँच चाहते हैं तो ऊपर लक्ष्य चुनें।",
        detectedVidha: intent.vidhaHint || "कविता / मुक्त रचना",
        tukant: tukF, varnikIssues: [], matrikIssues: matF, maapniIssues: [], vidhaIssues: []
      };
    }

    // Apply winning roleMap onto lineAnalyses cleanly
    if (out.roleMap) {
      Object.keys(out.roleMap).forEach(function(k) {
        var idx = parseInt(k, 10);
        if (la[idx]) la[idx].geetRole = out.roleMap[k];
      });
    }

    var diag = {
      varnik: out.varnikIssues || [],
      matrik: out.matrikIssues || [],
      maapni: out.maapniIssues || [],
      tukant: (out.tukant && out.tukant.issues) || [],
      vidha: out.vidhaIssues || []
    };
    diag.totalIssues = diag.varnik.length + diag.matrik.length + diag.maapni.length + diag.tukant.length + diag.vidha.length;

    var strengths = [];
    if (out.isExactVerified) strengths.push("100% शास्त्रीय अनुशासन: रचना ‘" + out.detectedChhand + "’ के सभी मानकों पर पूर्णतः शुद्ध बैठती है।");
    else if (out.isDominantMatch) strengths.push("प्रमाणित छंद-आधार: रचना ‘" + out.detectedChhand.split(" (")[0] + "’ के शास्त्रीय विधान पर आधारित है।");
    if (out.ghanakshariStructure) strengths.push("शुद्ध घनाक्षरी वर्ण-विधान: आधे अक्षरों को छोड़कर " + out.ghanakshariStructure.charans.length + " चरणों का वर्ण-प्रवाह एवं यति (" + out.ghanakshariStructure.meta.yati + ") सत्यापित है।");
    if (out.geetStructure) strengths.push("सुगठित गीत स्थापत्य: मुखड़ा (" + out.geetStructure.mukhdaCount + " पंक्ति), " + out.geetStructure.antaraCount + " अन्तरे व पूरक टेक-लौटाव सुव्यवस्थित है।");
    if (out.tukant && out.tukant.isChecked && diag.tukant.length === 0) {
      strengths.push(out.tukant.isOptional ? "तुक-विधान: इस विधा/छंद में तुकांत वैकल्पिक है, शिल्प पूर्णतः शुद्ध है।" : ("शुद्ध तुकांत-विधान (" + out.tukant.scheme + "): पदांत व समांत दोषरहित हैं।"));
    }
    if (typeof detectPoemMood === "function" && lines.length) {
      strengths.push("स्पष्ट भाव-संवेदना: रचना में ‘" + detectPoemMood(lines.join("\n"), "") + "’ रस का प्रभावशाली निर्वाह है।");
    }

    var score = out.isExactVerified ? 100 : (out.isDominantMatch ? 92 : 74);
    if (!out.isExactVerified) {
      score -= (diag.varnik.length * 5 + diag.matrik.length * 4 + diag.maapni.length * 5 + diag.tukant.length * 5 + diag.vidha.length * 4);
      score = Math.max(45, Math.min(96, score));
    }
    var gradeLabel = score >= 92 ? "🏆 उत्कृष्ट • शुद्ध शास्त्रीय शिल्प" : (score >= 76 ? "✨ समर्थ शिल्प • सूक्ष्म सुधार संभव" : "📘 अभ्यास योग्य • शिल्प सुधार अपेक्षित");

    var primaryMetricText = out.isVarnikPure
      ? la.slice(0, 8).map(function(x) { return x.varnaCount + " वर्ण"; }).join(" • ") + (la.length > 8 ? " …" : "")
      : (out.prosodySystem === "urdu_bahar"
          ? la.slice(0, 6).map(function(x) { return x.pronMatra + " वज़्न"; }).join(" • ") + (la.length > 6 ? " …" : "")
          : la.slice(0, 8).map(function(x) { return x.orthoMatra + " मा."; }).join(" • ") + (la.length > 8 ? " …" : ""));

    return {
      lines: lines, lineAnalyses: la, stanzas: pre.stanzas, excludedMeta: pre.excluded,
      evidenceScore: Number(out.evidenceScore || 0),
      prosodySystem: out.prosodySystem, prosodySystemBadge: out.prosodySystemBadge,
      evidenceNote: out.evidenceNote || "",
      isVarnikPure: !!out.isVarnikPure, isExactVerified: !!out.isExactVerified, isDominantMatch: !!out.isDominantMatch,
      detectedChhand: out.detectedChhand, detectedUrduBahar: out.detectedUrduBahar || "",
      chhandModeLabel: out.chhandModeLabel, maapniFormula: out.maapniFormula, chhandNote: out.chhandNote,
      detectedVidha: out.detectedVidha, explicitAuthorGenre: explicitGenre || "",
      tukant: out.tukant, geetStructure: out.geetStructure || null, ghanakshariStructure: out.ghanakshariStructure || null,
      diagnostics: diag, strengths: strengths, score: score, gradeLabel: gradeLabel, primaryMetricText: primaryMetricText
    };
  };

  /* ---------------- 16. CLEAN UNIFIED HTML REPORT RENDERER ---------------- */
  window.buildPoemAnalysisHTML = function(rawText, explicitGenre, explicitTarget, metaHints) {
    var res = window.analyzeFullPoemOrText(rawText, explicitGenre, explicitTarget, metaHints);
    var d = res.diagnostics;
    var isVarnik = !!res.isVarnikPure;
    var isUrdu = (res.prosodySystem === "urdu_bahar");

    var excludedBanner = (res.excludedMeta && res.excludedMeta.length)
      ? ("<div style=\"margin-bottom:9px; padding:8px 11px; border-radius:11px; background:var(--gold-soft); border:1px dashed var(--gold); font-size:12px; line-height:1.55;\">" +
          "ℹ️ <strong>गणना से स्वतः पृथक की गई पंक्तियाँ (" + res.excludedMeta.length + "):</strong> " +
          res.excludedMeta.map(function(m) { return "“" + esc(m.line) + "” (" + esc(m.reason) + ")"; }).join(" • ") +
        "</div>")
      : "";

    var systemPill = "<div style=\"margin-bottom:9px; padding:7px 11px; border-radius:11px; background:var(--bg); border:1.5px solid var(--gold); font-size:12px; font-weight:700; color:var(--primary);\">" +
      esc(res.prosodySystemBadge) +
      (res.evidenceNote ? ("<div style=\"margin-top:4px; font-size:11.5px; font-weight:500; color:var(--text-muted);\">🔬 <strong>निर्णय आधार:</strong> " + esc(res.evidenceNote) + "</div>") : "") +
    "</div>";

    var scoreBanner =
      "<div class=\"kc-score-banner\">" +
        "<div style=\"display:flex; align-items:center; gap:11px; min-width:0; flex:1;\">" +
          "<div class=\"kc-score-ring\">" + res.score + "%</div>" +
          "<div style=\"min-width:0;\">" +
            "<div style=\"font-size:11.5px; color:#FCE49C; font-weight:700;\">शिल्प मूल्यांकन स्तर</div>" +
            "<div class=\"font-royal\" style=\"font-size:18px; color:#FFE9A6; line-height:1.25;\">" + esc(res.gradeLabel) + "</div>" +
            "<div style=\"font-size:11.5px; color:rgba(255,249,236,0.9); margin-top:2px;\">" + res.lineAnalyses.length + " काव्य पंक्तियाँ • " + esc(res.primaryMetricText) + " • " + (d.totalIssues ? (d.totalIssues + " सुधार बिंदु") : "शून्य दोष") + "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    var authorGenreTag = res.explicitAuthorGenre
      ? ("<div style=\"margin-top:4px; font-size:11.5px; color:var(--text-muted);\">✍️ रचनाकार द्वारा चयनित विधा: <span class=\"mini-badge\">" + esc(res.explicitAuthorGenre) + "</span></div>")
      : "";

    var idCardHtml =
      "<div class=\"kc-chhand-grid\" style=\"margin-top:4px;\">" +
        "<div class=\"kc-chhand-stat\">" +
          "<div class=\"kc-chhand-stat-lbl\">📐 छंद / बह्र (शिल्प व मापन)</div>" +
          "<strong style=\"font-size:15px; color:var(--primary);\">" + esc(res.detectedChhand) + "</strong>" +
          (res.detectedUrduBahar ? ("<div style=\"margin-top:3px; font-size:12px; font-weight:700; color:var(--gold);\">🕌 समतुल्य: " + esc(res.detectedUrduBahar) + "</div>") : "") +
          "<div style=\"margin-top:4px;\"><span class=\"mini-badge\">" + esc(res.chhandModeLabel) + "</span></div>" +
          (res.maapniFormula ? ("<div style=\"margin-top:5px;\"><span class=\"kc-maapni-code\">" + esc(res.maapniFormula) + "</span></div>") : "") +
          (res.chhandNote ? ("<div style=\"margin-top:5px; font-size:11.5px; color:var(--text-muted); line-height:1.5;\">" + esc(res.chhandNote) + "</div>") : "") +
        "</div>" +
        "<div class=\"kc-chhand-stat\">" +
          "<div class=\"kc-chhand-stat-lbl\">🎭 काव्य विधा (छंद से भिन्न)</div>" +
          authorGenreTag +
          "<strong style=\"font-size:15px; color:var(--text); display:block; margin-top:4px;\">" + esc(res.detectedVidha) + "</strong>" +
          "<div style=\"margin-top:5px; font-size:11.5px; color:var(--text-muted); line-height:1.55;\">गीत, ग़ज़ल, गीतिका विधा, मुक्तक व छंदबद्ध पद्य के शिल्प व तुकांत नियम पृथक रूप से जाँचे जाते हैं।</div>" +
        "</div>" +
      "</div>";

    var strengthsHtml = res.strengths.length
      ? ("<div class=\"kc-strengths-card\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:#15803D;\">🌟 रचना की प्रमुख विशेषताएँ (खूबियाँ)</span><span class=\"mini-badge\">" + res.strengths.length + " गुण</span></div>" +
          "<ul>" + res.strengths.map(function(s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
        "</div>")
      : "";

    var qChips = (res.tukant && Array.isArray(res.tukant.qafiyas) ? res.tukant.qafiyas : []).map(function(q) {
      var lNo = (q && typeof q === "object" && q.lineNo) ? q.lineNo : "";
      var wd = (q && typeof q === "object") ? (q.word || "—") : String(q || "—");
      return "<span class=\"mini-badge\">" + (lNo ? ("पं." + lNo + ": ") : "") + esc(wd) + "</span>";
    }).join("");

    var tukantCardHtml =
      "<div class=\"kc-diag-section " + (d.tukant.length ? "has-err" : "all-ok") + "\">" +
        "<div class=\"kc-diag-title\"><span>🔗 विधा/छंद-अनुकूल तुकांत विश्लेषण</span><span class=\"mini-badge\">" + (d.tukant.length ? (d.tukant.length + " सुझाव") : (res.tukant.isChecked ? "✓ शुद्ध" : "1 पंक्ति")) + "</span></div>" +
        "<div style=\"font-size:12.5px; margin-top:5px; line-height:1.6;\">" +
          "<div><strong>लागू तुक-विधान:</strong> " + esc(res.tukant.scheme) + "</div>" +
          "<div><strong>पदांत / रदीफ़ / टेक:</strong> <span style=\"color:var(--primary); font-weight:700;\">" + esc(res.tukant.radeef) + "</span></div>" +
          (qChips ? ("<div class=\"kc-tukant-pills\"><strong>समांत / क़ाफ़िया:</strong> " + qChips + "</div>") : "") +
        "</div>" +
      "</div>";

    var archCardHtml = "";
    if (res.geetStructure) {
      var gs = res.geetStructure;
      archCardHtml =
        "<div class=\"kc-diag-section all-ok\" style=\"margin-top:10px;\">" +
          "<div class=\"kc-diag-title\"><span>🎵 गीत स्थापत्य विभाजन (मुखड़ा • अन्तरे • पूरक • टेक)</span><span class=\"mini-badge\">" + gs.antaraCount + " अन्तरे</span></div>" +
          "<div style=\"font-size:12.5px; line-height:1.65; margin-top:6px;\">" +
            "<div>• <strong>मुखड़ा (स्थाई):</strong> " + gs.mukhdaCount + " पंक्तियाँ" + (gs.mukhdaRadeef ? (" • पदांत: <strong>" + esc(gs.mukhdaRadeef) + "</strong>") : "") + "</div>" +
            gs.antaraSummaries.map(function(as, idx) {
              var ant = gs.antaras[idx] || {};
              var bStr = (ant.bodyIdxs || []).map(function(i) { return res.lineAnalyses[i].orthoMatra; }).join("+");
              var pStr = (ant.purakIdxs || []).map(function(i) { return "पं." + (i + 1) + " (" + res.lineAnalyses[i].orthoMatra + " मा.)"; }).join(", ");
              var tStr = (ant.tekRepeatIdxs && ant.tekRepeatIdxs.length) ? " + टेक पुनरावृत्ति" : "";
              return "<div>• <strong>अन्तरा " + as.stanzaNo + ":</strong> शेष पंक्तियाँ [" + bStr + " मा.] (" + esc(as.desc) + (as.detail ? (" — " + esc(as.detail)) : "") + ")" + (pStr ? (" • पूरक: " + esc(pStr)) : "") + tStr + "</div>";
            }).join("") +
          "</div>" +
        "</div>";
    } else if (res.ghanakshariStructure) {
      var gh = res.ghanakshariStructure;
      archCardHtml =
        "<div class=\"kc-diag-section all-ok\" style=\"margin-top:10px;\">" +
          "<div class=\"kc-diag-title\"><span>📜 घनाक्षरी चरण विभाजन (" + gh.expectedV + " वर्ण प्रति चरण)</span><span class=\"mini-badge\">" + gh.charans.length + " चरण</span></div>" +
          "<div style=\"font-size:12.5px; line-height:1.65; margin-top:6px;\">" +
            gh.charans.map(function(ch) {
              var lastT = ch.tokens[ch.tokens.length - 1];
              var breakdown = (gh.layout === "split2")
                ? ("पं." + (ch.lineIdxs[0] + 1) + " (" + ch.v1 + " वर्ण) + पं." + (ch.lineIdxs[1] + 1) + " (" + ch.v2 + " वर्ण) = <strong>" + ch.totalV + " वर्ण</strong>")
                : ("पं." + (ch.lineIdxs[0] + 1) + " = <strong>" + ch.totalV + " वर्ण</strong>");
              return "<div>• <strong>चरण " + ch.charanNo + ":</strong> " + breakdown + " • अंतिम वर्ण: ‘" + esc(lastT ? lastT.text : "—") + "’ (" + (lastT && lastT.weight === 2 ? "गुरु २" : "लघु १") + ")</div>";
            }).join("") +
          "</div>" +
        "</div>";
    }

    var suggestionGroups = [
      { label: "🔤 वर्णिक (वर्ण-संख्या / गण / चरणांत / यति) सुधार", list: d.varnik },
      { label: "📐 मात्रिक व यति सुधार", list: d.matrik },
      { label: "🎯 मापनी / बह्र सुधार", list: d.maapni },
      { label: "🔗 तुकांत (पदांत व समांत) दोष व सुधार", list: d.tukant },
      { label: "🎭 विधा संरचना व नियम सुझाव", list: d.vidha }
    ].filter(function(g) { return g.list && g.list.length > 0; });

    var diagHtml = suggestionGroups.length > 0
      ? ("<div class=\"kc-diag-section has-err\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:#B45309;\">🛠️ कमियाँ एवं सटीक सुधार-मार्ग (" + d.totalIssues + " बिंदु)</span></div>" +
          suggestionGroups.map(function(g) {
            return "<div style=\"margin-top:8px;\"><strong style=\"font-size:12.5px; color:var(--primary);\">" + esc(g.label) + ":</strong>" +
              "<ul class=\"kc-issue-list\">" + g.list.map(function(x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
          }).join("") +
        "</div>")
      : ("<div class=\"kc-ok-banner\">✅ शून्य दोष — यह रचना " + (isVarnik ? "शुद्ध वर्णिक अनुशासन" : "छंद, मात्रा, यति व तुकांत") + " के सभी शास्त्रीय मानकों पर 100% खरी उतरती है!</div>");

    var linesHtml = res.lineAnalyses.map(function(laItem, idx) {
      var toks = isUrdu ? laItem.pronTokens : laItem.orthoTokens;
      var roleBadge = laItem.geetRole ? (" <span class=\"mini-badge\" style=\"font-size:10.5px;\">" + esc(laItem.geetRole) + "</span>") : "";
      var metricBadge = isVarnik
        ? ("<span class=\"mini-badge\">" + laItem.varnaCount + " वर्ण</span>")
        : (isUrdu
            ? ("<span class=\"mini-badge\">" + laItem.pronMatra + " वज़्न</span>")
            : ("<span class=\"mini-badge\">" + laItem.orthoMatra + " मात्रा • " + laItem.varnaCount + " वर्ण</span>"));

      var chips = toks.map(function(t) {
        var wtDisp = (t.weight === 2 ? "२" : "१") + (t.patanApplied ? "'" : "");
        return "<span class=\"syl-chip\"><span class=\"syl-wt " + (t.weight === 2 ? "guru" : "") + "\">" + wtDisp + "</span><span class=\"syl-ch\">" + esc(t.text) + "</span></span>";
      }).join("");

      return "<div class=\"kc-line-diag-item\">" +
        "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;\">" +
          "<div><strong>पंक्ति " + (idx + 1) + "</strong>" + roleBadge + "</div>" +
          metricBadge +
        "</div>" +
        "<div class=\"font-literary\" style=\"font-size:14.5px; margin:4px 0 6px; color:var(--text);\">" + esc(laItem.line) + "</div>" +
        "<div class=\"syllable-wrap\">" + chips + "</div>" +
      "</div>";
    }).join("");

    return "<div class=\"kc-chhand-report-box\">" +
      excludedBanner + systemPill + scoreBanner + idCardHtml + strengthsHtml + tukantCardHtml + archCardHtml + diagHtml +
      "<details class=\"kc-details-box\">" +
        "<summary>🔍 पंक्ति-वार " + (isVarnik ? "शुद्ध वर्ण एवं लघु-गुरु" : (isUrdu ? "उच्चारण-आधारित तक़्तीअ व वज़्न" : "मात्रा, लघु-गुरु एवं वर्ण")) + " विस्तार देखें / छिपाएँ (" + res.lineAnalyses.length + " पंक्तियाँ) ▾</summary>" +
        "<div class=\"kc-details-inner\">" + linesHtml + "</div>" +
      "</details>" +
    "</div>";
  };

  window.KC_UNIFIED_ENGINE_V136 = true;
})();
