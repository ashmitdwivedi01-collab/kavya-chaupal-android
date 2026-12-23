/* ============================================================================
   KAVYA CHAUPAL v1.0.1 (v95) — UNIFIED DATE/TIME, POEM LANGUAGES,
   TRADITIONAL PANCHAMAKSHAR HINDI ORTHOGRAPHY & BILINGUAL (हिन्दी / English) ENGINE
   - 100% ES5-compatible (zero regex lookbehind), O(1) hash lookup per Devanagari word
   - Syncs kcSetHtmlIfChanged ancestor cache (zero DOM rewrite flicker!)
   - Non-destructive DOM localization (NEVER alters user poems, poet names,
     comments, chats, pinned poem text, or textarea/input values!)
   ============================================================================ */
(function() {
  if (window.__KC_I18N_DATES_V95_LOADED) return;
  window.__KC_I18N_DATES_V95_LOADED = true;

  var LANG_STORAGE_KEY = "kc_app_lang_v1";
  var curLang = "hi";
  try {
    var sv = localStorage.getItem(LANG_STORAGE_KEY);
    if (sv === "en" || sv === "hi") curLang = sv;
  } catch (eLs) {}

  window.kcGetAppLanguage = function() { return curLang; };

  /* ---------------- 1. POEM LANGUAGE CATALOG ---------------- */
  window.KC_POEM_LANGUAGES = [
    { id: "हिन्दी", labelHi: "हिन्दी", labelEn: "Hindi (हिन्दी)" },
    { id: "उर्दू", labelHi: "उर्दू / हिन्दुस्तानी", labelEn: "Urdu / Hindustani" },
    { id: "अवधी", labelHi: "अवधी", labelEn: "Awadhi" },
    { id: "ब्रजभाषा", labelHi: "ब्रजभाषा", labelEn: "Braj Bhasha" },
    { id: "भोजपुरी", labelHi: "भोजपुरी", labelEn: "Bhojpuri" },
    { id: "मैथिली", labelHi: "मैथिली", labelEn: "Maithili" },
    { id: "राजस्थानी", labelHi: "राजस्थानी", labelEn: "Rajasthani" },
    { id: "बुन्देली", labelHi: "बुन्देली", labelEn: "Bundeli" },
    { id: "संस्कृत", labelHi: "संस्कृत", labelEn: "Sanskrit" },
    { id: "पंजाबी", labelHi: "पञ्जाबी", labelEn: "Punjabi" },
    { id: "अंग्रेज़ी", labelHi: "अङ्ग्रेज़ी (English)", labelEn: "English" },
    { id: "अन्य", labelHi: "अन्य भारतीय भाषा", labelEn: "Other Indian Language" }
  ];

  window.kcGetPoemLanguageLabel = function(langId) {
    var raw = String(langId || "हिन्दी").trim() || "हिन्दी";
    var hit = window.KC_POEM_LANGUAGES.find(function(x) { return x.id === raw || x.labelHi === raw; });
    if (!hit) return raw;
    return curLang === "en" ? hit.labelEn : hit.labelHi;
  };

  window.kcBuildPoemLanguageOptionsHTML = function(selectedVal) {
    var sel = String(selectedVal || "हिन्दी").trim() || "हिन्दी";
    return window.KC_POEM_LANGUAGES.map(function(l) {
      var lbl = curLang === "en" ? l.labelEn : l.labelHi;
      return "<option value=\"" + l.id + "\" " + (sel === l.id ? "selected" : "") + ">" + lbl + "</option>";
    }).join("");
  };

  /* ---------------- 2. LOCALE-AWARE DATE & TIME HELPERS ---------------- */
  function toEpochMs(v) {
    if (!v) return 0;
    if (typeof v === "number") return (v > 1500000000000 && v < 2200000000000) ? v : 0;
    if (typeof v === "object") {
      if (typeof v.toMillis === "function") { try { return toEpochMs(v.toMillis()); } catch (eTm) {} }
      if (typeof v.seconds === "number") return toEpochMs(v.seconds * 1000);
      if (v instanceof Date) return toEpochMs(v.getTime());
      return 0;
    }
    var n = Number(v);
    return (!isNaN(n) && n > 1500000000000 && n < 2200000000000) ? n : 0;
  }

  function extractEpochFromId(idStr) {
    var m = String(idStr || "").match(/_(1[6-9]\d{11})(?:_|$)/);
    if (m && m[1]) {
      var n = Number(m[1]);
      if (n > 1600000000000 && n < 2200000000000) return n;
    }
    return 0;
  }

  window.kcResolvePoemPubTs = function(p) {
    if (!p) return 0;
    var ts = toEpochMs(p.publishedAt) || toEpochMs(p.createdAt) || toEpochMs(p.submittedAt);
    if (ts) return ts;
    return extractEpochFromId(p.id);
  };

  window.kcResolvePoetJoinTs = function(pt, poemsList) {
    if (!pt) return 0;
    var ts = toEpochMs(pt.joinedAt) || toEpochMs(pt.createdAt) || toEpochMs(pt.submittedAt);
    if (ts) return ts;
    var fromId = extractEpochFromId(pt.id);
    if (fromId) return fromId;
    var list = Array.isArray(poemsList) ? poemsList : ((window.state && Array.isArray(state.poems)) ? state.poems : []);
    var nm = String(pt.name || "").trim();
    var em = String(pt.ownerEmail || pt.email || "").toLowerCase().trim();
    var earliest = 0;
    for (var i = 0; i < list.length; i++) {
      var pm = list[i];
      if (!pm) continue;
      var match = (em && String(pm.ownerEmail || pm.email || "").toLowerCase().trim() === em) || (nm && String(pm.poet || "").trim() === nm);
      if (match) {
        var pts = window.kcResolvePoemPubTs(pm);
        if (pts && (!earliest || pts < earliest)) earliest = pts;
      }
    }
    return earliest;
  };

  window.kcFormatDateOnly = function(ts, shortMonth) {
    var n = Number(ts || 0);
    if (!n || n < 1500000000000 || isNaN(n)) return "";
    try {
      var loc = curLang === "en" ? "en-IN" : "hi-IN";
      var out = new Date(n).toLocaleDateString(loc, { day: "numeric", month: shortMonth ? "short" : "long", year: "numeric" });
      return curLang === "hi" ? window.kcApplyPanchamaksharHi(out) : out;
    } catch (e) { return ""; }
  };

  window.kcFormatTimeOnly = function(ts) {
    var n = Number(ts || 0);
    if (!n || n < 1500000000000 || isNaN(n)) return "";
    try {
      var loc = curLang === "en" ? "en-IN" : "hi-IN";
      return new Date(n).toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit", hour12: true });
    } catch (e) { return ""; }
  };

  window.kcFormatDateTime = function(ts, shortMonth) {
    var d = window.kcFormatDateOnly(ts, shortMonth);
    var t = window.kcFormatTimeOnly(ts);
    if (!d) return "";
    return t ? (d + " • " + t) : d;
  };

  var _prevFmtTimeHi = window.formatTimeHi;
  window.formatTimeHi = function(ts) {
    var n = Number(ts || 0);
    if (!n || n < 1500000000000 || isNaN(n)) return typeof _prevFmtTimeHi === "function" ? _prevFmtTimeHi(ts) : "";
    return window.kcFormatDateTime(n, true);
  };

  /* ---------------- 3. CLASSICAL PANCHAMAKSHAR HINDI ORTHOGRAPHY ENGINE ----------------
     Strict Sanskritized Devanagari grammar (पारम्परिक मानक):
     - Homorganic stops ONLY: कवर्ग→ङ्, चवर्ग→ञ्, टवर्ग→ण्, तवर्ग→न्, पवर्ग→म्
     - NEVER alters अनुस्वार before य, र, ल, व, श, ष, स, ह (संवाद, संस्था, संस्कृति, संस्करण, संसार, संशोधन, संवेदना, अंश, वंश, सिंह stay 100% pure!)
     - Preserves loanwords (कमेंट, लिंक, सिंक, इंजन, फोंट, बैंक) untouched!
  ------------------------------------------------------------------------------------ */
  var PANCHA_PAIRS = [
    // कवर्ग (ङ्)
    ["अंक", "अङ्क"], ["अंकों", "अङ्कों"], ["पंक", "पङ्क"],
    ["पंक्ति", "पङ्क्ति"], ["पंक्तियाँ", "पङ्क्तियाँ"], ["पंक्तियों", "पङ्क्तियों"],
    ["संगीत", "सङ्गीत"], ["संग्रह", "सङ्ग्रह"], ["संगम", "सङ्गम"], ["संकेत", "सङ्केत"], ["संकेतक", "सङ्केतक"],
    ["संकल्प", "सङ्कल्प"], ["संकलन", "सङ्कलन"], ["संक्षिप्त", "सङ्क्षिप्त"], ["मंगल", "मङ्गल"], ["गंगा", "गङ्गा"],
    ["अलंकार", "अलङ्कार"], ["अलंकारों", "अलङ्कारों"], ["शंका", "शङ्का"], ["शृंखला", "शृङ्खला"], ["श्रृंखला", "शृङ्खला"],
    ["शंकर", "शङ्कर"], ["दिनांक", "दिनाङ्क"], ["मूल्यांकन", "मूल्याङ्कन"], ["अंकन", "अङ्कन"],
    ["अंग्रेज़ी", "अङ्ग्रेज़ी"], ["अंग्रेजी", "अङ्ग्रेज़ी"], ["रंगमंच", "रङ्गमञ्च"], ["तरंग", "तरङ्ग"],
    ["पंचांग", "पञ्चाङ्ग"], ["अंग", "अङ्ग"], ["अंगों", "अङ्गों"], ["रंग", "रङ्ग"], ["रंगों", "रङ्गों"],
    // चवर्ग (ञ्)
    ["मंच", "मञ्च"], ["मंचों", "मञ्चों"], ["मंचीय", "मञ्चीय"], ["पंचमाक्षर", "पञ्चमाक्षर"], ["पंच", "पञ्च"],
    ["संचालन", "सञ्चालन"], ["संचालक", "सञ्चालक"], ["संचार", "सञ्चार"],
    ["व्यंजनांत", "व्यञ्जनान्त"], ["व्यञ्जनांत", "व्यञ्जनान्त"], ["व्यंजन", "व्यञ्जन"], ["व्यंजनों", "व्यञ्जनों"],
    ["चंचल", "चञ्चल"], ["संजीवनी", "सञ्जीवनी"], ["रंजन", "रञ्जन"], ["गुंजन", "गुञ्जन"], ["मंजिल", "मञ्जिल"], ["पंजाबी", "पञ्जाबी"],
    // टवर्ग (ण्)
    ["मंडल", "मण्डल"], ["मंडप", "मण्डप"], ["कुंडलिया", "कुण्डलिया"], ["कुंडलिनी", "कुण्डलिनी"],
    ["खंड", "खण्ड"], ["खंडों", "खण्डों"], ["घंटा", "घण्टा"], ["घंटे", "घण्टे"], ["दंडक", "दण्डक"], ["दंड", "दण्ड"], ["पंडित", "पण्डित"], ["कंठ", "कण्ठ"],
    // तवर्ग (न्)
    ["हिंदी", "हिन्दी"], ["छंद", "छन्द"], ["छंदों", "छन्दों"], ["छंदबद्ध", "छन्दबद्ध"], ["छंदशास्त्र", "छन्दशास्त्र"],
    ["संदेश", "सन्देश"], ["संदेशों", "सन्देशों"], ["अंतरा", "अन्तरा"], ["अंतरे", "अन्तरे"], ["अंतरों", "अन्तरों"],
    ["अंतिम", "अन्तिम"], ["अंत्यानुप्रास", "अन्त्यानुप्रास"], ["अंतर", "अन्तर"], ["अंत", "अन्त"], ["संदर्भ", "सन्दर्भ"], ["संदर्भों", "सन्दर्भों"],
    ["प्रबंधकीय", "प्रबन्धकीय"], ["प्रबंधक", "प्रबन्धक"], ["प्रबंध", "प्रबन्ध"],
    ["संतुलित", "सन्तुलित"], ["संतुलन", "सन्तुलन"], ["स्वतंत्र", "स्वतन्त्र"], ["नियंत्रित", "नियन्त्रित"], ["नियंत्रण", "नियन्त्रण"],
    ["वृंद", "वृन्द"], ["आनंद", "आनन्द"], ["समतुकांत", "समतुकान्त"], ["अतुकांत", "अतुकान्त"], ["तुकांत", "तुकान्त"],
    ["पदांत", "पदान्त"], ["समांत", "समान्त"], ["स्वरांत", "स्वरान्त"], ["चरणांत", "चरणान्त"],
    ["आमंत्रित", "आमन्त्रित"], ["आमंत्रण", "आमन्त्रण"], ["निरंतर", "निरन्तर"], ["पसंदीदा", "पसन्दीदा"],
    ["सुंदर", "सुन्दर"], ["ग्रंथ", "ग्रन्थ"], ["बंधन", "बन्धन"], ["बंध", "बन्ध"],
    ["संबंधित", "सम्बन्धित"], ["संबंध", "सम्बन्ध"], ["अंदर", "अन्दर"], ["मंदिर", "मन्दिर"], ["संध्या", "सन्ध्या"],
    ["चिंतन", "चिन्तन"], ["संतुष्ट", "सन्तुष्ट"], ["अभिनंदन", "अभिनन्दन"], ["वंदन", "वन्दन"], ["हिंदुस्तानी", "हिन्दुस्तानी"], ["बुंदेली", "बुन्देली"],
    // पवर्ग (म्)
    ["संपन्न", "सम्पन्न"], ["संपादित", "सम्पादित"], ["संपादक", "सम्पादक"], ["संपादन", "सम्पादन"],
    ["संपूर्ण", "सम्पूर्ण"], ["संपर्क", "सम्पर्क"], ["प्रारंभिक", "प्रारम्भिक"], ["प्रारंभ", "प्रारम्भ"], ["आरंभ", "आरम्भ"],
    ["स्तंभ", "स्तम्भ"], ["पारंपरिक", "पारम्परिक"], ["परंपरा", "परम्परा"], ["गंभीर", "गम्भीर"],
    ["प्रतिबिंब", "प्रतिबिम्ब"], ["बिंब", "बिम्ब"], ["संभावित", "सम्भावित"], ["संभावना", "सम्भावना"], ["संभव", "सम्भव"],
    ["संबद्ध", "सम्बद्ध"], ["संबोधन", "सम्बोधन"], ["संपत्ति", "सम्पत्ति"], ["संप्रेषण", "सम्प्रेषण"], ["अंबर", "अम्बर"],
    ["सितंबर", "सितम्बर"], ["नवंबर", "नवम्बर"], ["दिसंबर", "दिसम्बर"],
    // v97 Extended Verified Classical Panchamakshar UI Vocabulary (Zero loanwords, zero अंतस्थ/ऊष्म corruption!)
    ["बंद", "बन्द"], ["श्रद्धांजलि", "श्रद्धाञ्जलि"], ["श्रृंगार", "शृङ्गार"], ["शृंगार", "शृङ्गार"],
    ["उपेंद्रवज्रा", "उपेन्द्रवज्रा"], ["इंद्रवज्रा", "इन्द्रवज्रा"], ["इंद्र", "इन्द्र"], ["चंद्र", "चन्द्र"], ["चन्द्रबिंदु", "चन्द्रबिन्दु"], ["चंद्रबिंदु", "चन्द्रबिन्दु"],
    ["जयंती", "जयन्ती"], ["तुरंत", "तुरन्त"], ["भुजंगप्रयात", "भुजङ्गप्रयात"], ["लंबित", "लम्बित"], ["लंबा", "लम्बा"],
    ["पसंद", "पसन्द"], ["संख्या", "सङ्ख्या"], ["मत्तगयंद", "मत्तगयन्द"], ["निमंत्रण", "निमन्त्रण"], ["व्यंग्य", "व्यङ्ग्य"],
    ["पंजीकृत", "पञ्जीकृत"], ["पंजीकरण", "पञ्जीकरण"], ["अंताक्षरी", "अन्ताक्षरी"], ["उल्लंघन", "उल्लङ्घन"],
    ["मंगलकामनाएँ", "मङ्गलकामनाएँ"], ["घंटी", "घण्टी"], ["चुनिंदा", "चुनिन्दा"], ["अत्यंत", "अत्यन्त"],
    ["वसंत", "वसन्त"], ["वसंततिलका", "वसन्ततिलका"], ["नवांकुर", "नवाङ्कुर"], ["सौंदर्य", "सौन्दर्य"],
    ["अनंत", "अनन्त"], ["शांति", "शान्ति"], ["केंद्र", "केन्द्र"], ["केंद्रित", "केन्द्रित"], ["केंद्रीय", "केन्द्रीय"], ["प्रतिबंध", "प्रतिबन्ध"],
    ["संघर्ष", "सङ्घर्ष"], ["आत्ममंथन", "आत्ममन्थन"], ["निबंध", "निबन्ध"], ["सिंदूरी", "सिन्दूरी"],
    ["दिवंगत", "दिवङ्गत"], ["प्रबंधन", "प्रबन्धन"], ["भंडार", "भण्डार"], ["बिंदुवार", "बिन्दुवार"], ["बिंदु", "बिन्दु"],
    ["चंदन", "चन्दन"], ["वंदना", "वन्दना"], ["गंध", "गन्ध"], ["बंधु", "बन्धु"], ["संगठन", "सङ्गठन"], ["संप्रदाय", "सम्प्रदाय"], ["संपदा", "सम्पदा"]
  ];

  var PANCHA_MAP = {};
  for (var pi = 0; pi < PANCHA_PAIRS.length; pi++) {
    PANCHA_MAP[PANCHA_PAIRS[pi][0]] = PANCHA_PAIRS[pi][1];
  }
  var DEVA_WORD_RE = /[\u0900-\u097F]+/g;

  window.kcApplyPanchamaksharHi = function(str) {
    var s = String(str || "");
    if (!s || s.indexOf("\u0902") === -1) return s;
    return s.replace(DEVA_WORD_RE, function(w) { return PANCHA_MAP[w] || w; });
  };

  /* ---------------- 4. COMPREHENSIVE ENGLISH UI DICTIONARY (hi -> en) ---------------- */
  var EN_PAIRS = [
    // v97 Complete Home, Story Bar, Folders, Manch Hub, Kavya Kosh, About, Privacy & Modals EN Coverage
    ["✦ सारस्वत काव्य मंच ✦", "✦ Literary Poetry Stage ✦"],
    ["✦ सारस्वत काव्य मञ्च ✦", "✦ Literary Poetry Stage ✦"],
    ["शब्द जहाँ संवाद बनें • भाव जहाँ उत्सव", "Where Words Spark Dialogue • Where Emotion Celebrates"],
    ["शब्द जहाँ संवाद बनें, और भाव जहाँ उत्सव…", "Where Words Spark Dialogue, and Emotion Celebrates…"],
    ["शब्द जहाँ संवाद बनें, छंद जहाँ शास्त्रीय लय पाएँ और भाव जहाँ साहित्यिक उत्सव बन जाएँ।", "Where words spark dialogue, meters find classical rhythm, and emotions become a literary celebration."],
    ["शब्द जहाँ संवाद बनें, छन्द जहाँ शास्त्रीय लय पाएँ और भाव जहाँ साहित्यिक उत्सव बन जाएँ।", "Where words spark dialogue, meters find classical rhythm, and emotions become a literary celebration."],
    ["हिंदी साहित्य का गौरवशाली सारस्वत आँगन", "The Celebrated Courtyard of Hindi Literature"],
    ["हिन्दी साहित्य का गौरवशाली सारस्वत आँगन", "The Celebrated Courtyard of Hindi Literature"],
    ["📚 काव्य कोष (सभी कवि व रचनाएँ)", "📚 Library (All Poets & Works)"],
    ["🏛️ प्रमुख प्रकोष्ठ (त्वरित प्रवेश)", "🏛️ Featured Chambers (Quick Access)"],
    ["📂 सभी प्रकोष्ठ एवं उपकरण (फ़ोल्डर व्यवस्था)", "📂 All Chambers & Tools (Organized Folders)"],
    ["3 फ़ोल्डर • 13 सेवाएँ", "3 Folders • 13 Services"],
    ["📁 साहित्य, शब्दकोश एवं लेखन उपकरण", "📁 Literature, Dictionary & Writing Tools"],
    ["📁 लाइव, वीडियो एवं संवाद कक्ष", "📁 Live, Video & Conversation Rooms"],
    ["📁 मंच, पुस्तकें, प्रतियोगिता व अलर्ट", "📁 Events, Books, Contests & Alerts"],
    ["📁 मञ्च, पुस्तकें, प्रतियोगिता व अलर्ट", "📁 Events, Books, Contests & Alerts"],
    ["📖 हिंदी–उर्दू महा-शब्दकोश", "📖 Hindi–Urdu Maha-Shabdakosh"],
    ["📖 हिन्दी–उर्दू महा-शब्दकोश", "📖 Hindi–Urdu Maha-Shabdakosh"],
    ["⚖️ छंद, मापनी व अरूज़ गणक", "⚖️ Meter, Maapni & Arooz Lab"],
    ["⚖️ छन्द, मापनी व अरूज़ गणक", "⚖️ Meter, Maapni & Arooz Lab"],
    ["✨ न्यूरो-AI कवर व सहायक", "✨ Neuro-AI Cover & Assistant"],
    ["📜 चौपाल चयनित साहित्य", "📜 Chaupal Curated Literature"],
    ["🔤 काव्य अंताक्षरी", "🔤 Poetry Antakshari"],
    ["🔤 काव्य अन्ताक्षरी", "🔤 Poetry Antakshari"],
    ["🪔 स्वर-सभा ध्वनि-मण्डप", "🪔 Swar-Sabha Live Audio Stage"],
    ["📞 चौपाल सोशल (चैट व कॉल)", "📞 Chaupal Social (Chat & Calls)"],
    ["🎙️ चौपाल वीडियो स्टूडियो", "🎙️ Chaupal Video Studio"],
    ["🎬 लाइव व वीडियो गैलरी", "🎬 Live & Video Gallery"],
    ["📅 आगामी काव्य कार्यक्रम", "📅 Upcoming Poetry Events"],
    ["📚 ई-पुस्तक लाइब्रेरी", "📚 E-Book Library"],
    ["🏆 काव्यपाठ प्रतियोगिता", "🏆 Recitation Competition"],
    ["🔔 फ़ोन अलर्ट व ऐप सेटअप", "🔔 Phone Alerts & App Setup"],
    ["🌟 आज का साहित्यिक विशेष (जयंती • पहेली • गौरव-स्तंभ)", "🌟 Today's Literary Specials (Birthdays • Riddle • Hall of Honor)"],
    ["🌟 आज का साहित्यिक विशेष (जयन्ती • पहेली • गौरव-स्तम्भ)", "🌟 Today's Literary Specials (Birthdays • Riddle • Hall of Honor)"],
    ["🌟 आज का साहित्यिक विशेष", "🌟 Today's Literary Specials"],
    ["🎂 आज की साहित्यकार जयंती व जन्मदिन", "🎂 Literary Birthdays & Tributes Today"],
    ["🎂 आज की साहित्यकार जयन्ती व जन्मदिन", "🎂 Literary Birthdays & Tributes Today"],
    ["🧩 आज की काव्य-पहेली व दोहा-पूर्ति", "🧩 Daily Poetry Riddle & Couplet Quiz"],
    ["👑 चौपाल गौरव-स्तंभ (शीर्ष कवि व रचनाएँ)", "👑 Chaupal Hall of Honor (Top Poets & Works)"],
    ["👑 चौपाल गौरव-स्तम्भ (शीर्ष कवि व रचनाएँ)", "👑 Chaupal Hall of Honor (Top Poets & Works)"],
    ["✍️ रचना पोस्ट करें या मेरा कॉर्नर खोलें", "✍️ Publish Your Work or Open My Corner"],
    ["🎛️ विधा, भाव एवं कवि अनुसार फ़िल्टर चुनें", "🎛️ Filter by Genre, Mood & Poet"],
    ["खोलें / समेटें ▾", "Expand / Collapse ▾"],
    ["खोलें ▾", "Open ▾"],
    ["❖ विधा अनुसार", "❖ By Genre"],
    ["❖ कवि अनुसार", "❖ By Poet"],
    ["सभी देखें", "View All"],
    ["✦ चौपाल साहित्य — चयनित रचनाएँ", "✦ Chaupal Sahitya — Curated Works"],
    ["✦ संपूर्ण साहित्य भंडार • सभी रचनाकार व कृतियाँ", "✦ Complete Literary Archive • All Poets & Works"],
    ["✦ सम्पूर्ण साहित्य भण्डार • सभी रचनाकार व कृतियाँ", "✦ Complete Literary Archive • All Poets & Works"],
    ["काव्य कोष — कवि एवं रचनाएँ", "Library — Poets & Works"],
    ["काव्य कोष — कवि व रचनाएँ", "Library — Poets & Works"],
    ["मंच पर प्रकाशित सभी कवियों की समस्त रचनाएँ, विधा व भाव के अनुसार", "All published works across genres, moods, and languages"],
    ["मञ्च पर प्रकाशित सभी कवियों की समस्त रचनाएँ, विधा व भाव के अनुसार", "All published works across genres, moods, and languages"],
    ["✒️ काव्य चौपाल के सभी रचनाकार", "✒️ All Poets of Kavya Chaupal"],
    ["✦ काव्य कोष • रचनाकार व कृतियाँ", "✦ Library • Poets & Works"],
    ["✒️ अपनी कवि प्रोफ़ाइल एवं चित्र जोड़ें", "✒️ Create Your Poet Profile & Photo"],
    ["कवि चित्र, बिंदुवार परिचय व अपना निजी कॉर्नर बनाएँ।", "Add your portrait, bio details, and personal literary corner."],
    ["कवि चित्र, बिन्दुवार परिचय व अपना निजी कॉर्नर बनाएँ।", "Add your portrait, bio details, and personal literary corner."],
    ["✒️ काव्य चौपाल के रचनाकार", "✒️ Poets of Kavya Chaupal"],
    ["❖ काव्य चौपाल का भव्य रचनात्मक प्रकोष्ठ ❖", "❖ Creative Chambers of Kavya Chaupal ❖"],
    ["🎭 चौपाल मंच एवं स्टूडियो", "🎭 Chaupal Stage & Studio"],
    ["🎭 चौपाल मञ्च एवं स्टूडियो", "🎭 Chaupal Stage & Studio"],
    ["अपना मनचाहा प्रकोष्ठ चुनें — हर प्रकोष्ठ पूर्ण स्क्रीन पर भव्यता के साथ खुलता है।", "Choose a chamber below — each opens in a dedicated full-screen studio."],
    ["चौपाल स्टूडियो प्रो", "Chaupal Studio Pro"],
    ["HD वीडियो रिकॉर्डिंग, 10 भव्य फ़्रेम, टेलीप्रॉम्प्टर व लाइव मंच", "HD Video Recording, 10 Frames, Teleprompter & Live Stage"],
    ["HD वीडियो रिकॉर्डिंग, 10 भव्य फ़्रेम, टेलीप्रॉम्प्टर व लाइव मञ्च", "HD Video Recording, 10 Frames, Teleprompter & Live Stage"],
    ["अरूज़ व छंद गणक", "Arooz & Meter Lab"],
    ["अरूज़ व छन्द गणक", "Arooz & Meter Lab"],
    ["मात्रा, बहर, तक्तीअ, तुकांत व सटीक विधा विश्लेषण", "Matra, Bahar, Taqti, Rhyme & Genre Analysis"],
    ["मात्रा, बहर, तक्तीअ, तुकान्त व सटीक विधा विश्लेषण", "Matra, Bahar, Taqti, Rhyme & Genre Analysis"],
    ["वीडियो एवं लाइव", "Video & Live"],
    ["सजीव कवि सम्मेलन, प्रस्तुतियाँ व काव्य रील्स", "Live Kavi Sammelan, Recitations & Poetry Reels"],
    ["आगामी कार्यक्रम", "Upcoming Events"],
    ["काव्य गोष्ठी, कार्यशाला व लाइव आयोजन सूची", "Poetry Meets, Workshops & Live Schedule"],
    ["काव्य प्रतियोगिता", "Poetry Contests"],
    ["स्वरचित काव्यपाठ प्रतियोगिता, नियम व विजेता", "Original Recitation Contests, Rules & Winners"],
    ["ई-पुस्तक लाइब्रेरी", "E-Book Library"],
    ["साहित्यिक PDF ग्रंथ व सजीव पेज-फ़्लिप पाठक", "Literary PDF Books & Page-Flip Reader"],
    ["साहित्यिक PDF ग्रन्थ व सजीव पेज-फ़्लिप पाठक", "Literary PDF Books & Page-Flip Reader"],
    ["काव्य अंताक्षरी", "Poetry Antakshari"],
    ["काव्य अन्ताक्षरी", "Poetry Antakshari"],
    ["अक्षर चुनें और उस अक्षर की श्रेष्ठ रचनाएँ पढ़ें", "Pick a letter and discover top poems starting with it"],
    ["हिंदी-उर्दू अर्थ, पर्यायवाची, विलोम व अरूज़ वज़न", "Hindi-Urdu Meanings, Synonyms, Antonyms & Arooz Weights"],
    ["हिन्दी-उर्दू अर्थ, पर्यायवाची, विलोम व अरूज़ वज़न", "Hindi-Urdu Meanings, Synonyms, Antonyms & Arooz Weights"],
    ["← मंच पर वापस", "← Back to Stage"],
    ["← मञ्च पर वापस", "← Back to Stage"],
    ["🎭 चौपाल मंच", "🎭 Chaupal Stage"],
    ["🎭 चौपाल मञ्च", "🎭 Chaupal Stage"],
    ["✉️ एडमिन टीम से सीधा संवाद", "✉️ Contact Editorial Team"],
    ["किसी भी सुझाव, गोष्ठी सहभागिता या सहायता के लिए एडमिन मण्डल को संदेश भेजें।", "Message the editorial team for suggestions, events, or support."],
    ["किसी भी सुझाव, गोष्ठी सहभागिता या सहायता के लिए एडमिन मण्डल को सन्देश भेजें।", "Message the editorial team for suggestions, events, or support."],
    ["संदेश भेजें →", "Send Message →"],
    ["सन्देश भेजें →", "Send Message →"],
    ["👑 प्रबन्धकीय एवं संचालक मण्डल", "👑 Editorial & Organizing Board"],
    ["👑 प्रबन्धकीय एवं सञ्चालक मण्डल", "👑 Editorial & Organizing Board"],
    ["साहित्यिक परिवार एवं मंच • संस्करण v1.0.1", "Literary Community & Stage • Version v1.0.1"],
    ["साहित्यिक परिवार एवं मञ्च • संस्करण v1.0.1", "Literary Community & Stage • Version v1.0.1"],
    ["📲 ऐप साझा करें", "📲 Share App"],
    ["✨ भव्य ओपनिंग देखें", "✨ Watch Welcome Intro"],
    ["📜 काव्य चौपाल का परिचय", "📜 About Kavya Chaupal"],
    ["🌐 हमसे अन्य प्लेटफ़ॉर्म पर भी जुड़ें", "🌐 Connect With Us Elsewhere"],
    ["🛡️ गोपनीयता नीति, शर्तें एवं सुरक्षा केंद्र", "🛡️ Privacy, Terms & Safety Center"],
    ["🛡️ गोपनीयता नीति, शर्तें एवं सुरक्षा केन्द्र", "🛡️ Privacy, Terms & Safety Center"],
    ["📜 गोपनीयता नीति", "📜 Privacy Policy"],
    ["⚖️ सेवा की शर्तें", "⚖️ Terms of Service"],
    ["👶 बाल सुरक्षा नीति", "👶 Child Safety Policy"],
    ["🚫 ब्लॉक सूची", "🚫 Blocked List"],
    ["🗑️ मेरा खाता स्थायी रूप से हटाएँ", "🗑️ Permanently Delete My Account"],
    ["🔄 ऐप संस्करण एवं अपडेट जानकारी", "🔄 App Version & Update Info"],
    ["वर्तमान संस्करण:", "Current Version:"],
    ["⏳ अपडेट डाउनलोड हो रहा है…", "⏳ Downloading Update…"],
    ["🔍 अपडेट जाँचें", "🔍 Check Updates"],
    ["⬇️ अभी अपडेट करें", "⬇️ Update Now"],
    ["📢 सभी को अपडेट सूचना भेजें", "📢 Notify All About Update"],
    ["♥ आपकी पसंदीदा रचनाएँ", "♥ Your Favorite Works"],
    ["♥ आपकी पसन्दीदा रचनाएँ", "♥ Your Favorite Works"],
    ["← मुख्य मंच", "← Back to Home"],
    ["← मुख्य मञ्च", "← Back to Home"],
    ["👁️ प्रविष्टि का पूर्ण प्रिव्यू", "👁️ Full Entry Preview"],
    ["📖 पुस्तक पाठ", "📖 Book Reader"],
    ["🔔 सूचनाएँ एवं अपडेट", "🔔 Notifications & Updates"],
    ["🎬 वीडियो जोड़ें / संपादित करें", "🎬 Add / Edit Video"],
    ["🎬 वीडियो जोड़ें / सम्पादित करें", "🎬 Add / Edit Video"],
    ["🎬 काव्य चौपाल प्रसारण", "🎬 Kavya Chaupal Broadcast"],
    ["✍️ रचना एवं सदस्य प्रोफ़ाइल", "✍️ Publish & Member Profile"],
    ["🎨 सारस्वत भाव-कार्ड स्टूडियो", "🎨 Quote Card Studio"],
    ["✨ AI काव्य-सहायक (चित्र एवं प्रश्न)", "✨ AI Poetry Assistant (Art & Q&A)"],
    ["🔔 सूचनाएँ एवं कॉल घंटी चालू करें", "🔔 Enable Alerts & Call Ringtone"],
    ["🔔 सूचनाएँ एवं कॉल घण्टी चालू करें", "🔔 Enable Alerts & Call Ringtone"],
    ["✏️ छंद / बह्र संपादक", "✏️ Meter / Bahar Editor"],
    ["✏️ छन्द / बह्र सम्पादक", "✏️ Meter / Bahar Editor"],
    ["✨ साहित्यिक कोष प्रविष्टि", "✨ Literary Archive Entry"],
    ["🏛️ मेरा खाता एवं त्वरित सेवाएँ", "🏛️ My Account & Quick Services"],
    ["सोशल कॉल", "Social Calls"],
    ["जयंती विशेष", "Birthdays"],
    ["जयन्ती विशेष", "Birthdays"],
    ["काव्य-पहेली", "Poetry Quiz"],
    ["गौरव-स्तंभ", "Honors"],
    ["गौरव-स्तम्भ", "Honors"],
    ["अरूज़ 185", "Arooz 185"],
    ["शब्दकोश", "Dictionary"],
    ["न्यूरो-AI", "Neuro-AI"],
    ["ई-पुस्तकें", "E-Books"],
    ["ध्वनि-मण्डप", "Audio Stage"],
    ["चौपाल सोशल", "Chaupal Social"],
    ["चैट व कॉल", "Chat & Calls"],
    ["छंद, मापनी", "Meter & Maapni"],
    ["छन्द, मापनी", "Meter & Maapni"],
    ["व अरूज़", "& Arooz"],
    ["5 सेवाएँ ▾", "5 Tools ▾"],
    ["4 सेवाएँ ▾", "4 Tools ▾"],
    ["3 फ़ोल्डर", "3 Folders"],
    ["काव्य पाठ", "Poetry Reader"],
    ["फ़िल्टर", "Filters"],
    ["काव्य चौपाल का सजीव काव्य ऑडियो मंच • रिकॉर्डिंग, रिप्ले व डाउनलोड सहित", "Kavya Chaupal Live Poetry Audio Stage • Recording, Replay & Download"],
    ["काव्य चौपाल का सजीव काव्य ऑडियो मञ्च • रिकॉर्डिंग, रिप्ले व डाउनलोड सहित", "Kavya Chaupal Live Poetry Audio Stage • Recording, Replay & Download"],
    ["किसी भी प्रतिभागी पर टैप कर उन्हें सह-सूत्रधार बनाएँ, मौन करें या सभा से हटाएँ।", "Tap any participant to make Co-Host, mute, or remove from Sabha."],
    ["अपना कॉर्नर बनाने व रचना पोस्ट करने हेतु लॉगिन करें", "Sign in to open your Corner and publish poetry"],
    ["सभी रचनाओं में कविता, कवि, भाव या विधा खोजें...", "Search poems by title, poet, mood, or genre..."],
    ["कवि का नाम, विधा या शहर खोजें...", "Search poet by name, genre, or city..."],
    ["रचना का शीर्षक, कवि या विधा खोजें…", "Search poem title, poet, or genre…"],
    ["रचना पर अपनी भावपूर्ण टिप्पणी लिखें...", "Write your thoughtful comment on this piece..."],
    ["पहली टिप्पणी लिखकर रचनाकार का उत्साहवर्धन करें।", "Be the first to encourage the poet with a comment."],
    ["अभी कोई स्वर-सभा सजीव नहीं है — नीचे से नई स्वर-सभा आरम्भ करें 🪔", "No live Swar-Sabha right now — start a new session below 🪔"],
    ["अभी कोई स्वर-सभा सजीव नहीं है — नीचे से नई स्वर-सभा आरंभ करें 🪔", "No live Swar-Sabha right now — start a new session below 🪔"],
    ["समाप्त हुई स्वर-सभाओं की ऑडियो रिकॉर्डिंग, रिप्ले प्लेयर और डाउनलोड बटन यहाँ स्वतः सुरक्षित रहेंगे।", "Recordings, replay players, and downloads of completed Swar-Sabha sessions appear here automatically."],
    ["श्रोता जुड़ रहे हैं — ऊपर ‘📲 निमंत्रण’ से लिंक साझा करें।", "Listeners are joining — share the invite link above."],
    ["श्रोता जुड़ रहे हैं — ऊपर ‘📲 निमन्त्रण’ से लिंक साझा करें।", "Listeners are joining — share the invite link above."],
    ["काव्य-मंच (सूत्रधार, सह-सूत्रधार व वाचक", "Poetry Stage (Host, Co-Host & Speakers"],
    ["काव्य-मञ्च (सूत्रधार, सह-सूत्रधार व वाचक", "Poetry Stage (Host, Co-Host & Speakers"],
    ["इस सभा के रिकॉर्डेड काव्यपाठ", "Recorded Recitations in This Sabha"],
    ["रिकॉर्ड किए गए काव्यपाठ", "Recorded Recitations"],
    ["मंच इंजन (SFU)", "Stage Engine (SFU)"],
    ["मञ्च इंजन (SFU)", "Stage Engine (SFU)"],
    ["श्रोता इंजन (SFU)", "Listener Engine (SFU)"],
    ["सभा संगीत सजीव:", "Live Sabha Music:"],
    ["सभा सङ्गीत सजीव:", "Live Sabha Music:"],
    ["रचना सीधे प्रकाशित करें व भाव चित्र बनाएँ", "Publish Directly & Create Art Cover"],
    ["रचना सीधे अपडेट करें", "Update Piece Directly"],
    ["प्रोफ़ाइल व कवि चित्र सहेजें", "Save Profile & Photo"],
    ["मेरी प्रोफ़ाइल व कवि चित्र संपादित करें", "Edit My Profile & Photo"],
    ["मेरी प्रोफ़ाइल व कवि चित्र सम्पादित करें", "Edit My Profile & Photo"],
    ["नई प्रोफ़ाइल बनाएँ (कवि चित्र सहित)", "Create New Profile (with Photo)"],
    ["प्रोफ़ाइल बनाएँ / बदलें", "Create / Edit Profile"],
    ["कवि कॉर्नर व रचनाएँ देखें", "View Poet Corner & Works"],
    ["भाव चित्र गैलरी में सेव करें", "Save Art Cover to Gallery"],
    ["भाव-कार्ड स्टूडियो", "Quote Card Studio"],
    ["कठिन शब्दों के अर्थ (वैकल्पिक — कविता से पृथक दिखेगा)", "Glossary / Word Meanings (Optional — shown separately)"],
    ["संपूर्ण रचना (केवल कविता की पंक्तियाँ) *", "Full Composition (Poem lines only) *"],
    ["सम्पूर्ण रचना (केवल कविता की पङ्क्तियाँ) *", "Full Composition (Poem lines only) *"],
    ["विधा चुनें (काव्य एवं गद्य ड्रॉप-डाउन) *", "Select Genre (Poetry & Prose) *"],
    ["मुख्य भाव चुनें (स्वतः भाव चित्र हेतु) *", "Select Primary Mood (for Auto Cover) *"],
    ["रचना की भाषा चुनें *", "Select Composition Language *"],
    ["रचना की भाषा *", "Composition Language *"],
    ["कविता फ़ॉन्ट शैली चुनें", "Select Poetry Font Style"],
    ["रचना का शीर्षक *", "Composition Title *"],
    ["आपका निजी साहित्यिक कॉर्नर", "Your Personal Literary Corner"],
    ["चौपाल साहित्य की चयनित रचनाएँ", "Curated Chaupal Sahitya Works"],
    ["संपूर्ण प्रकाशित रचनाएँ", "All Published Works"],
    ["सम्पूर्ण प्रकाशित रचनाएँ", "All Published Works"],
    ["पाठक भाव-टिप्पणी", "Reader Comments"],
    ["टिप्पणी प्रकाशित करें", "Post Comment"],
    ["पसंदीदा रचनाएँ", "Favorite Works"],
    ["पसन्दीदा रचनाएँ", "Favorite Works"],
    ["काव्य-सहायक स्टूडियो", "AI Poetry Assistant"],
    ["महा-शब्दकोश", "Maha-Shabdakosh (Dictionary)"],
    ["चौपाल सोशल कॉल", "Chaupal Social & Calls"],
    ["चौपाल चैट खोलें", "Open Chaupal Chat"],
    ["अलर्ट व सूचनाएँ", "Alerts & Notifications"],
    ["दिन / रात्रि थीम", "Light / Dark Theme"],
    ["अभी ऑनलाइन सदस्य:", "Members Online Now:"],
    ["गूगल से लॉगिन करें", "Sign in with Google"],
    ["प्रोफ़ाइल बनाएँ", "Create Profile"],
    ["प्रोफ़ाइल शेयर", "Share Profile"],
    ["रिपोर्ट / ब्लॉक", "Report / Block"],
    ["सजीव स्वर-सभाएँ", "Live Swar-Sabha Sessions"],
    ["विगत स्वर-सभाएँ", "Past Swar-Sabha Archive"],
    ["नई स्वर-सभा आरम्भ करें", "Start New Swar-Sabha"],
    ["नई स्वर-सभा आरंभ करें", "Start New Swar-Sabha"],
    ["ऑडियो डाउनलोड करें", "Download Audio"],
    ["काव्य चौपाल से जुड़े:", "Joined Kavya Chaupal:"],
    ["मंच से जुड़ाव", "Joined Platform"],
    ["मञ्च से जुड़ाव", "Joined Platform"],
    ["प्रकाशित:", "Published:"],
    ["अद्यतन:", "Updated:"],
    ["आरम्भ:", "Started:"],
    ["आरंभ:", "Started:"],
    ["अवधि:", "Duration:"],
    ["भाषा:", "Language:"],
    ["सभी भाषाएँ", "All Languages"],
    ["सभी विधाएँ", "All Genres"],
    ["सभी रचनाकार", "All Poets"],
    ["सभी रचनाएँ", "All Works"],
    ["सभी कवि", "All Poets"],
    ["इनकी समस्त रचनाएँ", "All Works by This Poet"],
    ["साहित्यिक परिचय", "Literary Biography"],
    ["प्रबन्धकीय एवं साहित्यिक परिचय", "Editorial & Literary Profile"],
    ["मेरे लिए बंद", "Mute for Me"],
    ["मेरे लिए चालू", "Unmute for Me"],
    ["सबके लिए बंद", "Stop for All"],
    ["सबको मौन", "Mute All"],
    ["अनुरोध: ON", "Requests: ON"],
    ["अनुरोध: OFF", "Requests: OFF"],
    ["ध्वनि: ON", "SFX: ON"],
    ["ध्वनि: OFF", "SFX: OFF"],
    ["REC रोकें", "Stop REC"],
    ["रिकॉर्ड शुरू", "Start REC"],
    ["मंच खोलें", "Open Stage"],
    ["मञ्च खोलें", "Open Stage"],
    ["पुनः जुड़ें", "Rejoin"],
    ["पुनः सुनें", "Replay"],
    ["ऑडियो कॉल", "Audio Call"],
    ["वीडियो कॉल", "Video Call"],
    ["चैट खोलें", "Open Chat"],
    ["मेरा कॉर्नर", "My Corner"],
    ["रचना पोस्ट करें", "Publish Work"],
    ["रचना लिखें", "Write Work"],
    ["रचना संपादित करें", "Edit Work"],
    ["रचना सम्पादित करें", "Edit Work"],
    ["नई रचना पोस्ट करें", "Publish New Work"],
    ["नई रचना प्रकाशित करें", "Publish New Work"],
    ["प्रोफ़ाइल व चित्र", "Profile & Photo"],
    ["चौपाल साहित्य", "Chaupal Sahitya"],
    ["काव्य चौपाल", "Kavya Chaupal"],
    ["काव्य दरबार", "Home"],
    ["काव्य कोष", "Library"],
    ["छन्द-गणक", "Meter Lab"],
    ["छंद-गणक", "Meter Lab"],
    ["स्वर-सभा", "Swar-Sabha"],
    ["स्टूडियो", "Studio"],
    ["श्रोता-वृन्द", "Listeners"],
    ["श्रोता-वृंद", "Listeners"],
    ["सूत्रधार", "Host"],
    ["सह-सूत्रधार", "Co-Host"],
    ["काव्य-वाचक", "Speaker"],
    ["वाचक", "Speaker"],
    ["श्रोता", "Listener"],
    ["सजीव", "LIVE"],
    ["स्पीकर", "Speaker"],
    ["विस्तार", "Expand"],
    ["सेटअप", "Tools"],
    ["बंद करें", "Close"],
    ["बन्द करें", "Close"],
    ["आवाज़", "Audio"],
    ["संगीत", "Music"],
    ["सङ्गीत", "Music"],
    ["शेयर", "Share"],
    ["सिंक", "Sync"],
    ["रिफ़्रेश", "Refresh"],
    ["डाउनलोड", "Download"],
    ["कॉपी", "Copy"],
    ["पसंदीदा", "Favorite"],
    ["पसन्दीदा", "Favorite"],
    ["सहेजा गया", "Saved"],
    ["रिपोर्ट", "Report"],
    ["लॉगआउट", "Sign Out"],
    ["लॉगिन", "Sign In"],
    ["रद्द करें", "Cancel"],
    ["हटाएँ", "Remove"],
    ["संपादित", "Edit"],
    ["सम्पादित", "Edit"],
    ["अपडेट करें", "Update"],
    ["प्रकाशित करें", "Publish"],
    ["खोजें", "Search"],
    ["सूचनाएँ", "Notifications"],
    ["फ़ॉलोअर्स", "Followers"],
    ["फ़ॉलोइंग", "Following"],
    ["फ़ॉलो करें", "Follow"],
    ["रचनाएँ", "Works"],
    ["पाठक", "Views"],
    ["बार देखा गया", "views"],
    ["टैप: म्यूट", "Tap: Mute"],
    ["नियंत्रण", "Controls"],
    ["नियन्त्रण", "Controls"],
    ["मंच पाठ", "Teleprompter"],
    ["मञ्च पाठ", "Teleprompter"],
    ["महफ़िल धुन", "Mehfil Music"],
    ["धुन चल रही है", "Music Playing"],
    ["वाह-वाह", "Bravo"],
    ["अद्भुत", "Superb"],
    ["जन्म स्थान", "Birthplace"],
    ["वर्तमान स्थान", "Location"],
    ["शिक्षा", "Education"],
    ["भूमिका / सम्प्रति", "Role"],
    ["मुख्य विधाएँ", "Primary Genres"],
    ["प्रकाशित कृतियाँ", "Publications"],
    ["प्रमुख सम्मान", "Awards"],
    ["सङ्क्षिप्त परिचय", "Short Bio"],
    ["संक्षिप्त परिचय", "Short Bio"],
    ["क्लाउड सुरक्षित ✓", "Cloud Saved ✓"],
    ["एडमिन स्टूडियो", "Admin Studio"],
    ["काव्य-पट्ट", "Pinned Poem"],
    ["1-क्लिक लाइव", "1-Tap Live"],
    ["माइक बंद", "Mic Off"],
    ["3-मि", "3m"],
    ["अनुरोध", "Requests"],
    ["मुख्य पृष्ठ", "Home"]
  ];

  // Short button-only UI labels: translated ONLY when the entire label (ignoring leading/trailing emoji/arrows/spaces) matches!
  // Prevents corrupting longer sentences (e.g. "शीर्षक और रचना" will NEVER turn "और" into "More"!)
  var EN_EXACT_ONLY = {
    "और": "More",
    "कान": "Earpiece",
    "लघु": "Mini",
    "बाहर": "Leave",
    "समाप्त": "End",
    "बंद": "Close",
    "बन्द": "Close",
    "चालू": "Live",
    "मौन": "Muted",
    "हाथ": "Hand",
    "कविता": "Poem",
    "जुड़ें": "Join",
    "सुनें": "Play",
    "पढ़ें": "Read",
    "वापस": "Back",
    "नमन": "Respect",
    "दीप": "Lamp",
    "उत्तम": "Great",
    "वाह": "Wah",
    "जन्म": "Born",
    "विशेष": "Highlights",
    "मंच": "Stage",
    "मञ्च": "Stage",
    "अंतिम": "Final",
    "अन्तिम": "Final",
    "संवाद": "Chat",
    "होम": "Home",
    "परिचय": "About",
    "लिखें": "Write",
    "कवि": "Poets",
    "चौपाल": "Chaupal",
    "आज!": "Today!",
    "सक्रिय": "Active"
  };

  var EN_EXACT = {};
  EN_PAIRS.forEach(function(p) { EN_EXACT[p[0]] = p[1]; });
  var EN_SORTED = EN_PAIRS.slice().sort(function(a, b) { return b[0].length - a[0].length; });

  function isDevaCharCode(c) {
    return c >= 0x0900 && c <= 0x097F;
  }

  // Strict Devanagari word-boundary replacer (100% ES5, NEVER splits a Hindi word in half!)
  function replaceDevaWholePhrase(str, hi, en) {
    var idx = str.indexOf(hi);
    if (idx === -1) return str;
    var out = "";
    var last = 0;
    var hLen = hi.length;
    while (idx !== -1) {
      var prevDeva = (idx > 0) && isDevaCharCode(str.charCodeAt(idx - 1));
      var nextDeva = (idx + hLen < str.length) && isDevaCharCode(str.charCodeAt(idx + hLen));
      if (!prevDeva && !nextDeva) {
        out += str.slice(last, idx) + en;
        last = idx + hLen;
      }
      idx = str.indexOf(hi, idx + hLen);
    }
    if (last === 0) return str;
    return out + str.slice(last);
  }

  window.kcTranslateUiToEn = function(str) {
    var s = String(str || "");
    if (!s || !/[\u0900-\u097F]/.test(s)) return s;
    var trimmed = s.trim();
    if (EN_EXACT[trimmed]) return s.replace(trimmed, EN_EXACT[trimmed]);
    if (EN_EXACT_ONLY[trimmed]) return s.replace(trimmed, EN_EXACT_ONLY[trimmed]);
    // Also match emoji/arrow-prefixed single button labels like "🚪 बाहर", "👂 कान", "▶️ सुनें", "← वापस", "पढ़ें →"
    var coreM = trimmed.match(/^([^\u0900-\u097F]*)([\u0900-\u097F][^\u0900-\u097F]*[\u0900-\u097F]|[\u0900-\u097F]+)([^\u0900-\u097F]*)$/);
    if (coreM && coreM[2]) {
      var coreWord = coreM[2].trim();
      var mappedCore = EN_EXACT[coreWord] || EN_EXACT_ONLY[coreWord];
      if (mappedCore) {
        return s.replace(trimmed, coreM[1] + mappedCore + coreM[3]);
      }
    }
    var out = s;
    for (var i = 0; i < EN_SORTED.length; i++) {
      var hi = EN_SORTED[i][0];
      if (out.indexOf(hi) !== -1) {
        out = replaceDevaWholePhrase(out, hi, EN_SORTED[i][1]);
        if (!/[\u0900-\u097F]/.test(out)) break;
      }
    }
    return out;
  };

  /* ---------------- 5. SAFE NON-DESTRUCTIVE DOM LOCALIZER ---------------- */
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, SVG: 1 };
  var SKIP_SELECTOR = [
    ".reader-text", ".poem-card-excerpt", ".poem-card-title", ".kc-cine-card-title", ".reader-poem-title",
    ".reader-poet-btn", ".ss-pinned-poem-text", ".comment-body", ".comment-author",
    ".profile-name", ".profile-quote", ".bio-val", ".person-name", ".person-meta",
    ".kc-cine-card-poet", ".poem-author-link", ".ss-tile-name", ".ss-listener-chip",
    ".ss-chat-text", ".kc-chat-bubble-text", ".admin-item-title", ".admin-item-sub",
    "#kosh-poet-select", "#poet-datalist", "#ss-slot-top .font-royal", ".ss-archive-card .font-royal",
    ".kc-matra-line", ".kc-rukn-words", ".kc-word-tap", ".kc-arooz-line-txt", ".chhand-example-box", ".syllable-wrap",
    "#matra-textarea-input", "#ss-read-poem-pad", "#ss-read-view-box", "#reader-poem-text",
    ".kc-no-i18n", "[data-kc-no-i18n]"
  ].join(",");

  function isProtectedNode(node) {
    var el = (node && node.nodeType === 1) ? node : (node && node.parentElement);
    if (!el) return true;
    if (SKIP_TAGS[el.tagName]) return true;
    try { if (el.closest && el.closest(SKIP_SELECTOR)) return true; } catch (eC) {}
    return false;
  }

  var _applyingLang = false;

  function syncAncestorSigCache(node, touchedAncestors) {
    var cur = (node && node.nodeType === 1) ? node : (node && node.parentElement);
    var depth = 0;
    while (cur && depth < 12) {
      if (cur._kcLastActualHtml !== undefined && touchedAncestors.indexOf(cur) === -1) {
        touchedAncestors.push(cur);
      }
      cur = cur.parentElement;
      depth++;
    }
  }

  function localizeTextNode(tn, touchedAncestors) {
    if (!tn || tn.nodeType !== 3) return;
    var val = tn.nodeValue;
    if (!val || !val.trim()) return;
    if (isProtectedNode(tn)) return;
    var pEl = tn.parentElement;
    if (pEl && pEl.tagName === "OPTION" && !pEl.hasAttribute("value")) {
      pEl.setAttribute("value", pEl.textContent);
    }
    if (tn._kcOrigHi === undefined) {
      if (!/[\u0900-\u097F]/.test(val)) return;
      tn._kcOrigHi = val;
    } else if (val !== tn._kcLastApplied && /[\u0900-\u097F]/.test(val)) {
      tn._kcOrigHi = val;
    }
    var orig = tn._kcOrigHi;
    var nextVal = (curLang === "en") ? window.kcTranslateUiToEn(orig) : window.kcApplyPanchamaksharHi(orig);
    if (nextVal !== val) {
      tn.nodeValue = nextVal;
      tn._kcLastApplied = nextVal;
      if (touchedAncestors) syncAncestorSigCache(tn, touchedAncestors);
    }
  }

  function localizeElementAttrs(el, touchedAncestors) {
    if (!el || el.nodeType !== 1 || SKIP_TAGS[el.tagName]) return;
    if (el.hasAttribute && el.hasAttribute("data-kc-no-i18n")) return;
    ["placeholder", "title", "aria-label"].forEach(function(attr) {
      if (!el.hasAttribute(attr)) return;
      var v = el.getAttribute(attr) || "";
      if (!v) return;
      var origKey = "_kcOrig_" + attr;
      var lastKey = "_kcLast_" + attr;
      if (el[origKey] === undefined) {
        if (!/[\u0900-\u097F]/.test(v)) return;
        el[origKey] = v;
      } else if (v !== el[lastKey] && /[\u0900-\u097F]/.test(v)) {
        el[origKey] = v;
      }
      var nv = (curLang === "en") ? window.kcTranslateUiToEn(el[origKey]) : window.kcApplyPanchamaksharHi(el[origKey]);
      if (nv !== v) {
        el.setAttribute(attr, nv);
        el[lastKey] = nv;
        if (touchedAncestors) syncAncestorSigCache(el, touchedAncestors);
      }
    });
  }

  function localizeSubtree(root) {
    if (!root || _applyingLang) return;
    _applyingLang = true;
    var touchedAncestors = [];
    try {
      if (root.nodeType === 3) {
        localizeTextNode(root, touchedAncestors);
      } else if (root.nodeType === 1) {
        if (!isProtectedNode(root)) {
          localizeElementAttrs(root, touchedAncestors);
          var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null, false);
          var nd;
          while ((nd = walker.nextNode())) {
            if (nd.nodeType === 3) localizeTextNode(nd, touchedAncestors);
            else if (nd.nodeType === 1) localizeElementAttrs(nd, touchedAncestors);
          }
        }
      }
      // Keep kcSetHtmlIfChanged caches 100% synchronized so localized DOM NEVER triggers false rewrites!
      for (var ti = 0; ti < touchedAncestors.length; ti++) {
        try { touchedAncestors[ti]._kcLastActualHtml = touchedAncestors[ti].innerHTML; } catch (eS) {}
      }
    } catch (eLoc) {}
    _applyingLang = false;
  }

  function syncLangButtonsUI() {
    try { document.documentElement.setAttribute("lang", curLang === "en" ? "en" : "hi"); } catch (eH) {}
    var hdrBtn = document.getElementById("kc-hdr-lang-btn");
    if (hdrBtn) {
      hdrBtn.textContent = curLang === "en" ? "हिं" : "EN";
      hdrBtn.title = curLang === "en" ? "हिन्दी भाषा चुनें (Switch to Hindi)" : "Switch to English (अङ्ग्रेज़ी चुनें)";
    }
    var menuLbl = document.getElementById("kc-menu-lang-lbl");
    if (menuLbl) {
      menuLbl.textContent = curLang === "en" ? "App Language: English → हिन्दी" : "ऐप भाषा: हिन्दी → English";
    }
  }

  window.kcSetAppLanguage = function(lang) {
    var next = (lang === "en") ? "en" : "hi";
    curLang = next;
    try { localStorage.setItem(LANG_STORAGE_KEY, next); } catch (eS) {}
    syncLangButtonsUI();
    try { if (typeof window.renderAll === "function") window.renderAll(); } catch (eR) {}
    try {
      var ssOv = document.getElementById("kc-ss24-overlay");
      if (ssOv && ssOv.classList.contains("open")) {
        if (window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.renderSwarSabhaRoom === "function") window.renderSwarSabhaRoom();
        else if (typeof window.renderSwarSabhaLobby === "function") window.renderSwarSabhaLobby();
      }
    } catch (eSs) {}
    try {
      var rMod = document.getElementById("reader-modal");
      if (rMod && rMod.classList.contains("open") && window.state && state.currentReaderPoemId && typeof window.openReader === "function") {
        window.openReader(state.currentReaderPoemId);
      }
      if (window.state && state.activePoetName && typeof window.renderPoetDetail === "function") {
        var pdv = document.getElementById("poet-detail-view");
        if (pdv && pdv.style.display !== "none") window.renderPoetDetail(state.activePoetName);
      }
    } catch (eRd) {}
    localizeSubtree(document.body);
    if (typeof window.showToast === "function") {
      window.showToast(next === "en" ? "🌐 App language switched to English ✓" : "🌐 ऐप भाषा पारम्परिक हिन्दी में सहेजी गई ✓");
    }
  };

  window.kcToggleAppLanguage = function() {
    window.kcSetAppLanguage(curLang === "en" ? "hi" : "en");
  };

  function wrapToastOnce() {
    if (typeof window.showToast === "function" && !window.showToast._kcI18nWrapped) {
      var origToast = window.showToast;
      var wrapped = function(msg) {
        var m = String(msg || "");
        m = (curLang === "en") ? window.kcTranslateUiToEn(m) : window.kcApplyPanchamaksharHi(m);
        return origToast.call(this, m);
      };
      wrapped._kcI18nWrapped = true;
      window.showToast = wrapped;
    }
  }

  var pendingRoots = [];
  var rafScheduled = false;
  function flushPendingLocalization() {
    rafScheduled = false;
    var list = pendingRoots.slice();
    pendingRoots = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && document.contains(list[i])) localizeSubtree(list[i]);
    }
    syncLangButtonsUI();
  }

  function startObserver() {
    wrapToastOnce();
    syncLangButtonsUI();
    if (document.body) localizeSubtree(document.body);
    if (typeof MutationObserver === "undefined" || !document.body) return;
    var obs = new MutationObserver(function(muts) {
      if (_applyingLang) return;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "childList" && m.addedNodes && m.addedNodes.length) {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var an = m.addedNodes[j];
            if (an && (an.nodeType === 1 || an.nodeType === 3) && pendingRoots.indexOf(an) === -1) {
              pendingRoots.push(an);
            }
          }
        } else if (m.type === "characterData" && m.target && pendingRoots.indexOf(m.target) === -1) {
          pendingRoots.push(m.target);
        }
      }
      if (pendingRoots.length && !rafScheduled) {
        rafScheduled = true;
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(flushPendingLocalization);
        else setTimeout(flushPendingLocalization, 32);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() { setTimeout(startObserver, 60); });
  } else {
    setTimeout(startObserver, 60);
  }
})();
