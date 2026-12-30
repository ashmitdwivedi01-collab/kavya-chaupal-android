/* KAVYA CHAUPAL v1.0.0 — MODULE JS 08: KAVYA-DRISHTI COVERS, NEURO-AI, PORTRAIT RESOLVER & LITERARY READING STUDIO */
(function() {
  "use strict";

  /* ============================================================================
     PART 1: KAVYA-DRISHTI v14.0 — 100% FREE, UNLIMITED, ZERO-ERROR CINEMATIC
     SEMANTIC BOOK-COVER & THUMBNAIL PAINTING ENGINE (KAVYA CHAUPAL ROYAL ARTWORK)
     - 16 Distinct Indian Literary Worlds (Himalaya, Moonlight Romance, Monsoon
       Umbrella, Brass Diya, Royal Bridal Crimson, Candle Virah, Patriot
       Tricolor, Sacred Temple Ghat, Spring Forest, River Boat, Dawn Flight,
       Nawabi Ghazal Mehfil, Village Courtyard, Cosmic Nebula, Theatre Satire,
       Childhood Butterfly Garden)
     - Deterministic per-poem visual DNA (unique palette, framing, silhouettes,
       lighting, particles & embossed Devanagari title for EVERY poem!)
     - Zero external image APIs -> NEVER shows Pollinations 45s/bee error!
     ============================================================================ */

  window.KC_COVER_CACHE = window.KC_COVER_CACHE || {};

  function kcIsBrokenExternalImage(url) {
    var u = String(url || "").trim();
    if (!u) return true;
    if (/pollinations\.ai/i.test(u)) return true;
    return false;
  }
  window.kcIsBrokenExternalImage = kcIsBrokenExternalImage;

  function kcHash32(str) {
    var s = String(str || "kavya");
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function kcMakeRng(seed) {
    var x = (seed >>> 0) || 1337;
    return function() {
      x ^= x << 13; x >>>= 0;
      x ^= x >>> 17; x >>>= 0;
      x ^= x << 5; x >>>= 0;
      return (x >>> 0) / 4294967296;
    };
  }

  var SCENE_SPECS = [
    {
      id: "himalaya", label: "हिमालय व पर्वत", icon: "🏔️",
      rx: /हिमालय|पर्वत|शिखर|बर्फ़|बर्फ|कैलाश|पहाड़|चोटी|घाटी|गिरि|शैल|हिम|एवरेस्ट|बद्री|केदार/,
      palettes: [
        { sky: ["#0D1B3E", "#2A3E78", "#9D5B6D", "#F4A261"], fog: "#E2E8F0", accent: "#FDE68A", glow: "#FDBA74", hill1: "#1E293B", hill2: "#0F172A", snow: "#F8FAFC" },
        { sky: ["#0A192F", "#1B3B6F", "#4A6FA5", "#E8B4B8"], fog: "#CBD5E1", accent: "#FEF08A", glow: "#F9A8D4", hill1: "#162A45", hill2: "#0B1526", snow: "#FFFFFF" },
        { sky: ["#1B1035", "#432371", "#9C4A6E", "#FAAE7B"], fog: "#E9D5FF", accent: "#FDE047", glow: "#FDBA74", hill1: "#2A1B45", hill2: "#130C24", snow: "#FFF7ED" }
      ]
    },
    {
      id: "moonlight_romance", label: "चाँदनी व रजनी", icon: "🌙",
      rx: /चाँद|चांद|चाँदनी|चांदनी|पूनम|पूर्णिमा|रजनी|रात|निशीथ|तारे|सितारे|महताब|आधी रात|यामिनी|निशा|शब/,
      palettes: [
        { sky: ["#060B24", "#12214D", "#2C3E7A", "#6A4C82"], fog: "#93C5FD", accent: "#FEF3C7", glow: "#DBEAFE", hill1: "#0F172A", hill2: "#070B19", snow: "#EFF6FF" },
        { sky: ["#13072E", "#2E155C", "#5E2B7E", "#A44A7B"], fog: "#E9D5FF", accent: "#FDE68A", glow: "#F5D0FE", hill1: "#1D0E36", hill2: "#0C0518", snow: "#FAF5FF" },
        { sky: ["#041C2C", "#0D3B59", "#1E607A", "#4F8A8B"], fog: "#A5F3FC", accent: "#FEF9C3", glow: "#CCFBF1", hill1: "#082433", hill2: "#04121B", snow: "#ECFEFF" }
      ]
    },
    {
      id: "monsoon_umbrella", label: "सावन व वर्षा", icon: "🌧️",
      rx: /बारिश|वर्षा|सावन|बरसात|मेघ|बादल|बूँद|बूंद|भीग|रिमझिम|फुहार|छाता|बिजली|बदरा|मल्हार|घटा/,
      palettes: [
        { sky: ["#0F2027", "#203A43", "#2C5364", "#5B7C88"], fog: "#CBD5E1", accent: "#FDE047", glow: "#FBBF24", hill1: "#162A33", hill2: "#0A141A", snow: "#E0F2FE" },
        { sky: ["#161B33", "#2D3561", "#47597E", "#7B8FA1"], fog: "#E2E8F0", accent: "#FDE68A", glow: "#FB923C", hill1: "#1A203B", hill2: "#0D1021", snow: "#F1F5F9" },
        { sky: ["#0C2326", "#184145", "#2E6A6B", "#6BA39B"], fog: "#CCFBF1", accent: "#FEF08A", glow: "#FCD34D", hill1: "#0E2D30", hill2: "#07191B", snow: "#F0FDFA" }
      ]
    },
    {
      id: "diya_lamp", label: "दीपक व ज्योति", icon: "🪔",
      rx: /दीप|दिया|दीपक|तिमिर|उजियास|ज्योति|लौ|प्रकाश|बाती|चिराग़|चिराग|दीवाली|रोशनी|अँधेरा|अंधेरा|तम/,
      palettes: [
        { sky: ["#1A050A", "#4A0D18", "#8A2418", "#D97706"], fog: "#FDE68A", accent: "#FEF08A", glow: "#F59E0B", hill1: "#2A0810", hill2: "#140408", snow: "#FFFBEB" },
        { sky: ["#140A24", "#361547", "#7A2640", "#DC6803"], fog: "#FED7AA", accent: "#FDE047", glow: "#FB923C", hill1: "#240C2E", hill2: "#12061A", snow: "#FFF7ED" },
        { sky: ["#1F1006", "#54280B", "#9A4A10", "#EAB308"], fog: "#FEF08A", accent: "#FEF9C3", glow: "#FBBF24", hill1: "#2E1707", hill2: "#170B03", snow: "#FFFBEB" }
      ]
    },
    {
      id: "love_bridal_crimson", label: "प्रेम व श्रृंगार", icon: "🌹",
      rx: /प्रेम|प्रणय|प्रिय|साजन|सिंदूर|दुल्हन|फेरे|मिलन|दिल्लगी|इश्क़|इश्क|मोहब्बत|श्रृंगार|सनम|पिया|चूड़ी|कंगन|प्राण|हृदय|नेह|चाहत|प्रीत|सजनी|प्यार|दिल/,
      palettes: [
        { sky: ["#2A0410", "#6E0D25", "#A61C3C", "#E0635A"], fog: "#FECDD3", accent: "#FDE68A", glow: "#FDA4AF", hill1: "#450A1B", hill2: "#24040E", snow: "#FFF1F2" },
        { sky: ["#2E071B", "#70133D", "#B22B5B", "#F08A6C"], fog: "#FBCFE8", accent: "#FEF08A", glow: "#F9A8D4", hill1: "#4A0D2A", hill2: "#220514", snow: "#FDF2F8" },
        { sky: ["#3B0812", "#7F1D1D", "#B93829", "#F59E0B"], fog: "#FED7AA", accent: "#FEF9C3", glow: "#FDBA74", hill1: "#4C0F14", hill2: "#290609", snow: "#FFFBEB" }
      ]
    },
    {
      id: "separation_candle", label: "विरह व संवेदना", icon: "🕯️",
      rx: /विरह|आँसू|आंसू|दर्द|तन्हा|अश्रु|विदाई|सूना|अकेला|ग़म|याद|बिछड़|सन्नाटा|खामोशी|जुदाई|पीड़ा|व्यथा|वेदना|करुण/,
      palettes: [
        { sky: ["#0E0B1E", "#231B45", "#43316B", "#7C5278"], fog: "#DDD6FE", accent: "#FDE68A", glow: "#FDBA74", hill1: "#191333", hill2: "#0B0818", snow: "#F5F3FF" },
        { sky: ["#0C1622", "#1C3144", "#3B526B", "#7A6A7A"], fog: "#CBD5E1", accent: "#FEF08A", glow: "#FCD34D", hill1: "#132230", hill2: "#091018", snow: "#F8FAFC" },
        { sky: ["#1B0E17", "#3D1D33", "#6B334E", "#A6636B"], fog: "#F5D0FE", accent: "#FDE68A", glow: "#FBBF24", hill1: "#2A1324", hill2: "#140812", snow: "#FDF4FF" }
      ]
    },
    {
      id: "patriot_tricolor", label: "देशभक्ति व शौर्य", icon: "🇮🇳",
      rx: /भारत|देश|तिरंगा|शहीद|मातृभूमि|वतन|राष्ट्र|स्वतंत्रता|सैनिक|वीर|शौर्य|रण|सीमा|हिन्दुस्तान|हिंदुस्तान|आज़ादी|जय हिंद|स्वदेश/,
      palettes: [
        { sky: ["#3B1306", "#9A3412", "#EA580C", "#FACC15"], fog: "#FEF08A", accent: "#FEF9C3", glow: "#FB923C", hill1: "#14532D", hill2: "#062916", snow: "#FFFFFF" },
        { sky: ["#1E1B4B", "#7C2D12", "#D97706", "#FDE047"], fog: "#FED7AA", accent: "#FFFFFF", glow: "#F59E0B", hill1: "#166534", hill2: "#052E16", snow: "#FFFBEB" }
      ]
    },
    {
      id: "devotion_temple", label: "भक्ति व आध्यात्म", icon: "🪷",
      rx: /राम|कृष्ण|कान्हा|कान्ह|शिव|महादेव|प्रभु|भक्ति|मंदिर|आरती|गंगा|घाट|श्याम|राधा|वंदना|हनुमान|ईश्वर|हरि|नमन|संत|भजन|बंसी|मुरली/,
      palettes: [
        { sky: ["#2A0A0A", "#7C2D12", "#C2410C", "#F59E0B"], fog: "#FDE68A", accent: "#FEF08A", glow: "#FBBF24", hill1: "#431407", hill2: "#220A04", snow: "#FFFBEB" },
        { sky: ["#130B2E", "#3B1C63", "#88315A", "#E88D4F"], fog: "#FDE68A", accent: "#FEF9C3", glow: "#FDBA74", hill1: "#2A1142", hill2: "#130721", snow: "#FFF7ED" },
        { sky: ["#0A1A33", "#1E3A6E", "#4F468E", "#D98A3C"], fog: "#FEF3C7", accent: "#FDE047", glow: "#FBBF24", hill1: "#172554", hill2: "#0B132B", snow: "#FFFBEB" }
      ]
    },
    {
      id: "nature_spring_forest", label: "प्रकृति व वसंत", icon: "🌿",
      rx: /प्रकृति|वसंत|फूल|उपवन|बगिया|जंगल|पेड़|कोयल|भँवरा|भंवरा|हरियाली|पुष्प|कमल|गुलाब|चमन|पतझड़|पत्ते|डाली|मधुवन|तितली/,
      palettes: [
        { sky: ["#07291A", "#135235", "#2D7A4E", "#D4A359"], fog: "#D1FAE5", accent: "#FEF08A", glow: "#A7F3D0", hill1: "#0B3B24", hill2: "#051F13", snow: "#ECFDF5" },
        { sky: ["#0A2E2A", "#195E55", "#3C8E7A", "#E9C46A"], fog: "#CCFBF1", accent: "#FEF9C3", glow: "#FDE68A", hill1: "#0D4039", hill2: "#06211E", snow: "#F0FDFA" },
        { sky: ["#233312", "#426321", "#78993B", "#F4C95D"], fog: "#ECFCCB", accent: "#FEF08A", glow: "#FDE047", hill1: "#2A4015", hill2: "#142109", snow: "#F7FEE7" }
      ]
    },
    {
      id: "river_boat_horizon", label: "सरिता, लहर व सफ़र", icon: "⛵",
      rx: /नदी|सागर|समंदर|समुद्र|नाव|किनारा|लहर|माझी|तट|पानी|जल|सफ़र|सफर|राह|पगडंडी|चलें|चलो|पतवार|नैया|दरिया|झील|तालाब/,
      palettes: [
        { sky: ["#0C1E35", "#1E466E", "#7A4964", "#EA8C55"], fog: "#FED7AA", accent: "#FEF08A", glow: "#FDBA74", hill1: "#102B44", hill2: "#081726", snow: "#FFF7ED" },
        { sky: ["#072533", "#11506B", "#267B8E", "#E0A458"], fog: "#CFFAFE", accent: "#FEF9C3", glow: "#FDE68A", hill1: "#0B3547", hill2: "#051C26", snow: "#ECFEFF" },
        { sky: ["#1B102E", "#4A235A", "#A9324A", "#F39C12"], fog: "#FDEBD0", accent: "#FEF08A", glow: "#F5B041", hill1: "#2C163B", hill2: "#14091D", snow: "#FEF9E7" }
      ]
    },
    {
      id: "sunrise_inspiration", label: "सूर्योदय व प्रेरणा", icon: "🌅",
      rx: /सूरज|सूर्य|भोर|सवेरा|आशा|पथ|मंज़िल|मंजिल|विश्वास|संघर्ष|उड़ान|पंख|क्षितिज|स्वप्न|सपने|प्रभात|उषा|हौसला|लक्ष्य|जीत|शिखर/,
      palettes: [
        { sky: ["#220B26", "#6D1D3A", "#C84B31", "#F7B733"], fog: "#FDE68A", accent: "#FEF9C3", glow: "#FBBF24", hill1: "#3B1326", hill2: "#1E0813", snow: "#FFFBEB" },
        { sky: ["#18143B", "#4B2C69", "#B5485D", "#F6A756"], fog: "#FED7AA", accent: "#FEF08A", glow: "#FDBA74", hill1: "#291A42", hill2: "#130B21", snow: "#FFF7ED" }
      ]
    },
    {
      id: "royal_ghazal_mehfil", label: "महफ़िल व ग़ज़ल", icon: "🖋️",
      rx: /महफ़िल|महफिल|परवाना|जाम|साक़ी|साकी|ग़ज़ल|गजल|दरबार|नज़्म|क़लम|कलम|स्याही|काग़ज़|शेर|शायरी|गीत लिखूँ|लिखूँ|काव्य|कविता/,
      palettes: [
        { sky: ["#24050B", "#5B1118", "#8F251E", "#C87D23"], fog: "#FDE68A", accent: "#FCE29A", glow: "#F59E0B", hill1: "#3A0910", hill2: "#1E0408", snow: "#FFFBEB" },
        { sky: ["#1A0B24", "#46184D", "#7D244B", "#C97A3E"], fog: "#F5D0FE", accent: "#FDE68A", glow: "#FDBA74", hill1: "#2E0F36", hill2: "#16071B", snow: "#FDF4FF" }
      ]
    },
    {
      id: "mother_home_village", label: "माँ, आँगन व गाँव", icon: "🏡",
      rx: /माँ|मां|जननी|घर|आँगन|आंगन|गाँव|गांव|बचपन|मिट्टी|खेत|पनघट|बाबुल|पिता|परिवार|चौपाल|देहरी|द्वार|चूल्हा|रोटी/,
      palettes: [
        { sky: ["#2A1508", "#6B3513", "#B5651D", "#F4C266"], fog: "#FDE68A", accent: "#FEF9C3", glow: "#FBBF24", hill1: "#42200A", hill2: "#210F04", snow: "#FFFBEB" },
        { sky: ["#1E182E", "#543855", "#A65E58", "#EBB873"], fog: "#FED7AA", accent: "#FEF08A", glow: "#FDBA74", hill1: "#332236", hill2: "#1A101C", snow: "#FFF7ED" }
      ]
    },
    {
      id: "cosmos_philosophy", label: "ब्रह्मांड व दर्शन", icon: "🌌",
      rx: /ब्रह्मांड|अनंत|समय|काल|जीवन|मृत्यु|आत्मा|सत्य|दर्शन|शून्य|मौन|नक्षत्र|सृष्टि|अंतरिक्ष|धरा|गगन|आकाश|नभ/,
      palettes: [
        { sky: ["#050714", "#151640", "#3B1E66", "#7A2E7A"], fog: "#C4B5FD", accent: "#FDE047", glow: "#A78BFA", hill1: "#0F102E", hill2: "#060717", snow: "#F5F3FF" },
        { sky: ["#03121E", "#0C2D48", "#1E5470", "#4A8094"], fog: "#BAE6FD", accent: "#FEF08A", glow: "#38BDF8", hill1: "#081F30", hill2: "#030E17", snow: "#F0F9FF" }
      ]
    },
    {
      id: "satire_theatre", label: "हास्य, व्यंग्य व मंच", icon: "🎭",
      rx: /हास्य|व्यंग्य|मुखौटा|तमाशा|दुनिया|राजनीति|नेता|कुर्सी|चुटकी|मुस्कान|हँसी|हंसी|मंच|नाटक|दिल्लगी/,
      palettes: [
        { sky: ["#161038", "#352175", "#7B2D7A", "#E06D3E"], fog: "#FDE68A", accent: "#FDE047", glow: "#F59E0B", hill1: "#251854", hill2: "#120B2B", snow: "#FFFBEB" },
        { sky: ["#0F1E3D", "#1E408A", "#5B3B8C", "#D97706"], fog: "#FEF08A", accent: "#FEF9C3", glow: "#FBBF24", hill1: "#162C59", hill2: "#0A152E", snow: "#EFF6FF" }
      ]
    },
    {
      id: "childhood_butterfly", label: "बाल साहित्य व स्वप्न", icon: "🦋",
      rx: /बच्चा|बच्चे|बच्चों|बाल|तितली|चंदा|लोरी|खिलौना|परी|नन्हे|पाठशाला|गुड़िया|कंचे|कौआ|प्यारे/,
      palettes: [
        { sky: ["#1B1045", "#472589", "#8E3E8C", "#F28B82"], fog: "#FBCFE8", accent: "#FEF08A", glow: "#F9A8D4", hill1: "#2D185E", hill2: "#160B33", snow: "#FFF1F2" },
        { sky: ["#0D2A4A", "#1C5C87", "#3D94A8", "#F4C96B"], fog: "#E0F2FE", accent: "#FEF9C3", glow: "#FDE047", hill1: "#143E5C", hill2: "#092133", snow: "#F0F9FF" }
      ]
    }
  ];

  window.KC_SCENE_SPECS = SCENE_SPECS;

  function kcCountHindiBoundaryHits(text, rxObj) {
    if (!text || !rxObj) return 0;
    var s = " " + String(text || "").replace(/[^\u0900-\u097Fa-zA-Z0-9]+/g, " ") + " ";
    var words = rxObj.source.split("|").filter(Boolean);
    var hits = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i].replace(/\\s\*/g, " ").replace(/\\b/g, "").trim();
      if (!w) continue;
      // Strict word boundary for short stems (<=3 chars like राम, शिव, मन, घर, रात, दीप, दिया) so "रामपाल" NEVER matches "राम" and "कर दिया" NEVER matches "दिया"!
      var pat = (w.length <= 3)
        ? new RegExp("(?:^|\\s)" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=\\s|$)", "g")
        : new RegExp("(?:^|\\s)" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
      var m = s.match(pat);
      if (m) hits += m.length;
    }
    return hits;
  }

  function kcWrapDevanagariLines(text, maxCharsPerLine, maxLines) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    var words = clean.split(" ");
    var lines = [];
    var cur = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var cand = cur ? (cur + " " + w) : w;
      if (cand.length <= maxCharsPerLine || !cur) {
        cur = cand;
      } else {
        lines.push(cur);
        cur = w;
        if (lines.length >= maxLines - 1) {
          var rest = [cur].concat(words.slice(i + 1)).join(" ");
          if (rest.length > maxCharsPerLine + 2) {
            var cut = rest.slice(0, maxCharsPerLine);
            var sp = cut.lastIndexOf(" ");
            lines.push((sp > 6 ? cut.slice(0, sp) : cut) + "…");
          } else {
            lines.push(rest);
          }
          return lines;
        }
      }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, maxLines);
  }
  window.kcWrapDevanagariLines = kcWrapDevanagariLines;

  var _kcDnaCache = {};
  function kcExtractPoemVisualDNA(poem) {
    var _dk = poem ? ((poem.id || "") + "|" + (poem.title || "") + "|" + (poem.mood || "") + "|" + String(poem.content || "").slice(0, 48)) : "";
    if (_dk && _kcDnaCache[_dk]) return _kcDnaCache[_dk];
    var title = String((poem && poem.title) || "").trim();
    var content = String((poem && poem.content) || "").trim();
    var genre = String((poem && poem.genre) || "कविता").trim();
    var mood = String((poem && poem.mood) || (typeof detectPoemMood === "function" ? detectPoemMood(content) : "प्रेरणा व दर्शन")).trim();

    var bestScene = null;
    var bestScore = -1;

    SCENE_SPECS.forEach(function(sc) {
      var score = 0;
      var tHits = kcCountHindiBoundaryHits(title, sc.rx);
      var cHits = kcCountHindiBoundaryHits(content.slice(0, 600), sc.rx);
      // Avoid triggering diya_lamp on common Hindi verb "दिया" (कर दिया / कह दिया)
      if (sc.id === "diya_lamp" && !/(?:^|\s)(?:दीया|दीपक|दीप|चिराग|चिराग़|ज्योति|बाती|दीवाली|रोशनी|तिमिर)(?:\s|$)/.test(" " + title + " " + content + " ")) {
        tHits = 0; cHits = 0;
      }
      if (tHits) score += tHits * 14;
      if (cHits) score += Math.min(cHits * 3, 18);
      if (score > bestScore) {
        bestScore = score;
        bestScene = sc;
      }
    });

    if (bestScore <= 0) {
      var moodMap = {
        "प्रेम व श्रृंगार": ["love_bridal_crimson", "moonlight_romance", "royal_ghazal_mehfil"],
        "करुणा व संवेदना": ["separation_candle", "mother_home_village", "monsoon_umbrella"],
        "देशभक्ति व शौर्य": ["patriot_tricolor", "himalaya", "sunrise_inspiration"],
        "प्रकृति व ऋतु": ["nature_spring_forest", "monsoon_umbrella", "river_boat_horizon"],
        "प्रेरणा व दर्शन": ["sunrise_inspiration", "cosmos_philosophy", "royal_ghazal_mehfil"],
        "भक्ति व आध्यात्म": ["devotion_temple", "diya_lamp", "cosmos_philosophy"],
        "हास्य व व्यंग्य": ["satire_theatre", "royal_ghazal_mehfil"],
        "बाल साहित्य": ["childhood_butterfly", "nature_spring_forest"]
      };
      var pool = moodMap[mood] || ["royal_ghazal_mehfil", "sunrise_inspiration", "moonlight_romance", "separation_candle"];
      if (/ग़ज़ल|गजल/.test(genre)) pool = ["royal_ghazal_mehfil", "moonlight_romance", "love_bridal_crimson"];
      var h0 = kcHash32(title + "|" + content.slice(0, 80));
      var pickId = pool[h0 % pool.length];
      bestScene = SCENE_SPECS.find(function(s) { return s.id === pickId; }) || SCENE_SPECS[3];
    }

    // Refine scene label dynamically from the poem's real emotional cues
    var fullTxt = title + " " + content.slice(0, 320);
    var dynScene = Object.assign({}, bestScene);
    if (/(?:अम्मा|माँ|मां|मैया)/.test(fullTxt) && /(?:चली गय|चली गई|रोन|सन्नाट|बिखर|याद|आँसू|अश्रु|सूना)/.test(fullTxt)) {
      dynScene.label = "मातृ-स्मृति व करुण भाव";
      dynScene.icon = "🕯️";
    } else if (/(?:रिक्श|ठेला|छाले|फटे पाँव|मजदूर|श्रमिक|मेहनत|पसीन)/.test(fullTxt)) {
      dynScene.label = "श्रम, जीवन व मस्ती";
      dynScene.icon = "🌅";
    } else if (/(?:कुर्त|नील|वक्त|समय|सपने|लील|संघर्ष|यथार्थ|गरीब|थक)/.test(fullTxt)) {
      dynScene.label = "जीवन-यथार्थ व संवेदना";
      dynScene.icon = "🕯️";
    } else if (/(?:प्रेम निशानी|तड़प|सिसक|चूम|निहार|विरह|इंतज़ार)/.test(fullTxt)) {
      dynScene.label = "विरह, स्मृति व प्रेम-निशानी";
      dynScene.icon = "🌹";
    }

    var seed = kcHash32((poem && poem.id ? poem.id : "") + "|" + title + "|" + content.slice(0, 120));
    var pal = bestScene.palettes[seed % bestScene.palettes.length];
    var _rawC = content.split("\n").map(function(l) { return l.trim(); }).filter(function(l) { return l.length >= 4; });
    var _curLines = (typeof pickCuratedLines === "function") ? pickCuratedLines(content, 2) : _rawC.slice(0, 2);
    var _dnaRes = {
      scene: dynScene,
      palette: pal,
      seed: seed,
      mood: mood,
      genre: genre,
      lines: Array.isArray(_curLines) && _curLines.length ? _curLines.slice(0, 2) : _rawC.slice(0, 2),
      title: title || genre,
      poet: String((poem && poem.poet) || "काव्य चौपाल").trim()
    };
    if (_dk) {
      _kcDnaCache[_dk] = _dnaRes;
      var _dks = Object.keys(_kcDnaCache);
      if (_dks.length > 360) delete _kcDnaCache[_dks[0]];
    }
    return _dnaRes;
  }
  window.kcExtractPoemVisualDNA = kcExtractPoemVisualDNA;

  function kcDrawSoftGlow(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function kcDrawStarfield(ctx, W, H, rng, count, color) {
    ctx.save();
    for (var i = 0; i < count; i++) {
      var sx = rng() * W;
      var sy = rng() * H * 0.62;
      var sr = 0.7 + rng() * 2.1;
      ctx.globalAlpha = 0.25 + rng() * 0.75;
      ctx.fillStyle = color || "#FFFDF5";
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      if (sr > 2.2) {
        ctx.strokeStyle = color || "#FFFDF5";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy);
        ctx.moveTo(sx, sy - 5); ctx.lineTo(sx, sy + 5);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function kcDrawBokeh(ctx, W, H, rng, count, col1, col2) {
    ctx.save();
    for (var i = 0; i < count; i++) {
      var bx = rng() * W;
      var by = rng() * H * 0.85;
      var br = 8 + rng() * 34;
      ctx.globalAlpha = 0.06 + rng() * 0.16;
      var g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, i % 2 === 0 ? col1 : col2);
      g.addColorStop(0.75, i % 2 === 0 ? col1 : col2);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function kcDrawSunRays(ctx, cx, cy, W, H, count, color, rng) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (var i = 0; i < count; i++) {
      var ang = -Math.PI * 0.95 + (i / count) * Math.PI * 1.1 + (rng() - 0.5) * 0.08;
      var spread = 0.04 + rng() * 0.05;
      var len = Math.max(W, H) * 1.15;
      var g = ctx.createLinearGradient(cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
      g.addColorStop(0, color);
      g.addColorStop(0.55, "rgba(255,220,140,0.06)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.14 + rng() * 0.12;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang - spread) * len, cy + Math.sin(ang - spread) * len);
      ctx.lineTo(cx + Math.cos(ang + spread) * len, cy + Math.sin(ang + spread) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function kcDrawClouds(ctx, W, H, rng, color, yMin, yMax, count) {
    ctx.save();
    for (var i = 0; i < count; i++) {
      var cx = rng() * W;
      var cy = yMin + rng() * (yMax - yMin);
      var rw = 70 + rng() * 130;
      var rh = 18 + rng() * 28;
      ctx.globalAlpha = 0.12 + rng() * 0.16;
      var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rw);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function kcDrawBirds(ctx, cx, cy, count, scale, color, rng) {
    ctx.save();
    ctx.strokeStyle = color || "#12070B";
    ctx.lineWidth = Math.max(1.5, 2.2 * scale);
    ctx.lineCap = "round";
    for (var i = 0; i < count; i++) {
      var bx = cx + (rng() - 0.5) * 180 * scale;
      var by = cy + (rng() - 0.5) * 80 * scale;
      var sz = (7 + rng() * 8) * scale;
      ctx.beginPath();
      ctx.moveTo(bx - sz, by + sz * 0.25);
      ctx.quadraticCurveTo(bx - sz * 0.45, by - sz * 0.45, bx, by);
      ctx.quadraticCurveTo(bx + sz * 0.45, by - sz * 0.45, bx + sz, by + sz * 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  function kcDrawMughalArch(ctx, W, H, color, goldAccent) {
    ctx.save();
    ctx.fillStyle = color;
    var padX = W * 0.08;
    var archTop = H * 0.11;
    var archMid = H * 0.34;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W - padX, H);
    ctx.lineTo(W - padX, archMid);
    ctx.bezierCurveTo(W - padX, archTop + 55, W * 0.68, archTop + 28, W * 0.5, archTop);
    ctx.bezierCurveTo(W * 0.32, archTop + 28, padX, archTop + 55, padX, archMid);
    ctx.lineTo(padX, H); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    // Delicate inner golden trim along arch
    ctx.strokeStyle = goldAccent || "rgba(253,230,138,0.55)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(padX + 6, H * 0.72);
    ctx.lineTo(padX + 6, archMid);
    ctx.bezierCurveTo(padX + 6, archTop + 60, W * 0.33, archTop + 34, W * 0.5, archTop + 8);
    ctx.bezierCurveTo(W * 0.67, archTop + 34, W - padX - 6, archTop + 60, W - padX - 6, archMid);
    ctx.lineTo(W - padX - 6, H * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  function kcDrawCoupleSilhouette(ctx, cx, baseY, scale, color, rimColor) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);
    // Subtle rim glow behind couple
    kcDrawSoftGlow(ctx, 0, -90, 125, rimColor || "#FDE68A", 0.32);
    ctx.fillStyle = color || "#0E0509";
    // Male silhouette (left)
    ctx.beginPath();
    ctx.arc(-28, -148, 22, 0, Math.PI * 2); // head
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-68, 0);
    ctx.quadraticCurveTo(-70, -95, -52, -118);
    ctx.quadraticCurveTo(-28, -126, -6, -114);
    ctx.quadraticCurveTo(8, -82, 4, 0);
    ctx.closePath();
    ctx.fill();
    // Female silhouette (right, leaning gracefully with flowing dupatta/saree drape)
    ctx.beginPath();
    ctx.arc(24, -132, 20, 0, Math.PI * 2); // head
    ctx.fill();
    // Hair bun
    ctx.beginPath();
    ctx.arc(44, -126, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.quadraticCurveTo(-6, -85, 6, -108);
    ctx.quadraticCurveTo(26, -116, 48, -100);
    ctx.quadraticCurveTo(78, -58, 92, 0);
    ctx.closePath();
    ctx.fill();
    // Flowing translucent veil / dupatta
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = rimColor || "#FDA4AF";
    ctx.beginPath();
    ctx.moveTo(28, -148);
    ctx.bezierCurveTo(75, -135, 118, -75, 125, -10);
    ctx.bezierCurveTo(90, -24, 58, -60, 42, -108);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function kcDrawUmbrellaCouple(ctx, cx, baseY, scale, color, rimColor) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);
    kcDrawSoftGlow(ctx, 0, -115, 130, rimColor || "#FDE047", 0.28);
    ctx.fillStyle = color || "#0A0F18";
    // Umbrella canopy
    ctx.beginPath();
    ctx.moveTo(-108, -162);
    ctx.quadraticCurveTo(0, -245, 108, -162);
    ctx.quadraticCurveTo(68, -176, 36, -162);
    ctx.quadraticCurveTo(0, -176, -36, -162);
    ctx.quadraticCurveTo(-68, -176, -108, -162);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimColor || "#FDE68A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-106, -163);
    ctx.quadraticCurveTo(0, -242, 106, -163);
    ctx.stroke();
    // Handle
    ctx.strokeStyle = color || "#0A0F18";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -190); ctx.lineTo(0, -75);
    ctx.stroke();
    // Two cozy figures underneath
    kcDrawCoupleSilhouette(ctx, 0, 0, 0.88, color || "#0A0F18", rimColor || "#FDE047");
    ctx.restore();
  }

  function kcDrawGlowingDiya(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Volumetric flame aura
    kcDrawSoftGlow(ctx, 0, -58, 175, "#F59E0B", 0.36);
    kcDrawSoftGlow(ctx, 0, -52, 85, "#FEF08A", 0.52);
    // Brass diya base
    var dg = ctx.createLinearGradient(-90, 0, 90, 48);
    dg.addColorStop(0, "#78350F");
    dg.addColorStop(0.5, "#D97706");
    dg.addColorStop(1, "#451A03");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(-95, -6);
    ctx.quadraticCurveTo(-78, 52, 0, 56);
    ctx.quadraticCurveTo(78, 52, 95, -6);
    ctx.quadraticCurveTo(0, 18, -95, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Oil surface glow
    ctx.fillStyle = "rgba(253,224,71,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 72, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Outer flame
    var fg = ctx.createLinearGradient(0, -125, 0, -4);
    fg.addColorStop(0, "#FFFBEB");
    fg.addColorStop(0.35, "#FDE047");
    fg.addColorStop(0.75, "#F97316");
    fg.addColorStop(1, "#DC2626");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, -128);
    ctx.bezierCurveTo(38, -74, 34, -22, 0, -4);
    ctx.bezierCurveTo(-34, -22, -38, -74, 0, -128);
    ctx.closePath();
    ctx.fill();
    // Inner white-gold core flame
    ctx.fillStyle = "#FFFDF5";
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.bezierCurveTo(16, -54, 14, -24, 0, -14);
    ctx.bezierCurveTo(-14, -24, -16, -54, 0, -90);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function kcDrawMountainLayer(ctx, W, H, baseY, amp, peaks, fill, snowCol, rng) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, H);
    var pts = [];
    for (var i = 0; i <= peaks; i++) {
      var px = (i / peaks) * W;
      var py = baseY - (i % 2 === 1 ? (amp * (0.65 + rng() * 0.45)) : (amp * (0.12 + rng() * 0.25)));
      pts.push([px, py]);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    // Snow highlight ridges on peaks
    if (snowCol) {
      for (var j = 1; j < pts.length - 1; j += 2) {
        var pk = pts[j];
        var lt = pts[j - 1];
        var rt = pts[j + 1];
        var g = ctx.createLinearGradient(pk[0], pk[1], pk[0], pk[1] + amp * 0.48);
        g.addColorStop(0, snowCol);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(pk[0], pk[1]);
        ctx.lineTo(pk[0] + (rt[0] - pk[0]) * 0.36, pk[1] + (rt[1] - pk[1]) * 0.36);
        ctx.lineTo(pk[0] + 6, pk[1] + amp * 0.28);
        ctx.lineTo(pk[0] - (pk[0] - lt[0]) * 0.26, pk[1] + (lt[1] - pk[1]) * 0.26);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function kcDrawWaterReflection(ctx, W, H, waterY, sunX, glowCol, rng) {
    ctx.save();
    var wg = ctx.createLinearGradient(0, waterY, 0, H);
    wg.addColorStop(0, "rgba(10, 16, 30, 0.75)");
    wg.addColorStop(1, "rgba(5, 8, 16, 0.96)");
    ctx.fillStyle = wg;
    ctx.fillRect(0, waterY, W, H - waterY);
    // Shimmering horizontal reflection bands
    for (var i = 0; i < 42; i++) {
      var ry = waterY + 6 + Math.pow(i / 42, 1.45) * (H - waterY - 24);
      var rw = (18 + (1 - i / 42) * 115) * (0.6 + rng() * 0.7);
      ctx.globalAlpha = Math.max(0.05, 0.48 * (1 - i / 42));
      ctx.fillStyle = glowCol || "#FDE68A";
      ctx.fillRect(sunX - rw / 2 + (rng() - 0.5) * 28, ry, rw, 2 + rng() * 2.5);
    }
    ctx.restore();
  }

  function kcDrawLotus(ctx, cx, cy, scale, col1, col2) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    var angles = [-0.85, -0.52, -0.22, 0, 0.22, 0.52, 0.85];
    angles.forEach(function(a, idx) {
      ctx.save();
      ctx.rotate(a);
      var g = ctx.createLinearGradient(0, -55, 0, 0);
      g.addColorStop(0, idx === 3 ? "#FFF1F2" : col1);
      g.addColorStop(1, col2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-18, -22, -14, -46, 0, -58 + Math.abs(a) * 14);
      ctx.bezierCurveTo(14, -46, 18, -22, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function kcPaintCinematicCover(canvas, opts) {
    if (!canvas) return "";
    var ctx = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;
    var sceneId = opts.sceneId || "diya_lamp";
    var sc = SCENE_SPECS.find(function(s) { return s.id === sceneId; }) || SCENE_SPECS[3];
    var seed = (opts.seed >>> 0) || kcHash32((opts.title || "") + "|" + sceneId);
    var rng = kcMakeRng(seed);
    var pal = opts.palette || sc.palettes[seed % sc.palettes.length];

    // 1. Rich Multi-Stop Atmospheric Sky Background
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, pal.sky[0]);
    bg.addColorStop(0.38, pal.sky[1]);
    bg.addColorStop(0.72, pal.sky[2]);
    bg.addColorStop(1, pal.sky[3] || pal.sky[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Light source X varies per poem seed for genuine layout diversity!
    var focusX = W * (0.28 + (seed % 5) * 0.11);
    var focusY = H * (0.24 + ((seed >> 3) % 4) * 0.045);

    // 2. Scene-Specific Multi-Layer Painterly Worlds
    if (sceneId === "himalaya") {
      kcDrawStarfield(ctx, W, H, rng, 55, "#FFFDF7");
      kcDrawSoftGlow(ctx, focusX, focusY + 30, W * 0.42, pal.glow, 0.55);
      kcDrawSunRays(ctx, focusX, focusY + 30, W, H, 10, pal.accent, rng);
      // Glowing alpine sun/moon orb
      ctx.fillStyle = "#FFFDF5";
      ctx.beginPath(); ctx.arc(focusX, focusY + 30, W * 0.08, 0, Math.PI * 2); ctx.fill();
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.14, H * 0.45, 9);
      kcDrawMountainLayer(ctx, W, H, H * 0.64, H * 0.28, 6, pal.hill1, pal.snow, rng);
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.48, H * 0.68, 7);
      kcDrawMountainLayer(ctx, W, H, H * 0.78, H * 0.22, 5, pal.hill2, pal.snow, rng);
      kcDrawBirds(ctx, W * 0.62, H * 0.32, 6, W / 600, "#0F172A", rng);
      kcDrawBokeh(ctx, W, H, rng, 18, pal.snow, pal.accent);
    } else if (sceneId === "moonlight_romance") {
      kcDrawStarfield(ctx, W, H, rng, 90, "#EFF6FF");
      var moonX = W * (0.34 + (seed % 3) * 0.16);
      var moonY = H * 0.25;
      kcDrawSoftGlow(ctx, moonX, moonY, W * 0.42, pal.glow, 0.55);
      // Luminous Full Moon with delicate craters
      ctx.save();
      var mg = ctx.createRadialGradient(moonX - 15, moonY - 15, 8, moonX, moonY, W * 0.145);
      mg.addColorStop(0, "#FFFFFF"); mg.addColorStop(0.7, "#FEF9C3"); mg.addColorStop(1, "#CBD5E1");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(moonX, moonY, W * 0.145, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.12; ctx.fillStyle = "#64748B";
      ctx.beginPath(); ctx.arc(moonX - 18, moonY + 12, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(moonX + 22, moonY - 14, 11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.16, H * 0.42, 7);
      kcDrawWaterReflection(ctx, W, H, H * 0.62, moonX, pal.accent, rng);
      kcDrawCoupleSilhouette(ctx, W * 0.5, H * 0.72, W / 560, "#090614", pal.accent);
      kcDrawBokeh(ctx, W, H, rng, 28, "#FEF08A", "#C4B5FD");
    } else if (sceneId === "monsoon_umbrella") {
      kcDrawClouds(ctx, W, H, rng, "#0F172A", 0, H * 0.32, 12);
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.15, H * 0.44, 8);
      // Warm street lantern glow in background
      var lampX = W * (seed % 2 === 0 ? 0.22 : 0.78);
      kcDrawSoftGlow(ctx, lampX, H * 0.34, W * 0.34, pal.glow, 0.62);
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath(); ctx.arc(lampX, H * 0.34, 10, 0, Math.PI * 2); ctx.fill();
      kcDrawWaterReflection(ctx, W, H, H * 0.68, lampX, pal.glow, rng);
      kcDrawUmbrellaCouple(ctx, W * 0.52, H * 0.73, W / 580, "#0B111C", pal.accent);
      // Dramatic diagonal rain streaks
      ctx.save();
      ctx.strokeStyle = "rgba(224, 242, 254, 0.38)";
      ctx.lineWidth = 1.2;
      for (var r = 0; r < 115; r++) {
        var rx1 = rng() * (W + 120) - 60;
        var ry1 = rng() * H;
        var rLen = 18 + rng() * 34;
        ctx.beginPath();
        ctx.moveTo(rx1, ry1);
        ctx.lineTo(rx1 - rLen * 0.28, ry1 + rLen);
        ctx.stroke();
      }
      ctx.restore();
      kcDrawBokeh(ctx, W, H, rng, 22, pal.glow, "#BAE6FD");
    } else if (sceneId === "diya_lamp") {
      kcDrawStarfield(ctx, W, H, rng, 45, "#FEF3C7");
      kcDrawSunRays(ctx, W * 0.5, H * 0.44, W, H, 12, "#FDE68A", rng);
      kcDrawMughalArch(ctx, W, H, "rgba(24, 5, 10, 0.52)", "rgba(253, 224, 71, 0.45)");
      kcDrawWaterReflection(ctx, W, H, H * 0.66, W * 0.5, "#F59E0B", rng);
      kcDrawGlowingDiya(ctx, W * 0.5, H * 0.58, W / 560);
      // Floating golden embers
      kcDrawBokeh(ctx, W, H, rng, 34, "#FEF08A", "#FB923C");
    } else if (sceneId === "love_bridal_crimson") {
      var lVar = seed % 3;
      kcDrawSoftGlow(ctx, W * (lVar === 1 ? 0.36 : 0.5), H * 0.34, W * 0.55, pal.glow, 0.5);
      kcDrawSunRays(ctx, W * 0.5, H * 0.30, W, H, 10, pal.accent, rng);
      if (lVar === 0) {
        kcDrawMughalArch(ctx, W, H, "rgba(38, 4, 14, 0.58)", "rgba(253, 230, 138, 0.62)");
        kcDrawCoupleSilhouette(ctx, W * 0.5, H * 0.69, W / 540, "#1A030B", "#FDE68A");
      } else if (lVar === 1) {
        // Moonlit Crimson Terrace + Glowing Lotus Pond + Crescent Moon (distinct from couple!)
        kcDrawStarfield(ctx, W, H, rng, 55, "#FFF1F2");
        ctx.save();
        ctx.fillStyle = "#FEF9C3";
        ctx.beginPath(); ctx.arc(W * 0.68, H * 0.24, 38, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.sky[1];
        ctx.beginPath(); ctx.arc(W * 0.68 + 14, H * 0.24 - 8, 34, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        kcDrawWaterReflection(ctx, W, H, H * 0.58, W * 0.68, "#FDA4AF", rng);
        kcDrawLotus(ctx, W * 0.5, H * 0.63, W / 480, "#FDA4AF", "#9F1239");
        kcDrawBirds(ctx, W * 0.34, H * 0.28, 5, W / 560, "#2A0410", rng);
      } else {
        // Royal Golden Jharokha + Glowing Diya + Flowing Rose-Silk Curtain
        kcDrawMughalArch(ctx, W, H, "rgba(44, 6, 18, 0.62)", "#FEF08A");
        kcDrawGlowingDiya(ctx, W * 0.5, H * 0.55, W / 600);
        kcDrawLotus(ctx, W * 0.28, H * 0.66, W / 740, "#F9A8D4", "#881337");
        kcDrawLotus(ctx, W * 0.72, H * 0.66, W / 740, "#F9A8D4", "#881337");
      }
      // Floating glowing rose petals
      ctx.save();
      for (var p = 0; p < 28; p++) {
        ctx.save();
        ctx.translate(rng() * W, rng() * H * 0.85);
        ctx.rotate(rng() * Math.PI * 2);
        ctx.globalAlpha = 0.45 + rng() * 0.45;
        ctx.fillStyle = p % 2 === 0 ? "#FB7185" : "#F43F5E";
        ctx.beginPath();
        ctx.ellipse(0, 0, 5 + rng() * 8, 3 + rng() * 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      kcDrawBokeh(ctx, W, H, rng, 30, "#FDE68A", "#FDA4AF");
    } else if (sceneId === "separation_candle") {
      kcDrawStarfield(ctx, W, H, rng, 60, "#E9D5FF");
      // Crescent moon in misty sky
      var cmX = W * 0.72, cmY = H * 0.22;
      kcDrawSoftGlow(ctx, cmX, cmY, W * 0.28, pal.fog, 0.35);
      ctx.save();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath(); ctx.arc(cmX, cmY, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.sky[1];
      ctx.beginPath(); ctx.arc(cmX + 12, cmY - 8, 30, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.22, H * 0.52, 8);
      // Glowing wax candle on windowsill
      var canX = W * 0.34, canY = H * 0.54;
      kcDrawSoftGlow(ctx, canX, canY - 38, 135, "#F59E0B", 0.48);
      ctx.fillStyle = "#FEF3C7";
      ctx.fillRect(canX - 15, canY, 30, 115);
      ctx.fillStyle = "#FDE047";
      ctx.beginPath();
      ctx.moveTo(canX, canY - 56);
      ctx.bezierCurveTo(canX + 18, canY - 26, canX + 14, canY - 2, canX, canY);
      ctx.bezierCurveTo(canX - 14, canY - 2, canX - 18, canY - 26, canX, canY - 56);
      ctx.fill();
      // Rain streaks on glass + bokeh
      ctx.strokeStyle = "rgba(226,232,240,0.22)";
      ctx.lineWidth = 1.2;
      for (var k = 0; k < 48; k++) {
        var rx2 = rng() * W, ry2 = rng() * H * 0.78;
        ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 4, ry2 + 24 + rng() * 25); ctx.stroke();
      }
      kcDrawBokeh(ctx, W, H, rng, 20, "#FDE68A", "#DDD6FE");
    } else if (sceneId === "patriot_tricolor") {
      kcDrawSunRays(ctx, W * 0.5, H * 0.38, W, H, 16, "#FEF08A", rng);
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.38, W * 0.44, "#FDE047", 0.5);
      // Flowing luminous tricolor ribbons across sky
      var bands = ["rgba(255, 153, 51, 0.72)", "rgba(255, 255, 255, 0.78)", "rgba(19, 136, 8, 0.72)"];
      bands.forEach(function(col, idx) {
        ctx.save();
        ctx.fillStyle = col;
        var yBase = H * (0.28 + idx * 0.095);
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        ctx.bezierCurveTo(W * 0.35, yBase - 42, W * 0.65, yBase + 46, W, yBase - 14);
        ctx.lineTo(W, yBase + 46);
        ctx.bezierCurveTo(W * 0.65, yBase + 102, W * 0.35, yBase + 14, 0, yBase + 56);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      // Ashoka Chakra luminous emblem
      ctx.save();
      ctx.strokeStyle = "#1E3A8A";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.42, 42, 0, Math.PI * 2); ctx.stroke();
      for (var sp = 0; sp < 24; sp++) {
        var sa = (sp / 24) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.42);
        ctx.lineTo(W * 0.5 + Math.cos(sa) * 41, H * 0.42 + Math.sin(sa) * 41); ctx.stroke();
      }
      ctx.restore();
      kcDrawMountainLayer(ctx, W, H, H * 0.75, H * 0.14, 4, pal.hill2, null, rng);
      kcDrawBirds(ctx, W * 0.5, H * 0.22, 8, W / 580, "#2A0A04", rng);
    } else if (sceneId === "devotion_temple") {
      kcDrawSunRays(ctx, W * 0.5, H * 0.34, W, H, 14, "#FDE68A", rng);
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.34, W * 0.45, "#FBBF24", 0.58);
      // Sacred Temple Shikhara silhouette
      ctx.save();
      ctx.fillStyle = pal.hill2;
      var tx = W * 0.5, ty = H * 0.64;
      ctx.beginPath();
      ctx.moveTo(tx - 110, ty);
      ctx.lineTo(tx - 88, ty - 75);
      ctx.quadraticCurveTo(tx - 55, ty - 190, tx, ty - 250);
      ctx.quadraticCurveTo(tx + 55, ty - 190, tx + 88, ty - 75);
      ctx.lineTo(tx + 110, ty);
      ctx.closePath();
      ctx.fill();
      // Kalash spire
      ctx.fillStyle = "#FDE047";
      ctx.beginPath(); ctx.arc(tx, ty - 258, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(tx - 2, ty - 282, 4, 24);
      // Side domes
      [-135, 135].forEach(function(dx) {
        ctx.fillStyle = pal.hill1;
        ctx.beginPath();
        ctx.moveTo(tx + dx - 45, ty);
        ctx.quadraticCurveTo(tx + dx, ty - 125, tx + dx + 45, ty);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
      kcDrawWaterReflection(ctx, W, H, H * 0.64, W * 0.5, "#FDE047", rng);
      kcDrawLotus(ctx, W * 0.5, H * 0.69, W / 560, "#F472B6", "#9D174D");
      kcDrawBokeh(ctx, W, H, rng, 28, "#FEF08A", "#FB923C");
    } else if (sceneId === "nature_spring_forest") {
      kcDrawSunRays(ctx, focusX, H * 0.18, W, H, 12, "#FEF08A", rng);
      kcDrawSoftGlow(ctx, focusX, H * 0.24, W * 0.45, "#FDE68A", 0.52);
      kcDrawMountainLayer(ctx, W, H, H * 0.66, H * 0.16, 5, pal.hill1, null, rng);
      // Lush framing tree foliage silhouettes
      ctx.save();
      ctx.fillStyle = pal.hill2;
      for (var t = 0; t < 18; t++) {
        var bx = (t < 9) ? (rng() * W * 0.38) : (W - rng() * W * 0.38);
        var by = rng() * H * 0.52;
        ctx.globalAlpha = 0.55 + rng() * 0.35;
        ctx.beginPath(); ctx.arc(bx, by, 28 + rng() * 44, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      kcDrawWaterReflection(ctx, W, H, H * 0.67, focusX, "#FEF08A", rng);
      kcDrawLotus(ctx, W * 0.32, H * 0.72, W / 650, "#F9A8D4", "#BE185D");
      kcDrawLotus(ctx, W * 0.68, H * 0.70, W / 720, "#FDE68A", "#D97706");
      kcDrawBokeh(ctx, W, H, rng, 34, "#FEF08A", "#A7F3D0");
    } else if (sceneId === "river_boat_horizon") {
      kcDrawSoftGlow(ctx, focusX, H * 0.48, W * 0.44, pal.glow, 0.62);
      kcDrawSunRays(ctx, focusX, H * 0.48, W, H, 10, pal.accent, rng);
      ctx.fillStyle = "#FFFDF5";
      ctx.beginPath(); ctx.arc(focusX, H * 0.50, W * 0.105, 0, Math.PI * 2); ctx.fill();
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.12, H * 0.44, 9);
      kcDrawMountainLayer(ctx, W, H, H * 0.57, H * 0.11, 5, pal.hill1, null, rng);
      kcDrawWaterReflection(ctx, W, H, H * 0.57, focusX, pal.accent, rng);
      // Silhouetted wooden boat & boatman
      ctx.save();
      var btx = W * 0.52, bty = H * 0.67;
      ctx.fillStyle = "#080D16";
      ctx.beginPath();
      ctx.moveTo(btx - 78, bty);
      ctx.quadraticCurveTo(btx, bty + 26, btx + 82, bty - 6);
      ctx.quadraticCurveTo(btx + 54, bty + 18, btx - 58, bty + 16);
      ctx.closePath();
      ctx.fill();
      // Boatman silhouette + oar
      ctx.beginPath(); ctx.arc(btx - 16, bty - 32, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(btx - 28, bty); ctx.lineTo(btx - 22, bty - 24); ctx.lineTo(btx - 6, bty - 20); ctx.lineTo(btx - 4, bty); ctx.fill();
      ctx.strokeStyle = "#080D16"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(btx - 10, bty - 18); ctx.lineTo(btx + 28, bty + 34); ctx.stroke();
      ctx.restore();
      kcDrawBirds(ctx, W * 0.35, H * 0.28, 7, W / 580, "#1E1B4B", rng);
    } else if (sceneId === "sunrise_inspiration") {
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.46, W * 0.52, pal.glow, 0.65);
      kcDrawSunRays(ctx, W * 0.5, H * 0.46, W, H, 16, "#FEF08A", rng);
      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.46, W * 0.125, 0, Math.PI * 2); ctx.fill();
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.14, H * 0.48, 8);
      kcDrawMountainLayer(ctx, W, H, H * 0.68, H * 0.17, 5, pal.hill1, null, rng);
      kcDrawMountainLayer(ctx, W, H, H * 0.78, H * 0.14, 4, pal.hill2, null, rng);
      kcDrawBirds(ctx, W * 0.5, H * 0.30, 11, W / 520, "#2A0810", rng);
      kcDrawBokeh(ctx, W, H, rng, 22, "#FEF08A", "#FDBA74");
    } else if (sceneId === "royal_ghazal_mehfil") {
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.34, W * 0.48, pal.glow, 0.52);
      kcDrawMughalArch(ctx, W, H, "rgba(24, 4, 10, 0.65)", "#FDE68A");
      // Hanging royal fanoos lantern
      ctx.strokeStyle = "#FDE68A"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H * 0.26); ctx.stroke();
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.30, 110, "#FBBF24", 0.58);
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.moveTo(W * 0.5, H * 0.25); ctx.lineTo(W * 0.5 + 18, H * 0.30); ctx.lineTo(W * 0.5, H * 0.36); ctx.lineTo(W * 0.5 - 18, H * 0.30);
      ctx.closePath(); ctx.fill();
      // Graceful quill & inkwell silhouette in golden haze
      ctx.save();
      ctx.translate(W * 0.5, H * 0.58);
      ctx.strokeStyle = "#FDE68A"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-45, 50); ctx.quadraticCurveTo(10, -20, 68, -90); ctx.stroke();
      ctx.fillStyle = "rgba(253,230,138,0.28)";
      ctx.beginPath();
      ctx.moveTo(68, -90);
      ctx.bezierCurveTo(18, -66, -16, -24, -18, 18);
      ctx.bezierCurveTo(22, -4, 54, -44, 68, -90);
      ctx.fill();
      ctx.restore();
      kcDrawBokeh(ctx, W, H, rng, 34, "#FEF08A", "#F59E0B");
    } else if (sceneId === "mother_home_village") {
      kcDrawSoftGlow(ctx, focusX, H * 0.38, W * 0.44, pal.glow, 0.55);
      kcDrawSunRays(ctx, focusX, H * 0.38, W, H, 10, "#FEF08A", rng);
      kcDrawClouds(ctx, W, H, rng, pal.fog, H * 0.14, H * 0.38, 7);
      kcDrawMountainLayer(ctx, W, H, H * 0.66, H * 0.10, 4, pal.hill1, null, rng);
      // Warm village home & glowing doorway silhouette
      ctx.save();
      ctx.fillStyle = pal.hill2;
      var hx = W * 0.52, hy = H * 0.69;
      ctx.fillRect(hx - 85, hy - 68, 170, 82);
      ctx.beginPath(); ctx.moveTo(hx - 108, hy - 64); ctx.lineTo(hx, hy - 128); ctx.lineTo(hx + 108, hy - 64); ctx.closePath(); ctx.fill();
      // Warm glowing hearth window & door
      kcDrawSoftGlow(ctx, hx, hy - 25, 65, "#FBBF24", 0.55);
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(hx - 16, hy - 48, 32, 48);
      ctx.fillRect(hx - 62, hy - 42, 22, 22);
      ctx.fillRect(hx + 40, hy - 42, 22, 22);
      ctx.restore();
      kcDrawBirds(ctx, W * 0.3, H * 0.25, 6, W / 580, "#2A1508", rng);
      kcDrawBokeh(ctx, W, H, rng, 20, "#FEF08A", "#FDBA74");
    } else if (sceneId === "cosmos_philosophy") {
      kcDrawStarfield(ctx, W, H, rng, 150, "#FFFFFF");
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.36, W * 0.52, pal.glow, 0.46);
      kcDrawSoftGlow(ctx, W * 0.35, H * 0.48, W * 0.34, "#EC4899", 0.22);
      // Sacred Cosmic Mandala Geometry
      ctx.save();
      ctx.translate(W * 0.5, H * 0.40);
      ctx.strokeStyle = "rgba(253, 224, 71, 0.42)";
      ctx.lineWidth = 1.6;
      [62, 108, 156].forEach(function(rad) {
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      });
      for (var p2 = 0; p2 < 12; p2++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath(); ctx.ellipse(0, -80, 18, 48, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      kcDrawBokeh(ctx, W, H, rng, 26, "#C4B5FD", "#FDE047");
    } else if (sceneId === "satire_theatre") {
      // Dramatic theatre spotlights & velvet stage curtains
      kcDrawSunRays(ctx, W * 0.2, 0, W, H, 6, "#FDE047", rng);
      kcDrawSunRays(ctx, W * 0.8, 0, W, H, 6, "#F472B6", rng);
      ctx.save();
      ctx.fillStyle = "rgba(91, 17, 24, 0.72)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.28, 0); ctx.quadraticCurveTo(W * 0.12, H * 0.38, 0, H * 0.68); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.72, 0); ctx.quadraticCurveTo(W * 0.88, H * 0.38, W, H * 0.68); ctx.closePath(); ctx.fill();
      ctx.restore();
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.42, W * 0.38, "#FDE047", 0.36);
      kcDrawBokeh(ctx, W, H, rng, 34, "#FEF08A", "#F9A8D4");
    } else {
      // childhood_butterfly — Enchanted Fairy Twilight
      kcDrawStarfield(ctx, W, H, rng, 85, "#FEF9C3");
      kcDrawSoftGlow(ctx, W * 0.5, H * 0.30, W * 0.44, pal.glow, 0.5);
      // Glowing butterflies
      for (var bf = 0; bf < 7; bf++) {
        var bfx = W * (0.18 + rng() * 0.64);
        var bfy = H * (0.18 + rng() * 0.46);
        var bfs = 12 + rng() * 14;
        ctx.save();
        ctx.translate(bfx, bfy);
        ctx.rotate((rng() - 0.5) * 0.8);
        ctx.fillStyle = bf % 2 === 0 ? "#FDE047" : "#F9A8D4";
        ctx.globalAlpha = 0.82;
        ctx.beginPath(); ctx.ellipse(-bfs * 0.6, -bfs * 0.2, bfs, bfs * 0.65, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bfs * 0.6, -bfs * 0.2, bfs, bfs * 0.65, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      kcDrawMountainLayer(ctx, W, H, H * 0.74, H * 0.11, 4, pal.hill1, null, rng);
      kcDrawBokeh(ctx, W, H, rng, 30, "#FEF08A", "#FBCFE8");
    }

    // 3. Cinematic Edge Vignette + Deep Bottom Scrim (for crisp Kavya Chaupal crisp title legibility!)
    var vig = ctx.createRadialGradient(W * 0.5, H * 0.42, W * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.74);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(8, 3, 8, 0.58)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    if (!opts.noText) {
      var scrim = ctx.createLinearGradient(0, H * 0.48, 0, H);
      scrim.addColorStop(0, "rgba(10, 4, 8, 0)");
      scrim.addColorStop(0.55, "rgba(10, 4, 8, 0.74)");
      scrim.addColorStop(1, "rgba(8, 3, 6, 0.96)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, H * 0.48, W, H * 0.52);

      // Subtle royal inner border line
      ctx.save();
      ctx.strokeStyle = "rgba(253, 230, 138, 0.36)";
      ctx.lineWidth = Math.max(1.5, W / 320);
      ctx.strokeRect(12, 12, W - 24, H - 24);
      ctx.restore();

      // Dramatic Embossed Calligraphic Devanagari Title (Kavya Chaupal Royal Poster Style!)
      var titleStr = String(opts.title || "").trim();
      if (titleStr) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var maxTW = W * 0.84;
        var fs = Math.round(W * (titleStr.length <= 12 ? 0.095 : (titleStr.length <= 22 ? 0.078 : 0.064)));
        var tLines = [];
        while (fs >= Math.round(W * 0.046)) {
          ctx.font = "700 " + fs + "px 'Yatra One', 'Rozha One', serif";
          var words = titleStr.split(/\s+/);
          tLines = [];
          var cur = "";
          words.forEach(function(w) {
            var test = cur ? (cur + " " + w) : w;
            if (ctx.measureText(test).width <= maxTW) cur = test;
            else { if (cur) tLines.push(cur); cur = w; }
          });
          if (cur) tLines.push(cur);
          if (tLines.length <= 2) break;
          fs -= 3;
        }
        if (tLines.length > 2) tLines = [tLines[0], tLines.slice(1).join(" ").slice(0, 20) + "…"];

        var lh = Math.round(fs * 1.22);
        var baseTitleY = H * (opts.showBottomChip ? 0.76 : 0.82) - ((tLines.length - 1) * lh) / 2;

        // Subtle gold ornamental line above title
        ctx.strokeStyle = pal.accent || "#FDE68A";
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2;
        var lineY = baseTitleY - fs * 0.78;
        ctx.beginPath();
        ctx.moveTo(W * 0.34, lineY); ctx.lineTo(W * 0.45, lineY);
        ctx.moveTo(W * 0.55, lineY); ctx.lineTo(W * 0.66, lineY);
        ctx.stroke();
        ctx.fillStyle = pal.accent || "#FDE68A";
        ctx.font = "700 " + Math.round(W * 0.028) + "px serif";
        ctx.fillText("✦", W * 0.5, lineY + 1);

        ctx.globalAlpha = 1;
        ctx.font = "700 " + fs + "px 'Yatra One', 'Rozha One', serif";
        var tg = ctx.createLinearGradient(0, baseTitleY - fs, 0, baseTitleY + lh);
        tg.addColorStop(0, "#FFFFFF");
        tg.addColorStop(0.55, "#FEF3C7");
        tg.addColorStop(1, pal.accent || "#F59E0B");

        tLines.forEach(function(ln, idx) {
          var ty2 = baseTitleY + idx * lh;
          ctx.shadowColor = "rgba(0,0,0,0.88)";
          ctx.shadowBlur = 16;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = tg;
          ctx.fillText(ln, W * 0.5, ty2);
        });
        ctx.restore();
      }

      // Optional micro-scene motif subtitle inside poster (skip when HTML bottom chip is shown so ZERO overlap!)
      if (opts.subtitle && !opts.showBottomChip) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "600 " + Math.round(W * 0.032) + "px 'Noto Sans Devanagari', sans-serif";
        ctx.fillStyle = "rgba(254, 243, 199, 0.88)";
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 6;
        ctx.fillText(opts.subtitle, W * 0.5, H * 0.905);
        ctx.restore();
      }
    }

    try {
      return canvas.toDataURL(opts.mime || "image/jpeg", opts.quality || 0.88);
    } catch (e) {
      return "";
    }
  }

  function kcSvgEsc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function kcBuildSceneArtSvgMarkup(sceneId, acc, glw, sk, seed) {
    // ZERO childish geometric shapes (NO fake houses, NO triangle mountains, NO clipart!).
    // Pure museum-grade royal silk-velvet atmosphere with delicate golden corner filigree until the real AI painting loads.
    return (
      '<rect x="16" y="16" width="448" height="608" rx="22" fill="none" stroke="' + acc + '" stroke-width="1.4" stroke-opacity="0.45"/>' +
      '<rect x="26" y="26" width="428" height="588" rx="16" fill="none" stroke="' + acc + '" stroke-width="0.8" stroke-dasharray="3 5" stroke-opacity="0.32"/>' +
      '<path d="M56 590 L56 172 Q56 96 240 58 Q424 96 424 172 L424 590" fill="none" stroke="' + acc + '" stroke-width="1.4" stroke-opacity="0.35"/>' +
      '<circle cx="240" cy="212" r="126" fill="none" stroke="' + glw + '" stroke-width="1" stroke-dasharray="4 6" stroke-opacity="0.26"/>' +
      '<circle cx="240" cy="212" r="86" fill="' + glw + '" fill-opacity="0.10" stroke="' + acc + '" stroke-width="0.9" stroke-opacity="0.28"/>' +
      '<path d="M240 150 Q262 184 240 212 Q218 184 240 150 Z M240 274 Q262 240 240 212 Q218 240 240 274 Z M178 212 Q212 190 240 212 Q212 234 178 212 Z M302 212 Q268 190 240 212 Q268 234 302 212 Z" fill="' + glw + '" fill-opacity="0.14"/>'
    );
  }

  function kcBuildInstantSvgCover(dna, artOnly) {
    var pal = (dna && dna.palette) || { sky: ["#4A0E17", "#7B1620", "#2B070D", "#120306"], accent: "#F7DC8B", glow: "#FDE68A" };
    var sk = pal.sky || ["#4A0E17", "#7B1620", "#2B070D", "#120306"];
    var acc = pal.accent || "#F7DC8B";
    var glw = pal.glow || "#FDE68A";
    var sceneId = (dna && dna.scene && dna.scene.id) || "royal_ghazal_mehfil";
    var artMarkup = kcBuildSceneArtSvgMarkup(sceneId, acc, glw, sk, dna && dna.seed);

    if (artOnly) {
      // Pure atmospheric painted artwork — ZERO text baked inside SVG so Flash Corner / Cards / Reader NEVER have double overlapping text!
      var pureSvg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">' +
        '<defs>' +
          '<linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">' +
            '<stop offset="0%" stop-color="' + sk[0] + '"/>' +
            '<stop offset="48%" stop-color="' + (sk[1] || sk[0]) + '"/>' +
            '<stop offset="100%" stop-color="' + (sk[3] || sk[2] || "#16050A") + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="halo" cx="50%" cy="32%" r="58%">' +
            '<stop offset="0%" stop-color="' + glw + '" stop-opacity="0.40"/>' +
            '<stop offset="65%" stop-color="' + acc + '" stop-opacity="0.12"/>' +
            '<stop offset="100%" stop-color="#000" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="480" height="640" fill="url(#bg)"/>' +
        '<rect width="480" height="640" fill="url(#halo)"/>' +
        artMarkup +
        '<path d="M24 616 L24 146 Q24 68 240 42 Q456 68 456 146 L456 616 Z" fill="none" stroke="' + acc + '" stroke-width="1.6" stroke-opacity="0.42"/>' +
        '</svg>';
      return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(pureSvg);
    }

    var rawTitle = String((dna && dna.title) || "काव्य चौपाल").trim();
    var rawPoet = String((dna && dna.poet) || "काव्य चौपाल").trim();
    var rawLines = Array.isArray(dna && dna.lines) ? dna.lines.filter(Boolean).slice(0, 2) : [];
    var tLines = kcWrapDevanagariLines(rawTitle, 17, 2);
    var t1 = tLines[0] || rawTitle;
    var t2 = tLines[1] || "";
    var titleFontSize = (t1.length > 16 || t2.length > 16) ? 24 : 28;
    var l1 = rawLines[0] ? kcWrapDevanagariLines(rawLines[0], 34, 1)[0] : "";
    var l2 = rawLines[1] ? kcWrapDevanagariLines(rawLines[1], 34, 1)[0] : "";
    var sceneLbl = ((dna && dna.scene && dna.scene.icon) ? dna.scene.icon + " " : "✦ ") + String((dna && dna.scene && dna.scene.label) || "काव्य भाव").slice(0, 26);
    var escX = function(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    var pInit = rawPoet.charAt(0) || "क";

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640">' +
      '<defs>' +
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + sk[0] + '"/>' +
          '<stop offset="52%" stop-color="' + (sk[1] || sk[0]) + '"/>' +
          '<stop offset="100%" stop-color="' + (sk[3] || sk[2] || "#16050A") + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="halo" cx="50%" cy="28%" r="52%">' +
          '<stop offset="0%" stop-color="' + glw + '" stop-opacity="0.34"/>' +
          '<stop offset="62%" stop-color="' + acc + '" stop-opacity="0.10"/>' +
          '<stop offset="100%" stop-color="#000" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="480" height="640" fill="url(#bg)"/>' +
      '<rect width="480" height="640" fill="url(#halo)"/>' +
      artMarkup +
      '<path d="M36 600 L36 156 Q36 80 240 52 Q444 80 444 156 L444 600 Z" fill="rgba(14,4,8,0.22)" stroke="' + acc + '" stroke-width="2" stroke-opacity="0.78"/>' +
      '<text x="240" y="40" text-anchor="middle" fill="' + acc + '" font-family="Noto Sans Devanagari,sans-serif" font-size="13.5" font-weight="700" letter-spacing="1">✦ काव्य चौपाल • भाव-चित्र ✦</text>' +
      '<text x="240" y="' + (t2 ? 310 : 330) + '" text-anchor="middle" fill="#FFFDF7" font-family="Yatra One,Noto Serif Devanagari,serif" font-size="' + titleFontSize + '" font-weight="700">' + escX(t1) + '</text>' +
      (t2 ? '<text x="240" y="346" text-anchor="middle" fill="#FFFDF7" font-family="Yatra One,Noto Serif Devanagari,serif" font-size="' + (titleFontSize - 2) + '" font-weight="700">' + escX(t2) + '</text>' : '') +
      '<rect x="96" y="370" width="288" height="28" rx="14" fill="rgba(16,5,9,0.76)" stroke="' + acc + '" stroke-width="1.1"/>' +
      '<text x="240" y="389" text-anchor="middle" fill="#FFE8A3" font-family="Noto Sans Devanagari,sans-serif" font-size="12" font-weight="700">' + escX(sceneLbl) + '</text>' +
      (l1 ? '<rect x="46" y="414" width="388" height="76" rx="14" fill="rgba(12,4,8,0.58)" stroke="' + acc + '" stroke-opacity="0.32" stroke-width="1"/>' : '') +
      (l1 ? '<text x="240" y="445" text-anchor="middle" fill="#FFF8E8" font-family="Tiro Devanagari Hindi,Noto Serif Devanagari,serif" font-size="15.5">“' + escX(l1) + (l2 ? '' : '”') + '</text>' : '') +
      (l2 ? '<text x="240" y="473" text-anchor="middle" fill="#FCE8B2" font-family="Tiro Devanagari Hindi,Noto Serif Devanagari,serif" font-size="15.5">' + escX(l2) + '”</text>' : '') +
      '<rect x="86" y="516" width="308" height="50" rx="25" fill="rgba(18,5,10,0.86)" stroke="' + acc + '" stroke-width="1.4"/>' +
      '<circle cx="115" cy="541" r="18" fill="' + (sk[1] || "#7B1620") + '" stroke="' + acc + '" stroke-width="1.8"/>' +
      '<text x="115" y="547" text-anchor="middle" fill="#FFE8A3" font-family="Yatra One,serif" font-size="16" font-weight="700">' + escX(pInit) + '</text>' +
      '<text x="255" y="547" text-anchor="middle" fill="#FFE8A3" font-family="Noto Sans Devanagari,sans-serif" font-size="15" font-weight="700">✒️ ' + escX(rawPoet.slice(0, 24)) + '</text>' +
      '</svg>';
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }
  function kcGetOrCreatePoemCover(poem, forceFresh, artOnly) {
    if (!poem) return "";
    // 1. Respect genuine Narrative AI Painting or manually uploaded custom cover FIRST!
    if (!forceFresh && typeof window.kcGetCachedAiBhavForPoem === "function") {
      var aiSaved = window.kcGetCachedAiBhavForPoem(poem);
      if (aiSaved) return aiSaved;
    }
    if (!forceFresh && poem.customCover && !kcIsBrokenExternalImage(poem.customCover)) {
      return poem.customCover;
    }
    if (!forceFresh && poem.aiBhavImage && /^https?:\/\//i.test(String(poem.aiBhavImage).trim()) && !kcIsBrokenExternalImage(poem.aiBhavImage)) {
      return String(poem.aiBhavImage).trim();
    }
    if (!forceFresh && poem.bhavImage && /^https?:\/\//i.test(String(poem.bhavImage).trim()) && !kcIsBrokenExternalImage(poem.bhavImage)) {
      return String(poem.bhavImage).trim();
    }
    if (!forceFresh && poem.bhavImage && !kcIsBrokenExternalImage(poem.bhavImage) && poem.bhavImage.indexOf("data:image/") === 0 && poem.isCustomUploadedCover) {
      return poem.bhavImage;
    }
    var dna = kcExtractPoemVisualDNA(poem);
    var cacheKey = (forceFresh ? "hd_" : (artOnly ? "art_" : "svg_")) + (poem.id || "p") + "_" + dna.seed + "_" + (poem.title || "");
    if (!forceFresh && window.KC_COVER_CACHE[cacheKey]) {
      return window.KC_COVER_CACHE[cacheKey];
    }
    if (!forceFresh) {
      var svgUrl = kcBuildInstantSvgCover(dna, !!artOnly);
      window.KC_COVER_CACHE[cacheKey] = svgUrl;
      var sKeys = Object.keys(window.KC_COVER_CACHE);
      if (sKeys.length > 260) delete window.KC_COVER_CACHE[sKeys[0]];
      return svgUrl;
    }
    var cv = document.getElementById("kc-cine-offscreen-cv");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = "kc-cine-offscreen-cv";
      cv.width = 480;
      cv.height = 640;
      cv.style.display = "none";
      document.body.appendChild(cv);
    } else {
      cv.width = 480;
      cv.height = 640;
    }
    var dataUrl = kcPaintCinematicCover(cv, {
      sceneId: dna.scene.id,
      palette: dna.palette,
      seed: dna.seed,
      title: dna.title,
      subtitle: dna.scene.icon + " " + dna.scene.label + " • " + dna.mood,
      showBottomChip: true,
      mime: "image/jpeg",
      quality: 0.86
    });
    if (dataUrl) {
      window.KC_COVER_CACHE[cacheKey] = dataUrl;
      var keys = Object.keys(window.KC_COVER_CACHE);
      if (keys.length > 220) delete window.KC_COVER_CACHE[keys[0]];
    }
    return dataUrl;
  }
  window.kcGetOrCreatePoemCover = kcGetOrCreatePoemCover;
  window.kcFallbackBrokenPoemImg = function(imgEl, poemId) {
    if (!imgEl || imgEl.dataset.kcFbDone === "1") return;
    try {
      var badSrc = String(imgEl.getAttribute("src") || imgEl.src || "");
      var origSrc = String(imgEl.dataset.kcOrigSrc || badSrc || "").trim();
      // [v170 ZERO-CORS-BLOCK FALLBACK]: If crossOrigin="anonymous" ever fails on a redirect/CDN, strip it and retry origSrc IMMEDIATELY (0ms)!
      if (imgEl.getAttribute("crossorigin") && /^https?:\/\//i.test(origSrc) && !imgEl.dataset.kcCorsStripped) {
        imgEl.dataset.kcCorsStripped = "1";
        imgEl.removeAttribute("crossorigin");
        imgEl.src = "";
        imgEl.src = origSrc;
        return;
      }
      // [v168 BLOB-EVICTION RECOVERY]: If a blob: URL fails, recover immediately from its real HTTPS origSrc before SVG fallback!
      if (/^https?:\/\//i.test(origSrc) && !kcIsBrokenExternalImage(origSrc)) {
        imgEl.dataset.kcOrigSrc = origSrc;
        var tries = Number(imgEl.dataset.kcRetryCnt || 0);
        if (tries < 3) {
          imgEl.dataset.kcRetryCnt = String(tries + 1);
          var waitArr = [900, 2200, 4500];
          setTimeout(function() {
            if (!imgEl || imgEl.dataset.kcFbDone === "1") return;
            var sep = origSrc.indexOf("?") === -1 ? "?" : "&";
            imgEl.src = origSrc + sep + "_r=" + (tries + 1);
          }, waitArr[tries] || 2500);
          return;
        }
      }
      imgEl.dataset.kcFbDone = "1";
      var p = (poemId && window.state && Array.isArray(state.poems))
        ? state.poems.find(function(x) { return x && x.id === poemId; })
        : null;
      var dna = kcExtractPoemVisualDNA(p || { id: poemId || "kavya", title: "काव्य चौपाल", mood: "भक्ति व आध्यात्म" });
      var svgFb = kcBuildInstantSvgCover(dna, true);
      imgEl.src = svgFb;
      var fr = imgEl.closest ? imgEl.closest(".kc-poster-frame") : null;
      if (fr) fr.removeAttribute("data-realvis");
    } catch (e) {}
  };

  function kcComputePoemStarBadge(p) {
    var d = (typeof getTotalDaad === "function") ? getTotalDaad(p) : 0;
    var v = Number((p && p.views) || 0);
    if (d > 0) return "★ " + d;
    var rating = (4.5 + ((kcHash32((p && p.id) || "") % 5) * 0.1)).toFixed(1);
    return rating + " ★";
  }

  function kcCountPoemLines(content) {
    return String(content || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean).length;
  }

  /* ---- 1B. RENDER ROYAL CINEMATIC HORIZONTAL CAROUSEL ("आपके लिए विशेष काव्य चित्र-पटल") ---- */
  window.renderCinematicShowcase = function() {
    var wrap = document.getElementById("kc-cine-carousel-wrap");
    if (!wrap) return;
    var pool = (typeof getChaupalSahityaPoems === "function" ? getChaupalSahityaPoems() : (state.poems || []));
    if (!pool || !pool.length) pool = state.poems || [];
    var _blk08 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    if (_blk08.length) pool = pool.filter(function(p) { return !!p && _blk08.indexOf(String(p.poet || "").trim()) === -1; });
    if (!pool.length) { wrap.innerHTML = ""; return; }

    var showList = pool.slice(0, 8);
    var _cineHtml =
      "<div class=\"kc-cine-showcase\">" +
        "<div class=\"kc-cine-showcase-hdr\" style=\"margin-bottom:9px;\">" +
          "<h2 class=\"kc-cine-showcase-title\" style=\"font-size:17px; margin:0;\">🎬 विशेष काव्य चित्र-पटल</h2>" +
          "<div style=\"display:flex; align-items:center; gap:5px; flex-shrink:0;\">" +
            "<button type=\"button\" class=\"kc-rail-arrow\" title=\"बाएँ सरकाएँ\" onclick=\"kcScrollVidhaRail('kc-cine-main-rail', -1)\">◀</button>" +
            "<button type=\"button\" class=\"kc-rail-arrow\" title=\"दाएँ सरकाएँ\" onclick=\"kcScrollVidhaRail('kc-cine-main-rail', 1)\">▶</button>" +
            "<button type=\"button\" class=\"kc-cine-studio-pill\" style=\"padding:5px 10px; font-size:11.5px;\" onclick=\"openAiStudioModal('image')\">🎨 स्टूडियो</button>" +
          "</div>" +
        "</div>" +
        "<div id=\"kc-cine-main-rail\" class=\"kc-cine-rail\">" +
          showList.map(function(p, sIdx) {
            var cov = (typeof window.kcGetCardCoverUrlForPoem === "function") ? window.kcGetCardCoverUrlForPoem(p) : kcOptCardCoverUrl(kcGetOrCreatePoemCover(p, false, true));
            var isHttpS = (typeof cov === "string" && cov.indexOf("http") === 0);
            var readyCineBlob = (isHttpS && typeof window.kcGetInstantBlobCoverIfReady === "function") ? window.kcGetInstantBlobCoverIfReady(cov) : "";
            var imgAttrS = readyCineBlob
              ? ("src=\"" + readyCineBlob + "\" data-kc-orig-src=\"" + esc(cov) + "\"")
              : ((isHttpS && sIdx >= 2)
                  ? ("src=\"" + KC_TRANSPARENT_PX + "\" data-kc-src=\"" + esc(cov) + "\"")
                  : ("src=\"" + cov + "\"" + (sIdx < 2 ? " fetchpriority=\"high\"" : "")));
            var firstWordPoet = String(p.poet || "").split(" ")[0] || p.poet;
            return "<div class=\"kc-cine-slide\" data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + esc(p.id) + "\" onclick=\"openReader(dec('" + arg(p.id) + "'))\">" +
              "<div class=\"kc-poster-frame\">" +
                "<div class=\"kc-poster-top-row\">" +
                  "<span class=\"kc-poster-genre-pill\">" + esc(p.genre || "काव्य") + "</span>" +
                  "<span class=\"kc-poster-star-pill\">" + esc(kcComputePoemStarBadge(p)) + "</span>" +
                "</div>" +
                "<img " + imgAttrS + " alt=\"" + esc(p.title) + "\" decoding=\"async\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'" + esc(p.id) + "')\" />" +
                "<div class=\"kc-poster-bottom-pill\"><span data-kc-views-pid=\"" + esc(p.id) + "\">👁️ " + kcFormatViewsCompact(typeof kcGetEffectivePoemViews === "function" ? kcGetEffectivePoemViews(p) : (p.views || 0)) + "</span> • " + esc(firstWordPoet) + "</div>" +
              "</div>" +
              "<div class=\"kc-cine-meta-title\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title) + "</div>" +
              "<div class=\"kc-cine-meta-poet\">✒️ " + esc(p.poet) + "</div>" +
            "</div>";
          }).join("") +
        "</div>" +
      "</div>";
    window.kcSetHtmlIfChanged(wrap, _cineHtml);
  };

  /* ---- 1C. UPGRADE poemCardHTML TO ROYAL VERTICAL CINEMATIC CARDS ---- */
  var _kcCmtCntRef = null, _kcCmtCntLen = -1, _kcCmtCntMap = {};
  function kcFastCommentCount(pid) {
    var arr = (window.state && Array.isArray(state.comments)) ? state.comments : [];
    if (arr !== _kcCmtCntRef || arr.length !== _kcCmtCntLen) {
      _kcCmtCntRef = arr; _kcCmtCntLen = arr.length; _kcCmtCntMap = {};
      for (var i = 0; i < arr.length; i++) {
        var k = arr[i] && arr[i].poemId;
        if (k) _kcCmtCntMap[k] = (_kcCmtCntMap[k] || 0) + 1;
      }
    }
    return _kcCmtCntMap[pid] || 0;
  }
  /* [v171 SINGLE-OWNER CARD & KC_LIFECYCLE]: Dead shadowed poemCardHTML & intermediate openReader removed; showcase hooked via KC_LIFECYCLE! */
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderAll:after", "cinematic_showcase", function(ctx) {
      if (!window.kcIsMediaBusy() && ctx && ctx.tab === "poems") {
        try { window.renderCinematicShowcase(); } catch (e) {}
      }
    }, 30);
    // [v172 UNIVERSAL COVER WAKEUP]: Every renderAll (including post-login!) immediately wakes visible covers!
    window.KC_LIFECYCLE.register("renderAll:after", "universal_cover_wakeup", function() {
      if (typeof window.kcObserveLazyCovers === "function") window.kcObserveLazyCovers(document);
    }, 85);
  }

  // Upgrade generateAutoBhavImage so newly published poems automatically get the rich cinematic cover!
  window.generateAutoBhavImage = function(poem) {
    return kcGetOrCreatePoemCover(poem, false);
  };

  /* ============================================================================
     PART 2: KAVYA CHAUPAL NEURO-AI v14.0 — ULTRA-ADVANCED ZERO-KEY, ZERO-LIMIT
     HIGH-TECH AI SUITE (ON-DEVICE GEMINI NANO + LIVE PROSODY CRITIC + RHYME/QAFIYA
     AI + METERED COMPOSER + SAHITYA ENCYCLOPEDIA + FREE HINDI WIKIPEDIA API +
     UNLIMITED HD CINEMATIC COVER STUDIO)
     ============================================================================ */

  var KC_AI_TAB = "qa"; // qa | image | rhyme | enhancer
  var KC_AI_CHAT = [];
  var KC_AI_BUSY = false;
  var KC_AI_ART_STATE = {
    prompt: "",
    title: "",
    poet: "",
    sceneId: "auto",
    paletteIdx: 0,
    ratio: "portrait", // portrait (600x800) | square (1080x1080) | wide (1280x720)
    noText: false,
    seed: Math.floor(Math.random() * 999999),
    targetPoemId: "",
    lastDataUrl: ""
  };
  var KC_RHYME_QUERY = "";
  var KC_ENHANCE_INPUT = "";
  var KC_NANO_AVAILABLE = false;

  // Detect modern Browser Built-in On-Device AI (Chrome Gemini Nano Prompt API — zero key!)
  (function detectBrowserNanoAI() {
    try {
      if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.capabilities === "function") {
        window.ai.languageModel.capabilities().then(function(cap) {
          if (cap && cap.available && cap.available !== "no") KC_NANO_AVAILABLE = true;
        }).catch(function() {});
      } else if (typeof window.LanguageModel !== "undefined" && typeof window.LanguageModel.availability === "function") {
        window.LanguageModel.availability().then(function(av) {
          if (av && av !== "unavailable") KC_NANO_AVAILABLE = true;
        }).catch(function() {});
      }
    } catch (e) {}
  })();

  /* ---- 2A. RICH POETIC HINDI/URDU LEXICON FOR ALGORITHMIC RHYME & QAFIYA AI ---- */
  var KC_POETIC_WORDS = (
    "चाँदनी रागिनी यामिनी दामिनी कामिनी स्वामिनी मोहिनी सोहिनी रोहिणी वाहिनी नंदिनी बंदिनी संगिनी रंगिनी पद्मिनी भाविनी पाविनी " +
    "संध्या वंध्या विंध्या कन्या धन्या अन्या मन्या " +
    "उजाला निराला मतवाला रखवाला दिलवाला सँभाला हवाला ग्वाला ज्वाला माला शाला हाला काला प्याला निवाला " +
    "दीपक नापक व्यापक पावक शावक श्रावक गायक नायक लायक सहायक विधायक विनायक " +
    "सावन पावन भावन मनभावन उपवन आँगन जीवन नंदन चंदन वंदन क्रंदन स्पंदन बंधन मंथन चिंतन गुंजन रंजन " +
    "प्यार यार बार हार सार तार पार द्वार करार बहार फुहार पतवार मल्हार संसार उपहार श्रृंगार विस्तार आकार प्रकार " +
    "सपना अपना जपना तपना खपना रचना बचना सजना भजना सजना गजना " +
    "रात बात साथ हाथ माथ नाथ गाथ पात जात प्रपात प्रभात सौगात बरसात मुलाकात " +
    "दिल मिल खिल सिल बिल झिलमिल हिल शीतल कोमल निर्मल चंचल आँचल अंचल बादल काजल पायल घायल " +
    "नयन शयन चयन वयन गगन मगन लगन पवन नमन चमन दमन सुमन अमन गमन " +
    "सागर गागर नागर डागर उजागर जादूगर कारीगर रहबर हमसफ़र सफ़र डगर नगर अगर मगर लहर शहर पहर कहर " +
    "गीत प्रीत मीत जीत रीत शीत संगीत अतीत पुनीत विनीत नवनीत मनमीत " +
    "आस पास साँस खास घास रास वास विश्वास उजियास प्रकाश आकाश विकास अवकाश सुवास पलास " +
    "धरा जरा भरा खरा हरा वसुंधरा अप्सरा संवरा सवेरा बसेरा अँधेरा घनेरा लुटेरा मेरा तेरा फेरा डेरा " +
    "मन तन धन जन वन घन कन पन नमन वतन चमन रतन पतन गगन मगन लगन सगन " +
    "नदी सदी बदी खदी लदी पदी जदी " +
    "फूल शूल धूल कूल मूल झूल भूल अनमोल बोल डोल मोल खोल गोल कोल " +
    "कविता सरिता ललिता वनिता सविता ममता समता क्षमता रम्यता नम्रता " +
    "आँसू काँसू पाँसू धँसू हँसू बसूँ रहूँ कहूँ सहूँ बहूँ " +
    "नूर हूर दूर चूर सूर मशहूर दस्तूर मज़बूर मजबूर दस्तूर सिंदूर भरपूर मंसूर " +
    "शाम जाम नाम काम दाम राम धाम गाम तमाम सलाम कलाम पयाम आराम " +
    "ख़्वाब जवाब गुलाब शबाब किताब हिसाब आफ़ताब महताब शराब सराब " +
    "कहानी सुहानी दीवानी निशानी जवानी रवानी सयानी पुरानी नूरानी रूहानी तूफ़ानी " +
    "उड़ान पहचान महान जहान आसमान अरमान सम्मान अभिमान वरदान मुस्कान तूफ़ान इंसान " +
    "किरण चरण शरण मरण वरण तरण भरण हरण स्फुरण " +
    "धारा तारा न्यारा प्यारा सहारा किनारा हमारा तुम्हारा इशारा नज़ारा सितारा बंजारा " +
    "ख़ुशी हँसी बसी रसी धँसी फँसी शशि मसि ऋषि " +
    "मंज़िल महफ़िल कातिल साहिल हासिल शामिल काबिल ग़ाफ़िल " +
    "बूँद गूँद मूँद चाँद माँद फाँद छंद मंद बंद गंध सुगंध प्रबंध संबंध अनुबंध " +
    "दीप समीप प्रदीप सुदीप संदीप अदीप " +
    "प्रेम नेम क्षेम हेम " +
    "देश वेश केश शेष अशेष विशेष संदेश उपदेश परिवेश आवेश " +
    "हिमालय देवालय शिवालय विद्यालय पुस्तकालय कार्यालय " +
    "शौर्य धैर्य वीर्य सूर्य आर्य कार्य " +
    "अंबर समंदर सुंदर मंदिर चंदर अंदर बंदर " +
    "साया पाया माया काया छाया जाया लाया भाया " +
    "लहरें बहरें कहरें नहरें पहरें ठहरें " +
    "यादें वादें फ़रियादें इरादें बुनियादें " +
    "आँखें शाखें साखें पाँखें लाखें " +
    "धूप रूप कूप सूप अनूप स्वरूप " +
    "सत्य नित्य कृत्य नृत्य स्तुत्य " +
    "ज्ञान ध्यान मान प्राण त्राण गान बान शान जान अरमान " +
    "ज्योति मोती पोती सोती होती रोती धोती " +
    "रंग संग अंग भंग तरंग उमंग पतंग अनंग मलंग पलंग " +
    "धार पार वार हार सार तार नार कार मार द्वार " +
    "कल पल चल जल थल फल हल बल दल मल शल नल कमल अमल विमल सरल तरल अविरल " +
    "अश्रु वसु शिशु मधु ऋतु सेतु हेतु केतु " +
    "सवेरे अँधेरे घनेरे बसेरे मुँडेरे लुटेरें बिखेरे " +
    "ख्वाहिश बारिश साज़िश कोशिश गुज़ारिश नवाज़िश " +
    "अधूरी पूरी मज़दूरी कस्तूरी सिंदूरी " +
    "मौन कौन पौन गौण " +
    "बहारें फुहारें सितारें किनारें पुकारें संवारें निहारें दुलारें"
  ).split(/\s+/).filter(Boolean);

  // Deduplicate lexicon + dynamically absorb words from all published poems in the app!
  function kcGetExpandedLexicon() {
    var set = new Set(KC_POETIC_WORDS);
    (state.poems || []).forEach(function(p) {
      var ws = String(p.content || "").replace(/[।|,;?!.\"'()\-—\[\]]/g, " ").split(/\s+/);
      ws.forEach(function(w) {
        var cw = w.trim();
        if (cw.length >= 2 && cw.length <= 12 && /^[\u0900-\u097F]+$/.test(cw)) set.add(cw);
      });
    });
    return Array.from(set);
  }

  function kcGetHindiRhymeTail(word) {
    var w = String(word || "").trim().replace(/[^ऀ-ॿ]/g, "");
    if (!w) return { exact: "", vowelTail: "", lastChar: "" };
    // Extract trailing 2-3 Devanagari chars & trailing matra vowel signature
    var matraMap = { "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "े": "ए", "ै": "ऐ", "ो": "ओ", "ौ": "औ", "ं": "अं", "ँ": "अं" };
    var clean = w.replace(/[ँं़]/g, "");
    var exact2 = clean.slice(-2);
    var exact3 = clean.length >= 3 ? clean.slice(-3) : exact2;
    var lastMatra = "";
    for (var i = clean.length - 1; i >= 0; i--) {
      if (matraMap[clean[i]]) { lastMatra = matraMap[clean[i]]; break; }
    }
    if (!lastMatra) lastMatra = "अ";
    return { exact3: exact3, exact2: exact2, lastChar: clean.slice(-1), lastMatra: lastMatra, clean: clean };
  }

  function kcFindRhymesForWord(rawWord) {
    var target = String(rawWord || "").trim().replace(/[^ऀ-ॿ]/g, "");
    if (!target) return { target: "", exact: [], qafiya: [] };
    var lex = kcGetExpandedLexicon();
    var exact = [], qafiya = [];
    var hasMasterCmp = !!(window.KC_AROOZ_API && typeof window.KC_AROOZ_API.compareQafiya === "function");
    var tInfo = hasMasterCmp ? null : kcGetHindiRhymeTail(target);
    lex.forEach(function(w) {
      if (!w || w === target) return;
      if (hasMasterCmp) {
        var cHi = window.KC_AROOZ_API.compareQafiya(target, w, { isUrdu: false });
        if (cHi && cHi.ok && cHi.dosh !== "eeta") {
          exact.push({ word: w, score: 80 + Math.min(25, (cHi.ko || 1) * 10) });
          return;
        }
        var cUr = window.KC_AROOZ_API.compareQafiya(target, w, { isUrdu: true });
        if (cUr && cUr.ok && cUr.dosh !== "eeta") {
          qafiya.push({ word: w, score: 60 });
        }
        return;
      }
      var wi = kcGetHindiRhymeTail(w);
      if (tInfo.exact3.length >= 3 && wi.exact3 === tInfo.exact3) {
        exact.push({ word: w, score: 100 });
      } else if (tInfo.exact2.length >= 2 && wi.exact2 === tInfo.exact2 && wi.lastMatra === tInfo.lastMatra) {
        qafiya.push({ word: w, score: 55 });
      }
    });
    exact.sort(function(a, b) { return b.score - a.score || a.word.length - b.word.length; });
    qafiya.sort(function(a, b) { return a.word.length - b.word.length; });
    return {
      target: target,
      exact: exact.slice(0, 22).map(function(x) { return x.word; }),
      qafiya: qafiya.slice(0, 18).map(function(x) { return x.word; })
    };
  }
  window.kcFindRhymesForWord = kcFindRhymesForWord;

  /* ---- 2B. SAHITYA SHASTRA ENCYCLOPEDIA & METERED POEM COMPOSER ---- */
  var KC_SAHITYA_KB = [
    {
      keys: /(?:भारत|हिन्दुस्तान|हिंदुस्तान|भारतवर्ष)\s*(?:के\s*नाम\s*की\s*(?:उत्पत्ति|व्युत्पत्ति|कहानी)|का\s*(?:नामकरण|नाम\s*(?:भारत|हिन्दुस्तान|हिंदुस्तान|भारतवर्ष|कैसे|क्यों|किसके|पड़ा|रखा|कहाँ))|नामकरण|नाम\s*(?:कैसे|क्यों|किसके|पड़ा|रखा|कहाँ)|को\s*(?:भारत|हिन्दुस्तान|हिंदुस्तान|भारतवर्ष)\s*क्यों)|भारतवर्ष\s*कैसे\s*(?:पड़ा|बना)|आर्यावर्त|नाम\s*(?:भारत|हिन्दुस्तान|हिंदुस्तान|भारतवर्ष)\s*(?:कैसे|क्यों|पड़ा)/i,
      ans: "🇮🇳 **भारत का नाम ‘भारत’ कैसे पड़ा? (प्रामाणिक साहित्यिक व ऐतिहासिक सन्दर्भ):**\n\n• **पौराणिक मत (ऋषभदेव-पुत्र भरत):** भागवत, विष्णु और वायुपुराण के अनुसार प्रथम तीर्थंकर ऋषभदेव के पुत्र चक्रवर्ती सम्राट **भरत** के नाम पर इस भूभाग को ‘भारतवर्ष’ कहा गया।\n• **महाभारत मत (दुष्यन्त-शकुन्तला पुत्र भरत):** महाभारत (आदिपर्व) के अनुसार हस्तिनापुर के राजा दुष्यन्त और शकुन्तला के प्रतापी पुत्र **भरत** के नाम से यह देश ‘भारत’ प्रसिद्ध हुआ।\n• **वैदिक ‘भरत’ जन:** ऋग्वेद में वर्णित प्रमुख **भरत** कबीले (जिसके राजा सुदास थे) से भी देश का नाम ‘भारत’ जुड़ा माना जाता है।\n• **अन्य ऐतिहासिक नाम:** वेदों/शास्त्रों में *आर्यावर्त*, यूनानियों द्वारा सिन्धु से *इण्डिया (India)*, तथा फ़ारसी साहित्य में *हिन्द / हिन्दुस्तान* नाम प्रचलित हुए।"
    },
    {
      keys: /हिंदी साहित्य के काल|हिन्दी साहित्य के काल|आदिकाल.*भक्तिकाल|रीतिकाल|आधुनिक काल/i,
      ans: "📚 **हिन्दी साहित्य के चार प्रमुख काल (आचार्य रामचन्द्र शुक्ल):**\n\n1. **आदिकाल / वीरगाथा काल (1050–1375 ई.):** रासो काव्य, अमीर ख़ुसरो, विद्यापति।\n2. **भक्तिकाल / पूर्व मध्यकाल (1375–1700 ई.):** सगुण व निर्गुण धारा — कबीर, तुलसीदास, सूरदास, मीराबाई, जायसी।\n3. **रीतिकाल / उत्तर मध्यकाल (1700–1900 ई.):** शृङ्गार व अलङ्कार काव्य — केशव, बिहारी, घनानन्द, भूषण।\n4. **आधुनिक काल (1900 ई. से अब तक):** भारतेन्दु युग, द्विवेदी युग, छायावाद, प्रगतिवाद, प्रयोगवाद व नयी कविता।"
    },
    {
      keys: /दोहा|doha/i,
      ans: "📜 **दोहा छंद (अर्द्धसम मात्रिक • मापनीमुक्त)**\n• कुल 4 चरण (2 दल) होते हैं।\n• विषम चरण (1 व 3) = **13 मात्राएँ**, सम चरण (2 व 4) = **11 मात्राएँ** (कुल 24 मात्रा प्रति दल)।\n• **अनिवार्य नियम:** विषम चरण के आदि में जगण (`१२१`) वर्जित; सम चरण का अंत लघु (`२१` / गाल) से होता है और सम चरणों में तुक मिलती है।\n\n✨ **मानक उदाहरण:**\nरहिमन पानी राखिए, बिन पानी सब सून।\nपानी गए न ऊबरै, मोती मानुस चून।।"
    },
    {
      keys: /सोरठा|soratha/i,
      ans: "📜 **सोरठा छंद (दोहा का ठीक उल्टा • अर्द्धसम मात्रिक)**\n• विषम चरण (1 व 3) = **11 मात्राएँ**, सम चरण (2 व 4) = **13 मात्राएँ**।\n• तुक पहले और तीसरे (विषम) चरणों के अंत में मिलती है।\n\n✨ **मानक उदाहरण:**\nजो सुमिरत सिधि होइ, गननायक करिबर बदन।\nकरउ अनुग्रह सोइ, बुद्धि रासि सुभ गुन सदन।।"
    },
    {
      keys: /चौपाई|chaupai/i,
      ans: "📜 **चौपाई छंद (सम मात्रिक • 16 मात्रा)**\n• प्रत्येक चरण में **16 मात्राएँ** होती हैं (4-4 मात्रा के चार चौकल)।\n• **अनिवार्य नियम:** चरणांत में जगण (`१२१`) या तगण (`२२१`) अर्थात् `२१` वर्जित है; अंत `२२` (गागा) या `११` (लल) से शुभ माना जाता है।\n\n✨ **मानक उदाहरण:**\nजय हनुमान ज्ञान गुन सागर।\nजय कपीस तिहुँ लोक उजागर।।"
    },
    {
      keys: /घनाक्षरी|कवित्त|मनहरण|kavitt|ghanakshari/i,
      ans: "📜 **मनहरण घनाक्षरी / कवित्त (मुक्त वर्णिक • 31 वर्ण)**\n• यह **वर्णिक छंद** है—यहाँ मात्राएँ नहीं, केवल **वर्ण (अक्षर)** गिने जाते हैं (आधे व्यंजन नहीं गिने जाते)।\n• प्रत्येक चरण में **31 वर्ण** तथा **16, 15** पर यति होती है (उपयति: 8, 8, 8, 7)।\n• चरणांत **गुरु (`२`)** से होता है और चारों चरण समतुकांत होते हैं।"
    },
    {
      keys: /रोला|rola/i,
      ans: "📜 **रोला छंद (सम मात्रिक • 24 मात्रा)**\n• प्रत्येक चरण में **24 मात्राएँ** और **11, 13** पर यति होती है।\n• चरणांत में दो गुरु (`२२`) या दो लघु (`११`) श्रेष्ठ माने जाते हैं।"
    },
    {
      keys: /कुण्डलिया|कुंडलिया|kundaliya/i,
      ans: "📜 **कुण्डलिया छंद (विषम मात्रिक • 6 चरण)**\n• आरंभ के **2 दल (4 चरण) दोहा** के तथा अंतिम **4 चरण रोला** के होते हैं।\n• **विशेष पहचान:** जिस शब्द से कुण्डलिया शुरू होती है, उसी शब्द पर समाप्त होती है; और दोहे का चौथा चरण रोले के पहले चरण में दोहराया जाता है।"
    },
    {
      keys: /अलंकार|अनुप्रास|यमक|श्लेष|उपमा|रूपक|उत्प्रेक्षा|मानवीकरण|alankar/i,
      ans: "✨ **हिंदी काव्य के प्रमुख अलंकार (संक्षिप्त सार):**\n1. **अनुप्रास:** एक ही वर्ण की बार-बार आवृत्ति (जैसे: *तरनि तनूजा तट तमाल*)।\n2. **यमक:** एक शब्द एक से अधिक बार आए, पर हर बार अर्थ भिन्न हो (*कनक-कनक ते सौ गुनी*)।\n3. **श्लेष:** एक ही शब्द में अनेक अर्थ चिपके हों (*रहिमन पानी राखिए...*)।\n4. **उपमा:** सा, सी, से, सम, सरिस के साथ दो वस्तुओं की तुलना (*पीपर पात सरिस मन डोला*)।\n5. **रूपक:** उपमेय पर उपमान का अभेद आरोप (*चरण-कमल बंदौ हरिराई*)।\n6. **उत्प्रेक्षा:** मनु, मानो, जनु, जानो द्वारा संभावना (*सोहत ओढ़े पीत पट... मनौ नीलमनि सैल पर*)।\n7. **मानवीकरण:** प्रकृति/जड़ में मानवीय भावों का आरोप (*मेघ आए बड़े बन-ठन के सँवर के*)।"
    },
    {
      keys: /नवरस|रस क्या|रस के भेद|श्रृंगार रस|वीर रस|करुण रस/i,
      ans: "🎭 **काव्य के नवरस एवं उनके स्थायी भाव:**\n1. **श्रृंगार** — रति (प्रेम) • 2. **हास्य** — हास • 3. **करुण** — शोक\n4. **रौद्र** — क्रोध • 5. **वीर** — उत्साह • 6. **भयानक** — भय\n7. **वीभत्स** — जुगुप्सा • 8. **अद्भुत** — विस्मय • 9. **शांत** — निर्वेद\n*(तथा वात्सल्य — वत्सलता, और भक्ति — देव-रति भी प्रमुख रस माने जाते हैं।)*"
    },
    {
      keys: /ग़ज़ल|गजल|क़ाफ़िया|काफ़िया|रदीफ़|मतला|मक़ता|बह्र|तक़्तीअ|ghazal/i,
      ans: "🕌 **ग़ज़ल का शास्त्रीय शिल्प (उर्दू अरूज़):**\n• **मतला:** ग़ज़ल का पहला शे'र, जिसके दोनों मिसरों में क़ाफ़िया व रदीफ़ होती है।\n• **मक़ता:** अंतिम शे'र, जिसमें शायर अपना उपनाम (**तख़ल्लुस**) पिरोता है।\n• **रदीफ़:** हर शे'र के अंत में ज्यों-का-त्यों दोहराया जाने वाला शब्द/वाक्यांश।\n• **क़ाफ़िया:** रदीफ़ से ठीक पहले आने वाला समध्वनि तुकांत शब्द।\n• **बह्र व वज़्न:** हर मिसरे का उच्चारण-आधारित लघु-गुरु (`१`/`२`) प्रवाह एक ही बह्र (मापनी) पर होना अनिवार्य है।"
    }
  ];

  function kcComposeOriginalPoem(query) {
    var q = String(query || "");
    var isDoha = /दोहा/i.test(q);
    var isSher = /शेर|शे'र|ग़ज़ल|गजल/i.test(q);
    var isDesh = /देश|भारत|तिरंगा|शहीद|वीर/i.test(q);
    var isMaa = /माँ|मां|जननी/i.test(q);
    var isPrem = /प्रेम|चाँद|चांदनी|रात|प्रिय|इश्क़|मोहब्बत|विरह|याद/i.test(q);
    var isPrerna = /प्रेरणा|संघर्ष|सफलता|दीप|उजाला|आशा|जीवन|सूर्य|भोर/i.test(q);
    var isPrakriti = /प्रकृति|सावन|बारिश|वर्षा|वसंत|फूल|नदी|हिमालय/i.test(q);

    if (isDoha) {
      if (isDesh) return "🇮🇳 **देशभक्ति दोहा (13+11 मात्रा):**\nमाटी चंदन देश की, शीश नवाएँ नित्य।\nभारत-गौरव गान ही, सबसे पावन कृत्य।।";
      if (isMaa) return "🏡 **माँ पर दोहा (13+11 मात्रा):**\nममता की शीतल छवि, माँ है जग का सार।\nजिसके आँचल में बसे, सारा ही संसार।।";
      if (isPrem) return "🌙 **चाँदनी व प्रेम दोहा (13+11 मात्रा):**\nचाँदनी बिखरी गगन में, मन में जागे गीत।\nनयनन में बसते सदा, साँसों के मनमीत।।";
      return "🪔 **प्रेरणादायक दोहा (13+11 मात्रा):**\nपथ में काँटे हों भले, मन में रख विश्वास।\nछोटा-सा इक दीप भी, कर देता उजियास।।";
    }
    if (isSher) {
      if (isPrem) return "🕌 **ग़ज़ल का शे'र:**\nचाँदनी रात में ख़ामोश सितारों से कहो,\nउनकी यादों के दिये आज भी जलते ही रहे।";
      return "🕌 **जीवन-दर्शन शे'र:**\nराह मुश्किल सही, पर हौसला कम मत करना,\nआँधियों में ही चराग़ों का हुनर दिखता है।";
    }
    // Default: 4-line metered Muktak!
    if (isDesh) {
      return "🇮🇳 **स्वरचित देशभक्ति मुक्तक:**\nशिखर हिमालय भाल हमारा, गंगा पावन धार है,\nवीरों के बलिदान से रोशन, यह भारत परिवार है।\nतिरंगा लहरे गगन शिखर पर, यही हमारी शान है,\nमातृभूमि के चरणों में ही, अर्पित तन-मन-प्राण है।।";
    }
    if (isMaa) {
      return "🏡 **माँ को समर्पित मुक्तक:**\nधूप घनी हो जीवन पथ पर, शीतल छाया माँ देती,\nबिन बोले ही हर पीड़ा को, पल में हर लेती माँ।\nईश्वर को देखा न किसी ने, पर इतना विश्वास मुझे,\nधरती पर भगवान का सबसे, सुंदर रूप है केवल माँ।।";
    }
    if (isPrakriti) {
      return "🌿 **प्रकृति व सावन मुक्तक:**\nरिमझिम बूँदें गीत सुनाएँ, महके सोंधी माटी आज,\nनभ से उतरी चाँदनी जैसे, ओढ़े रजत सुनहरी ताज।\nकोयल कूके अमराई में, मन का उपवन खिल जाए,\nप्रकृति के इस पावन आँगन में, हर संवेदन गीत गाए।।";
    }
    if (isPrem) {
      return "🌙 **चाँदनी व श्रृंगार मुक्तक:**\nचाँदनी रात के सन्नाटे में, तेरी यादें गुनगुनाती हैं,\nभीगी पलकों की देहरी पर, सपने नए सजाती हैं।\nशब्द अधूरे रह जाते हैं, जब भाव हृदय से बहते हैं,\nख़ामोशी की इस भाषा में, आँखें सब कुछ कह जाती हैं।।";
    }
    return "☀️ **प्रेरणादायक मुक्तक:**\nतिमिर घना हो राह कठिन हो, फिर भी कदम बढ़ाते चलो,\nअंतर्मन के दीप जलाकर, आशा के गीत सुनाते चलो।\nजो चलते हैं धैर्य संजोकर, पर्वत भी झुक जाते हैं,\nअपनी निष्ठा और लगन से, नया सवेरा लाते चलो।।";
  }

  function kcFormatLocalProsodyReport(text) {
    if (typeof window.analyzeFullPoemOrText !== "function") return "";
    var res = window.analyzeFullPoemOrText(text, "", "auto");
    if (!res || !res.lineAnalyses || !res.lineAnalyses.length) return "";
    var out = "⚖️ **काव्य चौपाल न्यूरो-शिल्प विश्लेषण (v13.60 इंजन):**\n" +
      "• **पहचाना गया छंद / विधा:** " + res.detectedChhand + "\n" +
      "• **मापनी / सूत्र:** " + (res.maapniFormula || "मापनी-मुक्त") + "\n" +
      "• **पंक्ति-वार मात्रा / वर्ण:** " + res.lineAnalyses.map(function(l, i) {
        return "पंक्ति " + (i + 1) + ": " + l.orthoMatra + " मा. (" + l.varnaCount + " वर्ण)";
      }).join(" | ") + "\n";
    var allIss = [].concat(res.varnikIssues || [], res.matrikIssues || [], res.maapniIssues || [], (res.tukant && res.tukant.issues) || []);
    if (allIss.length) {
      out += "\n🛠️ **सुधार बिंदु:**\n" + allIss.slice(0, 5).map(function(s) { return "• " + s; }).join("\n");
    } else {
      out += "\n✅ **निष्कर्ष:** आपकी पंक्तियाँ शिल्प व लय के मानकों पर अत्यंत सटीक एवं सुंदर हैं!";
    }
    return out;
  }

  // [v148 LIVE WORKERS AI NEURO-AI]: Accurate scholarly Hindi answers via Cloudflare Workers AI (/ai/chat)
  function kcAskWorkerNeuroAi(queryText) {
    var q = String(queryText || "").trim();
    if (!q || q.length < 2) return Promise.resolve("");
    var base = (typeof window.kcGetEdgeBaseUrl === "function") ? window.kcGetEdgeBaseUrl() : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var tmr = ctrl ? setTimeout(function() { try { ctrl.abort(); } catch (e) {} }, 12000) : null;
    var opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: q })
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(base + "/ai/chat", opts).then(function(r) {
      if (tmr) clearTimeout(tmr);
      if (!r || !r.ok) return "";
      return r.json().catch(function() { return null; }).then(function(d) {
        return (d && d.ok && d.answer) ? String(d.answer).trim() : "";
      });
    }).catch(function() {
      if (tmr) clearTimeout(tmr);
      return "";
    });
  }

  // [v149 ZERO-QUOTA SECTION-TARGETED WIKIPEDIA ENGINE]: Never dumps blind "भारत सरकार" article!
  // Fetches top 6 candidates, scores title relevance, filters unrelated admin pages, and pulls exact matching section (नामकरण / व्युत्पत्ति / इतिहास)!
  function kcStripHtmlMini(h) {
    return String(h || "")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\[संपादित करें\]|\[edit\]/gi, "")
      .replace(/\s+/g, " ").trim();
  }
  // [v202 WIKI 8s ABORT TIMEOUT]: Prevents KC_AI_BUSY permanent deadlock on stalled mobile Wikipedia fetches!
  function _kcWikiFetch8s(u) {
    var ac = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var tm = ac ? setTimeout(function() { try { ac.abort(); } catch (eA) {} }, 8000) : null;
    var pr = ac ? fetch(u, { signal: ac.signal }) : fetch(u);
    return pr.then(function(r) { if (tm) clearTimeout(tm); return r; }, function(e) { if (tm) clearTimeout(tm); throw e; });
  }
  function kcFetchHindiWikipedia(query) {
    var rawQ = String(query || "").trim();
    var isWhyHowQ = /कैसे पड़ा|कैसे बना|क्यों कहा|कैसे हुआ|कैसे रखते|अंतर क्या|भेद क्या|नामकरण|उत्पत्ति|व्युत्पत्ति|इतिहास/.test(rawQ);
    var wantNameSec = /नाम|नामकरण|व्युत्पत्ति|उत्पत्ति|कैसे पड़ा/.test(rawQ);
    var wantHistSec = /इतिहास|कब|शुरुआत|उद्भव/.test(rawQ);
    // [v150 EXACT-TOKEN CLEANER]: Remove whole question words ONLY — NEVER chop substrings inside अकबर/अनामिका/परिणाम!
    var _wkStops = {"बताइए":1,"बताओ":1,"क्या":1,"है":1,"हैं":1,"था":1,"थी":1,"थे":1,"कौन":1,"क्यों":1,"कब":1,"कहाँ":1,"कहा":1,"कैसे":1,"पड़ा":1,"बना":1,"हुआ":1,"हुई":1,"हुए":1,"के":1,"बारे":1,"में":1,"का":1,"की":1,"को":1,"से":1,"पर":1,"परिचय":1,"लिखो":1,"लिखिए":1,"किसने":1,"लिखी":1,"लिखा":1,"नामकरण":1,"नाम":1,"अर्थ":1,"बताएँ":1,"दें":1,"दो":1};
    var cleanQ = rawQ.replace(/[।॥?,!;:()"'“”‘’\-—]/g, " ").split(/\s+/).filter(function(tok) { return tok && !_wkStops[tok]; }).join(" ").trim();
    if (!cleanQ || cleanQ.length < 2) return Promise.resolve("");
    var url = "https://hi.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(cleanQ) + "&utf8=1&format=json&origin=*&srlimit=6";
    return _kcWikiFetch8s(url)
      .then(function(r) { if (!r.ok) throw new Error("wiki"); return r.json(); })
      .then(function(d) {
        var hits = (d && d.query && Array.isArray(d.query.search)) ? d.query.search : [];
        if (!hits.length) return "";
        var qWords = cleanQ.split(/\s+/).filter(function(w) { return w.length >= 2; });
        // [v158 ANTI-MISMATCH & ANTI-VANDALISM WIKIPEDIA GUARD]: Reject unrelated trains/films/stations & partial-word misses on factual QA!
        var isFactQa = /राजधानी|प्रधानमंत्री|राष्ट्रपति|मुख्यमंत्री|कब|कितने|कौन|क्या है|कहाँ है/.test(rawQ);
        var scored = hits.map(function(h) {
          var t = String((h && h.title) || "");
          var sc = 0;
          if (isWhyHowQ && /सरकार|संविधान|चुनाव|मंत्रालय|बजट|यातायात|रेलवे|वायुसेना/.test(t)) sc -= 100;
          if (/एक्सप्रेस|ट्रेन|रेल|स्टेशन|फ़िल्म|फिल्म|मूवी|धारावाहिक|सीरियल|एल्बम/.test(t) && !/एक्सप्रेस|ट्रेन|रेल|स्टेशन|फ़िल्म|फिल्म|मूवी/.test(rawQ)) sc -= 120;
          if (t === cleanQ) sc += 60;
          var matchedWords = 0;
          qWords.forEach(function(w) { if (t.indexOf(w) !== -1) { sc += 12; matchedWords++; } });
          if (isFactQa && qWords.length >= 2 && matchedWords < qWords.length) sc -= 80;
          sc -= Math.min(20, Math.floor(t.length / 4));
          return { hit: h, score: sc };
        }).sort(function(a, b) { return b.score - a.score; });
        var best = (scored[0] && scored[0].score > 0) ? scored[0].hit : null;
        if (!best || !best.title) return "";
        var title = best.title;
        if (wantNameSec || wantHistSec) {
          var secRe = wantNameSec ? /नामकरण|नाम|व्युत्पत्ति|उत्पत्ति/ : /इतिहास|उद्भव|पृष्ठभूमि/;
          var secUrl = "https://hi.wikipedia.org/w/api.php?action=parse&page=" + encodeURIComponent(title) + "&prop=sections&format=json&origin=*";
          return _kcWikiFetch8s(secUrl).then(function(sr) { return sr.ok ? sr.json() : null; }).then(function(sd) {
            var secs = (sd && sd.parse && Array.isArray(sd.parse.sections)) ? sd.parse.sections : [];
            var mSec = secs.find(function(s) { return s && s.line && secRe.test(s.line); });
            if (mSec && mSec.index) {
              var txtUrl = "https://hi.wikipedia.org/w/api.php?action=parse&page=" + encodeURIComponent(title) + "&section=" + encodeURIComponent(mSec.index) + "&prop=text&format=json&origin=*";
              return _kcWikiFetch8s(txtUrl).then(function(tr) { return tr.ok ? tr.json() : null; }).then(function(td) {
                var rawHtml = td && td.parse && td.parse.text && td.parse.text["*"];
                var cleanTxt = kcStripHtmlMini(rawHtml).slice(0, 720);
                if (cleanTxt && cleanTxt.length > 40) {
                  return "📚 **" + title + " — " + mSec.line + "** (हिन्दी विश्वकोश • ₹0 स्थायी सन्दर्भ):\n\n" + cleanTxt + (cleanTxt.length >= 720 ? "…" : "");
                }
                return "";
              });
            }
            return "";
          }).then(function(secAns) {
            if (secAns) return secAns;
            return _kcWikiFetch8s("https://hi.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title))
              .then(function(r2) { return r2.ok ? r2.json() : null; })
              .then(function(sum) {
                return (sum && sum.extract) ? ("📚 **" + sum.title + "** (हिन्दी विश्वकोश सन्दर्भ):\n\n" + sum.extract) : "";
              });
          });
        }
        return _kcWikiFetch8s("https://hi.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title))
          .then(function(r2) { return r2.ok ? r2.json() : null; })
          .then(function(sum) {
            if (!sum || !sum.extract) return "";
            if (/मै\s+.*चुका|मैं\s+.*सफर|मेरा नाम|अछि\s+रेल|बहुत आरामदायक/.test(sum.extract)) return "";
            return "📚 **" + sum.title + "** (हिन्दी विश्वकोश सन्दर्भ):\n\n" + sum.extract;
          });
      })
      .catch(function() { return ""; });
  }

  function kcTryBrowserNanoAI(promptText) {
    return new Promise(function(resolve) {
      try {
        var sys = "तुम 'काव्य चौपाल' हिंदी साहित्य मंच के अत्यंत विद्वान, विनम्र और रचनात्मक AI सहायक हो। सदैव शुद्ध, सुंदर हिंदी (देवनागरी) में सटीक व संक्षिप्त उत्तर दो।";
        if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.create === "function") {
          window.ai.languageModel.create({ systemPrompt: sys }).then(function(sess) {
            return sess.prompt(promptText).then(function(ans) {
              try { if (sess.destroy) sess.destroy(); } catch (e) {}
              resolve(String(ans || "").trim());
            });
          }).catch(function() { resolve(""); });
          return;
        }
        if (typeof window.LanguageModel !== "undefined" && typeof window.LanguageModel.create === "function") {
          window.LanguageModel.create({ initialPrompts: [{ role: "system", content: sys }] }).then(function(sess) {
            return sess.prompt(promptText).then(function(ans) {
              try { if (sess.destroy) sess.destroy(); } catch (e) {}
              resolve(String(ans || "").trim());
            });
          }).catch(function() { resolve(""); });
          return;
        }
      } catch (e) {}
      resolve("");
    });
  }

  window.openAiStudioModal = function(tab) {
    if (tab) KC_AI_TAB = tab;
    var m = document.getElementById("ai-modal");
    if (m && !m.classList.contains("open")) {
      try { pushAppView("ai"); } catch (e) {}
    }
    if (m) m.classList.add("open");
    window.renderAiStudioModal();
  };

  window.openCoverStudioForPoem = function(poemId) {
    var p = (state.poems || []).find(function(x) { return x.id === poemId; });
    if (p) {
      var dna = kcExtractPoemVisualDNA(p);
      KC_AI_ART_STATE.targetPoemId = p.id;
      KC_AI_ART_STATE.title = p.title || "";
      KC_AI_ART_STATE.poet = p.poet || "";
      KC_AI_ART_STATE.prompt = (p.title || "") + " — " + String(p.content || "").split("\n").slice(0, 2).join(" ");
      KC_AI_ART_STATE.sceneId = dna.scene.id;
      KC_AI_ART_STATE.seed = dna.seed;
      KC_AI_ART_STATE.ratio = "portrait";
    }
    window.openAiStudioModal("image");
    setTimeout(function() { window.generateNeuroCoverInStudio(false); }, 40);
  };

  window.setAiStudioTab = function(t) {
    KC_AI_TAB = t || "qa";
    window.renderAiStudioModal();
  };

  window.setAiQuickQuestion = function(qTxt) {
    var inp = document.getElementById("ai-qa-input");
    if (inp) { inp.value = qTxt; inp.focus(); }
  };

  window.openPromptInGoogleGemini = function() {
    var inp = document.getElementById("ai-qa-input");
    var q = (inp ? inp.value : "").trim();
    if (q && navigator.clipboard) {
      navigator.clipboard.writeText(q).catch(function() {});
      showToast("प्रश्न कॉपी हो गया — Google Gemini में पेस्ट करें ✨");
    }
    window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
  };

  var _kcAiReqSeq = 0;
  window.askAiQuestionInApp = function() {
    if (KC_AI_BUSY) return;
    var inp = document.getElementById("ai-qa-input");
    var q = (inp ? inp.value : "").trim();
    if (!q) { showToast("कृपया अपना प्रश्न, शब्द या काव्य पंक्तियाँ लिखें"); return; }

    var myReqSeq = ++_kcAiReqSeq;
    KC_AI_BUSY = true;
    KC_AI_CHAT.push({ role: "user", text: q });
    KC_AI_CHAT.push({ role: "ai", text: "✨ न्यूरो-AI विश्लेषण कर रहा है..." });
    if (inp) inp.value = "";
    window.renderAiStudioModal();

    // [v202 AI CHAT-CLEAR RACE GUARD]: Cancel stale callback if chat was cleared mid-request (never writes KC_AI_CHAT[-1]!)
    var finish = function(ans) {
      if (myReqSeq !== _kcAiReqSeq) return;
      KC_AI_BUSY = false;
      if (KC_AI_CHAT.length > 0) KC_AI_CHAT[KC_AI_CHAT.length - 1] = { role: "ai", text: ans };
      window.renderAiStudioModal();
    };

    var lines = q.split("\n").map(function(l) { return l.trim(); }).filter(Boolean);

    // 1. Live Prosody Analysis if user pasted 2+ lines or explicitly asks for matra/chhand check!
    if (lines.length >= 2 || /मात्रा गिन|छंद बता|छंद जाँच|छंद जांच|बह्र बता|वज़्न/.test(q)) {
      var _prStops = {"मात्रा":1,"गिनो":1,"छंद":1,"छन्द":1,"बताओ":1,"जाँचो":1,"जांचो":1,"जाँच":1,"जांच":1,"बताइए":1,"की":1,"का":1,"के":1};
      var poemText = lines.length >= 2 ? q : q.replace(/[:।॥?,]/g, " ").split(/\s+/).filter(function(tok) { return tok && !_prStops[tok]; }).join(" ").trim();
      var rep = kcFormatLocalProsodyReport(poemText);
      if (rep) { finish(rep); return; }
    }

    // 2. Rhyme / Qafiya AI request
    if (/तुकांत|काफ़िया|काफिया|क़ाफ़िया|rhyme/i.test(q)) {
      var _rhStops = {"के":1,"का":1,"की":1,"शब्द":1,"शब्दों":1,"सुंदर":1,"सुन्दर":1,"बताइए":1,"बताओ":1,"तुकांत":1,"तुकान्त":1,"काफ़िया":1,"काफिया":1,"क़ाफ़िया":1,"rhyme":1,"rhymes":1,"और":1,"दो":1,"दें":1,"दीजिए":1,"बनाओ":1};
      var wMatch = q.replace(/[।॥?,!;:()"'“”‘’]/g, " ").split(/\s+/).filter(function(tok) { return tok && !_rhStops[tok.toLowerCase()]; });
      if (wMatch.length) {
        var rOut = wMatch.slice(0, 3).map(function(w) {
          var rf = kcFindRhymesForWord(w);
          return "🔤 **“" + rf.target + "” के तुकांत / क़ाफ़िया:**\n" +
            "• शुद्ध तुकांत: " + (rf.exact.length ? rf.exact.join(", ") : "उपलब्ध नहीं") + "\n" +
            (rf.qafiya.length ? ("• समध्वनि क़ाफ़िया: " + rf.qafiya.slice(0, 10).join(", ")) : "");
        }).join("\n\n");
        finish(rOut);
        return;
      }
    }

    // 3. Creative Poetry Composition request
    if (/लिखिए|लिखो|लिखवा|रचिए|रचो|बनाइए|सुनाइए/.test(q) && /दोहा|मुक्तक|कविता|गीत|ग़ज़ल|गजल|शेर|शे'र|पंक्ति|छंद/.test(q)) {
      finish(kcComposeOriginalPoem(q));
      return;
    }

    // 4. Sahitya Shastra Encyclopedia match
    for (var i = 0; i < KC_SAHITYA_KB.length; i++) {
      if (KC_SAHITYA_KB[i].keys.test(q)) {
        finish(KC_SAHITYA_KB[i].ans);
        return;
      }
    }

    // 5. [v158 ACCURATE AI-FIRST CHAIN]: On-Device Nano AI -> Real Scholarly LLM (/ai/chat: CF Llama-3.1-8B + 3.2-3B + R2/Edge cache + Groq) -> Anti-Vandalism Wikipedia Fallback -> Gemini!
    kcTryBrowserNanoAI(q).then(function(nanoAns) {
      if (nanoAns) {
        finish("⚡ **ऑन-डिवाइस न्यूरो-AI उत्तर:**\n\n" + nanoAns);
        return;
      }
      kcAskWorkerNeuroAi(q).then(function(llmAns) {
        if (llmAns) {
          finish("✨ **काव्य चौपाल न्यूरो-AI उत्तर:**\n\n" + llmAns);
          return;
        }
        kcFetchHindiWikipedia(q).then(function(wikiAns) {
          if (wikiAns) {
            finish(wikiAns);
          } else {
            finish("✨ **काव्य चौपाल न्यूरो-AI:**\nइस प्रश्न का सटीक उत्तर अभी सर्वर से प्राप्त नहीं हो सका। कृपया कुछ क्षण बाद पुनः पूछें या नीचे **Google Gemini में खोलें** बटन का उपयोग करें।");
          }
        });
      });
    });
  };

  /* ---- 2C. UNLIMITED HD COVER STUDIO ACTIONS ---- */

  /* ==================== TRUE POEM-NARRATIVE AI BHAV-CHITRA ENGINE (PERMANENT CLOUD + INDEXEDDB CACHE) ==================== */
  var KC_AI_BHAV_URL_LS_KEY = "kc_ai_bhav_urls_v2";
  var KC_AI_BHAV_IDB_NAME = "kc_ai_bhav_idb_v1";
  var KC_AI_BHAV_IDB_STORE = "covers";
  var _kcAiBhavCache = {};
  var _kcAiBhavInFlight = {};

  // 1. Synchronous 0.1ms load of tiny HTTP URLs map (NEVER stores giant base64 blobs in localStorage!)
  try {
    var _rawUrls = JSON.parse(localStorage.getItem(KC_AI_BHAV_URL_LS_KEY) || "{}") || {};
    Object.keys(_rawUrls).forEach(function(k) {
      var v = _rawUrls[k];
      if (typeof v === "string" && v.indexOf("http") === 0) _kcAiBhavCache[k] = v;
    });
    // Migrate any HTTP URLs from legacy key & immediately free legacy bloated base64 key!
    var _oldRaw = localStorage.getItem("kc_ai_bhav_art_v1");
    if (_oldRaw) {
      try {
        var _oldObj = JSON.parse(_oldRaw);
        Object.keys(_oldObj || {}).forEach(function(k) {
          if (typeof _oldObj[k] === "string" && _oldObj[k].indexOf("http") === 0 && !_kcAiBhavCache[k]) _kcAiBhavCache[k] = _oldObj[k];
        });
      } catch (e2) {}
      localStorage.removeItem("kc_ai_bhav_art_v1");
      localStorage.setItem(KC_AI_BHAV_URL_LS_KEY, JSON.stringify(_kcAiBhavCache));
    }
  } catch (e) {}

  function kcOpenBhavIdb(cb) {
    try {
      if (typeof indexedDB === "undefined") { cb(null); return; }
      var req = indexedDB.open(KC_AI_BHAV_IDB_NAME, 1);
      req.onupgradeneeded = function(ev) {
        var db0 = ev.target.result;
        if (!db0.objectStoreNames.contains(KC_AI_BHAV_IDB_STORE)) db0.createObjectStore(KC_AI_BHAV_IDB_STORE);
      };
      req.onsuccess = function(ev) { cb(ev.target.result); };
      req.onerror = function() { cb(null); };
    } catch (e) { cb(null); }
  }

  function kcSaveAiBhavPermanent(pid, urlOrData) {
    if (!pid || !urlOrData) return;
    var k = String(pid);
    _kcAiBhavCache[k] = urlOrData;
    // Save tiny HTTPS URLs to localStorage for 0ms synchronous render on next launch
    if (urlOrData.indexOf("http") === 0) {
      try {
        var urlsOnly = {};
        Object.keys(_kcAiBhavCache).forEach(function(key) {
          if (typeof _kcAiBhavCache[key] === "string" && _kcAiBhavCache[key].indexOf("http") === 0) {
            urlsOnly[key] = _kcAiBhavCache[key];
          }
        });
        localStorage.setItem(KC_AI_BHAV_URL_LS_KEY, JSON.stringify(urlsOnly));
      } catch (e) {}
    }
    // Always store in IndexedDB (100+ MB capacity — NEVER expires, NEVER hits 5MB quota!)
    kcOpenBhavIdb(function(idb) {
      if (!idb) return;
      try {
        var tx = idb.transaction(KC_AI_BHAV_IDB_STORE, "readwrite");
        tx.objectStore(KC_AI_BHAV_IDB_STORE).put(urlOrData, k);
      } catch (e) {}
    });
  }

  function kcApplyCoverUrlToAllDomNodes(pid, imgUrl) {
    if (!pid || !imgUrl) return;
    var spid = String(pid);
    // 1. Update every poem card & carousel slide matching this poemId across Home, Shelves & Kavya Kosh
    document.querySelectorAll(".kc-cine-card, .kc-cine-slide").forEach(function(card) {
      if (card.getAttribute("data-kc-imp-id") !== spid) return;
      var fr = card.querySelector(".kc-poster-frame");
      if (!fr) return;
      var im = fr.querySelector("img:not(.kc-real-photo-layer)");
      if (im) {
        var cardImgUrl = kcOptCardCoverUrl(imgUrl);
        im.referrerPolicy = "no-referrer";
        im.style.objectFit = "cover";
        var finalCardU = _kcPermBlobMap[cardImgUrl] || cardImgUrl;
        im.dataset.kcOrigSrc = cardImgUrl;
        if (im.hasAttribute("data-kc-src")) {
          im.setAttribute("data-kc-src", cardImgUrl);
        } else if (im.src !== finalCardU) {
          delete im.dataset.kcFbDone;
          im.src = finalCardU;
        }
      }
      fr.setAttribute("data-realvis", "1");
      if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(fr);
    });
    // 2. Update Flash Corner spotlight & HD reader/submit previews (NEVER downgrade HD .reader-bhav-img with _opt360_ card thumb!)
    var isOptThumbUrl = String(imgUrl).indexOf("_opt360_") !== -1;
    document.querySelectorAll("img[data-kc-poem-id]").forEach(function(imEl) {
      if (imEl.getAttribute("data-kc-poem-id") !== spid) return;
      if (isOptThumbUrl && imEl.classList && imEl.classList.contains("reader-bhav-img")) return;
      imEl.referrerPolicy = "no-referrer";
      imEl.style.objectFit = "cover";
      var parAcc = imEl.closest ? imEl.closest("details.kc-reader-cover-accordion") : null;
      if (parAcc && !parAcc.open && String(imgUrl).indexOf("http") === 0) {
        imEl.setAttribute("data-kc-hd-src", imgUrl);
      } else if (imEl.src !== imgUrl) {
        imEl.removeAttribute("data-kc-hd-src");
        delete imEl.dataset.kcFbDone;
        imEl.src = imgUrl;
      }
      imEl.setAttribute("data-realvis", "1");
    });
    // 3. Update open Reader modal if viewing this poem (skip if only card thumbCover was generated)
    if (String(imgUrl).indexOf("_opt360_") === -1 && window.state && state.currentReaderPoemId === spid && typeof window.kcSyncExactCoverInReader === "function") {
      window.kcSyncExactCoverInReader(spid);
    }
  }
  window.kcApplyCoverUrlToAllDomNodes = kcApplyCoverUrlToAllDomNodes;

  // Hydrate all saved AI covers from IndexedDB asynchronously on boot (<20ms!)
  kcOpenBhavIdb(function(idb) {
    if (!idb) return;
    try {
      var tx = idb.transaction(KC_AI_BHAV_IDB_STORE, "readonly");
      var st = tx.objectStore(KC_AI_BHAV_IDB_STORE);
      var kReq = st.getAllKeys();
      var vReq = st.getAll();
      vReq.onsuccess = function() {
        var keys = kReq.result || [];
        var vals = vReq.result || [];
        var applied = 0;
        for (var i = 0; i < keys.length; i++) {
          var k = String(keys[i]);
          var v = vals[i];
          if (k && typeof v === "string" && v.length > 20 && v.indexOf("blob:") !== 0 && !_kcAiBhavCache[k]) {
            _kcAiBhavCache[k] = v;
            var curPoemI = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && String(x.id) === k; }) : null;
            var alreadyHasPermHttp = !!(curPoemI && (/^https?:\/\//i.test(String(curPoemI.customCover || "")) || /^https?:\/\//i.test(String(curPoemI.aiBhavImage || "")) || /^https?:\/\//i.test(String(curPoemI.bhavImage || ""))));
            if (!alreadyHasPermHttp || /^https?:\/\//i.test(v)) {
              kcApplyCoverUrlToAllDomNodes(k, v);
              applied++;
            }
          }
        }
        if (applied && typeof window.kcEnhancePosterFramesWithRealVisuals === "function") {
          setTimeout(window.kcEnhancePosterFramesWithRealVisuals, 40);
        }
      };
    } catch (e) {}
  });

  // [v162 ZERO-STORM NATIVE-CACHE COVER ENGINE] + [v164 TRUE VIEWPORT-ONLY IO]:
  // Download ONLY the 4-6 covers actually on screen (ZERO off-screen horizontal shelf / hidden-tab bandwidth flood!).
  // Worker /bhav-art/img/, /media/ & Cloudinary send `Cache-Control: public, max-age=31536000, immutable` -> 0ms on repeat opens!
  var KC_TRANSPARENT_PX = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  window.KC_TRANSPARENT_PX = KC_TRANSPARENT_PX;

  function kcOptCardCoverUrl(u) {
    if (!u || typeof u !== "string") return u || "";
    var s = u.trim();
    if (s.indexOf("res.cloudinary.com/") !== -1 && s.indexOf("/image/upload/") !== -1) {
      // Rewrite ANY existing Cloudinary transform (or raw upload) to lightweight ~25-40KB card thumbnail!
      return s.replace(/\/image\/upload\/(?:(?:[a-z]{1,3}_[^\/,]+(?:,[a-z]{1,3}_[^\/,]+)*)\/)?/i, "/image/upload/f_auto,q_auto:eco,w_360,c_limit/");
    }
    return s;
  }
  window.kcOptCardCoverUrl = kcOptCardCoverUrl;
  // [v175 DUAL-TIER COVER]: Cards use crisp ~30KB thumbCover (if generated), while Reader & HD Download ALWAYS keep original full-HD cover!
  window.kcGetCardCoverUrlForPoem = function(p) {
    if (p && p.thumbCover && /^https?:\/\//i.test(String(p.thumbCover).trim()) && !kcIsBrokenExternalImage(p.thumbCover)) {
      return kcOptCardCoverUrl(String(p.thumbCover).trim());
    }
    var rawH = (typeof kcGetOrCreatePoemCover === "function") ? kcGetOrCreatePoemCover(p, false, true) : "";
    return kcOptCardCoverUrl(rawH);
  };
  window.kcGetInstantBlobCoverIfReady = function(u) { return (u && _kcPermBlobMap[u]) ? _kcPermBlobMap[u] : ""; };

  // [v166 PERMANENT ON-DEVICE DISK COVER CACHE] + [v170 ZERO-DOUBLE-DOWNLOAD PROGRESSIVE 18KB THUMBNAIL ENGINE]:
  // 1) NEVER blocks visible <img> behind fetch().blob() — streams natively & progressively at 100% bandwidth!
  // 2) On img.onload, compresses ALREADY-DECODED image on 300x400 canvas to ~18KB JPEG in CacheStorage ("kc-covers-thumb-v3") -> 0 extra network bytes!
  // 3) Every future app open hydrates up to 240 tiny thumbnails (~4MB total) in <25ms -> 0KB network & 0ms black box!
  var KC_PERM_COVER_CACHE_V3 = "kc-covers-thumb-v3";
  var _kcPermBlobMap = {};
  var _kcThumbSavingSet = {};
  var _kcThumbCanvas = null;
  var _kcLazyCoverIO = null;
  var _kcLazyMutTimer = null;
  var _kcLazyScrollTimer = null;

  function kcIsCorsCacheableCoverUrl(u) {
    if (!u || typeof u !== "string" || u.indexOf("https://") !== 0) return false;
    return (u.indexOf("/bhav-art/img/") !== -1 || u.indexOf("/media/") !== -1 || u.indexOf("res.cloudinary.com/") !== -1 || u.indexOf(".workers.dev/") !== -1);
  }

  function kcSaveDecodedImgAsCompactThumb(imgEl, origUrl) {
    try {
      if (!imgEl || !origUrl || _kcPermBlobMap[origUrl] || _kcThumbSavingSet[origUrl]) return;
      if (!kcIsCorsCacheableCoverUrl(origUrl) || typeof caches === "undefined" || !caches.open) return;
      var nw = imgEl.naturalWidth || 0, nh = imgEl.naturalHeight || 0;
      if (nw < 32 || nh < 32) return;
      _kcThumbSavingSet[origUrl] = true;
      var tw = 300, th = 400;
      if (!_kcThumbCanvas) {
        _kcThumbCanvas = document.createElement("canvas");
        _kcThumbCanvas.width = tw;
        _kcThumbCanvas.height = th;
      }
      var ctx2 = _kcThumbCanvas.getContext("2d");
      if (!ctx2) { delete _kcThumbSavingSet[origUrl]; return; }
      var scale = Math.max(tw / nw, th / nh);
      var dw = nw * scale, dh = nh * scale;
      var dx = (tw - dw) / 2, dy = (th - dh) / 2;
      ctx2.clearRect(0, 0, tw, th);
      ctx2.drawImage(imgEl, dx, dy, dw, dh);
      _kcThumbCanvas.toBlob(function(blob) {
        delete _kcThumbSavingSet[origUrl];
        if (!blob || blob.size < 200) return;
        var bUrl = URL.createObjectURL(blob);
        _kcPermBlobMap[origUrl] = bUrl;
        caches.open(KC_PERM_COVER_CACHE_V3).then(function(cache) {
          return cache.put(origUrl, new Response(blob, { headers: { "Content-Type": "image/jpeg" } })).then(function() {
            // [v202 240-ENTRY CACHE CAP]: Evict oldest cached cover thumbs once >240 so new covers always hydrate on boot!
            return cache.keys().then(function(keys) {
              if (Array.isArray(keys) && keys.length > 240) {
                var excess = keys.slice(0, keys.length - 240);
                return Promise.all(excess.map(function(rk) { return cache.delete(rk).catch(function() {}); }));
              }
            });
          });
        }).catch(function() {});
      }, "image/jpeg", 0.76);
    } catch (eThumb) {
      delete _kcThumbSavingSet[origUrl];
    }
  }

  // [v167 INSTANT 0KB BOOT HYDRATION] -> [v170]: Hydrate up to 240 compact ~18KB disk thumbnails in <25ms (0KB network!) + purge bloated legacy caches!
  (function kcHydrateSavedDiskCoversInstant() {
    if (typeof caches === "undefined" || !caches.open) return;
    try {
      caches.delete("kc-bhav-covers-disk-v1").catch(function() {});
      caches.delete("kc-covers-perm-v2").catch(function() {});
    } catch (eCl) {}
    caches.open(KC_PERM_COVER_CACHE_V3).then(function(cache) {
      return cache.keys().then(function(reqs) {
        var list = (reqs || []).slice(0, 240);
        list.forEach(function(rq) {
          var u = rq && rq.url;
          if (!u || _kcPermBlobMap[u]) return;
          cache.match(rq).then(function(resp) {
            return resp ? resp.blob() : null;
          }).then(function(b) {
            if (b && b.size > 200 && !_kcPermBlobMap[u]) {
              var bU = URL.createObjectURL(b);
              _kcPermBlobMap[u] = bU;
              document.querySelectorAll("img[data-kc-src]").forEach(function(im) {
                if (im.getAttribute("data-kc-src") === u) {
                  im.removeAttribute("data-kc-src");
                  im.dataset.kcOrigSrc = u;
                  im.dataset.kcLoaded = "1";
                  im.src = bU;
                  if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(im);
                }
              });
            }
          }).catch(function() {});
        });
      });
    }).catch(function() {});
  })();

  // [v174 VIEWPORT-PRIORITIZED CONCURRENCY-2 IMAGE QUEUE]:
  // Cached phone covers paint in 0ms immediately; uncached network downloads run strictly 2 at a time
  // so visible cards get 100% bandwidth (never 10 images fighting over 50KB/s!).
  var _kcNetCovQueue = [];
  var _kcNetCovInFlight = 0;
  var _kcNetCovActiveSlots = [];

  function kcCoverViewportScore(im) {
    try {
      if (!im || !im.isConnected) return 999999;
      var r = im.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return 999998;
      var vh = window.innerHeight || 800;
      var vw = window.innerWidth || 400;
      var inView = (r.bottom >= 0 && r.top <= vh && r.right >= 0 && r.left <= vw);
      if (inView) return Math.max(0, Math.round(r.top));
      var dy = (r.top > vh) ? (r.top - vh) : (r.bottom < 0 ? -r.bottom : 0);
      var dx = (r.left > vw) ? (r.left - vw) : (r.right < 0 ? -r.right : 0);
      return 10000 + Math.round(dy + dx);
    } catch (eSc) { return 50000; }
  }

  // [v181 CANCEL-OFFSCREEN-CLOG] + [v182 LISTENER-SAFE CANCEL]: Detach load/error listeners BEFORE cancelling stream so 1x1 GIF NEVER falsely sets kcLoaded="1"!
  function kcCancelOffscreenInFlightCovers() {
    if (!_kcNetCovActiveSlots.length) return;
    for (var ai = _kcNetCovActiveSlots.length - 1; ai >= 0; ai--) {
      var sl = _kcNetCovActiveSlots[ai];
      if (!sl || !sl.im) continue;
      if (!sl.im.isConnected || sl.im.dataset.kcLoaded === "1") {
        sl.finishSlot();
        continue;
      }
      if (kcCoverViewportScore(sl.im) > 10700) {
        sl.finishSlot();
        try {
          sl.im.dataset.kcLoaded = "0";
          sl.im.dataset.kcHydrating = "0";
          sl.im.dataset.kcLazyObs = "0";
          sl.im.setAttribute("data-kc-src", sl.url);
          sl.im.src = KC_TRANSPARENT_PX;
          var ioC = kcEnsureLazyCoverIO();
          if (ioC) { sl.im.dataset.kcLazyObs = "1"; ioC.observe(sl.im); }
        } catch (eCanc) {}
      }
    }
  }

  function kcPumpNativeCoverQueue() {
    kcCancelOffscreenInFlightCovers();
    while (_kcNetCovInFlight < 2 && _kcNetCovQueue.length > 0) {
      // Pick the job closest to the live viewport!
      var bestIdx = 0, bestSc = kcCoverViewportScore(_kcNetCovQueue[0].im);
      for (var q = 1; q < _kcNetCovQueue.length; q++) {
        var sc = kcCoverViewportScore(_kcNetCovQueue[q].im);
        if (sc < bestSc) { bestSc = sc; bestIdx = q; }
      }
      var job = _kcNetCovQueue.splice(bestIdx, 1)[0];
      if (!job || !job.im || !job.im.isConnected) continue;
      // If user already scrolled far past this card before its turn started, pause it back to data-kc-src!
      if (bestSc > 10600) {
        job.im.dataset.kcLoaded = "0";
        job.im.dataset.kcHydrating = "0";
        job.im.dataset.kcLazyObs = "0";
        job.im.setAttribute("data-kc-src", job.url);
        var ioRe = kcEnsureLazyCoverIO();
        if (ioRe) { job.im.dataset.kcLazyObs = "1"; ioRe.observe(job.im); }
        continue;
      }
      if (_kcPermBlobMap[job.url]) {
        job.im.dataset.kcHydrating = "0";
        job.im.dataset.kcLoaded = "1";
        if (job.im.src !== _kcPermBlobMap[job.url]) job.im.src = _kcPermBlobMap[job.url];
        if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(job.im);
        continue;
      }
      _kcNetCovInFlight++;
      (function(imEl, realSrc) {
        var settled = false;
        var slotObj = { im: imEl, url: realSrc, finishSlot: null };
        var onKcCovLoad = function() {
          if (settled || imEl.hasAttribute("data-kc-src") || String(imEl.getAttribute("src") || "").indexOf("data:image/gif") === 0) return;
          imEl.dataset.kcLoaded = "1";
          if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(imEl);
          if (imEl.getAttribute("crossorigin") === "anonymous") {
            setTimeout(function() { kcSaveDecodedImgAsCompactThumb(imEl, realSrc); }, 40);
          }
          finishSlot();
        };
        var onKcCovErr = function() { finishSlot(); };
        var finishSlot = function() {
          if (settled) return;
          settled = true;
          clearTimeout(slotTimer);
          try { imEl.removeEventListener("load", onKcCovLoad); imEl.removeEventListener("error", onKcCovErr); } catch (eRm) {}
          var sIdx = _kcNetCovActiveSlots.indexOf(slotObj);
          if (sIdx !== -1) _kcNetCovActiveSlots.splice(sIdx, 1);
          _kcNetCovInFlight = Math.max(0, _kcNetCovInFlight - 1);
          if (_kcNetCovQueue.length > 0) setTimeout(kcPumpNativeCoverQueue, 15);
        };
        slotObj.finishSlot = finishSlot;
        _kcNetCovActiveSlots.push(slotObj);
        var slotTimer = setTimeout(function() { finishSlot(); }, 12000);
        imEl.dataset.kcHydrating = "0";
        imEl.dataset.kcLoaded = "0";
        if (kcIsCorsCacheableCoverUrl(realSrc) && !imEl.dataset.kcCorsStripped) {
          imEl.crossOrigin = "anonymous";
        }
        imEl.addEventListener("load", onKcCovLoad, { once: true });
        imEl.addEventListener("error", onKcCovErr, { once: true });
        if (imEl.src !== realSrc) imEl.src = realSrc;
        else if (imEl.complete && imEl.naturalWidth > 1) onKcCovLoad();
        else finishSlot();
        if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(imEl);
      })(job.im, job.url);
    }
  }

  function kcHydrateSingleLazyImg(im) {
    if (!im) return;
    var realSrc = im.getAttribute("data-kc-src");
    if (!realSrc) return;
    im.dataset.kcHydrating = "1";
    im.removeAttribute("data-kc-src");
    im.dataset.kcOrigSrc = realSrc;

    var enqueueNet = function() {
      if (!im || !im.isConnected) return;
      for (var qi = 0; qi < _kcNetCovQueue.length; qi++) {
        if (_kcNetCovQueue[qi] && _kcNetCovQueue[qi].im === im) {
          _kcNetCovQueue[qi].url = realSrc;
          kcPumpNativeCoverQueue();
          return;
        }
      }
      _kcNetCovQueue.push({ im: im, url: realSrc });
      kcPumpNativeCoverQueue();
    };

    if (_kcPermBlobMap[realSrc]) {
      im.dataset.kcHydrating = "0";
      im.dataset.kcLoaded = "1";
      if (im.src !== _kcPermBlobMap[realSrc]) im.src = _kcPermBlobMap[realSrc];
      if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(im);
      return;
    }

    // Fast <3ms LOCAL phone disk lookup FIRST (0ms paint if already saved, otherwise Concurrency-2 queue!)
    if (kcIsCorsCacheableCoverUrl(realSrc) && typeof caches !== "undefined" && caches.open) {
      caches.open(KC_PERM_COVER_CACHE_V3).then(function(cache) {
        return cache.match(realSrc);
      }).then(function(hit) {
        return hit ? hit.blob() : null;
      }).then(function(blob) {
        if (blob && blob.size > 200) {
          var bU = _kcPermBlobMap[realSrc] || URL.createObjectURL(blob);
          _kcPermBlobMap[realSrc] = bU;
          im.dataset.kcHydrating = "0";
          im.dataset.kcLoaded = "1";
          if (im.src !== bU) im.src = bU;
          if (typeof window.kcSyncHtmlCacheForNode === "function") window.kcSyncHtmlCacheForNode(im);
        } else {
          enqueueNet();
        }
      }).catch(function() {
        enqueueNet();
      });
    } else {
      enqueueNet();
    }
  }

  function kcIsImgNearViewport(im) {
    try {
      var r = im.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return false;
      var vh = window.innerHeight || 800;
      var vw = window.innerWidth || 400;
      return (r.bottom >= -180 && r.top <= vh + 220 && r.right >= -80 && r.left <= vw + 100);
    } catch (eR) { return false; }
  }

  function kcEnsureLazyCoverIO() {
    if (_kcLazyCoverIO || typeof IntersectionObserver !== "function") return _kcLazyCoverIO;
    _kcLazyCoverIO = new IntersectionObserver(function(entries) {
      for (var i = 0; i < entries.length; i++) {
        var en = entries[i];
        if (!en || !en.isIntersecting) continue;
        var im = en.target;
        try { _kcLazyCoverIO.unobserve(im); } catch (eU) {}
        kcHydrateSingleLazyImg(im);
      }
    }, { rootMargin: "180px 80px" });
    return _kcLazyCoverIO;
  }

  window.kcObserveLazyCovers = function(rootNode) {
    try {
      kcCancelOffscreenInFlightCovers();
      var scope = (rootNode && rootNode.querySelectorAll) ? rootNode : document;
      var imgs = scope.querySelectorAll("img[data-kc-src]");
      if (!imgs || !imgs.length) return;
      var io = kcEnsureLazyCoverIO();
      for (var i = 0; i < imgs.length; i++) {
        var im = imgs[i];
        if (!im) continue;
        // Direct viewport check catches cards in nested horizontal rails or just-revealed tabs IMMEDIATELY (never stuck black!)
        if (kcIsImgNearViewport(im)) {
          if (io) { try { io.unobserve(im); } catch (eU2) {} }
          kcHydrateSingleLazyImg(im);
          continue;
        }
        if (im.dataset.kcLazyObs === "1") continue;
        if (io) {
          im.dataset.kcLazyObs = "1";
          io.observe(im);
        } else {
          kcHydrateSingleLazyImg(im);
        }
      }
    } catch (eObs) {}
  };

  // Automatically observe newly rendered cards + catch scroll/rail-scroll/tab-switch so NO visible card ever stays blank!
  if (typeof MutationObserver === "function" && !window._kcLazyCoverMutBound) {
    window._kcLazyCoverMutBound = true;
    var kcSchedLazyScan = function(delayMs) {
      if (_kcLazyScrollTimer) return;
      _kcLazyScrollTimer = setTimeout(function() {
        _kcLazyScrollTimer = null;
        window.kcObserveLazyCovers(document);
      }, delayMs || 140);
    };
    window.addEventListener("scroll", function() { kcSchedLazyScan(140); }, { passive: true, capture: true });
    try {
      var _moCov = new MutationObserver(function() {
        if (_kcLazyMutTimer) return;
        _kcLazyMutTimer = setTimeout(function() {
          _kcLazyMutTimer = null;
          window.kcObserveLazyCovers(document);
        }, 30);
      });
      if (document.body) _moCov.observe(document.body, { childList: true, subtree: true });
      else document.addEventListener("DOMContentLoaded", function() {
        if (document.body) _moCov.observe(document.body, { childList: true, subtree: true });
        window.kcObserveLazyCovers(document);
      });
    } catch (eMo) {}
  }

  function kcWarmSingleCoverOnDisk() {
    // [v164 ZERO-COMPETITION]: Viewport IntersectionObserver handles cover loading directly so background requests NEVER choke visible cards!
  }
  window.kcWarmSingleCoverOnDisk = kcWarmSingleCoverOnDisk;

  window.kcGetCachedAiBhavForPoem = function(poem) {
    if (!poem) return "";
    var isPermHttp = function(u) {
      if (!u || typeof u !== "string") return false;
      var s = u.trim();
      if (!s || (s.indexOf("https://") !== 0 && s.indexOf("http://") !== 0)) return false;
      if (kcIsBrokenExternalImage(s)) return false;
      if (s.indexOf("images.unsplash.com") !== -1 || s.indexOf("upload.wikimedia.org") !== -1) return false;
      return true;
    };
    var isValidDataImg = function(u) {
      if (!u || typeof u !== "string") return false;
      var s = u.trim();
      if (!s || s.indexOf("data:image/") !== 0 || s.indexOf("data:image/svg+xml") === 0) return false;
      return s.length > 200;
    };
    var resolveFast = function(u) {
      return u.trim();
    };
    // [v103 PERMANENT COVER LAW]: Permanent https:// covers ALWAYS win over legacy data:image/ text-posters or dead blob: URLs!
    if (isPermHttp(poem.customCover)) return resolveFast(poem.customCover);
    if (isPermHttp(poem.aiBhavImage)) return resolveFast(poem.aiBhavImage);
    if (isPermHttp(poem.bhavImage)) return resolveFast(poem.bhavImage);
    var cached = poem.id ? _kcAiBhavCache[String(poem.id)] : "";
    if (isPermHttp(cached)) return resolveFast(cached);
    // Only fall back to inline data:image/* if NO permanent https:// cover exists anywhere:
    if (isValidDataImg(poem.customCover)) return poem.customCover.trim();
    if (isValidDataImg(poem.aiBhavImage)) return poem.aiBhavImage.trim();
    if (isValidDataImg(poem.bhavImage) && (poem.isCustomUploadedCover || poem.coverLocked)) return poem.bhavImage.trim();
    if (isValidDataImg(cached)) return cached.trim();
    return "";
  };

  window.kcPreloadTopPoemCovers = function() {
    // [v162 POLITE VIEWPORT-FIRST PRELOAD] -> [v164]: Zero competing background fetches; bind visible viewport cards immediately!
    if (typeof window.kcObserveLazyCovers === "function") window.kcObserveLazyCovers(document);
  };

  // [v165 AUTHED WORKER HELPER]: Attaches verified Firebase ID token (+ auto-refresh retry on 401/403) to /bhav-gallery/vault & /bhav-art/persist!
  function kcPostAuthedWorkerJson(path, bodyObj) {
    var wBase = window.kcGetWorkerBaseForBhavArt();
    var sendReq = function(forceRef) {
      if (!window.auth || !auth.currentUser || typeof auth.currentUser.getIdToken !== "function") {
        return Promise.resolve({ status: 401, ok: false, json: { ok: false, error: "कृपया पहले लॉगिन करें" } });
      }
      return auth.currentUser.getIdToken(!!forceRef).then(function(tok) {
        if (!tok) return { status: 401, ok: false, json: { ok: false, error: "कृपया पहले लॉगिन करें" } };
        var payload = Object.assign({}, bodyObj || {}, { idToken: tok });
        var acP = (typeof AbortController !== "undefined") ? new AbortController() : null;
        var tmP = acP ? setTimeout(function() { try { acP.abort(); } catch (eAb) {} }, 25000) : null;
        var fOptP = {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
          body: JSON.stringify(payload)
        };
        if (acP) fOptP.signal = acP.signal;
        return fetch(wBase + path, fOptP).then(function(r) {
          if (tmP) clearTimeout(tmP);
          return r.json().catch(function() { return null; }).then(function(j) { return { status: r.status, ok: r.ok, json: j }; });
        }).catch(function() { if (tmP) clearTimeout(tmP); return { status: 0, ok: false, json: null }; });
      }).catch(function() { return { status: 0, ok: false, json: null }; });
    };
    return sendReq(false).then(function(r1) {
      if (r1 && (r1.status === 401 || r1.status === 403)) return sendReq(true).then(function(r2) { return r2 ? r2.json : null; });
      return r1 ? r1.json : null;
    });
  }
  // [v176 AUTO-THUMB FOR EVERY NEW POEM]: Automatically creates ~30KB 360x480 thumbCover for every newly published/uploaded cover (ZERO future manual optimization needed!)
  window.kcAutoGenerateAndSaveThumbForPoem = function(poemObj, hdUrl) {
    try {
      if (!poemObj || !poemObj.id || /^(?:art_|studio_|test|draft_)/i.test(String(poemObj.id))) return;
      var u = String(hdUrl || "").trim();
      if (!u || u.indexOf("https://") !== 0) return;
      if (u.indexOf("res.cloudinary.com/") !== -1 || u.indexOf("_opt360_") !== -1) return;
      if (!kcIsCorsCacheableCoverUrl(u)) return;
      if (poemObj._kcAutoThumbForUrl === u) return;
      poemObj._kcAutoThumbForUrl = u;
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
      img.onload = function() {
        try {
          var nw = img.naturalWidth || 360, nh = img.naturalHeight || 480;
          if (nw <= 400 && nh <= 540) return;
          var tw = 360, th = 480;
          var cv = document.createElement("canvas");
          cv.width = tw; cv.height = th;
          var ctx = cv.getContext("2d");
          var sc = Math.max(tw / nw, th / nh);
          var dw = nw * sc, dh = nh * sc;
          ctx.drawImage(img, (tw - dw) / 2, (th - dh) / 2, dw, dh);
          var jpgUrl = cv.toDataURL("image/jpeg", 0.78);
          kcPostAuthedWorkerJson("/bhav-art/persist", { poemId: poemObj.id, dataUrl: jpgUrl, tag: "opt360" }).then(function(res) {
            if (res && res.ok && res.url && res.url.indexOf("https://") === 0) {
              // [v177 ZERO-REDUNDANT-WRITE]: Worker ALREADY atomically saved thumbCover to Firestore + KV backup (0 extra client writes!)
              poemObj.thumbCover = res.url;
              if (typeof saveLocalCache === "function") saveLocalCache();
              if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(poemObj.id, res.url);
            }
          }).catch(function() {});
        } catch (eAt) {}
      };
      img.src = u;
    } catch (eAt0) {}
  };
  window.kcGetWorkerBaseForBhavArt = function() {
    var w = (window.state && state.settings && state.settings.pushWebhookUrl) || "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";
    return String(w).replace(/\/+$/, "");
  };

  window.kcGenerateTrueAiBhavCover = function(poemId, opts) {
    opts = opts || {};
    var p = (window.state && Array.isArray(state.poems)) ? state.poems.find(function(x) { return x && x.id === poemId; }) : null;
    if (!p && !opts.title && !opts.lines) {
      if (!opts.silent && typeof showToast === "function") showToast("⚠️ रचना नहीं मिली");
      return Promise.resolve("");
    }
    var pid = (p && p.id) || opts.poemId || ("art_" + Date.now());
    if (opts.silent && window.__kcAiQuotaPausedUntil && Date.now() < window.__kcAiQuotaPausedUntil) {
      return Promise.resolve("");
    }
    if (!opts.force && _kcAiBhavInFlight[pid]) return _kcAiBhavInFlight[pid];
    if (!opts.force && p) {
      var ex = window.kcGetCachedAiBhavForPoem(p);
      if (ex) {
        kcApplyCoverUrlToAllDomNodes(pid, ex);
        return Promise.resolve(ex);
      }
    }

    var title = (p && p.title) || opts.title || "";
    var rawContent = (p && p.content) || opts.lines || "";
    var topLines = String(rawContent).split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 2).join("\n");
    var mood = (p && p.mood) || opts.mood || "";
    var genre = (p && p.genre) || opts.genre || "";
    var wBase = window.kcGetWorkerBaseForBhavArt();

    if (!opts.silent && typeof showToast === "function") {
      showToast("🎨 कविता की पंक्तियों से सजीव AI भाव-चित्र बनाया जा रहा है…");
    }

    var _bhavTokP = (!opts.cacheOnly && window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function")
      ? auth.currentUser.getIdToken(false).catch(function() { return ""; })
      : Promise.resolve("");
    var prom = _bhavTokP.then(function(idTokB) {
      var bhHdr = { "Content-Type": "application/json" };
      if (idTokB) bhHdr["Authorization"] = "Bearer " + idTokB;
      return fetch(wBase + "/bhav-art", {
        method: "POST",
        headers: bhHdr,
        body: JSON.stringify({
          poemId: pid,
          title: title,
          lines: topLines,
          mood: mood,
          genre: genre,
          customPrompt: opts.customPrompt || "",
          force: !!opts.force,
          cacheOnly: !!opts.cacheOnly
        })
      });
    }).then(function(r) {
      return r.json().catch(function() { return { ok: false }; });
    }).then(function(res) {
      delete _kcAiBhavInFlight[pid];
      if (!res || !res.ok || (!res.url && !res.dataUrl)) {
        if (res && res.quotaExhausted) {
          window.__kcAiQuotaPausedUntil = Date.now() + 900000;
          if (!opts.silent && typeof showToast === "function") {
            showToast("⏳ आज का मुफ़्त AI कोटा पूरा हो चुका है — अपनी गैलरी से चित्र चुनें या कल कोटा रीसेट होने पर पुनः प्रयास करें");
          }
        } else if (res && res.needsAiBinding) {
          window.__kcWorkerAiBhavEnabled = false;
          if (!opts.silent && typeof showToast === "function") {
            showToast("⚙️ असली AI भाव-चित्र चालू करने हेतु Cloudflare Worker में Workers AI (AI) बाइंडिंग जोड़ें");
          }
        } else if (!opts.silent && typeof showToast === "function") {
          showToast("⚠️ " + ((res && res.error) || "AI भाव-चित्र अभी उपलब्ध नहीं है"));
        }
        return "";
      }
      window.__kcWorkerAiBhavEnabled = true;
      window._kcLastAiCoverWasCached = !!(res.cached || res.locked || res.storage === "self_vault_permanent" || res.storage === "relinked_vault");
      var imgUrl = res.url || res.dataUrl;
      kcSaveAiBhavPermanent(pid, imgUrl);
      var lockPermanentHttpCover = function(finalHttpUrl, alreadyLockedByWorker) {
        if (!finalHttpUrl || finalHttpUrl.indexOf("http") !== 0) return;
        kcSaveAiBhavPermanent(pid, finalHttpUrl);
        if (p) {
          p.aiBhavImage = finalHttpUrl;
          p.thumbCover = "";
          p.coverLocked = true;
          if (!p.customCover || opts.force) {
            p.customCover = finalHttpUrl;
            p.bhavImage = finalHttpUrl;
          }
          if (typeof saveLocalCache === "function") saveLocalCache();
          // [v141 ZERO-DUPLICATE-WRITE]: Worker kcPersistArt ALREADY locked Firestore + KV backup; skip redundant 2nd write!
          if (!alreadyLockedByWorker && typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined" && p.id && !/^(?:art_|studio_|test|draft_)/i.test(p.id)) {
            try {
              db.collection(ROOT_COL).doc("poems").collection("items").doc(p.id).set({
                aiBhavImage: finalHttpUrl,
                bhavImage: p.bhavImage || finalHttpUrl,
                customCover: p.customCover || finalHttpUrl,
                thumbCover: "",
                coverLocked: true,
                coverUpdatedAt: Date.now()
              }, { merge: true }).then(function() {
                if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems", "", p);
              }).catch(function() {});
            } catch (ePersist) {}
          }
        }
        kcApplyCoverUrlToAllDomNodes(pid, finalHttpUrl);
        if (p && typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") {
          setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(p, finalHttpUrl); }, 250);
        }
      };
      if (imgUrl && imgUrl.indexOf("http") === 0) {
        var _workerAlreadyLocked = !!(res.permanent && res.url && !res.cached);
        lockPermanentHttpCover(imgUrl, _workerAlreadyLocked);
      } else if (imgUrl && imgUrl.indexOf("data:image/") === 0 && p && p.id && !/^(?:art_|studio_|test|draft_)/i.test(p.id)) {
        // Compress oversized inline AI PNG to ~55KB JPEG and permanently lock it on Worker + Firestore so it NEVER regenerates!
        try {
          var _ci = new Image();
          _ci.onload = function() {
            try {
              var mw = 640, rw = _ci.width || 640, rh = _ci.height || 850;
              if (rw > mw) { rh = Math.round(rh * mw / rw); rw = mw; }
              var cv2 = document.createElement("canvas");
              cv2.width = rw; cv2.height = rh;
              cv2.getContext("2d").drawImage(_ci, 0, 0, rw, rh);
              var compactJpg = cv2.toDataURL("image/jpeg", 0.78);
              kcPostAuthedWorkerJson("/bhav-art/persist", { poemId: p.id, dataUrl: compactJpg })
                .then(function(d2) { if (d2 && d2.ok && d2.url) lockPermanentHttpCover(d2.url); })
                .catch(function() {});
            } catch (eCv) {}
          };
          _ci.src = imgUrl;
        } catch (eImg) {}
      }
      kcApplyCoverUrlToAllDomNodes(pid, imgUrl);
      if (!opts.silent && typeof showToast === "function") {
        showToast("✨ कविता का सजीव AI भाव-चित्र स्थायी रूप से सेव हो गया ✓");
      }
      return imgUrl;
    }).catch(function() {
      delete _kcAiBhavInFlight[pid];
      if (!opts.silent && typeof showToast === "function") showToast("⚠️ नेटवर्क के कारण AI भाव-चित्र नहीं बन सका");
      return "";
    });

    _kcAiBhavInFlight[pid] = prom;
    return prom;
  };


  // [v136 SERIALIZED AUTO-BHAV-CHITRA ENGINE]:
  // Generates permanent AI covers for newly published poems 1-by-1 (2.2s gap + 1 automatic retry after 8s)
  // so posting 8-10 poems back-to-back NEVER collides on Cloudflare Workers AI rate limits!
  var _kcNewPoemCoverQueue = [];
  var _kcNewPoemCoverRunning = false;
  var _kcNewPoemCoverRetries = {};
  function kcDrainNewPoemCoverQueue() {
    if (_kcNewPoemCoverRunning || !_kcNewPoemCoverQueue.length) return;
    var nextId = _kcNewPoemCoverQueue.shift();
    if (!nextId) return;
    _kcNewPoemCoverRunning = true;
    window.kcGenerateTrueAiBhavCover(nextId, { silent: true }).then(function(url) {
      if (!url) {
        var rCnt = Number(_kcNewPoemCoverRetries[nextId] || 0);
        if (rCnt < 1 && !(window.__kcAiQuotaPausedUntil && Date.now() < window.__kcAiQuotaPausedUntil)) {
          _kcNewPoemCoverRetries[nextId] = rCnt + 1;
          setTimeout(function() {
            if (_kcNewPoemCoverQueue.indexOf(nextId) === -1) _kcNewPoemCoverQueue.push(nextId);
            kcDrainNewPoemCoverQueue();
          }, 8000);
        }
      } else {
        delete _kcNewPoemCoverRetries[nextId];
      }
    }).catch(function() {}).finally(function() {
      _kcNewPoemCoverRunning = false;
      if (_kcNewPoemCoverQueue.length) setTimeout(kcDrainNewPoemCoverQueue, 2200);
    });
  }
  window.kcQueueAutoBhavCoverForNewPoem = function(poemId) {
    if (!poemId) return;
    var pid = String(poemId).trim();
    if (!pid) return;
    if (_kcNewPoemCoverQueue.indexOf(pid) === -1) _kcNewPoemCoverQueue.push(pid);
    setTimeout(kcDrainNewPoemCoverQueue, 450);
  };

  var _kcBatchStopFlag = false;
  var _kcBatchRunning = false;
  window.kcStopAdminBatchBhavArt = function() {
    _kcBatchStopFlag = true;
    var el = document.getElementById("kc-ai-batch-status");
    if (el) { el.style.display = "block"; el.innerHTML = "⏹️ प्रक्रिया रोकी जा रही है…"; }
  };

  // [v174 1-CLICK HEAVY-COVER OPTIMIZER]: Converts existing 1.5MB Worker PNGs to crisp ~35-50KB 480x640 JPEGs permanently (0 AI quota!)
  window.kcAdminOptimizeHeavyCovers = function(maxBatch) {
    if (!window.kcIsUserVerifiedAdmin || !window.kcIsUserVerifiedAdmin()) {
      if (typeof showToast === "function") showToast("🔒 यह सुविधा केवल सत्यापित एडमिन के लिए है");
      return;
    }
    if (_kcBatchRunning) {
      if (typeof showToast === "function") showToast("⏳ एक प्रक्रिया पहले से चल रही है");
      return;
    }
    var limit = Math.max(1, Math.min(250, Number(maxBatch) || 250));
    var poems = (window.state && Array.isArray(state.poems)) ? state.poems : [];
    var candidates = poems.filter(function(p) {
      if (!p || !p.id) return false;
      var u = String(p.customCover || p.aiBhavImage || p.bhavImage || "").trim();
      if (!u || u.indexOf("https://") !== 0) return false;
      if (u.indexOf("res.cloudinary.com/") !== -1) return false;
      if (p.thumbCover && /^https?:\/\//i.test(String(p.thumbCover).trim())) return false;
      if (u.indexOf("_opt360_") !== -1) return false;
      return (u.indexOf("/bhav-art/img/") !== -1 || u.indexOf("/media/") !== -1);
    }).slice(0, limit);

    var stEl = document.getElementById("kc-ai-batch-status");
    var setSt = function(html) { if (stEl) { stEl.style.display = "block"; stEl.innerHTML = html; } };
    if (!candidates.length) {
      setSt("✅ सभी पुराने भारी कवर पहले से हल्के (~35 KB) हो चुके हैं!");
      if (typeof showToast === "function") showToast("✅ सभी कवर पहले से ऑप्टिमाइज़ हैं");
      return;
    }
    _kcBatchRunning = true;
    _kcBatchStopFlag = false;
    var idx = 0, optCnt = 0, skipCnt = 0, errCnt = 0, savedKbTotal = 0;
    setSt("⚡ कवर ऑप्टिमाइज़र शुरू: <b>" + candidates.length + "</b> रचनाओं की जाँच हो रही है (0 AI कोटा)…");

    var compressOne = function(pm) {
      var origUrl = String(pm.customCover || pm.aiBhavImage || pm.bhavImage || "").trim();
      return fetch(origUrl, { method: "HEAD", mode: "cors" }).then(function(hr) {
        var cl = Number(hr && hr.headers ? hr.headers.get("content-length") : 0) || 0;
        if (cl > 0 && cl <= 95000) return { skipped: true };
        return new Promise(function(resolve) {
          var img = new Image();
          img.crossOrigin = "anonymous";
          img.referrerPolicy = "no-referrer";
          var done = false;
          var tmr = setTimeout(function() { if (!done) { done = true; resolve({ err: true }); } }, 18000);
          img.onload = function() {
            if (done) return; done = true; clearTimeout(tmr);
            try {
              var nw = img.naturalWidth || 480, nh = img.naturalHeight || 640;
              if (cl === 0 && nw <= 540 && nh <= 720) { resolve({ skipped: true }); return; }
              var tw = 360, th = 480;
              var cv = document.createElement("canvas");
              cv.width = tw; cv.height = th;
              var ctx = cv.getContext("2d");
              var sc = Math.max(tw / nw, th / nh);
              var dw = nw * sc, dh = nh * sc;
              ctx.drawImage(img, (tw - dw) / 2, (th - dh) / 2, dw, dh);
              var jpgUrl = cv.toDataURL("image/jpeg", 0.78);
              var newKb = Math.round((jpgUrl.length * 0.75) / 1024);
              var oldKb = cl > 0 ? Math.round(cl / 1024) : 900;
              kcPostAuthedWorkerJson("/bhav-art/persist", { poemId: pm.id, dataUrl: jpgUrl, tag: "opt360", batchMode: true }).then(function(res) {
                if (res && res.ok && res.url && res.url.indexOf("https://") === 0) {
                  // [v175 ZERO-HD-LOSS] + [v177 ZERO-REDUNDANT-WRITE]: Worker atomically locked ONLY thumbCover in Firestore + KV backup (50% fewer KV/FS writes & 100% untouched HD!)
                  pm.thumbCover = res.url;
                  if (typeof window.kcApplyCoverUrlToAllDomNodes === "function") window.kcApplyCoverUrlToAllDomNodes(pm.id, res.url);
                  resolve({ ok: true, savedKb: Math.max(0, oldKb - newKb) });
                } else {
                  resolve({ err: true });
                }
              }).catch(function() { resolve({ err: true }); });
            } catch (eC) { resolve({ err: true }); }
          };
          img.onerror = function() { if (!done) { done = true; clearTimeout(tmr); resolve({ err: true }); } };
          img.src = origUrl;
        });
      }).catch(function() { return { err: true }; });
    };

    // [v176 3X PARALLEL OPTIMIZER]: Run 3 workers in parallel so old covers compress 3x faster!
    var doneCnt = 0, activeWorkers = 0, maxWorkers = Math.min(3, candidates.length);
    var runWorker = function() {
      if (_kcBatchStopFlag || idx >= candidates.length) {
        if (activeWorkers === 0) {
          _kcBatchRunning = false;
          var savedMb = (savedKbTotal / 1024).toFixed(1);
          setSt("✅ कवर ऑप्टिमाइज़र पूर्ण: <b>" + optCnt + "</b> भारी चित्र हल्के (~30 KB) हुए • <b>" + savedMb + " MB</b> डेटा बचाया गया" + (skipCnt ? (" • " + skipCnt + " पहले से हल्के") : "") + (errCnt ? (" • " + errCnt + " असफल") : "") + (optCnt ? " • 🌐 ग्लोबल कैटलॉग सिंक हो रहा है…" : ""));
          if (typeof saveLocalCache === "function") saveLocalCache(true);
          window._kcKoshSig = "";
          if (optCnt > 0) {
            kcPostAuthedWorkerJson("/catalog/purge", { part: "core" }).then(function() {
              setSt("✅ कवर ऑप्टिमाइज़र पूर्ण व ग्लोबल कैटलॉग सिंक हो गया: <b>" + optCnt + "</b> चित्र (~30 KB) • <b>" + savedMb + " MB</b> डेटा बचा!");
              if (typeof window.renderAll === "function") window.renderAll();
            }).catch(function() {});
          }
        }
        return;
      }
      var curPm = candidates[idx++];
      activeWorkers++;
      setSt("⚡ (" + (doneCnt + 1) + "/" + candidates.length + ") हल्का हो रहा है (3x तेज़): <b>" + esc(curPm.title || "रचना") + "</b>… (हल्के हुए: " + optCnt + " • बचे: " + (savedKbTotal / 1024).toFixed(1) + " MB)");
      compressOne(curPm).then(function(r) {
        activeWorkers--;
        doneCnt++;
        if (r && r.ok) { optCnt++; savedKbTotal += (r.savedKb || 0); }
        else if (r && r.skipped) skipCnt++;
        else errCnt++;
        setTimeout(runWorker, 40);
      });
    };
    for (var w = 0; w < maxWorkers; w++) runWorker();
  };
  // ==================== PRATILIPI-GRADE 30-CATEGORY SARASWAT GALLERY + LIVE POSTER PREVIEW + ADMIN VAULT (V3) ====================
  var KC_BHAV_GALLERY_GROUPS = [
    {
      group: "✒️ कवि, मंच एवं चिन्तन",
      cats: [
        { id: "kavi_lekhani", icon: "✒️", label: "कवि, कविता एवं लेखनी (कलम, डायरी, दीप)" },
        { id: "kavya_manch", icon: "🎙️", label: "भव्य काव्य-मंच एवं कविता पाठ" },
        { id: "vichar_chintan", icon: "🤔", label: "विचार, चिन्तन एवं आत्ममंथन" }
      ]
    },
    {
      group: "🌸 नारी-संसार एवं परिवार",
      cats: [
        { id: "maa", icon: "🤱", label: "माँ, ममता एवं मातृत्व (वृद्ध, दुलार, संघर्ष)" },
        { id: "nari_peeda", icon: "💧", label: "नारी की पीड़ा एवं संवेदनाएँ" },
        { id: "lajjashil_nari", icon: "🌺", label: "लज्जाशील एवं पारम्परिक भारतीय नारी" },
        { id: "aadhunik_nari", icon: "✨", label: "आधुनिक, सशक्त एवं स्वाभिमानी नारी" },
        { id: "pita_beti", icon: "👨‍👧", label: "पिता, बेटी एवं परिवार (विशेष दिवस)" },
        { id: "bachpan", icon: "🧒", label: "बचपन एवं नन्हे बच्चे (बाल दिवस)" }
      ]
    },
    {
      group: "🔥 समाज, विद्रोह एवं कर्मयोगी जीवन",
      cats: [
        { id: "satta_kranti", icon: "🔥", label: "सत्ता से प्रश्न, क्रान्ति एवं जन-आवाज़" },
        { id: "samajik_vyangya", icon: "⚖️", label: "सामाजिक विद्रूपता, अन्याय एवं कटाक्ष" },
        { id: "shramik_kisan", icon: "🌾", label: "किसान, रिक्शावाला, मज़दूर एवं कुम्हार" },
        { id: "jeevan_sangharsh", icon: "🏔️", label: "जीवन-संघर्ष, प्रेरणा एवं आशा" },
        { id: "guru_mitrata", icon: "🤝", label: "गुरु, शिक्षक एवं मित्रता" }
      ]
    },
    {
      group: "🪔 सनातन आराध्य, भक्ति एवं आध्यात्म",
      cats: [
        { id: "ganesh", icon: "🙏", label: "श्री गणेश जी (मंगलाचरण)" },
        { id: "ram_sita", icon: "🏹", label: "प्रभु श्री राम एवं माता सीता" },
        { id: "krishna_radha", icon: "🪈", label: "श्री कृष्ण एवं श्री राधा" },
        { id: "shiv_parvati", icon: "🔱", label: "महादेव शिव एवं माता पार्वती" },
        { id: "hanuman", icon: "🚩", label: "श्री हनुमान जी" },
        { id: "saraswati", icon: "🦢", label: "माँ सरस्वती (विद्या एवं वाणी)" },
        { id: "durga", icon: "🦁", label: "माँ दुर्गा एवं शक्ति" },
        { id: "lakshmi", icon: "🪷", label: "माँ लक्ष्मी (समृद्धि एवं सौभाग्य)" },
        { id: "mandir_aarti", icon: "🛕", label: "भव्य मंदिर, पूजा एवं गंगा आरती" }
      ]
    },
    {
      group: "🇮🇳 राष्ट्र, प्रेम, प्रकृति एवं पर्व",
      cats: [
        { id: "rashtrabhakti", icon: "🇮🇳", label: "राष्ट्रभक्ति, तिरंगा, सेना एवं शौर्य" },
        { id: "prem_shringar", icon: "🌹", label: "प्रेम, मिलन एवं शृंगार" },
        { id: "virah_tanhai", icon: "🥀", label: "विरह, तन्हाई, अश्रु एवं स्मृति" },
        { id: "ghazal_raat", icon: "🌙", label: "ग़ज़ल, रात्रि महफ़िल एवं चाँदनी" },
        { id: "prakriti_gaon", icon: "🌿", label: "प्रकृति, गाँव, खेत, नदी एवं पर्वत" },
        { id: "sawan_ritu", icon: "🌧️", label: "सावन, बारिश, वसन्त एवं ऋतुएँ" },
        { id: "parv_utsav", icon: "🪔", label: "भारतीय पर्व एवं लोक-उत्सव" }
      ]
    }
  ];
  var KC_BHAV_GALLERY_CATS = [];
  KC_BHAV_GALLERY_GROUPS.forEach(function(g) { g.cats.forEach(function(c) { KC_BHAV_GALLERY_CATS.push(c); }); });
  window.KC_BHAV_GALLERY_CATS = KC_BHAV_GALLERY_CATS;
  var _kcGalClientCache = {};
  var _kcGalPageState = {};
  var _kcGalSelectedCat = {};

  // [v202 STRICT VAULT ADMIN GUARD]: Require verified admin & NEVER leak fallback adminEmail for non-admins!
  function kcIsVaultAdminNow() {
    return (typeof window.kcIsUserVerifiedAdmin === "function") ? !!window.kcIsUserVerifiedAdmin() : !!(window.state && state.adminUnlocked);
  }
  function kcGetVaultAdminEmail() {
    if (!kcIsVaultAdminNow()) return "";
    var cur = (window.state && state.currentUser && state.currentUser.email) ? String(state.currentUser.email).trim() : "";
    return cur;
  }
  function kcGetTempCoverForPrefix(prefix) {
    if (prefix === "sub") return (window.state && state.tempPublicPoemCover) || "";
    if (prefix === "adm") return (window.state && state.tempAdminPoemCover) || "";
    if (prefix === "studio") return KC_AI_ART_STATE.lastDataUrl || "";
    return "";
  }
  function kcReadFormPreviewLines(prefix, fallbackQuote) {
    var tId = prefix === "sub" ? "sub-poem-title" : (prefix === "adm" ? "f-poem-title" : "kc-art-title");
    var cId = prefix === "sub" ? "sub-poem-content" : (prefix === "adm" ? "f-poem-content" : "kc-art-prompt");
    var qEl = document.getElementById("kc-cover-quote-" + prefix);
    var tEl = document.getElementById(tId), cEl = document.getElementById(cId);
    var ttl = (tEl && tEl.value) ? tEl.value.trim().slice(0, 42) : "आपकी कविता का शीर्षक";
    var raw = (cEl && cEl.value) ? cEl.value : "";
    var cq = (typeof fallbackQuote === "string") ? fallbackQuote : ((qEl && typeof qEl.value === "string") ? qEl.value : "");
    var lns = (typeof window.kcGetPoemPosterLines === "function")
      ? window.kcGetPoemPosterLines(raw, cq)
      : String(cq || raw).split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 2);
    return { title: ttl, lines: lns.length ? lns : ["आपकी कविता का मुखड़ा यहाँ उभरेगा"] };
  }
  window.kcRefreshFormCoverPreview = function(prefix) {
    var curUrl = kcGetTempCoverForPrefix(prefix);
    if (!curUrl) {
      var prevImg = document.querySelector("#kc-gal-preview-" + prefix + " img");
      if (prevImg && prevImg.getAttribute("src")) curUrl = prevImg.getAttribute("src");
    }
    var box = document.getElementById("kc-gal-preview-" + prefix);
    if (box) box.innerHTML = kcBuildPosterPreviewHtml(prefix, curUrl || "");
  };
  function kcBuildPosterPreviewHtml(prefix, url, fallbackQuote) {
    if (!url) {
      return "<div style=\"font-size:11.5px; color:var(--text-muted); padding:8px 10px; border-radius:10px; background:rgba(123,22,32,0.05); border:1px dashed rgba(204,132,12,0.45); line-height:1.55;\">✨ <strong>स्वतः भाव-चित्र सक्रिय:</strong> यदि आप कोई चित्र नहीं चुनेंगे, तो रचना प्रकाशित होते ही <strong>कविता के मुखड़े</strong> के अनुसार सजीव भाव-चित्र स्वतः लग जाएगा।</div>";
    }
    var pv = kcReadFormPreviewLines(prefix, fallbackQuote);
    var selCat = _kcGalSelectedCat[prefix] || ((document.getElementById("kc-gal-cat-" + prefix) || { value: "" }).value || "");
    var adminPinBtn = (kcIsVaultAdminNow() && selCat)
      ? "<button type=\"button\" class=\"sm-btn\" style=\"margin-top:5px; border-color:var(--gold); color:#92400E; font-weight:700;\" onclick=\"kcAdminPinCurrentCoverToVault('" + prefix + "')\">⭐ इस चित्र को स्थायी कोष में सेव करें</button>"
      : "";
    return (
      "<div style=\"display:flex; align-items:center; gap:11px; padding:9px; border-radius:14px; background:rgba(204,132,12,0.11); border:1.5px solid var(--gold);\">" +
        "<div style=\"position:relative; width:82px; aspect-ratio:3/4; border-radius:11px; overflow:hidden; border:1.5px solid #F7DC8B; background:#160408; flex-shrink:0; box-shadow:0 6px 14px rgba(0,0,0,0.35);\">" +
          "<img src=\"" + esc(url) + "\" alt=\"भाव-पोस्टर\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'')\" style=\"width:100%; height:100%; object-fit:cover; display:block; filter:contrast(1.04) saturate(1.06);\" />" +
          "<div style=\"position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,5,9,0.38) 0%, rgba(16,5,9,0.06) 36%, rgba(14,4,8,0.78) 72%, rgba(10,3,6,0.95) 100%);\"></div>" +
          "<div style=\"position:absolute; left:4px; right:4px; bottom:5px; text-align:center; pointer-events:none;\">" +
            "<div style=\"font-size:8.5px; font-weight:900; color:#FFFDF7; line-height:1.2; text-shadow:0 1px 4px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + esc(pv.title) + "</div>" +
            "<div style=\"font-size:6.5px; color:#FEF08A; line-height:1.28; margin-top:2px; text-shadow:0 1px 3px #000;\">" + pv.lines.map(function(ln) { return "<div style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + esc(ln) + "</div>"; }).join("") + "</div>" +
          "</div>" +
        "</div>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<div style=\"font-size:12.5px; font-weight:800; color:var(--primary);\">✅ सारस्वत पोस्टर प्रिव्यू तैयार है</div>" +
          "<div style=\"font-size:11px; color:var(--text-muted); margin-top:2px; line-height:1.45;\">रचना प्रकाशित होते ही यही सजीव 3:4 भाव-चित्र स्थायी रूप से जुड़ जाएगा।</div>" +
          "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"sm-btn\" style=\"margin-top:5px; color:#B91C1C; border-color:#FCA5A5;\" onclick=\"kcClearPickedPoemCover('" + prefix + "')\">✖️ हटाएँ</button>" +
            adminPinBtn +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }
  function kcSetTempCoverForPrefix(prefix, url) {
    url = String(url || "").trim();
    if (prefix === "sub" && window.state) { state.tempPublicPoemCover = url; if (url) state.tempPublicPoemCoverCleared = false; }
    else if (prefix === "adm" && window.state) { state.tempAdminPoemCover = url; if (url) state.tempAdminPoemCoverCleared = false; }
    else if (prefix === "studio") {
      KC_AI_ART_STATE.lastDataUrl = url;
      KC_AI_ART_STATE.lastPickedUrl = url;
    }
    var prevBox = document.getElementById("kc-gal-preview-" + prefix);
    if (prevBox) prevBox.innerHTML = kcBuildPosterPreviewHtml(prefix, url);
    var grid = document.getElementById("kc-gal-grid-" + prefix);
    if (grid) {
      grid.querySelectorAll(".kc-gal-tile").forEach(function(el) {
        var u = el.getAttribute("data-url") || "";
        el.style.borderColor = (u && u === url) ? "#F59E0B" : "rgba(204,132,12,0.35)";
        el.style.boxShadow = (u && u === url) ? "0 0 0 2.5px #F59E0B" : "none";
      });
    }
  }
  window.kcClearPickedPoemCover = function(prefix) {
    if (prefix === "sub" && window.state) state.tempPublicPoemCoverCleared = true;
    else if (prefix === "adm" && window.state) state.tempAdminPoemCoverCleared = true;
    kcSetTempCoverForPrefix(prefix, "");
    if (typeof showToast === "function") showToast("चित्र हटाया गया — अब पहली 2 पंक्तियों से स्वतः चित्र बनेगा ✨");
  };
  window.kcPickGalleryCoverForForm = function(prefix, encodedUrl) {
    var url = "";
    try { url = decodeURIComponent(encodedUrl || ""); } catch (e) { url = encodedUrl || ""; }
    if (!url) return;
    kcSetTempCoverForPrefix(prefix, url);
    if (prefix === "studio" && typeof window.renderAiStudioModal === "function") window.renderAiStudioModal();
    if (typeof showToast === "function") showToast("🎨 सजीव भाव-चित्र चुना गया ✓");
  };
  window.kcHandlePhonePoemCoverUpload = function(input, prefix) {
    var file = input && input.files && input.files[0];
    if (!file) return;
    if (typeof showToast === "function") showToast("📁 आपकी गैलरी से चित्र तैयार किया जा रहा है…");
    var reader = new FileReader();
    reader.onload = function(ev) {
      var img = new Image();
      img.onload = function() {
        var maxDim = 760;
        var w = img.width, h = img.height;
        if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
        else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        var dataUrl = c.toDataURL("image/jpeg", 0.78);
        kcSetTempCoverForPrefix(prefix, dataUrl);
        if (prefix === "studio" && typeof window.renderAiStudioModal === "function") window.renderAiStudioModal();
        if (typeof showToast === "function") showToast("📁 गैलरी से आपका चित्र जुड़ गया ✓");
      };
      img.onerror = function() { if (typeof showToast === "function") showToast("⚠️ यह चित्र फ़ाइल पढ़ी नहीं जा सकी"); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    try { input.value = ""; } catch (eClrUp) {}
  };

  function kcClearVaultClientCaches(catId) {
    // [v191 VAULT CACHE FULL INVALIDATION]: Also clear in-memory Firestore vault cache so "__ALL__" reflects new uploads/AI art immediately!
    _kcFsVaultCache = { ts: 0, all: null };
    try {
      delete _kcGalClientCache["__ALL___p0"];
      localStorage.removeItem("kc_gal_v4___ALL___p0");
      if (catId && catId !== "__ALL__") {
        delete _kcGalClientCache[catId + "_p0"];
        localStorage.removeItem("kc_gal_v4_" + catId + "_p0");
      }
    } catch (e) {}
  }

  function kcFetchVaultFromFirestoreDirect(catId) {
    if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") {
      return Promise.resolve({ items: [], totalAll: 0 });
    }
    return db.collection(ROOT_COL).doc("saraswat_art_vault").collection("items").get().then(function(snap) {
      var all = [];
      snap.forEach(function(doc) {
        var d = doc.data() || {};
        if (!d || d.deleted || !d.url) return;
        all.push({
          id: doc.id,
          cat: String(d.cat || "prakriti_gaon"),
          title: d.title || "सारस्वत भाव-चित्र",
          url: String(d.url).trim(),
          hdUrl: String(d.hdUrl || d.url).trim(),
          source: d.source || "vault",
          createdAt: Number(d.createdAt || 0),
          isVault: true
        });
      });
      all.sort(function(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
      var filtered = (!catId || catId === "__ALL__" || catId === "all")
        ? all
        : all.filter(function(it) { return it.cat === catId; });
      return { items: filtered, totalAll: all.length };
    }).catch(function() { return { items: [], totalAll: 0 }; });
  }

  // [v129 ZERO-VAULT-READ-BURN]: Serve Saraswat Art Vault 100% from Cloudflare Worker Edge Cache (0 Firestore reads per click!)
  // Fall back to direct Firestore ONLY if Worker failed/returned empty (and cache result for 5 min).
  var _kcFsVaultCache = { ts: 0, all: null };
  function kcFetchVaultMerged(catId) {
    var wBase = window.kcGetWorkerBaseForBhavArt();
    var wUrl = wBase + "/bhav-gallery?cat=" + encodeURIComponent(catId || "__ALL__");
    return fetch(wUrl, { cache: "no-store" })
      .then(function(r) { return r.ok ? r.json().catch(function() { return null; }) : null; })
      .catch(function() { return null; })
      .then(function(wd) {
        var wItems = (wd && wd.ok && Array.isArray(wd.items)) ? wd.items : [];
        if (wd && wd.ok && (wItems.length > 0 || Number(wd.totalVaultImages || 0) > 0)) {
          return {
            items: wItems.map(function(it) { return Object.assign({ isVault: true }, it); }),
            totalAll: Math.max(Number(wd.totalVaultImages || 0), wItems.length),
            hasMore: !!wd.hasMore
          };
        }
        var nowV = Date.now();
        if (_kcFsVaultCache.all && (nowV - _kcFsVaultCache.ts) < 300000) {
          var fltC = (!catId || catId === "__ALL__" || catId === "all") ? _kcFsVaultCache.all : _kcFsVaultCache.all.filter(function(it) { return it.cat === catId; });
          return { items: fltC, totalAll: _kcFsVaultCache.all.length, hasMore: false };
        }
        return kcFetchVaultFromFirestoreDirect("__ALL__").then(function(fd) {
          var allF = (fd && Array.isArray(fd.items)) ? fd.items : [];
          _kcFsVaultCache = { ts: Date.now(), all: allF };
          var fltF = (!catId || catId === "__ALL__" || catId === "all") ? allF : allF.filter(function(it) { return it.cat === catId; });
          return { items: fltF, totalAll: allF.length, hasMore: false };
        });
      });
  }

  function kcSaveVaultItemReliable(cat, title, urlOrData, adminEmail) {
    var safeCat = (cat && cat !== "__ALL__" && cat !== "all") ? cat : "prakriti_gaon";
    var wBase = window.kcGetWorkerBaseForBhavArt();
    var writeDirectToFirestore = function(finalUrl) {
      if (typeof db === "undefined" || !db || typeof ROOT_COL === "undefined") {
        return Promise.resolve({ ok: false, error: "डेटाबेस उपलब्ध नहीं" });
      }
      var itemId = "vault_" + safeCat + "_" + Date.now().toString(36) + "_" + Math.floor(1000 + Math.random() * 9000);
      var specObj = KC_BHAV_GALLERY_CATS.find(function(c) { return c.id === safeCat; });
      var lbl = String(title || (specObj ? specObj.label : "सारस्वत चित्र")).trim().slice(0, 72);
      var docObj = {
        cat: safeCat,
        title: lbl,
        url: finalUrl,
        hdUrl: finalUrl,
        source: "vault_direct",
        addedBy: String(adminEmail || "").toLowerCase().trim(),
        createdAt: Date.now()
      };
      return db.collection(ROOT_COL).doc("saraswat_art_vault").collection("items").doc(itemId).set(docObj)
        .then(function() { return { ok: true, id: itemId, cat: safeCat, url: finalUrl, title: lbl }; })
        .catch(function(e) { return { ok: false, error: String((e && e.message) || "Firestore सेव त्रुटि") }; });
    };

    return kcPostAuthedWorkerJson("/bhav-gallery/vault", { action: "save", adminEmail: adminEmail, cat: safeCat, title: title || "", url: urlOrData })
      .catch(function() { return null; })
      .then(function(d) {
        if (d && d.ok && d.url) return d;
        // Fallback: Upload via Free Media Vault (R2/Cloudinary) -> Firestore, or compact JPEG directly into Firestore!
        if (String(urlOrData || "").indexOf("data:image/") === 0 && typeof window.kcUploadToFreeMediaVault === "function" && typeof window.kcDataUrlToBlob === "function") {
          var bl = window.kcDataUrlToBlob(urlOrData);
          if (bl) {
            return window.kcUploadToFreeMediaVault(bl, "kavya_chaupal/vault", "vault_" + safeCat + "_" + Date.now() + ".jpg")
              .then(function(up) { return writeDirectToFirestore((up && up.url) ? up.url : urlOrData); })
              .catch(function() { return writeDirectToFirestore(urlOrData); });
          }
        }
        return writeDirectToFirestore(urlOrData);
      });
  }

  window.kcRetryVaultImgOnce = function(imgEl) {
    if (!imgEl) return;
    var tries = Number(imgEl.dataset.kcRetry || 0);
    if (tries < 1 && imgEl.src && imgEl.src.indexOf("http") === 0) {
      imgEl.dataset.kcRetry = "1";
      var sep = imgEl.src.indexOf("?") === -1 ? "?" : "&";
      imgEl.src = imgEl.src + sep + "r=" + Date.now();
      return;
    }
    imgEl.style.opacity = "0.35";
  };

  window.kcAdminPinCurrentCoverToVault = function(prefix) {
    if (!kcIsVaultAdminNow()) return;
    var cat = _kcGalSelectedCat[prefix] || ((document.getElementById("kc-gal-cat-" + prefix) || { value: "" }).value || "");
    if (!cat || cat === "__ALL__") cat = "prakriti_gaon";
    // [v162 VAULT-PIN EDIT FIX]: When editing an existing poem, state.tempAdminPoemCover starts empty even though preview shows its cover!
    var url = kcGetTempCoverForPrefix(prefix);
    if (!url && prefix === "adm" && window.state && state.editingPoemId && Array.isArray(state.poems)) {
      var edP = state.poems.find(function(x) { return x && x.id === state.editingPoemId; });
      if (edP) url = String(edP.customCover || edP.aiBhavImage || edP.bhavImage || "").trim();
    }
    if (!url) {
      var prevIm = document.querySelector("#kc-gal-preview-" + prefix + " img");
      var srcIm = prevIm ? String(prevIm.getAttribute("src") || "").trim() : "";
      if (srcIm && srcIm.indexOf("blob:") !== 0) url = srcIm;
    }
    var em = kcGetVaultAdminEmail();
    if (!url || !em) { if (typeof showToast === "function") showToast("पहले चित्र चुनें"); return; }
    if (typeof showToast === "function") showToast("⭐ स्थायी सारस्वत कोष में सेव हो रहा है…");
    kcSaveVaultItemReliable(cat, "", url, em).then(function(d) {
      if (d && d.ok) {
        kcClearVaultClientCaches(cat);
        if (typeof showToast === "function") showToast("⭐ चित्र स्थायी सारस्वत कोष में सेव हो गया — अब सभी कवियों को दिखेगा ✓");
        window.kcLoadBhavGalleryCategory(prefix, _kcGalSelectedCat[prefix] || "__ALL__", false);
      } else {
        if (typeof showToast === "function") showToast("⚠️ " + ((d && d.error) || "सेव नहीं हो सका"));
      }
    });
  };

  window.kcAdminUploadToVault = function(input, prefix) {
    if (!kcIsVaultAdminNow()) return;
    var cat = _kcGalSelectedCat[prefix] || ((document.getElementById("kc-gal-cat-" + prefix) || { value: "" }).value || "");
    if (!cat || cat === "__ALL__") cat = "prakriti_gaon";
    var em = kcGetVaultAdminEmail();
    var file = input && input.files && input.files[0];
    if (!file || !em) return;
    if (typeof showToast === "function") showToast("⭐ आपका HD चित्र स्थायी कोष में अपलोड हो रहा है…");
    var reader = new FileReader();
    reader.onload = function(ev) {
      var img = new Image();
      img.onload = function() {
        var maxDim = 820;
        var w = img.width, h = img.height;
        if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
        else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        var dataUrl = c.toDataURL("image/jpeg", 0.80);
        kcSaveVaultItemReliable(cat, "", dataUrl, em).then(function(d) {
          try { input.value = ""; } catch (e) {}
          if (d && d.ok) {
            kcClearVaultClientCaches(cat);
            if (typeof showToast === "function") showToast("⭐ स्थायी सारस्वत कोष में नया HD चित्र जुड़ गया ✓");
            window.kcLoadBhavGalleryCategory(prefix, _kcGalSelectedCat[prefix] || "__ALL__", false);
          } else {
            if (typeof showToast === "function") showToast("⚠️ " + ((d && d.error) || "अपलोड विफल"));
          }
        });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  window.kcGenerateFormLinesAiCover = function(prefix) {
    var tId = prefix === "sub" ? "sub-poem-title" : (prefix === "adm" ? "f-poem-title" : "kc-art-title");
    var cId = prefix === "sub" ? "sub-poem-content" : (prefix === "adm" ? "f-poem-content" : "kc-art-prompt");
    var mId = prefix === "sub" ? "sub-poem-mood" : (prefix === "adm" ? "f-poem-mood" : "");
    var gId = prefix === "sub" ? "sub-poem-genre" : (prefix === "adm" ? "f-poem-genre" : "");
    var title = ((document.getElementById(tId) || { value: "" }).value || "").trim();
    var content = ((document.getElementById(cId) || { value: "" }).value || "").trim();
    var mood = mId ? (((document.getElementById(mId) || { value: "" }).value || "").trim()) : "";
    var genre = gId ? (((document.getElementById(gId) || { value: "" }).value || "").trim()) : "";
    var twoLines = String(content).split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean).slice(0, 2).join("\n");
    if (!title && !twoLines) {
      if (typeof showToast === "function") showToast("कृपया पहले कविता का शीर्षक और कम से कम 2 पंक्तियाँ लिखें ✍️");
      return;
    }
    var btn = document.getElementById("kc-poet-ai-btn-" + prefix);
    if (btn) { btn.disabled = true; btn.textContent = "⏳ पंक्तियों से सजीव AI चित्र बन रहा है…"; }
    if (typeof showToast === "function") showToast("✨ आपकी पहली 2 पंक्तियों से सजीव भाव-चित्र बनाया जा रहा है…");

    var hadPrev = !!kcGetTempCoverForPrefix(prefix);
    var wBase = window.kcGetWorkerBaseForBhavArt();
    // [v202 AUTHED FORM AI COVER]: Attach verified Bearer ID token on POST /bhav-art!
    var _fTokP = (window.auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function")
      ? auth.currentUser.getIdToken(false).catch(function() { return ""; })
      : Promise.resolve("");
    _fTokP.then(function(idTokF) {
      var hdrF = { "Content-Type": "application/json" };
      if (idTokF) hdrF["Authorization"] = "Bearer " + idTokF;
      return fetch(wBase + "/bhav-art", {
        method: "POST",
        headers: hdrF,
        body: JSON.stringify({
          poemId: "draft_" + Date.now().toString(36),
          title: title,
          lines: twoLines,
          mood: mood,
          genre: genre,
          force: hadPrev
        })
      });
    }).then(function(r) { return r.json().catch(function() { return null; }); })
      .then(function(d) {
        if (btn) { btn.disabled = false; btn.textContent = "✨ मेरी पंक्तियों से अभी AI चित्र बनाएँ"; }
        var outUrl = d && d.ok ? (d.url || d.dataUrl || "") : "";
        if (outUrl) {
          kcSetTempCoverForPrefix(prefix, outUrl);
          if (prefix === "studio" && typeof window.renderAiStudioModal === "function") window.renderAiStudioModal();
          if (typeof showToast === "function") showToast("🎨 आपकी कविता की पंक्तियों से सजीव भाव-चित्र तैयार हो गया ✓");
        } else {
          if (typeof showToast === "function") showToast("⚠️ " + ((d && d.error) || "AI चित्र अभी नहीं बन सका — अपनी गैलरी से चित्र चुनें"));
        }
      }).catch(function() {
        if (btn) { btn.disabled = false; btn.textContent = "✨ मेरी पंक्तियों से अभी AI चित्र बनाएँ"; }
        if (typeof showToast === "function") showToast("⚠️ नेटवर्क त्रुटि — कृपया पुनः प्रयास करें");
      });
  };

  window.kcAdminGenerateAiIntoVault = function(prefix) {
    if (!kcIsVaultAdminNow()) return;
    var cat = _kcGalSelectedCat[prefix] || ((document.getElementById("kc-gal-cat-" + prefix) || { value: "" }).value || "");
    var em = kcGetVaultAdminEmail();
    // [v191 VAULT __ALL__ GUARD]: Never generate an AI image into pseudo-category "__ALL__" or "all"!
    if (!cat || cat === "__ALL__" || cat === "all") { if (typeof showToast === "function") showToast("⚠️ कृपया पहले ड्रॉपडाउन से कोई विशिष्ट श्रेणी चुनें"); return; }
    if (!em) return;
    if (typeof showToast === "function") showToast("✨ AI से इस श्रेणी के लिए नया सजीव चित्र बनाकर स्थायी कोष में सेव किया जा रहा है…");
    kcPostAuthedWorkerJson("/bhav-gallery/vault", { action: "generate", adminEmail: em, cat: cat })
      .then(function(d) {
        if (d && d.ok && d.url) {
          kcClearVaultClientCaches(cat);
          kcSetTempCoverForPrefix(prefix, d.url);
          if (typeof showToast === "function") showToast("✨ नया सजीव चित्र स्थायी कोष में जुड़ गया ✓");
          window.kcLoadBhavGalleryCategory(prefix, cat, false);
        } else {
          if (typeof showToast === "function") showToast("⚠️ " + ((d && d.error) || "चित्र अभी नहीं बन सका"));
        }
      }).catch(function() { if (typeof showToast === "function") showToast("⚠️ नेटवर्क त्रुटि"); });
  };

  window.kcAdminDeleteVaultItem = function(ev, prefix, cat, itemId) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!kcIsVaultAdminNow() || !itemId) return;
    var em = kcGetVaultAdminEmail();
    if (!em) return;
    var _doDelVi = function() {
      var p1 = kcPostAuthedWorkerJson("/bhav-gallery/vault", { action: "delete", adminEmail: em, id: itemId }).catch(function() { return null; });
      var p2 = (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined")
        ? db.collection(ROOT_COL).doc("saraswat_art_vault").collection("items").doc(itemId).delete().catch(function() {})
        : Promise.resolve();
      Promise.all([p1, p2]).then(function() {
        kcClearVaultClientCaches(cat);
        if (typeof showToast === "function") showToast("🗑️ चित्र स्थायी कोष से हटाया गया");
        window.kcLoadBhavGalleryCategory(prefix, cat || "__ALL__", false);
      });
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ कोष चित्र हटाएँ", "क्या आप इस चित्र को स्थायी सारस्वत कोष से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", _doDelVi);
    } else { _doDelVi(); }
  };

  window.kcLoadBhavGalleryCategory = function(prefix, catId, append) {
    var grid = document.getElementById("kc-gal-grid-" + prefix);
    var moreBtn = document.getElementById("kc-gal-more-" + prefix);
    if (!grid) return;
    _kcGalSelectedCat[prefix] = catId || "";
    if (!catId) {
      grid.innerHTML = "";
      if (moreBtn) moreBtn.style.display = "none";
      return;
    }
    var stKey = prefix + "_" + catId;
    var page = append ? ((_kcGalPageState[stKey] || 0) + 1) : 0;
    _kcGalPageState[stKey] = page;
    var cacheKey = catId + "_p" + page;

    if (!append) {
      grid.innerHTML = "<div style=\"grid-column:1/-1; text-align:center; padding:16px 8px; font-size:12px; color:var(--text-muted);\">🖼️ सजीव अल्ट्रा-HD भाव-चित्र लोड हो रहे हैं…</div>";
    } else if (moreBtn) {
      moreBtn.disabled = true;
      moreBtn.textContent = "⏳ और अल्ट्रा-HD चित्र लोड हो रहे हैं…";
    }

    var renderItems = function(items, hasMore, meta) {
      var curUrl = kcGetTempCoverForPrefix(prefix);
      if (!append) grid.innerHTML = "";
      if (!items || !items.length) {
        if (!append) {
          var noKeyMsg = kcIsVaultAdminNow()
            ? "✨ इस श्रेणी के स्थायी कोष में अभी चित्र नहीं हैं — ऊपर <strong>✨ AI से चित्र बनाएँ</strong> या <strong>⭐ स्थायी कोष में HD जोड़ें</strong> दबाकर अपना मौलिक संग्रह जोड़ें।"
            : "✨ ऊपर <strong>📁 अपनी गैलरी से चित्र चुनें</strong> दबाएँ, या खाली छोड़ दें — रचना पोस्ट होते ही <strong>पहली 2 पंक्तियों</strong> से सजीव भाव-चित्र स्वतः जुड़ जाएगा।";
          grid.innerHTML = "<div style=\"grid-column:1/-1; text-align:center; padding:14px; font-size:11.5px; line-height:1.55; color:var(--text-muted);\">" + noKeyMsg + "</div>";
        }
        if (moreBtn) moreBtn.style.display = "none";
        return;
      }
      var frag = "";
      items.forEach(function(it) {
        if (!it || !it.url) return;
        var isSel = curUrl && curUrl === it.url;
        var encU = encodeURIComponent(it.url).replace(/'/g, "%27");
        frag +=
          "<button type=\"button\" class=\"kc-gal-tile\" data-url=\"" + esc(it.url) + "\" onclick=\"kcPickGalleryCoverForForm('" + prefix + "','" + encU + "')\" " +
            "style=\"position:relative; aspect-ratio:3/4; width:100%; border-radius:12px; overflow:hidden; padding:0; cursor:pointer; background:#1B070C; border:2px solid " + (isSel ? "#F59E0B" : "rgba(204,132,12,0.38)") + ";" + (isSel ? "box-shadow:0 0 0 2.5px #F59E0B;" : "") + "\">" +
            "<img src=\"" + esc(it.url) + "\" alt=\"" + esc(it.title || "") + "\" loading=\"lazy\" referrerpolicy=\"no-referrer\" " +
              "onerror=\"if(window.kcRetryVaultImgOnce)kcRetryVaultImgOnce(this)\" " +
              "style=\"width:100%; height:100%; object-fit:cover; display:block; filter:contrast(1.04) saturate(1.05);\" />" +
            "<div style=\"position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,4,8,0.18) 0%, rgba(16,4,8,0.02) 50%, rgba(16,4,8,0.78) 100%); pointer-events:none;\"></div>" +
            (it.isVault ? "<span style=\"position:absolute; top:4px; left:4px; background:rgba(180,83,9,0.9); color:#FEF08A; font-size:8.5px; font-weight:800; padding:1.5px 5px; border-radius:999px;\">⭐ कोष</span>" : "") +
            (it.isVault && kcIsVaultAdminNow() ? "<span onclick=\"kcAdminDeleteVaultItem(event,'" + prefix + "','" + esc(catId) + "','" + esc(it.id || "") + "')\" title=\"कोष से हटाएँ\" style=\"position:absolute; top:4px; right:4px; background:rgba(153,27,27,0.92); color:#FFF; font-size:9px; font-weight:800; padding:2px 5px; border-radius:999px;\">✕</span>" : "") +
            "<span style=\"position:absolute; left:4px; right:4px; bottom:4px; color:#FEF08A; font-size:9px; font-weight:700; text-shadow:0 1px 4px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + esc(it.title || "अल्ट्रा-HD") + "</span>" +
          "</button>";
      });
      if (append) grid.insertAdjacentHTML("beforeend", frag);
      else grid.innerHTML = frag;

      if (moreBtn) {
        moreBtn.disabled = false;
        if (hasMore) {
          moreBtn.style.display = "inline-flex";
          moreBtn.textContent = "➕ इस श्रेणी के और अल्ट्रा-HD चित्र लोड करें";
          moreBtn.setAttribute("onclick", "kcLoadBhavGalleryCategory('" + prefix + "','" + esc(catId) + "',true)");
        } else {
          moreBtn.style.display = "none";
        }
      }
    };

    var lsKey = "kc_gal_v4_" + cacheKey;
    if (_kcGalClientCache[cacheKey] && (Date.now() - (_kcGalClientCache[cacheKey].t || 0)) < 20000) {
      renderItems(_kcGalClientCache[cacheKey].items, _kcGalClientCache[cacheKey].hasMore, _kcGalClientCache[cacheKey]);
      return;
    }
    // Stale-while-revalidate: show cached images immediately while fetching latest Admin uploads in background!
    try {
      var lsRaw = localStorage.getItem(lsKey);
      if (lsRaw) {
        var lsObj = JSON.parse(lsRaw);
        if (lsObj && Array.isArray(lsObj.items) && lsObj.items.length && !append) {
          renderItems(lsObj.items, lsObj.hasMore, lsObj);
        }
      }
    } catch (e) {}

    kcFetchVaultMerged(catId).then(function(res) {
      var items = (res && Array.isArray(res.items)) ? res.items : [];
      var hasMore = !!(res && res.hasMore);
      var pack = { t: Date.now(), items: items, hasMore: hasMore };
      if (items.length) {
        _kcGalClientCache[cacheKey] = pack;
        try {
          var slimItems = items.filter(function(x) { return x && x.url && x.url.indexOf("http") === 0; }).slice(0, 60);
          if (slimItems.length) localStorage.setItem(lsKey, JSON.stringify({ t: Date.now(), items: slimItems, hasMore: hasMore }));
        } catch (e) {}
      }
      renderItems(items, hasMore, pack);
    }).catch(function() { renderItems([], false, null); });
  };

  window.kcRenderBhavGalleryPickerHtml = function(prefix, existingUrl, existingQuote) {
    var cur = kcGetTempCoverForPrefix(prefix) || existingUrl || "";
    setTimeout(function() {
      var gEl = document.getElementById("kc-gal-grid-" + prefix);
      if (gEl && !gEl.children.length) {
        window.kcLoadBhavGalleryCategory(prefix, _kcGalSelectedCat[prefix] || "__ALL__", false);
      }
    }, 60);
    var opts = "<option value=\"__ALL__\" selected>⭐ सभी सुरक्षित चित्र (संपूर्ण स्थायी कोष — तुरंत चुनें)</option>" +
      KC_BHAV_GALLERY_GROUPS.map(function(grp) {
        return "<optgroup label=\"" + esc(grp.group) + "\">" +
          grp.cats.map(function(c) {
            return "<option value=\"" + c.id + "\">" + c.icon + " " + esc(c.label) + "</option>";
          }).join("") +
        "</optgroup>";
      }).join("");
    var adminVaultUploadBtn = kcIsVaultAdminNow()
      ? ("<button type=\"button\" class=\"sm-btn\" style=\"padding:7px 10px; font-size:11.5px; border-color:var(--primary); color:var(--primary); font-weight:800;\" onclick=\"kcAdminGenerateAiIntoVault('" + prefix + "')\">✨ AI से श्रेणी चित्र बनाएँ</button>" +
         "<label class=\"sm-btn\" style=\"padding:7px 10px; font-size:11.5px; cursor:pointer; display:inline-flex; align-items:center; gap:4px; border-color:var(--gold); color:#92400E; font-weight:700; margin:0;\">" +
          "⭐ कोष में HD जोड़ें" +
          "<input type=\"file\" accept=\"image/*\" style=\"display:none;\" onchange=\"kcAdminUploadToVault(this,'" + prefix + "')\" />" +
        "</label>")
      : "";

    return (
      "<div class=\"field\" style=\"padding:11px 12px; border-radius:14px; background:rgba(204,132,12,0.07); border:1.5px solid rgba(204,132,12,0.45); margin-bottom:12px;\">" +
        "<label style=\"color:var(--primary); font-weight:800; margin-bottom:6px; display:block;\">🎨 रचना का सजीव भाव-चित्र चुनें (30 श्रेणियाँ या अपनी फ़ोन गैलरी)</label>" +
        "<div style=\"display:flex; gap:7px; flex-wrap:wrap; align-items:center; margin-bottom:8px;\">" +
          "<button type=\"button\" id=\"kc-poet-ai-btn-" + prefix + "\" class=\"action-btn primary\" style=\"padding:7px 12px; font-size:12px; margin:0;\" onclick=\"kcGenerateFormLinesAiCover('" + prefix + "')\">✨ मेरी पंक्तियों से अभी AI चित्र बनाएँ</button>" +
          "<label class=\"action-btn gold\" style=\"padding:7px 12px; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; gap:5px; margin:0;\">" +
            "📁 अपनी गैलरी से चित्र चुनें" +
            "<input type=\"file\" accept=\"image/*\" style=\"display:none;\" onchange=\"kcHandlePhonePoemCoverUpload(this,'" + prefix + "')\" />" +
          "</label>" +
          adminVaultUploadBtn +
        "</div>" +
        "<select id=\"kc-gal-cat-" + prefix + "\" onchange=\"kcLoadBhavGalleryCategory('" + prefix + "',this.value,false)\" style=\"margin-bottom:8px;\">" + opts + "</select>" +
        "<div id=\"kc-gal-grid-" + prefix + "\" style=\"display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; max-height:280px; overflow-y:auto; margin-bottom:6px;\"></div>" +
        "<div style=\"text-align:center; margin-bottom:6px;\">" +
          "<button type=\"button\" id=\"kc-gal-more-" + prefix + "\" class=\"sm-btn\" style=\"display:none; border-color:var(--gold); font-weight:700; padding:6px 12px;\">➕ और चित्र लोड करें</button>" +
        "</div>" +
        ((prefix === "sub" || prefix === "adm")
          ? ("<div style=\"margin:4px 0 8px;\">" +
              "<label style=\"font-size:11.5px; font-weight:700; color:var(--primary); display:block; margin-bottom:4px;\">✍️ भाव-चित्र पर लिखने हेतु पंक्तियाँ (वैकल्पिक — खाली छोड़ने पर कविता का मुखड़ा स्वतः आएगा)</label>" +
              "<textarea id=\"kc-cover-quote-" + prefix + "\" rows=\"2\" oninput=\"if(window.kcRefreshFormCoverPreview)kcRefreshFormCoverPreview('" + prefix + "')\" placeholder=\"मनचाही 1 से 3 पंक्तियाँ यहाँ लिखें (या खाली छोड़ दें — पहले खाली स्पेस से पहले का मुखड़ा स्वतः आ जाएगा)...\" style=\"min-height:54px; font-size:12.5px; line-height:1.5;\">" + esc(existingQuote || "") + "</textarea>" +
            "</div>")
          : "") +
        "<div id=\"kc-gal-preview-" + prefix + "\">" + kcBuildPosterPreviewHtml(prefix, cur, existingQuote || "") + "</div>" +
      "</div>"
    );
  };

  // Map expanded poem Mood/Bhav -> 30-Category Saraswat Vault ID for seamless 1-tap matching!
  var KC_MOOD_TO_GALLERY_CAT = {
    "प्रेम व श्रृंगार": "prem_shringar",
    "विरह, तन्हाई व स्मृति": "virah_tanhai",
    "करुणा व संवेदना": "nari_peeda",
    "माँ, ममता व मातृत्व": "maa",
    "पिता, बेटी व परिवार": "pita_beti",
    "नारी संवेदना व सम्मान": "lajjashil_nari",
    "आधुनिक व सशक्त नारी": "aadhunik_nari",
    "बचपन व बाल साहित्य": "bachpan",
    "बाल साहित्य": "bachpan",
    "देशभक्ति व शौर्य": "rashtrabhakti",
    "सत्ता से प्रश्न व क्रान्ति": "satta_kranti",
    "सामाजिक यथार्थ व विद्रूपता": "samajik_vyangya",
    "हास्य व व्यंग्य": "samajik_vyangya",
    "किसान, श्रमिक व कर्मयोगी": "shramik_kisan",
    "जीवन-संघर्ष व आशा": "jeevan_sangharsh",
    "प्रेरणा व दर्शन": "vichar_chintan",
    "विचार, चिन्तन व आत्ममंथन": "vichar_chintan",
    "कवि, कविता व काव्य-मंच": "kavi_lekhani",
    "गुरु, शिक्षक व मित्रता": "guru_mitrata",
    "भक्ति व आध्यात्म": "mandir_aarti",
    "श्री राम-सीता भक्ति": "ram_sita",
    "श्री कृष्ण-राधा भक्ति": "krishna_radha",
    "शिव, हनुमान व शक्ति भक्ति": "shiv_parvati",
    "सरस्वती, लक्ष्मी व गणेश वन्दना": "saraswati",
    "ग़ज़ल, रात्रि व चाँदनी": "ghazal_raat",
    "प्रकृति व ऋतु": "prakriti_gaon",
    "सावन, वर्षा व वसन्त": "sawan_ritu",
    "भारतीय पर्व व लोक-उत्सव": "parv_utsav"
  };

  window.kcOnPoemMoodChangedSyncGallery = function(prefix, moodVal) {
    var catId = KC_MOOD_TO_GALLERY_CAT[String(moodVal || "").trim()] || "";
    if (!catId) return;
    var sel = document.getElementById("kc-gal-cat-" + prefix);
    if (sel && sel.value !== catId) {
      sel.value = catId;
      window.kcLoadBhavGalleryCategory(prefix, catId, false);
    }
  };

  // ==================== DEDICATED ADMIN BHAV-CHITRA VAULT UPLOAD & MANAGEMENT PANEL ====================
  window._kcAdminVaultCat = window._kcAdminVaultCat || "__ALL__";

  window.kcRenderAdminBhavVaultPanelHTML = function() {
    var curCat = window._kcAdminVaultCat || "__ALL__";
    var opts = "<option value=\"__ALL__\"" + (curCat === "__ALL__" ? " selected" : "") + ">⭐ सभी सुरक्षित चित्र (सभी 30 श्रेणियों का संपूर्ण कोष)</option>" + KC_BHAV_GALLERY_GROUPS.map(function(grp) {
      return "<optgroup label=\"" + esc(grp.group) + "\">" +
        grp.cats.map(function(c) {
          return "<option value=\"" + c.id + "\"" + (c.id === curCat ? " selected" : "") + ">" + c.icon + " " + esc(c.label) + "</option>";
        }).join("") +
      "</optgroup>";
    }).join("");

    return (
      "<div class=\"form-box\">" +
        "<h4 class=\"section-title\" style=\"margin-top:0;\">🖼️ स्थायी सारस्वत भाव-चित्र कोष (एडमिन अपलोड पैनल)</h4>" +
        "<div style=\"font-size:12.5px; color:var(--text-muted); margin-bottom:10px; line-height:1.55;\">" +
          "यहाँ से आप किसी भी श्रेणी (माँ, नारी, राष्ट्रभक्ति, सनातन आराध्य, किसान-मज़दूर, काव्य-मंच, चिन्तन आदि — कुल <strong>30 श्रेणियाँ</strong>) में सीधे अपनी गैलरी से <strong>एक या एक साथ अनेक HD चित्र</strong> अपलोड कर सकते हैं। यहाँ जोड़े गए सभी चित्र तुरंत <strong>सभी रचनाकारों</strong> को कविता पोस्ट करते समय चुनने हेतु उपलब्ध हो जाते हैं।" +
        "</div>" +
        "<div class=\"field\">" +
          "<label style=\"font-weight:800; color:var(--primary);\">1️⃣ पहले श्रेणी / भाव चुनें जिसमें चित्र जोड़ने हैं:</label>" +
          "<select id=\"kc-adm-vault-cat\" onchange=\"window._kcAdminVaultCat=this.value; kcLoadAdminVaultCategory(this.value)\">" + opts + "</select>" +
        "</div>" +
        "<div class=\"field\">" +
          "<label>चित्र का शीर्षक / भाव नोट (वैकल्पिक — खाली छोड़ने पर श्रेणी का नाम स्वतः लगेगा)</label>" +
          "<input id=\"kc-adm-vault-title\" placeholder=\"जैसे: वृद्ध माँ का वात्सल्य, काशी गंगा आरती, कवि सम्मेलन मंच...\" />" +
        "</div>" +
        "<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;\">" +
          "<label class=\"action-btn primary\" style=\"flex:1; min-width:170px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:6px; margin:0;\">" +
            "📁 गैलरी से 1 या अनेक चित्र अपलोड करें" +
            "<input type=\"file\" accept=\"image/*\" multiple style=\"display:none;\" onchange=\"kcAdminVaultMultiUpload(this)\" />" +
          "</label>" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"flex:1; min-width:160px;\" onclick=\"kcAdminVaultGenerateOneAi()\">✨ इस श्रेणी का AI चित्र बनाएँ</button>" +
        "</div>" +
        "<div id=\"kc-adm-vault-status\" style=\"display:none; padding:9px 11px; border-radius:11px; background:rgba(204,132,12,0.12); border:1px solid var(--gold); font-size:12px; font-weight:700; color:var(--primary); margin-bottom:10px;\"></div>" +
        "<div style=\"display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;\">" +
          "<strong id=\"kc-adm-vault-count\" style=\"font-size:13px; color:var(--primary);\">📂 इस श्रेणी के सुरक्षित चित्र लोड हो रहे हैं…</strong>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"kcLoadAdminVaultCategory(window._kcAdminVaultCat || 'maa')\">🔄 रिफ्रेश</button>" +
        "</div>" +
        "<div id=\"kc-adm-vault-grid\" style=\"display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px;\"></div>" +
      "</div>"
    );
  };

  window.kcLoadAdminVaultCategory = function(catId) {
    catId = catId || window._kcAdminVaultCat || "__ALL__";
    window._kcAdminVaultCat = catId;
    var grid = document.getElementById("kc-adm-vault-grid");
    var cntEl = document.getElementById("kc-adm-vault-count");
    if (!grid) return;
    grid.innerHTML = "<div style=\"grid-column:1/-1; text-align:center; padding:18px; font-size:12.5px; color:var(--text-muted);\">🖼️ स्थायी कोष के चित्र लोड हो रहे हैं…</div>";
    kcFetchVaultMerged(catId).then(function(d) {
      var items = (d && Array.isArray(d.items)) ? d.items : [];
      var totalAll = (d && typeof d.totalAll === "number") ? d.totalAll : items.length;
      if (cntEl) {
        cntEl.textContent = (catId === "__ALL__")
          ? ("📂 संपूर्ण कोष में कुल: " + items.length + " सुरक्षित चित्र (सभी रचनाकारों को दृश्य)")
          : ("📂 इस श्रेणी में: " + items.length + " चित्र • संपूर्ण कोष में कुल: " + totalAll + " चित्र");
      }
      if (!items.length) {
        grid.innerHTML = "<div class=\"empty-box\" style=\"grid-column:1/-1;\">इस श्रेणी में अभी कोई चित्र अपलोड नहीं है। ऊपर <strong>📁 गैलरी से चित्र अपलोड करें</strong> या <strong>✨ AI चित्र बनाएँ</strong> दबाकर जोड़ें।</div>";
        return;
      }
      grid.innerHTML = items.map(function(it, idx) {
        return "<div style=\"position:relative; aspect-ratio:3/4; border-radius:12px; overflow:hidden; border:1.5px solid var(--gold); background:#1B070C;\">" +
          "<img src=\"" + esc(it.url) + "\" alt=\"" + esc(it.title || "") + "\" loading=\"lazy\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcRetryVaultImgOnce)kcRetryVaultImgOnce(this)\" style=\"width:100%; height:100%; object-fit:cover; display:block;\" />" +
          "<div style=\"position:absolute; inset:0; background:linear-gradient(180deg, rgba(14,4,8,0.22) 0%, transparent 45%, rgba(12,3,6,0.85) 100%); pointer-events:none;\"></div>" +
          "<button type=\"button\" onclick=\"kcAdminVaultDeleteById('" + esc(catId) + "','" + esc(it.id || "") + "')\" title=\"कोष से हटाएँ\" style=\"position:absolute; top:5px; right:5px; border:none; background:rgba(185,28,28,0.92); color:#FFF; font-size:11px; font-weight:800; padding:3px 7px; border-radius:999px; cursor:pointer;\">🗑️ हटाएँ</button>" +
          "<div style=\"position:absolute; left:5px; right:5px; bottom:5px; color:#FEF08A; font-size:9.5px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + (idx + 1) + ". " + esc(it.title || "सारस्वत चित्र") + "</div>" +
        "</div>";
      }).join("");
    }).catch(function() {
      if (cntEl) cntEl.textContent = "⚠️ कोष लोड नहीं हो सका";
      grid.innerHTML = "<div class=\"empty-box\" style=\"grid-column:1/-1;\">नेटवर्क त्रुटि — कृपया रिफ्रेश दबाएँ।</div>";
    });
  };

  window.kcAdminVaultDeleteById = function(catId, itemId) {
    if (!kcIsVaultAdminNow()) { if (typeof showToast === "function") showToast("🔒 केवल सत्यापित एडमिन अनुमत हैं"); return; }
    var em = kcGetVaultAdminEmail();
    if (!itemId || !em) { if (typeof showToast === "function") showToast("⚠️ एडमिन लॉगिन आवश्यक है"); return; }
    var _doDelById = function() {
      var p1 = kcPostAuthedWorkerJson("/bhav-gallery/vault", { action: "delete", adminEmail: em, id: itemId }).catch(function() { return null; });
      var p2 = (typeof db !== "undefined" && db && typeof ROOT_COL !== "undefined")
        ? db.collection(ROOT_COL).doc("saraswat_art_vault").collection("items").doc(itemId).delete().catch(function() {})
        : Promise.resolve();
      Promise.all([p1, p2]).then(function() {
        kcClearVaultClientCaches(catId);
        if (typeof showToast === "function") showToast("🗑️ चित्र स्थायी कोष से हटा दिया गया");
        window.kcLoadAdminVaultCategory(catId);
      });
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("🗑️ कोष चित्र हटाएँ", "क्या आप इस चित्र को स्थायी सारस्वत कोष से हटाना चाहते हैं?", "🗑️ हाँ, हटाएँ", _doDelById);
    } else { _doDelById(); }
  };

  window.kcAdminVaultGenerateOneAi = function() {
    if (!kcIsVaultAdminNow()) { if (typeof showToast === "function") showToast("🔒 केवल सत्यापित एडमिन अनुमत हैं"); return; }
    var catId = ((document.getElementById("kc-adm-vault-cat") || { value: "" }).value || window._kcAdminVaultCat || "prakriti_gaon").trim();
    var titleTxt = ((document.getElementById("kc-adm-vault-title") || { value: "" }).value || "").trim();
    var em = kcGetVaultAdminEmail();
    if (!em) { if (typeof showToast === "function") showToast("⚠️ कृपया एडमिन खाते से लॉगिन करें"); return; }
    var stBox = document.getElementById("kc-adm-vault-status");
    if (!catId || catId === "__ALL__" || catId === "all") {
      if (stBox) { stBox.style.display = "block"; stBox.textContent = "⚠️ कृपया पहले ऊपर ड्रॉपडाउन से कोई विशिष्ट श्रेणी चुनें (‘सभी सुरक्षित चित्र’ में AI चित्र नहीं बनता)।"; }
      if (typeof showToast === "function") showToast("⚠️ कृपया पहले कोई विशिष्ट श्रेणी चुनें");
      return;
    }
    if (stBox) { stBox.style.display = "block"; stBox.textContent = "✨ इस श्रेणी का नया सजीव AI चित्र बनाया और सेव किया जा रहा है…"; }
    kcPostAuthedWorkerJson("/bhav-gallery/vault", { action: "generate", adminEmail: em, cat: catId, title: titleTxt })
      .then(function(d) {
        if (d && d.ok) {
          kcClearVaultClientCaches(catId);
          if (stBox) stBox.textContent = "✅ नया सजीव AI चित्र स्थायी कोष में सेव हो गया — अब सभी कवियों को दिखेगा!";
          if (typeof showToast === "function") showToast("✅ नया AI चित्र कोष में जुड़ गया ✓");
          window.kcLoadAdminVaultCategory(catId);
        } else {
          if (stBox) stBox.textContent = "⚠️ " + ((d && d.error) || "चित्र अभी नहीं बन सका");
        }
      }).catch(function() {
        if (stBox) stBox.textContent = "⚠️ नेटवर्क त्रुटि — कृपया पुनः प्रयास करें";
      });
  };

  window.kcAdminVaultMultiUpload = function(input) {
    if (!kcIsVaultAdminNow()) { if (typeof showToast === "function") showToast("🔒 केवल सत्यापित एडमिन अनुमत हैं"); return; }
    var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
    if (!files.length) return;
    var catId = ((document.getElementById("kc-adm-vault-cat") || { value: "" }).value || window._kcAdminVaultCat || "maa").trim();
    var baseTitle = ((document.getElementById("kc-adm-vault-title") || { value: "" }).value || "").trim();
    var em = kcGetVaultAdminEmail();
    if (!em) { if (typeof showToast === "function") showToast("⚠️ कृपया पहले एडमिन खाते से लॉगिन करें"); return; }

    var stBox = document.getElementById("kc-adm-vault-status");
    if (stBox) { stBox.style.display = "block"; stBox.textContent = "⏳ " + files.length + " चित्र अपलोड किए जा रहे हैं…"; }

    var wBase = window.kcGetWorkerBaseForBhavArt();
    var idx = 0, okCnt = 0, failCnt = 0;

    var compressFileToJpeg = function(file) {
      return new Promise(function(resolve) {
        var reader = new FileReader();
        reader.onload = function(ev) {
          var img = new Image();
          img.onload = function() {
            var maxDim = 920;
            var w = img.width, h = img.height;
            if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
            else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
            var c = document.createElement("canvas");
            c.width = w; c.height = h;
            c.getContext("2d").drawImage(img, 0, 0, w, h);
            resolve(c.toDataURL("image/jpeg", 0.84));
          };
          img.onerror = function() { resolve(""); };
          img.src = ev.target.result;
        };
        reader.onerror = function() { resolve(""); };
        reader.readAsDataURL(file);
      });
    };

    var uploadNext = function() {
      if (idx >= files.length) {
        try { input.value = ""; } catch (e) {}
        var actualTargetCat = (catId && catId !== "__ALL__" && catId !== "all") ? catId : "prakriti_gaon";
        kcClearVaultClientCaches(actualTargetCat);
        if (stBox) stBox.textContent = "✅ अपलोड पूर्ण: " + okCnt + " चित्र स्थायी कोष में जुड़ गए" + (failCnt ? (" • " + failCnt + " असफल") : "") + " — अब सभी कवियों को उपलब्ध हैं!";
        if (typeof showToast === "function") showToast("✅ " + okCnt + " चित्र स्थायी कोष में जुड़ गए ✓");
        window.kcLoadAdminVaultCategory(catId);
        return;
      }
      var curFile = files[idx];
      var curNum = idx + 1;
      idx++;
      if (stBox) stBox.textContent = "⏳ चित्र " + curNum + " / " + files.length + " अपलोड हो रहा है…";
      compressFileToJpeg(curFile).then(function(dataUrl) {
        if (!dataUrl) { failCnt++; uploadNext(); return; }
        var itemTitle = baseTitle ? (files.length > 1 ? (baseTitle + " " + curNum) : baseTitle) : "";
        var targetCat = (catId && catId !== "__ALL__") ? catId : "prakriti_gaon";
        return kcSaveVaultItemReliable(targetCat, itemTitle, dataUrl, em).then(function(d) {
          if (d && d.ok) okCnt++; else failCnt++;
          uploadNext();
        });
      }).catch(function() { failCnt++; uploadNext(); });
    };
    uploadNext();
  };

  window.kcAdminBatchGenerateBhavArt = function(maxBatch) {
    if (!kcIsVaultAdminNow()) { if (typeof showToast === "function") showToast("🔒 केवल सत्यापित एडमिन अनुमत हैं"); return; }
    if (_kcBatchRunning) { if (typeof showToast === "function") showToast("⏳ बैच पहले से चल रहा है…"); return; }
    var limit = Number(maxBatch) || 15;
    var missing = (window.state && Array.isArray(state.poems) ? state.poems : []).filter(function(p) {
      if (!p || !p.id) return false;
      return !window.kcGetCachedAiBhavForPoem(p);
    });
    var box = document.getElementById("kc-ai-batch-status");
    if (!missing.length) {
      if (box) { box.style.display = "block"; box.innerHTML = "✅ सभी कविताओं के स्थायी AI भाव-चित्र पहले से सुरक्षित हैं!"; }
      if (typeof showToast === "function") showToast("✅ सभी कविताओं के भाव-चित्र पहले से बने हैं!");
      return;
    }
    var targets = missing.slice(0, limit);
    _kcBatchRunning = true;
    _kcBatchStopFlag = false;
    var done = 0, okCnt = 0, failCnt = 0;
    var updateBox = function(msg) {
      var b = document.getElementById("kc-ai-batch-status");
      if (b) { b.style.display = "block"; b.innerHTML = msg; }
    };
    updateBox("🎨 बैच शुरू: <b>" + targets.length + "</b> कविताएँ (कुल शेष: " + missing.length + ")…");
    var next = function() {
      if (_kcBatchStopFlag || done >= targets.length) {
        _kcBatchRunning = false;
        updateBox("✅ बैच पूर्ण: <b>" + okCnt + "</b> स्थायी चित्र सेव हुए" + (failCnt ? (" • " + failCnt + " प्रतीक्षा में") : "") + " • कुल शेष बिना-चित्र: " + Math.max(0, missing.length - okCnt));
        if (typeof saveLocalCache === "function") saveLocalCache(true);
        return;
      }
      var pm = targets[done];
      done++;
      updateBox("🎨 (" + done + "/" + targets.length + ") बन रहा है: <b>" + esc(pm.title || "रचना") + "</b>… (सफल: " + okCnt + ")");
      window.kcGenerateTrueAiBhavCover(pm.id, { silent: true, skipSpotlight: true }).then(function(u) {
        if (u) okCnt++; else failCnt++;
        if (window.__kcAiQuotaPausedUntil && Date.now() < window.__kcAiQuotaPausedUntil && !u) {
          _kcBatchRunning = false;
          updateBox("⏳ " + okCnt + " नए स्थायी चित्र सेव हो गए — आज का 10,000-न्यूरॉन मुफ़्त कोटा पूर्ण। कल सुबह 5:30 बजे रीसेट होते ही शेष " + Math.max(0, missing.length - okCnt) + " रचनाएँ 1 क्लिक में पूरी हो जाएँगी।");
          return;
        }
        setTimeout(next, 600);
      }).catch(function() {
        failCnt++;
        setTimeout(next, 600);
      });
    };
    next();
  };

  window.generateNeuroCoverInStudio = function(newVariation) {
    var prEl = document.getElementById("kc-art-prompt");
    var tiEl = document.getElementById("kc-art-title");
    var poEl = document.getElementById("kc-art-poet");
    var scEl = document.getElementById("kc-art-scene");
    var raEl = document.getElementById("kc-art-ratio");
    var ntEl = document.getElementById("kc-art-notext");
    var pmEl = document.getElementById("kc-art-poem-pick");

    if (prEl) KC_AI_ART_STATE.prompt = prEl.value.trim();
    if (tiEl) KC_AI_ART_STATE.title = tiEl.value.trim();
    if (poEl) KC_AI_ART_STATE.poet = poEl.value.trim();
    if (scEl) KC_AI_ART_STATE.sceneId = scEl.value;
    if (raEl) KC_AI_ART_STATE.ratio = raEl.value;
    if (ntEl) KC_AI_ART_STATE.noText = !!ntEl.checked;
    if (pmEl) KC_AI_ART_STATE.targetPoemId = pmEl.value;

    if (newVariation) {
      KC_AI_ART_STATE.seed = Math.floor(Math.random() * 99999999);
      KC_AI_ART_STATE.paletteIdx = (KC_AI_ART_STATE.paletteIdx + 1) % 3;
    }

    var probeObj = {
      id: KC_AI_ART_STATE.targetPoemId || ("art_" + KC_AI_ART_STATE.seed),
      title: KC_AI_ART_STATE.title || KC_AI_ART_STATE.prompt.slice(0, 28) || "काव्य चौपाल",
      content: KC_AI_ART_STATE.prompt || KC_AI_ART_STATE.title || "चाँदनी रात में जलता दीपक",
      poet: KC_AI_ART_STATE.poet || "काव्य चौपाल"
    };
    var dna = kcExtractPoemVisualDNA(probeObj);
    var chosenSceneId = (KC_AI_ART_STATE.sceneId && KC_AI_ART_STATE.sceneId !== "auto") ? KC_AI_ART_STATE.sceneId : dna.scene.id;
    var scSpec = SCENE_SPECS.find(function(s) { return s.id === chosenSceneId; }) || dna.scene;
    var pal = scSpec.palettes[KC_AI_ART_STATE.paletteIdx % scSpec.palettes.length];

    var dims = KC_AI_ART_STATE.ratio === "square" ? [900, 900] : (KC_AI_ART_STATE.ratio === "wide" ? [1200, 675] : [600, 800]);
    var cv = document.getElementById("kc-art-hd-canvas");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = "kc-art-hd-canvas";
      cv.style.display = "none";
      document.body.appendChild(cv);
    }
    cv.width = dims[0];
    cv.height = dims[1];

    var url = kcPaintCinematicCover(cv, {
      sceneId: scSpec.id,
      palette: pal,
      seed: KC_AI_ART_STATE.seed,
      title: KC_AI_ART_STATE.title || KC_AI_ART_STATE.prompt.slice(0, 26),
      subtitle: KC_AI_ART_STATE.poet ? ("✒️ " + KC_AI_ART_STATE.poet + "  •  " + scSpec.icon + " " + scSpec.label) : (scSpec.icon + " " + scSpec.label + " • काव्य चौपाल"),
      noText: KC_AI_ART_STATE.noText,
      showBottomChip: false,
      mime: "image/png",
      quality: 0.94
    });

    KC_AI_ART_STATE.lastDataUrl = url;
    window.renderAiStudioModal();
    if (typeof window.kcGenerateTrueAiBhavCover === "function" && (KC_AI_ART_STATE.prompt || KC_AI_ART_STATE.title)) {
      window.kcGenerateTrueAiBhavCover(KC_AI_ART_STATE.targetPoemId || ("studio_" + Date.now()), {
        title: KC_AI_ART_STATE.title,
        lines: KC_AI_ART_STATE.prompt,
        force: !!newVariation,
        silent: !newVariation
      }).then(function(aiUrl) {
        if (aiUrl) {
          KC_AI_ART_STATE.lastDataUrl = aiUrl;
          window.renderAiStudioModal();
        }
      });
    }
  };

  window.onStudioPickPoem = function(poemId) {
    KC_AI_ART_STATE.targetPoemId = poemId || "";
    var p = (state.poems || []).find(function(x) { return x.id === poemId; });
    if (p) {
      var dna = kcExtractPoemVisualDNA(p);
      KC_AI_ART_STATE.title = p.title || "";
      KC_AI_ART_STATE.poet = p.poet || "";
      KC_AI_ART_STATE.prompt = (p.title || "") + " — " + String(p.content || "").split("\n").slice(0, 2).join(" ");
      KC_AI_ART_STATE.sceneId = dna.scene.id;
      KC_AI_ART_STATE.seed = dna.seed;
      window.generateNeuroCoverInStudio(false);
    }
  };

  window.kcDownloadAiStudioCoverNow = function() {
    var dUrl = KC_AI_ART_STATE.lastDataUrl || "";
    if (!dUrl) { showToast("पहले कवर चित्र बनाएँ"); return; }
    if (typeof window.kcDownloadImageDataUrl === "function") {
      window.kcDownloadImageDataUrl(dUrl, "kavya-chaupal-cover-" + Date.now() + ".png", KC_AI_ART_STATE.title || "काव्य चौपाल कवर", KC_AI_ART_STATE.poet || "काव्य चौपाल");
    } else {
      var a = document.createElement("a"); a.href = dUrl; a.download = "kavya-chaupal-cover.png"; a.click();
    }
  };
  window.kcShareAiStudioCoverNow = function() {
    var dUrl = KC_AI_ART_STATE.lastDataUrl || "";
    if (!dUrl) { showToast("पहले कवर चित्र बनाएँ"); return; }
    var appLnk = (typeof window.kcBuildDeepLink === "function") ? window.kcBuildDeepLink(KC_AI_ART_STATE.targetPoemId ? "poem" : "app", KC_AI_ART_STATE.targetPoemId || "", { t: KC_AI_ART_STATE.title || "", sub: KC_AI_ART_STATE.poet || "" }) : "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/open";
    if (typeof window.kcShareImageCardWithText === "function") {
      window.kcShareImageCardWithText(dUrl, "kavya-chaupal-cover-" + Date.now() + ".jpg", KC_AI_ART_STATE.title || "काव्य चौपाल सिनेमाई कवर", "🪔 काव्य चौपाल ऐप पर पढ़ें व जुड़ें:\n" + appLnk);
    }
  };

  window.applyStudioCoverToSelectedPoem = function() {
    var pid = KC_AI_ART_STATE.targetPoemId;
    if (!pid) { showToast("कृपया ऊपर किसी रचना को चुनें"); return; }
    var p = (state.poems || []).find(function(x) { return x.id === pid; });
    if (!p || !KC_AI_ART_STATE.lastDataUrl) return;
    // [v202 STUDIO COVER OWNERSHIP GUARD]: Non-admins may update ONLY their own poems; save partial cover fields only!
    var canEditCov = kcIsVaultAdminNow() || (typeof window.kcIsPoemOwnedByCurrentUser === "function" && window.kcIsPoemOwnedByCurrentUser(p));
    if (!canEditCov) { showToast("🔒 आप केवल अपनी स्वयं की रचना का कवर बदल सकते हैं"); return; }
    var isPickedHttp = KC_AI_ART_STATE.lastDataUrl && /^https?:\/\//i.test(KC_AI_ART_STATE.lastDataUrl);
    var tmp = (!isPickedHttp) ? document.getElementById("kc-art-hd-canvas") : null;
    var savedUrl = isPickedHttp ? KC_AI_ART_STATE.lastDataUrl : (tmp ? tmp.toDataURL("image/jpeg", 0.82) : KC_AI_ART_STATE.lastDataUrl);
    var persistCover = function(finalUrl) {
      p.customCover = finalUrl;
      p.bhavImage = finalUrl;
      if (finalUrl && finalUrl.indexOf("http") === 0) p.aiBhavImage = finalUrl;
      p.thumbCover = "";
      p.isCustomUploadedCover = true;
      p.coverLocked = true;
      p.updatedAt = Date.now();
      kcSaveAiBhavPermanent(p.id, finalUrl);
      var coverPatch = {
        id: p.id, customCover: finalUrl, bhavImage: finalUrl, thumbCover: "",
        isCustomUploadedCover: true, coverLocked: true, updatedAt: p.updatedAt,
        createdAt: p.createdAt || 0, ownerEmail: p.ownerEmail || ""
      };
      if (finalUrl && finalUrl.indexOf("http") === 0) coverPatch.aiBhavImage = finalUrl;
      cloudSaveDoc("poems", p.id, coverPatch).then(function() {
        kcApplyCoverUrlToAllDomNodes(p.id, finalUrl);
        if (finalUrl && finalUrl.indexOf("https://") === 0 && typeof window.kcAutoGenerateAndSaveThumbForPoem === "function") {
          setTimeout(function() { window.kcAutoGenerateAndSaveThumbForPoem(p, finalUrl); }, 300);
        }
        renderAll();
        showToast("“" + p.title + "” का नया सिनेमाई कवर स्थायी रूप से सहेजा गया ✓");
      });
    };
    if (typeof window.kcUploadToFreeMediaVault === "function" && typeof window.kcDataUrlToBlob === "function") {
      var covBlob = window.kcDataUrlToBlob(savedUrl);
      if (covBlob) {
        window.kcUploadToFreeMediaVault(covBlob, "kavya_chaupal/covers", p.id + ".jpg")
          .then(function(r) { persistCover((r && r.url) ? r.url : savedUrl); })
          .catch(function() { persistCover(savedUrl); });
        return;
      }
    }
    persistCover(savedUrl);
  };

  window.runRhymeLabSearch = function() {
    var inp = document.getElementById("kc-rhyme-input");
    KC_RHYME_QUERY = (inp ? inp.value : "").trim();
    window.renderAiStudioModal();
  };

  window.runPoemEnhancerAI = function() {
    var inp = document.getElementById("kc-enhance-input");
    KC_ENHANCE_INPUT = (inp ? inp.value : "").trim();
    if (!KC_ENHANCE_INPUT) { showToast("कृपया समीक्षा हेतु अपनी रचना की पंक्तियाँ लिखें"); return; }
    window.renderAiStudioModal();
  };

  function kcBuildTitleSuggestions(text, dna) {
    var lines = String(text || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean);
    var first3 = (lines[0] || "").replace(/[।|,;?!.\"'()]/g, "").split(/\s+/).slice(0, 4).join(" ");
    var map = {
      himalaya: ["हिमालय का शंखनाद", "बर्फ़ीले शिखर का गीत", "उत्तुंग पर्वत-गान"],
      moonlight_romance: ["चाँदनी की बाहों में", "रजनीगंधा के स्वर", "आधी रात का गीत"],
      monsoon_umbrella: ["सावन की पहली बूँद", "भीगी शाम के गीत", "मेघों का संदेश"],
      diya_lamp: ["एक अकेला दीप", "तिमिर के पार उजियास", "आशा की ज्योति"],
      love_bridal_crimson: ["हृदय की पाती", "प्रणय के अनुबंध", "साँझ की देहरी पर"],
      separation_candle: ["अनकही पीड़ा", "विरह की मोमबत्ती", "ख़ामोशी के स्वर"],
      patriot_tricolor: ["मातृभूमि को नमन", "शौर्य-गाथा तिरंगे की", "वतन के प्रहरी"],
      devotion_temple: ["भक्ति-सरिता", "पावन वंदना", "घाट की आरती"],
      nature_spring_forest: ["वसंत का आगमन", "उपवन के राग", "प्रकृति का श्रृंगार"],
      river_boat_horizon: ["समय की पगडंडी", "लहरों के पार", "जीवन की नैया"],
      sunrise_inspiration: ["नए सवेरे की ओर", "पंख हौसले के", "क्षितिज के पार"],
      royal_ghazal_mehfil: ["महफ़िल-ए-सुख़न", "क़लम की ज़ुबानी", "एक नज़्म तुम्हारे नाम"],
      mother_home_village: ["माँ का आँचल", "गाँव की मिट्टी", "आँगन की यादें"],
      cosmos_philosophy: ["अनंत की यात्रा", "मौन का दर्शन", "काल-प्रवाह"],
      satire_theatre: ["मुस्कानों का मंच", "समय का तमाशा", "चुटकी व्यंग्य की"],
      childhood_butterfly: ["तितलियों का देश", "नन्हे सपने", "बचपन की दुनिया"]
    };
    var list = (map[dna.scene.id] || ["भावों की सरिता", "काव्य-पुष्प", "संवेदना के स्वर"]).slice();
    if (first3 && first3.length >= 4) list.unshift(first3);
    return list.slice(0, 4);
  }

  /* ---- 2D. RENDER UPGRADED ZERO-KEY NEURO-AI v14.0 MODAL ---- */
  window.kcClearAiStudioChat = function() {
    _kcAiReqSeq++;
    KC_AI_BUSY = false;
    KC_AI_CHAT = [];
    window.renderAiStudioModal();
    if (typeof showToast === "function") showToast("🗑️ न्यूरो-AI चैट साफ़ की गई");
  };

  window.renderAiStudioModal = function() {
    var body = document.getElementById("ai-studio-body");
    if (!body) return;

    var heroHtml =
      "<div class=\"kc-ai-hero-strip\">" +
        "<div>" +
          "<div class=\"font-royal\" style=\"font-size:17.5px; color:#FFE9A6;\">✨ काव्य चौपाल न्यूरो-AI v14.0</div>" +
          "<div style=\"font-size:11.5px; color:rgba(255,249,236,0.9);\">100% मुफ़्त • असीमित • बिना किसी API Key या 45-सेकंड सीमा के</div>" +
        "</div>" +
        "<span class=\"kc-ai-badge-live\">● " + (KC_NANO_AVAILABLE ? "काव्य चौपाल न्यूरो-AI इंजन सक्रिय" : "हाईटेक लोकल + विश्वकोश AI सक्रिय") + "</span>" +
      "</div>";

    var tabsHtml =
      "<div class=\"admin-tabs\" style=\"justify-content:flex-start;\">" +
        "<button type=\"button\" class=\"admin-tab-btn " + (KC_AI_TAB === "qa" ? "active" : "") + "\" onclick=\"setAiStudioTab('qa')\">💬 न्यूरो-AI चैट</button>" +
        "<button type=\"button\" class=\"admin-tab-btn " + (KC_AI_TAB === "image" ? "active" : "") + "\" onclick=\"setAiStudioTab('image')\">🎨 सिनेमाई कवर स्टूडियो</button>" +
        "<button type=\"button\" class=\"admin-tab-btn " + (KC_AI_TAB === "rhyme" ? "active" : "") + "\" onclick=\"setAiStudioTab('rhyme')\">🔤 तुकांत व क़ाफ़िया</button>" +
        "<button type=\"button\" class=\"admin-tab-btn " + (KC_AI_TAB === "enhancer" ? "active" : "") + "\" onclick=\"setAiStudioTab('enhancer')\">✍️ काव्य-संशोधक</button>" +
      "</div>";

    if (KC_AI_TAB === "qa") {
      var msgsHtml = KC_AI_CHAT.length
        ? KC_AI_CHAT.map(function(m) {
            var isU = m.role === "user";
            var fmtTxt = esc(m.text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
            return "<div style=\"margin-bottom:9px; padding:11px 13px; border-radius:14px; border:1px solid var(--border); background:" + (isU ? "var(--gold-soft)" : "var(--bg-elevated)") + "; text-align:left;\">" +
              "<div style=\"font-size:11.5px; font-weight:700; color:var(--primary); margin-bottom:4px;\">" + (isU ? "👤 आपका प्रश्न" : "✨ काव्य चौपाल न्यूरो-AI") + "</div>" +
              "<div class=\"font-literary\" style=\"font-size:14px; line-height:1.72; white-space:pre-line; color:var(--text);\">" + fmtTxt + "</div>" +
            "</div>";
          }).join("")
        : "<div class=\"empty-box\" style=\"padding:16px;\">✨ **कुछ भी पूछें—तुरंत व असीमित उत्तर पाएँ:**<br/>• किसी कविता की पंक्तियाँ पेस्ट करें → लाइव छंद/मात्रा विश्लेषण<br/>• किसी भी शब्द के **तुकांत / क़ाफ़िया** पूछें<br/>• किसी विषय पर **दोहा, मुक्तक या शे'र** रचवाएँ<br/>• रस, अलंकार, छंद, ग़ज़ल या किसी महान कवि का परिचय जानें!</div>";

      body.innerHTML = heroHtml + tabsHtml +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"setAiQuickQuestion('दोहा छंद के नियम बताइए')\">📜 दोहा नियम</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"setAiQuickQuestion('चाँदनी रात पर सुंदर मुक्तक लिखिए')\">✍️ मुक्तक रचवाएँ</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"setAiQuickQuestion('चाँदनी और उजाला के तुकांत शब्द बताइए')\">🔤 तुकांत खोजें</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"setAiQuickQuestion('प्रमुख अलंकार उदाहरण सहित बताइए')\">✨ अलंकार ज्ञान</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"setAiQuickQuestion('महादेवी वर्मा का साहित्यिक परिचय')\">📚 कवि परिचय</button>" +
        "</div>" +
        "<div id=\"kc-ai-chat-scroll\" style=\"max-height:270px; overflow-y:auto; margin-bottom:11px;\">" + msgsHtml + "</div>" +
        "<div class=\"form-box\" style=\"margin-bottom:0;\">" +
          "<div class=\"field\" style=\"margin-bottom:8px;\"><label>अपना प्रश्न, विषय या काव्य-पंक्तियाँ लिखें</label><textarea id=\"ai-qa-input\" style=\"min-height:70px;\" placeholder=\"जैसे: ‘सावन पर दोहा लिखिए’ या ‘सपना के तुकांत बताओ’ या अपनी 2-4 पंक्तियाँ पेस्ट करें...\"></textarea></div>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"flex:1;\" onclick=\"askAiQuestionInApp()\">⚡ तुरंत उत्तर पाएँ (असीमित)</button>" +
            (KC_AI_CHAT.length ? "<button type=\"button\" class=\"sm-btn del\" onclick=\"kcClearAiStudioChat()\">🗑️ चैट साफ़ करें</button>" : "") +
            "<button type=\"button\" class=\"action-btn gold\" onclick=\"closeModal('ai-modal'); openMahaShabdakoshModal()\">📖 महा-शब्दकोश</button>" +
          "</div>" +
        "</div>";
      // [v191 NEURO-AI AUTO-SCROLL]: Always scroll latest AI answer into view immediately!
      var aiChatScEl = document.getElementById("kc-ai-chat-scroll");
      if (aiChatScEl) aiChatScEl.scrollTop = aiChatScEl.scrollHeight;
      return;
    }

    if (KC_AI_TAB === "image") {
      var _isAdmArtP = kcIsVaultAdminNow();
      var _pickablePoems = (state.poems || []).filter(function(pm) {
        if (!pm || !pm.id) return false;
        if (_isAdmArtP) return true;
        return (typeof window.kcIsPoemOwnedByCurrentUser === "function") && window.kcIsPoemOwnedByCurrentUser(pm);
      });
      var poemOpts = "<option value=\"\">— स्वतंत्र नया चित्र बनाएँ (या नीचे से अपनी रचना चुनें) —</option>" +
        _pickablePoems.map(function(pm) {
          return "<option value=\"" + esc(pm.id) + "\" " + (KC_AI_ART_STATE.targetPoemId === pm.id ? "selected" : "") + ">" + esc(pm.title) + " — " + esc(pm.poet) + "</option>";
        }).join("");

      var sceneOpts = "<option value=\"auto\" " + (KC_AI_ART_STATE.sceneId === "auto" ? "selected" : "") + ">✨ स्वतः AI भाव-पहचान (शब्दों से दृश्य चयन)</option>" +
        SCENE_SPECS.map(function(sc) {
          return "<option value=\"" + sc.id + "\" " + (KC_AI_ART_STATE.sceneId === sc.id ? "selected" : "") + ">" + sc.icon + " " + esc(sc.label) + "</option>";
        }).join("");

      var _studioGalHtml = (typeof window.kcRenderBhavGalleryPickerHtml === "function") ? window.kcRenderBhavGalleryPickerHtml("studio", KC_AI_ART_STATE.lastDataUrl || "") : "";
      body.innerHTML = heroHtml + tabsHtml +
        _studioGalHtml +
        "<div class=\"form-box\">" +
          "<div class=\"field\"><label>📚 किसी प्रकाशित रचना का कवर चुनें (वैकल्पिक)</label>" +
            "<select id=\"kc-art-poem-pick\" onchange=\"onStudioPickPoem(this.value)\">" + poemOpts + "</select>" +
          "</div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\"><label>कवर पर शीर्षक</label><input id=\"kc-art-title\" value=\"" + esc(KC_AI_ART_STATE.title) + "\" placeholder=\"जैसे: चाँदनी रात के गीत\" /></div>" +
            "<div class=\"field\"><label>कवि / उप-शीर्षक</label><input id=\"kc-art-poet\" value=\"" + esc(KC_AI_ART_STATE.poet) + "\" placeholder=\"रचनाकार का नाम\" /></div>" +
          "</div>" +
          "<div class=\"field\"><label>चित्र का भाव / पंक्तियाँ (जितने अधिक भाव शब्द, उतना सटीक दृश्य!)</label>" +
            "<textarea id=\"kc-art-prompt\" style=\"min-height:66px;\" placeholder=\"जैसे: चाँदनी रात में नदी किनारे नाव, या बारिश में छाते के नीचे प्रेमी युगल, या हिमालय के शिखर पर सूर्योदय...\">" + esc(KC_AI_ART_STATE.prompt) + "</textarea>" +
          "</div>" +
          "<div class=\"two-fields\">" +
            "<div class=\"field\"><label>दृश्य-लोक (16 सिनेमाई विश्व)</label><select id=\"kc-art-scene\">" + sceneOpts + "</select></div>" +
            "<div class=\"field\"><label>आकार (Aspect Ratio)</label><select id=\"kc-art-ratio\">" +
              "<option value=\"portrait\" " + (KC_AI_ART_STATE.ratio === "portrait" ? "selected" : "") + ">📱 3:4 सिनेमाई कवर (काव्य चौपाल सारस्वत शैली)</option>" +
              "<option value=\"square\" " + (KC_AI_ART_STATE.ratio === "square" ? "selected" : "") + ">🖼️ 1:1 भव्य वर्गाकार (FB / Insta)</option>" +
              "<option value=\"wide\" " + (KC_AI_ART_STATE.ratio === "wide" ? "selected" : "") + ">🎬 16:9 वाइड बैनर (YouTube)</option>" +
            "</select></div>" +
          "</div>" +
          "<label style=\"display:inline-flex; align-items:center; gap:7px; font-size:12.5px; font-weight:600; margin-bottom:10px; cursor:pointer;\">" +
            "<input type=\"checkbox\" id=\"kc-art-notext\" " + (KC_AI_ART_STATE.noText ? "checked" : "") + " style=\"width:auto;\" /> केवल शुद्ध कलाचित्र बनाएँ (ऊपर कोई अक्षर न लिखें)" +
          "</label>" +
          "<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"action-btn primary\" style=\"flex:1;\" onclick=\"generateNeuroCoverInStudio(false)\">🎨 सिनेमाई कवर बनाएँ</button>" +
            "<button type=\"button\" class=\"action-btn gold\" onclick=\"generateNeuroCoverInStudio(true)\">🔄 नया रूपांतरण</button>" +
          "</div>" +
        "</div>" +
        (KC_AI_ART_STATE.lastDataUrl
          ? ("<div style=\"text-align:center;\">" +
              "<img src=\"" + KC_AI_ART_STATE.lastDataUrl + "\" class=\"studio-preview-img\" style=\"max-width:" + (KC_AI_ART_STATE.ratio === "wide" ? "100%" : "300px") + ";\" alt=\"सिनेमाई कवर\" />" +
              "<div style=\"display:flex; gap:8px; justify-content:center; flex-wrap:wrap;\">" +
                "<button type=\"button\" class=\"action-btn gold\" onclick=\"kcDownloadAiStudioCoverNow()\">⬇️ HD गैलरी में सेव</button>" +
                "<button type=\"button\" class=\"action-btn\" style=\"border-color:var(--gold);\" onclick=\"kcShareAiStudioCoverNow()\">📲 कवर शेयर करें</button>" +
                (KC_AI_ART_STATE.targetPoemId ? "<button type=\"button\" class=\"action-btn primary\" onclick=\"applyStudioCoverToSelectedPoem()\">📌 इस रचना का कवर सेव करें</button>" : "") +
              "</div>" +
            "</div>")
          : "<div class=\"empty-box\">ऊपर भाव लिखें या कोई रचना चुनें — <strong>1 सेकंड में 100% मुफ़्त व असीमित</strong> सिनेमाई कवर तैयार हो जाएगा!</div>");
      return;
    }

    if (KC_AI_TAB === "rhyme") {
      var rf = KC_RHYME_QUERY ? kcFindRhymesForWord(KC_RHYME_QUERY) : null;
      var matraHint = "";
      if (rf && rf.target && typeof window.analyzeHindiLineOrthographic === "function") {
        var ma = window.analyzeHindiLineOrthographic(rf.target);
        if (ma) matraHint = " • मात्रा भार: " + (typeof ma.total === "number" ? ma.total : (ma.totalMatra || 0)) + " (" + ma.tokens.map(function(t) { return t.weight; }).join("").replace(/1/g, "१").replace(/2/g, "२") + ")";
      }
      body.innerHTML = heroHtml + tabsHtml +
        "<div class=\"form-box\">" +
          "<div class=\"field\"><label>कोई भी हिंदी / उर्दू शब्द लिखें जिसके तुकांत या क़ाफ़िया चाहिए</label>" +
            "<div style=\"display:flex; gap:8px;\">" +
              "<input id=\"kc-rhyme-input\" value=\"" + esc(KC_RHYME_QUERY) + "\" placeholder=\"जैसे: चाँदनी, सफ़र, दीपक, सपना, सावन, प्यार...\" onkeydown=\"if(event.key==='Enter') runRhymeLabSearch()\" />" +
              "<button type=\"button\" class=\"action-btn primary\" onclick=\"runRhymeLabSearch()\">🔍 खोजें</button>" +
            "</div>" +
          "</div>" +
          "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
            ["चाँदनी", "दीपक", "सावन", "सपना", "प्यार", "उजाला", "कहानी", "उड़ान"].map(function(w) {
              return "<button type=\"button\" class=\"sm-btn\" onclick=\"(function(e){if(e){e.value=kcSafeDec('" + kcSafeArg(w) + "');runRhymeLabSearch();}})(document.getElementById('kc-rhyme-input'))\">" + esc(w) + "</button>";
            }).join("") +
          "</div>" +
        "</div>" +
        (rf && rf.target
          ? ("<div class=\"form-box\">" +
              "<div style=\"font-weight:800; color:var(--primary); margin-bottom:8px;\">🎯 शब्द: “" + esc(rf.target) + "”" + esc(matraHint) + "</div>" +
              "<div style=\"font-size:12px; font-weight:700; color:var(--gold); margin-bottom:6px;\">✨ शुद्ध तुकांत शब्द (" + rf.exact.length + ")</div>" +
              "<div style=\"display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;\">" +
                (rf.exact.length
                  ? rf.exact.map(function(w) { return "<span class=\"kc-rhyme-chip\" onclick=\"kcCopyTextUniversal(kcSafeDec('" + kcSafeArg(w || "") + "'), 'कॉपी हुआ: ' + kcSafeDec('" + kcSafeArg(w || "") + "'))\">" + esc(w) + "</span>"; }).join("")
                  : "<span style=\"font-size:12.5px; color:var(--text-muted);\">सटीक तुकांत नहीं मिला—नीचे समध्वनि क़ाफ़िया देखें।</span>") +
              "</div>" +
              "<div style=\"font-size:12px; font-weight:700; color:var(--gold); margin-bottom:6px;\">🕌 समध्वनि क़ाफ़िया सुझाव (" + rf.qafiya.length + ")</div>" +
              "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
                (rf.qafiya.length
                  ? rf.qafiya.map(function(w) { return "<span class=\"kc-rhyme-chip\" onclick=\"kcCopyTextUniversal(kcSafeDec('" + kcSafeArg(w || "") + "'), 'कॉपी हुआ: ' + kcSafeDec('" + kcSafeArg(w || "") + "'))\">" + esc(w) + "</span>"; }).join("")
                  : "<span style=\"font-size:12.5px; color:var(--text-muted);\">कोई अतिरिक्त क़ाफ़िया सुझाव नहीं।</span>") +
              "</div>" +
            "</div>")
          : "<div class=\"empty-box\">किसी भी शब्द पर क्लिक करें या अपना शब्द लिखकर तुरंत तुकांत व क़ाफ़िया पाएँ।</div>");
      return;
    }

    // Tab 4: Poem Enhancer & Title/Mood AI
    var enhHtml = "";
    if (KC_ENHANCE_INPUT) {
      var probeP = { id: "enh_" + kcHash32(KC_ENHANCE_INPUT), title: "", content: KC_ENHANCE_INPUT, poet: "रचनाकार" };
      var dnaE = kcExtractPoemVisualDNA(probeP);
      var titles = kcBuildTitleSuggestions(KC_ENHANCE_INPUT, dnaE);
      var covE = kcGetOrCreatePoemCover(Object.assign({}, probeP, { title: titles[0] }), true);
      var prosRep = kcFormatLocalProsodyReport(KC_ENHANCE_INPUT);
      enhHtml =
        "<div class=\"form-box\">" +
          "<div style=\"display:flex; gap:12px; flex-wrap:wrap; align-items:flex-start;\">" +
            "<img src=\"" + covE + "\" style=\"width:128px; aspect-ratio:3/4; object-fit:cover; border-radius:14px; border:1.5px solid var(--gold); flex-shrink:0;\" />" +
            "<div style=\"flex:1; min-width:190px;\">" +
              "<div style=\"font-weight:800; color:var(--primary); margin-bottom:5px;\">" + dnaE.scene.icon + " पहचाना गया भाव-लोक: " + esc(dnaE.scene.label) + " (" + esc(dnaE.mood) + ")</div>" +
              "<div style=\"font-size:12px; font-weight:700; color:var(--gold); margin-bottom:5px;\">✨ आकर्षक शीर्षक सुझाव:</div>" +
              "<div style=\"display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px;\">" +
                titles.map(function(t) { return "<span class=\"kc-rhyme-chip\" style=\"font-size:12px;\" onclick=\"kcCopyTextUniversal(kcSafeDec('" + kcSafeArg(t || "") + "'), 'शीर्षक कॉपी: ' + kcSafeDec('" + kcSafeArg(t || "") + "'))\">" + esc(t) + "</span>"; }).join("") +
              "</div>" +
            "</div>" +
          "</div>" +
          (prosRep ? ("<div class=\"font-literary\" style=\"margin-top:10px; padding-top:10px; border-top:1px dashed var(--border); font-size:13.5px; line-height:1.7; white-space:pre-line;\">" + esc(prosRep).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") + "</div>") : "") +
        "</div>";
    }
    body.innerHTML = heroHtml + tabsHtml +
      "<div class=\"form-box\">" +
        "<div class=\"field\"><label>अपनी कविता / गीत / दोहा / ग़ज़ल यहाँ पेस्ट करें</label>" +
          "<textarea id=\"kc-enhance-input\" style=\"min-height:95px;\" placeholder=\"यहाँ अपनी रचना की पंक्तियाँ लिखें या पेस्ट करें...\">" + esc(KC_ENHANCE_INPUT) + "</textarea>" +
        "</div>" +
        "<button type=\"button\" class=\"action-btn primary\" style=\"width:100%;\" onclick=\"runPoemEnhancerAI()\">✨ संपूर्ण भाव, शीर्षक, शिल्प व कवर विश्लेषण करें</button>" +
      "</div>" + enhHtml;
  };

  // Auto-clean any broken legacy pollinations URLs in cached state on boot & render showcase!
  try {
    if (Array.isArray(state.poems)) {
      state.poems.forEach(function(p) {
        if (p && kcIsBrokenExternalImage(p.bhavImage)) p.bhavImage = "";
        if (p && kcIsBrokenExternalImage(p.customCover)) p.customCover = "";
      });
    }
  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)
  } catch (e) {}

  window.KC_ART_ENGINE_V14 = true;
  window.KC_NEXTGEN_AI_V14 = true;
})();

(function() {
  "use strict";

  /* ---------------- 1. UNIVERSAL REAL PORTRAIT PHOTO RESOLVER & SYNC ---------------- */
  window.kcIsAppLogoOrEmpty = function(src) {
    var s = String(src || "").trim();
    if (!s) return true;
    if (typeof window.kcIsEmailAvatarUrl === "function" && window.kcIsEmailAvatarUrl(s)) return true;
    if (typeof kcIsBrokenExternalImage === "function" && kcIsBrokenExternalImage(s)) return true;
    var appLogo = String((state.settings && state.settings.logo) || "").trim();
    var defLogo = String((typeof DEFAULT_SETTINGS !== "undefined" && DEFAULT_SETTINGS.logo) || "").trim();
    if (appLogo && s === appLogo) return true;
    if (defLogo && s === defLogo) return true;
    if (s === "./icon-512.png" || s === "icon-512.png" || /\/icon-512\.png(?:\?|$)/i.test(s)) return true;
    if (s.indexOf("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAMAAADDpiTIAAABBmlDQ1BJQ0") === 0) return true;
    if (appLogo && s.length === appLogo.length && s === appLogo) return true;
    return false;
  };

  /* [v213 CLEAN ARCH]: Retired shadowed kcResolveBestMemberPhoto (single canonical owner: 11-auth-ota-admin-back.js) */

  /* [v171 SINGLE-OWNER PROFILE]: Canonical reconcileAllPoetAdminLinks lives in 11-auth-ota-admin-back.js */

  window.syncMyProfilePhotoEverywhere = function() {
    if (!state.currentUser || !state.currentUser.email) return;
    var em = state.currentUser.email.toLowerCase().trim();
    window.reconcileAllPoetAdminLinks();
    var pt = (typeof getPoetByEmail === "function") ? getPoetByEmail(em, state.currentUser.displayName) : null;
    var adm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, (pt && pt.name) || state.currentUser.displayName) : null;
    if (!adm && pt && typeof getLinkedAdminForPoet === "function") adm = getLinkedAdminForPoet(pt);
    if (!pt && adm && typeof getLinkedPoetForAdmin === "function") pt = getLinkedPoetForAdmin(adm);

    var bestPhoto = (typeof window.kcResolveBestMemberPhoto === "function") ? window.kcResolveBestMemberPhoto(pt, adm, em) : "";
    var saves = [];
    if (pt && pt.id && pt.id.indexOf("auto_") !== 0) {
      // [v169 LIVE-STATE SYNC]: Mutate & persist the actual live object in state.poets so UI repaints the new photo immediately!
      var livePtSync = (state.poets || []).find(function(x) { return x && x.id === pt.id; }) || pt;
      if (bestPhoto) livePtSync.photo = bestPhoto;
      livePtSync.ownerEmail = livePtSync.ownerEmail || em;
      saves.push(cloudSaveDoc("poets", livePtSync.id, livePtSync));
    }
    if (adm && adm.id) {
      if (bestPhoto) adm.photo = bestPhoto;
      adm.ownerEmail = em;
      if (pt && pt.id && pt.id.indexOf("auto_") !== 0) adm.linkedPoetId = pt.id;
      saves.push(cloudSaveDoc("admins", adm.id, adm));
    }
    if (typeof sendMemberPresenceHeartbeat === "function") sendMemberPresenceHeartbeat(false);
    Promise.all(saves).then(function() {
      renderAll();
      showToast("आपकी प्रोफ़ाइल व कवि चित्र सभी जगह सिंक हो गए ✓");
    });
  };

  /* [v171 SINGLE-OWNER READER]: Consolidated into royal_reader_typesetting hook below */

  /* ---------------- 3. COMPACT PROGRESSIVE-DISCLOSURE TOP ACCOUNT STRIP (ZERO CROWDING) ---------------- */
  var _kcTopAccExpanded = false;
  window.toggleTopAccountDrawer = function() {
    _kcTopAccExpanded = !_kcTopAccExpanded;
    window.renderTopAccountBar();
  };

  window.renderTopAccountBar = function() {
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderTopAccountBar:before");
    // Keep active call banner visible immediately if a call is active/incoming
    if (typeof renderGlobalActiveCallBanner === "function") renderGlobalActiveCallBanner();
    // Hide the redundant separate presence card above the account bar (now neatly folded inside!)
    var pBar = document.getElementById("global-active-presence-bar");
    if (pBar) { pBar.style.display = "none"; pBar.innerHTML = ""; }

    var bar = document.getElementById("top-account-bar");
    if (!bar) return;

    if (!state.currentUser || !state.currentUser.email) {
      window.kcSetHtmlIfChanged(bar,
        "<div class=\"kc-compact-acc-row\">" +
          "<div class=\"top-account-left\">" +
            "<div class=\"top-account-av\">🔐</div>" +
            "<div style=\"min-width:0;\">" +
              "<div class=\"top-account-title\">सदस्य एवं रचनाकार खाता</div>" +
              "<div class=\"top-account-sub\">रचना पोस्ट व कॉर्नर हेतु लॉगिन करें</div>" +
            "</div>" +
          "</div>" +
          "<div style=\"display:flex; gap:6px; flex-shrink:0;\">" +
            "<button class=\"action-btn gold\" style=\"padding:6px 11px; font-size:12px;\" onclick=\"signInWithGoogle('poet')\">🔐 लॉगिन</button>" +
          "</div>" +
        "</div>");
      if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderTopAccountBar:after", { loggedIn: false });
      return;
    }

    window.reconcileAllPoetAdminLinks();
    var em = state.currentUser.email.toLowerCase().trim();
    var prof = (typeof getPoetByEmail === "function" ? getPoetByEmail(em, state.currentUser.displayName) : null)
      || (typeof getPendingPoetByEmail === "function" ? getPendingPoetByEmail(em) : null);
    var adm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, (prof && prof.name) || state.currentUser.displayName) : null;
    var dispName = (prof && prof.name) || (adm && adm.name) || state.currentUser.displayName || em.split("@")[0];
    var bestPhoto = (typeof window.kcResolveBestMemberPhoto === "function") ? window.kcResolveBestMemberPhoto(prof, adm, em) : "";
    var av = bestPhoto ? ("<img src=\"" + bestPhoto + "\">") : esc(initials(dispName));

    var activeList = (typeof getCurrentlyActiveMembers === "function") ? getCurrentlyActiveMembers(em) : [];
    var activeChip = activeList.length
      ? ("<span style=\"display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:999px; background:rgba(34,197,94,0.16); border:1px solid #22C55E; color:#15803D; font-size:11px; font-weight:700;\">🟢 " + activeList.length + " ऑनलाइन</span>")
      : "<span style=\"font-size:11px; color:var(--text-muted);\">🔵 आप सक्रिय हैं</span>";

    var drawerHtml = "";
    if (_kcTopAccExpanded) {
      var activeMembersHtml = activeList.length
        ? ("<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" + activeList.map(function(m) {
            return "<span style=\"display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:999px; background:var(--bg); border:1px solid var(--border); font-size:11.5px;\">" +
              "<span style=\"width:7px; height:7px; border-radius:50%; background:#2563EB; display:inline-block;\"></span>" +
              "<strong style=\"cursor:pointer;\" onclick=\"openDirectChatWithPerson(dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">" + esc(m.name) + "</strong>" +
              "<button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px; font-size:10.5px;\" onclick=\"startDirectCallWithPerson('audio', dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">🎙️</button>" +
              "<button type=\"button\" class=\"sm-btn\" style=\"padding:1px 6px; font-size:10.5px;\" onclick=\"startDirectCallWithPerson('video', dec('" + arg(m.email) + "'), dec('" + arg(m.name) + "'))\">🎥</button>" +
            "</span>";
          }).join("") + "</div>")
        : "<div style=\"font-size:11.5px; color:var(--text-muted);\">🔵 अभी आपके अतिरिक्त अन्य कोई सदस्य ऑनलाइन नहीं है। <button type=\"button\" class=\"sm-btn\" style=\"padding:2px 8px; font-size:11px;\" onclick=\"sendMemberPresenceHeartbeat(false); renderTopAccountBar()\">↻ रिफ्रेश</button></div>";

      drawerHtml =
        "<div class=\"kc-compact-acc-drawer\">" +
          activeMembersHtml +
          "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
            ((typeof window.kcIsNativeAndroidApp03 === "function" && window.kcIsNativeAndroidApp03()) ? "" : "<button class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"enableDevicePushNotifications()\">🔔 फ़ोन अलर्ट</button>") +
            "<button class=\"sm-btn\" onclick=\"openMyCorner()\">🏛️ मेरा कॉर्नर</button>" +
            "<button class=\"sm-btn\" onclick=\"openSubmitModal('poem')\">✍️ रचना लिखें</button>" +
            "<button class=\"sm-btn del\" onclick=\"signOutAccount()\">लॉगआउट</button>" +
          "</div>" +
        "</div>";
    }

    var _topBarHtml =
      "<div class=\"kc-compact-acc-row\">" +
        "<div class=\"top-account-left\" style=\"cursor:pointer;\" onclick=\"openMyCorner()\">" +
          "<div class=\"top-account-av\">" + av + "</div>" +
          "<div style=\"min-width:0;\">" +
            "<div class=\"top-account-title\" style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">" + esc(dispName) + "</div>" +
            "<div id=\"kc-top-online-chip\" class=\"top-account-sub\" style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\">" + activeChip + "</div>" +
          "</div>" +
        "</div>" +
        "<div style=\"display:flex; align-items:center; gap:5px; flex-shrink:0;\">" +
          "<button type=\"button\" class=\"action-btn gold\" style=\"padding:6px 10px; font-size:11.5px; border-radius:11px;\" onclick=\"openSubmitModal('poem')\">✍️ लिखें</button>" +
          "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); border-radius:11px; padding:6px 9px;\" onclick=\"toggleTopAccountDrawer()\">" + (_kcTopAccExpanded ? "▴" : "▾") + "</button>" +
        "</div>" +
      "</div>" + drawerHtml;
    window.kcSetHtmlIfChanged(bar, _topBarHtml);
    if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.emit === "function") window.KC_LIFECYCLE.emit("renderTopAccountBar:after", { loggedIn: true });
  };

  /* ---------------- 4. UPGRADE MY CORNER (REAL PORTRAIT + SYNC + 2x2 ZERO-CLIP TABS + 2-COL POEM GRID) ---------------- */
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("renderMyCorner:after", "my_corner_portrait_upgrade", function() {
      var box = document.getElementById("my-corner-body");
      if (!box || !state.currentUser || !state.currentUser.email) return;

      var em = state.currentUser.email.toLowerCase().trim();
      var pt = (typeof getPoetByEmail === "function") ? getPoetByEmail(em, state.currentUser.displayName) : null;
      var adm = (typeof getAdminByEmail === "function") ? getAdminByEmail(em, (pt && pt.name) || state.currentUser.displayName) : null;
      var bestPhoto = (typeof window.kcResolveBestMemberPhoto === "function") ? window.kcResolveBestMemberPhoto(pt, adm, em) : "";

      // 1. Force real portrait photo into .corner-hero .avatar-lg!
      var avEl = box.querySelector(".corner-hero .avatar-lg");
      if (avEl && bestPhoto) {
        avEl.innerHTML = "<img src=\"" + bestPhoto + "\" alt=\"कवि चित्र\" />";
      }

      // 2. [v147 CLEAN X-STYLE PROFILE ACTION]: Quiet portrait edit button (photo sync happens silently in background!)
      var hero = box.querySelector(".corner-hero");
      if (hero && !hero.querySelector(".kc-photo-sync-strip")) {
        hero.insertAdjacentHTML("beforeend",
          "<div class=\"kc-photo-sync-strip\" style=\"justify-content:flex-end;\">" +
            "<button type=\"button\" class=\"spot-mini-btn\" onclick=\"openSubmitModal('poet')\">" + (bestPhoto ? "🖼️ प्रोफ़ाइल चित्र बदलें" : "📷 प्रोफ़ाइल चित्र जोड़ें") + "</button>" +
          "</div>");
      }

      // 3. Replace the clipped horizontal `.admin-tabs` bar with a crystal-clear 2x2 / 4-col grid!
      var oldTabs = box.querySelector(".admin-tabs");
      if (oldTabs) {
        var myNetPt = { id: pt ? pt.id : "", name: (pt && pt.name) || state.currentUser.displayName || "", ownerEmail: em };
        var fCnt = (typeof getFollowersForPoet === "function") ? getFollowersForPoet(myNetPt).length : 0;
        var ingCnt = (typeof getFollowingForPoet === "function") ? getFollowingForPoet(myNetPt).length : 0;
        var mCnt = (state.messages || []).filter(function(m) { return (m.senderEmail || "").toLowerCase() === em; }).length;
        var gridTabs = document.createElement("div");
        gridTabs.className = "kc-corner-tabs-grid";
        gridTabs.innerHTML =
          "<button type=\"button\" class=\"kc-corner-tab-pill " + (state.cornerSubTab === "poems" ? "active" : "") + "\" onclick=\"setCornerSubTab('poems')\">📜 मेरी रचनाएँ</button>" +
          "<button type=\"button\" class=\"kc-corner-tab-pill " + (state.cornerSubTab === "network" ? "active" : "") + "\" onclick=\"setCornerSubTab('network')\">🤝 फ़ॉलो (" + fCnt + "/" + ingCnt + ")</button>" +
          "<button type=\"button\" class=\"kc-corner-tab-pill " + (state.cornerSubTab === "bio" ? "active" : "") + "\" onclick=\"setCornerSubTab('bio')\">👤 मेरा विवरण</button>" +
          "<button type=\"button\" class=\"kc-corner-tab-pill " + (state.cornerSubTab === "messages" ? "active" : "") + "\" onclick=\"setCornerSubTab('messages')\">✉️ संवाद (" + mCnt + ")</button>";
        oldTabs.parentNode.replaceChild(gridTabs, oldTabs);
      }

      // 4. Tag My Corner's published poems grid with `.kc-poems-grid` so it shows neat 2-col cinema covers!
      if (state.cornerSubTab === "poems") {
        box.querySelectorAll(".cards-grid.two-col").forEach(function(g) {
          if (g.querySelector(".kc-cine-card")) g.classList.add("kc-poems-grid");
        });
      }
    }, 10);
  }

  /* [v212 CLEAN ARCH]: Retired shadowed Section 5 Admin Directory (single canonical owner: 11-auth-ota-admin-back.js) */

  /* ---------------- 6. HOME GATEWAY EXPANDER & POET DIRECTORY REAL PHOTO GUARANTEE ---------------- */
  window.toggleGatewayExtraTiles = function() {
    var tiles = document.querySelectorAll(".kc-extra-tile");
    var btn = document.getElementById("kc-gateway-more-btn");
    if (!tiles.length) return;
    var showing = (tiles[0].style.display !== "none");
    tiles.forEach(function(el) { el.style.display = showing ? "none" : "block"; });
    if (btn) btn.textContent = showing ? "सभी 12 देखें ▾" : "संक्षिप्त करें ▴";
  };

  /* [v171 SINGLE-OWNER]: reconcileAllPoetAdminLinks runs natively inside renderPoetsDirectory & renderKavyaKoshTab */

  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)

  window.KC_UI_POLISH_V141 = true;
})();

(function() {
  "use strict";

  var READER_PREF_KEY = "kc_reader_prefs_v142";
  var kcReaderPrefs = { paper: "parchment", font: "yatra", align: "diwan" };
  try {
    var savedRp = JSON.parse(localStorage.getItem(READER_PREF_KEY) || "null");
    if (savedRp && typeof savedRp === "object") {
      kcReaderPrefs = Object.assign(kcReaderPrefs, savedRp);
    }
  } catch (e) {}

  function saveReaderPrefs() {
    try { localStorage.setItem(READER_PREF_KEY, JSON.stringify(kcReaderPrefs)); } catch (e) {}
  }

  function kcNormPoetNameSahitya(nm) {
    return (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr(nm) : String(nm || "").trim().toLowerCase();
  }
  function kcIsPoetInSahitya(poetName) {
    var k = kcNormPoetNameSahitya(poetName);
    if (!k || !Array.isArray(state.chaupalSahityaPoets)) return false;
    return state.chaupalSahityaPoets.some(function(x) { return kcNormPoetNameSahitya(x) === k; });
  }
  function kcIsPoemInSahitya(poemId) {
    if (Array.isArray(state.chaupalSahityaIds) && state.chaupalSahityaIds.indexOf(poemId) !== -1) return true;
    var pObj = (state.poems || []).find(function(x) { return x && x.id === poemId; });
    return !!(pObj && kcIsPoetInSahitya(pObj.poet));
  }

  window.toggleChaupalSahityaPoet = function(poetName) {
    if (!kcCheckAdminPerm()) {
      showToast("चौपाल साहित्य में कवि चुनने या हटाने का अधिकार केवल एडमिन को है 🔒");
      return;
    }
    var nm = String(poetName || "").trim();
    if (!nm) return;
    if (!Array.isArray(state.chaupalSahityaPoets)) state.chaupalSahityaPoets = [];
    var k = kcNormPoetNameSahitya(nm);
    var idx = state.chaupalSahityaPoets.findIndex(function(x) { return kcNormPoetNameSahitya(x) === k; });
    if (idx !== -1) {
      state.chaupalSahityaPoets.splice(idx, 1);
      showToast("कवि ‘" + nm + "’ चौपाल साहित्य से हटाए गए");
    } else {
      state.chaupalSahityaPoets.unshift(nm);
      showToast("✦ कवि ‘" + nm + "’ चौपाल साहित्य में चयनित — अब इनकी हर रचना स्वतः दिखेगी ✓");
    }
    state.settings.chaupalSahityaPoets = state.chaupalSahityaPoets.slice();
    saveLocalCache();
    cloudSaveDoc("settings", "settings", { chaupalSahityaPoets: state.chaupalSahityaPoets });
    try { if (typeof renderSpotlight === "function") renderSpotlight(true); } catch (e) {}
    try { if (typeof renderCinematicShowcase === "function") renderCinematicShowcase(); } catch (e) {}
    try { if (typeof renderDarbarMetricsStrip === "function") renderDarbarMetricsStrip(); } catch (e) {}
    try { if (typeof renderPoemsGrid === "function") renderPoemsGrid(); } catch (e) {}
    try { if (typeof renderChaupalSahityaCorner === "function") renderChaupalSahityaCorner(); } catch (e) {}
    try { if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab(); } catch (e) {}
    try {
      var amP = document.getElementById("admin-modal");
      if (amP && amP.classList.contains("open") && typeof renderAdminStudio === "function") renderAdminStudio();
    } catch (e) {}
  };

  function kcCheckAdminPerm() {
    if (typeof isMainOrMasterAdmin === "function" && isMainOrMasterAdmin()) {
      state.adminUnlocked = true;
      return true;
    }
    return !!state.adminUnlocked;
  }

  /* ---------------- 1. ROCK-SOLID toggleChaupalSahityaPoem (WORKS EVERYWHERE & SYNCS ALL VIEWS) ---------------- */
  window.toggleChaupalSahityaPoem = function(poemId) {
    if (!kcCheckAdminPerm()) {
      showToast("चौपाल साहित्य में रचना चुनने या हटाने का अधिकार केवल एडमिन को है 🔒");
      return;
    }
    if (!Array.isArray(state.chaupalSahityaIds)) state.chaupalSahityaIds = [];
    var idx = state.chaupalSahityaIds.indexOf(poemId);
    var pObj = (state.poems || []).find(function(x) { return x.id === poemId; });
    var pTitle = pObj ? ("“" + pObj.title + "” ") : "रचना ";
    if (idx !== -1) {
      state.chaupalSahityaIds.splice(idx, 1);
      showToast(pTitle + "‘चौपाल साहित्य’ से हटाई गई");
    } else {
      state.chaupalSahityaIds.unshift(poemId);
      showToast("✦ " + pTitle + "‘चौपाल साहित्य’ में सम्मिलित की गई ✓");
    }
    state.settings.chaupalSahityaIds = state.chaupalSahityaIds.slice();
    saveLocalCache();
    cloudSaveDoc("settings", "settings", { chaupalSahityaIds: state.chaupalSahityaIds });

    // Instantly refresh ALL relevant surfaces across the entire app!
    try { if (typeof renderSpotlight === "function") renderSpotlight(true); } catch (e) {}
    try { if (typeof renderCinematicShowcase === "function") renderCinematicShowcase(); } catch (e) {}
    try { if (typeof renderPoemsGrid === "function") renderPoemsGrid(); } catch (e) {}
    try { if (typeof renderKavyaKoshTab === "function") renderKavyaKoshTab(); } catch (e) {}
    try { if (typeof renderChaupalSahityaCorner === "function") renderChaupalSahityaCorner(); } catch (e) {}
    try { if (typeof renderFavorites === "function") renderFavorites(); } catch (e) {}
    try { if (state.activeTab === "corner" && typeof renderMyCorner === "function") renderMyCorner(); } catch (e) {}
    try { if (state.activeTab === "poets" && state.activePoetName && typeof openPoetProfile === "function") openPoetProfile(state.activePoetName); } catch (e) {}
    try {
      var am = document.getElementById("admin-modal");
      if (am && am.classList.contains("open") && typeof renderAdminStudio === "function") renderAdminStudio();
    } catch (e) {}
    try {
      var rm = document.getElementById("reader-modal");
      if (rm && rm.classList.contains("open") && state.currentReaderPoemId === poemId) {
        kcRefreshReaderAdminStrip(poemId);
      }
    } catch (e) {}
  };

  /* ---------------- 2. RESTORE ‘+ चौपाल साहित्य / ✓ चयनित’ BUTTON ON EVERY POEM CARD FOR ADMINS ---------------- */
  window.buildPoemMasterActionsHTML = function(poemId) {
    if (!kcCheckAdminPerm()) return "";
    var inSahitya = kcIsPoemInSahitya(poemId);
    return "<span class=\"kc-master-quick-bar\" onclick=\"event.stopPropagation()\">" +
      "<button type=\"button\" class=\"kc-master-chip " + (inSahitya ? "sahitya-on" : "sahitya-add") + "\" title=\"" + (inSahitya ? "चौपाल साहित्य से हटाएँ" : "चौपाल साहित्य में सम्मिलित करें") + "\" onclick=\"event.stopPropagation(); toggleChaupalSahityaPoem(dec('" + arg(poemId) + "'))\">" +
        (inSahitya ? "✦ चौपाल साहित्य ✓" : "📖 + चौपाल साहित्य") +
      "</button>" +
      "<button type=\"button\" class=\"kc-master-chip\" title=\"रचना संपादित करें\" onclick=\"event.stopPropagation(); openAdminStudio(); state.adminUnlocked=true; editPoem(dec('" + arg(poemId) + "'))\">✏️</button>" +
      "<button type=\"button\" class=\"kc-master-chip del\" title=\"रचना हटाएँ\" onclick=\"event.stopPropagation(); deletePoem(dec('" + arg(poemId) + "'))\">🗑️</button>" +
    "</span>";
  };

  /* ---------------- 3. ENHANCED CINEMATIC POEM CARD WITH LITERARY TEASER + ADMIN CURATION BAR ---------------- */
  window._kcCardEagerSeq = 0;
  window.poemCardHTML = function(p) {
    var _isEagerCard = (++window._kcCardEagerSeq <= 6);
    var liked = (state.favorites || []).indexOf(p.id) !== -1;
    var cCnt = (typeof kcFastCommentCount === "function") ? kcFastCommentCount(p.id) : (state.comments || []).filter(function(c) { return c.poemId === p.id; }).length;
    var dCnt = (typeof getTotalDaad === "function") ? getTotalDaad(p) : 0;
    var vHiddenP = (typeof isViewsHiddenForPoetName === "function") ? isViewsHiddenForPoetName(p.poet) : false;
    var vCntP = (typeof kcGetEffectivePoemViews === "function") ? kcGetEffectivePoemViews(p) : Number(p.views || 0);
    var cov = (typeof window.kcGetCardCoverUrlForPoem === "function") ? window.kcGetCardCoverUrlForPoem(p) : kcOptCardCoverUrl(kcGetOrCreatePoemCover(p, false, true));
    var dna = (typeof kcExtractPoemVisualDNA === "function") ? kcExtractPoemVisualDNA(p) : { scene: { icon: "🪔", label: "काव्य" }, mood: p.mood || "" };
    var masterBar = window.buildPoemMasterActionsHTML(p.id);
    var inSahitya = kcIsPoemInSahitya(p.id);
    var fmtTitle = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title;
    var rawTeaser = String(p.content || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean).slice(0, 2).join("\n");
    var teaserLines = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(rawTeaser, p.language) : rawTeaser;

    return "<article class=\"kc-cine-card\" data-kc-imp-type=\"poem\" data-kc-imp-id=\"" + esc(p.id) + "\" onclick=\"openReader(dec('" + arg(p.id) + "'))\">" +
      "<div class=\"kc-poster-frame\">" +
        "<div class=\"kc-poster-top-row\">" +
          "<span class=\"kc-poster-genre-pill\">" + (inSahitya ? "✦ " : "") + esc(p.genre || "कविता") + "</span>" +
          "<div style=\"display:flex; align-items:center; gap:4px;\">" +
            "<span class=\"kc-poster-star-pill\">" + esc(typeof kcComputePoemStarBadge === "function" ? kcComputePoemStarBadge(p) : ("★ " + dCnt)) + "</span>" +
            "<button type=\"button\" class=\"kc-poster-fav-btn " + (liked ? "liked" : "") + "\" onclick=\"event.stopPropagation(); toggleFavorite(dec('" + arg(p.id) + "'))\">" + (liked ? "♥" : "♡") + "</button>" +
          "</div>" +
        "</div>" +
        "<img " + ((typeof cov === "string" && cov.indexOf("http") === 0) ? ((typeof window.kcGetInstantBlobCoverIfReady === "function" && window.kcGetInstantBlobCoverIfReady(cov)) ? ("src=\"" + window.kcGetInstantBlobCoverIfReady(cov) + "\" data-kc-orig-src=\"" + esc(cov) + "\"") : ("src=\"" + KC_TRANSPARENT_PX + "\" data-kc-src=\"" + esc(cov) + "\"")) : ("src=\"" + cov + "\"")) + " alt=\"" + esc(p.title) + "\" decoding=\"async\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'" + esc(p.id) + "')\" style=\"width:100%;height:100%;object-fit:cover;display:block;\" />" +
        "<div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,4,8,0.22) 0%,rgba(14,4,8,0.04) 45%,rgba(14,4,8,0.82) 100%);pointer-events:none;\"></div>" +
        "<div style=\"position:absolute;left:8px;right:8px;bottom:34px;text-align:center;pointer-events:none;z-index:2;\">" +
          "<div style=\"font-family:'Yatra One',serif;font-size:15px;line-height:1.25;color:#FFFDF7;text-shadow:0 2px 8px rgba(0,0,0,0.92);\">" + esc(fmtTitle) + "</div>" +
        "</div>" +
        "<div class=\"kc-poster-bottom-pill\">" + ((p.hasRecitation || p.recitationUrl) ? "🎧 स्वर-पाठ • " : "") + dna.scene.icon + " " + esc(dna.scene.label) + "</div>" +
      "</div>" +
      "<div class=\"kc-cine-card-body\">" +
        "<h3 class=\"kc-cine-card-title\">" + esc(fmtTitle) + "</h3>" +
        "<div class=\"kc-cine-card-poet\" onclick=\"event.stopPropagation(); openPoetProfile(dec('" + arg(p.poet) + "'))\">✒️ " + esc(p.poet) + "</div>" +
        (teaserLines ? ("<p class=\"kc-card-excerpt-teaser\">" + esc(teaserLines) + "</p>") : "") +
        (masterBar ? ("<div style=\"margin-bottom:6px;\">" + masterBar + "</div>") : "") +
        "<div class=\"kc-cine-card-stats\">" +
          "<span>" + (!vHiddenP ? ("<span data-kc-views-pid=\"" + esc(p.id) + "\">👁️ " + kcFormatViewsCompact(vCntP) + "</span>") : "📖 पढ़ें") + (dCnt > 0 ? (" • 👏 " + dCnt) : "") + "</span>" +
          "<span>💬 " + cCnt + "</span>" +
        "</div>" +
      "</div>" +
    "</article>";
  };

  /* ---------------- 4. UPGRADE CHAUPAL SAHITYA CORNER (AUTO-ADMIN + SEARCHABLE PICKER + CINEMATIC GRID) ---------------- */
  var _kcSahityaPickerSearch = "";
  window.onSahityaPickerSearch = function(val) {
    _kcSahityaPickerSearch = String(val || "");
    window.renderChaupalSahityaCorner();
    var inp = document.getElementById("kc-sahitya-picker-q");
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
    }
  };

  var _kcSahityaActivePoet = "";
  var _kcSahityaActiveGenre = "सभी";
  var _kcSahityaPoemSearch = "";
  var _kcSahityaModalSearch = "";

  window.kcSelectSahityaPoetFilter = function(poetName) {
    var nm = String(poetName || "").trim();
    _kcSahityaActivePoet = (_kcSahityaActivePoet && kcNormPoetNameSahitya(_kcSahityaActivePoet) === kcNormPoetNameSahitya(nm)) ? "" : nm;
    window.renderChaupalSahityaCorner();
  };

  window.kcSelectSahityaGenreFilter = function(genre) {
    _kcSahityaActiveGenre = String(genre || "सभी");
    window.renderChaupalSahityaCorner();
  };

  function kcGetFilteredChaupalSahityaPoems() {
    var selectedPoets = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
    var _blk = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var curated = (typeof getChaupalSahityaPoems === "function" ? getChaupalSahityaPoems() : [])
      .filter(function(p) { return !!p && (!_blk.length || _blk.indexOf(String(p.poet || "").trim()) === -1); });
    if (!selectedPoets.length && !(Array.isArray(state.chaupalSahityaIds) && state.chaupalSahityaIds.length)) {
      curated = [];
    }
    var pfKey = _kcSahityaActivePoet ? kcNormPoetNameSahitya(_kcSahityaActivePoet) : "";
    var gf = _kcSahityaActiveGenre || "सभी";
    var q = String(_kcSahityaPoemSearch || "").trim();
    return curated.filter(function(p) {
      if (pfKey) {
        var pn = kcNormPoetNameSahitya(p.poet);
        if (!(pn === pfKey || pn.indexOf(pfKey + " ") === 0 || pfKey.indexOf(pn + " ") === 0)) return false;
      }
      if (gf !== "सभी" && String(p.genre || "").trim() !== gf) return false;
      if (q) {
        var hay = (p.title || "") + " " + (p.poet || "") + " " + (p.genre || "") + " " + (p.mood || "") + " " + (p.content || "");
        var hit = (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
        if (!hit) return false;
      }
      return true;
    });
  }

  window.kcFilterSahityaCornerInPlace = function(val) {
    _kcSahityaPoemSearch = String(val || "");
    var grid = document.getElementById("kc-sahitya-poems-grid");
    var cntLbl = document.getElementById("kc-sahitya-count-lbl");
    var filtered = kcGetFilteredChaupalSahityaPoems();
    if (cntLbl) cntLbl.textContent = filtered.length + " रचनाएँ";
    if (grid) {
      grid.innerHTML = filtered.length
        ? (function(){ window._kcCardEagerSeq = 0; return filtered.map(window.poemCardHTML).join(""); })()
        : "<div class=\"empty-box\" style=\"grid-column:1/-1;\">इस खोज से चौपाल साहित्य में कोई रचना नहीं मिली।</div>";
    }
  };

  window.kcSafeRemoveSahityaPoet = function(poetName) {
    var nm = String(poetName || "").trim();
    if (!nm) return;
    var doRemove = function() {
      if (typeof window.toggleChaupalSahityaPoet === "function") window.toggleChaupalSahityaPoet(nm);
      if (_kcSahityaActivePoet && kcNormPoetNameSahitya(_kcSahityaActivePoet) === kcNormPoetNameSahitya(nm)) {
        _kcSahityaActivePoet = "";
      }
      kcRefreshSahityaPoetModalList();
    };
    if (typeof window.kcConfirmAction === "function") {
      window.kcConfirmAction("कवि हटाएँ?", "क्या आप “" + nm + "” को चौपाल साहित्य के चयनित कवियों से हटाना चाहते हैं?", "हाँ, हटाएँ", doRemove);
    } else {
      doRemove();
    }
  };

  function kcBuildSahityaPoetPickerRows(qStr) {
    var q = String(qStr || "").trim();
    var allPoets = (typeof getAllPoetObjects === "function" ? getAllPoetObjects() : (state.poets || [])).filter(function(pt) {
      if (!pt || !pt.name) return false;
      if (typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(pt)) return false;
      if (!q) return true;
      var hay = (pt.name || "") + " " + (pt.city || "") + " " + (pt.mainGenres || "");
      return (typeof window.kcSmartHindiMatch === "function") ? window.kcSmartHindiMatch(hay, q) : (hay.toLowerCase().indexOf(q.toLowerCase()) !== -1);
    }).sort(function(a, b) {
      var aSel = kcIsPoetInSahitya(a.name) ? 1 : 0;
      var bSel = kcIsPoetInSahitya(b.name) ? 1 : 0;
      if (aSel !== bSel) return bSel - aSel;
      return String(a.name || "").trim().localeCompare(String(b.name || "").trim(), "hi");
    });
    if (!allPoets.length) return "<div class=\"empty-box\" style=\"padding:16px;\">इस खोज से कोई कवि नहीं मिला।</div>";
    return allPoets.map(function(pt) {
      var isPicked = kcIsPoetInSahitya(pt.name);
      var cnt = (typeof window.kcGetPoemsForAuthor === "function") ? window.kcGetPoemsForAuthor(pt, null).length : 0;
      var ph = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(pt, null, pt.ownerEmail || "") : (pt.photo || "");
      var avHtml = ph
        ? "<img src=\"" + esc(ph) + "\" alt=\"\" style=\"width:100%;height:100%;object-fit:cover;\" />"
        : esc(typeof initials === "function" ? initials(pt.name) : String(pt.name || "क").slice(0, 2));
      return "<div class=\"admin-list-item\" style=\"padding:9px 10px;\">" +
        "<div class=\"admin-item-info\" style=\"display:flex;align-items:center;gap:10px;\">" +
          "<div style=\"width:38px;height:38px;border-radius:50%;overflow:hidden;border:1.5px solid var(--gold);background:linear-gradient(135deg,#7B1620,#C6922C);color:#FFF7E6;display:grid;place-items:center;font-weight:800;font-size:12px;flex-shrink:0;\">" + avHtml + "</div>" +
          "<div style=\"min-width:0;\">" +
            "<div class=\"admin-item-title\">" + esc(pt.name) + (isPicked ? " <span class=\"mini-badge\" style=\"background:#15803D;color:#fff;\">✦ चयनित</span>" : "") + "</div>" +
            "<div class=\"admin-item-sub\">📍 " + esc(pt.city || "भारत") + " • 📜 " + cnt + " रचनाएँ</div>" +
          "</div>" +
        "</div>" +
        "<div class=\"admin-item-btns\">" +
          (isPicked
            ? "<button type=\"button\" class=\"sm-btn del\" onclick=\"kcSafeRemoveSahityaPoet(dec('" + arg(pt.name) + "'))\">✕ हटाएँ</button>"
            : "<button type=\"button\" class=\"btn-approve\" style=\"padding:6px 11px;font-size:12px;\" onclick=\"toggleChaupalSahityaPoet(dec('" + arg(pt.name) + "')); kcRefreshSahityaPoetModalList();\">+ चुनें</button>") +
        "</div>" +
      "</div>";
    }).join("");
  }

  window.kcRefreshSahityaPoetModalList = function() {
    var listEl = document.getElementById("kc-sahitya-modal-list");
    if (listEl) listEl.innerHTML = kcBuildSahityaPoetPickerRows(_kcSahityaModalSearch);
    var cntEl = document.getElementById("kc-sahitya-modal-sel-cnt");
    if (cntEl) cntEl.textContent = (Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets.length : 0) + " कवि चयनित";
  };

  window.kcFilterSahityaModalInPlace = function(val) {
    _kcSahityaModalSearch = String(val || "");
    window.kcRefreshSahityaPoetModalList();
  };

  window.kcCloseSahityaPoetModal = function(fromPop) {
    var ex = document.getElementById("kc-sahitya-poet-modal");
    if (ex) {
      ex.remove();
      if (!fromPop && typeof syncBackAfterUiClose === "function") { try { syncBackAfterUiClose(); } catch (eB) {} }
    }
  };

  window.kcOpenSahityaPoetModal = function() {
    if (!kcCheckAdminPerm()) {
      if (typeof openAdminStudio === "function") openAdminStudio();
      return;
    }
    window.kcCloseSahityaPoetModal(true);
    if (typeof pushAppView === "function") { try { pushAppView("sahitya-poet-modal"); } catch (eP) {} }
    _kcSahityaModalSearch = "";
    var selCount = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets.length : 0;
    var ov = document.createElement("div");
    ov.id = "kc-sahitya-poet-modal";
    ov.className = "modal-overlay open";
    ov.style.zIndex = "10085";
    ov.onclick = function(ev) { if (ev.target === ov) window.kcCloseSahityaPoetModal(); };
    ov.innerHTML =
      "<div class=\"modal-box\" style=\"max-width:560px; max-height:86dvh; display:flex; flex-direction:column;\">" +
        "<div class=\"modal-head\" style=\"flex:0 0 auto;\">" +
          "<div><h3 class=\"font-royal\" style=\"margin:0; font-size:20px; color:#FEF08A;\">👑 चौपाल साहित्य — कवि प्रबंधन</h3>" +
          "<div id=\"kc-sahitya-modal-sel-cnt\" style=\"font-size:11.5px; color:#FDE68A;\">" + selCount + " कवि चयनित • चयनित कवि की हर नई रचना स्वतः जुड़ेगी</div></div>" +
          "<button type=\"button\" class=\"close-btn\" onclick=\"kcCloseSahityaPoetModal()\">✕</button>" +
        "</div>" +
        "<div style=\"padding:10px 14px 6px; flex:0 0 auto; border-bottom:1px solid var(--border);\">" +
          "<div class=\"search-box\" style=\"margin:0;\"><span class=\"search-icon\">🔍</span><input type=\"search\" placeholder=\"कवि का नाम या शहर खोजें...\" oninput=\"kcFilterSahityaModalInPlace(this.value)\" /></div>" +
        "</div>" +
        "<div id=\"kc-sahitya-modal-list\" style=\"flex:1 1 auto; overflow-y:auto; padding:10px 14px;\">" + kcBuildSahityaPoetPickerRows("") + "</div>" +
      "</div>";
    document.body.appendChild(ov);
  };

  window.renderChaupalSahityaCorner = function() {
    var box = document.getElementById("chaupal-sahitya-body");
    if (!box) return;
    var selectedPoets = Array.isArray(state.chaupalSahityaPoets) ? state.chaupalSahityaPoets : [];
    var _blk08C = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var allCurated = (typeof getChaupalSahityaPoems === "function" ? getChaupalSahityaPoems() : [])
      .filter(function(p) { return !!p && (!_blk08C.length || _blk08C.indexOf(String(p.poet || "").trim()) === -1); });
    if (!selectedPoets.length && !(Array.isArray(state.chaupalSahityaIds) && state.chaupalSahityaIds.length)) {
      allCurated = [];
    }
    var isAdm = kcCheckAdminPerm();
    var allPoetObjs = (typeof getAllPoetObjects === "function") ? getAllPoetObjects() : (state.poets || []);

    // Build sleek horizontal circular Poet Avatar Strip (All + Selected Poets -> 1-tap instant filter!)
    var poetItemsHtml =
      "<button type=\"button\" class=\"kc-sahitya-av-item " + (!_kcSahityaActivePoet ? "active" : "") + "\" onclick=\"kcSelectSahityaPoetFilter('')\">" +
        "<span class=\"kc-sahitya-av-ring\"><span class=\"kc-sahitya-av-core\">🪔</span></span>" +
        "<span class=\"kc-sahitya-av-name\">सभी (" + allCurated.length + ")</span>" +
      "</button>" +
      selectedPoets.map(function(nm) {
        var nk = kcNormPoetNameSahitya(nm);
        var ptObj = allPoetObjs.find(function(x) { return x && kcNormPoetNameSahitya(x.name) === nk; }) || { name: nm };
        var ph = (typeof kcResolveBestMemberPhoto === "function") ? kcResolveBestMemberPhoto(ptObj, null, ptObj.ownerEmail || "") : (ptObj.photo || "");
        var isAct = !!(_kcSahityaActivePoet && kcNormPoetNameSahitya(_kcSahityaActivePoet) === nk);
        var shortNm = String(nm || "").trim().split(/\s+/).slice(0, 2).join(" ");
        var coreHtml = ph
          ? "<img src=\"" + esc(ph) + "\" alt=\"" + esc(nm) + "\" referrerpolicy=\"no-referrer\" />"
          : "<span class=\"kc-sahitya-av-init\">" + esc(typeof initials === "function" ? initials(nm) : String(nm).slice(0, 2)) + "</span>";
        return "<button type=\"button\" class=\"kc-sahitya-av-item " + (isAct ? "active" : "") + "\" onclick=\"kcSelectSahityaPoetFilter(dec('" + arg(nm) + "'))\">" +
          "<span class=\"kc-sahitya-av-ring\">" + coreHtml + "</span>" +
          "<span class=\"kc-sahitya-av-name\">" + esc(shortNm) + "</span>" +
        "</button>";
      }).join("");

    // Extract available genres dynamically for clean pill filtering
    var genreCounts = {};
    allCurated.forEach(function(p) { var g = String(p.genre || "कविता").trim(); genreCounts[g] = (genreCounts[g] || 0) + 1; });
    var genres = ["सभी"].concat(Object.keys(genreCounts).sort(function(a, b) { return genreCounts[b] - genreCounts[a]; }).slice(0, 10));
    var genrePillsHtml = genres.length > 2
      ? ("<div class=\"kc-sahitya-genre-strip\">" + genres.map(function(g) {
          var act = (_kcSahityaActiveGenre === g);
          return "<button type=\"button\" class=\"kc-sahitya-gpill " + (act ? "active" : "") + "\" onclick=\"kcSelectSahityaGenreFilter(dec('" + arg(g) + "'))\">" + esc(g) + (g !== "सभी" ? (" (" + genreCounts[g] + ")") : "") + "</button>";
        }).join("") + "</div>")
      : "";

    var filtered = kcGetFilteredChaupalSahityaPoems();

    // 1. Compact Editorial Bar (Takes ~64px instead of 80% screen!)
    var headerHtml =
      "<div class=\"kc-sahitya-topbar\">" +
        "<button type=\"button\" class=\"kc-sahitya-back-btn\" onclick=\"switchTab('poems')\" title=\"मुख्य मंच\">←</button>" +
        "<div style=\"flex:1; min-width:0;\">" +
          "<div class=\"font-royal\" style=\"font-size:21px; color:#FEF08A; line-height:1.15;\">📖 चौपाल साहित्य</div>" +
          "<div style=\"font-size:11.5px; color:rgba(255,248,234,0.86); margin-top:2px;\">संपादकीय चयन • " + selectedPoets.length + " कवि • " + allCurated.length + " रचनाएँ</div>" +
        "</div>" +
        (isAdm
          ? "<button type=\"button\" class=\"kc-sahitya-manage-btn\" onclick=\"kcOpenSahityaPoetModal()\">⚙️ कवि चुनें</button>"
          : "") +
      "</div>";

    // 2. Horizontal Circular Poet Avatar Strip + Optional Active Poet Profile Pill
    var poetStripHtml =
      "<div class=\"kc-sahitya-av-bar\" aria-label=\"चयनित कवि\">" + poetItemsHtml + "</div>" +
      (_kcSahityaActivePoet
        ? ("<div class=\"kc-sahitya-active-poet-bar\">" +
            "<span>✒️ <strong>" + esc(_kcSahityaActivePoet) + "</strong> की चयनित रचनाएँ (" + filtered.length + ")</span>" +
            "<div style=\"display:flex; gap:6px;\">" +
              "<button type=\"button\" class=\"sm-btn\" onclick=\"openPoetProfile(dec('" + arg(_kcSahityaActivePoet) + "'))\">प्रोफ़ाइल →</button>" +
              "<button type=\"button\" class=\"sm-btn\" onclick=\"kcSelectSahityaPoetFilter('')\">✕ सभी</button>" +
            "</div>" +
          "</div>")
        : "");

    // 3. In-Corner Zero-Focus-Loss Search + Genre Pills + Immediate Poems Grid!
    var controlsAndGridHtml =
      "<div class=\"search-box kc-native-search-bar\" style=\"margin:6px 0 8px;\">" +
        "<span class=\"search-icon\">🔍</span>" +
        "<input type=\"search\" value=\"" + esc(_kcSahityaPoemSearch) + "\" placeholder=\"चौपाल साहित्य में कविता या भाव खोजें…\" oninput=\"kcFilterSahityaCornerInPlace(this.value)\" />" +
      "</div>" +
      genrePillsHtml +
      "<div class=\"section-head\" style=\"margin:8px 0 8px;\">" +
        "<h3 class=\"section-title\" style=\"font-size:16px;\">✦ चयनित साहित्यिक कृतियाँ</h3>" +
        "<span class=\"section-hint\" id=\"kc-sahitya-count-lbl\">" + filtered.length + " रचनाएँ</span>" +
      "</div>" +
      "<div id=\"kc-sahitya-poems-grid\" class=\"cards-grid two-col kc-poems-grid\">" +
        (filtered.length
          ? (function(){ window._kcCardEagerSeq = 0; return filtered.map(window.poemCardHTML).join(""); })()
          : ("<div class=\"empty-box\" style=\"grid-column:1/-1;\">" +
              (allCurated.length
                ? "इस फ़िल्टर से कोई रचना नहीं मिली।"
                : ("अभी चौपाल साहित्य में कोई कवि चयनित नहीं है।" + (isAdm ? "<div style=\"margin-top:10px;\"><button type=\"button\" class=\"action-btn primary\" onclick=\"kcOpenSahityaPoetModal()\">👑 कवि चुनें</button></div>" : ""))) +
            "</div>")) +
      "</div>";

    box.innerHTML = headerHtml + poetStripHtml + controlsAndGridHtml;
    if (typeof window.kcObserveLazyCovers === "function") window.kcObserveLazyCovers(document);
  };

  /* ---------------- 5. WORLD-CLASS HINDI LITERARY TYPESETTING ENGINE FOR PUBLISHED POEMS ---------------- */
  function kcNormalizeHindiLinePunct(line) {
    return String(line || "")
      .replace(/\s+([।,?!;:])/g, "$1")
      .replace(/\|{2}/g, "।।")
      .replace(/\|/g, "।")
      .replace(/\.{2,}/g, "…")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function kcEstimateReadingMinutes(content) {
    var words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 110));
  }

  function kcIsProseGenre(genre, content) {
    if (/गद्यकाव्य|गद्य\s*काव्य|गद्यगीत|गद्य\s*गीत|कहानी|लघुकथा|लेख|निबंध|निबन्ध|संस्मरण|यात्रा|जीवनी|समीक्षा|व्यंग्य|एकांकी|नाटक/.test(String(genre || ""))) return true;
    var lines = String(content || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) return false;
    var avgLen = lines.reduce(function(s, l) { return s + l.length; }, 0) / lines.length;
    return avgLen > 125;
  }

  function kcWrapWordsForTapHTML(lineText) {
    var tokens = String(lineText || "").trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return "";
    return tokens.map(function(wordTok) {
      var inner = wordTok.split(/([\u0900-\u0963\u0970-\u097F\u0600-\u06FFa-zA-Z]+(?:['’\u093C][\u0900-\u0963\u0970-\u097F\u0600-\u06FFa-zA-Z]+)*)/g).map(function(tok, idx) {
        if (idx % 2 === 1 && tok.length >= 2) {
          return "<span class=\"kc-tap-w\">" + esc(tok) + "</span>";
        }
        return esc(tok);
      }).join("");
      return "<span class=\"kc-w-tok\">" + inner + "</span>";
    }).join(" ");
  }

  function kcBuildBalancedStanzaInnerHTML(stLines, groupKey) {
    var inner = stLines.map(function(ln) {
      return "<span class=\"kc-verse-line\">" + kcWrapWordsForTapHTML(ln) + "</span>";
    }).join("");
    return "<div class=\"kc-balanced-stanza-inner\" data-kc-stgrp=\"" + esc(groupKey || "std") + "\">" + inner + "</div>";
  }


  // [v234 SCHOLARLY GHAZAL MAQTA DETECTOR]: Classical Arooz rule — the final sher of a ghazal is a "मक़्ता"
  // ONLY if the poet's takhallus (pen name) or distinctive name appears as a standalone word in that final sher!
  var KC_MAQTA_HONORIFICS = { "डॉ":1,"डा":1,"प्रो":1,"पं":1,"पंडित":1,"श्री":1,"श्रीमती":1,"सुश्री":1,"आचार्य":1,"कवि":1,"कवयित्री":1,"स्व":1,"मिर्जा":1,"अल्लामा":1,"हजरत":1,"उस्ताद":1,"शायर":1,"जनाब":1,"मोहतरमा":1 };
  var KC_MAQTA_SURNAMES = { "जी":1,"साहब":1,"कुमार":1,"कुमारी":1,"सिंह":1,"देवी":1,"शर्मा":1,"वर्मा":1,"मिश्र":1,"मिश्रा":1,"त्रिपाठी":1,"द्विवेदी":1,"शुक्ल":1,"शुक्ला":1,"पाण्डेय":1,"पांडेय":1,"पांडे":1,"तिवारी":1,"श्रीवास्तव":1,"गुप्त":1,"गुप्ता":1,"अग्रवाल":1,"जैन":1,"यादव":1,"चौहान":1,"रावत":1,"राठौड":1,"ठाकुर":1,"जोशी":1,"पंत":1,"अवस्थी":1,"बाजपेयी":1,"दीक्षित":1,"दुबे":1,"दूबे":1,"चौबे":1,"गर्ग":1,"सक्सेना":1,"सिन्हा":1,"रस्तोगी":1,"पाठक":1,"निगम":1,"खान":1,"खा":1,"खां":1,"अली":1,"अहमद":1,"हुसैन":1,"बेग":1,"कौशिक":1,"वशिष्ठ":1,"पाण्डे":1,"शास्त्री":1,"अस्थाना":1,"काव्य":1,"चौपाल":1,"अज्ञात":1 };
  var KC_MAQTA_COMMON_NOUNS = { "आशा":1,"प्रेम":1,"मधु":1,"संतोष":1,"सुमन":1,"किरण":1,"ज्योति":1,"प्रकाश":1,"आनंद":1,"आनन्द":1,"सुंदर":1,"सुन्दर":1,"सागर":1,"पवन":1,"गगन":1,"कमल":1,"दीपक":1,"सूरज":1,"चांद":1,"चाँद":1,"तारा":1,"फूल":1,"रचना":1,"कविता":1,"गीता":1,"सपना":1,"भावना":1,"सरिता":1,"रेखा":1,"सीमा":1,"दिशा":1,"पूजा":1,"स्वाति":1,"मीना":1,"आरती":1,"मंजू":1,"कीर्ति":1,"काव्या":1,"संगीत":1,"संगीता":1 };

  function kcNormMaqtaWord(w) {
    var s = String(w || "");
    try { if (s.normalize) s = s.normalize("NFC"); } catch (e) {}
    return s
      .replace(/[़​‌‍﻿]/g, "")
      .replace(/[ङञणनम]्(?=[क-ह])/g, "ं")
      .replace(/ँ/g, "ं")
      .replace(/[०-९0-9.,।॥?!;:'"‘’“”\-–—()\[\]…✦❖*]+/g, "")
      .trim()
      .toLowerCase();
  }

  window.kcIsGhazalMaqtaSher = function(stanzaLines, poemOrPoetName) {
    if (!Array.isArray(stanzaLines) || !stanzaLines.length) return false;
    var poetName = (poemOrPoetName && typeof poemOrPoetName === "object") ? String(poemOrPoetName.poet || "").trim() : String(poemOrPoetName || "").trim();
    if (!poetName) return false;
    var text = stanzaLines.join(" ");
    var explicitT = [];
    var distinctiveN = [];
    var mQ;
    var rxQ = /['‘"“\(]([^'’"”\)]{2,24})['’"”\)]/g;
    while ((mQ = rxQ.exec(poetName)) !== null) {
      String(mQ[1] || "").split(/\s+/).forEach(function(w) {
        var nw = kcNormMaqtaWord(w);
        if (nw.length >= 2 && !KC_MAQTA_HONORIFICS[nw] && !KC_MAQTA_SURNAMES[nw] && explicitT.indexOf(nw) === -1) explicitT.push(nw);
      });
    }
    var cleanedName = poetName.replace(/['‘"“\(][^'’"”\)]*['’"”\)]/g, " ");
    cleanedName.split(/[\s,/|]+/).forEach(function(w) {
      var nw = kcNormMaqtaWord(w);
      if (nw.length >= 3 && !KC_MAQTA_HONORIFICS[nw] && !KC_MAQTA_SURNAMES[nw] && !KC_MAQTA_COMMON_NOUNS[nw] && explicitT.indexOf(nw) === -1 && distinctiveN.indexOf(nw) === -1) {
        distinctiveN.push(nw);
      }
    });
    if (!explicitT.length && !distinctiveN.length) return false;
    var wordMap = {};
    text.split(/[\s,।॥?!.;:\-–—()\[\]…✦❖*]+/).forEach(function(tok) {
      var nw = kcNormMaqtaWord(tok);
      if (nw) wordMap[nw] = true;
    });
    for (var i = 0; i < explicitT.length; i++) { if (wordMap[explicitT[i]]) return true; }
    for (var j = 0; j < distinctiveN.length; j++) { if (wordMap[distinctiveN[j]]) return true; }
    // Also honor an explicitly quoted pen/first name inside the sher itself (e.g. ‘आशा’ ने कहा)
    var poetAllWords = {};
    poetName.split(/[\s,/|]+/).forEach(function(pw) { var npw = kcNormMaqtaWord(pw); if (npw.length >= 2 && !KC_MAQTA_HONORIFICS[npw] && !KC_MAQTA_SURNAMES[npw]) poetAllWords[npw] = true; });
    var rxSherQ = /['‘"“]([^'’"”]{2,24})['’"”]/g;
    var mSq;
    while ((mSq = rxSherQ.exec(text)) !== null) {
      var nsq = kcNormMaqtaWord(mSq[1]);
      if (nsq && poetAllWords[nsq]) return true;
    }
    return false;
  };

  function kcFormatPoemTypographyHTML(poem) {
    var _raw0 = String((poem && poem.content) || "").replace(/\r\n/g, "\n").trim();
    var raw = (typeof window.kcFormatPoemDisplayText === "function") ? window.kcFormatPoemDisplayText(_raw0, poem && poem.language) : _raw0;
    var genre = String((poem && poem.genre) || "कविता").trim();
    if (!raw) return "<div class=\"kc-stanza-block\">—</div>";

    var isProse = kcIsProseGenre(genre, raw);
    var isGhazal = /ग़ज़ल|गजल|शायरी/.test(genre);
    var isGeet = /गीत|नवगीत/.test(genre);
    var isCoupletClass = /दोहा|सोरठा|चौपाई|कुण्डलिया|कुंडलिया|छंद|सवैया|मुक्तक/.test(genre);

    if (isProse) {
      var paras = raw.split(/\n+/).map(kcNormalizeHindiLinePunct).filter(Boolean);
      return paras.map(function(pa) {
        return "<p class=\"kc-prose-para\">" + kcWrapWordsForTapHTML(pa) + "</p>";
      }).join("");
    }

    var rawStanzas = raw.split(/\n\s*\n/).map(function(blk) {
      return blk.split("\n").map(kcNormalizeHindiLinePunct).filter(Boolean);
    }).filter(function(arr) { return arr.length > 0; });

    if (rawStanzas.length === 1) {
      var allL = rawStanzas[0];
      if ((isGhazal || /दोहा|सोरठा/.test(genre)) && allL.length >= 4 && allL.length % 2 === 0) {
        rawStanzas = [];
        for (var i = 0; i < allL.length; i += 2) rawStanzas.push(allL.slice(i, i + 2));
      } else if (/मुक्तक/.test(genre) && allL.length >= 8 && allL.length % 4 === 0) {
        rawStanzas = [];
        for (var k = 0; k < allL.length; k += 4) rawStanzas.push(allL.slice(k, k + 4));
      }
    }

    var sepHtml = "<div class=\"kc-stanza-sep\">✦ &nbsp; ❖ &nbsp; ✦</div>";

    if (isGhazal) {
      var isTrueGhazal = /ग़ज़ल|गजल/.test(genre);
      return rawStanzas.map(function(st, idx) {
        var hasManualLabel = !!(st[0] && /^\s*(?:✦|❖)?\s*(?:मतला|मत्ला|मक़्ता|मक़ता|मक्ता|मकता)\b/.test(st[0]));
        var tag = "";
        if (isTrueGhazal && !hasManualLabel) {
          if (idx === 0 && rawStanzas.length > 1 && st.length === 2) {
            tag = "<div class=\"kc-verse-num\">✦ मतला ✦</div>";
          } else if (idx === rawStanzas.length - 1 && rawStanzas.length >= 3 && st.length === 2 && window.kcIsGhazalMaqtaSher(st, poem)) {
            tag = "<div class=\"kc-verse-num\">✦ मक़्ता ✦</div>";
          }
        }
        return "<div class=\"kc-sher-block\">" + tag + kcBuildBalancedStanzaInnerHTML(st, "gh_" + idx) + "</div>";
      }).join("");
    }

    if (isCoupletClass) {
      var multi = rawStanzas.length > 1;
      return rawStanzas.map(function(st, idx) {
        var numTag = multi ? ("<div class=\"kc-verse-num\">॥ " + (idx + 1) + " ॥</div>") : "";
        return "<div class=\"kc-doha-block\">" + numTag + kcBuildBalancedStanzaInnerHTML(st, "cp_" + idx) + "</div>";
      }).join("");
    }

    if (isGeet && rawStanzas.length >= 2) {
      // Geet-Aware Grouping: Mukhda + matching Purak lines share harmonious width; Antara lines align cleanly in their own centered block!
      var mukhdaMaxChars = Math.max.apply(null, rawStanzas[0].map(function(l) { return l.length; }).concat([1]));
      return rawStanzas.map(function(st, idx) {
        var isMukhda = (idx === 0 && st.length <= 4);
        var cls = isMukhda ? "kc-mukhda-block" : "kc-stanza-block";
        var grpKey = isMukhda ? "geet_mukhda" : ("geet_antara_" + idx);
        // Check if last line of an Antara is a Purak line matching Mukhda scale
        if (!isMukhda && st.length >= 3) {
          var lastLen = st[st.length - 1].length;
          var bodyMax = Math.max.apply(null, st.slice(0, -1).map(function(l) { return l.length; }).concat([1]));
          if (Math.abs(lastLen - mukhdaMaxChars) < Math.abs(lastLen - bodyMax) && lastLen > bodyMax * 1.18) {
            return "<div class=\"" + cls + "\">" +
              kcBuildBalancedStanzaInnerHTML(st.slice(0, -1), "geet_ant_body_" + idx) +
              "<div style=\"margin-top:4px;\">" + kcBuildBalancedStanzaInnerHTML([st[st.length - 1]], "geet_mukhda") + "</div>" +
            "</div>";
          }
        }
        return "<div class=\"" + cls + "\">" + kcBuildBalancedStanzaInnerHTML(st, grpKey) + "</div>";
      }).join(sepHtml);
    }

    return rawStanzas.map(function(st, idx) {
      return "<div class=\"kc-stanza-block\">" + kcBuildBalancedStanzaInnerHTML(st, "st_" + idx) + "</div>";
    }).join(sepHtml);
  }

  function kcIsStrictDiwanGenre(genre) {
    var g = String(genre || "");
    return /ग़ज़ल|गजल|शायरी|मुक्तक|छंद|दोहा|सोरठा|चौपाई|कुण्डलिया|कुंडलिया|सवैया|कवित्त|रुबाई|बरवै|रोला|गीतिका|हरिगीतिका|मत्तगयंद/.test(g);
  }

  function kcAutoFitPoemTypography(poem) {
    var paper = document.getElementById("kc-royal-reader-paper");
    var bodyEl = document.getElementById("reader-poem-text");
    if (!paper || !bodyEl) return;
    if (poem && kcIsProseGenre(poem.genre, poem.content)) return;

    var lineEls = Array.prototype.slice.call(bodyEl.querySelectorAll(".kc-verse-line"));
    if (!lineEls.length) return;
    var blocks = Array.prototype.slice.call(bodyEl.querySelectorAll(".kc-balanced-stanza-inner"));

    // 1. Clean reset of measurements & width locks
    blocks.forEach(function(blk) { blk.style.width = ""; });
    lineEls.forEach(function(el) {
      el.style.wordSpacing = "0px";
      el.classList.remove("kc-line-short", "kc-line-wrap-ok", "kc-diwan-flush");
    });

    // 2. Measure available reading width & auto-fit longest line to 1 single line (respecting manual अ+/अ- override!)
    var availW = Math.max(220, (paper.clientWidth || 320) - 52);
    var userLocked = !!(kcReaderPrefs && kcReaderPrefs.userFontOverride);
    var desiredSize = Number((window.state && state.readerFontSize) || 19);
    var fitSize = Math.max(12, Math.min(30, desiredSize));
    bodyEl.style.fontSize = fitSize + "px";

    var getMaxLineScrollW = function() {
      var mx = 0;
      for (var i = 0; i < lineEls.length; i++) {
        var w = lineEls[i].scrollWidth || lineEls[i].getBoundingClientRect().width || 0;
        if (w > mx) mx = w;
      }
      return mx;
    };

    var curMaxW = getMaxLineScrollW();
    if (!userLocked && curMaxW > availW) {
      var ratio = (availW - 4) / curMaxW;
      fitSize = Math.max(11.5, Math.floor(fitSize * ratio * 2) / 2);
      bodyEl.style.fontSize = fitSize + "px";
      curMaxW = getMaxLineScrollW();
      while (curMaxW > availW && fitSize > 11.5) {
        fitSize = Math.max(11.5, fitSize - 0.5);
        bodyEl.style.fontSize = fitSize + "px";
        curMaxW = getMaxLineScrollW();
      }
    }

    document.querySelectorAll(".kc-qf-size-pill").forEach(function(sp) {
      sp.textContent = Math.round(fitSize) + "px";
    });

    lineEls.forEach(function(el) {
      if ((el.scrollWidth || 0) > availW + 2) {
        el.classList.add("kc-line-wrap-ok");
      }
    });

    var rawAl = kcReaderPrefs.align || "diwan";
    if (rawAl === "center" || rawAl === "left") return;

    var genre = String((poem && poem.genre) || "");
    var isStrictDiwan = kcIsStrictDiwanGenre(genre);
    var isGeet = /गीत|नवगीत/.test(genre);

    // 3. DIWAN-E-GHAZAL / MUKTAK / CHHAND PIXEL-PERFECT FLUSH LEFT-TO-RIGHT MODE
    if (rawAl === "diwan" || rawAl === "auto" || rawAl === "balanced") {
      var allWidths = lineEls.map(function(el) {
        return el.classList.contains("kc-line-wrap-ok") ? 0 : (el.scrollWidth || el.getBoundingClientRect().width || 0);
      });
      var globalMaxW = Math.min(availW, Math.max.apply(null, allWidths.concat([0])));
      if (globalMaxW <= 0) return;

      if (isStrictDiwan || (!isGeet && rawAl === "diwan")) {
        // Lock EVERY stanza to the EXACT pixel width of the poem's longest line!
        blocks.forEach(function(blk) {
          blk.style.width = Math.ceil(globalMaxW) + "px";
          var bLines = Array.prototype.slice.call(blk.querySelectorAll(".kc-verse-line"));
          bLines.forEach(function(el) {
            if (el.classList.contains("kc-line-wrap-ok")) return;
            var w = el.scrollWidth || el.getBoundingClientRect().width || 0;
            var tokCount = el.querySelectorAll(".kc-w-tok").length;
            if (tokCount >= 2 && w >= globalMaxW * 0.46) {
              el.classList.add("kc-diwan-flush");
            } else {
              el.classList.add("kc-line-short");
            }
          });
        });
        return;
      }

      // 4. SMART GEET / NAVGEET TIERED FLUSH ALIGNMENT:
      //    Mukhda + Purak lines align flush to Mukhda's longest line;
      //    Antara stanzas align flush to Antara's longest line (centered cleanly as their own tier)!
      var groupsMap = {};
      blocks.forEach(function(blk, bi) {
        var gk = blk.getAttribute("data-kc-stgrp") || (isGeet ? (bi === 0 ? "geet_mukhda" : "geet_antara") : "poem_main");
        if (!groupsMap[gk]) groupsMap[gk] = [];
        groupsMap[gk].push(blk);
      });

      Object.keys(groupsMap).forEach(function(gk) {
        var blkArr = groupsMap[gk];
        var tierLines = [];
        blkArr.forEach(function(blk) {
          tierLines = tierLines.concat(Array.prototype.slice.call(blk.querySelectorAll(".kc-verse-line:not(.kc-line-wrap-ok)")));
        });
        if (!tierLines.length) return;
        var tierWidths = tierLines.map(function(el) { return el.scrollWidth || el.getBoundingClientRect().width || 0; });
        var tierMaxW = Math.min(availW, Math.max.apply(null, tierWidths.concat([0])));
        if (tierMaxW <= 0) return;

        blkArr.forEach(function(blk) {
          blk.style.width = Math.ceil(tierMaxW) + "px";
        });

        tierLines.forEach(function(el, idx) {
          var w = tierWidths[idx];
          var tokCount = el.querySelectorAll(".kc-w-tok").length;
          if (tokCount >= 2 && w >= tierMaxW * 0.56) {
            el.classList.add("kc-diwan-flush");
          } else {
            el.classList.add("kc-line-short");
          }
        });
      });
    }
  }

  function kcApplyReaderPrefsToDOM(poem) {
    var paper = document.getElementById("kc-royal-reader-paper");
    var bodyEl = document.getElementById("reader-poem-text");
    if (paper) {
      paper.className = "kc-royal-paper paper-" + (kcReaderPrefs.paper || "parchment");
    }
    var effFont = (kcReaderPrefs.userPickedFont ? kcReaderPrefs.font : ((poem && poem.fontStyle) || kcReaderPrefs.font || "tiro"));
    if (bodyEl) {
      var isProse = poem ? kcIsProseGenre(poem.genre, poem.content) : false;
      var rawAl = kcReaderPrefs.align || "diwan";
      var effectiveAlign = (rawAl === "auto" || rawAl === "balanced") ? (isProse ? "justify" : "diwan") : rawAl;
      bodyEl.className = "kc-typeset-body font-" + effFont + " align-" + effectiveAlign;
      bodyEl.style.fontSize = (state.readerFontSize || 19) + "px";
      if (!isProse) {
        requestAnimationFrame(function() { kcAutoFitPoemTypography(poem); });
        setTimeout(function() { kcAutoFitPoemTypography(poem); }, 180);
      } else {
        document.querySelectorAll(".kc-qf-size-pill").forEach(function(sp) {
          sp.textContent = Math.round(state.readerFontSize || 19) + "px";
        });
      }
    }
    document.querySelectorAll("[data-rs-paper]").forEach(function(b) {
      b.classList.toggle("active", b.getAttribute("data-rs-paper") === kcReaderPrefs.paper);
    });
    // [v191 READER FONT BUTTON SYNC]: Match active button against real applied `effFont` (not stale kcReaderPrefs.font)!
    document.querySelectorAll("[data-rs-font]").forEach(function(b) {
      b.classList.toggle("active", b.getAttribute("data-rs-font") === effFont);
    });
    document.querySelectorAll("[data-rs-align]").forEach(function(b) {
      var aVal = b.getAttribute("data-rs-align");
      b.classList.toggle("active", aVal === (kcReaderPrefs.align === "balanced" ? "diwan" : kcReaderPrefs.align));
    });
  }

  window.adjustReaderFont = function(delta) {
    var bodyEl = document.getElementById("reader-poem-text");
    var curPx = bodyEl ? parseFloat(window.getComputedStyle(bodyEl).fontSize || state.readerFontSize || 18) : (state.readerFontSize || 18);
    if (!curPx || isNaN(curPx)) curPx = Number(state.readerFontSize || 18);
    var nextPx = Math.max(12, Math.min(30, Math.round((curPx + Number(delta || 0)) * 2) / 2));
    state.readerFontSize = nextPx;
    kcReaderPrefs.userFontOverride = true;
    var p = (state.poems || []).find(function(x) { return x.id === state.currentReaderPoemId; });
    kcApplyReaderPrefsToDOM(p);
    if (typeof showToast === "function") showToast("अक्षर आकार: " + Math.round(nextPx) + "px");
  };

  window.resetReaderFont = function() {
    state.readerFontSize = 19;
    kcReaderPrefs.userFontOverride = false;
    var p = (state.poems || []).find(function(x) { return x.id === state.currentReaderPoemId; });
    kcApplyReaderPrefsToDOM(p);
    if (typeof showToast === "function") showToast("✨ अक्षर आकार स्वतः फ़िट (ऑटो) हुआ");
  };

  window.setReaderPaperStyle = function(paperMode) {
    kcReaderPrefs.paper = paperMode;
    saveReaderPrefs();
    var p = (state.poems || []).find(function(x) { return x.id === state.currentReaderPoemId; });
    kcApplyReaderPrefsToDOM(p);
  };
  window.setReaderFontStyle = function(fontMode) {
    kcReaderPrefs.font = fontMode; kcReaderPrefs.userPickedFont = true;
    saveReaderPrefs();
    var p = (state.poems || []).find(function(x) { return x.id === state.currentReaderPoemId; });
    kcApplyReaderPrefsToDOM(p);
  };
  window.setReaderAlignStyle = function(alignMode) {
    kcReaderPrefs.align = alignMode;
    kcReaderPrefs.userFontOverride = false;
    saveReaderPrefs();
    var p = (state.poems || []).find(function(x) { return x.id === state.currentReaderPoemId; });
    kcApplyReaderPrefsToDOM(p);
  };

  function kcRefreshReaderAdminStrip(poemId) {
    var strip = document.getElementById("kc-reader-admin-strip");
    if (!strip) return;
    if (kcCheckAdminPerm()) {
      var inSahitya = kcIsPoemInSahitya(poemId);
      strip.style.display = "flex";
      strip.innerHTML =
        "<span style=\"font-size:12px; font-weight:800; color:var(--primary);\">👑 एडमिन नियंत्रण:</span>" +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"" + (inSahitya ? "sm-btn del" : "btn-approve") + "\" style=\"padding:6px 11px; font-size:12px;\" onclick=\"toggleChaupalSahityaPoem(dec('" + arg(poemId) + "'))\">" +
            (inSahitya ? "✦ चौपाल साहित्य में चयनित (हटाएँ)" : "📖 + चौपाल साहित्य में सम्मिलित करें") +
          "</button>" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"closeModal('reader-modal'); openAdminStudio(); state.adminUnlocked=true; editPoem(dec('" + arg(poemId) + "'))\">✏️ संपादित</button>" +
          "<button type=\"button\" class=\"sm-btn del\" onclick=\"closeModal('reader-modal'); deletePoem(dec('" + arg(poemId) + "'))\">🗑️ हटाएँ</button>" +
        "</div>";
      return;
    }
    var pObjOwn = (state.poems || []).find(function(x) { return x && x.id === poemId; });
    if (pObjOwn && typeof window.kcIsPoemOwnedByCurrentUser === "function" && window.kcIsPoemOwnedByCurrentUser(pObjOwn)) {
      strip.style.display = "flex";
      strip.innerHTML =
        "<span style=\"font-size:12px; font-weight:800; color:var(--primary);\">✒️ आपकी रचना (कवि अधिकार):</span>" +
        "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"sm-btn\" onclick=\"closeModal('reader-modal'); editMyOwnPoem(dec('" + arg(poemId) + "'))\">✏️ संपादित करें</button>" +
          "<button type=\"button\" class=\"sm-btn del\" onclick=\"deleteMyOwnPoem(dec('" + arg(poemId) + "'))\">🗑️ हटाएँ</button>" +
        "</div>";
      return;
    }
    strip.style.display = "none";
  }

  /* ---------------- 6. [v171 KC_LIFECYCLE] UPGRADE READER WITH ROYAL TYPESETTING, READING STUDIO & ADMIN CURATION ---------------- */
  if (window.KC_LIFECYCLE && typeof window.KC_LIFECYCLE.register === "function") {
    window.KC_LIFECYCLE.register("openReader:after", "royal_reader_typesetting", function(ctx) {
      var p = (ctx && ctx.poem) || (state.poems || []).find(function(x) { return x.id === (ctx && ctx.poemId); });
      if (!p) return;
      kcReaderPrefs.userFontOverride = false;
      try {
        var rb = document.getElementById("reader-body");
        if (!rb) return;
        var paperOld = rb.querySelector(".reader-paper");
        if (!paperOld) return;

        var coverUrl = (typeof kcGetOrCreatePoemCover === "function") ? kcGetOrCreatePoemCover(p, false, true) : "";
        var dna = (typeof kcExtractPoemVisualDNA === "function") ? kcExtractPoemVisualDNA(p) : { scene: { icon: "🪔", label: "काव्य" }, mood: p.mood || "" };
        var mins = kcEstimateReadingMinutes(p.content);
        var lineCnt = String(p.content || "").split("\n").map(function(l) { return l.trim(); }).filter(Boolean).length;
        var vHiddenP = (typeof isViewsHiddenForPoetName === "function") ? isViewsHiddenForPoetName(p.poet) : false;

        // Preserve any glossary card appended by v12.48+
        var glossaryEl = rb.querySelector("#kc-reader-glossary-card");
        var glossaryHtml = glossaryEl ? glossaryEl.outerHTML : "";

        // 1. Insert Admin Curation Strip right above Reading Studio Bar
        var _canShowStrip = kcCheckAdminPerm() || (typeof window.kcIsPoemOwnedByCurrentUser === "function" && window.kcIsPoemOwnedByCurrentUser(p));
        var adminStripHtml = _canShowStrip ? "<div id=\"kc-reader-admin-strip\" class=\"kc-reader-admin-strip\"></div>" : "";

        // 2. [v239 COLLAPSIBLE READING STUDIO DRAWER]: Keeps poem verses front & center above the fold with instant inline अ-/अ+ controls & ZERO duplicate orthography toggle!
        var studioBarHtml =
          "<details class=\"kc-reader-studio-bar\" style=\"padding:7px 10px; margin-bottom:10px;\">" +
            "<summary style=\"display:flex; align-items:center; justify-content:space-between; gap:6px; cursor:pointer; list-style:none;\">" +
              "<span style=\"font-size:12px; font-weight:800; color:var(--primary);\">🎨 पठन शैली (पृष्ठ • फ़ॉन्ट • लय) ▾</span>" +
              "<span class=\"kc-rs-group\" onclick=\"event.preventDefault(); event.stopPropagation();\">" +
                "<button type=\"button\" class=\"kc-rs-btn\" onclick=\"adjustReaderFont(-1.5)\">अ-</button>" +
                "<span class=\"kc-qf-size-pill\" style=\"min-width:34px;font-size:11px;\">19px</span>" +
                "<button type=\"button\" class=\"kc-rs-btn\" onclick=\"adjustReaderFont(1.5)\">अ+</button>" +
                "<button type=\"button\" class=\"kc-rs-btn\" title=\"ऑटो फ़िट\" onclick=\"resetReaderFont()\">↺</button>" +
              "</span>" +
            "</summary>" +
            "<div style=\"display:flex; flex-direction:column; gap:7px; margin-top:8px; padding-top:8px; border-top:1px dashed var(--border);\">" +
              "<div class=\"kc-reader-studio-row\">" +
                "<div class=\"kc-rs-group\">" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-paper=\"parchment\" onclick=\"setReaderPaperStyle('parchment')\">📜 पर्चमेंट</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-paper=\"white\" onclick=\"setReaderPaperStyle('white')\">🤍 श्वेत</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-paper=\"sepia\" onclick=\"setReaderPaperStyle('sepia')\">🌅 क्रीम</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-paper=\"night\" onclick=\"setReaderPaperStyle('night')\">🌙 रात्रि</button>" +
                "</div>" +
              "</div>" +
              "<div class=\"kc-reader-studio-row\">" +
                "<div class=\"kc-rs-group\">" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-font=\"yatra\" onclick=\"setReaderFontStyle('yatra')\">✨ यात्रा वन</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-font=\"tiro\" onclick=\"setReaderFontStyle('tiro')\">तिरो</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-font=\"sahitya\" onclick=\"setReaderFontStyle('sahitya')\">ग्रंथ</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-font=\"rozha\" onclick=\"setReaderFontStyle('rozha')\">रोज़ा</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-font=\"modern\" onclick=\"setReaderFontStyle('modern')\">आधुनिक</button>" +
                "</div>" +
                "<div class=\"kc-rs-group\">" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-align=\"diwan\" onclick=\"setReaderAlignStyle('diwan')\">📜 दीवान</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-align=\"center\" onclick=\"setReaderAlignStyle('center')\">केंद्रित</button>" +
                  "<button type=\"button\" class=\"kc-rs-btn\" data-rs-align=\"left\" onclick=\"setReaderAlignStyle('left')\">बायाँ</button>" +
                  ((typeof window.kcIsOrthoEligibleLanguage !== "function" || window.kcIsOrthoEligibleLanguage(p.language || "हिन्दी"))
                    ? ("<button type=\"button\" class=\"kc-rs-btn " + ((typeof window.kcIsPoetryOrthoDisplayOn === "function" && window.kcIsPoetryOrthoDisplayOn()) ? "active" : "") + "\" title=\"पारम्परिक पञ्चमाक्षर वर्तनी / मूल रूप\" onclick=\"if(typeof kcTogglePoetryOrthoDisplay==='function')kcTogglePoetryOrthoDisplay()\">" + ((typeof window.kcIsPoetryOrthoDisplayOn === "function" && window.kcIsPoetryOrthoDisplayOn()) ? "🪔 पारम्परिक" : "📝 मूल रूप") + "</button>")
                    : "") +
                "</div>" +
              "</div>" +
            "</div>" +
          "</details>";

        // 3. [v179 ZERO-WASTE READER ACCORDION]: Mini-thumb uses instant 0ms blob / ~30KB thumb; full HD downloads ONLY when user expands cover!
        var miniThumbUrl = (typeof window.kcGetCardCoverUrlForPoem === "function") ? window.kcGetCardCoverUrlForPoem(p) : coverUrl;
        var miniThumbFinal = (typeof window.kcGetInstantBlobCoverIfReady === "function" && window.kcGetInstantBlobCoverIfReady(miniThumbUrl)) || miniThumbUrl;
        var isFullHttpR = (typeof coverUrl === "string" && coverUrl.indexOf("http") === 0);
        var fullImgAttrR = isFullHttpR
          ? ("src=\"" + (window.KC_TRANSPARENT_PX || miniThumbFinal) + "\" data-kc-hd-src=\"" + esc(coverUrl) + "\"")
          : ("src=\"" + coverUrl + "\"");
        var coverAccHtml = coverUrl
          ? ("<details class=\"kc-reader-cover-accordion\" ontoggle=\"if(this.open){var im=this.querySelector('img[data-kc-hd-src]');if(im){var u=im.getAttribute('data-kc-hd-src');if(u){im.removeAttribute('data-kc-hd-src');im.src=u;}}}\">" +
              "<summary class=\"kc-reader-cover-summary\">" +
                "<img class=\"kc-reader-cover-mini-thumb\" src=\"" + miniThumbFinal + "\" data-kc-orig-src=\"" + esc(miniThumbUrl) + "\" alt=\"कवर\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'" + esc(p.id) + "')\" />" +
                "<div style=\"flex:1; min-width:0;\">" +
                  "<div style=\"font-size:12px; font-weight:800; color:var(--primary);\">🎨 सिनेमाई भाव-कवर (" + dna.scene.icon + " " + esc(dna.scene.label) + ")</div>" +
                  "<div style=\"font-size:11px; color:var(--text-muted);\">पूर्ण आकार देखने, बदलने व डाउनलोड हेतु स्पर्श करें ▾</div>" +
                "</div>" +
              "</summary>" +
              "<div class=\"kc-reader-cover-full-wrap\">" +
                "<img class=\"reader-bhav-img\" data-kc-poem-id=\"" + esc(p.id) + "\" style=\"aspect-ratio:3/4; max-width:250px; width:100%; object-fit:cover; border-radius:16px; margin:0 auto 10px;\" " + fullImgAttrR + " alt=\"सिनेमाई भाव चित्र\" referrerpolicy=\"no-referrer\" onerror=\"if(window.kcFallbackBrokenPoemImg)kcFallbackBrokenPoemImg(this,'" + esc(p.id) + "')\" />" +
                (function() {
                  var myEmR = String((state && state.currentUser && state.currentUser.email) || "").toLowerCase().trim();
                  var pEmR = String(p.ownerEmail || p.email || "").toLowerCase().trim();
                  var canEditCov = kcCheckAdminPerm() || (myEmR && pEmR && myEmR === pEmR);
                  return "<div style=\"display:flex; gap:7px; justify-content:center; flex-wrap:wrap;\">" +
                    "<button type=\"button\" class=\"sm-btn\" onclick=\"kcDownloadPoemCoverById(dec('" + arg(p.id) + "'))\">⬇️ गैलरी में सेव</button>" +
                    "<button type=\"button\" class=\"sm-btn\" onclick=\"kcSharePoemCoverById(dec('" + arg(p.id) + "'))\">📲 शेयर</button>" +
                    (canEditCov
                      ? ("<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold); background:var(--gold-soft); color:var(--primary); font-weight:800;\" onclick=\"kcGenerateTrueAiBhavCover(dec('" + arg(p.id) + "'), { force: true })\">✨ नया AI चित्र</button>" +
                         "<button type=\"button\" class=\"sm-btn\" onclick=\"openCoverStudioForPoem(dec('" + arg(p.id) + "'))\">🎨 कवर स्टूडियो</button>")
                      : "") +
                  "</div>";
                })() +
              "</div>" +
            "</details>")
          : "";

        // 4. Replace old .reader-paper with Exquisite Royal Book-Page Typeset Paper
        var newPaperWrap = document.createElement("div");
        newPaperWrap.innerHTML =
          adminStripHtml +
          studioBarHtml +
          "<div id=\"kc-royal-reader-paper\" class=\"kc-royal-paper paper-" + (kcReaderPrefs.paper || "parchment") + "\">" +
            "<div class=\"kc-paper-ornament-top\">❖ ✦ 🪔 ✦ ❖</div>" +
            "<div style=\"display:flex; justify-content:center; gap:6px; flex-wrap:wrap;\">" +
              "<span class=\"genre-tag\">" + esc(p.genre || "कविता") + "</span>" +
              (p.mood ? ("<span class=\"mood-tag\">" + esc(p.mood) + "</span>") : "") +
              "<span class=\"mood-tag\">🌐 " + esc(typeof window.kcGetPoemLanguageLabel === "function" ? window.kcGetPoemLanguageLabel(p.language || "हिन्दी") : (p.language || "हिन्दी")) + "</span>" +
              "<span class=\"mood-tag\">⏱️ ~" + mins + " मिनट • " + lineCnt + " पङ्क्तियाँ</span>" +
              (!vHiddenP ? ("<span id=\"reader-views-badge\" class=\"mood-tag\">👁️ " + kcFormatViewsCompact(typeof kcGetEffectivePoemViews === "function" ? kcGetEffectivePoemViews(p) : (p.views || 0)) + "</span>") : "") +
            "</div>" +
            "<h2 class=\"kc-paper-title\">" + esc(typeof window.kcFormatPoemDisplayText === "function" ? window.kcFormatPoemDisplayText(p.title, p.language) : p.title) + "</h2>" +
            "<div style=\"display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:5px;\">" +
              "<button class=\"reader-poet-btn\" style=\"margin-bottom:0;\" onclick=\"openPoetProfile(dec('" + arg(p.poet) + "'))\">✒️ " + esc(p.poet) + "</button>" +
              (typeof buildFollowActionBtnHTML === "function" ? buildFollowActionBtnHTML(p.poet, "", "padding:5px 12px; font-size:12px; border-radius:99px;") : "") +
            "</div>" +
            (function() {
              var _pubTsR = (typeof window.kcResolvePoemPubTs === "function") ? window.kcResolvePoemPubTs(p) : Number(p.createdAt || 0);
              var _pubStrR = (_pubTsR && typeof window.kcFormatDateTime === "function") ? window.kcFormatDateTime(_pubTsR, false) : "";
              if (!_pubStrR) return "";
              var _updTsR = Number(p.updatedAt || 0);
              var _updStrR = (_updTsR && _pubTsR && (_updTsR - _pubTsR) > 120000 && typeof window.kcFormatDateOnly === "function") ? (" • अद्यतन: " + window.kcFormatDateOnly(_updTsR, true)) : "";
              return "<div class=\"kc-reader-pub-date\" style=\"text-align:center; font-size:11.5px; color:var(--text-muted); margin-bottom:6px;\">📅 प्रकाशित: " + esc(_pubStrR) + esc(_updStrR) + "</div>";
            })() +
            "<div class=\"kc-paper-divider\"><span></span>❖<span></span></div>" +
            coverAccHtml +
            "<div class=\"kc-reader-tap-tip\">💡 किसी भी शब्द को छूकर तुरंत उसका अर्थ (संस्कृत • हिन्दी • उर्दू) जानें</div>" +
            "<div id=\"reader-poem-text\" class=\"kc-typeset-body\">" + kcFormatPoemTypographyHTML(p) + "</div>" +
            glossaryHtml +
            "<div class=\"kc-paper-colophon\">" +
              "<span>📜 <strong>काव्य चौपाल</strong> • मौलिक साहित्य प्रकाशन</span>" +
              "<span>✒️ " + esc(p.poet) + "</span>" +
            "</div>" +
            (function() {
              // [v230 SAME-POET READER NAVIGATION]: Prev & Next ALWAYS traverse ONLY this poet's poems so readers can read all works of the poet sequentially!
              var allPtsR = (typeof getAllPoetObjects === "function") ? getAllPoetObjects() : [];
              var normPR = (typeof window.kcNormPoetMatchStr === "function") ? window.kcNormPoetMatchStr : function(s) { return String(s || "").replace(/\s+/g, " ").trim().toLowerCase(); };
              var pEmR = String(p.ownerEmail || p.email || p.authorEmail || "").toLowerCase().trim();
              var authorObjR = allPtsR.find(function(x) {
                if (!x) return false;
                var xe = String(x.ownerEmail || x.email || "").toLowerCase().trim();
                if (pEmR && xe && xe === pEmR) return true;
                return normPR(x.name) && normPR(x.name) === normPR(p.poet);
              }) || { name: p.poet || "", ownerEmail: pEmR };
              var linkedAdmR = (typeof window.getLinkedAdminForPoet === "function") ? window.getLinkedAdminForPoet(authorObjR) : null;
              var poetPoemsR = (typeof window.kcGetPoemsForAuthor === "function")
                ? window.kcGetPoemsForAuthor(authorObjR, linkedAdmR)
                : ((window.state && Array.isArray(state.poems)) ? state.poems.filter(function(x) { return x && normPR(x.poet) === normPR(p.poet); }) : []);
              var curIdxR = poetPoemsR.findIndex(function(x) { return x && x.id === p.id; });
              if (curIdxR === -1) {
                poetPoemsR = [p].concat(poetPoemsR);
                curIdxR = 0;
              }
              var totPoetR = poetPoemsR.length;
              var poetLblR = esc(String(p.poet || "रचनाकार"));
              if (totPoetR < 2) {
                return "<div style=\"margin-top:12px; padding-top:10px; border-top:1px dashed rgba(204,132,12,0.38); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:11.5px; color:var(--text-muted);\">" +
                  "<span>✒️ " + poetLblR + " की अभी 1 प्रकाशित रचना है</span>" +
                  "<button type=\"button\" class=\"sm-btn\" style=\"border-color:var(--gold);\" onclick=\"openPoetProfile(dec('" + arg(p.poet) + "'))\">कवि प्रोफ़ाइल देखें →</button>" +
                "</div>";
              }
              var prevP = (curIdxR > 0) ? poetPoemsR[curIdxR - 1] : null;
              var nextP = (curIdxR < totPoetR - 1) ? poetPoemsR[curIdxR + 1] : null;
              return "<div style=\"margin-top:12px; padding-top:10px; border-top:1px dashed rgba(204,132,12,0.38);\">" +
                "<div style=\"display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:8px; font-size:11.5px; color:var(--text-muted);\">" +
                  "<span>✒️ <strong>" + poetLblR + "</strong> की रचनाएँ • <strong>" + (curIdxR + 1) + " / " + totPoetR + "</strong></span>" +
                  "<button type=\"button\" class=\"sm-btn\" style=\"padding:3px 9px; font-size:11px; border-color:var(--gold);\" onclick=\"openPoetProfile(dec('" + arg(p.poet) + "'))\">समस्त " + totPoetR + " रचनाएँ →</button>" +
                "</div>" +
                "<div style=\"display:flex; justify-content:space-between; align-items:stretch; gap:8px; flex-wrap:wrap;\">" +
                  (prevP ? ("<button type=\"button\" class=\"sm-btn\" style=\"flex:1; min-width:120px; text-align:left;\" onclick=\"openReader(dec('" + arg(prevP.id) + "')); var rb=document.getElementById('reader-body'); if(rb)rb.scrollTop=0;\">◀ पिछली: " + esc(String(prevP.title || "पिछली रचना").slice(0, 22)) + "</button>") : "<span style=\"flex:1; min-width:120px; font-size:11px; color:var(--text-muted); display:inline-flex; align-items:center;\">✦ पहली रचना</span>") +
                  (nextP ? ("<button type=\"button\" class=\"sm-btn\" style=\"flex:1; min-width:120px; text-align:right; border-color:var(--gold); color:var(--primary); font-weight:800;\" onclick=\"openReader(dec('" + arg(nextP.id) + "')); var rb=document.getElementById('reader-body'); if(rb)rb.scrollTop=0;\">अगली: " + esc(String(nextP.title || "अगली रचना").slice(0, 22)) + " ▶</button>") : "<span style=\"flex:1; min-width:120px; font-size:11px; color:var(--text-muted); display:inline-flex; align-items:center; justify-content:flex-end;\">अन्तिम रचना ✦</span>") +
                "</div>" +
              "</div>";
            })() +
          "</div>";

        paperOld.parentNode.replaceChild(newPaperWrap, paperOld);
        kcApplyReaderPrefsToDOM(p);
        var tapBody = document.getElementById("reader-poem-text");
        if (tapBody && !tapBody._kcTapBound2579) {
          tapBody._kcTapBound2579 = true;
          tapBody.addEventListener("click", function(ev) {
            var sp = ev && ev.target && ev.target.closest ? ev.target.closest(".kc-tap-w") : null;
            if (!sp) return;
            ev.stopPropagation();
            if (typeof window.kcShowWordMeaningPopover === "function") {
              window.kcShowWordMeaningPopover(sp.textContent || "", sp);
            }
          });

        }
        if (_canShowStrip) kcRefreshReaderAdminStrip(p.id);
      } catch (e) {}
    }, 40);
  }

  // [v20.00] Eliminated redundant boot setTimeout rebuild storm (single unified boot pass)

  window.KC_TYPOGRAPHY_AND_CURATION_V142 = true;
})();
