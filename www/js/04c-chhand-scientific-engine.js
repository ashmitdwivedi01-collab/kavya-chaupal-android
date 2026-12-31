/* KAVYA CHAUPAL v1.0.2 — MODULE 04c: UNIFIED SCIENTIFIC CHHAND/PROSODY ORCHESTRATOR (v13.60+) */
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
    // [v250 HUMAN-INPUT CLEANER]: Strip leading verse numbers (1., १., (1), १), •) & trailing verse counters (॥१॥, ॥1॥)!
    s = s.replace(/^\s*(?:\(?[0-9०-९]{1,3}[\)\.\-:]\s+|[•❖✦▪►➤]+\s+)/, "");
    s = s.replace(/([।॥])\s*\(?[0-9०-९]{1,3}\)?\s*[।॥]+\s*$/, "$1");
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
      .replace(/[^ऀ-ॿ]/g, "").replace(/[।॥०-९\u093C]/g, "");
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
    var sameCons135 = function(a, b) {
      if (a === b) return true;
      if (!isUrduMode && ((a === "श" && b === "ष") || (a === "ष" && b === "श"))) return true;
      return false;
    };
    if (closed1) {
      if (!sameCons135(l1.c, l2.c)) return { ok: false, dosh: "ravi_break", ko: 0, reason: "अंतिम व्यंजन भिन्न (‘" + l1.c + "’ बनाम ‘" + l2.c + "’)" };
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
    var ko = (l1.c && l2.c && sameCons135(l1.c, l2.c)) ? 1 : 0;
    var isBothMono = (u1.length === 1 && u2.length === 1);
    if (ko === 0 && !isBothMono && (reqSharedCons || (!isUrduMode && l1.c && l2.c))) {
      return { ok: false, dosh: "vyanjan_tuk_dosh", ko: 0, reason: "अंतिम व्यंजन तुक-दोष: ‘" + q1 + "’ (‘" + l1.c + l1.v + "’) व ‘" + q2 + "’ (‘" + l2.c + l2.v + "’) में अंतिम व्यंजन भिन्न है" };
    }
    // [v250 CLASSICAL URDU OPEN-RAVI]: When Urdu open vowel Ravi (आ/ई/ऊ) has differing consonants (ko===0) & Matla did not lock a consonant, Qaid/prev-vowel on the differing consonant does not apply (वफ़ा/रास्ता, ख़ुशी/दोस्ती, आँसू/ख़ुशबू)!
    if (isUrduMode && !reqSharedCons && ko === 0 && (l1.v === "आ" || l1.v === "ई" || l1.v === "ऊ")) {
      return { ok: true, dosh: "", ko: 0, reason: "शुद्ध शास्त्रीय उर्दू स्वरान्त क़ाफ़िया (अलामत-ए-क़ाफ़िया ‘" + l1.v + (l1.nasal ? "ँ" : "") + "’)" };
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
      if (isUrduMode && !reqSharedCons && sh1 && sh2 && l1.v === "आ") {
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
    while (ia > 0 && ib > 0 && normTukWord135(wa[ia]) === normTukWord135(wb[ib]) && rad.length < 8) {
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
    for (var step = 1; step <= 8; step++) {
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
    var expandedRaw = [], expandedOrigIdx = [];
    rawLines.forEach(function(rl, rawLineNo) {
      var t = rl.trim();
      if (!t) { expandedRaw.push(""); expandedOrigIdx.push(rawLineNo); return; }
      var orthoV = window.analyzeHindiLineOrthographic(t).tokens.length;
      if (orthoV >= 42 && /[।॥]/.test(t)) {
        var parts = t.replace(/([।॥])\s+/g, "$1\n").split("\n").map(function(x) { return x.trim(); }).filter(Boolean);
        if (parts.length >= 2) {
          parts.forEach(function(p) { expandedRaw.push(p); expandedOrigIdx.push(rawLineNo); });
          return;
        }
      }
      expandedRaw.push(t); expandedOrigIdx.push(rawLineNo);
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
        // [v250 ZERO-FALSE-POET-STRIP]: Check rhyme against prev line, 2-lines-back (Barvai/Doha/ABCB) & line 1 (Muktak AABA), and protect alternating Arddhasam meter (12,7,12,7)!
        var rhymesPrev = linesRhyme135(tagged[pIdxs[pIdxs.length - 2]][1], lastTxt)
          || (pIdxs.length >= 3 && linesRhyme135(tagged[pIdxs[pIdxs.length - 3]][1], lastTxt))
          || (pIdxs.length >= 4 && linesRhyme135(tagged[pIdxs[0]][1], lastTxt));
        var matchesAltMeter = (pIdxs.length >= 4 && Math.abs(lastM - window.analyzeHindiLineOrthographic(tagged[pIdxs[pIdxs.length - 3]][1]).total) <= 1);

        if (matchesPoet || (!endsVerse && lastWords.length <= 4 && !rhymesPrev && !matchesAltMeter && (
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

    var lines = [], origLineIndices = [], stanzas = [], curS = [];
    tagged.forEach(function(it, tIdx) {
      if (it[0] === "POEM") { lines.push(it[1]); origLineIndices.push(expandedOrigIdx[tIdx]); curS.push(it[1]); }
      else if ((it[0] === "BLANK" || it[0] === "SEP") && curS.length) { stanzas.push(curS); curS = []; }
    });
    if (curS.length) stanzas.push(curS);
    return { lines: lines, origLineIndices: origLineIndices, stanzas: stanzas, excluded: excluded };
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
    // [v257 LIST-COMMA SAFE YATI & OVERLONG BOUNDARIES]: Multiple enumeration commas ("दहशत, घुटन,") never mask natural word-boundary yati!
    var altToks = ortho.overlongAltTokens || ortho.tokens;
    var wordEndMatrasAlt = [], wordEndTokenIdxsAlt = [];
    var mAltAcc = 0;
    for (var ai = 0; ai < altToks.length; ai++) {
      mAltAcc += altToks[ai].weight;
      var nextAltDiff = (ai === altToks.length - 1) || (altToks[ai + 1].wordIdx !== altToks[ai].wordIdx);
      if (nextAltDiff) { wordEndMatrasAlt.push(mAltAcc); wordEndTokenIdxsAlt.push(ai); }
    }
    var explicitCommaYatiMatrasAlt = [];
    if (commaSegs.length >= 2) {
      var cmAltAcc = 0;
      for (var csa = 0; csa < commaSegs.length - 1; csa++) {
        var cAnA = window.analyzeHindiLineOrthographic(commaSegs[csa]);
        cmAltAcc += (cAnA.overlongAltTotal || cAnA.total);
        if (cmAltAcc > 0 && cmAltAcc < (ortho.overlongAltTotal || ortho.total)) explicitCommaYatiMatrasAlt.push(cmAltAcc);
      }
    }
    var hasSingleMidComma135 = (
      explicitCommaYatiMatras.length === 1 &&
      explicitCommaYatiMatras[0] >= ortho.total * 0.25 &&
      explicitCommaYatiMatras[0] <= ortho.total * 0.78
    );
    return {
      line: line,
      tokens: ortho.tokens,
      orthoTokens: ortho.tokens,
      pronTokens: pron.tokens,
      total: ortho.total,
      orthoMatra: ortho.total,
      overlongAltMatra: ortho.overlongAltTotal || ortho.total,
      overlongAltTokens: altToks,
      overlongDelta: ortho.overlongDelta || 0,
      overlongWords: ortho.overlongWords || [],
      pronMatra: pron.total,
      varnaCount: ortho.tokens.length,
      rawSeq: ortho.tokens.map(function(t) { return t.weight; }).join(""),
      pronSeq: pron.tokens.map(function(t) { return t.weight; }).join(""),
      wordEndMatras: wordEndMatras,
      wordEndMatrasAlt: wordEndMatrasAlt,
      wordEndVarnas: wordEndVarnas,
      wordEndTokenIdxs: wordEndTokenIdxs,
      commaSegs: commaSegs,
      explicitCommaYatiMatras: explicitCommaYatiMatras,
      explicitCommaYatiMatrasAlt: explicitCommaYatiMatrasAlt,
      explicitCommaYatiVarnas: explicitCommaYatiVarnas,
      hasPurnaViramEnd: hasPurnaViramEnd,
      hasExplicitCommaYati: function() { return explicitCommaYatiMatras.length > 0; },
      hasExplicitYatiAtMatra: function(y) { return explicitCommaYatiMatras.indexOf(y) !== -1 || explicitCommaYatiMatrasAlt.indexOf(y) !== -1; },
      hasWordYatiAtMatra: function(y) { return wordEndMatras.indexOf(y) !== -1; },
      hasAltWordYatiAtMatra: function(y) { return wordEndMatrasAlt.indexOf(y) !== -1 || wordEndMatras.indexOf(y) !== -1; },
      hasConflictingCommaYati: function(y) {
        return hasSingleMidComma135 && explicitCommaYatiMatras[0] !== y && explicitCommaYatiMatrasAlt[0] !== y;
      },
      hasStrictYatiAtMatra: function(y) {
        if (hasSingleMidComma135) return explicitCommaYatiMatras[0] === y || explicitCommaYatiMatrasAlt[0] === y;
        return wordEndMatras.indexOf(y) !== -1 || wordEndMatrasAlt.indexOf(y) !== -1;
      },
      yatiScore: function(y) {
        if (explicitCommaYatiMatras.indexOf(y) !== -1 || explicitCommaYatiMatrasAlt.indexOf(y) !== -1) return 2;
        if (hasSingleMidComma135) return -2;
        return (wordEndMatras.indexOf(y) !== -1 || wordEndMatrasAlt.indexOf(y) !== -1) ? 1 : -1;
      },
      hasYatiAtMatra: function(y) { return wordEndMatras.indexOf(y) !== -1; },
      hasYatiAtVarna: function(y) { return wordEndVarnas.indexOf(y) !== -1; },
      getFirstHalfTextAtMatra: function(y) {
        var pos = wordEndMatras.indexOf(y);
        if (pos === -1) pos = wordEndMatrasAlt.indexOf(y);
        if (pos === -1) return "";
        var ws = cleanWords135(line);
        return ws.slice(0, pos + 1).join(" ");
      },
      getSecondHalfTextAtMatra: function(y) {
        var pos = wordEndMatras.indexOf(y);
        if (pos === -1) pos = wordEndMatrasAlt.indexOf(y);
        if (pos === -1) return "";
        var ws = cleanWords135(line);
        return ws.slice(pos + 1).join(" ");
      },
      getFirstHalfSeqAtMatra: function(y) {
        var pos = wordEndMatras.indexOf(y);
        if (pos !== -1) {
          var endTok = wordEndTokenIdxs[pos];
          return ortho.tokens.slice(0, endTok + 1).map(function(t) { return t.weight; }).join("");
        }
        var posA = wordEndMatrasAlt.indexOf(y);
        if (posA === -1) return "";
        var endTokA = wordEndTokenIdxsAlt[posA];
        return altToks.slice(0, endTokA + 1).map(function(t) { return t.weight; }).join("");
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
    var pTotLbl = Math.floor(idxs.length / 2);
    return { radeef: fRad, qafiyas: pairQ, issues: pairI, scheme: "युग्म समतुकांत (AABBCC… • " + pTotLbl + " युग्म)" };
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
      if (tgt === "v_haiku" || tgt === "v_tanka" || tgt === "v_sedoka") return { family: "varnik_laghu", targetId: tgt, vidhaHint: tgt === "v_haiku" ? "हाइकु" : (tgt === "v_tanka" ? "तांका" : "सेदोका"), forced: true, nonUrduGenre: true };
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
      if (/सेदोका/.test(g)) return { family: "varnik_laghu", targetId: "v_sedoka", vidhaHint: "सेदोका", forced: true };
      if (/माहिया/.test(g)) return { family: "matrik_mukt", targetId: "m_mahiya", vidhaHint: "माहिया", forced: true, nonUrduGenre: true };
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
    var isS = (n === 6 && vc[0] === 5 && vc[1] === 7 && vc[2] === 7 && vc[3] === 5 && vc[4] === 7 && vc[5] === 7);
    if (!isH && !isT && !isS && intent.family !== "varnik_laghu") return null;

    var isSedoka = isS || intent.targetId === "v_sedoka" || (intent.family === "varnik_laghu" && n === 6);
    var isTanka = !isSedoka && (isT || intent.targetId === "v_tanka" || (intent.family === "varnik_laghu" && n === 5));
    var exp = isSedoka ? [5, 7, 7, 5, 7, 7] : (isTanka ? [5, 7, 5, 7, 7] : [5, 7, 5]);
    var lvName = isSedoka ? "सेदोका" : (isTanka ? "तांका" : "हाइकु");
    var lvTot = isSedoka ? 38 : (isTanka ? 31 : 17);
    var varnikIssues = [];
    if (n !== exp.length) varnikIssues.push(lvName + " में ठीक " + exp.length + " पंक्तियाँ होनी चाहिए (अभी " + n + " हैं)।");
    for (var i = 0; i < Math.min(n, exp.length); i++) {
      var df = vc[i] - exp[i];
      if (df !== 0) varnikIssues.push("पंक्ति " + (i + 1) + " में " + vc[i] + " वर्ण हैं जबकि " + exp[i] + " वर्ण अपेक्षित हैं (" + (df > 0 ? (df + " वर्ण घटाएँ") : (Math.abs(df) + " वर्ण बढ़ाएँ")) + ")।");
    }
    return {
      evidenceScore: (isH || isT || isS) ? 985 : 700,
      evidenceNote: "वर्ण-क्रम [" + vc.join("-") + "] " + lvName + " (" + exp.join("-") + ") से सटीक मेल खाता है।",
      prosodySystem: "varnik_mukt",
      prosodySystemBadge: "🔤 प्रणाली 1: लघु वर्णिक विधा — केवल शुद्ध वर्ण-संख्या (आधे अक्षर नहीं गिने जाते)",
      isVarnikPure: true, isExactVerified: varnikIssues.length === 0, isDominantMatch: true,
      detectedChhand: lvName + " (लघु वर्णिक • " + exp.join("-") + " = " + lvTot + " वर्ण)",
      detectedUrduBahar: "", chhandModeLabel: "लघु वर्णिक व्यवस्था",
      maapniFormula: exp.join(" + ") + " = " + lvTot + " वर्ण",
      chhandNote: "इसमें केवल वर्ण गिने जाते हैं; मात्रा, गण या तुकांत का बंधन नहीं होता।",
      detectedVidha: lvName,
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
      detectedChhand: vc.name,
      detectedUrduBahar: (function(){ var _vp = (typeof window.kcLookupChhandBaharPair === "function" && vc.pattern12) ? window.kcLookupChhandBaharPair(vc.pattern12) : null; return (_vp && _vp.urduLabel) ? _vp.urduLabel : ""; })(),
      chhandModeLabel: "शुद्ध वर्णवृत्त (वर्ण + गण अनुशासन)",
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
      var okCnt = 0, totalCost = isAllG ? 200 : 0, totalDrops = 0, paths = [], usedOv = [];
      for (var k = 0; k < lineItems.length; k++) {
        var toks = usePron ? lineItems[k].pronTokens : lineItems[k].orthoTokens;
        var usedOvRecK = null;
        var r = matchMaapniDP135(toks, m.pattern, !!o.allowSoft, o.maxSoft || 2, !!o.allowUrduVasl);
        if (!r && usePron) r = matchMaapniDP135(lineItems[k].orthoTokens, m.pattern, !!o.allowSoft, o.maxSoft || 2, !!o.allowUrduVasl);
        if (!r && !usePron && lineItems[k].overlongDelta > 0) {
          for (var ovD = 1; ovD <= lineItems[k].overlongDelta; ovD++) {
            var candOvM = resolveOverlongExact135(lineItems[k], ovD);
            if (!candOvM) continue;
            r = matchMaapniDP135(candOvM.tokens, m.pattern, !!o.allowSoft, o.maxSoft || 2, !!o.allowUrduVasl);
            if (r) { usedOvRecK = candOvM; break; }
          }
        }
        if (r) { okCnt++; totalCost += r.cost; totalDrops += r.sp; paths.push(r.path); usedOv.push(usedOvRecK); }
        else { paths.push(null); usedOv.push(null); }
      }
      var ratio = okCnt / lineItems.length;
      if (ratio >= (o.minRatio || 1.0)) {
        var tieB = m.isAdminCustom ? -12 : ((!o.isUrdu && m.isCore17) ? -3 : 0);
        var sk = okCnt * 10000 - (totalCost + tieB);
        if (!best || sk > best.scoreKey) best = { meter: m, okCnt: okCnt, ratio: ratio, totalCost: totalCost, totalDrops: totalDrops, paths: paths, usedOverlong: usedOv, scoreKey: sk };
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

  // [v258 EXACT PARTIAL-DELTA OVERLONG RESOLVER]: Expands ONLY `neededDelta` overlong sakin(s) so total matra, chips, yati & charanant always match 100%!
  function resolveOverlongExact135(it, neededDelta) {
    if (!it || neededDelta <= 0 || !it.overlongDelta) return null;
    if (neededDelta >= it.overlongDelta) {
      var fullToks = it.overlongAltTokens || it.orthoTokens;
      return {
        tokens: fullToks,
        total: it.overlongAltMatra,
        rawSeq: fullToks.map(function(t) { return t.weight; }).join(""),
        wordEndMatras: it.wordEndMatrasAlt || it.wordEndMatras
      };
    }
    var outToks = [], expanded = 0;
    var rem = neededDelta;
    var baseToks = it.orthoTokens || [];
    for (var ti = 0; ti < baseToks.length; ti++) {
      var t = baseToks[ti];
      var tc = Object.assign({}, t);
      if (expanded < rem && t.isOverlongEligibleHost && t.halantSakinTxt) {
        var sakLen = t.halantSakinTxt.length;
        var baseP = t.text.slice(0, t.text.length - sakLen);
        if (baseP) {
          tc.text = baseP;
          outToks.push(tc);
          outToks.push({ text: t.halantSakinTxt, weight: 1, wordIdx: t.wordIdx, canDrop: false, patanApplied: false, startsSwar: false, bareSchwa: false, afterHalant: false, closedByHalant: true, isOverlongSakin: true });
          expanded++;
          continue;
        }
      }
      outToks.push(tc);
    }
    var wEnds = [], acc = 0;
    for (var wi = 0; wi < outToks.length; wi++) {
      acc += outToks[wi].weight;
      if (wi === outToks.length - 1 || outToks[wi + 1].wordIdx !== outToks[wi].wordIdx) wEnds.push(acc);
    }
    return {
      tokens: outToks,
      total: acc,
      rawSeq: outToks.map(function(t) { return t.weight; }).join(""),
      wordEndMatras: wEnds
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


    // 2D. [v247] माहिया छंद (3 पंक्तियाँ • 12, 10, 12 मात्रा • पंक्ति 1 व 3 समतुकांत)
    var isMahiya = forcedId === "m_mahiya" || (n === 3 && ms[0] === 12 && ms[1] === 10 && ms[2] === 12 && linesRhyme135(lines[0], lines[2]));
    if (isMahiya) {
      var mIssMah = [];
      var expMah = [12, 10, 12];
      if (n !== 3) mIssMah.push("माहिया छंद में ठीक 3 पंक्तियाँ (12, 10, 12 मात्रा) होनी चाहिए।");
      for (var mi = 0; mi < Math.min(n, 3); mi++) {
        var dfM = la[mi].orthoMatra - expMah[mi];
        if (dfM !== 0) mIssMah.push("पंक्ति " + (mi + 1) + " में " + la[mi].orthoMatra + " मात्राएँ हैं जबकि माहिया में " + expMah[mi] + " अपेक्षित हैं।");
      }
      var grMah = (n >= 3) ? analyzeRhymeGroup135(lines, [0, 2], "माहिया (पंक्ति 1 व 3)") : { radeef: "", qafiyas: [], issues: [] };
      return {
        evidenceScore: 965 - mIssMah.length * 25 - grMah.issues.length * 15,
        evidenceNote: "मापनी-मुक्त त्रिपदी माहिया छंद: 12, 10, 12 मात्रा क्रम एवं प्रथम-तृतीय पंक्ति तुकांत।",
        prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त अर्द्धसम मात्रिक व्यवस्था (माहिया त्रिपदी छंद)",
        isVarnikPure: false, isExactVerified: (mIssMah.length === 0 && grMah.issues.length === 0), isDominantMatch: true,
        detectedChhand: "माहिया छंद (अर्द्धसम मात्रिक • 12, 10, 12 = 34 मात्रा)", detectedUrduBahar: "",
        chhandModeLabel: "मापनी-मुक्त त्रिपदी मात्रिक छंद", maapniFormula: "12 + 10 + 12 = 34 मात्रा • पंक्ति 1 व 3 समतुकांत",
        chhandNote: "अत्यंत गेय व लोकप्रिय त्रिपदी छंद—पहली और तीसरी पंक्ति 12-12 मात्रा की समतुकांत तथा मध्य पंक्ति 10 मात्रा की होती है।",
        detectedVidha: "माहिया",
        tukant: { scheme: "माहिया तुकांत (पंक्ति 1 व 3 समतुकांत • पंक्ति 2 अतुकांत)", radeef: grMah.radeef ? ("‘" + grMah.radeef + "’") : "स्वतंत्र समतुकांत", qafiyas: grMah.qafiyas, issues: grMah.issues, isChecked: true, isOptional: false },
        varnikIssues: [], matrikIssues: mIssMah, maapniIssues: [], vidhaIssues: []
      };
    }

    // 2E. [v247] आर्या-वर्ग के अन्य शास्त्रीय जाति छंद: उपगीति (12,15,12,15), गीति (12,18,12,18) व उद्गीति (12,15,12,18)
    var aryaVarDefs = [
      { id: "m_upagiti", name: "उपगीति छंद (आर्या-वर्ग • 12, 15, 12, 15 = 54 मात्रा)", seq: [12, 15, 12, 15], sum2: [27, 27], note: "आर्या-वर्ग का अर्द्धसम जाति छंद—प्रथम व तृतीय पाद 12-12 तथा द्वितीय व चतुर्थ पाद 15-15 मात्रा।" },
      { id: "m_geeti",   name: "गीति छंद (आर्या-वर्ग • 12, 18, 12, 18 = 60 मात्रा)",    seq: [12, 18, 12, 18], sum2: [30, 30], note: "आर्या-वर्ग का सम-अर्धाली जाति छंद—प्रथम व तृतीय पाद 12-12 तथा द्वितीय व चतुर्थ पाद 18-18 मात्रा।" },
      { id: "m_udgiti",  name: "उद्गीति छंद (आर्या-वर्ग • 12, 15, 12, 18 = 57 मात्रा)", seq: [12, 15, 12, 18], sum2: [27, 30], note: "आर्या का विपर्यस्त जाति छंद—प्रथम व तृतीय 12, द्वितीय 15 तथा चतुर्थ पाद 18 मात्रा।" }
    ];
    for (var avI = 0; avI < aryaVarDefs.length; avI++) {
      var av = aryaVarDefs[avI];
      var isAvHit = (forcedId === av.id) || (n === 4 && ms[0] === av.seq[0] && ms[1] === av.seq[1] && ms[2] === av.seq[2] && ms[3] === av.seq[3]);
      if (isAvHit) {
        var mIssAv = [];
        var expAv = (n === 2) ? av.sum2 : av.seq;
        la.forEach(function(it, i) {
          var eAv = expAv[i % expAv.length];
          if (it.orthoMatra !== eAv) mIssAv.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + av.name.split(" ")[0] + " में " + eAv + " अपेक्षित हैं।");
        });
        return {
          evidenceScore: 958 - mIssAv.length * 25,
          evidenceNote: "शास्त्रीय आर्या-वर्ग जाति छंद (" + av.seq.join(", ") + " मात्रा क्रम)।",
          prosodySystem: "matrik_mukt", prosodySystemBadge: "📐 प्रणाली 2: शास्त्रीय आर्या-वर्ग मात्रिक व्यवस्था",
          isVarnikPure: false, isExactVerified: mIssAv.length === 0, isDominantMatch: true,
          detectedChhand: av.name, detectedUrduBahar: "",
          chhandModeLabel: "शास्त्रीय अर्द्धसम मात्रिक छंद",
          maapniFormula: av.seq[0] + " + " + av.seq[1] + " (" + av.sum2[0] + ") • " + av.seq[2] + " + " + av.seq[3] + " (" + av.sum2[1] + ")",
          chhandNote: av.note, detectedVidha: "छंदबद्ध पद्य (" + av.name.split(" ")[0] + ")",
          tukant: { scheme: "शास्त्रीय आर्या-वर्ग (तुक वैकल्पिक)", radeef: "—", qafiyas: [], issues: [], isChecked: true, isOptional: true },
          varnikIssues: [], matrikIssues: mIssAv, maapniIssues: [], vidhaIssues: []
        };
      }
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
          var ovExS = (it.overlongDelta > 0 && exp >= it.orthoMatra && exp <= it.overlongAltMatra);
          if (it.orthoMatra === exp || ovExS) splitExact++;
          if (Math.abs(it.orthoMatra - exp) <= 1 || ovExS || (it.overlongDelta > 0 && Math.abs(it.overlongAltMatra - exp) <= 1)) splitNear++;
        });
      }
      var isSplitHit = (n >= 4 && n % 4 === 0) && (splitExact / n >= 0.75 || (splitExact / n >= 0.50 && splitNear / n >= 0.90));

      // Layout 2: Full-dal 2-line (or multiples of 2) — RESPECTS EXPLICIT COMMA YATI!
      var fullExact = 0, fullNear = 0, strictYatiHits = 0, explicitCommaMatches = 0, explicitCommaConflicts = 0, endHits = 0, oddHalfRhymeHits = 0, dalRhymeHits = 0;
      if (n >= 2 && n % 2 === 0) {
        la.forEach(function(it) {
          var ovExF = (it.overlongDelta > 0 && ad.sum >= it.orthoMatra && ad.sum <= it.overlongAltMatra);
          if (it.orthoMatra === ad.sum || ovExF) fullExact++;
          if (Math.abs(it.orthoMatra - ad.sum) <= 1 || ovExF || (it.overlongDelta > 0 && Math.abs(it.overlongAltMatra - ad.sum) <= 1)) fullNear++;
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
    var ad = bestA.ad, isFullDal = bestA.isFullDal, mIss = [], sNotesA = [], overlongMapA = {};
    la.forEach(function(it, k) {
      var exp = isFullDal ? ad.sum : (k % 2 === 0 ? ad.o : ad.e);
      var df = it.orthoMatra - exp;
      var ovOkA = (df < 0 && it.overlongDelta > 0 && exp <= it.overlongAltMatra);
      var resOvA = ovOkA ? resolveOverlongExact135(it, exp - it.orthoMatra) : null;
      if (ovOkA && resOvA) {
        overlongMapA[k] = resOvA;
        var wdA = it.overlongWords.map(function(ow) { return "‘" + ow.word + "’ (" + ow.altMatra + " उच्चारण अनुसार / " + ow.baseMatra + " पिंगल विकल्प)"; }).join(", ");
        sNotesA.push("पंक्ति " + (k + 1) + " — उभयमान्य अर्धाक्षर नियम: " + wdA + " से ठीक " + exp + " मात्राएँ सिद्ध हैं।");
      } else if (df !== 0) {
        mIss.push("पंक्ति " + (k + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + exp + " मात्राएँ अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
      }
      if (isFullDal && (df === 0 || ovOkA) && !it.hasStrictYatiAtMatra(ad.o)) {
        var yWordOkA = resOvA ? (resOvA.wordEndMatras.indexOf(ad.o) !== -1 || it.hasWordYatiAtMatra(ad.o)) : it.hasWordYatiAtMatra(ad.o);
        if (yWordOkA) {
          sNotesA.push("पंक्ति " + (k + 1) + " — विराम-चिह्न सुझाव: " + ad.o + " मात्रा पर शब्द-सीमा उपलब्ध है; अल्पविराम " + ad.o + " मात्रा के बाद रखें।");
        } else {
          mIss.push("पंक्ति " + (k + 1) + " में " + ad.o + " मात्रा पर स्पष्ट यति भंग हो रही है (" + ad.o + "+" + ad.e + " यति अनिवार्य)।");
        }
      }
      var effSeqA = (resOvA && resOvA.rawSeq) ? resOvA.rawSeq : it.rawSeq;
      if (ad.endCheck === "even21" && (isFullDal || k % 2 === 1) && effSeqA.slice(-2) !== "21") {
        mIss.push("पंक्ति " + (k + 1) + " का सम चरणांत ‘" + effSeqA.slice(-2) + "’ है — " + ad.name.split(" ")[0] + " के सम चरण के अंत में गुरु-लघु (२ १) अनिवार्य है।");
      }
      if (ad.endCheck === "odd21" && !isFullDal && k % 2 === 0 && effSeqA.slice(-2) !== "21") {
        mIss.push("पंक्ति " + (k + 1) + " का विषम चरणांत ‘" + effSeqA.slice(-2) + "’ है — सोरठा के विषम चरण के अंत में गुरु-लघु (२ १) अनिवार्य है।");
      }
      if (ad.id === "m_doha") {
        var oddSeq = isFullDal ? it.getFirstHalfSeqAtMatra(13) : (k % 2 === 0 ? effSeqA : "");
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
      overlongMap: overlongMapA, varnikIssues: [], matrikIssues: mIss, maapniIssues: [], vidhaIssues: [], scholarlyNotes: sNotesA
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
      var gg = analyzeRhymeGroup135(lines, gIdxs, "", { isUrdu: false });
      if (gg.issues.length === 0 && !linesRhyme135(lines[0], lines[2], { isUrdu: false })) {
        return { scheme: "ग़ज़ल / गीतिका विधान (मतला 1-2 + प्रत्येक सम पंक्ति)", radeef: gg.radeef ? ("‘" + gg.radeef + "’") : "ग़ैर-मुरद्दफ़", qafiyas: gg.qafiyas, issues: [], isChecked: true, isOptional: false };
      }
      var ggU = analyzeRhymeGroup135(lines, gIdxs, "", { isUrdu: true });
      if (ggU.issues.length === 0 && !linesRhyme135(lines[0], lines[2], { isUrdu: true })) {
        return { scheme: "ग़ज़ल विधान (मतला 1-2 + प्रत्येक शेर का सानी मिसरा)", radeef: ggU.radeef ? ("‘" + ggU.radeef + "’") : "ग़ैर-मुरद्दफ़", qafiyas: ggU.qafiyas, issues: [], isChecked: true, isOptional: false };
      }
    }
    var pairOkCount = 0, pairTotal = Math.floor(n / 2), pQ = [], pIssues = [];
    if (n % 2 === 0 && pairTotal >= 2) {
      for (var pi = 0; pi + 1 < n; pi += 2) {
        var gp = analyzeRhymeGroup135(lines, [pi, pi + 1], "युग्म " + ((pi / 2) + 1));
        if (gp.issues.length === 0) pairOkCount++;
        pQ = pQ.concat(gp.qafiyas);
        pIssues = pIssues.concat(gp.issues);
      }
      if (pairOkCount === pairTotal) {
        return { scheme: "युग्म समतुकांत (AABBCC… • " + pairTotal + "/" + pairTotal + " युग्म शुद्ध)", radeef: "युग्म समतुकांत", qafiyas: pQ.slice(0, 12), issues: [], isChecked: true, isOptional: false };
      }
      if (pairOkCount >= Math.ceil(pairTotal * 0.6)) {
        return { scheme: "युग्म समतुकांत (AABBCC… • " + pairOkCount + "/" + pairTotal + " युग्म शुद्ध)", radeef: "युग्म समतुकांत", qafiyas: pQ.slice(0, 12), issues: pIssues, isChecked: true, isOptional: false };
      }
    }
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

    var maapniIssues = [], sNotesM = [], overlongMapM = {};
    evalTargetItems.forEach(function(item, idx) {
      if (hit.paths[idx]) {
        if (!isSplitView) {
          item.matchedPath = hit.paths[idx]; item.matchedGroups = m.groups;
          if (hit.usedOverlong && hit.usedOverlong[idx] && item.overlongDelta > 0) {
            overlongMapM[idx] = hit.usedOverlong[idx];
            var wdM = item.overlongWords.map(function(ow) { return "‘" + ow.word + "’ (" + ow.altMatra + " उच्चारण अनुसार / " + ow.baseMatra + " पिंगल विकल्प)"; }).join(", ");
            sNotesM.push("पंक्ति " + (idx + 1) + " — उभयमान्य अर्धाक्षर नियम: " + wdM + " के उच्चारण-वज़्न पर मापनी ‘" + m.display + "’ पूर्णतः शुद्ध बैठी है।");
          }
        }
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
      detectedVidha: detVidha, tukant: tuk, overlongMap: overlongMapM, varnikIssues: [], matrikIssues: [], maapniIssues: maapniIssues, vidhaIssues: [], scholarlyNotes: sNotesM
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
    // [v259 OVERLONG-CONSENSUS MODE]: When >=50% lines contain Urdu CVVC overlong words (e.g. [29,29,30,30] -> [30,30,30,30]), pick consensus known chhand matra!
    if (la.some(function(it) { return it.overlongDelta > 0; })) {
      var candSetM = {};
      la.forEach(function(it) {
        for (var cm = it.orthoMatra; cm <= it.overlongAltMatra; cm++) candSetM[cm] = true;
      });
      var bestCandM = domM, bestCov = -1, bestKnown = !!MATRA_NAME_MAP_135[domM];
      Object.keys(candSetM).forEach(function(kM) {
        var mVal = parseInt(kM, 10);
        var cov = la.filter(function(it) { return mVal >= it.orthoMatra && mVal <= it.overlongAltMatra; }).length;
        var isKn = !!MATRA_NAME_MAP_135[mVal];
        if (cov > bestCov || (cov === bestCov && isKn && !bestKnown)) {
          bestCandM = mVal; bestCov = cov; bestKnown = isKn;
        }
      });
      domM = bestCandM;
    }
    var effMsForDom = la.map(function(it) {
      return (it.overlongDelta > 0 && domM >= it.orthoMatra && domM <= it.overlongAltMatra) ? domM : it.orthoMatra;
    });
    var fullExact = la.filter(function(it) { return it.orthoMatra === domM || (it.overlongDelta > 0 && domM >= it.orthoMatra && domM <= it.overlongAltMatra); }).length / n;
    var fullNear = la.filter(function(it) { return Math.abs(it.orthoMatra - domM) <= 1 || (it.overlongDelta > 0 && Math.abs(it.overlongAltMatra - domM) <= 1); }).length / n;
    var mMadFull = madAround135(effMsForDom, domM), vMadFull = madAround135(vcs, modalVal135(vcs));

    var isSplit2Matrik = false, splitCat = null, evalItems = la, roleMap = {};
    if (fullExact < 0.70 && n >= 4 && n % 2 === 0) {
      var oItems = la.filter(function(_, k) { return k % 2 === 0; });
      var eItems = la.filter(function(_, k) { return k % 2 === 1; });
      var oMs = oItems.map(function(x) { return x.orthoMatra; });
      var eMs = eItems.map(function(x) { return x.orthoMatra; });
      var oM = modalVal135(oMs), eM = modalVal135(eMs);
      var altHit = SPLIT_MATRIK_CATALOG_135.find(function(c) {
        if (forced && intent.targetId && c.id === intent.targetId) return (c.y1 === oM && c.y2 === eM);
        return c.y1 === oM && c.y2 === eM && c.id !== "m_doha" && c.id !== "m_barvai" && c.id !== "m_ullala" && c.id !== "m_dohi";
      });
      if (altHit) {
        var oEx = oItems.filter(function(it) { return it.orthoMatra === oM || (it.overlongDelta > 0 && oM >= it.orthoMatra && oM <= it.overlongAltMatra); }).length / oItems.length;
        var eEx = eItems.filter(function(it) { return it.orthoMatra === eM || (it.overlongDelta > 0 && eM >= it.orthoMatra && eM <= it.overlongAltMatra); }).length / eItems.length;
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
      } else if (intent.targetId === "m_tatank" || (intent.targetId !== "m_kukubh_lavani" && c222 >= Math.ceil(en * 0.85))) {
        chName = "ताटंक छंद (मापनी-मुक्त सम मात्रिक • 30 मात्रा • 16+14 यति)";
        formula = "16 + 14 = 30 मात्रा • चरणांत तीन गुरु / मगण (२ २ २) अनिवार्य";
        note = "सूक्ष्म भेद: 16+14 (30 मात्रा) के चरणांत में तीन गुरु (२२२) होने से यह शुद्ध ‘ताटंक छंद’ है।";
        reqYati = 16; reqEnd = "222";
      } else if (c22k >= Math.ceil(en * 0.85)) {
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

    var scholarlyNotes = [], overlongMapS = {};
    if (isSplit2Matrik && splitCat) {
      la.forEach(function(it, i) {
        var expHalf = (i % 2 === 0 ? splitCat.y1 : splitCat.y2);
        var df = it.orthoMatra - expHalf;
        var matchedViaOverlongS = (df < 0 && it.overlongDelta > 0 && expHalf <= it.overlongAltMatra);
        var resOvS = matchedViaOverlongS ? resolveOverlongExact135(it, expHalf - it.orthoMatra) : null;
        if (matchedViaOverlongS && resOvS) {
          overlongMapS[i] = resOvS;
          var wDescS = it.overlongWords.map(function(ow) { return "‘" + ow.word + "’ (" + ow.altMatra + " उच्चारण अनुसार / " + ow.baseMatra + " पिंगल विकल्प)"; }).join(", ");
          scholarlyNotes.push("पंक्ति " + (i + 1) + " — उभयमान्य अर्धाक्षर नियम: " + wDescS + " से अर्धाली हेतु ठीक " + expHalf + " मात्राएँ सिद्ध हैं।");
        } else if (df !== 0) {
          matrikIssues.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि अर्धाली हेतु " + expHalf + " अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
        }
      });
    } else {
      evalItems.forEach(function(it, i) {
        var df = it.orthoMatra - expM;
        var matchedViaOverlong = (df < 0 && it.overlongDelta > 0 && expM <= it.overlongAltMatra);
        var resOv = matchedViaOverlong ? resolveOverlongExact135(it, expM - it.orthoMatra) : null;
        if (matchedViaOverlong && resOv) {
          overlongMapS[i] = resOv;
          var wDesc = it.overlongWords.map(function(ow) { return "‘" + ow.word + "’ (" + ow.altMatra + " उच्चारण अनुसार / " + ow.baseMatra + " पिंगल विकल्प)"; }).join(", ");
          scholarlyNotes.push("पंक्ति " + (i + 1) + " — उभयमान्य अर्धाक्षर नियम: " + wDesc + " में दीर्घ स्वर के बाद स्वतन्त्र साकिन अर्धाक्षर को लघु (1) गिनने पर ठीक " + expM + " मात्राएँ सिद्ध हैं।");
        } else if (df !== 0) {
          matrikIssues.push("पंक्ति " + (i + 1) + " में " + it.orthoMatra + " मात्राएँ हैं जबकि " + expM + " मात्राएँ अपेक्षित हैं (" + (df > 0 ? (df + " घटाएँ") : (Math.abs(df) + " बढ़ाएँ")) + ")।");
          return;
        }
        if (reqYati > 0) {
          var yWordOk = resOv ? (resOv.wordEndMatras.indexOf(reqYati) !== -1 || it.hasWordYatiAtMatra(reqYati)) : it.hasWordYatiAtMatra(reqYati);
          if (!yWordOk) {
            matrikIssues.push("पंक्ति " + (i + 1) + " में " + reqYati + " मात्रा पर स्पष्ट यति (" + reqYati + "+" + (expM - reqYati) + ") भंग हो रही है।");
          } else if (it.hasConflictingCommaYati(reqYati)) {
            var cPos = (matchedViaOverlong && it.explicitCommaYatiMatrasAlt.length === 1) ? it.explicitCommaYatiMatrasAlt[0] : it.explicitCommaYatiMatras[0];
            scholarlyNotes.push("पंक्ति " + (i + 1) + " — विराम-चिह्न सुझाव: " + reqYati + " मात्रा पर शब्द-सीमा व यति उपलब्ध है; अल्पविराम " + cPos + " मात्रा पर लगा है — स्पष्टता हेतु " + reqYati + " मात्रा के बाद रखें।");
          }
        }
      });
    }
    // Check required charanant strictly across all evaluated charans (using exact resolved sequence when overlong sakin is active)!
    if (reqEnd) {
      evalItems.forEach(function(it, i) {
        var ovItemE = (!isSplit2Matrik && overlongMapS[i]) ? overlongMapS[i] : null;
        var effSeqE = (ovItemE && ovItemE.rawSeq) ? ovItemE.rawSeq : it.rawSeq;
        if (effSeqE.slice(-reqEnd.length) !== reqEnd) {
          matrikIssues.push((isSplit2Matrik ? ("चरण " + (i + 1)) : ("पंक्ति " + (i + 1))) + " का चरणांत ‘" + effSeqE.slice(-reqEnd.length) + "’ है जबकि इस छंद में ‘" + reqEnd + "’ अनिवार्य है।");
        }
      });
    }

    var rhymeLines = isSplit2Matrik ? evalItems.map(function(x) { return x.line; }) : lines;
    var tuk = null;
    var isGenericVidhaHint = (!intent.vidhaHint || /^(?:कविता|छंदबद्ध पद्य)/.test(String(intent.vidhaHint)));
    var isAuto4LineMuktakShape = (!intent.forced && rhymeLines.length === 4 && linesRhyme135(rhymeLines[0], rhymeLines[1], { isUrdu: false }) && !linesRhyme135(rhymeLines[0], rhymeLines[2], { isUrdu: false }) && !linesRhyme135(rhymeLines[2], rhymeLines[3], { isUrdu: false }));
    var isGhazalShapeSam = (rhymeLines.length >= 6 && rhymeLines.length % 2 === 0 && linesRhyme135(rhymeLines[0], rhymeLines[1], { isUrdu: false }) && linesRhyme135(rhymeLines[0], rhymeLines[3], { isUrdu: false }) && !linesRhyme135(rhymeLines[2], rhymeLines[3], { isUrdu: false }));
    if (isRolaOrPairRhyme && isGenericVidhaHint && !isAuto4LineMuktakShape && !isGhazalShapeSam && rhymeLines.length >= 4 && rhymeLines.length % 2 === 0) {
      var idxsPair = rhymeLines.map(function(_, idxR) { return idxR; });
      var rp = analyzeRolaPairRhyme135(rhymeLines, idxsPair, "");
      tuk = { scheme: rp.scheme, radeef: rp.radeef ? ("‘" + rp.radeef + "’") : "युग्म समतुकांत", qafiyas: rp.qafiyas, issues: rp.issues, isChecked: true, isOptional: false };
    } else {
      tuk = checkVidhaRhyme135(rhymeLines, isGenericVidhaHint ? (isAuto4LineMuktakShape ? "मुक्तक" : "") : intent.vidhaHint);
    }
    var detVidha = intent.vidhaHint || ((rhymeLines.length === 4 && tuk.scheme.indexOf("AABA") !== -1) ? "मुक्तक" : ("छंदबद्ध पद्य (" + chName.split(" (")[0] + ")"));
    var exactLineMatchCnt = evalItems.filter(function(it) { return it.orthoMatra === expM || (it.overlongDelta > 0 && expM >= it.orthoMatra && expM <= it.overlongAltMatra); }).length;
    var exactR = isSplit2Matrik ? 1.0 : (exactLineMatchCnt / en);
    var yatiBonus = (reqYati > 0 && countStrictYati(reqYati) === en) ? 20 : 0;
    var endBonus = (reqEnd && countEnd(reqEnd) === en) ? 15 : 0;
    var evScore = Math.round(855 + exactR * 65 + yatiBonus + endBonus - (matrikIssues.length * 16));

    return {
      evidenceScore: evScore,
      evidenceNote: "मात्रा स्थिरता (" + Math.round(exactR * 100) + "% सटीक • " + expM + " मा.)" + (reqYati ? (" + यति (" + reqYati + "+" + (expM - reqYati) + ")") : "") + (reqEnd ? (" + चरणांत (" + reqEnd + ")") : "") + " सूक्ष्म परीक्षण द्वारा प्रमाणित।",
      prosodySystem: "matrik_mukt",
      prosodySystemBadge: "📐 प्रणाली 2: मापनी-मुक्त मात्रिक व्यवस्था — मात्रा-संख्या, यति एवं चरणांत (लघु-गुरु क्रम का बंधन नहीं)",
      isVarnikPure: false, isExactVerified: (matrikIssues.length === 0 && tuk.issues.length === 0), isDominantMatch: true,
      detectedChhand: chName + (isSplit2Matrik ? " — विभाजित अर्धाली रूप" : "") + (!isSplit2Matrik && exactR < 1 ? (" (" + exactLineMatchCnt + "/" + n + " पंक्तियाँ सटीक)") : ""),
      detectedUrduBahar: "", chhandModeLabel: "मापनी-मुक्त सम मात्रिक छंद", maapniFormula: formula, chhandNote: note,
      detectedVidha: detVidha, tukant: tuk, roleMap: roleMap, overlongMap: overlongMapS, varnikIssues: [], matrikIssues: matrikIssues, maapniIssues: [], vidhaIssues: [], scholarlyNotes: scholarlyNotes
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
        lines: lines, origLineIndices: pre.origLineIndices || [], lineAnalyses: la, stanzas: pre.stanzas, excludedMeta: pre.excluded,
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
        lines: lines, origLineIndices: pre.origLineIndices || [], lineAnalyses: la, stanzas: pre.stanzas, excludedMeta: pre.excluded,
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

    // Apply winning roleMap & overlongMap onto lineAnalyses cleanly (ZERO cross-candidate mutation pollution!)
    if (out.roleMap) {
      Object.keys(out.roleMap).forEach(function(k) {
        var idx = parseInt(k, 10);
        if (la[idx]) la[idx].geetRole = out.roleMap[k];
      });
    }
    if (out.overlongMap) {
      Object.keys(out.overlongMap).forEach(function(k) {
        var idxO = parseInt(k, 10);
        var ovRec = out.overlongMap[k];
        if (la[idxO] && ovRec) {
          la[idxO]._usedOverlongAlt = true;
          la[idxO]._resolvedMatra = ovRec.total;
          la[idxO]._resolvedTokens = ovRec.tokens;
          la[idxO]._resolvedRawSeq = ovRec.rawSeq;
        }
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
          : la.slice(0, 8).map(function(x) { return ((x._usedOverlongAlt && x._resolvedMatra) ? x._resolvedMatra : x.orthoMatra) + " मा."; }).join(" • ") + (la.length > 8 ? " …" : ""));

    var finalOut = {
      lines: lines, origLineIndices: pre.origLineIndices || [], lineAnalyses: la, stanzas: pre.stanzas, excludedMeta: pre.excluded,
      evidenceScore: Number(out.evidenceScore || 0),
      prosodySystem: out.prosodySystem, prosodySystemBadge: out.prosodySystemBadge,
      evidenceNote: out.evidenceNote || "",
      isVarnikPure: !!out.isVarnikPure, isExactVerified: !!out.isExactVerified, isDominantMatch: !!out.isDominantMatch,
      detectedChhand: out.detectedChhand, detectedUrduBahar: out.detectedUrduBahar || "",
      chhandModeLabel: out.chhandModeLabel, maapniFormula: out.maapniFormula, chhandNote: out.chhandNote,
      detectedVidha: out.detectedVidha, explicitAuthorGenre: explicitGenre || "",
      tukant: out.tukant, geetStructure: out.geetStructure || null, ghanakshariStructure: out.ghanakshariStructure || null,
      diagnostics: diag, strengths: strengths, scholarlyNotes: out.scholarlyNotes || [], score: score, gradeLabel: gradeLabel, primaryMetricText: primaryMetricText
    };
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.pipe === "function") {
      return window.KC_LIFECYCLE.pipe("analyzeFullPoemOrText:pipe", finalOut, { rawText: rawText, explicitGenre: explicitGenre, explicitTarget: explicitTarget, metaHints: metaHints });
    }
    return finalOut;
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

    var _safeBadge = res.prosodySystemBadge || "📐 काव्य शिल्प विश्लेषण";
    var _safeMetric = res.primaryMetricText || ((res.totalAllMatra || 0) + " मात्राएँ");
    var systemPill = "<div style=\"margin-bottom:9px; padding:7px 11px; border-radius:11px; background:var(--bg); border:1.5px solid var(--gold); font-size:12px; font-weight:700; color:var(--primary);\">" +
      esc(_safeBadge) +
      (res.evidenceNote ? ("<div style=\"margin-top:4px; font-size:11.5px; font-weight:500; color:var(--text-muted);\">🔬 <strong>निर्णय आधार:</strong> " + esc(res.evidenceNote) + "</div>") : "") +
    "</div>";

    var scoreBanner =
      "<div class=\"kc-score-banner\">" +
        "<div style=\"display:flex; align-items:center; gap:11px; min-width:0; flex:1;\">" +
          "<div class=\"kc-score-ring\">" + res.score + "%</div>" +
          "<div style=\"min-width:0;\">" +
            "<div style=\"font-size:11.5px; color:#FCE49C; font-weight:700;\">शिल्प मूल्यांकन स्तर</div>" +
            "<div class=\"font-royal\" style=\"font-size:18px; color:#FFE9A6; line-height:1.25;\">" + esc(res.gradeLabel) + "</div>" +
            "<div style=\"font-size:11.5px; color:rgba(255,249,236,0.9); margin-top:2px;\">" + res.lineAnalyses.length + " काव्य पंक्तियाँ • " + esc(_safeMetric) + " • " + (d.totalIssues ? (d.totalIssues + " सुधार बिंदु") : "शून्य दोष") + "</div>" +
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
          (res.detectedUrduBahar ? ("<div style=\"margin-top:4px; font-size:12px; font-weight:800; color:" + (res.prosodySystem === "urdu_bahar" ? "#15803D" : "var(--gold)") + ";\">" + (res.prosodySystem === "urdu_bahar" ? "🪔 समतुल्य हिन्दी छन्द: " : "🕌 समतुल्य उर्दू बह्र: ") + esc(res.detectedUrduBahar) + "</div>") : "") +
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

    var scholarlyCardHtml = (res.scholarlyNotes && res.scholarlyNotes.length)
      ? ("<div class=\"kc-diag-section all-ok\" style=\"margin-top:10px; border-left-color:var(--gold);\">" +
          "<div class=\"kc-diag-title\"><span style=\"color:var(--primary);\">ℹ️ विद्वतापूर्ण टिप्पणी (उभयमान्य विकल्प व विराम-चिह्न)</span><span class=\"mini-badge\">" + res.scholarlyNotes.length + "</span></div>" +
          "<ul class=\"kc-issue-list\" style=\"color:var(--text);\">" + res.scholarlyNotes.map(function(sn) { return "<li>" + esc(sn) + "</li>"; }).join("") + "</ul>" +
        "</div>")
      : "";

    var linesHtml = res.lineAnalyses.map(function(laItem, idx) {
      var useAltLine = !isVarnik && !isUrdu && !!laItem._usedOverlongAlt && Array.isArray(laItem._resolvedTokens || laItem.overlongAltTokens);
      var toks = isUrdu ? laItem.pronTokens : (useAltLine ? (laItem._resolvedTokens || laItem.overlongAltTokens) : laItem.orthoTokens);
      var resolvedMDisp = useAltLine ? (laItem._resolvedMatra || laItem.overlongAltMatra) : laItem.orthoMatra;
      var roleBadge = laItem.geetRole ? (" <span class=\"mini-badge\" style=\"font-size:10.5px;\">" + esc(laItem.geetRole) + "</span>") : "";
      var metricBadge = isVarnik
        ? ("<span class=\"mini-badge\">" + laItem.varnaCount + " वर्ण</span>")
        : (isUrdu
            ? ("<span class=\"mini-badge\">" + laItem.pronMatra + " वज़्न</span>")
            : (useAltLine
                ? ("<span class=\"mini-badge\">" + resolvedMDisp + " मात्रा (उभयमान्य • पिंगल " + laItem.orthoMatra + ")</span>")
                : ("<span class=\"mini-badge\">" + laItem.orthoMatra + " मात्रा • " + laItem.varnaCount + " वर्ण</span>")));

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

    var htmlOut = "<div class=\"kc-chhand-report-box\">" +
      excludedBanner + systemPill + scoreBanner + idCardHtml + strengthsHtml + tukantCardHtml + archCardHtml + scholarlyCardHtml + diagHtml +
      "<details class=\"kc-details-box\">" +
        "<summary>🔍 पंक्ति-वार " + (isVarnik ? "शुद्ध वर्ण एवं लघु-गुरु" : (isUrdu ? "उच्चारण-आधारित तक़्तीअ व वज़्न" : "मात्रा, लघु-गुरु एवं वर्ण")) + " विस्तार देखें / छिपाएँ (" + res.lineAnalyses.length + " पंक्तियाँ) ▾</summary>" +
        "<div class=\"kc-details-inner\">" + linesHtml + "</div>" +
      "</details>" +
    "</div>";
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.pipe === "function") {
      return window.KC_LIFECYCLE.pipe("buildPoemAnalysisHTML:pipe", htmlOut, { rawText: rawText, explicitGenre: explicitGenre, explicitTarget: explicitTarget, metaHints: metaHints, res: res });
    }
    return htmlOut;
  };

  window.KC_UNIFIED_ENGINE_V136 = true;
})();
